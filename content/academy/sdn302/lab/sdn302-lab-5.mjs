/**
 * server-side-development-nodejs-express-mongodb — 🧪 Lab 5 — Securing LabFlow: bcrypt, Passport Sessions, JWT, CORS, Multer & HTTPS / 🧪 Lab 5 — Bảo mật LabFlow: bcrypt, Session/Passport, JWT, CORS, Multer & HTTPS
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-sdn302/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/sdn302-lab-5.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T22:27.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-sdn302/chay/sdn302-lab-5/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 5 — Securing LabFlow: bcrypt, Passport Sessions, JWT, CORS, Multer & HTTPS|||🧪 Lab 5 — Bảo mật LabFlow: bcrypt, Session/Passport, JWT, CORS, Multer & HTTPS",
  slug: "sdn302-lab-5",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay kiểm toán 6 lỗ hổng bảo mật thật (khai thác trực tiếp 5 lỗi API) và vá toàn diện trên LabFlow: băm mật khẩu bcrypt, xác thực JWT & phân quyền RBAC (401 vs 403), phiên Passport-local lưu trên MongoDB với cookie HttpOnly, giới hạn CORS, upload Multer an toàn kèm tải xuống có xác thực chống path traversal và bật HTTPS cục bộ có chuyển hướng 301.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Hands-on Lab 5 · Authentication, Security, CORS, File Upload &amp; HTTPS</span>
<h2>Harden LabFlow: bcrypt, Passport Sessions, JWT RBAC, CORS, Multer Uploads &amp; Local HTTPS</h2>
<p class="lead">An unprotected REST API works fine on your laptop and turns into a breach five minutes after deployment. In this lab, you audit six real security flaws on a deliberately vulnerable Sprint 4 branch of <strong>LabFlow</strong>, exploit five API flaws live, then lock down every layer — one-way <code>bcrypt</code> password hashing, <code>JWT</code> authentication and role-based access control, MongoDB-backed <code>Passport-local</code> sessions with <code>HttpOnly</code> cookies, strict <code>CORS</code>, hardened <code>Multer</code> uploads with path-traversal-safe downloads, and local <code>HTTPS</code> with <code>301</code> redirect.</p>

<h3>🎬 Scenario</h3>
<p>After refactoring LabFlow into 4-layer MVC in <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-lab-4">Lab 4</a>, your SWP391 team needs to open the backend to the <strong>React frontend</strong> (<code>http://localhost:5173</code>), add login for students and lab admins, allow admins to upload room safety sheets (<code>.pdf</code>) and students to upload lab evidence photos (<code>.png</code>/<code>.jpg</code>), and protect credentials in transit with <strong>HTTPS</strong>.</p>
<p>A teammate pushed a draft &ldquo;auth + upload&rdquo; branch just before the security review. Your tech lead ran a 3-minute red-team audit and rejected the PR with <strong>six critical blockers</strong>:</p>
<ul>
<li><strong>Bug 1 (Broken password security &amp; privilege escalation):</strong> <code>POST /api/auth/register</code> stores plaintext passwords in MongoDB, trusts <code>req.body.role</code> so any student can register as <code>ADMIN</code>, and returns the <code>password</code> field in JSON. Worse, <code>POST /api/auth/login</code> leaks valid emails (<code>&quot;Email not found&quot;</code> vs <code>&quot;Wrong password&quot;</code>) and forgot <code>await</code> before <code>bcrypt.compare(...)</code> — a <code>Promise</code> object is always truthy, so <strong>any wrong password logs in as Admin</strong>!</li>
<li><strong>Bug 2 (Fake JWT verification &amp; missing RBAC):</strong> <code>JWT_SECRET</code> is hardcoded as <code>'secret123'</code>, <code>requireAuth</code> calls <code>jwt.decode()</code> instead of <code>jwt.verify()</code> (accepting forged tokens signed with any secret), the JWT payload leaks the user&#39;s password, and <code>requireRole('ADMIN')</code> is a no-op so any <code>STUDENT</code> can create or delete rooms.</li>
<li><strong>Bug 3 (Unsafe session cookie &amp; broken Passport-local):</strong> The admin session flow uses in-memory <code>MemoryStore</code>, sets <code>httpOnly: false</code> (JavaScript/XSS can steal the session cookie), and forgets <code>{ usernameField: 'email' }</code> in <code>LocalStrategy</code> so logging in with <code>email</code> fails with <code>400 Bad Request</code>.</li>
<li><strong>Bug 4 (Wildcard CORS):</strong> <code>app.use(cors())</code> opens <code>Access-Control-Allow-Origin: *</code> to every site on the internet instead of whitelisting the React frontend origin.</li>
<li><strong>Bug 5 (Unrestricted Multer upload &amp; Path Traversal download):</strong> <code>POST /api/files/upload</code> has no <code>fileFilter</code> and no size limit, writes raw <code>file.originalname</code> to disk, and <code>GET /api/files/:name/download</code> joins <code>req.params.name</code> directly into the filesystem path — letting <code>..%2Fpackage.json</code> download server source files!</li>
<li><strong>Bug 6 (Plaintext HTTP only):</strong> Bearer JWT tokens and session cookies travel unencrypted over HTTP; there is no local <code>https.createServer</code> or HTTP&rarr;HTTPS <code>301</code> redirector yet.</li>
</ul>
<p><strong>Estimated time:</strong> 80–95 minutes (aligned with the 85-minute SDN302 Practical Exam pace). This lab practices every lesson in Chapter 5:
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-9-10-auth">Slot 9–10 — Authentication &amp; Security</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-1-passwords-sessions">Deep-dive 5.1 — Passwords, bcrypt, Session &amp; Passport</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-11-https">Slot 11 — HTTPS &amp; Secure Communication</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-12-upload-download">Slot 12 — File Upload &amp; Download</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-13-cors">Slot 13 — CORS</a>, and
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-2-jwt-cors">Deep-dive 5.2 — JWT, HTTPS, CORS &amp; Upload measured live</a>.
Integrating the real React client and deploying to hosting come next in <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-6-1-react-deploy">Chapter 6</a>.</p>

<div class="callout ok"><p><strong>Everyday mental models for Chapter 5:</strong> Think of <strong>bcrypt</strong> as a <em>one-way coffee grinder</em> — once you grind the password bean into a 60-character hash, nobody can glue the powder back into the original bean; to check a login, you grind the candidate password with the same salt and compare. A <strong>Session</strong> is a <em>motorbike parking ticket</em> — the server stores the actual record in MongoDB and only hands your browser the ticket number inside an <code>HttpOnly</code> cookie. A <strong>JWT</strong> is a <em>movie ticket with an anti-tamper stamp</em> — anyone can read the printed seat and role (Base64URL is NOT encryption), but nobody can change <code>STUDENT</code> to <code>ADMIN</code> without breaking the signature. <strong>CORS</strong> is a <em>browser-side security guard</em> checking whether a web page&#39;s origin is on the guest list before letting JavaScript read the reply — Postman and <code>curl</code> walk right past the browser, so authentication must still guard every API endpoint. <strong>HTTPS/TLS</strong> is a <em>tamper-proof sealed envelope</em> so no one on campus Wi-Fi can read your <code>Authorization: Bearer</code> header. And <strong>Path Traversal</strong> (<code>../</code>) is like a visitor writing <code>../../accounting/payroll</code> on a public document request slip to walk out of the public folder into private server files.</p></div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Transport Layer (HTTPS / TLS)</span><span class="lz-v"><code>https.createServer({ key, cert }, app)</code> encrypts passwords, JWTs, and cookies in transit; HTTP server redirects <code>301</code> &rarr; <code>https://</code>.</span></div>
<div class="lz-layer"><span class="lz-k">2. Browser Boundary (CORS)</span><span class="lz-v"><code>cors({ origin: process.env.CORS_ORIGIN })</code> lets only the trusted React origin read API responses in browsers (never <code>*</code> in production).</span></div>
<div class="lz-layer"><span class="lz-k">3. Identity &amp; Access (bcrypt + JWT + Passport Session)</span><span class="lz-v"><code>bcrypt</code> hashes passwords; <code>requireAuth</code> calls <code>jwt.verify()</code> (<code>401</code>); <code>requireRole('ADMIN')</code> enforces RBAC (<code>403</code>); Passport + <code>MongoStore</code> backs stateful sessions with <code>HttpOnly</code> cookies.</span></div>
<div class="lz-layer"><span class="lz-k">4. File Boundary (Multer + Safe Download)</span><span class="lz-v"><code>diskStorage</code> with UUID names, <code>fileFilter</code> (<code>.pdf</code>/<code>.png</code>/<code>.jpg</code>), <code>512 KB</code> size limit, and <code>path.basename()</code> blocking <code>../</code> path traversal.</span></div>
<div class="lz-layer"><span class="lz-k">5. Data &amp; Secrets (.env + MongoDB 7)</span><span class="lz-v"><code>JWT_SECRET</code> and <code>SESSION_SECRET</code> live only in git-ignored <code>.env</code>; <code>User.password</code> uses <code>select: false</code> so hashes never leak in queries or <code>populate()</code>.</span></div>
</div>

<div class="note-ct"><p><strong>Real-world connection (cuongthai.com):</strong> In production, <strong>cuongthai.com</strong> runs <code>Cloudflare (DNS + proxy) &rarr; nginx &rarr; Docker Compose</code> on one VPS, with uploaded images and videos stored on Cloudflare R2 instead of local disk. That mirrors two Chapter 5 principles: first, TLS certificates in production are managed by Cloudflare/CA and terminated at the reverse proxy (so the Express container behind nginx listens on HTTP); second, on <strong>10/10/2026</strong>, running local dev/test with real production R2 keys left 98 test files inside the production bucket that had to be deleted by hand — proving why separating <code>.env</code> secrets, git-ignoring <code>.env</code> and <code>uploads/</code>, and never committing credentials is mandatory practice.</p></div>

<h3>🎯 Goals and done-when</h3>
<p>By completing this lab hands-on, you will be able to:</p>
<ul>
<li>Reproduce real authentication, authorization, CORS, upload, and path-traversal exploits against an API using HTTP requests and diagnose the exact root cause in code.</li>
<li>Implement safe registration and login with <code>bcrypt</code> (10 salt rounds), <code>select: false</code>, role assignment forced server-side, and uniform <code>401 Invalid credentials</code> errors.</li>
<li>Protect REST endpoints using <code>jsonwebtoken</code> (<code>jwt.sign</code> + <code>jwt.verify</code> with <code>process.env.JWT_SECRET</code>), distinguishing <code>401 Unauthorized</code> from <code>403 Forbidden</code> via <code>requireAuth</code> and <code>requireRole</code>.</li>
<li>Configure stateful login with <code>express-session</code> + <code>connect-mongo</code> (<code>MongoStore</code>) + <code>passport-local</code> (<code>usernameField: 'email'</code>) and secure cookie flags (<code>HttpOnly</code>, <code>SameSite=Lax</code>).</li>
<li>Configure explicit-origin <code>cors</code>, harden <code>multer</code> single/multi uploads (UUID filename, <code>fileFilter</code>, <code>limits</code>, <code>MulterError</code> handling), and prevent path traversal with <code>path.basename()</code> on <code>res.download()</code>.</li>
<li>Generate a local self-signed TLS certificate with <code>openssl</code> and serve Express over <code>https.createServer</code> paired with an HTTP <code>301</code> redirector.</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when:</strong></p><ul><li>You first run the starter project, observe all 5 API vulnerabilities failing/exploited live (<code>0/12 passed</code> on <code>npm run verify</code>), and record root causes in <code>NOTES.md</code>.</li><li>After fixing Tasks 2–5, running <code>npm run seed</code> (needed after editing <code>seed.js</code> or resetting the DB) and <code>npm run verify</code> against your server on port <code>9999</code> prints <strong><code>Summary: 12/12 passed</code></strong> — <code>verify.mjs</code> appends a <code>Date.now()</code> suffix to its test email and room code so you can re-run <code>npm run verify</code> repeatedly while iterating without hitting <code>409</code> collisions.</li><li>After finishing Task 6 (<code>openssl</code> cert + <code>https-server.js</code>), running <code>npm run verify:https</code> prints <strong><code>Summary: 2/2 passed</code></strong>.</li><li>Your workspace keeps <code>.env</code>, <code>node_modules/</code>, <code>uploads/</code>, and <code>certs/</code> out of version control/submission (matching <code>.gitignore</code> and FPTU PE rules).</li></ul></div>

<h3>🧰 Setup</h3>
<p><strong>Prerequisites:</strong> Node.js 22 LTS or newer, OpenSSL CLI (<code>openssl version</code>), MongoDB 7 running locally (Docker <code>mongo:7</code>, MongoDB Community Server, or Atlas free tier), <code>mongosh</code>, and <code>curl</code> / Postman. <strong>Windows users:</strong> run all setup, <code>curl</code>, and <code>openssl</code> commands inside <strong>Git Bash</strong> (bundled with Git for Windows) or <strong>WSL</strong>, because <code>mkdir -p</code>, heredocs (<code>cat &gt; ... &lt;&lt; 'EOF'</code>), <code>&#92;</code> line continuations, and <code>openssl</code> are bash commands and do not work in Command Prompt/PowerShell. <em>Measured on the authoring machine (macOS arm64, Node v26.8.1, OpenSSL 4.1.0, MongoDB 7.0.48, Express 5.3.0, Mongoose 9.11.4, bcrypt 6.0.0, jsonwebtoken 9.0.3, express-session 1.19.0, connect-mongo 6.0.0, passport 0.7.0, passport-local 1.0.0, multer 2.5.0, cors 2.8.6) — timing and random IDs/tokens on your machine will differ.</em> <strong>Note on ports &amp; masked values:</strong> the authoring machine ran MongoDB and servers on isolated temporary ports and masked random IDs, bcrypt hashes, JWT strings, UUID filenames, and session cookies (e.g. <code>&lt;id&gt;</code>, <code>&lt;uuid&gt;.pdf</code>, <code>&lt;signed-sid&gt;</code>) so outputs stay stable; on your machine, use MongoDB port <code>27017</code>, HTTP port <code>9999</code> (FPTU PE standard), HTTPS port <code>9443</code>, and HTTP redirect port <code>9080</code>.</p>

<div class="callout warn"><p><strong>Version notes for Chapter 5 packages:</strong> (1) <strong>Express 5</strong> automatically forwards rejected promises from <code>async</code> route handlers to the error handler — in Express 4 (used by some older Express Generator templates), you must wrap handlers in <code>try/catch</code> and call <code>next(err)</code>. (2) <strong><code>connect-mongo@6</code></strong> exports named <code>{ MongoStore }</code> (not top-level <code>.create</code>), so write <code>const { MongoStore } = require('connect-mongo')</code>. (3) <strong><code>multer@2.5</code></strong> returns <code>&quot;Unexpected file field&quot;</code> (whereas older Multer v1 returned <code>&quot;Unexpected field&quot;</code>) when the form field name does not match.</p></div>

<p><strong>Step 1 — Generate the complete starter project locally.</strong> Copy and run this single bash command in an empty workspace folder. It creates <code>labflow-lab5/</code> with all 11 starter files (containing the intentional vulnerabilities for Task 1) plus the <code>verify.mjs</code> acceptance test script:</p>
<pre><code class="language-bash">mkdir -p labflow-lab5/models labflow-lab5/middlewares
cd labflow-lab5

cat &gt; .env.example &lt;&lt; 'EOF'
PORT=9999
HTTPS_HOST=127.0.0.1
HTTPS_PORT=9443
HTTP_REDIRECT_PORT=9080
MONGODB_URI=mongodb://127.0.0.1:27017/labflow_lab5
JWT_SECRET=replace-with-32-char-random-secret
SESSION_SECRET=replace-with-32-char-session-secret
CORS_ORIGIN=http://localhost:5173
EOF

cat &gt; .gitignore &lt;&lt; 'EOF'
node_modules/
.env
uploads/
certs/
*.log
EOF

cat &gt; package.json &lt;&lt; 'EOF'
{
  "name": "labflow-lab5",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "seed": "node --env-file=.env seed.js",
    "start": "node --env-file=.env server.js",
    "start:https": "node --env-file=.env https-server.js",
    "verify": "node verify.mjs",
    "verify:https": "node verify.mjs --https"
  },
  "dependencies": {
    "bcrypt": "^6.0.0",
    "connect-mongo": "^6.0.0",
    "cors": "^2.8.6",
    "express": "^5.3.0",
    "express-session": "^1.19.0",
    "jsonwebtoken": "^9.0.3",
    "mongoose": "^9.11.4",
    "multer": "^2.5.0",
    "passport": "^0.7.0",
    "passport-local": "^1.0.0"
  }
}
EOF

cat &gt; models/User.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // BUG 1: password has no select: false and is stored in plaintext by app.js
    password: { type: String, required: true },
    role: { type: String, enum: ['STUDENT', 'ADMIN'], default: 'STUDENT' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
EOF

cat &gt; models/Room.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    building: { type: String, required: true, enum: ['Alpha', 'Beta', 'Delta'] },
    seats: { type: Number, required: true, min: 1, max: 120 },
    guideFile: { type: String, default: '' },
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
    purpose: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true },
    slot: { type: String, required: true, enum: ['S1', 'S2', 'S3', 'S4'] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
EOF

cat &gt; middlewares/auth.js &lt;&lt; 'EOF'
const jwt = require('jsonwebtoken');

// BUG 2: hardcoded secret and jwt.decode() instead of jwt.verify()
const HARDCODED_SECRET = 'secret123';

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  // BUG 2: jwt.decode() NEVER checks signature or expiration!
  const payload = jwt.decode(token);
  if (!payload) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.user = payload;
  next();
}

// TODO (Task 3): export a real requireRole(...roles) middleware returning 403 Forbidden
function requireRole() {
  return (req, res, next) =&gt; next();
}

module.exports = { HARDCODED_SECRET, requireAuth, requireRole };
EOF

cat &gt; app.js &lt;&lt; 'EOF'
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const multer = require('multer');
const session = require('express-session');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');
const { HARDCODED_SECRET, requireAuth, requireRole } = require('./middlewares/auth');

const app = express();
app.use(express.json());

// BUG 4: wildcard CORS allows every origin (*)
app.use(cors());

// BUG 3: MemoryStore + httpOnly: false + missing usernameField: 'email' in LocalStrategy
app.use(
  session({
    name: 'labflow.sid',
    secret: 'dev-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: false, sameSite: 'lax' },
  })
);
app.use(passport.initialize());
app.use(passport.session());

passport.use(
  new LocalStrategy(async (email, password, done) =&gt; {
    try {
      const user = await User.findOne({ email });
      if (!user || user.password !== password) return done(null, false);
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  })
);
passport.serializeUser((user, done) =&gt; done(null, user._id.toString()));
passport.deserializeUser(async (id, done) =&gt; {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err);
  }
});

// BUG 5: unrestricted Multer storage using raw originalname, no fileFilter, no size limit
const uploadDir = path.join(__dirname, 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) =&gt; cb(null, uploadDir),
    filename: (req, file, cb) =&gt; cb(null, file.originalname),
  }),
});

app.get('/api/health', (req, res) =&gt; {
  res.json({ status: 'ok', service: 'labflow-lab5' });
});

// --- Auth (JWT) ---
app.post('/api/auth/register', async (req, res) =&gt; {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'name, email and password are required' });
  }
  // BUG 1: plaintext password, trusts client role, returns password field!
  const user = await User.create({ name, email, password, role });
  res.status(201).json(user);
});

app.post('/api/auth/login', async (req, res) =&gt; {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  // BUG 1: user enumeration (different error for email vs password)
  if (!user) return res.status(401).json({ error: 'Email not found' });
  // BUG 1: missing await before bcrypt.compare -&gt; Promise is ALWAYS truthy!
  const ok = bcrypt.compare(password || '', user.password);
  if (!ok) return res.status(401).json({ error: 'Wrong password' });

  const token = jwt.sign(
    { id: user._id.toString(), role: user.role, password: user.password },
    HARDCODED_SECRET,
    { expiresIn: '1d' }
  );
  res.json({ token, user });
});

app.get('/api/auth/me', requireAuth, async (req, res) =&gt; {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

// --- Session + Passport-local ---
app.post('/session/login', passport.authenticate('local'), (req, res) =&gt; {
  res.json({ message: 'Session login ok', email: req.user.email, role: req.user.role });
});

app.get('/session/me', (req, res) =&gt; {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Not logged in' });
  res.json({ id: req.user._id, email: req.user.email, role: req.user.role });
});

app.post('/session/logout', (req, res, next) =&gt; {
  req.logout((err) =&gt; {
    if (err) return next(err);
    req.session.destroy(() =&gt; {
      res.clearCookie('labflow.sid');
      res.json({ message: 'Logged out' });
    });
  });
});

// --- Rooms &amp; Bookings ---
app.get('/api/rooms', async (req, res) =&gt; {
  const rooms = await Room.find().sort({ code: 1 }).lean();
  res.json(rooms);
});

app.post('/api/rooms', requireAuth, requireRole('ADMIN'), async (req, res) =&gt; {
  const room = await Room.create(req.body);
  res.status(201).json(room);
});

app.delete('/api/rooms/:id', requireAuth, requireRole('ADMIN'), async (req, res) =&gt; {
  const deleted = await Room.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Room not found' });
  res.status(204).end();
});

app.post('/api/bookings', requireAuth, async (req, res) =&gt; {
  const booking = await Booking.create({
    room: req.body.room,
    user: req.body.user || req.user.id,
    purpose: req.body.purpose,
    date: req.body.date,
    slot: req.body.slot,
  });
  const populated = await Booking.findById(booking._id).populate('room', 'code name').populate('user');
  res.status(201).json(populated);
});

// --- File Upload &amp; Download ---
app.use('/files', express.static(uploadDir));

app.post('/api/files/upload', requireAuth, requireRole('ADMIN'), upload.single('file'), (req, res) =&gt; {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  res.status(201).json({ filename: req.file.filename, size: req.file.size, mimetype: req.file.mimetype });
});

app.post('/api/files/evidence', requireAuth, upload.array('files', 3), (req, res) =&gt; {
  if (!req.files || req.files.length === 0) return res.status(400).json({ error: 'No files uploaded' });
  res.status(201).json({ count: req.files.length, files: req.files.map((f) =&gt; f.filename) });
});

app.get('/api/files/:name/download', (req, res) =&gt; {
  // BUG 5: joins req.params.name directly without path.basename() -&gt; path traversal!
  const filePath = path.join(uploadDir, req.params.name);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found' });
  res.download(filePath);
});

app.use((err, req, res, next) =&gt; {
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

module.exports = app;
EOF

cat &gt; server.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');
const app = require('./app');

const PORT = Number(process.env.PORT || 9999);
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab5';

mongoose
  .connect(MONGODB_URI)
  .then(() =&gt; {
    app.listen(PORT, '127.0.0.1', () =&gt; {
      console.log('LabFlow Lab 5 HTTP server running on http://127.0.0.1:' + PORT);
    });
  })
  .catch((err) =&gt; {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
EOF

cat &gt; seed.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab5';
  await mongoose.connect(uri);
  try {
    await Promise.all([Booking.deleteMany({}), Room.deleteMany({}), User.deleteMany({})]);
    // TODO (Task 2): hash passwords with bcrypt.hash(..., 10) instead of plaintext
    await User.create([
      { name: 'Lab Admin', email: 'admin@labflow.edu', password: 'Admin@123', role: 'ADMIN' },
      { name: 'Minh Cuong', email: 'cuong@labflow.edu', password: 'Student@123', role: 'STUDENT' },
    ]);
    await Room.create([
      { code: 'AL-301', name: 'AI &amp; Embedded Lab', building: 'Alpha', seats: 36 },
      { code: 'BE-204', name: 'Web Security Studio', building: 'Beta', seats: 40 },
    ]);
    console.log('Seeded: 2 users, 2 rooms');
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; verify.mjs &lt;&lt; 'EOF'
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import path from 'node:path';
import jwt from 'jsonwebtoken';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:9999';
const ALLOWED_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
const HTTPS_MODE = process.argv.includes('--https');

let passed = 0;
let failed = 0;

async function check(label, fn) {
  try {
    const detail = await fn();
    passed++;
    console.log('PASS ' + label + (detail ? ' -&gt; ' + detail : ''));
  } catch (err) {
    failed++;
    console.log('FAIL ' + label + ' -&gt; ' + err.message);
  }
}

function httpsGet(url, ca) {
  return new Promise((resolve, reject) =&gt; {
    const req = https.get(url, { ca }, (res) =&gt; {
      let body = '';
      res.on('data', (c) =&gt; (body += c));
      res.on('end', () =&gt; resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
  });
}

function httpGetNoRedirect(url) {
  return new Promise((resolve, reject) =&gt; {
    const req = http.get(url, (res) =&gt; {
      let body = '';
      res.on('data', (c) =&gt; (body += c));
      res.on('end', () =&gt; resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
  });
}

async function runHttpChecks() {
  const runTag = String(Date.now()).slice(-6);
  const testEmail = 'tanbinh-' + runTag + '@labflow.edu';
  const testRoomCode = 'DE-' + runTag;
  let studentToken = '';
  let adminToken = '';
  let uploadedFile = '';
  let firstRoomId = '';

  await check('[1] Register hashes password, ignores client role, hides password', async () =&gt; {
    const r = await fetch(BASE + '/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Tan Binh',
        email: testEmail,
        password: 'NewUser@123',
        role: 'ADMIN',
      }),
    });
    const d = await r.json();
    assert.equal(r.status, 201, 'expected 201, got ' + r.status);
    assert.equal(d.role, 'STUDENT', 'client role ADMIN must be ignored');
    assert.equal('password' in d, false, 'password field must never be returned');
    return 'status=201 role=' + d.role + ' passwordReturned=' + ('password' in d);
  });

  await check('[2] Uniform 401 on wrong email &amp; wrong password (no missing-await bypass)', async () =&gt; {
    const r1 = await fetch(BASE + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nobody@labflow.edu', password: 'Wrong@123' }),
    });
    const d1 = await r1.json();
    const r2 = await fetch(BASE + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'cuong@labflow.edu', password: 'Wrong@123' }),
    });
    const d2 = await r2.json();
    assert.equal(r1.status, 401);
    assert.equal(r2.status, 401, 'wrong password must return 401 (check await bcrypt.compare)');
    assert.equal(d1.error, 'Invalid credentials');
    assert.equal(d2.error, 'Invalid credentials');
    return 'unknownEmail=401 wrongPass=401 error="' + d1.error + '"';
  });

  await check('[3] Valid login issues safe JWT &amp; /api/auth/me works', async () =&gt; {
    const rStu = await fetch(BASE + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'cuong@labflow.edu', password: 'Student@123' }),
    });
    const dStu = await rStu.json();
    assert.equal(rStu.status, 200);
    assert.ok(dStu.user, 'login response must include user');
    assert.equal('password' in dStu.user, false, 'login response user must not include password');
    assert.ok(dStu.token &amp;&amp; dStu.token.split('.').length === 3);
    const payload = jwt.decode(dStu.token);
    assert.equal('password' in payload, false, 'JWT payload must not contain password');
    assert.equal(payload.role, 'STUDENT');
    studentToken = dStu.token;

    const rAdm = await fetch(BASE + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@labflow.edu', password: 'Admin@123' }),
    });
    const dAdm = await rAdm.json();
    assert.equal(rAdm.status, 200);
    assert.ok(dAdm.user, 'admin login response must include user');
    assert.equal('password' in dAdm.user, false, 'admin login response user must not include password');
    adminToken = dAdm.token;

    const rMe = await fetch(BASE + '/api/auth/me', {
      headers: { Authorization: 'Bearer ' + studentToken },
    });
    const dMe = await rMe.json();
    assert.equal(rMe.status, 200);
    assert.equal(dMe.email, 'cuong@labflow.edu');
    assert.equal('password' in dMe, false);
    return 'jwtParts=3 me=' + dMe.email + ' role=' + dMe.role;
  });

  await check('[4] requireAuth rejects missing and forged JWT with 401', async () =&gt; {
    const rMissing = await fetch(BASE + '/api/auth/me');
    const forged = jwt.sign({ id: '000000000000000000000001', role: 'ADMIN' }, 'wrong-secret');
    const rForged = await fetch(BASE + '/api/auth/me', {
      headers: { Authorization: 'Bearer ' + forged },
    });
    assert.equal(rMissing.status, 401);
    assert.equal(rForged.status, 401, 'forged JWT must be rejected by jwt.verify()');
    return 'missing=401 forged=401';
  });

  await check('[5] RBAC: STUDENT gets 403 on POST /api/rooms, ADMIN gets 201', async () =&gt; {
    const rStu = await fetch(BASE + '/api/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + studentToken },
      body: JSON.stringify({ code: 'DE-901', name: 'Unauthorized Lab', building: 'Delta', seats: 20 }),
    });
    assert.equal(rStu.status, 403, 'expected 403 for STUDENT, got ' + rStu.status);

    const rAdm = await fetch(BASE + '/api/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken },
      body: JSON.stringify({ code: testRoomCode, name: 'Cyber Defense Lab', building: 'Delta', seats: 30 }),
    });
    const created = await rAdm.json();
    assert.equal(rAdm.status, 201, 'expected 201 for ADMIN, got ' + rAdm.status);
    firstRoomId = created._id;
    return 'student=403 admin=201 code=' + created.code;
  });

  await check('[6] POST /api/bookings derives user from JWT and hides password in populate', async () =&gt; {
    const r = await fetch(BASE + '/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + studentToken },
      body: JSON.stringify({
        room: firstRoomId,
        user: '000000000000000000000099',
        purpose: 'Security audit lab',
        date: '2026-12-20',
        slot: 'S2',
      }),
    });
    const b = await r.json();
    assert.equal(r.status, 201);
    assert.equal(b.user.email, 'cuong@labflow.edu', 'must use req.user.id, not req.body.user');
    assert.equal('password' in b.user, false, 'populated user must hide password');
    return 'status=201 room=' + b.room.code + ' user=' + b.user.email;
  });

  await check('[7] Passport-local session sets HttpOnly/SameSite cookie &amp; invalidates on logout', async () =&gt; {
    const rLogin = await fetch(BASE + '/session/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@labflow.edu', password: 'Admin@123' }),
    });
    assert.equal(rLogin.status, 200, 'session login expected 200, got ' + rLogin.status);
    const setCookie = rLogin.headers.get('set-cookie') || '';
    assert.match(setCookie, /HttpOnly/i, 'cookie must have HttpOnly');
    assert.match(setCookie, /SameSite=Lax/i, 'cookie must have SameSite=Lax');
    const sidPair = setCookie.split(';')[0];

    const rMe = await fetch(BASE + '/session/me', { headers: { Cookie: sidPair } });
    const dMe = await rMe.json();
    assert.equal(rMe.status, 200);
    assert.equal(dMe.email, 'admin@labflow.edu');

    const rOut = await fetch(BASE + '/session/logout', { method: 'POST', headers: { Cookie: sidPair } });
    assert.equal(rOut.status, 200);

    const rAfter = await fetch(BASE + '/session/me', { headers: { Cookie: sidPair } });
    assert.equal(rAfter.status, 401, 'logged-out session must return 401');
    return 'HttpOnly=true SameSite=Lax me=200 afterLogout=401';
  });

  await check('[8] CORS allows configured React origin &amp; OPTIONS preflight', async () =&gt; {
    const rPre = await fetch(BASE + '/api/rooms', {
      method: 'OPTIONS',
      headers: {
        Origin: ALLOWED_ORIGIN,
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'Authorization, Content-Type',
      },
    });
    assert.equal(rPre.status, 204);
    assert.equal(rPre.headers.get('access-control-allow-origin'), ALLOWED_ORIGIN);
    assert.match(rPre.headers.get('vary') || '', /Origin/i);
    return 'preflight=204 acao=' + rPre.headers.get('access-control-allow-origin');
  });

  await check('[9] CORS never returns * or reflects evil origin', async () =&gt; {
    const rEvil = await fetch(BASE + '/api/rooms', {
      headers: { Origin: 'http://evil.example' },
    });
    assert.equal(rEvil.status, 200);
    const acao = rEvil.headers.get('access-control-allow-origin');
    assert.notEqual(acao, '*', 'CORS must not use wildcard *');
    assert.notEqual(acao, 'http://evil.example', 'CORS must not reflect evil origin');
    assert.ok(acao === null || acao === ALLOWED_ORIGIN, 'expected null or ' + ALLOWED_ORIGIN + ', got ' + acao);
    return 'status=200 acao=' + String(acao) + ' (browser blocks http://evil.example)';
  });

  await check('[10] Multer single upload enforces safe name, fileFilter (.pdf/.png/.jpg), size &lt;= 512KB &amp; field name', async () =&gt; {
    const goodForm = new FormData();
    goodForm.append('file', new Blob(['%PDF-1.4 lab safety guide'], { type: 'application/pdf' }), 'safety-guide.pdf');
    const rGood = await fetch(BASE + '/api/files/upload', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + adminToken },
      body: goodForm,
    });
    const dGood = await rGood.json();
    assert.equal(rGood.status, 201, 'valid PDF upload expected 201, got ' + rGood.status);
    assert.notEqual(dGood.filename, 'safety-guide.pdf', 'filename must be unique generated name');
    assert.ok(dGood.filename.endsWith('.pdf'));
    uploadedFile = dGood.filename;

    const badTypeForm = new FormData();
    badTypeForm.append('file', new Blob(['#!/bin/sh&#92;nwhoami'], { type: 'application/x-sh' }), 'shell.sh');
    const rBadType = await fetch(BASE + '/api/files/upload', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + adminToken },
      body: badTypeForm,
    });
    assert.equal(rBadType.status, 400, '.sh upload must be rejected with 400');

    const bigForm = new FormData();
    bigForm.append('file', new Blob([Buffer.alloc(600 * 1024, 65)], { type: 'application/pdf' }), 'huge.pdf');
    const rBig = await fetch(BASE + '/api/files/upload', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + adminToken },
      body: bigForm,
    });
    assert.equal(rBig.status, 413, 'oversized file must return 413');

    const wrongFieldForm = new FormData();
    wrongFieldForm.append('avatar', new Blob(['%PDF-1.4'], { type: 'application/pdf' }), 'a.pdf');
    const rWrongField = await fetch(BASE + '/api/files/upload', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + adminToken },
      body: wrongFieldForm,
    });
    assert.equal(rWrongField.status, 400, 'unexpected field must return 400');

    return 'pdf=201 sh=400 big=413 wrongField=400';
  });

  await check('[11] Multer multi upload accepts 2 PNG files via upload.array("files", 3)', async () =&gt; {
    const multiForm = new FormData();
    multiForm.append('files', new Blob([Buffer.from([137, 80, 78, 71])], { type: 'image/png' }), 'bench1.png');
    multiForm.append('files', new Blob([Buffer.from([137, 80, 78, 71])], { type: 'image/png' }), 'bench2.png');
    const r = await fetch(BASE + '/api/files/evidence', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + studentToken },
      body: multiForm,
    });
    const d = await r.json();
    assert.equal(r.status, 201);
    assert.equal(d.count, 2);
    return 'status=201 count=' + d.count;
  });

  await check('[12] Download requires auth, sends Content-Disposition: attachment &amp; blocks path traversal', async () =&gt; {
    const rUnauth = await fetch(BASE + '/api/files/' + encodeURIComponent(uploadedFile) + '/download');
    assert.equal(rUnauth.status, 401, 'unauthenticated download must return 401');

    const rDl = await fetch(BASE + '/api/files/' + encodeURIComponent(uploadedFile) + '/download', {
      headers: { Authorization: 'Bearer ' + studentToken },
    });
    assert.equal(rDl.status, 200);
    assert.match(rDl.headers.get('content-disposition') || '', /attachment/i);

    const rStatic = await fetch(BASE + '/files/' + encodeURIComponent(uploadedFile));
    assert.equal(rStatic.status, 200);
    assert.equal(rStatic.headers.get('content-disposition'), null);

    const rTrav = await fetch(BASE + '/api/files/..%2Fpackage.json/download', {
      headers: { Authorization: 'Bearer ' + studentToken },
    });
    assert.equal(rTrav.status, 404, 'path traversal must return 404, got ' + rTrav.status);
    return 'unauth=401 download=200(attachment) static=200(inline) traversal=404';
  });
}

async function runHttpsChecks() {
  const httpsUrl = process.env.HTTPS_URL || 'https://127.0.0.1:9443';
  const httpRedirectUrl = process.env.HTTP_REDIRECT_URL || 'http://127.0.0.1:9080';
  const certPath = process.env.TLS_CERT_PATH || path.join(process.cwd(), 'certs', 'cert.pem');

  await check('[13] HTTPS server responds 200 over verified TLS cert', async () =&gt; {
    const ca = fs.readFileSync(certPath);
    const r = await httpsGet(httpsUrl + '/api/health', ca);
    assert.equal(r.status, 200);
    const d = JSON.parse(r.body);
    assert.equal(d.status, 'ok');
    return 'https=200 service=' + d.service;
  });

  await check('[14] HTTP server returns 301 redirect to https://', async () =&gt; {
    const r = await httpGetNoRedirect(httpRedirectUrl + '/api/health');
    assert.equal(r.status, 301);
    assert.ok((r.headers.location || '').startsWith('https://'), 'Location must start with https://');
    return 'http=301 location=https://...(/api/health)';
  });
}

async function main() {
  if (HTTPS_MODE) {
    await runHttpsChecks();
  } else {
    await runHttpChecks();
  }
  const total = passed + failed;
  console.log('&#92;nSummary: ' + passed + '/' + total + ' passed');
  process.exit(failed ? 1 : 0);
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF</code></pre>

<p><strong>Step 2 — Install dependencies, generate fresh random secrets directly into <code>.env</code>, and start MongoDB 7</strong> (the Node one-liner below replaces the placeholder <code>JWT_SECRET=</code> and <code>SESSION_SECRET=</code> lines in <code>.env</code> automatically; never commit <code>.env</code>!):</p>
<pre><code class="language-bash">npm install
cp .env.example .env
# Generate two strong random secrets and write them straight into .env (replacing the placeholders)
node -e "const fs=require('node:fs'),c=require('node:crypto');let s=fs.readFileSync('.env','utf8').replace(/^JWT_SECRET=.*$/m,'JWT_SECRET='+c.randomBytes(24).toString('hex')).replace(/^SESSION_SECRET=.*$/m,'SESSION_SECRET='+c.randomBytes(24).toString('hex'));fs.writeFileSync('.env',s);console.log('Updated .env with random JWT_SECRET and SESSION_SECRET');"

# If you use Docker for local MongoDB 7:
docker run -d --name sdn-mongo -p 127.0.0.1:27017:27017 mongo:7</code></pre>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Red-Team Audit</span><span class="lz-d">Seed the buggy starter, exploit all 5 API vulnerabilities live, see 0/12 on <code>verify.mjs</code>, log root causes in <code>NOTES.md</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">bcrypt &amp; Safe Login</span><span class="lz-d">Hash passwords (10 rounds), force <code>role: 'STUDENT'</code>, add <code>select: false</code>, fix <code>await bcrypt.compare</code> and uniform <code>401</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">JWT &amp; RBAC</span><span class="lz-d">Load <code>JWT_SECRET</code> from env, switch to <code>jwt.verify()</code>, add <code>requireRole('ADMIN')</code> (<code>403</code>), derive booking owner from JWT.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Session &amp; Passport</span><span class="lz-d">Wire <code>MongoStore</code>, set <code>httpOnly: true</code>, fix <code>usernameField: 'email'</code>, verify login/logout cookie lifecycle.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">CORS &amp; Multer</span><span class="lz-d">Whitelist React origin, enforce UUID filename + <code>fileFilter</code> + 512 KB limit, stop <code>../</code> traversal with <code>path.basename()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Local HTTPS &amp; Verify</span><span class="lz-d">Generate self-signed cert with <code>openssl</code>, add <code>https-server.js</code> + HTTP <code>301</code> redirect, pass 12/12 + 2/2.</span></div>
</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Audit and reproduce the 5 API vulnerabilities (Bug Hunt)</h4>
<p><strong>Why this step matters:</strong> Security bugs are invisible if you only test the happy path. Before fixing a single line, you act like an attacker (and a QA security auditor) to see <em>how</em> plaintext passwords, missing <code>await</code>, <code>jwt.decode()</code>, wildcard CORS, and path traversal actually break the app — tying directly to <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-1-passwords-sessions">5.1</a> and <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-2-jwt-cors">5.2</a>.</p>
<p><strong>What to do:</strong> Seed the starter database (<code>npm run seed</code>), start the server in Terminal 1 (<code>npm start</code>), and run the exploit checks plus <code>npm run verify</code> in Terminal 2. Create <code>NOTES.md</code> listing each bug&#39;s symptom, line/file cause, and fix plan.</p>
<pre><code class="language-bash"># Terminal 1
npm run seed
npm start

# Terminal 2 — reproduce all 5 API exploits on the starter server
# Bug 1a: register as ADMIN and inspect leaked plaintext password
curl -s -X POST http://127.0.0.1:9999/api/auth/register &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"name":"Hacker SV","email":"hacker@labflow.edu","password":"PlainPassword123","role":"ADMIN"}'

# Bug 1b: user enumeration (ghost email) + login with TOTALLY WRONG password (missing await!)
curl -s -X POST http://127.0.0.1:9999/api/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"ghost@labflow.edu","password":"anything"}'
curl -s -X POST http://127.0.0.1:9999/api/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"admin@labflow.edu","password":"TOTALLY_WRONG_PASSWORD"}'

# Bug 2: forge a JWT with a wrong secret &amp; role=STUDENT, then create a room (jwt.decode + no-op requireRole!)
FORGED=$(node -e "console.log(require('jsonwebtoken').sign({id:'000000000000000000000001',role:'STUDENT'},'wrong-secret'))")
curl -s -X POST http://127.0.0.1:9999/api/rooms &#92;
  -H "Content-Type: application/json" &#92;
  -H "Authorization: Bearer $FORGED" &#92;
  -d '{"code":"XX-999","name":"Forged Token Room","building":"Delta","seats":10}'

# Bug 3: Passport-local rejects email (400), accepts username (200) with cookie missing HttpOnly
curl -i -s -X POST http://127.0.0.1:9999/session/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"admin@labflow.edu","password":"Admin@123"}'
curl -i -s -X POST http://127.0.0.1:9999/session/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"username":"admin@labflow.edu","password":"Admin@123"}' | head -n 10

# Bug 4: check wildcard CORS on an untrusted origin
curl -i -s -H "Origin: http://evil.example" http://127.0.0.1:9999/api/rooms | head -n 8

# Bug 5a: upload an arbitrary shell script (no fileFilter, raw originalname!)
printf '#!/bin/sh&#92;necho pwned&#92;n' &gt; exploit.sh
curl -s -X POST http://127.0.0.1:9999/api/files/upload &#92;
  -H "Authorization: Bearer $FORGED" &#92;
  -F "file=@exploit.sh;type=application/x-sh"
rm -f exploit.sh

# Bug 5b: path traversal reads package.json from outside uploads/!
curl -s http://127.0.0.1:9999/api/files/..%2Fpackage.json/download

# Run the automated suite on the starter (must fail 0/12)
npm run verify</code></pre>
<p><strong>Expected output (real run against starter project):</strong></p>
<div class="out">=== [Starter] Seeded: 2 users, 2 rooms ===

--- BUG 1a: Register trusts role=ADMIN &amp; leaks plaintext password ---
POST /api/auth/register -&gt; 201 {"email":"hacker@labflow.edu","role":"ADMIN","password":"PlainPassword123"}

--- BUG 1b: User enumeration + missing await bcrypt.compare bypass ---
POST /api/auth/login (ghost email)   -&gt; 401 {"error":"Email not found"}
POST /api/auth/login (WRONG pass!)   -&gt; 200 {"token":"eyJ...(issued for wrong password!)","user":{"email":"admin@labflow.edu","role":"ADMIN","password":"Admin@123"}}

--- BUG 2: Forged JWT (wrong secret) + STUDENT creates room ---
POST /api/rooms (forged JWT, role=STUDENT) -&gt; 201 {"code":"XX-999","name":"Forged Token Room"}

--- BUG 3: Passport-local missing usernameField &amp; insecure cookie ---
POST /session/login (with email)    -&gt; 400 Bad Request
POST /session/login (with username) -&gt; 200 Set-Cookie: labflow.sid=&lt;masked&gt;; Path=/; SameSite=Lax

--- BUG 4: Wildcard CORS allows arbitrary origin ---
GET /api/rooms (Origin: http://evil.example) -&gt; 200 ACAO=*

--- BUG 5: Unrestricted .sh upload &amp; Path Traversal download ---
POST /api/files/upload (exploit.sh)           -&gt; 201 {"filename":"exploit.sh","size":21,"mimetype":"application/x-sh"}
GET  /api/files/..%2Fpackage.json/download    -&gt; 200 preview={   "name": "labflow-lab5",   "version": "1.0.0",

--- Running verify.mjs on starter (expected failures) ---
FAIL [1] Register hashes password, ignores client role, hides password -&gt; client role ADMIN must be ignored
…
Summary: 0/12 passed</div>
<p><strong>Done when:</strong> You have personally seen the wrong-password login return <code>200</code>, <code>..%2Fpackage.json</code> dump your server&#39;s <code>package.json</code>, <code>ACAO=*</code> appear for <code>http://evil.example</code>, <code>npm run verify</code> print <code>Summary: 0/12 passed</code>, and recorded all 5 bugs in <code>NOTES.md</code>.</p>

<h4>Task 2 — Fix password hashing (bcrypt), safe registration &amp; uniform login errors</h4>
<p><strong>Why this step matters:</strong> Storing plaintext passwords or omitting <code>await</code> before <code>bcrypt.compare()</code> is an instant failure in both SDN302 CLO6 (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-9-10-auth">Slot 9–10</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-1-passwords-sessions">5.1</a>) and real production audits. Returning different error strings for unknown email vs wrong password also lets attackers enumerate registered accounts.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>In <code>models/User.js</code>, add <code>select: false</code> to the <code>password</code> field so normal queries (<code>User.findById</code>, <code>populate('user')</code>) never accidentally return the hash.</li>
<li>In <code>seed.js</code>, hash both seeded accounts with <code>await bcrypt.hash(..., 10)</code> before <code>User.create(...)</code>.</li>
<li>In <code>app.js</code>, update <code>POST /api/auth/register</code> to: require <code>password.length &gt;= 6</code> (<code>400</code>), check duplicate email (<code>409</code>), hash with <code>await bcrypt.hash(String(password), 10)</code>, hardcode <code>role: 'STUDENT'</code> (completely ignoring <code>req.body.role</code>), and return a sanitized user object (<code>{ id, name, email, role }</code> — zero <code>password</code> field).</li>
<li>In <code>POST /api/auth/login</code>, query with <code>User.findOne({ email }).select('+password')</code>, compare with <code>await bcrypt.compare(String(password), user.password)</code>, return the <strong>exact same</strong> <code>401 { error: 'Invalid credentials' }</code> whether the user does not exist or the password fails, and <strong>sanitize the response body</strong> to return <code>{ id, name, email, role }</code> (e.g. via a <code>toSafeUser(user)</code> helper) — because <code>.select('+password')</code> explicitly loaded the bcrypt hash onto <code>user</code>, returning raw <code>res.json({ token, user })</code> would still leak the hash in the login response (checked by <code>verify.mjs</code> <code>[3]</code>).</li>
</ol>
<pre><code class="language-javascript">// Key pattern for models/User.js + sanitized login handler
password: { type: String, required: true, select: false }

function toSafeUser(user) {
  return { id: user._id.toString(), name: user.name, email: user.email, role: user.role };
}

// Inside POST /api/auth/login:
const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
const ok = user ? await bcrypt.compare(String(password), user.password) : false;
if (!user || !ok) {
  return res.status(401).json({ error: 'Invalid credentials' });
}
res.json({ token, user: toSafeUser(user) });</code></pre>
<pre><code class="language-bash"># Re-seed with bcrypt hashes and inspect the 60-char $2b$10$... hash in MongoDB
npm run seed
mongosh labflow_lab5 --eval "db.users.findOne({email:'admin@labflow.edu'}).password"</code></pre>
<p><strong>Done when:</strong> Re-seeding with <code>npm run seed</code> stores 60-character <code>&#36;2b&#36;10&#36;...</code> hashes in MongoDB (check with <code>mongosh</code>), registering with <code>&quot;role&quot;:&quot;ADMIN&quot;</code> returns <code>201</code> with <code>role: &quot;STUDENT&quot;</code> and no <code>password</code> key, and both unknown-email and wrong-password logins return identical <code>401 {&quot;error&quot;:&quot;Invalid credentials&quot;}</code>.</p>

<h4>Task 3 — Lock down JWT verification (<code>requireAuth</code>) &amp; Role-Based Access Control (<code>requireRole</code>)</h4>
<p><strong>Why this step matters:</strong> Authentication (<code>401</code> — <em>who are you?</em>) and Authorization (<code>403</code> — <em>are you allowed to do this?</em>) are distinct security gates (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-9-10-auth">Slot 9–10</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-2-jwt-cors">5.2</a>). Calling <code>jwt.decode()</code> only Base64URL-decodes the middle segment without checking the HMAC signature — any attacker can forge <code>{&quot;role&quot;:&quot;ADMIN&quot;}</code> in two seconds.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>In <code>middlewares/auth.js</code>, remove <code>HARDCODED_SECRET</code>. Write <code>getJwtSecret()</code> that reads <code>process.env.JWT_SECRET</code> and throws if missing or shorter than 16 characters, and call it at startup in <code>server.js</code> so the app fails fast if <code>.env</code> is misconfigured.</li>
<li>Export <code>signAccessToken(user)</code> calling <code>jwt.sign({ id: user._id.toString(), role: user.role }, getJwtSecret(), { expiresIn: '1d' })</code> — never place <code>password</code> inside the payload!</li>
<li>In <code>app.js</code>, remove <code>const jwt = require('jsonwebtoken')</code> and <code>HARDCODED_SECRET</code> from the <code>require('./middlewares/auth')</code> import, import <code>signAccessToken</code> instead, and replace the old <code>jwt.sign(..., HARDCODED_SECRET, ...)</code> inside <code>POST /api/auth/login</code> with <code>const token = signAccessToken(user);</code> (otherwise <code>HARDCODED_SECRET</code> becomes <code>undefined</code> and login crashes with <code>500</code>).</li>
<li>Fix <code>requireAuth</code>: require <code>header.startsWith('Bearer ')</code>, extract the token cleanly, call <code>jwt.verify(token, getJwtSecret())</code> inside <code>try/catch</code>, attach <code>req.user</code>, and return <code>401 { error: 'Unauthorized' }</code> on any failure.</li>
<li>Implement <code>requireRole(...roles)</code>: if <code>!req.user</code> return <code>401</code>; if <code>!roles.includes(req.user.role)</code> return <code>403 { error: 'Forbidden' }</code>; else call <code>next()</code>.</li>
<li>In <code>POST /api/bookings</code>, always set <code>user: req.user.id</code> (never trust <code>req.body.user</code>!) and populate safely with <code>.populate('user', 'name email role')</code>.</li>
</ol>
<p><strong>Expected output after Tasks 2 &amp; 3 (real run):</strong></p>
<div class="out">Seeded: 2 users (bcrypt-hashed), 2 rooms
POST /api/auth/register (client sent role="ADMIN") -&gt; 201 {"id":"&lt;id&gt;","name":"Le Minh Anh","email":"anh@labflow.edu","role":"STUDENT","hasPasswordField":false}
mongosh check: anh@labflow.edu -&gt; $2b$10$&lt;hash-53-chars&gt; (len=60)
POST /api/auth/login (unknown email) -&gt; 401 {"error":"Invalid credentials"}
POST /api/auth/login (wrong pass)    -&gt; 401 {"error":"Invalid credentials"}
POST /api/auth/login (student ok)    -&gt; 200 {"token":"eyJ...(3-part-jwt)","payloadKeys":["id","role","iat","exp"],"role":"STUDENT","user":{"id":"&lt;id&gt;","name":"Minh Cuong","email":"cuong@labflow.edu","role":"STUDENT"}}
GET  /api/auth/me (forged JWT)       -&gt; 401 {"error":"Unauthorized"}
POST /api/rooms (STUDENT token)      -&gt; 403 {"error":"Forbidden"}
POST /api/rooms (ADMIN token)        -&gt; 201 {"_id":"&lt;id&gt;","code":"DE-305","name":"TLS &amp; Crypto Lab","seats":32}
POST /api/bookings (JWT owner)       -&gt; 201 {"room":"DE-305","userEmail":"cuong@labflow.edu","userHasPassword":false,"slot":"S3"}</div>
<p><strong>Done when:</strong> Checks <code>[1]</code> through <code>[6]</code> pass in <code>npm run verify</code>, forged tokens receive <code>401</code>, a logged-in <code>STUDENT</code> receives <code>403</code> on <code>POST /api/rooms</code>, and an <code>ADMIN</code> receives <code>201</code>.</p>

<h4>Task 4 — Configure Passport-local &amp; MongoDB-backed Session Cookies</h4>
<p><strong>Why this step matters:</strong> While SPA/mobile clients use stateless JWTs, server-rendered admin portals often use stateful sessions + Passport (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-9-10-auth">Slot 9–10</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-1-passwords-sessions">5.1</a>). Knowing both lets you compare trade-offs in interviews and exams: <code>MemoryStore</code> wipes sessions on restart and leaks RAM, and a cookie without <code>HttpOnly</code> can be stolen by one line of XSS (<code>document.cookie</code>).</p>
<p><strong>What to do:</strong></p>
<ol>
<li>Import <code>const { MongoStore } = require('connect-mongo');</code> and configure <code>session({ ..., secret: process.env.SESSION_SECRET, store: MongoStore.create({ mongoUrl }), cookie: { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 24 * 60 * 60 * 1000 } })</code> (fail fast if <code>SESSION_SECRET</code> is missing or &lt; 16 chars).</li>
<li>Fix <code>LocalStrategy</code> by passing <code>{ usernameField: 'email' }</code>, fetching the user with <code>.select('+password')</code>, and comparing with <code>await bcrypt.compare(String(password), user.password)</code>.</li>
<li>Update <code>POST /session/login</code> to use the custom callback form of <code>passport.authenticate('local', (err, user) =&gt; ...)</code> so invalid credentials return clean JSON <code>401 { error: 'Invalid credentials' }</code> instead of plain text, and valid logins call <code>req.logIn(user, ...)</code> and return <code>res.json({ message: 'Session login ok', user: toSafeUser(user) })</code>.</li>
<li>Verify with <code>curl -c cookies.txt</code> / <code>curl -b cookies.txt</code> and <code>mongosh</code> that <code>Set-Cookie</code> includes <code>HttpOnly; SameSite=Lax</code>, MongoDB has a document in the <code>sessions</code> collection, <code>GET /session/me</code> returns <code>200</code> with the cookie, and returns <code>401</code> immediately after <code>POST /session/logout</code>.</li>
</ol>
<pre><code class="language-bash"># Test stateful session lifecycle with curl cookie jar
curl -i -s -c cookies.txt -X POST http://127.0.0.1:9999/session/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"admin@labflow.edu","password":"Admin@123"}'

# Confirm the session document is persisted in MongoDB (not Node RAM)
mongosh labflow_lab5 --eval "db.sessions.countDocuments()"

curl -s -b cookies.txt http://127.0.0.1:9999/session/me
curl -s -b cookies.txt -X POST http://127.0.0.1:9999/session/logout
curl -s -b cookies.txt http://127.0.0.1:9999/session/me
rm -f cookies.txt</code></pre>
<p><strong>Expected output (real run):</strong></p>
<div class="out">POST /session/login (wrong pass) -&gt; 401 {"error":"Invalid credentials"}
POST /session/login (admin ok)   -&gt; 200 {"message":"Session login ok","user":{"id":"&lt;id&gt;","name":"Lab Admin","email":"admin@labflow.edu","role":"ADMIN"}}
Set-Cookie: labflow.sid=&lt;signed-sid&gt;; Path=/; Expires=&lt;gmt-date&gt;; HttpOnly; SameSite=Lax
mongosh check: sessions collection count = 1
GET  /session/me (with cookie)   -&gt; 200 {"id":"&lt;id&gt;","name":"Lab Admin","email":"admin@labflow.edu","role":"ADMIN"}
POST /session/logout             -&gt; 200 {"message":"Logged out"}
GET  /session/me (after logout)  -&gt; 401 {"error":"Not logged in"}</div>
<p><strong>Done when:</strong> Check <code>[7]</code> passes in <code>npm run verify</code> and <code>mongosh</code> confirms sessions are persisted in the <code>sessions</code> collection rather than Node RAM.</p>

<h4>Task 5 — Restrict CORS &amp; Harden Multer Upload + Path-Traversal-Safe Download</h4>
<p><strong>Why this step matters:</strong> Two bugs regularly sink real Node backends: misconfigured CORS blocking your React app (or opening <code>*</code> everywhere), and unsafe file handling letting attackers upload scripts or read <code>../../.env</code> (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-12-upload-download">Slot 12</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-13-cors">Slot 13</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-2-jwt-cors">5.2</a>).</p>
<p><strong>What to do:</strong></p>
<ol>
<li>In <code>app.js</code>, replace <code>app.use(cors())</code> with explicit origin config: <code>cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173', methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization'], credentials: true })</code>.</li>
<li>Create <code>middlewares/upload.js</code> using <code>multer.diskStorage</code>: generate unique safe filenames with <code>crypto.randomUUID() + safeExt</code> (never trust <code>file.originalname</code>!), add <code>fileFilter</code> allowing only <code>.pdf</code>, <code>.png</code>, <code>.jpg</code>/<code>.jpeg</code> with matching MIME type (<code>application/pdf</code>, <code>image/png</code>, <code>image/jpeg</code> — rejecting others with <code>err.status = 400</code>), and set <code>limits: { fileSize: 512 * 1024 }</code> (512 KB).</li>
<li>In <code>app.js</code>, mount the hardened <code>upload</code> middleware on both <code>POST /api/files/upload</code> (<code>upload.single('file')</code>, admin-only) and <code>POST /api/files/evidence</code> (<code>upload.array('files', 3)</code>, any logged-in user), and map <code>multer.MulterError</code> in the centralized error handler: <code>LIMIT_FILE_SIZE</code> &rarr; <code>413</code>, other Multer errors (such as wrong field name) &rarr; <code>400</code>.</li>
<li>Fix <code>GET /api/files/:name/download</code>: protect the route with <code>requireAuth</code> (so unauthenticated callers receive <code>401</code> instead of downloading private lab evidence photos or safety sheets if they guess/obtain a UUID filename), sanitize with <code>const safe = path.basename(req.params.name);</code>, reject immediately with <code>404</code> if <code>safe !== req.params.name</code> or file does not exist, and serve with <code>res.download(filePath, safe)</code> (which sends <code>Content-Disposition: attachment</code>, contrasting with <code>/files</code> via <code>express.static</code> which serves inline).</li>
</ol>
<div class="callout warn"><p><strong>Security note on static <code>/files</code>:</strong> In this lab, <code>app.use('/files', express.static(uploadDir))</code> is intentionally kept public ONLY to let you compare inline static serving (no <code>Content-Disposition</code>) against forced downloads via <code>res.download()</code>. In production, <strong>never</strong> expose private user uploads (like student evidence photos or internal PDFs) via public <code>express.static</code> — serve private files strictly through authenticated endpoints with ownership/role checks, or short-lived signed object-storage URLs (e.g. Cloudflare R2 / AWS S3).</p></div>
<p><strong>Starter skeleton for <code>middlewares/upload.js</code> (fill in the <code>TODO</code> blocks):</strong></p>
<pre><code class="language-javascript">// middlewares/upload.js
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const multer = require('multer');

const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const ALLOWED_EXT = new Set(['.pdf', '.png', '.jpg', '.jpeg']);
const ALLOWED_MIME = new Set(['application/pdf', 'image/png', 'image/jpeg']);

const storage = multer.diskStorage({
  destination: (req, file, cb) =&gt; cb(null, uploadDir),
  filename: (req, file, cb) =&gt; {
    // TODO: extract lowercase extension with path.extname(file.originalname || ''),
    // keep only extensions in ALLOWED_EXT, and call cb(null, crypto.randomUUID() + safeExt)
  },
});

function fileFilter(req, file, cb) {
  // TODO: reject with Error (err.status = 400) if ext not in ALLOWED_EXT or mimetype not in ALLOWED_MIME
}

const upload = multer({
  storage,
  fileFilter,
  limits: { /* TODO: 512 KB in bytes (512 * 1024) */ },
});

module.exports = { upload, uploadDir };</code></pre>
<p><strong>Expected output (real run):</strong></p>
<div class="out">OPTIONS /api/rooms (Origin: http://localhost:5173) -&gt; 204 ACAO=http://localhost:5173 Vary=Origin
GET     /api/rooms (Origin: http://evil.example)   -&gt; 200 ACAO=http://localhost:5173 (handler ran; browser sees origin mismatch and blocks JS read)
POST /api/files/upload (valid .pdf)      -&gt; 201 {"filename":"&lt;uuid&gt;.pdf","size":34,"mimetype":"application/pdf"}
POST /api/files/upload (blocked .sh)     -&gt; 400 {"error":"Only .pdf, .png, and .jpg files are allowed"}
POST /api/files/upload (&gt;512 KB)         -&gt; 413 {"error":"File exceeds 512 KB limit"}
POST /api/files/upload (field="avatar")  -&gt; 400 {"error":"Unexpected file field"}
POST /api/files/evidence (2 .png files)  -&gt; 201 {"count":2,"files":["&lt;uuid&gt;.png","&lt;uuid&gt;.png"]}
GET  /api/files/&lt;uuid&gt;.pdf/download (no JWT)   -&gt; 401 {"error":"Unauthorized"}
GET  /api/files/&lt;uuid&gt;.pdf/download (with JWT) -&gt; 200 Content-Disposition=attachment; filename=&lt;uuid&gt;.pdf
GET  /files/&lt;uuid&gt;.pdf (express.static)        -&gt; 200 Content-Disposition=null
GET  /api/files/..%2Fpackage.json/download     -&gt; 404 {"error":"File not found"}</div>
<p><strong>Notice line 2 above:</strong> When <code>cors({ origin: 'http://localhost:5173' })</code> receives <code>Origin: http://evil.example</code>, Express still returns <code>200</code> with <code>Access-Control-Allow-Origin: http://localhost:5173</code> — the <em>browser</em> compares the page&#39;s origin against that header and blocks JavaScript from reading the body. Meanwhile, <code>curl</code> and Postman ignore CORS completely, which is why <code>requireAuth</code> + <code>requireRole</code> must protect every sensitive route.</p>
<p><strong>Done when:</strong> Checks <code>[8]</code> through <code>[12]</code> pass in <code>npm run verify</code>, giving <strong><code>Summary: 12/12 passed</code></strong>!</p>

<h4>Task 6 — Enable Local HTTPS (<code>openssl</code> + <code>https.createServer</code>), HTTP&rarr;HTTPS Redirect &amp; Full Verification</h4>
<p><strong>Why this step matters:</strong> Without TLS (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-11-https">Slot 11</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-2-jwt-cors">5.2</a>), every <code>Authorization: Bearer &lt;jwt&gt;</code> header and <code>Cookie: labflow.sid=...</code> travels in plaintext on campus Wi-Fi. Here you generate a local self-signed certificate (dev-only; production uses a CA like Let&#39;s Encrypt or reverse proxy termination) and wire an HTTP <code>301</code> redirector.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>Generate <code>certs/key.pem</code> and <code>certs/cert.pem</code> (inside git-ignored <code>certs/</code>) with Subject Alternative Name (<code>SAN</code>) covering both <code>localhost</code> and <code>127.0.0.1</code> so strict TLS verification succeeds locally without disabling certificate checks.</li>
<li>Create <code>https-server.js</code> that validates <code>JWT_SECRET</code>, connects MongoDB, reads <code>certs/key.pem</code> and <code>certs/cert.pem</code>, starts <code>https.createServer({ key, cert }, app)</code> on <code>HTTPS_PORT</code> (<code>9443</code>), and starts an <code>http.createServer</code> on <code>HTTP_REDIRECT_PORT</code> (<code>9080</code>) replying <code>301</code> with <code>Location: https://&lt;HTTPS_HOST&gt;:&lt;HTTPS_PORT&gt;&lt;req.url&gt;</code>. Build <code>Location</code> from a trusted configured host (<code>const HTTPS_HOST = process.env.HTTPS_HOST || '127.0.0.1'</code>) — <strong>never trust client-supplied <code>req.headers.host</code> in production</strong> (which opens Host-header injection / open redirect attacks, and also carries the old <code>:9080</code> port that would break the redirect target if not stripped).</li>
<li>Start <code>npm run start:https</code> in one terminal and run <code>npm run verify:https</code> (plus <code>npm run verify</code> against <code>npm start</code>) to confirm all 14 checks pass!</li>
</ol>
<p><strong>Starter skeleton for <code>https-server.js</code> (fill in the <code>TODO</code> blocks):</strong></p>
<pre><code class="language-javascript">// https-server.js
const fs = require('node:fs');
const http = require('node:http');
const https = require('node:https');
const path = require('node:path');
const mongoose = require('mongoose');
const { getJwtSecret } = require('./middlewares/auth');

getJwtSecret(); // Fail fast if JWT_SECRET is missing
const app = require('./app');

const HTTPS_HOST = process.env.HTTPS_HOST || '127.0.0.1';
const HTTPS_PORT = Number(process.env.HTTPS_PORT || 9443);
const HTTP_REDIRECT_PORT = Number(process.env.HTTP_REDIRECT_PORT || 9080);
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab5';

const keyPath = process.env.TLS_KEY_PATH || path.join(__dirname, 'certs', 'key.pem');
const certPath = process.env.TLS_CERT_PATH || path.join(__dirname, 'certs', 'cert.pem');

// TODO 1: read PEM files into tlsOptions = { key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath) }

mongoose
  .connect(MONGODB_URI)
  .then(() =&gt; {
    // TODO 2: start https.createServer(tlsOptions, app).listen(HTTPS_PORT, '127.0.0.1', ...)
    // TODO 3: start http.createServer((req, res) =&gt; { ... }).listen(HTTP_REDIRECT_PORT, '127.0.0.1', ...)
    // replying 301 with Location: 'https://' + HTTPS_HOST + ':' + HTTPS_PORT + (req.url || '/')
  })
  .catch((err) =&gt; {
    console.error('Startup failed:', err.message);
    process.exit(1);
  });</code></pre>
<pre><code class="language-bash"># 1. Generate self-signed cert (dev only! certs/ is git-ignored)
mkdir -p certs
openssl req -x509 -newkey rsa:2048 -nodes &#92;
  -keyout certs/key.pem -out certs/cert.pem -days 365 &#92;
  -subj "/CN=localhost" &#92;
  -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"

# 2. Start HTTPS + HTTP-redirect server
npm run start:https

# 3. In another terminal, verify TLS with --cacert (no -k insecure flag needed!) and check 301 redirect
curl --cacert certs/cert.pem https://127.0.0.1:9443/api/health
curl -i http://127.0.0.1:9080/api/health
npm run verify:https</code></pre>
<p><strong>Expected output (real run):</strong></p>
<div class="out">openssl self-signed cert created: subject=CN=localhost
GET https://127.0.0.1:&lt;https-port&gt;/api/health -&gt; 200 {"status":"ok","service":"labflow-lab5"}
GET http://127.0.0.1:&lt;http-port&gt;/api/health   -&gt; 301 Location=https://127.0.0.1:&lt;https-port&gt;/api/health</div>
<p><strong>Full acceptance verification output (real run):</strong></p>
<div class="out">=== node verify.mjs ===
PASS [1] Register hashes password, ignores client role, hides password -&gt; status=201 role=STUDENT passwordReturned=false
PASS [2] Uniform 401 on wrong email &amp; wrong password (no missing-await bypass) -&gt; unknownEmail=401 wrongPass=401 error="Invalid credentials"
PASS [3] Valid login issues safe JWT &amp; /api/auth/me works -&gt; jwtParts=3 me=cuong@labflow.edu role=STUDENT
PASS [4] requireAuth rejects missing and forged JWT with 401 -&gt; missing=401 forged=401
PASS [5] RBAC: STUDENT gets 403 on POST /api/rooms, ADMIN gets 201 -&gt; student=403 admin=201 code=DE-895944
PASS [6] POST /api/bookings derives user from JWT and hides password in populate -&gt; status=201 room=DE-895944 user=cuong@labflow.edu
PASS [7] Passport-local session sets HttpOnly/SameSite cookie &amp; invalidates on logout -&gt; HttpOnly=true SameSite=Lax me=200 afterLogout=401
PASS [8] CORS allows configured React origin &amp; OPTIONS preflight -&gt; preflight=204 acao=http://localhost:5173
PASS [9] CORS never returns * or reflects evil origin -&gt; status=200 acao=http://localhost:5173 (browser blocks http://evil.example)
PASS [10] Multer single upload enforces safe name, fileFilter (.pdf/.png/.jpg), size &lt;= 512KB &amp; field name -&gt; pdf=201 sh=400 big=413 wrongField=400
PASS [11] Multer multi upload accepts 2 PNG files via upload.array("files", 3) -&gt; status=201 count=2
PASS [12] Download requires auth, sends Content-Disposition: attachment &amp; blocks path traversal -&gt; unauth=401 download=200(attachment) static=200(inline) traversal=404

Summary: 12/12 passed

=== node verify.mjs --https ===
PASS [13] HTTPS server responds 200 over verified TLS cert -&gt; https=200 service=labflow-lab5
PASS [14] HTTP server returns 301 redirect to https:// -&gt; http=301 location=https://...(/api/health)

Summary: 2/2 passed</div>
<p><strong>Done when:</strong> Both <code>npm run verify</code> (<code>12/12 passed</code>) and <code>npm run verify:https</code> (<code>2/2 passed</code>) are completely green, and <code>certs/</code>, <code>uploads/</code>, <code>.env</code>, and <code>node_modules/</code> are ignored by Git.</p>

<h3>⚠️ Common mistakes</h3>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting <code>await</code> before <code>bcrypt.compare()</code> silently lets EVERY wrong password log in.</strong> In JavaScript, <code>bcrypt.compare(input, hash)</code> returns a <code>Promise</code>. An unawaited <code>Promise</code> object is always truthy in <code>if (!ok)</code>, so the rejection branch never runs and attackers log into any account with any random string! Always write <code>const ok = await bcrypt.compare(password, user.password);</code> and ALWAYS test login with a wrong password right after writing it.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Thinking CORS is an API firewall or confusing <code>jwt.decode()</code> with <code>jwt.verify()</code>.</strong> Two classic audit failures: (1) <code>jwt.decode(token)</code> only Base64URL-decodes the payload without verifying the signature or expiration — always call <code>jwt.verify(token, secret)</code>. (2) CORS is enforced solely by web browsers; <code>curl</code>, scripts, and Postman ignore CORS headers completely, so CORS never replaces <code>requireAuth</code> and <code>requireRole</code>.</p></div>

<ul>
<li><strong>Symptom: <code>user.password</code> is <code>undefined</code> inside login right after you add <code>select: false</code></strong> &rarr; <em>Cause:</em> Mongoose omits fields marked <code>select: false</code> on every query by default, causing <code>bcrypt.compare(password, undefined)</code> to throw &rarr; <em>Fix:</em> Explicitly add <code>.select('+password')</code> ONLY in login and Passport&#39;s <code>LocalStrategy</code>, and still strip <code>password</code> before sending JSON.</li>
<li><strong>Symptom: <code>POST /session/login</code> returns <code>400 Bad Request</code> even with correct email &amp; password</strong> &rarr; <em>Cause:</em> <code>passport-local</code> reads <code>req.body.username</code> by default unless configured otherwise &rarr; <em>Fix:</em> Pass <code>{ usernameField: 'email' }</code> as the first argument to <code>new LocalStrategy({ usernameField: 'email' }, ...)</code>.</li>
<li><strong>Symptom: <code>TypeError: MongoStore.create is not a function</code> on <code>connect-mongo@6</code></strong> &rarr; <em>Cause:</em> In <code>connect-mongo</code> v6, <code>MongoStore</code> is a named export on the CommonJS module object &rarr; <em>Fix:</em> Use <code>const { MongoStore } = require('connect-mongo');</code> (instead of <code>const MongoStore = require('connect-mongo');</code>).</li>
<li><strong>Symptom: Multer returns <code>Unexpected file field</code> (<code>MulterError</code>) and crashes with <code>500</code></strong> &rarr; <em>Cause:</em> Client sent field name <code>avatar</code> while route configured <code>upload.single('file')</code>, and your error handler did not recognize <code>err instanceof multer.MulterError</code> &rarr; <em>Fix:</em> Match the form field name exactly AND handle <code>MulterError</code> cleanly in the 4-parameter error handler (<code>LIMIT_FILE_SIZE</code> &rarr; <code>413</code>, others &rarr; <code>400</code>).</li>
<li><strong>Symptom: Committing <code>.env</code> or <code>certs/key.pem</code> in a PE or GitHub repo</strong> &rarr; <em>Cause:</em> Missing <code>.gitignore</code> or zipping the whole folder blindly before submitting &rarr; <em>Fix:</em> Always keep <code>.env</code>, <code>certs/</code>, <code>uploads/</code>, and <code>node_modules/</code> in <code>.gitignore</code> and ship only <code>.env.example</code> with placeholder text.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try fixing the bugs yourself first. Open one hint layer at a time only if you get stuck:</p>
<details><summary>Hint 1 — Mental checklist for the 6 security boundaries</summary>
<ul>
<li><strong>Passwords:</strong> Never store plaintext, never skip <code>await</code> on <code>bcrypt.hash</code>/<code>bcrypt.compare</code>, never tell strangers whether the email or password was wrong, and never let the client pick their own <code>role</code>.</li>
<li><strong>JWT:</strong> Sign with <code>process.env.JWT_SECRET</code>, put only <code>{ id, role }</code> in the payload, verify with <code>jwt.verify()</code>, and check roles in a separate <code>requireRole('ADMIN')</code> middleware returning <code>403</code>.</li>
<li><strong>Session + Passport:</strong> Use <code>MongoStore</code> (not RAM), <code>httpOnly: true</code>, and <code>{ usernameField: 'email' }</code>.</li>
<li><strong>CORS + Files + HTTPS:</strong> Set explicit <code>origin</code> string from env; store uploads with UUID filenames + extension/MIME check + size limit; sanitize download names with <code>path.basename()</code>; run <code>https.createServer</code> + HTTP <code>301</code> redirect.</li>
</ul>
</details>

<details><summary>Hint 2 — Complete middleware implementations for Auth and Multer</summary>
<pre><code class="language-javascript">// middlewares/auth.js
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
  const token = header.slice('Bearer '.length).trim();
  try {
    req.user = jwt.verify(token, getJwtSecret());
    return next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

function requireRole(...roles) {
  return (req, res, next) =&gt; {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
    return next();
  };
}

// middlewares/upload.js
const storage = multer.diskStorage({
  destination: (req, file, cb) =&gt; cb(null, uploadDir),
  filename: (req, file, cb) =&gt; {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_EXT.has(ext) ? ext : '';
    cb(null, crypto.randomUUID() + safeExt);
  },
});

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_EXT.has(ext) || !ALLOWED_MIME.has(file.mimetype)) {
    const err = new Error('Only .pdf, .png, and .jpg files are allowed');
    err.status = 400;
    return cb(err);
  }
  return cb(null, true);
}

const upload = multer({ storage, fileFilter, limits: { fileSize: 512 * 1024 } });</code></pre>
<p>Checking both <code>path.extname</code> and <code>file.mimetype</code> against a whitelist <code>Set</code> (<code>.pdf</code>, <code>.png</code>, <code>.jpg</code>, <code>.jpeg</code>) plus setting <code>err.status = 400</code> inside <code>fileFilter</code> ensures invalid uploads are rejected cleanly with HTTP <code>400</code>.</p>
</details>

<details><summary>Hint 3 — Authenticated safe download guard &amp; Host-safe HTTP&rarr;HTTPS 301 redirector</summary>
<pre><code class="language-javascript">// Authenticated, path-traversal-safe download in app.js
app.get('/api/files/:name/download', requireAuth, (req, res) =&gt; {
  const safe = path.basename(req.params.name);
  if (safe !== req.params.name || safe === '.' || safe === '..') {
    return res.status(404).json({ error: 'File not found' });
  }
  const filePath = path.join(uploadDir, safe);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found' });
  res.download(filePath, safe);
});

// HTTPS server + HTTP -&gt; HTTPS 301 redirect in https-server.js
// Never trust req.headers.host in production (prevents Host-header injection / open redirect)
const HTTPS_HOST = process.env.HTTPS_HOST || '127.0.0.1';
const tlsOptions = { key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath) };
https.createServer(tlsOptions, app).listen(HTTPS_PORT, '127.0.0.1');
http.createServer((req, res) =&gt; {
  const target = 'https://' + HTTPS_HOST + ':' + HTTPS_PORT + (req.url || '/');
  res.writeHead(301, { Location: target });
  res.end();
}).listen(HTTP_REDIRECT_PORT, '127.0.0.1');</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — Bug reproduction &amp; <code>NOTES.md</code></td><td>1</td><td>Reproduced all 5 API vulnerabilities on starter (<code>0/12</code> on <code>verify.mjs</code>) and documented symptom + root cause in <code>NOTES.md</code></td></tr>
<tr><td>Task 2 — <code>bcrypt</code> hashing, safe register &amp; uniform login <code>401</code></td><td>2</td><td><code>select: false</code> on <code>User.password</code>, <code>bcrypt.hash(..., 10)</code>, forced <code>STUDENT</code> role, <code>await bcrypt.compare</code>, identical <code>401 Invalid credentials</code> (Checks <code>[1]</code>–<code>[2]</code> pass)</td></tr>
<tr><td>Task 3 — JWT <code>verify</code>, env secret, RBAC <code>403</code> &amp; safe booking owner</td><td>2</td><td><code>JWT_SECRET</code> from env (fail-fast), <code>jwt.verify()</code>, no password in payload, <code>requireRole('ADMIN')</code> returns <code>403</code> for <code>STUDENT</code>, booking uses <code>req.user.id</code> (Checks <code>[3]</code>–<code>[6]</code> pass)</td></tr>
<tr><td>Task 4 — Passport-local &amp; MongoDB-backed session cookies</td><td>1.5</td><td><code>MongoStore.create</code>, <code>httpOnly: true</code>, <code>sameSite: 'lax'</code>, <code>usernameField: 'email'</code>, clean <code>/session/logout</code> invalidation (Check <code>[7]</code> passes)</td></tr>
<tr><td>Task 5 — Explicit CORS, hardened Multer &amp; authenticated safe download</td><td>2</td><td>No wildcard <code>*</code> CORS, UUID upload filename, <code>fileFilter</code> + 512 KB limit + <code>MulterError</code> handling, <code>requireAuth</code> + <code>path.basename()</code> blocking unauth download and <code>..%2Fpackage.json</code> (Checks <code>[8]</code>–<code>[12]</code> pass)</td></tr>
<tr><td>Task 6 — Local HTTPS + HTTP <code>301</code> redirect &amp; PE submission hygiene</td><td>1.5</td><td>Self-signed cert with SAN, <code>https-server.js</code> passes <code>verify:https</code> (Checks <code>[13]</code>–<code>[14]</code>), and <code>.env</code>/<code>certs/</code>/<code>uploads/</code>/<code>node_modules/</code> excluded</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td><code>npm run verify</code> prints <code>12/12 passed</code> and <code>npm run verify:https</code> prints <code>2/2 passed</code></td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Compare your files against the complete verified solution below. Every file was executed end-to-end against MongoDB 7.0.48 and Node v26.8.1 (passing <code>12/12</code> HTTP checks + <code>2/2</code> HTTPS checks).</p>

<p><strong>1. <code>models/User.js</code></strong> — hide password hashes by default with <code>select: false</code>:</p>
<pre><code class="language-javascript">const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['STUDENT', 'ADMIN'], default: 'STUDENT' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);</code></pre>

<p><strong>2. <code>seed.js</code></strong> — hash seed passwords with <code>bcrypt.hash(..., 10)</code>:</p>
<pre><code class="language-javascript">const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab5';
  await mongoose.connect(uri);
  try {
    await Promise.all([Booking.deleteMany({}), Room.deleteMany({}), User.deleteMany({})]);
    const [adminHash, studentHash] = await Promise.all([
      bcrypt.hash('Admin@123', 10),
      bcrypt.hash('Student@123', 10),
    ]);
    await User.create([
      { name: 'Lab Admin', email: 'admin@labflow.edu', password: adminHash, role: 'ADMIN' },
      { name: 'Minh Cuong', email: 'cuong@labflow.edu', password: studentHash, role: 'STUDENT' },
    ]);
    await Room.create([
      { code: 'AL-301', name: 'AI &amp; Embedded Lab', building: 'Alpha', seats: 36 },
      { code: 'BE-204', name: 'Web Security Studio', building: 'Beta', seats: 40 },
    ]);
    console.log('Seeded: 2 users (bcrypt-hashed), 2 rooms');
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>

<p><strong>3. <code>middlewares/auth.js</code></strong> — env-only secret, <code>jwt.verify()</code>, and RBAC <code>requireRole</code>:</p>
<pre><code class="language-javascript">const jwt = require('jsonwebtoken');

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length &lt; 16) {
    throw new Error('JWT_SECRET environment variable must be set (&gt;= 16 chars)');
  }
  return secret;
}

function signAccessToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    getJwtSecret(),
    { expiresIn: '1d' }
  );
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    req.user = jwt.verify(token, getJwtSecret());
    return next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

function requireRole(...roles) {
  return (req, res, next) =&gt; {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    return next();
  };
}

module.exports = { getJwtSecret, signAccessToken, requireAuth, requireRole };</code></pre>

<p><strong>4. <code>middlewares/upload.js</code></strong> — hardened Multer with UUID filenames, extension + MIME allowlist, and 512 KB cap:</p>
<pre><code class="language-javascript">const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const multer = require('multer');

const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const ALLOWED_EXT = new Set(['.pdf', '.png', '.jpg', '.jpeg']);
const ALLOWED_MIME = new Set(['application/pdf', 'image/png', 'image/jpeg']);

const storage = multer.diskStorage({
  destination: (req, file, cb) =&gt; cb(null, uploadDir),
  filename: (req, file, cb) =&gt; {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_EXT.has(ext) ? ext : '';
    cb(null, crypto.randomUUID() + safeExt);
  },
});

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_EXT.has(ext) || !ALLOWED_MIME.has(file.mimetype)) {
    const err = new Error('Only .pdf, .png, and .jpg files are allowed');
    err.status = 400;
    return cb(err);
  }
  return cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 512 * 1024 }, // 512 KB
});

module.exports = { upload, uploadDir };</code></pre>

<p><strong>5. <code>app.js</code></strong> — complete hardened Express 5 app:</p>
<pre><code class="language-javascript">const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const bcrypt = require('bcrypt');
const cors = require('cors');
const multer = require('multer');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');
const { signAccessToken, requireAuth, requireRole } = require('./middlewares/auth');
const { upload, uploadDir } = require('./middlewares/upload');

const app = express();
app.use(express.json());

// Task 5: explicit CORS origin (no wildcard * in production)
const allowedOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
app.use(
  cors({
    origin: allowedOrigin,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// Task 4: Mongo-backed session with HttpOnly + SameSite=Lax cookie + Passport-local
const mongoUrl = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab5';
const sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret || sessionSecret.length &lt; 16) {
  throw new Error('SESSION_SECRET environment variable must be set (&gt;= 16 chars)');
}

app.use(
  session({
    name: 'labflow.sid',
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl }),
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);
app.use(passport.initialize());
app.use(passport.session());

passport.use(
  new LocalStrategy({ usernameField: 'email' }, async (email, password, done) =&gt; {
    try {
      const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
      if (!user || !(await bcrypt.compare(String(password), user.password))) {
        return done(null, false);
      }
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  })
);
passport.serializeUser((user, done) =&gt; done(null, user._id.toString()));
passport.deserializeUser(async (id, done) =&gt; {
  try {
    const user = await User.findById(id); // password excluded via select: false
    done(null, user);
  } catch (err) {
    done(err);
  }
});

function toSafeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

app.get('/api/health', (req, res) =&gt; {
  res.json({ status: 'ok', service: 'labflow-lab5' });
});

// --- Task 2 &amp; 3: Auth (bcrypt + JWT) ---
app.post('/api/auth/register', async (req, res) =&gt; {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || String(password).length &lt; 6) {
    return res.status(400).json({ error: 'name, email and password (&gt;= 6 chars) are required' });
  }
  const normalizedEmail = String(email).toLowerCase().trim();
  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) {
    return res.status(409).json({ error: 'Email already registered' });
  }
  const passwordHash = await bcrypt.hash(String(password), 10);
  // Always assign STUDENT on public registration (ignore req.body.role)
  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password: passwordHash,
    role: 'STUDENT',
  });
  res.status(201).json(toSafeUser(user));
});

app.post('/api/auth/login', async (req, res) =&gt; {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }
  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
  const ok = user ? await bcrypt.compare(String(password), user.password) : false;
  if (!user || !ok) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = signAccessToken(user);
  res.json({ token, user: toSafeUser(user) });
});

app.get('/api/auth/me', requireAuth, async (req, res) =&gt; {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(toSafeUser(user));
});

// --- Task 4: Session + Passport-local ---
app.post('/session/login', (req, res, next) =&gt; {
  passport.authenticate('local', (err, user) =&gt; {
    if (err) return next(err);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    req.logIn(user, (loginErr) =&gt; {
      if (loginErr) return next(loginErr);
      return res.json({ message: 'Session login ok', user: toSafeUser(user) });
    });
  })(req, res, next);
});

app.get('/session/me', (req, res) =&gt; {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Not logged in' });
  res.json(toSafeUser(req.user));
});

app.post('/session/logout', (req, res, next) =&gt; {
  req.logout((err) =&gt; {
    if (err) return next(err);
    req.session.destroy((destroyErr) =&gt; {
      if (destroyErr) return next(destroyErr);
      res.clearCookie('labflow.sid');
      res.json({ message: 'Logged out' });
    });
  });
});

// --- Task 3: Rooms &amp; Bookings protected by JWT + RBAC ---
app.get('/api/rooms', async (req, res) =&gt; {
  const rooms = await Room.find().sort({ code: 1 }).lean();
  res.json(rooms);
});

app.post('/api/rooms', requireAuth, requireRole('ADMIN'), async (req, res) =&gt; {
  const room = await Room.create(req.body);
  res.status(201).json(room);
});

app.delete('/api/rooms/:id', requireAuth, requireRole('ADMIN'), async (req, res) =&gt; {
  const deleted = await Room.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Room not found' });
  res.status(204).end();
});

app.post('/api/bookings', requireAuth, async (req, res) =&gt; {
  const booking = await Booking.create({
    room: req.body.room,
    user: req.user.id, // Always derive owner from verified JWT, never trust req.body.user
    purpose: req.body.purpose,
    date: req.body.date,
    slot: req.body.slot,
  });
  const populated = await Booking.findById(booking._id)
    .populate('room', 'code name')
    .populate('user', 'name email role');
  res.status(201).json(populated);
});

// --- Task 5: File Upload (Multer) &amp; Safe Download ---
app.use('/files', express.static(uploadDir));

app.post('/api/files/upload', requireAuth, requireRole('ADMIN'), upload.single('file'), (req, res) =&gt; {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  res.status(201).json({
    filename: req.file.filename,
    size: req.file.size,
    mimetype: req.file.mimetype,
  });
});

app.post('/api/files/evidence', requireAuth, upload.array('files', 3), (req, res) =&gt; {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'No files uploaded' });
  }
  res.status(201).json({
    count: req.files.length,
    files: req.files.map((f) =&gt; f.filename),
  });
});

app.get('/api/files/:name/download', requireAuth, (req, res) =&gt; {
  const safe = path.basename(req.params.name);
  if (safe !== req.params.name || safe === '.' || safe === '..') {
    return res.status(404).json({ error: 'File not found' });
  }
  const filePath = path.join(uploadDir, safe);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'File not found' });
  }
  res.download(filePath, safe);
});

// Centralized error handler (including MulterError + Mongoose errors)
app.use((err, req, res, next) =&gt; {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'File exceeds 512 KB limit' });
    }
    return res.status(400).json({ error: err.message });
  }
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Duplicate resource' });
  }
  if (err.status) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error(err);
  return res.status(500).json({ error: 'Internal Server Error' });
});

module.exports = app;</code></pre>

<p><strong>6. <code>server.js</code> &amp; <code>https-server.js</code></strong> — fail-fast env check + TLS server + HTTP <code>301</code> redirector:</p>
<pre><code class="language-javascript">// server.js
const mongoose = require('mongoose');
const { getJwtSecret } = require('./middlewares/auth');

getJwtSecret(); // Fail fast if JWT_SECRET is missing
const app = require('./app');

const PORT = Number(process.env.PORT || 9999);
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab5';

mongoose
  .connect(MONGODB_URI)
  .then(() =&gt; {
    app.listen(PORT, '127.0.0.1', () =&gt; {
      console.log('LabFlow Lab 5 HTTP server running on http://127.0.0.1:' + PORT);
    });
  })
  .catch((err) =&gt; {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });</code></pre>

<pre><code class="language-javascript">// https-server.js
const fs = require('node:fs');
const http = require('node:http');
const https = require('node:https');
const path = require('node:path');
const mongoose = require('mongoose');
const { getJwtSecret } = require('./middlewares/auth');

getJwtSecret(); // Fail fast if JWT_SECRET is missing
const app = require('./app');

const HTTPS_HOST = process.env.HTTPS_HOST || '127.0.0.1';
const HTTPS_PORT = Number(process.env.HTTPS_PORT || 9443);
const HTTP_REDIRECT_PORT = Number(process.env.HTTP_REDIRECT_PORT || 9080);
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab5';

const keyPath = process.env.TLS_KEY_PATH || path.join(__dirname, 'certs', 'key.pem');
const certPath = process.env.TLS_CERT_PATH || path.join(__dirname, 'certs', 'cert.pem');

const tlsOptions = {
  key: fs.readFileSync(keyPath),
  cert: fs.readFileSync(certPath),
};

mongoose
  .connect(MONGODB_URI)
  .then(() =&gt; {
    https.createServer(tlsOptions, app).listen(HTTPS_PORT, '127.0.0.1', () =&gt; {
      console.log('LabFlow Lab 5 HTTPS server running on https://127.0.0.1:' + HTTPS_PORT);
    });

    http
      .createServer((req, res) =&gt; {
        // Never trust req.headers.host in production (prevents Host-header injection / open redirect)
        const target = 'https://' + HTTPS_HOST + ':' + HTTPS_PORT + (req.url || '/');
        res.writeHead(301, { Location: target });
        res.end();
      })
      .listen(HTTP_REDIRECT_PORT, '127.0.0.1', () =&gt; {
        console.log('HTTP-&gt;HTTPS 301 redirector running on http://127.0.0.1:' + HTTP_REDIRECT_PORT);
      });
  })
  .catch((err) =&gt; {
    console.error('Startup failed:', err.message);
    process.exit(1);
  });</code></pre>

<p><strong>Why each decision matters:</strong> Using <code>select: false</code> on <code>User.password</code> and sanitizing login with <code>toSafeUser(user)</code> prevents accidental hash leaks across every route and <code>populate()</code> call; calling <code>getJwtSecret()</code> at startup prevents a silently broken deploy; using <code>MongoStore</code> survives restarts without RAM leaks; generating UUID filenames eliminates collisions and filename injection; guarding <code>/download</code> with <code>requireAuth</code> plus <code>path.basename(name) === name</code> shuts down both unauthenticated downloads and path traversal; and building the HTTP <code>301</code> redirect <code>Location</code> from a trusted <code>HTTPS_HOST</code> instead of <code>req.headers.host</code> prevents Host-header injection.</p>
<div class="out">Summary: 12/12 passed
Summary: 2/2 passed</div>
</details>

<h3>🚀 Extra challenge</h3>
<p>Finished early and want production-grade mastery? Pick one or all three:</p>
<ol>
<li><strong>Magic-byte file verification &amp; private-file lockdown:</strong> Extension and <code>Content-Type</code> are just client claims (an attacker can rename <code>evil.sh</code> to <code>evil.pdf</code> and send <code>Content-Type: application/pdf</code>). After Multer saves the file, read its first 4 bytes with <code>fs.promises.open</code> and verify PDF starts with <code>%PDF</code> (<code>25 50 44 46</code>) and PNG starts with <code>89 50 4E 47</code>; delete the file and return <code>400</code> if mismatched (see <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-3-kiem-file-that">Node.js 10.3 — Don&#39;t trust user files</a>). Then remove the public <code>app.use('/files', express.static(uploadDir))</code> mount and store file ownership in MongoDB so only the uploading student or an <code>ADMIN</code> can download private evidence files. <strong>Done when:</strong> uploading a shell script renamed to <code>fake.pdf</code> with <code>application/pdf</code> is rejected with <code>400</code> (leaving 0 bytes in <code>uploads/</code>), and another student receives <code>403</code> when trying to download someone else&#39;s evidence file.</li>
<li><strong>Multi-origin CORS allowlist:</strong> Update <code>CORS_ORIGIN</code> to support comma-separated origins (e.g. <code>http://localhost:5173,https://labflow.edu</code>) using a callback function <code>origin(reqOrigin, cb)</code> so allowed origins get echoed with <code>Vary: Origin</code> and unknown origins receive <em>no</em> <code>Access-Control-Allow-Origin</code> header at all. <strong>Done when:</strong> <code>Origin: http://localhost:5173</code> receives <code>ACAO=http://localhost:5173</code>, while <code>Origin: http://evil.example</code> receives <code>ACAO=null</code>.</li>
<li><strong>Short-lived Access Token + Refresh Token rotation:</strong> Shorten JWT expiry to <code>15m</code> and store a hashed opaque refresh token in MongoDB for <code>POST /api/auth/refresh</code> and <code>POST /api/auth/logout</code> so stolen sessions can actually be revoked (see <a href="/courses/nodejs/learn?lessonSlug=nodejs-8-2-jwt-access-refresh">Node.js 8.2 — JWT, refresh tokens &amp; rotation</a>). <strong>Done when:</strong> calling <code>/api/auth/logout</code> revokes the refresh token and subsequent <code>/api/auth/refresh</code> returns <code>401</code>.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>In an OJT or junior backend role (including FPT Software outsourcing projects and SWP391), this lab maps directly to real tickets like <em>&ldquo;Frontend React gets blocked by CORS on POST&rdquo;</em>, <em>&ldquo;Add role-based access to admin endpoints&rdquo;</em>, <em>&ldquo;Fix pentest finding: path traversal on file download&rdquo;</em>, and <em>&ldquo;Move secrets out of repo before production release&rdquo;</em>. Expect these interview questions:</p>
<ul>
<li><strong>Q1: Why do we hash passwords with <code>bcrypt</code> instead of encrypting them with AES or hashing with SHA-256?</strong><br><em>Sample answer:</em> Encryption is reversible — if an attacker steals both the database and the key, every password is exposed. SHA-256 is one-way but designed to be ultra-fast (billions of guesses/second on a GPU). <code>bcrypt</code> is one-way, embeds a unique random salt per password (stopping rainbow tables), and is intentionally slow via its cost factor (e.g. 10 rounds).</li>
<li><strong>Q2: What is the difference between <code>401</code> and <code>403</code>, and between Session and JWT?</strong><br><em>Sample answer:</em> <code>401 Unauthorized</code> means &ldquo;I don&#39;t know who you are&rdquo; (missing/invalid/expired credential); <code>403 Forbidden</code> means &ldquo;I verified who you are, but your role is not permitted.&rdquo; Sessions store state on the server (e.g. MongoDB/Redis) and send an <code>HttpOnly</code> session ID cookie, making instant logout/revocation easy; JWTs are stateless signed tokens sent in <code>Authorization: Bearer</code>, scaling easily across services but harder to revoke before expiration without extra state.</li>
<li><strong>Q3: Does enabling <code>cors({ origin: 'https://myapp.com' })</code> stop hackers from calling my API with <code>curl</code>?</strong><br><em>Sample answer:</em> No. CORS is a browser policy controlling whether frontend JavaScript on another origin can read the HTTP response. <code>curl</code>, scripts, and Postman do not enforce CORS at all — authentication (JWT/session) and authorization (RBAC) protect the API itself.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">One-way hashing (bcrypt)</span><span class="v">Turning a password + random salt into a fixed irreversible string verified only via <code>bcrypt.compare()</code>.</span></div>
<div class="kv"><span class="k">User enumeration</span><span class="v">Information leak where different login error messages reveal which email addresses exist in the database.</span></div>
<div class="kv"><span class="k">JWT (JSON Web Token)</span><span class="v">Three Base64URL parts (<code>header.payload.signature</code>) signed by the server; readable by anyone, tamper-proof via <code>jwt.verify()</code>.</span></div>
<div class="kv"><span class="k">401 vs 403 (AuthN vs AuthZ)</span><span class="v"><code>401</code> rejects unauthenticated requests (who are you?); <code>403</code> rejects authenticated users lacking permission (what can you do?).</span></div>
<div class="kv"><span class="k">HttpOnly &amp; SameSite cookies</span><span class="v"><code>HttpOnly</code> blocks JavaScript (<code>document.cookie</code>) from reading the session ID; <code>SameSite=Lax</code> helps block cross-site CSRF requests.</span></div>
<div class="kv"><span class="k">CORS &amp; Preflight (OPTIONS)</span><span class="v">Browser rule restricting cross-origin reads; non-simple requests (like JSON <code>POST</code> with <code>Authorization</code>) trigger an automatic <code>OPTIONS</code> check first.</span></div>
<div class="kv"><span class="k">Multipart upload (Multer)</span><span class="v">Express middleware parsing <code>multipart/form-data</code> into <code>req.file</code> / <code>req.files</code> with storage, type filter, and size limits.</span></div>
<div class="kv"><span class="k">Path traversal (<code>../</code>)</span><span class="v">Attack injecting directory segments into a file parameter to escape <code>uploads/</code>; stopped by sanitizing with <code>path.basename()</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Always hash passwords with <code>await bcrypt.hash(password, 10)</code>, verify with <code>await bcrypt.compare(...)</code>, hide the field via <code>select: false</code>, force public roles server-side, and return uniform <code>401 Invalid credentials</code>.</li>
<li>Verify every JWT with <code>jwt.verify(token, process.env.JWT_SECRET)</code> (never <code>jwt.decode()</code>), keep secrets in git-ignored <code>.env</code>, and separate <code>requireAuth</code> (<code>401</code>) from <code>requireRole</code> (<code>403</code>).</li>
<li>Back <code>express-session</code> with <code>MongoStore</code> (never <code>MemoryStore</code> in production), set <code>httpOnly: true</code> + <code>sameSite: 'lax'</code>, and configure <code>LocalStrategy({ usernameField: 'email' })</code>.</li>
<li>Restrict <code>cors</code> to explicit frontend origins, harden Multer with UUID filenames + <code>fileFilter</code> + size limits + <code>MulterError</code> handling, and neutralize path traversal with <code>path.basename()</code>.</li>
<li>Protect credentials in transit with <code>https.createServer</code> + HTTP <code>301</code> redirect locally, and CA/reverse-proxy TLS in production. Go deeper in <a href="/courses/nodejs/learn?lessonSlug=nodejs-8-1-mat-khau-va-bam">Node.js Ch.8–10</a>, <a href="/courses/authentication/learn?lessonSlug=auth-3-2-thuoc-tinh-cookie">Authentication</a>, <a href="/courses/api-design/learn?lessonSlug=api-6-4-cors">API Design 6.4</a>, and <a href="/courses/testing/learn?lessonSlug=tst-5-2-xac-thuc">Testing 5.2</a>.</li>
</ul>

<a class="link-card" href="https://github.com/kelektiv/node.bcrypt.js" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">node.bcrypt.js — Official Documentation</span><span class="lc-sub">Salt rounds, async hash/compare usage, and security notes for the native bcrypt package.</span></span>
</a>
<a class="link-card" href="https://github.com/auth0/node-jsonwebtoken" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">jsonwebtoken — Official API Reference</span><span class="lc-sub">Exact options for jwt.sign, jwt.verify, expiration handling, and error types.</span></span>
</a>
<a class="link-card" href="https://github.com/expressjs/cors" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Express cors Middleware — Official Guide</span><span class="lc-sub">Single origin, allowlist functions, credentials, and preflight OPTIONS configuration.</span></span>
</a>
<a class="link-card" href="https://github.com/expressjs/multer" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Multer — Multipart File Upload Documentation</span><span class="lc-sub">diskStorage, fileFilter, limits, single/array uploads, and MulterError codes.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/using-middleware.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Express Official Guide — Using Middleware</span><span class="lc-sub">How application, router, third-party, and 4-argument error-handling middleware chain together.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Lab thực hành 5 · Xác thực, Bảo mật, CORS, Upload file &amp; HTTPS</span>
<h2>Gia cố bảo mật LabFlow: bcrypt, Session/Passport, JWT RBAC, CORS, Multer &amp; HTTPS cục bộ</h2>
<p class="lead">Một REST API không có lớp bảo mật chạy mượt trên máy cá nhân nhưng sẽ bị khai thác chỉ sau năm phút đưa lên mạng. Trong lab này, bạn tự tay kiểm toán sáu lỗ hổng bảo mật thật trên nhánh Sprint 4 cố ý cài lỗi của <strong>LabFlow</strong>, tự khai thác trực tiếp năm lỗi API, rồi khoá chặt từng lớp — băm mật khẩu một chiều bằng <code>bcrypt</code>, xác thực <code>JWT</code> và phân quyền theo vai trò, phiên <code>Passport-local</code> lưu trên MongoDB với cookie <code>HttpOnly</code>, cấu hình <code>CORS</code> chuẩn, upload <code>Multer</code> an toàn kèm tải xuống chống đọc ngược thư mục (path traversal), và bật <code>HTTPS</code> cục bộ kèm chuyển hướng <code>301</code>.</p>

<h3>🎬 Bối cảnh</h3>
<p>Sau khi tách LabFlow thành kiến trúc MVC 4 tầng ở <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-lab-4">Lab 4</a>, nhóm SWP391 của bạn cần mở API cho <strong>app React phía front-end</strong> (<code>http://localhost:5173</code>), bổ sung đăng nhập cho sinh viên và quản lý phòng lab, cho phép admin tải lên bảng nội quy phòng (<code>.pdf</code>), sinh viên nộp ảnh minh chứng sử dụng phòng (<code>.png</code>/<code>.jpg</code>), và mã hoá đường truyền đăng nhập bằng <strong>HTTPS</strong>.</p>
<p>Một thành viên đẩy vội nhánh &ldquo;auth + upload&rdquo; ngay trước buổi soát bảo mật. Tech lead chạy thử red-team (đóng vai kẻ tấn công kiểm thử) trong 3 phút và trả về PR kèm <strong>sáu lỗi chặn phát hành (blocker)</strong>:</p>
<ul>
<li><strong>Lỗi 1 (Hỏng bảo mật mật khẩu &amp; leo thang đặc quyền):</strong> <code>POST /api/auth/register</code> lưu mật khẩu dạng chữ thô (plaintext) vào MongoDB, tin luôn trường <code>req.body.role</code> nên bất kỳ sinh viên nào cũng tự đăng ký thành <code>ADMIN</code>, và trả thẳng trường <code>password</code> trong JSON. Nguy hiểm hơn, <code>POST /api/auth/login</code> để lộ email tồn tại (<code>&quot;Email not found&quot;</code> khác với <code>&quot;Wrong password&quot;</code>) và quên <code>await</code> trước <code>bcrypt.compare(...)</code> — một đối tượng <code>Promise</code> luôn mang giá trị đúng (truthy), nên <strong>gõ mật khẩu sai bất kỳ vẫn đăng nhập được vào tài khoản Admin</strong>!</li>
<li><strong>Lỗi 2 (Kiểm tra JWT giả &amp; thiếu phân quyền RBAC):</strong> <code>JWT_SECRET</code> bị viết cứng là <code>'secret123'</code> trong mã nguồn, <code>requireAuth</code> gọi <code>jwt.decode()</code> thay vì <code>jwt.verify()</code> (chấp nhận mọi token giả mạo ký bằng khoá bừa), phần payload JWT còn nhét cả mật khẩu người dùng, và <code>requireRole('ADMIN')</code> đang bỏ trống nên tài khoản <code>STUDENT</code> vẫn tạo và xoá phòng lab bình thường.</li>
<li><strong>Lỗi 3 (Cookie phiên mất an toàn &amp; Passport-local lỗi):</strong> Luồng đăng nhập phiên của admin đang lưu bằng <code>MemoryStore</code> trong RAM, đặt <code>httpOnly: false</code> (mã JavaScript/XSS có thể đọc trộm cookie phiên), và quên cấu hình <code>{ usernameField: 'email' }</code> trong <code>LocalStrategy</code> khiến đăng nhập bằng <code>email</code> bị trả <code>400 Bad Request</code>.</li>
<li><strong>Lỗi 4 (Mở toang CORS bằng dấu sao <code>*</code>):</strong> <code>app.use(cors())</code> trả <code>Access-Control-Allow-Origin: *</code> cho mọi trang web trên internet thay vì chỉ cho phép đúng origin của app React.</li>
<li><strong>Lỗi 5 (Multer không giới hạn &amp; lỗ hổng Path Traversal khi tải file):</strong> <code>POST /api/files/upload</code> không có <code>fileFilter</code> (bộ lọc loại tệp) lẫn giới hạn dung lượng, lưu thẳng tên gốc <code>file.originalname</code> xuống đĩa, và <code>GET /api/files/:name/download</code> nối thẳng <code>req.params.name</code> vào đường dẫn hệ thống tệp — cho phép đường dẫn <code>..%2Fpackage.json</code> tải luôn mã nguồn máy chủ!</li>
<li><strong>Lỗi 6 (Chỉ chạy HTTP trần):</strong> Header <code>Authorization: Bearer &lt;jwt&gt;</code> và cookie phiên đi dạng chữ thường trên mạng; chưa có máy chủ <code>https.createServer</code> cục bộ hay bộ chuyển hướng HTTP&rarr;HTTPS mã <code>301</code>.</li>
</ul>
<p><strong>Thời lượng dự kiến:</strong> 80–95 phút (sát nhịp 85 phút của Practical Exam SDN302). Lab này luyện trọn vẹn mọi bài của Chương 5:
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-9-10-auth">Slot 9–10 — Xác thực &amp; bảo mật</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-1-passwords-sessions">Chuyên sâu 5.1 — Mật khẩu, bcrypt, session &amp; Passport</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-11-https">Slot 11 — HTTPS &amp; giao tiếp an toàn</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-12-upload-download">Slot 12 — Upload &amp; download file</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-13-cors">Slot 13 — CORS</a>, và
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-2-jwt-cors">Chuyên sâu 5.2 — JWT, HTTPS, CORS &amp; upload đo thật</a>.
Phần nối app React hoàn chỉnh và đưa server lên hosting sẽ học tiếp ở <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-6-1-react-deploy">Chương 6</a>.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường cho Chương 5:</strong> Hãy hình dung <strong>bcrypt</strong> như một <em>máy xay một chiều</em> — hạt mật khẩu đã xay ra chuỗi băm 60 ký tự thì không ai ghép bột lại thành hạt cũ được; muốn kiểm tra đăng nhập, server xay lại mật khẩu vừa nhập với cùng muối (salt) rồi so khớp. <strong>Session (phiên)</strong> giống <em>phiếu gửi xe</em> — server giữ chiếc xe (dữ liệu phiên) trong MongoDB, còn trình duyệt chỉ cầm số phiếu nằm trong cookie <code>HttpOnly</code>. <strong>JWT</strong> giống <em>vé xem phim có dấu giáp lai</em> — ai cầm vé cũng đọc được số ghế và vai trò in trên đó (Base64URL KHÔNG phải mã hoá), nhưng không ai sửa được <code>STUDENT</code> thành <code>ADMIN</code> mà không làm rách dấu ký. <strong>CORS</strong> là <em>anh bảo vệ phía trình duyệt</em> chỉ cho trang web có tên trong danh sách đọc câu trả lời — còn Postman và <code>curl</code> đi thẳng không qua trình duyệt nên xác thực mới là cửa khoá thật của API. <strong>HTTPS/TLS</strong> là <em>phong bì niêm phong kín</em> để người ngồi chung Wi-Fi trường không đọc trộm được header <code>Authorization: Bearer</code>. Còn <strong>Path Traversal (duyệt ngược đường dẫn <code>../</code>)</strong> giống kẻ gian viết <code>../../phong-ke-toan/bang-luong</code> vào phiếu mượn tài liệu công khai để đi ngược ra khỏi tủ hồ sơ cho phép.</p></div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Tầng vận chuyển (HTTPS / TLS)</span><span class="lz-v"><code>https.createServer({ key, cert }, app)</code> mã hoá mật khẩu, JWT và cookie trên đường truyền; máy chủ HTTP chuyển hướng <code>301</code> &rarr; <code>https://</code>.</span></div>
<div class="lz-layer"><span class="lz-k">2. Đường biên trình duyệt (CORS)</span><span class="lz-v"><code>cors({ origin: process.env.CORS_ORIGIN })</code> chỉ cho đúng origin app React đọc dữ liệu API trên trình duyệt (không dùng <code>*</code> ở production).</span></div>
<div class="lz-layer"><span class="lz-k">3. Danh tính &amp; quyền hạn (bcrypt + JWT + Passport Session)</span><span class="lz-v"><code>bcrypt</code> băm mật khẩu; <code>requireAuth</code> gọi <code>jwt.verify()</code> (<code>401</code>); <code>requireRole('ADMIN')</code> chặn trái quyền (<code>403</code>); Passport + <code>MongoStore</code> giữ phiên bằng cookie <code>HttpOnly</code>.</span></div>
<div class="lz-layer"><span class="lz-k">4. Đường biên tệp tin (Multer + Tải xuống an toàn)</span><span class="lz-v"><code>diskStorage</code> sinh tên UUID, <code>fileFilter</code> chỉ nhận <code>.pdf</code>/<code>.png</code>/<code>.jpg</code>, giới hạn <code>512 KB</code>, và <code>path.basename()</code> chặn <code>../</code> path traversal.</span></div>
<div class="lz-layer"><span class="lz-k">5. Dữ liệu &amp; bí mật (.env + MongoDB 7)</span><span class="lz-v"><code>JWT_SECRET</code> và <code>SESSION_SECRET</code> chỉ nằm trong <code>.env</code> đã git-ignore; <code>User.password</code> đặt <code>select: false</code> để không bao giờ lộ qua truy vấn hay <code>populate()</code>.</span></div>
</div>

<div class="note-ct"><p><strong>Liên hệ thực tế (cuongthai.com):</strong> Ở môi trường thật, <strong>cuongthai.com</strong> chạy mô hình <code>Cloudflare (DNS + proxy) &rarr; nginx &rarr; Docker Compose</code> trên một VPS, còn ảnh và video tải lên được lưu trên Cloudflare R2 thay vì đĩa cục bộ. Thiết kế đó khớp hai nguyên tắc Chương 5: thứ nhất, chứng chỉ TLS thật do Cloudflare/CA cấp và kết thúc ở lớp reverse proxy (nên container Express phía sau nginx nghe HTTP nội bộ); thứ hai, ngày <strong>10/10/2026</strong>, một lần chạy dev/test ở máy cá nhân trỏ nhầm khoá R2 thật đã ghi 98 tệp rác lên bucket production phải dọn tay — lời nhắc đắt giá vì sao phải tách biệt <code>.env</code>, đưa <code>.env</code> và <code>uploads/</code> vào <code>.gitignore</code>, và tuyệt đối không commit khoá bí mật.</p></div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Sau khi tự tay hoàn thành bài lab này, bạn sẽ làm được:</p>
<ul>
<li>Tái hiện trực tiếp các lỗ hổng xác thực, phân quyền, CORS, upload tệp và path traversal bằng request HTTP thật, rồi chẩn đoán đúng nguyên nhân trong mã nguồn.</li>
<li>Xây dựng đăng ký/đăng nhập an toàn với <code>bcrypt</code> (10 vòng muối — salt rounds), <code>select: false</code>, ép vai trò <code>STUDENT</code> ở phía server và trả thông báo lỗi đồng nhất <code>401 Invalid credentials</code>.</li>
<li>Bảo vệ route REST bằng <code>jsonwebtoken</code> (<code>jwt.sign</code> + <code>jwt.verify</code> với <code>process.env.JWT_SECRET</code>), phân biệt rạch ròi <code>401 Unauthorized</code> (chưa xác thực) và <code>403 Forbidden</code> (không đủ quyền) qua <code>requireAuth</code> và <code>requireRole</code>.</li>
<li>Cấu hình đăng nhập dạng phiên (stateful) với <code>express-session</code> + <code>connect-mongo</code> (<code>MongoStore</code>) + <code>passport-local</code> (<code>usernameField: 'email'</code>) và các cờ cookie an toàn (<code>HttpOnly</code>, <code>SameSite=Lax</code>).</li>
<li>Cấu hình <code>cors</code> theo đúng origin front-end, gia cố <code>multer</code> upload đơn/nhiều tệp (tên UUID, <code>fileFilter</code>, <code>limits</code>, xử lý <code>MulterError</code>), và chặn path traversal bằng <code>path.basename()</code> trên <code>res.download()</code>.</li>
<li>Tạo chứng chỉ TLS tự ký (self-signed certificate) bằng <code>openssl</code> và chạy Express qua <code>https.createServer</code> kèm máy chủ chuyển hướng HTTP <code>301</code>.</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt của cả lab:</strong></p><ul><li>Bạn chạy dự án khởi đầu trước, tận mắt thấy cả 5 lỗ hổng API bị khai thác (<code>0/12 passed</code> khi chạy <code>npm run verify</code>), và ghi nguyên nhân gốc vào <code>NOTES.md</code>.</li><li>Sau khi sửa xong Nhiệm vụ 2–5, chạy <code>npm run seed</code> (cần chạy sau khi sửa <code>seed.js</code> hoặc khi đặt lại CSDL) và <code>npm run verify</code> tới server cổng <code>9999</code> in ra <strong><code>Summary: 12/12 passed</code></strong> — <code>verify.mjs</code> gắn hậu tố <code>Date.now()</code> vào email và mã phòng kiểm thử nên bạn có thể chạy lại <code>npm run verify</code> nhiều lần liên tiếp trong lúc sửa bài mà không bị lỗi trùng <code>409</code>.</li><li>Sau khi hoàn thành Nhiệm vụ 6 (chứng chỉ <code>openssl</code> + <code>https-server.js</code>), chạy <code>npm run verify:https</code> in ra <strong><code>Summary: 2/2 passed</code></strong>.</li><li>Thư mục nộp bài giữ <code>.env</code>, <code>node_modules/</code>, <code>uploads/</code>, và <code>certs/</code> bên ngoài Git/bản nộp (đúng <code>.gitignore</code> và luật phòng thi PE FPTU).</li></ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu môi trường:</strong> Node.js 22 LTS trở lên, công cụ dòng lệnh OpenSSL (<code>openssl version</code>), MongoDB 7 đang chạy cục bộ (Docker <code>mongo:7</code>, MongoDB Community Server, hoặc Atlas free), <code>mongosh</code> và <code>curl</code> / Postman. <strong>Người dùng Windows:</strong> hãy chạy toàn bộ lệnh khởi tạo, <code>curl</code> và <code>openssl</code> trong <strong>Git Bash</strong> (đi kèm Git for Windows) hoặc <strong>WSL</strong>, vì <code>mkdir -p</code>, heredoc (<code>cat &gt; ... &lt;&lt; 'EOF'</code>), dấu nối dòng <code>&#92;</code> và <code>openssl</code> là lệnh bash, không chạy được trên Command Prompt/PowerShell. <em>Đo trên máy soạn (macOS arm64, Node v26.8.1, OpenSSL 4.1.0, MongoDB 7.0.48, Express 5.3.0, Mongoose 9.11.4, bcrypt 6.0.0, jsonwebtoken 9.0.3, express-session 1.19.0, connect-mongo 6.0.0, passport 0.7.0, passport-local 1.0.0, multer 2.5.0, cors 2.8.6) — thời gian chạy và các giá trị ngẫu nhiên (ID, token, hash, tên tệp UUID) trên máy bạn sẽ khác.</em> <strong>Lưu ý về cổng và giá trị che:</strong> máy soạn chạy MongoDB và server ở dải cổng tạm riêng và rút gọn giá trị ngẫu nhiên thành <code>&lt;id&gt;</code>, <code>&lt;uuid&gt;.pdf</code>, <code>&lt;signed-sid&gt;</code> để output ổn định; trên máy bạn, hãy dùng MongoDB cổng <code>27017</code>, HTTP cổng <code>9999</code> (chuẩn PE FPTU), HTTPS cổng <code>9443</code>, và cổng chuyển hướng HTTP <code>9080</code>.</p>

<div class="callout warn"><p><strong>Lưu ý phiên bản các gói Chương 5:</strong> (1) <strong>Express 5</strong> tự chuyển lỗi của route <code>async</code> xuống error handler — còn Express 4 (trong Express Generator ở nhiều lớp) đòi bọc <code>try/catch</code> và gọi <code>next(err)</code>. (2) <strong><code>connect-mongo@6</code></strong> xuất tên <code>{ MongoStore }</code> (không còn <code>.create</code> trực tiếp ở gốc module), nên phải viết <code>const { MongoStore } = require('connect-mongo')</code>. (3) <strong><code>multer@2.5</code></strong> trả thông báo <code>&quot;Unexpected file field&quot;</code> (bản Multer v1 cũ là <code>&quot;Unexpected field&quot;</code>) khi tên trường form không khớp.</p></div>

<p><strong>Bước 1 — Dựng trọn bộ mã khởi đầu ngay trên máy bạn.</strong> Chép và chạy đúng MỘT khối lệnh bash dưới đây trong một thư mục trống. Lệnh sẽ tạo thư mục <code>labflow-lab5/</code> gồm đầy đủ 11 tệp khởi đầu (có sẵn các lỗ hổng cố ý cho Nhiệm vụ 1) và kịch bản kiểm tra <code>verify.mjs</code>:</p>
<pre><code class="language-bash">mkdir -p labflow-lab5/models labflow-lab5/middlewares
cd labflow-lab5

cat &gt; .env.example &lt;&lt; 'EOF'
PORT=9999
HTTPS_HOST=127.0.0.1
HTTPS_PORT=9443
HTTP_REDIRECT_PORT=9080
MONGODB_URI=mongodb://127.0.0.1:27017/labflow_lab5
JWT_SECRET=replace-with-32-char-random-secret
SESSION_SECRET=replace-with-32-char-session-secret
CORS_ORIGIN=http://localhost:5173
EOF

cat &gt; .gitignore &lt;&lt; 'EOF'
node_modules/
.env
uploads/
certs/
*.log
EOF

cat &gt; package.json &lt;&lt; 'EOF'
{
  "name": "labflow-lab5",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "seed": "node --env-file=.env seed.js",
    "start": "node --env-file=.env server.js",
    "start:https": "node --env-file=.env https-server.js",
    "verify": "node verify.mjs",
    "verify:https": "node verify.mjs --https"
  },
  "dependencies": {
    "bcrypt": "^6.0.0",
    "connect-mongo": "^6.0.0",
    "cors": "^2.8.6",
    "express": "^5.3.0",
    "express-session": "^1.19.0",
    "jsonwebtoken": "^9.0.3",
    "mongoose": "^9.11.4",
    "multer": "^2.5.0",
    "passport": "^0.7.0",
    "passport-local": "^1.0.0"
  }
}
EOF

cat &gt; models/User.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // BUG 1: password has no select: false and is stored in plaintext by app.js
    password: { type: String, required: true },
    role: { type: String, enum: ['STUDENT', 'ADMIN'], default: 'STUDENT' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
EOF

cat &gt; models/Room.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    building: { type: String, required: true, enum: ['Alpha', 'Beta', 'Delta'] },
    seats: { type: Number, required: true, min: 1, max: 120 },
    guideFile: { type: String, default: '' },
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
    purpose: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true },
    slot: { type: String, required: true, enum: ['S1', 'S2', 'S3', 'S4'] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
EOF

cat &gt; middlewares/auth.js &lt;&lt; 'EOF'
const jwt = require('jsonwebtoken');

// BUG 2: hardcoded secret and jwt.decode() instead of jwt.verify()
const HARDCODED_SECRET = 'secret123';

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  // BUG 2: jwt.decode() NEVER checks signature or expiration!
  const payload = jwt.decode(token);
  if (!payload) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.user = payload;
  next();
}

// TODO (Task 3): export a real requireRole(...roles) middleware returning 403 Forbidden
function requireRole() {
  return (req, res, next) =&gt; next();
}

module.exports = { HARDCODED_SECRET, requireAuth, requireRole };
EOF

cat &gt; app.js &lt;&lt; 'EOF'
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const multer = require('multer');
const session = require('express-session');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');
const { HARDCODED_SECRET, requireAuth, requireRole } = require('./middlewares/auth');

const app = express();
app.use(express.json());

// BUG 4: wildcard CORS allows every origin (*)
app.use(cors());

// BUG 3: MemoryStore + httpOnly: false + missing usernameField: 'email' in LocalStrategy
app.use(
  session({
    name: 'labflow.sid',
    secret: 'dev-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: false, sameSite: 'lax' },
  })
);
app.use(passport.initialize());
app.use(passport.session());

passport.use(
  new LocalStrategy(async (email, password, done) =&gt; {
    try {
      const user = await User.findOne({ email });
      if (!user || user.password !== password) return done(null, false);
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  })
);
passport.serializeUser((user, done) =&gt; done(null, user._id.toString()));
passport.deserializeUser(async (id, done) =&gt; {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err);
  }
});

// BUG 5: unrestricted Multer storage using raw originalname, no fileFilter, no size limit
const uploadDir = path.join(__dirname, 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) =&gt; cb(null, uploadDir),
    filename: (req, file, cb) =&gt; cb(null, file.originalname),
  }),
});

app.get('/api/health', (req, res) =&gt; {
  res.json({ status: 'ok', service: 'labflow-lab5' });
});

// --- Auth (JWT) ---
app.post('/api/auth/register', async (req, res) =&gt; {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'name, email and password are required' });
  }
  // BUG 1: plaintext password, trusts client role, returns password field!
  const user = await User.create({ name, email, password, role });
  res.status(201).json(user);
});

app.post('/api/auth/login', async (req, res) =&gt; {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  // BUG 1: user enumeration (different error for email vs password)
  if (!user) return res.status(401).json({ error: 'Email not found' });
  // BUG 1: missing await before bcrypt.compare -&gt; Promise is ALWAYS truthy!
  const ok = bcrypt.compare(password || '', user.password);
  if (!ok) return res.status(401).json({ error: 'Wrong password' });

  const token = jwt.sign(
    { id: user._id.toString(), role: user.role, password: user.password },
    HARDCODED_SECRET,
    { expiresIn: '1d' }
  );
  res.json({ token, user });
});

app.get('/api/auth/me', requireAuth, async (req, res) =&gt; {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

// --- Session + Passport-local ---
app.post('/session/login', passport.authenticate('local'), (req, res) =&gt; {
  res.json({ message: 'Session login ok', email: req.user.email, role: req.user.role });
});

app.get('/session/me', (req, res) =&gt; {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Not logged in' });
  res.json({ id: req.user._id, email: req.user.email, role: req.user.role });
});

app.post('/session/logout', (req, res, next) =&gt; {
  req.logout((err) =&gt; {
    if (err) return next(err);
    req.session.destroy(() =&gt; {
      res.clearCookie('labflow.sid');
      res.json({ message: 'Logged out' });
    });
  });
});

// --- Rooms &amp; Bookings ---
app.get('/api/rooms', async (req, res) =&gt; {
  const rooms = await Room.find().sort({ code: 1 }).lean();
  res.json(rooms);
});

app.post('/api/rooms', requireAuth, requireRole('ADMIN'), async (req, res) =&gt; {
  const room = await Room.create(req.body);
  res.status(201).json(room);
});

app.delete('/api/rooms/:id', requireAuth, requireRole('ADMIN'), async (req, res) =&gt; {
  const deleted = await Room.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Room not found' });
  res.status(204).end();
});

app.post('/api/bookings', requireAuth, async (req, res) =&gt; {
  const booking = await Booking.create({
    room: req.body.room,
    user: req.body.user || req.user.id,
    purpose: req.body.purpose,
    date: req.body.date,
    slot: req.body.slot,
  });
  const populated = await Booking.findById(booking._id).populate('room', 'code name').populate('user');
  res.status(201).json(populated);
});

// --- File Upload &amp; Download ---
app.use('/files', express.static(uploadDir));

app.post('/api/files/upload', requireAuth, requireRole('ADMIN'), upload.single('file'), (req, res) =&gt; {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  res.status(201).json({ filename: req.file.filename, size: req.file.size, mimetype: req.file.mimetype });
});

app.post('/api/files/evidence', requireAuth, upload.array('files', 3), (req, res) =&gt; {
  if (!req.files || req.files.length === 0) return res.status(400).json({ error: 'No files uploaded' });
  res.status(201).json({ count: req.files.length, files: req.files.map((f) =&gt; f.filename) });
});

app.get('/api/files/:name/download', (req, res) =&gt; {
  // BUG 5: joins req.params.name directly without path.basename() -&gt; path traversal!
  const filePath = path.join(uploadDir, req.params.name);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found' });
  res.download(filePath);
});

app.use((err, req, res, next) =&gt; {
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

module.exports = app;
EOF

cat &gt; server.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');
const app = require('./app');

const PORT = Number(process.env.PORT || 9999);
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab5';

mongoose
  .connect(MONGODB_URI)
  .then(() =&gt; {
    app.listen(PORT, '127.0.0.1', () =&gt; {
      console.log('LabFlow Lab 5 HTTP server running on http://127.0.0.1:' + PORT);
    });
  })
  .catch((err) =&gt; {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
EOF

cat &gt; seed.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab5';
  await mongoose.connect(uri);
  try {
    await Promise.all([Booking.deleteMany({}), Room.deleteMany({}), User.deleteMany({})]);
    // TODO (Task 2): hash passwords with bcrypt.hash(..., 10) instead of plaintext
    await User.create([
      { name: 'Lab Admin', email: 'admin@labflow.edu', password: 'Admin@123', role: 'ADMIN' },
      { name: 'Minh Cuong', email: 'cuong@labflow.edu', password: 'Student@123', role: 'STUDENT' },
    ]);
    await Room.create([
      { code: 'AL-301', name: 'AI &amp; Embedded Lab', building: 'Alpha', seats: 36 },
      { code: 'BE-204', name: 'Web Security Studio', building: 'Beta', seats: 40 },
    ]);
    console.log('Seeded: 2 users, 2 rooms');
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; verify.mjs &lt;&lt; 'EOF'
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import path from 'node:path';
import jwt from 'jsonwebtoken';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:9999';
const ALLOWED_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
const HTTPS_MODE = process.argv.includes('--https');

let passed = 0;
let failed = 0;

async function check(label, fn) {
  try {
    const detail = await fn();
    passed++;
    console.log('PASS ' + label + (detail ? ' -&gt; ' + detail : ''));
  } catch (err) {
    failed++;
    console.log('FAIL ' + label + ' -&gt; ' + err.message);
  }
}

function httpsGet(url, ca) {
  return new Promise((resolve, reject) =&gt; {
    const req = https.get(url, { ca }, (res) =&gt; {
      let body = '';
      res.on('data', (c) =&gt; (body += c));
      res.on('end', () =&gt; resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
  });
}

function httpGetNoRedirect(url) {
  return new Promise((resolve, reject) =&gt; {
    const req = http.get(url, (res) =&gt; {
      let body = '';
      res.on('data', (c) =&gt; (body += c));
      res.on('end', () =&gt; resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
  });
}

async function runHttpChecks() {
  const runTag = String(Date.now()).slice(-6);
  const testEmail = 'tanbinh-' + runTag + '@labflow.edu';
  const testRoomCode = 'DE-' + runTag;
  let studentToken = '';
  let adminToken = '';
  let uploadedFile = '';
  let firstRoomId = '';

  await check('[1] Register hashes password, ignores client role, hides password', async () =&gt; {
    const r = await fetch(BASE + '/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Tan Binh',
        email: testEmail,
        password: 'NewUser@123',
        role: 'ADMIN',
      }),
    });
    const d = await r.json();
    assert.equal(r.status, 201, 'expected 201, got ' + r.status);
    assert.equal(d.role, 'STUDENT', 'client role ADMIN must be ignored');
    assert.equal('password' in d, false, 'password field must never be returned');
    return 'status=201 role=' + d.role + ' passwordReturned=' + ('password' in d);
  });

  await check('[2] Uniform 401 on wrong email &amp; wrong password (no missing-await bypass)', async () =&gt; {
    const r1 = await fetch(BASE + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nobody@labflow.edu', password: 'Wrong@123' }),
    });
    const d1 = await r1.json();
    const r2 = await fetch(BASE + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'cuong@labflow.edu', password: 'Wrong@123' }),
    });
    const d2 = await r2.json();
    assert.equal(r1.status, 401);
    assert.equal(r2.status, 401, 'wrong password must return 401 (check await bcrypt.compare)');
    assert.equal(d1.error, 'Invalid credentials');
    assert.equal(d2.error, 'Invalid credentials');
    return 'unknownEmail=401 wrongPass=401 error="' + d1.error + '"';
  });

  await check('[3] Valid login issues safe JWT &amp; /api/auth/me works', async () =&gt; {
    const rStu = await fetch(BASE + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'cuong@labflow.edu', password: 'Student@123' }),
    });
    const dStu = await rStu.json();
    assert.equal(rStu.status, 200);
    assert.ok(dStu.user, 'login response must include user');
    assert.equal('password' in dStu.user, false, 'login response user must not include password');
    assert.ok(dStu.token &amp;&amp; dStu.token.split('.').length === 3);
    const payload = jwt.decode(dStu.token);
    assert.equal('password' in payload, false, 'JWT payload must not contain password');
    assert.equal(payload.role, 'STUDENT');
    studentToken = dStu.token;

    const rAdm = await fetch(BASE + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@labflow.edu', password: 'Admin@123' }),
    });
    const dAdm = await rAdm.json();
    assert.equal(rAdm.status, 200);
    assert.ok(dAdm.user, 'admin login response must include user');
    assert.equal('password' in dAdm.user, false, 'admin login response user must not include password');
    adminToken = dAdm.token;

    const rMe = await fetch(BASE + '/api/auth/me', {
      headers: { Authorization: 'Bearer ' + studentToken },
    });
    const dMe = await rMe.json();
    assert.equal(rMe.status, 200);
    assert.equal(dMe.email, 'cuong@labflow.edu');
    assert.equal('password' in dMe, false);
    return 'jwtParts=3 me=' + dMe.email + ' role=' + dMe.role;
  });

  await check('[4] requireAuth rejects missing and forged JWT with 401', async () =&gt; {
    const rMissing = await fetch(BASE + '/api/auth/me');
    const forged = jwt.sign({ id: '000000000000000000000001', role: 'ADMIN' }, 'wrong-secret');
    const rForged = await fetch(BASE + '/api/auth/me', {
      headers: { Authorization: 'Bearer ' + forged },
    });
    assert.equal(rMissing.status, 401);
    assert.equal(rForged.status, 401, 'forged JWT must be rejected by jwt.verify()');
    return 'missing=401 forged=401';
  });

  await check('[5] RBAC: STUDENT gets 403 on POST /api/rooms, ADMIN gets 201', async () =&gt; {
    const rStu = await fetch(BASE + '/api/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + studentToken },
      body: JSON.stringify({ code: 'DE-901', name: 'Unauthorized Lab', building: 'Delta', seats: 20 }),
    });
    assert.equal(rStu.status, 403, 'expected 403 for STUDENT, got ' + rStu.status);

    const rAdm = await fetch(BASE + '/api/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken },
      body: JSON.stringify({ code: testRoomCode, name: 'Cyber Defense Lab', building: 'Delta', seats: 30 }),
    });
    const created = await rAdm.json();
    assert.equal(rAdm.status, 201, 'expected 201 for ADMIN, got ' + rAdm.status);
    firstRoomId = created._id;
    return 'student=403 admin=201 code=' + created.code;
  });

  await check('[6] POST /api/bookings derives user from JWT and hides password in populate', async () =&gt; {
    const r = await fetch(BASE + '/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + studentToken },
      body: JSON.stringify({
        room: firstRoomId,
        user: '000000000000000000000099',
        purpose: 'Security audit lab',
        date: '2026-12-20',
        slot: 'S2',
      }),
    });
    const b = await r.json();
    assert.equal(r.status, 201);
    assert.equal(b.user.email, 'cuong@labflow.edu', 'must use req.user.id, not req.body.user');
    assert.equal('password' in b.user, false, 'populated user must hide password');
    return 'status=201 room=' + b.room.code + ' user=' + b.user.email;
  });

  await check('[7] Passport-local session sets HttpOnly/SameSite cookie &amp; invalidates on logout', async () =&gt; {
    const rLogin = await fetch(BASE + '/session/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@labflow.edu', password: 'Admin@123' }),
    });
    assert.equal(rLogin.status, 200, 'session login expected 200, got ' + rLogin.status);
    const setCookie = rLogin.headers.get('set-cookie') || '';
    assert.match(setCookie, /HttpOnly/i, 'cookie must have HttpOnly');
    assert.match(setCookie, /SameSite=Lax/i, 'cookie must have SameSite=Lax');
    const sidPair = setCookie.split(';')[0];

    const rMe = await fetch(BASE + '/session/me', { headers: { Cookie: sidPair } });
    const dMe = await rMe.json();
    assert.equal(rMe.status, 200);
    assert.equal(dMe.email, 'admin@labflow.edu');

    const rOut = await fetch(BASE + '/session/logout', { method: 'POST', headers: { Cookie: sidPair } });
    assert.equal(rOut.status, 200);

    const rAfter = await fetch(BASE + '/session/me', { headers: { Cookie: sidPair } });
    assert.equal(rAfter.status, 401, 'logged-out session must return 401');
    return 'HttpOnly=true SameSite=Lax me=200 afterLogout=401';
  });

  await check('[8] CORS allows configured React origin &amp; OPTIONS preflight', async () =&gt; {
    const rPre = await fetch(BASE + '/api/rooms', {
      method: 'OPTIONS',
      headers: {
        Origin: ALLOWED_ORIGIN,
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'Authorization, Content-Type',
      },
    });
    assert.equal(rPre.status, 204);
    assert.equal(rPre.headers.get('access-control-allow-origin'), ALLOWED_ORIGIN);
    assert.match(rPre.headers.get('vary') || '', /Origin/i);
    return 'preflight=204 acao=' + rPre.headers.get('access-control-allow-origin');
  });

  await check('[9] CORS never returns * or reflects evil origin', async () =&gt; {
    const rEvil = await fetch(BASE + '/api/rooms', {
      headers: { Origin: 'http://evil.example' },
    });
    assert.equal(rEvil.status, 200);
    const acao = rEvil.headers.get('access-control-allow-origin');
    assert.notEqual(acao, '*', 'CORS must not use wildcard *');
    assert.notEqual(acao, 'http://evil.example', 'CORS must not reflect evil origin');
    assert.ok(acao === null || acao === ALLOWED_ORIGIN, 'expected null or ' + ALLOWED_ORIGIN + ', got ' + acao);
    return 'status=200 acao=' + String(acao) + ' (browser blocks http://evil.example)';
  });

  await check('[10] Multer single upload enforces safe name, fileFilter (.pdf/.png/.jpg), size &lt;= 512KB &amp; field name', async () =&gt; {
    const goodForm = new FormData();
    goodForm.append('file', new Blob(['%PDF-1.4 lab safety guide'], { type: 'application/pdf' }), 'safety-guide.pdf');
    const rGood = await fetch(BASE + '/api/files/upload', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + adminToken },
      body: goodForm,
    });
    const dGood = await rGood.json();
    assert.equal(rGood.status, 201, 'valid PDF upload expected 201, got ' + rGood.status);
    assert.notEqual(dGood.filename, 'safety-guide.pdf', 'filename must be unique generated name');
    assert.ok(dGood.filename.endsWith('.pdf'));
    uploadedFile = dGood.filename;

    const badTypeForm = new FormData();
    badTypeForm.append('file', new Blob(['#!/bin/sh&#92;nwhoami'], { type: 'application/x-sh' }), 'shell.sh');
    const rBadType = await fetch(BASE + '/api/files/upload', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + adminToken },
      body: badTypeForm,
    });
    assert.equal(rBadType.status, 400, '.sh upload must be rejected with 400');

    const bigForm = new FormData();
    bigForm.append('file', new Blob([Buffer.alloc(600 * 1024, 65)], { type: 'application/pdf' }), 'huge.pdf');
    const rBig = await fetch(BASE + '/api/files/upload', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + adminToken },
      body: bigForm,
    });
    assert.equal(rBig.status, 413, 'oversized file must return 413');

    const wrongFieldForm = new FormData();
    wrongFieldForm.append('avatar', new Blob(['%PDF-1.4'], { type: 'application/pdf' }), 'a.pdf');
    const rWrongField = await fetch(BASE + '/api/files/upload', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + adminToken },
      body: wrongFieldForm,
    });
    assert.equal(rWrongField.status, 400, 'unexpected field must return 400');

    return 'pdf=201 sh=400 big=413 wrongField=400';
  });

  await check('[11] Multer multi upload accepts 2 PNG files via upload.array("files", 3)', async () =&gt; {
    const multiForm = new FormData();
    multiForm.append('files', new Blob([Buffer.from([137, 80, 78, 71])], { type: 'image/png' }), 'bench1.png');
    multiForm.append('files', new Blob([Buffer.from([137, 80, 78, 71])], { type: 'image/png' }), 'bench2.png');
    const r = await fetch(BASE + '/api/files/evidence', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + studentToken },
      body: multiForm,
    });
    const d = await r.json();
    assert.equal(r.status, 201);
    assert.equal(d.count, 2);
    return 'status=201 count=' + d.count;
  });

  await check('[12] Download requires auth, sends Content-Disposition: attachment &amp; blocks path traversal', async () =&gt; {
    const rUnauth = await fetch(BASE + '/api/files/' + encodeURIComponent(uploadedFile) + '/download');
    assert.equal(rUnauth.status, 401, 'unauthenticated download must return 401');

    const rDl = await fetch(BASE + '/api/files/' + encodeURIComponent(uploadedFile) + '/download', {
      headers: { Authorization: 'Bearer ' + studentToken },
    });
    assert.equal(rDl.status, 200);
    assert.match(rDl.headers.get('content-disposition') || '', /attachment/i);

    const rStatic = await fetch(BASE + '/files/' + encodeURIComponent(uploadedFile));
    assert.equal(rStatic.status, 200);
    assert.equal(rStatic.headers.get('content-disposition'), null);

    const rTrav = await fetch(BASE + '/api/files/..%2Fpackage.json/download', {
      headers: { Authorization: 'Bearer ' + studentToken },
    });
    assert.equal(rTrav.status, 404, 'path traversal must return 404, got ' + rTrav.status);
    return 'unauth=401 download=200(attachment) static=200(inline) traversal=404';
  });
}

async function runHttpsChecks() {
  const httpsUrl = process.env.HTTPS_URL || 'https://127.0.0.1:9443';
  const httpRedirectUrl = process.env.HTTP_REDIRECT_URL || 'http://127.0.0.1:9080';
  const certPath = process.env.TLS_CERT_PATH || path.join(process.cwd(), 'certs', 'cert.pem');

  await check('[13] HTTPS server responds 200 over verified TLS cert', async () =&gt; {
    const ca = fs.readFileSync(certPath);
    const r = await httpsGet(httpsUrl + '/api/health', ca);
    assert.equal(r.status, 200);
    const d = JSON.parse(r.body);
    assert.equal(d.status, 'ok');
    return 'https=200 service=' + d.service;
  });

  await check('[14] HTTP server returns 301 redirect to https://', async () =&gt; {
    const r = await httpGetNoRedirect(httpRedirectUrl + '/api/health');
    assert.equal(r.status, 301);
    assert.ok((r.headers.location || '').startsWith('https://'), 'Location must start with https://');
    return 'http=301 location=https://...(/api/health)';
  });
}

async function main() {
  if (HTTPS_MODE) {
    await runHttpsChecks();
  } else {
    await runHttpChecks();
  }
  const total = passed + failed;
  console.log('&#92;nSummary: ' + passed + '/' + total + ' passed');
  process.exit(failed ? 1 : 0);
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF</code></pre>

<p><strong>Bước 2 — Cài gói npm, sinh khoá bí mật ngẫu nhiên ghi thẳng vào <code>.env</code> và bật MongoDB 7</strong> (lệnh Node một dòng dưới đây tự thay hai dòng mẫu <code>JWT_SECRET=</code> và <code>SESSION_SECRET=</code> trong <code>.env</code>; tuyệt đối không commit <code>.env</code>!):</p>
<pre><code class="language-bash">npm install
cp .env.example .env
# Sinh hai khoá bí mật ngẫu nhiên mạnh và ghi đè trực tiếp vào hai dòng mẫu trong .env
node -e "const fs=require('node:fs'),c=require('node:crypto');let s=fs.readFileSync('.env','utf8').replace(/^JWT_SECRET=.*$/m,'JWT_SECRET='+c.randomBytes(24).toString('hex')).replace(/^SESSION_SECRET=.*$/m,'SESSION_SECRET='+c.randomBytes(24).toString('hex'));fs.writeFileSync('.env',s);console.log('Updated .env with random JWT_SECRET and SESSION_SECRET');"

# Nếu dùng Docker để bật MongoDB 7 cục bộ:
docker run -d --name sdn-mongo -p 127.0.0.1:27017:27017 mongo:7</code></pre>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Kiểm toán lỗ hổng</span><span class="lz-d">Seed bản khởi đầu lỗi, tự khai thác 5 lỗ hổng API thật, thấy 0/12 ở <code>verify.mjs</code>, ghi nguyên nhân vào <code>NOTES.md</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">bcrypt &amp; đăng nhập an toàn</span><span class="lz-d">Băm mật khẩu (10 vòng), ép <code>role: 'STUDENT'</code>, thêm <code>select: false</code>, sửa <code>await bcrypt.compare</code> và lỗi <code>401</code> đồng nhất.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">JWT &amp; phân quyền RBAC</span><span class="lz-d">Đọc <code>JWT_SECRET</code> từ env, chuyển sang <code>jwt.verify()</code>, thêm <code>requireRole('ADMIN')</code> (<code>403</code>), lấy chủ booking từ JWT.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Session &amp; Passport</span><span class="lz-d">Gắn <code>MongoStore</code>, bật <code>httpOnly: true</code>, thêm <code>usernameField: 'email'</code>, kiểm tra đủ vòng đời login/logout cookie.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">CORS &amp; Multer</span><span class="lz-d">Chốt origin app React, sinh tên UUID + <code>fileFilter</code> + giới hạn 512 KB, chặn <code>../</code> bằng <code>path.basename()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">HTTPS cục bộ &amp; nghiệm thu</span><span class="lz-d">Tạo chứng chỉ tự ký bằng <code>openssl</code>, viết <code>https-server.js</code> + chuyển hướng HTTP <code>301</code>, đạt 12/12 + 2/2.</span></div>
</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Kiểm toán và tái hiện 5 lỗ hổng API (Săn lỗi bảo mật)</h4>
<p><strong>Vì sao làm bước này:</strong> Lỗi bảo mật gần như vô hình nếu bạn chỉ test ca đúng (happy path). Trước khi sửa bất kỳ dòng mã nào, bạn đóng vai kẻ tấn công (và kỹ sư QA bảo mật) để thấy tận mắt mật khẩu thô, quên <code>await</code>, <code>jwt.decode()</code>, CORS dấu sao và path traversal phá hỏng hệ thống ra sao — gắn trực tiếp với bài <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-1-passwords-sessions">5.1</a> và <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-2-jwt-cors">5.2</a>.</p>
<p><strong>Việc phải làm:</strong> Nạp dữ liệu mẫu khởi đầu (<code>npm run seed</code>), bật server ở Terminal 1 (<code>npm start</code>), rồi chạy các lệnh khai thác kèm <code>npm run verify</code> ở Terminal 2. Tạo tệp <code>NOTES.md</code> ghi rõ triệu chứng, tệp/dòng gây lỗi và hướng sửa cho từng lỗ hổng.</p>
<pre><code class="language-bash"># Terminal 1
npm run seed
npm start

# Terminal 2 — tái hiện đủ 5 lỗ hổng API trên server khởi đầu
# Lỗi 1a: tự đăng ký làm ADMIN và xem mật khẩu chữ thô bị trả ra
curl -s -X POST http://127.0.0.1:9999/api/auth/register &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"name":"Hacker SV","email":"hacker@labflow.edu","password":"PlainPassword123","role":"ADMIN"}'

# Lỗi 1b: dò email tồn tại (ghost email) + đăng nhập bằng mật khẩu SAI HOÀN TOÀN (quên await!)
curl -s -X POST http://127.0.0.1:9999/api/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"ghost@labflow.edu","password":"anything"}'
curl -s -X POST http://127.0.0.1:9999/api/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"admin@labflow.edu","password":"TOTALLY_WRONG_PASSWORD"}'

# Lỗi 2: tự ký JWT giả bằng khoá bừa với role=STUDENT rồi tạo phòng (qua mặt jwt.decode + requireRole rỗng!)
FORGED=$(node -e "console.log(require('jsonwebtoken').sign({id:'000000000000000000000001',role:'STUDENT'},'wrong-secret'))")
curl -s -X POST http://127.0.0.1:9999/api/rooms &#92;
  -H "Content-Type: application/json" &#92;
  -H "Authorization: Bearer $FORGED" &#92;
  -d '{"code":"XX-999","name":"Forged Token Room","building":"Delta","seats":10}'

# Lỗi 3: Passport-local từ chối email (400), nhận username (200) kèm cookie thiếu HttpOnly
curl -i -s -X POST http://127.0.0.1:9999/session/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"admin@labflow.edu","password":"Admin@123"}'
curl -i -s -X POST http://127.0.0.1:9999/session/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"username":"admin@labflow.edu","password":"Admin@123"}' | head -n 10

# Lỗi 4: kiểm tra CORS dấu sao với origin lạ
curl -i -s -H "Origin: http://evil.example" http://127.0.0.1:9999/api/rooms | head -n 8

# Lỗi 5a: tải lên tệp shell script tuỳ ý (không có fileFilter, giữ nguyên tên gốc!)
printf '#!/bin/sh&#92;necho pwned&#92;n' &gt; exploit.sh
curl -s -X POST http://127.0.0.1:9999/api/files/upload &#92;
  -H "Authorization: Bearer $FORGED" &#92;
  -F "file=@exploit.sh;type=application/x-sh"
rm -f exploit.sh

# Lỗi 5b: path traversal đọc luôn tệp package.json nằm ngoài thư mục uploads/!
curl -s http://127.0.0.1:9999/api/files/..%2Fpackage.json/download

# Chạy bộ kiểm tra tự động trên mã khởi đầu (phải trượt 0/12)
npm run verify</code></pre>
<p><strong>Output mong đợi (chạy thật trên dự án khởi đầu):</strong></p>
<div class="out">=== [Starter] Seeded: 2 users, 2 rooms ===

--- BUG 1a: Register trusts role=ADMIN &amp; leaks plaintext password ---
POST /api/auth/register -&gt; 201 {"email":"hacker@labflow.edu","role":"ADMIN","password":"PlainPassword123"}

--- BUG 1b: User enumeration + missing await bcrypt.compare bypass ---
POST /api/auth/login (ghost email)   -&gt; 401 {"error":"Email not found"}
POST /api/auth/login (WRONG pass!)   -&gt; 200 {"token":"eyJ...(issued for wrong password!)","user":{"email":"admin@labflow.edu","role":"ADMIN","password":"Admin@123"}}

--- BUG 2: Forged JWT (wrong secret) + STUDENT creates room ---
POST /api/rooms (forged JWT, role=STUDENT) -&gt; 201 {"code":"XX-999","name":"Forged Token Room"}

--- BUG 3: Passport-local missing usernameField &amp; insecure cookie ---
POST /session/login (with email)    -&gt; 400 Bad Request
POST /session/login (with username) -&gt; 200 Set-Cookie: labflow.sid=&lt;masked&gt;; Path=/; SameSite=Lax

--- BUG 4: Wildcard CORS allows arbitrary origin ---
GET /api/rooms (Origin: http://evil.example) -&gt; 200 ACAO=*

--- BUG 5: Unrestricted .sh upload &amp; Path Traversal download ---
POST /api/files/upload (exploit.sh)           -&gt; 201 {"filename":"exploit.sh","size":21,"mimetype":"application/x-sh"}
GET  /api/files/..%2Fpackage.json/download    -&gt; 200 preview={   "name": "labflow-lab5",   "version": "1.0.0",

--- Running verify.mjs on starter (expected failures) ---
FAIL [1] Register hashes password, ignores client role, hides password -&gt; client role ADMIN must be ignored
…
Summary: 0/12 passed</div>
<p><strong>Đạt khi:</strong> Bạn tận mắt thấy đăng nhập mật khẩu sai trả <code>200</code>, đường dẫn <code>..%2Fpackage.json</code> in ra nội dung <code>package.json</code>, header <code>ACAO=*</code> hiện với <code>http://evil.example</code>, lệnh <code>npm run verify</code> in <code>Summary: 0/12 passed</code>, và bạn đã ghi lại đủ 5 lỗi vào <code>NOTES.md</code>.</p>

<h4>Nhiệm vụ 2 — Vá băm mật khẩu (bcrypt), đăng ký an toàn &amp; lỗi đăng nhập đồng nhất</h4>
<p><strong>Vì sao làm bước này:</strong> Lưu mật khẩu thô hay quên <code>await</code> trước <code>bcrypt.compare()</code> là lỗi trượt ngay phần bảo mật CLO6 của môn SDN302 (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-9-10-auth">Slot 9–10</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-1-passwords-sessions">5.1</a>) lẫn kiểm toán ở công ty. Ngoài ra, trả thông báo khác nhau cho &ldquo;không có email&rdquo; và &ldquo;sai mật khẩu&rdquo; giúp kẻ xấu dò danh sách email đã đăng ký (user enumeration).</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Trong <code>models/User.js</code>, thêm <code>select: false</code> vào trường <code>password</code> để mọi truy vấn thông thường (<code>User.findById</code>, <code>populate('user')</code>) mặc định không bao giờ trả trường mật khẩu.</li>
<li>Trong <code>seed.js</code>, băm cả hai tài khoản mẫu bằng <code>await bcrypt.hash(..., 10)</code> trước khi gọi <code>User.create(...)</code>.</li>
<li>Trong <code>app.js</code>, sửa <code>POST /api/auth/register</code>: bắt buộc mật khẩu tối thiểu 6 ký tự (<code>400</code>), kiểm tra trùng email (<code>409</code>), băm bằng <code>await bcrypt.hash(String(password), 10)</code>, gán cứng <code>role: 'STUDENT'</code> (bỏ qua hoàn toàn <code>req.body.role</code>), và chỉ trả về object người dùng an toàn (<code>{ id, name, email, role }</code> — không có <code>password</code>).</li>
<li>Trong <code>POST /api/auth/login</code>, truy vấn kèm <code>.select('+password')</code>, so khớp bằng <code>await bcrypt.compare(String(password), user.password)</code>, trả <strong>cùng một thông báo</strong> <code>401 { error: 'Invalid credentials' }</code> cho cả hai trường hợp sai email hoặc sai mật khẩu, và <strong>làm sạch dữ liệu trả về</strong> chỉ gồm <code>{ id, name, email, role }</code> (ví dụ qua hàm phụ <code>toSafeUser(user)</code>) — vì <code>.select('+password')</code> đã nạp chuỗi băm bcrypt vào đối tượng <code>user</code> nên trả thẳng <code>res.json({ token, user })</code> sẽ vẫn làm lộ hash trong body (mục <code>[3]</code> của <code>verify.mjs</code> kiểm tra điều này).</li>
</ol>
<pre><code class="language-javascript">// Mẫu cốt lõi cho models/User.js và handler đăng nhập đã lọc trường password
password: { type: String, required: true, select: false }

function toSafeUser(user) {
  return { id: user._id.toString(), name: user.name, email: user.email, role: user.role };
}

// Bên trong POST /api/auth/login:
const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
const ok = user ? await bcrypt.compare(String(password), user.password) : false;
if (!user || !ok) {
  return res.status(401).json({ error: 'Invalid credentials' });
}
res.json({ token, user: toSafeUser(user) });</code></pre>
<pre><code class="language-bash"># Nạp lại dữ liệu mẫu có băm bcrypt và kiểm tra chuỗi băm 60 ký tự $2b$10$... trong MongoDB
npm run seed
mongosh labflow_lab5 --eval "db.users.findOne({email:'admin@labflow.edu'}).password"</code></pre>
<p><strong>Đạt khi:</strong> Chạy lại <code>npm run seed</code> lưu chuỗi băm 60 ký tự dạng <code>&#36;2b&#36;10&#36;...</code> trong MongoDB (kiểm bằng <code>mongosh</code>), đăng ký gửi kèm <code>&quot;role&quot;:&quot;ADMIN&quot;</code> vẫn trả <code>201</code> với <code>role: &quot;STUDENT&quot;</code> và không có khóa <code>password</code>, còn đăng nhập sai email hay sai mật khẩu đều trả đúng <code>401 {&quot;error&quot;:&quot;Invalid credentials&quot;}</code>.</p>

<h4>Nhiệm vụ 3 — Khoá chặt xác minh JWT (<code>requireAuth</code>) &amp; phân quyền vai trò (<code>requireRole</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Xác thực (<code>401</code> — <em>bạn là ai?</em>) và phân quyền (<code>403</code> — <em>bạn có được làm việc này không?</em>) là hai cổng bảo vệ độc lập (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-9-10-auth">Slot 9–10</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-2-jwt-cors">5.2</a>). Hàm <code>jwt.decode()</code> chỉ giải mã Base64URL đoạn giữa mà không kiểm tra chữ ký HMAC — kẻ tấn công tự tạo token mang <code>{&quot;role&quot;:&quot;ADMIN&quot;}</code> trong hai giây là lọt qua ngay.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Trong <code>middlewares/auth.js</code>, xoá <code>HARDCODED_SECRET</code>. Viết hàm <code>getJwtSecret()</code> đọc <code>process.env.JWT_SECRET</code> và ném lỗi ngay nếu thiếu hoặc ngắn hơn 16 ký tự; gọi hàm này lúc khởi động trong <code>server.js</code> để server dừng sớm (fail-fast) nếu quên cấu hình <code>.env</code>.</li>
<li>Xuất hàm <code>signAccessToken(user)</code> gọi <code>jwt.sign({ id: user._id.toString(), role: user.role }, getJwtSecret(), { expiresIn: '1d' })</code> — tuyệt đối không bỏ <code>password</code> vào payload!</li>
<li>Trong <code>app.js</code>, bỏ <code>const jwt = require('jsonwebtoken')</code> và <code>HARDCODED_SECRET</code> khỏi dòng import <code>require('./middlewares/auth')</code>, thay bằng import <code>signAccessToken</code>, rồi sửa chỗ <code>jwt.sign(..., HARDCODED_SECRET, ...)</code> trong <code>POST /api/auth/login</code> thành <code>const token = signAccessToken(user);</code> (nếu quên bước này, <code>HARDCODED_SECRET</code> thành <code>undefined</code> và đăng nhập sẽ văng lỗi <code>500</code>).</li>
<li>Sửa <code>requireAuth</code>: kiểm tra <code>header.startsWith('Bearer ')</code>, tách token sạch, gọi <code>jwt.verify(token, getJwtSecret())</code> trong <code>try/catch</code>, gắn <code>req.user</code>, và trả <code>401 { error: 'Unauthorized' }</code> khi token thiếu, sai chữ ký hoặc hết hạn.</li>
<li>Viết <code>requireRole(...roles)</code>: nếu chưa có <code>req.user</code> trả <code>401</code>; nếu <code>!roles.includes(req.user.role)</code> trả <code>403 { error: 'Forbidden' }</code>; hợp lệ thì gọi <code>next()</code>.</li>
<li>Trong <code>POST /api/bookings</code>, luôn gán <code>user: req.user.id</code> (không bao giờ tin <code>req.body.user</code> do client gửi!) và populate an toàn bằng <code>.populate('user', 'name email role')</code>.</li>
</ol>
<p><strong>Output mong đợi sau Nhiệm vụ 2 &amp; 3 (chạy thật):</strong></p>
<div class="out">Seeded: 2 users (bcrypt-hashed), 2 rooms
POST /api/auth/register (client sent role="ADMIN") -&gt; 201 {"id":"&lt;id&gt;","name":"Le Minh Anh","email":"anh@labflow.edu","role":"STUDENT","hasPasswordField":false}
mongosh check: anh@labflow.edu -&gt; $2b$10$&lt;hash-53-chars&gt; (len=60)
POST /api/auth/login (unknown email) -&gt; 401 {"error":"Invalid credentials"}
POST /api/auth/login (wrong pass)    -&gt; 401 {"error":"Invalid credentials"}
POST /api/auth/login (student ok)    -&gt; 200 {"token":"eyJ...(3-part-jwt)","payloadKeys":["id","role","iat","exp"],"role":"STUDENT","user":{"id":"&lt;id&gt;","name":"Minh Cuong","email":"cuong@labflow.edu","role":"STUDENT"}}
GET  /api/auth/me (forged JWT)       -&gt; 401 {"error":"Unauthorized"}
POST /api/rooms (STUDENT token)      -&gt; 403 {"error":"Forbidden"}
POST /api/rooms (ADMIN token)        -&gt; 201 {"_id":"&lt;id&gt;","code":"DE-305","name":"TLS &amp; Crypto Lab","seats":32}
POST /api/bookings (JWT owner)       -&gt; 201 {"room":"DE-305","userEmail":"cuong@labflow.edu","userHasPassword":false,"slot":"S3"}</div>
<p><strong>Đạt khi:</strong> Các mục <code>[1]</code> tới <code>[6]</code> trong <code>npm run verify</code> đều <code>PASS</code>, token giả bị chặn <code>401</code>, tài khoản <code>STUDENT</code> gọi <code>POST /api/rooms</code> nhận <code>403</code>, còn <code>ADMIN</code> nhận <code>201</code>.</p>

<h4>Nhiệm vụ 4 — Cấu hình Passport-local &amp; Session Cookie lưu trên MongoDB</h4>
<p><strong>Vì sao làm bước này:</strong> Trong khi app React/di động ưa dùng JWT không trạng thái (stateless), các trang quản trị render từ server lại thường dùng session có trạng thái (stateful) + Passport (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-9-10-auth">Slot 9–10</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-1-passwords-sessions">5.1</a>). Làm chủ cả hai giúp bạn trả lời sắc bén khi thi và phỏng vấn: <code>MemoryStore</code> sẽ mất sạch phiên khi server khởi động lại và rò rỉ RAM, còn cookie thiếu <code>HttpOnly</code> sẽ bị một dòng XSS (<code>document.cookie</code>) đánh cắp ngay.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Nạp <code>const { MongoStore } = require('connect-mongo');</code> và cấu hình <code>session({ ..., secret: process.env.SESSION_SECRET, store: MongoStore.create({ mongoUrl }), cookie: { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 24 * 60 * 60 * 1000 } })</code> (kiểm tra bắt buộc có <code>SESSION_SECRET</code> dài tối thiểu 16 ký tự).</li>
<li>Sửa <code>LocalStrategy</code> bằng cách truyền <code>{ usernameField: 'email' }</code>, tìm user kèm <code>.select('+password')</code>, và so sánh bằng <code>await bcrypt.compare(String(password), user.password)</code>.</li>
<li>Sửa <code>POST /session/login</code> dùng callback tuỳ biến của <code>passport.authenticate('local', (err, user) =&gt; ...)</code> để khi sai thông tin sẽ trả JSON sạch <code>401 { error: 'Invalid credentials' }</code>, còn đúng thì gọi <code>req.logIn(user, ...)</code> và trả <code>res.json({ message: 'Session login ok', user: toSafeUser(user) })</code>.</li>
<li>Thử bằng <code>curl -c cookies.txt</code> / <code>curl -b cookies.txt</code> và <code>mongosh</code> để xác nhận <code>Set-Cookie</code> có đủ <code>HttpOnly; SameSite=Lax</code>, MongoDB xuất hiện bản ghi trong collection <code>sessions</code>, <code>GET /session/me</code> trả <code>200</code> khi mang cookie và lập tức trả <code>401</code> sau khi gọi <code>POST /session/logout</code>.</li>
</ol>
<pre><code class="language-bash"># Kiểm thử vòng đời session có trạng thái bằng tệp cookie của curl
curl -i -s -c cookies.txt -X POST http://127.0.0.1:9999/session/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"admin@labflow.edu","password":"Admin@123"}'

# Xác nhận bản ghi phiên được lưu trong MongoDB (không phải RAM của Node)
mongosh labflow_lab5 --eval "db.sessions.countDocuments()"

curl -s -b cookies.txt http://127.0.0.1:9999/session/me
curl -s -b cookies.txt -X POST http://127.0.0.1:9999/session/logout
curl -s -b cookies.txt http://127.0.0.1:9999/session/me
rm -f cookies.txt</code></pre>
<p><strong>Output mong đợi (chạy thật):</strong></p>
<div class="out">POST /session/login (wrong pass) -&gt; 401 {"error":"Invalid credentials"}
POST /session/login (admin ok)   -&gt; 200 {"message":"Session login ok","user":{"id":"&lt;id&gt;","name":"Lab Admin","email":"admin@labflow.edu","role":"ADMIN"}}
Set-Cookie: labflow.sid=&lt;signed-sid&gt;; Path=/; Expires=&lt;gmt-date&gt;; HttpOnly; SameSite=Lax
mongosh check: sessions collection count = 1
GET  /session/me (with cookie)   -&gt; 200 {"id":"&lt;id&gt;","name":"Lab Admin","email":"admin@labflow.edu","role":"ADMIN"}
POST /session/logout             -&gt; 200 {"message":"Logged out"}
GET  /session/me (after logout)  -&gt; 401 {"error":"Not logged in"}</div>
<p><strong>Đạt khi:</strong> Mục <code>[7]</code> trong <code>npm run verify</code> đạt <code>PASS</code> và kiểm tra trong <code>mongosh</code> thấy phiên được lưu trong collection <code>sessions</code> thay vì RAM của Node.</p>

<h4>Nhiệm vụ 5 — Giới hạn CORS &amp; Gia cố Multer Upload + Tải xuống chống Path Traversal</h4>
<p><strong>Vì sao làm bước này:</strong> Hai lỗi thường xuyên làm sập hoặc lộ dữ liệu trên backend Node thật: cấu hình CORS sai khiến app React bị trình duyệt chặn (hoặc mở toang <code>*</code>), và nhận/trả tệp tin cẩu thả khiến kẻ xấu tải lên script độc hại hoặc đọc ngược <code>../../.env</code> (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-12-upload-download">Slot 12</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-13-cors">Slot 13</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-2-jwt-cors">5.2</a>).</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Trong <code>app.js</code>, thay <code>app.use(cors())</code> bằng cấu hình rõ origin: <code>cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173', methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization'], credentials: true })</code>.</li>
<li>Tạo <code>middlewares/upload.js</code> dùng <code>multer.diskStorage</code>: sinh tên tệp duy nhất bằng <code>crypto.randomUUID() + safeExt</code> (không bao giờ dùng thẳng <code>file.originalname</code>!), viết <code>fileFilter</code> chỉ cho phép <code>.pdf</code>, <code>.png</code>, <code>.jpg</code>/<code>.jpeg</code> khớp đúng kiểu MIME (<code>application/pdf</code>, <code>image/png</code>, <code>image/jpeg</code> — sai loại thì trả lỗi có <code>err.status = 400</code>), và đặt <code>limits: { fileSize: 512 * 1024 }</code> (512 KB).</li>
<li>Trong <code>app.js</code>, gắn middleware <code>upload</code> đã gia cố cho cả <code>POST /api/files/upload</code> (<code>upload.single('file')</code>, chỉ admin) và <code>POST /api/files/evidence</code> (<code>upload.array('files', 3)</code>, người dùng đã đăng nhập), đồng thời bắt <code>multer.MulterError</code> trong error handler tập trung: <code>LIMIT_FILE_SIZE</code> &rarr; <code>413</code>, các lỗi Multer khác (như sai tên trường form) &rarr; <code>400</code>.</li>
<li>Vá <code>GET /api/files/:name/download</code>: gắn <code>requireAuth</code> bảo vệ route (để người chưa đăng nhập nhận <code>401</code> thay vì tự do tải ảnh bằng chứng của sinh viên hay phiếu an toàn của admin nếu biết tên UUID), lọc tên bằng <code>const safe = path.basename(req.params.name);</code>, trả ngay <code>404</code> nếu <code>safe !== req.params.name</code> hoặc tệp không tồn tại, rồi gửi về bằng <code>res.download(filePath, safe)</code> (gắn header <code>Content-Disposition: attachment</code> ép tải xuống, khác với <code>/files</code> dùng <code>express.static</code> hiển thị trực tiếp trên trình duyệt).</li>
</ol>
<div class="callout warn"><p><strong>Lưu ý bảo mật về đường dẫn tĩnh <code>/files</code>:</strong> Trong bài lab này, <code>app.use('/files', express.static(uploadDir))</code> cố ý được giữ công khai CHỈ để bạn so sánh trực tiếp cách phục vụ hiển thị tại chỗ (không có <code>Content-Disposition</code>) với cách ép tải về của <code>res.download()</code>. Ở hệ thống thật (production), <strong>tuyệt đối không</strong> mở thư mục upload riêng tư (ảnh bằng chứng sinh viên, tài liệu nội bộ) qua <code>express.static</code> công khai — hãy phục vụ tệp riêng tư qua endpoint có xác thực + kiểm tra chủ sở hữu/vai trò, hoặc dùng liên kết ký tạm thời (pre-signed URL) từ Cloudflare R2 / AWS S3.</p></div>
<p><strong>Khung khởi đầu cho <code>middlewares/upload.js</code> (điền các chỗ <code>TODO</code>):</strong></p>
<pre><code class="language-javascript">// middlewares/upload.js
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const multer = require('multer');

const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const ALLOWED_EXT = new Set(['.pdf', '.png', '.jpg', '.jpeg']);
const ALLOWED_MIME = new Set(['application/pdf', 'image/png', 'image/jpeg']);

const storage = multer.diskStorage({
  destination: (req, file, cb) =&gt; cb(null, uploadDir),
  filename: (req, file, cb) =&gt; {
    // TODO: lấy đuôi chữ thường bằng path.extname(file.originalname || ''),
    // chỉ giữ đuôi nằm trong ALLOWED_EXT, rồi gọi cb(null, crypto.randomUUID() + safeExt)
  },
});

function fileFilter(req, file, cb) {
  // TODO: từ chối bằng Error (err.status = 400) nếu ext không thuộc ALLOWED_EXT hoặc mimetype không thuộc ALLOWED_MIME
}

const upload = multer({
  storage,
  fileFilter,
  limits: { /* TODO: giới hạn 512 KB tính theo byte (512 * 1024) */ },
});

module.exports = { upload, uploadDir };</code></pre>
<p><strong>Output mong đợi (chạy thật):</strong></p>
<div class="out">OPTIONS /api/rooms (Origin: http://localhost:5173) -&gt; 204 ACAO=http://localhost:5173 Vary=Origin
GET     /api/rooms (Origin: http://evil.example)   -&gt; 200 ACAO=http://localhost:5173 (handler ran; browser sees origin mismatch and blocks JS read)
POST /api/files/upload (valid .pdf)      -&gt; 201 {"filename":"&lt;uuid&gt;.pdf","size":34,"mimetype":"application/pdf"}
POST /api/files/upload (blocked .sh)     -&gt; 400 {"error":"Only .pdf, .png, and .jpg files are allowed"}
POST /api/files/upload (&gt;512 KB)         -&gt; 413 {"error":"File exceeds 512 KB limit"}
POST /api/files/upload (field="avatar")  -&gt; 400 {"error":"Unexpected file field"}
POST /api/files/evidence (2 .png files)  -&gt; 201 {"count":2,"files":["&lt;uuid&gt;.png","&lt;uuid&gt;.png"]}
GET  /api/files/&lt;uuid&gt;.pdf/download (no JWT)   -&gt; 401 {"error":"Unauthorized"}
GET  /api/files/&lt;uuid&gt;.pdf/download (with JWT) -&gt; 200 Content-Disposition=attachment; filename=&lt;uuid&gt;.pdf
GET  /files/&lt;uuid&gt;.pdf (express.static)        -&gt; 200 Content-Disposition=null
GET  /api/files/..%2Fpackage.json/download     -&gt; 404 {"error":"File not found"}</div>
<p><strong>Chú ý dòng 2 ở trên:</strong> Khi <code>cors({ origin: 'http://localhost:5173' })</code> nhận request mang <code>Origin: http://evil.example</code>, Express vẫn trả <code>200</code> kèm <code>Access-Control-Allow-Origin: http://localhost:5173</code> — chính <em>trình duyệt</em> so sánh origin của trang (<code>http://evil.example</code>) với header này, thấy lệch nên chặn JavaScript đọc nội dung. Trong khi đó <code>curl</code> và Postman bỏ qua CORS hoàn toàn, đó là lý do mọi route nhạy cảm bắt buộc phải có <code>requireAuth</code> + <code>requireRole</code>.</p>
<p><strong>Đạt khi:</strong> Các mục <code>[8]</code> tới <code>[12]</code> đều đạt, giúp <code>npm run verify</code> in trọn vẹn <strong><code>Summary: 12/12 passed</code></strong>!</p>

<h4>Nhiệm vụ 6 — Bật HTTPS cục bộ (<code>openssl</code> + <code>https.createServer</code>), chuyển hướng HTTP&rarr;HTTPS &amp; nghiệm thu toàn bộ</h4>
<p><strong>Vì sao làm bước này:</strong> Không có TLS (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-11-https">Slot 11</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-2-jwt-cors">5.2</a>), toàn bộ header <code>Authorization: Bearer &lt;jwt&gt;</code> và <code>Cookie: labflow.sid=...</code> chạy dạng chữ thường trên Wi-Fi công cộng. Bạn sẽ tạo chứng chỉ tự ký dùng khi phát triển (lên production phải dùng CA như Let&#39;s Encrypt hoặc reverse proxy kết thúc TLS) và dựng máy chủ chuyển hướng HTTP <code>301</code>.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Sinh cặp khoá <code>certs/key.pem</code> và chứng chỉ <code>certs/cert.pem</code> (bên trong thư mục <code>certs/</code> đã git-ignore) có kèm Subject Alternative Name (<code>SAN</code>) cho cả <code>localhost</code> và <code>127.0.0.1</code> để kiểm chứng TLS nghiêm ngặt chạy thành công mà không cần tắt xác minh chứng chỉ.</li>
<li>Tạo <code>https-server.js</code> kiểm tra <code>JWT_SECRET</code>, kết nối MongoDB, đọc <code>certs/key.pem</code> và <code>certs/cert.pem</code>, bật <code>https.createServer({ key, cert }, app)</code> ở cổng <code>HTTPS_PORT</code> (<code>9443</code>), và bật <code>http.createServer</code> ở cổng <code>HTTP_REDIRECT_PORT</code> (<code>9080</code>) trả <code>301</code> kèm <code>Location: https://&lt;HTTPS_HOST&gt;:&lt;HTTPS_PORT&gt;&lt;req.url&gt;</code>. Hãy dựng <code>Location</code> từ tên máy cố định đáng tin cậy (<code>const HTTPS_HOST = process.env.HTTPS_HOST || '127.0.0.1'</code>) — <strong>không bao giờ tin header <code>req.headers.host</code> do client gửi ở production</strong> (dễ bị tấn công Host-header injection / open redirect, đồng thời header <code>Host</code> còn mang theo cổng cũ <code>:9080</code> sẽ làm sai địa chỉ đích nếu không tách bỏ).</li>
<li>Chạy <code>npm run start:https</code> ở một terminal và chạy <code>npm run verify:https</code> (cùng <code>npm run verify</code> khi chạy <code>npm start</code>) để xác nhận đủ 14/14 bài kiểm tra xanh!</li>
</ol>
<p><strong>Khung khởi đầu cho <code>https-server.js</code> (điền các chỗ <code>TODO</code>):</strong></p>
<pre><code class="language-javascript">// https-server.js
const fs = require('node:fs');
const http = require('node:http');
const https = require('node:https');
const path = require('node:path');
const mongoose = require('mongoose');
const { getJwtSecret } = require('./middlewares/auth');

getJwtSecret(); // Dừng sớm nếu thiếu JWT_SECRET
const app = require('./app');

const HTTPS_HOST = process.env.HTTPS_HOST || '127.0.0.1';
const HTTPS_PORT = Number(process.env.HTTPS_PORT || 9443);
const HTTP_REDIRECT_PORT = Number(process.env.HTTP_REDIRECT_PORT || 9080);
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab5';

const keyPath = process.env.TLS_KEY_PATH || path.join(__dirname, 'certs', 'key.pem');
const certPath = process.env.TLS_CERT_PATH || path.join(__dirname, 'certs', 'cert.pem');

// TODO 1: đọc hai tệp PEM vào tlsOptions = { key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath) }

mongoose
  .connect(MONGODB_URI)
  .then(() =&gt; {
    // TODO 2: mở https.createServer(tlsOptions, app).listen(HTTPS_PORT, '127.0.0.1', ...)
    // TODO 3: mở http.createServer((req, res) =&gt; { ... }).listen(HTTP_REDIRECT_PORT, '127.0.0.1', ...)
    // trả 301 kèm Location: 'https://' + HTTPS_HOST + ':' + HTTPS_PORT + (req.url || '/')
  })
  .catch((err) =&gt; {
    console.error('Startup failed:', err.message);
    process.exit(1);
  });</code></pre>
<pre><code class="language-bash"># 1. Tạo chứng chỉ tự ký (chỉ dùng cho máy local! certs/ đã git-ignore)
mkdir -p certs
openssl req -x509 -newkey rsa:2048 -nodes &#92;
  -keyout certs/key.pem -out certs/cert.pem -days 365 &#92;
  -subj "/CN=localhost" &#92;
  -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"

# 2. Chạy server HTTPS + bộ chuyển hướng HTTP 301
npm run start:https

# 3. Ở terminal khác, kiểm chứng TLS bằng --cacert (không cần cờ -k mất an toàn!) và kiểm tra 301
curl --cacert certs/cert.pem https://127.0.0.1:9443/api/health
curl -i http://127.0.0.1:9080/api/health
npm run verify:https</code></pre>
<p><strong>Output mong đợi (chạy thật):</strong></p>
<div class="out">openssl self-signed cert created: subject=CN=localhost
GET https://127.0.0.1:&lt;https-port&gt;/api/health -&gt; 200 {"status":"ok","service":"labflow-lab5"}
GET http://127.0.0.1:&lt;http-port&gt;/api/health   -&gt; 301 Location=https://127.0.0.1:&lt;https-port&gt;/api/health</div>
<p><strong>Output nghiệm thu đầy đủ (chạy thật):</strong></p>
<div class="out">=== node verify.mjs ===
PASS [1] Register hashes password, ignores client role, hides password -&gt; status=201 role=STUDENT passwordReturned=false
PASS [2] Uniform 401 on wrong email &amp; wrong password (no missing-await bypass) -&gt; unknownEmail=401 wrongPass=401 error="Invalid credentials"
PASS [3] Valid login issues safe JWT &amp; /api/auth/me works -&gt; jwtParts=3 me=cuong@labflow.edu role=STUDENT
PASS [4] requireAuth rejects missing and forged JWT with 401 -&gt; missing=401 forged=401
PASS [5] RBAC: STUDENT gets 403 on POST /api/rooms, ADMIN gets 201 -&gt; student=403 admin=201 code=DE-895944
PASS [6] POST /api/bookings derives user from JWT and hides password in populate -&gt; status=201 room=DE-895944 user=cuong@labflow.edu
PASS [7] Passport-local session sets HttpOnly/SameSite cookie &amp; invalidates on logout -&gt; HttpOnly=true SameSite=Lax me=200 afterLogout=401
PASS [8] CORS allows configured React origin &amp; OPTIONS preflight -&gt; preflight=204 acao=http://localhost:5173
PASS [9] CORS never returns * or reflects evil origin -&gt; status=200 acao=http://localhost:5173 (browser blocks http://evil.example)
PASS [10] Multer single upload enforces safe name, fileFilter (.pdf/.png/.jpg), size &lt;= 512KB &amp; field name -&gt; pdf=201 sh=400 big=413 wrongField=400
PASS [11] Multer multi upload accepts 2 PNG files via upload.array("files", 3) -&gt; status=201 count=2
PASS [12] Download requires auth, sends Content-Disposition: attachment &amp; blocks path traversal -&gt; unauth=401 download=200(attachment) static=200(inline) traversal=404

Summary: 12/12 passed

=== node verify.mjs --https ===
PASS [13] HTTPS server responds 200 over verified TLS cert -&gt; https=200 service=labflow-lab5
PASS [14] HTTP server returns 301 redirect to https:// -&gt; http=301 location=https://...(/api/health)

Summary: 2/2 passed</div>
<p><strong>Đạt khi:</strong> Cả <code>npm run verify</code> (<code>12/12 passed</code>) lẫn <code>npm run verify:https</code> (<code>2/2 passed</code>) đều xanh tuyệt đối, và <code>certs/</code>, <code>uploads/</code>, <code>.env</code>, <code>node_modules/</code> đều nằm trong <code>.gitignore</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên <code>await</code> trước <code>bcrypt.compare()</code> khiến MỌI mật khẩu sai đều đăng nhập trót lọt.</strong> Trong JavaScript, <code>bcrypt.compare(input, hash)</code> trả về một <code>Promise</code>. Một đối tượng <code>Promise</code> chưa <code>await</code> luôn là truthy trong câu lệnh <code>if (!ok)</code>, nên nhánh từ chối không bao giờ chạy và kẻ tấn công gõ bất kỳ chuỗi nào cũng vào được tài khoản Admin! Luôn viết <code>const ok = await bcrypt.compare(password, user.password);</code> và LUÔN test thử ca nhập sai mật khẩu ngay sau khi viết xong.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm CORS là tường lửa bảo vệ API hoặc gọi <code>jwt.decode()</code> thay vì <code>jwt.verify()</code>.</strong> Hai lỗ hổng kinh điển khi audit: (1) <code>jwt.decode(token)</code> chỉ giải mã Base64URL đoạn payload mà không kiểm tra chữ ký hay hạn dùng — luôn dùng <code>jwt.verify(token, secret)</code>. (2) CORS chỉ do trình duyệt web thực thi; <code>curl</code>, script tự động và Postman bỏ qua hoàn toàn CORS, nên CORS không bao giờ thay thế được <code>requireAuth</code> và <code>requireRole</code>.</p></div>

<ul>
<li><strong>Triệu chứng: <code>user.password</code> thành <code>undefined</code> khi đăng nhập ngay sau khi thêm <code>select: false</code></strong> &rarr; <em>Nguyên nhân:</em> Mongoose mặc định ẩn trường đánh dấu <code>select: false</code> ở mọi truy vấn, làm <code>bcrypt.compare(password, undefined)</code> ném lỗi &rarr; <em>Cách sửa:</em> Chỉ gọi rõ <code>.select('+password')</code> ở đúng route đăng nhập và <code>LocalStrategy</code> của Passport, rồi vẫn loại bỏ <code>password</code> trước khi trả JSON.</li>
<li><strong>Triệu chứng: <code>POST /session/login</code> trả <code>400 Bad Request</code> dù gửi đúng email &amp; mật khẩu</strong> &rarr; <em>Nguyên nhân:</em> <code>passport-local</code> mặc định đọc trường <code>req.body.username</code> nếu không khai báo khác &rarr; <em>Cách sửa:</em> Truyền <code>{ usernameField: 'email' }</code> làm đối số đầu cho <code>new LocalStrategy({ usernameField: 'email' }, ...)</code>.</li>
<li><strong>Triệu chứng: <code>TypeError: MongoStore.create is not a function</code> trên <code>connect-mongo@6</code></strong> &rarr; <em>Nguyên nhân:</em> Ở <code>connect-mongo</code> bản 6, <code>MongoStore</code> là named export trong CommonJS &rarr; <em>Cách sửa:</em> Dùng <code>const { MongoStore } = require('connect-mongo');</code> (thay vì <code>const MongoStore = require('connect-mongo');</code>).</li>
<li><strong>Triệu chứng: Multer báo <code>Unexpected file field</code> (<code>MulterError</code>) rồi văng lỗi <code>500</code></strong> &rarr; <em>Nguyên nhân:</em> Client gửi tên trường <code>avatar</code> trong khi route khai báo <code>upload.single('file')</code>, và error handler chưa bắt <code>err instanceof multer.MulterError</code> &rarr; <em>Cách sửa:</em> Đặt trùng tên trường form VÀ xử lý <code>MulterError</code> gọn gàng trong error handler 4 tham số (<code>LIMIT_FILE_SIZE</code> &rarr; <code>413</code>, các lỗi khác &rarr; <code>400</code>).</li>
<li><strong>Triệu chứng: Nộp nhầm <code>.env</code> hoặc <code>certs/key.pem</code> lên GitHub hay bài thi PE</strong> &rarr; <em>Nguyên nhân:</em> Thiếu <code>.gitignore</code> hoặc nén nguyên thư mục không kiểm tra trước khi nộp &rarr; <em>Cách sửa:</em> Luôn đưa <code>.env</code>, <code>certs/</code>, <code>uploads/</code>, <code>node_modules/</code> vào <code>.gitignore</code> và chỉ nộp <code>.env.example</code> chứa giá trị mẫu.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự tay vá lỗi trước. Chỉ mở từng bậc gợi ý khi thật sự bị kẹt:</p>
<details><summary>Gợi ý 1 — Danh sách kiểm tra nhanh 6 đường biên bảo mật</summary>
<ul>
<li><strong>Mật khẩu:</strong> Không lưu chữ thô, không quên <code>await</code> trước <code>bcrypt.hash</code>/<code>bcrypt.compare</code>, không khai cho người lạ biết sai email hay sai mật khẩu, và không tin <code>role</code> từ client.</li>
<li><strong>JWT:</strong> Ký bằng <code>process.env.JWT_SECRET</code>, payload chỉ chứa <code>{ id, role }</code>, xác minh bằng <code>jwt.verify()</code>, và tách riêng <code>requireRole('ADMIN')</code> trả <code>403</code>.</li>
<li><strong>Session + Passport:</strong> Dùng <code>MongoStore</code> (không dùng RAM), bật <code>httpOnly: true</code>, và đặt <code>{ usernameField: 'email' }</code>.</li>
<li><strong>CORS + Tệp tin + HTTPS:</strong> Chốt rõ chuỗi <code>origin</code> từ biến môi trường; lưu upload bằng tên UUID + kiểm đuôi/MIME + giới hạn kích cỡ; lọc tên tải về bằng <code>path.basename()</code>; chạy <code>https.createServer</code> + chuyển hướng HTTP <code>301</code>.</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Mã middleware đầy đủ cho Auth và Multer</summary>
<pre><code class="language-javascript">// middlewares/auth.js
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
  const token = header.slice('Bearer '.length).trim();
  try {
    req.user = jwt.verify(token, getJwtSecret());
    return next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

function requireRole(...roles) {
  return (req, res, next) =&gt; {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
    return next();
  };
}

// middlewares/upload.js
const storage = multer.diskStorage({
  destination: (req, file, cb) =&gt; cb(null, uploadDir),
  filename: (req, file, cb) =&gt; {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_EXT.has(ext) ? ext : '';
    cb(null, crypto.randomUUID() + safeExt);
  },
});

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_EXT.has(ext) || !ALLOWED_MIME.has(file.mimetype)) {
    const err = new Error('Only .pdf, .png, and .jpg files are allowed');
    err.status = 400;
    return cb(err);
  }
  return cb(null, true);
}

const upload = multer({ storage, fileFilter, limits: { fileSize: 512 * 1024 } });</code></pre>
<p>Kiểm tra đồng thời <code>path.extname</code> và <code>file.mimetype</code> theo tập cho phép (<code>.pdf</code>, <code>.png</code>, <code>.jpg</code>, <code>.jpeg</code>) kèm <code>err.status = 400</code> trong <code>fileFilter</code> giúp các tệp sai định dạng bị từ chối gọn gàng bằng mã HTTP <code>400</code>.</p>
</details>

<details><summary>Gợi ý 3 — Chốt chặn tải xuống có xác thực &amp; chuyển hướng HTTP&rarr;HTTPS 301 không tin header Host</summary>
<pre><code class="language-javascript">// Tải tệp có xác thực và chống path traversal trong app.js
app.get('/api/files/:name/download', requireAuth, (req, res) =&gt; {
  const safe = path.basename(req.params.name);
  if (safe !== req.params.name || safe === '.' || safe === '..') {
    return res.status(404).json({ error: 'File not found' });
  }
  const filePath = path.join(uploadDir, safe);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found' });
  res.download(filePath, safe);
});

// Máy chủ HTTPS + chuyển hướng HTTP -&gt; HTTPS 301 trong https-server.js
// Không bao giờ tin req.headers.host ở production (tránh Host-header injection / open redirect)
const HTTPS_HOST = process.env.HTTPS_HOST || '127.0.0.1';
const tlsOptions = { key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath) };
https.createServer(tlsOptions, app).listen(HTTPS_PORT, '127.0.0.1');
http.createServer((req, res) =&gt; {
  const target = 'https://' + HTTPS_HOST + ':' + HTTPS_PORT + (req.url || '/');
  res.writeHead(301, { Location: target });
  res.end();
}).listen(HTTP_REDIRECT_PORT, '127.0.0.1');</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Tái hiện lỗi &amp; <code>NOTES.md</code></td><td>1</td><td>Tái hiện đủ 5 lỗ hổng API trên bản khởi đầu (<code>0/12</code> ở <code>verify.mjs</code>) và ghi rõ triệu chứng + nguyên nhân vào <code>NOTES.md</code></td></tr>
<tr><td>Nhiệm vụ 2 — Băm <code>bcrypt</code>, đăng ký an toàn &amp; lỗi đăng nhập <code>401</code> đồng nhất</td><td>2</td><td><code>select: false</code> trên <code>User.password</code>, <code>bcrypt.hash(..., 10)</code>, ép vai trò <code>STUDENT</code>, <code>await bcrypt.compare</code>, cùng một <code>401 Invalid credentials</code> (Mục <code>[1]</code>–<code>[2]</code> PASS)</td></tr>
<tr><td>Nhiệm vụ 3 — JWT <code>verify</code>, secret từ env, RBAC <code>403</code> &amp; chủ booking an toàn</td><td>2</td><td><code>JWT_SECRET</code> từ env (fail-fast), <code>jwt.verify()</code>, không bỏ mật khẩu vào payload, <code>requireRole('ADMIN')</code> trả <code>403</code> cho <code>STUDENT</code>, booking lấy <code>req.user.id</code> (Mục <code>[3]</code>–<code>[6]</code> PASS)</td></tr>
<tr><td>Nhiệm vụ 4 — Passport-local &amp; Session cookie lưu trên MongoDB</td><td>1.5</td><td><code>MongoStore.create</code>, <code>httpOnly: true</code>, <code>sameSite: 'lax'</code>, <code>usernameField: 'email'</code>, <code>/session/logout</code> huỷ phiên sạch sẽ (Mục <code>[7]</code> PASS)</td></tr>
<tr><td>Nhiệm vụ 5 — CORS đúng origin, Multer gia cố &amp; tải xuống có xác thực</td><td>2</td><td>Không dùng CORS <code>*</code>, tên tệp UUID, <code>fileFilter</code> + giới hạn 512 KB + xử lý <code>MulterError</code>, <code>requireAuth</code> + <code>path.basename()</code> chặn tải chưa đăng nhập và <code>..%2Fpackage.json</code> (Mục <code>[8]</code>–<code>[12]</code> PASS)</td></tr>
<tr><td>Nhiệm vụ 6 — HTTPS cục bộ + HTTP <code>301</code> &amp; kỷ luật nộp bài PE</td><td>1.5</td><td>Chứng chỉ tự ký có SAN, <code>https-server.js</code> vượt <code>verify:https</code> (Mục <code>[13]</code>–<code>[14]</code>), và không dính <code>.env</code>/<code>certs/</code>/<code>uploads/</code>/<code>node_modules/</code></td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td><code>npm run verify</code> in <code>12/12 passed</code> và <code>npm run verify:https</code> in <code>2/2 passed</code></td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Đối chiếu mã nguồn của bạn với lời giải đã chạy kiểm chứng bên dưới. Toàn bộ mã đã chạy thật trên MongoDB 7.0.48 và Node v26.8.1 (đạt <code>12/12</code> kiểm thử HTTP + <code>2/2</code> kiểm thử HTTPS).</p>

<p><strong>1. <code>models/User.js</code></strong> — ẩn chuỗi băm mật khẩu mặc định bằng <code>select: false</code>:</p>
<pre><code class="language-javascript">const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['STUDENT', 'ADMIN'], default: 'STUDENT' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);</code></pre>

<p><strong>2. <code>seed.js</code></strong> — băm mật khẩu tài khoản mẫu bằng <code>bcrypt.hash(..., 10)</code>:</p>
<pre><code class="language-javascript">const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab5';
  await mongoose.connect(uri);
  try {
    await Promise.all([Booking.deleteMany({}), Room.deleteMany({}), User.deleteMany({})]);
    const [adminHash, studentHash] = await Promise.all([
      bcrypt.hash('Admin@123', 10),
      bcrypt.hash('Student@123', 10),
    ]);
    await User.create([
      { name: 'Lab Admin', email: 'admin@labflow.edu', password: adminHash, role: 'ADMIN' },
      { name: 'Minh Cuong', email: 'cuong@labflow.edu', password: studentHash, role: 'STUDENT' },
    ]);
    await Room.create([
      { code: 'AL-301', name: 'AI &amp; Embedded Lab', building: 'Alpha', seats: 36 },
      { code: 'BE-204', name: 'Web Security Studio', building: 'Beta', seats: 40 },
    ]);
    console.log('Seeded: 2 users (bcrypt-hashed), 2 rooms');
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>

<p><strong>3. <code>middlewares/auth.js</code></strong> — chỉ đọc khoá từ biến môi trường, dùng <code>jwt.verify()</code> và phân quyền <code>requireRole</code>:</p>
<pre><code class="language-javascript">const jwt = require('jsonwebtoken');

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length &lt; 16) {
    throw new Error('JWT_SECRET environment variable must be set (&gt;= 16 chars)');
  }
  return secret;
}

function signAccessToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    getJwtSecret(),
    { expiresIn: '1d' }
  );
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    req.user = jwt.verify(token, getJwtSecret());
    return next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

function requireRole(...roles) {
  return (req, res, next) =&gt; {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    return next();
  };
}

module.exports = { getJwtSecret, signAccessToken, requireAuth, requireRole };</code></pre>

<p><strong>4. <code>middlewares/upload.js</code></strong> — Multer gia cố với tên tệp UUID, danh sách trắng đuôi + MIME và trần 512 KB:</p>
<pre><code class="language-javascript">const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const multer = require('multer');

const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const ALLOWED_EXT = new Set(['.pdf', '.png', '.jpg', '.jpeg']);
const ALLOWED_MIME = new Set(['application/pdf', 'image/png', 'image/jpeg']);

const storage = multer.diskStorage({
  destination: (req, file, cb) =&gt; cb(null, uploadDir),
  filename: (req, file, cb) =&gt; {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_EXT.has(ext) ? ext : '';
    cb(null, crypto.randomUUID() + safeExt);
  },
});

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_EXT.has(ext) || !ALLOWED_MIME.has(file.mimetype)) {
    const err = new Error('Only .pdf, .png, and .jpg files are allowed');
    err.status = 400;
    return cb(err);
  }
  return cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 512 * 1024 }, // 512 KB
});

module.exports = { upload, uploadDir };</code></pre>

<p><strong>5. <code>app.js</code></strong> — ứng dụng Express 5 hoàn chỉnh sau khi gia cố:</p>
<pre><code class="language-javascript">const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const bcrypt = require('bcrypt');
const cors = require('cors');
const multer = require('multer');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');
const { signAccessToken, requireAuth, requireRole } = require('./middlewares/auth');
const { upload, uploadDir } = require('./middlewares/upload');

const app = express();
app.use(express.json());

// Nhiệm vụ 5: chỉ cho phép đúng origin front-end (không dùng * ở production)
const allowedOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
app.use(
  cors({
    origin: allowedOrigin,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// Nhiệm vụ 4: session lưu MongoDB + cookie HttpOnly &amp; SameSite=Lax + Passport-local
const mongoUrl = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab5';
const sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret || sessionSecret.length &lt; 16) {
  throw new Error('SESSION_SECRET environment variable must be set (&gt;= 16 chars)');
}

app.use(
  session({
    name: 'labflow.sid',
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl }),
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);
app.use(passport.initialize());
app.use(passport.session());

passport.use(
  new LocalStrategy({ usernameField: 'email' }, async (email, password, done) =&gt; {
    try {
      const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
      if (!user || !(await bcrypt.compare(String(password), user.password))) {
        return done(null, false);
      }
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  })
);
passport.serializeUser((user, done) =&gt; done(null, user._id.toString()));
passport.deserializeUser(async (id, done) =&gt; {
  try {
    const user = await User.findById(id); // đã tự ẩn password nhờ select: false
    done(null, user);
  } catch (err) {
    done(err);
  }
});

function toSafeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

app.get('/api/health', (req, res) =&gt; {
  res.json({ status: 'ok', service: 'labflow-lab5' });
});

// --- Nhiệm vụ 2 &amp; 3: Xác thực (bcrypt + JWT) ---
app.post('/api/auth/register', async (req, res) =&gt; {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || String(password).length &lt; 6) {
    return res.status(400).json({ error: 'name, email and password (&gt;= 6 chars) are required' });
  }
  const normalizedEmail = String(email).toLowerCase().trim();
  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) {
    return res.status(409).json({ error: 'Email already registered' });
  }
  const passwordHash = await bcrypt.hash(String(password), 10);
  // Luôn gán STUDENT khi đăng ký công khai (bỏ qua req.body.role)
  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password: passwordHash,
    role: 'STUDENT',
  });
  res.status(201).json(toSafeUser(user));
});

app.post('/api/auth/login', async (req, res) =&gt; {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }
  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
  const ok = user ? await bcrypt.compare(String(password), user.password) : false;
  if (!user || !ok) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = signAccessToken(user);
  res.json({ token, user: toSafeUser(user) });
});

app.get('/api/auth/me', requireAuth, async (req, res) =&gt; {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(toSafeUser(user));
});

// --- Nhiệm vụ 4: Session + Passport-local ---
app.post('/session/login', (req, res, next) =&gt; {
  passport.authenticate('local', (err, user) =&gt; {
    if (err) return next(err);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    req.logIn(user, (loginErr) =&gt; {
      if (loginErr) return next(loginErr);
      return res.json({ message: 'Session login ok', user: toSafeUser(user) });
    });
  })(req, res, next);
});

app.get('/session/me', (req, res) =&gt; {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Not logged in' });
  res.json(toSafeUser(req.user));
});

app.post('/session/logout', (req, res, next) =&gt; {
  req.logout((err) =&gt; {
    if (err) return next(err);
    req.session.destroy((destroyErr) =&gt; {
      if (destroyErr) return next(destroyErr);
      res.clearCookie('labflow.sid');
      res.json({ message: 'Logged out' });
    });
  });
});

// --- Nhiệm vụ 3: Phòng lab &amp; Đặt phòng được bảo vệ bởi JWT + RBAC ---
app.get('/api/rooms', async (req, res) =&gt; {
  const rooms = await Room.find().sort({ code: 1 }).lean();
  res.json(rooms);
});

app.post('/api/rooms', requireAuth, requireRole('ADMIN'), async (req, res) =&gt; {
  const room = await Room.create(req.body);
  res.status(201).json(room);
});

app.delete('/api/rooms/:id', requireAuth, requireRole('ADMIN'), async (req, res) =&gt; {
  const deleted = await Room.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Room not found' });
  res.status(204).end();
});

app.post('/api/bookings', requireAuth, async (req, res) =&gt; {
  const booking = await Booking.create({
    room: req.body.room,
    user: req.user.id, // Luôn lấy chủ sở hữu từ JWT đã xác minh, không tin req.body.user
    purpose: req.body.purpose,
    date: req.body.date,
    slot: req.body.slot,
  });
  const populated = await Booking.findById(booking._id)
    .populate('room', 'code name')
    .populate('user', 'name email role');
  res.status(201).json(populated);
});

// --- Nhiệm vụ 5: Upload (Multer) &amp; Tải xuống an toàn ---
app.use('/files', express.static(uploadDir));

app.post('/api/files/upload', requireAuth, requireRole('ADMIN'), upload.single('file'), (req, res) =&gt; {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  res.status(201).json({
    filename: req.file.filename,
    size: req.file.size,
    mimetype: req.file.mimetype,
  });
});

app.post('/api/files/evidence', requireAuth, upload.array('files', 3), (req, res) =&gt; {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'No files uploaded' });
  }
  res.status(201).json({
    count: req.files.length,
    files: req.files.map((f) =&gt; f.filename),
  });
});

app.get('/api/files/:name/download', requireAuth, (req, res) =&gt; {
  const safe = path.basename(req.params.name);
  if (safe !== req.params.name || safe === '.' || safe === '..') {
    return res.status(404).json({ error: 'File not found' });
  }
  const filePath = path.join(uploadDir, safe);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'File not found' });
  }
  res.download(filePath, safe);
});

// Bộ xử lý lỗi tập trung (gồm MulterError + lỗi Mongoose)
app.use((err, req, res, next) =&gt; {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'File exceeds 512 KB limit' });
    }
    return res.status(400).json({ error: err.message });
  }
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Duplicate resource' });
  }
  if (err.status) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error(err);
  return res.status(500).json({ error: 'Internal Server Error' });
});

module.exports = app;</code></pre>

<p><strong>6. <code>server.js</code> &amp; <code>https-server.js</code></strong> — dừng sớm nếu thiếu biến môi trường + máy chủ TLS + chuyển hướng HTTP <code>301</code>:</p>
<pre><code class="language-javascript">// server.js
const mongoose = require('mongoose');
const { getJwtSecret } = require('./middlewares/auth');

getJwtSecret(); // Dừng sớm nếu thiếu JWT_SECRET
const app = require('./app');

const PORT = Number(process.env.PORT || 9999);
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab5';

mongoose
  .connect(MONGODB_URI)
  .then(() =&gt; {
    app.listen(PORT, '127.0.0.1', () =&gt; {
      console.log('LabFlow Lab 5 HTTP server running on http://127.0.0.1:' + PORT);
    });
  })
  .catch((err) =&gt; {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });</code></pre>

<pre><code class="language-javascript">// https-server.js
const fs = require('node:fs');
const http = require('node:http');
const https = require('node:https');
const path = require('node:path');
const mongoose = require('mongoose');
const { getJwtSecret } = require('./middlewares/auth');

getJwtSecret(); // Dừng sớm nếu thiếu JWT_SECRET
const app = require('./app');

const HTTPS_HOST = process.env.HTTPS_HOST || '127.0.0.1';
const HTTPS_PORT = Number(process.env.HTTPS_PORT || 9443);
const HTTP_REDIRECT_PORT = Number(process.env.HTTP_REDIRECT_PORT || 9080);
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab5';

const keyPath = process.env.TLS_KEY_PATH || path.join(__dirname, 'certs', 'key.pem');
const certPath = process.env.TLS_CERT_PATH || path.join(__dirname, 'certs', 'cert.pem');

const tlsOptions = {
  key: fs.readFileSync(keyPath),
  cert: fs.readFileSync(certPath),
};

mongoose
  .connect(MONGODB_URI)
  .then(() =&gt; {
    https.createServer(tlsOptions, app).listen(HTTPS_PORT, '127.0.0.1', () =&gt; {
      console.log('LabFlow Lab 5 HTTPS server running on https://127.0.0.1:' + HTTPS_PORT);
    });

    http
      .createServer((req, res) =&gt; {
        // Không bao giờ tin req.headers.host ở production (tránh Host-header injection / open redirect)
        const target = 'https://' + HTTPS_HOST + ':' + HTTPS_PORT + (req.url || '/');
        res.writeHead(301, { Location: target });
        res.end();
      })
      .listen(HTTP_REDIRECT_PORT, '127.0.0.1', () =&gt; {
        console.log('HTTP-&gt;HTTPS 301 redirector running on http://127.0.0.1:' + HTTP_REDIRECT_PORT);
      });
  })
  .catch((err) =&gt; {
    console.error('Startup failed:', err.message);
    process.exit(1);
  });</code></pre>

<p><strong>Vì sao chọn từng quyết định:</strong> Đặt <code>select: false</code> trên <code>User.password</code> kèm làm sạch phản hồi đăng nhập bằng <code>toSafeUser(user)</code> ngăn lộ chuỗi băm ở mọi route và lời gọi <code>populate()</code>; gọi <code>getJwtSecret()</code> ngay khi khởi động ngăn trường hợp triển khai thiếu biến môi trường mà server vẫn chạy im lặng; lưu session qua <code>MongoStore</code> giúp không mất phiên khi khởi động lại và tránh tràn RAM; sinh tên tệp UUID loại bỏ hoàn toàn ghi đè tên và chèn ký tự lạ vào đường dẫn; bảo vệ <code>/download</code> bằng <code>requireAuth</code> kết hợp <code>path.basename(name) === name</code> chặn cả tải trái phép lẫn path traversal; còn dựng <code>Location</code> chuyển hướng <code>301</code> từ <code>HTTPS_HOST</code> cấu hình sẵn thay vì <code>req.headers.host</code> chặn lỗ hổng Host-header injection.</p>
<div class="out">Summary: 12/12 passed
Summary: 2/2 passed</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<p>Hoàn thành sớm và muốn nâng lên chuẩn đi làm thật? Chọn một hoặc làm cả ba thử thách sau:</p>
<ol>
<li><strong>Kiểm tra magic bytes (byte chữ ký đầu tệp) &amp; khoá tệp tĩnh riêng tư:</strong> Đuôi tệp và <code>Content-Type</code> chỉ là lời khai của client (kẻ tấn công có thể đổi tên <code>evil.sh</code> thành <code>evil.pdf</code> rồi gửi <code>Content-Type: application/pdf</code>). Sau khi Multer lưu tệp, đọc 4 byte đầu bằng <code>fs.promises.open</code> để xác nhận PDF bắt đầu bằng <code>%PDF</code> (<code>25 50 44 46</code>) và PNG bắt đầu bằng <code>89 50 4E 47</code>; nếu sai thì xoá tệp và trả <code>400</code> (xem thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-3-kiem-file-that">Node.js 10.3 — Đừng tin file người dùng</a>). Sau đó gỡ <code>app.use('/files', express.static(uploadDir))</code> công khai và lưu chủ sở hữu tệp trong MongoDB để chỉ đúng sinh viên đã tải lên hoặc <code>ADMIN</code> mới được tải ảnh bằng chứng. <strong>Đạt khi:</strong> upload một shell script đổi tên thành <code>fake.pdf</code> kèm <code>application/pdf</code> bị từ chối với mã <code>400</code> (không để lại tệp rác trong <code>uploads/</code>), và sinh viên khác gọi tải ảnh của bạn mình nhận <code>403</code>.</li>
<li><strong>Danh sách trắng nhiều origin cho CORS:</strong> Nâng cấp <code>CORS_ORIGIN</code> để hỗ trợ nhiều origin ngăn cách bằng dấu phẩy (ví dụ <code>http://localhost:5173,https://labflow.edu</code>) qua hàm callback <code>origin(reqOrigin, cb)</code>, sao cho origin hợp lệ được phản hồi đúng kèm <code>Vary: Origin</code>, còn origin lạ <em>không</em> nhận bất kỳ header <code>Access-Control-Allow-Origin</code> nào. <strong>Đạt khi:</strong> <code>Origin: http://localhost:5173</code> nhận <code>ACAO=http://localhost:5173</code>, còn <code>Origin: http://evil.example</code> nhận <code>ACAO=null</code>.</li>
<li><strong>Access Token ngắn hạn + xoay vòng Refresh Token:</strong> Rút hạn JWT xuống <code>15m</code> và lưu refresh token dạng băm trong MongoDB cho cặp route <code>POST /api/auth/refresh</code> và <code>POST /api/auth/logout</code> để có thể thu hồi phiên bị đánh cắp ngay lập tức (xem thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-8-2-jwt-access-refresh">Node.js 8.2 — JWT, refresh token và xoay vòng</a>). <strong>Đạt khi:</strong> gọi <code>/api/auth/logout</code> sẽ thu hồi refresh token và mọi lần gọi <code>/api/auth/refresh</code> tiếp theo trả <code>401</code>.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Khi đi thực tập OJT hoặc làm junior backend (như các dự án outsourcing ở FPT Software hay đồ án SWP391), bài lab này khớp thẳng các ticket thường gặp: <em>&ldquo;App React bị CORS chặn khi gọi POST&rdquo;</em>, <em>&ldquo;Thêm phân quyền admin cho nhóm API quản trị&rdquo;</em>, <em>&ldquo;Vá lỗi pentest path traversal ở endpoint tải tệp&rdquo;</em>, và <em>&ldquo;Đưa toàn bộ bí mật ra biến môi trường trước khi release&rdquo;</em>. Dưới đây là 3 câu phỏng vấn rất hay hỏi:</p>
<ul>
<li><strong>Câu 1: Vì sao phải băm mật khẩu bằng <code>bcrypt</code> thay vì mã hoá bằng AES hoặc băm bằng SHA-256?</strong><br><em>Trả lời mẫu:</em> Mã hoá (encryption) có thể giải mã ngược — nếu kẻ xấu lấy được cả CSDL lẫn khoá thì toàn bộ mật khẩu bị lộ. SHA-256 là hàm một chiều nhưng được thiết kế để chạy cực nhanh (hàng tỷ phép thử/giây trên GPU). <code>bcrypt</code> là hàm một chiều, tự gắn muối ngẫu nhiên riêng cho từng mật khẩu (chống bảng cầu vồng — rainbow table) và cố tình chạy chậm theo hệ số vòng (cost factor, ví dụ 10 rounds).</li>
<li><strong>Câu 2: Phân biệt <code>401</code> với <code>403</code>, và so sánh Session với JWT?</strong><br><em>Trả lời mẫu:</em> <code>401 Unauthorized</code> nghĩa là &ldquo;server chưa biết bạn là ai&rdquo; (thiếu/sai/hết hạn thông tin xác thực); <code>403 Forbidden</code> nghĩa là &ldquo;đã xác nhận bạn là ai, nhưng vai trò của bạn không có quyền thực hiện thao tác này.&rdquo; Session lưu trạng thái ở phía server (MongoDB/Redis) và gửi mã phiên qua cookie <code>HttpOnly</code> nên dễ đăng xuất/thu hồi ngay; JWT là token tự chứa chữ ký đi qua header <code>Authorization: Bearer</code>, không giữ trạng thái nên dễ mở rộng ngang nhưng khó thu hồi trước khi hết hạn nếu không thêm bảng/danh sách phụ.</li>
<li><strong>Câu 3: Bật <code>cors({ origin: 'https://myapp.com' })</code> có chặn được hacker dùng <code>curl</code> gọi thẳng API không?</strong><br><em>Trả lời mẫu:</em> Không. CORS là quy tắc của trình duyệt web kiểm soát việc JavaScript ở origin khác có được đọc câu trả lời hay không. <code>curl</code>, script tự động và Postman hoàn toàn không áp dụng CORS — lớp xác thực (JWT/session) và phân quyền (RBAC) mới là hàng rào bảo vệ API.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">One-way hashing / bcrypt (Băm một chiều)</span><span class="v">Biến mật khẩu + muối ngẫu nhiên thành chuỗi băm không đảo ngược được, chỉ kiểm khớp bằng <code>bcrypt.compare()</code>.</span></div>
<div class="kv"><span class="k">User enumeration (Dò tài khoản tồn tại)</span><span class="v">Lỗ hổng trả thông báo lỗi đăng nhập khác nhau giúp kẻ xấu biết email nào đã có trong hệ thống.</span></div>
<div class="kv"><span class="k">JWT — JSON Web Token (Thẻ bài có chữ ký)</span><span class="v">Chuỗi 3 phần Base64URL (<code>header.payload.signature</code>); ai cũng đọc được payload nhưng không sửa được chữ ký nếu server gọi <code>jwt.verify()</code>.</span></div>
<div class="kv"><span class="k">AuthN 401 vs AuthZ 403 (Xác thực vs Phân quyền)</span><span class="v"><code>401</code> chặn người chưa đăng nhập hợp lệ (bạn là ai?); <code>403</code> chặn người đã đăng nhập nhưng thiếu quyền (bạn được làm gì?).</span></div>
<div class="kv"><span class="k">HttpOnly &amp; SameSite (Cờ bảo vệ cookie)</span><span class="v"><code>HttpOnly</code> cấm JavaScript (<code>document.cookie</code>) đọc cookie phiên; <code>SameSite=Lax</code> giúp ngăn tấn công giả mạo yêu cầu CSRF.</span></div>
<div class="kv"><span class="k">CORS &amp; Preflight OPTIONS (Chia sẻ tài nguyên khác nguồn)</span><span class="v">Luật trình duyệt kiểm soát việc đọc API khác origin; request không đơn giản (như <code>POST</code> JSON kèm <code>Authorization</code>) gửi trước một yêu cầu thăm dò <code>OPTIONS</code>.</span></div>
<div class="kv"><span class="k">Multipart upload / Multer (Tải tệp đa phần)</span><span class="v">Middleware Express phân tích <code>multipart/form-data</code> thành <code>req.file</code> / <code>req.files</code> kèm kho lưu, bộ lọc loại tệp và giới hạn dung lượng.</span></div>
<div class="kv"><span class="k">Path traversal (Duyệt ngược đường dẫn <code>../</code>)</span><span class="v">Kỹ thuật chèn <code>../</code> vào tham số tên tệp để thoát khỏi thư mục <code>uploads/</code> đọc tệp nhạy cảm; chặn bằng <code>path.basename()</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Luôn băm mật khẩu bằng <code>await bcrypt.hash(password, 10)</code>, kiểm bằng <code>await bcrypt.compare(...)</code>, ẩn trường bằng <code>select: false</code>, ép vai trò đăng ký phía server và trả cùng một lỗi <code>401 Invalid credentials</code>.</li>
<li>Xác minh mọi JWT bằng <code>jwt.verify(token, process.env.JWT_SECRET)</code> (tuyệt đối không dùng <code>jwt.decode()</code>), cất secret trong <code>.env</code> đã git-ignore, và tách rõ <code>requireAuth</code> (<code>401</code>) với <code>requireRole</code> (<code>403</code>).</li>
<li>Lưu <code>express-session</code> vào <code>MongoStore</code> (không dùng <code>MemoryStore</code> ở production), bật <code>httpOnly: true</code> + <code>sameSite: 'lax'</code>, và đặt <code>LocalStrategy({ usernameField: 'email' })</code>.</li>
<li>Khoá <code>cors</code> về đúng origin front-end, gia cố Multer bằng tên UUID + <code>fileFilter</code> + giới hạn kích cỡ + xử lý <code>MulterError</code>, và triệt tiêu path traversal bằng <code>path.basename()</code>.</li>
<li>Bảo vệ thông tin đăng nhập trên đường truyền bằng <code>https.createServer</code> + chuyển hướng HTTP <code>301</code> ở máy cục bộ, và chứng chỉ CA/reverse proxy khi lên production. Đọc sâu hơn ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-8-1-mat-khau-va-bam">Node.js Ch.8–10</a>, <a href="/courses/authentication/learn?lessonSlug=auth-3-2-thuoc-tinh-cookie">Authentication</a>, <a href="/courses/api-design/learn?lessonSlug=api-6-4-cors">API Design 6.4</a> và <a href="/courses/testing/learn?lessonSlug=tst-5-2-xac-thuc">Testing 5.2</a>.</li>
</ul>

<a class="link-card" href="https://github.com/kelektiv/node.bcrypt.js" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">node.bcrypt.js — Tài liệu chính thức</span><span class="lc-sub">Chi tiết số vòng muối (salt rounds), cách dùng hash/compare bất đồng bộ và lưu ý bảo mật của gói bcrypt.</span></span>
</a>
<a class="link-card" href="https://github.com/auth0/node-jsonwebtoken" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">jsonwebtoken — Tài liệu API chính thức</span><span class="lc-sub">Đầy đủ tuỳ chọn cho jwt.sign, jwt.verify, thời hạn token (expiresIn) và các lớp lỗi xác minh.</span></span>
</a>
<a class="link-card" href="https://github.com/expressjs/cors" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Middleware cors của Express — Tài liệu chính thức</span><span class="lc-sub">Cấu hình một origin, hàm danh sách trắng nhiều origin, credentials và request thăm dò OPTIONS preflight.</span></span>
</a>
<a class="link-card" href="https://github.com/expressjs/multer" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Multer — Tài liệu upload tệp multipart</span><span class="lc-sub">Hướng dẫn diskStorage, fileFilter, limits, upload.single/array và các mã lỗi MulterError.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/using-middleware.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Express Official Guide — Sử dụng Middleware</span><span class="lc-sub">Cách nối chuỗi middleware mức ứng dụng, mức router, bên thứ ba và error handler 4 tham số.</span></span>
</a>
</div>
`,
};
