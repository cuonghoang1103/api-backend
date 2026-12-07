/**
 * socket-io — 🧪 Lab 2 — Transport, Heartbeat, Sticky Sessions & Wire Diagnostics (LabFlow Live Desk) / 🧪 Lab 2 — Transport, nhịp tim, sticky session và chẩn đoán dây cho LabFlow Live Desk
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-socket-io/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/io-lab-2.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T16:21.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-socket-io/chay/io-lab-2/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 2 — Transport, Heartbeat, Sticky Sessions & Wire Diagnostics (LabFlow Live Desk)|||🧪 Lab 2 — Transport, nhịp tim, sticky session và chẩn đoán dây cho LabFlow Live Desk",
  slug: "io-lab-2",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay đo overhead TCP/RTT giữa polling và WebSocket, tinh chỉnh pingInterval/pingTimeout qua proxy idle và nghẽn 4G, vá sticky session + WebSocket upgrade trên cụm 2 worker, chẩn đoán bằng curl và tối ưu binary payload kèm trần maxHttpBufferSize.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Hands-on Lab · Transports and the upgrade dance</span>
<h2>Hardening transport, heartbeat, sticky sessions, and binary payloads for LabFlow Live Desk</h2>
<p class="lead">Before lab-exam week, your team scales LabFlow Live Desk to two workers behind a reverse proxy and lets students attach oscilloscope screenshots. Within minutes on staging, connections drop silently every few seconds, half of polling clients crash with HTTP 400 <code>Session ID unknown</code>, WebSocket upgrades fail with <code>400</code> while <code>OPEN</code> still advertises <code>websocket</code>, and large screenshots threaten server RAM. In this lab, you measure real TCP bytes and RTT, tune heartbeat timers, fix sticky sessions and upgrades, diagnose the wire with <code>curl</code>, and secure binary uploads on Node.js + Socket.IO 4.8.3.</p>

<h3>🎬 Scenario</h3>
<p>In <a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab 1</a>, you stabilized the connection lifecycle of <strong>LabFlow Live Desk</strong> on a single Node.js process. Now in Sprint 2, 400 students will use LabFlow Live Desk simultaneously during hardware lab exams — sending text messages over campus Wi-Fi/4G and uploading oscilloscope error photos. A teammate added a local reverse proxy in front of two workers (<code>worker-A</code> and <code>worker-B</code>) and wired up binary screenshot events. Staging immediately tripped four transport-layer incidents:</p>
<ul>
<li><strong>Incident 1 (Heartbeat vs proxy timeout &amp; 4G stalls):</strong> The production profile still uses the default <code>25000 / 20000</code> ms instead of the VN-mobile-tolerant <code>25000 / 60000</code> ms, while the lab test profile uses <code>pingInterval: 6000</code> ms behind a 5-second idle proxy (causing silent <code>transport close</code> drops) and <code>pingTimeout: 500</code> ms (causing false <code>ping timeout</code> kicks during a 1.5-second 4G hiccup).</li>
<li><strong>Incident 2 (Broken 2-worker reverse proxy):</strong> <code>reverse-proxy.mjs</code> distributes HTTP polling requests round-robin across <code>worker-A</code> and <code>worker-B</code>, triggering <code>400 Session ID unknown</code> (<code>xhr post error</code>), AND rejects WebSocket <code>Upgrade</code> requests with HTTP <code>400</code> (simulating nginx without <code>proxy_set_header Upgrade</code> and <code>Connection</code>).</li>
<li><strong>Incident 3 (Broken diagnostic probe):</strong> <code>chan-doan.mjs</code> tries to verify sticky sessions by calling six <em>fresh</em> handshake GET requests without a <code>sid</code> — returning six false-positive <code>200</code>s even when round-robin is completely broken — and does not parse <code>OPEN</code>, test WebSocket <code>101</code> upgrade, or probe auth packets (<code>44</code> vs <code>40</code>).</li>
<li><strong>Incident 4 (Unsafe binary handling &amp; RAM DoS surface):</strong> <code>gateway.mjs</code> manually converts <code>Buffer</code> thumbnails into base64 strings (+33% bloat even on WebSocket!), raises <code>maxHttpBufferSize</code> to <strong>20 MB</strong> (letting a single malicious emit allocate 20 MB of server RAM), and lacks a dedicated <code>POST /api/uploads</code> HTTP route for large files.</li>
</ul>
<div class="note-ct">Every issue here mirrors real operational constraints on <strong>cuongthai.com</strong> (Cloudflare 100 s timeout → nginx default 60 s <code>proxy_read_timeout</code> → Express + Socket.IO 4.8.3 on a 6 GB VPS): production keeps <code>pingInterval: 25000</code> (&lt; 60 s) and <code>pingTimeout: 60000</code> (max detection 85 s for VN 3G/4G), prepares sticky sessions before scaling past one worker, diagnoses endpoints over SSH with <code>curl</code>, and keeps large media off Socket.IO (uploaded over HTTP to Cloudflare R2 instead).</div>
<p><strong>Everyday analogy to hold in mind:</strong> Think of <strong>long-polling</strong> as mailing paper postcards back and forth with a receptionist — every single postcard needs a full envelope with return address and postage stamps (500+ bytes of HTTP headers and cookies), and if there are two receptionists (<code>worker-A</code> and <code>worker-B</code>) who do not share notepads, handing postcard #2 to the wrong receptionist gets you a blank stare (<code>400 Session ID unknown</code>). <strong>Sticky sessions</strong> make sure your postcards always go to the same receptionist. <strong>WebSocket upgrade</strong> switches from postcards to a direct intercom line (tiny 2–14 byte frames and zero extra round-trips for back-to-back messages). <strong>Heartbeat ping/pong</strong> is asking "Still on the line?" before the building's automatic phone switchboard (nginx/Cloudflare) hangs up an idle line. And <strong><code>maxHttpBufferSize</code></strong> is a mail-slot size limit so nobody can jam a refrigerator (20 MB payload) through your chat slot — bulky packages go to the loading dock (<code>POST /api/uploads</code>), and you only shout "Package #1 arrived!" over the intercom.</p>
<p><strong>Chapter 2 lessons practised:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-2-1-overhead">2.1 Where overhead really lives</a> · <a href="/courses/socket-io/learn?lessonSlug=io-2-2-ping">2.2 pingInterval &amp; pingTimeout</a> · <a href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky">2.3 Sticky sessions</a> · <a href="/courses/socket-io/learn?lessonSlug=io-2-4-curl">2.4 Diagnosing transport with curl</a> · <a href="/courses/socket-io/learn?lessonSlug=io-2-5-binary">2.5 Binary payload &amp; maxHttpBufferSize</a>. <strong>Estimated time:</strong> 75–100 minutes.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Diagnose 4 incidents</span><span class="lz-d">Run starter diagnostics and map each failure to its root cause, file, and Chapter 2 lesson.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Measure bytes &amp; RTT</span><span class="lz-d">Prove Socket.IO bytes are equal (681 B), measure burst vs sparse TCP headers, and measure 100 ms RTT delay.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Tune heartbeat</span><span class="lz-d">Derive prod &amp; lab timers from proxy idle (5 s) and 4G stall (1.5 s) bounds, then verify all 3 failure modes.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Fix sticky &amp; upgrade</span><span class="lz-d">Replace round-robin with stable client-key hashing and forward WebSocket <code>101</code> upgrades cleanly.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Wire diagnosis &amp; curl</span><span class="lz-d">Build 3 wire probes (OPEN+101, 1-sid sticky POSTs, 44/40 auth) and run real <code>curl</code> commands.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Binary &amp; DoS guard</span><span class="lz-d">Send native binary frames, cap <code>maxHttpBufferSize</code> at 100 KB, split HTTP upload, and pass 5/5 acceptance.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Client (Node / curl)</span><span class="lz-v">Connects via HTTP polling → upgrades to WebSocket (101), or sends 250 KB files to <code>POST /api/uploads</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Measurement Proxy (<code>proxy-tap.mjs</code>)</span><span class="lz-v">Counts real TCP bytes up/down, injects 50 ms/direction RTT, enforces 5 s idle timeout, and simulates 1.5 s 4G stalls.</span></div>
<div class="lz-layer"><span class="lz-k">Reverse Proxy (<code>reverse-proxy.mjs</code>)</span><span class="lz-v">Simulates nginx in pure Node: hashes client IP to pin a worker (sticky) and tunnels WebSocket <code>Upgrade</code> (101).</span></div>
<div class="lz-layer"><span class="lz-k">2 Workers (<code>gateway.mjs</code>)</span><span class="lz-v"><code>worker-A</code> &amp; <code>worker-B</code> (Socket.IO 4.8.3): auth gate, 25 s/60 s heartbeat, 100 KB socket cap, native Buffer &amp; HTTP upload route.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After completing this lab, you will be able to:</p>
<ul>
<li>Prove with real TCP and <code>io.engine</code> measurements why polling and WebSocket carry identical Socket.IO bytes, while HTTP headers (bursty vs sparse) and back-to-back RTT latency drive the need to upgrade.</li>
<li>Choose <code>pingInterval</code> and <code>pingTimeout</code> against reverse-proxy idle timeouts and mobile 4G stalls, and predict the worst-case dead-client detection window (<code>pingInterval + pingTimeout</code>).</li>
<li>Reproduce HTTP <code>400 Session ID unknown</code> behind a 2-worker round-robin proxy, fix it with sticky session hashing and WebSocket <code>101</code> upgrade forwarding, and explain why Redis adapter (Chapter 5) never replaces sticky sessions.</li>
<li>Diagnose any headless production Socket.IO endpoint from the terminal with three <code>curl</code> commands (OPEN + Upgrade 101/400, single-<code>sid</code> sticky POST loop, and 3-step auth probe reading <code>44</code> vs <code>40</code>).</li>
<li>Transmit <code>Buffer</code> payloads as native WebSocket binary frames without base64 bloat, harden <code>maxHttpBufferSize</code> to 100 KB against RAM DoS, and offload large files to a dedicated HTTP upload endpoint.</li>
</ul>
<div class="callout ok"><p><strong>Done when (whole lab):</strong></p>
<ul>
<li>Task 1 reproduces all four starter incidents on unmodified <code>chay/io-lab-2/khoi-dau/</code> and you fill in the 4-row root-cause table.</li>
<li>Running <code>node chay/io-lab-2/khoi-dau/kiem-thu.mjs all</code> prints <code>=== TONG KET NGHIEM THU: 5/5 nhiem vu PASS ===</code> and exits with status <code>0</code> in under 20 seconds.</li>
<li>Running <code>node chay/io-lab-2/khoi-dau/chay-curl.mjs</code> shows <code>pingInterval:25000</code>, <code>pingTimeout:60000</code>, <code>maxPayload:100000</code>, WS Upgrade <code>101</code> vs <code>400</code>, sticky <code>200 200 200 200 200 200</code> vs round-robin <code>400 200 …</code>, and auth <code>44</code> vs <code>40</code>.</li>
<li>All ports stay strictly inside <code>19150–19199</code> and zero background processes remain after exit.</li>
</ul>
</div>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ and <code>curl</code> (pre-installed on macOS, Linux, and Windows 10/11). No Docker and no browser are required — everything runs locally on <code>127.0.0.1</code> inside ports <code>19171–19199</code>. All expected outputs below were measured on the authoring machine (macOS arm64, Node 26.8.1, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3) — exact millisecond figures on your machine may vary slightly, while all byte counts, HTTP codes, and PASS/FAIL assertions are deterministic.</p>

<p><strong>Step 1 — Create the workspace:</strong> Run the setup commands below, then the 📦 block right after them, which writes all seven files into <code>chay/io-lab-2/khoi-dau/</code> (only edit <code>gateway.mjs</code>, <code>reverse-proxy.mjs</code>, and <code>chan-doan.mjs</code>; never modify the four read-only harness files):</p>
<pre><code class="language-bash">node -v &amp;&amp; curl --version | head -n 1
mkdir -p lab-io-2/chay/io-lab-2/khoi-dau
cd lab-io-2
npm init -y &amp;&amp; npm i socket.io@4.8.3 socket.io-client@4.8.3

# Target starter directory tree (run all commands from project root):
# lab-io-2/
# ├── package.json
# ├── node_modules/
# └── chay/io-lab-2/khoi-dau/
#     ├── proxy-tap.mjs      (read-only TCP byte/RTT/idle/stall harness)
#     ├── chay-curl.mjs      (read-only runner executing 3 real curl checks)
#     ├── giu-song.mjs       (read-only server keeper for manual curl on ports 19193-19198)
#     ├── kiem-thu.mjs       (read-only diagnostic &amp; acceptance runner)
#     ├── gateway.mjs        (broken worker server with TODOs — YOU EDIT THIS)
#     ├── reverse-proxy.mjs  (broken 2-worker proxy with TODOs — YOU EDIT THIS)
#     └── chan-doan.mjs      (broken diagnostic probes with TODOs — YOU EDIT THIS)</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) inside the <code>lab-io-2/</code> folder you just created above. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete io-lab-2 starter kit (7 starter files)
# Run this inside the lab-io-2/ folder you created above
mkdir -p chay/io-lab-2/khoi-dau

cat &gt; chay/io-lab-2/khoi-dau/chan-doan.mjs &lt;&lt;'EOF'
// MA KHOI DAU (CO LOI) — Cong cu do overhead tang Socket.IO va 3 phep chan doan wire
// Ban can sua cac cho danh dau TODO trong tep nay
import http from 'node:http';
import net from 'node:net';
import { Server } from 'socket.io';
import { io as createClient } from 'socket.io-client';

function httpRequest(baseUrl, path, { method = 'GET', headers = {}, body = null, timeoutMs = 2500 } = {}) {
  return new Promise((resolve) =&gt; {
    const u = new URL(path, baseUrl);
    const req = http.request(
      {
        hostname: u.hostname,
        port: Number(u.port),
        path: u.pathname + u.search,
        method,
        headers,
        timeout: timeoutMs,
      },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
            error: null,
          });
        });
      },
    );
    req.on('timeout', () =&gt; req.destroy(new Error('timeout')));
    req.on('error', (err) =&gt; {
      resolve({ status: 0, headers: {}, body: '', error: err.code || err.message });
    });
    if (body !== null) req.write(body);
    req.end();
  });
}

// TODO (Nhiem vu 2): Do tong byte server viet ra o tang io.engine (boc raw.write) cho 20 tin { i, t: 'hello world' }
export async function doTangSocketIO(transport, _port, _count = 20) {
  return { transport, bytesFromServer: 0, msgsReceived: 0 };
}

// TODO (Nhiem vu 5 - Lenh 1): Doc goi OPEN (0{...}) VA thu bat tay nang cap WebSocket (101 vs 400)
export async function kiemTraOpenVaUpgrade(baseUrl, { clientIp = '10.0.0.1' } = {}) {
  const res = await httpRequest(baseUrl, '/socket.io/?EIO=4&amp;transport=polling', {
    headers: { 'x-client-ip': clientIp },
  });
  return { status: res.status, error: res.error, open: null, wsUpgradeStatus: 0 };
}

// TODO (Nhiem vu 5 - Lenh 2): LOI KINH DIEN — dang goi 6 lan bat tay MOI (khong mang sid)
// nen ke ca round-robin hong van tra toan 200! Hay lay 1 sid duy nhat roi gui N lenh POST -d 6 mang sid do.
export async function kiemTraSticky(baseUrl, probes = 6, { clientIp = '10.0.0.1' } = {}) {
  const statuses = [];
  for (let i = 0; i &lt; probes; i++) {
    const r = await httpRequest(baseUrl, '/socket.io/?EIO=4&amp;transport=polling', {
      headers: { 'x-client-ip': clientIp },
    });
    statuses.push(r.status);
  }
  return { sidObtained: false, statuses, sticky: statuses.every((s) =&gt; s === 200) };
}

// TODO (Nhiem vu 5 - Lenh 3): Thuc hien 3 buoc GET sid -&gt; POST 40{"token":...} -&gt; GET doc goi 44 hoac 40
export async function kiemTraAuth(_baseUrl, _token) {
  return { postBody: '', packet: '', accepted: false, rejected: false };
}
EOF

cat &gt; chay/io-lab-2/khoi-dau/chay-curl.mjs &lt;&lt;'EOF'
// Chay 3 lenh curl THAT len 2 worker + reverse proxy (Bai 2.4) roi tu dong moi server
// Cach dung: node chay/io-lab-2/khoi-dau/chay-curl.mjs
import { execFile } from 'node:child_process';
import { taoWorker } from './gateway.mjs';
import { taoReverseProxy } from './reverse-proxy.mjs';

const hardExit = setTimeout(() =&gt; {
  console.error('TIMEOUT: vuot qua 20s');
  process.exit(1);
}, 20000);
hardExit.unref();

function runCurl(args) {
  return new Promise((resolve) =&gt; {
    execFile(
      'curl',
      ['--noproxy', '127.0.0.1,localhost', ...args],
      { encoding: 'utf8', timeout: 5000 },
      (err, stdout) =&gt; {
        if (!err) {
          resolve({ code: 0, out: String(stdout ?? '').trim() });
        } else {
          resolve({ code: typeof err.code === 'number' ? err.code : 1, out: String(stdout ?? '').trim() });
        }
      },
    );
  });
}

const wA = await taoWorker({ name: 'worker-A', port: 19194, profile: 'prod' });
const wB = await taoWorker({ name: 'worker-B', port: 19195, profile: 'prod' });
const workers = [
  { name: 'worker-A', port: 19194 },
  { name: 'worker-B', port: 19195 },
];

const proxyOk = await taoReverseProxy({ listenPort: 19196, workers, mode: 'default' });
const proxyNoUpg = await taoReverseProxy({ listenPort: 19197, workers, mode: 'no-upgrade' });
const proxyBadRoute = await taoReverseProxy({ listenPort: 19198, workers, mode: 'bad-route' });
const proxyRR = await taoReverseProxy({ listenPort: 19193, workers, mode: 'round-robin' });

try {
  console.log('=== LENH 1 (curl) — DOC ENGINE.IO OPEN, KIEM 404/000 &amp; THU NANG CAP WS ===');
  const openRaw = (await runCurl(['-s', 'http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling'])).out;
  const openMasked = openRaw.replace(/"sid":"[^"]+"/, '"sid":"&lt;sid-ngau-nhien&gt;"');
  console.log(&#96;OPEN (19196 chuan)  : &#36;{openMasked}&#96;);

  const code404 = (
    await runCurl([
      '-s',
      '-o',
      '/dev/null',
      '-w',
      '%{http_code}',
      'http://127.0.0.1:19198/socket.io/?EIO=4&amp;transport=polling',
    ])
  ).out;
  console.log(&#96;Sai route (19198)   : HTTP &#36;{code404}&#96;);

  const dead = await runCurl([
    '-s',
    '-m',
    '2',
    '-o',
    '/dev/null',
    '-w',
    '%{http_code}',
    'http://127.0.0.1:19199/socket.io/?EIO=4&amp;transport=polling',
  ]);
  console.log(&#96;Cong chet (19199)   : HTTP &#36;{dead.out} (curl exit=&#36;{dead.code})&#96;);

  const openNoUpg = (await runCurl(['-s', 'http://127.0.0.1:19197/socket.io/?EIO=4&amp;transport=polling'])).out;
  const upgList = openNoUpg.match(/"upgrades":&#92;[[^&#92;]]*&#92;]/)?.[0] ?? '';
  console.log(&#96;Thieu Upgrade (OPEN): &#36;{upgList}  (OPEN van quang cao websocket!)&#96;);

  for (const [label, port] of [
    ['19196 chuan     ', 19196],
    ['19197 thieu Upg ', 19197],
  ]) {
    const st = (
      await runCurl([
        '-s',
        '-o',
        '/dev/null',
        '-m',
        '1',
        '-w',
        '%{http_code}',
        '-H',
        'Connection: Upgrade',
        '-H',
        'Upgrade: websocket',
        '-H',
        'Sec-WebSocket-Version: 13',
        '-H',
        'Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==',
        &#96;http://127.0.0.1:&#36;{port}/socket.io/?EIO=4&amp;transport=websocket&#96;,
      ])
    ).out;
    console.log(&#96;Thu WS Upgrade &#36;{label} =&gt; HTTP &#36;{st}&#96;);
  }

  console.log('');
  console.log('=== LENH 2 (curl) — KIEM STICKY: LAY 1 SID ROI GUI 6 POST (NOOP "6") ===');
  for (const [label, port] of [
    ['19193 round-robin', 19193],
    ['19196 sticky     ', 19196],
  ]) {
    const body = (await runCurl(['-s', &#96;http://127.0.0.1:&#36;{port}/socket.io/?EIO=4&amp;transport=polling&#96;])).out;
    const sid = JSON.parse(body.slice(1)).sid;
    const codes = [];
    for (let i = 0; i &lt; 6; i++) {
      const c = (
        await runCurl([
          '-s',
          '-X',
          'POST',
          '-d',
          '6',
          '-o',
          '/dev/null',
          '-w',
          '%{http_code}',
          &#96;http://127.0.0.1:&#36;{port}/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{sid}&#96;,
        ])
      ).out;
      codes.push(c);
    }
    console.log(&#96;&#36;{label} =&gt; &#36;{codes.join(' ')}&#96;);
  }

  console.log('');
  console.log('=== LENH 3 (curl) — KIEM AUTH KHONG CAN TRINH DUYET (44 vs 40) ===');
  for (const [label, token] of [
    ['Token sai (tok-gia)', 'tok-gia'],
    ['Token dung (tok-an)', 'tok-an'],
  ]) {
    const body = (await runCurl(['-s', 'http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling'])).out;
    const sid = JSON.parse(body.slice(1)).sid;
    const postRes = (
      await runCurl([
        '-s',
        '-X',
        'POST',
        '-H',
        'Content-Type: text/plain',
        '--data-binary',
        &#96;40&#36;{JSON.stringify({ token })}&#96;,
        &#96;http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{sid}&#96;,
      ])
    ).out;
    const pollRaw = (
      await runCurl(['-s', &#96;http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{sid}&#96;])
    ).out;
    const pollMasked = pollRaw.replace(/"sid":"[^"]+"/, '"sid":"&lt;sid-socketio&gt;"');
    console.log(&#96;&#36;{label} =&gt; POST="&#36;{postRes}" | GET tiep="&#36;{pollMasked}"&#96;);
  }
} finally {
  await Promise.all([
    proxyOk.close(),
    proxyNoUpg.close(),
    proxyBadRoute.close(),
    proxyRR.close(),
    wA.close(),
    wB.close(),
  ]);
}
EOF

cat &gt; chay/io-lab-2/khoi-dau/gateway.mjs &lt;&lt;'EOF'
// MA KHOI DAU (CO LOI) — Worker gateway cho LabFlow Live Desk (Chuong 2)
// Ban can sua cac cho danh dau TODO trong tep nay
import http from 'node:http';
import { Server } from 'socket.io';

// TODO (Nhiem vu 3): Tu tinh lai PROD_HEARTBEAT (nginx idle 60s, Cloudflare 100s, chiu 3G/4G VN, khop Bai 2.2)
// va LAB_HEARTBEAT (proxy idle 5000ms, nghen 4G 1500ms, tong phat hien chet &lt;= 5000ms)
export const PROD_HEARTBEAT = { pingInterval: 25000, pingTimeout: 20000 };
export const LAB_HEARTBEAT = { pingInterval: 6000, pingTimeout: 500 };

// TODO (Nhiem vu 6): Ha MAX_SOCKET_BYTES xuong 100_000 (100 KB) de chong DDoS RAM bang payload lon
export const MAX_SOCKET_BYTES = 20 * 1024 * 1024;

const TOKENS = {
  'tok-an': { userId: 101, name: 'An', role: 'student' },
  'tok-binh': { userId: 202, name: 'Binh', role: 'ta' },
};

export async function taoWorker({
  name = 'worker-A',
  port,
  profile = 'lab',
  pingInterval,
  pingTimeout,
  maxHttpBufferSize = MAX_SOCKET_BYTES,
  requireAuth = true,
  cookie = false,
  onEvent = () =&gt; {},
}) {
  const hb = profile === 'prod' ? PROD_HEARTBEAT : LAB_HEARTBEAT;
  const finalPingInterval = pingInterval ?? hb.pingInterval;
  const finalPingTimeout = pingTimeout ?? hb.pingTimeout;

  const uploads = new Map();

  const httpServer = http.createServer((req, res) =&gt; {
    if (req.method === 'GET' &amp;&amp; req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, worker: name }));
      return;
    }

    // TODO (Nhiem vu 6): Khai bao let nextUploadId = 1 (o cap taoWorker) va them route POST /api/uploads
    // nhan nhi phan (gioi han 2 MB, vuot -&gt; HTTP 413), tao fileId dang &#96;up-&#36;{nextUploadId++}&#96;,
    // luu metadata vao Map uploads va tra HTTP 201 { fileId, size, worker }
    if (!req.url?.startsWith('/socket.io/')) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'not found' }));
    }
  });

  const io = new Server(httpServer, {
    pingInterval: finalPingInterval,
    pingTimeout: finalPingTimeout,
    maxHttpBufferSize,
    cookie,
  });

  io.engine.on('connection_error', (err) =&gt; {
    onEvent({ type: 'engine_error', worker: name, code: err.code, message: err.message });
  });

  if (requireAuth) {
    io.use((socket, next) =&gt; {
      const token = socket.handshake.auth?.token;
      const user = typeof token === 'string' ? TOKENS[token] : null;
      if (!user) {
        return next(new Error('unauthorized'));
      }
      socket.data.user = user;
      next();
    });
  }

  let thumbHandlerRuns = 0;

  io.on('connection', (socket) =&gt; {
    const user = socket.data.user ?? { userId: 0, name: 'Guest' };
    onEvent({
      type: 'connect',
      worker: name,
      user: user.name,
      transport: socket.conn.transport.name,
    });

    socket.on('ping:worker', (payload, ack) =&gt; {
      ack?.({ worker: name, seq: payload?.seq ?? 0, transport: socket.conn.transport.name });
    });

    // TODO (Nhiem vu 6): Dang chuyen Buffer thanh chuoi base64 (lang phi +33% ngay ca tren WebSocket!)
    // Hay phat thang Buffer nguyen ban de Socket.IO gui native binary frame (opcode 0x02)
    socket.on('thumb:send', (buf) =&gt; {
      thumbHandlerRuns++;
      const asBase64 = Buffer.isBuffer(buf) ? buf.toString('base64') : String(buf);
      socket.emit('thumb:recv', asBase64);
    });

    // TODO (Nhiem vu 6): Nhan ({ fileId, filename }, ack), tra uploads.get(fileId),
    // tao meta = { fileId, filename, size: saved.size, worker: name }, phat 'file:notified' + ack({ ok: true, meta })
    socket.on('file:notify', (_payload, ack) =&gt; {
      ack?.({ error: 'not implemented' });
    });

    socket.on('disconnect', (reason) =&gt; {
      onEvent({ type: 'disconnect', worker: name, user: user.name, reason });
    });
  });

  await new Promise((resolve, reject) =&gt; {
    httpServer.on('error', reject);
    httpServer.listen(port, '127.0.0.1', resolve);
  });

  return {
    name,
    port,
    io,
    httpServer,
    getThumbHandlerRuns: () =&gt; thumbHandlerRuns,
    getUploadsCount: () =&gt; uploads.size,
    async close() {
      await new Promise((r) =&gt; io.close(r));
    },
  };
}
EOF

cat &gt; chay/io-lab-2/khoi-dau/giu-song.mjs &lt;&lt;'EOF'
// Giu song 2 worker + 4 cong reverse proxy (19193, 19196, 19197, 19198) de tu tay go lenh curl (Bai 2.4)
// Cach dung: node chay/io-lab-2/khoi-dau/giu-song.mjs   (bam Ctrl+C de dung sach)
import { taoWorker } from './gateway.mjs';
import { taoReverseProxy } from './reverse-proxy.mjs';

const wA = await taoWorker({ name: 'worker-A', port: 19194, profile: 'prod' });
const wB = await taoWorker({ name: 'worker-B', port: 19195, profile: 'prod' });
const workers = [
  { name: 'worker-A', port: 19194 },
  { name: 'worker-B', port: 19195 },
];

const proxyOk = await taoReverseProxy({ listenPort: 19196, workers, mode: 'default' });
const proxyNoUpg = await taoReverseProxy({ listenPort: 19197, workers, mode: 'no-upgrade' });
const proxyBadRoute = await taoReverseProxy({ listenPort: 19198, workers, mode: 'bad-route' });
const proxyRR = await taoReverseProxy({ listenPort: 19193, workers, mode: 'round-robin' });

console.log('=== DANG CHAY CUM 2 WORKER + REVERSE PROXY DE THU CURL THU CONG ===');
console.log('  19196 : proxy chuan (default — sticky + WS upgrade sau khi lam xong Nhiem vu 4)');
console.log('  19197 : proxy thieu Upgrade header (HTTP 400 khi thu WS Upgrade)');
console.log('  19198 : proxy sai route /socket.io/ (HTTP 404)');
console.log('  19193 : proxy round-robin khong sticky (xen ke 400/200)');
console.log('  19199 : cong dong (khong lang nghe -&gt; HTTP 000 / curl exit=7)');
console.log('Mo terminal thu 2 de go cac lenh curl. Bam Ctrl+C o day de dung sach.');

let closing = false;
async function shutdown() {
  if (closing) return;
  closing = true;
  console.log('&#92;nDang dong proxy va 2 worker...');
  await Promise.all([
    proxyOk.close(),
    proxyNoUpg.close(),
    proxyBadRoute.close(),
    proxyRR.close(),
    wA.close(),
    wB.close(),
  ]);
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
EOF

cat &gt; chay/io-lab-2/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// Bo chay kiem thu &amp; chan doan cho Lab chuong 2 — LabFlow Live Desk (Transport &amp; Upgrade)
// Cach dung: node kiem-thu.mjs &lt;1|2|3|4|5|6|all&gt; [--ping]
import http from 'node:http';
import { Server } from 'socket.io';
import { io as createClient } from 'socket.io-client';
import { taoProxyDemByte, taoProxyIdleVaNghen } from './proxy-tap.mjs';
import { taoWorker, PROD_HEARTBEAT, LAB_HEARTBEAT, MAX_SOCKET_BYTES } from './gateway.mjs';
import { taoReverseProxy } from './reverse-proxy.mjs';
import { doTangSocketIO, kiemTraOpenVaUpgrade, kiemTraSticky, kiemTraAuth } from './chan-doan.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const hardExit = setTimeout(() =&gt; {
  console.error('TIMEOUT: kiem-thu vuot qua 28s');
  process.exit(1);
}, 28000);
hardExit.unref();

const BROWSER_HEADERS = {
  cookie: 'backend_token=' + 'x'.repeat(190) + '; theme=dark',
  'user-agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
};

function httpUpload(baseUrl, buf) {
  return new Promise((resolve) =&gt; {
    const u = new URL('/api/uploads', baseUrl);
    const req = http.request(
      {
        hostname: u.hostname,
        port: Number(u.port),
        path: u.pathname,
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': buf.length },
      },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try {
            json = JSON.parse(text);
          } catch {}
          resolve({ status: res.statusCode ?? 0, json, text });
        });
      },
    );
    req.on('error', (err) =&gt; resolve({ status: 0, json: null, text: err.message }));
    req.write(buf);
    req.end();
  });
}

// ============================================================================
// TASK 1: CHAN DOAN 4 SU CO TREN BAN KHOI DAU
// ============================================================================
async function task1() {
  console.log('=== TASK 1: CHAN DOAN 4 SU CO TRANSPORT TREN BAN KHOI DAU ===');

  // Su co 1: Heartbeat vs proxy idle 5s &amp; nghen 4G 1.5s
  const wHb = await taoWorker({ name: 'hb-diag', port: 19171, profile: 'lab' });
  const idleProxy = await taoProxyIdleVaNghen(19171, 19172, { idleTimeoutMs: 2500 });
  const cIdle = createClient('http://127.0.0.1:19172', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  let idleReason = 'still-open';
  cIdle.on('disconnect', (r) =&gt; {
    idleReason = r;
  });
  await new Promise((r) =&gt; cIdle.once('connect', r));
  await sleep(3100);
  cIdle.close();
  await idleProxy.close();
  await wHb.close();
  console.log(
    &#96;[Su co 1 - Heartbeat] PROD=&#36;{PROD_HEARTBEAT.pingInterval}/&#36;{PROD_HEARTBEAT.pingTimeout}ms | LAB=&#36;{LAB_HEARTBEAT.pingInterval}/&#36;{LAB_HEARTBEAT.pingTimeout}ms | sau proxy idle 2.5s =&gt; client="&#36;{idleReason}"&#96;,
  );

  // Su co 2: Reverse proxy 2 worker (sticky &amp; WS upgrade)
  const engErrors = [];
  const wA = await taoWorker({
    name: 'worker-A',
    port: 19173,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'engine_error') engErrors.push(e);
    },
  });
  const wB = await taoWorker({
    name: 'worker-B',
    port: 19174,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'engine_error') engErrors.push(e);
    },
  });
  const proxy = await taoReverseProxy({
    listenPort: 19175,
    workers: [
      { name: 'worker-A', port: 19173 },
      { name: 'worker-B', port: 19174 },
    ],
  });

  const cPoll = createClient('http://127.0.0.1:19175', {
    transports: ['polling', 'websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
    extraHeaders: { 'x-client-ip': '10.0.0.1' },
  });
  const pollRes = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve({ ok: false, err: 'timeout' }), 2000);
    t.unref();
    cPoll.once('connect', () =&gt; {
      clearTimeout(t);
      resolve({ ok: true, transport: cPoll.io.engine.transport.name });
    });
    cPoll.once('connect_error', (err) =&gt; {
      clearTimeout(t);
      resolve({ ok: false, err: err.message });
    });
  });
  const stickyReport = await kiemTraSticky('http://127.0.0.1:19175', 6);
  const openReport = await kiemTraOpenVaUpgrade('http://127.0.0.1:19175');
  cPoll.close();

  // Su co 4: Binary payload &amp; maxHttpBufferSize + POST /api/uploads
  const upRes = await httpUpload('http://127.0.0.1:19173', Buffer.alloc(1024, 7));
  const cBin = createClient('http://127.0.0.1:19173', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  await new Promise((r) =&gt; cBin.once('connect', r));
  const recvType = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve('timeout'), 1500);
    t.unref();
    cBin.once('thumb:recv', (data) =&gt; {
      clearTimeout(t);
      resolve(Buffer.isBuffer(data) ? &#96;Buffer(&#36;{data.length}B)&#96; : &#96;&#36;{typeof data}(&#36;{String(data).length} chars)&#96;);
    });
    cBin.emit('thumb:send', Buffer.alloc(1024, 42));
  });
  cBin.close();

  await proxy.close();
  await wA.close();
  await wB.close();

  console.log(
    &#96;[Su co 2 - Proxy 2W ] connect=&#36;{pollRes.ok ? 'OK' : &#96;FAIL("&#36;{pollRes.err}")&#96;} | engineErrors=&#36;{engErrors.length} (&#36;{engErrors[0]?.message ?? 'none'}) | wsUpgradeHTTP=&#36;{openReport.wsUpgradeStatus}&#96;,
  );
  console.log(
    &#96;[Su co 3 - Chan doan] kiemTraSticky statuses=[&#36;{stickyReport.statuses.join(',')}] sticky=&#36;{stickyReport.sticky} | openParsed=&#36;{Boolean(openReport.open)}&#96;,
  );
  console.log(
    &#96;[Su co 4 - Binary   ] maxHttpBufferSize=&#36;{MAX_SOCKET_BYTES} B | thumb:recv=&#36;{recvType} | POST /api/uploads HTTP=&#36;{upRes.status}&#96;,
  );
  return true;
}

// Tai hien truc tiep Su co 1 (--ping): rớt im lang "transport close" do pingInterval &gt; proxy idle
// tren ca WebSocket lan Polling, va ngat nham "ping timeout" do nghen 4G 1.5s &gt; pingTimeout
async function task1Ping() {
  console.log(
    &#96;=== TASK 1 (--ping): TAI HIEN SU CO NHIP TIM (LAB=&#36;{LAB_HEARTBEAT.pingInterval}/&#36;{LAB_HEARTBEAT.pingTimeout}ms) ===&#96;,
  );

  async function runIdleProbe(transport, srvPort, proxyPort) {
    let srvReason = 'still-open';
    const w = await taoWorker({
      name: &#96;idle-&#36;{transport}&#96;,
      port: srvPort,
      profile: 'lab',
      onEvent: (e) =&gt; {
        if (e.type === 'disconnect' &amp;&amp; srvReason === 'still-open') srvReason = e.reason;
      },
    });
    const p = await taoProxyIdleVaNghen(srvPort, proxyPort, { idleTimeoutMs: 2500 });
    const c = createClient(&#96;http://127.0.0.1:&#36;{proxyPort}&#96;, {
      transports: [transport],
      auth: { token: 'tok-an' },
      reconnection: false,
    });
    let cliReason = 'still-open';
    let elapsedMs = 0;
    let tConnect = 0;
    let doneResolve;
    const done = new Promise((r) =&gt; (doneResolve = r));
    c.on('disconnect', (r) =&gt; {
      if (cliReason === 'still-open') {
        cliReason = r;
        elapsedMs = Date.now() - tConnect;
        doneResolve();
      }
    });
    await new Promise((r) =&gt; c.once('connect', r));
    tConnect = Date.now();
    await Promise.race([done, sleep(3200)]);
    await sleep(100);
    const idleKills = p.getIdleKills();
    const finalCli = cliReason;
    const finalSrv = srvReason;
    c.close();
    await p.close();
    await w.close();
    return { transport, cliReason: finalCli, srvReason: finalSrv, idleKills, elapsedSec: (elapsedMs / 1000).toFixed(1) };
  }

  const [wsIdle, pollIdle, stallRes] = await Promise.all([
    runIdleProbe('websocket', 19171, 19172),
    runIdleProbe('polling', 19173, 19174),
    (async () =&gt; {
      let srvReason = 'still-open';
      const w = await taoWorker({
        name: 'stall-diag',
        port: 19175,
        profile: 'lab',
        pingInterval: 1000,
        pingTimeout: LAB_HEARTBEAT.pingTimeout,
        onEvent: (e) =&gt; {
          if (e.type === 'disconnect' &amp;&amp; srvReason === 'still-open') srvReason = e.reason;
        },
      });
      const p = await taoProxyIdleVaNghen(19175, 19176, { idleTimeoutMs: 0 });
      const c = createClient('http://127.0.0.1:19176', {
        transports: ['websocket'],
        auth: { token: 'tok-an' },
        reconnection: false,
      });
      let cliReason = 'still-open';
      c.on('disconnect', (r) =&gt; {
        if (cliReason === 'still-open') cliReason = r;
      });
      await new Promise((r) =&gt; c.once('connect', r));
      await sleep(300);
      await p.stallFor(1500);
      await sleep(600);
      const finalCli = cliReason;
      const finalSrv = srvReason;
      c.close();
      await p.close();
      await w.close();
      return { cliReason: finalCli, srvReason: finalSrv };
    })(),
  ]);

  console.log(
    &#96;[Idle 2.5s / WebSocket] idleKills=&#36;{wsIdle.idleKills} | client="&#36;{wsIdle.cliReason}" | server="&#36;{wsIdle.srvReason}"&#36;{wsIdle.cliReason !== 'still-open' ? &#96; (sau ~&#36;{wsIdle.elapsedSec}s)&#96; : ''}&#96;,
  );
  console.log(
    &#96;[Idle 2.5s / Polling  ] idleKills=&#36;{pollIdle.idleKills} | client="&#36;{pollIdle.cliReason}" | server="&#36;{pollIdle.srvReason}"&#36;{pollIdle.cliReason !== 'still-open' ? &#96; (sau ~&#36;{pollIdle.elapsedSec}s)&#96; : ''}&#96;,
  );
  console.log(
    &#96;[Nghen 4G 1.5s / WS   ] pingTimeout=&#36;{LAB_HEARTBEAT.pingTimeout}ms =&gt; client="&#36;{stallRes.cliReason}" | server="&#36;{stallRes.srvReason}"&#96;,
  );
  return true;
}

// ============================================================================
// TASK 2: DO THAT OVERHEAD BYTE TCP &amp; DO TRE RTT (BAI 2.1)
// ============================================================================
async function doTrenDay(transport, kieu, srvPort, proxyPort) {
  const srv = http.createServer();
  const io = new Server(srv);
  let sock;
  io.on('connection', (s) =&gt; {
    sock = s;
  });
  await new Promise((r) =&gt; srv.listen(srvPort, '127.0.0.1', r));
  const proxy = await taoProxyDemByte(srvPort, proxyPort);

  const client = createClient(&#96;http://127.0.0.1:&#36;{proxyPort}&#96;, {
    transports: [transport],
    extraHeaders: BROWSER_HEADERS,
    reconnection: false,
  });
  let got = 0;
  client.on('m', () =&gt; got++);
  await new Promise((r) =&gt; client.once('connect', r));
  await sleep(150);

  proxy.startCounting();
  if (kieu === 'don-cuc') {
    for (let i = 0; i &lt; 20; i++) sock.emit('m', { i, t: 'hello world' });
    await sleep(250);
  } else {
    for (let i = 0; i &lt; 20; i++) {
      sock.emit('m', { i, t: 'hello world' });
      await sleep(90);
    }
    await sleep(150);
  }
  proxy.stopCounting();
  const stats = proxy.getStats();

  client.close();
  await proxy.close();
  await new Promise((r) =&gt; io.close(r));
  return { transport, kieu, ...stats, got, perMsg: Math.round(stats.totalBytes / Math.max(got, 1)) };
}

async function doDoTre(transport, srvPort, proxyPort) {
  const srv = http.createServer();
  const io = new Server(srv);
  let sock;
  io.on('connection', (s) =&gt; {
    sock = s;
    s.on('echo', (d, ack) =&gt; ack?.(d));
  });
  await new Promise((r) =&gt; srv.listen(srvPort, '127.0.0.1', r));
  const proxy = await taoProxyDemByte(srvPort, proxyPort, { delayMs: 50 }); // RTT = 100 ms

  const client = createClient(&#96;http://127.0.0.1:&#36;{proxyPort}&#96;, {
    transports: [transport],
    reconnection: false,
  });
  await new Promise((r) =&gt; client.once('connect', r));
  await sleep(180);

  // 1) emit + ack (3 luot lay trung binh)
  let sumAck = 0;
  for (let i = 0; i &lt; 3; i++) {
    const t0 = Date.now();
    await new Promise((r) =&gt; client.emit('echo', { i }, r));
    sumAck += Date.now() - t0;
    await sleep(140);
  }
  const avgAck = Math.round(sumAck / 3);

  // 2) 2 tin server day xuong cach nhau 10 ms
  const arr = [];
  const tStart = Date.now();
  const got2 = new Promise((resolve) =&gt; {
    client.on('burst2', () =&gt; {
      arr.push(Date.now() - tStart);
      if (arr.length === 2) resolve();
    });
  });
  sock.emit('burst2', 1);
  await sleep(10);
  sock.emit('burst2', 2);
  await got2;

  client.close();
  await proxy.close();
  await new Promise((r) =&gt; io.close(r));
  return { transport, avgAck, msg1Ms: arr[0], msg2Ms: arr[1], gapMs: arr[1] - arr[0] };
}

async function task2() {
  console.log('=== TASK 2: DO OVERHEAD BYTE TCP &amp; DO TRE RTT (POLLING VS WEBSOCKET) ===');

  const engPoll = await doTangSocketIO('polling', 19177, 20);
  const engWs = await doTangSocketIO('websocket', 19178, 20);
  console.log(
    &#96;[Tang Socket.IO] polling=&#36;{engPoll.bytesFromServer} B (&#36;{engPoll.msgsReceived}/20) | websocket=&#36;{engWs.bytesFromServer} B (&#36;{engWs.msgsReceived}/20)&#96;,
  );

  const wirePollBurst = await doTrenDay('polling', 'don-cuc', 19177, 19178);
  const wireWsBurst = await doTrenDay('websocket', 'don-cuc', 19177, 19178);
  const wirePollSparse = await doTrenDay('polling', 'thua', 19177, 19178);
  const wireWsSparse = await doTrenDay('websocket', 'thua', 19177, 19178);

  const fmt = (r) =&gt;
    &#96;&#36;{r.transport.padEnd(9)} &#36;{r.kieu.padEnd(7)} | up=&#36;{String(r.upBytes).padStart(5)} B | down=&#36;{String(r.downBytes).padStart(5)} B | tong=&#36;{String(r.totalBytes).padStart(5)} B (~&#36;{String(r.perMsg).padStart(3)} B/tin, &#36;{r.got}/20)&#96;;
  console.log(&#96;[Tren day TCP]   &#36;{fmt(wirePollBurst)}&#96;);
  console.log(&#96;[Tren day TCP]   &#36;{fmt(wireWsBurst)}&#96;);
  console.log(&#96;[Tren day TCP]   &#36;{fmt(wirePollSparse)}&#96;);
  console.log(&#96;[Tren day TCP]   &#36;{fmt(wireWsSparse)}&#96;);

  const ratioBurst = (wirePollBurst.totalBytes / wireWsBurst.totalBytes).toFixed(1);
  const ratioSparse = (wirePollSparse.totalBytes / wireWsSparse.totalBytes).toFixed(1);
  console.log(&#96;[Ti le overhead] don-cuc: polling/ws = &#36;{ratioBurst}x | thua: polling/ws = &#36;{ratioSparse}x&#96;);

  const latPoll = await doDoTre('polling', 19179, 19180);
  const latWs = await doDoTre('websocket', 19179, 19180);
  console.log(
    &#96;[RTT gia lap 100ms] polling   emit+ack~&#36;{latPoll.avgAck}ms | 2 tin cach 10ms: tin1~&#36;{latPoll.msg1Ms}ms, tin2~&#36;{latPoll.msg2Ms}ms (lech ~&#36;{latPoll.gapMs}ms)&#96;,
  );
  console.log(
    &#96;[RTT gia lap 100ms] websocket emit+ack~&#36;{latWs.avgAck}ms | 2 tin cach 10ms: tin1~&#36;{latWs.msg1Ms}ms, tin2~&#36;{latWs.msg2Ms}ms (lech ~&#36;{latWs.gapMs}ms)&#96;,
  );

  const ok =
    engPoll.bytesFromServer &gt; 0 &amp;&amp;
    engPoll.bytesFromServer === engWs.bytesFromServer &amp;&amp;
    engPoll.msgsReceived === 20 &amp;&amp;
    engWs.msgsReceived === 20 &amp;&amp;
    wirePollSparse.totalBytes &gt; wireWsSparse.totalBytes * 10 &amp;&amp;
    wirePollSparse.totalBytes &gt; wirePollBurst.totalBytes * 3 &amp;&amp;
    latPoll.gapMs &gt; latWs.gapMs + 50;

  console.log(&#96;KQ Task 2: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

function docOpenPacket(baseUrl) {
  return new Promise((resolve) =&gt; {
    const u = new URL('/socket.io/?EIO=4&amp;transport=polling', baseUrl);
    const req = http.get(
      { hostname: u.hostname, port: Number(u.port), path: u.pathname + u.search },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          const body = Buffer.concat(chunks).toString('utf8');
          if (res.statusCode === 200 &amp;&amp; body.startsWith('0{')) {
            try {
              return resolve(JSON.parse(body.slice(1)));
            } catch {}
          }
          resolve(null);
        });
      },
    );
    req.on('error', () =&gt; resolve(null));
  });
}

// ============================================================================
// TASK 3: PINGINTERVAL &amp; PINGTIMEOUT VS PROXY IDLE &amp; NGHEN 4G (BAI 2.2)
// ============================================================================
async function task3() {
  console.log('=== TASK 3: PINGINTERVAL &amp; PINGTIMEOUT (PROXY IDLE 5S &amp; NGHEN 4G 1.5S) ===');

  // 3.1: Kiem tra goi OPEN cua cau hinh production (25s / 60s)
  const wProd = await taoWorker({ name: 'prod-check', port: 19181, profile: 'prod' });
  const openJson = await docOpenPacket('http://127.0.0.1:19181');
  await wProd.close();
  const okProd = openJson?.pingInterval === 25000 &amp;&amp; openJson?.pingTimeout === 60000;
  console.log(
    &#96;[3.1 OPEN prod ] pingInterval=&#36;{openJson?.pingInterval ?? 'none'}ms | pingTimeout=&#36;{openJson?.pingTimeout ?? 'none'}ms | maxDetect=&#36;{(openJson?.pingInterval ?? 0) + (openJson?.pingTimeout ?? 0)}ms&#96;,
  );

  // Chay song song 3.2 (idle proxy 5s), 3.3 (nghen 4G 1.5s), 3.4 (dong bang han -&gt; ping timeout)
  const [resIdle, resStall, resDead] = await Promise.all([
    // 3.2: Song qua proxy idleTimeout = 5000 ms trong 6200 ms (0 lan rot)
    (async () =&gt; {
      const w = await taoWorker({ name: 'hb-idle', port: 19181, profile: 'lab' });
      const p = await taoProxyIdleVaNghen(19181, 19182, { idleTimeoutMs: 5000 });
      const c = createClient('http://127.0.0.1:19182', {
        transports: ['websocket'],
        auth: { token: 'tok-an' },
        reconnection: false,
      });
      let drops = 0;
      let lastReason = 'none';
      c.on('disconnect', (r) =&gt; {
        drops++;
        lastReason = r;
      });
      await new Promise((r) =&gt; c.once('connect', r));
      await sleep(6200);
      const stillConnected = c.connected;
      const dropsBeforeClose = drops;
      const reasonBeforeClose = lastReason;
      c.close();
      await p.close();
      await w.close();
      return { ok: stillConnected &amp;&amp; dropsBeforeClose === 0, drops: dropsBeforeClose, lastReason: reasonBeforeClose, idleKills: p.getIdleKills() };
    })(),

    // 3.3: Song qua dot nghen mang 4G 1500 ms (dat pingInterval=1000ms de chac chan co 1 PING roi giua dot nghen, dung dung LAB_HEARTBEAT.pingTimeout cua hoc vien)
    (async () =&gt; {
      const w = await taoWorker({
        name: 'hb-stall',
        port: 19183,
        profile: 'lab',
        pingInterval: 1000,
        pingTimeout: LAB_HEARTBEAT.pingTimeout,
      });
      const p = await taoProxyIdleVaNghen(19183, 19184, { idleTimeoutMs: 0 });
      const c = createClient('http://127.0.0.1:19184', {
        transports: ['websocket'],
        auth: { token: 'tok-an' },
        reconnection: false,
      });
      let dropped = false;
      let reason = 'none';
      c.on('disconnect', (r) =&gt; {
        dropped = true;
        reason = r;
      });
      await new Promise((r) =&gt; c.once('connect', r));
      await sleep(300);
      await p.stallFor(1500);
      await sleep(600);
      const alive = c.connected &amp;&amp; !dropped;
      const reasonBeforeClose = reason;
      c.close();
      await p.close();
      await w.close();
      return { ok: alive, dropped, reason: reasonBeforeClose };
    })(),

    // 3.4: Client mat mang han (freezeAll) -&gt; server phat hien "ping timeout" trong &lt;= pingInterval + pingTimeout + 1s
    (async () =&gt; {
      let srvReason = 'none';
      let elapsedMs = 0;
      let tFreeze = 0;
      let doneResolve;
      const donePromise = new Promise((r) =&gt; (doneResolve = r));
      const w = await taoWorker({
        name: 'hb-dead',
        port: 19185,
        profile: 'lab',
        onEvent: (e) =&gt; {
          if (e.type === 'disconnect') {
            srvReason = e.reason;
            elapsedMs = Date.now() - tFreeze;
            doneResolve();
          }
        },
      });
      const p = await taoProxyIdleVaNghen(19185, 19186, { idleTimeoutMs: 0 });
      const c = createClient('http://127.0.0.1:19186', {
        transports: ['websocket'],
        auth: { token: 'tok-an' },
        reconnection: false,
      });
      await new Promise((r) =&gt; c.once('connect', r));
      tFreeze = Date.now();
      p.freezeAll();
      await Promise.race([donePromise, sleep(6500)]);
      c.close();
      await p.close();
      await w.close();
      const maxExpected = LAB_HEARTBEAT.pingInterval + LAB_HEARTBEAT.pingTimeout + 1000;
      const ok = srvReason === 'ping timeout' &amp;&amp; elapsedMs &gt;= LAB_HEARTBEAT.pingTimeout - 200 &amp;&amp; elapsedMs &lt;= maxExpected;
      return { ok, srvReason, elapsedSec: (elapsedMs / 1000).toFixed(1) };
    })(),
  ]);

  console.log(
    &#96;[3.2 Idle 5.0s ] giu song 6.2s: drops=&#36;{resIdle.drops} | idleKills=&#36;{resIdle.idleKills} | reason="&#36;{resIdle.lastReason}"&#96;,
  );
  console.log(
    &#96;[3.3 Nghen 1.5s] qua nghen 4G 1.5s: songSot=&#36;{resStall.ok} | reason="&#36;{resStall.reason}"&#96;,
  );
  const minTheory = (LAB_HEARTBEAT.pingTimeout / 1000).toFixed(1);
  const maxTheory = ((LAB_HEARTBEAT.pingInterval + LAB_HEARTBEAT.pingTimeout) / 1000).toFixed(1);
  const maxAccept = ((LAB_HEARTBEAT.pingInterval + LAB_HEARTBEAT.pingTimeout + 1000) / 1000).toFixed(1);
  console.log(
    &#96;[3.4 Mat mang  ] dong bang han: server="&#36;{resDead.srvReason}" sau ~&#36;{resDead.elapsedSec}s (ly thuyet &#36;{minTheory}s..&#36;{maxTheory}s, chap nhan &lt;= &#36;{maxAccept}s)&#96;,
  );

  const ok = okProd &amp;&amp; resIdle.ok &amp;&amp; resStall.ok &amp;&amp; resDead.ok;
  console.log(&#96;KQ Task 3: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

// ============================================================================
// TASK 4: STICKY SESSIONS &amp; WEBSOCKET UPGRADE SAU 2 WORKER (BAI 2.3)
// ============================================================================
async function task4() {
  console.log('=== TASK 4: STICKY SESSIONS &amp; WEBSOCKET UPGRADE TREN CUM 2 WORKER ===');

  const engErrors = [];
  const wA = await taoWorker({
    name: 'worker-A',
    port: 19185,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'engine_error') engErrors.push(e);
    },
  });
  const wB = await taoWorker({
    name: 'worker-B',
    port: 19186,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'engine_error') engErrors.push(e);
    },
  });
  const workers = [
    { name: 'worker-A', port: 19185 },
    { name: 'worker-B', port: 19186 },
  ];

  // 4.1: Doi chieu: khong sticky (round-robin) + ep websocket van noi duoc (nhung mat fallback polling)
  const proxyRR = await taoReverseProxy({ listenPort: 19187, workers, mode: 'round-robin' });
  const cWsRR = createClient('http://127.0.0.1:19187', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  const wsOnlyRR = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve(false), 2000);
    t.unref();
    cWsRR.once('connect', () =&gt; {
      clearTimeout(t);
      resolve(true);
    });
    cWsRR.once('connect_error', () =&gt; {
      clearTimeout(t);
      resolve(false);
    });
  });
  cWsRR.close();
  await proxyRR.close();
  console.log(&#96;[4.1 Doi chieu ] round-robin + transports:['websocket'] =&gt; connect=&#36;{wsOnlyRR} (1 request duy nhat, mat duong lui polling)&#96;);

  // 4.2: Reverse proxy cua hoc vien (default mode) — phai sticky + ho tro WS upgrade
  const proxy = await taoReverseProxy({ listenPort: 19188, workers, mode: 'default' });

  // Client A (mac dinh: polling -&gt; upgrade websocket)
  const cDef = createClient('http://127.0.0.1:19188', {
    transports: ['polling', 'websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
    extraHeaders: { 'x-client-ip': '10.0.0.1' },
  });
  let initT = 'none';
  let upgradedTo = 'none';
  cDef.io.on('open', () =&gt; {
    initT = cDef.io.engine.transport.name;
    cDef.io.engine.once('upgrade', (tr) =&gt; {
      upgradedTo = tr.name;
    });
  });
  const defRes = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve({ ok: false, err: 'timeout' }), 2500);
    t.unref();
    cDef.once('connect', () =&gt; {
      if (upgradedTo === 'websocket') {
        clearTimeout(t);
        resolve({ ok: true, initT });
        return;
      }
      cDef.io.engine.once('upgrade', (tr) =&gt; {
        upgradedTo = tr.name;
        clearTimeout(t);
        resolve({ ok: true, initT });
      });
      setTimeout(() =&gt; {
        clearTimeout(t);
        resolve({ ok: true, initT });
      }, 600).unref();
    });
    cDef.once('connect_error', (err) =&gt; {
      clearTimeout(t);
      resolve({ ok: false, err: err.message });
    });
  });
  const ackDef = defRes.ok ? await new Promise((r) =&gt; cDef.emit('ping:worker', { seq: 1 }, r)) : null;
  cDef.close();

  // Client B (ep polling-only, gui 5 ack lien tiep -&gt; tat ca phai ve cung 1 worker, 0 loi 400)
  const cPoll = createClient('http://127.0.0.1:19188', {
    transports: ['polling'],
    auth: { token: 'tok-binh' },
    reconnection: false,
    extraHeaders: { 'x-client-ip': '10.0.0.2' },
  });
  const pollConnected = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve(false), 2000);
    t.unref();
    cPoll.once('connect', () =&gt; {
      clearTimeout(t);
      resolve(true);
    });
    cPoll.once('connect_error', () =&gt; {
      clearTimeout(t);
      resolve(false);
    });
  });
  const pollWorkers = [];
  if (pollConnected) {
    for (let seq = 1; seq &lt;= 5; seq++) {
      const r = await new Promise((res) =&gt; cPoll.emit('ping:worker', { seq }, res));
      pollWorkers.push(r.worker);
    }
  }
  cPoll.close();

  // Client C voi nhieu IP khac nhau de xac nhan phan tai duoc ca 2 worker (khong hardcode luon ve worker-A)
  const seenWorkers = new Set();
  for (const ip of ['10.0.0.1', '10.0.0.2', '10.0.0.3', '10.0.0.4', '10.0.0.5', '10.0.0.6']) {
    const c = createClient('http://127.0.0.1:19188', {
      transports: ['polling'],
      auth: { token: 'tok-an' },
      reconnection: false,
      extraHeaders: { 'x-client-ip': ip },
    });
    const okC = await new Promise((res) =&gt; {
      const t = setTimeout(() =&gt; res(false), 1500);
      t.unref();
      c.once('connect', () =&gt; {
        clearTimeout(t);
        res(true);
      });
      c.once('connect_error', () =&gt; {
        clearTimeout(t);
        res(false);
      });
    });
    if (okC) {
      const r = await new Promise((res) =&gt; c.emit('ping:worker', { seq: 0 }, res));
      seenWorkers.add(r.worker);
    }
    c.close();
  }

  await proxy.close();
  await wA.close();
  await wB.close();

  const pollUnique = [...new Set(pollWorkers)];
  const sortedSeen = [...seenWorkers].sort();
  console.log(
    &#96;[4.2 Mac dinh  ] connect=&#36;{defRes.ok} | banDau=&#36;{defRes.initT ?? 'none'} -&gt; nangCap=&#36;{upgradedTo} | worker=&#36;{ackDef?.worker ?? 'none'}&#96;,
  );
  console.log(
    &#96;[4.3 Polling 5x] connect=&#36;{pollConnected} | 5 ack ve=[&#36;{pollUnique.join(',')}] (so worker=&#36;{pollUnique.length}) | engineErrors=&#36;{engErrors.length}&#96;,
  );
  console.log(&#96;[4.4 Phan tai  ] 6 IP khac nhau phan bo vao=[&#36;{sortedSeen.join(',')}] (&#36;{sortedSeen.length}/2 worker)&#96;);

  const ok =
    wsOnlyRR &amp;&amp;
    defRes.ok &amp;&amp;
    upgradedTo === 'websocket' &amp;&amp;
    pollConnected &amp;&amp;
    pollWorkers.length === 5 &amp;&amp;
    pollUnique.length === 1 &amp;&amp;
    engErrors.length === 0 &amp;&amp;
    sortedSeen.length === 2;

  console.log(&#96;KQ Task 4: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

// ============================================================================
// TASK 5: CHAN DOAN TRANSPORT KHONG CAN TRINH DUYET (BAI 2.4)
// ============================================================================
async function task5() {
  console.log('=== TASK 5: 3 PHEP CHAN DOAN WIRE (OPEN+UPGRADE, STICKY, AUTH) ===');

  const wA = await taoWorker({ name: 'worker-A', port: 19189, profile: 'prod' });
  const wB = await taoWorker({ name: 'worker-B', port: 19190, profile: 'prod' });
  const workers = [
    { name: 'worker-A', port: 19189 },
    { name: 'worker-B', port: 19190 },
  ];

  const pOk = await taoReverseProxy({ listenPort: 19191, workers, mode: 'default' });
  const pNoUpg = await taoReverseProxy({ listenPort: 19192, workers, mode: 'no-upgrade' });
  const pBadRoute = await taoReverseProxy({ listenPort: 19193, workers, mode: 'bad-route' });
  const pRR = await taoReverseProxy({ listenPort: 19194, workers, mode: 'round-robin' });

  // Command 1: OPEN + Upgrade 101 vs 400 + 404 + dead port 000
  const c1Ok = await kiemTraOpenVaUpgrade('http://127.0.0.1:19191');
  const c1NoUpg = await kiemTraOpenVaUpgrade('http://127.0.0.1:19192');
  const c1BadRoute = await kiemTraOpenVaUpgrade('http://127.0.0.1:19193');
  const c1Dead = await kiemTraOpenVaUpgrade('http://127.0.0.1:19199');

  // Command 2: Sticky check tren round-robin (phai bat duoc 400 xen ke!) va tren sticky (toan 200)
  const c2RR = await kiemTraSticky('http://127.0.0.1:19194', 6);
  const c2Ok = await kiemTraSticky('http://127.0.0.1:19191', 6);

  // Command 3: Auth check voi token sai (44) va token dung (40)
  const c3Bad = await kiemTraAuth('http://127.0.0.1:19191', 'tok-gia');
  const c3Good = await kiemTraAuth('http://127.0.0.1:19191', 'tok-an');
  const c3GoodMasked = c3Good.packet.replace(/"sid":"[^"]+"/, '"sid":"&lt;sid-socketio&gt;"');

  await Promise.all([pOk.close(), pNoUpg.close(), pBadRoute.close(), pRR.close(), wA.close(), wB.close()]);

  console.log(
    &#96;[Lenh 1 - OPEN ] chuan: HTTP=&#36;{c1Ok.status} ping=&#36;{c1Ok.open?.pingInterval}/&#36;{c1Ok.open?.pingTimeout} maxPayload=&#36;{c1Ok.open?.maxPayload} wsUpgrade=&#36;{c1Ok.wsUpgradeStatus}&#96;,
  );
  console.log(
    &#96;[Lenh 1 - Loi  ] thieuUpgrade: OPEN.upgrades=&#36;{JSON.stringify(c1NoUpg.open?.upgrades ?? [])} nhung wsUpgrade=&#36;{c1NoUpg.wsUpgradeStatus} | saiRoute=&#36;{c1BadRoute.status} | congChet=&#36;{c1Dead.status}&#96;,
  );
  console.log(
    &#96;[Lenh 2 - Sticky] round-robin=[&#36;{c2RR.statuses.join(',')}] sticky=&#36;{c2RR.sticky} | daVa=[&#36;{c2Ok.statuses.join(',')}] sticky=&#36;{c2Ok.sticky}&#96;,
  );
  console.log(
    &#96;[Lenh 3 - Auth ] token sai: POST="&#36;{c3Bad.postBody}" GET="&#36;{c3Bad.packet}" | token dung: POST="&#36;{c3Good.postBody}" GET="&#36;{c3GoodMasked}"&#96;,
  );

  const ok =
    c1Ok.status === 200 &amp;&amp;
    c1Ok.open?.pingInterval === 25000 &amp;&amp;
    c1Ok.open?.pingTimeout === 60000 &amp;&amp;
    c1Ok.open?.maxPayload === MAX_SOCKET_BYTES &amp;&amp;
    c1Ok.wsUpgradeStatus === 101 &amp;&amp;
    c1NoUpg.wsUpgradeStatus === 400 &amp;&amp;
    c1BadRoute.status === 404 &amp;&amp;
    c1Dead.status === 0 &amp;&amp;
    c2RR.sidObtained &amp;&amp;
    c2RR.sticky === false &amp;&amp;
    c2RR.statuses.includes(400) &amp;&amp;
    c2Ok.sticky === true &amp;&amp;
    c3Bad.postBody === 'ok' &amp;&amp;
    c3Bad.rejected &amp;&amp;
    c3Good.postBody === 'ok' &amp;&amp;
    c3Good.accepted;

  console.log(&#96;KQ Task 5: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

// ============================================================================
// TASK 6: BINARY PAYLOAD, MAXHTTPBUFFERSIZE 100 KB &amp; HTTP UPLOAD (BAI 2.5)
// ============================================================================
async function doBinary(transport, srvPort, proxyPort) {
  const w = await taoWorker({ name: &#96;bin-&#36;{transport}&#96;, port: srvPort, profile: 'prod' });
  const proxy = await taoProxyDemByte(srvPort, proxyPort);

  const client = createClient(&#96;http://127.0.0.1:&#36;{proxyPort}&#96;, {
    transports: [transport],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  await new Promise((r) =&gt; client.once('connect', r));
  await sleep(150);

  let received = null;
  const gotPromise = new Promise((resolve) =&gt; {
    const t = setTimeout(resolve, 1500);
    t.unref();
    client.once('thumb:recv', (data) =&gt; {
      clearTimeout(t);
      received = data;
      resolve();
    });
  });

  proxy.startCounting();
  client.emit('thumb:send', Buffer.alloc(1024, 42));
  await gotPromise;
  await sleep(150);
  proxy.stopCounting();

  const stats = proxy.getStats();
  client.close();
  await proxy.close();
  await w.close();

  const hasBase64 = stats.downSample.includes('bKioqKioq');
  const hasPlaceholder = stats.downSample.includes('451-["thumb:recv",{"_placeholder":true,"num":0}]');
  return {
    transport,
    isBuffer: Buffer.isBuffer(received),
    recvLen: received?.length ?? 0,
    firstByte: received?.[0] ?? null,
    downBytes: stats.downBytes,
    hasPlaceholder,
    hasBase64,
  };
}

async function task6() {
  console.log('=== TASK 6: BINARY PAYLOAD, MAXHTTPBUFFERSIZE 100 KB &amp; HTTP UPLOAD ===');

  const binWs = await doBinary('websocket', 19192, 19193);
  const binPoll = await doBinary('polling', 19192, 19193);

  console.log(
    &#96;[6.1 WebSocket ] nhan=&#36;{binWs.isBuffer ? 'Buffer' : 'KHONG-PHAI-BUFFER'} &#36;{binWs.recvLen}B (byte0=&#36;{binWs.firstByte}) | day server-&gt;client=&#36;{binWs.downBytes} B | placeholder451=&#36;{binWs.hasPlaceholder} | base64=&#36;{binWs.hasBase64}&#96;,
  );
  console.log(
    &#96;[6.2 Polling   ] nhan=&#36;{binPoll.isBuffer ? 'Buffer' : 'KHONG-PHAI-BUFFER'} &#36;{binPoll.recvLen}B (byte0=&#36;{binPoll.firstByte}) | day server-&gt;client=&#36;{binPoll.downBytes} B | placeholder451=&#36;{binPoll.hasPlaceholder} | base64=&#36;{binPoll.hasBase64}&#96;,
  );

  // 6.3: Gui payload vuot tran 100 KB (250 KB) -&gt; bi cat ket noi, handler thumb:send KHONG chay
  let srvDiscReason = 'none';
  const w = await taoWorker({
    name: 'bin-guard',
    port: 19192,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'disconnect') srvDiscReason = e.reason;
    },
  });
  const cOver = createClient('http://127.0.0.1:19192', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  await new Promise((r) =&gt; cOver.once('connect', r));
  let cliDiscReason = 'none';
  const discDone = new Promise((resolve) =&gt; {
    const t = setTimeout(resolve, 1500);
    t.unref();
    cOver.once('disconnect', (r) =&gt; {
      cliDiscReason = r;
      clearTimeout(t);
      resolve();
    });
  });
  cOver.emit('thumb:send', Buffer.alloc(250_000, 9));
  await discDone;
  await sleep(100);
  const handlerRanOnOverflow = w.getThumbHandlerRuns() &gt; 0;
  const overSrvReason = srvDiscReason;
  cOver.close();
  console.log(
    &#96;[6.3 Vuot 100KB] gui 250KB qua WS =&gt; server="&#36;{overSrvReason}" | client="&#36;{cliDiscReason}" | handlerChay=&#36;{handlerRanOnOverflow}&#96;,
  );

  // 6.4: Upload dung tep 250 KB qua HTTP POST /api/uploads, roi bao metadata nho (&lt; 200 B) qua Socket.IO
  const bigBuf = Buffer.alloc(250_000, 9);
  const up = await httpUpload('http://127.0.0.1:19192', bigBuf);

  const cOk = createClient('http://127.0.0.1:19192', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  await new Promise((r) =&gt; cOk.once('connect', r));
  let notifyAck = null;
  if (up.status === 201 &amp;&amp; up.json?.fileId) {
    notifyAck = await new Promise((res) =&gt;
      cOk.emit('file:notify', { fileId: up.json.fileId, filename: 'oscilloscope-err.png' }, res),
    );
  }
  const metaBytes = notifyAck?.meta ? Buffer.byteLength(JSON.stringify(notifyAck.meta)) : 0;
  const socketStillAlive = cOk.connected;
  cOk.close();
  await w.close();

  console.log(
    &#96;[6.4 HTTP+Meta ] POST /api/uploads 250KB =&gt; HTTP &#36;{up.status} (fileId=&#36;{up.json?.fileId ?? 'none'}, size=&#36;{up.json?.size ?? 0}B) | file:notify=&#36;{metaBytes}B | socketSong=&#36;{socketStillAlive}&#96;,
  );

  const ok =
    MAX_SOCKET_BYTES === 100_000 &amp;&amp;
    binWs.isBuffer &amp;&amp;
    binWs.recvLen === 1024 &amp;&amp;
    binWs.firstByte === 42 &amp;&amp;
    binWs.hasPlaceholder &amp;&amp;
    !binWs.hasBase64 &amp;&amp;
    binWs.downBytes &lt; 1200 &amp;&amp;
    binPoll.isBuffer &amp;&amp;
    binPoll.hasBase64 &amp;&amp;
    binPoll.downBytes &gt; binWs.downBytes + 400 &amp;&amp;
    overSrvReason === 'transport error' &amp;&amp;
    cliDiscReason === 'transport close' &amp;&amp;
    !handlerRanOnOverflow &amp;&amp;
    up.status === 201 &amp;&amp;
    up.json?.size === 250_000 &amp;&amp;
    notifyAck?.ok === true &amp;&amp;
    metaBytes &gt; 0 &amp;&amp;
    metaBytes &lt; 200 &amp;&amp;
    socketStillAlive;

  console.log(&#96;KQ Task 6: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

// ============================================================================
// MAIN
// ============================================================================
const arg = process.argv[2] || 'all';
const hasPingFlag = process.argv.includes('--ping');
const runners = { '1': task1, '2': task2, '3': task3, '4': task4, '5': task5, '6': task6 };

if (arg === '1' &amp;&amp; hasPingFlag) {
  const ok = await task1Ping();
  process.exit(ok ? 0 : 1);
} else if (arg === 'all') {
  const results = [];
  for (const k of ['2', '3', '4', '5', '6']) {
    results.push(await runners[k]());
  }
  const pass = results.filter(Boolean).length;
  console.log(&#96;=== TONG KET NGHIEM THU: &#36;{pass}/&#36;{results.length} nhiem vu PASS ===&#96;);
  process.exit(pass === results.length ? 0 : 1);
} else if (runners[arg]) {
  const ok = await runners[arg]();
  process.exit(ok ? 0 : 1);
} else {
  console.error('Cach dung: node kiem-thu.mjs &lt;1|2|3|4|5|6|all&gt; [--ping]');
  process.exit(2);
}
EOF

cat &gt; chay/io-lab-2/khoi-dau/proxy-tap.mjs &lt;&lt;'EOF'
// Cong cu proxy TCP cuc bo cho Lab chuong 2 (hoc vien KHONG can sua tep nay)
// Cung cap: dem byte + gia lap tre RTT, va proxy mo phong nginx idle timeout + nghen mang 4G
import net from 'node:net';

// 1) Proxy TCP dem chinh xac byte len/xuong va co the chen tre moi chieu (delayMs -&gt; RTT = 2 * delayMs)
export function taoProxyDemByte(targetPort, listenPort, { delayMs = 0 } = {}) {
  let counting = false;
  let upBytes = 0;
  let downBytes = 0;
  let downSample = '';
  const pairs = new Set();
  const timers = new Set();

  function forwardWithDelay(src, dst, onChunk) {
    let lastFireAt = 0;
    function schedule(fn) {
      if (delayMs &lt;= 0) {
        fn();
        return;
      }
      const now = Date.now();
      const fireAt = Math.max(lastFireAt, now + delayMs);
      lastFireAt = fireAt;
      const t = setTimeout(() =&gt; {
        timers.delete(t);
        fn();
      }, Math.max(0, fireAt - now));
      t.unref();
      timers.add(t);
    }

    src.on('data', (chunk) =&gt; {
      const buf = Buffer.from(chunk);
      schedule(() =&gt; {
        onChunk(buf);
        if (!dst.destroyed) dst.write(buf);
      });
    });
    src.on('end', () =&gt; {
      schedule(() =&gt; {
        if (!dst.destroyed) dst.end();
      });
    });
  }

  const server = net.createServer((clientSock) =&gt; {
    const serverSock = net.connect(targetPort, '127.0.0.1');
    const pair = { clientSock, serverSock };
    pairs.add(pair);

    forwardWithDelay(clientSock, serverSock, (buf) =&gt; {
      if (counting) upBytes += buf.length;
    });
    forwardWithDelay(serverSock, clientSock, (buf) =&gt; {
      if (counting) {
        downBytes += buf.length;
        if (downSample.length &lt; 2500) {
          downSample += buf.toString('latin1');
        }
      }
    });

    clientSock.on('error', () =&gt; serverSock.destroy());
    serverSock.on('error', () =&gt; clientSock.destroy());
    const cleanup = () =&gt; {
      if (clientSock.destroyed &amp;&amp; serverSock.destroyed) pairs.delete(pair);
    };
    clientSock.on('close', cleanup);
    serverSock.on('close', cleanup);
  });

  return new Promise((resolve, reject) =&gt; {
    server.on('error', reject);
    server.listen(listenPort, '127.0.0.1', () =&gt; {
      resolve({
        port: listenPort,
        startCounting() {
          upBytes = 0;
          downBytes = 0;
          downSample = '';
          counting = true;
        },
        stopCounting() {
          counting = false;
        },
        getStats() {
          return {
            upBytes,
            downBytes,
            totalBytes: upBytes + downBytes,
            downSample: downSample.slice(0, 2500),
          };
        },
        close() {
          for (const t of timers) clearTimeout(t);
          timers.clear();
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

// 2) Proxy TCP mo phong nginx proxy_read_timeout (dong ket noi nhan roi), nghen mang 4G tam thoi va dong bang han
export function taoProxyIdleVaNghen(targetPort, listenPort, { idleTimeoutMs = 0 } = {}) {
  const pairs = new Set();
  const timers = new Set();
  let stalled = false;
  let frozen = false;
  let idleKills = 0;

  const server = net.createServer((clientSock) =&gt; {
    const serverSock = net.connect(targetPort, '127.0.0.1');
    const pair = { clientSock, serverSock, qUp: [], qDown: [], idleTimer: null };
    pairs.add(pair);

    function resetIdle() {
      if (idleTimeoutMs &lt;= 0) return;
      if (pair.idleTimer) {
        clearTimeout(pair.idleTimer);
        timers.delete(pair.idleTimer);
      }
      pair.idleTimer = setTimeout(() =&gt; {
        timers.delete(pair.idleTimer);
        idleKills++;
        clientSock.destroy();
        serverSock.destroy();
      }, idleTimeoutMs);
      pair.idleTimer.unref();
      timers.add(pair.idleTimer);
    }

    resetIdle();

    clientSock.on('data', (chunk) =&gt; {
      if (frozen) return;
      if (stalled) {
        pair.qUp.push(Buffer.from(chunk));
        return;
      }
      resetIdle();
      if (!serverSock.destroyed) serverSock.write(chunk);
    });

    serverSock.on('data', (chunk) =&gt; {
      if (frozen) return;
      if (stalled) {
        pair.qDown.push(Buffer.from(chunk));
        return;
      }
      resetIdle();
      if (!clientSock.destroyed) clientSock.write(chunk);
    });

    for (const s of [clientSock, serverSock]) {
      s.on('error', () =&gt; {});
      s.on('close', () =&gt; {
        if (pair.idleTimer) {
          clearTimeout(pair.idleTimer);
          timers.delete(pair.idleTimer);
        }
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
        getIdleKills() {
          return idleKills;
        },
        // Gia lap nghen mang 4G trong ms roi nha lai toan bo goi tin dang giu
        stallFor(ms) {
          stalled = true;
          return new Promise((done) =&gt; {
            const t = setTimeout(() =&gt; {
              timers.delete(t);
              stalled = false;
              for (const pair of pairs) {
                for (const b of pair.qUp) {
                  if (!pair.serverSock.destroyed) pair.serverSock.write(b);
                }
                for (const b of pair.qDown) {
                  if (!pair.clientSock.destroyed) pair.clientSock.write(b);
                }
                pair.qUp.length = 0;
                pair.qDown.length = 0;
              }
              done();
            }, ms);
            t.unref();
            timers.add(t);
          });
        },
        // Gia lap mat mang am tham: ngung chuyen moi byte nhung giu TCP mo (chay duoc tren macOS/Linux/Windows)
        freezeAll() {
          frozen = true;
        },
        close() {
          for (const t of timers) clearTimeout(t);
          timers.clear();
          for (const pair of pairs) {
            if (pair.idleTimer) clearTimeout(pair.idleTimer);
            pair.clientSock.destroy();
            pair.serverSock.destroy();
          }
          pairs.clear();
          return new Promise((r) =&gt; server.close(r));
        },
      });
    });
  });
}
EOF

cat &gt; chay/io-lab-2/khoi-dau/reverse-proxy.mjs &lt;&lt;'EOF'
// MA KHOI DAU (CO LOI) — Reverse proxy 2 worker mo phong nginx (thieu sticky + hong WebSocket upgrade)
// Ban can sua cac cho danh dau TODO trong tep nay
import http from 'node:http';
import net from 'node:net';

let rrCounter = 0;

// TODO (Nhiem vu 4): Thay round-robin bang ham bam khoa client on dinh
// (x-client-ip / x-forwarded-for / remoteAddress) de mo phong ip_hash cua nginx
export function chonWorkerSticky(_req, workers) {
  return workers[rrCounter++ % workers.length];
}

export async function taoReverseProxy({ listenPort, workers, mode = 'default' }) {
  let rrIndex = 0;
  const openSockets = new Set();

  function pickWorker(req) {
    if (mode === 'round-robin') {
      return workers[rrIndex++ % workers.length];
    }
    return chonWorkerSticky(req, workers);
  }

  const server = http.createServer((req, res) =&gt; {
    if (mode === 'bad-route' &amp;&amp; req.url?.startsWith('/socket.io/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }

    if (!req.url?.startsWith('/socket.io/') &amp;&amp; !req.url?.startsWith('/api/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }

    const target = pickWorker(req);
    const proxyReq = http.request(
      {
        hostname: '127.0.0.1',
        port: target.port,
        path: req.url,
        method: req.method,
        headers: req.headers,
      },
      (proxyRes) =&gt; {
        res.writeHead(proxyRes.statusCode ?? 502, proxyRes.headers);
        proxyRes.pipe(res);
      },
    );

    proxyReq.on('error', () =&gt; {
      if (!res.headersSent) {
        res.writeHead(502, { 'Content-Type': 'text/plain' });
      }
      res.end('Bad Gateway');
    });

    req.pipe(proxyReq);
  });

  // TODO (Nhiem vu 4): Sua handler upgrade! Hien tai dang tu choi 400 Bad Request
  // (mo phong nginx quen proxy_set_header Upgrade / Connection).
  // Khi mode khac 'no-upgrade' va 'bad-route', hay mo net.connect toi dung worker sticky
  // va chuyen nguyen request nang cap (giu Upgrade, Connection, Sec-WebSocket-*) roi pipe hai chieu.
  server.on('upgrade', (_req, clientSocket, _head) =&gt; {
    openSockets.add(clientSocket);
    clientSocket.on('close', () =&gt; openSockets.delete(clientSocket));
    clientSocket.end('HTTP/1.1 400 Bad Request&#92;r&#92;nConnection: close&#92;r&#92;nContent-Length: 0&#92;r&#92;n&#92;r&#92;n');
  });

  server.on('connection', (sock) =&gt; {
    openSockets.add(sock);
    sock.on('close', () =&gt; openSockets.delete(sock));
  });

  await new Promise((resolve, reject) =&gt; {
    server.on('error', reject);
    server.listen(listenPort, '127.0.0.1', resolve);
  });

  return {
    port: listenPort,
    async close() {
      for (const s of openSockets) s.destroy();
      openSockets.clear();
      await new Promise((r) =&gt; server.close(r));
    },
  };
}
EOF</code></pre>



<p><strong>Step 2 — Read-only harness files (already written by the 📦 block):</strong> Expand the block below to read the four files — keep them <strong>verbatim</strong>, never edit them; Step 3 shows the three editable starter files.</p>

<details><summary>Read-only harness files (4 files: <code>proxy-tap.mjs</code>, <code>chay-curl.mjs</code>, <code>giu-song.mjs</code>, <code>kiem-thu.mjs</code>)</summary>
<p>Save as <code>chay/io-lab-2/khoi-dau/proxy-tap.mjs</code>:</p>
<pre><code class="language-javascript">// Cong cu proxy TCP cuc bo cho Lab chuong 2 (hoc vien KHONG can sua tep nay)
// Cung cap: dem byte + gia lap tre RTT, va proxy mo phong nginx idle timeout + nghen mang 4G
import net from 'node:net';

// 1) Proxy TCP dem chinh xac byte len/xuong va co the chen tre moi chieu (delayMs -&gt; RTT = 2 * delayMs)
export function taoProxyDemByte(targetPort, listenPort, { delayMs = 0 } = {}) {
  let counting = false;
  let upBytes = 0;
  let downBytes = 0;
  let downSample = '';
  const pairs = new Set();
  const timers = new Set();

  function forwardWithDelay(src, dst, onChunk) {
    let lastFireAt = 0;
    function schedule(fn) {
      if (delayMs &lt;= 0) {
        fn();
        return;
      }
      const now = Date.now();
      const fireAt = Math.max(lastFireAt, now + delayMs);
      lastFireAt = fireAt;
      const t = setTimeout(() =&gt; {
        timers.delete(t);
        fn();
      }, Math.max(0, fireAt - now));
      t.unref();
      timers.add(t);
    }

    src.on('data', (chunk) =&gt; {
      const buf = Buffer.from(chunk);
      schedule(() =&gt; {
        onChunk(buf);
        if (!dst.destroyed) dst.write(buf);
      });
    });
    src.on('end', () =&gt; {
      schedule(() =&gt; {
        if (!dst.destroyed) dst.end();
      });
    });
  }

  const server = net.createServer((clientSock) =&gt; {
    const serverSock = net.connect(targetPort, '127.0.0.1');
    const pair = { clientSock, serverSock };
    pairs.add(pair);

    forwardWithDelay(clientSock, serverSock, (buf) =&gt; {
      if (counting) upBytes += buf.length;
    });
    forwardWithDelay(serverSock, clientSock, (buf) =&gt; {
      if (counting) {
        downBytes += buf.length;
        if (downSample.length &lt; 2500) {
          downSample += buf.toString('latin1');
        }
      }
    });

    clientSock.on('error', () =&gt; serverSock.destroy());
    serverSock.on('error', () =&gt; clientSock.destroy());
    const cleanup = () =&gt; {
      if (clientSock.destroyed &amp;&amp; serverSock.destroyed) pairs.delete(pair);
    };
    clientSock.on('close', cleanup);
    serverSock.on('close', cleanup);
  });

  return new Promise((resolve, reject) =&gt; {
    server.on('error', reject);
    server.listen(listenPort, '127.0.0.1', () =&gt; {
      resolve({
        port: listenPort,
        startCounting() {
          upBytes = 0;
          downBytes = 0;
          downSample = '';
          counting = true;
        },
        stopCounting() {
          counting = false;
        },
        getStats() {
          return {
            upBytes,
            downBytes,
            totalBytes: upBytes + downBytes,
            downSample: downSample.slice(0, 2500),
          };
        },
        close() {
          for (const t of timers) clearTimeout(t);
          timers.clear();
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

// 2) Proxy TCP mo phong nginx proxy_read_timeout (dong ket noi nhan roi), nghen mang 4G tam thoi va dong bang han
export function taoProxyIdleVaNghen(targetPort, listenPort, { idleTimeoutMs = 0 } = {}) {
  const pairs = new Set();
  const timers = new Set();
  let stalled = false;
  let frozen = false;
  let idleKills = 0;

  const server = net.createServer((clientSock) =&gt; {
    const serverSock = net.connect(targetPort, '127.0.0.1');
    const pair = { clientSock, serverSock, qUp: [], qDown: [], idleTimer: null };
    pairs.add(pair);

    function resetIdle() {
      if (idleTimeoutMs &lt;= 0) return;
      if (pair.idleTimer) {
        clearTimeout(pair.idleTimer);
        timers.delete(pair.idleTimer);
      }
      pair.idleTimer = setTimeout(() =&gt; {
        timers.delete(pair.idleTimer);
        idleKills++;
        clientSock.destroy();
        serverSock.destroy();
      }, idleTimeoutMs);
      pair.idleTimer.unref();
      timers.add(pair.idleTimer);
    }

    resetIdle();

    clientSock.on('data', (chunk) =&gt; {
      if (frozen) return;
      if (stalled) {
        pair.qUp.push(Buffer.from(chunk));
        return;
      }
      resetIdle();
      if (!serverSock.destroyed) serverSock.write(chunk);
    });

    serverSock.on('data', (chunk) =&gt; {
      if (frozen) return;
      if (stalled) {
        pair.qDown.push(Buffer.from(chunk));
        return;
      }
      resetIdle();
      if (!clientSock.destroyed) clientSock.write(chunk);
    });

    for (const s of [clientSock, serverSock]) {
      s.on('error', () =&gt; {});
      s.on('close', () =&gt; {
        if (pair.idleTimer) {
          clearTimeout(pair.idleTimer);
          timers.delete(pair.idleTimer);
        }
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
        getIdleKills() {
          return idleKills;
        },
        // Gia lap nghen mang 4G trong ms roi nha lai toan bo goi tin dang giu
        stallFor(ms) {
          stalled = true;
          return new Promise((done) =&gt; {
            const t = setTimeout(() =&gt; {
              timers.delete(t);
              stalled = false;
              for (const pair of pairs) {
                for (const b of pair.qUp) {
                  if (!pair.serverSock.destroyed) pair.serverSock.write(b);
                }
                for (const b of pair.qDown) {
                  if (!pair.clientSock.destroyed) pair.clientSock.write(b);
                }
                pair.qUp.length = 0;
                pair.qDown.length = 0;
              }
              done();
            }, ms);
            t.unref();
            timers.add(t);
          });
        },
        // Gia lap mat mang am tham: ngung chuyen moi byte nhung giu TCP mo (chay duoc tren macOS/Linux/Windows)
        freezeAll() {
          frozen = true;
        },
        close() {
          for (const t of timers) clearTimeout(t);
          timers.clear();
          for (const pair of pairs) {
            if (pair.idleTimer) clearTimeout(pair.idleTimer);
            pair.clientSock.destroy();
            pair.serverSock.destroy();
          }
          pairs.clear();
          return new Promise((r) =&gt; server.close(r));
        },
      });
    });
  });
}</code></pre>
<p>Save as <code>chay/io-lab-2/khoi-dau/chay-curl.mjs</code>:</p>
<pre><code class="language-javascript">// Chay 3 lenh curl THAT len 2 worker + reverse proxy (Bai 2.4) roi tu dong moi server
// Cach dung: node chay/io-lab-2/khoi-dau/chay-curl.mjs
import { execFile } from 'node:child_process';
import { taoWorker } from './gateway.mjs';
import { taoReverseProxy } from './reverse-proxy.mjs';

const hardExit = setTimeout(() =&gt; {
  console.error('TIMEOUT: vuot qua 20s');
  process.exit(1);
}, 20000);
hardExit.unref();

function runCurl(args) {
  return new Promise((resolve) =&gt; {
    execFile(
      'curl',
      ['--noproxy', '127.0.0.1,localhost', ...args],
      { encoding: 'utf8', timeout: 5000 },
      (err, stdout) =&gt; {
        if (!err) {
          resolve({ code: 0, out: String(stdout ?? '').trim() });
        } else {
          resolve({ code: typeof err.code === 'number' ? err.code : 1, out: String(stdout ?? '').trim() });
        }
      },
    );
  });
}

const wA = await taoWorker({ name: 'worker-A', port: 19194, profile: 'prod' });
const wB = await taoWorker({ name: 'worker-B', port: 19195, profile: 'prod' });
const workers = [
  { name: 'worker-A', port: 19194 },
  { name: 'worker-B', port: 19195 },
];

const proxyOk = await taoReverseProxy({ listenPort: 19196, workers, mode: 'default' });
const proxyNoUpg = await taoReverseProxy({ listenPort: 19197, workers, mode: 'no-upgrade' });
const proxyBadRoute = await taoReverseProxy({ listenPort: 19198, workers, mode: 'bad-route' });
const proxyRR = await taoReverseProxy({ listenPort: 19193, workers, mode: 'round-robin' });

try {
  console.log('=== LENH 1 (curl) — DOC ENGINE.IO OPEN, KIEM 404/000 &amp; THU NANG CAP WS ===');
  const openRaw = (await runCurl(['-s', 'http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling'])).out;
  const openMasked = openRaw.replace(/"sid":"[^"]+"/, '"sid":"&lt;sid-ngau-nhien&gt;"');
  console.log(&#96;OPEN (19196 chuan)  : &#36;{openMasked}&#96;);

  const code404 = (
    await runCurl([
      '-s',
      '-o',
      '/dev/null',
      '-w',
      '%{http_code}',
      'http://127.0.0.1:19198/socket.io/?EIO=4&amp;transport=polling',
    ])
  ).out;
  console.log(&#96;Sai route (19198)   : HTTP &#36;{code404}&#96;);

  const dead = await runCurl([
    '-s',
    '-m',
    '2',
    '-o',
    '/dev/null',
    '-w',
    '%{http_code}',
    'http://127.0.0.1:19199/socket.io/?EIO=4&amp;transport=polling',
  ]);
  console.log(&#96;Cong chet (19199)   : HTTP &#36;{dead.out} (curl exit=&#36;{dead.code})&#96;);

  const openNoUpg = (await runCurl(['-s', 'http://127.0.0.1:19197/socket.io/?EIO=4&amp;transport=polling'])).out;
  const upgList = openNoUpg.match(/"upgrades":&#92;[[^&#92;]]*&#92;]/)?.[0] ?? '';
  console.log(&#96;Thieu Upgrade (OPEN): &#36;{upgList}  (OPEN van quang cao websocket!)&#96;);

  for (const [label, port] of [
    ['19196 chuan     ', 19196],
    ['19197 thieu Upg ', 19197],
  ]) {
    const st = (
      await runCurl([
        '-s',
        '-o',
        '/dev/null',
        '-m',
        '1',
        '-w',
        '%{http_code}',
        '-H',
        'Connection: Upgrade',
        '-H',
        'Upgrade: websocket',
        '-H',
        'Sec-WebSocket-Version: 13',
        '-H',
        'Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==',
        &#96;http://127.0.0.1:&#36;{port}/socket.io/?EIO=4&amp;transport=websocket&#96;,
      ])
    ).out;
    console.log(&#96;Thu WS Upgrade &#36;{label} =&gt; HTTP &#36;{st}&#96;);
  }

  console.log('');
  console.log('=== LENH 2 (curl) — KIEM STICKY: LAY 1 SID ROI GUI 6 POST (NOOP "6") ===');
  for (const [label, port] of [
    ['19193 round-robin', 19193],
    ['19196 sticky     ', 19196],
  ]) {
    const body = (await runCurl(['-s', &#96;http://127.0.0.1:&#36;{port}/socket.io/?EIO=4&amp;transport=polling&#96;])).out;
    const sid = JSON.parse(body.slice(1)).sid;
    const codes = [];
    for (let i = 0; i &lt; 6; i++) {
      const c = (
        await runCurl([
          '-s',
          '-X',
          'POST',
          '-d',
          '6',
          '-o',
          '/dev/null',
          '-w',
          '%{http_code}',
          &#96;http://127.0.0.1:&#36;{port}/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{sid}&#96;,
        ])
      ).out;
      codes.push(c);
    }
    console.log(&#96;&#36;{label} =&gt; &#36;{codes.join(' ')}&#96;);
  }

  console.log('');
  console.log('=== LENH 3 (curl) — KIEM AUTH KHONG CAN TRINH DUYET (44 vs 40) ===');
  for (const [label, token] of [
    ['Token sai (tok-gia)', 'tok-gia'],
    ['Token dung (tok-an)', 'tok-an'],
  ]) {
    const body = (await runCurl(['-s', 'http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling'])).out;
    const sid = JSON.parse(body.slice(1)).sid;
    const postRes = (
      await runCurl([
        '-s',
        '-X',
        'POST',
        '-H',
        'Content-Type: text/plain',
        '--data-binary',
        &#96;40&#36;{JSON.stringify({ token })}&#96;,
        &#96;http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{sid}&#96;,
      ])
    ).out;
    const pollRaw = (
      await runCurl(['-s', &#96;http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{sid}&#96;])
    ).out;
    const pollMasked = pollRaw.replace(/"sid":"[^"]+"/, '"sid":"&lt;sid-socketio&gt;"');
    console.log(&#96;&#36;{label} =&gt; POST="&#36;{postRes}" | GET tiep="&#36;{pollMasked}"&#96;);
  }
} finally {
  await Promise.all([
    proxyOk.close(),
    proxyNoUpg.close(),
    proxyBadRoute.close(),
    proxyRR.close(),
    wA.close(),
    wB.close(),
  ]);
}</code></pre>
<p>Save as <code>chay/io-lab-2/khoi-dau/giu-song.mjs</code>:</p>
<pre><code class="language-javascript">// Giu song 2 worker + 4 cong reverse proxy (19193, 19196, 19197, 19198) de tu tay go lenh curl (Bai 2.4)
// Cach dung: node chay/io-lab-2/khoi-dau/giu-song.mjs   (bam Ctrl+C de dung sach)
import { taoWorker } from './gateway.mjs';
import { taoReverseProxy } from './reverse-proxy.mjs';

const wA = await taoWorker({ name: 'worker-A', port: 19194, profile: 'prod' });
const wB = await taoWorker({ name: 'worker-B', port: 19195, profile: 'prod' });
const workers = [
  { name: 'worker-A', port: 19194 },
  { name: 'worker-B', port: 19195 },
];

const proxyOk = await taoReverseProxy({ listenPort: 19196, workers, mode: 'default' });
const proxyNoUpg = await taoReverseProxy({ listenPort: 19197, workers, mode: 'no-upgrade' });
const proxyBadRoute = await taoReverseProxy({ listenPort: 19198, workers, mode: 'bad-route' });
const proxyRR = await taoReverseProxy({ listenPort: 19193, workers, mode: 'round-robin' });

console.log('=== DANG CHAY CUM 2 WORKER + REVERSE PROXY DE THU CURL THU CONG ===');
console.log('  19196 : proxy chuan (default — sticky + WS upgrade sau khi lam xong Nhiem vu 4)');
console.log('  19197 : proxy thieu Upgrade header (HTTP 400 khi thu WS Upgrade)');
console.log('  19198 : proxy sai route /socket.io/ (HTTP 404)');
console.log('  19193 : proxy round-robin khong sticky (xen ke 400/200)');
console.log('  19199 : cong dong (khong lang nghe -&gt; HTTP 000 / curl exit=7)');
console.log('Mo terminal thu 2 de go cac lenh curl. Bam Ctrl+C o day de dung sach.');

let closing = false;
async function shutdown() {
  if (closing) return;
  closing = true;
  console.log('&#92;nDang dong proxy va 2 worker...');
  await Promise.all([
    proxyOk.close(),
    proxyNoUpg.close(),
    proxyBadRoute.close(),
    proxyRR.close(),
    wA.close(),
    wB.close(),
  ]);
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);</code></pre>
<p>Save as <code>chay/io-lab-2/khoi-dau/kiem-thu.mjs</code>:</p>
<pre><code class="language-javascript">// Bo chay kiem thu &amp; chan doan cho Lab chuong 2 — LabFlow Live Desk (Transport &amp; Upgrade)
// Cach dung: node kiem-thu.mjs &lt;1|2|3|4|5|6|all&gt; [--ping]
import http from 'node:http';
import { Server } from 'socket.io';
import { io as createClient } from 'socket.io-client';
import { taoProxyDemByte, taoProxyIdleVaNghen } from './proxy-tap.mjs';
import { taoWorker, PROD_HEARTBEAT, LAB_HEARTBEAT, MAX_SOCKET_BYTES } from './gateway.mjs';
import { taoReverseProxy } from './reverse-proxy.mjs';
import { doTangSocketIO, kiemTraOpenVaUpgrade, kiemTraSticky, kiemTraAuth } from './chan-doan.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const hardExit = setTimeout(() =&gt; {
  console.error('TIMEOUT: kiem-thu vuot qua 28s');
  process.exit(1);
}, 28000);
hardExit.unref();

const BROWSER_HEADERS = {
  cookie: 'backend_token=' + 'x'.repeat(190) + '; theme=dark',
  'user-agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
};

function httpUpload(baseUrl, buf) {
  return new Promise((resolve) =&gt; {
    const u = new URL('/api/uploads', baseUrl);
    const req = http.request(
      {
        hostname: u.hostname,
        port: Number(u.port),
        path: u.pathname,
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': buf.length },
      },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try {
            json = JSON.parse(text);
          } catch {}
          resolve({ status: res.statusCode ?? 0, json, text });
        });
      },
    );
    req.on('error', (err) =&gt; resolve({ status: 0, json: null, text: err.message }));
    req.write(buf);
    req.end();
  });
}

// ============================================================================
// TASK 1: CHAN DOAN 4 SU CO TREN BAN KHOI DAU
// ============================================================================
async function task1() {
  console.log('=== TASK 1: CHAN DOAN 4 SU CO TRANSPORT TREN BAN KHOI DAU ===');

  // Su co 1: Heartbeat vs proxy idle 5s &amp; nghen 4G 1.5s
  const wHb = await taoWorker({ name: 'hb-diag', port: 19171, profile: 'lab' });
  const idleProxy = await taoProxyIdleVaNghen(19171, 19172, { idleTimeoutMs: 2500 });
  const cIdle = createClient('http://127.0.0.1:19172', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  let idleReason = 'still-open';
  cIdle.on('disconnect', (r) =&gt; {
    idleReason = r;
  });
  await new Promise((r) =&gt; cIdle.once('connect', r));
  await sleep(3100);
  cIdle.close();
  await idleProxy.close();
  await wHb.close();
  console.log(
    &#96;[Su co 1 - Heartbeat] PROD=&#36;{PROD_HEARTBEAT.pingInterval}/&#36;{PROD_HEARTBEAT.pingTimeout}ms | LAB=&#36;{LAB_HEARTBEAT.pingInterval}/&#36;{LAB_HEARTBEAT.pingTimeout}ms | sau proxy idle 2.5s =&gt; client="&#36;{idleReason}"&#96;,
  );

  // Su co 2: Reverse proxy 2 worker (sticky &amp; WS upgrade)
  const engErrors = [];
  const wA = await taoWorker({
    name: 'worker-A',
    port: 19173,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'engine_error') engErrors.push(e);
    },
  });
  const wB = await taoWorker({
    name: 'worker-B',
    port: 19174,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'engine_error') engErrors.push(e);
    },
  });
  const proxy = await taoReverseProxy({
    listenPort: 19175,
    workers: [
      { name: 'worker-A', port: 19173 },
      { name: 'worker-B', port: 19174 },
    ],
  });

  const cPoll = createClient('http://127.0.0.1:19175', {
    transports: ['polling', 'websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
    extraHeaders: { 'x-client-ip': '10.0.0.1' },
  });
  const pollRes = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve({ ok: false, err: 'timeout' }), 2000);
    t.unref();
    cPoll.once('connect', () =&gt; {
      clearTimeout(t);
      resolve({ ok: true, transport: cPoll.io.engine.transport.name });
    });
    cPoll.once('connect_error', (err) =&gt; {
      clearTimeout(t);
      resolve({ ok: false, err: err.message });
    });
  });
  const stickyReport = await kiemTraSticky('http://127.0.0.1:19175', 6);
  const openReport = await kiemTraOpenVaUpgrade('http://127.0.0.1:19175');
  cPoll.close();

  // Su co 4: Binary payload &amp; maxHttpBufferSize + POST /api/uploads
  const upRes = await httpUpload('http://127.0.0.1:19173', Buffer.alloc(1024, 7));
  const cBin = createClient('http://127.0.0.1:19173', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  await new Promise((r) =&gt; cBin.once('connect', r));
  const recvType = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve('timeout'), 1500);
    t.unref();
    cBin.once('thumb:recv', (data) =&gt; {
      clearTimeout(t);
      resolve(Buffer.isBuffer(data) ? &#96;Buffer(&#36;{data.length}B)&#96; : &#96;&#36;{typeof data}(&#36;{String(data).length} chars)&#96;);
    });
    cBin.emit('thumb:send', Buffer.alloc(1024, 42));
  });
  cBin.close();

  await proxy.close();
  await wA.close();
  await wB.close();

  console.log(
    &#96;[Su co 2 - Proxy 2W ] connect=&#36;{pollRes.ok ? 'OK' : &#96;FAIL("&#36;{pollRes.err}")&#96;} | engineErrors=&#36;{engErrors.length} (&#36;{engErrors[0]?.message ?? 'none'}) | wsUpgradeHTTP=&#36;{openReport.wsUpgradeStatus}&#96;,
  );
  console.log(
    &#96;[Su co 3 - Chan doan] kiemTraSticky statuses=[&#36;{stickyReport.statuses.join(',')}] sticky=&#36;{stickyReport.sticky} | openParsed=&#36;{Boolean(openReport.open)}&#96;,
  );
  console.log(
    &#96;[Su co 4 - Binary   ] maxHttpBufferSize=&#36;{MAX_SOCKET_BYTES} B | thumb:recv=&#36;{recvType} | POST /api/uploads HTTP=&#36;{upRes.status}&#96;,
  );
  return true;
}

// Tai hien truc tiep Su co 1 (--ping): rớt im lang "transport close" do pingInterval &gt; proxy idle
// tren ca WebSocket lan Polling, va ngat nham "ping timeout" do nghen 4G 1.5s &gt; pingTimeout
async function task1Ping() {
  console.log(
    &#96;=== TASK 1 (--ping): TAI HIEN SU CO NHIP TIM (LAB=&#36;{LAB_HEARTBEAT.pingInterval}/&#36;{LAB_HEARTBEAT.pingTimeout}ms) ===&#96;,
  );

  async function runIdleProbe(transport, srvPort, proxyPort) {
    let srvReason = 'still-open';
    const w = await taoWorker({
      name: &#96;idle-&#36;{transport}&#96;,
      port: srvPort,
      profile: 'lab',
      onEvent: (e) =&gt; {
        if (e.type === 'disconnect' &amp;&amp; srvReason === 'still-open') srvReason = e.reason;
      },
    });
    const p = await taoProxyIdleVaNghen(srvPort, proxyPort, { idleTimeoutMs: 2500 });
    const c = createClient(&#96;http://127.0.0.1:&#36;{proxyPort}&#96;, {
      transports: [transport],
      auth: { token: 'tok-an' },
      reconnection: false,
    });
    let cliReason = 'still-open';
    let elapsedMs = 0;
    let tConnect = 0;
    let doneResolve;
    const done = new Promise((r) =&gt; (doneResolve = r));
    c.on('disconnect', (r) =&gt; {
      if (cliReason === 'still-open') {
        cliReason = r;
        elapsedMs = Date.now() - tConnect;
        doneResolve();
      }
    });
    await new Promise((r) =&gt; c.once('connect', r));
    tConnect = Date.now();
    await Promise.race([done, sleep(3200)]);
    await sleep(100);
    const idleKills = p.getIdleKills();
    const finalCli = cliReason;
    const finalSrv = srvReason;
    c.close();
    await p.close();
    await w.close();
    return { transport, cliReason: finalCli, srvReason: finalSrv, idleKills, elapsedSec: (elapsedMs / 1000).toFixed(1) };
  }

  const [wsIdle, pollIdle, stallRes] = await Promise.all([
    runIdleProbe('websocket', 19171, 19172),
    runIdleProbe('polling', 19173, 19174),
    (async () =&gt; {
      let srvReason = 'still-open';
      const w = await taoWorker({
        name: 'stall-diag',
        port: 19175,
        profile: 'lab',
        pingInterval: 1000,
        pingTimeout: LAB_HEARTBEAT.pingTimeout,
        onEvent: (e) =&gt; {
          if (e.type === 'disconnect' &amp;&amp; srvReason === 'still-open') srvReason = e.reason;
        },
      });
      const p = await taoProxyIdleVaNghen(19175, 19176, { idleTimeoutMs: 0 });
      const c = createClient('http://127.0.0.1:19176', {
        transports: ['websocket'],
        auth: { token: 'tok-an' },
        reconnection: false,
      });
      let cliReason = 'still-open';
      c.on('disconnect', (r) =&gt; {
        if (cliReason === 'still-open') cliReason = r;
      });
      await new Promise((r) =&gt; c.once('connect', r));
      await sleep(300);
      await p.stallFor(1500);
      await sleep(600);
      const finalCli = cliReason;
      const finalSrv = srvReason;
      c.close();
      await p.close();
      await w.close();
      return { cliReason: finalCli, srvReason: finalSrv };
    })(),
  ]);

  console.log(
    &#96;[Idle 2.5s / WebSocket] idleKills=&#36;{wsIdle.idleKills} | client="&#36;{wsIdle.cliReason}" | server="&#36;{wsIdle.srvReason}"&#36;{wsIdle.cliReason !== 'still-open' ? &#96; (sau ~&#36;{wsIdle.elapsedSec}s)&#96; : ''}&#96;,
  );
  console.log(
    &#96;[Idle 2.5s / Polling  ] idleKills=&#36;{pollIdle.idleKills} | client="&#36;{pollIdle.cliReason}" | server="&#36;{pollIdle.srvReason}"&#36;{pollIdle.cliReason !== 'still-open' ? &#96; (sau ~&#36;{pollIdle.elapsedSec}s)&#96; : ''}&#96;,
  );
  console.log(
    &#96;[Nghen 4G 1.5s / WS   ] pingTimeout=&#36;{LAB_HEARTBEAT.pingTimeout}ms =&gt; client="&#36;{stallRes.cliReason}" | server="&#36;{stallRes.srvReason}"&#96;,
  );
  return true;
}

// ============================================================================
// TASK 2: DO THAT OVERHEAD BYTE TCP &amp; DO TRE RTT (BAI 2.1)
// ============================================================================
async function doTrenDay(transport, kieu, srvPort, proxyPort) {
  const srv = http.createServer();
  const io = new Server(srv);
  let sock;
  io.on('connection', (s) =&gt; {
    sock = s;
  });
  await new Promise((r) =&gt; srv.listen(srvPort, '127.0.0.1', r));
  const proxy = await taoProxyDemByte(srvPort, proxyPort);

  const client = createClient(&#96;http://127.0.0.1:&#36;{proxyPort}&#96;, {
    transports: [transport],
    extraHeaders: BROWSER_HEADERS,
    reconnection: false,
  });
  let got = 0;
  client.on('m', () =&gt; got++);
  await new Promise((r) =&gt; client.once('connect', r));
  await sleep(150);

  proxy.startCounting();
  if (kieu === 'don-cuc') {
    for (let i = 0; i &lt; 20; i++) sock.emit('m', { i, t: 'hello world' });
    await sleep(250);
  } else {
    for (let i = 0; i &lt; 20; i++) {
      sock.emit('m', { i, t: 'hello world' });
      await sleep(90);
    }
    await sleep(150);
  }
  proxy.stopCounting();
  const stats = proxy.getStats();

  client.close();
  await proxy.close();
  await new Promise((r) =&gt; io.close(r));
  return { transport, kieu, ...stats, got, perMsg: Math.round(stats.totalBytes / Math.max(got, 1)) };
}

async function doDoTre(transport, srvPort, proxyPort) {
  const srv = http.createServer();
  const io = new Server(srv);
  let sock;
  io.on('connection', (s) =&gt; {
    sock = s;
    s.on('echo', (d, ack) =&gt; ack?.(d));
  });
  await new Promise((r) =&gt; srv.listen(srvPort, '127.0.0.1', r));
  const proxy = await taoProxyDemByte(srvPort, proxyPort, { delayMs: 50 }); // RTT = 100 ms

  const client = createClient(&#96;http://127.0.0.1:&#36;{proxyPort}&#96;, {
    transports: [transport],
    reconnection: false,
  });
  await new Promise((r) =&gt; client.once('connect', r));
  await sleep(180);

  // 1) emit + ack (3 luot lay trung binh)
  let sumAck = 0;
  for (let i = 0; i &lt; 3; i++) {
    const t0 = Date.now();
    await new Promise((r) =&gt; client.emit('echo', { i }, r));
    sumAck += Date.now() - t0;
    await sleep(140);
  }
  const avgAck = Math.round(sumAck / 3);

  // 2) 2 tin server day xuong cach nhau 10 ms
  const arr = [];
  const tStart = Date.now();
  const got2 = new Promise((resolve) =&gt; {
    client.on('burst2', () =&gt; {
      arr.push(Date.now() - tStart);
      if (arr.length === 2) resolve();
    });
  });
  sock.emit('burst2', 1);
  await sleep(10);
  sock.emit('burst2', 2);
  await got2;

  client.close();
  await proxy.close();
  await new Promise((r) =&gt; io.close(r));
  return { transport, avgAck, msg1Ms: arr[0], msg2Ms: arr[1], gapMs: arr[1] - arr[0] };
}

async function task2() {
  console.log('=== TASK 2: DO OVERHEAD BYTE TCP &amp; DO TRE RTT (POLLING VS WEBSOCKET) ===');

  const engPoll = await doTangSocketIO('polling', 19177, 20);
  const engWs = await doTangSocketIO('websocket', 19178, 20);
  console.log(
    &#96;[Tang Socket.IO] polling=&#36;{engPoll.bytesFromServer} B (&#36;{engPoll.msgsReceived}/20) | websocket=&#36;{engWs.bytesFromServer} B (&#36;{engWs.msgsReceived}/20)&#96;,
  );

  const wirePollBurst = await doTrenDay('polling', 'don-cuc', 19177, 19178);
  const wireWsBurst = await doTrenDay('websocket', 'don-cuc', 19177, 19178);
  const wirePollSparse = await doTrenDay('polling', 'thua', 19177, 19178);
  const wireWsSparse = await doTrenDay('websocket', 'thua', 19177, 19178);

  const fmt = (r) =&gt;
    &#96;&#36;{r.transport.padEnd(9)} &#36;{r.kieu.padEnd(7)} | up=&#36;{String(r.upBytes).padStart(5)} B | down=&#36;{String(r.downBytes).padStart(5)} B | tong=&#36;{String(r.totalBytes).padStart(5)} B (~&#36;{String(r.perMsg).padStart(3)} B/tin, &#36;{r.got}/20)&#96;;
  console.log(&#96;[Tren day TCP]   &#36;{fmt(wirePollBurst)}&#96;);
  console.log(&#96;[Tren day TCP]   &#36;{fmt(wireWsBurst)}&#96;);
  console.log(&#96;[Tren day TCP]   &#36;{fmt(wirePollSparse)}&#96;);
  console.log(&#96;[Tren day TCP]   &#36;{fmt(wireWsSparse)}&#96;);

  const ratioBurst = (wirePollBurst.totalBytes / wireWsBurst.totalBytes).toFixed(1);
  const ratioSparse = (wirePollSparse.totalBytes / wireWsSparse.totalBytes).toFixed(1);
  console.log(&#96;[Ti le overhead] don-cuc: polling/ws = &#36;{ratioBurst}x | thua: polling/ws = &#36;{ratioSparse}x&#96;);

  const latPoll = await doDoTre('polling', 19179, 19180);
  const latWs = await doDoTre('websocket', 19179, 19180);
  console.log(
    &#96;[RTT gia lap 100ms] polling   emit+ack~&#36;{latPoll.avgAck}ms | 2 tin cach 10ms: tin1~&#36;{latPoll.msg1Ms}ms, tin2~&#36;{latPoll.msg2Ms}ms (lech ~&#36;{latPoll.gapMs}ms)&#96;,
  );
  console.log(
    &#96;[RTT gia lap 100ms] websocket emit+ack~&#36;{latWs.avgAck}ms | 2 tin cach 10ms: tin1~&#36;{latWs.msg1Ms}ms, tin2~&#36;{latWs.msg2Ms}ms (lech ~&#36;{latWs.gapMs}ms)&#96;,
  );

  const ok =
    engPoll.bytesFromServer &gt; 0 &amp;&amp;
    engPoll.bytesFromServer === engWs.bytesFromServer &amp;&amp;
    engPoll.msgsReceived === 20 &amp;&amp;
    engWs.msgsReceived === 20 &amp;&amp;
    wirePollSparse.totalBytes &gt; wireWsSparse.totalBytes * 10 &amp;&amp;
    wirePollSparse.totalBytes &gt; wirePollBurst.totalBytes * 3 &amp;&amp;
    latPoll.gapMs &gt; latWs.gapMs + 50;

  console.log(&#96;KQ Task 2: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

function docOpenPacket(baseUrl) {
  return new Promise((resolve) =&gt; {
    const u = new URL('/socket.io/?EIO=4&amp;transport=polling', baseUrl);
    const req = http.get(
      { hostname: u.hostname, port: Number(u.port), path: u.pathname + u.search },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          const body = Buffer.concat(chunks).toString('utf8');
          if (res.statusCode === 200 &amp;&amp; body.startsWith('0{')) {
            try {
              return resolve(JSON.parse(body.slice(1)));
            } catch {}
          }
          resolve(null);
        });
      },
    );
    req.on('error', () =&gt; resolve(null));
  });
}

// ============================================================================
// TASK 3: PINGINTERVAL &amp; PINGTIMEOUT VS PROXY IDLE &amp; NGHEN 4G (BAI 2.2)
// ============================================================================
async function task3() {
  console.log('=== TASK 3: PINGINTERVAL &amp; PINGTIMEOUT (PROXY IDLE 5S &amp; NGHEN 4G 1.5S) ===');

  // 3.1: Kiem tra goi OPEN cua cau hinh production (25s / 60s)
  const wProd = await taoWorker({ name: 'prod-check', port: 19181, profile: 'prod' });
  const openJson = await docOpenPacket('http://127.0.0.1:19181');
  await wProd.close();
  const okProd = openJson?.pingInterval === 25000 &amp;&amp; openJson?.pingTimeout === 60000;
  console.log(
    &#96;[3.1 OPEN prod ] pingInterval=&#36;{openJson?.pingInterval ?? 'none'}ms | pingTimeout=&#36;{openJson?.pingTimeout ?? 'none'}ms | maxDetect=&#36;{(openJson?.pingInterval ?? 0) + (openJson?.pingTimeout ?? 0)}ms&#96;,
  );

  // Chay song song 3.2 (idle proxy 5s), 3.3 (nghen 4G 1.5s), 3.4 (dong bang han -&gt; ping timeout)
  const [resIdle, resStall, resDead] = await Promise.all([
    // 3.2: Song qua proxy idleTimeout = 5000 ms trong 6200 ms (0 lan rot)
    (async () =&gt; {
      const w = await taoWorker({ name: 'hb-idle', port: 19181, profile: 'lab' });
      const p = await taoProxyIdleVaNghen(19181, 19182, { idleTimeoutMs: 5000 });
      const c = createClient('http://127.0.0.1:19182', {
        transports: ['websocket'],
        auth: { token: 'tok-an' },
        reconnection: false,
      });
      let drops = 0;
      let lastReason = 'none';
      c.on('disconnect', (r) =&gt; {
        drops++;
        lastReason = r;
      });
      await new Promise((r) =&gt; c.once('connect', r));
      await sleep(6200);
      const stillConnected = c.connected;
      const dropsBeforeClose = drops;
      const reasonBeforeClose = lastReason;
      c.close();
      await p.close();
      await w.close();
      return { ok: stillConnected &amp;&amp; dropsBeforeClose === 0, drops: dropsBeforeClose, lastReason: reasonBeforeClose, idleKills: p.getIdleKills() };
    })(),

    // 3.3: Song qua dot nghen mang 4G 1500 ms (dat pingInterval=1000ms de chac chan co 1 PING roi giua dot nghen, dung dung LAB_HEARTBEAT.pingTimeout cua hoc vien)
    (async () =&gt; {
      const w = await taoWorker({
        name: 'hb-stall',
        port: 19183,
        profile: 'lab',
        pingInterval: 1000,
        pingTimeout: LAB_HEARTBEAT.pingTimeout,
      });
      const p = await taoProxyIdleVaNghen(19183, 19184, { idleTimeoutMs: 0 });
      const c = createClient('http://127.0.0.1:19184', {
        transports: ['websocket'],
        auth: { token: 'tok-an' },
        reconnection: false,
      });
      let dropped = false;
      let reason = 'none';
      c.on('disconnect', (r) =&gt; {
        dropped = true;
        reason = r;
      });
      await new Promise((r) =&gt; c.once('connect', r));
      await sleep(300);
      await p.stallFor(1500);
      await sleep(600);
      const alive = c.connected &amp;&amp; !dropped;
      const reasonBeforeClose = reason;
      c.close();
      await p.close();
      await w.close();
      return { ok: alive, dropped, reason: reasonBeforeClose };
    })(),

    // 3.4: Client mat mang han (freezeAll) -&gt; server phat hien "ping timeout" trong &lt;= pingInterval + pingTimeout + 1s
    (async () =&gt; {
      let srvReason = 'none';
      let elapsedMs = 0;
      let tFreeze = 0;
      let doneResolve;
      const donePromise = new Promise((r) =&gt; (doneResolve = r));
      const w = await taoWorker({
        name: 'hb-dead',
        port: 19185,
        profile: 'lab',
        onEvent: (e) =&gt; {
          if (e.type === 'disconnect') {
            srvReason = e.reason;
            elapsedMs = Date.now() - tFreeze;
            doneResolve();
          }
        },
      });
      const p = await taoProxyIdleVaNghen(19185, 19186, { idleTimeoutMs: 0 });
      const c = createClient('http://127.0.0.1:19186', {
        transports: ['websocket'],
        auth: { token: 'tok-an' },
        reconnection: false,
      });
      await new Promise((r) =&gt; c.once('connect', r));
      tFreeze = Date.now();
      p.freezeAll();
      await Promise.race([donePromise, sleep(6500)]);
      c.close();
      await p.close();
      await w.close();
      const maxExpected = LAB_HEARTBEAT.pingInterval + LAB_HEARTBEAT.pingTimeout + 1000;
      const ok = srvReason === 'ping timeout' &amp;&amp; elapsedMs &gt;= LAB_HEARTBEAT.pingTimeout - 200 &amp;&amp; elapsedMs &lt;= maxExpected;
      return { ok, srvReason, elapsedSec: (elapsedMs / 1000).toFixed(1) };
    })(),
  ]);

  console.log(
    &#96;[3.2 Idle 5.0s ] giu song 6.2s: drops=&#36;{resIdle.drops} | idleKills=&#36;{resIdle.idleKills} | reason="&#36;{resIdle.lastReason}"&#96;,
  );
  console.log(
    &#96;[3.3 Nghen 1.5s] qua nghen 4G 1.5s: songSot=&#36;{resStall.ok} | reason="&#36;{resStall.reason}"&#96;,
  );
  const minTheory = (LAB_HEARTBEAT.pingTimeout / 1000).toFixed(1);
  const maxTheory = ((LAB_HEARTBEAT.pingInterval + LAB_HEARTBEAT.pingTimeout) / 1000).toFixed(1);
  const maxAccept = ((LAB_HEARTBEAT.pingInterval + LAB_HEARTBEAT.pingTimeout + 1000) / 1000).toFixed(1);
  console.log(
    &#96;[3.4 Mat mang  ] dong bang han: server="&#36;{resDead.srvReason}" sau ~&#36;{resDead.elapsedSec}s (ly thuyet &#36;{minTheory}s..&#36;{maxTheory}s, chap nhan &lt;= &#36;{maxAccept}s)&#96;,
  );

  const ok = okProd &amp;&amp; resIdle.ok &amp;&amp; resStall.ok &amp;&amp; resDead.ok;
  console.log(&#96;KQ Task 3: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

// ============================================================================
// TASK 4: STICKY SESSIONS &amp; WEBSOCKET UPGRADE SAU 2 WORKER (BAI 2.3)
// ============================================================================
async function task4() {
  console.log('=== TASK 4: STICKY SESSIONS &amp; WEBSOCKET UPGRADE TREN CUM 2 WORKER ===');

  const engErrors = [];
  const wA = await taoWorker({
    name: 'worker-A',
    port: 19185,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'engine_error') engErrors.push(e);
    },
  });
  const wB = await taoWorker({
    name: 'worker-B',
    port: 19186,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'engine_error') engErrors.push(e);
    },
  });
  const workers = [
    { name: 'worker-A', port: 19185 },
    { name: 'worker-B', port: 19186 },
  ];

  // 4.1: Doi chieu: khong sticky (round-robin) + ep websocket van noi duoc (nhung mat fallback polling)
  const proxyRR = await taoReverseProxy({ listenPort: 19187, workers, mode: 'round-robin' });
  const cWsRR = createClient('http://127.0.0.1:19187', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  const wsOnlyRR = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve(false), 2000);
    t.unref();
    cWsRR.once('connect', () =&gt; {
      clearTimeout(t);
      resolve(true);
    });
    cWsRR.once('connect_error', () =&gt; {
      clearTimeout(t);
      resolve(false);
    });
  });
  cWsRR.close();
  await proxyRR.close();
  console.log(&#96;[4.1 Doi chieu ] round-robin + transports:['websocket'] =&gt; connect=&#36;{wsOnlyRR} (1 request duy nhat, mat duong lui polling)&#96;);

  // 4.2: Reverse proxy cua hoc vien (default mode) — phai sticky + ho tro WS upgrade
  const proxy = await taoReverseProxy({ listenPort: 19188, workers, mode: 'default' });

  // Client A (mac dinh: polling -&gt; upgrade websocket)
  const cDef = createClient('http://127.0.0.1:19188', {
    transports: ['polling', 'websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
    extraHeaders: { 'x-client-ip': '10.0.0.1' },
  });
  let initT = 'none';
  let upgradedTo = 'none';
  cDef.io.on('open', () =&gt; {
    initT = cDef.io.engine.transport.name;
    cDef.io.engine.once('upgrade', (tr) =&gt; {
      upgradedTo = tr.name;
    });
  });
  const defRes = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve({ ok: false, err: 'timeout' }), 2500);
    t.unref();
    cDef.once('connect', () =&gt; {
      if (upgradedTo === 'websocket') {
        clearTimeout(t);
        resolve({ ok: true, initT });
        return;
      }
      cDef.io.engine.once('upgrade', (tr) =&gt; {
        upgradedTo = tr.name;
        clearTimeout(t);
        resolve({ ok: true, initT });
      });
      setTimeout(() =&gt; {
        clearTimeout(t);
        resolve({ ok: true, initT });
      }, 600).unref();
    });
    cDef.once('connect_error', (err) =&gt; {
      clearTimeout(t);
      resolve({ ok: false, err: err.message });
    });
  });
  const ackDef = defRes.ok ? await new Promise((r) =&gt; cDef.emit('ping:worker', { seq: 1 }, r)) : null;
  cDef.close();

  // Client B (ep polling-only, gui 5 ack lien tiep -&gt; tat ca phai ve cung 1 worker, 0 loi 400)
  const cPoll = createClient('http://127.0.0.1:19188', {
    transports: ['polling'],
    auth: { token: 'tok-binh' },
    reconnection: false,
    extraHeaders: { 'x-client-ip': '10.0.0.2' },
  });
  const pollConnected = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve(false), 2000);
    t.unref();
    cPoll.once('connect', () =&gt; {
      clearTimeout(t);
      resolve(true);
    });
    cPoll.once('connect_error', () =&gt; {
      clearTimeout(t);
      resolve(false);
    });
  });
  const pollWorkers = [];
  if (pollConnected) {
    for (let seq = 1; seq &lt;= 5; seq++) {
      const r = await new Promise((res) =&gt; cPoll.emit('ping:worker', { seq }, res));
      pollWorkers.push(r.worker);
    }
  }
  cPoll.close();

  // Client C voi nhieu IP khac nhau de xac nhan phan tai duoc ca 2 worker (khong hardcode luon ve worker-A)
  const seenWorkers = new Set();
  for (const ip of ['10.0.0.1', '10.0.0.2', '10.0.0.3', '10.0.0.4', '10.0.0.5', '10.0.0.6']) {
    const c = createClient('http://127.0.0.1:19188', {
      transports: ['polling'],
      auth: { token: 'tok-an' },
      reconnection: false,
      extraHeaders: { 'x-client-ip': ip },
    });
    const okC = await new Promise((res) =&gt; {
      const t = setTimeout(() =&gt; res(false), 1500);
      t.unref();
      c.once('connect', () =&gt; {
        clearTimeout(t);
        res(true);
      });
      c.once('connect_error', () =&gt; {
        clearTimeout(t);
        res(false);
      });
    });
    if (okC) {
      const r = await new Promise((res) =&gt; c.emit('ping:worker', { seq: 0 }, res));
      seenWorkers.add(r.worker);
    }
    c.close();
  }

  await proxy.close();
  await wA.close();
  await wB.close();

  const pollUnique = [...new Set(pollWorkers)];
  const sortedSeen = [...seenWorkers].sort();
  console.log(
    &#96;[4.2 Mac dinh  ] connect=&#36;{defRes.ok} | banDau=&#36;{defRes.initT ?? 'none'} -&gt; nangCap=&#36;{upgradedTo} | worker=&#36;{ackDef?.worker ?? 'none'}&#96;,
  );
  console.log(
    &#96;[4.3 Polling 5x] connect=&#36;{pollConnected} | 5 ack ve=[&#36;{pollUnique.join(',')}] (so worker=&#36;{pollUnique.length}) | engineErrors=&#36;{engErrors.length}&#96;,
  );
  console.log(&#96;[4.4 Phan tai  ] 6 IP khac nhau phan bo vao=[&#36;{sortedSeen.join(',')}] (&#36;{sortedSeen.length}/2 worker)&#96;);

  const ok =
    wsOnlyRR &amp;&amp;
    defRes.ok &amp;&amp;
    upgradedTo === 'websocket' &amp;&amp;
    pollConnected &amp;&amp;
    pollWorkers.length === 5 &amp;&amp;
    pollUnique.length === 1 &amp;&amp;
    engErrors.length === 0 &amp;&amp;
    sortedSeen.length === 2;

  console.log(&#96;KQ Task 4: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

// ============================================================================
// TASK 5: CHAN DOAN TRANSPORT KHONG CAN TRINH DUYET (BAI 2.4)
// ============================================================================
async function task5() {
  console.log('=== TASK 5: 3 PHEP CHAN DOAN WIRE (OPEN+UPGRADE, STICKY, AUTH) ===');

  const wA = await taoWorker({ name: 'worker-A', port: 19189, profile: 'prod' });
  const wB = await taoWorker({ name: 'worker-B', port: 19190, profile: 'prod' });
  const workers = [
    { name: 'worker-A', port: 19189 },
    { name: 'worker-B', port: 19190 },
  ];

  const pOk = await taoReverseProxy({ listenPort: 19191, workers, mode: 'default' });
  const pNoUpg = await taoReverseProxy({ listenPort: 19192, workers, mode: 'no-upgrade' });
  const pBadRoute = await taoReverseProxy({ listenPort: 19193, workers, mode: 'bad-route' });
  const pRR = await taoReverseProxy({ listenPort: 19194, workers, mode: 'round-robin' });

  // Command 1: OPEN + Upgrade 101 vs 400 + 404 + dead port 000
  const c1Ok = await kiemTraOpenVaUpgrade('http://127.0.0.1:19191');
  const c1NoUpg = await kiemTraOpenVaUpgrade('http://127.0.0.1:19192');
  const c1BadRoute = await kiemTraOpenVaUpgrade('http://127.0.0.1:19193');
  const c1Dead = await kiemTraOpenVaUpgrade('http://127.0.0.1:19199');

  // Command 2: Sticky check tren round-robin (phai bat duoc 400 xen ke!) va tren sticky (toan 200)
  const c2RR = await kiemTraSticky('http://127.0.0.1:19194', 6);
  const c2Ok = await kiemTraSticky('http://127.0.0.1:19191', 6);

  // Command 3: Auth check voi token sai (44) va token dung (40)
  const c3Bad = await kiemTraAuth('http://127.0.0.1:19191', 'tok-gia');
  const c3Good = await kiemTraAuth('http://127.0.0.1:19191', 'tok-an');
  const c3GoodMasked = c3Good.packet.replace(/"sid":"[^"]+"/, '"sid":"&lt;sid-socketio&gt;"');

  await Promise.all([pOk.close(), pNoUpg.close(), pBadRoute.close(), pRR.close(), wA.close(), wB.close()]);

  console.log(
    &#96;[Lenh 1 - OPEN ] chuan: HTTP=&#36;{c1Ok.status} ping=&#36;{c1Ok.open?.pingInterval}/&#36;{c1Ok.open?.pingTimeout} maxPayload=&#36;{c1Ok.open?.maxPayload} wsUpgrade=&#36;{c1Ok.wsUpgradeStatus}&#96;,
  );
  console.log(
    &#96;[Lenh 1 - Loi  ] thieuUpgrade: OPEN.upgrades=&#36;{JSON.stringify(c1NoUpg.open?.upgrades ?? [])} nhung wsUpgrade=&#36;{c1NoUpg.wsUpgradeStatus} | saiRoute=&#36;{c1BadRoute.status} | congChet=&#36;{c1Dead.status}&#96;,
  );
  console.log(
    &#96;[Lenh 2 - Sticky] round-robin=[&#36;{c2RR.statuses.join(',')}] sticky=&#36;{c2RR.sticky} | daVa=[&#36;{c2Ok.statuses.join(',')}] sticky=&#36;{c2Ok.sticky}&#96;,
  );
  console.log(
    &#96;[Lenh 3 - Auth ] token sai: POST="&#36;{c3Bad.postBody}" GET="&#36;{c3Bad.packet}" | token dung: POST="&#36;{c3Good.postBody}" GET="&#36;{c3GoodMasked}"&#96;,
  );

  const ok =
    c1Ok.status === 200 &amp;&amp;
    c1Ok.open?.pingInterval === 25000 &amp;&amp;
    c1Ok.open?.pingTimeout === 60000 &amp;&amp;
    c1Ok.open?.maxPayload === MAX_SOCKET_BYTES &amp;&amp;
    c1Ok.wsUpgradeStatus === 101 &amp;&amp;
    c1NoUpg.wsUpgradeStatus === 400 &amp;&amp;
    c1BadRoute.status === 404 &amp;&amp;
    c1Dead.status === 0 &amp;&amp;
    c2RR.sidObtained &amp;&amp;
    c2RR.sticky === false &amp;&amp;
    c2RR.statuses.includes(400) &amp;&amp;
    c2Ok.sticky === true &amp;&amp;
    c3Bad.postBody === 'ok' &amp;&amp;
    c3Bad.rejected &amp;&amp;
    c3Good.postBody === 'ok' &amp;&amp;
    c3Good.accepted;

  console.log(&#96;KQ Task 5: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

// ============================================================================
// TASK 6: BINARY PAYLOAD, MAXHTTPBUFFERSIZE 100 KB &amp; HTTP UPLOAD (BAI 2.5)
// ============================================================================
async function doBinary(transport, srvPort, proxyPort) {
  const w = await taoWorker({ name: &#96;bin-&#36;{transport}&#96;, port: srvPort, profile: 'prod' });
  const proxy = await taoProxyDemByte(srvPort, proxyPort);

  const client = createClient(&#96;http://127.0.0.1:&#36;{proxyPort}&#96;, {
    transports: [transport],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  await new Promise((r) =&gt; client.once('connect', r));
  await sleep(150);

  let received = null;
  const gotPromise = new Promise((resolve) =&gt; {
    const t = setTimeout(resolve, 1500);
    t.unref();
    client.once('thumb:recv', (data) =&gt; {
      clearTimeout(t);
      received = data;
      resolve();
    });
  });

  proxy.startCounting();
  client.emit('thumb:send', Buffer.alloc(1024, 42));
  await gotPromise;
  await sleep(150);
  proxy.stopCounting();

  const stats = proxy.getStats();
  client.close();
  await proxy.close();
  await w.close();

  const hasBase64 = stats.downSample.includes('bKioqKioq');
  const hasPlaceholder = stats.downSample.includes('451-["thumb:recv",{"_placeholder":true,"num":0}]');
  return {
    transport,
    isBuffer: Buffer.isBuffer(received),
    recvLen: received?.length ?? 0,
    firstByte: received?.[0] ?? null,
    downBytes: stats.downBytes,
    hasPlaceholder,
    hasBase64,
  };
}

async function task6() {
  console.log('=== TASK 6: BINARY PAYLOAD, MAXHTTPBUFFERSIZE 100 KB &amp; HTTP UPLOAD ===');

  const binWs = await doBinary('websocket', 19192, 19193);
  const binPoll = await doBinary('polling', 19192, 19193);

  console.log(
    &#96;[6.1 WebSocket ] nhan=&#36;{binWs.isBuffer ? 'Buffer' : 'KHONG-PHAI-BUFFER'} &#36;{binWs.recvLen}B (byte0=&#36;{binWs.firstByte}) | day server-&gt;client=&#36;{binWs.downBytes} B | placeholder451=&#36;{binWs.hasPlaceholder} | base64=&#36;{binWs.hasBase64}&#96;,
  );
  console.log(
    &#96;[6.2 Polling   ] nhan=&#36;{binPoll.isBuffer ? 'Buffer' : 'KHONG-PHAI-BUFFER'} &#36;{binPoll.recvLen}B (byte0=&#36;{binPoll.firstByte}) | day server-&gt;client=&#36;{binPoll.downBytes} B | placeholder451=&#36;{binPoll.hasPlaceholder} | base64=&#36;{binPoll.hasBase64}&#96;,
  );

  // 6.3: Gui payload vuot tran 100 KB (250 KB) -&gt; bi cat ket noi, handler thumb:send KHONG chay
  let srvDiscReason = 'none';
  const w = await taoWorker({
    name: 'bin-guard',
    port: 19192,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'disconnect') srvDiscReason = e.reason;
    },
  });
  const cOver = createClient('http://127.0.0.1:19192', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  await new Promise((r) =&gt; cOver.once('connect', r));
  let cliDiscReason = 'none';
  const discDone = new Promise((resolve) =&gt; {
    const t = setTimeout(resolve, 1500);
    t.unref();
    cOver.once('disconnect', (r) =&gt; {
      cliDiscReason = r;
      clearTimeout(t);
      resolve();
    });
  });
  cOver.emit('thumb:send', Buffer.alloc(250_000, 9));
  await discDone;
  await sleep(100);
  const handlerRanOnOverflow = w.getThumbHandlerRuns() &gt; 0;
  const overSrvReason = srvDiscReason;
  cOver.close();
  console.log(
    &#96;[6.3 Vuot 100KB] gui 250KB qua WS =&gt; server="&#36;{overSrvReason}" | client="&#36;{cliDiscReason}" | handlerChay=&#36;{handlerRanOnOverflow}&#96;,
  );

  // 6.4: Upload dung tep 250 KB qua HTTP POST /api/uploads, roi bao metadata nho (&lt; 200 B) qua Socket.IO
  const bigBuf = Buffer.alloc(250_000, 9);
  const up = await httpUpload('http://127.0.0.1:19192', bigBuf);

  const cOk = createClient('http://127.0.0.1:19192', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  await new Promise((r) =&gt; cOk.once('connect', r));
  let notifyAck = null;
  if (up.status === 201 &amp;&amp; up.json?.fileId) {
    notifyAck = await new Promise((res) =&gt;
      cOk.emit('file:notify', { fileId: up.json.fileId, filename: 'oscilloscope-err.png' }, res),
    );
  }
  const metaBytes = notifyAck?.meta ? Buffer.byteLength(JSON.stringify(notifyAck.meta)) : 0;
  const socketStillAlive = cOk.connected;
  cOk.close();
  await w.close();

  console.log(
    &#96;[6.4 HTTP+Meta ] POST /api/uploads 250KB =&gt; HTTP &#36;{up.status} (fileId=&#36;{up.json?.fileId ?? 'none'}, size=&#36;{up.json?.size ?? 0}B) | file:notify=&#36;{metaBytes}B | socketSong=&#36;{socketStillAlive}&#96;,
  );

  const ok =
    MAX_SOCKET_BYTES === 100_000 &amp;&amp;
    binWs.isBuffer &amp;&amp;
    binWs.recvLen === 1024 &amp;&amp;
    binWs.firstByte === 42 &amp;&amp;
    binWs.hasPlaceholder &amp;&amp;
    !binWs.hasBase64 &amp;&amp;
    binWs.downBytes &lt; 1200 &amp;&amp;
    binPoll.isBuffer &amp;&amp;
    binPoll.hasBase64 &amp;&amp;
    binPoll.downBytes &gt; binWs.downBytes + 400 &amp;&amp;
    overSrvReason === 'transport error' &amp;&amp;
    cliDiscReason === 'transport close' &amp;&amp;
    !handlerRanOnOverflow &amp;&amp;
    up.status === 201 &amp;&amp;
    up.json?.size === 250_000 &amp;&amp;
    notifyAck?.ok === true &amp;&amp;
    metaBytes &gt; 0 &amp;&amp;
    metaBytes &lt; 200 &amp;&amp;
    socketStillAlive;

  console.log(&#96;KQ Task 6: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

// ============================================================================
// MAIN
// ============================================================================
const arg = process.argv[2] || 'all';
const hasPingFlag = process.argv.includes('--ping');
const runners = { '1': task1, '2': task2, '3': task3, '4': task4, '5': task5, '6': task6 };

if (arg === '1' &amp;&amp; hasPingFlag) {
  const ok = await task1Ping();
  process.exit(ok ? 0 : 1);
} else if (arg === 'all') {
  const results = [];
  for (const k of ['2', '3', '4', '5', '6']) {
    results.push(await runners[k]());
  }
  const pass = results.filter(Boolean).length;
  console.log(&#96;=== TONG KET NGHIEM THU: &#36;{pass}/&#36;{results.length} nhiem vu PASS ===&#96;);
  process.exit(pass === results.length ? 0 : 1);
} else if (runners[arg]) {
  const ok = await runners[arg]();
  process.exit(ok ? 0 : 1);
} else {
  console.error('Cach dung: node kiem-thu.mjs &lt;1|2|3|4|5|6|all&gt; [--ping]');
  process.exit(2);
}</code></pre>
</details>

<p><strong>Step 3 — Editable starter files (with <code>TODO</code>s):</strong></p>
<p>Save as <code>chay/io-lab-2/khoi-dau/gateway.mjs</code>:</p>
<pre><code class="language-javascript">// MA KHOI DAU (CO LOI) — Worker gateway cho LabFlow Live Desk (Chuong 2)
// Ban can sua cac cho danh dau TODO trong tep nay
import http from 'node:http';
import { Server } from 'socket.io';

// TODO (Nhiem vu 3): Tu tinh lai PROD_HEARTBEAT (nginx idle 60s, Cloudflare 100s, chiu 3G/4G VN, khop Bai 2.2)
// va LAB_HEARTBEAT (proxy idle 5000ms, nghen 4G 1500ms, tong phat hien chet &lt;= 5000ms)
export const PROD_HEARTBEAT = { pingInterval: 25000, pingTimeout: 20000 };
export const LAB_HEARTBEAT = { pingInterval: 6000, pingTimeout: 500 };

// TODO (Nhiem vu 6): Ha MAX_SOCKET_BYTES xuong 100_000 (100 KB) de chong DDoS RAM bang payload lon
export const MAX_SOCKET_BYTES = 20 * 1024 * 1024;

const TOKENS = {
  'tok-an': { userId: 101, name: 'An', role: 'student' },
  'tok-binh': { userId: 202, name: 'Binh', role: 'ta' },
};

export async function taoWorker({
  name = 'worker-A',
  port,
  profile = 'lab',
  pingInterval,
  pingTimeout,
  maxHttpBufferSize = MAX_SOCKET_BYTES,
  requireAuth = true,
  cookie = false,
  onEvent = () =&gt; {},
}) {
  const hb = profile === 'prod' ? PROD_HEARTBEAT : LAB_HEARTBEAT;
  const finalPingInterval = pingInterval ?? hb.pingInterval;
  const finalPingTimeout = pingTimeout ?? hb.pingTimeout;

  const uploads = new Map();

  const httpServer = http.createServer((req, res) =&gt; {
    if (req.method === 'GET' &amp;&amp; req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, worker: name }));
      return;
    }

    // TODO (Nhiem vu 6): Khai bao let nextUploadId = 1 (o cap taoWorker) va them route POST /api/uploads
    // nhan nhi phan (gioi han 2 MB, vuot -&gt; HTTP 413), tao fileId dang &#96;up-&#36;{nextUploadId++}&#96;,
    // luu metadata vao Map uploads va tra HTTP 201 { fileId, size, worker }
    if (!req.url?.startsWith('/socket.io/')) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'not found' }));
    }
  });

  const io = new Server(httpServer, {
    pingInterval: finalPingInterval,
    pingTimeout: finalPingTimeout,
    maxHttpBufferSize,
    cookie,
  });

  io.engine.on('connection_error', (err) =&gt; {
    onEvent({ type: 'engine_error', worker: name, code: err.code, message: err.message });
  });

  if (requireAuth) {
    io.use((socket, next) =&gt; {
      const token = socket.handshake.auth?.token;
      const user = typeof token === 'string' ? TOKENS[token] : null;
      if (!user) {
        return next(new Error('unauthorized'));
      }
      socket.data.user = user;
      next();
    });
  }

  let thumbHandlerRuns = 0;

  io.on('connection', (socket) =&gt; {
    const user = socket.data.user ?? { userId: 0, name: 'Guest' };
    onEvent({
      type: 'connect',
      worker: name,
      user: user.name,
      transport: socket.conn.transport.name,
    });

    socket.on('ping:worker', (payload, ack) =&gt; {
      ack?.({ worker: name, seq: payload?.seq ?? 0, transport: socket.conn.transport.name });
    });

    // TODO (Nhiem vu 6): Dang chuyen Buffer thanh chuoi base64 (lang phi +33% ngay ca tren WebSocket!)
    // Hay phat thang Buffer nguyen ban de Socket.IO gui native binary frame (opcode 0x02)
    socket.on('thumb:send', (buf) =&gt; {
      thumbHandlerRuns++;
      const asBase64 = Buffer.isBuffer(buf) ? buf.toString('base64') : String(buf);
      socket.emit('thumb:recv', asBase64);
    });

    // TODO (Nhiem vu 6): Nhan ({ fileId, filename }, ack), tra uploads.get(fileId),
    // tao meta = { fileId, filename, size: saved.size, worker: name }, phat 'file:notified' + ack({ ok: true, meta })
    socket.on('file:notify', (_payload, ack) =&gt; {
      ack?.({ error: 'not implemented' });
    });

    socket.on('disconnect', (reason) =&gt; {
      onEvent({ type: 'disconnect', worker: name, user: user.name, reason });
    });
  });

  await new Promise((resolve, reject) =&gt; {
    httpServer.on('error', reject);
    httpServer.listen(port, '127.0.0.1', resolve);
  });

  return {
    name,
    port,
    io,
    httpServer,
    getThumbHandlerRuns: () =&gt; thumbHandlerRuns,
    getUploadsCount: () =&gt; uploads.size,
    async close() {
      await new Promise((r) =&gt; io.close(r));
    },
  };
}</code></pre>
<p>Save as <code>chay/io-lab-2/khoi-dau/reverse-proxy.mjs</code>:</p>
<pre><code class="language-javascript">// MA KHOI DAU (CO LOI) — Reverse proxy 2 worker mo phong nginx (thieu sticky + hong WebSocket upgrade)
// Ban can sua cac cho danh dau TODO trong tep nay
import http from 'node:http';
import net from 'node:net';

let rrCounter = 0;

// TODO (Nhiem vu 4): Thay round-robin bang ham bam khoa client on dinh
// (x-client-ip / x-forwarded-for / remoteAddress) de mo phong ip_hash cua nginx
export function chonWorkerSticky(_req, workers) {
  return workers[rrCounter++ % workers.length];
}

export async function taoReverseProxy({ listenPort, workers, mode = 'default' }) {
  let rrIndex = 0;
  const openSockets = new Set();

  function pickWorker(req) {
    if (mode === 'round-robin') {
      return workers[rrIndex++ % workers.length];
    }
    return chonWorkerSticky(req, workers);
  }

  const server = http.createServer((req, res) =&gt; {
    if (mode === 'bad-route' &amp;&amp; req.url?.startsWith('/socket.io/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }

    if (!req.url?.startsWith('/socket.io/') &amp;&amp; !req.url?.startsWith('/api/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }

    const target = pickWorker(req);
    const proxyReq = http.request(
      {
        hostname: '127.0.0.1',
        port: target.port,
        path: req.url,
        method: req.method,
        headers: req.headers,
      },
      (proxyRes) =&gt; {
        res.writeHead(proxyRes.statusCode ?? 502, proxyRes.headers);
        proxyRes.pipe(res);
      },
    );

    proxyReq.on('error', () =&gt; {
      if (!res.headersSent) {
        res.writeHead(502, { 'Content-Type': 'text/plain' });
      }
      res.end('Bad Gateway');
    });

    req.pipe(proxyReq);
  });

  // TODO (Nhiem vu 4): Sua handler upgrade! Hien tai dang tu choi 400 Bad Request
  // (mo phong nginx quen proxy_set_header Upgrade / Connection).
  // Khi mode khac 'no-upgrade' va 'bad-route', hay mo net.connect toi dung worker sticky
  // va chuyen nguyen request nang cap (giu Upgrade, Connection, Sec-WebSocket-*) roi pipe hai chieu.
  server.on('upgrade', (_req, clientSocket, _head) =&gt; {
    openSockets.add(clientSocket);
    clientSocket.on('close', () =&gt; openSockets.delete(clientSocket));
    clientSocket.end('HTTP/1.1 400 Bad Request&#92;r&#92;nConnection: close&#92;r&#92;nContent-Length: 0&#92;r&#92;n&#92;r&#92;n');
  });

  server.on('connection', (sock) =&gt; {
    openSockets.add(sock);
    sock.on('close', () =&gt; openSockets.delete(sock));
  });

  await new Promise((resolve, reject) =&gt; {
    server.on('error', reject);
    server.listen(listenPort, '127.0.0.1', resolve);
  });

  return {
    port: listenPort,
    async close() {
      for (const s of openSockets) s.destroy();
      openSockets.clear();
      await new Promise((r) =&gt; server.close(r));
    },
  };
}</code></pre>
<p>Save as <code>chay/io-lab-2/khoi-dau/chan-doan.mjs</code>:</p>
<pre><code class="language-javascript">// MA KHOI DAU (CO LOI) — Cong cu do overhead tang Socket.IO va 3 phep chan doan wire
// Ban can sua cac cho danh dau TODO trong tep nay
import http from 'node:http';
import net from 'node:net';
import { Server } from 'socket.io';
import { io as createClient } from 'socket.io-client';

function httpRequest(baseUrl, path, { method = 'GET', headers = {}, body = null, timeoutMs = 2500 } = {}) {
  return new Promise((resolve) =&gt; {
    const u = new URL(path, baseUrl);
    const req = http.request(
      {
        hostname: u.hostname,
        port: Number(u.port),
        path: u.pathname + u.search,
        method,
        headers,
        timeout: timeoutMs,
      },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
            error: null,
          });
        });
      },
    );
    req.on('timeout', () =&gt; req.destroy(new Error('timeout')));
    req.on('error', (err) =&gt; {
      resolve({ status: 0, headers: {}, body: '', error: err.code || err.message });
    });
    if (body !== null) req.write(body);
    req.end();
  });
}

// TODO (Nhiem vu 2): Do tong byte server viet ra o tang io.engine (boc raw.write) cho 20 tin { i, t: 'hello world' }
export async function doTangSocketIO(transport, _port, _count = 20) {
  return { transport, bytesFromServer: 0, msgsReceived: 0 };
}

// TODO (Nhiem vu 5 - Lenh 1): Doc goi OPEN (0{...}) VA thu bat tay nang cap WebSocket (101 vs 400)
export async function kiemTraOpenVaUpgrade(baseUrl, { clientIp = '10.0.0.1' } = {}) {
  const res = await httpRequest(baseUrl, '/socket.io/?EIO=4&amp;transport=polling', {
    headers: { 'x-client-ip': clientIp },
  });
  return { status: res.status, error: res.error, open: null, wsUpgradeStatus: 0 };
}

// TODO (Nhiem vu 5 - Lenh 2): LOI KINH DIEN — dang goi 6 lan bat tay MOI (khong mang sid)
// nen ke ca round-robin hong van tra toan 200! Hay lay 1 sid duy nhat roi gui N lenh POST -d 6 mang sid do.
export async function kiemTraSticky(baseUrl, probes = 6, { clientIp = '10.0.0.1' } = {}) {
  const statuses = [];
  for (let i = 0; i &lt; probes; i++) {
    const r = await httpRequest(baseUrl, '/socket.io/?EIO=4&amp;transport=polling', {
      headers: { 'x-client-ip': clientIp },
    });
    statuses.push(r.status);
  }
  return { sidObtained: false, statuses, sticky: statuses.every((s) =&gt; s === 200) };
}

// TODO (Nhiem vu 5 - Lenh 3): Thuc hien 3 buoc GET sid -&gt; POST 40{"token":...} -&gt; GET doc goi 44 hoac 40
export async function kiemTraAuth(_baseUrl, _token) {
  return { postBody: '', packet: '', accepted: false, rejected: false };
}</code></pre>

<p><strong>Quick syntax check (recommended if you copied files manually):</strong> Run <code>node --check</code> across all seven files to catch any copy-paste typo before starting Task 1 (on Windows PowerShell, run <code>node --check chay/io-lab-2/khoi-dau/&lt;file&gt;.mjs</code> for each file):</p>
<pre><code class="language-bash">for f in proxy-tap.mjs chay-curl.mjs giu-song.mjs kiem-thu.mjs gateway.mjs reverse-proxy.mjs chan-doan.mjs; do
  node --check "chay/io-lab-2/khoi-dau/$f" &amp;&amp; echo "OK: $f"
done</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Diagnose all 4 transport incidents on the unmodified starter code</h4>
<p><strong>Why this step matters:</strong> Before changing a single line in production, a strong backend engineer reproduces every symptom and maps it to the right protocol layer instead of guessing. This task checks your mental model across <a href="/courses/socket-io/learn?lessonSlug=io-2-2-ping">2.2</a>, <a href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky">2.3</a>, <a href="/courses/socket-io/learn?lessonSlug=io-2-4-curl">2.4</a>, and <a href="/courses/socket-io/learn?lessonSlug=io-2-5-binary">2.5</a>.</p>
<p><strong>What to do:</strong> Run the full diagnostic runner against the untouched starter folder, then run the focused <code>--ping</code> flag to watch Incident 1 happen live across both transports (WebSocket &amp; polling idle cuts) and a 1.5 s 4G stall:</p>
<pre><code class="language-bash">node chay/io-lab-2/khoi-dau/kiem-thu.mjs 1
node chay/io-lab-2/khoi-dau/kiem-thu.mjs 1 --ping</code></pre>
<p><strong>Expected output of <code>kiem-thu.mjs 1</code> (unmodified starter — measured on macOS arm64, Node 26.8.1):</strong></p>
<div class="out">=== TASK 1: CHAN DOAN 4 SU CO TRANSPORT TREN BAN KHOI DAU ===
[Su co 1 - Heartbeat] PROD=25000/20000ms | LAB=6000/500ms | sau proxy idle 2.5s =&gt; client="transport close"
[Su co 2 - Proxy 2W ] connect=FAIL("xhr post error") | engineErrors=2 (Session ID unknown) | wsUpgradeHTTP=0
[Su co 3 - Chan doan] kiemTraSticky statuses=[200,200,200,200,200,200] sticky=true | openParsed=false
[Su co 4 - Binary   ] maxHttpBufferSize=20971520 B | thumb:recv=string(1368 chars) | POST /api/uploads HTTP=404</div>
<p><strong>Expected output of <code>kiem-thu.mjs 1 --ping</code> (reproducing both heartbeat failure modes live):</strong></p>
<div class="out">=== TASK 1 (--ping): TAI HIEN SU CO NHIP TIM (LAB=6000/500ms) ===
[Idle 2.5s / WebSocket] idleKills=1 | client="transport close" | server="transport close" (sau ~2.5s)
[Idle 2.5s / Polling  ] idleKills=1 | client="transport error" | server="transport error" (sau ~2.5s)
[Nghen 4G 1.5s / WS   ] pingTimeout=500ms =&gt; client="ping timeout" | server="ping timeout"</div>
<p>Notice what <code>--ping</code> proves immediately: when <code>pingInterval</code> (6 s) exceeds the proxy idle cutoff (2.5 s), the proxy silently kills BOTH WebSocket (<code>transport close</code> on both ends) and HTTP long-polling (<code>transport error</code> on the hanging GET) at ~2.5 s; meanwhile, when <code>pingTimeout</code> (500 ms) is shorter than a 1.5 s 4G stall, both sides disconnect with <code>ping timeout</code>. (After you finish Task 3, re-run <code>kiem-thu.mjs 1 --ping</code> and watch all three lines turn into <code>"still-open"</code> with <code>idleKills=0</code>!)</p>
<p>Write down (in a note or your head) a 4-row diagnosis table linking each line to: (1) root cause, (2) file + function to edit, and (3) which Chapter 2 lesson explains it:</p>
<table>
<thead><tr><th>Incident</th><th>Observed symptom</th><th>Root cause &amp; file to fix</th><th>Lesson</th></tr></thead>
<tbody>
<tr><td>1 — Heartbeat</td><td><code>PROD=25000/20000ms</code>, <code>LAB=6000/500ms</code>, idle 2.5 s ⇒ <code>transport close</code> / <code>transport error</code>; 1.5 s stall ⇒ <code>ping timeout</code></td><td><code>pingInterval</code> exceeds proxy idle timeout; <code>pingTimeout</code> too short for 4G stalls (<code>gateway.mjs</code>)</td><td>2.2</td></tr>
<tr><td>2 — Proxy 2W</td><td><code>FAIL("xhr post error")</code>, <code>Session ID unknown</code></td><td>Round-robin splits polling handshake across 2 workers; <code>upgrade</code> returns <code>400</code> (<code>reverse-proxy.mjs</code>)</td><td>2.3 &amp; 2.4</td></tr>
<tr><td>3 — Probe</td><td><code>statuses=[200,200,200,200,200,200]</code> despite broken proxy!</td><td>Calls 6 fresh handshakes without <code>sid</code> instead of reusing 1 <code>sid</code> with POST <code>6</code> (<code>chan-doan.mjs</code>)</td><td>2.3 &amp; 2.4</td></tr>
<tr><td>4 — Binary</td><td><code>20971520 B</code>, <code>string(1368 chars)</code>, <code>POST /api/uploads 404</code></td><td>20 MB DoS cap, manual base64 encoding on <code>thumb:send</code>, missing HTTP upload route (<code>gateway.mjs</code>)</td><td>2.5</td></tr>
</tbody>
</table>
<p><strong>Done when:</strong> Your terminal reproduces all four lines of <code>kiem-thu.mjs 1</code> plus all three failure lines of <code>kiem-thu.mjs 1 --ping</code> (<code>transport close</code>, <code>transport error</code>, <code>ping timeout</code>), and you can explain every row without looking at the solution.</p>

<h4>Task 2 — Measure real TCP byte overhead and RTT latency: polling vs WebSocket</h4>
<p><strong>Why this step matters:</strong> In <a href="/courses/socket-io/learn?lessonSlug=io-2-1-overhead">Lesson 2.1</a>, you saw that the naive "polling is 133× heavier" estimate is only the worst case — at the Socket.IO layer both transports emit the <em>exact same bytes</em>, while the true cost lives in repeated HTTP headers (which depend on burstiness) and extra RTT on consecutive messages.</p>
<p><strong>What to do:</strong> Complete <code>doTangSocketIO(transport, port, count = 20)</code> in <code>chay/io-lab-2/khoi-dau/chan-doan.mjs</code> by wrapping <code>raw.write</code> inside <code>io.engine.on('connection', raw =&gt; …)</code> to sum <code>Buffer.byteLength(data)</code> as the server emits 20 messages <code>{ i, t: 'hello world' }</code>:</p>
<pre><code class="language-javascript">export async function doTangSocketIO(transport, port, count = 20) {
  const srv = http.createServer();
  const io = new Server(srv);
  let bytesFromServer = 0;

  // Boc raw.write o tang engine.io de dem dung so byte server viet ra
  io.engine.on('connection', (raw) =&gt; {
    const orig = raw.write.bind(raw);
    raw.write = (data, ...args) =&gt; {
      bytesFromServer += Buffer.byteLength(data);
      return orig(data, ...args);
    };
  });
  // ... nghe 'connection', emit 'm' x count, ket noi client bang transports: [transport], dong sach
}</code></pre>
<p>Then run Task 2 to compare layer-3 bytes, real TCP wire bytes (with browser-like 200-byte cookie + Chrome User-Agent, bursty vs sparse), and simulated 100 ms RTT (50 ms each way):</p>
<pre><code class="language-bash">node chay/io-lab-2/khoi-dau/kiem-thu.mjs 2</code></pre>
<p><strong>Expected output (measured on macOS arm64, Node 26.8.1 — your RTT milliseconds may vary by ±5–15 ms, while byte counts match):</strong></p>
<div class="out">=== TASK 2: DO OVERHEAD BYTE TCP &amp; DO TRE RTT (POLLING VS WEBSOCKET) ===
[Tang Socket.IO] polling=681 B (20/20) | websocket=681 B (20/20)
[Tren day TCP]   polling   don-cuc | up= 1000 B | down= 1011 B | tong= 2011 B (~101 B/tin, 20/20)
[Tren day TCP]   websocket don-cuc | up=    0 B | down=  710 B | tong=  710 B (~ 36 B/tin, 20/20)
[Tren day TCP]   polling   thua    | up=10000 B | down= 3890 B | tong=13890 B (~695 B/tin, 20/20)
[Tren day TCP]   websocket thua    | up=    0 B | down=  710 B | tong=  710 B (~ 36 B/tin, 20/20)
[Ti le overhead] don-cuc: polling/ws = 2.8x | thua: polling/ws = 19.6x
[RTT gia lap 100ms] polling   emit+ack~110ms | 2 tin cach 10ms: tin1~53ms, tin2~157ms (lech ~104ms)
[RTT gia lap 100ms] websocket emit+ack~103ms | 2 tin cach 10ms: tin1~52ms, tin2~63ms (lech ~11ms)
KQ Task 2: PASS</div>
<p>Read the numbers closely: at the Socket.IO layer, <code>polling = 681 B</code> and <code>websocket = 681 B</code> (identical!). On the TCP wire, WebSocket stays flat at <strong>710 B (~36 B/msg)</strong> regardless of cadence, while polling jumps from <strong>2,011 B (2.8×)</strong> when batched to <strong>13,890 B (19.6×)</strong> when sparse. Most importantly, under 100 ms RTT, a single <code>emit+ack</code> takes ~1 RTT on <em>both</em> transports (~103–110 ms), but two messages sent 10 ms apart arrive <strong>11 ms apart on WebSocket</strong> vs <strong>104 ms apart on polling</strong> (+1 full RTT because the client must fire a new GET after receiving message #1).</p>
<p><strong>Done when:</strong> Task 2 prints identical Socket.IO byte counts (<code>681 B</code> both), polling/ws wire ratio &gt; 10× for sparse traffic, polling 2-message gap &gt; WebSocket gap by &gt; 50 ms, and ends with <code>KQ Task 2: PASS</code>.</p>

<h4>Task 3 — Tune <code>pingInterval</code> and <code>pingTimeout</code> against proxy idle timeout and 4G stalls</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-2-2-ping">Lesson 2.2</a> showed two competing failure modes: set <code>pingInterval</code> larger than nginx's 60 s (or Cloudflare's 100 s) idle timeout and the proxy silently kills healthy sockets with <code>transport close</code>; set <code>pingTimeout</code> too low and a brief Vietnamese 3G/4G hiccup triggers false <code>ping timeout</code> disconnects.</p>
<p><strong>What to do:</strong> Do <strong>not</strong> guess — derive both timer pairs in <code>chay/io-lab-2/khoi-dau/gateway.mjs</code> from the two inequalities <code>pingInterval &lt; proxy_idle_timeout</code> (with safety margin) and <code>pingTimeout &gt; max_mobile_stall</code>, plus the worst-case dead-client detection budget <code>pingInterval + pingTimeout</code>:</p>
<ul>
<li><code>PROD_HEARTBEAT</code> constraints: sits behind nginx (default <code>proxy_read_timeout = 60 s</code>) and Cloudflare (<code>100 s</code>), must tolerate Vietnamese 3G/4G tunnels without false disconnects, and match the cuongthai.com production preset from <a href="/courses/socket-io/learn?lessonSlug=io-2-2-ping">Lesson 2.2</a> (worst-case detection ≤ 90 s).</li>
<li><code>LAB_HEARTBEAT</code> constraints: sits behind a local proxy with <code>idleTimeout = 5.0 s</code>, must survive a <code>1.5 s</code> 4G stall with zero disconnects, and must detect a permanently frozen client within <code>pingInterval + pingTimeout ≤ 5.0 s</code>.</li>
</ul>
<p><strong>Check-question before editing code:</strong> Both <code>{ pingInterval: 2000, pingTimeout: 3000 }</code> and <code>{ pingInterval: 4000, pingTimeout: 1000 }</code> sum to <code>5.0 s</code> worst-case detection — why does <code>2 s / 3 s</code> pass all three scenarios while <code>4 s / 1 s</code> fails? Answer this yourself first (check Hint 3 if you want to verify your reasoning and exact numbers), then update <code>PROD_HEARTBEAT</code> and <code>LAB_HEARTBEAT</code> in <code>gateway.mjs</code>.</p>
<p>Run Task 3 (it executes the 5 s idle proxy, 1.5 s 4G stall, and permanent freeze checks in parallel in ~6.5 seconds):</p>
<pre><code class="language-bash">node chay/io-lab-2/khoi-dau/kiem-thu.mjs 3</code></pre>
<p><strong>Expected output (measured on macOS arm64, Node 26.8.1 — theoretical freeze detection window is <code>3.0–5.0 s</code> depending on ping phase; the test suite accepts up to <code>6.0 s</code> to allow timer scheduling margin):</strong></p>
<div class="out">=== TASK 3: PINGINTERVAL &amp; PINGTIMEOUT (PROXY IDLE 5S &amp; NGHEN 4G 1.5S) ===
[3.1 OPEN prod ] pingInterval=25000ms | pingTimeout=60000ms | maxDetect=85000ms
[3.2 Idle 5.0s ] giu song 6.2s: drops=0 | idleKills=0 | reason="none"
[3.3 Nghen 1.5s] qua nghen 4G 1.5s: songSot=true | reason="none"
[3.4 Mat mang  ] dong bang han: server="ping timeout" sau ~5.0s (ly thuyet 3.0s..5.0s, chap nhan &lt;= 6.0s)
KQ Task 3: PASS</div>
<p><strong>Done when:</strong> <code>OPEN prod</code> shows <code>25000/60000ms</code> (<code>maxDetect=85000ms</code>), idle proxy 5.0 s records <code>drops=0</code> and <code>idleKills=0</code>, the 1.5 s stall records <code>songSot=true</code>, permanent freeze reports <code>server="ping timeout"</code> with <code>elapsed</code> inside the bound (theoretical <code>3.0–5.0 s</code>, accepted up to <code>6.0 s</code>), and output ends with <code>KQ Task 3: PASS</code>.</p>

<h4>Task 4 — Fix sticky sessions and WebSocket Upgrade on the 2-worker reverse proxy</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky">Lesson 2.3</a> proved that an HTTP long-polling handshake spans multiple requests that MUST hit the same worker because Engine.IO stores the session <code>sid</code> in that worker's RAM. Without sticky routing, 50% (2 workers) to 75% (4 workers) of follow-up requests fail with HTTP 400 <code>Session ID unknown</code>. And remember: <strong>Redis adapter (<a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Chapter 5</a>) does NOT fix this</strong> — Redis broadcasts room events across workers; it does not share Engine.IO polling session state.</p>
<p><strong>What to do:</strong> In <code>chay/io-lab-2/khoi-dau/reverse-proxy.mjs</code>:</p>
<ol>
<li>Fix <code>chonWorkerSticky(req, workers)</code>: instead of round-robin, extract a stable client key (<code>req.headers['x-client-ip'] || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1'</code>), hash it deterministically (e.g., 32-bit FNV-1a), and return <code>workers[hash % workers.length]</code>. This mirrors nginx <code>ip_hash</code> while still spreading different client IPs across both <code>worker-A</code> and <code>worker-B</code>. <em>Note: <code>x-client-ip</code> is a lab-only header injected by <code>kiem-thu.mjs</code> to simulate multiple distinct clients on <code>127.0.0.1</code>; real nginx hashes the client source IP (<code>$remote_addr</code> via <code>ip_hash</code>) or a normalized <code>X-Forwarded-For</code> header from a trusted edge proxy.</em></li>
<li>Fix <code>server.on('upgrade', (req, clientSocket, head) =&gt; …)</code>: return <code>400</code>/<code>404</code> only when <code>mode === 'no-upgrade'</code> or <code>mode === 'bad-route'</code>. Otherwise, pick the sticky worker with <code>pickWorker(req)</code>, open <code>net.connect(target.port, '127.0.0.1')</code>, forward the full HTTP upgrade request line + <code>req.rawHeaders</code> (preserving <code>Upgrade</code>, <code>Connection</code>, <code>Sec-WebSocket-*</code>) + <code>head</code>, and pipe both sockets bidirectionally.</li>
</ol>
<p>For production nginx (reference only — do not run Docker in this lab), the exact same two fixes look like this:</p>
<pre><code class="language-text">map $http_upgrade $connection_upgrade {
  default upgrade;
  ''      close;
}

upstream labflow_realtime {
  ip_hash;                    # sticky theo IP client (hoac consistent hash)
  server 127.0.0.1:19185;     # worker-A
  server 127.0.0.1:19186;     # worker-B
}

server {
  listen 80;
  location /socket.io/ {
    proxy_pass http://labflow_realtime;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection $connection_upgrade;
    proxy_read_timeout 3600s; # phai LON HON pingInterval (25s)
  }
}</code></pre>
<p>Run Task 4 to verify round-robin WebSocket-only contrast, default polling→WebSocket upgrade, 5 consecutive polling acks hitting 1 worker with 0 errors, and 6 distinct client IPs balancing across both workers:</p>
<pre><code class="language-bash">node chay/io-lab-2/khoi-dau/kiem-thu.mjs 4</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== TASK 4: STICKY SESSIONS &amp; WEBSOCKET UPGRADE TREN CUM 2 WORKER ===
[4.1 Doi chieu ] round-robin + transports:['websocket'] =&gt; connect=true (1 request duy nhat, mat duong lui polling)
[4.2 Mac dinh  ] connect=true | banDau=polling -&gt; nangCap=websocket | worker=worker-B
[4.3 Polling 5x] connect=true | 5 ack ve=[worker-A] (so worker=1) | engineErrors=0
[4.4 Phan tai  ] 6 IP khac nhau phan bo vao=[worker-A,worker-B] (2/2 worker)
KQ Task 4: PASS</div>
<p><strong>Done when:</strong> Default transport starts on <code>polling</code> and upgrades to <code>websocket</code>, 5 polling acks hit exactly 1 worker with <code>engineErrors=0</code>, 6 distinct IPs hit both <code>[worker-A,worker-B]</code>, and output ends with <code>KQ Task 4: PASS</code>.</p>

<h4>Task 5 — Diagnose transport without a browser: 3 <code>curl</code> commands &amp; <code>chan-doan.mjs</code></h4>
<p><strong>Why this step matters:</strong> When you SSH into your VPS (like cuongthai.com) after a broken deploy, you have no Chrome DevTools. <a href="/courses/socket-io/learn?lessonSlug=io-2-4-curl">Lesson 2.4</a> gives you three terminal probes that diagnose ~80% of production Socket.IO incidents in 30 seconds — and exposes the subtle trap that <code>OPEN</code> still prints <code>"upgrades":["websocket"]</code> even when nginx strips the <code>Upgrade</code> header.</p>
<p><strong>What to do:</strong> Complete the three wire-diagnostic functions in <code>chay/io-lab-2/khoi-dau/chan-doan.mjs</code>:</p>
<ol>
<li><code>kiemTraOpenVaUpgrade(baseUrl)</code>: send <code>GET /socket.io/?EIO=4&amp;transport=polling</code>, parse the JSON after the leading <code>0</code> if status is <code>200</code>, and send a raw TCP HTTP WebSocket upgrade request (<code>Connection: Upgrade</code>, <code>Upgrade: websocket</code>, <code>Sec-WebSocket-Version: 13</code>, <code>Sec-WebSocket-Key</code>) to read the real upgrade HTTP status (<code>101</code> vs <code>400</code>).</li>
<li><code>kiemTraSticky(baseUrl, probes = 6)</code>: fix the false-positive bug! Call handshake <strong>ONCE</strong> to obtain <code>sid</code>, then send <code>probes</code> HTTP <code>POST</code> requests to <code>/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{sid}</code> with body <code>'6'</code> (Engine.IO noop packet). Return <code>sticky: statuses.every(s =&gt; s === 200)</code>.</li>
<li><code>kiemTraAuth(baseUrl, token)</code>: run the 3-step polling auth probe — (a) GET <code>sid</code>, (b) POST <code>40{"token":"..."}</code> with <code>Content-Type: text/plain</code> (expect <code>"ok"</code>), (c) GET next poll with the same <code>sid</code> and check whether the packet starts with <code>44{</code> (<code>rejected</code>) or <code>40{</code> (<code>accepted</code>).</li>
</ol>
<p>These three functions implement the exact same wire sequence as the three <code>curl</code> commands from Lesson 2.4. <strong>Important before typing them by hand:</strong> <code>chay-curl.mjs</code> already runs all three commands automatically (it boots ports <code>19193–19198</code> for ~2 seconds and shuts them down immediately, so running manual <code>curl</code> against <code>19196</code> directly will fail with <code>curl exit=7</code>). Keep the snippet below for reference — or, if you want to type them interactively yourself, start <code>node chay/io-lab-2/khoi-dau/giu-song.mjs</code> in Terminal 1 (keeps the 2 workers + 4 proxies alive until you press <code>Ctrl+C</code>), then run these commands in Terminal 2. <em>Windows note:</em> the bash loop (<code>$(...)</code>, <code>for</code>, <code>grep</code>, <code>cut</code>) runs on macOS, Linux, WSL, and <strong>Git Bash</strong>; on Windows PowerShell, <code>curl</code> is aliased to <code>Invoke-WebRequest</code>, so use Git Bash (recommended) or invoke <code>curl.exe</code> explicitly.</p>
<pre><code class="language-bash"># Optional — run in Terminal 1 ONLY if you want to type the curl commands below manually:
# node chay/io-lab-2/khoi-dau/giu-song.mjs

# Command 1 (reference) — Read OPEN (pingInterval, pingTimeout, maxPayload) &amp; probe WS Upgrade (101 vs 400)
curl -s 'http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling'
curl -s -o /dev/null -m 1 -w '%{http_code}&#92;n' &#92;
  -H 'Connection: Upgrade' -H 'Upgrade: websocket' &#92;
  -H 'Sec-WebSocket-Version: 13' -H 'Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==' &#92;
  'http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=websocket'

# Command 2 (reference) — Verify sticky PROPERLY: grab 1 sid, then send 6 POSTs carrying that sid (noop "6")
SID=$(curl -s 'http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling' | grep -o '"sid":"[^"]*"' | cut -d'"' -f4)
for i in 1 2 3 4 5 6; do
  curl -s -X POST -d 6 -o /dev/null -w '%{http_code} ' "http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling&amp;sid=$SID"
done; echo

# Command 3 (reference) — Check auth without a browser: GET sid -&gt; POST 40{"token":...} -&gt; GET 44 vs 40
SID=$(curl -s 'http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling' | grep -o '"sid":"[^"]*"' | cut -d'"' -f4)
curl -s -X POST -H 'Content-Type: text/plain' --data-binary '40{"token":"tok-gia"}' &#92;
  "http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling&amp;sid=$SID"
curl -s "http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling&amp;sid=$SID"</code></pre>
<p>Run Task 5 and the automated real-<code>curl</code> runner (which boots the 2 workers + proxies, invokes your system <code>curl</code> binary for all three checks, prints results, and shuts down cleanly):</p>
<pre><code class="language-bash">node chay/io-lab-2/khoi-dau/kiem-thu.mjs 5
node chay/io-lab-2/khoi-dau/chay-curl.mjs</code></pre>
<p><strong>Expected output of <code>kiem-thu.mjs 5</code> (note: <code>maxPayload</code> equals your current <code>MAX_SOCKET_BYTES</code> in <code>gateway.mjs</code> — it prints <code>20971520</code> right after Task 5 and drops to <code>100000</code> once you finish Task 6; <code>kiem-thu.mjs 5</code> checks against <code>MAX_SOCKET_BYTES</code> so it passes either way):</strong></p>
<div class="out">=== TASK 5: 3 PHEP CHAN DOAN WIRE (OPEN+UPGRADE, STICKY, AUTH) ===
[Lenh 1 - OPEN ] chuan: HTTP=200 ping=25000/60000 maxPayload=100000 wsUpgrade=101
[Lenh 1 - Loi  ] thieuUpgrade: OPEN.upgrades=["websocket"] nhung wsUpgrade=400 | saiRoute=404 | congChet=0
[Lenh 2 - Sticky] round-robin=[400,200,400,200,400,200] sticky=false | daVa=[200,200,200,200,200,200] sticky=true
[Lenh 3 - Auth ] token sai: POST="ok" GET="44{"message":"unauthorized"}" | token dung: POST="ok" GET="40{"sid":"&lt;sid-socketio&gt;"}"
KQ Task 5: PASS</div>
<p><strong>Expected output of <code>chay-curl.mjs</code> (note: <code>chay-curl.mjs</code> masks the random <code>sid</code> for readability; just like above, <code>maxPayload</code> shows <code>20971520</code> before Task 6 and <code>100000</code> after Task 6):</strong></p>
<div class="out">=== LENH 1 (curl) — DOC ENGINE.IO OPEN, KIEM 404/000 &amp; THU NANG CAP WS ===
OPEN (19196 chuan)  : 0{"sid":"&lt;sid-ngau-nhien&gt;","upgrades":["websocket"],"pingInterval":25000,"pingTimeout":60000,"maxPayload":100000}
Sai route (19198)   : HTTP 404
Cong chet (19199)   : HTTP 000 (curl exit=7)
Thieu Upgrade (OPEN): "upgrades":["websocket"]  (OPEN van quang cao websocket!)
Thu WS Upgrade 19196 chuan      =&gt; HTTP 101
Thu WS Upgrade 19197 thieu Upg  =&gt; HTTP 400

=== LENH 2 (curl) — KIEM STICKY: LAY 1 SID ROI GUI 6 POST (NOOP "6") ===
19193 round-robin =&gt; 400 200 400 200 400 200
19196 sticky      =&gt; 200 200 200 200 200 200

=== LENH 3 (curl) — KIEM AUTH KHONG CAN TRINH DUYET (44 vs 40) ===
Token sai (tok-gia) =&gt; POST="ok" | GET tiep="44{"message":"unauthorized"}"
Token dung (tok-an) =&gt; POST="ok" | GET tiep="40{"sid":"&lt;sid-socketio&gt;"}"</div>
<p><strong>Done when:</strong> <code>kiem-thu.mjs 5</code> confirms <code>maxPayload</code> equals your current <code>MAX_SOCKET_BYTES</code> (<code>20971520</code> before Task 6, <code>100000</code> after), catches <code>wsUpgrade=400</code> when headers are missing, catches alternating <code>400,200</code> on round-robin, sees <code>44{"message":"unauthorized"}</code> vs <code>40{"sid":...}</code>, and prints <code>KQ Task 5: PASS</code>; and <code>chay-curl.mjs</code> prints matching real <code>curl</code> output (<code>HTTP 101</code> vs <code>400</code>, <code>HTTP 404</code>, <code>HTTP 000 (curl exit=7)</code>).</p>

<h4>Task 6 — Native binary frames, 100 KB <code>maxHttpBufferSize</code> DoS guard, HTTP upload &amp; full acceptance</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-2-5-binary">Lesson 2.5</a> debunks the myth that Socket.IO base64-encodes binary payloads on WebSocket (it sends a text placeholder <code>451-…</code> plus a native binary frame <code>opcode 0x02</code>), shows why polling <em>must</em> base64-encode (+33% size + extra HTTP round-trip), and warns that raising <code>maxHttpBufferSize</code> opens a RAM DoS attack vector — files &gt; 100 KB–1 MB belong on an HTTP upload endpoint, with Socket.IO emitting only lightweight metadata.</p>
<p><strong>What to do:</strong> Finish the three remaining <code>TODO</code>s in <code>chay/io-lab-2/khoi-dau/gateway.mjs</code>:</p>
<ol>
<li>Lower <code>MAX_SOCKET_BYTES</code> from <code>20 * 1024 * 1024</code> to <code>100_000</code> (100 KB).</li>
<li>In the <code>thumb:send</code> listener, remove <code>buf.toString('base64')</code> and emit the raw <code>Buffer</code> directly: <code>socket.emit('thumb:recv', buf)</code>.</li>
<li>Add <code>POST /api/uploads</code> on <code>httpServer</code> and complete <code>file:notify</code> using this exact contract (expected by <code>kiem-thu.mjs 6</code>):
  <ul>
  <li>Declare a worker-level counter <code>let nextUploadId = 1</code> alongside <code>const uploads = new Map()</code> inside <code>taoWorker</code> so generated IDs have the format <code>up-N</code> starting at 1 (<code>up-1</code>, <code>up-2</code>, …).</li>
  <li>On <code>POST /api/uploads</code>, collect binary chunks from <code>req.on('data')</code>; if total bytes exceed <code>2 * 1024 * 1024</code> (2 MB), respond HTTP <code>413</code> <code>{ error: 'payload too large' }</code> and call <code>req.destroy()</code>. On <code>req.on('end')</code>, concatenate chunks, save <code>{ size: buf.length, firstByte: buf[0] ?? null }</code> under <code>fileId = &#96;up-&#36;{nextUploadId++}&#96;</code> in <code>uploads</code>, and respond HTTP <code>201</code> with <code>{ fileId, size: buf.length, worker: name }</code>. (See Hint 2 for a ready-to-fill <code>POST /api/uploads</code> skeleton.)</li>
  <li>On <code>socket.on('file:notify', ({ fileId, filename }, ack) =&gt; …)</code>, look up <code>uploads.get(fileId)</code> (replying <code>ack?.({ error: 'upload not found' })</code> if missing); otherwise build <code>meta = { fileId, filename, size: saved.size, worker: name }</code>, emit <code>socket.emit('file:notified', meta)</code>, and reply <code>ack?.({ ok: true, meta })</code>. (With this exact 4-field <code>meta</code> object and <code>fileId: 'up-1'</code>, the serialized payload is 86 bytes.)</li>
  </ul>
</li>
</ol>
<p>Run Task 6, then run the full end-to-end acceptance suite across all five verification tasks:</p>
<pre><code class="language-bash">node chay/io-lab-2/khoi-dau/kiem-thu.mjs 6
node chay/io-lab-2/khoi-dau/kiem-thu.mjs all</code></pre>
<p><strong>Expected output of <code>kiem-thu.mjs 6</code>:</strong></p>
<div class="out">=== TASK 6: BINARY PAYLOAD, MAXHTTPBUFFERSIZE 100 KB &amp; HTTP UPLOAD ===
[6.1 WebSocket ] nhan=Buffer 1024B (byte0=42) | day server-&gt;client=1078 B | placeholder451=true | base64=false
[6.2 Polling   ] nhan=Buffer 1024B (byte0=42) | day server-&gt;client=2033 B | placeholder451=true | base64=true
[6.3 Vuot 100KB] gui 250KB qua WS =&gt; server="transport error" | client="transport close" | handlerChay=false
[6.4 HTTP+Meta ] POST /api/uploads 250KB =&gt; HTTP 201 (fileId=up-1, size=250000B) | file:notify=86B | socketSong=true
KQ Task 6: PASS</div>
<p><strong>Expected output of <code>kiem-thu.mjs all</code> (final acceptance):</strong></p>
<div class="out">=== TASK 2: DO OVERHEAD BYTE TCP &amp; DO TRE RTT (POLLING VS WEBSOCKET) ===
[Tang Socket.IO] polling=681 B (20/20) | websocket=681 B (20/20)
[Tren day TCP]   polling   don-cuc | up= 1000 B | down= 1011 B | tong= 2011 B (~101 B/tin, 20/20)
[Tren day TCP]   websocket don-cuc | up=    0 B | down=  710 B | tong=  710 B (~ 36 B/tin, 20/20)
[Tren day TCP]   polling   thua    | up=10000 B | down= 3890 B | tong=13890 B (~695 B/tin, 20/20)
[Tren day TCP]   websocket thua    | up=    0 B | down=  710 B | tong=  710 B (~ 36 B/tin, 20/20)
[Ti le overhead] don-cuc: polling/ws = 2.8x | thua: polling/ws = 19.6x
[RTT gia lap 100ms] polling   emit+ack~105ms | 2 tin cach 10ms: tin1~54ms, tin2~155ms (lech ~101ms)
[RTT gia lap 100ms] websocket emit+ack~103ms | 2 tin cach 10ms: tin1~52ms, tin2~63ms (lech ~11ms)
KQ Task 2: PASS
=== TASK 3: PINGINTERVAL &amp; PINGTIMEOUT (PROXY IDLE 5S &amp; NGHEN 4G 1.5S) ===
[3.1 OPEN prod ] pingInterval=25000ms | pingTimeout=60000ms | maxDetect=85000ms
[3.2 Idle 5.0s ] giu song 6.2s: drops=0 | idleKills=0 | reason="none"
[3.3 Nghen 1.5s] qua nghen 4G 1.5s: songSot=true | reason="none"
[3.4 Mat mang  ] dong bang han: server="ping timeout" sau ~5.0s (ly thuyet 3.0s..5.0s, chap nhan &lt;= 6.0s)
KQ Task 3: PASS
=== TASK 4: STICKY SESSIONS &amp; WEBSOCKET UPGRADE TREN CUM 2 WORKER ===
[4.1 Doi chieu ] round-robin + transports:['websocket'] =&gt; connect=true (1 request duy nhat, mat duong lui polling)
[4.2 Mac dinh  ] connect=true | banDau=polling -&gt; nangCap=websocket | worker=worker-B
[4.3 Polling 5x] connect=true | 5 ack ve=[worker-A] (so worker=1) | engineErrors=0
[4.4 Phan tai  ] 6 IP khac nhau phan bo vao=[worker-A,worker-B] (2/2 worker)
KQ Task 4: PASS
=== TASK 5: 3 PHEP CHAN DOAN WIRE (OPEN+UPGRADE, STICKY, AUTH) ===
[Lenh 1 - OPEN ] chuan: HTTP=200 ping=25000/60000 maxPayload=100000 wsUpgrade=101
[Lenh 1 - Loi  ] thieuUpgrade: OPEN.upgrades=["websocket"] nhung wsUpgrade=400 | saiRoute=404 | congChet=0
[Lenh 2 - Sticky] round-robin=[400,200,400,200,400,200] sticky=false | daVa=[200,200,200,200,200,200] sticky=true
[Lenh 3 - Auth ] token sai: POST="ok" GET="44{"message":"unauthorized"}" | token dung: POST="ok" GET="40{"sid":"&lt;sid-socketio&gt;"}"
KQ Task 5: PASS
=== TASK 6: BINARY PAYLOAD, MAXHTTPBUFFERSIZE 100 KB &amp; HTTP UPLOAD ===
[6.1 WebSocket ] nhan=Buffer 1024B (byte0=42) | day server-&gt;client=1078 B | placeholder451=true | base64=false
[6.2 Polling   ] nhan=Buffer 1024B (byte0=42) | day server-&gt;client=2033 B | placeholder451=true | base64=true
[6.3 Vuot 100KB] gui 250KB qua WS =&gt; server="transport error" | client="transport close" | handlerChay=false
[6.4 HTTP+Meta ] POST /api/uploads 250KB =&gt; HTTP 201 (fileId=up-1, size=250000B) | file:notify=86B | socketSong=true
KQ Task 6: PASS
=== TONG KET NGHIEM THU: 5/5 nhiem vu PASS ===</div>
<p><strong>Done when:</strong> WebSocket carries the 1 KB Buffer in <code>1078 B</code> (<code>placeholder451=true</code>, <code>base64=false</code>) vs Polling <code>2033 B</code> (<code>base64=true</code>), a 250 KB socket emit disconnects with <code>transport error</code> / <code>transport close</code> and <code>handlerChay=false</code>, <code>POST /api/uploads</code> returns <code>201</code> with <code>file:notify</code> &lt; 200 B and <code>ack.ok === true</code> while the socket stays alive, and <code>kiem-thu.mjs all</code> finishes with <code>=== TONG KET NGHIEM THU: 5/5 nhiem vu PASS ===</code>.</p>

<h3>⚠️ Common mistakes</h3>
<ol>
<li><strong>Verifying sticky sessions by running 10 fresh handshakes without <code>sid</code>.</strong>
  <br><em>Symptom:</em> <code>curl</code> returns ten <code>200</code>s in a row, yet real polling users still see random <code>400 Session ID unknown</code> errors.
  <br><em>Root cause:</em> Every request without a <code>sid</code> starts a brand-new session on whichever worker round-robin picks, so every worker happily replies <code>200</code>.
  <br><em>Fix:</em> Always grab <strong>one</strong> <code>sid</code> from a single handshake, then send multiple <code>POST -d 6</code> requests carrying <code>&amp;sid=...</code>.</li>
<li><strong>Trusting <code>"upgrades":["websocket"]</code> in the <code>OPEN</code> packet to prove nginx supports WebSocket.</strong>
  <br><em>Symptom:</em> <code>OPEN</code> advertises <code>websocket</code>, yet clients stay stuck on slow long-polling in production.
  <br><em>Root cause:</em> The Socket.IO server writes the <code>upgrades</code> list without knowing what reverse proxy sits in front of it. If nginx omits <code>proxy_http_version 1.1</code> or <code>Upgrade</code>/<code>Connection</code> headers, the actual upgrade fails with <code>400</code>.
  <br><em>Fix:</em> Run the explicit WebSocket upgrade probe with <code>Upgrade: websocket</code> and confirm HTTP <code>101</code>.</li>
<li><strong>Manually calling <code>buf.toString('base64')</code> before <code>socket.emit()</code>.</strong>
  <br><em>Symptom:</em> Even over WebSocket, a 1 KB thumbnail balloons to 1,391+ bytes on the wire and the client receives a <code>string</code> instead of a <code>Buffer</code>.
  <br><em>Root cause:</em> Base64 inflates size by +33% and forces Socket.IO to send a plain text event frame instead of a native binary WebSocket frame (<code>opcode 0x02</code>).
  <br><em>Fix:</em> Pass the <code>Buffer</code> or <code>Uint8Array</code> directly to <code>socket.emit()</code>; Socket.IO automatically uses native binary on WebSocket and falls back to base64 only when forced onto polling.</li>
<li><strong>Calling <code>execFileSync('curl', …)</code> inside the same Node process hosting the HTTP server.</strong>
  <br><em>Symptom:</em> Your test script freezes forever until timeout.
  <br><em>Root cause:</em> Synchronous child execution blocks Node's single-threaded event loop, so the in-process server can never respond to <code>curl</code>.
  <br><em>Fix:</em> Use asynchronous <code>execFile</code> (or run the server in a separate process).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming Redis adapter replaces sticky sessions, or trusting <code>hash &#36;cookie_io</code> blindly.</strong> Redis adapter (<a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Lesson 5.1</a>) only relays room broadcasts across workers — it NEVER shares Engine.IO polling session state, so without sticky sessions 50–75% of polling handshakes still fail with <code>400 Session ID unknown</code>. Worse, switching nginx to <code>hash &#36;cookie_io</code> without careful handling breaks on Socket.IO 4.8.3 too: by default the server does not set an <code>io</code> cookie, and even with <code>{ cookie: true }</code> the initial handshake carries no cookie yet, so it is routed differently from follow-up requests carrying <code>io=...</code> (hashing an empty string always picks one fixed worker, while hashing the random <code>sid</code> cookie on request #2 lands on the <em>other</em> worker ~50% of the time — measured as 3/5 sessions returning <code>400</code> in Lesson 2.3). Use <code>ip_hash</code> or a load balancer with native sticky cookies (e.g., AWS ALB / Traefik / Cloudflare) and always verify with the single-<code>sid</code> POST probe.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Raising <code>maxHttpBufferSize</code> to 20–100 MB so file uploads work over Socket.IO.</strong> Engine.IO buffers each incoming message in server RAM before passing it to your handler. On a 6 GB VPS like cuongthai.com, an attacker opening 50 sockets and simultaneously emitting 20 MB payloads forces ~1 GB+ of immediate heap/buffer pressure — crashing the Node process with OOM (Out Of Memory) before your event handler even checks user permissions! Keep <code>maxHttpBufferSize</code> tight (e.g., <code>100_000</code> bytes for chat + thumbnails, or default <code>1_000_000</code> bytes) and stream larger files through a dedicated HTTP endpoint (with multipart/streaming and size limits like <code>413</code>), emitting only a tiny JSON notification over Socket.IO.</p></div>

<h3>💡 Hints</h3>
<details><summary>Hint 1 — Direction for all three files (no code)</summary>
<ul>
<li><strong>Task 2 (<code>chan-doan.mjs</code>):</strong> Hook <code>io.engine.on('connection', raw =&gt; …)</code> and wrap <code>raw.write</code> to count <code>Buffer.byteLength(data)</code> before calling the original <code>write</code>. Do not count at the TCP socket level here — Task 2 compares <code>io.engine</code> bytes against TCP proxy bytes.</li>
<li><strong>Task 3 (<code>gateway.mjs</code>):</strong> Check the two inequalities: <code>pingInterval &lt; proxy_idle_timeout</code> and <code>pingTimeout &gt; max_mobile_stall</code>.</li>
<li><strong>Task 4 (<code>reverse-proxy.mjs</code>):</strong> For sticky selection, pick one stable header/IP per client and hash it mod <code>workers.length</code>. For WebSocket <code>upgrade</code>, remember Node's <code>http.Server</code> emits <code>'upgrade'</code> with raw TCP <code>clientSocket</code> and <code>req.rawHeaders</code> — reconstruct the raw HTTP request line + headers and pipe it into <code>net.connect(target.port, '127.0.0.1')</code>.</li>
<li><strong>Task 5 (<code>chan-doan.mjs</code>):</strong> Engine.IO <code>OPEN</code> is always <code>'0' + JSON</code>. A sticky test must reuse ONE <code>sid</code> with <code>POST</code> body <code>'6'</code>. An auth test is 3 HTTP calls: GET <code>sid</code> → POST <code>40{...}</code> → GET next poll.</li>
<li><strong>Task 6 (<code>gateway.mjs</code>):</strong> Never call <code>.toString('base64')</code> on a <code>Buffer</code> before emitting. Declare a worker-level counter <code>let nextUploadId = 1</code> next to <code>const uploads = new Map()</code> inside <code>taoWorker</code> so every upload gets a unique <code>up-N</code> ID. For <code>POST /api/uploads</code>, collect <code>req.on('data')</code> chunks, abort with <code>413</code> + <code>req.destroy()</code> if total &gt; 2 MB, and on <code>'end'</code> store metadata and reply <code>201</code> JSON.</li>
</ul>
</details>

<details><summary>Hint 2 — Key API signatures, wire formats, and <code>POST /api/uploads</code> skeleton</summary>
<ul>
<li><strong>Stable hash helper (<code>reverse-proxy.mjs</code>):</strong> FNV-1a over <code>clientKey</code>: start with <code>let hash = 2166136261</code>, loop each char: <code>hash ^= str.charCodeAt(i); hash = Math.imul(hash, 16777619);</code>, return <code>(hash &gt;&gt;&gt; 0) % workers.length</code>.</li>
<li><strong>Raw HTTP upgrade forwarding (<code>reverse-proxy.mjs</code>):</strong> Loop <code>for (let i = 0; i &lt; req.rawHeaders.length; i += 2)</code> to rebuild <code>&#36;{req.rawHeaders[i]}: &#36;{req.rawHeaders[i + 1]}&#92;r&#92;n</code>, write <code>&#92;r&#92;n</code> + <code>head</code> to <code>upstream</code>, then <code>upstream.pipe(clientSocket); clientSocket.pipe(upstream);</code>.</li>
<li><strong>WebSocket upgrade probe (<code>chan-doan.mjs</code>):</strong> Open <code>net.connect(port, host)</code>, write <code>GET /socket.io/?EIO=4&amp;transport=websocket HTTP/1.1</code> with <code>Connection: Upgrade</code>, <code>Upgrade: websocket</code>, <code>Sec-WebSocket-Version: 13</code>, <code>Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==</code>, and match <code>/^HTTP&#92;/&#92;d&#92;.&#92;d&#92;s+(&#92;d{3})/</code> on the first line.</li>
<li><strong>Socket.IO polling auth payload (<code>chan-doan.mjs</code>):</strong> Send <code>POST /socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{sid}</code> with body <code>40{"token":"tok-an"}</code> (or <code>40</code> if no token). Next <code>GET</code> returns <code>40{"sid":"..."}</code> on success or <code>44{"message":"unauthorized"}</code> on rejection.</li>
</ul>
<p>Skeleton with TODOs for <code>POST /api/uploads</code> inside <code>taoWorker</code> in <code>gateway.mjs</code>:</p>
<pre><code class="language-javascript">const uploads = new Map();
let nextUploadId = 1; // worker-level counter -&gt; up-1, up-2, ...

// Inside http.createServer((req, res) =&gt; { ... }):
if (req.method === 'POST' &amp;&amp; req.url === '/api/uploads') {
  const chunks = [];
  let received = 0;
  let rejected = false;

  req.on('data', (chunk) =&gt; {
    received += chunk.length;
    if (received &gt; 2 * 1024 * 1024) {
      rejected = true;
      // TODO: writeHead(413, ...), end JSON { error: 'payload too large' }, and call req.destroy()
      return;
    }
    chunks.push(chunk);
  });

  req.on('end', () =&gt; {
    if (rejected) return;
    // TODO: concat chunks, build fileId = &#96;up-&#36;{nextUploadId++}&#96;, save { size, firstByte } in uploads,
    // and reply HTTP 201 JSON { fileId, size: buf.length, worker: name }
  });
  return;
}</code></pre>
</details>

<details><summary>Hint 3 — Almost the solution (heartbeat answers &amp; exact skeletons for the tricky parts)</summary>
<p><strong>Task 3 derived heartbeat presets &amp; why <code>2 s / 3 s</code> beats <code>4 s / 1 s</code>:</strong></p>
<ul>
<li><code>PROD_HEARTBEAT = { pingInterval: 25000, pingTimeout: 60000 }</code> (<code>25 s &lt; 60 s</code> nginx / <code>100 s</code> Cloudflare; <code>60 s</code> tolerates VN 3G/4G stalls; worst-case detection = <code>85 s ≤ 90 s</code>).</li>
<li><code>LAB_HEARTBEAT = { pingInterval: 2000, pingTimeout: 3000 }</code> (<code>2 s &lt; 5 s</code> idle proxy with 3 s safety margin; <code>3 s &gt; 1.5 s</code> 4G stall; worst-case detection = <code>5.0 s</code>). By contrast, <code>4000 / 1000</code> fails scenario 3.3 because <code>pingTimeout = 1.0 s &lt; 1.5 s</code> stall (triggering a false <code>ping timeout</code> disconnect) and leaves only 1 s of margin before the 5 s proxy idle cutoff.</li>
</ul>
<p>WebSocket upgrade tunnel inside <code>reverse-proxy.mjs</code>:</p>
<pre><code class="language-javascript">server.on('upgrade', (req, clientSocket, head) =&gt; {
  openSockets.add(clientSocket);
  clientSocket.on('close', () =&gt; openSockets.delete(clientSocket));
  if (mode === 'no-upgrade' || mode === 'bad-route') {
    const status = mode === 'bad-route' ? '404 Not Found' : '400 Bad Request';
    clientSocket.end(&#96;HTTP/1.1 &#36;{status}&#92;r&#92;nConnection: close&#92;r&#92;nContent-Length: 0&#92;r&#92;n&#92;r&#92;n&#96;);
    return;
  }
  const target = pickWorker(req);
  const upstream = net.connect(target.port, '127.0.0.1', () =&gt; {
    let raw = &#96;&#36;{req.method} &#36;{req.url} HTTP/&#36;{req.httpVersion}&#92;r&#92;n&#96;;
    for (let i = 0; i &lt; req.rawHeaders.length; i += 2) {
      raw += &#96;&#36;{req.rawHeaders[i]}: &#36;{req.rawHeaders[i + 1]}&#92;r&#92;n&#96;;
    }
    raw += '&#92;r&#92;n';
    upstream.write(raw);
    if (head &amp;&amp; head.length) upstream.write(head);
    upstream.pipe(clientSocket);
    clientSocket.pipe(upstream);
  });
  openSockets.add(upstream);
  upstream.on('close', () =&gt; openSockets.delete(upstream));
  upstream.on('error', () =&gt; clientSocket.destroy());
  clientSocket.on('error', () =&gt; upstream.destroy());
});</code></pre>
<p>Sticky probe inside <code>chan-doan.mjs</code>:</p>
<pre><code class="language-javascript">const openRes = await httpRequest(baseUrl, '/socket.io/?EIO=4&amp;transport=polling', { headers });
const { sid } = JSON.parse(openRes.body.slice(1));
const statuses = [];
for (let i = 0; i &lt; probes; i++) {
  const r = await httpRequest(baseUrl, &#96;/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{encodeURIComponent(sid)}&#96;, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'text/plain' },
    body: '6',
  });
  statuses.push(r.status);
}</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — 4-incident diagnosis</td><td>1</td><td>Ran <code>kiem-thu.mjs 1</code> on unmodified starter and correctly mapped all 4 symptoms to root cause, file, and lesson</td></tr>
<tr><td>Task 2 — Overhead &amp; RTT measurement</td><td>1.5</td><td><code>kiem-thu.mjs 2</code> prints <code>681 B</code> on both transports at Socket.IO layer, &gt;10× sparse TCP ratio, &gt;50 ms polling 2-msg gap, and <code>KQ Task 2: PASS</code></td></tr>
<tr><td>Task 3 — Heartbeat tuning</td><td>1.5</td><td><code>kiem-thu.mjs 3</code> verifies <code>25000/60000</code> prod OPEN, 0 drops on 5 s idle proxy, survives 1.5 s 4G stall, detects frozen client via <code>ping timeout</code> (<code>PASS</code>)</td></tr>
<tr><td>Task 4 — Sticky sessions &amp; WS upgrade</td><td>2</td><td><code>kiem-thu.mjs 4</code> shows polling→WebSocket upgrade, 5 polling acks pinned to 1 worker with <code>engineErrors=0</code>, and 6 IPs balanced across 2 workers (<code>PASS</code>)</td></tr>
<tr><td>Task 5 — 3 wire probes &amp; real <code>curl</code></td><td>2</td><td><code>kiem-thu.mjs 5</code> catches <code>wsUpgrade=400</code>, <code>404</code>, <code>0</code>, round-robin <code>400/200</code>, auth <code>44</code> vs <code>40</code> (<code>PASS</code>), and <code>chay-curl.mjs</code> runs cleanly</td></tr>
<tr><td>Task 6 — Native binary, 100 KB cap &amp; HTTP upload</td><td>2</td><td><code>kiem-thu.mjs 6</code> proves native Buffer (1078 B vs 2033 B), 250 KB socket drop with <code>handlerChay=false</code>, HTTP <code>201</code> upload + <code>file:notify</code> &lt; 200 B with <code>ack.ok === true</code>, and <code>all</code> prints <code>5/5 PASS</code></td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td><strong>Pass threshold: ≥ 8.0/10 with <code>kiem-thu.mjs all</code> returning <code>5/5 PASS</code></strong></td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Complete solution for <code>chay/io-lab-2/giai/gateway.mjs</code>:</p>
<pre><code class="language-javascript">// LOI GIAI THAM KHAO — Worker gateway cho LabFlow Live Desk (Chuong 2: Transport &amp; Upgrade)
import http from 'node:http';
import { Server } from 'socket.io';

// Cau hinh production khop cuongthai.com (Bai 2.2):
// pingInterval = 25 s (&lt; nginx 60 s, Cloudflare 100 s) · pingTimeout = 60 s (chiu 3G/4G VN, max phat hien 85 s)
export const PROD_HEARTBEAT = { pingInterval: 25000, pingTimeout: 60000 };

// Cau hinh rut gon cho bai kiem thu cuc bo sau proxy idle 5 s va nghen 4G 1,5 s:
// pingInterval = 2 s (&lt; 5 s) · pingTimeout = 3 s (&gt; 1,5 s)
export const LAB_HEARTBEAT = { pingInterval: 2000, pingTimeout: 3000 };

// Tran moi tin Socket.IO (Bai 2.5): 100 KB cho thumbnail nho, chan DDoS RAM bang payload lon
export const MAX_SOCKET_BYTES = 100_000;
const MAX_HTTP_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB cho HTTP upload rieng

const TOKENS = {
  'tok-an': { userId: 101, name: 'An', role: 'student' },
  'tok-binh': { userId: 202, name: 'Binh', role: 'ta' },
};

export async function taoWorker({
  name = 'worker-A',
  port,
  profile = 'lab',
  pingInterval,
  pingTimeout,
  maxHttpBufferSize = MAX_SOCKET_BYTES,
  requireAuth = true,
  cookie = false,
  onEvent = () =&gt; {},
}) {
  const hb = profile === 'prod' ? PROD_HEARTBEAT : LAB_HEARTBEAT;
  const finalPingInterval = pingInterval ?? hb.pingInterval;
  const finalPingTimeout = pingTimeout ?? hb.pingTimeout;

  const uploads = new Map();
  let nextUploadId = 1;

  const httpServer = http.createServer((req, res) =&gt; {
    // 1) Health check don gian
    if (req.method === 'GET' &amp;&amp; req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, worker: name }));
      return;
    }

    // 2) Route HTTP upload rieng cho tep lon (&gt; 100 KB), KHONG day qua Socket.IO (Bai 2.5)
    if (req.method === 'POST' &amp;&amp; req.url === '/api/uploads') {
      const chunks = [];
      let total = 0;
      let rejected = false;

      req.on('data', (chunk) =&gt; {
        total += chunk.length;
        if (total &gt; MAX_HTTP_UPLOAD_BYTES) {
          rejected = true;
          res.writeHead(413, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'payload too large' }));
          req.destroy();
          return;
        }
        chunks.push(chunk);
      });

      req.on('end', () =&gt; {
        if (rejected) return;
        const fileId = &#96;up-&#36;{nextUploadId++}&#96;;
        const buf = Buffer.concat(chunks);
        uploads.set(fileId, { size: buf.length, firstByte: buf[0] ?? null });
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ fileId, size: buf.length, worker: name }));
      });
      return;
    }

    // De /socket.io/ cho engine.io xu ly; moi path khac tra 404
    if (!req.url?.startsWith('/socket.io/')) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'not found' }));
    }
  });

  const io = new Server(httpServer, {
    pingInterval: finalPingInterval,
    pingTimeout: finalPingTimeout,
    maxHttpBufferSize,
    cookie,
  });

  // Ghi nhan loi tang engine.io (vd ma 1 = "Session ID unknown" khi thieu sticky)
  io.engine.on('connection_error', (err) =&gt; {
    onEvent({ type: 'engine_error', worker: name, code: err.code, message: err.message });
  });

  if (requireAuth) {
    io.use((socket, next) =&gt; {
      const token = socket.handshake.auth?.token;
      const user = typeof token === 'string' ? TOKENS[token] : null;
      if (!user) {
        return next(new Error('unauthorized'));
      }
      socket.data.user = user;
      next();
    });
  }

  let thumbHandlerRuns = 0;

  io.on('connection', (socket) =&gt; {
    const user = socket.data.user ?? { userId: 0, name: 'Guest' };
    onEvent({
      type: 'connect',
      worker: name,
      user: user.name,
      transport: socket.conn.transport.name,
    });

    socket.on('ping:worker', (payload, ack) =&gt; {
      ack?.({ worker: name, seq: payload?.seq ?? 0, transport: socket.conn.transport.name });
    });

    // Nhan thumbnail nhi phan (&lt;= 100 KB) va phat lai dung Buffer — KHONG tu ma hoa base64
    socket.on('thumb:send', (buf) =&gt; {
      thumbHandlerRuns++;
      onEvent({ type: 'thumb', worker: name, isBuffer: Buffer.isBuffer(buf), size: buf?.length ?? 0 });
      socket.emit('thumb:recv', buf);
    });

    // Sau khi upload tep lon qua POST /api/uploads, Socket.IO chi bao metadata nho (&lt; 200 B)
    socket.on('file:notify', ({ fileId, filename }, ack) =&gt; {
      const saved = uploads.get(fileId);
      if (!saved) {
        ack?.({ error: 'upload not found' });
        return;
      }
      const meta = { fileId, filename, size: saved.size, worker: name };
      socket.emit('file:notified', meta);
      ack?.({ ok: true, meta });
    });

    socket.on('disconnect', (reason) =&gt; {
      onEvent({ type: 'disconnect', worker: name, user: user.name, reason });
    });
  });

  await new Promise((resolve, reject) =&gt; {
    httpServer.on('error', reject);
    httpServer.listen(port, '127.0.0.1', resolve);
  });

  return {
    name,
    port,
    io,
    httpServer,
    getThumbHandlerRuns: () =&gt; thumbHandlerRuns,
    getUploadsCount: () =&gt; uploads.size,
    async close() {
      await new Promise((r) =&gt; io.close(r));
    },
  };
}</code></pre>
<p>Complete solution for <code>chay/io-lab-2/giai/reverse-proxy.mjs</code>:</p>
<pre><code class="language-javascript">// LOI GIAI THAM KHAO — Reverse proxy 2 worker mo phong nginx (Sticky Sessions + WebSocket Upgrade)
import http from 'node:http';
import net from 'node:net';

// Bam chuoi on dinh (FNV-1a 32-bit) de chon worker co dinh theo khoa client (mo phong ip_hash cua nginx)
function bamChuoi(str) {
  let hash = 2166136261;
  for (let i = 0; i &lt; str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash &gt;&gt;&gt; 0;
}

function docCookie(cookieHeader, key) {
  if (!cookieHeader) return '';
  for (const part of cookieHeader.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === key) return rest.join('=');
  }
  return '';
}

// Chon worker bang khoa on dinh cua client (x-client-ip / x-forwarded-for / remoteAddress)
export function chonWorkerSticky(req, workers) {
  const clientKey = String(
    req.headers['x-client-ip'] ||
      req.headers['x-forwarded-for'] ||
      req.socket?.remoteAddress ||
      '127.0.0.1',
  )
    .split(',')[0]
    .trim();
  return workers[bamChuoi(clientKey) % workers.length];
}

export async function taoReverseProxy({ listenPort, workers, mode = 'default' }) {
  let rrIndex = 0;
  const openSockets = new Set();

  function pickWorker(req) {
    if (mode === 'round-robin') {
      return workers[rrIndex++ % workers.length];
    }
    if (mode === 'cookie-broken') {
      // Mo phong bay hash $cookie_io trong Bai 2.3: request dau chua co cookie (chuoi rong -&gt; 1 worker co dinh),
      // request sau mang io=&lt;sid&gt; -&gt; bam ra worker khac ~50% so phien
      const ioCookie = docCookie(req.headers.cookie, 'io');
      return workers[bamChuoi(ioCookie) % workers.length];
    }
    return chonWorkerSticky(req, workers);
  }

  const server = http.createServer((req, res) =&gt; {
    // Mo phong nginx chi dinh tuyen /api/ ma quen location /socket.io/ (Bai 2.4 -&gt; 404)
    if (mode === 'bad-route' &amp;&amp; req.url?.startsWith('/socket.io/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }

    if (!req.url?.startsWith('/socket.io/') &amp;&amp; !req.url?.startsWith('/api/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }

    const target = pickWorker(req);
    const proxyReq = http.request(
      {
        hostname: '127.0.0.1',
        port: target.port,
        path: req.url,
        method: req.method,
        headers: req.headers,
      },
      (proxyRes) =&gt; {
        res.writeHead(proxyRes.statusCode ?? 502, proxyRes.headers);
        proxyRes.pipe(res);
      },
    );

    proxyReq.on('error', () =&gt; {
      if (!res.headersSent) {
        res.writeHead(502, { 'Content-Type': 'text/plain' });
      }
      res.end('Bad Gateway');
    });

    req.pipe(proxyReq);
  });

  // Xu ly cu nang cap WebSocket (Upgrade: websocket -&gt; 101 Switching Protocols)
  server.on('upgrade', (req, clientSocket, head) =&gt; {
    openSockets.add(clientSocket);
    clientSocket.on('close', () =&gt; openSockets.delete(clientSocket));

    // Mo phong nginx thieu proxy_set_header Upgrade / Connection (Bai 2.4 -&gt; 400)
    if (mode === 'no-upgrade' || mode === 'bad-route') {
      const status = mode === 'bad-route' ? '404 Not Found' : '400 Bad Request';
      clientSocket.end(&#96;HTTP/1.1 &#36;{status}&#92;r&#92;nConnection: close&#92;r&#92;nContent-Length: 0&#92;r&#92;n&#92;r&#92;n&#96;);
      return;
    }

    const target = pickWorker(req);
    const upstream = net.connect(target.port, '127.0.0.1', () =&gt; {
      let raw = &#96;&#36;{req.method} &#36;{req.url} HTTP/&#36;{req.httpVersion}&#92;r&#92;n&#96;;
      for (let i = 0; i &lt; req.rawHeaders.length; i += 2) {
        raw += &#96;&#36;{req.rawHeaders[i]}: &#36;{req.rawHeaders[i + 1]}&#92;r&#92;n&#96;;
      }
      raw += '&#92;r&#92;n';
      upstream.write(raw);
      if (head &amp;&amp; head.length) upstream.write(head);
      upstream.pipe(clientSocket);
      clientSocket.pipe(upstream);
    });

    openSockets.add(upstream);
    upstream.on('close', () =&gt; openSockets.delete(upstream));
    upstream.on('error', () =&gt; clientSocket.destroy());
    clientSocket.on('error', () =&gt; upstream.destroy());
  });

  server.on('connection', (sock) =&gt; {
    openSockets.add(sock);
    sock.on('close', () =&gt; openSockets.delete(sock));
  });

  await new Promise((resolve, reject) =&gt; {
    server.on('error', reject);
    server.listen(listenPort, '127.0.0.1', resolve);
  });

  return {
    port: listenPort,
    async close() {
      for (const s of openSockets) s.destroy();
      openSockets.clear();
      await new Promise((r) =&gt; server.close(r));
    },
  };
}</code></pre>
<p>Complete solution for <code>chay/io-lab-2/giai/chan-doan.mjs</code>:</p>
<pre><code class="language-javascript">// LOI GIAI THAM KHAO — Cong cu do overhead tang Socket.IO va 3 phep chan doan transport (Bai 2.1 &amp; 2.4)
import http from 'node:http';
import net from 'node:net';
import { Server } from 'socket.io';
import { io as createClient } from 'socket.io-client';

function httpRequest(baseUrl, path, { method = 'GET', headers = {}, body = null, timeoutMs = 2500 } = {}) {
  return new Promise((resolve) =&gt; {
    const u = new URL(path, baseUrl);
    const req = http.request(
      {
        hostname: u.hostname,
        port: Number(u.port),
        path: u.pathname + u.search,
        method,
        headers,
        timeout: timeoutMs,
      },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
            error: null,
          });
        });
      },
    );
    req.on('timeout', () =&gt; req.destroy(new Error('timeout')));
    req.on('error', (err) =&gt; {
      resolve({ status: 0, headers: {}, body: '', error: err.code || err.message });
    });
    if (body !== null) req.write(body);
    req.end();
  });
}

// Gui yeu cau nang cap WebSocket tho de kiem tra proxy co cho 101 Switching Protocols hay tra 400 (Bai 2.4)
function probeWsUpgrade(baseUrl, headers = {}) {
  return new Promise((resolve) =&gt; {
    const u = new URL('/socket.io/?EIO=4&amp;transport=websocket', baseUrl);
    const sock = net.connect(Number(u.port), u.hostname);
    let data = '';
    let settled = false;
    const finish = (status) =&gt; {
      if (settled) return;
      settled = true;
      sock.destroy();
      resolve(status);
    };

    sock.setTimeout(2000, () =&gt; finish(0));
    sock.on('error', () =&gt; finish(0));
    sock.on('connect', () =&gt; {
      const extra = Object.entries(headers)
        .map(([k, v]) =&gt; &#96;&#36;{k}: &#36;{v}&#92;r&#92;n&#96;)
        .join('');
      sock.write(
        &#96;GET &#36;{u.pathname}&#36;{u.search} HTTP/1.1&#92;r&#92;n&#96; +
          &#96;Host: &#36;{u.host}&#92;r&#92;n&#96; +
          &#96;Connection: Upgrade&#92;r&#92;n&#96; +
          &#96;Upgrade: websocket&#92;r&#92;n&#96; +
          &#96;Sec-WebSocket-Version: 13&#92;r&#92;n&#96; +
          &#96;Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==&#92;r&#92;n&#96; +
          extra +
          &#96;&#92;r&#92;n&#96;,
      );
    });
    sock.on('data', (chunk) =&gt; {
      data += chunk.toString('latin1');
      const idx = data.indexOf('&#92;r&#92;n');
      if (idx !== -1) {
        const line = data.slice(0, idx);
        const m = line.match(/^HTTP&#92;/&#92;d&#92;.&#92;d&#92;s+(&#92;d{3})/);
        finish(m ? Number(m[1]) : 0);
      }
    });
  });
}

// Nhiem vu 2 (Bai 2.1): Do byte o TANG Socket.IO/engine.io cho cung 20 tin tren polling vs websocket
export async function doTangSocketIO(transport, port, count = 20) {
  const srv = http.createServer();
  const io = new Server(srv);
  let bytesFromServer = 0;

  io.engine.on('connection', (raw) =&gt; {
    const orig = raw.write.bind(raw);
    raw.write = (data, ...args) =&gt; {
      bytesFromServer += Buffer.byteLength(data);
      return orig(data, ...args);
    };
  });

  io.on('connection', (socket) =&gt; {
    for (let i = 0; i &lt; count; i++) {
      socket.emit('m', { i, t: 'hello world' });
    }
  });

  await new Promise((resolve, reject) =&gt; {
    srv.on('error', reject);
    srv.listen(port, '127.0.0.1', resolve);
  });

  const client = createClient(&#96;http://127.0.0.1:&#36;{port}&#96;, {
    transports: [transport],
    reconnection: false,
  });

  let msgsReceived = 0;
  await new Promise((resolve) =&gt; {
    const timer = setTimeout(resolve, 1500);
    timer.unref();
    client.on('m', () =&gt; {
      msgsReceived++;
      if (msgsReceived &gt;= count) {
        clearTimeout(timer);
        resolve();
      }
    });
  });

  client.close();
  await new Promise((r) =&gt; io.close(r));
  return { transport, bytesFromServer, msgsReceived };
}

// Nhiem vu 5 — Lenh 1 (Bai 2.4): Doc goi engine.io OPEN (0{...}) VA thu nang cap WebSocket (101 vs 400)
export async function kiemTraOpenVaUpgrade(baseUrl, { clientIp = '10.0.0.1' } = {}) {
  const headers = { 'x-client-ip': clientIp };
  const res = await httpRequest(baseUrl, '/socket.io/?EIO=4&amp;transport=polling', { headers });

  if (res.status === 0) {
    return {
      status: 0,
      error: res.error,
      open: null,
      wsUpgradeStatus: 0,
    };
  }

  let open = null;
  if (res.status === 200 &amp;&amp; res.body.startsWith('0{')) {
    try {
      open = JSON.parse(res.body.slice(1));
    } catch {
      open = null;
    }
  }

  const wsUpgradeStatus = res.status === 200 ? await probeWsUpgrade(baseUrl, headers) : res.status;
  return {
    status: res.status,
    error: null,
    open,
    wsUpgradeStatus,
  };
}

// Nhiem vu 5 — Lenh 2 (Bai 2.3 &amp; 2.4): Kiem sticky DUNG CACH — lay 1 sid roi gui N lenh POST mang cung sid do
export async function kiemTraSticky(baseUrl, probes = 6, { clientIp = '10.0.0.1' } = {}) {
  const headers = { 'x-client-ip': clientIp };
  const openRes = await httpRequest(baseUrl, '/socket.io/?EIO=4&amp;transport=polling', { headers });
  if (openRes.status !== 200 || !openRes.body.startsWith('0{')) {
    return { sidObtained: false, statuses: [openRes.status], sticky: false };
  }

  const { sid } = JSON.parse(openRes.body.slice(1));
  const statuses = [];
  for (let i = 0; i &lt; probes; i++) {
    const r = await httpRequest(baseUrl, &#96;/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{encodeURIComponent(sid)}&#96;, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'text/plain' },
      body: '6', // goi noop cua engine.io
    });
    statuses.push(r.status);
  }

  return {
    sidObtained: true,
    statuses,
    sticky: statuses.length === probes &amp;&amp; statuses.every((s) =&gt; s === 200),
  };
}

// Nhiem vu 5 — Lenh 3 (Bai 2.4): Kiem auth bang 3 luot HTTP (GET sid -&gt; POST 40{"token":...} -&gt; GET doc 44 hay 40)
export async function kiemTraAuth(baseUrl, token, { clientIp = '10.0.0.1' } = {}) {
  const headers = { 'x-client-ip': clientIp };
  const openRes = await httpRequest(baseUrl, '/socket.io/?EIO=4&amp;transport=polling', { headers });
  if (openRes.status !== 200 || !openRes.body.startsWith('0{')) {
    return { postBody: '', packet: '', accepted: false, rejected: false };
  }
  const { sid } = JSON.parse(openRes.body.slice(1));

  const connectPayload = token ? &#96;40&#36;{JSON.stringify({ token })}&#96; : '40';
  const postRes = await httpRequest(
    baseUrl,
    &#96;/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{encodeURIComponent(sid)}&#96;,
    {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'text/plain' },
      body: connectPayload,
    },
  );

  const pollRes = await httpRequest(
    baseUrl,
    &#96;/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{encodeURIComponent(sid)}&#96;,
    { headers },
  );

  const packet = pollRes.body.trim();
  return {
    postBody: postRes.body.trim(),
    packet,
    accepted: packet.startsWith('40{'),
    rejected: packet.startsWith('44{'),
  };
}</code></pre>
<p>Verified output of <code>node chay/io-lab-2/giai/kiem-thu.mjs all</code>:</p>
<div class="out">=== TASK 2: DO OVERHEAD BYTE TCP &amp; DO TRE RTT (POLLING VS WEBSOCKET) ===
…
KQ Task 2: PASS
=== TASK 3: PINGINTERVAL &amp; PINGTIMEOUT (PROXY IDLE 5S &amp; NGHEN 4G 1.5S) ===
…
KQ Task 3: PASS
=== TASK 4: STICKY SESSIONS &amp; WEBSOCKET UPGRADE TREN CUM 2 WORKER ===
…
KQ Task 4: PASS
=== TASK 5: 3 PHEP CHAN DOAN WIRE (OPEN+UPGRADE, STICKY, AUTH) ===
…
KQ Task 5: PASS
=== TASK 6: BINARY PAYLOAD, MAXHTTPBUFFERSIZE 100 KB &amp; HTTP UPLOAD ===
…
KQ Task 6: PASS
=== TONG KET NGHIEM THU: 5/5 nhiem vu PASS ===</div>
<p><strong>Why each design decision works:</strong></p>
<ul>
<li><strong>Separating <code>PROD_HEARTBEAT</code> (25 s / 60 s) and <code>LAB_HEARTBEAT</code> (2 s / 3 s):</strong> Production keeps 25 s well below nginx's 60 s and Cloudflare's 100 s idle cutoffs while giving mobile users 60 s to recover from brief 3G/4G tunnels; the scaled-down lab profile preserves the exact same inequality ratios (<code>2 s &lt; 5 s</code>, <code>3 s &gt; 1.5 s</code>) so tests finish in 6 seconds instead of 85 seconds.</li>
<li><strong>FNV-1a client-key hashing + raw TCP upgrade tunneling in <code>reverse-proxy.mjs</code>:</strong> Hashing a stable client identifier guarantees every polling request carrying a <code>sid</code> returns to the worker holding that session in RAM, while spreading different users across all workers. Forwarding <code>req.rawHeaders</code> verbatim on the <code>'upgrade'</code> event preserves <code>Upgrade</code>, <code>Connection</code>, and <code>Sec-WebSocket-Key</code> so HTTP <code>101</code> completes cleanly.</li>
<li><strong>Single-<code>sid</code> POST probe in <code>chan-doan.mjs</code>:</strong> Reusing one <code>sid</code> with Engine.IO noop packet <code>6</code> immediately exposes any non-sticky proxy (alternating <code>400/200</code>), avoiding the false-positive trap of fresh handshakes.</li>
<li><strong>Native <code>Buffer</code> + 100 KB cap + <code>POST /api/uploads</code>:</strong> Passing <code>Buffer</code> untouched lets Engine.IO emit a native WebSocket binary frame (<code>opcode 0x02</code>) without +33% base64 overhead. Capping <code>maxHttpBufferSize</code> at <code>100_000</code> bytes shuts down oversized frames at the transport layer before application handlers run, while large files stream safely over HTTP and send only an 86-byte JSON event over Socket.IO.</li>
</ul>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
<li><strong>Reproduce the <code>hash &#36;cookie_io</code> trap on 2 workers:</strong> Boot <code>worker-A</code> (<code>19194</code>) and <code>worker-B</code> (<code>19195</code>) with <code>{ cookie: true }</code> behind <code>taoReverseProxy({ listenPort: 19196, workers, mode: 'cookie-broken' })</code>. Run 10 sessions where each session sends a handshake GET (no cookie yet), saves the returned <code>Set-Cookie: io=...</code>, and sends 3 follow-up POSTs with that cookie and <code>sid</code>.<br><strong>Done when:</strong> Your script prints each session's 3 status codes and proves that roughly half the sessions receive <code>400 400 400</code> because the initial cookie-less handshake landed on a different worker than the cookie hash.</li>
<li><strong>Measure real heartbeat bandwidth for 50 concurrent WebSocket clients:</strong> Connect 50 clients (<code>transports: ['websocket']</code>) through <code>taoProxyDemByte</code> to a worker configured with <code>pingInterval: 1000, pingTimeout: 3000</code>, stay idle for 5 seconds, and measure total up/down TCP payload bytes (note: <code>taoProxyDemByte</code> counts TCP payload bytes only, excluding L3/L4 TCP/IP headers). Print the measured bytes per ping/pong pair and extrapolate to <code>N = 10,000</code> sockets at <code>pingInterval = 25 s</code> using <code>N × (ping + pong) / pingInterval</code> (for ~3 B ping + ~7 B pong, <code>10,000 × 10 B / 25 s = 4,000 B/s ≈ 4 KB/s</code> of TCP payload).<br><strong>Done when:</strong> Your script prints the measured bytes per ping/pong pair (~3 B ping + ~7 B pong at WebSocket frame level) and confirms that the extrapolated TCP payload bandwidth matches <code>N × (ping + pong) / pingInterval</code> (~4 KB/s for 10,000 sockets at 25 s).</li>
<li><strong>Add streaming SHA-256 verification and <code>413</code> test to <code>POST /api/uploads</code>:</strong> Update <code>POST /api/uploads</code> in <code>gateway.mjs</code> to hash incoming chunks incrementally with <code>crypto.createHash('sha256')</code> without buffering the whole file in RAM, return <code>{ fileId, size, sha256 }</code>, and write a test sending a 2.5 MB body.<br><strong>Done when:</strong> A 250 KB upload returns <code>HTTP 201</code> with the exact matching SHA-256 digest, and a 2.5 MB upload returns <code>HTTP 413 {"error":"payload too large"}</code> immediately without exhausting memory.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>During an OJT internship (such as at FPT Software) or when running your own VPS stack like cuongthai.com, transport bugs are the #1 surprise when moving a realtime app from <code>localhost</code> to staging/production. Localhost has 0 ms RTT, 1 worker, and no nginx/Cloudflare proxy — so polling overhead, idle timeouts, missing sticky sessions, and missing <code>Upgrade</code> headers stay completely invisible until deploy day.</p>
<ul>
<li><strong>Interview question 1:</strong> <em>"Why does Socket.IO start with HTTP long-polling and upgrade to WebSocket, and where is polling's real overhead?"</em><br><strong>Model answer:</strong> Starting with HTTP guarantees connectivity behind strict corporate firewalls and proxies that block WebSocket. At the Socket.IO payload layer both transports send identical bytes; polling's real cost is repeating ~500–1,000 bytes of HTTP headers/cookies per poll cycle (2.8×–19×+ on TCP depending on burstiness) and adding +1 full RTT between consecutive messages.</li>
<li><strong>Interview question 2:</strong> <em>"We scaled our Node.js Socket.IO backend to 2 instances with Redis adapter, yet half of our users get HTTP 400 <code>Session ID unknown</code>. Why?"</em><br><strong>Model answer:</strong> Redis adapter only broadcasts Socket.IO events (<code>io.to(room).emit</code>) across workers — it does NOT share Engine.IO polling session state stored in each worker's RAM. You still need sticky sessions (e.g., <code>ip_hash</code> or load-balancer sticky cookies) at the reverse proxy so every HTTP polling request carrying a <code>sid</code> hits the same worker.</li>
<li><strong>Interview question 3:</strong> <em>"Your WebSocket connections drop every 60 seconds with <code>transport close</code> and zero server errors. What do you check first?"</em><br><strong>Model answer:</strong> Immediately check every proxy's idle read timeout along the path (nginx defaults to <code>proxy_read_timeout 60s</code>, Cloudflare Free to 100 s) and compare it with <code>pingInterval</code> from <code>curl .../socket.io/?EIO=4&amp;transport=polling</code>. If <code>pingInterval</code> is longer than the proxy timeout, the proxy silently closes idle sockets; fix by setting <code>pingInterval</code> shorter (e.g., 25 s) and raising nginx <code>proxy_read_timeout</code> (e.g., 3600 s).</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">HTTP header overhead</span><span class="v">The cookies, User-Agent, and request/response headers repeated on every polling cycle — the true byte cost of polling.</span></div>
<div class="kv"><span class="k">Burstiness</span><span class="v">How clustered messages are in time; batched messages share one HTTP header (2.8×), while sparse chat pays per message (19.6×+).</span></div>
<div class="kv"><span class="k">pingInterval / pingTimeout</span><span class="v">Heartbeat interval (must be &lt; proxy idle timeout) and pong grace window; their sum is worst-case dead-client detection time.</span></div>
<div class="kv"><span class="k">Sticky session</span><span class="v">Reverse-proxy routing that pins all requests from one client to the same backend worker so Engine.IO polling finds its <code>sid</code> in RAM.</span></div>
<div class="kv"><span class="k">OPEN packet (<code>0{...}</code>)</span><span class="v">First Engine.IO handshake response exposing <code>sid</code>, <code>upgrades</code>, <code>pingInterval</code>, <code>pingTimeout</code>, and <code>maxPayload</code>.</span></div>
<div class="kv"><span class="k">Native binary frame (0x02)</span><span class="v">Raw WebSocket binary frame emitted by Socket.IO after a <code>451-…</code> placeholder — zero base64 +33% inflation.</span></div>
<div class="kv"><span class="k">maxHttpBufferSize</span><span class="v">Per-message byte ceiling enforced by Engine.IO (default 1 MB; tightened to 100 KB here) to prevent RAM DoS attacks.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Socket.IO emits identical payload bytes on polling and WebSocket (681 B for 20 messages); polling's true cost is repeated HTTP headers (2.8× bursty → 19.6× sparse) and +1 RTT on back-to-back messages.</li>
<li>Always keep <code>pingInterval &lt; proxy_read_timeout</code> (e.g., 25 s &lt; 60 s) to stop silent <code>transport close</code> drops, and size <code>pingTimeout</code> (e.g., 60 s on VN mobile) to absorb transient stalls without false disconnects.</li>
<li>Multi-worker Socket.IO requires BOTH sticky sessions at the proxy (for Engine.IO polling state) and proper <code>Upgrade</code>/<code>Connection</code> forwarding (HTTP <code>101</code>); Redis adapter never replaces sticky sessions.</li>
<li>Three <code>curl</code> commands (OPEN + Upgrade 101/400, single-<code>sid</code> POST sticky loop, and 3-step auth probe reading <code>44</code> vs <code>40</code>) let you diagnose staging/production from any SSH shell without a browser.</li>
<li>Emit raw <code>Buffer</code> thumbnails (native binary on WebSocket, auto base64 fallback on polling), tighten <code>maxHttpBufferSize</code> to 100 KB against RAM DoS, and route large uploads to HTTP (<code>POST /api/uploads</code>).</li>
<li>Go deeper in companion courses: <a href="/courses/nginx/learn?lessonSlug=nginx-3-5-websocket">Nginx 3.5 — WebSocket upgrades</a> · <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1 — Upstream &amp; hashing</a> · <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-1-nhan-file-multipart">Node.js 10.1 — Multipart uploads &amp; RAM</a> · <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-9-2-websocket">Networking 9.2 — WebSocket framing</a>.</li>
</ul>
<a class="link-card" href="https://socket.io/docs/v4/server-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Server API &amp; Options</span><span class="lc-sub">Official reference for pingInterval, pingTimeout, maxHttpBufferSize, cookie, and engine connection_error events.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Official Documentation</span><span class="lc-sub">Guides on Engine.IO transports, sticky sessions across multiple nodes, and binary event encoding.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN — The WebSockets API</span><span class="lc-sub">Reference for HTTP 101 Switching Protocols upgrade headers and binary WebSocket frames.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Lab thực hành · Transport và cú upgrade</span>
<h2>Gia cố transport, nhịp tim, sticky session và binary payload cho LabFlow Live Desk</h2>
<p class="lead">Trước tuần thi thực hành phòng lab, nhóm bạn mở rộng LabFlow Live Desk lên hai worker sau reverse proxy và cho sinh viên gửi kèm ảnh chụp màn hình máy hiện sóng (oscilloscope). Vừa đẩy lên staging được vài phút, kết nối cứ vài giây lại rớt im lặng, một nửa client polling văng lỗi HTTP 400 <code>Session ID unknown</code>, cú nâng cấp WebSocket trả <code>400</code> dù gói <code>OPEN</code> vẫn quảng cáo <code>websocket</code>, còn ảnh dung lượng lớn có nguy cơ làm cạn RAM server. Trong bài lab này, bạn tự tay đo byte TCP và RTT thật, tinh chỉnh nhịp tim, vá sticky session + WebSocket upgrade, chẩn đoán tầng dây bằng <code>curl</code> và khóa chặt payload nhị phân trên Node.js + Socket.IO 4.8.3.</p>

<h3>🎬 Bối cảnh</h3>
<p>Ở <a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab chương 1</a>, bạn đã gia cố xong vòng đời kết nối cho <strong>LabFlow Live Desk</strong> trên một tiến trình Node.js đơn lẻ. Sang Sprint 2, 400 sinh viên FPTU sẽ mở LabFlow Live Desk cùng lúc trong tuần thi thực hành phần cứng — vừa nhắn tin qua Wi-Fi trường/4G vừa gửi ảnh chụp lỗi máy hiện sóng. Một thành viên trong nhóm dựng thêm reverse proxy trước hai worker (<code>worker-A</code> và <code>worker-B</code>) và gắn thêm sự kiện gửi ảnh nhị phân. Ngay khi chạy thử trên staging, bốn sự cố tầng transport nổ ra liên tiếp:</p>
<ul>
<li><strong>Sự cố 1 (Nhịp tim đụng proxy timeout &amp; nghẽn 4G):</strong> Cấu hình production vẫn để mặc định <code>25000 / 20000</code> ms thay vì bộ chịu mạng di động VN <code>25000 / 60000</code> ms, còn cấu hình chạy lab đặt <code>pingInterval: 6000</code> ms sau proxy idle 5 giây (làm kết nối rớt im lặng <code>transport close</code> định kỳ) và <code>pingTimeout: 500</code> ms (làm sinh viên đang sống bị đá oan <code>ping timeout</code> chỉ vì khựng sóng 4G 1,5 giây).</li>
<li><strong>Sự cố 2 (Reverse proxy 2 worker hỏng kép):</strong> <code>reverse-proxy.mjs</code> chia request HTTP polling theo kiểu luân phiên (<em>round-robin</em>) giữa <code>worker-A</code> và <code>worker-B</code>, gây lỗi <code>400 Session ID unknown</code> (<code>xhr post error</code>), ĐỒNG THỜI từ chối mọi yêu cầu nâng cấp WebSocket bằng HTTP <code>400</code> (mô phỏng nginx quên cấu hình <code>proxy_set_header Upgrade</code> và <code>Connection</code>).</li>
<li><strong>Sự cố 3 (Bộ chẩn đoán báo xanh giả):</strong> <code>chan-doan.mjs</code> kiểm tra sticky bằng cách gọi 6 lần bắt tay <em>mới tinh</em> không mang <code>sid</code> — nên trả về 6 mã <code>200</code> ảo ngay cả khi round-robin đang hỏng bét — và chưa đọc gói <code>OPEN</code>, chưa thử nâng cấp <code>101</code>, chưa kiểm auth (<code>44</code> vs <code>40</code>).</li>
<li><strong>Sự cố 4 (Binary phình dung lượng &amp; lỗ hổng DDoS RAM):</strong> <code>gateway.mjs</code> tự tay đổi <code>Buffer</code> ảnh thu nhỏ thành chuỗi base64 (phình +33% ngay cả trên WebSocket!), mở trần <code>maxHttpBufferSize</code> lên tới <strong>20 MB</strong> (một kẻ xấu gửi một gói là chiếm 20 MB RAM server), và chưa có route HTTP <code>POST /api/uploads</code> cho tệp lớn.</li>
</ul>
<div class="note-ct">Cả bốn lỗi này đều khớp với ràng buộc vận hành thật của <strong>cuongthai.com</strong> (Cloudflare cắt sau ~100 s → nginx mặc định <code>proxy_read_timeout 60s</code> → Express + Socket.IO 4.8.3 trên VPS 6 GB RAM): bản production giữ <code>pingInterval: 25000</code> (&lt; 60 s) và <code>pingTimeout: 60000</code> (phát hiện chết tối đa 85 s để chịu 3G/4G VN), chuẩn bị sticky session trước khi chạy nhiều worker, chẩn đoán qua SSH bằng <code>curl</code>, và tách tệp ảnh/video lớn sang upload HTTP lên Cloudflare R2 thay vì nhồi qua Socket.IO.</div>
<p><strong>Liên tưởng đời thường để giữ trong đầu:</strong> Hãy hình dung <strong>long-polling</strong> (hỏi dài qua HTTP) giống như gửi bưu thiếp qua lại với bàn lễ tân — mỗi tấm bưu thiếp dù chỉ viết hai chữ vẫn phải nhét vào phong bì ghi đầy đủ địa chỉ, tem, mã thẻ (hơn 500 byte HTTP header và cookie). Nếu có hai lễ tân (<code>worker-A</code> và <code>worker-B</code>) không dùng chung sổ ghi chép, bạn đưa tấm bưu thiếp thứ hai cho nhầm người thì họ ngơ ngác trả về <code>400 Session ID unknown</code>. <strong>Sticky session</strong> (phiên dính) đảm bảo mọi bưu thiếp của bạn luôn tới đúng một lễ tân. <strong>WebSocket upgrade</strong> (nâng cấp sang WebSocket) giống như chuyển từ gửi bưu thiếp sang bấm bộ đàm nối thẳng (khung chỉ tốn 2–14 byte, gửi hai câu liên tiếp không mất thêm vòng chạy qua chạy lại). <strong>Heartbeat ping/pong</strong> (nhịp tim kiểm tra kết nối) là câu hỏi "còn nghe không?" được hỏi đều đặn trước khi tổng đài tự động (nginx/Cloudflare) cúp máy vì tưởng đường dây bỏ không. Còn <strong><code>maxHttpBufferSize</code></strong> là kích thước khe bỏ thư — không ai được nhét nguyên cái tủ lạnh (20 MB) vào khe thư làm kẹt cả văn phòng; hàng cồng kềnh đi cổng kho riêng (<code>POST /api/uploads</code>), còn trên bộ đàm chỉ báo ngắn gọn "Kiện #1 đã vào kho!".</p>
<p><strong>Bài nền Chương 2 được luyện:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-2-1-overhead">2.1 Overhead thật sự nằm ở đâu</a> · <a href="/courses/socket-io/learn?lessonSlug=io-2-2-ping">2.2 pingInterval và pingTimeout</a> · <a href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky">2.3 Sticky sessions</a> · <a href="/courses/socket-io/learn?lessonSlug=io-2-4-curl">2.4 Chẩn đoán transport bằng curl</a> · <a href="/courses/socket-io/learn?lessonSlug=io-2-5-binary">2.5 Binary payload và maxHttpBufferSize</a>. <strong>Thời lượng dự kiến:</strong> 75–100 phút.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Bắt 4 sự cố</span><span class="lz-d">Chạy bản khởi đầu và ghép từng triệu chứng với nguyên nhân gốc, tệp lỗi và bài học Chương 2.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Đo byte &amp; RTT</span><span class="lz-d">Chứng minh tầng Socket.IO bằng nhau (681 B), đo header TCP dồn cục vs thưa và đo trễ RTT 100 ms.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Chỉnh nhịp tim</span><span class="lz-d">Tự tính cặp nhịp tim prod và lab từ biên proxy idle (5 s) và nghẽn 4G (1,5 s), rồi kiểm chứng đủ 3 kịch bản.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Vá sticky &amp; upgrade</span><span class="lz-d">Thay round-robin bằng băm khoá client ổn định và chuyển tiếp đúng bắt tay WebSocket <code>101</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Chẩn đoán &amp; curl</span><span class="lz-d">Viết 3 phép dò tầng dây (OPEN+101, sticky 1 <code>sid</code>, auth 44/40) và chạy lệnh <code>curl</code> thật.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Binary &amp; chống DDoS</span><span class="lz-d">Gửi khung nhị phân gốc, hạ <code>maxHttpBufferSize</code> còn 100 KB, tách upload HTTP và qua 5/5 nghiệm thu.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Client (Node / curl)</span><span class="lz-v">Kết nối bằng HTTP polling → nâng cấp lên WebSocket (101), hoặc tải tệp 250 KB qua <code>POST /api/uploads</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Proxy đo đạc (<code>proxy-tap.mjs</code>)</span><span class="lz-v">Đếm byte TCP thật hai chiều, chèn trễ 50 ms/chiều (RTT 100 ms), ngắt idle 5 s và giả lập nghẽn 4G 1,5 s.</span></div>
<div class="lz-layer"><span class="lz-k">Reverse Proxy (<code>reverse-proxy.mjs</code>)</span><span class="lz-v">Mô phỏng nginx bằng thuần Node: băm IP client để ghim worker (sticky) và nối đường hầm WebSocket <code>Upgrade</code> (101).</span></div>
<div class="lz-layer"><span class="lz-k">2 Worker (<code>gateway.mjs</code>)</span><span class="lz-v"><code>worker-A</code> &amp; <code>worker-B</code> (Socket.IO 4.8.3): cổng auth, nhịp tim 25 s/60 s, trần 100 KB, Buffer gốc và route HTTP upload.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Sau khi hoàn thành bài lab này, bạn sẽ làm được:</p>
<ul>
<li>Chứng minh bằng số đo thật ở tầng <code>io.engine</code> và tầng TCP vì sao polling và WebSocket tốn byte Socket.IO y hệt nhau, còn cái giá thật nằm ở HTTP header lặp lại (phụ thuộc độ dồn cục) và độ trễ RTT khi gửi tin nối tiếp.</li>
<li>Chọn đúng cặp <code>pingInterval</code> / <code>pingTimeout</code> theo idle timeout của reverse proxy và độ chập chờn mạng 4G, đồng thời tính chính xác thời gian phát hiện kết nối chết xấu nhất (<code>pingInterval + pingTimeout</code>).</li>
<li>Tái hiện lỗi HTTP <code>400 Session ID unknown</code> sau proxy round-robin 2 worker, tự tay vá sticky session + chuyển tiếp WebSocket <code>101</code>, và giải thích rõ vì sao Redis adapter (Chương 5) không thay thế được sticky.</li>
<li>Chẩn đoán một server Socket.IO production không có trình duyệt từ terminal bằng ba lệnh <code>curl</code> (OPEN + Upgrade 101/400, vòng lặp POST cùng 1 <code>sid</code>, và 3 bước thử auth đọc gói <code>44</code> vs <code>40</code>).</li>
<li>Truyền <code>Buffer</code> bằng khung nhị phân gốc của WebSocket không bị phình base64, hạ <code>maxHttpBufferSize</code> xuống 100 KB chống DDoS RAM, và tách tải tệp lớn sang route HTTP riêng.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (cả bài lab):</strong></p>
<ul>
<li>Nhiệm vụ 1 tái hiện đủ cả 4 sự cố trên mã khởi đầu chưa sửa trong <code>chay/io-lab-2/khoi-dau/</code> và bạn giải thích đúng bảng nguyên nhân 4 dòng.</li>
<li>Chạy <code>node chay/io-lab-2/khoi-dau/kiem-thu.mjs all</code> in ra <code>=== TONG KET NGHIEM THU: 5/5 nhiem vu PASS ===</code> và thoát với mã <code>0</code> trong dưới 20 giây.</li>
<li>Chạy <code>node chay/io-lab-2/khoi-dau/chay-curl.mjs</code> thấy đủ <code>pingInterval:25000</code>, <code>pingTimeout:60000</code>, <code>maxPayload:100000</code>, WS Upgrade <code>101</code> vs <code>400</code>, sticky <code>200 200 200 200 200 200</code> vs round-robin <code>400 200 …</code>, và auth <code>44</code> vs <code>40</code>.</li>
<li>Mọi cổng nằm gọn trong dải <code>19150–19199</code> và không còn tiến trình nào treo nền sau khi kết thúc.</li>
</ul>
</div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu:</strong> Node.js 22+ và <code>curl</code> (có sẵn trên macOS, Linux và Windows 10/11). Không cần Docker, không cần mở trình duyệt — mọi thứ chạy cục bộ trên <code>127.0.0.1</code> trong dải cổng <code>19171–19199</code>. Mọi output mong đợi bên dưới được đo trên máy soạn (macOS arm64, Node 26.8.1, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3) — con số mili giây trên máy bạn sẽ chênh nhẹ, còn số byte, mã HTTP và kết quả PASS/FAIL là cố định.</p>

<p><strong>Bước 1 — Dựng thư mục làm việc:</strong> Chạy các lệnh bên dưới, rồi chạy tiếp khối 📦 ngay sau đó — khối này ghi đủ bảy tệp vào <code>chay/io-lab-2/khoi-dau/</code> (bạn chỉ sửa 3 tệp <code>gateway.mjs</code>, <code>reverse-proxy.mjs</code>, <code>chan-doan.mjs</code>; tuyệt đối không sửa 4 tệp khung chạy chỉ đọc):</p>
<pre><code class="language-bash">node -v &amp;&amp; curl --version | head -n 1
mkdir -p lab-io-2/chay/io-lab-2/khoi-dau
cd lab-io-2
npm init -y &amp;&amp; npm i socket.io@4.8.3 socket.io-client@4.8.3

# Cay thu muc khoi dau (chay moi lenh tu thu muc goc lab-io-2/):
# lab-io-2/
# ├── package.json
# ├── node_modules/
# └── chay/io-lab-2/khoi-dau/
#     ├── proxy-tap.mjs      (cong cu do byte/RTT/idle/nghen — KHONG sua)
#     ├── chay-curl.mjs      (script goi 3 lenh curl that — KHONG sua)
#     ├── giu-song.mjs       (script giu song 2 worker + proxy de go curl tay — KHONG sua)
#     ├── kiem-thu.mjs       (bo chay chan doan &amp; nghiem thu — KHONG sua)
#     ├── gateway.mjs        (worker co loi + TODO — BAN SUA TEP NAY)
#     ├── reverse-proxy.mjs  (proxy 2 worker co loi + TODO — BAN SUA TEP NAY)
#     └── chan-doan.mjs      (cong cu do wire co loi + TODO — BAN SUA TEP NAY)</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) ngay bên trong thư mục <code>lab-io-2/</code> vừa tạo ở trên. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu io-lab-2 (7 tệp khởi đầu)
# Chạy bên trong thư mục lab-io-2/ vừa tạo ở trên
mkdir -p chay/io-lab-2/khoi-dau

cat &gt; chay/io-lab-2/khoi-dau/chan-doan.mjs &lt;&lt;'EOF'
// MA KHOI DAU (CO LOI) — Cong cu do overhead tang Socket.IO va 3 phep chan doan wire
// Ban can sua cac cho danh dau TODO trong tep nay
import http from 'node:http';
import net from 'node:net';
import { Server } from 'socket.io';
import { io as createClient } from 'socket.io-client';

function httpRequest(baseUrl, path, { method = 'GET', headers = {}, body = null, timeoutMs = 2500 } = {}) {
  return new Promise((resolve) =&gt; {
    const u = new URL(path, baseUrl);
    const req = http.request(
      {
        hostname: u.hostname,
        port: Number(u.port),
        path: u.pathname + u.search,
        method,
        headers,
        timeout: timeoutMs,
      },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
            error: null,
          });
        });
      },
    );
    req.on('timeout', () =&gt; req.destroy(new Error('timeout')));
    req.on('error', (err) =&gt; {
      resolve({ status: 0, headers: {}, body: '', error: err.code || err.message });
    });
    if (body !== null) req.write(body);
    req.end();
  });
}

// TODO (Nhiem vu 2): Do tong byte server viet ra o tang io.engine (boc raw.write) cho 20 tin { i, t: 'hello world' }
export async function doTangSocketIO(transport, _port, _count = 20) {
  return { transport, bytesFromServer: 0, msgsReceived: 0 };
}

// TODO (Nhiem vu 5 - Lenh 1): Doc goi OPEN (0{...}) VA thu bat tay nang cap WebSocket (101 vs 400)
export async function kiemTraOpenVaUpgrade(baseUrl, { clientIp = '10.0.0.1' } = {}) {
  const res = await httpRequest(baseUrl, '/socket.io/?EIO=4&amp;transport=polling', {
    headers: { 'x-client-ip': clientIp },
  });
  return { status: res.status, error: res.error, open: null, wsUpgradeStatus: 0 };
}

// TODO (Nhiem vu 5 - Lenh 2): LOI KINH DIEN — dang goi 6 lan bat tay MOI (khong mang sid)
// nen ke ca round-robin hong van tra toan 200! Hay lay 1 sid duy nhat roi gui N lenh POST -d 6 mang sid do.
export async function kiemTraSticky(baseUrl, probes = 6, { clientIp = '10.0.0.1' } = {}) {
  const statuses = [];
  for (let i = 0; i &lt; probes; i++) {
    const r = await httpRequest(baseUrl, '/socket.io/?EIO=4&amp;transport=polling', {
      headers: { 'x-client-ip': clientIp },
    });
    statuses.push(r.status);
  }
  return { sidObtained: false, statuses, sticky: statuses.every((s) =&gt; s === 200) };
}

// TODO (Nhiem vu 5 - Lenh 3): Thuc hien 3 buoc GET sid -&gt; POST 40{"token":...} -&gt; GET doc goi 44 hoac 40
export async function kiemTraAuth(_baseUrl, _token) {
  return { postBody: '', packet: '', accepted: false, rejected: false };
}
EOF

cat &gt; chay/io-lab-2/khoi-dau/chay-curl.mjs &lt;&lt;'EOF'
// Chay 3 lenh curl THAT len 2 worker + reverse proxy (Bai 2.4) roi tu dong moi server
// Cach dung: node chay/io-lab-2/khoi-dau/chay-curl.mjs
import { execFile } from 'node:child_process';
import { taoWorker } from './gateway.mjs';
import { taoReverseProxy } from './reverse-proxy.mjs';

const hardExit = setTimeout(() =&gt; {
  console.error('TIMEOUT: vuot qua 20s');
  process.exit(1);
}, 20000);
hardExit.unref();

function runCurl(args) {
  return new Promise((resolve) =&gt; {
    execFile(
      'curl',
      ['--noproxy', '127.0.0.1,localhost', ...args],
      { encoding: 'utf8', timeout: 5000 },
      (err, stdout) =&gt; {
        if (!err) {
          resolve({ code: 0, out: String(stdout ?? '').trim() });
        } else {
          resolve({ code: typeof err.code === 'number' ? err.code : 1, out: String(stdout ?? '').trim() });
        }
      },
    );
  });
}

const wA = await taoWorker({ name: 'worker-A', port: 19194, profile: 'prod' });
const wB = await taoWorker({ name: 'worker-B', port: 19195, profile: 'prod' });
const workers = [
  { name: 'worker-A', port: 19194 },
  { name: 'worker-B', port: 19195 },
];

const proxyOk = await taoReverseProxy({ listenPort: 19196, workers, mode: 'default' });
const proxyNoUpg = await taoReverseProxy({ listenPort: 19197, workers, mode: 'no-upgrade' });
const proxyBadRoute = await taoReverseProxy({ listenPort: 19198, workers, mode: 'bad-route' });
const proxyRR = await taoReverseProxy({ listenPort: 19193, workers, mode: 'round-robin' });

try {
  console.log('=== LENH 1 (curl) — DOC ENGINE.IO OPEN, KIEM 404/000 &amp; THU NANG CAP WS ===');
  const openRaw = (await runCurl(['-s', 'http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling'])).out;
  const openMasked = openRaw.replace(/"sid":"[^"]+"/, '"sid":"&lt;sid-ngau-nhien&gt;"');
  console.log(&#96;OPEN (19196 chuan)  : &#36;{openMasked}&#96;);

  const code404 = (
    await runCurl([
      '-s',
      '-o',
      '/dev/null',
      '-w',
      '%{http_code}',
      'http://127.0.0.1:19198/socket.io/?EIO=4&amp;transport=polling',
    ])
  ).out;
  console.log(&#96;Sai route (19198)   : HTTP &#36;{code404}&#96;);

  const dead = await runCurl([
    '-s',
    '-m',
    '2',
    '-o',
    '/dev/null',
    '-w',
    '%{http_code}',
    'http://127.0.0.1:19199/socket.io/?EIO=4&amp;transport=polling',
  ]);
  console.log(&#96;Cong chet (19199)   : HTTP &#36;{dead.out} (curl exit=&#36;{dead.code})&#96;);

  const openNoUpg = (await runCurl(['-s', 'http://127.0.0.1:19197/socket.io/?EIO=4&amp;transport=polling'])).out;
  const upgList = openNoUpg.match(/"upgrades":&#92;[[^&#92;]]*&#92;]/)?.[0] ?? '';
  console.log(&#96;Thieu Upgrade (OPEN): &#36;{upgList}  (OPEN van quang cao websocket!)&#96;);

  for (const [label, port] of [
    ['19196 chuan     ', 19196],
    ['19197 thieu Upg ', 19197],
  ]) {
    const st = (
      await runCurl([
        '-s',
        '-o',
        '/dev/null',
        '-m',
        '1',
        '-w',
        '%{http_code}',
        '-H',
        'Connection: Upgrade',
        '-H',
        'Upgrade: websocket',
        '-H',
        'Sec-WebSocket-Version: 13',
        '-H',
        'Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==',
        &#96;http://127.0.0.1:&#36;{port}/socket.io/?EIO=4&amp;transport=websocket&#96;,
      ])
    ).out;
    console.log(&#96;Thu WS Upgrade &#36;{label} =&gt; HTTP &#36;{st}&#96;);
  }

  console.log('');
  console.log('=== LENH 2 (curl) — KIEM STICKY: LAY 1 SID ROI GUI 6 POST (NOOP "6") ===');
  for (const [label, port] of [
    ['19193 round-robin', 19193],
    ['19196 sticky     ', 19196],
  ]) {
    const body = (await runCurl(['-s', &#96;http://127.0.0.1:&#36;{port}/socket.io/?EIO=4&amp;transport=polling&#96;])).out;
    const sid = JSON.parse(body.slice(1)).sid;
    const codes = [];
    for (let i = 0; i &lt; 6; i++) {
      const c = (
        await runCurl([
          '-s',
          '-X',
          'POST',
          '-d',
          '6',
          '-o',
          '/dev/null',
          '-w',
          '%{http_code}',
          &#96;http://127.0.0.1:&#36;{port}/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{sid}&#96;,
        ])
      ).out;
      codes.push(c);
    }
    console.log(&#96;&#36;{label} =&gt; &#36;{codes.join(' ')}&#96;);
  }

  console.log('');
  console.log('=== LENH 3 (curl) — KIEM AUTH KHONG CAN TRINH DUYET (44 vs 40) ===');
  for (const [label, token] of [
    ['Token sai (tok-gia)', 'tok-gia'],
    ['Token dung (tok-an)', 'tok-an'],
  ]) {
    const body = (await runCurl(['-s', 'http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling'])).out;
    const sid = JSON.parse(body.slice(1)).sid;
    const postRes = (
      await runCurl([
        '-s',
        '-X',
        'POST',
        '-H',
        'Content-Type: text/plain',
        '--data-binary',
        &#96;40&#36;{JSON.stringify({ token })}&#96;,
        &#96;http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{sid}&#96;,
      ])
    ).out;
    const pollRaw = (
      await runCurl(['-s', &#96;http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{sid}&#96;])
    ).out;
    const pollMasked = pollRaw.replace(/"sid":"[^"]+"/, '"sid":"&lt;sid-socketio&gt;"');
    console.log(&#96;&#36;{label} =&gt; POST="&#36;{postRes}" | GET tiep="&#36;{pollMasked}"&#96;);
  }
} finally {
  await Promise.all([
    proxyOk.close(),
    proxyNoUpg.close(),
    proxyBadRoute.close(),
    proxyRR.close(),
    wA.close(),
    wB.close(),
  ]);
}
EOF

cat &gt; chay/io-lab-2/khoi-dau/gateway.mjs &lt;&lt;'EOF'
// MA KHOI DAU (CO LOI) — Worker gateway cho LabFlow Live Desk (Chuong 2)
// Ban can sua cac cho danh dau TODO trong tep nay
import http from 'node:http';
import { Server } from 'socket.io';

// TODO (Nhiem vu 3): Tu tinh lai PROD_HEARTBEAT (nginx idle 60s, Cloudflare 100s, chiu 3G/4G VN, khop Bai 2.2)
// va LAB_HEARTBEAT (proxy idle 5000ms, nghen 4G 1500ms, tong phat hien chet &lt;= 5000ms)
export const PROD_HEARTBEAT = { pingInterval: 25000, pingTimeout: 20000 };
export const LAB_HEARTBEAT = { pingInterval: 6000, pingTimeout: 500 };

// TODO (Nhiem vu 6): Ha MAX_SOCKET_BYTES xuong 100_000 (100 KB) de chong DDoS RAM bang payload lon
export const MAX_SOCKET_BYTES = 20 * 1024 * 1024;

const TOKENS = {
  'tok-an': { userId: 101, name: 'An', role: 'student' },
  'tok-binh': { userId: 202, name: 'Binh', role: 'ta' },
};

export async function taoWorker({
  name = 'worker-A',
  port,
  profile = 'lab',
  pingInterval,
  pingTimeout,
  maxHttpBufferSize = MAX_SOCKET_BYTES,
  requireAuth = true,
  cookie = false,
  onEvent = () =&gt; {},
}) {
  const hb = profile === 'prod' ? PROD_HEARTBEAT : LAB_HEARTBEAT;
  const finalPingInterval = pingInterval ?? hb.pingInterval;
  const finalPingTimeout = pingTimeout ?? hb.pingTimeout;

  const uploads = new Map();

  const httpServer = http.createServer((req, res) =&gt; {
    if (req.method === 'GET' &amp;&amp; req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, worker: name }));
      return;
    }

    // TODO (Nhiem vu 6): Khai bao let nextUploadId = 1 (o cap taoWorker) va them route POST /api/uploads
    // nhan nhi phan (gioi han 2 MB, vuot -&gt; HTTP 413), tao fileId dang &#96;up-&#36;{nextUploadId++}&#96;,
    // luu metadata vao Map uploads va tra HTTP 201 { fileId, size, worker }
    if (!req.url?.startsWith('/socket.io/')) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'not found' }));
    }
  });

  const io = new Server(httpServer, {
    pingInterval: finalPingInterval,
    pingTimeout: finalPingTimeout,
    maxHttpBufferSize,
    cookie,
  });

  io.engine.on('connection_error', (err) =&gt; {
    onEvent({ type: 'engine_error', worker: name, code: err.code, message: err.message });
  });

  if (requireAuth) {
    io.use((socket, next) =&gt; {
      const token = socket.handshake.auth?.token;
      const user = typeof token === 'string' ? TOKENS[token] : null;
      if (!user) {
        return next(new Error('unauthorized'));
      }
      socket.data.user = user;
      next();
    });
  }

  let thumbHandlerRuns = 0;

  io.on('connection', (socket) =&gt; {
    const user = socket.data.user ?? { userId: 0, name: 'Guest' };
    onEvent({
      type: 'connect',
      worker: name,
      user: user.name,
      transport: socket.conn.transport.name,
    });

    socket.on('ping:worker', (payload, ack) =&gt; {
      ack?.({ worker: name, seq: payload?.seq ?? 0, transport: socket.conn.transport.name });
    });

    // TODO (Nhiem vu 6): Dang chuyen Buffer thanh chuoi base64 (lang phi +33% ngay ca tren WebSocket!)
    // Hay phat thang Buffer nguyen ban de Socket.IO gui native binary frame (opcode 0x02)
    socket.on('thumb:send', (buf) =&gt; {
      thumbHandlerRuns++;
      const asBase64 = Buffer.isBuffer(buf) ? buf.toString('base64') : String(buf);
      socket.emit('thumb:recv', asBase64);
    });

    // TODO (Nhiem vu 6): Nhan ({ fileId, filename }, ack), tra uploads.get(fileId),
    // tao meta = { fileId, filename, size: saved.size, worker: name }, phat 'file:notified' + ack({ ok: true, meta })
    socket.on('file:notify', (_payload, ack) =&gt; {
      ack?.({ error: 'not implemented' });
    });

    socket.on('disconnect', (reason) =&gt; {
      onEvent({ type: 'disconnect', worker: name, user: user.name, reason });
    });
  });

  await new Promise((resolve, reject) =&gt; {
    httpServer.on('error', reject);
    httpServer.listen(port, '127.0.0.1', resolve);
  });

  return {
    name,
    port,
    io,
    httpServer,
    getThumbHandlerRuns: () =&gt; thumbHandlerRuns,
    getUploadsCount: () =&gt; uploads.size,
    async close() {
      await new Promise((r) =&gt; io.close(r));
    },
  };
}
EOF

cat &gt; chay/io-lab-2/khoi-dau/giu-song.mjs &lt;&lt;'EOF'
// Giu song 2 worker + 4 cong reverse proxy (19193, 19196, 19197, 19198) de tu tay go lenh curl (Bai 2.4)
// Cach dung: node chay/io-lab-2/khoi-dau/giu-song.mjs   (bam Ctrl+C de dung sach)
import { taoWorker } from './gateway.mjs';
import { taoReverseProxy } from './reverse-proxy.mjs';

const wA = await taoWorker({ name: 'worker-A', port: 19194, profile: 'prod' });
const wB = await taoWorker({ name: 'worker-B', port: 19195, profile: 'prod' });
const workers = [
  { name: 'worker-A', port: 19194 },
  { name: 'worker-B', port: 19195 },
];

const proxyOk = await taoReverseProxy({ listenPort: 19196, workers, mode: 'default' });
const proxyNoUpg = await taoReverseProxy({ listenPort: 19197, workers, mode: 'no-upgrade' });
const proxyBadRoute = await taoReverseProxy({ listenPort: 19198, workers, mode: 'bad-route' });
const proxyRR = await taoReverseProxy({ listenPort: 19193, workers, mode: 'round-robin' });

console.log('=== DANG CHAY CUM 2 WORKER + REVERSE PROXY DE THU CURL THU CONG ===');
console.log('  19196 : proxy chuan (default — sticky + WS upgrade sau khi lam xong Nhiem vu 4)');
console.log('  19197 : proxy thieu Upgrade header (HTTP 400 khi thu WS Upgrade)');
console.log('  19198 : proxy sai route /socket.io/ (HTTP 404)');
console.log('  19193 : proxy round-robin khong sticky (xen ke 400/200)');
console.log('  19199 : cong dong (khong lang nghe -&gt; HTTP 000 / curl exit=7)');
console.log('Mo terminal thu 2 de go cac lenh curl. Bam Ctrl+C o day de dung sach.');

let closing = false;
async function shutdown() {
  if (closing) return;
  closing = true;
  console.log('&#92;nDang dong proxy va 2 worker...');
  await Promise.all([
    proxyOk.close(),
    proxyNoUpg.close(),
    proxyBadRoute.close(),
    proxyRR.close(),
    wA.close(),
    wB.close(),
  ]);
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
EOF

cat &gt; chay/io-lab-2/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// Bo chay kiem thu &amp; chan doan cho Lab chuong 2 — LabFlow Live Desk (Transport &amp; Upgrade)
// Cach dung: node kiem-thu.mjs &lt;1|2|3|4|5|6|all&gt; [--ping]
import http from 'node:http';
import { Server } from 'socket.io';
import { io as createClient } from 'socket.io-client';
import { taoProxyDemByte, taoProxyIdleVaNghen } from './proxy-tap.mjs';
import { taoWorker, PROD_HEARTBEAT, LAB_HEARTBEAT, MAX_SOCKET_BYTES } from './gateway.mjs';
import { taoReverseProxy } from './reverse-proxy.mjs';
import { doTangSocketIO, kiemTraOpenVaUpgrade, kiemTraSticky, kiemTraAuth } from './chan-doan.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const hardExit = setTimeout(() =&gt; {
  console.error('TIMEOUT: kiem-thu vuot qua 28s');
  process.exit(1);
}, 28000);
hardExit.unref();

const BROWSER_HEADERS = {
  cookie: 'backend_token=' + 'x'.repeat(190) + '; theme=dark',
  'user-agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
};

function httpUpload(baseUrl, buf) {
  return new Promise((resolve) =&gt; {
    const u = new URL('/api/uploads', baseUrl);
    const req = http.request(
      {
        hostname: u.hostname,
        port: Number(u.port),
        path: u.pathname,
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': buf.length },
      },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try {
            json = JSON.parse(text);
          } catch {}
          resolve({ status: res.statusCode ?? 0, json, text });
        });
      },
    );
    req.on('error', (err) =&gt; resolve({ status: 0, json: null, text: err.message }));
    req.write(buf);
    req.end();
  });
}

// ============================================================================
// TASK 1: CHAN DOAN 4 SU CO TREN BAN KHOI DAU
// ============================================================================
async function task1() {
  console.log('=== TASK 1: CHAN DOAN 4 SU CO TRANSPORT TREN BAN KHOI DAU ===');

  // Su co 1: Heartbeat vs proxy idle 5s &amp; nghen 4G 1.5s
  const wHb = await taoWorker({ name: 'hb-diag', port: 19171, profile: 'lab' });
  const idleProxy = await taoProxyIdleVaNghen(19171, 19172, { idleTimeoutMs: 2500 });
  const cIdle = createClient('http://127.0.0.1:19172', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  let idleReason = 'still-open';
  cIdle.on('disconnect', (r) =&gt; {
    idleReason = r;
  });
  await new Promise((r) =&gt; cIdle.once('connect', r));
  await sleep(3100);
  cIdle.close();
  await idleProxy.close();
  await wHb.close();
  console.log(
    &#96;[Su co 1 - Heartbeat] PROD=&#36;{PROD_HEARTBEAT.pingInterval}/&#36;{PROD_HEARTBEAT.pingTimeout}ms | LAB=&#36;{LAB_HEARTBEAT.pingInterval}/&#36;{LAB_HEARTBEAT.pingTimeout}ms | sau proxy idle 2.5s =&gt; client="&#36;{idleReason}"&#96;,
  );

  // Su co 2: Reverse proxy 2 worker (sticky &amp; WS upgrade)
  const engErrors = [];
  const wA = await taoWorker({
    name: 'worker-A',
    port: 19173,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'engine_error') engErrors.push(e);
    },
  });
  const wB = await taoWorker({
    name: 'worker-B',
    port: 19174,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'engine_error') engErrors.push(e);
    },
  });
  const proxy = await taoReverseProxy({
    listenPort: 19175,
    workers: [
      { name: 'worker-A', port: 19173 },
      { name: 'worker-B', port: 19174 },
    ],
  });

  const cPoll = createClient('http://127.0.0.1:19175', {
    transports: ['polling', 'websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
    extraHeaders: { 'x-client-ip': '10.0.0.1' },
  });
  const pollRes = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve({ ok: false, err: 'timeout' }), 2000);
    t.unref();
    cPoll.once('connect', () =&gt; {
      clearTimeout(t);
      resolve({ ok: true, transport: cPoll.io.engine.transport.name });
    });
    cPoll.once('connect_error', (err) =&gt; {
      clearTimeout(t);
      resolve({ ok: false, err: err.message });
    });
  });
  const stickyReport = await kiemTraSticky('http://127.0.0.1:19175', 6);
  const openReport = await kiemTraOpenVaUpgrade('http://127.0.0.1:19175');
  cPoll.close();

  // Su co 4: Binary payload &amp; maxHttpBufferSize + POST /api/uploads
  const upRes = await httpUpload('http://127.0.0.1:19173', Buffer.alloc(1024, 7));
  const cBin = createClient('http://127.0.0.1:19173', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  await new Promise((r) =&gt; cBin.once('connect', r));
  const recvType = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve('timeout'), 1500);
    t.unref();
    cBin.once('thumb:recv', (data) =&gt; {
      clearTimeout(t);
      resolve(Buffer.isBuffer(data) ? &#96;Buffer(&#36;{data.length}B)&#96; : &#96;&#36;{typeof data}(&#36;{String(data).length} chars)&#96;);
    });
    cBin.emit('thumb:send', Buffer.alloc(1024, 42));
  });
  cBin.close();

  await proxy.close();
  await wA.close();
  await wB.close();

  console.log(
    &#96;[Su co 2 - Proxy 2W ] connect=&#36;{pollRes.ok ? 'OK' : &#96;FAIL("&#36;{pollRes.err}")&#96;} | engineErrors=&#36;{engErrors.length} (&#36;{engErrors[0]?.message ?? 'none'}) | wsUpgradeHTTP=&#36;{openReport.wsUpgradeStatus}&#96;,
  );
  console.log(
    &#96;[Su co 3 - Chan doan] kiemTraSticky statuses=[&#36;{stickyReport.statuses.join(',')}] sticky=&#36;{stickyReport.sticky} | openParsed=&#36;{Boolean(openReport.open)}&#96;,
  );
  console.log(
    &#96;[Su co 4 - Binary   ] maxHttpBufferSize=&#36;{MAX_SOCKET_BYTES} B | thumb:recv=&#36;{recvType} | POST /api/uploads HTTP=&#36;{upRes.status}&#96;,
  );
  return true;
}

// Tai hien truc tiep Su co 1 (--ping): rớt im lang "transport close" do pingInterval &gt; proxy idle
// tren ca WebSocket lan Polling, va ngat nham "ping timeout" do nghen 4G 1.5s &gt; pingTimeout
async function task1Ping() {
  console.log(
    &#96;=== TASK 1 (--ping): TAI HIEN SU CO NHIP TIM (LAB=&#36;{LAB_HEARTBEAT.pingInterval}/&#36;{LAB_HEARTBEAT.pingTimeout}ms) ===&#96;,
  );

  async function runIdleProbe(transport, srvPort, proxyPort) {
    let srvReason = 'still-open';
    const w = await taoWorker({
      name: &#96;idle-&#36;{transport}&#96;,
      port: srvPort,
      profile: 'lab',
      onEvent: (e) =&gt; {
        if (e.type === 'disconnect' &amp;&amp; srvReason === 'still-open') srvReason = e.reason;
      },
    });
    const p = await taoProxyIdleVaNghen(srvPort, proxyPort, { idleTimeoutMs: 2500 });
    const c = createClient(&#96;http://127.0.0.1:&#36;{proxyPort}&#96;, {
      transports: [transport],
      auth: { token: 'tok-an' },
      reconnection: false,
    });
    let cliReason = 'still-open';
    let elapsedMs = 0;
    let tConnect = 0;
    let doneResolve;
    const done = new Promise((r) =&gt; (doneResolve = r));
    c.on('disconnect', (r) =&gt; {
      if (cliReason === 'still-open') {
        cliReason = r;
        elapsedMs = Date.now() - tConnect;
        doneResolve();
      }
    });
    await new Promise((r) =&gt; c.once('connect', r));
    tConnect = Date.now();
    await Promise.race([done, sleep(3200)]);
    await sleep(100);
    const idleKills = p.getIdleKills();
    const finalCli = cliReason;
    const finalSrv = srvReason;
    c.close();
    await p.close();
    await w.close();
    return { transport, cliReason: finalCli, srvReason: finalSrv, idleKills, elapsedSec: (elapsedMs / 1000).toFixed(1) };
  }

  const [wsIdle, pollIdle, stallRes] = await Promise.all([
    runIdleProbe('websocket', 19171, 19172),
    runIdleProbe('polling', 19173, 19174),
    (async () =&gt; {
      let srvReason = 'still-open';
      const w = await taoWorker({
        name: 'stall-diag',
        port: 19175,
        profile: 'lab',
        pingInterval: 1000,
        pingTimeout: LAB_HEARTBEAT.pingTimeout,
        onEvent: (e) =&gt; {
          if (e.type === 'disconnect' &amp;&amp; srvReason === 'still-open') srvReason = e.reason;
        },
      });
      const p = await taoProxyIdleVaNghen(19175, 19176, { idleTimeoutMs: 0 });
      const c = createClient('http://127.0.0.1:19176', {
        transports: ['websocket'],
        auth: { token: 'tok-an' },
        reconnection: false,
      });
      let cliReason = 'still-open';
      c.on('disconnect', (r) =&gt; {
        if (cliReason === 'still-open') cliReason = r;
      });
      await new Promise((r) =&gt; c.once('connect', r));
      await sleep(300);
      await p.stallFor(1500);
      await sleep(600);
      const finalCli = cliReason;
      const finalSrv = srvReason;
      c.close();
      await p.close();
      await w.close();
      return { cliReason: finalCli, srvReason: finalSrv };
    })(),
  ]);

  console.log(
    &#96;[Idle 2.5s / WebSocket] idleKills=&#36;{wsIdle.idleKills} | client="&#36;{wsIdle.cliReason}" | server="&#36;{wsIdle.srvReason}"&#36;{wsIdle.cliReason !== 'still-open' ? &#96; (sau ~&#36;{wsIdle.elapsedSec}s)&#96; : ''}&#96;,
  );
  console.log(
    &#96;[Idle 2.5s / Polling  ] idleKills=&#36;{pollIdle.idleKills} | client="&#36;{pollIdle.cliReason}" | server="&#36;{pollIdle.srvReason}"&#36;{pollIdle.cliReason !== 'still-open' ? &#96; (sau ~&#36;{pollIdle.elapsedSec}s)&#96; : ''}&#96;,
  );
  console.log(
    &#96;[Nghen 4G 1.5s / WS   ] pingTimeout=&#36;{LAB_HEARTBEAT.pingTimeout}ms =&gt; client="&#36;{stallRes.cliReason}" | server="&#36;{stallRes.srvReason}"&#96;,
  );
  return true;
}

// ============================================================================
// TASK 2: DO THAT OVERHEAD BYTE TCP &amp; DO TRE RTT (BAI 2.1)
// ============================================================================
async function doTrenDay(transport, kieu, srvPort, proxyPort) {
  const srv = http.createServer();
  const io = new Server(srv);
  let sock;
  io.on('connection', (s) =&gt; {
    sock = s;
  });
  await new Promise((r) =&gt; srv.listen(srvPort, '127.0.0.1', r));
  const proxy = await taoProxyDemByte(srvPort, proxyPort);

  const client = createClient(&#96;http://127.0.0.1:&#36;{proxyPort}&#96;, {
    transports: [transport],
    extraHeaders: BROWSER_HEADERS,
    reconnection: false,
  });
  let got = 0;
  client.on('m', () =&gt; got++);
  await new Promise((r) =&gt; client.once('connect', r));
  await sleep(150);

  proxy.startCounting();
  if (kieu === 'don-cuc') {
    for (let i = 0; i &lt; 20; i++) sock.emit('m', { i, t: 'hello world' });
    await sleep(250);
  } else {
    for (let i = 0; i &lt; 20; i++) {
      sock.emit('m', { i, t: 'hello world' });
      await sleep(90);
    }
    await sleep(150);
  }
  proxy.stopCounting();
  const stats = proxy.getStats();

  client.close();
  await proxy.close();
  await new Promise((r) =&gt; io.close(r));
  return { transport, kieu, ...stats, got, perMsg: Math.round(stats.totalBytes / Math.max(got, 1)) };
}

async function doDoTre(transport, srvPort, proxyPort) {
  const srv = http.createServer();
  const io = new Server(srv);
  let sock;
  io.on('connection', (s) =&gt; {
    sock = s;
    s.on('echo', (d, ack) =&gt; ack?.(d));
  });
  await new Promise((r) =&gt; srv.listen(srvPort, '127.0.0.1', r));
  const proxy = await taoProxyDemByte(srvPort, proxyPort, { delayMs: 50 }); // RTT = 100 ms

  const client = createClient(&#96;http://127.0.0.1:&#36;{proxyPort}&#96;, {
    transports: [transport],
    reconnection: false,
  });
  await new Promise((r) =&gt; client.once('connect', r));
  await sleep(180);

  // 1) emit + ack (3 luot lay trung binh)
  let sumAck = 0;
  for (let i = 0; i &lt; 3; i++) {
    const t0 = Date.now();
    await new Promise((r) =&gt; client.emit('echo', { i }, r));
    sumAck += Date.now() - t0;
    await sleep(140);
  }
  const avgAck = Math.round(sumAck / 3);

  // 2) 2 tin server day xuong cach nhau 10 ms
  const arr = [];
  const tStart = Date.now();
  const got2 = new Promise((resolve) =&gt; {
    client.on('burst2', () =&gt; {
      arr.push(Date.now() - tStart);
      if (arr.length === 2) resolve();
    });
  });
  sock.emit('burst2', 1);
  await sleep(10);
  sock.emit('burst2', 2);
  await got2;

  client.close();
  await proxy.close();
  await new Promise((r) =&gt; io.close(r));
  return { transport, avgAck, msg1Ms: arr[0], msg2Ms: arr[1], gapMs: arr[1] - arr[0] };
}

async function task2() {
  console.log('=== TASK 2: DO OVERHEAD BYTE TCP &amp; DO TRE RTT (POLLING VS WEBSOCKET) ===');

  const engPoll = await doTangSocketIO('polling', 19177, 20);
  const engWs = await doTangSocketIO('websocket', 19178, 20);
  console.log(
    &#96;[Tang Socket.IO] polling=&#36;{engPoll.bytesFromServer} B (&#36;{engPoll.msgsReceived}/20) | websocket=&#36;{engWs.bytesFromServer} B (&#36;{engWs.msgsReceived}/20)&#96;,
  );

  const wirePollBurst = await doTrenDay('polling', 'don-cuc', 19177, 19178);
  const wireWsBurst = await doTrenDay('websocket', 'don-cuc', 19177, 19178);
  const wirePollSparse = await doTrenDay('polling', 'thua', 19177, 19178);
  const wireWsSparse = await doTrenDay('websocket', 'thua', 19177, 19178);

  const fmt = (r) =&gt;
    &#96;&#36;{r.transport.padEnd(9)} &#36;{r.kieu.padEnd(7)} | up=&#36;{String(r.upBytes).padStart(5)} B | down=&#36;{String(r.downBytes).padStart(5)} B | tong=&#36;{String(r.totalBytes).padStart(5)} B (~&#36;{String(r.perMsg).padStart(3)} B/tin, &#36;{r.got}/20)&#96;;
  console.log(&#96;[Tren day TCP]   &#36;{fmt(wirePollBurst)}&#96;);
  console.log(&#96;[Tren day TCP]   &#36;{fmt(wireWsBurst)}&#96;);
  console.log(&#96;[Tren day TCP]   &#36;{fmt(wirePollSparse)}&#96;);
  console.log(&#96;[Tren day TCP]   &#36;{fmt(wireWsSparse)}&#96;);

  const ratioBurst = (wirePollBurst.totalBytes / wireWsBurst.totalBytes).toFixed(1);
  const ratioSparse = (wirePollSparse.totalBytes / wireWsSparse.totalBytes).toFixed(1);
  console.log(&#96;[Ti le overhead] don-cuc: polling/ws = &#36;{ratioBurst}x | thua: polling/ws = &#36;{ratioSparse}x&#96;);

  const latPoll = await doDoTre('polling', 19179, 19180);
  const latWs = await doDoTre('websocket', 19179, 19180);
  console.log(
    &#96;[RTT gia lap 100ms] polling   emit+ack~&#36;{latPoll.avgAck}ms | 2 tin cach 10ms: tin1~&#36;{latPoll.msg1Ms}ms, tin2~&#36;{latPoll.msg2Ms}ms (lech ~&#36;{latPoll.gapMs}ms)&#96;,
  );
  console.log(
    &#96;[RTT gia lap 100ms] websocket emit+ack~&#36;{latWs.avgAck}ms | 2 tin cach 10ms: tin1~&#36;{latWs.msg1Ms}ms, tin2~&#36;{latWs.msg2Ms}ms (lech ~&#36;{latWs.gapMs}ms)&#96;,
  );

  const ok =
    engPoll.bytesFromServer &gt; 0 &amp;&amp;
    engPoll.bytesFromServer === engWs.bytesFromServer &amp;&amp;
    engPoll.msgsReceived === 20 &amp;&amp;
    engWs.msgsReceived === 20 &amp;&amp;
    wirePollSparse.totalBytes &gt; wireWsSparse.totalBytes * 10 &amp;&amp;
    wirePollSparse.totalBytes &gt; wirePollBurst.totalBytes * 3 &amp;&amp;
    latPoll.gapMs &gt; latWs.gapMs + 50;

  console.log(&#96;KQ Task 2: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

function docOpenPacket(baseUrl) {
  return new Promise((resolve) =&gt; {
    const u = new URL('/socket.io/?EIO=4&amp;transport=polling', baseUrl);
    const req = http.get(
      { hostname: u.hostname, port: Number(u.port), path: u.pathname + u.search },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          const body = Buffer.concat(chunks).toString('utf8');
          if (res.statusCode === 200 &amp;&amp; body.startsWith('0{')) {
            try {
              return resolve(JSON.parse(body.slice(1)));
            } catch {}
          }
          resolve(null);
        });
      },
    );
    req.on('error', () =&gt; resolve(null));
  });
}

// ============================================================================
// TASK 3: PINGINTERVAL &amp; PINGTIMEOUT VS PROXY IDLE &amp; NGHEN 4G (BAI 2.2)
// ============================================================================
async function task3() {
  console.log('=== TASK 3: PINGINTERVAL &amp; PINGTIMEOUT (PROXY IDLE 5S &amp; NGHEN 4G 1.5S) ===');

  // 3.1: Kiem tra goi OPEN cua cau hinh production (25s / 60s)
  const wProd = await taoWorker({ name: 'prod-check', port: 19181, profile: 'prod' });
  const openJson = await docOpenPacket('http://127.0.0.1:19181');
  await wProd.close();
  const okProd = openJson?.pingInterval === 25000 &amp;&amp; openJson?.pingTimeout === 60000;
  console.log(
    &#96;[3.1 OPEN prod ] pingInterval=&#36;{openJson?.pingInterval ?? 'none'}ms | pingTimeout=&#36;{openJson?.pingTimeout ?? 'none'}ms | maxDetect=&#36;{(openJson?.pingInterval ?? 0) + (openJson?.pingTimeout ?? 0)}ms&#96;,
  );

  // Chay song song 3.2 (idle proxy 5s), 3.3 (nghen 4G 1.5s), 3.4 (dong bang han -&gt; ping timeout)
  const [resIdle, resStall, resDead] = await Promise.all([
    // 3.2: Song qua proxy idleTimeout = 5000 ms trong 6200 ms (0 lan rot)
    (async () =&gt; {
      const w = await taoWorker({ name: 'hb-idle', port: 19181, profile: 'lab' });
      const p = await taoProxyIdleVaNghen(19181, 19182, { idleTimeoutMs: 5000 });
      const c = createClient('http://127.0.0.1:19182', {
        transports: ['websocket'],
        auth: { token: 'tok-an' },
        reconnection: false,
      });
      let drops = 0;
      let lastReason = 'none';
      c.on('disconnect', (r) =&gt; {
        drops++;
        lastReason = r;
      });
      await new Promise((r) =&gt; c.once('connect', r));
      await sleep(6200);
      const stillConnected = c.connected;
      const dropsBeforeClose = drops;
      const reasonBeforeClose = lastReason;
      c.close();
      await p.close();
      await w.close();
      return { ok: stillConnected &amp;&amp; dropsBeforeClose === 0, drops: dropsBeforeClose, lastReason: reasonBeforeClose, idleKills: p.getIdleKills() };
    })(),

    // 3.3: Song qua dot nghen mang 4G 1500 ms (dat pingInterval=1000ms de chac chan co 1 PING roi giua dot nghen, dung dung LAB_HEARTBEAT.pingTimeout cua hoc vien)
    (async () =&gt; {
      const w = await taoWorker({
        name: 'hb-stall',
        port: 19183,
        profile: 'lab',
        pingInterval: 1000,
        pingTimeout: LAB_HEARTBEAT.pingTimeout,
      });
      const p = await taoProxyIdleVaNghen(19183, 19184, { idleTimeoutMs: 0 });
      const c = createClient('http://127.0.0.1:19184', {
        transports: ['websocket'],
        auth: { token: 'tok-an' },
        reconnection: false,
      });
      let dropped = false;
      let reason = 'none';
      c.on('disconnect', (r) =&gt; {
        dropped = true;
        reason = r;
      });
      await new Promise((r) =&gt; c.once('connect', r));
      await sleep(300);
      await p.stallFor(1500);
      await sleep(600);
      const alive = c.connected &amp;&amp; !dropped;
      const reasonBeforeClose = reason;
      c.close();
      await p.close();
      await w.close();
      return { ok: alive, dropped, reason: reasonBeforeClose };
    })(),

    // 3.4: Client mat mang han (freezeAll) -&gt; server phat hien "ping timeout" trong &lt;= pingInterval + pingTimeout + 1s
    (async () =&gt; {
      let srvReason = 'none';
      let elapsedMs = 0;
      let tFreeze = 0;
      let doneResolve;
      const donePromise = new Promise((r) =&gt; (doneResolve = r));
      const w = await taoWorker({
        name: 'hb-dead',
        port: 19185,
        profile: 'lab',
        onEvent: (e) =&gt; {
          if (e.type === 'disconnect') {
            srvReason = e.reason;
            elapsedMs = Date.now() - tFreeze;
            doneResolve();
          }
        },
      });
      const p = await taoProxyIdleVaNghen(19185, 19186, { idleTimeoutMs: 0 });
      const c = createClient('http://127.0.0.1:19186', {
        transports: ['websocket'],
        auth: { token: 'tok-an' },
        reconnection: false,
      });
      await new Promise((r) =&gt; c.once('connect', r));
      tFreeze = Date.now();
      p.freezeAll();
      await Promise.race([donePromise, sleep(6500)]);
      c.close();
      await p.close();
      await w.close();
      const maxExpected = LAB_HEARTBEAT.pingInterval + LAB_HEARTBEAT.pingTimeout + 1000;
      const ok = srvReason === 'ping timeout' &amp;&amp; elapsedMs &gt;= LAB_HEARTBEAT.pingTimeout - 200 &amp;&amp; elapsedMs &lt;= maxExpected;
      return { ok, srvReason, elapsedSec: (elapsedMs / 1000).toFixed(1) };
    })(),
  ]);

  console.log(
    &#96;[3.2 Idle 5.0s ] giu song 6.2s: drops=&#36;{resIdle.drops} | idleKills=&#36;{resIdle.idleKills} | reason="&#36;{resIdle.lastReason}"&#96;,
  );
  console.log(
    &#96;[3.3 Nghen 1.5s] qua nghen 4G 1.5s: songSot=&#36;{resStall.ok} | reason="&#36;{resStall.reason}"&#96;,
  );
  const minTheory = (LAB_HEARTBEAT.pingTimeout / 1000).toFixed(1);
  const maxTheory = ((LAB_HEARTBEAT.pingInterval + LAB_HEARTBEAT.pingTimeout) / 1000).toFixed(1);
  const maxAccept = ((LAB_HEARTBEAT.pingInterval + LAB_HEARTBEAT.pingTimeout + 1000) / 1000).toFixed(1);
  console.log(
    &#96;[3.4 Mat mang  ] dong bang han: server="&#36;{resDead.srvReason}" sau ~&#36;{resDead.elapsedSec}s (ly thuyet &#36;{minTheory}s..&#36;{maxTheory}s, chap nhan &lt;= &#36;{maxAccept}s)&#96;,
  );

  const ok = okProd &amp;&amp; resIdle.ok &amp;&amp; resStall.ok &amp;&amp; resDead.ok;
  console.log(&#96;KQ Task 3: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

// ============================================================================
// TASK 4: STICKY SESSIONS &amp; WEBSOCKET UPGRADE SAU 2 WORKER (BAI 2.3)
// ============================================================================
async function task4() {
  console.log('=== TASK 4: STICKY SESSIONS &amp; WEBSOCKET UPGRADE TREN CUM 2 WORKER ===');

  const engErrors = [];
  const wA = await taoWorker({
    name: 'worker-A',
    port: 19185,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'engine_error') engErrors.push(e);
    },
  });
  const wB = await taoWorker({
    name: 'worker-B',
    port: 19186,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'engine_error') engErrors.push(e);
    },
  });
  const workers = [
    { name: 'worker-A', port: 19185 },
    { name: 'worker-B', port: 19186 },
  ];

  // 4.1: Doi chieu: khong sticky (round-robin) + ep websocket van noi duoc (nhung mat fallback polling)
  const proxyRR = await taoReverseProxy({ listenPort: 19187, workers, mode: 'round-robin' });
  const cWsRR = createClient('http://127.0.0.1:19187', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  const wsOnlyRR = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve(false), 2000);
    t.unref();
    cWsRR.once('connect', () =&gt; {
      clearTimeout(t);
      resolve(true);
    });
    cWsRR.once('connect_error', () =&gt; {
      clearTimeout(t);
      resolve(false);
    });
  });
  cWsRR.close();
  await proxyRR.close();
  console.log(&#96;[4.1 Doi chieu ] round-robin + transports:['websocket'] =&gt; connect=&#36;{wsOnlyRR} (1 request duy nhat, mat duong lui polling)&#96;);

  // 4.2: Reverse proxy cua hoc vien (default mode) — phai sticky + ho tro WS upgrade
  const proxy = await taoReverseProxy({ listenPort: 19188, workers, mode: 'default' });

  // Client A (mac dinh: polling -&gt; upgrade websocket)
  const cDef = createClient('http://127.0.0.1:19188', {
    transports: ['polling', 'websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
    extraHeaders: { 'x-client-ip': '10.0.0.1' },
  });
  let initT = 'none';
  let upgradedTo = 'none';
  cDef.io.on('open', () =&gt; {
    initT = cDef.io.engine.transport.name;
    cDef.io.engine.once('upgrade', (tr) =&gt; {
      upgradedTo = tr.name;
    });
  });
  const defRes = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve({ ok: false, err: 'timeout' }), 2500);
    t.unref();
    cDef.once('connect', () =&gt; {
      if (upgradedTo === 'websocket') {
        clearTimeout(t);
        resolve({ ok: true, initT });
        return;
      }
      cDef.io.engine.once('upgrade', (tr) =&gt; {
        upgradedTo = tr.name;
        clearTimeout(t);
        resolve({ ok: true, initT });
      });
      setTimeout(() =&gt; {
        clearTimeout(t);
        resolve({ ok: true, initT });
      }, 600).unref();
    });
    cDef.once('connect_error', (err) =&gt; {
      clearTimeout(t);
      resolve({ ok: false, err: err.message });
    });
  });
  const ackDef = defRes.ok ? await new Promise((r) =&gt; cDef.emit('ping:worker', { seq: 1 }, r)) : null;
  cDef.close();

  // Client B (ep polling-only, gui 5 ack lien tiep -&gt; tat ca phai ve cung 1 worker, 0 loi 400)
  const cPoll = createClient('http://127.0.0.1:19188', {
    transports: ['polling'],
    auth: { token: 'tok-binh' },
    reconnection: false,
    extraHeaders: { 'x-client-ip': '10.0.0.2' },
  });
  const pollConnected = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve(false), 2000);
    t.unref();
    cPoll.once('connect', () =&gt; {
      clearTimeout(t);
      resolve(true);
    });
    cPoll.once('connect_error', () =&gt; {
      clearTimeout(t);
      resolve(false);
    });
  });
  const pollWorkers = [];
  if (pollConnected) {
    for (let seq = 1; seq &lt;= 5; seq++) {
      const r = await new Promise((res) =&gt; cPoll.emit('ping:worker', { seq }, res));
      pollWorkers.push(r.worker);
    }
  }
  cPoll.close();

  // Client C voi nhieu IP khac nhau de xac nhan phan tai duoc ca 2 worker (khong hardcode luon ve worker-A)
  const seenWorkers = new Set();
  for (const ip of ['10.0.0.1', '10.0.0.2', '10.0.0.3', '10.0.0.4', '10.0.0.5', '10.0.0.6']) {
    const c = createClient('http://127.0.0.1:19188', {
      transports: ['polling'],
      auth: { token: 'tok-an' },
      reconnection: false,
      extraHeaders: { 'x-client-ip': ip },
    });
    const okC = await new Promise((res) =&gt; {
      const t = setTimeout(() =&gt; res(false), 1500);
      t.unref();
      c.once('connect', () =&gt; {
        clearTimeout(t);
        res(true);
      });
      c.once('connect_error', () =&gt; {
        clearTimeout(t);
        res(false);
      });
    });
    if (okC) {
      const r = await new Promise((res) =&gt; c.emit('ping:worker', { seq: 0 }, res));
      seenWorkers.add(r.worker);
    }
    c.close();
  }

  await proxy.close();
  await wA.close();
  await wB.close();

  const pollUnique = [...new Set(pollWorkers)];
  const sortedSeen = [...seenWorkers].sort();
  console.log(
    &#96;[4.2 Mac dinh  ] connect=&#36;{defRes.ok} | banDau=&#36;{defRes.initT ?? 'none'} -&gt; nangCap=&#36;{upgradedTo} | worker=&#36;{ackDef?.worker ?? 'none'}&#96;,
  );
  console.log(
    &#96;[4.3 Polling 5x] connect=&#36;{pollConnected} | 5 ack ve=[&#36;{pollUnique.join(',')}] (so worker=&#36;{pollUnique.length}) | engineErrors=&#36;{engErrors.length}&#96;,
  );
  console.log(&#96;[4.4 Phan tai  ] 6 IP khac nhau phan bo vao=[&#36;{sortedSeen.join(',')}] (&#36;{sortedSeen.length}/2 worker)&#96;);

  const ok =
    wsOnlyRR &amp;&amp;
    defRes.ok &amp;&amp;
    upgradedTo === 'websocket' &amp;&amp;
    pollConnected &amp;&amp;
    pollWorkers.length === 5 &amp;&amp;
    pollUnique.length === 1 &amp;&amp;
    engErrors.length === 0 &amp;&amp;
    sortedSeen.length === 2;

  console.log(&#96;KQ Task 4: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

// ============================================================================
// TASK 5: CHAN DOAN TRANSPORT KHONG CAN TRINH DUYET (BAI 2.4)
// ============================================================================
async function task5() {
  console.log('=== TASK 5: 3 PHEP CHAN DOAN WIRE (OPEN+UPGRADE, STICKY, AUTH) ===');

  const wA = await taoWorker({ name: 'worker-A', port: 19189, profile: 'prod' });
  const wB = await taoWorker({ name: 'worker-B', port: 19190, profile: 'prod' });
  const workers = [
    { name: 'worker-A', port: 19189 },
    { name: 'worker-B', port: 19190 },
  ];

  const pOk = await taoReverseProxy({ listenPort: 19191, workers, mode: 'default' });
  const pNoUpg = await taoReverseProxy({ listenPort: 19192, workers, mode: 'no-upgrade' });
  const pBadRoute = await taoReverseProxy({ listenPort: 19193, workers, mode: 'bad-route' });
  const pRR = await taoReverseProxy({ listenPort: 19194, workers, mode: 'round-robin' });

  // Command 1: OPEN + Upgrade 101 vs 400 + 404 + dead port 000
  const c1Ok = await kiemTraOpenVaUpgrade('http://127.0.0.1:19191');
  const c1NoUpg = await kiemTraOpenVaUpgrade('http://127.0.0.1:19192');
  const c1BadRoute = await kiemTraOpenVaUpgrade('http://127.0.0.1:19193');
  const c1Dead = await kiemTraOpenVaUpgrade('http://127.0.0.1:19199');

  // Command 2: Sticky check tren round-robin (phai bat duoc 400 xen ke!) va tren sticky (toan 200)
  const c2RR = await kiemTraSticky('http://127.0.0.1:19194', 6);
  const c2Ok = await kiemTraSticky('http://127.0.0.1:19191', 6);

  // Command 3: Auth check voi token sai (44) va token dung (40)
  const c3Bad = await kiemTraAuth('http://127.0.0.1:19191', 'tok-gia');
  const c3Good = await kiemTraAuth('http://127.0.0.1:19191', 'tok-an');
  const c3GoodMasked = c3Good.packet.replace(/"sid":"[^"]+"/, '"sid":"&lt;sid-socketio&gt;"');

  await Promise.all([pOk.close(), pNoUpg.close(), pBadRoute.close(), pRR.close(), wA.close(), wB.close()]);

  console.log(
    &#96;[Lenh 1 - OPEN ] chuan: HTTP=&#36;{c1Ok.status} ping=&#36;{c1Ok.open?.pingInterval}/&#36;{c1Ok.open?.pingTimeout} maxPayload=&#36;{c1Ok.open?.maxPayload} wsUpgrade=&#36;{c1Ok.wsUpgradeStatus}&#96;,
  );
  console.log(
    &#96;[Lenh 1 - Loi  ] thieuUpgrade: OPEN.upgrades=&#36;{JSON.stringify(c1NoUpg.open?.upgrades ?? [])} nhung wsUpgrade=&#36;{c1NoUpg.wsUpgradeStatus} | saiRoute=&#36;{c1BadRoute.status} | congChet=&#36;{c1Dead.status}&#96;,
  );
  console.log(
    &#96;[Lenh 2 - Sticky] round-robin=[&#36;{c2RR.statuses.join(',')}] sticky=&#36;{c2RR.sticky} | daVa=[&#36;{c2Ok.statuses.join(',')}] sticky=&#36;{c2Ok.sticky}&#96;,
  );
  console.log(
    &#96;[Lenh 3 - Auth ] token sai: POST="&#36;{c3Bad.postBody}" GET="&#36;{c3Bad.packet}" | token dung: POST="&#36;{c3Good.postBody}" GET="&#36;{c3GoodMasked}"&#96;,
  );

  const ok =
    c1Ok.status === 200 &amp;&amp;
    c1Ok.open?.pingInterval === 25000 &amp;&amp;
    c1Ok.open?.pingTimeout === 60000 &amp;&amp;
    c1Ok.open?.maxPayload === MAX_SOCKET_BYTES &amp;&amp;
    c1Ok.wsUpgradeStatus === 101 &amp;&amp;
    c1NoUpg.wsUpgradeStatus === 400 &amp;&amp;
    c1BadRoute.status === 404 &amp;&amp;
    c1Dead.status === 0 &amp;&amp;
    c2RR.sidObtained &amp;&amp;
    c2RR.sticky === false &amp;&amp;
    c2RR.statuses.includes(400) &amp;&amp;
    c2Ok.sticky === true &amp;&amp;
    c3Bad.postBody === 'ok' &amp;&amp;
    c3Bad.rejected &amp;&amp;
    c3Good.postBody === 'ok' &amp;&amp;
    c3Good.accepted;

  console.log(&#96;KQ Task 5: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

// ============================================================================
// TASK 6: BINARY PAYLOAD, MAXHTTPBUFFERSIZE 100 KB &amp; HTTP UPLOAD (BAI 2.5)
// ============================================================================
async function doBinary(transport, srvPort, proxyPort) {
  const w = await taoWorker({ name: &#96;bin-&#36;{transport}&#96;, port: srvPort, profile: 'prod' });
  const proxy = await taoProxyDemByte(srvPort, proxyPort);

  const client = createClient(&#96;http://127.0.0.1:&#36;{proxyPort}&#96;, {
    transports: [transport],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  await new Promise((r) =&gt; client.once('connect', r));
  await sleep(150);

  let received = null;
  const gotPromise = new Promise((resolve) =&gt; {
    const t = setTimeout(resolve, 1500);
    t.unref();
    client.once('thumb:recv', (data) =&gt; {
      clearTimeout(t);
      received = data;
      resolve();
    });
  });

  proxy.startCounting();
  client.emit('thumb:send', Buffer.alloc(1024, 42));
  await gotPromise;
  await sleep(150);
  proxy.stopCounting();

  const stats = proxy.getStats();
  client.close();
  await proxy.close();
  await w.close();

  const hasBase64 = stats.downSample.includes('bKioqKioq');
  const hasPlaceholder = stats.downSample.includes('451-["thumb:recv",{"_placeholder":true,"num":0}]');
  return {
    transport,
    isBuffer: Buffer.isBuffer(received),
    recvLen: received?.length ?? 0,
    firstByte: received?.[0] ?? null,
    downBytes: stats.downBytes,
    hasPlaceholder,
    hasBase64,
  };
}

async function task6() {
  console.log('=== TASK 6: BINARY PAYLOAD, MAXHTTPBUFFERSIZE 100 KB &amp; HTTP UPLOAD ===');

  const binWs = await doBinary('websocket', 19192, 19193);
  const binPoll = await doBinary('polling', 19192, 19193);

  console.log(
    &#96;[6.1 WebSocket ] nhan=&#36;{binWs.isBuffer ? 'Buffer' : 'KHONG-PHAI-BUFFER'} &#36;{binWs.recvLen}B (byte0=&#36;{binWs.firstByte}) | day server-&gt;client=&#36;{binWs.downBytes} B | placeholder451=&#36;{binWs.hasPlaceholder} | base64=&#36;{binWs.hasBase64}&#96;,
  );
  console.log(
    &#96;[6.2 Polling   ] nhan=&#36;{binPoll.isBuffer ? 'Buffer' : 'KHONG-PHAI-BUFFER'} &#36;{binPoll.recvLen}B (byte0=&#36;{binPoll.firstByte}) | day server-&gt;client=&#36;{binPoll.downBytes} B | placeholder451=&#36;{binPoll.hasPlaceholder} | base64=&#36;{binPoll.hasBase64}&#96;,
  );

  // 6.3: Gui payload vuot tran 100 KB (250 KB) -&gt; bi cat ket noi, handler thumb:send KHONG chay
  let srvDiscReason = 'none';
  const w = await taoWorker({
    name: 'bin-guard',
    port: 19192,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'disconnect') srvDiscReason = e.reason;
    },
  });
  const cOver = createClient('http://127.0.0.1:19192', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  await new Promise((r) =&gt; cOver.once('connect', r));
  let cliDiscReason = 'none';
  const discDone = new Promise((resolve) =&gt; {
    const t = setTimeout(resolve, 1500);
    t.unref();
    cOver.once('disconnect', (r) =&gt; {
      cliDiscReason = r;
      clearTimeout(t);
      resolve();
    });
  });
  cOver.emit('thumb:send', Buffer.alloc(250_000, 9));
  await discDone;
  await sleep(100);
  const handlerRanOnOverflow = w.getThumbHandlerRuns() &gt; 0;
  const overSrvReason = srvDiscReason;
  cOver.close();
  console.log(
    &#96;[6.3 Vuot 100KB] gui 250KB qua WS =&gt; server="&#36;{overSrvReason}" | client="&#36;{cliDiscReason}" | handlerChay=&#36;{handlerRanOnOverflow}&#96;,
  );

  // 6.4: Upload dung tep 250 KB qua HTTP POST /api/uploads, roi bao metadata nho (&lt; 200 B) qua Socket.IO
  const bigBuf = Buffer.alloc(250_000, 9);
  const up = await httpUpload('http://127.0.0.1:19192', bigBuf);

  const cOk = createClient('http://127.0.0.1:19192', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  await new Promise((r) =&gt; cOk.once('connect', r));
  let notifyAck = null;
  if (up.status === 201 &amp;&amp; up.json?.fileId) {
    notifyAck = await new Promise((res) =&gt;
      cOk.emit('file:notify', { fileId: up.json.fileId, filename: 'oscilloscope-err.png' }, res),
    );
  }
  const metaBytes = notifyAck?.meta ? Buffer.byteLength(JSON.stringify(notifyAck.meta)) : 0;
  const socketStillAlive = cOk.connected;
  cOk.close();
  await w.close();

  console.log(
    &#96;[6.4 HTTP+Meta ] POST /api/uploads 250KB =&gt; HTTP &#36;{up.status} (fileId=&#36;{up.json?.fileId ?? 'none'}, size=&#36;{up.json?.size ?? 0}B) | file:notify=&#36;{metaBytes}B | socketSong=&#36;{socketStillAlive}&#96;,
  );

  const ok =
    MAX_SOCKET_BYTES === 100_000 &amp;&amp;
    binWs.isBuffer &amp;&amp;
    binWs.recvLen === 1024 &amp;&amp;
    binWs.firstByte === 42 &amp;&amp;
    binWs.hasPlaceholder &amp;&amp;
    !binWs.hasBase64 &amp;&amp;
    binWs.downBytes &lt; 1200 &amp;&amp;
    binPoll.isBuffer &amp;&amp;
    binPoll.hasBase64 &amp;&amp;
    binPoll.downBytes &gt; binWs.downBytes + 400 &amp;&amp;
    overSrvReason === 'transport error' &amp;&amp;
    cliDiscReason === 'transport close' &amp;&amp;
    !handlerRanOnOverflow &amp;&amp;
    up.status === 201 &amp;&amp;
    up.json?.size === 250_000 &amp;&amp;
    notifyAck?.ok === true &amp;&amp;
    metaBytes &gt; 0 &amp;&amp;
    metaBytes &lt; 200 &amp;&amp;
    socketStillAlive;

  console.log(&#96;KQ Task 6: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

// ============================================================================
// MAIN
// ============================================================================
const arg = process.argv[2] || 'all';
const hasPingFlag = process.argv.includes('--ping');
const runners = { '1': task1, '2': task2, '3': task3, '4': task4, '5': task5, '6': task6 };

if (arg === '1' &amp;&amp; hasPingFlag) {
  const ok = await task1Ping();
  process.exit(ok ? 0 : 1);
} else if (arg === 'all') {
  const results = [];
  for (const k of ['2', '3', '4', '5', '6']) {
    results.push(await runners[k]());
  }
  const pass = results.filter(Boolean).length;
  console.log(&#96;=== TONG KET NGHIEM THU: &#36;{pass}/&#36;{results.length} nhiem vu PASS ===&#96;);
  process.exit(pass === results.length ? 0 : 1);
} else if (runners[arg]) {
  const ok = await runners[arg]();
  process.exit(ok ? 0 : 1);
} else {
  console.error('Cach dung: node kiem-thu.mjs &lt;1|2|3|4|5|6|all&gt; [--ping]');
  process.exit(2);
}
EOF

cat &gt; chay/io-lab-2/khoi-dau/proxy-tap.mjs &lt;&lt;'EOF'
// Cong cu proxy TCP cuc bo cho Lab chuong 2 (hoc vien KHONG can sua tep nay)
// Cung cap: dem byte + gia lap tre RTT, va proxy mo phong nginx idle timeout + nghen mang 4G
import net from 'node:net';

// 1) Proxy TCP dem chinh xac byte len/xuong va co the chen tre moi chieu (delayMs -&gt; RTT = 2 * delayMs)
export function taoProxyDemByte(targetPort, listenPort, { delayMs = 0 } = {}) {
  let counting = false;
  let upBytes = 0;
  let downBytes = 0;
  let downSample = '';
  const pairs = new Set();
  const timers = new Set();

  function forwardWithDelay(src, dst, onChunk) {
    let lastFireAt = 0;
    function schedule(fn) {
      if (delayMs &lt;= 0) {
        fn();
        return;
      }
      const now = Date.now();
      const fireAt = Math.max(lastFireAt, now + delayMs);
      lastFireAt = fireAt;
      const t = setTimeout(() =&gt; {
        timers.delete(t);
        fn();
      }, Math.max(0, fireAt - now));
      t.unref();
      timers.add(t);
    }

    src.on('data', (chunk) =&gt; {
      const buf = Buffer.from(chunk);
      schedule(() =&gt; {
        onChunk(buf);
        if (!dst.destroyed) dst.write(buf);
      });
    });
    src.on('end', () =&gt; {
      schedule(() =&gt; {
        if (!dst.destroyed) dst.end();
      });
    });
  }

  const server = net.createServer((clientSock) =&gt; {
    const serverSock = net.connect(targetPort, '127.0.0.1');
    const pair = { clientSock, serverSock };
    pairs.add(pair);

    forwardWithDelay(clientSock, serverSock, (buf) =&gt; {
      if (counting) upBytes += buf.length;
    });
    forwardWithDelay(serverSock, clientSock, (buf) =&gt; {
      if (counting) {
        downBytes += buf.length;
        if (downSample.length &lt; 2500) {
          downSample += buf.toString('latin1');
        }
      }
    });

    clientSock.on('error', () =&gt; serverSock.destroy());
    serverSock.on('error', () =&gt; clientSock.destroy());
    const cleanup = () =&gt; {
      if (clientSock.destroyed &amp;&amp; serverSock.destroyed) pairs.delete(pair);
    };
    clientSock.on('close', cleanup);
    serverSock.on('close', cleanup);
  });

  return new Promise((resolve, reject) =&gt; {
    server.on('error', reject);
    server.listen(listenPort, '127.0.0.1', () =&gt; {
      resolve({
        port: listenPort,
        startCounting() {
          upBytes = 0;
          downBytes = 0;
          downSample = '';
          counting = true;
        },
        stopCounting() {
          counting = false;
        },
        getStats() {
          return {
            upBytes,
            downBytes,
            totalBytes: upBytes + downBytes,
            downSample: downSample.slice(0, 2500),
          };
        },
        close() {
          for (const t of timers) clearTimeout(t);
          timers.clear();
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

// 2) Proxy TCP mo phong nginx proxy_read_timeout (dong ket noi nhan roi), nghen mang 4G tam thoi va dong bang han
export function taoProxyIdleVaNghen(targetPort, listenPort, { idleTimeoutMs = 0 } = {}) {
  const pairs = new Set();
  const timers = new Set();
  let stalled = false;
  let frozen = false;
  let idleKills = 0;

  const server = net.createServer((clientSock) =&gt; {
    const serverSock = net.connect(targetPort, '127.0.0.1');
    const pair = { clientSock, serverSock, qUp: [], qDown: [], idleTimer: null };
    pairs.add(pair);

    function resetIdle() {
      if (idleTimeoutMs &lt;= 0) return;
      if (pair.idleTimer) {
        clearTimeout(pair.idleTimer);
        timers.delete(pair.idleTimer);
      }
      pair.idleTimer = setTimeout(() =&gt; {
        timers.delete(pair.idleTimer);
        idleKills++;
        clientSock.destroy();
        serverSock.destroy();
      }, idleTimeoutMs);
      pair.idleTimer.unref();
      timers.add(pair.idleTimer);
    }

    resetIdle();

    clientSock.on('data', (chunk) =&gt; {
      if (frozen) return;
      if (stalled) {
        pair.qUp.push(Buffer.from(chunk));
        return;
      }
      resetIdle();
      if (!serverSock.destroyed) serverSock.write(chunk);
    });

    serverSock.on('data', (chunk) =&gt; {
      if (frozen) return;
      if (stalled) {
        pair.qDown.push(Buffer.from(chunk));
        return;
      }
      resetIdle();
      if (!clientSock.destroyed) clientSock.write(chunk);
    });

    for (const s of [clientSock, serverSock]) {
      s.on('error', () =&gt; {});
      s.on('close', () =&gt; {
        if (pair.idleTimer) {
          clearTimeout(pair.idleTimer);
          timers.delete(pair.idleTimer);
        }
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
        getIdleKills() {
          return idleKills;
        },
        // Gia lap nghen mang 4G trong ms roi nha lai toan bo goi tin dang giu
        stallFor(ms) {
          stalled = true;
          return new Promise((done) =&gt; {
            const t = setTimeout(() =&gt; {
              timers.delete(t);
              stalled = false;
              for (const pair of pairs) {
                for (const b of pair.qUp) {
                  if (!pair.serverSock.destroyed) pair.serverSock.write(b);
                }
                for (const b of pair.qDown) {
                  if (!pair.clientSock.destroyed) pair.clientSock.write(b);
                }
                pair.qUp.length = 0;
                pair.qDown.length = 0;
              }
              done();
            }, ms);
            t.unref();
            timers.add(t);
          });
        },
        // Gia lap mat mang am tham: ngung chuyen moi byte nhung giu TCP mo (chay duoc tren macOS/Linux/Windows)
        freezeAll() {
          frozen = true;
        },
        close() {
          for (const t of timers) clearTimeout(t);
          timers.clear();
          for (const pair of pairs) {
            if (pair.idleTimer) clearTimeout(pair.idleTimer);
            pair.clientSock.destroy();
            pair.serverSock.destroy();
          }
          pairs.clear();
          return new Promise((r) =&gt; server.close(r));
        },
      });
    });
  });
}
EOF

cat &gt; chay/io-lab-2/khoi-dau/reverse-proxy.mjs &lt;&lt;'EOF'
// MA KHOI DAU (CO LOI) — Reverse proxy 2 worker mo phong nginx (thieu sticky + hong WebSocket upgrade)
// Ban can sua cac cho danh dau TODO trong tep nay
import http from 'node:http';
import net from 'node:net';

let rrCounter = 0;

// TODO (Nhiem vu 4): Thay round-robin bang ham bam khoa client on dinh
// (x-client-ip / x-forwarded-for / remoteAddress) de mo phong ip_hash cua nginx
export function chonWorkerSticky(_req, workers) {
  return workers[rrCounter++ % workers.length];
}

export async function taoReverseProxy({ listenPort, workers, mode = 'default' }) {
  let rrIndex = 0;
  const openSockets = new Set();

  function pickWorker(req) {
    if (mode === 'round-robin') {
      return workers[rrIndex++ % workers.length];
    }
    return chonWorkerSticky(req, workers);
  }

  const server = http.createServer((req, res) =&gt; {
    if (mode === 'bad-route' &amp;&amp; req.url?.startsWith('/socket.io/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }

    if (!req.url?.startsWith('/socket.io/') &amp;&amp; !req.url?.startsWith('/api/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }

    const target = pickWorker(req);
    const proxyReq = http.request(
      {
        hostname: '127.0.0.1',
        port: target.port,
        path: req.url,
        method: req.method,
        headers: req.headers,
      },
      (proxyRes) =&gt; {
        res.writeHead(proxyRes.statusCode ?? 502, proxyRes.headers);
        proxyRes.pipe(res);
      },
    );

    proxyReq.on('error', () =&gt; {
      if (!res.headersSent) {
        res.writeHead(502, { 'Content-Type': 'text/plain' });
      }
      res.end('Bad Gateway');
    });

    req.pipe(proxyReq);
  });

  // TODO (Nhiem vu 4): Sua handler upgrade! Hien tai dang tu choi 400 Bad Request
  // (mo phong nginx quen proxy_set_header Upgrade / Connection).
  // Khi mode khac 'no-upgrade' va 'bad-route', hay mo net.connect toi dung worker sticky
  // va chuyen nguyen request nang cap (giu Upgrade, Connection, Sec-WebSocket-*) roi pipe hai chieu.
  server.on('upgrade', (_req, clientSocket, _head) =&gt; {
    openSockets.add(clientSocket);
    clientSocket.on('close', () =&gt; openSockets.delete(clientSocket));
    clientSocket.end('HTTP/1.1 400 Bad Request&#92;r&#92;nConnection: close&#92;r&#92;nContent-Length: 0&#92;r&#92;n&#92;r&#92;n');
  });

  server.on('connection', (sock) =&gt; {
    openSockets.add(sock);
    sock.on('close', () =&gt; openSockets.delete(sock));
  });

  await new Promise((resolve, reject) =&gt; {
    server.on('error', reject);
    server.listen(listenPort, '127.0.0.1', resolve);
  });

  return {
    port: listenPort,
    async close() {
      for (const s of openSockets) s.destroy();
      openSockets.clear();
      await new Promise((r) =&gt; server.close(r));
    },
  };
}
EOF</code></pre>



<p><strong>Bước 2 — Bốn tệp khung chạy chỉ đọc (khối 📦 đã ghi sẵn):</strong> Mở khối bên dưới để đọc cả 4 tệp — giữ <strong>nguyên văn</strong>, không chỉnh sửa; Bước 3 in 3 tệp khởi đầu có <code>TODO</code>.</p>

<details><summary>Bốn tệp khung chạy chỉ đọc (<code>proxy-tap.mjs</code>, <code>chay-curl.mjs</code>, <code>giu-song.mjs</code>, <code>kiem-thu.mjs</code>)</summary>
<p>Lưu thành <code>chay/io-lab-2/khoi-dau/proxy-tap.mjs</code>:</p>
<pre><code class="language-javascript">// Cong cu proxy TCP cuc bo cho Lab chuong 2 (hoc vien KHONG can sua tep nay)
// Cung cap: dem byte + gia lap tre RTT, va proxy mo phong nginx idle timeout + nghen mang 4G
import net from 'node:net';

// 1) Proxy TCP dem chinh xac byte len/xuong va co the chen tre moi chieu (delayMs -&gt; RTT = 2 * delayMs)
export function taoProxyDemByte(targetPort, listenPort, { delayMs = 0 } = {}) {
  let counting = false;
  let upBytes = 0;
  let downBytes = 0;
  let downSample = '';
  const pairs = new Set();
  const timers = new Set();

  function forwardWithDelay(src, dst, onChunk) {
    let lastFireAt = 0;
    function schedule(fn) {
      if (delayMs &lt;= 0) {
        fn();
        return;
      }
      const now = Date.now();
      const fireAt = Math.max(lastFireAt, now + delayMs);
      lastFireAt = fireAt;
      const t = setTimeout(() =&gt; {
        timers.delete(t);
        fn();
      }, Math.max(0, fireAt - now));
      t.unref();
      timers.add(t);
    }

    src.on('data', (chunk) =&gt; {
      const buf = Buffer.from(chunk);
      schedule(() =&gt; {
        onChunk(buf);
        if (!dst.destroyed) dst.write(buf);
      });
    });
    src.on('end', () =&gt; {
      schedule(() =&gt; {
        if (!dst.destroyed) dst.end();
      });
    });
  }

  const server = net.createServer((clientSock) =&gt; {
    const serverSock = net.connect(targetPort, '127.0.0.1');
    const pair = { clientSock, serverSock };
    pairs.add(pair);

    forwardWithDelay(clientSock, serverSock, (buf) =&gt; {
      if (counting) upBytes += buf.length;
    });
    forwardWithDelay(serverSock, clientSock, (buf) =&gt; {
      if (counting) {
        downBytes += buf.length;
        if (downSample.length &lt; 2500) {
          downSample += buf.toString('latin1');
        }
      }
    });

    clientSock.on('error', () =&gt; serverSock.destroy());
    serverSock.on('error', () =&gt; clientSock.destroy());
    const cleanup = () =&gt; {
      if (clientSock.destroyed &amp;&amp; serverSock.destroyed) pairs.delete(pair);
    };
    clientSock.on('close', cleanup);
    serverSock.on('close', cleanup);
  });

  return new Promise((resolve, reject) =&gt; {
    server.on('error', reject);
    server.listen(listenPort, '127.0.0.1', () =&gt; {
      resolve({
        port: listenPort,
        startCounting() {
          upBytes = 0;
          downBytes = 0;
          downSample = '';
          counting = true;
        },
        stopCounting() {
          counting = false;
        },
        getStats() {
          return {
            upBytes,
            downBytes,
            totalBytes: upBytes + downBytes,
            downSample: downSample.slice(0, 2500),
          };
        },
        close() {
          for (const t of timers) clearTimeout(t);
          timers.clear();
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

// 2) Proxy TCP mo phong nginx proxy_read_timeout (dong ket noi nhan roi), nghen mang 4G tam thoi va dong bang han
export function taoProxyIdleVaNghen(targetPort, listenPort, { idleTimeoutMs = 0 } = {}) {
  const pairs = new Set();
  const timers = new Set();
  let stalled = false;
  let frozen = false;
  let idleKills = 0;

  const server = net.createServer((clientSock) =&gt; {
    const serverSock = net.connect(targetPort, '127.0.0.1');
    const pair = { clientSock, serverSock, qUp: [], qDown: [], idleTimer: null };
    pairs.add(pair);

    function resetIdle() {
      if (idleTimeoutMs &lt;= 0) return;
      if (pair.idleTimer) {
        clearTimeout(pair.idleTimer);
        timers.delete(pair.idleTimer);
      }
      pair.idleTimer = setTimeout(() =&gt; {
        timers.delete(pair.idleTimer);
        idleKills++;
        clientSock.destroy();
        serverSock.destroy();
      }, idleTimeoutMs);
      pair.idleTimer.unref();
      timers.add(pair.idleTimer);
    }

    resetIdle();

    clientSock.on('data', (chunk) =&gt; {
      if (frozen) return;
      if (stalled) {
        pair.qUp.push(Buffer.from(chunk));
        return;
      }
      resetIdle();
      if (!serverSock.destroyed) serverSock.write(chunk);
    });

    serverSock.on('data', (chunk) =&gt; {
      if (frozen) return;
      if (stalled) {
        pair.qDown.push(Buffer.from(chunk));
        return;
      }
      resetIdle();
      if (!clientSock.destroyed) clientSock.write(chunk);
    });

    for (const s of [clientSock, serverSock]) {
      s.on('error', () =&gt; {});
      s.on('close', () =&gt; {
        if (pair.idleTimer) {
          clearTimeout(pair.idleTimer);
          timers.delete(pair.idleTimer);
        }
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
        getIdleKills() {
          return idleKills;
        },
        // Gia lap nghen mang 4G trong ms roi nha lai toan bo goi tin dang giu
        stallFor(ms) {
          stalled = true;
          return new Promise((done) =&gt; {
            const t = setTimeout(() =&gt; {
              timers.delete(t);
              stalled = false;
              for (const pair of pairs) {
                for (const b of pair.qUp) {
                  if (!pair.serverSock.destroyed) pair.serverSock.write(b);
                }
                for (const b of pair.qDown) {
                  if (!pair.clientSock.destroyed) pair.clientSock.write(b);
                }
                pair.qUp.length = 0;
                pair.qDown.length = 0;
              }
              done();
            }, ms);
            t.unref();
            timers.add(t);
          });
        },
        // Gia lap mat mang am tham: ngung chuyen moi byte nhung giu TCP mo (chay duoc tren macOS/Linux/Windows)
        freezeAll() {
          frozen = true;
        },
        close() {
          for (const t of timers) clearTimeout(t);
          timers.clear();
          for (const pair of pairs) {
            if (pair.idleTimer) clearTimeout(pair.idleTimer);
            pair.clientSock.destroy();
            pair.serverSock.destroy();
          }
          pairs.clear();
          return new Promise((r) =&gt; server.close(r));
        },
      });
    });
  });
}</code></pre>
<p>Lưu thành <code>chay/io-lab-2/khoi-dau/chay-curl.mjs</code>:</p>
<pre><code class="language-javascript">// Chay 3 lenh curl THAT len 2 worker + reverse proxy (Bai 2.4) roi tu dong moi server
// Cach dung: node chay/io-lab-2/khoi-dau/chay-curl.mjs
import { execFile } from 'node:child_process';
import { taoWorker } from './gateway.mjs';
import { taoReverseProxy } from './reverse-proxy.mjs';

const hardExit = setTimeout(() =&gt; {
  console.error('TIMEOUT: vuot qua 20s');
  process.exit(1);
}, 20000);
hardExit.unref();

function runCurl(args) {
  return new Promise((resolve) =&gt; {
    execFile(
      'curl',
      ['--noproxy', '127.0.0.1,localhost', ...args],
      { encoding: 'utf8', timeout: 5000 },
      (err, stdout) =&gt; {
        if (!err) {
          resolve({ code: 0, out: String(stdout ?? '').trim() });
        } else {
          resolve({ code: typeof err.code === 'number' ? err.code : 1, out: String(stdout ?? '').trim() });
        }
      },
    );
  });
}

const wA = await taoWorker({ name: 'worker-A', port: 19194, profile: 'prod' });
const wB = await taoWorker({ name: 'worker-B', port: 19195, profile: 'prod' });
const workers = [
  { name: 'worker-A', port: 19194 },
  { name: 'worker-B', port: 19195 },
];

const proxyOk = await taoReverseProxy({ listenPort: 19196, workers, mode: 'default' });
const proxyNoUpg = await taoReverseProxy({ listenPort: 19197, workers, mode: 'no-upgrade' });
const proxyBadRoute = await taoReverseProxy({ listenPort: 19198, workers, mode: 'bad-route' });
const proxyRR = await taoReverseProxy({ listenPort: 19193, workers, mode: 'round-robin' });

try {
  console.log('=== LENH 1 (curl) — DOC ENGINE.IO OPEN, KIEM 404/000 &amp; THU NANG CAP WS ===');
  const openRaw = (await runCurl(['-s', 'http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling'])).out;
  const openMasked = openRaw.replace(/"sid":"[^"]+"/, '"sid":"&lt;sid-ngau-nhien&gt;"');
  console.log(&#96;OPEN (19196 chuan)  : &#36;{openMasked}&#96;);

  const code404 = (
    await runCurl([
      '-s',
      '-o',
      '/dev/null',
      '-w',
      '%{http_code}',
      'http://127.0.0.1:19198/socket.io/?EIO=4&amp;transport=polling',
    ])
  ).out;
  console.log(&#96;Sai route (19198)   : HTTP &#36;{code404}&#96;);

  const dead = await runCurl([
    '-s',
    '-m',
    '2',
    '-o',
    '/dev/null',
    '-w',
    '%{http_code}',
    'http://127.0.0.1:19199/socket.io/?EIO=4&amp;transport=polling',
  ]);
  console.log(&#96;Cong chet (19199)   : HTTP &#36;{dead.out} (curl exit=&#36;{dead.code})&#96;);

  const openNoUpg = (await runCurl(['-s', 'http://127.0.0.1:19197/socket.io/?EIO=4&amp;transport=polling'])).out;
  const upgList = openNoUpg.match(/"upgrades":&#92;[[^&#92;]]*&#92;]/)?.[0] ?? '';
  console.log(&#96;Thieu Upgrade (OPEN): &#36;{upgList}  (OPEN van quang cao websocket!)&#96;);

  for (const [label, port] of [
    ['19196 chuan     ', 19196],
    ['19197 thieu Upg ', 19197],
  ]) {
    const st = (
      await runCurl([
        '-s',
        '-o',
        '/dev/null',
        '-m',
        '1',
        '-w',
        '%{http_code}',
        '-H',
        'Connection: Upgrade',
        '-H',
        'Upgrade: websocket',
        '-H',
        'Sec-WebSocket-Version: 13',
        '-H',
        'Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==',
        &#96;http://127.0.0.1:&#36;{port}/socket.io/?EIO=4&amp;transport=websocket&#96;,
      ])
    ).out;
    console.log(&#96;Thu WS Upgrade &#36;{label} =&gt; HTTP &#36;{st}&#96;);
  }

  console.log('');
  console.log('=== LENH 2 (curl) — KIEM STICKY: LAY 1 SID ROI GUI 6 POST (NOOP "6") ===');
  for (const [label, port] of [
    ['19193 round-robin', 19193],
    ['19196 sticky     ', 19196],
  ]) {
    const body = (await runCurl(['-s', &#96;http://127.0.0.1:&#36;{port}/socket.io/?EIO=4&amp;transport=polling&#96;])).out;
    const sid = JSON.parse(body.slice(1)).sid;
    const codes = [];
    for (let i = 0; i &lt; 6; i++) {
      const c = (
        await runCurl([
          '-s',
          '-X',
          'POST',
          '-d',
          '6',
          '-o',
          '/dev/null',
          '-w',
          '%{http_code}',
          &#96;http://127.0.0.1:&#36;{port}/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{sid}&#96;,
        ])
      ).out;
      codes.push(c);
    }
    console.log(&#96;&#36;{label} =&gt; &#36;{codes.join(' ')}&#96;);
  }

  console.log('');
  console.log('=== LENH 3 (curl) — KIEM AUTH KHONG CAN TRINH DUYET (44 vs 40) ===');
  for (const [label, token] of [
    ['Token sai (tok-gia)', 'tok-gia'],
    ['Token dung (tok-an)', 'tok-an'],
  ]) {
    const body = (await runCurl(['-s', 'http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling'])).out;
    const sid = JSON.parse(body.slice(1)).sid;
    const postRes = (
      await runCurl([
        '-s',
        '-X',
        'POST',
        '-H',
        'Content-Type: text/plain',
        '--data-binary',
        &#96;40&#36;{JSON.stringify({ token })}&#96;,
        &#96;http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{sid}&#96;,
      ])
    ).out;
    const pollRaw = (
      await runCurl(['-s', &#96;http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{sid}&#96;])
    ).out;
    const pollMasked = pollRaw.replace(/"sid":"[^"]+"/, '"sid":"&lt;sid-socketio&gt;"');
    console.log(&#96;&#36;{label} =&gt; POST="&#36;{postRes}" | GET tiep="&#36;{pollMasked}"&#96;);
  }
} finally {
  await Promise.all([
    proxyOk.close(),
    proxyNoUpg.close(),
    proxyBadRoute.close(),
    proxyRR.close(),
    wA.close(),
    wB.close(),
  ]);
}</code></pre>
<p>Lưu thành <code>chay/io-lab-2/khoi-dau/giu-song.mjs</code>:</p>
<pre><code class="language-javascript">// Giu song 2 worker + 4 cong reverse proxy (19193, 19196, 19197, 19198) de tu tay go lenh curl (Bai 2.4)
// Cach dung: node chay/io-lab-2/khoi-dau/giu-song.mjs   (bam Ctrl+C de dung sach)
import { taoWorker } from './gateway.mjs';
import { taoReverseProxy } from './reverse-proxy.mjs';

const wA = await taoWorker({ name: 'worker-A', port: 19194, profile: 'prod' });
const wB = await taoWorker({ name: 'worker-B', port: 19195, profile: 'prod' });
const workers = [
  { name: 'worker-A', port: 19194 },
  { name: 'worker-B', port: 19195 },
];

const proxyOk = await taoReverseProxy({ listenPort: 19196, workers, mode: 'default' });
const proxyNoUpg = await taoReverseProxy({ listenPort: 19197, workers, mode: 'no-upgrade' });
const proxyBadRoute = await taoReverseProxy({ listenPort: 19198, workers, mode: 'bad-route' });
const proxyRR = await taoReverseProxy({ listenPort: 19193, workers, mode: 'round-robin' });

console.log('=== DANG CHAY CUM 2 WORKER + REVERSE PROXY DE THU CURL THU CONG ===');
console.log('  19196 : proxy chuan (default — sticky + WS upgrade sau khi lam xong Nhiem vu 4)');
console.log('  19197 : proxy thieu Upgrade header (HTTP 400 khi thu WS Upgrade)');
console.log('  19198 : proxy sai route /socket.io/ (HTTP 404)');
console.log('  19193 : proxy round-robin khong sticky (xen ke 400/200)');
console.log('  19199 : cong dong (khong lang nghe -&gt; HTTP 000 / curl exit=7)');
console.log('Mo terminal thu 2 de go cac lenh curl. Bam Ctrl+C o day de dung sach.');

let closing = false;
async function shutdown() {
  if (closing) return;
  closing = true;
  console.log('&#92;nDang dong proxy va 2 worker...');
  await Promise.all([
    proxyOk.close(),
    proxyNoUpg.close(),
    proxyBadRoute.close(),
    proxyRR.close(),
    wA.close(),
    wB.close(),
  ]);
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);</code></pre>
<p>Lưu thành <code>chay/io-lab-2/khoi-dau/kiem-thu.mjs</code>:</p>
<pre><code class="language-javascript">// Bo chay kiem thu &amp; chan doan cho Lab chuong 2 — LabFlow Live Desk (Transport &amp; Upgrade)
// Cach dung: node kiem-thu.mjs &lt;1|2|3|4|5|6|all&gt; [--ping]
import http from 'node:http';
import { Server } from 'socket.io';
import { io as createClient } from 'socket.io-client';
import { taoProxyDemByte, taoProxyIdleVaNghen } from './proxy-tap.mjs';
import { taoWorker, PROD_HEARTBEAT, LAB_HEARTBEAT, MAX_SOCKET_BYTES } from './gateway.mjs';
import { taoReverseProxy } from './reverse-proxy.mjs';
import { doTangSocketIO, kiemTraOpenVaUpgrade, kiemTraSticky, kiemTraAuth } from './chan-doan.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const hardExit = setTimeout(() =&gt; {
  console.error('TIMEOUT: kiem-thu vuot qua 28s');
  process.exit(1);
}, 28000);
hardExit.unref();

const BROWSER_HEADERS = {
  cookie: 'backend_token=' + 'x'.repeat(190) + '; theme=dark',
  'user-agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
};

function httpUpload(baseUrl, buf) {
  return new Promise((resolve) =&gt; {
    const u = new URL('/api/uploads', baseUrl);
    const req = http.request(
      {
        hostname: u.hostname,
        port: Number(u.port),
        path: u.pathname,
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': buf.length },
      },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try {
            json = JSON.parse(text);
          } catch {}
          resolve({ status: res.statusCode ?? 0, json, text });
        });
      },
    );
    req.on('error', (err) =&gt; resolve({ status: 0, json: null, text: err.message }));
    req.write(buf);
    req.end();
  });
}

// ============================================================================
// TASK 1: CHAN DOAN 4 SU CO TREN BAN KHOI DAU
// ============================================================================
async function task1() {
  console.log('=== TASK 1: CHAN DOAN 4 SU CO TRANSPORT TREN BAN KHOI DAU ===');

  // Su co 1: Heartbeat vs proxy idle 5s &amp; nghen 4G 1.5s
  const wHb = await taoWorker({ name: 'hb-diag', port: 19171, profile: 'lab' });
  const idleProxy = await taoProxyIdleVaNghen(19171, 19172, { idleTimeoutMs: 2500 });
  const cIdle = createClient('http://127.0.0.1:19172', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  let idleReason = 'still-open';
  cIdle.on('disconnect', (r) =&gt; {
    idleReason = r;
  });
  await new Promise((r) =&gt; cIdle.once('connect', r));
  await sleep(3100);
  cIdle.close();
  await idleProxy.close();
  await wHb.close();
  console.log(
    &#96;[Su co 1 - Heartbeat] PROD=&#36;{PROD_HEARTBEAT.pingInterval}/&#36;{PROD_HEARTBEAT.pingTimeout}ms | LAB=&#36;{LAB_HEARTBEAT.pingInterval}/&#36;{LAB_HEARTBEAT.pingTimeout}ms | sau proxy idle 2.5s =&gt; client="&#36;{idleReason}"&#96;,
  );

  // Su co 2: Reverse proxy 2 worker (sticky &amp; WS upgrade)
  const engErrors = [];
  const wA = await taoWorker({
    name: 'worker-A',
    port: 19173,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'engine_error') engErrors.push(e);
    },
  });
  const wB = await taoWorker({
    name: 'worker-B',
    port: 19174,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'engine_error') engErrors.push(e);
    },
  });
  const proxy = await taoReverseProxy({
    listenPort: 19175,
    workers: [
      { name: 'worker-A', port: 19173 },
      { name: 'worker-B', port: 19174 },
    ],
  });

  const cPoll = createClient('http://127.0.0.1:19175', {
    transports: ['polling', 'websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
    extraHeaders: { 'x-client-ip': '10.0.0.1' },
  });
  const pollRes = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve({ ok: false, err: 'timeout' }), 2000);
    t.unref();
    cPoll.once('connect', () =&gt; {
      clearTimeout(t);
      resolve({ ok: true, transport: cPoll.io.engine.transport.name });
    });
    cPoll.once('connect_error', (err) =&gt; {
      clearTimeout(t);
      resolve({ ok: false, err: err.message });
    });
  });
  const stickyReport = await kiemTraSticky('http://127.0.0.1:19175', 6);
  const openReport = await kiemTraOpenVaUpgrade('http://127.0.0.1:19175');
  cPoll.close();

  // Su co 4: Binary payload &amp; maxHttpBufferSize + POST /api/uploads
  const upRes = await httpUpload('http://127.0.0.1:19173', Buffer.alloc(1024, 7));
  const cBin = createClient('http://127.0.0.1:19173', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  await new Promise((r) =&gt; cBin.once('connect', r));
  const recvType = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve('timeout'), 1500);
    t.unref();
    cBin.once('thumb:recv', (data) =&gt; {
      clearTimeout(t);
      resolve(Buffer.isBuffer(data) ? &#96;Buffer(&#36;{data.length}B)&#96; : &#96;&#36;{typeof data}(&#36;{String(data).length} chars)&#96;);
    });
    cBin.emit('thumb:send', Buffer.alloc(1024, 42));
  });
  cBin.close();

  await proxy.close();
  await wA.close();
  await wB.close();

  console.log(
    &#96;[Su co 2 - Proxy 2W ] connect=&#36;{pollRes.ok ? 'OK' : &#96;FAIL("&#36;{pollRes.err}")&#96;} | engineErrors=&#36;{engErrors.length} (&#36;{engErrors[0]?.message ?? 'none'}) | wsUpgradeHTTP=&#36;{openReport.wsUpgradeStatus}&#96;,
  );
  console.log(
    &#96;[Su co 3 - Chan doan] kiemTraSticky statuses=[&#36;{stickyReport.statuses.join(',')}] sticky=&#36;{stickyReport.sticky} | openParsed=&#36;{Boolean(openReport.open)}&#96;,
  );
  console.log(
    &#96;[Su co 4 - Binary   ] maxHttpBufferSize=&#36;{MAX_SOCKET_BYTES} B | thumb:recv=&#36;{recvType} | POST /api/uploads HTTP=&#36;{upRes.status}&#96;,
  );
  return true;
}

// Tai hien truc tiep Su co 1 (--ping): rớt im lang "transport close" do pingInterval &gt; proxy idle
// tren ca WebSocket lan Polling, va ngat nham "ping timeout" do nghen 4G 1.5s &gt; pingTimeout
async function task1Ping() {
  console.log(
    &#96;=== TASK 1 (--ping): TAI HIEN SU CO NHIP TIM (LAB=&#36;{LAB_HEARTBEAT.pingInterval}/&#36;{LAB_HEARTBEAT.pingTimeout}ms) ===&#96;,
  );

  async function runIdleProbe(transport, srvPort, proxyPort) {
    let srvReason = 'still-open';
    const w = await taoWorker({
      name: &#96;idle-&#36;{transport}&#96;,
      port: srvPort,
      profile: 'lab',
      onEvent: (e) =&gt; {
        if (e.type === 'disconnect' &amp;&amp; srvReason === 'still-open') srvReason = e.reason;
      },
    });
    const p = await taoProxyIdleVaNghen(srvPort, proxyPort, { idleTimeoutMs: 2500 });
    const c = createClient(&#96;http://127.0.0.1:&#36;{proxyPort}&#96;, {
      transports: [transport],
      auth: { token: 'tok-an' },
      reconnection: false,
    });
    let cliReason = 'still-open';
    let elapsedMs = 0;
    let tConnect = 0;
    let doneResolve;
    const done = new Promise((r) =&gt; (doneResolve = r));
    c.on('disconnect', (r) =&gt; {
      if (cliReason === 'still-open') {
        cliReason = r;
        elapsedMs = Date.now() - tConnect;
        doneResolve();
      }
    });
    await new Promise((r) =&gt; c.once('connect', r));
    tConnect = Date.now();
    await Promise.race([done, sleep(3200)]);
    await sleep(100);
    const idleKills = p.getIdleKills();
    const finalCli = cliReason;
    const finalSrv = srvReason;
    c.close();
    await p.close();
    await w.close();
    return { transport, cliReason: finalCli, srvReason: finalSrv, idleKills, elapsedSec: (elapsedMs / 1000).toFixed(1) };
  }

  const [wsIdle, pollIdle, stallRes] = await Promise.all([
    runIdleProbe('websocket', 19171, 19172),
    runIdleProbe('polling', 19173, 19174),
    (async () =&gt; {
      let srvReason = 'still-open';
      const w = await taoWorker({
        name: 'stall-diag',
        port: 19175,
        profile: 'lab',
        pingInterval: 1000,
        pingTimeout: LAB_HEARTBEAT.pingTimeout,
        onEvent: (e) =&gt; {
          if (e.type === 'disconnect' &amp;&amp; srvReason === 'still-open') srvReason = e.reason;
        },
      });
      const p = await taoProxyIdleVaNghen(19175, 19176, { idleTimeoutMs: 0 });
      const c = createClient('http://127.0.0.1:19176', {
        transports: ['websocket'],
        auth: { token: 'tok-an' },
        reconnection: false,
      });
      let cliReason = 'still-open';
      c.on('disconnect', (r) =&gt; {
        if (cliReason === 'still-open') cliReason = r;
      });
      await new Promise((r) =&gt; c.once('connect', r));
      await sleep(300);
      await p.stallFor(1500);
      await sleep(600);
      const finalCli = cliReason;
      const finalSrv = srvReason;
      c.close();
      await p.close();
      await w.close();
      return { cliReason: finalCli, srvReason: finalSrv };
    })(),
  ]);

  console.log(
    &#96;[Idle 2.5s / WebSocket] idleKills=&#36;{wsIdle.idleKills} | client="&#36;{wsIdle.cliReason}" | server="&#36;{wsIdle.srvReason}"&#36;{wsIdle.cliReason !== 'still-open' ? &#96; (sau ~&#36;{wsIdle.elapsedSec}s)&#96; : ''}&#96;,
  );
  console.log(
    &#96;[Idle 2.5s / Polling  ] idleKills=&#36;{pollIdle.idleKills} | client="&#36;{pollIdle.cliReason}" | server="&#36;{pollIdle.srvReason}"&#36;{pollIdle.cliReason !== 'still-open' ? &#96; (sau ~&#36;{pollIdle.elapsedSec}s)&#96; : ''}&#96;,
  );
  console.log(
    &#96;[Nghen 4G 1.5s / WS   ] pingTimeout=&#36;{LAB_HEARTBEAT.pingTimeout}ms =&gt; client="&#36;{stallRes.cliReason}" | server="&#36;{stallRes.srvReason}"&#96;,
  );
  return true;
}

// ============================================================================
// TASK 2: DO THAT OVERHEAD BYTE TCP &amp; DO TRE RTT (BAI 2.1)
// ============================================================================
async function doTrenDay(transport, kieu, srvPort, proxyPort) {
  const srv = http.createServer();
  const io = new Server(srv);
  let sock;
  io.on('connection', (s) =&gt; {
    sock = s;
  });
  await new Promise((r) =&gt; srv.listen(srvPort, '127.0.0.1', r));
  const proxy = await taoProxyDemByte(srvPort, proxyPort);

  const client = createClient(&#96;http://127.0.0.1:&#36;{proxyPort}&#96;, {
    transports: [transport],
    extraHeaders: BROWSER_HEADERS,
    reconnection: false,
  });
  let got = 0;
  client.on('m', () =&gt; got++);
  await new Promise((r) =&gt; client.once('connect', r));
  await sleep(150);

  proxy.startCounting();
  if (kieu === 'don-cuc') {
    for (let i = 0; i &lt; 20; i++) sock.emit('m', { i, t: 'hello world' });
    await sleep(250);
  } else {
    for (let i = 0; i &lt; 20; i++) {
      sock.emit('m', { i, t: 'hello world' });
      await sleep(90);
    }
    await sleep(150);
  }
  proxy.stopCounting();
  const stats = proxy.getStats();

  client.close();
  await proxy.close();
  await new Promise((r) =&gt; io.close(r));
  return { transport, kieu, ...stats, got, perMsg: Math.round(stats.totalBytes / Math.max(got, 1)) };
}

async function doDoTre(transport, srvPort, proxyPort) {
  const srv = http.createServer();
  const io = new Server(srv);
  let sock;
  io.on('connection', (s) =&gt; {
    sock = s;
    s.on('echo', (d, ack) =&gt; ack?.(d));
  });
  await new Promise((r) =&gt; srv.listen(srvPort, '127.0.0.1', r));
  const proxy = await taoProxyDemByte(srvPort, proxyPort, { delayMs: 50 }); // RTT = 100 ms

  const client = createClient(&#96;http://127.0.0.1:&#36;{proxyPort}&#96;, {
    transports: [transport],
    reconnection: false,
  });
  await new Promise((r) =&gt; client.once('connect', r));
  await sleep(180);

  // 1) emit + ack (3 luot lay trung binh)
  let sumAck = 0;
  for (let i = 0; i &lt; 3; i++) {
    const t0 = Date.now();
    await new Promise((r) =&gt; client.emit('echo', { i }, r));
    sumAck += Date.now() - t0;
    await sleep(140);
  }
  const avgAck = Math.round(sumAck / 3);

  // 2) 2 tin server day xuong cach nhau 10 ms
  const arr = [];
  const tStart = Date.now();
  const got2 = new Promise((resolve) =&gt; {
    client.on('burst2', () =&gt; {
      arr.push(Date.now() - tStart);
      if (arr.length === 2) resolve();
    });
  });
  sock.emit('burst2', 1);
  await sleep(10);
  sock.emit('burst2', 2);
  await got2;

  client.close();
  await proxy.close();
  await new Promise((r) =&gt; io.close(r));
  return { transport, avgAck, msg1Ms: arr[0], msg2Ms: arr[1], gapMs: arr[1] - arr[0] };
}

async function task2() {
  console.log('=== TASK 2: DO OVERHEAD BYTE TCP &amp; DO TRE RTT (POLLING VS WEBSOCKET) ===');

  const engPoll = await doTangSocketIO('polling', 19177, 20);
  const engWs = await doTangSocketIO('websocket', 19178, 20);
  console.log(
    &#96;[Tang Socket.IO] polling=&#36;{engPoll.bytesFromServer} B (&#36;{engPoll.msgsReceived}/20) | websocket=&#36;{engWs.bytesFromServer} B (&#36;{engWs.msgsReceived}/20)&#96;,
  );

  const wirePollBurst = await doTrenDay('polling', 'don-cuc', 19177, 19178);
  const wireWsBurst = await doTrenDay('websocket', 'don-cuc', 19177, 19178);
  const wirePollSparse = await doTrenDay('polling', 'thua', 19177, 19178);
  const wireWsSparse = await doTrenDay('websocket', 'thua', 19177, 19178);

  const fmt = (r) =&gt;
    &#96;&#36;{r.transport.padEnd(9)} &#36;{r.kieu.padEnd(7)} | up=&#36;{String(r.upBytes).padStart(5)} B | down=&#36;{String(r.downBytes).padStart(5)} B | tong=&#36;{String(r.totalBytes).padStart(5)} B (~&#36;{String(r.perMsg).padStart(3)} B/tin, &#36;{r.got}/20)&#96;;
  console.log(&#96;[Tren day TCP]   &#36;{fmt(wirePollBurst)}&#96;);
  console.log(&#96;[Tren day TCP]   &#36;{fmt(wireWsBurst)}&#96;);
  console.log(&#96;[Tren day TCP]   &#36;{fmt(wirePollSparse)}&#96;);
  console.log(&#96;[Tren day TCP]   &#36;{fmt(wireWsSparse)}&#96;);

  const ratioBurst = (wirePollBurst.totalBytes / wireWsBurst.totalBytes).toFixed(1);
  const ratioSparse = (wirePollSparse.totalBytes / wireWsSparse.totalBytes).toFixed(1);
  console.log(&#96;[Ti le overhead] don-cuc: polling/ws = &#36;{ratioBurst}x | thua: polling/ws = &#36;{ratioSparse}x&#96;);

  const latPoll = await doDoTre('polling', 19179, 19180);
  const latWs = await doDoTre('websocket', 19179, 19180);
  console.log(
    &#96;[RTT gia lap 100ms] polling   emit+ack~&#36;{latPoll.avgAck}ms | 2 tin cach 10ms: tin1~&#36;{latPoll.msg1Ms}ms, tin2~&#36;{latPoll.msg2Ms}ms (lech ~&#36;{latPoll.gapMs}ms)&#96;,
  );
  console.log(
    &#96;[RTT gia lap 100ms] websocket emit+ack~&#36;{latWs.avgAck}ms | 2 tin cach 10ms: tin1~&#36;{latWs.msg1Ms}ms, tin2~&#36;{latWs.msg2Ms}ms (lech ~&#36;{latWs.gapMs}ms)&#96;,
  );

  const ok =
    engPoll.bytesFromServer &gt; 0 &amp;&amp;
    engPoll.bytesFromServer === engWs.bytesFromServer &amp;&amp;
    engPoll.msgsReceived === 20 &amp;&amp;
    engWs.msgsReceived === 20 &amp;&amp;
    wirePollSparse.totalBytes &gt; wireWsSparse.totalBytes * 10 &amp;&amp;
    wirePollSparse.totalBytes &gt; wirePollBurst.totalBytes * 3 &amp;&amp;
    latPoll.gapMs &gt; latWs.gapMs + 50;

  console.log(&#96;KQ Task 2: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

function docOpenPacket(baseUrl) {
  return new Promise((resolve) =&gt; {
    const u = new URL('/socket.io/?EIO=4&amp;transport=polling', baseUrl);
    const req = http.get(
      { hostname: u.hostname, port: Number(u.port), path: u.pathname + u.search },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          const body = Buffer.concat(chunks).toString('utf8');
          if (res.statusCode === 200 &amp;&amp; body.startsWith('0{')) {
            try {
              return resolve(JSON.parse(body.slice(1)));
            } catch {}
          }
          resolve(null);
        });
      },
    );
    req.on('error', () =&gt; resolve(null));
  });
}

// ============================================================================
// TASK 3: PINGINTERVAL &amp; PINGTIMEOUT VS PROXY IDLE &amp; NGHEN 4G (BAI 2.2)
// ============================================================================
async function task3() {
  console.log('=== TASK 3: PINGINTERVAL &amp; PINGTIMEOUT (PROXY IDLE 5S &amp; NGHEN 4G 1.5S) ===');

  // 3.1: Kiem tra goi OPEN cua cau hinh production (25s / 60s)
  const wProd = await taoWorker({ name: 'prod-check', port: 19181, profile: 'prod' });
  const openJson = await docOpenPacket('http://127.0.0.1:19181');
  await wProd.close();
  const okProd = openJson?.pingInterval === 25000 &amp;&amp; openJson?.pingTimeout === 60000;
  console.log(
    &#96;[3.1 OPEN prod ] pingInterval=&#36;{openJson?.pingInterval ?? 'none'}ms | pingTimeout=&#36;{openJson?.pingTimeout ?? 'none'}ms | maxDetect=&#36;{(openJson?.pingInterval ?? 0) + (openJson?.pingTimeout ?? 0)}ms&#96;,
  );

  // Chay song song 3.2 (idle proxy 5s), 3.3 (nghen 4G 1.5s), 3.4 (dong bang han -&gt; ping timeout)
  const [resIdle, resStall, resDead] = await Promise.all([
    // 3.2: Song qua proxy idleTimeout = 5000 ms trong 6200 ms (0 lan rot)
    (async () =&gt; {
      const w = await taoWorker({ name: 'hb-idle', port: 19181, profile: 'lab' });
      const p = await taoProxyIdleVaNghen(19181, 19182, { idleTimeoutMs: 5000 });
      const c = createClient('http://127.0.0.1:19182', {
        transports: ['websocket'],
        auth: { token: 'tok-an' },
        reconnection: false,
      });
      let drops = 0;
      let lastReason = 'none';
      c.on('disconnect', (r) =&gt; {
        drops++;
        lastReason = r;
      });
      await new Promise((r) =&gt; c.once('connect', r));
      await sleep(6200);
      const stillConnected = c.connected;
      const dropsBeforeClose = drops;
      const reasonBeforeClose = lastReason;
      c.close();
      await p.close();
      await w.close();
      return { ok: stillConnected &amp;&amp; dropsBeforeClose === 0, drops: dropsBeforeClose, lastReason: reasonBeforeClose, idleKills: p.getIdleKills() };
    })(),

    // 3.3: Song qua dot nghen mang 4G 1500 ms (dat pingInterval=1000ms de chac chan co 1 PING roi giua dot nghen, dung dung LAB_HEARTBEAT.pingTimeout cua hoc vien)
    (async () =&gt; {
      const w = await taoWorker({
        name: 'hb-stall',
        port: 19183,
        profile: 'lab',
        pingInterval: 1000,
        pingTimeout: LAB_HEARTBEAT.pingTimeout,
      });
      const p = await taoProxyIdleVaNghen(19183, 19184, { idleTimeoutMs: 0 });
      const c = createClient('http://127.0.0.1:19184', {
        transports: ['websocket'],
        auth: { token: 'tok-an' },
        reconnection: false,
      });
      let dropped = false;
      let reason = 'none';
      c.on('disconnect', (r) =&gt; {
        dropped = true;
        reason = r;
      });
      await new Promise((r) =&gt; c.once('connect', r));
      await sleep(300);
      await p.stallFor(1500);
      await sleep(600);
      const alive = c.connected &amp;&amp; !dropped;
      const reasonBeforeClose = reason;
      c.close();
      await p.close();
      await w.close();
      return { ok: alive, dropped, reason: reasonBeforeClose };
    })(),

    // 3.4: Client mat mang han (freezeAll) -&gt; server phat hien "ping timeout" trong &lt;= pingInterval + pingTimeout + 1s
    (async () =&gt; {
      let srvReason = 'none';
      let elapsedMs = 0;
      let tFreeze = 0;
      let doneResolve;
      const donePromise = new Promise((r) =&gt; (doneResolve = r));
      const w = await taoWorker({
        name: 'hb-dead',
        port: 19185,
        profile: 'lab',
        onEvent: (e) =&gt; {
          if (e.type === 'disconnect') {
            srvReason = e.reason;
            elapsedMs = Date.now() - tFreeze;
            doneResolve();
          }
        },
      });
      const p = await taoProxyIdleVaNghen(19185, 19186, { idleTimeoutMs: 0 });
      const c = createClient('http://127.0.0.1:19186', {
        transports: ['websocket'],
        auth: { token: 'tok-an' },
        reconnection: false,
      });
      await new Promise((r) =&gt; c.once('connect', r));
      tFreeze = Date.now();
      p.freezeAll();
      await Promise.race([donePromise, sleep(6500)]);
      c.close();
      await p.close();
      await w.close();
      const maxExpected = LAB_HEARTBEAT.pingInterval + LAB_HEARTBEAT.pingTimeout + 1000;
      const ok = srvReason === 'ping timeout' &amp;&amp; elapsedMs &gt;= LAB_HEARTBEAT.pingTimeout - 200 &amp;&amp; elapsedMs &lt;= maxExpected;
      return { ok, srvReason, elapsedSec: (elapsedMs / 1000).toFixed(1) };
    })(),
  ]);

  console.log(
    &#96;[3.2 Idle 5.0s ] giu song 6.2s: drops=&#36;{resIdle.drops} | idleKills=&#36;{resIdle.idleKills} | reason="&#36;{resIdle.lastReason}"&#96;,
  );
  console.log(
    &#96;[3.3 Nghen 1.5s] qua nghen 4G 1.5s: songSot=&#36;{resStall.ok} | reason="&#36;{resStall.reason}"&#96;,
  );
  const minTheory = (LAB_HEARTBEAT.pingTimeout / 1000).toFixed(1);
  const maxTheory = ((LAB_HEARTBEAT.pingInterval + LAB_HEARTBEAT.pingTimeout) / 1000).toFixed(1);
  const maxAccept = ((LAB_HEARTBEAT.pingInterval + LAB_HEARTBEAT.pingTimeout + 1000) / 1000).toFixed(1);
  console.log(
    &#96;[3.4 Mat mang  ] dong bang han: server="&#36;{resDead.srvReason}" sau ~&#36;{resDead.elapsedSec}s (ly thuyet &#36;{minTheory}s..&#36;{maxTheory}s, chap nhan &lt;= &#36;{maxAccept}s)&#96;,
  );

  const ok = okProd &amp;&amp; resIdle.ok &amp;&amp; resStall.ok &amp;&amp; resDead.ok;
  console.log(&#96;KQ Task 3: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

// ============================================================================
// TASK 4: STICKY SESSIONS &amp; WEBSOCKET UPGRADE SAU 2 WORKER (BAI 2.3)
// ============================================================================
async function task4() {
  console.log('=== TASK 4: STICKY SESSIONS &amp; WEBSOCKET UPGRADE TREN CUM 2 WORKER ===');

  const engErrors = [];
  const wA = await taoWorker({
    name: 'worker-A',
    port: 19185,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'engine_error') engErrors.push(e);
    },
  });
  const wB = await taoWorker({
    name: 'worker-B',
    port: 19186,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'engine_error') engErrors.push(e);
    },
  });
  const workers = [
    { name: 'worker-A', port: 19185 },
    { name: 'worker-B', port: 19186 },
  ];

  // 4.1: Doi chieu: khong sticky (round-robin) + ep websocket van noi duoc (nhung mat fallback polling)
  const proxyRR = await taoReverseProxy({ listenPort: 19187, workers, mode: 'round-robin' });
  const cWsRR = createClient('http://127.0.0.1:19187', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  const wsOnlyRR = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve(false), 2000);
    t.unref();
    cWsRR.once('connect', () =&gt; {
      clearTimeout(t);
      resolve(true);
    });
    cWsRR.once('connect_error', () =&gt; {
      clearTimeout(t);
      resolve(false);
    });
  });
  cWsRR.close();
  await proxyRR.close();
  console.log(&#96;[4.1 Doi chieu ] round-robin + transports:['websocket'] =&gt; connect=&#36;{wsOnlyRR} (1 request duy nhat, mat duong lui polling)&#96;);

  // 4.2: Reverse proxy cua hoc vien (default mode) — phai sticky + ho tro WS upgrade
  const proxy = await taoReverseProxy({ listenPort: 19188, workers, mode: 'default' });

  // Client A (mac dinh: polling -&gt; upgrade websocket)
  const cDef = createClient('http://127.0.0.1:19188', {
    transports: ['polling', 'websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
    extraHeaders: { 'x-client-ip': '10.0.0.1' },
  });
  let initT = 'none';
  let upgradedTo = 'none';
  cDef.io.on('open', () =&gt; {
    initT = cDef.io.engine.transport.name;
    cDef.io.engine.once('upgrade', (tr) =&gt; {
      upgradedTo = tr.name;
    });
  });
  const defRes = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve({ ok: false, err: 'timeout' }), 2500);
    t.unref();
    cDef.once('connect', () =&gt; {
      if (upgradedTo === 'websocket') {
        clearTimeout(t);
        resolve({ ok: true, initT });
        return;
      }
      cDef.io.engine.once('upgrade', (tr) =&gt; {
        upgradedTo = tr.name;
        clearTimeout(t);
        resolve({ ok: true, initT });
      });
      setTimeout(() =&gt; {
        clearTimeout(t);
        resolve({ ok: true, initT });
      }, 600).unref();
    });
    cDef.once('connect_error', (err) =&gt; {
      clearTimeout(t);
      resolve({ ok: false, err: err.message });
    });
  });
  const ackDef = defRes.ok ? await new Promise((r) =&gt; cDef.emit('ping:worker', { seq: 1 }, r)) : null;
  cDef.close();

  // Client B (ep polling-only, gui 5 ack lien tiep -&gt; tat ca phai ve cung 1 worker, 0 loi 400)
  const cPoll = createClient('http://127.0.0.1:19188', {
    transports: ['polling'],
    auth: { token: 'tok-binh' },
    reconnection: false,
    extraHeaders: { 'x-client-ip': '10.0.0.2' },
  });
  const pollConnected = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve(false), 2000);
    t.unref();
    cPoll.once('connect', () =&gt; {
      clearTimeout(t);
      resolve(true);
    });
    cPoll.once('connect_error', () =&gt; {
      clearTimeout(t);
      resolve(false);
    });
  });
  const pollWorkers = [];
  if (pollConnected) {
    for (let seq = 1; seq &lt;= 5; seq++) {
      const r = await new Promise((res) =&gt; cPoll.emit('ping:worker', { seq }, res));
      pollWorkers.push(r.worker);
    }
  }
  cPoll.close();

  // Client C voi nhieu IP khac nhau de xac nhan phan tai duoc ca 2 worker (khong hardcode luon ve worker-A)
  const seenWorkers = new Set();
  for (const ip of ['10.0.0.1', '10.0.0.2', '10.0.0.3', '10.0.0.4', '10.0.0.5', '10.0.0.6']) {
    const c = createClient('http://127.0.0.1:19188', {
      transports: ['polling'],
      auth: { token: 'tok-an' },
      reconnection: false,
      extraHeaders: { 'x-client-ip': ip },
    });
    const okC = await new Promise((res) =&gt; {
      const t = setTimeout(() =&gt; res(false), 1500);
      t.unref();
      c.once('connect', () =&gt; {
        clearTimeout(t);
        res(true);
      });
      c.once('connect_error', () =&gt; {
        clearTimeout(t);
        res(false);
      });
    });
    if (okC) {
      const r = await new Promise((res) =&gt; c.emit('ping:worker', { seq: 0 }, res));
      seenWorkers.add(r.worker);
    }
    c.close();
  }

  await proxy.close();
  await wA.close();
  await wB.close();

  const pollUnique = [...new Set(pollWorkers)];
  const sortedSeen = [...seenWorkers].sort();
  console.log(
    &#96;[4.2 Mac dinh  ] connect=&#36;{defRes.ok} | banDau=&#36;{defRes.initT ?? 'none'} -&gt; nangCap=&#36;{upgradedTo} | worker=&#36;{ackDef?.worker ?? 'none'}&#96;,
  );
  console.log(
    &#96;[4.3 Polling 5x] connect=&#36;{pollConnected} | 5 ack ve=[&#36;{pollUnique.join(',')}] (so worker=&#36;{pollUnique.length}) | engineErrors=&#36;{engErrors.length}&#96;,
  );
  console.log(&#96;[4.4 Phan tai  ] 6 IP khac nhau phan bo vao=[&#36;{sortedSeen.join(',')}] (&#36;{sortedSeen.length}/2 worker)&#96;);

  const ok =
    wsOnlyRR &amp;&amp;
    defRes.ok &amp;&amp;
    upgradedTo === 'websocket' &amp;&amp;
    pollConnected &amp;&amp;
    pollWorkers.length === 5 &amp;&amp;
    pollUnique.length === 1 &amp;&amp;
    engErrors.length === 0 &amp;&amp;
    sortedSeen.length === 2;

  console.log(&#96;KQ Task 4: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

// ============================================================================
// TASK 5: CHAN DOAN TRANSPORT KHONG CAN TRINH DUYET (BAI 2.4)
// ============================================================================
async function task5() {
  console.log('=== TASK 5: 3 PHEP CHAN DOAN WIRE (OPEN+UPGRADE, STICKY, AUTH) ===');

  const wA = await taoWorker({ name: 'worker-A', port: 19189, profile: 'prod' });
  const wB = await taoWorker({ name: 'worker-B', port: 19190, profile: 'prod' });
  const workers = [
    { name: 'worker-A', port: 19189 },
    { name: 'worker-B', port: 19190 },
  ];

  const pOk = await taoReverseProxy({ listenPort: 19191, workers, mode: 'default' });
  const pNoUpg = await taoReverseProxy({ listenPort: 19192, workers, mode: 'no-upgrade' });
  const pBadRoute = await taoReverseProxy({ listenPort: 19193, workers, mode: 'bad-route' });
  const pRR = await taoReverseProxy({ listenPort: 19194, workers, mode: 'round-robin' });

  // Command 1: OPEN + Upgrade 101 vs 400 + 404 + dead port 000
  const c1Ok = await kiemTraOpenVaUpgrade('http://127.0.0.1:19191');
  const c1NoUpg = await kiemTraOpenVaUpgrade('http://127.0.0.1:19192');
  const c1BadRoute = await kiemTraOpenVaUpgrade('http://127.0.0.1:19193');
  const c1Dead = await kiemTraOpenVaUpgrade('http://127.0.0.1:19199');

  // Command 2: Sticky check tren round-robin (phai bat duoc 400 xen ke!) va tren sticky (toan 200)
  const c2RR = await kiemTraSticky('http://127.0.0.1:19194', 6);
  const c2Ok = await kiemTraSticky('http://127.0.0.1:19191', 6);

  // Command 3: Auth check voi token sai (44) va token dung (40)
  const c3Bad = await kiemTraAuth('http://127.0.0.1:19191', 'tok-gia');
  const c3Good = await kiemTraAuth('http://127.0.0.1:19191', 'tok-an');
  const c3GoodMasked = c3Good.packet.replace(/"sid":"[^"]+"/, '"sid":"&lt;sid-socketio&gt;"');

  await Promise.all([pOk.close(), pNoUpg.close(), pBadRoute.close(), pRR.close(), wA.close(), wB.close()]);

  console.log(
    &#96;[Lenh 1 - OPEN ] chuan: HTTP=&#36;{c1Ok.status} ping=&#36;{c1Ok.open?.pingInterval}/&#36;{c1Ok.open?.pingTimeout} maxPayload=&#36;{c1Ok.open?.maxPayload} wsUpgrade=&#36;{c1Ok.wsUpgradeStatus}&#96;,
  );
  console.log(
    &#96;[Lenh 1 - Loi  ] thieuUpgrade: OPEN.upgrades=&#36;{JSON.stringify(c1NoUpg.open?.upgrades ?? [])} nhung wsUpgrade=&#36;{c1NoUpg.wsUpgradeStatus} | saiRoute=&#36;{c1BadRoute.status} | congChet=&#36;{c1Dead.status}&#96;,
  );
  console.log(
    &#96;[Lenh 2 - Sticky] round-robin=[&#36;{c2RR.statuses.join(',')}] sticky=&#36;{c2RR.sticky} | daVa=[&#36;{c2Ok.statuses.join(',')}] sticky=&#36;{c2Ok.sticky}&#96;,
  );
  console.log(
    &#96;[Lenh 3 - Auth ] token sai: POST="&#36;{c3Bad.postBody}" GET="&#36;{c3Bad.packet}" | token dung: POST="&#36;{c3Good.postBody}" GET="&#36;{c3GoodMasked}"&#96;,
  );

  const ok =
    c1Ok.status === 200 &amp;&amp;
    c1Ok.open?.pingInterval === 25000 &amp;&amp;
    c1Ok.open?.pingTimeout === 60000 &amp;&amp;
    c1Ok.open?.maxPayload === MAX_SOCKET_BYTES &amp;&amp;
    c1Ok.wsUpgradeStatus === 101 &amp;&amp;
    c1NoUpg.wsUpgradeStatus === 400 &amp;&amp;
    c1BadRoute.status === 404 &amp;&amp;
    c1Dead.status === 0 &amp;&amp;
    c2RR.sidObtained &amp;&amp;
    c2RR.sticky === false &amp;&amp;
    c2RR.statuses.includes(400) &amp;&amp;
    c2Ok.sticky === true &amp;&amp;
    c3Bad.postBody === 'ok' &amp;&amp;
    c3Bad.rejected &amp;&amp;
    c3Good.postBody === 'ok' &amp;&amp;
    c3Good.accepted;

  console.log(&#96;KQ Task 5: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

// ============================================================================
// TASK 6: BINARY PAYLOAD, MAXHTTPBUFFERSIZE 100 KB &amp; HTTP UPLOAD (BAI 2.5)
// ============================================================================
async function doBinary(transport, srvPort, proxyPort) {
  const w = await taoWorker({ name: &#96;bin-&#36;{transport}&#96;, port: srvPort, profile: 'prod' });
  const proxy = await taoProxyDemByte(srvPort, proxyPort);

  const client = createClient(&#96;http://127.0.0.1:&#36;{proxyPort}&#96;, {
    transports: [transport],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  await new Promise((r) =&gt; client.once('connect', r));
  await sleep(150);

  let received = null;
  const gotPromise = new Promise((resolve) =&gt; {
    const t = setTimeout(resolve, 1500);
    t.unref();
    client.once('thumb:recv', (data) =&gt; {
      clearTimeout(t);
      received = data;
      resolve();
    });
  });

  proxy.startCounting();
  client.emit('thumb:send', Buffer.alloc(1024, 42));
  await gotPromise;
  await sleep(150);
  proxy.stopCounting();

  const stats = proxy.getStats();
  client.close();
  await proxy.close();
  await w.close();

  const hasBase64 = stats.downSample.includes('bKioqKioq');
  const hasPlaceholder = stats.downSample.includes('451-["thumb:recv",{"_placeholder":true,"num":0}]');
  return {
    transport,
    isBuffer: Buffer.isBuffer(received),
    recvLen: received?.length ?? 0,
    firstByte: received?.[0] ?? null,
    downBytes: stats.downBytes,
    hasPlaceholder,
    hasBase64,
  };
}

async function task6() {
  console.log('=== TASK 6: BINARY PAYLOAD, MAXHTTPBUFFERSIZE 100 KB &amp; HTTP UPLOAD ===');

  const binWs = await doBinary('websocket', 19192, 19193);
  const binPoll = await doBinary('polling', 19192, 19193);

  console.log(
    &#96;[6.1 WebSocket ] nhan=&#36;{binWs.isBuffer ? 'Buffer' : 'KHONG-PHAI-BUFFER'} &#36;{binWs.recvLen}B (byte0=&#36;{binWs.firstByte}) | day server-&gt;client=&#36;{binWs.downBytes} B | placeholder451=&#36;{binWs.hasPlaceholder} | base64=&#36;{binWs.hasBase64}&#96;,
  );
  console.log(
    &#96;[6.2 Polling   ] nhan=&#36;{binPoll.isBuffer ? 'Buffer' : 'KHONG-PHAI-BUFFER'} &#36;{binPoll.recvLen}B (byte0=&#36;{binPoll.firstByte}) | day server-&gt;client=&#36;{binPoll.downBytes} B | placeholder451=&#36;{binPoll.hasPlaceholder} | base64=&#36;{binPoll.hasBase64}&#96;,
  );

  // 6.3: Gui payload vuot tran 100 KB (250 KB) -&gt; bi cat ket noi, handler thumb:send KHONG chay
  let srvDiscReason = 'none';
  const w = await taoWorker({
    name: 'bin-guard',
    port: 19192,
    profile: 'prod',
    onEvent: (e) =&gt; {
      if (e.type === 'disconnect') srvDiscReason = e.reason;
    },
  });
  const cOver = createClient('http://127.0.0.1:19192', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  await new Promise((r) =&gt; cOver.once('connect', r));
  let cliDiscReason = 'none';
  const discDone = new Promise((resolve) =&gt; {
    const t = setTimeout(resolve, 1500);
    t.unref();
    cOver.once('disconnect', (r) =&gt; {
      cliDiscReason = r;
      clearTimeout(t);
      resolve();
    });
  });
  cOver.emit('thumb:send', Buffer.alloc(250_000, 9));
  await discDone;
  await sleep(100);
  const handlerRanOnOverflow = w.getThumbHandlerRuns() &gt; 0;
  const overSrvReason = srvDiscReason;
  cOver.close();
  console.log(
    &#96;[6.3 Vuot 100KB] gui 250KB qua WS =&gt; server="&#36;{overSrvReason}" | client="&#36;{cliDiscReason}" | handlerChay=&#36;{handlerRanOnOverflow}&#96;,
  );

  // 6.4: Upload dung tep 250 KB qua HTTP POST /api/uploads, roi bao metadata nho (&lt; 200 B) qua Socket.IO
  const bigBuf = Buffer.alloc(250_000, 9);
  const up = await httpUpload('http://127.0.0.1:19192', bigBuf);

  const cOk = createClient('http://127.0.0.1:19192', {
    transports: ['websocket'],
    auth: { token: 'tok-an' },
    reconnection: false,
  });
  await new Promise((r) =&gt; cOk.once('connect', r));
  let notifyAck = null;
  if (up.status === 201 &amp;&amp; up.json?.fileId) {
    notifyAck = await new Promise((res) =&gt;
      cOk.emit('file:notify', { fileId: up.json.fileId, filename: 'oscilloscope-err.png' }, res),
    );
  }
  const metaBytes = notifyAck?.meta ? Buffer.byteLength(JSON.stringify(notifyAck.meta)) : 0;
  const socketStillAlive = cOk.connected;
  cOk.close();
  await w.close();

  console.log(
    &#96;[6.4 HTTP+Meta ] POST /api/uploads 250KB =&gt; HTTP &#36;{up.status} (fileId=&#36;{up.json?.fileId ?? 'none'}, size=&#36;{up.json?.size ?? 0}B) | file:notify=&#36;{metaBytes}B | socketSong=&#36;{socketStillAlive}&#96;,
  );

  const ok =
    MAX_SOCKET_BYTES === 100_000 &amp;&amp;
    binWs.isBuffer &amp;&amp;
    binWs.recvLen === 1024 &amp;&amp;
    binWs.firstByte === 42 &amp;&amp;
    binWs.hasPlaceholder &amp;&amp;
    !binWs.hasBase64 &amp;&amp;
    binWs.downBytes &lt; 1200 &amp;&amp;
    binPoll.isBuffer &amp;&amp;
    binPoll.hasBase64 &amp;&amp;
    binPoll.downBytes &gt; binWs.downBytes + 400 &amp;&amp;
    overSrvReason === 'transport error' &amp;&amp;
    cliDiscReason === 'transport close' &amp;&amp;
    !handlerRanOnOverflow &amp;&amp;
    up.status === 201 &amp;&amp;
    up.json?.size === 250_000 &amp;&amp;
    notifyAck?.ok === true &amp;&amp;
    metaBytes &gt; 0 &amp;&amp;
    metaBytes &lt; 200 &amp;&amp;
    socketStillAlive;

  console.log(&#96;KQ Task 6: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
  return ok;
}

// ============================================================================
// MAIN
// ============================================================================
const arg = process.argv[2] || 'all';
const hasPingFlag = process.argv.includes('--ping');
const runners = { '1': task1, '2': task2, '3': task3, '4': task4, '5': task5, '6': task6 };

if (arg === '1' &amp;&amp; hasPingFlag) {
  const ok = await task1Ping();
  process.exit(ok ? 0 : 1);
} else if (arg === 'all') {
  const results = [];
  for (const k of ['2', '3', '4', '5', '6']) {
    results.push(await runners[k]());
  }
  const pass = results.filter(Boolean).length;
  console.log(&#96;=== TONG KET NGHIEM THU: &#36;{pass}/&#36;{results.length} nhiem vu PASS ===&#96;);
  process.exit(pass === results.length ? 0 : 1);
} else if (runners[arg]) {
  const ok = await runners[arg]();
  process.exit(ok ? 0 : 1);
} else {
  console.error('Cach dung: node kiem-thu.mjs &lt;1|2|3|4|5|6|all&gt; [--ping]');
  process.exit(2);
}</code></pre>
</details>

<p><strong>Bước 3 — Ba tệp khởi đầu có lỗi (đánh dấu <code>TODO</code> để bạn sửa):</strong></p>
<p>Lưu thành <code>chay/io-lab-2/khoi-dau/gateway.mjs</code>:</p>
<pre><code class="language-javascript">// MA KHOI DAU (CO LOI) — Worker gateway cho LabFlow Live Desk (Chuong 2)
// Ban can sua cac cho danh dau TODO trong tep nay
import http from 'node:http';
import { Server } from 'socket.io';

// TODO (Nhiem vu 3): Tu tinh lai PROD_HEARTBEAT (nginx idle 60s, Cloudflare 100s, chiu 3G/4G VN, khop Bai 2.2)
// va LAB_HEARTBEAT (proxy idle 5000ms, nghen 4G 1500ms, tong phat hien chet &lt;= 5000ms)
export const PROD_HEARTBEAT = { pingInterval: 25000, pingTimeout: 20000 };
export const LAB_HEARTBEAT = { pingInterval: 6000, pingTimeout: 500 };

// TODO (Nhiem vu 6): Ha MAX_SOCKET_BYTES xuong 100_000 (100 KB) de chong DDoS RAM bang payload lon
export const MAX_SOCKET_BYTES = 20 * 1024 * 1024;

const TOKENS = {
  'tok-an': { userId: 101, name: 'An', role: 'student' },
  'tok-binh': { userId: 202, name: 'Binh', role: 'ta' },
};

export async function taoWorker({
  name = 'worker-A',
  port,
  profile = 'lab',
  pingInterval,
  pingTimeout,
  maxHttpBufferSize = MAX_SOCKET_BYTES,
  requireAuth = true,
  cookie = false,
  onEvent = () =&gt; {},
}) {
  const hb = profile === 'prod' ? PROD_HEARTBEAT : LAB_HEARTBEAT;
  const finalPingInterval = pingInterval ?? hb.pingInterval;
  const finalPingTimeout = pingTimeout ?? hb.pingTimeout;

  const uploads = new Map();

  const httpServer = http.createServer((req, res) =&gt; {
    if (req.method === 'GET' &amp;&amp; req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, worker: name }));
      return;
    }

    // TODO (Nhiem vu 6): Khai bao let nextUploadId = 1 (o cap taoWorker) va them route POST /api/uploads
    // nhan nhi phan (gioi han 2 MB, vuot -&gt; HTTP 413), tao fileId dang &#96;up-&#36;{nextUploadId++}&#96;,
    // luu metadata vao Map uploads va tra HTTP 201 { fileId, size, worker }
    if (!req.url?.startsWith('/socket.io/')) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'not found' }));
    }
  });

  const io = new Server(httpServer, {
    pingInterval: finalPingInterval,
    pingTimeout: finalPingTimeout,
    maxHttpBufferSize,
    cookie,
  });

  io.engine.on('connection_error', (err) =&gt; {
    onEvent({ type: 'engine_error', worker: name, code: err.code, message: err.message });
  });

  if (requireAuth) {
    io.use((socket, next) =&gt; {
      const token = socket.handshake.auth?.token;
      const user = typeof token === 'string' ? TOKENS[token] : null;
      if (!user) {
        return next(new Error('unauthorized'));
      }
      socket.data.user = user;
      next();
    });
  }

  let thumbHandlerRuns = 0;

  io.on('connection', (socket) =&gt; {
    const user = socket.data.user ?? { userId: 0, name: 'Guest' };
    onEvent({
      type: 'connect',
      worker: name,
      user: user.name,
      transport: socket.conn.transport.name,
    });

    socket.on('ping:worker', (payload, ack) =&gt; {
      ack?.({ worker: name, seq: payload?.seq ?? 0, transport: socket.conn.transport.name });
    });

    // TODO (Nhiem vu 6): Dang chuyen Buffer thanh chuoi base64 (lang phi +33% ngay ca tren WebSocket!)
    // Hay phat thang Buffer nguyen ban de Socket.IO gui native binary frame (opcode 0x02)
    socket.on('thumb:send', (buf) =&gt; {
      thumbHandlerRuns++;
      const asBase64 = Buffer.isBuffer(buf) ? buf.toString('base64') : String(buf);
      socket.emit('thumb:recv', asBase64);
    });

    // TODO (Nhiem vu 6): Nhan ({ fileId, filename }, ack), tra uploads.get(fileId),
    // tao meta = { fileId, filename, size: saved.size, worker: name }, phat 'file:notified' + ack({ ok: true, meta })
    socket.on('file:notify', (_payload, ack) =&gt; {
      ack?.({ error: 'not implemented' });
    });

    socket.on('disconnect', (reason) =&gt; {
      onEvent({ type: 'disconnect', worker: name, user: user.name, reason });
    });
  });

  await new Promise((resolve, reject) =&gt; {
    httpServer.on('error', reject);
    httpServer.listen(port, '127.0.0.1', resolve);
  });

  return {
    name,
    port,
    io,
    httpServer,
    getThumbHandlerRuns: () =&gt; thumbHandlerRuns,
    getUploadsCount: () =&gt; uploads.size,
    async close() {
      await new Promise((r) =&gt; io.close(r));
    },
  };
}</code></pre>
<p>Lưu thành <code>chay/io-lab-2/khoi-dau/reverse-proxy.mjs</code>:</p>
<pre><code class="language-javascript">// MA KHOI DAU (CO LOI) — Reverse proxy 2 worker mo phong nginx (thieu sticky + hong WebSocket upgrade)
// Ban can sua cac cho danh dau TODO trong tep nay
import http from 'node:http';
import net from 'node:net';

let rrCounter = 0;

// TODO (Nhiem vu 4): Thay round-robin bang ham bam khoa client on dinh
// (x-client-ip / x-forwarded-for / remoteAddress) de mo phong ip_hash cua nginx
export function chonWorkerSticky(_req, workers) {
  return workers[rrCounter++ % workers.length];
}

export async function taoReverseProxy({ listenPort, workers, mode = 'default' }) {
  let rrIndex = 0;
  const openSockets = new Set();

  function pickWorker(req) {
    if (mode === 'round-robin') {
      return workers[rrIndex++ % workers.length];
    }
    return chonWorkerSticky(req, workers);
  }

  const server = http.createServer((req, res) =&gt; {
    if (mode === 'bad-route' &amp;&amp; req.url?.startsWith('/socket.io/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }

    if (!req.url?.startsWith('/socket.io/') &amp;&amp; !req.url?.startsWith('/api/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }

    const target = pickWorker(req);
    const proxyReq = http.request(
      {
        hostname: '127.0.0.1',
        port: target.port,
        path: req.url,
        method: req.method,
        headers: req.headers,
      },
      (proxyRes) =&gt; {
        res.writeHead(proxyRes.statusCode ?? 502, proxyRes.headers);
        proxyRes.pipe(res);
      },
    );

    proxyReq.on('error', () =&gt; {
      if (!res.headersSent) {
        res.writeHead(502, { 'Content-Type': 'text/plain' });
      }
      res.end('Bad Gateway');
    });

    req.pipe(proxyReq);
  });

  // TODO (Nhiem vu 4): Sua handler upgrade! Hien tai dang tu choi 400 Bad Request
  // (mo phong nginx quen proxy_set_header Upgrade / Connection).
  // Khi mode khac 'no-upgrade' va 'bad-route', hay mo net.connect toi dung worker sticky
  // va chuyen nguyen request nang cap (giu Upgrade, Connection, Sec-WebSocket-*) roi pipe hai chieu.
  server.on('upgrade', (_req, clientSocket, _head) =&gt; {
    openSockets.add(clientSocket);
    clientSocket.on('close', () =&gt; openSockets.delete(clientSocket));
    clientSocket.end('HTTP/1.1 400 Bad Request&#92;r&#92;nConnection: close&#92;r&#92;nContent-Length: 0&#92;r&#92;n&#92;r&#92;n');
  });

  server.on('connection', (sock) =&gt; {
    openSockets.add(sock);
    sock.on('close', () =&gt; openSockets.delete(sock));
  });

  await new Promise((resolve, reject) =&gt; {
    server.on('error', reject);
    server.listen(listenPort, '127.0.0.1', resolve);
  });

  return {
    port: listenPort,
    async close() {
      for (const s of openSockets) s.destroy();
      openSockets.clear();
      await new Promise((r) =&gt; server.close(r));
    },
  };
}</code></pre>
<p>Lưu thành <code>chay/io-lab-2/khoi-dau/chan-doan.mjs</code>:</p>
<pre><code class="language-javascript">// MA KHOI DAU (CO LOI) — Cong cu do overhead tang Socket.IO va 3 phep chan doan wire
// Ban can sua cac cho danh dau TODO trong tep nay
import http from 'node:http';
import net from 'node:net';
import { Server } from 'socket.io';
import { io as createClient } from 'socket.io-client';

function httpRequest(baseUrl, path, { method = 'GET', headers = {}, body = null, timeoutMs = 2500 } = {}) {
  return new Promise((resolve) =&gt; {
    const u = new URL(path, baseUrl);
    const req = http.request(
      {
        hostname: u.hostname,
        port: Number(u.port),
        path: u.pathname + u.search,
        method,
        headers,
        timeout: timeoutMs,
      },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
            error: null,
          });
        });
      },
    );
    req.on('timeout', () =&gt; req.destroy(new Error('timeout')));
    req.on('error', (err) =&gt; {
      resolve({ status: 0, headers: {}, body: '', error: err.code || err.message });
    });
    if (body !== null) req.write(body);
    req.end();
  });
}

// TODO (Nhiem vu 2): Do tong byte server viet ra o tang io.engine (boc raw.write) cho 20 tin { i, t: 'hello world' }
export async function doTangSocketIO(transport, _port, _count = 20) {
  return { transport, bytesFromServer: 0, msgsReceived: 0 };
}

// TODO (Nhiem vu 5 - Lenh 1): Doc goi OPEN (0{...}) VA thu bat tay nang cap WebSocket (101 vs 400)
export async function kiemTraOpenVaUpgrade(baseUrl, { clientIp = '10.0.0.1' } = {}) {
  const res = await httpRequest(baseUrl, '/socket.io/?EIO=4&amp;transport=polling', {
    headers: { 'x-client-ip': clientIp },
  });
  return { status: res.status, error: res.error, open: null, wsUpgradeStatus: 0 };
}

// TODO (Nhiem vu 5 - Lenh 2): LOI KINH DIEN — dang goi 6 lan bat tay MOI (khong mang sid)
// nen ke ca round-robin hong van tra toan 200! Hay lay 1 sid duy nhat roi gui N lenh POST -d 6 mang sid do.
export async function kiemTraSticky(baseUrl, probes = 6, { clientIp = '10.0.0.1' } = {}) {
  const statuses = [];
  for (let i = 0; i &lt; probes; i++) {
    const r = await httpRequest(baseUrl, '/socket.io/?EIO=4&amp;transport=polling', {
      headers: { 'x-client-ip': clientIp },
    });
    statuses.push(r.status);
  }
  return { sidObtained: false, statuses, sticky: statuses.every((s) =&gt; s === 200) };
}

// TODO (Nhiem vu 5 - Lenh 3): Thuc hien 3 buoc GET sid -&gt; POST 40{"token":...} -&gt; GET doc goi 44 hoac 40
export async function kiemTraAuth(_baseUrl, _token) {
  return { postBody: '', packet: '', accepted: false, rejected: false };
}</code></pre>

<p><strong>Kiểm nhanh cú pháp (khuyên chạy nếu bạn chép tay các tệp):</strong> Chạy <code>node --check</code> cho cả 7 tệp để phát hiện ngay lỗi chép sót ký tự trước khi vào Nhiệm vụ 1 (trên Windows PowerShell, chạy <code>node --check chay/io-lab-2/khoi-dau/&lt;ten-tep&gt;.mjs</code> cho từng tệp):</p>
<pre><code class="language-bash">for f in proxy-tap.mjs chay-curl.mjs giu-song.mjs kiem-thu.mjs gateway.mjs reverse-proxy.mjs chan-doan.mjs; do
  node --check "chay/io-lab-2/khoi-dau/$f" &amp;&amp; echo "OK: $f"
done</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Chẩn đoán đủ 4 sự cố transport trên mã khởi đầu</h4>
<p><strong>Vì sao làm bước này:</strong> Trước khi sửa một dòng code nào ở môi trường thật, kỹ sư backend giỏi luôn tái hiện lại triệu chứng và khoanh đúng tầng giao thức gây lỗi thay vì sửa mò. Bước này nối trực tiếp các bài <a href="/courses/socket-io/learn?lessonSlug=io-2-2-ping">2.2</a>, <a href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky">2.3</a>, <a href="/courses/socket-io/learn?lessonSlug=io-2-4-curl">2.4</a> và <a href="/courses/socket-io/learn?lessonSlug=io-2-5-binary">2.5</a>.</p>
<p><strong>Việc phải làm:</strong> Chạy lệnh chẩn đoán tổng hợp trên thư mục khởi đầu chưa chỉnh sửa, rồi chạy thêm cờ <code>--ping</code> để tự mắt thấy Sự cố 1 xảy ra trực tiếp trên cả hai chế độ transport (proxy cắt idle WebSocket lẫn polling) và cú nghẽn 4G 1,5 giây:</p>
<pre><code class="language-bash">node chay/io-lab-2/khoi-dau/kiem-thu.mjs 1
node chay/io-lab-2/khoi-dau/kiem-thu.mjs 1 --ping</code></pre>
<p><strong>Output mong đợi của <code>kiem-thu.mjs 1</code> (bản khởi đầu chưa sửa — đo trên máy soạn macOS arm64, Node 26.8.1):</strong></p>
<div class="out">=== TASK 1: CHAN DOAN 4 SU CO TRANSPORT TREN BAN KHOI DAU ===
[Su co 1 - Heartbeat] PROD=25000/20000ms | LAB=6000/500ms | sau proxy idle 2.5s =&gt; client="transport close"
[Su co 2 - Proxy 2W ] connect=FAIL("xhr post error") | engineErrors=2 (Session ID unknown) | wsUpgradeHTTP=0
[Su co 3 - Chan doan] kiemTraSticky statuses=[200,200,200,200,200,200] sticky=true | openParsed=false
[Su co 4 - Binary   ] maxHttpBufferSize=20971520 B | thumb:recv=string(1368 chars) | POST /api/uploads HTTP=404</div>
<p><strong>Output mong đợi của <code>kiem-thu.mjs 1 --ping</code> (tái hiện trực tiếp cả hai kiểu rớt nhịp tim):</strong></p>
<div class="out">=== TASK 1 (--ping): TAI HIEN SU CO NHIP TIM (LAB=6000/500ms) ===
[Idle 2.5s / WebSocket] idleKills=1 | client="transport close" | server="transport close" (sau ~2.5s)
[Idle 2.5s / Polling  ] idleKills=1 | client="transport error" | server="transport error" (sau ~2.5s)
[Nghen 4G 1.5s / WS   ] pingTimeout=500ms =&gt; client="ping timeout" | server="ping timeout"</div>
<p>Hãy để ý điều cờ <code>--ping</code> vừa chứng minh tận mắt: khi <code>pingInterval</code> (6 s) lớn hơn mốc idle của proxy (2,5 s), proxy lặng lẽ chặt đứt CẢ WebSocket (hai đầu đều nhận <code>transport close</code>) lẫn HTTP long-polling (lượt GET đang treo đứt với <code>transport error</code>) đúng mốc ~2,5 s; còn khi <code>pingTimeout</code> (500 ms) ngắn hơn đợt nghẽn 4G 1,5 s, cả hai đầu lập tức báo <code>ping timeout</code>. (Sau khi xong Nhiệm vụ 3, bạn có thể chạy lại <code>kiem-thu.mjs 1 --ping</code> để thấy cả ba dòng chuyển sang <code>"still-open"</code> với <code>idleKills=0</code>!)</p>
<p>Đối chiếu từng dòng với bảng chẩn đoán 4 sự cố bên dưới để chắc chắn bạn hiểu rõ nguyên nhân gốc trước khi viết code:</p>
<table>
<thead><tr><th>Sự cố</th><th>Triệu chứng đo được</th><th>Nguyên nhân gốc &amp; tệp cần sửa</th><th>Bài nền</th></tr></thead>
<tbody>
<tr><td>1 — Nhịp tim</td><td><code>PROD=25000/20000ms</code>, <code>LAB=6000/500ms</code>, idle 2,5 s ⇒ <code>transport close</code> / <code>transport error</code>; nghẽn 1,5 s ⇒ <code>ping timeout</code></td><td><code>pingInterval</code> lớn hơn idle timeout của proxy; <code>pingTimeout</code> quá ngắn trước nghẽn 4G (<code>gateway.mjs</code>)</td><td>2.2</td></tr>
<tr><td>2 — Proxy 2W</td><td><code>FAIL("xhr post error")</code>, <code>Session ID unknown</code></td><td>Round-robin chia các request polling sang 2 worker khác nhau; <code>upgrade</code> trả <code>400</code> (<code>reverse-proxy.mjs</code>)</td><td>2.3 &amp; 2.4</td></tr>
<tr><td>3 — Bộ dò</td><td><code>statuses=[200,200,200,200,200,200]</code> dù proxy đang hỏng!</td><td>Gọi 6 lần bắt tay mới không mang <code>sid</code> thay vì giữ 1 <code>sid</code> rồi gửi POST <code>6</code> (<code>chan-doan.mjs</code>)</td><td>2.3 &amp; 2.4</td></tr>
<tr><td>4 — Binary</td><td><code>20971520 B</code>, <code>string(1368 chars)</code>, <code>POST /api/uploads 404</code></td><td>Trần 20 MB mở lỗ hổng DDoS RAM, tự mã hoá base64 ở <code>thumb:send</code>, thiếu route HTTP upload (<code>gateway.mjs</code>)</td><td>2.5</td></tr>
</tbody>
</table>
<p><strong>Đạt khi:</strong> Terminal tái hiện đủ 4 dòng của <code>kiem-thu.mjs 1</code> và cả 3 dòng lỗi của <code>kiem-thu.mjs 1 --ping</code> (<code>transport close</code>, <code>transport error</code>, <code>ping timeout</code>), và bạn giải thích trôi chảy từng dòng mà không cần mở lời giải.</p>

<h4>Nhiệm vụ 2 — Đo thật overhead byte TCP và độ trễ RTT: polling vs WebSocket</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-2-1-overhead">Bài 2.1</a> chỉ ra con số "polling nặng 133×" chỉ là trường hợp xấu nhất — ở tầng Socket.IO hai transport tốn số byte <em>bằng nhau tuyệt đối</em>; chi phí thật nằm ở HTTP header lặp lại (thay đổi theo độ dồn cục — <em>burstiness</em>) và độ trễ <em>RTT</em> (Round-Trip Time — thời gian khứ hồi) cho các tin gửi nối tiếp.</p>
<p><strong>Việc phải làm:</strong> Hoàn thiện hàm <code>doTangSocketIO(transport, port, count = 20)</code> trong <code>chay/io-lab-2/khoi-dau/chan-doan.mjs</code> bằng cách bọc <code>raw.write</code> trong sự kiện <code>io.engine.on('connection', raw =&gt; …)</code> để cộng <code>Buffer.byteLength(data)</code> khi server phát 20 tin <code>{ i, t: 'hello world' }</code>:</p>
<pre><code class="language-javascript">export async function doTangSocketIO(transport, port, count = 20) {
  const srv = http.createServer();
  const io = new Server(srv);
  let bytesFromServer = 0;

  // Boc raw.write o tang engine.io de dem dung so byte server viet ra
  io.engine.on('connection', (raw) =&gt; {
    const orig = raw.write.bind(raw);
    raw.write = (data, ...args) =&gt; {
      bytesFromServer += Buffer.byteLength(data);
      return orig(data, ...args);
    };
  });
  // ... nghe 'connection', emit 'm' x count, ket noi client bang transports: [transport], dong sach
}</code></pre>
<p>Sau đó chạy Nhiệm vụ 2 để so sánh cùng lúc byte tầng Socket.IO, byte thật trên dây TCP (mang cookie ~200 B và User-Agent giống Chrome, chế độ dồn cục vs thưa), và độ trễ với proxy giả lập RTT = 100 ms (mỗi chiều 50 ms):</p>
<pre><code class="language-bash">node chay/io-lab-2/khoi-dau/kiem-thu.mjs 2</code></pre>
<p><strong>Output mong đợi (đo trên máy soạn macOS arm64, Node 26.8.1 — con số mili giây RTT trên máy bạn có thể lệch ±5–15 ms, còn số byte khớp từng byte):</strong></p>
<div class="out">=== TASK 2: DO OVERHEAD BYTE TCP &amp; DO TRE RTT (POLLING VS WEBSOCKET) ===
[Tang Socket.IO] polling=681 B (20/20) | websocket=681 B (20/20)
[Tren day TCP]   polling   don-cuc | up= 1000 B | down= 1011 B | tong= 2011 B (~101 B/tin, 20/20)
[Tren day TCP]   websocket don-cuc | up=    0 B | down=  710 B | tong=  710 B (~ 36 B/tin, 20/20)
[Tren day TCP]   polling   thua    | up=10000 B | down= 3890 B | tong=13890 B (~695 B/tin, 20/20)
[Tren day TCP]   websocket thua    | up=    0 B | down=  710 B | tong=  710 B (~ 36 B/tin, 20/20)
[Ti le overhead] don-cuc: polling/ws = 2.8x | thua: polling/ws = 19.6x
[RTT gia lap 100ms] polling   emit+ack~110ms | 2 tin cach 10ms: tin1~53ms, tin2~157ms (lech ~104ms)
[RTT gia lap 100ms] websocket emit+ack~103ms | 2 tin cach 10ms: tin1~52ms, tin2~63ms (lech ~11ms)
KQ Task 2: PASS</div>
<p>Đọc kỹ bảng số đo thật này: ở tầng Socket.IO, <code>polling = 681 B</code> và <code>websocket = 681 B</code> (bằng nhau hoàn toàn!). Xuống tới dây TCP, WebSocket luôn đứng yên ở <strong>710 B (~36 B/tin)</strong> dù gửi dồn cục hay thưa, còn polling nhảy từ <strong>2.011 B (2,8×)</strong> lúc gộp lô lên <strong>13.890 B (19,6×)</strong> lúc nhắn thưa. Quan trọng hơn cả: với RTT giả lập 100 ms, một lượt <code>emit+ack</code> đơn lẻ đều mất ~1 RTT ở cả hai (~103–110 ms), nhưng khi server đẩy 2 tin cách nhau 10 ms, WebSocket nhận cách nhau đúng <strong>~11 ms</strong> còn polling bị kéo giãn thành <strong>~104 ms</strong> (dư đúng 1 RTT vì nhận xong tin 1 client mới gửi được lượt GET mới).</p>
<p><strong>Đạt khi:</strong> Tầng Socket.IO báo bằng nhau (<code>681 B</code> cả hai), tỷ lệ byte TCP chế độ thưa &gt; 10×, độ lệch 2 tin liên tiếp của polling lớn hơn WebSocket trên 50 ms, và dòng cuối in <code>KQ Task 2: PASS</code>.</p>

<h4>Nhiệm vụ 3 — Tinh chỉnh <code>pingInterval</code> và <code>pingTimeout</code> theo proxy timeout và nghẽn 4G</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-2-2-ping">Bài 2.2</a> dạy hai biên an toàn bắt buộc của nhịp tim: đặt <code>pingInterval</code> dài hơn giới hạn nhàn rỗi của nginx (60 s) hay Cloudflare (100 s) thì proxy lặng lẽ cắt kết nối bằng <code>transport close</code> không để lại dòng lỗi nào; đặt <code>pingTimeout</code> quá ngắn thì một cú khựng 4G ngắn ở Việt Nam làm server tưởng client chết (<em>false disconnect</em> — ngắt nhầm).</p>
<p><strong>Việc phải làm:</strong> Đừng điền số theo cảm tính — hãy tự tính cả hai cặp nhịp tim trong <code>chay/io-lab-2/khoi-dau/gateway.mjs</code> từ hai bất đẳng thức <code>pingInterval &lt; proxy_idle_timeout</code> (có biên an toàn) và <code>pingTimeout &gt; thời_gian_nghẽn</code>, cùng ngân sách phát hiện kết nối chết xấu nhất <code>pingInterval + pingTimeout</code>:</p>
<ul>
<li>Dữ kiện cho <code>PROD_HEARTBEAT</code>: chạy sau nginx (mặc định <code>proxy_read_timeout = 60 s</code>) và Cloudflare (<code>100 s</code>), phải chịu được khựng sóng 3G/4G VN không ngắt nhầm, khớp bộ cấu hình vận hành cuongthai.com ở <a href="/courses/socket-io/learn?lessonSlug=io-2-2-ping">Bài 2.2</a> (phát hiện chết tối đa ≤ 90 s).</li>
<li>Dữ kiện cho <code>LAB_HEARTBEAT</code>: chạy sau proxy cục bộ có <code>idleTimeout = 5,0 s</code>, phải sống sót qua đợt nghẽn 4G <code>1,5 s</code> với 0 lần rớt, và phát hiện client đóng băng hẳn trong khung <code>pingInterval + pingTimeout ≤ 5,0 s</code>.</li>
</ul>
<p><strong>Câu hỏi tự kiểm trước khi sửa mã:</strong> Cả <code>{ pingInterval: 2000, pingTimeout: 3000 }</code> lẫn <code>{ pingInterval: 4000, pingTimeout: 1000 }</code> đều có tổng <code>5,0 s</code> — vì sao cặp <code>2 s / 3 s</code> vượt qua cả ba kịch bản còn cặp <code>4 s / 1 s</code> sẽ trượt? Hãy tự trả lời trước (xem Gợi ý 3 để đối chiếu lập luận và cặp số chuẩn), rồi mới cập nhật <code>PROD_HEARTBEAT</code> và <code>LAB_HEARTBEAT</code> trong <code>gateway.mjs</code>.</p>
<p>Chạy Nhiệm vụ 3 (chạy song song 3 kịch bản: proxy idle 5 s, nghẽn 4G 1,5 s và đóng băng hẳn, hoàn tất trong ~6,5 giây):</p>
<pre><code class="language-bash">node chay/io-lab-2/khoi-dau/kiem-thu.mjs 3</code></pre>
<p><strong>Output mong đợi (đo trên máy soạn macOS arm64, Node 26.8.1 — khung lý thuyết phát hiện đóng băng là <code>3,0–5,0 s</code> tuỳ pha ping gần nhất, bộ kiểm chấp nhận tới <code>6,0 s</code> để trừ sai số bộ định giờ):</strong></p>
<div class="out">=== TASK 3: PINGINTERVAL &amp; PINGTIMEOUT (PROXY IDLE 5S &amp; NGHEN 4G 1.5S) ===
[3.1 OPEN prod ] pingInterval=25000ms | pingTimeout=60000ms | maxDetect=85000ms
[3.2 Idle 5.0s ] giu song 6.2s: drops=0 | idleKills=0 | reason="none"
[3.3 Nghen 1.5s] qua nghen 4G 1.5s: songSot=true | reason="none"
[3.4 Mat mang  ] dong bang han: server="ping timeout" sau ~5.0s (ly thuyet 3.0s..5.0s, chap nhan &lt;= 6.0s)
KQ Task 3: PASS</div>
<p><strong>Đạt khi:</strong> Gói <code>OPEN</code> bản prod hiện đúng <code>25000/60000ms</code> (<code>maxDetect=85000ms</code>), giữ sống qua proxy idle 5,0 s với <code>drops=0</code> và <code>idleKills=0</code>, vượt qua đợt nghẽn 1,5 s với <code>songSot=true</code>, đóng băng hẳn báo <code>server="ping timeout"</code> với <code>elapsed</code> nằm trong biên (lý thuyết <code>3,0–5,0 s</code>, bộ kiểm chấp nhận tới <code>6,0 s</code>), và in <code>KQ Task 3: PASS</code>.</p>

<h4>Nhiệm vụ 4 — Vá Sticky Sessions và WebSocket Upgrade trên Reverse Proxy 2 worker</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky">Bài 2.3</a> chứng minh bắt tay long-polling gồm nhiều HTTP request nối tiếp PHẢI rơi vào cùng một worker vì Engine.IO giữ bảng phiên <code>sid</code> trong RAM của worker đó. Không có sticky, 50% (2 worker) tới 75% (4 worker) request tiếp theo ăn mã 400 <code>Session ID unknown</code>. Và hãy khắc cốt ghi tâm: <strong>Redis adapter (<a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Chương 5</a>) KHÔNG thay thế được sticky session</strong> — Redis chỉ phát broadcast sự kiện room xuyên worker, không chia sẻ session polling.</p>
<p><strong>Việc phải làm:</strong> Mở <code>chay/io-lab-2/khoi-dau/reverse-proxy.mjs</code> và sửa hai chỗ:</p>
<ol>
<li>Sửa <code>chonWorkerSticky(req, workers)</code>: bỏ bộ đếm round-robin, lấy khoá định danh ổn định của client (<code>req.headers['x-client-ip'] || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1'</code>), băm xác định (ví dụ hàm băm FNV-1a 32-bit) rồi trả về <code>workers[hash % workers.length]</code>. Cách này mô phỏng <code>ip_hash</code> của nginx — một client luôn về đúng một worker, nhưng nhiều IP khác nhau vẫn chia tải đều sang cả <code>worker-A</code> và <code>worker-B</code>. <em>Lưu ý: header <code>x-client-ip</code> chỉ có trong bài lab — bộ kiểm <code>kiem-thu.mjs</code> tự gắn để giả lập nhiều IP khác nhau ngay trên <code>127.0.0.1</code>; trên nginx thật, <code>ip_hash</code> băm IP nguồn (<code>$remote_addr</code>) hoặc header <code>X-Forwarded-For</code> đã chuẩn hoá từ edge proxy đáng tin cậy.</em></li>
<li>Sửa <code>server.on('upgrade', (req, clientSocket, head) =&gt; …)</code>: chỉ trả <code>400</code>/<code>404</code> khi <code>mode</code> là <code>'no-upgrade'</code> hoặc <code>'bad-route'</code>. Ở chế độ mặc định, gọi <code>pickWorker(req)</code> để lấy đúng worker đã ghim, mở kết nối TCP <code>net.connect(target.port, '127.0.0.1')</code>, gửi nguyên dòng request HTTP nâng cấp + toàn bộ <code>req.rawHeaders</code> (giữ đủ <code>Upgrade</code>, <code>Connection</code>, <code>Sec-WebSocket-*</code>) + <code>head</code>, rồi <code>pipe</code> hai chiều giữa client và worker.</li>
</ol>
<p>Khi triển khai thật trên nginx (đọc để đối chiếu — không chạy Docker trong lab này), hai bản vá tương ứng viết như sau:</p>
<pre><code class="language-text">map $http_upgrade $connection_upgrade {
  default upgrade;
  ''      close;
}

upstream labflow_realtime {
  ip_hash;                    # sticky theo IP client (hoac consistent hash)
  server 127.0.0.1:19185;     # worker-A
  server 127.0.0.1:19186;     # worker-B
}

server {
  listen 80;
  location /socket.io/ {
    proxy_pass http://labflow_realtime;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection $connection_upgrade;
    proxy_read_timeout 3600s; # phai LON HON pingInterval (25s)
  }
}</code></pre>
<p>Chạy Nhiệm vụ 4 để kiểm chứng đối chiếu WebSocket-only qua round-robin, bắt tay mặc định polling → nâng cấp websocket, 5 lượt ack polling liên tiếp chỉ vào đúng 1 worker với 0 lỗi, và 6 IP khác nhau phân tải đủ sang cả 2 worker:</p>
<pre><code class="language-bash">node chay/io-lab-2/khoi-dau/kiem-thu.mjs 4</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== TASK 4: STICKY SESSIONS &amp; WEBSOCKET UPGRADE TREN CUM 2 WORKER ===
[4.1 Doi chieu ] round-robin + transports:['websocket'] =&gt; connect=true (1 request duy nhat, mat duong lui polling)
[4.2 Mac dinh  ] connect=true | banDau=polling -&gt; nangCap=websocket | worker=worker-B
[4.3 Polling 5x] connect=true | 5 ack ve=[worker-A] (so worker=1) | engineErrors=0
[4.4 Phan tai  ] 6 IP khac nhau phan bo vao=[worker-A,worker-B] (2/2 worker)
KQ Task 4: PASS</div>
<p><strong>Đạt khi:</strong> Kết nối mặc định đi từ <code>polling</code> lên <code>websocket</code>, 5 lượt ack polling đi đúng 1 worker với <code>engineErrors=0</code>, 6 IP chia đều vào <code>[worker-A,worker-B]</code>, và dòng cuối in <code>KQ Task 4: PASS</code>.</p>

<h4>Nhiệm vụ 5 — Chẩn đoán transport không cần trình duyệt: 3 lệnh <code>curl</code> và <code>chan-doan.mjs</code></h4>
<p><strong>Vì sao làm bước này:</strong> Khi SSH vào VPS (như cuongthai.com) giữa lúc sự cố sau deploy, bạn không có Chrome DevTools. <a href="/courses/socket-io/learn?lessonSlug=io-2-4-curl">Bài 2.4</a> trang bị đúng ba lệnh <code>curl</code> giải quyết khoảng 80% sự cố Socket.IO ngoài thực tế — đồng thời vạch trần một bẫy tinh vi: gói <code>OPEN</code> vẫn in <code>"upgrades":["websocket"]</code> ngay cả khi nginx đã gỡ mất header <code>Upgrade</code>.</p>
<p><strong>Việc phải làm:</strong> Hoàn thiện ba hàm dò tầng dây trong <code>chay/io-lab-2/khoi-dau/chan-doan.mjs</code>:</p>
<ol>
<li><code>kiemTraOpenVaUpgrade(baseUrl)</code>: gọi <code>GET /socket.io/?EIO=4&amp;transport=polling</code>, nếu HTTP <code>200</code> và thân bắt đầu bằng <code>0{</code> thì parse phần JSON sau ký tự <code>0</code>; đồng thời gửi một request TCP thô mang đủ <code>Connection: Upgrade</code>, <code>Upgrade: websocket</code>, <code>Sec-WebSocket-Version: 13</code>, <code>Sec-WebSocket-Key</code> để đọc mã trạng thái thật của cú nâng cấp (<code>101</code> hay <code>400</code>).</li>
<li><code>kiemTraSticky(baseUrl, probes = 6)</code>: sửa lỗi báo xanh giả! Chỉ gọi GET bắt tay <strong>MỘT lần</strong> để lấy <code>sid</code>, rồi gửi <code>probes</code> lệnh <code>POST</code> tới <code>/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{sid}</code> kèm thân <code>'6'</code> (gói <code>noop</code> của Engine.IO). Kết luận <code>sticky: statuses.every(s =&gt; s === 200)</code>.</li>
<li><code>kiemTraAuth(baseUrl, token)</code>: chạy đủ 3 bước thử xác thực qua polling — (a) GET lấy <code>sid</code>, (b) POST thân <code>40{"token":"..."}</code> với <code>Content-Type: text/plain</code> (đợi <code>"ok"</code>), (c) GET lượt poll kế tiếp mang cùng <code>sid</code> và kiểm tra gói trả về bắt đầu bằng <code>44{</code> (bị từ chối <code>CONNECT_ERROR</code>) hay <code>40{</code> (được chấp nhận <code>CONNECT</code>).</li>
</ol>
<p>Ba hàm này tái hiện đúng từng gói tin của ba lệnh <code>curl</code> trong Bài 2.4. <strong>Lưu ý quan trọng trước khi gõ tay:</strong> các lệnh bên dưới dùng để <strong>đối chiếu</strong>, còn script <code>chay-curl.mjs</code> đã tự chạy cả ba lệnh đó thay bạn (<code>chay-curl.mjs</code> chỉ mở các cổng <code>19193–19198</code> trong ~2 giây rồi tắt ngay, nên nếu bạn gõ tay <code>curl</code> vào cổng <code>19196</code> khi không có server chạy sẽ gặp <code>curl exit=7</code>). Nếu muốn tự tay gõ từng lệnh <code>curl</code> để quan sát, hãy bật <code>node chay/io-lab-2/khoi-dau/giu-song.mjs</code> ở Terminal 1 (giữ sống 2 worker + 4 cổng proxy tới khi bấm <code>Ctrl+C</code>), rồi gõ các lệnh dưới đây ở Terminal 2. <em>Lưu ý Windows:</em> cú pháp bash (<code>$(...)</code>, <code>for</code>, <code>grep</code>, <code>cut</code>) chạy tốt trên macOS, Linux, WSL và <strong>Git Bash</strong>; trên Windows PowerShell lệnh <code>curl</code> mặc định là alias của <code>Invoke-WebRequest</code>, nên hãy dùng Git Bash (khuyên dùng) hoặc gọi thẳng <code>curl.exe</code>.</p>
<pre><code class="language-bash"># Tuy chon — chay o Terminal 1 CHI KHI ban muon tu tay go cac lenh curl ben duoi:
# node chay/io-lab-2/khoi-dau/giu-song.mjs

# Lenh 1 (doi chieu) — Doc goi OPEN (pingInterval, pingTimeout, maxPayload) &amp; thu nang cap WS (101 vs 400)
curl -s 'http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling'
curl -s -o /dev/null -m 1 -w '%{http_code}&#92;n' &#92;
  -H 'Connection: Upgrade' -H 'Upgrade: websocket' &#92;
  -H 'Sec-WebSocket-Version: 13' -H 'Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==' &#92;
  'http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=websocket'

# Lenh 2 (doi chieu) — Kiem sticky DUNG CACH: lay 1 sid roi gui 6 POST mang cung sid (goi noop "6")
SID=$(curl -s 'http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling' | grep -o '"sid":"[^"]*"' | cut -d'"' -f4)
for i in 1 2 3 4 5 6; do
  curl -s -X POST -d 6 -o /dev/null -w '%{http_code} ' "http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling&amp;sid=$SID"
done; echo

# Lenh 3 (doi chieu) — Kiem auth khong can trinh duyen: GET sid -&gt; POST 40{"token":...} -&gt; GET doc 44 hay 40
SID=$(curl -s 'http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling' | grep -o '"sid":"[^"]*"' | cut -d'"' -f4)
curl -s -X POST -H 'Content-Type: text/plain' --data-binary '40{"token":"tok-gia"}' &#92;
  "http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling&amp;sid=$SID"
curl -s "http://127.0.0.1:19196/socket.io/?EIO=4&amp;transport=polling&amp;sid=$SID"</code></pre>
<p>Chạy kiểm thử Nhiệm vụ 5 và chạy luôn script gọi binary <code>curl</code> thật (tự bật 2 worker + 4 cổng proxy, chạy đủ 3 lệnh <code>curl</code> thật rồi tự tắt sạch trong ~2 giây):</p>
<pre><code class="language-bash">node chay/io-lab-2/khoi-dau/kiem-thu.mjs 5
node chay/io-lab-2/khoi-dau/chay-curl.mjs</code></pre>
<p><strong>Output mong đợi của <code>kiem-thu.mjs 5</code> (lưu ý: <code>maxPayload</code> bằng hằng <code>MAX_SOCKET_BYTES</code> hiện tại trong <code>gateway.mjs</code> — ngay sau Nhiệm vụ 5 bạn sẽ thấy <code>20971520</code>, và nó hạ xuống <code>100000</code> sau khi xong Nhiệm vụ 6; bộ kiểm so với <code>MAX_SOCKET_BYTES</code> nên vẫn PASS):</strong></p>
<div class="out">=== TASK 5: 3 PHEP CHAN DOAN WIRE (OPEN+UPGRADE, STICKY, AUTH) ===
[Lenh 1 - OPEN ] chuan: HTTP=200 ping=25000/60000 maxPayload=100000 wsUpgrade=101
[Lenh 1 - Loi  ] thieuUpgrade: OPEN.upgrades=["websocket"] nhung wsUpgrade=400 | saiRoute=404 | congChet=0
[Lenh 2 - Sticky] round-robin=[400,200,400,200,400,200] sticky=false | daVa=[200,200,200,200,200,200] sticky=true
[Lenh 3 - Auth ] token sai: POST="ok" GET="44{"message":"unauthorized"}" | token dung: POST="ok" GET="40{"sid":"&lt;sid-socketio&gt;"}"
KQ Task 5: PASS</div>
<p><strong>Output mong đợi của <code>chay-curl.mjs</code> (lưu ý: script thay chuỗi <code>sid</code> ngẫu nhiên bằng <code>&lt;sid-ngau-nhien&gt;</code> cho dễ đối chiếu; tương tự như trên, <code>maxPayload</code> hiện <code>20971520</code> trước Nhiệm vụ 6 và <code>100000</code> sau Nhiệm vụ 6):</strong></p>
<div class="out">=== LENH 1 (curl) — DOC ENGINE.IO OPEN, KIEM 404/000 &amp; THU NANG CAP WS ===
OPEN (19196 chuan)  : 0{"sid":"&lt;sid-ngau-nhien&gt;","upgrades":["websocket"],"pingInterval":25000,"pingTimeout":60000,"maxPayload":100000}
Sai route (19198)   : HTTP 404
Cong chet (19199)   : HTTP 000 (curl exit=7)
Thieu Upgrade (OPEN): "upgrades":["websocket"]  (OPEN van quang cao websocket!)
Thu WS Upgrade 19196 chuan      =&gt; HTTP 101
Thu WS Upgrade 19197 thieu Upg  =&gt; HTTP 400

=== LENH 2 (curl) — KIEM STICKY: LAY 1 SID ROI GUI 6 POST (NOOP "6") ===
19193 round-robin =&gt; 400 200 400 200 400 200
19196 sticky      =&gt; 200 200 200 200 200 200

=== LENH 3 (curl) — KIEM AUTH KHONG CAN TRINH DUYET (44 vs 40) ===
Token sai (tok-gia) =&gt; POST="ok" | GET tiep="44{"message":"unauthorized"}"
Token dung (tok-an) =&gt; POST="ok" | GET tiep="40{"sid":"&lt;sid-socketio&gt;"}"</div>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs 5</code> xác nhận <code>maxPayload</code> bằng <code>MAX_SOCKET_BYTES</code> hiện tại (<code>20971520</code> trước Nhiệm vụ 6, <code>100000</code> sau), bắt được <code>wsUpgrade=400</code> khi thiếu header, bắt được <code>400,200</code> xen kẽ trên round-robin, đọc đúng <code>44{"message":"unauthorized"}</code> vs <code>40{"sid":...}</code> và in <code>KQ Task 5: PASS</code>; còn <code>chay-curl.mjs</code> in khớp các mã <code>curl</code> thật (<code>HTTP 101</code> vs <code>400</code>, <code>HTTP 404</code>, <code>HTTP 000 (curl exit=7)</code>).</p>

<h4>Nhiệm vụ 6 — Khung nhị phân gốc, khoá trần <code>maxHttpBufferSize</code> 100 KB, tách HTTP upload &amp; nghiệm thu toàn bài</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-2-5-binary">Bài 2.5</a> phá tan hiểu nhầm rằng Socket.IO mã hoá base64 mọi payload nhị phân (trên WebSocket nó gửi khung giữ chỗ chữ <code>451-…</code> kèm khung nhị phân gốc <code>opcode 0x02</code>), chỉ ra vì sao polling <em>bắt buộc</em> phải base64 (+33% dung lượng + thêm 1 vòng HTTP), và cảnh báo tăng <code>maxHttpBufferSize</code> sẽ mở toang lỗ hổng DDoS RAM — tệp lớn (&gt; 100 KB–1 MB) phải đi đường HTTP upload riêng, Socket.IO chỉ phát metadata nhỏ.</p>
<p><strong>Việc phải làm:</strong> Hoàn thành ba <code>TODO</code> cuối cùng trong <code>chay/io-lab-2/khoi-dau/gateway.mjs</code>:</p>
<ol>
<li>Hạ hằng <code>MAX_SOCKET_BYTES</code> từ <code>20 * 1024 * 1024</code> xuống <code>100_000</code> (100 KB).</li>
<li>Trong listener <code>thumb:send</code>, xoá đoạn <code>buf.toString('base64')</code> và phát thẳng <code>Buffer</code> nguyên bản: <code>socket.emit('thumb:recv', buf)</code>.</li>
<li>Thêm route <code>POST /api/uploads</code> trên <code>httpServer</code> và hoàn thiện <code>file:notify</code> theo đúng đặc tả mà <code>kiem-thu.mjs 6</code> kiểm tra:
  <ul>
  <li>Khai báo biến đếm toàn worker <code>let nextUploadId = 1</code> cạnh <code>const uploads = new Map()</code> trong <code>taoWorker</code> để sinh <code>fileId</code> dạng <code>up-N</code> bắt đầu từ 1 (<code>up-1</code>, <code>up-2</code>, …).</li>
  <li>Ở <code>POST /api/uploads</code>, gom từng mẩu nhị phân từ <code>req.on('data')</code>; nếu tổng vượt <code>2 * 1024 * 1024</code> (2 MB) thì trả HTTP <code>413</code> <code>{ error: 'payload too large' }</code> và gọi <code>req.destroy()</code>. Ở <code>req.on('end')</code>, ghép buffer, lưu <code>{ size: buf.length, firstByte: buf[0] ?? null }</code> vào <code>uploads</code> với khoá <code>fileId = &#96;up-&#36;{nextUploadId++}&#96;</code> rồi trả HTTP <code>201</code> <code>{ fileId, size: buf.length, worker: name }</code>. (Xem Gợi ý 2 để lấy khung mã có <code>TODO</code> cho <code>POST /api/uploads</code>.)</li>
  <li>Ở <code>socket.on('file:notify', ({ fileId, filename }, ack) =&gt; …)</code>, tra <code>uploads.get(fileId)</code> (nếu không thấy thì <code>ack?.({ error: 'upload not found' })</code>); ngược lại dựng đúng đối tượng <code>meta = { fileId, filename, size: saved.size, worker: name }</code>, phát <code>socket.emit('file:notified', meta)</code> và gọi <code>ack?.({ ok: true, meta })</code>. (Với đúng 4 trường này và <code>fileId: 'up-1'</code>, chuỗi JSON của <code>meta</code> dài đúng 86 byte.)</li>
  </ul>
</li>
</ol>
<p>Chạy Nhiệm vụ 6, sau đó chạy bộ nghiệm thu tổng hợp cho toàn bộ 5 nhiệm vụ:</p>
<pre><code class="language-bash">node chay/io-lab-2/khoi-dau/kiem-thu.mjs 6
node chay/io-lab-2/khoi-dau/kiem-thu.mjs all</code></pre>
<p><strong>Output mong đợi của <code>kiem-thu.mjs 6</code>:</strong></p>
<div class="out">=== TASK 6: BINARY PAYLOAD, MAXHTTPBUFFERSIZE 100 KB &amp; HTTP UPLOAD ===
[6.1 WebSocket ] nhan=Buffer 1024B (byte0=42) | day server-&gt;client=1078 B | placeholder451=true | base64=false
[6.2 Polling   ] nhan=Buffer 1024B (byte0=42) | day server-&gt;client=2033 B | placeholder451=true | base64=true
[6.3 Vuot 100KB] gui 250KB qua WS =&gt; server="transport error" | client="transport close" | handlerChay=false
[6.4 HTTP+Meta ] POST /api/uploads 250KB =&gt; HTTP 201 (fileId=up-1, size=250000B) | file:notify=86B | socketSong=true
KQ Task 6: PASS</div>
<p><strong>Output mong đợi của <code>kiem-thu.mjs all</code> (nghiệm thu cuối bài):</strong></p>
<div class="out">=== TASK 2: DO OVERHEAD BYTE TCP &amp; DO TRE RTT (POLLING VS WEBSOCKET) ===
[Tang Socket.IO] polling=681 B (20/20) | websocket=681 B (20/20)
[Tren day TCP]   polling   don-cuc | up= 1000 B | down= 1011 B | tong= 2011 B (~101 B/tin, 20/20)
[Tren day TCP]   websocket don-cuc | up=    0 B | down=  710 B | tong=  710 B (~ 36 B/tin, 20/20)
[Tren day TCP]   polling   thua    | up=10000 B | down= 3890 B | tong=13890 B (~695 B/tin, 20/20)
[Tren day TCP]   websocket thua    | up=    0 B | down=  710 B | tong=  710 B (~ 36 B/tin, 20/20)
[Ti le overhead] don-cuc: polling/ws = 2.8x | thua: polling/ws = 19.6x
[RTT gia lap 100ms] polling   emit+ack~105ms | 2 tin cach 10ms: tin1~54ms, tin2~155ms (lech ~101ms)
[RTT gia lap 100ms] websocket emit+ack~103ms | 2 tin cach 10ms: tin1~52ms, tin2~63ms (lech ~11ms)
KQ Task 2: PASS
=== TASK 3: PINGINTERVAL &amp; PINGTIMEOUT (PROXY IDLE 5S &amp; NGHEN 4G 1.5S) ===
[3.1 OPEN prod ] pingInterval=25000ms | pingTimeout=60000ms | maxDetect=85000ms
[3.2 Idle 5.0s ] giu song 6.2s: drops=0 | idleKills=0 | reason="none"
[3.3 Nghen 1.5s] qua nghen 4G 1.5s: songSot=true | reason="none"
[3.4 Mat mang  ] dong bang han: server="ping timeout" sau ~5.0s (ly thuyet 3.0s..5.0s, chap nhan &lt;= 6.0s)
KQ Task 3: PASS
=== TASK 4: STICKY SESSIONS &amp; WEBSOCKET UPGRADE TREN CUM 2 WORKER ===
[4.1 Doi chieu ] round-robin + transports:['websocket'] =&gt; connect=true (1 request duy nhat, mat duong lui polling)
[4.2 Mac dinh  ] connect=true | banDau=polling -&gt; nangCap=websocket | worker=worker-B
[4.3 Polling 5x] connect=true | 5 ack ve=[worker-A] (so worker=1) | engineErrors=0
[4.4 Phan tai  ] 6 IP khac nhau phan bo vao=[worker-A,worker-B] (2/2 worker)
KQ Task 4: PASS
=== TASK 5: 3 PHEP CHAN DOAN WIRE (OPEN+UPGRADE, STICKY, AUTH) ===
[Lenh 1 - OPEN ] chuan: HTTP=200 ping=25000/60000 maxPayload=100000 wsUpgrade=101
[Lenh 1 - Loi  ] thieuUpgrade: OPEN.upgrades=["websocket"] nhung wsUpgrade=400 | saiRoute=404 | congChet=0
[Lenh 2 - Sticky] round-robin=[400,200,400,200,400,200] sticky=false | daVa=[200,200,200,200,200,200] sticky=true
[Lenh 3 - Auth ] token sai: POST="ok" GET="44{"message":"unauthorized"}" | token dung: POST="ok" GET="40{"sid":"&lt;sid-socketio&gt;"}"
KQ Task 5: PASS
=== TASK 6: BINARY PAYLOAD, MAXHTTPBUFFERSIZE 100 KB &amp; HTTP UPLOAD ===
[6.1 WebSocket ] nhan=Buffer 1024B (byte0=42) | day server-&gt;client=1078 B | placeholder451=true | base64=false
[6.2 Polling   ] nhan=Buffer 1024B (byte0=42) | day server-&gt;client=2033 B | placeholder451=true | base64=true
[6.3 Vuot 100KB] gui 250KB qua WS =&gt; server="transport error" | client="transport close" | handlerChay=false
[6.4 HTTP+Meta ] POST /api/uploads 250KB =&gt; HTTP 201 (fileId=up-1, size=250000B) | file:notify=86B | socketSong=true
KQ Task 6: PASS
=== TONG KET NGHIEM THU: 5/5 nhiem vu PASS ===</div>
<p><strong>Đạt khi:</strong> WebSocket truyền <code>Buffer</code> 1 KB chỉ tốn <code>1078 B</code> trên dây (<code>placeholder451=true</code>, <code>base64=false</code>) so với Polling <code>2033 B</code> (<code>base64=true</code>), gói 250 KB qua Socket.IO bị cắt ngay với <code>transport error</code> / <code>transport close</code> và <code>handlerChay=false</code>, <code>POST /api/uploads</code> trả <code>201</code> kèm <code>file:notify</code> &lt; 200 B và <code>ack.ok === true</code> mà socket vẫn sống, và <code>kiem-thu.mjs all</code> chốt <code>=== TONG KET NGHIEM THU: 5/5 nhiem vu PASS ===</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<ol>
<li><strong>Kiểm tra sticky session bằng cách gọi 10 lần bắt tay mới không mang <code>sid</code>.</strong>
  <br><em>Triệu chứng:</em> Vòng lặp <code>curl</code> trả toàn <code>200 200 200…</code> nhưng người dùng polling thật vẫn ăn lỗi <code>400 Session ID unknown</code> ngẫu nhiên.
  <br><em>Nguyên nhân:</em> Mỗi request không có <code>sid</code> đều mở một phiên mới tinh trên bất kỳ worker nào round-robin chọn, nên worker nào cũng trả <code>200</code>.
  <br><em>Cách sửa:</em> Luôn lấy <strong>một</strong> <code>sid</code> duy nhất từ một lần bắt tay, rồi gửi nhiều lệnh <code>POST -d 6</code> mang kèm <code>&amp;sid=...</code>.</li>
<li><strong>Nhìn thấy <code>"upgrades":["websocket"]</code> trong gói <code>OPEN</code> rồi tưởng nginx đã hỗ trợ WebSocket.</strong>
  <br><em>Triệu chứng:</em> Gói <code>OPEN</code> quảng cáo đầy đủ <code>websocket</code> nhưng trình duyệt thực tế cứ kẹt mãi ở long-polling chậm chạp.
  <br><em>Nguyên nhân:</em> Danh sách <code>upgrades</code> do server Socket.IO tự viết ra mà không hề biết proxy phía trước có chặn hay không. Nếu nginx quên <code>proxy_http_version 1.1</code> hoặc header <code>Upgrade</code>/<code>Connection</code>, bước nâng cấp thật sẽ trả <code>400</code>.
  <br><em>Cách sửa:</em> Chạy riêng lệnh <code>curl</code> gửi header <code>Upgrade: websocket</code> và kiểm tra đúng mã HTTP <code>101</code>.</li>
<li><strong>Tự gọi <code>buf.toString('base64')</code> trước khi truyền vào <code>socket.emit()</code>.</strong>
  <br><em>Triệu chứng:</em> Ngay cả trên WebSocket, ảnh thumbnail 1 KB bị phình lên hơn 1.390 byte và phía client nhận về <code>string</code> thay vì <code>Buffer</code>.
  <br><em>Nguyên nhân:</em> Mã hoá base64 thủ công làm tăng +33% dung lượng và ép Socket.IO gửi khung văn bản thay vì khung nhị phân gốc (<code>opcode 0x02</code>).
  <br><em>Cách sửa:</em> Truyền thẳng <code>Buffer</code> / <code>Uint8Array</code> vào <code>socket.emit()</code>; Socket.IO tự gửi nhị phân gốc trên WebSocket và chỉ tự động rơi về base64 khi bắt buộc chạy polling.</li>
<li><strong>Gọi <code>execFileSync('curl', …)</code> trong cùng tiến trình Node đang chạy server HTTP.</strong>
  <br><em>Triệu chứng:</em> Script đứng im cho tới khi hết giờ (timeout).
  <br><em>Nguyên nhân:</em> Lệnh đồng bộ khoá cứng vòng lặp sự kiện (event loop) đơn luồng của Node, khiến chính server trong tiến trình đó không bao giờ trả lời được cho <code>curl</code>.
  <br><em>Cách sửa:</em> Dùng <code>execFile</code> bất đồng bộ (hoặc chạy server ở một tiến trình riêng).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng Redis adapter thay thế được sticky session, hoặc tin mù quáng vào <code>hash &#36;cookie_io</code>.</strong> Redis adapter (<a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Bài 5.1</a>) chỉ chuyển tiếp broadcast sự kiện room giữa các worker — nó KHÔNG BAO GIỜ chia sẻ bảng phiên polling của Engine.IO, nên thiếu sticky thì 50–75% phiên polling vẫn chết <code>400 Session ID unknown</code>. Nguy hiểm không kém là cấu hình <code>hash &#36;cookie_io</code> ở nginx: trên Socket.IO 4.8.3 mặc định server không đặt cookie <code>io</code>, và kể cả khi bật <code>{ cookie: true }</code> thì request bắt tay đầu tiên vẫn chưa mang cookie nên bị định tuyến khác với các request sau đã mang <code>io=...</code> (băm chuỗi rỗng luôn rơi về một worker cố định, còn các request sau băm chuỗi <code>sid</code> ngẫu nhiên có ~50% xác suất rơi sang worker kia — đo thực tế ở Bài 2.3 cho 3/5 phiên ăn <code>400</code>). Hãy dùng <code>ip_hash</code> hoặc bộ cân bằng tải hỗ trợ sticky cookie chủ động (như AWS ALB / Traefik / Cloudflare) và luôn kiểm chứng bằng phép thử 1 <code>sid</code> + nhiều POST.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tăng <code>maxHttpBufferSize</code> lên 20–100 MB để gửi file lớn qua Socket.IO.</strong> Engine.IO phải nạp trọn gói tin vào RAM trước khi gọi handler của bạn. Trên một VPS 6 GB RAM như cuongthai.com, kẻ xấu chỉ cần mở 50 kết nối và đồng loạt bắn payload 20 MB là ép tiến trình Node phình hơn 1 GB RAM ngay tức khắc — sập vì hết bộ nhớ (OOM) trước cả khi code ứng dụng kịp kiểm tra quyền! Hãy giữ <code>maxHttpBufferSize</code> nhỏ gọn (<code>100_000</code> byte cho chat + ảnh thu nhỏ, hoặc tối đa mặc định <code>1_000_000</code> byte) và chuyển tệp lớn sang route HTTP upload riêng (có chặn <code>413</code>), chỉ dùng Socket.IO báo một gói JSON nhỏ khi tải xong.</p></div>

<h3>💡 Gợi ý</h3>
<details><summary>Gợi ý 1 — Hướng nghĩ cho cả ba tệp (chưa có mã)</summary>
<ul>
<li><strong>Nhiệm vụ 2 (<code>chan-doan.mjs</code>):</strong> Lắng nghe <code>io.engine.on('connection', raw =&gt; …)</code> và bọc <code>raw.write</code> để cộng dồn <code>Buffer.byteLength(data)</code> trước khi gọi lại hàm <code>write</code> gốc. Đừng đếm ở socket TCP trong hàm này — Nhiệm vụ 2 đối chiếu byte tầng <code>io.engine</code> với byte dây TCP của proxy.</li>
<li><strong>Nhiệm vụ 3 (<code>gateway.mjs</code>):</strong> Kiểm đúng hai bất đẳng thức: <code>pingInterval &lt; proxy_idle_timeout</code> và <code>pingTimeout &gt; thời_gian_nghẽn_4G</code>.</li>
<li><strong>Nhiệm vụ 4 (<code>reverse-proxy.mjs</code>):</strong> Để chọn worker dính (sticky), lấy một khoá ổn định theo client rồi băm chia lấy dư cho <code>workers.length</code>. Với sự kiện <code>'upgrade'</code> của <code>http.Server</code>, hãy dựng lại dòng request HTTP + <code>req.rawHeaders</code> rồi đẩy qua <code>net.connect(target.port, '127.0.0.1')</code> và <code>pipe</code> hai chiều.</li>
<li><strong>Nhiệm vụ 5 (<code>chan-doan.mjs</code>):</strong> Gói <code>OPEN</code> luôn có dạng <code>'0' + JSON</code>. Phép thử sticky phải giữ MỘT <code>sid</code> và gửi POST thân <code>'6'</code>. Phép thử auth gồm 3 lượt HTTP: GET lấy <code>sid</code> → POST <code>40{...}</code> → GET đọc phản hồi kế tiếp.</li>
<li><strong>Nhiệm vụ 6 (<code>gateway.mjs</code>):</strong> Tuyệt đối không gọi <code>.toString('base64')</code> lên <code>Buffer</code> trước khi <code>emit</code>. Khai báo thêm biến đếm toàn worker <code>let nextUploadId = 1</code> ngay cạnh <code>const uploads = new Map()</code> trong <code>taoWorker</code> để sinh mã <code>up-N</code> tăng dần. Với <code>POST /api/uploads</code>, gom dữ liệu ở <code>req.on('data')</code>, cắt ngay bằng <code>413</code> + <code>req.destroy()</code> nếu vượt 2 MB, và ở <code>'end'</code> thì lưu metadata rồi trả <code>201</code> JSON.</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Hàm API, định dạng gói tin và khung <code>POST /api/uploads</code></summary>
<ul>
<li><strong>Hàm băm ổn định (<code>reverse-proxy.mjs</code>):</strong> Dùng FNV-1a 32-bit trên <code>clientKey</code>: khởi tạo <code>let hash = 2166136261</code>, lặp từng ký tự <code>hash ^= str.charCodeAt(i); hash = Math.imul(hash, 16777619);</code>, trả về <code>(hash &gt;&gt;&gt; 0) % workers.length</code>.</li>
<li><strong>Chuyển tiếp HTTP upgrade thô (<code>reverse-proxy.mjs</code>):</strong> Duyệt <code>for (let i = 0; i &lt; req.rawHeaders.length; i += 2)</code> để ghép từng dòng <code>&#36;{req.rawHeaders[i]}: &#36;{req.rawHeaders[i + 1]}&#92;r&#92;n</code>, kết thúc bằng <code>&#92;r&#92;n</code> + <code>head</code>, rồi <code>upstream.pipe(clientSocket); clientSocket.pipe(upstream);</code>.</li>
<li><strong>Phép thử nâng cấp WebSocket (<code>chan-doan.mjs</code>):</strong> Mở <code>net.connect(port, host)</code>, gửi <code>GET /socket.io/?EIO=4&amp;transport=websocket HTTP/1.1</code> kèm 4 header <code>Connection: Upgrade</code>, <code>Upgrade: websocket</code>, <code>Sec-WebSocket-Version: 13</code>, <code>Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==</code>, rồi tách mã 3 chữ số ở dòng đầu bằng <code>/^HTTP&#92;/&#92;d&#92;.&#92;d&#92;s+(&#92;d{3})/</code>.</li>
<li><strong>Gói auth qua polling (<code>chan-doan.mjs</code>):</strong> Gửi <code>POST /socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{sid}</code> với thân <code>40{"token":"tok-an"}</code> (hoặc <code>40</code> nếu không có token). Lượt <code>GET</code> kế tiếp trả <code>40{"sid":"..."}</code> nếu hợp lệ hoặc <code>44{"message":"unauthorized"}</code> nếu bị chặn.</li>
</ul>
<p>Khung mã có <code>TODO</code> cho route <code>POST /api/uploads</code> trong <code>taoWorker</code> (<code>gateway.mjs</code>):</p>
<pre><code class="language-javascript">const uploads = new Map();
let nextUploadId = 1; // bien dem toan worker -&gt; up-1, up-2, ...

// Ben trong http.createServer((req, res) =&gt; { ... }):
if (req.method === 'POST' &amp;&amp; req.url === '/api/uploads') {
  const chunks = [];
  let received = 0;
  let rejected = false;

  req.on('data', (chunk) =&gt; {
    received += chunk.length;
    if (received &gt; 2 * 1024 * 1024) {
      rejected = true;
      // TODO: tra writeHead(413, ...), end JSON { error: 'payload too large' } va goi req.destroy()
      return;
    }
    chunks.push(chunk);
  });

  req.on('end', () =&gt; {
    if (rejected) return;
    // TODO: ghep chunks bang Buffer.concat, tao fileId = &#96;up-&#36;{nextUploadId++}&#96;,
    // luu { size, firstByte } vao uploads va tra HTTP 201 JSON { fileId, size: buf.length, worker: name }
  });
  return;
}</code></pre>
</details>

<details><summary>Gợi ý 3 — Gần lời giải (đáp án nhịp tim và khung mã cho hai đoạn khó nhất)</summary>
<p><strong>Đáp án tính toán ở Nhiệm vụ 3 và vì sao chọn <code>2 s / 3 s</code> chứ không phải <code>4 s / 1 s</code>:</strong></p>
<ul>
<li><code>PROD_HEARTBEAT = { pingInterval: 25000, pingTimeout: 60000 }</code> (<code>25 s &lt; 60 s</code> của nginx / <code>100 s</code> của Cloudflare; <code>60 s</code> chịu khựng sóng 3G/4G VN; phát hiện chết tối đa = <code>85 s ≤ 90 s</code>).</li>
<li><code>LAB_HEARTBEAT = { pingInterval: 2000, pingTimeout: 3000 }</code> (<code>2 s &lt; 5 s</code> proxy idle với biên dư 3 s; <code>3 s &gt; 1,5 s</code> nghẽn 4G; phát hiện chết tối đa = <code>5,0 s</code>). Ngược lại, <code>4000 / 1000</code> trượt ngay kịch bản 3.3 vì <code>pingTimeout = 1,0 s &lt; 1,5 s</code> nghẽn 4G (bị ngắt nhầm <code>ping timeout</code>) và chỉ còn dư 1 s trước mốc idle 5 s của proxy.</li>
</ul>
<p>Đường hầm chuyển tiếp WebSocket <code>upgrade</code> trong <code>reverse-proxy.mjs</code>:</p>
<pre><code class="language-javascript">server.on('upgrade', (req, clientSocket, head) =&gt; {
  openSockets.add(clientSocket);
  clientSocket.on('close', () =&gt; openSockets.delete(clientSocket));
  if (mode === 'no-upgrade' || mode === 'bad-route') {
    const status = mode === 'bad-route' ? '404 Not Found' : '400 Bad Request';
    clientSocket.end(&#96;HTTP/1.1 &#36;{status}&#92;r&#92;nConnection: close&#92;r&#92;nContent-Length: 0&#92;r&#92;n&#92;r&#92;n&#96;);
    return;
  }
  const target = pickWorker(req);
  const upstream = net.connect(target.port, '127.0.0.1', () =&gt; {
    let raw = &#96;&#36;{req.method} &#36;{req.url} HTTP/&#36;{req.httpVersion}&#92;r&#92;n&#96;;
    for (let i = 0; i &lt; req.rawHeaders.length; i += 2) {
      raw += &#96;&#36;{req.rawHeaders[i]}: &#36;{req.rawHeaders[i + 1]}&#92;r&#92;n&#96;;
    }
    raw += '&#92;r&#92;n';
    upstream.write(raw);
    if (head &amp;&amp; head.length) upstream.write(head);
    upstream.pipe(clientSocket);
    clientSocket.pipe(upstream);
  });
  openSockets.add(upstream);
  upstream.on('close', () =&gt; openSockets.delete(upstream));
  upstream.on('error', () =&gt; clientSocket.destroy());
  clientSocket.on('error', () =&gt; upstream.destroy());
});</code></pre>
<p>Phép dò sticky đúng cách trong <code>chan-doan.mjs</code>:</p>
<pre><code class="language-javascript">const openRes = await httpRequest(baseUrl, '/socket.io/?EIO=4&amp;transport=polling', { headers });
const { sid } = JSON.parse(openRes.body.slice(1));
const statuses = [];
for (let i = 0; i &lt; probes; i++) {
  const r = await httpRequest(baseUrl, &#96;/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{encodeURIComponent(sid)}&#96;, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'text/plain' },
    body: '6',
  });
  statuses.push(r.status);
}</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Chẩn đoán 4 sự cố</td><td>1</td><td>Chạy <code>kiem-thu.mjs 1</code> trên bản khởi đầu và ghép đúng cả 4 triệu chứng với nguyên nhân, tệp sửa và bài nền</td></tr>
<tr><td>Nhiệm vụ 2 — Đo overhead &amp; RTT</td><td>1.5</td><td><code>kiem-thu.mjs 2</code> in <code>681 B</code> bằng nhau ở tầng Socket.IO, tỷ lệ TCP thưa &gt;10×, lệch 2 tin polling &gt; WS trên 50 ms và <code>KQ Task 2: PASS</code></td></tr>
<tr><td>Nhiệm vụ 3 — Tinh chỉnh nhịp tim</td><td>1.5</td><td><code>kiem-thu.mjs 3</code> xác nhận <code>25000/60000</code> bản prod, 0 lần rớt qua proxy idle 5 s, sống qua nghẽn 1,5 s và bắt được <code>ping timeout</code> khi đóng băng (<code>PASS</code>)</td></tr>
<tr><td>Nhiệm vụ 4 — Sticky session &amp; WS upgrade</td><td>2</td><td><code>kiem-thu.mjs 4</code> xác nhận nâng cấp polling→WebSocket, 5 ack polling vào đúng 1 worker với <code>engineErrors=0</code> và 6 IP chia đều 2 worker (<code>PASS</code>)</td></tr>
<tr><td>Nhiệm vụ 5 — 3 phép dò wire &amp; <code>curl</code> thật</td><td>2</td><td><code>kiem-thu.mjs 5</code> bắt được <code>wsUpgrade=400</code>, <code>404</code>, <code>0</code>, round-robin <code>400/200</code>, auth <code>44</code> vs <code>40</code> (<code>PASS</code>) và <code>chay-curl.mjs</code> chạy xanh</td></tr>
<tr><td>Nhiệm vụ 6 — Binary gốc, trần 100 KB &amp; HTTP upload</td><td>2</td><td><code>kiem-thu.mjs 6</code> chứng minh Buffer gốc (1078 B vs 2033 B), cắt gói 250 KB với <code>handlerChay=false</code>, HTTP <code>201</code> + <code>file:notify</code> &lt; 200 B với <code>ack.ok === true</code> và <code>all</code> chốt <code>5/5 PASS</code></td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td><strong>Đạt chuẩn khi ≥ 8,0/10 và <code>kiem-thu.mjs all</code> đạt <code>5/5 PASS</code></strong></td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Lời giải đầy đủ cho <code>chay/io-lab-2/giai/gateway.mjs</code>:</p>
<pre><code class="language-javascript">// LOI GIAI THAM KHAO — Worker gateway cho LabFlow Live Desk (Chuong 2: Transport &amp; Upgrade)
import http from 'node:http';
import { Server } from 'socket.io';

// Cau hinh production khop cuongthai.com (Bai 2.2):
// pingInterval = 25 s (&lt; nginx 60 s, Cloudflare 100 s) · pingTimeout = 60 s (chiu 3G/4G VN, max phat hien 85 s)
export const PROD_HEARTBEAT = { pingInterval: 25000, pingTimeout: 60000 };

// Cau hinh rut gon cho bai kiem thu cuc bo sau proxy idle 5 s va nghen 4G 1,5 s:
// pingInterval = 2 s (&lt; 5 s) · pingTimeout = 3 s (&gt; 1,5 s)
export const LAB_HEARTBEAT = { pingInterval: 2000, pingTimeout: 3000 };

// Tran moi tin Socket.IO (Bai 2.5): 100 KB cho thumbnail nho, chan DDoS RAM bang payload lon
export const MAX_SOCKET_BYTES = 100_000;
const MAX_HTTP_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB cho HTTP upload rieng

const TOKENS = {
  'tok-an': { userId: 101, name: 'An', role: 'student' },
  'tok-binh': { userId: 202, name: 'Binh', role: 'ta' },
};

export async function taoWorker({
  name = 'worker-A',
  port,
  profile = 'lab',
  pingInterval,
  pingTimeout,
  maxHttpBufferSize = MAX_SOCKET_BYTES,
  requireAuth = true,
  cookie = false,
  onEvent = () =&gt; {},
}) {
  const hb = profile === 'prod' ? PROD_HEARTBEAT : LAB_HEARTBEAT;
  const finalPingInterval = pingInterval ?? hb.pingInterval;
  const finalPingTimeout = pingTimeout ?? hb.pingTimeout;

  const uploads = new Map();
  let nextUploadId = 1;

  const httpServer = http.createServer((req, res) =&gt; {
    // 1) Health check don gian
    if (req.method === 'GET' &amp;&amp; req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, worker: name }));
      return;
    }

    // 2) Route HTTP upload rieng cho tep lon (&gt; 100 KB), KHONG day qua Socket.IO (Bai 2.5)
    if (req.method === 'POST' &amp;&amp; req.url === '/api/uploads') {
      const chunks = [];
      let total = 0;
      let rejected = false;

      req.on('data', (chunk) =&gt; {
        total += chunk.length;
        if (total &gt; MAX_HTTP_UPLOAD_BYTES) {
          rejected = true;
          res.writeHead(413, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'payload too large' }));
          req.destroy();
          return;
        }
        chunks.push(chunk);
      });

      req.on('end', () =&gt; {
        if (rejected) return;
        const fileId = &#96;up-&#36;{nextUploadId++}&#96;;
        const buf = Buffer.concat(chunks);
        uploads.set(fileId, { size: buf.length, firstByte: buf[0] ?? null });
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ fileId, size: buf.length, worker: name }));
      });
      return;
    }

    // De /socket.io/ cho engine.io xu ly; moi path khac tra 404
    if (!req.url?.startsWith('/socket.io/')) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'not found' }));
    }
  });

  const io = new Server(httpServer, {
    pingInterval: finalPingInterval,
    pingTimeout: finalPingTimeout,
    maxHttpBufferSize,
    cookie,
  });

  // Ghi nhan loi tang engine.io (vd ma 1 = "Session ID unknown" khi thieu sticky)
  io.engine.on('connection_error', (err) =&gt; {
    onEvent({ type: 'engine_error', worker: name, code: err.code, message: err.message });
  });

  if (requireAuth) {
    io.use((socket, next) =&gt; {
      const token = socket.handshake.auth?.token;
      const user = typeof token === 'string' ? TOKENS[token] : null;
      if (!user) {
        return next(new Error('unauthorized'));
      }
      socket.data.user = user;
      next();
    });
  }

  let thumbHandlerRuns = 0;

  io.on('connection', (socket) =&gt; {
    const user = socket.data.user ?? { userId: 0, name: 'Guest' };
    onEvent({
      type: 'connect',
      worker: name,
      user: user.name,
      transport: socket.conn.transport.name,
    });

    socket.on('ping:worker', (payload, ack) =&gt; {
      ack?.({ worker: name, seq: payload?.seq ?? 0, transport: socket.conn.transport.name });
    });

    // Nhan thumbnail nhi phan (&lt;= 100 KB) va phat lai dung Buffer — KHONG tu ma hoa base64
    socket.on('thumb:send', (buf) =&gt; {
      thumbHandlerRuns++;
      onEvent({ type: 'thumb', worker: name, isBuffer: Buffer.isBuffer(buf), size: buf?.length ?? 0 });
      socket.emit('thumb:recv', buf);
    });

    // Sau khi upload tep lon qua POST /api/uploads, Socket.IO chi bao metadata nho (&lt; 200 B)
    socket.on('file:notify', ({ fileId, filename }, ack) =&gt; {
      const saved = uploads.get(fileId);
      if (!saved) {
        ack?.({ error: 'upload not found' });
        return;
      }
      const meta = { fileId, filename, size: saved.size, worker: name };
      socket.emit('file:notified', meta);
      ack?.({ ok: true, meta });
    });

    socket.on('disconnect', (reason) =&gt; {
      onEvent({ type: 'disconnect', worker: name, user: user.name, reason });
    });
  });

  await new Promise((resolve, reject) =&gt; {
    httpServer.on('error', reject);
    httpServer.listen(port, '127.0.0.1', resolve);
  });

  return {
    name,
    port,
    io,
    httpServer,
    getThumbHandlerRuns: () =&gt; thumbHandlerRuns,
    getUploadsCount: () =&gt; uploads.size,
    async close() {
      await new Promise((r) =&gt; io.close(r));
    },
  };
}</code></pre>
<p>Lời giải đầy đủ cho <code>chay/io-lab-2/giai/reverse-proxy.mjs</code>:</p>
<pre><code class="language-javascript">// LOI GIAI THAM KHAO — Reverse proxy 2 worker mo phong nginx (Sticky Sessions + WebSocket Upgrade)
import http from 'node:http';
import net from 'node:net';

// Bam chuoi on dinh (FNV-1a 32-bit) de chon worker co dinh theo khoa client (mo phong ip_hash cua nginx)
function bamChuoi(str) {
  let hash = 2166136261;
  for (let i = 0; i &lt; str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash &gt;&gt;&gt; 0;
}

function docCookie(cookieHeader, key) {
  if (!cookieHeader) return '';
  for (const part of cookieHeader.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === key) return rest.join('=');
  }
  return '';
}

// Chon worker bang khoa on dinh cua client (x-client-ip / x-forwarded-for / remoteAddress)
export function chonWorkerSticky(req, workers) {
  const clientKey = String(
    req.headers['x-client-ip'] ||
      req.headers['x-forwarded-for'] ||
      req.socket?.remoteAddress ||
      '127.0.0.1',
  )
    .split(',')[0]
    .trim();
  return workers[bamChuoi(clientKey) % workers.length];
}

export async function taoReverseProxy({ listenPort, workers, mode = 'default' }) {
  let rrIndex = 0;
  const openSockets = new Set();

  function pickWorker(req) {
    if (mode === 'round-robin') {
      return workers[rrIndex++ % workers.length];
    }
    if (mode === 'cookie-broken') {
      // Mo phong bay hash $cookie_io trong Bai 2.3: request dau chua co cookie (chuoi rong -&gt; 1 worker co dinh),
      // request sau mang io=&lt;sid&gt; -&gt; bam ra worker khac ~50% so phien
      const ioCookie = docCookie(req.headers.cookie, 'io');
      return workers[bamChuoi(ioCookie) % workers.length];
    }
    return chonWorkerSticky(req, workers);
  }

  const server = http.createServer((req, res) =&gt; {
    // Mo phong nginx chi dinh tuyen /api/ ma quen location /socket.io/ (Bai 2.4 -&gt; 404)
    if (mode === 'bad-route' &amp;&amp; req.url?.startsWith('/socket.io/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }

    if (!req.url?.startsWith('/socket.io/') &amp;&amp; !req.url?.startsWith('/api/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }

    const target = pickWorker(req);
    const proxyReq = http.request(
      {
        hostname: '127.0.0.1',
        port: target.port,
        path: req.url,
        method: req.method,
        headers: req.headers,
      },
      (proxyRes) =&gt; {
        res.writeHead(proxyRes.statusCode ?? 502, proxyRes.headers);
        proxyRes.pipe(res);
      },
    );

    proxyReq.on('error', () =&gt; {
      if (!res.headersSent) {
        res.writeHead(502, { 'Content-Type': 'text/plain' });
      }
      res.end('Bad Gateway');
    });

    req.pipe(proxyReq);
  });

  // Xu ly cu nang cap WebSocket (Upgrade: websocket -&gt; 101 Switching Protocols)
  server.on('upgrade', (req, clientSocket, head) =&gt; {
    openSockets.add(clientSocket);
    clientSocket.on('close', () =&gt; openSockets.delete(clientSocket));

    // Mo phong nginx thieu proxy_set_header Upgrade / Connection (Bai 2.4 -&gt; 400)
    if (mode === 'no-upgrade' || mode === 'bad-route') {
      const status = mode === 'bad-route' ? '404 Not Found' : '400 Bad Request';
      clientSocket.end(&#96;HTTP/1.1 &#36;{status}&#92;r&#92;nConnection: close&#92;r&#92;nContent-Length: 0&#92;r&#92;n&#92;r&#92;n&#96;);
      return;
    }

    const target = pickWorker(req);
    const upstream = net.connect(target.port, '127.0.0.1', () =&gt; {
      let raw = &#96;&#36;{req.method} &#36;{req.url} HTTP/&#36;{req.httpVersion}&#92;r&#92;n&#96;;
      for (let i = 0; i &lt; req.rawHeaders.length; i += 2) {
        raw += &#96;&#36;{req.rawHeaders[i]}: &#36;{req.rawHeaders[i + 1]}&#92;r&#92;n&#96;;
      }
      raw += '&#92;r&#92;n';
      upstream.write(raw);
      if (head &amp;&amp; head.length) upstream.write(head);
      upstream.pipe(clientSocket);
      clientSocket.pipe(upstream);
    });

    openSockets.add(upstream);
    upstream.on('close', () =&gt; openSockets.delete(upstream));
    upstream.on('error', () =&gt; clientSocket.destroy());
    clientSocket.on('error', () =&gt; upstream.destroy());
  });

  server.on('connection', (sock) =&gt; {
    openSockets.add(sock);
    sock.on('close', () =&gt; openSockets.delete(sock));
  });

  await new Promise((resolve, reject) =&gt; {
    server.on('error', reject);
    server.listen(listenPort, '127.0.0.1', resolve);
  });

  return {
    port: listenPort,
    async close() {
      for (const s of openSockets) s.destroy();
      openSockets.clear();
      await new Promise((r) =&gt; server.close(r));
    },
  };
}</code></pre>
<p>Lời giải đầy đủ cho <code>chay/io-lab-2/giai/chan-doan.mjs</code>:</p>
<pre><code class="language-javascript">// LOI GIAI THAM KHAO — Cong cu do overhead tang Socket.IO va 3 phep chan doan transport (Bai 2.1 &amp; 2.4)
import http from 'node:http';
import net from 'node:net';
import { Server } from 'socket.io';
import { io as createClient } from 'socket.io-client';

function httpRequest(baseUrl, path, { method = 'GET', headers = {}, body = null, timeoutMs = 2500 } = {}) {
  return new Promise((resolve) =&gt; {
    const u = new URL(path, baseUrl);
    const req = http.request(
      {
        hostname: u.hostname,
        port: Number(u.port),
        path: u.pathname + u.search,
        method,
        headers,
        timeout: timeoutMs,
      },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
            error: null,
          });
        });
      },
    );
    req.on('timeout', () =&gt; req.destroy(new Error('timeout')));
    req.on('error', (err) =&gt; {
      resolve({ status: 0, headers: {}, body: '', error: err.code || err.message });
    });
    if (body !== null) req.write(body);
    req.end();
  });
}

// Gui yeu cau nang cap WebSocket tho de kiem tra proxy co cho 101 Switching Protocols hay tra 400 (Bai 2.4)
function probeWsUpgrade(baseUrl, headers = {}) {
  return new Promise((resolve) =&gt; {
    const u = new URL('/socket.io/?EIO=4&amp;transport=websocket', baseUrl);
    const sock = net.connect(Number(u.port), u.hostname);
    let data = '';
    let settled = false;
    const finish = (status) =&gt; {
      if (settled) return;
      settled = true;
      sock.destroy();
      resolve(status);
    };

    sock.setTimeout(2000, () =&gt; finish(0));
    sock.on('error', () =&gt; finish(0));
    sock.on('connect', () =&gt; {
      const extra = Object.entries(headers)
        .map(([k, v]) =&gt; &#96;&#36;{k}: &#36;{v}&#92;r&#92;n&#96;)
        .join('');
      sock.write(
        &#96;GET &#36;{u.pathname}&#36;{u.search} HTTP/1.1&#92;r&#92;n&#96; +
          &#96;Host: &#36;{u.host}&#92;r&#92;n&#96; +
          &#96;Connection: Upgrade&#92;r&#92;n&#96; +
          &#96;Upgrade: websocket&#92;r&#92;n&#96; +
          &#96;Sec-WebSocket-Version: 13&#92;r&#92;n&#96; +
          &#96;Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==&#92;r&#92;n&#96; +
          extra +
          &#96;&#92;r&#92;n&#96;,
      );
    });
    sock.on('data', (chunk) =&gt; {
      data += chunk.toString('latin1');
      const idx = data.indexOf('&#92;r&#92;n');
      if (idx !== -1) {
        const line = data.slice(0, idx);
        const m = line.match(/^HTTP&#92;/&#92;d&#92;.&#92;d&#92;s+(&#92;d{3})/);
        finish(m ? Number(m[1]) : 0);
      }
    });
  });
}

// Nhiem vu 2 (Bai 2.1): Do byte o TANG Socket.IO/engine.io cho cung 20 tin tren polling vs websocket
export async function doTangSocketIO(transport, port, count = 20) {
  const srv = http.createServer();
  const io = new Server(srv);
  let bytesFromServer = 0;

  io.engine.on('connection', (raw) =&gt; {
    const orig = raw.write.bind(raw);
    raw.write = (data, ...args) =&gt; {
      bytesFromServer += Buffer.byteLength(data);
      return orig(data, ...args);
    };
  });

  io.on('connection', (socket) =&gt; {
    for (let i = 0; i &lt; count; i++) {
      socket.emit('m', { i, t: 'hello world' });
    }
  });

  await new Promise((resolve, reject) =&gt; {
    srv.on('error', reject);
    srv.listen(port, '127.0.0.1', resolve);
  });

  const client = createClient(&#96;http://127.0.0.1:&#36;{port}&#96;, {
    transports: [transport],
    reconnection: false,
  });

  let msgsReceived = 0;
  await new Promise((resolve) =&gt; {
    const timer = setTimeout(resolve, 1500);
    timer.unref();
    client.on('m', () =&gt; {
      msgsReceived++;
      if (msgsReceived &gt;= count) {
        clearTimeout(timer);
        resolve();
      }
    });
  });

  client.close();
  await new Promise((r) =&gt; io.close(r));
  return { transport, bytesFromServer, msgsReceived };
}

// Nhiem vu 5 — Lenh 1 (Bai 2.4): Doc goi engine.io OPEN (0{...}) VA thu nang cap WebSocket (101 vs 400)
export async function kiemTraOpenVaUpgrade(baseUrl, { clientIp = '10.0.0.1' } = {}) {
  const headers = { 'x-client-ip': clientIp };
  const res = await httpRequest(baseUrl, '/socket.io/?EIO=4&amp;transport=polling', { headers });

  if (res.status === 0) {
    return {
      status: 0,
      error: res.error,
      open: null,
      wsUpgradeStatus: 0,
    };
  }

  let open = null;
  if (res.status === 200 &amp;&amp; res.body.startsWith('0{')) {
    try {
      open = JSON.parse(res.body.slice(1));
    } catch {
      open = null;
    }
  }

  const wsUpgradeStatus = res.status === 200 ? await probeWsUpgrade(baseUrl, headers) : res.status;
  return {
    status: res.status,
    error: null,
    open,
    wsUpgradeStatus,
  };
}

// Nhiem vu 5 — Lenh 2 (Bai 2.3 &amp; 2.4): Kiem sticky DUNG CACH — lay 1 sid roi gui N lenh POST mang cung sid do
export async function kiemTraSticky(baseUrl, probes = 6, { clientIp = '10.0.0.1' } = {}) {
  const headers = { 'x-client-ip': clientIp };
  const openRes = await httpRequest(baseUrl, '/socket.io/?EIO=4&amp;transport=polling', { headers });
  if (openRes.status !== 200 || !openRes.body.startsWith('0{')) {
    return { sidObtained: false, statuses: [openRes.status], sticky: false };
  }

  const { sid } = JSON.parse(openRes.body.slice(1));
  const statuses = [];
  for (let i = 0; i &lt; probes; i++) {
    const r = await httpRequest(baseUrl, &#96;/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{encodeURIComponent(sid)}&#96;, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'text/plain' },
      body: '6', // goi noop cua engine.io
    });
    statuses.push(r.status);
  }

  return {
    sidObtained: true,
    statuses,
    sticky: statuses.length === probes &amp;&amp; statuses.every((s) =&gt; s === 200),
  };
}

// Nhiem vu 5 — Lenh 3 (Bai 2.4): Kiem auth bang 3 luot HTTP (GET sid -&gt; POST 40{"token":...} -&gt; GET doc 44 hay 40)
export async function kiemTraAuth(baseUrl, token, { clientIp = '10.0.0.1' } = {}) {
  const headers = { 'x-client-ip': clientIp };
  const openRes = await httpRequest(baseUrl, '/socket.io/?EIO=4&amp;transport=polling', { headers });
  if (openRes.status !== 200 || !openRes.body.startsWith('0{')) {
    return { postBody: '', packet: '', accepted: false, rejected: false };
  }
  const { sid } = JSON.parse(openRes.body.slice(1));

  const connectPayload = token ? &#96;40&#36;{JSON.stringify({ token })}&#96; : '40';
  const postRes = await httpRequest(
    baseUrl,
    &#96;/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{encodeURIComponent(sid)}&#96;,
    {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'text/plain' },
      body: connectPayload,
    },
  );

  const pollRes = await httpRequest(
    baseUrl,
    &#96;/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{encodeURIComponent(sid)}&#96;,
    { headers },
  );

  const packet = pollRes.body.trim();
  return {
    postBody: postRes.body.trim(),
    packet,
    accepted: packet.startsWith('40{'),
    rejected: packet.startsWith('44{'),
  };
}</code></pre>
<p>Output chạy thật của <code>node chay/io-lab-2/giai/kiem-thu.mjs all</code>:</p>
<div class="out">=== TASK 2: DO OVERHEAD BYTE TCP &amp; DO TRE RTT (POLLING VS WEBSOCKET) ===
…
KQ Task 2: PASS
=== TASK 3: PINGINTERVAL &amp; PINGTIMEOUT (PROXY IDLE 5S &amp; NGHEN 4G 1.5S) ===
…
KQ Task 3: PASS
=== TASK 4: STICKY SESSIONS &amp; WEBSOCKET UPGRADE TREN CUM 2 WORKER ===
…
KQ Task 4: PASS
=== TASK 5: 3 PHEP CHAN DOAN WIRE (OPEN+UPGRADE, STICKY, AUTH) ===
…
KQ Task 5: PASS
=== TASK 6: BINARY PAYLOAD, MAXHTTPBUFFERSIZE 100 KB &amp; HTTP UPLOAD ===
…
KQ Task 6: PASS
=== TONG KET NGHIEM THU: 5/5 nhiem vu PASS ===</div>
<p><strong>Giải thích vì sao từng quyết định là đúng:</strong></p>
<ul>
<li><strong>Tách <code>PROD_HEARTBEAT</code> (25 s / 60 s) và <code>LAB_HEARTBEAT</code> (2 s / 3 s):</strong> Bản production giữ 25 s nhỏ hơn rõ rệt mốc idle 60 s của nginx và 100 s của Cloudflare, đồng thời nới 60 s chờ pong để người dùng 3G/4G VN không bị văng khi qua thang máy/hầm; bản lab thu nhỏ theo đúng tỷ lệ bất đẳng thức (<code>2 s &lt; 5 s</code>, <code>3 s &gt; 1,5 s</code>) để chạy nghiệm thu chỉ mất 6 giây thay vì đợi 85 giây.</li>
<li><strong>Băm FNV-1a theo khoá client + nối đường hầm TCP cho <code>upgrade</code> trong <code>reverse-proxy.mjs</code>:</strong> Băm khoá ổn định đảm bảo mọi request polling mang <code>sid</code> của cùng một người dùng quay về đúng worker đang giữ phiên trong RAM, nhưng nhiều người dùng vẫn chia tải đều cho cả cụm. Ghi lại nguyên văn <code>req.rawHeaders</code> ở sự kiện <code>'upgrade'</code> giữ nguyên <code>Upgrade</code>, <code>Connection</code>, <code>Sec-WebSocket-Key</code> để cú bắt tay HTTP <code>101</code> thông suốt.</li>
<li><strong>Dùng 1 <code>sid</code> gửi nhiều POST trong <code>chan-doan.mjs</code>:</strong> Gửi lại cùng <code>sid</code> với gói noop <code>6</code> vạch trần ngay mọi proxy không sticky (trả xen kẽ <code>400/200</code>), tránh bẫy xanh giả khi gọi bắt tay mới.</li>
<li><strong><code>Buffer</code> nguyên bản + trần 100 KB + <code>POST /api/uploads</code>:</strong> Phát thẳng <code>Buffer</code> giúp Engine.IO đóng gói khung nhị phân WebSocket (<code>opcode 0x02</code>), không tốn +33% base64. Hạ <code>maxHttpBufferSize</code> xuống <code>100_000</code> byte cắt ngay gói khổng lồ ở tầng transport trước khi handler ứng dụng chạy, còn tệp ảnh lớn đi đường HTTP rồi chỉ bắn tin metadata 86 byte qua Socket.IO.</li>
</ul>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>Tái hiện tận mắt bẫy <code>hash &#36;cookie_io</code> trên 2 worker:</strong> Khởi chạy <code>worker-A</code> (<code>19194</code>) và <code>worker-B</code> (<code>19195</code>) với tuỳ chọn <code>{ cookie: true }</code> sau <code>taoReverseProxy({ listenPort: 19196, workers, mode: 'cookie-broken' })</code>. Chạy 10 phiên liên tiếp: mỗi phiên gọi GET bắt tay (chưa có cookie), lấy cookie <code>Set-Cookie: io=...</code> trả về, rồi gửi 3 lệnh POST kèm cookie và <code>sid</code> đó.<br><strong>Đạt khi:</strong> Script in mã HTTP của 3 lượt POST cho cả 10 phiên và chứng minh khoảng một nửa số phiên nhận <code>400 400 400</code> vì lượt bắt tay đầu chưa có cookie bị đưa nhầm sang worker khác với worker mà hàm băm cookie chọn.</li>
<li><strong>Đo chi phí băng thông nhịp tim của 50 client WebSocket đồng thời:</strong> Cho 50 client (<code>transports: ['websocket']</code>) nối qua <code>taoProxyDemByte</code> tới một worker đặt <code>pingInterval: 1000, pingTimeout: 3000</code>, để nhàn rỗi 5 giây rồi đo tổng byte payload TCP lên/xuống (lưu ý: <code>taoProxyDemByte</code> chỉ đếm byte payload TCP, không tính header TCP/IP tầng dưới). In ra số byte đo được cho mỗi cặp ping/pong và ngoại suy cho <code>N = 10.000</code> socket ở <code>pingInterval = 25 s</code> bằng công thức <code>N × (ping + pong) / pingInterval</code> (với ~3 B ping + ~7 B pong, kết quả là <code>10.000 × 10 B / 25 s = 4.000 B/s ≈ 4 KB/s</code> payload TCP).<br><strong>Đạt khi:</strong> Script in số byte đo được cho mỗi cặp ping/pong (~3 B ping + ~7 B pong ở tầng khung WebSocket) và xác nhận kết quả ngoại suy khớp đúng công thức <code>N × (ping + pong) / pingInterval</code> (~4 KB/s payload TCP cho 10.000 socket ở chu kỳ 25 s).</li>
<li><strong>Thêm kiểm băm SHA-256 dạng stream và bài kiểm <code>413</code> cho <code>POST /api/uploads</code>:</strong> Nâng cấp route <code>POST /api/uploads</code> trong <code>gateway.mjs</code> để cập nhật <code>crypto.createHash('sha256')</code> theo từng chunk đi vào mà không giữ trọn buffer trong RAM, trả thêm trường <code>sha256</code>, rồi viết script bắn thử một tệp 2,5 MB.<br><strong>Đạt khi:</strong> Tệp 250 KB trả <code>HTTP 201</code> kèm mã SHA-256 khớp tuyệt đối, còn tệp 2,5 MB bị chặn ngay với <code>HTTP 413 {"error":"payload too large"}</code> mà không làm phình bộ nhớ.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Khi đi thực tập OJT (như ở FPT Software) hoặc tự vận hành VPS như cuongthai.com, nhóm lỗi tầng transport là cú sốc phổ biến nhất lúc đưa app realtime từ <code>localhost</code> lên staging/production. Trên <code>localhost</code>, RTT bằng 0 ms, chỉ có 1 worker và không có nginx/Cloudflare chắn trước — nên overhead polling, idle timeout, thiếu sticky session và thiếu header <code>Upgrade</code> đều ẩn kỹ cho tới đúng ngày deploy.</p>
<ul>
<li><strong>Câu phỏng vấn 1:</strong> <em>"Vì sao Socket.IO bắt đầu bằng HTTP long-polling rồi mới nâng cấp lên WebSocket, và overhead thật sự của polling nằm ở đâu?"</em><br><strong>Trả lời mẫu:</strong> Khởi đầu bằng HTTP đảm bảo kết nối xuyên qua được tường lửa và proxy công ty hay chặn WebSocket. Ở tầng dữ liệu Socket.IO, hai transport tốn số byte y hệt nhau; chi phí thật của polling nằm ở việc lặp đi lặp lại ~500–1.000 byte HTTP header/cookie mỗi vòng hỏi (nặng hơn 2,8×–19×+ trên dây TCP tuỳ độ dồn cục) và phát sinh thêm 1 RTT cho các tin gửi nối tiếp.</li>
<li><strong>Câu phỏng vấn 2:</strong> <em>"Bên mình vừa scale backend Node.js Socket.IO lên 2 instance có gắn Redis adapter, sao một nửa user vẫn bị lỗi HTTP 400 <code>Session ID unknown</code>?"</em><br><strong>Trả lời mẫu:</strong> Redis adapter chỉ truyền broadcast sự kiện Socket.IO (<code>io.to(room).emit</code>) giữa các worker — nó KHÔNG chia sẻ trạng thái phiên polling của Engine.IO nằm trong RAM từng worker. Bạn vẫn bắt buộc phải bật sticky session (ví dụ <code>ip_hash</code> hoặc sticky cookie của load balancer) ở reverse proxy để mọi request polling mang cùng <code>sid</code> đi về đúng một worker.</li>
<li><strong>Câu phỏng vấn 3:</strong> <em>"Kết nối WebSocket cứ đều đặn 60 giây lại rớt với lý do <code>transport close</code>, server không ghi một dòng lỗi nào. Bạn kiểm tra gì đầu tiên?"</em><br><strong>Trả lời mẫu:</strong> Đối chiếu ngay con số 60 giây với <code>proxy_read_timeout</code> của mọi proxy dọc đường đi (nginx mặc định đúng 60 s, Cloudflare Free 100 s) và dùng <code>curl .../socket.io/?EIO=4&amp;transport=polling</code> đọc <code>pingInterval</code> đang chạy thật. Nếu <code>pingInterval</code> lớn hơn timeout của proxy thì proxy lặng lẽ cắt kết nối nhàn rỗi; cần giữ <code>pingInterval</code> nhỏ hơn (vd 25 s) và tăng <code>proxy_read_timeout</code> của nginx (vd 3600 s).</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">HTTP header overhead (chi phí tiêu đề HTTP)</span><span class="v">Cookie, User-Agent và header request/response bị lặp lại ở mọi lượt polling — nguồn tốn byte thật sự của polling.</span></div>
<div class="kv"><span class="k">Burstiness (độ dồn cục của tin)</span><span class="v">Mức độ các tin nhắn đến gom cụm; tin dồn cục chia chung một HTTP header (2,8×), còn chat thưa trả riêng từng tin (19,6×+).</span></div>
<div class="kv"><span class="k">pingInterval / pingTimeout (chu kỳ ping / hạn chờ pong)</span><span class="v">Nhịp giữ kết nối sống (phải nhỏ hơn idle timeout của proxy) và cửa sổ chờ hồi âm; tổng hai số là độ trễ tối đa phát hiện client chết.</span></div>
<div class="kv"><span class="k">Sticky session (phiên dính)</span><span class="v">Cơ chế định tuyến ở reverse proxy ghim mọi request của một client về cùng một worker để Engine.IO tìm thấy <code>sid</code> trong RAM.</span></div>
<div class="kv"><span class="k">OPEN packet — <code>0{...}</code> (gói mở phiên)</span><span class="v">Phản hồi bắt tay đầu tiên của Engine.IO công bố <code>sid</code>, <code>upgrades</code>, <code>pingInterval</code>, <code>pingTimeout</code> và <code>maxPayload</code>.</span></div>
<div class="kv"><span class="k">Native binary frame (khung nhị phân gốc 0x02)</span><span class="v">Khung WebSocket chở byte thô đi ngay sau khung giữ chỗ <code>451-…</code> — không bị phình +33% vì mã hoá base64.</span></div>
<div class="kv"><span class="k">maxHttpBufferSize (trần kích thước một gói tin)</span><span class="v">Giới hạn byte tối đa mỗi tin mà Engine.IO chấp nhận (mặc định 1 MB; siết còn 100 KB trong lab) nhằm chặn tấn công DDoS RAM.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Ở tầng Socket.IO, polling và WebSocket tốn byte y hệt nhau (681 B cho 20 tin); cái giá thật của polling là HTTP header lặp lại (2,8× lúc dồn cục → 19,6× lúc thưa) và thêm 1 RTT khi tin đến nối tiếp.</li>
<li>Luôn giữ <code>pingInterval &lt; proxy_read_timeout</code> (vd 25 s &lt; 60 s) để tránh rớt im lặng <code>transport close</code>, và đặt <code>pingTimeout</code> đủ rộng (vd 60 s cho di động VN) để không ngắt nhầm khi nghẽn sóng ngắn.</li>
<li>Chạy Socket.IO nhiều worker cần ĐỦ cả sticky session ở proxy (cho phiên polling) lẫn chuyển tiếp header <code>Upgrade</code>/<code>Connection</code> (HTTP <code>101</code>); Redis adapter không bao giờ thay thế được sticky session.</li>
<li>Ba lệnh <code>curl</code> (OPEN + thử Upgrade 101/400, vòng POST dùng chung 1 <code>sid</code>, và 3 bước thử auth đọc gói <code>44</code> vs <code>40</code>) đủ để chẩn đoán server production qua SSH mà không cần trình duyệt.</li>
<li>Phát thẳng <code>Buffer</code> cho ảnh nhỏ (khung nhị phân gốc trên WebSocket, tự lùi base64 trên polling), siết <code>maxHttpBufferSize</code> còn 100 KB chống DDoS RAM, và tách tải tệp lớn sang route HTTP (<code>POST /api/uploads</code>).</li>
<li>Đọc sâu thêm ở các khoá liên quan: <a href="/courses/nginx/learn?lessonSlug=nginx-3-5-websocket">Nginx 3.5 — WebSocket upgrade</a> · <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1 — Khối upstream &amp; băm</a> · <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-1-nhan-file-multipart">Node.js 10.1 — Upload multipart &amp; RAM</a> · <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-9-2-websocket">Networking 9.2 — Khung WebSocket</a>.</li>
</ul>
<a class="link-card" href="https://socket.io/docs/v4/server-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Server API &amp; Tuỳ chọn</span><span class="lc-sub">Tài liệu gốc cho pingInterval, pingTimeout, maxHttpBufferSize, cookie và sự kiện connection_error của Engine.IO.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Tài liệu chính thức</span><span class="lc-sub">Hướng dẫn chi tiết về transport của Engine.IO, sticky session cho nhiều node và đóng gói sự kiện nhị phân.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN — WebSockets API</span><span class="lc-sub">Tài liệu tham khảo cho header nâng cấp HTTP 101 Switching Protocols và khung WebSocket nhị phân.</span></span>
</a>
</div>
`,
};
