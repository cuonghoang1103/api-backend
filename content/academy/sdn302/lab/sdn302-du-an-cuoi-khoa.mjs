/**
 * server-side-development-nodejs-express-mongodb — 🎓 Final project — LabFlow API (PE 85 min & Full Production Capstone) / 🎓 Dự án cuối khoá — LabFlow API (Đề thi PE 85 phút & Bản Project đầy đủ)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-sdn302/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/sdn302-du-an-cuoi-khoa.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T22:27.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-sdn302/chay/sdn302-du-an-cuoi-khoa/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🎓 Final project — LabFlow API (PE 85 min & Full Production Capstone)|||🎓 Dự án cuối khoá — LabFlow API (Đề thi PE 85 phút & Bản Project đầy đủ)",
  slug: "sdn302-du-an-cuoi-khoa",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Đề dự án cuối khoá kiểu PE 85 phút và bài tập lớn 1–2 tuần cho toàn khoá SDN302: xây LabFlow API bằng Express 5, Mongoose 9, MongoDB 7, EJS, bcrypt + JWT, RBAC, Multer, CORS, Zod strict, Aggregation Pipeline và bộ kiểm thử nghiệm thu 16 ca bằng node:test.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Final Capstone Project · PE 85 min &amp; Production Build</span>
<h2>Build LabFlow API end-to-end: from an 85-minute Practical Exam gate to a production-hardened Express 5 + MongoDB 7 backend</h2>
<p class="lead">This capstone puts the entire SDN302 course under one roof. You build <strong>LabFlow API</strong> — the lab-room booking backend for FPTU campuses — starting from a runnable starter skeleton, verifying every requirement with a 16-test <code>node:test</code> acceptance suite against real MongoDB 7, and defending your design like a real SWP391 review or backend OJT interview.</p>

<h3>🎬 Scenario</h3>
<p>You are the backend developer for <strong>LabFlow</strong>, a campus lab-booking portal serving Alpha, Beta, Delta, and Gamma labs (the exact domain you will carry into SWP391). Until now, lab coordinators tracked reservations in spreadsheets, which led to double-booked rooms during sprint demos, students editing records without permission, and unescaped room names breaking the internal schedule page.</p>
<p>You have two real deadlines ahead of you:</p>
<ul>
  <li><strong>Deadline 1 — Practical Exam (PE, 25%, 85 minutes, passing gate &ge; 4/10)</strong>: deliver a working Express + Mongoose API on port <code>9999</code> with clean CRUD, validation, population, bcrypt + JWT auth, role checks, and one safe EJS page (see <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-final-exam-pe">Practical Exam format</a> and <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-7-1-exam-question-bank">Lesson 7.1</a>).</li>
  <li><strong>Deadline 2 — Capstone Project (15%, 1–2 weeks)</strong>: harden that same API for real traffic — search/filter/pagination, concurrent double-booking prevention via a MongoDB partial unique index, Multer room-photo upload, strict React CORS, Zod boundary validation, login rate limiting, Helmet headers, MongoDB Aggregation reporting, and a deployment checklist (see <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-project-checklist">Project Checklist</a> and <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-2-production">Lesson 8.2</a>).</li>
</ul>
<div class="note-ct">
  <p><strong>Real-world tie-in from cuongthai.com:</strong> Every production guard in this capstone maps to a real incident recorded on <code>cuongthai.com</code> (running Cloudflare &rarr; nginx &rarr; Docker Compose on one 6 GB VPS + Cloudflare R2): on <strong>02/07/2026</strong>, a stale build missing <code>/api/v1/gifs</code> returned <code>404</code> (which is why you run a post-deploy smoke test); on <strong>03/07/2026</strong>, schema drift caused <code>500</code> errors; on <strong>10/10/2026</strong>, local tests pointed at a production R2 bucket left 98 stray test files (which is why dev/test and production credentials stay strictly separated in <code>.env</code>); and sitting behind Cloudflare + nginx means <code>trust proxy</code> matters directly for IP rate limiting.</p>
</div>
<p>Before touching code, keep six everyday mental models in your pocket — they explain why each layer exists:</p>
<ul>
  <li><strong>Middleware chain</strong> = sequential security checkpoints at a building entrance (guard &rarr; reception &rarr; elevator); if any checkpoint neither replies nor calls <code>next()</code>, the visitor hangs forever.</li>
  <li><strong>Mongoose schema</strong> = a strict registration form that rejects blank names or negative seat counts before paper enters the filing cabinet.</li>
  <li><strong>Populate</strong> = looking up a room ID or student ID in the master ledger so the API returns readable details instead of raw 24-character hex strings.</li>
  <li><strong>bcrypt</strong> = a one-way grinder (you cannot reassemble the original password; to verify a login, you grind the candidate password with the same salt and compare).</li>
  <li><strong>JWT</strong> = a movie ticket with a tamper-proof wax seal (anyone holding it can read the printed seat and expiry, but nobody can alter <code>role</code> without breaking the signature).</li>
  <li><strong>Partial unique index</strong> = a physical padlock MongoDB puts on active slots <code>(room, date, slot)</code> while leaving cancelled slots unlocked for the next student.</li>
</ul>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Client &amp; Edge</span><span class="lz-v">React SPA (CORS whitelist), Postman / curl, Browser (<code>GET /rooms</code>), or reverse proxy (nginx / Render)</span></div>
  <div class="lz-layer"><span class="lz-k">2. Security &amp; Parsing</span><span class="lz-v"><code>trust proxy</code> &rarr; <code>helmet()</code> &rarr; <code>morgan()</code> &rarr; <code>cors()</code> &rarr; <code>express.json()</code> &rarr; static <code>/uploads</code></span></div>
  <div class="lz-layer"><span class="lz-k">3. Routes &amp; Guards</span><span class="lz-v"><code>requireAuth</code> (JWT 401), <code>requireRole(&#39;ADMIN&#39;)</code> (403), <code>loginLimiter</code> (429), <code>validateBody</code> (Zod strict 400), Multer upload</span></div>
  <div class="lz-layer"><span class="lz-k">4. Controllers &amp; SSR</span><span class="lz-v">Thin HTTP adapters mapping <code>req</code> to service calls, setting status codes / <code>Location</code>, and rendering escaped EJS views</span></div>
  <div class="lz-layer"><span class="lz-k">5. Services</span><span class="lz-v">Pure business logic (no <code>req</code>/<code>res</code>): bcrypt hashing, conflict detection, ownership checks, image cleanup, aggregation</span></div>
  <div class="lz-layer"><span class="lz-k">6. Models &amp; MongoDB 7</span><span class="lz-v">Mongoose 9 schemas (<code>User</code>, <code>Room</code>, <code>Booking</code>), <code>select: false</code>, <code>IXSCAN</code> email index, partial unique booking index</span></div>
</div>

<h3>📋 Requirements</h3>
<p>Every requirement below carries its course chapter tag so you know exactly which lesson and lab to review if you get stuck.</p>
<h4>1. Data Models (Chapter 3 — <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-2-mongoose">Lesson 3.2</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-lab-3">Lab 3</a> &amp; Chapter 8 — <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-2-production">Lesson 8.2</a>)</h4>
<ul>
  <li><strong>User</strong>: <code>name</code> (String, required, trim, 2–80 chars), <code>email</code> (String, required, <code>unique: true</code>, <code>index: true</code>, lowercase, trim), <code>password</code> (String, required, <code>select: false</code> — never returned unless explicitly requested with <code>.select(&#39;+password&#39;)</code>), <code>role</code> (enum <code>[&#39;STUDENT&#39;, &#39;ADMIN&#39;]</code>, default <code>&#39;STUDENT&#39;</code>), <code>{ timestamps: true }</code>.</li>
  <li><strong>Room</strong>: <code>code</code> (String, required, <code>unique: true</code>, uppercase, trim), <code>name</code> (String, required, trim, 2–120 chars), <code>building</code> (enum <code>[&#39;Alpha&#39;, &#39;Beta&#39;, &#39;Delta&#39;, &#39;Gamma&#39;]</code>), <code>seats</code> (Number, required, min <code>1</code>, max <code>200</code>), <code>status</code> (enum <code>[&#39;ACTIVE&#39;, &#39;MAINTENANCE&#39;]</code>, default <code>&#39;ACTIVE&#39;</code>), <code>equipment</code> (array of Strings), <code>imageUrl</code> (String, default <code>null</code>), compound index <code>{ building: 1, status: 1, seats: -1 }</code>.</li>
  <li><strong>Booking</strong>: <code>room</code> (ObjectId, <code>ref: &#39;Room&#39;</code>, required), <code>user</code> (ObjectId, <code>ref: &#39;User&#39;</code>, required), <code>date</code> (String matching <code>YYYY-MM-DD</code>), <code>slot</code> (Number integer <code>1..6</code>), <code>purpose</code> (String, required, trim, 3–200 chars), <code>status</code> (enum <code>[&#39;CONFIRMED&#39;, &#39;CANCELLED&#39;]</code>, default <code>&#39;CONFIRMED&#39;</code>), and a <strong>partial unique index</strong> on <code>{ room: 1, date: 1, slot: 1 }</code> with <code>{ unique: true, partialFilterExpression: { status: &#39;CONFIRMED&#39; } }</code>.</li>
</ul>

<h4>2. API &amp; SSR Endpoint Contract (Chapters 2, 3, 4, 5, 8)</h4>
<table>
  <thead>
    <tr><th>Endpoint</th><th>Access</th><th>Behaviour &amp; Status Codes</th><th>Chapters</th></tr>
  </thead>
  <tbody>
    <tr><td><code>GET /api/health</code></td><td>Public</td><td><code>200</code> with <code>{ status: &quot;ok&quot;, service: &quot;labflow-capstone&quot;, db: &quot;connected&quot;|&quot;disconnected&quot; }</code></td><td>Ch.1, Ch.6</td></tr>
    <tr><td><code>POST /api/auth/register</code></td><td>Public</td><td>Zod strict body (<code>name, email, password</code>); hashes password with <code>bcrypt</code> (cost 10); always sets <code>role: &quot;STUDENT&quot;</code>; returns <code>201</code> without <code>password</code>; <code>400</code> invalid/extra field; <code>409</code> duplicate email</td><td>Ch.5, Ch.8</td></tr>
    <tr><td><code>POST /api/auth/login</code></td><td>Public + Rate Limit</td><td>Compares password via <code>await bcrypt.compare</code>; returns <code>200 { token, user }</code> without <code>password</code>; uniform <code>401 { error: &quot;Invalid credentials&quot; }</code> for both unknown email and wrong password; <code>429</code> after <code>LOGIN_RATE_LIMIT_MAX</code> tries/min</td><td>Ch.5, Ch.8</td></tr>
    <tr><td><code>GET /api/auth/me</code></td><td>Authenticated</td><td>Returns current user profile without <code>password</code> (<code>200</code>); <code>401</code> if token missing/invalid</td><td>Ch.5</td></tr>
    <tr><td><code>GET /api/rooms</code></td><td>Public</td><td>Supports <code>?q=</code> (regex-escaped search on <code>code</code>/<code>name</code>), <code>?building=</code>, <code>?status=</code>, <code>?minSeats=</code>, <code>?sort=</code> (allowlist), <code>?page=</code>, <code>?limit=</code>; returns <code>200 { items, page, limit, total, totalPages }</code></td><td>Ch.2, Ch.3, Ch.4</td></tr>
    <tr><td><code>GET /api/rooms/:id</code></td><td>Public</td><td><code>200</code> room object; <code>400</code> invalid ObjectId (<code>CastError</code>); <code>404</code> not found</td><td>Ch.3, Ch.4</td></tr>
    <tr><td><code>POST /api/rooms</code></td><td><code>ADMIN</code></td><td>Zod strict validation; returns <code>201</code> + <code>Location: /api/rooms/&lt;id&gt;</code>; <code>400</code> invalid; <code>401</code>/<code>403</code>; <code>409</code> duplicate <code>code</code></td><td>Ch.3, Ch.4, Ch.5</td></tr>
    <tr><td><code>PUT /api/rooms/:id</code></td><td><code>ADMIN</code></td><td>Updates with <code>{ runValidators: true, returnDocument: &#39;after&#39; }</code>; returns <code>200</code> updated room; <code>400</code>/<code>401</code>/<code>403</code>/<code>404</code>/<code>409</code></td><td>Ch.3, Ch.4, Ch.5</td></tr>
    <tr><td><code>DELETE /api/rooms/:id</code></td><td><code>ADMIN</code></td><td>Deletes room and removes its local uploaded image if present; returns <code>204 No Content</code> (empty body); <code>400</code>/<code>401</code>/<code>403</code>/<code>404</code></td><td>Ch.4, Ch.5</td></tr>
    <tr><td><code>POST /api/rooms/:id/image</code></td><td><code>ADMIN</code></td><td>Multer <code>upload.single(&#39;image&#39;)</code> accepting only PNG/JPEG/WebP &le; 512 KB, saved with UUID filename under <code>uploads/</code> and served at <code>/uploads/...</code>; returns <code>200</code> updated room; <code>400</code> wrong type/missing file; <code>413</code> &gt; 512 KB</td><td>Ch.5</td></tr>
    <tr><td><code>GET /rooms</code></td><td>Public (SSR)</td><td>Renders <code>views/rooms.ejs</code> using <code>.lean()</code>, supports <code>?building=</code>, escapes all user fields with <code>&lt;%= ... %&gt;</code> to prevent Stored XSS</td><td>Ch.4</td></tr>
    <tr><td><code>GET /api/bookings</code></td><td>Authenticated</td><td><code>STUDENT</code> sees own bookings; <code>ADMIN</code> sees all; supports <code>?date=</code> &amp; <code>?status=</code>; populates <code>room</code> and <code>user</code> while hiding <code>user.password</code></td><td>Ch.3, Ch.5</td></tr>
    <tr><td><code>POST /api/bookings</code></td><td>Authenticated</td><td>Derives owner strictly from JWT (<code>req.user.id</code>); rejects missing room (<code>404</code>), <code>MAINTENANCE</code> room (<code>409</code>), or overlapping <code>CONFIRMED</code> slot (<code>409</code> — including concurrent race via partial unique index); returns <code>201</code> populated booking</td><td>Ch.3, Ch.4, Ch.5, Ch.8</td></tr>
    <tr><td><code>PATCH /api/bookings/:id/cancel</code></td><td>Owner or <code>ADMIN</code></td><td>Enforces ownership (<code>403</code> if another student tries); rejects already cancelled (<code>409</code>); sets <code>status: &quot;CANCELLED&quot;</code> so the slot can be booked again</td><td>Ch.4, Ch.5</td></tr>
    <tr><td><code>GET /api/reports/room-usage</code></td><td><code>ADMIN</code></td><td>MongoDB Aggregation Pipeline (<code>$match</code> CONFIRMED &rarr; <code>$group</code> &rarr; <code>$lookup</code> rooms &rarr; <code>$unwind</code> &rarr; <code>$project</code> &rarr; <code>$sort</code>) returning confirmed booking count and active days per room</td><td>Ch.8</td></tr>
  </tbody>
</table>

<h4>3. Non-Functional, Security &amp; Attacker Lens (Chapters 1, 2, 5, 6, 8)</h4>
<ul>
  <li><strong>Fail-fast environment config</strong> (Ch.6 &amp; Ch.8 — <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-6-1-react-deploy">Lesson 6.1</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-lab-6">Lab 6</a>): <code>config/env.js</code> throws immediately at boot if <code>MONGODB_URI</code> or <code>JWT_SECRET</code> (&lt; 16 chars) is missing. Never commit <code>.env</code>; always ship <code>.env.example</code>.</li>
  <li><strong>Centralized 4-argument error handler &amp; JSON 404</strong> (Ch.2 &amp; Ch.4 — <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-2-middleware">Lesson 2.2</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-1-rest-mvc">Lesson 4.1</a>): Express 5 uses <code>app.use((req, res) =&gt; ...)</code> (never <code>app.all(&#39;*&#39;, ...)</code>, which throws at startup in Express 5). Map malformed JSON, <code>CastError</code>, <code>ValidationError</code>, <code>MulterError</code>, and MongoDB <code>11000</code> cleanly; hide stack traces in production.</li>
  <li><strong>Attacker scenarios you must block</strong>:
    <ul>
      <li><em>Privilege escalation / mass assignment</em>: sending <code>{ &quot;role&quot;: &quot;ADMIN&quot; }</code> to <code>POST /api/auth/register</code> &rarr; rejected with <code>400</code> by Zod <code>.strict()</code> AND forced to <code>&#39;STUDENT&#39;</code> in <code>auth.service.js</code>.</li>
      <li><em>Stored XSS</em>: creating a room named <code>Lab &lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;</code> and visiting <code>GET /rooms</code> &rarr; escaped by <code>&lt;%= room.name %&gt;</code>.</li>
      <li><em>Double-booking race</em>: sending two simultaneous <code>POST /api/bookings</code> for the same <code>(room, date, slot)</code> &rarr; MongoDB partial unique index guarantees exactly one <code>201</code> and one <code>409</code>.</li>
      <li><em>Malicious upload / brute-force</em>: uploading <code>shell.txt</code> or a 600 KB file &rarr; rejected <code>400</code>/<code>413</code>; hammering <code>/api/auth/login</code> &rarr; rejected <code>429</code>.</li>
    </ul>
  </li>
</ul>

<h4>4. Seeded Sample Data</h4>
<p>Running <code>npm run seed</code> resets the database to a known baseline: 2 users (<code>admin@labflow.edu.vn</code> / <code>Admin@12345</code> and <code>student@labflow.edu.vn</code> / <code>Student@12345</code>, both hashed with <code>bcrypt</code> cost 10), 4 rooms (<code>AL-301</code> Alpha 40 seats ACTIVE, <code>AL-302</code> Alpha 30 seats ACTIVE, <code>BE-204</code> Beta 25 seats ACTIVE, <code>DE-102</code> Delta 20 seats MAINTENANCE), and 2 confirmed bookings for the student.</p>

<h3>⏱ Exam format</h3>
<p>You can tackle this capstone in <strong>two official modes</strong> depending on whether you are rehearsing for the in-class PE or building your full portfolio project.</p>
<table>
  <thead>
    <tr><th>Dimension</th><th>Format A — Practical Exam (PE, 85 min)</th><th>Format B — Capstone Project (1–2 weeks)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Goal</strong></td><td>Clear the mandatory &ge; 4/10 PE gate and aim for 8–9/10 under exam pressure without looking up docs</td><td>Deliver a production-ready SWP391/CV backend passing all 16/16 automated acceptance tests</td></tr>
    <tr><td><strong>Required scope</strong></td><td><strong>Milestones 1–5 core</strong> — tests <code>[PE-01]</code> through <code>[PE-10]</code>: fail-fast config on port <code>9999</code>, 3 Mongoose models, bcrypt + JWT + RBAC, Rooms CRUD (201/200/204/400/404/409), Bookings create + populate + anti-overlap, safe EJS <code>/rooms</code>, JSON 404 + error handler. <em>You do NOT need Milestone 6 (<code>helmet</code>, <code>express-rate-limit</code>, <code>trust proxy</code>, Multer upload, Aggregation) or <code>[PRO-11]..[PRO-16]</code> in the 85-minute PE.</em></td><td>Everything in Format A <strong>plus</strong> Milestone 6 and <code>[PRO-11]</code> through <code>[PRO-16]</code>: search/filter/sort/pagination, ownership cancel + slot release, concurrent partial unique index, Multer upload + <code>/uploads</code>, React CORS + Helmet + <code>trust proxy</code>, Zod <code>.strict()</code>, Aggregation report, login rate limit, and deployment</td></tr>
    <tr><td><strong>Submission rules</strong></td><td>Submit zip <strong>without</strong> <code>node_modules/</code> (and follow your exam sheet&#39;s exact <code>.env</code> rule — never commit <code>.env</code> to Git!). Run port <code>9999</code></td><td>Clean Git repository with <code>.gitignore</code> excluding <code>node_modules/</code>, <code>.env</code>, and uploaded files; live URL (Render/Railway + Atlas) passing <code>curl -sf /api/health</code> (<code>200</code>); and an exported Postman collection (<code>labflow-capstone.postman_collection.json</code> + environment) containing all 15 endpoints with <code>pm.test(...)</code> scripts green on all 16 equivalent <code>[PE-01]..[PRO-16]</code> assertions</td></tr>
    <tr><td><strong>Express version note</strong></td><td>This course runs Express 5.3 + Mongoose 9.11.4. Many FPTU PE rooms still use Express 4 (from Express Generator): wrap every <code>async</code> handler with <code>wrapAsync</code> so your code works on <strong>both</strong> Express 4 and Express 5</td><td>Same Express 5.3 + Mongoose 9.11.4 stack; use <code>returnDocument: &#39;after&#39;</code> instead of deprecated <code>new: true</code></td></tr>
  </tbody>
</table>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">0–10 min</span><span class="lz-t">Boot working skeleton</span><span class="lz-d">Connect Mongoose, wire <code>express.json()</code>, <code>/api/health</code>, 4-arg <code>errorHandler</code>, verify port 9999 answers <code>200</code>.</span></div>
  <div class="lz-step"><span class="lz-k">10–35 min</span><span class="lz-t">Models + Auth &amp; RBAC</span><span class="lz-d">Finish <code>User</code>/<code>Room</code>/<code>Booking</code> schemas, implement <code>register</code>, <code>login</code>, <code>requireAuth</code>, <code>requireRole</code>, test in Postman immediately.</span></div>
  <div class="lz-step"><span class="lz-k">35–65 min</span><span class="lz-t">Rooms, Bookings &amp; EJS</span><span class="lz-d">Build Rooms CRUD (201/400/404/409/204), Bookings create + <code>.populate()</code> + overlap guard, and escaped <code>GET /rooms</code> EJS view.</span></div>
  <div class="lz-step"><span class="lz-k">65–85 min</span><span class="lz-t">Test &amp; clean package</span><span class="lz-d">Run <code>[PE-01]..[PE-10]</code>, verify no <code>password</code> leak or <code>CastError</code> 500, remove <code>node_modules/</code> before zipping.</span></div>
</div>

<h3>🧰 Starter kit</h3>
<p><strong>Prerequisites:</strong> Node.js 22 LTS+ (authoring machine measured on macOS arm64, Node v26.8.1, MongoDB 7.0.48), a running MongoDB 7 instance (local MongoDB Community Server, <code>docker run -d --name sdn-mongo -p 127.0.0.1:27017:27017 mongo:7</code>, or MongoDB Atlas free tier), and Postman or <code>curl</code>. On Windows, run the bash setup block below inside <strong>Git Bash</strong> or <strong>WSL</strong> (Command Prompt and PowerShell do not support POSIX heredocs).</p>
<p><em>Port note:</em> All learner commands below use port <code>9999</code> and MongoDB <code>27017</code>. On the authoring machine, verification ran against isolated temporary ports while keeping every route, payload, and test assertion identical.</p>
<p>Run this single bash command in an empty workspace to create the complete starter project (14 files, including the 16-test acceptance suite):</p>
<pre><code class="language-bash">mkdir -p labflow-capstone/{config,models,middlewares,views,uploads,test}
cd labflow-capstone

cat &gt; package.json &lt;&lt; 'EOF'
{
  "name": "labflow-capstone",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "start": "node server.js",
    "seed": "node seed.js",
    "test": "node --test --test-reporter=spec test/acceptance.test.mjs"
  },
  "dependencies": {
    "bcrypt": "^6.0.0",
    "cors": "^2.8.6",
    "dotenv": "^18.0.9",
    "ejs": "^7.0.2",
    "express": "^5.3.0",
    "express-rate-limit": "^8.7.3",
    "helmet": "^8.3.0",
    "jsonwebtoken": "^9.0.3",
    "mongoose": "^9.11.4",
    "morgan": "^1.12.1",
    "multer": "^2.5.0",
    "zod": "^4.6.7"
  }
}
EOF

cat &gt; .env.example &lt;&lt; 'EOF'
PORT=9999
MONGODB_URI=mongodb://127.0.0.1:27017/labflow_capstone
JWT_SECRET=replace-with-a-random-secret-at-least-32-chars
CORS_ORIGINS=http://localhost:5173
LOGIN_RATE_LIMIT_MAX=10
NODE_ENV=development
EOF

cat &gt; .gitignore &lt;&lt; 'EOF'
node_modules/
.env
uploads/*
!uploads/.gitkeep
EOF

: &gt; uploads/.gitkeep

cat &gt; config/env.js &lt;&lt; 'EOF'
require('dotenv').config();

function loadConfig(env = process.env) {
  // TODO (Ch.6 &amp; Ch.8): fail-fast if MONGODB_URI or JWT_SECRET (&lt; 16 chars) is missing
  return {
    port: Number(env.PORT || 9999),
    mongodbUri: env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_capstone',
    jwtSecret: env.JWT_SECRET || '',
    corsOrigins: (env.CORS_ORIGINS || 'http://localhost:5173')
      .split(',')
      .map((s) =&gt; s.trim())
      .filter(Boolean),
    loginRateLimitMax: Number(env.LOGIN_RATE_LIMIT_MAX || 10),
    nodeEnv: env.NODE_ENV || 'development',
  };
}

module.exports = { loadConfig };
EOF

cat &gt; models/User.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

// TODO (Ch.3 &amp; Ch.5): enforce unique/lowercase/index on email, select: false on password, enum ['STUDENT', 'ADMIN'] on role
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true },
    password: { type: String, required: true },
    role: { type: String, default: 'STUDENT' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
EOF

cat &gt; models/Room.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

// TODO (Ch.3): enforce unique/uppercase on code, min 1 / max 200 on seats, enum ['ACTIVE', 'MAINTENANCE'] on status
const roomSchema = new mongoose.Schema(
  {
    code: { type: String, required: true },
    name: { type: String, required: true },
    building: { type: String, required: true },
    seats: { type: Number, required: true },
    status: { type: String, default: 'ACTIVE' },
    equipment: { type: [String], default: [] },
    imageUrl: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
EOF

cat &gt; models/Booking.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

// TODO (Ch.3 &amp; Ch.8): add ref: 'Room' and ref: 'User', validate date (YYYY-MM-DD), slot (1..6), purpose,
// and add compound partial unique index on (room, date, slot) where status === 'CONFIRMED'
const bookingSchema = new mongoose.Schema(
  {
    room: { type: mongoose.Schema.Types.ObjectId, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, required: true },
    date: { type: String, required: true },
    slot: { type: Number, required: true },
    purpose: { type: String, required: true },
    status: { type: String, default: 'CONFIRMED' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
EOF

cat &gt; middlewares/errorHandler.js &lt;&lt; 'EOF'
// TODO (Ch.2, Ch.3, Ch.4, Ch.5, Ch.8): map ValidationError/CastError/SyntaxError (400),
// duplicate key 11000 (409), MulterError (413/400), AppError (err.statusCode), and hide stack in production.
function errorHandler(err, req, res, next) {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
}

module.exports = { errorHandler };
EOF

cat &gt; views/rooms.ejs &lt;&lt; 'EOF'
&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8" /&gt;
  &lt;title&gt;LabFlow Rooms&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;LabFlow — Campus Lab Rooms&lt;/h1&gt;
  &lt;!-- TODO (Ch.4): fix Stored XSS below (replace raw output with escaped EJS tag) and show seats/status/image --&gt;
  &lt;ul&gt;
    &lt;% rooms.forEach(function (room) { %&gt;
      &lt;li&gt;&lt;strong&gt;&lt;%= room.code %&gt;&lt;/strong&gt; — &lt;%- room.name %&gt; (&lt;%= room.building %&gt;)&lt;/li&gt;
    &lt;% }) %&gt;
  &lt;/ul&gt;
&lt;/body&gt;
&lt;/html&gt;
EOF

cat &gt; app.js &lt;&lt; 'EOF'
const path = require('node:path');
const express = require('express');
const mongoose = require('mongoose');
const Room = require('./models/Room');
const { errorHandler } = require('./middlewares/errorHandler');

function createApp(config) {
  const app = express();

  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));

  // TODO (Ch.5, Ch.6, Ch.8): add trust proxy, helmet(), morgan(), CORS whitelist, static /uploads
  app.use(express.json());

  app.get('/api/health', (req, res) =&gt; {
    const db = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    res.json({ status: 'ok', service: 'labflow-capstone', db });
  });

  // Starter stub — TODO (Ch.4): split into routes/controllers/services, add search/filter/sort/pagination
  app.get('/api/rooms', async (req, res) =&gt; {
    const rooms = await Room.find().lean();
    res.json({ items: rooms });
  });

  // Starter bug — TODO (Ch.3 &amp; Ch.5): protect with requireAuth + requireRole('ADMIN'), validate body, runValidators + returnDocument:'after'
  app.put('/api/rooms/:id', async (req, res) =&gt; {
    const updated = await Room.findByIdAndUpdate(req.params.id, req.body);
    res.json(updated);
  });

  // Starter EJS page — TODO (Ch.4): filter by ?building= and fix XSS in views/rooms.ejs
  app.get('/rooms', async (req, res) =&gt; {
    const rooms = await Room.find().sort({ code: 1 }).lean();
    res.render('rooms', { rooms, selectedBuilding: '' });
  });

  // TODO (Ch.5): mount /api/auth (register, login with rate-limit, me)
  // TODO (Ch.3, Ch.4, Ch.5): complete /api/rooms (GET /:id, POST, PUT, DELETE, POST /:id/image with Multer)
  // TODO (Ch.3, Ch.4, Ch.5): mount /api/bookings (GET with populate, POST anti-overlap, PATCH /:id/cancel)
  // TODO (Ch.8): mount /api/reports/room-usage (Aggregation Pipeline)
  // TODO (Ch.2): add JSON 404 fallback before errorHandler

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
  await mongoose.connect(config.mongodbUri);

  // TODO (Ch.8): call syncIndexes() on User, Room, Booking after connecting

  const app = createApp(config);
  const server = app.listen(config.port, () =&gt; {
    console.log(&#96;LabFlow Capstone API listening on port &#36;{config.port}&#96;);
  });

  const shutdown = async () =&gt; {
    server.close(async () =&gt; {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

start().catch((err) =&gt; {
  console.error('Startup failed:', err.message);
  process.exit(1);
});
EOF

cat &gt; seed.js &lt;&lt; 'EOF'
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const { loadConfig } = require('./config/env');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

async function seed() {
  const config = loadConfig();
  await mongoose.connect(config.mongodbUri);

  await Promise.all([
    Booking.deleteMany({}),
    Room.deleteMany({}),
    User.deleteMany({}),
  ]);

  const [adminHash, studentHash] = await Promise.all([
    bcrypt.hash('Admin@12345', 10),
    bcrypt.hash('Student@12345', 10),
  ]);

  const [, student] = await User.create([
    { name: 'Lab Admin', email: 'admin@labflow.edu.vn', password: adminHash, role: 'ADMIN' },
    { name: 'Cuong Student', email: 'student@labflow.edu.vn', password: studentHash, role: 'STUDENT' },
  ]);

  const rooms = await Room.create([
    { code: 'AL-301', name: 'AI &amp; Data Lab', building: 'Alpha', seats: 40, status: 'ACTIVE', equipment: ['GPU PC', 'Projector'] },
    { code: 'AL-302', name: 'IoT Hardware Lab', building: 'Alpha', seats: 30, status: 'ACTIVE', equipment: ['Oscilloscope', 'ESP32 Kit'] },
    { code: 'BE-204', name: 'Software Engineering Studio', building: 'Beta', seats: 25, status: 'ACTIVE', equipment: ['Smart Board'] },
    { code: 'DE-102', name: 'Network Security Lab', building: 'Delta', seats: 20, status: 'MAINTENANCE', equipment: ['Cisco Switch'] },
  ]);

  await Booking.create([
    { room: rooms[0]._id, user: student._id, date: '2026-12-20', slot: 1, purpose: 'SDN302 PE rehearsal', status: 'CONFIRMED' },
    { room: rooms[2]._id, user: student._id, date: '2026-12-20', slot: 2, purpose: 'SWP391 sprint demo', status: 'CONFIRMED' },
  ]);

  console.log(&#96;Seeded users=&#36;{await User.countDocuments()} rooms=&#36;{await Room.countDocuments()} bookings=&#36;{await Booking.countDocuments()}&#96;);
  await mongoose.disconnect();
}

seed().catch((err) =&gt; {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
EOF

cat &gt; test/acceptance.test.mjs &lt;&lt; 'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:9999';
const ALLOWED_ORIGIN = process.env.CORS_TEST_ORIGIN || 'http://localhost:5173';
const RATE_LIMIT_MAX = Number(process.env.LOGIN_RATE_LIMIT_MAX || 10);

const TINY_PNG = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489' +
    '0000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
  'hex'
);

async function api(path, options = {}) {
  const { token, headers = {}, body, ...rest } = options;
  const reqHeaders = { ...headers };
  if (token) reqHeaders.Authorization = &#96;Bearer &#36;{token}&#96;;
  let payload = body;
  if (body &amp;&amp; typeof body === 'object' &amp;&amp; !(body instanceof FormData)) {
    reqHeaders['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const res = await fetch(&#96;&#36;{BASE}&#36;{path}&#96;, { ...rest, headers: reqHeaders, body: payload });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  return { status: res.status, headers: res.headers, text, json };
}

const tokenCache = new Map();
const suiteIp = &#96;198.18.&#36;{crypto.randomInt(1, 120)}.&#36;{crypto.randomInt(1, 250)}&#96;;

async function loginAs(email, password) {
  const key = &#96;&#36;{email}:&#36;{password}&#96;;
  if (tokenCache.has(key)) return tokenCache.get(key);
  const res = await api('/api/auth/login', {
    method: 'POST',
    headers: { 'X-Forwarded-For': suiteIp },
    body: { email, password },
  });
  assert.equal(res.status, 200, &#96;Expected login 200 for &#36;{email}, got &#36;{res.status}: &#36;{res.text}&#96;);
  assert.ok(res.json?.token, 'Login response must include token');
  tokenCache.set(key, res.json);
  return res.json;
}

const tag = String(Date.now()).slice(-6);

// =========================================================================
// SUITE 1: CORE PRACTICAL EXAM (PE — 85 min minimum &amp; core CRUD/Auth/EJS)
// =========================================================================

test('[PE-01] GET /api/health returns 200 with connected DB', async () =&gt; {
  const res = await api('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.json?.status, 'ok');
  assert.equal(res.json?.db, 'connected');
});

test('[PE-02] POST /api/auth/register forces STUDENT role, hides password, rejects duplicate 409', async () =&gt; {
  const email = &#96;new.student.&#36;{tag}@labflow.edu.vn&#96;;
  const r1 = await api('/api/auth/register', {
    method: 'POST',
    body: { name: 'New Student', email, password: 'Password@123' },
  });
  assert.equal(r1.status, 201, &#96;Expected 201, got &#36;{r1.status}: &#36;{r1.text}&#96;);
  assert.equal(r1.json?.role, 'STUDENT');
  assert.equal(r1.json?.password, undefined, 'Register response must not expose password');

  const rDup = await api('/api/auth/register', {
    method: 'POST',
    body: { name: 'Duplicate Student', email, password: 'Password@123' },
  });
  assert.equal(rDup.status, 409, &#96;Duplicate email must return 409, got &#36;{rDup.status}&#96;);
});

test('[PE-03] POST /api/auth/login returns JWT and uniform 401 for wrong password or unknown email', async () =&gt; {
  const ok = await loginAs('student@labflow.edu.vn', 'Student@12345');
  assert.equal(ok.token.split('.').length, 3);
  assert.equal(ok.user?.password, undefined);

  const me = await api('/api/auth/me', { token: ok.token });
  assert.equal(me.status, 200);
  assert.equal(me.json?.email, 'student@labflow.edu.vn');
  assert.equal(me.json?.password, undefined);

  const badPass = await api('/api/auth/login', {
    method: 'POST',
    headers: { 'X-Forwarded-For': suiteIp },
    body: { email: 'student@labflow.edu.vn', password: 'WrongPassword!' },
  });
  const badEmail = await api('/api/auth/login', {
    method: 'POST',
    headers: { 'X-Forwarded-For': suiteIp },
    body: { email: 'ghost@labflow.edu.vn', password: 'WrongPassword!' },
  });
  assert.equal(badPass.status, 401);
  assert.equal(badEmail.status, 401);
  assert.equal(badPass.json?.error, badEmail.json?.error, 'Error message must be uniform to prevent user enumeration');
});

test('[PE-04] Protected routes reject missing/tampered JWT (401) and STUDENT on ADMIN route (403)', async () =&gt; {
  const noAuth = await api('/api/bookings');
  assert.equal(noAuth.status, 401);

  const fakeJwt = await api('/api/bookings', { token: ['eyJhbGciOiJIUzI1NiJ9', 'eyJzdWIiOiIxMjMifQ', 'invalid'].join('.') });
  assert.equal(fakeJwt.status, 401);

  const student = await loginAs('student@labflow.edu.vn', 'Student@12345');
  const forbidden = await api('/api/rooms', {
    method: 'POST',
    token: student.token,
    body: { code: &#96;ST-&#36;{tag}&#96;, name: 'Blocked Room', building: 'Alpha', seats: 20 },
  });
  assert.equal(forbidden.status, 403);
});

test('[PE-05] ADMIN CRUD on /api/rooms with 201+Location, validation on PUT, and 204 DELETE', async () =&gt; {
  const admin = await loginAs('admin@labflow.edu.vn', 'Admin@12345');
  const code = &#96;CR-&#36;{tag}&#96;;

  const created = await api('/api/rooms', {
    method: 'POST',
    token: admin.token,
    body: { code, name: 'CRUD Temp Lab', building: 'Beta', seats: 32, equipment: ['Monitor'] },
  });
  assert.equal(created.status, 201, &#96;Expected 201, got &#36;{created.status}: &#36;{created.text}&#96;);
  assert.ok(created.headers.get('location')?.includes(created.json._id), '201 must include Location header');

  const id = created.json._id;
  const dup = await api('/api/rooms', {
    method: 'POST',
    token: admin.token,
    body: { code, name: 'Duplicate Lab', building: 'Beta', seats: 20 },
  });
  assert.equal(dup.status, 409);

  const badUpdate = await api(&#96;/api/rooms/&#36;{id}&#96;, {
    method: 'PUT',
    token: admin.token,
    body: { seats: -5 },
  });
  assert.equal(badUpdate.status, 400, 'PUT must run validators and reject negative seats');

  const updated = await api(&#96;/api/rooms/&#36;{id}&#96;, {
    method: 'PUT',
    token: admin.token,
    body: { seats: 48, name: 'CRUD Temp Lab Updated' },
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.json?.seats, 48, 'PUT must return updated document (after)');

  const got = await api(&#96;/api/rooms/&#36;{id}&#96;);
  assert.equal(got.status, 200);
  assert.equal(got.json?.name, 'CRUD Temp Lab Updated');

  const del = await api(&#96;/api/rooms/&#36;{id}&#96;, { method: 'DELETE', token: admin.token });
  assert.equal(del.status, 204);
  assert.equal(del.text, '');
});

test('[PE-06] Invalid ObjectId returns 400 (CastError) and missing room returns 404', async () =&gt; {
  const badId = await api('/api/rooms/not-a-valid-objectid');
  assert.equal(badId.status, 400);

  const missing = await api('/api/rooms/65f000000000000000000099');
  assert.equal(missing.status, 404);
});

test('[PE-07] POST /api/bookings creates 201, blocks MAINTENANCE room (409), blocks overlap (409)', async () =&gt; {
  const student = await loginAs('student@labflow.edu.vn', 'Student@12345');
  const roomsRes = await api('/api/rooms?limit=20');
  const activeRoom = roomsRes.json.items.find((r) =&gt; r.code === 'AL-302');
  const maintRoom = roomsRes.json.items.find((r) =&gt; r.code === 'DE-102');
  assert.ok(activeRoom &amp;&amp; maintRoom, 'Seed rooms AL-302 and DE-102 must exist');

  const date = &#96;2027-01-&#36;{String((Number(tag) % 20) + 10).padStart(2, '0')}&#96;;

  const maint = await api('/api/bookings', {
    method: 'POST',
    token: student.token,
    body: { roomId: maintRoom._id, date, slot: 3, purpose: 'Try maintenance room' },
  });
  assert.equal(maint.status, 409);

  const b1 = await api('/api/bookings', {
    method: 'POST',
    token: student.token,
    body: { roomId: activeRoom._id, date, slot: 3, purpose: 'LabFlow sensor check' },
  });
  assert.equal(b1.status, 201, &#96;Expected 201, got &#36;{b1.status}: &#36;{b1.text}&#96;);
  assert.equal(b1.json?.room?.code, 'AL-302');
  assert.equal(b1.json?.user?.email, 'student@labflow.edu.vn');
  assert.equal(b1.json?.user?.password, undefined);

  const overlap = await api('/api/bookings', {
    method: 'POST',
    token: student.token,
    body: { roomId: activeRoom._id, date, slot: 3, purpose: 'Duplicate slot attempt' },
  });
  assert.equal(overlap.status, 409);

  // Cleanup so repeated runs stay clean
  await api(&#96;/api/bookings/&#36;{b1.json._id}/cancel&#96;, { method: 'PATCH', token: student.token });
});

test('[PE-08] GET /api/bookings populates room and user without leaking password', async () =&gt; {
  const student = await loginAs('student@labflow.edu.vn', 'Student@12345');
  const res = await api('/api/bookings', { token: student.token });
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.json?.items) &amp;&amp; res.json.items.length &gt;= 2);
  const first = res.json.items[0];
  assert.ok(first.room?.code, 'room must be populated with code');
  assert.ok(first.user?.email, 'user must be populated with email');
  assert.equal(first.user?.password, undefined, 'populated user must never leak password');
});

test('[PE-09] GET /rooms renders EJS HTML safely and escapes Stored XSS payload', async () =&gt; {
  const admin = await loginAs('admin@labflow.edu.vn', 'Admin@12345');
  const xssPayload = '&lt;script&gt;alert("xss")&lt;/script&gt;';
  const created = await api('/api/rooms', {
    method: 'POST',
    token: admin.token,
    body: { code: &#96;XS-&#36;{tag}&#96;, name: &#96;Lab &#36;{xssPayload}&#96;, building: 'Alpha', seats: 15 },
  });
  assert.equal(created.status, 201);

  try {
    const html = await api('/rooms');
    assert.equal(html.status, 200);
    assert.ok(html.headers.get('content-type')?.includes('text/html'));
    assert.ok(!html.text.includes(xssPayload), 'Raw &lt;script&gt; tag must be escaped in EJS');
    assert.ok(html.text.includes('&amp;lt;script&amp;gt;'), 'Escaped &amp;lt;script&amp;gt; must appear in HTML');
  } finally {
    await api(&#96;/api/rooms/&#36;{created.json._id}&#96;, { method: 'DELETE', token: admin.token });
  }
});

test('[PE-10] Unknown API route returns JSON 404 and malformed JSON body returns 400', async () =&gt; {
  const notFound = await api('/api/does-not-exist');
  assert.equal(notFound.status, 404);
  assert.ok(notFound.headers.get('content-type')?.includes('application/json'));

  const badJson = await fetch(&#96;&#36;{BASE}/api/auth/login&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"email": "broken"',
  });
  assert.equal(badJson.status, 400);
});

// =========================================================================
// SUITE 2: CAPSTONE PROJECT &amp; PRODUCTION HARDENING (1-2 weeks full scope)
// =========================================================================

test('[PRO-11] GET /api/rooms supports search (?q=), filter, sort &amp; pagination', async () =&gt; {
  const res = await api('/api/rooms?building=Alpha&amp;status=ACTIVE&amp;minSeats=30&amp;sort=-seats&amp;page=1&amp;limit=1');
  assert.equal(res.status, 200);
  assert.equal(res.json?.page, 1);
  assert.equal(res.json?.limit, 1);
  assert.equal(res.json?.total, 2);
  assert.equal(res.json?.totalPages, 2);
  assert.equal(res.json?.items?.[0]?.code, 'AL-301');

  const regexSafe = await api('/api/rooms?q=%5B');
  assert.equal(regexSafe.status, 200, 'Special regex char in ?q= must not cause 500');
});

test('[PRO-12] PATCH /api/bookings/:id/cancel enforces ownership (403) and frees slot for re-booking', async () =&gt; {
  const student1 = await loginAs('student@labflow.edu.vn', 'Student@12345');
  const email2 = &#96;peer.&#36;{tag}@labflow.edu.vn&#96;;
  await api('/api/auth/register', {
    method: 'POST',
    body: { name: 'Peer Student', email: email2, password: 'Password@123' },
  });
  const student2 = await loginAs(email2, 'Password@123');

  const roomsRes = await api('/api/rooms?limit=20');
  const room = roomsRes.json.items.find((r) =&gt; r.code === 'AL-302');
  const date = &#96;2027-02-&#36;{String((Number(tag) % 20) + 10).padStart(2, '0')}&#96;;

  const b1 = await api('/api/bookings', {
    method: 'POST',
    token: student1.token,
    body: { roomId: room._id, date, slot: 4, purpose: 'First booking' },
  });
  assert.equal(b1.status, 201);

  const steal = await api(&#96;/api/bookings/&#36;{b1.json._id}/cancel&#96;, {
    method: 'PATCH',
    token: student2.token,
  });
  assert.equal(steal.status, 403, 'Another student must not cancel someone else booking');

  const cancel = await api(&#96;/api/bookings/&#36;{b1.json._id}/cancel&#96;, {
    method: 'PATCH',
    token: student1.token,
  });
  assert.equal(cancel.status, 200);
  assert.equal(cancel.json?.status, 'CANCELLED');

  // Re-booking the cancelled slot must succeed
  const b2 = await api('/api/bookings', {
    method: 'POST',
    token: student2.token,
    body: { roomId: room._id, date, slot: 4, purpose: 'Re-booked after cancel' },
  });
  assert.equal(b2.status, 201, 'Cancelled slot must be available again');

  await api(&#96;/api/bookings/&#36;{b2.json._id}/cancel&#96;, { method: 'PATCH', token: student2.token });
});

test('[PRO-13] Concurrent double-booking yields exactly one 201 and one 409 (partial unique index)', async () =&gt; {
  const student = await loginAs('student@labflow.edu.vn', 'Student@12345');
  const roomsRes = await api('/api/rooms?limit=20');
  const room = roomsRes.json.items.find((r) =&gt; r.code === 'BE-204');
  const date = &#96;2027-03-&#36;{String((Number(tag) % 20) + 10).padStart(2, '0')}&#96;;

  const [r1, r2] = await Promise.all([
    api('/api/bookings', {
      method: 'POST',
      token: student.token,
      body: { roomId: room._id, date, slot: 5, purpose: 'Race request A' },
    }),
    api('/api/bookings', {
      method: 'POST',
      token: student.token,
      body: { roomId: room._id, date, slot: 5, purpose: 'Race request B' },
    }),
  ]);
  const statuses = [r1.status, r2.status].sort((a, b) =&gt; a - b);
  assert.deepEqual(statuses, [201, 409], &#96;Expected [201, 409], got [&#36;{statuses.join(', ')}]&#96;);

  const winner = r1.status === 201 ? r1 : r2;
  await api(&#96;/api/bookings/&#36;{winner.json._id}/cancel&#96;, { method: 'PATCH', token: student.token });
});

test('[PRO-14] POST /api/rooms/:id/image accepts PNG via Multer, rejects .txt (400) and &gt;512KB (413)', async () =&gt; {
  const admin = await loginAs('admin@labflow.edu.vn', 'Admin@12345');
  const created = await api('/api/rooms', {
    method: 'POST',
    token: admin.token,
    body: { code: &#96;UP-&#36;{tag}&#96;, name: 'Upload Test Lab', building: 'Alpha', seats: 24 },
  });
  assert.equal(created.status, 201);
  const id = created.json._id;

  try {
    const okForm = new FormData();
    okForm.append('image', new Blob([TINY_PNG], { type: 'image/png' }), 'room.png');
    const up = await api(&#96;/api/rooms/&#36;{id}/image&#96;, { method: 'POST', token: admin.token, body: okForm });
    assert.equal(up.status, 200, &#96;Expected 200, got &#36;{up.status}: &#36;{up.text}&#96;);
    assert.ok(up.json?.imageUrl?.startsWith('/uploads/'));

    const staticImg = await fetch(&#96;&#36;{BASE}&#36;{up.json.imageUrl}&#96;);
    assert.equal(staticImg.status, 200);
    assert.ok(staticImg.headers.get('content-type')?.includes('image/png'));

    const badForm = new FormData();
    badForm.append('image', new Blob(['not an image'], { type: 'text/plain' }), 'shell.txt');
    const bad = await api(&#96;/api/rooms/&#36;{id}/image&#96;, { method: 'POST', token: admin.token, body: badForm });
    assert.equal(bad.status, 400);

    const bigForm = new FormData();
    bigForm.append('image', new Blob([Buffer.alloc(600 * 1024, 1)], { type: 'image/png' }), 'huge.png');
    const big = await api(&#96;/api/rooms/&#36;{id}/image&#96;, { method: 'POST', token: admin.token, body: bigForm });
    assert.equal(big.status, 413);
  } finally {
    await api(&#96;/api/rooms/&#36;{id}&#96;, { method: 'DELETE', token: admin.token });
  }
});

test('[PRO-15] CORS allows React origin (OPTIONS 204), blocks evil origin without 500, Helmet hides X-Powered-By', async () =&gt; {
  const preflight = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
    method: 'OPTIONS',
    headers: {
      Origin: ALLOWED_ORIGIN,
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'Authorization,Content-Type',
    },
  });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), ALLOWED_ORIGIN);
  assert.equal(preflight.headers.get('x-powered-by'), null, 'Helmet must remove X-Powered-By');
  assert.equal(preflight.headers.get('x-content-type-options'), 'nosniff');

  const evil = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
    headers: { Origin: 'http://evil.example' },
  });
  assert.equal(evil.status, 200);
  assert.equal(evil.headers.get('access-control-allow-origin'), null, 'Unknown origin must not receive ACAO');
});

test('[PRO-16] Zod strict blocks mass assignment (400), Aggregation report works, login rate-limit returns 429', async () =&gt; {
  const mass = await api('/api/auth/register', {
    method: 'POST',
    body: { name: 'Hacker', email: &#96;hack.&#36;{tag}@labflow.edu.vn&#96;, password: 'Password@123', role: 'ADMIN' },
  });
  assert.equal(mass.status, 400, 'Zod strict schema must reject forged role field with 400');

  const admin = await loginAs('admin@labflow.edu.vn', 'Admin@12345');
  const report = await api('/api/reports/room-usage', { token: admin.token });
  assert.equal(report.status, 200);
  assert.ok(Array.isArray(report.json?.items) &amp;&amp; report.json.items.length &gt;= 2);
  assert.ok(report.json.items[0].roomCode &amp;&amp; report.json.items[0].confirmedBookings &gt;= 1);

  const testIp = &#96;198.18.&#36;{crypto.randomInt(121, 250)}.&#36;{crypto.randomInt(1, 250)}&#96;;
  const statuses = [];
  for (let i = 0; i &lt; RATE_LIMIT_MAX + 1; i++) {
    const r = await api('/api/auth/login', {
      method: 'POST',
      headers: { 'X-Forwarded-For': testIp },
      body: { email: 'student@labflow.edu.vn', password: 'WrongPassword!' },
    });
    statuses.push(r.status);
  }
  assert.equal(statuses[statuses.length - 1], 429, &#96;Attempt #&#36;{RATE_LIMIT_MAX + 1} must be rate-limited (429), got &#36;{statuses}&#96;);
});
EOF</code></pre>
<p>Next, install dependencies, create your local <code>.env</code> from <code>.env.example</code>, seed the database, and boot the starter server:</p>
<pre><code class="language-bash">npm install
cp .env.example .env
# Edit .env and set a random JWT_SECRET (&gt;= 16 chars) and your MONGODB_URI
npm run seed
npm start</code></pre>
<p>Keep the server running in Terminal 1. In Terminal 2, you can optionally reproduce the deliberate starter bug on <code>PUT /api/rooms/:id</code> (which accepts <code>seats: -5</code> with no token and returns the stale document) using <code>curl</code> and <code>mongosh</code>, reset the seed data, and run <code>npm test</code>:</p>
<pre><code class="language-bash"># Terminal 2 — verify /api/health
curl -s http://localhost:9999/api/health

# Optional: reproduce the starter PUT bug yourself (or skip straight to npm test)
# 1. Inspect GET /api/rooms and copy the _id of room AL-301
curl -s http://localhost:9999/api/rooms
# 2. Send PUT with {"seats":-5} and NO Authorization header (returns old seats=40!)
curl -s -X PUT http://localhost:9999/api/rooms/&lt;AL-301-_id&gt; -H "Content-Type: application/json" -d '{"seats":-5}'
# 3. Read AL-301 directly in MongoDB to confirm -5 was written without validation
mongosh labflow_capstone --quiet --eval 'db.rooms.findOne({ code: "AL-301" }, { _id: 0, code: 1, seats: 1 })'
# 4. Reset sample data after reproducing the bug, then run the acceptance suite
npm run seed
npm test</code></pre>
<p>Expected baseline output on the starter kit (<em>note:</em> the compact line <code>status=200 returnedSeats=40 savedSeatsInDb=-5</code> below is logged by our verification script running the exact <code>PUT</code> + read-back steps above — included for reference, you do not need to reproduce that exact formatted line):</p>
<div class="out">$ npm run seed
Seeded users=2 rooms=4 bookings=2

$ curl -s http://localhost:9999/api/health
{"status":"ok","service":"labflow-capstone","db":"connected"}

# Starter bug check: PUT /api/rooms/&lt;id&gt; with {"seats":-5} and NO token
status=200 returnedSeats=40 savedSeatsInDb=-5

$ npm test (on starter kit)
✔ [PE-01] GET /api/health returns 200 with connected DB
✖ [PE-02] POST /api/auth/register forces STUDENT role, hides password, rejects duplicate 409
✖ [PE-03] POST /api/auth/login returns JWT and uniform 401 for wrong password or unknown email
✖ [PE-04] Protected routes reject missing/tampered JWT (401) and STUDENT on ADMIN route (403)
✖ [PE-05] ADMIN CRUD on /api/rooms with 201+Location, validation on PUT, and 204 DELETE
✖ [PE-06] Invalid ObjectId returns 400 (CastError) and missing room returns 404
✖ [PE-07] POST /api/bookings creates 201, blocks MAINTENANCE room (409), blocks overlap (409)
✖ [PE-08] GET /api/bookings populates room and user without leaking password
✖ [PE-09] GET /rooms renders EJS HTML safely and escapes Stored XSS payload
✖ [PE-10] Unknown API route returns JSON 404 and malformed JSON body returns 400
✖ [PRO-11] GET /api/rooms supports search (?q=), filter, sort &amp; pagination
✖ [PRO-12] PATCH /api/bookings/:id/cancel enforces ownership (403) and frees slot for re-booking
✖ [PRO-13] Concurrent double-booking yields exactly one 201 and one 409 (partial unique index)
✖ [PRO-14] POST /api/rooms/:id/image accepts PNG via Multer, rejects .txt (400) and &gt;512KB (413)
✖ [PRO-15] CORS allows React origin (OPTIONS 204), blocks evil origin without 500, Helmet hides X-Powered-By
✖ [PRO-16] Zod strict blocks mass assignment (400), Aggregation report works, login rate-limit returns 429
ℹ tests 16
ℹ suites 0
ℹ pass 1
ℹ fail 15
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
✖ failing tests:
✖ [PE-02] POST /api/auth/register forces STUDENT role, hides password, rejects duplicate 409
✖ [PE-03] POST /api/auth/login returns JWT and uniform 401 for wrong password or unknown email
✖ [PE-04] Protected routes reject missing/tampered JWT (401) and STUDENT on ADMIN route (403)
✖ [PE-05] ADMIN CRUD on /api/rooms with 201+Location, validation on PUT, and 204 DELETE
✖ [PE-06] Invalid ObjectId returns 400 (CastError) and missing room returns 404
✖ [PE-07] POST /api/bookings creates 201, blocks MAINTENANCE room (409), blocks overlap (409)
✖ [PE-08] GET /api/bookings populates room and user without leaking password
✖ [PE-09] GET /rooms renders EJS HTML safely and escapes Stored XSS payload
✖ [PE-10] Unknown API route returns JSON 404 and malformed JSON body returns 400
✖ [PRO-11] GET /api/rooms supports search (?q=), filter, sort &amp; pagination
✖ [PRO-12] PATCH /api/bookings/:id/cancel enforces ownership (403) and frees slot for re-booking
✖ [PRO-13] Concurrent double-booking yields exactly one 201 and one 409 (partial unique index)
✖ [PRO-14] POST /api/rooms/:id/image accepts PNG via Multer, rejects .txt (400) and &gt;512KB (413)
✖ [PRO-15] CORS allows React origin (OPTIONS 204), blocks evil origin without 500, Helmet hides X-Powered-By
✖ [PRO-16] Zod strict blocks mass assignment (400), Aggregation report works, login rate-limit returns 429</div>
<p>Notice the starting scoreboard: <strong>1 pass / 15 fail</strong> (<code>[PE-01]</code> passes, and the starter bug proves that unguarded <code>findByIdAndUpdate</code> lets <code>seats: -5</code> into MongoDB while returning the old value <code>40</code>). Your mission is to turn all 16 tests green — milestone by milestone.</p>

<h3>🗺 Milestones</h3>
<p>Work in strict vertical slices. Verify Milestone 1 with <code>loadConfig({})</code>, <code>npm run seed</code>, and <code>mongosh</code> (<code>npm test</code> stays at 1 pass <code>[PE-01]</code>). After each of Milestones 2–6, restart your server and re-run <code>npm test</code> to watch the passing count climb (<code>1 &rarr; 2 &rarr; 4 &rarr; 8 &rarr; 13 &rarr; 16</code>); note that cross-route tests like <code>[PE-04]</code> turn fully green once all their target routes are mounted in Milestone 5. Format A (85-minute PE) covers Milestones 1–5 core (<code>[PE-01]..[PE-10]</code>); Format B adds Milestone 6 and all <code>[PRO-*]</code> slices.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Fail-fast config, Mongoose schemas &amp; indexes (Ch.1, Ch.3, Ch.6, Ch.8)</div><div class="lz-nsub">Harden <code>config/env.js</code> to fail when <code>MONGODB_URI</code> or <code>JWT_SECRET</code> (&lt; 16 chars) is missing. Complete <code>User</code> (<code>unique</code> email + <code>select: false</code> password), <code>Room</code> (<code>seats</code> 1..200, <code>unique</code> code), and <code>Booking</code> (<code>ref: &#39;Room&#39;</code>/<code>&#39;User&#39;</code> + partial unique index on <code>CONFIRMED</code>).<br /><strong>Key signatures:</strong> <code>loadConfig(env = process.env) &rarr; { port, mongodbUri, jwtSecret, corsOrigins, loginRateLimitMax, nodeEnv }</code>; call <code>await Promise.all([User.syncIndexes(), Room.syncIndexes(), Booking.syncIndexes()])</code> in <code>server.js</code> before <code>app.listen()</code>. Verify with <code>loadConfig({})</code>, <code>npm run seed</code>, and <code>mongosh</code> (<code>npm test</code> stays at 1 pass: <strong>[PE-01]</strong>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Centralized error handler, 404 JSON &amp; Zod strict middleware (Ch.2, Ch.4, Ch.8)</div><div class="lz-nsub">Create <code>utils/AppError.js</code>, <code>utils/wrapAsync.js</code>, <code>schemas/validation.js</code> (<code>.strict()</code>), <code>middlewares/validate.js</code>, and upgrade <code>middlewares/errorHandler.js</code> to map <code>CastError</code>/<code>ValidationError</code>/malformed JSON (400), <code>11000</code> (409), <code>MulterError</code> (413/400), and JSON 404 via <code>app.use</code>.<br /><strong>Key signatures:</strong> <code>class AppError extends Error { constructor(statusCode, message, details) }</code>; <code>wrapAsync(fn) &rarr; (req, res, next) =&gt; Promise.resolve(fn(req, res, next)).catch(next)</code>; <code>validateBody(schema) &rarr; (req, res, next)</code> (runs <code>schema.safeParse(req.body)</code>, returns <code>400</code> on failure, sets <code>req.body = result.data</code> on success); <code>errorHandler(err, req, res, next)</code> (must keep 4 params). Turns <strong>[PE-10]</strong> green (<code>2 pass</code>; <code>[PE-06]</code> calls <code>GET /api/rooms/:id</code> and turns green in Milestone 4).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Authentication (bcrypt + JWT) &amp; RBAC (Ch.5)</div><div class="lz-nsub">Build <code>services/auth.service.js</code>, <code>controllers/auth.controller.js</code>, <code>routes/auth.routes.js</code>, and <code>middlewares/auth.js</code> (<code>requireAuth</code> 401, <code>requireRole</code> 403). Always force <code>role: &#39;STUDENT&#39;</code> on register, return uniform <code>401 Invalid credentials</code> on login failure, and never expose <code>password</code>.<br /><strong>Key signatures:</strong> <code>createAuthMiddleware(jwtSecret) &rarr; { requireAuth(req, res, next), requireRole(...allowedRoles) &rarr; (req, res, next) }</code> (sets <code>req.user = { id, role, email }</code>); <code>authService.register({ name, email, password })</code>, <code>login({ email, password }, jwtSecret) &rarr; { token, user }</code>, <code>getProfile(userId)</code>. Turns <strong>[PE-02], [PE-03]</strong> green (<code>4 pass</code>; <code>[PE-04]</code> tests <code>POST /api/rooms</code> and <code>GET /api/bookings</code> so it turns fully green after Milestone 5).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Rooms MVC CRUD, search/pagination &amp; safe EJS view (Ch.2, Ch.3, Ch.4)</div><div class="lz-nsub">Build <code>services/room.service.js</code>, <code>controllers/room.controller.js</code>, and <code>routes/room.routes.js</code>. Protect <code>POST</code>/<code>PUT</code>/<code>DELETE</code> with <code>ADMIN</code>; return <code>201</code> + <code>Location</code>, use <code>{ runValidators: true, returnDocument: &#39;after&#39; }</code>, return <code>204</code> on delete, escape regex in <code>?q=</code>, and replace <code>&lt;%- room.name %&gt;</code> with <code>&lt;%= room.name %&gt;</code> in <code>views/rooms.ejs</code>.<br /><strong>Key signatures:</strong> <code>roomService.listRooms(query)</code>, <code>getRoomById(id)</code>, <code>createRoom(data)</code>, <code>updateRoom(id, data)</code>, <code>deleteRoom(id, uploadsDir)</code>; write-route middleware order: <code>requireAuth &rarr; requireRole(&#39;ADMIN&#39;) &rarr; validateBody(schema) &rarr; wrapAsync(handler)</code>. Turns <strong>[PE-05], [PE-06], [PE-09], [PRO-11]</strong> green (<code>8 pass</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Bookings MVC, populate, ownership cancel &amp; concurrency safety (Ch.3, Ch.4, Ch.5, Ch.8)</div><div class="lz-nsub">Build <code>services/booking.service.js</code>, <code>controllers/booking.controller.js</code>, and <code>routes/booking.routes.js</code>. Reject <code>MAINTENANCE</code> rooms (409), prevent overlap + concurrent race via the partial unique index (<code>11000 &rarr; 409</code>), populate <code>room</code> and <code>user</code> without <code>password</code>, and enforce owner-or-ADMIN check on <code>PATCH /:id/cancel</code>.<br /><strong>Key signatures:</strong> <code>bookingService.listBookings(user, query)</code>, <code>createBooking(userId, { roomId, date, slot, purpose })</code>, <code>cancelBooking(bookingId, user)</code> (allows only <code>String(booking.user) === user.id || user.role === &#39;ADMIN&#39;</code>). Turns <strong>[PE-04], [PE-07], [PE-08], [PRO-12], [PRO-13]</strong> green (<code>13 pass</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Multer upload, CORS + Helmet + Rate Limit, Aggregation &amp; Deploy (Ch.5, Ch.6, Ch.8)</div><div class="lz-nsub">Add <code>middlewares/upload.js</code> (PNG/JPEG/WebP &le; 512 KB, UUID filename, static <code>/uploads</code>), wire <code>trust proxy</code>, <code>helmet()</code>, <code>morgan()</code>, allowlist <code>cors()</code>, <code>express-rate-limit</code> on <code>/api/auth/login</code>, and <code>GET /api/reports/room-usage</code> using MongoDB Aggregation Pipeline.<br /><strong>Key signatures:</strong> <code>createRoomImageUpload(uploadsDir) &rarr; multer(...)</code> mounted strictly in order <code>requireAuth &rarr; requireRole(&#39;ADMIN&#39;) &rarr; upload.single(&#39;image&#39;) &rarr; wrapAsync(uploadImage)</code> (auth runs before Multer); <code>bookingService.getRoomUsageReport() &rarr; Booking.aggregate([...])</code>. Turns <strong>[PRO-14], [PRO-15], [PRO-16]</strong> green (<code>16/16 pass</code>).</div></div></div>
</div>

<h4>React Front-End Integration &amp; Deployment Guide (Format B — Chapter 6)</h4>
<p>In Format B, connect a Vite React app running on <code>http://localhost:5173</code> (already whitelisted in <code>CORS_ORIGINS</code>) using native <code>fetch</code> — never put <code>JWT_SECRET</code> or database URLs in <code>VITE_*</code> variables because Vite bundles them into public browser code. <em>(The snippet below is illustrative and not executed on the authoring machine because there is no browser runtime.)</em></p>
<pre><code class="language-javascript">// React client snippet (illustrative — requires browser/Vite, not executed on authoring server)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:9999';

export async function fetchRooms(building = '') {
  const qs = building ? &#96;?building=&#36;{encodeURIComponent(building)}&amp;status=ACTIVE&#96; : '?status=ACTIVE';
  const res = await fetch(&#96;&#36;{API_URL}/api/rooms&#36;{qs}&#96;);
  if (!res.ok) throw new Error(&#96;HTTP &#36;{res.status}&#96;);
  return res.json();
}

export async function createBooking(token, payload) {
  const res = await fetch(&#96;&#36;{API_URL}/api/bookings&#96;, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: &#96;Bearer &#36;{token}&#96;,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || &#96;HTTP &#36;{res.status}&#96;);
  return data;
}</code></pre>
<p>When deploying Format B to Render or Railway with MongoDB Atlas, keep the exact same code and only change environment variables on the host dashboard, then run a post-deploy smoke test <em>(illustrative deployment commands — no external network in authoring sandbox)</em>:</p>
<pre><code class="language-bash"># 1. Verify .env and node_modules are ignored before pushing
git status --ignored

# 2. Push clean repo to GitHub (Render / Railway builds from main)
# Build command: npm ci
# Start command: npm start
# Environment variables on host dashboard:
#   MONGODB_URI=mongodb+srv://&lt;user&gt;:&lt;pass&gt;@cluster.mongodb.net/labflow_capstone
#   JWT_SECRET=&lt;at-least-32-random-chars&gt;
#   CORS_ORIGINS=https://your-react-app.vercel.app
#   LOGIN_RATE_LIMIT_MAX=10
#   NODE_ENV=production

# 3. Post-deploy smoke test (catch stale builds or missing env immediately)
curl -sf https://your-labflow-api.onrender.com/api/health
curl -sf https://your-labflow-api.onrender.com/api/rooms?limit=2</code></pre>
<p><strong>Format B Postman collection requirements (<code>labflow-capstone.postman_collection.json</code> + environment):</strong> export a Postman collection organized into 6 folders (<code>Health</code>, <code>Auth</code>, <code>Rooms</code>, <code>Bookings</code>, <code>Reports</code>, <code>SSR</code>) using environment variables <code>{{baseUrl}}</code>, <code>{{adminToken}}</code>, <code>{{studentToken}}</code>, <code>{{roomId}}</code>, and <code>{{bookingId}}</code>. Include Postman <code>pm.test(...)</code> assertions mirroring all 16 cases of <code>[PE-01]..[PRO-16]</code> (status codes <code>200/201/204/400/401/403/404/409/413/429</code>, <code>Location</code> header on <code>POST /api/rooms</code>, absence of <code>password</code> in auth &amp; populated bookings, escaped <code>&amp;lt;script&amp;gt;</code> on <code>GET /rooms</code>, Multer PNG upload/rejects, CORS preflight headers, and Aggregation report) so Postman Collection Runner finishes green with zero failed assertions against both local <code>http://localhost:9999</code> and your live deployed URL.</p>

<h3>🧪 Acceptance tests</h3>
<p>The acceptance test suite lives in <code>test/acceptance.test.mjs</code> and runs with Node&#39;s built-in <code>node:test</code> runner and <code>fetch</code> against your real server and MongoDB 7 database — no extra test framework required.</p>
<pre><code class="language-bash"># Terminal 1 — start your LabFlow server (port 9999 from .env)
npm run seed
npm start

# Terminal 2 — run all 16 acceptance tests (PE + Project)
npm test

# Optional — run ONLY the 10 PE Gate tests (85-minute exam mode)
node --test --test-reporter=spec --test-name-pattern="^&#92;[PE-" test/acceptance.test.mjs</code></pre>
<p>First, verify your environment fail-fast check, database seed, bcrypt password hashes, partial unique index, and email <code>IXSCAN</code> in <code>mongosh</code> (authoring machine output on macOS arm64, Node v26.8.1, MongoDB 7.0.48 — your timing and generated IDs will differ):</p>
<div class="out">$ node -e "require('./config/env').loadConfig({})"
exit=1 Error: Missing required environment variables: MONGODB_URI, JWT_SECRET

$ npm run seed
Seeded users=2 rooms=4 bookings=2

# mongosh verification (MongoDB 7.0.48)
labflow_capstone&gt; db.users.find({}, { _id: 0, email: 1, role: 1, hashPrefix: { $substrBytes: ["$password", 0, 7] }, hashLen: { $strLenBytes: "$password" } }).sort({ role: 1 }).toArray()
[
  {
    email: 'admin@labflow.edu.vn',
    role: 'ADMIN',
    hashPrefix: '$2b$10$',
    hashLen: 60
  },
  {
    email: 'student@labflow.edu.vn',
    role: 'STUDENT',
    hashPrefix: '$2b$10$',
    hashLen: 60
  }
]
labflow_capstone&gt; db.bookings.getIndexes().filter(i =&gt; i.unique).map(i =&gt; ({ name: i.name, key: i.key, partialFilterExpression: i.partialFilterExpression }))
[
  {
    name: 'room_1_date_1_slot_1',
    key: { room: 1, date: 1, slot: 1 },
    partialFilterExpression: { status: 'CONFIRMED' }
  }
]
labflow_capstone&gt; db.users.find({ email: "student@labflow.edu.vn" }).explain("executionStats").executionStats.executionStages.inputStage.stage
IXSCAN</div>
<p>Next, inspect key API responses (masked deterministic output from the reference solution — your <code>_id</code>, JWT token, and timestamps will differ):</p>
<div class="out">$ curl -s http://localhost:9999/api/health
{"status":"ok","service":"labflow-capstone","db":"connected"}

$ POST /api/auth/login (admin@labflow.edu.vn)
HTTP 200 {"token":"eyJ...(jwt-redacted)","user":{"id":"&lt;id&gt;","name":"Lab Admin","email":"admin@labflow.edu.vn","role":"ADMIN"}}

$ GET /api/rooms?building=Alpha&amp;status=ACTIVE&amp;sort=-seats&amp;page=1&amp;limit=1
HTTP 200 {"items":[{"_id":"&lt;id&gt;","code":"AL-301","name":"AI &amp; Data Lab","building":"Alpha","seats":40,"status":"ACTIVE","equipment":["GPU PC","Projector"],"imageUrl":null,"createdAt":"&lt;iso-time&gt;","updatedAt":"&lt;iso-time&gt;"}],"page":1,"limit":1,"total":2,"totalPages":2}

$ GET /api/bookings (student, populated room &amp; user, password hidden)
HTTP 200 {"items":[{"_id":"&lt;id&gt;","room":{"_id":"&lt;id&gt;","code":"AL-301","name":"AI &amp; Data Lab","building":"Alpha","seats":40,"status":"ACTIVE"},"user":{"_id":"&lt;id&gt;","name":"Cuong Student","email":"student@labflow.edu.vn","role":"STUDENT"},"date":"2026-12-20","slot":1,"purpose":"SDN302 PE rehearsal","status":"CONFIRMED","createdAt":"&lt;iso-time&gt;","updatedAt":"&lt;iso-time&gt;"},{"_id":"&lt;id&gt;","room":{"_id":"&lt;id&gt;","code":"BE-204","name":"Software Engineering Studio","building":"Beta","seats":25,"status":"ACTIVE"},"user":{"_id":"&lt;id&gt;","name":"Cuong Student","email":"student@labflow.edu.vn","role":"STUDENT"},"date":"2026-12-20","slot":2,"purpose":"SWP391 sprint demo","status":"CONFIRMED","createdAt":"&lt;iso-time&gt;","updatedAt":"&lt;iso-time&gt;"}],"total":2}

$ GET /api/reports/room-usage (ADMIN, MongoDB Aggregation Pipeline)
HTTP 200 {"items":[{"confirmedBookings":1,"roomCode":"AL-301","roomName":"AI &amp; Data Lab","building":"Alpha","activeDays":1},{"confirmedBookings":1,"roomCode":"BE-204","roomName":"Software Engineering Studio","building":"Beta","activeDays":1}]}

$ OPTIONS /api/rooms (Origin: http://localhost:5173)
HTTP 204 ACAO=http://localhost:5173 X-Powered-By=null X-Content-Type-Options=nosniff</div>
<p>Finally, run <code>npm test</code> <strong>twice in a row</strong> without re-seeding to prove idempotency, and verify the <strong>PE-only filter</strong> (<code>--test-name-pattern=&quot;^&#92;[PE-&quot;</code>) against the reference solution:</p>
<div class="out">=== Run 1: npm test ===
✔ [PE-01] GET /api/health returns 200 with connected DB
✔ [PE-02] POST /api/auth/register forces STUDENT role, hides password, rejects duplicate 409
✔ [PE-03] POST /api/auth/login returns JWT and uniform 401 for wrong password or unknown email
✔ [PE-04] Protected routes reject missing/tampered JWT (401) and STUDENT on ADMIN route (403)
✔ [PE-05] ADMIN CRUD on /api/rooms with 201+Location, validation on PUT, and 204 DELETE
✔ [PE-06] Invalid ObjectId returns 400 (CastError) and missing room returns 404
✔ [PE-07] POST /api/bookings creates 201, blocks MAINTENANCE room (409), blocks overlap (409)
✔ [PE-08] GET /api/bookings populates room and user without leaking password
✔ [PE-09] GET /rooms renders EJS HTML safely and escapes Stored XSS payload
✔ [PE-10] Unknown API route returns JSON 404 and malformed JSON body returns 400
✔ [PRO-11] GET /api/rooms supports search (?q=), filter, sort &amp; pagination
✔ [PRO-12] PATCH /api/bookings/:id/cancel enforces ownership (403) and frees slot for re-booking
✔ [PRO-13] Concurrent double-booking yields exactly one 201 and one 409 (partial unique index)
✔ [PRO-14] POST /api/rooms/:id/image accepts PNG via Multer, rejects .txt (400) and &gt;512KB (413)
✔ [PRO-15] CORS allows React origin (OPTIONS 204), blocks evil origin without 500, Helmet hides X-Powered-By
✔ [PRO-16] Zod strict blocks mass assignment (400), Aggregation report works, login rate-limit returns 429
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0

=== Run 2 (idempotency check): npm test ===
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0

=== Run 3 (PE-only filter): node --test --test-reporter=spec --test-name-pattern="^&#92;[PE-" test/acceptance.test.mjs ===
✔ [PE-01] GET /api/health returns 200 with connected DB
✔ [PE-02] POST /api/auth/register forces STUDENT role, hides password, rejects duplicate 409
✔ [PE-03] POST /api/auth/login returns JWT and uniform 401 for wrong password or unknown email
✔ [PE-04] Protected routes reject missing/tampered JWT (401) and STUDENT on ADMIN route (403)
✔ [PE-05] ADMIN CRUD on /api/rooms with 201+Location, validation on PUT, and 204 DELETE
✔ [PE-06] Invalid ObjectId returns 400 (CastError) and missing room returns 404
✔ [PE-07] POST /api/bookings creates 201, blocks MAINTENANCE room (409), blocks overlap (409)
✔ [PE-08] GET /api/bookings populates room and user without leaking password
✔ [PE-09] GET /rooms renders EJS HTML safely and escapes Stored XSS payload
✔ [PE-10] Unknown API route returns JSON 404 and malformed JSON body returns 400
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0</div>
<div class="callout ok">
  <p><strong>Done when:</strong> In <strong>PE Mode (Format A)</strong>, the PE-only filter command outputs <code>tests 10 / pass 10 / fail 0 / skipped 0</code> (all <code>[PE-01]..[PE-10]</code> green). In <strong>Project Mode (Format B)</strong>, all 16 tests pass (<code>tests 16 / pass 16 / fail 0 / skipped 0</code>) across two consecutive runs; <code>mongosh</code> confirms <code>$2b$10$</code> 60-character hashes, the partial unique index <code>room_1_date_1_slot_1</code>, and <code>IXSCAN</code> on <code>users.email</code>; your exported <strong>Postman collection</strong> runs green on all 16 equivalent <code>pm.test</code> assertions; and your <strong>deployed live URL</strong> passes post-deploy smoke tests (<code>curl -sf https://&lt;your-app&gt;/api/health</code> returns HTTP <code>200</code> with <code>&quot;db&quot;:&quot;connected&quot;</code> and <code>curl -sf https://&lt;your-app&gt;/api/rooms?limit=2</code> returns HTTP <code>200</code> JSON).</p>
</div>

<h3>📊 Grading rubric (10 points)</h3>
<p>Self-grade strictly against the table below. Rows <strong>1–5</strong> cover the pure <strong>PE Core</strong> slice (<code>[PE-01]..[PE-10]</code>, summing to exactly <strong>6.5 points</strong>); rows <strong>6–8</strong> cover the pure <strong>PRO</strong> hardening &amp; deployment slice (<code>[PRO-11]..[PRO-16]</code>, summing to exactly <strong>3.5 points</strong>).</p>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-verify</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. [PE Core] Boot, Fail-Fast Env, Schemas &amp; Email Index</strong> (Ch.1, Ch.3, Ch.6)</td><td>1</td><td><code>[PE-01]</code> passes; <code>loadConfig({})</code> throws when <code>MONGODB_URI</code>/<code>JWT_SECRET</code> missing; <code>.gitignore</code> blocks <code>.env</code> &amp; <code>node_modules/</code>; <code>mongosh</code> shows <code>IXSCAN</code> on <code>users.email</code></td></tr>
    <tr><td><strong>2. [PE Core] Auth (bcrypt + JWT) &amp; RBAC</strong> (Ch.5)</td><td>1.5</td><td><code>[PE-02]</code>, <code>[PE-03]</code>, <code>[PE-04]</code> pass; <code>mongosh</code> shows <code>$2b$10$</code> 60-char hashes; <code>password</code> never appears in any response; uniform <code>401</code> on bad login; <code>STUDENT</code> receives <code>403</code> on admin routes</td></tr>
    <tr><td><strong>3. [PE Core] Rooms MVC CRUD &amp; Validation</strong> (Ch.2, Ch.3, Ch.4)</td><td>1.5</td><td><code>[PE-05]</code>, <code>[PE-06]</code> pass; clean <code>routes &rarr; controllers &rarr; services &rarr; models</code> split; <code>201 + Location</code>, <code>PUT</code> runs validators &amp; returns updated doc, <code>DELETE</code> returns <code>204</code>, invalid ObjectId <code>400</code>, missing room <code>404</code></td></tr>
    <tr><td><strong>4. [PE Core] Bookings Create, Anti-Overlap &amp; Populate</strong> (Ch.3, Ch.4, Ch.5)</td><td>1</td><td><code>[PE-07]</code>, <code>[PE-08]</code> pass; creates <code>201</code>, blocks <code>MAINTENANCE</code> room &amp; overlapping slots (<code>409</code>), populates <code>room</code> + <code>user</code> without leaking <code>password</code></td></tr>
    <tr><td><strong>5. [PE Core] Safe EJS SSR &amp; Centralized Error Handler / JSON 404</strong> (Ch.2, Ch.4)</td><td>1.5</td><td><code>[PE-09]</code>, <code>[PE-10]</code> pass; <code>GET /rooms</code> uses <code>.lean()</code>, filters by <code>?building=</code>, escapes <code>&lt;script&gt;</code> with <code>&lt;%= %&gt;</code>; 4-arg <code>errorHandler</code> handles malformed JSON/<code>CastError</code>/<code>11000</code> and JSON <code>404</code></td></tr>
    <tr><td><strong>6. [PRO] Search/Filter/Sort/Pagination &amp; Ownership Cancel</strong> (Ch.3, Ch.4, Ch.5)</td><td>1</td><td><code>[PRO-11]</code>, <code>[PRO-12]</code> pass; regex-escaped <code>?q=[</code> returns <code>200</code> (never <code>500</code>), allowlisted <code>sort</code> + pagination metadata; owner-only <code>PATCH /:id/cancel</code> enforces <code>403</code> and frees slot for re-booking</td></tr>
    <tr><td><strong>7. [PRO] Concurrency Partial Unique Index &amp; Multer Upload</strong> (Ch.5, Ch.8)</td><td>1</td><td><code>[PRO-13]</code>, <code>[PRO-14]</code> pass; <code>mongosh</code> shows partial unique index <code>room_1_date_1_slot_1</code> and concurrent race yields <code>[201, 409]</code>; PNG uploaded &amp; served at <code>/uploads/</code>, <code>.txt</code> <code>400</code>, &gt;512 KB <code>413</code></td></tr>
    <tr><td><strong>8. [PRO] Production Security, Aggregation &amp; Format B Deploy/Postman</strong> (Ch.5, Ch.6, Ch.8)</td><td>1.5</td><td><code>[PRO-15]</code>, <code>[PRO-16]</code> pass; React origin <code>OPTIONS 204</code>, <code>X-Powered-By</code> removed, Zod <code>.strict()</code> blocks <code>role</code> injection (<code>400</code>), <code>Booking.aggregate()</code> report works, login burst hits <code>429</code>; Format B Postman collection green (16 assertions) &amp; live <code>/api/health</code> smoke test returns <code>200</code></td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td><strong>PE Gate:</strong> &ge; 4/10 — Rows 1–5 (<code>[PE-01]..[PE-10]</code>) sum to <strong>6.5/10</strong>. <strong>Project Excellence:</strong> 10/10 — Rows 1–5 (6.5) + Rows 6–8 (3.5) with 16/16 passing twice</td></tr>
  </tbody>
</table>
<div class="callout danger">
  <p><strong>Automatic 0-point fail conditions (disqualification gates):</strong></p>
  <ul>
    <li><strong>Hardcoded secrets or dirty PE zip:</strong> hardcoding <code>JWT_SECRET</code> / DB credentials in source code, committing <code>.env</code> to Git, or submitting <code>node_modules/</code> in a PE zip &rarr; <strong>0 points on Security/Config (or 0 on the entire PE per FPTU exam rules)</strong>.</li>
    <li><strong>Plaintext passwords or password leaks:</strong> storing raw passwords in MongoDB or exposing <code>user.password</code> in <code>register</code>, <code>login</code>, <code>me</code>, or <code>.populate()</code> &rarr; <strong>0 points on Auth &amp; Security</strong>.</li>
    <li><strong>Server crash on startup or unguarded SSR XSS:</strong> app fails to boot, or <code>GET /rooms</code> renders raw <code>&lt;%- room.name %&gt;</code> executing injected <code>&lt;script&gt;</code> &rarr; <strong>0 points on affected sections</strong>.</li>
  </ul>
</div>

<h3>⚠️ Common mistakes</h3>
<ol>
  <li><strong><code>findByIdAndUpdate</code> silently skips validators and returns the old document:</strong> <em>Symptom:</em> <code>PUT /api/rooms/:id</code> with <code>{ &quot;seats&quot;: -5 }</code> returns <code>200</code> with old seats <code>40</code> while saving <code>-5</code> into MongoDB. <em>Cause:</em> Mongoose disables update validators by default and returns the pre-update document; passing <code>{ new: true }</code> in Mongoose 9 also emits a deprecation warning. <em>Fix:</em> pass <code>{ runValidators: true, returnDocument: &#39;after&#39; }</code> (plus validate the body with Zod at the route boundary).</li>
  <li><strong>Missing <code>await</code> before <code>bcrypt.compare(password, user.password)</code>:</strong> <em>Symptom:</em> any wrong password logs in with <code>200</code>. <em>Cause:</em> <code>bcrypt.compare</code> returns a <code>Promise</code>, and in JavaScript every <code>Promise</code> object is truthy in <code>if (valid)</code>. <em>Fix:</em> always <code>await bcrypt.compare(...)</code> and verify with negative login tests (<code>[PE-03]</code>).</li>
  <li><strong>Express 5 crash on <code>app.all(&#39;*&#39;, ...)</code> vs Express 4 silent hang on rejected <code>async</code> routes:</strong> <em>Symptom:</em> server crashes at boot with <code>Missing parameter name at index 1: *</code> on Express 5, or hangs forever on an unhandled async error in Express 4 PE templates. <em>Fix:</em> use <code>app.use((req, res) =&gt; res.status(404).json(...))</code> for 404s, and wrap async controllers with <code>wrapAsync</code> so the same code works on Express 4 and Express 5.</li>
  <li><strong>Check-then-insert double-booking race condition:</strong> <em>Symptom:</em> <code>[PE-07]</code> passes sequentially, but <code>[PRO-13]</code> returns <code>[201, 201]</code> when two requests hit at the exact same millisecond. <em>Cause:</em> both requests execute <code>Booking.findOne()</code> before either inserts, so both see &ldquo;slot free&rdquo;. <em>Fix:</em> add the partial unique index <code>{ room: 1, date: 1, slot: 1 }</code> with <code>partialFilterExpression: { status: &#39;CONFIRMED&#39; }</code>, call <code>Booking.syncIndexes()</code> on boot, and map MongoDB error code <code>11000</code> to HTTP <code>409</code>.</li>
  <li><strong>Stored XSS in EJS &amp; unmapped <code>MulterError</code>:</strong> <em>Symptom:</em> <code>[PE-09]</code> fails because <code>&lt;script&gt;</code> appears unescaped in HTML, or <code>[PRO-14]</code> returns <code>500</code> on a 600 KB file. <em>Cause:</em> starter <code>views/rooms.ejs</code> uses <code>&lt;%- room.name %&gt;</code> (raw output), and <code>errorHandler</code> does not check <code>err instanceof multer.MulterError</code>. <em>Fix:</em> switch to <code>&lt;%= room.name %&gt;</code> and map <code>LIMIT_FILE_SIZE</code> to <code>413</code> and other Multer errors to <code>400</code>.</li>
  <li><strong>Rate limiter ignoring <code>X-Forwarded-For</code> behind a proxy:</strong> <em>Symptom:</em> behind nginx or Render, one noisy student triggers <code>429</code> for the entire campus, or <code>[PRO-16]</code> fails to isolate IPs. <em>Cause:</em> missing <code>app.set(&#39;trust proxy&#39;, 1)</code> makes Express read only the proxy&#39;s loopback IP. <em>Fix:</em> set <code>app.set(&#39;trust proxy&#39;, 1)</code> behind one proxy hop (or <code>2</code> behind two hops such as Cloudflare &rarr; nginx on <code>cuongthai.com</code>).</li>
</ol>
<div class="pitfall co-tieu-de">
  <p><strong>Trap — Relying on <code>unique: true</code> in a schema without calling <code>syncIndexes()</code> or cleaning duplicates.</strong> <code>unique: true</code> is a MongoDB index, not a JavaScript validator. If your app handles concurrent requests before the index finishes building, duplicate bookings slip through — and if duplicates already exist in a collection, building the unique index fails with <code>E11000</code> until you deduplicate first. Always call <code>syncIndexes()</code> at boot before <code>app.listen()</code>.</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Trap — Assuming <code>CORS</code> protects your API from Postman or attackers.</strong> CORS is enforced strictly by web browsers, never by <code>curl</code>, Postman, or scripts. Blocking an unknown origin in <code>cors()</code> stops malicious browser tabs from reading responses, but your real data protection is still <code>requireAuth</code> (JWT verification), <code>requireRole</code>, and ownership checks inside your services.</p>
</div>

<h3>💡 Hints</h3>
<p>Try building each milestone yourself first. Open only one hint level at a time if you get stuck.</p>
<details>
  <summary>Hint 1 — Architectural mindset &amp; data invariants</summary>
  <ul>
    <li>Keep <code>services/</code> completely free of <code>req</code> and <code>res</code>. Throw <code>new AppError(409, &#39;...&#39;)</code> from services and let the centralized <code>errorHandler</code> format every JSON error response.</li>
    <li>Never trust client-supplied <code>role</code> or <code>userId</code>: force <code>role: &#39;STUDENT&#39;</code> on register, and always take the booking owner from <code>req.user.id</code> (decoded and verified from the Bearer JWT).</li>
    <li>A plain unique index on <code>(room, date, slot)</code> would break re-booking after cancellation! Using <code>partialFilterExpression: { status: &#39;CONFIRMED&#39; }</code> locks only active bookings and unlocks cancelled ones automatically.</li>
  </ul>
</details>
<details>
  <summary>Hint 2 — Exact middleware order &amp; library signatures</summary>
  <ul>
    <li>Mount middleware in <code>app.js</code> in this exact order: <code>app.set(&#39;trust proxy&#39;, 1)</code> &rarr; <code>helmet()</code> &rarr; <code>morgan(&#39;tiny&#39;)</code> &rarr; <code>cors({ origin(origin, cb) { ... } })</code> &rarr; <code>express.json({ limit: &#39;100kb&#39; })</code> &rarr; <code>app.use(&#39;/uploads&#39;, express.static(uploadsDir))</code> &rarr; routes &rarr; JSON 404 <code>app.use((req, res) =&gt; ...)</code> &rarr; 4-arg <code>errorHandler</code>.</li>
    <li>For <code>cors({ origin(origin, cb) })</code>: return <code>cb(null, true)</code> when <code>!origin || allowedOrigins.has(origin)</code>, and return <code>cb(null, false)</code> (NOT an Error!) for unknown origins so the server omits <code>Access-Control-Allow-Origin</code> cleanly without returning <code>500</code>.</li>
    <li>For Zod 4 <code>.strict()</code>: when an extra field like <code>role</code> is sent, <code>issue.path</code> is empty, so format field names as <code>issue.path.join(&#39;.&#39;) || &#39;_body&#39;</code>.</li>
    <li>For Multer 2: put <code>upload.single(&#39;image&#39;)</code> after <code>requireAuth</code> and <code>requireRole(&#39;ADMIN&#39;)</code> so unauthenticated callers never write files to disk.</li>
  </ul>
</details>
<details>
  <summary>Hint 3 — Blueprints for the three trickiest parts</summary>
  <p><strong>1. Partial unique index in <code>models/Booking.js</code>:</strong></p>
  <pre><code class="language-javascript">bookingSchema.index(
  { room: 1, date: 1, slot: 1 },
  { unique: true, partialFilterExpression: { status: &#39;CONFIRMED&#39; } }
);</code></pre>
  <p><strong>2. Safe regex escaping for <code>GET /api/rooms?q=</code>:</strong></p>
  <pre><code class="language-javascript">function escapeRegex(str) {
  return String(str).replace(/[.*+?^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;');
}</code></pre>
  <p><strong>3. Six-stage Aggregation Pipeline in <code>services/booking.service.js</code>:</strong> <code>&#36;match</code> (<code>status: &#39;CONFIRMED&#39;</code>) &rarr; <code>&#36;group</code> by <code>&#36;room</code> counting <code>confirmedBookings: { &#36;sum: 1 }</code> and <code>distinctDates: { &#36;addToSet: &#39;&#36;date&#39; }</code> &rarr; <code>&#36;lookup</code> from <code>&#39;rooms&#39;</code> &rarr; <code>&#36;unwind: &#39;&#36;room&#39;</code> &rarr; <code>&#36;project</code> (<code>roomCode</code>, <code>roomName</code>, <code>building</code>, <code>confirmedBookings</code>, <code>activeDays: { &#36;size: &#39;&#36;distinctDates&#39; }</code>) &rarr; <code>&#36;sort</code>.</p>
</details>

<h3>✅ Reference solution</h3>
<details>
  <summary>Open only after you finish</summary>
  <p>Below is the complete, verified MVC reference solution (measured on macOS arm64, Node v26.8.1, Express 5.3.0, Mongoose 9.11.4, MongoDB 7.0.48 — passing all 16/16 acceptance tests twice in a row).</p>
  <h4>1. Config &amp; Utilities (<code>config/env.js</code>, <code>utils/AppError.js</code>, <code>utils/wrapAsync.js</code>)</h4>
  <p><em>Why:</em> Fail-fast configuration prevents silent half-broken deployments (like the missing env bug in Chapter 6); <code>AppError</code> keeps domain errors cleanly decoupled from HTTP; <code>wrapAsync</code> keeps async handlers portable between Express 4 PE rooms and Express 5.</p>
  <pre><code class="language-javascript">// ===== config/env.js =====
require('dotenv').config();

function loadConfig(env = process.env) {
  const missing = [];
  if (!env.MONGODB_URI) missing.push('MONGODB_URI');
  if (!env.JWT_SECRET) missing.push('JWT_SECRET');
  if (missing.length) {
    throw new Error(&#96;Missing required environment variables: &#36;{missing.join(', ')}&#96;);
  }
  if (env.JWT_SECRET.length &lt; 16) {
    throw new Error('JWT_SECRET must be at least 16 characters long');
  }
  const port = Number(env.PORT || 9999);
  if (!Number.isInteger(port) || port &lt; 1 || port &gt; 65535) {
    throw new Error(&#96;Invalid PORT: &#36;{env.PORT}&#96;);
  }
  return {
    port,
    mongodbUri: env.MONGODB_URI,
    jwtSecret: env.JWT_SECRET,
    corsOrigins: (env.CORS_ORIGINS || 'http://localhost:5173')
      .split(',')
      .map((s) =&gt; s.trim())
      .filter(Boolean),
    loginRateLimitMax: Number(env.LOGIN_RATE_LIMIT_MAX || 10),
    nodeEnv: env.NODE_ENV || 'development',
  };
}

module.exports = { loadConfig };

// ===== utils/AppError.js =====
class AppError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.statusCode = statusCode;
    if (details) this.details = details;
  }
}

module.exports = { AppError };

// ===== utils/wrapAsync.js =====
// Express 5 forwards rejected async handlers automatically, but wrapAsync keeps the same code safe on Express 4 (used in many PE rooms).
function wrapAsync(fn) {
  return (req, res, next) =&gt; Promise.resolve(fn(req, res, next)).catch(next);
}

module.exports = { wrapAsync };</code></pre>
  <h4>2. Mongoose Models &amp; Indexes (<code>models/User.js</code>, <code>models/Room.js</code>, <code>models/Booking.js</code>)</h4>
  <p><em>Why:</em> <code>select: false</code> on <code>User.password</code> prevents accidental leaks across every query and <code>.populate()</code>; the partial unique index on <code>Booking</code> enforces atomic no-overlap guarantees inside MongoDB while permitting re-booking once cancelled.</p>
  <pre><code class="language-javascript">// ===== models/User.js =====
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['STUDENT', 'ADMIN'], default: 'STUDENT' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);

// ===== models/Room.js =====
const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    building: { type: String, required: true, enum: ['Alpha', 'Beta', 'Delta', 'Gamma'], trim: true },
    seats: { type: Number, required: true, min: 1, max: 200 },
    status: { type: String, enum: ['ACTIVE', 'MAINTENANCE'], default: 'ACTIVE' },
    equipment: { type: [String], default: [] },
    imageUrl: { type: String, default: null },
  },
  { timestamps: true }
);

roomSchema.index({ building: 1, status: 1, seats: -1 });

module.exports = mongoose.model('Room', roomSchema);

// ===== models/Booking.js =====
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true, match: /^&#92;d{4}-&#92;d{2}-&#92;d{2}$/ },
    slot: { type: Number, required: true, min: 1, max: 6 },
    purpose: { type: String, required: true, trim: true, minlength: 3, maxlength: 200 },
    status: { type: String, enum: ['CONFIRMED', 'CANCELLED'], default: 'CONFIRMED' },
  },
  { timestamps: true }
);

// Partial unique index: prevents concurrent double-booking for CONFIRMED rows while allowing re-booking after CANCELLED.
bookingSchema.index(
  { room: 1, date: 1, slot: 1 },
  { unique: true, partialFilterExpression: { status: 'CONFIRMED' } }
);
bookingSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('Booking', bookingSchema);</code></pre>
  <h4>3. Validation Schemas &amp; Middleware (<code>schemas/</code>, <code>middlewares/</code>)</h4>
  <p><em>Why:</em> Validating with Zod <code>.strict()</code> at the route boundary stops mass assignment and NoSQL operator injection before Mongoose ever sees the payload; centralizing error mapping in <code>errorHandler.js</code> eliminates duplicated <code>try/catch</code> status codes across controllers.</p>
  <pre><code class="language-javascript">// ===== schemas/validation.js =====
const { z } = require('zod');

const registerSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().transform((s) =&gt; s.toLowerCase()),
    password: z.string().min(8).max(72),
  })
  .strict();

const loginSchema = z
  .object({
    email: z.string().trim().email().transform((s) =&gt; s.toLowerCase()),
    password: z.string().min(1).max(72),
  })
  .strict();

const createRoomSchema = z
  .object({
    code: z.string().trim().min(2).max(20).transform((s) =&gt; s.toUpperCase()),
    name: z.string().trim().min(2).max(120),
    building: z.enum(['Alpha', 'Beta', 'Delta', 'Gamma']),
    seats: z.number().int().min(1).max(200),
    status: z.enum(['ACTIVE', 'MAINTENANCE']).optional(),
    equipment: z.array(z.string().trim().min(1)).max(20).optional(),
  })
  .strict();

const updateRoomSchema = createRoomSchema.partial().strict();

const createBookingSchema = z
  .object({
    roomId: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid roomId ObjectId'),
    date: z.string().regex(/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/, 'date must be YYYY-MM-DD'),
    slot: z.number().int().min(1).max(6),
    purpose: z.string().trim().min(3).max(200),
  })
  .strict();

module.exports = {
  registerSchema,
  loginSchema,
  createRoomSchema,
  updateRoomSchema,
  createBookingSchema,
};

// ===== middlewares/validate.js =====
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

module.exports = { validateBody };

// ===== middlewares/auth.js =====
const jwt = require('jsonwebtoken');

function createAuthMiddleware(jwtSecret) {
  function requireAuth(req, res, next) {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing Bearer token' });
    }
    const token = header.slice(7).trim();
    try {
      const payload = jwt.verify(token, jwtSecret);
      req.user = { id: payload.sub, role: payload.role, email: payload.email };
      next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  }

  function requireRole(...allowedRoles) {
    return (req, res, next) =&gt; {
      if (!req.user) {
        return res.status(401).json({ error: 'Unauthenticated' });
      }
      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ error: 'Forbidden: insufficient role' });
      }
      next();
    };
  }

  return { requireAuth, requireRole };
}

module.exports = { createAuthMiddleware };

// ===== middlewares/upload.js =====
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const multer = require('multer');
const { AppError } = require('../utils/AppError');

const ALLOWED_MIME = new Map([
  ['image/png', '.png'],
  ['image/jpeg', '.jpg'],
  ['image/webp', '.webp'],
]);

function createRoomImageUpload(uploadsDir) {
  fs.mkdirSync(uploadsDir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (req, file, cb) =&gt; cb(null, uploadsDir),
    filename: (req, file, cb) =&gt; {
      const ext = ALLOWED_MIME.get(file.mimetype) || '.bin';
      cb(null, &#96;room-&#36;{crypto.randomUUID()}&#36;{ext}&#96;);
    },
  });

  return multer({
    storage,
    limits: { fileSize: 512 * 1024, files: 1 },
    fileFilter: (req, file, cb) =&gt; {
      if (!ALLOWED_MIME.has(file.mimetype)) {
        return cb(new AppError(400, 'Only PNG, JPEG, and WebP images are allowed'));
      }
      cb(null, true);
    },
  });
}

module.exports = { createRoomImageUpload };

// ===== middlewares/errorHandler.js =====
const multer = require('multer');
const { AppError } = require('../utils/AppError');

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'Uploaded file exceeds 512 KB limit' });
    }
    return res.status(400).json({ error: &#96;Upload error: &#36;{err.message}&#96; });
  }

  if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({ error: 'Malformed JSON body' });
  }

  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request payload too large' });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({ error: &#96;Invalid &#36;{err.path}: &#36;{err.value}&#96; });
  }

  if (err?.name === 'ValidationError') {
    const details = Object.values(err.errors || {}).map((e) =&gt; ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({ error: 'Schema validation failed', details });
  }

  if (err?.code === 11000) {
    const keys = Object.keys(err.keyPattern || {});
    return res.status(409).json({
      error: &#96;Duplicate conflict on &#36;{keys.join(', ') || 'unique field'}&#96;,
    });
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error('[ERROR]', err);
  }
  const body = { error: 'Internal Server Error' };
  if (process.env.NODE_ENV === 'development') {
    body.message = err.message;
  }
  return res.status(500).json(body);
}

module.exports = { errorHandler };</code></pre>
  <h4>4. Service Layer (<code>services/</code>)</h4>
  <p><em>Why:</em> Keeping business rules (bcrypt hashing, maintenance checks, ownership cancel, old-image cleanup, aggregation pipeline) in plain async functions makes them reusable across REST and EJS and easy to unit-test without HTTP.</p>
  <pre><code class="language-javascript">// ===== services/auth.service.js =====
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AppError } = require('../utils/AppError');

async function register({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: passwordHash,
    role: 'STUDENT',
  });
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

async function login({ email, password }, jwtSecret) {
  const user = await User.findOne({ email }).select('+password');
  const valid = user ? await bcrypt.compare(password, user.password) : false;
  if (!user || !valid) {
    throw new AppError(401, 'Invalid credentials');
  }
  const token = jwt.sign(
    { sub: String(user._id), role: user.role, email: user.email },
    jwtSecret,
    { expiresIn: '2h' }
  );
  return {
    token,
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

async function getProfile(userId) {
  const user = await User.findById(userId).lean();
  if (!user) throw new AppError(404, 'User not found');
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

module.exports = { register, login, getProfile };

// ===== services/room.service.js =====
const fs = require('node:fs/promises');
const path = require('node:path');
const Room = require('../models/Room');
const { AppError } = require('../utils/AppError');

const ALLOWED_SORTS = new Set(['code', '-code', 'seats', '-seats', 'name', '-name', 'createdAt', '-createdAt']);

function escapeRegex(str) {
  return String(str).replace(/[.*+?^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;');
}

async function listRooms(query = {}) {
  const filter = {};
  if (typeof query.q === 'string' &amp;&amp; query.q.trim()) {
    const rx = new RegExp(escapeRegex(query.q.trim()), 'i');
    filter.$or = [{ code: rx }, { name: rx }];
  }
  if (typeof query.building === 'string' &amp;&amp; query.building.trim()) {
    filter.building = query.building.trim();
  }
  if (typeof query.status === 'string' &amp;&amp; query.status.trim()) {
    filter.status = query.status.trim().toUpperCase();
  }
  if (query.minSeats !== undefined &amp;&amp; query.minSeats !== '') {
    const minSeats = Number(query.minSeats);
    if (!Number.isFinite(minSeats) || minSeats &lt; 0) {
      throw new AppError(400, 'minSeats must be a non-negative number');
    }
    filter.seats = { $gte: minSeats };
  }

  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(query.limit, 10) || 10));
  const sort = ALLOWED_SORTS.has(query.sort) ? query.sort : 'code';

  const [items, total] = await Promise.all([
    Room.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Room.countDocuments(filter),
  ]);

  return {
    items,
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

async function listRoomsForView(building) {
  const filter = building ? { building: String(building).trim() } : {};
  return Room.find(filter).sort({ code: 1 }).lean();
}

async function getRoomById(id) {
  const room = await Room.findById(id).lean();
  if (!room) throw new AppError(404, 'Room not found');
  return room;
}

async function createRoom(data) {
  const room = await Room.create(data);
  return room.toObject();
}

async function updateRoom(id, data) {
  const updated = await Room.findByIdAndUpdate(id, data, {
    runValidators: true,
    returnDocument: 'after',
  }).lean();
  if (!updated) throw new AppError(404, 'Room not found');
  return updated;
}

async function setRoomImage(id, filename, uploadsDir) {
  const existing = await Room.findById(id);
  if (!existing) {
    await fs.unlink(path.join(uploadsDir, path.basename(filename))).catch(() =&gt; {});
    throw new AppError(404, 'Room not found');
  }
  const previous = existing.imageUrl;
  existing.imageUrl = &#96;/uploads/&#36;{path.basename(filename)}&#96;;
  await existing.save();

  if (previous &amp;&amp; previous.startsWith('/uploads/')) {
    await fs.unlink(path.join(uploadsDir, path.basename(previous))).catch(() =&gt; {});
  }
  return existing.toObject();
}

async function deleteRoom(id, uploadsDir) {
  const deleted = await Room.findByIdAndDelete(id).lean();
  if (!deleted) throw new AppError(404, 'Room not found');
  if (deleted.imageUrl &amp;&amp; deleted.imageUrl.startsWith('/uploads/')) {
    await fs.unlink(path.join(uploadsDir, path.basename(deleted.imageUrl))).catch(() =&gt; {});
  }
}

module.exports = {
  listRooms,
  listRoomsForView,
  getRoomById,
  createRoom,
  updateRoom,
  setRoomImage,
  deleteRoom,
};

// ===== services/booking.service.js =====
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const { AppError } = require('../utils/AppError');

async function listBookings(user, query = {}) {
  const filter = {};
  if (user.role !== 'ADMIN') {
    filter.user = user.id;
  }
  if (typeof query.date === 'string' &amp;&amp; query.date.trim()) {
    filter.date = query.date.trim();
  }
  if (typeof query.status === 'string' &amp;&amp; query.status.trim()) {
    filter.status = query.status.trim().toUpperCase();
  }

  const items = await Booking.find(filter)
    .sort({ date: 1, slot: 1 })
    .populate('room', 'code name building seats status')
    .populate('user', 'name email role')
    .lean();

  return { items, total: items.length };
}

async function createBooking(userId, { roomId, date, slot, purpose }) {
  const room = await Room.findById(roomId).lean();
  if (!room) throw new AppError(404, 'Room not found');
  if (room.status !== 'ACTIVE') {
    throw new AppError(409, &#96;Room &#36;{room.code} is under &#36;{room.status} and cannot be booked&#96;);
  }

  const existing = await Booking.findOne({
    room: roomId,
    date,
    slot,
    status: 'CONFIRMED',
  }).lean();
  if (existing) {
    throw new AppError(409, &#96;Room &#36;{room.code} is already booked on &#36;{date} slot &#36;{slot}&#96;);
  }

  // Concurrent requests that pass findOne simultaneously are still blocked by the partial unique index (E11000 -&gt; 409).
  const created = await Booking.create({
    room: roomId,
    user: userId,
    date,
    slot,
    purpose,
    status: 'CONFIRMED',
  });

  return Booking.findById(created._id)
    .populate('room', 'code name building seats status')
    .populate('user', 'name email role')
    .lean();
}

async function cancelBooking(bookingId, actor) {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new AppError(404, 'Booking not found');

  const isOwner = String(booking.user) === String(actor.id);
  if (!isOwner &amp;&amp; actor.role !== 'ADMIN') {
    throw new AppError(403, 'Forbidden: you can only cancel your own booking');
  }
  if (booking.status === 'CANCELLED') {
    throw new AppError(409, 'Booking is already cancelled');
  }

  booking.status = 'CANCELLED';
  await booking.save();

  return Booking.findById(booking._id)
    .populate('room', 'code name building seats status')
    .populate('user', 'name email role')
    .lean();
}

async function getRoomUsageReport() {
  const items = await Booking.aggregate([
    { $match: { status: 'CONFIRMED' } },
    {
      $group: {
        _id: '$room',
        confirmedBookings: { $sum: 1 },
        distinctDates: { $addToSet: '$date' },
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
        confirmedBookings: 1,
        activeDays: { $size: '$distinctDates' },
      },
    },
    { $sort: { confirmedBookings: -1, roomCode: 1 } },
  ]);
  return { items };
}

module.exports = {
  listBookings,
  createBooking,
  cancelBooking,
  getRoomUsageReport,
};</code></pre>
  <h4>5. Controllers &amp; Routers (<code>controllers/</code>, <code>routes/</code>)</h4>
  <p><em>Why:</em> Each controller is 3–6 lines: read validated inputs, call one service method, and send the exact HTTP status code (<code>201 + Location</code>, <code>204</code>, <code>200</code>, or <code>res.render</code>).</p>
  <pre><code class="language-javascript">// ===== controllers/auth.controller.js =====
const authService = require('../services/auth.service');

function createAuthController(jwtSecret) {
  return {
    register: async (req, res) =&gt; {
      const user = await authService.register(req.body);
      res.status(201).json(user);
    },
    login: async (req, res) =&gt; {
      const result = await authService.login(req.body, jwtSecret);
      res.json(result);
    },
    me: async (req, res) =&gt; {
      const user = await authService.getProfile(req.user.id);
      res.json(user);
    },
  };
}

module.exports = { createAuthController };

// ===== controllers/room.controller.js =====
const roomService = require('../services/room.service');
const { AppError } = require('../utils/AppError');

function createRoomController(uploadsDir) {
  return {
    list: async (req, res) =&gt; {
      const data = await roomService.listRooms(req.query);
      res.json(data);
    },
    getOne: async (req, res) =&gt; {
      const room = await roomService.getRoomById(req.params.id);
      res.json(room);
    },
    create: async (req, res) =&gt; {
      const room = await roomService.createRoom(req.body);
      res.status(201).location(&#96;/api/rooms/&#36;{room._id}&#96;).json(room);
    },
    update: async (req, res) =&gt; {
      const room = await roomService.updateRoom(req.params.id, req.body);
      res.json(room);
    },
    uploadImage: async (req, res) =&gt; {
      if (!req.file) throw new AppError(400, 'Image file is required in field "image"');
      const room = await roomService.setRoomImage(req.params.id, req.file.filename, uploadsDir);
      res.json(room);
    },
    remove: async (req, res) =&gt; {
      await roomService.deleteRoom(req.params.id, uploadsDir);
      res.status(204).end();
    },
    renderPage: async (req, res) =&gt; {
      const selectedBuilding = typeof req.query.building === 'string' ? req.query.building.trim() : '';
      const rooms = await roomService.listRoomsForView(selectedBuilding);
      res.render('rooms', { rooms, selectedBuilding });
    },
  };
}

module.exports = { createRoomController };

// ===== controllers/booking.controller.js =====
const bookingService = require('../services/booking.service');

const bookingController = {
  list: async (req, res) =&gt; {
    const data = await bookingService.listBookings(req.user, req.query);
    res.json(data);
  },
  create: async (req, res) =&gt; {
    const booking = await bookingService.createBooking(req.user.id, req.body);
    res.status(201).location(&#96;/api/bookings/&#36;{booking._id}&#96;).json(booking);
  },
  cancel: async (req, res) =&gt; {
    const booking = await bookingService.cancelBooking(req.params.id, req.user);
    res.json(booking);
  },
  roomUsageReport: async (req, res) =&gt; {
    const report = await bookingService.getRoomUsageReport();
    res.json(report);
  },
};

module.exports = { bookingController };

// ===== routes/auth.routes.js =====
const express = require('express');
const { validateBody } = require('../middlewares/validate');
const { registerSchema, loginSchema } = require('../schemas/validation');
const { wrapAsync } = require('../utils/wrapAsync');

function createAuthRouter({ authController, requireAuth, loginLimiter }) {
  const router = express.Router();
  router.post('/register', validateBody(registerSchema), wrapAsync(authController.register));
  router.post('/login', loginLimiter, validateBody(loginSchema), wrapAsync(authController.login));
  router.get('/me', requireAuth, wrapAsync(authController.me));
  return router;
}

module.exports = { createAuthRouter };

// ===== routes/room.routes.js =====
const express = require('express');
const { validateBody } = require('../middlewares/validate');
const { createRoomSchema, updateRoomSchema } = require('../schemas/validation');
const { wrapAsync } = require('../utils/wrapAsync');

function createRoomRouter({ roomController, requireAuth, requireRole, upload }) {
  const router = express.Router();
  router.get('/', wrapAsync(roomController.list));
  router.get('/:id', wrapAsync(roomController.getOne));
  router.post('/', requireAuth, requireRole('ADMIN'), validateBody(createRoomSchema), wrapAsync(roomController.create));
  router.put('/:id', requireAuth, requireRole('ADMIN'), validateBody(updateRoomSchema), wrapAsync(roomController.update));
  router.post('/:id/image', requireAuth, requireRole('ADMIN'), upload.single('image'), wrapAsync(roomController.uploadImage));
  router.delete('/:id', requireAuth, requireRole('ADMIN'), wrapAsync(roomController.remove));
  return router;
}

module.exports = { createRoomRouter };

// ===== routes/booking.routes.js =====
const express = require('express');
const { validateBody } = require('../middlewares/validate');
const { createBookingSchema } = require('../schemas/validation');
const { wrapAsync } = require('../utils/wrapAsync');

function createBookingRouter({ bookingController, requireAuth }) {
  const router = express.Router();
  router.get('/', requireAuth, wrapAsync(bookingController.list));
  router.post('/', requireAuth, validateBody(createBookingSchema), wrapAsync(bookingController.create));
  router.patch('/:id/cancel', requireAuth, wrapAsync(bookingController.cancel));
  return router;
}

module.exports = { createBookingRouter };

// ===== routes/report.routes.js =====
const express = require('express');
const { wrapAsync } = require('../utils/wrapAsync');

function createReportRouter({ bookingController, requireAuth, requireRole }) {
  const router = express.Router();
  router.get('/room-usage', requireAuth, requireRole('ADMIN'), wrapAsync(bookingController.roomUsageReport));
  return router;
}

module.exports = { createReportRouter };</code></pre>
  <h4>6. Safe EJS View (<code>views/rooms.ejs</code>)</h4>
  <p><em>Why:</em> Every dynamic field uses <code>&lt;%= ... %&gt;</code>, HTML-escaping malicious payloads like <code>&lt;script&gt;</code> into harmless text.</p>
  <pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8" /&gt;
  &lt;title&gt;LabFlow — Campus Lab Rooms&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;LabFlow — Campus Lab Rooms&lt;/h1&gt;
  &lt;% if (selectedBuilding) { %&gt;
    &lt;p&gt;Filtered by building: &lt;strong&gt;&lt;%= selectedBuilding %&gt;&lt;/strong&gt;&lt;/p&gt;
  &lt;% } %&gt;
  &lt;% if (!rooms.length) { %&gt;
    &lt;p&gt;No rooms found.&lt;/p&gt;
  &lt;% } else { %&gt;
    &lt;table&gt;
      &lt;thead&gt;
        &lt;tr&gt;&lt;th&gt;Code&lt;/th&gt;&lt;th&gt;Name&lt;/th&gt;&lt;th&gt;Building&lt;/th&gt;&lt;th&gt;Seats&lt;/th&gt;&lt;th&gt;Status&lt;/th&gt;&lt;th&gt;Photo&lt;/th&gt;&lt;/tr&gt;
      &lt;/thead&gt;
      &lt;tbody&gt;
        &lt;% rooms.forEach(function (room) { %&gt;
          &lt;tr&gt;
            &lt;td&gt;&lt;strong&gt;&lt;%= room.code %&gt;&lt;/strong&gt;&lt;/td&gt;
            &lt;td&gt;&lt;%= room.name %&gt;&lt;/td&gt;
            &lt;td&gt;&lt;%= room.building %&gt;&lt;/td&gt;
            &lt;td&gt;&lt;%= room.seats %&gt;&lt;/td&gt;
            &lt;td&gt;&lt;%= room.status %&gt;&lt;/td&gt;
            &lt;td&gt;
              &lt;% if (room.imageUrl) { %&gt;
                &lt;a href="&lt;%= room.imageUrl %&gt;"&gt;View&lt;/a&gt;
              &lt;% } else { %&gt;
                —
              &lt;% } %&gt;
            &lt;/td&gt;
          &lt;/tr&gt;
        &lt;% }) %&gt;
      &lt;/tbody&gt;
    &lt;/table&gt;
  &lt;% } %&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
  <h4>7. Application Assembly &amp; Server Bootstrap (<code>app.js</code>, <code>server.js</code>)</h4>
  <p><em>Why:</em> Exporting <code>createApp(config)</code> separately from <code>server.js</code> lets tests import the app cleanly; calling <code>syncIndexes()</code> before <code>app.listen()</code> guarantees the partial unique index is active before the first booking arrives.</p>
  <pre><code class="language-javascript">// ===== app.js =====
const path = require('node:path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { rateLimit } = require('express-rate-limit');
const { createAuthMiddleware } = require('./middlewares/auth');
const { createRoomImageUpload } = require('./middlewares/upload');
const { errorHandler } = require('./middlewares/errorHandler');
const { createAuthController } = require('./controllers/auth.controller');
const { createRoomController } = require('./controllers/room.controller');
const { bookingController } = require('./controllers/booking.controller');
const { createAuthRouter } = require('./routes/auth.routes');
const { createRoomRouter } = require('./routes/room.routes');
const { createBookingRouter } = require('./routes/booking.routes');
const { createReportRouter } = require('./routes/report.routes');
const { wrapAsync } = require('./utils/wrapAsync');

function createApp(config) {
  const app = express();
  const uploadsDir = path.join(__dirname, 'uploads');

  app.set('trust proxy', 1);
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));

  app.use(helmet());
  if (config.nodeEnv !== 'test') {
    app.use(morgan('tiny'));
  }

  const allowedOrigins = new Set(config.corsOrigins);
  app.use(
    cors({
      origin(origin, cb) {
        if (!origin || allowedOrigins.has(origin)) return cb(null, true);
        return cb(null, false);
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '100kb' }));
  app.use('/uploads', express.static(uploadsDir));

  const loginLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: config.loginRateLimitMax,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many login attempts, please try again later' },
  });

  const { requireAuth, requireRole } = createAuthMiddleware(config.jwtSecret);
  const upload = createRoomImageUpload(uploadsDir);
  const authController = createAuthController(config.jwtSecret);
  const roomController = createRoomController(uploadsDir);

  app.get('/api/health', (req, res) =&gt; {
    const db = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    res.json({ status: 'ok', service: 'labflow-capstone', db });
  });

  app.get('/rooms', wrapAsync(roomController.renderPage));

  app.use('/api/auth', createAuthRouter({ authController, requireAuth, loginLimiter }));
  app.use('/api/rooms', createRoomRouter({ roomController, requireAuth, requireRole, upload }));
  app.use('/api/bookings', createBookingRouter({ bookingController, requireAuth }));
  app.use('/api/reports', createReportRouter({ bookingController, requireAuth, requireRole }));

  // Express 5 safe 404 fallback (do NOT use app.all('*', ...) — Express 5 throws on unnamed '*')
  app.use((req, res) =&gt; {
    res.status(404).json({ error: &#96;Route not found: &#36;{req.method} &#36;{req.originalUrl}&#96; });
  });

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };

// ===== server.js =====
const mongoose = require('mongoose');
const { loadConfig } = require('./config/env');
const { createApp } = require('./app');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

async function start() {
  const config = loadConfig();
  await mongoose.connect(config.mongodbUri);
  await Promise.all([User.syncIndexes(), Room.syncIndexes(), Booking.syncIndexes()]);

  const app = createApp(config);
  const server = app.listen(config.port, () =&gt; {
    console.log(&#96;LabFlow Capstone API listening on port &#36;{config.port}&#96;);
  });

  const shutdown = async () =&gt; {
    server.close(async () =&gt; {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

start().catch((err) =&gt; {
  console.error('Startup failed:', err.message);
  process.exit(1);
});</code></pre>
  <h4>8. Verified Acceptance Output</h4>
  <div class="out">=== Run 1: npm test ===
✔ [PE-01] GET /api/health returns 200 with connected DB
✔ [PE-02] POST /api/auth/register forces STUDENT role, hides password, rejects duplicate 409
✔ [PE-03] POST /api/auth/login returns JWT and uniform 401 for wrong password or unknown email
✔ [PE-04] Protected routes reject missing/tampered JWT (401) and STUDENT on ADMIN route (403)
✔ [PE-05] ADMIN CRUD on /api/rooms with 201+Location, validation on PUT, and 204 DELETE
✔ [PE-06] Invalid ObjectId returns 400 (CastError) and missing room returns 404
✔ [PE-07] POST /api/bookings creates 201, blocks MAINTENANCE room (409), blocks overlap (409)
✔ [PE-08] GET /api/bookings populates room and user without leaking password
✔ [PE-09] GET /rooms renders EJS HTML safely and escapes Stored XSS payload
✔ [PE-10] Unknown API route returns JSON 404 and malformed JSON body returns 400
✔ [PRO-11] GET /api/rooms supports search (?q=), filter, sort &amp; pagination
✔ [PRO-12] PATCH /api/bookings/:id/cancel enforces ownership (403) and frees slot for re-booking
✔ [PRO-13] Concurrent double-booking yields exactly one 201 and one 409 (partial unique index)
✔ [PRO-14] POST /api/rooms/:id/image accepts PNG via Multer, rejects .txt (400) and &gt;512KB (413)
✔ [PRO-15] CORS allows React origin (OPTIONS 204), blocks evil origin without 500, Helmet hides X-Powered-By
✔ [PRO-16] Zod strict blocks mass assignment (400), Aggregation report works, login rate-limit returns 429
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0

=== Run 2 (idempotency check): npm test ===
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0

=== Run 3 (PE-only filter): node --test --test-reporter=spec --test-name-pattern="^&#92;[PE-" test/acceptance.test.mjs ===
✔ [PE-01] GET /api/health returns 200 with connected DB
✔ [PE-02] POST /api/auth/register forces STUDENT role, hides password, rejects duplicate 409
✔ [PE-03] POST /api/auth/login returns JWT and uniform 401 for wrong password or unknown email
✔ [PE-04] Protected routes reject missing/tampered JWT (401) and STUDENT on ADMIN route (403)
✔ [PE-05] ADMIN CRUD on /api/rooms with 201+Location, validation on PUT, and 204 DELETE
✔ [PE-06] Invalid ObjectId returns 400 (CastError) and missing room returns 404
✔ [PE-07] POST /api/bookings creates 201, blocks MAINTENANCE room (409), blocks overlap (409)
✔ [PE-08] GET /api/bookings populates room and user without leaking password
✔ [PE-09] GET /rooms renders EJS HTML safely and escapes Stored XSS payload
✔ [PE-10] Unknown API route returns JSON 404 and malformed JSON body returns 400
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0</div>
</details>

<h3>🚀 Extra challenge</h3>
<p>Already passing 16/16 cleanly? Push LabFlow API to senior-intern / SWP391 production level by tackling these four optional extensions (each with a strict verification bar):</p>
<ol>
  <li><strong>Refresh Token Rotation &amp; Logout Revocation (Ch.5 &amp; Ch.8):</strong> Shorten JWT access token TTL to <code>15m</code>, issue an opaque 7-day refresh token stored only as a SHA-256 hash in a <code>RefreshToken</code> collection (<code>user</code>, <code>tokenHash</code>, <code>expiresAt</code>, <code>revokedAt</code>), and add <code>POST /api/auth/refresh</code> (rotates old token &rarr; revokes it &rarr; returns a new pair) plus <code>POST /api/auth/logout</code>. <strong>Done when:</strong> calling <code>/api/auth/refresh</code> once returns a new working access token, and replaying the rotated or logged-out refresh token returns <code>401</code>.</li>
  <li><strong>Soft-Delete Rooms Preserving Booking History (Ch.3 &amp; Ch.4):</strong> Replace hard <code>findByIdAndDelete</code> with <code>deletedAt: { type: Date, default: null }</code> on <code>Room</code>, change the unique index on <code>code</code> to a partial unique index with <code>partialFilterExpression: { deletedAt: null }</code>, hide soft-deleted rooms from <code>GET /api/rooms</code> and <code>GET /rooms</code> by default, and block new bookings on deleted rooms (<code>404</code>/<code>409</code>). <strong>Done when:</strong> deleting a room that has past bookings removes it from <code>GET /api/rooms</code>, keeps <code>GET /api/bookings</code> and <code>/api/reports/room-usage</code> resolving its real <code>code</code>/<code>name</code> (never <code>room: null</code>), and allows creating a brand-new room reusing the same <code>code</code> (<code>201</code>).</li>
  <li><strong>20-Way Concurrent Race &amp; Re-Booking Stress Test (Ch.8):</strong> Add a test firing <code>Promise.all</code> with 20 simultaneous <code>POST /api/bookings</code> requests for the same <code>(room, date, slot)</code>, cancelling the single winner, and firing a second 20-request wave on the exact same slot. <strong>Done when:</strong> wave 1 produces strictly <strong>1</strong> &times; <code>201</code> and <strong>19</strong> &times; <code>409</code> (zero <code>500</code> responses), MongoDB holds exactly <code>1</code> <code>CONFIRMED</code> document for that slot, and wave 2 repeats <code>1 &times; 201</code> + <code>19 &times; 409</code> cleanly.</li>
  <li><strong>Keyset (Cursor-Based) Pagination on <code>GET /api/rooms</code> (Ch.3 &amp; Ch.8):</strong> Support <code>?cursor=&lt;lastObjectId&gt;&amp;limit=10</code> using <code>{ _id: { &#36;gt: cursor } }</code> sorted by <code>{ _id: 1 }</code> and returning <code>{ items, nextCursor, hasMore }</code> so deep pages avoid expensive <code>.skip(10000)</code> scans. <strong>Done when:</strong> walking through all pages via <code>nextCursor</code> visits every room exactly once with zero duplicates/gaps, a malformed cursor returns <code>400</code>, and <code>explain(&#39;executionStats&#39;)</code> confirms <code>IXSCAN</code> on <code>_id_</code>.</li>
</ol>

<h3>🎤 Defence questions</h3>
<p>In a project defence (SWP391 / SDN302) or backend OJT interview at FPT Software, reviewers will open your code and ask &ldquo;why?&rdquo; or drop a failing log on your screen to debug live. Practice answering these 12 questions (including 2 live troubleshooting scenarios) clearly in 30–60 seconds each:</p>
<ol>
  <li><strong>Why did you use async <code>bcrypt.hash</code> / <code>bcrypt.compare</code> instead of <code>hashSync</code> inside Express routes? (Ch.1 &amp; Ch.5)</strong><br /><em>Model answer:</em> Node.js runs JavaScript on a single event-loop thread. Bcrypt is intentionally CPU-heavy to slow brute-force attacks; calling <code>hashSync</code> blocks the event loop so even <code>/api/health</code> freezes for every other user. Async <code>bcrypt</code> offloads hashing to libuv&#39;s worker thread pool so the event loop stays responsive.</li>
  <li><strong>Why split the codebase into <code>routes &rarr; controllers &rarr; services &rarr; models</code> instead of writing Mongoose queries directly in <code>app.js</code>? (Ch.4)</strong><br /><em>Model answer:</em> Separating layers keeps HTTP concerns (status codes, headers, <code>req</code>/<code>res</code>) out of business logic. Both the JSON endpoint <code>GET /api/rooms</code> and the EJS page <code>GET /rooms</code> reuse <code>room.service.js</code>, and services can be unit-tested without spinning up Express.</li>
  <li><strong>You already check <code>Booking.findOne(...)</code> before creating a booking — why do you still need a partial unique index? (Ch.3 &amp; Ch.8)</strong><br /><em>Model answer:</em> <code>findOne</code> followed by <code>create</code> is a classic check-then-insert race condition: two concurrent requests can both read &ldquo;not found&rdquo; and insert two bookings for the same slot. The MongoDB partial unique index enforces uniqueness atomically at the database engine level for <code>status: &#39;CONFIRMED&#39;</code> rows while still letting a cancelled slot be re-booked.</li>
  <li><strong>Explain the exact difference between HTTP <code>401</code> and <code>403</code> in LabFlow, and why login returns the same message for bad email and bad password. (Ch.5)</strong><br /><em>Model answer:</em> <code>401 Unauthorized</code> means &ldquo;I do not know who you are&rdquo; (missing, malformed, or expired JWT). <code>403 Forbidden</code> means &ldquo;I verified your JWT, you are a valid <code>STUDENT</code>, but this route requires <code>ADMIN</code> or resource ownership.&rdquo; Login returns a uniform <code>401 Invalid credentials</code> so attackers cannot enumerate which emails are registered.</li>
  <li><strong>Can an attacker read or modify the payload inside your JWT? How does <code>jwt.verify()</code> differ from <code>jwt.decode()</code>? (Ch.5)</strong><br /><em>Model answer:</em> Yes, anyone can Base64URL-decode a JWT payload — which is why we never put passwords or secrets inside it. However, nobody can modify <code>role: &quot;STUDENT&quot;</code> to <code>&quot;ADMIN&quot;</code> without invalidating the HMAC signature. <code>jwt.decode()</code> only decodes without checking the signature (unsafe!), while <code>jwt.verify(token, secret)</code> checks both the signature and <code>exp</code> expiry.</li>
  <li><strong>How did the starter kit&#39;s <code>views/rooms.ejs</code> create a Stored XSS vulnerability, and how did you fix it? (Ch.4)</strong><br /><em>Model answer:</em> The starter used <code>&lt;%- room.name %&gt;</code>, which injects raw HTML straight into the browser DOM so any <code>&lt;script&gt;</code> tag stored in MongoDB executes for every visitor. Replacing it with <code>&lt;%= room.name %&gt;</code> HTML-escapes <code>&lt;</code>, <code>&gt;</code>, and quotes into harmless text entities.</li>
  <li><strong>Mongoose already validates schemas — why add Zod <code>.strict()</code> middleware on top? (Ch.3 &amp; Ch.8)</strong><br /><em>Model answer:</em> Boundary validation catches bad types, missing fields, NoSQL operator objects (like <code>{ &quot;&#36;ne&quot;: null }</code>), and mass-assignment attacks (like extra <code>role: &quot;ADMIN&quot;</code>) at the API door with clean <code>400</code> field-level messages before business logic or Mongoose runs.</li>
  <li><strong>If <code>curl</code> with <code>Origin: http://evil.example</code> still gets HTTP <code>200</code>, is your CORS middleware broken? (Ch.5 &amp; Ch.6)</strong><br /><em>Model answer:</em> No — that is exactly how CORS works. CORS is a browser security policy: because our middleware omits the <code>Access-Control-Allow-Origin</code> header for unknown origins, any browser running JavaScript on <code>evil.example</code> blocks the script from reading the response. Non-browser tools like <code>curl</code> ignore CORS, which is why sensitive routes rely on JWT auth, not CORS.</li>
  <li><strong>Why compute <code>/api/reports/room-usage</code> using <code>Booking.aggregate()</code> instead of fetching all bookings with <code>Booking.find()</code> and looping in Node? (Ch.8)</strong><br /><em>Model answer:</em> Fetching every booking transfers the entire collection over the network into Node&#39;s RAM and ties up the event loop. MongoDB&#39;s Aggregation Pipeline filters (<code>&#36;match</code>), groups (<code>&#36;group</code>), joins rooms (<code>&#36;lookup</code>), and sorts inside the database engine, sending back only a few compact summary documents.</li>
  <li><strong>What happens in production if you forget to set <code>JWT_SECRET</code> on Render or forget <code>app.set(&#39;trust proxy&#39;, 1)</code> behind nginx? (Ch.6 &amp; Ch.8)</strong><br /><em>Model answer:</em> Without fail-fast validation in <code>config/env.js</code>, the server would boot and pass <code>/api/health</code> while crashing with <code>500</code> on every login — a silent outage. With fail-fast, it exits immediately at deploy time so the host keeps the previous healthy version alive. Without <code>trust proxy</code> behind a reverse proxy, <code>req.ip</code> is the proxy&#39;s IP for every user, so one client&#39;s rate limit locks out everyone.</li>
  <li><strong>[Live troubleshooting] A teammate mounted <code>cors()</code> in <code>app.js</code> as shown below; <code>curl http://localhost:9999/api/rooms</code> returns <code>200</code>, but React on <code>http://localhost:5173</code> fails with this browser console error. Diagnose and fix it on the spot. (Ch.2 &amp; Ch.5)</strong>
    <pre><code class="language-text">// app.js snippet (BUGGY)
app.use('/api/rooms', roomRouter);
app.use(cors({ origin: 'http://localhost:5173' }));

// Browser console error on React (http://localhost:5173):
Access to fetch at 'http://localhost:9999/api/rooms' from origin 'http://localhost:5173'
has been blocked by CORS policy: Response to preflight request doesn't pass access control check:
No 'Access-Control-Allow-Origin' header is present on the requested resource.</code></pre>
    <em>Model answer:</em> Express executes middleware strictly top-to-bottom. Because <code>roomRouter</code> is registered <em>before</em> <code>cors()</code>, requests to <code>/api/rooms</code> hit the router and finish sending a response before <code>cors()</code> ever executes, so no <code>Access-Control-Allow-Origin</code> header is attached (<code>curl</code> ignores CORS, which is why it looked &ldquo;working&rdquo;). <strong>Fix:</strong> move <code>app.use(cors(...))</code> <em>above</em> all routers (right after <code>helmet()</code> and <code>morgan()</code>), and ensure unknown origins invoke <code>cb(null, false)</code> rather than throwing an error.</li>
  <li><strong>[Live troubleshooting] On an Express 4 PE exam machine, calling <code>GET /api/rooms/not-a-valid-objectid</code> either hangs Postman forever with the log below or returns a raw HTML <code>500</code> page instead of JSON <code>400</code>. Spot BOTH bugs in this code and fix them. (Ch.2, Ch.3 &amp; Ch.4)</strong>
    <pre><code class="language-text">// Buggy Express 4 route + error handler:
router.get('/:id', async (req, res) =&gt; {
  const room = await Room.findById(req.params.id);
  res.json(room);
});
function errorHandler(err, req, res) {
  res.status(err.statusCode || 500).json({ error: err.message });
}

// Server log on Express 4:
UnhandledPromiseRejectionWarning: CastError: Cast to ObjectId failed for value "not-a-valid-objectid"</code></pre>
    <em>Model answer:</em> Two bugs are colliding: (1) Express 5 automatically forwards rejected Promises from <code>async</code> handlers to <code>next(err)</code>, but <strong>Express 4 does not</strong> — so the Mongoose <code>CastError</code> becomes an unhandled rejection and the request hangs without ever reaching <code>errorHandler</code>. (2) Express identifies error middleware strictly by having <strong>4 parameters</strong> (<code>(err, req, res, next)</code>); omitting <code>next</code> makes Express skip <code>errorHandler</code> completely and render its default HTML <code>500</code> stack trace. <strong>Fix:</strong> wrap the handler with <code>wrapAsync</code> (or <code>try/catch</code> calling <code>next(err)</code>), restore all 4 parameters <code>(err, req, res, next)</code> in <code>errorHandler</code> mounted last, and map <code>err.name === &#39;CastError&#39;</code> to HTTP <code>400</code>.</li>
</ol>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">MVC + Service Layer</span><span class="v">Architectural split separating HTTP routing/controllers from pure business logic (services) and database schemas (models).</span></div>
  <div class="kv"><span class="k">Partial Unique Index</span><span class="v">A MongoDB unique index constrained by <code>partialFilterExpression</code> so uniqueness applies only to matching documents (e.g., <code>CONFIRMED</code> bookings).</span></div>
  <div class="kv"><span class="k">Population (<code>.populate()</code>)</span><span class="v">Mongoose query helper that resolves stored <code>ObjectId</code> references into embedded sub-documents from referenced collections.</span></div>
  <div class="kv"><span class="k">RBAC (Role-Based Access Control)</span><span class="v">Authorization model granting endpoint permissions based on verified user roles such as <code>STUDENT</code> vs <code>ADMIN</code> (<code>403 Forbidden</code> when denied).</span></div>
  <div class="kv"><span class="k">Boundary Validation</span><span class="v">Checking and sanitizing incoming payloads once at the route entrance (e.g., Zod <code>.strict()</code>) before data reaches services or models.</span></div>
  <div class="kv"><span class="k">Stored XSS</span><span class="v">Security flaw where unescaped database strings containing <code>&lt;script&gt;</code> are rendered as raw HTML (<code>&lt;%- %&gt;</code> in EJS) and execute in visitors&#39; browsers.</span></div>
  <div class="kv"><span class="k">Aggregation Pipeline</span><span class="v">Multi-stage MongoDB data-processing pipeline (<code>&#36;match</code>, <code>&#36;group</code>, <code>&#36;lookup</code>, <code>&#36;project</code>, <code>&#36;sort</code>) executed inside the database server.</span></div>
  <div class="kv"><span class="k">Fail-Fast Configuration</span><span class="v">Validating required environment variables at startup so a misconfigured deploy crashes immediately instead of failing unpredictably at runtime.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>You integrated every SDN302 skill into one cohesive backend (<strong>LabFlow API</strong>): Express 5 routing/middleware, Mongoose 9 schemas/population, MVC service layering, safe EJS SSR, bcrypt + JWT + RBAC, Multer file upload, React CORS, Zod <code>.strict()</code>, Helmet, rate limiting, partial unique indexes, and MongoDB Aggregation.</li>
  <li>For the <strong>85-minute Practical Exam</strong>, practice building the <code>[PE-01]..[PE-10]</code> slice from memory on port <code>9999</code>, testing each route right after writing it, and keeping your submission zip clean of <code>node_modules/</code>.</li>
  <li>For your <strong>Capstone Project &amp; SWP391</strong>, never skip the database-level partial unique index, fail-fast env check, or post-deploy smoke test — they are the exact boundaries separating a classroom demo from a system you can trust in production.</li>
  <li>Ready to go deeper after SDN302? Continue with <a href="/courses/nodejs">Node.js (Courses)</a>, <a href="/courses/mongodb">MongoDB (Courses)</a>, <a href="/courses/api-design">API &amp; System Design</a>, <a href="/courses/docker">Docker</a>, and follow the <a href="/roadmap/nodejs">Node.js Roadmap</a> or <a href="/roadmap/backend">Backend Roadmap</a>.</li>
</ul>
<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Express Official Guide — Error Handling</span><span class="lc-sub">How Express 5 catches rejected async handlers automatically and how 4-argument error middleware works.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/populate.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Mongoose Docs — Populate</span><span class="lc-sub">Field selection, referencing models with ref, and avoiding accidental leaks when populating user documents.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/manual/crud/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MongoDB Manual — CRUD Operations</span><span class="lc-sub">Reference for MongoDB 7 queries, indexes, and aggregation pipelines behind Mongoose models.</span></span>
</a>
<a class="link-card" href="https://ejs.co/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">EJS — Embedded JavaScript Templating</span><span class="lc-sub">Official tag reference distinguishing escaped output (&lt;%=) from raw unescaped output (&lt;%-).</span></span>
</a>
<a class="link-card" href="https://github.com/auth0/node-jsonwebtoken" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">node-jsonwebtoken (jsonwebtoken)</span><span class="lc-sub">Official README for jwt.sign, jwt.verify, expiration options, and error types.</span></span>
</a>
<a class="link-card" href="https://github.com/expressjs/multer" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Multer — Multipart File Upload Middleware</span><span class="lc-sub">diskStorage, fileFilter, fileSize limits, and MulterError codes in Express.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Dự án cuối khoá · Đề thi PE 85 phút &amp; Bản Project đầy đủ</span>
<h2>Xây trọn gói LabFlow API: từ đề thi thực hành PE 85 phút đến back-end Express 5 + MongoDB 7 chuẩn production</h2>
<p class="lead">Bài dự án cuối khoá này gom toàn bộ kiến thức SDN302 vào một sản phẩm hoàn chỉnh. Bạn sẽ tự tay xây <strong>LabFlow API</strong> — hệ thống back-end đặt phòng lab cho các toà nhà FPTU — đi từ bộ khởi đầu chạy được, tự chấm bằng bộ 16 ca kiểm thử nghiệm thu <code>node:test</code> trên MongoDB 7 thật, và luyện trả lời 12 câu hỏi bảo vệ (gồm 2 tình huống sửa sự cố tại chỗ) như buổi chấm SWP391 hay phỏng vấn OJT.</p>

<h3>🎬 Bối cảnh</h3>
<p>Bạn là lập trình viên back-end phụ trách dự án <strong>LabFlow</strong> — cổng đặt phòng lab cho các toà Alpha, Beta, Delta và Gamma (đúng đề tài xuyên suốt từ các lab trước tới đồ án SWP391). Trước đây bộ phận quản lý phòng lab ghi lịch đặt bằng file bảng tính, dẫn tới cảnh hai nhóm đặt trùng cùng một khung giờ ngay trước buổi demo, sinh viên sửa nhầm dữ liệu phòng không có quyền, và tên phòng chứa ký tự HTML làm hỏng trang danh sách nội bộ.</p>
<p>Trước mắt bạn có hai cột mốc giống hệt thực tế môn SDN302:</p>
<ul>
  <li><strong>Cột mốc 1 — Practical Exam (PE — thi thực hành tại lớp, 25%, 85 phút, điểm liệt &ge; 4/10)</strong>: giao một API Express + Mongoose chạy trên cổng <code>9999</code> với đủ CRUD, validation (kiểm tra hợp lệ), populate (điền dữ liệu tham chiếu), xác thực bcrypt + JWT, phân quyền vai trò và một trang EJS an toàn (ôn nhanh ở <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-final-exam-pe">Thể thức Practical Exam</a> và <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-7-1-exam-question-bank">Bài 7.1</a>).</li>
  <li><strong>Cột mốc 2 — Bản Project hoàn chỉnh (15%, 1–2 tuần)</strong>: gia cố chính API đó cho môi trường thật — tìm kiếm/lọc/phân trang, chống đặt trùng khung giờ khi hai request tới cùng lúc bằng partial unique index (chỉ mục duy nhất từng phần) của MongoDB, upload ảnh phòng bằng Multer, cấu hình CORS chặt cho React, kiểm dữ liệu ở ranh giới bằng Zod <code>.strict()</code>, giới hạn tần suất đăng nhập (rate limit), header bảo mật Helmet, báo cáo bằng MongoDB Aggregation Pipeline và quy trình triển khai (ôn ở <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-project-checklist">Checklist Project</a> và <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-2-production">Bài 8.2</a>).</li>
</ul>
<div class="note-ct">
  <p><strong>Liên hệ sự cố thật từ cuongthai.com:</strong> Mọi lớp bảo vệ trong đề này đều ứng với sự cố thật đã xảy ra trên <code>cuongthai.com</code> (kiến trúc Cloudflare &rarr; nginx &rarr; Docker Compose trên một VPS 6 GB RAM + Cloudflare R2): ngày <strong>02/07/2026</strong>, bản build cũ thiếu route <code>/api/v1/gifs</code> trả <code>404</code> (vì thế cần smoke-test sau deploy); ngày <strong>03/07/2026</strong>, lệch schema CSDL gây lỗi <code>500</code>; ngày <strong>10/10/2026</strong>, chạy dev/test bằng khoá R2 production làm sót 98 tệp rác trên bucket thật (vì thế phải tách tuyệt đối <code>.env</code> theo môi trường); và khi đứng sau chuỗi reverse proxy (máy chủ đại diện ngược) Cloudflare &rarr; nginx, cấu hình <code>trust proxy</code> quyết định bộ giới hạn tần suất đếm đúng IP hay khoá nhầm cả hệ thống.</p>
</div>
<p>Trước khi gõ dòng code đầu tiên, hãy giữ sáu liên tưởng đời thường này trong đầu — chúng giúp bạn giải thích rành mạch mọi câu hỏi bảo vệ:</p>
<ul>
  <li><strong>Middleware (phần mềm trung gian)</strong> = các trạm kiểm tra nối tiếp ở cổng toà nhà (bảo vệ &rarr; lễ tân &rarr; thang máy); trạm nào không trả lời mà cũng quên gọi <code>next()</code> thì khách đứng kẹt mãi.</li>
  <li><strong>Mongoose Schema (lược đồ)</strong> = mẫu đơn bắt buộc điền đúng ô — bỏ trống tên hay ghi số ghế âm là bị trả hồ sơ ngay trước khi cất vào tủ.</li>
  <li><strong>Populate (nạp dữ liệu tham chiếu)</strong> = tra sổ gốc để đổi mã phòng / mã sinh viên 24 ký tự hex thành tên phòng và email đọc được.</li>
  <li><strong>bcrypt</strong> = máy xay thịt một chiều — xay xong không ghép lại được mật khẩu cũ; khi đăng nhập, server lấy mật khẩu người dùng nhập đem xay lại theo cùng muối (salt) rồi so hai bản băm.</li>
  <li><strong>JWT (JSON Web Token — thẻ xác thực có chữ ký)</strong> = vé xem phim đóng dấu giáp lai — ai cầm vé cũng đọc được số ghế và giờ chiếu in trên vé, nhưng không ai sửa được <code>role</code> mà không làm rách con dấu chữ ký.</li>
  <li><strong>Partial unique index (chỉ mục duy nhất từng phần)</strong> = ổ khoá vật lý MongoDB khoá chặt bộ ba <code>(room, date, slot)</code> khi đơn đang <code>CONFIRMED</code>, nhưng mở khoá ngay khi đơn chuyển sang <code>CANCELLED</code> để người khác đặt lại.</li>
</ul>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Client &amp; Lớp biên</span><span class="lz-v">Ứng dụng React (CORS danh sách trắng), Postman / curl, trình duyệt (<code>GET /rooms</code>), hoặc reverse proxy (nginx / Render)</span></div>
  <div class="lz-layer"><span class="lz-k">2. Bảo mật &amp; Phân tích</span><span class="lz-v"><code>trust proxy</code> &rarr; <code>helmet()</code> &rarr; <code>morgan()</code> &rarr; <code>cors()</code> &rarr; <code>express.json()</code> &rarr; tệp tĩnh <code>/uploads</code></span></div>
  <div class="lz-layer"><span class="lz-k">3. Route &amp; Trạm gác</span><span class="lz-v"><code>requireAuth</code> (JWT 401), <code>requireRole(&#39;ADMIN&#39;)</code> (403), <code>loginLimiter</code> (429), <code>validateBody</code> (Zod strict 400), Multer upload</span></div>
  <div class="lz-layer"><span class="lz-k">4. Controller &amp; SSR</span><span class="lz-v">Tầng chuyển tiếp mỏng: lấy dữ liệu từ <code>req</code>, gọi service, trả đúng mã HTTP / header <code>Location</code>, hoặc render trang EJS đã thoát ký tự</span></div>
  <div class="lz-layer"><span class="lz-k">5. Service (Nghiệp vụ)</span><span class="lz-v">Chứa luật nghiệp vụ thuần (không đụng <code>req</code>/<code>res</code>): băm bcrypt, chặn đặt trùng/bảo trì, kiểm chủ đơn, xoá ảnh cũ, aggregation</span></div>
  <div class="lz-layer"><span class="lz-k">6. Model &amp; MongoDB 7</span><span class="lz-v">Schema Mongoose 9 (<code>User</code>, <code>Room</code>, <code>Booking</code>), <code>select: false</code> ẩn mật khẩu, index <code>IXSCAN</code> cho email, partial unique index chống trùng lịch</span></div>
</div>

<h3>📋 Đặc tả yêu cầu</h3>
<p>Mỗi yêu cầu bên dưới đều ghi rõ <strong>(Chương X)</strong> kèm liên kết bài học và lab tương ứng để bạn biết ngay cần ôn lại ở đâu.</p>
<h4>1. Mô hình dữ liệu (Chương 3 — <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-2-mongoose">Bài 3.2</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-lab-3">Lab 3</a> &amp; Chương 8 — <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-8-2-production">Bài 8.2</a>)</h4>
<ul>
  <li><strong>User</strong>: <code>name</code> (String, bắt buộc, <code>trim</code>, 2–80 ký tự), <code>email</code> (String, bắt buộc, <code>unique: true</code>, <code>index: true</code>, <code>lowercase</code>, <code>trim</code>), <code>password</code> (String, bắt buộc, <code>select: false</code> — mặc định ẩn khỏi mọi truy vấn trừ khi gọi rõ <code>.select(&#39;+password&#39;)</code>), <code>role</code> (enum <code>[&#39;STUDENT&#39;, &#39;ADMIN&#39;]</code>, mặc định <code>&#39;STUDENT&#39;</code>), <code>{ timestamps: true }</code>.</li>
  <li><strong>Room</strong>: <code>code</code> (String, bắt buộc, <code>unique: true</code>, <code>uppercase</code>, <code>trim</code>), <code>name</code> (String, bắt buộc, <code>trim</code>, 2–120 ký tự), <code>building</code> (enum <code>[&#39;Alpha&#39;, &#39;Beta&#39;, &#39;Delta&#39;, &#39;Gamma&#39;]</code>), <code>seats</code> (Number, bắt buộc, <code>min: 1</code>, <code>max: 200</code>), <code>status</code> (enum <code>[&#39;ACTIVE&#39;, &#39;MAINTENANCE&#39;]</code>, mặc định <code>&#39;ACTIVE&#39;</code>), <code>equipment</code> (mảng String), <code>imageUrl</code> (String, mặc định <code>null</code>), compound index <code>{ building: 1, status: 1, seats: -1 }</code>.</li>
  <li><strong>Booking</strong>: <code>room</code> (ObjectId, <code>ref: &#39;Room&#39;</code>, bắt buộc), <code>user</code> (ObjectId, <code>ref: &#39;User&#39;</code>, bắt buộc), <code>date</code> (String đúng định dạng <code>YYYY-MM-DD</code>), <code>slot</code> (số nguyên <code>1..6</code> ứng với 6 slot/ngày ở FPTU), <code>purpose</code> (String, bắt buộc, 3–200 ký tự), <code>status</code> (enum <code>[&#39;CONFIRMED&#39;, &#39;CANCELLED&#39;]</code>, mặc định <code>&#39;CONFIRMED&#39;</code>), kèm <strong>partial unique index</strong> trên <code>{ room: 1, date: 1, slot: 1 }</code> với <code>{ unique: true, partialFilterExpression: { status: &#39;CONFIRMED&#39; } }</code>.</li>
</ul>

<h4>2. Hợp đồng Endpoint REST API &amp; SSR (Chương 2, 3, 4, 5, 8)</h4>
<table>
  <thead>
    <tr><th>Endpoint</th><th>Quyền truy cập</th><th>Hành vi &amp; Mã trạng thái HTTP</th><th>Chương</th></tr>
  </thead>
  <tbody>
    <tr><td><code>GET /api/health</code></td><td>Công khai</td><td><code>200</code> trả <code>{ status: &quot;ok&quot;, service: &quot;labflow-capstone&quot;, db: &quot;connected&quot;|&quot;disconnected&quot; }</code></td><td>Ch.1, Ch.6</td></tr>
    <tr><td><code>POST /api/auth/register</code></td><td>Công khai</td><td>Kiểm body bằng Zod <code>.strict()</code> (<code>name, email, password</code>); băm mật khẩu bằng <code>bcrypt</code> (cost 10); luôn ép <code>role: &quot;STUDENT&quot;</code>; trả <code>201</code> không kèm <code>password</code>; <code>400</code> sai/thừa trường; <code>409</code> trùng email</td><td>Ch.5, Ch.8</td></tr>
    <tr><td><code>POST /api/auth/login</code></td><td>Công khai + Rate Limit</td><td>So mật khẩu bằng <code>await bcrypt.compare</code>; trả <code>200 { token, user }</code> không kèm <code>password</code>; trả đồng nhất <code>401 { error: &quot;Invalid credentials&quot; }</code> cho cả sai email lẫn sai mật khẩu; <code>429</code> khi vượt <code>LOGIN_RATE_LIMIT_MAX</code> lần/phút</td><td>Ch.5, Ch.8</td></tr>
    <tr><td><code>GET /api/auth/me</code></td><td>Đã đăng nhập</td><td>Trả hồ sơ người dùng hiện tại không có <code>password</code> (<code>200</code>); <code>401</code> nếu thiếu/sai token</td><td>Ch.5</td></tr>
    <tr><td><code>GET /api/rooms</code></td><td>Công khai</td><td>Hỗ trợ <code>?q=</code> (tìm trên <code>code</code>/<code>name</code> đã thoát ký tự regex), <code>?building=</code>, <code>?status=</code>, <code>?minSeats=</code>, <code>?sort=</code> (theo danh sách cho phép), <code>?page=</code>, <code>?limit=</code>; trả <code>200 { items, page, limit, total, totalPages }</code></td><td>Ch.2, Ch.3, Ch.4</td></tr>
    <tr><td><code>GET /api/rooms/:id</code></td><td>Công khai</td><td><code>200</code> thông tin phòng; <code>400</code> sai định dạng ObjectId (<code>CastError</code>); <code>404</code> không tìm thấy</td><td>Ch.3, Ch.4</td></tr>
    <tr><td><code>POST /api/rooms</code></td><td><code>ADMIN</code></td><td>Zod <code>.strict()</code>; trả <code>201</code> kèm header <code>Location: /api/rooms/&lt;id&gt;</code>; <code>400</code> sai; <code>401</code>/<code>403</code>; <code>409</code> trùng <code>code</code></td><td>Ch.3, Ch.4, Ch.5</td></tr>
    <tr><td><code>PUT /api/rooms/:id</code></td><td><code>ADMIN</code></td><td>Cập nhật với <code>{ runValidators: true, returnDocument: &#39;after&#39; }</code>; trả <code>200</code> bản ghi mới sau cập nhật; <code>400</code>/<code>401</code>/<code>403</code>/<code>404</code>/<code>409</code></td><td>Ch.3, Ch.4, Ch.5</td></tr>
    <tr><td><code>DELETE /api/rooms/:id</code></td><td><code>ADMIN</code></td><td>Xoá phòng và dọn ảnh đã upload trên đĩa (nếu có); trả <code>204 No Content</code> (body rỗng); <code>400</code>/<code>401</code>/<code>403</code>/<code>404</code></td><td>Ch.4, Ch.5</td></tr>
    <tr><td><code>POST /api/rooms/:id/image</code></td><td><code>ADMIN</code></td><td>Multer <code>upload.single(&#39;image&#39;)</code> chỉ nhận PNG/JPEG/WebP &le; 512 KB, đổi tên bằng UUID vào <code>uploads/</code> và phát tĩnh tại <code>/uploads/...</code>; trả <code>200</code> phòng đã cập nhật; <code>400</code> sai định dạng/thiếu tệp; <code>413</code> vượt 512 KB</td><td>Ch.5</td></tr>
    <tr><td><code>GET /rooms</code></td><td>Công khai (SSR)</td><td>Render <code>views/rooms.ejs</code> từ dữ liệu <code>.lean()</code>, hỗ trợ lọc <code>?building=</code>, thoát toàn bộ dữ liệu bằng <code>&lt;%= ... %&gt;</code> để chặn Stored XSS</td><td>Ch.4</td></tr>
    <tr><td><code>GET /api/bookings</code></td><td>Đã đăng nhập</td><td><code>STUDENT</code> chỉ thấy đơn của mình; <code>ADMIN</code> thấy mọi đơn; hỗ trợ <code>?date=</code> &amp; <code>?status=</code>; luôn <code>.populate()</code> trường <code>room</code> và <code>user</code> mà tuyệt đối không lộ <code>user.password</code></td><td>Ch.3, Ch.5</td></tr>
    <tr><td><code>POST /api/bookings</code></td><td>Đã đăng nhập</td><td>Lấy chủ đơn từ JWT (<code>req.user.id</code>), bỏ qua mọi trường lạ; chặn phòng không tồn tại (<code>404</code>), phòng <code>MAINTENANCE</code> (<code>409</code>), hoặc trùng slot <code>CONFIRMED</code> (<code>409</code> — kể cả khi hai request gửi đồng thời nhờ partial unique index); trả <code>201</code> đơn đã populate</td><td>Ch.3, Ch.4, Ch.5, Ch.8</td></tr>
    <tr><td><code>PATCH /api/bookings/:id/cancel</code></td><td>Chủ đơn hoặc <code>ADMIN</code></td><td>Kiểm quyền sở hữu (<code>403</code> nếu sinh viên khác huỷ hộ); chặn huỷ lại đơn đã huỷ (<code>409</code>); đổi <code>status: &quot;CANCELLED&quot;</code> để trả lại khung giờ cho người khác đặt</td><td>Ch.4, Ch.5</td></tr>
    <tr><td><code>GET /api/reports/room-usage</code></td><td><code>ADMIN</code></td><td>MongoDB Aggregation Pipeline (<code>$match</code> CONFIRMED &rarr; <code>$group</code> &rarr; <code>$lookup</code> sang <code>rooms</code> &rarr; <code>$unwind</code> &rarr; <code>$project</code> &rarr; <code>$sort</code>) thống kê số lượt đặt xác nhận và số ngày hoạt động mỗi phòng</td><td>Ch.8</td></tr>
  </tbody>
</table>

<h4>3. Yêu cầu phi chức năng, bảo mật &amp; Góc kẻ xấu (Chương 1, 2, 5, 6, 8)</h4>
<ul>
  <li><strong>Cấu hình fail-fast (chết sớm ngay khi thiếu cấu hình)</strong> (Ch.6 &amp; Ch.8 — <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-6-1-react-deploy">Bài 6.1</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-lab-6">Lab 6</a>): <code>config/env.js</code> phải ném lỗi ngay lúc khởi động nếu thiếu <code>MONGODB_URI</code> hoặc <code>JWT_SECRET</code> (&lt; 16 ký tự). Tuyệt đối không commit <code>.env</code>; luôn có <code>.env.example</code>.</li>
  <li><strong>Error handler 4 tham số tập trung &amp; JSON 404</strong> (Ch.2 &amp; Ch.4 — <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-2-middleware">Bài 2.2</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-1-rest-mvc">Bài 4.1</a>): trên Express 5 dùng <code>app.use((req, res) =&gt; ...)</code> thay vì <code>app.all(&#39;*&#39;, ...)</code> (Express 5 ném lỗi ngay lúc khai báo dấu <code>*</code> không đặt tên). Ánh xạ JSON hỏng, <code>CastError</code>, <code>ValidationError</code>, <code>MulterError</code> và mã trùng <code>11000</code> về đúng mã HTTP; ẩn stack trace khi <code>NODE_ENV=production</code>.</li>
  <li><strong>Bốn đòn tấn công thực tế hệ thống của bạn phải chặn đứng</strong>:
    <ul>
      <li><em>Leo thang đặc quyền / mass assignment (gán hàng loạt trường lạ)</em>: gửi kèm <code>{ &quot;role&quot;: &quot;ADMIN&quot; }</code> khi đăng ký &rarr; bị Zod <code>.strict()</code> chặn <code>400</code> ngay cửa, đồng thời <code>auth.service.js</code> luôn gán cứng <code>role: &#39;STUDENT&#39;</code>.</li>
      <li><em>Stored XSS (chèn mã độc lưu trong CSDL)</em>: tạo phòng có tên <code>Lab &lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;</code> rồi mở <code>GET /rooms</code> &rarr; bị <code>&lt;%= room.name %&gt;</code> thoát thành ký tự thường vô hại.</li>
      <li><em>Đua đồng thời đặt trùng lịch (race condition)</em>: bắn song song 2 request <code>POST /api/bookings</code> vào cùng <code>(room, date, slot)</code> &rarr; partial unique index ở MongoDB đảm bảo đúng một request nhận <code>201</code> và request kia nhận <code>409</code>.</li>
      <li><em>Upload tệp độc hại &amp; brute-force (dò mật khẩu liên tục)</em>: upload <code>shell.txt</code> hoặc tệp 600 KB &rarr; chặn <code>400</code>/<code>413</code>; bắn dồn dập <code>/api/auth/login</code> &rarr; chặn <code>429</code>.</li>
    </ul>
  </li>
</ul>

<h4>4. Dữ liệu mẫu khởi tạo</h4>
<p>Chạy <code>npm run seed</code> sẽ đưa CSDL về trạng thái chuẩn: 2 tài khoản (<code>admin@labflow.edu.vn</code> / <code>Admin@12345</code> và <code>student@labflow.edu.vn</code> / <code>Student@12345</code>, đều băm bằng <code>bcrypt</code> cost 10), 4 phòng lab (<code>AL-301</code> Alpha 40 ghế ACTIVE, <code>AL-302</code> Alpha 30 ghế ACTIVE, <code>BE-204</code> Beta 25 ghế ACTIVE, <code>DE-102</code> Delta 20 ghế MAINTENANCE) và 2 đơn đặt phòng <code>CONFIRMED</code> của sinh viên.</p>

<h3>⏱ Thể thức làm bài</h3>
<p>Bạn luyện dự án này theo <strong>hai thể thức</strong> tuỳ mục tiêu ôn thi PE hay làm bài tập lớn nộp nhóm / đưa vào CV.</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Thể thức A — Thi thực hành PE (85 phút)</th><th>Thể thức B — Bản Project đầy đủ (1–2 tuần)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mục tiêu</strong></td><td>Qua chắc cổng điểm liệt &ge; 4/10 và đạt 8–9/10 dưới áp lực phòng thi không tra cứu</td><td>Hoàn thiện back-end chuẩn SWP391 / CV vượt trọn 16/16 ca kiểm thử nghiệm thu</td></tr>
    <tr><td><strong>Phạm vi bắt buộc</strong></td><td><strong>Cốt lõi Mốc 1–5</strong> — 10 ca <code>[PE-01]</code> đến <code>[PE-10]</code>: cấu hình cổng <code>9999</code>, 3 model Mongoose, bcrypt + JWT + RBAC, CRUD Rooms (201/200/204/400/404/409), tạo Bookings + populate + chặn trùng lịch, trang EJS <code>/rooms</code> an toàn, JSON 404 + error handler. <em>Trong 85 phút PE, bạn KHÔNG cần làm Mốc 6 (<code>helmet</code>, <code>express-rate-limit</code>, <code>trust proxy</code>, upload Multer, Aggregation) hay <code>[PRO-11]..[PRO-16]</code>.</em></td><td>Toàn bộ Thể thức A <strong>cộng thêm</strong> Mốc 6 và 6 ca <code>[PRO-11]</code> đến <code>[PRO-16]</code>: tìm kiếm/lọc/sắp xếp/phân trang, huỷ đơn theo quyền sở hữu + trả slot, partial unique index chống đua đồng thời, Multer upload + <code>/uploads</code>, CORS React + Helmet + <code>trust proxy</code>, Zod <code>.strict()</code>, Aggregation report, rate limit đăng nhập và triển khai</td></tr>
    <tr><td><strong>Quy tắc nộp bài</strong></td><td>Nén file nộp <strong>KHÔNG</strong> kèm <code>node_modules/</code> (chỉ giữ hoặc bỏ <code>.env</code> đúng theo yêu cầu giấy đề thi offline; với Git thì TUYỆT ĐỐI không commit <code>.env</code>!). Chạy cổng <code>9999</code></td><td>Repo Git sạch với <code>.gitignore</code> chặn <code>node_modules/</code>, <code>.env</code> và tệp đã upload; link chạy thật trên Render/Railway + Atlas qua smoke-test <code>curl -sf /api/health</code> (<code>200</code>); và bộ Postman xuất sẵn (<code>labflow-capstone.postman_collection.json</code> + environment) đủ 15 endpoint kèm kịch bản <code>pm.test(...)</code> chạy xanh cả 16 ca tương đương <code>[PE-01]..[PRO-16]</code></td></tr>
    <tr><td><strong>Lưu ý Express 4 vs 5</strong></td><td>Khoá học chạy Express 5.3 + Mongoose 9.11.4. Nhiều lớp FPTU thi PE trên Express 4 (Express Generator): hãy bọc mọi handler <code>async</code> bằng <code>wrapAsync</code> để code chạy trơn trên <strong>cả hai</strong> bản</td><td>Giữ Express 5.3 + Mongoose 9.11.4; dùng <code>returnDocument: &#39;after&#39;</code> thay cho <code>new: true</code> đã bị cảnh báo lỗi thời</td></tr>
  </tbody>
</table>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">0–10 phút</span><span class="lz-t">Dựng khung chạy được</span><span class="lz-d">Nối Mongoose, gắn <code>express.json()</code>, <code>/api/health</code>, <code>errorHandler</code> 4 tham số, xác nhận cổng 9999 trả <code>200</code>.</span></div>
  <div class="lz-step"><span class="lz-k">10–35 phút</span><span class="lz-t">Model + Auth &amp; RBAC</span><span class="lz-d">Hoàn thiện schema <code>User</code>/<code>Room</code>/<code>Booking</code>, viết <code>register</code>, <code>login</code>, <code>requireAuth</code>, <code>requireRole</code>, test ngay từng route.</span></div>
  <div class="lz-step"><span class="lz-k">35–65 phút</span><span class="lz-t">Rooms, Bookings &amp; EJS</span><span class="lz-d">Code CRUD Rooms (201/400/404/409/204), tạo Bookings + <code>.populate()</code> + chặn trùng lịch, và trang EJS <code>GET /rooms</code> đã thoát XSS.</span></div>
  <div class="lz-step"><span class="lz-k">65–85 phút</span><span class="lz-t">Kiểm thử &amp; dọn bài nộp</span><span class="lz-d">Chạy trọn <code>[PE-01]..[PE-10]</code>, soát kỹ không rò <code>password</code> hay <code>CastError</code> 500, xoá <code>node_modules/</code> trước khi nén nộp.</span></div>
</div>

<h3>🧰 Bộ khởi đầu</h3>
<p><strong>Yêu cầu máy cá nhân:</strong> Node.js 22 LTS trở lên (máy soạn đo trên macOS arm64, Node v26.8.1, MongoDB 7.0.48), một MongoDB 7 đang chạy (MongoDB Community Server cài máy, lệnh <code>docker run -d --name sdn-mongo -p 127.0.0.1:27017:27017 mongo:7</code>, hoặc MongoDB Atlas gói miễn phí), và Postman hoặc <code>curl</code>. Nếu dùng Windows, hãy chạy khối lệnh bash bên dưới trong <strong>Git Bash</strong> hoặc <strong>WSL</strong> (Command Prompt và PowerShell không hỗ trợ cú pháp heredoc).</p>
<p><em>Ghi chú cổng chạy:</em> Mọi lệnh trong bài viết theo cổng của bạn là <code>9999</code> và MongoDB <code>27017</code>; trên máy soạn, toàn bộ kết quả được chạy thật ở cổng tạm tách biệt nhưng giữ nguyên 100% route, dữ liệu và phép kiểm.</p>
<p>Mở terminal ở một thư mục trống và chạy trọn khối lệnh bash dưới đây để tự dựng đầy đủ 14 tệp của bộ khởi đầu (bao gồm sẵn bộ 16 ca kiểm thử nghiệm thu):</p>
<pre><code class="language-bash">mkdir -p labflow-capstone/{config,models,middlewares,views,uploads,test}
cd labflow-capstone

cat &gt; package.json &lt;&lt; 'EOF'
{
  "name": "labflow-capstone",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "start": "node server.js",
    "seed": "node seed.js",
    "test": "node --test --test-reporter=spec test/acceptance.test.mjs"
  },
  "dependencies": {
    "bcrypt": "^6.0.0",
    "cors": "^2.8.6",
    "dotenv": "^18.0.9",
    "ejs": "^7.0.2",
    "express": "^5.3.0",
    "express-rate-limit": "^8.7.3",
    "helmet": "^8.3.0",
    "jsonwebtoken": "^9.0.3",
    "mongoose": "^9.11.4",
    "morgan": "^1.12.1",
    "multer": "^2.5.0",
    "zod": "^4.6.7"
  }
}
EOF

cat &gt; .env.example &lt;&lt; 'EOF'
PORT=9999
MONGODB_URI=mongodb://127.0.0.1:27017/labflow_capstone
JWT_SECRET=replace-with-a-random-secret-at-least-32-chars
CORS_ORIGINS=http://localhost:5173
LOGIN_RATE_LIMIT_MAX=10
NODE_ENV=development
EOF

cat &gt; .gitignore &lt;&lt; 'EOF'
node_modules/
.env
uploads/*
!uploads/.gitkeep
EOF

: &gt; uploads/.gitkeep

cat &gt; config/env.js &lt;&lt; 'EOF'
require('dotenv').config();

function loadConfig(env = process.env) {
  // TODO (Ch.6 &amp; Ch.8): fail-fast if MONGODB_URI or JWT_SECRET (&lt; 16 chars) is missing
  return {
    port: Number(env.PORT || 9999),
    mongodbUri: env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_capstone',
    jwtSecret: env.JWT_SECRET || '',
    corsOrigins: (env.CORS_ORIGINS || 'http://localhost:5173')
      .split(',')
      .map((s) =&gt; s.trim())
      .filter(Boolean),
    loginRateLimitMax: Number(env.LOGIN_RATE_LIMIT_MAX || 10),
    nodeEnv: env.NODE_ENV || 'development',
  };
}

module.exports = { loadConfig };
EOF

cat &gt; models/User.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

// TODO (Ch.3 &amp; Ch.5): enforce unique/lowercase/index on email, select: false on password, enum ['STUDENT', 'ADMIN'] on role
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true },
    password: { type: String, required: true },
    role: { type: String, default: 'STUDENT' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
EOF

cat &gt; models/Room.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

// TODO (Ch.3): enforce unique/uppercase on code, min 1 / max 200 on seats, enum ['ACTIVE', 'MAINTENANCE'] on status
const roomSchema = new mongoose.Schema(
  {
    code: { type: String, required: true },
    name: { type: String, required: true },
    building: { type: String, required: true },
    seats: { type: Number, required: true },
    status: { type: String, default: 'ACTIVE' },
    equipment: { type: [String], default: [] },
    imageUrl: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
EOF

cat &gt; models/Booking.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

// TODO (Ch.3 &amp; Ch.8): add ref: 'Room' and ref: 'User', validate date (YYYY-MM-DD), slot (1..6), purpose,
// and add compound partial unique index on (room, date, slot) where status === 'CONFIRMED'
const bookingSchema = new mongoose.Schema(
  {
    room: { type: mongoose.Schema.Types.ObjectId, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, required: true },
    date: { type: String, required: true },
    slot: { type: Number, required: true },
    purpose: { type: String, required: true },
    status: { type: String, default: 'CONFIRMED' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
EOF

cat &gt; middlewares/errorHandler.js &lt;&lt; 'EOF'
// TODO (Ch.2, Ch.3, Ch.4, Ch.5, Ch.8): map ValidationError/CastError/SyntaxError (400),
// duplicate key 11000 (409), MulterError (413/400), AppError (err.statusCode), and hide stack in production.
function errorHandler(err, req, res, next) {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
}

module.exports = { errorHandler };
EOF

cat &gt; views/rooms.ejs &lt;&lt; 'EOF'
&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8" /&gt;
  &lt;title&gt;LabFlow Rooms&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;LabFlow — Campus Lab Rooms&lt;/h1&gt;
  &lt;!-- TODO (Ch.4): fix Stored XSS below (replace raw output with escaped EJS tag) and show seats/status/image --&gt;
  &lt;ul&gt;
    &lt;% rooms.forEach(function (room) { %&gt;
      &lt;li&gt;&lt;strong&gt;&lt;%= room.code %&gt;&lt;/strong&gt; — &lt;%- room.name %&gt; (&lt;%= room.building %&gt;)&lt;/li&gt;
    &lt;% }) %&gt;
  &lt;/ul&gt;
&lt;/body&gt;
&lt;/html&gt;
EOF

cat &gt; app.js &lt;&lt; 'EOF'
const path = require('node:path');
const express = require('express');
const mongoose = require('mongoose');
const Room = require('./models/Room');
const { errorHandler } = require('./middlewares/errorHandler');

function createApp(config) {
  const app = express();

  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));

  // TODO (Ch.5, Ch.6, Ch.8): add trust proxy, helmet(), morgan(), CORS whitelist, static /uploads
  app.use(express.json());

  app.get('/api/health', (req, res) =&gt; {
    const db = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    res.json({ status: 'ok', service: 'labflow-capstone', db });
  });

  // Starter stub — TODO (Ch.4): split into routes/controllers/services, add search/filter/sort/pagination
  app.get('/api/rooms', async (req, res) =&gt; {
    const rooms = await Room.find().lean();
    res.json({ items: rooms });
  });

  // Starter bug — TODO (Ch.3 &amp; Ch.5): protect with requireAuth + requireRole('ADMIN'), validate body, runValidators + returnDocument:'after'
  app.put('/api/rooms/:id', async (req, res) =&gt; {
    const updated = await Room.findByIdAndUpdate(req.params.id, req.body);
    res.json(updated);
  });

  // Starter EJS page — TODO (Ch.4): filter by ?building= and fix XSS in views/rooms.ejs
  app.get('/rooms', async (req, res) =&gt; {
    const rooms = await Room.find().sort({ code: 1 }).lean();
    res.render('rooms', { rooms, selectedBuilding: '' });
  });

  // TODO (Ch.5): mount /api/auth (register, login with rate-limit, me)
  // TODO (Ch.3, Ch.4, Ch.5): complete /api/rooms (GET /:id, POST, PUT, DELETE, POST /:id/image with Multer)
  // TODO (Ch.3, Ch.4, Ch.5): mount /api/bookings (GET with populate, POST anti-overlap, PATCH /:id/cancel)
  // TODO (Ch.8): mount /api/reports/room-usage (Aggregation Pipeline)
  // TODO (Ch.2): add JSON 404 fallback before errorHandler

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
  await mongoose.connect(config.mongodbUri);

  // TODO (Ch.8): call syncIndexes() on User, Room, Booking after connecting

  const app = createApp(config);
  const server = app.listen(config.port, () =&gt; {
    console.log(&#96;LabFlow Capstone API listening on port &#36;{config.port}&#96;);
  });

  const shutdown = async () =&gt; {
    server.close(async () =&gt; {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

start().catch((err) =&gt; {
  console.error('Startup failed:', err.message);
  process.exit(1);
});
EOF

cat &gt; seed.js &lt;&lt; 'EOF'
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const { loadConfig } = require('./config/env');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

async function seed() {
  const config = loadConfig();
  await mongoose.connect(config.mongodbUri);

  await Promise.all([
    Booking.deleteMany({}),
    Room.deleteMany({}),
    User.deleteMany({}),
  ]);

  const [adminHash, studentHash] = await Promise.all([
    bcrypt.hash('Admin@12345', 10),
    bcrypt.hash('Student@12345', 10),
  ]);

  const [, student] = await User.create([
    { name: 'Lab Admin', email: 'admin@labflow.edu.vn', password: adminHash, role: 'ADMIN' },
    { name: 'Cuong Student', email: 'student@labflow.edu.vn', password: studentHash, role: 'STUDENT' },
  ]);

  const rooms = await Room.create([
    { code: 'AL-301', name: 'AI &amp; Data Lab', building: 'Alpha', seats: 40, status: 'ACTIVE', equipment: ['GPU PC', 'Projector'] },
    { code: 'AL-302', name: 'IoT Hardware Lab', building: 'Alpha', seats: 30, status: 'ACTIVE', equipment: ['Oscilloscope', 'ESP32 Kit'] },
    { code: 'BE-204', name: 'Software Engineering Studio', building: 'Beta', seats: 25, status: 'ACTIVE', equipment: ['Smart Board'] },
    { code: 'DE-102', name: 'Network Security Lab', building: 'Delta', seats: 20, status: 'MAINTENANCE', equipment: ['Cisco Switch'] },
  ]);

  await Booking.create([
    { room: rooms[0]._id, user: student._id, date: '2026-12-20', slot: 1, purpose: 'SDN302 PE rehearsal', status: 'CONFIRMED' },
    { room: rooms[2]._id, user: student._id, date: '2026-12-20', slot: 2, purpose: 'SWP391 sprint demo', status: 'CONFIRMED' },
  ]);

  console.log(&#96;Seeded users=&#36;{await User.countDocuments()} rooms=&#36;{await Room.countDocuments()} bookings=&#36;{await Booking.countDocuments()}&#96;);
  await mongoose.disconnect();
}

seed().catch((err) =&gt; {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
EOF

cat &gt; test/acceptance.test.mjs &lt;&lt; 'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:9999';
const ALLOWED_ORIGIN = process.env.CORS_TEST_ORIGIN || 'http://localhost:5173';
const RATE_LIMIT_MAX = Number(process.env.LOGIN_RATE_LIMIT_MAX || 10);

const TINY_PNG = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489' +
    '0000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
  'hex'
);

async function api(path, options = {}) {
  const { token, headers = {}, body, ...rest } = options;
  const reqHeaders = { ...headers };
  if (token) reqHeaders.Authorization = &#96;Bearer &#36;{token}&#96;;
  let payload = body;
  if (body &amp;&amp; typeof body === 'object' &amp;&amp; !(body instanceof FormData)) {
    reqHeaders['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const res = await fetch(&#96;&#36;{BASE}&#36;{path}&#96;, { ...rest, headers: reqHeaders, body: payload });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  return { status: res.status, headers: res.headers, text, json };
}

const tokenCache = new Map();
const suiteIp = &#96;198.18.&#36;{crypto.randomInt(1, 120)}.&#36;{crypto.randomInt(1, 250)}&#96;;

async function loginAs(email, password) {
  const key = &#96;&#36;{email}:&#36;{password}&#96;;
  if (tokenCache.has(key)) return tokenCache.get(key);
  const res = await api('/api/auth/login', {
    method: 'POST',
    headers: { 'X-Forwarded-For': suiteIp },
    body: { email, password },
  });
  assert.equal(res.status, 200, &#96;Expected login 200 for &#36;{email}, got &#36;{res.status}: &#36;{res.text}&#96;);
  assert.ok(res.json?.token, 'Login response must include token');
  tokenCache.set(key, res.json);
  return res.json;
}

const tag = String(Date.now()).slice(-6);

// =========================================================================
// SUITE 1: CORE PRACTICAL EXAM (PE — 85 min minimum &amp; core CRUD/Auth/EJS)
// =========================================================================

test('[PE-01] GET /api/health returns 200 with connected DB', async () =&gt; {
  const res = await api('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.json?.status, 'ok');
  assert.equal(res.json?.db, 'connected');
});

test('[PE-02] POST /api/auth/register forces STUDENT role, hides password, rejects duplicate 409', async () =&gt; {
  const email = &#96;new.student.&#36;{tag}@labflow.edu.vn&#96;;
  const r1 = await api('/api/auth/register', {
    method: 'POST',
    body: { name: 'New Student', email, password: 'Password@123' },
  });
  assert.equal(r1.status, 201, &#96;Expected 201, got &#36;{r1.status}: &#36;{r1.text}&#96;);
  assert.equal(r1.json?.role, 'STUDENT');
  assert.equal(r1.json?.password, undefined, 'Register response must not expose password');

  const rDup = await api('/api/auth/register', {
    method: 'POST',
    body: { name: 'Duplicate Student', email, password: 'Password@123' },
  });
  assert.equal(rDup.status, 409, &#96;Duplicate email must return 409, got &#36;{rDup.status}&#96;);
});

test('[PE-03] POST /api/auth/login returns JWT and uniform 401 for wrong password or unknown email', async () =&gt; {
  const ok = await loginAs('student@labflow.edu.vn', 'Student@12345');
  assert.equal(ok.token.split('.').length, 3);
  assert.equal(ok.user?.password, undefined);

  const me = await api('/api/auth/me', { token: ok.token });
  assert.equal(me.status, 200);
  assert.equal(me.json?.email, 'student@labflow.edu.vn');
  assert.equal(me.json?.password, undefined);

  const badPass = await api('/api/auth/login', {
    method: 'POST',
    headers: { 'X-Forwarded-For': suiteIp },
    body: { email: 'student@labflow.edu.vn', password: 'WrongPassword!' },
  });
  const badEmail = await api('/api/auth/login', {
    method: 'POST',
    headers: { 'X-Forwarded-For': suiteIp },
    body: { email: 'ghost@labflow.edu.vn', password: 'WrongPassword!' },
  });
  assert.equal(badPass.status, 401);
  assert.equal(badEmail.status, 401);
  assert.equal(badPass.json?.error, badEmail.json?.error, 'Error message must be uniform to prevent user enumeration');
});

test('[PE-04] Protected routes reject missing/tampered JWT (401) and STUDENT on ADMIN route (403)', async () =&gt; {
  const noAuth = await api('/api/bookings');
  assert.equal(noAuth.status, 401);

  const fakeJwt = await api('/api/bookings', { token: ['eyJhbGciOiJIUzI1NiJ9', 'eyJzdWIiOiIxMjMifQ', 'invalid'].join('.') });
  assert.equal(fakeJwt.status, 401);

  const student = await loginAs('student@labflow.edu.vn', 'Student@12345');
  const forbidden = await api('/api/rooms', {
    method: 'POST',
    token: student.token,
    body: { code: &#96;ST-&#36;{tag}&#96;, name: 'Blocked Room', building: 'Alpha', seats: 20 },
  });
  assert.equal(forbidden.status, 403);
});

test('[PE-05] ADMIN CRUD on /api/rooms with 201+Location, validation on PUT, and 204 DELETE', async () =&gt; {
  const admin = await loginAs('admin@labflow.edu.vn', 'Admin@12345');
  const code = &#96;CR-&#36;{tag}&#96;;

  const created = await api('/api/rooms', {
    method: 'POST',
    token: admin.token,
    body: { code, name: 'CRUD Temp Lab', building: 'Beta', seats: 32, equipment: ['Monitor'] },
  });
  assert.equal(created.status, 201, &#96;Expected 201, got &#36;{created.status}: &#36;{created.text}&#96;);
  assert.ok(created.headers.get('location')?.includes(created.json._id), '201 must include Location header');

  const id = created.json._id;
  const dup = await api('/api/rooms', {
    method: 'POST',
    token: admin.token,
    body: { code, name: 'Duplicate Lab', building: 'Beta', seats: 20 },
  });
  assert.equal(dup.status, 409);

  const badUpdate = await api(&#96;/api/rooms/&#36;{id}&#96;, {
    method: 'PUT',
    token: admin.token,
    body: { seats: -5 },
  });
  assert.equal(badUpdate.status, 400, 'PUT must run validators and reject negative seats');

  const updated = await api(&#96;/api/rooms/&#36;{id}&#96;, {
    method: 'PUT',
    token: admin.token,
    body: { seats: 48, name: 'CRUD Temp Lab Updated' },
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.json?.seats, 48, 'PUT must return updated document (after)');

  const got = await api(&#96;/api/rooms/&#36;{id}&#96;);
  assert.equal(got.status, 200);
  assert.equal(got.json?.name, 'CRUD Temp Lab Updated');

  const del = await api(&#96;/api/rooms/&#36;{id}&#96;, { method: 'DELETE', token: admin.token });
  assert.equal(del.status, 204);
  assert.equal(del.text, '');
});

test('[PE-06] Invalid ObjectId returns 400 (CastError) and missing room returns 404', async () =&gt; {
  const badId = await api('/api/rooms/not-a-valid-objectid');
  assert.equal(badId.status, 400);

  const missing = await api('/api/rooms/65f000000000000000000099');
  assert.equal(missing.status, 404);
});

test('[PE-07] POST /api/bookings creates 201, blocks MAINTENANCE room (409), blocks overlap (409)', async () =&gt; {
  const student = await loginAs('student@labflow.edu.vn', 'Student@12345');
  const roomsRes = await api('/api/rooms?limit=20');
  const activeRoom = roomsRes.json.items.find((r) =&gt; r.code === 'AL-302');
  const maintRoom = roomsRes.json.items.find((r) =&gt; r.code === 'DE-102');
  assert.ok(activeRoom &amp;&amp; maintRoom, 'Seed rooms AL-302 and DE-102 must exist');

  const date = &#96;2027-01-&#36;{String((Number(tag) % 20) + 10).padStart(2, '0')}&#96;;

  const maint = await api('/api/bookings', {
    method: 'POST',
    token: student.token,
    body: { roomId: maintRoom._id, date, slot: 3, purpose: 'Try maintenance room' },
  });
  assert.equal(maint.status, 409);

  const b1 = await api('/api/bookings', {
    method: 'POST',
    token: student.token,
    body: { roomId: activeRoom._id, date, slot: 3, purpose: 'LabFlow sensor check' },
  });
  assert.equal(b1.status, 201, &#96;Expected 201, got &#36;{b1.status}: &#36;{b1.text}&#96;);
  assert.equal(b1.json?.room?.code, 'AL-302');
  assert.equal(b1.json?.user?.email, 'student@labflow.edu.vn');
  assert.equal(b1.json?.user?.password, undefined);

  const overlap = await api('/api/bookings', {
    method: 'POST',
    token: student.token,
    body: { roomId: activeRoom._id, date, slot: 3, purpose: 'Duplicate slot attempt' },
  });
  assert.equal(overlap.status, 409);

  // Cleanup so repeated runs stay clean
  await api(&#96;/api/bookings/&#36;{b1.json._id}/cancel&#96;, { method: 'PATCH', token: student.token });
});

test('[PE-08] GET /api/bookings populates room and user without leaking password', async () =&gt; {
  const student = await loginAs('student@labflow.edu.vn', 'Student@12345');
  const res = await api('/api/bookings', { token: student.token });
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.json?.items) &amp;&amp; res.json.items.length &gt;= 2);
  const first = res.json.items[0];
  assert.ok(first.room?.code, 'room must be populated with code');
  assert.ok(first.user?.email, 'user must be populated with email');
  assert.equal(first.user?.password, undefined, 'populated user must never leak password');
});

test('[PE-09] GET /rooms renders EJS HTML safely and escapes Stored XSS payload', async () =&gt; {
  const admin = await loginAs('admin@labflow.edu.vn', 'Admin@12345');
  const xssPayload = '&lt;script&gt;alert("xss")&lt;/script&gt;';
  const created = await api('/api/rooms', {
    method: 'POST',
    token: admin.token,
    body: { code: &#96;XS-&#36;{tag}&#96;, name: &#96;Lab &#36;{xssPayload}&#96;, building: 'Alpha', seats: 15 },
  });
  assert.equal(created.status, 201);

  try {
    const html = await api('/rooms');
    assert.equal(html.status, 200);
    assert.ok(html.headers.get('content-type')?.includes('text/html'));
    assert.ok(!html.text.includes(xssPayload), 'Raw &lt;script&gt; tag must be escaped in EJS');
    assert.ok(html.text.includes('&amp;lt;script&amp;gt;'), 'Escaped &amp;lt;script&amp;gt; must appear in HTML');
  } finally {
    await api(&#96;/api/rooms/&#36;{created.json._id}&#96;, { method: 'DELETE', token: admin.token });
  }
});

test('[PE-10] Unknown API route returns JSON 404 and malformed JSON body returns 400', async () =&gt; {
  const notFound = await api('/api/does-not-exist');
  assert.equal(notFound.status, 404);
  assert.ok(notFound.headers.get('content-type')?.includes('application/json'));

  const badJson = await fetch(&#96;&#36;{BASE}/api/auth/login&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"email": "broken"',
  });
  assert.equal(badJson.status, 400);
});

// =========================================================================
// SUITE 2: CAPSTONE PROJECT &amp; PRODUCTION HARDENING (1-2 weeks full scope)
// =========================================================================

test('[PRO-11] GET /api/rooms supports search (?q=), filter, sort &amp; pagination', async () =&gt; {
  const res = await api('/api/rooms?building=Alpha&amp;status=ACTIVE&amp;minSeats=30&amp;sort=-seats&amp;page=1&amp;limit=1');
  assert.equal(res.status, 200);
  assert.equal(res.json?.page, 1);
  assert.equal(res.json?.limit, 1);
  assert.equal(res.json?.total, 2);
  assert.equal(res.json?.totalPages, 2);
  assert.equal(res.json?.items?.[0]?.code, 'AL-301');

  const regexSafe = await api('/api/rooms?q=%5B');
  assert.equal(regexSafe.status, 200, 'Special regex char in ?q= must not cause 500');
});

test('[PRO-12] PATCH /api/bookings/:id/cancel enforces ownership (403) and frees slot for re-booking', async () =&gt; {
  const student1 = await loginAs('student@labflow.edu.vn', 'Student@12345');
  const email2 = &#96;peer.&#36;{tag}@labflow.edu.vn&#96;;
  await api('/api/auth/register', {
    method: 'POST',
    body: { name: 'Peer Student', email: email2, password: 'Password@123' },
  });
  const student2 = await loginAs(email2, 'Password@123');

  const roomsRes = await api('/api/rooms?limit=20');
  const room = roomsRes.json.items.find((r) =&gt; r.code === 'AL-302');
  const date = &#96;2027-02-&#36;{String((Number(tag) % 20) + 10).padStart(2, '0')}&#96;;

  const b1 = await api('/api/bookings', {
    method: 'POST',
    token: student1.token,
    body: { roomId: room._id, date, slot: 4, purpose: 'First booking' },
  });
  assert.equal(b1.status, 201);

  const steal = await api(&#96;/api/bookings/&#36;{b1.json._id}/cancel&#96;, {
    method: 'PATCH',
    token: student2.token,
  });
  assert.equal(steal.status, 403, 'Another student must not cancel someone else booking');

  const cancel = await api(&#96;/api/bookings/&#36;{b1.json._id}/cancel&#96;, {
    method: 'PATCH',
    token: student1.token,
  });
  assert.equal(cancel.status, 200);
  assert.equal(cancel.json?.status, 'CANCELLED');

  // Re-booking the cancelled slot must succeed
  const b2 = await api('/api/bookings', {
    method: 'POST',
    token: student2.token,
    body: { roomId: room._id, date, slot: 4, purpose: 'Re-booked after cancel' },
  });
  assert.equal(b2.status, 201, 'Cancelled slot must be available again');

  await api(&#96;/api/bookings/&#36;{b2.json._id}/cancel&#96;, { method: 'PATCH', token: student2.token });
});

test('[PRO-13] Concurrent double-booking yields exactly one 201 and one 409 (partial unique index)', async () =&gt; {
  const student = await loginAs('student@labflow.edu.vn', 'Student@12345');
  const roomsRes = await api('/api/rooms?limit=20');
  const room = roomsRes.json.items.find((r) =&gt; r.code === 'BE-204');
  const date = &#96;2027-03-&#36;{String((Number(tag) % 20) + 10).padStart(2, '0')}&#96;;

  const [r1, r2] = await Promise.all([
    api('/api/bookings', {
      method: 'POST',
      token: student.token,
      body: { roomId: room._id, date, slot: 5, purpose: 'Race request A' },
    }),
    api('/api/bookings', {
      method: 'POST',
      token: student.token,
      body: { roomId: room._id, date, slot: 5, purpose: 'Race request B' },
    }),
  ]);
  const statuses = [r1.status, r2.status].sort((a, b) =&gt; a - b);
  assert.deepEqual(statuses, [201, 409], &#96;Expected [201, 409], got [&#36;{statuses.join(', ')}]&#96;);

  const winner = r1.status === 201 ? r1 : r2;
  await api(&#96;/api/bookings/&#36;{winner.json._id}/cancel&#96;, { method: 'PATCH', token: student.token });
});

test('[PRO-14] POST /api/rooms/:id/image accepts PNG via Multer, rejects .txt (400) and &gt;512KB (413)', async () =&gt; {
  const admin = await loginAs('admin@labflow.edu.vn', 'Admin@12345');
  const created = await api('/api/rooms', {
    method: 'POST',
    token: admin.token,
    body: { code: &#96;UP-&#36;{tag}&#96;, name: 'Upload Test Lab', building: 'Alpha', seats: 24 },
  });
  assert.equal(created.status, 201);
  const id = created.json._id;

  try {
    const okForm = new FormData();
    okForm.append('image', new Blob([TINY_PNG], { type: 'image/png' }), 'room.png');
    const up = await api(&#96;/api/rooms/&#36;{id}/image&#96;, { method: 'POST', token: admin.token, body: okForm });
    assert.equal(up.status, 200, &#96;Expected 200, got &#36;{up.status}: &#36;{up.text}&#96;);
    assert.ok(up.json?.imageUrl?.startsWith('/uploads/'));

    const staticImg = await fetch(&#96;&#36;{BASE}&#36;{up.json.imageUrl}&#96;);
    assert.equal(staticImg.status, 200);
    assert.ok(staticImg.headers.get('content-type')?.includes('image/png'));

    const badForm = new FormData();
    badForm.append('image', new Blob(['not an image'], { type: 'text/plain' }), 'shell.txt');
    const bad = await api(&#96;/api/rooms/&#36;{id}/image&#96;, { method: 'POST', token: admin.token, body: badForm });
    assert.equal(bad.status, 400);

    const bigForm = new FormData();
    bigForm.append('image', new Blob([Buffer.alloc(600 * 1024, 1)], { type: 'image/png' }), 'huge.png');
    const big = await api(&#96;/api/rooms/&#36;{id}/image&#96;, { method: 'POST', token: admin.token, body: bigForm });
    assert.equal(big.status, 413);
  } finally {
    await api(&#96;/api/rooms/&#36;{id}&#96;, { method: 'DELETE', token: admin.token });
  }
});

test('[PRO-15] CORS allows React origin (OPTIONS 204), blocks evil origin without 500, Helmet hides X-Powered-By', async () =&gt; {
  const preflight = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
    method: 'OPTIONS',
    headers: {
      Origin: ALLOWED_ORIGIN,
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'Authorization,Content-Type',
    },
  });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), ALLOWED_ORIGIN);
  assert.equal(preflight.headers.get('x-powered-by'), null, 'Helmet must remove X-Powered-By');
  assert.equal(preflight.headers.get('x-content-type-options'), 'nosniff');

  const evil = await fetch(&#96;&#36;{BASE}/api/rooms&#96;, {
    headers: { Origin: 'http://evil.example' },
  });
  assert.equal(evil.status, 200);
  assert.equal(evil.headers.get('access-control-allow-origin'), null, 'Unknown origin must not receive ACAO');
});

test('[PRO-16] Zod strict blocks mass assignment (400), Aggregation report works, login rate-limit returns 429', async () =&gt; {
  const mass = await api('/api/auth/register', {
    method: 'POST',
    body: { name: 'Hacker', email: &#96;hack.&#36;{tag}@labflow.edu.vn&#96;, password: 'Password@123', role: 'ADMIN' },
  });
  assert.equal(mass.status, 400, 'Zod strict schema must reject forged role field with 400');

  const admin = await loginAs('admin@labflow.edu.vn', 'Admin@12345');
  const report = await api('/api/reports/room-usage', { token: admin.token });
  assert.equal(report.status, 200);
  assert.ok(Array.isArray(report.json?.items) &amp;&amp; report.json.items.length &gt;= 2);
  assert.ok(report.json.items[0].roomCode &amp;&amp; report.json.items[0].confirmedBookings &gt;= 1);

  const testIp = &#96;198.18.&#36;{crypto.randomInt(121, 250)}.&#36;{crypto.randomInt(1, 250)}&#96;;
  const statuses = [];
  for (let i = 0; i &lt; RATE_LIMIT_MAX + 1; i++) {
    const r = await api('/api/auth/login', {
      method: 'POST',
      headers: { 'X-Forwarded-For': testIp },
      body: { email: 'student@labflow.edu.vn', password: 'WrongPassword!' },
    });
    statuses.push(r.status);
  }
  assert.equal(statuses[statuses.length - 1], 429, &#96;Attempt #&#36;{RATE_LIMIT_MAX + 1} must be rate-limited (429), got &#36;{statuses}&#96;);
});
EOF</code></pre>
<p>Tiếp theo, cài gói phụ thuộc, tạo tệp <code>.env</code> từ <code>.env.example</code>, nạp dữ liệu mẫu và khởi động server khởi đầu:</p>
<pre><code class="language-bash">npm install
cp .env.example .env
# Edit .env and set a random JWT_SECRET (&gt;= 16 chars) and your MONGODB_URI
npm run seed
npm start</code></pre>
<p>Giữ server chạy ở Terminal 1. Ở Terminal 2, bạn có thể tự tái hiện lỗi cài sẵn trong <code>PUT /api/rooms/:id</code> của bộ khởi đầu (gửi <code>seats: -5</code> không cần token vẫn trả <code>200</code>, trả lại số ghế cũ <code>40</code> nhưng ghi lọt <code>-5</code> vào MongoDB) bằng <code>curl</code> và <code>mongosh</code>, sau đó nạp lại dữ liệu mẫu rồi chạy <code>npm test</code>:</p>
<pre><code class="language-bash"># Terminal 2 — kiểm tra /api/health
curl -s http://localhost:9999/api/health

# Tuỳ chọn: tự tái hiện lỗi PUT cài sẵn trên bộ khởi đầu (hoặc bỏ qua, chạy thẳng npm test)
# 1. Xem GET /api/rooms và chép _id của phòng AL-301
curl -s http://localhost:9999/api/rooms
# 2. Gửi PUT với {"seats":-5} KHÔNG có header Authorization (trả lại seats=40 cũ!)
curl -s -X PUT http://localhost:9999/api/rooms/&lt;AL-301-_id&gt; -H "Content-Type: application/json" -d '{"seats":-5}'
# 3. Đọc lại AL-301 trong MongoDB để thấy -5 đã bị ghi thẳng vào CSDL
mongosh labflow_capstone --quiet --eval 'db.rooms.findOne({ code: "AL-301" }, { _id: 0, code: 1, seats: 1 })'
# 4. Nạp lại dữ liệu mẫu sau khi thử lỗi rồi chạy bộ kiểm thử nghiệm thu
npm run seed
npm test</code></pre>
<p>Kết quả xuất phát đo trên bộ khởi đầu (<em>lưu ý:</em> dòng tóm gọn <code>status=200 returnedSeats=40 savedSeatsInDb=-5</code> bên dưới là output rút gọn do script kiểm chứng trên máy soạn in khi chạy đúng các bước <code>PUT</code> + đọc lại ở trên — chỉ để tham khảo, bạn không cần tự ra đúng dòng định dạng đó):</p>
<div class="out">$ npm run seed
Seeded users=2 rooms=4 bookings=2

$ curl -s http://localhost:9999/api/health
{"status":"ok","service":"labflow-capstone","db":"connected"}

# Starter bug check: PUT /api/rooms/&lt;id&gt; with {"seats":-5} and NO token
status=200 returnedSeats=40 savedSeatsInDb=-5

$ npm test (on starter kit)
✔ [PE-01] GET /api/health returns 200 with connected DB
✖ [PE-02] POST /api/auth/register forces STUDENT role, hides password, rejects duplicate 409
✖ [PE-03] POST /api/auth/login returns JWT and uniform 401 for wrong password or unknown email
✖ [PE-04] Protected routes reject missing/tampered JWT (401) and STUDENT on ADMIN route (403)
✖ [PE-05] ADMIN CRUD on /api/rooms with 201+Location, validation on PUT, and 204 DELETE
✖ [PE-06] Invalid ObjectId returns 400 (CastError) and missing room returns 404
✖ [PE-07] POST /api/bookings creates 201, blocks MAINTENANCE room (409), blocks overlap (409)
✖ [PE-08] GET /api/bookings populates room and user without leaking password
✖ [PE-09] GET /rooms renders EJS HTML safely and escapes Stored XSS payload
✖ [PE-10] Unknown API route returns JSON 404 and malformed JSON body returns 400
✖ [PRO-11] GET /api/rooms supports search (?q=), filter, sort &amp; pagination
✖ [PRO-12] PATCH /api/bookings/:id/cancel enforces ownership (403) and frees slot for re-booking
✖ [PRO-13] Concurrent double-booking yields exactly one 201 and one 409 (partial unique index)
✖ [PRO-14] POST /api/rooms/:id/image accepts PNG via Multer, rejects .txt (400) and &gt;512KB (413)
✖ [PRO-15] CORS allows React origin (OPTIONS 204), blocks evil origin without 500, Helmet hides X-Powered-By
✖ [PRO-16] Zod strict blocks mass assignment (400), Aggregation report works, login rate-limit returns 429
ℹ tests 16
ℹ suites 0
ℹ pass 1
ℹ fail 15
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
✖ failing tests:
✖ [PE-02] POST /api/auth/register forces STUDENT role, hides password, rejects duplicate 409
✖ [PE-03] POST /api/auth/login returns JWT and uniform 401 for wrong password or unknown email
✖ [PE-04] Protected routes reject missing/tampered JWT (401) and STUDENT on ADMIN route (403)
✖ [PE-05] ADMIN CRUD on /api/rooms with 201+Location, validation on PUT, and 204 DELETE
✖ [PE-06] Invalid ObjectId returns 400 (CastError) and missing room returns 404
✖ [PE-07] POST /api/bookings creates 201, blocks MAINTENANCE room (409), blocks overlap (409)
✖ [PE-08] GET /api/bookings populates room and user without leaking password
✖ [PE-09] GET /rooms renders EJS HTML safely and escapes Stored XSS payload
✖ [PE-10] Unknown API route returns JSON 404 and malformed JSON body returns 400
✖ [PRO-11] GET /api/rooms supports search (?q=), filter, sort &amp; pagination
✖ [PRO-12] PATCH /api/bookings/:id/cancel enforces ownership (403) and frees slot for re-booking
✖ [PRO-13] Concurrent double-booking yields exactly one 201 and one 409 (partial unique index)
✖ [PRO-14] POST /api/rooms/:id/image accepts PNG via Multer, rejects .txt (400) and &gt;512KB (413)
✖ [PRO-15] CORS allows React origin (OPTIONS 204), blocks evil origin without 500, Helmet hides X-Powered-By
✖ [PRO-16] Zod strict blocks mass assignment (400), Aggregation report works, login rate-limit returns 429</div>
<p>Bảng điểm xuất phát của bạn là <strong>1 đạt / 15 trượt</strong> (chỉ <code>[PE-01]</code> xanh). Nhiệm vụ của bạn là đi lần lượt qua 6 mốc bên dưới để biến toàn bộ 16 ca kiểm thử thành màu xanh.</p>

<h3>🗺 Các mốc làm</h3>
<p>Làm theo nguyên tắc <strong>lát cắt dọc mỏng</strong>: hoàn thành Mốc 1 thì kiểm tra bằng <code>loadConfig({})</code>, <code>npm run seed</code> và <code>mongosh</code> (lúc này <code>npm test</code> giữ ở 1 ca xanh <code>[PE-01]</code>). Xong mỗi mốc từ Mốc 2 đến Mốc 6, khởi động lại server (<code>Ctrl+C</code> &rarr; <code>npm start</code>) và chạy lại <code>npm test</code> để xem số ca xanh tăng từng nấc (<code>1 &rarr; 2 &rarr; 4 &rarr; 8 &rarr; 13 &rarr; 16</code>); lưu ý những ca kiểm thử gọi chéo nhiều route như <code>[PE-04]</code> chỉ xanh trọn sau khi đủ route đích ở Mốc 5. Thể thức A (PE 85 phút) làm phần cốt lõi Mốc 1–5 (<code>[PE-01]..[PE-10]</code>); Thể thức B làm thêm Mốc 6 và toàn bộ các ca <code>[PRO-*]</code>.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cấu hình fail-fast, Schema Mongoose &amp; Index (Ch.1, Ch.3, Ch.6, Ch.8)</div><div class="lz-nsub">Sửa <code>config/env.js</code> để ném lỗi ngay khi thiếu <code>MONGODB_URI</code> hoặc <code>JWT_SECRET</code> (&lt; 16 ký tự). Hoàn thiện <code>User</code> (<code>unique</code> email + <code>select: false</code> cho mật khẩu), <code>Room</code> (<code>seats</code> 1..200, <code>unique</code> code) và <code>Booking</code> (<code>ref: &#39;Room&#39;</code>/<code>&#39;User&#39;</code> + partial unique index cho <code>CONFIRMED</code>).<br /><strong>Chữ ký hàm cần có:</strong> <code>loadConfig(env = process.env) &rarr; { port, mongodbUri, jwtSecret, corsOrigins, loginRateLimitMax, nodeEnv }</code>; gọi <code>await Promise.all([User.syncIndexes(), Room.syncIndexes(), Booking.syncIndexes()])</code> trong <code>server.js</code> trước <code>app.listen()</code>. Kiểm tra bằng <code>loadConfig({})</code>, <code>npm run seed</code> và <code>mongosh</code> (<code>npm test</code> giữ 1 ca xanh: <strong>[PE-01]</strong>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Error handler tập trung, JSON 404 &amp; Zod strict (Ch.2, Ch.4, Ch.8)</div><div class="lz-nsub">Tạo <code>utils/AppError.js</code>, <code>utils/wrapAsync.js</code>, <code>schemas/validation.js</code> (dùng <code>.strict()</code>), <code>middlewares/validate.js</code> và nâng cấp <code>middlewares/errorHandler.js</code> ánh xạ <code>CastError</code>/<code>ValidationError</code>/JSON hỏng (400), trùng khoá <code>11000</code> (409), <code>MulterError</code> (413/400) và route 404 dạng JSON bằng <code>app.use</code>.<br /><strong>Chữ ký hàm cần có:</strong> <code>class AppError extends Error { constructor(statusCode, message, details) }</code>; <code>wrapAsync(fn) &rarr; (req, res, next) =&gt; Promise.resolve(fn(req, res, next)).catch(next)</code>; <code>validateBody(schema) &rarr; (req, res, next)</code> (chạy <code>schema.safeParse(req.body)</code>, lỗi trả <code>400</code>, đạt gán <code>req.body = result.data</code>); <code>errorHandler(err, req, res, next)</code> (bắt buộc đủ 4 tham số). Làm xanh <strong>[PE-10]</strong> (<code>2 pass</code>; <code>[PE-06]</code> gọi <code>GET /api/rooms/:id</code> nên sẽ xanh ở Mốc 4).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Xác thực (bcrypt + JWT) &amp; Phân quyền RBAC (Ch.5)</div><div class="lz-nsub">Viết <code>services/auth.service.js</code>, <code>controllers/auth.controller.js</code>, <code>routes/auth.routes.js</code> và <code>middlewares/auth.js</code> (<code>requireAuth</code> 401, <code>requireRole</code> 403). Ép cứng <code>role: &#39;STUDENT&#39;</code> khi đăng ký, trả lỗi đồng nhất <code>401 Invalid credentials</code> khi đăng nhập sai, và tuyệt đối không lộ <code>password</code>.<br /><strong>Chữ ký hàm cần có:</strong> <code>createAuthMiddleware(jwtSecret) &rarr; { requireAuth(req, res, next), requireRole(...allowedRoles) &rarr; (req, res, next) }</code> (gán <code>req.user = { id, role, email }</code>); <code>authService.register({ name, email, password })</code>, <code>login({ email, password }, jwtSecret) &rarr; { token, user }</code>, <code>getProfile(userId)</code>. Làm xanh <strong>[PE-02], [PE-03]</strong> (<code>4 pass</code>; <code>[PE-04]</code> gọi <code>POST /api/rooms</code> và <code>GET /api/bookings</code> nên sẽ xanh trọn sau Mốc 5).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">CRUD Rooms theo MVC, Tìm kiếm/Phân trang &amp; EJS an toàn (Ch.2, Ch.3, Ch.4)</div><div class="lz-nsub">Tách <code>services/room.service.js</code>, <code>controllers/room.controller.js</code>, <code>routes/room.routes.js</code>. Bảo vệ <code>POST</code>/<code>PUT</code>/<code>DELETE</code> bằng <code>ADMIN</code>; trả <code>201</code> + header <code>Location</code>, dùng <code>{ runValidators: true, returnDocument: &#39;after&#39; }</code>, trả <code>204</code> khi xoá, thoát ký tự regex ở <code>?q=</code>, và đổi <code>&lt;%- room.name %&gt;</code> thành <code>&lt;%= room.name %&gt;</code> trong <code>views/rooms.ejs</code>.<br /><strong>Chữ ký hàm &amp; thứ tự middleware:</strong> <code>roomService.listRooms(query)</code>, <code>getRoomById(id)</code>, <code>createRoom(data)</code>, <code>updateRoom(id, data)</code>, <code>deleteRoom(id, uploadsDir)</code>; thứ tự trên route ghi: <code>requireAuth &rarr; requireRole(&#39;ADMIN&#39;) &rarr; validateBody(schema) &rarr; wrapAsync(handler)</code>. Làm xanh <strong>[PE-05], [PE-06], [PE-09], [PRO-11]</strong> (<code>8 pass</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Bookings MVC, Populate, Huỷ đơn theo chủ &amp; Chống đua đồng thời (Ch.3, Ch.4, Ch.5, Ch.8)</div><div class="lz-nsub">Viết <code>services/booking.service.js</code>, <code>controllers/booking.controller.js</code>, <code>routes/booking.routes.js</code>. Chặn đặt phòng <code>MAINTENANCE</code> (409), chặn trùng khung giờ kể cả khi gửi song song nhờ partial unique index (<code>11000 &rarr; 409</code>), <code>.populate()</code> cả <code>room</code> và <code>user</code> không lộ mật khẩu, và kiểm quyền chủ đơn / <code>ADMIN</code> ở <code>PATCH /:id/cancel</code>.<br /><strong>Chữ ký hàm cần có:</strong> <code>bookingService.listBookings(user, query)</code>, <code>createBooking(userId, { roomId, date, slot, purpose })</code>, <code>cancelBooking(bookingId, user)</code> (chỉ cho phép khi <code>String(booking.user) === user.id || user.role === &#39;ADMIN&#39;</code>). Làm xanh <strong>[PE-04], [PE-07], [PE-08], [PRO-12], [PRO-13]</strong> (<code>13 pass</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Upload Multer, CORS + Helmet + Rate Limit, Aggregation &amp; Triển khai (Ch.5, Ch.6, Ch.8)</div><div class="lz-nsub">Thêm <code>middlewares/upload.js</code> (chỉ nhận PNG/JPEG/WebP &le; 512 KB, đổi tên UUID, phục vụ tĩnh ở <code>/uploads</code>), gắn <code>trust proxy</code>, <code>helmet()</code>, <code>morgan()</code>, <code>cors()</code> theo danh sách trắng, <code>express-rate-limit</code> cho <code>/api/auth/login</code>, và báo cáo <code>GET /api/reports/room-usage</code> bằng MongoDB Aggregation Pipeline.<br /><strong>Chữ ký hàm &amp; thứ tự middleware:</strong> <code>createRoomImageUpload(uploadsDir) &rarr; multer(...)</code> gắn đúng thứ tự <code>requireAuth &rarr; requireRole(&#39;ADMIN&#39;) &rarr; upload.single(&#39;image&#39;) &rarr; wrapAsync(uploadImage)</code> (kiểm quyền trước Multer); <code>bookingService.getRoomUsageReport() &rarr; Booking.aggregate([...])</code>. Làm xanh <strong>[PRO-14], [PRO-15], [PRO-16]</strong> (<code>16/16 pass</code>).</div></div></div>
</div>

<h4>Nối Front-End React &amp; Quy trình triển khai (Thể thức B — Chương 6)</h4>
<p>Ở Thể thức B, khi nối ứng dụng React chạy trên Vite <code>http://localhost:5173</code> (đã khai báo sẵn trong <code>CORS_ORIGINS</code>), hãy dùng <code>fetch</code> kèm <code>Authorization: Bearer ...</code> — và tuyệt đối không bao giờ đặt <code>JWT_SECRET</code> hay chuỗi kết nối DB vào biến <code>VITE_*</code> vì Vite đóng gói mọi biến đó ra trình duyệt công khai. <em>(Đoạn mã minh hoạ bên dưới không chạy trên máy soạn vì không có trình duyệt.)</em></p>
<pre><code class="language-javascript">// React client snippet (illustrative — requires browser/Vite, not executed on authoring server)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:9999';

export async function fetchRooms(building = '') {
  const qs = building ? &#96;?building=&#36;{encodeURIComponent(building)}&amp;status=ACTIVE&#96; : '?status=ACTIVE';
  const res = await fetch(&#96;&#36;{API_URL}/api/rooms&#36;{qs}&#96;);
  if (!res.ok) throw new Error(&#96;HTTP &#36;{res.status}&#96;);
  return res.json();
}

export async function createBooking(token, payload) {
  const res = await fetch(&#96;&#36;{API_URL}/api/bookings&#96;, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: &#96;Bearer &#36;{token}&#96;,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || &#96;HTTP &#36;{res.status}&#96;);
  return data;
}</code></pre>
<p>Khi triển khai Thể thức B lên Render hoặc Railway kèm MongoDB Atlas, giữ nguyên 100% mã nguồn — chỉ đổi biến môi trường trên bảng điều khiển host rồi chạy smoke-test ngay sau deploy <em>(bước minh hoạ — không chạy trên máy soạn vì không gọi mạng ngoài)</em>:</p>
<pre><code class="language-bash"># 1. Verify .env and node_modules are ignored before pushing
git status --ignored

# 2. Push clean repo to GitHub (Render / Railway builds from main)
# Build command: npm ci
# Start command: npm start
# Environment variables on host dashboard:
#   MONGODB_URI=mongodb+srv://&lt;user&gt;:&lt;pass&gt;@cluster.mongodb.net/labflow_capstone
#   JWT_SECRET=&lt;at-least-32-random-chars&gt;
#   CORS_ORIGINS=https://your-react-app.vercel.app
#   LOGIN_RATE_LIMIT_MAX=10
#   NODE_ENV=production

# 3. Post-deploy smoke test (catch stale builds or missing env immediately)
curl -sf https://your-labflow-api.onrender.com/api/health
curl -sf https://your-labflow-api.onrender.com/api/rooms?limit=2</code></pre>
<p><strong>Yêu cầu bộ Postman cho Thể thức B (<code>labflow-capstone.postman_collection.json</code> + environment):</strong> xuất một bộ sưu tập Postman chia thành 6 thư mục (<code>Health</code>, <code>Auth</code>, <code>Rooms</code>, <code>Bookings</code>, <code>Reports</code>, <code>SSR</code>) dùng biến môi trường <code>{{baseUrl}}</code>, <code>{{adminToken}}</code>, <code>{{studentToken}}</code>, <code>{{roomId}}</code> và <code>{{bookingId}}</code>. Gắn các đoạn kiểm tra <code>pm.test(...)</code> tương đương đủ 16 ca <code>[PE-01]..[PRO-16]</code> (mã trạng thái <code>200/201/204/400/401/403/404/409/413/429</code>, header <code>Location</code> ở <code>POST /api/rooms</code>, không lộ <code>password</code> trong auth và booking populate, chuỗi thoát <code>&amp;lt;script&amp;gt;</code> ở <code>GET /rooms</code>, upload PNG và từ chối tệp sai/quá cỡ, header CORS preflight, báo cáo Aggregation) sao cho Postman Collection Runner chạy xanh toàn bộ (0 fail) trên cả máy cá nhân <code>http://localhost:9999</code> lẫn URL triển khai thật.</p>

<h3>🧪 Kiểm thử nghiệm thu</h3>
<p>Bộ kiểm thử nghiệm thu nằm ngay trong <code>test/acceptance.test.mjs</code>, dùng bộ chạy <code>node:test</code> và <code>fetch</code> tích hợp sẵn trong Node.js (không cần cài thêm Jest/Supertest) để gọi thật vào server và MongoDB 7 của bạn.</p>
<pre><code class="language-bash"># Terminal 1 — start your LabFlow server (port 9999 from .env)
npm run seed
npm start

# Terminal 2 — run all 16 acceptance tests (PE + Project)
npm test

# Optional — run ONLY the 10 PE Gate tests (85-minute exam mode)
node --test --test-reporter=spec --test-name-pattern="^&#92;[PE-" test/acceptance.test.mjs</code></pre>
<p>Trước tiên, kiểm tra cơ chế fail-fast khi thiếu biến môi trường, kết quả nạp dữ liệu mẫu, độ dài chuỗi băm <code>bcrypt</code>, partial unique index và kế hoạch truy vấn <code>IXSCAN</code> trong <code>mongosh</code> (đo trên máy soạn macOS arm64, Node v26.8.1, MongoDB 7.0.48 — máy bạn sẽ khác ở thời gian chạy và giá trị <code>_id</code>):</p>
<div class="out">$ node -e "require('./config/env').loadConfig({})"
exit=1 Error: Missing required environment variables: MONGODB_URI, JWT_SECRET

$ npm run seed
Seeded users=2 rooms=4 bookings=2

# mongosh verification (MongoDB 7.0.48)
labflow_capstone&gt; db.users.find({}, { _id: 0, email: 1, role: 1, hashPrefix: { $substrBytes: ["$password", 0, 7] }, hashLen: { $strLenBytes: "$password" } }).sort({ role: 1 }).toArray()
[
  {
    email: 'admin@labflow.edu.vn',
    role: 'ADMIN',
    hashPrefix: '$2b$10$',
    hashLen: 60
  },
  {
    email: 'student@labflow.edu.vn',
    role: 'STUDENT',
    hashPrefix: '$2b$10$',
    hashLen: 60
  }
]
labflow_capstone&gt; db.bookings.getIndexes().filter(i =&gt; i.unique).map(i =&gt; ({ name: i.name, key: i.key, partialFilterExpression: i.partialFilterExpression }))
[
  {
    name: 'room_1_date_1_slot_1',
    key: { room: 1, date: 1, slot: 1 },
    partialFilterExpression: { status: 'CONFIRMED' }
  }
]
labflow_capstone&gt; db.users.find({ email: "student@labflow.edu.vn" }).explain("executionStats").executionStats.executionStages.inputStage.stage
IXSCAN</div>
<p>Tiếp theo, đối chiếu các mẫu phản hồi HTTP cốt lõi (đã che các giá trị ngẫu nhiên như <code>_id</code>, JWT, thời gian — máy bạn sẽ sinh chuỗi khác ở các trường này):</p>
<div class="out">$ curl -s http://localhost:9999/api/health
{"status":"ok","service":"labflow-capstone","db":"connected"}

$ POST /api/auth/login (admin@labflow.edu.vn)
HTTP 200 {"token":"eyJ...(jwt-redacted)","user":{"id":"&lt;id&gt;","name":"Lab Admin","email":"admin@labflow.edu.vn","role":"ADMIN"}}

$ GET /api/rooms?building=Alpha&amp;status=ACTIVE&amp;sort=-seats&amp;page=1&amp;limit=1
HTTP 200 {"items":[{"_id":"&lt;id&gt;","code":"AL-301","name":"AI &amp; Data Lab","building":"Alpha","seats":40,"status":"ACTIVE","equipment":["GPU PC","Projector"],"imageUrl":null,"createdAt":"&lt;iso-time&gt;","updatedAt":"&lt;iso-time&gt;"}],"page":1,"limit":1,"total":2,"totalPages":2}

$ GET /api/bookings (student, populated room &amp; user, password hidden)
HTTP 200 {"items":[{"_id":"&lt;id&gt;","room":{"_id":"&lt;id&gt;","code":"AL-301","name":"AI &amp; Data Lab","building":"Alpha","seats":40,"status":"ACTIVE"},"user":{"_id":"&lt;id&gt;","name":"Cuong Student","email":"student@labflow.edu.vn","role":"STUDENT"},"date":"2026-12-20","slot":1,"purpose":"SDN302 PE rehearsal","status":"CONFIRMED","createdAt":"&lt;iso-time&gt;","updatedAt":"&lt;iso-time&gt;"},{"_id":"&lt;id&gt;","room":{"_id":"&lt;id&gt;","code":"BE-204","name":"Software Engineering Studio","building":"Beta","seats":25,"status":"ACTIVE"},"user":{"_id":"&lt;id&gt;","name":"Cuong Student","email":"student@labflow.edu.vn","role":"STUDENT"},"date":"2026-12-20","slot":2,"purpose":"SWP391 sprint demo","status":"CONFIRMED","createdAt":"&lt;iso-time&gt;","updatedAt":"&lt;iso-time&gt;"}],"total":2}

$ GET /api/reports/room-usage (ADMIN, MongoDB Aggregation Pipeline)
HTTP 200 {"items":[{"confirmedBookings":1,"roomCode":"AL-301","roomName":"AI &amp; Data Lab","building":"Alpha","activeDays":1},{"confirmedBookings":1,"roomCode":"BE-204","roomName":"Software Engineering Studio","building":"Beta","activeDays":1}]}

$ OPTIONS /api/rooms (Origin: http://localhost:5173)
HTTP 204 ACAO=http://localhost:5173 X-Powered-By=null X-Content-Type-Options=nosniff</div>
<p>Cuối cùng, chạy <code>npm test</code> <strong>hai lần liên tiếp</strong> không cần seed lại để chứng minh tính tái lặp (idempotent), và xác nhận <strong>lệnh lọc riêng PE</strong> (<code>--test-name-pattern=&quot;^&#92;[PE-&quot;</code>) trên lời giải tham khảo:</p>
<div class="out">=== Run 1: npm test ===
✔ [PE-01] GET /api/health returns 200 with connected DB
✔ [PE-02] POST /api/auth/register forces STUDENT role, hides password, rejects duplicate 409
✔ [PE-03] POST /api/auth/login returns JWT and uniform 401 for wrong password or unknown email
✔ [PE-04] Protected routes reject missing/tampered JWT (401) and STUDENT on ADMIN route (403)
✔ [PE-05] ADMIN CRUD on /api/rooms with 201+Location, validation on PUT, and 204 DELETE
✔ [PE-06] Invalid ObjectId returns 400 (CastError) and missing room returns 404
✔ [PE-07] POST /api/bookings creates 201, blocks MAINTENANCE room (409), blocks overlap (409)
✔ [PE-08] GET /api/bookings populates room and user without leaking password
✔ [PE-09] GET /rooms renders EJS HTML safely and escapes Stored XSS payload
✔ [PE-10] Unknown API route returns JSON 404 and malformed JSON body returns 400
✔ [PRO-11] GET /api/rooms supports search (?q=), filter, sort &amp; pagination
✔ [PRO-12] PATCH /api/bookings/:id/cancel enforces ownership (403) and frees slot for re-booking
✔ [PRO-13] Concurrent double-booking yields exactly one 201 and one 409 (partial unique index)
✔ [PRO-14] POST /api/rooms/:id/image accepts PNG via Multer, rejects .txt (400) and &gt;512KB (413)
✔ [PRO-15] CORS allows React origin (OPTIONS 204), blocks evil origin without 500, Helmet hides X-Powered-By
✔ [PRO-16] Zod strict blocks mass assignment (400), Aggregation report works, login rate-limit returns 429
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0

=== Run 2 (idempotency check): npm test ===
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0

=== Run 3 (PE-only filter): node --test --test-reporter=spec --test-name-pattern="^&#92;[PE-" test/acceptance.test.mjs ===
✔ [PE-01] GET /api/health returns 200 with connected DB
✔ [PE-02] POST /api/auth/register forces STUDENT role, hides password, rejects duplicate 409
✔ [PE-03] POST /api/auth/login returns JWT and uniform 401 for wrong password or unknown email
✔ [PE-04] Protected routes reject missing/tampered JWT (401) and STUDENT on ADMIN route (403)
✔ [PE-05] ADMIN CRUD on /api/rooms with 201+Location, validation on PUT, and 204 DELETE
✔ [PE-06] Invalid ObjectId returns 400 (CastError) and missing room returns 404
✔ [PE-07] POST /api/bookings creates 201, blocks MAINTENANCE room (409), blocks overlap (409)
✔ [PE-08] GET /api/bookings populates room and user without leaking password
✔ [PE-09] GET /rooms renders EJS HTML safely and escapes Stored XSS payload
✔ [PE-10] Unknown API route returns JSON 404 and malformed JSON body returns 400
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0</div>
<div class="callout ok">
  <p><strong>Đạt khi:</strong> Ở <strong>Thể thức PE (Thể thức A)</strong>, lệnh lọc riêng PE trả ra đúng <code>tests 10 / pass 10 / fail 0 / skipped 0</code> (toàn bộ <code>[PE-01]..[PE-10]</code> đều xanh). Ở <strong>Thể thức Project (Thể thức B)</strong>, cả 16 ca đều xanh (<code>tests 16 / pass 16 / fail 0 / skipped 0</code>) trong hai lần chạy liên tiếp; <code>mongosh</code> xác nhận mật khẩu băm <code>$2b$10$</code> dài 60 ký tự, có partial unique index <code>room_1_date_1_slot_1</code> và <code>users.email</code> dùng <code>IXSCAN</code>; <strong>bộ Postman</strong> chạy xanh cả 16 ca kiểm thử <code>pm.test</code> tương đương; và <strong>URL triển khai thật</strong> vượt qua smoke-test (<code>curl -sf https://&lt;your-app&gt;/api/health</code> trả HTTP <code>200</code> kèm <code>&quot;db&quot;:&quot;connected&quot;</code> và <code>curl -sf https://&lt;your-app&gt;/api/rooms?limit=2</code> trả HTTP <code>200</code> JSON).</p>
</div>

<h3>📊 Rubric chấm (10 điểm)</h3>
<p>Tự chấm thẳng tay theo bảng sau. Các dòng <strong>1–5</strong> là lát cắt thuần <strong>PE cốt lõi</strong> (<code>[PE-01]..[PE-10]</code>, cộng đủ đúng <strong>6.5 điểm</strong>); các dòng <strong>6–8</strong> là lát cắt thuần <strong>PRO gia cố &amp; triển khai</strong> (<code>[PRO-11]..[PRO-16]</code>, cộng đủ đúng <strong>3.5 điểm</strong>).</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự chấm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. [PE cốt lõi] Khởi động, Cấu hình Fail-Fast, Schema &amp; Email Index</strong> (Ch.1, Ch.3, Ch.6)</td><td>1</td><td><code>[PE-01]</code> xanh; <code>loadConfig({})</code> ném lỗi khi thiếu <code>MONGODB_URI</code>/<code>JWT_SECRET</code>; <code>.gitignore</code> chặn <code>.env</code> &amp; <code>node_modules/</code>; <code>mongosh</code> hiện <code>IXSCAN</code> cho <code>users.email</code></td></tr>
    <tr><td><strong>2. [PE cốt lõi] Xác thực (bcrypt + JWT) &amp; Phân quyền RBAC</strong> (Ch.5)</td><td>1.5</td><td><code>[PE-02]</code>, <code>[PE-03]</code>, <code>[PE-04]</code> xanh; <code>mongosh</code> hiện hash <code>$2b$10$</code> 60 ký tự; không phản hồi nào lộ <code>password</code>; đăng nhập sai trả <code>401</code> đồng nhất; <code>STUDENT</code> bị <code>403</code> trên route quản trị</td></tr>
    <tr><td><strong>3. [PE cốt lõi] CRUD Rooms theo MVC &amp; Validation</strong> (Ch.2, Ch.3, Ch.4)</td><td>1.5</td><td><code>[PE-05]</code>, <code>[PE-06]</code> xanh; tách rõ <code>routes &rarr; controllers &rarr; services &rarr; models</code>; trả <code>201 + Location</code>, <code>PUT</code> chạy validator &amp; trả bản mới, <code>DELETE</code> trả <code>204</code>, ObjectId sai trả <code>400</code>, không thấy trả <code>404</code></td></tr>
    <tr><td><strong>4. [PE cốt lõi] Tạo Bookings, Chặn trùng lịch &amp; Populate</strong> (Ch.3, Ch.4, Ch.5)</td><td>1</td><td><code>[PE-07]</code>, <code>[PE-08]</code> xanh; tạo đơn <code>201</code>, chặn phòng <code>MAINTENANCE</code> &amp; trùng lịch (<code>409</code>), populate <code>room</code> + <code>user</code> không lộ <code>password</code></td></tr>
    <tr><td><strong>5. [PE cốt lõi] Render trang EJS an toàn &amp; Error Handler / JSON 404</strong> (Ch.2, Ch.4)</td><td>1.5</td><td><code>[PE-09]</code>, <code>[PE-10]</code> xanh; <code>GET /rooms</code> dùng <code>.lean()</code>, lọc theo <code>?building=</code>, thoát thẻ <code>&lt;script&gt;</code> bằng <code>&lt;%= %&gt;</code>; <code>errorHandler</code> 4 tham số xử lý JSON hỏng/<code>CastError</code>/<code>11000</code> và trả JSON <code>404</code></td></tr>
    <tr><td><strong>6. [PRO] Tìm kiếm/Lọc/Sắp xếp/Phân trang &amp; Huỷ đơn theo chủ</strong> (Ch.3, Ch.4, Ch.5)</td><td>1</td><td><code>[PRO-11]</code>, <code>[PRO-12]</code> xanh; <code>?q=[</code> đã thoát regex trả <code>200</code> (không nổ <code>500</code>), <code>sort</code> theo danh sách trắng + siêu dữ liệu phân trang; <code>PATCH /:id/cancel</code> kiểm đúng chủ (<code>403</code>) và trả lại slot để đặt lại</td></tr>
    <tr><td><strong>7. [PRO] Partial Unique Index chống đua &amp; Upload ảnh Multer</strong> (Ch.5, Ch.8)</td><td>1</td><td><code>[PRO-13]</code>, <code>[PRO-14]</code> xanh; <code>mongosh</code> hiện partial unique index <code>room_1_date_1_slot_1</code> và bắn song song trả <code>[201, 409]</code>; ảnh PNG upload &amp; mở được ở <code>/uploads/</code>, <code>.txt</code> trả <code>400</code>, &gt;512 KB trả <code>413</code></td></tr>
    <tr><td><strong>8. [PRO] Bảo mật Production, Aggregation &amp; Nghiệm thu Thể thức B</strong> (Ch.5, Ch.6, Ch.8)</td><td>1.5</td><td><code>[PRO-15]</code>, <code>[PRO-16]</code> xanh; React origin <code>OPTIONS 204</code>, xoá <code>X-Powered-By</code>, Zod <code>.strict()</code> chặn gài <code>role</code> (<code>400</code>), báo cáo <code>Booking.aggregate()</code> chạy đúng, đăng nhập dồn dập trả <code>429</code>; bộ Postman Thể thức B xanh đủ 16 ca &amp; smoke-test <code>/api/health</code> trên URL thật trả <code>200</code></td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td><strong>Cổng qua PE:</strong> &ge; 4/10 — Dòng 1–5 (<code>[PE-01]..[PE-10]</code>) cộng đủ đúng <strong>6.5/10</strong>. <strong>Xuất sắc Project:</strong> 10/10 — Dòng 1–5 (6.5) + Dòng 6–8 (3.5) với 16/16 xanh hai lượt liên tiếp</td></tr>
  </tbody>
</table>
<div class="callout danger">
  <p><strong>Mức liệt (tự động 0 điểm phần liên quan hoặc cả bài thi):</strong></p>
  <ul>
    <li><strong>Lộ khoá bí mật hoặc nộp bẩn trong PE:</strong> ghi cứng <code>JWT_SECRET</code> / mật khẩu DB trong mã nguồn, commit <code>.env</code> lên Git, hoặc nén kèm <code>node_modules/</code> khi nộp PE &rarr; <strong>0 điểm phần Bảo mật/Cấu hình (hoặc 0 cả bài PE theo quy chế phòng thi)</strong>.</li>
    <li><strong>Lưu mật khẩu thô hoặc rò trường <code>password</code>:</strong> lưu mật khẩu chưa băm vào MongoDB hoặc để lộ <code>user.password</code> trong <code>register</code>, <code>login</code>, <code>me</code>, hay <code>.populate()</code> &rarr; <strong>0 điểm phần Xác thực &amp; Bảo mật</strong>.</li>
    <li><strong>App chết ngay khi khởi động hoặc hở Stored XSS:</strong> không chạy được <code>npm start</code>, hoặc trang <code>GET /rooms</code> dùng <code>&lt;%- room.name %&gt;</code> cho chạy mã <code>&lt;script&gt;</code> &rarr; <strong>0 điểm các phần liên quan</strong>.</li>
  </ul>
</div>

<h3>⚠️ Lỗi hay gặp</h3>
<ol>
  <li><strong><code>findByIdAndUpdate</code> bỏ qua validator và trả về bản ghi CŨ:</strong> <em>Triệu chứng:</em> gửi <code>PUT /api/rooms/:id</code> với <code>{ &quot;seats&quot;: -5 }</code> nhận <code>200</code> cùng <code>seats: 40</code> cũ nhưng DB bị ghi <code>-5</code>. <em>Nguyên nhân:</em> Mongoose mặc định không chạy validator khi update và trả bản trước cập nhật; dùng <code>{ new: true }</code> trên Mongoose 9 còn in cảnh báo deprecation. <em>Cách sửa:</em> truyền <code>{ runValidators: true, returnDocument: &#39;after&#39; }</code> (kèm validate ở ranh giới bằng Zod).</li>
  <li><strong>Quên <code>await</code> trước <code>bcrypt.compare(password, user.password)</code>:</strong> <em>Triệu chứng:</em> nhập mật khẩu sai bét vẫn đăng nhập thành công <code>200</code>. <em>Nguyên nhân:</em> <code>bcrypt.compare</code> trả về một đối tượng <code>Promise</code>, mà trong JavaScript mọi object <code>Promise</code> đều có giá trị truthy trong câu lệnh <code>if (valid)</code>. <em>Cách sửa:</em> luôn viết <code>await bcrypt.compare(...)</code> và kiểm lại bằng ca <code>[PE-03]</code>.</li>
  <li><strong>Express 5 nổ lỗi lúc khởi động với <code>app.all(&#39;*&#39;, ...)</code> và khác biệt Express 4 ở phòng thi:</strong> <em>Triệu chứng:</em> Express 5 báo <code>Missing parameter name at index 1: *</code> khi dùng <code>*</code> trần; ngược lại trên Express 4 (Express Generator), handler <code>async</code> ném lỗi sẽ làm request treo chứ không tự nhảy vào <code>errorHandler</code>. <em>Cách sửa:</em> dùng <code>app.use((req, res) =&gt; res.status(404).json(...))</code> cho 404 và bọc controller <code>async</code> bằng <code>wrapAsync</code>.</li>
  <li><strong>Đặt trùng khung giờ khi hai request tới cùng lúc (race condition):</strong> <em>Triệu chứng:</em> chạy tuần tự <code>[PE-07]</code> thì xanh, nhưng bắn song song ở <code>[PRO-13]</code> lại ra <code>[201, 201]</code>. <em>Nguyên nhân:</em> cả hai request cùng chạy <code>Booking.findOne()</code> trước khi request nào kịp chèn nên cả hai đều tưởng slot còn trống. <em>Cách sửa:</em> tạo partial unique index trên <code>{ room: 1, date: 1, slot: 1 }</code> với <code>partialFilterExpression: { status: &#39;CONFIRMED&#39; }</code>, gọi <code>Booking.syncIndexes()</code> lúc khởi động và ánh xạ mã <code>11000</code> sang <code>409</code>.</li>
  <li><strong>Lỗ hổng Stored XSS trong EJS &amp; quên bắt <code>MulterError</code>:</strong> <em>Triệu chứng:</em> <code>[PE-09]</code> trượt vì thẻ <code>&lt;script&gt;</code> lọt nguyên văn ra HTML, hoặc upload ảnh 600 KB ở <code>[PRO-14]</code> trả <code>500</code> thay vì <code>413</code>. <em>Nguyên nhân:</em> tệp <code>views/rooms.ejs</code> khởi đầu dùng <code>&lt;%- room.name %&gt;</code> (in thô) và <code>errorHandler</code> chưa kiểm tra <code>err instanceof multer.MulterError</code>. <em>Cách sửa:</em> đổi sang <code>&lt;%= room.name %&gt;</code> và ánh xạ <code>LIMIT_FILE_SIZE &rarr; 413</code>, các lỗi Multer khác &rarr; <code>400</code>.</li>
  <li><strong><code>express-rate-limit</code> đếm nhầm IP sau reverse proxy:</strong> <em>Triệu chứng:</em> khi đưa lên Render hoặc sau nginx, một sinh viên đăng nhập sai quá lượt làm cả trường ăn <code>429</code>, hoặc <code>[PRO-16]</code> không tách được IP giả lập qua <code>X-Forwarded-For</code>. <em>Nguyên nhân:</em> thiếu <code>app.set(&#39;trust proxy&#39;, 1)</code> khiến Express chỉ thấy địa chỉ loopback của proxy. <em>Cách sửa:</em> bật <code>app.set(&#39;trust proxy&#39;, 1)</code> sau 1 tầng proxy (hoặc <code>2</code> sau 2 tầng như Cloudflare &rarr; nginx ở <code>cuongthai.com</code>).</li>
</ol>
<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Tin rằng ghi <code>unique: true</code> trong schema là xong mà quên gọi <code>syncIndexes()</code> hoặc quên dọn dữ liệu trùng cũ.</strong> <code>unique: true</code> là một chỉ mục (index) ở tầng MongoDB chứ không phải hàm validate trong JavaScript. Nếu server nhận request đồng thời trước khi index được tạo xong, dữ liệu trùng vẫn lọt vào — và nếu collection đã có bản ghi trùng sẵn, lệnh tạo index sẽ nổ <code>E11000</code> cho tới khi bạn dọn sạch bản trùng trước. Luôn gọi <code>syncIndexes()</code> trước <code>app.listen()</code>.</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Tưởng bật CORS là chặn được Postman hoặc hacker gọi API.</strong> CORS là quy tắc bảo vệ do <em>trình duyệt</em> thực thi, còn <code>curl</code>, Postman hay script tự viết đều bỏ qua CORS. Danh sách trắng <code>cors()</code> chỉ chặn trang web lạ đọc dữ liệu trên trình duyệt nạn nhân; lớp bảo vệ dữ liệu thật sự vẫn là <code>requireAuth</code> (xác minh chữ ký JWT), <code>requireRole</code> và kiểm tra quyền sở hữu trong service.</p>
</div>

<h3>💡 Gợi ý</h3>
<p>Hãy tự giải từng mốc trước. Chỉ mở từng bậc gợi ý một khi thật sự bị kẹt.</p>
<details>
  <summary>Gợi ý 1 — Tư duy kiến trúc và các bất biến dữ liệu</summary>
  <ul>
    <li>Giữ toàn bộ thư mục <code>services/</code> hoàn toàn không dính tới <code>req</code> hay <code>res</code>. Khi vi phạm luật nghiệp vụ, ném <code>new AppError(409, &#39;...&#39;)</code> để <code>errorHandler</code> tập trung định dạng phản hồi JSON.</li>
    <li>Không bao giờ tin <code>role</code> hay <code>userId</code> do client gửi lên: luôn ép <code>role: &#39;STUDENT&#39;</code> lúc đăng ký, và luôn lấy chủ đơn đặt phòng từ <code>req.user.id</code> đã xác minh qua JWT.</li>
    <li>Một unique index thường trên <code>(room, date, slot)</code> sẽ làm hỏng tính năng đặt lại sau khi huỷ! Dùng <code>partialFilterExpression: { status: &#39;CONFIRMED&#39; }</code> chỉ khoá đơn đang hiệu lực và tự mở khoá khi đơn bị huỷ.</li>
  </ul>
</details>
<details>
  <summary>Gợi ý 2 — Thứ tự middleware chuẩn &amp; chữ ký hàm các thư viện</summary>
  <ul>
    <li>Gắn middleware trong <code>app.js</code> theo đúng thứ tự: <code>app.set(&#39;trust proxy&#39;, 1)</code> &rarr; <code>helmet()</code> &rarr; <code>morgan(&#39;tiny&#39;)</code> &rarr; <code>cors({ origin(origin, cb) { ... } })</code> &rarr; <code>express.json({ limit: &#39;100kb&#39; })</code> &rarr; <code>app.use(&#39;/uploads&#39;, express.static(uploadsDir))</code> &rarr; các router &rarr; JSON 404 bằng <code>app.use((req, res) =&gt; ...)</code> &rarr; <code>errorHandler</code> 4 tham số.</li>
    <li>Trong <code>cors({ origin(origin, cb) })</code>: gọi <code>cb(null, true)</code> nếu <code>!origin || allowedOrigins.has(origin)</code>, còn origin lạ thì gọi <code>cb(null, false)</code> (KHÔNG truyền <code>new Error(...)</code>) để server chỉ bỏ qua header <code>Access-Control-Allow-Origin</code> chứ không nổ <code>500</code>.</li>
    <li>Với Zod 4 <code>.strict()</code>: khi client gài thêm trường lạ như <code>role</code>, mảng <code>issue.path</code> rỗng nên hãy ghi <code>field: issue.path.join(&#39;.&#39;) || &#39;_body&#39;</code>.</li>
    <li>Với Multer 2: đặt <code>upload.single(&#39;image&#39;)</code> SAU <code>requireAuth</code> và <code>requireRole(&#39;ADMIN&#39;)</code> để người chưa đăng nhập không ghi được tệp rác lên ổ đĩa.</li>
  </ul>
</details>
<details>
  <summary>Gợi ý 3 — Khung mã cho ba phần dễ vướng nhất</summary>
  <p><strong>1. Partial unique index trong <code>models/Booking.js</code>:</strong></p>
  <pre><code class="language-javascript">bookingSchema.index(
  { room: 1, date: 1, slot: 1 },
  { unique: true, partialFilterExpression: { status: &#39;CONFIRMED&#39; } }
);</code></pre>
  <p><strong>2. Thoát ký tự đặc biệt regex cho <code>GET /api/rooms?q=</code>:</strong></p>
  <pre><code class="language-javascript">function escapeRegex(str) {
  return String(str).replace(/[.*+?^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;');
}</code></pre>
  <p><strong>3. Sáu chặng Aggregation Pipeline trong <code>services/booking.service.js</code>:</strong> <code>&#36;match</code> (<code>status: &#39;CONFIRMED&#39;</code>) &rarr; <code>&#36;group</code> theo <code>&#36;room</code> tính <code>confirmedBookings: { &#36;sum: 1 }</code> và <code>distinctDates: { &#36;addToSet: &#39;&#36;date&#39; }</code> &rarr; <code>&#36;lookup</code> sang collection <code>&#39;rooms&#39;</code> &rarr; <code>&#36;unwind: &#39;&#36;room&#39;</code> &rarr; <code>&#36;project</code> (<code>roomCode</code>, <code>roomName</code>, <code>building</code>, <code>confirmedBookings</code>, <code>activeDays: { &#36;size: &#39;&#36;distinctDates&#39; }</code>) &rarr; <code>&#36;sort</code>.</p>
</details>

<h3>✅ Lời giải tham khảo</h3>
<details>
  <summary>Chỉ mở sau khi làm xong</summary>
  <p>Dưới đây là toàn bộ lời giải tham khảo theo kiến trúc MVC đã chạy kiểm chứng thật (đo trên máy soạn macOS arm64, Node v26.8.1, Express 5.3.0, Mongoose 9.11.4, MongoDB 7.0.48 — xanh trọn 16/16 ca kiểm thử nghiệm thu hai lần liên tiếp).</p>
  <h4>1. Cấu hình &amp; Tiện ích (<code>config/env.js</code>, <code>utils/AppError.js</code>, <code>utils/wrapAsync.js</code>)</h4>
  <p><em>Vì sao làm vậy:</em> Kiểm tra biến môi trường fail-fast giúp chặn đứng tình trạng deploy xanh <code>/api/health</code> nhưng nổ <code>500</code> lúc đăng nhập (bài 6.1); <code>AppError</code> tách rạch ròi lỗi nghiệp vụ khỏi HTTP; <code>wrapAsync</code> giúp cùng mã nguồn chạy an toàn cả ở Express 4 phòng thi lẫn Express 5.</p>
  <pre><code class="language-javascript">// ===== config/env.js =====
require('dotenv').config();

function loadConfig(env = process.env) {
  const missing = [];
  if (!env.MONGODB_URI) missing.push('MONGODB_URI');
  if (!env.JWT_SECRET) missing.push('JWT_SECRET');
  if (missing.length) {
    throw new Error(&#96;Missing required environment variables: &#36;{missing.join(', ')}&#96;);
  }
  if (env.JWT_SECRET.length &lt; 16) {
    throw new Error('JWT_SECRET must be at least 16 characters long');
  }
  const port = Number(env.PORT || 9999);
  if (!Number.isInteger(port) || port &lt; 1 || port &gt; 65535) {
    throw new Error(&#96;Invalid PORT: &#36;{env.PORT}&#96;);
  }
  return {
    port,
    mongodbUri: env.MONGODB_URI,
    jwtSecret: env.JWT_SECRET,
    corsOrigins: (env.CORS_ORIGINS || 'http://localhost:5173')
      .split(',')
      .map((s) =&gt; s.trim())
      .filter(Boolean),
    loginRateLimitMax: Number(env.LOGIN_RATE_LIMIT_MAX || 10),
    nodeEnv: env.NODE_ENV || 'development',
  };
}

module.exports = { loadConfig };

// ===== utils/AppError.js =====
class AppError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.statusCode = statusCode;
    if (details) this.details = details;
  }
}

module.exports = { AppError };

// ===== utils/wrapAsync.js =====
// Express 5 forwards rejected async handlers automatically, but wrapAsync keeps the same code safe on Express 4 (used in many PE rooms).
function wrapAsync(fn) {
  return (req, res, next) =&gt; Promise.resolve(fn(req, res, next)).catch(next);
}

module.exports = { wrapAsync };</code></pre>
  <h4>2. Các Model Mongoose &amp; Index (<code>models/User.js</code>, <code>models/Room.js</code>, <code>models/Booking.js</code>)</h4>
  <p><em>Vì sao làm vậy:</em> <code>select: false</code> trên <code>User.password</code> chặn rò mật khẩu mặc định ở mọi truy vấn và <code>.populate()</code>; partial unique index trên <code>Booking</code> khoá chặt tranh chấp đồng thời ngay trong lõi MongoDB nhưng vẫn mở khoá khi đơn chuyển sang <code>CANCELLED</code>.</p>
  <pre><code class="language-javascript">// ===== models/User.js =====
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['STUDENT', 'ADMIN'], default: 'STUDENT' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);

// ===== models/Room.js =====
const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    building: { type: String, required: true, enum: ['Alpha', 'Beta', 'Delta', 'Gamma'], trim: true },
    seats: { type: Number, required: true, min: 1, max: 200 },
    status: { type: String, enum: ['ACTIVE', 'MAINTENANCE'], default: 'ACTIVE' },
    equipment: { type: [String], default: [] },
    imageUrl: { type: String, default: null },
  },
  { timestamps: true }
);

roomSchema.index({ building: 1, status: 1, seats: -1 });

module.exports = mongoose.model('Room', roomSchema);

// ===== models/Booking.js =====
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true, match: /^&#92;d{4}-&#92;d{2}-&#92;d{2}$/ },
    slot: { type: Number, required: true, min: 1, max: 6 },
    purpose: { type: String, required: true, trim: true, minlength: 3, maxlength: 200 },
    status: { type: String, enum: ['CONFIRMED', 'CANCELLED'], default: 'CONFIRMED' },
  },
  { timestamps: true }
);

// Partial unique index: prevents concurrent double-booking for CONFIRMED rows while allowing re-booking after CANCELLED.
bookingSchema.index(
  { room: 1, date: 1, slot: 1 },
  { unique: true, partialFilterExpression: { status: 'CONFIRMED' } }
);
bookingSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('Booking', bookingSchema);</code></pre>
  <h4>3. Lược đồ kiểm dữ liệu &amp; Middleware (<code>schemas/</code>, <code>middlewares/</code>)</h4>
  <p><em>Vì sao làm vậy:</em> Zod <code>.strict()</code> chặn ngay cửa đòn gán trường lạ (<code>role: &#39;ADMIN&#39;</code>) và toán tử NoSQL; tập trung toàn bộ ánh xạ lỗi trong <code>errorHandler.js</code> giúp controller gọn sạch, không lặp <code>try/catch</code>.</p>
  <pre><code class="language-javascript">// ===== schemas/validation.js =====
const { z } = require('zod');

const registerSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().transform((s) =&gt; s.toLowerCase()),
    password: z.string().min(8).max(72),
  })
  .strict();

const loginSchema = z
  .object({
    email: z.string().trim().email().transform((s) =&gt; s.toLowerCase()),
    password: z.string().min(1).max(72),
  })
  .strict();

const createRoomSchema = z
  .object({
    code: z.string().trim().min(2).max(20).transform((s) =&gt; s.toUpperCase()),
    name: z.string().trim().min(2).max(120),
    building: z.enum(['Alpha', 'Beta', 'Delta', 'Gamma']),
    seats: z.number().int().min(1).max(200),
    status: z.enum(['ACTIVE', 'MAINTENANCE']).optional(),
    equipment: z.array(z.string().trim().min(1)).max(20).optional(),
  })
  .strict();

const updateRoomSchema = createRoomSchema.partial().strict();

const createBookingSchema = z
  .object({
    roomId: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid roomId ObjectId'),
    date: z.string().regex(/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/, 'date must be YYYY-MM-DD'),
    slot: z.number().int().min(1).max(6),
    purpose: z.string().trim().min(3).max(200),
  })
  .strict();

module.exports = {
  registerSchema,
  loginSchema,
  createRoomSchema,
  updateRoomSchema,
  createBookingSchema,
};

// ===== middlewares/validate.js =====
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

module.exports = { validateBody };

// ===== middlewares/auth.js =====
const jwt = require('jsonwebtoken');

function createAuthMiddleware(jwtSecret) {
  function requireAuth(req, res, next) {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing Bearer token' });
    }
    const token = header.slice(7).trim();
    try {
      const payload = jwt.verify(token, jwtSecret);
      req.user = { id: payload.sub, role: payload.role, email: payload.email };
      next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  }

  function requireRole(...allowedRoles) {
    return (req, res, next) =&gt; {
      if (!req.user) {
        return res.status(401).json({ error: 'Unauthenticated' });
      }
      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ error: 'Forbidden: insufficient role' });
      }
      next();
    };
  }

  return { requireAuth, requireRole };
}

module.exports = { createAuthMiddleware };

// ===== middlewares/upload.js =====
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const multer = require('multer');
const { AppError } = require('../utils/AppError');

const ALLOWED_MIME = new Map([
  ['image/png', '.png'],
  ['image/jpeg', '.jpg'],
  ['image/webp', '.webp'],
]);

function createRoomImageUpload(uploadsDir) {
  fs.mkdirSync(uploadsDir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (req, file, cb) =&gt; cb(null, uploadsDir),
    filename: (req, file, cb) =&gt; {
      const ext = ALLOWED_MIME.get(file.mimetype) || '.bin';
      cb(null, &#96;room-&#36;{crypto.randomUUID()}&#36;{ext}&#96;);
    },
  });

  return multer({
    storage,
    limits: { fileSize: 512 * 1024, files: 1 },
    fileFilter: (req, file, cb) =&gt; {
      if (!ALLOWED_MIME.has(file.mimetype)) {
        return cb(new AppError(400, 'Only PNG, JPEG, and WebP images are allowed'));
      }
      cb(null, true);
    },
  });
}

module.exports = { createRoomImageUpload };

// ===== middlewares/errorHandler.js =====
const multer = require('multer');
const { AppError } = require('../utils/AppError');

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'Uploaded file exceeds 512 KB limit' });
    }
    return res.status(400).json({ error: &#96;Upload error: &#36;{err.message}&#96; });
  }

  if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({ error: 'Malformed JSON body' });
  }

  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request payload too large' });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({ error: &#96;Invalid &#36;{err.path}: &#36;{err.value}&#96; });
  }

  if (err?.name === 'ValidationError') {
    const details = Object.values(err.errors || {}).map((e) =&gt; ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({ error: 'Schema validation failed', details });
  }

  if (err?.code === 11000) {
    const keys = Object.keys(err.keyPattern || {});
    return res.status(409).json({
      error: &#96;Duplicate conflict on &#36;{keys.join(', ') || 'unique field'}&#96;,
    });
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error('[ERROR]', err);
  }
  const body = { error: 'Internal Server Error' };
  if (process.env.NODE_ENV === 'development') {
    body.message = err.message;
  }
  return res.status(500).json(body);
}

module.exports = { errorHandler };</code></pre>
  <h4>4. Tầng Service nghiệp vụ (<code>services/</code>)</h4>
  <p><em>Vì sao làm vậy:</em> Gom toàn bộ luật nghiệp vụ (băm bcrypt, kiểm trạng thái bảo trì, kiểm quyền huỷ đơn, dọn ảnh cũ trên đĩa, Aggregation Pipeline) vào hàm bất đồng bộ thuần để vừa dùng chung giữa REST với EJS vừa dễ viết unit test độc lập HTTP.</p>
  <pre><code class="language-javascript">// ===== services/auth.service.js =====
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AppError } = require('../utils/AppError');

async function register({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: passwordHash,
    role: 'STUDENT',
  });
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

async function login({ email, password }, jwtSecret) {
  const user = await User.findOne({ email }).select('+password');
  const valid = user ? await bcrypt.compare(password, user.password) : false;
  if (!user || !valid) {
    throw new AppError(401, 'Invalid credentials');
  }
  const token = jwt.sign(
    { sub: String(user._id), role: user.role, email: user.email },
    jwtSecret,
    { expiresIn: '2h' }
  );
  return {
    token,
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

async function getProfile(userId) {
  const user = await User.findById(userId).lean();
  if (!user) throw new AppError(404, 'User not found');
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

module.exports = { register, login, getProfile };

// ===== services/room.service.js =====
const fs = require('node:fs/promises');
const path = require('node:path');
const Room = require('../models/Room');
const { AppError } = require('../utils/AppError');

const ALLOWED_SORTS = new Set(['code', '-code', 'seats', '-seats', 'name', '-name', 'createdAt', '-createdAt']);

function escapeRegex(str) {
  return String(str).replace(/[.*+?^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;');
}

async function listRooms(query = {}) {
  const filter = {};
  if (typeof query.q === 'string' &amp;&amp; query.q.trim()) {
    const rx = new RegExp(escapeRegex(query.q.trim()), 'i');
    filter.$or = [{ code: rx }, { name: rx }];
  }
  if (typeof query.building === 'string' &amp;&amp; query.building.trim()) {
    filter.building = query.building.trim();
  }
  if (typeof query.status === 'string' &amp;&amp; query.status.trim()) {
    filter.status = query.status.trim().toUpperCase();
  }
  if (query.minSeats !== undefined &amp;&amp; query.minSeats !== '') {
    const minSeats = Number(query.minSeats);
    if (!Number.isFinite(minSeats) || minSeats &lt; 0) {
      throw new AppError(400, 'minSeats must be a non-negative number');
    }
    filter.seats = { $gte: minSeats };
  }

  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(query.limit, 10) || 10));
  const sort = ALLOWED_SORTS.has(query.sort) ? query.sort : 'code';

  const [items, total] = await Promise.all([
    Room.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Room.countDocuments(filter),
  ]);

  return {
    items,
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

async function listRoomsForView(building) {
  const filter = building ? { building: String(building).trim() } : {};
  return Room.find(filter).sort({ code: 1 }).lean();
}

async function getRoomById(id) {
  const room = await Room.findById(id).lean();
  if (!room) throw new AppError(404, 'Room not found');
  return room;
}

async function createRoom(data) {
  const room = await Room.create(data);
  return room.toObject();
}

async function updateRoom(id, data) {
  const updated = await Room.findByIdAndUpdate(id, data, {
    runValidators: true,
    returnDocument: 'after',
  }).lean();
  if (!updated) throw new AppError(404, 'Room not found');
  return updated;
}

async function setRoomImage(id, filename, uploadsDir) {
  const existing = await Room.findById(id);
  if (!existing) {
    await fs.unlink(path.join(uploadsDir, path.basename(filename))).catch(() =&gt; {});
    throw new AppError(404, 'Room not found');
  }
  const previous = existing.imageUrl;
  existing.imageUrl = &#96;/uploads/&#36;{path.basename(filename)}&#96;;
  await existing.save();

  if (previous &amp;&amp; previous.startsWith('/uploads/')) {
    await fs.unlink(path.join(uploadsDir, path.basename(previous))).catch(() =&gt; {});
  }
  return existing.toObject();
}

async function deleteRoom(id, uploadsDir) {
  const deleted = await Room.findByIdAndDelete(id).lean();
  if (!deleted) throw new AppError(404, 'Room not found');
  if (deleted.imageUrl &amp;&amp; deleted.imageUrl.startsWith('/uploads/')) {
    await fs.unlink(path.join(uploadsDir, path.basename(deleted.imageUrl))).catch(() =&gt; {});
  }
}

module.exports = {
  listRooms,
  listRoomsForView,
  getRoomById,
  createRoom,
  updateRoom,
  setRoomImage,
  deleteRoom,
};

// ===== services/booking.service.js =====
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const { AppError } = require('../utils/AppError');

async function listBookings(user, query = {}) {
  const filter = {};
  if (user.role !== 'ADMIN') {
    filter.user = user.id;
  }
  if (typeof query.date === 'string' &amp;&amp; query.date.trim()) {
    filter.date = query.date.trim();
  }
  if (typeof query.status === 'string' &amp;&amp; query.status.trim()) {
    filter.status = query.status.trim().toUpperCase();
  }

  const items = await Booking.find(filter)
    .sort({ date: 1, slot: 1 })
    .populate('room', 'code name building seats status')
    .populate('user', 'name email role')
    .lean();

  return { items, total: items.length };
}

async function createBooking(userId, { roomId, date, slot, purpose }) {
  const room = await Room.findById(roomId).lean();
  if (!room) throw new AppError(404, 'Room not found');
  if (room.status !== 'ACTIVE') {
    throw new AppError(409, &#96;Room &#36;{room.code} is under &#36;{room.status} and cannot be booked&#96;);
  }

  const existing = await Booking.findOne({
    room: roomId,
    date,
    slot,
    status: 'CONFIRMED',
  }).lean();
  if (existing) {
    throw new AppError(409, &#96;Room &#36;{room.code} is already booked on &#36;{date} slot &#36;{slot}&#96;);
  }

  // Concurrent requests that pass findOne simultaneously are still blocked by the partial unique index (E11000 -&gt; 409).
  const created = await Booking.create({
    room: roomId,
    user: userId,
    date,
    slot,
    purpose,
    status: 'CONFIRMED',
  });

  return Booking.findById(created._id)
    .populate('room', 'code name building seats status')
    .populate('user', 'name email role')
    .lean();
}

async function cancelBooking(bookingId, actor) {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new AppError(404, 'Booking not found');

  const isOwner = String(booking.user) === String(actor.id);
  if (!isOwner &amp;&amp; actor.role !== 'ADMIN') {
    throw new AppError(403, 'Forbidden: you can only cancel your own booking');
  }
  if (booking.status === 'CANCELLED') {
    throw new AppError(409, 'Booking is already cancelled');
  }

  booking.status = 'CANCELLED';
  await booking.save();

  return Booking.findById(booking._id)
    .populate('room', 'code name building seats status')
    .populate('user', 'name email role')
    .lean();
}

async function getRoomUsageReport() {
  const items = await Booking.aggregate([
    { $match: { status: 'CONFIRMED' } },
    {
      $group: {
        _id: '$room',
        confirmedBookings: { $sum: 1 },
        distinctDates: { $addToSet: '$date' },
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
        confirmedBookings: 1,
        activeDays: { $size: '$distinctDates' },
      },
    },
    { $sort: { confirmedBookings: -1, roomCode: 1 } },
  ]);
  return { items };
}

module.exports = {
  listBookings,
  createBooking,
  cancelBooking,
  getRoomUsageReport,
};</code></pre>
  <h4>5. Tầng Controller &amp; Router (<code>controllers/</code>, <code>routes/</code>)</h4>
  <p><em>Vì sao làm vậy:</em> Mỗi hàm controller chỉ dài 3–6 dòng: nhận dữ liệu đã sạch, gọi đúng một hàm service và trả đúng mã trạng thái HTTP (<code>201 + Location</code>, <code>204</code>, <code>200</code>, hoặc <code>res.render</code>).</p>
  <pre><code class="language-javascript">// ===== controllers/auth.controller.js =====
const authService = require('../services/auth.service');

function createAuthController(jwtSecret) {
  return {
    register: async (req, res) =&gt; {
      const user = await authService.register(req.body);
      res.status(201).json(user);
    },
    login: async (req, res) =&gt; {
      const result = await authService.login(req.body, jwtSecret);
      res.json(result);
    },
    me: async (req, res) =&gt; {
      const user = await authService.getProfile(req.user.id);
      res.json(user);
    },
  };
}

module.exports = { createAuthController };

// ===== controllers/room.controller.js =====
const roomService = require('../services/room.service');
const { AppError } = require('../utils/AppError');

function createRoomController(uploadsDir) {
  return {
    list: async (req, res) =&gt; {
      const data = await roomService.listRooms(req.query);
      res.json(data);
    },
    getOne: async (req, res) =&gt; {
      const room = await roomService.getRoomById(req.params.id);
      res.json(room);
    },
    create: async (req, res) =&gt; {
      const room = await roomService.createRoom(req.body);
      res.status(201).location(&#96;/api/rooms/&#36;{room._id}&#96;).json(room);
    },
    update: async (req, res) =&gt; {
      const room = await roomService.updateRoom(req.params.id, req.body);
      res.json(room);
    },
    uploadImage: async (req, res) =&gt; {
      if (!req.file) throw new AppError(400, 'Image file is required in field "image"');
      const room = await roomService.setRoomImage(req.params.id, req.file.filename, uploadsDir);
      res.json(room);
    },
    remove: async (req, res) =&gt; {
      await roomService.deleteRoom(req.params.id, uploadsDir);
      res.status(204).end();
    },
    renderPage: async (req, res) =&gt; {
      const selectedBuilding = typeof req.query.building === 'string' ? req.query.building.trim() : '';
      const rooms = await roomService.listRoomsForView(selectedBuilding);
      res.render('rooms', { rooms, selectedBuilding });
    },
  };
}

module.exports = { createRoomController };

// ===== controllers/booking.controller.js =====
const bookingService = require('../services/booking.service');

const bookingController = {
  list: async (req, res) =&gt; {
    const data = await bookingService.listBookings(req.user, req.query);
    res.json(data);
  },
  create: async (req, res) =&gt; {
    const booking = await bookingService.createBooking(req.user.id, req.body);
    res.status(201).location(&#96;/api/bookings/&#36;{booking._id}&#96;).json(booking);
  },
  cancel: async (req, res) =&gt; {
    const booking = await bookingService.cancelBooking(req.params.id, req.user);
    res.json(booking);
  },
  roomUsageReport: async (req, res) =&gt; {
    const report = await bookingService.getRoomUsageReport();
    res.json(report);
  },
};

module.exports = { bookingController };

// ===== routes/auth.routes.js =====
const express = require('express');
const { validateBody } = require('../middlewares/validate');
const { registerSchema, loginSchema } = require('../schemas/validation');
const { wrapAsync } = require('../utils/wrapAsync');

function createAuthRouter({ authController, requireAuth, loginLimiter }) {
  const router = express.Router();
  router.post('/register', validateBody(registerSchema), wrapAsync(authController.register));
  router.post('/login', loginLimiter, validateBody(loginSchema), wrapAsync(authController.login));
  router.get('/me', requireAuth, wrapAsync(authController.me));
  return router;
}

module.exports = { createAuthRouter };

// ===== routes/room.routes.js =====
const express = require('express');
const { validateBody } = require('../middlewares/validate');
const { createRoomSchema, updateRoomSchema } = require('../schemas/validation');
const { wrapAsync } = require('../utils/wrapAsync');

function createRoomRouter({ roomController, requireAuth, requireRole, upload }) {
  const router = express.Router();
  router.get('/', wrapAsync(roomController.list));
  router.get('/:id', wrapAsync(roomController.getOne));
  router.post('/', requireAuth, requireRole('ADMIN'), validateBody(createRoomSchema), wrapAsync(roomController.create));
  router.put('/:id', requireAuth, requireRole('ADMIN'), validateBody(updateRoomSchema), wrapAsync(roomController.update));
  router.post('/:id/image', requireAuth, requireRole('ADMIN'), upload.single('image'), wrapAsync(roomController.uploadImage));
  router.delete('/:id', requireAuth, requireRole('ADMIN'), wrapAsync(roomController.remove));
  return router;
}

module.exports = { createRoomRouter };

// ===== routes/booking.routes.js =====
const express = require('express');
const { validateBody } = require('../middlewares/validate');
const { createBookingSchema } = require('../schemas/validation');
const { wrapAsync } = require('../utils/wrapAsync');

function createBookingRouter({ bookingController, requireAuth }) {
  const router = express.Router();
  router.get('/', requireAuth, wrapAsync(bookingController.list));
  router.post('/', requireAuth, validateBody(createBookingSchema), wrapAsync(bookingController.create));
  router.patch('/:id/cancel', requireAuth, wrapAsync(bookingController.cancel));
  return router;
}

module.exports = { createBookingRouter };

// ===== routes/report.routes.js =====
const express = require('express');
const { wrapAsync } = require('../utils/wrapAsync');

function createReportRouter({ bookingController, requireAuth, requireRole }) {
  const router = express.Router();
  router.get('/room-usage', requireAuth, requireRole('ADMIN'), wrapAsync(bookingController.roomUsageReport));
  return router;
}

module.exports = { createReportRouter };</code></pre>
  <h4>6. Giao diện EJS an toàn (<code>views/rooms.ejs</code>)</h4>
  <p><em>Vì sao làm vậy:</em> Mọi biến động đều in qua thẻ <code>&lt;%= ... %&gt;</code>, biến mọi chuỗi độc hại như <code>&lt;script&gt;</code> thành thực thể HTML vô hại.</p>
  <pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8" /&gt;
  &lt;title&gt;LabFlow — Campus Lab Rooms&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;LabFlow — Campus Lab Rooms&lt;/h1&gt;
  &lt;% if (selectedBuilding) { %&gt;
    &lt;p&gt;Filtered by building: &lt;strong&gt;&lt;%= selectedBuilding %&gt;&lt;/strong&gt;&lt;/p&gt;
  &lt;% } %&gt;
  &lt;% if (!rooms.length) { %&gt;
    &lt;p&gt;No rooms found.&lt;/p&gt;
  &lt;% } else { %&gt;
    &lt;table&gt;
      &lt;thead&gt;
        &lt;tr&gt;&lt;th&gt;Code&lt;/th&gt;&lt;th&gt;Name&lt;/th&gt;&lt;th&gt;Building&lt;/th&gt;&lt;th&gt;Seats&lt;/th&gt;&lt;th&gt;Status&lt;/th&gt;&lt;th&gt;Photo&lt;/th&gt;&lt;/tr&gt;
      &lt;/thead&gt;
      &lt;tbody&gt;
        &lt;% rooms.forEach(function (room) { %&gt;
          &lt;tr&gt;
            &lt;td&gt;&lt;strong&gt;&lt;%= room.code %&gt;&lt;/strong&gt;&lt;/td&gt;
            &lt;td&gt;&lt;%= room.name %&gt;&lt;/td&gt;
            &lt;td&gt;&lt;%= room.building %&gt;&lt;/td&gt;
            &lt;td&gt;&lt;%= room.seats %&gt;&lt;/td&gt;
            &lt;td&gt;&lt;%= room.status %&gt;&lt;/td&gt;
            &lt;td&gt;
              &lt;% if (room.imageUrl) { %&gt;
                &lt;a href="&lt;%= room.imageUrl %&gt;"&gt;View&lt;/a&gt;
              &lt;% } else { %&gt;
                —
              &lt;% } %&gt;
            &lt;/td&gt;
          &lt;/tr&gt;
        &lt;% }) %&gt;
      &lt;/tbody&gt;
    &lt;/table&gt;
  &lt;% } %&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
  <h4>7. Lắp ghép ứng dụng &amp; Khởi chạy Server (<code>app.js</code>, <code>server.js</code>)</h4>
  <p><em>Vì sao làm vậy:</em> Tách <code>createApp(config)</code> khỏi <code>server.js</code> giúp dễ kiểm thử; gọi <code>syncIndexes()</code> xong rồi mới <code>app.listen()</code> đảm bảo ổ khoá chống đặt trùng đã sẵn sàng trước khi nhận request đầu tiên.</p>
  <pre><code class="language-javascript">// ===== app.js =====
const path = require('node:path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { rateLimit } = require('express-rate-limit');
const { createAuthMiddleware } = require('./middlewares/auth');
const { createRoomImageUpload } = require('./middlewares/upload');
const { errorHandler } = require('./middlewares/errorHandler');
const { createAuthController } = require('./controllers/auth.controller');
const { createRoomController } = require('./controllers/room.controller');
const { bookingController } = require('./controllers/booking.controller');
const { createAuthRouter } = require('./routes/auth.routes');
const { createRoomRouter } = require('./routes/room.routes');
const { createBookingRouter } = require('./routes/booking.routes');
const { createReportRouter } = require('./routes/report.routes');
const { wrapAsync } = require('./utils/wrapAsync');

function createApp(config) {
  const app = express();
  const uploadsDir = path.join(__dirname, 'uploads');

  app.set('trust proxy', 1);
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));

  app.use(helmet());
  if (config.nodeEnv !== 'test') {
    app.use(morgan('tiny'));
  }

  const allowedOrigins = new Set(config.corsOrigins);
  app.use(
    cors({
      origin(origin, cb) {
        if (!origin || allowedOrigins.has(origin)) return cb(null, true);
        return cb(null, false);
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '100kb' }));
  app.use('/uploads', express.static(uploadsDir));

  const loginLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: config.loginRateLimitMax,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many login attempts, please try again later' },
  });

  const { requireAuth, requireRole } = createAuthMiddleware(config.jwtSecret);
  const upload = createRoomImageUpload(uploadsDir);
  const authController = createAuthController(config.jwtSecret);
  const roomController = createRoomController(uploadsDir);

  app.get('/api/health', (req, res) =&gt; {
    const db = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    res.json({ status: 'ok', service: 'labflow-capstone', db });
  });

  app.get('/rooms', wrapAsync(roomController.renderPage));

  app.use('/api/auth', createAuthRouter({ authController, requireAuth, loginLimiter }));
  app.use('/api/rooms', createRoomRouter({ roomController, requireAuth, requireRole, upload }));
  app.use('/api/bookings', createBookingRouter({ bookingController, requireAuth }));
  app.use('/api/reports', createReportRouter({ bookingController, requireAuth, requireRole }));

  // Express 5 safe 404 fallback (do NOT use app.all('*', ...) — Express 5 throws on unnamed '*')
  app.use((req, res) =&gt; {
    res.status(404).json({ error: &#96;Route not found: &#36;{req.method} &#36;{req.originalUrl}&#96; });
  });

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };

// ===== server.js =====
const mongoose = require('mongoose');
const { loadConfig } = require('./config/env');
const { createApp } = require('./app');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

async function start() {
  const config = loadConfig();
  await mongoose.connect(config.mongodbUri);
  await Promise.all([User.syncIndexes(), Room.syncIndexes(), Booking.syncIndexes()]);

  const app = createApp(config);
  const server = app.listen(config.port, () =&gt; {
    console.log(&#96;LabFlow Capstone API listening on port &#36;{config.port}&#96;);
  });

  const shutdown = async () =&gt; {
    server.close(async () =&gt; {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

start().catch((err) =&gt; {
  console.error('Startup failed:', err.message);
  process.exit(1);
});</code></pre>
  <h4>8. Kết quả chạy kiểm thử nghiệm thu thật</h4>
  <div class="out">=== Run 1: npm test ===
✔ [PE-01] GET /api/health returns 200 with connected DB
✔ [PE-02] POST /api/auth/register forces STUDENT role, hides password, rejects duplicate 409
✔ [PE-03] POST /api/auth/login returns JWT and uniform 401 for wrong password or unknown email
✔ [PE-04] Protected routes reject missing/tampered JWT (401) and STUDENT on ADMIN route (403)
✔ [PE-05] ADMIN CRUD on /api/rooms with 201+Location, validation on PUT, and 204 DELETE
✔ [PE-06] Invalid ObjectId returns 400 (CastError) and missing room returns 404
✔ [PE-07] POST /api/bookings creates 201, blocks MAINTENANCE room (409), blocks overlap (409)
✔ [PE-08] GET /api/bookings populates room and user without leaking password
✔ [PE-09] GET /rooms renders EJS HTML safely and escapes Stored XSS payload
✔ [PE-10] Unknown API route returns JSON 404 and malformed JSON body returns 400
✔ [PRO-11] GET /api/rooms supports search (?q=), filter, sort &amp; pagination
✔ [PRO-12] PATCH /api/bookings/:id/cancel enforces ownership (403) and frees slot for re-booking
✔ [PRO-13] Concurrent double-booking yields exactly one 201 and one 409 (partial unique index)
✔ [PRO-14] POST /api/rooms/:id/image accepts PNG via Multer, rejects .txt (400) and &gt;512KB (413)
✔ [PRO-15] CORS allows React origin (OPTIONS 204), blocks evil origin without 500, Helmet hides X-Powered-By
✔ [PRO-16] Zod strict blocks mass assignment (400), Aggregation report works, login rate-limit returns 429
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0

=== Run 2 (idempotency check): npm test ===
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0

=== Run 3 (PE-only filter): node --test --test-reporter=spec --test-name-pattern="^&#92;[PE-" test/acceptance.test.mjs ===
✔ [PE-01] GET /api/health returns 200 with connected DB
✔ [PE-02] POST /api/auth/register forces STUDENT role, hides password, rejects duplicate 409
✔ [PE-03] POST /api/auth/login returns JWT and uniform 401 for wrong password or unknown email
✔ [PE-04] Protected routes reject missing/tampered JWT (401) and STUDENT on ADMIN route (403)
✔ [PE-05] ADMIN CRUD on /api/rooms with 201+Location, validation on PUT, and 204 DELETE
✔ [PE-06] Invalid ObjectId returns 400 (CastError) and missing room returns 404
✔ [PE-07] POST /api/bookings creates 201, blocks MAINTENANCE room (409), blocks overlap (409)
✔ [PE-08] GET /api/bookings populates room and user without leaking password
✔ [PE-09] GET /rooms renders EJS HTML safely and escapes Stored XSS payload
✔ [PE-10] Unknown API route returns JSON 404 and malformed JSON body returns 400
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<p>Đã xanh trọn 16/16 ca kiểm thử? Hãy nâng LabFlow API lên tầm dự án thực chiến SWP391 / OJT bằng 4 phần mở rộng tự chọn dưới đây (mỗi ý đều có tiêu chí tự kiểm rõ ràng):</p>
<ol>
  <li><strong>Xoay vòng Refresh Token &amp; Thu hồi khi đăng xuất (Ch.5 &amp; Ch.8):</strong> Rút hạn dùng access token JWT xuống <code>15m</code>, phát hành thêm refresh token 7 ngày chỉ lưu bản băm SHA-256 trong collection <code>RefreshToken</code> (<code>user</code>, <code>tokenHash</code>, <code>expiresAt</code>, <code>revokedAt</code>), và bổ sung <code>POST /api/auth/refresh</code> (xoay vòng token cũ &rarr; đánh dấu thu hồi &rarr; cấp cặp mới) cùng <code>POST /api/auth/logout</code>. <strong>Đạt khi:</strong> gọi <code>/api/auth/refresh</code> lần đầu nhận access token mới dùng được, còn gửi lại refresh token đã xoay vòng hoặc đã đăng xuất phải trả <code>401</code>.</li>
  <li><strong>Xoá mềm phòng (Soft-Delete) mà không gãy lịch sử đặt phòng (Ch.3 &amp; Ch.4):</strong> Thay xoá cứng <code>findByIdAndDelete</code> bằng trường <code>deletedAt: { type: Date, default: null }</code> trên <code>Room</code>, đổi unique index trên <code>code</code> thành partial unique index với <code>partialFilterExpression: { deletedAt: null }</code>, mặc định ẩn phòng đã xoá mềm khỏi <code>GET /api/rooms</code> và <code>GET /rooms</code>, đồng thời chặn đặt mới vào phòng đã xoá (<code>404</code>/<code>409</code>). <strong>Đạt khi:</strong> xoá một phòng đã có lịch sử đặt thì <code>GET /api/rooms</code> không còn hiện phòng đó, <code>GET /api/bookings</code> và <code>/api/reports/room-usage</code> vẫn populate đủ <code>code</code>/<code>name</code> cũ (không bị <code>room: null</code>), và tạo phòng mới dùng lại đúng mã <code>code</code> cũ vẫn trả <code>201</code>.</li>
  <li><strong>Kiểm thử tải đua đồng thời 20 request &amp; đặt lại sau huỷ (Ch.8):</strong> Viết thêm ca kiểm thử bắn đồng thời 20 request <code>POST /api/bookings</code> qua <code>Promise.all</code> vào cùng một <code>(room, date, slot)</code>, huỷ đơn duy nhất thắng cuộc, rồi bắn tiếp đợt thứ hai 20 request vào đúng slot đó. <strong>Đạt khi:</strong> đợt 1 trả đúng <strong>1</strong> mã <code>201</code> và <strong>19</strong> mã <code>409</code> (không có mã <code>500</code> nào), MongoDB chỉ lưu đúng <code>1</code> bản ghi <code>CONFIRMED</code> cho slot đó, và đợt 2 lặp lại đúng tỷ lệ <code>1 &times; 201</code> + <code>19 &times; 409</code>.</li>
  <li><strong>Phân trang kiểu con trỏ (Cursor-Based / Keyset Pagination) cho <code>GET /api/rooms</code> (Ch.3 &amp; Ch.8):</strong> Hỗ trợ <code>?cursor=&lt;lastObjectId&gt;&amp;limit=10</code> truy vấn theo <code>{ _id: { &#36;gt: cursor } }</code>, sắp xếp <code>{ _id: 1 }</code> và trả về <code>{ items, nextCursor, hasMore }</code> để trang sâu không bị quét chậm kiểu <code>.skip(10000)</code>. <strong>Đạt khi:</strong> duyệt hết các trang theo <code>nextCursor</code> lấy đủ mọi phòng đúng một lần (không trùng, không sót), gửi cursor sai định dạng trả <code>400</code>, và <code>explain(&#39;executionStats&#39;)</code> xác nhận <code>IXSCAN</code> trên chỉ mục <code>_id_</code>.</li>
</ol>

<h3>🎤 Câu hỏi bảo vệ</h3>
<p>Khi bảo vệ project SDN302 / SWP391 hoặc phỏng vấn thực tập OJT tại FPT Software, hội đồng sẽ mở thẳng code của bạn để hỏi &ldquo;vì sao làm thế?&rdquo; hoặc ném một đoạn log lỗi lên màn hình yêu cầu bắt bệnh tại chỗ. Hãy luyện trả lời trôi chảy 12 câu hỏi sau (gồm 2 tình huống chẩn đoán sự cố) trong 30–60 giây mỗi câu:</p>
<ol>
  <li><strong>Vì sao bạn dùng <code>bcrypt.hash</code> / <code>bcrypt.compare</code> bất đồng bộ thay vì <code>hashSync</code> trong route Express? (Ch.1 &amp; Ch.5)</strong><br /><em>Trả lời mẫu:</em> Node.js chạy JavaScript trên một luồng event loop duy nhất. Bcrypt cố tình nặng CPU để làm chậm tấn công dò mật khẩu; nếu dùng <code>hashSync</code> sẽ khoá cứng event loop khiến cả <code>/api/health</code> đứng hình với mọi người dùng khác. Bản bất đồng bộ đẩy việc băm sang thread pool của libuv để luồng chính tiếp tục phục vụ request khác.</li>
  <li><strong>Vì sao phải tách <code>routes &rarr; controllers &rarr; services &rarr; models</code> thay vì viết thẳng lệnh Mongoose trong <code>app.js</code>? (Ch.4)</strong><br /><em>Trả lời mẫu:</em> Tách lớp giúp logic nghiệp vụ không dính vào chi tiết HTTP (<code>req</code>/<code>res</code>). Nhờ vậy cả API JSON <code>GET /api/rooms</code> lẫn trang EJS <code>GET /rooms</code> đều dùng chung <code>room.service.js</code>, và tầng service dễ viết unit test mà không cần bật Express.</li>
  <li><strong>Trong code đã kiểm tra <code>Booking.findOne(...)</code> trước khi tạo đơn rồi — vì sao vẫn cần thêm partial unique index? (Ch.3 &amp; Ch.8)</strong><br /><em>Trả lời mẫu:</em> Kiểm-rồi-chèn ở tầng Node dính lỗi tranh chấp đồng thời (race condition): hai request tới cùng mili-giây đều thấy &ldquo;chưa có ai đặt&rdquo; và cùng chèn được hai đơn trùng nhau. Partial unique index ở MongoDB thực thi tính duy nhất nguyên tử ở tầng CSDL cho các bản ghi <code>CONFIRMED</code>, đồng thời vẫn cho phép đặt lại ngay khi đơn cũ bị chuyển sang <code>CANCELLED</code>.</li>
  <li><strong>Phân biệt mã <code>401</code> và <code>403</code> trong LabFlow, và vì sao đăng nhập sai email hay sai mật khẩu đều trả cùng một câu lỗi? (Ch.5)</strong><br /><em>Trả lời mẫu:</em> <code>401 Unauthorized</code> nghĩa là chưa xác thực được danh tính (thiếu JWT, JWT giả hoặc hết hạn). <code>403 Forbidden</code> nghĩa là đã biết bạn là ai (JWT hợp lệ, vai trò <code>STUDENT</code>) nhưng không đủ quyền (cần <code>ADMIN</code> hoặc chủ đơn). Trả đồng nhất <code>401 Invalid credentials</code> ngăn kẻ xấu dò xem email nào đã có tài khoản (chống user enumeration).</li>
  <li><strong>Kẻ xấu có đọc hoặc sửa được nội dung bên trong JWT không? <code>jwt.verify()</code> khác gì <code>jwt.decode()</code>? (Ch.5)</strong><br /><em>Trả lời mẫu:</em> Payload JWT chỉ mã hoá Base64URL nên ai cầm token cũng đọc được — vì thế tuyệt đối không bỏ mật khẩu hay bí mật vào payload. Nhưng kẻ xấu không thể sửa <code>role: &quot;STUDENT&quot;</code> thành <code>&quot;ADMIN&quot;</code> mà không làm hỏng chữ ký. <code>jwt.decode()</code> chỉ giải mã mà không kiểm chữ ký (cực kỳ nguy hiểm), còn <code>jwt.verify(token, secret)</code> kiểm tra cả chữ ký lẫn hạn dùng <code>exp</code>.</li>
  <li><strong>Lỗi Stored XSS trong <code>views/rooms.ejs</code> của bộ khởi đầu xảy ra thế nào và bạn sửa bằng cách nào? (Ch.4)</strong><br /><em>Trả lời mẫu:</em> Bộ khởi đầu dùng thẻ <code>&lt;%- room.name %&gt;</code> in nguyên HTML chưa thoát ra trình duyệt, nên nếu tên phòng chứa thẻ <code>&lt;script&gt;</code> thì trình duyệt của mọi người xem trang đều thực thi đoạn mã đó. Đổi sang <code>&lt;%= room.name %&gt;</code> sẽ tự động thoát <code>&lt;</code>, <code>&gt;</code>, dấu ngoặc kép thành thực thể văn bản an toàn.</li>
  <li><strong>Mongoose đã có validation trong Schema rồi, vì sao vẫn cần gắn thêm Zod <code>.strict()</code> ở middleware? (Ch.3 &amp; Ch.8)</strong><br /><em>Trả lời mẫu:</em> Kiểm tra ngay ở ranh giới API bằng Zod <code>.strict()</code> chặn sớm sai kiểu dữ liệu, chặn tiêm toán tử NoSQL (như <code>{ &quot;&#36;ne&quot;: null }</code>) và chặn gán trường lạ (<code>role: &quot;ADMIN&quot;</code>) với thông báo lỗi <code>400</code> rõ từng trường trước khi dữ liệu chạm vào service hay Mongoose.</li>
  <li><strong>Gọi <code>curl</code> với <code>Origin: http://evil.example</code> vẫn nhận HTTP <code>200</code> — có phải cấu hình CORS bị hỏng không? (Ch.5 &amp; Ch.6)</strong><br /><em>Trả lời mẫu:</em> Không — đó chính xác là cơ chế của CORS. CORS do trình duyệt thực thi: vì server không trả header <code>Access-Control-Allow-Origin</code> cho nguồn gốc lạ, trình duyệt đang mở trang <code>evil.example</code> sẽ chặn JavaScript đọc nội dung phản hồi. Công cụ như <code>curl</code> hay Postman bỏ qua CORS, nên dữ liệu nhạy cảm luôn phải bảo vệ bằng JWT + phân quyền chứ không dựa vào CORS.</li>
  <li><strong>Vì sao báo cáo <code>/api/reports/room-usage</code> nên dùng <code>Booking.aggregate()</code> thay vì <code>Booking.find()</code> rồi dùng vòng lặp trong Node? (Ch.8)</strong><br /><em>Trả lời mẫu:</em> Gọi <code>Booking.find()</code> kéo toàn bộ bản ghi lịch sử qua mạng vào RAM của Node và làm nặng luồng event loop. Aggregation Pipeline lọc (<code>&#36;match</code>), gom nhóm (<code>&#36;group</code>), ghép phòng (<code>&#36;lookup</code>) và sắp xếp ngay bên trong động cơ MongoDB rồi chỉ trả về vài dòng kết quả gọn nhẹ.</li>
  <li><strong>Điều gì xảy ra trên production nếu quên đặt <code>JWT_SECRET</code> trên Render hoặc quên <code>app.set(&#39;trust proxy&#39;, 1)</code> sau nginx? (Ch.6 &amp; Ch.8)</strong><br /><em>Trả lời mẫu:</em> Nếu không có fail-fast trong <code>config/env.js</code>, server vẫn lên và <code>/api/health</code> vẫn xanh nhưng mọi lượt đăng nhập nổ <code>500</code> — lỗi âm thầm rất nguy hiểm. Nhờ fail-fast, bản deploy lỗi chết ngay lúc khởi động để nền tảng giữ lại bản cũ đang sống. Còn thiếu <code>trust proxy</code> sau proxy ngược làm <code>req.ip</code> luôn là IP của proxy, khiến một người bị rate limit kéo cả hệ thống ăn <code>429</code>.</li>
  <li><strong>[Sửa sự cố tại chỗ] Một thành viên gắn <code>cors()</code> trong <code>app.js</code> như đoạn mã dưới; chạy <code>curl http://localhost:9999/api/rooms</code> vẫn ra <code>200</code> nhưng React trên <code>http://localhost:5173</code> báo lỗi console sau. Hãy chẩn đoán nguyên nhân và cách sửa ngay tại chỗ. (Ch.2 &amp; Ch.5)</strong>
    <pre><code class="language-text">// Đoạn app.js bị lỗi thứ tự middleware
app.use('/api/rooms', roomRouter);
app.use(cors({ origin: 'http://localhost:5173' }));

// Lỗi trên Console trình duyệt (React ở http://localhost:5173):
Access to fetch at 'http://localhost:9999/api/rooms' from origin 'http://localhost:5173'
has been blocked by CORS policy: Response to preflight request doesn't pass access control check:
No 'Access-Control-Allow-Origin' header is present on the requested resource.</code></pre>
    <em>Trả lời mẫu:</em> Express chạy middleware theo đúng thứ tự đăng ký từ trên xuống. Vì <code>roomRouter</code> đặt <em>trước</em> <code>cors()</code>, request tới <code>/api/rooms</code> khớp router và trả phản hồi xong trước khi <code>cors()</code> kịp chạy nên thiếu hẳn header <code>Access-Control-Allow-Origin</code> (còn <code>curl</code> bỏ qua CORS nên nhìn tưởng bình thường). <strong>Cách sửa:</strong> đưa <code>app.use(cors(...))</code> lên <em>trước</em> mọi router (ngay sau <code>helmet()</code> và <code>morgan()</code>), và với origin lạ thì gọi <code>cb(null, false)</code> chứ không ném lỗi gây <code>500</code>.</li>
  <li><strong>[Sửa sự cố tại chỗ] Trên máy thi PE chạy Express 4, gọi <code>GET /api/rooms/not-a-valid-objectid</code> làm Postman quay vòng mãi tới timeout kèm log dưới, hoặc trả trang HTML <code>500</code> thô thay vì JSON <code>400</code>. Hãy chỉ ra CẢ HAI lỗi trong đoạn mã sau và sửa lại. (Ch.2, Ch.3 &amp; Ch.4)</strong>
    <pre><code class="language-text">// Route và errorHandler lỗi trên Express 4:
router.get('/:id', async (req, res) =&gt; {
  const room = await Room.findById(req.params.id);
  res.json(room);
});
function errorHandler(err, req, res) {
  res.status(err.statusCode || 500).json({ error: err.message });
}

// Log server trên Express 4:
UnhandledPromiseRejectionWarning: CastError: Cast to ObjectId failed for value "not-a-valid-objectid"</code></pre>
    <em>Trả lời mẫu:</em> Có hai lỗi chồng nhau: (1) Khác với Express 5 tự bắt Promise bị reject từ handler <code>async</code> rồi chuyển cho <code>next(err)</code>, <strong>Express 4 bỏ qua Promise bị reject</strong> — nên <code>CastError</code> của Mongoose thành unhandled rejection làm request treo mãi mà không vào <code>errorHandler</code>. (2) Express chỉ nhận diện middleware xử lý lỗi khi hàm có <strong>đủ 4 tham số</strong> <code>(err, req, res, next)</code>; bỏ tham số <code>next</code> làm Express bỏ qua <code>errorHandler</code> và trả trang HTML <code>500</code> mặc định. <strong>Cách sửa:</strong> bọc handler bằng <code>wrapAsync</code> (hoặc <code>try/catch</code> gọi <code>next(err)</code>), viết đủ 4 tham số <code>(err, req, res, next)</code> đặt cuối chuỗi middleware, và ánh xạ <code>err.name === &#39;CastError&#39;</code> sang HTTP <code>400</code>.</li>
</ol>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">MVC + Service Layer (Kiến trúc phân lớp có tầng nghiệp vụ)</span><span class="v">Tách rõ route/controller (xử lý HTTP) khỏi tầng service (luật nghiệp vụ thuần) và model (lược đồ CSDL).</span></div>
  <div class="kv"><span class="k">Partial Unique Index (Chỉ mục duy nhất từng phần)</span><span class="v">Chỉ mục duy nhất của MongoDB kèm điều kiện <code>partialFilterExpression</code>, chỉ áp ràng buộc trùng lên các bản ghi thoả điều kiện (ví dụ đơn <code>CONFIRMED</code>).</span></div>
  <div class="kv"><span class="k">Population (Nạp dữ liệu tham chiếu)</span><span class="v">Cơ chế <code>.populate()</code> của Mongoose giúp thay mã <code>ObjectId</code> bằng thông tin chi tiết từ collection được tham chiếu.</span></div>
  <div class="kv"><span class="k">RBAC (Phân quyền theo vai trò)</span><span class="v">Kiểm soát quyền truy cập endpoint dựa trên vai trò đã xác thực như <code>STUDENT</code> hay <code>ADMIN</code> (trả <code>403</code> khi thiếu quyền).</span></div>
  <div class="kv"><span class="k">Boundary Validation (Kiểm dữ liệu ở ranh giới)</span><span class="v">Kiểm chặt và làm sạch dữ liệu đầu vào một lần duy nhất ngay cửa route (ví dụ Zod <code>.strict()</code>) trước khi vào tầng nghiệp vụ.</span></div>
  <div class="kv"><span class="k">Stored XSS (Chèn mã độc lưu trữ)</span><span class="v">Lỗ hổng xảy ra khi chuỗi chứa <code>&lt;script&gt;</code> lưu trong CSDL bị render thô ra HTML (<code>&lt;%- %&gt;</code> trong EJS) và chạy trong trình duyệt người xem.</span></div>
  <div class="kv"><span class="k">Aggregation Pipeline (Đường ống tổng hợp MongoDB)</span><span class="v">Chuỗi chặng xử lý dữ liệu (<code>&#36;match</code>, <code>&#36;group</code>, <code>&#36;lookup</code>, <code>&#36;project</code>, <code>&#36;sort</code>) chạy trực tiếp trong máy chủ MongoDB.</span></div>
  <div class="kv"><span class="k">Fail-Fast Configuration (Cấu hình chết sớm)</span><span class="v">Kiểm tra các biến môi trường bắt buộc ngay lúc khởi động để server dừng ngay nếu cấu hình thiếu, tránh lỗi âm thầm lúc chạy thật.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Bạn đã ghép trọn vẹn mọi kỹ năng cốt lõi của SDN302 vào một sản phẩm hoàn chỉnh (<strong>LabFlow API</strong>): Express 5 routing/middleware, Mongoose 9 schema/populate, phân lớp MVC có tầng service, render EJS chống XSS, bcrypt + JWT + RBAC, upload Multer, CORS cho React, Zod <code>.strict()</code>, Helmet, rate limiting, partial unique index và Aggregation Pipeline.</li>
  <li>Với <strong>Practical Exam 85 phút</strong>, hãy luyện gõ từ trí nhớ toàn bộ lát cắt <code>[PE-01]..[PE-10]</code> trên cổng <code>9999</code>, viết xong route nào test ngay route đó, và luôn kiểm tra lại gói bài nộp để không dính <code>node_modules/</code>.</li>
  <li>Với <strong>Project cuối kỳ &amp; SWP391</strong>, đừng bao giờ bỏ qua partial unique index chống đặt trùng đồng thời, kiểm tra env fail-fast và smoke-test sau deploy — đó là ranh giới giữa một demo trên lớp với hệ thống dám giao cho người dùng thật.</li>
  <li>Muốn đào sâu hơn nữa sau SDN302? Học tiếp các khoá chuyên sâu <a href="/courses/nodejs">Node.js (Courses)</a>, <a href="/courses/mongodb">MongoDB (Courses)</a>, <a href="/courses/api-design">API &amp; System Design</a>, <a href="/courses/docker">Docker</a>, và theo dõi <a href="/roadmap/nodejs">Lộ trình Node.js</a> hoặc <a href="/roadmap/backend">Lộ trình Backend</a>.</li>
</ul>
<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Express — Error Handling</span><span class="lc-sub">Cách Express 5 tự bắt lỗi từ hàm async và quy tắc viết middleware xử lý lỗi 4 tham số.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/populate.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Mongoose — Populate</span><span class="lc-sub">Cách chọn trường (select), khai báo ref đúng tên model và tránh rò rỉ mật khẩu khi populate.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/manual/crud/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu MongoDB — CRUD Operations</span><span class="lc-sub">Tài liệu chuẩn của MongoDB 7 về truy vấn, chỉ mục và đường ống tổng hợp đứng sau Mongoose.</span></span>
</a>
<a class="link-card" href="https://ejs.co/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">EJS — Embedded JavaScript Templating</span><span class="lc-sub">Bảng cú pháp phân biệt thẻ in có thoát ký tự (&lt;%=) với thẻ in thô (&lt;%-).</span></span>
</a>
<a class="link-card" href="https://github.com/auth0/node-jsonwebtoken" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">node-jsonwebtoken (jsonwebtoken)</span><span class="lc-sub">Hướng dẫn chính thức cho jwt.sign, jwt.verify, hạn dùng token và xử lý lỗi xác minh.</span></span>
</a>
<a class="link-card" href="https://github.com/expressjs/multer" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Multer — Middleware Upload Tệp cho Express</span><span class="lc-sub">Cách cấu hình diskStorage, fileFilter, giới hạn kích thước và bắt mã lỗi MulterError.</span></span>
</a>
</div>
`,
};
