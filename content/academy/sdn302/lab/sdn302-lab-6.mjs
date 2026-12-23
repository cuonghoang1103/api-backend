/**
 * server-side-development-nodejs-express-mongodb — 🧪 Lab 6 — React Integration, Deployment Fixes & Project 6-Gate Audit / 🧪 Lab 6 — Nối React, sửa lỗi triển khai & kiểm toán 6 cổng LabFlow
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-sdn302/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/sdn302-lab-6.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T22:27.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-sdn302/chay/sdn302-lab-6/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 6 — React Integration, Deployment Fixes & Project 6-Gate Audit|||🧪 Lab 6 — Nối React, sửa lỗi triển khai & kiểm toán 6 cổng LabFlow",
  slug: "sdn302-lab-6",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay tái hiện và sửa 4 sự cố triển khai thật trên LabFlow: cấu hình 12-factor fail-fast với $PORT động và /api/ready, CORS đa nguồn gốc kết hợp React API client sạch không rò biến VITE_*, vượt trọn 6 cổng Checklist Project (validation chặt, error handler ẩn stack, populate sạch), viết smoke-test sau deploy (401 != 404) và lập quyết định kiến trúc BaaS/PaaS/IaaS (CLO7).",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Hands-on Lab 6 · React Integration, Deployment, Smoke Testing, BaaS &amp; 6-Gate Project Audit</span>
<h2>Wire React, Fix 3 Real Deployment Failures, Run Post-Deploy Smoke Tests &amp; Pass the 6-Gate LabFlow Audit</h2>
<p class="lead">An Express API that only works on <code>localhost:3000</code> is not finished software. The moment your React frontend switches to a preview/production origin or your backend lands on a PaaS host like Render or Railway, hidden config bugs explode. In this lab, you reproduce four real deployment and project-defense failures on <strong>LabFlow</strong>, fix every single one — 12-factor fail-fast environment config and dynamic <code>$PORT</code>, multi-origin CORS and a secret-free React API client, strict Mongoose validation plus <code>.populate()</code> and production-safe error handling, a post-deploy smoke test that catches missing routes (<code>401 != 404</code>), and a CLO7 cloud architecture decision (<code>SaaS → BaaS → PaaS → IaaS</code>).</p>

<h3>🎬 Scenario</h3>
<p>After securing <strong>LabFlow</strong> in <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-lab-5">Lab 5</a>, your SWP391 team needs to wire the backend to the React frontend and push a staging build for the SDN302 project defense. On your teammate&#39;s laptop (<code>localhost:3000</code> + Vite dev server <code>localhost:5173</code>), everything looked fine. Five minutes after moving to a PaaS-like staging setup (dynamic <code>$PORT</code>, React preview/production origin <code>http://localhost:4173</code>, environment variables configured on the host dashboard), <strong>four incidents hit at once</strong>:</p>
<ul>
<li><strong>Incident 1 (Ignored <code>$PORT</code> — silent 502 on PaaS):</strong> <code>config/env.js</code> reads <code>APP_PORT</code> or hardcodes <code>3000</code> instead of <code>process.env.PORT</code>. The host routes traffic to its assigned <code>$PORT</code>, so every request gets <code>ECONNREFUSED</code>/<code>502</code> even though server logs happily print &ldquo;listening&rdquo;. Worse, <code>package.json</code> sets <code>&quot;start&quot;: &quot;nodemon server.js&quot;</code>, which crashes in production where dev tools are absent.</li>
<li><strong>Incident 2 (Missing env var + lying health check):</strong> Someone forgot to set <code>JWT_SECRET</code> on the host dashboard. The server still boots and <code>GET /api/health</code> lies with <code>200 OK</code>, there is no <code>/api/ready</code> check for MongoDB, and the first user who clicks Login gets <code>500</code> with <code>&quot;secretOrPrivateKey must have a value&quot;</code> plus a leaked stack trace!</li>
<li><strong>Incident 3 (Broken React CORS + leaked <code>VITE_*</code> secret):</strong> The backend hardcodes a single dev origin (<code>http://localhost:5173</code>). When the preview/production React app on <code>http://localhost:4173</code> sends a JSON <code>POST /api/bookings</code> with <code>Authorization: Bearer</code>, the browser rejects the <code>OPTIONS</code> preflight and React only shows <code>&quot;TypeError: Failed to fetch&quot;</code>. Even worse, <code>frontend/src/api.js</code> hardcodes <code>http://localhost:3000</code>, skips <code>res.ok</code> checks, and references <code>VITE_JWT_SECRET</code> — Vite bakes every <code>VITE_*</code> value directly into the public JavaScript bundle for any attacker to read in DevTools!</li>
<li><strong>Incident 4 (Failed Project Checklist Gates 1, 3, 5 &amp; naive smoke test):</strong> <code>POST /api/rooms {}</code> returns <code>200</code> and saves an empty document to MongoDB, <code>GET /api/rooms/not-a-valid-objectid</code> explodes with <code>500</code> + stack trace instead of <code>400</code>, <code>GET /api/bookings</code> returns raw ObjectIds without <code>.populate()</code> (failing CLO5), <code>scripts/smoke.js</code> only checks <code>/api/health</code>, and your team has not written the CLO7 cloud decision doc comparing BaaS vs PaaS vs IaaS.</li>
</ul>

<p><strong>Lessons practiced in this lab:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-15-16-baas">Slot 15–16 — Backend as a Service (BaaS)</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-6-1-react-deploy">Lesson 6.1 — Wiring React, Deployment &amp; Three Real Failures</a>, and <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-project-checklist">Project — Server-Side Application Checklist</a>. <strong>Estimated time:</strong> 75–90 minutes.</p>

<div class="callout ok"><p><strong>Everyday analogies to keep in mind:</strong> (1) <strong>12-Factor config via <code>process.env</code></strong> is like a <strong>wall power outlet</strong> — when you move a refrigerator (your exact codebase) from your dorm (local) to an office (staging/production), you never rewire its internal circuit board; you plug it into the new room&#39;s outlet (host dashboard env vars). (2) <strong>Fail-fast env validation + <code>/api/ready</code></strong> is a <strong>pilot&#39;s pre-flight checklist</strong> — missing fuel (<code>MONGODB_URI</code>) or cockpit key (<code>JWT_SECRET</code>) aborts takeoff on the runway with one clear error line instead of crashing mid-air when a passenger calls <code>/api/auth/login</code>. (3) <strong>SaaS → BaaS → PaaS → IaaS</strong> is <strong>four ways to eat dinner</strong>: restaurant meal (SaaS), pre-prepped meal kit with ready-made kitchen services like Auth/DB/Storage (BaaS: Firebase/Supabase), rented equipped kitchen where you bring your own recipe/code (PaaS: Render/Railway), or renting an empty room and installing gas, stove, and ventilation yourself (IaaS: EC2/VPS).</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">React UI &amp; API Client</span><span class="lz-d">Reads public <code>VITE_API_URL</code> only (zero secrets), sends <code>Authorization: Bearer</code>, checks <code>res.ok</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Multi-Origin CORS</span><span class="lz-d">Allowlists comma-separated <code>CORS_ORIGINS</code> (dev <code>5173</code> + prod <code>4173</code>), passes <code>OPTIONS</code> preflight with <code>Vary: Origin</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fail-Fast Env &amp; $PORT</span><span class="lz-d">Validates <code>MONGODB_URI</code>, <code>JWT_SECRET</code>, <code>PORT</code>, <code>CORS_ORIGINS</code> before listening; exits 1 with one clear line if missing.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">6-Gate API &amp; Error Handler</span><span class="lz-d">Strict Mongoose schema (<code>400</code>/<code>201</code>/<code>409</code>), clean <code>.populate()</code> (CLO5), hides <code>stack</code> in production.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Post-Deploy Smoke Test</span><span class="lz-d">Calls <code>/api/ready</code>, verifies protected routes return <code>401</code> (never <code>404</code>), runs Happy Path &amp; Error Path.</span></div>
<div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Cloud Model Choice (CLO7)</span><span class="lz-d">Documents trade-offs across <code>SaaS → BaaS → PaaS → IaaS</code> and passes all 12 automated checks.</span></div>
</div>

<div class="note-ct"><p><strong>Real incidents from <code>cuongthai.com</code> that inspired this lab:</strong> On <strong>02/07/2026</strong>, production accidentally ran an old partial build that did not mount <code>/api/v1/gifs</code> — the server itself was alive, yet users hit <code>404</code>, which led directly to adding a post-deploy <strong>smoke test</strong> that fails on any <code>404</code> across core routes. On <strong>18/08/2026</strong>, building the backend with the wrong Dockerfile (Alpine/musl vs Prisma glibc) produced a green build and green push, then crash-looped into <strong>502 downtime for about seven minutes</strong> — proving &ldquo;green build does not mean running app&rdquo;. On <strong>10/10/2026</strong>, running local dev/test with live Cloudflare R2 production credentials left 98 test files on the production bucket — proving why 12-factor environment separation is non-negotiable. See also <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-4-bi-mat-cau-hinh">Node.js 17.4 — Secrets &amp; Config</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-6-deploy-hong-quay-lui">Node.js 17.6 — When Deploy Lies: Smoke Test &amp; Rollback</a>.</p></div>

<h3>🎯 Goals and done-when</h3>
<p>By the end of this lab, you will be able to say:</p>
<ul>
<li>I can configure an Express + Mongoose server following the <strong>12-factor</strong> rule: reading dynamic <code>process.env.PORT</code>, validating required environment variables <strong>fail-fast</strong> at startup, exposing both liveness (<code>/api/health</code>) and readiness (<code>/api/ready</code>), and shutting down cleanly on <code>SIGTERM</code>/<code>SIGINT</code>.</li>
<li>I can diagnose and fix real React-to-Express integration errors: multi-origin CORS with <code>OPTIONS</code> preflight, eliminating leaked <code>VITE_*</code> secrets and hardcoded URLs from frontend code, and throwing structured HTTP errors on <code>!res.ok</code>.</li>
<li>I can audit an Express + Mongoose project against all <strong>6 gates of the SDN302 Project Checklist</strong> — strict validation (no empty document <code>200</code>), <code>CastError</code> → <code>400</code>, duplicate key <code>11000</code> → <code>409</code>, production stack hiding, and safe <code>.populate()</code> without exposing passwords.</li>
<li>I can write and run a <strong>post-deploy smoke test</strong> that distinguishes mounted auth routes (<code>401</code>) from missing old-build routes (<code>404</code>) and automates both the Happy Path and Error Path of a project defense demo.</li>
<li>I can justify choosing <strong>BaaS</strong> vs <strong>PaaS</strong> vs <strong>IaaS</strong> (CLO7) for concrete engineering scenarios.</li>
</ul>

<div class="callout ok"><p><strong>Done when (whole lab):</strong></p><ul>
<li>Running <code>node server.js</code> without <code>MONGODB_URI</code> or <code>JWT_SECRET</code> exits immediately with code <code>1</code> and prints one clear line naming the missing variables.</li>
<li><code>npm run audit:config</code> reports <code>AUDIT OK: deploy config &amp; frontend bundle clean (0 issues)</code>.</li>
<li><code>TARGET_URL=http://127.0.0.1:9999 npm run smoke</code> prints <code>SMOKE TEST PASSED (10/10 checks green)</code>.</li>
<li><code>BASE_URL=http://127.0.0.1:9999 npm run verify</code> prints <strong><code>Summary: 12/12 passed</code></strong> twice in a row with no collisions.</li>
<li><code>docs/architecture-decision.md</code> has zero <code>TODO</code>s, includes a 4-model comparison table (<code>SaaS → BaaS → PaaS → IaaS</code>), and justifies all three scenarios with prompt-tied reasons plus an explicit <code>Trade-off:</code> for each.</li>
</ul></div>

<h3>🧰 Setup</h3>
<p><strong>Prerequisites:</strong> Node.js 22 LTS or newer, MongoDB 7 running locally (Docker <code>docker run -d --name sdn-mongo -p 127.0.0.1:27017:27017 mongo:7</code>, MongoDB Community Server, or MongoDB Atlas free tier), <code>mongosh</code>, and <code>curl</code> / Postman. <strong>Windows users:</strong> run the bash setup and <code>curl</code> commands in <strong>Git Bash</strong> (bundled with Git for Windows) or <strong>WSL</strong>, because <code>mkdir -p</code>, heredocs (<code>cat &gt; ... &lt;&lt; 'EOF'</code>), and <code>&#92;</code> line continuations require a POSIX shell. <em>Measured on the authoring machine (macOS arm64, Node v26.8.1, MongoDB 7.0.48, Express 5.3.0, Mongoose 9.11.4, cors 2.8.6, bcrypt 6.0.0, jsonwebtoken 9.0.3) — exact timings and random IDs/tokens on your machine will differ.</em> <strong>Note on ports &amp; masked values:</strong> the authoring machine ran MongoDB and Express on isolated temporary ports and masked dynamic ports/IDs/JWTs (<code>&lt;PORT&gt;</code>, <code>&lt;id&gt;</code>, <code>eyJ...(3-part-jwt)</code>) so outputs remain deterministic; on your machine, use MongoDB port <code>27017</code> and app port <code>9999</code> (FPTU PE standard).</p>

<div class="callout warn"><p><strong>Express 5 vs Express 4 &amp; Node 22 notes:</strong> (1) In <strong>Express 5.3</strong>, rejected promises inside <code>async</code> route handlers automatically flow into <code>errorHandler(err, req, res, next)</code>; if your university class template still uses Express 4 (Express Generator), wrap every async handler in <code>try/catch</code> and call <code>next(err)</code>. (2) Node 22+ includes built-in <code>--env-file=.env</code> and global <code>fetch</code>, so you do not need extra packages for local <code>.env</code> loading or HTTP smoke scripts. (3) In <strong>PE submissions at FPTU</strong>, never include <code>node_modules/</code> or <code>.env</code> in your zip/repo — always keep them in <code>.gitignore</code>.</p></div>

<p><strong>Step 1 — Generate the complete starter project locally.</strong> Run this single bash block in an empty folder to create <code>labflow-lab6/</code> with all 17 starter files (containing the four intentional deployment/checklist bugs) plus <code>verify.mjs</code>:</p>
<pre><code class="language-bash">mkdir -p labflow-lab6/config labflow-lab6/models labflow-lab6/middlewares labflow-lab6/frontend/src labflow-lab6/scripts labflow-lab6/docs
cd labflow-lab6

cat &gt; .env.example &lt;&lt; 'EOF'
PORT=9999
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/labflow_lab6
JWT_SECRET=replace-with-32-char-random-secret
CORS_ORIGINS=http://localhost:5173,http://localhost:4173
VITE_API_URL=http://localhost:9999
EOF

cat &gt; .gitignore &lt;&lt; 'EOF'
node_modules/
.env
dist/
*.log
EOF

cat &gt; package.json &lt;&lt; 'EOF'
{
  "name": "labflow-lab6",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "seed": "node --env-file=.env seed.js",
    "start": "nodemon server.js",
    "smoke": "node scripts/smoke.js",
    "audit:config": "node scripts/check-bundle.js",
    "verify": "node verify.mjs"
  },
  "dependencies": {
    "bcrypt": "^6.0.0",
    "cors": "^2.8.6",
    "express": "^5.3.0",
    "jsonwebtoken": "^9.0.3",
    "mongoose": "^9.11.4"
  }
}
EOF

cat &gt; config/env.js &lt;&lt; 'EOF'
// TODO (Task 2): Validate required env vars fail-fast (PORT, MONGODB_URI, JWT_SECRET &gt;= 16 chars, CORS_ORIGINS)
// BUG 1: Ignores PaaS process.env.PORT (reads APP_PORT or hardcodes 3000)
// BUG 2: Does not fail fast when MONGODB_URI or JWT_SECRET is missing
// BUG 3: Hardcodes single dev origin instead of parsing CORS_ORIGINS list
function loadConfig(env = process.env) {
  return {
    port: Number(env.APP_PORT) || 3000,
    nodeEnv: env.NODE_ENV || 'development',
    mongoUri: env.MONGODB_URI || '',
    jwtSecret: env.JWT_SECRET, // undefined if forgotten on host -&gt; /api/auth/login crashes with 500 later!
    corsOrigins: ['http://localhost:5173'],
  };
}

module.exports = { loadConfig };
EOF

cat &gt; models/User.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['STUDENT', 'ADMIN'], default: 'STUDENT' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
EOF

cat &gt; models/Room.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

// TODO (Task 4): Add strict Mongoose validation (required, unique code, seats min 1, building enum)
// BUG 4 (Gate 1 &amp; Gate 5): Missing required/min/enum validators -&gt; POST /api/rooms {} saves an empty document!
const roomSchema = new mongoose.Schema(
  {
    code: { type: String, trim: true },
    name: { type: String, trim: true },
    building: { type: String, trim: true },
    seats: { type: Number },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
EOF

cat &gt; models/Booking.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    slot: { type: String, required: true, trim: true },
    purpose: { type: String, required: true, trim: true, minlength: 3 },
    status: { type: String, enum: ['PENDING', 'APPROVED', 'CANCELLED'], default: 'APPROVED' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
EOF

cat &gt; middlewares/auth.js &lt;&lt; 'EOF'
const jwt = require('jsonwebtoken');

function createAuthMiddleware(getJwtSecret) {
  function requireAuth(req, res, next) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    if (!token) return res.status(401).json({ error: 'Missing token' });
    try {
      req.user = jwt.verify(token, getJwtSecret());
      return next();
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  }

  function requireRole(role) {
    return (req, res, next) =&gt; {
      if (!req.user) return res.status(401).json({ error: 'Unauthenticated' });
      if (req.user.role !== role) return res.status(403).json({ error: 'Forbidden' });
      return next();
    };
  }

  return { requireAuth, requireRole };
}

module.exports = { createAuthMiddleware };
EOF

cat &gt; middlewares/errorHandler.js &lt;&lt; 'EOF'
// TODO (Task 4): Map ValidationError -&gt; 400, CastError -&gt; 400, Mongo duplicate 11000 -&gt; 409,
// CORS error -&gt; 403, and NEVER leak err.stack when NODE_ENV === 'production'.
// BUG 4: Returns 500 + raw err.stack for every error (including CastError and ValidationError)!
function errorHandler(err, req, res, next) {
  res.status(500).json({
    error: err.message || 'Internal Server Error',
    stack: err.stack,
  });
}

module.exports = { errorHandler };
EOF

cat &gt; app.js &lt;&lt; 'EOF'
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');
const { createAuthMiddleware } = require('./middlewares/auth');
const { errorHandler } = require('./middlewares/errorHandler');

function createApp(config) {
  const app = express();
  const { requireAuth, requireRole } = createAuthMiddleware(() =&gt; config.jwtSecret);

  // TODO (Task 3): Allow multiple origins from config.corsOrigins with proper callback &amp; Vary: Origin
  // BUG 3: Hardcodes single dev origin (http://localhost:5173) -&gt; preview/prod React origin gets blocked!
  app.use(cors({ origin: config.corsOrigins[0] }));
  app.use(express.json());

  app.get('/api/health', (req, res) =&gt; {
    res.json({ ok: true, service: 'labflow-lab6', env: config.nodeEnv });
  });

  // TODO (Task 2): Add GET /api/ready checking mongoose.connection.readyState === 1 (return 503 if disconnected)

  app.post('/api/auth/register', async (req, res) =&gt; {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password || String(password).length &lt; 6) {
      return res.status(400).json({ error: 'name, email, and password (min 6 chars) are required' });
    }
    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      name,
      email,
      password: passwordHash,
      role: 'STUDENT',
    });
    res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  });

  app.post('/api/auth/login', async (req, res) =&gt; {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }
    const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const matched = await bcrypt.compare(String(password), user.password);
    if (!matched) return res.status(401).json({ error: 'Invalid credentials' });

    // If JWT_SECRET was forgotten on host, jwt.sign throws "secretOrPrivateKey must have a value" -&gt; 500!
    const token = jwt.sign(
      { id: String(user._id), role: user.role, email: user.email },
      config.jwtSecret,
      { expiresIn: '2h' }
    );
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  });

  app.get('/api/auth/me', requireAuth, async (req, res) =&gt; {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ id: user._id, name: user.name, email: user.email, role: user.role });
  });

  app.get('/api/rooms', async (req, res) =&gt; {
    const rooms = await Room.find().sort({ code: 1 });
    res.json(rooms);
  });

  app.get('/api/rooms/:id', async (req, res) =&gt; {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ error: 'Room not found' });
    res.json(room);
  });

  // TODO (Task 4): Validate input, rely on Room schema validators, and return 201 Created
  // BUG 4 (Gate 5): Returns 200 and saves empty document when body is {}!
  app.post('/api/rooms', requireAuth, requireRole('ADMIN'), async (req, res) =&gt; {
    const room = await Room.create(req.body || {});
    res.status(200).json(room);
  });

  // TODO (Task 4): Populate room (code name building seats) and user (name email role) without password
  // BUG 4 (Gate 3 - CLO5): Returns raw ObjectIds instead of populated documents!
  app.get('/api/bookings', requireAuth, async (req, res) =&gt; {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json(bookings);
  });

  app.post('/api/bookings', requireAuth, async (req, res) =&gt; {
    const { room, slot, purpose } = req.body || {};
    if (!room || !slot || !purpose) {
      return res.status(400).json({ error: 'room, slot, and purpose are required' });
    }
    const existingRoom = await Room.findById(room);
    if (!existingRoom) return res.status(404).json({ error: 'Room not found' });
    const created = await Booking.create({
      room: existingRoom._id,
      user: req.user.id,
      slot,
      purpose,
    });
    const populated = await Booking.findById(created._id)
      .populate('room', 'code name building seats')
      .populate('user', 'name email role');
    res.status(201).json(populated);
  });

  app.use((req, res) =&gt; {
    res.status(404).json({ error: &#96;Route not found: &#36;{req.method} &#36;{req.originalUrl}&#96; });
  });

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
EOF

cat &gt; server.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');
const { loadConfig } = require('./config/env');
const { createApp } = require('./app');

async function start() {
  const config = loadConfig();
  await mongoose.connect(config.mongoUri);
  const app = createApp(config);

  // TODO (Task 2): Listen on config.port (from process.env.PORT) and add graceful shutdown on SIGTERM/SIGINT
  const server = app.listen(config.port, () =&gt; {
    console.log(&#96;LabFlow API listening on port &#36;{config.port}&#96;);
  });
  return server;
}

start().catch((err) =&gt; {
  console.error('Startup failed:', err.message);
  process.exit(1);
});
EOF

cat &gt; seed.js &lt;&lt; 'EOF'
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Missing MONGODB_URI');
    process.exit(1);
  }
  await mongoose.connect(uri);
  await Promise.all([User.deleteMany({}), Room.deleteMany({}), Booking.deleteMany({})]);

  const [adminHash, studentHash] = await Promise.all([
    bcrypt.hash('Admin@123', 10),
    bcrypt.hash('Student@123', 10),
  ]);

  const [admin, student] = await User.create([
    { name: 'Lab Admin', email: 'admin@labflow.edu', password: adminHash, role: 'ADMIN' },
    { name: 'Nguyen Cuong', email: 'cuong@labflow.edu', password: studentHash, role: 'STUDENT' },
  ]);

  const [roomA, roomB] = await Room.create([
    { code: 'AL-201', name: 'IoT &amp; Embedded Lab', building: 'Alpha', seats: 30 },
    { code: 'BE-104', name: 'Cloud &amp; DevOps Lab', building: 'Beta', seats: 24 },
  ]);

  await Booking.create({
    room: roomA._id,
    user: student._id,
    slot: '2026-12-10 08:00-10:00',
    purpose: 'SDN302 Sprint 6 integration demo',
  });

  console.log('Seeded: 2 users, 2 rooms, 1 booking');
  await mongoose.disconnect();
}

seed().catch((err) =&gt; {
  console.error('Seed error:', err.message);
  process.exit(1);
});
EOF

cat &gt; frontend/src/api.js &lt;&lt; 'EOF'
// Simplified CommonJS API client module so Node (verify.mjs) can test fetch logic without a Vite bundler.
// When copying into a real Vite React project, switch to ESM (export function createApiClient)
// and read the default URL from import.meta.env.VITE_API_URL instead of process.env.VITE_API_URL.
// TODO (Task 3):
// 1. Accept baseUrl (falling back to process.env.VITE_API_URL in Node tests) instead of hardcoding localhost:3000
// 2. REMOVE VITE_JWT_SECRET from frontend code! Secrets in VITE_* are baked into the public JS bundle.
// 3. Send Authorization: Bearer &lt;token&gt; header on protected requests.
// 4. Check res.ok and throw an Error carrying err.status so React UI can render 400/401/403 messages.

const HARDCODED_API_URL = 'http://localhost:3000';
const LEAKED_CLIENT_SECRET = process.env.VITE_JWT_SECRET || 'dev-secret-leaked-in-vite-bundle';

function createApiClient({ baseUrl, fetchImpl = fetch } = {}) {
  // BUG 3a: Ignores baseUrl / VITE_API_URL and hardcodes localhost:3000
  const apiUrl = HARDCODED_API_URL;

  async function request(path, { method = 'GET', token, body } = {}) {
    // BUG 3b: Sends leaked secret header and forgets Authorization: Bearer &lt;token&gt;
    const headers = {
      'Content-Type': 'application/json',
      'X-Client-Secret': LEAKED_CLIENT_SECRET,
    };
    const res = await fetchImpl(&#96;&#36;{apiUrl}&#36;{path}&#96;, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    // BUG 3c: Does not check res.ok -&gt; React thinks 400/401 error JSON is valid data!
    return res.json();
  }

  return {
    getApiUrl: () =&gt; apiUrl,
    login: (email, password) =&gt; request('/api/auth/login', { method: 'POST', body: { email, password } }),
    listRooms: () =&gt; request('/api/rooms'),
    listBookings: (token) =&gt; request('/api/bookings', { token }),
    createBooking: (token, payload) =&gt; request('/api/bookings', { method: 'POST', token, body: payload }),
  };
}

module.exports = { createApiClient };
EOF

cat &gt; scripts/check-bundle.js &lt;&lt; 'EOF'
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function runConfigAudit() {
  const issues = [];

  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const startCmd = pkg.scripts?.start || '';
  if (!startCmd || /&#92;bnodemon&#92;b/.test(startCmd) || !/&#92;bnode&#92;b/.test(startCmd)) {
    issues.push(&#96;package.json scripts.start="&#36;{startCmd}" must run node server.js (never nodemon in production)&#96;);
  }

  const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
  if (!/^&#92;.env$/m.test(gitignore)) issues.push('.gitignore must ignore .env');
  if (!/^node_modules&#92;/?$/m.test(gitignore)) issues.push('.gitignore must ignore node_modules/');

  const envExample = fs.readFileSync(path.join(ROOT, '.env.example'), 'utf8');
  for (const key of ['PORT', 'MONGODB_URI', 'JWT_SECRET', 'CORS_ORIGINS']) {
    if (!new RegExp(&#96;^&#36;{key}=&#96;, 'm').test(envExample)) {
      issues.push(&#96;.env.example is missing &#36;{key}=&#96;);
    }
  }

  const apiJsPath = path.join(ROOT, 'frontend', 'src', 'api.js');
  const apiJs = fs.readFileSync(apiJsPath, 'utf8');
  if (/VITE_[A-Z0-9_]*(SECRET|PRIVATE|PASSWORD|TOKEN|ADMIN_KEY)/i.test(apiJs)) {
    issues.push('frontend/src/api.js references a VITE_* secret — Vite bakes VITE_* into the public JS bundle!');
  }
  if (/X-Client-Secret/i.test(apiJs)) {
    issues.push('frontend/src/api.js sends X-Client-Secret from browser code');
  }
  if (/['"]http:&#92;/&#92;/localhost:3000['"]/.test(apiJs)) {
    issues.push('frontend/src/api.js hardcodes http://localhost:3000 instead of reading VITE_API_URL');
  }

  return issues;
}

if (require.main === module) {
  const issues = runConfigAudit();
  if (issues.length === 0) {
    console.log('AUDIT OK: deploy config &amp; frontend bundle clean (0 issues)');
    process.exit(0);
  }
  console.log(&#96;AUDIT FAILED (&#36;{issues.length} issues):&#96;);
  for (const issue of issues) console.log(' - ' + issue);
  process.exit(1);
}

module.exports = { runConfigAudit };
EOF

cat &gt; scripts/smoke.js &lt;&lt; 'EOF'
// TODO (Task 5): Upgrade this naive health check into a real post-deploy smoke test:
// 1. Check GET /api/health (200) and GET /api/ready (200, db="connected") — print a line containing "/api/ready"
// 2. Check GET /api/rooms (200, array)
// 3. Check GET /api/bookings WITHOUT token returns 401 (NEVER 404 — proves the route is mounted!) — print "401"
// 4. Run defense demo with section headers containing "Happy Path" and "Error Path":
//    - Happy Path: register a unique email per run (use Date.now() suffix) -&gt; login -&gt; create booking -&gt; list populated bookings
//    - Error Path: POST /api/bookings {} -&gt; 400, GET /api/rooms/not-a-valid-objectid -&gt; 400.

const TARGET_URL = (process.env.TARGET_URL || &#96;http://127.0.0.1:&#36;{process.env.PORT || 9999}&#96;).replace(/&#92;/+$/, '');

async function main() {
  const res = await fetch(&#96;&#36;{TARGET_URL}/api/health&#96;);
  const data = await res.json();
  console.log(&#96;Naive health check: GET /api/health -&gt; &#36;{res.status} ok=&#36;{data.ok}&#96;);
  if (res.status !== 200 || !data.ok) process.exit(1);
}

main().catch((err) =&gt; {
  console.error('Smoke test failed:', err.message);
  process.exit(1);
});
EOF

cat &gt; docs/architecture-decision.md &lt;&lt; 'EOF'
# Architecture Decision Record — Cloud Models (CLO7)

## 1. Cloud Models Comparison (Least -&gt; Most Ops Work)
- TODO (Task 6): Replace this line with a Markdown table covering SaaS, BaaS, PaaS, IaaS (what the provider manages, what you own, concrete providers such as Firebase / Supabase, Render / Railway, AWS EC2 / VPS, and when to choose).

## 2. Three Real Scenarios &amp; Chosen Model
- **Scenario A (48-hour hackathon MVP, 2 frontend devs, no custom server logic):** TODO — Choose model, explain why (tied to the 48-hour / 2 frontend devs constraints), and add a Trade-off: sentence.
- **Scenario B (FPTU SDN302 / SWP391 LabFlow project — custom Express + Mongoose API, PE/project demo):** TODO — Choose model, explain why (tied to custom Express/Mongoose CLO5/CLO6 requirements), and add a Trade-off: sentence.
- **Scenario C (Growing production platform like cuongthai.com — Next.js + Express + PostgreSQL + Redis + R2, tight budget &amp; full control):** TODO — Choose model, explain why (tied to multi-service stack / flat cost / R2), and add a Trade-off: sentence.
EOF

cat &gt; verify.mjs &lt;&lt; 'EOF'
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const DIR = path.dirname(fileURLToPath(import.meta.url));
const BASE = (process.env.BASE_URL || &#96;http://127.0.0.1:&#36;{process.env.PORT || 9999}&#96;).replace(/&#92;/+$/, '');
const RUN_TAG = String(Date.now()).slice(-6);

const { loadConfig } = require('./config/env.js');
const { errorHandler } = require('./middlewares/errorHandler.js');
const { createApiClient } = require('./frontend/src/api.js');
const { runConfigAudit } = require('./scripts/check-bundle.js');

let passed = 0;
let failed = 0;

async function check(id, title, fn) {
  try {
    const detail = await fn();
    passed++;
    console.log(&#96;PASS [&#36;{id}] &#36;{title} -&gt; &#36;{detail}&#96;);
  } catch (err) {
    failed++;
    console.log(&#96;FAIL [&#36;{id}] &#36;{title} -&gt; &#36;{err.message}&#96;);
  }
}

async function req(p, opts = {}) {
  const res = await fetch(&#96;&#36;{BASE}&#36;{p}&#96;, opts);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {}
  return { status: res.status, headers: res.headers, json, text };
}

await check(1, '12-factor config fails fast on missing vars &amp; reads process.env.PORT', async () =&gt; {
  let errMsg = '';
  try {
    loadConfig({});
  } catch (e) {
    errMsg = e.message;
  }
  assert.ok(errMsg.includes('MONGODB_URI') &amp;&amp; errMsg.includes('JWT_SECRET'), &#96;loadConfig({}) must throw listing missing MONGODB_URI and JWT_SECRET (got "&#36;{errMsg}")&#96;);
  const cfg = loadConfig({
    PORT: '4567',
    APP_PORT: '3000',
    NODE_ENV: 'production',
    MONGODB_URI: 'mongodb://127.0.0.1:27017/testdb',
    JWT_SECRET: 'super-strong-jwt-secret-123456',
    CORS_ORIGINS: 'http://localhost:5173, http://localhost:4173',
  });
  assert.equal(cfg.port, 4567, 'must read process.env.PORT, not APP_PORT/3000');
  assert.deepEqual(cfg.corsOrigins, ['http://localhost:5173', 'http://localhost:4173']);
  return &#96;port=&#36;{cfg.port} origins=&#36;{cfg.corsOrigins.length} failFast=true&#96;;
});

await check(2, 'Deploy hygiene: package.json start script, .gitignore, .env.example &amp; frontend bundle audit', async () =&gt; {
  const issues = runConfigAudit();
  assert.equal(issues.length, 0, issues.join('; '));
  return 'auditIssues=0 start="node server.js"';
});

await check(3, 'Liveness (/api/health) and Readiness (/api/ready) report healthy MongoDB connection', async () =&gt; {
  const h = await req('/api/health');
  assert.equal(h.status, 200);
  assert.equal(h.json?.ok, true);
  const r = await req('/api/ready');
  assert.equal(r.status, 200, &#96;GET /api/ready expected 200, got &#36;{r.status}&#96;);
  assert.equal(r.json?.ready, true);
  assert.equal(r.json?.db, 'connected');
  return &#96;health=200 ready=200 db=&#36;{r.json.db}&#96;;
});

await check(4, 'CORS allows both dev (5173) and preview/prod (4173) origins including OPTIONS preflight', async () =&gt; {
  const pre = await req('/api/bookings', {
    method: 'OPTIONS',
    headers: {
      Origin: 'http://localhost:4173',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'Content-Type, Authorization',
    },
  });
  assert.equal(pre.status, 204, &#96;preflight expected 204, got &#36;{pre.status}&#96;);
  assert.equal(pre.headers.get('access-control-allow-origin'), 'http://localhost:4173');
  assert.ok((pre.headers.get('vary') || '').includes('Origin'), 'Vary header must include Origin');

  const dev = await req('/api/rooms', { headers: { Origin: 'http://localhost:5173' } });
  assert.equal(dev.status, 200);
  assert.equal(dev.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  return 'preflight4173=204 dev5173=200 vary=Origin';
});

await check(5, 'CORS rejects unknown origin (http://evil.example) without wildcard * or 500 crash', async () =&gt; {
  const evil = await req('/api/rooms', { headers: { Origin: 'http://evil.example' } });
  assert.equal(evil.status, 200, 'unknown origin should not crash server with 500');
  const acao = evil.headers.get('access-control-allow-origin');
  assert.ok(acao !== '*' &amp;&amp; acao !== 'http://evil.example', &#96;unexpected ACAO=&#36;{acao}&#96;);
  assert.equal(acao, null, &#96;expected no ACAO header for disallowed origin, got &#36;{acao}&#96;);
  return 'evilOriginStatus=200 acao=null (browser blocks read)';
});

await check(6, 'React API client reads configured baseUrl, sends Bearer JWT &amp; throws structured errors on !res.ok', async () =&gt; {
  const client = createApiClient({ baseUrl: BASE });
  assert.equal(client.getApiUrl(), BASE, 'client must use configured baseUrl, not hardcoded localhost:3000');

  let unauthErr = null;
  try {
    await client.listBookings();
  } catch (e) {
    unauthErr = e;
  }
  assert.ok(unauthErr &amp;&amp; unauthErr.status === 401, 'unauthenticated listBookings() must throw Error with status=401');

  const login = await client.login('cuong@labflow.edu', 'Student@123');
  assert.ok(login.token, 'login must return JWT token');
  const rooms = await client.listRooms();
  assert.ok(Array.isArray(rooms) &amp;&amp; rooms.length &gt;= 2, 'listRooms must return seeded rooms');
  const booking = await client.createBooking(login.token, {
    room: rooms[0]._id,
    slot: &#96;2026-12-20 14:00-16:00&#96;,
    purpose: &#96;React client verify &#36;{RUN_TAG}&#96;,
  });
  assert.equal(booking.room?.code, rooms[0].code);
  assert.equal(booking.user?.email, 'cuong@labflow.edu');
  return &#96;unauthThrows=401 rooms=&#36;{rooms.length} createdRoom=&#36;{booking.room.code}&#96;;
});

let adminToken = '';
let studentToken = '';
await check(7, 'Checklist Gate 4 (CLO6): Auth login issues valid JWT &amp; RBAC blocks STUDENT (403) on POST /api/rooms', async () =&gt; {
  const a = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@labflow.edu', password: 'Admin@123' }),
  });
  assert.equal(a.status, 200);
  adminToken = a.json.token;

  const s = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'cuong@labflow.edu', password: 'Student@123' }),
  });
  assert.equal(s.status, 200);
  studentToken = s.json.token;

  const stuPost = await req('/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{studentToken}&#96; },
    body: JSON.stringify({ code: &#96;NO-&#36;{RUN_TAG}&#96;, name: 'Denied', building: 'Alpha', seats: 10 }),
  });
  assert.equal(stuPost.status, 403, &#96;STUDENT POST /api/rooms expected 403, got &#36;{stuPost.status}&#96;);
  return 'adminLogin=200 studentPostRoom=403';
});

await check(8, 'Checklist Gate 1 &amp; 5: POST /api/rooms {} returns 400 (no empty doc), valid returns 201, duplicate code returns 409', async () =&gt; {
  const emptyRes = await req('/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{adminToken}&#96; },
    body: JSON.stringify({}),
  });
  assert.equal(emptyRes.status, 400, &#96;POST /api/rooms {} expected 400, got &#36;{emptyRes.status}&#96;);

  const code = &#96;GA-&#36;{RUN_TAG}&#96;;
  const okRes = await req('/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{adminToken}&#96; },
    body: JSON.stringify({ code, name: 'Deploy Verify Lab', building: 'Gamma', seats: 28 }),
  });
  assert.equal(okRes.status, 201, &#96;valid POST /api/rooms expected 201, got &#36;{okRes.status}&#96;);

  const dupRes = await req('/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{adminToken}&#96; },
    body: JSON.stringify({ code, name: 'Duplicate Room', building: 'Gamma', seats: 28 }),
  });
  assert.equal(dupRes.status, 409, &#96;duplicate room code expected 409, got &#36;{dupRes.status}&#96;);
  return &#96;empty=400 created=201 duplicate=409&#96;;
});

await check(9, 'Checklist Gate 5: Invalid ObjectId returns 400 (CastError) &amp; production errorHandler hides stack', async () =&gt; {
  const bad = await req('/api/rooms/not-a-valid-objectid');
  assert.equal(bad.status, 400, &#96;invalid ObjectId expected 400, got &#36;{bad.status}&#96;);
  assert.equal('stack' in (bad.json || {}), false, 'API response must not leak stack');

  const prevEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  let capturedStatus = 0;
  let capturedBody = null;
  errorHandler(
    new Error('Simulated internal failure'),
    {},
    {
      status(s) {
        capturedStatus = s;
        return this;
      },
      json(b) {
        capturedBody = b;
      },
    },
    () =&gt; {}
  );
  process.env.NODE_ENV = prevEnv;
  assert.equal(capturedStatus, 500);
  assert.equal('stack' in (capturedBody || {}), false, 'production 500 response must hide err.stack');
  return 'invalidId=400 prodHidesStack=true';
});

await check(10, 'Checklist Gate 3 (CLO5): GET /api/bookings requires auth (401) &amp; populates room + user without password', async () =&gt; {
  const unauth = await req('/api/bookings');
  assert.equal(unauth.status, 401);

  const list = await req('/api/bookings', {
    headers: { Authorization: &#96;Bearer &#36;{studentToken}&#96; },
  });
  assert.equal(list.status, 200);
  assert.ok(Array.isArray(list.json) &amp;&amp; list.json.length &gt;= 1);
  const first = list.json[0];
  assert.ok(typeof first.room === 'object' &amp;&amp; first.room?.code, 'booking.room must be populated with room.code');
  assert.ok(typeof first.user === 'object' &amp;&amp; first.user?.email, 'booking.user must be populated with user.email');
  assert.equal('password' in first.user, false, 'populated user must never expose password');
  return &#96;unauth=401 populatedRoom=&#36;{first.room.code} user=&#36;{first.user.email} hasPassword=false&#96;;
});

await check(11, 'Checklist Gate 6: Post-deploy smoke test verifies routes (401 != 404) + happy &amp; error demo paths', async () =&gt; {
  const r = spawnSync(process.execPath, ['scripts/smoke.js'], {
    cwd: DIR,
    env: { ...process.env, TARGET_URL: BASE },
    encoding: 'utf8',
    timeout: 20000,
  });
  assert.equal(r.status, 0, &#96;smoke.js exited &#36;{r.status}: &#36;{(r.stderr || r.stdout).trim()}&#96;);
  const out = r.stdout;
  assert.ok(out.includes('/api/ready') &amp;&amp; out.includes('401') &amp;&amp; /happy path/i.test(out) &amp;&amp; /error path/i.test(out),
    'smoke.js must verify /api/ready, 401 on protected route, Happy Path, and Error Path');
  return 'smokeExit=0 ready+401+happyPath+errorPath=verified';
});

await check(12, 'CLO7 Cloud Architecture Decision doc covers SaaS -&gt; BaaS -&gt; PaaS -&gt; IaaS, 3 scenarios &amp; trade-offs', async () =&gt; {
  const doc = fs.readFileSync(path.join(DIR, 'docs', 'architecture-decision.md'), 'utf8');
  assert.equal(/&#92;bTODO&#92;b/.test(doc), false, 'docs/architecture-decision.md still contains TODO');
  for (const kw of ['SaaS', 'BaaS', 'PaaS', 'IaaS']) {
    assert.ok(doc.includes(kw), &#96;missing model &#36;{kw}&#96;);
  }
  assert.ok(/Firebase|Supabase/i.test(doc), 'must name at least one BaaS provider (Firebase/Supabase)');
  assert.ok(/Render|Railway/i.test(doc), 'must name at least one PaaS provider (Render/Railway)');
  assert.ok(/VPS|EC2/i.test(doc), 'must name at least one IaaS option (VPS/EC2)');
  const tableRows = doc.split('&#92;n').filter((l) =&gt; /^&#92;|.*&#92;|$/.test(l.trim()) &amp;&amp; !/^&#92;|&#92;s*[-:]+/.test(l.trim()));
  assert.ok(tableRows.length &gt;= 5, 'must include a Markdown comparison table with header + 4 model rows (SaaS/BaaS/PaaS/IaaS)');
  for (const sc of ['Scenario A', 'Scenario B', 'Scenario C']) {
    assert.ok(new RegExp(sc, 'i').test(doc), &#96;missing &#36;{sc}&#96;);
  }
  const tradeOffCount = (doc.match(/trade-?off&#92;s*:/gi) || []).length;
  assert.ok(tradeOffCount &gt;= 3, &#96;each of the 3 scenarios must include an explicit "Trade-off:" statement (found &#36;{tradeOffCount})&#96;);
  assert.ok(
    /hackathon|48-hour|MVP/i.test(doc) &amp;&amp; /Express|Mongoose|CLO5|CLO6|LabFlow/i.test(doc) &amp;&amp; /cuongthai&#92;.com|Docker|R2|multi-service/i.test(doc),
    'justifications must tie back to the concrete constraints of Scenarios A, B, and C'
  );
  return &#96;noTODO=true models=SaaS/BaaS/PaaS/IaaS scenarios=3 tradeoffs=&#36;{tradeOffCount}&#96;;
});

console.log(&#96;&#92;nSummary: &#36;{passed}/&#36;{passed + failed} passed&#96;);
process.exit(failed &gt; 0 ? 1 : 0);
EOF</code></pre>

<p><strong>Step 2 — Install dependencies and verify your starter tree:</strong></p>
<pre><code class="language-bash">npm install
ls -la config models middlewares frontend/src scripts docs</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Diagnose and reproduce all 4 deployment &amp; checklist failures</h4>
<p><strong>Why this step matters:</strong> Before editing a single line of code, a backend engineer reproduces the exact production symptoms so every fix is verified by evidence, not guesswork (see <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-6-1-react-deploy">Lesson 6.1</a> and <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-project-checklist">Project Checklist</a>).</p>
<p><strong>What to do:</strong> Run this diagnosis in <strong>two phases</strong>:</p>
<ol>
<li><strong>Phase A (Steps 1–2, missing <code>JWT_SECRET</code> + PaaS <code>PORT=9999</code>):</strong> Copy <code>.env.example</code> to <code>.env</code>, seed MongoDB, and start the starter <em>without</em> <code>JWT_SECRET</code> while passing <code>PORT=9999</code>. Observe that port <code>9999</code> refuses connections while port <code>3000</code> lies with <code>200</code> on <code>/api/health</code>, returns <code>404</code> on <code>/api/ready</code>, and crashes with <code>500 &quot;secretOrPrivateKey must have a value&quot;</code> on <code>/api/auth/login</code>.</li>
<li><strong>Phase B (Step 3, restart <em>with</em> <code>JWT_SECRET</code>):</strong> Press <code>Ctrl+C</code> in Terminal 1 and restart the starter with <code>JWT_SECRET</code> loaded from <code>.env</code> (<code>NODE_ENV=production node --env-file=.env server.js</code> — note that the buggy starter still ignores <code>PORT=9999</code> and listens on <strong>port <code>3000</code></strong>). If you skip this restart, login keeps returning <code>500</code> and blocks checks <code>[7]</code>–<code>[8]</code>. With <code>JWT_SECRET</code> active, run the <code>OPTIONS</code> CORS probe, <code>npm run audit:config</code>, the <code>curl</code> checks for BUG 4 (empty room <code>200</code>, invalid ObjectId <code>500</code>, unpopulated bookings), and <code>BASE_URL=http://127.0.0.1:3000 npm run verify</code>.</li>
</ol>
<pre><code class="language-bash"># 1. Create local .env from .env.example and seed MongoDB
cp .env.example .env
npm run seed

# 2. Phase A — Reproduce BUG 1 &amp; BUG 2: start WITHOUT JWT_SECRET and with PaaS PORT=9999
#    (starter ignores PORT=9999 and listens on 3000 instead!)
env -u JWT_SECRET NODE_ENV=production PORT=9999 MONGODB_URI=mongodb://127.0.0.1:27017/labflow_lab6 node server.js

# In terminal 2:
curl -sS http://127.0.0.1:9999/api/health          # ECONNREFUSED! Host port has no listener
curl -sS http://127.0.0.1:3000/api/health          # 200 OK (lies!)
curl -sS http://127.0.0.1:3000/api/ready           # 404 Route not found
curl -sS -X POST http://127.0.0.1:3000/api/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"admin@labflow.edu","password":"Admin@123"}'   # 500 secretOrPrivateKey must have a value!

# 3. Phase B — Press Ctrl+C in terminal 1, then restart starter WITH JWT_SECRET from .env
#    (do not pass PORT; starter still listens on port 3000!)
NODE_ENV=production node --env-file=.env server.js

# In terminal 2 — Reproduce BUG 3 (CORS mismatch + bundle audit) &amp; BUG 4 (Gates 1/3/5):
curl -i -sS -X OPTIONS http://127.0.0.1:3000/api/bookings &#92;
  -H "Origin: http://localhost:4173" &#92;
  -H "Access-Control-Request-Method: POST" &#92;
  -H "Access-Control-Request-Headers: Content-Type, Authorization"
npm run audit:config

ADMIN_TOKEN=$(curl -sS -X POST http://127.0.0.1:3000/api/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"admin@labflow.edu","password":"Admin@123"}' | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).token)")

curl -sS -w "&#92;nHTTP %{http_code}&#92;n" -X POST http://127.0.0.1:3000/api/rooms &#92;
  -H "Content-Type: application/json" -H "Authorization: Bearer $ADMIN_TOKEN" -d '{}'
curl -sS -w "&#92;nHTTP %{http_code}&#92;n" http://127.0.0.1:3000/api/rooms/not-a-valid-objectid
curl -sS -H "Authorization: Bearer $ADMIN_TOKEN" http://127.0.0.1:3000/api/bookings

# Run verify.mjs against the starter on port 3000 (BASE_URL must be 3000):
BASE_URL=http://127.0.0.1:3000 npm run verify</code></pre>
<p><strong>Expected output (captured by the authoring harness running Phases A &amp; B above — your manual <code>curl</code> calls print full HTTP headers/JSON while <code>npm run audit:config</code> and <code>verify.mjs</code> print the exact lines below):</strong></p>
<div class="out">=== [Starter] Seeded: 2 users, 2 rooms, 1 booking ===

--- BUG 1: PaaS assigns $PORT, but starter ignores process.env.PORT ---
Starter stdout: LabFlow API listening on port &lt;WRONG_PORT&gt;
GET http://127.0.0.1:&lt;HOST_PORT&gt;/api/health -&gt; fetch failed (ECONNREFUSED)

--- BUG 2: Missing JWT_SECRET -&gt; /api/health lies 200, /api/auth/login crashes 500 ---
GET  /api/health      -&gt; 200 {"ok":true,"service":"labflow-lab6","env":"production"}
GET  /api/ready       -&gt; 404 {"error":"Route not found: GET /api/ready"}
POST /api/auth/login  -&gt; 500 {"error":"secretOrPrivateKey must have a value","leakedStack":true}

--- BUG 3: CORS blocks React preview/prod origin (4173) &amp; frontend leaks VITE_JWT_SECRET ---
OPTIONS /api/bookings (Origin: http://localhost:4173) -&gt; 204 ACAO=http://localhost:5173 (mismatch -&gt; browser blocks POST!)
AUDIT FAILED (4 issues):
 - package.json scripts.start="nodemon server.js" must run node server.js (never nodemon in production)
 - frontend/src/api.js references a VITE_* secret — Vite bakes VITE_* into the public JS bundle!
 - frontend/src/api.js sends X-Client-Secret from browser code
 - frontend/src/api.js hardcodes http://localhost:3000 instead of reading VITE_API_URL

--- BUG 4: Project Checklist Gate 1/3/5 failures (empty doc 200, CastError 500, unpopulated bookings) ---
POST /api/rooms {} -&gt; 200 {"_id":"&lt;id&gt;","code":null,"seats":null} (empty document saved!)
GET  /api/rooms/not-a-valid-objectid -&gt; 500 {"error":"Cast to ObjectId failed for value &#92;"not-a-valid-o...","leakedStack":true}
GET  /api/bookings -&gt; 200 first.roomType=string first.userType=string (not populated!)

--- Running verify.mjs on starter (expected failures) ---
FAIL [1] 12-factor config fails fast on missing vars &amp; reads process.env.PORT -&gt; loadConfig({}) must throw listing missing MONGODB_URI and JWT_SECRET (got "")
FAIL [2] Deploy hygiene: package.json start script, .gitignore, .env.example &amp; frontend bundle audit -&gt; package.json scripts.start="nodemon server.js" must run node server.js (never nodemon in production); frontend/src/api.js references a VITE_* secret — Vite bakes VITE_* into the public JS bundle!; frontend/src/api.js sends X-Client-Secret from browser code; frontend/src/api.js hardcodes http://localhost:3000 instead of reading VITE_API_URL

4 !== 0

FAIL [3] Liveness (/api/health) and Readiness (/api/ready) report healthy MongoDB connection -&gt; GET /api/ready expected 200, got 404

404 !== 200

FAIL [4] CORS allows both dev (5173) and preview/prod (4173) origins including OPTIONS preflight -&gt; Expected values to be strictly equal:
+ actual - expected

+ 'http://localhost:5173'
- 'http://localhost:4173'
                    ^

FAIL [5] CORS rejects unknown origin (http://evil.example) without wildcard * or 500 crash -&gt; expected no ACAO header for disallowed origin, got http://localhost:5173
+ actual - expected

+ 'http://localhost:5173'
- null

FAIL [6] React API client reads configured baseUrl, sends Bearer JWT &amp; throws structured errors on !res.ok -&gt; client must use configured baseUrl, not hardcoded localhost:3000
+ actual - expected

+ 'http://localhost:3000'
- 'http://127.0.0.1:&lt;PORT&gt;'
          ^

PASS [7] Checklist Gate 4 (CLO6): Auth login issues valid JWT &amp; RBAC blocks STUDENT (403) on POST /api/rooms -&gt; adminLogin=200 studentPostRoom=403
FAIL [8] Checklist Gate 1 &amp; 5: POST /api/rooms {} returns 400 (no empty doc), valid returns 201, duplicate code returns 409 -&gt; POST /api/rooms {} expected 400, got 200

200 !== 400

FAIL [9] Checklist Gate 5: Invalid ObjectId returns 400 (CastError) &amp; production errorHandler hides stack -&gt; invalid ObjectId expected 400, got 500

500 !== 400

FAIL [10] Checklist Gate 3 (CLO5): GET /api/bookings requires auth (401) &amp; populates room + user without password -&gt; booking.room must be populated with room.code
FAIL [11] Checklist Gate 6: Post-deploy smoke test verifies routes (401 != 404) + happy &amp; error demo paths -&gt; smoke.js must verify /api/ready, 401 on protected route, Happy Path, and Error Path
FAIL [12] CLO7 Cloud Architecture Decision doc covers SaaS -&gt; BaaS -&gt; PaaS -&gt; IaaS, 3 scenarios &amp; trade-offs -&gt; docs/architecture-decision.md still contains TODO

true !== false


Summary: 1/12 passed</div>
<p><strong>Done when:</strong> You have reproduced all four failures across both phases — <code>ECONNREFUSED</code> on host <code>$PORT</code>, <code>500 &quot;secretOrPrivateKey must have a value&quot;</code> despite <code>/api/health</code> returning <code>200</code>, then after restarting with <code>.env</code>: <code>OPTIONS</code> returning mismatched <code>Access-Control-Allow-Origin: http://localhost:5173</code> + <code>AUDIT FAILED (4 issues)</code>, <code>POST /api/rooms {}</code> returning <code>200</code> with an empty document, invalid ObjectId returning <code>500</code> with <code>stack</code>, unpopulated string IDs in <code>GET /api/bookings</code>, and <code>BASE_URL=http://127.0.0.1:3000 npm run verify</code> printing <code>PASS [7]</code> and <code>Summary: 1/12 passed</code>.</p>

<h4>Task 2 — Enforce 12-Factor config, fail-fast startup, dynamic <code>$PORT</code> &amp; <code>/api/ready</code></h4>
<p><strong>Why this step matters:</strong> On PaaS hosts (Render, Railway, Heroku), the platform injects <code>$PORT</code> dynamically and executes <code>npm start</code> (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-15-16-baas">Slot 15–16</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-6-1-react-deploy">Lesson 6.1</a>). Validating every required variable at boot turns silent runtime 500s into an instant, readable deploy error.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>Update <code>package.json</code>: change <code>&quot;start&quot;</code> from <code>&quot;nodemon server.js&quot;</code> to <code>&quot;node server.js&quot;</code> (and optionally add <code>&quot;dev&quot;: &quot;node --env-file=.env --watch server.js&quot;</code> for local hot reload).</li>
<li>Rewrite <code>config/env.js</code> so <code>loadConfig(env = process.env)</code> validates:
  <ul>
  <li><code>MONGODB_URI</code> (required, non-empty)</li>
  <li><code>JWT_SECRET</code> (required, at least 16 characters)</li>
  <li><code>PORT</code> (read from <code>env.PORT</code>, default <code>9999</code> for local/PE if omitted, integer <code>1..65535</code> — never read <code>APP_PORT</code> or hardcode <code>3000</code>)</li>
  <li><code>CORS_ORIGINS</code> (comma-separated list trimmed into an array; default <code>['http://localhost:5173', 'http://localhost:4173']</code> in dev, but <strong>required</strong> when <code>NODE_ENV === 'production'</code>)</li>
  </ul>
  Collect all missing/invalid names and throw one clear <code>Error(&#96;Missing or invalid environment variables: &#36;{missing.join(', ')}&#96;)</code>.</li>
<li>Update <code>server.js</code> to call <code>loadConfig()</code> <em>before</em> <code>mongoose.connect()</code>, listen on <code>config.port</code>, and handle <code>SIGTERM</code>/<code>SIGINT</code> with graceful shutdown (<code>server.close</code> + <code>mongoose.connection.close()</code>).</li>
<li>In <code>app.js</code>, add <code>GET /api/ready</code> checking <code>mongoose.connection.readyState === 1</code> (return <code>200 { ready: true, db: 'connected' }</code> or <code>503 { ready: false, db: 'disconnected' }</code>).</li>
</ol>
<pre><code class="language-bash"># Test 1 — Fail-fast: start without MONGODB_URI and JWT_SECRET (must exit 1 immediately!)
env -u MONGODB_URI -u JWT_SECRET node server.js

# Test 2 — Normal start with host-assigned PORT=9999 and NODE_ENV=production
NODE_ENV=production PORT=9999 node --env-file=.env server.js

# In terminal 2:
curl -sS http://127.0.0.1:9999/api/health
curl -sS http://127.0.0.1:9999/api/ready</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">--- Fail-fast check when MONGODB_URI &amp; JWT_SECRET are missing on host ---
exitCode=1
Startup failed: Missing or invalid environment variables: MONGODB_URI, JWT_SECRET

--- Normal start with host-assigned $PORT &amp; full env ---
LabFlow API listening on port &lt;PORT&gt; (env=production)
GET /api/health -&gt; 200 {"ok":true,"service":"labflow-lab6","env":"production"}
GET /api/ready  -&gt; 200 {"ready":true,"db":"connected"}</div>
<p><strong>Done when:</strong> Booting without <code>MONGODB_URI</code>/<code>JWT_SECRET</code> exits with code <code>1</code> and prints the missing variable names on stderr; booting with full env listens on <code>$PORT</code> (the exact startup log wording is up to you — e.g. <code>LabFlow API listening on port 9999</code>, appending <code>(env=production)</code> is optional) and both <code>/api/health</code> and <code>/api/ready</code> return <code>200</code> (checks <code>[1]</code> and <code>[3]</code> pass in <code>verify.mjs</code>).</p>

<h4>Task 3 — Fix multi-origin CORS &amp; harden the React API client (<code>frontend/src/api.js</code>)</h4>
<p><strong>Why this step matters:</strong> When a React app moves from Vite dev (<code>:5173</code>) to preview (<code>:4173</code>) or a public domain, a single hardcoded origin breaks every authenticated <code>POST</code> at the <code>OPTIONS</code> preflight — and React only surfaces <code>TypeError: Failed to fetch</code> while the real CORS reason is hidden in the browser DevTools console (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-6-1-react-deploy">Lesson 6.1</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-13-cors">Slot 13 — CORS</a>). Meanwhile, putting any secret in a <code>VITE_*</code> variable leaks it straight into the public JS bundle!</p>
<p><strong>What to do:</strong></p>
<ol>
<li>In <code>app.js</code>, replace the single-origin <code>cors(...)</code> call with an allowlist backed by <code>new Set(config.corsOrigins)</code>: allow requests with no <code>Origin</code> header (<code>curl</code>, Postman, server-to-server), allow origins present in <code>allowedOrigins</code>, and return <code>callback(null, false)</code> for unknown origins (omitting <code>Access-Control-Allow-Origin</code> cleanly without crashing with <code>500</code>). Explicitly allow methods <code>GET, POST, PUT, PATCH, DELETE, OPTIONS</code> and headers <code>Content-Type, Authorization</code>.</li>
<li>Rewrite <code>frontend/src/api.js</code> <em>(note: in this lab repo, <code>frontend/src/api.js</code> is a simplified CommonJS <code>module.exports</code> file so Node and <code>verify.mjs</code> can test its <code>fetch</code> logic directly without a Vite bundler)</em>:
  <ul>
  <li>Delete <code>HARDCODED_API_URL</code>, <code>LEAKED_CLIENT_SECRET</code>, <code>VITE_JWT_SECRET</code>, and the <code>X-Client-Secret</code> header completely.</li>
  <li>Read <code>baseUrl</code> from the passed option (falling back to <code>process.env.VITE_API_URL</code> only when running under Node tests, guarded with <code>typeof process !== 'undefined'</code>); trim trailing slashes and throw clearly if empty. <strong>When copying <code>api.js</code> into a real Vite React project</strong>, change <code>module.exports = { createApiClient }</code> to ES module <code>export function createApiClient(...)</code> and read the default URL from <code>import.meta.env.VITE_API_URL</code> — Vite runs ES modules in the browser and does not define Node&#39;s <code>process</code>.</li>
  <li>Attach <code>Authorization: Bearer &#36;{token}</code> whenever <code>token</code> is provided.</li>
  <li>Check <code>if (!res.ok)</code>, parse <code>data?.error</code>, and throw an <code>Error</code> with <code>err.status = res.status</code> so React UI can display clean 400/401/403 banners instead of treating error JSON as room data.</li>
  </ul>
</li>
</ol>
<p>Below is how a React Vite component consumes the <strong>Vite ESM version</strong> of <code>frontend/src/api.js</code> (with <code>export function createApiClient</code> and <code>import.meta.env.VITE_API_URL</code>; <em>JSX illustration only — not executed directly by Node on the authoring machine because Vite/browser is required; the simplified CommonJS <code>frontend/src/api.js</code> module is executed and verified live below using Node <code>fetch</code></em>):</p>
<pre><code class="language-javascript">// frontend/src/components/RoomBookingPanel.jsx (React + Vite example)
// Note: in a real Vite app, frontend/src/api.js must export via ESM: export function createApiClient(...)
import { useEffect, useState } from 'react';
import { createApiClient } from '../api';

// Vite injects ONLY public VITE_* variables at build time — NEVER put secrets here!
const api = createApiClient({ baseUrl: import.meta.env.VITE_API_URL });

export default function RoomBookingPanel({ token }) {
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState('');

  useEffect(() =&gt; {
    api.listRooms()
      .then(setRooms)
      .catch((err) =&gt; setError(&#96;Failed to load rooms (HTTP &#36;{err.status || 'network'}): &#36;{err.message}&#96;));
  }, []);

  async function handleBook(roomId) {
    try {
      setError('');
      await api.createBooking(token, {
        room: roomId,
        slot: '2026-12-20 09:00-11:00',
        purpose: 'SWP391 integration testing',
      });
    } catch (err) {
      setError(&#96;Booking rejected (HTTP &#36;{err.status || 'network'}): &#36;{err.message}&#96;);
    }
  }

  return (
    &lt;div&gt;
      {error &amp;&amp; &lt;p role="alert"&gt;{error}&lt;/p&gt;}
      &lt;ul&gt;
        {rooms.map((r) =&gt; (
          &lt;li key={r._id}&gt;
            {r.code} — {r.name} ({r.seats} seats)
            &lt;button onClick={() =&gt; handleBook(r._id)}&gt;Book&lt;/button&gt;
          &lt;/li&gt;
        ))}
      &lt;/ul&gt;
    &lt;/div&gt;
  );
}</code></pre>
<p>Run the static bundle audit, CORS preflight checks, and live client flow:</p>
<pre><code class="language-bash"># 1. Static audit of deploy hygiene &amp; frontend bundle safety
npm run audit:config

# 2. Preflight OPTIONS from preview/production React origin (4173)
curl -i -sS -X OPTIONS http://127.0.0.1:9999/api/bookings &#92;
  -H "Origin: http://localhost:4173" &#92;
  -H "Access-Control-Request-Method: POST" &#92;
  -H "Access-Control-Request-Headers: Content-Type, Authorization"

# 3. Request from disallowed origin (evil.example) — must NOT return ACAO: * or reflect origin
curl -i -sS http://127.0.0.1:9999/api/rooms -H "Origin: http://evil.example"

# 4. Run frontend/src/api.js client directly against your running API
node -e '
const { createApiClient } = require("./frontend/src/api.js");
const api = createApiClient({ baseUrl: "http://127.0.0.1:9999" });
(async () =&gt; {
  try { await api.listBookings(); } catch (e) { console.log("unauth status=", e.status, e.message); }
  const { token } = await api.login("cuong@labflow.edu", "Student@123");
  const rooms = await api.listRooms();
  const b = await api.createBooking(token, { room: rooms[0]._id, slot: "2026-12-18 13:30-15:30", purpose: "React test" });
  console.log("booked room=", b.room.code, "user=", b.user.email);
})();
'</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">AUDIT OK: deploy config &amp; frontend bundle clean (0 issues)
OPTIONS /api/bookings (Origin: http://localhost:4173) -&gt; 204 ACAO=http://localhost:4173 Vary=Origin
GET     /api/rooms    (Origin: http://localhost:5173) -&gt; 200 ACAO=http://localhost:5173
GET     /api/rooms    (Origin: http://evil.example)   -&gt; 200 ACAO=null (browser blocks read)
React apiClient.listBookings() [no token]  -&gt; throws status=401 message="Missing token"
React apiClient.login(cuong@labflow.edu)   -&gt; ok token=eyJ...(3-part-jwt) role=STUDENT
React apiClient.listRooms()                -&gt; ok count=2 first=AL-201
React apiClient.createBooking()            -&gt; ok room=AL-201 user=cuong@labflow.edu</div>
<p><strong>Done when:</strong> <code>npm run audit:config</code> reports <code>0 issues</code>, <code>OPTIONS /api/bookings</code> from <code>http://localhost:4173</code> returns <code>204</code> with <code>ACAO=http://localhost:4173</code> and <code>Vary=Origin</code>, <code>http://evil.example</code> gets <code>ACAO=null</code> (not <code>*</code>), and <code>createApiClient</code> throws <code>status=401</code> when unauthenticated while completing login → listRooms → createBooking cleanly (checks <code>[2]</code>, <code>[4]</code>, <code>[5]</code>, <code>[6]</code> pass).</p>

<h4>Task 4 — Pass Project Checklist Gates 1, 3, 4 &amp; 5: strict validation, clean error handler &amp; <code>.populate()</code></h4>
<p><strong>Why this step matters:</strong> In <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-project-checklist">Project Checklist</a>, two technical gates carry the highest rubric weight: <strong>population (CLO5)</strong> and <strong>authentication (CLO6)</strong>, paired with <strong>Gate 5 (validation &amp; centralized errors)</strong>. An API that returns <code>200</code> for <code>POST {}</code> and stores empty documents immediately fails Gate 5.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>Tighten <code>models/Room.js</code>: <code>code</code> (<code>required: true, unique: true, uppercase: true, trim: true</code>), <code>name</code> (<code>required: true, trim: true, minlength: 2</code>), <code>building</code> (<code>required: true, enum: ['Alpha', 'Beta', 'Gamma', 'Delta']</code>), <code>seats</code> (<code>required: true, min: 1, max: 200</code>).</li>
<li>In <code>app.js</code>:
  <ul>
  <li>In <code>POST /api/rooms</code>, whitelist <code>{ code, name, building, seats }</code> and return <strong><code>201 Created</code></strong> (not <code>200</code>).</li>
  <li>In <code>GET /api/bookings</code>, chain <code>.populate('room', 'code name building seats').populate('user', 'name email role')</code> so reviewers see full room/user details with zero password leakage.</li>
  </ul>
</li>
<li>Rewrite <code>middlewares/errorHandler.js</code>: map Mongoose <code>ValidationError</code> → <code>400</code>, <code>CastError</code> → <code>400</code> (<code>&quot;Invalid ID format&quot;</code>), MongoDB duplicate key <code>err.code === 11000</code> → <code>409</code>, and hide <code>err.stack</code> plus raw internal messages on <code>500</code> whenever <code>process.env.NODE_ENV === 'production'</code>.</li>
</ol>
<pre><code class="language-bash"># Optional: if Task 1 on the broken starter inserted an empty room earlier, re-seed first
npm run seed

# Login as ADMIN &amp; STUDENT, then test Gate 1, Gate 3 (CLO5), Gate 4 (CLO6), Gate 5
ADMIN_TOKEN=$(curl -sS -X POST http://127.0.0.1:9999/api/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"admin@labflow.edu","password":"Admin@123"}' | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).token)")

STUDENT_TOKEN=$(curl -sS -X POST http://127.0.0.1:9999/api/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"cuong@labflow.edu","password":"Student@123"}' | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).token)")

# 1. Empty room body -&gt; must be 400 (NOT 200!)
curl -sS -w "&#92;nHTTP %{http_code}&#92;n" -X POST http://127.0.0.1:9999/api/rooms &#92;
  -H "Content-Type: application/json" -H "Authorization: Bearer $ADMIN_TOKEN" -d '{}'

# 2. Verify with mongosh BEFORE creating any valid room (must stay 2 right after fresh seed;
#    note that later valid POSTs and verify.mjs runs will increase this count)
mongosh labflow_lab6 --quiet --eval "db.rooms.countDocuments()"

# 3. Valid room creation -&gt; 201 Created, then same code again -&gt; 409 Conflict
curl -sS -w "&#92;nHTTP %{http_code}&#92;n" -X POST http://127.0.0.1:9999/api/rooms &#92;
  -H "Content-Type: application/json" -H "Authorization: Bearer $ADMIN_TOKEN" &#92;
  -d '{"code":"DE-306","name":"Cloud Deployment Lab","building":"Delta","seats":32}'

curl -sS -w "&#92;nHTTP %{http_code}&#92;n" -X POST http://127.0.0.1:9999/api/rooms &#92;
  -H "Content-Type: application/json" -H "Authorization: Bearer $ADMIN_TOKEN" &#92;
  -d '{"code":"DE-306","name":"Duplicate Room","building":"Delta","seats":20}'

# 4. Invalid ObjectId -&gt; 400 (NOT 500 with stack!), STUDENT POST /api/rooms -&gt; 403
curl -sS -w "&#92;nHTTP %{http_code}&#92;n" http://127.0.0.1:9999/api/rooms/not-a-valid-objectid
curl -sS -w "&#92;nHTTP %{http_code}&#92;n" -X POST http://127.0.0.1:9999/api/rooms &#92;
  -H "Content-Type: application/json" -H "Authorization: Bearer $STUDENT_TOKEN" &#92;
  -d '{"code":"XX-101","name":"Student Blocked","building":"Alpha","seats":10}'

# 5. Unauthenticated bookings -&gt; 401; authenticated bookings -&gt; 200 populated (no password!)
curl -sS -w "&#92;nHTTP %{http_code}&#92;n" http://127.0.0.1:9999/api/bookings
curl -sS -H "Authorization: Bearer $STUDENT_TOKEN" http://127.0.0.1:9999/api/bookings</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">POST /api/rooms {} (ADMIN)           -&gt; 400 {"error":"Validation failed","fieldCount":4}
mongosh check: rooms count after empty POST = 2
POST /api/rooms valid (ADMIN)        -&gt; 201 {"_id":"&lt;id&gt;","code":"DE-306","building":"Delta","seats":32}
POST /api/rooms duplicate code       -&gt; 409 {"error":"Duplicate value for code"}
GET  /api/rooms/not-a-valid-objectid -&gt; 400 {"error":"Invalid ID format","hasStack":false}
POST /api/rooms (STUDENT token)      -&gt; 403 {"error":"Forbidden"}
GET  /api/bookings (no token)        -&gt; 401 {"error":"Missing token"}
GET  /api/bookings (populated)       -&gt; 200 {"count":2,"firstRoomCode":"AL-201","firstUserEmail":"cuong@labflow.edu","userHasPassword":false}</div>
<p><strong>Done when:</strong> <code>POST /api/rooms {}</code> returns <code>400</code> and <code>mongosh labflow_lab6 --quiet --eval &quot;db.rooms.countDocuments()&quot;</code> run before the valid <code>POST</code> confirms zero empty rooms were inserted (prints <code>2</code> on a fresh seed; after creating rooms or running <code>verify.mjs</code> this count grows, so what matters is that empty <code>POST {}</code> never increases it), valid room creation returns <code>201</code>, duplicate <code>code</code> returns <code>409</code> (<code>Duplicate value for code</code>), invalid ObjectId returns <code>400</code> without <code>stack</code>, and <code>GET /api/bookings</code> returns populated <code>room.code</code> + <code>user.email</code> with <code>userHasPassword: false</code> (ignore the exact booking <code>count</code> — it is <code>1</code> right after <code>npm run seed</code> or <code>2</code> if you ran Task 3&#39;s booking creation right before; checks <code>[7]</code>–<code>[10]</code> pass).</p>

<h4>Task 5 — Build a real Post-Deploy Smoke Test &amp; Defense Demo script (<code>scripts/smoke.js</code>)</h4>
<p><strong>Why this step matters:</strong> Checking only <code>/api/health</code> can lie — remember the <code>cuongthai.com</code> incident on 02/07/2026 where a missing route returned <code>404</code> even though the process was alive. Calling a protected route <em>without</em> a token and asserting <strong><code>401</code> (not <code>404</code>)</strong> proves both that the route is mounted and that auth middleware is active! Pair that with the exact defense demo sequence recommended in <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-project-checklist">Project Checklist</a>: <strong>Happy Path first</strong> (<code>register → login → create → populated list</code>), then <strong>Error Path</strong> (<code>{} → 400</code>, invalid ID → <code>400</code>).</p>
<p><strong>What to do:</strong> Upgrade <code>scripts/smoke.js</code> to read <code>TARGET_URL</code> and assert all 10 steps (4 route/readiness checks + 4 Happy Path steps + 2 Error Path steps), printing a clean summary and exiting <code>0</code> on success or <code>1</code> on any mismatch. Pay close attention to three requirements verified by <code>verify.mjs</code> check <code>[11]</code> and repeat runs:</p>
<ul>
<li>Print a status line containing <code>/api/ready</code> and a line containing <code>401</code> (for the unauthenticated <code>GET /api/bookings</code> probe).</li>
<li>Print section headers containing the exact phrases <strong><code>Happy Path</code></strong> and <strong><code>Error Path</code></strong> (for example, <code>=== Defense Demo: Happy Path ===</code> and <code>=== Defense Demo: Error Path ===</code>), because <code>verify.mjs [11]</code> asserts those labels in stdout.</li>
<li>Generate a <strong>unique registration email on every run</strong> using a dynamic suffix such as <code>Date.now()</code> (e.g., <code>smoke-&#36;{String(Date.now()).slice(-6)}@labflow.edu</code>) — otherwise the second run of <code>npm run smoke</code> or <code>npm run verify</code> will fail with <code>409</code> duplicate email.</li>
</ul>
<pre><code class="language-bash"># Run your post-deploy smoke test &amp; defense demo script locally
TARGET_URL=http://127.0.0.1:9999 npm run smoke</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== Post-deploy Smoke Test ===
OK [1] GET  /api/health   -&gt; 200 ok=true
OK [2] GET  /api/ready    -&gt; 200 db=connected
OK [3] GET  /api/rooms    -&gt; 200 count=3
OK [4] GET  /api/bookings (no token) -&gt; 401 (route mounted, auth active — not 404!)
=== Defense Demo: Happy Path ===
OK [5] POST /api/auth/register -&gt; 201 role=STUDENT
OK [6] POST /api/auth/login    -&gt; 200 token=eyJ...(3-part-jwt)
OK [7] POST /api/bookings      -&gt; 201 room=AL-201
OK [8] GET  /api/bookings      -&gt; 200 populatedRoom=AL-201 hasPassword=false
=== Defense Demo: Error Path ===
OK [9] POST /api/bookings {}   -&gt; 400 error="room, slot, and purpose are required"
OK [10] GET /api/rooms/bad-id  -&gt; 400 error="Invalid ID format"
SMOKE TEST PASSED (10/10 checks green)</div>
<p><strong>Deploying to Render / Railway (for your real project repo):</strong> Once your local smoke test is green, follow the 4-step PaaS checklist from <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-6-1-react-deploy">Lesson 6.1</a> <em>(dashboard steps below cannot be executed on the authoring machine because no external network/hosting account is used — run them on your own Render/Railway account)</em>:</p>
<pre><code class="language-bash"># 1. Verify git status NEVER includes .env or node_modules/
git status

# 2. Push clean code to GitHub (Render / Railway builds from your repo)
git add .env.example .gitignore package.json config models middlewares frontend scripts docs app.js server.js seed.js verify.mjs
git commit -m "chore: ready LabFlow for staging/production deploy"
git push origin main

# 3. On Render / Railway dashboard:
#    - Build Command : npm install
#    - Start Command : npm start          (runs "node server.js")
#    - Environment Variables:
#        NODE_ENV     = production
#        MONGODB_URI  = mongodb+srv://&lt;user&gt;:&lt;pass&gt;@&lt;cluster&gt;.mongodb.net/labflow_prod
#        JWT_SECRET   = &lt;32+ random characters&gt;
#        CORS_ORIGINS = https://labflow-ui.example.com,http://localhost:5173
#      (Do NOT hardcode PORT — Render/Railway injects $PORT automatically!)

# 4. Run your post-deploy smoke test against the live public URL:
TARGET_URL=https://labflow-api.onrender.com npm run smoke</code></pre>
<p><strong>Done when:</strong> <code>TARGET_URL=http://127.0.0.1:9999 npm run smoke</code> prints <code>SMOKE TEST PASSED (10/10 checks green)</code> with exit code <code>0</code> (check <code>[11]</code> passes).</p>

<h4>Task 6 — Document the CLO7 Cloud Model Decision (BaaS vs PaaS vs IaaS) &amp; pass all 12 checks</h4>
<p><strong>Why this step matters:</strong> Both Final Exam questions and project defense panels ask <strong>when to choose BaaS (CLO7) instead of building a custom Express server</strong> (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-15-16-baas">Slot 15–16</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-7-1-exam-question-bank">Lesson 7.1</a>). Memorizing buzzwords is not enough — you must tie each cloud layer to operational work and real trade-offs.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">SaaS</span><span class="lz-v"><strong>Least ops work</strong> — ready-to-use software (Gmail, Notion, GitHub). You configure and use; zero code deployed.</span></div>
<div class="lz-layer"><span class="lz-k">BaaS (CLO7)</span><span class="lz-v">Ready-made backend services (Auth, DB, Storage, Push) via SDK/API (Firebase, Supabase). Best for small apps/MVPs when shipping speed beats control; trade-off is vendor lock-in.</span></div>
<div class="lz-layer"><span class="lz-k">PaaS</span><span class="lz-v">You bring your Express code (<code>npm start</code> + env vars); host handles OS, TLS, builds, and dynamic <code>$PORT</code> (Render, Railway, Heroku — note Heroku removed its free tier in 2022).</span></div>
<div class="lz-layer"><span class="lz-k">IaaS</span><span class="lz-v"><strong>Most control &amp; ops work</strong> — you rent a VM/VPS (AWS EC2, VPS like <code>cuongthai.com</code>) and manage Docker, nginx, TLS, disk cleanup, and monitoring yourself.</span></div>
</div>

<p><strong>What to do:</strong> Open <code>docs/architecture-decision.md</code>, remove every <code>TODO</code>, and make sure your document satisfies <strong>three verifiable quality criteria</strong> (also checked automatically by <code>verify.mjs [12]</code>):</p>
<ol>
<li><strong>4-model comparison table:</strong> Include a Markdown table with a header row and 4 data rows covering <code>SaaS</code>, <code>BaaS</code>, <code>PaaS</code>, and <code>IaaS</code> — naming concrete providers (<code>Firebase</code>/<code>Supabase</code>, <code>Render</code>/<code>Railway</code>, <code>VPS</code>/<code>EC2</code>) and clearly splitting what the provider manages vs what your team owns.</li>
<li><strong>Prompt-tied justification for all 3 scenarios:</strong> Cover <code>Scenario A</code> (48-hour hackathon MVP, 2 frontend devs), <code>Scenario B</code> (FPTU SDN302/SWP391 LabFlow custom Express + Mongoose CLO5/CLO6 project), and <code>Scenario C</code> (<code>cuongthai.com</code> multi-service stack with Docker + R2 on a tight budget), explicitly linking each chosen model to the concrete constraints in the prompt.</li>
<li><strong>Explicit <code>Trade-off:</code> for every scenario:</strong> Include a <code>Trade-off:</code> sentence in <em>all three</em> scenarios (at least 3 total) stating what you give up by picking that model (e.g., vendor lock-in for BaaS, free-tier cold starts / per-service cost for PaaS, ops/Docker/disk maintenance for IaaS).</li>
</ol>
<p><strong>Self-grading checklist for <code>docs/architecture-decision.md</code> (use this mini rubric before running <code>verify.mjs</code>):</strong></p>
<table>
<thead><tr><th>Check item</th><th>Pass criteria (verified by <code>verify.mjs [12]</code> &amp; reviewer)</th><th>Pass?</th></tr></thead>
<tbody>
<tr><td>1. Comparison table</td><td>Markdown table has header + 4 rows (<code>SaaS</code>, <code>BaaS</code>, <code>PaaS</code>, <code>IaaS</code>) naming real providers (Firebase/Supabase, Render/Railway, VPS/EC2) and ops ownership</td><td>[ ]</td></tr>
<tr><td>2. Scenario-tied rationale</td><td>All 3 scenarios (<code>Scenario A</code>, <code>Scenario B</code>, <code>Scenario C</code>) pick a model and cite specific prompt constraints (48-hour MVP, CLO5/CLO6 Express+Mongoose, <code>cuongthai.com</code> Docker/R2)</td><td>[ ]</td></tr>
<tr><td>3. Explicit trade-offs</td><td>Every scenario contains a concrete <code>Trade-off:</code> statement (≥ 3 total) naming a real downside rather than claiming one model is always best</td><td>[ ]</td></tr>
</tbody>
</table>
<p><strong>Expected document structure (format target for <code>docs/architecture-decision.md</code>):</strong></p>
<pre><code class="language-text">| Model | What the provider manages | What you own | Typical providers | When to choose |
|---|---|---|---|---|
| **SaaS** | ... | ... | Gmail, Notion, GitHub | ... |
| **BaaS** | Auth, DB, storage, push via SDK/API | Frontend + rules + small functions | Firebase, Supabase | ... |
| **PaaS** | OS, TLS, build, $PORT routing | Express/Mongoose code + env vars | Render, Railway | ... |
| **IaaS** | Hardware, VM, network | OS, Docker, nginx, backups, cleanup | AWS EC2, VPS | ... |

- **Scenario A (48-hour hackathon MVP...):** Choose **BaaS (Firebase/Supabase)**. &lt;Reason tied to 48-hour deadline &amp; 2 frontend devs&gt;. Trade-off: &lt;vendor lock-in / limited custom server logic&gt;.
- **Scenario B (FPTU SDN302 LabFlow...):** Choose **PaaS (Render/Railway) + MongoDB Atlas**. &lt;Reason tied to custom Express + Mongoose CLO5/CLO6 rubric&gt;. Trade-off: &lt;cold starts / per-service cost at scale&gt;.
- **Scenario C (cuongthai.com multi-service...):** Choose **IaaS (VPS + Docker Compose + nginx) + R2**. &lt;Reason tied to flat monthly cost &amp; R2 egress&gt;. Trade-off: &lt;you own builds, smoke tests &amp; disk cleanup&gt;.</code></pre>
<p>Then run <code>npm run verify</code> twice back-to-back:</p>
<pre><code class="language-bash"># Run the full 12-check acceptance suite (run twice to verify idempotency)
BASE_URL=http://127.0.0.1:9999 npm run verify
BASE_URL=http://127.0.0.1:9999 npm run verify</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== node verify.mjs ===
PASS [1] 12-factor config fails fast on missing vars &amp; reads process.env.PORT -&gt; port=4567 origins=2 failFast=true
PASS [2] Deploy hygiene: package.json start script, .gitignore, .env.example &amp; frontend bundle audit -&gt; auditIssues=0 start="node server.js"
PASS [3] Liveness (/api/health) and Readiness (/api/ready) report healthy MongoDB connection -&gt; health=200 ready=200 db=connected
PASS [4] CORS allows both dev (5173) and preview/prod (4173) origins including OPTIONS preflight -&gt; preflight4173=204 dev5173=200 vary=Origin
PASS [5] CORS rejects unknown origin (http://evil.example) without wildcard * or 500 crash -&gt; evilOriginStatus=200 acao=null (browser blocks read)
PASS [6] React API client reads configured baseUrl, sends Bearer JWT &amp; throws structured errors on !res.ok -&gt; unauthThrows=401 rooms=3 createdRoom=AL-201
PASS [7] Checklist Gate 4 (CLO6): Auth login issues valid JWT &amp; RBAC blocks STUDENT (403) on POST /api/rooms -&gt; adminLogin=200 studentPostRoom=403
PASS [8] Checklist Gate 1 &amp; 5: POST /api/rooms {} returns 400 (no empty doc), valid returns 201, duplicate code returns 409 -&gt; empty=400 created=201 duplicate=409
PASS [9] Checklist Gate 5: Invalid ObjectId returns 400 (CastError) &amp; production errorHandler hides stack -&gt; invalidId=400 prodHidesStack=true
PASS [10] Checklist Gate 3 (CLO5): GET /api/bookings requires auth (401) &amp; populates room + user without password -&gt; unauth=401 populatedRoom=AL-201 user=cuong@labflow.edu hasPassword=false
PASS [11] Checklist Gate 6: Post-deploy smoke test verifies routes (401 != 404) + happy &amp; error demo paths -&gt; smokeExit=0 ready+401+happyPath+errorPath=verified
PASS [12] CLO7 Cloud Architecture Decision doc covers SaaS -&gt; BaaS -&gt; PaaS -&gt; IaaS, 3 scenarios &amp; trade-offs -&gt; noTODO=true models=SaaS/BaaS/PaaS/IaaS scenarios=3 tradeoffs=3

Summary: 12/12 passed</div>
<p><strong>Done when:</strong> <code>docs/architecture-decision.md</code> passes all 3 items in the self-grading checklist above and <code>npm run verify</code> prints <strong><code>Summary: 12/12 passed</code></strong> on two consecutive runs without needing a re-seed.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing <code>VITE_*</code> environment variables in React are secret.</strong> Vite replaces <code>import.meta.env.VITE_*</code> with literal strings during <code>npm run build</code> and ships them inside your public JavaScript bundle. Any user (or attacker) can open Chrome DevTools → Sources and copy <code>VITE_JWT_SECRET</code> or <code>VITE_PAYMENT_SECRET</code> in five seconds. <strong>Rule:</strong> front-end env vars may hold <em>only</em> public configuration like <code>VITE_API_URL</code>; every secret stays strictly on the Express backend.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to set env vars on the host dashboard after pushing code.</strong> Because <code>.env</code> is in <code>.gitignore</code>, <code>git push</code> does <em>not</em> upload your local <code>MONGODB_URI</code> or <code>JWT_SECRET</code>. Without fail-fast validation in <code>config/env.js</code>, your app appears green on <code>/api/health</code> and then crashes with <code>500 secretOrPrivateKey must have a value</code> on the first login. Setting env vars on Render/Railway is a separate step from pushing code.</p></div>

<ul>
<li><strong>Symptom:</strong> React shows only <code>TypeError: Failed to fetch</code> on <code>POST /api/bookings</code>, while the same URL works in Postman. <strong>Cause:</strong> CORS allowlist only includes <code>http://localhost:5173</code> (dev), so the browser blocks the <code>OPTIONS</code> preflight from <code>http://localhost:4173</code> or the production domain; Postman ignores CORS. <strong>Fix:</strong> Open browser DevTools Console to read the real CORS error, then add the exact origin (protocol + host + port, no trailing slash) to <code>CORS_ORIGINS</code>.</li>
<li><strong>Symptom:</strong> Deploy logs say <code>LabFlow API listening on port 3000</code>, yet the public Render/Railway URL times out or returns <code>502 Bad Gateway</code>. <strong>Cause:</strong> Code hardcoded port <code>3000</code> (or read <code>APP_PORT</code>) instead of <code>process.env.PORT</code>. <strong>Fix:</strong> Always listen on <code>process.env.PORT</code>.</li>
<li><strong>Symptom:</strong> Pushing <code>.env</code> once to a public GitHub repo, then deleting it in the next commit — yet MongoDB Atlas credentials still get compromised. <strong>Cause:</strong> Git history still keeps the leaked commit forever (and automated bots scan public pushes within minutes). <strong>Fix:</strong> Rotate every leaked secret immediately, keep <code>.env</code> in <code>.gitignore</code> from commit 1, and only commit <code>.env.example</code> with placeholder values.</li>
<li><strong>Symptom:</strong> Passing <code>cors({ origin: true })</code> or <code>cors()</code> with <code>*</code> to &ldquo;make CORS go away quickly&rdquo;. <strong>Cause:</strong> Reflects any attacker origin (<code>http://evil.example</code>) or opens wildcard access. <strong>Fix:</strong> Always check against an explicit <code>Set(config.corsOrigins)</code> and return <code>callback(null, false)</code> for unknown origins.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try fixing each task on your own first. Open one hint level at a time only when stuck.</p>
<details><summary>Hint 1 — Thinking direction (12-factor, CORS, and checklist gates)</summary>
<p>Split your fixes into four clean layers: (1) <strong>Boot layer</strong> (<code>config/env.js</code> + <code>server.js</code> + <code>package.json</code>): validate env before connecting to MongoDB, read <code>process.env.PORT</code>, use <code>node server.js</code>. (2) <strong>Boundary layer</strong> (<code>app.js</code> CORS + <code>frontend/src/api.js</code>): parse <code>CORS_ORIGINS</code> into a <code>Set</code>, strip every secret and hardcoded URL from the React client, and throw on <code>!res.ok</code>. (3) <strong>Data &amp; error layer</strong> (<code>models/Room.js</code> + <code>middlewares/errorHandler.js</code> + <code>GET /api/bookings</code>): validate required fields, map <code>ValidationError</code>/<code>CastError</code>/<code>11000</code>, hide <code>stack</code> in production, and populate <code>room</code> + <code>user</code>. (4) <strong>Verification layer</strong> (<code>scripts/smoke.js</code> + <code>docs/architecture-decision.md</code>): prove routes exist (<code>401 != 404</code>) and justify BaaS/PaaS/IaaS.</p>
</details>
<details><summary>Hint 2 — Exact behavior each file must implement</summary>
<ul>
<li><code>config/env.js</code>: check <code>MONGODB_URI</code>, <code>JWT_SECRET</code> (len ≥ 16), <code>PORT</code> (default <code>9999</code>), and <code>CORS_ORIGINS</code> (required if <code>NODE_ENV === 'production'</code>). Throw an <code>Error</code> whose message contains every missing key name.</li>
<li><code>app.js</code>: in <code>GET /api/ready</code>, inspect <code>mongoose.connection.readyState === 1</code>. In <code>cors({ origin(reqOrigin, cb) })</code>, return <code>cb(null, true)</code> when <code>!reqOrigin</code> or <code>allowedOrigins.has(reqOrigin)</code>, else <code>cb(null, false)</code> so no <code>ACAO</code> header is emitted and no <code>500</code> is thrown.</li>
<li><code>frontend/src/api.js</code>: accept <code>{ baseUrl, fetchImpl = fetch }</code>, strip trailing <code>/</code>, add <code>Authorization: Bearer &#36;{token}</code> when <code>token</code> is set, and on <code>!res.ok</code> throw an <code>Error</code> with <code>err.status = res.status</code>.</li>
<li><code>scripts/smoke.js</code>: call <code>/api/health</code> (200), <code>/api/ready</code> (200), <code>/api/rooms</code> (200), <code>/api/bookings</code> without token (401), then print headers containing <code>Happy Path</code> and <code>Error Path</code> while executing register → login → create booking → list populated bookings and two <code>400</code> error cases.</li>
</ul>
</details>
<details><summary>Hint 3 — Near-solution code skeletons</summary>
<pre><code class="language-javascript">// Hint 3a — config/env.js fail-fast skeleton
const missing = [];
if (!(env.MONGODB_URI || '').trim()) missing.push('MONGODB_URI');
if (!(env.JWT_SECRET || '').trim() || env.JWT_SECRET.trim().length &lt; 16) missing.push('JWT_SECRET');
const port = Number(env.PORT !== undefined &amp;&amp; env.PORT !== '' ? env.PORT : '9999');
// parse CORS_ORIGINS by comma, trim each item, reject empty list in production
if (missing.length) throw new Error(&#96;Missing or invalid environment variables: &#36;{missing.join(', ')}&#96;);

// Hint 3b — multi-origin CORS in app.js
const allowedOrigins = new Set(config.corsOrigins);
app.use(cors({
  origin(requestOrigin, cb) {
    if (!requestOrigin) return cb(null, true);
    return cb(null, allowedOrigins.has(requestOrigin));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Hint 3c — middlewares/errorHandler.js
if (err.name === 'ValidationError') return res.status(400).json({ error: 'Validation failed', details: Object.values(err.errors).map((e) =&gt; e.message) });
if (err.name === 'CastError') return res.status(400).json({ error: 'Invalid ID format' });
if (err.code === 11000) {
  const fields = Object.keys(err.keyPattern || {});
  return res.status(409).json({ error: &#96;Duplicate value for &#36;{fields.join(', ') || 'unique field'}&#96; });
}
// only include stack when process.env.NODE_ENV !== 'production'</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — Reproducing all 4 starter deployment &amp; checklist bugs</td><td>1</td><td>Observed <code>ECONNREFUSED</code> on host <code>$PORT</code>, <code>500</code> on login with missing <code>JWT_SECRET</code>, <code>audit:config</code> 4 issues, and empty room <code>200</code></td></tr>
<tr><td>Task 2 — 12-factor fail-fast <code>config/env.js</code>, dynamic <code>$PORT</code>, <code>npm start</code> &amp; <code>/api/ready</code></td><td>2</td><td>Missing env exits <code>1</code> with clear message; <code>verify.mjs</code> checks <code>[1]</code> and <code>[3]</code> pass</td></tr>
<tr><td>Task 3 — Multi-origin CORS allowlist &amp; hardened React <code>frontend/src/api.js</code></td><td>2</td><td><code>npm run audit:config</code> reports 0 issues; <code>verify.mjs</code> checks <code>[2]</code>, <code>[4]</code>, <code>[5]</code>, <code>[6]</code> pass</td></tr>
<tr><td>Task 4 — Project Checklist Gates 1, 3, 4, 5 (validation, error handler, <code>.populate()</code>)</td><td>2</td><td><code>POST {}</code> returns <code>400</code> (0 empty docs in Mongo), <code>CastError</code> → <code>400</code>, prod hides <code>stack</code>, bookings populated without password; checks <code>[7]</code>–<code>[10]</code> pass</td></tr>
<tr><td>Task 5 — Post-deploy smoke test &amp; defense demo script (<code>scripts/smoke.js</code>)</td><td>1.5</td><td><code>npm run smoke</code> checks <code>/api/ready</code>, verifies <code>401</code> (never <code>404</code>) on protected route, runs Happy + Error paths; check <code>[11]</code> passes</td></tr>
<tr><td>Task 6 — CLO7 cloud decision doc (<code>SaaS → BaaS → PaaS → IaaS</code>) &amp; clean 12/12 run</td><td>1.5</td><td><code>docs/architecture-decision.md</code> has no <code>TODO</code>, includes a 4-model table + 3 prompt-tied scenarios + 3 explicit <code>Trade-off:</code> lines; <code>verify.mjs</code> prints <code>12/12 passed</code> twice in a row (check <code>[12]</code>)</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All 12 automated checks green + zero <code>.env</code>/<code>node_modules</code> tracked in Git</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong>Why each design choice works:</strong></p>
<ul>
<li><strong>Fail-fast <code>loadConfig()</code> before <code>mongoose.connect()</code>:</strong> On Render/Railway, a broken deploy stops in 100 ms with an explicit log line instead of passing a fake health check and failing when the first customer logs in.</li>
<li><strong><code>cors</code> callback returning <code>(null, false)</code> for disallowed origins:</strong> Passing an <code>Error</code> into the <code>cors</code> callback triggers <code>errorHandler</code> and turns every stray browser request into noisy <code>500</code>/<code>403</code> logs; returning <code>(null, false)</code> simply omits <code>Access-Control-Allow-Origin</code>, which is the exact browser-enforced CORS contract.</li>
<li><strong>Zero secrets in <code>frontend/src/api.js</code> + throwing on <code>!res.ok</code>:</strong> Browser code is public by definition. Authentication flows solely via user login + <code>Authorization: Bearer &lt;jwt&gt;</code>, and structured <code>err.status</code> errors stop React components from crashing on <code>rooms.map is not a function</code> when an API returns <code>401</code>/<code>400</code>.</li>
<li><strong><code>GET /api/bookings</code> without token returning <code>401</code> in <code>smoke.js</code>:</strong> Distinguishes &ldquo;route deployed and protected&rdquo; (<code>401</code>) from &ldquo;old build missing this route&rdquo; (<code>404</code>), directly preventing regressions like the 02/07/2026 <code>cuongthai.com</code> incident.</li>
</ul>

<p><strong>1. <code>package.json</code>:</strong></p>
<pre><code class="language-json">{
  "name": "labflow-lab6",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "seed": "node --env-file=.env seed.js",
    "dev": "node --env-file=.env --watch server.js",
    "start": "node server.js",
    "smoke": "node scripts/smoke.js",
    "audit:config": "node scripts/check-bundle.js",
    "verify": "node verify.mjs"
  },
  "dependencies": {
    "bcrypt": "^6.0.0",
    "cors": "^2.8.6",
    "express": "^5.3.0",
    "jsonwebtoken": "^9.0.3",
    "mongoose": "^9.11.4"
  }
}</code></pre>

<p><strong>2. <code>config/env.js</code>:</strong></p>
<pre><code class="language-javascript">function loadConfig(env = process.env) {
  const missing = [];

  const mongoUri = (env.MONGODB_URI || '').trim();
  if (!mongoUri) missing.push('MONGODB_URI');

  const jwtSecret = (env.JWT_SECRET || '').trim();
  if (!jwtSecret) {
    missing.push('JWT_SECRET');
  } else if (jwtSecret.length &lt; 16) {
    missing.push('JWT_SECRET (min 16 chars)');
  }

  const rawPort = env.PORT !== undefined &amp;&amp; env.PORT !== '' ? env.PORT : '9999';
  const port = Number(rawPort);
  if (!Number.isInteger(port) || port &lt; 1 || port &gt; 65535) {
    missing.push('PORT (must be 1..65535)');
  }

  const nodeEnv = (env.NODE_ENV || 'development').trim();
  const rawOrigins = (env.CORS_ORIGINS || '').trim();
  const corsOrigins = rawOrigins
    ? rawOrigins
        .split(',')
        .map((s) =&gt; s.trim())
        .filter(Boolean)
    : nodeEnv === 'production'
      ? []
      : ['http://localhost:5173', 'http://localhost:4173'];

  if (corsOrigins.length === 0) {
    missing.push('CORS_ORIGINS (required in production)');
  }

  if (missing.length &gt; 0) {
    throw new Error(&#96;Missing or invalid environment variables: &#36;{missing.join(', ')}&#96;);
  }

  return {
    port,
    nodeEnv,
    mongoUri,
    jwtSecret,
    corsOrigins,
  };
}

module.exports = { loadConfig };</code></pre>

<p><strong>3. <code>server.js</code>:</strong></p>
<pre><code class="language-javascript">const mongoose = require('mongoose');
const { loadConfig } = require('./config/env');
const { createApp } = require('./app');

async function start() {
  // Fail-fast BEFORE opening DB or port
  const config = loadConfig();
  await mongoose.connect(config.mongoUri);
  const app = createApp(config);

  const server = app.listen(config.port, () =&gt; {
    console.log(&#96;LabFlow API listening on port &#36;{config.port} (env=&#36;{config.nodeEnv})&#96;);
  });

  async function shutdown(signal) {
    console.log(&#96;Received &#36;{signal}, shutting down cleanly...&#96;);
    server.close(async () =&gt; {
      await mongoose.connection.close();
      process.exit(0);
    });
  }

  process.once('SIGTERM', () =&gt; shutdown('SIGTERM'));
  process.once('SIGINT', () =&gt; shutdown('SIGINT'));
  return server;
}

start().catch((err) =&gt; {
  console.error('Startup failed:', err.message);
  process.exit(1);
});</code></pre>

<p><strong>4. <code>models/Room.js</code>:</strong></p>
<pre><code class="language-javascript">const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true, minlength: 2 },
    building: { type: String, required: true, enum: ['Alpha', 'Beta', 'Gamma', 'Delta'] },
    seats: { type: Number, required: true, min: 1, max: 200 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);</code></pre>

<p><strong>5. <code>middlewares/errorHandler.js</code>:</strong></p>
<pre><code class="language-javascript">function errorHandler(err, req, res, next) {
  const isProd = process.env.NODE_ENV === 'production';

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors || {}).map((e) =&gt; e.message);
    return res.status(400).json({ error: 'Validation failed', details });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid ID format' });
  }

  if (err.code === 11000) {
    const fields = Object.keys(err.keyPattern || {});
    return res.status(409).json({
      error: &#96;Duplicate value for &#36;{fields.join(', ') || 'unique field'}&#96;,
    });
  }

  const status = err.status || 500;
  const payload = {
    error: status &gt;= 500 &amp;&amp; isProd ? 'Internal Server Error' : err.message || 'Internal Server Error',
  };
  if (!isProd &amp;&amp; status &gt;= 500) {
    payload.stack = err.stack;
  }
  return res.status(status).json(payload);
}

module.exports = { errorHandler };</code></pre>

<p><strong>6. <code>app.js</code>:</strong></p>
<pre><code class="language-javascript">const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');
const { createAuthMiddleware } = require('./middlewares/auth');
const { errorHandler } = require('./middlewares/errorHandler');

function createApp(config) {
  const app = express();
  const { requireAuth, requireRole } = createAuthMiddleware(() =&gt; config.jwtSecret);

  const allowedOrigins = new Set(config.corsOrigins);
  app.use(
    cors({
      origin(requestOrigin, callback) {
        if (!requestOrigin) return callback(null, true);
        if (allowedOrigins.has(requestOrigin)) return callback(null, true);
        return callback(null, false);
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.use(express.json());

  app.get('/api/health', (req, res) =&gt; {
    res.json({ ok: true, service: 'labflow-lab6', env: config.nodeEnv });
  });

  app.get('/api/ready', (req, res) =&gt; {
    const connected = mongoose.connection.readyState === 1;
    if (!connected) {
      return res.status(503).json({ ready: false, db: 'disconnected' });
    }
    return res.json({ ready: true, db: 'connected' });
  });

  app.post('/api/auth/register', async (req, res) =&gt; {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password || String(password).length &lt; 6) {
      return res.status(400).json({ error: 'name, email, and password (min 6 chars) are required' });
    }
    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      name,
      email,
      password: passwordHash,
      role: 'STUDENT',
    });
    res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  });

  app.post('/api/auth/login', async (req, res) =&gt; {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }
    const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const matched = await bcrypt.compare(String(password), user.password);
    if (!matched) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: String(user._id), role: user.role, email: user.email },
      config.jwtSecret,
      { expiresIn: '2h' }
    );
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  });

  app.get('/api/auth/me', requireAuth, async (req, res) =&gt; {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ id: user._id, name: user.name, email: user.email, role: user.role });
  });

  app.get('/api/rooms', async (req, res) =&gt; {
    const rooms = await Room.find().sort({ code: 1 });
    res.json(rooms);
  });

  app.get('/api/rooms/:id', async (req, res) =&gt; {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ error: 'Room not found' });
    res.json(room);
  });

  app.post('/api/rooms', requireAuth, requireRole('ADMIN'), async (req, res) =&gt; {
    const { code, name, building, seats } = req.body || {};
    const room = await Room.create({ code, name, building, seats });
    res.status(201).json(room);
  });

  app.get('/api/bookings', requireAuth, async (req, res) =&gt; {
    const bookings = await Booking.find()
      .populate('room', 'code name building seats')
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });
    res.json(bookings);
  });

  app.post('/api/bookings', requireAuth, async (req, res) =&gt; {
    const { room, slot, purpose } = req.body || {};
    if (!room || !slot || !purpose) {
      return res.status(400).json({ error: 'room, slot, and purpose are required' });
    }
    const existingRoom = await Room.findById(room);
    if (!existingRoom) return res.status(404).json({ error: 'Room not found' });
    const created = await Booking.create({
      room: existingRoom._id,
      user: req.user.id,
      slot,
      purpose,
    });
    const populated = await Booking.findById(created._id)
      .populate('room', 'code name building seats')
      .populate('user', 'name email role');
    res.status(201).json(populated);
  });

  app.use((req, res) =&gt; {
    res.status(404).json({ error: &#96;Route not found: &#36;{req.method} &#36;{req.originalUrl}&#96; });
  });

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };</code></pre>

<p><strong>7. <code>frontend/src/api.js</code></strong> <em>(simplified CommonJS version for Node <code>verify.mjs</code>; when porting to a Vite React app, replace <code>module.exports = { createApiClient };</code> with <code>export function createApiClient(...)</code> and read <code>import.meta.env.VITE_API_URL</code> instead of <code>process.env.VITE_API_URL</code>)</em>:</p>
<pre><code class="language-javascript">// Clean CommonJS API client module for Node verification in this lab (no secrets, no hardcoded localhost:3000).
// In a real Vite React app: use ESM (export function createApiClient) and default baseUrl = import.meta.env.VITE_API_URL.
function resolveDefaultApiUrl() {
  if (typeof process !== 'undefined' &amp;&amp; process.env?.VITE_API_URL) {
    return process.env.VITE_API_URL;
  }
  return '';
}

function createApiClient({ baseUrl = resolveDefaultApiUrl(), fetchImpl = fetch } = {}) {
  const apiUrl = String(baseUrl || '').replace(/&#92;/+$/, '');
  if (!apiUrl) {
    throw new Error('VITE_API_URL (or baseUrl) is required for LabFlow API client');
  }

  async function request(path, { method = 'GET', token, body } = {}) {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = &#96;Bearer &#36;{token}&#96;;

    const res = await fetchImpl(&#96;&#36;{apiUrl}&#36;{path}&#96;, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const data = await res.json().catch(() =&gt; null);
    if (!res.ok) {
      const err = new Error(data?.error || &#96;HTTP &#36;{res.status}&#96;);
      err.status = res.status;
      err.details = data?.details || null;
      throw err;
    }
    return data;
  }

  return {
    getApiUrl: () =&gt; apiUrl,
    login: (email, password) =&gt; request('/api/auth/login', { method: 'POST', body: { email, password } }),
    listRooms: () =&gt; request('/api/rooms'),
    listBookings: (token) =&gt; request('/api/bookings', { token }),
    createBooking: (token, payload) =&gt; request('/api/bookings', { method: 'POST', token, body: payload }),
  };
}

module.exports = { createApiClient };</code></pre>

<p><strong>8. <code>scripts/smoke.js</code>:</strong></p>
<pre><code class="language-javascript">const assert = require('node:assert/strict');

const TARGET_URL = (process.env.TARGET_URL || &#96;http://127.0.0.1:&#36;{process.env.PORT || 9999}&#96;).replace(/&#92;/+$/, '');
const TAG = String(Date.now()).slice(-6);

async function call(path, opts = {}) {
  const res = await fetch(&#96;&#36;{TARGET_URL}&#36;{path}&#96;, opts);
  const json = await res.json().catch(() =&gt; null);
  return { status: res.status, json };
}

async function main() {
  console.log('=== Post-deploy Smoke Test ===');

  const health = await call('/api/health');
  assert.equal(health.status, 200, 'GET /api/health must return 200');
  assert.equal(health.json?.ok, true);
  console.log(&#96;OK [1] GET  /api/health   -&gt; &#36;{health.status} ok=&#36;{health.json.ok}&#96;);

  const ready = await call('/api/ready');
  assert.equal(ready.status, 200, 'GET /api/ready must return 200');
  assert.equal(ready.json?.db, 'connected');
  console.log(&#96;OK [2] GET  /api/ready    -&gt; &#36;{ready.status} db=&#36;{ready.json.db}&#96;);

  const rooms = await call('/api/rooms');
  assert.equal(rooms.status, 200, 'GET /api/rooms must return 200');
  assert.ok(Array.isArray(rooms.json) &amp;&amp; rooms.json.length &gt;= 1, 'rooms must be a non-empty array');
  console.log(&#96;OK [3] GET  /api/rooms    -&gt; &#36;{rooms.status} count=&#36;{rooms.json.length}&#96;);

  const unauthBookings = await call('/api/bookings');
  assert.equal(unauthBookings.status, 401, 'GET /api/bookings without token must return 401 (never 404)');
  console.log(&#96;OK [4] GET  /api/bookings (no token) -&gt; &#36;{unauthBookings.status} (route mounted, auth active — not 404!)&#96;);

  console.log('=== Defense Demo: Happy Path ===');
  const demoEmail = &#96;smoke-&#36;{TAG}@labflow.edu&#96;;
  const reg = await call('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Smoke Student', email: demoEmail, password: 'DemoPassword@123' }),
  });
  assert.equal(reg.status, 201, &#96;register expected 201, got &#36;{reg.status}&#96;);
  console.log(&#96;OK [5] POST /api/auth/register -&gt; &#36;{reg.status} role=&#36;{reg.json.role}&#96;);

  const login = await call('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: demoEmail, password: 'DemoPassword@123' }),
  });
  assert.equal(login.status, 200);
  assert.ok(login.json?.token);
  console.log(&#96;OK [6] POST /api/auth/login    -&gt; &#36;{login.status} token=eyJ...(3-part-jwt)&#96;);

  const created = await call('/api/bookings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: &#96;Bearer &#36;{login.json.token}&#96;,
    },
    body: JSON.stringify({
      room: rooms.json[0]._id,
      slot: '2026-12-22 09:00-11:00',
      purpose: 'Post-deploy smoke verification',
    }),
  });
  assert.equal(created.status, 201);
  console.log(&#96;OK [7] POST /api/bookings      -&gt; &#36;{created.status} room=&#36;{created.json.room.code}&#96;);

  const listed = await call('/api/bookings', {
    headers: { Authorization: &#96;Bearer &#36;{login.json.token}&#96; },
  });
  assert.equal(listed.status, 200);
  const top = listed.json[0];
  assert.ok(top.room?.code &amp;&amp; top.user?.email &amp;&amp; !('password' in top.user));
  console.log(&#96;OK [8] GET  /api/bookings      -&gt; &#36;{listed.status} populatedRoom=&#36;{top.room.code} hasPassword=&#36;{'password' in top.user}&#96;);

  console.log('=== Defense Demo: Error Path ===');
  const badBooking = await call('/api/bookings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: &#96;Bearer &#36;{login.json.token}&#96;,
    },
    body: JSON.stringify({}),
  });
  assert.equal(badBooking.status, 400);
  console.log(&#96;OK [9] POST /api/bookings {}   -&gt; &#36;{badBooking.status} error="&#36;{badBooking.json.error}"&#96;);

  const badId = await call('/api/rooms/not-a-valid-objectid');
  assert.equal(badId.status, 400);
  console.log(&#96;OK [10] GET /api/rooms/bad-id  -&gt; &#36;{badId.status} error="&#36;{badId.json.error}"&#96;);

  console.log('SMOKE TEST PASSED (10/10 checks green)');
}

main().catch((err) =&gt; {
  console.error('SMOKE TEST FAILED:', err.message);
  process.exit(1);
});</code></pre>

<p><strong>9. <code>docs/architecture-decision.md</code>:</strong></p>
<pre><code class="language-text"># Architecture Decision Record — Cloud Models (CLO7)

## 1. Cloud Models Comparison (Least -&gt; Most Ops Work)

| Model | What the provider manages | What you own | Typical providers | When to choose |
|---|---|---|---|---|
| **SaaS** (Software as a Service) | Everything (infra, runtime, backend, UI) | Configuration &amp; user data only | Gmail, Notion, GitHub | Standard business tool — never rebuild from scratch |
| **BaaS** (Backend as a Service) | Auth, database, file storage, push notifications, SDK/API | Frontend app + security rules + small cloud functions | Firebase, Supabase | Small apps, hackathons, MVPs where shipping speed beats backend control |
| **PaaS** (Platform as a Service) | OS, patching, TLS, auto-build, process restart, &#96;$PORT&#96; routing | Your backend source code (&#96;npm start&#96;, Express/Mongoose), env vars | Render, Railway, Heroku (paid since 2022) | Custom REST APIs, university projects, small-to-medium web teams |
| **IaaS** (Infrastructure as a Service) | Physical servers, virtualization, network fabric | OS updates, Docker, nginx reverse proxy, TLS, disk cleanup, backups | AWS EC2, DigitalOcean Droplet, VPS (e.g. &#96;cuongthai.com&#96;) | Multi-service stacks, strict cost control, custom runtime/networking |

## 2. Three Real Scenarios &amp; Chosen Model

- **Scenario A (48-hour hackathon MVP, 2 frontend devs, no custom server logic):** Choose **BaaS (Firebase or Supabase)**. You get ready-made authentication, real-time database, and file storage via SDK in minutes so two frontend developers can ship a working prototype inside the 48-hour hackathon window without writing an Express server. Trade-off: vendor lock-in and less flexibility for complex server-side workflows later.
- **Scenario B (FPTU SDN302 / SWP391 LabFlow project — custom Express + Mongoose API, PE/project demo):** Choose **PaaS (Render or Railway) + MongoDB Atlas**. The SDN302 rubric explicitly evaluates custom Express routing, Mongoose population (CLO5), and bcrypt/JWT auth (CLO6). PaaS runs &#96;npm start&#96; straight from GitHub, supplies &#96;$PORT&#96; and TLS automatically, and avoids spending days managing Linux/nginx. Trade-off: free-tier cold starts and higher per-service cost once a product grows to many services compared to a single VPS.
- **Scenario C (Growing production platform like &#96;cuongthai.com&#96; — Next.js + Express + PostgreSQL + Redis + R2, tight budget &amp; full control):** Choose **IaaS (VPS + Docker Compose + nginx behind Cloudflare) + object storage (Cloudflare R2)**. One 6 GB RAM VPS hosts multiple services predictably at flat monthly cost, while offloading static media to R2 avoids egress fees. Trade-off: you own image builds, post-deploy smoke tests, and weekly disk cleanup.</code></pre>

<p><strong>Verified full acceptance output:</strong></p>
<div class="out">=== node verify.mjs ===
PASS [1] 12-factor config fails fast on missing vars &amp; reads process.env.PORT -&gt; port=4567 origins=2 failFast=true
PASS [2] Deploy hygiene: package.json start script, .gitignore, .env.example &amp; frontend bundle audit -&gt; auditIssues=0 start="node server.js"
PASS [3] Liveness (/api/health) and Readiness (/api/ready) report healthy MongoDB connection -&gt; health=200 ready=200 db=connected
PASS [4] CORS allows both dev (5173) and preview/prod (4173) origins including OPTIONS preflight -&gt; preflight4173=204 dev5173=200 vary=Origin
PASS [5] CORS rejects unknown origin (http://evil.example) without wildcard * or 500 crash -&gt; evilOriginStatus=200 acao=null (browser blocks read)
PASS [6] React API client reads configured baseUrl, sends Bearer JWT &amp; throws structured errors on !res.ok -&gt; unauthThrows=401 rooms=3 createdRoom=AL-201
PASS [7] Checklist Gate 4 (CLO6): Auth login issues valid JWT &amp; RBAC blocks STUDENT (403) on POST /api/rooms -&gt; adminLogin=200 studentPostRoom=403
PASS [8] Checklist Gate 1 &amp; 5: POST /api/rooms {} returns 400 (no empty doc), valid returns 201, duplicate code returns 409 -&gt; empty=400 created=201 duplicate=409
PASS [9] Checklist Gate 5: Invalid ObjectId returns 400 (CastError) &amp; production errorHandler hides stack -&gt; invalidId=400 prodHidesStack=true
PASS [10] Checklist Gate 3 (CLO5): GET /api/bookings requires auth (401) &amp; populates room + user without password -&gt; unauth=401 populatedRoom=AL-201 user=cuong@labflow.edu hasPassword=false
PASS [11] Checklist Gate 6: Post-deploy smoke test verifies routes (401 != 404) + happy &amp; error demo paths -&gt; smokeExit=0 ready+401+happyPath+errorPath=verified
PASS [12] CLO7 Cloud Architecture Decision doc covers SaaS -&gt; BaaS -&gt; PaaS -&gt; IaaS, 3 scenarios &amp; trade-offs -&gt; noTODO=true models=SaaS/BaaS/PaaS/IaaS scenarios=3 tradeoffs=3

Summary: 12/12 passed</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
<li><strong>Containerize LabFlow with a safe multi-stage Dockerfile:</strong> Write a <code>Dockerfile</code> using <code>node:22-slim</code>, <code>npm ci --omit=dev</code>, a <code>.dockerignore</code> that excludes <code>.env</code> and <code>node_modules/</code>, and non-root <code>USER node</code>. Run <code>docker history</code> on your built image to verify zero secrets were baked into any layer (see <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-4-bi-mat-cau-hinh">Node.js 17.4</a>). <em>Done when:</em> container boots via <code>docker run -e PORT=9999 -e MONGODB_URI=... -e JWT_SECRET=...</code> and passes <code>npm run smoke</code> from the host.</li>
<li><strong>Add request timeout &amp; auto-logout on 401 in <code>frontend/src/api.js</code>:</strong> Wrap <code>fetchImpl</code> with an <code>AbortController</code> timeout (e.g., 8 seconds — crucial when PaaS free tiers cold-start) and accept an <code>onUnauthorized</code> callback triggered automatically whenever the backend returns <code>401</code>. <em>Done when:</em> a hanging mock server rejects with a clear timeout error instead of freezing the UI, and a <code>401</code> response invokes <code>onUnauthorized()</code> exactly once.</li>
<li><strong>Automate the 6-gate audit in GitHub Actions CI:</strong> Create <code>.github/workflows/ci.yml</code> that spins up a <code>mongo:7</code> service container, runs <code>npm ci</code>, <code>npm run audit:config</code>, seeds the DB, starts <code>server.js</code> in the background, and runs <code>npm run verify</code> on every pull request. <em>Done when:</em> introducing a deliberate <code>VITE_SECRET</code> or broken validator turns the PR check red automatically.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>Where you do this on the job (OJT at FPT Software / SWP391):</strong> Every sprint ends with integrating a React/Next.js frontend against a staging Express/Node API, configuring environment variables on a hosting platform or Docker Compose, running a post-deploy smoke test, and defending architectural choices (BaaS vs custom API vs self-hosted VPS). Production hardening details like rate limiting, Helmet headers, and indexes continue in <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-2-production">Chapter 8 — Production Hardening</a>.</p>
<ul>
<li><strong>Interview Q1: &ldquo;Our staging deploy succeeded, <code>/health</code> returns 200, yet users get 500 on login. How do you debug and prevent this?&rdquo;</strong><br />
<em>Model answer:</em> Check server logs first — in Node/JWT apps, <code>secretOrPrivateKey must have a value</code> means <code>JWT_SECRET</code> was not set on the host dashboard (since <code>.env</code> is gitignored). Prevent it permanently with fail-fast environment validation at startup before <code>app.listen()</code>, a <code>/ready</code> endpoint checking DB state, and a post-deploy smoke test that hits real auth/API routes.</li>
<li><strong>Interview Q2: &ldquo;React shows <code>TypeError: Failed to fetch</code> when calling our Express API, but Postman works fine. What happened?&rdquo;</strong><br />
<em>Model answer:</em> Almost certainly a CORS rejection — browsers enforce CORS while Postman does not. For JSON <code>POST</code> requests with an <code>Authorization</code> header, the browser sends an <code>OPTIONS</code> preflight first; if the backend&#39;s <code>Access-Control-Allow-Origin</code> does not match the exact frontend origin (scheme + host + port), the browser cancels the request and hides details from JS (putting the true error in DevTools Console).</li>
<li><strong>Interview Q3: &ldquo;When would you pick Firebase/Supabase (BaaS) over building an Express API on Render (PaaS) or a VPS (IaaS)?&rdquo;</strong><br />
<em>Model answer:</em> Pick BaaS for small apps, hackathons, or early MVPs when shipping speed matters more than backend control (Auth, DB, Storage work out of the box, at the cost of vendor lock-in). Pick PaaS when you need custom business logic/REST APIs without managing Linux/nginx. Pick IaaS (VPS + Docker) when running multi-service stacks with predictable fixed cost and full infrastructure control.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">12-Factor App (Config in Env)</span><span class="v">Software practice of keeping the exact same code across local, staging, and production while changing only environment variables.</span></div>
<div class="kv"><span class="k">Fail-Fast Startup</span><span class="v">Validating required env vars immediately at boot and exiting with code 1 if any are missing, rather than failing with 500 at runtime.</span></div>
<div class="kv"><span class="k">Liveness vs Readiness</span><span class="v"><code>/api/health</code> checks whether the Node process is alive; <code>/api/ready</code> checks whether dependencies like MongoDB are connected and ready for traffic.</span></div>
<div class="kv"><span class="k">CORS Preflight (OPTIONS)</span><span class="v">Browser check sent before cross-origin JSON/Authorization requests; if <code>Access-Control-Allow-Origin</code> mismatches, the real POST is never sent.</span></div>
<div class="kv"><span class="k">Frontend Bundle Leak</span><span class="v">Putting secrets in <code>VITE_*</code> variables, which Vite inlines into public browser JavaScript readable by anyone in DevTools.</span></div>
<div class="kv"><span class="k">Post-Deploy Smoke Test</span><span class="v">Automated checks run right after deployment against core endpoints to catch old builds (<code>404</code>), broken auth, or DB issues immediately.</span></div>
<div class="kv"><span class="k">BaaS / PaaS / IaaS</span><span class="v">Cloud layers from ready-made backend services (Firebase) → managed code hosting (Render/Railway) → self-managed virtual machines (EC2/VPS).</span></div>
<div class="kv"><span class="k">Graceful Shutdown</span><span class="v">Handling <code>SIGTERM</code>/<code>SIGINT</code> to stop accepting new requests, finish active work, and close MongoDB connections cleanly during deploys.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Never hardcode ports, database URLs, or secrets: read <code>process.env.PORT</code>, validate required env vars fail-fast at boot, run <code>node server.js</code> in <code>npm start</code>, and keep <code>.env</code>/<code>node_modules/</code> out of Git and PE submissions.</li>
<li>Front-end React code is public: expose only <code>VITE_API_URL</code>, send JWT via <code>Authorization: Bearer</code>, check <code>res.ok</code>, and allowlist every valid React origin in backend <code>CORS_ORIGINS</code>.</li>
<li>Pass all 6 Project Checklist gates before defense: strict Mongoose validation (<code>400</code> on <code>{}</code>), centralized error handling (<code>CastError</code> → <code>400</code>, duplicate → <code>409</code>, no <code>stack</code> in prod), JWT/RBAC (CLO6), and clean <code>.populate()</code> without password leakage (CLO5).</li>
<li>Never trust <code>/api/health</code> alone: run a post-deploy smoke test confirming protected routes return <code>401</code> (never <code>404</code>) and practice demoing Happy Path first, then Error Path.</li>
<li>Match the cloud model to the job (CLO7): <code>SaaS → BaaS → PaaS → IaaS</code> trades speed of launch against control and operational effort.</li>
</ul>

<a class="link-card" href="https://github.com/expressjs/cors" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Express cors middleware documentation</span><span class="lc-sub">Official reference for dynamic multi-origin allowlists, Vary: Origin, and OPTIONS preflight handling.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Express 5 Error Handling Guide</span><span class="lc-sub">How async route rejections automatically flow to your centralized 4-argument error handler in Express 5.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/validation.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Mongoose Validation Documentation</span><span class="lc-sub">Defining required, enum, min/max validators so invalid payloads fail cleanly with ValidationError instead of storing empty documents.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/populate.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Mongoose Populate Documentation</span><span class="lc-sub">Resolving ObjectId references with field projection so sensitive fields like password are never returned.</span></span>
</a>
<a class="link-card" href="https://github.com/auth0/node-jsonwebtoken" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">node-jsonwebtoken Documentation</span><span class="lc-sub">Why missing JWT_SECRET throws secretOrPrivateKey must have a value and how to sign/verify tokens safely.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Lab thực hành 6 · Nối React, Triển khai, Smoke-Test, BaaS &amp; Kiểm toán 6 cổng Project</span>
<h2>Nối React, sửa 3 lỗi triển khai thật, viết smoke-test sau deploy &amp; vượt qua 6 cổng kiểm toán LabFlow</h2>
<p class="lead">Một REST API Express chỉ chạy trên <code>localhost:3000</code> thì chưa phải phần mềm hoàn chỉnh. Ngay khoảnh khắc front-end React chuyển sang origin bản preview/production hoặc back-end được đưa lên nền tảng PaaS như Render/Railway, các lỗi cấu hình ẩn sẽ đồng loạt bùng nổ. Trong lab này, bạn tự tay tái hiện 4 sự cố triển khai và bảo vệ đồ án có thật trên <strong>LabFlow</strong>, rồi sửa dứt điểm từng lỗi — cấu hình 12-factor kiểm biến môi trường fail-fast (chết sớm khi thiếu biến) và nghe đúng <code>$PORT</code> động, CORS đa nguồn gốc kết hợp tầng gọi API React sạch không rò bí mật, validation Mongoose chặt kèm <code>.populate()</code> và error handler ẩn stack ở production, script smoke-test sau deploy bắt lỗi thiếu route (<code>401 != 404</code>), và bảng quyết định mô hình đám mây CLO7 (<code>SaaS → BaaS → PaaS → IaaS</code>).</p>

<h3>🎬 Bối cảnh</h3>
<p>Sau khi khoá chặt bảo mật cho <strong>LabFlow</strong> ở <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-lab-5">Lab 5</a>, nhóm SWP391 của bạn cần nối back-end với app front-end React và dựng bản staging chuẩn bị bảo vệ project môn SDN302. Trên máy đồng đội (<code>localhost:3000</code> + Vite dev server <code>localhost:5173</code>), mọi thứ trông có vẻ êm xuôi. Nhưng chỉ năm phút sau khi đưa sang môi trường staging kiểu PaaS (cổng <code>$PORT</code> cấp phát động, React chạy ở origin preview/production <code>http://localhost:4173</code>, biến môi trường đặt riêng trên dashboard của host), <strong>bốn sự cố đổ ập xuống cùng lúc</strong>:</p>
<ul>
<li><strong>Sự cố 1 (Phớt lờ <code>$PORT</code> — chết 502 im lặng trên PaaS):</strong> <code>config/env.js</code> đọc biến <code>APP_PORT</code> hoặc gắn cứng cổng <code>3000</code> thay vì <code>process.env.PORT</code>. Nền tảng host chuyển toàn bộ request tới cổng <code>$PORT</code> mà nó cấp, nên mọi lời gọi đều nhận <code>ECONNREFUSED</code>/<code>502</code> dù log server vẫn hồ hởi ghi &ldquo;listening&rdquo;. Tệ hơn, <code>package.json</code> để <code>&quot;start&quot;: &quot;nodemon server.js&quot;</code> — lên production không có công cụ dev là chết ngay lập tức.</li>
<li><strong>Sự cố 2 (Thiếu biến môi trường + <code>/api/health</code> nói dối):</strong> Đồng đội quên đặt <code>JWT_SECRET</code> trên dashboard của host. Server vẫn khởi động bình thường và <code>GET /api/health</code> nói dối là <code>200 OK</code>, không có cổng <code>/api/ready</code> kiểm tra kết nối MongoDB, rồi người dùng đầu tiên bấm Login thì API nổ <code>500</code> với thông báo <code>&quot;secretOrPrivateKey must have a value&quot;</code> kèm cả dấu vết ngăn xếp (stack trace)!</li>
<li><strong>Sự cố 3 (CORS chặn React bản preview/prod + rò bí mật <code>VITE_*</code>):</strong> Back-end chỉ mở cứng một origin dev (<code>http://localhost:5173</code>). Khi app React chạy ở <code>http://localhost:4173</code> gửi <code>POST /api/bookings</code> kèm JSON và header <code>Authorization: Bearer</code>, trình duyệt chặn ngay lượt hỏi dò tiền kiểm (preflight) <code>OPTIONS</code> còn React chỉ hiện vỏn vẹn <code>&quot;TypeError: Failed to fetch&quot;</code>. Nguy hiểm hơn, <code>frontend/src/api.js</code> vừa gắn cứng <code>http://localhost:3000</code>, vừa bỏ qua kiểm tra <code>res.ok</code>, lại vừa tham chiếu <code>VITE_JWT_SECRET</code> — mà Vite dán nguyên văn mọi biến <code>VITE_*</code> vào gói JavaScript (bundle) công khai cho bất kỳ kẻ xấu nào mở DevTools ra đọc!</li>
<li><strong>Sự cố 4 (Trượt Cổng 1, 3, 5 của Checklist Project &amp; smoke-test giả):</strong> Gửi <code>POST /api/rooms {}</code> vẫn trả <code>200</code> và lưu thẳng một document rỗng vào MongoDB, gọi <code>GET /api/rooms/not-a-valid-objectid</code> nổ <code>500</code> lộ <code>stack</code> thay vì <code>400</code>, gọi <code>GET /api/bookings</code> trả ObjectId thô chưa <code>.populate()</code> (trượt CLO5), tệp <code>scripts/smoke.js</code> chỉ gõ mỗi <code>/api/health</code>, và nhóm chưa viết tài liệu quyết định kiến trúc đám mây CLO7 so sánh BaaS vs PaaS vs IaaS.</li>
</ul>

<p><strong>Các bài học nền được luyện trong lab này:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-15-16-baas">Slot 15–16 — Backend as a Service (BaaS)</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-6-1-react-deploy">Chuyên sâu 6.1 — Nối React, triển khai &amp; ba lỗi triển khai thật</a>, và <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-project-checklist">Project — Checklist ứng dụng server-side</a>. <strong>Thời lượng dự kiến:</strong> 75–90 phút.</p>

<div class="callout ok"><p><strong>Ba liên tưởng đời thường để nhớ suốt đời:</strong> (1) <strong>Cấu hình 12-Factor qua <code>process.env</code></strong> giống như <strong>ổ cắm điện trên tường của từng căn phòng</strong> — khi bạn chuyển chiếc tủ lạnh (đúng một bộ mã nguồn) từ phòng trọ (local) sang văn phòng mới (staging/production), bạn không tháo mạch bên trong ra hàn lại dây; bạn chỉ cắm vào ổ điện của căn phòng mới (biến môi trường trên dashboard host). (2) <strong>Kiểm biến môi trường fail-fast + <code>/api/ready</code></strong> giống <strong>danh sách kiểm tra trước khi cất cánh của phi công</strong> — thiếu nhiên liệu (<code>MONGODB_URI</code>) hay khoá buồng lái (<code>JWT_SECRET</code>) thì dừng ngay trên đường băng với một dòng báo lỗi rõ ràng, thay vì bay lên trời (<code>/health</code> vẫn 200) rồi mới tắt máy lúc hành khách gọi <code>/api/auth/login</code>. (3) <strong>SaaS → BaaS → PaaS → IaaS</strong> giống <strong>4 cách ăn một bữa cơm</strong>: ra quán gọi món có sẵn (SaaS), đặt gói sơ chế + đầu bếp làm sẵn phần nặng như Auth/DB/Storage (BaaS: Firebase/Supabase), thuê căn bếp đầy đủ điện nước rồi mang công thức/code Express của riêng mình tới nấu (PaaS: Render/Railway), hoặc thuê phòng trống rồi tự lắp bếp, kéo điện, dọn rác đĩa (IaaS: EC2/VPS).</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">React UI &amp; API Client</span><span class="lz-d">Chỉ đọc <code>VITE_API_URL</code> công khai (0 bí mật), gửi <code>Authorization: Bearer</code>, kiểm <code>res.ok</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">CORS đa nguồn gốc</span><span class="lz-d">Danh sách cho phép <code>CORS_ORIGINS</code> (dev <code>5173</code> + prod <code>4173</code>), xử lý <code>OPTIONS</code> kèm <code>Vary: Origin</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Fail-Fast Env &amp; $PORT</span><span class="lz-d">Kiểm <code>MONGODB_URI</code>, <code>JWT_SECRET</code>, <code>PORT</code>, <code>CORS_ORIGINS</code> trước khi nghe cổng; thiếu là thoát mã 1 ngay.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">API 6 cổng &amp; Error Handler</span><span class="lz-d">Schema Mongoose chặt (<code>400</code>/<code>201</code>/<code>409</code>), <code>.populate()</code> sạch (CLO5), ẩn <code>stack</code> ở production.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Smoke-Test sau deploy</span><span class="lz-d">Gọi <code>/api/ready</code>, chứng minh route bảo vệ trả <code>401</code> (không phải <code>404</code>), chạy Happy Path &amp; Error Path.</span></div>
<div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Chọn mô hình đám mây (CLO7)</span><span class="lz-d">Lập bảng đánh đổi <code>SaaS → BaaS → PaaS → IaaS</code> và đạt trọn 12/12 kiểm thử tự động.</span></div>
</div>

<div class="note-ct"><p><strong>Sự cố thật trên chính <code>cuongthai.com</code> truyền cảm hứng cho lab này:</strong> Ngày <strong>02/07/2026</strong>, production vô tình chạy một bản build cũ (dựng dở) không gắn route <code>/api/v1/gifs</code> — máy chủ vẫn sống nhưng người dùng dính <code>404</code>; hệ quả là thêm <strong>smoke-test sau deploy</strong> chặn ngay mọi <code>404</code> ở các route cốt lõi. Ngày <strong>18/08/2026</strong>, dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc) làm build xanh, đẩy xanh, tráo xanh rồi container khởi động lại vô tận, <strong>API chết 502 khoảng bảy phút</strong> — bài học xương máu: &ldquo;build xanh không có nghĩa là app chạy được&rdquo;. Ngày <strong>10/10/2026</strong>, chạy dev/test bằng khoá Cloudflare R2 thật khiến 98 tệp rác nằm trên bucket production — chứng minh tách rạch ròi biến môi trường 12-factor quan trọng thế nào. Xem thêm ở khoá Node.js: <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-4-bi-mat-cau-hinh">Bài 17.4 — Bí mật: vẫn còn nguyên sau khi bạn đã xoá</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-6-deploy-hong-quay-lui">Bài 17.6 — Khi deploy nói dối: build cũ, smoke test, quay lui</a>.</p></div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Học xong lab này, bạn có thể tự tin khẳng định:</p>
<ul>
<li>Tôi cấu hình được ứng dụng Express + Mongoose theo quy tắc <strong>12-factor</strong>: nghe đúng cổng động <code>process.env.PORT</code>, kiểm tra biến môi trường bắt buộc theo kiểu <strong>fail-fast</strong> ngay lúc khởi động, tách bạch liveness (<code>/api/health</code>) với readiness (<code>/api/ready</code>) và tắt êm khi nhận <code>SIGTERM</code>/<code>SIGINT</code>.</li>
<li>Tôi chẩn đoán và sửa được lỗi tích hợp React ↔ Express thật: cấu hình CORS nhiều origin kèm preflight <code>OPTIONS</code>, loại sạch bí mật <code>VITE_*</code> và URL gắn cứng khỏi mã nguồn front-end, và ném lỗi HTTP có cấu trúc khi <code>!res.ok</code>.</li>
<li>Tôi tự kiểm toán được một đồ án Express + Mongoose qua trọn <strong>6 cổng Checklist Project SDN302</strong> — validation chặt (không để <code>POST {}</code> trả <code>200</code> lưu bản ghi rỗng), <code>CastError</code> → <code>400</code>, trùng khoá <code>11000</code> → <code>409</code>, ẩn <code>stack</code> ở production, và <code>.populate()</code> sạch không rò mật khẩu.</li>
<li>Tôi viết và chạy được <strong>smoke-test sau deploy</strong> phân biệt rõ route đã gắn có xác thực (<code>401</code>) với route mất do bản build cũ (<code>404</code>), đồng thời tự động hoá kịch bản bảo vệ Happy Path + Error Path.</li>
<li>Tôi bảo vệ được quyết định chọn <strong>BaaS</strong> vs <strong>PaaS</strong> vs <strong>IaaS</strong> (CLO7) cho từng tình huống dự án cụ thể.</li>
</ul>

<div class="callout ok"><p><strong>Đạt khi (cả lab):</strong></p><ul>
<li>Chạy <code>node server.js</code> khi thiếu <code>MONGODB_URI</code> hoặc <code>JWT_SECRET</code> thoát ngay với mã lỗi <code>1</code> và in đúng một dòng rõ ràng liệt kê các biến bị thiếu.</li>
<li>Chạy <code>npm run audit:config</code> in <code>AUDIT OK: deploy config &amp; frontend bundle clean (0 issues)</code>.</li>
<li>Chạy <code>TARGET_URL=http://127.0.0.1:9999 npm run smoke</code> in <code>SMOKE TEST PASSED (10/10 checks green)</code>.</li>
<li>Chạy <code>BASE_URL=http://127.0.0.1:9999 npm run verify</code> in <strong><code>Summary: 12/12 passed</code></strong> hai lần liên tiếp không đụng lỗi trùng dữ liệu.</li>
<li>Tệp <code>docs/architecture-decision.md</code> không còn <code>TODO</code> nào, có bảng so sánh đủ 4 tầng <code>SaaS → BaaS → PaaS → IaaS</code> và lập luận cho cả 3 kịch bản gắn với đề bài kèm dòng <code>Trade-off:</code> riêng cho từng kịch bản.</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu môi trường:</strong> Node.js 22 LTS trở lên, MongoDB 7 chạy cục bộ (Docker <code>docker run -d --name sdn-mongo -p 127.0.0.1:27017:27017 mongo:7</code>, MongoDB Community Server, hoặc MongoDB Atlas miễn phí), <code>mongosh</code>, và <code>curl</code> / Postman. <strong>Người dùng Windows:</strong> hãy chạy toàn bộ lệnh dựng bộ khởi đầu và <code>curl</code> trong <strong>Git Bash</strong> (đi kèm Git for Windows) hoặc <strong>WSL</strong>, vì <code>mkdir -p</code>, khối heredoc (<code>cat &gt; ... &lt;&lt; 'EOF'</code>) và dấu nối dòng <code>&#92;</code> là lệnh bash, không chạy trên Command Prompt/PowerShell. <em>Đo trên máy soạn (macOS arm64, Node v26.8.1, MongoDB 7.0.48, Express 5.3.0, Mongoose 9.11.4, cors 2.8.6, bcrypt 6.0.0, jsonwebtoken 9.0.3) — thời gian chạy và các ID/token ngẫu nhiên trên máy bạn sẽ khác.</em> <strong>Lưu ý về cổng và giá trị được che:</strong> máy soạn chạy MongoDB và Express ở cổng tạm riêng biệt và che số cổng/ID/JWT ngẫu nhiên (<code>&lt;PORT&gt;</code>, <code>&lt;id&gt;</code>, <code>eyJ...(3-part-jwt)</code>) để output ổn định giữa các lần chạy; trên máy bạn, dùng MongoDB cổng <code>27017</code> và app cổng <code>9999</code> (đúng chuẩn PE FPTU).</p>

<div class="callout warn"><p><strong>Lưu ý phiên bản Express 5 vs Express 4 &amp; Node 22:</strong> (1) Trên <strong>Express 5.3</strong>, promise bị reject bên trong handler <code>async</code> tự động trôi tới <code>errorHandler(err, req, res, next)</code>; nếu lớp ở trường vẫn dùng Express 4 (Express Generator cũ), bạn phải bọc <code>try/catch</code> và gọi <code>next(err)</code>. (2) Node 22+ có sẵn cờ <code>--env-file=.env</code> và hàm <code>fetch</code> toàn cục nên không cần cài thêm gói phụ cho bước nạp <code>.env</code> cục bộ hay viết script smoke-test. (3) Khi nộp bài <strong>Practical Exam (PE) tại FPTU</strong>, tuyệt đối không nộp kèm <code>node_modules/</code> hay <code>.env</code> (có thể bị 0 điểm!) — luôn khoá chặt trong <code>.gitignore</code>.</p></div>

<p><strong>Bước 1 — Dựng trọn bộ khởi đầu ngay trên máy bạn.</strong> Sao chép và chạy duy nhất khối lệnh bash dưới đây trong một thư mục trống để tạo <code>labflow-lab6/</code> gồm đủ 17 tệp khởi đầu (chứa sẵn 4 lỗi triển khai/checklist cố ý) cùng script nghiệm thu <code>verify.mjs</code>:</p>
<pre><code class="language-bash">mkdir -p labflow-lab6/config labflow-lab6/models labflow-lab6/middlewares labflow-lab6/frontend/src labflow-lab6/scripts labflow-lab6/docs
cd labflow-lab6

cat &gt; .env.example &lt;&lt; 'EOF'
PORT=9999
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/labflow_lab6
JWT_SECRET=replace-with-32-char-random-secret
CORS_ORIGINS=http://localhost:5173,http://localhost:4173
VITE_API_URL=http://localhost:9999
EOF

cat &gt; .gitignore &lt;&lt; 'EOF'
node_modules/
.env
dist/
*.log
EOF

cat &gt; package.json &lt;&lt; 'EOF'
{
  "name": "labflow-lab6",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "seed": "node --env-file=.env seed.js",
    "start": "nodemon server.js",
    "smoke": "node scripts/smoke.js",
    "audit:config": "node scripts/check-bundle.js",
    "verify": "node verify.mjs"
  },
  "dependencies": {
    "bcrypt": "^6.0.0",
    "cors": "^2.8.6",
    "express": "^5.3.0",
    "jsonwebtoken": "^9.0.3",
    "mongoose": "^9.11.4"
  }
}
EOF

cat &gt; config/env.js &lt;&lt; 'EOF'
// TODO (Task 2): Validate required env vars fail-fast (PORT, MONGODB_URI, JWT_SECRET &gt;= 16 chars, CORS_ORIGINS)
// BUG 1: Ignores PaaS process.env.PORT (reads APP_PORT or hardcodes 3000)
// BUG 2: Does not fail fast when MONGODB_URI or JWT_SECRET is missing
// BUG 3: Hardcodes single dev origin instead of parsing CORS_ORIGINS list
function loadConfig(env = process.env) {
  return {
    port: Number(env.APP_PORT) || 3000,
    nodeEnv: env.NODE_ENV || 'development',
    mongoUri: env.MONGODB_URI || '',
    jwtSecret: env.JWT_SECRET, // undefined if forgotten on host -&gt; /api/auth/login crashes with 500 later!
    corsOrigins: ['http://localhost:5173'],
  };
}

module.exports = { loadConfig };
EOF

cat &gt; models/User.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['STUDENT', 'ADMIN'], default: 'STUDENT' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
EOF

cat &gt; models/Room.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

// TODO (Task 4): Add strict Mongoose validation (required, unique code, seats min 1, building enum)
// BUG 4 (Gate 1 &amp; Gate 5): Missing required/min/enum validators -&gt; POST /api/rooms {} saves an empty document!
const roomSchema = new mongoose.Schema(
  {
    code: { type: String, trim: true },
    name: { type: String, trim: true },
    building: { type: String, trim: true },
    seats: { type: Number },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
EOF

cat &gt; models/Booking.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    slot: { type: String, required: true, trim: true },
    purpose: { type: String, required: true, trim: true, minlength: 3 },
    status: { type: String, enum: ['PENDING', 'APPROVED', 'CANCELLED'], default: 'APPROVED' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
EOF

cat &gt; middlewares/auth.js &lt;&lt; 'EOF'
const jwt = require('jsonwebtoken');

function createAuthMiddleware(getJwtSecret) {
  function requireAuth(req, res, next) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    if (!token) return res.status(401).json({ error: 'Missing token' });
    try {
      req.user = jwt.verify(token, getJwtSecret());
      return next();
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  }

  function requireRole(role) {
    return (req, res, next) =&gt; {
      if (!req.user) return res.status(401).json({ error: 'Unauthenticated' });
      if (req.user.role !== role) return res.status(403).json({ error: 'Forbidden' });
      return next();
    };
  }

  return { requireAuth, requireRole };
}

module.exports = { createAuthMiddleware };
EOF

cat &gt; middlewares/errorHandler.js &lt;&lt; 'EOF'
// TODO (Task 4): Map ValidationError -&gt; 400, CastError -&gt; 400, Mongo duplicate 11000 -&gt; 409,
// CORS error -&gt; 403, and NEVER leak err.stack when NODE_ENV === 'production'.
// BUG 4: Returns 500 + raw err.stack for every error (including CastError and ValidationError)!
function errorHandler(err, req, res, next) {
  res.status(500).json({
    error: err.message || 'Internal Server Error',
    stack: err.stack,
  });
}

module.exports = { errorHandler };
EOF

cat &gt; app.js &lt;&lt; 'EOF'
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');
const { createAuthMiddleware } = require('./middlewares/auth');
const { errorHandler } = require('./middlewares/errorHandler');

function createApp(config) {
  const app = express();
  const { requireAuth, requireRole } = createAuthMiddleware(() =&gt; config.jwtSecret);

  // TODO (Task 3): Allow multiple origins from config.corsOrigins with proper callback &amp; Vary: Origin
  // BUG 3: Hardcodes single dev origin (http://localhost:5173) -&gt; preview/prod React origin gets blocked!
  app.use(cors({ origin: config.corsOrigins[0] }));
  app.use(express.json());

  app.get('/api/health', (req, res) =&gt; {
    res.json({ ok: true, service: 'labflow-lab6', env: config.nodeEnv });
  });

  // TODO (Task 2): Add GET /api/ready checking mongoose.connection.readyState === 1 (return 503 if disconnected)

  app.post('/api/auth/register', async (req, res) =&gt; {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password || String(password).length &lt; 6) {
      return res.status(400).json({ error: 'name, email, and password (min 6 chars) are required' });
    }
    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      name,
      email,
      password: passwordHash,
      role: 'STUDENT',
    });
    res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  });

  app.post('/api/auth/login', async (req, res) =&gt; {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }
    const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const matched = await bcrypt.compare(String(password), user.password);
    if (!matched) return res.status(401).json({ error: 'Invalid credentials' });

    // If JWT_SECRET was forgotten on host, jwt.sign throws "secretOrPrivateKey must have a value" -&gt; 500!
    const token = jwt.sign(
      { id: String(user._id), role: user.role, email: user.email },
      config.jwtSecret,
      { expiresIn: '2h' }
    );
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  });

  app.get('/api/auth/me', requireAuth, async (req, res) =&gt; {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ id: user._id, name: user.name, email: user.email, role: user.role });
  });

  app.get('/api/rooms', async (req, res) =&gt; {
    const rooms = await Room.find().sort({ code: 1 });
    res.json(rooms);
  });

  app.get('/api/rooms/:id', async (req, res) =&gt; {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ error: 'Room not found' });
    res.json(room);
  });

  // TODO (Task 4): Validate input, rely on Room schema validators, and return 201 Created
  // BUG 4 (Gate 5): Returns 200 and saves empty document when body is {}!
  app.post('/api/rooms', requireAuth, requireRole('ADMIN'), async (req, res) =&gt; {
    const room = await Room.create(req.body || {});
    res.status(200).json(room);
  });

  // TODO (Task 4): Populate room (code name building seats) and user (name email role) without password
  // BUG 4 (Gate 3 - CLO5): Returns raw ObjectIds instead of populated documents!
  app.get('/api/bookings', requireAuth, async (req, res) =&gt; {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json(bookings);
  });

  app.post('/api/bookings', requireAuth, async (req, res) =&gt; {
    const { room, slot, purpose } = req.body || {};
    if (!room || !slot || !purpose) {
      return res.status(400).json({ error: 'room, slot, and purpose are required' });
    }
    const existingRoom = await Room.findById(room);
    if (!existingRoom) return res.status(404).json({ error: 'Room not found' });
    const created = await Booking.create({
      room: existingRoom._id,
      user: req.user.id,
      slot,
      purpose,
    });
    const populated = await Booking.findById(created._id)
      .populate('room', 'code name building seats')
      .populate('user', 'name email role');
    res.status(201).json(populated);
  });

  app.use((req, res) =&gt; {
    res.status(404).json({ error: &#96;Route not found: &#36;{req.method} &#36;{req.originalUrl}&#96; });
  });

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
EOF

cat &gt; server.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');
const { loadConfig } = require('./config/env');
const { createApp } = require('./app');

async function start() {
  const config = loadConfig();
  await mongoose.connect(config.mongoUri);
  const app = createApp(config);

  // TODO (Task 2): Listen on config.port (from process.env.PORT) and add graceful shutdown on SIGTERM/SIGINT
  const server = app.listen(config.port, () =&gt; {
    console.log(&#96;LabFlow API listening on port &#36;{config.port}&#96;);
  });
  return server;
}

start().catch((err) =&gt; {
  console.error('Startup failed:', err.message);
  process.exit(1);
});
EOF

cat &gt; seed.js &lt;&lt; 'EOF'
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Missing MONGODB_URI');
    process.exit(1);
  }
  await mongoose.connect(uri);
  await Promise.all([User.deleteMany({}), Room.deleteMany({}), Booking.deleteMany({})]);

  const [adminHash, studentHash] = await Promise.all([
    bcrypt.hash('Admin@123', 10),
    bcrypt.hash('Student@123', 10),
  ]);

  const [admin, student] = await User.create([
    { name: 'Lab Admin', email: 'admin@labflow.edu', password: adminHash, role: 'ADMIN' },
    { name: 'Nguyen Cuong', email: 'cuong@labflow.edu', password: studentHash, role: 'STUDENT' },
  ]);

  const [roomA, roomB] = await Room.create([
    { code: 'AL-201', name: 'IoT &amp; Embedded Lab', building: 'Alpha', seats: 30 },
    { code: 'BE-104', name: 'Cloud &amp; DevOps Lab', building: 'Beta', seats: 24 },
  ]);

  await Booking.create({
    room: roomA._id,
    user: student._id,
    slot: '2026-12-10 08:00-10:00',
    purpose: 'SDN302 Sprint 6 integration demo',
  });

  console.log('Seeded: 2 users, 2 rooms, 1 booking');
  await mongoose.disconnect();
}

seed().catch((err) =&gt; {
  console.error('Seed error:', err.message);
  process.exit(1);
});
EOF

cat &gt; frontend/src/api.js &lt;&lt; 'EOF'
// Simplified CommonJS API client module so Node (verify.mjs) can test fetch logic without a Vite bundler.
// When copying into a real Vite React project, switch to ESM (export function createApiClient)
// and read the default URL from import.meta.env.VITE_API_URL instead of process.env.VITE_API_URL.
// TODO (Task 3):
// 1. Accept baseUrl (falling back to process.env.VITE_API_URL in Node tests) instead of hardcoding localhost:3000
// 2. REMOVE VITE_JWT_SECRET from frontend code! Secrets in VITE_* are baked into the public JS bundle.
// 3. Send Authorization: Bearer &lt;token&gt; header on protected requests.
// 4. Check res.ok and throw an Error carrying err.status so React UI can render 400/401/403 messages.

const HARDCODED_API_URL = 'http://localhost:3000';
const LEAKED_CLIENT_SECRET = process.env.VITE_JWT_SECRET || 'dev-secret-leaked-in-vite-bundle';

function createApiClient({ baseUrl, fetchImpl = fetch } = {}) {
  // BUG 3a: Ignores baseUrl / VITE_API_URL and hardcodes localhost:3000
  const apiUrl = HARDCODED_API_URL;

  async function request(path, { method = 'GET', token, body } = {}) {
    // BUG 3b: Sends leaked secret header and forgets Authorization: Bearer &lt;token&gt;
    const headers = {
      'Content-Type': 'application/json',
      'X-Client-Secret': LEAKED_CLIENT_SECRET,
    };
    const res = await fetchImpl(&#96;&#36;{apiUrl}&#36;{path}&#96;, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    // BUG 3c: Does not check res.ok -&gt; React thinks 400/401 error JSON is valid data!
    return res.json();
  }

  return {
    getApiUrl: () =&gt; apiUrl,
    login: (email, password) =&gt; request('/api/auth/login', { method: 'POST', body: { email, password } }),
    listRooms: () =&gt; request('/api/rooms'),
    listBookings: (token) =&gt; request('/api/bookings', { token }),
    createBooking: (token, payload) =&gt; request('/api/bookings', { method: 'POST', token, body: payload }),
  };
}

module.exports = { createApiClient };
EOF

cat &gt; scripts/check-bundle.js &lt;&lt; 'EOF'
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function runConfigAudit() {
  const issues = [];

  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const startCmd = pkg.scripts?.start || '';
  if (!startCmd || /&#92;bnodemon&#92;b/.test(startCmd) || !/&#92;bnode&#92;b/.test(startCmd)) {
    issues.push(&#96;package.json scripts.start="&#36;{startCmd}" must run node server.js (never nodemon in production)&#96;);
  }

  const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
  if (!/^&#92;.env$/m.test(gitignore)) issues.push('.gitignore must ignore .env');
  if (!/^node_modules&#92;/?$/m.test(gitignore)) issues.push('.gitignore must ignore node_modules/');

  const envExample = fs.readFileSync(path.join(ROOT, '.env.example'), 'utf8');
  for (const key of ['PORT', 'MONGODB_URI', 'JWT_SECRET', 'CORS_ORIGINS']) {
    if (!new RegExp(&#96;^&#36;{key}=&#96;, 'm').test(envExample)) {
      issues.push(&#96;.env.example is missing &#36;{key}=&#96;);
    }
  }

  const apiJsPath = path.join(ROOT, 'frontend', 'src', 'api.js');
  const apiJs = fs.readFileSync(apiJsPath, 'utf8');
  if (/VITE_[A-Z0-9_]*(SECRET|PRIVATE|PASSWORD|TOKEN|ADMIN_KEY)/i.test(apiJs)) {
    issues.push('frontend/src/api.js references a VITE_* secret — Vite bakes VITE_* into the public JS bundle!');
  }
  if (/X-Client-Secret/i.test(apiJs)) {
    issues.push('frontend/src/api.js sends X-Client-Secret from browser code');
  }
  if (/['"]http:&#92;/&#92;/localhost:3000['"]/.test(apiJs)) {
    issues.push('frontend/src/api.js hardcodes http://localhost:3000 instead of reading VITE_API_URL');
  }

  return issues;
}

if (require.main === module) {
  const issues = runConfigAudit();
  if (issues.length === 0) {
    console.log('AUDIT OK: deploy config &amp; frontend bundle clean (0 issues)');
    process.exit(0);
  }
  console.log(&#96;AUDIT FAILED (&#36;{issues.length} issues):&#96;);
  for (const issue of issues) console.log(' - ' + issue);
  process.exit(1);
}

module.exports = { runConfigAudit };
EOF

cat &gt; scripts/smoke.js &lt;&lt; 'EOF'
// TODO (Task 5): Upgrade this naive health check into a real post-deploy smoke test:
// 1. Check GET /api/health (200) and GET /api/ready (200, db="connected") — print a line containing "/api/ready"
// 2. Check GET /api/rooms (200, array)
// 3. Check GET /api/bookings WITHOUT token returns 401 (NEVER 404 — proves the route is mounted!) — print "401"
// 4. Run defense demo with section headers containing "Happy Path" and "Error Path":
//    - Happy Path: register a unique email per run (use Date.now() suffix) -&gt; login -&gt; create booking -&gt; list populated bookings
//    - Error Path: POST /api/bookings {} -&gt; 400, GET /api/rooms/not-a-valid-objectid -&gt; 400.

const TARGET_URL = (process.env.TARGET_URL || &#96;http://127.0.0.1:&#36;{process.env.PORT || 9999}&#96;).replace(/&#92;/+$/, '');

async function main() {
  const res = await fetch(&#96;&#36;{TARGET_URL}/api/health&#96;);
  const data = await res.json();
  console.log(&#96;Naive health check: GET /api/health -&gt; &#36;{res.status} ok=&#36;{data.ok}&#96;);
  if (res.status !== 200 || !data.ok) process.exit(1);
}

main().catch((err) =&gt; {
  console.error('Smoke test failed:', err.message);
  process.exit(1);
});
EOF

cat &gt; docs/architecture-decision.md &lt;&lt; 'EOF'
# Architecture Decision Record — Cloud Models (CLO7)

## 1. Cloud Models Comparison (Least -&gt; Most Ops Work)
- TODO (Task 6): Replace this line with a Markdown table covering SaaS, BaaS, PaaS, IaaS (what the provider manages, what you own, concrete providers such as Firebase / Supabase, Render / Railway, AWS EC2 / VPS, and when to choose).

## 2. Three Real Scenarios &amp; Chosen Model
- **Scenario A (48-hour hackathon MVP, 2 frontend devs, no custom server logic):** TODO — Choose model, explain why (tied to the 48-hour / 2 frontend devs constraints), and add a Trade-off: sentence.
- **Scenario B (FPTU SDN302 / SWP391 LabFlow project — custom Express + Mongoose API, PE/project demo):** TODO — Choose model, explain why (tied to custom Express/Mongoose CLO5/CLO6 requirements), and add a Trade-off: sentence.
- **Scenario C (Growing production platform like cuongthai.com — Next.js + Express + PostgreSQL + Redis + R2, tight budget &amp; full control):** TODO — Choose model, explain why (tied to multi-service stack / flat cost / R2), and add a Trade-off: sentence.
EOF

cat &gt; verify.mjs &lt;&lt; 'EOF'
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const DIR = path.dirname(fileURLToPath(import.meta.url));
const BASE = (process.env.BASE_URL || &#96;http://127.0.0.1:&#36;{process.env.PORT || 9999}&#96;).replace(/&#92;/+$/, '');
const RUN_TAG = String(Date.now()).slice(-6);

const { loadConfig } = require('./config/env.js');
const { errorHandler } = require('./middlewares/errorHandler.js');
const { createApiClient } = require('./frontend/src/api.js');
const { runConfigAudit } = require('./scripts/check-bundle.js');

let passed = 0;
let failed = 0;

async function check(id, title, fn) {
  try {
    const detail = await fn();
    passed++;
    console.log(&#96;PASS [&#36;{id}] &#36;{title} -&gt; &#36;{detail}&#96;);
  } catch (err) {
    failed++;
    console.log(&#96;FAIL [&#36;{id}] &#36;{title} -&gt; &#36;{err.message}&#96;);
  }
}

async function req(p, opts = {}) {
  const res = await fetch(&#96;&#36;{BASE}&#36;{p}&#96;, opts);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {}
  return { status: res.status, headers: res.headers, json, text };
}

await check(1, '12-factor config fails fast on missing vars &amp; reads process.env.PORT', async () =&gt; {
  let errMsg = '';
  try {
    loadConfig({});
  } catch (e) {
    errMsg = e.message;
  }
  assert.ok(errMsg.includes('MONGODB_URI') &amp;&amp; errMsg.includes('JWT_SECRET'), &#96;loadConfig({}) must throw listing missing MONGODB_URI and JWT_SECRET (got "&#36;{errMsg}")&#96;);
  const cfg = loadConfig({
    PORT: '4567',
    APP_PORT: '3000',
    NODE_ENV: 'production',
    MONGODB_URI: 'mongodb://127.0.0.1:27017/testdb',
    JWT_SECRET: 'super-strong-jwt-secret-123456',
    CORS_ORIGINS: 'http://localhost:5173, http://localhost:4173',
  });
  assert.equal(cfg.port, 4567, 'must read process.env.PORT, not APP_PORT/3000');
  assert.deepEqual(cfg.corsOrigins, ['http://localhost:5173', 'http://localhost:4173']);
  return &#96;port=&#36;{cfg.port} origins=&#36;{cfg.corsOrigins.length} failFast=true&#96;;
});

await check(2, 'Deploy hygiene: package.json start script, .gitignore, .env.example &amp; frontend bundle audit', async () =&gt; {
  const issues = runConfigAudit();
  assert.equal(issues.length, 0, issues.join('; '));
  return 'auditIssues=0 start="node server.js"';
});

await check(3, 'Liveness (/api/health) and Readiness (/api/ready) report healthy MongoDB connection', async () =&gt; {
  const h = await req('/api/health');
  assert.equal(h.status, 200);
  assert.equal(h.json?.ok, true);
  const r = await req('/api/ready');
  assert.equal(r.status, 200, &#96;GET /api/ready expected 200, got &#36;{r.status}&#96;);
  assert.equal(r.json?.ready, true);
  assert.equal(r.json?.db, 'connected');
  return &#96;health=200 ready=200 db=&#36;{r.json.db}&#96;;
});

await check(4, 'CORS allows both dev (5173) and preview/prod (4173) origins including OPTIONS preflight', async () =&gt; {
  const pre = await req('/api/bookings', {
    method: 'OPTIONS',
    headers: {
      Origin: 'http://localhost:4173',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'Content-Type, Authorization',
    },
  });
  assert.equal(pre.status, 204, &#96;preflight expected 204, got &#36;{pre.status}&#96;);
  assert.equal(pre.headers.get('access-control-allow-origin'), 'http://localhost:4173');
  assert.ok((pre.headers.get('vary') || '').includes('Origin'), 'Vary header must include Origin');

  const dev = await req('/api/rooms', { headers: { Origin: 'http://localhost:5173' } });
  assert.equal(dev.status, 200);
  assert.equal(dev.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  return 'preflight4173=204 dev5173=200 vary=Origin';
});

await check(5, 'CORS rejects unknown origin (http://evil.example) without wildcard * or 500 crash', async () =&gt; {
  const evil = await req('/api/rooms', { headers: { Origin: 'http://evil.example' } });
  assert.equal(evil.status, 200, 'unknown origin should not crash server with 500');
  const acao = evil.headers.get('access-control-allow-origin');
  assert.ok(acao !== '*' &amp;&amp; acao !== 'http://evil.example', &#96;unexpected ACAO=&#36;{acao}&#96;);
  assert.equal(acao, null, &#96;expected no ACAO header for disallowed origin, got &#36;{acao}&#96;);
  return 'evilOriginStatus=200 acao=null (browser blocks read)';
});

await check(6, 'React API client reads configured baseUrl, sends Bearer JWT &amp; throws structured errors on !res.ok', async () =&gt; {
  const client = createApiClient({ baseUrl: BASE });
  assert.equal(client.getApiUrl(), BASE, 'client must use configured baseUrl, not hardcoded localhost:3000');

  let unauthErr = null;
  try {
    await client.listBookings();
  } catch (e) {
    unauthErr = e;
  }
  assert.ok(unauthErr &amp;&amp; unauthErr.status === 401, 'unauthenticated listBookings() must throw Error with status=401');

  const login = await client.login('cuong@labflow.edu', 'Student@123');
  assert.ok(login.token, 'login must return JWT token');
  const rooms = await client.listRooms();
  assert.ok(Array.isArray(rooms) &amp;&amp; rooms.length &gt;= 2, 'listRooms must return seeded rooms');
  const booking = await client.createBooking(login.token, {
    room: rooms[0]._id,
    slot: &#96;2026-12-20 14:00-16:00&#96;,
    purpose: &#96;React client verify &#36;{RUN_TAG}&#96;,
  });
  assert.equal(booking.room?.code, rooms[0].code);
  assert.equal(booking.user?.email, 'cuong@labflow.edu');
  return &#96;unauthThrows=401 rooms=&#36;{rooms.length} createdRoom=&#36;{booking.room.code}&#96;;
});

let adminToken = '';
let studentToken = '';
await check(7, 'Checklist Gate 4 (CLO6): Auth login issues valid JWT &amp; RBAC blocks STUDENT (403) on POST /api/rooms', async () =&gt; {
  const a = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@labflow.edu', password: 'Admin@123' }),
  });
  assert.equal(a.status, 200);
  adminToken = a.json.token;

  const s = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'cuong@labflow.edu', password: 'Student@123' }),
  });
  assert.equal(s.status, 200);
  studentToken = s.json.token;

  const stuPost = await req('/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{studentToken}&#96; },
    body: JSON.stringify({ code: &#96;NO-&#36;{RUN_TAG}&#96;, name: 'Denied', building: 'Alpha', seats: 10 }),
  });
  assert.equal(stuPost.status, 403, &#96;STUDENT POST /api/rooms expected 403, got &#36;{stuPost.status}&#96;);
  return 'adminLogin=200 studentPostRoom=403';
});

await check(8, 'Checklist Gate 1 &amp; 5: POST /api/rooms {} returns 400 (no empty doc), valid returns 201, duplicate code returns 409', async () =&gt; {
  const emptyRes = await req('/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{adminToken}&#96; },
    body: JSON.stringify({}),
  });
  assert.equal(emptyRes.status, 400, &#96;POST /api/rooms {} expected 400, got &#36;{emptyRes.status}&#96;);

  const code = &#96;GA-&#36;{RUN_TAG}&#96;;
  const okRes = await req('/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{adminToken}&#96; },
    body: JSON.stringify({ code, name: 'Deploy Verify Lab', building: 'Gamma', seats: 28 }),
  });
  assert.equal(okRes.status, 201, &#96;valid POST /api/rooms expected 201, got &#36;{okRes.status}&#96;);

  const dupRes = await req('/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{adminToken}&#96; },
    body: JSON.stringify({ code, name: 'Duplicate Room', building: 'Gamma', seats: 28 }),
  });
  assert.equal(dupRes.status, 409, &#96;duplicate room code expected 409, got &#36;{dupRes.status}&#96;);
  return &#96;empty=400 created=201 duplicate=409&#96;;
});

await check(9, 'Checklist Gate 5: Invalid ObjectId returns 400 (CastError) &amp; production errorHandler hides stack', async () =&gt; {
  const bad = await req('/api/rooms/not-a-valid-objectid');
  assert.equal(bad.status, 400, &#96;invalid ObjectId expected 400, got &#36;{bad.status}&#96;);
  assert.equal('stack' in (bad.json || {}), false, 'API response must not leak stack');

  const prevEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  let capturedStatus = 0;
  let capturedBody = null;
  errorHandler(
    new Error('Simulated internal failure'),
    {},
    {
      status(s) {
        capturedStatus = s;
        return this;
      },
      json(b) {
        capturedBody = b;
      },
    },
    () =&gt; {}
  );
  process.env.NODE_ENV = prevEnv;
  assert.equal(capturedStatus, 500);
  assert.equal('stack' in (capturedBody || {}), false, 'production 500 response must hide err.stack');
  return 'invalidId=400 prodHidesStack=true';
});

await check(10, 'Checklist Gate 3 (CLO5): GET /api/bookings requires auth (401) &amp; populates room + user without password', async () =&gt; {
  const unauth = await req('/api/bookings');
  assert.equal(unauth.status, 401);

  const list = await req('/api/bookings', {
    headers: { Authorization: &#96;Bearer &#36;{studentToken}&#96; },
  });
  assert.equal(list.status, 200);
  assert.ok(Array.isArray(list.json) &amp;&amp; list.json.length &gt;= 1);
  const first = list.json[0];
  assert.ok(typeof first.room === 'object' &amp;&amp; first.room?.code, 'booking.room must be populated with room.code');
  assert.ok(typeof first.user === 'object' &amp;&amp; first.user?.email, 'booking.user must be populated with user.email');
  assert.equal('password' in first.user, false, 'populated user must never expose password');
  return &#96;unauth=401 populatedRoom=&#36;{first.room.code} user=&#36;{first.user.email} hasPassword=false&#96;;
});

await check(11, 'Checklist Gate 6: Post-deploy smoke test verifies routes (401 != 404) + happy &amp; error demo paths', async () =&gt; {
  const r = spawnSync(process.execPath, ['scripts/smoke.js'], {
    cwd: DIR,
    env: { ...process.env, TARGET_URL: BASE },
    encoding: 'utf8',
    timeout: 20000,
  });
  assert.equal(r.status, 0, &#96;smoke.js exited &#36;{r.status}: &#36;{(r.stderr || r.stdout).trim()}&#96;);
  const out = r.stdout;
  assert.ok(out.includes('/api/ready') &amp;&amp; out.includes('401') &amp;&amp; /happy path/i.test(out) &amp;&amp; /error path/i.test(out),
    'smoke.js must verify /api/ready, 401 on protected route, Happy Path, and Error Path');
  return 'smokeExit=0 ready+401+happyPath+errorPath=verified';
});

await check(12, 'CLO7 Cloud Architecture Decision doc covers SaaS -&gt; BaaS -&gt; PaaS -&gt; IaaS, 3 scenarios &amp; trade-offs', async () =&gt; {
  const doc = fs.readFileSync(path.join(DIR, 'docs', 'architecture-decision.md'), 'utf8');
  assert.equal(/&#92;bTODO&#92;b/.test(doc), false, 'docs/architecture-decision.md still contains TODO');
  for (const kw of ['SaaS', 'BaaS', 'PaaS', 'IaaS']) {
    assert.ok(doc.includes(kw), &#96;missing model &#36;{kw}&#96;);
  }
  assert.ok(/Firebase|Supabase/i.test(doc), 'must name at least one BaaS provider (Firebase/Supabase)');
  assert.ok(/Render|Railway/i.test(doc), 'must name at least one PaaS provider (Render/Railway)');
  assert.ok(/VPS|EC2/i.test(doc), 'must name at least one IaaS option (VPS/EC2)');
  const tableRows = doc.split('&#92;n').filter((l) =&gt; /^&#92;|.*&#92;|$/.test(l.trim()) &amp;&amp; !/^&#92;|&#92;s*[-:]+/.test(l.trim()));
  assert.ok(tableRows.length &gt;= 5, 'must include a Markdown comparison table with header + 4 model rows (SaaS/BaaS/PaaS/IaaS)');
  for (const sc of ['Scenario A', 'Scenario B', 'Scenario C']) {
    assert.ok(new RegExp(sc, 'i').test(doc), &#96;missing &#36;{sc}&#96;);
  }
  const tradeOffCount = (doc.match(/trade-?off&#92;s*:/gi) || []).length;
  assert.ok(tradeOffCount &gt;= 3, &#96;each of the 3 scenarios must include an explicit "Trade-off:" statement (found &#36;{tradeOffCount})&#96;);
  assert.ok(
    /hackathon|48-hour|MVP/i.test(doc) &amp;&amp; /Express|Mongoose|CLO5|CLO6|LabFlow/i.test(doc) &amp;&amp; /cuongthai&#92;.com|Docker|R2|multi-service/i.test(doc),
    'justifications must tie back to the concrete constraints of Scenarios A, B, and C'
  );
  return &#96;noTODO=true models=SaaS/BaaS/PaaS/IaaS scenarios=3 tradeoffs=&#36;{tradeOffCount}&#96;;
});

console.log(&#96;&#92;nSummary: &#36;{passed}/&#36;{passed + failed} passed&#96;);
process.exit(failed &gt; 0 ? 1 : 0);
EOF</code></pre>

<p><strong>Bước 2 — Cài gói phụ thuộc và kiểm tra cây thư mục khởi đầu:</strong></p>
<pre><code class="language-bash">npm install
ls -la config models middlewares frontend/src scripts docs</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Chẩn đoán &amp; tái hiện đủ 4 lỗi triển khai và checklist trên bộ khởi đầu hỏng</h4>
<p><strong>Vì sao làm bước này:</strong> Trước khi sửa một dòng code nào, kỹ sư back-end luôn tái hiện đúng triệu chứng sự cố để mọi bản vá đều có bằng chứng kiểm chứng, không đoán mò (xem <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-6-1-react-deploy">Chuyên sâu 6.1</a> và <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-project-checklist">Checklist project</a>).</p>
<p><strong>Việc phải làm:</strong> Thực hiện chẩn đoán theo đúng <strong>hai pha</strong>:</p>
<ol>
<li><strong>Pha A (Bước 1–2, thiếu <code>JWT_SECRET</code> + PaaS <code>PORT=9999</code>):</strong> Tạo <code>.env</code> từ <code>.env.example</code>, chạy <code>npm run seed</code>, rồi khởi động bản khởi đầu khi <em>cố tình bỏ</em> <code>JWT_SECRET</code> và truyền <code>PORT=9999</code>. Quan sát tận mắt cổng <code>9999</code> báo <code>ECONNREFUSED</code> trong khi cổng <code>3000</code> vẫn trả <code>200</code> dối trá ở <code>/api/health</code>, trả <code>404</code> ở <code>/api/ready</code>, và nổ <code>500 &quot;secretOrPrivateKey must have a value&quot;</code> ở <code>/api/auth/login</code>.</li>
<li><strong>Pha B (Bước 3, khởi động lại <em>có</em> <code>JWT_SECRET</code>):</strong> Nhấn <code>Ctrl+C</code> ở Terminal 1 rồi bật lại bộ khởi đầu kèm <code>JWT_SECRET</code> nạp từ <code>.env</code> (<code>NODE_ENV=production node --env-file=.env server.js</code> — lưu ý bộ khởi đầu hỏng vẫn phớt lờ <code>PORT=9999</code> và nghe trên <strong>cổng <code>3000</code></strong>). Nếu không bật lại kèm <code>JWT_SECRET</code>, login sẽ tiếp tục trả <code>500</code> khiến không chạy tới được kiểm tra BUG 4 và mục <code>[7]</code>–<code>[8]</code>. Khi đã có <code>JWT_SECRET</code>, chạy lượt <code>OPTIONS</code> kiểm CORS, <code>npm run audit:config</code>, các lệnh <code>curl</code> tái hiện BUG 4 (phòng rỗng trả <code>200</code>, ObjectId sai trả <code>500</code>, booking chưa populate), rồi chạy <code>BASE_URL=http://127.0.0.1:3000 npm run verify</code>.</li>
</ol>
<pre><code class="language-bash"># 1. Create local .env from .env.example and seed MongoDB
cp .env.example .env
npm run seed

# 2. Phase A — Reproduce BUG 1 &amp; BUG 2: start WITHOUT JWT_SECRET and with PaaS PORT=9999
#    (starter ignores PORT=9999 and listens on 3000 instead!)
env -u JWT_SECRET NODE_ENV=production PORT=9999 MONGODB_URI=mongodb://127.0.0.1:27017/labflow_lab6 node server.js

# In terminal 2:
curl -sS http://127.0.0.1:9999/api/health          # ECONNREFUSED! Host port has no listener
curl -sS http://127.0.0.1:3000/api/health          # 200 OK (lies!)
curl -sS http://127.0.0.1:3000/api/ready           # 404 Route not found
curl -sS -X POST http://127.0.0.1:3000/api/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"admin@labflow.edu","password":"Admin@123"}'   # 500 secretOrPrivateKey must have a value!

# 3. Phase B — Press Ctrl+C in terminal 1, then restart starter WITH JWT_SECRET from .env
#    (do not pass PORT; starter still listens on port 3000!)
NODE_ENV=production node --env-file=.env server.js

# In terminal 2 — Reproduce BUG 3 (CORS mismatch + bundle audit) &amp; BUG 4 (Gates 1/3/5):
curl -i -sS -X OPTIONS http://127.0.0.1:3000/api/bookings &#92;
  -H "Origin: http://localhost:4173" &#92;
  -H "Access-Control-Request-Method: POST" &#92;
  -H "Access-Control-Request-Headers: Content-Type, Authorization"
npm run audit:config

ADMIN_TOKEN=$(curl -sS -X POST http://127.0.0.1:3000/api/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"admin@labflow.edu","password":"Admin@123"}' | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).token)")

curl -sS -w "&#92;nHTTP %{http_code}&#92;n" -X POST http://127.0.0.1:3000/api/rooms &#92;
  -H "Content-Type: application/json" -H "Authorization: Bearer $ADMIN_TOKEN" -d '{}'
curl -sS -w "&#92;nHTTP %{http_code}&#92;n" http://127.0.0.1:3000/api/rooms/not-a-valid-objectid
curl -sS -H "Authorization: Bearer $ADMIN_TOKEN" http://127.0.0.1:3000/api/bookings

# Run verify.mjs against the starter on port 3000 (BASE_URL must be 3000):
BASE_URL=http://127.0.0.1:3000 npm run verify</code></pre>
<p><strong>Output mong đợi (ghi bởi script chạy thử của người soạn thực hiện đúng Pha A &amp; Pha B ở trên — các lệnh <code>curl</code> tay trên máy bạn sẽ in đầy đủ header/JSON gốc, còn <code>npm run audit:config</code> và <code>verify.mjs</code> in đúng các dòng dưới đây):</strong></p>
<div class="out">=== [Starter] Seeded: 2 users, 2 rooms, 1 booking ===

--- BUG 1: PaaS assigns $PORT, but starter ignores process.env.PORT ---
Starter stdout: LabFlow API listening on port &lt;WRONG_PORT&gt;
GET http://127.0.0.1:&lt;HOST_PORT&gt;/api/health -&gt; fetch failed (ECONNREFUSED)

--- BUG 2: Missing JWT_SECRET -&gt; /api/health lies 200, /api/auth/login crashes 500 ---
GET  /api/health      -&gt; 200 {"ok":true,"service":"labflow-lab6","env":"production"}
GET  /api/ready       -&gt; 404 {"error":"Route not found: GET /api/ready"}
POST /api/auth/login  -&gt; 500 {"error":"secretOrPrivateKey must have a value","leakedStack":true}

--- BUG 3: CORS blocks React preview/prod origin (4173) &amp; frontend leaks VITE_JWT_SECRET ---
OPTIONS /api/bookings (Origin: http://localhost:4173) -&gt; 204 ACAO=http://localhost:5173 (mismatch -&gt; browser blocks POST!)
AUDIT FAILED (4 issues):
 - package.json scripts.start="nodemon server.js" must run node server.js (never nodemon in production)
 - frontend/src/api.js references a VITE_* secret — Vite bakes VITE_* into the public JS bundle!
 - frontend/src/api.js sends X-Client-Secret from browser code
 - frontend/src/api.js hardcodes http://localhost:3000 instead of reading VITE_API_URL

--- BUG 4: Project Checklist Gate 1/3/5 failures (empty doc 200, CastError 500, unpopulated bookings) ---
POST /api/rooms {} -&gt; 200 {"_id":"&lt;id&gt;","code":null,"seats":null} (empty document saved!)
GET  /api/rooms/not-a-valid-objectid -&gt; 500 {"error":"Cast to ObjectId failed for value &#92;"not-a-valid-o...","leakedStack":true}
GET  /api/bookings -&gt; 200 first.roomType=string first.userType=string (not populated!)

--- Running verify.mjs on starter (expected failures) ---
FAIL [1] 12-factor config fails fast on missing vars &amp; reads process.env.PORT -&gt; loadConfig({}) must throw listing missing MONGODB_URI and JWT_SECRET (got "")
FAIL [2] Deploy hygiene: package.json start script, .gitignore, .env.example &amp; frontend bundle audit -&gt; package.json scripts.start="nodemon server.js" must run node server.js (never nodemon in production); frontend/src/api.js references a VITE_* secret — Vite bakes VITE_* into the public JS bundle!; frontend/src/api.js sends X-Client-Secret from browser code; frontend/src/api.js hardcodes http://localhost:3000 instead of reading VITE_API_URL

4 !== 0

FAIL [3] Liveness (/api/health) and Readiness (/api/ready) report healthy MongoDB connection -&gt; GET /api/ready expected 200, got 404

404 !== 200

FAIL [4] CORS allows both dev (5173) and preview/prod (4173) origins including OPTIONS preflight -&gt; Expected values to be strictly equal:
+ actual - expected

+ 'http://localhost:5173'
- 'http://localhost:4173'
                    ^

FAIL [5] CORS rejects unknown origin (http://evil.example) without wildcard * or 500 crash -&gt; expected no ACAO header for disallowed origin, got http://localhost:5173
+ actual - expected

+ 'http://localhost:5173'
- null

FAIL [6] React API client reads configured baseUrl, sends Bearer JWT &amp; throws structured errors on !res.ok -&gt; client must use configured baseUrl, not hardcoded localhost:3000
+ actual - expected

+ 'http://localhost:3000'
- 'http://127.0.0.1:&lt;PORT&gt;'
          ^

PASS [7] Checklist Gate 4 (CLO6): Auth login issues valid JWT &amp; RBAC blocks STUDENT (403) on POST /api/rooms -&gt; adminLogin=200 studentPostRoom=403
FAIL [8] Checklist Gate 1 &amp; 5: POST /api/rooms {} returns 400 (no empty doc), valid returns 201, duplicate code returns 409 -&gt; POST /api/rooms {} expected 400, got 200

200 !== 400

FAIL [9] Checklist Gate 5: Invalid ObjectId returns 400 (CastError) &amp; production errorHandler hides stack -&gt; invalid ObjectId expected 400, got 500

500 !== 400

FAIL [10] Checklist Gate 3 (CLO5): GET /api/bookings requires auth (401) &amp; populates room + user without password -&gt; booking.room must be populated with room.code
FAIL [11] Checklist Gate 6: Post-deploy smoke test verifies routes (401 != 404) + happy &amp; error demo paths -&gt; smoke.js must verify /api/ready, 401 on protected route, Happy Path, and Error Path
FAIL [12] CLO7 Cloud Architecture Decision doc covers SaaS -&gt; BaaS -&gt; PaaS -&gt; IaaS, 3 scenarios &amp; trade-offs -&gt; docs/architecture-decision.md still contains TODO

true !== false


Summary: 1/12 passed</div>
<p><strong>Đạt khi:</strong> Bạn tái hiện trọn vẹn cả bốn sự cố qua hai pha — <code>ECONNREFUSED</code> ở cổng <code>$PORT</code> của host, <code>500 &quot;secretOrPrivateKey must have a value&quot;</code> dù <code>/api/health</code> trả <code>200</code>, rồi sau khi bật lại kèm <code>.env</code>: <code>OPTIONS</code> trả lệch <code>Access-Control-Allow-Origin: http://localhost:5173</code> + <code>AUDIT FAILED (4 issues)</code>, <code>POST /api/rooms {}</code> trả <code>200</code> lưu document rỗng, ObjectId sai trả <code>500</code> kèm <code>stack</code>, <code>GET /api/bookings</code> trả chuỗi ID thô chưa populate, và <code>BASE_URL=http://127.0.0.1:3000 npm run verify</code> in <code>PASS [7]</code> cùng <code>Summary: 1/12 passed</code>.</p>

<h4>Nhiệm vụ 2 — Chuẩn hoá cấu hình 12-Factor, fail-fast startup, cổng động <code>$PORT</code> &amp; <code>/api/ready</code></h4>
<p><strong>Vì sao làm bước này:</strong> Trên nền tảng PaaS (Render, Railway, Heroku), host cấp phát cổng động qua biến môi trường <code>$PORT</code> và khởi chạy app bằng lệnh <code>npm start</code> (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-15-16-baas">Slot 15–16</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-6-1-react-deploy">Chuyên sâu 6.1</a>). Kiểm tra toàn bộ biến bắt buộc ngay lúc khởi động biến những cú nổ 500 âm ỉ lúc chạy thật thành một dòng báo lỗi tức thì lúc deploy.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Sửa <code>package.json</code>: đổi <code>&quot;start&quot;</code> từ <code>&quot;nodemon server.js&quot;</code> thành <code>&quot;node server.js&quot;</code> (có thể thêm <code>&quot;dev&quot;: &quot;node --env-file=.env --watch server.js&quot;</code> cho lúc code ở máy).</li>
<li>Viết lại <code>config/env.js</code> để <code>loadConfig(env = process.env)</code> kiểm tra chặt:
  <ul>
  <li><code>MONGODB_URI</code> (bắt buộc, không rỗng)</li>
  <li><code>JWT_SECRET</code> (bắt buộc, tối thiểu 16 ký tự)</li>
  <li><code>PORT</code> (đọc từ <code>env.PORT</code>, mặc định <code>9999</code> cho local/PE nếu bỏ trống, số nguyên <code>1..65535</code> — tuyệt đối không đọc <code>APP_PORT</code> hay gắn cứng <code>3000</code>)</li>
  <li><code>CORS_ORIGINS</code> (chuỗi phân tách bằng dấu phẩy, cắt khoảng trắng thành mảng; mặc định <code>['http://localhost:5173', 'http://localhost:4173']</code> ở dev, nhưng <strong>bắt buộc</strong> phải đặt khi <code>NODE_ENV === 'production'</code>)</li>
  </ul>
  Gom tất cả tên biến thiếu/sai rồi ném một lỗi rõ ràng: <code>Error(&#96;Missing or invalid environment variables: &#36;{missing.join(', ')}&#96;)</code>.</li>
<li>Sửa <code>server.js</code> gọi <code>loadConfig()</code> <em>trước</em> <code>mongoose.connect()</code>, lắng nghe đúng <code>config.port</code>, và bắt tín hiệu <code>SIGTERM</code>/<code>SIGINT</code> để tắt êm (<code>server.close</code> + <code>mongoose.connection.close()</code>).</li>
<li>Trong <code>app.js</code>, thêm <code>GET /api/ready</code> kiểm tra <code>mongoose.connection.readyState === 1</code> (trả <code>200 { ready: true, db: 'connected' }</code> nếu đã nối, ngược lại trả <code>503 { ready: false, db: 'disconnected' }</code>).</li>
</ol>
<pre><code class="language-bash"># Test 1 — Fail-fast: start without MONGODB_URI and JWT_SECRET (must exit 1 immediately!)
env -u MONGODB_URI -u JWT_SECRET node server.js

# Test 2 — Normal start with host-assigned PORT=9999 and NODE_ENV=production
NODE_ENV=production PORT=9999 node --env-file=.env server.js

# In terminal 2:
curl -sS http://127.0.0.1:9999/api/health
curl -sS http://127.0.0.1:9999/api/ready</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">--- Fail-fast check when MONGODB_URI &amp; JWT_SECRET are missing on host ---
exitCode=1
Startup failed: Missing or invalid environment variables: MONGODB_URI, JWT_SECRET

--- Normal start with host-assigned $PORT &amp; full env ---
LabFlow API listening on port &lt;PORT&gt; (env=production)
GET /api/health -&gt; 200 {"ok":true,"service":"labflow-lab6","env":"production"}
GET /api/ready  -&gt; 200 {"ready":true,"db":"connected"}</div>
<p><strong>Đạt khi:</strong> Khởi chạy khi thiếu <code>MONGODB_URI</code>/<code>JWT_SECRET</code> thoát ngay với mã <code>1</code> và in tên biến thiếu ra stderr; khởi chạy đủ biến thì nghe đúng <code>$PORT</code> (dòng log khởi động tuỳ bạn — ví dụ <code>LabFlow API listening on port 9999</code>, phần <code>(env=production)</code> như trong lời giải là không bắt buộc) và cả <code>/api/health</code> lẫn <code>/api/ready</code> đều trả <code>200</code> (mục <code>[1]</code> và <code>[3]</code> của <code>verify.mjs</code> đạt).</p>

<h4>Nhiệm vụ 3 — Khép kín CORS đa nguồn gốc &amp; vá tầng gọi API của React (<code>frontend/src/api.js</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Khi app React rời Vite dev (<code>:5173</code>) sang bản preview (<code>:4173</code>) hoặc tên miền thật, cấu hình CORS mở cứng một origin sẽ làm mọi lệnh <code>POST</code> có xác thực chết ngay ở bước tiền kiểm <code>OPTIONS</code> — còn giao diện React chỉ hiện mỗi <code>TypeError: Failed to fetch</code> vì lý do thật nằm trong bảng Console của DevTools (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-6-1-react-deploy">Chuyên sâu 6.1</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-13-cors">Slot 13 — CORS</a>). Đồng thời, đặt bí mật vào biến <code>VITE_*</code> sẽ phơi thẳng khoá đó ra gói JS công khai cho cả thế giới đọc!</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Trong <code>app.js</code>, thay lời gọi <code>cors(...)</code> một origin bằng danh sách cho phép <code>new Set(config.corsOrigins)</code>: cho qua request không có header <code>Origin</code> (<code>curl</code>, Postman, server-to-server), cho phép origin có trong <code>allowedOrigins</code>, và trả <code>callback(null, false)</code> cho origin lạ (bỏ header <code>Access-Control-Allow-Origin</code> một cách sạch sẽ thay vì ném <code>500</code>). Khai báo rõ các phương thức <code>GET, POST, PUT, PATCH, DELETE, OPTIONS</code> và header <code>Content-Type, Authorization</code>.</li>
<li>Viết lại <code>frontend/src/api.js</code> <em>(lưu ý: trong repo lab này, <code>frontend/src/api.js</code> là bản rút gọn dạng CommonJS <code>module.exports</code> để Node và <code>verify.mjs</code> có thể <code>require()</code> kiểm thử trực tiếp logic <code>fetch</code> mà không cần trình đóng gói Vite)</em>:
  <ul>
  <li>Xoá sạch <code>HARDCODED_API_URL</code>, <code>LEAKED_CLIENT_SECRET</code>, <code>VITE_JWT_SECRET</code> và header <code>X-Client-Secret</code>.</li>
  <li>Nhận <code>baseUrl</code> qua tham số truyền vào (chỉ fallback sang <code>process.env.VITE_API_URL</code> khi chạy kiểm thử bằng Node, kèm kiểm tra <code>typeof process !== 'undefined'</code>); bỏ dấu <code>/</code> thừa ở cuối và báo lỗi rõ nếu rỗng. <strong>Khi chép <code>api.js</code> vào dự án React Vite thật</strong>, bạn phải đổi <code>module.exports = { createApiClient }</code> thành ES module <code>export function createApiClient(...)</code> và lấy URL mặc định từ <code>import.meta.env.VITE_API_URL</code> — vì trình duyệt chạy qua Vite dùng ES module chứ không nạp CommonJS và không có đối tượng <code>process</code> của Node.</li>
  <li>Gắn header <code>Authorization: Bearer &#36;{token}</code> khi có <code>token</code>.</li>
  <li>Kiểm tra <code>if (!res.ok)</code>, đọc <code>data?.error</code> và ném đối tượng <code>Error</code> có gắn <code>err.status = res.status</code> để màn hình React hiển thị thông báo 400/401/403 rõ ràng thay vì nhầm JSON lỗi là danh sách phòng.</li>
  </ul>
</li>
</ol>
<p>Dưới đây là cách một component React Vite sử dụng <strong>phiên bản Vite ESM</strong> của <code>frontend/src/api.js</code> (đã đổi sang <code>export function createApiClient</code> và dùng <code>import.meta.env.VITE_API_URL</code>; <em>bước JSX này chỉ để minh hoạ cách nối trong React — không chạy trực tiếp bằng Node trên máy soạn vì cần Vite/trình duyệt; riêng bản CommonJS rút gọn <code>frontend/src/api.js</code> bên dưới đã được chạy thật và kiểm chứng bằng Node <code>fetch</code></em>):</p>
<pre><code class="language-javascript">// frontend/src/components/RoomBookingPanel.jsx (React + Vite example)
// Note: in a real Vite app, frontend/src/api.js must export via ESM: export function createApiClient(...)
import { useEffect, useState } from 'react';
import { createApiClient } from '../api';

// Vite injects ONLY public VITE_* variables at build time — NEVER put secrets here!
const api = createApiClient({ baseUrl: import.meta.env.VITE_API_URL });

export default function RoomBookingPanel({ token }) {
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState('');

  useEffect(() =&gt; {
    api.listRooms()
      .then(setRooms)
      .catch((err) =&gt; setError(&#96;Failed to load rooms (HTTP &#36;{err.status || 'network'}): &#36;{err.message}&#96;));
  }, []);

  async function handleBook(roomId) {
    try {
      setError('');
      await api.createBooking(token, {
        room: roomId,
        slot: '2026-12-20 09:00-11:00',
        purpose: 'SWP391 integration testing',
      });
    } catch (err) {
      setError(&#96;Booking rejected (HTTP &#36;{err.status || 'network'}): &#36;{err.message}&#96;);
    }
  }

  return (
    &lt;div&gt;
      {error &amp;&amp; &lt;p role="alert"&gt;{error}&lt;/p&gt;}
      &lt;ul&gt;
        {rooms.map((r) =&gt; (
          &lt;li key={r._id}&gt;
            {r.code} — {r.name} ({r.seats} seats)
            &lt;button onClick={() =&gt; handleBook(r._id)}&gt;Book&lt;/button&gt;
          &lt;/li&gt;
        ))}
      &lt;/ul&gt;
    &lt;/div&gt;
  );
}</code></pre>
<p>Chạy bộ quét cấu hình/bundle, thử preflight CORS và gọi API qua chính client vừa sửa:</p>
<pre><code class="language-bash"># 1. Static audit of deploy hygiene &amp; frontend bundle safety
npm run audit:config

# 2. Preflight OPTIONS from preview/production React origin (4173)
curl -i -sS -X OPTIONS http://127.0.0.1:9999/api/bookings &#92;
  -H "Origin: http://localhost:4173" &#92;
  -H "Access-Control-Request-Method: POST" &#92;
  -H "Access-Control-Request-Headers: Content-Type, Authorization"

# 3. Request from disallowed origin (evil.example) — must NOT return ACAO: * or reflect origin
curl -i -sS http://127.0.0.1:9999/api/rooms -H "Origin: http://evil.example"

# 4. Run frontend/src/api.js client directly against your running API
node -e '
const { createApiClient } = require("./frontend/src/api.js");
const api = createApiClient({ baseUrl: "http://127.0.0.1:9999" });
(async () =&gt; {
  try { await api.listBookings(); } catch (e) { console.log("unauth status=", e.status, e.message); }
  const { token } = await api.login("cuong@labflow.edu", "Student@123");
  const rooms = await api.listRooms();
  const b = await api.createBooking(token, { room: rooms[0]._id, slot: "2026-12-18 13:30-15:30", purpose: "React test" });
  console.log("booked room=", b.room.code, "user=", b.user.email);
})();
'</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">AUDIT OK: deploy config &amp; frontend bundle clean (0 issues)
OPTIONS /api/bookings (Origin: http://localhost:4173) -&gt; 204 ACAO=http://localhost:4173 Vary=Origin
GET     /api/rooms    (Origin: http://localhost:5173) -&gt; 200 ACAO=http://localhost:5173
GET     /api/rooms    (Origin: http://evil.example)   -&gt; 200 ACAO=null (browser blocks read)
React apiClient.listBookings() [no token]  -&gt; throws status=401 message="Missing token"
React apiClient.login(cuong@labflow.edu)   -&gt; ok token=eyJ...(3-part-jwt) role=STUDENT
React apiClient.listRooms()                -&gt; ok count=2 first=AL-201
React apiClient.createBooking()            -&gt; ok room=AL-201 user=cuong@labflow.edu</div>
<p><strong>Đạt khi:</strong> <code>npm run audit:config</code> báo <code>0 issues</code>, <code>OPTIONS /api/bookings</code> từ <code>http://localhost:4173</code> trả <code>204</code> kèm <code>ACAO=http://localhost:4173</code> và <code>Vary=Origin</code>, origin lạ <code>http://evil.example</code> nhận <code>ACAO=null</code> (không phải <code>*</code>), và <code>createApiClient</code> ném lỗi <code>status=401</code> khi thiếu token đồng thời chạy trọn login → listRooms → createBooking (mục <code>[2]</code>, <code>[4]</code>, <code>[5]</code>, <code>[6]</code> đạt).</p>

<h4>Nhiệm vụ 4 — Vượt Cổng 1, 3, 4 &amp; 5 của Checklist Project: validation chặt, error handler tập trung &amp; <code>.populate()</code></h4>
<p><strong>Vì sao làm bước này:</strong> Theo <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-project-checklist">Checklist project</a>, hai cổng kỹ thuật nặng điểm nhất là <strong>population (CLO5)</strong> và <strong>xác thực (CLO6)</strong>, đi cặp với <strong>Cổng 5 (validation &amp; xử lý lỗi)</strong>. Một project trả <code>200</code> cho <code>POST {}</code> rồi lưu bản ghi rỗng vào CSDL sẽ trượt thẳng Cổng 5.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Siết chặt <code>models/Room.js</code>: <code>code</code> (<code>required: true, unique: true, uppercase: true, trim: true</code>), <code>name</code> (<code>required: true, trim: true, minlength: 2</code>), <code>building</code> (<code>required: true, enum: ['Alpha', 'Beta', 'Gamma', 'Delta']</code>), <code>seats</code> (<code>required: true, min: 1, max: 200</code>).</li>
<li>Trong <code>app.js</code>:
  <ul>
  <li>Ở <code>POST /api/rooms</code>, chỉ nhận đúng 4 trường <code>{ code, name, building, seats }</code> và trả <strong><code>201 Created</code></strong> (không phải <code>200</code>).</li>
  <li>Ở <code>GET /api/bookings</code>, nối thêm <code>.populate('room', 'code name building seats').populate('user', 'name email role')</code> để giám khảo thấy đủ thông tin phòng và người đặt mà tuyệt đối không lộ <code>password</code>.</li>
  </ul>
</li>
<li>Viết lại <code>middlewares/errorHandler.js</code>: chuyển <code>ValidationError</code> của Mongoose → <code>400</code>, <code>CastError</code> → <code>400</code> (<code>&quot;Invalid ID format&quot;</code>), lỗi trùng khoá MongoDB <code>err.code === 11000</code> → <code>409</code>, và ẩn hoàn toàn <code>err.stack</code> cùng thông điệp nội bộ của lỗi <code>500</code> khi <code>process.env.NODE_ENV === 'production'</code>.</li>
</ol>
<pre><code class="language-bash"># Optional: if Task 1 on the broken starter inserted an empty room earlier, re-seed first
npm run seed

# Login as ADMIN &amp; STUDENT, then test Gate 1, Gate 3 (CLO5), Gate 4 (CLO6), Gate 5
ADMIN_TOKEN=$(curl -sS -X POST http://127.0.0.1:9999/api/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"admin@labflow.edu","password":"Admin@123"}' | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).token)")

STUDENT_TOKEN=$(curl -sS -X POST http://127.0.0.1:9999/api/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"cuong@labflow.edu","password":"Student@123"}' | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).token)")

# 1. Empty room body -&gt; must be 400 (NOT 200!)
curl -sS -w "&#92;nHTTP %{http_code}&#92;n" -X POST http://127.0.0.1:9999/api/rooms &#92;
  -H "Content-Type: application/json" -H "Authorization: Bearer $ADMIN_TOKEN" -d '{}'

# 2. Verify with mongosh BEFORE creating any valid room (must stay 2 right after fresh seed;
#    note that later valid POSTs and verify.mjs runs will increase this count)
mongosh labflow_lab6 --quiet --eval "db.rooms.countDocuments()"

# 3. Valid room creation -&gt; 201 Created, then same code again -&gt; 409 Conflict
curl -sS -w "&#92;nHTTP %{http_code}&#92;n" -X POST http://127.0.0.1:9999/api/rooms &#92;
  -H "Content-Type: application/json" -H "Authorization: Bearer $ADMIN_TOKEN" &#92;
  -d '{"code":"DE-306","name":"Cloud Deployment Lab","building":"Delta","seats":32}'

curl -sS -w "&#92;nHTTP %{http_code}&#92;n" -X POST http://127.0.0.1:9999/api/rooms &#92;
  -H "Content-Type: application/json" -H "Authorization: Bearer $ADMIN_TOKEN" &#92;
  -d '{"code":"DE-306","name":"Duplicate Room","building":"Delta","seats":20}'

# 4. Invalid ObjectId -&gt; 400 (NOT 500 with stack!), STUDENT POST /api/rooms -&gt; 403
curl -sS -w "&#92;nHTTP %{http_code}&#92;n" http://127.0.0.1:9999/api/rooms/not-a-valid-objectid
curl -sS -w "&#92;nHTTP %{http_code}&#92;n" -X POST http://127.0.0.1:9999/api/rooms &#92;
  -H "Content-Type: application/json" -H "Authorization: Bearer $STUDENT_TOKEN" &#92;
  -d '{"code":"XX-101","name":"Student Blocked","building":"Alpha","seats":10}'

# 5. Unauthenticated bookings -&gt; 401; authenticated bookings -&gt; 200 populated (no password!)
curl -sS -w "&#92;nHTTP %{http_code}&#92;n" http://127.0.0.1:9999/api/bookings
curl -sS -H "Authorization: Bearer $STUDENT_TOKEN" http://127.0.0.1:9999/api/bookings</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">POST /api/rooms {} (ADMIN)           -&gt; 400 {"error":"Validation failed","fieldCount":4}
mongosh check: rooms count after empty POST = 2
POST /api/rooms valid (ADMIN)        -&gt; 201 {"_id":"&lt;id&gt;","code":"DE-306","building":"Delta","seats":32}
POST /api/rooms duplicate code       -&gt; 409 {"error":"Duplicate value for code"}
GET  /api/rooms/not-a-valid-objectid -&gt; 400 {"error":"Invalid ID format","hasStack":false}
POST /api/rooms (STUDENT token)      -&gt; 403 {"error":"Forbidden"}
GET  /api/bookings (no token)        -&gt; 401 {"error":"Missing token"}
GET  /api/bookings (populated)       -&gt; 200 {"count":2,"firstRoomCode":"AL-201","firstUserEmail":"cuong@labflow.edu","userHasPassword":false}</div>
<p><strong>Đạt khi:</strong> <code>POST /api/rooms {}</code> trả <code>400</code> và lệnh <code>mongosh labflow_lab6 --quiet --eval &quot;db.rooms.countDocuments()&quot;</code> chạy trước khi <code>POST</code> phòng hợp lệ xác nhận không có phòng rỗng nào lọt vào DB (in <code>2</code> ngay sau <code>npm run seed</code>; lưu ý sau khi tạo phòng hợp lệ hoặc chạy <code>verify.mjs</code> thì con số này sẽ tăng — điều quan trọng là <code>POST /api/rooms {}</code> không làm tăng số phòng), tạo phòng hợp lệ trả <code>201</code>, trùng <code>code</code> trả <code>409</code> (<code>Duplicate value for code</code>), ObjectId sai định dạng trả <code>400</code> không có <code>stack</code>, và <code>GET /api/bookings</code> trả đủ <code>room.code</code> + <code>user.email</code> với <code>userHasPassword: false</code> (không bám theo số lượng <code>count</code> — nó là <code>1</code> ngay sau <code>npm run seed</code> hoặc <code>2</code> nếu bạn vừa chạy bước tạo booking ở Nhiệm vụ 3; mục <code>[7]</code>–<code>[10]</code> đạt).</p>

<h4>Nhiệm vụ 5 — Viết Smoke-Test sau deploy &amp; kịch bản demo bảo vệ Project (<code>scripts/smoke.js</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Chỉ kiểm mỗi <code>/api/health</code> rất dễ bị đánh lừa — hãy nhớ sự cố ngày 02/07/2026 trên <code>cuongthai.com</code> khi bản build cũ thiếu route trả <code>404</code> dù server vẫn sống. Gọi một route cần bảo vệ mà <em>không gửi token</em> rồi khẳng định nó trả <strong><code>401</code> (tuyệt đối không phải <code>404</code>)</strong> chứng minh đồng thời hai điều: route đã được gắn lên bản build mới và lớp xác thực đang hoạt động! Kết hợp đúng trình tự thuyết trình trong <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-project-checklist">Checklist project</a>: chiếu <strong>đường vui (Happy Path) trước</strong> (<code>register → login → create → list có populate</code>), rồi chiếu <strong>đường lỗi (Error Path)</strong> (<code>{} → 400</code>, ID sai → <code>400</code>).</p>
<p><strong>Việc phải làm:</strong> Nâng cấp <code>scripts/smoke.js</code> đọc <code>TARGET_URL</code> và kiểm đủ 10 bước (4 bước kiểm tuyến/readiness + 4 bước Happy Path + 2 bước Error Path), in báo cáo gọn và thoát mã <code>0</code> khi đạt, <code>1</code> khi có bất kỳ bước nào sai. Lưu ý kỹ ba yêu cầu mà mục <code>[11]</code> của <code>verify.mjs</code> và các lần chạy lặp lại sẽ kiểm tra:</p>
<ul>
<li>In ra dòng kết quả có chứa <code>/api/ready</code> và một dòng chứa mã <code>401</code> (khi gọi <code>GET /api/bookings</code> không gửi token).</li>
<li>In tiêu đề phân khu có chứa đúng hai cụm <strong><code>Happy Path</code></strong> và <strong><code>Error Path</code></strong> (ví dụ <code>=== Defense Demo: Happy Path ===</code> và <code>=== Defense Demo: Error Path ===</code>), vì mục <code>[11]</code> của <code>verify.mjs</code> kiểm các chuỗi này trong stdout.</li>
<li>Email dùng để đăng ký demo phải <strong>khác nhau ở mỗi lần chạy</strong> bằng cách gắn hậu tố ngẫu nhiên như <code>Date.now()</code> (ví dụ <code>smoke-&#36;{String(Date.now()).slice(-6)}@labflow.edu</code>) — nếu gắn cứng một email cố định, chạy <code>npm run smoke</code> hoặc <code>npm run verify</code> lần thứ 2 sẽ bị lỗi <code>409</code> trùng email.</li>
</ul>
<pre><code class="language-bash"># Run your post-deploy smoke test &amp; defense demo script locally
TARGET_URL=http://127.0.0.1:9999 npm run smoke</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== Post-deploy Smoke Test ===
OK [1] GET  /api/health   -&gt; 200 ok=true
OK [2] GET  /api/ready    -&gt; 200 db=connected
OK [3] GET  /api/rooms    -&gt; 200 count=3
OK [4] GET  /api/bookings (no token) -&gt; 401 (route mounted, auth active — not 404!)
=== Defense Demo: Happy Path ===
OK [5] POST /api/auth/register -&gt; 201 role=STUDENT
OK [6] POST /api/auth/login    -&gt; 200 token=eyJ...(3-part-jwt)
OK [7] POST /api/bookings      -&gt; 201 room=AL-201
OK [8] GET  /api/bookings      -&gt; 200 populatedRoom=AL-201 hasPassword=false
=== Defense Demo: Error Path ===
OK [9] POST /api/bookings {}   -&gt; 400 error="room, slot, and purpose are required"
OK [10] GET /api/rooms/bad-id  -&gt; 400 error="Invalid ID format"
SMOKE TEST PASSED (10/10 checks green)</div>
<p><strong>Đưa lên Render / Railway (cho repo project thật của bạn):</strong> Khi smoke-test cục bộ đã xanh, làm đúng 4 bước PaaS ở <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-6-1-react-deploy">Chuyên sâu 6.1</a> <em>(bước thao tác trên dashboard Render/Railway này không chạy được trên máy soạn vì cần tài khoản hosting và mạng ngoài — bạn thực hiện trực tiếp trên tài khoản Render/Railway của mình)</em>:</p>
<pre><code class="language-bash"># 1. Verify git status NEVER includes .env or node_modules/
git status

# 2. Push clean code to GitHub (Render / Railway builds from your repo)
git add .env.example .gitignore package.json config models middlewares frontend scripts docs app.js server.js seed.js verify.mjs
git commit -m "chore: ready LabFlow for staging/production deploy"
git push origin main

# 3. On Render / Railway dashboard:
#    - Build Command : npm install
#    - Start Command : npm start          (runs "node server.js")
#    - Environment Variables:
#        NODE_ENV     = production
#        MONGODB_URI  = mongodb+srv://&lt;user&gt;:&lt;pass&gt;@&lt;cluster&gt;.mongodb.net/labflow_prod
#        JWT_SECRET   = &lt;32+ random characters&gt;
#        CORS_ORIGINS = https://labflow-ui.example.com,http://localhost:5173
#      (Do NOT hardcode PORT — Render/Railway injects $PORT automatically!)

# 4. Run your post-deploy smoke test against the live public URL:
TARGET_URL=https://labflow-api.onrender.com npm run smoke</code></pre>
<p><strong>Đạt khi:</strong> Chạy <code>TARGET_URL=http://127.0.0.1:9999 npm run smoke</code> in <code>SMOKE TEST PASSED (10/10 checks green)</code> với mã thoát <code>0</code> (mục <code>[11]</code> đạt).</p>

<h4>Nhiệm vụ 6 — Viết quyết định kiến trúc đám mây CLO7 (BaaS vs PaaS vs IaaS) &amp; chạy nghiệm thu 12/12</h4>
<p><strong>Vì sao làm bước này:</strong> Cả bài thi Final Exam lẫn buổi vấn đáp bảo vệ project đều hỏi <strong>khi nào nên chọn BaaS (CLO7) thay vì tự viết server Express</strong> (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-15-16-baas">Slot 15–16</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-7-1-exam-question-bank">Bài 7.1</a>). Học vẹt tên dịch vụ là chưa đủ — bạn cần gắn mỗi mô hình với khối lượng việc vận hành và đánh đổi thực tế.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">SaaS</span><span class="lz-v"><strong>Ít việc tự làm nhất</strong> — phần mềm dùng ngay (Gmail, Notion, GitHub). Bạn chỉ cấu hình và dùng, không deploy code.</span></div>
<div class="lz-layer"><span class="lz-k">BaaS (CLO7)</span><span class="lz-v">Back-end làm sẵn (Auth, CSDL, Lưu trữ, Thông báo đẩy) qua SDK/API (Firebase, Supabase). Tốt nhất cho app nhỏ/MVP khi tốc độ ra mắt quan trọng hơn quyền kiểm soát; đánh đổi là phụ thuộc nhà cung cấp (vendor lock-in).</span></div>
<div class="lz-layer"><span class="lz-k">PaaS</span><span class="lz-v">Bạn mang mã nguồn Express (<code>npm start</code> + biến môi trường); host tự lo hệ điều hành, HTTPS/TLS, build và cấp <code>$PORT</code> (Render, Railway, Heroku — lưu ý Heroku đã bỏ gói miễn phí từ 2022).</span></div>
<div class="lz-layer"><span class="lz-k">IaaS</span><span class="lz-v"><strong>Toàn quyền kiểm soát &amp; nhiều việc vận hành nhất</strong> — thuê máy ảo/VPS (AWS EC2, VPS như <code>cuongthai.com</code>), tự cài Docker, nginx, TLS, dọn đĩa và giám sát.</span></div>
</div>

<p><strong>Việc phải làm:</strong> Mở <code>docs/architecture-decision.md</code>, xoá hết mọi chỗ <code>TODO</code>, và đảm bảo tài liệu đáp ứng đủ <strong>ba tiêu chí chất lượng kiểm được</strong> (cũng được mục <code>[12]</code> của <code>verify.mjs</code> kiểm tự động):</p>
<ol>
<li><strong>Bảng so sánh đủ 4 tầng:</strong> Có bảng Markdown gồm 1 dòng tiêu đề + 4 dòng dữ liệu cho <code>SaaS</code>, <code>BaaS</code>, <code>PaaS</code>, <code>IaaS</code> — nêu rõ nhà cung cấp thật (<code>Firebase</code>/<code>Supabase</code>, <code>Render</code>/<code>Railway</code>, <code>VPS</code>/<code>EC2</code>) và tách rạch ròi phần nhà cung cấp lo với phần nhóm bạn tự lo.</li>
<li><strong>Lập luận gắn trực tiếp với đề bài cho cả 3 kịch bản:</strong> Đủ <code>Scenario A</code> (MVP hackathon 48 giờ, 2 bạn front-end), <code>Scenario B</code> (đồ án FPTU SDN302/SWP391 LabFlow tự viết Express + Mongoose chấm CLO5/CLO6), và <code>Scenario C</code> (hệ thống nhiều dịch vụ như <code>cuongthai.com</code> dùng Docker + R2 với ngân sách gọn), trong đó lý do chọn mô hình phải bám vào ràng buộc thật của từng tình huống.</li>
<li><strong>Dòng <code>Trade-off:</code> tường minh cho từng kịch bản:</strong> Cả 3 kịch bản đều phải có câu bắt đầu bằng <code>Trade-off:</code> (tối thiểu 3 lần xuất hiện) chỉ rõ mặt phải đánh đổi (ví dụ vendor lock-in với BaaS; cold start gói miễn phí / chi phí theo dịch vụ với PaaS; tự lo build, smoke-test và dọn đĩa với IaaS).</li>
</ol>
<p><strong>Bảng mẫu tự chấm nhanh cho <code>docs/architecture-decision.md</code> (tự rà trước khi chạy <code>verify.mjs</code>):</strong></p>
<table>
<thead><tr><th>Hạng mục chấm</th><th>Tiêu chí đạt (được kiểm bởi <code>verify.mjs [12]</code> &amp; người chấm)</th><th>Đạt?</th></tr></thead>
<tbody>
<tr><td>1. Bảng so sánh 4 tầng</td><td>Bảng Markdown có dòng tiêu đề + đủ 4 dòng (<code>SaaS</code>, <code>BaaS</code>, <code>PaaS</code>, <code>IaaS</code>), nêu tên nhà cung cấp thật (Firebase/Supabase, Render/Railway, VPS/EC2) và ranh giới trách nhiệm vận hành</td><td>[ ]</td></tr>
<tr><td>2. Lý do gắn với đề bài</td><td>Cả 3 kịch bản (<code>Scenario A</code>, <code>Scenario B</code>, <code>Scenario C</code>) đều chốt mô hình và bám sát dữ kiện đề (MVP 48 giờ, chấm Express+Mongoose CLO5/CLO6, kiến trúc Docker/R2 của <code>cuongthai.com</code>)</td><td>[ ]</td></tr>
<tr><td>3. Đánh đổi rõ ràng</td><td>Mỗi kịch bản có một câu <code>Trade-off:</code> cụ thể (≥ 3 câu tổng cộng) chỉ ra nhược điểm thật thay vì khen một mô hình hoàn hảo</td><td>[ ]</td></tr>
</tbody>
</table>
<p><strong>Cấu trúc nội dung mong đợi cho <code>docs/architecture-decision.md</code>:</strong></p>
<pre><code class="language-text">| Model | What the provider manages | What you own | Typical providers | When to choose |
|---|---|---|---|---|
| **SaaS** | ... | ... | Gmail, Notion, GitHub | ... |
| **BaaS** | Auth, DB, storage, push via SDK/API | Frontend + rules + small functions | Firebase, Supabase | ... |
| **PaaS** | OS, TLS, build, $PORT routing | Express/Mongoose code + env vars | Render, Railway | ... |
| **IaaS** | Hardware, VM, network | OS, Docker, nginx, backups, cleanup | AWS EC2, VPS | ... |

- **Scenario A (48-hour hackathon MVP...):** Choose **BaaS (Firebase/Supabase)**. &lt;Reason tied to 48-hour deadline &amp; 2 frontend devs&gt;. Trade-off: &lt;vendor lock-in / limited custom server logic&gt;.
- **Scenario B (FPTU SDN302 LabFlow...):** Choose **PaaS (Render/Railway) + MongoDB Atlas**. &lt;Reason tied to custom Express + Mongoose CLO5/CLO6 rubric&gt;. Trade-off: &lt;cold starts / per-service cost at scale&gt;.
- **Scenario C (cuongthai.com multi-service...):** Choose **IaaS (VPS + Docker Compose + nginx) + R2**. &lt;Reason tied to flat monthly cost &amp; R2 egress&gt;. Trade-off: &lt;you own builds, smoke tests &amp; disk cleanup&gt;.</code></pre>
<p>Sau đó chạy <code>npm run verify</code> hai lần liên tiếp:</p>
<pre><code class="language-bash"># Run the full 12-check acceptance suite (run twice to verify idempotency)
BASE_URL=http://127.0.0.1:9999 npm run verify
BASE_URL=http://127.0.0.1:9999 npm run verify</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== node verify.mjs ===
PASS [1] 12-factor config fails fast on missing vars &amp; reads process.env.PORT -&gt; port=4567 origins=2 failFast=true
PASS [2] Deploy hygiene: package.json start script, .gitignore, .env.example &amp; frontend bundle audit -&gt; auditIssues=0 start="node server.js"
PASS [3] Liveness (/api/health) and Readiness (/api/ready) report healthy MongoDB connection -&gt; health=200 ready=200 db=connected
PASS [4] CORS allows both dev (5173) and preview/prod (4173) origins including OPTIONS preflight -&gt; preflight4173=204 dev5173=200 vary=Origin
PASS [5] CORS rejects unknown origin (http://evil.example) without wildcard * or 500 crash -&gt; evilOriginStatus=200 acao=null (browser blocks read)
PASS [6] React API client reads configured baseUrl, sends Bearer JWT &amp; throws structured errors on !res.ok -&gt; unauthThrows=401 rooms=3 createdRoom=AL-201
PASS [7] Checklist Gate 4 (CLO6): Auth login issues valid JWT &amp; RBAC blocks STUDENT (403) on POST /api/rooms -&gt; adminLogin=200 studentPostRoom=403
PASS [8] Checklist Gate 1 &amp; 5: POST /api/rooms {} returns 400 (no empty doc), valid returns 201, duplicate code returns 409 -&gt; empty=400 created=201 duplicate=409
PASS [9] Checklist Gate 5: Invalid ObjectId returns 400 (CastError) &amp; production errorHandler hides stack -&gt; invalidId=400 prodHidesStack=true
PASS [10] Checklist Gate 3 (CLO5): GET /api/bookings requires auth (401) &amp; populates room + user without password -&gt; unauth=401 populatedRoom=AL-201 user=cuong@labflow.edu hasPassword=false
PASS [11] Checklist Gate 6: Post-deploy smoke test verifies routes (401 != 404) + happy &amp; error demo paths -&gt; smokeExit=0 ready+401+happyPath+errorPath=verified
PASS [12] CLO7 Cloud Architecture Decision doc covers SaaS -&gt; BaaS -&gt; PaaS -&gt; IaaS, 3 scenarios &amp; trade-offs -&gt; noTODO=true models=SaaS/BaaS/PaaS/IaaS scenarios=3 tradeoffs=3

Summary: 12/12 passed</div>
<p><strong>Đạt khi:</strong> Tài liệu <code>docs/architecture-decision.md</code> đáp ứng đủ cả 3 tiêu chí trong bảng tự chấm ở trên và <code>npm run verify</code> in <strong><code>Summary: 12/12 passed</code></strong> trong cả hai lần chạy liên tiếp mà không cần seed lại DB.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng biến môi trường <code>VITE_*</code> trong React là bí mật.</strong> Khi chạy <code>npm run build</code>, Vite thay thế <code>import.meta.env.VITE_*</code> bằng chuỗi văn bản thật và dán thẳng vào tệp JavaScript công khai gửi xuống trình duyệt. Bất kỳ người dùng (hay kẻ xấu) nào chỉ cần mở Chrome DevTools → Sources là chép được <code>VITE_JWT_SECRET</code> hay <code>VITE_PAYMENT_SECRET</code> trong 5 giây. <strong>Quy tắc cứng:</strong> biến môi trường ở front-end chỉ được chứa thông tin công khai như <code>VITE_API_URL</code>; mọi bí mật phải nằm tuyệt đối ở back-end Express.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — push code xong mà quên đặt biến môi trường trên dashboard của host.</strong> Vì <code>.env</code> nằm trong <code>.gitignore</code>, lệnh <code>git push</code> hoàn toàn <em>không</em> đẩy <code>MONGODB_URI</code> hay <code>JWT_SECRET</code> lên host. Nếu không có bước kiểm fail-fast trong <code>config/env.js</code>, app trông có vẻ xanh ở <code>/api/health</code> rồi nổ <code>500 secretOrPrivateKey must have a value</code> ngay ở lượt đăng nhập đầu tiên. Đặt env trên dashboard Render/Railway là một bước riêng biệt sau bước push code.</p></div>

<ul>
<li><strong>Triệu chứng:</strong> React chỉ báo <code>TypeError: Failed to fetch</code> khi gọi <code>POST /api/bookings</code>, trong khi Postman gọi đúng URL đó lại chạy ngon. <strong>Nguyên nhân:</strong> Danh sách CORS chỉ mở <code>http://localhost:5173</code> (dev), nên trình duyệt chặn lượt tiền kiểm <code>OPTIONS</code> từ <code>http://localhost:4173</code> hoặc tên miền production; Postman không bị ràng buộc bởi CORS. <strong>Cách sửa:</strong> Mở DevTools Console của trình duyệt để đọc đúng dòng lỗi CORS thật, rồi thêm chính xác origin (giao thức + tên miền + cổng, không có dấu <code>/</code> cuối) vào <code>CORS_ORIGINS</code>.</li>
<li><strong>Triệu chứng:</strong> Log deploy báo <code>LabFlow API listening on port 3000</code>, nhưng mở URL công khai trên Render/Railway bị treo hoặc trả <code>502 Bad Gateway</code>. <strong>Nguyên nhân:</strong> Code gắn cứng cổng <code>3000</code> (hoặc đọc <code>APP_PORT</code>) thay vì <code>process.env.PORT</code>. <strong>Cách sửa:</strong> Luôn nghe đúng <code>process.env.PORT</code>.</li>
<li><strong>Triệu chứng:</strong> Lỡ push <code>.env</code> lên repo GitHub công khai rồi xoá ở commit sau, nhưng tài khoản MongoDB Atlas vẫn bị xâm nhập. <strong>Nguyên nhân:</strong> Lịch sử Git vẫn lưu nguyên commit cũ (và bot tự động quét repo công khai trong vài phút). <strong>Cách sửa:</strong> Đổi ngay mọi khoá/mật khẩu đã lọt, giữ <code>.env</code> trong <code>.gitignore</code> ngay từ commit đầu tiên và chỉ commit <code>.env.example</code> với giá trị giả.</li>
<li><strong>Triệu chứng:</strong> Ghi bừa <code>cors({ origin: true })</code> hoặc <code>cors()</code> dấu <code>*</code> cho &ldquo;hết lỗi CORS nhanh&rdquo;. <strong>Nguyên nhân:</strong> Phản xạ lại mọi origin của kẻ xấu (<code>http://evil.example</code>) hoặc mở toang cho toàn bộ internet. <strong>Cách sửa:</strong> Luôn đối chiếu với <code>Set(config.corsOrigins)</code> tường minh và trả <code>callback(null, false)</code> cho origin không hợp lệ.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự tay sửa từng nhiệm vụ trước. Chỉ mở từng bậc gợi ý khi thật sự bị kẹt.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ (12-factor, CORS và các cổng checklist)</summary>
<p>Chia công việc thành 4 lớp rõ ràng: (1) <strong>Lớp khởi động</strong> (<code>config/env.js</code> + <code>server.js</code> + <code>package.json</code>): kiểm env trước khi nối MongoDB, đọc <code>process.env.PORT</code>, chạy <code>node server.js</code>. (2) <strong>Lớp ranh giới</strong> (CORS trong <code>app.js</code> + <code>frontend/src/api.js</code>): tách <code>CORS_ORIGINS</code> thành <code>Set</code>, xoá sạch bí mật và URL gắn cứng khỏi React client, ném lỗi khi <code>!res.ok</code>. (3) <strong>Lớp dữ liệu &amp; lỗi</strong> (<code>models/Room.js</code> + <code>middlewares/errorHandler.js</code> + <code>GET /api/bookings</code>): siết validator bắt buộc, chuyển đổi <code>ValidationError</code>/<code>CastError</code>/<code>11000</code>, ẩn <code>stack</code> ở production, và populate <code>room</code> + <code>user</code>. (4) <strong>Lớp xác minh</strong> (<code>scripts/smoke.js</code> + <code>docs/architecture-decision.md</code>): chứng minh route đã gắn (<code>401 != 404</code>) và lập luận BaaS/PaaS/IaaS.</p>
</details>
<details><summary>Gợi ý 2 — Hành vi cụ thể từng tệp cần đạt</summary>
<ul>
<li><code>config/env.js</code>: kiểm <code>MONGODB_URI</code>, <code>JWT_SECRET</code> (dài ≥ 16), <code>PORT</code> (mặc định <code>9999</code>), và <code>CORS_ORIGINS</code> (bắt buộc khi <code>NODE_ENV === 'production'</code>). Ném <code>Error</code> có chứa tên mọi biến bị thiếu.</li>
<li><code>app.js</code>: ở <code>GET /api/ready</code>, kiểm tra <code>mongoose.connection.readyState === 1</code>. Trong <code>cors({ origin(reqOrigin, cb) })</code>, trả <code>cb(null, true)</code> nếu <code>!reqOrigin</code> hoặc <code>allowedOrigins.has(reqOrigin)</code>, còn lại trả <code>cb(null, false)</code> để không phát header <code>ACAO</code> và không gây lỗi <code>500</code>.</li>
<li><code>frontend/src/api.js</code>: nhận <code>{ baseUrl, fetchImpl = fetch }</code>, bỏ dấu <code>/</code> ở cuối, gắn <code>Authorization: Bearer &#36;{token}</code> khi có <code>token</code>, và khi <code>!res.ok</code> thì ném <code>Error</code> mang <code>err.status = res.status</code>.</li>
<li><code>scripts/smoke.js</code>: gọi <code>/api/health</code> (200), <code>/api/ready</code> (200), <code>/api/rooms</code> (200), <code>/api/bookings</code> không token (401), sau đó in tiêu đề chứa <code>Happy Path</code> và <code>Error Path</code> khi chạy đăng ký → đăng nhập → tạo booking → lấy danh sách đã populate cùng hai ca lỗi <code>400</code>.</li>
</ul>
</details>
<details><summary>Gợi ý 3 — Khung mã gần lời giải</summary>
<pre><code class="language-javascript">// Hint 3a — config/env.js fail-fast skeleton
const missing = [];
if (!(env.MONGODB_URI || '').trim()) missing.push('MONGODB_URI');
if (!(env.JWT_SECRET || '').trim() || env.JWT_SECRET.trim().length &lt; 16) missing.push('JWT_SECRET');
const port = Number(env.PORT !== undefined &amp;&amp; env.PORT !== '' ? env.PORT : '9999');
// parse CORS_ORIGINS by comma, trim each item, reject empty list in production
if (missing.length) throw new Error(&#96;Missing or invalid environment variables: &#36;{missing.join(', ')}&#96;);

// Hint 3b — multi-origin CORS in app.js
const allowedOrigins = new Set(config.corsOrigins);
app.use(cors({
  origin(requestOrigin, cb) {
    if (!requestOrigin) return cb(null, true);
    return cb(null, allowedOrigins.has(requestOrigin));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Hint 3c — middlewares/errorHandler.js
if (err.name === 'ValidationError') return res.status(400).json({ error: 'Validation failed', details: Object.values(err.errors).map((e) =&gt; e.message) });
if (err.name === 'CastError') return res.status(400).json({ error: 'Invalid ID format' });
if (err.code === 11000) {
  const fields = Object.keys(err.keyPattern || {});
  return res.status(409).json({ error: &#96;Duplicate value for &#36;{fields.join(', ') || 'unique field'}&#96; });
}
// only include stack when process.env.NODE_ENV !== 'production'</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Tái hiện đủ 4 lỗi triển khai &amp; checklist trên bộ khởi đầu</td><td>1</td><td>Thấy rõ <code>ECONNREFUSED</code> ở <code>$PORT</code> host, <code>500</code> khi đăng nhập thiếu <code>JWT_SECRET</code>, <code>audit:config</code> 4 lỗi, và phòng rỗng trả <code>200</code></td></tr>
<tr><td>Nhiệm vụ 2 — Cấu hình 12-factor fail-fast <code>config/env.js</code>, <code>$PORT</code> động, <code>npm start</code> &amp; <code>/api/ready</code></td><td>2</td><td>Thiếu biến thoát ngay mã <code>1</code> kèm dòng báo lỗi rõ; mục <code>[1]</code> và <code>[3]</code> của <code>verify.mjs</code> đạt</td></tr>
<tr><td>Nhiệm vụ 3 — CORS đa nguồn gốc &amp; vá sạch <code>frontend/src/api.js</code></td><td>2</td><td><code>npm run audit:config</code> báo 0 lỗi; mục <code>[2]</code>, <code>[4]</code>, <code>[5]</code>, <code>[6]</code> của <code>verify.mjs</code> đạt</td></tr>
<tr><td>Nhiệm vụ 4 — Vượt Cổng 1, 3, 4, 5 Checklist (validation, error handler, <code>.populate()</code>)</td><td>2</td><td><code>POST {}</code> trả <code>400</code> (0 phòng rỗng trong Mongo), <code>CastError</code> → <code>400</code>, production ẩn <code>stack</code>, booking populate không rò password; mục <code>[7]</code>–<code>[10]</code> đạt</td></tr>
<tr><td>Nhiệm vụ 5 — Smoke-test sau deploy &amp; kịch bản demo bảo vệ (<code>scripts/smoke.js</code>)</td><td>1.5</td><td><code>npm run smoke</code> kiểm <code>/api/ready</code>, chứng minh <code>401</code> (không phải <code>404</code>) ở route bảo vệ, chạy Happy + Error path; mục <code>[11]</code> đạt</td></tr>
<tr><td>Nhiệm vụ 6 — Tài liệu quyết định đám mây CLO7 (<code>SaaS → BaaS → PaaS → IaaS</code>) &amp; đạt 12/12</td><td>1.5</td><td><code>docs/architecture-decision.md</code> hết <code>TODO</code>, có bảng 4 tầng + 3 kịch bản gắn đề bài + 3 dòng <code>Trade-off:</code>; <code>verify.mjs</code> in <code>12/12 passed</code> 2 lần liên tiếp (mục <code>[12]</code>)</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Trọn 12/12 phép kiểm xanh + không đưa <code>.env</code>/<code>node_modules</code> vào Git</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong>Vì sao chọn từng quyết định thiết kế:</strong></p>
<ul>
<li><strong>Gọi <code>loadConfig()</code> fail-fast trước <code>mongoose.connect()</code>:</strong> Trên Render/Railway, một lượt deploy thiếu biến sẽ dừng ngay sau 100 ms kèm đúng 1 dòng log chỉ rõ biến thiếu, thay vì qua mặt health check giả rồi chết 500 lúc khách hàng đầu tiên đăng nhập.</li>
<li><strong>Callback của <code>cors</code> trả <code>(null, false)</code> cho origin lạ:</strong> Nếu truyền đối tượng <code>Error</code> vào callback của <code>cors</code>, mọi request lướt qua từ trình duyệt lạ sẽ chảy vào <code>errorHandler</code> gây nhiễu log <code>500</code>/<code>403</code>; trả <code>(null, false)</code> chỉ đơn giản là không gắn header <code>Access-Control-Allow-Origin</code>, đúng chuẩn cơ chế trình duyệt chặn đọc dữ liệu.</li>
<li><strong>Không đặt bí mật trong <code>frontend/src/api.js</code> + ném lỗi khi <code>!res.ok</code>:</strong> Mã nguồn chạy trên trình duyệt mặc nhiên là công khai. Xác thực đi hoàn toàn qua luồng đăng nhập + <code>Authorization: Bearer &lt;jwt&gt;</code>, còn việc ném <code>err.status</code> có cấu trúc giúp component React không bị vỡ <code>rooms.map is not a function</code> khi API trả <code>401</code>/<code>400</code>.</li>
<li><strong>Kiểm <code>GET /api/bookings</code> không token trả <code>401</code> trong <code>smoke.js</code>:</strong> Phân biệt rạch ròi &ldquo;route đã được triển khai và đang được bảo vệ&rdquo; (<code>401</code>) với &ldquo;bản build cũ chưa gắn route này&rdquo; (<code>404</code>) — chặn đứng lỗi lặp lại sự cố 02/07/2026 của <code>cuongthai.com</code>.</li>
</ul>

<p><strong>1. <code>package.json</code>:</strong></p>
<pre><code class="language-json">{
  "name": "labflow-lab6",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "seed": "node --env-file=.env seed.js",
    "dev": "node --env-file=.env --watch server.js",
    "start": "node server.js",
    "smoke": "node scripts/smoke.js",
    "audit:config": "node scripts/check-bundle.js",
    "verify": "node verify.mjs"
  },
  "dependencies": {
    "bcrypt": "^6.0.0",
    "cors": "^2.8.6",
    "express": "^5.3.0",
    "jsonwebtoken": "^9.0.3",
    "mongoose": "^9.11.4"
  }
}</code></pre>

<p><strong>2. <code>config/env.js</code>:</strong></p>
<pre><code class="language-javascript">function loadConfig(env = process.env) {
  const missing = [];

  const mongoUri = (env.MONGODB_URI || '').trim();
  if (!mongoUri) missing.push('MONGODB_URI');

  const jwtSecret = (env.JWT_SECRET || '').trim();
  if (!jwtSecret) {
    missing.push('JWT_SECRET');
  } else if (jwtSecret.length &lt; 16) {
    missing.push('JWT_SECRET (min 16 chars)');
  }

  const rawPort = env.PORT !== undefined &amp;&amp; env.PORT !== '' ? env.PORT : '9999';
  const port = Number(rawPort);
  if (!Number.isInteger(port) || port &lt; 1 || port &gt; 65535) {
    missing.push('PORT (must be 1..65535)');
  }

  const nodeEnv = (env.NODE_ENV || 'development').trim();
  const rawOrigins = (env.CORS_ORIGINS || '').trim();
  const corsOrigins = rawOrigins
    ? rawOrigins
        .split(',')
        .map((s) =&gt; s.trim())
        .filter(Boolean)
    : nodeEnv === 'production'
      ? []
      : ['http://localhost:5173', 'http://localhost:4173'];

  if (corsOrigins.length === 0) {
    missing.push('CORS_ORIGINS (required in production)');
  }

  if (missing.length &gt; 0) {
    throw new Error(&#96;Missing or invalid environment variables: &#36;{missing.join(', ')}&#96;);
  }

  return {
    port,
    nodeEnv,
    mongoUri,
    jwtSecret,
    corsOrigins,
  };
}

module.exports = { loadConfig };</code></pre>

<p><strong>3. <code>server.js</code>:</strong></p>
<pre><code class="language-javascript">const mongoose = require('mongoose');
const { loadConfig } = require('./config/env');
const { createApp } = require('./app');

async function start() {
  // Fail-fast BEFORE opening DB or port
  const config = loadConfig();
  await mongoose.connect(config.mongoUri);
  const app = createApp(config);

  const server = app.listen(config.port, () =&gt; {
    console.log(&#96;LabFlow API listening on port &#36;{config.port} (env=&#36;{config.nodeEnv})&#96;);
  });

  async function shutdown(signal) {
    console.log(&#96;Received &#36;{signal}, shutting down cleanly...&#96;);
    server.close(async () =&gt; {
      await mongoose.connection.close();
      process.exit(0);
    });
  }

  process.once('SIGTERM', () =&gt; shutdown('SIGTERM'));
  process.once('SIGINT', () =&gt; shutdown('SIGINT'));
  return server;
}

start().catch((err) =&gt; {
  console.error('Startup failed:', err.message);
  process.exit(1);
});</code></pre>

<p><strong>4. <code>models/Room.js</code>:</strong></p>
<pre><code class="language-javascript">const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true, minlength: 2 },
    building: { type: String, required: true, enum: ['Alpha', 'Beta', 'Gamma', 'Delta'] },
    seats: { type: Number, required: true, min: 1, max: 200 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);</code></pre>

<p><strong>5. <code>middlewares/errorHandler.js</code>:</strong></p>
<pre><code class="language-javascript">function errorHandler(err, req, res, next) {
  const isProd = process.env.NODE_ENV === 'production';

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors || {}).map((e) =&gt; e.message);
    return res.status(400).json({ error: 'Validation failed', details });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid ID format' });
  }

  if (err.code === 11000) {
    const fields = Object.keys(err.keyPattern || {});
    return res.status(409).json({
      error: &#96;Duplicate value for &#36;{fields.join(', ') || 'unique field'}&#96;,
    });
  }

  const status = err.status || 500;
  const payload = {
    error: status &gt;= 500 &amp;&amp; isProd ? 'Internal Server Error' : err.message || 'Internal Server Error',
  };
  if (!isProd &amp;&amp; status &gt;= 500) {
    payload.stack = err.stack;
  }
  return res.status(status).json(payload);
}

module.exports = { errorHandler };</code></pre>

<p><strong>6. <code>app.js</code>:</strong></p>
<pre><code class="language-javascript">const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');
const { createAuthMiddleware } = require('./middlewares/auth');
const { errorHandler } = require('./middlewares/errorHandler');

function createApp(config) {
  const app = express();
  const { requireAuth, requireRole } = createAuthMiddleware(() =&gt; config.jwtSecret);

  const allowedOrigins = new Set(config.corsOrigins);
  app.use(
    cors({
      origin(requestOrigin, callback) {
        if (!requestOrigin) return callback(null, true);
        if (allowedOrigins.has(requestOrigin)) return callback(null, true);
        return callback(null, false);
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.use(express.json());

  app.get('/api/health', (req, res) =&gt; {
    res.json({ ok: true, service: 'labflow-lab6', env: config.nodeEnv });
  });

  app.get('/api/ready', (req, res) =&gt; {
    const connected = mongoose.connection.readyState === 1;
    if (!connected) {
      return res.status(503).json({ ready: false, db: 'disconnected' });
    }
    return res.json({ ready: true, db: 'connected' });
  });

  app.post('/api/auth/register', async (req, res) =&gt; {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password || String(password).length &lt; 6) {
      return res.status(400).json({ error: 'name, email, and password (min 6 chars) are required' });
    }
    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      name,
      email,
      password: passwordHash,
      role: 'STUDENT',
    });
    res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  });

  app.post('/api/auth/login', async (req, res) =&gt; {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }
    const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const matched = await bcrypt.compare(String(password), user.password);
    if (!matched) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: String(user._id), role: user.role, email: user.email },
      config.jwtSecret,
      { expiresIn: '2h' }
    );
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  });

  app.get('/api/auth/me', requireAuth, async (req, res) =&gt; {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ id: user._id, name: user.name, email: user.email, role: user.role });
  });

  app.get('/api/rooms', async (req, res) =&gt; {
    const rooms = await Room.find().sort({ code: 1 });
    res.json(rooms);
  });

  app.get('/api/rooms/:id', async (req, res) =&gt; {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ error: 'Room not found' });
    res.json(room);
  });

  app.post('/api/rooms', requireAuth, requireRole('ADMIN'), async (req, res) =&gt; {
    const { code, name, building, seats } = req.body || {};
    const room = await Room.create({ code, name, building, seats });
    res.status(201).json(room);
  });

  app.get('/api/bookings', requireAuth, async (req, res) =&gt; {
    const bookings = await Booking.find()
      .populate('room', 'code name building seats')
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });
    res.json(bookings);
  });

  app.post('/api/bookings', requireAuth, async (req, res) =&gt; {
    const { room, slot, purpose } = req.body || {};
    if (!room || !slot || !purpose) {
      return res.status(400).json({ error: 'room, slot, and purpose are required' });
    }
    const existingRoom = await Room.findById(room);
    if (!existingRoom) return res.status(404).json({ error: 'Room not found' });
    const created = await Booking.create({
      room: existingRoom._id,
      user: req.user.id,
      slot,
      purpose,
    });
    const populated = await Booking.findById(created._id)
      .populate('room', 'code name building seats')
      .populate('user', 'name email role');
    res.status(201).json(populated);
  });

  app.use((req, res) =&gt; {
    res.status(404).json({ error: &#96;Route not found: &#36;{req.method} &#36;{req.originalUrl}&#96; });
  });

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };</code></pre>

<p><strong>7. <code>frontend/src/api.js</code></strong> <em>(bản CommonJS rút gọn cho Node <code>verify.mjs</code> kiểm thử; khi chép sang dự án React Vite thật, đổi <code>module.exports = { createApiClient };</code> thành <code>export function createApiClient(...)</code> và đọc <code>import.meta.env.VITE_API_URL</code> thay vì <code>process.env.VITE_API_URL</code>)</em>:</p>
<pre><code class="language-javascript">// Clean CommonJS API client module for Node verification in this lab (no secrets, no hardcoded localhost:3000).
// In a real Vite React app: use ESM (export function createApiClient) and default baseUrl = import.meta.env.VITE_API_URL.
function resolveDefaultApiUrl() {
  if (typeof process !== 'undefined' &amp;&amp; process.env?.VITE_API_URL) {
    return process.env.VITE_API_URL;
  }
  return '';
}

function createApiClient({ baseUrl = resolveDefaultApiUrl(), fetchImpl = fetch } = {}) {
  const apiUrl = String(baseUrl || '').replace(/&#92;/+$/, '');
  if (!apiUrl) {
    throw new Error('VITE_API_URL (or baseUrl) is required for LabFlow API client');
  }

  async function request(path, { method = 'GET', token, body } = {}) {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = &#96;Bearer &#36;{token}&#96;;

    const res = await fetchImpl(&#96;&#36;{apiUrl}&#36;{path}&#96;, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const data = await res.json().catch(() =&gt; null);
    if (!res.ok) {
      const err = new Error(data?.error || &#96;HTTP &#36;{res.status}&#96;);
      err.status = res.status;
      err.details = data?.details || null;
      throw err;
    }
    return data;
  }

  return {
    getApiUrl: () =&gt; apiUrl,
    login: (email, password) =&gt; request('/api/auth/login', { method: 'POST', body: { email, password } }),
    listRooms: () =&gt; request('/api/rooms'),
    listBookings: (token) =&gt; request('/api/bookings', { token }),
    createBooking: (token, payload) =&gt; request('/api/bookings', { method: 'POST', token, body: payload }),
  };
}

module.exports = { createApiClient };</code></pre>

<p><strong>8. <code>scripts/smoke.js</code>:</strong></p>
<pre><code class="language-javascript">const assert = require('node:assert/strict');

const TARGET_URL = (process.env.TARGET_URL || &#96;http://127.0.0.1:&#36;{process.env.PORT || 9999}&#96;).replace(/&#92;/+$/, '');
const TAG = String(Date.now()).slice(-6);

async function call(path, opts = {}) {
  const res = await fetch(&#96;&#36;{TARGET_URL}&#36;{path}&#96;, opts);
  const json = await res.json().catch(() =&gt; null);
  return { status: res.status, json };
}

async function main() {
  console.log('=== Post-deploy Smoke Test ===');

  const health = await call('/api/health');
  assert.equal(health.status, 200, 'GET /api/health must return 200');
  assert.equal(health.json?.ok, true);
  console.log(&#96;OK [1] GET  /api/health   -&gt; &#36;{health.status} ok=&#36;{health.json.ok}&#96;);

  const ready = await call('/api/ready');
  assert.equal(ready.status, 200, 'GET /api/ready must return 200');
  assert.equal(ready.json?.db, 'connected');
  console.log(&#96;OK [2] GET  /api/ready    -&gt; &#36;{ready.status} db=&#36;{ready.json.db}&#96;);

  const rooms = await call('/api/rooms');
  assert.equal(rooms.status, 200, 'GET /api/rooms must return 200');
  assert.ok(Array.isArray(rooms.json) &amp;&amp; rooms.json.length &gt;= 1, 'rooms must be a non-empty array');
  console.log(&#96;OK [3] GET  /api/rooms    -&gt; &#36;{rooms.status} count=&#36;{rooms.json.length}&#96;);

  const unauthBookings = await call('/api/bookings');
  assert.equal(unauthBookings.status, 401, 'GET /api/bookings without token must return 401 (never 404)');
  console.log(&#96;OK [4] GET  /api/bookings (no token) -&gt; &#36;{unauthBookings.status} (route mounted, auth active — not 404!)&#96;);

  console.log('=== Defense Demo: Happy Path ===');
  const demoEmail = &#96;smoke-&#36;{TAG}@labflow.edu&#96;;
  const reg = await call('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Smoke Student', email: demoEmail, password: 'DemoPassword@123' }),
  });
  assert.equal(reg.status, 201, &#96;register expected 201, got &#36;{reg.status}&#96;);
  console.log(&#96;OK [5] POST /api/auth/register -&gt; &#36;{reg.status} role=&#36;{reg.json.role}&#96;);

  const login = await call('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: demoEmail, password: 'DemoPassword@123' }),
  });
  assert.equal(login.status, 200);
  assert.ok(login.json?.token);
  console.log(&#96;OK [6] POST /api/auth/login    -&gt; &#36;{login.status} token=eyJ...(3-part-jwt)&#96;);

  const created = await call('/api/bookings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: &#96;Bearer &#36;{login.json.token}&#96;,
    },
    body: JSON.stringify({
      room: rooms.json[0]._id,
      slot: '2026-12-22 09:00-11:00',
      purpose: 'Post-deploy smoke verification',
    }),
  });
  assert.equal(created.status, 201);
  console.log(&#96;OK [7] POST /api/bookings      -&gt; &#36;{created.status} room=&#36;{created.json.room.code}&#96;);

  const listed = await call('/api/bookings', {
    headers: { Authorization: &#96;Bearer &#36;{login.json.token}&#96; },
  });
  assert.equal(listed.status, 200);
  const top = listed.json[0];
  assert.ok(top.room?.code &amp;&amp; top.user?.email &amp;&amp; !('password' in top.user));
  console.log(&#96;OK [8] GET  /api/bookings      -&gt; &#36;{listed.status} populatedRoom=&#36;{top.room.code} hasPassword=&#36;{'password' in top.user}&#96;);

  console.log('=== Defense Demo: Error Path ===');
  const badBooking = await call('/api/bookings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: &#96;Bearer &#36;{login.json.token}&#96;,
    },
    body: JSON.stringify({}),
  });
  assert.equal(badBooking.status, 400);
  console.log(&#96;OK [9] POST /api/bookings {}   -&gt; &#36;{badBooking.status} error="&#36;{badBooking.json.error}"&#96;);

  const badId = await call('/api/rooms/not-a-valid-objectid');
  assert.equal(badId.status, 400);
  console.log(&#96;OK [10] GET /api/rooms/bad-id  -&gt; &#36;{badId.status} error="&#36;{badId.json.error}"&#96;);

  console.log('SMOKE TEST PASSED (10/10 checks green)');
}

main().catch((err) =&gt; {
  console.error('SMOKE TEST FAILED:', err.message);
  process.exit(1);
});</code></pre>

<p><strong>9. <code>docs/architecture-decision.md</code>:</strong></p>
<pre><code class="language-text"># Architecture Decision Record — Cloud Models (CLO7)

## 1. Cloud Models Comparison (Least -&gt; Most Ops Work)

| Model | What the provider manages | What you own | Typical providers | When to choose |
|---|---|---|---|---|
| **SaaS** (Software as a Service) | Everything (infra, runtime, backend, UI) | Configuration &amp; user data only | Gmail, Notion, GitHub | Standard business tool — never rebuild from scratch |
| **BaaS** (Backend as a Service) | Auth, database, file storage, push notifications, SDK/API | Frontend app + security rules + small cloud functions | Firebase, Supabase | Small apps, hackathons, MVPs where shipping speed beats backend control |
| **PaaS** (Platform as a Service) | OS, patching, TLS, auto-build, process restart, &#96;$PORT&#96; routing | Your backend source code (&#96;npm start&#96;, Express/Mongoose), env vars | Render, Railway, Heroku (paid since 2022) | Custom REST APIs, university projects, small-to-medium web teams |
| **IaaS** (Infrastructure as a Service) | Physical servers, virtualization, network fabric | OS updates, Docker, nginx reverse proxy, TLS, disk cleanup, backups | AWS EC2, DigitalOcean Droplet, VPS (e.g. &#96;cuongthai.com&#96;) | Multi-service stacks, strict cost control, custom runtime/networking |

## 2. Three Real Scenarios &amp; Chosen Model

- **Scenario A (48-hour hackathon MVP, 2 frontend devs, no custom server logic):** Choose **BaaS (Firebase or Supabase)**. You get ready-made authentication, real-time database, and file storage via SDK in minutes so two frontend developers can ship a working prototype inside the 48-hour hackathon window without writing an Express server. Trade-off: vendor lock-in and less flexibility for complex server-side workflows later.
- **Scenario B (FPTU SDN302 / SWP391 LabFlow project — custom Express + Mongoose API, PE/project demo):** Choose **PaaS (Render or Railway) + MongoDB Atlas**. The SDN302 rubric explicitly evaluates custom Express routing, Mongoose population (CLO5), and bcrypt/JWT auth (CLO6). PaaS runs &#96;npm start&#96; straight from GitHub, supplies &#96;$PORT&#96; and TLS automatically, and avoids spending days managing Linux/nginx. Trade-off: free-tier cold starts and higher per-service cost once a product grows to many services compared to a single VPS.
- **Scenario C (Growing production platform like &#96;cuongthai.com&#96; — Next.js + Express + PostgreSQL + Redis + R2, tight budget &amp; full control):** Choose **IaaS (VPS + Docker Compose + nginx behind Cloudflare) + object storage (Cloudflare R2)**. One 6 GB RAM VPS hosts multiple services predictably at flat monthly cost, while offloading static media to R2 avoids egress fees. Trade-off: you own image builds, post-deploy smoke tests, and weekly disk cleanup.</code></pre>

<p><strong>Output nghiệm thu đầy đủ đã chạy thật:</strong></p>
<div class="out">=== node verify.mjs ===
PASS [1] 12-factor config fails fast on missing vars &amp; reads process.env.PORT -&gt; port=4567 origins=2 failFast=true
PASS [2] Deploy hygiene: package.json start script, .gitignore, .env.example &amp; frontend bundle audit -&gt; auditIssues=0 start="node server.js"
PASS [3] Liveness (/api/health) and Readiness (/api/ready) report healthy MongoDB connection -&gt; health=200 ready=200 db=connected
PASS [4] CORS allows both dev (5173) and preview/prod (4173) origins including OPTIONS preflight -&gt; preflight4173=204 dev5173=200 vary=Origin
PASS [5] CORS rejects unknown origin (http://evil.example) without wildcard * or 500 crash -&gt; evilOriginStatus=200 acao=null (browser blocks read)
PASS [6] React API client reads configured baseUrl, sends Bearer JWT &amp; throws structured errors on !res.ok -&gt; unauthThrows=401 rooms=3 createdRoom=AL-201
PASS [7] Checklist Gate 4 (CLO6): Auth login issues valid JWT &amp; RBAC blocks STUDENT (403) on POST /api/rooms -&gt; adminLogin=200 studentPostRoom=403
PASS [8] Checklist Gate 1 &amp; 5: POST /api/rooms {} returns 400 (no empty doc), valid returns 201, duplicate code returns 409 -&gt; empty=400 created=201 duplicate=409
PASS [9] Checklist Gate 5: Invalid ObjectId returns 400 (CastError) &amp; production errorHandler hides stack -&gt; invalidId=400 prodHidesStack=true
PASS [10] Checklist Gate 3 (CLO5): GET /api/bookings requires auth (401) &amp; populates room + user without password -&gt; unauth=401 populatedRoom=AL-201 user=cuong@labflow.edu hasPassword=false
PASS [11] Checklist Gate 6: Post-deploy smoke test verifies routes (401 != 404) + happy &amp; error demo paths -&gt; smokeExit=0 ready+401+happyPath+errorPath=verified
PASS [12] CLO7 Cloud Architecture Decision doc covers SaaS -&gt; BaaS -&gt; PaaS -&gt; IaaS, 3 scenarios &amp; trade-offs -&gt; noTODO=true models=SaaS/BaaS/PaaS/IaaS scenarios=3 tradeoffs=3

Summary: 12/12 passed</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>Đóng gói LabFlow bằng Dockerfile multi-stage an toàn:</strong> Viết <code>Dockerfile</code> dùng ảnh <code>node:22-slim</code>, cài gói bằng <code>npm ci --omit=dev</code>, tạo <code>.dockerignore</code> loại trừ <code>.env</code> và <code>node_modules/</code>, và chạy bằng tài khoản không phải root (<code>USER node</code>). Kiểm tra lại bằng <code>docker history</code> để chắc chắn không có bí mật nào lọt vào tầng ảnh (xem thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-4-bi-mat-cau-hinh">Node.js 17.4</a>). <em>Đạt khi:</em> container khởi chạy qua <code>docker run -e PORT=9999 -e MONGODB_URI=... -e JWT_SECRET=...</code> và vượt qua <code>npm run smoke</code> từ máy chủ.</li>
<li><strong>Bổ sung timeout <code>AbortController</code> và tự đăng xuất khi gặp 401 trong <code>frontend/src/api.js</code>:</strong> Bọc <code>fetchImpl</code> bằng <code>AbortController</code> đặt hạn 8 giây (cực hữu ích khi gói miễn phí PaaS ngủ đông dậy chậm) và nhận callback <code>onUnauthorized</code> tự gọi mỗi khi back-end trả <code>401</code>. <em>Đạt khi:</em> server giả lập treo lâu bị ngắt với thông báo timeout rõ thay vì treo giao diện, và phản hồi <code>401</code> kích hoạt <code>onUnauthorized()</code> đúng một lần.</li>
<li><strong>Tự động hoá kiểm toán 6 cổng trong GitHub Actions CI:</strong> Tạo <code>.github/workflows/ci.yml</code> bật service container <code>mongo:7</code>, chạy <code>npm ci</code>, <code>npm run audit:config</code>, nạp dữ liệu mẫu, bật <code>server.js</code> nền rồi chạy <code>npm run verify</code> trên mọi Pull Request. <em>Đạt khi:</em> cố tình thêm một biến <code>VITE_SECRET</code> hoặc xoá validator là luồng kiểm PR tự báo đỏ chặn merge.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Lab này ứng với việc gì khi đi làm (OJT ở FPT Software / đồ án SWP391):</strong> Cuối mỗi sprint, kỹ sư back-end đều phải nối front-end React/Next.js với API Express trên môi trường staging, cấu hình biến môi trường trên nền tảng hosting hoặc Docker Compose, chạy smoke-test sau deploy, và bảo vệ lựa chọn kiến trúc (BaaS vs tự viết API trên PaaS vs VPS IaaS). Các lớp gia cố sâu hơn cho production như rate limit, Helmet và index MongoDB bạn sẽ học tiếp ở <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-2-production">Chương 8 — Gia cố production</a>.</p>
<ul>
<li><strong>Câu hỏi 1: &ldquo;Deploy staging báo xanh, <code>/health</code> trả 200, nhưng người dùng bấm đăng nhập lại dính 500. Em chẩn đoán và phòng tái diễn thế nào?&rdquo;</strong><br />
<em>Trả lời mẫu:</em> Em kiểm tra log server trước — với app Node/JWT, lỗi <code>secretOrPrivateKey must have a value</code> báo hiệu quên đặt <code>JWT_SECRET</code> trên dashboard của host (vì <code>.env</code> không được push theo Git). Để chặn triệt để, em kiểm toàn bộ biến môi trường bắt buộc fail-fast ngay trước <code>app.listen()</code>, thêm endpoint <code>/ready</code> kiểm DB, và chạy smoke-test sau deploy gọi thẳng các route nghiệp vụ thật.</li>
<li><strong>Câu hỏi 2: &ldquo;Trang React chỉ hiện <code>TypeError: Failed to fetch</code> khi gọi API Express, nhưng Postman gọi cùng URL lại chạy bình thường. Chuyện gì xảy ra?&rdquo;</strong><br />
<em>Trả lời mẫu:</em> Gần như chắc chắn là lỗi CORS — trình duyệt thực thi chính sách CORS còn Postman bỏ qua. Với request <code>POST</code> JSON có header <code>Authorization</code>, trình duyệt gửi một lượt tiền kiểm <code>OPTIONS</code> trước; nếu <code>Access-Control-Allow-Origin</code> của back-end không khớp chính xác origin của React (giao thức + tên miền + cổng), trình duyệt hủy request thật và giấu chi tiết khỏi JS (lý do thật nằm trong Console của DevTools).</li>
<li><strong>Câu hỏi 3: &ldquo;Khi nào nên chọn Firebase/Supabase (BaaS) thay vì tự xây Express API trên Render (PaaS) hay thuê VPS (IaaS)?&rdquo;</strong><br />
<em>Trả lời mẫu:</em> Chọn BaaS cho app nhỏ, hackathon hoặc MVP khi tốc độ ra mắt quan trọng hơn quyền kiểm soát (có sẵn Auth, DB, Storage qua SDK, đánh đổi là vendor lock-in). Chọn PaaS khi cần nghiệp vụ REST API tuỳ biến mà không muốn tốn công vận hành Linux/nginx. Chọn IaaS (VPS + Docker) khi chạy nhiều dịch vụ cùng lúc, cần chi phí cố định tối ưu và toàn quyền kiểm soát hạ tầng.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">12-Factor App (Cấu hình qua biến môi trường)</span><span class="v">Nguyên tắc giữ nguyên một bộ mã nguồn cho local, staging và production — chỉ thay đổi biến môi trường.</span></div>
<div class="kv"><span class="k">Fail-Fast Startup (Khởi động chết sớm khi sai)</span><span class="v">Kiểm tra các biến môi trường bắt buộc ngay lúc bật server và thoát mã 1 tức thì nếu thiếu, thay vì chờ nổ 500 lúc chạy thật.</span></div>
<div class="kv"><span class="k">Liveness vs Readiness (Sống vs Sẵn sàng)</span><span class="v"><code>/api/health</code> kiểm tiến trình Node còn sống; <code>/api/ready</code> kiểm các phụ thuộc như MongoDB đã nối và sẵn sàng nhận traffic chưa.</span></div>
<div class="kv"><span class="k">CORS Preflight (Tiền kiểm OPTIONS)</span><span class="v">Request dò đường trình duyệt gửi trước khi gửi POST JSON/Authorization khác nguồn gốc; nếu <code>Access-Control-Allow-Origin</code> lệch thì request thật bị hủy.</span></div>
<div class="kv"><span class="k">Frontend Bundle Leak (Rò bí mật vào gói JS)</span><span class="v">Đặt khoá bí mật vào biến <code>VITE_*</code> khiến Vite dán thẳng vào mã JavaScript công khai ai cũng đọc được trên DevTools.</span></div>
<div class="kv"><span class="k">Post-Deploy Smoke Test (Kiểm khói sau triển khai)</span><span class="v">Tập lệnh kiểm tự động chạy ngay sau khi deploy vào các route cốt lõi để bắt bản build cũ (<code>404</code>), hỏng auth hoặc mất DB ngay lập tức.</span></div>
<div class="kv"><span class="k">BaaS / PaaS / IaaS (Các tầng đám mây)</span><span class="v">Từ back-end làm sẵn (Firebase) → nền tảng chạy code quản lý sẵn (Render/Railway) → máy chủ ảo tự vận hành toàn bộ (EC2/VPS).</span></div>
<div class="kv"><span class="k">Graceful Shutdown (Tắt êm)</span><span class="v">Bắt tín hiệu <code>SIGTERM</code>/<code>SIGINT</code> để ngừng nhận kết nối mới, hoàn tất request đang dở và đóng kết nối MongoDB sạch sẽ khi deploy.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Không bao giờ gắn cứng cổng, URL CSDL hay khoá bí mật: luôn đọc <code>process.env.PORT</code>, kiểm biến môi trường fail-fast ngay lúc bật app, đặt <code>&quot;start&quot;: &quot;node server.js&quot;</code>, và giữ <code>.env</code>/<code>node_modules/</code> ngoài Git lẫn bài nộp PE.</li>
<li>Mã front-end React là mã công khai: chỉ dùng biến công khai như <code>VITE_API_URL</code>, gửi JWT qua <code>Authorization: Bearer</code>, kiểm <code>res.ok</code>, và liệt kê đủ origin hợp lệ trong <code>CORS_ORIGINS</code> ở back-end.</li>
<li>Vượt trọn 6 cổng Checklist Project trước khi bảo vệ: validation Mongoose chặt (<code>POST {}</code> trả <code>400</code>), error handler tập trung (<code>CastError</code> → <code>400</code>, trùng khoá → <code>409</code>, ẩn <code>stack</code> ở production), JWT/RBAC (CLO6), và <code>.populate()</code> sạch không rò mật khẩu (CLO5).</li>
<li>Đừng chỉ tin <code>/api/health</code>: luôn chạy smoke-test sau deploy kiểm route bảo vệ trả <code>401</code> (không phải <code>404</code>) và tập duyệt demo Happy Path trước, Error Path sau.</li>
<li>Chọn đúng tầng đám mây theo bài toán (CLO7): thang <code>SaaS → BaaS → PaaS → IaaS</code> là sự đánh đổi giữa tốc độ ra mắt với quyền kiểm soát và công sức vận hành.</li>
</ul>

<a class="link-card" href="https://github.com/expressjs/cors" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức middleware cors (Express)</span><span class="lc-sub">Tham khảo chuẩn về allowlist nhiều origin động, header Vary: Origin và xử lý preflight OPTIONS.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn Error Handling của Express 5</span><span class="lc-sub">Cách lỗi bất đồng bộ (async rejection) tự động đi tới error handler 4 tham số tập trung trên Express 5.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/validation.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Validation của Mongoose</span><span class="lc-sub">Định nghĩa required, enum, min/max để dữ liệu sai trả ValidationError gọn gàng thay vì lưu document rỗng.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/populate.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Populate của Mongoose</span><span class="lc-sub">Nối tham chiếu ObjectId kèm chọn trường (projection) để không bao giờ lộ trường nhạy cảm như password.</span></span>
</a>
<a class="link-card" href="https://github.com/auth0/node-jsonwebtoken" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu node-jsonwebtoken</span><span class="lc-sub">Lý do thiếu JWT_SECRET ném lỗi secretOrPrivateKey must have a value và cách ký/xác minh token an toàn.</span></span>
</a>
</div>
`,
};
