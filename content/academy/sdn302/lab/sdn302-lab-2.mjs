/**
 * server-side-development-nodejs-express-mongodb — 🧪 Lab 2 — LabFlow Express 5 API: Routers, 5 Middleware Types & 4-Bug Rescue / 🧪 Lab 2 — Nâng cấp LabFlow lên Express 5: Router, 5 loại Middleware và Giải cứu 4 lỗi
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-sdn302/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/sdn302-lab-2.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T22:27.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-sdn302/chay/sdn302-lab-2/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 2 — LabFlow Express 5 API: Routers, 5 Middleware Types & 4-Bug Rescue|||🧪 Lab 2 — Nâng cấp LabFlow lên Express 5: Router, 5 loại Middleware và Giải cứu 4 lỗi",
  slug: "sdn302-lab-2",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay nâng cấp API đặt phòng LabFlow từ Node thuần sang Express 5 theo cấu trúc Generator (bin/www + app.js): tách Router theo tài nguyên, lắp đủ 5 loại middleware, tái hiện và vá 4 lỗi thật (thứ tự express.json, /:code nuốt /search, quên next(), error handler thiếu tham số) và tự chấm theo rubric 10 điểm.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Hands-on Lab 2 · Express 5 Routing &amp; Middleware</span>
<h2>Upgrade LabFlow to Express 5: Resource Routers, 5 Middleware Types, and Rescuing 4 Production Bugs</h2>
<p class="lead">In Chapter 1, you felt how tedious it is to match URLs with manual <code>if/else</code> blocks and stream JSON chunks by hand in pure <code>node:http</code>. In this lab, you upgrade the <strong>LabFlow</strong> campus lab-booking API to <strong>Express 5</strong> using the Express Generator folder structure (<code>bin/www</code> + <code>app.js</code>), build two modular resource Routers, wire all five middleware categories, and rescue four classic Express bugs that crash, swallow routes, hang requests, and leak HTML stack traces.</p>

<h3>🎬 Scenario</h3>
<p>Your SWP391 team is starting Sprint 1 of <strong>LabFlow</strong> — moving Sprint 0&#39;s pure-Node server (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-lab-1">Lab 1</a>) onto Express 5 before adding MongoDB in Chapter 3. A teammate scaffolded the new Express codebase in Express Generator layout (<code>bin/www</code>, <code>app.js</code>, <code>routes/</code>, <code>middleware/</code>, <code>public/</code>) and pushed a draft before standup. QA immediately ran a smoke test and filed an urgent ticket reporting <strong>four classic Express bugs</strong>:</p>
<ul>
<li><strong>Bug 1 (Body parser mounted too late):</strong> Sending JSON to <code>POST /api/rooms</code> returns <code>500</code> with <code>req.body is undefined</code> because <code>express.json()</code> is registered <em>after</em> <code>/api/rooms</code>.</li>
<li><strong>Bug 2 (Dynamic route swallows static route):</strong> Calling <code>GET /api/rooms/search?q=AI</code> returns <code>404 {"error":"Room not found","paramCode":"search"}</code> because <code>/:code</code> was declared above <code>/search</code>.</li>
<li><strong>Bug 3 (Missing <code>next()</code> freezes authorized calls):</strong> Calling <code>DELETE /api/rooms/DE-102</code> with a valid <code>x-api-key</code> header hangs forever until the client times out because <code>requireStaffKey</code> never hands control to the next handler.</li>
<li><strong>Bug 4 (3-parameter error handler skipped by Express):</strong> Calling <code>GET /api/bookings/abc</code> bypasses <code>middleware/errorHandler.js</code> completely and leaks Express&#39;s default <code>text/html</code> stack trace page to API clients because the function forgot its 4th parameter <code>next</code>.</li>
</ul>
<p><strong>Estimated time:</strong> 65–85 minutes (ideal pacing for the 85-minute SDN302 Practical Exam). This lab practises every Chapter 2 lesson:
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-3-1-expressjs">Slot 3.1 — ExpressJS (official slides)</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-1-express-routing">Deep-dive 2.1 — Express routing, Router &amp; Generator traps</a>, and
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-2-middleware">Deep-dive 2.2 — Middleware: the heart of Express</a>.
In <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-1-mongodb-crud">Chapter 3</a>, MongoDB &amp; <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-2-mongoose">Mongoose</a> will replace our in-memory <code>data/store.js</code> array; full MVC separation (controllers/services/EJS) comes in <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-1-rest-mvc">Chapter 4</a>; and real bcrypt + JWT authentication comes in <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-2-jwt-cors">Chapter 5</a> (here we use a simple <code>x-api-key</code> header solely to practise route-level auth middleware).</p>

<div class="callout ok"><p><strong>Everyday mental models for Chapter 2:</strong> Picture an Express <strong>middleware chain</strong> as <em>sequential security checkpoints at an office building entrance</em>: the front gate logs every visitor (<code>morgan</code>), reception issues a visitor badge number (<code>requestLogger</code> setting <code>X-Request-Id</code>), the bag scanner parses JSON luggage (<code>express.json()</code>), and the elevator lobby points visitors to the right floor. If any guard checks a badge and forgets to wave the guest through (forgets <code>next()</code>), that visitor stands frozen at the gate forever! An <strong><code>express.Router()</code></strong> is the <em>floor directory sign</em>: the lobby (<code>app.js</code>) only says &ldquo;Rooms → Floor 2, Bookings → Floor 3&rdquo; instead of cramming 1,000 lines into one file. And a <strong>4-parameter error handler</strong> <code>(err, req, res, next)</code> is the <em>emergency clinic</em> at the end of the corridor: Express spots it strictly by its 4-badge uniform (<code>fn.length === 4</code>) — drop <code>next</code> and Express walks straight past it during an emergency.</p></div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Entrypoint &amp; Client (bin/www)</span><span class="lz-v"><code>bin/www</code> creates the HTTP server on <code>PORT || 9999</code> and passes requests into the exported <code>app</code> — keeping <code>app.js</code> importable without binding a port.</span></div>
<div class="lz-layer"><span class="lz-k">2. Third-party &amp; App-level Middleware</span><span class="lz-v"><code>morgan(&#39;:method :url :status&#39;)</code> logs HTTP traffic; custom <code>requestLogger</code> attaches <code>X-Request-Id</code> and logs completion on <code>res.on(&#39;finish&#39;)</code>.</span></div>
<div class="lz-layer"><span class="lz-k">3. Built-in Middleware</span><span class="lz-v"><code>express.json({ limit: &#39;16kb&#39; })</code> parses JSON payloads safely (rejecting &gt;16 KB with 413); <code>express.static(public)</code> serves <code>/lab-rules.txt</code>.</span></div>
<div class="lz-layer"><span class="lz-k">4. Resource Routers (Router-level)</span><span class="lz-v"><code>/api/rooms</code> (<code>router.param(&#39;code&#39;)</code>, static <code>/search</code> &amp; <code>/stats</code> before <code>/:code</code>, <code>requireStaffKey</code>, <code>validateRoomBody</code>) and <code>/api/bookings</code> (<code>wrapAsync</code>, slot conflict 409).</span></div>
<div class="lz-layer"><span class="lz-k">5. 404 Catch-all &amp; 4-arg Error Handler</span><span class="lz-v">Express 5-safe <code>app.use((req, res) =&gt; ...)</code> returns JSON 404; 4-parameter <code>errorHandler(err, req, res, next)</code> formats 400, 413, 4xx, and safe 500 JSON without leaking stack traces.</span></div>
</div>

<div class="note-ct"><p><strong>Real-world connection (cuongthai.com &amp; security):</strong> On <strong>cuongthai.com</strong>, Cloudflare sits in front of nginx and Express and cuts off any request that stalls past ~100–125 seconds (error <code>524</code>) — so forgetting <code>next()</code> (Bug 3) turns an authorized route into a live 524 outage. Likewise, after the <strong>02/07/2026</strong> incident where an old build missed mounting <code>/api/v1/gifs</code> and returned <code>404</code> in production, cuongthai.com added an automated post-deploy smoke test — the exact habit you practise with <code>verify.mjs</code> in Task 6. From a security standpoint, leaking HTML stack traces (Bug 4) reveals internal server paths and Express versions to attackers, while omitting <code>{ limit: &#39;16kb&#39; }</code> lets an attacker send multi-megabyte JSON bodies to exhaust server RAM (Denial of Service).</p></div>

<h3>🎯 Goals and done-when</h3>
<p>After completing this lab by hand, you will be able to:</p>
<ul>
<li>Explain and work inside an Express Generator-style codebase (<code>bin/www</code> separated from <code>app.js</code>, resource files under <code>routes/</code>, reusable checks under <code>middleware/</code>, static files under <code>public/</code>).</li>
<li>Design modular <code>express.Router()</code> APIs with query filtering, static routes ordered before dynamic <code>:param</code> routes, <code>router.param()</code> normalization, and clear REST semantics (<code>POST</code> 201/409, <code>PUT</code> full replace vs <code>PATCH</code> partial update, <code>DELETE</code> 200/404).</li>
<li>Wire all five Express middleware categories in the right top-to-bottom order: built-in (<code>express.json</code>, <code>express.static</code>), third-party (<code>morgan</code>), application-level (<code>requestLogger</code>), router/route-level (<code>router.param</code>, <code>requireStaffKey</code>, <code>validateRoomBody</code>), and 4-parameter error-handling (<code>errorHandler</code>).</li>
<li>Diagnose and fix four real Express failure modes — and handle Express 5 vs Express 4 differences (<code>app.all(&#39;*&#39;)</code> throwing at startup in Express 5, and wrapping async handlers with <code>wrapAsync</code> so code stays safe across both Express 4 and 5).</li>
<li>Verify an entire Express API automatically with a 12-check script on port <code>9999</code> and keep your project folder clean for SDN302 PE submission.</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when:</strong></p><ul><li>You reproduce all 4 bugs on the starter app using <code>npm run diagnose</code> before editing any code.</li><li>All 4 bugs are fixed, both <code>/api/rooms</code> and <code>/api/bookings</code> routers are complete, and <code>morgan</code> + <code>requestLogger</code> + JSON 404 + 4-arg <code>errorHandler</code> work together cleanly.</li><li><code>npm run verify</code> prints <code>ALL PASSED: 12/12</code> against your running server on port <code>9999</code>.</li><li>You confirm <code>app.js</code> exports a function without listening and understand why <code>app.all(&#39;*&#39;)</code> throws on Express 5.</li></ul></div>

<h3>🧰 Setup</h3>
<p><strong>Prerequisites:</strong> Node.js 22 LTS or newer, plus a terminal (and optionally <code>curl</code> or Postman). <em>Authoring environment note:</em> all sample outputs below were captured by running the real starter and solution code on macOS arm64, Node.js <code>v26.8.1</code>, <code>express@5.3.0</code>, and <code>morgan@1.12.1</code> on isolated temporary ports; on your machine, <code>bin/www</code> defaults to <code>process.env.PORT || 9999</code> (FPTU Practical Exam convention — you can override it with <code>PORT=3000 npm start</code>). No MongoDB is needed yet — Chapter 2 keeps data in <code>data/store.js</code> until Chapter 3 introduces MongoDB.</p>

<p><strong>Step 1 — Check Node.js and build the entire starter project in one command:</strong> Copy and run the single block below to create <code>labflow-lab2/</code> with all 15 starter files (including the 4 intentional bugs you will diagnose in Task 1). <strong>Windows users:</strong> This block uses POSIX shell commands (<code>mkdir -p</code> and <code>cat &gt; ... &lt;&lt;&#39;EOF&#39;</code>), so run it inside <strong>Git Bash</strong> or <strong>WSL</strong> (not <code>cmd.exe</code> or PowerShell):</p>
<pre><code class="language-bash"># Create the entire Lab 2 starter project (15 files) in one go
mkdir -p labflow-lab2/bin labflow-lab2/data labflow-lab2/middleware labflow-lab2/public labflow-lab2/routes
cd labflow-lab2

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "labflow-lab2-express",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "start": "node bin/www",
    "diagnose": "node diagnose.mjs",
    "verify": "node verify.mjs"
  },
  "dependencies": {
    "express": "^5.0.0",
    "morgan": "^1.10.0"
  }
}
EOF

cat &gt; bin/www &lt;&lt;'EOF'
#!/usr/bin/env node
// Express Generator-style entrypoint: keeps server listening separate from app.js
const http = require('node:http');
const app = require('../app');

const port = Number(process.env.PORT) || 9999;
app.set('port', port);

const server = http.createServer(app);
server.listen(port, () =&gt; {
  console.log('LabFlow Express API listening on port ' + port);
});
EOF

cat &gt; app.js &lt;&lt;'EOF'
// Starter app.js (Express Generator style — exports app without calling listen())
// Contains INTENTIONAL BUG 1: express.json() is mounted AFTER /api/rooms!
const express = require('express');
const path = require('node:path');
const morgan = require('morgan');

const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const roomsRouter = require('./routes/rooms');
const bookingsRouter = require('./routes/bookings');

const app = express();

// Third-party logger (compact deterministic format without timestamps)
if (process.env.DISABLE_MORGAN !== '1') {
  app.use(morgan(':method :url :status'));
}

// Custom application-level middleware
app.use(requestLogger);

// Health endpoint
app.get('/api/health', (req, res) =&gt; {
  res.json({ status: 'ok', service: 'labflow-express' });
});

// BUG 1 (Task 2): /api/rooms is mounted BEFORE express.json(), so req.body is undefined!
app.use('/api/rooms', roomsRouter);

// Built-in body parser placed TOO LATE for /api/rooms
app.use(express.json({ limit: '16kb' }));

// TODO (Task 2): Serve static files from ./public using express.static(path.join(__dirname, 'public'))

// Second resource router
app.use('/api/bookings', bookingsRouter);

// TODO (Task 5): Add JSON 404 catch-all middleware (do NOT use Express 4's app.all('*') on Express 5!)

// BUG 4 (Task 2 &amp; 5): errorHandler in middleware/errorHandler.js only has 3 params!
app.use(errorHandler);

module.exports = app;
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

cat &gt; data/store.js &lt;&lt;'EOF'
// In-memory store for Chapter 2 (MongoDB + Mongoose replace this array in Chapter 3)
const fs = require('node:fs');
const path = require('node:path');

const ROOMS_FILE = path.join(__dirname, 'rooms.json');

function loadSeedRooms() {
  return JSON.parse(fs.readFileSync(ROOMS_FILE, 'utf8'));
}

let rooms = loadSeedRooms();
let nextBookingId = 3;
let bookings = [
  { id: 1, roomCode: 'AL-301', studentId: 'SE180101', slot: '2026-12-10-SLOT1', purpose: 'SDN302 Lab 2 practice' },
  { id: 2, roomCode: 'BE-204', studentId: 'SE180205', slot: '2026-12-10-SLOT2', purpose: 'SWP391 Sprint 1 review' },
];

function getRooms() {
  return rooms;
}

function findRoom(code) {
  const key = String(code || '').trim().toUpperCase();
  return rooms.find((r) =&gt; r.code === key) || null;
}

function addRoom(room) {
  rooms.push(room);
  return room;
}

function replaceRoom(code, updated) {
  const key = String(code || '').trim().toUpperCase();
  const idx = rooms.findIndex((r) =&gt; r.code === key);
  if (idx === -1) return null;
  rooms[idx] = updated;
  return rooms[idx];
}

function patchRoom(code, fields) {
  const room = findRoom(code);
  if (!room) return null;
  Object.assign(room, fields);
  return room;
}

function deleteRoom(code) {
  const key = String(code || '').trim().toUpperCase();
  const idx = rooms.findIndex((r) =&gt; r.code === key);
  if (idx === -1) return null;
  return rooms.splice(idx, 1)[0];
}

function getBookings() {
  return bookings;
}

function findBooking(id) {
  return bookings.find((b) =&gt; b.id === id) || null;
}

function hasSlotConflict(roomCode, slot) {
  const key = String(roomCode || '').trim().toUpperCase();
  return bookings.some((b) =&gt; b.roomCode === key &amp;&amp; b.slot === slot);
}

function addBooking(data) {
  const created = {
    id: nextBookingId++,
    roomCode: String(data.roomCode).trim().toUpperCase(),
    studentId: String(data.studentId).trim().toUpperCase(),
    slot: String(data.slot).trim(),
    purpose: data.purpose ? String(data.purpose).trim() : 'Lab practice',
  };
  bookings.push(created);
  return created;
}

function deleteBooking(id) {
  const idx = bookings.findIndex((b) =&gt; b.id === id);
  if (idx === -1) return null;
  return bookings.splice(idx, 1)[0];
}

module.exports = {
  getRooms,
  findRoom,
  addRoom,
  replaceRoom,
  patchRoom,
  deleteRoom,
  getBookings,
  findBooking,
  hasSlotConflict,
  addBooking,
  deleteBooking,
};
EOF

cat &gt; public/lab-rules.txt &lt;&lt;'EOF'
LABFLOW CAMPUS LAB RULES
1. Book a room before entering and check in on time.
2. Do not unplug Oscilloscopes or GPU Workstations without permission.
3. Turn off AC and projector before leaving.
EOF

cat &gt; middleware/httpError.js &lt;&lt;'EOF'
// Shared HTTP error class + async wrapper (safe on both Express 4 and Express 5)
class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.status = statusCode;
  }
}

function wrapAsync(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = { HttpError, wrapAsync };
EOF

cat &gt; middleware/requestLogger.js &lt;&lt;'EOF'
// Task 5 starter: custom application-level logger + request id middleware
let counter = 0;

function requestLogger(req, res, next) {
  // TODO (Task 5): Increment counter, set req.requestId = 'req-' + counter,
  // set response header 'X-Request-Id', log "[REQ] METHOD URL -&gt; STATUS" on res 'finish',
  // and call next().
  next();
}

module.exports = requestLogger;
EOF

cat &gt; middleware/requireStaffKey.js &lt;&lt;'EOF'
// Starter with INTENTIONAL BUG 3: forgets next() when key is valid -&gt; request hangs!
// DEMO ONLY: real secrets must NEVER be hardcoded as fallbacks in source code;
// in real projects / PE, read strictly from process.env (.env, gitignored) with NO fallback.
const EXPECTED_KEY = process.env.STAFF_API_KEY || 'labflow-staff-2026';

function requireStaffKey(req, res, next) {
  const key = req.headers['x-api-key'];
  if (!key || key !== EXPECTED_KEY) {
    return res.status(401).json({ error: 'Unauthorized: missing or invalid x-api-key' });
  }
  req.staff = { role: 'STAFF' };
  // BUG 3 (Task 2): Missing next()! Authorized requests hang forever until timeout.
}

module.exports = requireStaffKey;
EOF

cat &gt; middleware/validateRoom.js &lt;&lt;'EOF'
// Task 3 starter: router-level validation middleware for POST/PUT room payloads
const { HttpError } = require('./httpError');

const VALID_STATUSES = ['AVAILABLE', 'MAINTENANCE'];

function validateRoomBody(requireCode) {
  return function checkRoom(req, res, next) {
    // TODO (Task 3): Validate req.body is a plain object; check code (when requireCode=true),
    // name (non-empty string), building (non-empty string), seats (integer 1..200),
    // optional status in VALID_STATUSES, optional equipment array.
    // Call next(new HttpError(400, ...)) on invalid input, or next() when valid.
    next();
  };
}

module.exports = { validateRoomBody, VALID_STATUSES };
EOF

cat &gt; middleware/errorHandler.js &lt;&lt;'EOF'
// Starter with INTENTIONAL BUG 4: only 3 params (err, req, res) instead of 4!
// Express checks fn.length === 4 to recognize an error-handling middleware.
// Because &#96;next&#96; is missing, Express skips this function and leaks HTML stack traces.
function errorHandler(err, req, res) {
  // TODO (Task 2 &amp; Task 5):
  // 1) Add the 4th parameter &#96;next&#96; so Express recognizes this as an error handler.
  // 2) Return 400 JSON for malformed JSON (err instanceof SyntaxError &amp;&amp; err.status === 400 &amp;&amp; 'body' in err).
  // 3) Return 413 JSON for oversized payloads (err.type === 'entity.too.large' || err.status === 413).
  // 4) Return err.statusCode for HttpError, or 500 JSON without leaking err.stack.
  res.status(err.statusCode || 500).json({ error: err.message || 'Internal Server Error' });
}

module.exports = errorHandler;
EOF

cat &gt; routes/rooms.js &lt;&lt;'EOF'
// Starter with INTENTIONAL BUG 2: /:code is registered BEFORE /search and /stats!
const express = require('express');
const store = require('../data/store');
const requireStaffKey = require('../middleware/requireStaffKey');
const { validateRoomBody } = require('../middleware/validateRoom');
const { HttpError } = require('../middleware/httpError');

const router = express.Router();

// GET /api/rooms (TODO Task 3: support ?building=, ?status=, ?minSeats= filters)
router.get('/', (req, res) =&gt; {
  res.json({ total: store.getRooms().length, data: store.getRooms() });
});

// BUG 2 (Task 2): Dynamic /:code placed BEFORE static /search and /stats!
router.get('/:code', (req, res) =&gt; {
  const room = store.findRoom(req.params.code);
  if (!room) {
    return res.status(404).json({ error: 'Room not found', paramCode: req.params.code });
  }
  res.json(room);
});

// Unreachable in starter because /:code above swallows /search!
router.get('/search', (req, res) =&gt; {
  const q = String(req.query.q || '').trim().toLowerCase();
  const matches = store.getRooms().filter((r) =&gt; r.name.toLowerCase().includes(q));
  res.json({ query: q, total: matches.length, data: matches });
});

// TODO (Task 3): Add GET /stats BEFORE /:code

// Starter POST /api/rooms (hits BUG 1 because express.json() is mounted AFTER routes in app.js)
router.post('/', (req, res) =&gt; {
  if (!req.body) {
    return res.status(500).json({
      error: 'req.body is undefined (express.json() did not run before this route)',
    });
  }
  // TODO (Task 3): Protect with requireStaffKey + validateRoomBody(true), reject duplicate code (409), return 201
  res.status(501).json({ error: 'POST /api/rooms not implemented yet' });
});

// TODO (Task 3): Add PUT /:code (full replace) and PATCH /:code (partial update) with requireStaffKey

// Starter DELETE /api/rooms/:code (hits BUG 3 because requireStaffKey forgets next())
router.delete('/:code', requireStaffKey, (req, res, next) =&gt; {
  const removed = store.deleteRoom(req.params.code);
  if (!removed) return next(new HttpError(404, 'Room ' + req.params.code + ' not found'));
  res.json({ deleted: removed.code });
});

module.exports = router;
EOF

cat &gt; routes/bookings.js &lt;&lt;'EOF'
// Task 4 starter: /api/bookings resource router
const express = require('express');
const store = require('../data/store');
const requireStaffKey = require('../middleware/requireStaffKey');
const { HttpError, wrapAsync } = require('../middleware/httpError');

const router = express.Router();

// GET /api/bookings (TODO Task 4: support ?roomCode= and ?studentId= filters)
router.get('/', (req, res) =&gt; {
  res.json({ total: store.getBookings().length, data: store.getBookings() });
});

// GET /api/bookings/:id — forwards invalid id to errorHandler (triggers BUG 4 in starter!)
router.get(
  '/:id',
  wrapAsync(async (req, res, next) =&gt; {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id &lt;= 0) {
      throw new HttpError(400, 'Booking id must be a positive integer');
    }
    const booking = store.findBooking(id);
    if (!booking) {
      return next(new HttpError(404, 'Booking ' + id + ' not found'));
    }
    res.json(booking);
  })
);

// TODO (Task 4): Implement POST /api/bookings (validate roomCode/studentId/slot, check room exists &amp; AVAILABLE, reject slot conflict 409, return 201)
// TODO (Task 4): Implement DELETE /api/bookings/:id (protected by requireStaffKey, return 200 or 404)

module.exports = router;
EOF

cat &gt; diagnose.mjs &lt;&lt;'EOF'
// Task 1 diagnostic script: reproduces all 4 bugs in the starter Express app
const BASE = process.env.BASE_URL || 'http://127.0.0.1:9999';
// DEMO ONLY: local fallback key for running this lab script without a .env file
const STAFF_KEY = process.env.STAFF_API_KEY || 'labflow-staff-2026';

async function run() {
  // Bug 1: express.json() is mounted AFTER /api/rooms -&gt; req.body is undefined
  const r1 = await fetch(BASE + '/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'GA-105', name: 'IoT Lab', building: 'Delta', seats: 28 }),
  });
  console.log('[BUG 1 - express.json() order] POST /api/rooms -&gt; status=' + r1.status + ' body=' + (await r1.text()));

  // Bug 2: /:code is registered BEFORE /search -&gt; /search is swallowed as :code="search"
  const r2 = await fetch(BASE + '/api/rooms/search?q=AI');
  console.log('[BUG 2 - route order] GET /api/rooms/search?q=AI -&gt; status=' + r2.status + ' body=' + (await r2.text()));

  // Bug 3: requireStaffKey forgets next() -&gt; authorized request hangs until timeout
  try {
    const r3 = await fetch(BASE + '/api/rooms/DE-102', {
      method: 'DELETE',
      headers: { 'x-api-key': STAFF_KEY },
      signal: AbortSignal.timeout(400),
    });
    console.log('[BUG 3 - missing next()] DELETE /api/rooms/DE-102 -&gt; status=' + r3.status);
  } catch (err) {
    console.log('[BUG 3 - missing next()] DELETE /api/rooms/DE-102 -&gt; HUNG (' + err.name + ' after 400ms)');
  }

  // Bug 4: errorHandler only has 3 params (err, req, res) -&gt; Express skips it and sends HTML stack trace
  const r4 = await fetch(BASE + '/api/bookings/abc');
  const ct4 = r4.headers.get('content-type') || '';
  const txt4 = await r4.text();
  const isHtml = ct4.includes('text/html') &amp;&amp; txt4.includes('&lt;!DOCTYPE html&gt;');
  console.log(
    '[BUG 4 - 3-param errorHandler] GET /api/bookings/abc -&gt; status=' +
      r4.status +
      ' content-type="' +
      ct4 +
      '" htmlStackLeak=' +
      isHtml
  );
}

run().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; verify.mjs &lt;&lt;'EOF'
// Task 6 acceptance verification script: 12 checks for LabFlow Express API
import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:9999';
// DEMO ONLY: local fallback key for running this lab script without a .env file
const STAFF_KEY = process.env.STAFF_API_KEY || 'labflow-staff-2026';

let passed = 0;
const TOTAL = 12;

async function check(name, fn) {
  try {
    await fn();
    passed++;
    console.log('PASS [' + passed + '/' + TOTAL + '] ' + name);
  } catch (err) {
    console.error('FAIL [' + (passed + 1) + '/' + TOTAL + '] ' + name + ' -&gt; ' + err.message);
    process.exit(1);
  }
}

async function reqJson(urlPath, opts = {}) {
  const res = await fetch(BASE + urlPath, opts);
  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('application/json') ? await res.json() : await res.text();
  return { status: res.status, ct, headers: res.headers, data };
}

await check('GET /api/health returns 200 JSON with X-Request-Id header', async () =&gt; {
  const r = await reqJson('/api/health');
  assert.equal(r.status, 200);
  assert.equal(r.data.status, 'ok');
  assert.match(r.headers.get('x-request-id') || '', /^req-&#92;d+$/);
});

await check('GET /lab-rules.txt served by express.static(public)', async () =&gt; {
  const r = await reqJson('/lab-rules.txt');
  assert.equal(r.status, 200);
  assert.ok(String(r.data).includes('LABFLOW CAMPUS LAB RULES'));
});

await check('GET /api/rooms filters by building and minSeats query params', async () =&gt; {
  const r = await reqJson('/api/rooms?building=Alpha&amp;minSeats=30');
  assert.equal(r.status, 200);
  assert.equal(r.data.total, 1);
  assert.equal(r.data.data[0].code, 'AL-301');
});

await check('GET /api/rooms/search?q=ai works (static route before /:code)', async () =&gt; {
  const r = await reqJson('/api/rooms/search?q=ai');
  assert.equal(r.status, 200);
  assert.equal(r.data.total, 2);
});

await check('GET /api/rooms/stats returns room summary counts', async () =&gt; {
  const r = await reqJson('/api/rooms/stats');
  assert.equal(r.status, 200);
  assert.equal(r.data.totalRooms, 3);
  assert.equal(r.data.available, 2);
  assert.equal(r.data.maintenance, 1);
  assert.equal(r.data.totalSeats, 100);
});

await check('POST /api/rooms enforces auth (401), validation (400), create (201), duplicate (409)', async () =&gt; {
  const unauth = await reqJson('/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'GA-105', name: 'IoT Lab', building: 'Delta', seats: 28 }),
  });
  assert.equal(unauth.status, 401);

  const bad = await reqJson('/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': STAFF_KEY },
    body: JSON.stringify({ code: 'GA-105', name: 'IoT Lab', building: 'Delta', seats: -5 }),
  });
  assert.equal(bad.status, 400);

  const created = await reqJson('/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': STAFF_KEY },
    body: JSON.stringify({
      code: 'ga-105',
      name: 'IoT Prototyping Lab',
      building: 'Delta',
      seats: 28,
      equipment: ['Soldering Kit'],
    }),
  });
  assert.equal(created.status, 201);
  assert.equal(created.data.code, 'GA-105');

  const dup = await reqJson('/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': STAFF_KEY },
    body: JSON.stringify({ code: 'GA-105', name: 'Dup', building: 'Delta', seats: 20 }),
  });
  assert.equal(dup.status, 409);
});

await check('PUT (full replace) and PATCH (partial update) on /api/rooms/:code normalize code', async () =&gt; {
  const putRes = await reqJson('/api/rooms/ga-105', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'x-api-key': STAFF_KEY },
    body: JSON.stringify({ name: 'IoT Lab v2', building: 'Beta', seats: 32 }),
  });
  assert.equal(putRes.status, 200);
  assert.equal(putRes.data.name, 'IoT Lab v2');
  assert.deepEqual(putRes.data.equipment, []);

  const patchRes = await reqJson('/api/rooms/ga-105', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'x-api-key': STAFF_KEY },
    body: JSON.stringify({ seats: 44 }),
  });
  assert.equal(patchRes.status, 200);
  assert.equal(patchRes.data.seats, 44);
  assert.equal(patchRes.data.name, 'IoT Lab v2');
});

await check('DELETE /api/rooms/GA-105 succeeds without hanging (next() fixed) and 404 on repeat', async () =&gt; {
  const del1 = await reqJson('/api/rooms/GA-105', {
    method: 'DELETE',
    headers: { 'x-api-key': STAFF_KEY },
    signal: AbortSignal.timeout(1000),
  });
  assert.equal(del1.status, 200);
  assert.equal(del1.data.deleted, 'GA-105');

  const del2 = await reqJson('/api/rooms/GA-105', {
    method: 'DELETE',
    headers: { 'x-api-key': STAFF_KEY },
  });
  assert.equal(del2.status, 404);
  assert.ok(del2.ct.includes('application/json'));
});

await check('GET /api/bookings filters cleanly and invalid :id returns 400 JSON (4-arg errorHandler)', async () =&gt; {
  const list = await reqJson('/api/bookings?roomCode=AL-301');
  assert.equal(list.status, 200);
  assert.equal(list.data.total, 1);

  const badId = await reqJson('/api/bookings/abc');
  assert.equal(badId.status, 400);
  assert.ok(badId.ct.includes('application/json'));
  assert.ok(badId.data.error);
});

await check('POST &amp; DELETE /api/bookings enforce room status (409), slot conflict (409), missing room (404)', async () =&gt; {
  const missingRoom = await reqJson('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roomCode: 'ZZ-999', studentId: 'SE180300', slot: '2026-12-10-SLOT3' }),
  });
  assert.equal(missingRoom.status, 404);

  const maintRoom = await reqJson('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roomCode: 'DE-102', studentId: 'SE180300', slot: '2026-12-10-SLOT3' }),
  });
  assert.equal(maintRoom.status, 409);

  const ok = await reqJson('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      roomCode: 'al-301',
      studentId: 'SE180300',
      slot: '2026-12-10-SLOT3',
      purpose: 'Middleware practice',
    }),
  });
  assert.equal(ok.status, 201);
  assert.equal(ok.data.roomCode, 'AL-301');

  const conflict = await reqJson('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roomCode: 'AL-301', studentId: 'SE180301', slot: '2026-12-10-SLOT3' }),
  });
  assert.equal(conflict.status, 409);

  const del = await reqJson('/api/bookings/' + ok.data.id, {
    method: 'DELETE',
    headers: { 'x-api-key': STAFF_KEY },
  });
  assert.equal(del.status, 200);
});

await check('Malformed JSON returns 400 JSON and payload &gt; 16 KB returns 413 JSON', async () =&gt; {
  const badJson = await reqJson('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{bad json',
  });
  assert.equal(badJson.status, 400);
  assert.ok(badJson.ct.includes('application/json'));

  const big = await reqJson('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roomCode: 'AL-301', studentId: 'SE180300', slot: 'S1', purpose: 'A'.repeat(20 * 1024) }),
  });
  assert.equal(big.status, 413);
  assert.ok(big.ct.includes('application/json'));
});

await check('Unknown route returns 404 JSON via Express 5-safe catch-all middleware', async () =&gt; {
  const r = await reqJson('/api/does-not-exist');
  assert.equal(r.status, 404);
  assert.ok(r.ct.includes('application/json'));
  assert.equal(r.data.error, 'Route not found');
  assert.equal(r.data.path, '/api/does-not-exist');
});

console.log('ALL PASSED: ' + passed + '/' + TOTAL);
EOF</code></pre>

<p><strong>Step 2 — Check your Node version and install the two Chapter 2 packages (<code>express</code> and <code>morgan</code>):</strong></p>
<pre><code class="language-bash">node -v
npm install</code></pre>

<p><strong>Starter folder layout</strong> (Express Generator style, 15 files — you will edit the 7 files marked with bugs or <code>TODO</code>s):</p>
<pre><code class="language-text">labflow-lab2/
├── package.json                  # "type": "commonjs", express ^5, morgan ^1, scripts
├── bin/
│   └── www                       # Entrypoint: creates HTTP server on PORT || 9999
├── app.js                        # BUG 1 (express.json order) + TODO (express.static, JSON 404)
├── data/
│   ├── rooms.json                # 3 seed LabFlow rooms (AL-301, BE-204, DE-102)
│   └── store.js                  # In-memory CRUD helpers for rooms &amp; bookings
├── public/
│   └── lab-rules.txt             # Static file to serve via express.static()
├── middleware/
│   ├── httpError.js              # Shared HttpError class + wrapAsync helper
│   ├── requestLogger.js          # TODO (Task 5): X-Request-Id + res.on(&#39;finish&#39;) log
│   ├── requireStaffKey.js        # BUG 3 (Task 2): forgets next() -&gt; request hangs!
│   ├── validateRoom.js           # TODO (Task 3): payload validator for POST/PUT rooms
│   └── errorHandler.js           # BUG 4 (Task 2 &amp; 5): only 3 params -&gt; leaks HTML stack!
├── routes/
│   ├── rooms.js                  # BUG 2 (/:code before /search) + TODO (Task 3 CRUD)
│   └── bookings.js               # TODO (Task 4): bookings filters, POST, DELETE
├── diagnose.mjs                  # Task 1 script that reproduces all 4 starter bugs
└── verify.mjs                    # Task 6 automated 12-check acceptance script</code></pre>

<div class="callout warn"><p><strong>Express Generator note (CLO3):</strong> In FPTU classes, <code>npx express-generator --view=ejs myapp</code> generates an <strong>Express 4</strong> app with <code>bin/www</code>, <code>app.js</code>, <code>routes/</code>, <code>views/</code>, and <code>public/</code>. Our starter preserves that exact architecture (minus <code>views/</code>, which you practise in Chapter 4) while upgrading to <strong>Express 5</strong> so you learn both the Generator layout and modern Express 5 behavior.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Copying the hardcoded fallback key <code>process.env.STAFF_API_KEY || &#39;labflow-staff-2026&#39;</code> into real projects or PE.</strong> In <code>requireStaffKey.js</code>, <code>diagnose.mjs</code>, and <code>verify.mjs</code>, <code>&#39;labflow-staff-2026&#39;</code> is strictly a <strong>local demo key</strong> so this Chapter 2 lab runs without a <code>.env</code> setup (full <code>.env</code> + bcrypt + JWT auth is taught in Chapter 5). <em>Never</em> write hardcoded secret fallbacks in your SWP391 project or SDN302 PE: real API keys, database URIs, and JWT secrets must come exclusively from environment variables (stored in a local <code>.env</code> file that is listed in <code>.gitignore</code> and never submitted), with <strong>no fallback string in source code</strong> (throw an error at startup if the variable is missing).</p></div>

<h3>🛠 Tasks</h3>
<p>Follow the six tasks in order. Test every single route right after writing it — the same &ldquo;thin vertical slice&rdquo; habit that saves you during the 85-minute Practical Exam.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Diagnose 4 bugs</span><span class="lz-d">Boot starter <code>bin/www</code> and run <code>diagnose.mjs</code> to see every failure live.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Rescue pipeline</span><span class="lz-d">Fix <code>express.json()</code> order, <code>/search</code> order, missing <code>next()</code>, and 4th param <code>next</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Rooms Router</span><span class="lz-d">Build filters, <code>/stats</code>, <code>router.param</code>, <code>validateRoomBody</code>, <code>POST/PUT/PATCH</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Bookings Router</span><span class="lz-d">Build <code>/api/bookings</code> with <code>wrapAsync</code>, room status &amp; slot conflict <code>409</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">5 Middleware types</span><span class="lz-d">Finish <code>requestLogger</code>, Express 5-safe JSON 404, and hardened <code>errorHandler</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Verify 12/12 &amp; PE</span><span class="lz-d">Prove Express 5 wildcard trap, pass <code>verify.mjs</code> 12/12, check clean folder.</span></div>
</div>

<h4>Task 1 — Inspect the Generator layout &amp; reproduce all 4 bugs</h4>
<p><strong>Why:</strong> Never guess what is broken before observing the exact HTTP status, headers, and timeout symptoms — this practises reading Generator architecture (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-3-1-expressjs">Slot 3.1</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-1-express-routing">Deep-dive 2.1</a>) and diagnosing middleware bugs (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-2-middleware">Deep-dive 2.2</a>).</p>
<p>Open <code>bin/www</code>, <code>app.js</code>, <code>routes/rooms.js</code>, <code>middleware/requireStaffKey.js</code>, and <code>middleware/errorHandler.js</code>. Notice how <code>bin/www</code> imports <code>app</code> and calls <code>server.listen(port)</code> while <code>app.js</code> only configures middleware and routes. Then start the starter server in Terminal 1 and run the diagnostic script in Terminal 2:</p>
<pre><code class="language-bash"><span class="tok-comment"># Terminal 1 — start starter server on default port 9999</span>
npm start

<span class="tok-comment"># Terminal 2 — reproduce all 4 bugs against the live starter server</span>
npm run diagnose</code></pre>
<p><strong>Expected output</strong> (real run against starter code):</p>
<div class="out">[BUG 1 - express.json() order] POST /api/rooms -&gt; status=500 body={"error":"req.body is undefined (express.json() did not run before this route)"}
[BUG 2 - route order] GET /api/rooms/search?q=AI -&gt; status=404 body={"error":"Room not found","paramCode":"search"}
[BUG 3 - missing next()] DELETE /api/rooms/DE-102 -&gt; HUNG (TimeoutError after 400ms)
[BUG 4 - 3-param errorHandler] GET /api/bookings/abc -&gt; status=400 content-type="text/html; charset=utf-8" htmlStackLeak=true</div>
<p>Read every single line carefully: Bug 1 returns <code>500</code> because <code>req.body</code> is <code>undefined</code>; Bug 2 captures <code>"search"</code> as <code>req.params.code</code>; Bug 3 hangs until the 400 ms <code>AbortSignal.timeout</code> fires; Bug 4 sends <code>text/html</code> with an HTML stack trace (<code>htmlStackLeak=true</code>) instead of JSON.</p>
<p><strong>Optional hands-on (CLO3 — scaffold &amp; compare Express Generator):</strong> Because SDN302 PE questions often test Express Generator directly, try generating a real Generator skeleton in a temporary sibling folder (outside <code>labflow-lab2/</code>) and comparing its <code>bin/www</code>, <code>app.js</code>, and <code>routes/</code> against our starter:</p>
<pre><code class="language-bash"><span class="tok-comment"># Optional: run one level ABOVE labflow-lab2/ so you keep labflow-lab2/ clean</span>
npx express-generator --view=ejs tmp-gen
ls -la tmp-gen tmp-gen/bin tmp-gen/routes
<span class="tok-comment"># After inspecting tmp-gen/bin/www, tmp-gen/app.js, and tmp-gen/routes/, delete the temp folder</span>
rm -rf tmp-gen</code></pre>
<p>Notice the shared layout (<code>bin/www</code> calls <code>listen()</code>, <code>app.js</code> exports <code>app</code>, <code>routes/</code> uses <code>express.Router()</code>) — and watch out for <strong>3 critical differences</strong> between Express Generator&#39;s <strong>Express 4</strong> and our <strong>Express 5</strong> project:</p>
<ol>
<li><strong>Wildcard routes (<code>app.all(&#39;*&#39;, ...)</code>):</strong> Express 4 accepts unnamed <code>*</code>; Express 5 (<code>path-to-regexp</code> v8) throws <code>Missing parameter name at index 1: *</code> at startup (always use <code>app.use((req, res) =&gt; ...)</code> for 404 catch-alls, or a named parameter like <code>/*splat</code>).</li>
<li><strong>Rejected <code>async</code> handlers:</strong> Express 4 does <em>not</em> automatically forward rejected promises from <code>async (req, res)</code> handlers to <code>errorHandler</code> (the request hangs or triggers an unhandled rejection), whereas Express 5 forwards them automatically — our <code>wrapAsync</code> helper makes your code safe on both.</li>
<li><strong><code>req.query</code> mutability:</strong> Express 4 treats <code>req.query</code> as a writable plain object; Express 5 turns <code>req.query</code> into a <strong>read-only getter</strong>, so mutating <code>req.query = ...</code> fails or throws — always read query values into local variables.</li>
</ol>
<p><strong>Done when:</strong> You see all four lines above in Terminal 2 and can point to the exact file and line causing each of the four bugs.</p>

<h4>Task 2 — Rescue all 4 bugs in the Express pipeline</h4>
<p><strong>Why:</strong> Express runs middleware and routes strictly from top to bottom (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-2-middleware">Deep-dive 2.2</a>). Fixing these four structural bugs first gives you a clean, predictable pipeline before adding features.</p>
<p>Make four targeted fixes:</p>
<ol>
<li><strong>Fix Bug 1 in <code>app.js</code>:</strong> Move <code>app.use(express.json({ limit: &#39;16kb&#39; }));</code> <em>above</em> <code>app.get(&#39;/api/health&#39;, ...)</code> and all <code>app.use(&#39;/api/...&#39;)</code> routers. Right underneath it, mount built-in static file serving: <code>app.use(express.static(path.join(__dirname, &#39;public&#39;)));</code> so <code>GET /lab-rules.txt</code> serves <code>public/lab-rules.txt</code>.</li>
<li><strong>Fix Bug 2 in <code>routes/rooms.js</code>:</strong> Move <code>router.get(&#39;/search&#39;, ...)</code> <em>above</em> <code>router.get(&#39;/:code&#39;, ...)</code> so Express matches the literal path <code>/search</code> before the dynamic <code>:code</code> parameter.</li>
<li><strong>Fix Bug 3 in <code>middleware/requireStaffKey.js</code>:</strong> Add <code>next();</code> right after <code>req.staff = { role: &#39;STAFF&#39; };</code> so authorized requests proceed to the route handler instead of hanging forever.</li>
<li><strong>Fix Bug 4 in <code>middleware/errorHandler.js</code>:</strong> Add the 4th parameter <code>next</code> to the signature: <code>function errorHandler(err, req, res, next)</code> (and add <code>if (res.headersSent) return next(err);</code> at the top as recommended by official Express docs).</li>
</ol>
<p>Restart <code>npm start</code> (Ctrl+C, then run again) and re-run <code>npm run diagnose</code> (or test with <code>curl</code>):</p>
<pre><code class="language-bash"><span class="tok-comment"># Quick manual checks after fixing all 4 bugs (restart npm start first)</span>
curl -i http://127.0.0.1:9999/lab-rules.txt
curl -i "http://127.0.0.1:9999/api/rooms/search?q=AI"
curl -i http://127.0.0.1:9999/api/bookings/abc</code></pre>
<p><strong>Done when:</strong> <code>GET /lab-rules.txt</code> returns <code>200</code> with the LabFlow rules text; <code>GET /api/rooms/search?q=AI</code> returns <code>200</code> with 2 matching rooms (<code>AL-301</code> and <code>DE-102</code>); <code>GET /api/bookings/abc</code> returns <code>400</code> with <code>application/json</code> (no HTML stack trace); and <code>POST /api/rooms</code> no longer says <code>req.body is undefined</code> (it reaches the <code>501</code> placeholder until Task 3).</p>

<h4>Task 3 — Complete <code>/api/rooms</code> Router &amp; router-level middleware</h4>
<p><strong>Why:</strong> Resource routers keep large APIs clean (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-1-express-routing">Deep-dive 2.1</a>), while router-level middleware (<code>router.param</code>, <code>requireStaffKey</code>, <code>validateRoomBody</code>) removes duplicated normalization and validation across endpoints (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-3-1-expressjs">Slot 3.1</a>).</p>
<div class="callout ok"><p><strong>New in this lab (beyond the Chapter 2 base slides) — quick reading guide:</strong></p><ul><li><code>router.param(&#39;code&#39;, (req, res, next, value) =&gt; { ... })</code>: a router-level hook that runs automatically once before any route in this router containing <code>:code</code>. Its 4th argument <code>value</code> is the raw string matched from the URL (e.g. <code>&#39;ga-105&#39;</code>); normalizing <code>req.params.code = String(value).trim().toUpperCase()</code> and calling <code>next()</code> removes repeated <code>.toUpperCase()</code> code from <code>GET</code>, <code>PUT</code>, <code>PATCH</code>, and <code>DELETE</code>.</li><li><strong><code>PUT</code> vs <code>PATCH</code>:</strong> <code>PUT /:code</code> performs a <strong>full replace</strong> of the room record (so omitting optional fields like <code>equipment</code> resets them to defaults such as <code>[]</code>), whereas <code>PATCH /:code</code> performs a <strong>partial update</strong> (only fields explicitly present in <code>req.body</code> are validated and overwritten; untouched fields remain intact).</li></ul></div>
<p>Complete two files:</p>
<ol>
<li><strong><code>middleware/validateRoom.js</code>:</strong> Implement <code>validateRoomBody(requireCode)</code> so it validates:
  <ul>
  <li><code>req.body</code> is a plain JSON object (not null, not an array).</li>
  <li>When <code>requireCode</code> is <code>true</code> (<code>POST</code>): <code>code</code> is a non-empty string with at least 2 trimmed characters.</li>
  <li><code>name</code> and <code>building</code> are non-empty strings.</li>
  <li><code>seats</code> is an integer between <code>1</code> and <code>200</code> (<code>Number.isInteger(body.seats)</code>).</li>
  <li>If <code>status</code> is provided, it is in <code>[&#39;AVAILABLE&#39;, &#39;MAINTENANCE&#39;]</code>; if <code>equipment</code> is provided, it is an array of strings.</li>
  <li>On any failure, call <code>return next(new HttpError(400, &#39;...&#39;))</code>; otherwise call <code>next()</code>.</li>
  </ul>
</li>
<li><strong><code>routes/rooms.js</code>:</strong>
  <ul>
  <li>Add <code>router.param(&#39;code&#39;, (req, res, next, value) =&gt; { req.params.code = String(value).trim().toUpperCase(); next(); });</code> at the top of the router so lowercase URLs like <code>/api/rooms/ga-105</code> normalize automatically to <code>GA-105</code>.</li>
  <li>Upgrade <code>GET /</code> to support optional query filters <code>?building=</code> (case-insensitive exact match), <code>?status=</code> (case-insensitive), and <code>?minSeats=</code> (validate non-negative number, otherwise <code>next(new HttpError(400, ...))</code>).</li>
  <li>Enhance <code>GET /search?q=</code> to match against <code>code</code>, <code>name</code>, or any item in <code>equipment</code> (case-insensitive), placed <strong>before</strong> <code>/:code</code>.</li>
  <li>Add <code>GET /stats</code> <strong>before</strong> <code>/:code</code> returning <code>{ totalRooms, available, maintenance, totalSeats }</code>.</li>
  <li>Update <code>GET /:code</code> to forward missing rooms via <code>next(new HttpError(404, ...))</code>.</li>
  <li>Implement <code>POST /</code> guarded by <code>requireStaffKey, validateRoomBody(true)</code>: uppercase <code>code</code>, reject duplicates with <code>409</code>, default <code>equipment</code> to <code>[]</code> and <code>status</code> to <code>&#39;AVAILABLE&#39;</code>, return <code>201</code>.</li>
  <li>Implement <code>PUT /:code</code> (full replace — guarded by <code>requireStaffKey, validateRoomBody(false)</code>, resets omitted <code>equipment</code> to <code>[]</code> and <code>status</code> to <code>&#39;AVAILABLE&#39;</code>, <code>404</code> if missing) and <code>PATCH /:code</code> (partial update — guarded by <code>requireStaffKey</code>, requires non-empty JSON object, validates only fields present, keeps untouched fields).</li>
  </ul>
</li>
</ol>
<p><strong>Test your <code>/api/rooms</code> endpoints</strong> (restart <code>npm start</code> first; on Windows run these <code>curl</code> commands in Git Bash/WSL, or send the same headers and JSON body in Postman):</p>
<pre><code class="language-bash">STAFF_KEY=labflow-staff-2026
<span class="tok-comment"># 1. Query filter and stats</span>
curl -i "http://127.0.0.1:9999/api/rooms?building=Alpha&amp;minSeats=30"
curl -i http://127.0.0.1:9999/api/rooms/stats

<span class="tok-comment"># 2. POST: missing key (401), negative seats (400), valid create (201), duplicate code (409)</span>
curl -i -X POST http://127.0.0.1:9999/api/rooms -H "Content-Type: application/json" -d '{"code":"GA-105","name":"IoT Lab","building":"Delta","seats":28}'
curl -i -X POST http://127.0.0.1:9999/api/rooms -H "x-api-key: $STAFF_KEY" -H "Content-Type: application/json" -d '{"code":"GA-105","name":"IoT Lab","building":"Delta","seats":-5}'
curl -i -X POST http://127.0.0.1:9999/api/rooms -H "x-api-key: $STAFF_KEY" -H "Content-Type: application/json" -d '{"code":"ga-105","name":"IoT Prototyping Lab","building":"Delta","seats":28,"equipment":["Soldering Kit"]}'
curl -i -X POST http://127.0.0.1:9999/api/rooms -H "x-api-key: $STAFF_KEY" -H "Content-Type: application/json" -d '{"code":"GA-105","name":"Dup","building":"Delta","seats":20}'

<span class="tok-comment"># 3. PUT (full replace -&gt; equipment resets to []), PATCH (partial seats), DELETE (200)</span>
curl -i -X PUT http://127.0.0.1:9999/api/rooms/ga-105 -H "x-api-key: $STAFF_KEY" -H "Content-Type: application/json" -d '{"name":"IoT Lab v2","building":"Beta","seats":32}'
curl -i -X PATCH http://127.0.0.1:9999/api/rooms/ga-105 -H "x-api-key: $STAFF_KEY" -H "Content-Type: application/json" -d '{"seats":44}'
curl -i -X DELETE http://127.0.0.1:9999/api/rooms/GA-105 -H "x-api-key: $STAFF_KEY"</code></pre>
<p><strong>Expected API responses</strong> (real run of the completed solution against <code>/api/rooms</code>; the <code>X-Request-Id</code> header is implemented in Task 5, and the <code>req-N</code> number depends on how many requests you have sent — &ldquo;Done when&rdquo; does not depend on that number):</p>
<div class="out">GET /api/rooms/search?q=ai -&gt; 200 (X-Request-Id: req-2)
{"query":"ai","total":2,"data":[{"code":"AL-301","name":"AI &amp; Embedded Lab","building":"Alpha","seats":36,"equipment":["Projector","AC","Oscilloscope"],"status":"AVAILABLE"},{"code":"DE-102","name":"AI Vision Lab","building":"Delta","seats":24,"equipment":["GPU Workstation","Camera Kit"],"status":"MAINTENANCE"}]}
GET /api/rooms/stats -&gt; 200 (X-Request-Id: req-3)
{"totalRooms":3,"available":2,"maintenance":1,"totalSeats":100}
POST /api/rooms (GA-105) -&gt; 201 (X-Request-Id: req-4)
{"code":"GA-105","name":"IoT Prototyping Lab","building":"Delta","seats":28,"equipment":["Soldering Kit"],"status":"AVAILABLE"}
PUT /api/rooms/ga-105 (full replace) -&gt; 200 (X-Request-Id: req-5)
{"code":"GA-105","name":"IoT Lab v2","building":"Beta","seats":32,"equipment":[],"status":"AVAILABLE"}
PATCH /api/rooms/ga-105 (partial seats) -&gt; 200 (X-Request-Id: req-6)
{"code":"GA-105","name":"IoT Lab v2","building":"Beta","seats":44,"equipment":[],"status":"AVAILABLE"}
DELETE /api/rooms/GA-105 -&gt; 200 (X-Request-Id: req-7)
{"deleted":"GA-105"}</div>
<p><strong>Done when:</strong> <code>GET /api/rooms?building=Alpha&amp;minSeats=30</code> returns only <code>AL-301</code>; <code>GET /api/rooms/stats</code> returns <code>totalRooms: 3, totalSeats: 100</code>; <code>POST /api/rooms</code> rejects missing key (<code>401</code>), negative seats (<code>400</code>), duplicate code (<code>409</code>), and creates <code>GA-105</code> (<code>201</code>); <code>PUT /api/rooms/ga-105</code> replaces the whole object (resetting <code>equipment</code> to <code>[]</code>) while <code>PATCH /api/rooms/ga-105</code> updates only <code>seats</code> without erasing <code>name</code>.</p>

<h4>Task 4 — Complete <code>/api/bookings</code> Router with <code>wrapAsync</code> &amp; business rules</h4>
<p><strong>Why:</strong> Real APIs coordinate multiple resources and reject invalid state transitions before saving (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-1-express-routing">Deep-dive 2.1</a>). Wrapping async route handlers with <code>wrapAsync</code> guarantees rejected promises reach <code>errorHandler</code> on <strong>both</strong> Express 4 (used by Express Generator in many classrooms) and Express 5 (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-2-middleware">Deep-dive 2.2</a>).</p>
<p>In <code>routes/bookings.js</code>, complete:</p>
<ol>
<li><strong><code>GET /</code>:</strong> Support optional <code>?roomCode=</code> and <code>?studentId=</code> query filters (case-insensitive uppercase normalization).</li>
<li><strong><code>GET /:id</code>:</strong> Keep the starter&#39;s <code>wrapAsync</code> check reminding you that <code>req.params.id</code> is <strong>always a string</strong> (<code>typeof req.params.id === &#39;string&#39;</code>): convert with <code>Number(req.params.id)</code>, throw <code>new HttpError(400, &#39;Booking id must be a positive integer&#39;)</code> when invalid, or <code>404</code> if not found.</li>
<li><strong><code>POST /</code> (wrapped in <code>wrapAsync</code>):</strong> Validate <code>roomCode</code>, <code>studentId</code>, and <code>slot</code> are non-empty strings (<code>400</code>); look up the room via <code>store.findRoom(body.roomCode)</code> (return <code>404</code> if missing); reject if <code>room.status !== &#39;AVAILABLE&#39;</code> (<code>409</code>); reject if <code>store.hasSlotConflict(room.code, body.slot.trim())</code> is true (<code>409</code>); otherwise create via <code>store.addBooking(body)</code> and return <code>201</code>.</li>
<li><strong><code>DELETE /:id</code> (protected by <code>requireStaffKey</code> and <code>wrapAsync</code>):</strong> Validate positive integer <code>id</code> (<code>400</code>), delete via <code>store.deleteBooking(id)</code> (<code>404</code> if missing), return <code>{ deleted: removed.id }</code>.</li>
</ol>
<p><strong>Test your <code>/api/bookings</code> endpoints</strong> (restart <code>npm start</code> first; run in Git Bash/WSL on Windows or send the same requests in Postman):</p>
<pre><code class="language-bash">STAFF_KEY=labflow-staff-2026
<span class="tok-comment"># 1. Missing room (404) and maintenance room DE-102 (409)</span>
curl -i -X POST http://127.0.0.1:9999/api/bookings -H "Content-Type: application/json" -d '{"roomCode":"ZZ-999","studentId":"SE180300","slot":"2026-12-10-SLOT3"}'
curl -i -X POST http://127.0.0.1:9999/api/bookings -H "Content-Type: application/json" -d '{"roomCode":"DE-102","studentId":"SE180300","slot":"2026-12-10-SLOT3"}'

<span class="tok-comment"># 2. Valid create (201), duplicate slot conflict (409), protected DELETE (200), invalid :id (400)</span>
curl -i -X POST http://127.0.0.1:9999/api/bookings -H "Content-Type: application/json" -d '{"roomCode":"al-301","studentId":"SE180300","slot":"2026-12-10-SLOT3","purpose":"Middleware practice"}'
curl -i -X POST http://127.0.0.1:9999/api/bookings -H "Content-Type: application/json" -d '{"roomCode":"AL-301","studentId":"SE180301","slot":"2026-12-10-SLOT3"}'
curl -i -X DELETE http://127.0.0.1:9999/api/bookings/3 -H "x-api-key: $STAFF_KEY"
curl -i http://127.0.0.1:9999/api/bookings/abc</code></pre>
<p><strong>Expected API responses</strong> (real run of the completed solution against <code>/api/bookings</code>; as in Task 3, <code>X-Request-Id</code> appears after Task 5 and the <code>req-N</code> number depends on how many requests you have sent — &ldquo;Done when&rdquo; does not depend on it):</p>
<div class="out">POST /api/bookings (AL-301 SLOT3) -&gt; 201 (X-Request-Id: req-8)
{"id":3,"roomCode":"AL-301","studentId":"SE180300","slot":"2026-12-10-SLOT3","purpose":"Middleware practice"}
POST /api/bookings (duplicate slot -&gt; 409) -&gt; 409 (X-Request-Id: req-9)
{"error":"Room AL-301 is already booked for slot 2026-12-10-SLOT3"}
DELETE /api/bookings/3 (cleanup) -&gt; 200 (X-Request-Id: req-10)
{"deleted":3}
GET /api/bookings/abc (4-arg errorHandler -&gt; 400) -&gt; 400 (X-Request-Id: req-11)
{"error":"Booking id must be a positive integer"}</div>
<p><strong>Done when:</strong> Booking a nonexistent room returns <code>404</code>; booking maintenance room <code>DE-102</code> returns <code>409</code>; booking <code>AL-301</code> for <code>2026-12-10-SLOT3</code> succeeds with <code>201</code> and repeating the exact same slot returns <code>409</code>; invalid <code>GET /api/bookings/abc</code> returns <code>400</code> JSON.</p>

<h4>Task 5 — Finish all 5 middleware types: <code>requestLogger</code>, JSON 404, and hardened <code>errorHandler</code></h4>
<p><strong>Why:</strong> Slot 3.1 lists five middleware categories (application-level, router-level, built-in, third-party, error-handling). Here you complete the observability and error-handling layers so every single response — even malformed JSON, oversized payloads, or typos in URLs — returns consistent JSON (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-2-middleware">Deep-dive 2.2</a>).</p>
<div class="callout ok"><p><strong>New in this lab (beyond the Chapter 2 base slides) — quick reading guide:</strong></p><ul><li><code>res.on(&#39;finish&#39;, () =&gt; { ... })</code>: a built-in Node <code>http.ServerResponse</code> event that fires right after the response finishes sending to the client. Because <code>requestLogger</code> runs at the top of <code>app.js</code> <em>before</em> routes choose <code>200</code>, <code>201</code>, <code>404</code>, or <code>409</code>, waiting for <code>&#39;finish&#39;</code> guarantees <code>res.statusCode</code> has its final value.</li><li><strong><code>req.originalUrl</code> vs <code>req.url</code>:</strong> Inside a mounted router (such as <code>app.use(&#39;/api/rooms&#39;, roomsRouter)</code>), Express strips the mount prefix from <code>req.url</code> (so <code>GET /api/rooms/stats</code> sees <code>req.url === &#39;/stats&#39;</code>), whereas <code>req.originalUrl</code> always preserves the full URL the client requested (<code>&#39;/api/rooms/stats&#39;</code>). Use <code>req.originalUrl</code> in loggers and 404 responses so paths stay accurate.</li></ul></div>
<ol>
<li><strong><code>middleware/requestLogger.js</code> (custom application-level middleware):</strong> Increment <code>counter</code>, assign <code>req.requestId = &#39;req-&#39; + counter</code>, attach response header <code>res.setHeader(&#39;X-Request-Id&#39;, req.requestId)</code>, register <code>res.on(&#39;finish&#39;, () =&gt; console.log(&#39;[REQ &#39; + req.requestId + &#39;] &#39; + req.method + &#39; &#39; + req.originalUrl + &#39; -&gt; &#39; + res.statusCode))</code>, and call <code>next()</code>.</li>
<li><strong><code>app.js</code> (Express 5-safe JSON 404 catch-all):</strong> Right <em>after</em> <code>/api/rooms</code> and <code>/api/bookings</code> and <em>before</em> <code>app.use(errorHandler)</code>, add:
<pre><code class="language-javascript">app.use((req, res) =&gt; {
  res.status(404).json({ error: &#39;Route not found&#39;, path: req.originalUrl });
});</code></pre>
Notice we use <code>app.use((req, res) =&gt; ...)</code> instead of Express 4&#39;s <code>app.all(&#39;*&#39;, ...)</code>, which crashes at startup on Express 5!</li>
<li><strong><code>middleware/errorHandler.js</code> (4-parameter error-handling middleware):</strong> Handle four cases cleanly in order:
  <ul>
  <li>If <code>res.headersSent</code> is true, delegate with <code>return next(err)</code>.</li>
  <li>Malformed JSON from <code>express.json()</code>: <code>err instanceof SyntaxError &amp;&amp; err.status === 400 &amp;&amp; &#39;body&#39; in err</code> → return <code>400</code> <code>{ error: &#39;Invalid JSON payload&#39; }</code>.</li>
  <li>Oversized body (&gt; 16 KB): <code>err.type === &#39;entity.too.large&#39; || err.status === 413</code> → return <code>413</code> <code>{ error: &#39;Payload too large (max 16 KB)&#39; }</code>.</li>
  <li>Known 4xx <code>HttpError</code> (<code>err.statusCode &gt;= 400 &amp;&amp; err.statusCode &lt; 500</code>) → return <code>err.statusCode</code> with <code>{ error: err.message }</code>.</li>
  <li>Fallback unexpected error → log internally with <code>console.error(&#39;[ERROR]&#39;, err.message)</code> and return <code>500</code> <code>{ error: &#39;Internal Server Error&#39; }</code> without leaking <code>err.stack</code>.</li>
  </ul>
</li>
</ol>
<p><strong>Test malformed JSON (<code>400</code>), oversized payload &gt; 16 KB (<code>413</code>), unknown route (<code>404</code>), and the unexpected <code>500</code> branch</strong> (restart <code>npm start</code> first; the two <code>node -e</code> commands work identically on macOS, Linux, Git Bash, PowerShell, and <code>cmd</code>):</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Malformed JSON -&gt; 400 JSON</span>
curl -i -X POST http://127.0.0.1:9999/api/bookings -H "Content-Type: application/json" -d '{bad json'

<span class="tok-comment"># 2. Payload &gt; 16 KB -&gt; 413 JSON (sends ~20 KB JSON via Node fetch)</span>
node -e "fetch('http://127.0.0.1:9999/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ roomCode: 'AL-301', studentId: 'SE180300', slot: 'S1', purpose: 'A'.repeat(20 * 1024) }) }).then(async r =&gt; console.log(r.status, await r.text()))"

<span class="tok-comment"># 3. Unknown route -&gt; 404 JSON</span>
curl -i http://127.0.0.1:9999/api/does-not-exist

<span class="tok-comment"># 4. Unexpected 500 branch -&gt; tests middleware/errorHandler.js in isolation (no stack leak)</span>
node -e "const express = require('express'); const errorHandler = require('./middleware/errorHandler'); const a = express(); a.get('/boom', () =&gt; { throw new Error('Simulated DB crash'); }); a.use(errorHandler); const s = a.listen(0, async () =&gt; { const r = await fetch('http://127.0.0.1:' + s.address().port + '/boom'); console.log('GET /boom (unexpected 500) -&gt; ' + r.status); console.log(await r.text()); s.close(); });"</code></pre>
<p><strong>Expected server terminal logs</strong> (real output showing third-party <code>morgan</code> and custom <code>requestLogger</code> firing in sequence for each request; request numbers depend on how many calls you sent since startup):</p>
<div class="out">GET /api/health 200
[REQ req-1] GET /api/health -&gt; 200
GET /api/rooms/search?q=ai 200
[REQ req-2] GET /api/rooms/search?q=ai -&gt; 200
GET /api/rooms/stats 200
[REQ req-3] GET /api/rooms/stats -&gt; 200
POST /api/rooms 201
[REQ req-4] POST /api/rooms -&gt; 201
PUT /api/rooms/ga-105 200
[REQ req-5] PUT /api/rooms/ga-105 -&gt; 200</div>
<p><strong>Expected API responses for malformed JSON, unknown route 404, and static file:</strong></p>
<div class="out">POST /api/bookings (malformed JSON -&gt; 400) -&gt; 400 (X-Request-Id: req-12)
{"error":"Invalid JSON payload"}
GET /api/does-not-exist (JSON 404 catch-all) -&gt; 404 (X-Request-Id: req-13)
{"error":"Route not found","path":"/api/does-not-exist"}
GET /lab-rules.txt (express.static) -&gt; 200 (X-Request-Id: req-14)
LABFLOW CAMPUS LAB RULES
1. Book a room before entering and check in on time.
2. Do not unplug Oscilloscopes or GPU Workstations without permission.
3. Turn off AC and projector before leaving.</div>
<p><strong>Expected responses for oversized payload (<code>413</code>) and unexpected error (<code>500</code> — logs error internally without leaking stack trace):</strong></p>
<div class="out">POST /api/bookings (payload &gt; 16 KB -&gt; 413) -&gt; 413 (X-Request-Id: req-15)
{"error":"Payload too large (max 16 KB)"}
[ERROR] Simulated DB crash
GET /boom (unexpected 500) -&gt; 500
{"error":"Internal Server Error"}</div>
<p><strong>Done when:</strong> Every response includes header <code>X-Request-Id: req-N</code>; terminal prints both <code>morgan</code> and <code>[REQ req-N]</code> lines; sending <code>{bad json</code> returns <code>400</code> JSON; sending &gt; 16 KB JSON returns <code>413</code> <code>{"error":"Payload too large (max 16 KB)"}</code>; calling <code>GET /api/does-not-exist</code> returns <code>404</code> JSON; and an unexpected thrown error logs <code>[ERROR] ...</code> on the server while returning <code>500</code> <code>{"error":"Internal Server Error"}</code> with no stack trace.</p>

<h4>Task 6 — Verify Express 5 behavior, pass 12/12 smoke tests, and check PE hygiene</h4>
<p><strong>Why:</strong> Proving that <code>app.js</code> can be imported cleanly without starting a listener (the core point of Generator&#39;s <code>bin/www</code> split), verifying Express 5&#39;s wildcard trap firsthand, and running a full automated check mirrors both real production CI and SDN302 PE verification (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-7-1-exam-question-bank">Lesson 7.1</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-final-exam-pe">Practical Exam Guide</a>).</p>
<p>First, in Terminal 1, press <strong><code>Ctrl+C</code> and run <code>npm start</code> again</strong> so the in-memory <code>data/store.js</code> resets cleanly to the 3 seed rooms and 2 seed bookings. Then run the cross-platform Express 5 check one-liner (works on bash/zsh, Git Bash, PowerShell, and Windows <code>cmd</code>) and <code>npm run verify</code> inside <code>labflow-lab2/</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. In Terminal 1: press Ctrl+C then restart npm start to reset RAM seed data</span>
<span class="tok-comment"># 2. Verify app.js exports a function (no listen()) AND see Express 5 app.all(*) error firsthand</span>
node -e "const express = require('express'); const app = require('./app'); console.log('app.js exports function:', typeof app === 'function'); const demo = express(); try { demo.all('*', (req, res) =&gt; res.end()); } catch (e) { console.log('Express 5 app.all(*) error:', e.message); }"

<span class="tok-comment"># 3. With fresh npm start running in Terminal 1 (on port 9999), run the 12-check suite in Terminal 2</span>
npm run verify</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — Running <code>npm run verify</code> against dirty in-memory state.</strong> <em>Symptom:</em> Checks <code>3</code>, <code>5</code>, <code>6</code>, or <code>9</code> suddenly fail (for example, <code>totalRooms</code> is <code>4</code> instead of <code>3</code>, <code>POST /api/rooms</code> for <code>GA-105</code> returns <code>409</code> instead of <code>201</code>, or bookings for <code>AL-301</code> returns <code>2</code> instead of <code>1</code>). <em>Root cause:</em> <code>data/store.js</code> lives in RAM — if you manually created <code>GA-105</code>, added/deleted bookings during Tasks 3–5, or re-ran <code>verify</code> after an earlier failed run stopped before cleanup, the seed arrays are no longer clean. <em>Fix:</em> Always press <code>Ctrl+C</code> and run <code>npm start</code> in Terminal 1 before running <code>npm run verify</code>.</p></div>
<p><strong>Expected Express 5 check output</strong> (real run on Node <code>v26.8.1</code>, <code>express@5.3.0</code>):</p>
<div class="out">app.js exports function: true
Express 5 app.all(*) error: Missing parameter name at index 1: *; visit https://git.new/pathToRegexpError for info</div>
<p><strong>Expected <code>npm run verify</code> output</strong> (real run of the completed solution):</p>
<div class="out">PASS [1/12] GET /api/health returns 200 JSON with X-Request-Id header
PASS [2/12] GET /lab-rules.txt served by express.static(public)
PASS [3/12] GET /api/rooms filters by building and minSeats query params
PASS [4/12] GET /api/rooms/search?q=ai works (static route before /:code)
PASS [5/12] GET /api/rooms/stats returns room summary counts
PASS [6/12] POST /api/rooms enforces auth (401), validation (400), create (201), duplicate (409)
PASS [7/12] PUT (full replace) and PATCH (partial update) on /api/rooms/:code normalize code
PASS [8/12] DELETE /api/rooms/GA-105 succeeds without hanging (next() fixed) and 404 on repeat
PASS [9/12] GET /api/bookings filters cleanly and invalid :id returns 400 JSON (4-arg errorHandler)
PASS [10/12] POST &amp; DELETE /api/bookings enforce room status (409), slot conflict (409), missing room (404)
PASS [11/12] Malformed JSON returns 400 JSON and payload &gt; 16 KB returns 413 JSON
PASS [12/12] Unknown route returns 404 JSON via Express 5-safe catch-all middleware
ALL PASSED: 12/12</div>
<p><strong>PE submission hygiene steps:</strong> Before zipping an exam or pushing to Git, remember FPTU SDN302 Practical Exam rules — never submit <code>node_modules/</code> or <code>.env</code> (submitting them can cost you zero points or fail archive size limits). Create <code>.gitignore</code>, inspect your folder, and package a clean archive:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Create .gitignore (run in bash/zsh/Git Bash) and verify both lines exist</span>
printf 'node_modules/&#92;n.env&#92;n' &gt; .gitignore
cat .gitignore

<span class="tok-comment"># 2. Inspect every file/folder in labflow-lab2/ before packaging</span>
ls -A

<span class="tok-comment"># 3. Create a clean zip excluding node_modules/ and .env (macOS / Linux / Git Bash)</span>
zip -r ../labflow-lab2-submit.zip . -x "node_modules/*" ".env" ".DS_Store"
<span class="tok-comment"># Windows PowerShell / Git Bash alternative (built-in bsdtar):</span>
<span class="tok-comment"># tar -a -cf ../labflow-lab2-submit.zip --exclude=node_modules --exclude=.env .</span></code></pre>
<p><strong>What to submit for this lab:</strong> (1) Your clean <code>labflow-lab2-submit.zip</code> archive containing source files and <code>.gitignore</code> (with <strong>no</strong> <code>node_modules/</code> and <strong>no</strong> <code>.env</code>), and (2) a screenshot or terminal log showing <code>npm run verify</code> printing <code>ALL PASSED: 12/12</code>.</p>
<p><strong>Done when:</strong> The Express 5 one-liner prints <code>app.js exports function: true</code> plus <code>Missing parameter name at index 1: *</code>; <code>npm run verify</code> (after restarting <code>npm start</code>) exits with code <code>0</code> printing <code>ALL PASSED: 12/12</code>; <code>.gitignore</code> exists containing both <code>node_modules/</code> and <code>.env</code>; and your submission zip excludes <code>node_modules/</code> and <code>.env</code>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting <code>app.use(express.json())</code> or mounting it after routes (and Postman missing <code>Content-Type</code>).</strong> <em>Symptom:</em> <code>req.body</code> is <code>undefined</code> on <code>POST</code>/<code>PUT</code>/<code>PATCH</code> even though you sent JSON. <em>Root cause:</em> Either <code>express.json()</code> was never added, was mounted below the router (Bug 1), or in Postman you picked <em>Body → raw → Text</em> instead of <em>JSON</em> (missing header <code>Content-Type: application/json</code>). <em>Fix:</em> Mount <code>app.use(express.json({ limit: &#39;16kb&#39; }))</code> near the top of <code>app.js</code> before every router, and always send <code>Content-Type: application/json</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Declaring <code>/:code</code> before <code>/search</code> or <code>/stats</code>.</strong> <em>Symptom:</em> <code>GET /api/rooms/search?q=AI</code> returns <code>404 Room "search" not found</code>. <em>Root cause:</em> Express matches routes in registration order; <code>/:code</code> matches any single path segment, including the literal word <code>"search"</code>. <em>Fix:</em> Always declare every static path (<code>/search</code>, <code>/stats</code>) above dynamic parameterized paths (<code>/:code</code>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Writing an error handler with only 3 parameters <code>(err, req, res)</code>.</strong> <em>Symptom:</em> Your error middleware never runs and Express dumps an HTML stack trace to API clients. <em>Root cause:</em> Express inspects <code>fn.length === 4</code> to tell an error handler apart from a regular middleware. <em>Fix:</em> Always declare all four parameters <code>(err, req, res, next)</code> — even if your linter flags <code>next</code> as unused (and use it inside <code>if (res.headersSent) return next(err);</code>) — and mount it as the very last <code>app.use(...)</code> in <code>app.js</code>.</p></div>

<ul>
<li><strong>Forgetting <code>next()</code> in custom middleware (or calling <code>next()</code> after <code>res.json()</code>):</strong> Forgetting <code>next()</code> when you did not send a response hangs the client until timeout (Cloudflare <code>524</code> in production). Conversely, calling <code>res.status(401).json(...)</code> <em>without</em> <code>return</code> and then calling <code>next()</code> triggers <code>Error [ERR_HTTP_HEADERS_SENT]: Cannot set headers after they are sent</code>. Rule: every branch must either <code>return res....</code> OR call <code>next()</code> / <code>next(err)</code>, never both and never neither.</li>
<li><strong>Copying Express 4&#39;s <code>app.all(&#39;*&#39;, ...)</code> or forgetting <code>wrapAsync</code> across versions:</strong> In Express 5 (<code>path-to-regexp</code> v8), unnamed <code>*</code> wildcards throw <code>Missing parameter name at index 1: *</code> at startup (use <code>app.use((req, res) =&gt; ...)</code> for 404 catch-alls, or named <code>/*splat</code> if you truly need a wildcard). Also, while Express 5 automatically forwards rejected <code>async</code> handlers to <code>errorHandler</code>, Express 4 (generated by <code>express-generator</code>) does <em>not</em> — keeping <code>wrapAsync</code> ensures your code never breaks on either version.</li>
<li><strong>Mutating <code>req.query</code> directly on Express 5:</strong> In Express 5, <code>req.query</code> is a read-only getter property; assigning <code>req.query = ...</code> silently fails or throws. Always read values into local variables (e.g. <code>const q = String(req.query.q || &#39;&#39;).trim()</code>).</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task yourself first. Open one hint layer at a time only if you get stuck.</p>

<details><summary>Hint 1 — Mental direction: pipeline order checklist</summary>
<p>Trace a single request from top to bottom in <code>app.js</code>:</p>
<ol>
<li>Logging first: <code>morgan</code> → <code>requestLogger</code> (so even 404s, 400s, and static files get logged and receive <code>X-Request-Id</code>).</li>
<li>Built-in parsers &amp; static files next: <code>express.json({ limit: &#39;16kb&#39; })</code> → <code>express.static(path.join(__dirname, &#39;public&#39;))</code>.</li>
<li>Routes next: <code>/api/health</code> → <code>/api/rooms</code> (inside it: <code>router.param</code>, then <code>/</code>, <code>/search</code>, <code>/stats</code>, and only then <code>/:code</code>) → <code>/api/bookings</code>.</li>
<li>Catch-all JSON 404 middleware <code>app.use((req, res) =&gt; ...)</code> after all valid routes.</li>
<li>4-parameter <code>errorHandler(err, req, res, next)</code> at the very bottom.</li>
</ol>
</details>

<details><summary>Hint 2 — Key Express APIs &amp; signatures for Tasks 3–5</summary>
<ul>
<li><strong><code>router.param(&#39;code&#39;, fn)</code>:</strong> Runs automatically whenever a route in that router contains <code>:code</code>. Mutate <code>req.params.code = String(value).trim().toUpperCase()</code> and call <code>next()</code>.</li>
<li><strong><code>PUT</code> vs <code>PATCH</code>:</strong> In <code>PUT /:code</code>, reuse <code>validateRoomBody(false)</code> and call <code>store.replaceRoom(...)</code> with defaults <code>equipment: req.body.equipment || []</code> and <code>status: req.body.status || &#39;AVAILABLE&#39;</code>. In <code>PATCH /:code</code>, build a partial <code>fields = {}</code> object containing only the keys that are <code>!== undefined</code> and pass it to <code>store.patchRoom(...)</code>.</li>
<li><strong><code>requestLogger</code>:</strong> Use <code>res.on(&#39;finish&#39;, () =&gt; { ... })</code> so you log <code>res.statusCode</code> <em>after</em> the route handler has chosen the final status code (200, 201, 404, 409, etc.).</li>
<li><strong><code>errorHandler</code> JSON &amp; size errors:</strong> Express&#39;s <code>body-parser</code> sets <code>err instanceof SyntaxError &amp;&amp; err.status === 400 &amp;&amp; &#39;body&#39; in err</code> for malformed JSON, and <code>err.type === &#39;entity.too.large&#39; || err.status === 413</code> when the payload exceeds <code>limit: &#39;16kb&#39;</code>.</li>
</ul>
</details>

<details><summary>Hint 3 — Near-solution skeletons for <code>app.js</code> and <code>errorHandler.js</code></summary>
<pre><code class="language-javascript"><span class="tok-comment">// Skeleton for app.js mounting order</span>
app.use(morgan(&#39;:method :url :status&#39;));
app.use(requestLogger);
app.use(express.json({ limit: &#39;16kb&#39; }));
app.use(express.static(path.join(__dirname, &#39;public&#39;)));
app.get(&#39;/api/health&#39;, ...);
app.use(&#39;/api/rooms&#39;, roomsRouter);
app.use(&#39;/api/bookings&#39;, bookingsRouter);
app.use((req, res) =&gt; res.status(404).json({ error: &#39;Route not found&#39;, path: req.originalUrl }));
app.use(errorHandler);

<span class="tok-comment">// Skeleton for middleware/errorHandler.js (MUST have 4 parameters!)</span>
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err instanceof SyntaxError &amp;&amp; err.status === 400 &amp;&amp; &#39;body&#39; in err) {
    return res.status(400).json({ error: &#39;Invalid JSON payload&#39; });
  }
  if (err.type === &#39;entity.too.large&#39; || err.status === 413) {
    return res.status(413).json({ error: &#39;Payload too large (max 16 KB)&#39; });
  }
  if (err.statusCode &amp;&amp; err.statusCode &gt;= 400 &amp;&amp; err.statusCode &lt; 500) {
    return res.status(err.statusCode).json({ error: err.message });
  }
  console.error(&#39;[ERROR]&#39;, err.message);
  res.status(500).json({ error: &#39;Internal Server Error&#39; });
}</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<p>Self-grade your work honestly before checking the reference solution. Total is <strong>10 points</strong>:</p>
<table>
<thead><tr><th>Criteria</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — Bug diagnosis &amp; Generator layout</td><td>1</td><td>Ran <code>npm run diagnose</code> on starter code and identified all 4 bugs (500 undefined body, 404 swallowed <code>search</code>, hung DELETE, HTML stack leak).</td></tr>
<tr><td>Task 2 — Pipeline rescue (all 4 bugs fixed)</td><td>2</td><td><code>express.json</code> + <code>express.static</code> mounted before routes; <code>/search</code> above <code>/:code</code>; <code>requireStaffKey</code> calls <code>next()</code>; <code>errorHandler</code> has 4 params.</td></tr>
<tr><td>Task 3 — Complete <code>/api/rooms</code> Router &amp; validation</td><td>2</td><td><code>router.param(&#39;code&#39;)</code>, query filters, <code>/search</code>, <code>/stats</code>, <code>validateRoomBody</code>, <code>POST</code> (401/400/201/409), <code>PUT</code> (full replace), <code>PATCH</code> (partial), <code>DELETE</code> all pass checks 3–8.</td></tr>
<tr><td>Task 4 — Complete <code>/api/bookings</code> Router with <code>wrapAsync</code></td><td>2</td><td>Query filters, integer <code>:id</code> check (400), room existence (404), maintenance/slot conflict (409), <code>POST</code> 201, protected <code>DELETE</code> pass checks 9–10.</td></tr>
<tr><td>Task 5 — All 5 middleware types &amp; JSON errors</td><td>2</td><td><code>morgan</code> + <code>requestLogger</code> (<code>X-Request-Id</code> + finish log), Express 5-safe JSON 404 catch-all, and <code>errorHandler</code> handling 400 JSON / 413 payload / safe 500 pass checks 1, 2, 11, 12.</td></tr>
<tr><td>Task 6 — Express 5 verification, <code>verify.mjs</code> 12/12 &amp; PE hygiene</td><td>1</td><td><code>app.js</code> exports a function cleanly, Express 5 <code>app.all(&#39;*&#39;)</code> error verified, <code>npm run verify</code> outputs <code>ALL PASSED: 12/12</code>, <code>.gitignore</code> has both lines, and no <code>node_modules/</code> or <code>.env</code> in submission.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td><strong>Target ≥ 8/10 without peeking at the solution (PE readiness bar).</strong></td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Below are all 7 completed files (the other 8 files from Setup — <code>package.json</code>, <code>bin/www</code>, <code>data/rooms.json</code>, <code>data/store.js</code>, <code>public/lab-rules.txt</code>, <code>middleware/httpError.js</code>, <code>diagnose.mjs</code>, and <code>verify.mjs</code> — remain unchanged):</p>

<p><strong>1. <code>app.js</code>:</strong></p>
<pre><code class="language-javascript">// Complete app.js (Express Generator style — exports app without calling listen())
const express = require('express');
const path = require('node:path');
const morgan = require('morgan');

const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const roomsRouter = require('./routes/rooms');
const bookingsRouter = require('./routes/bookings');

const app = express();

// 1. Third-party logger (compact deterministic format)
if (process.env.DISABLE_MORGAN !== '1') {
  app.use(morgan(':method :url :status'));
}

// 2. Custom application-level middleware (X-Request-Id + finish log)
app.use(requestLogger);

// 3. Built-in JSON body parser BEFORE all routes (BUG 1 fixed!)
app.use(express.json({ limit: '16kb' }));

// 4. Built-in static file middleware for ./public (serves /lab-rules.txt)
app.use(express.static(path.join(__dirname, 'public')));

// 5. Health endpoint
app.get('/api/health', (req, res) =&gt; {
  res.json({ status: 'ok', service: 'labflow-express' });
});

// 6. Resource routers
app.use('/api/rooms', roomsRouter);
app.use('/api/bookings', bookingsRouter);

// 7. JSON 404 catch-all (Express 5-safe: avoids app.all('*') which throws in Express 5!)
app.use((req, res) =&gt; {
  res.status(404).json({ error: 'Route not found', path: req.originalUrl });
});

// 8. Centralized 4-arg error handler MUST be mounted LAST (BUG 4 fixed!)
app.use(errorHandler);

module.exports = app;</code></pre>

<p><strong>2. <code>middleware/requireStaffKey.js</code>:</strong></p>
<pre><code class="language-javascript">// Custom route-level auth middleware (BUG 3 fixed: calls next() after verifying x-api-key)
// DEMO ONLY: real secrets must NEVER live in source code — in real apps/PE read strictly from .env with NO fallback.
const EXPECTED_KEY = process.env.STAFF_API_KEY || 'labflow-staff-2026';

function requireStaffKey(req, res, next) {
  const key = req.headers['x-api-key'];
  if (!key || key !== EXPECTED_KEY) {
    return res.status(401).json({ error: 'Unauthorized: missing or invalid x-api-key' });
  }
  req.staff = { role: 'STAFF' };
  next();
}

module.exports = requireStaffKey;</code></pre>
<p><em>Security reminder:</em> Real keys must <strong>never</strong> be placed in source code or given a hardcoded fallback — load them strictly from <code>process.env</code> (via a gitignored <code>.env</code> file) in production projects and PE exams.</p>

<p><strong>3. <code>middleware/requestLogger.js</code>:</strong></p>
<pre><code class="language-javascript">// Custom application-level middleware: attaches X-Request-Id and logs each completed request
let counter = 0;

function requestLogger(req, res, next) {
  counter += 1;
  req.requestId = 'req-' + counter;
  res.setHeader('X-Request-Id', req.requestId);

  res.on('finish', () =&gt; {
    console.log('[REQ ' + req.requestId + '] ' + req.method + ' ' + req.originalUrl + ' -&gt; ' + res.statusCode);
  });

  next();
}

module.exports = requestLogger;</code></pre>

<p><strong>4. <code>middleware/validateRoom.js</code>:</strong></p>
<pre><code class="language-javascript">// Router-level validation middleware for POST and PUT room payloads
const { HttpError } = require('./httpError');

const VALID_STATUSES = ['AVAILABLE', 'MAINTENANCE'];

function validateRoomBody(requireCode) {
  return function checkRoom(req, res, next) {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return next(new HttpError(400, 'Request body must be a JSON object'));
    }
    if (requireCode) {
      if (typeof body.code !== 'string' || body.code.trim().length &lt; 2) {
        return next(new HttpError(400, 'code must be a non-empty string (min 2 chars)'));
      }
    }
    if (typeof body.name !== 'string' || !body.name.trim()) {
      return next(new HttpError(400, 'name is required'));
    }
    if (typeof body.building !== 'string' || !body.building.trim()) {
      return next(new HttpError(400, 'building is required'));
    }
    if (!Number.isInteger(body.seats) || body.seats &lt; 1 || body.seats &gt; 200) {
      return next(new HttpError(400, 'seats must be an integer between 1 and 200'));
    }
    if (body.status !== undefined &amp;&amp; !VALID_STATUSES.includes(body.status)) {
      return next(new HttpError(400, 'status must be AVAILABLE or MAINTENANCE'));
    }
    if (
      body.equipment !== undefined &amp;&amp;
      (!Array.isArray(body.equipment) || body.equipment.some((x) =&gt; typeof x !== 'string'))
    ) {
      return next(new HttpError(400, 'equipment must be an array of strings'));
    }
    next();
  };
}

module.exports = { validateRoomBody, VALID_STATUSES };</code></pre>

<p><strong>5. <code>middleware/errorHandler.js</code>:</strong></p>
<pre><code class="language-javascript">// Centralized error-handling middleware (BUG 4 fixed: MUST keep all 4 params!)
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  // Malformed JSON from express.json()
  if (err instanceof SyntaxError &amp;&amp; err.status === 400 &amp;&amp; 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  // Oversized body rejected by express.json({ limit: '16kb' })
  if (err.type === 'entity.too.large' || err.status === 413) {
    return res.status(413).json({ error: 'Payload too large (max 16 KB)' });
  }

  // Known 4xx HttpError
  if (err.statusCode &amp;&amp; err.statusCode &gt;= 400 &amp;&amp; err.statusCode &lt; 500) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  // Unexpected 500: log internally, never leak err.stack to clients
  console.error('[ERROR]', err.message);
  res.status(500).json({ error: 'Internal Server Error' });
}

module.exports = errorHandler;</code></pre>

<p><strong>6. <code>routes/rooms.js</code>:</strong></p>
<pre><code class="language-javascript">// Complete /api/rooms resource Router (BUG 2 fixed: static routes BEFORE /:code)
const express = require('express');
const store = require('../data/store');
const requireStaffKey = require('../middleware/requireStaffKey');
const { validateRoomBody, VALID_STATUSES } = require('../middleware/validateRoom');
const { HttpError } = require('../middleware/httpError');

const router = express.Router();

// Router-level param middleware: normalize :code to uppercase for every /:code route
router.param('code', (req, res, next, value) =&gt; {
  req.params.code = String(value).trim().toUpperCase();
  next();
});

// GET /api/rooms?building=Alpha&amp;status=AVAILABLE&amp;minSeats=30
router.get('/', (req, res, next) =&gt; {
  let list = store.getRooms();

  if (req.query.building) {
    const b = String(req.query.building).trim().toLowerCase();
    list = list.filter((r) =&gt; r.building.toLowerCase() === b);
  }
  if (req.query.status) {
    const st = String(req.query.status).trim().toUpperCase();
    list = list.filter((r) =&gt; r.status === st);
  }
  if (req.query.minSeats !== undefined &amp;&amp; req.query.minSeats !== '') {
    const min = Number(req.query.minSeats);
    if (!Number.isFinite(min) || min &lt; 0) {
      return next(new HttpError(400, 'minSeats must be a non-negative number'));
    }
    list = list.filter((r) =&gt; r.seats &gt;= min);
  }

  res.json({ total: list.length, data: list });
});

// Static route BEFORE /:code (BUG 2 fixed)
router.get('/search', (req, res) =&gt; {
  const q = String(req.query.q || '').trim().toLowerCase();
  const matches = store.getRooms().filter((r) =&gt; {
    if (!q) return true;
    const inCode = r.code.toLowerCase().includes(q);
    const inName = r.name.toLowerCase().includes(q);
    const inEquip = (r.equipment || []).some((e) =&gt; e.toLowerCase().includes(q));
    return inCode || inName || inEquip;
  });
  res.json({ query: q, total: matches.length, data: matches });
});

// Static route BEFORE /:code
router.get('/stats', (req, res) =&gt; {
  const list = store.getRooms();
  const available = list.filter((r) =&gt; r.status === 'AVAILABLE').length;
  const maintenance = list.filter((r) =&gt; r.status === 'MAINTENANCE').length;
  const totalSeats = list.reduce((sum, r) =&gt; sum + r.seats, 0);
  res.json({ totalRooms: list.length, available, maintenance, totalSeats });
});

// Dynamic route AFTER all static routes
router.get('/:code', (req, res, next) =&gt; {
  const room = store.findRoom(req.params.code);
  if (!room) {
    return next(new HttpError(404, 'Room ' + req.params.code + ' not found'));
  }
  res.json(room);
});

// POST /api/rooms (staff only + validated body)
router.post('/', requireStaffKey, validateRoomBody(true), (req, res, next) =&gt; {
  const code = req.body.code.trim().toUpperCase();
  if (store.findRoom(code)) {
    return next(new HttpError(409, 'Room ' + code + ' already exists'));
  }
  const created = store.addRoom({
    code,
    name: req.body.name.trim(),
    building: req.body.building.trim(),
    seats: req.body.seats,
    equipment: req.body.equipment || [],
    status: req.body.status || 'AVAILABLE',
  });
  res.status(201).json(created);
});

// PUT /api/rooms/:code (full replace)
router.put('/:code', requireStaffKey, validateRoomBody(false), (req, res, next) =&gt; {
  if (!store.findRoom(req.params.code)) {
    return next(new HttpError(404, 'Room ' + req.params.code + ' not found'));
  }
  const updated = store.replaceRoom(req.params.code, {
    code: req.params.code,
    name: req.body.name.trim(),
    building: req.body.building.trim(),
    seats: req.body.seats,
    equipment: req.body.equipment || [],
    status: req.body.status || 'AVAILABLE',
  });
  res.json(updated);
});

// PATCH /api/rooms/:code (partial update)
router.patch('/:code', requireStaffKey, (req, res, next) =&gt; {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length === 0) {
    return next(new HttpError(400, 'PATCH body must be a non-empty JSON object'));
  }
  if (!store.findRoom(req.params.code)) {
    return next(new HttpError(404, 'Room ' + req.params.code + ' not found'));
  }

  const fields = {};
  if (body.name !== undefined) {
    if (typeof body.name !== 'string' || !body.name.trim()) {
      return next(new HttpError(400, 'name must be a non-empty string'));
    }
    fields.name = body.name.trim();
  }
  if (body.building !== undefined) {
    if (typeof body.building !== 'string' || !body.building.trim()) {
      return next(new HttpError(400, 'building must be a non-empty string'));
    }
    fields.building = body.building.trim();
  }
  if (body.seats !== undefined) {
    if (!Number.isInteger(body.seats) || body.seats &lt; 1 || body.seats &gt; 200) {
      return next(new HttpError(400, 'seats must be an integer between 1 and 200'));
    }
    fields.seats = body.seats;
  }
  if (body.status !== undefined) {
    if (!VALID_STATUSES.includes(body.status)) {
      return next(new HttpError(400, 'status must be AVAILABLE or MAINTENANCE'));
    }
    fields.status = body.status;
  }
  if (body.equipment !== undefined) {
    if (!Array.isArray(body.equipment) || body.equipment.some((x) =&gt; typeof x !== 'string')) {
      return next(new HttpError(400, 'equipment must be an array of strings'));
    }
    fields.equipment = body.equipment;
  }

  const updated = store.patchRoom(req.params.code, fields);
  res.json(updated);
});

// DELETE /api/rooms/:code (staff only)
router.delete('/:code', requireStaffKey, (req, res, next) =&gt; {
  const removed = store.deleteRoom(req.params.code);
  if (!removed) {
    return next(new HttpError(404, 'Room ' + req.params.code + ' not found'));
  }
  res.json({ deleted: removed.code });
});

module.exports = router;</code></pre>

<p><strong>7. <code>routes/bookings.js</code>:</strong></p>
<pre><code class="language-javascript">// Complete /api/bookings resource Router with wrapAsync (safe on Express 4 &amp; Express 5)
const express = require('express');
const store = require('../data/store');
const requireStaffKey = require('../middleware/requireStaffKey');
const { HttpError, wrapAsync } = require('../middleware/httpError');

const router = express.Router();

// GET /api/bookings?roomCode=AL-301&amp;studentId=SE180101
router.get('/', (req, res) =&gt; {
  let list = store.getBookings();
  if (req.query.roomCode) {
    const code = String(req.query.roomCode).trim().toUpperCase();
    list = list.filter((b) =&gt; b.roomCode === code);
  }
  if (req.query.studentId) {
    const sid = String(req.query.studentId).trim().toUpperCase();
    list = list.filter((b) =&gt; b.studentId === sid);
  }
  res.json({ total: list.length, data: list });
});

// GET /api/bookings/:id — req.params.id is ALWAYS a string, so validate integer first
router.get(
  '/:id',
  wrapAsync(async (req, res) =&gt; {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id &lt;= 0) {
      throw new HttpError(400, 'Booking id must be a positive integer');
    }
    const booking = await Promise.resolve(store.findBooking(id));
    if (!booking) {
      throw new HttpError(404, 'Booking ' + id + ' not found');
    }
    res.json(booking);
  })
);

// POST /api/bookings — checks room exists, room is AVAILABLE, and slot has no conflict
router.post(
  '/',
  wrapAsync(async (req, res) =&gt; {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new HttpError(400, 'Request body must be a JSON object');
    }
    if (typeof body.roomCode !== 'string' || !body.roomCode.trim()) {
      throw new HttpError(400, 'roomCode is required');
    }
    if (typeof body.studentId !== 'string' || !body.studentId.trim()) {
      throw new HttpError(400, 'studentId is required');
    }
    if (typeof body.slot !== 'string' || !body.slot.trim()) {
      throw new HttpError(400, 'slot is required');
    }

    const room = await Promise.resolve(store.findRoom(body.roomCode));
    if (!room) {
      throw new HttpError(404, 'Room ' + body.roomCode.trim().toUpperCase() + ' not found');
    }
    if (room.status !== 'AVAILABLE') {
      throw new HttpError(409, 'Room ' + room.code + ' is currently ' + room.status);
    }
    if (store.hasSlotConflict(room.code, body.slot.trim())) {
      throw new HttpError(409, 'Room ' + room.code + ' is already booked for slot ' + body.slot.trim());
    }

    const created = store.addBooking(body);
    res.status(201).json(created);
  })
);

// DELETE /api/bookings/:id (staff only)
router.delete(
  '/:id',
  requireStaffKey,
  wrapAsync(async (req, res) =&gt; {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id &lt;= 0) {
      throw new HttpError(400, 'Booking id must be a positive integer');
    }
    const removed = await Promise.resolve(store.deleteBooking(id));
    if (!removed) {
      throw new HttpError(404, 'Booking ' + id + ' not found');
    }
    res.json({ deleted: removed.id });
  })
);

module.exports = router;</code></pre>

<p><strong>Verified output of <code>npm run verify</code> on the reference solution:</strong></p>
<div class="out">PASS [1/12] GET /api/health returns 200 JSON with X-Request-Id header
PASS [2/12] GET /lab-rules.txt served by express.static(public)
PASS [3/12] GET /api/rooms filters by building and minSeats query params
PASS [4/12] GET /api/rooms/search?q=ai works (static route before /:code)
PASS [5/12] GET /api/rooms/stats returns room summary counts
PASS [6/12] POST /api/rooms enforces auth (401), validation (400), create (201), duplicate (409)
PASS [7/12] PUT (full replace) and PATCH (partial update) on /api/rooms/:code normalize code
PASS [8/12] DELETE /api/rooms/GA-105 succeeds without hanging (next() fixed) and 404 on repeat
PASS [9/12] GET /api/bookings filters cleanly and invalid :id returns 400 JSON (4-arg errorHandler)
PASS [10/12] POST &amp; DELETE /api/bookings enforce room status (409), slot conflict (409), missing room (404)
PASS [11/12] Malformed JSON returns 400 JSON and payload &gt; 16 KB returns 413 JSON
PASS [12/12] Unknown route returns 404 JSON via Express 5-safe catch-all middleware
ALL PASSED: 12/12</div>

<p><strong>Why these design decisions matter:</strong> (1) Splitting <code>bin/www</code> from <code>app.js</code> lets automated tests import <code>app</code> without fighting over TCP ports. (2) Registering <code>morgan</code> and <code>requestLogger</code> at the very top ensures even <code>400</code> bad JSON and <code>404</code> typos receive an <code>X-Request-Id</code> and appear in logs. (3) Centralizing <code>:code</code> uppercase normalization in <code>router.param(&#39;code&#39;, ...)</code> removes repeated <code>.toUpperCase()</code> boilerplate from <code>GET</code>/<code>PUT</code>/<code>PATCH</code>/<code>DELETE</code>. (4) Using <code>wrapAsync</code> and <code>app.use((req, res) =&gt; ...)</code> makes the codebase 100% compatible with both Express 5 and Express 4 (Express Generator classrooms). (5) Capping JSON bodies at <code>16kb</code> and formatting <code>SyntaxError</code>/<code>entity.too.large</code>/<code>500</code> inside a 4-parameter <code>errorHandler</code> prevents both DoS memory spikes and HTML stack-trace leaks.</p>
</details>

<h3>🚀 Extra challenge</h3>
<ul>
<li><strong>1. Nested sub-router with <code>mergeParams: true</code>:</strong> Mount a nested route <code>GET /api/rooms/:code/bookings</code> using a child <code>express.Router({ mergeParams: true })</code> so calling <code>GET /api/rooms/al-301/bookings</code> returns only bookings for <code>AL-301</code> (or <code>404</code> if the room does not exist). <em>Done when:</em> you can explain why <code>req.params.code</code> is <code>undefined</code> in the child router if you omit <code>mergeParams: true</code>.</li>
<li><strong>2. Write a custom in-memory rate-limiter middleware:</strong> Create <code>middleware/rateLimit.js</code> that counts requests per IP inside a 60-second window; once an IP exceeds 30 requests/minute, immediately return <code>429 Too Many Requests</code> with a <code>Retry-After</code> header (without calling <code>next()</code>) — a hands-on preview of <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-2-production">Chapter 8 production hardening</a>. <em>Done when:</em> sending 31 rapid <code>fetch</code> requests to <code>/api/health</code> returns <code>200</code> thirty times and <code>429</code> on the 31st.</li>
<li><strong>3. Zero-port-conflict integration test with <code>node:test</code>:</strong> Write <code>tests/api.test.mjs</code> using Node&#39;s built-in <code>node:test</code> and <code>http.createServer(app).listen(0)</code> (OS assigns a free ephemeral port) that imports <code>app.js</code> directly — proving why Express Generator separates <code>app.js</code> from <code>bin/www</code>. <em>Done when:</em> <code>node --test</code> passes even while <code>npm start</code> is already running on port <code>9999</code>.</li>
</ul>

<h3>🏢 At work and in interviews</h3>
<p>In a real backend team (such as an OJT squad at FPT Software or maintaining <code>cuongthai.com</code>), your daily tickets look just like this lab: adding a new resource router with auth and validation middleware, fixing a route shadowed by <code>/:id</code>, tracking down a hung request missing <code>next()</code>, or stopping a security audit finding where Express leaks HTML stack traces.</p>
<ul>
<li><strong>Q1: &ldquo;How does Express middleware work, what happens if you forget <code>next()</code>, and how does Express identify an error handler?&rdquo;</strong><br><em>Model answer:</em> &ldquo;Middleware functions run sequentially in the exact order they are mounted with <code>app.use</code> or <code>router.use</code>. Each function receives <code>(req, res, next)</code> and must either terminate the response (<code>res.json</code>/<code>res.end</code>) or call <code>next()</code> to pass control onward — forgetting <code>next()</code> leaves the HTTP connection hanging until client/proxy timeout. Calling <code>next(err)</code> skips normal middleware and jumps straight to the next error-handling middleware, which Express detects strictly by checking that the function declares four parameters <code>(err, req, res, next)</code>.&rdquo;</li>
<li><strong>Q2: &ldquo;Why does Express Generator separate <code>app.js</code> and <code>bin/www</code>, and why split routes with <code>express.Router()</code>?&rdquo;</strong><br><em>Model answer:</em> &ldquo;Keeping <code>app.js</code> purely declarative (without calling <code>app.listen()</code>) lets tests and serverless adapters import the Express app directly on any port. Splitting endpoints into one <code>express.Router()</code> file per resource (<code>routes/rooms.js</code>, <code>routes/bookings.js</code>) keeps ownership obvious and lets you attach router-scoped middleware like <code>router.param()</code> or role checks without bloating <code>app.js</code>.&rdquo;</li>
<li><strong>Q3: &ldquo;What breaks when moving an Express 4 codebase (such as Express Generator) to Express 5?&rdquo;</strong><br><em>Model answer:</em> &ldquo;Two big changes: first, Express 5 upgrades <code>path-to-regexp</code> so unnamed wildcards like <code>app.all(&#39;*&#39;, ...)</code> throw an error at startup (use <code>app.use((req, res) =&gt; ...)</code> for 404s or a named wildcard like <code>/*splat</code>). Second, Express 5 automatically forwards rejected promises from <code>async</code> route handlers to the error handler, whereas Express 4 requires <code>try/catch</code> + <code>next(err)</code> or a <code>wrapAsync</code> helper.&rdquo;</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Middleware</span><span class="v">A function <code>(req, res, next)</code> executed along the request-response pipeline to log, parse, authenticate, validate, or terminate a request.</span></div>
<div class="kv"><span class="k">express.Router()</span><span class="v">A mini mountable Express application that groups routes and scoped middleware for a single resource (such as <code>/api/rooms</code>).</span></div>
<div class="kv"><span class="k">next() / next(err)</span><span class="v"><code>next()</code> hands control to the next normal middleware; passing an error <code>next(err)</code> skips straight to the 4-parameter error handler.</span></div>
<div class="kv"><span class="k">Route Param &amp; Query String</span><span class="v"><code>req.params</code> holds dynamic URL segments like <code>/:code</code> (always strings); <code>req.query</code> holds key-value filters after <code>?</code> (read-only getter in Express 5).</span></div>
<div class="kv"><span class="k">Error-Handling Middleware</span><span class="v">A special 4-parameter function <code>(err, req, res, next)</code> mounted last to turn thrown or forwarded errors into consistent JSON responses.</span></div>
<div class="kv"><span class="k">Express Generator</span><span class="v">Official CLI scaffolding tool (<code>npx express-generator</code>) that establishes the standard <code>bin/www</code>, <code>app.js</code>, <code>routes/</code>, and <code>public/</code> layout.</span></div>
<div class="kv"><span class="k">Payload Limit (HTTP 413)</span><span class="v">Maximum body size enforced by <code>express.json({ limit: &#39;16kb&#39; })</code> to stop oversized JSON payloads from exhausting server memory.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Express replaces raw <code>node:http</code> URL/body boilerplate with a top-to-bottom middleware chain and modular resource Routers (<code>routes/rooms.js</code>, <code>routes/bookings.js</code>).</li>
<li>Order is everything: mount loggers and <code>express.json({ limit: &#39;16kb&#39; })</code> before routes, put static routes (<code>/search</code>, <code>/stats</code>) above dynamic routes (<code>/:code</code>), put JSON 404 catch-all after routes, and put your 4-parameter <code>errorHandler</code> very last.</li>
<li>Every middleware branch must either finish the response (<code>return res....</code>) or pass control (<code>next()</code> / <code>next(err)</code>) — never hang a request and never send headers twice.</li>
<li>Separating <code>bin/www</code> from <code>app.js</code>, using <code>app.use((req, res) =&gt; ...)</code> instead of <code>app.all(&#39;*&#39;)</code>, and wrapping async handlers with <code>wrapAsync</code> keeps your API clean and safe across both Express 4 and Express 5.</li>
<li>Right now all rooms and bookings reset whenever the server restarts — next, in <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-1-mongodb-crud">Chapter 3 (MongoDB CRUD)</a> and <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-2-mongoose">Mongoose</a>, you will replace <code>data/store.js</code> with a real persistent database.</li>
</ul>

<a class="link-card" href="https://expressjs.com/en/guide/routing.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Express Official Docs — Routing</span><span class="lc-sub">Authoritative reference for route methods, route parameters, express.Router(), and Express 5 path-to-regexp syntax.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/using-middleware.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Express Official Docs — Using Middleware</span><span class="lc-sub">Official breakdown of all five middleware categories (application, router, error-handling, built-in, third-party).</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Express Official Docs — Error Handling</span><span class="lc-sub">Explains how Express catches sync and Express 5 async errors, why 4 parameters are mandatory, and res.headersSent delegation.</span></span>
</a>
<a class="link-card" href="/courses/nodejs/learn?lessonSlug=nodejs-5-3-middleware">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js (Courses) — Middleware: The Assembly Line Every Request Crosses</span><span class="lc-sub">Go deeper into scoped middleware, real latency timing loggers, and request lifecycle tracing.</span></span>
</a>
<a class="link-card" href="/courses/nodejs/learn?lessonSlug=nodejs-5-4-xu-ly-loi">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Node.js (Courses) — Centralized Error Handling</span><span class="lc-sub">Deep comparison of Express 4 vs Express 5 async error forwarding, custom HTTP error classes, and JSON 404 handling.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Lab thực hành 2 · Express 5: Định tuyến &amp; Middleware</span>
<h2>Nâng cấp LabFlow lên Express 5: Router theo tài nguyên, 5 loại Middleware và Giải cứu 4 lỗi thực chiến</h2>
<p class="lead">Ở Chương 1, bạn đã tự tay thấm nỗi vất vả khi phải tách URL bằng chuỗi <code>if/else</code> thủ công và gom từng mẩu (chunk) JSON trên <code>node:http</code> thuần. Trong bài lab này, bạn nâng cấp API đặt phòng <strong>LabFlow</strong> lên <strong>Express 5</strong> theo đúng cấu trúc Express Generator (<code>bin/www</code> + <code>app.js</code>), tách hai Router (bộ định tuyến) theo tài nguyên, lắp đủ 5 loại middleware (phần mềm trung gian / trạm xử lý nối tiếp), và giải cứu 4 lỗi kinh điển làm crash server, nuốt route, treo request và lộ mã nguồn HTML stack trace.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nhóm SWP391 của bạn bước vào Sprint 1 cho dự án <strong>LabFlow</strong> — nâng cấp server Node.js thuần ở Sprint 0 (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-lab-1">Lab 1</a>) lên Express 5 trước khi ghép MongoDB ở Chương 3. Một đồng đội đã dựng sẵn khung dự án Express theo đúng phong cách Express Generator (<code>bin/www</code>, <code>app.js</code>, <code>routes/</code>, <code>middleware/</code>, <code>public/</code>) và đẩy bản nháp lên trước buổi họp sáng. QA (kiểm thử viên) vừa chạy kiểm tra nhanh và mở ngay một ticket khẩn báo <strong>4 lỗi Express kinh điển</strong>:</p>
<ul>
<li><strong>Lỗi 1 (Đặt bộ đọc JSON quá muộn):</strong> Gửi JSON tới <code>POST /api/rooms</code> bị trả <code>500</code> kèm <code>req.body is undefined</code> vì <code>express.json()</code> bị gắn <em>sau</em> <code>/api/rooms</code>.</li>
<li><strong>Lỗi 2 (Route động nuốt mất route tĩnh):</strong> Gọi <code>GET /api/rooms/search?q=AI</code> lại trả <code>404 {"error":"Room not found","paramCode":"search"}</code> vì <code>/:code</code> được khai báo phía trên <code>/search</code>.</li>
<li><strong>Lỗi 3 (Quên gọi <code>next()</code> làm treo request hợp lệ):</strong> Gọi <code>DELETE /api/rooms/DE-102</code> kèm đúng header <code>x-api-key</code> nhưng request bị treo vĩnh viễn tới lúc timeout (hết giờ) vì <code>requireStaffKey</code> quên chuyển quyền đi tiếp.</li>
<li><strong>Lỗi 4 (Error handler thiếu tham số bị Express bỏ qua):</strong> Gọi <code>GET /api/bookings/abc</code> đi xuyên qua <code>middleware/errorHandler.js</code> và in thẳng trang lỗi <code>text/html</code> chứa stack trace (dấu vết ngăn xếp lỗi) cho client vì hàm chỉ khai báo 3 tham số thay vì 4 tham số <code>(err, req, res, next)</code>.</li>
</ul>
<p><strong>Thời lượng dự kiến:</strong> 65–85 phút (nhịp luyện tay sát khung 85 phút của Practical Exam SDN302). Bài lab này tổng hợp toàn bộ kiến thức Chương 2:
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-3-1-expressjs">Slot 3.1 — ExpressJS (slide gốc)</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-1-express-routing">Chuyên sâu 2.1 — Express routing, Router &amp; bẫy của Generator</a>, và
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-2-middleware">Chuyên sâu 2.2 — Middleware: trái tim của Express</a>.
Sang <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-1-mongodb-crud">Chương 3</a>, MongoDB và <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-2-mongoose">Mongoose</a> sẽ thay thế mảng dữ liệu tạm trong <code>data/store.js</code>; tách tầng MVC đầy đủ (controller/service/EJS) học ở <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-1-rest-mvc">Chương 4</a>; và xác thực bcrypt + JWT thật sẽ học ở <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-2-jwt-cors">Chương 5</a> (ở đây ta dùng header <code>x-api-key</code> đơn giản chỉ để luyện cách viết auth middleware ở tầng route).</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường cho Chương 2:</strong> Hãy hình dung chuỗi <strong>middleware</strong> (trạm xử lý nối tiếp) giống <em>các trạm kiểm tra ở cổng một toà nhà văn phòng</em>: bảo vệ cổng ghi sổ từng lượt khách ra vào (<code>morgan</code>), lễ tân phát thẻ đeo đánh số (<code>requestLogger</code> gắn <code>X-Request-Id</code>), máy soi hành lý mở gói JSON (<code>express.json()</code>), rồi tới sảnh thang máy chia tuyến lên từng tầng. Chỉ cần một nhân viên xem thẻ xong mà quên vẫy tay cho đi tiếp (quên gọi <code>next()</code>), người khách đó sẽ đứng chôn chân mãi ở cổng! Một <strong><code>express.Router()</code></strong> giống <em>bảng chỉ dẫn từng tầng</em>: sảnh chính (<code>app.js</code>) chỉ cần ghi &ldquo;Phòng lab → Tầng 2, Đặt lịch → Tầng 3&rdquo; thay vì dồn 1.000 dòng code vào một tệp. Còn <strong>error handler 4 tham số</strong> <code>(err, req, res, next)</code> giống <em>phòng y tế khẩn cấp</em> ở cuối hành lang: Express nhận diện nó duy nhất qua bộ đồng phục 4 phù hiệu (<code>fn.length === 4</code>) — thiếu phù hiệu thứ 4 (<code>next</code>) là Express tưởng trạm thường và bỏ qua luôn khi có sự cố!</p></div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Điểm vào &amp; Server (bin/www)</span><span class="lz-v"><code>bin/www</code> tạo HTTP server trên cổng <code>PORT || 9999</code> rồi truyền vào <code>app</code> — giữ cho <code>app.js</code> import được độc lập mà không tự mở cổng.</span></div>
<div class="lz-layer"><span class="lz-k">2. Third-party &amp; App-level Middleware</span><span class="lz-v"><code>morgan(&#39;:method :url :status&#39;)</code> ghi nhật ký HTTP; <code>requestLogger</code> tự viết gắn header <code>X-Request-Id</code> và ghi log khi <code>res.on(&#39;finish&#39;)</code>.</span></div>
<div class="lz-layer"><span class="lz-k">3. Built-in Middleware (có sẵn)</span><span class="lz-v"><code>express.json({ limit: &#39;16kb&#39; })</code> đọc payload (dữ liệu gửi lên) JSON an toàn (chặn quá 16 KB trả 413); <code>express.static(public)</code> phục vụ <code>/lab-rules.txt</code>.</span></div>
<div class="lz-layer"><span class="lz-k">4. Resource Routers (Router-level)</span><span class="lz-v"><code>/api/rooms</code> (<code>router.param(&#39;code&#39;)</code>, route tĩnh <code>/search</code> &amp; <code>/stats</code> trước <code>/:code</code>, <code>requireStaffKey</code>, <code>validateRoomBody</code>) và <code>/api/bookings</code> (<code>wrapAsync</code>, chặn trùng slot 409).</span></div>
<div class="lz-layer"><span class="lz-k">5. Catch-all 404 &amp; Error Handler 4 tham số</span><span class="lz-v"><code>app.use((req, res) =&gt; ...)</code> (an toàn trên Express 5) trả 404 JSON; <code>errorHandler(err, req, res, next)</code> chuẩn hoá 400, 413, 4xx và 500 JSON không lộ stack trace.</span></div>
</div>

<div class="note-ct"><p><strong>Liên hệ thực tế (cuongthai.com &amp; góc kẻ xấu):</strong> Trên <strong>cuongthai.com</strong>, Cloudflare đứng trước nginx và Express sẽ cắt ngang mọi request treo quá ~100–125 giây (báo lỗi <code>524</code>) — vì vậy quên gọi <code>next()</code> (Lỗi 3) sẽ biến một endpoint hợp lệ thành sự cố 524 ngoài thực tế. Tương tự, sau sự cố ngày <strong>02/07/2026</strong> khi bản build cũ thiếu route <code>/api/v1/gifs</code> gây <code>404</code> trên production, cuongthai.com đã bổ sung cửa kiểm sau deploy (smoke test — kiểm thử khói các tuyến cốt lõi), chính là thói quen chạy <code>verify.mjs</code> bạn luyện ở Nhiệm vụ 6. Ở góc độ bảo mật, kẻ xấu cố tình gửi tham số sai để kích hoạt Lỗi 4 hòng đọc HTML stack trace (lộ đường dẫn thư mục máy chủ, phiên bản Express), hoặc gửi JSON nặng hàng chục MB nhằm làm cạn RAM máy chủ (tấn công DoS — từ chối dịch vụ) nếu bạn quên đặt <code>{ limit: &#39;16kb&#39; }</code>.</p></div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Sau khi tự tay hoàn thành bài lab này, bạn làm được 5 việc sau:</p>
<ul>
<li>Đọc hiểu và tổ chức dự án theo cấu trúc Express Generator (tách <code>bin/www</code> khỏi <code>app.js</code>, chia <code>routes/</code>, <code>middleware/</code>, <code>public/</code>).</li>
<li>Thiết kế <code>express.Router()</code> theo từng tài nguyên với lọc query string (chuỗi truy vấn), đặt route tĩnh trước route động <code>:param</code>, chuẩn hoá tham số bằng <code>router.param()</code>, và trả đúng ngữ nghĩa REST (<code>POST</code> 201/409, <code>PUT</code> thay toàn bộ so với <code>PATCH</code> sửa từng phần, <code>DELETE</code> 200/404).</li>
<li>Lắp đúng thứ tự từ trên xuống cả 5 loại middleware của Express: built-in (<code>express.json</code>, <code>express.static</code>), third-party (<code>morgan</code>), application-level (<code>requestLogger</code>), router/route-level (<code>router.param</code>, <code>requireStaffKey</code>, <code>validateRoomBody</code>), và error-handling 4 tham số (<code>errorHandler</code>).</li>
<li>Chẩn đoán và vá 4 lỗi Express thực chiến — đồng thời nắm rõ khác biệt giữa Express 5 và Express 4 (<code>app.all(&#39;*&#39;)</code> gây lỗi khởi động trên Express 5, và lý do bọc <code>wrapAsync</code> giúp mã chạy an toàn trên cả hai phiên bản).</li>
<li>Chạy bộ kiểm thử tự động 12 mục trên cổng <code>9999</code> và giữ thói quen dọn sạch thư mục trước khi nộp bài Practical Exam SDN302.</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt của cả lab:</strong></p><ul><li>Bạn tái hiện tận mắt đủ 4 lỗi trên bộ khởi đầu bằng <code>npm run diagnose</code> trước khi sửa code.</li><li>Cả 4 lỗi được vá sạch, hai router <code>/api/rooms</code> và <code>/api/bookings</code> chạy đủ tính năng, chuỗi <code>morgan</code> + <code>requestLogger</code> + 404 JSON + <code>errorHandler</code> 4 tham số hoạt động trơn tru.</li><li><code>npm run verify</code> in ra <code>ALL PASSED: 12/12</code> khi server đang chạy ở cổng <code>9999</code>.</li><li>Bạn kiểm chứng được <code>app.js</code> export ra một hàm mà chưa lắng nghe cổng, và thấy tận mắt lỗi <code>app.all(&#39;*&#39;)</code> của Express 5.</li></ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu môi trường:</strong> Node.js 22 LTS trở lên và terminal (có thể dùng thêm <code>curl</code> hoặc Postman). <em>Ghi chú máy soạn:</em> toàn bộ output mẫu trong bài được chạy thật trên máy soạn (macOS arm64, Node.js <code>v26.8.1</code>, <code>express@5.3.0</code>, <code>morgan@1.12.1</code>) ở cổng tạm tách biệt; trên máy bạn, <code>bin/www</code> dùng mặc định <code>process.env.PORT || 9999</code> (đúng quy ước Practical Exam FPTU — bạn có thể đổi bằng <code>PORT=3000 npm start</code>). Chương 2 chưa dùng MongoDB nên dữ liệu nằm trong mảng RAM ở <code>data/store.js</code> (Chương 3 mới thay bằng MongoDB).</p>

<p><strong>Bước 1 — Dựng trọn bộ khởi đầu (15 tệp) bằng một lệnh duy nhất:</strong> Sao chép và chạy nguyên khối lệnh dưới đây trong terminal để tạo thư mục <code>labflow-lab2/</code> với đầy đủ mã khởi đầu (đã cài sẵn 4 lỗi để bạn tự chẩn đoán ở Nhiệm vụ 1). <strong>Người dùng Windows:</strong> Khối lệnh này dùng cú pháp shell POSIX (<code>mkdir -p</code> và <code>cat &gt; ... &lt;&lt;&#39;EOF&#39;</code>), hãy chạy trong <strong>Git Bash</strong> hoặc <strong>WSL</strong> (không chạy trên <code>cmd.exe</code> hay PowerShell):</p>
<pre><code class="language-bash"># Tạo trọn bộ khởi đầu Lab 2 (15 tệp) trong một lệnh
mkdir -p labflow-lab2/bin labflow-lab2/data labflow-lab2/middleware labflow-lab2/public labflow-lab2/routes
cd labflow-lab2

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "labflow-lab2-express",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "start": "node bin/www",
    "diagnose": "node diagnose.mjs",
    "verify": "node verify.mjs"
  },
  "dependencies": {
    "express": "^5.0.0",
    "morgan": "^1.10.0"
  }
}
EOF

cat &gt; bin/www &lt;&lt;'EOF'
#!/usr/bin/env node
// Express Generator-style entrypoint: keeps server listening separate from app.js
const http = require('node:http');
const app = require('../app');

const port = Number(process.env.PORT) || 9999;
app.set('port', port);

const server = http.createServer(app);
server.listen(port, () =&gt; {
  console.log('LabFlow Express API listening on port ' + port);
});
EOF

cat &gt; app.js &lt;&lt;'EOF'
// Starter app.js (Express Generator style — exports app without calling listen())
// Contains INTENTIONAL BUG 1: express.json() is mounted AFTER /api/rooms!
const express = require('express');
const path = require('node:path');
const morgan = require('morgan');

const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const roomsRouter = require('./routes/rooms');
const bookingsRouter = require('./routes/bookings');

const app = express();

// Third-party logger (compact deterministic format without timestamps)
if (process.env.DISABLE_MORGAN !== '1') {
  app.use(morgan(':method :url :status'));
}

// Custom application-level middleware
app.use(requestLogger);

// Health endpoint
app.get('/api/health', (req, res) =&gt; {
  res.json({ status: 'ok', service: 'labflow-express' });
});

// BUG 1 (Task 2): /api/rooms is mounted BEFORE express.json(), so req.body is undefined!
app.use('/api/rooms', roomsRouter);

// Built-in body parser placed TOO LATE for /api/rooms
app.use(express.json({ limit: '16kb' }));

// TODO (Task 2): Serve static files from ./public using express.static(path.join(__dirname, 'public'))

// Second resource router
app.use('/api/bookings', bookingsRouter);

// TODO (Task 5): Add JSON 404 catch-all middleware (do NOT use Express 4's app.all('*') on Express 5!)

// BUG 4 (Task 2 &amp; 5): errorHandler in middleware/errorHandler.js only has 3 params!
app.use(errorHandler);

module.exports = app;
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

cat &gt; data/store.js &lt;&lt;'EOF'
// In-memory store for Chapter 2 (MongoDB + Mongoose replace this array in Chapter 3)
const fs = require('node:fs');
const path = require('node:path');

const ROOMS_FILE = path.join(__dirname, 'rooms.json');

function loadSeedRooms() {
  return JSON.parse(fs.readFileSync(ROOMS_FILE, 'utf8'));
}

let rooms = loadSeedRooms();
let nextBookingId = 3;
let bookings = [
  { id: 1, roomCode: 'AL-301', studentId: 'SE180101', slot: '2026-12-10-SLOT1', purpose: 'SDN302 Lab 2 practice' },
  { id: 2, roomCode: 'BE-204', studentId: 'SE180205', slot: '2026-12-10-SLOT2', purpose: 'SWP391 Sprint 1 review' },
];

function getRooms() {
  return rooms;
}

function findRoom(code) {
  const key = String(code || '').trim().toUpperCase();
  return rooms.find((r) =&gt; r.code === key) || null;
}

function addRoom(room) {
  rooms.push(room);
  return room;
}

function replaceRoom(code, updated) {
  const key = String(code || '').trim().toUpperCase();
  const idx = rooms.findIndex((r) =&gt; r.code === key);
  if (idx === -1) return null;
  rooms[idx] = updated;
  return rooms[idx];
}

function patchRoom(code, fields) {
  const room = findRoom(code);
  if (!room) return null;
  Object.assign(room, fields);
  return room;
}

function deleteRoom(code) {
  const key = String(code || '').trim().toUpperCase();
  const idx = rooms.findIndex((r) =&gt; r.code === key);
  if (idx === -1) return null;
  return rooms.splice(idx, 1)[0];
}

function getBookings() {
  return bookings;
}

function findBooking(id) {
  return bookings.find((b) =&gt; b.id === id) || null;
}

function hasSlotConflict(roomCode, slot) {
  const key = String(roomCode || '').trim().toUpperCase();
  return bookings.some((b) =&gt; b.roomCode === key &amp;&amp; b.slot === slot);
}

function addBooking(data) {
  const created = {
    id: nextBookingId++,
    roomCode: String(data.roomCode).trim().toUpperCase(),
    studentId: String(data.studentId).trim().toUpperCase(),
    slot: String(data.slot).trim(),
    purpose: data.purpose ? String(data.purpose).trim() : 'Lab practice',
  };
  bookings.push(created);
  return created;
}

function deleteBooking(id) {
  const idx = bookings.findIndex((b) =&gt; b.id === id);
  if (idx === -1) return null;
  return bookings.splice(idx, 1)[0];
}

module.exports = {
  getRooms,
  findRoom,
  addRoom,
  replaceRoom,
  patchRoom,
  deleteRoom,
  getBookings,
  findBooking,
  hasSlotConflict,
  addBooking,
  deleteBooking,
};
EOF

cat &gt; public/lab-rules.txt &lt;&lt;'EOF'
LABFLOW CAMPUS LAB RULES
1. Book a room before entering and check in on time.
2. Do not unplug Oscilloscopes or GPU Workstations without permission.
3. Turn off AC and projector before leaving.
EOF

cat &gt; middleware/httpError.js &lt;&lt;'EOF'
// Shared HTTP error class + async wrapper (safe on both Express 4 and Express 5)
class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.status = statusCode;
  }
}

function wrapAsync(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = { HttpError, wrapAsync };
EOF

cat &gt; middleware/requestLogger.js &lt;&lt;'EOF'
// Task 5 starter: custom application-level logger + request id middleware
let counter = 0;

function requestLogger(req, res, next) {
  // TODO (Task 5): Increment counter, set req.requestId = 'req-' + counter,
  // set response header 'X-Request-Id', log "[REQ] METHOD URL -&gt; STATUS" on res 'finish',
  // and call next().
  next();
}

module.exports = requestLogger;
EOF

cat &gt; middleware/requireStaffKey.js &lt;&lt;'EOF'
// Starter with INTENTIONAL BUG 3: forgets next() when key is valid -&gt; request hangs!
// DEMO ONLY: real secrets must NEVER be hardcoded as fallbacks in source code;
// in real projects / PE, read strictly from process.env (.env, gitignored) with NO fallback.
const EXPECTED_KEY = process.env.STAFF_API_KEY || 'labflow-staff-2026';

function requireStaffKey(req, res, next) {
  const key = req.headers['x-api-key'];
  if (!key || key !== EXPECTED_KEY) {
    return res.status(401).json({ error: 'Unauthorized: missing or invalid x-api-key' });
  }
  req.staff = { role: 'STAFF' };
  // BUG 3 (Task 2): Missing next()! Authorized requests hang forever until timeout.
}

module.exports = requireStaffKey;
EOF

cat &gt; middleware/validateRoom.js &lt;&lt;'EOF'
// Task 3 starter: router-level validation middleware for POST/PUT room payloads
const { HttpError } = require('./httpError');

const VALID_STATUSES = ['AVAILABLE', 'MAINTENANCE'];

function validateRoomBody(requireCode) {
  return function checkRoom(req, res, next) {
    // TODO (Task 3): Validate req.body is a plain object; check code (when requireCode=true),
    // name (non-empty string), building (non-empty string), seats (integer 1..200),
    // optional status in VALID_STATUSES, optional equipment array.
    // Call next(new HttpError(400, ...)) on invalid input, or next() when valid.
    next();
  };
}

module.exports = { validateRoomBody, VALID_STATUSES };
EOF

cat &gt; middleware/errorHandler.js &lt;&lt;'EOF'
// Starter with INTENTIONAL BUG 4: only 3 params (err, req, res) instead of 4!
// Express checks fn.length === 4 to recognize an error-handling middleware.
// Because &#96;next&#96; is missing, Express skips this function and leaks HTML stack traces.
function errorHandler(err, req, res) {
  // TODO (Task 2 &amp; Task 5):
  // 1) Add the 4th parameter &#96;next&#96; so Express recognizes this as an error handler.
  // 2) Return 400 JSON for malformed JSON (err instanceof SyntaxError &amp;&amp; err.status === 400 &amp;&amp; 'body' in err).
  // 3) Return 413 JSON for oversized payloads (err.type === 'entity.too.large' || err.status === 413).
  // 4) Return err.statusCode for HttpError, or 500 JSON without leaking err.stack.
  res.status(err.statusCode || 500).json({ error: err.message || 'Internal Server Error' });
}

module.exports = errorHandler;
EOF

cat &gt; routes/rooms.js &lt;&lt;'EOF'
// Starter with INTENTIONAL BUG 2: /:code is registered BEFORE /search and /stats!
const express = require('express');
const store = require('../data/store');
const requireStaffKey = require('../middleware/requireStaffKey');
const { validateRoomBody } = require('../middleware/validateRoom');
const { HttpError } = require('../middleware/httpError');

const router = express.Router();

// GET /api/rooms (TODO Task 3: support ?building=, ?status=, ?minSeats= filters)
router.get('/', (req, res) =&gt; {
  res.json({ total: store.getRooms().length, data: store.getRooms() });
});

// BUG 2 (Task 2): Dynamic /:code placed BEFORE static /search and /stats!
router.get('/:code', (req, res) =&gt; {
  const room = store.findRoom(req.params.code);
  if (!room) {
    return res.status(404).json({ error: 'Room not found', paramCode: req.params.code });
  }
  res.json(room);
});

// Unreachable in starter because /:code above swallows /search!
router.get('/search', (req, res) =&gt; {
  const q = String(req.query.q || '').trim().toLowerCase();
  const matches = store.getRooms().filter((r) =&gt; r.name.toLowerCase().includes(q));
  res.json({ query: q, total: matches.length, data: matches });
});

// TODO (Task 3): Add GET /stats BEFORE /:code

// Starter POST /api/rooms (hits BUG 1 because express.json() is mounted AFTER routes in app.js)
router.post('/', (req, res) =&gt; {
  if (!req.body) {
    return res.status(500).json({
      error: 'req.body is undefined (express.json() did not run before this route)',
    });
  }
  // TODO (Task 3): Protect with requireStaffKey + validateRoomBody(true), reject duplicate code (409), return 201
  res.status(501).json({ error: 'POST /api/rooms not implemented yet' });
});

// TODO (Task 3): Add PUT /:code (full replace) and PATCH /:code (partial update) with requireStaffKey

// Starter DELETE /api/rooms/:code (hits BUG 3 because requireStaffKey forgets next())
router.delete('/:code', requireStaffKey, (req, res, next) =&gt; {
  const removed = store.deleteRoom(req.params.code);
  if (!removed) return next(new HttpError(404, 'Room ' + req.params.code + ' not found'));
  res.json({ deleted: removed.code });
});

module.exports = router;
EOF

cat &gt; routes/bookings.js &lt;&lt;'EOF'
// Task 4 starter: /api/bookings resource router
const express = require('express');
const store = require('../data/store');
const requireStaffKey = require('../middleware/requireStaffKey');
const { HttpError, wrapAsync } = require('../middleware/httpError');

const router = express.Router();

// GET /api/bookings (TODO Task 4: support ?roomCode= and ?studentId= filters)
router.get('/', (req, res) =&gt; {
  res.json({ total: store.getBookings().length, data: store.getBookings() });
});

// GET /api/bookings/:id — forwards invalid id to errorHandler (triggers BUG 4 in starter!)
router.get(
  '/:id',
  wrapAsync(async (req, res, next) =&gt; {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id &lt;= 0) {
      throw new HttpError(400, 'Booking id must be a positive integer');
    }
    const booking = store.findBooking(id);
    if (!booking) {
      return next(new HttpError(404, 'Booking ' + id + ' not found'));
    }
    res.json(booking);
  })
);

// TODO (Task 4): Implement POST /api/bookings (validate roomCode/studentId/slot, check room exists &amp; AVAILABLE, reject slot conflict 409, return 201)
// TODO (Task 4): Implement DELETE /api/bookings/:id (protected by requireStaffKey, return 200 or 404)

module.exports = router;
EOF

cat &gt; diagnose.mjs &lt;&lt;'EOF'
// Task 1 diagnostic script: reproduces all 4 bugs in the starter Express app
const BASE = process.env.BASE_URL || 'http://127.0.0.1:9999';
// DEMO ONLY: local fallback key for running this lab script without a .env file
const STAFF_KEY = process.env.STAFF_API_KEY || 'labflow-staff-2026';

async function run() {
  // Bug 1: express.json() is mounted AFTER /api/rooms -&gt; req.body is undefined
  const r1 = await fetch(BASE + '/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'GA-105', name: 'IoT Lab', building: 'Delta', seats: 28 }),
  });
  console.log('[BUG 1 - express.json() order] POST /api/rooms -&gt; status=' + r1.status + ' body=' + (await r1.text()));

  // Bug 2: /:code is registered BEFORE /search -&gt; /search is swallowed as :code="search"
  const r2 = await fetch(BASE + '/api/rooms/search?q=AI');
  console.log('[BUG 2 - route order] GET /api/rooms/search?q=AI -&gt; status=' + r2.status + ' body=' + (await r2.text()));

  // Bug 3: requireStaffKey forgets next() -&gt; authorized request hangs until timeout
  try {
    const r3 = await fetch(BASE + '/api/rooms/DE-102', {
      method: 'DELETE',
      headers: { 'x-api-key': STAFF_KEY },
      signal: AbortSignal.timeout(400),
    });
    console.log('[BUG 3 - missing next()] DELETE /api/rooms/DE-102 -&gt; status=' + r3.status);
  } catch (err) {
    console.log('[BUG 3 - missing next()] DELETE /api/rooms/DE-102 -&gt; HUNG (' + err.name + ' after 400ms)');
  }

  // Bug 4: errorHandler only has 3 params (err, req, res) -&gt; Express skips it and sends HTML stack trace
  const r4 = await fetch(BASE + '/api/bookings/abc');
  const ct4 = r4.headers.get('content-type') || '';
  const txt4 = await r4.text();
  const isHtml = ct4.includes('text/html') &amp;&amp; txt4.includes('&lt;!DOCTYPE html&gt;');
  console.log(
    '[BUG 4 - 3-param errorHandler] GET /api/bookings/abc -&gt; status=' +
      r4.status +
      ' content-type="' +
      ct4 +
      '" htmlStackLeak=' +
      isHtml
  );
}

run().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; verify.mjs &lt;&lt;'EOF'
// Task 6 acceptance verification script: 12 checks for LabFlow Express API
import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:9999';
// DEMO ONLY: local fallback key for running this lab script without a .env file
const STAFF_KEY = process.env.STAFF_API_KEY || 'labflow-staff-2026';

let passed = 0;
const TOTAL = 12;

async function check(name, fn) {
  try {
    await fn();
    passed++;
    console.log('PASS [' + passed + '/' + TOTAL + '] ' + name);
  } catch (err) {
    console.error('FAIL [' + (passed + 1) + '/' + TOTAL + '] ' + name + ' -&gt; ' + err.message);
    process.exit(1);
  }
}

async function reqJson(urlPath, opts = {}) {
  const res = await fetch(BASE + urlPath, opts);
  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('application/json') ? await res.json() : await res.text();
  return { status: res.status, ct, headers: res.headers, data };
}

await check('GET /api/health returns 200 JSON with X-Request-Id header', async () =&gt; {
  const r = await reqJson('/api/health');
  assert.equal(r.status, 200);
  assert.equal(r.data.status, 'ok');
  assert.match(r.headers.get('x-request-id') || '', /^req-&#92;d+$/);
});

await check('GET /lab-rules.txt served by express.static(public)', async () =&gt; {
  const r = await reqJson('/lab-rules.txt');
  assert.equal(r.status, 200);
  assert.ok(String(r.data).includes('LABFLOW CAMPUS LAB RULES'));
});

await check('GET /api/rooms filters by building and minSeats query params', async () =&gt; {
  const r = await reqJson('/api/rooms?building=Alpha&amp;minSeats=30');
  assert.equal(r.status, 200);
  assert.equal(r.data.total, 1);
  assert.equal(r.data.data[0].code, 'AL-301');
});

await check('GET /api/rooms/search?q=ai works (static route before /:code)', async () =&gt; {
  const r = await reqJson('/api/rooms/search?q=ai');
  assert.equal(r.status, 200);
  assert.equal(r.data.total, 2);
});

await check('GET /api/rooms/stats returns room summary counts', async () =&gt; {
  const r = await reqJson('/api/rooms/stats');
  assert.equal(r.status, 200);
  assert.equal(r.data.totalRooms, 3);
  assert.equal(r.data.available, 2);
  assert.equal(r.data.maintenance, 1);
  assert.equal(r.data.totalSeats, 100);
});

await check('POST /api/rooms enforces auth (401), validation (400), create (201), duplicate (409)', async () =&gt; {
  const unauth = await reqJson('/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'GA-105', name: 'IoT Lab', building: 'Delta', seats: 28 }),
  });
  assert.equal(unauth.status, 401);

  const bad = await reqJson('/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': STAFF_KEY },
    body: JSON.stringify({ code: 'GA-105', name: 'IoT Lab', building: 'Delta', seats: -5 }),
  });
  assert.equal(bad.status, 400);

  const created = await reqJson('/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': STAFF_KEY },
    body: JSON.stringify({
      code: 'ga-105',
      name: 'IoT Prototyping Lab',
      building: 'Delta',
      seats: 28,
      equipment: ['Soldering Kit'],
    }),
  });
  assert.equal(created.status, 201);
  assert.equal(created.data.code, 'GA-105');

  const dup = await reqJson('/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': STAFF_KEY },
    body: JSON.stringify({ code: 'GA-105', name: 'Dup', building: 'Delta', seats: 20 }),
  });
  assert.equal(dup.status, 409);
});

await check('PUT (full replace) and PATCH (partial update) on /api/rooms/:code normalize code', async () =&gt; {
  const putRes = await reqJson('/api/rooms/ga-105', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'x-api-key': STAFF_KEY },
    body: JSON.stringify({ name: 'IoT Lab v2', building: 'Beta', seats: 32 }),
  });
  assert.equal(putRes.status, 200);
  assert.equal(putRes.data.name, 'IoT Lab v2');
  assert.deepEqual(putRes.data.equipment, []);

  const patchRes = await reqJson('/api/rooms/ga-105', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'x-api-key': STAFF_KEY },
    body: JSON.stringify({ seats: 44 }),
  });
  assert.equal(patchRes.status, 200);
  assert.equal(patchRes.data.seats, 44);
  assert.equal(patchRes.data.name, 'IoT Lab v2');
});

await check('DELETE /api/rooms/GA-105 succeeds without hanging (next() fixed) and 404 on repeat', async () =&gt; {
  const del1 = await reqJson('/api/rooms/GA-105', {
    method: 'DELETE',
    headers: { 'x-api-key': STAFF_KEY },
    signal: AbortSignal.timeout(1000),
  });
  assert.equal(del1.status, 200);
  assert.equal(del1.data.deleted, 'GA-105');

  const del2 = await reqJson('/api/rooms/GA-105', {
    method: 'DELETE',
    headers: { 'x-api-key': STAFF_KEY },
  });
  assert.equal(del2.status, 404);
  assert.ok(del2.ct.includes('application/json'));
});

await check('GET /api/bookings filters cleanly and invalid :id returns 400 JSON (4-arg errorHandler)', async () =&gt; {
  const list = await reqJson('/api/bookings?roomCode=AL-301');
  assert.equal(list.status, 200);
  assert.equal(list.data.total, 1);

  const badId = await reqJson('/api/bookings/abc');
  assert.equal(badId.status, 400);
  assert.ok(badId.ct.includes('application/json'));
  assert.ok(badId.data.error);
});

await check('POST &amp; DELETE /api/bookings enforce room status (409), slot conflict (409), missing room (404)', async () =&gt; {
  const missingRoom = await reqJson('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roomCode: 'ZZ-999', studentId: 'SE180300', slot: '2026-12-10-SLOT3' }),
  });
  assert.equal(missingRoom.status, 404);

  const maintRoom = await reqJson('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roomCode: 'DE-102', studentId: 'SE180300', slot: '2026-12-10-SLOT3' }),
  });
  assert.equal(maintRoom.status, 409);

  const ok = await reqJson('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      roomCode: 'al-301',
      studentId: 'SE180300',
      slot: '2026-12-10-SLOT3',
      purpose: 'Middleware practice',
    }),
  });
  assert.equal(ok.status, 201);
  assert.equal(ok.data.roomCode, 'AL-301');

  const conflict = await reqJson('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roomCode: 'AL-301', studentId: 'SE180301', slot: '2026-12-10-SLOT3' }),
  });
  assert.equal(conflict.status, 409);

  const del = await reqJson('/api/bookings/' + ok.data.id, {
    method: 'DELETE',
    headers: { 'x-api-key': STAFF_KEY },
  });
  assert.equal(del.status, 200);
});

await check('Malformed JSON returns 400 JSON and payload &gt; 16 KB returns 413 JSON', async () =&gt; {
  const badJson = await reqJson('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{bad json',
  });
  assert.equal(badJson.status, 400);
  assert.ok(badJson.ct.includes('application/json'));

  const big = await reqJson('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roomCode: 'AL-301', studentId: 'SE180300', slot: 'S1', purpose: 'A'.repeat(20 * 1024) }),
  });
  assert.equal(big.status, 413);
  assert.ok(big.ct.includes('application/json'));
});

await check('Unknown route returns 404 JSON via Express 5-safe catch-all middleware', async () =&gt; {
  const r = await reqJson('/api/does-not-exist');
  assert.equal(r.status, 404);
  assert.ok(r.ct.includes('application/json'));
  assert.equal(r.data.error, 'Route not found');
  assert.equal(r.data.path, '/api/does-not-exist');
});

console.log('ALL PASSED: ' + passed + '/' + TOTAL);
EOF</code></pre>

<p><strong>Bước 2 — Kiểm tra phiên bản Node.js và cài hai gói của Chương 2 (<code>express</code> và <code>morgan</code>):</strong></p>
<pre><code class="language-bash">node -v
npm install</code></pre>

<p><strong>Cây thư mục khởi đầu</strong> (cấu trúc Express Generator, gồm 15 tệp — bạn sẽ sửa đúng 7 tệp có ghi chú lỗi hoặc <code>TODO</code>):</p>
<pre><code class="language-text">labflow-lab2/
├── package.json                  # "type": "commonjs", express ^5, morgan ^1, scripts
├── bin/
│   └── www                       # Điểm khởi chạy: tạo HTTP server ở PORT || 9999
├── app.js                        # LỖI 1 (thứ tự express.json) + TODO (express.static, 404 JSON)
├── data/
│   ├── rooms.json                # 3 phòng LabFlow mẫu (AL-301, BE-204, DE-102)
│   └── store.js                  # Hàm CRUD trên mảng RAM cho rooms &amp; bookings
├── public/
│   └── lab-rules.txt             # Tệp tĩnh phục vụ qua express.static()
├── middleware/
│   ├── httpError.js              # Lớp HttpError dùng chung + hàm bọc wrapAsync
│   ├── requestLogger.js          # TODO (Nhiệm vụ 5): X-Request-Id + log res.on(&#39;finish&#39;)
│   ├── requireStaffKey.js        # LỖI 3 (Nhiệm vụ 2): quên next() -&gt; treo request!
│   ├── validateRoom.js           # TODO (Nhiệm vụ 3): kiểm tra payload POST/PUT phòng
│   └── errorHandler.js           # LỖI 4 (Nhiệm vụ 2 &amp; 5): chỉ có 3 tham số -&gt; lộ HTML stack!
├── routes/
│   ├── rooms.js                  # LỖI 2 (/:code trước /search) + TODO (Nhiệm vụ 3 CRUD)
│   └── bookings.js               # TODO (Nhiệm vụ 4): lọc bookings, POST, DELETE
├── diagnose.mjs                  # Script Nhiệm vụ 1 tái hiện đủ 4 lỗi khởi đầu
└── verify.mjs                    # Script Nhiệm vụ 6 tự chấm 12 tiêu chí</code></pre>

<div class="callout warn"><p><strong>Lưu ý về Express Generator (CLO3):</strong> Ở nhiều lớp FPTU, lệnh <code>npx express-generator --view=ejs myapp</code> sinh ra dự án <strong>Express 4</strong> gồm <code>bin/www</code>, <code>app.js</code>, <code>routes/</code>, <code>views/</code> và <code>public/</code>. Bộ khởi đầu này giữ nguyên kiến trúc đó (chưa cần <code>views/</code> vì Chương 4 mới học EJS/Handlebars) nhưng chạy trên <strong>Express 5</strong> để bạn nắm cả cấu trúc Generator lẫn các điểm mới của Express 5.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chép thói quen viết cứng khoá dự phòng <code>process.env.STAFF_API_KEY || &#39;labflow-staff-2026&#39;</code> sang dự án thật hoặc bài thi PE.</strong> Trong <code>requireStaffKey.js</code>, <code>diagnose.mjs</code> và <code>verify.mjs</code>, chuỗi <code>&#39;labflow-staff-2026&#39;</code> chỉ là <strong>khoá demo cục bộ</strong> để bài Lab Chương 2 chạy ngay khi chưa dựng <code>.env</code> (xác thực <code>.env</code> + bcrypt + JWT học ở Chương 5). Tuyệt đối <em>không</em> để khoá bí mật hay giá trị dự phòng trong mã nguồn khi làm đồ án SWP391 hay đi thi PE: khoá thật, chuỗi kết nối DB và JWT secret phải đọc hoàn toàn từ biến môi trường (lưu trong tệp <code>.env</code> đã đưa vào <code>.gitignore</code>, không đưa vào bài nộp) và <strong>không có giá trị dự phòng</strong> (thiếu biến thì dừng server ngay lúc khởi động).</p></div>

<h3>🛠 Các nhiệm vụ</h3>
<p>Làm lần lượt 6 nhiệm vụ từ trên xuống. Viết xong route nào hãy test ngay route đó — đây là kỷ luật giúp bạn luôn có một API đang chạy được trong phòng thi Practical Exam 85 phút.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Tái hiện 4 lỗi</span><span class="lz-d">Chạy <code>bin/www</code> khởi đầu và <code>diagnose.mjs</code> để tận mắt thấy từng triệu chứng.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Vá dây chuyền</span><span class="lz-d">Sửa thứ tự <code>express.json()</code>, <code>/search</code>, thêm <code>next()</code> và tham số thứ 4 <code>next</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Router Rooms</span><span class="lz-d">Viết lọc query, <code>/stats</code>, <code>router.param</code>, <code>validateRoomBody</code>, <code>POST/PUT/PATCH</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Router Bookings</span><span class="lz-d">Viết <code>/api/bookings</code> dùng <code>wrapAsync</code>, chặn phòng bảo trì &amp; trùng slot <code>409</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Đủ 5 loại MW</span><span class="lz-d">Hoàn thiện <code>requestLogger</code>, 404 JSON kiểu Express 5, và <code>errorHandler</code> chuẩn.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Kiểm 12/12 &amp; PE</span><span class="lz-d">Chứng minh bẫy <code>app.all(&#39;*&#39;)</code> Express 5, pass <code>verify.mjs</code> 12/12, rà tệp nộp PE.</span></div>
</div>

<h4>Nhiệm vụ 1 — Đọc kiến trúc Generator và tái hiện đủ 4 lỗi</h4>
<p><strong>Vì sao làm bước này:</strong> Trước khi sửa code, kỹ sư backend luôn tái hiện lỗi để nhìn tận mắt mã trạng thái (status code), header và hành vi treo — bước này luyện đọc cấu trúc Generator (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-3-1-expressjs">Slot 3.1</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-1-express-routing">Chuyên sâu 2.1</a>) và kỹ năng bắt bệnh chuỗi middleware (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-2-middleware">Chuyên sâu 2.2</a>).</p>
<p>Mở xem <code>bin/www</code>, <code>app.js</code>, <code>routes/rooms.js</code>, <code>middleware/requireStaffKey.js</code> và <code>middleware/errorHandler.js</code>. Để ý cách <code>bin/www</code> gọi <code>require(&#39;../app&#39;)</code> rồi mới <code>server.listen(port)</code>, còn <code>app.js</code> chỉ cấu hình middleware/route rồi <code>module.exports = app</code>. Sau đó bật server ở Terminal 1 và chạy script chẩn đoán ở Terminal 2:</p>
<pre><code class="language-bash"><span class="tok-comment"># Terminal 1 — bật server khởi đầu ở cổng mặc định 9999</span>
npm start

<span class="tok-comment"># Terminal 2 — tái hiện đủ 4 lỗi trên server đang chạy</span>
npm run diagnose</code></pre>
<p><strong>Output mong đợi</strong> (chạy thật trên mã khởi đầu):</p>
<div class="out">[BUG 1 - express.json() order] POST /api/rooms -&gt; status=500 body={"error":"req.body is undefined (express.json() did not run before this route)"}
[BUG 2 - route order] GET /api/rooms/search?q=AI -&gt; status=404 body={"error":"Room not found","paramCode":"search"}
[BUG 3 - missing next()] DELETE /api/rooms/DE-102 -&gt; HUNG (TimeoutError after 400ms)
[BUG 4 - 3-param errorHandler] GET /api/bookings/abc -&gt; status=400 content-type="text/html; charset=utf-8" htmlStackLeak=true</div>
<p>Đọc kỹ từng dòng: Lỗi 1 trả <code>500</code> vì <code>req.body</code> là <code>undefined</code>; Lỗi 2 bắt chữ <code>"search"</code> thành <code>req.params.code</code>; Lỗi 3 treo cứng tới khi hết giờ 400 ms (<code>TimeoutError</code>); Lỗi 4 trả về <code>text/html</code> chứa nguyên trang HTML stack trace (<code>htmlStackLeak=true</code>) thay vì JSON.</p>
<p><strong>Thực hành tuỳ chọn (CLO3 — tự chạy Express Generator và so sánh với Express 5):</strong> Vì đề PE SDN302 rất hay hỏi trực tiếp về Express Generator, bạn nên tự sinh thử một khung Generator thật ở thư mục tạm (nằm <em>ngoài</em> <code>labflow-lab2/</code>) rồi đối chiếu <code>bin/www</code>, <code>app.js</code> và <code>routes/</code> với bộ khởi đầu:</p>
<pre><code class="language-bash"><span class="tok-comment"># Tuỳ chọn: chạy ở thư mục cha (bên ngoài labflow-lab2/) để giữ sạch thư mục làm bài</span>
npx express-generator --view=ejs tmp-gen
ls -la tmp-gen tmp-gen/bin tmp-gen/routes
<span class="tok-comment"># Sau khi mở so sánh tmp-gen/bin/www, tmp-gen/app.js và tmp-gen/routes/, xoá thư mục tạm</span>
rm -rf tmp-gen</code></pre>
<p>Bạn sẽ thấy khung giống hệt (<code>bin/www</code> gọi <code>listen()</code>, <code>app.js</code> export <code>app</code>, <code>routes/</code> dùng <code>express.Router()</code>) — đồng thời cần ghi nhớ <strong>3 điểm khác nhau quan trọng</strong> giữa <strong>Express 4</strong> (do Generator sinh ra) và <strong>Express 5</strong> của bài lab này:</p>
<ol>
<li><strong>Route đại diện <code>app.all(&#39;*&#39;, ...)</code>:</strong> Express 4 chấp nhận dấu <code>*</code> không tên; Express 5 (<code>path-to-regexp</code> v8) ném lỗi <code>Missing parameter name at index 1: *</code> ngay lúc khởi động (luôn dùng <code>app.use((req, res) =&gt; ...)</code> cho 404, hoặc đặt tên <code>/*splat</code>).</li>
<li><strong>Handler <code>async</code> bị lỗi (Promise reject):</strong> Express 4 <em>không</em> tự chuyển Promise bị reject trong route <code>async</code> tới <code>errorHandler</code> (làm treo request hoặc gây unhandled rejection), còn Express 5 tự động chuyển — giữ <code>wrapAsync</code> giúp code bạn an toàn trên cả hai bản.</li>
<li><strong>Thuộc tính <code>req.query</code>:</strong> Trên Express 4, <code>req.query</code> là object thường có thể gán đè; trên Express 5, <code>req.query</code> là <strong>getter chỉ đọc</strong> nên gán <code>req.query = ...</code> sẽ không có tác dụng hoặc báo lỗi — luôn đọc từng trường ra biến cục bộ.</li>
</ol>
<p><strong>Đạt khi:</strong> Terminal 2 in ra đủ 4 dòng lỗi như trên và bạn chỉ ra được chính xác tệp và dòng gây ra từng lỗi.</p>

<h4>Nhiệm vụ 2 — Giải cứu cả 4 lỗi trong dây chuyền Express</h4>
<p><strong>Vì sao làm bước này:</strong> Express chạy middleware và route chặt chẽ theo thứ tự khai báo từ trên xuống dưới (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-2-middleware">Chuyên sâu 2.2</a>). Sửa dứt điểm 4 lỗi nền này trước sẽ giúp mọi route bạn viết sau đó chạy ổn định, dễ dự đoán.</p>
<p>Thực hiện đúng 4 thao tác vá lỗi sau:</p>
<ol>
<li><strong>Vá Lỗi 1 trong <code>app.js</code>:</strong> Đưa <code>app.use(express.json({ limit: &#39;16kb&#39; }));</code> lên <em>trước</em> <code>app.get(&#39;/api/health&#39;, ...)</code> và mọi router <code>/api/...</code>. Ngay bên dưới nó, gắn middleware có sẵn phục vụ tệp tĩnh: <code>app.use(express.static(path.join(__dirname, &#39;public&#39;)));</code> để <code>GET /lab-rules.txt</code> trả nội dung <code>public/lab-rules.txt</code>.</li>
<li><strong>Vá Lỗi 2 trong <code>routes/rooms.js</code>:</strong> Di chuyển <code>router.get(&#39;/search&#39;, ...)</code> lên <em>trước</em> <code>router.get(&#39;/:code&#39;, ...)</code> để Express khớp đường dẫn cố định <code>/search</code> trước khi khớp tham số động <code>:code</code>.</li>
<li><strong>Vá Lỗi 3 trong <code>middleware/requireStaffKey.js</code>:</strong> Thêm dòng <code>next();</code> ngay sau <code>req.staff = { role: &#39;STAFF&#39; };</code> để request có đúng khóa đi tiếp vào route handler thay vì đứng yên mãi mãi.</li>
<li><strong>Vá Lỗi 4 trong <code>middleware/errorHandler.js</code>:</strong> Thêm tham số thứ 4 <code>next</code> vào khai báo hàm: <code>function errorHandler(err, req, res, next)</code> (và thêm chốt <code>if (res.headersSent) return next(err);</code> ở đầu hàm theo đúng khuyến nghị tài liệu chính thức Express).</li>
</ol>
<p>Tắt server ở Terminal 1 (<code>Ctrl+C</code>), bật lại bằng <code>npm start</code> rồi kiểm nhanh bằng <code>curl</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># Kiểm nhanh sau khi vá đủ 4 lỗi (nhớ khởi động lại npm start trước)</span>
curl -i http://127.0.0.1:9999/lab-rules.txt
curl -i "http://127.0.0.1:9999/api/rooms/search?q=AI"
curl -i http://127.0.0.1:9999/api/bookings/abc</code></pre>
<p><strong>Đạt khi:</strong> <code>GET /lab-rules.txt</code> trả <code>200</code> nội dung quy định phòng lab; <code>GET /api/rooms/search?q=AI</code> trả <code>200</code> gồm 2 phòng (<code>AL-301</code> và <code>DE-102</code>); <code>GET /api/bookings/abc</code> trả <code>400</code> dạng <code>application/json</code> (không còn HTML stack trace); và <code>POST /api/rooms</code> không còn báo <code>req.body is undefined</code> (tạm trả <code>501</code> cho tới Nhiệm vụ 3).</p>

<h4>Nhiệm vụ 3 — Hoàn thiện Router <code>/api/rooms</code> và middleware tầng router</h4>
<p><strong>Vì sao làm bước này:</strong> Tách mỗi tài nguyên một tệp router giúp API mở rộng sạch sẽ (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-1-express-routing">Chuyên sâu 2.1</a>), còn middleware tầng router (<code>router.param</code>, <code>requireStaffKey</code>, <code>validateRoomBody</code>) gom toàn bộ bước chuẩn hoá mã phòng và kiểm tra đầu vào về một chỗ duy nhất (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-3-1-expressjs">Slot 3.1</a>).</p>
<div class="callout ok"><p><strong>Mới trong bài lab (bài nền chưa dạy) — cách đọc nhanh:</strong></p><ul><li><code>router.param(&#39;code&#39;, (req, res, next, value) =&gt; { ... })</code>: một hook ở tầng router tự động chạy đúng một lần trước mọi route trong router có chứa <code>:code</code>. Tham số thứ 4 (<code>value</code>) chính là chuỗi thô vừa khớp từ URL (vd <code>&#39;ga-105&#39;</code>); ta chuẩn hoá <code>req.params.code = String(value).trim().toUpperCase()</code> rồi gọi <code>next()</code> để khỏi phải lặp lại <code>.toUpperCase()</code> ở cả <code>GET</code>, <code>PUT</code>, <code>PATCH</code> và <code>DELETE</code>.</li><li><strong><code>PUT</code> so với <code>PATCH</code>:</strong> <code>PUT /:code</code> <strong>thay thế toàn bộ</strong> bản ghi phòng (nếu bỏ trống trường tuỳ chọn như <code>equipment</code> thì nó bị đặt lại về mặc định <code>[]</code>), còn <code>PATCH /:code</code> chỉ <strong>cập nhật từng phần</strong> (chỉ kiểm tra và ghi đè những trường có gửi lên trong <code>req.body</code>, các trường khác giữ nguyên).</li></ul></div>
<p>Hoàn thiện 2 tệp sau:</p>
<ol>
<li><strong><code>middleware/validateRoom.js</code>:</strong> Cài đặt <code>validateRoomBody(requireCode)</code> kiểm tra:
  <ul>
  <li><code>req.body</code> phải là một đối tượng JSON thường (không phải <code>null</code>, không phải mảng).</li>
  <li>Khi <code>requireCode</code> là <code>true</code> (tạo mới <code>POST</code>): <code>code</code> là chuỗi không rỗng, sau <code>trim()</code> dài tối thiểu 2 ký tự.</li>
  <li><code>name</code> và <code>building</code> là chuỗi không rỗng.</li>
  <li><code>seats</code> là số nguyên từ <code>1</code> đến <code>200</code> (dùng <code>Number.isInteger(body.seats)</code>).</li>
  <li>Nếu có <code>status</code> thì phải thuộc <code>[&#39;AVAILABLE&#39;, &#39;MAINTENANCE&#39;]</code>; nếu có <code>equipment</code> thì phải là mảng các chuỗi.</li>
  <li>Sai bất kỳ điều kiện nào thì gọi <code>return next(new HttpError(400, &#39;...&#39;))</code>; hợp lệ hết thì gọi <code>next()</code>.</li>
  </ul>
</li>
<li><strong><code>routes/rooms.js</code>:</strong>
  <ul>
  <li>Thêm <code>router.param(&#39;code&#39;, (req, res, next, value) =&gt; { req.params.code = String(value).trim().toUpperCase(); next(); });</code> ngay đầu router để mọi URL chữ thường như <code>/api/rooms/ga-105</code> tự động chuẩn hoá thành <code>GA-105</code>.</li>
  <li>Nâng cấp <code>GET /</code> hỗ trợ các query lọc tuỳ chọn: <code>?building=</code> (khớp không phân biệt hoa/thường), <code>?status=</code>, và <code>?minSeats=</code> (nếu không phải số <code>&gt;= 0</code> thì <code>next(new HttpError(400, ...))</code>).</li>
  <li>Nâng cấp <code>GET /search?q=</code> tìm không phân biệt hoa/thường trong cả <code>code</code>, <code>name</code> và mảng <code>equipment</code> (đặt <strong>trước</strong> <code>/:code</code>).</li>
  <li>Thêm <code>GET /stats</code> (đặt <strong>trước</strong> <code>/:code</code>) trả về <code>{ totalRooms, available, maintenance, totalSeats }</code>.</li>
  <li>Cập nhật <code>GET /:code</code> dùng <code>next(new HttpError(404, ...))</code> khi không tìm thấy phòng.</li>
  <li>Viết <code>POST /</code> lắp hai middleware <code>requireStaffKey, validateRoomBody(true)</code>: viết hoa <code>code</code>, chặn trùng mã bằng <code>409</code>, mặc định <code>equipment: []</code> và <code>status: &#39;AVAILABLE&#39;</code>, trả <code>201</code>.</li>
  <li>Viết <code>PUT /:code</code> (thay thế toàn bộ tài nguyên — dùng <code>requireStaffKey, validateRoomBody(false)</code>, đặt lại <code>equipment</code> thiếu thành <code>[]</code> và <code>status</code> thành <code>&#39;AVAILABLE&#39;</code>, trả <code>404</code> nếu không tồn tại) và <code>PATCH /:code</code> (cập nhật từng phần — dùng <code>requireStaffKey</code>, đòi body JSON không rỗng, chỉ kiểm tra và ghi đè những trường có gửi lên, giữ nguyên trường cũ).</li>
  </ul>
</li>
</ol>
<p><strong>Lệnh tự kiểm <code>/api/rooms</code></strong> (nhớ khởi động lại <code>npm start</code> trước; trên Windows chạy các lệnh <code>curl</code> này trong Git Bash/WSL, hoặc gửi đúng header và JSON tương ứng trên Postman):</p>
<pre><code class="language-bash">STAFF_KEY=labflow-staff-2026
<span class="tok-comment"># 1. Lọc query và thống kê /stats</span>
curl -i "http://127.0.0.1:9999/api/rooms?building=Alpha&amp;minSeats=30"
curl -i http://127.0.0.1:9999/api/rooms/stats

<span class="tok-comment"># 2. POST: thiếu key (401), seats âm (400), tạo hợp lệ (201), trùng mã (409)</span>
curl -i -X POST http://127.0.0.1:9999/api/rooms -H "Content-Type: application/json" -d '{"code":"GA-105","name":"IoT Lab","building":"Delta","seats":28}'
curl -i -X POST http://127.0.0.1:9999/api/rooms -H "x-api-key: $STAFF_KEY" -H "Content-Type: application/json" -d '{"code":"GA-105","name":"IoT Lab","building":"Delta","seats":-5}'
curl -i -X POST http://127.0.0.1:9999/api/rooms -H "x-api-key: $STAFF_KEY" -H "Content-Type: application/json" -d '{"code":"ga-105","name":"IoT Prototyping Lab","building":"Delta","seats":28,"equipment":["Soldering Kit"]}'
curl -i -X POST http://127.0.0.1:9999/api/rooms -H "x-api-key: $STAFF_KEY" -H "Content-Type: application/json" -d '{"code":"GA-105","name":"Dup","building":"Delta","seats":20}'

<span class="tok-comment"># 3. PUT (thay toàn bộ -&gt; equipment về []), PATCH (chỉ sửa seats), DELETE (200)</span>
curl -i -X PUT http://127.0.0.1:9999/api/rooms/ga-105 -H "x-api-key: $STAFF_KEY" -H "Content-Type: application/json" -d '{"name":"IoT Lab v2","building":"Beta","seats":32}'
curl -i -X PATCH http://127.0.0.1:9999/api/rooms/ga-105 -H "x-api-key: $STAFF_KEY" -H "Content-Type: application/json" -d '{"seats":44}'
curl -i -X DELETE http://127.0.0.1:9999/api/rooms/GA-105 -H "x-api-key: $STAFF_KEY"</code></pre>
<p><strong>Output mẫu mong đợi</strong> (chạy thật từ lời giải hoàn chỉnh cho <code>/api/rooms</code>; header <code>X-Request-Id</code> đến Nhiệm vụ 5 mới cài đặt, và số <code>req-N</code> phụ thuộc số request bạn đã gọi — &ldquo;Đạt khi&rdquo; không dựa vào số này):</p>
<div class="out">GET /api/rooms/search?q=ai -&gt; 200 (X-Request-Id: req-2)
{"query":"ai","total":2,"data":[{"code":"AL-301","name":"AI &amp; Embedded Lab","building":"Alpha","seats":36,"equipment":["Projector","AC","Oscilloscope"],"status":"AVAILABLE"},{"code":"DE-102","name":"AI Vision Lab","building":"Delta","seats":24,"equipment":["GPU Workstation","Camera Kit"],"status":"MAINTENANCE"}]}
GET /api/rooms/stats -&gt; 200 (X-Request-Id: req-3)
{"totalRooms":3,"available":2,"maintenance":1,"totalSeats":100}
POST /api/rooms (GA-105) -&gt; 201 (X-Request-Id: req-4)
{"code":"GA-105","name":"IoT Prototyping Lab","building":"Delta","seats":28,"equipment":["Soldering Kit"],"status":"AVAILABLE"}
PUT /api/rooms/ga-105 (full replace) -&gt; 200 (X-Request-Id: req-5)
{"code":"GA-105","name":"IoT Lab v2","building":"Beta","seats":32,"equipment":[],"status":"AVAILABLE"}
PATCH /api/rooms/ga-105 (partial seats) -&gt; 200 (X-Request-Id: req-6)
{"code":"GA-105","name":"IoT Lab v2","building":"Beta","seats":44,"equipment":[],"status":"AVAILABLE"}
DELETE /api/rooms/GA-105 -&gt; 200 (X-Request-Id: req-7)
{"deleted":"GA-105"}</div>
<p><strong>Đạt khi:</strong> <code>GET /api/rooms?building=Alpha&amp;minSeats=30</code> trả đúng 1 phòng <code>AL-301</code>; <code>GET /api/rooms/stats</code> trả <code>totalRooms: 3, totalSeats: 100</code>; <code>POST /api/rooms</code> trả <code>401</code> khi thiếu key, <code>400</code> khi <code>seats: -5</code>, <code>201</code> khi tạo <code>GA-105</code>, và <code>409</code> khi gửi trùng mã; <code>PUT /api/rooms/ga-105</code> thay toàn bộ (đưa <code>equipment</code> về <code>[]</code>) còn <code>PATCH /api/rooms/ga-105</code> chỉ đổi <code>seats</code> mà vẫn giữ nguyên <code>name</code>.</p>

<h4>Nhiệm vụ 4 — Hoàn thiện Router <code>/api/bookings</code> với <code>wrapAsync</code> và luật nghiệp vụ</h4>
<p><strong>Vì sao làm bước này:</strong> API thực tế luôn phải đối chiếu chéo nhiều tài nguyên và chặn trạng thái không hợp lệ trước khi ghi (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-1-express-routing">Chuyên sâu 2.1</a>). Bọc các handler <code>async</code> bằng <code>wrapAsync</code> đảm bảo mọi Promise bị reject đều tới được <code>errorHandler</code> trên <strong>cả</strong> Express 4 (Express Generator nhiều lớp dùng) lẫn Express 5 (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-2-middleware">Chuyên sâu 2.2</a>).</p>
<p>Hoàn thiện <code>routes/bookings.js</code>:</p>
<ol>
<li><strong><code>GET /</code>:</strong> Hỗ trợ query lọc tuỳ chọn <code>?roomCode=</code> và <code>?studentId=</code> (chuẩn hoá <code>trim().toUpperCase()</code>).</li>
<li><strong><code>GET /:id</code>:</strong> Giữ nguyên chốt kiểm tra bằng <code>wrapAsync</code> nhắc bạn rằng <code>req.params.id</code> <strong>luôn có kiểu chuỗi (string)</strong>: ép sang <code>Number(req.params.id)</code>, ném <code>new HttpError(400, &#39;Booking id must be a positive integer&#39;)</code> nếu sai kiểu, hoặc <code>404</code> nếu không tồn tại.</li>
<li><strong><code>POST /</code> (bọc <code>wrapAsync</code>):</strong> Kiểm tra <code>roomCode</code>, <code>studentId</code>, <code>slot</code> đều là chuỗi không rỗng (<code>400</code>); tìm phòng bằng <code>store.findRoom(body.roomCode)</code> (trả <code>404</code> nếu phòng không tồn tại); chặn nếu <code>room.status !== &#39;AVAILABLE&#39;</code> (<code>409</code> — ví dụ phòng <code>DE-102</code> đang bảo trì); chặn nếu <code>store.hasSlotConflict(room.code, body.slot.trim())</code> là <code>true</code> (<code>409</code> — trùng ca); hợp lệ thì tạo bằng <code>store.addBooking(body)</code> và trả <code>201</code>.</li>
<li><strong><code>DELETE /:id</code> (bảo vệ bằng <code>requireStaffKey</code> và bọc <code>wrapAsync</code>):</strong> Kiểm tra <code>id</code> nguyên dương (<code>400</code>), xoá qua <code>store.deleteBooking(id)</code> (<code>404</code> nếu không có), trả <code>{ deleted: removed.id }</code>.</li>
</ol>
<p><strong>Lệnh tự kiểm <code>/api/bookings</code></strong> (nhớ khởi động lại <code>npm start</code> trước; trên Windows chạy trong Git Bash/WSL hoặc gửi tương tự bằng Postman):</p>
<pre><code class="language-bash">STAFF_KEY=labflow-staff-2026
<span class="tok-comment"># 1. Phòng không tồn tại (404) và phòng đang bảo trì DE-102 (409)</span>
curl -i -X POST http://127.0.0.1:9999/api/bookings -H "Content-Type: application/json" -d '{"roomCode":"ZZ-999","studentId":"SE180300","slot":"2026-12-10-SLOT3"}'
curl -i -X POST http://127.0.0.1:9999/api/bookings -H "Content-Type: application/json" -d '{"roomCode":"DE-102","studentId":"SE180300","slot":"2026-12-10-SLOT3"}'

<span class="tok-comment"># 2. Đặt phòng hợp lệ (201), trùng ca (409), xoá có key (200), sai kiểu :id (400)</span>
curl -i -X POST http://127.0.0.1:9999/api/bookings -H "Content-Type: application/json" -d '{"roomCode":"al-301","studentId":"SE180300","slot":"2026-12-10-SLOT3","purpose":"Middleware practice"}'
curl -i -X POST http://127.0.0.1:9999/api/bookings -H "Content-Type: application/json" -d '{"roomCode":"AL-301","studentId":"SE180301","slot":"2026-12-10-SLOT3"}'
curl -i -X DELETE http://127.0.0.1:9999/api/bookings/3 -H "x-api-key: $STAFF_KEY"
curl -i http://127.0.0.1:9999/api/bookings/abc</code></pre>
<p><strong>Output mẫu mong đợi</strong> (chạy thật từ lời giải hoàn chỉnh cho <code>/api/bookings</code>; tương tự Nhiệm vụ 3, <code>X-Request-Id</code> chỉ hiện sau Nhiệm vụ 5 và số <code>req-N</code> phụ thuộc số request bạn đã gọi — &ldquo;Đạt khi&rdquo; không dựa vào nó):</p>
<div class="out">POST /api/bookings (AL-301 SLOT3) -&gt; 201 (X-Request-Id: req-8)
{"id":3,"roomCode":"AL-301","studentId":"SE180300","slot":"2026-12-10-SLOT3","purpose":"Middleware practice"}
POST /api/bookings (duplicate slot -&gt; 409) -&gt; 409 (X-Request-Id: req-9)
{"error":"Room AL-301 is already booked for slot 2026-12-10-SLOT3"}
DELETE /api/bookings/3 (cleanup) -&gt; 200 (X-Request-Id: req-10)
{"deleted":3}
GET /api/bookings/abc (4-arg errorHandler -&gt; 400) -&gt; 400 (X-Request-Id: req-11)
{"error":"Booking id must be a positive integer"}</div>
<p><strong>Đạt khi:</strong> Đặt phòng không tồn tại trả <code>404</code>; đặt phòng đang bảo trì <code>DE-102</code> trả <code>409</code>; đặt <code>AL-301</code> ca <code>2026-12-10-SLOT3</code> thành công <code>201</code> và gửi lại đúng ca đó bị chặn <code>409</code>; gọi <code>GET /api/bookings/abc</code> trả <code>400</code> JSON gọn gàng.</p>

<h4>Nhiệm vụ 5 — Hoàn thiện đủ 5 loại middleware: <code>requestLogger</code>, 404 JSON và <code>errorHandler</code> chuẩn</h4>
<p><strong>Vì sao làm bước này:</strong> Slide gốc Slot 3.1 phân rõ 5 loại middleware (application-level, router-level, built-in, third-party, error-handling). Nhiệm vụ này khóa sổ tầng ghi log và tầng xử lý lỗi để mọi tình huống — kể cả JSON hỏng cú pháp, payload vượt quá 16 KB hay gõ nhầm URL — đều trả về JSON nhất quán (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-2-middleware">Chuyên sâu 2.2</a>).</p>
<div class="callout ok"><p><strong>Mới trong bài lab (bài nền chưa dạy) — cách đọc nhanh:</strong></p><ul><li><code>res.on(&#39;finish&#39;, () =&gt; { ... })</code>: sự kiện có sẵn của đối tượng phản hồi Node (<code>http.ServerResponse</code>), tự kích hoạt ngay khi server gửi xong header và body cho client. Vì <code>requestLogger</code> chạy ở đầu <code>app.js</code> <em>trước</em> khi các route quyết định mã <code>200</code>, <code>201</code>, <code>404</code> hay <code>409</code>, lắng nghe <code>&#39;finish&#39;</code> đảm bảo in ra đúng <code>res.statusCode</code> cuối cùng.</li><li><strong><code>req.originalUrl</code> so với <code>req.url</code>:</strong> Khi request đi vào một router gắn theo tiền tố (như <code>app.use(&#39;/api/rooms&#39;, roomsRouter)</code>), Express cắt phần tiền tố khỏi <code>req.url</code> (nên <code>GET /api/rooms/stats</code> chỉ thấy <code>req.url === &#39;/stats&#39;</code>), trong khi <code>req.originalUrl</code> luôn giữ trọn đường dẫn gốc client đã gọi (<code>&#39;/api/rooms/stats&#39;</code>). Dùng <code>req.originalUrl</code> trong logger và 404 giúp đường dẫn luôn chính xác.</li></ul></div>
<ol>
<li><strong><code>middleware/requestLogger.js</code> (custom application-level middleware):</strong> Tăng <code>counter</code>, gán <code>req.requestId = &#39;req-&#39; + counter</code>, gắn header phản hồi <code>res.setHeader(&#39;X-Request-Id&#39;, req.requestId)</code>, đăng ký sự kiện <code>res.on(&#39;finish&#39;, () =&gt; console.log(&#39;[REQ &#39; + req.requestId + &#39;] &#39; + req.method + &#39; &#39; + req.originalUrl + &#39; -&gt; &#39; + res.statusCode))</code>, rồi gọi <code>next()</code>.</li>
<li><strong><code>app.js</code> (middleware catch-all 404 JSON an toàn cho Express 5):</strong> Đặt ngay <em>sau</em> <code>/api/rooms</code> và <code>/api/bookings</code> và <em>trước</em> <code>app.use(errorHandler)</code>:
<pre><code class="language-javascript">app.use((req, res) =&gt; {
  res.status(404).json({ error: &#39;Route not found&#39;, path: req.originalUrl });
});</code></pre>
Chú ý ta dùng <code>app.use((req, res) =&gt; ...)</code> thay vì cú pháp Express 4 cũ <code>app.all(&#39;*&#39;, ...)</code> vì Express 5 sẽ ném lỗi ngay lúc khởi động!</li>
<li><strong><code>middleware/errorHandler.js</code> (error-handling middleware 4 tham số):</strong> Xử lý đủ 4 nhánh theo thứ tự:
  <ul>
  <li>Nếu <code>res.headersSent</code> đã là <code>true</code> thì chuyển tiếp <code>return next(err)</code>.</li>
  <li>JSON sai cú pháp do <code>express.json()</code> bắt: <code>err instanceof SyntaxError &amp;&amp; err.status === 400 &amp;&amp; &#39;body&#39; in err</code> → trả <code>400</code> <code>{ error: &#39;Invalid JSON payload&#39; }</code>.</li>
  <li>Payload vượt quá 16 KB: <code>err.type === &#39;entity.too.large&#39; || err.status === 413</code> → trả <code>413</code> <code>{ error: &#39;Payload too large (max 16 KB)&#39; }</code>.</li>
  <li>Lỗi nghiệp vụ 4xx (<code>HttpError</code> có <code>err.statusCode &gt;= 400 &amp;&amp; err.statusCode &lt; 500</code>) → trả đúng <code>err.statusCode</code> với <code>{ error: err.message }</code>.</li>
  <li>Lỗi bất ngờ còn lại → ghi log nội bộ <code>console.error(&#39;[ERROR]&#39;, err.message)</code> và trả <code>500</code> <code>{ error: &#39;Internal Server Error&#39; }</code> tuyệt đối không lộ <code>err.stack</code>.</li>
  </ul>
</li>
</ol>
<p><strong>Lệnh tự kiểm JSON hỏng (<code>400</code>), payload quá 16 KB (<code>413</code>), route lạ (<code>404</code>) và nhánh lỗi bất ngờ (<code>500</code>)</strong> (nhớ khởi động lại <code>npm start</code> trước; hai lệnh <code>node -e</code> chạy được trên cả macOS, Linux, Git Bash, PowerShell và <code>cmd</code>):</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. JSON hỏng cú pháp -&gt; 400 JSON</span>
curl -i -X POST http://127.0.0.1:9999/api/bookings -H "Content-Type: application/json" -d '{bad json'

<span class="tok-comment"># 2. Body vượt 16 KB -&gt; 413 JSON (dùng Node fetch gửi ~20 KB JSON)</span>
node -e "fetch('http://127.0.0.1:9999/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ roomCode: 'AL-301', studentId: 'SE180300', slot: 'S1', purpose: 'A'.repeat(20 * 1024) }) }).then(async r =&gt; console.log(r.status, await r.text()))"

<span class="tok-comment"># 3. Route không tồn tại -&gt; 404 JSON</span>
curl -i http://127.0.0.1:9999/api/does-not-exist

<span class="tok-comment"># 4. Nhánh 500 bất ngờ -&gt; kiểm thử độc lập middleware/errorHandler.js (không lộ stack trace)</span>
node -e "const express = require('express'); const errorHandler = require('./middleware/errorHandler'); const a = express(); a.get('/boom', () =&gt; { throw new Error('Simulated DB crash'); }); a.use(errorHandler); const s = a.listen(0, async () =&gt; { const r = await fetch('http://127.0.0.1:' + s.address().port + '/boom'); console.log('GET /boom (unexpected 500) -&gt; ' + r.status); console.log(await r.text()); s.close(); });"</code></pre>
<p><strong>Output log trên terminal của server</strong> (chạy thật, cho thấy third-party <code>morgan</code> và custom <code>requestLogger</code> chạy nối tiếp cho từng request; số thứ tự <code>req-N</code> trên máy bạn phụ thuộc số request đã gọi từ lúc bật server):</p>
<div class="out">GET /api/health 200
[REQ req-1] GET /api/health -&gt; 200
GET /api/rooms/search?q=ai 200
[REQ req-2] GET /api/rooms/search?q=ai -&gt; 200
GET /api/rooms/stats 200
[REQ req-3] GET /api/rooms/stats -&gt; 200
POST /api/rooms 201
[REQ req-4] POST /api/rooms -&gt; 201
PUT /api/rooms/ga-105 200
[REQ req-5] PUT /api/rooms/ga-105 -&gt; 200</div>
<p><strong>Output API cho JSON hỏng, route lạ 404 và tệp tĩnh:</strong></p>
<div class="out">POST /api/bookings (malformed JSON -&gt; 400) -&gt; 400 (X-Request-Id: req-12)
{"error":"Invalid JSON payload"}
GET /api/does-not-exist (JSON 404 catch-all) -&gt; 404 (X-Request-Id: req-13)
{"error":"Route not found","path":"/api/does-not-exist"}
GET /lab-rules.txt (express.static) -&gt; 200 (X-Request-Id: req-14)
LABFLOW CAMPUS LAB RULES
1. Book a room before entering and check in on time.
2. Do not unplug Oscilloscopes or GPU Workstations without permission.
3. Turn off AC and projector before leaving.</div>
<p><strong>Output chạy thật cho payload vượt 16 KB (<code>413</code>) và nhánh lỗi bất ngờ (<code>500</code> — ghi log nội bộ, không lộ stack trace):</strong></p>
<div class="out">POST /api/bookings (payload &gt; 16 KB -&gt; 413) -&gt; 413 (X-Request-Id: req-15)
{"error":"Payload too large (max 16 KB)"}
[ERROR] Simulated DB crash
GET /boom (unexpected 500) -&gt; 500
{"error":"Internal Server Error"}</div>
<p><strong>Đạt khi:</strong> Mọi response đều có header <code>X-Request-Id: req-N</code>; terminal in cả dòng <code>morgan</code> lẫn dòng <code>[REQ req-N]</code>; gửi <code>{bad json</code> trả <code>400</code> JSON; gửi body lớn hơn 16 KB trả <code>413</code> <code>{"error":"Payload too large (max 16 KB)"}</code>; gọi <code>GET /api/does-not-exist</code> trả <code>404</code> JSON; và lỗi bất ngờ in <code>[ERROR] ...</code> ở phía server nhưng chỉ trả client <code>500</code> <code>{"error":"Internal Server Error"}</code> không lộ stack trace.</p>

<h4>Nhiệm vụ 6 — Kiểm chứng hành vi Express 5, qua bộ kiểm 12/12 và soát vệ sinh bài nộp PE</h4>
<p><strong>Vì sao làm bước này:</strong> Kiểm chứng <code>app.js</code> import được độc lập không tự mở cổng (ý nghĩa cốt lõi của cặp <code>bin/www</code> + <code>app.js</code> trong Express Generator), tận mắt thấy bẫy ký tự đại diện <code>*</code> của Express 5, và chạy trọn bộ kiểm thử khói giúp bạn hình thành đúng tác phong phòng thi Practical Exam (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-7-1-exam-question-bank">Bài 7.1</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-final-exam-pe">Hướng dẫn PE</a>).</p>
<p>Trước tiên, ở Terminal 1 hãy nhấn <strong><code>Ctrl+C</code> rồi chạy lại <code>npm start</code></strong> để mảng RAM trong <code>data/store.js</code> quay về đúng dữ liệu gốc (3 phòng và 2 lượt đặt). Sau đó chạy lệnh kiểm Express 5 (dùng nháy kép ngoài nên chạy được trên cả bash/zsh, Git Bash, PowerShell và <code>cmd</code> của Windows) rồi chạy <code>npm run verify</code> trong thư mục <code>labflow-lab2/</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Ở Terminal 1: nhấn Ctrl+C rồi chạy lại npm start để làm sạch dữ liệu RAM</span>
<span class="tok-comment"># 2. Kiểm app.js export ra hàm (không tự listen) VÀ thấy tận mắt lỗi app.all(*) của Express 5</span>
node -e "const express = require('express'); const app = require('./app'); console.log('app.js exports function:', typeof app === 'function'); const demo = express(); try { demo.all('*', (req, res) =&gt; res.end()); } catch (e) { console.log('Express 5 app.all(*) error:', e.message); }"

<span class="tok-comment"># 3. Khi npm start mới vừa khởi động xong ở Terminal 1 (cổng 9999), chạy bộ kiểm 12 mục ở Terminal 2</span>
npm run verify</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy <code>npm run verify</code> trên server đã bị đổi dữ liệu RAM.</strong> <em>Triệu chứng:</em> Mục <code>3</code>, <code>5</code>, <code>6</code> hoặc <code>9</code> bỗng nhiên FAIL (ví dụ <code>totalRooms</code> ra <code>4</code> thay vì <code>3</code>, <code>POST /api/rooms</code> cho <code>GA-105</code> trả <code>409</code> thay vì <code>201</code>, hoặc đếm lịch đặt của <code>AL-301</code> ra <code>2</code> thay vì <code>1</code>). <em>Nguyên nhân:</em> <code>data/store.js</code> lưu trên RAM — nếu bạn vừa tự POST <code>GA-105</code>, thêm/xoá booking ở Nhiệm vụ 3–5, hoặc chạy <code>verify</code> lần hai sau một lần fail giữa chừng chưa kịp dọn dữ liệu, thì trạng thái khởi đầu đã bị lệch. <em>Cách sửa:</em> Luôn nhấn <code>Ctrl+C</code> rồi chạy lại <code>npm start</code> ở Terminal 1 trước khi gọi <code>npm run verify</code>.</p></div>
<p><strong>Output kiểm tra Express 5</strong> (chạy thật trên máy soạn: Node <code>v26.8.1</code>, <code>express@5.3.0</code>):</p>
<div class="out">app.js exports function: true
Express 5 app.all(*) error: Missing parameter name at index 1: *; visit https://git.new/pathToRegexpError for info</div>
<p><strong>Output chạy <code>npm run verify</code></strong> (chạy thật trên lời giải hoàn chỉnh):</p>
<div class="out">PASS [1/12] GET /api/health returns 200 JSON with X-Request-Id header
PASS [2/12] GET /lab-rules.txt served by express.static(public)
PASS [3/12] GET /api/rooms filters by building and minSeats query params
PASS [4/12] GET /api/rooms/search?q=ai works (static route before /:code)
PASS [5/12] GET /api/rooms/stats returns room summary counts
PASS [6/12] POST /api/rooms enforces auth (401), validation (400), create (201), duplicate (409)
PASS [7/12] PUT (full replace) and PATCH (partial update) on /api/rooms/:code normalize code
PASS [8/12] DELETE /api/rooms/GA-105 succeeds without hanging (next() fixed) and 404 on repeat
PASS [9/12] GET /api/bookings filters cleanly and invalid :id returns 400 JSON (4-arg errorHandler)
PASS [10/12] POST &amp; DELETE /api/bookings enforce room status (409), slot conflict (409), missing room (404)
PASS [11/12] Malformed JSON returns 400 JSON and payload &gt; 16 KB returns 413 JSON
PASS [12/12] Unknown route returns 404 JSON via Express 5-safe catch-all middleware
ALL PASSED: 12/12</div>
<p><strong>Các bước vệ sinh nộp bài PE:</strong> Trong Practical Exam SDN302 của FPTU, tuyệt đối <strong>không nén kèm <code>node_modules/</code> và <code>.env</code></strong> (nộp kèm có thể bị 0 điểm hoặc vượt dung lượng nộp). Hãy tạo <code>.gitignore</code>, rà soát toàn bộ tệp trong thư mục và nén bản sạch:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Tạo tệp .gitignore (chạy trong bash/zsh/Git Bash) và kiểm tra đủ hai dòng</span>
printf 'node_modules/&#92;n.env&#92;n' &gt; .gitignore
cat .gitignore

<span class="tok-comment"># 2. Liệt kê mọi tệp và thư mục ẩn trong labflow-lab2/ trước khi nén</span>
ls -A

<span class="tok-comment"># 3. Nén thư mục nộp loại trừ node_modules/ và .env (macOS / Linux / Git Bash)</span>
zip -r ../labflow-lab2-submit.zip . -x "node_modules/*" ".env" ".DS_Store"
<span class="tok-comment"># Trên Windows PowerShell / Git Bash (dùng bsdtar có sẵn):</span>
<span class="tok-comment"># tar -a -cf ../labflow-lab2-submit.zip --exclude=node_modules --exclude=.env .</span></code></pre>
<p><strong>Cuối lab cần nộp gì:</strong> (1) Tệp nén sạch <code>labflow-lab2-submit.zip</code> chứa mã nguồn và <code>.gitignore</code> (tuyệt đối <strong>không có</strong> <code>node_modules/</code> và <code>.env</code>), và (2) ảnh chụp màn hình hoặc log terminal cho thấy <code>npm run verify</code> in ra <code>ALL PASSED: 12/12</code>.</p>
<p><strong>Đạt khi:</strong> Lệnh kiểm Express 5 in <code>app.js exports function: true</code> kèm thông báo <code>Missing parameter name at index 1: *</code>; <code>npm run verify</code> (chạy sau khi khởi động lại <code>npm start</code>) thoát với mã <code>0</code> in <code>ALL PASSED: 12/12</code>; tệp <code>.gitignore</code> tồn tại và chứa đủ hai dòng <code>node_modules/</code> và <code>.env</code>; và tệp nén nộp bài không chứa <code>node_modules/</code> hay <code>.env</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên <code>app.use(express.json())</code> hoặc đặt nó sau route (và Postman quên header <code>Content-Type</code>).</strong> <em>Triệu chứng:</em> <code>req.body</code> bị <code>undefined</code> khi gọi <code>POST</code>/<code>PUT</code>/<code>PATCH</code> dù bạn có gửi JSON. <em>Nguyên nhân:</em> Hoặc bạn chưa gắn <code>express.json()</code>, hoặc gắn nó bên dưới router (Lỗi 1), hoặc trên Postman bạn chọn nhầm <em>Body → raw → Text</em> thay vì <em>JSON</em> (thiếu header <code>Content-Type: application/json</code>). <em>Cách sửa:</em> Gắn <code>app.use(express.json({ limit: &#39;16kb&#39; }))</code> ngay đầu <code>app.js</code> trước mọi router, và luôn gửi kèm <code>Content-Type: application/json</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Khai báo <code>/:code</code> trước <code>/search</code> hoặc <code>/stats</code>.</strong> <em>Triệu chứng:</em> Gọi <code>GET /api/rooms/search?q=AI</code> nhận về <code>404 Room "search" not found</code>. <em>Nguyên nhân:</em> Express so khớp route từ trên xuống; <code>/:code</code> khớp mọi đoạn đường dẫn đơn, bao gồm cả chữ <code>"search"</code>. <em>Cách sửa:</em> Luôn khai báo mọi route tĩnh (<code>/search</code>, <code>/stats</code>) phía trên route có tham số động (<code>/:code</code>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Viết error handler chỉ có 3 tham số <code>(err, req, res)</code>.</strong> <em>Triệu chứng:</em> Hàm xử lý lỗi của bạn không bao giờ chạy, Express tự trả về trang HTML lộ stack trace. <em>Nguyên nhân:</em> Express kiểm tra <code>fn.length === 4</code> để phân biệt error handler với middleware thường. <em>Cách sửa:</em> Luôn giữ đủ 4 tham số <code>(err, req, res, next)</code> (và dùng <code>next</code> trong nhánh <code>if (res.headersSent) return next(err);</code>), đồng thời đặt nó ở dòng <code>app.use(...)</code> cuối cùng của <code>app.js</code>.</p></div>

<ul>
<li><strong>Quên gọi <code>next()</code> trong custom middleware (hoặc gọi <code>next()</code> sau khi đã <code>res.json()</code>):</strong> Quên <code>next()</code> khi chưa gửi phản hồi làm kết nối bị treo tới khi timeout (gây lỗi Cloudflare <code>524</code> ngoài thực tế). Ngược lại, gọi <code>res.status(401).json(...)</code> mà thiếu <code>return</code> rồi chạy tiếp xuống <code>next()</code> sẽ nổ lỗi <code>Error [ERR_HTTP_HEADERS_SENT]: Cannot set headers after they are sent</code>. Nguyên tắc vàng: mỗi nhánh phải hoặc <code>return res....</code> HOẶC gọi <code>next()</code>/<code>next(err)</code> — không bỏ trống, không làm cả hai.</li>
<li><strong>Chép <code>app.all(&#39;*&#39;, ...)</code> của Express 4 lên Express 5, hoặc quên <code>wrapAsync</code>:</strong> Trên Express 5 (dùng <code>path-to-regexp</code> v8), ký tự đại diện <code>*</code> không đặt tên làm app crash ngay lúc khởi động với <code>Missing parameter name at index 1: *</code> (hãy dùng <code>app.use((req, res) =&gt; ...)</code> cho 404, hoặc đặt tên <code>/*splat</code> khi thật sự cần wildcard). Ngoài ra, Express 5 tự bắt lỗi Promise bị reject trong route <code>async</code> nhưng Express 4 (của <code>express-generator</code>) thì <em>không</em> — giữ <code>wrapAsync</code> giúp code bạn an toàn trên cả hai bản.</li>
<li><strong>Gán trực tiếp <code>req.query = ...</code> trên Express 5:</strong> Từ Express 5, <code>req.query</code> là một getter chỉ đọc; gán đè lên nó sẽ không có tác dụng hoặc gây lỗi. Luôn đọc từng tham số ra biến cục bộ (vd <code>const q = String(req.query.q || &#39;&#39;).trim()</code>).</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự tay làm trước. Chỉ mở từng bậc gợi ý khi thật sự bị kẹt.</p>

<details><summary>Gợi ý 1 — Hướng nghĩ: danh sách thứ tự dây chuyền</summary>
<p>Lần theo đường đi của một request từ trên xuống dưới trong <code>app.js</code>:</p>
<ol>
<li>Ghi log trước tiên: <code>morgan</code> → <code>requestLogger</code> (để kể cả request 400, 404 hay tệp tĩnh đều có log và có header <code>X-Request-Id</code>).</li>
<li>Middleware có sẵn (built-in) tiếp theo: <code>express.json({ limit: &#39;16kb&#39; })</code> → <code>express.static(path.join(__dirname, &#39;public&#39;))</code>.</li>
<li>Các route tiếp theo: <code>/api/health</code> → <code>/api/rooms</code> (bên trong nó: <code>router.param</code>, rồi <code>/</code>, <code>/search</code>, <code>/stats</code>, cuối cùng mới tới <code>/:code</code>) → <code>/api/bookings</code>.</li>
<li>Middleware bắt 404 JSON <code>app.use((req, res) =&gt; ...)</code> đặt sau toàn bộ route hợp lệ.</li>
<li><code>errorHandler(err, req, res, next)</code> 4 tham số đặt ở dòng cuối cùng.</li>
</ol>
</details>

<details><summary>Gợi ý 2 — Các hàm và chữ ký trọng tâm cho Nhiệm vụ 3–5</summary>
<ul>
<li><strong><code>router.param(&#39;code&#39;, fn)</code>:</strong> Tự chạy mỗi khi một route trong router đó chứa <code>:code</code>. Gán <code>req.params.code = String(value).trim().toUpperCase()</code> rồi gọi <code>next()</code>.</li>
<li><strong><code>PUT</code> so với <code>PATCH</code>:</strong> Ở <code>PUT /:code</code>, dùng lại <code>validateRoomBody(false)</code> rồi gọi <code>store.replaceRoom(...)</code> với giá trị mặc định <code>equipment: req.body.equipment || []</code> và <code>status: req.body.status || &#39;AVAILABLE&#39;</code>. Ở <code>PATCH /:code</code>, gom một đối tượng <code>fields = {}</code> chỉ chứa các trường khác <code>undefined</code> rồi đưa cho <code>store.patchRoom(...)</code>.</li>
<li><strong><code>requestLogger</code>:</strong> Lắng nghe <code>res.on(&#39;finish&#39;, () =&gt; { ... })</code> để chỉ in <code>res.statusCode</code> <em>sau khi</em> route handler đã quyết định xong mã trạng thái (200, 201, 404, 409…).</li>
<li><strong><code>errorHandler</code> cho lỗi JSON &amp; quá dung lượng:</strong> <code>body-parser</code> của Express tạo lỗi <code>err instanceof SyntaxError &amp;&amp; err.status === 400 &amp;&amp; &#39;body&#39; in err</code> khi JSON sai cú pháp, và <code>err.type === &#39;entity.too.large&#39; || err.status === 413</code> khi thân request vượt quá <code>limit: &#39;16kb&#39;</code>.</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Khung gần lời giải cho <code>app.js</code> và <code>errorHandler.js</code></summary>
<pre><code class="language-javascript"><span class="tok-comment">// Khung thứ tự gắn middleware trong app.js</span>
app.use(morgan(&#39;:method :url :status&#39;));
app.use(requestLogger);
app.use(express.json({ limit: &#39;16kb&#39; }));
app.use(express.static(path.join(__dirname, &#39;public&#39;)));
app.get(&#39;/api/health&#39;, ...);
app.use(&#39;/api/rooms&#39;, roomsRouter);
app.use(&#39;/api/bookings&#39;, bookingsRouter);
app.use((req, res) =&gt; res.status(404).json({ error: &#39;Route not found&#39;, path: req.originalUrl }));
app.use(errorHandler);

<span class="tok-comment">// Khung middleware/errorHandler.js (BẮT BUỘC đủ 4 tham số!)</span>
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err instanceof SyntaxError &amp;&amp; err.status === 400 &amp;&amp; &#39;body&#39; in err) {
    return res.status(400).json({ error: &#39;Invalid JSON payload&#39; });
  }
  if (err.type === &#39;entity.too.large&#39; || err.status === 413) {
    return res.status(413).json({ error: &#39;Payload too large (max 16 KB)&#39; });
  }
  if (err.statusCode &amp;&amp; err.statusCode &gt;= 400 &amp;&amp; err.statusCode &lt; 500) {
    return res.status(err.statusCode).json({ error: err.message });
  }
  console.error(&#39;[ERROR]&#39;, err.message);
  res.status(500).json({ error: &#39;Internal Server Error&#39; });
}</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<p>Tự chấm trung thực trước khi mở lời giải tham khảo. Tổng đúng <strong>10 điểm</strong>:</p>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Chẩn đoán 4 lỗi &amp; đọc cấu trúc Generator</td><td>1</td><td>Chạy <code>npm run diagnose</code> trên bản khởi đầu và chỉ đúng nguyên nhân cả 4 lỗi (body undefined 500, nuốt <code>search</code> 404, treo DELETE, lộ HTML stack).</td></tr>
<tr><td>Nhiệm vụ 2 — Giải cứu dây chuyền (vá đủ 4 lỗi)</td><td>2</td><td><code>express.json</code> + <code>express.static</code> đặt trước route; <code>/search</code> trước <code>/:code</code>; <code>requireStaffKey</code> gọi <code>next()</code>; <code>errorHandler</code> đủ 4 tham số.</td></tr>
<tr><td>Nhiệm vụ 3 — Hoàn thiện Router <code>/api/rooms</code> &amp; validation</td><td>2</td><td><code>router.param(&#39;code&#39;)</code>, lọc query, <code>/search</code>, <code>/stats</code>, <code>validateRoomBody</code>, <code>POST</code> (401/400/201/409), <code>PUT</code> (thay toàn bộ), <code>PATCH</code> (sửa phần), <code>DELETE</code> đạt mục 3–8.</td></tr>
<tr><td>Nhiệm vụ 4 — Hoàn thiện Router <code>/api/bookings</code> có <code>wrapAsync</code></td><td>2</td><td>Lọc query, kiểm <code>:id</code> nguyên dương (400), phòng không tồn tại (404), bảo trì/trùng slot (409), <code>POST</code> 201, <code>DELETE</code> có key đạt mục 9–10.</td></tr>
<tr><td>Nhiệm vụ 5 — Đủ 5 loại middleware &amp; lỗi JSON chuẩn</td><td>2</td><td><code>morgan</code> + <code>requestLogger</code> (<code>X-Request-Id</code> + log finish), catch-all 404 JSON kiểu Express 5, <code>errorHandler</code> xử lý 400 JSON / 413 quá tải / 500 an toàn đạt mục 1, 2, 11, 12.</td></tr>
<tr><td>Nhiệm vụ 6 — Kiểm Express 5, <code>verify.mjs</code> 12/12 &amp; vệ sinh PE</td><td>1</td><td><code>app.js</code> export hàm sạch, kiểm chứng lỗi <code>app.all(&#39;*&#39;)</code> Express 5, <code>npm run verify</code> in <code>ALL PASSED: 12/12</code>, có <code>.gitignore</code> đủ 2 dòng và không nộp <code>node_modules/</code> hay <code>.env</code>.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td><strong>Mục tiêu ≥ 8/10 không cần mở lời giải (đủ độ cứng cho phòng thi PE).</strong></td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Dưới đây là toàn bộ 7 tệp đã hoàn thiện (8 tệp còn lại trong phần Chuẩn bị — <code>package.json</code>, <code>bin/www</code>, <code>data/rooms.json</code>, <code>data/store.js</code>, <code>public/lab-rules.txt</code>, <code>middleware/httpError.js</code>, <code>diagnose.mjs</code> và <code>verify.mjs</code> — giữ nguyên không đổi):</p>

<p><strong>1. <code>app.js</code>:</strong></p>
<pre><code class="language-javascript">// Complete app.js (Express Generator style — exports app without calling listen())
const express = require('express');
const path = require('node:path');
const morgan = require('morgan');

const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const roomsRouter = require('./routes/rooms');
const bookingsRouter = require('./routes/bookings');

const app = express();

// 1. Third-party logger (compact deterministic format)
if (process.env.DISABLE_MORGAN !== '1') {
  app.use(morgan(':method :url :status'));
}

// 2. Custom application-level middleware (X-Request-Id + finish log)
app.use(requestLogger);

// 3. Built-in JSON body parser BEFORE all routes (BUG 1 fixed!)
app.use(express.json({ limit: '16kb' }));

// 4. Built-in static file middleware for ./public (serves /lab-rules.txt)
app.use(express.static(path.join(__dirname, 'public')));

// 5. Health endpoint
app.get('/api/health', (req, res) =&gt; {
  res.json({ status: 'ok', service: 'labflow-express' });
});

// 6. Resource routers
app.use('/api/rooms', roomsRouter);
app.use('/api/bookings', bookingsRouter);

// 7. JSON 404 catch-all (Express 5-safe: avoids app.all('*') which throws in Express 5!)
app.use((req, res) =&gt; {
  res.status(404).json({ error: 'Route not found', path: req.originalUrl });
});

// 8. Centralized 4-arg error handler MUST be mounted LAST (BUG 4 fixed!)
app.use(errorHandler);

module.exports = app;</code></pre>

<p><strong>2. <code>middleware/requireStaffKey.js</code>:</strong></p>
<pre><code class="language-javascript">// Custom route-level auth middleware (BUG 3 fixed: calls next() after verifying x-api-key)
// DEMO ONLY: real secrets must NEVER live in source code — in real apps/PE read strictly from .env with NO fallback.
const EXPECTED_KEY = process.env.STAFF_API_KEY || 'labflow-staff-2026';

function requireStaffKey(req, res, next) {
  const key = req.headers['x-api-key'];
  if (!key || key !== EXPECTED_KEY) {
    return res.status(401).json({ error: 'Unauthorized: missing or invalid x-api-key' });
  }
  req.staff = { role: 'STAFF' };
  next();
}

module.exports = requireStaffKey;</code></pre>
<p><em>Lưu ý bảo mật:</em> Khoá thật <strong>không bao giờ</strong> được để trong mã nguồn hay đặt giá trị dự phòng cứng — trong dự án thực tế và bài thi PE, hãy đọc hoàn toàn từ <code>process.env</code> (qua tệp <code>.env</code> đã đưa vào <code>.gitignore</code>).</p>

<p><strong>3. <code>middleware/requestLogger.js</code>:</strong></p>
<pre><code class="language-javascript">// Custom application-level middleware: attaches X-Request-Id and logs each completed request
let counter = 0;

function requestLogger(req, res, next) {
  counter += 1;
  req.requestId = 'req-' + counter;
  res.setHeader('X-Request-Id', req.requestId);

  res.on('finish', () =&gt; {
    console.log('[REQ ' + req.requestId + '] ' + req.method + ' ' + req.originalUrl + ' -&gt; ' + res.statusCode);
  });

  next();
}

module.exports = requestLogger;</code></pre>

<p><strong>4. <code>middleware/validateRoom.js</code>:</strong></p>
<pre><code class="language-javascript">// Router-level validation middleware for POST and PUT room payloads
const { HttpError } = require('./httpError');

const VALID_STATUSES = ['AVAILABLE', 'MAINTENANCE'];

function validateRoomBody(requireCode) {
  return function checkRoom(req, res, next) {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return next(new HttpError(400, 'Request body must be a JSON object'));
    }
    if (requireCode) {
      if (typeof body.code !== 'string' || body.code.trim().length &lt; 2) {
        return next(new HttpError(400, 'code must be a non-empty string (min 2 chars)'));
      }
    }
    if (typeof body.name !== 'string' || !body.name.trim()) {
      return next(new HttpError(400, 'name is required'));
    }
    if (typeof body.building !== 'string' || !body.building.trim()) {
      return next(new HttpError(400, 'building is required'));
    }
    if (!Number.isInteger(body.seats) || body.seats &lt; 1 || body.seats &gt; 200) {
      return next(new HttpError(400, 'seats must be an integer between 1 and 200'));
    }
    if (body.status !== undefined &amp;&amp; !VALID_STATUSES.includes(body.status)) {
      return next(new HttpError(400, 'status must be AVAILABLE or MAINTENANCE'));
    }
    if (
      body.equipment !== undefined &amp;&amp;
      (!Array.isArray(body.equipment) || body.equipment.some((x) =&gt; typeof x !== 'string'))
    ) {
      return next(new HttpError(400, 'equipment must be an array of strings'));
    }
    next();
  };
}

module.exports = { validateRoomBody, VALID_STATUSES };</code></pre>

<p><strong>5. <code>middleware/errorHandler.js</code>:</strong></p>
<pre><code class="language-javascript">// Centralized error-handling middleware (BUG 4 fixed: MUST keep all 4 params!)
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  // Malformed JSON from express.json()
  if (err instanceof SyntaxError &amp;&amp; err.status === 400 &amp;&amp; 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  // Oversized body rejected by express.json({ limit: '16kb' })
  if (err.type === 'entity.too.large' || err.status === 413) {
    return res.status(413).json({ error: 'Payload too large (max 16 KB)' });
  }

  // Known 4xx HttpError
  if (err.statusCode &amp;&amp; err.statusCode &gt;= 400 &amp;&amp; err.statusCode &lt; 500) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  // Unexpected 500: log internally, never leak err.stack to clients
  console.error('[ERROR]', err.message);
  res.status(500).json({ error: 'Internal Server Error' });
}

module.exports = errorHandler;</code></pre>

<p><strong>6. <code>routes/rooms.js</code>:</strong></p>
<pre><code class="language-javascript">// Complete /api/rooms resource Router (BUG 2 fixed: static routes BEFORE /:code)
const express = require('express');
const store = require('../data/store');
const requireStaffKey = require('../middleware/requireStaffKey');
const { validateRoomBody, VALID_STATUSES } = require('../middleware/validateRoom');
const { HttpError } = require('../middleware/httpError');

const router = express.Router();

// Router-level param middleware: normalize :code to uppercase for every /:code route
router.param('code', (req, res, next, value) =&gt; {
  req.params.code = String(value).trim().toUpperCase();
  next();
});

// GET /api/rooms?building=Alpha&amp;status=AVAILABLE&amp;minSeats=30
router.get('/', (req, res, next) =&gt; {
  let list = store.getRooms();

  if (req.query.building) {
    const b = String(req.query.building).trim().toLowerCase();
    list = list.filter((r) =&gt; r.building.toLowerCase() === b);
  }
  if (req.query.status) {
    const st = String(req.query.status).trim().toUpperCase();
    list = list.filter((r) =&gt; r.status === st);
  }
  if (req.query.minSeats !== undefined &amp;&amp; req.query.minSeats !== '') {
    const min = Number(req.query.minSeats);
    if (!Number.isFinite(min) || min &lt; 0) {
      return next(new HttpError(400, 'minSeats must be a non-negative number'));
    }
    list = list.filter((r) =&gt; r.seats &gt;= min);
  }

  res.json({ total: list.length, data: list });
});

// Static route BEFORE /:code (BUG 2 fixed)
router.get('/search', (req, res) =&gt; {
  const q = String(req.query.q || '').trim().toLowerCase();
  const matches = store.getRooms().filter((r) =&gt; {
    if (!q) return true;
    const inCode = r.code.toLowerCase().includes(q);
    const inName = r.name.toLowerCase().includes(q);
    const inEquip = (r.equipment || []).some((e) =&gt; e.toLowerCase().includes(q));
    return inCode || inName || inEquip;
  });
  res.json({ query: q, total: matches.length, data: matches });
});

// Static route BEFORE /:code
router.get('/stats', (req, res) =&gt; {
  const list = store.getRooms();
  const available = list.filter((r) =&gt; r.status === 'AVAILABLE').length;
  const maintenance = list.filter((r) =&gt; r.status === 'MAINTENANCE').length;
  const totalSeats = list.reduce((sum, r) =&gt; sum + r.seats, 0);
  res.json({ totalRooms: list.length, available, maintenance, totalSeats });
});

// Dynamic route AFTER all static routes
router.get('/:code', (req, res, next) =&gt; {
  const room = store.findRoom(req.params.code);
  if (!room) {
    return next(new HttpError(404, 'Room ' + req.params.code + ' not found'));
  }
  res.json(room);
});

// POST /api/rooms (staff only + validated body)
router.post('/', requireStaffKey, validateRoomBody(true), (req, res, next) =&gt; {
  const code = req.body.code.trim().toUpperCase();
  if (store.findRoom(code)) {
    return next(new HttpError(409, 'Room ' + code + ' already exists'));
  }
  const created = store.addRoom({
    code,
    name: req.body.name.trim(),
    building: req.body.building.trim(),
    seats: req.body.seats,
    equipment: req.body.equipment || [],
    status: req.body.status || 'AVAILABLE',
  });
  res.status(201).json(created);
});

// PUT /api/rooms/:code (full replace)
router.put('/:code', requireStaffKey, validateRoomBody(false), (req, res, next) =&gt; {
  if (!store.findRoom(req.params.code)) {
    return next(new HttpError(404, 'Room ' + req.params.code + ' not found'));
  }
  const updated = store.replaceRoom(req.params.code, {
    code: req.params.code,
    name: req.body.name.trim(),
    building: req.body.building.trim(),
    seats: req.body.seats,
    equipment: req.body.equipment || [],
    status: req.body.status || 'AVAILABLE',
  });
  res.json(updated);
});

// PATCH /api/rooms/:code (partial update)
router.patch('/:code', requireStaffKey, (req, res, next) =&gt; {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length === 0) {
    return next(new HttpError(400, 'PATCH body must be a non-empty JSON object'));
  }
  if (!store.findRoom(req.params.code)) {
    return next(new HttpError(404, 'Room ' + req.params.code + ' not found'));
  }

  const fields = {};
  if (body.name !== undefined) {
    if (typeof body.name !== 'string' || !body.name.trim()) {
      return next(new HttpError(400, 'name must be a non-empty string'));
    }
    fields.name = body.name.trim();
  }
  if (body.building !== undefined) {
    if (typeof body.building !== 'string' || !body.building.trim()) {
      return next(new HttpError(400, 'building must be a non-empty string'));
    }
    fields.building = body.building.trim();
  }
  if (body.seats !== undefined) {
    if (!Number.isInteger(body.seats) || body.seats &lt; 1 || body.seats &gt; 200) {
      return next(new HttpError(400, 'seats must be an integer between 1 and 200'));
    }
    fields.seats = body.seats;
  }
  if (body.status !== undefined) {
    if (!VALID_STATUSES.includes(body.status)) {
      return next(new HttpError(400, 'status must be AVAILABLE or MAINTENANCE'));
    }
    fields.status = body.status;
  }
  if (body.equipment !== undefined) {
    if (!Array.isArray(body.equipment) || body.equipment.some((x) =&gt; typeof x !== 'string')) {
      return next(new HttpError(400, 'equipment must be an array of strings'));
    }
    fields.equipment = body.equipment;
  }

  const updated = store.patchRoom(req.params.code, fields);
  res.json(updated);
});

// DELETE /api/rooms/:code (staff only)
router.delete('/:code', requireStaffKey, (req, res, next) =&gt; {
  const removed = store.deleteRoom(req.params.code);
  if (!removed) {
    return next(new HttpError(404, 'Room ' + req.params.code + ' not found'));
  }
  res.json({ deleted: removed.code });
});

module.exports = router;</code></pre>

<p><strong>7. <code>routes/bookings.js</code>:</strong></p>
<pre><code class="language-javascript">// Complete /api/bookings resource Router with wrapAsync (safe on Express 4 &amp; Express 5)
const express = require('express');
const store = require('../data/store');
const requireStaffKey = require('../middleware/requireStaffKey');
const { HttpError, wrapAsync } = require('../middleware/httpError');

const router = express.Router();

// GET /api/bookings?roomCode=AL-301&amp;studentId=SE180101
router.get('/', (req, res) =&gt; {
  let list = store.getBookings();
  if (req.query.roomCode) {
    const code = String(req.query.roomCode).trim().toUpperCase();
    list = list.filter((b) =&gt; b.roomCode === code);
  }
  if (req.query.studentId) {
    const sid = String(req.query.studentId).trim().toUpperCase();
    list = list.filter((b) =&gt; b.studentId === sid);
  }
  res.json({ total: list.length, data: list });
});

// GET /api/bookings/:id — req.params.id is ALWAYS a string, so validate integer first
router.get(
  '/:id',
  wrapAsync(async (req, res) =&gt; {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id &lt;= 0) {
      throw new HttpError(400, 'Booking id must be a positive integer');
    }
    const booking = await Promise.resolve(store.findBooking(id));
    if (!booking) {
      throw new HttpError(404, 'Booking ' + id + ' not found');
    }
    res.json(booking);
  })
);

// POST /api/bookings — checks room exists, room is AVAILABLE, and slot has no conflict
router.post(
  '/',
  wrapAsync(async (req, res) =&gt; {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new HttpError(400, 'Request body must be a JSON object');
    }
    if (typeof body.roomCode !== 'string' || !body.roomCode.trim()) {
      throw new HttpError(400, 'roomCode is required');
    }
    if (typeof body.studentId !== 'string' || !body.studentId.trim()) {
      throw new HttpError(400, 'studentId is required');
    }
    if (typeof body.slot !== 'string' || !body.slot.trim()) {
      throw new HttpError(400, 'slot is required');
    }

    const room = await Promise.resolve(store.findRoom(body.roomCode));
    if (!room) {
      throw new HttpError(404, 'Room ' + body.roomCode.trim().toUpperCase() + ' not found');
    }
    if (room.status !== 'AVAILABLE') {
      throw new HttpError(409, 'Room ' + room.code + ' is currently ' + room.status);
    }
    if (store.hasSlotConflict(room.code, body.slot.trim())) {
      throw new HttpError(409, 'Room ' + room.code + ' is already booked for slot ' + body.slot.trim());
    }

    const created = store.addBooking(body);
    res.status(201).json(created);
  })
);

// DELETE /api/bookings/:id (staff only)
router.delete(
  '/:id',
  requireStaffKey,
  wrapAsync(async (req, res) =&gt; {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id &lt;= 0) {
      throw new HttpError(400, 'Booking id must be a positive integer');
    }
    const removed = await Promise.resolve(store.deleteBooking(id));
    if (!removed) {
      throw new HttpError(404, 'Booking ' + id + ' not found');
    }
    res.json({ deleted: removed.id });
  })
);

module.exports = router;</code></pre>

<p><strong>Output thật khi chạy <code>npm run verify</code> trên lời giải tham khảo:</strong></p>
<div class="out">PASS [1/12] GET /api/health returns 200 JSON with X-Request-Id header
PASS [2/12] GET /lab-rules.txt served by express.static(public)
PASS [3/12] GET /api/rooms filters by building and minSeats query params
PASS [4/12] GET /api/rooms/search?q=ai works (static route before /:code)
PASS [5/12] GET /api/rooms/stats returns room summary counts
PASS [6/12] POST /api/rooms enforces auth (401), validation (400), create (201), duplicate (409)
PASS [7/12] PUT (full replace) and PATCH (partial update) on /api/rooms/:code normalize code
PASS [8/12] DELETE /api/rooms/GA-105 succeeds without hanging (next() fixed) and 404 on repeat
PASS [9/12] GET /api/bookings filters cleanly and invalid :id returns 400 JSON (4-arg errorHandler)
PASS [10/12] POST &amp; DELETE /api/bookings enforce room status (409), slot conflict (409), missing room (404)
PASS [11/12] Malformed JSON returns 400 JSON and payload &gt; 16 KB returns 413 JSON
PASS [12/12] Unknown route returns 404 JSON via Express 5-safe catch-all middleware
ALL PASSED: 12/12</div>

<p><strong>Vì sao chọn các quyết định thiết kế này:</strong> (1) Tách <code>bin/www</code> khỏi <code>app.js</code> cho phép script test import thẳng <code>app</code> mà không đụng cổng TCP. (2) Đặt <code>morgan</code> và <code>requestLogger</code> lên trên cùng đảm bảo ngay cả request gửi JSON hỏng (<code>400</code>) hay sai URL (<code>404</code>) vẫn được gắn <code>X-Request-Id</code> và ghi log đầy đủ. (3) Gom bước viết hoa <code>:code</code> vào <code>router.param(&#39;code&#39;, ...)</code> loại bỏ việc lặp lại <code>.toUpperCase()</code> ở cả 4 route <code>GET</code>/<code>PUT</code>/<code>PATCH</code>/<code>DELETE</code>. (4) Dùng <code>wrapAsync</code> và <code>app.use((req, res) =&gt; ...)</code> giúp code chạy chuẩn 100% trên cả Express 5 lẫn Express 4 (ở lớp dùng Express Generator). (5) Chặn giới hạn <code>16kb</code> và xử lý <code>SyntaxError</code>/<code>entity.too.large</code>/<code>500</code> tập trung trong <code>errorHandler</code> 4 tham số giúp chống tràn RAM DoS và tuyệt đối không lộ stack trace.</p>
</details>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li><strong>1. Lồng router con với <code>mergeParams: true</code>:</strong> Gắn thêm tuyến lồng <code>GET /api/rooms/:code/bookings</code> bằng một router con <code>express.Router({ mergeParams: true })</code> để gọi <code>GET /api/rooms/al-301/bookings</code> chỉ trả các lượt đặt của phòng <code>AL-301</code> (hoặc <code>404</code> nếu mã phòng không tồn tại). <em>Đạt khi:</em> bạn giải thích được vì sao nếu bỏ <code>mergeParams: true</code> thì <code>req.params.code</code> bên trong router con bị <code>undefined</code>.</li>
<li><strong>2. Tự viết middleware giới hạn tần suất (rate limiter) trên RAM:</strong> Tạo <code>middleware/rateLimit.js</code> đếm số request theo IP trong cửa sổ 60 giây; nếu một IP vượt 30 request/phút thì trả thẳng <code>429 Too Many Requests</code> kèm header <code>Retry-After</code> (không gọi <code>next()</code>) — bước chạy đà trước khi học <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-2-production">Chương 8: Gia cố production</a>. <em>Đạt khi:</em> gửi nhanh 31 lần <code>fetch</code> tới <code>/api/health</code> nhận 30 lần <code>200</code> và lần thứ 31 nhận <code>429</code>.</li>
<li><strong>3. Viết kiểm thử tích hợp không đụng cổng bằng <code>node:test</code>:</strong> Tạo <code>tests/api.test.mjs</code> dùng module có sẵn <code>node:test</code> và <code>http.createServer(app).listen(0)</code> (hệ điều hành tự cấp cổng trống) import trực tiếp <code>app.js</code> — chứng minh thực tế lý do Express Generator tách <code>app.js</code> khỏi <code>bin/www</code>. <em>Đạt khi:</em> <code>node --test</code> chạy xanh ngay cả khi <code>npm start</code> đang chiếm cổng <code>9999</code>.</li>
</ul>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Ở đội backend thật (như kỳ OJT tại FPT Software hay khi tự vận hành <code>cuongthai.com</code>), ticket hằng ngày của bạn chính là những việc bạn vừa làm: thêm một resource router mới có middleware xác thực và kiểm dữ liệu, sửa route bị <code>/:id</code> nuốt gây 404, điều tra API bị treo do quên <code>next()</code>, hoặc vá báo cáo kiểm thử bảo mật (security audit) vì server lỡ trả HTML stack trace.</p>
<ul>
<li><strong>Câu 1: &ldquo;Middleware trong Express hoạt động thế nào, quên gọi <code>next()</code> sẽ xảy ra chuyện gì, và Express nhận diện error handler bằng cách nào?&rdquo;</strong><br><em>Trả lời mẫu:</em> &ldquo;Middleware chạy tuần tự đúng theo thứ tự khai báo <code>app.use</code> / <code>router.use</code> từ trên xuống. Mỗi hàm nhận <code>(req, res, next)</code> và phải hoặc kết thúc phản hồi (<code>res.json</code>/<code>res.end</code>) hoặc gọi <code>next()</code> để chuyển quyền đi tiếp — quên gọi <code>next()</code> làm request treo cứng cho tới khi client/proxy cắt timeout. Khi gọi <code>next(err)</code>, Express bỏ qua các middleware thường và nhảy thẳng tới error-handling middleware tiếp theo, mà Express chỉ nhận diện khi hàm khai báo đủ 4 tham số <code>(err, req, res, next)</code>.&rdquo;</li>
<li><strong>Câu 2: &ldquo;Vì sao Express Generator tách <code>app.js</code> và <code>bin/www</code>, và vì sao nên chia route bằng <code>express.Router()</code>?&rdquo;</strong><br><em>Trả lời mẫu:</em> &ldquo;Tách phần cấu hình <code>app.js</code> khỏi lệnh <code>listen()</code> trong <code>bin/www</code> giúp test tự động có thể import <code>app</code> và chạy trên cổng bất kỳ mà không tranh cổng thật. Chia mỗi tài nguyên một tệp <code>express.Router()</code> (<code>routes/rooms.js</code>, <code>routes/bookings.js</code>) giúp nhìn vào URL là biết ngay tệp phụ trách, đồng thời gắn được middleware cục bộ như <code>router.param()</code> hay kiểm quyền mà không biến <code>app.js</code> thành một tệp khổng lồ.&rdquo;</li>
<li><strong>Câu 3: &ldquo;Chuyển một dự án Express 4 (như sinh từ Express Generator) sang Express 5 dễ vấp những khác biệt nào?&rdquo;</strong><br><em>Trả lời mẫu:</em> &ldquo;Có hai điểm lớn: thứ nhất, Express 5 nâng cấp <code>path-to-regexp</code> nên ký tự đại diện không tên như <code>app.all(&#39;*&#39;, ...)</code> sẽ báo lỗi ngay lúc khởi động (nên dùng <code>app.use((req, res) =&gt; ...)</code> cho 404 hoặc đặt tên <code>/*splat</code>). Thứ hai, Express 5 tự động chuyển Promise bị reject trong route <code>async</code> tới error handler, còn Express 4 thì không — do đó bọc bằng <code>wrapAsync</code> hoặc <code>try/catch</code> + <code>next(err)</code> giúp code chạy an toàn trên cả hai bản.&rdquo;</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Middleware (Phần mềm trung gian / trạm xử lý nối tiếp)</span><span class="v">Hàm <code>(req, res, next)</code> nằm trên đường đi của request để ghi log, đọc body, kiểm quyền, kiểm dữ liệu hoặc kết thúc phản hồi.</span></div>
<div class="kv"><span class="k">express.Router() (Bộ định tuyến theo tài nguyên)</span><span class="v">Một ứng dụng Express thu nhỏ gom các route và middleware cục bộ của riêng một tài nguyên (ví dụ <code>/api/rooms</code>).</span></div>
<div class="kv"><span class="k">next() / next(err) (Chuyển quyền / Chuyển luồng lỗi)</span><span class="v"><code>next()</code> giao việc cho middleware thường kế tiếp; truyền đối số <code>next(err)</code> nhảy thẳng sang error handler 4 tham số.</span></div>
<div class="kv"><span class="k">Route Param &amp; Query String (Tham số đường dẫn &amp; Chuỗi truy vấn)</span><span class="v"><code>req.params</code> chứa phần động trong đường dẫn như <code>/:code</code> (luôn là chuỗi); <code>req.query</code> chứa cặp lọc sau dấu <code>?</code> (chỉ đọc trên Express 5).</span></div>
<div class="kv"><span class="k">Error-Handling Middleware (Middleware xử lý lỗi 4 tham số)</span><span class="v">Hàm đặc biệt khai đủ 4 tham số <code>(err, req, res, next)</code> đặt cuối chuỗi để gom mọi lỗi về một định dạng JSON an toàn.</span></div>
<div class="kv"><span class="k">Express Generator (Công cụ sinh khung Express)</span><span class="v">Công cụ dòng lệnh (<code>npx express-generator</code>) tạo cấu trúc chuẩn <code>bin/www</code>, <code>app.js</code>, <code>routes/</code> và <code>public/</code>.</span></div>
<div class="kv"><span class="k">Payload Limit / HTTP 413 (Giới hạn thân yêu cầu)</span><span class="v">Mức dung lượng tối đa đặt qua <code>express.json({ limit: &#39;16kb&#39; })</code> nhằm chặn thân JSON khổng lồ làm cạn RAM máy chủ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Express thay toàn bộ đoạn mã thủ công tách URL và gom stream JSON của <code>node:http</code> bằng chuỗi middleware chạy từ trên xuống và các tệp Router gọn gàng theo tài nguyên (<code>routes/rooms.js</code>, <code>routes/bookings.js</code>).</li>
<li>Thứ tự khai báo quyết định tất cả: đặt logger và <code>express.json({ limit: &#39;16kb&#39; })</code> trước route, đặt route tĩnh (<code>/search</code>, <code>/stats</code>) trước route động (<code>/:code</code>), đặt 404 JSON sau mọi route, và đặt <code>errorHandler</code> 4 tham số ở dòng cuối cùng.</li>
<li>Mọi nhánh trong middleware phải hoặc kết thúc phản hồi (<code>return res....</code>) hoặc chuyển quyền (<code>next()</code> / <code>next(err)</code>) — tuyệt đối không để treo request và không gửi header hai lần.</li>
<li>Tách <code>bin/www</code> khỏi <code>app.js</code>, dùng <code>app.use((req, res) =&gt; ...)</code> thay cho <code>app.all(&#39;*&#39;)</code> và giữ <code>wrapAsync</code> giúp dự án của bạn chạy chuẩn trên cả Express 4 lẫn Express 5.</li>
<li>Hiện toàn bộ danh sách phòng và lịch đặt sẽ mất sạch mỗi khi khởi động lại server — bước tiếp theo ở <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-1-mongodb-crud">Chương 3 (CRUD MongoDB)</a> và <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-2-mongoose">Mongoose</a>, bạn sẽ thay mảng RAM <code>data/store.js</code> bằng cơ sở dữ liệu MongoDB thật.</li>
</ul>

<a class="link-card" href="https://expressjs.com/en/guide/routing.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Express — Routing (Định tuyến)</span><span class="lc-sub">Tham khảo chuẩn về phương thức route, route parameter, express.Router() và cú pháp đường dẫn mới trên Express 5.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/using-middleware.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Express — Using Middleware</span><span class="lc-sub">Phân loại đầy đủ 5 nhóm middleware (application, router, error-handling, built-in, third-party) kèm ví dụ gốc.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Express — Error Handling</span><span class="lc-sub">Giải thích cơ chế bắt lỗi đồng bộ và async của Express 5, vì sao bắt buộc đủ 4 tham số và cách chuyển tiếp khi res.headersSent.</span></span>
</a>
<a class="link-card" href="/courses/nodejs/learn?lessonSlug=nodejs-5-3-middleware">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Khoá Node.js (Courses) — Middleware: sợi dây chuyền mọi request đi qua</span><span class="lc-sub">Đi sâu hơn vào middleware theo phạm vi, viết logger đo thời gian xử lý thật và theo dõi vòng đời request.</span></span>
</a>
<a class="link-card" href="/courses/nodejs/learn?lessonSlug=nodejs-5-4-xu-ly-loi">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Khoá Node.js (Courses) — Xử lý lỗi tập trung</span><span class="lc-sub">So sánh sâu cách chuyển lỗi async giữa Express 4 và Express 5, thiết kế lớp lỗi HTTP và chuẩn hoá 404 dạng JSON.</span></span>
</a>
</div>
`,
};
