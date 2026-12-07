/**
 * server-side-development-nodejs-express-mongodb — 🧪 Lab 1 — Pure Node.js LabFlow HTTP API: Event Loop, Modules & Bug Rescue / 🧪 Lab 1 — Xây API LabFlow bằng Node.js thuần: Event Loop, Module và Giải cứu 3 lỗi
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-sdn302/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/sdn302-lab-1.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T22:27.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-sdn302/chay/sdn302-lab-1/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 1 — Pure Node.js LabFlow HTTP API: Event Loop, Modules & Bug Rescue|||🧪 Lab 1 — Xây API LabFlow bằng Node.js thuần: Event Loop, Module và Giải cứu 3 lỗi",
  slug: "sdn302-lab-1",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay dựng HTTP API đặt phòng LabFlow bằng Node.js thuần không framework: thực nghiệm event loop và microtask, tách module CommonJS, tái hiện và vá 3 lỗi thật (chặn event loop, quên res.end/JSON hỏng trả 500, lỗ hổng Path Traversal), stream tệp an toàn và tự chấm theo rubric 10 điểm.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Hands-on Lab 1 · Node.js Foundations &amp; Pure HTTP Server</span>
<h2>Build the LabFlow HTTP API in Pure Node.js: Event Loop, CommonJS Modules, and Rescuing 3 Production Bugs</h2>
<p class="lead">Before Express automates routing and JSON parsing in Chapter 2, you need to feel what Node.js actually does underneath. In this hands-on lab, you build Sprint 0 of the <strong>LabFlow</strong> room-booking API using only Node.js built-in modules (<code>node:http</code>, <code>node:fs</code>, <code>node:path</code> — zero npm packages), run real Event Loop experiments, and rescue three teammate bugs that freeze the server and leak files.</p>

<h3>🎬 Scenario</h3>
<p>Your SWP391 team is kicking off Sprint 0 for <strong>LabFlow</strong> — a campus lab room and equipment booking system (the exact project you will upgrade to Express in Chapter 2 and MongoDB in Chapter 3). Before introducing any framework, the tech lead wants a working pure-Node HTTP server so the front-end teammate can test real JSON endpoints this afternoon. Another teammate just pushed a draft to branch <code>dev</code>, and QA immediately flagged <strong>three severe bugs</strong>:</p>
<ul>
<li><strong>Bug 1 (Frozen event loop):</strong> Calling <code>GET /api/rooms/report</code> runs a synchronous CPU loop plus <code>fs.readFileSync</code> right on the main thread, freezing even a trivial <code>GET /api/health</code> request for over 150 ms.</li>
<li><strong>Bug 2 (Hung connections &amp; 500 crashes on bad JSON):</strong> A route forgets to call <code>res.end()</code> so clients hang until timeout, while sending malformed JSON like <code>{bad json</code> to <code>POST /api/rooms</code> returns <code>500 Internal Server Error</code> instead of <code>400 Bad Request</code>.</li>
<li><strong>Bug 3 (Path Traversal leak &amp; RAM-heavy file reads):</strong> <code>GET /api/files?name=...</code> joins user input straight onto <code>./public/</code> with <code>readFileSync</code>, letting anyone request <code>?name=../package.json</code> and read server files outside the public folder.</li>
</ul>
<p><strong>Estimated time:</strong> 60–80 minutes (good pacing practice for the 85-minute SDN302 Practical Exam). This lab practises every Chapter 1 lesson:
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-1-1-back-end">Slot 1.1 — What is Back-end Development?</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-1-2-nodejs">Slot 1.2 — Node.js</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-2-1-api">Slot 2.1 — Using APIs</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-2-2-node-http">Slot 2.2 — Node &amp; HTTP</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-1-node-event-loop">Deep-dive 1.1 — Node.js, event loop &amp; modules</a>, and
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-2-http-server">Deep-dive 1.2 — API, HTTP &amp; your first Node server</a>.
In <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-1-express-routing">Chapter 2</a>, Express will replace manual <code>if (req.url === ...)</code> routing and manual stream body parsing with <code>Router</code> and <code>express.json()</code>; and in <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-1-mongodb-crud">Chapter 3</a>, MongoDB will replace the in-memory array used here.</p>

<div class="callout ok"><p><strong>Everyday mental models for Chapter 1:</strong> Think of Node&#39;s <strong>event loop</strong> as <em>one fast waiter serving twenty tables</em> — they hand an order to the kitchen (delegate disk/network I/O to libuv/OS) and immediately take the next table&#39;s order. If that waiter steps into the kitchen to chop onions for five minutes (a synchronous CPU loop or <code>readFileSync</code>), every single table stares at an empty floor! A <strong>CommonJS module</strong> is a kitchen station with a clear serving window (<code>module.exports</code>) that other stations call via <code>require()</code>. A <strong>stream</strong> is pouring water through a hose bucket-by-bucket (chunks) instead of lifting an entire tank into RAM at once.</p></div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Client (node fetch / curl / verify.mjs)</span><span class="lz-v">Sends stateless HTTP requests (<code>GET</code>, <code>POST</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code>) to <code>http://127.0.0.1:9999/api/*</code> and checks status codes plus JSON bodies.</span></div>
<div class="lz-layer"><span class="lz-k">Pure Node HTTP Server (server.js)</span><span class="lz-v"><code>http.createServer</code> wraps <code>handleRequest(req, res).catch(...)</code>, parses URLs via <code>new URL()</code>, matches static routes before dynamic <code>:code</code>, and guarantees every branch ends with <code>res.end()</code>.</span></div>
<div class="lz-layer"><span class="lz-k">CommonJS Modules (lib/)</span><span class="lz-v"><code>lib/httpHelpers.js</code> streams JSON chunks with a 16 KB DoS cap and formats responses; <code>lib/roomStore.js</code> validates payloads and manages the in-memory array seeded from disk.</span></div>
<div class="lz-layer"><span class="lz-k">Local Files (data/ &amp; public/)</span><span class="lz-v"><code>data/rooms.json</code> is read asynchronously via <code>fs.promises.readFile</code>; <code>public/lab-rules.txt</code> is checked with <code>path.resolve</code> and streamed via <code>fs.createReadStream</code> inside <code>stream.on(&#39;open&#39;)</code>.</span></div>
</div>

<div class="note-ct"><p><strong>Real-world connection (cuongthai.com):</strong> On <strong>cuongthai.com</strong>, Cloudflare sits in front of nginx and Express and cuts off any HTTP request that stalls past ~100–125 seconds (error <code>524</code>) — forgetting <code>res.end()</code> or freezing the event loop turns a single slow route into a site-wide outage. Also, after the <strong>02/07/2026</strong> incident where an old build missed <code>/api/v1/gifs</code> and returned <code>404</code> in production, cuongthai.com added an automated post-deploy smoke test — which is the exact habit you build in Task 6 with <code>verify.mjs</code>.</p></div>

<h3>🎯 Goals and done-when</h3>
<p>After completing this lab by hand, you will be able to:</p>
<ul>
<li>Predict and prove Node.js execution order across synchronous code, the microtask queue (<code>Promise.then</code>), timers (<code>setTimeout</code>), and check phase (<code>setImmediate</code>), and handle rejected promises safely with <code>async/await</code> + <code>try/catch</code>.</li>
<li>Structure a CommonJS project (<code>package.json</code>, <code>npm scripts</code>, <code>require</code> / <code>module.exports</code>) cleanly instead of stuffing everything into one file.</li>
<li>Diagnose and fix real Node server failures: event loop blocking, missing <code>res.end()</code>, unvalidated JSON bodies, oversized payload DoS, and Path Traversal (<code>../</code>) file leaks.</li>
<li>Build a complete RESTful pure-Node HTTP server supporting <code>GET</code> (with query filters), <code>POST</code> (<code>201</code> / <code>400</code> / <code>409</code>), <code>PUT</code> (full replace), <code>PATCH</code> (partial update), <code>DELETE</code>, and streamed file downloads.</li>
<li>Run an automated 10-check smoke test (<code>verify.mjs</code>) against your live server on its default lab port <code>9999</code> (configurable via <code>process.env.PORT || 9999</code>).</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when:</strong></p><ul><li><code>npm run lab:loop</code> prints all 9 deterministic lines proving microtask priority, <code>setImmediate</code> after I/O, and clean <code>ENOENT</code> (file-not-found) rejection handling.</li><li>You reproduce all 3 bugs on the starter server with <code>diagnose.mjs</code> before fixing them.</li><li><code>npm run verify</code> passes <strong>10/10 checks</strong> against your completed <code>server.js</code> on port <code>9999</code> with zero external packages installed.</li><li>Your project starts cleanly with <code>PORT=9999 npm start</code> and follows clean Git vs PE submission folder hygiene.</li></ul></div>

<h3>🧰 Setup</h3>
<p><strong>Prerequisites:</strong> Node.js 22 LTS or newer (the authoring machine ran macOS arm64, Node.js <code>v26.8.1</code> — your machine may differ slightly in timing, so every pass criterion uses deterministic behavior rather than exact millisecond values), plus a terminal (and optionally <code>curl</code> or Postman). <strong>Zero external npm packages</strong> are needed in Chapter 1 — everything runs on Node&#39;s built-in <code>node:http</code>, <code>node:fs</code>, <code>node:path</code>, and global <code>fetch</code>. <em>Note on ports:</em> this lab uses <code>process.env.PORT || 9999</code> as its default port (you can override it with e.g. <code>PORT=3000</code>; in real SDN302 Practical Exams, always read <code>process.env.PORT</code> from the exam&#39;s <code>.env</code>).</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Check Node.js version (need 22+ LTS)</span>
node -v

<span class="tok-comment"># 2. Create the project directory structure</span>
mkdir -p labflow-lab1/data labflow-lab1/public labflow-lab1/lib
cd labflow-lab1</code></pre>

<p>Your starter project contains <strong>8 files</strong> arranged as follows (create every file below inside <code>labflow-lab1/</code>):</p>
<pre><code class="language-text">labflow-lab1/
├── package.json        # "type": "commonjs" + scripts (start, lab:loop, verify)
├── event-loop-lab.js   # TODO (Task 1): Event loop &amp; async/await experiments
├── server.js           # Starter server with 3 INTENTIONAL BUGS + TODO routes
├── verify.mjs          # Task 6 automated 10-check smoke-test script
├── data/
│   └── rooms.json      # 3 seed LabFlow rooms (AL-301, BE-204, DE-102)
├── public/
│   └── lab-rules.txt   # Safe public text file served via stream
└── lib/
    ├── httpHelpers.js  # TODO (Task 2 &amp; 5): sendJson + readJsonBody (basic -&gt; 16 KB cap)
    └── roomStore.js    # TODO (Task 2, 4 &amp; 5): in-memory CRUD + async disk report</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) inside the <code>labflow-lab1/</code> folder you just created above. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete sdn302-lab-1 starter kit (10 starter files)
# Run this inside the labflow-lab1/ folder you created above
mkdir -p data lib public

cat &gt; chay-loi.mjs &lt;&lt;'EOF'
// Spawns khoi-dau/server.js on port 19851 and runs diagnose.mjs -&gt; loi-thuc-te.txt
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 19851;
const BASE = &#96;http://127.0.0.1:&#36;{PORT}&#96;;

const hardTimer = setTimeout(() =&gt; {
  console.error('TIMEOUT: chay-loi.mjs exceeded 15s');
  process.exit(1);
}, 15000);
hardTimer.unref();

async function waitReady() {
  for (let i = 0; i &lt; 40; i++) {
    try {
      const r = await fetch(&#96;&#36;{BASE}/api/health&#96;);
      if (r.ok) return;
    } catch {}
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  throw new Error('Starter server did not start in time');
}

const child = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
  env: { ...process.env, PORT: String(PORT) },
  stdio: ['ignore', 'pipe', 'pipe'],
});

try {
  await waitReady();
  const out = execFileSync(process.execPath, [path.join(__dirname, 'diagnose.mjs')], {
    env: { ...process.env, BASE_URL: BASE },
    encoding: 'utf8',
  });
  fs.writeFileSync(path.join(__dirname, 'loi-thuc-te.txt'), out, 'utf8');
  process.stdout.write(out);
} finally {
  child.kill('SIGTERM');
  await new Promise((r) =&gt; child.once('exit', r));
  clearTimeout(hardTimer);
}
EOF

cat &gt; data/rooms.json &lt;&lt;'EOF'
[
  {
    "code": "AL-301",
    "name": "AI &amp; Embedded Lab",
    "building": "Alpha",
    "seats": 36,
    "equipment": ["Projector", "AC", "Oscilloscope"],
    "status": "AVAILABLE"
  },
  {
    "code": "BE-204",
    "name": "Web Backend Studio",
    "building": "Beta",
    "seats": 40,
    "equipment": ["Projector", "Whiteboard"],
    "status": "AVAILABLE"
  },
  {
    "code": "DE-102",
    "name": "AI Vision Lab",
    "building": "Delta",
    "seats": 24,
    "equipment": ["GPU Workstation", "Camera Kit"],
    "status": "MAINTENANCE"
  }
]
EOF

cat &gt; diagnose.mjs &lt;&lt;'EOF'
// Task 3: Reproduce all 3 intentional bugs on the starter server
// Run Terminal 1: npm start | Terminal 2: node diagnose.mjs
const BASE = process.env.BASE_URL || 'http://127.0.0.1:9999';

async function run() {
  // BUG 1: Launch blocking /api/rooms/report and a concurrent /api/health
  const reportPromise = fetch(&#96;&#36;{BASE}/api/rooms/report&#96;).then((r) =&gt; r.json());
  await new Promise((r) =&gt; setTimeout(r, 20));
  const t0 = performance.now();
  const healthRes = await fetch(&#96;&#36;{BASE}/api/health&#96;);
  const healthMs = performance.now() - t0;
  const reportBody = await reportPromise;
  const blocked = healthMs &gt;= 150;
  console.log(
    &#96;[BUG 1] GET /api/health during sync /api/rooms/report -&gt; status=&#36;{healthRes.status}, blocked=&#36;{blocked} (health waited &gt;= 150ms), report=&#36;{JSON.stringify(reportBody)}&#96;
  );

  // BUG 2a: Forgotten res.end() hangs until client aborts after 500ms
  const ac = new AbortController();
  const abortTimer = setTimeout(() =&gt; ac.abort(), 500);
  try {
    const hangRes = await fetch(&#96;&#36;{BASE}/api/hang-demo&#96;, { signal: ac.signal });
    await hangRes.text();
    console.log('[BUG 2a] Unexpectedly finished');
  } catch (err) {
    console.log(
      &#96;[BUG 2a] GET /api/hang-demo -&gt; client aborted after 500ms (&#36;{err.name}: server never called res.end())&#96;
    );
  } finally {
    clearTimeout(abortTimer);
  }

  // BUG 2b: Malformed JSON returns 500 instead of 400
  const badJsonRes = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{bad json',
  });
  const badJsonBody = await badJsonRes.json();
  console.log(
    &#96;[BUG 2b] POST /api/rooms (malformed JSON) -&gt; status=&#36;{badJsonRes.status}, hasError=&#36;{Boolean(badJsonBody.error)}&#96;
  );

  // BUG 3: Path Traversal reads ../package.json outside public/
  const travRes = await fetch(&#96;&#36;{BASE}/api/files?name=../package.json&#96;);
  const leakedPkg = JSON.parse(await travRes.text());
  console.log(
    &#96;[BUG 3] GET /api/files?name=../package.json -&gt; status=&#36;{travRes.status}, leakedPackageName=&#36;{leakedPkg.name}&#96;
  );
}

run().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; event-loop-lab.js &lt;&lt;'EOF'
// Task 1 starter: Event Loop phases, microtasks, and async/await error handling
const fs = require('node:fs');
const path = require('node:path');

const roomsFile = path.join(__dirname, 'data', 'rooms.json');
const missingFile = path.join(__dirname, 'data', 'does-not-exist.json');

// TODO (Task 1a): Return a new Promise that logs sync start/end, a Promise.then microtask,
// and a setTimeout(..., 0) timer (call resolve() inside the setTimeout callback).
function partA_MicrotaskVsTimer() {
  return new Promise((resolve) =&gt; {
    console.log('[A] 1. sync start');
    // TODO: schedule setTimeout(..., 0) and Promise.resolve().then(...)
    console.log('[A] 2. sync end');
    resolve();
  });
}

// TODO (Task 1b): Return a new Promise wrapping fs.readFile(roomsFile, 'utf8', cb).
// Inside the callback, schedule both setTimeout(..., 0) and setImmediate(...),
// and call resolve() only after BOTH callbacks finish.
function partB_PollThenCheckBeforeTimers() {
  return new Promise((resolve, reject) =&gt; {
    // TODO: implement fs.readFile callback with setTimeout + setImmediate
    resolve();
  });
}

// TODO (Task 1c): Use async/await with fs.promises.readFile(roomsFile) and
// catch ENOENT when reading missingFile inside try/catch.
async function partC_AsyncAwaitAndRejection() {
  // TODO: read roomsFile, then read missingFile inside try/catch
}

async function main() {
  await partA_MicrotaskVsTimer();
  await partB_PollThenCheckBeforeTimers();
  await partC_AsyncAwaitAndRejection();
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; lib/httpHelpers.js &lt;&lt;'EOF'
// Task 2 &amp; Task 5 starter: HTTP response &amp; JSON body helpers (CommonJS)
class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  // TODO (Task 2): Stringify payload, set Content-Type + Content-Length + extraHeaders,
  // and always terminate the response with res.end(body).
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 16 * 1024) {
  // TODO (Task 2): Collect chunks from req stream, return {} if empty,
  // ensure parsed JSON is a plain object, and reject invalid JSON with HttpError(400, ...).
  // TODO (Task 5): Enforce maxBytes cap immediately (Content-Length + chunk byte count)
  // and reject with HttpError(413, 'Payload too large (max 16 KB)').
  return new Promise((resolve, reject) =&gt; {
    reject(new HttpError(500, 'readJsonBody not implemented yet'));
  });
}

module.exports = { HttpError, sendJson, readJsonBody };
EOF

cat &gt; lib/roomStore.js &lt;&lt;'EOF'
// Task 2, Task 4 &amp; Task 5 starter: In-memory room store seeded from data/rooms.json
const fs = require('node:fs');
const path = require('node:path');
const { HttpError } = require('./httpHelpers');

const DATA_FILE = path.join(__dirname, '..', 'data', 'rooms.json');
let rooms = [];

async function loadRooms() {
  // TODO (Task 2): Read DATA_FILE with fs.promises.readFile (non-blocking), parse JSON into rooms,
  // and return rooms.length.
  return 0;
}

function listRooms({ building, minSeats } = {}) {
  // TODO (Task 4): Filter rooms by building (case-insensitive) and minSeats, sorted by code.
  return rooms;
}

function findRoomByCode(code) {
  return rooms.find((r) =&gt; r.code.toUpperCase() === String(code).trim().toUpperCase()) || null;
}

// TODO (Task 4): Implement createRoom, replaceRoom (PUT), patchRoom (PATCH), deleteRoom
// TODO (Task 5): Implement async buildDiskReport() using fs.promises.readFile

module.exports = {
  loadRooms,
  listRooms,
  findRoomByCode,
};
EOF

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "labflow-lab1-starter",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "start": "node server.js",
    "lab:loop": "node event-loop-lab.js",
    "verify": "node verify.mjs"
  }
}
EOF

cat &gt; public/lab-rules.txt &lt;&lt;'EOF'
LABFLOW CAMPUS LAB RULES
1. Book a room before entering and check in on time.
2. Do not unplug Oscilloscopes or GPU Workstations without permission.
3. Turn off AC and projector before leaving.
EOF

cat &gt; server.js &lt;&lt;'EOF'
// LabFlow Lab 1 starter server — contains 3 INTENTIONAL BUGS for Task 3 diagnosis
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, 'data', 'rooms.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

// BUG 1 helper: synchronous CPU loop blocks the single-threaded event loop!
function blockCpuSync(ms) {
  const end = Date.now() + ms;
  while (Date.now() &lt; end) {
    // busy-wait freezes every other incoming HTTP request
  }
}

const server = http.createServer((req, res) =&gt; {
  const parsed = new URL(req.url, 'http://localhost');
  const pathname = parsed.pathname;

  if (req.method === 'GET' &amp;&amp; pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ status: 'ok', runtime: 'node', mode: 'pure-http' }));
    return;
  }

  // BUG 1: synchronous readFileSync + CPU busy-loop freezes /api/health
  if (req.method === 'GET' &amp;&amp; pathname === '/api/rooms/report') {
    blockCpuSync(220);
    const rooms = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    const totalSeats = rooms.reduce((sum, r) =&gt; sum + r.seats, 0);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ totalRooms: rooms.length, totalSeats }));
    return;
  }

  // BUG 2a: handler forgets to call res.end() -&gt; client hangs until timeout
  if (req.method === 'GET' &amp;&amp; pathname === '/api/hang-demo') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.write(JSON.stringify({ note: 'forgot res.end()' }));
    return;
  }

  // BUG 2b: JSON.parse without validation/400 handling turns malformed JSON into 500
  if (req.method === 'POST' &amp;&amp; pathname === '/api/rooms') {
    let raw = '';
    req.on('data', (chunk) =&gt; {
      raw += chunk;
    });
    req.on('end', () =&gt; {
      try {
        const body = JSON.parse(raw);
        res.writeHead(201, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ received: body }));
      } catch (err) {
        // Bad practice: leaking 500 + raw SyntaxError instead of 400 Bad Request
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // BUG 3: Path Traversal + readFileSync loads entire file into RAM
  if (req.method === 'GET' &amp;&amp; pathname === '/api/files') {
    const name = parsed.searchParams.get('name') || '';
    const unsafePath = path.join(PUBLIC_DIR, name);
    try {
      const content = fs.readFileSync(unsafePath, 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(content);
    } catch {
      res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'File not found' }));
    }
    return;
  }

  // TODO (Task 4): Refactor into async handleRequest(req, res) wrapped with .catch(...),
  // remove /api/hang-demo, replace the buggy POST /api/rooms above, and add full CRUD on
  // /api/rooms and /api/rooms/:code.

  res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ error: 'Route not found' }));
});

const port = Number(process.env.PORT || 9999);
server.listen(port, '127.0.0.1', () =&gt; {
  console.log('LabFlow starter server listening on configured PORT');
});
EOF

cat &gt; verify.mjs &lt;&lt;'EOF'
// Task 6: Automated 10-check smoke-test for LabFlow Lab 1 pure-HTTP server
// Usage on your machine: node verify.mjs (defaults to http://127.0.0.1:9999)
const BASE = process.env.BASE_URL || 'http://127.0.0.1:9999';

let passed = 0;
const total = 10;

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function check(id, label, fn) {
  await fn();
  passed += 1;
  console.log(&#96;[PASS &#36;{id}/&#36;{total}] &#36;{label}&#96;);
}

async function run() {
  await check(1, 'GET /api/health returns 200 JSON', async () =&gt; {
    const r = await fetch(&#96;&#36;{BASE}/api/health&#96;);
    const b = await r.json();
    assert(r.status === 200, &#96;expected 200, got &#36;{r.status}&#96;);
    assert(b.status === 'ok' &amp;&amp; b.mode === 'pure-http', 'unexpected health payload');
  });

  await check(2, 'GET /api/rooms?building=Alpha&amp;minSeats=30 filters cleanly', async () =&gt; {
    const r = await fetch(&#96;&#36;{BASE}/api/rooms?building=Alpha&amp;minSeats=30&#96;);
    const b = await r.json();
    assert(r.status === 200 &amp;&amp; b.total === 1 &amp;&amp; b.items[0].code === 'AL-301', 'filter failed');
  });

  await check(3, 'GET /api/rooms/:code returns 200 for AL-301 and 404 for NO-999', async () =&gt; {
    const ok = await fetch(&#96;&#36;{BASE}/api/rooms/AL-301&#96;);
    const okBody = await ok.json();
    assert(ok.status === 200 &amp;&amp; okBody.seats === 36, 'AL-301 lookup failed');
    const miss = await fetch(&#96;&#36;{BASE}/api/rooms/NO-999&#96;);
    assert(miss.status === 404, &#96;expected 404, got &#36;{miss.status}&#96;);
  });

  await check(4, 'POST /api/rooms creates GA-105 (201) and rejects duplicate AL-301 (409)', async () =&gt; {
    const created = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: 'GA-105',
        name: 'IoT Prototyping Lab',
        building: 'Delta',
        seats: 28,
        equipment: ['Soldering Kit'],
      }),
    });
    const cb = await created.json();
    assert(created.status === 201 &amp;&amp; cb.code === 'GA-105', 'POST create failed');

    const dup = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'AL-301', name: 'Dup', building: 'Alpha', seats: 10 }),
    });
    assert(dup.status === 409, &#96;expected 409, got &#36;{dup.status}&#96;);
  });

  await check(5, 'POST /api/rooms rejects malformed JSON (400) and seats=-2 (400)', async () =&gt; {
    const badJson = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{bad json',
    });
    assert(badJson.status === 400, &#96;expected 400 for bad JSON, got &#36;{badJson.status}&#96;);

    const badSeats = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'XX-01', name: 'Bad', building: 'Beta', seats: -2 }),
    });
    assert(badSeats.status === 400, &#96;expected 400 for negative seats, got &#36;{badSeats.status}&#96;);
  });

  await check(6, 'PUT replaces whole resource vs PATCH updates only seats', async () =&gt; {
    const putRes = await fetch(&#96;&#36;{BASE}/api/rooms/GA-105&#96;, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'IoT Lab v2', building: 'Beta', seats: 32 }),
    });
    const putBody = await putRes.json();
    assert(
      putRes.status === 200 &amp;&amp; putBody.building === 'Beta' &amp;&amp; putBody.equipment.length === 0,
      'PUT full replace semantics failed'
    );

    const patchRes = await fetch(&#96;&#36;{BASE}/api/rooms/GA-105&#96;, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seats: 44 }),
    });
    const patchBody = await patchRes.json();
    assert(
      patchRes.status === 200 &amp;&amp; patchBody.name === 'IoT Lab v2' &amp;&amp; patchBody.seats === 44,
      'PATCH partial update failed'
    );
  });

  await check(7, 'DELETE /api/rooms/GA-105 returns 200 then 404 on repeat call', async () =&gt; {
    const d1 = await fetch(&#96;&#36;{BASE}/api/rooms/GA-105&#96;, { method: 'DELETE' });
    const b1 = await d1.json();
    assert(d1.status === 200 &amp;&amp; b1.deleted === 'GA-105', 'first DELETE failed');
    const d2 = await fetch(&#96;&#36;{BASE}/api/rooms/GA-105&#96;, { method: 'DELETE' });
    assert(d2.status === 404, &#96;expected 404 on second DELETE, got &#36;{d2.status}&#96;);
  });

  await check(8, 'Non-blocking /api/rooms/report does not freeze concurrent /api/health', async () =&gt; {
    const repPromise = fetch(&#96;&#36;{BASE}/api/rooms/report&#96;).then((r) =&gt; r.json());
    const t0 = performance.now();
    const hRes = await fetch(&#96;&#36;{BASE}/api/health&#96;);
    const elapsed = performance.now() - t0;
    const rep = await repPromise;
    assert(hRes.status === 200 &amp;&amp; elapsed &lt; 50, &#96;health was slow: &#36;{elapsed}ms&#96;);
    assert(rep.totalRooms === 3 &amp;&amp; rep.totalSeats === 100, 'report totals mismatch');
  });

  await check(9, 'GET /api/files streams lab-rules.txt (200) and blocks ../package.json (403)', async () =&gt; {
    const okFile = await fetch(&#96;&#36;{BASE}/api/files?name=lab-rules.txt&#96;);
    const text = await okFile.text();
    assert(okFile.status === 200 &amp;&amp; text.includes('LABFLOW CAMPUS LAB RULES'), 'valid file stream failed');

    const blocked = await fetch(&#96;&#36;{BASE}/api/files?name=../package.json&#96;);
    assert(blocked.status === 403, &#96;expected 403 for path traversal, got &#36;{blocked.status}&#96;);
  });

  await check(10, 'Oversized POST body (&gt; 16 KB) returns 413 Payload Too Large', async () =&gt; {
    const huge = JSON.stringify({ code: 'BIG-1', name: 'A'.repeat(20 * 1024), building: 'Alpha', seats: 10 });
    const r = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: huge,
    });
    assert(r.status === 413, &#96;expected 413, got &#36;{r.status}&#96;);
  });

  console.log(&#96;ALL PASSED: &#36;{passed}/&#36;{total}&#96;);
}

run().catch((err) =&gt; {
  console.error(&#96;FAILED: &#36;{err.message}&#96;);
  process.exit(1);
});
EOF</code></pre>



<p><strong>1. Save as <code>package.json</code></strong> (valid JSON — no comments):</p>
<pre><code class="language-json">{
  &quot;name&quot;: &quot;labflow-lab1-starter&quot;,
  &quot;version&quot;: &quot;1.0.0&quot;,
  &quot;type&quot;: &quot;commonjs&quot;,
  &quot;scripts&quot;: {
    &quot;start&quot;: &quot;node server.js&quot;,
    &quot;lab:loop&quot;: &quot;node event-loop-lab.js&quot;,
    &quot;verify&quot;: &quot;node verify.mjs&quot;
  }
}</code></pre>

<p><strong>2. Save as <code>data/rooms.json</code></strong> (valid JSON seed data):</p>
<pre><code class="language-json">[
  { &quot;code&quot;: &quot;AL-301&quot;, &quot;name&quot;: &quot;AI &amp; Embedded Lab&quot;, &quot;building&quot;: &quot;Alpha&quot;, &quot;seats&quot;: 36, &quot;equipment&quot;: [&quot;Projector&quot;, &quot;AC&quot;, &quot;Oscilloscope&quot;], &quot;status&quot;: &quot;AVAILABLE&quot; },
  { &quot;code&quot;: &quot;BE-204&quot;, &quot;name&quot;: &quot;Web Backend Studio&quot;, &quot;building&quot;: &quot;Beta&quot;, &quot;seats&quot;: 40, &quot;equipment&quot;: [&quot;Projector&quot;, &quot;Whiteboard&quot;], &quot;status&quot;: &quot;AVAILABLE&quot; },
  { &quot;code&quot;: &quot;DE-102&quot;, &quot;name&quot;: &quot;AI Vision Lab&quot;, &quot;building&quot;: &quot;Delta&quot;, &quot;seats&quot;: 24, &quot;equipment&quot;: [&quot;GPU Workstation&quot;, &quot;Camera Kit&quot;], &quot;status&quot;: &quot;MAINTENANCE&quot; }
]</code></pre>

<p><strong>3. Save as <code>public/lab-rules.txt</code></strong> (public text file for safe streaming in Task 5):</p>
<pre><code class="language-text">LABFLOW CAMPUS LAB RULES
1. Book a room before entering and check in on time.
2. Do not unplug Oscilloscopes or GPU Workstations without permission.
3. Turn off AC and projector before leaving.</code></pre>

<p><strong>4. Save as <code>event-loop-lab.js</code></strong> (starter with <code>TODO</code>s for Task 1):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Task 1 starter: Event Loop phases, microtasks, and async/await error handling</span>
const fs = require(&#39;node:fs&#39;);
const path = require(&#39;node:path&#39;);

const roomsFile = path.join(__dirname, &#39;data&#39;, &#39;rooms.json&#39;);
const missingFile = path.join(__dirname, &#39;data&#39;, &#39;does-not-exist.json&#39;);

<span class="tok-comment">// TODO (Task 1a): Return a new Promise that logs sync start/end, a Promise.then microtask,</span>
<span class="tok-comment">// and a setTimeout(..., 0) timer (call resolve() inside the setTimeout callback).</span>
function partA_MicrotaskVsTimer() {
  return new Promise((resolve) =&gt; {
    console.log(&#39;[A] 1. sync start&#39;);
    <span class="tok-comment">// TODO: schedule setTimeout(..., 0) and Promise.resolve().then(...)</span>
    console.log(&#39;[A] 2. sync end&#39;);
    resolve();
  });
}

<span class="tok-comment">// TODO (Task 1b): Return a new Promise wrapping fs.readFile(roomsFile, &#39;utf8&#39;, cb).</span>
<span class="tok-comment">// Inside the callback, schedule both setTimeout(..., 0) and setImmediate(...),</span>
<span class="tok-comment">// and call resolve() only after BOTH callbacks finish.</span>
function partB_PollThenCheckBeforeTimers() {
  return new Promise((resolve, reject) =&gt; {
    <span class="tok-comment">// TODO: implement fs.readFile callback with setTimeout + setImmediate</span>
    resolve();
  });
}

<span class="tok-comment">// TODO (Task 1c): Use async/await with fs.promises.readFile(roomsFile) and</span>
<span class="tok-comment">// catch ENOENT when reading missingFile inside try/catch.</span>
async function partC_AsyncAwaitAndRejection() {
  <span class="tok-comment">// TODO: read roomsFile, then read missingFile inside try/catch</span>
}

async function main() {
  await partA_MicrotaskVsTimer();
  await partB_PollThenCheckBeforeTimers();
  await partC_AsyncAwaitAndRejection();
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>

<p><strong>5. Save as <code>lib/httpHelpers.js</code></strong> (starter with <code>TODO</code>s for Task 2 &amp; Task 5):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Task 2 &amp; Task 5 starter: HTTP response &amp; JSON body helpers (CommonJS)</span>
class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  <span class="tok-comment">// TODO (Task 2): Stringify payload, set Content-Type + Content-Length + extraHeaders,</span>
  <span class="tok-comment">// and always terminate the response with res.end(body).</span>
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    &#39;Content-Type&#39;: &#39;application/json; charset=utf-8&#39;,
    &#39;Content-Length&#39;: Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 16 * 1024) {
  <span class="tok-comment">// TODO (Task 2): Collect chunks from req stream, return {} if empty,</span>
  <span class="tok-comment">// ensure parsed JSON is a plain object, and reject invalid JSON with HttpError(400, ...).</span>
  <span class="tok-comment">// TODO (Task 5): Enforce maxBytes cap immediately (Content-Length + chunk byte count)</span>
  <span class="tok-comment">// and reject with HttpError(413, &#39;Payload too large (max 16 KB)&#39;).</span>
  return new Promise((resolve, reject) =&gt; {
    reject(new HttpError(500, &#39;readJsonBody not implemented yet&#39;));
  });
}

module.exports = { HttpError, sendJson, readJsonBody };</code></pre>

<p><strong>6. Save as <code>lib/roomStore.js</code></strong> (starter with <code>TODO</code>s for Task 2, Task 4 &amp; Task 5):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Task 2, Task 4 &amp; Task 5 starter: In-memory room store seeded from data/rooms.json</span>
const fs = require(&#39;node:fs&#39;);
const path = require(&#39;node:path&#39;);
const { HttpError } = require(&#39;./httpHelpers&#39;);

const DATA_FILE = path.join(__dirname, &#39;..&#39;, &#39;data&#39;, &#39;rooms.json&#39;);
let rooms = [];

async function loadRooms() {
  <span class="tok-comment">// TODO (Task 2): Read DATA_FILE with fs.promises.readFile (non-blocking), parse JSON into rooms,</span>
  <span class="tok-comment">// and return rooms.length.</span>
  return 0;
}

function listRooms({ building, minSeats } = {}) {
  <span class="tok-comment">// TODO (Task 4): Filter rooms by building (case-insensitive) and minSeats, sorted by code.</span>
  return rooms;
}

function findRoomByCode(code) {
  return rooms.find((r) =&gt; r.code.toUpperCase() === String(code).trim().toUpperCase()) || null;
}

<span class="tok-comment">// TODO (Task 4): Implement createRoom, replaceRoom (PUT), patchRoom (PATCH), deleteRoom</span>
<span class="tok-comment">// TODO (Task 5): Implement async buildDiskReport() using fs.promises.readFile</span>

module.exports = {
  loadRooms,
  listRooms,
  findRoomByCode,
};</code></pre>

<p><strong>7. Save as <code>server.js</code></strong> (starter with 3 intentional bugs — keep them intact first so you can reproduce them in Task 3):</p>
<pre><code class="language-javascript"><span class="tok-comment">// server.js (starter — contains 3 INTENTIONAL BUGS for Task 3)</span>
const http = require(&#39;node:http&#39;);
const fs = require(&#39;node:fs&#39;);
const path = require(&#39;node:path&#39;);

const DATA_FILE = path.join(__dirname, &#39;data&#39;, &#39;rooms.json&#39;);
const PUBLIC_DIR = path.join(__dirname, &#39;public&#39;);

<span class="tok-comment">// BUG 1 helper: synchronous CPU loop blocks the single-threaded event loop!</span>
function blockCpuSync(ms) {
  const end = Date.now() + ms;
  while (Date.now() &lt; end) {
    <span class="tok-comment">// busy-wait freezes every other incoming HTTP request</span>
  }
}

const server = http.createServer((req, res) =&gt; {
  const parsed = new URL(req.url, &#39;http://localhost&#39;);
  const pathname = parsed.pathname;

  if (req.method === &#39;GET&#39; &amp;&amp; pathname === &#39;/api/health&#39;) {
    res.writeHead(200, { &#39;Content-Type&#39;: &#39;application/json; charset=utf-8&#39; });
    res.end(JSON.stringify({ status: &#39;ok&#39;, runtime: &#39;node&#39;, mode: &#39;pure-http&#39; }));
    return;
  }

  <span class="tok-comment">// BUG 1: synchronous readFileSync + CPU busy-loop freezes /api/health</span>
  if (req.method === &#39;GET&#39; &amp;&amp; pathname === &#39;/api/rooms/report&#39;) {
    blockCpuSync(220);
    const rooms = JSON.parse(fs.readFileSync(DATA_FILE, &#39;utf8&#39;));
    const totalSeats = rooms.reduce((sum, r) =&gt; sum + r.seats, 0);
    res.writeHead(200, { &#39;Content-Type&#39;: &#39;application/json; charset=utf-8&#39; });
    res.end(JSON.stringify({ totalRooms: rooms.length, totalSeats }));
    return;
  }

  <span class="tok-comment">// BUG 2a: handler forgets to call res.end() -&gt; client hangs until timeout</span>
  if (req.method === &#39;GET&#39; &amp;&amp; pathname === &#39;/api/hang-demo&#39;) {
    res.writeHead(200, { &#39;Content-Type&#39;: &#39;application/json; charset=utf-8&#39; });
    res.write(JSON.stringify({ note: &#39;forgot res.end()&#39; }));
    return;
  }

  <span class="tok-comment">// BUG 2b: malformed JSON returns 500 instead of 400 Bad Request</span>
  if (req.method === &#39;POST&#39; &amp;&amp; pathname === &#39;/api/rooms&#39;) {
    let raw = &#39;&#39;;
    req.on(&#39;data&#39;, (chunk) =&gt; { raw += chunk; });
    req.on(&#39;end&#39;, () =&gt; {
      try {
        const body = JSON.parse(raw);
        res.writeHead(201, { &#39;Content-Type&#39;: &#39;application/json; charset=utf-8&#39; });
        res.end(JSON.stringify({ received: body }));
      } catch (err) {
        res.writeHead(500, { &#39;Content-Type&#39;: &#39;application/json; charset=utf-8&#39; });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  <span class="tok-comment">// BUG 3: Path Traversal + readFileSync loads entire file into RAM</span>
  if (req.method === &#39;GET&#39; &amp;&amp; pathname === &#39;/api/files&#39;) {
    const name = parsed.searchParams.get(&#39;name&#39;) || &#39;&#39;;
    const unsafePath = path.join(PUBLIC_DIR, name);
    try {
      const content = fs.readFileSync(unsafePath, &#39;utf8&#39;);
      res.writeHead(200, { &#39;Content-Type&#39;: &#39;text/plain; charset=utf-8&#39; });
      res.end(content);
    } catch {
      res.writeHead(404, { &#39;Content-Type&#39;: &#39;application/json; charset=utf-8&#39; });
      res.end(JSON.stringify({ error: &#39;File not found&#39; }));
    }
    return;
  }

  <span class="tok-comment">// TODO (Task 4): Refactor into async handleRequest(req, res) wrapped with .catch(...),</span>
  <span class="tok-comment">// remove /api/hang-demo, replace the buggy POST /api/rooms above, and add full CRUD on</span>
  <span class="tok-comment">// /api/rooms and /api/rooms/:code.</span>
  res.writeHead(404, { &#39;Content-Type&#39;: &#39;application/json; charset=utf-8&#39; });
  res.end(JSON.stringify({ error: &#39;Route not found&#39; }));
});

const port = Number(process.env.PORT || 9999);
server.listen(port, &#39;127.0.0.1&#39;, () =&gt; {
  console.log(&#39;LabFlow starter server listening on configured PORT&#39;);
});</code></pre>

<p><strong>8. Save as <code>verify.mjs</code></strong> (complete 10-check automated smoke test for Task 6):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Task 6: Automated 10-check smoke-test for LabFlow Lab 1 pure-HTTP server</span>
<span class="tok-comment">// Usage: node verify.mjs (defaults to http://127.0.0.1:9999)</span>
const BASE = process.env.BASE_URL || &#39;http://127.0.0.1:9999&#39;;

let passed = 0;
const total = 10;

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function check(id, label, fn) {
  await fn();
  passed += 1;
  console.log(&#96;[PASS &#36;{id}/&#36;{total}] &#36;{label}&#96;);
}

async function run() {
  await check(1, &#39;GET /api/health returns 200 JSON&#39;, async () =&gt; {
    const r = await fetch(&#96;&#36;{BASE}/api/health&#96;);
    const b = await r.json();
    assert(r.status === 200, &#96;expected 200, got &#36;{r.status}&#96;);
    assert(b.status === &#39;ok&#39; &amp;&amp; b.mode === &#39;pure-http&#39;, &#39;unexpected health payload&#39;);
  });

  await check(2, &#39;GET /api/rooms?building=Alpha&amp;minSeats=30 filters cleanly&#39;, async () =&gt; {
    const r = await fetch(&#96;&#36;{BASE}/api/rooms?building=Alpha&amp;minSeats=30&#96;);
    const b = await r.json();
    assert(r.status === 200 &amp;&amp; b.total === 1 &amp;&amp; b.items[0].code === &#39;AL-301&#39;, &#39;filter failed&#39;);
  });

  await check(3, &#39;GET /api/rooms/:code returns 200 for AL-301 and 404 for NO-999&#39;, async () =&gt; {
    const ok = await fetch(&#96;&#36;{BASE}/api/rooms/AL-301&#96;);
    const okBody = await ok.json();
    assert(ok.status === 200 &amp;&amp; okBody.seats === 36, &#39;AL-301 lookup failed&#39;);
    const miss = await fetch(&#96;&#36;{BASE}/api/rooms/NO-999&#96;);
    assert(miss.status === 404, &#96;expected 404, got &#36;{miss.status}&#96;);
  });

  await check(4, &#39;POST /api/rooms creates GA-105 (201) and rejects duplicate AL-301 (409)&#39;, async () =&gt; {
    const created = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: &#39;POST&#39;,
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      body: JSON.stringify({
        code: &#39;GA-105&#39;,
        name: &#39;IoT Prototyping Lab&#39;,
        building: &#39;Delta&#39;,
        seats: 28,
        equipment: [&#39;Soldering Kit&#39;],
      }),
    });
    const cb = await created.json();
    assert(created.status === 201 &amp;&amp; cb.code === &#39;GA-105&#39;, &#39;POST create failed&#39;);

    const dup = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: &#39;POST&#39;,
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      body: JSON.stringify({ code: &#39;AL-301&#39;, name: &#39;Dup&#39;, building: &#39;Alpha&#39;, seats: 10 }),
    });
    assert(dup.status === 409, &#96;expected 409, got &#36;{dup.status}&#96;);
  });

  await check(5, &#39;POST /api/rooms rejects malformed JSON (400) and seats=-2 (400)&#39;, async () =&gt; {
    const badJson = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: &#39;POST&#39;,
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      body: &#39;{bad json&#39;,
    });
    assert(badJson.status === 400, &#96;expected 400 for bad JSON, got &#36;{badJson.status}&#96;);

    const badSeats = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: &#39;POST&#39;,
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      body: JSON.stringify({ code: &#39;XX-01&#39;, name: &#39;Bad&#39;, building: &#39;Beta&#39;, seats: -2 }),
    });
    assert(badSeats.status === 400, &#96;expected 400 for negative seats, got &#36;{badSeats.status}&#96;);
  });

  await check(6, &#39;PUT replaces whole resource vs PATCH updates only seats&#39;, async () =&gt; {
    const putRes = await fetch(&#96;&#36;{BASE}/api/rooms/GA-105&#96;, {
      method: &#39;PUT&#39;,
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      body: JSON.stringify({ name: &#39;IoT Lab v2&#39;, building: &#39;Beta&#39;, seats: 32 }),
    });
    const putBody = await putRes.json();
    assert(
      putRes.status === 200 &amp;&amp; putBody.building === &#39;Beta&#39; &amp;&amp; putBody.equipment.length === 0,
      &#39;PUT full replace semantics failed&#39;
    );

    const patchRes = await fetch(&#96;&#36;{BASE}/api/rooms/GA-105&#96;, {
      method: &#39;PATCH&#39;,
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      body: JSON.stringify({ seats: 44 }),
    });
    const patchBody = await patchRes.json();
    assert(
      patchRes.status === 200 &amp;&amp; patchBody.name === &#39;IoT Lab v2&#39; &amp;&amp; patchBody.seats === 44,
      &#39;PATCH partial update failed&#39;
    );
  });

  await check(7, &#39;DELETE /api/rooms/GA-105 returns 200 then 404 on repeat call&#39;, async () =&gt; {
    const d1 = await fetch(&#96;&#36;{BASE}/api/rooms/GA-105&#96;, { method: &#39;DELETE&#39; });
    const b1 = await d1.json();
    assert(d1.status === 200 &amp;&amp; b1.deleted === &#39;GA-105&#39;, &#39;first DELETE failed&#39;);
    const d2 = await fetch(&#96;&#36;{BASE}/api/rooms/GA-105&#96;, { method: &#39;DELETE&#39; });
    assert(d2.status === 404, &#96;expected 404 on second DELETE, got &#36;{d2.status}&#96;);
  });

  await check(8, &#39;Non-blocking /api/rooms/report does not freeze concurrent /api/health&#39;, async () =&gt; {
    const repPromise = fetch(&#96;&#36;{BASE}/api/rooms/report&#96;).then((r) =&gt; r.json());
    const t0 = performance.now();
    const hRes = await fetch(&#96;&#36;{BASE}/api/health&#96;);
    const elapsed = performance.now() - t0;
    const rep = await repPromise;
    assert(hRes.status === 200 &amp;&amp; elapsed &lt; 50, &#96;health was slow: &#36;{elapsed}ms&#96;);
    assert(rep.totalRooms === 3 &amp;&amp; rep.totalSeats === 100, &#39;report totals mismatch&#39;);
  });

  await check(9, &#39;GET /api/files streams lab-rules.txt (200) and blocks ../package.json (403)&#39;, async () =&gt; {
    const okFile = await fetch(&#96;&#36;{BASE}/api/files?name=lab-rules.txt&#96;);
    const text = await okFile.text();
    assert(okFile.status === 200 &amp;&amp; text.includes(&#39;LABFLOW CAMPUS LAB RULES&#39;), &#39;valid file stream failed&#39;);

    const blocked = await fetch(&#96;&#36;{BASE}/api/files?name=../package.json&#96;);
    assert(blocked.status === 403, &#96;expected 403 for path traversal, got &#36;{blocked.status}&#96;);
  });

  await check(10, &#39;Oversized POST body (&gt; 16 KB) returns 413 Payload Too Large&#39;, async () =&gt; {
    const huge = JSON.stringify({ code: &#39;BIG-1&#39;, name: &#39;A&#39;.repeat(20 * 1024), building: &#39;Alpha&#39;, seats: 10 });
    const r = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: &#39;POST&#39;,
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      body: huge,
    });
    assert(r.status === 413, &#96;expected 413, got &#36;{r.status}&#96;);
  });

  console.log(&#96;ALL PASSED: &#36;{passed}/&#36;{total}&#96;);
}

run().catch((err) =&gt; {
  console.error(&#96;FAILED: &#36;{err.message}&#96;);
  process.exit(1);
});</code></pre>

<h3>🛠 Tasks</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Event Loop Lab</span><span class="lz-d">Prove sync -&gt; microtask -&gt; timer, <code>setImmediate</code> after I/O, and <code>async/await</code> errors.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">CommonJS Modules</span><span class="lz-d">Split HTTP stream helpers (<code>400</code>) and room store into <code>lib/</code> with <code>require</code>/<code>module.exports</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Reproduce 3 Bugs</span><span class="lz-d">Run <code>diagnose.mjs</code> to observe event loop freeze, hung request / 500 JSON, and <code>../package.json</code> leak.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Pure HTTP CRUD</span><span class="lz-d">Wrap <code>handleRequest().catch()</code>, remove Bug 2 routes, and build <code>GET</code>/<code>POST</code>/<code>PUT</code>/<code>PATCH</code>/<code>DELETE</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Fix &amp; Harden</span><span class="lz-d">Remove sync blocking, stream files safely (<code>403</code> on <code>../</code>), and cap body at 16 KB (<code>413</code>).</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Smoke Test &amp; PE</span><span class="lz-d">Pass 10/10 automated checks in <code>verify.mjs</code> and review Git vs PE submission hygiene.</span></div>
</div>

<h4>Task 1 — Prove Event Loop phases, microtasks, and async error handling in code</h4>
<p><strong>Why this step:</strong> Memorising the phrase &#34;Node is single-threaded and non-blocking&#34; will not save you when an async bug hits during PE or an interview (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-1-2-nodejs">Slot 1.2</a> &amp; <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-1-node-event-loop">Deep-dive 1.1</a>). Seeing the exact execution order yourself locks the mental model in permanently.</p>
<p>Open <code>event-loop-lab.js</code> and complete the three functions called sequentially with <code>await</code> inside <code>main()</code>:</p>
<ul>
<li><code>partA_MicrotaskVsTimer()</code>: must be a regular function returning <code>new Promise((resolve) =&gt; ...)</code> — log sync start, schedule <code>setTimeout(..., 0)</code> (calling <code>resolve()</code> inside the timer callback!), schedule <code>Promise.resolve().then(...)</code>, then log sync end. <em>Why <code>new Promise</code> instead of <code>async function</code>?</em> An <code>async function</code> that only calls callback APIs like <code>setTimeout</code> resolves immediately once its synchronous lines finish, so <code>await</code> would not wait for the timer and <code>[A]</code>/<code>[B]</code>/<code>[C]</code> lines would interleave.</li>
<li><code>partB_PollThenCheckBeforeTimers()</code>: must also return <code>new Promise((resolve, reject) =&gt; ...)</code> wrapping <code>fs.readFile(roomsFile, &#39;utf8&#39;, cb)</code>. Inside the callback, schedule both <code>setTimeout(..., 0)</code> and <code>setImmediate(...)</code>, using a counter so <code>resolve()</code> runs only after <strong>both</strong> callbacks finish.</li>
<li><code>partC_AsyncAwaitAndRejection()</code>: this one <strong>is</strong> an <code>async function</code> using <code>await fs.promises.readFile(roomsFile, &#39;utf8&#39;)</code>, then attempting to read <code>missingFile</code> inside <code>try/catch</code> and logging <code>err.code</code> (<code>ENOENT</code>).</li>
</ul>
<p>Run <code>npm run lab:loop</code> and compare against the expected output:</p>
<pre><code class="language-bash">npm run lab:loop</code></pre>
<div class="out">[A] 1. sync start
[A] 2. sync end
[A] 3. microtask (Promise.then)
[A] 4. timer (setTimeout 0)
[B] 1. fs.readFile callback (loaded 3 rooms)
[B] 2. check phase after I/O (setImmediate)
[B] 3. timer after I/O (setTimeout 0)
[C] 1. fulfilled: loaded 3 rooms via fs.promises.readFile
[C] 2. rejected caught: code=ENOENT (Promise rejected cleanly)</div>
<p><strong>Done when:</strong> All 9 lines appear in that exact order (<code>[A] 1 -&gt; 2 -&gt; 3 -&gt; 4</code>, <code>[B] 1 -&gt; 2 -&gt; 3</code>, <code>[C] 1 -&gt; 2</code>) with exit code <code>0</code> and zero unhandled promise rejections.</p>

<h4>Task 2 — Organise the project into CommonJS modules and a basic JSON stream helper</h4>
<p><strong>Why this step:</strong> Dumping every helper, validation rule, and route into one 300-line <code>server.js</code> causes chaos in assignments and PE (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-1-1-back-end">Slot 1.1</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-1-node-event-loop">Deep-dive 1.1</a> &amp; <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-2-http-server">Deep-dive 1.2</a>). Also, pure Node HTTP requests arrive as a readable stream of raw <code>Buffer</code> chunks — writing <code>readJsonBody(req)</code> once by hand shows you the exact job <code>express.json()</code> automates in Chapter 2.</p>
<p>Complete the core of two CommonJS modules using <code>module.exports</code> and <code>require</code>:</p>
<ul>
<li><code>lib/httpHelpers.js</code>: export <code>HttpError(statusCode, message)</code>, <code>sendJson(res, statusCode, payload, extraHeaders = {})</code> (always setting <code>Content-Type: application/json; charset=utf-8</code>, <code>Content-Length</code>, any <code>extraHeaders</code>, and calling <code>res.end(body)</code>), and a basic <code>readJsonBody(req)</code> that collects <code>Buffer</code> chunks from <code>req</code>, returns <code>{}</code> on empty body, ensures the parsed value is a plain JSON object (not an array or <code>null</code>), and rejects malformed JSON with <code>HttpError(400, &#39;Invalid JSON body&#39;)</code>. (You will upgrade <code>readJsonBody</code> with the 16 KB DoS cap returning <code>413</code> in Task 5.)</li>
<li><code>lib/roomStore.js</code>: use <code>path.join(__dirname, &#39;..&#39;, &#39;data&#39;, &#39;rooms.json&#39;)</code> and <code>fs.promises.readFile</code> inside <code>loadRooms()</code> so paths work identically on macOS, Windows, and Linux regardless of your current working directory, returning <code>rooms.length</code>.</li>
</ul>
<p>Verify both modules and async seed loading directly from your terminal:</p>
<pre><code class="language-bash">node -e &#39;const h = require(&quot;./lib/httpHelpers&quot;); const s = require(&quot;./lib/roomStore&quot;); (async () =&gt; { const n = await s.loadRooms(); console.log(&quot;httpHelpers:&quot;, Object.keys(h).join(&quot;, &quot;)); console.log(&quot;roomStore core:&quot;, [&quot;loadRooms&quot;, &quot;listRooms&quot;, &quot;findRoomByCode&quot;].filter((k) =&gt; typeof s[k] === &quot;function&quot;).join(&quot;, &quot;)); console.log(&quot;loadedRooms:&quot;, n); })();&#39;</code></pre>
<div class="out">httpHelpers: HttpError, sendJson, readJsonBody
roomStore core: loadRooms, listRooms, findRoomByCode
loadedRooms: 3</div>
<p><strong>Done when:</strong> The command prints all three <code>httpHelpers</code> exports, all three core <code>roomStore</code> functions, and <code>loadedRooms: 3</code> without syntax or path errors (and still works if you run it from a different working directory using a relative path to the module).</p>

<h4>Task 3 — Diagnose and reproduce all 3 bugs on the starter server</h4>
<p><strong>Why this step:</strong> On real engineering teams, you never fix a bug blindly — you reproduce it first so you can prove your fix actually worked (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-2-2-node-http">Slot 2.2</a> &amp; <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-1-node-event-loop">Deep-dive 1.1</a>).</p>
<p>Save the following temporary script as <code>diagnose.mjs</code> inside <code>labflow-lab1/</code> so you can trigger all four failure symptoms deterministically (concurrent Bug 1 measurement, 500 ms abort for Bug 2a, malformed JSON for Bug 2b, and Path Traversal for Bug 3):</p>
<pre><code class="language-javascript"><span class="tok-comment">// diagnose.mjs — Reproduces all 3 intentional bugs on the starter server</span>
const BASE = process.env.BASE_URL || &#39;http://127.0.0.1:9999&#39;;

async function run() {
  <span class="tok-comment">// BUG 1: Launch blocking /api/rooms/report and a concurrent /api/health</span>
  const reportPromise = fetch(&#96;&#36;{BASE}/api/rooms/report&#96;).then((r) =&gt; r.json());
  await new Promise((r) =&gt; setTimeout(r, 20));
  const t0 = performance.now();
  const healthRes = await fetch(&#96;&#36;{BASE}/api/health&#96;);
  const healthMs = performance.now() - t0;
  const reportBody = await reportPromise;
  const blocked = healthMs &gt;= 150;
  console.log(
    &#96;[BUG 1] GET /api/health during sync /api/rooms/report -&gt; status=&#36;{healthRes.status}, blocked=&#36;{blocked} (health waited &gt;= 150ms), report=&#36;{JSON.stringify(reportBody)}&#96;
  );

  <span class="tok-comment">// BUG 2a: Forgotten res.end() hangs until client aborts after 500ms</span>
  const ac = new AbortController();
  const abortTimer = setTimeout(() =&gt; ac.abort(), 500);
  try {
    const hangRes = await fetch(&#96;&#36;{BASE}/api/hang-demo&#96;, { signal: ac.signal });
    await hangRes.text();
    console.log(&#39;[BUG 2a] Unexpectedly finished&#39;);
  } catch (err) {
    console.log(
      &#96;[BUG 2a] GET /api/hang-demo -&gt; client aborted after 500ms (&#36;{err.name}: server never called res.end())&#96;
    );
  } finally {
    clearTimeout(abortTimer);
  }

  <span class="tok-comment">// BUG 2b: Malformed JSON returns 500 instead of 400</span>
  const badJsonRes = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
    method: &#39;POST&#39;,
    headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
    body: &#39;{bad json&#39;,
  });
  const badJsonBody = await badJsonRes.json();
  console.log(
    &#96;[BUG 2b] POST /api/rooms (malformed JSON) -&gt; status=&#36;{badJsonRes.status}, hasError=&#36;{Boolean(badJsonBody.error)}&#96;
  );

  <span class="tok-comment">// BUG 3: Path Traversal reads ../package.json outside public/</span>
  const travRes = await fetch(&#96;&#36;{BASE}/api/files?name=../package.json&#96;);
  const leakedPkg = JSON.parse(await travRes.text());
  console.log(
    &#96;[BUG 3] GET /api/files?name=../package.json -&gt; status=&#36;{travRes.status}, leakedPackageName=&#36;{leakedPkg.name}&#96;
  );
}

run().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>

<p>Start the buggy starter server in Terminal 1, then run <code>node diagnose.mjs</code> in Terminal 2:</p>
<pre><code class="language-bash"><span class="tok-comment"># Terminal 1</span>
npm start

<span class="tok-comment"># Terminal 2</span>
node diagnose.mjs</code></pre>
<p>Expected diagnosis output from reproducing all 3 bugs on the starter kit (measured on the authoring machine, macOS arm64, Node 26.8.1 — your machine&#39;s exact millisecond delay will vary, but <code>/api/health</code> will clearly stall behind the 220 ms sync loop):</p>
<div class="out">[BUG 1] GET /api/health during sync /api/rooms/report -&gt; status=200, blocked=true (health waited &gt;= 150ms), report={&quot;totalRooms&quot;:3,&quot;totalSeats&quot;:100}
[BUG 2a] GET /api/hang-demo -&gt; client aborted after 500ms (AbortError: server never called res.end())
[BUG 2b] POST /api/rooms (malformed JSON) -&gt; status=500, hasError=true
[BUG 3] GET /api/files?name=../package.json -&gt; status=200, leakedPackageName=labflow-lab1-starter</div>
<p><strong>Done when:</strong> You have observed all four failure symptoms firsthand and can point to the exact line in starter <code>server.js</code> causing each one. (You can remove <code>diagnose.mjs</code> once Task 3 is done so your folder stays clean.)</p>

<h4>Task 4 — Refactor server error handling and build the full RESTful pure-Node CRUD API</h4>
<p><strong>Why this step:</strong> REST maps HTTP verbs to intent (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-2-1-api">Slot 2.1</a> &amp; <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-2-http-server">Deep-dive 1.2</a>): <code>GET</code> reads safely without side effects, <code>POST</code> creates (not idempotent), <code>PUT</code> replaces the entire resource (idempotent), <code>PATCH</code> updates only sent fields, and <code>DELETE</code> removes it. Notice the difference between <code>PUT</code> and <code>PATCH</code> in your own output!</p>
<p><strong>Step 4a — Clean up <code>server.js</code> first (fixes Bug 2a &amp; Bug 2b before writing CRUD):</strong></p>
<ul>
<li>Extract an <code>async function handleRequest(req, res)</code> and call it inside <code>http.createServer((req, res) =&gt; { handleRequest(req, res).catch((err) =&gt; ...); })</code>. Plain <code>node:http</code> does <strong>not</strong> catch rejected promises from an <code>async</code> callback — without this <code>.catch()</code>, every <code>HttpError(400|404|409)</code> thrown by your CRUD validation would crash Node 22+ with <code>UnhandledPromiseRejection</code> instead of returning a clean JSON error! Inside <code>.catch()</code>, return early if <code>res.headersSent</code>, send <code>sendJson(res, err.statusCode, { error: err.message })</code> when <code>err instanceof HttpError</code>, and send a safe <code>500</code> JSON message without stack traces otherwise.</li>
<li>Delete the hanging <code>/api/hang-demo</code> route (Bug 2a), <strong>replace</strong> the buggy starter <code>POST /api/rooms</code> branch (Bug 2b, which echoed <code>{ received: body }</code> and returned <code>500</code>) with your real validated route below, and funnel all JSON responses through <code>sendJson()</code>.</li>
<li>Start the server inside an <code>async function start()</code> that awaits <code>await roomStore.loadRooms()</code> <strong>before</strong> calling <code>server.listen(...)</code>.</li>
</ul>
<p><strong>Step 4b — Implement all CRUD routes in <code>lib/roomStore.js</code> and <code>server.js</code>:</strong></p>
<p>Because pure <code>node:http</code> has no Express <code>:code</code> parameter syntax, extract dynamic room codes from <code>pathname</code> with a regular expression and URL-decoding — and keep the static route <code>GET /api/rooms/report</code> checked <strong>above</strong> this match so <code>&#34;report&#34;</code> is never mistaken for a room code:</p>
<pre><code class="language-javascript">const roomMatch = pathname.match(/^&#92;/api&#92;/rooms&#92;/([^/]+)$/);
if (roomMatch) {
  const code = decodeURIComponent(roomMatch[1]);
  <span class="tok-comment">// dispatch GET / PUT / PATCH / DELETE for this room code</span>
}</code></pre>
<ul>
<li><code>GET /api/rooms</code>: support optional query parameters <code>?building=Alpha</code> (case-insensitive) and <code>?minSeats=30</code> (throw <code>HttpError(400, ...)</code> if <code>minSeats</code> is not a valid number). Return <code>200</code> with <code>{ total, items }</code> sorted alphabetically by <code>code</code>.</li>
<li><code>GET /api/rooms/:code</code>: look up by normalized code (<code>code.trim().toUpperCase()</code>); return <code>200</code> with the room object, or throw <code>HttpError(404, &#39;Room not found&#39;)</code>.</li>
<li><code>POST /api/rooms</code>: parse JSON with <code>await readJsonBody(req)</code>. Normalize <code>code</code> via <code>code.trim().toUpperCase()</code> (required). Validate <code>name</code> (non-empty string), <code>building</code> (<code>Alpha</code> | <code>Beta</code> | <code>Delta</code>), <code>seats</code> (integer <code>1..120</code>). Optional fields: <code>equipment</code> (array of strings, defaults to <code>[]</code> when omitted) and <code>status</code> (<code>&#39;AVAILABLE&#39;</code> | <code>&#39;MAINTENANCE&#39;</code>, defaults to <code>&#39;AVAILABLE&#39;</code> when omitted). Return <code>409</code> on duplicate <code>code</code>, <code>400</code> on bad input/JSON, and <code>201</code> on success.</li>
<li><code>PUT /api/rooms/:code</code>: require all mandatory fields (<code>name</code>, <code>building</code>, <code>seats</code>) and reset omitted optional fields to their defaults (<code>equipment: []</code>, <code>status: &#39;AVAILABLE&#39;</code>) — true full replacement! Return <code>404</code> if the room does not exist.</li>
<li><code>PATCH /api/rooms/:code</code>: validate and update only the fields included in the request body while preserving all other fields (return <code>400</code> if no updatable field was supplied, <code>404</code> if room not found).</li>
<li><code>DELETE /api/rooms/:code</code>: delete the room and return <code>200</code> with <code>{ deleted: code }</code>; calling it a second time returns <code>404</code>.</li>
</ul>
<p>Restart <code>npm start</code> in Terminal 1, then run this <code>node</code> check in Terminal 2 to exercise the full CRUD lifecycle (and watch how each call prints <code>METHOD URL -&gt; status</code> followed by the JSON body):</p>
<pre><code class="language-bash">node -e &#39;
const BASE = &quot;http://127.0.0.1:9999&quot;;
const call = async (label, p, opts) =&gt; {
  const r = await fetch(BASE + p, opts);
  console.log(label + &quot; -&gt; &quot; + r.status);
  console.log((await r.text()).trim());
};
(async () =&gt; {
  await call(&quot;GET /api/rooms?building=Alpha&amp;minSeats=30&quot;, &quot;/api/rooms?building=Alpha&amp;minSeats=30&quot;);
  await call(&quot;POST /api/rooms (GA-105)&quot;, &quot;/api/rooms&quot;, {
    method: &quot;POST&quot;,
    headers: { &quot;Content-Type&quot;: &quot;application/json&quot; },
    body: JSON.stringify({ code: &quot;GA-105&quot;, name: &quot;IoT Prototyping Lab&quot;, building: &quot;Delta&quot;, seats: 28, equipment: [&quot;Soldering Kit&quot;] }),
  });
  await call(&quot;PUT /api/rooms/GA-105 (full replace)&quot;, &quot;/api/rooms/GA-105&quot;, {
    method: &quot;PUT&quot;,
    headers: { &quot;Content-Type&quot;: &quot;application/json&quot; },
    body: JSON.stringify({ name: &quot;IoT Lab v2&quot;, building: &quot;Beta&quot;, seats: 32 }),
  });
  await call(&quot;PATCH /api/rooms/GA-105 (partial seats)&quot;, &quot;/api/rooms/GA-105&quot;, {
    method: &quot;PATCH&quot;,
    headers: { &quot;Content-Type&quot;: &quot;application/json&quot; },
    body: JSON.stringify({ seats: 44 }),
  });
  await call(&quot;DELETE /api/rooms/GA-105&quot;, &quot;/api/rooms/GA-105&quot;, { method: &quot;DELETE&quot; });
})();
&#39;</code></pre>
<div class="out">GET /api/rooms?building=Alpha&amp;minSeats=30 -&gt; 200
{&quot;total&quot;:1,&quot;items&quot;:[{&quot;code&quot;:&quot;AL-301&quot;,&quot;name&quot;:&quot;AI &amp; Embedded Lab&quot;,&quot;building&quot;:&quot;Alpha&quot;,&quot;seats&quot;:36,&quot;equipment&quot;:[&quot;Projector&quot;,&quot;AC&quot;,&quot;Oscilloscope&quot;],&quot;status&quot;:&quot;AVAILABLE&quot;}]}
POST /api/rooms (GA-105) -&gt; 201
{&quot;code&quot;:&quot;GA-105&quot;,&quot;name&quot;:&quot;IoT Prototyping Lab&quot;,&quot;building&quot;:&quot;Delta&quot;,&quot;seats&quot;:28,&quot;equipment&quot;:[&quot;Soldering Kit&quot;],&quot;status&quot;:&quot;AVAILABLE&quot;}
PUT /api/rooms/GA-105 (full replace) -&gt; 200
{&quot;code&quot;:&quot;GA-105&quot;,&quot;name&quot;:&quot;IoT Lab v2&quot;,&quot;building&quot;:&quot;Beta&quot;,&quot;seats&quot;:32,&quot;equipment&quot;:[],&quot;status&quot;:&quot;AVAILABLE&quot;}
PATCH /api/rooms/GA-105 (partial seats) -&gt; 200
{&quot;code&quot;:&quot;GA-105&quot;,&quot;name&quot;:&quot;IoT Lab v2&quot;,&quot;building&quot;:&quot;Beta&quot;,&quot;seats&quot;:44,&quot;equipment&quot;:[],&quot;status&quot;:&quot;AVAILABLE&quot;}
DELETE /api/rooms/GA-105 -&gt; 200
{&quot;deleted&quot;:&quot;GA-105&quot;}</div>
<p><strong>Done when:</strong> Notice how <code>PUT</code> replaced <code>equipment</code> with <code>[]</code> when omitted, whereas <code>PATCH</code> changed only <code>seats</code> from <code>32</code> to <code>44</code> while keeping <code>name</code> and <code>building</code> intact; and every invalid/missing/duplicate request returns JSON <code>400</code>/<code>404</code>/<code>409</code> (never <code>500</code> or an unhandled crash).</p>

<h4>Task 5 — Fix Bug 1 &amp; Bug 3 and harden body parsing with a 16 KB DoS limit</h4>
<p><strong>Why this step:</strong> This is where toy demos become production-grade backend code (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-2-2-node-http">Slot 2.2</a> &amp; <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-1-node-event-loop">Deep-dive 1.1</a>). You unblock the event loop, close a real Path Traversal vulnerability, stream files safely without blowing up RAM, and reject oversized request streams immediately.</p>
<ul>
<li><strong>Fix Bug 1 (Non-blocking report):</strong> Delete <code>blockCpuSync</code> and <code>fs.readFileSync</code>. Implement <code>roomStore.buildDiskReport()</code> using <code>await fs.promises.readFile(DATA_FILE, &#39;utf8&#39;)</code> to return <code>{ totalRooms, totalSeats, byBuilding }</code>. Keep <code>GET /api/rooms/report</code> checked <strong>before</strong> the dynamic <code>/api/rooms/:code</code> regex.</li>
<li><strong>Fix Bug 3 (Safe streamed file downloads):</strong> Define <code>const PUBLIC_DIR = path.resolve(__dirname, &#39;public&#39;)</code> once at startup. On <code>GET /api/files?name=...</code>, compute <code>const targetPath = path.resolve(PUBLIC_DIR, name)</code> and reject with <code>HttpError(403, &#39;Access denied: invalid file path&#39;)</code> unless <code>targetPath.startsWith(PUBLIC_DIR + path.sep)</code>. Verify the file exists with <code>await fs.promises.stat(targetPath)</code> (<code>stat.isFile()</code>), create <code>const stream = fs.createReadStream(targetPath)</code>, and defer <code>res.writeHead(200, ...)</code> + <code>stream.pipe(res)</code> into <code>stream.on(&#39;open&#39;, ...)</code> so <code>stream.on(&#39;error&#39;, ...)</code> can still send JSON <code>500</code> if opening fails before headers are sent.</li>
<li><strong>Harden <code>readJsonBody(req, maxBytes = 16 * 1024)</code> (16 KB DoS cap):</strong> Upgrade <code>lib/httpHelpers.js</code> with a <code>settled</code> guard so it rejects immediately with <code>HttpError(413, &#39;Payload too large (max 16 KB)&#39;)</code> and calls <code>req.pause()</code> both when <code>Content-Length &gt; maxBytes</code> and the instant <code>totalBytes &gt; maxBytes</code> inside <code>req.on(&#39;data&#39;)</code> (without waiting for <code>req.on(&#39;end&#39;)</code>!). In <code>server.js</code>&#39;s <code>.catch()</code>, when <code>err.statusCode === 413</code>, attach <code>res.once(&#39;finish&#39;, () =&gt; req.destroy())</code> and send <code>{ Connection: &#39;close&#39; }</code> so a chunked/stalled attacker stream is cut off cleanly after the <code>413</code> response flushes.</li>
</ul>
<p>Restart <code>npm start</code> in Terminal 1, then run this check in Terminal 2 to verify all hardened endpoints:</p>
<pre><code class="language-bash">node -e &#39;
const BASE = &quot;http://127.0.0.1:9999&quot;;
const call = async (label, p, opts) =&gt; {
  const r = await fetch(BASE + p, opts);
  console.log(label + &quot; -&gt; &quot; + r.status);
  console.log((await r.text()).trim());
};
(async () =&gt; {
  await call(&quot;GET /api/rooms/report (non-blocking)&quot;, &quot;/api/rooms/report&quot;);
  await call(&quot;GET /api/files?name=lab-rules.txt&quot;, &quot;/api/files?name=lab-rules.txt&quot;);
  await call(&quot;GET /api/files?name=../package.json&quot;, &quot;/api/files?name=../package.json&quot;);
  await call(&quot;POST /api/rooms (malformed JSON)&quot;, &quot;/api/rooms&quot;, {
    method: &quot;POST&quot;,
    headers: { &quot;Content-Type&quot;: &quot;application/json&quot; },
    body: &quot;{bad json&quot;,
  });
  await call(&quot;POST /api/rooms (body &gt; 16 KB)&quot;, &quot;/api/rooms&quot;, {
    method: &quot;POST&quot;,
    headers: { &quot;Content-Type&quot;: &quot;application/json&quot; },
    body: JSON.stringify({ code: &quot;BIG-1&quot;, name: &quot;A&quot;.repeat(20 * 1024), building: &quot;Alpha&quot;, seats: 10 }),
  });
})();
&#39;</code></pre>
<div class="out">GET /api/rooms/report (non-blocking) -&gt; 200
{&quot;totalRooms&quot;:3,&quot;totalSeats&quot;:100,&quot;byBuilding&quot;:{&quot;Alpha&quot;:1,&quot;Beta&quot;:1,&quot;Delta&quot;:1}}
GET /api/files?name=lab-rules.txt -&gt; 200
LABFLOW CAMPUS LAB RULES
1. Book a room before entering and check in on time.
2. Do not unplug Oscilloscopes or GPU Workstations without permission.
3. Turn off AC and projector before leaving.
GET /api/files?name=../package.json -&gt; 403
{&quot;error&quot;:&quot;Access denied: invalid file path&quot;}
POST /api/rooms (malformed JSON) -&gt; 400
{&quot;error&quot;:&quot;Invalid JSON body&quot;}
POST /api/rooms (body &gt; 16 KB) -&gt; 413
{&quot;error&quot;:&quot;Payload too large (max 16 KB)&quot;}</div>
<p><strong>Done when:</strong> <code>GET /api/files?name=lab-rules.txt</code> streams the text with <code>200</code>, <code>?name=../package.json</code> returns <code>403</code>, malformed JSON returns <code>400</code>, an oversized body (&gt; 16 KB) immediately returns <code>413</code>, and <code>GET /api/rooms/report</code> responds cleanly without delaying a concurrent <code>GET /api/health</code>.</p>

<h4>Task 6 — Run the automated 10-check smoke test and check Git vs PE submission hygiene</h4>
<p><strong>Why this step:</strong> In the 85-minute SDN302 Practical Exam (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-final-exam-pe">PE guide</a> &amp; <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-7-1-exam-question-bank">Lesson 7.1</a>), testing each route immediately prevents panic at minute 80. In real companies, automated smoke tests are the foundation of CI (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-1-1-back-end">Slot 1.1</a>).</p>
<p>Keep your finished <code>server.js</code> running on default lab port <code>9999</code> in Terminal 1, then run <code>npm run verify</code> (using the <code>verify.mjs</code> you created in Setup) in Terminal 2:</p>
<pre><code class="language-bash"><span class="tok-comment"># Terminal 1</span>
PORT=9999 npm start

<span class="tok-comment"># Terminal 2</span>
npm run verify</code></pre>
<div class="out">[PASS 1/10] GET /api/health returns 200 JSON
[PASS 2/10] GET /api/rooms?building=Alpha&amp;minSeats=30 filters cleanly
[PASS 3/10] GET /api/rooms/:code returns 200 for AL-301 and 404 for NO-999
[PASS 4/10] POST /api/rooms creates GA-105 (201) and rejects duplicate AL-301 (409)
[PASS 5/10] POST /api/rooms rejects malformed JSON (400) and seats=-2 (400)
[PASS 6/10] PUT replaces whole resource vs PATCH updates only seats
[PASS 7/10] DELETE /api/rooms/GA-105 returns 200 then 404 on repeat call
[PASS 8/10] Non-blocking /api/rooms/report does not freeze concurrent /api/health
[PASS 9/10] GET /api/files streams lab-rules.txt (200) and blocks ../package.json (403)
[PASS 10/10] Oversized POST body (&gt; 16 KB) returns 413 Payload Too Large
ALL PASSED: 10/10</div>
<p><strong>Done when:</strong> <code>npm run verify</code> prints <code>ALL PASSED: 10/10</code>, your server starts cleanly from a fresh terminal with <code>PORT=9999 npm start</code>, and you remember the two distinct folder-hygiene rules for later chapters: (1) <strong>pushing to Git</strong> — put both <code>node_modules/</code> and <code>.env</code> in <code>.gitignore</code> and never commit secrets; (2) <strong>zipping an offline PE exam submission</strong> — delete <code>node_modules/</code> to keep the zip small, <strong>but keep <code>.env</code></strong> configured exactly as the exam prompt specifies (<code>PORT</code>, <code>MONGO_URI</code>, <code>JWT_SECRET</code>) so the grading script can boot your server without crashing.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — checking <code>targetPath.startsWith(PUBLIC_DIR)</code> without <code>path.sep</code>.</strong> Suppose your public directory is <code>/app/public</code> and an attacker asks for <code>../public-secret/keys.txt</code>. Calling <code>path.resolve(&#39;/app/public&#39;, &#39;../public-secret/keys.txt&#39;)</code> yields <code>/app/public-secret/keys.txt</code>, which <strong>still passes</strong> <code>.startsWith(&#39;/app/public&#39;)</code>! Always append <code>path.sep</code> — <code>targetPath.startsWith(PUBLIC_DIR + path.sep)</code> — so sibling folders sharing the same prefix are blocked too.</p></div>
<ul>
<li><strong>Symptom: Client hangs forever on a route.</strong> <em>Cause:</em> A code branch wrote headers or data (or threw an unhandled promise inside an <code>async</code> callback passed to <code>http.createServer</code>) without calling <code>res.end()</code>. <em>Fix:</em> Wrap your async handler with <code>handleRequest(req, res).catch(...)</code> and make every branch return <code>sendJson(...)</code> or pipe a stream with <code>open</code> and <code>error</code> listeners.</li>
<li><strong>Symptom: <code>GET /api/rooms/report</code> returns <code>404 Room not found</code>.</strong> <em>Cause:</em> You matched the dynamic pattern <code>^&#92;/api&#92;/rooms&#92;/([^/]+)$</code> before checking <code>pathname === &#39;/api/rooms/report&#39;</code>, so <code>&#34;report&#34;</code> was treated as a room code! <em>Fix:</em> Always place static routes before dynamic parameter routes (you will see this exact same trap in Express in Chapter 2).</li>
<li><strong>Symptom: <code>fs.readFile(&#39;./data/rooms.json&#39;)</code> fails with <code>ENOENT</code> when launched from a parent folder.</strong> <em>Cause:</em> Relative paths in <code>fs</code> resolve from <code>process.cwd()</code> (where you ran <code>node</code>), not from the script&#39;s own directory. <em>Fix:</em> Always build paths with <code>path.join(__dirname, &#39;data&#39;, &#39;rooms.json&#39;)</code> in CommonJS.</li>
<li><strong>Symptom: Calling <code>sendJson</code> twice crashes Node with <code>ERR_HTTP_HEADERS_SENT</code>.</strong> <em>Cause:</em> Missing <code>return</code> after calling <code>sendJson(res, 200, ...)</code> lets execution fall through to the <code>404</code> fallback at the bottom of the handler. <em>Fix:</em> Always write <code>return sendJson(...)</code> on every matched route.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task yourself first. Open one hint layer at a time only if you get stuck.</p>
<details><summary>Hint 1 — Wrapping callback experiments in <code>new Promise</code> &amp; URL parsing</summary><p>In Task 1, do <strong>not</strong> write <code>partA</code> and <code>partB</code> as <code>async function</code>s — an <code>async</code> function resolves as soon as its synchronous code ends, without waiting for <code>setTimeout</code> or <code>fs.readFile</code> callbacks. Instead, return <code>new Promise((resolve, reject) =&gt; ...)</code> and call <code>resolve()</code> inside the final callback (the timer in Part A; a 2-step counter when both <code>setImmediate</code> and <code>setTimeout</code> finish in Part B). Only <code>partC</code> is an <code>async function</code> awaiting <code>fs.promises.readFile</code>, and <code>main()</code> awaits A, B, and C in order. Inside <code>http.createServer</code>, parse pathname and query parameters in one line with <code>const parsed = new URL(req.url, &#39;http://localhost&#39;);</code>.</p></details>
<details><summary>Hint 2 — Rejecting oversized streams immediately with a 16 KB cap</summary><p>In <code>lib/httpHelpers.js</code>, keep a <code>let settled = false</code> flag and a <code>fail(err)</code> helper so the Promise never rejects twice. Check <code>Number(req.headers[&#39;content-length&#39;] || 0) &gt; maxBytes</code> up front AND sum <code>chunk.length</code> inside <code>req.on(&#39;data&#39;, ...)</code> for chunked streams. The moment either exceeds <code>maxBytes</code>, clear <code>chunks.length = 0</code>, call <code>req.pause()</code>, and immediately <code>fail(new HttpError(413, &#39;Payload too large (max 16 KB)&#39;))</code> — do <strong>not</strong> wait for <code>req.on(&#39;end&#39;)</code>! In <code>server.js</code>&#39;s <code>.catch()</code>, when <code>err.statusCode === 413</code>, attach <code>res.once(&#39;finish&#39;, () =&gt; req.destroy())</code> and send <code>{ Connection: &#39;close&#39; }</code> so the response flushes cleanly before closing the socket.</p></details>
<details><summary>Hint 3 — Safe file streaming on <code>open</code> and PUT vs PATCH validation</summary><p>For <code>GET /api/files</code>, define <code>const PUBLIC_DIR = path.resolve(__dirname, &#39;public&#39;)</code> once at startup, then per request compute <code>const targetPath = path.resolve(PUBLIC_DIR, name)</code> and verify <code>targetPath.startsWith(PUBLIC_DIR + path.sep)</code>. Create <code>const stream = fs.createReadStream(targetPath)</code>, and put <code>res.writeHead(200, ...)</code> + <code>stream.pipe(res)</code> inside <code>stream.on(&#39;open&#39;, ...)</code> so <code>stream.on(&#39;error&#39;)</code> can still send JSON <code>500</code> if opening fails before headers go out. For <code>PUT</code> vs <code>PATCH</code>, write one helper <code>validateFields(data, { requireAll })</code>: pass <code>requireAll: true</code> for <code>POST</code> and <code>PUT</code> (resetting omitted <code>equipment</code> to <code>[]</code> and <code>status</code> to <code>&#39;AVAILABLE&#39;</code>), and <code>requireAll: false</code> for <code>PATCH</code> (merging only supplied fields into the existing object).</p></details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1: Event loop, microtask, <code>setImmediate</code> after I/O, and <code>ENOENT</code> catch</td><td>1.5</td><td><code>npm run lab:loop</code> prints all 9 lines in exact order with exit code 0.</td></tr>
<tr><td>Task 2: CommonJS modular split (<code>lib/httpHelpers.js</code>, <code>lib/roomStore.js</code>, <code>package.json</code>)</td><td>1.5</td><td>Clean <code>require</code>/<code>module.exports</code>, uses <code>path.join(__dirname, ...)</code> and <code>fs.promises</code>, zero external dependencies.</td></tr>
<tr><td>Task 3: Reproduced all 3 starter bugs before fixing</td><td>1.5</td><td><code>node diagnose.mjs</code> confirms blocking delay on <code>/api/health</code>, hung <code>/api/hang-demo</code>, <code>500</code> on bad JSON, and <code>../package.json</code> leak.</td></tr>
<tr><td>Task 4: Centralized error catch + pure HTTP CRUD + query filters + <code>PUT</code> vs <code>PATCH</code> + status codes</td><td>2.5</td><td><code>verify.mjs</code> checks 1–7 pass (<code>200</code>, <code>201</code>, <code>400</code>, <code>404</code>, <code>409</code>, full replace vs partial update).</td></tr>
<tr><td>Task 5: Non-blocking report, streamed file with Path Traversal block (<code>403</code>), and 16 KB cap (<code>413</code>)</td><td>2</td><td><code>verify.mjs</code> checks 8–10 pass; zero <code>readFileSync</code> or busy loops remain in request handlers.</td></tr>
<tr><td>Task 6: Automated smoke test + Git/PE hygiene</td><td>1</td><td><code>ALL PASSED: 10/10</code> on port <code>9999</code> via <code>npm start</code> + clean folder with no stray artifacts.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Pass threshold: &ge; 7.0/10 (PE-ready target: &ge; 9.0/10).</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Compare your finished files in <code>labflow-lab1/</code> against the four completed source files below. Study <strong>why</strong> each design decision matters rather than copy-pasting blindly.</p>

<pre><code class="language-javascript"><span class="tok-comment">// event-loop-lab.js (Task 1 reference solution)</span>
const fs = require(&#39;node:fs&#39;);
const path = require(&#39;node:path&#39;);

const roomsFile = path.join(__dirname, &#39;data&#39;, &#39;rooms.json&#39;);
const missingFile = path.join(__dirname, &#39;data&#39;, &#39;does-not-exist.json&#39;);

function partA_MicrotaskVsTimer() {
  return new Promise((resolve) =&gt; {
    console.log(&#39;[A] 1. sync start&#39;);
    setTimeout(() =&gt; {
      console.log(&#39;[A] 4. timer (setTimeout 0)&#39;);
      resolve();
    }, 0);
    Promise.resolve().then(() =&gt; {
      console.log(&#39;[A] 3. microtask (Promise.then)&#39;);
    });
    console.log(&#39;[A] 2. sync end&#39;);
  });
}

function partB_PollThenCheckBeforeTimers() {
  return new Promise((resolve, reject) =&gt; {
    fs.readFile(roomsFile, &#39;utf8&#39;, (err, raw) =&gt; {
      if (err) return reject(err);
      const list = JSON.parse(raw);
      console.log(&#96;[B] 1. fs.readFile callback (loaded &#36;{list.length} rooms)&#96;);
      let done = 0;
      const finish = () =&gt; { done += 1; if (done === 2) resolve(); };
      setTimeout(() =&gt; { console.log(&#39;[B] 3. timer after I/O (setTimeout 0)&#39;); finish(); }, 0);
      setImmediate(() =&gt; { console.log(&#39;[B] 2. check phase after I/O (setImmediate)&#39;); finish(); });
    });
  });
}

async function partC_AsyncAwaitAndRejection() {
  const raw = await fs.promises.readFile(roomsFile, &#39;utf8&#39;);
  const list = JSON.parse(raw);
  console.log(&#96;[C] 1. fulfilled: loaded &#36;{list.length} rooms via fs.promises.readFile&#96;);
  try {
    await fs.promises.readFile(missingFile, &#39;utf8&#39;);
  } catch (err) {
    console.log(&#96;[C] 2. rejected caught: code=&#36;{err.code} (Promise rejected cleanly)&#96;);
  }
}

async function main() {
  await partA_MicrotaskVsTimer();
  await partB_PollThenCheckBeforeTimers();
  await partC_AsyncAwaitAndRejection();
}
main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// lib/httpHelpers.js (Task 2 &amp; 5 reference solution)</span>
class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    &#39;Content-Type&#39;: &#39;application/json; charset=utf-8&#39;,
    &#39;Content-Length&#39;: Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 16 * 1024) {
  return new Promise((resolve, reject) =&gt; {
    let settled = false;
    const fail = (err) =&gt; {
      if (settled) return;
      settled = true;
      reject(err);
    };

    const contentLength = Number(req.headers[&#39;content-length&#39;] || 0);
    if (contentLength &gt; maxBytes) {
      req.pause();
      return fail(new HttpError(413, &#39;Payload too large (max 16 KB)&#39;));
    }

    const chunks = [];
    let totalBytes = 0;

    req.on(&#39;data&#39;, (chunk) =&gt; {
      if (settled) return;
      totalBytes += chunk.length;
      if (totalBytes &gt; maxBytes) {
        chunks.length = 0;
        req.pause();
        return fail(new HttpError(413, &#39;Payload too large (max 16 KB)&#39;));
      }
      chunks.push(chunk);
    });

    req.on(&#39;end&#39;, () =&gt; {
      if (settled) return;
      const raw = Buffer.concat(chunks).toString(&#39;utf8&#39;).trim();
      if (!raw) {
        settled = true;
        return resolve({});
      }
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== &#39;object&#39; || Array.isArray(parsed)) {
          return fail(new HttpError(400, &#39;JSON body must be an object&#39;));
        }
        settled = true;
        resolve(parsed);
      } catch {
        fail(new HttpError(400, &#39;Invalid JSON body&#39;));
      }
    });

    req.on(&#39;error&#39;, () =&gt; {
      fail(new HttpError(400, &#39;Request stream error&#39;));
    });
  });
}

module.exports = { HttpError, sendJson, readJsonBody };</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// lib/roomStore.js (Task 2, 4 &amp; 5 reference solution)</span>
const fs = require(&#39;node:fs&#39;);
const path = require(&#39;node:path&#39;);
const { HttpError } = require(&#39;./httpHelpers&#39;);

const DATA_FILE = path.join(__dirname, &#39;..&#39;, &#39;data&#39;, &#39;rooms.json&#39;);
const ALLOWED_BUILDINGS = [&#39;Alpha&#39;, &#39;Beta&#39;, &#39;Delta&#39;];
const ALLOWED_STATUSES = [&#39;AVAILABLE&#39;, &#39;MAINTENANCE&#39;];
let rooms = [];

async function loadRooms() {
  const raw = await fs.promises.readFile(DATA_FILE, &#39;utf8&#39;);
  rooms = JSON.parse(raw);
  return rooms.length;
}
function normalizeCode(code) { return String(code || &#39;&#39;).trim().toUpperCase(); }

function validateFields(data, { requireAll }) {
  const out = {};
  if (requireAll || data.name !== undefined) {
    if (typeof data.name !== &#39;string&#39; || !data.name.trim()) throw new HttpError(400, &#39;name must be a non-empty string&#39;);
    out.name = data.name.trim();
  }
  if (requireAll || data.building !== undefined) {
    if (!ALLOWED_BUILDINGS.includes(data.building)) throw new HttpError(400, &#39;building must be Alpha, Beta, or Delta&#39;);
    out.building = data.building;
  }
  if (requireAll || data.seats !== undefined) {
    if (typeof data.seats !== &#39;number&#39; || !Number.isInteger(data.seats) || data.seats &lt; 1 || data.seats &gt; 120) {
      throw new HttpError(400, &#39;seats must be an integer between 1 and 120&#39;);
    }
    out.seats = data.seats;
  }
  if (data.equipment !== undefined) {
    if (!Array.isArray(data.equipment) || !data.equipment.every((x) =&gt; typeof x === &#39;string&#39;)) {
      throw new HttpError(400, &#39;equipment must be an array of strings&#39;);
    }
    out.equipment = data.equipment;
  } else if (requireAll) {
    out.equipment = [];
  }
  if (data.status !== undefined) {
    if (!ALLOWED_STATUSES.includes(data.status)) throw new HttpError(400, &#39;status must be AVAILABLE or MAINTENANCE&#39;);
    out.status = data.status;
  } else if (requireAll) {
    out.status = &#39;AVAILABLE&#39;;
  }
  return out;
}

function listRooms({ building, minSeats } = {}) {
  let result = [...rooms];
  if (building) {
    const b = String(building).trim().toLowerCase();
    result = result.filter((r) =&gt; r.building.toLowerCase() === b);
  }
  if (minSeats !== undefined &amp;&amp; minSeats !== null &amp;&amp; minSeats !== &#39;&#39;) {
    const min = Number(minSeats);
    if (Number.isNaN(min)) throw new HttpError(400, &#39;minSeats must be a valid number&#39;);
    result = result.filter((r) =&gt; r.seats &gt;= min);
  }
  return result.sort((a, b) =&gt; a.code.localeCompare(b.code));
}

function findRoomByCode(code) { return rooms.find((r) =&gt; r.code === normalizeCode(code)) || null; }

function createRoom(payload) {
  const code = normalizeCode(payload.code);
  if (!code) throw new HttpError(400, &#39;code is required&#39;);
  if (findRoomByCode(code)) throw new HttpError(409, &#96;Room &#36;{code} already exists&#96;);
  const created = { code, ...validateFields(payload, { requireAll: true }) };
  rooms.push(created);
  return created;
}

function replaceRoom(code, payload) {
  const key = normalizeCode(code);
  const idx = rooms.findIndex((r) =&gt; r.code === key);
  if (idx === -1) throw new HttpError(404, &#39;Room not found&#39;);
  const replaced = { code: key, ...validateFields(payload, { requireAll: true }) };
  rooms[idx] = replaced;
  return replaced;
}

function patchRoom(code, payload) {
  const key = normalizeCode(code);
  const idx = rooms.findIndex((r) =&gt; r.code === key);
  if (idx === -1) throw new HttpError(404, &#39;Room not found&#39;);
  const fields = validateFields(payload, { requireAll: false });
  if (Object.keys(fields).length === 0) throw new HttpError(400, &#39;At least one updatable field is required&#39;);
  const updated = { ...rooms[idx], ...fields };
  rooms[idx] = updated;
  return updated;
}

function deleteRoom(code) {
  const key = normalizeCode(code);
  const idx = rooms.findIndex((r) =&gt; r.code === key);
  if (idx === -1) throw new HttpError(404, &#39;Room not found&#39;);
  rooms.splice(idx, 1);
  return key;
}

async function buildDiskReport() {
  const raw = await fs.promises.readFile(DATA_FILE, &#39;utf8&#39;);
  const diskRooms = JSON.parse(raw);
  const byBuilding = {};
  let totalSeats = 0;
  for (const r of diskRooms) {
    totalSeats += r.seats;
    byBuilding[r.building] = (byBuilding[r.building] || 0) + 1;
  }
  return { totalRooms: diskRooms.length, totalSeats, byBuilding };
}

module.exports = { loadRooms, listRooms, findRoomByCode, createRoom, replaceRoom, patchRoom, deleteRoom, buildDiskReport };</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// server.js (Complete pure-Node HTTP solution)</span>
const http = require(&#39;node:http&#39;);
const fs = require(&#39;node:fs&#39;);
const path = require(&#39;node:path&#39;);
const { HttpError, sendJson, readJsonBody } = require(&#39;./lib/httpHelpers&#39;);
const roomStore = require(&#39;./lib/roomStore&#39;);

const PUBLIC_DIR = path.resolve(__dirname, &#39;public&#39;);

async function handleRequest(req, res) {
  const parsed = new URL(req.url, &#39;http://localhost&#39;);
  const pathname = parsed.pathname;
  const method = req.method;

  if (method === &#39;GET&#39; &amp;&amp; pathname === &#39;/api/health&#39;) {
    return sendJson(res, 200, { status: &#39;ok&#39;, runtime: &#39;node&#39;, mode: &#39;pure-http&#39; });
  }

  <span class="tok-comment">// Static route MUST come before dynamic /api/rooms/:code</span>
  if (method === &#39;GET&#39; &amp;&amp; pathname === &#39;/api/rooms/report&#39;) {
    const report = await roomStore.buildDiskReport();
    return sendJson(res, 200, report);
  }

  if (pathname === &#39;/api/rooms&#39;) {
    if (method === &#39;GET&#39;) {
      const items = roomStore.listRooms({
        building: parsed.searchParams.get(&#39;building&#39;),
        minSeats: parsed.searchParams.get(&#39;minSeats&#39;),
      });
      return sendJson(res, 200, { total: items.length, items });
    }
    if (method === &#39;POST&#39;) {
      const body = await readJsonBody(req);
      const created = roomStore.createRoom(body);
      return sendJson(res, 201, created);
    }
    return sendJson(res, 405, { error: &#96;Method &#36;{method} not allowed on /api/rooms&#96; });
  }

  const roomMatch = pathname.match(/^&#92;/api&#92;/rooms&#92;/([^/]+)$/);
  if (roomMatch) {
    const code = decodeURIComponent(roomMatch[1]);
    if (method === &#39;GET&#39;) {
      const room = roomStore.findRoomByCode(code);
      if (!room) throw new HttpError(404, &#39;Room not found&#39;);
      return sendJson(res, 200, room);
    }
    if (method === &#39;PUT&#39;) {
      return sendJson(res, 200, roomStore.replaceRoom(code, await readJsonBody(req)));
    }
    if (method === &#39;PATCH&#39;) {
      return sendJson(res, 200, roomStore.patchRoom(code, await readJsonBody(req)));
    }
    if (method === &#39;DELETE&#39;) {
      return sendJson(res, 200, { deleted: roomStore.deleteRoom(code) });
    }
    return sendJson(res, 405, { error: &#96;Method &#36;{method} not allowed&#96; });
  }

  if (method === &#39;GET&#39; &amp;&amp; pathname === &#39;/api/files&#39;) {
    const name = parsed.searchParams.get(&#39;name&#39;);
    if (!name) throw new HttpError(400, &#39;Query parameter &quot;name&quot; is required&#39;);
    const targetPath = path.resolve(PUBLIC_DIR, name);
    if (!targetPath.startsWith(PUBLIC_DIR + path.sep)) {
      throw new HttpError(403, &#39;Access denied: invalid file path&#39;);
    }
    let stat;
    try { stat = await fs.promises.stat(targetPath); } catch { throw new HttpError(404, &#39;File not found&#39;); }
    if (!stat.isFile()) throw new HttpError(404, &#39;File not found&#39;);

    const stream = fs.createReadStream(targetPath);
    stream.on(&#39;open&#39;, () =&gt; {
      res.writeHead(200, {
        &#39;Content-Type&#39;: &#39;text/plain; charset=utf-8&#39;,
        &#39;Content-Length&#39;: stat.size,
      });
      stream.pipe(res);
    });
    stream.on(&#39;error&#39;, () =&gt; {
      if (!res.headersSent) sendJson(res, 500, { error: &#39;Failed to read file&#39; });
      else res.destroy();
    });
    return;
  }

  return sendJson(res, 404, { error: &#39;Route not found&#39; });
}

const server = http.createServer((req, res) =&gt; {
  handleRequest(req, res).catch((err) =&gt; {
    if (res.headersSent) { res.end(); return; }
    if (err instanceof HttpError) {
      if (err.statusCode === 413) {
        res.once(&#39;finish&#39;, () =&gt; req.destroy());
        return sendJson(res, 413, { error: err.message }, { Connection: &#39;close&#39; });
      }
      return sendJson(res, err.statusCode, { error: err.message });
    }
    sendJson(res, 500, { error: &#39;Internal server error&#39; });
  });
});

async function start() {
  const count = await roomStore.loadRooms();
  const port = Number(process.env.PORT || 9999);
  server.listen(port, &#39;127.0.0.1&#39;, () =&gt; {
    console.log(&#96;LabFlow pure-HTTP server ready (&#36;{count} rooms loaded)&#96;);
  });
}
start().catch((err) =&gt; { console.error(&#39;Failed to start server:&#39;, err.message); process.exit(1); });</code></pre>

<div class="out">ALL PASSED: 10/10</div>
<p><strong>Why these decisions matter:</strong> (1) Calling <code>await roomStore.loadRooms()</code> <em>before</em> <code>server.listen()</code> guarantees zero requests ever see an empty uninitialized array. (2) Centralising <code>HttpError</code> handling in one <code>.catch()</code> guarantees malformed JSON, validation errors, and missing files always return clean JSON without leaking stack traces or crashing Node with unhandled rejections. (3) Rejecting oversized streams immediately inside <code>req.on(&#39;data&#39;)</code> with <code>Connection: &#39;close&#39;</code> + <code>req.destroy()</code> after <code>finish</code> stops chunked DoS streams early, and deferring <code>res.writeHead(200)</code> into <code>stream.on(&#39;open&#39;)</code> keeps <code>stream.on(&#39;error&#39;)</code> able to return JSON <code>500</code> cleanly.</p>
</details>

<h3>🚀 Extra challenge</h3>
<ul>
<li><strong>1. Persist writes back to <code>data/rooms.json</code> safely:</strong> After <code>POST</code>, <code>PUT</code>, <code>PATCH</code>, or <code>DELETE</code>, write the updated array to a temporary file (<code>rooms.json.tmp</code>) with <code>fs.promises.writeFile</code> and atomically swap it via <code>fs.promises.rename</code>. <em>Done when:</em> restarting <code>server.js</code> preserves a room created via <code>POST</code>, and concurrent writes do not corrupt the JSON file.</li>
<li><strong>2. Add request logging and ETag / <code>304 Not Modified</code> caching:</strong> Log <code>METHOD PATH STATUS</code> for every request using <code>res.on(&#39;finish&#39;, ...)</code>, and compute an <code>ETag</code> header on <code>GET /api/rooms</code> so clients sending a matching <code>If-None-Match</code> header receive <code>304 Not Modified</code> with an empty body (as taught in Slot 2.2!). <em>Done when:</em> a second <code>curl -H &#34;If-None-Match: ...&#34;</code> returns <code>304</code> until a mutation changes the list.</li>
<li><strong>3. Graceful shutdown on <code>SIGINT</code> / <code>SIGTERM</code>:</strong> Listen for <code>process.on(&#39;SIGTERM&#39;, ...)</code> and call <code>server.close()</code> so in-flight requests finish before the process exits. <em>Done when:</em> pressing <code>Ctrl+C</code> prints a clean shutdown message instead of abruptly dropping an active download stream.</li>
</ul>

<h3>🏢 At work and in interviews</h3>
<p>At a real company (such as an OJT backend team at FPT Software), you will write Express or NestJS rather than raw <code>node:http</code> — yet almost every production performance outage (a slow synchronous regex/JSON parse freezing the event loop) and every security audit finding (Path Traversal, missing payload limits) boils down to the exact Node fundamentals you just fixed by hand.</p>
<ul>
<li><strong>Q1: &#34;Node.js is single-threaded — how can it handle thousands of concurrent users, and what actually breaks it?&#34;</strong><br><em>Model answer:</em> &#34;JavaScript executes on one main thread, while slow I/O (network sockets, disk reads, DB queries) is offloaded to the OS and libuv&#39;s thread pool. The event loop picks up callbacks when I/O completes. What breaks it is CPU-heavy synchronous work or sync APIs like <code>fs.readFileSync</code> on the main thread, because nothing else can run until that call finishes — which freezes unrelated routes like <code>/api/health</code>.&#34;</li>
<li><strong>Q2: &#34;Why does <code>Promise.resolve().then(...)</code> run before <code>setTimeout(..., 0)</code>?&#34;</strong><br><em>Model answer:</em> &#34;Resolved promises enqueue callbacks onto the microtask queue, which Node drains completely right after the current call stack finishes and before advancing to the next event loop phase such as timers (<code>setTimeout</code>).&#34;</li>
<li><strong>Q3: &#34;What is the practical difference between <code>PUT</code> and <code>PATCH</code>, and which HTTP methods are idempotent?&#34;</strong><br><em>Model answer:</em> &#34;<code>PUT</code> replaces the entire target resource with the payload sent (omitted optional fields reset), while <code>PATCH</code> modifies only the specified fields. <code>GET</code>, <code>PUT</code>, and <code>DELETE</code> are idempotent — repeating the same request leaves the server in the same end state — whereas <code>POST</code> is not idempotent because repeating it creates duplicate records (or returns <code>409</code> when constrained).&#34;</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Event Loop</span><span class="v">The libuv loop that polls completed I/O and runs queued callbacks whenever the single JS call stack is empty.</span></div>
<div class="kv"><span class="k">Microtask Queue</span><span class="v">High-priority queue for <code>Promise.then</code> / <code>await</code> continuations, drained completely before the next event loop phase (like timers).</span></div>
<div class="kv"><span class="k">Non-blocking I/O</span><span class="v">Starting a disk or network read without pausing the main thread, handling the result later via callback or Promise.</span></div>
<div class="kv"><span class="k">CommonJS (CJS)</span><span class="v">Node&#39;s classic module system using <code>require()</code> and <code>module.exports</code> (default in FPTU SDN302 PE templates).</span></div>
<div class="kv"><span class="k">Idempotent</span><span class="v">Property of <code>GET</code>, <code>PUT</code>, and <code>DELETE</code>: running the exact same request multiple times yields the same server state as running it once.</span></div>
<div class="kv"><span class="k">Stream</span><span class="v">Processing data piece by piece (chunks) — used for reading HTTP request bodies and piping files without loading everything into RAM.</span></div>
<div class="kv"><span class="k">Path Traversal</span><span class="v">Security attack using <code>../</code> sequences in user input to escape the intended public folder and read private server files.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Node.js runs your JS on one thread backed by libuv&#39;s event loop: synchronous CPU loops or <code>fs.readFileSync</code> inside request handlers freeze every other user.</li>
<li>Microtasks (<code>Promise.then</code>) always drain before <code>setTimeout(..., 0)</code>, and inside an I/O callback <code>setImmediate</code> runs before <code>setTimeout(..., 0)</code>.</li>
<li>Organising pure Node code into CommonJS modules (<code>lib/httpHelpers.js</code>, <code>lib/roomStore.js</code>) keeps routes readable and prepares you for MVC in Chapter 4.</li>
<li>A safe pure-Node HTTP server parses URLs via <code>new URL()</code>, checks static routes before dynamic patterns, wraps async handlers in <code>.catch()</code> so every branch ends with <code>res.end()</code>, aborts oversized JSON streams early (<code>400</code>/<code>413</code>), and guards file downloads with <code>path.resolve</code> + <code>path.sep</code> + streaming inside <code>open</code>.</li>
<li>Now that you have felt the boilerplate of raw <code>node:http</code>, you are ready to see how <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-1-express-routing">Chapter 2 — Express routing</a> and <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-2-middleware">middleware</a> simplify every piece cleanly.</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/http.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Docs — HTTP module</span><span class="lc-sub">Authoritative reference for http.createServer, IncomingMessage streams, status codes, and res.end().</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/fs.html" target="_blank" rel="noopener">
  <span class="lc-ico">📂</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Docs — File System (fs &amp; fs.promises)</span><span class="lc-sub">Official guide to non-blocking fs.promises, fs.createReadStream, and why sync methods hurt servers.</span></span>
</a>
<a class="link-card" href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Node.js (Courses) — Blocking the Event Loop, Measured</span><span class="lc-sub">Go deeper with real latency benchmarks showing how one blocking handler degrades p99 across an API.</span></span>
</a>
<a class="link-card" href="/courses/api-design/learn?lessonSlug=api-1-2-phuong-thuc">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">API &amp; System Design (Courses) — HTTP Methods, Safe &amp; Idempotent</span><span class="lc-sub">Deep comparison of GET, POST, PUT, PATCH, and DELETE contracts for production APIs and interviews.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Lab thực hành 1 · Nền tảng Node.js &amp; HTTP Server thuần</span>
<h2>Xây API LabFlow bằng Node.js thuần: Event Loop, Module CommonJS và Giải cứu 3 lỗi thực chiến</h2>
<p class="lead">Trước khi Express tự động hoá định tuyến và đọc JSON ở Chương 2, bạn cần tự tay cảm nhận Node.js thật sự làm gì bên dưới. Trong bài lab này, bạn dựng Sprint 0 cho API đặt phòng <strong>LabFlow</strong> chỉ bằng các module lõi có sẵn của Node.js (<code>node:http</code>, <code>node:fs</code>, <code>node:path</code> — không cài bất kỳ gói npm ngoài nào), chạy thí nghiệm Event Loop thật, và giải cứu 3 lỗi của đồng đội làm treo server lẫn lộ tệp hệ thống.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nhóm SWP391 của bạn đang khởi động Sprint 0 cho <strong>LabFlow</strong> — hệ thống tra cứu, đặt phòng lab và mượn thiết bị trong trường (chính là dự án bạn sẽ nâng cấp lên Express ở Chương 2 và chuyển sang MongoDB ở Chương 3). Trước khi đưa framework vào, tech lead (trưởng nhóm kỹ thuật) muốn có ngay một HTTP server thuần Node.js để bạn làm front-end có endpoint JSON thật gọi thử ngay chiều nay. Một thành viên trong nhóm vừa đẩy bản nháp lên nhánh <code>dev</code> và QA (kiểm thử viên) lập tức mở ticket báo <strong>3 lỗi nghiêm trọng</strong>:</p>
<ul>
<li><strong>Lỗi 1 (Đóng băng event loop — vòng lặp sự kiện):</strong> Gọi <code>GET /api/rooms/report</code> chạy một vòng lặp nặng CPU đồng bộ kèm <code>fs.readFileSync</code> ngay trên luồng chính, khiến ngay cả route nhẹ như <code>GET /api/health</code> cũng bị kẹt cứng trên 150 ms.</li>
<li><strong>Lỗi 2 (Request treo vĩnh viễn &amp; trả 500 khi JSON hỏng):</strong> Một route xử lý xong nhưng quên gọi <code>res.end()</code> làm client (phía gọi) chờ mãi tới lúc timeout (hết giờ); trong khi gửi chuỗi JSON sai cú pháp như <code>{bad json</code> tới <code>POST /api/rooms</code> lại trả <code>500 Internal Server Error</code> thay vì <code>400 Bad Request</code>.</li>
<li><strong>Lỗi 3 (Lỗ hổng Path Traversal — vượt thư mục trái phép &amp; đọc tệp ngốn RAM):</strong> Route <code>GET /api/files?name=...</code> nối thẳng chuỗi người dùng nhập vào thư mục <code>./public/</code> bằng <code>readFileSync</code>, khiến kẻ xấu chỉ cần gửi <code>?name=../package.json</code> là đọc trộm được tệp cấu hình bên ngoài thư mục công khai.</li>
</ul>
<p><strong>Thời lượng dự kiến:</strong> 60–80 phút (nhịp luyện tay vừa khít với khung 85 phút của Practical Exam SDN302). Bài lab này tổng hợp toàn bộ 6 bài của Chương 1:
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-1-1-back-end">Slot 1.1 — Back-end development là gì?</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-1-2-nodejs">Slot 1.2 — NodeJS</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-2-1-api">Slot 2.1 — Dùng API</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-2-2-node-http">Slot 2.2 — Node &amp; HTTP</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-1-node-event-loop">Chuyên sâu 1.1 — Node.js, event loop &amp; module</a>, và
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-2-http-server">Chuyên sâu 1.2 — API, HTTP &amp; server Node đầu tiên</a>.
Sang <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-1-express-routing">Chương 2</a>, Express sẽ thay thế loạt <code>if (req.url === ...)</code> thủ công và việc tự gom body bằng <code>Router</code> cùng <code>express.json()</code>; và sang <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-1-mongodb-crud">Chương 3</a>, MongoDB sẽ thay thế mảng dữ liệu tạm trong RAM của bài lab này.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường cho Chương 1:</strong> Hãy tưởng tượng <strong>event loop (vòng lặp sự kiện)</strong> của Node giống như <em>một nhân viên chạy bàn duy nhất phục vụ 20 bàn</em> — họ ghi món xong chuyển phiếu vào bếp (giao tác vụ đọc đĩa/mạng — I/O — cho hệ điều hành và libuv) rồi quay ra phục vụ bàn tiếp theo ngay. Nếu nhân viên đó tự chạy vào bếp đứng băm thịt 5 phút (vòng lặp nặng CPU đồng bộ hoặc <code>readFileSync</code>), cả 19 bàn còn lại chỉ biết ngồi nhìn! <strong>CommonJS module (mô-đun CommonJS)</strong> giống như chia quán thành từng quầy chuyên trách có cửa giao đồ rõ ràng (<code>module.exports</code>) để quầy khác gọi sang (<code>require()</code>). Còn <strong>stream (luồng dữ liệu)</strong> giống như nối vòi bơm nước chảy từng gáo (<code>chunk</code> — mẩu dữ liệu) thay vì cố nhấc cả bể nước đổ vào xô RAM một lúc.</p></div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Client (node fetch / curl / verify.mjs)</span><span class="lz-v">Gửi request HTTP không giữ trạng thái (stateless: <code>GET</code>, <code>POST</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code>) tới <code>http://127.0.0.1:9999/api/*</code> rồi kiểm mã trạng thái và thân JSON.</span></div>
<div class="lz-layer"><span class="lz-k">HTTP Server thuần (server.js)</span><span class="lz-v"><code>http.createServer</code> bọc <code>handleRequest(req, res).catch(...)</code>, tách đường dẫn bằng <code>new URL()</code>, đặt route tĩnh trước route động <code>:code</code>, và bảo đảm mọi nhánh đều gọi <code>res.end()</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Module CommonJS (lib/)</span><span class="lz-v"><code>lib/httpHelpers.js</code> gom từng mẩu stream JSON có trần 16 KB chống DoS và định dạng response; <code>lib/roomStore.js</code> kiểm dữ liệu vào và quản lý mảng phòng nạp từ đĩa.</span></div>
<div class="lz-layer"><span class="lz-k">Tệp cục bộ (data/ &amp; public/)</span><span class="lz-v"><code>data/rooms.json</code> đọc bất đồng bộ qua <code>fs.promises.readFile</code>; <code>public/lab-rules.txt</code> kiểm đường dẫn bằng <code>path.resolve</code> rồi bơm qua <code>fs.createReadStream</code> trong sự kiện <code>stream.on(&#39;open&#39;)</code>.</span></div>
</div>

<div class="note-ct"><p><strong>Liên hệ thực tế (cuongthai.com):</strong> Trên <strong>cuongthai.com</strong>, Cloudflare đứng trước nginx và Express sẽ tự cắt bất kỳ request HTTP nào treo quá ~100–125 giây (báo lỗi <code>524</code>) — quên <code>res.end()</code> hoặc làm tắc event loop có thể biến một route chậm thành sự cố sập toàn trang. Ngoài ra, sau sự cố ngày <strong>02/07/2026</strong> khi bản build cũ thiếu route <code>/api/v1/gifs</code> và trả <code>404</code> trên production, cuongthai.com đã thêm bước <strong>smoke-test (kiểm thử khói tự động)</strong> sau mỗi lần deploy — đó chính là thói quen bạn tự xây ở Nhiệm vụ 6 với <code>verify.mjs</code>.</p></div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Hoàn thành bài lab bằng tay, bạn sẽ tự làm được:</p>
<ul>
<li>Dự đoán và chứng minh bằng code chạy thật thứ tự thực thi của Node.js giữa mã đồng bộ, hàng đợi microtask (<code>Promise.then</code>), timer (<code>setTimeout</code>) và pha check (<code>setImmediate</code>), đồng thời bắt lỗi Promise bị reject (từ chối) an toàn bằng <code>async/await</code> + <code>try/catch</code>.</li>
<li>Tổ chức dự án CommonJS gọn gàng (<code>package.json</code>, <code>npm scripts</code>, <code>require</code> / <code>module.exports</code>) thay vì dồn toàn bộ mã vào một tệp duy nhất.</li>
<li>Chẩn đoán và sửa triệt để các sự cố server Node ngoài đời thật: chặn event loop, quên <code>res.end()</code>, không kiểm JSON đầu vào, tấn công DoS (từ chối dịch vụ) bằng payload khổng lồ, và lỗ hổng Path Traversal (<code>../</code>) làm lộ tệp.</li>
<li>Xây trọn vẹn một RESTful HTTP server thuần Node hỗ trợ <code>GET</code> (có bộ lọc query), <code>POST</code> (<code>201</code> / <code>400</code> / <code>409</code>), <code>PUT</code> (thay toàn bộ), <code>PATCH</code> (sửa một phần), <code>DELETE</code>, và tải tệp bằng stream.</li>
<li>Chạy bộ smoke-test tự động 10 ca kiểm (<code>verify.mjs</code>) trên cổng mặc định của lab là <code>9999</code> (đọc linh hoạt qua <code>process.env.PORT || 9999</code>).</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt của cả lab:</strong></p><ul><li><code>npm run lab:loop</code> in đủ 9 dòng đúng thứ tự, chứng minh ưu tiên microtask, <code>setImmediate</code> sau I/O và bắt lỗi <code>ENOENT</code> (<em>Error NO ENTry</em> — mã lỗi hệ điều hành báo không tìm thấy tệp hoặc thư mục) sạch sẽ.</li><li>Bạn tự tái hiện đủ cả 3 lỗi trên server khởi đầu bằng <code>diagnose.mjs</code> trước khi bắt tay vào sửa.</li><li><code>npm run verify</code> vượt qua <strong>10/10 ca kiểm</strong> trên <code>server.js</code> hoàn chỉnh ở cổng <code>9999</code> mà không cài thêm bất kỳ gói npm nào.</li><li>Dự án khởi chạy sạch bằng <code>PORT=9999 npm start</code> và nắm rõ kỷ luật vệ sinh thư mục giữa đẩy Git và nén bài nộp PE.</li></ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu:</strong> Node.js 22 LTS trở lên (máy soạn chạy macOS arm64, Node.js <code>v26.8.1</code> — máy bạn sẽ khác nhẹ về số mili-giây đo đạc, nên mọi tiêu chí &#34;Đạt khi&#34; chỉ dựa trên hành vi ổn định chứ không bám con số mili-giây cứng), kèm terminal (tuỳ chọn thêm <code>curl</code> hoặc Postman). <strong>Không cần cài gói npm ngoài</strong> ở Chương 1 — toàn bộ chạy bằng module lõi <code>node:http</code>, <code>node:fs</code>, <code>node:path</code> và hàm <code>fetch</code> tích hợp sẵn. <em>Ghi chú về cổng:</em> bài lab dùng cổng mặc định <code>process.env.PORT || 9999</code> (bạn có thể đổi sang <code>PORT=3000</code> nếu muốn; khi thi Practical Exam SDN302, luôn đọc <code>process.env.PORT</code> theo tệp <code>.env</code> đề yêu cầu).</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Kiểm tra phiên bản Node.js (cần 22+ LTS)</span>
node -v

<span class="tok-comment"># 2. Tạo cấu trúc thư mục dự án</span>
mkdir -p labflow-lab1/data labflow-lab1/public labflow-lab1/lib
cd labflow-lab1</code></pre>

<p>Dự án khởi đầu gồm đúng <strong>8 tệp</strong> theo cây thư mục sau (hãy tự tạo đủ cả 8 tệp bên dưới trong <code>labflow-lab1/</code>):</p>
<pre><code class="language-text">labflow-lab1/
├── package.json        # "type": "commonjs" + các lệnh scripts (start, lab:loop, verify)
├── event-loop-lab.js   # TODO (Nhiệm vụ 1): thí nghiệm Event Loop &amp; async/await
├── server.js           # Server khởi đầu chứa 3 LỖI CỐ Ý + các route TODO
├── verify.mjs          # Script smoke-test tự động 10 ca cho Nhiệm vụ 6
├── data/
│   └── rooms.json      # 3 phòng LabFlow mẫu (AL-301, BE-204, DE-102)
├── public/
│   └── lab-rules.txt   # Tệp nội quy công khai dùng để stream tải xuống
└── lib/
    ├── httpHelpers.js  # TODO (Nhiệm vụ 2 &amp; 5): sendJson + readJsonBody (cơ bản -&gt; trần 16 KB)
    └── roomStore.js    # TODO (Nhiệm vụ 2, 4 &amp; 5): CRUD mảng RAM + báo cáo đọc đĩa async</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) ngay bên trong thư mục <code>labflow-lab1/</code> vừa tạo ở trên. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu sdn302-lab-1 (10 tệp khởi đầu)
# Chạy bên trong thư mục labflow-lab1/ vừa tạo ở trên
mkdir -p data lib public

cat &gt; chay-loi.mjs &lt;&lt;'EOF'
// Spawns khoi-dau/server.js on port 19851 and runs diagnose.mjs -&gt; loi-thuc-te.txt
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 19851;
const BASE = &#96;http://127.0.0.1:&#36;{PORT}&#96;;

const hardTimer = setTimeout(() =&gt; {
  console.error('TIMEOUT: chay-loi.mjs exceeded 15s');
  process.exit(1);
}, 15000);
hardTimer.unref();

async function waitReady() {
  for (let i = 0; i &lt; 40; i++) {
    try {
      const r = await fetch(&#96;&#36;{BASE}/api/health&#96;);
      if (r.ok) return;
    } catch {}
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  throw new Error('Starter server did not start in time');
}

const child = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
  env: { ...process.env, PORT: String(PORT) },
  stdio: ['ignore', 'pipe', 'pipe'],
});

try {
  await waitReady();
  const out = execFileSync(process.execPath, [path.join(__dirname, 'diagnose.mjs')], {
    env: { ...process.env, BASE_URL: BASE },
    encoding: 'utf8',
  });
  fs.writeFileSync(path.join(__dirname, 'loi-thuc-te.txt'), out, 'utf8');
  process.stdout.write(out);
} finally {
  child.kill('SIGTERM');
  await new Promise((r) =&gt; child.once('exit', r));
  clearTimeout(hardTimer);
}
EOF

cat &gt; data/rooms.json &lt;&lt;'EOF'
[
  {
    "code": "AL-301",
    "name": "AI &amp; Embedded Lab",
    "building": "Alpha",
    "seats": 36,
    "equipment": ["Projector", "AC", "Oscilloscope"],
    "status": "AVAILABLE"
  },
  {
    "code": "BE-204",
    "name": "Web Backend Studio",
    "building": "Beta",
    "seats": 40,
    "equipment": ["Projector", "Whiteboard"],
    "status": "AVAILABLE"
  },
  {
    "code": "DE-102",
    "name": "AI Vision Lab",
    "building": "Delta",
    "seats": 24,
    "equipment": ["GPU Workstation", "Camera Kit"],
    "status": "MAINTENANCE"
  }
]
EOF

cat &gt; diagnose.mjs &lt;&lt;'EOF'
// Task 3: Reproduce all 3 intentional bugs on the starter server
// Run Terminal 1: npm start | Terminal 2: node diagnose.mjs
const BASE = process.env.BASE_URL || 'http://127.0.0.1:9999';

async function run() {
  // BUG 1: Launch blocking /api/rooms/report and a concurrent /api/health
  const reportPromise = fetch(&#96;&#36;{BASE}/api/rooms/report&#96;).then((r) =&gt; r.json());
  await new Promise((r) =&gt; setTimeout(r, 20));
  const t0 = performance.now();
  const healthRes = await fetch(&#96;&#36;{BASE}/api/health&#96;);
  const healthMs = performance.now() - t0;
  const reportBody = await reportPromise;
  const blocked = healthMs &gt;= 150;
  console.log(
    &#96;[BUG 1] GET /api/health during sync /api/rooms/report -&gt; status=&#36;{healthRes.status}, blocked=&#36;{blocked} (health waited &gt;= 150ms), report=&#36;{JSON.stringify(reportBody)}&#96;
  );

  // BUG 2a: Forgotten res.end() hangs until client aborts after 500ms
  const ac = new AbortController();
  const abortTimer = setTimeout(() =&gt; ac.abort(), 500);
  try {
    const hangRes = await fetch(&#96;&#36;{BASE}/api/hang-demo&#96;, { signal: ac.signal });
    await hangRes.text();
    console.log('[BUG 2a] Unexpectedly finished');
  } catch (err) {
    console.log(
      &#96;[BUG 2a] GET /api/hang-demo -&gt; client aborted after 500ms (&#36;{err.name}: server never called res.end())&#96;
    );
  } finally {
    clearTimeout(abortTimer);
  }

  // BUG 2b: Malformed JSON returns 500 instead of 400
  const badJsonRes = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{bad json',
  });
  const badJsonBody = await badJsonRes.json();
  console.log(
    &#96;[BUG 2b] POST /api/rooms (malformed JSON) -&gt; status=&#36;{badJsonRes.status}, hasError=&#36;{Boolean(badJsonBody.error)}&#96;
  );

  // BUG 3: Path Traversal reads ../package.json outside public/
  const travRes = await fetch(&#96;&#36;{BASE}/api/files?name=../package.json&#96;);
  const leakedPkg = JSON.parse(await travRes.text());
  console.log(
    &#96;[BUG 3] GET /api/files?name=../package.json -&gt; status=&#36;{travRes.status}, leakedPackageName=&#36;{leakedPkg.name}&#96;
  );
}

run().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; event-loop-lab.js &lt;&lt;'EOF'
// Task 1 starter: Event Loop phases, microtasks, and async/await error handling
const fs = require('node:fs');
const path = require('node:path');

const roomsFile = path.join(__dirname, 'data', 'rooms.json');
const missingFile = path.join(__dirname, 'data', 'does-not-exist.json');

// TODO (Task 1a): Return a new Promise that logs sync start/end, a Promise.then microtask,
// and a setTimeout(..., 0) timer (call resolve() inside the setTimeout callback).
function partA_MicrotaskVsTimer() {
  return new Promise((resolve) =&gt; {
    console.log('[A] 1. sync start');
    // TODO: schedule setTimeout(..., 0) and Promise.resolve().then(...)
    console.log('[A] 2. sync end');
    resolve();
  });
}

// TODO (Task 1b): Return a new Promise wrapping fs.readFile(roomsFile, 'utf8', cb).
// Inside the callback, schedule both setTimeout(..., 0) and setImmediate(...),
// and call resolve() only after BOTH callbacks finish.
function partB_PollThenCheckBeforeTimers() {
  return new Promise((resolve, reject) =&gt; {
    // TODO: implement fs.readFile callback with setTimeout + setImmediate
    resolve();
  });
}

// TODO (Task 1c): Use async/await with fs.promises.readFile(roomsFile) and
// catch ENOENT when reading missingFile inside try/catch.
async function partC_AsyncAwaitAndRejection() {
  // TODO: read roomsFile, then read missingFile inside try/catch
}

async function main() {
  await partA_MicrotaskVsTimer();
  await partB_PollThenCheckBeforeTimers();
  await partC_AsyncAwaitAndRejection();
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; lib/httpHelpers.js &lt;&lt;'EOF'
// Task 2 &amp; Task 5 starter: HTTP response &amp; JSON body helpers (CommonJS)
class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  // TODO (Task 2): Stringify payload, set Content-Type + Content-Length + extraHeaders,
  // and always terminate the response with res.end(body).
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 16 * 1024) {
  // TODO (Task 2): Collect chunks from req stream, return {} if empty,
  // ensure parsed JSON is a plain object, and reject invalid JSON with HttpError(400, ...).
  // TODO (Task 5): Enforce maxBytes cap immediately (Content-Length + chunk byte count)
  // and reject with HttpError(413, 'Payload too large (max 16 KB)').
  return new Promise((resolve, reject) =&gt; {
    reject(new HttpError(500, 'readJsonBody not implemented yet'));
  });
}

module.exports = { HttpError, sendJson, readJsonBody };
EOF

cat &gt; lib/roomStore.js &lt;&lt;'EOF'
// Task 2, Task 4 &amp; Task 5 starter: In-memory room store seeded from data/rooms.json
const fs = require('node:fs');
const path = require('node:path');
const { HttpError } = require('./httpHelpers');

const DATA_FILE = path.join(__dirname, '..', 'data', 'rooms.json');
let rooms = [];

async function loadRooms() {
  // TODO (Task 2): Read DATA_FILE with fs.promises.readFile (non-blocking), parse JSON into rooms,
  // and return rooms.length.
  return 0;
}

function listRooms({ building, minSeats } = {}) {
  // TODO (Task 4): Filter rooms by building (case-insensitive) and minSeats, sorted by code.
  return rooms;
}

function findRoomByCode(code) {
  return rooms.find((r) =&gt; r.code.toUpperCase() === String(code).trim().toUpperCase()) || null;
}

// TODO (Task 4): Implement createRoom, replaceRoom (PUT), patchRoom (PATCH), deleteRoom
// TODO (Task 5): Implement async buildDiskReport() using fs.promises.readFile

module.exports = {
  loadRooms,
  listRooms,
  findRoomByCode,
};
EOF

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "labflow-lab1-starter",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "start": "node server.js",
    "lab:loop": "node event-loop-lab.js",
    "verify": "node verify.mjs"
  }
}
EOF

cat &gt; public/lab-rules.txt &lt;&lt;'EOF'
LABFLOW CAMPUS LAB RULES
1. Book a room before entering and check in on time.
2. Do not unplug Oscilloscopes or GPU Workstations without permission.
3. Turn off AC and projector before leaving.
EOF

cat &gt; server.js &lt;&lt;'EOF'
// LabFlow Lab 1 starter server — contains 3 INTENTIONAL BUGS for Task 3 diagnosis
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, 'data', 'rooms.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

// BUG 1 helper: synchronous CPU loop blocks the single-threaded event loop!
function blockCpuSync(ms) {
  const end = Date.now() + ms;
  while (Date.now() &lt; end) {
    // busy-wait freezes every other incoming HTTP request
  }
}

const server = http.createServer((req, res) =&gt; {
  const parsed = new URL(req.url, 'http://localhost');
  const pathname = parsed.pathname;

  if (req.method === 'GET' &amp;&amp; pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ status: 'ok', runtime: 'node', mode: 'pure-http' }));
    return;
  }

  // BUG 1: synchronous readFileSync + CPU busy-loop freezes /api/health
  if (req.method === 'GET' &amp;&amp; pathname === '/api/rooms/report') {
    blockCpuSync(220);
    const rooms = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    const totalSeats = rooms.reduce((sum, r) =&gt; sum + r.seats, 0);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ totalRooms: rooms.length, totalSeats }));
    return;
  }

  // BUG 2a: handler forgets to call res.end() -&gt; client hangs until timeout
  if (req.method === 'GET' &amp;&amp; pathname === '/api/hang-demo') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.write(JSON.stringify({ note: 'forgot res.end()' }));
    return;
  }

  // BUG 2b: JSON.parse without validation/400 handling turns malformed JSON into 500
  if (req.method === 'POST' &amp;&amp; pathname === '/api/rooms') {
    let raw = '';
    req.on('data', (chunk) =&gt; {
      raw += chunk;
    });
    req.on('end', () =&gt; {
      try {
        const body = JSON.parse(raw);
        res.writeHead(201, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ received: body }));
      } catch (err) {
        // Bad practice: leaking 500 + raw SyntaxError instead of 400 Bad Request
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // BUG 3: Path Traversal + readFileSync loads entire file into RAM
  if (req.method === 'GET' &amp;&amp; pathname === '/api/files') {
    const name = parsed.searchParams.get('name') || '';
    const unsafePath = path.join(PUBLIC_DIR, name);
    try {
      const content = fs.readFileSync(unsafePath, 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(content);
    } catch {
      res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'File not found' }));
    }
    return;
  }

  // TODO (Task 4): Refactor into async handleRequest(req, res) wrapped with .catch(...),
  // remove /api/hang-demo, replace the buggy POST /api/rooms above, and add full CRUD on
  // /api/rooms and /api/rooms/:code.

  res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ error: 'Route not found' }));
});

const port = Number(process.env.PORT || 9999);
server.listen(port, '127.0.0.1', () =&gt; {
  console.log('LabFlow starter server listening on configured PORT');
});
EOF

cat &gt; verify.mjs &lt;&lt;'EOF'
// Task 6: Automated 10-check smoke-test for LabFlow Lab 1 pure-HTTP server
// Usage on your machine: node verify.mjs (defaults to http://127.0.0.1:9999)
const BASE = process.env.BASE_URL || 'http://127.0.0.1:9999';

let passed = 0;
const total = 10;

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function check(id, label, fn) {
  await fn();
  passed += 1;
  console.log(&#96;[PASS &#36;{id}/&#36;{total}] &#36;{label}&#96;);
}

async function run() {
  await check(1, 'GET /api/health returns 200 JSON', async () =&gt; {
    const r = await fetch(&#96;&#36;{BASE}/api/health&#96;);
    const b = await r.json();
    assert(r.status === 200, &#96;expected 200, got &#36;{r.status}&#96;);
    assert(b.status === 'ok' &amp;&amp; b.mode === 'pure-http', 'unexpected health payload');
  });

  await check(2, 'GET /api/rooms?building=Alpha&amp;minSeats=30 filters cleanly', async () =&gt; {
    const r = await fetch(&#96;&#36;{BASE}/api/rooms?building=Alpha&amp;minSeats=30&#96;);
    const b = await r.json();
    assert(r.status === 200 &amp;&amp; b.total === 1 &amp;&amp; b.items[0].code === 'AL-301', 'filter failed');
  });

  await check(3, 'GET /api/rooms/:code returns 200 for AL-301 and 404 for NO-999', async () =&gt; {
    const ok = await fetch(&#96;&#36;{BASE}/api/rooms/AL-301&#96;);
    const okBody = await ok.json();
    assert(ok.status === 200 &amp;&amp; okBody.seats === 36, 'AL-301 lookup failed');
    const miss = await fetch(&#96;&#36;{BASE}/api/rooms/NO-999&#96;);
    assert(miss.status === 404, &#96;expected 404, got &#36;{miss.status}&#96;);
  });

  await check(4, 'POST /api/rooms creates GA-105 (201) and rejects duplicate AL-301 (409)', async () =&gt; {
    const created = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: 'GA-105',
        name: 'IoT Prototyping Lab',
        building: 'Delta',
        seats: 28,
        equipment: ['Soldering Kit'],
      }),
    });
    const cb = await created.json();
    assert(created.status === 201 &amp;&amp; cb.code === 'GA-105', 'POST create failed');

    const dup = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'AL-301', name: 'Dup', building: 'Alpha', seats: 10 }),
    });
    assert(dup.status === 409, &#96;expected 409, got &#36;{dup.status}&#96;);
  });

  await check(5, 'POST /api/rooms rejects malformed JSON (400) and seats=-2 (400)', async () =&gt; {
    const badJson = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{bad json',
    });
    assert(badJson.status === 400, &#96;expected 400 for bad JSON, got &#36;{badJson.status}&#96;);

    const badSeats = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'XX-01', name: 'Bad', building: 'Beta', seats: -2 }),
    });
    assert(badSeats.status === 400, &#96;expected 400 for negative seats, got &#36;{badSeats.status}&#96;);
  });

  await check(6, 'PUT replaces whole resource vs PATCH updates only seats', async () =&gt; {
    const putRes = await fetch(&#96;&#36;{BASE}/api/rooms/GA-105&#96;, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'IoT Lab v2', building: 'Beta', seats: 32 }),
    });
    const putBody = await putRes.json();
    assert(
      putRes.status === 200 &amp;&amp; putBody.building === 'Beta' &amp;&amp; putBody.equipment.length === 0,
      'PUT full replace semantics failed'
    );

    const patchRes = await fetch(&#96;&#36;{BASE}/api/rooms/GA-105&#96;, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seats: 44 }),
    });
    const patchBody = await patchRes.json();
    assert(
      patchRes.status === 200 &amp;&amp; patchBody.name === 'IoT Lab v2' &amp;&amp; patchBody.seats === 44,
      'PATCH partial update failed'
    );
  });

  await check(7, 'DELETE /api/rooms/GA-105 returns 200 then 404 on repeat call', async () =&gt; {
    const d1 = await fetch(&#96;&#36;{BASE}/api/rooms/GA-105&#96;, { method: 'DELETE' });
    const b1 = await d1.json();
    assert(d1.status === 200 &amp;&amp; b1.deleted === 'GA-105', 'first DELETE failed');
    const d2 = await fetch(&#96;&#36;{BASE}/api/rooms/GA-105&#96;, { method: 'DELETE' });
    assert(d2.status === 404, &#96;expected 404 on second DELETE, got &#36;{d2.status}&#96;);
  });

  await check(8, 'Non-blocking /api/rooms/report does not freeze concurrent /api/health', async () =&gt; {
    const repPromise = fetch(&#96;&#36;{BASE}/api/rooms/report&#96;).then((r) =&gt; r.json());
    const t0 = performance.now();
    const hRes = await fetch(&#96;&#36;{BASE}/api/health&#96;);
    const elapsed = performance.now() - t0;
    const rep = await repPromise;
    assert(hRes.status === 200 &amp;&amp; elapsed &lt; 50, &#96;health was slow: &#36;{elapsed}ms&#96;);
    assert(rep.totalRooms === 3 &amp;&amp; rep.totalSeats === 100, 'report totals mismatch');
  });

  await check(9, 'GET /api/files streams lab-rules.txt (200) and blocks ../package.json (403)', async () =&gt; {
    const okFile = await fetch(&#96;&#36;{BASE}/api/files?name=lab-rules.txt&#96;);
    const text = await okFile.text();
    assert(okFile.status === 200 &amp;&amp; text.includes('LABFLOW CAMPUS LAB RULES'), 'valid file stream failed');

    const blocked = await fetch(&#96;&#36;{BASE}/api/files?name=../package.json&#96;);
    assert(blocked.status === 403, &#96;expected 403 for path traversal, got &#36;{blocked.status}&#96;);
  });

  await check(10, 'Oversized POST body (&gt; 16 KB) returns 413 Payload Too Large', async () =&gt; {
    const huge = JSON.stringify({ code: 'BIG-1', name: 'A'.repeat(20 * 1024), building: 'Alpha', seats: 10 });
    const r = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: huge,
    });
    assert(r.status === 413, &#96;expected 413, got &#36;{r.status}&#96;);
  });

  console.log(&#96;ALL PASSED: &#36;{passed}/&#36;{total}&#96;);
}

run().catch((err) =&gt; {
  console.error(&#96;FAILED: &#36;{err.message}&#96;);
  process.exit(1);
});
EOF</code></pre>



<p><strong>1. Lưu thành <code>package.json</code></strong> (JSON hợp lệ — không có dòng chú thích <code>//</code>):</p>
<pre><code class="language-json">{
  &quot;name&quot;: &quot;labflow-lab1-starter&quot;,
  &quot;version&quot;: &quot;1.0.0&quot;,
  &quot;type&quot;: &quot;commonjs&quot;,
  &quot;scripts&quot;: {
    &quot;start&quot;: &quot;node server.js&quot;,
    &quot;lab:loop&quot;: &quot;node event-loop-lab.js&quot;,
    &quot;verify&quot;: &quot;node verify.mjs&quot;
  }
}</code></pre>

<p><strong>2. Lưu thành <code>data/rooms.json</code></strong> (JSON hợp lệ chứa 3 phòng mẫu):</p>
<pre><code class="language-json">[
  { &quot;code&quot;: &quot;AL-301&quot;, &quot;name&quot;: &quot;AI &amp; Embedded Lab&quot;, &quot;building&quot;: &quot;Alpha&quot;, &quot;seats&quot;: 36, &quot;equipment&quot;: [&quot;Projector&quot;, &quot;AC&quot;, &quot;Oscilloscope&quot;], &quot;status&quot;: &quot;AVAILABLE&quot; },
  { &quot;code&quot;: &quot;BE-204&quot;, &quot;name&quot;: &quot;Web Backend Studio&quot;, &quot;building&quot;: &quot;Beta&quot;, &quot;seats&quot;: 40, &quot;equipment&quot;: [&quot;Projector&quot;, &quot;Whiteboard&quot;], &quot;status&quot;: &quot;AVAILABLE&quot; },
  { &quot;code&quot;: &quot;DE-102&quot;, &quot;name&quot;: &quot;AI Vision Lab&quot;, &quot;building&quot;: &quot;Delta&quot;, &quot;seats&quot;: 24, &quot;equipment&quot;: [&quot;GPU Workstation&quot;, &quot;Camera Kit&quot;], &quot;status&quot;: &quot;MAINTENANCE&quot; }
]</code></pre>

<p><strong>3. Lưu thành <code>public/lab-rules.txt</code></strong> (tệp nội quy công khai cho Nhiệm vụ 5):</p>
<pre><code class="language-text">LABFLOW CAMPUS LAB RULES
1. Book a room before entering and check in on time.
2. Do not unplug Oscilloscopes or GPU Workstations without permission.
3. Turn off AC and projector before leaving.</code></pre>

<p><strong>4. Lưu thành <code>event-loop-lab.js</code></strong> (mã khởi đầu có <code>TODO</code> cho Nhiệm vụ 1):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Khởi đầu Nhiệm vụ 1: Các pha Event Loop, microtask và bắt lỗi async/await</span>
const fs = require(&#39;node:fs&#39;);
const path = require(&#39;node:path&#39;);

const roomsFile = path.join(__dirname, &#39;data&#39;, &#39;rooms.json&#39;);
const missingFile = path.join(__dirname, &#39;data&#39;, &#39;does-not-exist.json&#39;);

<span class="tok-comment">// TODO (Nhiệm vụ 1a): Trả về new Promise in log đồng bộ, microtask Promise.then</span>
<span class="tok-comment">// và timer setTimeout(..., 0) (gọi resolve() bên trong callback của setTimeout).</span>
function partA_MicrotaskVsTimer() {
  return new Promise((resolve) =&gt; {
    console.log(&#39;[A] 1. sync start&#39;);
    <span class="tok-comment">// TODO: đặt lịch setTimeout(..., 0) và Promise.resolve().then(...)</span>
    console.log(&#39;[A] 2. sync end&#39;);
    resolve();
  });
}

<span class="tok-comment">// TODO (Nhiệm vụ 1b): Trả về new Promise bọc fs.readFile(roomsFile, &#39;utf8&#39;, cb).</span>
<span class="tok-comment">// Trong callback, đặt cả setTimeout(..., 0) lẫn setImmediate(...),</span>
<span class="tok-comment">// chỉ gọi resolve() khi CẢ HAI callback đã chạy xong.</span>
function partB_PollThenCheckBeforeTimers() {
  return new Promise((resolve, reject) =&gt; {
    <span class="tok-comment">// TODO: viết callback fs.readFile với setTimeout + setImmediate</span>
    resolve();
  });
}

<span class="tok-comment">// TODO (Nhiệm vụ 1c): Dùng async/await với fs.promises.readFile(roomsFile)</span>
<span class="tok-comment">// rồi bắt lỗi ENOENT khi đọc missingFile trong try/catch.</span>
async function partC_AsyncAwaitAndRejection() {
  <span class="tok-comment">// TODO: đọc roomsFile, sau đó đọc missingFile trong try/catch</span>
}

async function main() {
  await partA_MicrotaskVsTimer();
  await partB_PollThenCheckBeforeTimers();
  await partC_AsyncAwaitAndRejection();
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>

<p><strong>5. Lưu thành <code>lib/httpHelpers.js</code></strong> (mã khởi đầu có <code>TODO</code> cho Nhiệm vụ 2 &amp; Nhiệm vụ 5):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Khởi đầu Nhiệm vụ 2 &amp; 5: Helper trả JSON và đọc stream thân request (CommonJS)</span>
class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  <span class="tok-comment">// TODO (Nhiệm vụ 2): Chuyển payload sang JSON, đặt Content-Type + Content-Length + extraHeaders</span>
  <span class="tok-comment">// và luôn kết thúc response bằng res.end(body).</span>
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    &#39;Content-Type&#39;: &#39;application/json; charset=utf-8&#39;,
    &#39;Content-Length&#39;: Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 16 * 1024) {
  <span class="tok-comment">// TODO (Nhiệm vụ 2): Gom các mẩu Buffer từ stream req, trả {} nếu rỗng,</span>
  <span class="tok-comment">// kiểm JSON phân tích ra là object thường, và reject JSON hỏng bằng HttpError(400, ...).</span>
  <span class="tok-comment">// TODO (Nhiệm vụ 5): Áp trần maxBytes ngay lập tức (Content-Length + đếm byte mỗi chunk)</span>
  <span class="tok-comment">// để reject bằng HttpError(413, &#39;Payload too large (max 16 KB)&#39;).</span>
  return new Promise((resolve, reject) =&gt; {
    reject(new HttpError(500, &#39;readJsonBody not implemented yet&#39;));
  });
}

module.exports = { HttpError, sendJson, readJsonBody };</code></pre>

<p><strong>6. Lưu thành <code>lib/roomStore.js</code></strong> (mã khởi đầu có <code>TODO</code> cho Nhiệm vụ 2, 4 &amp; 5):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Khởi đầu Nhiệm vụ 2, 4 &amp; 5: Kho phòng trong RAM nạp từ data/rooms.json</span>
const fs = require(&#39;node:fs&#39;);
const path = require(&#39;node:path&#39;);
const { HttpError } = require(&#39;./httpHelpers&#39;);

const DATA_FILE = path.join(__dirname, &#39;..&#39;, &#39;data&#39;, &#39;rooms.json&#39;);
let rooms = [];

async function loadRooms() {
  <span class="tok-comment">// TODO (Nhiệm vụ 2): Đọc DATA_FILE bằng fs.promises.readFile (không chặn),</span>
  <span class="tok-comment">// parse JSON vào mảng rooms và trả về rooms.length.</span>
  return 0;
}

function listRooms({ building, minSeats } = {}) {
  <span class="tok-comment">// TODO (Nhiệm vụ 4): Lọc theo building (không phân biệt hoa/thường) và minSeats, sắp theo code.</span>
  return rooms;
}

function findRoomByCode(code) {
  return rooms.find((r) =&gt; r.code.toUpperCase() === String(code).trim().toUpperCase()) || null;
}

<span class="tok-comment">// TODO (Nhiệm vụ 4): Viết createRoom, replaceRoom (PUT), patchRoom (PATCH), deleteRoom</span>
<span class="tok-comment">// TODO (Nhiệm vụ 5): Viết async buildDiskReport() dùng fs.promises.readFile</span>

module.exports = {
  loadRooms,
  listRooms,
  findRoomByCode,
};</code></pre>

<p><strong>7. Lưu thành <code>server.js</code></strong> (mã khởi đầu chứa 3 lỗi cố ý — giữ nguyên trước để tự tái hiện ở Nhiệm vụ 3):</p>
<pre><code class="language-javascript"><span class="tok-comment">// server.js (khởi đầu — chứa 3 LỖI CỐ Ý để chẩn đoán ở Nhiệm vụ 3)</span>
const http = require(&#39;node:http&#39;);
const fs = require(&#39;node:fs&#39;);
const path = require(&#39;node:path&#39;);

const DATA_FILE = path.join(__dirname, &#39;data&#39;, &#39;rooms.json&#39;);
const PUBLIC_DIR = path.join(__dirname, &#39;public&#39;);

<span class="tok-comment">// LỖI 1: vòng lặp đồng bộ chiếm trọn CPU làm đóng băng event loop đơn luồng!</span>
function blockCpuSync(ms) {
  const end = Date.now() + ms;
  while (Date.now() &lt; end) {
    <span class="tok-comment">// vòng lặp bận khiến mọi HTTP request khác phải đứng chờ</span>
  }
}

const server = http.createServer((req, res) =&gt; {
  const parsed = new URL(req.url, &#39;http://localhost&#39;);
  const pathname = parsed.pathname;

  if (req.method === &#39;GET&#39; &amp;&amp; pathname === &#39;/api/health&#39;) {
    res.writeHead(200, { &#39;Content-Type&#39;: &#39;application/json; charset=utf-8&#39; });
    res.end(JSON.stringify({ status: &#39;ok&#39;, runtime: &#39;node&#39;, mode: &#39;pure-http&#39; }));
    return;
  }

  <span class="tok-comment">// LỖI 1: readFileSync + vòng lặp CPU đồng bộ làm đơ cả /api/health</span>
  if (req.method === &#39;GET&#39; &amp;&amp; pathname === &#39;/api/rooms/report&#39;) {
    blockCpuSync(220);
    const rooms = JSON.parse(fs.readFileSync(DATA_FILE, &#39;utf8&#39;));
    const totalSeats = rooms.reduce((sum, r) =&gt; sum + r.seats, 0);
    res.writeHead(200, { &#39;Content-Type&#39;: &#39;application/json; charset=utf-8&#39; });
    res.end(JSON.stringify({ totalRooms: rooms.length, totalSeats }));
    return;
  }

  <span class="tok-comment">// LỖI 2a: quên gọi res.end() -&gt; client treo mãi tới lúc hết giờ (timeout)</span>
  if (req.method === &#39;GET&#39; &amp;&amp; pathname === &#39;/api/hang-demo&#39;) {
    res.writeHead(200, { &#39;Content-Type&#39;: &#39;application/json; charset=utf-8&#39; });
    res.write(JSON.stringify({ note: &#39;forgot res.end()&#39; }));
    return;
  }

  <span class="tok-comment">// LỖI 2b: JSON sai cú pháp lại trả 500 thay vì 400 Bad Request</span>
  if (req.method === &#39;POST&#39; &amp;&amp; pathname === &#39;/api/rooms&#39;) {
    let raw = &#39;&#39;;
    req.on(&#39;data&#39;, (chunk) =&gt; { raw += chunk; });
    req.on(&#39;end&#39;, () =&gt; {
      try {
        const body = JSON.parse(raw);
        res.writeHead(201, { &#39;Content-Type&#39;: &#39;application/json; charset=utf-8&#39; });
        res.end(JSON.stringify({ received: body }));
      } catch (err) {
        res.writeHead(500, { &#39;Content-Type&#39;: &#39;application/json; charset=utf-8&#39; });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  <span class="tok-comment">// LỖI 3: lỗ hổng Path Traversal + readFileSync nạp cả tệp vào RAM</span>
  if (req.method === &#39;GET&#39; &amp;&amp; pathname === &#39;/api/files&#39;) {
    const name = parsed.searchParams.get(&#39;name&#39;) || &#39;&#39;;
    const unsafePath = path.join(PUBLIC_DIR, name);
    try {
      const content = fs.readFileSync(unsafePath, &#39;utf8&#39;);
      res.writeHead(200, { &#39;Content-Type&#39;: &#39;text/plain; charset=utf-8&#39; });
      res.end(content);
    } catch {
      res.writeHead(404, { &#39;Content-Type&#39;: &#39;application/json; charset=utf-8&#39; });
      res.end(JSON.stringify({ error: &#39;File not found&#39; }));
    }
    return;
  }

  <span class="tok-comment">// TODO (Nhiệm vụ 4): Tách sang async handleRequest(req, res) có .catch(...),</span>
  <span class="tok-comment">// gỡ /api/hang-demo, thay nhánh POST /api/rooms lỗi ở trên và thêm đủ CRUD</span>
  <span class="tok-comment">// trên /api/rooms và /api/rooms/:code.</span>
  res.writeHead(404, { &#39;Content-Type&#39;: &#39;application/json; charset=utf-8&#39; });
  res.end(JSON.stringify({ error: &#39;Route not found&#39; }));
});

const port = Number(process.env.PORT || 9999);
server.listen(port, &#39;127.0.0.1&#39;, () =&gt; {
  console.log(&#39;LabFlow starter server listening on configured PORT&#39;);
});</code></pre>

<p><strong>8. Lưu thành <code>verify.mjs</code></strong> (bộ smoke-test tự động 10 ca đầy đủ cho Nhiệm vụ 6):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Nhiệm vụ 6: Bộ smoke-test tự động 10 ca cho HTTP server LabFlow Lab 1</span>
<span class="tok-comment">// Cách chạy: node verify.mjs (mặc định http://127.0.0.1:9999)</span>
const BASE = process.env.BASE_URL || &#39;http://127.0.0.1:9999&#39;;

let passed = 0;
const total = 10;

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function check(id, label, fn) {
  await fn();
  passed += 1;
  console.log(&#96;[PASS &#36;{id}/&#36;{total}] &#36;{label}&#96;);
}

async function run() {
  await check(1, &#39;GET /api/health returns 200 JSON&#39;, async () =&gt; {
    const r = await fetch(&#96;&#36;{BASE}/api/health&#96;);
    const b = await r.json();
    assert(r.status === 200, &#96;expected 200, got &#36;{r.status}&#96;);
    assert(b.status === &#39;ok&#39; &amp;&amp; b.mode === &#39;pure-http&#39;, &#39;unexpected health payload&#39;);
  });

  await check(2, &#39;GET /api/rooms?building=Alpha&amp;minSeats=30 filters cleanly&#39;, async () =&gt; {
    const r = await fetch(&#96;&#36;{BASE}/api/rooms?building=Alpha&amp;minSeats=30&#96;);
    const b = await r.json();
    assert(r.status === 200 &amp;&amp; b.total === 1 &amp;&amp; b.items[0].code === &#39;AL-301&#39;, &#39;filter failed&#39;);
  });

  await check(3, &#39;GET /api/rooms/:code returns 200 for AL-301 and 404 for NO-999&#39;, async () =&gt; {
    const ok = await fetch(&#96;&#36;{BASE}/api/rooms/AL-301&#96;);
    const okBody = await ok.json();
    assert(ok.status === 200 &amp;&amp; okBody.seats === 36, &#39;AL-301 lookup failed&#39;);
    const miss = await fetch(&#96;&#36;{BASE}/api/rooms/NO-999&#96;);
    assert(miss.status === 404, &#96;expected 404, got &#36;{miss.status}&#96;);
  });

  await check(4, &#39;POST /api/rooms creates GA-105 (201) and rejects duplicate AL-301 (409)&#39;, async () =&gt; {
    const created = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: &#39;POST&#39;,
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      body: JSON.stringify({
        code: &#39;GA-105&#39;,
        name: &#39;IoT Prototyping Lab&#39;,
        building: &#39;Delta&#39;,
        seats: 28,
        equipment: [&#39;Soldering Kit&#39;],
      }),
    });
    const cb = await created.json();
    assert(created.status === 201 &amp;&amp; cb.code === &#39;GA-105&#39;, &#39;POST create failed&#39;);

    const dup = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: &#39;POST&#39;,
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      body: JSON.stringify({ code: &#39;AL-301&#39;, name: &#39;Dup&#39;, building: &#39;Alpha&#39;, seats: 10 }),
    });
    assert(dup.status === 409, &#96;expected 409, got &#36;{dup.status}&#96;);
  });

  await check(5, &#39;POST /api/rooms rejects malformed JSON (400) and seats=-2 (400)&#39;, async () =&gt; {
    const badJson = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: &#39;POST&#39;,
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      body: &#39;{bad json&#39;,
    });
    assert(badJson.status === 400, &#96;expected 400 for bad JSON, got &#36;{badJson.status}&#96;);

    const badSeats = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: &#39;POST&#39;,
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      body: JSON.stringify({ code: &#39;XX-01&#39;, name: &#39;Bad&#39;, building: &#39;Beta&#39;, seats: -2 }),
    });
    assert(badSeats.status === 400, &#96;expected 400 for negative seats, got &#36;{badSeats.status}&#96;);
  });

  await check(6, &#39;PUT replaces whole resource vs PATCH updates only seats&#39;, async () =&gt; {
    const putRes = await fetch(&#96;&#36;{BASE}/api/rooms/GA-105&#96;, {
      method: &#39;PUT&#39;,
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      body: JSON.stringify({ name: &#39;IoT Lab v2&#39;, building: &#39;Beta&#39;, seats: 32 }),
    });
    const putBody = await putRes.json();
    assert(
      putRes.status === 200 &amp;&amp; putBody.building === &#39;Beta&#39; &amp;&amp; putBody.equipment.length === 0,
      &#39;PUT full replace semantics failed&#39;
    );

    const patchRes = await fetch(&#96;&#36;{BASE}/api/rooms/GA-105&#96;, {
      method: &#39;PATCH&#39;,
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      body: JSON.stringify({ seats: 44 }),
    });
    const patchBody = await patchRes.json();
    assert(
      patchRes.status === 200 &amp;&amp; patchBody.name === &#39;IoT Lab v2&#39; &amp;&amp; patchBody.seats === 44,
      &#39;PATCH partial update failed&#39;
    );
  });

  await check(7, &#39;DELETE /api/rooms/GA-105 returns 200 then 404 on repeat call&#39;, async () =&gt; {
    const d1 = await fetch(&#96;&#36;{BASE}/api/rooms/GA-105&#96;, { method: &#39;DELETE&#39; });
    const b1 = await d1.json();
    assert(d1.status === 200 &amp;&amp; b1.deleted === &#39;GA-105&#39;, &#39;first DELETE failed&#39;);
    const d2 = await fetch(&#96;&#36;{BASE}/api/rooms/GA-105&#96;, { method: &#39;DELETE&#39; });
    assert(d2.status === 404, &#96;expected 404 on second DELETE, got &#36;{d2.status}&#96;);
  });

  await check(8, &#39;Non-blocking /api/rooms/report does not freeze concurrent /api/health&#39;, async () =&gt; {
    const repPromise = fetch(&#96;&#36;{BASE}/api/rooms/report&#96;).then((r) =&gt; r.json());
    const t0 = performance.now();
    const hRes = await fetch(&#96;&#36;{BASE}/api/health&#96;);
    const elapsed = performance.now() - t0;
    const rep = await repPromise;
    assert(hRes.status === 200 &amp;&amp; elapsed &lt; 50, &#96;health was slow: &#36;{elapsed}ms&#96;);
    assert(rep.totalRooms === 3 &amp;&amp; rep.totalSeats === 100, &#39;report totals mismatch&#39;);
  });

  await check(9, &#39;GET /api/files streams lab-rules.txt (200) and blocks ../package.json (403)&#39;, async () =&gt; {
    const okFile = await fetch(&#96;&#36;{BASE}/api/files?name=lab-rules.txt&#96;);
    const text = await okFile.text();
    assert(okFile.status === 200 &amp;&amp; text.includes(&#39;LABFLOW CAMPUS LAB RULES&#39;), &#39;valid file stream failed&#39;);

    const blocked = await fetch(&#96;&#36;{BASE}/api/files?name=../package.json&#96;);
    assert(blocked.status === 403, &#96;expected 403 for path traversal, got &#36;{blocked.status}&#96;);
  });

  await check(10, &#39;Oversized POST body (&gt; 16 KB) returns 413 Payload Too Large&#39;, async () =&gt; {
    const huge = JSON.stringify({ code: &#39;BIG-1&#39;, name: &#39;A&#39;.repeat(20 * 1024), building: &#39;Alpha&#39;, seats: 10 });
    const r = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
      method: &#39;POST&#39;,
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      body: huge,
    });
    assert(r.status === 413, &#96;expected 413, got &#36;{r.status}&#96;);
  });

  console.log(&#96;ALL PASSED: &#36;{passed}/&#36;{total}&#96;);
}

run().catch((err) =&gt; {
  console.error(&#96;FAILED: &#36;{err.message}&#96;);
  process.exit(1);
});</code></pre>

<h3>🛠 Các nhiệm vụ</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Thực nghiệm Event Loop</span><span class="lz-d">Chứng minh sync -&gt; microtask -&gt; timer, <code>setImmediate</code> sau I/O và lỗi <code>async/await</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Tách Module CommonJS</span><span class="lz-d">Tách helper stream HTTP (<code>400</code>) và kho phòng vào <code>lib/</code> bằng <code>require</code>/<code>module.exports</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Tái hiện 3 lỗi thật</span><span class="lz-d">Chạy <code>diagnose.mjs</code> thấy server treo, request kẹt / JSON lỗi trả 500, và lộ <code>../package.json</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">CRUD HTTP thuần</span><span class="lz-d">Bọc <code>handleRequest().catch()</code>, gỡ route Lỗi 2, rồi dựng <code>GET</code>/<code>POST</code>/<code>PUT</code>/<code>PATCH</code>/<code>DELETE</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Vá lỗi &amp; Gia cố</span><span class="lz-d">Bỏ chặn đồng bộ, stream tệp an toàn (<code>403</code> khi có <code>../</code>) và trần body 16 KB (<code>413</code>).</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Smoke Test &amp; Nộp bài</span><span class="lz-d">Vượt 10/10 ca kiểm trong <code>verify.mjs</code> và phân biệt kỷ luật Git với nộp PE.</span></div>
</div>

<h4>Nhiệm vụ 1 — Tự chứng minh các pha Event Loop, microtask và bắt lỗi bất đồng bộ</h4>
<p><strong>Vì sao làm bước này:</strong> Học thuộc lòng câu &#34;Node đơn luồng và không chặn&#34; sẽ không cứu được bạn khi gặp bug async (bất đồng bộ) trong phòng thi PE hay khi phỏng vấn (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-1-2-nodejs">Slot 1.2</a> &amp; <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-1-node-event-loop">Chuyên sâu 1.1</a>). Tự chạy và nhìn thứ tự từng dòng log sẽ khắc sâu mô hình vào đầu bạn.</p>
<p>Mở tệp <code>event-loop-lab.js</code> và hoàn thiện 3 hàm được <code>main()</code> gọi nối tiếp bằng <code>await</code>:</p>
<ul>
<li><code>partA_MicrotaskVsTimer()</code>: viết dưới dạng hàm thường trả về <code>new Promise((resolve) =&gt; ...)</code> — in log bắt đầu đồng bộ, đặt <code>setTimeout(..., 0)</code> (chỉ gọi <code>resolve()</code> bên trong callback của timer này!), đặt <code>Promise.resolve().then(...)</code>, rồi in log kết thúc đồng bộ. <em>Vì sao phải trả <code>new Promise</code> chứ không khai báo <code>async function</code>?</em> Một hàm <code>async</code> chỉ gọi API callback như <code>setTimeout</code> sẽ tự resolve ngay khi chạy hết các dòng đồng bộ, khiến <code>await</code> không chờ callback timer chạy xong và làm 9 dòng <code>[A]</code>, <code>[B]</code>, <code>[C]</code> bị trộn lẫn thứ tự.</li>
<li><code>partB_PollThenCheckBeforeTimers()</code>: cũng phải trả về <code>new Promise((resolve, reject) =&gt; ...)</code> bọc lệnh <code>fs.readFile(roomsFile, &#39;utf8&#39;, cb)</code>. Bên trong callback, đặt cả <code>setTimeout(..., 0)</code> và <code>setImmediate(...)</code>, dùng biến đếm để chỉ gọi <code>resolve()</code> khi <strong>cả hai</strong> callback đã hoàn tất.</li>
<li><code>partC_AsyncAwaitAndRejection()</code>: riêng phần này mới là <code>async function</code>, dùng <code>await fs.promises.readFile(roomsFile, &#39;utf8&#39;)</code>, rồi cố đọc <code>missingFile</code> trong <code>try/catch</code> và in ra <code>err.code</code> (<code>ENOENT</code> — mã lỗi hệ điều hành báo không tìm thấy tệp).</li>
</ul>
<p>Chạy <code>npm run lab:loop</code> và đối chiếu output mong đợi:</p>
<pre><code class="language-bash">npm run lab:loop</code></pre>
<div class="out">[A] 1. sync start
[A] 2. sync end
[A] 3. microtask (Promise.then)
[A] 4. timer (setTimeout 0)
[B] 1. fs.readFile callback (loaded 3 rooms)
[B] 2. check phase after I/O (setImmediate)
[B] 3. timer after I/O (setTimeout 0)
[C] 1. fulfilled: loaded 3 rooms via fs.promises.readFile
[C] 2. rejected caught: code=ENOENT (Promise rejected cleanly)</div>
<p><strong>Đạt khi:</strong> Đủ 9 dòng in ra đúng thứ tự trên (<code>[A] 1 -&gt; 2 -&gt; 3 -&gt; 4</code>, <code>[B] 1 -&gt; 2 -&gt; 3</code>, <code>[C] 1 -&gt; 2</code>), tiến trình thoát với mã <code>0</code> và không có cảnh báo unhandled rejection (Promise bị từ chối chưa bắt).</p>

<h4>Nhiệm vụ 2 — Tách mã theo module CommonJS và viết bộ đọc stream JSON cơ bản</h4>
<p><strong>Vì sao làm bước này:</strong> Dồn toàn bộ helper, luật kiểm dữ liệu và route vào một tệp <code>server.js</code> dài 300 dòng sẽ làm bạn rối tung khi làm assignment và PE (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-1-1-back-end">Slot 1.1</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-1-node-event-loop">Chuyên sâu 1.1</a> &amp; <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-2-http-server">Chuyên sâu 1.2</a>). Hơn nữa, trong Node thuần, thân HTTP request đi tới theo luồng từng mẩu <code>Buffer</code> thô — tự tay viết <code>readJsonBody(req)</code> một lần giúp bạn hiểu chính xác công việc mà <code>express.json()</code> làm hộ ở Chương 2.</p>
<p>Hoàn thiện phần lõi của hai module CommonJS dùng <code>module.exports</code> và <code>require</code>:</p>
<ul>
<li><code>lib/httpHelpers.js</code>: xuất <code>HttpError(statusCode, message)</code>, <code>sendJson(res, statusCode, payload, extraHeaders = {})</code> (luôn đặt <code>Content-Type: application/json; charset=utf-8</code>, <code>Content-Length</code>, kèm <code>extraHeaders</code> và gọi <code>res.end(body)</code>), cùng bản cơ bản của <code>readJsonBody(req)</code>: gom từng mẩu <code>Buffer</code> từ stream <code>req</code>, trả <code>{}</code> nếu body rỗng, kiểm kết quả parse là object JSON thường (không phải mảng hay <code>null</code>), và bọc <code>JSON.parse</code> trong <code>try/catch</code> để từ chối bằng <code>HttpError(400, &#39;Invalid JSON body&#39;)</code> khi JSON hỏng. (Bạn sẽ nâng cấp thêm trần 16 KB trả <code>413</code> ở Nhiệm vụ 5.)</li>
<li><code>lib/roomStore.js</code>: dùng <code>path.join(__dirname, &#39;..&#39;, &#39;data&#39;, &#39;rooms.json&#39;)</code> và <code>fs.promises.readFile</code> trong <code>loadRooms()</code> để đường dẫn chạy đúng trên cả macOS, Windows lẫn Linux bất kể bạn gõ lệnh <code>node</code> từ thư mục nào, rồi trả về <code>rooms.length</code>.</li>
</ul>
<p>Kiểm thử ngay cả hai module và hàm nạp tệp bất đồng bộ từ terminal:</p>
<pre><code class="language-bash">node -e &#39;const h = require(&quot;./lib/httpHelpers&quot;); const s = require(&quot;./lib/roomStore&quot;); (async () =&gt; { const n = await s.loadRooms(); console.log(&quot;httpHelpers:&quot;, Object.keys(h).join(&quot;, &quot;)); console.log(&quot;roomStore core:&quot;, [&quot;loadRooms&quot;, &quot;listRooms&quot;, &quot;findRoomByCode&quot;].filter((k) =&gt; typeof s[k] === &quot;function&quot;).join(&quot;, &quot;)); console.log(&quot;loadedRooms:&quot;, n); })();&#39;</code></pre>
<div class="out">httpHelpers: HttpError, sendJson, readJsonBody
roomStore core: loadRooms, listRooms, findRoomByCode
loadedRooms: 3</div>
<p><strong>Đạt khi:</strong> Lệnh trên in đủ 3 thành phần xuất của <code>httpHelpers</code>, đủ 3 hàm lõi của <code>roomStore</code> và <code>loadedRooms: 3</code> mà không báo lỗi cú pháp hay sai đường dẫn.</p>

<h4>Nhiệm vụ 3 — Chẩn đoán và tái hiện tận mắt cả 3 lỗi trên server khởi đầu</h4>
<p><strong>Vì sao làm bước này:</strong> Ở công ty, kỹ sư không bao giờ sửa lỗi theo kiểu đoán mò — bạn luôn phải tái hiện lỗi trước để hiểu nguyên nhân gốc và chứng minh sau khi sửa lỗi đã biến mất thật (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-2-2-node-http">Slot 2.2</a> &amp; <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-1-node-event-loop">Chuyên sâu 1.1</a>).</p>
<p>Lưu đoạn script tạm sau thành <code>diagnose.mjs</code> trong thư mục <code>labflow-lab1/</code> để tự tái hiện đủ 4 triệu chứng lỗi (gọi song song đo Lỗi 1, hẹn ngắt <code>AbortController</code> 500 ms cho Lỗi 2a, POST JSON hỏng cho Lỗi 2b và <code>?name=../package.json</code> cho Lỗi 3):</p>
<pre><code class="language-javascript"><span class="tok-comment">// diagnose.mjs — Tái hiện đủ 3 lỗi cố ý trên server khởi đầu</span>
const BASE = process.env.BASE_URL || &#39;http://127.0.0.1:9999&#39;;

async function run() {
  <span class="tok-comment">// LỖI 1: Gọi /api/rooms/report đang chặn đồng bộ song song với /api/health</span>
  const reportPromise = fetch(&#96;&#36;{BASE}/api/rooms/report&#96;).then((r) =&gt; r.json());
  await new Promise((r) =&gt; setTimeout(r, 20));
  const t0 = performance.now();
  const healthRes = await fetch(&#96;&#36;{BASE}/api/health&#96;);
  const healthMs = performance.now() - t0;
  const reportBody = await reportPromise;
  const blocked = healthMs &gt;= 150;
  console.log(
    &#96;[BUG 1] GET /api/health during sync /api/rooms/report -&gt; status=&#36;{healthRes.status}, blocked=&#36;{blocked} (health waited &gt;= 150ms), report=&#36;{JSON.stringify(reportBody)}&#96;
  );

  <span class="tok-comment">// LỖI 2a: Quên res.end() khiến client treo tới lúc tự hủy sau 500ms</span>
  const ac = new AbortController();
  const abortTimer = setTimeout(() =&gt; ac.abort(), 500);
  try {
    const hangRes = await fetch(&#96;&#36;{BASE}/api/hang-demo&#96;, { signal: ac.signal });
    await hangRes.text();
    console.log(&#39;[BUG 2a] Unexpectedly finished&#39;);
  } catch (err) {
    console.log(
      &#96;[BUG 2a] GET /api/hang-demo -&gt; client aborted after 500ms (&#36;{err.name}: server never called res.end())&#96;
    );
  } finally {
    clearTimeout(abortTimer);
  }

  <span class="tok-comment">// LỖI 2b: JSON sai cú pháp trả 500 thay vì 400</span>
  const badJsonRes = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
    method: &#39;POST&#39;,
    headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
    body: &#39;{bad json&#39;,
  });
  const badJsonBody = await badJsonRes.json();
  console.log(
    &#96;[BUG 2b] POST /api/rooms (malformed JSON) -&gt; status=&#36;{badJsonRes.status}, hasError=&#36;{Boolean(badJsonBody.error)}&#96;
  );

  <span class="tok-comment">// LỖI 3: Path Traversal đọc lậu ../package.json ngoài thư mục public/</span>
  const travRes = await fetch(&#96;&#36;{BASE}/api/files?name=../package.json&#96;);
  const leakedPkg = JSON.parse(await travRes.text());
  console.log(
    &#96;[BUG 3] GET /api/files?name=../package.json -&gt; status=&#36;{travRes.status}, leakedPackageName=&#36;{leakedPkg.name}&#96;
  );
}

run().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>

<p>Chạy server khởi đầu đang hỏng ở Terminal 1, rồi chạy <code>node diagnose.mjs</code> ở Terminal 2:</p>
<pre><code class="language-bash"><span class="tok-comment"># Terminal 1</span>
npm start

<span class="tok-comment"># Terminal 2</span>
node diagnose.mjs</code></pre>
<p>Output chẩn đoán thật khi tái hiện đủ 3 lỗi trên bộ khởi đầu (đo trên máy soạn macOS arm64, Node 26.8.1 — độ trễ mili-giây cụ thể trên máy bạn sẽ khác, nhưng <code>/api/health</code> chắc chắn bị kéo chậm rõ rệt sau vòng lặp đồng bộ 220 ms):</p>
<div class="out">[BUG 1] GET /api/health during sync /api/rooms/report -&gt; status=200, blocked=true (health waited &gt;= 150ms), report={&quot;totalRooms&quot;:3,&quot;totalSeats&quot;:100}
[BUG 2a] GET /api/hang-demo -&gt; client aborted after 500ms (AbortError: server never called res.end())
[BUG 2b] POST /api/rooms (malformed JSON) -&gt; status=500, hasError=true
[BUG 3] GET /api/files?name=../package.json -&gt; status=200, leakedPackageName=labflow-lab1-starter</div>
<p><strong>Đạt khi:</strong> Bạn đã nhìn thấy tận mắt đủ 4 triệu chứng lỗi trên và chỉ ra được chính xác dòng code gây lỗi trong tệp <code>server.js</code> khởi đầu. (Xong Nhiệm vụ 3 bạn có thể xoá <code>diagnose.mjs</code> cho gọn thư mục.)</p>

<h4>Nhiệm vụ 4 — Bọc xử lý lỗi tập trung và xây đầy đủ RESTful CRUD bằng HTTP thuần</h4>
<p><strong>Vì sao làm bước này:</strong> REST ánh xạ từng động từ HTTP với ý định rõ ràng (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-2-1-api">Slot 2.1</a> &amp; <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-2-http-server">Chuyên sâu 1.2</a>): <code>GET</code> đọc an toàn không tác dụng phụ, <code>POST</code> tạo mới (không lũy đẳng), <code>PUT</code> thay cả bản ghi (lũy đẳng — idempotent), <code>PATCH</code> chỉ sửa phần gửi lên, và <code>DELETE</code> xoá. Hãy chú ý sự khác biệt giữa <code>PUT</code> và <code>PATCH</code> ngay trong output bạn chạy ra!</p>
<p><strong>Bước 4a — Dọn khung <code>server.js</code> trước (vá Lỗi 2a &amp; Lỗi 2b ngay đầu nhiệm vụ trước khi viết CRUD):</strong></p>
<ul>
<li>Tách hàm <code>async function handleRequest(req, res)</code> và bọc trong <code>http.createServer((req, res) =&gt; { handleRequest(req, res).catch((err) =&gt; ...); })</code>. Module <code>node:http</code> thuần <strong>không</strong> tự bắt Promise bị reject từ hàm <code>async</code> — nếu thiếu <code>.catch()</code> này, mọi lỗi <code>HttpError(400|404|409)</code> khi kiểm thử CRUD sẽ làm sập tiến trình Node 22+ vì <code>UnhandledPromiseRejection</code> thay vì trả JSON lỗi! Trong <code>.catch()</code>, thoát sớm nếu <code>res.headersSent</code>, trả <code>sendJson(res, err.statusCode, { error: err.message })</code> khi <code>err instanceof HttpError</code>, và trả <code>500</code> JSON gọn gàng không lộ stack trace (dấu vết ngăn xếp) cho lỗi khác.</li>
<li>Xoá route treo <code>/api/hang-demo</code> (Lỗi 2a), <strong>thay thế</strong> nhánh <code>POST /api/rooms</code> lỗi sẵn có (Lỗi 2b vốn chỉ trả <code>{ received: body }</code> và <code>500</code>) bằng route <code>POST /api/rooms</code> mới dùng <code>readJsonBody(req)</code> + <code>roomStore.createRoom(body)</code>, và đưa mọi phản hồi JSON qua <code>sendJson()</code>.</li>
<li>Khởi động server trong <code>async function start()</code>, gọi <code>await roomStore.loadRooms()</code> xong <strong>trước</strong> khi gọi <code>server.listen(...)</code>.</li>
</ul>
<p><strong>Bước 4b — Hiện thực đủ 6 route CRUD trong <code>lib/roomStore.js</code> và <code>server.js</code>:</strong></p>
<p>Vì <code>node:http</code> thuần chưa có cú pháp tham số <code>:code</code> như Express, hãy tách mã phòng từ <code>pathname</code> bằng biểu thức chính quy (regex) kèm <code>decodeURIComponent</code> — và nhớ giữ route tĩnh <code>GET /api/rooms/report</code> nằm <strong>trước</strong> đoạn khớp động này để chữ <code>&#34;report&#34;</code> không bao giờ bị hiểu nhầm là mã phòng:</p>
<pre><code class="language-javascript">const roomMatch = pathname.match(/^&#92;/api&#92;/rooms&#92;/([^/]+)$/);
if (roomMatch) {
  const code = decodeURIComponent(roomMatch[1]);
  <span class="tok-comment">// rẽ nhánh GET / PUT / PATCH / DELETE theo mã phòng code</span>
}</code></pre>
<ul>
<li><code>GET /api/rooms</code>: hỗ trợ tham số truy vấn (query parameter) tuỳ chọn <code>?building=Alpha</code> (không phân biệt hoa/thường) và <code>?minSeats=30</code> (ném <code>HttpError(400, ...)</code> nếu <code>minSeats</code> không phải số hợp lệ). Trả <code>200</code> dạng <code>{ total, items }</code> sắp tăng dần theo <code>code</code>.</li>
<li><code>GET /api/rooms/:code</code>: tìm theo mã đã chuẩn hoá (<code>code.trim().toUpperCase()</code>); trả <code>200</code> kèm object phòng, hoặc ném <code>HttpError(404, &#39;Room not found&#39;)</code>.</li>
<li><code>POST /api/rooms</code>: đọc body bằng <code>await readJsonBody(req)</code>. Chuẩn hoá <code>code</code> bằng <code>code.trim().toUpperCase()</code> (bắt buộc). Kiểm <code>name</code> (chuỗi khác rỗng), <code>building</code> (<code>Alpha</code> | <code>Beta</code> | <code>Delta</code>), <code>seats</code> (số nguyên từ <code>1</code> đến <code>120</code>). Các trường tuỳ chọn: <code>equipment</code> (mảng chuỗi, mặc định <code>[]</code> nếu không gửi) và <code>status</code> (<code>&#39;AVAILABLE&#39;</code> | <code>&#39;MAINTENANCE&#39;</code>, mặc định <code>&#39;AVAILABLE&#39;</code> nếu không gửi). Trả <code>409</code> nếu trùng <code>code</code>, <code>400</code> nếu sai dữ liệu/JSON, và <code>201</code> khi tạo thành công.</li>
<li><code>PUT /api/rooms/:code</code>: đòi đủ mọi trường bắt buộc (<code>name</code>, <code>building</code>, <code>seats</code>) và đưa các trường tuỳ chọn bị bỏ trống về mặc định (<code>equipment: []</code>, <code>status: &#39;AVAILABLE&#39;</code>) — đúng bản chất thay toàn bộ tài nguyên! Trả <code>404</code> nếu phòng không tồn tại.</li>
<li><code>PATCH /api/rooms/:code</code>: chỉ kiểm và cập nhật các trường có mặt trong body, giữ nguyên những trường còn lại (trả <code>400</code> nếu không có trường nào cập nhật được, <code>404</code> nếu không thấy phòng).</li>
<li><code>DELETE /api/rooms/:code</code>: xoá phòng và trả <code>200</code> với <code>{ deleted: code }</code>; gọi lại lần hai trả <code>404</code>.</li>
</ul>
<p>Khởi động lại <code>npm start</code> ở Terminal 1, rồi chạy lệnh <code>node</code> sau ở Terminal 2 để kiểm trọn vòng đời CRUD (in rõ <code>METHOD URL -&gt; status</code> kèm thân JSON của từng lệnh):</p>
<pre><code class="language-bash">node -e &#39;
const BASE = &quot;http://127.0.0.1:9999&quot;;
const call = async (label, p, opts) =&gt; {
  const r = await fetch(BASE + p, opts);
  console.log(label + &quot; -&gt; &quot; + r.status);
  console.log((await r.text()).trim());
};
(async () =&gt; {
  await call(&quot;GET /api/rooms?building=Alpha&amp;minSeats=30&quot;, &quot;/api/rooms?building=Alpha&amp;minSeats=30&quot;);
  await call(&quot;POST /api/rooms (GA-105)&quot;, &quot;/api/rooms&quot;, {
    method: &quot;POST&quot;,
    headers: { &quot;Content-Type&quot;: &quot;application/json&quot; },
    body: JSON.stringify({ code: &quot;GA-105&quot;, name: &quot;IoT Prototyping Lab&quot;, building: &quot;Delta&quot;, seats: 28, equipment: [&quot;Soldering Kit&quot;] }),
  });
  await call(&quot;PUT /api/rooms/GA-105 (full replace)&quot;, &quot;/api/rooms/GA-105&quot;, {
    method: &quot;PUT&quot;,
    headers: { &quot;Content-Type&quot;: &quot;application/json&quot; },
    body: JSON.stringify({ name: &quot;IoT Lab v2&quot;, building: &quot;Beta&quot;, seats: 32 }),
  });
  await call(&quot;PATCH /api/rooms/GA-105 (partial seats)&quot;, &quot;/api/rooms/GA-105&quot;, {
    method: &quot;PATCH&quot;,
    headers: { &quot;Content-Type&quot;: &quot;application/json&quot; },
    body: JSON.stringify({ seats: 44 }),
  });
  await call(&quot;DELETE /api/rooms/GA-105&quot;, &quot;/api/rooms/GA-105&quot;, { method: &quot;DELETE&quot; });
})();
&#39;</code></pre>
<div class="out">GET /api/rooms?building=Alpha&amp;minSeats=30 -&gt; 200
{&quot;total&quot;:1,&quot;items&quot;:[{&quot;code&quot;:&quot;AL-301&quot;,&quot;name&quot;:&quot;AI &amp; Embedded Lab&quot;,&quot;building&quot;:&quot;Alpha&quot;,&quot;seats&quot;:36,&quot;equipment&quot;:[&quot;Projector&quot;,&quot;AC&quot;,&quot;Oscilloscope&quot;],&quot;status&quot;:&quot;AVAILABLE&quot;}]}
POST /api/rooms (GA-105) -&gt; 201
{&quot;code&quot;:&quot;GA-105&quot;,&quot;name&quot;:&quot;IoT Prototyping Lab&quot;,&quot;building&quot;:&quot;Delta&quot;,&quot;seats&quot;:28,&quot;equipment&quot;:[&quot;Soldering Kit&quot;],&quot;status&quot;:&quot;AVAILABLE&quot;}
PUT /api/rooms/GA-105 (full replace) -&gt; 200
{&quot;code&quot;:&quot;GA-105&quot;,&quot;name&quot;:&quot;IoT Lab v2&quot;,&quot;building&quot;:&quot;Beta&quot;,&quot;seats&quot;:32,&quot;equipment&quot;:[],&quot;status&quot;:&quot;AVAILABLE&quot;}
PATCH /api/rooms/GA-105 (partial seats) -&gt; 200
{&quot;code&quot;:&quot;GA-105&quot;,&quot;name&quot;:&quot;IoT Lab v2&quot;,&quot;building&quot;:&quot;Beta&quot;,&quot;seats&quot;:44,&quot;equipment&quot;:[],&quot;status&quot;:&quot;AVAILABLE&quot;}
DELETE /api/rooms/GA-105 -&gt; 200
{&quot;deleted&quot;:&quot;GA-105&quot;}</div>
<p><strong>Đạt khi:</strong> Bạn thấy rõ <code>PUT</code> đã đặt lại <code>equipment</code> thành <code>[]</code> khi không gửi lên, trong khi <code>PATCH</code> chỉ đổi <code>seats</code> từ <code>32</code> sang <code>44</code> mà vẫn giữ nguyên <code>name</code> và <code>building</code>; mọi dữ liệu sai, trùng mã hoặc mã phòng không tồn tại đều trả JSON <code>400</code>/<code>404</code>/<code>409</code> (không bao giờ trả <code>500</code> hay sập tiến trình).</p>

<h4>Nhiệm vụ 5 — Vá Lỗi 1 &amp; Lỗi 3 và nâng cấp trần body 16 KB chống DoS</h4>
<p><strong>Vì sao làm bước này:</strong> Đây là ranh giới giữa bản demo học thử và code back-end chạy được ngoài đời thật (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-2-2-node-http">Slot 2.2</a> &amp; <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-1-node-event-loop">Chuyên sâu 1.1</a>). Bạn giải phóng event loop, vá lỗ hổng bảo mật Path Traversal, stream tệp an toàn không phình RAM và chặn đứng request quá cỡ ngay khi nhận dữ liệu.</p>
<ul>
<li><strong>Vá Lỗi 1 (Báo cáo không chặn):</strong> Xoá <code>blockCpuSync</code> và <code>fs.readFileSync</code>. Viết <code>roomStore.buildDiskReport()</code> dùng <code>await fs.promises.readFile(DATA_FILE, &#39;utf8&#39;)</code> trả <code>{ totalRooms, totalSeats, byBuilding }</code>. Giữ nhánh <code>GET /api/rooms/report</code> nằm <strong>trước</strong> regex động <code>/api/rooms/:code</code>.</li>
<li><strong>Vá Lỗi 3 (Stream tệp an toàn):</strong> Tính sẵn <code>const PUBLIC_DIR = path.resolve(__dirname, &#39;public&#39;)</code> lúc khởi động. Ở <code>GET /api/files?name=...</code>, tính <code>const targetPath = path.resolve(PUBLIC_DIR, name)</code> và chặn ngay bằng <code>HttpError(403, &#39;Access denied: invalid file path&#39;)</code> nếu không thoả <code>targetPath.startsWith(PUBLIC_DIR + path.sep)</code>. Kiểm tra tệp tồn tại bằng <code>await fs.promises.stat(targetPath)</code> (<code>stat.isFile()</code>), tạo <code>const stream = fs.createReadStream(targetPath)</code>, rồi đưa <code>res.writeHead(200, ...)</code> + <code>stream.pipe(res)</code> vào sự kiện <code>stream.on(&#39;open&#39;, ...)</code> để <code>stream.on(&#39;error&#39;, ...)</code> vẫn có thể trả JSON <code>500</code> nếu mở tệp lỗi trước khi gửi header.</li>
<li><strong>Nâng cấp <code>readJsonBody(req, maxBytes = 16 * 1024)</code> (trần 16 KB chống DoS):</strong> Thêm cờ <code>settled</code> trong <code>lib/httpHelpers.js</code> để reject ngay lập tức bằng <code>HttpError(413, &#39;Payload too large (max 16 KB)&#39;)</code> kèm <code>req.pause()</code> cả khi <code>Content-Length &gt; maxBytes</code> lẫn ngay lúc <code>totalBytes &gt; maxBytes</code> trong <code>req.on(&#39;data&#39;)</code> (không chờ tới <code>req.on(&#39;end&#39;)</code>!). Ở <code>.catch()</code> của <code>server.js</code>, khi <code>err.statusCode === 413</code>, gắn <code>res.once(&#39;finish&#39;, () =&gt; req.destroy())</code> và gửi header <code>{ Connection: &#39;close&#39; }</code> để cắt kết nối gọn ngay sau khi phản hồi <code>413</code> gửi xong.</li>
</ul>
<p>Khởi động lại <code>npm start</code> ở Terminal 1, rồi chạy lệnh kiểm chứng sau ở Terminal 2:</p>
<pre><code class="language-bash">node -e &#39;
const BASE = &quot;http://127.0.0.1:9999&quot;;
const call = async (label, p, opts) =&gt; {
  const r = await fetch(BASE + p, opts);
  console.log(label + &quot; -&gt; &quot; + r.status);
  console.log((await r.text()).trim());
};
(async () =&gt; {
  await call(&quot;GET /api/rooms/report (non-blocking)&quot;, &quot;/api/rooms/report&quot;);
  await call(&quot;GET /api/files?name=lab-rules.txt&quot;, &quot;/api/files?name=lab-rules.txt&quot;);
  await call(&quot;GET /api/files?name=../package.json&quot;, &quot;/api/files?name=../package.json&quot;);
  await call(&quot;POST /api/rooms (malformed JSON)&quot;, &quot;/api/rooms&quot;, {
    method: &quot;POST&quot;,
    headers: { &quot;Content-Type&quot;: &quot;application/json&quot; },
    body: &quot;{bad json&quot;,
  });
  await call(&quot;POST /api/rooms (body &gt; 16 KB)&quot;, &quot;/api/rooms&quot;, {
    method: &quot;POST&quot;,
    headers: { &quot;Content-Type&quot;: &quot;application/json&quot; },
    body: JSON.stringify({ code: &quot;BIG-1&quot;, name: &quot;A&quot;.repeat(20 * 1024), building: &quot;Alpha&quot;, seats: 10 }),
  });
})();
&#39;</code></pre>
<div class="out">GET /api/rooms/report (non-blocking) -&gt; 200
{&quot;totalRooms&quot;:3,&quot;totalSeats&quot;:100,&quot;byBuilding&quot;:{&quot;Alpha&quot;:1,&quot;Beta&quot;:1,&quot;Delta&quot;:1}}
GET /api/files?name=lab-rules.txt -&gt; 200
LABFLOW CAMPUS LAB RULES
1. Book a room before entering and check in on time.
2. Do not unplug Oscilloscopes or GPU Workstations without permission.
3. Turn off AC and projector before leaving.
GET /api/files?name=../package.json -&gt; 403
{&quot;error&quot;:&quot;Access denied: invalid file path&quot;}
POST /api/rooms (malformed JSON) -&gt; 400
{&quot;error&quot;:&quot;Invalid JSON body&quot;}
POST /api/rooms (body &gt; 16 KB) -&gt; 413
{&quot;error&quot;:&quot;Payload too large (max 16 KB)&quot;}</div>
<p><strong>Đạt khi:</strong> <code>GET /api/files?name=lab-rules.txt</code> trả <code>200</code> bằng stream, <code>?name=../package.json</code> bị chặn <code>403</code>, JSON hỏng trả <code>400</code>, body vượt 16 KB lập tức trả <code>413</code>, và <code>GET /api/rooms/report</code> không làm chậm request <code>GET /api/health</code> chạy song song.</p>

<h4>Nhiệm vụ 6 — Chạy bộ smoke-test tự động 10 ca và nắm rõ kỷ luật Git với nộp bài PE</h4>
<p><strong>Vì sao làm bước này:</strong> Trong kỳ thi Practical Exam SDN302 85 phút (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-final-exam-pe">hướng dẫn PE</a> &amp; <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-7-1-exam-question-bank">Bài 7.1</a>), vừa viết vừa test giúp bạn không rơi vào cảnh phút 80 mới phát hiện loạt lỗi. Ở công ty, các bài kiểm tự động như thế này chính là nền móng của CI (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-1-1-back-end">Slot 1.1</a>).</p>
<p>Giữ <code>server.js</code> hoàn chỉnh đang chạy ở cổng mặc định <code>9999</code> tại Terminal 1, rồi chạy <code>npm run verify</code> (dùng tệp <code>verify.mjs</code> bạn đã tạo ở phần Chuẩn bị) ở Terminal 2:</p>
<pre><code class="language-bash"><span class="tok-comment"># Terminal 1</span>
PORT=9999 npm start

<span class="tok-comment"># Terminal 2</span>
npm run verify</code></pre>
<div class="out">[PASS 1/10] GET /api/health returns 200 JSON
[PASS 2/10] GET /api/rooms?building=Alpha&amp;minSeats=30 filters cleanly
[PASS 3/10] GET /api/rooms/:code returns 200 for AL-301 and 404 for NO-999
[PASS 4/10] POST /api/rooms creates GA-105 (201) and rejects duplicate AL-301 (409)
[PASS 5/10] POST /api/rooms rejects malformed JSON (400) and seats=-2 (400)
[PASS 6/10] PUT replaces whole resource vs PATCH updates only seats
[PASS 7/10] DELETE /api/rooms/GA-105 returns 200 then 404 on repeat call
[PASS 8/10] Non-blocking /api/rooms/report does not freeze concurrent /api/health
[PASS 9/10] GET /api/files streams lab-rules.txt (200) and blocks ../package.json (403)
[PASS 10/10] Oversized POST body (&gt; 16 KB) returns 413 Payload Too Large
ALL PASSED: 10/10</div>
<p><strong>Đạt khi:</strong> <code>npm run verify</code> in ra <code>ALL PASSED: 10/10</code>, server bật sạch từ một terminal mới bằng <code>PORT=9999 npm start</code>, và bạn phân biệt rõ hai quy tắc vệ sinh thư mục cho các chương sau: (1) <strong>khi đẩy lên Git</strong> — luôn đưa cả <code>node_modules/</code> và <code>.env</code> vào <code>.gitignore</code>, không bao giờ commit bí mật; (2) <strong>khi nén bài nộp thi PE offline</strong> — xoá <code>node_modules/</code> cho gọn tệp nén, <strong>nhưng giữ lại <code>.env</code></strong> cấu hình đúng theo đề thi (<code>PORT</code>, <code>MONGO_URI</code>, <code>JWT_SECRET</code>) để máy chấm khởi chạy được server của bạn.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — kiểm tra <code>targetPath.startsWith(PUBLIC_DIR)</code> mà quên cộng <code>path.sep</code>.</strong> Giả sử thư mục công khai của bạn là <code>/app/public</code> và kẻ xấu gửi <code>../public-secret/keys.txt</code>. Hàm <code>path.resolve(&#39;/app/public&#39;, &#39;../public-secret/keys.txt&#39;)</code> cho ra <code>/app/public-secret/keys.txt</code> — chuỗi này <strong>vẫn lọt qua</strong> phép kiểm <code>.startsWith(&#39;/app/public&#39;)</code>! Luôn cộng thêm dấu phân cách thư mục <code>path.sep</code>: <code>targetPath.startsWith(PUBLIC_DIR + path.sep)</code> để chặn luôn các thư mục hàng xóm trùng tiền tố.</p></div>
<ul>
<li><strong>Triệu chứng: Client quay tròn mãi không thấy phản hồi.</strong> <em>Nguyên nhân:</em> Một nhánh xử lý đã ghi header/dữ liệu (hoặc ném lỗi Promise không được bắt trong callback <code>async</code> của <code>http.createServer</code>) mà quên gọi <code>res.end()</code>. <em>Cách sửa:</em> Bọc hàm xử lý bằng <code>handleRequest(req, res).catch(...)</code> và bảo đảm mọi nhánh đều <code>return sendJson(...)</code> hoặc nối stream có đủ listener <code>&#39;open&#39;</code> và <code>&#39;error&#39;</code>.</li>
<li><strong>Triệu chứng: Gọi <code>GET /api/rooms/report</code> lại báo <code>404 Room not found</code>.</strong> <em>Nguyên nhân:</em> Bạn khớp mẫu động <code>^&#92;/api&#92;/rooms&#92;/([^/]+)$</code> trước khi kiểm <code>pathname === &#39;/api/rooms/report&#39;</code>, nên chuỗi <code>&#34;report&#34;</code> bị tưởng là mã phòng! <em>Cách sửa:</em> Luôn đặt các route tĩnh trước route chứa tham số động (bạn sẽ gặp lại đúng cái bẫy này ở Express trong Chương 2).</li>
<li><strong>Triệu chứng: <code>fs.readFile(&#39;./data/rooms.json&#39;)</code> báo <code>ENOENT</code> (không tìm thấy tệp) khi chạy từ thư mục cha.</strong> <em>Nguyên nhân:</em> Đường dẫn tương đối trong <code>fs</code> tính theo <code>process.cwd()</code> (thư mục hiện tại nơi bạn gõ lệnh <code>node</code>), không phải thư mục chứa tệp mã nguồn. <em>Cách sửa:</em> Luôn ghép đường dẫn bằng <code>path.join(__dirname, &#39;data&#39;, &#39;rooms.json&#39;)</code> trong CommonJS.</li>
<li><strong>Triệu chứng: Server sập với lỗi <code>ERR_HTTP_HEADERS_SENT</code>.</strong> <em>Nguyên nhân:</em> Quên từ khoá <code>return</code> sau khi gọi <code>sendJson(res, 200, ...)</code> khiến luồng chạy trôi xuống nhánh trả <code>404</code> ở cuối hàm và ghi header lần thứ hai. <em>Cách sửa:</em> Luôn viết <code>return sendJson(...)</code> ở mỗi nhánh route đã khớp.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm trước. Chỉ mở từng tầng gợi ý một khi bạn thật sự kẹt.</p>
<details><summary>Gợi ý 1 — Bọc thí nghiệm callback bằng <code>new Promise</code> và tách URL</summary><p>Ở Nhiệm vụ 1, <strong>không</strong> khai báo <code>partA</code> và <code>partB</code> là <code>async function</code> — hàm <code>async</code> sẽ tự resolve ngay khi hết các dòng đồng bộ mà không chờ callback của <code>setTimeout</code> hay <code>fs.readFile</code>. Hãy trả về <code>new Promise((resolve, reject) =&gt; ...)</code> và chỉ gọi <code>resolve()</code> trong callback cuối cùng (callback timer ở Phần A; biến đếm 2 bước khi đủ cả <code>setImmediate</code> lẫn <code>setTimeout</code> ở Phần B). Chỉ Phần C mới là <code>async function</code> dùng <code>await fs.promises.readFile</code>, còn <code>main()</code> mới nối A, B, C bằng <code>await</code>. Bên trong <code>http.createServer</code>, tách cả đường dẫn lẫn query bằng một dòng <code>const parsed = new URL(req.url, &#39;http://localhost&#39;);</code>.</p></details>
<details><summary>Gợi ý 2 — Chặn ngay stream quá 16 KB (không đợi tới sự kiện <code>end</code>)</summary><p>Trong <code>lib/httpHelpers.js</code>, giữ cờ <code>let settled = false</code> và hàm <code>fail(err)</code> để tránh reject hai lần. Kiểm tra <code>Number(req.headers[&#39;content-length&#39;] || 0) &gt; maxBytes</code> từ đầu VÀ cộng dồn <code>chunk.length</code> trong <code>req.on(&#39;data&#39;, ...)</code> cho luồng chunked. Hễ vượt <code>maxBytes</code>, xoá sạch <code>chunks.length = 0</code>, gọi <code>req.pause()</code> rồi <code>fail(new HttpError(413, &#39;Payload too large (max 16 KB)&#39;))</code> <strong>ngay lập tức</strong> — không chờ <code>req.on(&#39;end&#39;)</code>! Ở <code>.catch()</code> trong <code>server.js</code>, khi <code>err.statusCode === 413</code>, gắn <code>res.once(&#39;finish&#39;, () =&gt; req.destroy())</code> và trả kèm <code>{ Connection: &#39;close&#39; }</code> để đóng socket sạch ngay khi phản hồi <code>413</code> gửi xong.</p></details>
<details><summary>Gợi ý 3 — Ghi header tệp trong sự kiện <code>open</code> và phân biệt PUT với PATCH</summary><p>Cho <code>GET /api/files</code>, tính sẵn <code>const PUBLIC_DIR = path.resolve(__dirname, &#39;public&#39;)</code> lúc khởi động; mỗi request tính <code>const targetPath = path.resolve(PUBLIC_DIR, name)</code> rồi kiểm <code>targetPath.startsWith(PUBLIC_DIR + path.sep)</code>. Tạo <code>const stream = fs.createReadStream(targetPath)</code> và đặt <code>res.writeHead(200, ...)</code> + <code>stream.pipe(res)</code> bên trong <code>stream.on(&#39;open&#39;, ...)</code> để <code>stream.on(&#39;error&#39;)</code> vẫn trả được JSON <code>500</code> nếu mở tệp lỗi trước khi gửi header. Cho <code>PUT</code> và <code>PATCH</code>, viết chung một hàm <code>validateFields(data, { requireAll })</code>: truyền <code>requireAll: true</code> cho <code>POST</code> và <code>PUT</code> (đặt lại <code>equipment: []</code>, <code>status: &#39;AVAILABLE&#39;</code> nếu bỏ trống), còn <code>requireAll: false</code> cho <code>PATCH</code> (chỉ gộp các trường được gửi lên vào bản ghi hiện có).</p></details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1: Event loop, microtask, <code>setImmediate</code> sau I/O và bắt <code>ENOENT</code></td><td>1.5</td><td><code>npm run lab:loop</code> in đủ 9 dòng đúng thứ tự, mã thoát 0.</td></tr>
<tr><td>Nhiệm vụ 2: Tách module CommonJS (<code>lib/httpHelpers.js</code>, <code>lib/roomStore.js</code>, <code>package.json</code>)</td><td>1.5</td><td><code>require</code>/<code>module.exports</code> gọn gàng, dùng <code>path.join(__dirname, ...)</code> và <code>fs.promises</code>, 0 gói ngoài.</td></tr>
<tr><td>Nhiệm vụ 3: Tái hiện đủ 3 lỗi trên server khởi đầu trước khi sửa</td><td>1.5</td><td><code>node diagnose.mjs</code> xác nhận <code>/api/health</code> bị kẹt, <code>/api/hang-demo</code> treo, JSON hỏng trả <code>500</code>, <code>../package.json</code> bị lộ.</td></tr>
<tr><td>Nhiệm vụ 4: Bọc lỗi tập trung + CRUD HTTP thuần + lọc query + phân biệt <code>PUT</code>/<code>PATCH</code> + mã trạng thái</td><td>2.5</td><td><code>verify.mjs</code> qua các ca 1–7 (<code>200</code>, <code>201</code>, <code>400</code>, <code>404</code>, <code>409</code>, thay cả vs sửa một phần).</td></tr>
<tr><td>Nhiệm vụ 5: Báo cáo không chặn, stream tệp chặn Path Traversal (<code>403</code>) và trần 16 KB (<code>413</code>)</td><td>2</td><td><code>verify.mjs</code> qua các ca 8–10; không còn <code>readFileSync</code> hay vòng lặp bận trong handler.</td></tr>
<tr><td>Nhiệm vụ 6: Smoke-test tự động + kỷ luật Git/PE</td><td>1</td><td><code>ALL PASSED: 10/10</code> trên cổng <code>9999</code> với <code>npm start</code> + thư mục sạch không tệp rác.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mốc đạt: &ge; 7.0/10 (mục tiêu chắc tay cho PE: &ge; 9.0/10).</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Đối chiếu 4 tệp mã nguồn hoàn chỉnh trong <code>labflow-lab1/</code> của bạn với bản lời giải bên dưới. Hãy đọc kỹ <strong>vì sao</strong> mỗi đoạn được viết như vậy thay vì chép máy móc.</p>

<pre><code class="language-javascript"><span class="tok-comment">// event-loop-lab.js (Lời giải tham khảo Nhiệm vụ 1)</span>
const fs = require(&#39;node:fs&#39;);
const path = require(&#39;node:path&#39;);

const roomsFile = path.join(__dirname, &#39;data&#39;, &#39;rooms.json&#39;);
const missingFile = path.join(__dirname, &#39;data&#39;, &#39;does-not-exist.json&#39;);

function partA_MicrotaskVsTimer() {
  return new Promise((resolve) =&gt; {
    console.log(&#39;[A] 1. sync start&#39;);
    setTimeout(() =&gt; {
      console.log(&#39;[A] 4. timer (setTimeout 0)&#39;);
      resolve();
    }, 0);
    Promise.resolve().then(() =&gt; {
      console.log(&#39;[A] 3. microtask (Promise.then)&#39;);
    });
    console.log(&#39;[A] 2. sync end&#39;);
  });
}

function partB_PollThenCheckBeforeTimers() {
  return new Promise((resolve, reject) =&gt; {
    fs.readFile(roomsFile, &#39;utf8&#39;, (err, raw) =&gt; {
      if (err) return reject(err);
      const list = JSON.parse(raw);
      console.log(&#96;[B] 1. fs.readFile callback (loaded &#36;{list.length} rooms)&#96;);
      let done = 0;
      const finish = () =&gt; { done += 1; if (done === 2) resolve(); };
      setTimeout(() =&gt; { console.log(&#39;[B] 3. timer after I/O (setTimeout 0)&#39;); finish(); }, 0);
      setImmediate(() =&gt; { console.log(&#39;[B] 2. check phase after I/O (setImmediate)&#39;); finish(); });
    });
  });
}

async function partC_AsyncAwaitAndRejection() {
  const raw = await fs.promises.readFile(roomsFile, &#39;utf8&#39;);
  const list = JSON.parse(raw);
  console.log(&#96;[C] 1. fulfilled: loaded &#36;{list.length} rooms via fs.promises.readFile&#96;);
  try {
    await fs.promises.readFile(missingFile, &#39;utf8&#39;);
  } catch (err) {
    console.log(&#96;[C] 2. rejected caught: code=&#36;{err.code} (Promise rejected cleanly)&#96;);
  }
}

async function main() {
  await partA_MicrotaskVsTimer();
  await partB_PollThenCheckBeforeTimers();
  await partC_AsyncAwaitAndRejection();
}
main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// lib/httpHelpers.js (Lời giải tham khảo Nhiệm vụ 2 &amp; 5)</span>
class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    &#39;Content-Type&#39;: &#39;application/json; charset=utf-8&#39;,
    &#39;Content-Length&#39;: Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 16 * 1024) {
  return new Promise((resolve, reject) =&gt; {
    let settled = false;
    const fail = (err) =&gt; {
      if (settled) return;
      settled = true;
      reject(err);
    };

    const contentLength = Number(req.headers[&#39;content-length&#39;] || 0);
    if (contentLength &gt; maxBytes) {
      req.pause();
      return fail(new HttpError(413, &#39;Payload too large (max 16 KB)&#39;));
    }

    const chunks = [];
    let totalBytes = 0;

    req.on(&#39;data&#39;, (chunk) =&gt; {
      if (settled) return;
      totalBytes += chunk.length;
      if (totalBytes &gt; maxBytes) {
        chunks.length = 0;
        req.pause();
        return fail(new HttpError(413, &#39;Payload too large (max 16 KB)&#39;));
      }
      chunks.push(chunk);
    });

    req.on(&#39;end&#39;, () =&gt; {
      if (settled) return;
      const raw = Buffer.concat(chunks).toString(&#39;utf8&#39;).trim();
      if (!raw) {
        settled = true;
        return resolve({});
      }
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== &#39;object&#39; || Array.isArray(parsed)) {
          return fail(new HttpError(400, &#39;JSON body must be an object&#39;));
        }
        settled = true;
        resolve(parsed);
      } catch {
        fail(new HttpError(400, &#39;Invalid JSON body&#39;));
      }
    });

    req.on(&#39;error&#39;, () =&gt; {
      fail(new HttpError(400, &#39;Request stream error&#39;));
    });
  });
}

module.exports = { HttpError, sendJson, readJsonBody };</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// lib/roomStore.js (Lời giải tham khảo Nhiệm vụ 2, 4 &amp; 5)</span>
const fs = require(&#39;node:fs&#39;);
const path = require(&#39;node:path&#39;);
const { HttpError } = require(&#39;./httpHelpers&#39;);

const DATA_FILE = path.join(__dirname, &#39;..&#39;, &#39;data&#39;, &#39;rooms.json&#39;);
const ALLOWED_BUILDINGS = [&#39;Alpha&#39;, &#39;Beta&#39;, &#39;Delta&#39;];
const ALLOWED_STATUSES = [&#39;AVAILABLE&#39;, &#39;MAINTENANCE&#39;];
let rooms = [];

async function loadRooms() {
  const raw = await fs.promises.readFile(DATA_FILE, &#39;utf8&#39;);
  rooms = JSON.parse(raw);
  return rooms.length;
}
function normalizeCode(code) { return String(code || &#39;&#39;).trim().toUpperCase(); }

function validateFields(data, { requireAll }) {
  const out = {};
  if (requireAll || data.name !== undefined) {
    if (typeof data.name !== &#39;string&#39; || !data.name.trim()) throw new HttpError(400, &#39;name must be a non-empty string&#39;);
    out.name = data.name.trim();
  }
  if (requireAll || data.building !== undefined) {
    if (!ALLOWED_BUILDINGS.includes(data.building)) throw new HttpError(400, &#39;building must be Alpha, Beta, or Delta&#39;);
    out.building = data.building;
  }
  if (requireAll || data.seats !== undefined) {
    if (typeof data.seats !== &#39;number&#39; || !Number.isInteger(data.seats) || data.seats &lt; 1 || data.seats &gt; 120) {
      throw new HttpError(400, &#39;seats must be an integer between 1 and 120&#39;);
    }
    out.seats = data.seats;
  }
  if (data.equipment !== undefined) {
    if (!Array.isArray(data.equipment) || !data.equipment.every((x) =&gt; typeof x === &#39;string&#39;)) {
      throw new HttpError(400, &#39;equipment must be an array of strings&#39;);
    }
    out.equipment = data.equipment;
  } else if (requireAll) {
    out.equipment = [];
  }
  if (data.status !== undefined) {
    if (!ALLOWED_STATUSES.includes(data.status)) throw new HttpError(400, &#39;status must be AVAILABLE or MAINTENANCE&#39;);
    out.status = data.status;
  } else if (requireAll) {
    out.status = &#39;AVAILABLE&#39;;
  }
  return out;
}

function listRooms({ building, minSeats } = {}) {
  let result = [...rooms];
  if (building) {
    const b = String(building).trim().toLowerCase();
    result = result.filter((r) =&gt; r.building.toLowerCase() === b);
  }
  if (minSeats !== undefined &amp;&amp; minSeats !== null &amp;&amp; minSeats !== &#39;&#39;) {
    const min = Number(minSeats);
    if (Number.isNaN(min)) throw new HttpError(400, &#39;minSeats must be a valid number&#39;);
    result = result.filter((r) =&gt; r.seats &gt;= min);
  }
  return result.sort((a, b) =&gt; a.code.localeCompare(b.code));
}

function findRoomByCode(code) { return rooms.find((r) =&gt; r.code === normalizeCode(code)) || null; }

function createRoom(payload) {
  const code = normalizeCode(payload.code);
  if (!code) throw new HttpError(400, &#39;code is required&#39;);
  if (findRoomByCode(code)) throw new HttpError(409, &#96;Room &#36;{code} already exists&#96;);
  const created = { code, ...validateFields(payload, { requireAll: true }) };
  rooms.push(created);
  return created;
}

function replaceRoom(code, payload) {
  const key = normalizeCode(code);
  const idx = rooms.findIndex((r) =&gt; r.code === key);
  if (idx === -1) throw new HttpError(404, &#39;Room not found&#39;);
  const replaced = { code: key, ...validateFields(payload, { requireAll: true }) };
  rooms[idx] = replaced;
  return replaced;
}

function patchRoom(code, payload) {
  const key = normalizeCode(code);
  const idx = rooms.findIndex((r) =&gt; r.code === key);
  if (idx === -1) throw new HttpError(404, &#39;Room not found&#39;);
  const fields = validateFields(payload, { requireAll: false });
  if (Object.keys(fields).length === 0) throw new HttpError(400, &#39;At least one updatable field is required&#39;);
  const updated = { ...rooms[idx], ...fields };
  rooms[idx] = updated;
  return updated;
}

function deleteRoom(code) {
  const key = normalizeCode(code);
  const idx = rooms.findIndex((r) =&gt; r.code === key);
  if (idx === -1) throw new HttpError(404, &#39;Room not found&#39;);
  rooms.splice(idx, 1);
  return key;
}

async function buildDiskReport() {
  const raw = await fs.promises.readFile(DATA_FILE, &#39;utf8&#39;);
  const diskRooms = JSON.parse(raw);
  const byBuilding = {};
  let totalSeats = 0;
  for (const r of diskRooms) {
    totalSeats += r.seats;
    byBuilding[r.building] = (byBuilding[r.building] || 0) + 1;
  }
  return { totalRooms: diskRooms.length, totalSeats, byBuilding };
}

module.exports = { loadRooms, listRooms, findRoomByCode, createRoom, replaceRoom, patchRoom, deleteRoom, buildDiskReport };</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// server.js (Lời giải đầy đủ HTTP server thuần Node.js)</span>
const http = require(&#39;node:http&#39;);
const fs = require(&#39;node:fs&#39;);
const path = require(&#39;node:path&#39;);
const { HttpError, sendJson, readJsonBody } = require(&#39;./lib/httpHelpers&#39;);
const roomStore = require(&#39;./lib/roomStore&#39;);

const PUBLIC_DIR = path.resolve(__dirname, &#39;public&#39;);

async function handleRequest(req, res) {
  const parsed = new URL(req.url, &#39;http://localhost&#39;);
  const pathname = parsed.pathname;
  const method = req.method;

  if (method === &#39;GET&#39; &amp;&amp; pathname === &#39;/api/health&#39;) {
    return sendJson(res, 200, { status: &#39;ok&#39;, runtime: &#39;node&#39;, mode: &#39;pure-http&#39; });
  }

  <span class="tok-comment">// Route tĩnh BẮT BUỘC đặt trước route động /api/rooms/:code</span>
  if (method === &#39;GET&#39; &amp;&amp; pathname === &#39;/api/rooms/report&#39;) {
    const report = await roomStore.buildDiskReport();
    return sendJson(res, 200, report);
  }

  if (pathname === &#39;/api/rooms&#39;) {
    if (method === &#39;GET&#39;) {
      const items = roomStore.listRooms({
        building: parsed.searchParams.get(&#39;building&#39;),
        minSeats: parsed.searchParams.get(&#39;minSeats&#39;),
      });
      return sendJson(res, 200, { total: items.length, items });
    }
    if (method === &#39;POST&#39;) {
      const body = await readJsonBody(req);
      const created = roomStore.createRoom(body);
      return sendJson(res, 201, created);
    }
    return sendJson(res, 405, { error: &#96;Method &#36;{method} not allowed on /api/rooms&#96; });
  }

  const roomMatch = pathname.match(/^&#92;/api&#92;/rooms&#92;/([^/]+)$/);
  if (roomMatch) {
    const code = decodeURIComponent(roomMatch[1]);
    if (method === &#39;GET&#39;) {
      const room = roomStore.findRoomByCode(code);
      if (!room) throw new HttpError(404, &#39;Room not found&#39;);
      return sendJson(res, 200, room);
    }
    if (method === &#39;PUT&#39;) {
      return sendJson(res, 200, roomStore.replaceRoom(code, await readJsonBody(req)));
    }
    if (method === &#39;PATCH&#39;) {
      return sendJson(res, 200, roomStore.patchRoom(code, await readJsonBody(req)));
    }
    if (method === &#39;DELETE&#39;) {
      return sendJson(res, 200, { deleted: roomStore.deleteRoom(code) });
    }
    return sendJson(res, 405, { error: &#96;Method &#36;{method} not allowed&#96; });
  }

  if (method === &#39;GET&#39; &amp;&amp; pathname === &#39;/api/files&#39;) {
    const name = parsed.searchParams.get(&#39;name&#39;);
    if (!name) throw new HttpError(400, &#39;Query parameter &quot;name&quot; is required&#39;);
    const targetPath = path.resolve(PUBLIC_DIR, name);
    if (!targetPath.startsWith(PUBLIC_DIR + path.sep)) {
      throw new HttpError(403, &#39;Access denied: invalid file path&#39;);
    }
    let stat;
    try { stat = await fs.promises.stat(targetPath); } catch { throw new HttpError(404, &#39;File not found&#39;); }
    if (!stat.isFile()) throw new HttpError(404, &#39;File not found&#39;);

    const stream = fs.createReadStream(targetPath);
    stream.on(&#39;open&#39;, () =&gt; {
      res.writeHead(200, {
        &#39;Content-Type&#39;: &#39;text/plain; charset=utf-8&#39;,
        &#39;Content-Length&#39;: stat.size,
      });
      stream.pipe(res);
    });
    stream.on(&#39;error&#39;, () =&gt; {
      if (!res.headersSent) sendJson(res, 500, { error: &#39;Failed to read file&#39; });
      else res.destroy();
    });
    return;
  }

  return sendJson(res, 404, { error: &#39;Route not found&#39; });
}

const server = http.createServer((req, res) =&gt; {
  handleRequest(req, res).catch((err) =&gt; {
    if (res.headersSent) { res.end(); return; }
    if (err instanceof HttpError) {
      if (err.statusCode === 413) {
        res.once(&#39;finish&#39;, () =&gt; req.destroy());
        return sendJson(res, 413, { error: err.message }, { Connection: &#39;close&#39; });
      }
      return sendJson(res, err.statusCode, { error: err.message });
    }
    sendJson(res, 500, { error: &#39;Internal server error&#39; });
  });
});

async function start() {
  const count = await roomStore.loadRooms();
  const port = Number(process.env.PORT || 9999);
  server.listen(port, &#39;127.0.0.1&#39;, () =&gt; {
    console.log(&#96;LabFlow pure-HTTP server ready (&#36;{count} rooms loaded)&#96;);
  });
}
start().catch((err) =&gt; { console.error(&#39;Failed to start server:&#39;, err.message); process.exit(1); });</code></pre>

<div class="out">ALL PASSED: 10/10</div>
<p><strong>Vì sao mỗi quyết định lại quan trọng:</strong> (1) Chờ <code>await roomStore.loadRooms()</code> xong <em>trước</em> khi gọi <code>server.listen()</code> bảo đảm không bao giờ có request nào đọc phải mảng rỗng lúc khởi động. (2) Gom toàn bộ lỗi <code>HttpError</code> về một <code>.catch()</code> duy nhất bảo đảm JSON hỏng, dữ liệu sai hay thiếu tệp luôn trả JSON gọn sạch, không lộ stack trace và không làm sập Node vì unhandled rejection. (3) Từ chối ngay stream quá cỡ trong <code>req.on(&#39;data&#39;)</code> kèm <code>Connection: &#39;close&#39;</code> + <code>req.destroy()</code> sau sự kiện <code>finish</code> chặn đứng luồng chunked DoS, và dời <code>res.writeHead(200)</code> vào <code>stream.on(&#39;open&#39;)</code> giữ cho <code>stream.on(&#39;error&#39;)</code> vẫn trả được JSON <code>500</code> gọn gàng.</p>
</details>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li><strong>1. Lưu lại thay đổi xuống <code>data/rooms.json</code> an toàn:</strong> Sau mỗi lệnh <code>POST</code>, <code>PUT</code>, <code>PATCH</code> hoặc <code>DELETE</code>, ghi mảng mới ra tệp tạm (<code>rooms.json.tmp</code>) bằng <code>fs.promises.writeFile</code> rồi đổi tên nguyên tử bằng <code>fs.promises.rename</code>. <em>Đạt khi:</em> tắt và bật lại <code>server.js</code> vẫn còn phòng vừa tạo bằng <code>POST</code>, và ghi liên tiếp không làm hỏng tệp JSON.</li>
<li><strong>2. Thêm nhật ký request và bộ nhớ đệm ETag / <code>304 Not Modified</code>:</strong> Ghi log <code>METHOD PATH STATUS</code> bằng sự kiện <code>res.on(&#39;finish&#39;, ...)</code>, đồng thời tính header <code>ETag</code> cho <code>GET /api/rooms</code> để client gửi kèm <code>If-None-Match</code> trùng khớp nhận về <code>304 Not Modified</code> không có body (như đã học ở Slot 2.2!). <em>Đạt khi:</em> lần gọi <code>curl -H &#34;If-None-Match: ...&#34;</code> thứ hai trả <code>304</code> cho tới khi dữ liệu thay đổi.</li>
<li><strong>3. Tắt server êm ái (graceful shutdown) với <code>SIGINT</code> / <code>SIGTERM</code>:</strong> Lắng nghe <code>process.on(&#39;SIGTERM&#39;, ...)</code> và gọi <code>server.close()</code> để các request đang chạy dở kịp kết thúc trước khi tiến trình thoát. <em>Đạt khi:</em> nhấn <code>Ctrl+C</code> in ra thông báo đóng cổng gọn gàng thay vì cắt ngang luồng tải tệp đang chạy.</li>
</ul>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Khi đi thực tập OJT (chẳng hạn tại đội back-end FPT Software), bạn sẽ code bằng Express hoặc NestJS chứ hiếm khi viết <code>node:http</code> trần — nhưng gần như mọi sự cố hiệu năng (một đoạn parse JSON hay regex đồng bộ nặng làm treo cả event loop) và mọi lỗi kiểm toán bảo mật (Path Traversal, thiếu giới hạn kích thước body) đều quy về đúng những nền tảng Node bạn vừa tự tay sửa xong.</p>
<ul>
<li><strong>Câu 1: &#34;Node.js chỉ có một luồng, làm sao nó chịu được hàng nghìn người dùng đồng thời và thứ gì làm nó chết cứng?&#34;</strong><br><em>Trả lời mẫu:</em> &#34;JavaScript chạy trên một luồng chính, còn các tác vụ I/O chậm (mạng, đọc đĩa, truy vấn CSDL) được giao cho hệ điều hành và thread pool của libuv xử lý nền. Event loop nhặt callback lên chạy khi I/O xong. Thứ làm nó chết cứng là tác vụ nặng CPU chạy đồng bộ hoặc gọi API đồng bộ như <code>fs.readFileSync</code> trên luồng chính — vì không có gì khác chạy được cho tới khi lệnh đó xong, làm đơ cả route không liên quan như <code>/api/health</code>.&#34;</li>
<li><strong>Câu 2: &#34;Vì sao <code>Promise.resolve().then(...)</code> chạy trước <code>setTimeout(..., 0)</code>?&#34;</strong><br><em>Trả lời mẫu:</em> &#34;Callback của Promise đã resolve đi vào hàng đợi microtask (vi tác vụ). Node rút cạn hoàn toàn hàng đợi microtask ngay sau khi call stack hiện tại rỗng, trước khi chuyển sang pha kế tiếp của event loop như pha timers (<code>setTimeout</code>).&#34;</li>
<li><strong>Câu 3: &#34;Khác biệt thực tế giữa <code>PUT</code> và <code>PATCH</code> là gì, và những method HTTP nào có tính lũy đẳng (idempotent)?&#34;</strong><br><em>Trả lời mẫu:</em> &#34;<code>PUT</code> thay thế toàn bộ tài nguyên bằng payload gửi lên (trường tuỳ chọn không gửi sẽ bị đặt lại mặc định), còn <code>PATCH</code> chỉ sửa riêng các trường được gửi. <code>GET</code>, <code>PUT</code> và <code>DELETE</code> là lũy đẳng — gọi lặp lại nhiều lần cho trạng thái server y như gọi một lần — còn <code>POST</code> không lũy đẳng vì gọi lặp sẽ tạo nhiều bản ghi (hoặc trả <code>409</code> khi có ràng buộc duy nhất).&#34;</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Event Loop (Vòng lặp sự kiện)</span><span class="v">Vòng lặp của libuv theo dõi các tác vụ I/O đã xong và đẩy callback lên chạy mỗi khi call stack đơn luồng rỗng.</span></div>
<div class="kv"><span class="k">Microtask Queue (Hàng đợi vi tác vụ)</span><span class="v">Hàng đợi ưu tiên cao cho <code>Promise.then</code> / phần sau <code>await</code>, luôn chạy cạn trước khi sang pha timer.</span></div>
<div class="kv"><span class="k">Non-blocking I/O (Nhập/xuất không chặn)</span><span class="v">Khởi chạy lệnh đọc đĩa/mạng mà không làm đứng luồng chính, nhận kết quả sau qua callback hoặc Promise.</span></div>
<div class="kv"><span class="k">CommonJS (CJS — Mô-đun cổ điển)</span><span class="v">Hệ thống module kinh điển của Node dùng <code>require()</code> và <code>module.exports</code> (mặc định trong bộ khung PE SDN302).</span></div>
<div class="kv"><span class="k">Idempotent (Tính lũy đẳng)</span><span class="v">Tính chất của <code>GET</code>, <code>PUT</code>, <code>DELETE</code>: gửi lặp cùng một request nhiều lần vẫn giữ trạng thái cuối cùng của server y như một lần.</span></div>
<div class="kv"><span class="k">Stream (Luồng dữ liệu)</span><span class="v">Xử lý dữ liệu nối tiếp từng mẩu (chunk) — dùng để đọc body HTTP và đẩy tệp xuống client mà không nạp trọn vào RAM.</span></div>
<div class="kv"><span class="k">Path Traversal (Vượt thư mục trái phép)</span><span class="v">Kiểu tấn công chèn <code>../</code> vào tham số tên tệp để thoát khỏi thư mục công khai và đọc trộm tệp bí mật trên server.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Node.js chạy JavaScript trên một luồng duy nhất với event loop của libuv: vòng lặp nặng CPU đồng bộ hoặc <code>fs.readFileSync</code> trong request handler sẽ đóng băng mọi người dùng khác.</li>
<li>Hàng đợi microtask (<code>Promise.then</code>) luôn chạy trước <code>setTimeout(..., 0)</code>, và bên trong callback I/O thì <code>setImmediate</code> luôn chạy trước <code>setTimeout(..., 0)</code>.</li>
<li>Tách mã Node thuần thành các module CommonJS (<code>lib/httpHelpers.js</code>, <code>lib/roomStore.js</code>) giúp mã sạch và tạo đà cho kiến trúc MVC ở Chương 4.</li>
<li>Một HTTP server thuần an toàn luôn tách URL bằng <code>new URL()</code>, đặt route tĩnh trước route động, bọc handler <code>async</code> trong <code>.catch()</code> để mọi nhánh đều gọi <code>res.end()</code>, ngắt sớm stream JSON vượt trần (<code>400</code>/<code>413</code>), và bảo vệ tải tệp bằng <code>path.resolve</code> + <code>path.sep</code> + stream trong sự kiện <code>open</code>.</li>
<li>Sau khi tự tay cảm nhận lượng mã thủ công của <code>node:http</code> trần, bạn đã sẵn sàng bước sang <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-1-express-routing">Chương 2 — Express routing</a> và <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-2-middleware">middleware</a> để thấy framework rút gọn mọi thứ ra sao.</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/http.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js — Module HTTP</span><span class="lc-sub">Tra cứu chuẩn cho http.createServer, luồng IncomingMessage, mã trạng thái và res.end().</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/fs.html" target="_blank" rel="noopener">
  <span class="lc-ico">📂</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js — File System (fs &amp; fs.promises)</span><span class="lc-sub">Hướng dẫn chuẩn về fs.promises không chặn, fs.createReadStream và vì sao tránh hàm Sync trên server.</span></span>
</a>
<a class="link-card" href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Khoá Node.js (Courses) — Chặn Event Loop: đo bằng số thật</span><span class="lc-sub">Đi sâu hơn với phép đo độ trễ thật cho thấy một handler đồng bộ kéo chậm p99 của cả API thế nào.</span></span>
</a>
<a class="link-card" href="/courses/api-design/learn?lessonSlug=api-1-2-phuong-thuc">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Khoá API &amp; System Design (Courses) — Phương thức HTTP, Safe &amp; Idempotent</span><span class="lc-sub">So sánh sâu cam kết của GET, POST, PUT, PATCH, DELETE cho API production và phỏng vấn.</span></span>
</a>
</div>
`,
};
