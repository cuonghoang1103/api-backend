/**
 * server-side-development-nodejs-express-mongodb — 🧪 Lab 8 — Production Hardening, MongoDB Aggregation & Indexes, Hono & NestJS / 🧪 Lab 8 — Gia cố production, Index & Aggregation MongoDB, Hono & NestJS
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-sdn302/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/sdn302-lab-8.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T22:27.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-sdn302/chay/sdn302-lab-8/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 8 — Production Hardening, MongoDB Aggregation & Indexes, Hono & NestJS|||🧪 Lab 8 — Gia cố production, Index & Aggregation MongoDB, Hono & NestJS",
  slug: "sdn302-lab-8",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay tái hiện và sửa 5 lỗ hổng production trên LabFlow Express (helmet, morgan, Zod strict chặn mass assignment, express-rate-limit + trust proxy, dọn trùng email trước khi tạo unique index để lên IXSCAN), thay vòng lặp Node bằng MongoDB Aggregation Pipeline ($match/$group/$lookup/$sort), xây dịch vụ Hono cho edge và sửa dịch vụ NestJS với DI (@Injectable) + ParseIntPipe (CLO2).",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Hands-on Lab 8 · Production Hardening, MongoDB Aggregation &amp; Indexes, Hono &amp; NestJS (CLO2)</span>
<h2>Harden LabFlow for Production, Fix Duplicate Indexes &amp; Aggregation, and Build Hono + NestJS Services</h2>
<p class="lead">An Express API that merely returns <code>200 OK</code> in local development breaks quickly in production: attackers brute-force login, forged fields slip past manual <code>if</code> checks, unindexed queries scan every document, and JavaScript loops pull entire collections into Node RAM. In this lab, you harden <strong>LabFlow</strong> for a real campus pilot (<code>helmet</code>, <code>morgan</code>, strict <strong>Zod</strong> boundary validation, <code>express-rate-limit</code> with <code>trust proxy</code>), survive the classic duplicate-email unique-index migration trap to prove <code>IXSCAN</code>, replace a broken JS report loop with a <strong>MongoDB Aggregation Pipeline</strong>, and build two CLO2 syllabus framework services side by side: <strong>Hono</strong> (edge-ready) and <strong>NestJS</strong> (structured DI + <code>ParseIntPipe</code>).</p>

<h3>🎬 Scenario</h3>
<p>After passing the 6-gate project audit in <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-lab-6">Lab 6</a>, your SWP391 team is preparing <strong>LabFlow</strong> for a real pilot across 500+ FPTU students. At the same time, your tech lead assigns a two-part engineering ticket before launch: <strong>(A) harden the Express + MongoDB backend for production traffic</strong> and <strong>(B) run a technical spike comparing Hono and NestJS (CLO2)</strong> on a small Room Directory service so the team knows when to pick each framework. When you inspect the starter codebase, <strong>six real issues</strong> show up immediately:</p>
<ul>
<li><strong>Gap 1 (Leaked stack &amp; missing security headers):</strong> <code>GET /api/health</code> still leaks <code>X-Powered-By: Express</code> and lacks <code>X-Content-Type-Options: nosniff</code> / <code>X-Frame-Options</code> because <code>helmet()</code> and <code>morgan()</code> are missing.</li>
<li><strong>Gap 2 (No boundary validation — mass assignment &amp; forged fees):</strong> <code>POST /api/bookings</code> only checks <code>if (!roomId)</code>. An attacker can send <code>{"hours": -5, "totalFee": 0, "role": "admin"}</code> and save a negative-hour, zero-fee booking straight into MongoDB!</li>
<li><strong>Gap 3 (No brute-force protection):</strong> Sending 6+ rapid wrong-password requests to <code>POST /api/auth/login</code> receives <code>401</code> every time with zero throttling (<code>429 Too Many Requests</code>), and <code>trust proxy</code> is unset for reverse proxies like nginx/Cloudflare.</li>
<li><strong>Gap 4 (Legacy duplicate emails &amp; COLLSCAN trap):</strong> Before anyone added <code>unique: true</code>, two records for <code>an.nguyen@fpt.edu.vn</code> were already inserted into <code>users</code>. Naively building a unique index crashes with <code>E11000 duplicate key error</code>, and both <code>users</code> and <code>bookings</code> queries run slow full collection scans (<code>COLLSCAN</code>).</li>
<li><strong>Gap 5 (Wrong report computed in Node RAM):</strong> <code>GET /api/reports/room-usage</code> loads every booking into JavaScript (including <code>cancelled</code> bookings!) and loops in RAM, returning raw <code>roomId</code> instead of joined room metadata from a MongoDB Aggregation Pipeline.</li>
<li><strong>Gap 6 (Broken Hono &amp; NestJS spike services):</strong> The Hono room service ignores <code>?building=</code> and returns <code>200 null</code> on <code>/rooms/abc</code>; the NestJS room service hardcodes data inside the controller (no <code>@Injectable()</code> DI) and omits <code>ParseIntPipe</code>, so route param <code>'1'</code> fails strict equality against number <code>1</code> and <code>/rooms/abc</code> never returns <code>400</code>!</li>
</ul>

<p><strong>Lessons practiced in this lab:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-17-19-nestjs-hono">Slot 17–19 — NestJS &amp; Hono (official slides, CLO2)</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-1-nestjs-hono">Lesson 8.1 — NestJS, Hono &amp; Aggregation Pipeline</a>, and <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-2-production">Lesson 8.2 — Production Hardening: env, validation, rate limit &amp; index</a>. <strong>Estimated time:</strong> 75–90 minutes.</p>

<div class="callout ok"><p><strong>Everyday analogies to lock in the concepts:</strong> (1) <strong>Validate at the boundary (Zod)</strong> = an airport security scanner at the terminal entrance — prohibited items (<code>hours: -5</code>, forged <code>totalFee: 0</code>, extra <code>role: "admin"</code>) are stopped at the gate so inside logic never has to search passengers twice. (2) <strong>Rate limiting (<code>express-rate-limit</code>)</strong> = an ATM PIN lockout — after 5 failed attempts in one minute, the machine locks you out (<code>429</code>) so a thief cannot spray automated password guesses. (3) <strong>MongoDB Index (<code>IXSCAN</code> vs <code>COLLSCAN</code>)</strong> = jumping straight to a term in a book&#39;s back index instead of flipping every single page from cover to cover. (4) <strong>Aggregation Pipeline</strong> = a warehouse assembly line — filter, group, attach room info, and sort <em>inside</em> MongoDB, then ship back only a 3-row summary instead of hauling an entire warehouse of raw records into Node RAM. (5) <strong>Express vs NestJS vs Hono</strong> = three vehicles: Express is a nimble custom motorbike (fastest under an 85-minute PE clock), NestJS is a standardized company bus with fixed seatbelts and rules (built for large multi-developer teams), and Hono is an ultra-light electric scooter made to zip right at the edge (Cloudflare Workers, Deno, Bun, Node).</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Layer 1</span><span class="lz-t">Trust Proxy &amp; Helmet</span><span class="lz-d">Reads real client IP behind nginx/Cloudflare, sets <code>nosniff</code>/<code>SAMEORIGIN</code>, hides <code>X-Powered-By</code>, logs via <code>morgan</code>.</span></div>
<div class="lz-step"><span class="lz-k">Layer 2</span><span class="lz-t">Rate Limiter (429)</span><span class="lz-d"><code>express-rate-limit</code> caps <code>/api/auth/login</code> at 5 attempts/min per IP and emits standard <code>RateLimit</code> headers.</span></div>
<div class="lz-step"><span class="lz-k">Layer 3</span><span class="lz-t">Zod Strict Boundary</span><span class="lz-d">Rejects negative hours, bad emails, and unknown fields (<code>role</code>, <code>totalFee</code>) with structured <code>400</code> errors before hitting DB.</span></div>
<div class="lz-step"><span class="lz-k">Layer 4</span><span class="lz-t">MongoDB IXSCAN &amp; Pipeline</span><span class="lz-d">Deduplicates legacy emails, builds unique + compound indexes, and runs <code>$match → $group → $lookup → $sort</code> in DB.</span></div>
<div class="lz-step"><span class="lz-k">Layer 5</span><span class="lz-t">Hono &amp; NestJS (CLO2)</span><span class="lz-d">Runs the same Room Directory on Hono (edge-ready <code>Context c</code>) and NestJS (<code>@Injectable</code> DI + <code>ParseIntPipe</code>).</span></div>
</div>

<div class="note-ct"><p><strong>Real production context from <code>cuongthai.com</code>:</strong> In production, <code>cuongthai.com</code> runs behind <strong>Cloudflare (DNS + proxy) → nginx → Docker Compose (Express + TypeScript)</strong> and defends its AI endpoints with <strong>per-minute, per-day, and per-IP rate limiting</strong> against prompt spam. That architecture is why configuring <code>trust proxy</code> to the exact hop count (<code>1</code> behind a single nginx proxy, or <code>2</code> behind Cloudflare → nginx as on <code>cuongthai.com</code>) matters so much: without it behind a reverse proxy, Express sees every user as <code>127.0.0.1</code>, so one abusive client tripping the rate limiter accidentally locks out every legitimate visitor! For deeper dives later, see <a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2 — Boundary Validation</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 — Rate Limiting &amp; Proxy Trap</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4 — Redis Rate Limit</a>.</p></div>

<h3>🎯 Goals and done-when</h3>
<p>After finishing this lab, you will be able to say:</p>
<ul>
<li>I can harden an Express 5 API with fail-fast environment config (<code>config/env.js</code> + <code>.env</code> in <code>.gitignore</code>), <code>helmet</code>, <code>morgan</code>, <code>app.set('trust proxy', 1)</code>, strict <strong>Zod</strong> boundary validation middleware (blocking mass assignment), and <code>express-rate-limit</code> returning <code>429</code> + <code>RateLimit</code> headers.</li>
<li>I can safely add a <code>unique</code> index to a legacy MongoDB collection that already contains duplicate rows (deduplicate first, then <code>syncIndexes()</code>), add a compound index, and prove <code>IXSCAN</code> using <code>explain('executionStats')</code>.</li>
<li>I can write a multi-stage <strong>MongoDB Aggregation Pipeline</strong> (<code>$match</code>, <code>$group</code>, <code>$lookup</code>, <code>$unwind</code>, <code>$project</code>, <code>$sort</code>) to compute reports inside MongoDB instead of pulling all documents into Node.</li>
<li>I can build working REST endpoints in both <strong>Hono</strong> (<code>Context c</code>, <code>c.req.query</code>, <code>c.req.param</code>, <code>c.json</code>) and <strong>NestJS</strong> (<code>@Module</code>, <code>@Controller</code>, <code>@Injectable</code> constructor DI, <code>ParseIntPipe</code>, <code>NotFoundException</code>) and justify choosing between Express, NestJS, and Hono for real projects (CLO2).</li>
</ul>

<div class="callout ok"><p><strong>Done when (whole lab):</strong></p><ul>
<li><code>npm run seed &amp;&amp; npm run fix:indexes</code> deduplicates 1 legacy user, builds both indexes without <code>E11000</code>, and reports <code>stage=IXSCAN</code> for both <code>users</code> and <code>bookings</code>.</li>
<li><code>GET /api/health</code> sets <code>x-content-type-options: nosniff</code> and hides <code>x-powered-by</code>; invalid/mass-assignment <code>POST /api/bookings</code> returns <code>400</code> with <code>details[]</code>; 6 rapid failed logins return <code>[401, 401, 401, 401, 401, 429]</code>.</li>
<li><code>GET /api/reports/room-usage</code> returns confirmed-only totals via Aggregation Pipeline sorted by revenue (<code>LAB-B201: 600</code>, <code>LAB-A101: 500</code>, <code>LAB-A102: 160</code>).</li>
<li>Both Hono (<code>:4001</code>) and NestJS (<code>:4002</code>) pass <code>200</code>/<code>400</code>/<code>404</code>/<code>201</code> checks, including NestJS <code>ParseIntPipe</code> rejecting <code>/rooms/abc</code> with <code>400</code>.</li>
<li><code>npm run verify</code> prints <strong><code>Summary: 13/13 passed</code></strong> twice in a row with zero errors and <code>docs/framework-choice.md</code> has zero <code>TODO</code>s.</li>
</ul></div>

<h3>🧰 Setup</h3>
<p><strong>Prerequisites:</strong> Node.js 22 LTS or newer, MongoDB 7 running locally (Docker <code>docker run -d --name sdn-mongo -p 127.0.0.1:27017:27017 mongo:7</code>, MongoDB Community Server, or MongoDB Atlas free tier), <code>mongosh</code>, and <code>curl</code> / Postman. <strong>Windows users:</strong> run the bash setup and <code>curl</code> commands inside <strong>Git Bash</strong> or <strong>WSL</strong> so <code>mkdir -p</code>, heredocs (<code>cat &gt; ... &lt;&lt; 'EOF'</code>), and line continuations work identically. <em>Measured on the authoring machine (macOS arm64, Node v26.8.1, MongoDB 7.0.48, Express 5.3.0, Mongoose 9.11.4, Zod 4.6.7, Helmet 8.3.0, express-rate-limit 8.7.3, Morgan 1.12.1, Hono 4.13.17, @hono/node-server 2.1.6, NestJS 12.4.0, tsx 4.23.15) — timings and random IDs/reset seconds on your machine will differ.</em> <strong>Note on ports &amp; masked outputs:</strong> the authoring machine ran MongoDB, Express, Hono, and NestJS on isolated temporary ports and masked dynamic IDs/timers (<code>&lt;id&gt;</code>, <code>&lt;sec&gt;</code>) for stable outputs; on your machine, use MongoDB <code>27017</code>, Express <code>9999</code> (FPTU PE port), Hono <code>4001</code>, and NestJS <code>4002</code>.</p>

<div class="callout warn"><p><strong>Express 5, Zod 4 &amp; NestJS runner notes:</strong> (1) On <strong>Express 5.3</strong>, rejected promises from <code>async</code> route handlers flow automatically to the error handler (on Express 4, wrap handlers in <code>try/catch</code> and call <code>next(err)</code>). (2) In this lab we run the single-file NestJS TypeScript service via <code>tsx --tsconfig services/nestjs-rooms/tsconfig.json</code> so it boots in under a second with zero scaffolding; in a full enterprise repo you scaffold with <code>npx @nestjs/cli new my-app</code> and generate modules with <code>nest g module|controller|service rooms</code>. (3) Remember the FPTU PE rule: keep <code>.env</code> and <code>node_modules/</code> in <code>.gitignore</code> and never zip them into submissions.</p></div>

<p><strong>Step 1 — Generate the complete starter project locally.</strong> Run this single bash block in an empty workspace folder to create <code>labflow-lab8/</code> with all 18 starter files (containing the intentional bugs to diagnose and fix) plus <code>verify.mjs</code>:</p>
<pre><code class="language-bash">mkdir -p labflow-lab8/config labflow-lab8/models labflow-lab8/schemas labflow-lab8/middlewares labflow-lab8/scripts labflow-lab8/services/hono-rooms labflow-lab8/services/nestjs-rooms labflow-lab8/docs
cd labflow-lab8

cat &gt; .env.example &lt;&lt; 'EOF'
PORT=9999
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/labflow_lab8
DEMO_LOGIN_PASSWORD=LabFlow2026!
LOGIN_RATE_LIMIT_MAX=5
HONO_PORT=4001
NEST_PORT=4002
EOF

cat &gt; .gitignore &lt;&lt; 'EOF'
node_modules/
.env
*.log
EOF

cat &gt; package.json &lt;&lt; 'EOF'
{
  "name": "labflow-lab8",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "seed": "node --env-file=.env seed.js",
    "fix:indexes": "node --env-file=.env scripts/fix-indexes.js",
    "start": "node --env-file=.env server.js",
    "start:hono": "node --env-file=.env services/hono-rooms/server.js",
    "start:nest": "tsx --tsconfig services/nestjs-rooms/tsconfig.json services/nestjs-rooms/app.ts",
    "verify": "node --env-file=.env verify.mjs"
  },
  "dependencies": {
    "@hono/node-server": "^2.1.6",
    "@nestjs/common": "^12.4.0",
    "@nestjs/core": "^12.4.0",
    "@nestjs/platform-express": "^12.4.0",
    "express": "^5.3.0",
    "express-rate-limit": "^8.7.3",
    "helmet": "^8.3.0",
    "hono": "^4.13.17",
    "mongoose": "^9.11.4",
    "morgan": "^1.12.1",
    "reflect-metadata": "^0.2.2",
    "rxjs": "^7.8.2",
    "zod": "^4.6.7"
  },
  "devDependencies": {
    "tsx": "^4.23.15",
    "typescript": "^7.0.2"
  }
}
EOF

cat &gt; config/env.js &lt;&lt; 'EOF'
// config/env.js — fail-fast environment configuration
function loadConfig(env = process.env) {
  const missing = [];
  if (!env.MONGODB_URI) missing.push('MONGODB_URI');
  if (!env.DEMO_LOGIN_PASSWORD) missing.push('DEMO_LOGIN_PASSWORD');

  if (missing.length &gt; 0) {
    throw new Error(&#96;Missing required environment variables: &#36;{missing.join(', ')}&#96;);
  }

  const port = Number(env.PORT || 9999);
  const loginRateLimitMax = Number(env.LOGIN_RATE_LIMIT_MAX || 5);
  if (!Number.isInteger(port) || port &lt; 1 || port &gt; 65535) {
    throw new Error(&#96;Invalid PORT: &#36;{env.PORT}&#96;);
  }
  if (!Number.isInteger(loginRateLimitMax) || loginRateLimitMax &lt; 1) {
    throw new Error(&#96;Invalid LOGIN_RATE_LIMIT_MAX: &#36;{env.LOGIN_RATE_LIMIT_MAX}&#96;);
  }

  return {
    port,
    nodeEnv: env.NODE_ENV || 'development',
    mongoUri: env.MONGODB_URI,
    loginRateLimitMax,
    demoLoginPassword: env.DEMO_LOGIN_PASSWORD,
  };
}

module.exports = { loadConfig };
EOF

cat &gt; models/User.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

// TODO (Task 3): Add unique: true and index: true to email AFTER deduplicating existing users
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
EOF

cat &gt; models/Room.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    building: { type: String, required: true, trim: true },
    seats: { type: Number, required: true, min: 1 },
    hourlyRate: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
EOF

cat &gt; models/Booking.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    hours: { type: Number, required: true },
    totalFee: { type: Number, required: true },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
    purpose: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

// TODO (Task 3): Add compound index { status: 1, roomId: 1 } to accelerate filtered reports &amp; queries

module.exports = mongoose.model('Booking', bookingSchema);
EOF

cat &gt; schemas/booking.schema.js &lt;&lt; 'EOF'
// TODO (Task 2): Define strict Zod schemas for createBookingSchema and loginSchema
// - createBookingSchema: roomId (24-char hex ObjectId), userId (24-char hex ObjectId),
//   hours (integer 1..8), purpose (string min 3..120), .strict() to reject unknown fields like role/totalFee
// - loginSchema: email (valid email), password (string min 6), .strict()

module.exports = {
  createBookingSchema: null,
  loginSchema: null,
};
EOF

cat &gt; middlewares/validate.js &lt;&lt; 'EOF'
// TODO (Task 2): Validate req.body at the boundary using schema.safeParse(req.body)
// On failure: return 400 with { error: 'Validation failed', details: [...] }
// On success: assign req.body = result.data and call next()
function validateBody(schema) {
  return (req, res, next) =&gt; {
    // BUG: Skips schema validation completely!
    void schema;
    next();
  };
}

module.exports = { validateBody };
EOF

cat &gt; app.js &lt;&lt; 'EOF'
const express = require('express');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');
const { validateBody } = require('./middlewares/validate');
const { createBookingSchema, loginSchema } = require('./schemas/booking.schema');

function createApp(config) {
  const app = express();

  // TODO (Task 2):
  // 1) app.set('trust proxy', 1) for 1 proxy hop (e.g. nginx; use 2 behind Cloudflare -&gt; nginx)
  // 2) app.use(helmet()) to set security headers &amp; hide X-Powered-By
  // 3) app.use(morgan('tiny')) (skip when config.nodeEnv === 'test' or silent flag)
  app.use(express.json({ limit: '100kb' }));

  // TODO (Task 2): Add express-rate-limit middleware on /api/auth/login
  // limit: config.loginRateLimitMax (default 5 per 60s), standardHeaders: 'draft-8', legacyHeaders: false

  app.get('/api/health', (req, res) =&gt; {
    res.json({ status: 'ok', service: 'labflow-api' });
  });

  // Demo login endpoint for practicing boundary validation + brute-force rate limiting
  app.post('/api/auth/login', validateBody(loginSchema), async (req, res) =&gt; {
    const { email, password } = req.body || {};
    const user = await User.findOne({ email: String(email || '').toLowerCase() }).lean();
    // Demo only: in production, store &amp; compare a bcrypt password hash (never plain text)
    if (!user || password !== config.demoLoginPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    res.json({ ok: true, email: user.email, role: user.role });
  });

  app.get('/api/users/by-email', async (req, res) =&gt; {
    const email = String(req.query.email || '').toLowerCase().trim();
    if (!email) return res.status(400).json({ error: 'email query is required' });
    const user = await User.findOne({ email }).lean();
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  });

  app.post('/api/users', async (req, res) =&gt; {
    const user = await User.create({
      name: req.body.name,
      email: req.body.email,
      role: 'student',
    });
    res.status(201).json(user);
  });

  app.get('/api/rooms', async (req, res) =&gt; {
    const rooms = await Room.find().sort({ code: 1 }).lean();
    res.json(rooms);
  });

  // BUG (Task 2): No Zod boundary validation — negative hours, extra fields, or forged totalFee slip through!
  app.post('/api/bookings', validateBody(createBookingSchema), async (req, res) =&gt; {
    const { roomId, userId, hours, purpose } = req.body || {};
    if (!roomId) return res.status(400).json({ error: 'roomId required' });
    const room = await Room.findById(roomId).lean();
    if (!room) return res.status(404).json({ error: 'Room not found' });
    const booking = await Booking.create({
      roomId,
      userId,
      hours,
      totalFee: req.body.totalFee ?? room.hourlyRate * hours,
      status: 'confirmed',
      purpose: purpose || '',
    });
    res.status(201).json(booking);
  });

  // TODO (Task 3): Replace naive JS loop with MongoDB Aggregation Pipeline
  // ($match status='confirmed' -&gt; $group by roomId -&gt; $lookup rooms -&gt; $unwind -&gt; $project -&gt; $sort)
  app.get('/api/reports/room-usage', async (req, res) =&gt; {
    // BUG: Loads ALL bookings (including cancelled!) into Node RAM and skips room lookup
    const all = await Booking.find().lean();
    const map = new Map();
    for (const b of all) {
      const key = String(b.roomId);
      const cur = map.get(key) || { roomId: key, bookingCount: 0, totalHours: 0, totalRevenue: 0 };
      cur.bookingCount += 1;
      cur.totalHours += b.hours;
      cur.totalRevenue += b.totalFee;
      map.set(key, cur);
    }
    res.json([...map.values()]);
  });

  app.use((err, req, res, next) =&gt; {
    void next;
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Duplicate key conflict' });
    }
    if (err.name === 'CastError' || err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: config.nodeEnv === 'production' ? 'Internal server error' : err.message });
  });

  return app;
}

module.exports = { createApp };
EOF

cat &gt; server.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');
const { loadConfig } = require('./config/env');
const { createApp } = require('./app');

async function main() {
  const config = loadConfig();
  await mongoose.connect(config.mongoUri);
  const app = createApp(config);
  const server = app.listen(config.port, () =&gt; {
    console.log(&#96;LabFlow API listening on port &#36;{config.port}&#96;);
  });

  const shutdown = async () =&gt; {
    server.close(async () =&gt; {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) =&gt; {
  console.error('Startup failed:', err.message);
  process.exit(1);
});
EOF

cat &gt; seed.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');
const { loadConfig } = require('./config/env');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

async function seed() {
  const config = loadConfig();
  await mongoose.connect(config.mongoUri, { autoIndex: false });

  // Drop existing collections so seed starts from the same legacy production snapshot
  for (const col of ['users', 'rooms', 'bookings']) {
    try {
      await mongoose.connection.db.dropCollection(col);
    } catch {
      // Ignore NamespaceNotFound
    }
  }

  const rooms = await Room.insertMany([
    { code: 'LAB-A101', name: 'AI &amp; IoT Lab', building: 'Alpha', seats: 30, hourlyRate: 100 },
    { code: 'LAB-A102', name: 'Networks Lab', building: 'Alpha', seats: 24, hourlyRate: 80 },
    { code: 'LAB-B201', name: 'Robotics Lab', building: 'Beta', seats: 20, hourlyRate: 120 },
  ]);

  // Insert raw documents into users collection to simulate legacy DB with duplicate email BEFORE unique index
  const userInsert = await User.collection.insertMany([
    { name: 'An Nguyen', email: 'an.nguyen@fpt.edu.vn', role: 'student', createdAt: new Date('2026-09-01T08:00:00Z'), updatedAt: new Date('2026-09-01T08:00:00Z') },
    { name: 'An Nguyen (Duplicate)', email: 'an.nguyen@fpt.edu.vn', role: 'student', createdAt: new Date('2026-09-02T09:00:00Z'), updatedAt: new Date('2026-09-02T09:00:00Z') },
    { name: 'Binh Tran', email: 'binh.tran@fpt.edu.vn', role: 'student', createdAt: new Date('2026-09-03T10:00:00Z'), updatedAt: new Date('2026-09-03T10:00:00Z') },
    { name: 'Chi Le', email: 'chi.le@fpt.edu.vn', role: 'admin', createdAt: new Date('2026-09-04T11:00:00Z'), updatedAt: new Date('2026-09-04T11:00:00Z') },
  ]);

  const userIds = Object.values(userInsert.insertedIds);
  const [roomA101, roomA102, roomB201] = rooms;

  await Booking.insertMany([
    { roomId: roomA101._id, userId: userIds[0], hours: 2, totalFee: 200, status: 'confirmed', purpose: 'IoT sensor calibration' },
    { roomId: roomA101._id, userId: userIds[2], hours: 3, totalFee: 300, status: 'confirmed', purpose: 'Edge ML inference lab' },
    { roomId: roomA101._id, userId: userIds[2], hours: 4, totalFee: 400, status: 'cancelled', purpose: 'Cancelled workshop' },
    { roomId: roomB201._id, userId: userIds[0], hours: 3, totalFee: 360, status: 'confirmed', purpose: 'ROS2 arm testing' },
    { roomId: roomB201._id, userId: userIds[3], hours: 2, totalFee: 240, status: 'confirmed', purpose: 'Robot competition prep' },
    { roomId: roomA102._id, userId: userIds[2], hours: 2, totalFee: 160, status: 'confirmed', purpose: 'Cisco VLAN lab' },
    { roomId: roomA102._id, userId: userIds[0], hours: 3, totalFee: 240, status: 'cancelled', purpose: 'Cancelled packet capture' },
  ]);

  console.log(&#96;Seeded: rooms=&#36;{rooms.length}, users=&#36;{userIds.length} (includes 1 duplicate email), bookings=7 (5 confirmed, 2 cancelled)&#96;);
  await mongoose.disconnect();
}

seed().catch((err) =&gt; {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
EOF

cat &gt; scripts/fix-indexes.js &lt;&lt; 'EOF'
// TODO (Task 3):
// 1. Find duplicate emails in users collection using User.aggregate()
// 2. Delete duplicate user docs (keep earliest createdAt per email)
// 3. Call User.syncIndexes() and Booking.syncIndexes()
// 4. Run explain('executionStats') for User.findOne({ email }) and Booking.find({ status: 'confirmed', roomId })
const mongoose = require('mongoose');
const { loadConfig } = require('../config/env');
const User = require('../models/User');
const Booking = require('../models/Booking');

function findWinningStage(plan) {
  if (!plan) return 'UNKNOWN';
  if (plan.stage === 'IXSCAN' || plan.stage === 'COLLSCAN') return plan.stage;
  return findWinningStage(plan.inputStage || (plan.inputStages &amp;&amp; plan.inputStages[0]));
}

async function main() {
  const config = loadConfig();
  await mongoose.connect(config.mongoUri, { autoIndex: false });

  // BUG: Tries to create unique index on email WITHOUT deduplicating existing rows first!
  try {
    await User.collection.createIndex({ email: 1 }, { unique: true });
    console.log('User email unique index created');
  } catch (err) {
    const cause = err.message.includes(':: caused by :: ') ? err.message.split(':: caused by :: ').pop() : err.message;
    console.log(&#96;Index build FAILED (code=&#36;{err.code}): &#36;{cause}&#96;);
  }

  const userExp = await User.find({ email: 'an.nguyen@fpt.edu.vn' }).explain('executionStats');
  const bookingExp = await Booking.find({ status: 'confirmed' }).explain('executionStats');
  console.log(
    &#96;User query plan: stage=&#36;{findWinningStage(userExp.queryPlanner.winningPlan)}, totalDocsExamined=&#36;{userExp.executionStats.totalDocsExamined}&#96;
  );
  console.log(
    &#96;Booking query plan: stage=&#36;{findWinningStage(bookingExp.queryPlanner.winningPlan)}, totalDocsExamined=&#36;{bookingExp.executionStats.totalDocsExamined}&#96;
  );

  await mongoose.disconnect();
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; services/hono-rooms/server.js &lt;&lt; 'EOF'
// services/hono-rooms/server.js — Hono edge-ready microservice (CLO2)
const { Hono } = require('hono');
const { serve } = require('@hono/node-server');

const rooms = [
  { id: 1, code: 'LAB-A101', name: 'AI &amp; IoT Lab', building: 'Alpha', seats: 30 },
  { id: 2, code: 'LAB-A102', name: 'Networks Lab', building: 'Alpha', seats: 24 },
  { id: 3, code: 'LAB-B201', name: 'Robotics Lab', building: 'Beta', seats: 20 },
];

const app = new Hono();

app.get('/health', (c) =&gt; c.text('ok'));

// TODO (Task 4): Filter rooms by optional query param c.req.query('building') (case-insensitive)
app.get('/rooms', (c) =&gt; {
  return c.json(rooms);
});

// TODO (Task 4): Validate c.req.param('id') is a positive integer -&gt; 400 if invalid, 404 if not found
app.get('/rooms/:id', (c) =&gt; {
  const id = Number(c.req.param('id'));
  const found = rooms.find((r) =&gt; r.id === id);
  return c.json(found || null);
});

// TODO (Task 4): Implement POST /rooms validating code/name/building/seats and returning 201

const port = Number(process.env.HONO_PORT || 4001);
const server = serve({ fetch: app.fetch, port }, () =&gt; {
  console.log(&#96;Hono rooms service listening on port &#36;{port}&#96;);
});

process.on('SIGINT', () =&gt; server.close(() =&gt; process.exit(0)));
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));
EOF

cat &gt; services/nestjs-rooms/tsconfig.json &lt;&lt; 'EOF'
{
  "compilerOptions": {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "target": "ES2022",
    "module": "commonjs",
    "strict": false
  }
}
EOF

cat &gt; services/nestjs-rooms/app.ts &lt;&lt; 'EOF'
// services/nestjs-rooms/app.ts — NestJS structured microservice (CLO2)
import 'reflect-metadata';
import { Controller, Get, Module, Param } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

interface RoomItem {
  id: number;
  code: string;
  name: string;
  building: string;
  seats: number;
}

// TODO (Task 5):
// 1. Extract data access into an @Injectable() RoomsService and register it in @Module({ providers: [RoomsService] })
// 2. Inject RoomsService into RoomsController via constructor(private readonly roomsService: RoomsService)
// 3. Add @Param('id', ParseIntPipe) on @Get(':id') so route param string is converted/validated to integer (400 on 'abc')
// 4. Throw NotFoundException when room id does not exist (404)
// 5. Add @Get() with @Query('building') filtering and @Post() with @Body() returning 201

@Controller('rooms')
class RoomsController {
  private readonly rooms: RoomItem[] = [
    { id: 1, code: 'LAB-A101', name: 'AI &amp; IoT Lab', building: 'Alpha', seats: 30 },
    { id: 2, code: 'LAB-A102', name: 'Networks Lab', building: 'Alpha', seats: 24 },
    { id: 3, code: 'LAB-B201', name: 'Robotics Lab', building: 'Beta', seats: 20 },
  ];

  @Get()
  findAll() {
    return this.rooms;
  }

  // BUG: Route param is a STRING at runtime ('1' !== 1), and missing ParseIntPipe means '/rooms/abc' does NOT return 400!
  @Get(':id')
  findOne(@Param('id') id: any) {
    const room = this.rooms.find((r) =&gt; r.id === id);
    return room || { error: 'not found (bug: string param)' };
  }
}

@Module({
  controllers: [RoomsController],
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { logger: false });
  const port = Number(process.env.NEST_PORT || 4002);
  await app.listen(port);
  console.log(&#96;NestJS rooms service listening on port &#36;{port}&#96;);
}

bootstrap();
EOF

cat &gt; docs/framework-choice.md &lt;&lt; 'EOF'
# Architecture Decision Record — Choosing Express vs NestJS vs Hono (CLO2)

## 1. Framework Comparison Table

| Framework | Runtime &amp; Footprint | Structure &amp; DI | Best Fit | Main Cost / Trade-off |
|---|---|---|---|---|
| Express | TODO | TODO | TODO | TODO |
| NestJS | TODO | TODO | TODO | TODO |
| Hono | TODO | TODO | TODO | TODO |

## 2. Real Engineering Scenarios

### Scenario A — FPTU 85-Minute Practical Exam or Small 3-Resource Internal Tool
- **Recommended framework:** TODO
- **Why (tied to scenario):** TODO
- **Trade-off:** TODO

### Scenario B — Campus Lab Availability Widget &amp; Edge Proxy on Cloudflare Workers
- **Recommended framework:** TODO
- **Why (tied to scenario):** TODO
- **Trade-off:** TODO

### Scenario C — 15-Developer Enterprise ERP Backend (20+ Modules, Multi-Team Codebase)
- **Recommended framework:** TODO
- **Why (tied to scenario):** TODO
- **Trade-off:** TODO
EOF

cat &gt; verify.mjs &lt;&lt; 'EOF'
import fs from 'node:fs';
import path from 'node:path';
import { randomInt } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const mongoose = require('mongoose');

const BASE_URL = process.env.BASE_URL || &#96;http://127.0.0.1:&#36;{process.env.PORT || 9999}&#96;;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab8';
const ROOT = path.dirname(fileURLToPath(import.meta.url));

function randomTestIp() {
  return &#96;198.18.&#36;{randomInt(1, 255)}.&#36;{randomInt(1, 255)}&#96;;
}

function findWinningStage(plan) {
  if (!plan) return 'UNKNOWN';
  if (plan.stage === 'IXSCAN' || plan.stage === 'COLLSCAN') return plan.stage;
  return findWinningStage(plan.inputStage || (plan.inputStages &amp;&amp; plan.inputStages[0]));
}

async function waitForHttp(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() &lt; deadline) {
    try {
      const res = await fetch(url);
      if (res.status &gt; 0) return true;
    } catch {
      // retry
    }
    await new Promise((r) =&gt; setTimeout(r, 200));
  }
  throw new Error(&#96;Service did not become ready at &#36;{url}&#96;);
}

function spawnService(cmd, args, env) {
  const child = spawn(cmd, args, { cwd: ROOT, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  let errLog = '';
  child.stderr.on('data', (d) =&gt; { errLog += d.toString(); });
  child.getErr = () =&gt; errLog;
  return child;
}

async function main() {
  const spawned = [];
  let passed = 0;
  const total = 13;

  const check = async (idx, name, fn) =&gt; {
    try {
      const detail = await fn();
      passed++;
      console.log(&#96;[PASS] [&#36;{idx}/&#36;{total}] &#36;{name}&#36;{detail ? ' — ' + detail : ''}&#96;);
    } catch (err) {
      console.log(&#96;[FAIL] [&#36;{idx}/&#36;{total}] &#36;{name} — &#36;{err.message}&#96;);
    }
  };

  try {
    await mongoose.connect(MONGODB_URI, { autoIndex: false });
    const db = mongoose.connection.db;

    let honoUrl = process.env.HONO_URL || '';
    let nestUrl = process.env.NEST_URL || '';

    if (!honoUrl) {
      const honoPort = Number(process.env.HONO_TEST_PORT || 4011);
      const child = spawnService(process.execPath, ['services/hono-rooms/server.js'], { HONO_PORT: String(honoPort) });
      spawned.push(child);
      honoUrl = &#96;http://127.0.0.1:&#36;{honoPort}&#96;;
      await waitForHttp(&#96;&#36;{honoUrl}/health&#96;);
    }

    if (!nestUrl) {
      const nestPort = Number(process.env.NEST_TEST_PORT || 4012);
      const tsxCli = path.join(path.dirname(require.resolve('tsx/package.json')), 'dist/cli.mjs');
      const child = spawnService(
        process.execPath,
        [tsxCli, '--tsconfig', 'services/nestjs-rooms/tsconfig.json', 'services/nestjs-rooms/app.ts'],
        { NEST_PORT: String(nestPort) }
      );
      spawned.push(child);
      nestUrl = &#96;http://127.0.0.1:&#36;{nestPort}&#96;;
      await waitForHttp(&#96;&#36;{nestUrl}/rooms&#96;);
    }

    // [1] Fail-fast env config, .gitignore (.env) &amp; no hardcoded password
    await check(1, 'Fail-fast env config, .gitignore (.env) &amp; no hardcoded password', async () =&gt; {
      const { loadConfig } = require(path.join(ROOT, 'config/env.js'));
      let failedFast = false;
      try {
        loadConfig({});
      } catch (e) {
        failedFast = e.message.includes('Missing required environment variables') &amp;&amp; e.message.includes('MONGODB_URI');
      }
      if (!failedFast) throw new Error('loadConfig({}) must throw Missing required environment variables');
      const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
      if (!/^&#92;.env&#92;s*$/m.test(gitignore)) throw new Error('.gitignore must ignore .env');
      const appSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
      if (appSrc.includes('LabFlow2026!')) throw new Error('app.js must not hardcode LabFlow2026!');
      if (!appSrc.includes('config.demoLoginPassword')) throw new Error('app.js must read config.demoLoginPassword');
      return 'fail-fast=ok, .env gitignored, password via config';
    });

    // [2] Helmet headers
    await check(2, 'Helmet security headers &amp; hidden X-Powered-By', async () =&gt; {
      const res = await fetch(&#96;&#36;{BASE_URL}/api/health&#96;);
      if (res.status !== 200) throw new Error(&#96;expected 200, got &#36;{res.status}&#96;);
      const nosniff = res.headers.get('x-content-type-options');
      const poweredBy = res.headers.get('x-powered-by');
      if (nosniff !== 'nosniff') throw new Error(&#96;x-content-type-options=&#36;{nosniff}&#96;);
      if (poweredBy !== null) throw new Error(&#96;x-powered-by still exposed: &#36;{poweredBy}&#96;);
      return 'nosniff=ok, x-powered-by=hidden';
    });

    const sampleRoom = await db.collection('rooms').findOne({ code: 'LAB-A101' });
    const sampleUser = await db.collection('users').findOne({ email: 'an.nguyen@fpt.edu.vn' });

    // [3] Zod boundary rejects bad payload &amp; mass assignment
    await check(3, 'Zod boundary validation rejects invalid &amp; extra fields (400)', async () =&gt; {
      const r1 = await fetch(&#96;&#36;{BASE_URL}/api/bookings&#96;, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: String(sampleRoom._id),
          userId: String(sampleUser._id),
          hours: -2,
          purpose: 'ok',
          role: 'admin',
          totalFee: 0,
        }),
      });
      const b1 = await r1.json();
      if (r1.status !== 400 || !Array.isArray(b1.details) || b1.details.length === 0) {
        if (b1 &amp;&amp; b1._id) await db.collection('bookings').deleteOne({ _id: new mongoose.Types.ObjectId(b1._id) });
        throw new Error(&#96;expected 400 with details[], got &#36;{r1.status}&#96;);
      }
      const r2 = await fetch(&#96;&#36;{BASE_URL}/api/auth/login&#96;, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': randomTestIp() },
        body: JSON.stringify({ email: 'not-an-email', password: '123' }),
      });
      if (r2.status !== 400) throw new Error(&#96;login invalid payload expected 400, got &#36;{r2.status}&#96;);
      return &#96;booking=&#36;{r1.status} (&#36;{b1.details.length} issues), login=&#36;{r2.status}&#96;;
    });

    // [4] Zod accepts clean booking &amp; computes totalFee server-side
    await check(4, 'Zod accepts clean booking &amp; computes server-side totalFee (201)', async () =&gt; {
      const res = await fetch(&#96;&#36;{BASE_URL}/api/bookings&#96;, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: String(sampleRoom._id),
          userId: String(sampleUser._id),
          hours: 2,
          purpose: 'Verify Zod boundary check',
        }),
      });
      const body = await res.json();
      if (body &amp;&amp; body._id) {
        await db.collection('bookings').deleteOne({ _id: new mongoose.Types.ObjectId(body._id) });
      }
      if (res.status !== 201) throw new Error(&#96;expected 201, got &#36;{res.status}&#96;);
      const expectedFee = sampleRoom.hourlyRate * 2;
      if (body.totalFee !== expectedFee) throw new Error(&#96;expected totalFee=&#36;{expectedFee}, got &#36;{body.totalFee}&#96;);
      return &#96;status=201, totalFee=&#36;{body.totalFee}&#96;;
    });

    // [5] express-rate-limit returns 429 on 6th rapid login attempt (uses random test IP via trust proxy)
    await check(5, 'Rate limiter blocks brute-force login on 6th attempt (429)', async () =&gt; {
      const clientIp = randomTestIp();
      const statuses = [];
      let rlHeader = null;
      for (let i = 0; i &lt; 6; i++) {
        const res = await fetch(&#96;&#36;{BASE_URL}/api/auth/login&#96;, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': clientIp },
          body: JSON.stringify({ email: 'an.nguyen@fpt.edu.vn', password: 'wrong-password' }),
        });
        statuses.push(res.status);
        if (i === 5) rlHeader = res.headers.get('ratelimit') || res.headers.get('ratelimit-limit');
      }
      if (statuses.slice(0, 5).some((s) =&gt; s !== 401) || statuses[5] !== 429) {
        throw new Error(&#96;expected [401,401,401,401,401,429], got [&#36;{statuses.join(',')}]&#96;);
      }
      if (!rlHeader) throw new Error('missing standard RateLimit header');
      return &#96;statuses=[&#36;{statuses.join(',')}], RateLimit header present&#96;;
    });

    // [6] Unique email index &amp; duplicate cleanup
    await check(6, 'MongoDB duplicate emails cleaned &amp; unique index returns 409', async () =&gt; {
      const dupCount = await db.collection('users').countDocuments({ email: 'an.nguyen@fpt.edu.vn' });
      if (dupCount !== 1) throw new Error(&#96;expected 1 doc for an.nguyen@fpt.edu.vn, found &#36;{dupCount}&#96;);
      const indexes = await db.collection('users').indexes();
      const hasUniqueEmail = indexes.some((idx) =&gt; idx.key &amp;&amp; idx.key.email === 1 &amp;&amp; idx.unique === true);
      if (!hasUniqueEmail) throw new Error('missing unique index on users.email');
      const res = await fetch(&#96;&#36;{BASE_URL}/api/users&#96;, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Duplicate Attempt', email: 'an.nguyen@fpt.edu.vn' }),
      });
      if (res.status !== 409) {
        const created = await res.json().catch(() =&gt; null);
        if (created &amp;&amp; created._id) await db.collection('users').deleteOne({ _id: new mongoose.Types.ObjectId(created._id) });
        throw new Error(&#96;expected 409 Conflict, got &#36;{res.status}&#96;);
      }
      return 'users(email)=unique, duplicate POST=409';
    });

    // [7] IXSCAN proof on users and bookings
    await check(7, 'MongoDB explain() confirms IXSCAN on users &amp; bookings', async () =&gt; {
      const uExp = await db.collection('users').find({ email: 'an.nguyen@fpt.edu.vn' }).explain('executionStats');
      const bExp = await db.collection('bookings').find({ status: 'confirmed', roomId: sampleRoom._id }).explain('executionStats');
      const uStage = findWinningStage(uExp.queryPlanner.winningPlan);
      const bStage = findWinningStage(bExp.queryPlanner.winningPlan);
      if (uStage !== 'IXSCAN') throw new Error(&#96;users query used &#36;{uStage} instead of IXSCAN&#96;);
      if (bStage !== 'IXSCAN') throw new Error(&#96;bookings query used &#36;{bStage} instead of IXSCAN&#96;);
      return &#96;users=&#36;{uStage} (docs=&#36;{uExp.executionStats.totalDocsExamined}), bookings=&#36;{bStage} (docs=&#36;{bExp.executionStats.totalDocsExamined})&#96;;
    });

    // [8] Aggregation pipeline report
    await check(8, 'Aggregation pipeline /api/reports/room-usage matches confirmed totals', async () =&gt; {
      const res = await fetch(&#96;&#36;{BASE_URL}/api/reports/room-usage&#96;);
      if (res.status !== 200) throw new Error(&#96;expected 200, got &#36;{res.status}&#96;);
      const rows = await res.json();
      if (!Array.isArray(rows) || rows.length !== 3) throw new Error(&#96;expected 3 rows, got &#36;{rows.length}&#96;);
      const summary = rows.map((r) =&gt; &#96;&#36;{r.roomCode}:&#36;{r.totalRevenue}/&#36;{r.totalHours}h/&#36;{r.bookingCount}&#96;).join(', ');
      const expected = 'LAB-B201:600/5h/2, LAB-A101:500/5h/2, LAB-A102:160/2h/1';
      if (summary !== expected) throw new Error(&#96;expected [&#36;{expected}], got [&#36;{summary}]&#96;);
      if (!rows[0].roomName || !rows[0].building) throw new Error('missing $lookup roomName/building fields');
      return summary;
    });

    // [9] Hono /health &amp; /rooms?building=Alpha
    await check(9, 'Hono service: /health and /rooms?building=Alpha filter', async () =&gt; {
      const rHealth = await fetch(&#96;&#36;{honoUrl}/health&#96;);
      const text = await rHealth.text();
      if (rHealth.status !== 200 || text !== 'ok') throw new Error(&#96;/health expected 200 ok, got &#36;{rHealth.status} &#36;{text}&#96;);
      const rAlpha = await fetch(&#96;&#36;{honoUrl}/rooms?building=Alpha&#96;);
      const alpha = await rAlpha.json();
      if (!Array.isArray(alpha) || alpha.length !== 2) throw new Error(&#96;expected 2 Alpha rooms, got &#36;{alpha.length}&#96;);
      return &#96;health=ok, Alpha=&#36;{alpha.length} rooms&#96;;
    });

    // [10] Hono param validation &amp; POST /rooms
    await check(10, 'Hono service: /rooms/:id (200/400/404) &amp; POST /rooms (201)', async () =&gt; {
      const rOk = await fetch(&#96;&#36;{honoUrl}/rooms/1&#96;);
      const rBad = await fetch(&#96;&#36;{honoUrl}/rooms/abc&#96;);
      const rMiss = await fetch(&#96;&#36;{honoUrl}/rooms/999&#96;);
      if (rOk.status !== 200) throw new Error(&#96;/rooms/1 expected 200, got &#36;{rOk.status}&#96;);
      if (rBad.status !== 400) throw new Error(&#96;/rooms/abc expected 400, got &#36;{rBad.status}&#96;);
      if (rMiss.status !== 404) throw new Error(&#96;/rooms/999 expected 404, got &#36;{rMiss.status}&#96;);
      const rPost = await fetch(&#96;&#36;{honoUrl}/rooms&#96;, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: 'LAB-C301', name: 'Cloud Lab', building: 'Gamma', seats: 28 }),
      });
      if (rPost.status !== 201) throw new Error(&#96;POST /rooms expected 201, got &#36;{rPost.status}&#96;);
      return 'get=200/400/404, post=201';
    });

    // [11] NestJS DI structure &amp; /rooms?building=Beta
    await check(11, 'NestJS service: @Injectable DI + ParseIntPipe + ?building=Beta', async () =&gt; {
      const raw = fs.readFileSync(path.join(ROOT, 'services/nestjs-rooms/app.ts'), 'utf8');
      const codeOnly = raw.replace(/&#92;/&#92;/.*$/gm, '');
      if (!codeOnly.includes('@Injectable()') || !codeOnly.includes('providers:') || !codeOnly.includes('ParseIntPipe')) {
        throw new Error('app.ts must use @Injectable(), providers: [...], and ParseIntPipe');
      }
      const rBeta = await fetch(&#96;&#36;{nestUrl}/rooms?building=Beta&#96;);
      const beta = await rBeta.json();
      if (!Array.isArray(beta) || beta.length !== 1 || beta[0].code !== 'LAB-B201') {
        throw new Error(&#96;expected 1 Beta room LAB-B201, got &#36;{JSON.stringify(beta)}&#96;);
      }
      return 'DI+ParseIntPipe verified, Beta=LAB-B201';
    });

    // [12] NestJS ParseIntPipe (200/400/404) &amp; POST /rooms (201)
    await check(12, 'NestJS service: ParseIntPipe (200/400/404) &amp; POST /rooms (201)', async () =&gt; {
      const rOk = await fetch(&#96;&#36;{nestUrl}/rooms/1&#96;);
      const okBody = await rOk.json();
      const rBad = await fetch(&#96;&#36;{nestUrl}/rooms/abc&#96;);
      const rMiss = await fetch(&#96;&#36;{nestUrl}/rooms/999&#96;);
      if (rOk.status !== 200 || okBody.code !== 'LAB-A101') throw new Error(&#96;/rooms/1 expected 200 LAB-A101, got &#36;{rOk.status}&#96;);
      if (rBad.status !== 400) throw new Error(&#96;/rooms/abc expected 400 from ParseIntPipe, got &#36;{rBad.status}&#96;);
      if (rMiss.status !== 404) throw new Error(&#96;/rooms/999 expected 404 NotFoundException, got &#36;{rMiss.status}&#96;);
      const rPost = await fetch(&#96;&#36;{nestUrl}/rooms&#96;, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: 'LAB-C302', name: 'Security Lab', building: 'Gamma', seats: 25 }),
      });
      if (rPost.status !== 201) throw new Error(&#96;POST /rooms expected 201, got &#36;{rPost.status}&#96;);
      return 'get=200/400/404, post=201';
    });

    // [13] Framework Choice ADR
    await check(13, 'Framework Choice ADR (docs/framework-choice.md) complete', async () =&gt; {
      const doc = fs.readFileSync(path.join(ROOT, 'docs/framework-choice.md'), 'utf8');
      if (/&#92;bTODO&#92;b/.test(doc)) throw new Error('docs/framework-choice.md still contains TODO');
      for (const kw of ['Express', 'NestJS', 'Hono', 'Cloudflare Workers']) {
        if (!doc.includes(kw)) throw new Error(&#96;missing keyword: &#36;{kw}&#96;);
      }
      const tradeoffs = (doc.match(/Trade-off:/g) || []).length;
      if (tradeoffs &lt; 3) throw new Error(&#96;expected &gt;= 3 Trade-off: lines, found &#36;{tradeoffs}&#96;);
      return &#96;0 TODOs, &#36;{tradeoffs} Trade-off lines&#96;;
    });

    console.log(&#96;Summary: &#36;{passed}/&#36;{total} passed&#96;);
    process.exitCode = passed === total ? 0 : 1;
  } finally {
    for (const c of spawned) {
      try { c.kill('SIGTERM'); } catch {}
    }
    try { await mongoose.disconnect(); } catch {}
  }
}

main().catch((err) =&gt; {
  console.error('Verify error:', err.message);
  process.exit(1);
});
EOF</code></pre>

<p><strong>Step 2 — Install dependencies and create your local <code>.env</code> file:</strong></p>
<pre><code class="language-bash">cp .env.example .env
npm install</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Reproduce all 6 production, index &amp; framework failures</h4>
<p><strong>Why this step matters:</strong> Before fixing a production system, engineers always reproduce the broken behavior first so they can prove their fix actually changed reality. This mirrors <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-2-production">Lesson 8.2</a> (why adding <code>unique: true</code> fails on dirty data) and <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-17-19-nestjs-hono">Slot 17–19</a> (why NestJS route params are strings without <code>ParseIntPipe</code>).</p>
<p>Run the seed script and starter index script, then start the starter Express server (<code>npm start</code>) and reproduce each bug with <code>curl</code> before running <code>npm run verify</code> (which also spawns and checks the starter Hono and NestJS services automatically):</p>
<pre><code class="language-bash">npm run seed
npm run fix:indexes

# Terminal 1: start starter Express server on port 9999
npm start

# Terminal 2: reproduce all starter Express bugs
curl -i http://127.0.0.1:9999/api/health | head -n 10

# Grab one room _id and user _id from the seeded DB
ROOM_ID=$(curl -s http://127.0.0.1:9999/api/rooms | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(d[0]._id)")
USER_ID=$(curl -s "http://127.0.0.1:9999/api/users/by-email?email=an.nguyen@fpt.edu.vn" | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(d._id)")

# 1) Forged booking with negative hours, totalFee=0, extra role=admin slips through with 201!
curl -i -X POST http://127.0.0.1:9999/api/bookings &#92;
  -H "Content-Type: application/json" &#92;
  -d "{&#92;"roomId&#92;":&#92;"$ROOM_ID&#92;",&#92;"userId&#92;":&#92;"$USER_ID&#92;",&#92;"hours&#92;":-5,&#92;"totalFee&#92;":0,&#92;"role&#92;":&#92;"admin&#92;",&#92;"purpose&#92;":&#92;"x&#92;"}"

# 2) 6 rapid failed logins never trigger 429
for i in 1 2 3 4 5 6; do
  curl -s -o /dev/null -w "Attempt $i -&gt; %{http_code}&#92;n" &#92;
    -X POST http://127.0.0.1:9999/api/auth/login &#92;
    -H "Content-Type: application/json" &#92;
    -H "X-Forwarded-For: 203.0.113.5" &#92;
    -d '{"email":"an.nguyen@fpt.edu.vn","password":"wrong-password"}'
done

# 3) Naive report loop includes cancelled bookings &amp; omits roomCode
curl -s http://127.0.0.1:9999/api/reports/room-usage

# Re-seed clean state so the forged booking does not pollute verify, then run verify (checks Express + Hono + NestJS)
npm run seed
npm run verify</code></pre>
<p><em>Optional:</em> you can also start <code>npm run start:hono</code> (port <code>4001</code>) and <code>npm run start:nest</code> (port <code>4002</code>) in separate terminals and call <code>curl http://127.0.0.1:4001/rooms/abc</code>, <code>curl http://127.0.0.1:4002/rooms/1</code>, and <code>curl http://127.0.0.1:4002/rooms/abc</code> directly (or let <code>npm run verify</code> spawn and test them for you).</p>
<p><strong>Expected output (captured summary of the broken starter run — each <code>curl</code> and script above produces the corresponding status, headers, and JSON body):</strong></p>
<div class="out">=== 1. Seed legacy DB (includes duplicate email + no custom indexes) ===
Seeded: rooms=3, users=4 (includes 1 duplicate email), bookings=7 (5 confirmed, 2 cancelled)

=== 2. Starter scripts/fix-indexes.js (E11000 duplicate key + COLLSCAN) ===
Index build FAILED (code=11000): E11000 duplicate key error collection: labflow_lab8.users index: email_1 dup key: { email: "an.nguyen@fpt.edu.vn" }
User query plan: stage=COLLSCAN, totalDocsExamined=4
Booking query plan: stage=COLLSCAN, totalDocsExamined=7

=== 3. Starter Express bugs (missing helmet, Zod, rate-limit, aggregation) ===
GET /api/health -&gt; 200 | x-powered-by=Express | x-content-type-options=null
POST /api/bookings (hours=-5, totalFee=0, role=admin) -&gt; 201 | saved hours=-5, totalFee=0
POST /api/auth/login x6 -&gt; [401,401,401,401,401,401] (no 429 rate limit!)
GET /api/reports/room-usage (starter naive loop) -&gt; [{"roomId":"&lt;id&gt;","bookingCount":4,"totalHours":4,"totalRevenue":900},{"roomId":"&lt;id&gt;","bookingCount":2,"totalHours":5,"totalRevenue":600},{"roomId":"&lt;id&gt;","bookingCount":2,"totalHours":5,"totalRevenue":400}]

=== 4. Starter Hono &amp; NestJS bugs (missing param validation &amp; ParseIntPipe) ===
Hono GET /rooms/abc -&gt; 200 null
NestJS GET /rooms/1 -&gt; 200 {"error":"not found (bug: string param)"}
NestJS GET /rooms/abc -&gt; 200 {"error":"not found (bug: string param)"}

=== 5. Starter verify.mjs ===
[PASS] [1/13] Fail-fast env config, .gitignore (.env) &amp; no hardcoded password — fail-fast=ok, .env gitignored, password via config
[FAIL] [2/13] Helmet security headers &amp; hidden X-Powered-By — x-content-type-options=null
[FAIL] [3/13] Zod boundary validation rejects invalid &amp; extra fields (400) — expected 400 with details[], got 201
[PASS] [4/13] Zod accepts clean booking &amp; computes server-side totalFee (201) — status=201, totalFee=200
[FAIL] [5/13] Rate limiter blocks brute-force login on 6th attempt (429) — expected [401,401,401,401,401,429], got [401,401,401,401,401,401]
[FAIL] [6/13] MongoDB duplicate emails cleaned &amp; unique index returns 409 — expected 1 doc for an.nguyen@fpt.edu.vn, found 2
[FAIL] [7/13] MongoDB explain() confirms IXSCAN on users &amp; bookings — users query used COLLSCAN instead of IXSCAN
[FAIL] [8/13] Aggregation pipeline /api/reports/room-usage matches confirmed totals — expected [LAB-B201:600/5h/2, LAB-A101:500/5h/2, LAB-A102:160/2h/1], got [undefined:900/9h/3, undefined:600/5h/2, undefined:400/5h/2]
[FAIL] [9/13] Hono service: /health and /rooms?building=Alpha filter — expected 2 Alpha rooms, got 3
[FAIL] [10/13] Hono service: /rooms/:id (200/400/404) &amp; POST /rooms (201) — /rooms/abc expected 400, got 200
[FAIL] [11/13] NestJS service: @Injectable DI + ParseIntPipe + ?building=Beta — app.ts must use @Injectable(), providers: [...], and ParseIntPipe
[FAIL] [12/13] NestJS service: ParseIntPipe (200/400/404) &amp; POST /rooms (201) — /rooms/1 expected 200 LAB-A101, got 200
[FAIL] [13/13] Framework Choice ADR (docs/framework-choice.md) complete — docs/framework-choice.md still contains TODO
Summary: 2/13 passed</div>
<p>Look closely at what just broke: (1) <code>Index build FAILED (code=11000)</code> because <code>an.nguyen@fpt.edu.vn</code> already exists twice; (2) both <code>users</code> and <code>bookings</code> ran <code>COLLSCAN</code>; (3) <code>POST /api/bookings</code> accepted <code>hours=-5, totalFee=0, role=admin</code> with <code>201</code>; (4) 6 rapid login failures never returned <code>429</code>; (5) <code>/api/reports/room-usage</code> summed cancelled bookings and omitted <code>roomCode</code>; (6) Hono returned <code>200 null</code> for <code>/rooms/abc</code>, and NestJS returned <code>not found (bug: string param)</code> even for <code>/rooms/1</code> because <code>'1' === 1</code> is <code>false</code>! Starter <code>verify.mjs</code> scores only <code>2/13 passed</code> (only fail-fast <code>.env</code> config and clean booking pass).</p>
<p><strong>Done when:</strong> You have personally seen the <code>E11000</code> index error, both <code>COLLSCAN</code> plans, the <code>201</code> forged booking, and <code>Summary: 2/13 passed</code> from the starter project.</p>

<h4>Task 2 — Harden Express at the boundary: Fail-fast env, Helmet, Morgan, Zod strict &amp; express-rate-limit</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-2-production">Lesson 8.2</a> starts with fail-fast environment configuration (no hardcoded secrets, <code>.env</code> gitignored), then teaches &ldquo;validate at the boundary&rdquo;, security headers, logging, and brute-force rate limiting. Once config and boundary middleware guarantee clean data, route handlers never have to re-check malformed inputs or worry about mass-assignment attacks.</p>
<ol>
<li>Verify fail-fast environment config (Lesson 8.2 habit #1): inspect <code>config/env.js</code> and <code>.gitignore</code> (confirming <code>.env</code> is gitignored and <code>DEMO_LOGIN_PASSWORD</code> is loaded from <code>.env</code> via <code>config.demoLoginPassword</code> — demo only; real production apps MUST store and compare <code>bcrypt</code> hashes!). Run <code>node server.js</code> <em>without</em> <code>--env-file=.env</code> (or temporarily remove <code>MONGODB_URI</code> from <code>.env</code> and run <code>npm start</code>, then restore it) to confirm the server fails fast immediately with <code>Missing required environment variables</code>.</li>
<li>In <code>schemas/booking.schema.js</code>, define strict <strong>Zod</strong> schemas (<code>createBookingSchema</code> and <code>loginSchema</code>):
  <ul>
  <li><code>createBookingSchema</code>: <code>roomId</code> and <code>userId</code> matching 24-char hex ObjectId (<code>/^[0-9a-fA-F]{24}$/</code>), <code>hours</code> integer <code>1..8</code>, <code>purpose</code> trimmed string length <code>3..120</code>, chained with <code>.strict()</code> so unknown keys like <code>role</code> or <code>totalFee</code> are explicitly rejected!</li>
  <li><code>loginSchema</code>: <code>email</code> trimmed lowercase valid email, <code>password</code> string length <code>6..128</code>, chained with <code>.strict()</code>.</li>
  </ul>
</li>
<li>In <code>middlewares/validate.js</code>, call <code>schema.safeParse(req.body)</code>. On failure return <code>400</code> with <code>{ error: 'Validation failed', details: [...] }</code> where each item maps <code>field: issue.path.join('.') || '_body'</code>, <code>code: issue.code</code>, and <code>message: issue.message</code> (for object-level errors like <code>unrecognized_keys</code>, Zod returns an empty <code>issue.path</code> array, so <code>|| '_body'</code> labels the root body clearly). On success overwrite <code>req.body = result.data</code> and call <code>next()</code>.</li>
<li>In <code>app.js</code>:
  <ul>
  <li>Enable <code>app.set('trust proxy', 1)</code> (<code>1</code> when behind a single nginx hop — used in this lab to simulate one proxy; a two-hop Cloudflare → nginx chain like <code>cuongthai.com</code> uses <code>2</code>).</li>
  <li>Mount <code>app.use(helmet())</code> and <code>morgan('tiny')</code> (skipping morgan when <code>config.nodeEnv === 'test'</code>).</li>
  <li>Create <code>loginLimiter = rateLimit({ windowMs: 60 * 1000, limit: config.loginRateLimitMax, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Too many login attempts, please try again later' } })</code> and attach it BEFORE <code>validateBody(loginSchema)</code> on <code>POST /api/auth/login</code>. Keep reading <code>config.demoLoginPassword</code> (never hardcode passwords; in real production compare against a <code>bcrypt</code> hash).</li>
  <li>In <code>POST /api/bookings</code>, remove the old <code>req.body.totalFee ?? ...</code> bug — ALWAYS compute <code>totalFee: room.hourlyRate * hours</code> strictly on the server!</li>
  </ul>
</li>
</ol>
<p>Test fail-fast startup, restart Express (<code>Ctrl+C</code> in Terminal 1, then <code>npm start</code>), and verify headers, invalid booking payload, clean booking payload, and 6 rapid failed login attempts:</p>
<pre><code class="language-bash"># 1) Verify fail-fast startup when .env is not loaded (exits immediately with code 1)
node server.js

# Terminal 1: press Ctrl+C, then restart Express with npm start
# Terminal 2: check security headers
curl -i http://127.0.0.1:9999/api/health | head -n 12

# Fetch IDs for testing POST /api/bookings
ROOM_ID=$(curl -s http://127.0.0.1:9999/api/rooms | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(d[0]._id)")
USER_ID=$(curl -s "http://127.0.0.1:9999/api/users/by-email?email=an.nguyen@fpt.edu.vn" | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(d._id)")

# 2) Invalid + mass-assignment payload (hours=-5, purpose="x", extra role &amp; totalFee) -&gt; 400
curl -i -X POST http://127.0.0.1:9999/api/bookings &#92;
  -H "Content-Type: application/json" &#92;
  -d "{&#92;"roomId&#92;":&#92;"$ROOM_ID&#92;",&#92;"userId&#92;":&#92;"$USER_ID&#92;",&#92;"hours&#92;":-5,&#92;"purpose&#92;":&#92;"x&#92;",&#92;"role&#92;":&#92;"admin&#92;",&#92;"totalFee&#92;":0}"

# 3) Clean booking payload -&gt; 201 with server-computed totalFee=200
curl -i -X POST http://127.0.0.1:9999/api/bookings &#92;
  -H "Content-Type: application/json" &#92;
  -d "{&#92;"roomId&#92;":&#92;"$ROOM_ID&#92;",&#92;"userId&#92;":&#92;"$USER_ID&#92;",&#92;"hours&#92;":2,&#92;"purpose&#92;":&#92;"Embedded firmware sprint&#92;"}"

# 4) First 5 wrong logins -&gt; 401; 6th attempt with curl -i shows 429 JSON + RateLimit header
for i in 1 2 3 4 5; do
  curl -s -o /dev/null -w "Attempt $i -&gt; %{http_code}&#92;n" &#92;
    -X POST http://127.0.0.1:9999/api/auth/login &#92;
    -H "Content-Type: application/json" &#92;
    -H "X-Forwarded-For: 203.0.113.1" &#92;
    -d '{"email":"an.nguyen@fpt.edu.vn","password":"wrong-password"}'
done
curl -i -X POST http://127.0.0.1:9999/api/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -H "X-Forwarded-For: 203.0.113.1" &#92;
  -d '{"email":"an.nguyen@fpt.edu.vn","password":"wrong-password"}'</code></pre>
<p><em>Note on re-running the login loop:</em> <code>express-rate-limit</code> stores counters in RAM for a 60-second window. If you re-run the loop within 60 seconds using the same <code>X-Forwarded-For: 203.0.113.1</code> IP, attempt 1 will already return <code>429</code> — wait 60 seconds, pick another IP, or restart Express (<code>Ctrl+C</code> → <code>npm start</code>) to reset the counter.</p>
<p><strong>Expected output (captured summary of Task 2 checks — each command above returns the corresponding status, headers, and JSON body; random <code>&lt;id&gt;</code> and <code>t=&lt;sec&gt;</code> will vary):</strong></p>
<div class="out">node server.js (missing .env) -&gt; exit 1
Startup failed: Missing required environment variables: MONGODB_URI, DEMO_LOGIN_PASSWORD
GET /api/health -&gt; 200
  x-content-type-options: nosniff
  x-frame-options: SAMEORIGIN
  x-powered-by: null
POST /api/bookings (invalid + mass assignment) -&gt; 400
{
  "error": "Validation failed",
  "details": [
    {
      "field": "hours",
      "code": "too_small",
      "message": "Too small: expected number to be &gt;=1"
    },
    {
      "field": "purpose",
      "code": "too_small",
      "message": "Too small: expected string to have &gt;=3 characters"
    },
    {
      "field": "_body",
      "code": "unrecognized_keys",
      "message": "Unrecognized keys: &#92;"role&#92;", &#92;"totalFee&#92;""
    }
  ]
}
POST /api/bookings (clean payload) -&gt; 201
{"_id":"&lt;id&gt;","hours":2,"totalFee":200,"status":"confirmed","purpose":"Embedded firmware sprint"}
POST /api/auth/login x6 (same IP via X-Forwarded-For) -&gt; [401, 401, 401, 401, 401, 429]
  6th response body: {"error":"Too many login attempts, please try again later"}
  6th ratelimit header: "5-in-1min"; r=0; t=&lt;sec&gt;</div>
<p><strong>Done when:</strong> Running <code>node server.js</code> without <code>.env</code> fails fast with <code>Missing required environment variables</code>; <code>GET /api/health</code> returns <code>x-content-type-options: nosniff</code> with no <code>x-powered-by</code>; invalid <code>POST /api/bookings</code> returns <code>400</code> listing <code>hours</code>, <code>purpose</code>, and <code>_body</code> / <code>unrecognized_keys</code> (<code>role</code>, <code>totalFee</code>); clean booking returns <code>201</code> with server-computed <code>totalFee: 200</code>; and the 6th failed login returns <code>429</code> with a <code>RateLimit</code> header.</p>

<h4>Task 3 — Survive the duplicate-email index trap, prove IXSCAN &amp; write the Aggregation Pipeline</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-2-production">Lesson 8.2</a> warns that adding <code>unique: true</code> never retroactively cleans duplicate rows — index creation fails until you deduplicate first. Meanwhile, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-1-nestjs-hono">Lesson 8.1</a> teaches MongoDB&#39;s <strong>Aggregation Pipeline</strong> so filtering, grouping, joining (<code>$lookup</code>), and sorting happen inside MongoDB rather than pulling every document into Node RAM.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Stage 1 · $match</span><span class="lz-v">Filters <code>{ status: 'confirmed' }</code> immediately — uses the compound index <code>{ status: 1, roomId: 1 }</code> and drops cancelled bookings before grouping.</span></div>
<div class="lz-layer"><span class="lz-k">Stage 2 · $group</span><span class="lz-v">Groups by <code>_id: '$roomId'</code>, computing <code>bookingCount</code> (<code>$sum: 1</code>), <code>totalHours</code> (<code>$sum: '$hours'</code>), and <code>totalRevenue</code> (<code>$sum: '$totalFee'</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Stage 3 · $lookup + $unwind</span><span class="lz-v">Joins each grouped <code>_id</code> against collection <code>rooms</code> (<code>foreignField: '_id'</code>) and flattens the single-element <code>room</code> array.</span></div>
<div class="lz-layer"><span class="lz-k">Stage 4 · $project + $sort</span><span class="lz-v">Reshapes clean fields (<code>roomCode</code>, <code>roomName</code>, <code>building</code>, totals, hiding <code>_id</code>) and sorts by <code>totalRevenue: -1, roomCode: 1</code>.</span></div>
</div>

<ol>
<li>In <code>models/User.js</code>, add <code>unique: true, index: true</code> to the <code>email</code> field.</li>
<li>In <code>models/Booking.js</code>, add the compound index <code>bookingSchema.index({ status: 1, roomId: 1 });</code> (and <code>min: 1, max: 8</code> on <code>hours</code>, <code>min: 0</code> on <code>totalFee</code>).</li>
<li>In <code>scripts/fix-indexes.js</code>:
  <ul>
  <li>Import <code>Room</code> at the top of the file (not in the starter): <code>const Room = require('../models/Room');</code>.</li>
  <li>Run <code>User.aggregate()</code> sorted by <code>createdAt: 1, _id: 1</code>, grouped by <code>'$email'</code> pushing <code>'$_id'</code>, matching <code>count &gt; 1</code>.</li>
  <li>Delete <code>dup.ids.slice(1)</code> via <code>User.deleteMany()</code> so the earliest account is preserved.</li>
  <li>Call <code>await User.syncIndexes()</code>, <code>await Room.syncIndexes()</code>, and <code>await Booking.syncIndexes()</code>.</li>
  <li>Fetch a room for the booking explain query (<code>const sampleRoom = await Room.findOne({ code: 'LAB-A101' }).lean();</code>), then run <code>explain('executionStats')</code> on <code>User.find({ email: 'an.nguyen@fpt.edu.vn' })</code> and <code>Booking.find({ status: 'confirmed', roomId: sampleRoom._id })</code> and print the winning stage + <code>totalDocsExamined</code>.</li>
  </ul>
</li>
<li>In <code>app.js</code>, replace the naive JS loop in <code>GET /api/reports/room-usage</code> with <code>Booking.aggregate([...])</code> matching the 4-stage pipeline above.</li>
</ol>
<p>Re-seed, run your index migration, <strong>restart Express</strong> (press <code>Ctrl+C</code> in Terminal 1 and run <code>npm start</code> again so Express loads the updated <code>app.js</code> aggregation pipeline!), inspect indexes in <code>mongosh</code>, and test both duplicate-user rejection (<code>409</code>) and the aggregation report:</p>
<pre><code class="language-bash">npm run seed
npm run fix:indexes

# Terminal 1: press Ctrl+C, then restart Express so it loads the new Aggregation Pipeline in app.js
npm start

# Terminal 2: verify indexes in mongosh
mongosh labflow_lab8 --eval '
  printjson(db.users.getIndexes().map(i =&gt; ({ name: i.name, key: i.key, unique: !!i.unique })));
  printjson(db.bookings.getIndexes().map(i =&gt; ({ name: i.name, key: i.key })));
  print(db.users.countDocuments({ email: "an.nguyen@fpt.edu.vn" }));
'

# Duplicate email insert -&gt; 409 Conflict
curl -i -X POST http://127.0.0.1:9999/api/users &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"name":"An Clone","email":"an.nguyen@fpt.edu.vn"}'

# Aggregation pipeline report -&gt; 200
curl -s http://127.0.0.1:9999/api/reports/room-usage</code></pre>
<p><strong>Expected output (captured summary of dedup + IXSCAN + <code>mongosh</code> inspection + <code>409</code> + Aggregation Pipeline):</strong></p>
<div class="out">Seeded: rooms=3, users=4 (includes 1 duplicate email), bookings=7 (5 confirmed, 2 cancelled)
Deduplicated users: duplicateGroups=1, removedDocs=1
Indexes synced successfully: users(email unique), bookings(status_1_roomId_1)
User query plan: stage=IXSCAN, totalDocsExamined=1
Booking query plan: stage=IXSCAN, totalDocsExamined=2

labflow_lab8&gt; db.users.getIndexes().map(i =&gt; ({ name: i.name, key: i.key, unique: !!i.unique }))
[
  { name: '_id_', key: { _id: 1 }, unique: false },
  { name: 'email_1', key: { email: 1 }, unique: true }
]
labflow_lab8&gt; db.bookings.getIndexes().map(i =&gt; ({ name: i.name, key: i.key }))
[
  { name: '_id_', key: { _id: 1 } },
  { name: 'status_1_roomId_1', key: { status: 1, roomId: 1 } }
]
labflow_lab8&gt; db.users.countDocuments({ email: "an.nguyen@fpt.edu.vn" })
1

POST /api/users (duplicate email) -&gt; 409 {"error":"Duplicate key conflict"}
GET /api/reports/room-usage -&gt; 200
[
  {
    "bookingCount": 2,
    "totalHours": 5,
    "totalRevenue": 600,
    "roomCode": "LAB-B201",
    "roomName": "Robotics Lab",
    "building": "Beta"
  },
  {
    "bookingCount": 2,
    "totalHours": 5,
    "totalRevenue": 500,
    "roomCode": "LAB-A101",
    "roomName": "AI &amp; IoT Lab",
    "building": "Alpha"
  },
  {
    "bookingCount": 1,
    "totalHours": 2,
    "totalRevenue": 160,
    "roomCode": "LAB-A102",
    "roomName": "Networks Lab",
    "building": "Alpha"
  }
]</div>
<p>Notice the drop in scanned documents: <code>users</code> dropped from <code>COLLSCAN (4 docs)</code> to <code>IXSCAN (1 doc)</code>, and <code>bookings</code> dropped from <code>COLLSCAN (7 docs)</code> to <code>IXSCAN (2 docs)</code> — on a large production collection (as a hypothetical example, hundreds of thousands or millions of documents), that gap between a B-tree lookup and a full collection scan is the difference between millisecond responses and multi-second timeouts! See also <a href="/courses/mongodb/learn?lessonSlug=mgo-4-1-index-la-gi">MongoDB 4.1 — COLLSCAN vs IXSCAN</a> and <a href="/courses/mongodb/learn?lessonSlug=mgo-moc-5">MongoDB Milestone 5 — Aggregation Reports</a>.</p>
<p><strong>Done when:</strong> <code>npm run fix:indexes</code> removes 1 duplicate user, syncs both indexes with zero errors, prints <code>stage=IXSCAN</code> for both queries, <code>POST /api/users</code> with <code>an.nguyen@fpt.edu.vn</code> returns <code>409</code>, and <code>GET /api/reports/room-usage</code> returns <code>LAB-B201 (600)</code>, <code>LAB-A101 (500)</code>, <code>LAB-A102 (160)</code>.</p>

<h4>Task 4 — Complete the edge-ready Hono room directory service (CLO2)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-17-19-nestjs-hono">Slot 17–19</a> and <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-1-nestjs-hono">Lesson 8.1</a> introduce <strong>Hono</strong> as a tiny Web-Standard framework that runs identically on Cloudflare Workers, Deno, Bun, and Node.js (via <code>@hono/node-server</code>). Instead of Express&#39;s <code>(req, res)</code>, every handler receives one <strong>Context</strong> object <code>c</code> and returns <code>c.text(...)</code> or <code>c.json(data, status)</code>.</p>
<p>Open <code>services/hono-rooms/server.js</code> and fix all three routes:</p>
<ol>
<li><code>GET /rooms</code>: read <code>c.req.query('building')</code>; when provided, filter rooms case-insensitively by <code>building</code>.</li>
<li><code>GET /rooms/:id</code>: read <code>c.req.param('id')</code>; validate it matches positive integer digits (<code>/^&#92;d+$/</code> and <code>Number(rawId) &gt;= 1</code>) — return <code>c.json({ error: 'id must be a positive integer' }, 400)</code> if invalid, <code>404</code> if not found, and <code>200</code> with the room otherwise.</li>
<li><code>POST /rooms</code>: parse JSON via <code>await c.req.json().catch(() =&gt; null)</code>, validate <code>code</code>, <code>name</code>, <code>building</code> (strings) and <code>seats</code> (integer <code>&gt;= 1</code>), append the new room with auto-incremented <code>id</code>, and return <code>c.json(created, 201)</code>.</li>
</ol>
<p>Start the Hono service and test every case:</p>
<pre><code class="language-bash"># Terminal A
npm run start:hono

# Terminal B
curl -s http://127.0.0.1:4001/health
curl -s "http://127.0.0.1:4001/rooms?building=Alpha"
curl -s http://127.0.0.1:4001/rooms/1
curl -s -i http://127.0.0.1:4001/rooms/abc
curl -s -i http://127.0.0.1:4001/rooms/999
curl -s -i -X POST http://127.0.0.1:4001/rooms &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"code":"LAB-C301","name":"Cloud Lab","building":"Gamma","seats":28}'</code></pre>
<p><strong>Expected output (captured summary of the 6 Hono requests above):</strong></p>
<div class="out">GET /health -&gt; 200 ok
GET /rooms?building=Alpha -&gt; 200 [{"id":1,"code":"LAB-A101","name":"AI &amp; IoT Lab","building":"Alpha","seats":30},{"id":2,"code":"LAB-A102","name":"Networks Lab","building":"Alpha","seats":24}]
GET /rooms/1 -&gt; 200 {"id":1,"code":"LAB-A101","name":"AI &amp; IoT Lab","building":"Alpha","seats":30}
GET /rooms/abc -&gt; 400 {"error":"id must be a positive integer"}
GET /rooms/999 -&gt; 404 {"error":"Room not found"}
POST /rooms -&gt; 201 {"id":4,"code":"LAB-C301","name":"Cloud Lab","building":"Gamma","seats":28}</div>
<p><strong>Done when:</strong> Hono serves <code>/health</code> (<code>200 ok</code>), filters <code>?building=Alpha</code> (2 rooms), returns <code>200</code>/<code>400</code>/<code>404</code> for <code>/rooms/1</code>, <code>/rooms/abc</code>, <code>/rooms/999</code>, and returns <code>201</code> on valid <code>POST /rooms</code>.</p>

<h4>Task 5 — Refactor the NestJS room directory service with @Injectable DI &amp; ParseIntPipe (CLO2)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-17-19-nestjs-hono">Slot 17–19</a> highlights three exam-critical NestJS pillars: (1) building blocks <code>@Module</code>, <code>@Controller</code>, and <code>@Injectable</code> providers injected via <code>constructor</code>; (2) route parameters arrive as <strong>strings</strong>, so you must attach <code>@Param('id', ParseIntPipe)</code> to convert &amp; reject non-numeric IDs with <code>400 Bad Request</code>; and (3) built-in HTTP exceptions like <code>NotFoundException</code> and <code>BadRequestException</code> produce consistent JSON error responses automatically.</p>
<p>Open <code>services/nestjs-rooms/app.ts</code>, expand the <code>@nestjs/common</code> import to include <code>BadRequestException, Body, HttpCode, Inject, Injectable, NotFoundException, ParseIntPipe, Post, Query</code> (alongside the starter&#39;s <code>Controller, Get, Module, Param</code>), and refactor it properly:</p>
<ol>
<li>Create an <code>@Injectable() class RoomsService</code> holding the <code>rooms</code> array and methods <code>findAll(building?)</code>, <code>findOne(id: number)</code> (throwing <code>new NotFoundException(...)</code> with any clear message, e.g. <code>Room &#36;{id} not found</code>, when missing), and <code>create(payload)</code> (throwing <code>new BadRequestException(...)</code> on invalid fields).</li>
<li>Register <code>providers: [RoomsService]</code> inside <code>@Module({ controllers: [RoomsController], providers: [RoomsService] })</code>.</li>
<li>Inject it into <code>RoomsController</code> via <code>constructor(@Inject(RoomsService) private readonly roomsService: RoomsService) {}</code> (note: adding explicit <code>@Inject(RoomsService)</code> guarantees DI works under both fast <code>tsx</code>/esbuild and standard <code>tsc</code>/<code>@nestjs/cli</code>!).</li>
<li>Wire <code>@Get()</code> with <code>@Query('building')</code>, <code>@Get(':id')</code> with <code>@Param('id', ParseIntPipe) id: number</code>, and <code>@Post()</code> with <code>@HttpCode(201)</code> + <code>@Body()</code>.</li>
</ol>
<p>Start NestJS and test every route:</p>
<pre><code class="language-bash"># Terminal A
npm run start:nest

# Terminal B
curl -s "http://127.0.0.1:4002/rooms?building=Beta"
curl -s http://127.0.0.1:4002/rooms/1
curl -s -i http://127.0.0.1:4002/rooms/abc
curl -s -i http://127.0.0.1:4002/rooms/999
curl -s -i -X POST http://127.0.0.1:4002/rooms &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"code":"LAB-C302","name":"Security Lab","building":"Gamma","seats":25}'</code></pre>
<p><strong>Expected output (captured summary of the 5 NestJS requests above):</strong></p>
<div class="out">GET /rooms?building=Beta -&gt; 200 [{"id":3,"code":"LAB-B201","name":"Robotics Lab","building":"Beta","seats":20}]
GET /rooms/1 -&gt; 200 {"id":1,"code":"LAB-A101","name":"AI &amp; IoT Lab","building":"Alpha","seats":30}
GET /rooms/abc (ParseIntPipe) -&gt; 400 {"message":"Validation failed (numeric string is expected)","error":"Bad Request","statusCode":400}
GET /rooms/999 (NotFoundException) -&gt; 404 {"message":"Room 999 not found","error":"Not Found","statusCode":404}
POST /rooms -&gt; 201 {"id":4,"code":"LAB-C302","name":"Security Lab","building":"Gamma","seats":25}</div>
<p>Look at line 3: you wrote ZERO manual regex for <code>/rooms/abc</code> — NestJS&#39;s <code>ParseIntPipe</code> automatically rejected it with <code>400 {"message":"Validation failed (numeric string is expected)","error":"Bad Request","statusCode":400}</code>, and converted <code>'1'</code> into the number <code>1</code> so <code>/rooms/1</code> returned <code>LAB-A101</code>! Want to go deeper into NestJS later? See <a href="/courses/nestjs/learn?lessonSlug=nst-1-3-controller">NestJS 1.3 — Controllers</a> and <a href="/courses/nestjs/learn?lessonSlug=nst-2-1-di-la-gi">NestJS 2.1 — Dependency Injection</a>.</p>
<p><strong>Done when:</strong> <code>RoomsService</code> uses <code>@Injectable()</code> + <code>providers: [RoomsService]</code>, <code>GET /rooms/1</code> returns <code>200 LAB-A101</code>, <code>GET /rooms/abc</code> returns <code>400</code> from <code>ParseIntPipe</code>, <code>GET /rooms/999</code> returns <code>404</code> from <code>NotFoundException</code>, and <code>POST /rooms</code> returns <code>201</code>.</p>

<h4>Task 6 — Complete the Framework Choice ADR &amp; pass all 13 automated checks twice</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-1-nestjs-hono">Lesson 8.1</a> closes with the most valuable engineering principle of Chapter 8: <em>&ldquo;Don&#39;t reach for NestJS on a tiny 3-resource API just because it sounds advanced — match tool weight to project scale.&rdquo;</em> Senior engineers document trade-offs in an Architecture Decision Record (ADR) rather than arguing from hype.</p>
<ol>
<li>Fill in every <code>TODO</code> in <code>docs/framework-choice.md</code>: complete the 3-row comparison table (Express, NestJS, Hono) and justify all 3 engineering scenarios (Scenario A: 85-min PE / 3-resource tool → Express; Scenario B: Cloudflare Workers campus availability edge proxy → Hono; Scenario C: 15-developer 20-module enterprise ERP → NestJS) with an explicit <code>Trade-off:</code> bullet for each.</li>
<li>Make sure your latest hardened Express server is running on port <code>9999</code> (if you have not restarted it since editing <code>app.js</code> in Task 3, press <code>Ctrl+C</code> in Terminal 1 and run <code>npm start</code> again!), then run <code>npm run verify</code> <strong>twice in a row</strong> (<code>verify.mjs</code> automatically tests fail-fast env config, Express, MongoDB indexes &amp; explain, Aggregation Pipeline, spawns &amp; tests Hono and NestJS cleanly, and checks your ADR):</li>
</ol>
<pre><code class="language-bash">echo "=== Run 1 ==="
npm run verify
echo "=== Run 2 (consecutive idempotency check) ==="
npm run verify</code></pre>
<p><strong>Expected output (two consecutive clean runs; <code>npm run verify</code> prints lines <code>[PASS] [1/13]</code> through <code>Summary: 13/13 passed</code>):</strong></p>
<div class="out">=== Run 1 ===
[PASS] [1/13] Fail-fast env config, .gitignore (.env) &amp; no hardcoded password — fail-fast=ok, .env gitignored, password via config
[PASS] [2/13] Helmet security headers &amp; hidden X-Powered-By — nosniff=ok, x-powered-by=hidden
[PASS] [3/13] Zod boundary validation rejects invalid &amp; extra fields (400) — booking=400 (3 issues), login=400
[PASS] [4/13] Zod accepts clean booking &amp; computes server-side totalFee (201) — status=201, totalFee=200
[PASS] [5/13] Rate limiter blocks brute-force login on 6th attempt (429) — statuses=[401,401,401,401,401,429], RateLimit header present
[PASS] [6/13] MongoDB duplicate emails cleaned &amp; unique index returns 409 — users(email)=unique, duplicate POST=409
[PASS] [7/13] MongoDB explain() confirms IXSCAN on users &amp; bookings — users=IXSCAN (docs=1), bookings=IXSCAN (docs=2)
[PASS] [8/13] Aggregation pipeline /api/reports/room-usage matches confirmed totals — LAB-B201:600/5h/2, LAB-A101:500/5h/2, LAB-A102:160/2h/1
[PASS] [9/13] Hono service: /health and /rooms?building=Alpha filter — health=ok, Alpha=2 rooms
[PASS] [10/13] Hono service: /rooms/:id (200/400/404) &amp; POST /rooms (201) — get=200/400/404, post=201
[PASS] [11/13] NestJS service: @Injectable DI + ParseIntPipe + ?building=Beta — DI+ParseIntPipe verified, Beta=LAB-B201
[PASS] [12/13] NestJS service: ParseIntPipe (200/400/404) &amp; POST /rooms (201) — get=200/400/404, post=201
[PASS] [13/13] Framework Choice ADR (docs/framework-choice.md) complete — 0 TODOs, 3 Trade-off lines
Summary: 13/13 passed

=== Run 2 (consecutive idempotency check) ===
[PASS] [1/13] Fail-fast env config, .gitignore (.env) &amp; no hardcoded password — fail-fast=ok, .env gitignored, password via config
[PASS] [2/13] Helmet security headers &amp; hidden X-Powered-By — nosniff=ok, x-powered-by=hidden
[PASS] [3/13] Zod boundary validation rejects invalid &amp; extra fields (400) — booking=400 (3 issues), login=400
[PASS] [4/13] Zod accepts clean booking &amp; computes server-side totalFee (201) — status=201, totalFee=200
[PASS] [5/13] Rate limiter blocks brute-force login on 6th attempt (429) — statuses=[401,401,401,401,401,429], RateLimit header present
[PASS] [6/13] MongoDB duplicate emails cleaned &amp; unique index returns 409 — users(email)=unique, duplicate POST=409
[PASS] [7/13] MongoDB explain() confirms IXSCAN on users &amp; bookings — users=IXSCAN (docs=1), bookings=IXSCAN (docs=2)
[PASS] [8/13] Aggregation pipeline /api/reports/room-usage matches confirmed totals — LAB-B201:600/5h/2, LAB-A101:500/5h/2, LAB-A102:160/2h/1
[PASS] [9/13] Hono service: /health and /rooms?building=Alpha filter — health=ok, Alpha=2 rooms
[PASS] [10/13] Hono service: /rooms/:id (200/400/404) &amp; POST /rooms (201) — get=200/400/404, post=201
[PASS] [11/13] NestJS service: @Injectable DI + ParseIntPipe + ?building=Beta — DI+ParseIntPipe verified, Beta=LAB-B201
[PASS] [12/13] NestJS service: ParseIntPipe (200/400/404) &amp; POST /rooms (201) — get=200/400/404, post=201
[PASS] [13/13] Framework Choice ADR (docs/framework-choice.md) complete — 0 TODOs, 3 Trade-off lines
Summary: 13/13 passed</div>
<p><strong>Done when:</strong> Both consecutive runs print <code>Summary: 13/13 passed</code> with zero failures and zero leftover test records in MongoDB.</p>

<h3>⚠️ Common mistakes</h3>

<div class="pitfall co-tieu-de"><p><strong>Trap — Adding <code>unique: true</code> to an existing Mongoose schema and assuming MongoDB cleans old duplicates.</strong> It does not! As you saw in Task 1, calling <code>createIndex({ email: 1 }, { unique: true })</code> or <code>syncIndexes()</code> on a collection that already contains two rows with <code>an.nguyen@fpt.edu.vn</code> immediately crashes with <code>E11000 duplicate key error</code>, leaving your app WITHOUT the unique index! Always run an aggregation deduplication script first, verify 0 duplicates remain, and only then sync the unique index.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting <code>app.set('trust proxy', 1)</code> (or setting it to <code>true</code>) with <code>express-rate-limit</code> behind nginx/Cloudflare.</strong> If you leave <code>trust proxy</code> off behind a reverse proxy, <code>req.ip</code> is always <code>127.0.0.1</code> — every user on your site shares ONE rate-limit bucket, so one attacker locks out everyone! Conversely, setting <code>app.set('trust proxy', true)</code> trusts arbitrary client-spoofed <code>X-Forwarded-For</code> headers, letting attackers bypass rate limits by rotating a fake IP on every request. Set the exact hop count (<code>1</code> behind nginx, or <code>2</code> behind Cloudflare → nginx) and verify with <code>express-rate-limit</code>.</p></div>

<ul>
<li><strong>Forgetting <code>.strict()</code> in Zod schemas:</strong> By default, <code>z.object({...})</code> strips unknown fields silently instead of rejecting them. While stripping already stops mass assignment, chaining <code>.strict()</code> returns a crystal-clear <code>400 unrecognized_keys</code> error so buggy clients (or attackers probing <code>role</code>/<code>totalFee</code>) fail loudly at the boundary.</li>
<li><strong>Running <code>tsx</code> on NestJS without <code>--tsconfig</code> or <code>@Inject(...)</code>:</strong> <code>tsx</code> uses esbuild under the hood — it needs <code>--tsconfig</code> pointing to <code>experimentalDecorators: true</code>, and because esbuild does not emit <code>design:paramtypes</code> metadata, constructor DI requires <code>@Inject(RoomsService)</code> when running directly via <code>tsx</code> (whereas standard <code>nest start</code> uses <code>tsc</code> with <code>emitDecoratorMetadata: true</code>).</li>
<li><strong>Putting <code>$lookup</code> BEFORE <code>$match</code> and <code>$group</code> in an Aggregation Pipeline:</strong> If you join every booking (including cancelled ones — for example, a hypothetical large production collection with tens of thousands of bookings) against <code>rooms</code> first and filter/group later, MongoDB performs an unnecessary lookup for every single booking document and cannot use the <code>{ status: 1, roomId: 1 }</code> index! Always place <code>$match</code> first, then <code>$group</code>, then <code>$lookup</code> on the tiny grouped result (only 3 rooms!).</li>
<li><strong>Reaching for NestJS on a 3-resource PE or mini-tool:</strong> Under an 85-minute exam clock, Express + Mongoose + Zod gets you from empty folder to working API in 10 minutes; NestJS&#39;s decorators, modules, and TypeScript compile config pay off on large multi-developer codebases, not tiny CRUD prototypes.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try each task on your own first. Open only one hint level at a time if you get stuck.</p>

<details><summary>Hint 1 — Direction &amp; middleware ordering (Task 2 &amp; Task 3)</summary>
<ul>
<li>Middleware order in <code>app.js</code> matters: <code>app.set('trust proxy', 1)</code> → <code>helmet()</code> → <code>morgan()</code> → <code>express.json()</code> → route-specific <code>loginLimiter</code> → <code>validateBody(schema)</code> → route handler → centralized error handler at the very bottom.</li>
<li>In <code>scripts/fix-indexes.js</code>, group users by <code>$email</code> after sorting by <code>createdAt: 1</code> so <code>ids[0]</code> is the oldest account to keep and <code>ids.slice(1)</code> are the duplicates to remove before calling <code>syncIndexes()</code>.</li>
<li>In <code>GET /api/reports/room-usage</code>, remember MongoDB&#39;s collection name for model <code>'Room'</code> is plural lowercase <code>'rooms'</code> — that is what goes in <code>$lookup.from</code>!</li>
</ul>
</details>

<details><summary>Hint 2 — Exact Zod, rateLimit &amp; Aggregation shapes (Task 2 &amp; Task 3)</summary>
<pre><code class="language-javascript">// Zod 4 strict object + safeParse
const createBookingSchema = z.object({
  roomId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  userId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  hours: z.number().int().min(1).max(8),
  purpose: z.string().trim().min(3).max(120),
}).strict();

// express-rate-limit v8
const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: config.loginRateLimitMax,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many login attempts, please try again later' },
});

// Aggregation pipeline skeleton
await Booking.aggregate([
  { $match: { status: 'confirmed' } },
  { $group: { _id: '$roomId', bookingCount: { $sum: 1 }, totalHours: { $sum: '$hours' }, totalRevenue: { $sum: '$totalFee' } } },
  { $lookup: { from: 'rooms', localField: '_id', foreignField: '_id', as: 'room' } },
  { $unwind: '$room' },
  { $project: { _id: 0, roomCode: '$room.code', roomName: '$room.name', building: '$room.building', bookingCount: 1, totalHours: 1, totalRevenue: 1 } },
  { $sort: { totalRevenue: -1, roomCode: 1 } },
]);</code></pre>
</details>

<details><summary>Hint 3 — Near-solution for Hono &amp; NestJS (Task 4 &amp; Task 5)</summary>
<pre><code class="language-typescript">// Hono: check integer param + query filter
const building = c.req.query('building');
const rawId = c.req.param('id');
if (!/^&#92;d+$/.test(rawId) || Number(rawId) &lt; 1) return c.json({ error: 'id must be a positive integer' }, 400);

// NestJS: @Injectable + constructor DI + ParseIntPipe + NotFoundException
@Controller('rooms')
class RoomsController {
  constructor(@Inject(RoomsService) private readonly roomsService: RoomsService) {}

  @Get()
  findAll(@Query('building') building?: string) {
    return this.roomsService.findAll(building);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.roomsService.findOne(id);
  }
}</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — Reproduced all 6 starter failures</td><td>1.5</td><td>Observed <code>E11000</code>, <code>COLLSCAN</code>, forged <code>201</code> booking, no <code>429</code>, wrong report, and NestJS string-param bug (<code>2/13 passed</code>).</td></tr>
<tr><td>Task 2 — Fail-fast env, Helmet, Morgan, Zod strict &amp; rate limit</td><td>2</td><td><code>verify.mjs</code> checks <code>[1]</code>–<code>[5]</code> PASS: fail-fast <code>config/env.js</code> + <code>.env</code> gitignored + no hardcoded password, <code>nosniff</code> + hidden <code>X-Powered-By</code>, <code>400</code> on bad/extra fields, <code>201</code> server fee, <code>429</code> on 6th login.</td></tr>
<tr><td>Task 3 — Dedup + unique/compound indexes (<code>IXSCAN</code>) &amp; Aggregation</td><td>2</td><td><code>verify.mjs</code> checks <code>[6]</code>–<code>[8]</code> PASS: 0 duplicate emails, <code>409</code> on duplicate insert, <code>IXSCAN</code> on both collections, exact pipeline revenue figures.</td></tr>
<tr><td>Task 4 — Hono edge-ready service (CLO2)</td><td>1.5</td><td><code>verify.mjs</code> checks <code>[9]</code>–<code>[10]</code> PASS: <code>/health</code>, <code>?building=Alpha</code>, <code>/rooms/:id</code> (<code>200/400/404</code>), <code>POST /rooms</code> (<code>201</code>).</td></tr>
<tr><td>Task 5 — NestJS DI + <code>ParseIntPipe</code> service (CLO2)</td><td>2</td><td><code>verify.mjs</code> checks <code>[11]</code>–<code>[12]</code> PASS: <code>@Injectable()</code> + <code>providers:</code> + <code>ParseIntPipe</code> (<code>400</code> on <code>/rooms/abc</code>, <code>200</code> on <code>/rooms/1</code>, <code>404</code> on <code>/rooms/999</code>, <code>201</code> on <code>POST</code>).</td></tr>
<tr><td>Task 6 — Framework Choice ADR &amp; 2× consecutive verify</td><td>1</td><td><code>verify.mjs</code> check <code>[13]</code> PASS and two back-to-back runs both print <code>Summary: 13/13 passed</code>.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All 13 automated checks green twice in a row.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Below is the complete, verified reference solution for every file you modified, followed by why each decision was made.</p>

<h4>1. <code>schemas/booking.schema.js</code> &amp; <code>middlewares/validate.js</code></h4>
<pre><code class="language-javascript">// schemas/booking.schema.js
const { z } = require('zod');

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Must be a valid 24-character hex ObjectId');

const createBookingSchema = z
  .object({
    roomId: objectIdSchema,
    userId: objectIdSchema,
    hours: z.number().int().min(1).max(8),
    purpose: z.string().trim().min(3).max(120),
  })
  .strict();

const loginSchema = z
  .object({
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(6).max(128),
  })
  .strict();

module.exports = { createBookingSchema, loginSchema };

// middlewares/validate.js
function validateBody(schema) {
  return (req, res, next) =&gt; {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const details = result.error.issues.map((issue) =&gt; ({
        field: issue.path.join('.') || '_body',
        code: issue.code,
        message: issue.message,
      }));
      return res.status(400).json({ error: 'Validation failed', details });
    }
    req.body = result.data;
    next();
  };
}

module.exports = { validateBody };</code></pre>
<p><strong>Why:</strong> Putting Zod validation in a reusable middleware enforces &ldquo;validate at the boundary&rdquo;. Chaining <code>.strict()</code> catches mass-assignment probes (<code>role</code>, <code>totalFee</code>) loudly with <code>400</code> instead of silently ignoring or saving them, and reassigning <code>req.body = result.data</code> ensures trimmed/lowercased values reach the handler.</p>

<h4>2. <code>models/User.js</code> &amp; <code>models/Booking.js</code></h4>
<pre><code class="language-javascript">// models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);

// models/Booking.js
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    hours: { type: Number, required: true, min: 1, max: 8 },
    totalFee: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
    purpose: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

bookingSchema.index({ status: 1, roomId: 1 });

module.exports = mongoose.model('Booking', bookingSchema);</code></pre>
<p><strong>Why:</strong> <code>email: { unique: true, index: true }</code> delivers two wins in one line — database-level uniqueness (<code>11000</code> → <code>409</code>) and fast <code>IXSCAN</code> login lookup. The compound index <code>{ status: 1, roomId: 1 }</code> follows the ESR (Equality-Sort-Range) order so filtering <code>status: 'confirmed'</code> uses an index scan immediately.</p>

<h4>3. <code>app.js</code></h4>
<pre><code class="language-javascript">const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const { rateLimit } = require('express-rate-limit');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');
const { validateBody } = require('./middlewares/validate');
const { createBookingSchema, loginSchema } = require('./schemas/booking.schema');

function createApp(config) {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  if (config.nodeEnv !== 'test') {
    app.use(morgan('tiny'));
  }
  app.use(express.json({ limit: '100kb' }));

  const loginLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: config.loginRateLimitMax,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many login attempts, please try again later' },
  });

  app.get('/api/health', (req, res) =&gt; {
    res.json({ status: 'ok', service: 'labflow-api' });
  });

  app.post('/api/auth/login', loginLimiter, validateBody(loginSchema), async (req, res) =&gt; {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).lean();
    // Demo only: in production, store &amp; compare a bcrypt password hash (never plain text)
    if (!user || password !== config.demoLoginPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    res.json({ ok: true, email: user.email, role: user.role });
  });

  app.get('/api/users/by-email', async (req, res) =&gt; {
    const email = String(req.query.email || '').toLowerCase().trim();
    if (!email) return res.status(400).json({ error: 'email query is required' });
    const user = await User.findOne({ email }).lean();
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  });

  app.post('/api/users', async (req, res) =&gt; {
    const user = await User.create({
      name: req.body.name,
      email: req.body.email,
      role: 'student',
    });
    res.status(201).json(user);
  });

  app.get('/api/rooms', async (req, res) =&gt; {
    const rooms = await Room.find().sort({ code: 1 }).lean();
    res.json(rooms);
  });

  // Boundary validation already guaranteed req.body is clean &amp; strict — no forged totalFee or extra fields
  app.post('/api/bookings', validateBody(createBookingSchema), async (req, res) =&gt; {
    const { roomId, userId, hours, purpose } = req.body;
    const room = await Room.findById(roomId).lean();
    if (!room) return res.status(404).json({ error: 'Room not found' });
    const booking = await Booking.create({
      roomId,
      userId,
      hours,
      totalFee: room.hourlyRate * hours,
      status: 'confirmed',
      purpose,
    });
    res.status(201).json(booking);
  });

  // MongoDB Aggregation Pipeline: filter -&gt; group -&gt; lookup room -&gt; unwind -&gt; project -&gt; sort
  app.get('/api/reports/room-usage', async (req, res) =&gt; {
    const report = await Booking.aggregate([
      { $match: { status: 'confirmed' } },
      {
        $group: {
          _id: '$roomId',
          bookingCount: { $sum: 1 },
          totalHours: { $sum: '$hours' },
          totalRevenue: { $sum: '$totalFee' },
        },
      },
      {
        $lookup: {
          from: 'rooms',
          localField: '_id',
          foreignField: '_id',
          as: 'room',
        },
      },
      { $unwind: '$room' },
      {
        $project: {
          _id: 0,
          roomCode: '$room.code',
          roomName: '$room.name',
          building: '$room.building',
          bookingCount: 1,
          totalHours: 1,
          totalRevenue: 1,
        },
      },
      { $sort: { totalRevenue: -1, roomCode: 1 } },
    ]);
    res.json(report);
  });

  app.use((err, req, res, next) =&gt; {
    void next;
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Duplicate key conflict' });
    }
    if (err.name === 'CastError' || err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: config.nodeEnv === 'production' ? 'Internal server error' : err.message });
  });

  return app;
}

module.exports = { createApp };</code></pre>
<p><strong>Why:</strong> <code>loginLimiter</code> runs <em>before</em> <code>validateBody</code> and MongoDB lookup so brute-force floods are blocked cheaply in memory before hitting the database. Computing <code>totalFee: room.hourlyRate * hours</code> strictly from the database room record closes price-tampering bugs. Putting <code>$match</code> and <code>$group</code> before <code>$lookup</code> minimizes work inside MongoDB.</p>

<h4>4. <code>scripts/fix-indexes.js</code></h4>
<pre><code class="language-javascript">const mongoose = require('mongoose');
const { loadConfig } = require('../config/env');
const User = require('../models/User');
const Room = require('../models/Room');
const Booking = require('../models/Booking');

function findWinningStage(plan) {
  if (!plan) return 'UNKNOWN';
  if (plan.stage === 'IXSCAN' || plan.stage === 'COLLSCAN') return plan.stage;
  return findWinningStage(plan.inputStage || (plan.inputStages &amp;&amp; plan.inputStages[0]));
}

async function main() {
  const config = loadConfig();
  await mongoose.connect(config.mongoUri, { autoIndex: false });

  // 1. Find and delete duplicate emails (keep the earliest createdAt record per email)
  const duplicates = await User.aggregate([
    { $sort: { createdAt: 1, _id: 1 } },
    { $group: { _id: '$email', ids: { $push: '$_id' }, count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
  ]);

  let removed = 0;
  for (const dup of duplicates) {
    const idsToDelete = dup.ids.slice(1);
    const res = await User.deleteMany({ _id: { $in: idsToDelete } });
    removed += res.deletedCount;
  }
  console.log(&#96;Deduplicated users: duplicateGroups=&#36;{duplicates.length}, removedDocs=&#36;{removed}&#96;);

  // 2. Sync schema indexes (unique email on User, compound { status: 1, roomId: 1 } on Booking)
  await User.syncIndexes();
  await Room.syncIndexes();
  await Booking.syncIndexes();
  console.log('Indexes synced successfully: users(email unique), bookings(status_1_roomId_1)');

  // 3. Prove IXSCAN with explain('executionStats')
  const sampleRoom = await Room.findOne({ code: 'LAB-A101' }).lean();
  const userExp = await User.find({ email: 'an.nguyen@fpt.edu.vn' }).explain('executionStats');
  const bookingExp = await Booking.find({ status: 'confirmed', roomId: sampleRoom._id }).explain('executionStats');

  console.log(
    &#96;User query plan: stage=&#36;{findWinningStage(userExp.queryPlanner.winningPlan)}, totalDocsExamined=&#36;{userExp.executionStats.totalDocsExamined}&#96;
  );
  console.log(
    &#96;Booking query plan: stage=&#36;{findWinningStage(bookingExp.queryPlanner.winningPlan)}, totalDocsExamined=&#36;{bookingExp.executionStats.totalDocsExamined}&#96;
  );

  await mongoose.disconnect();
}

main().catch((err) =&gt; {
  console.error('Index fix failed:', err.message);
  process.exit(1);
});</code></pre>
<p><strong>Why:</strong> Deduplicating in a deterministic <code>createdAt: 1</code> order guarantees the original student account survives while the duplicate is deleted before <code>syncIndexes()</code> builds the unique constraint.</p>

<h4>5. <code>services/hono-rooms/server.js</code></h4>
<pre><code class="language-javascript">// services/hono-rooms/server.js — Hono edge-ready microservice (CLO2)
const { Hono } = require('hono');
const { serve } = require('@hono/node-server');

const rooms = [
  { id: 1, code: 'LAB-A101', name: 'AI &amp; IoT Lab', building: 'Alpha', seats: 30 },
  { id: 2, code: 'LAB-A102', name: 'Networks Lab', building: 'Alpha', seats: 24 },
  { id: 3, code: 'LAB-B201', name: 'Robotics Lab', building: 'Beta', seats: 20 },
];

const app = new Hono();

app.get('/health', (c) =&gt; c.text('ok'));

app.get('/rooms', (c) =&gt; {
  const building = c.req.query('building');
  if (!building) return c.json(rooms);
  const filtered = rooms.filter((r) =&gt; r.building.toLowerCase() === building.trim().toLowerCase());
  return c.json(filtered);
});

app.get('/rooms/:id', (c) =&gt; {
  const rawId = c.req.param('id');
  if (!/^&#92;d+$/.test(rawId) || Number(rawId) &lt; 1) {
    return c.json({ error: 'id must be a positive integer' }, 400);
  }
  const found = rooms.find((r) =&gt; r.id === Number(rawId));
  if (!found) return c.json({ error: 'Room not found' }, 404);
  return c.json(found);
});

app.post('/rooms', async (c) =&gt; {
  const body = await c.req.json().catch(() =&gt; null);
  if (
    !body ||
    typeof body.code !== 'string' ||
    typeof body.name !== 'string' ||
    typeof body.building !== 'string' ||
    !Number.isInteger(body.seats) ||
    body.seats &lt; 1
  ) {
    return c.json({ error: 'code, name, building (string) and seats (integer &gt;= 1) are required' }, 400);
  }
  const nextId = rooms.reduce((max, r) =&gt; Math.max(max, r.id), 0) + 1;
  const created = {
    id: nextId,
    code: body.code.trim().toUpperCase(),
    name: body.name.trim(),
    building: body.building.trim(),
    seats: body.seats,
  };
  rooms.push(created);
  return c.json(created, 201);
});

const port = Number(process.env.HONO_PORT || 4001);
const server = serve({ fetch: app.fetch, port }, () =&gt; {
  console.log(&#96;Hono rooms service listening on port &#36;{port}&#96;);
});

process.on('SIGINT', () =&gt; server.close(() =&gt; process.exit(0)));
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));</code></pre>
<p><strong>Why:</strong> Hono&#39;s Web-Standard <code>Context c</code> API stays completely decoupled from Node-specific <code>req</code>/<code>res</code> objects, so the exact same <code>app</code> object can deploy unchanged to Cloudflare Workers, Deno, Bun, or Node.</p>

<h4>6. <code>services/nestjs-rooms/app.ts</code></h4>
<pre><code class="language-typescript">// services/nestjs-rooms/app.ts — NestJS structured microservice (CLO2)
import 'reflect-metadata';
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  Injectable,
  Module,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

interface RoomItem {
  id: number;
  code: string;
  name: string;
  building: string;
  seats: number;
}

@Injectable()
class RoomsService {
  private readonly rooms: RoomItem[] = [
    { id: 1, code: 'LAB-A101', name: 'AI &amp; IoT Lab', building: 'Alpha', seats: 30 },
    { id: 2, code: 'LAB-A102', name: 'Networks Lab', building: 'Alpha', seats: 24 },
    { id: 3, code: 'LAB-B201', name: 'Robotics Lab', building: 'Beta', seats: 20 },
  ];

  findAll(building?: string): RoomItem[] {
    if (!building) return this.rooms;
    return this.rooms.filter((r) =&gt; r.building.toLowerCase() === building.trim().toLowerCase());
  }

  findOne(id: number): RoomItem {
    const found = this.rooms.find((r) =&gt; r.id === id);
    if (!found) throw new NotFoundException(&#96;Room &#36;{id} not found&#96;);
    return found;
  }

  create(payload: any): RoomItem {
    if (
      !payload ||
      typeof payload.code !== 'string' ||
      typeof payload.name !== 'string' ||
      typeof payload.building !== 'string' ||
      !Number.isInteger(payload.seats) ||
      payload.seats &lt; 1
    ) {
      throw new BadRequestException('code, name, building (string) and seats (integer &gt;= 1) are required');
    }
    const nextId = this.rooms.reduce((max, r) =&gt; Math.max(max, r.id), 0) + 1;
    const created: RoomItem = {
      id: nextId,
      code: payload.code.trim().toUpperCase(),
      name: payload.name.trim(),
      building: payload.building.trim(),
      seats: payload.seats,
    };
    this.rooms.push(created);
    return created;
  }
}

@Controller('rooms')
class RoomsController {
  // @Inject(RoomsService) works seamlessly under both tsx (esbuild) and Nest CLI (tsc emitDecoratorMetadata)
  constructor(@Inject(RoomsService) private readonly roomsService: RoomsService) {}

  @Get()
  findAll(@Query('building') building?: string) {
    return this.roomsService.findAll(building);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.roomsService.findOne(id);
  }

  @Post()
  @HttpCode(201)
  create(@Body() body: any) {
    return this.roomsService.create(body);
  }
}

@Module({
  controllers: [RoomsController],
  providers: [RoomsService],
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { logger: false });
  const port = Number(process.env.NEST_PORT || 4002);
  await app.listen(port);
  console.log(&#96;NestJS rooms service listening on port &#36;{port}&#96;);
}

bootstrap();</code></pre>
<p><strong>Why:</strong> Separating <code>RoomsService</code> (<code>@Injectable()</code>) from <code>RoomsController</code> lets you unit-test the controller with a mock service. Attaching <code>ParseIntPipe</code> converts route strings to numbers and returns Nest&#39;s standard <code>400 Bad Request</code> automatically on invalid input.</p>

<h4>7. <code>docs/framework-choice.md</code></h4>
<pre><code class="language-text"># Architecture Decision Record — Choosing Express vs NestJS vs Hono (CLO2)

## 1. Framework Comparison Table

| Framework | Runtime &amp; Footprint | Structure &amp; DI | Best Fit | Main Cost / Trade-off |
|---|---|---|---|---|
| Express | Node.js only; minimal, tiny core | Unopinionated — team builds MVC, validation, and DI by hand | Small/medium APIs, FPTU 85-min PE, quick prototypes, full custom control | Easy for large teams to drift into inconsistent folder structures without strict conventions |
| NestJS | Node.js (runs on Express or Fastify); heavier TypeScript runtime | Opinionated out-of-the-box: &#96;@Module&#96;, &#96;@Controller&#96;, &#96;@Injectable&#96; DI, Pipes, Guards | Enterprise backends, multi-team codebases (10+ devs) needing shared guardrails | Boilerplate and learning curve are unnecessary overhead for a 3-resource API |
| Hono | Multi-runtime Web Standard (&#96;Request&#96;/&#96;Response&#96;): Cloudflare Workers, Deno, Bun, Node.js | Lightweight routing (&#96;Context c&#96;, &#96;c.req&#96;, &#96;c.json&#96;) with optional typed middleware | Edge/serverless APIs, low-latency proxies, lightweight microservices | Smaller enterprise ecosystem than NestJS; standard Node MongoDB/Mongoose drivers typically do not run directly on edge runtimes, so DB logic needs an origin API or HTTP/proxy layer |

## 2. Real Engineering Scenarios

### Scenario A — FPTU 85-Minute Practical Exam or Small 3-Resource Internal Tool
- **Recommended framework:** Express
- **Why (tied to scenario):** Under an 85-minute clock (or for a 3-resource CRUD tool), Express lets you boot a server, attach Mongoose models, add Zod validation + &#96;helmet&#96; + &#96;express-rate-limit&#96;, and test every route in minutes without wiring modules, decorators, or TypeScript build configs.
- **Trade-off:** You own the architecture discipline yourself — if the project grows to 10+ developers later, you must enforce folder layout, validation boundaries, and error conventions manually.

### Scenario B — Campus Lab Availability Widget &amp; Edge Proxy on Cloudflare Workers
- **Recommended framework:** Hono
- **Why (tied to scenario):** The widget serves high-frequency read requests from Cloudflare Workers right at the network edge close to students, where cold-start speed and Web Standard &#96;Request&#96;/&#96;Response&#96; APIs matter most and Node-only binaries cannot run.
- **Trade-off:** Standard Node MongoDB/Mongoose drivers typically do not run directly on edge runtimes, so write-heavy database logic still needs an origin API or HTTP/proxy data layer.

### Scenario C — 15-Developer Enterprise ERP Backend (20+ Modules, Multi-Team Codebase)
- **Recommended framework:** NestJS
- **Why (tied to scenario):** With 15 developers touching 20+ modules simultaneously, NestJS's opinionated &#96;@Module&#96; encapsulation, constructor dependency injection (&#96;@Injectable&#96;), built-in &#96;ParseIntPipe&#96;/Guards, and TypeScript contracts prevent teams from inventing conflicting patterns and make unit testing with mock providers straightforward.
- **Trade-off:** Higher upfront setup time, TypeScript decorator/DI learning curve for juniors, and extra abstraction layers compared to plain Express or Hono.</code></pre>

<h4>Verified full output (2 consecutive runs)</h4>
<div class="out">=== Run 1 ===
[PASS] [1/13] Fail-fast env config, .gitignore (.env) &amp; no hardcoded password — fail-fast=ok, .env gitignored, password via config
[PASS] [2/13] Helmet security headers &amp; hidden X-Powered-By — nosniff=ok, x-powered-by=hidden
[PASS] [3/13] Zod boundary validation rejects invalid &amp; extra fields (400) — booking=400 (3 issues), login=400
[PASS] [4/13] Zod accepts clean booking &amp; computes server-side totalFee (201) — status=201, totalFee=200
[PASS] [5/13] Rate limiter blocks brute-force login on 6th attempt (429) — statuses=[401,401,401,401,401,429], RateLimit header present
[PASS] [6/13] MongoDB duplicate emails cleaned &amp; unique index returns 409 — users(email)=unique, duplicate POST=409
[PASS] [7/13] MongoDB explain() confirms IXSCAN on users &amp; bookings — users=IXSCAN (docs=1), bookings=IXSCAN (docs=2)
[PASS] [8/13] Aggregation pipeline /api/reports/room-usage matches confirmed totals — LAB-B201:600/5h/2, LAB-A101:500/5h/2, LAB-A102:160/2h/1
[PASS] [9/13] Hono service: /health and /rooms?building=Alpha filter — health=ok, Alpha=2 rooms
[PASS] [10/13] Hono service: /rooms/:id (200/400/404) &amp; POST /rooms (201) — get=200/400/404, post=201
[PASS] [11/13] NestJS service: @Injectable DI + ParseIntPipe + ?building=Beta — DI+ParseIntPipe verified, Beta=LAB-B201
[PASS] [12/13] NestJS service: ParseIntPipe (200/400/404) &amp; POST /rooms (201) — get=200/400/404, post=201
[PASS] [13/13] Framework Choice ADR (docs/framework-choice.md) complete — 0 TODOs, 3 Trade-off lines
Summary: 13/13 passed

=== Run 2 (consecutive idempotency check) ===
[PASS] [1/13] Fail-fast env config, .gitignore (.env) &amp; no hardcoded password — fail-fast=ok, .env gitignored, password via config
[PASS] [2/13] Helmet security headers &amp; hidden X-Powered-By — nosniff=ok, x-powered-by=hidden
[PASS] [3/13] Zod boundary validation rejects invalid &amp; extra fields (400) — booking=400 (3 issues), login=400
[PASS] [4/13] Zod accepts clean booking &amp; computes server-side totalFee (201) — status=201, totalFee=200
[PASS] [5/13] Rate limiter blocks brute-force login on 6th attempt (429) — statuses=[401,401,401,401,401,429], RateLimit header present
[PASS] [6/13] MongoDB duplicate emails cleaned &amp; unique index returns 409 — users(email)=unique, duplicate POST=409
[PASS] [7/13] MongoDB explain() confirms IXSCAN on users &amp; bookings — users=IXSCAN (docs=1), bookings=IXSCAN (docs=2)
[PASS] [8/13] Aggregation pipeline /api/reports/room-usage matches confirmed totals — LAB-B201:600/5h/2, LAB-A101:500/5h/2, LAB-A102:160/2h/1
[PASS] [9/13] Hono service: /health and /rooms?building=Alpha filter — health=ok, Alpha=2 rooms
[PASS] [10/13] Hono service: /rooms/:id (200/400/404) &amp; POST /rooms (201) — get=200/400/404, post=201
[PASS] [11/13] NestJS service: @Injectable DI + ParseIntPipe + ?building=Beta — DI+ParseIntPipe verified, Beta=LAB-B201
[PASS] [12/13] NestJS service: ParseIntPipe (200/400/404) &amp; POST /rooms (201) — get=200/400/404, post=201
[PASS] [13/13] Framework Choice ADR (docs/framework-choice.md) complete — 0 TODOs, 3 Trade-off lines
Summary: 13/13 passed</div>
</details>

<h3>🚀 Extra challenge</h3>
<p>Finished early and want to push toward production senior-level craft? Try these three harder extensions:</p>
<ol>
<li><strong>Per-building monthly revenue breakdown via <code>$facet</code>:</strong> Add <code>GET /api/reports/summary</code> that uses a single MongoDB Aggregation Pipeline with <code>$facet</code> to return both <code>byRoom</code> and <code>byBuilding</code> totals in one database round-trip. <em>Done when:</em> <code>byBuilding</code> shows <code>Alpha: 660</code> and <code>Beta: 600</code> from one query.</li>
<li><strong>Redis-backed distributed rate limiter:</strong> Today <code>express-rate-limit</code> uses an in-memory store, which resets on restart and splits counts across multiple Node replicas. Swap in a Redis store (or write a small atomic Redis <code>INCR</code> + <code>EXPIRE</code> middleware after studying <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4</a>). <em>Done when:</em> restarting Express mid-minute still remembers the 5 failed attempts and returns <code>429</code> on attempt 6.</li>
<li><strong>Custom NestJS Guard &amp; Zod ValidationPipe:</strong> Add a <code>@UseGuards(ApiKeyGuard)</code> decorator protecting <code>POST /rooms</code> in <code>services/nestjs-rooms/app.ts</code> so requests without <code>x-api-key: labflow-dev</code> receive <code>403 Forbidden</code>, and replace manual checks in <code>create()</code> with a custom <code>PipeTransform</code> wrapping Zod. <em>Done when:</em> <code>POST /rooms</code> returns <code>403</code> without the header and <code>400</code> on bad body with the header.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>What real job tasks this lab maps to:</strong> At outsourcing firms (like FPT Software) and product startups, backend interns and juniors are regularly handed three tickets straight out of this lab: (1) &ldquo;Security audit flagged missing headers, unvalidated payloads, and no rate limit on login — harden the Express gateway&rdquo;, (2) &ldquo;Our dashboard analytics endpoint times out under load — add indexes and move the JS loop into a MongoDB aggregation pipeline&rdquo;, and (3) &ldquo;Join a NestJS enterprise repo or build a lightweight Hono edge worker&rdquo;.</p>
<ul>
<li><strong>Interview Q1: &ldquo;Why did our <code>express-rate-limit</code> suddenly block ALL users after we put Express behind nginx/Cloudflare?&rdquo;</strong><br><strong>Model answer:</strong> Because without <code>app.set('trust proxy', 1)</code> (or the exact proxy hop count), Express sees the reverse proxy&#39;s IP (<code>127.0.0.1</code>) as <code>req.ip</code> for every request, pooling all users into one rate-limit bucket. Setting the exact hop count reads the true client IP safely without letting attackers spoof <code>X-Forwarded-For</code> (which happens if you blindly set <code>trust proxy: true</code>).</li>
<li><strong>Interview Q2: &ldquo;When should you use a MongoDB Aggregation Pipeline instead of <code>find()</code> + JavaScript <code>.reduce()</code>?&rdquo;</strong><br><strong>Model answer:</strong> Whenever you filter, group, join (<code>$lookup</code>), or sort across many documents to produce a smaller summary. Running the pipeline inside MongoDB lets the database leverage indexes at <code>$match</code>, avoids serializing and transferring thousands of raw documents over the network into Node.js RAM, and returns only the compact aggregated rows.</li>
<li><strong>Interview Q3: &ldquo;Your team is starting a new Node.js backend — how do you choose between Express, NestJS, and Hono?&rdquo;</strong><br><strong>Model answer:</strong> Match tool weight to team size and runtime. Express fits small/medium Node services or tight prototypes where simplicity wins; NestJS fits large multi-developer enterprise backends that benefit from opinionated modules, DI, Pipes/Guards, and strict TypeScript conventions; Hono fits edge/serverless workloads (Cloudflare Workers, Deno, Bun) where ultra-fast cold starts and Web Standard APIs matter.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Boundary Validation</span><span class="v">Validating and sanitizing every incoming request at the HTTP edge (e.g., Zod middleware) so inner service logic can trust data is clean.</span></div>
<div class="kv"><span class="k">Mass Assignment</span><span class="v">An attack where a client sends unexpected fields (like <code>role</code> or <code>totalFee</code>) hoping the server saves them blindly into the database.</span></div>
<div class="kv"><span class="k">Rate Limiting (429)</span><span class="v">Capping how many requests one IP or user can send in a time window to block brute-force login and API abuse.</span></div>
<div class="kv"><span class="k">COLLSCAN vs IXSCAN</span><span class="v">Scanning every document in a MongoDB collection (<code>COLLSCAN</code>) versus jumping straight to matches via a B-tree index (<code>IXSCAN</code>).</span></div>
<div class="kv"><span class="k">Aggregation Pipeline</span><span class="v">A sequence of MongoDB stages (<code>$match</code>, <code>$group</code>, <code>$lookup</code>, <code>$sort</code>) that transforms and summarizes data inside the database engine.</span></div>
<div class="kv"><span class="k">Dependency Injection (DI)</span><span class="v">A pattern (core to NestJS) where a container instantiates and injects <code>@Injectable()</code> services into constructors rather than controllers creating them manually.</span></div>
<div class="kv"><span class="k">ParseIntPipe</span><span class="v">A built-in NestJS pipe that converts a string route parameter into an integer and automatically returns <code>400 Bad Request</code> if parsing fails.</span></div>
<div class="kv"><span class="k">Edge Runtime</span><span class="v">Lightweight Web-Standard JavaScript servers deployed geographically close to users (e.g., Cloudflare Workers), where Hono shines.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>Harden at the boundary:</strong> combine <code>app.set('trust proxy', 1)</code>, <code>helmet()</code>, <code>morgan()</code>, <code>express-rate-limit</code> (<code>429</code>), and strict Zod schemas (<code>.strict()</code>) so bad payloads and brute-force floods never reach your database.</li>
<li><strong>Clean before indexing:</strong> adding <code>unique: true</code> never fixes existing duplicate records — always deduplicate first, call <code>syncIndexes()</code>, and prove <code>IXSCAN</code> with <code>explain('executionStats')</code>.</li>
<li><strong>Aggregate in MongoDB:</strong> place <code>$match</code> first (index-friendly), then <code>$group</code>, then <code>$lookup</code> + <code>$unwind</code> + <code>$project</code> + <code>$sort</code> instead of pulling whole collections into Node RAM.</li>
<li><strong>Know your CLO2 frameworks:</strong> Hono gives you tiny Web-Standard <code>Context c</code> handlers ready for edge runtimes; NestJS gives large teams <code>@Module</code>, <code>@Controller</code>, <code>@Injectable</code> DI, and <code>ParseIntPipe</code> guardrails.</li>
<li><strong>Match tool weight to scale:</strong> never pick a heavy framework just for hype — Express shines for an 85-minute PE or 3-resource API; see <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-7-1-exam-question-bank">Lesson 7.1 — PE Strategy &amp; Starter Snippet</a> as you prepare for exams.</li>
</ul>

<a class="link-card" href="https://docs.nestjs.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NestJS Official Documentation</span><span class="lc-sub">Reference for @Module, @Controller, @Injectable DI, Pipes (ParseIntPipe), Guards, and Nest CLI commands covered in CLO2.</span></span>
</a>
<a class="link-card" href="https://hono.dev/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Hono Official Documentation</span><span class="lc-sub">Guide to Context c, routing, Node.js adapter (@hono/node-server), and deploying the same app to Cloudflare Workers, Deno, or Bun.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/using-middleware.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Express — Using Middleware</span><span class="lc-sub">Official reference on ordering application-level, router-level, third-party (helmet, morgan, rate-limit), and error-handling middleware.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/manual/crud/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MongoDB Manual — CRUD, Indexes &amp; Aggregation</span><span class="lc-sub">Official MongoDB docs covering explain('executionStats'), unique/compound indexes, and aggregation pipeline stages.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Mongoose Schema &amp; Index Guide</span><span class="lc-sub">Details on schema indexes, syncIndexes(), autoIndex in production, and Model.aggregate() in Mongoose 9.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Thực hành Lab 8 · Gia cố production, Index &amp; Aggregation MongoDB, Hono &amp; NestJS (CLO2)</span>
<h2>Gia cố LabFlow cho production, sửa bẫy unique index &amp; Aggregation Pipeline, và dựng dịch vụ Hono + NestJS</h2>
<p class="lead">Một API Express chỉ chạy ra <code>200 OK</code> trên máy cá nhân chưa đủ để giao cho người dùng thật: kẻ xấu sẽ dò mật khẩu liên tục, payload gài trường lạ vượt qua mấy dòng <code>if</code> viết tay, truy vấn không có index quét sạch cả collection, còn vòng lặp JavaScript kéo toàn bộ dữ liệu vào RAM của Node. Trong lab này, bạn gia cố <strong>LabFlow</strong> cho đợt chạy thử nghiệm thật (<code>helmet</code>, <code>morgan</code>, kiểm tra dữ liệu tại ranh giới bằng <strong>Zod strict</strong>, giới hạn tần suất <code>express-rate-limit</code> kèm <code>trust proxy</code>), vượt qua bẫy kinh điển khi thêm <code>unique</code> index lên dữ liệu cũ đã có email trùng để chứng minh <code>IXSCAN</code>, thay vòng lặp báo cáo sai bằng <strong>MongoDB Aggregation Pipeline</strong>, và tự tay chạy hai framework thuộc CLO2 của giáo trình song song nhau: <strong>Hono</strong> (nhẹ, sẵn sàng cho edge) và <strong>NestJS</strong> (kiến trúc có định hướng với DI + <code>ParseIntPipe</code>).</p>

<h3>🎬 Bối cảnh</h3>
<p>Sau khi vượt qua 6 cổng kiểm toán dự án ở <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-lab-6">Lab 6</a>, nhóm SWP391 của bạn chuẩn bị đưa <strong>LabFlow</strong> vào chạy thử nghiệm thật cho hơn 500 sinh viên FPTU. Đồng thời, tech lead giao cho bạn một ticket hai phần trước ngày lên sóng: <strong>(A) gia cố back-end Express + MongoDB cho lưu lượng production</strong> và <strong>(B) chạy thử nghiệm kỹ thuật (technical spike) so sánh Hono và NestJS (CLO2)</strong> trên một dịch vụ nhỏ quản lý danh mục phòng (Room Directory) để cả nhóm biết khi nào chọn công cụ nào. Khi mở mã khởi đầu lên kiểm tra, <strong>sáu sự cố thật</strong> lộ ra ngay lập tức:</p>
<ul>
<li><strong>Lỗ hổng 1 (Lộ công nghệ &amp; thiếu header bảo mật):</strong> <code>GET /api/health</code> vẫn để lộ <code>X-Powered-By: Express</code> và thiếu <code>X-Content-Type-Options: nosniff</code> / <code>X-Frame-Options</code> vì chưa gắn <code>helmet()</code> và <code>morgan()</code>.</li>
<li><strong>Lỗ hổng 2 (Không validate ở ranh giới — dính mass assignment &amp; sửa tiền):</strong> <code>POST /api/bookings</code> chỉ kiểm sơ sài <code>if (!roomId)</code>. Kẻ xấu gửi <code>{"hours": -5, "totalFee": 0, "role": "admin"}</code> là lưu thẳng một đơn đặt phòng âm giờ, giá 0 đồng vào MongoDB!</li>
<li><strong>Lỗ hổng 3 (Không chặn brute-force — thử mật khẩu hàng loạt):</strong> Gửi 6 request đăng nhập sai liên tiếp tới <code>POST /api/auth/login</code> đều bị xử lý trả <code>401</code>, không hề có chặn <code>429 Too Many Requests</code>, và chưa cấu hình <code>trust proxy</code> khi đứng sau reverse proxy như nginx/Cloudflare.</li>
<li><strong>Lỗ hổng 4 (Bẫy dữ liệu trùng cũ &amp; quét toàn bảng COLLSCAN):</strong> Trước khi ai đó thêm <code>unique: true</code>, bảng <code>users</code> đã lỡ chứa 2 bản ghi trùng email <code>an.nguyen@fpt.edu.vn</code>. Gọi tạo unique index ngay sẽ nổ <code>E11000 duplicate key error</code>, còn truy vấn <code>users</code> và <code>bookings</code> phải quét toàn bộ collection (<code>COLLSCAN</code>).</li>
<li><strong>Lỗ hổng 5 (Báo cáo tính sai trong RAM Node):</strong> <code>GET /api/reports/room-usage</code> kéo toàn bộ <code>bookings</code> vào RAM Node (tính luôn cả đơn đã huỷ <code>cancelled</code>!) rồi cộng bằng vòng lặp JS, trả về <code>roomId</code> thô thay vì ghép thông tin phòng bằng MongoDB Aggregation Pipeline.</li>
<li><strong>Lỗ hổng 6 (Hai dịch vụ thử nghiệm Hono &amp; NestJS đều lỗi):</strong> Dịch vụ Hono bỏ qua bộ lọc <code>?building=</code> và trả <code>200 null</code> khi gọi <code>/rooms/abc</code>; dịch vụ NestJS nhét cứng dữ liệu trong controller (chưa tách <code>@Injectable()</code> để tiêm phụ thuộc DI) và thiếu <code>ParseIntPipe</code>, nên tham số <code>'1'</code> (chuỗi) so sánh <code>===</code> với số <code>1</code> luôn sai và <code>/rooms/abc</code> không trả <code>400</code>!</li>
</ul>

<p><strong>Các bài học của chương được luyện trong lab này:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-17-19-nestjs-hono">Slot 17–19 — Framework: NestJS &amp; Hono (slide gốc, CLO2)</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-1-nestjs-hono">Bài 8.1 — NestJS, Hono đo thật &amp; aggregation pipeline</a>, và <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-2-production">Bài 8.2 — Gia cố production: env, validation, rate limit &amp; index</a>. <strong>Thời lượng dự kiến:</strong> 75–90 phút.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường để nhớ ngay các ý khó nhất:</strong> (1) <strong>Validate at the boundary (kiểm dữ liệu ngay tại ranh giới bằng Zod)</strong> = <strong>cổng soi an ninh ở sân bay</strong> — hành lý mang đồ cấm (<code>hours: -5</code>, tự điền <code>totalFee: 0</code>, chèn thêm <code>role: "admin"</code>) bị chặn ngay ngoài cửa để bên trong (logic nghiệp vụ &amp; CSDL) yên tâm tin dữ liệu đã sạch. (2) <strong>Rate limiting (giới hạn tần suất bằng <code>express-rate-limit</code>)</strong> = <strong>máy ATM khoá thẻ khi nhập sai PIN</strong> — sai 5 lần trong 1 phút là khoá ngay (<code>429</code>), kẻ trộm không thể chạy công cụ dò mật khẩu tự động hàng loạt. (3) <strong>Index MongoDB (<code>IXSCAN</code> so với <code>COLLSCAN</code>)</strong> = <strong>mục lục cuối sách</strong> thay vì lật từng trang từ đầu tới cuối chỉ để tìm một email. (4) <strong>Aggregation Pipeline (đường ống tổng hợp)</strong> = <strong>dây chuyền đóng gói ngay trong kho</strong> — lọc, gom nhóm, gắn tên phòng, sắp xếp ngay trong MongoDB rồi chỉ gửi về bảng tóm tắt 3 dòng, thay vì chở cả kho hàng thô về văn phòng (RAM Node.js) để đếm bằng tay. (5) <strong>Express vs NestJS vs Hono</strong> = <strong>ba loại xe cho ba cung đường</strong>: Express như xe máy tự độ (nhanh gọn nhất trong 85 phút thi PE), NestJS như xe buýt công ty có dây an toàn và nội quy rõ (dành cho nhóm lớn nhiều lập trình viên), còn Hono như xe điện siêu nhẹ chạy sát rìa thành phố (edge runtime như Cloudflare Workers, Deno, Bun, Node).</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Tầng 1</span><span class="lz-t">Trust Proxy &amp; Helmet</span><span class="lz-d">Đọc đúng IP thật sau nginx/Cloudflare, gắn <code>nosniff</code>/<code>SAMEORIGIN</code>, ẩn <code>X-Powered-By</code>, ghi log bằng <code>morgan</code>.</span></div>
<div class="lz-step"><span class="lz-k">Tầng 2</span><span class="lz-t">Rate Limiter (429)</span><span class="lz-d"><code>express-rate-limit</code> giới hạn <code>/api/auth/login</code> tối đa 5 lượt/phút mỗi IP và trả chuẩn header <code>RateLimit</code>.</span></div>
<div class="lz-step"><span class="lz-k">Tầng 3</span><span class="lz-t">Cửa kiểm Zod Strict</span><span class="lz-d">Chặn số giờ âm, email sai và trường lạ (<code>role</code>, <code>totalFee</code>) bằng lỗi <code>400</code> có cấu trúc trước khi chạm DB.</span></div>
<div class="lz-step"><span class="lz-k">Tầng 4</span><span class="lz-t">MongoDB IXSCAN &amp; Pipeline</span><span class="lz-d">Dọn email trùng, dựng unique + compound index, và chạy <code>$match → $group → $lookup → $sort</code> ngay trong DB.</span></div>
<div class="lz-step"><span class="lz-k">Tầng 5</span><span class="lz-t">Hono &amp; NestJS (CLO2)</span><span class="lz-d">Chạy cùng bài toán Room Directory trên Hono (<code>Context c</code> sẵn sàng cho edge) và NestJS (<code>@Injectable</code> DI + <code>ParseIntPipe</code>).</span></div>
</div>

<div class="note-ct"><p><strong>Liên hệ thực tế từ chính <code>cuongthai.com</code>:</strong> Trên production, <code>cuongthai.com</code> chạy sau chuỗi <strong>Cloudflare (DNS + proxy) → nginx → Docker Compose (Express + TypeScript)</strong> và dùng <strong>giới hạn tần suất theo phút, theo ngày và theo IP</strong> để chống spam câu hỏi AI. Chính kiến trúc này giải thích vì sao cấu hình đúng số tầng <code>trust proxy</code> (<code>1</code> khi chỉ có một nginx phía trước, hoặc <code>2</code> sau chuỗi Cloudflare → nginx như trên <code>cuongthai.com</code>) sống còn đến vậy: đứng sau reverse proxy mà quên bật <code>trust proxy</code>, Express tưởng mọi người dùng đều đến từ cùng một IP <code>127.0.0.1</code> — chỉ cần một người spam chạm trần là cả trang web bị khoá lây! Sau này khi muốn đào sâu thêm, xem <a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2 — Kiểm dữ liệu vào ngay cửa</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 — Giới hạn tần suất &amp; bẫy proxy</a>, và <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4 — Rate limit trên Redis</a>.</p></div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Làm xong lab này, bạn có thể tự tin nói:</p>
<ul>
<li>Tôi gia cố được một API Express 5 bằng cấu hình biến môi trường fail-fast (<code>config/env.js</code> + <code>.env</code> trong <code>.gitignore</code>), <code>helmet</code>, <code>morgan</code>, <code>app.set('trust proxy', 1)</code>, middleware <strong>Zod</strong> kiểm tra dữ liệu tại ranh giới (chặn mass assignment — gán hàng loạt trường trái phép), và <code>express-rate-limit</code> trả <code>429</code> kèm header <code>RateLimit</code>.</li>
<li>Tôi xử lý được tình huống thêm <code>unique</code> index lên bảng MongoDB cũ đã có bản ghi trùng (dọn trùng trước rồi mới <code>syncIndexes()</code>), tạo compound index (chỉ mục phức hợp), và chứng minh <code>IXSCAN</code> bằng <code>explain('executionStats')</code>.</li>
<li>Tôi viết được một <strong>MongoDB Aggregation Pipeline</strong> nhiều chặng (<code>$match</code>, <code>$group</code>, <code>$lookup</code>, <code>$unwind</code>, <code>$project</code>, <code>$sort</code>) để tổng hợp báo cáo ngay trong cơ sở dữ liệu thay vì kéo cả bảng vào Node.</li>
<li>Tôi dựng và sửa lỗi được REST endpoint bằng cả <strong>Hono</strong> (<code>Context c</code>, <code>c.req.query</code>, <code>c.req.param</code>, <code>c.json</code>) lẫn <strong>NestJS</strong> (<code>@Module</code>, <code>@Controller</code>, <code>@Injectable</code> tiêm qua constructor, <code>ParseIntPipe</code>, <code>NotFoundException</code>), và giải thích được khi nào chọn Express, NestJS hay Hono (CLO2).</li>
</ul>

<div class="callout ok"><p><strong>Đạt khi (cả lab):</strong></p><ul>
<li><code>npm run seed &amp;&amp; npm run fix:indexes</code> dọn sạch 1 bản ghi email trùng, dựng đủ 2 index không lỗi <code>E11000</code>, và in <code>stage=IXSCAN</code> cho cả <code>users</code> lẫn <code>bookings</code>.</li>
<li><code>GET /api/health</code> có <code>x-content-type-options: nosniff</code> và ẩn <code>x-powered-by</code>; gửi <code>POST /api/bookings</code> sai/chèn trường lạ trả <code>400</code> kèm mảng <code>details</code>; 6 lần đăng nhập sai liên tiếp trả <code>[401, 401, 401, 401, 401, 429]</code>.</li>
<li><code>GET /api/reports/room-usage</code> trả đúng tổng các đơn <code>confirmed</code> bằng Aggregation Pipeline, sắp giảm dần theo doanh thu (<code>LAB-B201: 600</code>, <code>LAB-A101: 500</code>, <code>LAB-A102: 160</code>).</li>
<li>Cả hai dịch vụ Hono (<code>:4001</code>) và NestJS (<code>:4002</code>) đều vượt kiểm tra <code>200</code>/<code>400</code>/<code>404</code>/<code>201</code>, bao gồm <code>ParseIntPipe</code> của NestJS chặn <code>/rooms/abc</code> bằng <code>400</code>.</li>
<li><code>npm run verify</code> in <strong><code>Summary: 13/13 passed</code></strong> hai lần liên tiếp không lỗi và <code>docs/framework-choice.md</code> không còn chữ <code>TODO</code> nào.</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Cần có sẵn:</strong> Node.js 22 LTS trở lên, MongoDB 7 đang chạy ở máy bạn (Docker <code>docker run -d --name sdn-mongo -p 127.0.0.1:27017:27017 mongo:7</code>, MongoDB Community Server, hoặc MongoDB Atlas bản miễn phí), <code>mongosh</code>, và <code>curl</code> / Postman. <strong>Nếu dùng Windows:</strong> hãy chạy khối lệnh bash dựng khung và các lệnh <code>curl</code> bên trong <strong>Git Bash</strong> (đi kèm Git for Windows) hoặc <strong>WSL</strong>, vì <code>mkdir -p</code>, heredoc (<code>cat &gt; ... &lt;&lt; 'EOF'</code>) và dấu nối dòng không chạy trên Command Prompt/PowerShell. <em>Đo trên máy soạn (macOS arm64, Node v26.8.1, MongoDB 7.0.48, Express 5.3.0, Mongoose 9.11.4, Zod 4.6.7, Helmet 8.3.0, express-rate-limit 8.7.3, Morgan 1.12.1, Hono 4.13.17, @hono/node-server 2.1.6, NestJS 12.4.0, tsx 4.23.15) — thời gian chạy và các ID/số giây đếm ngược trên máy bạn sẽ khác.</em> <strong>Lưu ý cổng &amp; giá trị đã che:</strong> máy soạn chạy MongoDB, Express, Hono và NestJS trên dải cổng tạm riêng và che ID/số giây ngẫu nhiên (<code>&lt;id&gt;</code>, <code>&lt;sec&gt;</code>) để output ổn định; trên máy bạn, dùng MongoDB cổng <code>27017</code>, Express cổng <code>9999</code> (chuẩn PE FPTU), Hono cổng <code>4001</code> và NestJS cổng <code>4002</code>.</p>

<div class="callout warn"><p><strong>Lưu ý Express 5, Zod 4 &amp; cách chạy NestJS:</strong> (1) Trên <strong>Express 5.3</strong>, lỗi ném ra từ handler <code>async</code> tự chảy tới error handler (nếu lớp bạn vẫn dùng Express 4 / Express Generator, nhớ bọc <code>try/catch</code> rồi gọi <code>next(err)</code>). (2) Trong lab này ta chạy tệp NestJS TypeScript đơn bằng <code>tsx --tsconfig services/nestjs-rooms/tsconfig.json</code> để khởi động dưới 1 giây mà không phải sinh hàng chục tệp mẫu; khi làm dự án lớn ngoài đời, bạn tạo dự án chuẩn bằng <code>npx @nestjs/cli new my-app</code> và sinh module bằng <code>nest g module|controller|service rooms</code>. (3) Nhớ luật thi PE FPTU: luôn đưa <code>.env</code> và <code>node_modules/</code> vào <code>.gitignore</code>, tuyệt đối không nén kèm khi nộp bài.</p></div>

<p><strong>Bước 1 — Dựng trọn bộ khởi đầu ngay trên máy bạn.</strong> Mở một thư mục trống và chạy MỘT khối lệnh bash dưới đây để tạo <code>labflow-lab8/</code> với đủ 18 tệp khởi đầu (chứa sẵn các lỗi cố ý để bạn chẩn đoán và sửa) kèm script tự chấm <code>verify.mjs</code>:</p>
<pre><code class="language-bash">mkdir -p labflow-lab8/config labflow-lab8/models labflow-lab8/schemas labflow-lab8/middlewares labflow-lab8/scripts labflow-lab8/services/hono-rooms labflow-lab8/services/nestjs-rooms labflow-lab8/docs
cd labflow-lab8

cat &gt; .env.example &lt;&lt; 'EOF'
PORT=9999
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/labflow_lab8
DEMO_LOGIN_PASSWORD=LabFlow2026!
LOGIN_RATE_LIMIT_MAX=5
HONO_PORT=4001
NEST_PORT=4002
EOF

cat &gt; .gitignore &lt;&lt; 'EOF'
node_modules/
.env
*.log
EOF

cat &gt; package.json &lt;&lt; 'EOF'
{
  "name": "labflow-lab8",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "seed": "node --env-file=.env seed.js",
    "fix:indexes": "node --env-file=.env scripts/fix-indexes.js",
    "start": "node --env-file=.env server.js",
    "start:hono": "node --env-file=.env services/hono-rooms/server.js",
    "start:nest": "tsx --tsconfig services/nestjs-rooms/tsconfig.json services/nestjs-rooms/app.ts",
    "verify": "node --env-file=.env verify.mjs"
  },
  "dependencies": {
    "@hono/node-server": "^2.1.6",
    "@nestjs/common": "^12.4.0",
    "@nestjs/core": "^12.4.0",
    "@nestjs/platform-express": "^12.4.0",
    "express": "^5.3.0",
    "express-rate-limit": "^8.7.3",
    "helmet": "^8.3.0",
    "hono": "^4.13.17",
    "mongoose": "^9.11.4",
    "morgan": "^1.12.1",
    "reflect-metadata": "^0.2.2",
    "rxjs": "^7.8.2",
    "zod": "^4.6.7"
  },
  "devDependencies": {
    "tsx": "^4.23.15",
    "typescript": "^7.0.2"
  }
}
EOF

cat &gt; config/env.js &lt;&lt; 'EOF'
// config/env.js — fail-fast environment configuration
function loadConfig(env = process.env) {
  const missing = [];
  if (!env.MONGODB_URI) missing.push('MONGODB_URI');
  if (!env.DEMO_LOGIN_PASSWORD) missing.push('DEMO_LOGIN_PASSWORD');

  if (missing.length &gt; 0) {
    throw new Error(&#96;Missing required environment variables: &#36;{missing.join(', ')}&#96;);
  }

  const port = Number(env.PORT || 9999);
  const loginRateLimitMax = Number(env.LOGIN_RATE_LIMIT_MAX || 5);
  if (!Number.isInteger(port) || port &lt; 1 || port &gt; 65535) {
    throw new Error(&#96;Invalid PORT: &#36;{env.PORT}&#96;);
  }
  if (!Number.isInteger(loginRateLimitMax) || loginRateLimitMax &lt; 1) {
    throw new Error(&#96;Invalid LOGIN_RATE_LIMIT_MAX: &#36;{env.LOGIN_RATE_LIMIT_MAX}&#96;);
  }

  return {
    port,
    nodeEnv: env.NODE_ENV || 'development',
    mongoUri: env.MONGODB_URI,
    loginRateLimitMax,
    demoLoginPassword: env.DEMO_LOGIN_PASSWORD,
  };
}

module.exports = { loadConfig };
EOF

cat &gt; models/User.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

// TODO (Task 3): Add unique: true and index: true to email AFTER deduplicating existing users
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
EOF

cat &gt; models/Room.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    building: { type: String, required: true, trim: true },
    seats: { type: Number, required: true, min: 1 },
    hourlyRate: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
EOF

cat &gt; models/Booking.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    hours: { type: Number, required: true },
    totalFee: { type: Number, required: true },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
    purpose: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

// TODO (Task 3): Add compound index { status: 1, roomId: 1 } to accelerate filtered reports &amp; queries

module.exports = mongoose.model('Booking', bookingSchema);
EOF

cat &gt; schemas/booking.schema.js &lt;&lt; 'EOF'
// TODO (Task 2): Define strict Zod schemas for createBookingSchema and loginSchema
// - createBookingSchema: roomId (24-char hex ObjectId), userId (24-char hex ObjectId),
//   hours (integer 1..8), purpose (string min 3..120), .strict() to reject unknown fields like role/totalFee
// - loginSchema: email (valid email), password (string min 6), .strict()

module.exports = {
  createBookingSchema: null,
  loginSchema: null,
};
EOF

cat &gt; middlewares/validate.js &lt;&lt; 'EOF'
// TODO (Task 2): Validate req.body at the boundary using schema.safeParse(req.body)
// On failure: return 400 with { error: 'Validation failed', details: [...] }
// On success: assign req.body = result.data and call next()
function validateBody(schema) {
  return (req, res, next) =&gt; {
    // BUG: Skips schema validation completely!
    void schema;
    next();
  };
}

module.exports = { validateBody };
EOF

cat &gt; app.js &lt;&lt; 'EOF'
const express = require('express');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');
const { validateBody } = require('./middlewares/validate');
const { createBookingSchema, loginSchema } = require('./schemas/booking.schema');

function createApp(config) {
  const app = express();

  // TODO (Task 2):
  // 1) app.set('trust proxy', 1) for 1 proxy hop (e.g. nginx; use 2 behind Cloudflare -&gt; nginx)
  // 2) app.use(helmet()) to set security headers &amp; hide X-Powered-By
  // 3) app.use(morgan('tiny')) (skip when config.nodeEnv === 'test' or silent flag)
  app.use(express.json({ limit: '100kb' }));

  // TODO (Task 2): Add express-rate-limit middleware on /api/auth/login
  // limit: config.loginRateLimitMax (default 5 per 60s), standardHeaders: 'draft-8', legacyHeaders: false

  app.get('/api/health', (req, res) =&gt; {
    res.json({ status: 'ok', service: 'labflow-api' });
  });

  // Demo login endpoint for practicing boundary validation + brute-force rate limiting
  app.post('/api/auth/login', validateBody(loginSchema), async (req, res) =&gt; {
    const { email, password } = req.body || {};
    const user = await User.findOne({ email: String(email || '').toLowerCase() }).lean();
    // Demo only: in production, store &amp; compare a bcrypt password hash (never plain text)
    if (!user || password !== config.demoLoginPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    res.json({ ok: true, email: user.email, role: user.role });
  });

  app.get('/api/users/by-email', async (req, res) =&gt; {
    const email = String(req.query.email || '').toLowerCase().trim();
    if (!email) return res.status(400).json({ error: 'email query is required' });
    const user = await User.findOne({ email }).lean();
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  });

  app.post('/api/users', async (req, res) =&gt; {
    const user = await User.create({
      name: req.body.name,
      email: req.body.email,
      role: 'student',
    });
    res.status(201).json(user);
  });

  app.get('/api/rooms', async (req, res) =&gt; {
    const rooms = await Room.find().sort({ code: 1 }).lean();
    res.json(rooms);
  });

  // BUG (Task 2): No Zod boundary validation — negative hours, extra fields, or forged totalFee slip through!
  app.post('/api/bookings', validateBody(createBookingSchema), async (req, res) =&gt; {
    const { roomId, userId, hours, purpose } = req.body || {};
    if (!roomId) return res.status(400).json({ error: 'roomId required' });
    const room = await Room.findById(roomId).lean();
    if (!room) return res.status(404).json({ error: 'Room not found' });
    const booking = await Booking.create({
      roomId,
      userId,
      hours,
      totalFee: req.body.totalFee ?? room.hourlyRate * hours,
      status: 'confirmed',
      purpose: purpose || '',
    });
    res.status(201).json(booking);
  });

  // TODO (Task 3): Replace naive JS loop with MongoDB Aggregation Pipeline
  // ($match status='confirmed' -&gt; $group by roomId -&gt; $lookup rooms -&gt; $unwind -&gt; $project -&gt; $sort)
  app.get('/api/reports/room-usage', async (req, res) =&gt; {
    // BUG: Loads ALL bookings (including cancelled!) into Node RAM and skips room lookup
    const all = await Booking.find().lean();
    const map = new Map();
    for (const b of all) {
      const key = String(b.roomId);
      const cur = map.get(key) || { roomId: key, bookingCount: 0, totalHours: 0, totalRevenue: 0 };
      cur.bookingCount += 1;
      cur.totalHours += b.hours;
      cur.totalRevenue += b.totalFee;
      map.set(key, cur);
    }
    res.json([...map.values()]);
  });

  app.use((err, req, res, next) =&gt; {
    void next;
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Duplicate key conflict' });
    }
    if (err.name === 'CastError' || err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: config.nodeEnv === 'production' ? 'Internal server error' : err.message });
  });

  return app;
}

module.exports = { createApp };
EOF

cat &gt; server.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');
const { loadConfig } = require('./config/env');
const { createApp } = require('./app');

async function main() {
  const config = loadConfig();
  await mongoose.connect(config.mongoUri);
  const app = createApp(config);
  const server = app.listen(config.port, () =&gt; {
    console.log(&#96;LabFlow API listening on port &#36;{config.port}&#96;);
  });

  const shutdown = async () =&gt; {
    server.close(async () =&gt; {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) =&gt; {
  console.error('Startup failed:', err.message);
  process.exit(1);
});
EOF

cat &gt; seed.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');
const { loadConfig } = require('./config/env');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

async function seed() {
  const config = loadConfig();
  await mongoose.connect(config.mongoUri, { autoIndex: false });

  // Drop existing collections so seed starts from the same legacy production snapshot
  for (const col of ['users', 'rooms', 'bookings']) {
    try {
      await mongoose.connection.db.dropCollection(col);
    } catch {
      // Ignore NamespaceNotFound
    }
  }

  const rooms = await Room.insertMany([
    { code: 'LAB-A101', name: 'AI &amp; IoT Lab', building: 'Alpha', seats: 30, hourlyRate: 100 },
    { code: 'LAB-A102', name: 'Networks Lab', building: 'Alpha', seats: 24, hourlyRate: 80 },
    { code: 'LAB-B201', name: 'Robotics Lab', building: 'Beta', seats: 20, hourlyRate: 120 },
  ]);

  // Insert raw documents into users collection to simulate legacy DB with duplicate email BEFORE unique index
  const userInsert = await User.collection.insertMany([
    { name: 'An Nguyen', email: 'an.nguyen@fpt.edu.vn', role: 'student', createdAt: new Date('2026-09-01T08:00:00Z'), updatedAt: new Date('2026-09-01T08:00:00Z') },
    { name: 'An Nguyen (Duplicate)', email: 'an.nguyen@fpt.edu.vn', role: 'student', createdAt: new Date('2026-09-02T09:00:00Z'), updatedAt: new Date('2026-09-02T09:00:00Z') },
    { name: 'Binh Tran', email: 'binh.tran@fpt.edu.vn', role: 'student', createdAt: new Date('2026-09-03T10:00:00Z'), updatedAt: new Date('2026-09-03T10:00:00Z') },
    { name: 'Chi Le', email: 'chi.le@fpt.edu.vn', role: 'admin', createdAt: new Date('2026-09-04T11:00:00Z'), updatedAt: new Date('2026-09-04T11:00:00Z') },
  ]);

  const userIds = Object.values(userInsert.insertedIds);
  const [roomA101, roomA102, roomB201] = rooms;

  await Booking.insertMany([
    { roomId: roomA101._id, userId: userIds[0], hours: 2, totalFee: 200, status: 'confirmed', purpose: 'IoT sensor calibration' },
    { roomId: roomA101._id, userId: userIds[2], hours: 3, totalFee: 300, status: 'confirmed', purpose: 'Edge ML inference lab' },
    { roomId: roomA101._id, userId: userIds[2], hours: 4, totalFee: 400, status: 'cancelled', purpose: 'Cancelled workshop' },
    { roomId: roomB201._id, userId: userIds[0], hours: 3, totalFee: 360, status: 'confirmed', purpose: 'ROS2 arm testing' },
    { roomId: roomB201._id, userId: userIds[3], hours: 2, totalFee: 240, status: 'confirmed', purpose: 'Robot competition prep' },
    { roomId: roomA102._id, userId: userIds[2], hours: 2, totalFee: 160, status: 'confirmed', purpose: 'Cisco VLAN lab' },
    { roomId: roomA102._id, userId: userIds[0], hours: 3, totalFee: 240, status: 'cancelled', purpose: 'Cancelled packet capture' },
  ]);

  console.log(&#96;Seeded: rooms=&#36;{rooms.length}, users=&#36;{userIds.length} (includes 1 duplicate email), bookings=7 (5 confirmed, 2 cancelled)&#96;);
  await mongoose.disconnect();
}

seed().catch((err) =&gt; {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
EOF

cat &gt; scripts/fix-indexes.js &lt;&lt; 'EOF'
// TODO (Task 3):
// 1. Find duplicate emails in users collection using User.aggregate()
// 2. Delete duplicate user docs (keep earliest createdAt per email)
// 3. Call User.syncIndexes() and Booking.syncIndexes()
// 4. Run explain('executionStats') for User.findOne({ email }) and Booking.find({ status: 'confirmed', roomId })
const mongoose = require('mongoose');
const { loadConfig } = require('../config/env');
const User = require('../models/User');
const Booking = require('../models/Booking');

function findWinningStage(plan) {
  if (!plan) return 'UNKNOWN';
  if (plan.stage === 'IXSCAN' || plan.stage === 'COLLSCAN') return plan.stage;
  return findWinningStage(plan.inputStage || (plan.inputStages &amp;&amp; plan.inputStages[0]));
}

async function main() {
  const config = loadConfig();
  await mongoose.connect(config.mongoUri, { autoIndex: false });

  // BUG: Tries to create unique index on email WITHOUT deduplicating existing rows first!
  try {
    await User.collection.createIndex({ email: 1 }, { unique: true });
    console.log('User email unique index created');
  } catch (err) {
    const cause = err.message.includes(':: caused by :: ') ? err.message.split(':: caused by :: ').pop() : err.message;
    console.log(&#96;Index build FAILED (code=&#36;{err.code}): &#36;{cause}&#96;);
  }

  const userExp = await User.find({ email: 'an.nguyen@fpt.edu.vn' }).explain('executionStats');
  const bookingExp = await Booking.find({ status: 'confirmed' }).explain('executionStats');
  console.log(
    &#96;User query plan: stage=&#36;{findWinningStage(userExp.queryPlanner.winningPlan)}, totalDocsExamined=&#36;{userExp.executionStats.totalDocsExamined}&#96;
  );
  console.log(
    &#96;Booking query plan: stage=&#36;{findWinningStage(bookingExp.queryPlanner.winningPlan)}, totalDocsExamined=&#36;{bookingExp.executionStats.totalDocsExamined}&#96;
  );

  await mongoose.disconnect();
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; services/hono-rooms/server.js &lt;&lt; 'EOF'
// services/hono-rooms/server.js — Hono edge-ready microservice (CLO2)
const { Hono } = require('hono');
const { serve } = require('@hono/node-server');

const rooms = [
  { id: 1, code: 'LAB-A101', name: 'AI &amp; IoT Lab', building: 'Alpha', seats: 30 },
  { id: 2, code: 'LAB-A102', name: 'Networks Lab', building: 'Alpha', seats: 24 },
  { id: 3, code: 'LAB-B201', name: 'Robotics Lab', building: 'Beta', seats: 20 },
];

const app = new Hono();

app.get('/health', (c) =&gt; c.text('ok'));

// TODO (Task 4): Filter rooms by optional query param c.req.query('building') (case-insensitive)
app.get('/rooms', (c) =&gt; {
  return c.json(rooms);
});

// TODO (Task 4): Validate c.req.param('id') is a positive integer -&gt; 400 if invalid, 404 if not found
app.get('/rooms/:id', (c) =&gt; {
  const id = Number(c.req.param('id'));
  const found = rooms.find((r) =&gt; r.id === id);
  return c.json(found || null);
});

// TODO (Task 4): Implement POST /rooms validating code/name/building/seats and returning 201

const port = Number(process.env.HONO_PORT || 4001);
const server = serve({ fetch: app.fetch, port }, () =&gt; {
  console.log(&#96;Hono rooms service listening on port &#36;{port}&#96;);
});

process.on('SIGINT', () =&gt; server.close(() =&gt; process.exit(0)));
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));
EOF

cat &gt; services/nestjs-rooms/tsconfig.json &lt;&lt; 'EOF'
{
  "compilerOptions": {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "target": "ES2022",
    "module": "commonjs",
    "strict": false
  }
}
EOF

cat &gt; services/nestjs-rooms/app.ts &lt;&lt; 'EOF'
// services/nestjs-rooms/app.ts — NestJS structured microservice (CLO2)
import 'reflect-metadata';
import { Controller, Get, Module, Param } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

interface RoomItem {
  id: number;
  code: string;
  name: string;
  building: string;
  seats: number;
}

// TODO (Task 5):
// 1. Extract data access into an @Injectable() RoomsService and register it in @Module({ providers: [RoomsService] })
// 2. Inject RoomsService into RoomsController via constructor(private readonly roomsService: RoomsService)
// 3. Add @Param('id', ParseIntPipe) on @Get(':id') so route param string is converted/validated to integer (400 on 'abc')
// 4. Throw NotFoundException when room id does not exist (404)
// 5. Add @Get() with @Query('building') filtering and @Post() with @Body() returning 201

@Controller('rooms')
class RoomsController {
  private readonly rooms: RoomItem[] = [
    { id: 1, code: 'LAB-A101', name: 'AI &amp; IoT Lab', building: 'Alpha', seats: 30 },
    { id: 2, code: 'LAB-A102', name: 'Networks Lab', building: 'Alpha', seats: 24 },
    { id: 3, code: 'LAB-B201', name: 'Robotics Lab', building: 'Beta', seats: 20 },
  ];

  @Get()
  findAll() {
    return this.rooms;
  }

  // BUG: Route param is a STRING at runtime ('1' !== 1), and missing ParseIntPipe means '/rooms/abc' does NOT return 400!
  @Get(':id')
  findOne(@Param('id') id: any) {
    const room = this.rooms.find((r) =&gt; r.id === id);
    return room || { error: 'not found (bug: string param)' };
  }
}

@Module({
  controllers: [RoomsController],
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { logger: false });
  const port = Number(process.env.NEST_PORT || 4002);
  await app.listen(port);
  console.log(&#96;NestJS rooms service listening on port &#36;{port}&#96;);
}

bootstrap();
EOF

cat &gt; docs/framework-choice.md &lt;&lt; 'EOF'
# Architecture Decision Record — Choosing Express vs NestJS vs Hono (CLO2)

## 1. Framework Comparison Table

| Framework | Runtime &amp; Footprint | Structure &amp; DI | Best Fit | Main Cost / Trade-off |
|---|---|---|---|---|
| Express | TODO | TODO | TODO | TODO |
| NestJS | TODO | TODO | TODO | TODO |
| Hono | TODO | TODO | TODO | TODO |

## 2. Real Engineering Scenarios

### Scenario A — FPTU 85-Minute Practical Exam or Small 3-Resource Internal Tool
- **Recommended framework:** TODO
- **Why (tied to scenario):** TODO
- **Trade-off:** TODO

### Scenario B — Campus Lab Availability Widget &amp; Edge Proxy on Cloudflare Workers
- **Recommended framework:** TODO
- **Why (tied to scenario):** TODO
- **Trade-off:** TODO

### Scenario C — 15-Developer Enterprise ERP Backend (20+ Modules, Multi-Team Codebase)
- **Recommended framework:** TODO
- **Why (tied to scenario):** TODO
- **Trade-off:** TODO
EOF

cat &gt; verify.mjs &lt;&lt; 'EOF'
import fs from 'node:fs';
import path from 'node:path';
import { randomInt } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const mongoose = require('mongoose');

const BASE_URL = process.env.BASE_URL || &#96;http://127.0.0.1:&#36;{process.env.PORT || 9999}&#96;;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab8';
const ROOT = path.dirname(fileURLToPath(import.meta.url));

function randomTestIp() {
  return &#96;198.18.&#36;{randomInt(1, 255)}.&#36;{randomInt(1, 255)}&#96;;
}

function findWinningStage(plan) {
  if (!plan) return 'UNKNOWN';
  if (plan.stage === 'IXSCAN' || plan.stage === 'COLLSCAN') return plan.stage;
  return findWinningStage(plan.inputStage || (plan.inputStages &amp;&amp; plan.inputStages[0]));
}

async function waitForHttp(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() &lt; deadline) {
    try {
      const res = await fetch(url);
      if (res.status &gt; 0) return true;
    } catch {
      // retry
    }
    await new Promise((r) =&gt; setTimeout(r, 200));
  }
  throw new Error(&#96;Service did not become ready at &#36;{url}&#96;);
}

function spawnService(cmd, args, env) {
  const child = spawn(cmd, args, { cwd: ROOT, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  let errLog = '';
  child.stderr.on('data', (d) =&gt; { errLog += d.toString(); });
  child.getErr = () =&gt; errLog;
  return child;
}

async function main() {
  const spawned = [];
  let passed = 0;
  const total = 13;

  const check = async (idx, name, fn) =&gt; {
    try {
      const detail = await fn();
      passed++;
      console.log(&#96;[PASS] [&#36;{idx}/&#36;{total}] &#36;{name}&#36;{detail ? ' — ' + detail : ''}&#96;);
    } catch (err) {
      console.log(&#96;[FAIL] [&#36;{idx}/&#36;{total}] &#36;{name} — &#36;{err.message}&#96;);
    }
  };

  try {
    await mongoose.connect(MONGODB_URI, { autoIndex: false });
    const db = mongoose.connection.db;

    let honoUrl = process.env.HONO_URL || '';
    let nestUrl = process.env.NEST_URL || '';

    if (!honoUrl) {
      const honoPort = Number(process.env.HONO_TEST_PORT || 4011);
      const child = spawnService(process.execPath, ['services/hono-rooms/server.js'], { HONO_PORT: String(honoPort) });
      spawned.push(child);
      honoUrl = &#96;http://127.0.0.1:&#36;{honoPort}&#96;;
      await waitForHttp(&#96;&#36;{honoUrl}/health&#96;);
    }

    if (!nestUrl) {
      const nestPort = Number(process.env.NEST_TEST_PORT || 4012);
      const tsxCli = path.join(path.dirname(require.resolve('tsx/package.json')), 'dist/cli.mjs');
      const child = spawnService(
        process.execPath,
        [tsxCli, '--tsconfig', 'services/nestjs-rooms/tsconfig.json', 'services/nestjs-rooms/app.ts'],
        { NEST_PORT: String(nestPort) }
      );
      spawned.push(child);
      nestUrl = &#96;http://127.0.0.1:&#36;{nestPort}&#96;;
      await waitForHttp(&#96;&#36;{nestUrl}/rooms&#96;);
    }

    // [1] Fail-fast env config, .gitignore (.env) &amp; no hardcoded password
    await check(1, 'Fail-fast env config, .gitignore (.env) &amp; no hardcoded password', async () =&gt; {
      const { loadConfig } = require(path.join(ROOT, 'config/env.js'));
      let failedFast = false;
      try {
        loadConfig({});
      } catch (e) {
        failedFast = e.message.includes('Missing required environment variables') &amp;&amp; e.message.includes('MONGODB_URI');
      }
      if (!failedFast) throw new Error('loadConfig({}) must throw Missing required environment variables');
      const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
      if (!/^&#92;.env&#92;s*$/m.test(gitignore)) throw new Error('.gitignore must ignore .env');
      const appSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
      if (appSrc.includes('LabFlow2026!')) throw new Error('app.js must not hardcode LabFlow2026!');
      if (!appSrc.includes('config.demoLoginPassword')) throw new Error('app.js must read config.demoLoginPassword');
      return 'fail-fast=ok, .env gitignored, password via config';
    });

    // [2] Helmet headers
    await check(2, 'Helmet security headers &amp; hidden X-Powered-By', async () =&gt; {
      const res = await fetch(&#96;&#36;{BASE_URL}/api/health&#96;);
      if (res.status !== 200) throw new Error(&#96;expected 200, got &#36;{res.status}&#96;);
      const nosniff = res.headers.get('x-content-type-options');
      const poweredBy = res.headers.get('x-powered-by');
      if (nosniff !== 'nosniff') throw new Error(&#96;x-content-type-options=&#36;{nosniff}&#96;);
      if (poweredBy !== null) throw new Error(&#96;x-powered-by still exposed: &#36;{poweredBy}&#96;);
      return 'nosniff=ok, x-powered-by=hidden';
    });

    const sampleRoom = await db.collection('rooms').findOne({ code: 'LAB-A101' });
    const sampleUser = await db.collection('users').findOne({ email: 'an.nguyen@fpt.edu.vn' });

    // [3] Zod boundary rejects bad payload &amp; mass assignment
    await check(3, 'Zod boundary validation rejects invalid &amp; extra fields (400)', async () =&gt; {
      const r1 = await fetch(&#96;&#36;{BASE_URL}/api/bookings&#96;, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: String(sampleRoom._id),
          userId: String(sampleUser._id),
          hours: -2,
          purpose: 'ok',
          role: 'admin',
          totalFee: 0,
        }),
      });
      const b1 = await r1.json();
      if (r1.status !== 400 || !Array.isArray(b1.details) || b1.details.length === 0) {
        if (b1 &amp;&amp; b1._id) await db.collection('bookings').deleteOne({ _id: new mongoose.Types.ObjectId(b1._id) });
        throw new Error(&#96;expected 400 with details[], got &#36;{r1.status}&#96;);
      }
      const r2 = await fetch(&#96;&#36;{BASE_URL}/api/auth/login&#96;, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': randomTestIp() },
        body: JSON.stringify({ email: 'not-an-email', password: '123' }),
      });
      if (r2.status !== 400) throw new Error(&#96;login invalid payload expected 400, got &#36;{r2.status}&#96;);
      return &#96;booking=&#36;{r1.status} (&#36;{b1.details.length} issues), login=&#36;{r2.status}&#96;;
    });

    // [4] Zod accepts clean booking &amp; computes totalFee server-side
    await check(4, 'Zod accepts clean booking &amp; computes server-side totalFee (201)', async () =&gt; {
      const res = await fetch(&#96;&#36;{BASE_URL}/api/bookings&#96;, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: String(sampleRoom._id),
          userId: String(sampleUser._id),
          hours: 2,
          purpose: 'Verify Zod boundary check',
        }),
      });
      const body = await res.json();
      if (body &amp;&amp; body._id) {
        await db.collection('bookings').deleteOne({ _id: new mongoose.Types.ObjectId(body._id) });
      }
      if (res.status !== 201) throw new Error(&#96;expected 201, got &#36;{res.status}&#96;);
      const expectedFee = sampleRoom.hourlyRate * 2;
      if (body.totalFee !== expectedFee) throw new Error(&#96;expected totalFee=&#36;{expectedFee}, got &#36;{body.totalFee}&#96;);
      return &#96;status=201, totalFee=&#36;{body.totalFee}&#96;;
    });

    // [5] express-rate-limit returns 429 on 6th rapid login attempt (uses random test IP via trust proxy)
    await check(5, 'Rate limiter blocks brute-force login on 6th attempt (429)', async () =&gt; {
      const clientIp = randomTestIp();
      const statuses = [];
      let rlHeader = null;
      for (let i = 0; i &lt; 6; i++) {
        const res = await fetch(&#96;&#36;{BASE_URL}/api/auth/login&#96;, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': clientIp },
          body: JSON.stringify({ email: 'an.nguyen@fpt.edu.vn', password: 'wrong-password' }),
        });
        statuses.push(res.status);
        if (i === 5) rlHeader = res.headers.get('ratelimit') || res.headers.get('ratelimit-limit');
      }
      if (statuses.slice(0, 5).some((s) =&gt; s !== 401) || statuses[5] !== 429) {
        throw new Error(&#96;expected [401,401,401,401,401,429], got [&#36;{statuses.join(',')}]&#96;);
      }
      if (!rlHeader) throw new Error('missing standard RateLimit header');
      return &#96;statuses=[&#36;{statuses.join(',')}], RateLimit header present&#96;;
    });

    // [6] Unique email index &amp; duplicate cleanup
    await check(6, 'MongoDB duplicate emails cleaned &amp; unique index returns 409', async () =&gt; {
      const dupCount = await db.collection('users').countDocuments({ email: 'an.nguyen@fpt.edu.vn' });
      if (dupCount !== 1) throw new Error(&#96;expected 1 doc for an.nguyen@fpt.edu.vn, found &#36;{dupCount}&#96;);
      const indexes = await db.collection('users').indexes();
      const hasUniqueEmail = indexes.some((idx) =&gt; idx.key &amp;&amp; idx.key.email === 1 &amp;&amp; idx.unique === true);
      if (!hasUniqueEmail) throw new Error('missing unique index on users.email');
      const res = await fetch(&#96;&#36;{BASE_URL}/api/users&#96;, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Duplicate Attempt', email: 'an.nguyen@fpt.edu.vn' }),
      });
      if (res.status !== 409) {
        const created = await res.json().catch(() =&gt; null);
        if (created &amp;&amp; created._id) await db.collection('users').deleteOne({ _id: new mongoose.Types.ObjectId(created._id) });
        throw new Error(&#96;expected 409 Conflict, got &#36;{res.status}&#96;);
      }
      return 'users(email)=unique, duplicate POST=409';
    });

    // [7] IXSCAN proof on users and bookings
    await check(7, 'MongoDB explain() confirms IXSCAN on users &amp; bookings', async () =&gt; {
      const uExp = await db.collection('users').find({ email: 'an.nguyen@fpt.edu.vn' }).explain('executionStats');
      const bExp = await db.collection('bookings').find({ status: 'confirmed', roomId: sampleRoom._id }).explain('executionStats');
      const uStage = findWinningStage(uExp.queryPlanner.winningPlan);
      const bStage = findWinningStage(bExp.queryPlanner.winningPlan);
      if (uStage !== 'IXSCAN') throw new Error(&#96;users query used &#36;{uStage} instead of IXSCAN&#96;);
      if (bStage !== 'IXSCAN') throw new Error(&#96;bookings query used &#36;{bStage} instead of IXSCAN&#96;);
      return &#96;users=&#36;{uStage} (docs=&#36;{uExp.executionStats.totalDocsExamined}), bookings=&#36;{bStage} (docs=&#36;{bExp.executionStats.totalDocsExamined})&#96;;
    });

    // [8] Aggregation pipeline report
    await check(8, 'Aggregation pipeline /api/reports/room-usage matches confirmed totals', async () =&gt; {
      const res = await fetch(&#96;&#36;{BASE_URL}/api/reports/room-usage&#96;);
      if (res.status !== 200) throw new Error(&#96;expected 200, got &#36;{res.status}&#96;);
      const rows = await res.json();
      if (!Array.isArray(rows) || rows.length !== 3) throw new Error(&#96;expected 3 rows, got &#36;{rows.length}&#96;);
      const summary = rows.map((r) =&gt; &#96;&#36;{r.roomCode}:&#36;{r.totalRevenue}/&#36;{r.totalHours}h/&#36;{r.bookingCount}&#96;).join(', ');
      const expected = 'LAB-B201:600/5h/2, LAB-A101:500/5h/2, LAB-A102:160/2h/1';
      if (summary !== expected) throw new Error(&#96;expected [&#36;{expected}], got [&#36;{summary}]&#96;);
      if (!rows[0].roomName || !rows[0].building) throw new Error('missing $lookup roomName/building fields');
      return summary;
    });

    // [9] Hono /health &amp; /rooms?building=Alpha
    await check(9, 'Hono service: /health and /rooms?building=Alpha filter', async () =&gt; {
      const rHealth = await fetch(&#96;&#36;{honoUrl}/health&#96;);
      const text = await rHealth.text();
      if (rHealth.status !== 200 || text !== 'ok') throw new Error(&#96;/health expected 200 ok, got &#36;{rHealth.status} &#36;{text}&#96;);
      const rAlpha = await fetch(&#96;&#36;{honoUrl}/rooms?building=Alpha&#96;);
      const alpha = await rAlpha.json();
      if (!Array.isArray(alpha) || alpha.length !== 2) throw new Error(&#96;expected 2 Alpha rooms, got &#36;{alpha.length}&#96;);
      return &#96;health=ok, Alpha=&#36;{alpha.length} rooms&#96;;
    });

    // [10] Hono param validation &amp; POST /rooms
    await check(10, 'Hono service: /rooms/:id (200/400/404) &amp; POST /rooms (201)', async () =&gt; {
      const rOk = await fetch(&#96;&#36;{honoUrl}/rooms/1&#96;);
      const rBad = await fetch(&#96;&#36;{honoUrl}/rooms/abc&#96;);
      const rMiss = await fetch(&#96;&#36;{honoUrl}/rooms/999&#96;);
      if (rOk.status !== 200) throw new Error(&#96;/rooms/1 expected 200, got &#36;{rOk.status}&#96;);
      if (rBad.status !== 400) throw new Error(&#96;/rooms/abc expected 400, got &#36;{rBad.status}&#96;);
      if (rMiss.status !== 404) throw new Error(&#96;/rooms/999 expected 404, got &#36;{rMiss.status}&#96;);
      const rPost = await fetch(&#96;&#36;{honoUrl}/rooms&#96;, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: 'LAB-C301', name: 'Cloud Lab', building: 'Gamma', seats: 28 }),
      });
      if (rPost.status !== 201) throw new Error(&#96;POST /rooms expected 201, got &#36;{rPost.status}&#96;);
      return 'get=200/400/404, post=201';
    });

    // [11] NestJS DI structure &amp; /rooms?building=Beta
    await check(11, 'NestJS service: @Injectable DI + ParseIntPipe + ?building=Beta', async () =&gt; {
      const raw = fs.readFileSync(path.join(ROOT, 'services/nestjs-rooms/app.ts'), 'utf8');
      const codeOnly = raw.replace(/&#92;/&#92;/.*$/gm, '');
      if (!codeOnly.includes('@Injectable()') || !codeOnly.includes('providers:') || !codeOnly.includes('ParseIntPipe')) {
        throw new Error('app.ts must use @Injectable(), providers: [...], and ParseIntPipe');
      }
      const rBeta = await fetch(&#96;&#36;{nestUrl}/rooms?building=Beta&#96;);
      const beta = await rBeta.json();
      if (!Array.isArray(beta) || beta.length !== 1 || beta[0].code !== 'LAB-B201') {
        throw new Error(&#96;expected 1 Beta room LAB-B201, got &#36;{JSON.stringify(beta)}&#96;);
      }
      return 'DI+ParseIntPipe verified, Beta=LAB-B201';
    });

    // [12] NestJS ParseIntPipe (200/400/404) &amp; POST /rooms (201)
    await check(12, 'NestJS service: ParseIntPipe (200/400/404) &amp; POST /rooms (201)', async () =&gt; {
      const rOk = await fetch(&#96;&#36;{nestUrl}/rooms/1&#96;);
      const okBody = await rOk.json();
      const rBad = await fetch(&#96;&#36;{nestUrl}/rooms/abc&#96;);
      const rMiss = await fetch(&#96;&#36;{nestUrl}/rooms/999&#96;);
      if (rOk.status !== 200 || okBody.code !== 'LAB-A101') throw new Error(&#96;/rooms/1 expected 200 LAB-A101, got &#36;{rOk.status}&#96;);
      if (rBad.status !== 400) throw new Error(&#96;/rooms/abc expected 400 from ParseIntPipe, got &#36;{rBad.status}&#96;);
      if (rMiss.status !== 404) throw new Error(&#96;/rooms/999 expected 404 NotFoundException, got &#36;{rMiss.status}&#96;);
      const rPost = await fetch(&#96;&#36;{nestUrl}/rooms&#96;, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: 'LAB-C302', name: 'Security Lab', building: 'Gamma', seats: 25 }),
      });
      if (rPost.status !== 201) throw new Error(&#96;POST /rooms expected 201, got &#36;{rPost.status}&#96;);
      return 'get=200/400/404, post=201';
    });

    // [13] Framework Choice ADR
    await check(13, 'Framework Choice ADR (docs/framework-choice.md) complete', async () =&gt; {
      const doc = fs.readFileSync(path.join(ROOT, 'docs/framework-choice.md'), 'utf8');
      if (/&#92;bTODO&#92;b/.test(doc)) throw new Error('docs/framework-choice.md still contains TODO');
      for (const kw of ['Express', 'NestJS', 'Hono', 'Cloudflare Workers']) {
        if (!doc.includes(kw)) throw new Error(&#96;missing keyword: &#36;{kw}&#96;);
      }
      const tradeoffs = (doc.match(/Trade-off:/g) || []).length;
      if (tradeoffs &lt; 3) throw new Error(&#96;expected &gt;= 3 Trade-off: lines, found &#36;{tradeoffs}&#96;);
      return &#96;0 TODOs, &#36;{tradeoffs} Trade-off lines&#96;;
    });

    console.log(&#96;Summary: &#36;{passed}/&#36;{total} passed&#96;);
    process.exitCode = passed === total ? 0 : 1;
  } finally {
    for (const c of spawned) {
      try { c.kill('SIGTERM'); } catch {}
    }
    try { await mongoose.disconnect(); } catch {}
  }
}

main().catch((err) =&gt; {
  console.error('Verify error:', err.message);
  process.exit(1);
});
EOF</code></pre>

<p><strong>Bước 2 — Cài gói và tạo tệp <code>.env</code> cục bộ:</strong></p>
<pre><code class="language-bash">cp .env.example .env
npm install</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Tái hiện đủ 6 lỗi production, index và framework ở bản khởi đầu</h4>
<p><strong>Vì sao làm bước này:</strong> Trước khi sửa một hệ thống production, kỹ sư luôn tái hiện lỗi trước để hiểu tận gốc nguyên nhân và chứng minh bản vá thật sự có tác dụng. Bước này nối trực tiếp với <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-2-production">Bài 8.2</a> (vì sao thêm <code>unique: true</code> hỏng trên dữ liệu bẩn) và <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-17-19-nestjs-hono">Slot 17–19</a> (vì sao tham số route NestJS là chuỗi nếu thiếu <code>ParseIntPipe</code>).</p>
<p>Chạy script đổ dữ liệu cũ và script dựng index bị lỗi, rồi bật server Express khởi đầu (<code>npm start</code>), tái hiện từng lỗ hổng bằng <code>curl</code> trước khi chạy <code>npm run verify</code> (script này cũng tự bật và kiểm tra luôn dịch vụ Hono và NestJS khởi đầu):</p>
<pre><code class="language-bash">npm run seed
npm run fix:indexes

# Terminal 1: bật server Express khởi đầu ở cổng 9999
npm start

# Terminal 2: tái hiện đủ các lỗ hổng trên Express khởi đầu
curl -i http://127.0.0.1:9999/api/health | head -n 10

# Lấy sẵn _id của 1 phòng và 1 người dùng vừa seed
ROOM_ID=$(curl -s http://127.0.0.1:9999/api/rooms | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(d[0]._id)")
USER_ID=$(curl -s "http://127.0.0.1:9999/api/users/by-email?email=an.nguyen@fpt.edu.vn" | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(d._id)")

# 1) Đơn đặt phòng giả mạo hours=-5, totalFee=0, role=admin vẫn lọt qua với mã 201!
curl -i -X POST http://127.0.0.1:9999/api/bookings &#92;
  -H "Content-Type: application/json" &#92;
  -d "{&#92;"roomId&#92;":&#92;"$ROOM_ID&#92;",&#92;"userId&#92;":&#92;"$USER_ID&#92;",&#92;"hours&#92;":-5,&#92;"totalFee&#92;":0,&#92;"role&#92;":&#92;"admin&#92;",&#92;"purpose&#92;":&#92;"x&#92;"}"

# 2) 6 lần đăng nhập sai liên tiếp không hề bị chặn 429
for i in 1 2 3 4 5 6; do
  curl -s -o /dev/null -w "Lan $i -&gt; %{http_code}&#92;n" &#92;
    -X POST http://127.0.0.1:9999/api/auth/login &#92;
    -H "Content-Type: application/json" &#92;
    -H "X-Forwarded-For: 203.0.113.5" &#92;
    -d '{"email":"an.nguyen@fpt.edu.vn","password":"wrong-password"}'
done

# 3) Vòng lặp báo cáo ngây thơ cộng nhầm đơn cancelled &amp; thiếu roomCode
curl -s http://127.0.0.1:9999/api/reports/room-usage

# Seed lại dữ liệu sạch để đơn giả ở trên không làm nhiễu verify, rồi chạy verify (kiểm cả Express + Hono + NestJS)
npm run seed
npm run verify</code></pre>
<p><em>Tuỳ chọn:</em> bạn cũng có thể bật riêng <code>npm run start:hono</code> (cổng <code>4001</code>) và <code>npm run start:nest</code> (cổng <code>4002</code>) ở các terminal khác rồi gọi thử <code>curl http://127.0.0.1:4001/rooms/abc</code>, <code>curl http://127.0.0.1:4002/rooms/1</code> và <code>curl http://127.0.0.1:4002/rooms/abc</code> trực tiếp (hoặc để <code>npm run verify</code> tự bật và kiểm giúp).</p>
<p><strong>Output mong đợi (bảng tóm tắt chạy thật trạng thái lỗi của bộ khởi đầu — từng lệnh <code>curl</code> và script ở trên trả về đúng mã trạng thái, header và JSON tương ứng):</strong></p>
<div class="out">=== 1. Seed legacy DB (includes duplicate email + no custom indexes) ===
Seeded: rooms=3, users=4 (includes 1 duplicate email), bookings=7 (5 confirmed, 2 cancelled)

=== 2. Starter scripts/fix-indexes.js (E11000 duplicate key + COLLSCAN) ===
Index build FAILED (code=11000): E11000 duplicate key error collection: labflow_lab8.users index: email_1 dup key: { email: "an.nguyen@fpt.edu.vn" }
User query plan: stage=COLLSCAN, totalDocsExamined=4
Booking query plan: stage=COLLSCAN, totalDocsExamined=7

=== 3. Starter Express bugs (missing helmet, Zod, rate-limit, aggregation) ===
GET /api/health -&gt; 200 | x-powered-by=Express | x-content-type-options=null
POST /api/bookings (hours=-5, totalFee=0, role=admin) -&gt; 201 | saved hours=-5, totalFee=0
POST /api/auth/login x6 -&gt; [401,401,401,401,401,401] (no 429 rate limit!)
GET /api/reports/room-usage (starter naive loop) -&gt; [{"roomId":"&lt;id&gt;","bookingCount":4,"totalHours":4,"totalRevenue":900},{"roomId":"&lt;id&gt;","bookingCount":2,"totalHours":5,"totalRevenue":600},{"roomId":"&lt;id&gt;","bookingCount":2,"totalHours":5,"totalRevenue":400}]

=== 4. Starter Hono &amp; NestJS bugs (missing param validation &amp; ParseIntPipe) ===
Hono GET /rooms/abc -&gt; 200 null
NestJS GET /rooms/1 -&gt; 200 {"error":"not found (bug: string param)"}
NestJS GET /rooms/abc -&gt; 200 {"error":"not found (bug: string param)"}

=== 5. Starter verify.mjs ===
[PASS] [1/13] Fail-fast env config, .gitignore (.env) &amp; no hardcoded password — fail-fast=ok, .env gitignored, password via config
[FAIL] [2/13] Helmet security headers &amp; hidden X-Powered-By — x-content-type-options=null
[FAIL] [3/13] Zod boundary validation rejects invalid &amp; extra fields (400) — expected 400 with details[], got 201
[PASS] [4/13] Zod accepts clean booking &amp; computes server-side totalFee (201) — status=201, totalFee=200
[FAIL] [5/13] Rate limiter blocks brute-force login on 6th attempt (429) — expected [401,401,401,401,401,429], got [401,401,401,401,401,401]
[FAIL] [6/13] MongoDB duplicate emails cleaned &amp; unique index returns 409 — expected 1 doc for an.nguyen@fpt.edu.vn, found 2
[FAIL] [7/13] MongoDB explain() confirms IXSCAN on users &amp; bookings — users query used COLLSCAN instead of IXSCAN
[FAIL] [8/13] Aggregation pipeline /api/reports/room-usage matches confirmed totals — expected [LAB-B201:600/5h/2, LAB-A101:500/5h/2, LAB-A102:160/2h/1], got [undefined:900/9h/3, undefined:600/5h/2, undefined:400/5h/2]
[FAIL] [9/13] Hono service: /health and /rooms?building=Alpha filter — expected 2 Alpha rooms, got 3
[FAIL] [10/13] Hono service: /rooms/:id (200/400/404) &amp; POST /rooms (201) — /rooms/abc expected 400, got 200
[FAIL] [11/13] NestJS service: @Injectable DI + ParseIntPipe + ?building=Beta — app.ts must use @Injectable(), providers: [...], and ParseIntPipe
[FAIL] [12/13] NestJS service: ParseIntPipe (200/400/404) &amp; POST /rooms (201) — /rooms/1 expected 200 LAB-A101, got 200
[FAIL] [13/13] Framework Choice ADR (docs/framework-choice.md) complete — docs/framework-choice.md still contains TODO
Summary: 2/13 passed</div>
<p>Nhìn kỹ những gì vừa hỏng: (1) <code>Index build FAILED (code=11000)</code> vì <code>an.nguyen@fpt.edu.vn</code> đang tồn tại 2 bản ghi; (2) cả <code>users</code> lẫn <code>bookings</code> đều chạy <code>COLLSCAN</code> (quét toàn bảng); (3) <code>POST /api/bookings</code> chấp nhận <code>hours=-5, totalFee=0, role=admin</code> và trả <code>201</code>; (4) 6 lần đăng nhập sai liên tiếp không hề bị chặn <code>429</code>; (5) <code>/api/reports/room-usage</code> cộng nhầm cả đơn đã huỷ và thiếu <code>roomCode</code>; (6) Hono trả <code>200 null</code> cho <code>/rooms/abc</code>, còn NestJS báo <code>not found (bug: string param)</code> ngay cả với <code>/rooms/1</code> vì chuỗi <code>'1' === 1</code> là <code>false</code>! Bộ chấm <code>verify.mjs</code> chỉ qua <code>2/13 passed</code> (chỉ đạt phần fail-fast <code>.env</code> và tạo đơn hợp lệ).</p>
<p><strong>Đạt khi:</strong> Bạn tự tay thấy lỗi <code>E11000</code>, hai dòng <code>COLLSCAN</code>, đơn đặt phòng bị gài <code>hours=-5</code> lưu thành công với mã <code>201</code>, và dòng <code>Summary: 2/13 passed</code> từ bộ khởi đầu.</p>

<h4>Nhiệm vụ 2 — Gia cố Express ngay tại ranh giới: Env fail-fast, Helmet, Morgan, Zod strict &amp; express-rate-limit</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-2-production">Bài 8.2</a> mở đầu bằng thói quen cấu hình qua biến môi trường fail-fast (không hardcode bí mật, đưa <code>.env</code> vào <code>.gitignore</code>), rồi dạy khuôn <em>validate at the boundary</em> (kiểm dữ liệu ngay ở cửa), gắn header bảo mật, ghi log truy cập và giới hạn tần suất chống brute-force (dò mật khẩu hàng loạt). Khi cấu hình và middleware ngoài cửa đã chặn sạch dữ liệu bẩn, logic bên trong không bao giờ bị lừa bởi trường giả hay giá tiền bị sửa.</p>
<ol>
<li>Kiểm tra cấu hình môi trường fail-fast (thói quen #1 của Bài 8.2): mở <code>config/env.js</code> và <code>.gitignore</code> để xác nhận <code>.env</code> đã nằm trong <code>.gitignore</code> và <code>DEMO_LOGIN_PASSWORD</code> được đọc từ <code>.env</code> qua <code>config.demoLoginPassword</code> (chỉ demo trong lab; production thật BẮT BUỘC lưu và so bằng <code>bcrypt</code> hash!). Chạy thử <code>node server.js</code> <em>không kèm</em> <code>--env-file=.env</code> (hoặc tạm xoá dòng <code>MONGODB_URI</code> trong <code>.env</code> rồi chạy <code>npm start</code>, xong nhớ khôi phục lại) để thấy server dừng ngay với lỗi <code>Missing required environment variables</code>.</li>
<li>Trong <code>schemas/booking.schema.js</code>, khai báo 2 lược đồ <strong>Zod</strong> chặt (<code>createBookingSchema</code> và <code>loginSchema</code>):
  <ul>
  <li><code>createBookingSchema</code>: <code>roomId</code> và <code>userId</code> khớp chuỗi hex 24 ký tự của ObjectId (<code>/^[0-9a-fA-F]{24}$/</code>), <code>hours</code> là số nguyên từ <code>1</code> đến <code>8</code>, <code>purpose</code> là chuỗi đã <code>trim()</code> dài <code>3..120</code> ký tự, nối thêm <code>.strict()</code> để chặn thẳng mọi trường thừa như <code>role</code> hay <code>totalFee</code>!</li>
  <li><code>loginSchema</code>: <code>email</code> là email hợp lệ (<code>trim().email().toLowerCase()</code>), <code>password</code> dài <code>6..128</code> ký tự, nối <code>.strict()</code>.</li>
  </ul>
</li>
<li>Trong <code>middlewares/validate.js</code>, gọi <code>schema.safeParse(req.body)</code>. Nếu <code>!result.success</code> thì trả <code>400</code> dạng <code>{ error: 'Validation failed', details: [...] }</code> trong đó mỗi phần tử gồm <code>field: issue.path.join('.') || '_body'</code>, <code>code: issue.code</code>, <code>message: issue.message</code> (với lỗi cấp object như <code>unrecognized_keys</code>, Zod trả mảng <code>issue.path</code> rỗng nên <code>|| '_body'</code> giúp chỉ rõ lỗi nằm ở thân request). Nếu hợp lệ thì gán lại <code>req.body = result.data</code> rồi gọi <code>next()</code>.</li>
<li>Trong <code>app.js</code>:
  <ul>
  <li>Bật <code>app.set('trust proxy', 1)</code> (<code>1</code> khi chỉ có một nginx phía trước — lab này dùng <code>1</code> để giả lập 1 tầng proxy; chuỗi 2 tầng Cloudflare → nginx của <code>cuongthai.com</code> sẽ đặt là <code>2</code>).</li>
  <li>Gắn <code>app.use(helmet())</code> và <code>morgan('tiny')</code> (tắt morgan khi <code>config.nodeEnv === 'test'</code>).</li>
  <li>Tạo <code>loginLimiter = rateLimit({ windowMs: 60 * 1000, limit: config.loginRateLimitMax, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Too many login attempts, please try again later' } })</code> rồi đặt TRƯỚC <code>validateBody(loginSchema)</code> trên route <code>POST /api/auth/login</code>. Giữ nguyên cách đọc <code>config.demoLoginPassword</code> từ <code>config</code> (không hardcode mật khẩu; sản phẩm thật dùng <code>bcrypt</code> hash).</li>
  <li>Trong <code>POST /api/bookings</code>, xoá lỗ hổng <code>req.body.totalFee ?? ...</code> — LUÔN tự tính <code>totalFee: room.hourlyRate * hours</code> trên server từ giá phòng lấy trong DB!</li>
  </ul>
</li>
</ol>
<p>Kiểm thử fail-fast khi thiếu <code>.env</code>, khởi động lại Express (<code>Ctrl+C</code> ở Terminal 1 rồi <code>npm start</code>), sau đó kiểm tra header bảo mật, payload sai, payload sạch và 6 lần đăng nhập sai liên tiếp:</p>
<pre><code class="language-bash"># 1) Kiểm thử fail-fast khi chạy không nạp .env (dừng ngay với mã thoát 1)
node server.js

# Terminal 1: bấm Ctrl+C rồi khởi động lại Express bằng npm start
# Terminal 2: kiểm tra security headers
curl -i http://127.0.0.1:9999/api/health | head -n 12

# Lấy ROOM_ID và USER_ID để thử POST /api/bookings
ROOM_ID=$(curl -s http://127.0.0.1:9999/api/rooms | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(d[0]._id)")
USER_ID=$(curl -s "http://127.0.0.1:9999/api/users/by-email?email=an.nguyen@fpt.edu.vn" | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(d._id)")

# 2) Payload sai + gài trường lạ (hours=-5, purpose="x", thừa role &amp; totalFee) -&gt; 400
curl -i -X POST http://127.0.0.1:9999/api/bookings &#92;
  -H "Content-Type: application/json" &#92;
  -d "{&#92;"roomId&#92;":&#92;"$ROOM_ID&#92;",&#92;"userId&#92;":&#92;"$USER_ID&#92;",&#92;"hours&#92;":-5,&#92;"purpose&#92;":&#92;"x&#92;",&#92;"role&#92;":&#92;"admin&#92;",&#92;"totalFee&#92;":0}"

# 3) Payload sạch -&gt; 201 với totalFee=200 do server tự tính
curl -i -X POST http://127.0.0.1:9999/api/bookings &#92;
  -H "Content-Type: application/json" &#92;
  -d "{&#92;"roomId&#92;":&#92;"$ROOM_ID&#92;",&#92;"userId&#92;":&#92;"$USER_ID&#92;",&#92;"hours&#92;":2,&#92;"purpose&#92;":&#92;"Embedded firmware sprint&#92;"}"

# 4) 5 lần đăng nhập sai đầu trả 401; lần thứ 6 dùng curl -i để xem rõ JSON 429 và header RateLimit
for i in 1 2 3 4 5; do
  curl -s -o /dev/null -w "Lan $i -&gt; %{http_code}&#92;n" &#92;
    -X POST http://127.0.0.1:9999/api/auth/login &#92;
    -H "Content-Type: application/json" &#92;
    -H "X-Forwarded-For: 203.0.113.1" &#92;
    -d '{"email":"an.nguyen@fpt.edu.vn","password":"wrong-password"}'
done
curl -i -X POST http://127.0.0.1:9999/api/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -H "X-Forwarded-For: 203.0.113.1" &#92;
  -d '{"email":"an.nguyen@fpt.edu.vn","password":"wrong-password"}'</code></pre>
<p><em>Lưu ý khi chạy lại vòng lặp login:</em> <code>express-rate-limit</code> giữ bộ đếm trong RAM theo cửa sổ 60 giây. Nếu chạy lại vòng lặp chưa đủ 60 giây với cùng IP <code>203.0.113.1</code> thì ngay lần 1 đã ra <code>429</code> — muốn thử lại cần chờ đủ 60 giây, đổi IP giả lập khác, hoặc khởi động lại Express (<code>Ctrl+C</code> → <code>npm start</code>).</p>
<p><strong>Output mong đợi (tóm tắt chạy thật sau khi gia cố Nhiệm vụ 2 — mỗi lệnh ở trên trả đúng mã trạng thái, header và JSON tương ứng; <code>&lt;id&gt;</code> và <code>t=&lt;sec&gt;</code> trên máy bạn sẽ khác):</strong></p>
<div class="out">node server.js (missing .env) -&gt; exit 1
Startup failed: Missing required environment variables: MONGODB_URI, DEMO_LOGIN_PASSWORD
GET /api/health -&gt; 200
  x-content-type-options: nosniff
  x-frame-options: SAMEORIGIN
  x-powered-by: null
POST /api/bookings (invalid + mass assignment) -&gt; 400
{
  "error": "Validation failed",
  "details": [
    {
      "field": "hours",
      "code": "too_small",
      "message": "Too small: expected number to be &gt;=1"
    },
    {
      "field": "purpose",
      "code": "too_small",
      "message": "Too small: expected string to have &gt;=3 characters"
    },
    {
      "field": "_body",
      "code": "unrecognized_keys",
      "message": "Unrecognized keys: &#92;"role&#92;", &#92;"totalFee&#92;""
    }
  ]
}
POST /api/bookings (clean payload) -&gt; 201
{"_id":"&lt;id&gt;","hours":2,"totalFee":200,"status":"confirmed","purpose":"Embedded firmware sprint"}
POST /api/auth/login x6 (same IP via X-Forwarded-For) -&gt; [401, 401, 401, 401, 401, 429]
  6th response body: {"error":"Too many login attempts, please try again later"}
  6th ratelimit header: "5-in-1min"; r=0; t=&lt;sec&gt;</div>
<p><strong>Đạt khi:</strong> Chạy <code>node server.js</code> thiếu <code>.env</code> dừng ngay với lỗi <code>Missing required environment variables</code>; <code>GET /api/health</code> có <code>x-content-type-options: nosniff</code> và không còn <code>x-powered-by</code>; gửi <code>POST /api/bookings</code> sai/chèn <code>role</code> và <code>totalFee</code> trả <code>400</code> liệt kê rõ 3 lỗi gồm <code>_body</code> / <code>unrecognized_keys</code>; đơn hợp lệ trả <code>201</code> với <code>totalFee: 200</code> do server tính; và lần đăng nhập sai thứ 6 trả <code>429</code> kèm header <code>RateLimit</code>.</p>

<h4>Nhiệm vụ 3 — Vượt bẫy email trùng khi dựng index, chứng minh IXSCAN &amp; viết Aggregation Pipeline</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-2-production">Bài 8.2</a> cảnh báo thêm <code>unique: true</code> không tự dọn dữ liệu trùng cũ — phải dọn trước rồi mới dựng index. Còn <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-1-nestjs-hono">Bài 8.1</a> dạy <strong>MongoDB Aggregation Pipeline</strong> để lọc, gom nhóm, nối bảng (<code>$lookup</code>) và sắp xếp ngay bên trong MongoDB thay vì kéo hết bản ghi về Node.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Chặng 1 · $match</span><span class="lz-v">Lọc <code>{ status: 'confirmed' }</code> ngay đầu đường ống — ăn vào compound index <code>{ status: 1, roomId: 1 }</code> và loại đơn huỷ trước khi gom.</span></div>
<div class="lz-layer"><span class="lz-k">Chặng 2 · $group</span><span class="lz-v">Gom theo <code>_id: '$roomId'</code>, tính <code>bookingCount</code> (<code>$sum: 1</code>), <code>totalHours</code> (<code>$sum: '$hours'</code>) và <code>totalRevenue</code> (<code>$sum: '$totalFee'</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Chặng 3 · $lookup + $unwind</span><span class="lz-v">Nối từng <code>_id</code> phòng sang collection <code>rooms</code> (<code>foreignField: '_id'</code>) rồi bung mảng <code>room</code> 1 phần tử thành object phẳng.</span></div>
<div class="lz-layer"><span class="lz-k">Chặng 4 · $project + $sort</span><span class="lz-v">Chọn đúng trường gọn (<code>roomCode</code>, <code>roomName</code>, <code>building</code> và các tổng, ẩn <code>_id</code>) rồi sắp giảm theo <code>totalRevenue: -1, roomCode: 1</code>.</span></div>
</div>

<ol>
<li>Trong <code>models/User.js</code>, thêm <code>unique: true, index: true</code> cho trường <code>email</code>.</li>
<li>Trong <code>models/Booking.js</code>, thêm compound index <code>bookingSchema.index({ status: 1, roomId: 1 });</code> (kèm ràng buộc <code>min: 1, max: 8</code> cho <code>hours</code>, <code>min: 0</code> cho <code>totalFee</code>).</li>
<li>Trong <code>scripts/fix-indexes.js</code>:
  <ul>
  <li>Thêm <code>const Room = require('../models/Room');</code> ở đầu tệp (bản khởi đầu chưa <code>require</code> model <code>Room</code>).</li>
  <li>Chạy <code>User.aggregate()</code> sắp theo <code>createdAt: 1, _id: 1</code>, gom theo <code>'$email'</code> đẩy <code>'$_id'</code> vào mảng <code>ids</code>, lọc <code>count &gt; 1</code>.</li>
  <li>Xoá các bản ghi trùng <code>dup.ids.slice(1)</code> bằng <code>User.deleteMany()</code> để giữ lại tài khoản tạo sớm nhất.</li>
  <li>Gọi <code>await User.syncIndexes()</code>, <code>await Room.syncIndexes()</code> và <code>await Booking.syncIndexes()</code>.</li>
  <li>Truy vấn một phòng mẫu bằng <code>const sampleRoom = await Room.findOne({ code: 'LAB-A101' }).lean();</code> rồi chạy <code>explain('executionStats')</code> trên <code>User.find({ email: 'an.nguyen@fpt.edu.vn' })</code> và <code>Booking.find({ status: 'confirmed', roomId: sampleRoom._id })</code> và in ra <code>stage</code> + <code>totalDocsExamined</code>.</li>
  </ul>
</li>
<li>Trong <code>app.js</code>, thay vòng lặp JS trong <code>GET /api/reports/room-usage</code> bằng <code>Booking.aggregate([...])</code> đúng 4 chặng như sơ đồ trên.</li>
</ol>
<p>Đổ lại dữ liệu mẫu, chạy script dọn trùng + dựng index, <strong>khởi động lại Express</strong> (bấm <code>Ctrl+C</code> ở Terminal 1 rồi chạy lại <code>npm start</code> để Express nạp mã Aggregation Pipeline mới trong <code>app.js</code>!), kiểm tra index trong <code>mongosh</code>, rồi thử gọi API trùng email (<code>409</code>) và báo cáo Aggregation:</p>
<pre><code class="language-bash">npm run seed
npm run fix:indexes

# Terminal 1: bấm Ctrl+C rồi chạy lại npm start để Express nạp Aggregation Pipeline mới trong app.js
npm start

# Terminal 2: kiểm tra index và số bản ghi trùng trong mongosh
mongosh labflow_lab8 --eval '
  printjson(db.users.getIndexes().map(i =&gt; ({ name: i.name, key: i.key, unique: !!i.unique })));
  printjson(db.bookings.getIndexes().map(i =&gt; ({ name: i.name, key: i.key })));
  print(db.users.countDocuments({ email: "an.nguyen@fpt.edu.vn" }));
'

# Chèn email trùng -&gt; 409 Conflict
curl -i -X POST http://127.0.0.1:9999/api/users &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"name":"An Clone","email":"an.nguyen@fpt.edu.vn"}'

# Báo cáo Aggregation Pipeline -&gt; 200
curl -s http://127.0.0.1:9999/api/reports/room-usage</code></pre>
<p><strong>Output mong đợi (tóm tắt chạy thật quá trình dọn trùng + IXSCAN + kiểm tra bằng <code>mongosh</code> + <code>409</code> + Aggregation Pipeline):</strong></p>
<div class="out">Seeded: rooms=3, users=4 (includes 1 duplicate email), bookings=7 (5 confirmed, 2 cancelled)
Deduplicated users: duplicateGroups=1, removedDocs=1
Indexes synced successfully: users(email unique), bookings(status_1_roomId_1)
User query plan: stage=IXSCAN, totalDocsExamined=1
Booking query plan: stage=IXSCAN, totalDocsExamined=2

labflow_lab8&gt; db.users.getIndexes().map(i =&gt; ({ name: i.name, key: i.key, unique: !!i.unique }))
[
  { name: '_id_', key: { _id: 1 }, unique: false },
  { name: 'email_1', key: { email: 1 }, unique: true }
]
labflow_lab8&gt; db.bookings.getIndexes().map(i =&gt; ({ name: i.name, key: i.key }))
[
  { name: '_id_', key: { _id: 1 } },
  { name: 'status_1_roomId_1', key: { status: 1, roomId: 1 } }
]
labflow_lab8&gt; db.users.countDocuments({ email: "an.nguyen@fpt.edu.vn" })
1

POST /api/users (duplicate email) -&gt; 409 {"error":"Duplicate key conflict"}
GET /api/reports/room-usage -&gt; 200
[
  {
    "bookingCount": 2,
    "totalHours": 5,
    "totalRevenue": 600,
    "roomCode": "LAB-B201",
    "roomName": "Robotics Lab",
    "building": "Beta"
  },
  {
    "bookingCount": 2,
    "totalHours": 5,
    "totalRevenue": 500,
    "roomCode": "LAB-A101",
    "roomName": "AI &amp; IoT Lab",
    "building": "Alpha"
  },
  {
    "bookingCount": 1,
    "totalHours": 2,
    "totalRevenue": 160,
    "roomCode": "LAB-A102",
    "roomName": "Networks Lab",
    "building": "Alpha"
  }
]</div>
<p>Hãy nhìn con số tài liệu phải đọc: <code>users</code> tụt từ <code>COLLSCAN (4 docs)</code> xuống <code>IXSCAN (1 doc)</code>, còn <code>bookings</code> tụt từ <code>COLLSCAN (7 docs)</code> xuống <code>IXSCAN (2 docs)</code> — trên một bảng production rất lớn (ví dụ giả định hàng trăm nghìn đến hàng triệu bản ghi), sự khác biệt giữa tra cây chỉ mục B-tree và quét từng dòng là ranh giới giữa phản hồi tính bằng mili-giây và truy vấn chậm nhiều giây gây treo web! Xem sâu hơn ở <a href="/courses/mongodb/learn?lessonSlug=mgo-4-1-index-la-gi">MongoDB 4.1 — COLLSCAN với IXSCAN</a> và <a href="/courses/mongodb/learn?lessonSlug=mgo-moc-5">MongoDB Mốc 5 — Ba báo cáo bằng aggregation pipeline</a>.</p>
<p><strong>Đạt khi:</strong> <code>npm run fix:indexes</code> xoá 1 bản ghi trùng, dựng đủ 2 index không lỗi, in <code>stage=IXSCAN</code> cho cả hai truy vấn, gọi <code>POST /api/users</code> trùng <code>an.nguyen@fpt.edu.vn</code> trả <code>409</code>, và <code>GET /api/reports/room-usage</code> trả đúng <code>LAB-B201 (600)</code>, <code>LAB-A101 (500)</code>, <code>LAB-A102 (160)</code>.</p>

<h4>Nhiệm vụ 4 — Hoàn thiện dịch vụ danh mục phòng Hono sẵn sàng cho edge (CLO2)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-17-19-nestjs-hono">Slot 17–19</a> và <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-1-nestjs-hono">Bài 8.1</a> giới thiệu <strong>Hono</strong> — framework siêu nhẹ xây trên chuẩn Web Standard, chạy cùng một mã nguồn trên Cloudflare Workers, Deno, Bun và Node.js (qua <code>@hono/node-server</code>). Thay cho cặp <code>(req, res)</code> của Express, mỗi handler của Hono nhận một đối tượng <strong>Context</strong> <code>c</code> và trả về <code>c.text(...)</code> hoặc <code>c.json(data, status)</code>.</p>
<p>Mở <code>services/hono-rooms/server.js</code> và hoàn thiện ba route:</p>
<ol>
<li><code>GET /rooms</code>: đọc <code>c.req.query('building')</code>; nếu có thì lọc không phân biệt hoa thường theo trường <code>building</code>.</li>
<li><code>GET /rooms/:id</code>: đọc <code>c.req.param('id')</code>; kiểm tra chuỗi là số nguyên dương (<code>/^&#92;d+$/</code> và <code>Number(rawId) &gt;= 1</code>) — sai thì trả <code>c.json({ error: 'id must be a positive integer' }, 400)</code>, không có phòng thì trả <code>404</code>, thấy thì trả <code>200</code>.</li>
<li><code>POST /rooms</code>: đọc body bằng <code>await c.req.json().catch(() =&gt; null)</code>, kiểm tra <code>code</code>, <code>name</code>, <code>building</code> (chuỗi) và <code>seats</code> (số nguyên <code>&gt;= 1</code>), thêm phòng mới với <code>id</code> tăng dần rồi trả <code>c.json(created, 201)</code>.</li>
</ol>
<p>Bật dịch vụ Hono và kiểm thử từng trường hợp:</p>
<pre><code class="language-bash"># Terminal A
npm run start:hono

# Terminal B
curl -s http://127.0.0.1:4001/health
curl -s "http://127.0.0.1:4001/rooms?building=Alpha"
curl -s http://127.0.0.1:4001/rooms/1
curl -s -i http://127.0.0.1:4001/rooms/abc
curl -s -i http://127.0.0.1:4001/rooms/999
curl -s -i -X POST http://127.0.0.1:4001/rooms &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"code":"LAB-C301","name":"Cloud Lab","building":"Gamma","seats":28}'</code></pre>
<p><strong>Output mong đợi (tóm tắt chạy thật 6 request Hono ở trên):</strong></p>
<div class="out">GET /health -&gt; 200 ok
GET /rooms?building=Alpha -&gt; 200 [{"id":1,"code":"LAB-A101","name":"AI &amp; IoT Lab","building":"Alpha","seats":30},{"id":2,"code":"LAB-A102","name":"Networks Lab","building":"Alpha","seats":24}]
GET /rooms/1 -&gt; 200 {"id":1,"code":"LAB-A101","name":"AI &amp; IoT Lab","building":"Alpha","seats":30}
GET /rooms/abc -&gt; 400 {"error":"id must be a positive integer"}
GET /rooms/999 -&gt; 404 {"error":"Room not found"}
POST /rooms -&gt; 201 {"id":4,"code":"LAB-C301","name":"Cloud Lab","building":"Gamma","seats":28}</div>
<p><strong>Đạt khi:</strong> Hono trả <code>200 ok</code> ở <code>/health</code>, lọc đúng 2 phòng toà <code>Alpha</code>, trả <code>200</code>/<code>400</code>/<code>404</code> tương ứng cho <code>/rooms/1</code>, <code>/rooms/abc</code>, <code>/rooms/999</code>, và trả <code>201</code> khi tạo phòng bằng <code>POST /rooms</code>.</p>

<h4>Nhiệm vụ 5 — Tái cấu trúc dịch vụ NestJS với @Injectable DI &amp; ParseIntPipe (CLO2)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-17-19-nestjs-hono">Slot 17–19</a> nhấn mạnh ba ý trọng tâm hay ra thi của NestJS: (1) ba khối dựng <code>@Module</code>, <code>@Controller</code> và provider <code>@Injectable</code> được tiêm qua <code>constructor</code> (Dependency Injection — tiêm phụ thuộc); (2) tham số route luôn là <strong>chuỗi</strong>, nên phải gắn <code>@Param('id', ParseIntPipe)</code> để tự ép kiểu số nguyên và trả <code>400 Bad Request</code> khi sai định dạng; (3) các ngoại lệ dựng sẵn như <code>NotFoundException</code> và <code>BadRequestException</code> tự trả mã HTTP JSON chuẩn.</p>
<p>Mở <code>services/nestjs-rooms/app.ts</code>, bổ sung các <code>import</code> cần thiết từ <code>@nestjs/common</code> gồm <code>BadRequestException, Body, HttpCode, Inject, Injectable, NotFoundException, ParseIntPipe, Post, Query</code> (bên cạnh <code>Controller, Get, Module, Param</code> đã có ở bản khởi đầu), rồi sửa chuẩn kiến trúc NestJS:</p>
<ol>
<li>Tách mảng <code>rooms</code> sang lớp <code>@Injectable() class RoomsService</code> với ba phương thức <code>findAll(building?)</code>, <code>findOne(id: number)</code> (ném <code>new NotFoundException(...)</code> với thông báo tuỳ ý, ví dụ <code>Room &#36;{id} not found</code>, khi không thấy) và <code>create(payload)</code> (ném <code>new BadRequestException(...)</code> khi dữ liệu sai).</li>
<li>Đăng ký <code>providers: [RoomsService]</code> trong <code>@Module({ controllers: [RoomsController], providers: [RoomsService] })</code>.</li>
<li>Tiêm dịch vụ vào <code>RoomsController</code> qua <code>constructor(@Inject(RoomsService) private readonly roomsService: RoomsService) {}</code> (ghi chú: thêm <code>@Inject(RoomsService)</code> giúp DI chạy trơn tru trên cả <code>tsx</code>/esbuild lẫn <code>tsc</code>/<code>@nestjs/cli</code>!).</li>
<li>Gắn <code>@Get()</code> kèm <code>@Query('building')</code>, <code>@Get(':id')</code> kèm <code>@Param('id', ParseIntPipe) id: number</code>, và <code>@Post()</code> kèm <code>@HttpCode(201)</code> + <code>@Body()</code>.</li>
</ol>
<p>Bật dịch vụ NestJS và kiểm tra từng route:</p>
<pre><code class="language-bash"># Terminal A
npm run start:nest

# Terminal B
curl -s "http://127.0.0.1:4002/rooms?building=Beta"
curl -s http://127.0.0.1:4002/rooms/1
curl -s -i http://127.0.0.1:4002/rooms/abc
curl -s -i http://127.0.0.1:4002/rooms/999
curl -s -i -X POST http://127.0.0.1:4002/rooms &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"code":"LAB-C302","name":"Security Lab","building":"Gamma","seats":25}'</code></pre>
<p><strong>Output mong đợi (tóm tắt chạy thật 5 request NestJS ở trên):</strong></p>
<div class="out">GET /rooms?building=Beta -&gt; 200 [{"id":3,"code":"LAB-B201","name":"Robotics Lab","building":"Beta","seats":20}]
GET /rooms/1 -&gt; 200 {"id":1,"code":"LAB-A101","name":"AI &amp; IoT Lab","building":"Alpha","seats":30}
GET /rooms/abc (ParseIntPipe) -&gt; 400 {"message":"Validation failed (numeric string is expected)","error":"Bad Request","statusCode":400}
GET /rooms/999 (NotFoundException) -&gt; 404 {"message":"Room 999 not found","error":"Not Found","statusCode":404}
POST /rooms -&gt; 201 {"id":4,"code":"LAB-C302","name":"Security Lab","building":"Gamma","seats":25}</div>
<p>Nhìn dòng 3: bạn không phải tự viết dòng regex nào cho <code>/rooms/abc</code> — <code>ParseIntPipe</code> của NestJS tự trả <code>400 {"message":"Validation failed (numeric string is expected)","error":"Bad Request","statusCode":400}</code> và tự đổi <code>'1'</code> thành số <code>1</code> để <code>/rooms/1</code> tìm trúng <code>LAB-A101</code>! Sau này khi học sâu NestJS, xem thêm <a href="/courses/nestjs/learn?lessonSlug=nst-1-3-controller">NestJS 1.3 — Controller</a> và <a href="/courses/nestjs/learn?lessonSlug=nst-2-1-di-la-gi">NestJS 2.1 — DI là gì</a>.</p>
<p><strong>Đạt khi:</strong> <code>RoomsService</code> dùng <code>@Injectable()</code> + <code>providers: [RoomsService]</code>, <code>GET /rooms/1</code> trả <code>200 LAB-A101</code>, <code>GET /rooms/abc</code> trả <code>400</code> từ <code>ParseIntPipe</code>, <code>GET /rooms/999</code> trả <code>404</code> từ <code>NotFoundException</code>, và <code>POST /rooms</code> trả <code>201</code>.</p>

<h4>Nhiệm vụ 6 — Hoàn thiện tài liệu quyết định kiến trúc (ADR) &amp; vượt 13/13 kiểm tra hai lần liên tiếp</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-1-nestjs-hono">Bài 8.1</a> kết lại bằng bài học nghề quan trọng nhất của Chương 8: <em>&ldquo;Đừng vớ NestJS cho một project bé 3 tài nguyên chỉ vì nghe có vẻ nâng cao — hãy khớp trọng lượng công cụ với quy mô dự án.&rdquo;</em> Khi đi làm, kỹ sư ghi rõ lý do và cái giá đánh đổi vào tài liệu ADR (Architecture Decision Record — biên bản quyết định kiến trúc).</p>
<ol>
<li>Điền sạch mọi <code>TODO</code> trong <code>docs/framework-choice.md</code>: hoàn thành bảng so sánh 3 framework (Express, NestJS, Hono) và biện luận 3 tình huống thật (Tình huống A: thi PE 85 phút / công cụ nội bộ 3 tài nguyên → Express; Tình huống B: widget xem phòng trống &amp; proxy biên trên Cloudflare Workers → Hono; Tình huống C: hệ thống ERP doanh nghiệp 15 lập trình viên, 20+ module → NestJS), mỗi tình huống có một dòng <code>Trade-off:</code> chỉ rõ cái giá phải trả.</li>
<li>Đảm bảo server Express bản mới nhất đang chạy ở cổng <code>9999</code> (nếu bạn chưa khởi động lại sau khi sửa <code>app.js</code> ở Nhiệm vụ 3, hãy bấm <code>Ctrl+C</code> ở Terminal 1 rồi chạy lại <code>npm start</code>!), sau đó chạy <code>npm run verify</code> <strong>hai lần liên tiếp</strong> (<code>verify.mjs</code> tự kiểm cấu hình fail-fast <code>.env</code>, Express, index &amp; explain MongoDB, Aggregation Pipeline, tự bật và kiểm Hono lẫn NestJS rồi tắt sạch, và chấm file ADR):</li>
</ol>
<pre><code class="language-bash">echo "=== Run 1 ==="
npm run verify
echo "=== Run 2 (consecutive idempotency check) ==="
npm run verify</code></pre>
<p><strong>Output mong đợi (2 lần chạy liên tiếp đều xanh; bản thân <code>npm run verify</code> in các dòng từ <code>[PASS] [1/13]</code> tới <code>Summary: 13/13 passed</code>):</strong></p>
<div class="out">=== Run 1 ===
[PASS] [1/13] Fail-fast env config, .gitignore (.env) &amp; no hardcoded password — fail-fast=ok, .env gitignored, password via config
[PASS] [2/13] Helmet security headers &amp; hidden X-Powered-By — nosniff=ok, x-powered-by=hidden
[PASS] [3/13] Zod boundary validation rejects invalid &amp; extra fields (400) — booking=400 (3 issues), login=400
[PASS] [4/13] Zod accepts clean booking &amp; computes server-side totalFee (201) — status=201, totalFee=200
[PASS] [5/13] Rate limiter blocks brute-force login on 6th attempt (429) — statuses=[401,401,401,401,401,429], RateLimit header present
[PASS] [6/13] MongoDB duplicate emails cleaned &amp; unique index returns 409 — users(email)=unique, duplicate POST=409
[PASS] [7/13] MongoDB explain() confirms IXSCAN on users &amp; bookings — users=IXSCAN (docs=1), bookings=IXSCAN (docs=2)
[PASS] [8/13] Aggregation pipeline /api/reports/room-usage matches confirmed totals — LAB-B201:600/5h/2, LAB-A101:500/5h/2, LAB-A102:160/2h/1
[PASS] [9/13] Hono service: /health and /rooms?building=Alpha filter — health=ok, Alpha=2 rooms
[PASS] [10/13] Hono service: /rooms/:id (200/400/404) &amp; POST /rooms (201) — get=200/400/404, post=201
[PASS] [11/13] NestJS service: @Injectable DI + ParseIntPipe + ?building=Beta — DI+ParseIntPipe verified, Beta=LAB-B201
[PASS] [12/13] NestJS service: ParseIntPipe (200/400/404) &amp; POST /rooms (201) — get=200/400/404, post=201
[PASS] [13/13] Framework Choice ADR (docs/framework-choice.md) complete — 0 TODOs, 3 Trade-off lines
Summary: 13/13 passed

=== Run 2 (consecutive idempotency check) ===
[PASS] [1/13] Fail-fast env config, .gitignore (.env) &amp; no hardcoded password — fail-fast=ok, .env gitignored, password via config
[PASS] [2/13] Helmet security headers &amp; hidden X-Powered-By — nosniff=ok, x-powered-by=hidden
[PASS] [3/13] Zod boundary validation rejects invalid &amp; extra fields (400) — booking=400 (3 issues), login=400
[PASS] [4/13] Zod accepts clean booking &amp; computes server-side totalFee (201) — status=201, totalFee=200
[PASS] [5/13] Rate limiter blocks brute-force login on 6th attempt (429) — statuses=[401,401,401,401,401,429], RateLimit header present
[PASS] [6/13] MongoDB duplicate emails cleaned &amp; unique index returns 409 — users(email)=unique, duplicate POST=409
[PASS] [7/13] MongoDB explain() confirms IXSCAN on users &amp; bookings — users=IXSCAN (docs=1), bookings=IXSCAN (docs=2)
[PASS] [8/13] Aggregation pipeline /api/reports/room-usage matches confirmed totals — LAB-B201:600/5h/2, LAB-A101:500/5h/2, LAB-A102:160/2h/1
[PASS] [9/13] Hono service: /health and /rooms?building=Alpha filter — health=ok, Alpha=2 rooms
[PASS] [10/13] Hono service: /rooms/:id (200/400/404) &amp; POST /rooms (201) — get=200/400/404, post=201
[PASS] [11/13] NestJS service: @Injectable DI + ParseIntPipe + ?building=Beta — DI+ParseIntPipe verified, Beta=LAB-B201
[PASS] [12/13] NestJS service: ParseIntPipe (200/400/404) &amp; POST /rooms (201) — get=200/400/404, post=201
[PASS] [13/13] Framework Choice ADR (docs/framework-choice.md) complete — 0 TODOs, 3 Trade-off lines
Summary: 13/13 passed</div>
<p><strong>Đạt khi:</strong> Cả hai lần chạy liên tiếp đều in <code>Summary: 13/13 passed</code> không một lỗi và không để sót dữ liệu rác trong MongoDB.</p>

<h3>⚠️ Lỗi hay gặp</h3>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thêm <code>unique: true</code> vào schema Mongoose rồi tưởng MongoDB tự dọn dữ liệu trùng cũ.</strong> KHÔNG bao giờ có chuyện đó! Như bạn thấy ở Nhiệm vụ 1, gọi <code>createIndex({ email: 1 }, { unique: true })</code> hoặc <code>syncIndexes()</code> khi bảng đã lỡ có 2 dòng <code>an.nguyen@fpt.edu.vn</code> sẽ nổ ngay lỗi <code>E11000 duplicate key error</code>, và tệ hơn là ứng dụng tiếp tục chạy mà KHÔNG có unique index! Luôn chạy script gom nhóm dọn trùng trước, kiểm tra còn 0 bản trùng, rồi mới gọi <code>syncIndexes()</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên <code>app.set('trust proxy', 1)</code> (hoặc đặt bừa thành <code>true</code>) khi dùng <code>express-rate-limit</code> sau nginx/Cloudflare.</strong> Nếu để tắt <code>trust proxy</code> sau reverse proxy, <code>req.ip</code> luôn là <code>127.0.0.1</code> — toàn bộ người dùng của hệ thống dùng chung MỘT xô đếm, nên một người spam là khoá sạch cả web! Ngược lại, đặt <code>app.set('trust proxy', true)</code> khiến Express tin mù quáng mọi header <code>X-Forwarded-For</code> do kẻ xấu tự bịa, giúp chúng đổi IP giả mỗi request để vượt qua rate limit. Hãy đặt đúng số tầng proxy thật (<code>1</code> sau nginx, hoặc <code>2</code> sau Cloudflare → nginx).</p></div>

<ul>
<li><strong>Quên <code>.strict()</code> trong lược đồ Zod:</strong> Mặc định <code>z.object({...})</code> chỉ âm thầm cắt bỏ trường lạ thay vì báo lỗi. Tuy cắt bỏ đã chặn được mass assignment, thêm <code>.strict()</code> sẽ trả ngay lỗi <code>400 unrecognized_keys</code> rõ ràng giúp phát hiện client gõ sai tên trường hoặc kẻ xấu đang dò thử <code>role</code>/<code>totalFee</code> ngay tại cửa.</li>
<li><strong>Chạy NestJS bằng <code>tsx</code> nhưng quên cờ <code>--tsconfig</code> hoặc thiếu <code>@Inject(...)</code>:</strong> <code>tsx</code> dùng esbuild bên dưới nên cần <code>--tsconfig</code> trỏ tới file có <code>experimentalDecorators: true</code>; đồng thời esbuild không xuất metadata <code>design:paramtypes</code> nên cần ghi rõ <code>@Inject(RoomsService)</code> trong constructor khi chạy bằng <code>tsx</code> (còn khi chạy <code>nest start</code> bằng <code>tsc</code> có <code>emitDecoratorMetadata: true</code> thì TypeScript tự đọc kiểu).</li>
<li><strong>Đặt <code>$lookup</code> TRƯỚC <code>$match</code> và <code>$group</code> trong Aggregation Pipeline:</strong> Nếu nối toàn bộ đơn đặt phòng (kể cả đơn đã huỷ — ví dụ giả định một bảng production lớn có hàng chục nghìn đơn) sang bảng <code>rooms</code> trước rồi mới lọc/gom, MongoDB phải nối thừa cho từng bản ghi một và bỏ phí compound index <code>{ status: 1, roomId: 1 }</code>! Luôn đặt <code>$match</code> đầu tiên, rồi <code>$group</code>, rồi mới <code>$lookup</code> trên kết quả gọn (chỉ còn 3 phòng!).</li>
<li><strong>Vớ NestJS cho bài thi PE 85 phút hoặc API nhỏ 3 tài nguyên:</strong> Dưới áp lực 85 phút, Express + Mongoose + Zod giúp bạn có API chạy được trong 10 phút; bộ khung decorator, module và cấu hình TypeScript của NestJS chỉ thật sự sinh lời khi codebase lớn có nhiều lập trình viên cùng làm.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm trước. Kẹt ở bước nào mới mở từng tầng gợi ý một.</p>

<details><summary>Gợi ý 1 — Hướng nghĩ &amp; thứ tự middleware (Nhiệm vụ 2 &amp; Nhiệm vụ 3)</summary>
<ul>
<li>Thứ tự gắn middleware trong <code>app.js</code> rất quan trọng: <code>app.set('trust proxy', 1)</code> → <code>helmet()</code> → <code>morgan()</code> → <code>express.json()</code> → <code>loginLimiter</code> trên route đăng nhập → <code>validateBody(schema)</code> → handler xử lý → error handler tập trung ở dưới cùng.</li>
<li>Trong <code>scripts/fix-indexes.js</code>, sắp xếp user theo <code>createdAt: 1</code> rồi <code>$group</code> theo <code>$email</code> để <code>ids[0]</code> là tài khoản cũ nhất cần giữ lại, còn <code>ids.slice(1)</code> là danh sách bản ghi trùng cần xoá trước khi chạy <code>syncIndexes()</code>.</li>
<li>Trong <code>GET /api/reports/room-usage</code>, nhớ tên collection trong MongoDB của model <code>'Room'</code> là chữ thường số nhiều <code>'rooms'</code> — điền đúng chuỗi đó vào <code>$lookup.from</code>!</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Khung chính xác cho Zod, rateLimit &amp; Aggregation Pipeline (Nhiệm vụ 2 &amp; Nhiệm vụ 3)</summary>
<pre><code class="language-javascript">// Zod 4 strict object + safeParse
const createBookingSchema = z.object({
  roomId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  userId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  hours: z.number().int().min(1).max(8),
  purpose: z.string().trim().min(3).max(120),
}).strict();

// express-rate-limit v8
const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: config.loginRateLimitMax,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many login attempts, please try again later' },
});

// Khung Aggregation Pipeline
await Booking.aggregate([
  { $match: { status: 'confirmed' } },
  { $group: { _id: '$roomId', bookingCount: { $sum: 1 }, totalHours: { $sum: '$hours' }, totalRevenue: { $sum: '$totalFee' } } },
  { $lookup: { from: 'rooms', localField: '_id', foreignField: '_id', as: 'room' } },
  { $unwind: '$room' },
  { $project: { _id: 0, roomCode: '$room.code', roomName: '$room.name', building: '$room.building', bookingCount: 1, totalHours: 1, totalRevenue: 1 } },
  { $sort: { totalRevenue: -1, roomCode: 1 } },
]);</code></pre>
</details>

<details><summary>Gợi ý 3 — Gần lời giải cho Hono &amp; NestJS (Nhiệm vụ 4 &amp; Nhiệm vụ 5)</summary>
<pre><code class="language-typescript">// Hono: kiểm tra tham số số nguyên + lọc query
const building = c.req.query('building');
const rawId = c.req.param('id');
if (!/^&#92;d+$/.test(rawId) || Number(rawId) &lt; 1) return c.json({ error: 'id must be a positive integer' }, 400);

// NestJS: @Injectable + DI qua constructor + ParseIntPipe + NotFoundException
@Controller('rooms')
class RoomsController {
  constructor(@Inject(RoomsService) private readonly roomsService: RoomsService) {}

  @Get()
  findAll(@Query('building') building?: string) {
    return this.roomsService.findAll(building);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.roomsService.findOne(id);
  }
}</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Tái hiện đủ 6 lỗi khởi đầu</td><td>1.5</td><td>Thấy rõ <code>E11000</code>, <code>COLLSCAN</code>, đơn giả mạo lưu <code>201</code>, không có <code>429</code>, báo cáo sai, lỗi chuỗi param NestJS (<code>2/13 passed</code>).</td></tr>
<tr><td>Nhiệm vụ 2 — Env fail-fast, Helmet, Morgan, Zod strict &amp; rate limit</td><td>2</td><td><code>verify.mjs</code> mục <code>[1]</code>–<code>[5]</code> PASS: fail-fast <code>config/env.js</code> + <code>.env</code> trong <code>.gitignore</code> + không hardcode mật khẩu, <code>nosniff</code> + ẩn <code>X-Powered-By</code>, <code>400</code> khi sai/thừa trường, <code>201</code> tính tiền trên server, <code>429</code> ở lần 6.</td></tr>
<tr><td>Nhiệm vụ 3 — Dọn trùng + index (<code>IXSCAN</code>) &amp; Aggregation</td><td>2</td><td><code>verify.mjs</code> mục <code>[6]</code>–<code>[8]</code> PASS: còn 0 email trùng, <code>409</code> khi chèn trùng, <code>IXSCAN</code> trên cả 2 collection, doanh thu từng phòng khớp từng số.</td></tr>
<tr><td>Nhiệm vụ 4 — Dịch vụ Hono sẵn sàng cho edge (CLO2)</td><td>1.5</td><td><code>verify.mjs</code> mục <code>[9]</code>–<code>[10]</code> PASS: <code>/health</code>, <code>?building=Alpha</code>, <code>/rooms/:id</code> (<code>200/400/404</code>), <code>POST /rooms</code> (<code>201</code>).</td></tr>
<tr><td>Nhiệm vụ 5 — Dịch vụ NestJS với DI + <code>ParseIntPipe</code> (CLO2)</td><td>2</td><td><code>verify.mjs</code> mục <code>[11]</code>–<code>[12]</code> PASS: <code>@Injectable()</code> + <code>providers:</code> + <code>ParseIntPipe</code> (<code>400</code> với <code>/rooms/abc</code>, <code>200</code> với <code>/rooms/1</code>, <code>404</code> với <code>/rooms/999</code>, <code>201</code> khi <code>POST</code>).</td></tr>
<tr><td>Nhiệm vụ 6 — Tài liệu ADR &amp; verify 2 lần liên tiếp</td><td>1</td><td><code>verify.mjs</code> mục <code>[13]</code> PASS và chạy 2 lần liên tiếp đều ra <code>Summary: 13/13 passed</code>.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Đủ 13/13 kiểm tra tự động xanh 2 lần liên tiếp.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Dưới đây là toàn bộ mã lời giải đã chạy kiểm chứng thật cho từng tệp bạn chỉnh sửa, kèm giải thích VÌ SAO cho mỗi quyết định thiết kế.</p>

<h4>1. <code>schemas/booking.schema.js</code> &amp; <code>middlewares/validate.js</code></h4>
<pre><code class="language-javascript">// schemas/booking.schema.js
const { z } = require('zod');

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Must be a valid 24-character hex ObjectId');

const createBookingSchema = z
  .object({
    roomId: objectIdSchema,
    userId: objectIdSchema,
    hours: z.number().int().min(1).max(8),
    purpose: z.string().trim().min(3).max(120),
  })
  .strict();

const loginSchema = z
  .object({
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(6).max(128),
  })
  .strict();

module.exports = { createBookingSchema, loginSchema };

// middlewares/validate.js
function validateBody(schema) {
  return (req, res, next) =&gt; {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const details = result.error.issues.map((issue) =&gt; ({
        field: issue.path.join('.') || '_body',
        code: issue.code,
        message: issue.message,
      }));
      return res.status(400).json({ error: 'Validation failed', details });
    }
    req.body = result.data;
    next();
  };
}

module.exports = { validateBody };</code></pre>
<p><strong>Vì sao:</strong> Đóng gói Zod thành middleware dùng chung thực thi trọn khuôn &ldquo;validate ở ranh giới&rdquo;. Nối thêm <code>.strict()</code> bắt thẳng các trường dò mass assignment (<code>role</code>, <code>totalFee</code>) bằng mã <code>400</code> thay vì lặng lẽ bỏ qua hay lưu nhầm, còn dòng <code>req.body = result.data</code> đảm bảo dữ liệu đã <code>trim()</code>/<code>toLowerCase()</code> sạch mới đi vào handler.</p>

<h4>2. <code>models/User.js</code> &amp; <code>models/Booking.js</code></h4>
<pre><code class="language-javascript">// models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);

// models/Booking.js
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    hours: { type: Number, required: true, min: 1, max: 8 },
    totalFee: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
    purpose: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

bookingSchema.index({ status: 1, roomId: 1 });

module.exports = mongoose.model('Booking', bookingSchema);</code></pre>
<p><strong>Vì sao:</strong> <code>email: { unique: true, index: true }</code> mang lại hai lợi ích từ một dòng — ép duy nhất ở tầng DB (<code>11000</code> → <code>409</code>) và tra cứu đăng nhập bằng <code>IXSCAN</code> cực nhanh. Compound index <code>{ status: 1, roomId: 1 }</code> đặt trường so sánh bằng (<code>status</code>) lên trước giúp mọi truy vấn lọc đơn <code>confirmed</code> ăn ngay vào chỉ mục.</p>

<h4>3. <code>app.js</code></h4>
<pre><code class="language-javascript">const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const { rateLimit } = require('express-rate-limit');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');
const { validateBody } = require('./middlewares/validate');
const { createBookingSchema, loginSchema } = require('./schemas/booking.schema');

function createApp(config) {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  if (config.nodeEnv !== 'test') {
    app.use(morgan('tiny'));
  }
  app.use(express.json({ limit: '100kb' }));

  const loginLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: config.loginRateLimitMax,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many login attempts, please try again later' },
  });

  app.get('/api/health', (req, res) =&gt; {
    res.json({ status: 'ok', service: 'labflow-api' });
  });

  app.post('/api/auth/login', loginLimiter, validateBody(loginSchema), async (req, res) =&gt; {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).lean();
    // Demo only: in production, store &amp; compare a bcrypt password hash (never plain text)
    if (!user || password !== config.demoLoginPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    res.json({ ok: true, email: user.email, role: user.role });
  });

  app.get('/api/users/by-email', async (req, res) =&gt; {
    const email = String(req.query.email || '').toLowerCase().trim();
    if (!email) return res.status(400).json({ error: 'email query is required' });
    const user = await User.findOne({ email }).lean();
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  });

  app.post('/api/users', async (req, res) =&gt; {
    const user = await User.create({
      name: req.body.name,
      email: req.body.email,
      role: 'student',
    });
    res.status(201).json(user);
  });

  app.get('/api/rooms', async (req, res) =&gt; {
    const rooms = await Room.find().sort({ code: 1 }).lean();
    res.json(rooms);
  });

  // Boundary validation already guaranteed req.body is clean &amp; strict — no forged totalFee or extra fields
  app.post('/api/bookings', validateBody(createBookingSchema), async (req, res) =&gt; {
    const { roomId, userId, hours, purpose } = req.body;
    const room = await Room.findById(roomId).lean();
    if (!room) return res.status(404).json({ error: 'Room not found' });
    const booking = await Booking.create({
      roomId,
      userId,
      hours,
      totalFee: room.hourlyRate * hours,
      status: 'confirmed',
      purpose,
    });
    res.status(201).json(booking);
  });

  // MongoDB Aggregation Pipeline: filter -&gt; group -&gt; lookup room -&gt; unwind -&gt; project -&gt; sort
  app.get('/api/reports/room-usage', async (req, res) =&gt; {
    const report = await Booking.aggregate([
      { $match: { status: 'confirmed' } },
      {
        $group: {
          _id: '$roomId',
          bookingCount: { $sum: 1 },
          totalHours: { $sum: '$hours' },
          totalRevenue: { $sum: '$totalFee' },
        },
      },
      {
        $lookup: {
          from: 'rooms',
          localField: '_id',
          foreignField: '_id',
          as: 'room',
        },
      },
      { $unwind: '$room' },
      {
        $project: {
          _id: 0,
          roomCode: '$room.code',
          roomName: '$room.name',
          building: '$room.building',
          bookingCount: 1,
          totalHours: 1,
          totalRevenue: 1,
        },
      },
      { $sort: { totalRevenue: -1, roomCode: 1 } },
    ]);
    res.json(report);
  });

  app.use((err, req, res, next) =&gt; {
    void next;
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Duplicate key conflict' });
    }
    if (err.name === 'CastError' || err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: config.nodeEnv === 'production' ? 'Internal server error' : err.message });
  });

  return app;
}

module.exports = { createApp };</code></pre>
<p><strong>Vì sao:</strong> Đặt <code>loginLimiter</code> chạy <em>trước</em> <code>validateBody</code> và truy vấn MongoDB để chặn đợt brute-force ngay trên RAM với chi phí cực thấp. Tự tính <code>totalFee: room.hourlyRate * hours</code> từ giá phòng trong DB khoá hẳn lỗi khách tự sửa giá. Đặt <code>$match</code> và <code>$group</code> trước <code>$lookup</code> giúp MongoDB chỉ nối đúng 3 phòng thay vì nối từng booking lẻ.</p>

<h4>4. <code>scripts/fix-indexes.js</code></h4>
<pre><code class="language-javascript">const mongoose = require('mongoose');
const { loadConfig } = require('../config/env');
const User = require('../models/User');
const Room = require('../models/Room');
const Booking = require('../models/Booking');

function findWinningStage(plan) {
  if (!plan) return 'UNKNOWN';
  if (plan.stage === 'IXSCAN' || plan.stage === 'COLLSCAN') return plan.stage;
  return findWinningStage(plan.inputStage || (plan.inputStages &amp;&amp; plan.inputStages[0]));
}

async function main() {
  const config = loadConfig();
  await mongoose.connect(config.mongoUri, { autoIndex: false });

  // 1. Find and delete duplicate emails (keep the earliest createdAt record per email)
  const duplicates = await User.aggregate([
    { $sort: { createdAt: 1, _id: 1 } },
    { $group: { _id: '$email', ids: { $push: '$_id' }, count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
  ]);

  let removed = 0;
  for (const dup of duplicates) {
    const idsToDelete = dup.ids.slice(1);
    const res = await User.deleteMany({ _id: { $in: idsToDelete } });
    removed += res.deletedCount;
  }
  console.log(&#96;Deduplicated users: duplicateGroups=&#36;{duplicates.length}, removedDocs=&#36;{removed}&#96;);

  // 2. Sync schema indexes (unique email on User, compound { status: 1, roomId: 1 } on Booking)
  await User.syncIndexes();
  await Room.syncIndexes();
  await Booking.syncIndexes();
  console.log('Indexes synced successfully: users(email unique), bookings(status_1_roomId_1)');

  // 3. Prove IXSCAN with explain('executionStats')
  const sampleRoom = await Room.findOne({ code: 'LAB-A101' }).lean();
  const userExp = await User.find({ email: 'an.nguyen@fpt.edu.vn' }).explain('executionStats');
  const bookingExp = await Booking.find({ status: 'confirmed', roomId: sampleRoom._id }).explain('executionStats');

  console.log(
    &#96;User query plan: stage=&#36;{findWinningStage(userExp.queryPlanner.winningPlan)}, totalDocsExamined=&#36;{userExp.executionStats.totalDocsExamined}&#96;
  );
  console.log(
    &#96;Booking query plan: stage=&#36;{findWinningStage(bookingExp.queryPlanner.winningPlan)}, totalDocsExamined=&#36;{bookingExp.executionStats.totalDocsExamined}&#96;
  );

  await mongoose.disconnect();
}

main().catch((err) =&gt; {
  console.error('Index fix failed:', err.message);
  process.exit(1);
});</code></pre>
<p><strong>Vì sao:</strong> Sắp theo <code>createdAt: 1</code> rồi giữ phần tử đầu <code>ids[0]</code> đảm bảo tài khoản gốc của sinh viên được giữ nguyên, chỉ xoá bản ghi trùng tạo sau trước khi <code>syncIndexes()</code> dựng ràng buộc duy nhất.</p>

<h4>5. <code>services/hono-rooms/server.js</code></h4>
<pre><code class="language-javascript">// services/hono-rooms/server.js — Hono edge-ready microservice (CLO2)
const { Hono } = require('hono');
const { serve } = require('@hono/node-server');

const rooms = [
  { id: 1, code: 'LAB-A101', name: 'AI &amp; IoT Lab', building: 'Alpha', seats: 30 },
  { id: 2, code: 'LAB-A102', name: 'Networks Lab', building: 'Alpha', seats: 24 },
  { id: 3, code: 'LAB-B201', name: 'Robotics Lab', building: 'Beta', seats: 20 },
];

const app = new Hono();

app.get('/health', (c) =&gt; c.text('ok'));

app.get('/rooms', (c) =&gt; {
  const building = c.req.query('building');
  if (!building) return c.json(rooms);
  const filtered = rooms.filter((r) =&gt; r.building.toLowerCase() === building.trim().toLowerCase());
  return c.json(filtered);
});

app.get('/rooms/:id', (c) =&gt; {
  const rawId = c.req.param('id');
  if (!/^&#92;d+$/.test(rawId) || Number(rawId) &lt; 1) {
    return c.json({ error: 'id must be a positive integer' }, 400);
  }
  const found = rooms.find((r) =&gt; r.id === Number(rawId));
  if (!found) return c.json({ error: 'Room not found' }, 404);
  return c.json(found);
});

app.post('/rooms', async (c) =&gt; {
  const body = await c.req.json().catch(() =&gt; null);
  if (
    !body ||
    typeof body.code !== 'string' ||
    typeof body.name !== 'string' ||
    typeof body.building !== 'string' ||
    !Number.isInteger(body.seats) ||
    body.seats &lt; 1
  ) {
    return c.json({ error: 'code, name, building (string) and seats (integer &gt;= 1) are required' }, 400);
  }
  const nextId = rooms.reduce((max, r) =&gt; Math.max(max, r.id), 0) + 1;
  const created = {
    id: nextId,
    code: body.code.trim().toUpperCase(),
    name: body.name.trim(),
    building: body.building.trim(),
    seats: body.seats,
  };
  rooms.push(created);
  return c.json(created, 201);
});

const port = Number(process.env.HONO_PORT || 4001);
const server = serve({ fetch: app.fetch, port }, () =&gt; {
  console.log(&#96;Hono rooms service listening on port &#36;{port}&#96;);
});

process.on('SIGINT', () =&gt; server.close(() =&gt; process.exit(0)));
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));</code></pre>
<p><strong>Vì sao:</strong> API <code>Context c</code> của Hono dựa trên chuẩn Web Standard <code>Request</code>/<code>Response</code> nên không dính chặt vào Node <code>req</code>/<code>res</code> — cùng một đối tượng <code>app</code> có thể đưa lên Cloudflare Workers, Deno, Bun hay Node mà không đổi logic route.</p>

<h4>6. <code>services/nestjs-rooms/app.ts</code></h4>
<pre><code class="language-typescript">// services/nestjs-rooms/app.ts — NestJS structured microservice (CLO2)
import 'reflect-metadata';
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  Injectable,
  Module,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

interface RoomItem {
  id: number;
  code: string;
  name: string;
  building: string;
  seats: number;
}

@Injectable()
class RoomsService {
  private readonly rooms: RoomItem[] = [
    { id: 1, code: 'LAB-A101', name: 'AI &amp; IoT Lab', building: 'Alpha', seats: 30 },
    { id: 2, code: 'LAB-A102', name: 'Networks Lab', building: 'Alpha', seats: 24 },
    { id: 3, code: 'LAB-B201', name: 'Robotics Lab', building: 'Beta', seats: 20 },
  ];

  findAll(building?: string): RoomItem[] {
    if (!building) return this.rooms;
    return this.rooms.filter((r) =&gt; r.building.toLowerCase() === building.trim().toLowerCase());
  }

  findOne(id: number): RoomItem {
    const found = this.rooms.find((r) =&gt; r.id === id);
    if (!found) throw new NotFoundException(&#96;Room &#36;{id} not found&#96;);
    return found;
  }

  create(payload: any): RoomItem {
    if (
      !payload ||
      typeof payload.code !== 'string' ||
      typeof payload.name !== 'string' ||
      typeof payload.building !== 'string' ||
      !Number.isInteger(payload.seats) ||
      payload.seats &lt; 1
    ) {
      throw new BadRequestException('code, name, building (string) and seats (integer &gt;= 1) are required');
    }
    const nextId = this.rooms.reduce((max, r) =&gt; Math.max(max, r.id), 0) + 1;
    const created: RoomItem = {
      id: nextId,
      code: payload.code.trim().toUpperCase(),
      name: payload.name.trim(),
      building: payload.building.trim(),
      seats: payload.seats,
    };
    this.rooms.push(created);
    return created;
  }
}

@Controller('rooms')
class RoomsController {
  // @Inject(RoomsService) works seamlessly under both tsx (esbuild) and Nest CLI (tsc emitDecoratorMetadata)
  constructor(@Inject(RoomsService) private readonly roomsService: RoomsService) {}

  @Get()
  findAll(@Query('building') building?: string) {
    return this.roomsService.findAll(building);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.roomsService.findOne(id);
  }

  @Post()
  @HttpCode(201)
  create(@Body() body: any) {
    return this.roomsService.create(body);
  }
}

@Module({
  controllers: [RoomsController],
  providers: [RoomsService],
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { logger: false });
  const port = Number(process.env.NEST_PORT || 4002);
  await app.listen(port);
  console.log(&#96;NestJS rooms service listening on port &#36;{port}&#96;);
}

bootstrap();</code></pre>
<p><strong>Vì sao:</strong> Tách <code>RoomsService</code> (<code>@Injectable()</code>) khỏi <code>RoomsController</code> giúp dễ viết unit test bằng mock service khi dự án phình to. Gắn <code>ParseIntPipe</code> vừa chuyển tham số chuỗi thành số nguyên vừa tự trả lỗi <code>400 Bad Request</code> chuẩn khi client gửi chữ thay vì số.</p>

<h4>7. <code>docs/framework-choice.md</code></h4>
<pre><code class="language-text"># Architecture Decision Record — Choosing Express vs NestJS vs Hono (CLO2)

## 1. Framework Comparison Table

| Framework | Runtime &amp; Footprint | Structure &amp; DI | Best Fit | Main Cost / Trade-off |
|---|---|---|---|---|
| Express | Node.js only; minimal, tiny core | Unopinionated — team builds MVC, validation, and DI by hand | Small/medium APIs, FPTU 85-min PE, quick prototypes, full custom control | Easy for large teams to drift into inconsistent folder structures without strict conventions |
| NestJS | Node.js (runs on Express or Fastify); heavier TypeScript runtime | Opinionated out-of-the-box: &#96;@Module&#96;, &#96;@Controller&#96;, &#96;@Injectable&#96; DI, Pipes, Guards | Enterprise backends, multi-team codebases (10+ devs) needing shared guardrails | Boilerplate and learning curve are unnecessary overhead for a 3-resource API |
| Hono | Multi-runtime Web Standard (&#96;Request&#96;/&#96;Response&#96;): Cloudflare Workers, Deno, Bun, Node.js | Lightweight routing (&#96;Context c&#96;, &#96;c.req&#96;, &#96;c.json&#96;) with optional typed middleware | Edge/serverless APIs, low-latency proxies, lightweight microservices | Smaller enterprise ecosystem than NestJS; standard Node MongoDB/Mongoose drivers typically do not run directly on edge runtimes, so DB logic needs an origin API or HTTP/proxy layer |

## 2. Real Engineering Scenarios

### Scenario A — FPTU 85-Minute Practical Exam or Small 3-Resource Internal Tool
- **Recommended framework:** Express
- **Why (tied to scenario):** Under an 85-minute clock (or for a 3-resource CRUD tool), Express lets you boot a server, attach Mongoose models, add Zod validation + &#96;helmet&#96; + &#96;express-rate-limit&#96;, and test every route in minutes without wiring modules, decorators, or TypeScript build configs.
- **Trade-off:** You own the architecture discipline yourself — if the project grows to 10+ developers later, you must enforce folder layout, validation boundaries, and error conventions manually.

### Scenario B — Campus Lab Availability Widget &amp; Edge Proxy on Cloudflare Workers
- **Recommended framework:** Hono
- **Why (tied to scenario):** The widget serves high-frequency read requests from Cloudflare Workers right at the network edge close to students, where cold-start speed and Web Standard &#96;Request&#96;/&#96;Response&#96; APIs matter most and Node-only binaries cannot run.
- **Trade-off:** Standard Node MongoDB/Mongoose drivers typically do not run directly on edge runtimes, so write-heavy database logic still needs an origin API or HTTP/proxy data layer.

### Scenario C — 15-Developer Enterprise ERP Backend (20+ Modules, Multi-Team Codebase)
- **Recommended framework:** NestJS
- **Why (tied to scenario):** With 15 developers touching 20+ modules simultaneously, NestJS's opinionated &#96;@Module&#96; encapsulation, constructor dependency injection (&#96;@Injectable&#96;), built-in &#96;ParseIntPipe&#96;/Guards, and TypeScript contracts prevent teams from inventing conflicting patterns and make unit testing with mock providers straightforward.
- **Trade-off:** Higher upfront setup time, TypeScript decorator/DI learning curve for juniors, and extra abstraction layers compared to plain Express or Hono.</code></pre>

<h4>Output kiểm chứng đầy đủ (2 lần chạy liên tiếp)</h4>
<div class="out">=== Run 1 ===
[PASS] [1/13] Fail-fast env config, .gitignore (.env) &amp; no hardcoded password — fail-fast=ok, .env gitignored, password via config
[PASS] [2/13] Helmet security headers &amp; hidden X-Powered-By — nosniff=ok, x-powered-by=hidden
[PASS] [3/13] Zod boundary validation rejects invalid &amp; extra fields (400) — booking=400 (3 issues), login=400
[PASS] [4/13] Zod accepts clean booking &amp; computes server-side totalFee (201) — status=201, totalFee=200
[PASS] [5/13] Rate limiter blocks brute-force login on 6th attempt (429) — statuses=[401,401,401,401,401,429], RateLimit header present
[PASS] [6/13] MongoDB duplicate emails cleaned &amp; unique index returns 409 — users(email)=unique, duplicate POST=409
[PASS] [7/13] MongoDB explain() confirms IXSCAN on users &amp; bookings — users=IXSCAN (docs=1), bookings=IXSCAN (docs=2)
[PASS] [8/13] Aggregation pipeline /api/reports/room-usage matches confirmed totals — LAB-B201:600/5h/2, LAB-A101:500/5h/2, LAB-A102:160/2h/1
[PASS] [9/13] Hono service: /health and /rooms?building=Alpha filter — health=ok, Alpha=2 rooms
[PASS] [10/13] Hono service: /rooms/:id (200/400/404) &amp; POST /rooms (201) — get=200/400/404, post=201
[PASS] [11/13] NestJS service: @Injectable DI + ParseIntPipe + ?building=Beta — DI+ParseIntPipe verified, Beta=LAB-B201
[PASS] [12/13] NestJS service: ParseIntPipe (200/400/404) &amp; POST /rooms (201) — get=200/400/404, post=201
[PASS] [13/13] Framework Choice ADR (docs/framework-choice.md) complete — 0 TODOs, 3 Trade-off lines
Summary: 13/13 passed

=== Run 2 (consecutive idempotency check) ===
[PASS] [1/13] Fail-fast env config, .gitignore (.env) &amp; no hardcoded password — fail-fast=ok, .env gitignored, password via config
[PASS] [2/13] Helmet security headers &amp; hidden X-Powered-By — nosniff=ok, x-powered-by=hidden
[PASS] [3/13] Zod boundary validation rejects invalid &amp; extra fields (400) — booking=400 (3 issues), login=400
[PASS] [4/13] Zod accepts clean booking &amp; computes server-side totalFee (201) — status=201, totalFee=200
[PASS] [5/13] Rate limiter blocks brute-force login on 6th attempt (429) — statuses=[401,401,401,401,401,429], RateLimit header present
[PASS] [6/13] MongoDB duplicate emails cleaned &amp; unique index returns 409 — users(email)=unique, duplicate POST=409
[PASS] [7/13] MongoDB explain() confirms IXSCAN on users &amp; bookings — users=IXSCAN (docs=1), bookings=IXSCAN (docs=2)
[PASS] [8/13] Aggregation pipeline /api/reports/room-usage matches confirmed totals — LAB-B201:600/5h/2, LAB-A101:500/5h/2, LAB-A102:160/2h/1
[PASS] [9/13] Hono service: /health and /rooms?building=Alpha filter — health=ok, Alpha=2 rooms
[PASS] [10/13] Hono service: /rooms/:id (200/400/404) &amp; POST /rooms (201) — get=200/400/404, post=201
[PASS] [11/13] NestJS service: @Injectable DI + ParseIntPipe + ?building=Beta — DI+ParseIntPipe verified, Beta=LAB-B201
[PASS] [12/13] NestJS service: ParseIntPipe (200/400/404) &amp; POST /rooms (201) — get=200/400/404, post=201
[PASS] [13/13] Framework Choice ADR (docs/framework-choice.md) complete — 0 TODOs, 3 Trade-off lines
Summary: 13/13 passed</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<p>Nếu xong sớm và muốn rèn lên mức kỹ sư đi làm, hãy thử thêm ba bài nâng cao này:</p>
<ol>
<li><strong>Thống kê hai chiều bằng <code>$facet</code>:</strong> Thêm route <code>GET /api/reports/summary</code> dùng một đường ống Aggregation Pipeline duy nhất với chặng <code>$facet</code> để trả đồng thời <code>byRoom</code> (theo phòng) và <code>byBuilding</code> (theo toà nhà) chỉ trong một lượt gọi DB. <em>Đạt khi:</em> <code>byBuilding</code> ra đúng <code>Alpha: 660</code> và <code>Beta: 600</code>.</li>
<li><strong>Rate limiter phân tán trên Redis:</strong> Hiện <code>express-rate-limit</code> lưu bộ đếm trong RAM, khởi động lại server là mất và chạy nhiều bản sao Node sẽ đếm rời rạc. Hãy nối sang Redis (hoặc tự viết middleware nguyên tử <code>INCR</code> + <code>EXPIRE</code> sau khi đọc <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4</a>). <em>Đạt khi:</em> tắt bật lại Express giữa phút vẫn nhớ 5 lần sai trước đó và trả <code>429</code> ngay ở lần 6.</li>
<li><strong>Viết NestJS Guard &amp; Zod ValidationPipe tuỳ biến:</strong> Thêm <code>@UseGuards(ApiKeyGuard)</code> bảo vệ <code>POST /rooms</code> trong <code>services/nestjs-rooms/app.ts</code> để request thiếu header <code>x-api-key: labflow-dev</code> nhận <code>403 Forbidden</code>, và thay kiểm tay trong <code>create()</code> bằng một <code>PipeTransform</code> bọc Zod. <em>Đạt khi:</em> gọi thiếu header trả <code>403</code>, đủ header nhưng body sai trả <code>400</code>.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Lab này tương ứng việc thật nào ở công ty:</strong> Khi đi thực tập OJT (như ở FPT Software) hoặc làm Fresher Node.js, bạn rất hay gặp đúng ba loại ticket này: (1) &ldquo;Đợt kiểm toán bảo mật báo thiếu security header, thiếu validate input và chưa chặn brute-force đăng nhập — hãy gia cố cổng API Express&rdquo;, (2) &ldquo;Màn hình báo cáo thống kê bị chậm/timeout — hãy đánh index và chuyển vòng lặp JS sang MongoDB Aggregation Pipeline&rdquo;, và (3) &ldquo;Tham gia codebase doanh nghiệp viết bằng NestJS hoặc dựng một worker biên nhỏ bằng Hono&rdquo;.</p>
<ul>
<li><strong>Câu phỏng vấn 1: &ldquo;Vì sao bật <code>express-rate-limit</code> sau nginx/Cloudflare lại khiến cả hệ thống bị khoá 429 cùng lúc?&rdquo;</strong><br><strong>Trả lời mẫu:</strong> Vì khi đứng sau reverse proxy mà chưa bật <code>app.set('trust proxy', 1)</code> (đúng số tầng proxy), Express thấy mọi request đều có <code>req.ip</code> là <code>127.0.0.1</code> — tất cả người dùng bị gom chung vào một xô đếm. Không được đặt <code>trust proxy: true</code> vì kẻ xấu có thể tự bịa header <code>X-Forwarded-For</code> để qua mặt rate limit; phải đặt đúng số tầng proxy tin cậy.</li>
<li><strong>Câu phỏng vấn 2: &ldquo;Khi nào dùng MongoDB Aggregation Pipeline thay vì <code>find()</code> rồi lặp <code>.reduce()</code> trong Node.js?&rdquo;</strong><br><strong>Trả lời mẫu:</strong> Khi cần lọc, gom nhóm, nối bảng (<code>$lookup</code>) hoặc sắp xếp trên nhiều bản ghi để ra một bảng tóm tắt gọn. Chạy pipeline ngay trong MongoDB tận dụng được index ở chặng <code>$match</code>, không phải kéo hàng chục nghìn document qua mạng vào RAM Node.js, giảm cả băng thông lẫn rác bộ nhớ (GC).</li>
<li><strong>Câu phỏng vấn 3: &ldquo;Khi bắt đầu dự án Node.js mới, bạn chọn Express, NestJS hay Hono dựa trên tiêu chí nào?&rdquo;</strong><br><strong>Trả lời mẫu:</strong> Khớp trọng lượng công cụ với quy mô đội ngũ và môi trường chạy. Express hợp với dịch vụ nhỏ/vừa hoặc prototype cần nhanh gọn (như 85 phút PE); NestJS hợp với dự án doanh nghiệp nhiều lập trình viên cần quy ước chặt (module, DI, Pipe, Guard, TypeScript); Hono hợp với môi trường edge/serverless (Cloudflare Workers, Deno, Bun) cần khởi động siêu nhanh theo chuẩn Web Standard.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Boundary Validation (kiểm dữ liệu tại ranh giới)</span><span class="v">Kiểm tra và làm sạch mọi request ngay ngoài cửa HTTP (vd middleware Zod) để tầng nghiệp vụ bên trong tin tưởng dữ liệu đã sạch.</span></div>
<div class="kv"><span class="k">Mass Assignment (gán hàng loạt trái phép)</span><span class="v">Kiểu tấn công gửi kèm trường nhạy cảm không được phép (như <code>role</code>, <code>totalFee</code>) mong server lưu thẳng vào CSDL.</span></div>
<div class="kv"><span class="k">Rate Limiting (giới hạn tần suất, mã 429)</span><span class="v">Giới hạn số request mỗi IP/người dùng trong một cửa sổ thời gian để chặn dò mật khẩu brute-force và spam API.</span></div>
<div class="kv"><span class="k">COLLSCAN vs IXSCAN (quét toàn bảng vs tra chỉ mục)</span><span class="v">Đọc từng bản ghi một trong toàn bộ collection (<code>COLLSCAN</code>) so với nhảy thẳng tới bản ghi khớp nhờ cây chỉ mục B-tree (<code>IXSCAN</code>).</span></div>
<div class="kv"><span class="k">Aggregation Pipeline (đường ống tổng hợp)</span><span class="v">Chuỗi các chặng xử lý trong MongoDB (<code>$match</code>, <code>$group</code>, <code>$lookup</code>, <code>$sort</code>) giúp biến đổi và tổng hợp dữ liệu ngay trong CSDL.</span></div>
<div class="kv"><span class="k">Dependency Injection — DI (tiêm phụ thuộc)</span><span class="v">Khuôn thiết kế cốt lõi của NestJS: bộ chứa tự khởi tạo và tiêm các service <code>@Injectable()</code> vào constructor thay vì controller tự <code>new</code>.</span></div>
<div class="kv"><span class="k">ParseIntPipe (ống chuyển số nguyên NestJS)</span><span class="v">Pipe dựng sẵn của NestJS giúp đổi tham số route dạng chuỗi thành số nguyên và tự trả <code>400 Bad Request</code> nếu không phải số.</span></div>
<div class="kv"><span class="k">Edge Runtime (môi trường chạy tại biên mạng)</span><span class="v">Môi trường JavaScript gọn nhẹ chuẩn Web Standard chạy gần người dùng (như Cloudflare Workers), nơi Hono phát huy tối đa sức mạnh.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>Gia cố ngay ở cửa:</strong> ghép <code>app.set('trust proxy', 1)</code>, <code>helmet()</code>, <code>morgan()</code>, <code>express-rate-limit</code> (<code>429</code>) và lược đồ Zod <code>.strict()</code> để payload bẩn và đợt brute-force dừng lại trước khi chạm DB.</li>
<li><strong>Dọn trùng trước khi tạo index:</strong> <code>unique: true</code> không tự dọn bản ghi trùng cũ — luôn dọn trùng trước, gọi <code>syncIndexes()</code> rồi chứng minh <code>IXSCAN</code> bằng <code>explain('executionStats')</code>.</li>
<li><strong>Tổng hợp ngay trong MongoDB:</strong> đặt <code>$match</code> đầu tiên (ăn index), rồi <code>$group</code>, rồi mới <code>$lookup</code> + <code>$unwind</code> + <code>$project</code> + <code>$sort</code> thay vì kéo cả collection vào RAM Node.</li>
<li><strong>Nắm vững hai framework CLO2:</strong> Hono nhẹ theo chuẩn Web Standard (<code>Context c</code>) chạy được trên edge; NestJS cung cấp lan can cho nhóm lớn với <code>@Module</code>, <code>@Controller</code>, <code>@Injectable</code> DI và <code>ParseIntPipe</code>.</li>
<li><strong>Khớp công cụ với quy mô:</strong> đừng chọn framework nặng vì nghe hay — ôn tiếp <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-7-1-exam-question-bank">Bài 7.1 — Chiến lược thi PE &amp; bộ khung khởi đầu</a> để sẵn sàng cho bài thi thực hành 85 phút.</li>
</ul>

<a class="link-card" href="https://docs.nestjs.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức NestJS</span><span class="lc-sub">Tra cứu @Module, @Controller, @Injectable DI, Pipe (ParseIntPipe), Guard và lệnh Nest CLI thuộc CLO2.</span></span>
</a>
<a class="link-card" href="https://hono.dev/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Hono</span><span class="lc-sub">Hướng dẫn Context c, routing, adapter Node.js (@hono/node-server) và triển khai lên Cloudflare Workers, Deno, Bun.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/using-middleware.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Express — Sử dụng Middleware</span><span class="lc-sub">Tài liệu gốc về thứ tự middleware ứng dụng, router, bên thứ ba (helmet, morgan, rate-limit) và error handler.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/manual/crud/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MongoDB Manual — CRUD, Index &amp; Aggregation</span><span class="lc-sub">Tài liệu chính thức về explain('executionStats'), unique/compound index và các chặng aggregation pipeline.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn Schema &amp; Index của Mongoose</span><span class="lc-sub">Chi tiết khai báo index trong schema, syncIndexes(), autoIndex trên production và Model.aggregate() ở Mongoose 9.</span></span>
</a>
</div>
`,
};
