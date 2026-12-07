/**
 * WDP301 — chương 3 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-WDP301) 2026-12-07T01:52.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 3,
  lessons: [
    {
      title: "3.2 — Securing the team's API: bcrypt, JWT tokens, role guards & OWASP|||3.2 — Bảo mật API nhóm: bcrypt, access/refresh token, phân quyền & lỗi OWASP",
      slug: "wdp301-d3-2-bao-mat-api",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Bảo mật API MERN cho đồ án nhóm: băm mật khẩu bcrypt, cặp access/refresh token xoay vòng, 401 vs 403, chặn IDOR, CORS, rate limit và tránh 3 lỗi OWASP phổ biến.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 3 · Lesson 3.2 · Iteration 1–2 (FLM Sessions 11–30 · CLO3)</span>
<h2>Securing the team's API: bcrypt, access/refresh tokens, role guards and the OWASP mistakes student projects make</h2>
<p class="lead">Having a login route that returns a JWT is only the front door. In a real 4–6 person WDP301 project, your API must withstand both a 45-minute panel review and real attackers: hashing passwords properly with <strong>bcrypt</strong>, pairing short-lived <strong>access tokens</strong> with revocable <strong>refresh tokens</strong>, enforcing <strong>401 vs 403</strong> and <strong>ownership checks (anti-IDOR)</strong>, locking down <strong>CORS</strong> and login <strong>rate limits</strong>, and avoiding the OWASP mistakes that sink student projects.</p>

<div class="callout ok"><strong>Where this fits in the WDP301 syllabus (FLM sylID 12037):</strong> This lesson maps to <strong>Sessions 11–30</strong> (Construction phase, late <strong>Iteration 1</strong> and <strong>Iteration 2</strong>), focusing on <strong>CLO3</strong> (building secure web backends) while supporting <strong>CLO2</strong> (clean layered middleware) and <strong>CLO4</strong> (team security discipline). It directly prepares your answers for constructive questions <strong>CQ4.3</strong> (shared security module conventions), <strong>CQ6.2</strong> (access control business rules per screen), and <strong>CQ7.2–CQ7.3</strong> (required backend modules and common integration errors). You already covered Express/JWT basics in <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-3-1-auth-jwt">Lesson 3.1</a>; here we upgrade the <strong>ClinicBook (Team G03)</strong> API from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a> into a defense-in-depth team architecture.</div>

<h3>1. Why Lesson 3.1 is only a front-gate latch — the 6 layers protecting a team API</h3>
<p>Think of your clinic booking backend like an apartment building. Checking whether someone has a valid keycard at the front gate is <strong>authentication</strong> (proving who you are). Checking whether that person is a tenant or building manager is <strong>role-based authorization</strong>. Checking whether the keycard opens <em>room 302 and not room 305</em> is <strong>ownership verification</strong>. In <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-3-1-auth-jwt">Lesson 3.1</a>, the starter code issued a single 7-day JWT and checked only one role string. That works for a 10-minute classroom exercise, but in a 4-iteration team project it leaves four dangerous gaps:</p>
<ul>
  <li><strong>No way to revoke a stolen token:</strong> if a user's laptop is stolen or an admin bans an account, a 7-day stateless JWT stays valid until it expires.</li>
  <li><strong>No ownership guard (IDOR):</strong> Patient A passes <code>requireRole('PATIENT')</code> and then cancels Patient B's medical appointment simply by changing the ID in the URL.</li>
  <li><strong>Wide-open doors:</strong> wildcard CORS, unlimited password guesses on <code>/login</code>, and raw objects like <code>{"$ne": ""}</code> reaching Mongoose queries.</li>
  <li><strong>Team-level leaks:</strong> one teammate commits <code>.env</code> to GitLab, or an unhandled error returns a full stack trace with internal file paths to the browser.</li>
</ul>
<p>Instead of scattering ad-hoc <code>if</code> statements inside every controller written by five different teammates, your team defines one shared 6-layer pipeline that every request passes through in order:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Perimeter</span><span class="lz-v"><strong>CORS whitelist &amp; body size limit</strong> (<code>100kb</code>): reject unknown browser origins and oversized JSON payloads before parsing logic runs.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Traffic</span><span class="lz-v"><strong>Login rate limiter</strong>: cap repeated failed login attempts per IP/email and return <code>429 Too Many Requests</code> with <code>Retry-After</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Input Guard</span><span class="lz-v"><strong>NoSQL operator filter &amp; type checks</strong>: block keys starting with <code>$</code> or containing <code>.</code> before they ever reach MongoDB queries.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Authentication</span><span class="lz-v"><strong><code>requireAuth</code></strong>: verify the short-lived Access Token signature and expiry; reject missing/invalid/expired tokens with <code>401</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Authorization</span><span class="lz-v"><strong><code>requireRole</code> + Ownership Guard</strong>: enforce role rules and check <code>resource.patientId === req.user.id</code>; reject violations with <code>403</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 6 · Safe Errors</span><span class="lz-v"><strong>Central error handler</strong>: log full <code>err.stack</code> on the server only, and send a clean uniform JSON error to the client.</span></div>
</div>

<h3>2. Password hashing with bcrypt: salt, cost factor and why SHA-256 is the wrong tool</h3>
<p>Imagine a smoothie blender: you can blend strawberries into a puree, but nobody can reverse the puree back into whole strawberries. A cryptographic <strong>hash</strong> is a one-way mathematical blender. However, a fast hash like MD5 or SHA-256 is designed for speed — modern GPUs can test billions of guesses per second if your database ever leaks. Even worse, without a unique random string mixed in, two users who both pick <code>Clinic@2026!</code> would produce the exact same hash, letting an attacker crack thousands of accounts at once using precomputed lookup tables (<strong>rainbow tables</strong>).</p>
<p><strong>bcrypt</strong> — published by Niels Provos and David Mazières in 1999 — solves both problems in one standard format:</p>
<ul>
  <li><strong>Random salt (128-bit):</strong> <code>bcrypt.hash(password, 10)</code> automatically generates a fresh random salt for every single user and embeds that salt inside the output string. Two identical passwords always produce two completely different hashes.</li>
  <li><strong>Tunable cost factor (work factor):</strong> the number <code>10</code> (or <code>12</code>) means <code>2^cost</code> key-expansion rounds. Increasing cost from <code>10</code> to <code>11</code> doubles the computation time. To a legitimate user logging in once, a fraction of a second is invisible; to an attacker trying millions of guesses offline, that deliberate slowness makes brute-force infeasible.</li>
</ul>
<p>Anatomy of a real bcrypt hash string: <code>&#36;2b&#36;10&#36;&lt;22-char salt&gt;&lt;31-char hash&gt;</code> — where <code>2b</code> is the bcrypt algorithm revision, <code>10</code> is the cost factor, and the salt is stored right alongside the digest so <code>bcrypt.compare(plain, hash)</code> knows which salt and cost to reuse.</p>
<p>For a team Node.js codebase, enforce three non-negotiable rules in code review:</p>
<ol>
  <li><strong>Always use async <code>await bcrypt.hash()</code> and <code>await bcrypt.compare()</code>:</strong> never call <code>hashSync</code> or <code>compareSync</code> inside an Express route, because bcrypt intentionally burns CPU and a synchronous call freezes Node's single-threaded event loop for every other user on the server.</li>
  <li><strong>Hide <code>passwordHash</code> at the schema level:</strong> set <code>select: false</code> on <code>passwordHash</code> in your Mongoose User schema (from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a>), and explicitly opt in with <code>.select('+passwordHash')</code> only inside the login service.</li>
  <li><strong>Return one generic login error — and equalize timing:</strong> whether the email does not exist or the password is wrong, always reply <code>401</code> with the same message (<code>"Email hoac mat khau khong dung"</code>) so attackers cannot probe which emails are registered (<strong>Account Enumeration</strong>). However, if your code skips <code>bcrypt.compare()</code> when the email is missing, non-existent emails respond in ~1 ms while existing emails take ~50–100 ms — leaking valid accounts via response time (a <strong>timing attack</strong>). To close that gap, always run <code>await bcrypt.compare(password, dummyHash)</code> against a fixed dummy bcrypt hash when no user is found (as implemented in <code>app.mjs</code> below).</li>
</ol>
<p>To go even deeper on offline cracking and tuning hash cost by measurement, see <a href="/courses/authentication/learn?lessonSlug=auth-2-1-da-co-csdl">Authentication Lesson 2.1</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-8-1-mat-khau-va-bam">Node.js Lesson 8.1</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — bcrypt silently truncates passwords at 72 bytes, and <code>hashSync</code> stalls the whole server.</strong> OpenBSD bcrypt only reads the first 72 bytes of UTF-8 input: two 80-character passwords sharing the same first 72 bytes will compare as <code>true</code> (verified live in Demo 1 below). Validate password length cleanly using <code>Buffer.byteLength(password, 'utf8')</code> (8–72 bytes, because Vietnamese accents and emojis take 2–4 bytes per character) and never use <code>bcrypt.hashSync</code> in request handlers.</p></div>

<h4>Putting all three rules together in Mongoose: <code>select: false</code>, <code>/register</code> (8–72 byte check &amp; anti-mass-assignment) and <code>/login</code></h4>
<p>Our in-process demo uses an in-memory <code>Map</code> so it runs without a MongoDB server. When wiring MongoDB/Mongoose into your team repo, use this exact pattern — notice three critical details: <code>passwordHash</code> has <code>select: false</code>, <code>/register</code> checks <code>Buffer.byteLength</code> and <strong>hardcodes <code>role: 'PATIENT'</code></strong> (never copying <code>req.body.role</code>, which prevents the very common <strong>Mass Assignment</strong> bug where a user registers with <code>{"role": "ADMIN"}</code>), and <code>/login</code> opts back in with <code>.select('+passwordHash')</code> plus a dummy hash:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative Mongoose + Express snippet for your team repo (not executed in-process)</span>
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { AppError } from './errors.mjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false }, <span class="tok-comment">// hidden from all queries by default</span>
  role: { type: String, enum: ['PATIENT', 'DOCTOR', 'RECEPTIONIST', 'ADMIN'], default: 'PATIENT' }
});
const User = mongoose.model('User', userSchema);
const DUMMY_HASH = await bcrypt.hash('dummy-timing-guard-clinicbook', 10);

app.post('/api/v1/auth/register', async (req, res) =&gt; {
  const { name, email, password } = req.body || {};
  if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
    throw new AppError(400, 'INVALID_INPUT', 'Ten, email va mat khau phai la chuoi ky tu');
  }
  <span class="tok-comment">// Validate UTF-8 byte length (8-72 bytes) to stay within bcrypt's 72-byte boundary</span>
  const byteLen = Buffer.byteLength(password, 'utf8');
  if (byteLen &lt; 8 || byteLen &gt; 72) {
    throw new AppError(400, 'INVALID_PASSWORD_LENGTH', 'Mat khau phai tu 8 den 72 byte (UTF-8)');
  }
  const passwordHash = await bcrypt.hash(password, 10);
  <span class="tok-comment">// NEVER trust req.body.role (blocks Mass Assignment to ADMIN)</span>
  const created = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash,
    role: 'PATIENT'
  });
  return res.status(201).json({
    success: true,
    data: { id: created.id, name: created.name, email: created.email, role: created.role }
  });
});

app.post('/api/v1/auth/login', async (req, res) =&gt; {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new AppError(400, 'INVALID_CREDENTIALS_FORMAT', 'Email va mat khau phai la chuoi ky tu');
  }
  <span class="tok-comment">// Explicitly opt in to passwordHash ONLY during login</span>
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  const passwordMatches = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || !passwordMatches) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Email hoac mat khau khong dung');
  }
  <span class="tok-comment">// Issue access + refresh tokens here...</span>
});</code></pre>

<h3>3. Inside a JWT: three Base64URL parts, signing vs verifying, expiry and forbidden payload data</h3>
<p>Think of a <strong>JSON Web Token (JWT)</strong> — standardized in RFC 7519 (May 2015) — as a <strong>conference badge with a holographic stamp</strong>. Anyone standing next to you can read the name and ticket tier printed on the front of the badge. What they <em>cannot</em> do is cross out <code>PATIENT</code>, write <code>ADMIN</code>, and forge the organizer's holographic stamp without possessing the secret stamping machine.</p>
<p>Every compact JWT has three parts separated by dots (<code>Header.Payload.Signature</code>):</p>
<table>
  <thead>
    <tr><th>Part</th><th>Encoding</th><th>What it holds</th><th>Can the client read it?</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Header</strong></td><td>Base64URL</td><td>Algorithm &amp; token type, e.g. <code>{"alg":"HS256","typ":"JWT"}</code></td><td>Yes — plain JSON</td></tr>
    <tr><td><strong>Payload</strong></td><td>Base64URL</td><td>Claims: <code>sub</code> (user ID), <code>role</code>, <code>iat</code> (issued at), <code>exp</code> (expires at)</td><td>Yes — <strong>NOT encrypted!</strong></td></tr>
    <tr><td><strong>Signature</strong></td><td>HMAC-SHA256</td><td><code>HMACSHA256(base64url(header) + "." + base64url(payload), JWT_SECRET)</code> — signed over the Base64URL-encoded header and payload strings</td><td>Verified only by the server holding <code>JWT_SECRET</code></td></tr>
  </tbody>
</table>
<ul>
  <li><strong>Base64URL:</strong> a URL-safe text encoding (using <code>A–Z</code>, <code>a–z</code>, <code>0–9</code>, <code>-</code>, <code>_</code> without <code>+</code>, <code>/</code>, or <code>=</code> padding) so JSON fits cleanly inside HTTP headers; anyone can decode it instantly — it is <em>not</em> encryption.</li>
  <li><strong>HMAC (Hash-based Message Authentication Code):</strong> a cryptographic seal that combines a hash function (SHA-256) with a shared secret key (<code>JWT_SECRET</code>) so only the server holding the key can create or verify a valid signature.</li>
</ul>
<p>Because Base64URL is just text encoding (not encryption), <strong>never put sensitive data inside a JWT payload</strong>: no passwords, no national ID numbers, no phone numbers, no medical diagnoses, and no huge arrays that bloat every HTTP header. Put only minimal identity claims (<code>sub</code> and <code>role</code>). When verifying on the server, enforce two rules:</p>
<ul>
  <li><strong>Pin the allowed algorithm:</strong> always call <code>jwt.verify(token, secret, { algorithms: ['HS256'] })</code>. Without pinning, vulnerable token libraries or misconfigured code can be tricked by an attacker changing the header to <code>"alg": "none"</code>.</li>
  <li><strong>Never write a fallback secret in code:</strong> writing <code>process.env.JWT_SECRET || 'secret123'</code> means an accidentally missing environment variable in production silently signs every token with a publicly known word. Instead, fail fast at startup if <code>JWT_SECRET</code> is missing or shorter than 32 characters (see <code>server.mjs</code> below).</li>
</ul>
<p>Let us run <strong>Demo 1</strong> (<code>chay/wdp301-d3-2-bao-mat-api/01-bcrypt-va-giai-phau-jwt.mjs</code>) live with Node.js, <code>bcrypt 6.0.0</code>, and <code>jsonwebtoken 9.0.3</code> to witness salt randomness, the 72-byte trap, Base64URL decoding without a secret, signature tampering, and expiry:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d3-2-bao-mat-api/01-bcrypt-va-giai-phau-jwt.mjs</span>
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const plain = 'Clinic@2026!';

<span class="tok-comment">// 1. bcrypt: same password hashed twice produces two distinct hashes thanks to random salt</span>
const hash1 = await bcrypt.hash(plain, 10);
const hash2 = await bcrypt.hash(plain, 10);

console.log('=== 1. BCRYPT: SALT, COST VA GIOI HAN 72 BYTE ===');
console.log('hash1:', hash1);
console.log('hash2:', hash2);
console.log('hash1 === hash2:', hash1 === hash2);
console.log('cost factor (getRounds):', bcrypt.getRounds(hash1));
console.log('compare dung mat khau:', await bcrypt.compare(plain, hash1));
console.log('compare sai mat khau:', await bcrypt.compare('WrongPass!1', hash1));

<span class="tok-comment">// Demonstrate the 72-byte truncation boundary in bcrypt</span>
const prefix72 = 'a'.repeat(72);
const longHash = await bcrypt.hash(prefix72 + '_SECRET_A', 8);
console.log('bay 72 byte (khac ky tu thu 73):', await bcrypt.compare(prefix72 + '_SECRET_B', longHash));

<span class="tok-comment">// 2. JWT: 3 Base64URL parts, readable payload, tamper detection and expiry</span>
console.log('&#92;n=== 2. JWT: GIAI PHAU, GIA MAO VA HET HAN ===');
const secret = 'demo-only-32-byte-secret-key-clinicbook-g03';
const token = jwt.sign({ sub: 'u-an', role: 'PATIENT' }, secret, { algorithm: 'HS256', expiresIn: '15m' });
const [rawHeader, rawPayload, rawSig] = token.split('.');

console.log('so phan cua JWT:', token.split('.').length);
console.log('header (giai ma khong can secret):', Buffer.from(rawHeader, 'base64url').toString('utf8'));
console.log('payload (giai ma khong can secret):', Buffer.from(rawPayload, 'base64url').toString('utf8'));
console.log('do dai chu ky:', rawSig.length);

<span class="tok-comment">// Tamper payload role PATIENT -&gt; ADMIN while reusing the old signature</span>
const forgedPayload = Buffer.from(
  JSON.stringify({ sub: 'u-an', role: 'ADMIN', iat: 1700000000, exp: 1999999999 })
).toString('base64url');
const forgedToken = &#96;&#36;{rawHeader}.&#36;{forgedPayload}.&#36;{rawSig}&#96;;

try {
  jwt.verify(forgedToken, secret, { algorithms: ['HS256'] });
} catch (err) {
  console.log('kiem tra token gia mao:', &#96;&#36;{err.name}: &#36;{err.message}&#96;);
}

<span class="tok-comment">// Verify an expired token</span>
const expiredToken = jwt.sign(
  { sub: 'u-an', role: 'PATIENT', exp: Math.floor(Date.now() / 1000) - 30 },
  secret,
  { algorithm: 'HS256' }
);

try {
  jwt.verify(expiredToken, secret, { algorithms: ['HS256'] });
} catch (err) {
  console.log('kiem tra token het han:', &#96;&#36;{err.name}: &#36;{err.message}&#96;);
}</code></pre>
<div class="out">=== 1. BCRYPT: SALT, COST VA GIOI HAN 72 BYTE ===
hash1: &#36;2b&#36;10&#36;BNfLDKITv2hSaAahm8hYRuftBN.6M3fkhzgjCWtrZdBTH2awrREAG
hash2: &#36;2b&#36;10&#36;g3KS9rf09y6cUwSn7rRUeuJ0LCfPMKQ1mt0w/i0UG/qDae5D0eWs2
hash1 === hash2: false
cost factor (getRounds): 10
compare dung mat khau: true
compare sai mat khau: false
bay 72 byte (khac ky tu thu 73): true

=== 2. JWT: GIAI PHAU, GIA MAO VA HET HAN ===
so phan cua JWT: 3
header (giai ma khong can secret): {"alg":"HS256","typ":"JWT"}
payload (giai ma khong can secret): {"sub":"u-an","role":"PATIENT","iat":1796598092,"exp":1796598992}
do dai chu ky: 43
kiem tra token gia mao: JsonWebTokenError: invalid signature
kiem tra token het han: TokenExpiredError: jwt expired</div>

<p>Read every line of that real output: the same password hashed twice produced two completely different strings; changing character 73 still matched <code>true</code> because bcrypt stops at byte 72; <code>Buffer.from(rawPayload, 'base64url')</code> exposed the full JSON payload without knowing the secret; and tampering with <code>role</code> immediately failed with <code>JsonWebTokenError: invalid signature</code>. For hands-on deep dives on JWT internals and <code>alg</code> attacks, see <a href="/courses/authentication/learn?lessonSlug=auth-4-1-giai-ma-bang-tay">Authentication Lesson 4.1</a>.</p>

<h3>4. Access token + Refresh token: session lifecycle and where to store them on the client</h3>
<p>What if your team copies a single <code>expiresIn: '7d'</code> JWT into production? Suppose a clinic receptionist logs in on a shared front-desk computer and forgets to log out — or an attacker steals the token. Because a stateless JWT is self-contained, deleting it from the browser does <strong>not</strong> stop anyone who already copied the string. That stolen token remains valid for the rest of the 7 days.</p>
<p>The industry pattern splits the job into <strong>two tokens</strong> — think of a <strong>15-minute amusement park wristband</strong> paired with a <strong>season pass locked in a safe</strong>:</p>
<ul>
  <li><strong>Access Token (short-lived, e.g. 15 minutes):</strong> a signed JWT sent in <code>Authorization: Bearer &lt;token&gt;</code> on every API request. It is fast and stateless. Even if leaked, its blast radius is tiny.</li>
  <li><strong>Refresh Token (longer-lived, e.g. 7 days):</strong> a cryptographically random opaque string (<code>crypto.randomBytes(32)</code>) sent <em>only</em> to <code>/api/v1/auth/refresh</code>. On the server, you store its <strong>SHA-256 hash</strong> in MongoDB (a <code>refresh_tokens</code> collection with <code>userId</code>, <code>status</code>, <code>expiresAt</code>) — never the raw token — so even a database read leak cannot forge live sessions.</li>
  <li><strong>Refresh Token Rotation &amp; Reuse Detection:</strong> every time the client calls <code>/refresh</code>, the server marks the old refresh token as <code>ROTATED</code> and issues a brand-new pair. If anyone later presents an already-rotated token, that proves either the attacker or the victim reused a stolen copy — so the server immediately marks <strong>all active sessions for that user</strong> as <code>REVOKED</code>, forcing a clean re-login.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Login</span><span class="lz-d">Verify bcrypt hash. Issue 15-min Access Token (JSON body) + 7-day Refresh Token (HttpOnly cookie) and store SHA-256 hash in DB.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Call API</span><span class="lz-d">Frontend sends <code>Authorization: Bearer &lt;accessToken&gt;</code>. Middleware verifies signature without hitting the DB.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">401 Expired</span><span class="lz-d">After 15 min, API returns <code>401 TOKEN_EXPIRED</code>. Frontend API interceptor calls <code>POST /auth/refresh</code> automatically (covered in Lesson 4.3).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Rotate or Revoke</span><span class="lz-d">Valid refresh cookie rotates to a new pair. Reusing an old cookie triggers <code>401 REFRESH_TOKEN_REUSED</code> and revokes all user sessions.</span></div>
</div>

<div class="callout warn"><strong>Watch out for concurrent <code>/refresh</code> requests (accidental logouts):</strong> If a legitimate user has two browser tabs open — or React StrictMode triggers an effect twice in development — two requests may call <code>POST /api/v1/auth/refresh</code> at almost the same millisecond with the same cookie. Request #1 rotates the token to <code>ROTATED</code>, and Request #2 arrives a moment later, triggering false-positive reuse detection that revokes the entire session! Fix this with two complementary safeguards: (1) on the <strong>client</strong>, enforce <strong>single-flight refresh</strong> (share one in-flight refresh Promise so only one <code>/refresh</code> request runs at a time, covered in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Lesson 4.3</a>), and/or (2) on the <strong>server</strong>, allow a brief <strong>grace period</strong> (e.g. 5–10 seconds after rotation) before treating a replayed rotated token as theft.</div>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d3-2-bao-mat-api-a1.webp" alt="Illustration of layered API security: a client holding a short-lived access key and a vault-protected refresh cookie passes sequentially through authentication, role check, and ownership verification gates that allow access to one's own record while blocking IDOR attempts on another user's record"></p>

<h4>Where should the React client store tokens? (HttpOnly Cookie vs localStorage trade-offs)</h4>
<p>Lecturers and OJT interviewers love asking this question because there is no magic zero-trade-off option — every choice trades one risk against another:</p>
<table>
  <thead>
    <tr><th>Storage option</th><th>If an XSS bug exists (malicious JS runs)</th><th>CSRF risk (forged cross-site request)</th><th>Recommended use in WDP301</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>localStorage</code></strong></td><td><strong>High risk:</strong> any injected script can call <code>localStorage.getItem('token')</code> and exfiltrate the token forever.</td><td>Low (browser never attaches <code>localStorage</code> automatically).</td><td>Avoid for long-lived refresh tokens. Only acceptable in quick prototypes if you explain the XSS trade-off clearly.</td></tr>
    <tr><td><strong><code>HttpOnly</code> Cookie</strong> (<code>Secure</code>, <code>SameSite=Strict</code> or <code>Lax</code>, <code>Path=/api/v1/auth</code>)</td><td><strong>Protected from theft:</strong> JavaScript cannot read <code>document.cookie</code> for an <code>HttpOnly</code> cookie.</td><td><strong>Must defend:</strong> browser auto-sends cookies on matching requests → use <code>SameSite=Strict/Lax</code> + strict CORS whitelist (+ CSRF token if cross-site).</td><td><strong>Best home for the Refresh Token</strong> in web apps.</td></tr>
    <tr><td><strong>In-memory JS variable (React state/module) + HttpOnly Refresh Cookie</strong></td><td>Access token lives only in RAM for ≤15 min (disappears on tab close); refresh token stays sealed in <code>HttpOnly</code> cookie.</td><td>Minimal: API calls still require explicit <code>Authorization: Bearer</code> header, while <code>/refresh</code> is guarded by <code>SameSite</code> + CORS.</td><td><strong>Gold standard for MERN SPA</strong> (pairs directly with the Axios/fetch interceptor in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Lesson 4.3</a>).</td></tr>
  </tbody>
</table>

<h4>Quick decoder: XSS, CSRF, SameSite and "Cross-Origin" vs "Cross-Site"</h4>
<ul>
  <li><strong>XSS (Cross-Site Scripting):</strong> an attacker sneaks malicious JavaScript into your web page (for example via unsanitized user HTML or a compromised npm package); that script executes inside the victim's browser and can steal anything stored in <code>localStorage</code>.</li>
  <li><strong>CSRF (Cross-Site Request Forgery):</strong> imagine you stay logged into your bank in Tab 1; in Tab 2 you open a shady giveaway page whose hidden form silently posts a transfer request to your bank — because browsers auto-attach cookies to matching domains, the bank mistakes the forged request for your own click.</li>
  <li><strong><code>SameSite</code> cookie attribute:</strong> tells the browser when to withhold cookies on cross-site requests — <code>Strict</code> never sends the cookie from another site, <code>Lax</code> sends it only on safe top-level navigations (like clicking a link), and <code>None</code> sends it everywhere (must pair with <code>Secure</code>).</li>
  <li><strong>Origin vs Site:</strong> an <strong>origin</strong> is the exact trio <code>scheme + host + port</code> (checked by <strong>CORS</strong>), whereas a <strong>site</strong> is only <code>scheme + registrable domain</code> (checked by <strong><code>SameSite</code></strong>). Beginners often assume <code>localhost:5173</code> and <code>localhost:5000</code> are "cross-site" — they are actually <strong>same-site, cross-origin</strong>:</li>
</ul>
<table>
  <thead>
    <tr><th>Frontend URL</th><th>Backend API URL</th><th>Origin relation (CORS)</th><th>Site relation (<code>SameSite</code> cookie)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>http://localhost:5173</code></td><td><code>http://localhost:5000</code></td><td><strong>Cross-origin</strong> (different port → CORS applies)</td><td><strong>Same-site</strong> (both <code>localhost</code> → <code>SameSite=Strict/Lax</code> cookie IS sent)</td></tr>
    <tr><td><code>https://app.cuongthai.com</code></td><td><code>https://api.cuongthai.com</code></td><td><strong>Cross-origin</strong> (different subdomain → CORS applies)</td><td><strong>Same-site</strong> (same domain <code>cuongthai.com</code> → <code>SameSite=Strict/Lax</code> cookie IS sent)</td></tr>
    <tr><td><code>https://app.cuongthai.com</code></td><td><code>https://api.other.com</code></td><td><strong>Cross-origin</strong> (CORS applies)</td><td><strong>Cross-site</strong> (different domain → <code>SameSite=Strict/Lax</code> BLOCKS the cookie)</td></tr>
  </tbody>
</table>
<p><em>Mobile note:</em> React Native apps do not run inside a browser cookie jar — in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Lesson 5.3</a>, you will store refresh tokens in encrypted device storage (such as Expo <code>SecureStore</code> / Keychain / Keystore) instead of plain <code>AsyncStorage</code>. For deep dives on token storage and rotation races, see <a href="/courses/authentication/learn?lessonSlug=auth-4-5-cat-token-o-dau">Authentication Lesson 4.5</a>, <a href="/courses/authentication/learn?lessonSlug=auth-5-1-hai-token">Lesson 5.1</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-8-2-jwt-access-refresh">Node.js Lesson 8.2</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — putting a 30-day JWT in <code>localStorage</code> and storing raw refresh tokens in MongoDB.</strong> If one teammate uses <code>dangerouslySetInnerHTML</code> or installs a compromised npm package, an XSS payload reads <code>localStorage</code> in one line and owns the user's account for a month. Worse, storing unhashed refresh tokens in MongoDB means any leaked database backup immediately grants active logins to every account. Always store <code>sha256(refreshToken)</code> in DB and seal the cookie with <code>HttpOnly; SameSite=Strict; Path=/api/v1/auth</code> (plus <code>Secure</code> over HTTPS).</p></div>

<h3>5. Three guards on every route: requireAuth, requireRole and Ownership checks (anti-IDOR)</h3>
<p>One of the fastest ways to lose points during a WDP301 defense is mixing up <strong>401</strong> and <strong>403</strong> — or forgetting to check who <em>owns</em> a record:</p>
<ul>
  <li><strong><code>401 Unauthorized</code> (Unauthenticated):</strong> "I do not know who you are." Returned when the <code>Authorization</code> header is missing, malformed, tampered with, or expired.</li>
  <li><strong><code>403 Forbidden</code> (Unauthorized):</strong> "I know exactly who you are, and you are not allowed to do this." Returned when the user's role is not permitted <em>or</em> when the user tries to touch another user's resource.</li>
</ul>
<p><strong>What is IDOR (Insecure Direct Object Reference)?</strong> Imagine Patient An (<code>u-an</code>, role <code>PATIENT</code>) logs into ClinicBook legitimately. An opens his own appointment at <code>GET /api/v1/appointments/apt-1</code>. Curious, An edits the URL in Postman or DevTools to <code>GET /api/v1/appointments/apt-2</code> — or sends <code>PATCH /api/v1/appointments/apt-2/cancel</code> — where <code>apt-2</code> belongs to Patient Binh (<code>u-binh</code>). If your Express route only checks <code>requireAuth</code> and <code>requireRole('PATIENT')</code>, both checks pass! An just read another patient's private medical note and cancelled their appointment.</p>
<p><strong>Two golden anti-IDOR rules for the entire team:</strong></p>
<ol>
  <li><strong>Check ownership against <code>req.user.id</code>:</strong> after fetching the document by ID, explicitly verify <code>appointment.patientId === req.user.id</code> (or allow explicit staff roles like <code>RECEPTIONIST</code> / <code>ADMIN</code>, or the assigned <code>DOCTOR</code>). Never trust that "having role PATIENT" means "owning this appointment".</li>
  <li><strong>Never trust identity or privilege fields from <code>req.body</code>:</strong> when creating an appointment (<code>POST /api/v1/appointments</code>), always set <code>patientId: req.user.id</code> from the verified JWT — never from <code>req.body.patientId</code>, otherwise an attacker can book fake appointments under someone else's account. Likewise, on <code>POST /api/v1/auth/register</code>, always assign <code>role: 'PATIENT'</code> on the server and ignore <code>req.body.role</code> (anti-Mass Assignment).</li>
</ol>
<p>Here is the completed access-control matrix for ClinicBook's <code>appointments</code> module (fulfilling the target design table promised in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>):</p>

<table>
  <thead>
    <tr><th>Endpoint</th><th><code>requireAuth</code></th><th><code>requireRole</code></th><th>Ownership rule (anti-IDOR)</th><th>Error on violation</th></tr>
  </thead>
  <tbody>
    <tr><td><code>GET /api/v1/appointments/:id</code></td><td>Required</td><td>Any logged-in role</td><td><code>apt.patientId === req.user.id</code> OR assigned <code>DOCTOR</code> OR <code>RECEPTIONIST</code>/<code>ADMIN</code></td><td><code>401</code> / <code>403</code> / <code>404</code></td></tr>
    <tr><td><code>PATCH /api/v1/appointments/:id/cancel</code></td><td>Required</td><td><code>PATIENT</code> or <code>ADMIN</code></td><td><code>apt.patientId === req.user.id</code> OR <code>ADMIN</code></td><td><code>401</code> / <code>403</code> / <code>404</code></td></tr>
    <tr><td><code>PATCH /api/v1/appointments/:id/confirm</code></td><td>Required</td><td><code>RECEPTIONIST</code>, <code>ADMIN</code></td><td>Clinic staff only (patients blocked at role layer)</td><td><code>401</code> / <code>403</code> / <code>404</code></td></tr>
    <tr><td><code>DELETE /api/v1/appointments/:id</code> <em>(target design — not yet implemented in demo <code>app.mjs</code>)</em></td><td>Required</td><td><code>ADMIN</code> only</td><td>System administrator only</td><td><code>401</code> / <code>403</code> / <code>404</code></td></tr>
  </tbody>
</table>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Missing / invalid / expired Bearer token → 401</div><div class="lz-nsub">Stopped inside <code>requireAuth</code> before touching any role or database query.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Valid token, wrong role → 403 FORBIDDEN_ROLE</div><div class="lz-nsub">Stopped inside <code>requireRole('RECEPTIONIST', 'ADMIN')</code> when a <code>PATIENT</code> tries to confirm bookings.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Record ID does not exist → 404 RESOURCE_NOT_FOUND (403 vs 404: IDOR vs ID Enumeration)</div><div class="lz-nsub"><strong>IDOR</strong> means actually reading or modifying another user's record, whereas <strong>ID Enumeration</strong> means probing whether an ID exists in the database. Returning <code>403</code> stops IDOR, yet it still reveals that the ID exists — while returning <code>404</code> hides even its existence. For sensitive data like medical records in production, prefer <code>404</code>; in our WDP301 demo, we return <code>403 FORBIDDEN_OWNER</code> so you can visibly verify the ownership guard during review.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Valid token, wrong owner → 403 FORBIDDEN_OWNER · Owner matches → 200 OK</div><div class="lz-nsub">Explicitly compares <code>apt.patientId === req.user.id</code> so IDOR is impossible.</div></div></div>
</div>
<p>Want to go further into RBAC, ABAC, and centralized authorization policies? See <a href="/courses/nodejs/learn?lessonSlug=nodejs-8-3-requireauth-phan-quyen">Node.js Lesson 8.3</a> and <a href="/courses/authentication/learn?lessonSlug=auth-9-1-phan-quyen-la-gi">Authentication Lesson 9.1</a>.</p>

<h3>6. Running Express 5 live in-process: login, refresh rotation, 401 vs 403 and blocking IDOR</h3>
<p>Just as in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>, we cleanly separate the Express app factory (<code>app.mjs</code>), auth helpers (<code>auth.mjs</code>), security middlewares (<code>security.mjs</code>), and the listening server entrypoint (<code>server.mjs</code>). That separation lets us test the full Express 5 middleware chain deterministically in-process without binding a port — and on your laptop, running <code>node server.mjs</code> and calling it with <code>curl</code> or Postman produces the exact same HTTP statuses and JSON bodies.</p>
<p>First, look at the reusable auth middleware module (<code>chay/wdp301-d3-2-bao-mat-api/auth.mjs</code>) that every teammate imports on their routes:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d3-2-bao-mat-api/auth.mjs</span>
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { AppError } from './errors.mjs';

export function signAccessToken(user, secret, expiresIn = '15m') {
  return jwt.sign(
    { sub: user.id, role: user.role },
    secret,
    { algorithm: 'HS256', expiresIn }
  );
}

export function generateRefreshToken() {
  return crypto.randomBytes(32).toString('base64url');
}

export function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function createRequireAuth(jwtSecret) {
  return function requireAuth(req, _res, next) {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return next(new AppError(401, 'MISSING_TOKEN', 'Vui long dang nhap de tiep tuc'));
    }
    const token = header.slice(7).trim();
    try {
      const payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
      req.user = { id: payload.sub, role: payload.role };
      return next();
    } catch (err) {
      if (err instanceof jwt.TokenExpiredError) {
        return next(new AppError(401, 'TOKEN_EXPIRED', 'Phien dang nhap da het han, hay lam moi token'));
      }
      return next(new AppError(401, 'INVALID_TOKEN', 'Token xac thuc khong hop le'));
    }
  };
}

export function requireRole(...allowedRoles) {
  return function checkRole(req, _res, next) {
    if (!req.user) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Chua xac thuc nguoi dung'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError(403, 'FORBIDDEN_ROLE', 'Ban khong co vai tro phu hop cho thao tac nay'));
    }
    return next();
  };
}</code></pre>

<p>Next, inspect the ownership and refresh-rotation routes inside <code>chay/wdp301-d3-2-bao-mat-api/app.mjs</code> (backed by in-memory Maps for deterministic testing without a MongoDB server; in production, swap those Maps for your Mongoose repositories from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/wdp301-d3-2-bao-mat-api/app.mjs (Express 5 auto-forwards async throws)</span>
app.post('/api/v1/auth/refresh', (req, res) =&gt; {
  const cookies = parseCookies(req.headers.cookie);
  const rawRefresh = cookies.refreshToken;
  if (!rawRefresh) throw new AppError(401, 'MISSING_REFRESH_TOKEN', 'Thieu refresh token');

  const session = refreshSessions.get(hashToken(rawRefresh));
  if (!session || Date.now() &gt; session.expiresAt) {
    throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token khong hop le hoac da het han');
  }
  if (session.status === 'ROTATED') {
    <span class="tok-comment">// Reuse of an already-rotated token -&gt; revoke ALL active sessions for this user</span>
    for (const s of refreshSessions.values()) {
      if (s.userId === session.userId &amp;&amp; s.status === 'ACTIVE') s.status = 'REVOKED';
    }
    throw new AppError(401, 'REFRESH_TOKEN_REUSED', 'Phat hien tai dung token cu, da thu hoi toan bo phien dang nhap');
  }
  if (session.status === 'REVOKED') {
    throw new AppError(401, 'REFRESH_TOKEN_REVOKED', 'Phien dang nhap nay da bi thu hoi, vui long dang nhap lai');
  }

  session.status = 'ROTATED';
  const nextRawRefresh = generateRefreshToken();
  refreshSessions.set(hashToken(nextRawRefresh), {
    userId: session.userId, email: session.email, role: session.role,
    status: 'ACTIVE', expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000
  });
  const accessToken = signAccessToken({ id: session.userId, role: session.role }, jwtSecret, '15m');
  setRefreshCookie(res, nextRawRefresh);
  return res.status(200).json({ success: true, data: { accessToken } });
});

<span class="tok-comment">// Cancel appointment: PATIENT or ADMIN role, and if PATIENT must be owner (anti-IDOR)</span>
app.patch('/api/v1/appointments/:id/cancel', requireAuth, requireRole('PATIENT', 'ADMIN'), (req, res) =&gt; {
  const apt = appointments.get(req.params.id);
  if (!apt) throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Khong tim thay lich hen');
  if (apt.patientId !== req.user.id &amp;&amp; req.user.role !== 'ADMIN') {
    throw new AppError(403, 'FORBIDDEN_OWNER', 'Ban chi duoc huy lich hen cua chinh minh');
  }
  apt.status = 'CANCELLED';
  return res.status(200).json({ success: true, data: apt });
});

<span class="tok-comment">// Confirm appointment: RECEPTIONIST or ADMIN only (role guard)</span>
app.patch('/api/v1/appointments/:id/confirm', requireAuth, requireRole('RECEPTIONIST', 'ADMIN'), (req, res) =&gt; {
  const apt = appointments.get(req.params.id);
  if (!apt) throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Khong tim thay lich hen');
  apt.status = 'CONFIRMED';
  return res.status(200).json({ success: true, data: apt });
});</code></pre>

<p>Now run <strong>Demo 2</strong> (<code>node chay/wdp301-d3-2-bao-mat-api/02-luong-auth-va-chan-idor.mjs</code>) and verify every single scenario — wrong password, missing/invalid/expired token (<code>401</code>), wrong role (<code>403</code>), IDOR read &amp; cancel blocked (<code>403</code>), and refresh token reuse revoking the entire session family:</p>

<div class="out">1) Dang nhap sai mat khau: 401 INVALID_CREDENTIALS - Email hoac mat khau khong dung
2) Dang nhap An (PATIENT): 200 role= PATIENT
   Set-Cookie flags: refreshToken=&lt;an-bot&gt;; HttpOnly; SameSite=Strict; Path=/api/v1/auth; Max-Age=604800; Secure
3a) Khong gui token: 401 MISSING_TOKEN
3b) Token sai chu ky: 401 INVALID_TOKEN
3c) Token het han: 401 TOKEN_EXPIRED
4a) PATIENT goi /confirm (sai role): 403 FORBIDDEN_ROLE
4b) RECEPTIONIST goi /confirm: 200 status= CONFIRMED
5a) An xem lich cua minh (apt-1): 200 patientId= u-an
5b) IDOR - An xem lich cua Binh (apt-2): 403 FORBIDDEN_OWNER
5c) IDOR - An huy lich cua Binh (apt-2): 403 FORBIDDEN_OWNER
6a) Refresh lan 1 (xoay vong): 200 co accessToken moi= true
6b) Tai dung refresh cookie cu: 401 REFRESH_TOKEN_REUSED
6c) Refresh cookie moi cung bi thu hoi: 401 REFRESH_TOKEN_REVOKED</div>

<p>Notice lines <code>6a</code>, <code>6b</code>, and <code>6c</code>: after An rotated cookie 1 to cookie 2, someone replayed the old cookie 1 (<code>6b</code> → <code>401 REFRESH_TOKEN_REUSED</code>). That single alarm immediately invalidated cookie 2 as well (<code>6c</code> → <code>401 REFRESH_TOKEN_REVOKED</code>) so the attacker is kicked out too.</p>

<h3>7. Proper CORS configuration and Login Rate Limiting</h3>
<h4>CORS (Cross-Origin Resource Sharing) without breaking cookies</h4>
<p>Think of the browser as a strict security guard standing outside your React frontend building (<code>http://localhost:5173</code>). When JavaScript on that page tries to read a response from your Express backend building (<code>http://localhost:5000</code> — a different port means a different <strong>origin</strong>, as shown in the Origin vs Site table in Section 4), the browser blocks JavaScript from reading the response unless the backend explicitly returns an <code>Access-Control-Allow-Origin</code> header approving that frontend origin.</p>
<p>Two mistakes happen in almost every student MERN project:</p>
<ul>
  <li><strong>Writing <code>app.use(cors())</code> with no options:</strong> that sends <code>Access-Control-Allow-Origin: *</code>, allowing any random website on the internet to query your API from a victim's browser.</li>
  <li><strong>Combining <code>origin: '*'</code> with <code>credentials: true</code>:</strong> browsers <strong>forbid</strong> wildcard origins whenever cookies are included! If your Refresh Token lives in an <code>HttpOnly</code> cookie, you <em>must</em> configure an explicit origin whitelist read from <code>process.env.CORS_ORIGINS</code> and enable <code>credentials: true</code>.</li>
</ul>
<div class="note-ct"><strong>Real-world note (cuongthai.com):</strong> In production on <code>cuongthai.com</code>, the Next.js frontend and Node.js/Express backend sit behind an nginx reverse proxy and allow only the site's exact trusted origins — never a wildcard <code>*</code> alongside session cookies.</div>

<h4>Rate limiting login attempts (two layers: stopping brute-force &amp; credential stuffing)</h4>
<p>Without a rate limit on <code>POST /api/v1/auth/login</code>, a simple script can fire thousands of guessed passwords per minute against an admin or demo account — or rotate through thousands of leaked email/password pairs from other sites (<strong>credential stuffing</strong>). Even with bcrypt slowing each hash, an attacker can saturate your server's CPU and knock your whole API offline. To block <em>both</em> attacks cleanly, combine <strong>two independent counters</strong> returning <code>429 Too Many Requests</code> with a <code>Retry-After</code> header:</p>
<ul>
  <li><strong>Per <code>IP + email</code> limit</strong> (e.g. 5 attempts / 15 min): stops targeted brute-force guessing against one account without locking out other users sharing the same campus/office Wi-Fi.</li>
  <li><strong>Independent per-<code>IP</code> limit</strong> (e.g. 20 attempts / 15 min regardless of email): this is the layer that actually stops <strong>credential stuffing</strong>. Without it, rotating to a fresh email on every request gives each email its own clean <code>IP:email</code> counter and slips right past the limiter!</li>
</ul>
<div class="callout warn"><strong>Critical behind nginx or any reverse proxy — configure <code>trust proxy</code> and read <code>req.ip</code>:</strong> When Express runs behind nginx (like on <code>cuongthai.com</code> or a VPS deployment), every incoming TCP connection comes from nginx itself, so <code>req.socket.remoteAddress</code> is always nginx's internal IP (e.g. <code>127.0.0.1</code>)! If your rate limiter keys on <code>req.socket.remoteAddress</code>, two bad things happen immediately: (1) <code>IP:email</code> collapses into locking by <em>email alone</em>, letting any attacker intentionally lock out a victim's account; and (2) the per-IP cap locks out <em>every single user</em> on the website at once. Fix this by setting <code>app.set('trust proxy', 1)</code> (matching the exact number of trusted reverse proxies — never blind <code>true</code> on an internet-exposed Node port) and reading Express's <code>req.ip</code> instead of <code>req.socket.remoteAddress</code>.</div>
<p>In a real team repo, install a mature package like <code>express-rate-limit</code> (with <code>skipSuccessfulRequests: true</code> and a Redis store when running multiple server instances); below is our transparent two-layer implementation in <code>security.mjs</code> so you can see every line of how it works.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d3-2-bao-mat-api/security.mjs</span>
import cors from 'cors';
import { AppError } from './errors.mjs';

function hasDangerousKey(value) {
  if (!value || typeof value !== 'object') return false;
  if (Array.isArray(value)) return value.some(hasDangerousKey);
  for (const key of Object.keys(value)) {
    if (key.startsWith('$') || key.includes('.')) return true;
    if (hasDangerousKey(value[key])) return true;
  }
  return false;
}

export function rejectNoSqlOperators(req, _res, next) {
  if (hasDangerousKey(req.body) || hasDangerousKey(req.query) || hasDangerousKey(req.params)) {
    return next(
      new AppError(400, 'NOSQL_INJECTION_BLOCKED', 'Du lieu chua ky tu truy van khong hop le ($ hoac .)')
    );
  }
  return next();
}

export function createCorsMiddleware(allowedOrigins) {
  const whitelist = new Set(allowedOrigins);
  return cors({
    origin(origin, callback) {
      if (!origin || whitelist.has(origin)) return callback(null, true);
      return callback(new AppError(403, 'CORS_ORIGIN_DENIED', 'Nguon goi API khong nam trong danh sach cho phep'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
  });
}

export function createLoginRateLimiter({
  windowMs = 15 * 60 * 1000,
  maxAttempts = 5,
  maxIpAttempts = 20
} = {}) {
  const byIpAndEmail = new Map();
  const byIpOnly = new Map();

  function consumeBucket(store, key, limit, now) {
    const record = store.get(key);
    if (!record || now &gt; record.resetAt) {
      store.set(key, { count: 1, resetAt: now + windowMs });
      return { blocked: false, retryAfterSec: 0 };
    }
    if (record.count &gt;= limit) {
      const retryAfterSec = Math.max(1, Math.ceil((record.resetAt - now) / 1000));
      return { blocked: true, retryAfterSec };
    }
    record.count += 1;
    return { blocked: false, retryAfterSec: 0 };
  }

  return function loginRateLimiter(req, res, next) {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : 'unknown';
    <span class="tok-comment">// Use req.ip (paired with app.set('trust proxy', 1) behind nginx) instead of raw remoteAddress</span>
    const ip = req.ip || req.socket?.remoteAddress || '127.0.0.1';
    const now = Date.now();

    <span class="tok-comment">// Layer 1: independent per-IP limit (stops credential stuffing across rotating emails)</span>
    const ipCheck = consumeBucket(byIpOnly, ip, maxIpAttempts, now);
    if (ipCheck.blocked) {
      res.setHeader('Retry-After', String(ipCheck.retryAfterSec));
      return next(new AppError(429, 'TOO_MANY_REQUESTS', 'Dia chi IP nay thu dang nhap qua nhieu lan, vui long cho mot lat roi thu lai'));
    }

    <span class="tok-comment">// Layer 2: per IP + email limit (stops targeted brute-force on one account)</span>
    const pairCheck = consumeBucket(byIpAndEmail, &#96;&#36;{ip}:&#36;{email}&#96;, maxAttempts, now);
    if (pairCheck.blocked) {
      res.setHeader('Retry-After', String(pairCheck.retryAfterSec));
      return next(new AppError(429, 'TOO_MANY_REQUESTS', 'Ban thu dang nhap qua nhieu lan, vui long cho mot lat roi thu lai'));
    }
    return next();
  };
}</code></pre>
<p>For deeper coverage of CORS, security headers, CSP, and brute-force defense, see <a href="/courses/nodejs/learn?lessonSlug=nodejs-9-1-header-csp-cors">Node.js Lesson 9.1</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-8-4-cookie-csrf-thu-hoi">Node.js Lesson 8.4</a>.</p>

<h3>8. OWASP Top 10 applied to student MERN projects: 3 deadly mistakes &amp; real-world lessons</h3>
<p>The <strong>OWASP Top 10</strong> (published by the Open Worldwide Application Security Project on <code>owasp.org</code>) catalogues the most critical web application security risks seen in production systems worldwide. Here is how the biggest OWASP categories translate directly into a WDP301 MERN project:</p>
<table>
  <thead>
    <tr><th>OWASP risk category</th><th>How it shows up in a student MERN project</th><th>Concrete fix in this lesson</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Broken Access Control</strong></td><td>Missing <code>requireRole</code>, or checking role without checking ownership (<strong>IDOR</strong>).</td><td><code>requireAuth</code> + <code>requireRole</code> + explicit <code>resource.ownerId === req.user.id</code>.</td></tr>
    <tr><td><strong>Cryptographic Failures</strong></td><td>Plaintext passwords, MD5/SHA-256 passwords, weak/hardcoded <code>JWT_SECRET</code>, sensitive data in JWT payload.</td><td><code>bcrypt</code> (cost ≥ 10), ≥32-char random env secret, minimal JWT claims.</td></tr>
    <tr><td><strong>Injection</strong></td><td>Passing unvalidated <code>req.body</code> objects into <code>User.findOne({ email: req.body.email })</code> → <strong>NoSQL Injection</strong> (<code>$ne</code>, <code>$gt</code>).</td><td>Strict type checks (<code>typeof email === 'string'</code>) + <code>rejectNoSqlOperators</code> middleware.</td></tr>
    <tr><td><strong>Security Misconfiguration</strong></td><td>Committing <code>.env</code> to GitLab, wildcard CORS with cookies, returning raw <code>err.stack</code> in JSON responses.</td><td><code>.gitignore</code> + secret rotation, strict CORS whitelist, central production error handler.</td></tr>
  </tbody>
</table>

<h4>Deep dive into the 3 mistakes student teams hit most often</h4>
<ol>
  <li><strong>Leaking <code>.env</code> to GitLab:</strong> A teammate forgets <code>.gitignore</code> (set up in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Lesson 1.3</a>) and pushes <code>MONGO_URI</code> and <code>JWT_SECRET</code>. <em>Real-world incident:</em> in <strong>2016</strong>, attackers accessed a private GitHub repository belonging to Uber engineers, obtained stored credentials, and used them to access cloud backup data (documented in Uber's official disclosure and the U.S. Federal Trade Commission's 2018 enforcement settlement). Lesson for WDP301: a <strong>private</strong> GitLab repository is <em>never</em> a safe vault for <code>.env</code>! If a secret is ever pushed, deleting it in a later commit does <strong>not</strong> protect you because anyone can read old commits with <code>git log -p</code>. <strong>Rotating the secrets is mandatory</strong> (immediately change MongoDB Atlas password and <code>JWT_SECRET</code>), then untrack the file with <code>git rm --cached .env</code> and verify <code>.gitignore</code> (see <a href="/courses/git/learn?lessonSlug=git-1-5-gitignore">Git Lesson 1.5</a>). Scrubbing the dead file from Git history with <code>git filter-repo</code> or BFG Repo-Cleaner is <strong>optional</strong> — and if you do it, notify your whole team (and lecturer if needed) first because force-pushing rewritten history to a shared branch affects everyone's local branches.</li>
  <li><strong>NoSQL Injection (<code>&#36;ne</code>, <code>&#36;gt</code>, <code>&#36;regex</code>):</strong> Suppose a naive login controller writes <code>User.findOne({ email: req.body.email, password: req.body.password })</code>. An attacker sends JSON <code>{"email": {"$ne": ""}, "password": {"$ne": ""}}</code>. MongoDB interprets <code>$ne</code> as "not equal to empty string", matches the very first user document in the collection (often the seeded <code>ADMIN</code>!), and logs the attacker straight in. Even when you use bcrypt for the password, an unvalidated <code>email: {"$ne": ""}</code> still lets an attacker probe arbitrary accounts or manipulate filters. Blocking keys starting with <code>$</code> or containing <code>.</code> <em>and</em> strictly validating <code>typeof email === 'string'</code> kills this entire attack class.</li>
  <li><strong>Leaking stack traces &amp; internal DB errors:</strong> Returning <code>res.status(500).json({ error: err.message, stack: err.stack })</code> exposes your server directory structure, library versions, and database hostnames (like <code>MongoServerError: ECONNREFUSED internal-db.local:27017</code>). Log <code>err.stack</code> to the server console/logger only, and send a generic <code>INTERNAL_ERROR</code> message to the client in production (see <a href="/courses/nodejs/learn?lessonSlug=nodejs-9-4-bi-mat-va-phu-thuoc">Node.js Lesson 9.4</a>).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — thinking <code>git rm .env</code> + a new commit erases a leaked secret.</strong> Git preserves every snapshot in history. Even after you delete <code>.env</code> in commit #2, anyone with repo access (or automated scanners on public repos) can recover commit #1 in seconds. Treat any pushed secret as permanently compromised: <strong>rotating every exposed secret is mandatory</strong>; rewriting Git history (<code>git filter-repo</code> or BFG) is optional and must be coordinated with the whole team because force-pushing affects every branch.</p></div>

<p>Let us run <strong>Demo 3</strong> (<code>node chay/wdp301-d3-2-bao-mat-api/03-cors-ratelimit-va-owasp.mjs</code>) live against the exact same Express 5 app to verify CORS whitelist enforcement, NoSQL injection blocking, 6-attempt login rate limiting (<code>429</code>), and stack-trace hiding in production:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/wdp301-d3-2-bao-mat-api/03-cors-ratelimit-va-owasp.mjs</span>
const corsBlocked = await goi(app, {
  method: 'POST', url: '/api/v1/auth/login',
  headers: { origin: 'https://evil-phish.example' },
  body: { email: 'an.nv@example.com', password: 'AnClinic@2026' }
});

const nosqlAttack = await goi(app, {
  method: 'POST', url: '/api/v1/auth/login',
  body: { email: { $ne: '' }, password: { $ne: '' } }
});

<span class="tok-comment">// 6 consecutive wrong passwords for the same account -&gt; attempt 6 hits 429</span>
for (let i = 1; i &lt;= 6; i++) {
  const r = await goi(app, {
    method: 'POST', url: '/api/v1/auth/login',
    body: { email: 'binh.tt@example.com', password: &#96;GuessPass&#36;{i}&#96; }
  });
  <span class="tok-comment">// logs HTTP 401 x5, then HTTP 429 TOO_MANY_REQUESTS Retry-After=900s</span>
}

<span class="tok-comment">// Independent per-IP limit (cap 8 / IP): rotating to fresh emails still hits 429</span>
for (const victimEmail of ['victim1@example.com', 'victim2@example.com']) {
  const r = await goi(app, {
    method: 'POST', url: '/api/v1/auth/login',
    body: { email: victimEmail, password: 'LeakedPassword!1' }
  });
}

<span class="tok-comment">// Trigger simulated internal DB crash in production mode (remove debug route before deploy!)</span>
const crashRes = await goi(app, { url: '/api/v1/debug/crash' });</code></pre>
<div class="out">1a) CORS origin trong whitelist: 200 allow-origin= http://localhost:5173 allow-credentials= true
1b) CORS origin ngoai whitelist: 403 CORS_ORIGIN_DENIED allow-origin= none
2) NoSQL Injection ($ne): 400 NOSQL_INJECTION_BLOCKED - Du lieu chua ky tu truy van khong hop le ($ hoac .)
3) Rate limit dang nhap (gioi han 5 lan / 15 phut):
   Lan 1: HTTP 401 INVALID_CREDENTIALS
   Lan 2: HTTP 401 INVALID_CREDENTIALS
   Lan 3: HTTP 401 INVALID_CREDENTIALS
   Lan 4: HTTP 401 INVALID_CREDENTIALS
   Lan 5: HTTP 401 INVALID_CREDENTIALS
   Lan 6: HTTP 429 TOO_MANY_REQUESTS Retry-After=900s
3b) Rate limit doc lap theo IP (gioi han 8 lan / IP, xoay vong email khac nhau):
   Thu victim1@example.com: HTTP 401 INVALID_CREDENTIALS
   Thu victim2@example.com: HTTP 429 TOO_MANY_REQUESTS Retry-After=900s
4) Loi he thong o production: 500 {"success":false,"error":{"code":"INTERNAL_ERROR","message":"He thong gap su co tam thoi, vui long thu lai sau"}}
   Co lo stack trace hoac ten DB noi bo khong: false</div>

<p>To run this exact API on your own machine with Node 22 and reproduce <code>401</code>, <code>403</code> (IDOR), refresh token rotation, and NoSQL injection blocking via <code>curl</code>, start <code>server.mjs</code> (notice how it refuses to boot if <code>JWT_SECRET</code> is missing or too short — following the Twelve-Factor config principle):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Start on your machine (Node 22+) inside chay/wdp301-d3-2-bao-mat-api/</span>
JWT_SECRET="replace-with-32-plus-random-chars-local-only" CORS_ORIGINS="http://localhost:5173" node server.mjs

<span class="tok-comment"># 2. Login as An &amp; save HttpOnly refresh cookie to cookies.txt (copy data.accessToken into ACCESS_TOKEN)</span>
curl -i -c cookies.txt -X POST http://localhost:5000/api/v1/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"an.nv@example.com","password":"AnClinic@2026"}'

<span class="tok-comment"># 3. Reproduce 401 MISSING_TOKEN (no Authorization header)</span>
curl -i http://localhost:5000/api/v1/appointments/apt-1

<span class="tok-comment"># 4. Reproduce 403 FORBIDDEN_OWNER (IDOR: An tries to read Binh's apt-2 with An's Bearer token)</span>
curl -i http://localhost:5000/api/v1/appointments/apt-2 &#92;
  -H "Authorization: Bearer &lt;PASTE_AN_ACCESS_TOKEN_HERE&gt;"

<span class="tok-comment"># 5. Reproduce refresh rotation (200) and reuse detection (401 REFRESH_TOKEN_REUSED)</span>
curl -i -b cookies.txt -c cookies-next.txt -X POST http://localhost:5000/api/v1/auth/refresh
curl -i -b cookies.txt -X POST http://localhost:5000/api/v1/auth/refresh

<span class="tok-comment"># 6. Reproduce NoSQL injection block (returns 400 NOSQL_INJECTION_BLOCKED)</span>
curl -i -X POST http://localhost:5000/api/v1/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":{"$ne":""},"password":{"$ne":""}}'</code></pre>
<div class="callout warn"><strong>Local HTTP note on the <code>Secure</code> cookie flag:</strong> <code>server.mjs</code> defaults to <code>NODE_ENV=development</code> so the cookie omits <code>Secure</code> over plain <code>http://localhost:5000</code>. If you start it with <code>NODE_ENV=production</code> locally, <code>Set-Cookie</code> includes <code>; Secure</code>, which makes <code>curl -b cookies.txt</code> over plain <code>http://</code> <strong>refuse to send the cookie back</strong> (returning <code>401 MISSING_REFRESH_TOKEN</code>). Keep <code>NODE_ENV=development</code> on local HTTP and turn on <code>NODE_ENV=production</code> behind HTTPS (e.g. nginx with TLS).</div>

<h3>9. Team Deliverable: Security Checklist for GitLab Merge Requests &amp; On-going Reviews</h3>
<p>Copy the full reusable checklist from <code>chay/wdp301-d3-2-bao-mat-api/checklist-bao-mat-api.md</code> into your team's GitLab Merge Request description template (and include completed reviews in your OneDrive On-going evidence):</p>
<pre><code class="language-text"># Checklist rà soát bảo mật API (dán vào mô tả MR trên GitLab)
- [ ] Mật khẩu băm async bằng bcrypt (cost &gt;= 10), kiểm 8-72 byte; schema Mongoose có select: false; login luôn chạy bcrypt.compare (kể cả dummy hash)
- [ ] Route /register gán cứng role: 'PATIENT', KHÔNG nhận role từ req.body (chống Mass Assignment)
- [ ] JWT_SECRET đọc từ env (&gt;= 32 ký tự), KHÔNG có giá trị mặc định trong code
- [ ] .env nằm trong .gitignore; repo chỉ chứa .env.example với dữ liệu giả
- [ ] JWT payload chỉ chứa sub + role; jwt.verify luôn khoá algorithms: ['HS256']
- [ ] Access token ngắn hạn (15m) + Refresh token lưu bản băm SHA-256, có xoay vòng &amp; thu hồi
- [ ] Route riêng tư gắn requireAuth (401), đúng role gắn requireRole (403)
- [ ] Mọi endpoint thao tác tài nguyên cá nhân kiểm quyền sở hữu (ownerId === req.user.id) chống IDOR
- [ ] CORS chỉ mở whitelist CORS_ORIGINS; /login có rate limiter 2 lớp (IP+email và IP độc lập) dùng req.ip + trust proxy
- [ ] Đầu vào kiểm kiểu dữ liệu và chặn key chứa $ hoặc . (chống NoSQL injection)
- [ ] Error handler ẩn err.stack ở production; route debug đã xoá trước khi merge</code></pre>

<p>Per the official WDP301 syllabus (FLM <code>sylID 12037</code>), on-going assessments and the final presentation (45 minutes per team) grade your submitted documentation and code along with rated LOC based on complexity and quality. The exact security verification items depend on your class lecturer — use the table below as a practical self-check before review:</p>
<table>
  <thead>
    <tr><th>Suggested points your lecturer may check (actual rubric is set by your class lecturer)</th><th>Strong implementation signals (high quality &amp; reliability)</th><th>Common red flags to fix before review</th></tr>
  </thead>
  <tbody>
    <tr><td>Database &amp; GitLab repo hygiene</td><td>Passwords stored as <code>$2b$10$...</code>; no <code>.env</code> in Git history; <code>.env.example</code> present.</td><td>Plaintext passwords or live MongoDB Atlas URI committed in GitLab.</td></tr>
    <tr><td>Live Postman / browser tampering test</td><td>Missing/expired token → <code>401</code>; wrong role or other user's ID → <code>403</code>.</td><td>Patient cancels another patient's booking (IDOR), or API returns <code>200</code>/<code>500</code> on auth error.</td></tr>
    <tr><td>Understanding your own auth code during discussion</td><td>Explains why two tokens exist, where refresh token is stored, and how middleware order works.</td><td>Copied auth code from a tutorial without knowing what salt, 401 vs 403, or CORS does.</td></tr>
  </tbody>
</table>

<h3>🎯 What the lecturer asks</h3>
<ol>
  <li><strong>Q1 (CQ4.3 &amp; CQ7.2): "Why did your team implement both an Access Token and a Refresh Token instead of one 7-day JWT like Lesson 3.1?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "A stateless JWT cannot be revoked easily before it expires. By keeping the Access Token short-lived (15 minutes), a leaked token expires quickly, while the 7-day Refresh Token is stored as a SHA-256 hash in the database and rotated in an <code>HttpOnly</code> cookie. That lets us log users out immediately, revoke sessions when an account is locked, and detect stolen refresh token reuse."</li>
      <li><strong>Weak answer:</strong> "Because two tokens are more secure than one." <em>(Why it fails: does not explain stateless revocation, blast radius, or how refresh tokens are stored/rotated.)</em></li>
    </ul>
  </li>
  <li><strong>Q2 (CQ6.2): "Explain the difference between 401 and 403. If Patient A sends a valid JWT to cancel Patient B's appointment, what status code does your API return and where is it checked?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "<code>401 Unauthorized</code> means unauthenticated — missing, invalid, or expired token, handled in <code>requireAuth</code>. <code>403 Forbidden</code> means authenticated but lacking permission. When Patient A tries to cancel Patient B's appointment, A passes <code>requireAuth</code> and <code>requireRole('PATIENT', 'ADMIN')</code>, then fails our ownership check (<code>apt.patientId !== req.user.id</code>), returning <code>403 FORBIDDEN_OWNER</code> to prevent IDOR."</li>
      <li><strong>Weak answer:</strong> "401 is login error and 403 is not found, and our <code>requireRole('PATIENT')</code> middleware already blocks it." <em>(Why it fails: 403 is Forbidden not Not Found, and role check alone does NOT stop IDOR between two patients.)</em></li>
    </ul>
  </li>
  <li><strong>Q3 (CLO4): "Suppose a teammate accidentally pushed <code>.env</code> with your MongoDB Atlas password to your private GitLab repo. How do you fix it?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "First, treat every secret in that file as compromised and immediately rotate the MongoDB Atlas user password and <code>JWT_SECRET</code> — even in a private repo, old commits remain in Git history. Second, remove the file from Git tracking with <code>git rm --cached .env</code>, ensure <code>.env</code> is listed in <code>.gitignore</code>, commit the removal, and share only <code>.env.example</code>. Rotating secrets is mandatory; rewriting Git history (with <code>git filter-repo</code> or BFG) to scrub the old file is optional and must be announced to the whole team (and the lecturer if needed) because force-pushing affects every teammate's branches."</li>
      <li><strong>Weak answer:</strong> "Just delete <code>.env</code> in VS Code and push a new commit — our repo is private anyway." <em>(Why it fails: the old commit still contains the live credentials in Git history.)</em></li>
    </ul>
  </li>
  <li><strong>Q4 (CQ7.3): "Why not hash passwords with SHA-256, and what happens if I send <code>{"email": {"$ne": null}}</code> to your login endpoint?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "SHA-256 is designed to be ultra-fast, so an attacker with a leaked database can brute-force millions of passwords per second on GPUs, whereas bcrypt adds a unique random salt and an adjustable slow cost factor. For the <code>$ne</code> payload, our <code>rejectNoSqlOperators</code> middleware rejects keys containing <code>$</code> or <code>.</code> with <code>400</code>, and our login handler also enforces <code>typeof email === 'string'</code> before any database lookup."</li>
      <li><strong>Weak answer:</strong> "SHA-256 is an old algorithm and Mongoose automatically blocks all hacking." <em>(Why it fails: SHA-256 is still cryptographically strong for file/token hashing — it is wrong for passwords specifically because it is too fast and unsalted; and Mongoose does not automatically block operator injection if you pass untyped objects.)</em></li>
    </ul>
  </li>
</ol>
<div class="callout warn"><strong>Quick scenario check (test yourself before reading the answers):</strong>
<ol>
  <li>A frontend developer enables <code>credentials: 'include'</code> in <code>fetch()</code> so the browser sends the <code>HttpOnly</code> refresh cookie, and the backend sets <code>cors({ origin: '*', credentials: true })</code>. What happens in the browser?
  <br><strong>Answer:</strong> The browser blocks the request with a CORS error — browsers strictly forbid combining <code>Access-Control-Allow-Origin: *</code> with <code>Access-Control-Allow-Credentials: true</code>. You must echo a specific whitelisted origin like <code>http://localhost:5173</code>.</li>
  <li>Your teammate writes <code>POST /api/v1/appointments</code> and reads <code>const { patientId, doctorId, slotId } = req.body;</code> before saving. A logged-in patient sends another patient's ID in <code>patientId</code>. What vulnerability is this?
  <br><strong>Answer:</strong> Broken Access Control / IDOR (trusting client-supplied identity). Always derive <code>patientId</code> strictly from <code>req.user.id</code> set by <code>requireAuth</code>.</li>
</ol></div>

<h3>How teams do this at work</h3>
<ul>
  <li><strong>Automated secret scanning before code lands:</strong> engineering teams (including FPT Software projects) enable pre-commit hooks and GitLab Secret Detection so a commit containing an API key, private key, or MongoDB URI is rejected automatically before merge (you will build a GitLab CI review guard in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3</a>).</li>
  <li><strong>No <code>.env</code> files in group chats:</strong> production secrets live in CI/CD protected variables or a secret manager (Vault, AWS Secrets Manager, Doppler) — never pasted into Zalo/Slack/Teams channels.</li>
  <li><strong>Battle-tested middleware + shared stores:</strong> in production Express apps, teams add <code>helmet</code> for HTTP security headers, use <code>express-rate-limit</code> backed by Redis (so multiple backend containers share one counter), and validate every request body with schema libraries like Zod or Joi so unexpected objects (<code>$ne</code>) can never pass validation.</li>
  <li><strong>Security cases live inside automated tests:</strong> every protected endpoint has automated API tests asserting <code>401</code> (no token), <code>403</code> (wrong role), and <code>403</code> (IDOR on another user's record) so a refactor can never silently drop an auth middleware (covered in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a>).</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Tell me about a security bug you caught or fixed in a team project." (STAR answer for OJT interviews)</strong>
    <ul>
      <li><strong>Situation:</strong> During Iteration 2 of our 5-person MERN clinic booking project, we reviewed our appointment cancellation API before the on-going assessment.</li>
      <li><strong>Task:</strong> I was responsible for auditing authorization across the appointments module.</li>
      <li><strong>Action:</strong> I tested cancelling another patient's appointment ID using my own valid <code>PATIENT</code> JWT and discovered an IDOR bug because the route only checked <code>requireRole('PATIENT')</code>. I added an ownership guard comparing <code>appointment.patientId === req.user.id</code> (allowing <code>ADMIN</code> override), derived <code>patientId</code> strictly from <code>req.user.id</code> on creation, and added automated tests for 401, 403-role, and 403-IDOR.</li>
      <li><strong>Result:</strong> The bug was fixed before review, the lecturer specifically tested that scenario in our 45-minute demo, and we added an ownership check item to our GitLab MR checklist for every new endpoint.</li>
    </ul>
  </li>
  <li><strong>"Would you store JWTs in <code>localStorage</code> or <code>HttpOnly</code> cookies? What are the trade-offs?"</strong>
    <br><em>Short answer:</em> <code>localStorage</code> is vulnerable to XSS token theft because any script can read it; <code>HttpOnly</code> cookies block JavaScript theft but require CSRF defenses (<code>SameSite=Strict/Lax</code> + strict CORS). The balanced SPA pattern keeps a short-lived Access Token in memory and stores the Refresh Token in an <code>HttpOnly; Secure; SameSite=Strict</code> cookie scoped to the auth path.</li>
  <li><strong>"A user's laptop was stolen — how do you force-logout all their devices immediately if your API uses JWT?"</strong>
    <br><em>Short answer:</em> Keep Access Tokens very short-lived (e.g. 5–15 minutes) and revoke all stored Refresh Token hashes for that <code>userId</code> in the database so no device can refresh. If even the remaining minutes of the Access Token are unacceptable (e.g. banking/admin), add an instant revocation layer using: (1) a <strong>denylist</strong> (a short-lived blocklist in Redis expiring when the token expires) keyed by <strong><code>jti</code> (JWT ID</strong> — a unique random ID inside each JWT payload so one specific token can be blocked), or (2) a <strong><code>tokenVersion</code></strong> (an integer counter stored on the User record and embedded in every JWT; incrementing it in the DB immediately invalidates all older tokens carrying the previous version).</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>Mode:</strong> In a <strong>team of 4–6</strong>, Dev A implements the auth/security middleware while Dev B acts as the "attacker" running Postman/<code>curl</code> against Dev A's branch and reviews the MR with the checklist. <strong>Studying solo?</strong> Play both hats: spend 10 minutes wiring the server, then switch hats to the attacker and try to break your own API.</p>
<ol>
  <li>Copy the files in <code>chay/wdp301-d3-2-bao-mat-api/</code> into your project workspace (ensure <code>express</code>, <code>bcrypt</code>, <code>jsonwebtoken</code>, and <code>cors</code> are installed in your local project's <code>package.json</code> with <code>"type": "module"</code>).</li>
  <li>Run the three in-process scripts (<code>node 01-bcrypt-va-giai-phau-jwt.mjs</code>, <code>02-luong-auth-va-chan-idor.mjs</code>, <code>03-cors-ratelimit-va-owasp.mjs</code>) and inspect every status code.</li>
  <li>Boot your local server with <code>JWT_SECRET="my-local-32-character-random-secret-key" node server.mjs</code>, then remove the <code>JWT_SECRET</code> variable and confirm the server refuses to start.</li>
  <li>Add one new endpoint <code>PATCH /api/v1/appointments/:id/note</code> that lets <strong>only the owner patient</strong> update <code>note</code> (max 200 chars, string only). Test it with Patient An updating <code>apt-1</code> (expect <code>200</code>), Patient An updating <code>apt-2</code> (expect <code>403 FORBIDDEN_OWNER</code>), and a malicious body <code>{"note": {"$ne": ""}}</code> (expect <code>400 NOSQL_INJECTION_BLOCKED</code>).</li>
  <li>Run <code>git status</code> on your project repo and verify <code>.env</code> is ignored while <code>.env.example</code> is tracked.</li>
</ol>
<p><strong>Done when:</strong> Your server refuses to start without a ≥32-char <code>JWT_SECRET</code>, your new <code>/note</code> endpoint returns <code>200</code> for the owner, <code>401</code> without a token, <code>403</code> for another patient's appointment (IDOR blocked), <code>400</code> for a <code>$ne</code> payload, and <code>429</code> on the 6th failed login attempt.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Salt</span><span class="v">A unique random value mixed into each password before hashing so identical passwords produce completely different hashes.</span></div>
  <div class="kv"><span class="k">Cost factor (rounds)</span><span class="v">Exponential work parameter in bcrypt (<code>2^cost</code>) that intentionally slows hashing to defeat offline brute-force attacks.</span></div>
  <div class="kv"><span class="k">JWT (JSON Web Token)</span><span class="v">Compact signed token (<code>Header.Payload.Signature</code>, RFC 7519) whose payload is readable Base64URL text protected against tampering by its signature.</span></div>
  <div class="kv"><span class="k">Access &amp; Refresh Token</span><span class="v">Two-token architecture pairing a short-lived stateless Access Token with a longer-lived, database-hashed, rotatable Refresh Token.</span></div>
  <div class="kv"><span class="k">HttpOnly Cookie</span><span class="v">Browser cookie inaccessible to JavaScript (<code>document.cookie</code>), shielding stored refresh tokens from XSS theft.</span></div>
  <div class="kv"><span class="k">IDOR (Insecure Direct Object Reference)</span><span class="v">Access control flaw where a logged-in user accesses or modifies another user's record simply by changing an object ID.</span></div>
  <div class="kv"><span class="k">CORS (Cross-Origin Resource Sharing)</span><span class="v">Browser security policy controlled by server headers specifying which frontend origins may read API responses and send credentials.</span></div>
  <div class="kv"><span class="k">NoSQL Injection</span><span class="v">Attack injecting MongoDB query operators (such as <code>$ne</code> or <code>$gt</code>) via unvalidated JSON input to bypass filters or authentication.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Hash passwords asynchronously with <strong>bcrypt</strong> (random salt + cost ≥ 10), validate 8–72 UTF-8 bytes, hide <code>passwordHash</code> with <code>select: false</code>, hardcode <code>role: 'PATIENT'</code> on register (anti-Mass Assignment), and equalize login timing with a dummy hash plus one generic error message.</li>
  <li>A <strong>JWT</strong> is signed, not encrypted: keep payloads minimal (<code>sub</code>, <code>role</code>), pin <code>algorithms: ['HS256']</code> in <code>jwt.verify</code>, and fail fast if <code>JWT_SECRET</code> (&ge;32 chars) is missing from environment variables.</li>
  <li>Use a short-lived <strong>Access Token</strong> (in memory) plus a rotating, DB-hashed <strong>Refresh Token</strong> (in an <code>HttpOnly; SameSite=Strict</code> cookie) so stolen sessions can be detected and revoked immediately.</li>
  <li>Enforce all three access gates in order: <code>requireAuth</code> (<code>401</code>), <code>requireRole</code> (<code>403</code>), and <strong>ownership verification</strong> (<code>403</code> anti-IDOR), always taking user identity from <code>req.user.id</code> rather than <code>req.body</code>.</li>
  <li>Lock down <strong>CORS</strong> to an explicit whitelist when using cookies, put a two-layer <strong>rate limiter</strong> (<code>IP + email</code> and independent per-<code>IP</code> using <code>req.ip</code> + <code>trust proxy</code> behind nginx) on <code>/login</code>, block <code>$</code>/<code>.</code> keys against <strong>NoSQL injection</strong>, hide stack traces in production, and rotate secrets immediately if <code>.env</code> ever touches Git.</li>
  <li>Next in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-3-tinh-nang-chung">Lesson 3.3</a>, you will build the shared project utilities every team needs (safe search, filter, sort, pagination, file upload validation, and notifications) on top of this secured API.</li>
</ul>

<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top Ten Web Application Security Risks</span><span class="lc-sub">Official OWASP ranking covering Broken Access Control (IDOR), Cryptographic Failures, Injection, and Security Misconfiguration.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Practical checklist for JWT validation, access control, CORS, input validation, and safe API error handling.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">OWASP Password Storage Cheat Sheet</span><span class="lc-sub">Authoritative guidance on bcrypt cost factors, salting, and handling the 72-byte password boundary.</span></span>
</a>
<a class="link-card" href="https://jwt.io/introduction" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Introduction to JSON Web Tokens (jwt.io)</span><span class="lc-sub">Clear visual breakdown of JWT Header, Payload, Signature, and RFC 7519 standard claims.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — III. Config</span><span class="lc-sub">Why secrets like JWT_SECRET and database URIs belong strictly in environment variables and never in Git.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 3 · Bài 3.2 · Iteration 1–2 (Buổi FLM 11–30 · CLO3)</span>
<h2>Bảo mật API của nhóm: bcrypt, access/refresh token, chặn theo role và các lỗi OWASP đồ án sinh viên hay mắc</h2>
<p class="lead">Viết xong một route đăng nhập trả về JWT mới chỉ là lắp xong chốt cổng ngoài. Trong một đồ án WDP301 nhóm 4–6 người, API của bạn phải đứng vững trước cả buổi chấm 45 phút lẫn kẻ tấn công thật: băm mật khẩu đúng chuẩn bằng <strong>bcrypt</strong>, ghép <strong>access token (thẻ truy cập ngắn hạn)</strong> với <strong>refresh token (thẻ làm mới thu hồi được)</strong>, phân định rạch ròi <strong>401 và 403</strong> kèm <strong>kiểm quyền sở hữu (chống IDOR)</strong>, khoá chặt <strong>CORS</strong>, giới hạn tần suất đăng nhập (<strong>rate limit</strong>) và né sạch các lỗi OWASP khiến đồ án sinh viên hay bị trừ điểm nặng.</p>

<div class="callout ok"><strong>Vị trí trong giáo trình WDP301 (FLM sylID 12037):</strong> Bài này ứng với <strong>Buổi 11–30</strong> (Pha Construction — cuối <strong>Iteration 1</strong> và <strong>Iteration 2</strong>), trọng tâm <strong>CLO3</strong> (lập trình backend web an toàn), bổ trợ <strong>CLO2</strong> (tách tầng middleware sạch cho cả nhóm) và <strong>CLO4</strong> (kỷ luật bảo mật trong dự án nhóm). Nội dung trả lời trực tiếp các câu hỏi kiến tạo <strong>CQ4.3</strong> (tổ chức module bảo mật dùng chung), <strong>CQ6.2</strong> (luật nghiệp vụ phân quyền trên từng màn hình) và <strong>CQ7.2–CQ7.3</strong> (module mã bắt buộc &amp; lỗi tích hợp hay gặp). Phần nền Express/JWT cơ bản bạn đã học ở <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> và xem lại ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-3-1-auth-jwt">Bài 3.1</a>; ở bài này ta nâng cấp toàn bộ API dự án mẫu <strong>ClinicBook (Nhóm G03)</strong> từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a> thành kiến trúc bảo mật nhiều lớp dùng chung cho cả nhóm.</div>

<h3>1. Vì sao Bài 3.1 mới chỉ là "chốt cổng khu trọ" — bản đồ 6 lớp bảo vệ API nhóm</h3>
<p>Hãy liên tưởng hệ thống đặt lịch phòng khám của nhóm giống như một toà chung cư. Bảo vệ kiểm tra thẻ từ ở cổng ngoài là <strong>Authentication (xác thực — chứng minh bạn là ai)</strong>. Kiểm tra thẻ đó là của cư dân hay ban quản lý là <strong>Role-based Authorization (phân quyền theo vai trò)</strong>. Còn kiểm tra xem thẻ của bạn mở được <em>đúng phòng 302 chứ không mở được phòng 305 của hàng xóm</em> là <strong>Ownership Verification (kiểm tra quyền sở hữu tài nguyên)</strong>. Mã khởi đầu ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-3-1-auth-jwt">Bài 3.1</a> chỉ phát một JWT sống suốt 7 ngày và kiểm đúng một chuỗi <code>role</code>. Cách đó đủ cho bài lab 10 phút, nhưng vào đồ án 4 iteration sẽ để hở bốn lỗ hổng chí mạng:</p>
<ul>
  <li><strong>Không thể thu hồi token khi bị lộ:</strong> nếu nhân viên lễ tân quên đăng xuất trên máy chung hoặc admin khoá tài khoản vi phạm, một JWT 7 ngày không trạng thái (stateless) vẫn dùng được thêm gần cả tuần.</li>
  <li><strong>Thiếu chốt kiểm quyền sở hữu (IDOR):</strong> Bệnh nhân An đi qua <code>requireRole('PATIENT')</code> bình thường rồi đổi mã ID trên URL để xem trộm bệnh án và huỷ lịch khám của bệnh nhân Bình.</li>
  <li><strong>Mở toang cửa trước:</strong> bật CORS dấu sao <code>*</code>, cho phép đoán mật khẩu không giới hạn ở <code>/login</code>, và để nguyên object kiểu <code>{"$ne": ""}</code> chui thẳng vào truy vấn Mongoose.</li>
  <li><strong>Rò rỉ từ thói quen làm việc nhóm:</strong> một bạn lỡ commit tệp <code>.env</code> lên GitLab, hoặc lỗi server trả nguyên <strong>stack trace (dấu vết gọi hàm)</strong> kèm đường dẫn máy chủ về cho trình duyệt.</li>
</ul>
<p>Thay vì 5 thành viên mỗi người tự viết một kiểu <code>if</code> rải rác trong controller, cả nhóm thống nhất dựng <strong>một đường ống bảo vệ 6 lớp dùng chung</strong> mà mọi request đều phải đi qua theo đúng thứ tự:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lớp 1 · Vòng ngoài</span><span class="lz-v"><strong>CORS whitelist (danh sách nguồn cho phép) &amp; giới hạn thân request</strong> (<code>100kb</code>): chặn web lạ và gói JSON khổng lồ trước khi chạm vào nghiệp vụ.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 2 · Lưu lượng</span><span class="lz-v"><strong>Rate limiter (bộ giới hạn tần suất) cho đăng nhập</strong>: khoá tạm khi sai quá số lần theo IP/email, trả mã <code>429 Too Many Requests</code> kèm header <code>Retry-After</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 3 · Lọc đầu vào</span><span class="lz-v"><strong>Chặn toán tử NoSQL &amp; kiểm kiểu dữ liệu</strong>: từ chối mọi key bắt đầu bằng <code>$</code> hoặc chứa dấu <code>.</code> trước khi kịp đi tới truy vấn MongoDB.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 4 · Xác thực</span><span class="lz-v"><strong><code>requireAuth</code></strong>: xác minh chữ ký và hạn dùng của Access Token ngắn hạn; thiếu/sai/hết hạn trả ngay <code>401</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 5 · Phân quyền</span><span class="lz-v"><strong><code>requireRole</code> + Kiểm quyền sở hữu</strong>: chặn sai vai trò và kiểm <code>resource.patientId === req.user.id</code>; vi phạm trả ngay <code>403</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 6 · Lỗi an toàn</span><span class="lz-v"><strong>Error handler (bộ xử lý lỗi tập trung)</strong>: chỉ ghi <code>err.stack</code> vào log server, trả về client đúng một khuôn JSON sạch sẽ.</span></div>
</div>

<h3>2. Băm mật khẩu bằng bcrypt: salt, cost factor và vì sao tuyệt đối không dùng SHA-256</h3>
<p>Hãy tưởng tượng hàm <strong>hash (băm mật khẩu một chiều)</strong> như một chiếc máy xay sinh tố: bạn bỏ quả dâu vào xay thành sinh tố thì dễ, nhưng không ai nhìn ly sinh tố mà ghép ngược lại thành quả dâu nguyên vẹn được. Tuy nhiên, các hàm băm tốc độ cao như MD5 hay SHA-256 lại sinh ra để chạy thật nhanh — nếu CSDL của bạn bị rò, card đồ hoạ GPU hiện đại có thể thử hàng tỷ mật khẩu mỗi giây. Tệ hơn nữa, nếu không trộn thêm chuỗi ngẫu nhiên riêng, hai người cùng đặt mật khẩu <code>Clinic@2026!</code> sẽ ra hai chuỗi băm giống hệt nhau, giúp kẻ xấu tra ngược hàng loạt tài khoản bằng <strong>rainbow table (bảng tra mã băm dựng sẵn)</strong>.</p>
<p><strong>bcrypt</strong> — do Niels Provos và David Mazières công bố năm 1999 — giải quyết gọn cả hai vấn đề trong một định dạng chuẩn duy nhất:</p>
<ul>
  <li><strong>Salt (muối ngẫu nhiên 128-bit):</strong> mỗi lần gọi <code>bcrypt.hash(password, 10)</code>, thư viện tự sinh một chuỗi muối ngẫu nhiên mới và nhúng thẳng vào chuỗi kết quả. Nhờ đó hai người đặt chung một mật khẩu vẫn ra hai chuỗi băm khác hẳn nhau.</li>
  <li><strong>Cost factor (hệ số chi phí / số vòng lặp):</strong> con số <code>10</code> (hoặc <code>12</code>) nghĩa là thực hiện <code>2^cost</code> vòng lặp mở rộng khoá. Tăng <code>cost</code> thêm 1 đơn vị là thời gian băm chậm gấp đôi. Với người dùng thật đăng nhập một lần, chờ một phần nhỏ của giây không ai cảm thấy gì; nhưng với kẻ xấu đang chạy thử hàng triệu mật khẩu ngoại tuyến (<strong>brute-force — thử vét cạn</strong>), sự chậm có chủ đích này biến cuộc tấn công thành bất khả thi.</li>
</ul>
<p>Cấu trúc của một chuỗi hash bcrypt thật có dạng: <code>&#36;2b&#36;10&#36;&lt;22 ký tự salt&gt;&lt;31 ký tự hash&gt;</code> — trong đó <code>2b</code> là phiên bản thuật toán bcrypt, <code>10</code> là hệ số cost, còn salt nằm sẵn ngay bên trong chuỗi để hàm <code>bcrypt.compare(plain, hash)</code> tự tách ra dùng lại khi kiểm tra mật khẩu.</p>
<p>Trong mã nguồn Node.js của cả nhóm, hãy áp dụng 3 quy tắc bắt buộc khi review Merge Request:</p>
<ol>
  <li><strong>Luôn dùng bản bất đồng bộ <code>await bcrypt.hash()</code> và <code>await bcrypt.compare()</code>:</strong> tuyệt đối không gọi <code>hashSync</code> hay <code>compareSync</code> trong route Express, vì bcrypt cố tình ngốn CPU và hàm đồng bộ sẽ làm treo vòng lặp sự kiện (event loop) đơn luồng của Node.js, kéo chậm toàn bộ người dùng khác.</li>
  <li><strong>Ẩn <code>passwordHash</code> ngay ở tầng Schema Mongoose:</strong> đặt <code>select: false</code> cho trường <code>passwordHash</code> (như đã học ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a>), và chỉ gọi <code>.select('+passwordHash')</code> duy nhất trong hàm đăng nhập.</li>
  <li><strong>Trả cùng một thông báo lỗi — và cân bằng thời gian phản hồi:</strong> dù email không tồn tại hay mật khẩu sai, đều trả <code>401</code> với đúng một câu chung (<code>"Email hoac mat khau khong dung"</code>) để ngăn kẻ xấu dò xem email nào đã đăng ký tài khoản (<strong>Account Enumeration — dò tài khoản</strong>). Tuy nhiên, nếu mã nguồn bỏ qua bước <code>bcrypt.compare()</code> khi không tìm thấy email, email không tồn tại sẽ trả lời trong ~1 ms còn email có thật mất ~50–100 ms — kẻ xấu vẫn dò được tài khoản qua thời gian phản hồi (<strong>timing attack — tấn công đo thời gian</strong>). Để bịt kẽ hở này, hãy luôn chạy <code>await bcrypt.compare(password, dummyHash)</code> với một chuỗi hash giả cố định khi không có user (đã cài sẵn trong <code>app.mjs</code> bên dưới).</li>
</ol>
<p>Muốn đào sâu thêm về cách tấn công ngoại tuyến và cách đo chọn cost factor trên phần cứng thật, xem thêm <a href="/courses/authentication/learn?lessonSlug=auth-2-1-da-co-csdl">khoá Authentication bài 2.1</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-8-1-mat-khau-va-bam">khoá Node.js bài 8.1</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bcrypt âm thầm cắt cụt mật khẩu ở mốc 72 byte, và <code>hashSync</code> làm đơ cả server.</strong> Thuật toán bcrypt gốc chỉ đọc tối đa 72 byte đầu tiên của chuỗi UTF-8: hai mật khẩu dài 80 ký tự giống nhau ở 72 byte đầu sẽ cho kết quả <code>bcrypt.compare(...) === true</code> (chạy chứng minh thật ở Demo 1 bên dưới). Hãy validate độ dài mật khẩu bằng <code>Buffer.byteLength(password, 'utf8')</code> (8–72 byte, vì dấu tiếng Việt và emoji tốn 2–4 byte mỗi ký tự) và không bao giờ dùng <code>bcrypt.hashSync</code> trong route Express.</p></div>

<h4>Gộp đủ 3 quy tắc với Mongoose: <code>select: false</code>, route <code>/register</code> (validate 8–72 byte &amp; chống Mass Assignment) và <code>/login</code></h4>
<p>Demo chạy trong tiến trình của bài dùng <code>Map</code> bộ nhớ để không cần máy chủ MongoDB. Khi ghép vào dự án thật dùng MongoDB/Mongoose của nhóm, hãy viết đúng khuôn sau — chú ý 3 điểm mấu chốt: trường <code>passwordHash</code> gắn <code>select: false</code>, route <code>/register</code> kiểm độ dài theo byte bằng <code>Buffer.byteLength</code> và <strong>gán cứng <code>role: 'PATIENT'</code></strong> (tuyệt đối không đọc <code>req.body.role</code> để chặn lỗi <strong>Mass Assignment — gán hàng loạt</strong> rất hay gặp ở đồ án khi kẻ xấu tự gửi <code>{"role": "ADMIN"}</code> lúc đăng ký), còn route <code>/login</code> gọi tường minh <code>.select('+passwordHash')</code> kèm dummy hash:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Đoạn mã Mongoose + Express minh hoạ để chép vào repo nhóm (không chạy trực tiếp trong demo bộ nhớ)</span>
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { AppError } from './errors.mjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false }, <span class="tok-comment">// mặc định bị ẩn khỏi mọi truy vấn</span>
  role: { type: String, enum: ['PATIENT', 'DOCTOR', 'RECEPTIONIST', 'ADMIN'], default: 'PATIENT' }
});
const User = mongoose.model('User', userSchema);
const DUMMY_HASH = await bcrypt.hash('dummy-timing-guard-clinicbook', 10);

app.post('/api/v1/auth/register', async (req, res) =&gt; {
  const { name, email, password } = req.body || {};
  if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
    throw new AppError(400, 'INVALID_INPUT', 'Ten, email va mat khau phai la chuoi ky tu');
  }
  <span class="tok-comment">// Kiểm độ dài theo byte UTF-8 (8-72 byte) để không vượt ngưỡng cắt cụt 72 byte của bcrypt</span>
  const byteLen = Buffer.byteLength(password, 'utf8');
  if (byteLen &lt; 8 || byteLen &gt; 72) {
    throw new AppError(400, 'INVALID_PASSWORD_LENGTH', 'Mat khau phai tu 8 den 72 byte (UTF-8)');
  }
  const passwordHash = await bcrypt.hash(password, 10);
  <span class="tok-comment">// TUYỆT ĐỐI không nhận req.body.role (chặn lỗ hổng Mass Assignment leo quyền ADMIN)</span>
  const created = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash,
    role: 'PATIENT'
  });
  return res.status(201).json({
    success: true,
    data: { id: created.id, name: created.name, email: created.email, role: created.role }
  });
});

app.post('/api/v1/auth/login', async (req, res) =&gt; {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new AppError(400, 'INVALID_CREDENTIALS_FORMAT', 'Email va mat khau phai la chuoi ky tu');
  }
  <span class="tok-comment">// Chỉ mở lại passwordHash duy nhất tại luồng đăng nhập</span>
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  const passwordMatches = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || !passwordMatches) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Email hoac mat khau khong dung');
  }
  <span class="tok-comment">// Cấp cặp access token + refresh token tại đây...</span>
});</code></pre>

<h3>3. Mổ xẻ JWT từ bên trong: cấu trúc 3 phần, ký/kiểm, hết hạn và dữ liệu CẤM để trong payload</h3>
<p>Hãy liên tưởng <strong>JWT (JSON Web Token — thẻ xác thực dạng JSON)</strong>, được chuẩn hoá trong RFC 7519 (tháng 5/2015), giống như <strong>thẻ đeo sự kiện có đóng dấu nổi chống giả</strong>. Bất kỳ ai đứng cạnh bạn cũng đọc được tên và hạng vé in trên mặt thẻ. Điều duy nhất họ <em>không làm được</em> là lấy bút gạch chữ <code>PATIENT</code>, sửa thành <code>ADMIN</code> rồi tự đóng lại con dấu nổi — vì chỉ ban tổ chức mới giữ con dấu bí mật (<code>JWT_SECRET</code>).</p>
<p>Một chuỗi JWT hoàn chỉnh luôn gồm đúng 3 phần nối nhau bằng dấu chấm (<code>Header.Payload.Signature</code>):</p>
<table>
  <thead>
    <tr><th>Phần</th><th>Định dạng</th><th>Chứa thông tin gì</th><th>Client có đọc được không?</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Header (phần đầu)</strong></td><td>Base64URL</td><td>Thuật toán ký và loại thẻ, vd <code>{"alg":"HS256","typ":"JWT"}</code></td><td>Có — JSON đọc thẳng được</td></tr>
    <tr><td><strong>Payload (phần tải)</strong></td><td>Base64URL</td><td>Các claim (khai báo): <code>sub</code> (ID người dùng), <code>role</code>, <code>iat</code> (giờ cấp), <code>exp</code> (giờ hết hạn)</td><td>Có — <strong>KHÔNG hề mã hoá bí mật!</strong></td></tr>
    <tr><td><strong>Signature (chữ ký)</strong></td><td>HMAC-SHA256</td><td><code>HMACSHA256(base64url(header) + "." + base64url(payload), JWT_SECRET)</code> — ký trên chuỗi Base64URL của header và payload</td><td>Chỉ server giữ <code>JWT_SECRET</code> mới ký và kiểm được</td></tr>
  </tbody>
</table>
<ul>
  <li><strong>Base64URL (mã hoá chữ an toàn URL):</strong> cách đổi JSON sang chuỗi chữ dùng bộ ký tự <code>A–Z</code>, <code>a–z</code>, <code>0–9</code>, <code>-</code>, <code>_</code> (bỏ dấu <code>+</code>, <code>/</code>, <code>=</code>) để gửi gọn trong HTTP header; ai cũng giải mã ngược lại được ngay — hoàn toàn <em>không phải</em> mã hoá bí mật.</li>
  <li><strong>HMAC (Hash-based Message Authentication Code — mã xác thực thông điệp dựa trên hàm băm):</strong> con dấu mật mã kết hợp hàm băm (SHA-256) với một khoá bí mật dùng chung (<code>JWT_SECRET</code>), đảm bảo chỉ máy chủ giữ khoá mới tạo và xác minh được chữ ký hợp lệ.</li>
</ul>
<p>Vì Base64URL chỉ là cách mã hoá hiển thị chữ (tuyệt đối không phải mã hoá bí mật), <strong>CẤM tuyệt đối đặt dữ liệu nhạy cảm vào payload JWT</strong>: không để mật khẩu, số CCCD, số điện thoại, chẩn đoán bệnh hay mảng dữ liệu lớn làm phình mọi HTTP header. Chỉ giữ đúng định danh tối thiểu (<code>sub</code> và <code>role</code>). Khi xác minh token ở server, nhớ 2 kỷ luật vàng:</p>
<ul>
  <li><strong>Khoá cứng thuật toán cho phép:</strong> luôn truyền <code>{ algorithms: ['HS256'] }</code> vào <code>jwt.verify(token, secret, { algorithms: ['HS256'] })</code> để chặn kỹ thuật giả mạo phần đầu <code>"alg": "none"</code>.</li>
  <li><strong>Không bao giờ viết chuỗi bí mật dự phòng trong mã nguồn:</strong> viết <code>process.env.JWT_SECRET || 'secret123'</code> cực kỳ nguy hiểm vì nếu triển khai lên server mà quên khai báo biến môi trường, hệ thống vẫn chạy êm ru nhưng lại ký mọi token bằng chuỗi <code>secret123</code> ai cũng đoán ra. Thay vào đó, phải kiểm tra <code>JWT_SECRET</code> (tối thiểu 32 ký tự) ngay lúc khởi động và dừng server nếu thiếu (xem <code>server.mjs</code> bên dưới).</li>
</ul>
<p>Chạy thật <strong>Demo 1</strong> (<code>chay/wdp301-d3-2-bao-mat-api/01-bcrypt-va-giai-phau-jwt.mjs</code>) bằng Node.js + <code>bcrypt 6.0.0</code> + <code>jsonwebtoken 9.0.3</code> để nhìn tận mắt muối salt ngẫu nhiên, bẫy 72 byte, giải mã payload không cần secret, giả mạo chữ ký và token hết hạn:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d3-2-bao-mat-api/01-bcrypt-va-giai-phau-jwt.mjs</span>
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const plain = 'Clinic@2026!';

<span class="tok-comment">// 1. bcrypt: cùng mật khẩu, hai lần băm ra hai chuỗi khác nhau nhờ salt ngẫu nhiên</span>
const hash1 = await bcrypt.hash(plain, 10);
const hash2 = await bcrypt.hash(plain, 10);

console.log('=== 1. BCRYPT: SALT, COST VA GIOI HAN 72 BYTE ===');
console.log('hash1:', hash1);
console.log('hash2:', hash2);
console.log('hash1 === hash2:', hash1 === hash2);
console.log('cost factor (getRounds):', bcrypt.getRounds(hash1));
console.log('compare dung mat khau:', await bcrypt.compare(plain, hash1));
console.log('compare sai mat khau:', await bcrypt.compare('WrongPass!1', hash1));

<span class="tok-comment">// Bẫy 72 byte của thuật toán bcrypt</span>
const prefix72 = 'a'.repeat(72);
const longHash = await bcrypt.hash(prefix72 + '_SECRET_A', 8);
console.log('bay 72 byte (khac ky tu thu 73):', await bcrypt.compare(prefix72 + '_SECRET_B', longHash));

<span class="tok-comment">// 2. JWT: 3 phần Base64URL, ai cũng đọc được payload, nhưng sửa payload sẽ hỏng chữ ký</span>
console.log('&#92;n=== 2. JWT: GIAI PHAU, GIA MAO VA HET HAN ===');
const secret = 'demo-only-32-byte-secret-key-clinicbook-g03';
const token = jwt.sign({ sub: 'u-an', role: 'PATIENT' }, secret, { algorithm: 'HS256', expiresIn: '15m' });
const [rawHeader, rawPayload, rawSig] = token.split('.');

console.log('so phan cua JWT:', token.split('.').length);
console.log('header (giai ma khong can secret):', Buffer.from(rawHeader, 'base64url').toString('utf8'));
console.log('payload (giai ma khong can secret):', Buffer.from(rawPayload, 'base64url').toString('utf8'));
console.log('do dai chu ky:', rawSig.length);

<span class="tok-comment">// Thử giả mạo role PATIENT -&gt; ADMIN mà không có secret</span>
const forgedPayload = Buffer.from(
  JSON.stringify({ sub: 'u-an', role: 'ADMIN', iat: 1700000000, exp: 1999999999 })
).toString('base64url');
const forgedToken = &#96;&#36;{rawHeader}.&#36;{forgedPayload}.&#36;{rawSig}&#96;;

try {
  jwt.verify(forgedToken, secret, { algorithms: ['HS256'] });
} catch (err) {
  console.log('kiem tra token gia mao:', &#96;&#36;{err.name}: &#36;{err.message}&#96;);
}

<span class="tok-comment">// Thử token đã hết hạn</span>
const expiredToken = jwt.sign(
  { sub: 'u-an', role: 'PATIENT', exp: Math.floor(Date.now() / 1000) - 30 },
  secret,
  { algorithm: 'HS256' }
);

try {
  jwt.verify(expiredToken, secret, { algorithms: ['HS256'] });
} catch (err) {
  console.log('kiem tra token het han:', &#96;&#36;{err.name}: &#36;{err.message}&#96;);
}</code></pre>
<div class="out">=== 1. BCRYPT: SALT, COST VA GIOI HAN 72 BYTE ===
hash1: &#36;2b&#36;10&#36;BNfLDKITv2hSaAahm8hYRuftBN.6M3fkhzgjCWtrZdBTH2awrREAG
hash2: &#36;2b&#36;10&#36;g3KS9rf09y6cUwSn7rRUeuJ0LCfPMKQ1mt0w/i0UG/qDae5D0eWs2
hash1 === hash2: false
cost factor (getRounds): 10
compare dung mat khau: true
compare sai mat khau: false
bay 72 byte (khac ky tu thu 73): true

=== 2. JWT: GIAI PHAU, GIA MAO VA HET HAN ===
so phan cua JWT: 3
header (giai ma khong can secret): {"alg":"HS256","typ":"JWT"}
payload (giai ma khong can secret): {"sub":"u-an","role":"PATIENT","iat":1796598092,"exp":1796598992}
do dai chu ky: 43
kiem tra token gia mao: JsonWebTokenError: invalid signature
kiem tra token het han: TokenExpiredError: jwt expired</div>

<p>Nhìn kỹ từng dòng output thật ở trên: cùng một mật khẩu băm hai lần ra hai chuỗi hoàn toàn khác nhau; đổi ký tự thứ 73 vẫn khớp <code>true</code> vì bcrypt dừng ở byte 72; gọi <code>Buffer.from(rawPayload, 'base64url')</code> đọc trọn JSON payload mà chẳng cần biết <code>secret</code>; và ngay khi sửa <code>role</code> thành <code>ADMIN</code>, <code>jwt.verify</code> lập tức ném <code>JsonWebTokenError: invalid signature</code>. Muốn học sâu hơn về giải phẫu JWT và các bẫy trường <code>alg</code>, xem <a href="/courses/authentication/learn?lessonSlug=auth-4-1-giai-ma-bang-tay">khoá Authentication bài 4.1</a>.</p>

<h3>4. Access Token + Refresh Token: vòng đời phiên đăng nhập và bài toán lưu ở cookie HttpOnly hay localStorage</h3>
<p>Chuyện gì xảy ra nếu nhóm giữ nguyên kiểu phát một JWT sống <code>7d</code> (7 ngày) như bài khởi đầu? Giả sử nhân viên lễ tân phòng khám đăng nhập trên máy chung ở quầy rồi quên đăng xuất — hoặc kẻ xấu cắp được chuỗi token đó. Vì JWT thuần không lưu trạng thái trên server, việc xoá token ở trình duyệt <strong>không</strong> làm chuỗi kẻ xấu đang cầm bị vô hiệu hoá; kẻ đó vẫn gọi API thả cửa suốt gần 7 ngày còn lại.</p>
<p>Cách làm chuẩn trong thực tế tách nhiệm vụ ra thành <strong>cặp hai token</strong> — giống như dùng <strong>vòng tay vào cổng công viên có hiệu lực 15 phút</strong> đi kèm <strong>sổ thành viên dài hạn cất trong két sắt</strong>:</p>
<ul>
  <li><strong>Access Token (thẻ truy cập ngắn hạn, vd 15 phút):</strong> là JWT được ký, gửi kèm header <code>Authorization: Bearer &lt;token&gt;</code> ở mọi request API. Xác minh cực nhanh vì không cần truy vấn DB; lỡ có bị lộ thì phạm vi thiệt hại cũng khép lại sau vài phút.</li>
  <li><strong>Refresh Token (thẻ làm mới dài hạn, vd 7 ngày):</strong> là chuỗi ngẫu nhiên mật mã (<code>crypto.randomBytes(32)</code>), CHỈ gửi tới duy nhất endpoint <code>/api/v1/auth/refresh</code>. Ở phía server, ta chỉ lưu <strong>bản băm SHA-256</strong> của nó vào collection <code>refresh_tokens</code> trong MongoDB (gồm <code>userId</code>, <code>status</code>, <code>expiresAt</code>) — không lưu chuỗi thô — để lỡ bản sao lưu DB bị đọc trộm thì kẻ xấu cũng không dùng ngay được.</li>
  <li><strong>Refresh Token Rotation (xoay vòng thẻ làm mới) &amp; phát hiện tái dùng:</strong> mỗi lần client gọi <code>/refresh</code>, server đánh dấu refresh token cũ sang trạng thái <code>ROTATED</code> và cấp cặp mới. Nếu sau đó có ai mang lại token cũ đã xoay vòng để gọi <code>/refresh</code>, đó là dấu hiệu rõ ràng một trong hai bên (kẻ trộm hoặc người dùng thật) đã dùng lại bản sao bị cắp — server lập tức chuyển <strong>toàn bộ phiên đang hoạt động của user đó</strong> sang <code>REVOKED</code>, ép đăng nhập lại sạch sẽ.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đăng nhập</span><span class="lz-d">Kiểm mật khẩu bằng bcrypt. Cấp Access Token 15 phút (trong JSON) + Refresh Token 7 ngày (cookie HttpOnly) và lưu bản băm SHA-256 vào DB.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gọi API</span><span class="lz-d">Frontend gửi <code>Authorization: Bearer &lt;accessToken&gt;</code>. Middleware xác minh chữ ký trực tiếp mà không cần đụng DB.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Hết hạn 401</span><span class="lz-d">Sau 15 phút, API trả <code>401 TOKEN_EXPIRED</code>. Lớp API client phía React (Bài 4.3) tự động gọi ngầm <code>POST /auth/refresh</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Xoay vòng / Thu hồi</span><span class="lz-d">Cookie hợp lệ được xoay vòng sang cặp mới. Tái dùng cookie cũ kích hoạt <code>401 REFRESH_TOKEN_REUSED</code> và thu hồi toàn bộ phiên của user.</span></div>
</div>

<div class="callout warn"><strong>Cảnh báo tình huống gọi <code>/refresh</code> song song (đăng xuất oan người dùng thật):</strong> Nếu người dùng thật mở hai tab trình duyệt cùng lúc — hoặc React StrictMode ở môi trường phát triển chạy effect hai lần — hai request có thể gọi <code>POST /api/v1/auth/refresh</code> gần như đồng thời với cùng một cookie. Request thứ nhất xoay vòng token sang trạng thái <code>ROTATED</code>, còn request thứ hai đến sau vài mili-giây bị hệ thống tưởng là tái dùng token bị cắp nên thu hồi sạch cả phiên và đăng xuất oan người dùng! Cách xử lý chuẩn: (1) ở phía <strong>client</strong>, chỉ cho phép <strong>một request refresh chạy tại một thời điểm (single-flight)</strong> bằng cách dùng chung một biến Promise (sẽ cài ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Bài 4.3</a>), và/hoặc (2) ở phía <strong>server</strong>, cho một <strong>khoảng ân hạn (grace period)</strong> ngắn khoảng 5–10 giây sau khi xoay vòng trước khi coi việc gửi lại token cũ là hành vi đánh cắp.</div>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d3-2-bao-mat-api-a1.webp" alt="Minh hoạ bảo mật API nhiều lớp: trình duyệt mang chìa khoá access ngắn hạn và cookie refresh trong két sắt đi lần lượt qua ba cổng xác thực, kiểm vai trò và kiểm quyền sở hữu — cho phép mở hồ sơ của chính mình và chặn tay kẻ cố chạm vào hồ sơ người khác (IDOR)"></p>

<h4>Lưu token ở đâu phía client? (Đánh đổi giữa HttpOnly Cookie và localStorage)</h4>
<p>Đây là câu hỏi kinh điển ở cả buổi bảo vệ đồ án lẫn phỏng vấn OJT vì không có lựa chọn nào "hoàn hảo tuyệt đối" — mỗi cách đều có đánh đổi rõ ràng:</p>
<table>
  <thead>
    <tr><th>Nơi lưu phía trình duyệt</th><th>Nếu web dính lỗi XSS (chèn mã độc JS)</th><th>Nguy cơ CSRF (giả mạo request từ trang khác)</th><th>Khuyến nghị cho đồ án WDP301</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>localStorage</code></strong></td><td><strong>Rủi ro cao:</strong> mọi đoạn script chèn vào trang đều gọi được <code>localStorage.getItem('token')</code> và đánh cắp token về máy kẻ xấu.</td><td>Thấp (trình duyệt không bao giờ tự đính kèm <code>localStorage</code>).</td><td>Tránh lưu refresh token dài hạn ở đây; chỉ chấp nhận ở bản nháp rất nhanh nếu bạn giải thích rõ được rủi ro XSS.</td></tr>
    <tr><td><strong><code>HttpOnly</code> Cookie</strong> (<code>Secure</code>, <code>SameSite=Strict</code> hoặc <code>Lax</code>, <code>Path=/api/v1/auth</code>)</td><td><strong>Chống đọc trộm:</strong> JavaScript hoàn toàn không đọc được cookie có cờ <code>HttpOnly</code> qua <code>document.cookie</code>.</td><td><strong>Cần phòng thủ:</strong> trình duyệt tự gửi cookie theo request → khoá bằng <code>SameSite=Strict/Lax</code> + CORS whitelist chặt (+ CSRF token nếu khác site).</td><td><strong>Chỗ cất tốt nhất cho Refresh Token</strong> trên web.</td></tr>
    <tr><td><strong>Biến trong RAM (React state/module) + HttpOnly Refresh Cookie</strong></td><td>Access Token chỉ sống trong RAM tối đa 15 phút (tắt tab là mất); Refresh Token nằm kín trong cookie <code>HttpOnly</code>.</td><td>Rất thấp: các API thường vẫn đòi header <code>Authorization: Bearer</code> tường minh, còn <code>/refresh</code> được bảo vệ bởi <code>SameSite</code> + CORS.</td><td><strong>Chuẩn đẹp nhất cho MERN SPA</strong> (ghép khớp với interceptor tự refresh ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Bài 4.3</a>).</td></tr>
  </tbody>
</table>

<h4>Giải mã nhanh: XSS, CSRF, SameSite và phân biệt "khác origin" với "khác site"</h4>
<ul>
  <li><strong>XSS (Cross-Site Scripting — chèn mã kịch bản độc hại):</strong> kẻ xấu lén nhúng mã JavaScript độc vào trang web của bạn (ví dụ qua ô nhập HTML chưa lọc hoặc gói npm nhiễm độc); đoạn mã đó chạy ngay trong trình duyệt nạn nhân và đọc trộm mọi thứ trong <code>localStorage</code>.</li>
  <li><strong>CSRF (Cross-Site Request Forgery — giả mạo yêu cầu từ trang khác):</strong> hãy hình dung bạn đang đăng nhập tài khoản ngân hàng ở Tab 1; sang Tab 2 bạn bấm vào một trang khuyến mãi giả có biểu mẫu ẩn tự gửi lệnh chuyển tiền về trang ngân hàng — vì trình duyệt tự động gắn sẵn cookie ngân hàng vào request, ngân hàng tưởng nhầm chính bạn vừa bấm "Xác nhận".</li>
  <li><strong>Cờ <code>SameSite</code> của cookie:</strong> bảo trình duyệt khi nào thì không tự gửi cookie sang trang khác — <code>Strict</code> chặn hoàn toàn mọi request khác site, <code>Lax</code> chỉ gửi khi chuyển trang an toàn (như bấm link), còn <code>None</code> gửi mọi nơi (bắt buộc đi kèm <code>Secure</code>).</li>
  <li><strong>Origin (nguồn gốc) khác gì Site (miền gốc)?</strong> <strong>Origin</strong> gồm đủ bộ ba <code>giao thức + tên miền + cổng</code> (đây là thứ <strong>CORS</strong> kiểm tra), còn <strong>Site</strong> chỉ xét <code>giao thức + tên miền chính đăng ký</code> (đây là thứ <strong><code>SameSite</code></strong> kiểm tra). Người mới học rất hay tưởng <code>localhost:5173</code> và <code>localhost:5000</code> là "khác site" — thực ra chúng <strong>cùng site nhưng khác origin</strong>:</li>
</ul>
<table>
  <thead>
    <tr><th>Địa chỉ Frontend</th><th>Địa chỉ Backend API</th><th>Quan hệ Origin (CORS xét)</th><th>Quan hệ Site (<code>SameSite</code> cookie xét)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>http://localhost:5173</code></td><td><code>http://localhost:5000</code></td><td><strong>Khác origin</strong> (khác cổng → áp dụng CORS)</td><td><strong>Cùng site</strong> (cùng <code>localhost</code> → cookie <code>SameSite=Strict/Lax</code> VẪN được gửi)</td></tr>
    <tr><td><code>https://app.cuongthai.com</code></td><td><code>https://api.cuongthai.com</code></td><td><strong>Khác origin</strong> (khác subdomain → áp dụng CORS)</td><td><strong>Cùng site</strong> (cùng miền gốc <code>cuongthai.com</code> → cookie <code>SameSite=Strict/Lax</code> VẪN được gửi)</td></tr>
    <tr><td><code>https://app.cuongthai.com</code></td><td><code>https://api.other.com</code></td><td><strong>Khác origin</strong> (áp dụng CORS)</td><td><strong>Khác site</strong> (khác miền gốc → <code>SameSite=Strict/Lax</code> CHẶN không gửi cookie)</td></tr>
  </tbody>
</table>
<p><em>Lưu ý cho app di động:</em> React Native không chạy trong kho cookie của trình duyệt — ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Bài 5.3</a>, bạn sẽ cất refresh token vào kho mã hoá của thiết bị (như Expo <code>SecureStore</code> / Keychain / Keystore) thay vì <code>AsyncStorage</code> dạng chữ thường. Muốn học sâu hơn về nơi cất token và cơ chế xoay vòng, xem <a href="/courses/authentication/learn?lessonSlug=auth-4-5-cat-token-o-dau">Authentication bài 4.5</a>, <a href="/courses/authentication/learn?lessonSlug=auth-5-1-hai-token">bài 5.1</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-8-2-jwt-access-refresh">Node.js bài 8.2</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhét JWT sống 30 ngày vào <code>localStorage</code> và lưu refresh token dạng thô trong MongoDB.</strong> Chỉ cần một thành viên dùng <code>dangerouslySetInnerHTML</code> hoặc cài nhầm gói npm dính mã độc, một dòng XSS đủ hút sạch token trong <code>localStorage</code> và chiếm tài khoản cả tháng. Tệ hơn, lưu refresh token không băm trong DB khiến bản sao lưu bị rò tương đương chìa khoá đăng nhập vào thẳng tài khoản của toàn bộ người dùng. Luôn lưu <code>sha256(refreshToken)</code> trong DB và khoá cookie bằng <code>HttpOnly; SameSite=Strict; Path=/api/v1/auth</code> (kèm <code>Secure</code> khi chạy HTTPS).</p></div>

<h3>5. Ba chốt chặn trên từng route: requireAuth, requireRole và kiểm quyền SỞ HỮU (chống IDOR)</h3>
<p>Một trong những lỗi khiến nhóm mất điểm nhanh nhất ở buổi bảo vệ là nhầm lẫn giữa <strong>401</strong> và <strong>403</strong> — hoặc quên kiểm tra xem bản ghi đó thuộc quyền sở hữu của ai:</p>
<ul>
  <li><strong><code>401 Unauthorized</code> (Chưa xác thực):</strong> "Tôi chưa biết bạn là ai." Trả về khi thiếu header <code>Authorization</code>, chuỗi token hỏng, sai chữ ký hoặc đã hết hạn.</li>
  <li><strong><code>403 Forbidden</code> (Không đủ quyền):</strong> "Tôi biết rõ bạn là ai rồi, nhưng bạn không được phép làm thao tác này." Trả về khi sai vai trò (<code>role</code>) <em>hoặc</em> khi cố truy cập/sửa tài nguyên của người khác.</li>
</ul>
<p><strong>IDOR (Insecure Direct Object Reference — Tham chiếu đối tượng trực tiếp không an toàn) là gì?</strong> Hãy xem tình huống thật ngay trên đề tài ClinicBook: Bệnh nhân An (<code>u-an</code>, vai trò <code>PATIENT</code>) đăng nhập hoàn toàn hợp lệ. An mở lịch khám của mình tại <code>GET /api/v1/appointments/apt-1</code>. An tò mò sửa URL trong Postman hoặc DevTools thành <code>GET /api/v1/appointments/apt-2</code> — hoặc gọi <code>PATCH /api/v1/appointments/apt-2/cancel</code> — trong khi <code>apt-2</code> là lịch khám tim mạch của bệnh nhân Bình (<code>u-binh</code>). Nếu backend chỉ gắn <code>requireAuth</code> và <code>requireRole('PATIENT')</code>, cả hai chốt đều cho qua! An vừa đọc trộm bệnh án vừa huỷ sạch lịch khám của người lạ.</p>
<p><strong>Hai quy tắc vàng chống IDOR cho cả nhóm:</strong></p>
<ol>
  <li><strong>Luôn đối chiếu chủ sở hữu với <code>req.user.id</code>:</strong> sau khi đọc bản ghi từ CSDL theo <code>:id</code>, bắt buộc kiểm tra <code>appointment.patientId === req.user.id</code> (trừ các vai trò nghiệp vụ được phép rõ ràng như bác sĩ phụ trách, <code>RECEPTIONIST</code> hoặc <code>ADMIN</code>). Có vai trò <code>PATIENT</code> KHÔNG đồng nghĩa với việc sở hữu mọi lịch khám.</li>
  <li><strong>Tuyệt đối không tin trường định danh hay phân quyền trong <code>req.body</code>:</strong> khi tạo lịch mới (<code>POST /api/v1/appointments</code>), luôn gán <code>patientId: req.user.id</code> lấy từ JWT đã xác minh — không bao giờ lấy từ <code>req.body.patientId</code>, kẻo người xấu đặt lịch giả dưới tên tài khoản người khác. Tương tự, ở route đăng ký <code>POST /api/v1/auth/register</code>, luôn gán cứng <code>role: 'PATIENT'</code> trên server và bỏ qua <code>req.body.role</code> (chống Mass Assignment).</li>
</ol>
<p>Dưới đây là ma trận phân quyền hoàn chỉnh cho module <code>appointments</code> của ClinicBook (hiện thực hoá trọn vẹn bảng thiết kế đích đã hẹn ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>):</p>

<table>
  <thead>
    <tr><th>Endpoint</th><th><code>requireAuth</code></th><th><code>requireRole</code></th><th>Luật kiểm quyền sở hữu (chống IDOR)</th><th>Mã khi vi phạm</th></tr>
  </thead>
  <tbody>
    <tr><td><code>GET /api/v1/appointments/:id</code></td><td>Bắt buộc</td><td>Mọi role đã đăng nhập</td><td><code>apt.patientId === req.user.id</code> HOẶC bác sĩ phụ trách HOẶC <code>RECEPTIONIST</code>/<code>ADMIN</code></td><td><code>401</code> / <code>403</code> / <code>404</code></td></tr>
    <tr><td><code>PATCH /api/v1/appointments/:id/cancel</code></td><td>Bắt buộc</td><td><code>PATIENT</code> hoặc <code>ADMIN</code></td><td><code>apt.patientId === req.user.id</code> HOẶC <code>ADMIN</code></td><td><code>401</code> / <code>403</code> / <code>404</code></td></tr>
    <tr><td><code>PATCH /api/v1/appointments/:id/confirm</code></td><td>Bắt buộc</td><td><code>RECEPTIONIST</code>, <code>ADMIN</code></td><td>Chỉ nhân sự phòng khám (bệnh nhân bị chặn ngay ở lớp role)</td><td><code>401</code> / <code>403</code> / <code>404</code></td></tr>
    <tr><td><code>DELETE /api/v1/appointments/:id</code> <em>(chỉ có ở bảng thiết kế — demo <code>app.mjs</code> chưa cài route này)</em></td><td>Bắt buộc</td><td>Chỉ <code>ADMIN</code></td><td>Chỉ quản trị viên hệ thống</td><td><code>401</code> / <code>403</code> / <code>404</code></td></tr>
  </tbody>
</table>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Thiếu / sai chữ ký / hết hạn Bearer token → 401</div><div class="lz-nsub">Bị chặn ngay trong <code>requireAuth</code> trước khi chạm tới kiểm role hay truy vấn dữ liệu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Token hợp lệ nhưng sai vai trò → 403 FORBIDDEN_ROLE</div><div class="lz-nsub">Bị chặn trong <code>requireRole('RECEPTIONIST', 'ADMIN')</code> khi một <code>PATIENT</code> cố gọi endpoint xác nhận lịch.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Mã bản ghi không tồn tại → 404 RESOURCE_NOT_FOUND (403 vs 404: IDOR khác gì liệt kê ID?)</div><div class="lz-nsub"><strong>IDOR</strong> là đọc/sửa trộm dữ liệu người khác, còn <strong>liệt kê ID (ID Enumeration)</strong> là dò xem một mã ID có tồn tại trong hệ thống hay không. Trả <code>403</code> chặn được IDOR nhưng vẫn <em>tiết lộ rằng ID đó có tồn tại</em>, còn trả <code>404</code> thì không lộ gì cả. Nên chọn <code>404</code> khi dữ liệu nhạy cảm như hồ sơ bệnh án ở môi trường thật; còn trong demo WDP301 này ta trả <code>403 FORBIDDEN_OWNER</code> để nhìn rõ chốt kiểm chủ sở hữu khi rà soát.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Token hợp lệ nhưng không phải chủ → 403 FORBIDDEN_OWNER · Đúng chủ → 200 OK</div><div class="lz-nsub">So sánh tường minh <code>apt.patientId === req.user.id</code> để khoá chặt lỗ hổng IDOR.</div></div></div>
</div>
<p>Để tìm hiểu thêm mô hình phân quyền RBAC/ABAC và thiết kế cổng phân quyền tập trung, xem <a href="/courses/nodejs/learn?lessonSlug=nodejs-8-3-requireauth-phan-quyen">khoá Node.js bài 8.3</a> và <a href="/courses/authentication/learn?lessonSlug=auth-9-1-phan-quyen-la-gi">khoá Authentication bài 9.1</a>.</p>

<h3>6. Chạy Express 5 thật trong tiến trình: đăng nhập, refresh xoay vòng, 401 vs 403 và chặn IDOR tận mắt</h3>
<p>Tiếp nối kiến trúc sạch từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>, ta tách riêng hàm tạo app (<code>app.mjs</code>), module xác thực (<code>auth.mjs</code>), module bảo mật vòng ngoài (<code>security.mjs</code>) và tệp mở cổng chạy server (<code>server.mjs</code>). Cách tách này cho phép gọi toàn bộ chuỗi middleware Express 5 chạy thật trong tiến trình mà không cần mở cổng mạng — còn trên máy của bạn, khi chạy <code>node server.mjs</code> rồi gọi bằng Postman hoặc <code>curl</code>, mã trạng thái và JSON trả về hoàn toàn giống hệt.</p>
<p>Trước tiên là module <code>chay/wdp301-d3-2-bao-mat-api/auth.mjs</code> dùng chung cho mọi thành viên gắn lên route của mình:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d3-2-bao-mat-api/auth.mjs</span>
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { AppError } from './errors.mjs';

export function signAccessToken(user, secret, expiresIn = '15m') {
  return jwt.sign(
    { sub: user.id, role: user.role },
    secret,
    { algorithm: 'HS256', expiresIn }
  );
}

export function generateRefreshToken() {
  return crypto.randomBytes(32).toString('base64url');
}

export function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function createRequireAuth(jwtSecret) {
  return function requireAuth(req, _res, next) {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return next(new AppError(401, 'MISSING_TOKEN', 'Vui long dang nhap de tiep tuc'));
    }
    const token = header.slice(7).trim();
    try {
      const payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
      req.user = { id: payload.sub, role: payload.role };
      return next();
    } catch (err) {
      if (err instanceof jwt.TokenExpiredError) {
        return next(new AppError(401, 'TOKEN_EXPIRED', 'Phien dang nhap da het han, hay lam moi token'));
      }
      return next(new AppError(401, 'INVALID_TOKEN', 'Token xac thuc khong hop le'));
    }
  };
}

export function requireRole(...allowedRoles) {
  return function checkRole(req, _res, next) {
    if (!req.user) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Chua xac thuc nguoi dung'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError(403, 'FORBIDDEN_ROLE', 'Ban khong co vai tro phu hop cho thao tac nay'));
    }
    return next();
  };
}</code></pre>

<p>Tiếp theo là phần xoay vòng Refresh Token và các route kiểm quyền sở hữu / vai trò trong <code>chay/wdp301-d3-2-bao-mat-api/app.mjs</code> (dùng kho <code>Map</code> bộ nhớ để chạy thử mà không cần dựng máy chủ MongoDB; khi ráp vào dự án thật của nhóm, bạn chỉ cần tráo sang tầng Repository Mongoose đã học ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/wdp301-d3-2-bao-mat-api/app.mjs (Express 5 tự chuyển lỗi ném ra tới error handler)</span>
app.post('/api/v1/auth/refresh', (req, res) =&gt; {
  const cookies = parseCookies(req.headers.cookie);
  const rawRefresh = cookies.refreshToken;
  if (!rawRefresh) throw new AppError(401, 'MISSING_REFRESH_TOKEN', 'Thieu refresh token');

  const session = refreshSessions.get(hashToken(rawRefresh));
  if (!session || Date.now() &gt; session.expiresAt) {
    throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token khong hop le hoac da het han');
  }
  if (session.status === 'ROTATED') {
    <span class="tok-comment">// Tái dùng token đã xoay vòng -&gt; thu hồi TOÀN BỘ phiên đang hoạt động của user này</span>
    for (const s of refreshSessions.values()) {
      if (s.userId === session.userId &amp;&amp; s.status === 'ACTIVE') s.status = 'REVOKED';
    }
    throw new AppError(401, 'REFRESH_TOKEN_REUSED', 'Phat hien tai dung token cu, da thu hoi toan bo phien dang nhap');
  }
  if (session.status === 'REVOKED') {
    throw new AppError(401, 'REFRESH_TOKEN_REVOKED', 'Phien dang nhap nay da bi thu hoi, vui long dang nhap lai');
  }

  session.status = 'ROTATED';
  const nextRawRefresh = generateRefreshToken();
  refreshSessions.set(hashToken(nextRawRefresh), {
    userId: session.userId, email: session.email, role: session.role,
    status: 'ACTIVE', expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000
  });
  const accessToken = signAccessToken({ id: session.userId, role: session.role }, jwtSecret, '15m');
  setRefreshCookie(res, nextRawRefresh);
  return res.status(200).json({ success: true, data: { accessToken } });
});

<span class="tok-comment">// Huỷ lịch hẹn: chỉ vai trò PATIENT hoặc ADMIN, và nếu là PATIENT phải là chủ lịch (chống IDOR)</span>
app.patch('/api/v1/appointments/:id/cancel', requireAuth, requireRole('PATIENT', 'ADMIN'), (req, res) =&gt; {
  const apt = appointments.get(req.params.id);
  if (!apt) throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Khong tim thay lich hen');
  if (apt.patientId !== req.user.id &amp;&amp; req.user.role !== 'ADMIN') {
    throw new AppError(403, 'FORBIDDEN_OWNER', 'Ban chi duoc huy lich hen cua chinh minh');
  }
  apt.status = 'CANCELLED';
  return res.status(200).json({ success: true, data: apt });
});

<span class="tok-comment">// Xác nhận lịch hẹn: chỉ RECEPTIONIST hoặc ADMIN (chặn theo role)</span>
app.patch('/api/v1/appointments/:id/confirm', requireAuth, requireRole('RECEPTIONIST', 'ADMIN'), (req, res) =&gt; {
  const apt = appointments.get(req.params.id);
  if (!apt) throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Khong tim thay lich hen');
  apt.status = 'CONFIRMED';
  return res.status(200).json({ success: true, data: apt });
});</code></pre>

<p>Chạy thật <strong>Demo 2</strong> (<code>node chay/wdp301-d3-2-bao-mat-api/02-luong-auth-va-chan-idor.mjs</code>) và kiểm chứng từng tình huống — sai mật khẩu, thiếu/sai/hết hạn token (<code>401</code>), sai role (<code>403</code>), chặn IDOR khi An đọc và huỷ lịch của Bình (<code>403</code>), cùng phát hiện tái dùng Refresh Token thu hồi sạch phiên:</p>

<div class="out">1) Dang nhap sai mat khau: 401 INVALID_CREDENTIALS - Email hoac mat khau khong dung
2) Dang nhap An (PATIENT): 200 role= PATIENT
   Set-Cookie flags: refreshToken=&lt;an-bot&gt;; HttpOnly; SameSite=Strict; Path=/api/v1/auth; Max-Age=604800; Secure
3a) Khong gui token: 401 MISSING_TOKEN
3b) Token sai chu ky: 401 INVALID_TOKEN
3c) Token het han: 401 TOKEN_EXPIRED
4a) PATIENT goi /confirm (sai role): 403 FORBIDDEN_ROLE
4b) RECEPTIONIST goi /confirm: 200 status= CONFIRMED
5a) An xem lich cua minh (apt-1): 200 patientId= u-an
5b) IDOR - An xem lich cua Binh (apt-2): 403 FORBIDDEN_OWNER
5c) IDOR - An huy lich cua Binh (apt-2): 403 FORBIDDEN_OWNER
6a) Refresh lan 1 (xoay vong): 200 co accessToken moi= true
6b) Tai dung refresh cookie cu: 401 REFRESH_TOKEN_REUSED
6c) Refresh cookie moi cung bi thu hoi: 401 REFRESH_TOKEN_REVOKED</div>

<p>Hãy để ý ba dòng <code>6a</code>, <code>6b</code> và <code>6c</code>: sau khi An xoay vòng cookie 1 sang cookie 2, có ai đó mang lại cookie 1 cũ đi gọi <code>/refresh</code> (<code>6b</code> → <code>401 REFRESH_TOKEN_REUSED</code>). Ngay lập tức hệ thống thu hồi luôn cả cookie 2 (<code>6c</code> → <code>401 REFRESH_TOKEN_REVOKED</code>) để đá văng kẻ trộm khỏi phiên đăng nhập.</p>

<h3>7. CORS cấu hình đúng và Rate Limit chặn dò mật khẩu</h3>
<h4>CORS (Cross-Origin Resource Sharing — Chia sẻ tài nguyên khác nguồn gốc) sao cho không hỏng cookie</h4>
<p>Hãy hình dung trình duyệt như anh bảo vệ gác cổng toà nhà React frontend (<code>http://localhost:5173</code>). Khi JavaScript trên trang đó gửi request sang toà nhà Express backend (<code>http://localhost:5000</code> — chỉ cần khác cổng là đã khác <strong>origin — nguồn gốc</strong>, xem lại bảng phân biệt Origin và Site ở Mục 4), trình duyệt sẽ chặn JavaScript đọc phản hồi trừ khi backend trả về header <code>Access-Control-Allow-Origin</code> ghi rõ cho phép đúng nguồn gốc ấy.</p>
<p>Hai lỗi CORS kinh điển gần như đồ án sinh viên nào cũng từng vấp:</p>
<ul>
  <li><strong>Gọi <code>app.use(cors())</code> trống trơn không tham số:</strong> Express sẽ trả <code>Access-Control-Allow-Origin: *</code>, mở cửa cho mọi trang web lạ trên Internet gọi API của bạn từ trình duyệt nạn nhân.</li>
  <li><strong>Ghép <code>origin: '*'</code> chung với <code>credentials: true</code>:</strong> trình duyệt <strong>cấm tuyệt đối</strong> dấu sao <code>*</code> khi request có đính kèm cookie! Nếu Refresh Token nằm trong cookie <code>HttpOnly</code>, bạn <em>bắt buộc</em> phải khai báo danh sách whitelist tường minh đọc từ <code>process.env.CORS_ORIGINS</code> và bật <code>credentials: true</code>.</li>
</ul>
<div class="note-ct"><strong>Thực tế trên web cuongthai.com:</strong> Khi triển khai thật trên <code>cuongthai.com</code>, frontend Next.js và backend Node.js/Express chạy sau reverse proxy nginx và chỉ chấp nhận đúng các origin tin cậy của hệ thống — không bao giờ mở dấu sao <code>*</code> đi kèm cookie phiên.</div>

<h4>Rate Limit đăng nhập (2 lớp độc lập để chặn cả Brute-force lẫn Credential Stuffing)</h4>
<p>Nếu route <code>POST /api/v1/auth/login</code> không có giới hạn tần suất, kẻ xấu có thể viết một script 10 dòng thử hàng nghìn mật khẩu mỗi phút vào một tài khoản (<strong>brute-force — dò vét cạn</strong>) hoặc xoay vòng danh sách hàng nghìn email/mật khẩu bị rò từ trang khác (<strong>credential stuffing — nhồi tài khoản rò rỉ</strong>). Kể cả khi dùng bcrypt làm chậm mỗi lần băm, hàng trăm request song song vẫn đủ làm ngốn sạch CPU. Để chặn đứng <em>cả hai</em> kịch bản và trả về mã <code>429 Too Many Requests</code> kèm header <code>Retry-After</code>, bạn cần kết hợp <strong>hai bộ đếm độc lập</strong>:</p>
<ul>
  <li><strong>Giới hạn theo cặp <code>IP + email</code></strong> (vd 5 lần / 15 phút): chặn dò vét cạn vào một tài khoản cụ thể mà không làm ảnh hưởng người khác dùng chung Wi-Fi trường/văn phòng.</li>
  <li><strong>Giới hạn riêng theo <code>IP</code>, độc lập với email</strong> (vd 20 lần / 15 phút): chính lớp này mới thực sự <strong>chặn credential stuffing</strong>. Nếu chỉ khoá theo <code>IP:email</code>, kẻ xấu xoay sang email mới ở mỗi request thì mỗi email lại có một bộ đếm mới toanh và lọt qua dễ dàng!</li>
</ul>
<div class="callout warn"><strong>Lưu ý sống còn khi chạy sau nginx hoặc reverse proxy — bật <code>trust proxy</code> và đọc <code>req.ip</code>:</strong> Khi Express chạy sau nginx (như mô hình của <code>cuongthai.com</code> hay triển khai VPS), mọi kết nối TCP tới Node đều xuất phát từ nginx nên <code>req.socket.remoteAddress</code> của mọi người dùng đều giống hệt nhau (chính là IP nội bộ của nginx, vd <code>127.0.0.1</code>)! Nếu rate limiter khoá bằng <code>req.socket.remoteAddress</code>, hai hậu quả xảy ra ngay: (1) khoá <code>IP:email</code> biến thành khoá theo <em>email đơn thuần</em>, cho phép kẻ xấu cố ý khoá tài khoản của nạn nhân; và (2) giới hạn theo IP sẽ khoá nhầm <em>toàn bộ người dùng</em> đang đi qua nginx. Cách sửa: cấu hình <code>app.set('trust proxy', 1)</code> (đúng số lớp proxy tin cậy — không đặt <code>true</code> bừa bãi nếu cổng Node mở thẳng ra Internet) và đọc <code>req.ip</code> thay cho <code>req.socket.remoteAddress</code>.</div>
<p>Trong dự án nhóm, bạn nên dùng gói phổ biến như <code>express-rate-limit</code> (kèm tuỳ chọn <code>skipSuccessfulRequests: true</code> và kho Redis nếu chạy nhiều bản sao server); dưới đây là bản cài đặt 2 lớp gọn sạch trong <code>security.mjs</code> để bạn nhìn rõ từng dòng cơ chế hoạt động:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d3-2-bao-mat-api/security.mjs</span>
import cors from 'cors';
import { AppError } from './errors.mjs';

function hasDangerousKey(value) {
  if (!value || typeof value !== 'object') return false;
  if (Array.isArray(value)) return value.some(hasDangerousKey);
  for (const key of Object.keys(value)) {
    if (key.startsWith('$') || key.includes('.')) return true;
    if (hasDangerousKey(value[key])) return true;
  }
  return false;
}

export function rejectNoSqlOperators(req, _res, next) {
  if (hasDangerousKey(req.body) || hasDangerousKey(req.query) || hasDangerousKey(req.params)) {
    return next(
      new AppError(400, 'NOSQL_INJECTION_BLOCKED', 'Du lieu chua ky tu truy van khong hop le ($ hoac .)')
    );
  }
  return next();
}

export function createCorsMiddleware(allowedOrigins) {
  const whitelist = new Set(allowedOrigins);
  return cors({
    origin(origin, callback) {
      if (!origin || whitelist.has(origin)) return callback(null, true);
      return callback(new AppError(403, 'CORS_ORIGIN_DENIED', 'Nguon goi API khong nam trong danh sach cho phep'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
  });
}

export function createLoginRateLimiter({
  windowMs = 15 * 60 * 1000,
  maxAttempts = 5,
  maxIpAttempts = 20
} = {}) {
  const byIpAndEmail = new Map();
  const byIpOnly = new Map();

  function consumeBucket(store, key, limit, now) {
    const record = store.get(key);
    if (!record || now &gt; record.resetAt) {
      store.set(key, { count: 1, resetAt: now + windowMs });
      return { blocked: false, retryAfterSec: 0 };
    }
    if (record.count &gt;= limit) {
      const retryAfterSec = Math.max(1, Math.ceil((record.resetAt - now) / 1000));
      return { blocked: true, retryAfterSec };
    }
    record.count += 1;
    return { blocked: false, retryAfterSec: 0 };
  }

  return function loginRateLimiter(req, res, next) {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : 'unknown';
    <span class="tok-comment">// Dùng req.ip (kết hợp app.set('trust proxy', 1) sau nginx) thay vì chỉ req.socket.remoteAddress</span>
    const ip = req.ip || req.socket?.remoteAddress || '127.0.0.1';
    const now = Date.now();

    <span class="tok-comment">// Lớp 1: giới hạn độc lập theo IP (chặn credential stuffing xoay vòng nhiều email)</span>
    const ipCheck = consumeBucket(byIpOnly, ip, maxIpAttempts, now);
    if (ipCheck.blocked) {
      res.setHeader('Retry-After', String(ipCheck.retryAfterSec));
      return next(new AppError(429, 'TOO_MANY_REQUESTS', 'Dia chi IP nay thu dang nhap qua nhieu lan, vui long cho mot lat roi thu lai'));
    }

    <span class="tok-comment">// Lớp 2: giới hạn theo cặp IP + email (chặn brute-force một tài khoản cụ thể)</span>
    const pairCheck = consumeBucket(byIpAndEmail, &#96;&#36;{ip}:&#36;{email}&#96;, maxAttempts, now);
    if (pairCheck.blocked) {
      res.setHeader('Retry-After', String(pairCheck.retryAfterSec));
      return next(new AppError(429, 'TOO_MANY_REQUESTS', 'Ban thu dang nhap qua nhieu lan, vui long cho mot lat roi thu lai'));
    }
    return next();
  };
}</code></pre>
<p>Muốn học sâu hơn về CORS, các header bảo mật CSP và chặn dò mật khẩu, xem <a href="/courses/nodejs/learn?lessonSlug=nodejs-9-1-header-csp-cors">khoá Node.js bài 9.1</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-8-4-cookie-csrf-thu-hoi">bài 8.4</a>.</p>

<h3>8. OWASP Top 10 ứng vào đồ án MERN: 3 lỗi sinh viên hay mắc nhất và bài học từ sự cố thật</h3>
<p><strong>OWASP Top 10</strong> (do tổ chức bảo mật mã nguồn mở OWASP công bố trên <code>owasp.org</code>) là bảng tổng hợp những nhóm rủi ro bảo mật nghiêm trọng nhất của ứng dụng web toàn cầu. Hãy xem 4 nhóm rủi ro hàng đầu của OWASP hiện nguyên hình ra sao trong đồ án WDP301:</p>
<table>
  <thead>
    <tr><th>Nhóm rủi ro OWASP</th><th>Biểu hiện trong đồ án MERN sinh viên</th><th>Cách bịt lỗ trong bài này</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Broken Access Control</strong> (Kiểm soát truy cập hỏng)</td><td>Quên gắn <code>requireRole</code>, hoặc có kiểm role nhưng quên kiểm chủ sở hữu (<strong>IDOR</strong>).</td><td><code>requireAuth</code> + <code>requireRole</code> + kiểm tường minh <code>resource.ownerId === req.user.id</code>.</td></tr>
    <tr><td><strong>Cryptographic Failures</strong> (Lỗi mật mã)</td><td>Lưu mật khẩu thô, băm bằng MD5/SHA-256, <code>JWT_SECRET</code> yếu/viết cứng trong code, nhét dữ liệu nhạy cảm vào JWT.</td><td><code>bcrypt</code> (cost &ge; 10), secret biến môi trường &ge; 32 ký tự, payload JWT tối giản.</td></tr>
    <tr><td><strong>Injection</strong> (Tiêm mã / truy vấn)</td><td>Truyền thẳng <code>req.body</code> chưa kiểm kiểu vào <code>User.findOne({ email: req.body.email })</code> → <strong>NoSQL Injection</strong> (<code>$ne</code>, <code>$gt</code>).</td><td>Ép kiểm kiểu (<code>typeof email === 'string'</code>) + middleware <code>rejectNoSqlOperators</code>.</td></tr>
    <tr><td><strong>Security Misconfiguration</strong> (Cấu hình bảo mật sai)</td><td>Commit tệp <code>.env</code> lên GitLab, CORS <code>*</code> với cookie, trả nguyên <code>err.stack</code> trong JSON lỗi.</td><td><code>.gitignore</code> + xoay vòng bí mật, CORS whitelist chặt, error handler ẩn stack trace ở production.</td></tr>
  </tbody>
</table>

<h4>Đi sâu 3 lỗi chí mạng đồ án sinh viên hay dính nhất</h4>
<ol>
  <li><strong>Lộ tệp <code>.env</code> lên GitLab:</strong> Một thành viên quên <code>.gitignore</code> (đã thiết lập ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Bài 1.3</a>) và push thẳng <code>MONGO_URI</code> cùng <code>JWT_SECRET</code> lên repo. <em>Sự cố thật có nguồn chính thống:</em> năm <strong>2016</strong>, kẻ tấn công truy cập được vào một kho lưu trữ GitHub <strong>riêng tư (private)</strong> của kỹ sư Uber, lấy được thông tin đăng nhập lưu trong đó rồi truy cập dữ liệu sao lưu trên đám mây (nguồn: công bố chính thức của Uber và hồ sơ xử phạt năm 2018 của Uỷ ban Thương mại Liên bang Hoa Kỳ — FTC). Bài học cho nhóm WDP301: <strong>repo GitLab Private KHÔNG phải két sắt</strong> để cất <code>.env</code>! Nếu lỡ push bí mật lên Git, việc xoá tệp ở commit sau hoàn toàn <strong>không</strong> làm bí mật biến mất vì ai cũng đọc lại được bằng <code>git log -p</code>. <strong>Xoay vòng (rotate) bí mật là bắt buộc</strong> (đổi ngay mật khẩu MongoDB Atlas và <code>JWT_SECRET</code>), sau đó gỡ theo dõi bằng <code>git rm --cached .env</code> và kiểm tra lại <code>.gitignore</code> (xem <a href="/courses/git/learn?lessonSlug=git-1-5-gitignore">khoá Git bài 1.5</a>). Còn việc xoá dấu vết khỏi lịch sử Git bằng <code>git filter-repo</code> hoặc BFG Repo-Cleaner là <strong>tuỳ chọn</strong> — nếu làm phải báo cả nhóm (và giảng viên nếu cần) trước khi force-push vì viết lại lịch sử trên nhánh chung ảnh hưởng tới mọi nhánh cục bộ của các thành viên.</li>
  <li><strong>NoSQL Injection (<code>&#36;ne</code>, <code>&#36;gt</code>, <code>&#36;regex</code>):</strong> Giả sử một controller viết vội <code>User.findOne({ email: req.body.email, password: req.body.password })</code>. Kẻ xấu gửi JSON <code>{"email": {"$ne": ""}, "password": {"$ne": ""}}</code>. MongoDB hiểu <code>$ne</code> là "khác chuỗi rỗng", khớp ngay bản ghi user đầu tiên trong collection (rất hay là tài khoản <code>ADMIN</code> tạo đầu tiên!) và cho đăng nhập thẳng vào hệ thống. Kể cả khi bạn đã dùng bcrypt kiểm mật khẩu, một <code>email: {"$ne": ""}</code> chưa kiểm kiểu vẫn cho phép thao túng điều kiện truy vấn. Chặn mọi key bắt đầu bằng <code>$</code> hoặc chứa dấu <code>.</code> <em>kết hợp</em> kiểm tra chặt <code>typeof email === 'string'</code> sẽ dập tắt triệt để lỗ hổng này.</li>
  <li><strong>Lộ Stack Trace (dấu vết gọi hàm) và lỗi nội bộ DB:</strong> Nếu trả <code>res.status(500).json({ error: err.message, stack: err.stack })</code>, bạn đang tự tặng cho kẻ xấu cấu trúc thư mục máy chủ, tên thư viện và địa chỉ DB nội bộ (như <code>MongoServerError: ECONNREFUSED internal-db.local:27017</code>). Nguyên tắc: chỉ ghi <code>err.stack</code> ra log phía server, còn phản hồi cho client ở môi trường <code>production</code> luôn là mã <code>500 INTERNAL_ERROR</code> chung chung (xem thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-9-4-bi-mat-va-phu-thuoc">khoá Node.js bài 9.4</a>).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng rằng <code>git rm .env</code> rồi push commit mới là mật khẩu đã an toàn.</strong> Git lưu giữ mọi ảnh chụp trong lịch sử. Dù commit #2 đã xoá <code>.env</code>, bất kỳ ai có quyền đọc repo (hoặc bot quét tự động nếu repo public) đều đọc lại nguyên vẹn commit #1 trong vài giây. Hễ bí mật đã từng lên Git là coi như đã lộ vĩnh viễn: <strong>xoay vòng bí mật là bắt buộc</strong>; viết lại lịch sử (<code>git filter-repo</code> hoặc BFG) là tuỳ chọn và phải báo cả nhóm vì force-push ảnh hưởng mọi nhánh.</p></div>

<p>Chạy thật <strong>Demo 3</strong> (<code>node chay/wdp301-d3-2-bao-mat-api/03-cors-ratelimit-va-owasp.mjs</code>) trên chính app Express 5 đó để kiểm chứng tận mắt: CORS whitelist, chặn NoSQL Injection <code>$ne</code>, Rate Limit khoá ở lần sai thứ 6 (<code>429</code>), và ẩn hoàn toàn stack trace ở môi trường production:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/wdp301-d3-2-bao-mat-api/03-cors-ratelimit-va-owasp.mjs</span>
const corsBlocked = await goi(app, {
  method: 'POST', url: '/api/v1/auth/login',
  headers: { origin: 'https://evil-phish.example' },
  body: { email: 'an.nv@example.com', password: 'AnClinic@2026' }
});

const nosqlAttack = await goi(app, {
  method: 'POST', url: '/api/v1/auth/login',
  body: { email: { $ne: '' }, password: { $ne: '' } }
});

<span class="tok-comment">// Thử sai mật khẩu 6 lần liên tiếp với cùng email -&gt; lần 6 bị chặn 429</span>
for (let i = 1; i &lt;= 6; i++) {
  const r = await goi(app, {
    method: 'POST', url: '/api/v1/auth/login',
    body: { email: 'binh.tt@example.com', password: &#96;GuessPass&#36;{i}&#96; }
  });
  <span class="tok-comment">// in ra HTTP 401 x5, sau đó HTTP 429 TOO_MANY_REQUESTS Retry-After=900s</span>
}

<span class="tok-comment">// Giới hạn độc lập theo IP (ngưỡng 8 / IP): xoay vòng email mới vẫn bị chặn 429</span>
for (const victimEmail of ['victim1@example.com', 'victim2@example.com']) {
  const r = await goi(app, {
    method: 'POST', url: '/api/v1/auth/login',
    body: { email: victimEmail, password: 'LeakedPassword!1' }
  });
}

<span class="tok-comment">// Giả lập lỗi DB nội bộ ở chế độ production (nhớ xoá route debug trước khi deploy!)</span>
const crashRes = await goi(app, { url: '/api/v1/debug/crash' });</code></pre>
<div class="out">1a) CORS origin trong whitelist: 200 allow-origin= http://localhost:5173 allow-credentials= true
1b) CORS origin ngoai whitelist: 403 CORS_ORIGIN_DENIED allow-origin= none
2) NoSQL Injection ($ne): 400 NOSQL_INJECTION_BLOCKED - Du lieu chua ky tu truy van khong hop le ($ hoac .)
3) Rate limit dang nhap (gioi han 5 lan / 15 phut):
   Lan 1: HTTP 401 INVALID_CREDENTIALS
   Lan 2: HTTP 401 INVALID_CREDENTIALS
   Lan 3: HTTP 401 INVALID_CREDENTIALS
   Lan 4: HTTP 401 INVALID_CREDENTIALS
   Lan 5: HTTP 401 INVALID_CREDENTIALS
   Lan 6: HTTP 429 TOO_MANY_REQUESTS Retry-After=900s
3b) Rate limit doc lap theo IP (gioi han 8 lan / IP, xoay vong email khac nhau):
   Thu victim1@example.com: HTTP 401 INVALID_CREDENTIALS
   Thu victim2@example.com: HTTP 429 TOO_MANY_REQUESTS Retry-After=900s
4) Loi he thong o production: 500 {"success":false,"error":{"code":"INTERNAL_ERROR","message":"He thong gap su co tam thoi, vui long thu lai sau"}}
   Co lo stack trace hoac ten DB noi bo khong: false</div>

<p>Để chạy chính API này trên máy của bạn (Node 22+) và tự tay tái hiện <code>401</code>, <code>403</code> (chặn IDOR), xoay vòng refresh token và chặn NoSQL injection bằng <code>curl</code>, hãy khởi động <code>server.mjs</code> (để ý cách nó từ chối khởi động ngay nếu thiếu hoặc quá ngắn biến <code>JWT_SECRET</code> — đúng nguyên lý cấu hình của The Twelve-Factor App):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Chạy trên máy bạn (Node 22+) bên trong thư mục chay/wdp301-d3-2-bao-mat-api/</span>
JWT_SECRET="replace-with-32-plus-random-chars-local-only" CORS_ORIGINS="http://localhost:5173" node server.mjs

<span class="tok-comment"># 2. Đăng nhập tài khoản An và lưu cookie refresh HttpOnly vào cookies.txt (chép data.accessToken ra ngoài)</span>
curl -i -c cookies.txt -X POST http://localhost:5000/api/v1/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"an.nv@example.com","password":"AnClinic@2026"}'

<span class="tok-comment"># 3. Tự tái hiện 401 MISSING_TOKEN (gọi API riêng tư không kèm header Authorization)</span>
curl -i http://localhost:5000/api/v1/appointments/apt-1

<span class="tok-comment"># 4. Tự tái hiện 403 FORBIDDEN_OWNER (IDOR: An dùng Bearer token của mình đọc lịch apt-2 của Bình)</span>
curl -i http://localhost:5000/api/v1/appointments/apt-2 &#92;
  -H "Authorization: Bearer &lt;DAN_ACCESS_TOKEN_CUA_AN_VAO_DAY&gt;"

<span class="tok-comment"># 5. Tự tái hiện xoay vòng refresh (200) rồi gửi lại cookie cũ (401 REFRESH_TOKEN_REUSED)</span>
curl -i -b cookies.txt -c cookies-next.txt -X POST http://localhost:5000/api/v1/auth/refresh
curl -i -b cookies.txt -X POST http://localhost:5000/api/v1/auth/refresh

<span class="tok-comment"># 6. Thử bắn NoSQL injection (API sẽ trả ngay 400 NOSQL_INJECTION_BLOCKED)</span>
curl -i -X POST http://localhost:5000/api/v1/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":{"$ne":""},"password":{"$ne":""}}'</code></pre>
<div class="callout warn"><strong>Lưu ý cờ <code>Secure</code> khi thử <code>curl</code> trên HTTP cục bộ:</strong> <code>server.mjs</code> mặc định đặt <code>NODE_ENV=development</code> nên cookie tạm bỏ cờ <code>Secure</code> để chạy trên <code>http://localhost:5000</code>. Nếu bạn bật <code>NODE_ENV=production</code> ở máy cá nhân, header <code>Set-Cookie</code> sẽ gắn thêm <code>; Secure</code> — khi đó <code>curl -b cookies.txt</code> gọi qua <code>http://</code> thường sẽ <strong>không gửi lại cookie</strong> (và API trả <code>401 MISSING_REFRESH_TOKEN</code>). Hãy giữ <code>NODE_ENV=development</code> khi thử trên HTTP cục bộ, và chỉ bật <code>NODE_ENV=production</code> khi chạy sau HTTPS (vd nginx có chứng chỉ TLS).</div>

<h3>9. Sản phẩm nộp được: Checklist rà soát bảo mật cho Merge Request GitLab &amp; Review Iteration</h3>
<p>Chép bản đầy đủ từ tệp <code>chay/wdp301-d3-2-bao-mat-api/checklist-bao-mat-api.md</code> vào mẫu mô tả Merge Request trên GitLab của nhóm (và kẹp kết quả rà soát vào thư mục bằng chứng kiểm thử On-going trên OneDrive):</p>
<pre><code class="language-text"># Checklist rà soát bảo mật API (dán vào mô tả MR trên GitLab)
- [ ] Mật khẩu băm async bằng bcrypt (cost &gt;= 10), kiểm 8-72 byte; schema Mongoose có select: false; login luôn chạy bcrypt.compare (kể cả dummy hash)
- [ ] Route /register gán cứng role: 'PATIENT', KHÔNG nhận role từ req.body (chống Mass Assignment)
- [ ] JWT_SECRET đọc từ env (&gt;= 32 ký tự), KHÔNG có giá trị mặc định trong code
- [ ] .env nằm trong .gitignore; repo chỉ chứa .env.example với dữ liệu giả
- [ ] JWT payload chỉ chứa sub + role; jwt.verify luôn khoá algorithms: ['HS256']
- [ ] Access token ngắn hạn (15m) + Refresh token lưu bản băm SHA-256, có xoay vòng &amp; thu hồi
- [ ] Route riêng tư gắn requireAuth (401), đúng role gắn requireRole (403)
- [ ] Mọi endpoint thao tác tài nguyên cá nhân kiểm quyền sở hữu (ownerId === req.user.id) chống IDOR
- [ ] CORS chỉ mở whitelist CORS_ORIGINS; /login có rate limiter 2 lớp (IP+email và IP độc lập) dùng req.ip + trust proxy
- [ ] Đầu vào kiểm kiểu dữ liệu và chặn key chứa $ hoặc . (chống NoSQL injection)
- [ ] Error handler ẩn err.stack ở production; route debug đã xoá trước khi merge</code></pre>

<p>Theo syllabus chính thức WDP301 (FLM <code>sylID 12037</code>), các đợt đánh giá On-going và thuyết trình cuối (45 phút/nhóm) chấm trên tài liệu nộp, mã nguồn và LOC quy đổi theo độ phức tạp và chất lượng; tiêu chí kiểm tra bảo mật cụ thể do giảng viên lớp quyết định. Bảng dưới đây là gợi ý để nhóm tự rà soát trước buổi review:</p>
<table>
  <thead>
    <tr><th>Gợi ý các điểm giảng viên có thể kiểm tra (rubric thật do giảng viên lớp quyết định)</th><th>Dấu hiệu làm tốt (chất lượng &amp; độ tin cậy cao)</th><th>Cờ đỏ cần tránh trước buổi review</th></tr>
  </thead>
  <tbody>
    <tr><td>Sạch sẽ CSDL &amp; repo GitLab</td><td>Mật khẩu lưu dạng <code>$2b$10$...</code>; không có <code>.env</code> trong lịch sử Git; có sẵn <code>.env.example</code>.</td><td>Lưu mật khẩu thô hoặc để lộ chuỗi kết nối MongoDB Atlas lên GitLab.</td></tr>
    <tr><td>Thử phá trực tiếp bằng Postman / DevTools</td><td>Thiếu/hết hạn token → <code>401</code>; sai role hoặc đụng ID người khác → <code>403</code>.</td><td>Bệnh nhân huỷ được lịch của bệnh nhân khác (IDOR), hoặc lỗi auth trả <code>200</code>/<code>500</code>.</td></tr>
    <tr><td>Hiểu rõ mã nguồn khi trao đổi</td><td>Giải thích mạch lạc lý do dùng 2 token, chỗ lưu refresh token và thứ tự middleware.</td><td>Chép code auth trên mạng nhưng không phân biệt được salt, 401 vs 403 hay CORS.</td></tr>
  </tbody>
</table>

<h3>🎯 Giảng viên hay hỏi</h3>
<ol>
  <li><strong>Câu 1 (CQ4.3 &amp; CQ7.2): "Vì sao nhóm em phải dùng cả Access Token lẫn Refresh Token thay vì phát một JWT sống 7 ngày như Bài 3.1 cho đơn giản?"</strong>
    <ul>
      <li><strong>Trả lời tốt:</strong> "JWT thuần không lưu trạng thái nên server không thể thu hồi trước khi hết hạn. Nhóm em để Access Token sống ngắn (15 phút) nhằm thu nhỏ thiệt hại nếu bị lộ, còn Refresh Token sống 7 ngày được cất trong cookie <code>HttpOnly</code> và lưu bản băm SHA-256 trong CSDL kèm xoay vòng. Nhờ vậy khi người dùng đăng xuất, bị khoá tài khoản hoặc bị tái dùng token cũ, server thu hồi được phiên ngay lập tức."</li>
      <li><strong>Trả lời kém:</strong> "Vì dùng hai token thì bảo mật hơn một token ạ." <em>(Vì sao kém: trả lời chung chung, không chạm vào bài toán thu hồi token stateless, thời gian phơi nhiễm hay cách lưu/xoay vòng.)</em></li>
    </ul>
  </li>
  <li><strong>Câu 2 (CQ6.2): "Phân biệt 401 và 403? Nếu Bệnh nhân A dùng JWT hợp lệ để gọi API huỷ lịch khám của Bệnh nhân B thì hệ thống trả mã gì và kiểm tra ở đâu?"</strong>
    <ul>
      <li><strong>Trả lời tốt:</strong> "<code>401 Unauthorized</code> là chưa xác thực (thiếu token, sai chữ ký hoặc hết hạn — chặn ở <code>requireAuth</code>). <code>403 Forbidden</code> là đã xác thực nhưng không đủ quyền. Khi Bệnh nhân A cố huỷ lịch của Bệnh nhân B, request đi qua được <code>requireAuth</code> và <code>requireRole('PATIENT', 'ADMIN')</code> nhưng bị chặn ở bước kiểm quyền sở hữu (<code>apt.patientId !== req.user.id</code>) và trả về <code>403 FORBIDDEN_OWNER</code> để chống IDOR."</li>
      <li><strong>Trả lời kém:</strong> "401 là lỗi đăng nhập, 403 là không tìm thấy trang, và middleware <code>requireRole('PATIENT')</code> của em đã chặn rồi ạ." <em>(Vì sao kém: 403 là cấm truy cập chứ không phải không tìm thấy, và kiểm vai trò không hề ngăn được IDOR giữa hai tài khoản cùng vai trò PATIENT.)</em></li>
    </ul>
  </li>
  <li><strong>Câu 3 (CLO4): "Giả sử một bạn trong nhóm lỡ commit tệp <code>.env</code> chứa mật khẩu MongoDB Atlas lên repo GitLab Private của nhóm, em xử lý theo thứ tự nào?"</strong>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Bước 1, coi như toàn bộ bí mật trong tệp đã bị lộ và lập tức đổi mật khẩu user MongoDB Atlas cùng <code>JWT_SECRET</code> — vì kể cả repo Private, mật khẩu cũ vẫn còn trong lịch sử Git. Bước 2, gỡ tệp khỏi Git bằng <code>git rm --cached .env</code>, kiểm tra <code>.env</code> đã nằm trong <code>.gitignore</code>, commit thay đổi và chỉ chia sẻ cấu trúc biến qua <code>.env.example</code>. Xoay vòng bí mật là bắt buộc; viết lại lịch sử bằng <code>git filter-repo</code> hoặc BFG để xoá hẳn tệp cũ là tuỳ chọn và phải báo cả nhóm (cùng giảng viên nếu cần) vì force-push lên nhánh chung ảnh hưởng tới mọi nhánh."</li>
      <li><strong>Trả lời kém:</strong> "Em xoá tệp <code>.env</code> trong VS Code rồi push commit mới là xong, repo nhóm để Private nên không sao." <em>(Vì sao kém: commit cũ vẫn giữ nguyên tệp <code>.env</code> trong lịch sử <code>git log -p</code>.)</em></li>
    </ul>
  </li>
  <li><strong>Câu 4 (CQ7.3): "Tại sao không dùng SHA-256 băm mật khẩu? Và nếu thầy gửi <code>{"email": {"$ne": null}}</code> vào API đăng nhập của nhóm thì chuyện gì xảy ra?"</strong>
    <ul>
      <li><strong>Trả lời tốt:</strong> "SHA-256 chạy quá nhanh và không có salt tích hợp nên kẻ xấu có DB bị rò sẽ dò vét cạn cực nhanh trên GPU, trong khi bcrypt có salt ngẫu nhiên riêng từng mật khẩu và cost factor cố tình làm chậm. Với payload <code>$ne</code>, middleware <code>rejectNoSqlOperators</code> của nhóm chặn mọi key bắt đầu bằng <code>$</code> hoặc chứa dấu <code>.</code> và trả ngay <code>400</code>, đồng thời handler đăng nhập cũng ép kiểm <code>typeof email === 'string'</code> trước khi truy vấn DB."</li>
      <li><strong>Trả lời kém:</strong> "Vì SHA-256 là thuật toán cũ bị bẻ khoá rồi, còn Mongoose tự động chống hết tấn công ạ." <em>(Vì sao kém: SHA-256 vẫn rất mạnh cho băm tệp/refresh token — nó sai cho mật khẩu vì quá nhanh; và Mongoose không tự chặn NoSQL injection nếu bạn truyền thẳng object chưa kiểm kiểu.)</em></li>
    </ul>
  </li>
</ol>
<div class="callout warn"><strong>Trắc nghiệm tình huống nhanh (tự chọn trước khi xem đáp án):</strong>
<ol>
  <li>Bạn làm FE bật <code>credentials: 'include'</code> trong <code>fetch()</code> để trình duyệt gửi cookie <code>HttpOnly</code>, còn bạn làm BE cấu hình <code>cors({ origin: '*', credentials: true })</code>. Trình duyệt sẽ phản ứng thế nào?
  <br><strong>Đáp án:</strong> Trình duyệt chặn ngay request và báo lỗi CORS — chuẩn trình duyệt cấm tuyệt đối kết hợp <code>Access-Control-Allow-Origin: *</code> với <code>Access-Control-Allow-Credentials: true</code>. BE bắt buộc phải trả đúng origin cụ thể nằm trong whitelist (vd <code>http://localhost:5173</code>).</li>
  <li>Một thành viên viết <code>POST /api/v1/appointments</code> rồi lấy <code>const { patientId, doctorId, slotId } = req.body;</code> để lưu lịch. Bệnh nhân A gửi ID của Bệnh nhân B vào <code>patientId</code>. Đây là lỗ hổng gì?
  <br><strong>Đáp án:</strong> Broken Access Control / IDOR (tin vào định danh do client tự khai). Luôn lấy <code>patientId</code> duy nhất từ <code>req.user.id</code> do <code>requireAuth</code> gắn vào sau khi xác minh JWT.</li>
</ol></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Quét bí mật tự động trước khi mã vào nhánh chung:</strong> các đội dự án doanh nghiệp (như khi bạn đi OJT tại FPT Software) bật pre-commit hook và GitLab Secret Detection để chặn đứng commit chứa API key, chuỗi kết nối DB hay khoá riêng ngay từ bước đẩy code (bạn sẽ dựng bot rà soát diff CI ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3</a>).</li>
  <li><strong>Không gửi tệp <code>.env</code> qua nhóm chat:</strong> bí mật môi trường production nằm trong biến được bảo vệ của CI/CD hoặc trình quản lý bí mật chuyên dụng (Vault, AWS Secrets Manager, Doppler), không bao giờ dán lên nhóm Zalo/Slack/Teams.</li>
  <li><strong>Dùng thư viện chuẩn cộng thêm bộ nhớ chia sẻ:</strong> trên Express production, nhóm cài thêm <code>helmet</code> để thiết lập HTTP security header, dùng <code>express-rate-limit</code> nối với Redis (để nhiều container backend dùng chung một bộ đếm) và dùng thư viện lược đồ như Zod/Joi để ép kiểu chặt mọi đầu vào (tự động chặn luôn object <code>$ne</code>).</li>
  <li><strong>Kịch bản bảo mật nằm ngay trong bộ test tự động:</strong> mỗi endpoint quan trọng đều có test API tự động kiểm tra đủ <code>401</code> (thiếu token), <code>403</code> (sai role) và <code>403</code> (IDOR tài nguyên người khác) để một lần tái cấu trúc code sau này không bao giờ vô tình gỡ nhầm middleware (sẽ thực hành ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Em hãy kể một lỗi bảo mật em từng phát hiện hoặc xử lý trong đồ án nhóm?" (Mẫu trả lời theo khung STAR cho phỏng vấn OJT)</strong>
    <ul>
      <li><strong>Situation (Bối cảnh):</strong> Ở Iteration 2 của đồ án MERN đặt lịch phòng khám nhóm 5 người, nhóm em rà soát lại API huỷ lịch khám trước buổi chấm On-going.</li>
      <li><strong>Task (Nhiệm vụ):</strong> Em phụ trách kiểm tra lại toàn bộ phân quyền cho module quản lý lịch hẹn.</li>
      <li><strong>Action (Hành động):</strong> Em dùng chính JWT hợp lệ của Bệnh nhân A thử gửi request huỷ mã lịch của Bệnh nhân B thì phát hiện lỗ hổng IDOR vì route chỉ gắn <code>requireRole('PATIENT')</code>. Em bổ sung bước kiểm quyền sở hữu <code>appointment.patientId === req.user.id</code> (cho phép riêng <code>ADMIN</code>), chuyển việc lấy <code>patientId</code> lúc tạo lịch hoàn toàn sang <code>req.user.id</code>, và viết test tự động cho đủ 3 ca 401, 403-role và 403-IDOR.</li>
      <li><strong>Result (Kết quả):</strong> Lỗi được bịt trước ngày review, đúng lúc giảng viên thử đổi ID trên Postman trong buổi chấm 45 phút thì API chặn chuẩn <code>403</code>, và cả nhóm đưa mục chống IDOR vào checklist Merge Request bắt buộc trên GitLab.</li>
    </ul>
  </li>
  <li><strong>"Em chọn lưu JWT ở <code>localStorage</code> hay <code>HttpOnly</code> cookie? Đánh đổi là gì?"</strong>
    <br><em>Trả lời ngắn gọn:</em> <code>localStorage</code> dễ bị mất token nếu web dính XSS vì JavaScript đọc được trực tiếp; cookie <code>HttpOnly</code> chặn JavaScript đọc trộm nhưng phải phòng CSRF bằng <code>SameSite=Strict/Lax</code> và CORS chặt. Cách cân bằng cho SPA là giữ Access Token ngắn hạn trong bộ nhớ RAM và cất Refresh Token trong cookie <code>HttpOnly; Secure; SameSite=Strict</code> giới hạn đúng <code>Path</code> của auth.</li>
  <li><strong>"Nếu người dùng báo mất laptop và muốn đăng xuất khẩn cấp khỏi mọi thiết bị khi hệ thống dùng JWT, em làm thế nào?"</strong>
    <br><em>Trả lời ngắn gọn:</em> Giữ Access Token thật ngắn (vd 5–15 phút) và thu hồi ngay toàn bộ bản băm Refresh Token của <code>userId</code> đó trong DB để không thiết bị nào làm mới phiên được nữa. Nếu ứng dụng nhạy cảm không chấp nhận cả vài phút còn lại của Access Token, bổ sung cơ chế chặn tức thì bằng: (1) <strong>denylist (danh sách chặn ngắn hạn)</strong> lưu trên Redis với thời gian sống bằng hạn còn lại của token, tra theo <strong><code>jti</code> (JWT ID</strong> — mã định danh ngẫu nhiên duy nhất gắn trong mỗi JWT để chặn đích danh từng thẻ), hoặc (2) trường <strong><code>tokenVersion</code> (phiên bản token)</strong> là số nguyên lưu trong hồ sơ User và nhúng vào JWT; khi tăng số này trong DB, mọi token cũ mang phiên bản trước lập tức mất hiệu lực.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Cách làm:</strong> Nếu học theo <strong>nhóm 4–6 người</strong>, Bạn A dựng middleware bảo mật + mở MR, còn Bạn B đóng vai "kẻ tấn công" cầm Postman/<code>curl</code> thử phá nhánh của Bạn A rồi duyệt MR theo checklist. <strong>Đang tự học một mình?</strong> Tự đóng cả hai vai: 10 phút đầu làm Dev dựng API, 10 phút sau đổi mũ sang Kẻ tấn công tự bắn request phá API của chính mình.</p>
<ol>
  <li>Chép các tệp trong <code>chay/wdp301-d3-2-bao-mat-api/</code> sang dự án cục bộ của bạn (đảm bảo <code>package.json</code> bật <code>"type": "module"</code> và đã cài <code>express</code>, <code>bcrypt</code>, <code>jsonwebtoken</code>, <code>cors</code>).</li>
  <li>Chạy lần lượt 3 kịch bản trong tiến trình (<code>node 01-bcrypt-va-giai-phau-jwt.mjs</code>, <code>02-luong-auth-va-chan-idor.mjs</code>, <code>03-cors-ratelimit-va-owasp.mjs</code>) và đối chiếu từng mã trạng thái in ra.</li>
  <li>Khởi động server cục bộ bằng <code>JWT_SECRET="my-local-32-character-random-secret-key" node server.mjs</code>, sau đó thử chạy lại khi bỏ biến <code>JWT_SECRET</code> để thấy server chủ động từ chối khởi động.</li>
  <li>Tự viết thêm một endpoint mới <code>PATCH /api/v1/appointments/:id/note</code> cho phép <strong>duy nhất bệnh nhân sở hữu lịch hẹn</strong> sửa trường <code>note</code> (kiểu chuỗi, tối đa 200 ký tự). Kiểm chứng bằng 3 yêu cầu: An sửa <code>apt-1</code> (ra <code>200</code>), An sửa <code>apt-2</code> của Bình (ra <code>403 FORBIDDEN_OWNER</code>), và gửi thân độc hại <code>{"note": {"$ne": ""}}</code> (ra <code>400 NOSQL_INJECTION_BLOCKED</code>).</li>
  <li>Chạy <code>git status</code> trong repo dự án của bạn và xác nhận tệp <code>.env</code> đã bị bỏ qua còn <code>.env.example</code> được theo dõi sạch sẽ.</li>
</ol>
<p><strong>Đạt khi:</strong> Server từ chối chạy nếu thiếu <code>JWT_SECRET</code> &ge; 32 ký tự; endpoint <code>/note</code> mới trả <code>200</code> cho đúng chủ, <code>401</code> khi thiếu token, <code>403</code> khi đụng lịch của bệnh nhân khác (chặn IDOR), <code>400</code> khi gặp <code>$ne</code>, và route đăng nhập trả <code>429</code> ở lần thử sai thứ 6.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Salt (muối ngẫu nhiên)</span><span class="v">Chuỗi ngẫu nhiên riêng trộn vào từng mật khẩu trước khi băm để hai mật khẩu giống nhau vẫn cho ra hai chuỗi hash khác hẳn nhau.</span></div>
  <div class="kv"><span class="k">Cost factor (hệ số chi phí băm)</span><span class="v">Tham số số vòng lặp theo hàm mũ (<code>2^cost</code>) trong bcrypt giúp cố tình làm chậm quá trình băm để chống dò mật khẩu ngoại tuyến.</span></div>
  <div class="kv"><span class="k">JWT (JSON Web Token — thẻ xác thực JSON)</span><span class="v">Chuỗi 3 phần <code>Header.Payload.Signature</code> (RFC 7519) có phần tải Base64URL ai cũng đọc được nhưng được bảo vệ chống sửa đổi bằng chữ ký mật mã.</span></div>
  <div class="kv"><span class="k">Access Token &amp; Refresh Token (thẻ truy cập &amp; thẻ làm mới)</span><span class="v">Cơ chế hai token: thẻ truy cập ngắn hạn không trạng thái đi kèm thẻ làm mới dài hạn được băm trong CSDL để xoay vòng và thu hồi được.</span></div>
  <div class="kv"><span class="k">HttpOnly Cookie (cookie khoá JavaScript)</span><span class="v">Cookie trình duyệt không cho phép mã JavaScript đọc qua <code>document.cookie</code>, giúp bảo vệ Refresh Token khỏi bị đánh cắp qua XSS.</span></div>
  <div class="kv"><span class="k">IDOR (tham chiếu đối tượng trực tiếp không an toàn)</span><span class="v">Lỗ hổng phân quyền xảy ra khi người dùng đã đăng nhập đọc hoặc sửa được bản ghi của người khác chỉ bằng cách đổi mã ID.</span></div>
  <div class="kv"><span class="k">CORS (chia sẻ tài nguyên khác nguồn gốc)</span><span class="v">Cơ chế bảo vệ của trình duyệt dựa trên header máy chủ quy định những nguồn web (origin) nào được đọc phản hồi API và gửi cookie.</span></div>
  <div class="kv"><span class="k">NoSQL Injection (tiêm toán tử truy vấn NoSQL)</span><span class="v">Kỹ thuật gửi các toán tử MongoDB như <code>$ne</code>, <code>$gt</code> qua dữ liệu JSON chưa lọc để bẻ cong điều kiện truy vấn hoặc vượt qua bước đăng nhập.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Luôn băm mật khẩu bất đồng bộ bằng <strong>bcrypt</strong> (salt ngẫu nhiên + cost &ge; 10), kiểm 8–72 byte UTF-8, ẩn <code>passwordHash</code> bằng <code>select: false</code>, gán cứng <code>role: 'PATIENT'</code> khi đăng ký (chống Mass Assignment), và chạy <code>bcrypt.compare</code> với dummy hash kèm thông báo lỗi chung khi đăng nhập sai.</li>
  <li><strong>JWT</strong> được ký chống sửa chứ <em>không</em> mã hoá bí mật: chỉ để <code>sub</code> và <code>role</code> trong payload, luôn khoá <code>algorithms: ['HS256']</code> trong <code>jwt.verify</code> và buộc <code>JWT_SECRET</code> (&ge; 32 ký tự) phải đọc từ biến môi trường.</li>
  <li>Dùng cặp <strong>Access Token ngắn hạn</strong> (lưu trong RAM) kết hợp <strong>Refresh Token xoay vòng</strong> (cất trong cookie <code>HttpOnly; SameSite=Strict</code>, lưu bản băm SHA-256 trong DB) để thu hồi ngay khi đăng xuất hoặc phát hiện tái dùng.</li>
  <li>Gắn đủ 3 chốt bảo vệ theo đúng thứ tự: <code>requireAuth</code> (<code>401</code>), <code>requireRole</code> (<code>403</code>) và <strong>kiểm quyền sở hữu</strong> (<code>403</code> chống IDOR); luôn lấy danh tính người dùng từ <code>req.user.id</code> thay vì <code>req.body</code>.</li>
  <li>Cấu hình <strong>CORS</strong> theo danh sách whitelist tường minh khi dùng cookie, đặt <strong>rate limit 2 lớp</strong> (<code>IP + email</code> và theo <code>IP</code> độc lập dùng <code>req.ip</code> + <code>trust proxy</code> khi chạy sau nginx) cho <code>/login</code>, chặn key <code>$</code>/<code>.</code> chống <strong>NoSQL injection</strong>, ẩn stack trace ở production và xoay vòng bí mật ngay nếu lỡ đưa <code>.env</code> lên Git.</li>
  <li>Tiếp theo ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-3-tinh-nang-chung">Bài 3.3</a>, bạn sẽ xây bộ tính năng dùng chung đồ án nào cũng cần (tìm kiếm an toàn, lọc, sắp xếp, phân trang, upload tệp có lọc MIME và thông báo) đặt ngay trên nền API đã bảo mật này.</li>
</ul>

<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top Ten — 10 nhóm rủi ro bảo mật ứng dụng web</span><span class="lc-sub">Tài liệu chính thống của OWASP về Broken Access Control (IDOR), lỗi mật mã, Injection và cấu hình sai.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Sổ tay thực chiến về xác minh JWT, kiểm soát truy cập, cấu hình CORS, lọc đầu vào và trả lỗi API an toàn.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">OWASP Password Storage Cheat Sheet</span><span class="lc-sub">Hướng dẫn chuẩn quốc tế về băm mật khẩu bcrypt, salt, cost factor và lưu ý giới hạn 72 byte.</span></span>
</a>
<a class="link-card" href="https://jwt.io/introduction" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Giới thiệu JSON Web Tokens (jwt.io)</span><span class="lc-sub">Giải thích trực quan 3 phần Header, Payload, Signature và các claim chuẩn theo RFC 7519.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — Nguyên lý III: Cấu hình qua biến môi trường</span><span class="lc-sub">Vì sao JWT_SECRET và chuỗi kết nối CSDL chỉ được sống trong biến môi trường, tuyệt đối không commit vào Git.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.3 — Features every project needs: search, filter, sort, upload & notifications|||3.3 — Tính năng đồ án nào cũng cần: tìm, lọc, phân trang, upload & thông báo",
      slug: "wdp301-d3-3-tinh-nang-chung",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Chuẩn hoá các tính năng chung mọi đồ án MERN đều cần: query string tìm/lọc/sắp xếp/phân trang an toàn, upload ảnh Multer kiểm Magic Bytes, thông báo trong app, email adapter và tái dùng module.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 3 · Lesson 3.3 · Iteration 2 (FLM Sessions 19–30 · CLO2, CLO3)</span>
<h2>Features every project needs: search, filter, sort, pagination, file upload and email/notifications</h2>
<p class="lead">Once authentication and core CRUD work, almost every WDP301 project hits the exact same four practical needs: searching and paginating lists safely, accepting user image uploads without opening a security hole, sending transactional emails without freezing the API, and showing an in-app notification bell. Build these once as shared team utilities in <code>src/shared/</code> so every teammate reuses clean, review-ready code instead of copy-pasting fragile snippets across five controllers.</p>

<div class="callout ok"><strong>Where this fits in the WDP301 syllabus (FLM sylID 12037):</strong> This lesson maps to <strong>Sessions 19–30</strong> (Construction phase, <strong>Iteration 2</strong> — designing, coding, self-testing, and integrating cross-cutting features across team modules). It targets <strong>CLO2</strong> (clean layered module design) and <strong>CLO3</strong> (production-ready Node.js/Express/MongoDB backend development), while reinforcing <strong>CLO4</strong> (shared team conventions). It directly prepares you for constructive questions <strong>CQ4.3</strong> (organizing shared modules and naming conventions), <strong>CQ6.2</strong> (business rules and validation per screen), and <strong>CQ7.2–CQ7.3</strong> (required backend modules and integration issues). You already know basic Express routing and Mongoose queries from <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a>; here we extend the <strong>ClinicBook (Team G03)</strong> backend from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a> with reusable platform utilities.</div>

<h3>1. Why every team project needs these four features — and why copy-pasting hurts your LOC</h3>
<p>Open almost any real web application — ClinicBook, an e-commerce store, a room booking app, or a task board — and look at what appears on nearly every screen:</p>
<ul>
  <li>A search box, status dropdown, column sort arrow, and page switcher (<code>1, 2, 3…</code>) on lists of appointments, doctors, orders, or users.</li>
  <li>An image upload button for a user avatar, doctor photo, product thumbnail, or medical attachment.</li>
  <li>A confirmation email or reminder when an important event happens (booking confirmed, appointment cancelled, password reset).</li>
  <li>A notification bell icon with a red unread badge in the top navigation bar.</li>
</ul>
<p>In many student teams, five members build five different modules (<code>appointments</code>, <code>doctors</code>, <code>patients</code>, <code>reviews</code>, <code>records</code>) and each person invents their own query parameter names (<code>?keyword=</code> vs <code>?q=</code>, <code>?pageSize=</code> vs <code>?limit=</code>) and copies a broken regex search into every controller. The result is a nightmare for the front-end developer in Chapter 4 and a red flag during the 45-minute panel review.</p>
<p>Remember how WDP301 grades <strong>LOC</strong> (Lines of Code — see <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Lesson 1.6</a>): under FLM sylID 12037, lecturers evaluate LOC based on <strong>complexity and quality</strong> (180 rated LOC per student per On-going Assessment across 3 assessments; 720 rated LOC for the Final Presentation), <em>not</em> raw duplicated line count. Five copy-pasted pagination blocks do not earn five times the credit — they look like low-quality duplication and multiply your bugs by five. Extracting shared utilities into <code>src/shared/</code> lets one teammate own high-quality, tested infrastructure while everyone else plugs in a three-line configuration and focuses on genuine domain logic.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d3-3-tinh-nang-chung-a1.webp" alt="Illustration of three shared backend pipelines in a team MERN project: safe query filtering and pagination, three-layer image upload verification to cloud storage that deflects spoofed files, and non-blocking in-app bell notifications paired with an email adapter"></p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>query.utils.mjs</code> — Safe list query parser</div><div class="lz-nsub">Standardizes <code>?q=&amp;status=&amp;sort=&amp;page=&amp;limit=</code>, escapes search regex, checks sort/status whitelists, and caps <code>limit</code> for every list endpoint.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>upload.middleware.mjs</code> — Three-layer Multer image guard</div><div class="lz-nsub">Enforces size limits, checks MIME + extension, inspects binary Magic Bytes, strips unsafe original filenames, and normalizes Multer errors to JSON.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>notification.service.mjs</code> — In-app notification bell</div><div class="lz-nsub">Persists user notifications with unread counts, reuses <code>parseListQuery</code>, and guards <code>markAsRead</code> against IDOR (Insecure Direct Object Reference — changing an ID in the URL to view or modify someone else's data).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>mailer.mjs</code> — Swappable email Adapter</div><div class="lz-nsub">Uses the Adapter pattern (a thin wrapper exposing one fixed <code>sendMail()</code> interface so you can swap providers without editing business logic): mock outbox in dev/test, <code>nodemailer</code> via env vars in production.</div></div></div>
</div>

<h3>2. One standard query string contract: <code>?q=&amp;status=&amp;sort=-createdAt&amp;page=&amp;limit=</code></h3>
<p>Think of a query string like filling out a slip at a university library desk: <code>q</code> is the keyword you are looking for, <code>status</code> is the shelf category, <code>sort</code> is how you want the librarian to order the stack, <code>page</code> is which tray you want, and <code>limit</code> is how many books fit on one tray. If every reader uses the same slip format, the library can process every request with one fast routine.</p>
<p>Agree on this exact five-parameter contract across your entire team in the API specification (continuing <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>):</p>

<table>
  <thead>
    <tr><th>Parameter</th><th>Default</th><th>Server-side validation rule</th><th>What goes wrong if skipped</th></tr>
  </thead>
  <tbody>
    <tr><td><code>q</code></td><td><code>""</code> (empty)</td><td>Single string only, <code>trim()</code>, max 80 chars, passed through <code>escapeRegex()</code></td><td>Uncaught <code>SyntaxError</code> on <code>(</code> or <code>[</code>; ReDoS CPU lockup</td></tr>
    <tr><td><code>status</code></td><td><code>null</code></td><td>Single string checked against module's <code>allowedStatuses</code> whitelist</td><td>Invalid status values, repeated-param arrays (<code>?status=A&amp;status=B</code>), or nested objects like <code>{ &#36;ne: 'CANCELLED' }</code> when an extended query parser is enabled</td></tr>
    <tr><td><code>sort</code></td><td><code>-createdAt</code></td><td>Optional leading <code>-</code> (descending); field name checked against <code>allowedSortFields</code> + tie-breaker <code>_id</code> (unique fallback field fixing order on equal values)</td><td>Sorting by sensitive fields (<code>passwordHash</code>) or unindexed fields causing heavy RAM sorts; unstable pagination across pages</td></tr>
    <tr><td><code>page</code></td><td><code>1</code></td><td>Integer <code>&gt;= 1</code> (reject arrays like <code>?page=1&amp;page=2</code>, floats, or negative numbers)</td><td><code>NaN</code> or negative <code>skip</code> crashing Mongoose queries</td></tr>
    <tr><td><code>limit</code></td><td><code>10</code></td><td>Integer <code>&gt;= 1</code>, silently clamped to <code>MAX_LIMIT = 50</code></td><td>Client asks for <code>?limit=999999</code> and drains server memory (DoS)</td></tr>
  </tbody>
</table>

<p>Notice two subtle protections in that table that lecturers love to ask about:</p>
<ol>
  <li><strong>Sort field whitelist + tie-breaker <code>_id</code>:</strong> Never pass <code>req.query.sort</code> straight into <code>Model.find().sort(req.query.sort)</code>. An attacker could sort users by <code>passwordHash</code> or <code>resetToken</code> to probe hidden fields, or sort by a non-indexed text field to force an expensive in-memory sort. Always strip the optional leading <code>-</code>, verify the field is in <code>allowedSortFields</code>, and append <code>_id</code> in the same direction as a <strong>tie-breaker</strong> (a unique secondary sort key that fixes row order whenever two documents share the exact same date/timestamp, as introduced in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a>).</li>
  <li><strong>Rejecting HTTP Parameter Pollution (HPP) and nested query objects:</strong> Express 4 defaults to the <code>extended</code> query parser (<code>qs</code>), which turns <code>?status[&#36;ne]=CANCELLED</code> into a nested object <code>{ &#36;ne: 'CANCELLED' }</code>, whereas <strong>Express 5 defaults to <code>simple</code></strong> (it does not create nested objects unless someone calls <code>app.set('query parser', 'extended')</code> or uses <code>qs</code>). We still keep <code>readSingleString()</code> (checking <code>typeof raw === 'string'</code>) because repeated parameters like <code>?page=1&amp;page=2</code> become an Array <code>['1', '2']</code> in <em>both</em> Express 4 and Express 5, and because a team or third-party middleware may enable <code>extended</code> parsing.</li>
</ol>
<p>To dive even deeper into pagination trade-offs and Vietnamese collation sorting in MongoDB, check <a href="/courses/nodejs/learn?lessonSlug=nodejs-6-4-phan-trang">Node.js Lesson 6.4</a> and <a href="/courses/mongodb/learn?lessonSlug=mgo-2-6-sap-xep-phan-trang">MongoDB Lesson 2.6</a>.</p>

<h3>3. Safe regex search: escaping special characters and defending against ReDoS</h3>
<p>Suppose a receptionist opens ClinicBook and searches for a patient saved as <code>Nguyen Van An (VIP)</code>, or searches for a lab note containing <code>C++ / 50%</code>. If your controller blindly runs <code>new RegExp(req.query.q, 'i')</code>:</p>
<ul>
  <li>Typing <code>An (VIP</code> (an unclosed parenthesis) throws a <code>SyntaxError: Invalid regular expression</code> and triggers a <code>500 Internal Server Error</code>.</li>
  <li>Typing <code>C++</code> crashes or matches the wrong string because <code>+</code> is a regex quantifier ("one or more"), not a literal plus sign.</li>
  <li><strong>The attacker's angle — ReDoS (Regular Expression Denial of Service):</strong> A malicious user does not need a botnet to freeze a Node.js server. Sending a crafted "evil regex" such as <code>(a+)+$</code> (nested quantifiers) against a long string causes <em>catastrophic backtracking</em> inside backtracking regex engines. Because Node.js runs JavaScript on a single <strong>Event Loop</strong> thread (the single loop that processes all incoming requests — if blocked, every other user waits) and MongoDB burns CPU evaluating <code>$regex</code>, a few bad requests can stall the entire API for every user. This is not purely theoretical: in July 2019, Cloudflare published a well-known post-mortem explaining how a single WAF regular expression triggering excessive backtracking caused a global service outage (source: Cloudflare Engineering Blog, July 2019).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — passing raw <code>req.query.q</code> into <code>new RegExp()</code> or <code>$regex</code> without escaping and length limits.</strong> Never trust user search text as a regular expression pattern. Always apply three defenses together: (1) trim and cap query length (e.g. 80 characters), (2) escape all regex metacharacters using <code>input.replace(/[.*+?^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;&#36;&amp;')</code> so every character is matched literally, and (3) understand the scaling limit of <code>$regex</code>: a standard B-tree index can only be used efficiently by a <em>case-sensitive</em> anchored prefix regex like <code>^abc</code> (adding <code>$options: 'i'</code> forces MongoDB to scan far more index entries), while MongoDB <code>$text</code> search requires creating a dedicated text index on those fields first (<code>schema.index({ patientName: 'text', doctorName: 'text' })</code>). Treat <code>^abc</code> and <code>$text</code> as advanced optimizations for large production datasets — for a small-to-medium WDP301 project, <code>escapeRegex()</code> plus the 80-character limit is completely sufficient.</p></div>

<p>For a full deep dive on ReDoS and NoSQL regex attacks, see <a href="/courses/nodejs/learn?lessonSlug=nodejs-9-3-dau-vao-doc-hai">Node.js Lesson 9.3</a> and <a href="/courses/mongodb/learn?lessonSlug=mgo-9-3-nosql-injection">MongoDB Lesson 9.3</a>. Now let us build the shared <code>query.utils.mjs</code> utility for Team G03:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d3-3-tinh-nang-chung/query.utils.mjs</span>
import { AppError } from './errors.mjs';

const MAX_SEARCH_LENGTH = 80;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

<span class="tok-comment">// Escape every RegExp metacharacter so user input is matched as plain text</span>
export function escapeRegex(input) {
  return String(input).replace(/[.*+?^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;&#36;&amp;');
}

<span class="tok-comment">// Reject arrays (HTTP Parameter Pollution) and objects (NoSQL &#36;ne injection)</span>
function readSingleString(raw, fieldName) {
  if (raw === undefined || raw === '') return undefined;
  if (typeof raw !== 'string') {
    throw new AppError(400, 'INVALID_QUERY_PARAM', &#96;Tham so '&#36;{fieldName}' phai la mot chuoi don&#96;);
  }
  return raw.trim();
}

export function parseListQuery(rawQuery, config = {}) {
  const {
    allowedSortFields = ['createdAt'],
    defaultSort = '-createdAt',
    allowedStatuses = null,
    defaultLimit = DEFAULT_LIMIT,
    maxLimit = MAX_LIMIT
  } = config;

  const rawQ = readSingleString(rawQuery.q, 'q');
  let q = '';
  if (rawQ !== undefined) {
    if (rawQ.length &gt; MAX_SEARCH_LENGTH) {
      throw new AppError(400, 'SEARCH_TOO_LONG', &#96;Tu khoa tim kiem toi da &#36;{MAX_SEARCH_LENGTH} ky tu&#96;);
    }
    q = rawQ;
  }
  const safePattern = q ? escapeRegex(q) : null;

  const status = readSingleString(rawQuery.status, 'status');
  if (status !== undefined &amp;&amp; allowedStatuses &amp;&amp; !allowedStatuses.includes(status)) {
    throw new AppError(400, 'INVALID_STATUS_FILTER', &#96;Trang thai '&#36;{status}' khong hop le&#96;, {
      allowed: allowedStatuses
    });
  }

  const sortRaw = readSingleString(rawQuery.sort, 'sort') || defaultSort;
  const descending = sortRaw.startsWith('-');
  const sortField = descending ? sortRaw.slice(1) : sortRaw;
  if (!allowedSortFields.includes(sortField)) {
    throw new AppError(
      400,
      'INVALID_SORT_FIELD',
      &#96;Truong sap xep '&#36;{sortField}' khong nam trong danh sach cho phep&#96;,
      { allowed: allowedSortFields }
    );
  }
  const sortDir = descending ? -1 : 1;
  const sortSpec = sortField === '_id' ? { _id: sortDir } : { [sortField]: sortDir, _id: sortDir };

  const pageStr = readSingleString(rawQuery.page, 'page');
  const limitStr = readSingleString(rawQuery.limit, 'limit');
  const page = pageStr === undefined ? 1 : Number(pageStr);
  const limitRaw = limitStr === undefined ? defaultLimit : Number(limitStr);

  if (!Number.isInteger(page) || page &lt; 1) {
    throw new AppError(400, 'INVALID_PAGE', 'Tham so page phai la so nguyen &gt;= 1');
  }
  if (!Number.isInteger(limitRaw) || limitRaw &lt; 1) {
    throw new AppError(400, 'INVALID_LIMIT', 'Tham so limit phai la so nguyen &gt;= 1');
  }
  const limit = Math.min(limitRaw, maxLimit);
  const skip = (page - 1) * limit;

  return { q, safePattern, status: status || null, sortField, sortDir, sortSpec, page, limit, skip };
}</code></pre>

<h4>Turning <code>parsed</code> into a real Mongoose query and <code>{ data, meta }</code> response</h4>
<p>In your actual MongoDB project, turn the normalized <code>parsed</code> object into a Mongoose filter (always enforcing soft delete <code>deletedAt: null</code> and ownership scoping for <code>PATIENT</code> users), then run <code>find()</code> and <code>countDocuments()</code> concurrently with <code>Promise.all</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Ready-to-copy Mongoose repository pattern (Promise.all runs against your live MongoDB server)</span>
export function buildAppointmentFilter(parsed, user) {
  const filter = { deletedAt: null };
  if (user.role === 'PATIENT') filter.patientId = user.id; <span class="tok-comment">// block IDOR: patients only see their own bookings</span>
  if (parsed.status) filter.status = parsed.status;
  if (parsed.safePattern) {
    filter.&#36;or = [
      { patientName: { &#36;regex: parsed.safePattern, &#36;options: 'i' } },
      { doctorName: { &#36;regex: parsed.safePattern, &#36;options: 'i' } }
    ];
  }
  return filter;
}

export async function listAppointmentsFromDb(Appointment, parsed, user) {
  const filter = buildAppointmentFilter(parsed, user);
  const [data, total] = await Promise.all([
    Appointment.find(filter).sort(parsed.sortSpec).skip(parsed.skip).limit(parsed.limit).lean(),
    Appointment.countDocuments(filter)
  ]);
  const totalPages = Math.max(1, Math.ceil(total / parsed.limit));
  return {
    data,
    meta: { page: parsed.page, limit: parsed.limit, total, totalPages, hasNextPage: parsed.page &lt; totalPages }
  };
}</code></pre>

<h4>Demo 1 (executed live): escaping tricky search text, inspecting the generated Mongoose query, and blocking bad params</h4>
<p>We verify <code>escapeRegex</code>, <code>parseListQuery</code>, and <code>buildAppointmentFilter</code> directly with <strong>Mongoose 9</strong> using <code>query.getFilter()</code> and <code>query.getOptions()</code> (no live MongoDB server required to inspect the exact query sent to MongoDB; note that the <code>&#36;ne</code> case passes a JS object directly to prove <code>readSingleString()</code> blocks nested objects even if an app enables Express's <code>extended</code> parser):</p>

<pre><code class="language-bash">node chay/wdp301-d3-3-tinh-nang-chung/01-query-builder-va-regex.mjs</code></pre>

<div class="out">=== 1. ESCAPE REGEX AN TOAN ===
raw="An (VIP)" -&gt; escaped="An &#92;(VIP&#92;)" -&gt; match chính nó: true
raw="C++ / 50%" -&gt; escaped="C&#92;+&#92;+ / 50%" -&gt; match chính nó: true
raw="(a+)+$" -&gt; escaped="&#92;(a&#92;+&#92;)&#92;+&#92;$" -&gt; match chính nó: true

=== 2. DUNG TRUY VAN MONGOOSE TU parseListQuery (KHONG CAN SERVER DB) ===
limit bị kẹp về MAX_LIMIT: 50 | skip: 50
Mongoose getFilter(): {"$or":[{"patientName":{"$regex":"An &#92;&#92;(VIP&#92;&#92;)","$options":"i"}},{"doctorName":{"$regex":"An &#92;&#92;(VIP&#92;&#92;)","$options":"i"}}],"deletedAt":null,"patientId":"u-an","status":"CONFIRMED"}
Mongoose getOptions(): {"sort":{"appointmentDate":-1,"_id":-1},"skip":50,"limit":50}

=== 3. CHAN QUERY DOC HAI / KHONG HOP LE ===
[CHẶN] sort ngoai whitelist -&gt; 400 INVALID_SORT_FIELD: Truong sap xep 'passwordHash' khong nam trong danh sach cho phep
[CHẶN] status la object ($ne, neu bat query parser extended) -&gt; 400 INVALID_QUERY_PARAM: Tham so 'status' phai la mot chuoi don
[CHẶN] HTTP Parameter Pollution (page lap) -&gt; 400 INVALID_QUERY_PARAM: Tham so 'page' phai la mot chuoi don
[CHẶN] tu khoa qua 80 ky tu -&gt; 400 SEARCH_TOO_LONG: Tu khoa tim kiem toi da 80 ky tu</div>

<p>Look closely at the Mongoose output: <code>limit: 999</code> was automatically clamped to <code>50</code>, <code>deletedAt: null</code> and <code>patientId: "u-an"</code> are preserved automatically, <code>An (VIP)</code> was escaped cleanly, and <code>sort</code> appended <code>_id: -1</code> as a tie-breaker.</p>

<h3>4. Safe image upload with Multer: size limit, MIME filter, Magic Bytes, safe naming and where to store</h3>
<p>Think of file upload like an airport baggage checkpoint. You do <em>not</em> let passengers walk straight into the cargo hold just because they wrote "Clothes" on a sticker:</p>
<ol>
  <li>First, the scale weighs the suitcase (<strong>size limit</strong>).</li>
  <li>Second, the clerk checks the declared label (<strong>MIME type + file extension</strong>).</li>
  <li>Third, the X-ray machine inspects what is <em>actually inside</em> the suitcase (<strong>Magic Bytes</strong> — the raw binary header bytes of PNG, JPEG, or WebP).</li>
  <li>Finally, the airline prints a brand-new barcode tag instead of keeping the passenger's handwritten label (<strong>UUID filename</strong>, ignoring <code>file.originalname</code>).</li>
</ol>
<p>In Express, <strong>Multer</strong> parses <code>multipart/form-data</code> requests (JSON parsers like <code>express.json()</code> cannot parse binary file uploads). Here is the four-layer upload guard every WDP301 project should standardize:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Limits</span><span class="lz-v"><code>limits: { fileSize: 2 * 1024 * 1024, files: 1 }</code> stops huge files and multi-file floods before they exhaust RAM or disk; map <code>MulterError('LIMIT_FILE_SIZE')</code> to HTTP <code>413</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Label filter</span><span class="lz-v"><code>fileFilter</code> checks both <code>file.mimetype</code> and lowercase extension against an explicit whitelist (<code>image/png</code>, <code>image/jpeg</code>, <code>image/webp</code>) — explicitly excluding <code>image/svg+xml</code> because SVG can embed JavaScript causing <strong>Stored XSS</strong> (malicious script saved on the server that runs in the browser of anyone opening the file).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Magic Bytes</span><span class="lz-v">Inspect the first bytes of <code>req.file.buffer</code>: PNG starts with <code>89 50 4E 47 0D 0A 1A 0A</code>, JPEG with <code>FF D8 FF</code>, WebP with <code>RIFF....WEBP</code>. A renamed HTML/JS file fails immediately.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Safe naming &amp; storage</span><span class="lz-v">Discard <code>file.originalname</code> completely (blocking Path Traversal like <code>../../server.js</code> and filename collisions). Generate <code>avatars/&lt;UUID&gt;&lt;ext&gt;</code> and save to Object Storage (or a non-executed local directory in dev).</span></div>
</div>

<h4>Where should uploaded files live: server disk or cloud storage?</h4>
<p>Students frequently save uploads straight into <code>server/uploads/</code> and assume the job is done — until they deploy in Iteration 4 and every uploaded avatar vanishes after a server restart. Compare local disk against cloud storage clearly:</p>

<table>
  <thead>
    <tr><th>Criterion</th><th>Local server disk (<code>uploads/</code>)</th><th>Object Storage (Cloudflare R2, AWS S3) or media service (Cloudinary)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Setup speed (Iteration 1–2)</strong></td><td>Very fast — zero extra accounts, works offline on localhost</td><td>Requires creating a bucket (R2/S3) or media account (Cloudinary) + API keys in <code>.env</code></td></tr>
    <tr><td><strong>Survives redeploy / container restart</strong></td><td><strong>No</strong> on ephemeral PaaS/container platforms (files wipe on redeploy unless a persistent volume is mounted)</td><td><strong>Yes</strong> — durable storage decoupled from your Node.js app server</td></tr>
    <tr><td><strong>Scaling to 2+ backend instances</strong></td><td>Breaks — instance A saves the file, instance B returns <code>404</code></td><td>Works seamlessly — every instance reads/writes the same R2/S3 bucket or cloud media service</td></tr>
    <tr><td><strong>Database storage rule</strong></td><td>Store only relative key (e.g. <code>avatars/uuid.png</code>), never full machine path <code>C:&#92;Users&#92;...</code></td><td>Store object key or public CDN URL in MongoDB (never store large binary images inside MongoDB documents)</td></tr>
    <tr><td><strong>Recommended use in WDP301</strong></td><td>Great for local development (always add <code>uploads/</code> to <code>.gitignore</code>!)</td><td>Best practice for deployed Iteration 3–4 demo and production apps</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Real-world architecture on cuongthai.com:</strong> On <code>cuongthai.com</code>, the Node.js/Express API runs in Docker on a VPS (behind nginx) with PostgreSQL (via Prisma), while uploaded media files are stored on <strong>Cloudflare R2</strong> rather than on the API container's local disk.</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — trusting <code>file.mimetype</code> and <code>file.originalname</code>, or committing <code>uploads/</code> to GitLab.</strong> Three classic student project mistakes: (1) trusting <code>file.mimetype</code> alone lets anyone rename <code>evil.html</code> to <code>avatar.png</code> and send header <code>Content-Type: image/png</code>; always verify Magic Bytes; (2) using <code>file.originalname</code> invites Path Traversal (<code>../../.env</code>) and lets User B overwrite User A's <code>avatar.png</code>; always generate a UUID key; (3) forgetting <code>uploads/</code> in <code>.gitignore</code> bloats your GitLab repository with megabytes of test images and triggers merge conflicts for the whole team.</p></div>

<p>To learn streaming multipart uploads, <strong>Presigned URLs</strong> (short-lived cryptographically signed links letting browsers upload directly to cloud storage without exposing secret keys), and deep file validation against <strong>polyglot files</strong> (files crafted to be valid in two formats at once, e.g. a real PNG header carrying hidden script code) and decompression bombs, read <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-1-nhan-file-multipart">Node.js Lesson 10.1</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-2-object-storage-presigned">Lesson 10.2</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-3-kiem-file-that">Lesson 10.3</a>. Here is our shared <code>upload.middleware.mjs</code> module using <code>multer 2.5.0</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d3-3-tinh-nang-chung/upload.middleware.mjs</span>
import crypto from 'node:crypto';
import path from 'node:path';
import multer from 'multer';
import { AppError } from './errors.mjs';

const ALLOWED_IMAGE_TYPES = new Map([
  ['image/png', '.png'],
  ['image/jpeg', '.jpg'],
  ['image/webp', '.webp']
]);

<span class="tok-comment">// Verify binary Magic Bytes instead of trusting client headers</span>
export function detectImageSignature(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length &lt; 12) return null;
  if (
    buffer[0] === 0x89 &amp;&amp; buffer[1] === 0x50 &amp;&amp; buffer[2] === 0x4e &amp;&amp; buffer[3] === 0x47 &amp;&amp;
    buffer[4] === 0x0d &amp;&amp; buffer[5] === 0x0a &amp;&amp; buffer[6] === 0x1a &amp;&amp; buffer[7] === 0x0a
  ) return 'image/png';
  if (buffer[0] === 0xff &amp;&amp; buffer[1] === 0xd8 &amp;&amp; buffer[2] === 0xff) return 'image/jpeg';
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &amp;&amp;
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) return 'image/webp';
  return null;
}

export function buildSafeFilename(detectedMime, folder = 'avatars') {
  const ext = ALLOWED_IMAGE_TYPES.get(detectedMime);
  if (!ext) throw new AppError(400, 'INVALID_FILE_TYPE', 'Dinh dang anh khong duoc ho tro');
  const safeFolder = path.basename(folder).replace(/[^a-z0-9_-]/gi, '');
  return &#96;&#36;{safeFolder}/&#36;{crypto.randomUUID()}&#36;{ext}&#96;;
}

export function createImageUploadMiddleware({ fieldName = 'avatar', maxBytes = 2 * 1024 * 1024, folder = 'avatars' } = {}) {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxBytes, files: 1 },
    fileFilter(_req, file, cb) {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const allowedExt = new Set(['.png', '.jpg', '.jpeg', '.webp']);
      if (!ALLOWED_IMAGE_TYPES.has(file.mimetype) || !allowedExt.has(ext)) {
        return cb(
          new AppError(400, 'INVALID_FILE_TYPE', 'Chi chap nhan anh PNG, JPG hoac WebP', {
            receivedMime: file.mimetype,
            receivedExt: ext || '(khong co)'
          })
        );
      }
      cb(null, true);
    }
  });

  const receiveSingle = upload.single(fieldName);
  return function handleImageUpload(req, res, next) {
    receiveSingle(req, res, (err) =&gt; {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return next(new AppError(413, 'FILE_TOO_LARGE', &#96;Kich thuoc anh vuot gioi han &#36;{maxBytes} byte&#96;));
          }
          return next(new AppError(400, &#96;UPLOAD_&#36;{err.code}&#96;, &#96;Loi tai tep: &#36;{err.message}&#96;));
        }
        return next(err);
      }
      if (!req.file) {
        return next(new AppError(400, 'FILE_REQUIRED', &#96;Thieu tep trong truong '&#36;{fieldName}'&#96;));
      }
      const detectedMime = detectImageSignature(req.file.buffer);
      if (!detectedMime) {
        return next(
          new AppError(
            400,
            'INVALID_FILE_SIGNATURE',
            'Noi dung tep khong khop chu ky anh PNG/JPEG/WebP (nghi ngo gia mao dinh dang)'
          )
        );
      }
      req.validatedUpload = {
        storageKey: buildSafeFilename(detectedMime, folder),
        detectedMime,
        size: req.file.size,
        originalNameIgnored: req.file.originalname
      };
      next();
    });
  };
}</code></pre>

<h4>Persisting <code>req.file.buffer</code> (local disk or R2/S3) and serving images safely</h4>
<p><code>upload.middleware.mjs</code> intentionally stops after verifying Magic Bytes and generating <code>req.validatedUpload.storageKey</code>. In your route handler, write <code>req.file.buffer</code> either to a local <code>uploads/</code> directory during offline development (served back via <code>express.static</code> with <code>X-Content-Type-Options: nosniff</code> so browsers never guess HTML/JS MIME types) or to an S3-compatible bucket like Cloudflare R2 / AWS S3 in deployment:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Option A (local dev): write validated buffer to disk &amp; serve safely with nosniff</span>
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const uploadDir = path.resolve('uploads');
app.use('/uploads', express.static(uploadDir, {
  setHeaders(res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
  }
}));

<span class="tok-comment">// Inside POST /api/v1/patients/me/avatar after uploadAvatar:</span>
const targetPath = path.join(uploadDir, req.validatedUpload.storageKey);
await mkdir(path.dirname(targetPath), { recursive: true });
await writeFile(targetPath, req.file.buffer);

<span class="tok-comment">// Option B (deploy — illustrative only, not executed in sandbox; requires @aws-sdk/client-s3)</span>
<span class="tok-comment">// await s3.send(new PutObjectCommand({</span>
<span class="tok-comment">//   Bucket: process.env.R2_BUCKET,</span>
<span class="tok-comment">//   Key: req.validatedUpload.storageKey,</span>
<span class="tok-comment">//   Body: req.file.buffer,</span>
<span class="tok-comment">//   ContentType: req.validatedUpload.detectedMime</span>
<span class="tok-comment">// }));</span></code></pre>

<h3>5. Live in-process Express 5 + Multer demo: filtered list &amp; rejected uploads</h3>
<p>Notice how clean every route becomes in <code>app.mjs</code> once those two utilities exist. Crucially, the appointments list route is protected by <code>demoAuth</code> (standing in for <code>requireAuth</code> from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>) and enforces ownership scoping: a <code>PATIENT</code> only sees their own bookings (<code>patientId === req.user.id</code>), while only <code>STAFF</code> can view all patients. (Here <code>applyListQueryToArray</code> serves as an in-memory stand-in for <code>listAppointmentsFromDb</code> from Section 3 because the sandbox has no MongoDB server.)</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/wdp301-d3-3-tinh-nang-chung/app.mjs</span>
app.get('/api/v1/appointments', demoAuth, (req, res) =&gt; {
  const parsed = parseListQuery(req.query, {
    allowedSortFields: ['appointmentDate', 'createdAt', 'status'],
    defaultSort: '-createdAt',
    allowedStatuses: ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'],
    defaultLimit: 10,
    maxLimit: 50
  });
  const visibleAppointments =
    req.user.role === 'PATIENT'
      ? appointments.filter((a) =&gt; a.patientId === req.user.id)
      : appointments;
  const result = applyListQueryToArray(visibleAppointments, parsed, [
    'patientName', 'doctorName', 'specialty'
  ]);
  res.status(200).json({
    success: true,
    data: result.data,
    meta: { ...result.meta, q: parsed.q || null, status: parsed.status, sort: &#96;&#36;{parsed.sortDir === -1 ? '-' : ''}&#36;{parsed.sortField}&#96; }
  });
});

const uploadAvatar = createImageUploadMiddleware({
  fieldName: 'avatar',
  maxBytes: maxAvatarBytes,
  folder: 'avatars'
});

app.post('/api/v1/patients/me/avatar', demoAuth, uploadAvatar, (req, res) =&gt; {
  req.user.avatarKey = req.validatedUpload.storageKey;
  res.status(201).json({
    success: true,
    data: {
      userId: req.user.id,
      avatarKey: req.validatedUpload.storageKey,
      detectedMime: req.validatedUpload.detectedMime,
      size: req.validatedUpload.size
    }
  });
});</code></pre>

<h4>How thrown <code>AppError</code>s become clean JSON responses (Express 5 error handler)</h4>
<p>Why does simply calling <code>throw new AppError(400, ...)</code> inside <code>parseListQuery</code> or an <code>async</code> route handler return a clean <code>400</code> JSON payload instead of crashing Node.js? In <strong>Express 5</strong>, any synchronous throw or rejected Promise inside an <code>async</code> handler is automatically forwarded to the four-argument error-handling middleware registered at the bottom of <code>app.mjs</code> (in Express 4, you had to wrap every async route in <code>try/catch</code> and call <code>next(err)</code> manually):</p>

<pre><code class="language-javascript"><span class="tok-comment">// errors.mjs + centralized 4-argument Express 5 error handler in app.mjs</span>
export class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

app.use((err, _req, res, _next) =&gt; {
  if (err instanceof AppError) {
    return res.status(err.status).json({
      success: false,
      error: { code: err.code, message: err.message, ...(err.details ? { details: err.details } : {}) }
    });
  }
  return res.status(500).json({
    success: false,
    error: { code: 'INTERNAL_ERROR', message: 'Loi he thong, vui long thu lai sau' }
  });
});</code></pre>

<h4>Demo 2 (executed live via <code>cong-cu/goi-app.mjs</code>): auth-scoped list query + 4 upload test cases</h4>
<p>Let us run all six real HTTP scenarios in-process (Express 5.3.0 + Multer 2.5.0, no open port needed in the sandbox):</p>

<pre><code class="language-bash">node chay/wdp301-d3-3-tinh-nang-chung/02-api-danh-sach-va-upload.mjs</code></pre>

<div class="out">=== 1. DANH SACH CO AUTH + LOC QUYEN SO HUU + TIM KIEM + SAP XEP + PHAN TRANG ===
GET /api/v1/appointments (chua dang nhap) -&gt; status: 401 | code: UNAUTHORIZED
GET /api/v1/appointments (u-an) -&gt; status: 200
meta: {"page":1,"limit":2,"total":3,"totalPages":2,"hasNextPage":true,"q":"An (VIP)","status":"CONFIRMED","sort":"-appointmentDate"}
items: [{"id":"apt-105","date":"2026-12-18","patient":"Nguyen Van An (VIP)"},{"id":"apt-103","date":"2026-12-15","patient":"Nguyen Van An (VIP)"}]
GET ?q=An (u-binh, role PATIENT) -&gt; status: 200 | total: 0
GET ?q=An (u-staff, role STAFF) -&gt; status: 200 | total: 3

=== 2. TU CHOI SORT NGOAI WHITELIST ===
GET ?sort=passwordHash -&gt; status: 400 | error: {"code":"INVALID_SORT_FIELD","message":"Truong sap xep 'passwordHash' khong nam trong danh sach cho phep","details":{"allowed":["appointmentDate","createdAt","status"]}}

=== 3. UPLOAD ANH PNG HOP LE (CO TEN GOC CHUA PATH TRAVERSAL) ===
POST /avatar (PNG hop le) -&gt; status: 201
ket qua: {"userId":"u-an","avatarKey":"avatars/45e5f7c9-124d-4a07-8cf7-0824bb3811b7.png","detectedMime":"image/png","size":40}

=== 4. UPLOAD BI TU CHOI: SAI LOAI TEP (PDF) ===
POST /avatar (PDF) -&gt; status: 400 | error: {"code":"INVALID_FILE_TYPE","message":"Chi chap nhan anh PNG, JPG hoac WebP","details":{"receivedMime":"application/pdf","receivedExt":".pdf"}}

=== 5. UPLOAD BI TU CHOI: GIA MAO MIME image/png NHUNG RUOT LA SCRIPT ===
POST /avatar (gia mao PNG) -&gt; status: 400 | error: {"code":"INVALID_FILE_SIGNATURE","message":"Noi dung tep khong khop chu ky anh PNG/JPEG/WebP (nghi ngo gia mao dinh dang)"}

=== 6. UPLOAD BI TU CHOI: VUOT GIOI HAN KICH THUOC (&gt; 2048 BYTE) ===
POST /avatar (qua nang) -&gt; status: 413 | error: {"code":"FILE_TOO_LARGE","message":"Kich thuoc anh vuot gioi han 2048 byte"}</div>

<p>On your own laptop, start the exact same Express app via <code>node chay/wdp301-d3-3-tinh-nang-chung/server.mjs</code> (listening on port <code>19963</code>) and test with <code>curl</code> (always passing the auth header <code>x-demo-user</code>; in production replace with <code>Authorization: Bearer &lt;JWT&gt;</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Run on your own laptop (two terminal tabs):</span>
<span class="tok-comment"># Tab 1: node chay/wdp301-d3-3-tinh-nang-chung/server.mjs</span>
<span class="tok-comment"># Tab 2: test auth-scoped search + sort whitelist + multipart upload rejection</span>
curl -s -H "x-demo-user: u-an" "http://127.0.0.1:19963/api/v1/appointments?q=An%20(VIP)&amp;status=CONFIRMED&amp;sort=-appointmentDate&amp;page=1&amp;limit=2"
curl -s -H "x-demo-user: u-an" "http://127.0.0.1:19963/api/v1/appointments?sort=passwordHash"
curl -s -X POST "http://127.0.0.1:19963/api/v1/patients/me/avatar" -H "x-demo-user: u-an" -F "avatar=@./test.pdf;type=application/pdf"</code></pre>

<h3>6. Email (Nodemailer adapter) and In-App Notifications</h3>
<p>Think of the clinic reception desk. When a patient books an appointment, the receptionist immediately writes the booking in the ledger and drops a slip into the patient's in-app mailbox (<strong>in-app notification</strong>). Mailing a paper confirmation letter via the post office (<strong>SMTP email via Nodemailer</strong>) is slower and depends on an outside postal carrier. The receptionist would <em>never</em> tear up the booking just because the post office truck was stuck in traffic!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Domain event succeeds</span><span class="lz-d"><code>POST /api/v1/appointments</code> validates rules and saves the appointment record first.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Persist in-app notification</span><span class="lz-d">Insert one document into <code>notifications</code> (<code>isRead: false</code>) so the bell badge increments immediately.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Dispatch via Mailer Adapter</span><span class="lz-d">In dev/test, write to an in-memory/console outbox; in production, hand off to <code>nodemailer</code> (or a background queue).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Isolate SMTP failures</span><span class="lz-d">If SMTP times out, log the error for manual follow-up or a background queue retry (see "How engineering teams do this in production") — never return <code>500</code> for a booking already committed to MongoDB.</span></div>
</div>

<h4>Email with <code>nodemailer</code>: select driver by env var, log failures, never send real mail in dev/test</h4>
<p>In a team project, wrap <code>nodemailer</code> behind a tiny <strong>Adapter</strong> interface (<code>sendMail({ to, subject, text })</code>) and pick the active driver inside a factory <code>createMailer(env)</code> using <code>MAIL_DRIVER=mock|smtp</code>. During local development and automated testing, keep <code>MAIL_DRIVER=mock</code> so teammates never blast real inboxes. Inside <code>notification.service.mjs</code>, wrap <code>mailer.sendMail()</code> in <code>try/catch</code> and call <code>logger.error(...)</code> on failure so the error is visible in server logs for manual follow-up or a background retry queue without breaking the booking API (following <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a> and Twelve-Factor config):</p>

<pre><code class="language-javascript"><span class="tok-comment">// mailer.mjs (createMailer selects mock vs smtp) + illustrative Nodemailer adapter (not executed in sandbox)</span>
export function createMailer(env = process.env, { smtpFactory } = {}) {
  const driver = String(env.MAIL_DRIVER || 'mock').toLowerCase();
  if (driver === 'mock') return createMockMailer();
  if (driver === 'smtp') return smtpFactory(env); <span class="tok-comment">// pass createSmtpMailer in your real repo</span>
  throw new Error(&#96;MAIL_DRIVER khong hop le: &#36;{driver}&#96;);
}

<span class="tok-comment">// Illustrative Nodemailer adapter for your team repo (requires npm install nodemailer + real SMTP)</span>
<span class="tok-comment">// import nodemailer from 'nodemailer';</span>
export function createSmtpMailer(env = process.env) {
  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT || 587),
    secure: Number(env.SMTP_PORT) === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS }
  });
  return {
    async sendMail({ to, subject, text }) {
      return transporter.sendMail({ from: env.MAIL_FROM, to, subject, text });
    }
  };
}

<span class="tok-comment">// Inside notification.service.mjs: isolate SMTP errors and log them via logger.error</span>
try {
  emailResult = await mailer.sendMail({ to: email, subject: &#96;[ClinicBook] &#36;{title}&#96;, text });
} catch (err) {
  logger.error(&#96;[notification] gui email that bai (&#36;{type}, user=&#36;{userId}): &#36;{err.message}&#96;);
  emailResult = { status: 'FAILED_LOGGED', error: err.message };
}</code></pre>

<h4>In-app notifications: reliable, zero-SMTP, and ready in Iteration 2</h4>
<p>Unlike email (which can land in Spam or fail when free SMTP quotas run out during your final defense), an <strong>in-app notification center</strong> runs 100% on your own MongoDB + Express API. Design one clean <code>notifications</code> collection:</p>
<ul>
  <li><strong>Document shape:</strong> <code>{ _id, userId, type, title, message, link, isRead, readAt, createdAt }</code>.</li>
  <li><strong>Two compound indexes (applying the ESR rule — Equality, Sort, Range: put equality filter fields first, sort fields next, range filters last, from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a>):</strong>
    <ul>
      <li><code>{ userId: 1, isRead: 1, createdAt: -1 }</code> — serves <code>unreadOnly=true</code> queries (<code>{ userId, isRead: false }</code> sorted by newest first) and unread badge counts (<code>countDocuments({ userId, isRead: false })</code>).</li>
      <li><code>{ userId: 1, createdAt: -1 }</code> — serves listing <strong>all</strong> notifications of a user (without filtering <code>isRead</code>) sorted by <code>createdAt: -1</code>. Without this second index, <code>isRead</code> sits in the middle without an equality predicate, forcing MongoDB to sort in memory.</li>
    </ul>
  </li>
  <li><strong>Three standard endpoints:</strong> <code>GET /api/v1/notifications?unreadOnly=true&amp;page=1&amp;limit=10</code> (reuses <code>parseListQuery</code>!), <code>PATCH /api/v1/notifications/:id/read</code> (must verify <code>notification.userId === req.user.id</code> to block IDOR!), and <code>PATCH /api/v1/notifications/read-all</code>.</li>
</ul>
<p>Wait — do you need WebSockets or Socket.IO right away? No. For Iteration 2, fetching <code>GET /api/v1/notifications</code> when the user logs in, switches routes, or clicks the bell icon is simple, bug-free, and easy to explain to the panel. Once the core project is stable, you can upgrade to live push updates in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-8-1-advanced">Lesson 8.1</a> or learn WebSockets deeply in <a href="/courses/nodejs/learn?lessonSlug=nodejs-11-1-websocket-co-ban">Node.js Lesson 11.1</a>. For moving slow email work off the HTTP request cycle, see <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-1-vi-sao-hang-doi">Node.js Lesson 13.1</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — letting SMTP errors break your main API, or forgetting ownership checks on <code>/notifications/:id/read</code>.</strong> Two bugs that derail live demos: (1) awaiting an external SMTP server without catching errors means an unstable campus Wi-Fi connection turns <code>POST /appointments</code> into a <code>500</code> error even though the booking was saved; (2) skipping <code>notification.userId === req.user.id</code> on <code>PATCH /notifications/:id/read</code> creates an IDOR vulnerability where User B can mark User A's private medical alerts as read.</p></div>

<h4>Demo 3 (executed live): booking triggers in-app notification + mock email, blocks IDOR, and isolates SMTP errors</h4>
<p>Run Demo 3 to watch the entire event chain execute in-process:</p>

<pre><code class="language-bash">node chay/wdp301-d3-3-tinh-nang-chung/03-thong-bao-va-bo-gui-thu.mjs</code></pre>

<div class="out">=== 1. DAT LICH MOI -&gt; SINH THONG BAO TRONG APP + DAY EMAIL VAO MOCK OUTBOX ===
POST /api/v1/appointments -&gt; status: 201
phan hoi: {"appointment":{"id":"apt-106","patientId":"u-an","patientName":"Nguyen Van An","doctorName":"BS. Tran Minh Khoa","specialty":"Noi tong quat","status":"PENDING","appointmentDate":"2026-12-20","slot":"09:00","createdAt":"2026-12-06T23:24:18.124Z","deletedAt":null},"notificationId":"noti-1","emailStatus":"QUEUED_MOCK"}
so thu trong mock outbox (KHONG gui mang): 1
thu dau tien: {"to":"an.nv@example.com","subject":"[ClinicBook] Dat lich kham thanh cong","status":"QUEUED_MOCK"}

=== 2. BENH NHAN AN XEM CHUONG THONG BAO CHUA DOC ===
GET /api/v1/notifications -&gt; status: 200
unreadCount: 1 | items: 1

=== 3. CHONG IDOR: BENH NHAN BINH THU DANH DAU DA DOC THONG BAO CUA AN ===
PATCH /notifications/:id/read (u-binh) -&gt; status: 403 | error: {"code":"FORBIDDEN_OWNER","message":"Ban khong co quyen cap nhat thong bao cua nguoi khac"}

=== 4. CHINH CHU AN DANH DAU DA DOC ===
PATCH /notifications/:id/read (u-an) -&gt; status: 200 | isRead: true
unreadCount sau khi doc: 0

=== 5. CO LAP LOI SMTP: GUI THU THAT BAI CHI GHI LOG, DAT LICH VAN 201 ===
[notification] gui email that bai (APPOINTMENT_CREATED, user=u-an): SMTP ETIMEDOUT
POST /api/v1/appointments (SMTP loi) -&gt; status: 201 | notificationId: noti-1 | emailStatus: FAILED_LOGGED</div>

<h3>7. Splitting shared utilities across your team (quality LOC) &amp; deliverable artifact</h3>
<p>A common question in a 4–6 person WDP301 team is: "If one person builds <code>src/shared/</code>, how do we split work fairly so everyone hits their 180 rated LOC per On-going Assessment?" The secret is separating <strong>shared platform utilities</strong> (built once with strict unit/API tests) from <strong>domain feature modules</strong> (each consuming the shared utilities cleanly):</p>

<table>
  <thead>
    <tr><th>Owner (Team of 4–6)</th><th>Solo learner role</th><th>Deliverable &amp; GitLab Issue</th><th>How it reuses <code>src/shared/</code></th></tr>
  </thead>
  <tbody>
    <tr><td><strong>BE Lead / Platform Dev</strong></td><td>Role A (Day 1)</td><td><code>query.utils.mjs</code> + <code>upload.middleware.mjs</code> + automated API tests</td><td>Defines the shared contract and reviews teammate MRs</td></tr>
    <tr><td><strong>BE Dev 2 (Appointments)</strong></td><td>Role B (Day 2)</td><td>Appointment search/filter/sort + booking workflow</td><td>Calls <code>parseListQuery</code> with appointment whitelists + triggers <code>notificationService.create()</code></td></tr>
    <tr><td><strong>BE Dev 3 (Users / Doctors)</strong></td><td>Role C (Day 2)</td><td>Doctor directory list + patient/doctor avatar upload</td><td>Calls <code>parseListQuery</code> + mounts <code>createImageUploadMiddleware</code></td></tr>
    <tr><td><strong>BE Dev 4 (Notifications)</strong></td><td>Role D (Day 3)</td><td><code>notification.service.mjs</code> + <code>mailer.mjs</code> adapter + 3 bell endpoints</td><td>Reuses <code>parseListQuery</code> for bell pagination + enforces ownership guard</td></tr>
    <tr><td><strong>FE Dev(s)</strong></td><td>Role E (Chapter 4)</td><td>Reusable SearchBar, Pagination, UploadInput, NotificationBell</td><td>Consumes one uniform <code>{ data, meta }</code> contract across every screen (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Lesson 4.3</a>)</td></tr>
  </tbody>
</table>

<p><strong>Deliverable you can copy into OneDrive / GitLab SDS today:</strong> A ready-to-fill team specification template is saved in <code>chay/wdp301-d3-3-tinh-nang-chung/mau-hop-dong-tinh-nang-chung.md</code>. Copy it into your team's SDS appendix and fill in the whitelist table for your own project's resources. Before your 45-minute On-going Assessment review, run this self-check (note: exact grading rubrics and LOC conversion rules are decided by your class lecturer under FLM sylID 12037):</p>

<table>
  <thead>
    <tr><th>Self-check item before review</th><th>Evidence to show the lecturer</th></tr>
  </thead>
  <tbody>
    <tr><td>Uniform query string across all list endpoints</td><td>Show <code>parseListQuery</code> in <code>src/shared/</code> imported by 2+ feature controllers</td></tr>
    <tr><td>Safe search &amp; whitelisted sort</td><td>Demo searching <code>An (VIP)</code> returning <code>200</code>, and <code>?sort=passwordHash</code> returning <code>400</code></td></tr>
    <tr><td>Three-layer file upload guard</td><td>Demo valid PNG → <code>201</code> with UUID name; PDF or spoofed PNG → <code>400</code>; oversized file → <code>413</code></td></tr>
    <tr><td>In-app notification + safe email adapter</td><td>Demo creating a record → bell <code>unreadCount</code> rises; other user's <code>PATCH /read</code> blocked with <code>403</code>; dev mode uses mock mailer</td></tr>
  </tbody>
</table>

<h3>🎯 What the lecturer asks</h3>
<p>These questions mirror constructive questions <strong>CQ4.3</strong>, <strong>CQ6.2</strong>, and <strong>CQ7.2–CQ7.3</strong> frequently raised during the 45-minute On-going review and Final Presentation:</p>

<ol>
  <li><strong>Q1 (CQ6.2 / Security): "In your search endpoint, why didn't you just write <code>new RegExp(req.query.q, 'i')</code> directly?"</strong>
    <ul>
      <li><strong>Good answer:</strong> "Two reasons. First, ordinary user text containing characters like <code>(</code>, <code>[</code>, or <code>+</code> throws a <code>SyntaxError</code> and crashes the route with HTTP <code>500</code>. Second, an attacker can send nested quantifiers like <code>(a+)+&#36;</code> to cause catastrophic backtracking (ReDoS), freezing Node's event loop or spiking MongoDB CPU. So we cap query length at 80 characters and escape all regex metacharacters via our shared <code>escapeRegex()</code> helper."</li>
      <li><strong>Weak answer:</strong> "Because our team leader told us to use a helper function for cleaner code." <em>Why weak:</em> misses both the crash bug and the ReDoS security risk.</li>
    </ul>
  </li>
  <li><strong>Q2 (CQ6.2 / Upload): "You already have Multer's <code>fileFilter</code> checking <code>file.mimetype === 'image/png'</code>. Why did you also write <code>detectImageSignature()</code>?"</strong>
    <ul>
      <li><strong>Good answer:</strong> "<code>file.mimetype</code> comes from the HTTP header sent by the client, which anyone can forge in seconds with <code>curl</code> or Postman. <code>detectImageSignature()</code> inspects the actual binary Magic Bytes at the start of the buffer (e.g. <code>89 50 4E 47</code> for PNG). We also discard <code>file.originalname</code> and generate a UUID filename to prevent Path Traversal and file overwrites."</li>
      <li><strong>Weak answer:</strong> "Just to be extra safe in case Multer has a bug." <em>Why weak:</em> fails to recognize that HTTP headers are client-controlled and untrusted.</li>
    </ul>
  </li>
  <li><strong>Q3 (CQ7.3 / Integration): "What happens to your booking feature if the SMTP email server is slow or unreachable during the demo?"</strong>
    <ul>
      <li><strong>Good answer:</strong> "We decoupled email behind a <code>mailer</code> adapter selected via <code>MAIL_DRIVER</code> and wrapped the send call in <code>try/catch</code>. The appointment and in-app notification are saved first; if SMTP fails, we log the error via <code>logger.error</code> for manual follow-up or a background queue retry instead of returning <code>500</code>. For local/offline testing we keep <code>MAIL_DRIVER=mock</code> so we never depend on external mail servers or spam real addresses."</li>
      <li><strong>Weak answer:</strong> "The user gets an error and has to book again." <em>Why weak:</em> risks duplicate bookings in the database and a failed live demo if campus Wi-Fi blocks SMTP ports.</li>
    </ul>
  </li>
  <li><strong>Q4 (CQ4.3 / Architecture &amp; LOC): "Why did you put query parsing and upload middleware in <code>src/shared/</code> instead of inside each member's folder?"</strong>
    <ul>
      <li><strong>Good answer:</strong> "Every list screen needs the exact same pagination contract, sort whitelist guard, and error codes so the front-end team can build one reusable table and pagination component. Keeping it in <code>src/shared/</code> prevents five inconsistent copy-pastes, ensures one security fix protects every route, and lets each teammate invest their LOC in real business logic."</li>
      <li><strong>Weak answer:</strong> "To save time typing." <em>Why weak:</em> misses API consistency for FE integration and security maintainability.</li>
    </ul>
  </li>
</ol>

<h4>Quick situational self-check (2 questions)</h4>
<ol>
  <li><strong>Scenario A:</strong> A front-end teammate reports that clicking "Next page" on <code>GET /api/v1/appointments?sort=-appointmentDate&amp;page=2&amp;limit=10</code> occasionally shows the same appointment twice across page 1 and page 2 when multiple patients book the same date. What is the cleanest fix?<br>
  <em>Answer:</em> Append a unique tie-breaker field (<code>_id</code> in the same sort direction: <code>{ appointmentDate: -1, _id: -1 }</code>) inside your shared <code>parseListQuery()</code> so records sharing the same date always keep a deterministic order.</li>
  <li><strong>Scenario B:</strong> Your team deployed the Express API to a cloud PaaS container and stored avatars in <code>./uploads/</code>. Everything worked during Monday's test, but after pushing a small bugfix on Tuesday, every user avatar shows a broken image (<code>404</code>). Why?<br>
  <em>Answer:</em> The container filesystem is ephemeral — redeploying starts a fresh container without Monday's local files. Move persistent uploads to Object Storage (such as Cloudflare R2 or AWS S3) or a media service (such as Cloudinary) and store only keys/URLs in MongoDB.</li>
</ol>

<h3>How engineering teams do this in production</h3>
<ul>
  <li><strong>Direct-to-cloud uploads with Presigned URLs:</strong> Multer <code>memoryStorage()</code> is great for small avatars (1–2 MB) in a student project, but routing 50 MB videos or hundreds of concurrent uploads through Node.js RAM can crash the server. Production teams let the API issue a short-lived <strong>Presigned URL</strong> so the browser uploads directly to Cloudflare R2 or AWS S3, then notifies the API once complete (see <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-2-object-storage-presigned">Node.js Lesson 10.2</a>).</li>
  <li><strong>Image re-encoding &amp; resizing pipeline:</strong> Beyond Magic Bytes, production systems re-encode user images (for example into WebP using a server-side processor) to strip hidden EXIF GPS coordinates from phone photos and neutralize subtle polyglot payloads.</li>
  <li><strong>Background job queues for email &amp; push notifications:</strong> Instead of calling <code>await mailer.sendMail()</code> inside the HTTP request, engineering teams push a small job payload into a queue (like BullMQ on Redis) processed by separate worker processes with automatic retries and backoff (see <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-1-vi-sao-hang-doi">Node.js Lesson 13.1</a>).</li>
  <li><strong>Keyset (cursor) pagination &amp; dedicated search engines:</strong> For deep feeds with millions of rows, teams replace <code>skip/limit</code> with cursor pagination (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a>) and move fuzzy multi-language search out of <code>$regex</code> into MongoDB Atlas Search or a dedicated search index.</li>
</ul>

<h3>What interviewers will ask</h3>
<p>During OJT interviews at companies like FPT Software, interviewers frequently probe the practical details of your group project using the <strong>STAR</strong> format (Situation – Task – Action – Result):</p>
<ol>
  <li><strong>"How did your team implement search, filter, and pagination securely in Express + MongoDB?"</strong><br>
  <em>Strong answer:</em> Mention standardizing one query contract (<code>?q=&amp;status=&amp;sort=&amp;page=&amp;limit=</code>) in a shared utility, whitelisting sort/status fields, capping <code>limit</code>, escaping user text before <code>$regex</code> to prevent crashes and ReDoS, and adding <code>_id</code> as a tie-breaker for stable sorting.</li>
  <li><strong>"How do you handle file uploads safely in Node.js — and what if someone uploads a script disguised as a PNG?"</strong><br>
  <em>Strong answer:</em> Explain the three-layer check (Multer size limit → MIME/extension whitelist excluding SVG → binary Magic Bytes inspection), replacing <code>originalname</code> with a UUID key to prevent Path Traversal, and storing files in Object Storage (like R2/S3) instead of an ephemeral container disk.</li>
  <li><strong>"Tell me about a time you designed a notification or email feature so it wouldn't hurt reliability (STAR)."</strong><br>
  <em>Strong answer:</em> State the Situation (booking API needed both bell alerts and confirmation email), Task (keep booking fast and testable without spamming real users), Action (built an in-app <code>notifications</code> collection with both compound indexes + IDOR ownership check, and isolated email behind a swappable Adapter with <code>logger.error</code> error catching), and Result (booking stayed fast even offline, automated tests ran cleanly with mock outbox, and FE reused one bell API).</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all three live demos:</strong> Execute <code>01-query-builder-va-regex.mjs</code>, <code>02-api-danh-sach-va-upload.mjs</code>, and <code>03-thong-bao-va-bo-gui-thu.mjs</code> inside <code>chay/wdp301-d3-3-tinh-nang-chung/</code> and read every status code and error code.</li>
    <li><strong>Extend the shared utility to a second resource:</strong> Add a <code>GET /api/v1/doctors</code> endpoint in your own project (or a local copy of <code>app.mjs</code>) that reuses <code>parseListQuery</code> with <code>allowedSortFields: ['fullName', 'experienceYears']</code> and searches across <code>fullName</code> and <code>specialty</code>. Verify that <code>?sort=salary</code> returns <code>400 INVALID_SORT_FIELD</code>.</li>
    <li><strong>Test upload defenses yourself:</strong> Start <code>server.mjs</code> locally and send three <code>curl -F</code> requests: one real small PNG (<code>201</code>), one renamed text file with <code>.png</code> extension (<code>400 INVALID_FILE_SIGNATURE</code>), and one file larger than your limit (<code>413 FILE_TOO_LARGE</code>).</li>
    <li><strong>Team mode (4–6 members) vs Solo mode:</strong>
      <ul>
        <li><em>In a team:</em> Copy <code>mau-hop-dong-tinh-nang-chung.md</code> into your OneDrive SDS folder, assign one owner for <code>src/shared/</code> on GitLab Issues, and have two teammates integrate <code>parseListQuery</code> and <code>uploadAvatar</code> via separate Merge Requests.</li>
        <li><em>Studying solo:</em> Play both roles — create two local branches (<code>feat/shared-query-upload</code> and <code>feat/doctors-list-notify</code>), write the shared contract first, then integrate it in the second branch and review your own diff against the checklist in Section 7.</li>
      </ul>
    </li>
    <li><strong>Prepare for the Chapter 3 Lab:</strong> Keep your shared utilities ready — you will combine authentication from Lesson 3.2 with search/upload/notifications in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Lesson 3.4 (Lab 3 + Project Milestone 3)</a>.</li>
  </ol>
  <p><strong>Done when:</strong> Your second list endpoint returns <code>200</code> on a query containing parentheses (e.g. <code>?q=Khoa%20(A)</code>), rejects an unwhitelisted sort field with <code>400</code>, rejects a spoofed <code>.png</code> text file with <code>400 INVALID_FILE_SIGNATURE</code>, and blocks User B from marking User A's notification as read with <code>403 FORBIDDEN_OWNER</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Query String Whitelist</span><span class="v">An explicit server-side allowlist of permitted sort fields and filter values, blocking hidden-field probing and unindexed sorts.</span></div>
  <div class="kv"><span class="k">Regex Escaping</span><span class="v">Prefixing special regular expression characters (like <code>(</code>, <code>+</code>, <code>*</code>, <code>&#36;</code>) with backslashes so user input is searched as literal text.</span></div>
  <div class="kv"><span class="k">ReDoS</span><span class="v">Regular Expression Denial of Service — an attack using crafted regex patterns to trigger catastrophic backtracking and freeze CPU/event loop.</span></div>
  <div class="kv"><span class="k">HTTP Parameter Pollution (HPP)</span><span class="v">Sending repeated query parameters (e.g. <code>?page=1&amp;page=2</code>) so frameworks parse an array instead of a single string.</span></div>
  <div class="kv"><span class="k">Multipart Form Data</span><span class="v">The HTTP encoding (<code>multipart/form-data</code>) used to upload binary files alongside form fields, parsed in Express by Multer.</span></div>
  <div class="kv"><span class="k">Magic Bytes</span><span class="v">Fixed binary header bytes at the start of a file (e.g. <code>89 50 4E 47</code> for PNG) used to verify true file type beyond spoofable HTTP headers.</span></div>
  <div class="kv"><span class="k">Path Traversal</span><span class="v">An attack embedding sequences like <code>../../</code> inside filenames to read or overwrite files outside the intended upload folder.</span></div>
  <div class="kv"><span class="k">Object Storage</span><span class="v">Cloud file storage (such as Cloudflare R2 or AWS S3) decoupled from the app server so uploads survive container redeploys and horizontal scaling.</span></div>
  <div class="kv"><span class="k">IDOR (Insecure Direct Object Reference)</span><span class="v">An access-control flaw where changing an ID in the URL or request body lets a user view or modify another user's records.</span></div>
  <div class="kv"><span class="k">ESR Rule (Equality – Sort – Range)</span><span class="v">A MongoDB compound-index guideline: put equality filter fields first, sort fields second, and range filters last to avoid in-memory sorts.</span></div>
  <div class="kv"><span class="k">Adapter Pattern</span><span class="v">Wrapping an external library or provider behind one fixed interface (e.g. <code>sendMail()</code>) so you can swap mock and SMTP implementations without editing business logic.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Standardize one list query contract (<code>?q=&amp;status=&amp;sort=-createdAt&amp;page=&amp;limit=</code>) in <code>src/shared/query.utils.mjs</code> with sort/status whitelists, <code>limit</code> clamping, single-string checks (blocking array HPP and nested objects if <code>extended</code> parsing is enabled), <code>_id</code> tie-breakers, and auth ownership scoping on sensitive resources.</li>
  <li>Never pass raw user text into <code>new RegExp()</code> or MongoDB <code>&#36;regex</code>: always cap length and run <code>escapeRegex()</code> to prevent crashes and ReDoS attacks.</li>
  <li>Protect image uploads in Express with three layers: Multer size/count limits (<code>413</code>), MIME + extension whitelist (excluding SVG), and binary Magic Bytes verification — and always replace <code>file.originalname</code> with a UUID key.</li>
  <li>Keep local disk uploads (<code>uploads/</code> in <code>.gitignore</code>, served with <code>X-Content-Type-Options: nosniff</code>) for offline development, and move to Object Storage (Cloudflare R2, AWS S3) or a media service (Cloudinary) when deploying so files survive restarts.</li>
  <li>Build in-app notifications on MongoDB with two compound indexes — <code>{ userId: 1, isRead: 1, createdAt: -1 }</code> for <code>unreadOnly</code>/unread counts and <code>{ userId: 1, createdAt: -1 }</code> for the full newest-first list — guarded against IDOR, and isolate email behind a <code>MAIL_DRIVER</code>-switched <code>nodemailer</code> adapter that logs SMTP errors without failing core bookings.</li>
  <li>Centralizing these cross-cutting utilities in <code>src/shared/</code> eliminates five-way copy-paste across the team and raises your rated LOC quality for On-going Assessment and the Final Presentation.</li>
</ul>

<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Express Error Handling Guide</span><span class="lc-sub">Official Express documentation on forwarding middleware errors (including Multer upload errors) to one central JSON error handler.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Mongoose Official Documentation</span><span class="lc-sub">Reference for Query helpers (sort, skip, limit, getFilter, getOptions) and defining compound indexes on notification schemas.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">MongoDB Documentation</span><span class="lc-sub">Official guide on $regex performance considerations, text indexes, and compound index ordering (ESR) for filtered lists.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Authoritative security checklist covering input validation, safe error handling, access control, and protecting API endpoints from abuse.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — Config</span><span class="lc-sub">Why SMTP credentials, object storage keys, and mail driver switches belong in environment variables rather than source code.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 3 · Bài 3.3 · Iteration 2 (Buổi FLM 19–30 · CLO2, CLO3)</span>
<h2>Những tính năng đồ án nào cũng cần: tìm kiếm, lọc, sắp xếp, phân trang, tải tệp và email/thông báo</h2>
<p class="lead">Khi đăng nhập và CRUD cốt lõi đã chạy, gần như đồ án WDP301 nào cũng đụng đúng bốn nhu cầu thực tế giống hệt nhau: tìm kiếm và phân trang danh sách an toàn, nhận ảnh người dùng tải lên mà không mở lỗ hổng bảo mật, gửi email giao dịch mà không làm đơ API, và hiển thị chuông thông báo trong ứng dụng. Hãy xây chúng MỘT lần dưới dạng tiện ích dùng chung trong <code>src/shared/</code> để cả nhóm tái sử dụng mã sạch, sẵn sàng chấm điểm thay vì chép-dán những đoạn mã đầy lỗ hổng vào năm controller khác nhau.</p>

<div class="callout ok"><strong>Vị trí trong giáo trình WDP301 (FLM sylID 12037):</strong> Bài này ứng với <strong>Buổi 19–30</strong> (Pha Xây dựng — <strong>Iteration 2</strong>: thiết kế chi tiết, lập trình, tự kiểm và tích hợp các tính năng dùng chung trên toàn hệ thống). Trọng tâm là <strong>CLO2</strong> (thiết kế module phân lớp gọn gàng) và <strong>CLO3</strong> (lập trình backend Node.js/Express/MongoDB đạt chuẩn thực tế), đồng thời củng cố <strong>CLO4</strong> (kỷ luật quy ước nhóm). Nội dung trực tiếp giúp bạn trả lời các câu hỏi kiến tạo <strong>CQ4.3</strong> (tổ chức thư mục/module dùng chung và quy ước đặt tên), <strong>CQ6.2</strong> (luật nghiệp vụ và kiểm tra dữ liệu từng màn hình) và <strong>CQ7.2–CQ7.3</strong> (module mã cần có và lỗi tích hợp hay gặp). Phần nền định tuyến Express và truy vấn Mongoose bạn đã học ở <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a>; ở đây ta nâng cấp backend đề tài mẫu <strong>ClinicBook (Nhóm G03)</strong> từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a> bằng bộ tiện ích dùng chung cho cả nhóm.</div>

<h3>1. Vì sao đồ án nào cũng cần 4 tính năng này — và vì sao chép-dán làm hại điểm LOC của bạn</h3>
<p>Mở gần như bất kỳ ứng dụng web thực tế nào — phòng khám ClinicBook, trang thương mại điện tử, đặt phòng, hay bảng quản lý công việc — bạn sẽ thấy bốn thứ lặp đi lặp lại trên hầu hết mọi màn hình:</p>
<ul>
  <li>Ô tìm kiếm, hộp chọn trạng thái, mũi tên sắp xếp cột và thanh chuyển trang (<code>1, 2, 3…</code>) trên danh sách lịch hẹn, bác sĩ, đơn hàng hoặc người dùng.</li>
  <li>Nút tải ảnh lên cho ảnh đại diện (avatar), ảnh bác sĩ, ảnh sản phẩm hoặc ảnh phiếu khám.</li>
  <li>Email xác nhận hoặc nhắc lịch khi có sự kiện quan trọng (đặt lịch thành công, huỷ lịch, đặt lại mật khẩu).</li>
  <li>Biểu tượng cái chuông thông báo kèm chấm đỏ báo số tin chưa đọc trên thanh điều hướng.</li>
</ul>
<p>Ở nhiều nhóm sinh viên, 5 thành viên làm 5 module khác nhau (<code>appointments</code>, <code>doctors</code>, <code>patients</code>, <code>reviews</code>, <code>records</code>) và mỗi người tự bịa một kiểu tên tham số URL (người dùng <code>?keyword=</code>, người dùng <code>?q=</code>, người dùng <code>?pageSize=</code>, người dùng <code>?limit=</code>), rồi chép-dán cùng một đoạn tìm kiếm regex đầy lỗi vào 5 controller. Hậu quả là bạn làm Frontend ở Chương 4 phát điên vì không viết nổi một component bảng dùng chung, còn tới buổi review 45 phút giảng viên lắc đầu ngay.</p>
<p>Hãy nhớ cách WDP301 chấm <strong>LOC</strong> (Lines of Code — số dòng mã quy đổi, xem lại <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Bài 1.6</a>): theo FLM sylID 12037, giảng viên đánh giá LOC theo <strong>độ phức tạp và chất lượng</strong> (mỗi sinh viên cần 180 LOC quy đổi mỗi lần On-going Assessment trong tổng số 3 lần, và 720 LOC quy đổi cho Thuyết trình cuối), <em>không phải</em> đếm dòng thô. Chép-dán cùng một đoạn phân trang 5 lần không giúp bạn gấp 5 lần điểm — trái lại nó bị xem là mã lặp kém chất lượng và nhân lỗi lên 5 lần. Tách chúng thành tiện ích dùng chung trong <code>src/shared/</code> giúp một thành viên sở hữu phần hạ tầng chất lượng cao có test bài bản, còn các bạn khác chỉ cần gắn 3 dòng cấu hình whitelist để dồn sức vào nghiệp vụ lõi của từng màn hình.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d3-3-tinh-nang-chung-a1.webp" alt="Minh hoạ ba đường ống tiện ích dùng chung trong đồ án MERN nhóm: bộ lọc tìm kiếm và phân trang an toàn, chốt kiểm upload ảnh ba lớp đẩy lên kho đám mây đồng thời chặn tệp giả mạo, và nhánh chuông thông báo trong app song song với bộ chuyển đổi gửi email không chặn luồng chính"></p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>query.utils.mjs</code> — Bộ phân tích truy vấn danh sách an toàn</div><div class="lz-nsub">Chuẩn hoá <code>?q=&amp;status=&amp;sort=&amp;page=&amp;limit=</code>, thoát ký tự regex tìm kiếm, kiểm tra whitelist (danh sách cho phép) cho sort/status và kẹp trần <code>limit</code> cho mọi API danh sách.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>upload.middleware.mjs</code> — Chốt kiểm tải ảnh 3 lớp với Multer</div><div class="lz-nsub">Giới hạn dung lượng, lọc MIME + đuôi tệp, soi chữ ký nhị phân Magic Bytes, bỏ tên gốc nguy hiểm và chuẩn hoá lỗi Multer thành JSON đồng nhất.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>notification.service.mjs</code> — Chuông thông báo trong ứng dụng</div><div class="lz-nsub">Lưu thông báo theo người dùng kèm số tin chưa đọc, tái dùng chính <code>parseListQuery</code> và kiểm quyền sở hữu chống <strong>IDOR</strong> (Insecure Direct Object Reference — lỗ hổng đổi ID trên URL để xem hoặc sửa dữ liệu người khác).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>mailer.mjs</code> — Bộ chuyển đổi gửi email (Adapter)</div><div class="lz-nsub">Áp dụng mẫu <strong>Adapter</strong> (lớp bọc trung gian giữ một giao diện hàm <code>sendMail()</code> cố định để tráo nhà cung cấp mà không sửa mã nghiệp vụ): ghi outbox giả lập khi dev/test và đổi sang <code>nodemailer</code> qua biến môi trường khi triển khai.</div></div></div>
</div>

<h3>2. Một hợp đồng query string chuẩn cho cả nhóm: <code>?q=&amp;status=&amp;sort=-createdAt&amp;page=&amp;limit=</code></h3>
<p>Hãy liên tưởng <strong>query string</strong> (chuỗi tham số sau dấu <code>?</code> trên URL) giống như tờ phiếu mượn sách ở thư viện trường: <code>q</code> là từ khoá bạn muốn tìm, <code>status</code> là khu kệ sách, <code>sort</code> là cách xếp chồng sách từ mới tới cũ hay theo tên, <code>page</code> là khay số mấy, còn <code>limit</code> là tối đa bao nhiêu cuốn trên mỗi khay. Khi cả trường dùng chung một mẫu phiếu, thủ thư chỉ cần đúng một quy trình là phục vụ được mọi khoa.</p>
<p>Cả nhóm hãy chốt cứng 5 tham số chuẩn sau đây trong tài liệu Hợp đồng API (nối tiếp <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>):</p>

<table>
  <thead>
    <tr><th>Tham số</th><th>Mặc định</th><th>Quy tắc kiểm tra bắt buộc ở Server</th><th>Chuyện gì xảy ra nếu bỏ qua</th></tr>
  </thead>
  <tbody>
    <tr><td><code>q</code></td><td><code>""</code> (rỗng)</td><td>Phải là chuỗi đơn, <code>trim()</code>, tối đa 80 ký tự, bắt buộc đi qua <code>escapeRegex()</code></td><td>Vỡ <code>SyntaxError</code> khi gõ <code>(</code> hoặc <code>[</code>; treo CPU vì ReDoS</td></tr>
    <tr><td><code>status</code></td><td><code>null</code></td><td>Chuỗi đơn nằm trong danh sách cho phép (<code>allowedStatuses</code>) của từng module</td><td>Lọt giá trị trạng thái sai, mảng tham số lặp (<code>?status=A&amp;status=B</code>), hoặc object lồng như <code>{ &#36;ne: 'CANCELLED' }</code> nếu bật query parser <code>extended</code></td></tr>
    <tr><td><code>sort</code></td><td><code>-createdAt</code></td><td>Dấu <code>-</code> ở đầu nghĩa là giảm dần; tên trường phải thuộc <code>allowedSortFields</code> + ghép tie-breaker <code>_id</code> (trường phá hoà duy nhất cố định thứ tự khi trùng giá trị)</td><td>Lộ thông tin khi sort theo trường nhạy cảm (<code>passwordHash</code>), nặng RAM vì sort trường không có index, lệch trang khi trùng giá trị</td></tr>
    <tr><td><code>page</code></td><td><code>1</code></td><td>Số nguyên <code>&gt;= 1</code> (từ chối mảng kiểu <code>?page=1&amp;page=2</code>, số lẻ hoặc số âm)</td><td>Ra <code>NaN</code> hoặc <code>skip</code> âm làm lỗi truy vấn Mongoose</td></tr>
    <tr><td><code>limit</code></td><td><code>10</code></td><td>Số nguyên <code>&gt;= 1</code>, tự động kẹp trần về <code>MAX_LIMIT = 50</code></td><td>Client gửi <code>?limit=999999</code> hút cạn RAM máy chủ (tấn công từ chối dịch vụ DoS)</td></tr>
  </tbody>
</table>

<p>Chú ý hai chốt bảo vệ tinh tế trong bảng trên mà giảng viên rất thích hỏi xoáy:</p>
<ol>
  <li><strong>Whitelist (danh sách cho phép) trường sắp xếp + trường phá hoà <code>_id</code> (tie-breaker):</strong> Tuyệt đối không đưa thẳng <code>req.query.sort</code> vào <code>Model.find().sort(req.query.sort)</code>. Kẻ xấu có thể thử sắp xếp bảng người dùng theo <code>passwordHash</code> hay <code>resetToken</code> để dò dữ liệu ẩn, hoặc ép sắp xếp trên trường văn bản dài không có index làm nặng RAM. Luôn tách dấu <code>-</code> ở đầu, đối chiếu tên trường với <code>allowedSortFields</code>, và gắn thêm <code>_id</code> cùng chiều làm <strong>tie-breaker</strong> (trường phụ duy nhất quyết định thứ tự khi nhiều bản ghi trùng cùng ngày/giờ, đã học ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a>).</li>
  <li><strong>Chặn HTTP Parameter Pollution (HPP — làm nhiễu bằng tham số lặp) và object lồng nhau:</strong> Lưu ý sự khác nhau giữa hai phiên bản Express: Express 4 mặc định dùng bộ phân tích query <code>extended</code> (thư viện <code>qs</code>), biến <code>?status[&#36;ne]=CANCELLED</code> thành object <code>{ &#36;ne: 'CANCELLED' }</code>; còn <strong>Express 5 mặc định dùng <code>simple</code></strong>, không tạo object lồng trừ khi dự án gọi <code>app.set('query parser', 'extended')</code> hoặc tự dùng <code>qs</code>. Dù vậy ta vẫn giữ <code>readSingleString()</code> (kiểm <code>typeof raw === 'string'</code>) vì mảng do tham số lặp kiểu <code>?page=1&amp;page=2</code> xảy ra ở <em>cả hai bản</em> Express 4 và 5, đồng thời phòng trường hợp có thành viên hoặc middleware bật chế độ <code>extended</code>.</li>
</ol>
<p>Muốn học sâu hơn về đánh đổi giữa phân trang offset và phân trang keyset hay sắp xếp tiếng Việt chuẩn (collation) trong MongoDB, bạn xem thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-6-4-phan-trang">Khoá Node.js Bài 6.4</a> và <a href="/courses/mongodb/learn?lessonSlug=mgo-2-6-sap-xep-phan-trang">Khoá MongoDB Bài 2.6</a>.</p>

<h3>3. Tìm kiếm bằng Regex an toàn: thoát ký tự đặc biệt và phòng chống ReDoS</h3>
<p>Hãy tưởng tượng cô lễ tân mở ClinicBook và gõ tìm bệnh nhân tên lưu là <code>Nguyen Van An (VIP)</code>, hoặc tìm ghi chú xét nghiệm có chữ <code>C++ / 50%</code>. Nếu controller của bạn viết vội <code>new RegExp(req.query.q, 'i')</code> thì sao?</p>
<ul>
  <li>Gõ <code>An (VIP</code> (thiếu dấu ngoặc đóng) lập tức nổ <code>SyntaxError: Invalid regular expression</code> và trả <code>500 Internal Server Error</code> cho người dùng.</li>
  <li>Gõ <code>C++</code> làm vỡ regex hoặc khớp sai hoàn toàn vì dấu <code>+</code> trong <strong>RegExp</strong> (biểu thức chính quy) là ký tự lặp ("một hoặc nhiều lần"), không phải dấu cộng bình thường.</li>
  <li><strong>Góc kẻ xấu — ReDoS (Regular Expression Denial of Service — tấn công từ chối dịch vụ bằng biểu thức chính quy):</strong> Kẻ xấu không cần cả nghìn máy tính để đánh sập server Node.js. Chỉ cần gửi một chuỗi có bộ lặp lồng nhau như <code>(a+)+$</code> khớp vào một chuỗi dài, bộ máy regex sẽ rơi vào trạng thái <em>catastrophic backtracking</em> (quay lui bùng nổ số mũ). Vì Node.js chạy JavaScript trên một luồng <strong>Event Loop</strong> duy nhất (vòng lặp đơn luồng tiếp nhận mọi request — nếu bị chặn, toàn bộ người dùng khác đều phải đứng đợi) và MongoDB cũng phải đốt CPU xử lý <code>$regex</code>, chỉ vài request độc hại là đủ làm treo cứng API. Đây không phải chuyện dọa suông: vào tháng 7/2019, Cloudflare từng công bố báo cáo sự cố nổi tiếng giải thích cách chỉ một quy tắc WAF chứa biểu thức chính quy gây quay lui quá mức đã làm gián đoạn dịch vụ trên toàn cầu (nguồn: Cloudflare Engineering Blog, tháng 7/2019).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — truyền thẳng <code>req.query.q</code> vào <code>new RegExp()</code> hoặc <code>$regex</code> mà không thoát ký tự và không giới hạn độ dài.</strong> Đừng bao giờ coi chữ người dùng gõ là một mẫu regex hợp lệ. Luôn kết hợp đủ 3 lớp phòng thủ: (1) cắt khoảng trắng và giới hạn độ dài (ví dụ tối đa 80 ký tự), (2) thoát toàn bộ ký tự đặc biệt của regex bằng <code>input.replace(/[.*+?^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;&#36;&amp;')</code> để mọi ký tự đều được tìm như chữ bình thường, và (3) hiểu rõ giới hạn hiệu năng của <code>$regex</code> khi bảng phình to: mẫu neo đầu chuỗi <code>^abc</code> chỉ tận dụng hiệu quả B-tree index thông thường khi <em>phân biệt hoa/thường</em> (không có <code>$options: 'i'</code>, vì thêm cờ <code>i</code> buộc MongoDB quét rất nhiều mục trong index), còn toán tử <code>$text</code> yêu cầu tạo sẵn text index trên các trường cần tìm (<code>schema.index({ patientName: 'text', doctorName: 'text' })</code>). Hãy xem đây là hướng tối ưu nâng cao cho dữ liệu lớn ngoài thực tế — với đồ án WDP301 quy mô vừa và nhỏ, chỉ cần <code>escapeRegex()</code> kèm giới hạn 80 ký tự là đủ sạch và an toàn.</p></div>

<p>Để xem sâu hơn các kịch bản tấn công ReDoS và NoSQL regex, học tiếp <a href="/courses/nodejs/learn?lessonSlug=nodejs-9-3-dau-vao-doc-hai">Khoá Node.js Bài 9.3</a> và <a href="/courses/mongodb/learn?lessonSlug=mgo-9-3-nosql-injection">Khoá MongoDB Bài 9.3</a>. Dưới đây là tệp tiện ích dùng chung <code>query.utils.mjs</code> của Nhóm G03:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d3-3-tinh-nang-chung/query.utils.mjs</span>
import { AppError } from './errors.mjs';

const MAX_SEARCH_LENGTH = 80;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

<span class="tok-comment">// Thoat toan bo ky tu dac biet cua RegExp de nguoi dung go gi cung tim nhu van ban thuong</span>
export function escapeRegex(input) {
  return String(input).replace(/[.*+?^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;&#36;&amp;');
}

<span class="tok-comment">// Chan mang lap (HTTP Parameter Pollution) va object (NoSQL &#36;ne injection)</span>
function readSingleString(raw, fieldName) {
  if (raw === undefined || raw === '') return undefined;
  if (typeof raw !== 'string') {
    throw new AppError(400, 'INVALID_QUERY_PARAM', &#96;Tham so '&#36;{fieldName}' phai la mot chuoi don&#96;);
  }
  return raw.trim();
}

export function parseListQuery(rawQuery, config = {}) {
  const {
    allowedSortFields = ['createdAt'],
    defaultSort = '-createdAt',
    allowedStatuses = null,
    defaultLimit = DEFAULT_LIMIT,
    maxLimit = MAX_LIMIT
  } = config;

  const rawQ = readSingleString(rawQuery.q, 'q');
  let q = '';
  if (rawQ !== undefined) {
    if (rawQ.length &gt; MAX_SEARCH_LENGTH) {
      throw new AppError(400, 'SEARCH_TOO_LONG', &#96;Tu khoa tim kiem toi da &#36;{MAX_SEARCH_LENGTH} ky tu&#96;);
    }
    q = rawQ;
  }
  const safePattern = q ? escapeRegex(q) : null;

  const status = readSingleString(rawQuery.status, 'status');
  if (status !== undefined &amp;&amp; allowedStatuses &amp;&amp; !allowedStatuses.includes(status)) {
    throw new AppError(400, 'INVALID_STATUS_FILTER', &#96;Trang thai '&#36;{status}' khong hop le&#96;, {
      allowed: allowedStatuses
    });
  }

  const sortRaw = readSingleString(rawQuery.sort, 'sort') || defaultSort;
  const descending = sortRaw.startsWith('-');
  const sortField = descending ? sortRaw.slice(1) : sortRaw;
  if (!allowedSortFields.includes(sortField)) {
    throw new AppError(
      400,
      'INVALID_SORT_FIELD',
      &#96;Truong sap xep '&#36;{sortField}' khong nam trong danh sach cho phep&#96;,
      { allowed: allowedSortFields }
    );
  }
  const sortDir = descending ? -1 : 1;
  const sortSpec = sortField === '_id' ? { _id: sortDir } : { [sortField]: sortDir, _id: sortDir };

  const pageStr = readSingleString(rawQuery.page, 'page');
  const limitStr = readSingleString(rawQuery.limit, 'limit');
  const page = pageStr === undefined ? 1 : Number(pageStr);
  const limitRaw = limitStr === undefined ? defaultLimit : Number(limitStr);

  if (!Number.isInteger(page) || page &lt; 1) {
    throw new AppError(400, 'INVALID_PAGE', 'Tham so page phai la so nguyen &gt;= 1');
  }
  if (!Number.isInteger(limitRaw) || limitRaw &lt; 1) {
    throw new AppError(400, 'INVALID_LIMIT', 'Tham so limit phai la so nguyen &gt;= 1');
  }
  const limit = Math.min(limitRaw, maxLimit);
  const skip = (page - 1) * limit;

  return { q, safePattern, status: status || null, sortField, sortDir, sortSpec, page, limit, skip };
}</code></pre>

<h4>Chuyển <code>parsed</code> thành truy vấn Mongoose thật và trả về <code>{ data, meta }</code></h4>
<p>Khi ghép vào đồ án MongoDB thật của nhóm, bạn biến đối tượng <code>parsed</code> thành bộ lọc Mongoose (luôn giữ điều kiện xoá mềm <code>deletedAt: null</code> và ép lọc theo <code>patientId</code> với tài khoản <code>PATIENT</code>), rồi chạy song song <code>find()</code> và <code>countDocuments()</code> bằng <code>Promise.all</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Mau repository Mongoose chep thang vao do an (Promise.all chay khi noi MongoDB that)</span>
export function buildAppointmentFilter(parsed, user) {
  const filter = { deletedAt: null };
  if (user.role === 'PATIENT') filter.patientId = user.id; <span class="tok-comment">// chong IDOR: benh nhan chi xem lich cua chinh minh</span>
  if (parsed.status) filter.status = parsed.status;
  if (parsed.safePattern) {
    filter.&#36;or = [
      { patientName: { &#36;regex: parsed.safePattern, &#36;options: 'i' } },
      { doctorName: { &#36;regex: parsed.safePattern, &#36;options: 'i' } }
    ];
  }
  return filter;
}

export async function listAppointmentsFromDb(Appointment, parsed, user) {
  const filter = buildAppointmentFilter(parsed, user);
  const [data, total] = await Promise.all([
    Appointment.find(filter).sort(parsed.sortSpec).skip(parsed.skip).limit(parsed.limit).lean(),
    Appointment.countDocuments(filter)
  ]);
  const totalPages = Math.max(1, Math.ceil(total / parsed.limit));
  return {
    data,
    meta: { page: parsed.page, limit: parsed.limit, total, totalPages, hasNextPage: parsed.page &lt; totalPages }
  };
}</code></pre>

<h4>Demo 1 (chạy thật): thoát chuỗi tìm kiếm khó, soi truy vấn Mongoose sinh ra và chặn tham số độc hại</h4>
<p>Ta kiểm chứng trực tiếp <code>escapeRegex</code>, <code>parseListQuery</code> và <code>buildAppointmentFilter</code> cùng <strong>Mongoose 9</strong> bằng <code>query.getFilter()</code> và <code>query.getOptions()</code> (không cần bật máy chủ MongoDB vẫn thấy chính xác câu truy vấn sẽ gửi xuống CSDL; lưu ý ở ca kiểm <code>&#36;ne</code>, script tự truyền object bằng JS để chứng minh <code>readSingleString()</code> chặn cả trường hợp dự án bật query parser <code>extended</code>):</p>

<pre><code class="language-bash">node chay/wdp301-d3-3-tinh-nang-chung/01-query-builder-va-regex.mjs</code></pre>

<div class="out">=== 1. ESCAPE REGEX AN TOAN ===
raw="An (VIP)" -&gt; escaped="An &#92;(VIP&#92;)" -&gt; match chính nó: true
raw="C++ / 50%" -&gt; escaped="C&#92;+&#92;+ / 50%" -&gt; match chính nó: true
raw="(a+)+$" -&gt; escaped="&#92;(a&#92;+&#92;)&#92;+&#92;$" -&gt; match chính nó: true

=== 2. DUNG TRUY VAN MONGOOSE TU parseListQuery (KHONG CAN SERVER DB) ===
limit bị kẹp về MAX_LIMIT: 50 | skip: 50
Mongoose getFilter(): {"$or":[{"patientName":{"$regex":"An &#92;&#92;(VIP&#92;&#92;)","$options":"i"}},{"doctorName":{"$regex":"An &#92;&#92;(VIP&#92;&#92;)","$options":"i"}}],"deletedAt":null,"patientId":"u-an","status":"CONFIRMED"}
Mongoose getOptions(): {"sort":{"appointmentDate":-1,"_id":-1},"skip":50,"limit":50}

=== 3. CHAN QUERY DOC HAI / KHONG HOP LE ===
[CHẶN] sort ngoai whitelist -&gt; 400 INVALID_SORT_FIELD: Truong sap xep 'passwordHash' khong nam trong danh sach cho phep
[CHẶN] status la object ($ne, neu bat query parser extended) -&gt; 400 INVALID_QUERY_PARAM: Tham so 'status' phai la mot chuoi don
[CHẶN] HTTP Parameter Pollution (page lap) -&gt; 400 INVALID_QUERY_PARAM: Tham so 'page' phai la mot chuoi don
[CHẶN] tu khoa qua 80 ky tu -&gt; 400 SEARCH_TOO_LONG: Tu khoa tim kiem toi da 80 ky tu</div>

<p>Đọc kỹ phần kết quả của Mongoose: <code>limit: 999</code> tự động bị kẹp về <code>50</code>, điều kiện xoá mềm <code>deletedAt: null</code> và phạm vi chủ sở hữu <code>patientId: "u-an"</code> luôn được giữ nguyên, chuỗi <code>An (VIP)</code> đã được thoát dấu ngoặc gọn gàng, và <code>sort</code> tự động ghép thêm <code>_id: -1</code> làm trường phá hoà.</p>

<h3>4. Tải ảnh lên bằng Multer: giới hạn kích thước, lọc MIME, Magic Bytes, đặt tên tệp và lưu ở đâu</h3>
<p>Hãy liên tưởng việc nhận tệp người dùng tải lên giống như quầy ký gửi hành lý ở sân bay. Hãng bay <em>không bao giờ</em> chỉ nhìn tờ giấy hành khách tự viết tay "Quần áo" rồi quẳng thẳng va-li vào khoang máy bay:</p>
<ol>
  <li>Bước đầu tiên là cân va-li (<strong>giới hạn kích thước tệp</strong>).</li>
  <li>Bước hai là kiểm tra tờ khai bên ngoài (<strong>lọc MIME type và đuôi tệp</strong>).</li>
  <li>Bước ba là đưa qua máy soi X-quang xem <em>bên trong thật sự là gì</em> (<strong>kiểm tra Magic Bytes</strong> — vài byte nhị phân đầu tiên định danh PNG, JPEG hay WebP).</li>
  <li>Cuối cùng, hãng in một mã vạch mới hoàn toàn thay vì dùng lại tờ giấy viết tay của khách (<strong>đặt tên tệp bằng UUID</strong>, bỏ hẳn <code>file.originalname</code>).</li>
</ol>
<p>Trong Express, thư viện <strong>Multer</strong> chịu trách nhiệm đọc request dạng <code>multipart/form-data</code> (mã hoá gửi tệp nhị phân kèm dữ liệu form — vì <code>express.json()</code> chỉ đọc được JSON). Đây là chốt chặn upload 4 lớp mà mọi đồ án WDP301 nên chuẩn hoá:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lớp 1 · Giới hạn</span><span class="lz-v"><code>limits: { fileSize: 2 * 1024 * 1024, files: 1 }</code> chặn tệp quá nặng và trò gửi hàng trăm tệp cùng lúc trước khi làm tràn RAM/đĩa; chuyển <code>MulterError('LIMIT_FILE_SIZE')</code> thành mã HTTP <code>413</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 2 · Lọc nhãn ngoài</span><span class="lz-v"><code>fileFilter</code> đối chiếu cả <code>file.mimetype</code> (kiểu dữ liệu khai báo) lẫn đuôi tệp viết thường với whitelist (<code>image/png</code>, <code>image/jpeg</code>, <code>image/webp</code>) — cố ý loại <code>image/svg+xml</code> vì tệp SVG có thể nhúng thẻ <code>&lt;script&gt;</code> gây <strong>Stored XSS</strong> (mã độc JavaScript lưu sẵn trên máy chủ và tự chạy trong trình duyệt của người mở tệp).</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 3 · Soi Magic Bytes</span><span class="lz-v">Kiểm tra các byte nhị phân đầu tiên của <code>req.file.buffer</code>: ảnh PNG bắt đầu bằng <code>89 50 4E 47 0D 0A 1A 0A</code>, JPEG bằng <code>FF D8 FF</code>, WebP bằng <code>RIFF....WEBP</code>. Tệp HTML/JS đổi đuôi thành <code>.png</code> bị loại ngay lập tức.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 4 · Đặt tên &amp; nơi lưu</span><span class="lz-v">Vứt bỏ hoàn toàn <code>file.originalname</code> (chặn lỗi Path Traversal kiểu <code>../../server.js</code> và ghi đè ảnh người khác). Sinh khoá <code>avatars/&lt;UUID&gt;&lt;đuôi&gt;</code> rồi đẩy lên Object Storage (hoặc thư mục tĩnh khi dev cục bộ).</span></div>
</div>

<h4>Lưu ảnh ở đâu: ổ đĩa máy chủ hay lưu trữ đám mây?</h4>
<p>Rất nhiều nhóm sinh viên lưu ảnh thẳng vào thư mục <code>server/uploads/</code> rồi yên tâm — cho tới tận Iteration 4 lúc triển khai lên mạng, mỗi lần deploy bản sửa lỗi là toàn bộ ảnh đại diện biến mất sạch. Hãy nhìn rõ sự đánh đổi giữa hai hướng lưu:</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Ổ đĩa cục bộ máy chủ (<code>uploads/</code>)</th><th>Object Storage (Cloudflare R2, AWS S3) hoặc dịch vụ media (Cloudinary)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Tốc độ dựng (Iteration 1–2)</strong></td><td>Rất nhanh — không cần lập tài khoản ngoài, chạy ngoại tuyến được trên localhost</td><td>Cần tạo bucket (với R2/S3) hoặc tài khoản media (với Cloudinary) + đặt khoá API vào <code>.env</code></td></tr>
    <tr><td><strong>Còn ảnh sau khi redeploy / restart?</strong></td><td><strong>Không</strong> trên nền tảng container/PaaS dùng ổ đĩa tạm (ephemeral filesystem — ảnh bay màu mỗi lần deploy mới trừ khi gắn volume bền vững)</td><td><strong>Có</strong> — kho tệp tách rời hoàn toàn khỏi tiến trình máy chủ Node.js</td></tr>
    <tr><td><strong>Chạy 2 máy chủ backend song song</strong></td><td>Gãy ngay — máy A lưu tệp, máy B trả <code>404</code> vì đĩa riêng</td><td>Mượt mà — mọi máy chủ đọc/ghi chung một bucket (R2/S3) hoặc dịch vụ media đám mây</td></tr>
    <tr><td><strong>Cách lưu trong MongoDB</strong></td><td>Chỉ lưu khoá tương đối (vd <code>avatars/uuid.png</code>), không lưu đường dẫn máy cá nhân <code>C:&#92;Users&#92;...</code></td><td>Chỉ lưu object key hoặc URL CDN trong MongoDB (không nhét ảnh nhị phân nặng vào document MongoDB)</td></tr>
    <tr><td><strong>Khuyến nghị cho WDP301</strong></td><td>Hợp lý lúc dev ở máy cá nhân (bắt buộc thêm <code>uploads/</code> vào <code>.gitignore</code>!)</td><td>Chuẩn mực khi triển khai demo Iteration 3–4 và đi làm thực tế</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Kiến trúc thật trên cuongthai.com:</strong> Trên <code>cuongthai.com</code>, backend Node.js/Express chạy trong Docker trên VPS (sau nginx) cùng PostgreSQL (qua Prisma), còn tệp media được lưu trên <strong>Cloudflare R2</strong> thay vì giữ trên ổ đĩa cục bộ của container API.</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin mù quáng vào <code>file.mimetype</code> và <code>file.originalname</code>, hoặc commit cả thư mục <code>uploads/</code> lên GitLab.</strong> Ba lỗi kinh điển của đồ án sinh viên: (1) chỉ kiểm <code>file.mimetype</code> giúp bất kỳ ai đổi tên <code>evil.html</code> thành <code>avatar.png</code> kèm header <code>Content-Type: image/png</code> là lọt qua — luôn kiểm Magic Bytes; (2) giữ nguyên <code>file.originalname</code> dễ dính lỗi <strong>Path Traversal</strong> (leo thư mục bằng <code>../../.env</code>) và để người B ghi đè mất tệp <code>avatar.png</code> của người A — luôn đổi sang UUID; (3) quên ghi <code>uploads/</code> vào <code>.gitignore</code> khiến kho GitLab phình hàng chục MB ảnh rác và sinh xung đột liên tục.</p></div>

<p>Muốn học chuyên sâu về upload dạng stream tiết kiệm RAM, <strong>Presigned URL</strong> (đường dẫn tạm có chữ ký bảo mật hết hạn sau vài phút, cho phép trình duyệt tải tệp thẳng lên kho lưu trữ mà không lộ khoá bí mật), và kiểm tra <strong>tệp lai polyglot</strong> (tệp hợp lệ theo hai định dạng cùng lúc, ví dụ đầu là ảnh PNG thật nhưng đuôi chứa mã kịch bản ẩn) hay bom giải nén, bạn xem tiếp <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-1-nhan-file-multipart">Khoá Node.js Bài 10.1</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-2-object-storage-presigned">Bài 10.2</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-3-kiem-file-that">Bài 10.3</a>. Dưới đây là middleware dùng chung <code>upload.middleware.mjs</code> chạy trên <code>multer 2.5.0</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d3-3-tinh-nang-chung/upload.middleware.mjs</span>
import crypto from 'node:crypto';
import path from 'node:path';
import multer from 'multer';
import { AppError } from './errors.mjs';

const ALLOWED_IMAGE_TYPES = new Map([
  ['image/png', '.png'],
  ['image/jpeg', '.jpg'],
  ['image/webp', '.webp']
]);

<span class="tok-comment">// Soi chu ky nhi phan Magic Bytes thay vi tin header Content-Type tu client</span>
export function detectImageSignature(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length &lt; 12) return null;
  if (
    buffer[0] === 0x89 &amp;&amp; buffer[1] === 0x50 &amp;&amp; buffer[2] === 0x4e &amp;&amp; buffer[3] === 0x47 &amp;&amp;
    buffer[4] === 0x0d &amp;&amp; buffer[5] === 0x0a &amp;&amp; buffer[6] === 0x1a &amp;&amp; buffer[7] === 0x0a
  ) return 'image/png';
  if (buffer[0] === 0xff &amp;&amp; buffer[1] === 0xd8 &amp;&amp; buffer[2] === 0xff) return 'image/jpeg';
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &amp;&amp;
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) return 'image/webp';
  return null;
}

export function buildSafeFilename(detectedMime, folder = 'avatars') {
  const ext = ALLOWED_IMAGE_TYPES.get(detectedMime);
  if (!ext) throw new AppError(400, 'INVALID_FILE_TYPE', 'Dinh dang anh khong duoc ho tro');
  const safeFolder = path.basename(folder).replace(/[^a-z0-9_-]/gi, '');
  return &#96;&#36;{safeFolder}/&#36;{crypto.randomUUID()}&#36;{ext}&#96;;
}

export function createImageUploadMiddleware({ fieldName = 'avatar', maxBytes = 2 * 1024 * 1024, folder = 'avatars' } = {}) {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxBytes, files: 1 },
    fileFilter(_req, file, cb) {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const allowedExt = new Set(['.png', '.jpg', '.jpeg', '.webp']);
      if (!ALLOWED_IMAGE_TYPES.has(file.mimetype) || !allowedExt.has(ext)) {
        return cb(
          new AppError(400, 'INVALID_FILE_TYPE', 'Chi chap nhan anh PNG, JPG hoac WebP', {
            receivedMime: file.mimetype,
            receivedExt: ext || '(khong co)'
          })
        );
      }
      cb(null, true);
    }
  });

  const receiveSingle = upload.single(fieldName);
  return function handleImageUpload(req, res, next) {
    receiveSingle(req, res, (err) =&gt; {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return next(new AppError(413, 'FILE_TOO_LARGE', &#96;Kich thuoc anh vuot gioi han &#36;{maxBytes} byte&#96;));
          }
          return next(new AppError(400, &#96;UPLOAD_&#36;{err.code}&#96;, &#96;Loi tai tep: &#36;{err.message}&#96;));
        }
        return next(err);
      }
      if (!req.file) {
        return next(new AppError(400, 'FILE_REQUIRED', &#96;Thieu tep trong truong '&#36;{fieldName}'&#96;));
      }
      const detectedMime = detectImageSignature(req.file.buffer);
      if (!detectedMime) {
        return next(
          new AppError(
            400,
            'INVALID_FILE_SIGNATURE',
            'Noi dung tep khong khop chu ky anh PNG/JPEG/WebP (nghi ngo gia mao dinh dang)'
          )
        );
      }
      req.validatedUpload = {
        storageKey: buildSafeFilename(detectedMime, folder),
        detectedMime,
        size: req.file.size,
        originalNameIgnored: req.file.originalname
      };
      next();
    });
  };
}</code></pre>

<h4>Ghi <code>req.file.buffer</code> ra đĩa hoặc đẩy lên R2/S3 và phục vụ ảnh lại an toàn</h4>
<p><code>upload.middleware.mjs</code> cố ý dừng ngay sau khi kiểm Magic Bytes và sinh <code>req.validatedUpload.storageKey</code>. Trong route handler, bạn ghi <code>req.file.buffer</code> xuống thư mục <code>uploads/</code> khi lập trình ở máy (phục vụ lại bằng <code>express.static</code> kèm header <code>X-Content-Type-Options: nosniff</code> để trình duyệt không tự đoán tệp thành HTML/JS), hoặc đẩy lên bucket Cloudflare R2 / AWS S3 khi triển khai:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Cach A (dev cuc bo): ghi buffer da kiem duyet ra dia &amp; phuc vu tinh kem nosniff</span>
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const uploadDir = path.resolve('uploads');
app.use('/uploads', express.static(uploadDir, {
  setHeaders(res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
  }
}));

<span class="tok-comment">// Trong POST /api/v1/patients/me/avatar sau middleware uploadAvatar:</span>
const targetPath = path.join(uploadDir, req.validatedUpload.storageKey);
await mkdir(path.dirname(targetPath), { recursive: true });
await writeFile(targetPath, req.file.buffer);

<span class="tok-comment">// Cach B (deploy — ma minh hoa, khong chay trong sandbox; can cai @aws-sdk/client-s3)</span>
<span class="tok-comment">// await s3.send(new PutObjectCommand({</span>
<span class="tok-comment">//   Bucket: process.env.R2_BUCKET,</span>
<span class="tok-comment">//   Key: req.validatedUpload.storageKey,</span>
<span class="tok-comment">//   Body: req.file.buffer,</span>
<span class="tok-comment">//   ContentType: req.validatedUpload.detectedMime</span>
<span class="tok-comment">// }));</span></code></pre>

<h3>5. Chạy Express 5 + Multer thật trong tiến trình: danh sách có lọc/phân trang và chặn upload sai loại</h3>
<p>Hãy xem mỗi route trong <code>app.mjs</code> trở nên sạch bóng tới mức nào khi đã có hai tiện ích dùng chung ở trên. Quan trọng hơn cả, route danh sách lịch hẹn bắt buộc đi qua <code>demoAuth</code> (giả lập <code>requireAuth</code> ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>) và lọc quyền sở hữu: vai trò <code>PATIENT</code> chỉ xem được lịch của chính mình (<code>patientId === req.user.id</code>), chỉ <code>STAFF</code> mới xem tất cả. (Ở đây <code>applyListQueryToArray</code> thay thế tạm trong bộ nhớ cho hàm <code>listAppointmentsFromDb</code> ở Mục 3 vì môi trường chạy thử không có máy chủ MongoDB.)</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trich tu chay/wdp301-d3-3-tinh-nang-chung/app.mjs</span>
app.get('/api/v1/appointments', demoAuth, (req, res) =&gt; {
  const parsed = parseListQuery(req.query, {
    allowedSortFields: ['appointmentDate', 'createdAt', 'status'],
    defaultSort: '-createdAt',
    allowedStatuses: ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'],
    defaultLimit: 10,
    maxLimit: 50
  });
  const visibleAppointments =
    req.user.role === 'PATIENT'
      ? appointments.filter((a) =&gt; a.patientId === req.user.id)
      : appointments;
  const result = applyListQueryToArray(visibleAppointments, parsed, [
    'patientName', 'doctorName', 'specialty'
  ]);
  res.status(200).json({
    success: true,
    data: result.data,
    meta: { ...result.meta, q: parsed.q || null, status: parsed.status, sort: &#96;&#36;{parsed.sortDir === -1 ? '-' : ''}&#36;{parsed.sortField}&#96; }
  });
});

const uploadAvatar = createImageUploadMiddleware({
  fieldName: 'avatar',
  maxBytes: maxAvatarBytes,
  folder: 'avatars'
});

app.post('/api/v1/patients/me/avatar', demoAuth, uploadAvatar, (req, res) =&gt; {
  req.user.avatarKey = req.validatedUpload.storageKey;
  res.status(201).json({
    success: true,
    data: {
      userId: req.user.id,
      avatarKey: req.validatedUpload.storageKey,
      detectedMime: req.validatedUpload.detectedMime,
      size: req.validatedUpload.size
    }
  });
});</code></pre>

<h4>Vì sao <code>throw new AppError(...)</code> trả về JSON <code>400</code> sạch (Error Handler của Express 5)</h4>
<p>Nhiều bạn mới thắc mắc: tại sao trong <code>parseListQuery</code> hay route <code>async</code> chỉ cần viết <code>throw new AppError(400, ...)</code> mà client nhận được JSON <code>400</code> đẹp mắt thay vì làm sập Node.js? Đó là nhờ <strong>Express 5</strong> tự động chuyển mọi lỗi văng ra hoặc Promise bị reject trong handler <code>async</code> tới middleware xử lý lỗi 4 tham số đặt cuối <code>app.mjs</code> (khác với Express 4 vốn phải bọc <code>try/catch</code> và gọi <code>next(err)</code> thủ công):</p>

<pre><code class="language-javascript"><span class="tok-comment">// errors.mjs + bo xu ly loi 4 tham so tap trung trong app.mjs (Express 5)</span>
export class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

app.use((err, _req, res, _next) =&gt; {
  if (err instanceof AppError) {
    return res.status(err.status).json({
      success: false,
      error: { code: err.code, message: err.message, ...(err.details ? { details: err.details } : {}) }
    });
  }
  return res.status(500).json({
    success: false,
    error: { code: 'INTERNAL_ERROR', message: 'Loi he thong, vui long thu lai sau' }
  });
});</code></pre>

<h4>Demo 2 (chạy thật qua <code>cong-cu/goi-app.mjs</code>): API danh sách có auth/quyền sở hữu + 4 tình huống tải ảnh</h4>
<p>Chạy thật toàn bộ 6 kịch bản HTTP trong tiến trình (Express 5.3.0 + Multer 2.5.0, không cần mở cổng mạng trong môi trường soạn):</p>

<pre><code class="language-bash">node chay/wdp301-d3-3-tinh-nang-chung/02-api-danh-sach-va-upload.mjs</code></pre>

<div class="out">=== 1. DANH SACH CO AUTH + LOC QUYEN SO HUU + TIM KIEM + SAP XEP + PHAN TRANG ===
GET /api/v1/appointments (chua dang nhap) -&gt; status: 401 | code: UNAUTHORIZED
GET /api/v1/appointments (u-an) -&gt; status: 200
meta: {"page":1,"limit":2,"total":3,"totalPages":2,"hasNextPage":true,"q":"An (VIP)","status":"CONFIRMED","sort":"-appointmentDate"}
items: [{"id":"apt-105","date":"2026-12-18","patient":"Nguyen Van An (VIP)"},{"id":"apt-103","date":"2026-12-15","patient":"Nguyen Van An (VIP)"}]
GET ?q=An (u-binh, role PATIENT) -&gt; status: 200 | total: 0
GET ?q=An (u-staff, role STAFF) -&gt; status: 200 | total: 3

=== 2. TU CHOI SORT NGOAI WHITELIST ===
GET ?sort=passwordHash -&gt; status: 400 | error: {"code":"INVALID_SORT_FIELD","message":"Truong sap xep 'passwordHash' khong nam trong danh sach cho phep","details":{"allowed":["appointmentDate","createdAt","status"]}}

=== 3. UPLOAD ANH PNG HOP LE (CO TEN GOC CHUA PATH TRAVERSAL) ===
POST /avatar (PNG hop le) -&gt; status: 201
ket qua: {"userId":"u-an","avatarKey":"avatars/45e5f7c9-124d-4a07-8cf7-0824bb3811b7.png","detectedMime":"image/png","size":40}

=== 4. UPLOAD BI TU CHOI: SAI LOAI TEP (PDF) ===
POST /avatar (PDF) -&gt; status: 400 | error: {"code":"INVALID_FILE_TYPE","message":"Chi chap nhan anh PNG, JPG hoac WebP","details":{"receivedMime":"application/pdf","receivedExt":".pdf"}}

=== 5. UPLOAD BI TU CHOI: GIA MAO MIME image/png NHUNG RUOT LA SCRIPT ===
POST /avatar (gia mao PNG) -&gt; status: 400 | error: {"code":"INVALID_FILE_SIGNATURE","message":"Noi dung tep khong khop chu ky anh PNG/JPEG/WebP (nghi ngo gia mao dinh dang)"}

=== 6. UPLOAD BI TU CHOI: VUOT GIOI HAN KICH THUOC (&gt; 2048 BYTE) ===
POST /avatar (qua nang) -&gt; status: 413 | error: {"code":"FILE_TOO_LARGE","message":"Kich thuoc anh vuot gioi han 2048 byte"}</div>

<p>Trên máy cá nhân của bạn, hãy bật đúng ứng dụng Express này bằng <code>node chay/wdp301-d3-3-tinh-nang-chung/server.mjs</code> (cổng <code>19963</code>) rồi gọi thử bằng Postman hoặc <code>curl</code> (luôn gửi kèm header xác thực <code>x-demo-user</code>; trong đồ án thật thay bằng <code>Authorization: Bearer &lt;JWT&gt;</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Chay tren may cua ban (2 cua so terminal):</span>
<span class="tok-comment"># Cua so 1: node chay/wdp301-d3-3-tinh-nang-chung/server.mjs</span>
<span class="tok-comment"># Cua so 2: thu danh sach co auth + chan sort + chan upload sai loai</span>
curl -s -H "x-demo-user: u-an" "http://127.0.0.1:19963/api/v1/appointments?q=An%20(VIP)&amp;status=CONFIRMED&amp;sort=-appointmentDate&amp;page=1&amp;limit=2"
curl -s -H "x-demo-user: u-an" "http://127.0.0.1:19963/api/v1/appointments?sort=passwordHash"
curl -s -X POST "http://127.0.0.1:19963/api/v1/patients/me/avatar" -H "x-demo-user: u-an" -F "avatar=@./test.pdf;type=application/pdf"</code></pre>

<h3>6. Gửi email (bộ chuyển đổi Nodemailer) và Thông báo trong ứng dụng (In-app Notifications)</h3>
<p>Hãy liên tưởng quầy lễ tân phòng khám. Khi bệnh nhân đặt lịch xong, cô lễ tân ghi ngay vào sổ hẹn và thả một tờ phiếu vào hộc thư nội bộ của bệnh nhân (<strong>thông báo trong app</strong>). Còn việc gửi thư xác nhận qua bưu điện (<strong>gửi email qua SMTP bằng Nodemailer</strong>) chậm hơn và lệ thuộc vào xe bưu điện bên ngoài. Cô lễ tân <em>không bao giờ</em> xé bỏ lịch hẹn của bệnh nhân chỉ vì hôm đó xe bưu điện kẹt xe!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Giao dịch chính thành công</span><span class="lz-d"><code>POST /api/v1/appointments</code> kiểm luật nghiệp vụ và lưu lịch hẹn xuống CSDL trước tiên.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tạo thông báo trong app</span><span class="lz-d">Chèn 1 bản ghi vào collection <code>notifications</code> (<code>isRead: false</code>) để chấm đỏ trên chuông tăng ngay lập tức.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đẩy thư qua Mailer Adapter</span><span class="lz-d">Lúc dev/test ghi vào hộp thư giả lập (outbox) trong bộ nhớ; lúc production gọi <code>nodemailer</code> (hoặc đẩy sang hàng đợi nền).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Cô lập lỗi SMTP</span><span class="lz-d">Nếu máy chủ SMTP mất kết nối, ghi log để xử lý/thử lại thủ công hoặc qua hàng đợi nền (xem mục Ở công ty làm thế nào) — không bao giờ trả <code>500</code> cho lịch hẹn đã lưu xong.</span></div>
</div>

<h4>Gửi email bằng <code>nodemailer</code>: chọn driver qua biến môi trường, ghi log khi lỗi, không gửi thư thật khi dev/test</h4>
<p>Trong đồ án nhóm, hãy bọc <code>nodemailer</code> đằng sau một lớp <strong>Adapter</strong> gọn nhẹ chỉ có hàm <code>sendMail({ to, subject, text })</code> và chọn driver bằng hàm <code>createMailer(env)</code> đọc <code>MAIL_DRIVER=mock|smtp</code>. Lúc lập trình ở máy và chạy test tự động, giữ <code>MAIL_DRIVER=mock</code> để đồng đội không bao giờ lỡ tay gửi thư rác thật. Trong <code>notification.service.mjs</code>, bọc lệnh <code>mailer.sendMail()</code> trong <code>try/catch</code> và gọi <code>logger.error(...)</code> khi có lỗi để quản trị viên theo dõi hoặc đẩy sang hàng đợi thử lại mà không làm hỏng giao dịch đặt lịch (đúng chuẩn <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a> và 12-Factor App):</p>

<pre><code class="language-javascript"><span class="tok-comment">// mailer.mjs (createMailer chon mock/smtp) + ma minh hoa Nodemailer (khong chay that trong sandbox)</span>
export function createMailer(env = process.env, { smtpFactory } = {}) {
  const driver = String(env.MAIL_DRIVER || 'mock').toLowerCase();
  if (driver === 'mock') return createMockMailer();
  if (driver === 'smtp') return smtpFactory(env); <span class="tok-comment">// truyen createSmtpMailer trong repo du an</span>
  throw new Error(&#96;MAIL_DRIVER khong hop le: &#36;{driver}&#96;);
}

<span class="tok-comment">// Ma minh hoa adapter Nodemailer cho repo nhom (can npm install nodemailer + may chu SMTP that)</span>
<span class="tok-comment">// import nodemailer from 'nodemailer';</span>
export function createSmtpMailer(env = process.env) {
  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT || 587),
    secure: Number(env.SMTP_PORT) === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS }
  });
  return {
    async sendMail({ to, subject, text }) {
      return transporter.sendMail({ from: env.MAIL_FROM, to, subject, text });
    }
  };
}

<span class="tok-comment">// Trong notification.service.mjs: co lap loi SMTP va ghi log bang logger.error</span>
try {
  emailResult = await mailer.sendMail({ to: email, subject: &#96;[ClinicBook] &#36;{title}&#96;, text });
} catch (err) {
  logger.error(&#96;[notification] gui email that bai (&#36;{type}, user=&#36;{userId}): &#36;{err.message}&#96;);
  emailResult = { status: 'FAILED_LOGGED', error: err.message };
}</code></pre>

<h4>Thông báo trong app (In-app Notifications): ổn định, không lo SMTP, hoàn thành ngay ở Iteration 2</h4>
<p>Khác với email (dễ rơi vào hòm Spam hoặc đứt giữa buổi bảo vệ khi Wi-Fi phòng thi chặn cổng SMTP), <strong>hệ thống thông báo trong app</strong> chạy 100% trên chính MongoDB và Express của nhóm bạn. Thiết kế gọn một collection <code>notifications</code>:</p>
<ul>
  <li><strong>Cấu trúc tài liệu:</strong> <code>{ _id, userId, type, title, message, link, isRead, readAt, createdAt }</code>.</li>
  <li><strong>Hai compound index (theo luật ESR — Equality, Sort, Range: đặt trường lọc bằng trước, tới trường sắp xếp, cuối cùng mới tới trường lọc khoảng, học ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a>):</strong>
    <ul>
      <li><code>{ userId: 1, isRead: 1, createdAt: -1 }</code> — phục vụ truy vấn <code>unreadOnly=true</code> (lọc <code>{ userId, isRead: false }</code> rồi sắp xếp mới nhất trước) và đếm số tin chưa đọc (<code>countDocuments({ userId, isRead: false })</code>).</li>
      <li><code>{ userId: 1, createdAt: -1 }</code> — phục vụ liệt kê <strong>toàn bộ</strong> thông báo của người dùng (không lọc <code>isRead</code>) theo <code>createdAt: -1</code>. Nếu thiếu index thứ hai này, trường <code>isRead</code> đứng giữa không có điều kiện bằng khiến MongoDB phải sort trong bộ nhớ.</li>
    </ul>
  </li>
  <li><strong>Bộ 3 endpoint chuẩn:</strong> <code>GET /api/v1/notifications?unreadOnly=true&amp;page=1&amp;limit=10</code> (tái sử dụng luôn <code>parseListQuery</code>!), <code>PATCH /api/v1/notifications/:id/read</code> (bắt buộc kiểm <code>notification.userId === req.user.id</code> chống IDOR!), và <code>PATCH /api/v1/notifications/read-all</code>.</li>
</ul>
<p>Nhiều bạn thắc mắc: có bắt buộc phải dựng WebSocket hay Socket.IO ngay ở Iteration 2 không? Câu trả lời là <strong>không</strong>. Ở Iteration 2, Frontend gọi <code>GET /api/v1/notifications</code> lúc đăng nhập, chuyển trang hoặc bấm vào chuông đã rất mượt, ít lỗi và cực dễ giải trình trước hội đồng. Khi dự án đã vững, bạn có thể nâng cấp sang thông báo thời gian thực ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-8-1-advanced">Bài 8.1</a> hoặc học chuyên sâu WebSocket tại <a href="/courses/nodejs/learn?lessonSlug=nodejs-11-1-websocket-co-ban">Khoá Node.js Bài 11.1</a>. Về cách tách việc gửi email nặng ra khỏi luồng request bằng hàng đợi nền, xem thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-1-vi-sao-hang-doi">Khoá Node.js Bài 13.1</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — để lỗi kết nối SMTP đánh sập API đặt lịch chính, hoặc quên kiểm quyền sở hữu trên <code>/notifications/:id/read</code>.</strong> Hai lỗi rất dễ làm hỏng buổi demo: (1) gọi <code>await transporter.sendMail()</code> mà không bọc bắt lỗi khiến chỉ cần Wi-Fi trường chặn SMTP là <code>POST /appointments</code> nổ <code>500</code> dù lịch hẹn đã lưu xong trong MongoDB; (2) bỏ qua kiểm tra <code>notification.userId === req.user.id</code> ở <code>PATCH /notifications/:id/read</code> tạo ra lỗ hổng IDOR cho phép người dùng B đánh dấu đã đọc hộ thông báo khám bệnh riêng tư của người dùng A.</p></div>

<h4>Demo 3 (chạy thật): đặt lịch tự sinh thông báo trong app + mock email, chặn IDOR và cô lập lỗi SMTP</h4>
<p>Chạy Demo 3 để thấy toàn bộ chuỗi sự kiện chạy trong tiến trình:</p>

<pre><code class="language-bash">node chay/wdp301-d3-3-tinh-nang-chung/03-thong-bao-va-bo-gui-thu.mjs</code></pre>

<div class="out">=== 1. DAT LICH MOI -&gt; SINH THONG BAO TRONG APP + DAY EMAIL VAO MOCK OUTBOX ===
POST /api/v1/appointments -&gt; status: 201
phan hoi: {"appointment":{"id":"apt-106","patientId":"u-an","patientName":"Nguyen Van An","doctorName":"BS. Tran Minh Khoa","specialty":"Noi tong quat","status":"PENDING","appointmentDate":"2026-12-20","slot":"09:00","createdAt":"2026-12-06T23:24:18.124Z","deletedAt":null},"notificationId":"noti-1","emailStatus":"QUEUED_MOCK"}
so thu trong mock outbox (KHONG gui mang): 1
thu dau tien: {"to":"an.nv@example.com","subject":"[ClinicBook] Dat lich kham thanh cong","status":"QUEUED_MOCK"}

=== 2. BENH NHAN AN XEM CHUONG THONG BAO CHUA DOC ===
GET /api/v1/notifications -&gt; status: 200
unreadCount: 1 | items: 1

=== 3. CHONG IDOR: BENH NHAN BINH THU DANH DAU DA DOC THONG BAO CUA AN ===
PATCH /notifications/:id/read (u-binh) -&gt; status: 403 | error: {"code":"FORBIDDEN_OWNER","message":"Ban khong co quyen cap nhat thong bao cua nguoi khac"}

=== 4. CHINH CHU AN DANH DAU DA DOC ===
PATCH /notifications/:id/read (u-an) -&gt; status: 200 | isRead: true
unreadCount sau khi doc: 0

=== 5. CO LAP LOI SMTP: GUI THU THAT BAI CHI GHI LOG, DAT LICH VAN 201 ===
[notification] gui email that bai (APPOINTMENT_CREATED, user=u-an): SMTP ETIMEDOUT
POST /api/v1/appointments (SMTP loi) -&gt; status: 201 | notificationId: noti-1 | emailStatus: FAILED_LOGGED</div>

<h3>7. Tách tiện ích dùng chung cho cả nhóm (LOC chất lượng) &amp; sản phẩm nộp được</h3>
<p>Một câu hỏi rất thực tế của nhóm 4–6 người ở WDP301: "Nếu một bạn viết hết <code>src/shared/</code> thì mấy bạn còn lại chia việc sao cho công bằng để ai cũng đạt 180 LOC quy đổi mỗi lần On-going Assessment?" Bí quyết là tách rõ <strong>tiện ích nền dùng chung</strong> (làm một lần, có test chặt) và <strong>module tính năng nghiệp vụ</strong> (mỗi người sở hữu một miền nghiệp vụ và tái dùng tiện ích chung):</p>

<table>
  <thead>
    <tr><th>Phân công (Nhóm 4–6 người)</th><th>Cách tự học một mình</th><th>Sản phẩm &amp; Issue GitLab</th><th>Cách tái dùng <code>src/shared/</code></th></tr>
  </thead>
  <tbody>
    <tr><td><strong>BE Lead / Hạ tầng chung</strong></td><td>Vai A (Ngày 1)</td><td><code>query.utils.mjs</code> + <code>upload.middleware.mjs</code> + bộ test API tự động</td><td>Chốt hợp đồng chung và review Merge Request cho cả nhóm</td></tr>
    <tr><td><strong>BE Dev 2 (Lịch hẹn)</strong></td><td>Vai B (Ngày 2)</td><td>Tìm kiếm/lọc/sắp xếp lịch hẹn + luồng đặt/huỷ lịch</td><td>Gọi <code>parseListQuery</code> kèm whitelist của lịch hẹn + gọi <code>notificationService.create()</code></td></tr>
    <tr><td><strong>BE Dev 3 (Bác sĩ / Hồ sơ)</strong></td><td>Vai C (Ngày 2)</td><td>Danh sách bác sĩ + tải ảnh đại diện bệnh nhân/bác sĩ</td><td>Gọi <code>parseListQuery</code> + gắn middleware <code>createImageUploadMiddleware</code></td></tr>
    <tr><td><strong>BE Dev 4 (Thông báo)</strong></td><td>Vai D (Ngày 3)</td><td><code>notification.service.mjs</code> + <code>mailer.mjs</code> adapter + 3 endpoint chuông</td><td>Tái dùng <code>parseListQuery</code> phân trang chuông + chặn IDOR</td></tr>
    <tr><td><strong>FE Dev</strong></td><td>Vai E (Chương 4)</td><td>Component dùng chung: SearchBar, Pagination, UploadInput, NotificationBell</td><td>Tiêu thụ đúng 1 cấu trúc <code>{ data, meta }</code> trên mọi màn hình (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Bài 4.3</a>)</td></tr>
  </tbody>
</table>

<p><strong>Sản phẩm nộp được sang OneDrive / GitLab SDS ngay hôm nay:</strong> Mẫu tài liệu điền sẵn nằm tại <code>chay/wdp301-d3-3-tinh-nang-chung/mau-hop-dong-tinh-nang-chung.md</code>. Bạn chép sang phụ lục SDS của nhóm rồi điền bảng whitelist cho đúng các tài nguyên trong đề tài của mình. Trước buổi review On-going 45 phút, tự kiểm theo bảng gợi ý dưới đây (lưu ý: thang chấm và cách quy đổi LOC chính thức do giảng viên lớp quyết định theo FLM sylID 12037):</p>

<table>
  <thead>
    <tr><th>Hạng mục tự kiểm trước buổi review</th><th>Bằng chứng chứng minh trước giảng viên</th></tr>
  </thead>
  <tbody>
    <tr><td>Query string đồng nhất mọi màn danh sách</td><td>Mở <code>parseListQuery</code> trong <code>src/shared/</code> được import ở từ 2 controller tính năng trở lên</td></tr>
    <tr><td>Tìm kiếm an toàn &amp; sắp xếp theo whitelist</td><td>Demo tìm <code>An (VIP)</code> trả <code>200</code>, và gọi <code>?sort=passwordHash</code> bị chặn <code>400</code></td></tr>
    <tr><td>Chốt tải ảnh 3 lớp với Multer</td><td>Demo PNG thật → <code>201</code> tên UUID; PDF hoặc tệp giả mạo PNG → <code>400</code>; tệp quá nặng → <code>413</code></td></tr>
    <tr><td>Thông báo trong app + adapter email an toàn</td><td>Demo tạo bản ghi → <code>unreadCount</code> tăng; người khác gọi <code>PATCH /read</code> bị chặn <code>403</code>; môi trường dev dùng mock mailer</td></tr>
  </tbody>
</table>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Những câu hỏi dưới đây bám sát các câu hỏi kiến tạo <strong>CQ4.3</strong>, <strong>CQ6.2</strong> và <strong>CQ7.2–CQ7.3</strong> rất hay xuất hiện trong buổi review On-going 45 phút và Thuyết trình cuối:</p>

<ol>
  <li><strong>Câu 1 (CQ6.2 / Bảo mật): "Ở API tìm kiếm, sao nhóm không viết thẳng <code>new RegExp(req.query.q, 'i')</code> cho ngắn?"</strong>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Có hai lý do ạ. Thứ nhất, nếu người dùng gõ ký tự bình thường như dấu ngoặc <code>(</code>, <code>[</code> hay dấu <code>+</code> thì <code>new RegExp</code> văng <code>SyntaxError</code> làm lỗi <code>500</code>. Thứ hai, kẻ xấu có thể gửi mẫu lặp lồng nhau như <code>(a+)+&#36;</code> gây quay lui bùng nổ (ReDoS), làm treo luồng Event Loop của Node.js hoặc dựng CPU MongoDB. Vì vậy nhóm giới hạn từ khoá tối đa 80 ký tự và thoát sạch ký tự đặc biệt qua hàm dùng chung <code>escapeRegex()</code>."</li>
      <li><strong>Trả lời kém:</strong> "Dạ tại nhóm trưởng bảo viết hàm phụ cho gọn mã." <em>Vì sao kém:</em> không hiểu cả lỗi crash lẫn lỗ hổng ReDoS.</li>
    </ul>
  </li>
  <li><strong>Câu 2 (CQ6.2 / Tải tệp): "Trong Multer nhóm đã lọc <code>file.mimetype === 'image/png'</code> ở <code>fileFilter</code> rồi, viết thêm hàm <code>detectImageSignature()</code> làm gì cho thừa?"</strong>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Dạ <code>file.mimetype</code> lấy từ header HTTP do client tự gửi nên kẻ xấu có thể đổi đuôi tệp script sang <code>.png</code> và sửa header bằng <code>curl</code> trong vài giây. Hàm <code>detectImageSignature()</code> kiểm tra trực tiếp Magic Bytes nhị phân ở đầu buffer (như <code>89 50 4E 47</code> của PNG). Ngoài ra nhóm vứt bỏ <code>file.originalname</code> và tạo tên UUID để chặn Path Traversal và tránh ghi đè tệp người khác."</li>
      <li><strong>Trả lời kém:</strong> "Viết thêm cho chắc phòng khi Multer bị lỗi ạ." <em>Vì sao kém:</em> không nhận ra bản chất header HTTP là dữ liệu client tự kiểm soát, không đáng tin.</li>
    </ul>
  </li>
  <li><strong>Câu 3 (CQ7.3 / Tích hợp): "Nếu lúc demo mạng bị chặn cổng SMTP hoặc server email bị chậm thì chức năng đặt lịch có lỗi không?"</strong>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Không ạ. Nhóm tách phần gửi email sau lớp <code>mailer</code> adapter chọn theo <code>MAIL_DRIVER</code> và bọc lời gọi gửi thư trong <code>try/catch</code>. Lịch hẹn và thông báo trong app được lưu trước; nếu SMTP lỗi thì hệ thống ghi log bằng <code>logger.error</code> để xử lý/thử lại thủ công hoặc qua hàng đợi nền chứ không trả <code>500</code> cho người dùng. Khi chạy demo ngoại tuyến hoặc chạy test tự động, nhóm giữ <code>MAIL_DRIVER=mock</code> để ghi vào outbox bộ nhớ và tuyệt đối không gửi thư rác thật."</li>
      <li><strong>Trả lời kém:</strong> "Dạ báo lỗi rồi bảo người dùng bấm đặt lịch lại ạ." <em>Vì sao kém:</em> dễ tạo lịch trùng trong CSDL và làm sập buổi demo nếu Wi-Fi trường chặn SMTP.</li>
    </ul>
  </li>
  <li><strong>Câu 4 (CQ4.3 / Kiến trúc &amp; LOC): "Tại sao nhóm gom bộ đọc query và middleware upload vào <code>src/shared/</code> thay vì để mỗi bạn tự viết trong thư mục của mình?"</strong>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Vì mọi màn hình danh sách cần đúng một chuẩn phân trang, một quy tắc whitelist sắp xếp và một định dạng lỗi để bên Frontend chỉ cần viết một component bảng và phân trang dùng chung. Gom vào <code>src/shared/</code> giúp xoá cảnh chép-dán 5 nơi, sửa một lỗi bảo mật là bảo vệ luôn toàn bộ API, và mỗi thành viên dồn LOC vào xử lý nghiệp vụ thật."</li>
      <li><strong>Trả lời kém:</strong> "Cho đỡ phải gõ lại nhiều lần ạ." <em>Vì sao kém:</em> bỏ sót lý do quan trọng nhất là hợp đồng đồng nhất cho FE và khả năng bảo trì bảo mật.</li>
    </ul>
  </li>
</ol>

<h4>Tự kiểm nhanh 2 tình huống</h4>
<ol>
  <li><strong>Tình huống A:</strong> Bạn làm Frontend báo rằng khi bấm sang trang 2 ở <code>GET /api/v1/appointments?sort=-appointmentDate&amp;page=2&amp;limit=10</code>, thỉnh thoảng một lịch hẹn xuất hiện lặp lại ở cả trang 1 lẫn trang 2 khi nhiều bệnh nhân đặt cùng ngày. Sửa gọn nhất bằng cách nào?<br>
  <em>Đáp án:</em> Ghép thêm một trường duy nhất để phá hoà (<code>_id</code> cùng chiều: <code>{ appointmentDate: -1, _id: -1 }</code>) ngay trong hàm dùng chung <code>parseListQuery()</code> để các bản ghi trùng ngày luôn giữ thứ tự cố định.</li>
  <li><strong>Tình huống B:</strong> Nhóm deploy API Express lên nền tảng container PaaS và lưu ảnh đại diện trong <code>./uploads/</code>. Thứ Hai test ảnh hiển thị rất đẹp, tới Thứ Ba đẩy một bản vá lỗi nhỏ thì toàn bộ ảnh đại diện bị vỡ (<code>404</code>). Vì sao?<br>
  <em>Đáp án:</em> Hệ thống tệp của container là ổ đĩa tạm (ephemeral) — mỗi lần redeploy là khởi tạo container mới trắng trơn nên tệp cục bộ mất hết. Cần chuyển lưu ảnh sang Object Storage (như Cloudflare R2, AWS S3) hoặc dịch vụ media (như Cloudinary) và chỉ lưu khoá/URL trong MongoDB.</li>
</ol>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Tải tệp thẳng lên đám mây bằng Presigned URL (URL ký sẵn):</strong> Dùng <code>multer.memoryStorage()</code> rất gọn cho ảnh đại diện 1–2 MB trong đồ án sinh viên, nhưng nếu cho phép tải video 50 MB hay hàng trăm ảnh cùng lúc đi qua RAM của Node.js thì server rất dễ tràn bộ nhớ. Ở công ty, API chỉ cấp một <strong>Presigned URL</strong> sống vài phút để trình duyệt đẩy tệp thẳng lên Cloudflare R2 hoặc AWS S3, xong mới báo lại backend lưu khoá (xem <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-2-object-storage-presigned">Khoá Node.js Bài 10.2</a>).</li>
  <li><strong>Nén lại và xoá siêu dữ liệu ảnh (EXIF):</strong> Sau khi kiểm Magic Bytes, hệ thống sản xuất thường mã hoá lại ảnh (ví dụ chuyển về WebP) để gọt bỏ toạ độ GPS ẩn trong ảnh chụp điện thoại và vô hiệu hoá các tệp lai (polyglot) tinh vi.</li>
  <li><strong>Đẩy gửi email &amp; push sang hàng đợi nền (Background Queue):</strong> Thay vì <code>await mailer.sendMail()</code> ngay trong HTTP request, đội kỹ sư đẩy một công việc nhỏ vào hàng đợi (như BullMQ trên Redis) để tiến trình worker riêng gửi thư có cơ chế thử lại khi lỗi mạng (xem <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-1-vi-sao-hang-doi">Khoá Node.js Bài 13.1</a>).</li>
  <li><strong>Phân trang cursor và công cụ tìm kiếm chuyên dụng:</strong> Với bảng hàng triệu dòng, công ty thay <code>skip/limit</code> bằng phân trang cursor (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a>) và tách tìm kiếm mờ đa ngôn ngữ sang MongoDB Atlas Search hoặc bộ máy tìm kiếm riêng thay vì quét <code>$regex</code>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Khi phỏng vấn OJT (ví dụ ở FPT Software), anh/chị kỹ sư hay hỏi sâu cách bạn đã tự tay làm tính năng nhóm theo khung <strong>STAR</strong> (Situation — Bối cảnh, Task — Nhiệm vụ, Action — Hành động, Result — Kết quả):</p>
<ol>
  <li><strong>"Nhóm em làm tìm kiếm, lọc và phân trang trong Express + MongoDB thế nào để tránh lỗi bảo mật và lỗi hiệu năng?"</strong><br>
  <em>Hướng trả lời ngắn:</em> Nêu rõ 5 điểm: chuẩn hoá một hợp đồng query dùng chung (<code>?q=&amp;status=&amp;sort=&amp;page=&amp;limit=</code>), whitelist trường sắp xếp/trạng thái, kẹp trần <code>limit</code>, thoát ký tự đặc biệt trước khi đưa vào <code>$regex</code> để tránh vỡ câu lệnh và ReDoS, và thêm <code>_id</code> làm tie-breaker chống trùng bản ghi khi lật trang.</li>
  <li><strong>"Em xử lý upload ảnh an toàn trong Node.js ra sao — nếu người dùng đổi tên file script thành <code>.png</code> thì hệ thống xử lý thế nào?"</strong><br>
  <em>Hướng trả lời ngắn:</em> Trình bày đủ 3 lớp kiểm tra (Multer giới hạn kích thước → lọc MIME/đuôi bỏ SVG → soi Magic Bytes nhị phân), đổi tên tệp sang UUID để chặn Path Traversal, và phân biệt lưu đĩa cục bộ lúc dev với Object Storage (R2/S3) khi triển khai container.</li>
  <li><strong>"Kể một tình huống trong đồ án nhóm em thiết kế tính năng thông báo/email sao cho không làm giảm độ ổn định của API chính (STAR)."</strong><br>
  <em>Hướng trả lời ngắn:</em> Bối cảnh (API đặt lịch cần cả chuông thông báo lẫn email xác nhận) → Nhiệm vụ (đặt lịch phải nhanh, test được mà không gửi mail rác) → Hành động (dựng collection <code>notifications</code> có đủ 2 compound index + kiểm quyền sở hữu chống IDOR, tách gửi email qua lớp Adapter có ghi log <code>logger.error</code> và cô lập lỗi SMTP) → Kết quả (API đặt lịch không bị chết theo SMTP, chạy test ổn định với mock outbox, FE dùng chung 1 API chuông).</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy đủ 3 bản demo thật:</strong> Chạy lần lượt <code>01-query-builder-va-regex.mjs</code>, <code>02-api-danh-sach-va-upload.mjs</code> và <code>03-thong-bao-va-bo-gui-thu.mjs</code> trong thư mục <code>chay/wdp301-d3-3-tinh-nang-chung/</code> rồi đối chiếu từng mã HTTP và mã lỗi JSON.</li>
    <li><strong>Mở rộng tiện ích dùng chung sang tài nguyên thứ hai:</strong> Tự thêm endpoint <code>GET /api/v1/doctors</code> vào dự án của bạn (hoặc bản sao cục bộ của <code>app.mjs</code>), tái sử dụng <code>parseListQuery</code> với <code>allowedSortFields: ['fullName', 'experienceYears']</code> và tìm kiếm trên <code>fullName</code>, <code>specialty</code>. Kiểm tra xem <code>?sort=salary</code> có trả <code>400 INVALID_SORT_FIELD</code> không.</li>
    <li><strong>Tự tay kiểm thử chốt upload:</strong> Bật <code>server.mjs</code> ở máy bạn rồi gửi 3 lệnh <code>curl -F</code>: một ảnh PNG nhỏ hợp lệ (<code>201</code>), một tệp văn bản đổi đuôi thành <code>.png</code> (<code>400 INVALID_FILE_SIGNATURE</code>), và một tệp vượt giới hạn kích thước (<code>413 FILE_TOO_LARGE</code>).</li>
    <li><strong>Cách làm theo nhóm (4–6 người) và tự học một mình:</strong>
      <ul>
        <li><em>Làm theo nhóm:</em> Chép <code>mau-hop-dong-tinh-nang-chung.md</code> vào thư mục SDS trên OneDrive, giao 1 thành viên làm chủ <code>src/shared/</code> bằng Issue GitLab, rồi 2 thành viên khác tích hợp <code>parseListQuery</code> và <code>uploadAvatar</code> qua hai Merge Request riêng.</li>
        <li><em>Tự học một mình:</em> Đóng 2 vai — tạo hai nhánh cục bộ (<code>feat/shared-query-upload</code> và <code>feat/doctors-list-notify</code>), hoàn thiện bộ tiện ích chung trước rồi mới ghép ở nhánh thứ hai và tự review diff theo bảng kiểm Mục 7.</li>
      </ul>
    </li>
    <li><strong>Chuẩn bị cho Lab Chương 3:</strong> Giữ sạch bộ tiện ích dùng chung này — ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Bài 3.4 (Lab Chương 3 + Mốc dự án 3)</a> bạn sẽ ghép bảo mật JWT của Bài 3.2 với tìm kiếm, tải ảnh và thông báo thành một backend hoàn chỉnh.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Endpoint danh sách thứ hai của bạn trả <code>200</code> khi tìm chuỗi có dấu ngoặc (vd <code>?q=Khoa%20(A)</code>), chặn trường sắp xếp ngoài whitelist bằng <code>400</code>, chặn tệp văn bản giả đuôi <code>.png</code> bằng <code>400 INVALID_FILE_SIGNATURE</code>, và chặn người dùng B đánh dấu đã đọc hộ thông báo của người dùng A bằng <code>403 FORBIDDEN_OWNER</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Query String Whitelist (Danh sách tham số cho phép)</span><span class="v">Tập hợp tên trường sắp xếp và giá trị lọc được khai báo tường minh ở server, chặn dò trường ẩn và sắp xếp không có index.</span></div>
  <div class="kv"><span class="k">Regex Escaping (Thoát ký tự biểu thức chính quy)</span><span class="v">Thêm dấu gạch chéo ngược trước ký tự đặc biệt (như <code>(</code>, <code>+</code>, <code>*</code>, <code>&#36;</code>) để tìm kiếm đúng nguyên văn chữ người dùng gõ.</span></div>
  <div class="kv"><span class="k">ReDoS (Tấn công từ chối dịch vụ qua Regex)</span><span class="v">Kỹ thuật gửi mẫu regex gây quay lui bùng nổ (catastrophic backtracking) làm treo CPU hoặc Event Loop của Node.js.</span></div>
  <div class="kv"><span class="k">HTTP Parameter Pollution — HPP (Nhiễu tham số lặp)</span><span class="v">Gửi lặp cùng một tên tham số (vd <code>?page=1&amp;page=2</code>) khiến framework tách thành mảng thay vì một chuỗi đơn.</span></div>
  <div class="kv"><span class="k">Multipart Form Data (Dữ liệu biểu mẫu nhiều phần)</span><span class="v">Định dạng HTTP (<code>multipart/form-data</code>) dùng để gửi tệp nhị phân kèm dữ liệu form, được Multer đọc trong Express.</span></div>
  <div class="kv"><span class="k">Magic Bytes (Byte chữ ký định dạng)</span><span class="v">Các byte nhị phân cố định ở đầu tệp (vd <code>89 50 4E 47</code> cho PNG) giúp xác nhận đúng loại tệp thật thay vì tin header giả mạo được.</span></div>
  <div class="kv"><span class="k">Path Traversal (Leo đường dẫn thư mục)</span><span class="v">Lỗ hổng nhét chuỗi như <code>../../</code> vào tên tệp để đọc hoặc ghi đè tệp bên ngoài thư mục lưu trữ dự định.</span></div>
  <div class="kv"><span class="k">Object Storage (Kho lưu trữ đối tượng đám mây)</span><span class="v">Dịch vụ lưu tệp độc lập với máy chủ ứng dụng (như Cloudflare R2, AWS S3) giúp ảnh không mất khi redeploy container.</span></div>
  <div class="kv"><span class="k">IDOR (Lỗ hổng tham chiếu đối tượng trực tiếp)</span><span class="v">Insecure Direct Object Reference — lỗ hổng cho phép đổi ID trên URL hoặc body để xem hoặc sửa dữ liệu của người khác khi server quên kiểm quyền sở hữu.</span></div>
  <div class="kv"><span class="k">ESR (Luật thứ tự chỉ mục Equality – Sort – Range)</span><span class="v">Quy tắc thiết kế compound index trong MongoDB: đặt trường lọc bằng trước, tới trường sắp xếp, cuối cùng mới tới trường lọc khoảng để tránh sort trong bộ nhớ.</span></div>
  <div class="kv"><span class="k">Adapter (Mẫu bộ chuyển đổi)</span><span class="v">Lớp bọc trung gian phơi ra một giao diện cố định (vd hàm <code>sendMail()</code>) giúp tráo đổi bộ gửi thư giả lập và SMTP thật mà không sửa mã nghiệp vụ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chuẩn hoá một hợp đồng query string duy nhất (<code>?q=&amp;status=&amp;sort=-createdAt&amp;page=&amp;limit=</code>) trong <code>src/shared/query.utils.mjs</code> với whitelist cho sort/status, kẹp trần <code>limit</code>, ép chuỗi đơn (chặn mảng HPP và object lồng nếu bật <code>extended</code>), ghép <code>_id</code> phá hoà và lọc quyền sở hữu ở tài nguyên riêng tư.</li>
  <li>Không bao giờ đưa thẳng chữ người dùng vào <code>new RegExp()</code> hay <code>&#36;regex</code>: luôn giới hạn độ dài và chạy qua <code>escapeRegex()</code> để tránh crash và ReDoS.</li>
  <li>Bảo vệ tính năng tải ảnh bằng 3 lớp: Multer giới hạn dung lượng/số tệp (<code>413</code>), lọc whitelist MIME + đuôi tệp (loại SVG), và soi Magic Bytes nhị phân — luôn đổi <code>file.originalname</code> sang tên UUID.</li>
  <li>Dùng ổ đĩa cục bộ (nhớ thêm <code>uploads/</code> vào <code>.gitignore</code> và gắn <code>X-Content-Type-Options: nosniff</code>) khi lập trình ở máy, và chuyển sang Object Storage (Cloudflare R2, AWS S3) hoặc dịch vụ media (Cloudinary) khi triển khai để tệp không mất sau mỗi lần deploy.</li>
  <li>Xây chuông thông báo trong app trên MongoDB với 2 compound index — <code>{ userId: 1, isRead: 1, createdAt: -1 }</code> cho <code>unreadOnly</code>/đếm chưa đọc và <code>{ userId: 1, createdAt: -1 }</code> cho danh sách đầy đủ mới nhất — kèm kiểm quyền sở hữu chống IDOR; bọc gửi email sau lớp <code>nodemailer</code> adapter chọn theo <code>MAIL_DRIVER</code>, ghi log khi SMTP lỗi mà không làm hỏng giao dịch chính.</li>
  <li>Tách các tiện ích dùng chung vào <code>src/shared/</code> xoá bỏ chép-dán giữa 5 thành viên và nâng chất lượng LOC quy đổi khi chấm On-going lẫn Thuyết trình cuối.</li>
</ul>

<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Express Error Handling Guide</span><span class="lc-sub">Tài liệu chính thức của Express về chuyển lỗi middleware (bao gồm lỗi upload từ Multer) về một bộ xử lý JSON tập trung.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Mongoose Official Documentation</span><span class="lc-sub">Tài liệu tham khảo cho Query helpers (sort, skip, limit, getFilter, getOptions) và khai báo compound index cho schema thông báo.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">MongoDB Documentation</span><span class="lc-sub">Hướng dẫn chính thức về hiệu năng $regex, text index và thứ tự compound index (luật ESR) cho danh sách có lọc và sắp xếp.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Danh sách kiểm tra bảo mật chính thống về xác thực đầu vào, xử lý lỗi an toàn, phân quyền và chống lạm dụng API.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — Config</span><span class="lc-sub">Giải thích vì sao thông tin SMTP, khoá Object Storage và cờ chọn bộ gửi thư phải đặt trong biến môi trường thay vì mã nguồn.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.4 — 🧪 Lab 3 + 🛠 Project Milestone 3: Security & Shared Features|||3.4 — 🧪 Lab 3 + 🛠 Mốc dự án 3: Bảo mật & Tính năng chung",
      slug: "wdp301-d3-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp thực chiến Chương 3: kiểm toán và vá 15 lỗ hổng bảo mật JWT/logout/OWASP cùng tính năng tìm kiếm, upload Multer, thông báo/email cho nhóm mẫu G07, chấm theo rubric 10 điểm và đóng gói Mốc dự án 3.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 3 · Lesson 3.4 · Lab &amp; Project Milestone 3</span>
<h2>Harden a leaky JWT API and shared backend utilities — then package Project Milestone 3 for your own topic</h2>
<p class="lead">Wiring bcrypt, JWT refresh rotation, logout revocation, CORS, rate limiting, regex search, Multer image uploads, and notifications in separate tutorials looks easy — until a 5-person team replaces their temporary auth stub right before Iteration 2 Review and leaves 15 security holes wide open. In this hands-on Lab + Project Milestone 3 (aligned with FLM Sessions 19–30, Phase CONSTRUCTION — Iteration 2, bridging late Iteration 1 auth setup in Sessions 11–18, CLO2, CLO3, CLO4, CLO5, and Constructive Questions CQ4.3, CQ6.2, CQ7.2, CQ7.3), you will run an automated 15-point security &amp; shared-utility audit on Group G07's broken CourtBook API, repair every single flaw in Express 5, and then package Project Milestone 3 for the capstone topic you registered in Lesson 0.7.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d3-4-lab-a1.webp" alt="Two-pillar Chapter 3 audit diagram showing API security guards and shared backend utilities passing through an automated verification gate into a sealed Project Milestone 3 package"></p>

<h3>1. The real-world scenario: 48 hours before Iteration 2 review</h3>
<p>Think of an international airport terminal. Two invisible systems keep thousands of passengers safe and moving without chaos: first, <strong>security checkpoints</strong> (passport verification, boarding-pass role zones, luggage ownership tags, revoking lost boarding passes at checkout, and turnstiles that lock when someone guesses PINs repeatedly — that is Lesson 3.2); second, <strong>shared airport utilities</strong> (flight search boards that do not crash on odd symbols, X-ray scanners that inspect what is <em>inside</em> a suitcase rather than trusting a sticker on the outside, and public-address announcements that keep boarding alive even if an SMS gateway stalls — that is Lesson 3.3). If a single terminal gate skips passport signatures or trusts baggage stickers, the whole airport fails inspection.</p>
<p>Continuing straight from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-5-lab">Lab 2 (Lesson 2.5)</a>, <strong>Group G07</strong> is building <strong>CourtBook</strong> — a campus badminton court booking system on the MERN stack (deliberately <em>not</em> one of the 6 suggested capstone topics in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a> so it models every engineering move without handing out copy-paste answers for your own project). At the end of Lab 2, Group G07 still relied on a temporary <code>x-demo-user-id</code> / <code>x-demo-role</code> header stub with a big red warning: replace it with real JWT auth in Chapter 3. Now, 48 hours before their <strong>Iteration 2 review</strong> (FLM schedules Iteration 2 design, coding, self-testing, integration, and review across Sessions 19–30; note that graded <strong>On-going Assessment 2</strong> — 20% of the course grade, 45 minutes/team — typically falls near the end of Iteration 2, and your lecturer will announce the exact OA2 schedule for your class), Group G07 merged everyone's Chapter 3 branches at midnight. Your job is to run a 2-pillar automated audit covering <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a> and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-3-tinh-nang-chung">Lesson 3.3</a>, expose all 15 severe defects, fix them cleanly, and apply the exact same discipline to your own registered project.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pillar 1 · L3.1 &amp; L3.2</span> <span class="lz-t">API Security &amp; OWASP Shield</span> <span class="lz-d">bcrypt password hashing (8–72 UTF-8 bytes + timing-safe dummy hash), <code>HS256</code>-locked JWT <code>requireAuth</code>, <code>requireRole</code>, Anti-IDOR ownership checks, <code>HttpOnly</code> Refresh Rotation + Reuse Detection + <code>POST /auth/logout</code> revocation, CORS whitelist, bounded 2-layer login Rate Limit, NoSQL <code>$ne</code> block, and zero <code>stack</code> leak.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 2 · L3.3</span> <span class="lz-t">Shared Utilities (Clean Architecture)</span> <span class="lz-d">Standard list contract (<code>?q=&amp;status=&amp;sort=&amp;page=&amp;limit=</code>) with <code>escapeRegex</code>, sort whitelist, <code>MAX_LIMIT</code>, HPP guard &amp; role scoping; Multer 2.5 upload checking role, MIME/ext, Magic Bytes, UUID naming &amp; <code>413</code> limit; In-app Notifications with Anti-IDOR + resilient Mailer Adapter. Clean reusable modules may be evaluated more favorably depending on your lecturer (ask for your class's LOC table).</span></div>
</div>

<p>Need a refresher before auditing? Review the starter overview in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-3-1-auth-jwt">Lesson 3.1</a>, your backend prerequisite <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302 (Node.js, Express &amp; MongoDB)</a>, or web security concepts in <a href="/academy/courses/maw301-modern-web-application-security">MAW301 (Modern Web Application Security)</a>. To go even deeper after WDP301, check out <a href="/courses/authentication/learn?lessonSlug=auth-5-7-lab-xoay-vong">Authentication Lab 5 (Refresh Rotation)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-9-7-lab-can">Authentication Lab 9 (Authorization Gate)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-moc-9">Node.js Milestone 9 (Self-Attack &amp; Patch)</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-moc-10">Node.js Milestone 10 (Safe File Upload)</a>.</p>

<h3>2. Lab requirements: 6 tasks to harden Group G07's Iteration 2 backend</h3>
<p>Before scrolling down to the reference solution, work through these 6 numbered checklists in order on your laptop (Node.js 22 LTS + Express 5 + <code>bcrypt</code> + <code>jsonwebtoken</code> + <code>cors</code> + <code>multer</code>). Each line specifies one concrete <strong>input &rarr; expected behavior</strong> so you know exactly what to build and verify first:</p>

<p><strong>Middleware execution order for one route</strong> — always wire validation and guards <em>before</em> touching the database or file storage (shown below for <code>POST /api/v1/auth/login</code>; similarly, <code>POST /api/v1/courts/:id/photo</code> runs <code>requireAuth</code> &rarr; <code>requireRole('STAFF','ADMIN')</code> &rarr; <code>multer</code> limits/MIME &rarr; <code>verifyMagicAndRename</code> &rarr; handler &rarr; <code>errorHandler</code>):</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Global Perimeter</span> <span class="lz-t">CORS + JSON Cap</span> <span class="lz-d"><code>createCorsMiddleware</code> blocks untrusted origins (<code>403</code>); <code>express.json({ limit: '16kb' })</code> parses body safely.</span></div>
  <div class="lz-step"><span class="lz-k">2. Input Shape</span> <span class="lz-t"><code>validateLoginBody</code></span> <span class="lz-d">Rejects non-string <code>email</code>/<code>password</code> (NoSQL <code>{$ne: ""}</code>) with <code>400 INVALID_INPUT</code> before rate-limit key lookup.</span></div>
  <div class="lz-step"><span class="lz-k">3. Throttle</span> <span class="lz-t"><code>loginLimiter</code></span> <span class="lz-d">Checks per-<code>IP</code> and per-<code>IP:email</code> buckets (pruned &amp; bounded); blocks 6th failed try with <code>429</code> + <code>Retry-After</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4. Route Handler</span> <span class="lz-t"><code>loginHandler</code></span> <span class="lz-d">Runs timing-safe <code>bcrypt.compare</code>, resets pair bucket on success, issues <code>HS256</code> JWT + <code>HttpOnly</code> refresh cookie.</span></div>
  <div class="lz-step"><span class="lz-k">5. Error Shield</span> <span class="lz-t"><code>errorHandler</code></span> <span class="lz-d">Maps <code>AppError</code>, <code>MulterError</code> (<code>413</code>), and unhandled errors (<code>500</code> with zero <code>err.stack</code> in production).</span></div>
</div>

<ol>
  <li><strong>Task 1 — Registration, password hashing &amp; login input (L3.2 — Defects #1 &amp; #2):</strong>
    <ul>
      <li>Seeded &amp; registered passwords &rarr; hashed asynchronously with <code>bcrypt</code> (cost 10), never stored in plaintext.</li>
      <li>Password shorter than 8 or longer than 72 UTF-8 bytes (<code>Buffer.byteLength</code>) &rarr; <code>400 INVALID_PASSWORD_LENGTH</code>.</li>
      <li><code>POST /api/v1/auth/register</code> with <code>{ "role": "ADMIN" }</code> &rarr; ignores client role (blocks Mass Assignment) and returns <code>201</code> with <code>role: 'PLAYER'</code>.</li>
      <li><code>POST /api/v1/auth/login</code> with <code>{ "email": { "$ne": "" } }</code> &rarr; <code>400 INVALID_INPUT</code> (blocks NoSQL operator objects).</li>
      <li>Unknown email on login &rarr; still runs <code>bcrypt.compare</code> against a precomputed <code>dummyHash</code> before returning <code>401 INVALID_CREDENTIALS</code> (timing-safe).</li>
    </ul>
  </li>
  <li><strong>Task 2 — Real JWT verification, Role Guard &amp; Anti-IDOR (L3.2 — Defects #3, #4, #5):</strong>
    <ul>
      <li>Protected route with missing, wrong-signature, or expired Bearer JWT &rarr; <code>401</code> via <code>jwt.verify(token, secret, { algorithms: ['HS256'] })</code> (never <code>jwt.decode()</code>).</li>
      <li><code>PLAYER</code> calling <code>PATCH /api/v1/bookings/:id/confirm</code> &rarr; <code>403 FORBIDDEN_ROLE</code> via <code>requireRole('STAFF', 'ADMIN')</code>.</li>
      <li><code>PLAYER</code> An calling <code>GET /api/v1/bookings/bk-3</code> or <code>PATCH /api/v1/bookings/bk-3/cancel</code> (owned by Binh) &rarr; <code>403 FORBIDDEN_OWNER</code>.</li>
    </ul>
  </li>
  <li><strong>Task 3 — <code>HttpOnly</code> Refresh Rotation, Logout, CORS, Rate Limit &amp; safe <code>500</code> (L3.2 — Defects #6, #7, #8, #9):</strong>
    <ul>
      <li><code>POST /api/v1/auth/login</code> &rarr; sets opaque 32-byte refresh token in <code>HttpOnly; SameSite=Lax; Path=/api/v1/auth</code> cookie; server stores only SHA-256 hash.</li>
      <li><code>POST /api/v1/auth/refresh</code> with old already-rotated cookie &rarr; <code>401 REFRESH_REUSE_DETECTED</code> and revokes the entire <code>familyId</code> (newer token also gets <code>401</code>).</li>
      <li><code>POST /api/v1/auth/logout</code> with active refresh cookie &rarr; revokes the entire <code>familyId</code>, clears cookie with matching <code>Path=/api/v1/auth; Max-Age=0</code>, and subsequent <code>/refresh</code> returns <code>401</code>.</li>
      <li>Request with <code>Origin: https://evil.example</code> &rarr; <code>403 CORS_ORIGIN_DENIED</code> with no <code>Access-Control-Allow-Origin</code> header; whitelisted origin gets <code>credentials: true</code>.</li>
      <li>6th failed login attempt &rarr; <code>429 RATE_LIMITED</code> + <code>Retry-After</code> header using a 2-layer limiter (<code>IP</code> + <code>IP:email</code>) that prunes expired entries and caps <code>Map</code> size. Only enable <code>trust proxy</code> via env var when genuinely behind a reverse proxy like nginx.</li>
      <li>Unhandled exception (<code>GET /api/v1/debug-crash</code>) in production &rarr; <code>500 INTERNAL_SERVER_ERROR</code> with zero <code>err.stack</code> or internal message leaked.</li>
    </ul>
  </li>
  <li><strong>Task 4 — Shared query parser &amp; role-scoped listing (L3.3 — Defects #10 &amp; #11):</strong>
    <ul>
      <li><code>GET /api/v1/bookings?q=San%20A1%20(VIP</code> as <code>PLAYER</code> An &rarr; <code>200</code> (no regex crash via <code>escapeRegex</code>) returning only An's own matching bookings.</li>
      <li><code>?sort=passwordHash</code> &rarr; <code>400 INVALID_SORT_FIELD</code> (whitelist only + <code>_id</code> tie-breaker).</li>
      <li><code>?limit=999</code> &rarr; clamped to <code>limit &le; 50</code>; duplicate param <code>?page=1&amp;page=2</code> (HTTP Parameter Pollution / HPP) &rarr; <code>400 INVALID_QUERY_PARAM</code>.</li>
    </ul>
  </li>
  <li><strong>Task 5 — 4-layer Multer 2.5 image upload (L3.3 — Defects #12, #13, #14):</strong>
    <ul>
      <li><code>PLAYER</code> calling <code>POST /api/v1/courts/:id/photo</code> &rarr; <code>403 FORBIDDEN_ROLE</code>.</li>
      <li>Uploading <code>.pdf</code> or <code>.svg</code> (stored XSS vector) &rarr; <code>400 INVALID_FILE_TYPE</code> via MIME + extension whitelist.</li>
      <li>Uploading <code>fake.png</code> containing <code>&lt;script&gt;</code> &rarr; <code>400 INVALID_FILE_SIGNATURE</code> via binary <strong>Magic Bytes</strong> check.</li>
      <li>Uploading valid PNG named <code>../../evil-court.png</code> &rarr; <code>201</code> with freshly generated <code>court-&lt;uuid&gt;.png</code> filename; oversized file &rarr; <code>413 FILE_TOO_LARGE</code>.</li>
    </ul>
  </li>
  <li><strong>Task 6 — Resilient Notifications + Mailer Adapter &amp; full 15/15 green pass (L3.3 — Defect #15):</strong>
    <ul>
      <li><code>STAFF</code> confirming <code>bk-1</code> while simulated SMTP (mail server protocol) fails &rarr; creates in-app notification, logs error internally inside <code>try/catch</code>, and still returns <code>200</code> with <code>meta.emailSent === false</code>.</li>
      <li><code>PLAYER</code> An calling <code>PATCH /api/v1/notifications/notif-seed-binh/read</code> &rarr; <code>403 FORBIDDEN_OWNER</code>.</li>
      <li>Running the CourtBook auditor prints <code>Dat: 15 | Loi nang: 0</code> (or <code>Passed: 15 | Failed: 0</code> locally).</li>
    </ul>
  </li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Calling <code>jwt.decode()</code> instead of <code>jwt.verify()</code> (or leaving fallback secrets and Chapter 2 demo stubs in the repo).</strong> Under deadline pressure before Iteration 2 review, students sometimes switch to <code>jwt.decode(token)</code> because "verify kept throwing errors during testing" — or keep <code>process.env.JWT_SECRET || '123456'</code> or the old <code>x-demo-role</code> header. Remember: <code>jwt.decode()</code> only Base64URL-decodes the payload without checking the cryptographic signature or <code>exp</code> timestamp! Any attacker can craft <code>{ "sub": "u-staff", "role": "ADMIN" }</code> on jwt.io and walk straight into every admin endpoint. Always call <code>jwt.verify(token, secret, { algorithms: ['HS256'] })</code>, crash the server at startup if <code>JWT_SECRET</code> is missing, and delete every temporary demo header before merging.</p></div>

<h3>3. Starter code &amp; running the auditor to expose 15 red failures</h3>
<p>Everything you need to run this lab on your laptop is printed in full right here — no hidden helper files required. Create a folder <code>lab3-courtbook/</code>, run <code>npm init -y</code>, add <code>"type": "module"</code> to <code>package.json</code>, and install the packages: <code>npm install express bcrypt jsonwebtoken cors multer</code>. Save both files below (<code>app.loi.mjs</code> and <code>audit-local.mjs</code>), then run <code>node audit-local.mjs</code>. The local script starts Express on an ephemeral port on <code>127.0.0.1</code>, sends all 15 real HTTP + multipart checks via Node 22's built-in <code>fetch</code> and <code>FormData</code>, and shuts the server down automatically. (In our course verification harness, the exact same 15 checks run in-process via <code>chapter3-auditor.mjs</code> without opening sockets and produce the real terminal log shown right below.)</p>

<p><strong>Starter file 1 — <code>app.loi.mjs</code> (complete runnable broken backend with 15 realistic defects):</strong></p>
<pre><code class="language-javascript">import express from 'express';
import jwt from 'jsonwebtoken';
import multer from 'multer';

export function createBrokenChapter3App({ jwtSecret = 'dev-secret-courtbook-g07', mailer = null } = {}) {
  const app = express();
  app.use(express.json());

  // BUG 7: Reflects any Origin with credentials=true (allows evil.example!)
  app.use((req, res, next) =&gt; {
    if (req.headers.origin) {
      res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
    }
    next();
  });

  // BUG 1: Plaintext passwords stored directly!
  const users = [
    { id: 'u-an', name: 'Nguyen Van An', email: 'an.nv@example.com', password: 'AnCourt@2026', role: 'PLAYER' },
    { id: 'u-binh', name: 'Tran Thi Binh', email: 'binh.tt@example.com', password: 'BinhCourt@2026', role: 'PLAYER' },
    { id: 'u-staff', name: 'Le Minh Quan', email: 'minh.st@example.com', password: 'StaffCourt@2026', role: 'STAFF' }
  ];

  const bookings = [
    { id: 'bk-1', playerId: 'u-an', courtId: 'c1', courtName: 'San A1 (VIP)', date: '2026-10-15', slotStart: '18:00', status: 'PENDING', createdAt: '2026-10-10T08:00:00.000Z' },
    { id: 'bk-2', playerId: 'u-an', courtId: 'c2', courtName: 'San A2 (Thuong)', date: '2026-10-16', slotStart: '19:00', status: 'CONFIRMED', createdAt: '2026-10-10T09:00:00.000Z' },
    { id: 'bk-3', playerId: 'u-binh', courtId: 'c1', courtName: 'San A1 (VIP)', date: '2026-10-15', slotStart: '20:00', status: 'PENDING', createdAt: '2026-10-10T10:00:00.000Z' }
  ];

  const notifications = [
    { id: 'notif-seed-binh', userId: 'u-binh', type: 'BOOKING_CREATED', title: 'Don bk-3 da tao', message: 'Cho xac nhan san A1', isRead: false, createdAt: '2026-10-10T10:00:05.000Z' }
  ];

  const activeRefreshTokens = new Set();

  // BUG 3: Uses jwt.decode() instead of jwt.verify() -&gt; forged &amp; expired tokens pass!
  function brokenAuth(req, res, next) {
    const raw = (req.headers.authorization || '').replace('Bearer ', '').trim();
    if (!raw) return res.status(401).json({ message: 'Missing token' });
    const decoded = jwt.decode(raw);
    if (!decoded || !decoded.sub) return res.status(401).json({ message: 'Bad token' });
    req.user = { id: decoded.sub, role: decoded.role };
    return next();
  }

  // BUG 1: Plaintext password + Mass Assignment accepts req.body.role ('ADMIN')!
  app.post('/api/v1/auth/register', (req, res) =&gt; {
    const { name, email, password, role } = req.body || {};
    const newUser = {
      id: &#96;u-&#36;{users.length + 1}&#96;,
      name: name || 'New Player',
      email,
      password,
      role: role || 'PLAYER'
    };
    users.push(newUser);
    return res.status(201).json({ success: true, data: { id: newUser.id, email: newUser.email, role: newUser.role } });
  });

  // BUG 2 &amp; BUG 8: No type check (NoSQL $ne bypass) + no rate limiter + non-HttpOnly cookie
  app.post('/api/v1/auth/login', (req, res) =&gt; {
    const { email, password } = req.body || {};
    let user;
    if (email &amp;&amp; typeof email === 'object' &amp;&amp; '$ne' in email) {
      user = users.find((u) =&gt; u.email !== email.$ne);
    } else {
      user = users.find((u) =&gt; u.email === email &amp;&amp; u.password === password);
    }
    if (!user) return res.status(401).json({ success: false, error: { code: 'INVALID_CREDENTIALS', message: 'Sai tai khoan hoac mat khau.' } });

    const accessToken = jwt.sign({ sub: user.id, role: user.role }, jwtSecret, { expiresIn: '15m' });
    const refreshToken = &#96;plain-refresh-&#36;{user.id}&#96;;
    activeRefreshTokens.add(refreshToken);
    // BUG 6: Missing HttpOnly &amp; SameSite flags
    res.setHeader('Set-Cookie', &#96;refreshToken=&#36;{refreshToken}; Path=/&#96;);
    return res.status(200).json({ success: true, data: { accessToken, user: { id: user.id, role: user.role } } });
  });

  // BUG 6: Reuses the same refresh token forever without rotation or reuse revocation
  app.post('/api/v1/auth/refresh', (req, res) =&gt; {
    const cookie = String(req.headers.cookie || '');
    const match = cookie.match(/refreshToken=([^;]+)/);
    const token = match ? match[1] : '';
    if (!activeRefreshTokens.has(token)) {
      return res.status(401).json({ success: false, error: { code: 'INVALID_REFRESH', message: 'Invalid refresh token' } });
    }
    const uid = token.replace('plain-refresh-', '');
    const user = users.find((u) =&gt; u.id === uid);
    const accessToken = jwt.sign({ sub: user.id, role: user.role }, jwtSecret, { expiresIn: '15m' });
    return res.status(200).json({ success: true, data: { accessToken } });
  });

  // BUG 7: Logout forgets to revoke server session and clears wrong cookie Path
  app.post('/api/v1/auth/logout', (_req, res) =&gt; {
    res.setHeader('Set-Cookie', 'refreshToken=; Path=/; Max-Age=0');
    return res.status(200).json({ success: true, data: { loggedOut: true } });
  });

  // BUG 9 &amp; BUG 10: Unescaped RegExp (crashes on "San (VIP"), no role scope, no sort whitelist, no limit cap
  app.get('/api/v1/bookings', brokenAuth, (req, res) =&gt; {
    let items = [...bookings];
    if (req.query.q) {
      const re = new RegExp(String(req.query.q), 'i');
      items = items.filter((b) =&gt; re.test(b.courtName));
    }
    const limit = Number(req.query.limit || 10);
    return res.status(200).json({
      success: true,
      data: items.slice(0, limit),
      meta: { page: Number(req.query.page || 1), limit, total: items.length, sort: req.query.sort || '-createdAt' }
    });
  });

  // BUG 5: IDOR — returns any booking without checking owner
  app.get('/api/v1/bookings/:id', brokenAuth, (req, res) =&gt; {
    const found = bookings.find((b) =&gt; b.id === req.params.id);
    if (!found) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Khong tim thay.' } });
    return res.status(200).json({ success: true, data: found });
  });

  // BUG 4 &amp; BUG 14: Missing requireRole('STAFF','ADMIN') + awaits mailer without try/catch (crashes 500 on SMTP fail)
  app.patch('/api/v1/bookings/:id/confirm', brokenAuth, async (req, res) =&gt; {
    const found = bookings.find((b) =&gt; b.id === req.params.id);
    if (!found) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Khong tim thay.' } });
    found.status = 'CONFIRMED';
    if (mailer) {
      await mailer.send({ to: 'an.nv@example.com', subject: 'Confirm', text: 'OK' });
    }
    return res.status(200).json({ success: true, data: found });
  });

  // BUG 5: IDOR — any logged-in user can cancel anyone's booking
  app.patch('/api/v1/bookings/:id/cancel', brokenAuth, (req, res) =&gt; {
    const found = bookings.find((b) =&gt; b.id === req.params.id);
    if (!found) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Khong tim thay.' } });
    found.status = 'CANCELLED';
    return res.status(200).json({ success: true, data: found });
  });

  // BUG 11, 12, 13: No role check, no limits, no MIME/ext filter, no Magic Bytes, keeps originalname!
  const unsafeUpload = multer({ storage: multer.memoryStorage() });
  app.post('/api/v1/courts/:id/photo', brokenAuth, unsafeUpload.single('photo'), (req, res) =&gt; {
    if (!req.file) return res.status(400).json({ success: false, error: { code: 'NO_FILE', message: 'No file' } });
    return res.status(201).json({
      success: true,
      data: { courtId: req.params.id, storedName: req.file.originalname, size: req.file.size }
    });
  });

  // BUG 14: IDOR on notification mark-as-read
  app.patch('/api/v1/notifications/:id/read', brokenAuth, (req, res) =&gt; {
    const notif = notifications.find((n) =&gt; n.id === req.params.id);
    if (!notif) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Not found' } });
    notif.isRead = true;
    return res.status(200).json({ success: true, data: notif });
  });

  app.get('/api/v1/debug-crash', async () =&gt; {
    throw new Error('SECRET_MONGO_URI_LEAK_SIMULATED');
  });

  // BUG 8: Leaks err.stack directly to clients!
  app.use((err, _req, res, _next) =&gt; {
    return res.status(500).json({ success: false, message: err.message, stack: err.stack });
  });

  return { app, users, bookings, notifications };
}</code></pre>

<p><strong>Starter file 2 — <code>audit-local.mjs</code> (complete standalone Node 22 <code>fetch</code> auditor — runs locally on your laptop with zero extra harness):</strong></p>
<pre><code class="language-javascript">// audit-local.mjs — Bo kiem toan 15 diem tu chay tren may hoc vien bang Node 22 fetch (khong can cong-cu/goi-app.mjs)
// Chay ban loi:   node audit-local.mjs
// Chay ban chuan: node audit-local.mjs --fixed
import jwt from 'jsonwebtoken';
import { createBrokenChapter3App } from './app.loi.mjs';

function createLocalMockMailer() {
  const outbox = [];
  let failNext = false;
  return {
    outbox,
    setFailNext(flag) { failNext = Boolean(flag); },
    async send({ to, subject, text }) {
      if (failNext) { failNext = false; throw new Error('SMTP_CONNECTION_TIMEOUT_SIMULATED'); }
      const entry = { id: &#96;mail-&#36;{outbox.length + 1}&#96;, to, subject, text };
      outbox.push(entry);
      return entry;
    }
  };
}

async function req(baseUrl, path, { method = 'GET', headers = {}, body } = {}) {
  const init = { method, headers: { ...headers } };
  if (body instanceof FormData) {
    init.body = body;
  } else if (body !== undefined) {
    init.headers['content-type'] = 'application/json';
    init.body = JSON.stringify(body);
  }
  const res = await fetch(&#96;&#36;{baseUrl}&#36;{path}&#96;, init);
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, headers: res.headers, text, body: json };
}

function cookiePair(setCookie) {
  return String(setCookie || '').split(';')[0];
}

const useFixed = process.argv.includes('--fixed');
const jwtSecret = useFixed
  ? 'demo-only-32-byte-secret-courtbook-g07-2026'
  : 'dev-secret-courtbook-g07';
const mailer = createLocalMockMailer();

let app, users;
if (useFixed) {
  const { createHardenedChapter3App } = await import('./app.chuan.mjs');
  ({ app, users } = await createHardenedChapter3App({
    jwtSecret,
    allowedOrigins: ['http://localhost:5173', 'https://courtbook.example.com'],
    maxPhotoBytes: 2048,
    isProd: true,
    mailer,
    logger: { error() {} }
  }));
} else {
  ({ app, users } = createBrokenChapter3App({ jwtSecret, mailer }));
}

const server = await new Promise((resolve) =&gt; {
  const s = app.listen(0, '127.0.0.1', () =&gt; resolve(s));
});
const baseUrl = &#96;http://127.0.0.1:&#36;{server.address().port}&#96;;
const checks = [];
const record = (code, passed, detail) =&gt; checks.push({ code, passed, detail });

try {
  // 1. bcrypt + block Mass Assignment on /register
  const reg = await req(baseUrl, '/api/v1/auth/register', {
    method: 'POST',
    body: { name: 'Mallory', email: 'mallory@example.com', password: 'StrongPassword@1', role: 'ADMIN' }
  });
  const seedBcrypt = users.every((u) =&gt; typeof u.passwordHash === 'string' &amp;&amp; /^&#92;$2[ab]&#92;$10&#92;$/.test(u.passwordHash) &amp;&amp; !u.password);
  record('3.2-PLAINTEXT-PW', seedBcrypt &amp;&amp; reg.status === 201 &amp;&amp; reg.body?.data?.role === 'PLAYER', &#96;seedBcrypt=&#36;{seedBcrypt}, regRole=&#36;{reg.body?.data?.role}&#96;);

  // 2. NoSQL $ne on /login
  const nosql = await req(baseUrl, '/api/v1/auth/login', { method: 'POST', body: { email: { $ne: '' }, password: 'x' } });
  record('3.2-NOSQL-LOGIN', nosql.status === 400 &amp;&amp; nosql.body?.error?.code === 'INVALID_INPUT', &#96;status=&#36;{nosql.status}&#96;);

  // Login real users
  const loginAn = await req(baseUrl, '/api/v1/auth/login', { method: 'POST', body: { email: 'an.nv@example.com', password: 'AnCourt@2026' } });
  const loginStaff = await req(baseUrl, '/api/v1/auth/login', { method: 'POST', body: { email: 'minh.st@example.com', password: 'StaffCourt@2026' } });
  const anToken = loginAn.body?.data?.accessToken || '';
  const staffToken = loginStaff.body?.data?.accessToken || '';
  const anSetCookie = loginAn.headers.get('set-cookie') || '';
  const anCookie1 = cookiePair(anSetCookie);

  // 3. JWT verify (missing / forged / expired)
  const noTok = await req(baseUrl, '/api/v1/bookings');
  const forged = jwt.sign({ sub: 'u-staff', role: 'ADMIN' }, 'wrong-attacker-secret-key-9999', { algorithm: 'HS256' });
  const forgedRes = await req(baseUrl, '/api/v1/bookings', { headers: { authorization: &#96;Bearer &#36;{forged}&#96; } });
  const expired = jwt.sign({ sub: 'u-an', role: 'PLAYER', exp: Math.floor(Date.now() / 1000) - 60 }, jwtSecret, { algorithm: 'HS256' });
  const expiredRes = await req(baseUrl, '/api/v1/bookings', { headers: { authorization: &#96;Bearer &#36;{expired}&#96; } });
  record('3.2-JWT-ALGO-SECRET', noTok.status === 401 &amp;&amp; forgedRes.status === 401 &amp;&amp; expiredRes.status === 401, &#96;noTok=&#36;{noTok.status}, forged=&#36;{forgedRes.status}, expired=&#36;{expiredRes.status}&#96;);

  // 4. Role guard
  const playerConfirm = await req(baseUrl, '/api/v1/bookings/bk-1/confirm', { method: 'PATCH', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  record('3.2-ROLE-GUARD', playerConfirm.status === 403 &amp;&amp; playerConfirm.body?.error?.code === 'FORBIDDEN_ROLE', &#96;status=&#36;{playerConfirm.status}&#96;);

  // 5. Anti-IDOR on bookings
  const idorRead = await req(baseUrl, '/api/v1/bookings/bk-3', { headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  const idorCancel = await req(baseUrl, '/api/v1/bookings/bk-3/cancel', { method: 'PATCH', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  record('3.2-IDOR-BOOKING', idorRead.status === 403 &amp;&amp; idorCancel.status === 403, &#96;read=&#36;{idorRead.status}, cancel=&#36;{idorCancel.status}&#96;);

  // 6. Refresh rotation + reuse detection
  const hasFlags = /httponly/i.test(anSetCookie) &amp;&amp; /samesite=lax/i.test(anSetCookie);
  const ref1 = await req(baseUrl, '/api/v1/auth/refresh', { method: 'POST', headers: { cookie: anCookie1 } });
  const anCookie2 = cookiePair(ref1.headers.get('set-cookie'));
  const reuseOld = await req(baseUrl, '/api/v1/auth/refresh', { method: 'POST', headers: { cookie: anCookie1 } });
  const afterRevoke = await req(baseUrl, '/api/v1/auth/refresh', { method: 'POST', headers: { cookie: anCookie2 } });
  record('3.2-REFRESH-ROTATION', hasFlags &amp;&amp; ref1.status === 200 &amp;&amp; Boolean(anCookie2) &amp;&amp; anCookie2 !== anCookie1 &amp;&amp; reuseOld.status === 401 &amp;&amp; afterRevoke.status === 401, &#96;flags=&#36;{hasFlags}, reuse=&#36;{reuseOld.status}, after=&#36;{afterRevoke.status}&#96;);

  // 7. Logout revokes familyId &amp; clears cookie with matching Path
  const loginAn2 = await req(baseUrl, '/api/v1/auth/login', { method: 'POST', body: { email: 'an.nv@example.com', password: 'AnCourt@2026' } });
  const c1 = cookiePair(loginAn2.headers.get('set-cookie'));
  const rRot = await req(baseUrl, '/api/v1/auth/refresh', { method: 'POST', headers: { cookie: c1 } });
  const c2 = cookiePair(rRot.headers.get('set-cookie')) || c1;
  const logoutRes = await req(baseUrl, '/api/v1/auth/logout', { method: 'POST', headers: { cookie: c2 } });
  const clearHdr = logoutRes.headers.get('set-cookie') || '';
  const samePath = /max-age=0/i.test(clearHdr) &amp;&amp; /path=&#92;/api&#92;/v1&#92;/auth/i.test(clearHdr);
  const afterLogout2 = await req(baseUrl, '/api/v1/auth/refresh', { method: 'POST', headers: { cookie: c2 } });
  const afterLogout1 = await req(baseUrl, '/api/v1/auth/refresh', { method: 'POST', headers: { cookie: c1 } });
  record('3.2-LOGOUT-REVOKE', logoutRes.status === 200 &amp;&amp; samePath &amp;&amp; afterLogout2.status === 401 &amp;&amp; afterLogout1.status === 401, &#96;samePath=&#36;{samePath}, afterLogout=&#36;{afterLogout2.status}&#96;);

  // 8. CORS whitelist
  const corsGood = await req(baseUrl, '/api/v1/bookings', { headers: { origin: 'http://localhost:5173', authorization: &#96;Bearer &#36;{anToken}&#96; } });
  const corsEvil = await req(baseUrl, '/api/v1/bookings', { headers: { origin: 'https://evil.example', authorization: &#96;Bearer &#36;{anToken}&#96; } });
  record('3.2-CORS-WILDCARD', corsGood.headers.get('access-control-allow-origin') === 'http://localhost:5173' &amp;&amp; corsGood.headers.get('access-control-allow-credentials') === 'true' &amp;&amp; corsEvil.status === 403 &amp;&amp; !corsEvil.headers.get('access-control-allow-origin'), &#96;evilStatus=&#36;{corsEvil.status}&#96;);

  // 9. 2-layer Rate Limit + hide stack on 500
  let sixth = null;
  for (let i = 1; i &lt;= 6; i += 1) {
    sixth = await req(baseUrl, '/api/v1/auth/login', { method: 'POST', body: { email: 'binh.tt@example.com', password: &#96;Wrong#&#36;{i}&#96; } });
  }
  const crash = await req(baseUrl, '/api/v1/debug-crash');
  const stackHidden = crash.status === 500 &amp;&amp; !crash.body?.stack &amp;&amp; !crash.body?.error?.stack &amp;&amp; !crash.text.includes('SECRET_MONGO_URI');
  record('3.2-RATELIMIT-STACK', sixth.status === 429 &amp;&amp; Boolean(sixth.headers.get('retry-after')) &amp;&amp; stackHidden, &#96;lan6=&#36;{sixth.status}, stackHidden=&#36;{stackHidden}&#96;);

  // 10. escapeRegex + PLAYER scoping
  const qSpec = await req(baseUrl, '/api/v1/bookings?q=San%20A1%20(VIP', { headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  record('3.3-QUERY-REGEX-CRASH', qSpec.status === 200 &amp;&amp; qSpec.body?.data?.length === 1 &amp;&amp; qSpec.body.data.every((b) =&gt; b.playerId === 'u-an'), &#96;status=&#36;{qSpec.status}, count=&#36;{qSpec.body?.data?.length}&#96;);

  // 11. sort whitelist + limit cap + HPP
  const badSort = await req(baseUrl, '/api/v1/bookings?sort=passwordHash', { headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  const bigLim = await req(baseUrl, '/api/v1/bookings?limit=999', { headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  const hpp = await req(baseUrl, '/api/v1/bookings?page=1&amp;page=2', { headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  record('3.3-SORT-WHITELIST', badSort.status === 400 &amp;&amp; bigLim.status === 200 &amp;&amp; bigLim.body?.meta?.limit &lt;= 50 &amp;&amp; hpp.status === 400, &#96;badSort=&#36;{badSort.status}, limit=&#36;{bigLim.body?.meta?.limit}, hpp=&#36;{hpp.status}&#96;);

  // Helper for multipart uploads via built-in FormData + Blob
  async function uploadPhoto(token, filename, mime, bytes) {
    const fd = new FormData();
    fd.append('photo', new Blob([bytes], { type: mime }), filename);
    return req(baseUrl, '/api/v1/courts/c1/photo', { method: 'POST', headers: { authorization: &#96;Bearer &#36;{token}&#96; }, body: fd });
  }
  const validPng = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(32, 0x42)]);

  // 12. Upload role + PDF/SVG block
  const upPdf = await uploadPhoto(staffToken, 'rules.pdf', 'application/pdf', Buffer.from('%PDF-1.7 sample'));
  const upSvg = await uploadPhoto(staffToken, 'xss.svg', 'image/svg+xml', Buffer.from('&lt;svg onload="alert(1)"&gt;&lt;/svg&gt;'));
  const upPlayer = await uploadPhoto(anToken, 'court.png', 'image/png', validPng);
  record('3.3-UPLOAD-MIME-EXT', upPdf.status === 400 &amp;&amp; upSvg.status === 400 &amp;&amp; upPlayer.status === 403, &#96;pdf=&#36;{upPdf.status}, svg=&#36;{upSvg.status}, player=&#36;{upPlayer.status}&#96;);

  // 13. Magic Bytes + UUID rename
  const upSpoof = await uploadPhoto(staffToken, 'fake.png', 'image/png', Buffer.from('&lt;script&gt;alert("xss")&lt;/script&gt;'));
  const upOk = await uploadPhoto(staffToken, '../../evil-court.png', 'image/png', validPng);
  const stored = String(upOk.body?.data?.storedName || '');
  record('3.3-UPLOAD-MAGIC-PATH', upSpoof.status === 400 &amp;&amp; upOk.status === 201 &amp;&amp; /^court-[0-9a-f-]{36}&#92;.png$/.test(stored), &#96;spoof=&#36;{upSpoof.status}, stored=&#36;{stored}&#96;);

  // 14. Upload size limit (413)
  const hugePng = Buffer.concat([validPng, Buffer.alloc(3000, 0x43)]);
  const upHuge = await uploadPhoto(staffToken, 'huge.png', 'image/png', hugePng);
  record('3.3-UPLOAD-SIZE', upHuge.status === 413 &amp;&amp; upHuge.body?.error?.code === 'FILE_TOO_LARGE', &#96;status=&#36;{upHuge.status}&#96;);

  // 15. Notification + resilient SMTP + notification Anti-IDOR
  mailer.setFailNext(true);
  const conf = await req(baseUrl, '/api/v1/bookings/bk-1/confirm', { method: 'PATCH', headers: { authorization: &#96;Bearer &#36;{staffToken}&#96; } });
  const nIdor = await req(baseUrl, '/api/v1/notifications/notif-seed-binh/read', { method: 'PATCH', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  record('3.3-NOTIF-IDOR-MAILER', conf.status === 200 &amp;&amp; Boolean(conf.body?.meta?.notificationId) &amp;&amp; conf.body?.meta?.emailSent === false &amp;&amp; nIdor.status === 403, &#96;confirm=&#36;{conf.status}, notifIdor=&#36;{nIdor.status}&#96;);
} finally {
  server.close();
}

const passed = checks.filter((c) =&gt; c.passed).length;
console.log(&#96;=== LOCAL FETCH AUDIT (&#36;{useFixed ? 'FIXED' : 'BROKEN'}) ===&#96;);
console.log(&#96;Total: &#36;{checks.length} | Passed: &#36;{passed} | Failed: &#36;{checks.length - passed}&#96;);
checks.forEach((c, i) =&gt; console.log(&#96;  &#36;{i + 1}. [&#36;{c.passed ? 'PASS' : 'FAIL'}] [&#36;{c.code}] &#36;{c.detail}&#96;));</code></pre>

<p>Real output from running the 15-point Chapter 3 auditor against Group G07's broken starter (<code>node chay/wdp301-d3-4-lab/01-kiem-toan-ban-loi.mjs</code>; running <code>node audit-local.mjs</code> on your laptop exposes the exact same 15 failures):</p>
<div class="out">=== KIEM TOAN CHUONG 3 — BAN KHOI DAU (CON LOI) ===
Du an: G07 — CourtBook | Iteration 2 (B19-B30) — Bao mat API &amp; Tinh nang chung
Tong so kiem tra: 15 | Dat: 0 | Loi nang: 15

--- CHI TIET 15 HANG MUC KIEM TOAN ---
  1. [FAIL] [3.2-PLAINTEXT-PW] Luu mat khau tho hoac /register chap nhan role=ADMIN (seedBcrypt=false, regRole=ADMIN).
  2. [FAIL] [3.2-NOSQL-LOGIN] Lo hong NoSQL Injection: /login voi {$ne: ""} tra HTTP 200 thay vi 400.
  3. [FAIL] [3.2-JWT-ALGO-SECRET] Loi xac minh JWT (noTok=401, forged=200, expired=200) — nghi ngo dung jwt.decode().
  4. [FAIL] [3.2-ROLE-GUARD] Thieu requireRole: PLAYER tu xac nhan don bk-1 tra HTTP 200 thay vi 403.
  5. [FAIL] [3.2-IDOR-BOOKING] Lo hong IDOR: An xem bk-3 (200) va huy bk-3 (200) cua Binh khong bi chan 403.
  6. [FAIL] [3.2-REFRESH-ROTATION] Refresh token chua an toan (httpOnly=false, ref1=200, reuseOld=200, afterRevoke=401).
  7. [FAIL] [3.2-LOGOUT-REVOKE] Logout chua thu hoi phien hoac sai Path cookie (status=200, samePath=false, refreshAfterLogout=200).
  8. [FAIL] [3.2-CORS-WILDCARD] Loi cau hinh CORS: evil.example tra HTTP 200, ACAO=https://evil.example.
  9. [FAIL] [3.2-RATELIMIT-STACK] Thieu rate limit hoac lo stack trace (lan6=401, retryAfter=none, stackHidden=false).
  10. [FAIL] [3.3-QUERY-REGEX-CRASH] Loi tim kiem/co lap: ?q=San A1 (VIP tra HTTP 500, count=undefined.
  11. [FAIL] [3.3-SORT-WHITELIST] Thieu kiem soat query (badSort=200, limit=999, hpp=200).
  12. [FAIL] [3.3-UPLOAD-MIME-EXT] Loi phan quyen/loai tep upload (pdf=201, svg=201, player=201).
  13. [FAIL] [3.3-UPLOAD-MAGIC-PATH] Loi Magic Bytes/Path Traversal (spoof=201, storedName=evil-court.png).
  14. [FAIL] [3.3-UPLOAD-SIZE] Khong gioi han dung luong upload: tep 3008 byte tra HTTP 201 thay vi 413.
  15. [FAIL] [3.3-NOTIF-IDOR-MAILER] Loi thong bao/mailer/IDOR (confirmWhenSmtpFails=500, notifId=none, notifIdor=200).

KET QUA: KHONG DAT (FAIL — phai sua het loi nang truoc khi nop Moc 3)</div>

<div class="callout danger"><p><strong>Attacker's perspective — How a hostile user chains 5 bugs in Group G07's starter API in under 60 seconds:</strong></p><ul><li><strong>Instant Admin Takeover (#1 + #2 + #3):</strong> Either register with <code>{ "role": "ADMIN" }</code>, log in without any password via <code>{ "email": { "$ne": "" } }</code>, or sign a fake <code>ADMIN</code> JWT with any random string because <code>brokenAuth</code> calls <code>jwt.decode()</code>! <em>Defense:</em> Whitelist register fields (force <code>role: 'PLAYER'</code>), hash with bcrypt, validate primitive strings on login, and call <code>jwt.verify(..., { algorithms: ['HS256'] })</code>.</li><li><strong>Cross-User Sabotage &amp; Spying — IDOR (#5 + #15):</strong> Player An calls <code>GET /api/v1/bookings/bk-3</code>, cancels Binh's court with <code>PATCH /api/v1/bookings/bk-3/cancel</code>, and silences Binh's alert via <code>PATCH /api/v1/notifications/notif-seed-binh/read</code>. <em>Defense:</em> Check <code>resource.ownerId === req.user.id</code> on every single-item read/write endpoint and filter list endpoints by <code>req.user.id</code> unless role is <code>STAFF</code>/<code>ADMIN</code>.</li><li><strong>Stolen Refresh Cookie Forever (#6 + #7 + #8):</strong> Because CORS reflects <code>https://evil.example</code> with <code>credentials: true</code>, the refresh cookie lacks <code>HttpOnly</code>, and <code>/logout</code> neither revokes the server session nor clears the matching cookie <code>Path</code>, a malicious site or an <strong>XSS</strong> (Cross-Site Scripting — injecting hostile JavaScript into a victim's browser) attack steals the static refresh token and mints access tokens even after the user clicks Logout. <em>Defense:</em> Strict CORS whitelist + <code>HttpOnly; SameSite=Lax</code> cookie + Refresh Rotation with Reuse Detection + server-side family revocation on <code>POST /auth/logout</code>.</li><li><strong>Stored XSS &amp; Disk Exhaustion via Upload (#12 + #13 + #14):</strong> Any <code>PLAYER</code> uploads an <code>xss.svg</code> (or a fake <code>.png</code> containing <code>&lt;script&gt;</code>) or floods huge files onto disk. Notice also that even though Multer 2.5 strips directory slashes from <code>../../evil-court.png</code> into <code>evil-court.png</code>, keeping <code>originalname</code> still causes file overwrites and untrusted extensions. <em>Defense:</em> Role guard + <code>limits.fileSize</code> (<code>413</code>) + MIME/ext filter (ban SVG) + binary Magic Bytes verification + server-generated UUID filename.</li><li><strong>DoS via Unescaped Regex &amp; Uncapped Limit (#10 + #11):</strong> Typing <code>San A1 (VIP</code> crashes the route with HTTP <code>500</code> (leaking <code>err.stack</code>!), while a <strong>ReDoS</strong> (Regular Expression Denial of Service — crafted input causing catastrophic regex backtracking that freezes the CPU) pattern or <code>?limit=999999</code> exhausts CPU and RAM. <em>Defense:</em> <code>escapeRegex()</code>, max query length, sort whitelist, <code>MAX_LIMIT = 50</code>, HPP guard, and generic production <code>500</code> errors.</li></ul></div>

<h3>4. Three-tier hints — read the next tier only when stuck</h3>
<p>Attempt to patch all 15 failures yourself first. Reveal one tier at a time instead of jumping straight to the reference solution:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Direction</span><span class="lz-v">Split your Chapter 3 fixes into 4 clean reusable modules instead of stuffing everything into <code>app.js</code>: <code>errors.mjs</code> (unified error handler + Multer <code>413</code> mapping), <code>auth.chuan.mjs</code> (bcrypt + HS256 JWT + refresh/logout cookie helpers + role guards), <code>security.chuan.mjs</code> (CORS whitelist + login string validation + bounded 2-layer rate limiter), and <code>shared.chuan.mjs</code> (<code>parseListQuery</code> + Multer Magic Bytes + Notification/Mailer Adapter).</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Pinpoint traps</span><span class="lz-v">Five easy-to-miss gotchas: (a) store only <code>sha256(rawRefresh)</code> in <code>refreshSessions</code> and track <code>{ familyId, used, revoked }</code> so reusing an already-rotated token OR calling <code>POST /auth/logout</code> marks every session in that <code>familyId</code> as <code>revoked = true</code> (and logout clears the cookie using the exact same <code>Path=/api/v1/auth</code>); (b) in the rate limiter, sweep expired keys periodically and cap <code>Map</code> size so random-email floods cannot leak memory — and ONLY set <code>app.set('trust proxy', 1)</code> via env var (<code>TRUST_PROXY=1</code>) when Express actually sits behind a reverse proxy like nginx (turning it on unconditionally lets attackers spoof <code>X-Forwarded-For</code> to bypass IP limits!); (c) in Multer, run <code>fileFilter</code> BEFORE your Magic Bytes middleware (which inspects <code>req.file.buffer</code>) and map <code>LIMIT_FILE_SIZE</code> to HTTP <code>413</code> inside the error handler; (d) wrap <code>await mailer.send(...)</code> inside <code>try/catch</code> so an <strong>SMTP</strong> (Simple Mail Transfer Protocol) outage never aborts HTTP <code>200</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Near-solution</span><span class="lz-v">Check the exact middleware chains on each route in <code>app.chuan.mjs</code>: <code>POST /auth/login</code> uses <code>[validateLoginBody, loginLimiter.middleware, handler]</code>; <code>POST /auth/logout</code> revokes <code>familyId</code> and returns <code>clearRefreshCookieHeader(...)</code>; <code>PATCH /bookings/:id/confirm</code> uses <code>[auth, requireRole('STAFF', 'ADMIN'), handler]</code>; <code>POST /courts/:id/photo</code> uses <code>[auth, requireRole('STAFF', 'ADMIN'), ...createCourtPhotoUploadMiddleware({ maxBytes }), handler]</code>. Configure <code>cookieSameSite</code> (<code>Lax</code> when same-site, <code>None</code> + <code>Secure</code> only when cross-site over HTTPS with CSRF review).</span></div>
</div>

<h3>5. Grading rubric (10-point scale) — self-grade like your lecturer</h3>
<p>Score your completed Lab + Milestone 3 honestly against this 10-point rubric before tagging Iteration 2:</p>

<table>
<thead>
<tr><th>Criterion</th><th>Max pts</th><th>Full marks</th><th>Partial marks</th><th>Unacceptable (0 pts)</th></tr>
</thead>
<tbody>
<tr><td><strong>1. Auth &amp; Password Hardening (L3.2)</strong></td><td>2.0</td><td>Async <code>bcrypt</code> (cost &ge; 10) + 8–72 UTF-8 byte check + timing-safe dummy hash; <code>/register</code> blocks Mass Assignment; <code>/login</code> rejects NoSQL objects (<code>400</code>); <code>jwt.verify</code> locked to <code>HS256</code>.</td><td>bcrypt and <code>jwt.verify</code> work, but missing 72-byte check, timing-safe compare, or NoSQL string check.</td><td>Plaintext passwords, <code>jwt.decode()</code>, fallback secret, or <code>role: 'ADMIN'</code> accepted on register.</td></tr>
<tr><td><strong>2. RBAC, Anti-IDOR, Refresh Rotation &amp; Logout (L3.2)</strong></td><td>2.5</td><td>Strict <code>401</code> vs <code>403</code> separation; <code>requireRole</code> on staff/admin routes; ownership checks on single bookings, list bookings, and notifications; <code>HttpOnly</code> refresh cookie with SHA-256 storage + rotation + family revocation on reuse and on <code>POST /auth/logout</code> (matching <code>Path</code>).</td><td>Role checks and basic refresh work, but missing logout family revocation, reuse revocation, or one IDOR gap.</td><td>Any user can confirm/cancel others' records or reuse refresh tokens after logout/theft.</td></tr>
<tr><td><strong>3. Perimeter Defense &amp; OWASP Hygiene (L3.2)</strong></td><td>1.5</td><td>Strict CORS origin whitelist with <code>credentials: true</code>; bounded 2-layer login rate limit (<code>429</code> + <code>Retry-After</code>) with env-gated <code>trust proxy</code>; zero <code>err.stack</code> in production <code>500</code>; verified zero <code>.env</code> in <code>git ls-files</code> and <code>git log</code>.</td><td>CORS and safe <code>500</code> present, but unbounded rate-limit <code>Map</code>, single-layer limit, or unconditional <code>trust proxy</code>.</td><td>Wildcard/reflected CORS with credentials, no login rate limit, or leaked stack traces / <code>.env</code>.</td></tr>
<tr><td><strong>4. Safe Query &amp; 4-Layer Multer Upload (L3.3)</strong></td><td>2.5</td><td>Reusable <code>parseListQuery</code> with <code>escapeRegex</code>, sort/status whitelists, <code>MAX_LIMIT</code>, HPP guard &amp; <code>_id</code> tie-breaker; Multer upload enforces role, <code>413</code> size limit, MIME+ext filter (no SVG), Magic Bytes check, and UUID filename.</td><td>Search and Multer upload work, but missing Magic Bytes check, HPP guard, or <code>413</code> status mapping.</td><td>Unescaped regex crashes <code>500</code>, arbitrary sort allowed, or SVG/spoofed files accepted.</td></tr>
<tr><td><strong>5. Resilient Notifications, Smoke Test &amp; CQ Readiness (L3.3 + CLO5)</strong></td><td>1.5</td><td>In-app notification + Mock/SMTP Mailer Adapter survives SMTP outage (<code>200</code> + internal log); CourtBook lab hits <code>15/15 PASS</code> and own topic has an equivalent green smoke test; crisp answers to CQ4.3, CQ6.2, CQ7.2, CQ7.3.</td><td>Notifications created, but SMTP failure throws <code>500</code> or unable to justify design choices.</td><td>No runnable proof or hardcoded SMTP credentials in source code.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Trusting <code>req.file.mimetype</code> (allowing <code>.svg</code> or fake PNGs) AND calling <code>await mailer.send()</code> without error isolation.</strong> Two bugs routinely ruin live Iteration 2 demos: first, students allow <code>image/*</code> or check only <code>file.mimetype</code> — letting an attacker upload an <code>.svg</code> containing JavaScript or rename a script file to <code>fake.png</code>; always check both MIME+extension whitelist (excluding SVG) AND binary Magic Bytes. Second, students write <code>await transporter.sendMail(...)</code> directly inside a controller without <code>try/catch</code> — when campus Wi-Fi blocks SMTP port 587 or the mail server times out during your review, the booking confirmation crashes with HTTP <code>500</code> even though the booking was already saved! Treat email as a resilient side effect behind a Mailer Adapter.</p></div>

<h3>6. 🛠 Project Milestone 3: Harden Security &amp; Shared Utilities for your own topic</h3>
<p>Now apply the exact same 2-pillar Chapter 3 architecture to the <strong>capstone topic you registered in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a></strong> (upgrading directly on top of your Iteration 1 backend from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-5-lab">Milestone 2</a> and deleting any temporary demo auth header!). The table below translates Milestone 3 for all 6 suggested topics plus Option 7:</p>

<table>
<thead>
<tr><th>#</th><th>Your registered topic (L0.7)</th><th>Roles &amp; Critical Anti-IDOR Guard (L3.2)</th><th>Shared Query &amp; Safe Upload Feature (L3.3)</th><th>Notification &amp; Resilient Email Trigger (L3.3)</th></tr>
</thead>
<tbody>
<tr><td><strong>1</strong></td><td><strong>Clinic Appointment Booking</strong> <em>(teaching sample)</em></td><td><code>PATIENT</code>, <code>RECEPTIONIST</code>, <code>DOCTOR</code>, <code>ADMIN</code>; patient sees/cancels only own appointments (<code>403</code>/<code>404</code> for medical records).</td><td><code>GET /api/v1/appointments?q=&amp;status=&amp;sort=&amp;page=&amp;limit=</code> + patient avatar / lab-result image upload (PNG/JPEG/WebP, Magic Bytes, UUID).</td><td>Receptionist confirms appointment &rarr; in-app alert + confirmation email via Mailer Adapter.</td></tr>
<tr><td><strong>2</strong></td><td><strong>Event Ticketing System</strong></td><td><code>BUYER</code>, <code>ORGANIZER</code>, <code>ADMIN</code>; buyer reads/cancels only own orders; organizer edits only own events.</td><td><code>GET /api/v1/events?q=&amp;status=&amp;sort=-startDate</code> + organizer event poster banner upload with size &amp; Magic Bytes guard.</td><td>Order confirmed / event rescheduled &rarr; in-app ticket alert + mock/SMTP e-ticket email.</td></tr>
<tr><td><strong>3</strong></td><td><strong>Homestay Booking</strong></td><td><code>GUEST</code>, <code>HOST</code>, <code>ADMIN</code>; guest accesses only own reservations; host approves only bookings for own listings.</td><td><code>GET /api/v1/listings?q=&amp;sort=pricePerNight</code> + host room gallery photo upload (UUID, <code>413</code> cap).</td><td>Host confirms/declines reservation &rarr; guest in-app notification + booking receipt email.</td></tr>
<tr><td><strong>4</strong></td><td><strong>Internal Helpdesk / Ticketing</strong></td><td><code>REQUESTER</code>, <code>AGENT</code>, <code>ADMIN</code>; requester views/comments only on own tickets (unless public); only agent resolves.</td><td><code>GET /api/v1/tickets?q=&amp;status=&amp;sort=-priority</code> + screenshot attachment upload (strict MIME + Magic Bytes).</td><td>Ticket assigned or resolved &rarr; requester &amp; agent in-app alerts + SLA email via Adapter.</td></tr>
<tr><td><strong>5</strong></td><td><strong>Mini E-Commerce Store</strong></td><td><code>CUSTOMER</code>, <code>STAFF</code>, <code>ADMIN</code>; customer views/cancels only own orders; staff updates shipping status &amp; products.</td><td><code>GET /api/v1/products?q=&amp;sort=price</code> + staff product image upload (block SVG/PDF, UUID rename).</td><td>Order shipped/delivered &rarr; customer in-app alert + order status email surviving SMTP failure.</td></tr>
<tr><td><strong>6</strong></td><td><strong>Mini E-Learning &amp; Quiz</strong></td><td><code>LEARNER</code>, <code>INSTRUCTOR</code>, <code>ADMIN</code>; learner reads only own quiz attempts; instructor edits only own courses.</td><td><code>GET /api/v1/courses?q=&amp;status=&amp;sort=-createdAt</code> + course thumbnail upload (role-gated + Magic Bytes).</td><td>Quiz graded / new assignment posted &rarr; learner in-app alert + summary email.</td></tr>
<tr><td><strong>7</strong></td><td><strong>Self-chosen topic</strong></td><td>At least 2–3 distinct roles + Anti-IDOR verified on both single-item and list endpoints.</td><td>One shared <code>parseListQuery()</code> reused on &ge; 2 list endpoints + 1 Multer image upload with 4-layer defense.</td><td>One core state change emits an in-app notification (with Anti-IDOR read) + resilient Mailer Adapter call.</td></tr>
</tbody>
</table>

<p>Every request entering your Milestone 3 Express 5 backend should pass through this 7-layer security &amp; utility pipeline (CQ4.3 &amp; CQ6.2):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Perimeter</span><span class="lz-v">Env-gated <code>trust proxy</code> (enable <code>TRUST_PROXY=1</code> ONLY behind a trusted reverse proxy like <strong>nginx</strong> — an intermediary server handling HTTPS before Express — so clients cannot spoof <code>X-Forwarded-For</code>) + strict CORS whitelist (<code>credentials: true</code>, no <code>*</code>) + <code>express.json({ limit: '16kb' })</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. AuthN Gate</span><span class="lz-v"><code>validateLoginBody</code> + bounded 2-layer Rate Limiter on <code>/login</code>; <code>requireAuth</code> (<code>HS256</code> locked) on protected routes; <code>HttpOnly</code> Refresh Rotation + Reuse Detection on <code>/refresh</code>; session-family revocation + matching-<code>Path</code> cookie clearing on <code>POST /auth/logout</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. AuthZ Gate</span><span class="lz-v"><code>requireRole(...)</code> for coarse role guards (<code>403 FORBIDDEN_ROLE</code>) + resource ownership checks inside Services/Controllers (<code>403 FORBIDDEN_OWNER</code> or <code>404</code> for sensitive records).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Shared Input &amp; Upload</span><span class="lz-v"><code>parseListQuery()</code> (<code>escapeRegex</code>, sort/status whitelist, <code>MAX_LIMIT</code>, HPP guard) and <code>createImageUploadMiddleware()</code> (<code>413</code> cap, MIME/ext filter, Magic Bytes, UUID name).</span></div>
  <div class="lz-layer"><span class="lz-k">5. Business Service</span><span class="lz-v">Domain rules from Milestone 2 + role-scoped queries + clean delegation to side-effect services.</span></div>
  <div class="lz-layer"><span class="lz-k">6. Side-Effect Adapter</span><span class="lz-v"><code>notification.service</code> persists in-app alerts (indexed by <code>{ userId: 1, isRead: 1, createdAt: -1 }</code>) and invokes <code>mailer.adapter</code> (<code>mock</code> in dev/test, <code>nodemailer</code> over SMTP in staging/prod) inside <code>try/catch</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">7. Error Shield</span><span class="lz-v">One centralized Express 5 4-argument error handler mapping <code>MulterError</code> (<code>413</code>), <code>AppError</code>, and unknown <code>500</code> errors with zero <code>stack</code> leakage in production.</span></div>
</div>

<p>Where does every Milestone 3 artifact live for Iteration 2 review (and for On-going Assessment 2, 20%, 45 minutes/team — ask your lecturer for your class's exact OA2 date)?</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">GitLab <code>server/src/shared/</code> (Reusable Modules)</div><div class="lz-nsub">Shared <code>auth.middleware.js</code>, <code>security.middleware.js</code>, <code>query.utils.js</code>, <code>upload.middleware.js</code>, and <code>notification.service.js</code> + <code>mailer.adapter.js</code> reused across teammate modules. Clean modular design may be rated higher depending on your lecturer (remember: LOC is evaluated by complexity &amp; quality rather than raw line counts — ask your lecturer for your class's LOC conversion table).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">OneDrive <code>02_SDS/</code> — Security &amp; Shared Utilities Addendum</div><div class="lz-nsub">Reference outline (verify and transfer into your class lecturer's official <em>Guides &amp; Templates</em> file): Updated Endpoint Role &amp; Anti-IDOR Matrix (CQ6.2, including <code>POST /auth/logout</code>), Refresh Token storage schema (with a MongoDB <strong>TTL index</strong> — Time-To-Live index that automatically deletes documents once <code>expiresAt</code> passes), and Notification compound indexes.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">GitLab <code>.env.example</code> &amp; Clean Git History</div><div class="lz-nsub">Updated <code>.env.example</code> listing <code>JWT_SECRET</code>, <code>CORS_ORIGINS</code>, <code>TRUST_PROXY</code>, <code>COOKIE_SAMESITE</code>, <code>MAIL_DRIVER</code>, <code>SMTP_*</code>, <code>MAX_UPLOAD_BYTES</code> — while <code>.env</code> is verified absent with both <code>git ls-files .env</code> and <code>git log --all --oneline -- .env</code> (if any secret was ever committed, rotate it immediately).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">GitLab Smoke-Test Script for Your Own Topic</div><div class="lz-nsub">Runnable Node script (e.g., <code>node:test</code> + <code>fetch</code>, using CourtBook's <code>audit-local.mjs</code> as a template) targeting <strong>your own topic's endpoints</strong> to prove <code>401</code> vs <code>403</code>, Anti-IDOR, refresh reuse &amp; logout revocation, safe regex, upload rejection (<code>400</code>/<code>413</code>), rate limit (<code>429</code>), and SMTP-resilient notifications.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">GitLab Iteration 2 Issues, MRs &amp; Tag</div><div class="lz-nsub">Every security and utility feature merged via reviewed Merge Requests linked to Iteration 2 Issues (<code>Closes #...</code>), tagged <code>m3-security-shared-v1.0</code>. Every member must author their own substantive code (do not pile everything onto one person) toward the FLM 180 rated LOC/iteration target (ask your lecturer how LOC is rated in your class).</div></div></div>
</div>

<p><strong>Team Mode (4–6 students: you + 3–5 lecturer-assigned teammates per FLM) vs. Solo Mode (self-studying alone):</strong></p>
<ul>
  <li><strong>In a real WDP301 team (4–6 students):</strong> Never dump all of Chapter 3 onto one teammate while everyone else waits — every student must have their own verifiable code commits on GitLab (remember: LOC is evaluated by complexity and quality, not raw line count; ask your lecturer for the class LOC rubric). Split cleanly on Day 1 of Iteration 2: Member 1 builds <code>auth.middleware.js</code> + <code>/auth/*</code> (register/login/refresh/logout); Member 2 builds <code>security.middleware.js</code> (CORS, bounded 2-layer rate limit, NoSQL check) + updates the Role/IDOR Matrix; Member 3 builds <code>query.utils.js</code> and plugs it into two resource endpoints; Member 4 builds <code>upload.middleware.js</code> (Multer + Magic Bytes + disk/R2 storage adapter); Members 5–6 build <code>notification.service.js</code> + <code>mailer.adapter.js</code> and write the team's automated security/IDOR smoke test + review every MR.</li>
  <li><strong>In Solo Mode (self-studying alone):</strong> Rotate hats across 3 short sessions: wear the <em>Security Engineer</em> hat to build auth/logout/RBAC/CORS/rate-limit, switch to the <em>Platform Dev</em> hat to build <code>query.utils</code>, Multer upload, and Notification/Mailer Adapter, then put on the <em>Red-Team QA</em> hat to attack every endpoint with forged JWTs, <code>$ne</code>, IDOR IDs, and fake PNGs before tagging Milestone 3. See <a href="/courses/du-an-mot-minh-5-vai">Solo Team Project (5 Roles)</a> for the full solo rhythm.</li>
</ul>

<div class="callout ok"><p><strong>🎯 Done when (Project Milestone 3 acceptance checklist)</strong></p><ul><li>Every temporary Chapter 2 demo header (<code>x-demo-user-id</code> / <code>x-demo-role</code>) is completely deleted; all protected routes require a valid <code>HS256</code> JWT verified with <code>jwt.verify()</code>.</li><li>Passwords use async <code>bcrypt</code> (8–72 UTF-8 bytes + timing-safe compare), <code>/register</code> blocks Mass Assignment, <code>/login</code> blocks NoSQL operator objects (<code>400</code>) and enforces bounded 2-layer Rate Limiting (<code>429</code> + <code>Retry-After</code>), <code>/refresh</code> uses an <code>HttpOnly</code> cookie with Rotation + Reuse Detection, and <code>POST /auth/logout</code> revokes the entire session family and clears the cookie with matching <code>Path</code>.</li><li>Every route enforces exact <code>401</code> vs <code>403</code> semantics, and both single-item and list endpoints prevent IDOR across bookings/orders/notifications.</li><li>At least one list endpoint uses your shared <code>parseListQuery()</code> (<code>escapeRegex</code>, sort whitelist, <code>MAX_LIMIT</code>, HPP guard) and one upload endpoint enforces role + <code>413</code> size cap + MIME/ext filter + Magic Bytes + UUID filename.</li><li>One core action creates an in-app notification and calls your Mailer Adapter inside <code>try/catch</code> so an SMTP failure never breaks the HTTP response, and your own topic's smoke-test script runs green with <code>0</code> failures.</li></ul><p><strong>What to submit for Milestone 3:</strong> GitLab repository URL + commit/tag <code>m3-security-shared-v1.0</code>, OneDrive link to your updated SDS Security &amp; Shared Utilities Matrix, clean <code>.env.example</code> (with <code>git ls-files .env</code> and <code>git log --all --oneline -- .env</code> both empty), and green terminal output from an <strong>equivalent smoke-test script written for your own topic's endpoints</strong> (using CourtBook's <code>audit-local.mjs</code> / <code>chapter3-auditor.mjs</code> as a reference template).</p></div>

<h3>7. 🎯 Pre-submission review check: 5 questions lecturers ask about Milestone 3</h3>
<p>Rehearse these five real questions directly tied to <strong>CLO2, CLO3, CQ4.3, CQ6.2, CQ7.2, and CQ7.3</strong> before your Iteration 2 review and On-going Assessment 2 (45 minutes/team when scheduled by your lecturer):</p>
<ol>
  <li><strong>Question 1 (CLO3 &amp; L3.2 — Refresh Rotation vs. Simple Long JWT):</strong> <em>"Why did your team bother building short-lived 15-minute Access Tokens plus rotating <code>HttpOnly</code> Refresh Tokens and <code>POST /auth/logout</code> instead of issuing one 7-day JWT in <code>localStorage</code>?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "A 7-day JWT in <code>localStorage</code> cannot be revoked if an XSS script steals it — the attacker can copy it off-site and stay logged in for a full week. By keeping the Access Token short (15 minutes) and putting the opaque Refresh Token in an <code>HttpOnly; SameSite=Lax</code> cookie (storing only its SHA-256 hash in MongoDB with a TTL index on <code>expiresAt</code>), JavaScript cannot extract the refresh token, <code>POST /auth/logout</code> revokes the entire session family immediately, and Reuse Detection revokes the family if an old refresh token is replayed. Importantly, <code>HttpOnly</code> only stops attackers from exfiltrating the refresh token to use elsewhere — it does <strong>not</strong> replace XSS defenses (output escaping, HTML sanitization, and a strict Content Security Policy / CSP), because an active XSS script can still call APIs on the user's behalf while the tab is open and read any in-memory access token."</li>
      <li><strong>Weak answer:</strong> "Because tutorials said two tokens are more secure than one, and <code>HttpOnly</code> makes us 100% immune to XSS." <em>(Why weak: cannot explain revocation/rotation and falsely assumes <code>HttpOnly</code> eliminates XSS risk.)</em></li>
    </ul>
  </li>
  <li><strong>Question 2 (CQ6.2 &amp; L3.2 — Role Guard vs. Anti-IDOR business rules per screen):</strong> <em>"Your route <code>PATCH /api/v1/bookings/:id/cancel</code> already has <code>requireAuth</code> and <code>requireRole('PLAYER', 'ADMIN')</code>. Isn't that enough authorization?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "No — <code>requireRole</code> only checks <em>what kind</em> of user is calling (vertical access control), not <em>which specific record</em> they own (horizontal access control). Without checking <code>booking.playerId === req.user.id</code> (unless <code>ADMIN</code>), Player An passes both middlewares and cancels Player Binh's booking (IDOR). We enforce the same ownership rule on <code>GET /bookings/:id</code>, <code>GET /bookings</code> list scoping, and <code>PATCH /notifications/:id/read</code> — and for sensitive records like medical files, returning <code>404</code> instead of <code>403</code> avoids leaking whether an ID exists."</li>
      <li><strong>Weak answer:</strong> "Our frontend only renders the Cancel button on the user's own bookings." <em>(Why weak: attackers call the REST API directly with Postman or <code>curl</code>, completely bypassing React.)</em></li>
    </ul>
  </li>
  <li><strong>Question 3 (CQ4.3 &amp; L3.3 — Shared Utilities &amp; Folder Organization):</strong> <em>"Why did your team put <code>parseListQuery</code>, <code>upload.middleware</code>, and <code>mailer.adapter</code> inside <code>server/src/shared/</code> instead of writing custom code inside each controller?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "Because every resource needs safe search, sort whitelists, pagination limits, and file validation. Writing them once in <code>server/src/shared/</code> guarantees consistent error codes across the whole team, eliminates copy-paste bugs (like one teammate forgetting <code>escapeRegex</code> or Magic Bytes), makes each module unit-testable in isolation, and produces cleaner, more maintainable architecture rather than duplicated boilerplate."</li>
      <li><strong>Weak answer:</strong> "We copied the folder structure from a GitHub starter." <em>(Why weak: fails to connect modular architecture to security consistency and maintainability.)</em></li>
    </ul>
  </li>
  <li><strong>Question 4 (CQ7.2 &amp; L3.2–3.3 — Which security modules are needed and which screens integrate with them?):</strong> <em>"Which security and shared backend modules does your team need in Iteration 2, and which frontend screens integrate directly with each module?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "We need five core modules in <code>server/src/shared/</code>, each wired to specific screens: (1) <code>auth.middleware</code> + <code>/auth/*</code> integrates with Login, Register, Protected Route wrapper, and the Navbar Logout button (sending <code>credentials: 'include'</code> for <code>/refresh</code> and <code>/logout</code>); (2) <code>security.middleware</code> (CORS whitelist, <code>validateLoginBody</code>, bounded 2-layer rate limiter) guards every API call from the React SPA, especially the Login form; (3) <code>query.utils</code> (<code>parseListQuery</code>) powers the Search/Filter/Pagination bars on the Player 'My Bookings' screen and the Staff 'All Bookings' dashboard; (4) <code>upload.middleware</code> connects to the Staff 'Court Photo Upload' form; and (5) <code>notification.service</code> + <code>mailer.adapter</code> feeds the Header Notification Bell screen and triggers when Staff clicks Confirm on the Booking Approval screen."</li>
      <li><strong>Weak answer:</strong> "We put JWT on the backend and React just calls whatever URL it needs." <em>(Why weak: shows zero traceability between backend modules and frontend screens, which causes missing cookie/role/error wiring during integration.)</em></li>
    </ul>
  </li>
  <li><strong>Question 5 (CQ7.3 &amp; L3.2–3.3 — Integration Failures: Cross-Site Cookies/CORS &amp; SMTP Timeout):</strong> <em>"When you deploy frontend and backend, what breaks with <code>credentials: 'include'</code> and <code>SameSite=Lax</code> cookies — and what happens if the SMTP mail server times out during a live demo?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "First, browsers block wildcard <code>Access-Control-Allow-Origin: *</code> whenever <code>credentials: true</code> is enabled, so CORS must echo explicit whitelisted origins from <code>CORS_ORIGINS</code>. Second, watch the <strong>same-site vs. cross-site</strong> trap: <code>localhost:5173</code> &harr; <code>localhost:5000</code> are <em>same-site</em> (same host, different ports), so <code>SameSite=Lax</code> works locally — but if you deploy React on <code>app.vercel.app</code> and Express on <code>api.onrender.com</code>, those are <em>cross-site</em>, so browsers will NOT send a <code>SameSite=Lax</code> cookie on <code>fetch</code>! The cleanest fix is keeping FE and BE on the <strong>same site</strong> (for example, reverse-proxying <code>/api</code> on the same domain via nginx, or using subdomains under one domain). If two separate sites are unavoidable, switch the refresh cookie to <code>SameSite=None; Secure</code> (with <code>credentials: 'include'</code>), remembering that <strong>HTTPS is mandatory</strong> and you must review <strong>CSRF</strong> (Cross-Site Request Forgery — verifying <code>Origin</code>/<code>Referer</code> or custom headers/tokens on cookie-authenticated endpoints). Finally, for email, <code>notification.service</code> saves the in-app notification first and wraps <code>mailer.send()</code> in <code>try/catch</code> with <code>MAIL_DRIVER=mock</code> for local/demo runs so an SMTP timeout logs internally without breaking HTTP <code>200</code>."</li>
      <li><strong>Weak answer:</strong> "We use default <code>cors()</code> with <code>SameSite=Lax</code> everywhere and hope Gmail SMTP doesn't time out on campus Wi-Fi." <em>(Why weak: cookies break immediately in cross-site deployment and SMTP timeouts trigger a live <code>500</code> crash.)</em></li>
    </ul>
  </li>
</ol>

<p><strong>Quick situational self-check:</strong> A teammate uploads a file named <code>avatar.png</code> with header <code>Content-Type: image/png</code>, whose actual file bytes start with <code>3C 73 63 72 69 70 74 3E</code> (<code>&lt;script&gt;</code>). Your Multer middleware uses <code>fileFilter</code> checking <code>file.mimetype === 'image/png'</code> and <code>path.extname(file.originalname) === '.png'</code>, but does NOT inspect <code>req.file.buffer</code>. What happens?</p>
<ul>
  <li><strong>A.</strong> Multer automatically detects the fake PNG header and throws <code>MulterError</code>.</li>
  <li><strong>B.</strong> Both <code>fileFilter</code> checks pass because the attacker controls both the filename and the HTTP <code>Content-Type</code> header — the malicious file slips through unless you verify binary Magic Bytes (<code>89 50 4E 47 0D 0A 1A 0A</code>).</li>
  <li><strong>C.</strong> Express blocks the request with HTTP <code>413</code>.</li>
</ul>
<p><strong>Answer: B.</strong> Multer's <code>fileFilter</code> inspects only client-supplied metadata (<code>originalname</code> and <code>mimetype</code>), never file content. Verifying Magic Bytes on the buffer (or streaming header bytes) is the only way to reject spoofed uploads — as proven in Check #13 below.</p>

<div class="note-ct"><strong>At a real company &amp; OJT interviews:</strong> Real-world web products use stacks very close to yours — for example, <code>cuongthai.com</code> runs a Node.js + Express + TypeScript backend inside Docker on a VPS behind nginx, stores files on Cloudflare R2, and tracks sprints and issues in its in-house <strong>CT Work</strong> tool. Across industry production backends with that kind of setup, engineering teams routinely enforce the exact boundaries you practiced in this lab: enabling <code>trust proxy</code> only when sitting behind a reverse proxy like nginx so rate limiters see real client IPs, maintaining strict CORS whitelists, verifying uploaded file contents before writing to object storage, and decoupling email/notification delivery behind resilient Adapters. In an OJT interview at FPT Software, frame this milestone with <strong>STAR</strong> — <em>Situation:</em> our Iteration 2 Express API had 15 security and utility gaps including <code>jwt.decode()</code>, NoSQL <code>$ne</code> bypass, IDOR, missing logout revocation, spoofed uploads, and SMTP crashes; <em>Task:</em> harden the backend in 48 hours into reusable modules for the team; <em>Action:</em> built bcrypt/HS256 JWT + rotating <code>HttpOnly</code> refresh sessions with logout revocation, bounded 2-layer rate limiting, <code>escapeRegex</code> + sort whitelist query parsing, 4-layer Multer Magic Bytes validation, and a fault-isolated notification/mailer service verified by an automated 15-check suite; <em>Result:</em> 15/15 checks passed with zero regressions across teammates' endpoints. For automated auth testing patterns, see <a href="/courses/testing/learn?lessonSlug=tst-5-2-xac-thuc">Testing 5.2 (Testing 401, 403 &amp; 404)</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-moc-8">Node.js Milestone 8 (Accounts &amp; Sessions)</a>.</div>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Compare your fixes against the complete, runnable reference modules below only after attempting to clear all 15 red failures on your own. Save these 6 files into your <code>lab3-courtbook/</code> folder alongside <code>audit-local.mjs</code> and run <code>node audit-local.mjs --fixed</code> to see all 15 checks turn green locally.</p>

<p><strong>Summary of all 15 fixes applied to Group G07 (CourtBook):</strong></p>
<table>
<thead>
<tr><th>Defect group</th><th>Broken starter state (<code>app.loi.mjs</code>)</th><th>Hardened reference state (<code>app.chuan.mjs</code>)</th></tr>
</thead>
<tbody>
<tr><td><code>[3.2-AUTH/OWASP]</code> (#1–#3, #8–#9)</td><td>Plaintext passwords; <code>/register</code> accepted <code>role: 'ADMIN'</code>; <code>/login</code> bypassed by <code>{$ne: ""}</code>; <code>jwt.decode()</code> passed forged/expired tokens; CORS reflected any origin; no rate limit; <code>500</code> leaked <code>err.stack</code>.</td><td>Async <code>bcrypt</code> (cost 10, 8–72 UTF-8 bytes, timing-safe dummy hash); <code>/register</code> forces <code>PLAYER</code>; <code>validateLoginBody</code> blocks non-strings (<code>400</code>); <code>jwt.verify</code> locked to <code>HS256</code>; strict CORS whitelist; bounded 2-layer rate limit (<code>429</code> + <code>Retry-After</code>) with env-gated <code>trust proxy</code>; safe production <code>500</code>.</td></tr>
<tr><td><code>[3.2-RBAC/IDOR/SESSION]</code> (#4–#7)</td><td><code>PLAYER</code> could confirm own booking; An read &amp; cancelled Binh's <code>bk-3</code>; static non-<code>HttpOnly</code> refresh cookie never rotated; <code>/logout</code> left session active and cleared wrong <code>Path=/</code>.</td><td><code>requireRole('STAFF', 'ADMIN')</code> on <code>/confirm</code> (<code>403</code>); ownership check on <code>GET</code> &amp; <code>/cancel</code> (<code>403 FORBIDDEN_OWNER</code>); <code>HttpOnly; SameSite=Lax</code> (configurable <code>None; Secure</code>) cookie + SHA-256 hash store + Rotation + full family revocation on reuse (<code>401 REFRESH_REUSE_DETECTED</code>) and on <code>POST /auth/logout</code> (matching <code>Path=/api/v1/auth</code>).</td></tr>
<tr><td><code>[3.3-QUERY/UPLOAD/NOTIF]</code> (#10–#15)</td><td><code>?q=San A1 (VIP</code> crashed <code>500</code>; leaked all players' bookings; arbitrary <code>sort</code> &amp; uncapped <code>limit=999</code>; Multer accepted PDF/SVG/spoofed PNG/huge files with original filename; SMTP error crashed <code>/confirm</code> with <code>500</code>; notification IDOR.</td><td><code>parseListQuery</code> (<code>escapeRegex</code>, sort whitelist, <code>MAX_LIMIT = 50</code>, HPP guard) + role-scoped bookings; 4-layer Multer upload (<code>STAFF</code>/<code>ADMIN</code>, <code>413</code> cap, MIME+ext excluding SVG, Magic Bytes, UUID filename); resilient <code>notification.service</code> + Mock Mailer Adapter + Anti-IDOR on <code>/notifications/:id/read</code>.</td></tr>
</tbody>
</table>

<p><strong>Reference module 1 — <code>errors.mjs</code></strong> (complete unified <code>AppError</code> and Express 5 centralized error handler mapping <code>LIMIT_FILE_SIZE</code> &rarr; <code>413</code> and hiding <code>err.stack</code> in production):</p>
<pre><code class="language-javascript">import multer from 'multer';

export class AppError extends Error {
  constructor(status, code, message, details = null) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function createErrorHandler({ isProd = true, logger = null } = {}) {
  return function errorHandler(err, _req, res, _next) {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
          success: false,
          error: {
            code: 'FILE_TOO_LARGE',
            message: 'Kich thuoc tep vuot qua gioi han cho phep.'
          }
        });
      }
      return res.status(400).json({
        success: false,
        error: {
          code: 'UPLOAD_ERROR',
          message: &#96;Loi tai tep: &#36;{err.code}&#96;
        }
      });
    }

    if (err instanceof AppError) {
      return res.status(err.status).json({
        success: false,
        error: {
          code: err.code,
          message: err.message,
          ...(err.details ? { details: err.details } : {})
        }
      });
    }

    if (err instanceof SyntaxError &amp;&amp; err.status === 400 &amp;&amp; 'body' in err) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_JSON',
          message: 'Du lieu JSON khong dung cu phap.'
        }
      });
    }

    if (logger &amp;&amp; typeof logger.error === 'function') {
      logger.error('[UNHANDLED_ERROR]', err.message);
    }

    return res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Loi he thong, vui long thu lai sau.',
        ...(!isProd ? { stack: err.stack } : {})
      }
    });
  };
}</code></pre>

<p><strong>Reference module 2 — <code>auth.chuan.mjs</code></strong> (complete bcrypt 8–72 byte guard, timing-safe compare, HS256 JWT, <code>parseCookieHeader</code>, <code>buildRefreshCookieHeader</code> supporting same-site <code>Lax</code> and cross-site <code>None; Secure</code>, <code>clearRefreshCookieHeader</code> with matching <code>Path</code>, <code>requireAuth</code> &amp; <code>requireRole</code>):</p>
<pre><code class="language-javascript">import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { AppError } from './errors.mjs';

export const BCRYPT_COST = 10;

export function assertValidPasswordLength(password) {
  if (typeof password !== 'string') {
    throw new AppError(400, 'INVALID_INPUT', 'Mat khau phai la chuoi ky tu.');
  }
  const bytes = Buffer.byteLength(password, 'utf8');
  if (bytes &lt; 8 || bytes &gt; 72) {
    throw new AppError(
      400,
      'INVALID_PASSWORD_LENGTH',
      'Mat khau phai tu 8 den 72 byte UTF-8 (gioi han thuat toan bcrypt).'
    );
  }
}

export async function hashPassword(password) {
  assertValidPasswordLength(password);
  return bcrypt.hash(password, BCRYPT_COST);
}

export async function verifyPasswordTimingSafe(plainPassword, storedHash, dummyHash) {
  const targetHash = storedHash || dummyHash;
  const matched = await bcrypt.compare(plainPassword, targetHash);
  return Boolean(storedHash) &amp;&amp; matched;
}

export function signAccessToken(user, secret, expiresIn = '15m') {
  return jwt.sign({ sub: user.id, role: user.role }, secret, {
    algorithm: 'HS256',
    expiresIn
  });
}

export function generateRefreshToken() {
  return crypto.randomBytes(32).toString('hex');
}

export function hashRefreshToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

export function parseCookieHeader(headerValue) {
  const result = {};
  if (!headerValue) return result;
  for (const part of String(headerValue).split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) result[key] = decodeURIComponent(val);
  }
  return result;
}

export function buildRefreshCookieHeader(
  rawToken,
  { isProd = false, sameSite = 'Lax', maxAgeSeconds = 7 * 24 * 3600 } = {}
) {
  const effectiveSameSite = sameSite === 'None' ? 'None' : 'Lax';
  const parts = [
    &#96;refreshToken=&#36;{encodeURIComponent(rawToken)}&#96;,
    'HttpOnly',
    &#96;SameSite=&#36;{effectiveSameSite}&#96;,
    'Path=/api/v1/auth',
    &#96;Max-Age=&#36;{maxAgeSeconds}&#96;
  ];
  // SameSite=None requires Secure in modern browsers (HTTPS mandatory)
  if (isProd || effectiveSameSite === 'None') parts.push('Secure');
  return parts.join('; ');
}

export function clearRefreshCookieHeader({ isProd = false, sameSite = 'Lax' } = {}) {
  const effectiveSameSite = sameSite === 'None' ? 'None' : 'Lax';
  const parts = [
    'refreshToken=',
    'HttpOnly',
    &#96;SameSite=&#36;{effectiveSameSite}&#96;,
    'Path=/api/v1/auth',
    'Max-Age=0'
  ];
  if (isProd || effectiveSameSite === 'None') parts.push('Secure');
  return parts.join('; ');
}

export function requireAuth(jwtSecret) {
  return function authMiddleware(req, _res, next) {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Thieu Authorization Bearer token.'));
    }
    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Token rong.'));
    }
    try {
      const payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
      req.user = { id: String(payload.sub), role: String(payload.role) };
      return next();
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return next(new AppError(401, 'TOKEN_EXPIRED', 'Access token da het han, vui long lam moi phien.'));
      }
      return next(new AppError(401, 'INVALID_TOKEN', 'Access token khong hop le hoac sai chu ky.'));
    }
  };
}

export function requireRole(...allowedRoles) {
  return function roleGuard(req, _res, next) {
    if (!req.user) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Can dang nhap truoc khi kiem quyen.'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(403, 'FORBIDDEN_ROLE', &#96;Vai tro &#36;{req.user.role} khong duoc phep thuc hien thao tac nay.&#96;)
      );
    }
    return next();
  };
}</code></pre>

<p><strong>Reference module 3 — <code>security.chuan.mjs</code></strong> (complete CORS whitelist, primitive-string login validator blocking NoSQL <code>$ne</code>, and 2-layer login Rate Limiter with periodic expired-entry pruning and a bounded <code>Map</code> cap):</p>
<pre><code class="language-javascript">import cors from 'cors';
import { AppError } from './errors.mjs';

export function createCorsMiddleware(allowedOrigins) {
  const allowSet = new Set(allowedOrigins);
  return cors({
    origin(origin, cb) {
      if (!origin || allowSet.has(origin)) {
        return cb(null, true);
      }
      return cb(new AppError(403, 'CORS_ORIGIN_DENIED', &#96;Origin &#36;{origin} khong nam trong whitelist CORS.&#96;));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  });
}

export function validateLoginBody(req, _res, next) {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return next(
      new AppError(400, 'INVALID_INPUT', 'Email va mat khau bat buoc la chuoi hop le (chan NoSQL operator).')
    );
  }
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    return next(new AppError(400, 'INVALID_INPUT', 'Thieu email hoac mat khau.'));
  }
  req.validatedLogin = { email: cleanEmail, password };
  return next();
}

export function createTwoLayerLoginRateLimiter({
  windowMs = 60_000,
  maxPerPair = 5,
  maxPerIp = 12,
  maxEntries = 5_000
} = {}) {
  const pairBuckets = new Map();
  const ipBuckets = new Map();
  let lastSweepAt = Date.now();

  function pruneStore(store, now) {
    for (const [key, entry] of store) {
      if (now &gt;= entry.resetAt) store.delete(key);
    }
    while (store.size &gt;= maxEntries) {
      const oldestKey = store.keys().next().value;
      if (oldestKey === undefined) break;
      store.delete(oldestKey);
    }
  }

  function touchBucket(store, key, limit, now) {
    if (store.size &gt;= maxEntries) pruneStore(store, now);
    let entry = store.get(key);
    if (!entry || now &gt;= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      store.set(key, entry);
    }
    entry.count += 1;
    return {
      blocked: entry.count &gt; limit,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000))
    };
  }

  function middleware(req, res, next) {
    const now = Date.now();
    if (now - lastSweepAt &gt;= windowMs) {
      pruneStore(ipBuckets, now);
      pruneStore(pairBuckets, now);
      lastSweepAt = now;
    }

    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const email = typeof req.validatedLogin?.email === 'string' ? req.validatedLogin.email : 'unknown';

    const ipCheck = touchBucket(ipBuckets, ip, maxPerIp, now);
    if (ipCheck.blocked) {
      res.setHeader('Retry-After', String(ipCheck.retryAfterSec));
      return next(new AppError(429, 'RATE_LIMITED', 'IP gui qua nhieu yeu cau dang nhap, vui long cho.'));
    }

    const pairCheck = touchBucket(pairBuckets, &#96;&#36;{ip}:&#36;{email}&#96;, maxPerPair, now);
    if (pairCheck.blocked) {
      res.setHeader('Retry-After', String(pairCheck.retryAfterSec));
      return next(new AppError(429, 'RATE_LIMITED', 'Qua nhieu lan thu dang nhap cho tai khoan nay, vui long cho.'));
    }

    return next();
  }

  function resetPair(ip, email) {
    pairBuckets.delete(&#96;&#36;{ip}:&#36;{email}&#96;);
  }

  return { middleware, resetPair };
}</code></pre>

<p><strong>Reference module 4 — <code>shared.chuan.mjs</code></strong> (complete <code>escapeRegex</code>, <code>readSingleString</code>, <code>parseListQuery</code>, 4-layer Multer 2.5 upload with Magic Bytes &amp; UUID rename, <code>createMockMailer</code>, and resilient <code>createNotificationService</code>):</p>
<pre><code class="language-javascript">import crypto from 'node:crypto';
import path from 'node:path';
import multer from 'multer';
import { AppError } from './errors.mjs';

export function escapeRegex(str) {
  return String(str).replace(/[.*+?^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;');
}

export function readSingleString(raw, fieldName) {
  if (raw === undefined || raw === null || raw === '') return undefined;
  if (typeof raw !== 'string') {
    throw new AppError(
      400,
      'INVALID_QUERY_PARAM',
      &#96;Tham so truy van "&#36;{fieldName}" phai la mot chuoi don (chan mang HPP / object).&#96;
    );
  }
  return raw.trim();
}

export function parseListQuery(
  rawQuery,
  { allowedStatuses, allowedSortFields, defaultSort = '-createdAt', maxLimit = 50 }
) {
  const q = readSingleString(rawQuery.q, 'q') || '';
  if (q.length &gt; 100) {
    throw new AppError(400, 'INVALID_QUERY_PARAM', 'Tu khoa tim kiem q toi da 100 ky tu.');
  }

  const status = readSingleString(rawQuery.status, 'status');
  if (status &amp;&amp; !allowedStatuses.includes(status)) {
    throw new AppError(400, 'INVALID_STATUS', &#96;Trang thai "&#36;{status}" khong thuoc danh sach hop le.&#96;);
  }

  const sortRaw = readSingleString(rawQuery.sort, 'sort') || defaultSort;
  const desc = sortRaw.startsWith('-');
  const sortField = desc ? sortRaw.slice(1) : sortRaw;
  if (!allowedSortFields.includes(sortField)) {
    throw new AppError(400, 'INVALID_SORT_FIELD', &#96;Truong sap xep "&#36;{sortField}" khong nam trong whitelist.&#96;);
  }

  const pageStr = readSingleString(rawQuery.page, 'page');
  const limitStr = readSingleString(rawQuery.limit, 'limit');
  const page = pageStr ? Number.parseInt(pageStr, 10) : 1;
  const rawLimit = limitStr ? Number.parseInt(limitStr, 10) : 10;
  if (!Number.isInteger(page) || page &lt; 1) {
    throw new AppError(400, 'INVALID_QUERY_PARAM', 'Tham so page phai la so nguyen &gt;= 1.');
  }
  if (!Number.isInteger(rawLimit) || rawLimit &lt; 1) {
    throw new AppError(400, 'INVALID_QUERY_PARAM', 'Tham so limit phai la so nguyen &gt;= 1.');
  }
  const limit = Math.min(rawLimit, maxLimit);

  return {
    q,
    safeRegex: q ? new RegExp(escapeRegex(q), 'i') : null,
    status: status || null,
    sort: { field: sortField, dir: desc ? -1 : 1, tieBreaker: '_id' },
    page,
    limit
  };
}

export function detectImageMagicBytes(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length &lt; 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &amp;&amp;
    buffer[1] === 0x50 &amp;&amp;
    buffer[2] === 0x4e &amp;&amp;
    buffer[3] === 0x47 &amp;&amp;
    buffer[4] === 0x0d &amp;&amp;
    buffer[5] === 0x0a &amp;&amp;
    buffer[6] === 0x1a &amp;&amp;
    buffer[7] === 0x0a
  ) {
    return 'png';
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff &amp;&amp; buffer[1] === 0xd8 &amp;&amp; buffer[2] === 0xff) {
    return 'jpg';
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &amp;&amp;
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

const ALLOWED_IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/webp']);
const ALLOWED_IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp']);

export function createCourtPhotoUploadMiddleware({ fieldName = 'photo', maxBytes = 2048 } = {}) {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxBytes, files: 1 },
    fileFilter(_req, file, cb) {
      const ext = path.extname(file.originalname || '').toLowerCase();
      if (!ALLOWED_IMAGE_MIME.has(file.mimetype) || !ALLOWED_IMAGE_EXT.has(ext)) {
        return cb(
          new AppError(400, 'INVALID_FILE_TYPE', 'Chi chap nhan anh PNG, JPEG hoac WebP (chan PDF, SVG, script).')
        );
      }
      return cb(null, true);
    }
  });

  return [
    upload.single(fieldName),
    function verifyMagicAndRename(req, _res, next) {
      if (!req.file) {
        return next(new AppError(400, 'FILE_REQUIRED', &#96;Thieu tep anh tai truong "&#36;{fieldName}".&#96;));
      }
      const detectedExt = detectImageMagicBytes(req.file.buffer);
      if (!detectedExt) {
        return next(
          new AppError(
            400,
            'INVALID_FILE_SIGNATURE',
            'Magic Bytes cua tep khong phai anh PNG/JPEG/WebP hop le (nghi ngo gia mao MIME).'
          )
        );
      }
      req.safeUpload = {
        storedName: &#96;court-&#36;{crypto.randomUUID()}.&#36;{detectedExt}&#96;,
        detectedExt,
        size: req.file.size
      };
      return next();
    }
  ];
}

export function createMockMailer() {
  const outbox = [];
  let shouldFailNext = false;
  return {
    outbox,
    setFailNext(flag) {
      shouldFailNext = Boolean(flag);
    },
    async send({ to, subject, text }) {
      if (shouldFailNext) {
        shouldFailNext = false;
        throw new Error('SMTP_CONNECTION_TIMEOUT_SIMULATED');
      }
      const entry = { id: &#96;mail-&#36;{outbox.length + 1}&#96;, to, subject, text, sentAt: new Date().toISOString() };
      outbox.push(entry);
      return entry;
    }
  };
}

export function createNotificationService({ store, mailer, logger }) {
  return {
    async notifyBookingConfirmed({ userId, userEmail, booking }) {
      const notif = {
        id: &#96;notif-&#36;{store.length + 1}&#96;,
        userId,
        type: 'BOOKING_CONFIRMED',
        title: &#96;San &#36;{booking.courtName} da duoc xac nhan&#96;,
        message: &#96;Don &#36;{booking.id} luc &#36;{booking.slotStart} ngay &#36;{booking.date} da duoc xac nhan.&#96;,
        isRead: false,
        createdAt: new Date().toISOString()
      };
      store.push(notif);

      let emailSent = false;
      try {
        await mailer.send({
          to: userEmail,
          subject: &#96;[CourtBook] Xac nhan don &#36;{booking.id}&#96;,
          text: notif.message
        });
        emailSent = true;
      } catch (err) {
        if (logger &amp;&amp; typeof logger.error === 'function') {
          logger.error('[MAILER_FAILED]', err.message);
        }
      }

      return { notification: notif, emailSent };
    }
  };
}</code></pre>

<p><strong>Reference module 5 — <code>app.chuan.mjs</code></strong> (complete hardened Express 5 app wiring all 6 tasks, env-gated <code>trustProxy</code>, <code>POST /api/v1/auth/logout</code>, Anti-IDOR, query scoping, upload, notifications &amp; error shield):</p>
<pre><code class="language-javascript">import express from 'express';
import { AppError, createErrorHandler } from './errors.mjs';
import {
  buildRefreshCookieHeader,
  clearRefreshCookieHeader,
  generateRefreshToken,
  hashPassword,
  hashRefreshToken,
  parseCookieHeader,
  requireAuth,
  requireRole,
  signAccessToken,
  verifyPasswordTimingSafe
} from './auth.chuan.mjs';
import {
  createCorsMiddleware,
  createTwoLayerLoginRateLimiter,
  validateLoginBody
} from './security.chuan.mjs';
import {
  createCourtPhotoUploadMiddleware,
  createMockMailer,
  createNotificationService,
  parseListQuery
} from './shared.chuan.mjs';

export async function createHardenedChapter3App({
  jwtSecret = 'demo-only-32-byte-secret-courtbook-g07-2026',
  allowedOrigins = ['http://localhost:5173', 'https://courtbook.example.com'],
  maxPhotoBytes = 2048,
  isProd = true,
  trustProxy = false,
  cookieSecure = false,
  cookieSameSite = 'Lax',
  mailer = createMockMailer(),
  logger = { error() {} }
} = {}) {
  const app = express();
  if (trustProxy) app.set('trust proxy', trustProxy);
  app.use(createCorsMiddleware(allowedOrigins));
  app.use(express.json({ limit: '16kb' }));

  const dummyHash = await hashPassword('DummyTimingSafe@2026');

  // Seeded in-memory repository (replace with Mongoose models/repositories in MongoDB deployment)
  const users = [
    {
      id: 'u-an',
      name: 'Nguyen Van An',
      email: 'an.nv@example.com',
      passwordHash: await hashPassword('AnCourt@2026'),
      role: 'PLAYER'
    },
    {
      id: 'u-binh',
      name: 'Tran Thi Binh',
      email: 'binh.tt@example.com',
      passwordHash: await hashPassword('BinhCourt@2026'),
      role: 'PLAYER'
    },
    {
      id: 'u-staff',
      name: 'Le Minh Quan',
      email: 'minh.st@example.com',
      passwordHash: await hashPassword('StaffCourt@2026'),
      role: 'STAFF'
    }
  ];

  const bookings = [
    {
      id: 'bk-1',
      playerId: 'u-an',
      courtId: 'c1',
      courtName: 'San A1 (VIP)',
      date: '2026-10-15',
      slotStart: '18:00',
      status: 'PENDING',
      createdAt: '2026-10-10T08:00:00.000Z'
    },
    {
      id: 'bk-2',
      playerId: 'u-an',
      courtId: 'c2',
      courtName: 'San A2 (Thuong)',
      date: '2026-10-16',
      slotStart: '19:00',
      status: 'CONFIRMED',
      createdAt: '2026-10-10T09:00:00.000Z'
    },
    {
      id: 'bk-3',
      playerId: 'u-binh',
      courtId: 'c1',
      courtName: 'San A1 (VIP)',
      date: '2026-10-15',
      slotStart: '20:00',
      status: 'PENDING',
      createdAt: '2026-10-10T10:00:00.000Z'
    }
  ];

  const notifications = [
    {
      id: 'notif-seed-binh',
      userId: 'u-binh',
      type: 'BOOKING_CREATED',
      title: 'Don bk-3 da tao',
      message: 'Cho xac nhan san A1',
      isRead: false,
      createdAt: '2026-10-10T10:00:05.000Z'
    }
  ];

  // Refresh session store keyed by SHA-256 hash: { userId, familyId, used, revoked, expiresAt }
  const refreshSessions = new Map();
  const loginLimiter = createTwoLayerLoginRateLimiter({ windowMs: 60_000, maxPerPair: 5, maxPerIp: 12 });
  const notifService = createNotificationService({ store: notifications, mailer, logger });
  const auth = requireAuth(jwtSecret);

  function revokeFamily(familyId) {
    for (const session of refreshSessions.values()) {
      if (session.familyId === familyId) session.revoked = true;
    }
  }

  // 1. Register: whitelist fields, enforce 8-72 UTF-8 bytes, bcrypt hash, force role='PLAYER'
  app.post('/api/v1/auth/register', async (req, res) =&gt; {
    const body = req.body || {};
    if (typeof body.name !== 'string' || typeof body.email !== 'string' || typeof body.password !== 'string') {
      throw new AppError(400, 'INVALID_INPUT', 'name, email, password bat buoc la chuoi hop le.');
    }
    const cleanEmail = body.email.trim().toLowerCase();
    if (!cleanEmail.includes('@')) {
      throw new AppError(400, 'INVALID_EMAIL', 'Email khong dung dinh dang.');
    }
    if (users.some((u) =&gt; u.email === cleanEmail)) {
      throw new AppError(409, 'EMAIL_EXISTS', 'Email nay da duoc dang ky.');
    }
    const passwordHash = await hashPassword(body.password);
    const created = {
      id: &#96;u-&#36;{users.length + 1}&#96;,
      name: body.name.trim(),
      email: cleanEmail,
      passwordHash,
      role: 'PLAYER'
    };
    users.push(created);
    return res.status(201).json({
      success: true,
      data: { id: created.id, name: created.name, email: created.email, role: created.role }
    });
  });

  // 2. Login: validate primitive strings, 2-layer rate limit, timing-safe bcrypt, HttpOnly refresh cookie
  app.post('/api/v1/auth/login', validateLoginBody, loginLimiter.middleware, async (req, res) =&gt; {
    const { email, password } = req.validatedLogin;
    const user = users.find((u) =&gt; u.email === email);
    const ok = await verifyPasswordTimingSafe(password, user?.passwordHash || null, dummyHash);
    if (!ok) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Email hoac mat khau khong dung.');
    }
    loginLimiter.resetPair(req.ip || 'unknown', email);

    const accessToken = signAccessToken(user, jwtSecret, '15m');
    const rawRefresh = generateRefreshToken();
    const familyId = &#96;fam-&#36;{user.id}-&#36;{refreshSessions.size + 1}&#96;;
    refreshSessions.set(hashRefreshToken(rawRefresh), {
      userId: user.id,
      familyId,
      used: false,
      revoked: false,
      expiresAt: Date.now() + 7 * 24 * 3600 * 1000
    });

    res.setHeader(
      'Set-Cookie',
      buildRefreshCookieHeader(rawRefresh, { isProd: cookieSecure, sameSite: cookieSameSite })
    );
    return res.status(200).json({
      success: true,
      data: { accessToken, user: { id: user.id, name: user.name, role: user.role } }
    });
  });

  // 3. Refresh token rotation + reuse detection
  app.post('/api/v1/auth/refresh', (req, res) =&gt; {
    const cookies = parseCookieHeader(req.headers.cookie);
    const rawRefresh = cookies.refreshToken;
    if (!rawRefresh) {
      throw new AppError(401, 'REFRESH_MISSING', 'Thieu refresh token cookie.');
    }
    const tokenHash = hashRefreshToken(rawRefresh);
    const session = refreshSessions.get(tokenHash);
    if (!session || session.revoked || Date.now() &gt; session.expiresAt) {
      throw new AppError(401, 'REFRESH_INVALID', 'Phien dang nhap khong hop le hoac da bi thu hoi.');
    }
    if (session.used) {
      revokeFamily(session.familyId);
      throw new AppError(
        401,
        'REFRESH_REUSE_DETECTED',
        'Phat hien tai su dung refresh token cu — toan bo phien gia dinh da bi thu hoi.'
      );
    }

    session.used = true;
    const user = users.find((u) =&gt; u.id === session.userId);
    const nextRaw = generateRefreshToken();
    refreshSessions.set(hashRefreshToken(nextRaw), {
      userId: user.id,
      familyId: session.familyId,
      used: false,
      revoked: false,
      expiresAt: Date.now() + 7 * 24 * 3600 * 1000
    });

    const accessToken = signAccessToken(user, jwtSecret, '15m');
    res.setHeader(
      'Set-Cookie',
      buildRefreshCookieHeader(nextRaw, { isProd: cookieSecure, sameSite: cookieSameSite })
    );
    return res.status(200).json({ success: true, data: { accessToken } });
  });

  // 3b. Logout: revoke entire session family + clear refresh cookie with matching Path
  app.post('/api/v1/auth/logout', (req, res) =&gt; {
    const cookies = parseCookieHeader(req.headers.cookie);
    const rawRefresh = cookies.refreshToken;
    if (rawRefresh) {
      const session = refreshSessions.get(hashRefreshToken(rawRefresh));
      if (session) revokeFamily(session.familyId);
    }
    res.setHeader(
      'Set-Cookie',
      clearRefreshCookieHeader({ isProd: cookieSecure, sameSite: cookieSameSite })
    );
    return res.status(200).json({ success: true, data: { loggedOut: true } });
  });

  // 4. List bookings: role-scoped + safe regex + sort whitelist + limit cap + tie-breaker
  app.get('/api/v1/bookings', auth, (req, res) =&gt; {
    const parsed = parseListQuery(req.query, {
      allowedStatuses: ['PENDING', 'CONFIRMED', 'CANCELLED'],
      allowedSortFields: ['createdAt', 'date', 'slotStart'],
      defaultSort: '-createdAt',
      maxLimit: 50
    });

    let items = bookings.filter((b) =&gt;
      req.user.role === 'STAFF' || req.user.role === 'ADMIN' ? true : b.playerId === req.user.id
    );
    if (parsed.status) items = items.filter((b) =&gt; b.status === parsed.status);
    if (parsed.safeRegex) items = items.filter((b) =&gt; parsed.safeRegex.test(b.courtName));

    items.sort((a, b) =&gt; {
      const av = String(a[parsed.sort.field] || '');
      const bv = String(b[parsed.sort.field] || '');
      if (av !== bv) return av &lt; bv ? -1 * parsed.sort.dir : 1 * parsed.sort.dir;
      return a.id &lt; b.id ? -1 : 1;
    });

    const total = items.length;
    const start = (parsed.page - 1) * parsed.limit;
    const pageItems = items.slice(start, start + parsed.limit);

    return res.status(200).json({
      success: true,
      data: pageItems,
      meta: {
        page: parsed.page,
        limit: parsed.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / parsed.limit)),
        sort: &#96;&#36;{parsed.sort.dir === -1 ? '-' : ''}&#36;{parsed.sort.field}&#96;
      }
    });
  });

  // 5. Get single booking: Anti-IDOR ownership guard
  app.get('/api/v1/bookings/:id', auth, (req, res) =&gt; {
    const found = bookings.find((b) =&gt; b.id === req.params.id);
    if (!found) throw new AppError(404, 'BOOKING_NOT_FOUND', 'Khong tim thay don dat san.');
    const isPrivileged = req.user.role === 'STAFF' || req.user.role === 'ADMIN';
    if (!isPrivileged &amp;&amp; found.playerId !== req.user.id) {
      throw new AppError(403, 'FORBIDDEN_OWNER', 'Ban khong co quyen xem don dat san cua nguoi khac.');
    }
    return res.status(200).json({ success: true, data: found });
  });

  // 6. Confirm booking: STAFF/ADMIN only + creates in-app notification &amp; resilient email
  app.patch('/api/v1/bookings/:id/confirm', auth, requireRole('STAFF', 'ADMIN'), async (req, res) =&gt; {
    const found = bookings.find((b) =&gt; b.id === req.params.id);
    if (!found) throw new AppError(404, 'BOOKING_NOT_FOUND', 'Khong tim thay don dat san.');
    found.status = 'CONFIRMED';

    const owner = users.find((u) =&gt; u.id === found.playerId);
    const { notification, emailSent } = await notifService.notifyBookingConfirmed({
      userId: found.playerId,
      userEmail: owner?.email || 'unknown@example.com',
      booking: found
    });

    return res.status(200).json({
      success: true,
      data: found,
      meta: { notificationId: notification.id, emailSent }
    });
  });

  // 7. Cancel booking: PLAYER (owner) or ADMIN — Anti-IDOR
  app.patch('/api/v1/bookings/:id/cancel', auth, requireRole('PLAYER', 'ADMIN'), (req, res) =&gt; {
    const found = bookings.find((b) =&gt; b.id === req.params.id);
    if (!found) throw new AppError(404, 'BOOKING_NOT_FOUND', 'Khong tim thay don dat san.');
    if (req.user.role !== 'ADMIN' &amp;&amp; found.playerId !== req.user.id) {
      throw new AppError(403, 'FORBIDDEN_OWNER', 'Ban khong the huy don dat san cua nguoi khac.');
    }
    found.status = 'CANCELLED';
    return res.status(200).json({ success: true, data: found });
  });

  // 8. Upload court photo: STAFF/ADMIN only + Multer limits + MIME/ext + Magic Bytes + UUID filename
  app.post(
    '/api/v1/courts/:id/photo',
    auth,
    requireRole('STAFF', 'ADMIN'),
    ...createCourtPhotoUploadMiddleware({ fieldName: 'photo', maxBytes: maxPhotoBytes }),
    (req, res) =&gt; {
      return res.status(201).json({
        success: true,
        data: {
          courtId: req.params.id,
          storedName: req.safeUpload.storedName,
          detectedExt: req.safeUpload.detectedExt,
          size: req.safeUpload.size
        }
      });
    }
  );

  // 9. Notifications: list own + mark read with Anti-IDOR + read-all
  app.get('/api/v1/notifications', auth, (req, res) =&gt; {
    const own = notifications.filter((n) =&gt; n.userId === req.user.id);
    const unreadCount = own.filter((n) =&gt; !n.isRead).length;
    return res.status(200).json({ success: true, data: own, meta: { unreadCount, total: own.length } });
  });

  app.patch('/api/v1/notifications/:id/read', auth, (req, res) =&gt; {
    const notif = notifications.find((n) =&gt; n.id === req.params.id);
    if (!notif) throw new AppError(404, 'NOTIFICATION_NOT_FOUND', 'Khong tim thay thong bao.');
    if (notif.userId !== req.user.id) {
      throw new AppError(403, 'FORBIDDEN_OWNER', 'Ban khong duoc doc hoac danh dau thong bao cua nguoi khac.');
    }
    notif.isRead = true;
    return res.status(200).json({ success: true, data: notif });
  });

  app.patch('/api/v1/notifications/read-all', auth, (req, res) =&gt; {
    let updated = 0;
    for (const n of notifications) {
      if (n.userId === req.user.id &amp;&amp; !n.isRead) {
        n.isRead = true;
        updated += 1;
      }
    }
    return res.status(200).json({ success: true, data: { updated } });
  });

  // 10. Crash test endpoint for verifying Express 5 async error forwarding &amp; stack hiding
  app.get('/api/v1/debug-crash', async () =&gt; {
    throw new Error('SECRET_MONGO_URI_LEAK_SIMULATED');
  });

  app.use(createErrorHandler({ isProd, logger }));

  return { app, users, bookings, notifications, mailer };
}</code></pre>

<p><strong>Reference module 6 — <code>server.mjs</code></strong> (complete local/production entrypoint enforcing 32-char <code>JWT_SECRET</code>, opt-in <code>TRUST_PROXY=1</code> only behind nginx, and configurable <code>COOKIE_SAMESITE</code>):</p>
<pre><code class="language-javascript">// server.mjs — Khoi chay may chu Express 5 tren may ca nhan cua sinh vien de test bang curl/Postman
// Chay: JWT_SECRET="$(openssl rand -hex 32)" node server.mjs   # chuoi ngau nhien 64 ky tu (toi thieu 32)
import { createHardenedChapter3App } from './app.chuan.mjs';

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.length &lt; 32) {
  console.error('LOI KHOI DONG: Thieu bien moi truong JWT_SECRET (toi thieu 32 ky tu).');
  process.exit(1);
}

const port = Number(process.env.PORT || 19963);
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((s) =&gt; s.trim())
  .filter(Boolean);

// Chi bat TRUST_PROXY=1 khi Express that su chay sau reverse proxy tin cay (vd: nginx)
const trustProxy = process.env.TRUST_PROXY === '1' ? 1 : false;
// Mac dinh SameSite=Lax (cung site). Chi doi sang None khi FE va BE deploy 2 domain khac nhau (bat buoc HTTPS + kiem CSRF)
const cookieSameSite = process.env.COOKIE_SAMESITE === 'None' ? 'None' : 'Lax';
const isProd = process.env.NODE_ENV === 'production';

const { app } = await createHardenedChapter3App({
  jwtSecret,
  allowedOrigins,
  maxPhotoBytes: 2 * 1024 * 1024,
  isProd,
  trustProxy,
  cookieSecure: isProd || cookieSameSite === 'None',
  cookieSameSite,
  logger: console
});

app.listen(port, '127.0.0.1', () =&gt; {
  console.log(&#96;CourtBook Chapter 3 API dang lang nghe tai http://127.0.0.1:&#36;{port}&#96;);
});</code></pre>

<p><strong>Reference run 1 — Automated 15-point audit on <code>app.chuan.mjs</code></strong> (real output from <code>node chay/wdp301-d3-4-lab/02-kiem-toan-ban-chuan.mjs</code> — 15/15 green, zero severe defects; running <code>node audit-local.mjs --fixed</code> locally produces the same 15 passes):</p>
<div class="out">=== KIEM TOAN CHUONG 3 — BAN CHUAN DA VA ===
Du an: G07 — CourtBook | Iteration 2 (B19-B30) — Bao mat API &amp; Tinh nang chung
Tong so kiem tra: 15 | Dat: 15 | Loi nang: 0

--- CHI TIET 15 HANG MUC KIEM TOAN ---
  1. [PASS] [3.2-PLAINTEXT-PW] Mat khau duoc bam bcrypt ($2b$10$) va /register ep role=PLAYER (chan Mass Assignment).
  2. [PASS] [3.2-NOSQL-LOGIN] Chan thanh cong payload NoSQL {$ne: ""} o /login voi HTTP 400 INVALID_INPUT.
  3. [PASS] [3.2-JWT-ALGO-SECRET] requireAuth chan du 3 ca: thieu token (401), sai chu ky (401), het han (401).
  4. [PASS] [3.2-ROLE-GUARD] PLAYER goi PATCH /bookings/bk-1/confirm bi chan 403 FORBIDDEN_ROLE.
  5. [PASS] [3.2-IDOR-BOOKING] Chong IDOR: An xem (403) va huy (403) don bk-3 cua Binh deu bi chan FORBIDDEN_OWNER.
  6. [PASS] [3.2-REFRESH-ROTATION] Refresh cookie co HttpOnly+SameSite=Lax, xoay vong token moi va thu hoi toan bo phien khi phat hien tai dung.
  7. [PASS] [3.2-LOGOUT-REVOKE] POST /auth/logout thu hoi toan bo familyId va xoa cookie dung Path=/api/v1/auth (Max-Age=0).
  8. [PASS] [3.2-CORS-WILDCARD] CORS cho phep http://localhost:5173 (credentials=true) va tu choi https://evil.example (403).
  9. [PASS] [3.2-RATELIMIT-STACK] Rate limit chan lan dang nhap sai thu 6 (429 + Retry-After) va loi 500 an hoan toan stack trace.
  10. [PASS] [3.3-QUERY-REGEX-CRASH] escapeRegex xu ly an toan ?q=San A1 (VIP (200) va co lap du lieu theo quyen so huu PLAYER (chi thay don cua An).
  11. [PASS] [3.3-SORT-WHITELIST] Chan sort=passwordHash (400), kep tran limit=999 -&gt; 50, chan HPP ?page=1&amp;page=2 (400).
  12. [PASS] [3.3-UPLOAD-MIME-EXT] Upload chan PLAYER (403), chan PDF (400) va chan SVG XSS (400).
  13. [PASS] [3.3-UPLOAD-MAGIC-PATH] Magic Bytes chan PNG gia mao &lt;script&gt; (400) va doi ten ../../evil-court.png thanh UUID an toan.
  14. [PASS] [3.3-UPLOAD-SIZE] Tep vuot 2048 byte bi tu choi dung chuan 413 FILE_TOO_LARGE.
  15. [PASS] [3.3-NOTIF-IDOR-MAILER] Xac nhan don tao thong bao &amp; van tra 200 khi SMTP loi (ghi log an toan) + chan IDOR thong bao (403).

KET QUA: DAT (PASS — san sang nop Moc 3 &amp; demo Iteration 2)
Nhat ky loi noi bo da ghi nhan an toan: 2 muc (khong ro ra client).</div>

<p><strong>Reference run 2 — 11-step end-to-end walkthrough</strong> (real output from <code>node chay/wdp301-d3-4-lab/03-demo-luong-bao-mat-va-tinh-nang.mjs</code>, including <code>POST /auth/logout</code> family revocation in step 4):</p>
<div class="out">=== DEMO 11 BUOC END-TO-END: COURTBOOK G07 (CHUONG 3) ===
1) Dang ky thu nang quyen role=ADMIN -&gt; 201 | role duoc cap: PLAYER
2) Dang nhap An -&gt; 200 | Set-Cookie flags: refreshToken=&lt;an&gt;; HttpOnly; SameSite=Lax; Path=/api/v1/auth; Max-Age=604800
3) Refresh xoay vong: 200 | Tai dung token cu: 401 REFRESH_REUSE_DETECTED | Token moi bi thu hoi theo: 401 REFRESH_INVALID
4) Logout thu hoi phien: 200 | Clear-Cookie: refreshToken=; HttpOnly; SameSite=Lax; Path=/api/v1/auth; Max-Age=0 | Refresh sau logout: 401 REFRESH_INVALID
5) Tim ?q=San A1 (VIP (PLAYER An) -&gt; 200 | total: 1 | sort=passwordHash -&gt; 400 INVALID_SORT_FIELD
6) PLAYER tu /confirm -&gt; 403 FORBIDDEN_ROLE | IDOR huy bk-3 cua Binh -&gt; 403 FORBIDDEN_OWNER
7) STAFF confirm bk-1 -&gt; 200 emailSent= true | confirm bk-3 luc SMTP loi -&gt; 200 emailSent= false | outbox= 1
8) Thong bao cua An: 200 unread= 1 | IDOR doc thong bao Binh -&gt; 403 FORBIDDEN_OWNER
9) Upload PNG hop le -&gt; 201 storedName= court-5abf3594-b1a1-4d5a-9c07-2d5306b17717.png
   Gia mao PNG -&gt; 400 INVALID_FILE_SIGNATURE | Qua 2048B -&gt; 413 FILE_TOO_LARGE
10) CORS evil.example -&gt; 403 CORS_ORIGIN_DENIED | NoSQL $ne login -&gt; 400 INVALID_INPUT
11) Rate limit lan 6 -&gt; 429 RATE_LIMITED Retry-After= 60 | Crash 500 hasStack= false
Server logs da ghi noi bo: [MAILER_FAILED] SMTP_CONNECTION_TIMEOUT_SIMULATED ; [UNHANDLED_ERROR] SECRET_MONGO_URI_LEAK_SIMULATED</div>

<p><strong>Running on your own laptop with real HTTP &amp; <code>curl</code></strong> (illustrative shell commands — keep <code>TRUST_PROXY</code> unset on direct local runs; only set <code>TRUST_PROXY=1</code> when behind nginx):</p>
<pre><code class="language-bash"><span class="tok-comment"># Terminal 1: boot Group G07's hardened server locally</span>
JWT_SECRET="demo-only-32-byte-secret-courtbook-g07-2026" PORT=19963 node server.mjs

<span class="tok-comment"># Terminal 2: test NoSQL $ne block (400), login + HttpOnly cookie, refresh rotation, and logout revocation</span>
curl -i -X POST http://127.0.0.1:19963/api/v1/auth/login -H "Content-Type: application/json" -d '{"email":{"$ne":""},"password":"x"}'
curl -i -c cookies.txt -X POST http://127.0.0.1:19963/api/v1/auth/login -H "Content-Type: application/json" -d '{"email":"an.nv@example.com","password":"AnCourt@2026"}'
curl -i -b cookies.txt -c cookies2.txt -X POST http://127.0.0.1:19963/api/v1/auth/refresh
curl -i -b cookies2.txt -X POST http://127.0.0.1:19963/api/v1/auth/logout</code></pre>

<p><strong>Ready-to-adapt Milestone 3 Submission Sheet</strong> (synced with <code>chay/wdp301-d3-4-lab/mau-ho-so-moc-3-courtbook-g07.md</code> — copy to your repo's <code>docs/</code> and adapt into your lecturer's official OneDrive template):</p>
<pre><code class="language-text"># Milestone 3 Package (Reference Outline) — CourtBook (Group G07 · Iteration 2)
- Git Tag: m3-security-shared-v1.0 | GitLab Milestone: Iteration 2
- Role &amp; Anti-IDOR Matrix:
  POST  /api/v1/auth/register         | Public  | Force role=PLAYER, bcrypt 8-72B
  POST  /api/v1/auth/login            | Public  | Primitive string check + bounded 2-layer Rate Limit (429)
  POST  /api/v1/auth/refresh          | Cookie  | HttpOnly + Rotation + Family Reuse Revocation
  POST  /api/v1/auth/logout           | Cookie  | Revoke entire familyId + clear cookie (Path=/api/v1/auth)
  GET   /api/v1/bookings              | Auth    | PLAYER scoped to own ID; escapeRegex + sort whitelist
  GET   /api/v1/bookings/:id          | Auth    | Anti-IDOR owner check (403 FORBIDDEN_OWNER)
  PATCH /api/v1/bookings/:id/confirm  | STAFF+  | requireRole + In-app Notification + Resilient Mailer
  PATCH /api/v1/bookings/:id/cancel   | Owner+  | requireRole('PLAYER','ADMIN') + Anti-IDOR
  POST  /api/v1/courts/:id/photo      | STAFF+  | Multer 413 cap + MIME/ext (no SVG) + Magic Bytes + UUID
  PATCH /api/v1/notifications/:id/read| Auth    | Anti-IDOR owner check (403 FORBIDDEN_OWNER)
- Evidence: CourtBook lab 15/15 PASS; own-topic smoke test green; git ls-files .env &amp; git log --all --oneline -- .env empty; .env.example synced.</code></pre>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Challenge 1 — Convert the walkthrough into a <code>node:test</code> security suite:</strong> Rewrite <code>audit-local.mjs</code> using Node 22's built-in <code>node:test</code> and <code>node:assert/strict</code> for your own capstone endpoints so every Merge Request in Chapter 6 CI automatically fails if any teammate accidentally removes <code>requireRole</code>, breaks <code>escapeRegex</code>, drops logout revocation, or leaks <code>err.stack</code>.</li>
  <li><strong>Challenge 2 — Move Rate Limit &amp; Refresh Sessions to MongoDB TTL / Redis:</strong> In our in-memory demo, restarting Node clears <code>refreshSessions</code> and rate-limit buckets. Add a Mongoose <code>RefreshSession</code> schema with <code>expiresAt: { type: Date, index: { expireAfterSeconds: 0 } }</code> (a MongoDB TTL index) so MongoDB automatically purges expired sessions — or back rate limiting with Redis when scaling across multiple server instances.</li>
  <li><strong>Challenge 3 — Presigned URL upload to Object Storage:</strong> Instead of buffering 5 MB images through Express RAM with Multer, design an endpoint <code>POST /api/v1/courts/:id/photo-upload-url</code> (still guarded by <code>requireAuth</code> + <code>requireRole('STAFF', 'ADMIN')</code>) that validates MIME/size metadata and returns a short-lived presigned upload URL for Cloudflare R2 or AWS S3.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run &amp; inspect the red audit locally:</strong> Create a folder <code>lab3-courtbook/</code>, run <code>npm init -y</code>, add <code>"type": "module"</code>, install <code>express bcrypt jsonwebtoken cors multer</code>, save <code>app.loi.mjs</code> and <code>audit-local.mjs</code> from Section 3, and run <code>node audit-local.mjs</code> to see all 15 red failures clearly.</li>
  <li><strong>Patch one security flaw &amp; one utility flaw yourself:</strong> Replace <code>jwt.decode()</code> with <code>jwt.verify(..., { algorithms: ['HS256'] })</code>, add <code>requireRole('STAFF', 'ADMIN')</code> to <code>/confirm</code>, fix <code>/logout</code> to revoke the session and clear <code>Path=/api/v1/auth</code>, then add <code>escapeRegex()</code> and <code>detectImageMagicBytes()</code>. Re-run <code>node audit-local.mjs</code> and watch the failure count drop.</li>
  <li><strong>Map Milestone 3 &amp; write a smoke test for your Lesson 0.7 topic:</strong> Fill out the Role &amp; Anti-IDOR Matrix (including <code>POST /auth/logout</code>) for your own capstone endpoints, and adapt <code>audit-local.mjs</code> into an equivalent smoke-test script calling your own topic's routes.</li>
  <li><strong>Audit Git history for secrets &amp; test on <code>localhost</code>:</strong> Do NOT rely on <code>git status</code> alone (it cannot inspect history, and <code>.gitignore</code> never untracks an already-committed file). Run <code>git ls-files .env</code> and <code>git log --all --oneline -- .env</code> — both MUST return empty output (if any secret was ever committed, <strong>rotate</strong> <code>JWT_SECRET</code>, DB password, and SMTP keys immediately because deleting the file in a later commit does not erase Git history). Then boot <code>server.mjs</code> with a 32-character <code>JWT_SECRET</code> and run the four <code>curl</code> commands above.</li>
</ol>
<p><strong>Done when:</strong> Your hardened CourtBook lab passes <code>15/15 [PASS]</code> (<code>Loi nang: 0</code>), your own capstone repo has its Milestone 3 Role/IDOR Matrix plus an <strong>equivalent green smoke-test script for your own topic's endpoints</strong> committed, zero temporary <code>x-demo-*</code> auth headers remain, and both <code>git ls-files .env</code> and <code>git log --all --oneline -- .env</code> return empty output.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">bcrypt &amp; Timing-Safe Compare</span><span class="v">Adaptive password hashing (cost factor + 128-bit salt, 72 UTF-8 byte cap) paired with a dummy hash so unknown emails take the same time as wrong passwords.</span></div>
  <div class="kv"><span class="k">JWT Verification &amp; Refresh/Logout</span><span class="v">Verifying signatures with <code>jwt.verify(..., { algorithms: ['HS256'] })</code>, rotating <code>HttpOnly</code> refresh cookies, and revoking the whole <code>familyId</code> on reuse or <code>POST /auth/logout</code>.</span></div>
  <div class="kv"><span class="k">XSS, CSP &amp; CSRF</span><span class="v">XSS injects hostile JS into a victim's browser (<code>HttpOnly</code> blocks stealing refresh tokens off-site, not in-page API calls — still need escaping &amp; CSP); CSRF abuses cross-site cookies (critical if using <code>SameSite=None; Secure</code>).</span></div>
  <div class="kv"><span class="k">RBAC vs. Anti-IDOR</span><span class="v">Role-Based Access Control checks a caller's role (<code>requireRole</code>), while Anti-IDOR checks ownership of the exact target record (<code>ownerId === req.user.id</code>).</span></div>
  <div class="kv"><span class="k">Reverse Proxy (nginx) &amp; <code>trust proxy</code></span><span class="v">An intermediary server like nginx forwarding HTTPS traffic to Express; enable <code>trust proxy</code> ONLY behind it so Express trusts <code>X-Forwarded-For</code> for real client IPs without allowing header spoofing.</span></div>
  <div class="kv"><span class="k">ReDoS, <code>escapeRegex</code> &amp; HPP</span><span class="v">ReDoS freezes the CPU via catastrophic regex backtracking; <code>escapeRegex</code> neutralizes metacharacters, while single-string parsing blocks HTTP Parameter Pollution arrays (<code>?page=1&amp;page=2</code>).</span></div>
  <div class="kv"><span class="k">Magic Bytes Verification</span><span class="v">Inspecting a file's actual leading binary bytes (PNG/JPEG/WebP signatures) instead of trusting client-controlled MIME headers or extensions.</span></div>
  <div class="kv"><span class="k">SMTP, TTL Index &amp; Mailer Adapter</span><span class="v">SMTP is the email transport protocol wrapped inside a fault-isolated Adapter (<code>try/catch</code>); a MongoDB TTL index auto-deletes expired refresh sessions once <code>expiresAt</code> passes.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Chapter 3 turns a fragile Iteration 1 prototype into a defensible Iteration 2 backend across two pillars: <strong>API Security (Lesson 3.2)</strong> and <strong>Shared Utilities (Lesson 3.3)</strong>.</li>
  <li>Never confuse <code>401 Unauthorized</code> (missing/forged/expired identity) with <code>403 Forbidden</code> (valid login, wrong role or not the resource owner) — and never ship <code>jwt.decode()</code> or temporary <code>x-demo-role</code> headers.</li>
  <li>Pairing short-lived Access Tokens with rotating <code>HttpOnly</code> Refresh Tokens (SHA-256 hashed on the server), server-side <code>POST /auth/logout</code> family revocation, strict CORS whitelists (plus same-site vs. <code>SameSite=None; Secure</code> awareness), bounded 2-layer login Rate Limiting with env-gated <code>trust proxy</code>, and NoSQL string validation closes the top OWASP mistakes in student MERN projects.</li>
  <li>Centralizing <code>parseListQuery</code>, 4-layer Multer Magic Bytes uploads, and resilient Notification/Mailer services inside <code>server/src/shared/</code> prevents copy-paste security bugs and may be evaluated more favorably depending on your lecturer (remember: rated LOC is judged on complexity and quality rather than raw line counts — ask your lecturer for your class's LOC table, and ensure every member authors their own substantive code).</li>
  <li>Automated auditing catches all 15 CourtBook defects in under a second — and writing an equivalent smoke test for your own capstone endpoints prepares you for Iteration 2 review, On-going Assessment 2 (ask your lecturer for your class's schedule), <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-5-quiz">Lesson 3.5 (Chapter 3 Quiz)</a>, and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Chapter 4 (React Frontend)</a>.</li>
</ul>

<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 Web Application Security Risks</span><span class="lc-sub">Official reference for Broken Access Control (IDOR), Cryptographic Failures, Injection, and Security Misconfiguration audited in this lab.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Practical checklist for JWT validation, CORS whitelisting, input validation, rate limiting, and safe HTTP error handling.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">OWASP Password Storage Cheat Sheet</span><span class="lc-sub">Authoritative guidance on bcrypt work factors, the 72-byte input boundary, and salting rules.</span></span>
</a>
<a class="link-card" href="https://jwt.io/introduction" target="_blank" rel="noopener">
  <span class="lc-ico">🎫</span>
  <span class="lc-body"><span class="lc-title">JWT.io — Introduction to JSON Web Tokens (RFC 7519)</span><span class="lc-sub">Visual breakdown of Header, Payload, and Signature explaining why decoding is never verification.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Express Official Guide — Error Handling</span><span class="lc-sub">How Express 5 automatically forwards rejected async promises to your centralized 4-argument error shield.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 3 · Bài 3.4 · Lab &amp; Mốc dự án 3</span>
<h2>Vá một API JWT rò rỉ cùng cụm tiện ích backend dùng chung — rồi đóng gói Mốc dự án 3 cho đề tài của bạn</h2>
<p class="lead">Tách riêng từng bài học, việc nối bcrypt, xoay vòng refresh token, thu hồi phiên khi đăng xuất, CORS, giới hạn tần suất (rate limit), tìm kiếm regex, tải ảnh bằng Multer hay gửi thông báo nghe có vẻ không quá khó — cho tới khi một nhóm 5 người gỡ bỏ đoạn giả lập đăng nhập tạm thời ngay trước buổi review Iteration 2 và để hở cùng lúc 15 lỗ hổng bảo mật. Trong bài Lab + Mốc dự án 3 thực chiến này (bám sát <strong>Buổi 19–30 của FLM</strong>, pha <strong>CONSTRUCTION — Iteration 2</strong>, nối liền phần chuẩn bị xác thực cuối Iteration 1 ở Buổi 11–18, <strong>CLO2, CLO3, CLO4, CLO5</strong> và các câu hỏi kiến tạo <strong>CQ4.3, CQ6.2, CQ7.2, CQ7.3</strong>), bạn sẽ chạy bộ kiểm toán tự động 15 điểm trên API CourtBook còn lỗi của Nhóm G07, tự tay vá sạch mọi lỗ hổng bằng Express 5, rồi đóng gói trọn bộ Mốc dự án 3 cho chính đề tài xuyên suốt bạn đã đăng ký ở Bài 0.7.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d3-4-lab-a1.webp" alt="Minh hoạ hai trụ cột kiểm toán Chương 3 gồm lớp khiên bảo mật API và cụm tiện ích dùng chung đi qua cổng kiểm toán tự động để đóng gói Mốc dự án 3 đạt chuẩn"></p>

<h3>1. Bối cảnh thực chiến: 48 giờ trước buổi review Iteration 2</h3>
<p>Hãy tưởng tượng một nhà ga sân bay quốc tế. Có hai hệ thống chạy ngầm giữ cho hàng nghìn hành khách đi lại an toàn mà không hỗn loạn: thứ nhất là <strong>hệ thống chốt an ninh</strong> (soi hộ chiếu thật hay giả, phân khu theo hạng thẻ lên tàu, đối chiếu thẻ hành lý đúng chủ, hủy thẻ khi khách rời cổng và khóa cổng khi có người dò mã PIN liên tục — đó chính là Bài 3.2); thứ hai là <strong>cụm tiện ích dùng chung của cả nhà ga</strong> (bảng tra cứu chuyến bay không sập khi khách gõ ký tự lạ, máy soi X-quang kiểm tra <em>ruột</em> vali chứ không tin nhãn dán bên ngoài, và loa thông báo vẫn gọi khách lên tàu bình thường ngay cả khi tổng đài SMS gặp trục trặc — đó chính là Bài 3.3). Chỉ cần một cửa ra tàu bỏ qua bước soi chữ ký hộ chiếu hoặc tin nhãn dán ngoài vali, cả nhà ga trượt kiểm định ngay lập tức.</p>
<p>Nối tiếp trực tiếp từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-5-lab">Lab 2 (Bài 2.5)</a>, <strong>Nhóm G07</strong> đang xây dựng <strong>CourtBook</strong> — hệ thống đặt sân cầu lông trong khuôn viên trường trên nền tảng MERN (cố ý <em>không</em> nằm trong 6 đề tài gợi ý của <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a> để minh họa đủ mọi kỹ thuật mà không giải hộ bài của bạn). Cuối Lab 2, Nhóm G07 vẫn tạm dùng header giả lập <code>x-demo-user-id</code> / <code>x-demo-role</code> kèm cảnh báo đỏ chót: sang Chương 3 bắt buộc thay bằng JWT (JSON Web Token — thẻ định danh có chữ ký số) thật. Nay, còn đúng 48 giờ trước <strong>buổi review Iteration 2</strong> (FLM bố trí thiết kế, lập trình, tự kiểm, tích hợp và review Iteration 2 trong Buổi 19–30; lưu ý lịch chấm <strong>On-going Assessment 2</strong> chiếm 20% điểm môn, 45 phút/nhóm thường rơi vào cuối Iteration 2 — hãy hỏi giảng viên lịch OA2 cụ thể của lớp bạn, tách bạch buổi review iteration với buổi chấm điểm OA), Nhóm G07 gộp vội các nhánh Chương 3 lúc nửa đêm. Nhiệm vụ của bạn là chạy bộ kiểm toán tự động 2 trụ cột phủ trọn <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a> và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-3-tinh-nang-chung">Bài 3.3</a>, phơi bày đủ 15 lỗi nặng, vá sạch chúng, rồi áp đúng kỷ luật đó vào đề tài bạn đã đăng ký.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trụ cột 1 · Bài 3.1 &amp; 3.2</span> <span class="lz-t">Khiên bảo mật API &amp; OWASP</span> <span class="lz-d">Băm mật khẩu bằng bcrypt (giới hạn 8–72 byte UTF-8 + băm giả cân bằng thời gian), <code>requireAuth</code> khoá thuật toán <code>HS256</code>, <code>requireRole</code>, chống IDOR (truy cập trái phép tài nguyên người khác), xoay vòng Refresh Token trong cookie <code>HttpOnly</code> + phát hiện tái dùng + thu hồi phiên ở <code>POST /auth/logout</code>, whitelist CORS, rate limit 2 lớp có dọn bộ nhớ, chặn NoSQL <code>$ne</code> và ẩn <code>stack</code> trace.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 2 · Bài 3.3</span> <span class="lz-t">Tiện ích dùng chung (Kiến trúc sạch)</span> <span class="lz-d">Hợp đồng danh sách chuẩn (<code>?q=&amp;status=&amp;sort=&amp;page=&amp;limit=</code>) có <code>escapeRegex</code>, whitelist trường sắp xếp, kẹp trần <code>MAX_LIMIT</code>, chặn HPP (gửi lặp tham số) &amp; cô lập theo vai trò; tải ảnh Multer 2.5 kiểm vai trò, MIME/đuôi, Magic Bytes (chữ ký nhị phân đầu tệp), đổi tên UUID &amp; mã <code>413</code>; thông báo trong app chống IDOR + bộ chuyển đổi gửi thư (Mailer Adapter) chịu lỗi. Tách module sạch có thể được đánh giá cao hơn tùy giảng viên (hỏi giảng viên bảng quy đổi LOC của lớp).</span></div>
</div>

<p>Cần ôn lại nhanh cú pháp nền trước khi kiểm toán? Xem lại bản mở đầu ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-3-1-auth-jwt">Bài 3.1</a>, môn tiên quyết <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302 (Node.js, Express &amp; MongoDB)</a>, hoặc môn bảo mật web <a href="/academy/courses/maw301-modern-web-application-security">MAW301 (Modern Web Application Security)</a>. Muốn đào sâu thêm sau khi qua WDP301, học tiếp <a href="/courses/authentication/learn?lessonSlug=auth-5-7-lab-xoay-vong">Authentication Lab 5 (Lớp refresh token xoay vòng)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-9-7-lab-can">Authentication Lab 9 (Cổng phân quyền duy nhất)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-moc-9">Node.js Mốc 9 (Tự tấn công API rồi bịt lỗ)</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-moc-10">Node.js Mốc 10 (Tải tệp an toàn)</a>.</p>

<h3>2. Yêu cầu bài Lab: 6 việc cần hoàn thành để gia cố backend Iteration 2 cho Nhóm G07</h3>
<p>Trước khi kéo xuống xem lời giải tham khảo ở cuối bài, hãy làm lần lượt 6 checklist sau trên máy bạn (Node.js 22 LTS + Express 5 + <code>bcrypt</code> + <code>jsonwebtoken</code> + <code>cors</code> + <code>multer</code>). Mỗi gạch đầu dòng là đúng một hành vi <strong>đầu vào &rarr; mã lỗi / kết quả mong đợi</strong> để bạn biết chính xác phải viết gì trước:</p>

<p><strong>Thứ tự chạy middleware của một route</strong> — luôn đặt lớp kiểm tra đầu vào và chốt chặn <em>trước</em> khi đụng tới dữ liệu hay ổ đĩa (minh họa cho <code>POST /api/v1/auth/login</code>; tương tự, <code>POST /api/v1/courts/:id/photo</code> đi theo chuỗi <code>requireAuth</code> &rarr; <code>requireRole('STAFF','ADMIN')</code> &rarr; <code>multer</code> limits/MIME &rarr; <code>verifyMagicAndRename</code> &rarr; handler &rarr; <code>errorHandler</code>):</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Vòng ngoài</span> <span class="lz-t">CORS + giới hạn JSON</span> <span class="lz-d"><code>createCorsMiddleware</code> chặn origin lạ (<code>403</code>); <code>express.json({ limit: '16kb' })</code> đọc body an toàn.</span></div>
  <div class="lz-step"><span class="lz-k">2. Kiểm kiểu dữ liệu</span> <span class="lz-t"><code>validateLoginBody</code></span> <span class="lz-d">Từ chối <code>email</code>/<code>password</code> không phải chuỗi (chặn NoSQL <code>{$ne: ""}</code>) bằng <code>400 INVALID_INPUT</code> trước khi đếm rate limit.</span></div>
  <div class="lz-step"><span class="lz-k">3. Chặn dò mật khẩu</span> <span class="lz-t"><code>loginLimiter</code></span> <span class="lz-d">Kiểm tra giỏ theo <code>IP</code> và theo <code>IP:email</code> (có dọn mục hết hạn và giới hạn kích thước); lần sai thứ 6 trả <code>429</code> + <code>Retry-After</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4. Handler chính</span> <span class="lz-t"><code>loginHandler</code></span> <span class="lz-d">Chạy <code>bcrypt.compare</code> cân bằng thời gian, xóa bộ đếm cặp khi đúng, cấp JWT <code>HS256</code> + cookie refresh <code>HttpOnly</code>.</span></div>
  <div class="lz-step"><span class="lz-k">5. Khiên bắt lỗi</span> <span class="lz-t"><code>errorHandler</code></span> <span class="lz-d">Ánh xạ <code>AppError</code>, <code>MulterError</code> (<code>413</code>) và lỗi hệ thống (<code>500</code> ẩn sạch <code>err.stack</code> ở production).</span></div>
</div>

<ol>
  <li><strong>Việc 1 — Đăng ký, băm mật khẩu &amp; kiểm tra đầu vào đăng nhập (Bài 3.2 — Lỗi #1 &amp; #2):</strong>
    <ul>
      <li>Mật khẩu mẫu &amp; mật khẩu đăng ký mới &rarr; băm bất đồng bộ bằng <code>bcrypt</code> (cost 10), không bao giờ lưu chữ thô.</li>
      <li>Mật khẩu ngắn hơn 8 hoặc dài hơn 72 byte UTF-8 (<code>Buffer.byteLength</code>) &rarr; <code>400 INVALID_PASSWORD_LENGTH</code>.</li>
      <li><code>POST /api/v1/auth/register</code> gửi kèm <code>{ "role": "ADMIN" }</code> &rarr; bỏ qua <code>role</code> từ client (chặn Mass Assignment — gán đè trường nhạy cảm), trả <code>201</code> với <code>role: 'PLAYER'</code>.</li>
      <li><code>POST /api/v1/auth/login</code> gửi <code>{ "email": { "$ne": "" } }</code> &rarr; <code>400 INVALID_INPUT</code> (chặn toán tử NoSQL).</li>
      <li>Đăng nhập email không tồn tại &rarr; vẫn chạy <code>bcrypt.compare</code> với <code>dummyHash</code> dựng sẵn trước khi trả <code>401 INVALID_CREDENTIALS</code> (cân bằng thời gian phản hồi).</li>
    </ul>
  </li>
  <li><strong>Việc 2 — Thay <code>jwt.decode()</code> bằng <code>requireAuth</code>, <code>requireRole</code> &amp; Anti-IDOR (Bài 3.2 — Lỗi #3, #4, #5):</strong>
    <ul>
      <li>Route bảo vệ thiếu token, sai chữ ký, hoặc hết hạn &rarr; đều trả <code>401</code> qua <code>jwt.verify(token, secret, { algorithms: ['HS256'] })</code> (tuyệt đối không dùng <code>jwt.decode()</code>).</li>
      <li><code>PLAYER</code> gọi <code>PATCH /api/v1/bookings/:id/confirm</code> &rarr; <code>403 FORBIDDEN_ROLE</code> qua <code>requireRole('STAFF', 'ADMIN')</code>.</li>
      <li><code>PLAYER</code> An gọi <code>GET /api/v1/bookings/bk-3</code> hoặc <code>PATCH /api/v1/bookings/bk-3/cancel</code> (đơn của Bình) &rarr; <code>403 FORBIDDEN_OWNER</code>.</li>
    </ul>
  </li>
  <li><strong>Việc 3 — Refresh Rotation, Đăng xuất, CORS, Rate Limit &amp; ẩn stack <code>500</code> (Bài 3.2 — Lỗi #6, #7, #8, #9):</strong>
    <ul>
      <li><code>POST /api/v1/auth/login</code> &rarr; cấp refresh token ngẫu nhiên 32 byte trong cookie <code>HttpOnly; SameSite=Lax; Path=/api/v1/auth</code>; server chỉ lưu bản băm SHA-256.</li>
      <li><code>POST /api/v1/auth/refresh</code> dùng lại cookie cũ đã xoay vòng &rarr; <code>401 REFRESH_REUSE_DETECTED</code> và thu hồi toàn bộ <code>familyId</code> (token mới cũng nhận <code>401</code>).</li>
      <li><code>POST /api/v1/auth/logout</code> gửi kèm cookie phiên &rarr; đánh dấu <code>revoked</code> cho cả <code>familyId</code>, xóa cookie đúng cùng <code>Path=/api/v1/auth; Max-Age=0</code>, gọi lại <code>/refresh</code> nhận <code>401</code>.</li>
      <li>Request mang <code>Origin: https://evil.example</code> &rarr; <code>403 CORS_ORIGIN_DENIED</code> và không trả header <code>Access-Control-Allow-Origin</code>; origin trong whitelist được bật <code>credentials: true</code>.</li>
      <li>Đăng nhập sai lần thứ 6 &rarr; <code>429 RATE_LIMITED</code> + header <code>Retry-After</code> nhờ bộ đếm 2 lớp (<code>IP</code> và <code>IP:email</code>) có quét xóa mục hết hạn định kỳ và giới hạn số mục trong <code>Map</code>. Chỉ bật <code>trust proxy</code> qua biến môi trường khi thực sự chạy sau reverse proxy như nginx.</li>
      <li>Lỗi chưa bắt (<code>GET /api/v1/debug-crash</code>) ở production &rarr; <code>500 INTERNAL_SERVER_ERROR</code>, không lộ <code>err.stack</code> hay thông điệp nội bộ.</li>
    </ul>
  </li>
  <li><strong>Việc 4 — Bộ lọc danh sách dùng chung &amp; cô lập theo vai trò (Bài 3.3 — Lỗi #10 &amp; #11):</strong>
    <ul>
      <li><code>GET /api/v1/bookings?q=San%20A1%20(VIP</code> bằng tài khoản <code>PLAYER</code> An &rarr; <code>200</code> (không sập regex nhờ <code>escapeRegex</code>) và chỉ trả đơn của chính An.</li>
      <li><code>?sort=passwordHash</code> &rarr; <code>400 INVALID_SORT_FIELD</code> (chỉ nhận trường trong whitelist + ghép khóa phụ <code>_id</code>).</li>
      <li><code>?limit=999</code> &rarr; kẹp trần còn <code>limit &le; 50</code>; tham số lặp <code>?page=1&amp;page=2</code> (HPP — HTTP Parameter Pollution) &rarr; <code>400 INVALID_QUERY_PARAM</code>.</li>
    </ul>
  </li>
  <li><strong>Việc 5 — Upload ảnh sân Multer 2.5 qua 4 lớp phòng thủ (Bài 3.3 — Lỗi #12, #13, #14):</strong>
    <ul>
      <li><code>PLAYER</code> gọi <code>POST /api/v1/courts/:id/photo</code> &rarr; <code>403 FORBIDDEN_ROLE</code>.</li>
      <li>Tải lên <code>.pdf</code> hoặc <code>.svg</code> (nguy cơ chèn mã độc XSS lưu trữ) &rarr; <code>400 INVALID_FILE_TYPE</code> qua bộ lọc MIME + đuôi tệp.</li>
      <li>Tải lên <code>fake.png</code> có ruột là <code>&lt;script&gt;</code> &rarr; <code>400 INVALID_FILE_SIGNATURE</code> qua bước soi chữ ký nhị phân <strong>Magic Bytes</strong>.</li>
      <li>Tải lên PNG thật tên <code>../../evil-court.png</code> &rarr; <code>201</code> với tên mới <code>court-&lt;uuid&gt;.png</code>; tệp vượt dung lượng &rarr; <code>413 FILE_TOO_LARGE</code>.</li>
    </ul>
  </li>
  <li><strong>Việc 6 — Thông báo + Mailer Adapter chịu lỗi &amp; đạt xanh 15/15 (Bài 3.3 — Lỗi #15):</strong>
    <ul>
      <li><code>STAFF</code> xác nhận <code>bk-1</code> khi máy chủ gửi thư <strong>SMTP</strong> (Simple Mail Transfer Protocol — giao thức gửi email) giả lập bị lỗi &rarr; vẫn lưu thông báo trong app, ghi log lỗi nội bộ trong <code>try/catch</code> và trả <code>200</code> với <code>meta.emailSent === false</code>.</li>
      <li><code>PLAYER</code> An gọi <code>PATCH /api/v1/notifications/notif-seed-binh/read</code> &rarr; <code>403 FORBIDDEN_OWNER</code>.</li>
      <li>Chạy bộ kiểm toán CourtBook in ra <code>Dat: 15 | Loi nang: 0</code> (hoặc <code>Passed: 15 | Failed: 0</code> trên bản chạy máy cá nhân).</li>
    </ul>
  </li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng <code>jwt.decode()</code> thay cho <code>jwt.verify()</code> (hoặc để lại khóa bí mật dự phòng và header giả lập của Chương 2 trong repo).</strong> Dưới áp lực hạn nộp trước buổi review Iteration 2, có nhóm sinh viên đổi sang <code>jwt.decode(token)</code> chỉ vì "gọi verify lúc test cứ báo lỗi", hoặc vẫn giữ <code>process.env.JWT_SECRET || '123456'</code> hay header tạm <code>x-demo-role</code>. Hãy nhớ: <code>jwt.decode()</code> chỉ giải mã Base64URL phần payload mà KHÔNG kiểm tra chữ ký số lẫn thời hạn <code>exp</code>! Bất kỳ kẻ tấn công nào cũng có thể tự dựng <code>{ "sub": "u-staff", "role": "ADMIN" }</code> trên jwt.io rồi đi thẳng vào mọi API quản trị. Luôn gọi <code>jwt.verify(token, secret, { algorithms: ['HS256'] })</code>, cho server dừng ngay lúc khởi động nếu thiếu <code>JWT_SECRET</code>, và xóa sạch mọi header giả lập trước khi merge.</p></div>

<h3>3. Mã khởi đầu &amp; chạy bộ kiểm toán thấy 15 lỗi đỏ ngay trên máy</h3>
<p>Toàn bộ mã để bạn chạy thật bài lab này trên máy cá nhân đều được in ĐẦY ĐỦ ngay dưới đây — không thiếu tệp phụ ẩn nào. Hãy tạo thư mục <code>lab3-courtbook/</code>, chạy <code>npm init -y</code>, thêm <code>"type": "module"</code> vào <code>package.json</code>, rồi cài gói: <code>npm install express bcrypt jsonwebtoken cors multer</code>. Lưu hai tệp <code>app.loi.mjs</code> và <code>audit-local.mjs</code> bên dưới rồi chạy <code>node audit-local.mjs</code>. Kịch bản này tự mở Express trên một cổng tạm của <code>127.0.0.1</code>, bắn đủ 15 request HTTP + multipart thật bằng <code>fetch</code> và <code>FormData</code> có sẵn trong Node 22, rồi tự đóng server. (Trong môi trường kiểm chứng tự động của khóa học, đúng 15 phép kiểm này chạy trong tiến trình qua <code>chapter3-auditor.mjs</code> không mở cổng mạng và in ra bản log thật ngay bên dưới.)</p>

<p><strong>Tệp khởi đầu 1 — <code>app.loi.mjs</code> (đầy đủ mã backend rò rỉ 15 lỗi, chạy được ngay):</strong></p>
<pre><code class="language-javascript">import express from 'express';
import jwt from 'jsonwebtoken';
import multer from 'multer';

export function createBrokenChapter3App({ jwtSecret = 'dev-secret-courtbook-g07', mailer = null } = {}) {
  const app = express();
  app.use(express.json());

  // BUG 7: Reflects any Origin with credentials=true (allows evil.example!)
  app.use((req, res, next) =&gt; {
    if (req.headers.origin) {
      res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
    }
    next();
  });

  // BUG 1: Plaintext passwords stored directly!
  const users = [
    { id: 'u-an', name: 'Nguyen Van An', email: 'an.nv@example.com', password: 'AnCourt@2026', role: 'PLAYER' },
    { id: 'u-binh', name: 'Tran Thi Binh', email: 'binh.tt@example.com', password: 'BinhCourt@2026', role: 'PLAYER' },
    { id: 'u-staff', name: 'Le Minh Quan', email: 'minh.st@example.com', password: 'StaffCourt@2026', role: 'STAFF' }
  ];

  const bookings = [
    { id: 'bk-1', playerId: 'u-an', courtId: 'c1', courtName: 'San A1 (VIP)', date: '2026-10-15', slotStart: '18:00', status: 'PENDING', createdAt: '2026-10-10T08:00:00.000Z' },
    { id: 'bk-2', playerId: 'u-an', courtId: 'c2', courtName: 'San A2 (Thuong)', date: '2026-10-16', slotStart: '19:00', status: 'CONFIRMED', createdAt: '2026-10-10T09:00:00.000Z' },
    { id: 'bk-3', playerId: 'u-binh', courtId: 'c1', courtName: 'San A1 (VIP)', date: '2026-10-15', slotStart: '20:00', status: 'PENDING', createdAt: '2026-10-10T10:00:00.000Z' }
  ];

  const notifications = [
    { id: 'notif-seed-binh', userId: 'u-binh', type: 'BOOKING_CREATED', title: 'Don bk-3 da tao', message: 'Cho xac nhan san A1', isRead: false, createdAt: '2026-10-10T10:00:05.000Z' }
  ];

  const activeRefreshTokens = new Set();

  // BUG 3: Uses jwt.decode() instead of jwt.verify() -&gt; forged &amp; expired tokens pass!
  function brokenAuth(req, res, next) {
    const raw = (req.headers.authorization || '').replace('Bearer ', '').trim();
    if (!raw) return res.status(401).json({ message: 'Missing token' });
    const decoded = jwt.decode(raw);
    if (!decoded || !decoded.sub) return res.status(401).json({ message: 'Bad token' });
    req.user = { id: decoded.sub, role: decoded.role };
    return next();
  }

  // BUG 1: Plaintext password + Mass Assignment accepts req.body.role ('ADMIN')!
  app.post('/api/v1/auth/register', (req, res) =&gt; {
    const { name, email, password, role } = req.body || {};
    const newUser = {
      id: &#96;u-&#36;{users.length + 1}&#96;,
      name: name || 'New Player',
      email,
      password,
      role: role || 'PLAYER'
    };
    users.push(newUser);
    return res.status(201).json({ success: true, data: { id: newUser.id, email: newUser.email, role: newUser.role } });
  });

  // BUG 2 &amp; BUG 8: No type check (NoSQL $ne bypass) + no rate limiter + non-HttpOnly cookie
  app.post('/api/v1/auth/login', (req, res) =&gt; {
    const { email, password } = req.body || {};
    let user;
    if (email &amp;&amp; typeof email === 'object' &amp;&amp; '$ne' in email) {
      user = users.find((u) =&gt; u.email !== email.$ne);
    } else {
      user = users.find((u) =&gt; u.email === email &amp;&amp; u.password === password);
    }
    if (!user) return res.status(401).json({ success: false, error: { code: 'INVALID_CREDENTIALS', message: 'Sai tai khoan hoac mat khau.' } });

    const accessToken = jwt.sign({ sub: user.id, role: user.role }, jwtSecret, { expiresIn: '15m' });
    const refreshToken = &#96;plain-refresh-&#36;{user.id}&#96;;
    activeRefreshTokens.add(refreshToken);
    // BUG 6: Missing HttpOnly &amp; SameSite flags
    res.setHeader('Set-Cookie', &#96;refreshToken=&#36;{refreshToken}; Path=/&#96;);
    return res.status(200).json({ success: true, data: { accessToken, user: { id: user.id, role: user.role } } });
  });

  // BUG 6: Reuses the same refresh token forever without rotation or reuse revocation
  app.post('/api/v1/auth/refresh', (req, res) =&gt; {
    const cookie = String(req.headers.cookie || '');
    const match = cookie.match(/refreshToken=([^;]+)/);
    const token = match ? match[1] : '';
    if (!activeRefreshTokens.has(token)) {
      return res.status(401).json({ success: false, error: { code: 'INVALID_REFRESH', message: 'Invalid refresh token' } });
    }
    const uid = token.replace('plain-refresh-', '');
    const user = users.find((u) =&gt; u.id === uid);
    const accessToken = jwt.sign({ sub: user.id, role: user.role }, jwtSecret, { expiresIn: '15m' });
    return res.status(200).json({ success: true, data: { accessToken } });
  });

  // BUG 7: Logout forgets to revoke server session and clears wrong cookie Path
  app.post('/api/v1/auth/logout', (_req, res) =&gt; {
    res.setHeader('Set-Cookie', 'refreshToken=; Path=/; Max-Age=0');
    return res.status(200).json({ success: true, data: { loggedOut: true } });
  });

  // BUG 9 &amp; BUG 10: Unescaped RegExp (crashes on "San (VIP"), no role scope, no sort whitelist, no limit cap
  app.get('/api/v1/bookings', brokenAuth, (req, res) =&gt; {
    let items = [...bookings];
    if (req.query.q) {
      const re = new RegExp(String(req.query.q), 'i');
      items = items.filter((b) =&gt; re.test(b.courtName));
    }
    const limit = Number(req.query.limit || 10);
    return res.status(200).json({
      success: true,
      data: items.slice(0, limit),
      meta: { page: Number(req.query.page || 1), limit, total: items.length, sort: req.query.sort || '-createdAt' }
    });
  });

  // BUG 5: IDOR — returns any booking without checking owner
  app.get('/api/v1/bookings/:id', brokenAuth, (req, res) =&gt; {
    const found = bookings.find((b) =&gt; b.id === req.params.id);
    if (!found) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Khong tim thay.' } });
    return res.status(200).json({ success: true, data: found });
  });

  // BUG 4 &amp; BUG 14: Missing requireRole('STAFF','ADMIN') + awaits mailer without try/catch (crashes 500 on SMTP fail)
  app.patch('/api/v1/bookings/:id/confirm', brokenAuth, async (req, res) =&gt; {
    const found = bookings.find((b) =&gt; b.id === req.params.id);
    if (!found) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Khong tim thay.' } });
    found.status = 'CONFIRMED';
    if (mailer) {
      await mailer.send({ to: 'an.nv@example.com', subject: 'Confirm', text: 'OK' });
    }
    return res.status(200).json({ success: true, data: found });
  });

  // BUG 5: IDOR — any logged-in user can cancel anyone's booking
  app.patch('/api/v1/bookings/:id/cancel', brokenAuth, (req, res) =&gt; {
    const found = bookings.find((b) =&gt; b.id === req.params.id);
    if (!found) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Khong tim thay.' } });
    found.status = 'CANCELLED';
    return res.status(200).json({ success: true, data: found });
  });

  // BUG 11, 12, 13: No role check, no limits, no MIME/ext filter, no Magic Bytes, keeps originalname!
  const unsafeUpload = multer({ storage: multer.memoryStorage() });
  app.post('/api/v1/courts/:id/photo', brokenAuth, unsafeUpload.single('photo'), (req, res) =&gt; {
    if (!req.file) return res.status(400).json({ success: false, error: { code: 'NO_FILE', message: 'No file' } });
    return res.status(201).json({
      success: true,
      data: { courtId: req.params.id, storedName: req.file.originalname, size: req.file.size }
    });
  });

  // BUG 14: IDOR on notification mark-as-read
  app.patch('/api/v1/notifications/:id/read', brokenAuth, (req, res) =&gt; {
    const notif = notifications.find((n) =&gt; n.id === req.params.id);
    if (!notif) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Not found' } });
    notif.isRead = true;
    return res.status(200).json({ success: true, data: notif });
  });

  app.get('/api/v1/debug-crash', async () =&gt; {
    throw new Error('SECRET_MONGO_URI_LEAK_SIMULATED');
  });

  // BUG 8: Leaks err.stack directly to clients!
  app.use((err, _req, res, _next) =&gt; {
    return res.status(500).json({ success: false, message: err.message, stack: err.stack });
  });

  return { app, users, bookings, notifications };
}</code></pre>

<p><strong>Tệp khởi đầu 2 — <code>audit-local.mjs</code> (bộ kiểm toán 15 điểm chạy độc lập bằng <code>fetch</code> của Node 22 trên máy bạn, không cần công cụ ngoài):</strong></p>
<pre><code class="language-javascript">// audit-local.mjs — Bo kiem toan 15 diem tu chay tren may hoc vien bang Node 22 fetch (khong can cong-cu/goi-app.mjs)
// Chay ban loi:   node audit-local.mjs
// Chay ban chuan: node audit-local.mjs --fixed
import jwt from 'jsonwebtoken';
import { createBrokenChapter3App } from './app.loi.mjs';

function createLocalMockMailer() {
  const outbox = [];
  let failNext = false;
  return {
    outbox,
    setFailNext(flag) { failNext = Boolean(flag); },
    async send({ to, subject, text }) {
      if (failNext) { failNext = false; throw new Error('SMTP_CONNECTION_TIMEOUT_SIMULATED'); }
      const entry = { id: &#96;mail-&#36;{outbox.length + 1}&#96;, to, subject, text };
      outbox.push(entry);
      return entry;
    }
  };
}

async function req(baseUrl, path, { method = 'GET', headers = {}, body } = {}) {
  const init = { method, headers: { ...headers } };
  if (body instanceof FormData) {
    init.body = body;
  } else if (body !== undefined) {
    init.headers['content-type'] = 'application/json';
    init.body = JSON.stringify(body);
  }
  const res = await fetch(&#96;&#36;{baseUrl}&#36;{path}&#96;, init);
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, headers: res.headers, text, body: json };
}

function cookiePair(setCookie) {
  return String(setCookie || '').split(';')[0];
}

const useFixed = process.argv.includes('--fixed');
const jwtSecret = useFixed
  ? 'demo-only-32-byte-secret-courtbook-g07-2026'
  : 'dev-secret-courtbook-g07';
const mailer = createLocalMockMailer();

let app, users;
if (useFixed) {
  const { createHardenedChapter3App } = await import('./app.chuan.mjs');
  ({ app, users } = await createHardenedChapter3App({
    jwtSecret,
    allowedOrigins: ['http://localhost:5173', 'https://courtbook.example.com'],
    maxPhotoBytes: 2048,
    isProd: true,
    mailer,
    logger: { error() {} }
  }));
} else {
  ({ app, users } = createBrokenChapter3App({ jwtSecret, mailer }));
}

const server = await new Promise((resolve) =&gt; {
  const s = app.listen(0, '127.0.0.1', () =&gt; resolve(s));
});
const baseUrl = &#96;http://127.0.0.1:&#36;{server.address().port}&#96;;
const checks = [];
const record = (code, passed, detail) =&gt; checks.push({ code, passed, detail });

try {
  // 1. bcrypt + block Mass Assignment on /register
  const reg = await req(baseUrl, '/api/v1/auth/register', {
    method: 'POST',
    body: { name: 'Mallory', email: 'mallory@example.com', password: 'StrongPassword@1', role: 'ADMIN' }
  });
  const seedBcrypt = users.every((u) =&gt; typeof u.passwordHash === 'string' &amp;&amp; /^&#92;$2[ab]&#92;$10&#92;$/.test(u.passwordHash) &amp;&amp; !u.password);
  record('3.2-PLAINTEXT-PW', seedBcrypt &amp;&amp; reg.status === 201 &amp;&amp; reg.body?.data?.role === 'PLAYER', &#96;seedBcrypt=&#36;{seedBcrypt}, regRole=&#36;{reg.body?.data?.role}&#96;);

  // 2. NoSQL $ne on /login
  const nosql = await req(baseUrl, '/api/v1/auth/login', { method: 'POST', body: { email: { $ne: '' }, password: 'x' } });
  record('3.2-NOSQL-LOGIN', nosql.status === 400 &amp;&amp; nosql.body?.error?.code === 'INVALID_INPUT', &#96;status=&#36;{nosql.status}&#96;);

  // Login real users
  const loginAn = await req(baseUrl, '/api/v1/auth/login', { method: 'POST', body: { email: 'an.nv@example.com', password: 'AnCourt@2026' } });
  const loginStaff = await req(baseUrl, '/api/v1/auth/login', { method: 'POST', body: { email: 'minh.st@example.com', password: 'StaffCourt@2026' } });
  const anToken = loginAn.body?.data?.accessToken || '';
  const staffToken = loginStaff.body?.data?.accessToken || '';
  const anSetCookie = loginAn.headers.get('set-cookie') || '';
  const anCookie1 = cookiePair(anSetCookie);

  // 3. JWT verify (missing / forged / expired)
  const noTok = await req(baseUrl, '/api/v1/bookings');
  const forged = jwt.sign({ sub: 'u-staff', role: 'ADMIN' }, 'wrong-attacker-secret-key-9999', { algorithm: 'HS256' });
  const forgedRes = await req(baseUrl, '/api/v1/bookings', { headers: { authorization: &#96;Bearer &#36;{forged}&#96; } });
  const expired = jwt.sign({ sub: 'u-an', role: 'PLAYER', exp: Math.floor(Date.now() / 1000) - 60 }, jwtSecret, { algorithm: 'HS256' });
  const expiredRes = await req(baseUrl, '/api/v1/bookings', { headers: { authorization: &#96;Bearer &#36;{expired}&#96; } });
  record('3.2-JWT-ALGO-SECRET', noTok.status === 401 &amp;&amp; forgedRes.status === 401 &amp;&amp; expiredRes.status === 401, &#96;noTok=&#36;{noTok.status}, forged=&#36;{forgedRes.status}, expired=&#36;{expiredRes.status}&#96;);

  // 4. Role guard
  const playerConfirm = await req(baseUrl, '/api/v1/bookings/bk-1/confirm', { method: 'PATCH', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  record('3.2-ROLE-GUARD', playerConfirm.status === 403 &amp;&amp; playerConfirm.body?.error?.code === 'FORBIDDEN_ROLE', &#96;status=&#36;{playerConfirm.status}&#96;);

  // 5. Anti-IDOR on bookings
  const idorRead = await req(baseUrl, '/api/v1/bookings/bk-3', { headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  const idorCancel = await req(baseUrl, '/api/v1/bookings/bk-3/cancel', { method: 'PATCH', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  record('3.2-IDOR-BOOKING', idorRead.status === 403 &amp;&amp; idorCancel.status === 403, &#96;read=&#36;{idorRead.status}, cancel=&#36;{idorCancel.status}&#96;);

  // 6. Refresh rotation + reuse detection
  const hasFlags = /httponly/i.test(anSetCookie) &amp;&amp; /samesite=lax/i.test(anSetCookie);
  const ref1 = await req(baseUrl, '/api/v1/auth/refresh', { method: 'POST', headers: { cookie: anCookie1 } });
  const anCookie2 = cookiePair(ref1.headers.get('set-cookie'));
  const reuseOld = await req(baseUrl, '/api/v1/auth/refresh', { method: 'POST', headers: { cookie: anCookie1 } });
  const afterRevoke = await req(baseUrl, '/api/v1/auth/refresh', { method: 'POST', headers: { cookie: anCookie2 } });
  record('3.2-REFRESH-ROTATION', hasFlags &amp;&amp; ref1.status === 200 &amp;&amp; Boolean(anCookie2) &amp;&amp; anCookie2 !== anCookie1 &amp;&amp; reuseOld.status === 401 &amp;&amp; afterRevoke.status === 401, &#96;flags=&#36;{hasFlags}, reuse=&#36;{reuseOld.status}, after=&#36;{afterRevoke.status}&#96;);

  // 7. Logout revokes familyId &amp; clears cookie with matching Path
  const loginAn2 = await req(baseUrl, '/api/v1/auth/login', { method: 'POST', body: { email: 'an.nv@example.com', password: 'AnCourt@2026' } });
  const c1 = cookiePair(loginAn2.headers.get('set-cookie'));
  const rRot = await req(baseUrl, '/api/v1/auth/refresh', { method: 'POST', headers: { cookie: c1 } });
  const c2 = cookiePair(rRot.headers.get('set-cookie')) || c1;
  const logoutRes = await req(baseUrl, '/api/v1/auth/logout', { method: 'POST', headers: { cookie: c2 } });
  const clearHdr = logoutRes.headers.get('set-cookie') || '';
  const samePath = /max-age=0/i.test(clearHdr) &amp;&amp; /path=&#92;/api&#92;/v1&#92;/auth/i.test(clearHdr);
  const afterLogout2 = await req(baseUrl, '/api/v1/auth/refresh', { method: 'POST', headers: { cookie: c2 } });
  const afterLogout1 = await req(baseUrl, '/api/v1/auth/refresh', { method: 'POST', headers: { cookie: c1 } });
  record('3.2-LOGOUT-REVOKE', logoutRes.status === 200 &amp;&amp; samePath &amp;&amp; afterLogout2.status === 401 &amp;&amp; afterLogout1.status === 401, &#96;samePath=&#36;{samePath}, afterLogout=&#36;{afterLogout2.status}&#96;);

  // 8. CORS whitelist
  const corsGood = await req(baseUrl, '/api/v1/bookings', { headers: { origin: 'http://localhost:5173', authorization: &#96;Bearer &#36;{anToken}&#96; } });
  const corsEvil = await req(baseUrl, '/api/v1/bookings', { headers: { origin: 'https://evil.example', authorization: &#96;Bearer &#36;{anToken}&#96; } });
  record('3.2-CORS-WILDCARD', corsGood.headers.get('access-control-allow-origin') === 'http://localhost:5173' &amp;&amp; corsGood.headers.get('access-control-allow-credentials') === 'true' &amp;&amp; corsEvil.status === 403 &amp;&amp; !corsEvil.headers.get('access-control-allow-origin'), &#96;evilStatus=&#36;{corsEvil.status}&#96;);

  // 9. 2-layer Rate Limit + hide stack on 500
  let sixth = null;
  for (let i = 1; i &lt;= 6; i += 1) {
    sixth = await req(baseUrl, '/api/v1/auth/login', { method: 'POST', body: { email: 'binh.tt@example.com', password: &#96;Wrong#&#36;{i}&#96; } });
  }
  const crash = await req(baseUrl, '/api/v1/debug-crash');
  const stackHidden = crash.status === 500 &amp;&amp; !crash.body?.stack &amp;&amp; !crash.body?.error?.stack &amp;&amp; !crash.text.includes('SECRET_MONGO_URI');
  record('3.2-RATELIMIT-STACK', sixth.status === 429 &amp;&amp; Boolean(sixth.headers.get('retry-after')) &amp;&amp; stackHidden, &#96;lan6=&#36;{sixth.status}, stackHidden=&#36;{stackHidden}&#96;);

  // 10. escapeRegex + PLAYER scoping
  const qSpec = await req(baseUrl, '/api/v1/bookings?q=San%20A1%20(VIP', { headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  record('3.3-QUERY-REGEX-CRASH', qSpec.status === 200 &amp;&amp; qSpec.body?.data?.length === 1 &amp;&amp; qSpec.body.data.every((b) =&gt; b.playerId === 'u-an'), &#96;status=&#36;{qSpec.status}, count=&#36;{qSpec.body?.data?.length}&#96;);

  // 11. sort whitelist + limit cap + HPP
  const badSort = await req(baseUrl, '/api/v1/bookings?sort=passwordHash', { headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  const bigLim = await req(baseUrl, '/api/v1/bookings?limit=999', { headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  const hpp = await req(baseUrl, '/api/v1/bookings?page=1&amp;page=2', { headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  record('3.3-SORT-WHITELIST', badSort.status === 400 &amp;&amp; bigLim.status === 200 &amp;&amp; bigLim.body?.meta?.limit &lt;= 50 &amp;&amp; hpp.status === 400, &#96;badSort=&#36;{badSort.status}, limit=&#36;{bigLim.body?.meta?.limit}, hpp=&#36;{hpp.status}&#96;);

  // Helper for multipart uploads via built-in FormData + Blob
  async function uploadPhoto(token, filename, mime, bytes) {
    const fd = new FormData();
    fd.append('photo', new Blob([bytes], { type: mime }), filename);
    return req(baseUrl, '/api/v1/courts/c1/photo', { method: 'POST', headers: { authorization: &#96;Bearer &#36;{token}&#96; }, body: fd });
  }
  const validPng = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(32, 0x42)]);

  // 12. Upload role + PDF/SVG block
  const upPdf = await uploadPhoto(staffToken, 'rules.pdf', 'application/pdf', Buffer.from('%PDF-1.7 sample'));
  const upSvg = await uploadPhoto(staffToken, 'xss.svg', 'image/svg+xml', Buffer.from('&lt;svg onload="alert(1)"&gt;&lt;/svg&gt;'));
  const upPlayer = await uploadPhoto(anToken, 'court.png', 'image/png', validPng);
  record('3.3-UPLOAD-MIME-EXT', upPdf.status === 400 &amp;&amp; upSvg.status === 400 &amp;&amp; upPlayer.status === 403, &#96;pdf=&#36;{upPdf.status}, svg=&#36;{upSvg.status}, player=&#36;{upPlayer.status}&#96;);

  // 13. Magic Bytes + UUID rename
  const upSpoof = await uploadPhoto(staffToken, 'fake.png', 'image/png', Buffer.from('&lt;script&gt;alert("xss")&lt;/script&gt;'));
  const upOk = await uploadPhoto(staffToken, '../../evil-court.png', 'image/png', validPng);
  const stored = String(upOk.body?.data?.storedName || '');
  record('3.3-UPLOAD-MAGIC-PATH', upSpoof.status === 400 &amp;&amp; upOk.status === 201 &amp;&amp; /^court-[0-9a-f-]{36}&#92;.png$/.test(stored), &#96;spoof=&#36;{upSpoof.status}, stored=&#36;{stored}&#96;);

  // 14. Upload size limit (413)
  const hugePng = Buffer.concat([validPng, Buffer.alloc(3000, 0x43)]);
  const upHuge = await uploadPhoto(staffToken, 'huge.png', 'image/png', hugePng);
  record('3.3-UPLOAD-SIZE', upHuge.status === 413 &amp;&amp; upHuge.body?.error?.code === 'FILE_TOO_LARGE', &#96;status=&#36;{upHuge.status}&#96;);

  // 15. Notification + resilient SMTP + notification Anti-IDOR
  mailer.setFailNext(true);
  const conf = await req(baseUrl, '/api/v1/bookings/bk-1/confirm', { method: 'PATCH', headers: { authorization: &#96;Bearer &#36;{staffToken}&#96; } });
  const nIdor = await req(baseUrl, '/api/v1/notifications/notif-seed-binh/read', { method: 'PATCH', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  record('3.3-NOTIF-IDOR-MAILER', conf.status === 200 &amp;&amp; Boolean(conf.body?.meta?.notificationId) &amp;&amp; conf.body?.meta?.emailSent === false &amp;&amp; nIdor.status === 403, &#96;confirm=&#36;{conf.status}, notifIdor=&#36;{nIdor.status}&#96;);
} finally {
  server.close();
}

const passed = checks.filter((c) =&gt; c.passed).length;
console.log(&#96;=== LOCAL FETCH AUDIT (&#36;{useFixed ? 'FIXED' : 'BROKEN'}) ===&#96;);
console.log(&#96;Total: &#36;{checks.length} | Passed: &#36;{passed} | Failed: &#36;{checks.length - passed}&#96;);
checks.forEach((c, i) =&gt; console.log(&#96;  &#36;{i + 1}. [&#36;{c.passed ? 'PASS' : 'FAIL'}] [&#36;{c.code}] &#36;{c.detail}&#96;));</code></pre>

<p>Kết quả chạy thật bộ kiểm toán 15 điểm trên bản khởi đầu còn lỗi của Nhóm G07 (<code>node chay/wdp301-d3-4-lab/01-kiem-toan-ban-loi.mjs</code>; chạy <code>node audit-local.mjs</code> trên máy bạn sẽ thấy đúng 15 lỗi tương ứng):</p>
<div class="out">=== KIEM TOAN CHUONG 3 — BAN KHOI DAU (CON LOI) ===
Du an: G07 — CourtBook | Iteration 2 (B19-B30) — Bao mat API &amp; Tinh nang chung
Tong so kiem tra: 15 | Dat: 0 | Loi nang: 15

--- CHI TIET 15 HANG MUC KIEM TOAN ---
  1. [FAIL] [3.2-PLAINTEXT-PW] Luu mat khau tho hoac /register chap nhan role=ADMIN (seedBcrypt=false, regRole=ADMIN).
  2. [FAIL] [3.2-NOSQL-LOGIN] Lo hong NoSQL Injection: /login voi {$ne: ""} tra HTTP 200 thay vi 400.
  3. [FAIL] [3.2-JWT-ALGO-SECRET] Loi xac minh JWT (noTok=401, forged=200, expired=200) — nghi ngo dung jwt.decode().
  4. [FAIL] [3.2-ROLE-GUARD] Thieu requireRole: PLAYER tu xac nhan don bk-1 tra HTTP 200 thay vi 403.
  5. [FAIL] [3.2-IDOR-BOOKING] Lo hong IDOR: An xem bk-3 (200) va huy bk-3 (200) cua Binh khong bi chan 403.
  6. [FAIL] [3.2-REFRESH-ROTATION] Refresh token chua an toan (httpOnly=false, ref1=200, reuseOld=200, afterRevoke=401).
  7. [FAIL] [3.2-LOGOUT-REVOKE] Logout chua thu hoi phien hoac sai Path cookie (status=200, samePath=false, refreshAfterLogout=200).
  8. [FAIL] [3.2-CORS-WILDCARD] Loi cau hinh CORS: evil.example tra HTTP 200, ACAO=https://evil.example.
  9. [FAIL] [3.2-RATELIMIT-STACK] Thieu rate limit hoac lo stack trace (lan6=401, retryAfter=none, stackHidden=false).
  10. [FAIL] [3.3-QUERY-REGEX-CRASH] Loi tim kiem/co lap: ?q=San A1 (VIP tra HTTP 500, count=undefined.
  11. [FAIL] [3.3-SORT-WHITELIST] Thieu kiem soat query (badSort=200, limit=999, hpp=200).
  12. [FAIL] [3.3-UPLOAD-MIME-EXT] Loi phan quyen/loai tep upload (pdf=201, svg=201, player=201).
  13. [FAIL] [3.3-UPLOAD-MAGIC-PATH] Loi Magic Bytes/Path Traversal (spoof=201, storedName=evil-court.png).
  14. [FAIL] [3.3-UPLOAD-SIZE] Khong gioi han dung luong upload: tep 3008 byte tra HTTP 201 thay vi 413.
  15. [FAIL] [3.3-NOTIF-IDOR-MAILER] Loi thong bao/mailer/IDOR (confirmWhenSmtpFails=500, notifId=none, notifIdor=200).

KET QUA: KHONG DAT (FAIL — phai sua het loi nang truoc khi nop Moc 3)</div>

<div class="callout danger"><p><strong>Góc nhìn kẻ xấu — Một người có ý đồ xấu nối 5 lỗ hổng để hạ gục API khởi đầu của Nhóm G07 trong chưa đầy 60 giây thế nào:</strong></p><ul><li><strong>Chiếm quyền Admin tức thì (#1 + #2 + #3):</strong> Kẻ tấn công chỉ cần đăng ký kèm <code>{ "role": "ADMIN" }</code>, hoặc đăng nhập không cần mật khẩu bằng <code>{ "email": { "$ne": "" } }</code>, hoặc tự ký một JWT giả mang <code>role: "ADMIN"</code> bằng bất kỳ chuỗi nào vì <code>brokenAuth</code> gọi <code>jwt.decode()</code>! <em>Cách phòng:</em> Chọn lọc trường đăng ký (ép cứng <code>role: 'PLAYER'</code>), băm bcrypt, ép chuỗi nguyên thủy ở <code>/login</code> và luôn gọi <code>jwt.verify(..., { algorithms: ['HS256'] })</code>.</li><li><strong>Phá hoại &amp; đọc trộm dữ liệu người khác — IDOR (#5 + #15):</strong> Người chơi An gọi <code>GET /api/v1/bookings/bk-3</code>, hủy sân của Bình bằng <code>PATCH /api/v1/bookings/bk-3/cancel</code>, rồi bịt luôn cảnh báo của Bình qua <code>PATCH /api/v1/notifications/notif-seed-binh/read</code>. <em>Cách phòng:</em> Đối chiếu <code>resource.ownerId === req.user.id</code> ở mọi endpoint đọc/sửa theo ID và lọc danh sách theo <code>req.user.id</code> trừ vai trò <code>STAFF</code>/<code>ADMIN</code>.</li><li><strong>Cắp cookie phiên vĩnh viễn (#6 + #7 + #8):</strong> Vì CORS phản chiếu cả <code>https://evil.example</code> kèm <code>credentials: true</code>, cookie thiếu cờ <code>HttpOnly</code>, và <code>/logout</code> không thu hồi phiên trên server lẫn xóa sai <code>Path</code>, một trang web độc hại hoặc tấn công <strong>XSS</strong> (Cross-Site Scripting — chèn mã JavaScript độc vào trang để chạy ngay trong trình duyệt nạn nhân) có thể lấy mất refresh token tĩnh và tự in access token mãi mãi kể cả sau khi nạn nhân bấm Đăng xuất. <em>Cách phòng:</em> Whitelist CORS chặt + cookie <code>HttpOnly; SameSite=Lax</code> + xoay vòng Refresh Token kèm thu hồi cả gia đình phiên khi bị dùng lại hoặc khi gọi <code>POST /auth/logout</code>.</li><li><strong>XSS lưu trữ &amp; làm đầy ổ đĩa qua Upload (#12 + #13 + #14):</strong> Bất kỳ <code>PLAYER</code> nào cũng tải được <code>xss.svg</code> (hoặc <code>.png</code> giả chứa <code>&lt;script&gt;</code>) hay nhồi tệp khổng lồ làm tràn bộ nhớ. Lưu ý thêm: dù Multer 2.5 tự cắt bỏ phần <code>../../</code> trong <code>../../evil-court.png</code> thành <code>evil-court.png</code>, việc giữ lại <code>originalname</code> vẫn gây ghi đè tệp trùng tên và lọt đuôi nguy hiểm. <em>Cách phòng:</em> Chặn vai trò + <code>limits.fileSize</code> (<code>413</code>) + lọc MIME/đuôi (cấm SVG) + soi Magic Bytes + sinh tên UUID phía server.</li><li><strong>Đánh sập dịch vụ bằng Regex lỗi &amp; Limit không trần (#10 + #11):</strong> Chỉ cần gõ <code>San A1 (VIP</code> là endpoint sập HTTP <code>500</code> (lộ cả <code>err.stack</code>!), còn tấn công <strong>ReDoS</strong> (Regular Expression Denial of Service — gửi chuỗi đặc biệt khiến biểu thức chính quy quay lui hàng triệu bước làm treo CPU) hay <code>?limit=999999</code> làm cạn CPU/RAM. <em>Cách phòng:</em> <code>escapeRegex()</code>, giới hạn độ dài <code>q</code>, whitelist trường sắp xếp, <code>MAX_LIMIT = 50</code>, chặn HPP và trả thông báo <code>500</code> chung ở production.</li></ul></div>

<h3>4. Gợi ý theo 3 bậc — chỉ đọc bậc sau khi bị kẹt</h3>
<p>Hãy tự vá đủ 15 lỗi trước. Chỉ mở dần từng bậc khi thật sự bí hướng, đừng nhảy thẳng xuống lời giải:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 · Hướng nghĩ</span><span class="lz-v">Đừng nhét hết vào một tệp <code>app.js</code> phình to — tách gọn thành 4 module dùng chung: <code>errors.mjs</code> (bộ bắt lỗi tập trung + ánh xạ lỗi Multer <code>413</code>), <code>auth.chuan.mjs</code> (bcrypt + JWT HS256 + bộ tạo/xóa cookie refresh + guard vai trò), <code>security.chuan.mjs</code> (whitelist CORS + kiểm tra chuỗi login + rate limit 2 lớp có dọn bộ nhớ), và <code>shared.chuan.mjs</code> (<code>parseListQuery</code> + upload Multer soi Magic Bytes + dịch vụ thông báo/Mailer Adapter).</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 · Khoanh vùng bẫy</span><span class="lz-v">Năm điểm rất hay thiếu khi làm vội: (a) trong <code>refreshSessions</code> chỉ lưu <code>sha256(rawRefresh)</code> kèm <code>{ familyId, used, revoked }</code> để khi token đã <code>used = true</code> bị gọi lại HOẶC khi gọi <code>POST /auth/logout</code>, đánh dấu <code>revoked = true</code> cho toàn bộ phiên cùng <code>familyId</code> (và <code>/logout</code> xóa cookie đúng cùng <code>Path=/api/v1/auth</code>); (b) bộ rate limit phải quét xóa các mục hết hạn định kỳ và giới hạn kích thước <code>Map</code> để kẻ xấu đổi email liên tục không làm tràn RAM — và CHỈ bật <code>trust proxy</code> qua biến môi trường (<code>TRUST_PROXY=1</code>) khi Express thật sự đứng sau reverse proxy như <strong>nginx</strong> (bật vô điều kiện cho phép kẻ xấu tự bịa header <code>X-Forwarded-For</code> để né giới hạn IP!); (c) với Multer, đặt <code>fileFilter</code> trước rồi tới middleware soi Magic Bytes trên <code>req.file.buffer</code> và ánh xạ <code>LIMIT_FILE_SIZE</code> sang <code>413</code> trong error handler; (d) bọc <code>await mailer.send(...)</code> trong <code>try/catch</code> để lỗi <strong>SMTP</strong> (giao thức gửi email) chỉ ghi log, không phá hỏng mã <code>200</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 · Gần lời giải</span><span class="lz-v">Soi đúng chuỗi middleware từng route trong <code>app.chuan.mjs</code>: <code>POST /auth/login</code> gắn <code>[validateLoginBody, loginLimiter.middleware, handler]</code>; <code>POST /auth/logout</code> thu hồi <code>familyId</code> và trả <code>clearRefreshCookieHeader(...)</code>; <code>PATCH /bookings/:id/confirm</code> gắn <code>[auth, requireRole('STAFF', 'ADMIN'), handler]</code>; <code>POST /courts/:id/photo</code> gắn <code>[auth, requireRole('STAFF', 'ADMIN'), ...createCourtPhotoUploadMiddleware({ maxBytes }), handler]</code>. Tách cấu hình <code>cookieSameSite</code> (mặc định <code>Lax</code> cho cùng site; chỉ đổi sang <code>None</code> kèm <code>Secure</code> khi FE/BE khác domain chạy HTTPS và đã rà CSRF).</span></div>
</div>

<h3>5. Rubric chấm điểm (thang 10) — tự chấm như giảng viên</h3>
<p>Tự chấm bài Lab + Mốc 3 của bạn một cách công tâm theo thang 10 trước khi gắn tag Iteration 2:</p>

<table>
<thead>
<tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Đạt tối đa</th><th>Đạt một phần</th><th>Chưa đạt (0 điểm)</th></tr>
</thead>
<tbody>
<tr><td><strong>1. Xác thực &amp; gia cố mật khẩu (Bài 3.2)</strong></td><td>2,0</td><td><code>bcrypt</code> bất đồng bộ (cost &ge; 10) + kiểm 8–72 byte UTF-8 + so sánh cân bằng thời gian; <code>/register</code> chặn Mass Assignment; <code>/login</code> chặn object NoSQL (<code>400</code>); <code>jwt.verify</code> khoá <code>HS256</code>.</td><td>Có bcrypt và <code>jwt.verify</code> nhưng thiếu kiểm 72 byte, băm giả hoặc kiểm chuỗi đầu vào NoSQL.</td><td>Lưu mật khẩu thô, dùng <code>jwt.decode()</code>, giữ secret dự phòng hoặc cho đăng ký <code>role: 'ADMIN'</code>.</td></tr>
<tr><td><strong>2. Phân quyền RBAC, Anti-IDOR, Refresh &amp; Logout (Bài 3.2)</strong></td><td>2,5</td><td>Tách rạch ròi <code>401</code> vs <code>403</code>; gắn <code>requireRole</code> trên route nhân viên/quản trị; kiểm sở hữu ở đơn lẻ, danh sách và thông báo; cookie refresh <code>HttpOnly</code> lưu SHA-256 + xoay vòng + thu hồi cả gia đình khi tái dùng và khi gọi <code>POST /auth/logout</code> (khớp <code>Path</code>).</td><td>Có chặn vai trò và refresh cơ bản nhưng thiếu thu hồi khi logout, thiếu thu hồi khi tái dùng hoặc hở 1 chốt IDOR.</td><td>Người chơi tự xác nhận/hủy đơn người khác hoặc vẫn dùng được refresh token sau khi logout/bị cắp.</td></tr>
<tr><td><strong>3. Phòng thủ vòng ngoài &amp; vệ sinh OWASP (Bài 3.2)</strong></td><td>1,5</td><td>CORS whitelist chặt kèm <code>credentials: true</code>; Rate Limit 2 lớp có dọn mục hết hạn &amp; giới hạn <code>Map</code> (<code>429</code> + <code>Retry-After</code>), bật <code>trust proxy</code> có điều kiện qua biến môi trường; ẩn <code>err.stack</code> khi <code>500</code>; kiểm sạch <code>.env</code> bằng <code>git ls-files</code> và <code>git log</code>.</td><td>Có CORS và ẩn stack nhưng <code>Map</code> rate limit không dọn, chỉ giới hạn 1 lớp hoặc bật cứng <code>trust proxy</code> vô điều kiện.</td><td>CORS phản chiếu/dấu sao kèm credentials, không có rate limit hoặc lộ stack trace / <code>.env</code>.</td></tr>
<tr><td><strong>4. Tìm kiếm an toàn &amp; Upload Multer 4 lớp (Bài 3.3)</strong></td><td>2,5</td><td><code>parseListQuery</code> dùng chung có <code>escapeRegex</code>, whitelist sort/status, <code>MAX_LIMIT</code>, chặn HPP &amp; <code>_id</code> tie-breaker; Multer kiểm đủ vai trò, giới hạn <code>413</code>, lọc MIME+đuôi (cấm SVG), soi Magic Bytes và đổi tên UUID.</td><td>Tìm kiếm và upload chạy được nhưng thiếu soi Magic Bytes, chặn HPP hoặc thiếu ánh xạ mã <code>413</code>.</td><td>Regex chưa escape gây sập <code>500</code>, cho sort tùy ý hoặc cho upload SVG/PNG giả mạo.</td></tr>
<tr><td><strong>5. Thông báo chịu lỗi, Smoke Test &amp; Vấn đáp CQ (Bài 3.3 + CLO5)</strong></td><td>1,5</td><td>Thông báo trong app + Mailer Adapter sống sót khi SMTP lỗi (trả <code>200</code> + ghi log); Lab CourtBook đạt <code>15/15 PASS</code> và đề tài nhóm có kịch bản smoke test tương đương chạy xanh; trả lời sắc nét CQ4.3, CQ6.2, CQ7.2, CQ7.3.</td><td>Có tạo thông báo nhưng SMTP lỗi làm sập <code>500</code> hoặc không giải thích được thiết kế.</td><td>Không có bằng chứng chạy được hoặc dán cứng mật khẩu SMTP vào mã nguồn.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin vào <code>req.file.mimetype</code> (để lọt <code>.svg</code> hoặc PNG giả) VÀ gọi thẳng <code>await mailer.send()</code> không cô lập lỗi.</strong> Hai lỗi này cực kỳ hay phá hỏng buổi demo Iteration 2 trực tiếp: thứ nhất, sinh viên cho phép <code>image/*</code> hoặc chỉ kiểm <code>file.mimetype</code> — kẻ xấu tải tệp <code>.svg</code> nhúng JavaScript hoặc đổi đuôi tệp script thành <code>fake.png</code> là lọt qua ngay; luôn phải kiểm song song whitelist MIME+đuôi (loại SVG) VÀ chữ ký nhị phân Magic Bytes. Thứ hai, gọi thẳng <code>await transporter.sendMail(...)</code> trong controller không bọc <code>try/catch</code> — lúc demo trên Wi-Fi trường bị chặn cổng SMTP 587 hoặc máy chủ mail chậm, nút xác nhận đơn văng lỗi <code>500</code> dù đơn đã lưu thành công! Hãy coi email là tác dụng phụ (side effect) tách sau Mailer Adapter chịu lỗi.</p></div>

<h3>6. 🛠 Mốc dự án 3: Gia cố Bảo mật &amp; Tiện ích dùng chung cho đề tài của chính bạn</h3>
<p>Bây giờ hãy áp đúng kiến trúc 2 trụ cột Chương 3 vào <strong>đề tài xuyên suốt bạn đã đăng ký ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a></strong> (nâng cấp trực tiếp trên nền backend Iteration 1 của <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-5-lab">Mốc dự án 2</a> và xóa sạch mọi header giả lập đăng nhập tạm!). Bảng dưới đây dịch rõ Mốc 3 sang từng đề tài trong 6 đề gợi ý và Ô tự chọn số 7:</p>

<table>
<thead>
<tr><th>#</th><th>Đề tài bạn đăng ký (Bài 0.7)</th><th>Vai trò &amp; Chốt Anti-IDOR trọng yếu (Bài 3.2)</th><th>Tìm kiếm chuẩn &amp; Upload an toàn (Bài 3.3)</th><th>Thông báo &amp; Email chịu lỗi (Bài 3.3)</th></tr>
</thead>
<tbody>
<tr><td><strong>1</strong></td><td><strong>Đặt lịch phòng khám</strong> <em>(đề tài mẫu bài dạy)</em></td><td><code>PATIENT</code>, <code>RECEPTIONIST</code>, <code>DOCTOR</code>, <code>ADMIN</code>; bệnh nhân chỉ xem/hủy lịch của mình (<code>403</code> hoặc <code>404</code> với hồ sơ y tế nhạy cảm).</td><td><code>GET /api/v1/appointments?q=&amp;status=&amp;sort=&amp;page=&amp;limit=</code> + tải ảnh đại diện / phiếu xét nghiệm (PNG/JPEG/WebP, Magic Bytes, UUID).</td><td>Lễ tân xác nhận lịch &rarr; thông báo trong app + email xác nhận qua Mailer Adapter.</td></tr>
<tr><td><strong>2</strong></td><td><strong>Bán vé sự kiện</strong></td><td><code>BUYER</code>, <code>ORGANIZER</code>, <code>ADMIN</code>; người mua chỉ xem/hủy đơn của mình; ban tổ chức chỉ sửa sự kiện mình tạo.</td><td><code>GET /api/v1/events?q=&amp;status=&amp;sort=-startDate</code> + tải ảnh poster sự kiện có giới hạn dung lượng &amp; Magic Bytes.</td><td>Đơn vé xác nhận / đổi lịch sự kiện &rarr; thông báo vé trong app + email vé điện tử mock/SMTP.</td></tr>
<tr><td><strong>3</strong></td><td><strong>Đặt phòng Homestay</strong></td><td><code>GUEST</code>, <code>HOST</code>, <code>ADMIN</code>; khách chỉ xem đơn đặt của mình; chủ nhà chỉ duyệt đơn thuộc căn hộ của chính mình.</td><td><code>GET /api/v1/listings?q=&amp;sort=pricePerNight</code> + chủ nhà tải ảnh phòng (UUID, trần <code>413</code>).</td><td>Chủ nhà duyệt/từ chối đặt phòng &rarr; thông báo cho khách + email biên nhận.</td></tr>
<tr><td><strong>4</strong></td><td><strong>Helpdesk / Quản lý ticket nội bộ</strong></td><td><code>REQUESTER</code>, <code>AGENT</code>, <code>ADMIN</code>; người gửi chỉ xem/bình luận ticket của mình; chỉ kỹ thuật viên được chốt xử lý.</td><td><code>GET /api/v1/tickets?q=&amp;status=&amp;sort=-priority</code> + đính kèm ảnh chụp lỗi màn hình (lọc MIME + Magic Bytes chặt).</td><td>Ticket được gán người xử lý hoặc hoàn tất &rarr; thông báo hai chiều + email nhắc SLA qua Adapter.</td></tr>
<tr><td><strong>5</strong></td><td><strong>Cửa hàng E-Commerce mini</strong></td><td><code>CUSTOMER</code>, <code>STAFF</code>, <code>ADMIN</code>; khách chỉ xem/hủy đơn của mình; nhân viên cập nhật trạng thái giao hàng &amp; sản phẩm.</td><td><code>GET /api/v1/products?q=&amp;sort=price</code> + nhân viên tải ảnh sản phẩm (chặn SVG/PDF, đổi tên UUID).</td><td>Đơn giao vận / hoàn tất &rarr; thông báo trong app + email trạng thái đơn sống sót khi SMTP lỗi.</td></tr>
<tr><td><strong>6</strong></td><td><strong>Nền tảng học trực tuyến &amp; Quiz</strong></td><td><code>LEARNER</code>, <code>INSTRUCTOR</code>, <code>ADMIN</code>; học viên chỉ xem lượt làm bài của mình; giảng viên chỉ sửa khóa mình phụ trách.</td><td><code>GET /api/v1/courses?q=&amp;status=&amp;sort=-createdAt</code> + tải ảnh bìa khóa học (chặn vai trò + Magic Bytes).</td><td>Chấm xong bài / đăng bài mới &rarr; thông báo học viên + email tóm tắt kết quả.</td></tr>
<tr><td><strong>7</strong></td><td><strong>Đề tài tự chọn</strong></td><td>Tối thiểu 2–3 vai trò rõ ràng + kiểm chứng Anti-IDOR trên cả endpoint lấy chi tiết lẫn endpoint danh sách.</td><td>Một <code>parseListQuery()</code> dùng chung ở &ge; 2 danh sách + 1 endpoint tải ảnh Multer đủ 4 lớp phòng thủ.</td><td>Một thao tác đổi trạng thái cốt lõi sinh thông báo trong app (có Anti-IDOR khi đánh dấu đã đọc) + gọi Mailer Adapter chịu lỗi.</td></tr>
</tbody>
</table>

<p>Mọi request đi vào backend Express 5 ở Mốc 3 nên chạy qua đúng đường ống bảo mật &amp; tiện ích 7 tầng sau (CQ4.3 &amp; CQ6.2):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Vòng ngoài (Perimeter)</span><span class="lz-v">Bật <code>trust proxy</code> (tùy chọn cho Express tin header <code>X-Forwarded-For</code> để lấy IP thật) CHỈ KHI đặt <code>TRUST_PROXY=1</code> lúc chạy sau <strong>nginx / reverse proxy</strong> (máy chủ trung gian đứng trước Express để tiếp nhận HTTPS và chuyển tiếp request) + whitelist CORS chặt (<code>credentials: true</code>, cấm <code>*</code>) + <code>express.json({ limit: '16kb' })</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Cổng Xác thực (AuthN)</span><span class="lz-v"><code>validateLoginBody</code> + Rate Limit 2 lớp có dọn mục hết hạn trên <code>/login</code>; <code>requireAuth</code> (khoá <code>HS256</code>) trên route bảo vệ; xoay vòng cookie <code>HttpOnly</code> + phát hiện tái dùng trên <code>/refresh</code>; thu hồi cả <code>familyId</code> + xóa cookie khớp <code>Path</code> trên <code>POST /auth/logout</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Cổng Phân quyền (AuthZ)</span><span class="lz-v"><code>requireRole(...)</code> chặn theo vai trò (<code>403 FORBIDDEN_ROLE</code>) + kiểm quyền sở hữu trong Service/Controller (<code>403 FORBIDDEN_OWNER</code> hoặc <code>404</code> với dữ liệu nhạy cảm).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Lọc Query &amp; Upload chung</span><span class="lz-v"><code>parseListQuery()</code> (<code>escapeRegex</code>, whitelist sort/status, <code>MAX_LIMIT</code>, chặn HPP) và <code>createImageUploadMiddleware()</code> (trần <code>413</code>, lọc MIME/đuôi, Magic Bytes, đổi tên UUID).</span></div>
  <div class="lz-layer"><span class="lz-k">5. Tầng Nghiệp vụ (Service)</span><span class="lz-v">Giữ luật nghiệp vụ từ Mốc 2 + truy vấn cô lập theo vai trò + gọi gọn gàng dịch vụ tác dụng phụ.</span></div>
  <div class="lz-layer"><span class="lz-k">6. Bộ chuyển đổi (Adapter)</span><span class="lz-v"><code>notification.service</code> lưu thông báo trong app (chỉ mục kết hợp <code>{ userId: 1, isRead: 1, createdAt: -1 }</code>) và gọi <code>mailer.adapter</code> (<code>mock</code> khi dev/test, <code>nodemailer</code> qua giao thức gửi thư SMTP khi staging/prod) trong <code>try/catch</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">7. Khiên Bắt lỗi (Error Shield)</span><span class="lz-v">Một bộ xử lý lỗi 4 tham số tập trung của Express 5 ánh xạ <code>MulterError</code> (<code>413</code>), <code>AppError</code> và lỗi <code>500</code> không rõ nguyên nhân với 0 dòng <code>stack</code> lộ ra ngoài ở production.</span></div>
</div>

<p>Từng sản phẩm của Mốc 3 đặt ở đâu để chuẩn bị cho buổi review Iteration 2 (và buổi chấm On-going Assessment 2 — 20%, 45 phút/nhóm; hỏi giảng viên lịch OA2 cụ thể của lớp)?</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">GitLab <code>server/src/shared/</code> (Module dùng chung)</div><div class="lz-nsub">Các tệp <code>auth.middleware.js</code>, <code>security.middleware.js</code>, <code>query.utils.js</code>, <code>upload.middleware.js</code> và <code>notification.service.js</code> + <code>mailer.adapter.js</code> được mọi thành viên tái dùng. Cách tổ chức sạch này có thể được đánh giá cao hơn tùy giảng viên (lưu ý: LOC được đánh giá theo độ phức tạp và chất lượng, không phải đếm dòng thô — hỏi giảng viên bảng quy đổi LOC của lớp).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">OneDrive <code>02_SDS/</code> — Phụ lục Bảo mật &amp; Tiện ích chung</div><div class="lz-nsub">Khung tham khảo (đối chiếu và cập nhật đúng mục lục vào bộ <em>Guides &amp; Templates</em> mà giảng viên lớp phát): Ma trận Phân quyền &amp; Chống IDOR từng endpoint (CQ6.2, gồm cả <code>POST /auth/logout</code>), lược đồ lưu Refresh Token kèm <strong>TTL index</strong> (Time-To-Live index — chỉ mục để MongoDB tự động xóa bản ghi khi quá hạn <code>expiresAt</code>) và chỉ mục kết hợp cho <code>notifications</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">GitLab <code>.env.example</code> &amp; Lịch sử Git sạch bí mật</div><div class="lz-nsub">Cập nhật đủ khóa mẫu trong <code>.env.example</code> (<code>JWT_SECRET</code>, <code>CORS_ORIGINS</code>, <code>TRUST_PROXY</code>, <code>COOKIE_SAMESITE</code>, <code>MAIL_DRIVER</code>, <code>SMTP_*</code>, <code>MAX_UPLOAD_BYTES</code>) — kiểm chắc <code>.env</code> không tồn tại bằng cả <code>git ls-files .env</code> và <code>git log --all --oneline -- .env</code> (nếu từng lỡ commit phải đổi/rotate bí mật ngay).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">GitLab Kịch bản Smoke Test cho đúng đề tài của nhóm</div><div class="lz-nsub">Tự viết script Node (ví dụ bằng <code>node:test</code> + <code>fetch</code>, coi <code>audit-local.mjs</code> của CourtBook là mẫu tham khảo) gọi vào <strong>chính các endpoint đề tài của nhóm bạn</strong> để chứng minh <code>401</code> vs <code>403</code>, Anti-IDOR, thu hồi refresh/logout, regex an toàn, chặn upload (<code>400</code>/<code>413</code>), rate limit (<code>429</code>) và thông báo sống sót khi SMTP lỗi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">GitLab Issues, Merge Requests &amp; Tag Iteration 2</div><div class="lz-nsub">Mọi tính năng bảo mật và tiện ích được merge qua MR có người review, gắn Issue Iteration 2 (<code>Closes #...</code>), đóng tag <code>m3-security-shared-v1.0</code>. Mỗi thành viên phải có phần mã của riêng mình (không dồn hết cho một người) để hướng tới mốc 180 LOC quy đổi/iteration (FLM — hỏi giảng viên cách quy đổi của lớp).</div></div></div>
</div>

<p><strong>Chế độ Nhóm (4–6 sinh viên: bản thân + 3–5 thành viên giảng viên xếp theo FLM) so với Chế độ Tự học một mình (Solo Mode):</strong></p>
<ul>
  <li><strong>Khi làm nhóm thật ở lớp WDP301 (4–6 người):</strong> Tuyệt đối không dồn toàn bộ Chương 3 cho một bạn gánh — mỗi thành viên phải có phần mã thực chất của riêng mình trên GitLab (nhớ rằng LOC được giảng viên đánh giá theo độ phức tạp và chất lượng, không phải đếm dòng thô — hỏi giảng viên bảng quy đổi của lớp). Chia thẳng ngay Ngày 1 Iteration 2: Thành viên 1 dựng <code>auth.middleware.js</code> + nhóm route <code>/auth/*</code> (register/login/refresh/logout); Thành viên 2 dựng <code>security.middleware.js</code> (CORS, rate limit 2 lớp có dọn bộ nhớ, chặn NoSQL) + cập nhật Ma trận Phân quyền/IDOR; Thành viên 3 dựng <code>query.utils.js</code> và lắp vào 2 endpoint danh sách; Thành viên 4 dựng <code>upload.middleware.js</code> (Multer + Magic Bytes + lưu đĩa/R2); Thành viên 5–6 dựng <code>notification.service.js</code> + <code>mailer.adapter.js</code>, viết kịch bản smoke test bảo mật/IDOR cho đề tài của nhóm và review mọi MR.</li>
  <li><strong>Khi đang tự học một mình (Solo Mode):</strong> Đổi mũ có chủ đích qua 3 phiên ngắn: đội mũ <em>Kỹ sư Bảo mật</em> dựng auth/logout/RBAC/CORS/rate-limit, đổi sang mũ <em>Platform Dev</em> dựng <code>query.utils</code>, upload Multer và Notification/Mailer Adapter, rồi đội mũ <em>QA Red-Team</em> tự bắn JWT giả, <code>$ne</code>, ID người khác và PNG giả vào chính API của mình trước khi gắn tag Mốc 3. Xem thêm nhịp tự học 5 vai ở <a href="/courses/du-an-mot-minh-5-vai">Dự án một mình 5 vai</a>.</li>
</ul>

<div class="callout ok"><p><strong>🎯 Đạt khi (Checklist nghiệm thu Mốc dự án 3)</strong></p><ul><li>Toàn bộ header giả lập Chương 2 (<code>x-demo-user-id</code> / <code>x-demo-role</code>) đã bị xóa sạch; mọi route bảo vệ đều yêu cầu JWT ký <code>HS256</code> xác minh bằng <code>jwt.verify()</code>.</li><li>Mật khẩu băm bằng <code>bcrypt</code> bất đồng bộ (8–72 byte UTF-8 + so sánh cân bằng thời gian), <code>/register</code> chặn Mass Assignment, <code>/login</code> chặn object NoSQL (<code>400</code>) và có Rate Limit 2 lớp có dọn bộ nhớ (<code>429</code> + <code>Retry-After</code>), <code>/refresh</code> dùng cookie <code>HttpOnly</code> có xoay vòng + phát hiện tái dùng, và <code>POST /auth/logout</code> thu hồi toàn bộ <code>familyId</code> kèm xóa cookie đúng <code>Path</code>.</li><li>Mọi endpoint trả đúng ranh giới <code>401</code> vs <code>403</code>, đồng thời chống IDOR ở cả API chi tiết lẫn API danh sách cho đơn hàng/lịch hẹn và thông báo.</li><li>Ít nhất một API danh sách dùng <code>parseListQuery()</code> chung (<code>escapeRegex</code>, whitelist sort, <code>MAX_LIMIT</code>, chặn HPP) và một API tải ảnh áp đủ vai trò + trần <code>413</code> + lọc MIME/đuôi + Magic Bytes + tên UUID.</li><li>Một thao tác nghiệp vụ lõi tạo thông báo trong app và gọi Mailer Adapter trong <code>try/catch</code> để lỗi SMTP không phá vỡ phản hồi HTTP, đồng thời kịch bản smoke test cho đúng đề tài của nhóm chạy xanh không lỗi.</li></ul><p><strong>Hồ sơ nộp Mốc 3:</strong> Đường dẫn repo GitLab + commit/tag <code>m3-security-shared-v1.0</code>, link OneDrive tới Ma trận Bảo mật &amp; Tiện ích chung trong SDS, tệp <code>.env.example</code> sạch (<code>git ls-files .env</code> và <code>git log --all --oneline -- .env</code> đều rỗng), và log terminal chạy xanh từ <strong>kịch bản smoke test tương đương tự viết cho endpoint đề tài của chính bạn</strong> (coi <code>audit-local.mjs</code> / <code>chapter3-auditor.mjs</code> của CourtBook là mẫu tham khảo).</p></div>

<h3>7. 🎯 Kiểm duyệt nhanh trước khi nộp Mốc 3: 5 câu giảng viên hay hỏi</h3>
<p>Tập trả lời trôi chảy 5 câu hỏi bám sát <strong>CLO2, CLO3, CQ4.3, CQ6.2, CQ7.2 và CQ7.3</strong> trước buổi review Iteration 2 và buổi chấm On-going Assessment 2 (45 phút/nhóm theo lịch giảng viên lớp công bố):</p>
<ol>
  <li><strong>Câu 1 (CLO3 &amp; Bài 3.2 — Xoay vòng Refresh Token vs 1 JWT dài ngày):</strong> <em>"Sao nhóm em phải làm phức tạp Access Token 15 phút cộng thêm Refresh Token xoay vòng trong cookie <code>HttpOnly</code> và <code>POST /auth/logout</code>, thay vì phát luôn một JWT sống 7 ngày lưu ở <code>localStorage</code>?"</em>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Một JWT 7 ngày nằm trong <code>localStorage</code> không thể thu hồi nếu một lỗi <strong>XSS</strong> (chèn mã JavaScript vào trang web để chạy trong trình duyệt nạn nhân) đọc mất — kẻ xấu chép ra ngoài và giữ phiên đăng nhập nguyên cả tuần. Khi rút Access Token xuống 15 phút và cất Refresh Token dạng chuỗi ngẫu nhiên trong cookie <code>HttpOnly; SameSite=Lax</code> (server chỉ lưu bản băm SHA-256 trong MongoDB kèm <strong>TTL index</strong> — chỉ mục tự xóa bản ghi quá hạn theo <code>expiresAt</code>), JavaScript không trích xuất được refresh token, <code>POST /auth/logout</code> thu hồi được ngay cả gia đình phiên, và cơ chế Reuse Detection tự hủy toàn bộ phiên khi token cũ bị dùng lại. Tuy nhiên, <code>HttpOnly</code> chỉ chặn việc đánh cắp refresh token mang đi dùng nơi khác, <strong>không thay thế</strong> việc chống XSS (escape đầu ra, lọc HTML và cấu hình CSP — Content Security Policy), vì khi trang còn mở, mã XSS vẫn có thể gọi API thay người dùng và đọc access token nằm trong bộ nhớ."</li>
      <li><strong>Câu trả lời kém:</strong> "Vì trên mạng bảo dùng hai token bảo mật hơn một token và bật <code>HttpOnly</code> là miễn nhiễm hoàn toàn với XSS ạ." <em>(Vì sao kém: không giải thích được cơ chế thu hồi/xoay vòng và hiểu sai rằng <code>HttpOnly</code> giải quyết hết hậu quả của XSS.)</em></li>
    </ul>
  </li>
  <li><strong>Câu 2 (CQ6.2 &amp; Bài 3.2 — Luật nghiệp vụ phân quyền Role Guard vs Anti-IDOR từng màn hình):</strong> <em>"Route <code>PATCH /api/v1/bookings/:id/cancel</code> nhóm em đã gắn cả <code>requireAuth</code> lẫn <code>requireRole('PLAYER', 'ADMIN')</code> rồi, thế chưa đủ phân quyền sao?"</em>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Chưa đủ ạ — <code>requireRole</code> mới kiểm tra phân quyền theo chiều dọc (vai trò nào được gọi), chưa kiểm tra chiều ngang (bản ghi cụ thể này thuộc về ai). Nếu không kiểm tra <code>booking.playerId === req.user.id</code> (trừ <code>ADMIN</code>), người chơi An đi qua được cả hai middleware rồi hủy luôn đơn của Bình (lỗi IDOR). Nhóm áp dụng kiểm sở hữu đồng bộ ở <code>GET /bookings/:id</code>, lọc danh sách <code>GET /bookings</code> và <code>PATCH /notifications/:id/read</code> — riêng với dữ liệu nhạy cảm như hồ sơ bệnh án có thể trả <code>404</code> thay cho <code>403</code> để không lộ ID có tồn tại hay không."</li>
      <li><strong>Câu trả lời kém:</strong> "Trên giao diện React bọn em chỉ hiện nút Hủy ở đơn của chính người đó thôi ạ." <em>(Vì sao kém: kẻ xấu gọi thẳng REST API qua Postman hay <code>curl</code>, bỏ qua hoàn toàn màn hình React.)</em></li>
    </ul>
  </li>
  <li><strong>Câu 3 (CQ4.3 &amp; Bài 3.3 — Tổ chức thư mục &amp; tiện ích dùng chung):</strong> <em>"Vì sao nhóm tách <code>parseListQuery</code>, <code>upload.middleware</code> và <code>mailer.adapter</code> vào <code>server/src/shared/</code> thay vì mỗi bạn tự viết trong controller của mình?"</em>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Vì màn hình danh sách hay tải ảnh nào cũng cần lọc an toàn, whitelist sắp xếp và kiểm chữ ký tệp. Viết một lần trong <code>server/src/shared/</code> giúp cả nhóm thống nhất định dạng mã lỗi, tránh tình trạng bạn này nhớ <code>escapeRegex</code> còn bạn kia quên soi Magic Bytes, dễ viết unit test độc lập cho từng tiện ích và giữ kiến trúc sạch thay vì chép-dán lặp mã."</li>
      <li><strong>Câu trả lời kém:</strong> "Tại template trên GitHub nó chia thư mục sẵn như vậy ạ." <em>(Vì sao kém: không chứng minh được tư duy thiết kế module và kiểm soát chất lượng bảo mật nhóm.)</em></li>
    </ul>
  </li>
  <li><strong>Câu 4 (CQ7.2 &amp; Bài 3.2–3.3 — Module bảo mật nào cần có và tích hợp với màn hình nào?):</strong> <em>"Ở Iteration 2 nhóm cần có những module bảo mật/dùng chung nào ở backend, và từng module đó tích hợp trực tiếp với những màn hình nào bên frontend?"</em>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Nhóm dựng 5 module cốt lõi trong <code>server/src/shared/</code> gắn chặt với từng màn hình: (1) <code>auth.middleware</code> + nhóm route <code>/auth/*</code> nối với màn Đăng nhập, Đăng ký, bộ bọc Protected Route và nút Đăng xuất trên thanh điều hướng (gửi <code>credentials: 'include'</code> cho <code>/refresh</code> và <code>/logout</code>); (2) <code>security.middleware</code> (CORS whitelist, <code>validateLoginBody</code>, rate limit 2 lớp) bảo vệ mọi lời gọi API từ React SPA, đặc biệt là form Đăng nhập; (3) <code>query.utils</code> (<code>parseListQuery</code>) phục vụ thanh tìm kiếm/lọc/phân trang ở màn 'Đơn đặt sân của tôi' (Player) và bảng quản lý 'Tất cả đơn' (Staff); (4) <code>upload.middleware</code> nối với màn 'Cập nhật ảnh sân' của Staff; và (5) <code>notification.service</code> + <code>mailer.adapter</code> cấp dữ liệu cho biểu tượng Chuông thông báo trên Header và kích hoạt khi Staff bấm Xác nhận ở màn duyệt đơn."</li>
      <li><strong>Câu trả lời kém:</strong> "Bọn em cài JWT ở backend rồi bên React cần gì thì gọi API đó thôi ạ." <em>(Vì sao kém: không truy vết được module nào đi với màn nào, rất dễ thiếu truyền cookie, thiếu xử lý 401/403 khi ghép FE–BE.)</em></li>
    </ul>
  </li>
  <li><strong>Câu 5 (CQ7.3 &amp; Bài 3.2–3.3 — Lỗi tích hợp thực tế: Cookie khác site / CORS &amp; SMTP nghẽn):</strong> <em>"Khi deploy thật, chuyện gì xảy ra nếu frontend gửi <code>credentials: 'include'</code> sang backend ở domain khác với cookie <code>SameSite=Lax</code> — và nếu máy chủ email SMTP bị nghẽn lúc demo thì sao?"</em>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Thứ nhất, trình duyệt cấm tuyệt đối ghép <code>Access-Control-Allow-Origin: *</code> với <code>credentials: true</code>, nên middleware CORS phải phản hồi đúng origin trong whitelist <code>CORS_ORIGINS</code>. Thứ hai là lỗi tích hợp hay gặp nhất khi deploy: <code>localhost:5173</code> &harr; <code>localhost:5000</code> là <em>cùng site</em> (cùng máy chủ, chỉ khác cổng) nên cookie <code>SameSite=Lax</code> chạy tốt ở máy cá nhân — nhưng khi deploy FE (vd <code>app.vercel.app</code>) và BE (vd <code>api.onrender.com</code>) ở hai domain khác nhau (<em>cross-site</em>), trình duyệt sẽ KHÔNG gửi kèm cookie <code>SameSite=Lax</code> trong request <code>fetch</code>! Cách gọn và an toàn nhất là đặt FE và BE <strong>cùng site</strong> (dùng reverse proxy như nginx chuyển <code>/api</code> dưới cùng domain, hoặc hai subdomain cùng domain chính). Nếu bắt buộc deploy hai domain khác nhau, phải đặt cookie <code>SameSite=None; Secure</code> (kèm <code>credentials: 'include'</code> ở frontend), đồng thời nhớ hai điều kiện bắt buộc: <strong>phải chạy HTTPS</strong> và <strong>phải rà lại phòng chống CSRF</strong> (Cross-Site Request Forgery — kiểm tra header <code>Origin</code>/<code>Referer</code> hoặc dùng CSRF token/custom header cho các endpoint đổi trạng thái dùng cookie). Cuối cùng, với email, <code>notification.service</code> lưu thông báo trong app trước rồi mới gọi <code>mailer.send()</code> trong <code>try/catch</code> (mặc định <code>MAIL_DRIVER=mock</code> lúc dev/demo) nên kể cả SMTP timeout cũng chỉ ghi log nội bộ, API xác nhận đơn vẫn trả <code>200</code>."</li>
      <li><strong>Câu trả lời kém:</strong> "Bọn em gọi <code>app.use(cors())</code> mặc định, giữ <code>SameSite=Lax</code> cho mọi nơi và hy vọng Wi-Fi trường không chặn Gmail ạ." <em>(Vì sao kém: cookie mất ngay khi deploy khác domain và lỗi SMTP đánh sập <code>500</code> giữa buổi chấm.)</em></li>
    </ul>
  </li>
</ol>

<p><strong>Câu trắc nghiệm tình huống nhanh:</strong> Một thành viên tải lên tệp tên <code>avatar.png</code> kèm header <code>Content-Type: image/png</code>, nhưng các byte thật đầu tệp là <code>3C 73 63 72 69 70 74 3E</code> (tức chuỗi <code>&lt;script&gt;</code>). Middleware Multer của nhóm có <code>fileFilter</code> kiểm tra <code>file.mimetype === 'image/png'</code> và <code>path.extname(file.originalname) === '.png'</code>, nhưng KHÔNG kiểm <code>req.file.buffer</code>. Điều gì xảy ra?</p>
<ul>
  <li><strong>A.</strong> Multer tự động phát hiện tiêu đề PNG giả và ném lỗi <code>MulterError</code>.</li>
  <li><strong>B.</strong> Cả hai phép kiểm trong <code>fileFilter</code> đều cho qua vì kẻ tấn công tự đặt cả tên tệp lẫn header <code>Content-Type</code> — tệp độc hại sẽ lọt vào hệ thống nếu không soi Magic Bytes (<code>89 50 4E 47 0D 0A 1A 0A</code>).</li>
  <li><strong>C.</strong> Express tự chặn request với mã HTTP <code>413</code>.</li>
</ul>
<p><strong>Đáp án: B.</strong> Hàm <code>fileFilter</code> của Multer chỉ đọc siêu dữ liệu do client tự khai báo (<code>originalname</code> và <code>mimetype</code>), hoàn toàn không đọc ruột tệp. Soi Magic Bytes trên buffer là cách duy nhất chặn được tệp giả mạo MIME — đúng như Hạng mục #13 chứng minh bên dưới.</p>

<div class="note-ct"><strong>Ở công ty làm thế nào &amp; Phỏng vấn viên OJT sẽ hỏi:</strong> Các sản phẩm web vận hành thật dùng kiến trúc rất gần với đồ án của bạn — chẳng hạn <code>cuongthai.com</code> chạy backend Node.js + Express + TypeScript trong Docker trên VPS sau nginx, lưu tệp trên Cloudflare R2 và quản lý tiến độ công việc bằng công cụ <strong>CT Work</strong>. Trong thực tế doanh nghiệp với kiểu triển khai như vậy, đội backend thường đặt cứng đúng những ranh giới bạn vừa luyện trong bài lab này: chỉ bật <code>trust proxy</code> khi đứng sau reverse proxy như nginx để rate limit đọc đúng IP thật, giữ whitelist CORS chặt, kiểm định nội dung tệp nhị phân trước khi đẩy lên Object Storage và tách việc gửi email/thông báo qua Adapter chịu lỗi. Khi phỏng vấn OJT ở FPT Software, hãy kể Mốc 3 theo khung <strong>STAR</strong> — <em>Situation (Bối cảnh):</em> backend Express Iteration 2 của nhóm có 15 lỗ hổng như <code>jwt.decode()</code>, vượt login bằng NoSQL <code>$ne</code>, IDOR, thiếu thu hồi phiên khi logout, tải ảnh giả mạo và sập 500 khi SMTP lỗi; <em>Task (Nhiệm vụ):</em> gia cố API trong 48 giờ thành bộ tiện ích chung cho cả nhóm tái dùng; <em>Action (Hành động):</em> tách module bcrypt/JWT HS256 + xoay vòng cookie <code>HttpOnly</code> kèm thu hồi logout, rate limit 2 lớp có dọn bộ nhớ, <code>escapeRegex</code> + sort whitelist, upload Multer 4 lớp soi Magic Bytes và dịch vụ thông báo chịu lỗi kèm bộ kiểm toán 15 điểm tự động; <em>Result (Kết quả):</em> đạt 15/15 kiểm thử xanh, không tái diễn lỗi bảo mật ở các MR tiếp theo. Để học thêm cách kiểm thử tự động các mã 401/403/404, xem <a href="/courses/testing/learn?lessonSlug=tst-5-2-xac-thuc">Testing 5.2 (Test xác thực và phân quyền)</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-moc-8">Node.js Mốc 8 (Tài khoản và phiên đăng nhập)</a>.</div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chỉ đối chiếu bài làm của bạn với 6 tệp lời giải hoàn chỉnh dưới đây sau khi bạn đã tự tay thử sửa cả 15 lỗi đỏ. Lưu đủ 6 tệp này vào thư mục <code>lab3-courtbook/</code> cùng <code>audit-local.mjs</code> rồi chạy <code>node audit-local.mjs --fixed</code> để thấy cả 15 hạng mục chuyển xanh ngay trên máy bạn.</p>

<p><strong>Bảng tổng hợp 15 bản vá đã áp dụng cho Nhóm G07 (CourtBook):</strong></p>
<table>
<thead>
<tr><th>Nhóm lỗi</th><th>Trạng thái bản khởi đầu (<code>app.loi.mjs</code>)</th><th>Trạng thái bản chuẩn đã vá (<code>app.chuan.mjs</code>)</th></tr>
</thead>
<tbody>
<tr><td><code>[3.2-AUTH/OWASP]</code> (#1–#3, #8–#9)</td><td>Mật khẩu thô; <code>/register</code> nhận <code>role: 'ADMIN'</code>; <code>/login</code> bị vượt qua bởi <code>{$ne: ""}</code>; <code>jwt.decode()</code> cho qua token giả/hết hạn; CORS phản chiếu mọi origin; không rate limit; <code>500</code> lộ <code>err.stack</code>.</td><td><code>bcrypt</code> bất đồng bộ (cost 10, 8–72 byte UTF-8, dummy hash); <code>/register</code> ép <code>PLAYER</code>; <code>validateLoginBody</code> chặn phi-chuỗi (<code>400</code>); <code>jwt.verify</code> khoá <code>HS256</code>; CORS whitelist chặt; rate limit 2 lớp có quét dọn định kỳ &amp; giới hạn <code>Map</code> (<code>429</code> + <code>Retry-After</code>), bật <code>trust proxy</code> qua biến môi trường; <code>500</code> ẩn stack ở production.</td></tr>
<tr><td><code>[3.2-RBAC/IDOR/SESSION]</code> (#4–#7)</td><td><code>PLAYER</code> tự xác nhận đơn; An xem &amp; hủy được <code>bk-3</code> của Bình; cookie refresh tĩnh không có <code>HttpOnly</code>, không xoay vòng; <code>/logout</code> không thu hồi phiên và xóa sai <code>Path=/</code>.</td><td><code>requireRole('STAFF', 'ADMIN')</code> ở <code>/confirm</code> (<code>403</code>); kiểm sở hữu ở <code>GET</code> &amp; <code>/cancel</code> (<code>403 FORBIDDEN_OWNER</code>); cookie <code>HttpOnly; SameSite=Lax</code> (hỗ trợ <code>None; Secure</code> khi cần) + kho băm SHA-256 + xoay vòng + thu hồi cả gia đình phiên khi tái dùng (<code>401 REFRESH_REUSE_DETECTED</code>) và khi gọi <code>POST /auth/logout</code> (khớp <code>Path=/api/v1/auth</code>).</td></tr>
<tr><td><code>[3.3-QUERY/UPLOAD/NOTIF]</code> (#10–#15)</td><td><code>?q=San A1 (VIP</code> sập <code>500</code>; lộ đơn của người chơi khác; nhận mọi <code>sort</code> &amp; <code>limit=999</code>; Multer nhận PDF/SVG/PNG giả/tệp quá cỡ giữ nguyên tên gốc; lỗi SMTP làm sập <code>/confirm</code> thành <code>500</code>; IDOR thông báo.</td><td><code>parseListQuery</code> (<code>escapeRegex</code>, whitelist sort, <code>MAX_LIMIT = 50</code>, chặn HPP) + cô lập đơn theo role; upload Multer 4 lớp (<code>STAFF</code>/<code>ADMIN</code>, trần <code>413</code>, lọc MIME+đuôi cấm SVG, Magic Bytes, đổi tên UUID); <code>notification.service</code> chịu lỗi SMTP + Mock Mailer + Anti-IDOR ở <code>/notifications/:id/read</code>.</td></tr>
</tbody>
</table>

<p><strong>Module chuẩn 1 — <code>errors.mjs</code></strong> (đầy đủ lớp <code>AppError</code> và bộ bắt lỗi tập trung Express 5 ánh xạ <code>LIMIT_FILE_SIZE</code> &rarr; <code>413</code> và ẩn <code>err.stack</code> ở production):</p>
<pre><code class="language-javascript">import multer from 'multer';

export class AppError extends Error {
  constructor(status, code, message, details = null) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function createErrorHandler({ isProd = true, logger = null } = {}) {
  return function errorHandler(err, _req, res, _next) {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
          success: false,
          error: {
            code: 'FILE_TOO_LARGE',
            message: 'Kich thuoc tep vuot qua gioi han cho phep.'
          }
        });
      }
      return res.status(400).json({
        success: false,
        error: {
          code: 'UPLOAD_ERROR',
          message: &#96;Loi tai tep: &#36;{err.code}&#96;
        }
      });
    }

    if (err instanceof AppError) {
      return res.status(err.status).json({
        success: false,
        error: {
          code: err.code,
          message: err.message,
          ...(err.details ? { details: err.details } : {})
        }
      });
    }

    if (err instanceof SyntaxError &amp;&amp; err.status === 400 &amp;&amp; 'body' in err) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_JSON',
          message: 'Du lieu JSON khong dung cu phap.'
        }
      });
    }

    if (logger &amp;&amp; typeof logger.error === 'function') {
      logger.error('[UNHANDLED_ERROR]', err.message);
    }

    return res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Loi he thong, vui long thu lai sau.',
        ...(!isProd ? { stack: err.stack } : {})
      }
    });
  };
}</code></pre>

<p><strong>Module chuẩn 2 — <code>auth.chuan.mjs</code></strong> (đầy đủ bcrypt 8–72 byte, so sánh cân bằng thời gian, JWT khoá HS256, <code>parseCookieHeader</code>, <code>buildRefreshCookieHeader</code> hỗ trợ <code>SameSite=Lax</code> và <code>None; Secure</code>, <code>clearRefreshCookieHeader</code> khớp <code>Path</code>, <code>requireAuth</code> &amp; <code>requireRole</code>):</p>
<pre><code class="language-javascript">import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { AppError } from './errors.mjs';

export const BCRYPT_COST = 10;

export function assertValidPasswordLength(password) {
  if (typeof password !== 'string') {
    throw new AppError(400, 'INVALID_INPUT', 'Mat khau phai la chuoi ky tu.');
  }
  const bytes = Buffer.byteLength(password, 'utf8');
  if (bytes &lt; 8 || bytes &gt; 72) {
    throw new AppError(
      400,
      'INVALID_PASSWORD_LENGTH',
      'Mat khau phai tu 8 den 72 byte UTF-8 (gioi han thuat toan bcrypt).'
    );
  }
}

export async function hashPassword(password) {
  assertValidPasswordLength(password);
  return bcrypt.hash(password, BCRYPT_COST);
}

export async function verifyPasswordTimingSafe(plainPassword, storedHash, dummyHash) {
  const targetHash = storedHash || dummyHash;
  const matched = await bcrypt.compare(plainPassword, targetHash);
  return Boolean(storedHash) &amp;&amp; matched;
}

export function signAccessToken(user, secret, expiresIn = '15m') {
  return jwt.sign({ sub: user.id, role: user.role }, secret, {
    algorithm: 'HS256',
    expiresIn
  });
}

export function generateRefreshToken() {
  return crypto.randomBytes(32).toString('hex');
}

export function hashRefreshToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

export function parseCookieHeader(headerValue) {
  const result = {};
  if (!headerValue) return result;
  for (const part of String(headerValue).split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) result[key] = decodeURIComponent(val);
  }
  return result;
}

export function buildRefreshCookieHeader(
  rawToken,
  { isProd = false, sameSite = 'Lax', maxAgeSeconds = 7 * 24 * 3600 } = {}
) {
  const effectiveSameSite = sameSite === 'None' ? 'None' : 'Lax';
  const parts = [
    &#96;refreshToken=&#36;{encodeURIComponent(rawToken)}&#96;,
    'HttpOnly',
    &#96;SameSite=&#36;{effectiveSameSite}&#96;,
    'Path=/api/v1/auth',
    &#96;Max-Age=&#36;{maxAgeSeconds}&#96;
  ];
  // SameSite=None requires Secure in modern browsers (HTTPS mandatory)
  if (isProd || effectiveSameSite === 'None') parts.push('Secure');
  return parts.join('; ');
}

export function clearRefreshCookieHeader({ isProd = false, sameSite = 'Lax' } = {}) {
  const effectiveSameSite = sameSite === 'None' ? 'None' : 'Lax';
  const parts = [
    'refreshToken=',
    'HttpOnly',
    &#96;SameSite=&#36;{effectiveSameSite}&#96;,
    'Path=/api/v1/auth',
    'Max-Age=0'
  ];
  if (isProd || effectiveSameSite === 'None') parts.push('Secure');
  return parts.join('; ');
}

export function requireAuth(jwtSecret) {
  return function authMiddleware(req, _res, next) {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Thieu Authorization Bearer token.'));
    }
    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Token rong.'));
    }
    try {
      const payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
      req.user = { id: String(payload.sub), role: String(payload.role) };
      return next();
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return next(new AppError(401, 'TOKEN_EXPIRED', 'Access token da het han, vui long lam moi phien.'));
      }
      return next(new AppError(401, 'INVALID_TOKEN', 'Access token khong hop le hoac sai chu ky.'));
    }
  };
}

export function requireRole(...allowedRoles) {
  return function roleGuard(req, _res, next) {
    if (!req.user) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Can dang nhap truoc khi kiem quyen.'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(403, 'FORBIDDEN_ROLE', &#96;Vai tro &#36;{req.user.role} khong duoc phep thuc hien thao tac nay.&#96;)
      );
    }
    return next();
  };
}</code></pre>

<p><strong>Module chuẩn 3 — <code>security.chuan.mjs</code></strong> (đầy đủ CORS whitelist, kiểm tra chuỗi nguyên thủy chặn NoSQL <code>$ne</code> và Rate Limit đăng nhập 2 lớp có quét xóa mục hết hạn định kỳ kèm giới hạn kích thước <code>Map</code>):</p>
<pre><code class="language-javascript">import cors from 'cors';
import { AppError } from './errors.mjs';

export function createCorsMiddleware(allowedOrigins) {
  const allowSet = new Set(allowedOrigins);
  return cors({
    origin(origin, cb) {
      if (!origin || allowSet.has(origin)) {
        return cb(null, true);
      }
      return cb(new AppError(403, 'CORS_ORIGIN_DENIED', &#96;Origin &#36;{origin} khong nam trong whitelist CORS.&#96;));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  });
}

export function validateLoginBody(req, _res, next) {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return next(
      new AppError(400, 'INVALID_INPUT', 'Email va mat khau bat buoc la chuoi hop le (chan NoSQL operator).')
    );
  }
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    return next(new AppError(400, 'INVALID_INPUT', 'Thieu email hoac mat khau.'));
  }
  req.validatedLogin = { email: cleanEmail, password };
  return next();
}

export function createTwoLayerLoginRateLimiter({
  windowMs = 60_000,
  maxPerPair = 5,
  maxPerIp = 12,
  maxEntries = 5_000
} = {}) {
  const pairBuckets = new Map();
  const ipBuckets = new Map();
  let lastSweepAt = Date.now();

  function pruneStore(store, now) {
    for (const [key, entry] of store) {
      if (now &gt;= entry.resetAt) store.delete(key);
    }
    while (store.size &gt;= maxEntries) {
      const oldestKey = store.keys().next().value;
      if (oldestKey === undefined) break;
      store.delete(oldestKey);
    }
  }

  function touchBucket(store, key, limit, now) {
    if (store.size &gt;= maxEntries) pruneStore(store, now);
    let entry = store.get(key);
    if (!entry || now &gt;= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      store.set(key, entry);
    }
    entry.count += 1;
    return {
      blocked: entry.count &gt; limit,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000))
    };
  }

  function middleware(req, res, next) {
    const now = Date.now();
    if (now - lastSweepAt &gt;= windowMs) {
      pruneStore(ipBuckets, now);
      pruneStore(pairBuckets, now);
      lastSweepAt = now;
    }

    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const email = typeof req.validatedLogin?.email === 'string' ? req.validatedLogin.email : 'unknown';

    const ipCheck = touchBucket(ipBuckets, ip, maxPerIp, now);
    if (ipCheck.blocked) {
      res.setHeader('Retry-After', String(ipCheck.retryAfterSec));
      return next(new AppError(429, 'RATE_LIMITED', 'IP gui qua nhieu yeu cau dang nhap, vui long cho.'));
    }

    const pairCheck = touchBucket(pairBuckets, &#96;&#36;{ip}:&#36;{email}&#96;, maxPerPair, now);
    if (pairCheck.blocked) {
      res.setHeader('Retry-After', String(pairCheck.retryAfterSec));
      return next(new AppError(429, 'RATE_LIMITED', 'Qua nhieu lan thu dang nhap cho tai khoan nay, vui long cho.'));
    }

    return next();
  }

  function resetPair(ip, email) {
    pairBuckets.delete(&#96;&#36;{ip}:&#36;{email}&#96;);
  }

  return { middleware, resetPair };
}</code></pre>

<p><strong>Module chuẩn 4 — <code>shared.chuan.mjs</code></strong> (đầy đủ <code>escapeRegex</code>, <code>readSingleString</code>, <code>parseListQuery</code>, upload Multer 2.5 4 lớp có Magic Bytes &amp; đổi tên UUID, <code>createMockMailer</code> và <code>createNotificationService</code> chịu lỗi SMTP):</p>
<pre><code class="language-javascript">import crypto from 'node:crypto';
import path from 'node:path';
import multer from 'multer';
import { AppError } from './errors.mjs';

export function escapeRegex(str) {
  return String(str).replace(/[.*+?^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;');
}

export function readSingleString(raw, fieldName) {
  if (raw === undefined || raw === null || raw === '') return undefined;
  if (typeof raw !== 'string') {
    throw new AppError(
      400,
      'INVALID_QUERY_PARAM',
      &#96;Tham so truy van "&#36;{fieldName}" phai la mot chuoi don (chan mang HPP / object).&#96;
    );
  }
  return raw.trim();
}

export function parseListQuery(
  rawQuery,
  { allowedStatuses, allowedSortFields, defaultSort = '-createdAt', maxLimit = 50 }
) {
  const q = readSingleString(rawQuery.q, 'q') || '';
  if (q.length &gt; 100) {
    throw new AppError(400, 'INVALID_QUERY_PARAM', 'Tu khoa tim kiem q toi da 100 ky tu.');
  }

  const status = readSingleString(rawQuery.status, 'status');
  if (status &amp;&amp; !allowedStatuses.includes(status)) {
    throw new AppError(400, 'INVALID_STATUS', &#96;Trang thai "&#36;{status}" khong thuoc danh sach hop le.&#96;);
  }

  const sortRaw = readSingleString(rawQuery.sort, 'sort') || defaultSort;
  const desc = sortRaw.startsWith('-');
  const sortField = desc ? sortRaw.slice(1) : sortRaw;
  if (!allowedSortFields.includes(sortField)) {
    throw new AppError(400, 'INVALID_SORT_FIELD', &#96;Truong sap xep "&#36;{sortField}" khong nam trong whitelist.&#96;);
  }

  const pageStr = readSingleString(rawQuery.page, 'page');
  const limitStr = readSingleString(rawQuery.limit, 'limit');
  const page = pageStr ? Number.parseInt(pageStr, 10) : 1;
  const rawLimit = limitStr ? Number.parseInt(limitStr, 10) : 10;
  if (!Number.isInteger(page) || page &lt; 1) {
    throw new AppError(400, 'INVALID_QUERY_PARAM', 'Tham so page phai la so nguyen &gt;= 1.');
  }
  if (!Number.isInteger(rawLimit) || rawLimit &lt; 1) {
    throw new AppError(400, 'INVALID_QUERY_PARAM', 'Tham so limit phai la so nguyen &gt;= 1.');
  }
  const limit = Math.min(rawLimit, maxLimit);

  return {
    q,
    safeRegex: q ? new RegExp(escapeRegex(q), 'i') : null,
    status: status || null,
    sort: { field: sortField, dir: desc ? -1 : 1, tieBreaker: '_id' },
    page,
    limit
  };
}

export function detectImageMagicBytes(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length &lt; 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &amp;&amp;
    buffer[1] === 0x50 &amp;&amp;
    buffer[2] === 0x4e &amp;&amp;
    buffer[3] === 0x47 &amp;&amp;
    buffer[4] === 0x0d &amp;&amp;
    buffer[5] === 0x0a &amp;&amp;
    buffer[6] === 0x1a &amp;&amp;
    buffer[7] === 0x0a
  ) {
    return 'png';
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff &amp;&amp; buffer[1] === 0xd8 &amp;&amp; buffer[2] === 0xff) {
    return 'jpg';
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &amp;&amp;
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

const ALLOWED_IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/webp']);
const ALLOWED_IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp']);

export function createCourtPhotoUploadMiddleware({ fieldName = 'photo', maxBytes = 2048 } = {}) {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxBytes, files: 1 },
    fileFilter(_req, file, cb) {
      const ext = path.extname(file.originalname || '').toLowerCase();
      if (!ALLOWED_IMAGE_MIME.has(file.mimetype) || !ALLOWED_IMAGE_EXT.has(ext)) {
        return cb(
          new AppError(400, 'INVALID_FILE_TYPE', 'Chi chap nhan anh PNG, JPEG hoac WebP (chan PDF, SVG, script).')
        );
      }
      return cb(null, true);
    }
  });

  return [
    upload.single(fieldName),
    function verifyMagicAndRename(req, _res, next) {
      if (!req.file) {
        return next(new AppError(400, 'FILE_REQUIRED', &#96;Thieu tep anh tai truong "&#36;{fieldName}".&#96;));
      }
      const detectedExt = detectImageMagicBytes(req.file.buffer);
      if (!detectedExt) {
        return next(
          new AppError(
            400,
            'INVALID_FILE_SIGNATURE',
            'Magic Bytes cua tep khong phai anh PNG/JPEG/WebP hop le (nghi ngo gia mao MIME).'
          )
        );
      }
      req.safeUpload = {
        storedName: &#96;court-&#36;{crypto.randomUUID()}.&#36;{detectedExt}&#96;,
        detectedExt,
        size: req.file.size
      };
      return next();
    }
  ];
}

export function createMockMailer() {
  const outbox = [];
  let shouldFailNext = false;
  return {
    outbox,
    setFailNext(flag) {
      shouldFailNext = Boolean(flag);
    },
    async send({ to, subject, text }) {
      if (shouldFailNext) {
        shouldFailNext = false;
        throw new Error('SMTP_CONNECTION_TIMEOUT_SIMULATED');
      }
      const entry = { id: &#96;mail-&#36;{outbox.length + 1}&#96;, to, subject, text, sentAt: new Date().toISOString() };
      outbox.push(entry);
      return entry;
    }
  };
}

export function createNotificationService({ store, mailer, logger }) {
  return {
    async notifyBookingConfirmed({ userId, userEmail, booking }) {
      const notif = {
        id: &#96;notif-&#36;{store.length + 1}&#96;,
        userId,
        type: 'BOOKING_CONFIRMED',
        title: &#96;San &#36;{booking.courtName} da duoc xac nhan&#96;,
        message: &#96;Don &#36;{booking.id} luc &#36;{booking.slotStart} ngay &#36;{booking.date} da duoc xac nhan.&#96;,
        isRead: false,
        createdAt: new Date().toISOString()
      };
      store.push(notif);

      let emailSent = false;
      try {
        await mailer.send({
          to: userEmail,
          subject: &#96;[CourtBook] Xac nhan don &#36;{booking.id}&#96;,
          text: notif.message
        });
        emailSent = true;
      } catch (err) {
        if (logger &amp;&amp; typeof logger.error === 'function') {
          logger.error('[MAILER_FAILED]', err.message);
        }
      }

      return { notification: notif, emailSent };
    }
  };
}</code></pre>

<p><strong>Module chuẩn 5 — <code>app.chuan.mjs</code></strong> (đầy đủ ứng dụng Express 5 nối trọn 6 việc, bật <code>trustProxy</code> theo cấu hình, có <code>POST /api/v1/auth/logout</code>, Anti-IDOR, lọc danh sách, upload, thông báo và khiên bắt lỗi):</p>
<pre><code class="language-javascript">import express from 'express';
import { AppError, createErrorHandler } from './errors.mjs';
import {
  buildRefreshCookieHeader,
  clearRefreshCookieHeader,
  generateRefreshToken,
  hashPassword,
  hashRefreshToken,
  parseCookieHeader,
  requireAuth,
  requireRole,
  signAccessToken,
  verifyPasswordTimingSafe
} from './auth.chuan.mjs';
import {
  createCorsMiddleware,
  createTwoLayerLoginRateLimiter,
  validateLoginBody
} from './security.chuan.mjs';
import {
  createCourtPhotoUploadMiddleware,
  createMockMailer,
  createNotificationService,
  parseListQuery
} from './shared.chuan.mjs';

export async function createHardenedChapter3App({
  jwtSecret = 'demo-only-32-byte-secret-courtbook-g07-2026',
  allowedOrigins = ['http://localhost:5173', 'https://courtbook.example.com'],
  maxPhotoBytes = 2048,
  isProd = true,
  trustProxy = false,
  cookieSecure = false,
  cookieSameSite = 'Lax',
  mailer = createMockMailer(),
  logger = { error() {} }
} = {}) {
  const app = express();
  if (trustProxy) app.set('trust proxy', trustProxy);
  app.use(createCorsMiddleware(allowedOrigins));
  app.use(express.json({ limit: '16kb' }));

  const dummyHash = await hashPassword('DummyTimingSafe@2026');

  // Seeded in-memory repository (replace with Mongoose models/repositories in MongoDB deployment)
  const users = [
    {
      id: 'u-an',
      name: 'Nguyen Van An',
      email: 'an.nv@example.com',
      passwordHash: await hashPassword('AnCourt@2026'),
      role: 'PLAYER'
    },
    {
      id: 'u-binh',
      name: 'Tran Thi Binh',
      email: 'binh.tt@example.com',
      passwordHash: await hashPassword('BinhCourt@2026'),
      role: 'PLAYER'
    },
    {
      id: 'u-staff',
      name: 'Le Minh Quan',
      email: 'minh.st@example.com',
      passwordHash: await hashPassword('StaffCourt@2026'),
      role: 'STAFF'
    }
  ];

  const bookings = [
    {
      id: 'bk-1',
      playerId: 'u-an',
      courtId: 'c1',
      courtName: 'San A1 (VIP)',
      date: '2026-10-15',
      slotStart: '18:00',
      status: 'PENDING',
      createdAt: '2026-10-10T08:00:00.000Z'
    },
    {
      id: 'bk-2',
      playerId: 'u-an',
      courtId: 'c2',
      courtName: 'San A2 (Thuong)',
      date: '2026-10-16',
      slotStart: '19:00',
      status: 'CONFIRMED',
      createdAt: '2026-10-10T09:00:00.000Z'
    },
    {
      id: 'bk-3',
      playerId: 'u-binh',
      courtId: 'c1',
      courtName: 'San A1 (VIP)',
      date: '2026-10-15',
      slotStart: '20:00',
      status: 'PENDING',
      createdAt: '2026-10-10T10:00:00.000Z'
    }
  ];

  const notifications = [
    {
      id: 'notif-seed-binh',
      userId: 'u-binh',
      type: 'BOOKING_CREATED',
      title: 'Don bk-3 da tao',
      message: 'Cho xac nhan san A1',
      isRead: false,
      createdAt: '2026-10-10T10:00:05.000Z'
    }
  ];

  // Refresh session store keyed by SHA-256 hash: { userId, familyId, used, revoked, expiresAt }
  const refreshSessions = new Map();
  const loginLimiter = createTwoLayerLoginRateLimiter({ windowMs: 60_000, maxPerPair: 5, maxPerIp: 12 });
  const notifService = createNotificationService({ store: notifications, mailer, logger });
  const auth = requireAuth(jwtSecret);

  function revokeFamily(familyId) {
    for (const session of refreshSessions.values()) {
      if (session.familyId === familyId) session.revoked = true;
    }
  }

  // 1. Register: whitelist fields, enforce 8-72 UTF-8 bytes, bcrypt hash, force role='PLAYER'
  app.post('/api/v1/auth/register', async (req, res) =&gt; {
    const body = req.body || {};
    if (typeof body.name !== 'string' || typeof body.email !== 'string' || typeof body.password !== 'string') {
      throw new AppError(400, 'INVALID_INPUT', 'name, email, password bat buoc la chuoi hop le.');
    }
    const cleanEmail = body.email.trim().toLowerCase();
    if (!cleanEmail.includes('@')) {
      throw new AppError(400, 'INVALID_EMAIL', 'Email khong dung dinh dang.');
    }
    if (users.some((u) =&gt; u.email === cleanEmail)) {
      throw new AppError(409, 'EMAIL_EXISTS', 'Email nay da duoc dang ky.');
    }
    const passwordHash = await hashPassword(body.password);
    const created = {
      id: &#96;u-&#36;{users.length + 1}&#96;,
      name: body.name.trim(),
      email: cleanEmail,
      passwordHash,
      role: 'PLAYER'
    };
    users.push(created);
    return res.status(201).json({
      success: true,
      data: { id: created.id, name: created.name, email: created.email, role: created.role }
    });
  });

  // 2. Login: validate primitive strings, 2-layer rate limit, timing-safe bcrypt, HttpOnly refresh cookie
  app.post('/api/v1/auth/login', validateLoginBody, loginLimiter.middleware, async (req, res) =&gt; {
    const { email, password } = req.validatedLogin;
    const user = users.find((u) =&gt; u.email === email);
    const ok = await verifyPasswordTimingSafe(password, user?.passwordHash || null, dummyHash);
    if (!ok) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Email hoac mat khau khong dung.');
    }
    loginLimiter.resetPair(req.ip || 'unknown', email);

    const accessToken = signAccessToken(user, jwtSecret, '15m');
    const rawRefresh = generateRefreshToken();
    const familyId = &#96;fam-&#36;{user.id}-&#36;{refreshSessions.size + 1}&#96;;
    refreshSessions.set(hashRefreshToken(rawRefresh), {
      userId: user.id,
      familyId,
      used: false,
      revoked: false,
      expiresAt: Date.now() + 7 * 24 * 3600 * 1000
    });

    res.setHeader(
      'Set-Cookie',
      buildRefreshCookieHeader(rawRefresh, { isProd: cookieSecure, sameSite: cookieSameSite })
    );
    return res.status(200).json({
      success: true,
      data: { accessToken, user: { id: user.id, name: user.name, role: user.role } }
    });
  });

  // 3. Refresh token rotation + reuse detection
  app.post('/api/v1/auth/refresh', (req, res) =&gt; {
    const cookies = parseCookieHeader(req.headers.cookie);
    const rawRefresh = cookies.refreshToken;
    if (!rawRefresh) {
      throw new AppError(401, 'REFRESH_MISSING', 'Thieu refresh token cookie.');
    }
    const tokenHash = hashRefreshToken(rawRefresh);
    const session = refreshSessions.get(tokenHash);
    if (!session || session.revoked || Date.now() &gt; session.expiresAt) {
      throw new AppError(401, 'REFRESH_INVALID', 'Phien dang nhap khong hop le hoac da bi thu hoi.');
    }
    if (session.used) {
      revokeFamily(session.familyId);
      throw new AppError(
        401,
        'REFRESH_REUSE_DETECTED',
        'Phat hien tai su dung refresh token cu — toan bo phien gia dinh da bi thu hoi.'
      );
    }

    session.used = true;
    const user = users.find((u) =&gt; u.id === session.userId);
    const nextRaw = generateRefreshToken();
    refreshSessions.set(hashRefreshToken(nextRaw), {
      userId: user.id,
      familyId: session.familyId,
      used: false,
      revoked: false,
      expiresAt: Date.now() + 7 * 24 * 3600 * 1000
    });

    const accessToken = signAccessToken(user, jwtSecret, '15m');
    res.setHeader(
      'Set-Cookie',
      buildRefreshCookieHeader(nextRaw, { isProd: cookieSecure, sameSite: cookieSameSite })
    );
    return res.status(200).json({ success: true, data: { accessToken } });
  });

  // 3b. Logout: revoke entire session family + clear refresh cookie with matching Path
  app.post('/api/v1/auth/logout', (req, res) =&gt; {
    const cookies = parseCookieHeader(req.headers.cookie);
    const rawRefresh = cookies.refreshToken;
    if (rawRefresh) {
      const session = refreshSessions.get(hashRefreshToken(rawRefresh));
      if (session) revokeFamily(session.familyId);
    }
    res.setHeader(
      'Set-Cookie',
      clearRefreshCookieHeader({ isProd: cookieSecure, sameSite: cookieSameSite })
    );
    return res.status(200).json({ success: true, data: { loggedOut: true } });
  });

  // 4. List bookings: role-scoped + safe regex + sort whitelist + limit cap + tie-breaker
  app.get('/api/v1/bookings', auth, (req, res) =&gt; {
    const parsed = parseListQuery(req.query, {
      allowedStatuses: ['PENDING', 'CONFIRMED', 'CANCELLED'],
      allowedSortFields: ['createdAt', 'date', 'slotStart'],
      defaultSort: '-createdAt',
      maxLimit: 50
    });

    let items = bookings.filter((b) =&gt;
      req.user.role === 'STAFF' || req.user.role === 'ADMIN' ? true : b.playerId === req.user.id
    );
    if (parsed.status) items = items.filter((b) =&gt; b.status === parsed.status);
    if (parsed.safeRegex) items = items.filter((b) =&gt; parsed.safeRegex.test(b.courtName));

    items.sort((a, b) =&gt; {
      const av = String(a[parsed.sort.field] || '');
      const bv = String(b[parsed.sort.field] || '');
      if (av !== bv) return av &lt; bv ? -1 * parsed.sort.dir : 1 * parsed.sort.dir;
      return a.id &lt; b.id ? -1 : 1;
    });

    const total = items.length;
    const start = (parsed.page - 1) * parsed.limit;
    const pageItems = items.slice(start, start + parsed.limit);

    return res.status(200).json({
      success: true,
      data: pageItems,
      meta: {
        page: parsed.page,
        limit: parsed.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / parsed.limit)),
        sort: &#96;&#36;{parsed.sort.dir === -1 ? '-' : ''}&#36;{parsed.sort.field}&#96;
      }
    });
  });

  // 5. Get single booking: Anti-IDOR ownership guard
  app.get('/api/v1/bookings/:id', auth, (req, res) =&gt; {
    const found = bookings.find((b) =&gt; b.id === req.params.id);
    if (!found) throw new AppError(404, 'BOOKING_NOT_FOUND', 'Khong tim thay don dat san.');
    const isPrivileged = req.user.role === 'STAFF' || req.user.role === 'ADMIN';
    if (!isPrivileged &amp;&amp; found.playerId !== req.user.id) {
      throw new AppError(403, 'FORBIDDEN_OWNER', 'Ban khong co quyen xem don dat san cua nguoi khac.');
    }
    return res.status(200).json({ success: true, data: found });
  });

  // 6. Confirm booking: STAFF/ADMIN only + creates in-app notification &amp; resilient email
  app.patch('/api/v1/bookings/:id/confirm', auth, requireRole('STAFF', 'ADMIN'), async (req, res) =&gt; {
    const found = bookings.find((b) =&gt; b.id === req.params.id);
    if (!found) throw new AppError(404, 'BOOKING_NOT_FOUND', 'Khong tim thay don dat san.');
    found.status = 'CONFIRMED';

    const owner = users.find((u) =&gt; u.id === found.playerId);
    const { notification, emailSent } = await notifService.notifyBookingConfirmed({
      userId: found.playerId,
      userEmail: owner?.email || 'unknown@example.com',
      booking: found
    });

    return res.status(200).json({
      success: true,
      data: found,
      meta: { notificationId: notification.id, emailSent }
    });
  });

  // 7. Cancel booking: PLAYER (owner) or ADMIN — Anti-IDOR
  app.patch('/api/v1/bookings/:id/cancel', auth, requireRole('PLAYER', 'ADMIN'), (req, res) =&gt; {
    const found = bookings.find((b) =&gt; b.id === req.params.id);
    if (!found) throw new AppError(404, 'BOOKING_NOT_FOUND', 'Khong tim thay don dat san.');
    if (req.user.role !== 'ADMIN' &amp;&amp; found.playerId !== req.user.id) {
      throw new AppError(403, 'FORBIDDEN_OWNER', 'Ban khong the huy don dat san cua nguoi khac.');
    }
    found.status = 'CANCELLED';
    return res.status(200).json({ success: true, data: found });
  });

  // 8. Upload court photo: STAFF/ADMIN only + Multer limits + MIME/ext + Magic Bytes + UUID filename
  app.post(
    '/api/v1/courts/:id/photo',
    auth,
    requireRole('STAFF', 'ADMIN'),
    ...createCourtPhotoUploadMiddleware({ fieldName: 'photo', maxBytes: maxPhotoBytes }),
    (req, res) =&gt; {
      return res.status(201).json({
        success: true,
        data: {
          courtId: req.params.id,
          storedName: req.safeUpload.storedName,
          detectedExt: req.safeUpload.detectedExt,
          size: req.safeUpload.size
        }
      });
    }
  );

  // 9. Notifications: list own + mark read with Anti-IDOR + read-all
  app.get('/api/v1/notifications', auth, (req, res) =&gt; {
    const own = notifications.filter((n) =&gt; n.userId === req.user.id);
    const unreadCount = own.filter((n) =&gt; !n.isRead).length;
    return res.status(200).json({ success: true, data: own, meta: { unreadCount, total: own.length } });
  });

  app.patch('/api/v1/notifications/:id/read', auth, (req, res) =&gt; {
    const notif = notifications.find((n) =&gt; n.id === req.params.id);
    if (!notif) throw new AppError(404, 'NOTIFICATION_NOT_FOUND', 'Khong tim thay thong bao.');
    if (notif.userId !== req.user.id) {
      throw new AppError(403, 'FORBIDDEN_OWNER', 'Ban khong duoc doc hoac danh dau thong bao cua nguoi khac.');
    }
    notif.isRead = true;
    return res.status(200).json({ success: true, data: notif });
  });

  app.patch('/api/v1/notifications/read-all', auth, (req, res) =&gt; {
    let updated = 0;
    for (const n of notifications) {
      if (n.userId === req.user.id &amp;&amp; !n.isRead) {
        n.isRead = true;
        updated += 1;
      }
    }
    return res.status(200).json({ success: true, data: { updated } });
  });

  // 10. Crash test endpoint for verifying Express 5 async error forwarding &amp; stack hiding
  app.get('/api/v1/debug-crash', async () =&gt; {
    throw new Error('SECRET_MONGO_URI_LEAK_SIMULATED');
  });

  app.use(createErrorHandler({ isProd, logger }));

  return { app, users, bookings, notifications, mailer };
}</code></pre>

<p><strong>Module chuẩn 6 — <code>server.mjs</code></strong> (đầy đủ tệp khởi chạy máy chủ kiểm tra <code>JWT_SECRET</code> tối thiểu 32 ký tự, chỉ bật <code>TRUST_PROXY=1</code> khi chạy sau nginx và cấu hình <code>COOKIE_SAMESITE</code>):</p>
<pre><code class="language-javascript">// server.mjs — Khoi chay may chu Express 5 tren may ca nhan cua sinh vien de test bang curl/Postman
// Chay: JWT_SECRET="$(openssl rand -hex 32)" node server.mjs   # chuoi ngau nhien 64 ky tu (toi thieu 32)
import { createHardenedChapter3App } from './app.chuan.mjs';

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.length &lt; 32) {
  console.error('LOI KHOI DONG: Thieu bien moi truong JWT_SECRET (toi thieu 32 ky tu).');
  process.exit(1);
}

const port = Number(process.env.PORT || 19963);
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((s) =&gt; s.trim())
  .filter(Boolean);

// Chi bat TRUST_PROXY=1 khi Express that su chay sau reverse proxy tin cay (vd: nginx)
const trustProxy = process.env.TRUST_PROXY === '1' ? 1 : false;
// Mac dinh SameSite=Lax (cung site). Chi doi sang None khi FE va BE deploy 2 domain khac nhau (bat buoc HTTPS + kiem CSRF)
const cookieSameSite = process.env.COOKIE_SAMESITE === 'None' ? 'None' : 'Lax';
const isProd = process.env.NODE_ENV === 'production';

const { app } = await createHardenedChapter3App({
  jwtSecret,
  allowedOrigins,
  maxPhotoBytes: 2 * 1024 * 1024,
  isProd,
  trustProxy,
  cookieSecure: isProd || cookieSameSite === 'None',
  cookieSameSite,
  logger: console
});

app.listen(port, '127.0.0.1', () =&gt; {
  console.log(&#96;CourtBook Chapter 3 API dang lang nghe tai http://127.0.0.1:&#36;{port}&#96;);
});</code></pre>

<p><strong>Kết quả chạy chuẩn 1 — Kiểm toán tự động 15 điểm trên <code>app.chuan.mjs</code></strong> (output thật từ lệnh <code>node chay/wdp301-d3-4-lab/02-kiem-toan-ban-chuan.mjs</code> — xanh 15/15, 0 lỗi nặng; chạy <code>node audit-local.mjs --fixed</code> trên máy bạn cũng đạt 15/15):</p>
<div class="out">=== KIEM TOAN CHUONG 3 — BAN CHUAN DA VA ===
Du an: G07 — CourtBook | Iteration 2 (B19-B30) — Bao mat API &amp; Tinh nang chung
Tong so kiem tra: 15 | Dat: 15 | Loi nang: 0

--- CHI TIET 15 HANG MUC KIEM TOAN ---
  1. [PASS] [3.2-PLAINTEXT-PW] Mat khau duoc bam bcrypt ($2b$10$) va /register ep role=PLAYER (chan Mass Assignment).
  2. [PASS] [3.2-NOSQL-LOGIN] Chan thanh cong payload NoSQL {$ne: ""} o /login voi HTTP 400 INVALID_INPUT.
  3. [PASS] [3.2-JWT-ALGO-SECRET] requireAuth chan du 3 ca: thieu token (401), sai chu ky (401), het han (401).
  4. [PASS] [3.2-ROLE-GUARD] PLAYER goi PATCH /bookings/bk-1/confirm bi chan 403 FORBIDDEN_ROLE.
  5. [PASS] [3.2-IDOR-BOOKING] Chong IDOR: An xem (403) va huy (403) don bk-3 cua Binh deu bi chan FORBIDDEN_OWNER.
  6. [PASS] [3.2-REFRESH-ROTATION] Refresh cookie co HttpOnly+SameSite=Lax, xoay vong token moi va thu hoi toan bo phien khi phat hien tai dung.
  7. [PASS] [3.2-LOGOUT-REVOKE] POST /auth/logout thu hoi toan bo familyId va xoa cookie dung Path=/api/v1/auth (Max-Age=0).
  8. [PASS] [3.2-CORS-WILDCARD] CORS cho phep http://localhost:5173 (credentials=true) va tu choi https://evil.example (403).
  9. [PASS] [3.2-RATELIMIT-STACK] Rate limit chan lan dang nhap sai thu 6 (429 + Retry-After) va loi 500 an hoan toan stack trace.
  10. [PASS] [3.3-QUERY-REGEX-CRASH] escapeRegex xu ly an toan ?q=San A1 (VIP (200) va co lap du lieu theo quyen so huu PLAYER (chi thay don cua An).
  11. [PASS] [3.3-SORT-WHITELIST] Chan sort=passwordHash (400), kep tran limit=999 -&gt; 50, chan HPP ?page=1&amp;page=2 (400).
  12. [PASS] [3.3-UPLOAD-MIME-EXT] Upload chan PLAYER (403), chan PDF (400) va chan SVG XSS (400).
  13. [PASS] [3.3-UPLOAD-MAGIC-PATH] Magic Bytes chan PNG gia mao &lt;script&gt; (400) va doi ten ../../evil-court.png thanh UUID an toan.
  14. [PASS] [3.3-UPLOAD-SIZE] Tep vuot 2048 byte bi tu choi dung chuan 413 FILE_TOO_LARGE.
  15. [PASS] [3.3-NOTIF-IDOR-MAILER] Xac nhan don tao thong bao &amp; van tra 200 khi SMTP loi (ghi log an toan) + chan IDOR thong bao (403).

KET QUA: DAT (PASS — san sang nop Moc 3 &amp; demo Iteration 2)
Nhat ky loi noi bo da ghi nhan an toan: 2 muc (khong ro ra client).</div>

<p><strong>Kết quả chạy chuẩn 2 — Chuỗi 11 bước end-to-end đầy đủ</strong> (output thật từ lệnh <code>node chay/wdp301-d3-4-lab/03-demo-luong-bao-mat-va-tinh-nang.mjs</code>, gồm cả bước 4 kiểm chứng <code>POST /auth/logout</code> thu hồi phiên):</p>
<div class="out">=== DEMO 11 BUOC END-TO-END: COURTBOOK G07 (CHUONG 3) ===
1) Dang ky thu nang quyen role=ADMIN -&gt; 201 | role duoc cap: PLAYER
2) Dang nhap An -&gt; 200 | Set-Cookie flags: refreshToken=&lt;an&gt;; HttpOnly; SameSite=Lax; Path=/api/v1/auth; Max-Age=604800
3) Refresh xoay vong: 200 | Tai dung token cu: 401 REFRESH_REUSE_DETECTED | Token moi bi thu hoi theo: 401 REFRESH_INVALID
4) Logout thu hoi phien: 200 | Clear-Cookie: refreshToken=; HttpOnly; SameSite=Lax; Path=/api/v1/auth; Max-Age=0 | Refresh sau logout: 401 REFRESH_INVALID
5) Tim ?q=San A1 (VIP (PLAYER An) -&gt; 200 | total: 1 | sort=passwordHash -&gt; 400 INVALID_SORT_FIELD
6) PLAYER tu /confirm -&gt; 403 FORBIDDEN_ROLE | IDOR huy bk-3 cua Binh -&gt; 403 FORBIDDEN_OWNER
7) STAFF confirm bk-1 -&gt; 200 emailSent= true | confirm bk-3 luc SMTP loi -&gt; 200 emailSent= false | outbox= 1
8) Thong bao cua An: 200 unread= 1 | IDOR doc thong bao Binh -&gt; 403 FORBIDDEN_OWNER
9) Upload PNG hop le -&gt; 201 storedName= court-5abf3594-b1a1-4d5a-9c07-2d5306b17717.png
   Gia mao PNG -&gt; 400 INVALID_FILE_SIGNATURE | Qua 2048B -&gt; 413 FILE_TOO_LARGE
10) CORS evil.example -&gt; 403 CORS_ORIGIN_DENIED | NoSQL $ne login -&gt; 400 INVALID_INPUT
11) Rate limit lan 6 -&gt; 429 RATE_LIMITED Retry-After= 60 | Crash 500 hasStack= false
Server logs da ghi noi bo: [MAILER_FAILED] SMTP_CONNECTION_TIMEOUT_SIMULATED ; [UNHANDLED_ERROR] SECRET_MONGO_URI_LEAK_SIMULATED</div>

<p><strong>Chạy thử trên máy cá nhân với HTTP thật &amp; <code>curl</code></strong> (lệnh shell minh họa — không đặt <code>TRUST_PROXY=1</code> khi chạy trực tiếp không qua proxy; chỉ bật biến này khi chạy thật sau nginx):</p>
<pre><code class="language-bash"><span class="tok-comment"># Cua so lenh 1: bat may chu CourtBook ban chuan tren may ban</span>
JWT_SECRET="demo-only-32-byte-secret-courtbook-g07-2026" PORT=19963 node server.mjs

<span class="tok-comment"># Cua so lenh 2: thu chan NoSQL $ne (400), dang nhap + cookie HttpOnly, xoay vong refresh va logout thu hoi phien</span>
curl -i -X POST http://127.0.0.1:19963/api/v1/auth/login -H "Content-Type: application/json" -d '{"email":{"$ne":""},"password":"x"}'
curl -i -c cookies.txt -X POST http://127.0.0.1:19963/api/v1/auth/login -H "Content-Type: application/json" -d '{"email":"an.nv@example.com","password":"AnCourt@2026"}'
curl -i -b cookies.txt -c cookies2.txt -X POST http://127.0.0.1:19963/api/v1/auth/refresh
curl -i -b cookies2.txt -X POST http://127.0.0.1:19963/api/v1/auth/logout</code></pre>

<p><strong>Tờ tóm tắt hồ sơ nộp Mốc 3 điền sẵn</strong> (đồng bộ tệp <code>chay/wdp301-d3-4-lab/mau-ho-so-moc-3-courtbook-g07.md</code> — chép sang <code>docs/</code> trên GitLab rồi đối chiếu chỉnh sang mẫu OneDrive giảng viên lớp phát):</p>
<pre><code class="language-text"># Ho so Moc du an 3 (Khung tham khao) — CourtBook (Nhom G07 · Iteration 2)
- Git Tag: m3-security-shared-v1.0 | GitLab Milestone: Iteration 2
- Ma tran Phan quyen &amp; Chong IDOR:
  POST  /api/v1/auth/register         | Cong khai | Ep role=PLAYER, bcrypt 8-72B
  POST  /api/v1/auth/login            | Cong khai | Chan phi-chuoi + Rate Limit 2 lop co don bo nho (429)
  POST  /api/v1/auth/refresh          | Cookie    | HttpOnly + Xoay vong + Thu hoi ca gia dinh khi tai dung
  POST  /api/v1/auth/logout           | Cookie    | Thu hoi ca familyId + xoa cookie dung Path=/api/v1/auth
  GET   /api/v1/bookings              | Dang nhap | PLAYER chi thay don cua minh; escapeRegex + whitelist sort
  GET   /api/v1/bookings/:id          | Dang nhap | Chong IDOR chu so huu (403 FORBIDDEN_OWNER)
  PATCH /api/v1/bookings/:id/confirm  | STAFF+    | requireRole + Thong bao trong app + Mailer chiu loi
  PATCH /api/v1/bookings/:id/cancel   | Chu don+  | requireRole('PLAYER','ADMIN') + Chong IDOR
  POST  /api/v1/courts/:id/photo      | STAFF+    | Multer tran 413 + MIME/duoi (cam SVG) + Magic Bytes + UUID
  PATCH /api/v1/notifications/:id/read| Dang nhap | Chong IDOR chu so huu (403 FORBIDDEN_OWNER)
- Bang chung: Lab CourtBook 15/15 PASS; smoke test de tai nhom xanh; git ls-files .env &amp; git log --all --oneline -- .env rong; dong bo .env.example.</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 — Chuyển chuỗi kiểm thử sang bộ test <code>node:test</code> cho đề tài của bạn:</strong> Viết lại <code>audit-local.mjs</code> bằng <code>node:test</code> và <code>node:assert/strict</code> có sẵn trong Node 22 nhắm vào các route đề tài nhóm bạn để sang Chương 6 (GitLab CI), pipeline tự động chặn mọi Merge Request nếu có đồng đội vô tình gỡ <code>requireRole</code>, bỏ thu hồi logout, hỏng <code>escapeRegex</code> hay để lộ <code>err.stack</code>.</li>
  <li><strong>Thử thách 2 — Đưa Refresh Session &amp; Rate Limit sang MongoDB TTL / Redis:</strong> Bản demo dùng <code>Map</code> bộ nhớ nên khởi động lại Node sẽ xóa phiên. Hãy tạo Mongoose schema <code>RefreshSession</code> có <code>expiresAt: { type: Date, index: { expireAfterSeconds: 0 } }</code> (TTL index để MongoDB tự dọn phiên hết hạn) — hoặc đưa bộ đếm rate limit lên Redis khi chạy nhiều tiến trình server.</li>
  <li><strong>Thử thách 3 — Tải ảnh qua URL ký sẵn (Presigned URL) lên Object Storage:</strong> Thay vì cho ảnh 5 MB đi qua RAM của Express bằng Multer, thiết kế endpoint <code>POST /api/v1/courts/:id/photo-upload-url</code> (vẫn bọc <code>requireAuth</code> + <code>requireRole('STAFF', 'ADMIN')</code>) kiểm tra MIME/dung lượng rồi cấp đường dẫn ký sẵn ngắn hạn để trình duyệt tải thẳng lên Cloudflare R2 hoặc AWS S3.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy &amp; đọc kỹ bản kiểm toán đỏ ngay trên máy:</strong> Tạo thư mục <code>lab3-courtbook/</code>, chạy <code>npm init -y</code>, thêm <code>"type": "module"</code>, cài <code>express bcrypt jsonwebtoken cors multer</code>, lưu <code>app.loi.mjs</code> và <code>audit-local.mjs</code> từ Mục 3 rồi chạy <code>node audit-local.mjs</code> để nhìn tận mắt cả 15 lỗi đỏ.</li>
  <li><strong>Tự tay vá một lỗi bảo mật &amp; một lỗi tiện ích:</strong> Thay <code>jwt.decode()</code> bằng <code>jwt.verify(..., { algorithms: ['HS256'] })</code>, gắn <code>requireRole('STAFF', 'ADMIN')</code> vào <code>/confirm</code>, sửa <code>/logout</code> thu hồi phiên &amp; xóa đúng <code>Path=/api/v1/auth</code>, rồi bổ sung <code>escapeRegex()</code> và <code>detectImageMagicBytes()</code>. Chạy lại <code>node audit-local.mjs</code> và xem số lỗi đỏ tụt xuống.</li>
  <li><strong>Ánh xạ Mốc 3 &amp; viết smoke test cho đề tài Bài 0.7 của bạn:</strong> Điền đủ Ma trận Phân quyền &amp; Chống IDOR (có cả <code>POST /auth/logout</code>) cho mọi endpoint đề tài bạn đã chọn, đồng thời chỉnh <code>audit-local.mjs</code> thành kịch bản smoke test tương đương gọi vào các route đề tài của chính bạn.</li>
  <li><strong>Soát sạch lịch sử Git &amp; thử chạy trên <code>localhost</code>:</strong> Đừng chỉ dựa vào <code>git status</code> (lệnh này không nhìn thấy lịch sử Git, và <code>.gitignore</code> không gỡ được tệp đã lỡ commit). Hãy chạy <code>git ls-files .env</code> và <code>git log --all --oneline -- .env</code> — cả hai PHẢI trả rỗng (nếu bí mật đã từng lộ vào Git, phải <strong>đổi/rotate ngay</strong> <code>JWT_SECRET</code>, mật khẩu CSDL và khóa SMTP vì xóa tệp ở commit sau không xóa nó khỏi lịch sử). Sau đó bật <code>server.mjs</code> kèm <code>JWT_SECRET</code> dài 32 ký tự rồi bắn 4 lệnh <code>curl</code> ở trên.</li>
</ol>
<p><strong>Đạt khi:</strong> Ứng dụng CourtBook đã vá đạt <code>15/15 [PASS]</code> (<code>Loi nang: 0</code>), repo dự án của chính bạn đã commit Ma trận Phân quyền/IDOR Mốc 3 cùng <strong>kịch bản smoke test tương đương tự viết cho endpoint đề tài của mình chạy xanh</strong>, không còn header tạm <code>x-demo-*</code>, và cả <code>git ls-files .env</code> lẫn <code>git log --all --oneline -- .env</code> đều trả rỗng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">bcrypt &amp; Timing-Safe Compare (Băm mật khẩu &amp; cân bằng thời gian)</span><span class="v">Hàm băm chậm có muối 128-bit, hệ số cost và trần 72 byte UTF-8, kết hợp băm giả để email không tồn tại vẫn mất thời gian tương đương sai mật khẩu.</span></div>
  <div class="kv"><span class="k">JWT Verification, Refresh Rotation &amp; Logout (Xác minh JWT &amp; vòng đời phiên)</span><span class="v">Kiểm chữ ký bằng <code>jwt.verify(..., { algorithms: ['HS256'] })</code>, xoay vòng cookie refresh <code>HttpOnly</code> và thu hồi cả <code>familyId</code> khi tái dùng hoặc khi gọi <code>POST /auth/logout</code>.</span></div>
  <div class="kv"><span class="k">XSS, CSP &amp; CSRF (Chèn script, chính sách nguồn &amp; giả mạo yêu cầu)</span><span class="v">XSS là chèn JavaScript độc vào trang chạy trong trình duyệt nạn nhân (<code>HttpOnly</code> không thay thế escape đầu ra &amp; CSP); CSRF lợi dụng cookie gửi chéo site (cần rà kỹ nếu dùng <code>SameSite=None; Secure</code>).</span></div>
  <div class="kv"><span class="k">RBAC vs. Anti-IDOR (Phân quyền vai trò vs. chống truy cập chéo chủ)</span><span class="v">RBAC kiểm tra bạn thuộc vai trò nào (<code>requireRole</code>), còn Anti-IDOR kiểm tra bản ghi mục tiêu có đúng của bạn không (<code>ownerId === req.user.id</code>).</span></div>
  <div class="kv"><span class="k">Reverse Proxy — nginx &amp; <code>trust proxy</code> (Máy chủ trung gian &amp; tin IP chuyển tiếp)</span><span class="v">nginx đứng trước Express nhận HTTPS rồi chuyển tiếp; chỉ bật <code>trust proxy</code> khi chạy sau proxy để Express tin <code>X-Forwarded-For</code> lấy IP thật, tránh bị giả mạo IP.</span></div>
  <div class="kv"><span class="k">ReDoS, <code>escapeRegex</code> &amp; HPP (Treo CPU vì regex &amp; lặp tham số)</span><span class="v">ReDoS làm treo CPU do biểu thức chính quy quay lui quá mức; <code>escapeRegex</code> thoát ký tự đặc biệt, còn ép chuỗi đơn chặn mảng <code>?page=1&amp;page=2</code>.</span></div>
  <div class="kv"><span class="k">Magic Bytes Verification (Soi chữ ký nhị phân đầu tệp)</span><span class="v">Đọc trực tiếp các byte đầu tiên của tệp (PNG/JPEG/WebP) thay vì tin header MIME hay đuôi tệp do client tự khai báo.</span></div>
  <div class="kv"><span class="k">SMTP, TTL Index &amp; Mailer Adapter (Giao thức thư, chỉ mục tự xóa &amp; cô lập lỗi)</span><span class="v">SMTP là giao thức gửi email được bọc trong Adapter có <code>try/catch</code>; TTL index là chỉ mục để MongoDB tự xóa bản ghi phiên hết hạn theo <code>expiresAt</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chương 3 nâng cấp bản backend Iteration 1 mỏng manh thành backend Iteration 2 vững chắc trên hai trụ cột: <strong>Bảo mật API (Bài 3.2)</strong> và <strong>Tiện ích dùng chung (Bài 3.3)</strong>.</li>
  <li>Không bao giờ nhầm <code>401 Unauthorized</code> (chưa đăng nhập / token giả / hết hạn) với <code>403 Forbidden</code> (đã đăng nhập nhưng sai vai trò hoặc không phải chủ bản ghi) — và xóa sạch <code>jwt.decode()</code> cùng header tạm <code>x-demo-role</code>.</li>
  <li>Ghép Access Token ngắn hạn với Refresh Token xoay vòng trong cookie <code>HttpOnly</code> (lưu SHA-256 ở server), <code>POST /auth/logout</code> thu hồi cả <code>familyId</code>, CORS whitelist chặt (hiểu rõ khác biệt cùng site <code>SameSite=Lax</code> và khác site <code>SameSite=None; Secure</code>), Rate Limit 2 lớp có dọn bộ nhớ + <code>trust proxy</code> bật theo biến môi trường và chặn object NoSQL giúp bịt các lỗ hổng OWASP phổ biến nhất của đồ án MERN.</li>
  <li>Đưa <code>parseListQuery</code>, upload Multer 4 lớp soi Magic Bytes và dịch vụ thông báo/email chịu lỗi vào <code>server/src/shared/</code> giúp triệt tiêu lỗi chép-dán giữa các thành viên và có thể được đánh giá cao hơn tùy giảng viên (nhớ rằng LOC được đánh giá theo độ phức tạp và chất lượng, không phải đếm dòng thô — hỏi giảng viên bảng quy đổi của lớp và đảm bảo mỗi người có phần mã của riêng mình).</li>
  <li>Bộ kiểm toán tự động bắt gọn 15 lỗi của CourtBook dưới 1 giây — và việc tự viết kịch bản smoke test tương đương cho đề tài riêng sẽ chuẩn bị vững vàng cho buổi review Iteration 2, buổi chấm On-going Assessment 2 (hỏi giảng viên lịch lớp), <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-5-quiz">Bài 3.5 (Kiểm tra Chương 3)</a> và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Chương 4 (Frontend React)</a>.</li>
</ul>

<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 Web Application Security Risks</span><span class="lc-sub">Tài liệu chuẩn về Broken Access Control (IDOR), lỗi mã hóa, Injection và sai cấu hình bảo mật được kiểm toán trong bài lab này.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Danh sách kiểm thực chiến về xác minh JWT, whitelist CORS, kiểm tra đầu vào, rate limit và xử lý mã lỗi HTTP an toàn.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">OWASP Password Storage Cheat Sheet</span><span class="lc-sub">Hướng dẫn chuẩn về hệ số công việc bcrypt, giới hạn 72 byte đầu vào và nguyên tắc dùng salt.</span></span>
</a>
<a class="link-card" href="https://jwt.io/introduction" target="_blank" rel="noopener">
  <span class="lc-ico">🎫</span>
  <span class="lc-body"><span class="lc-title">JWT.io — Giới thiệu JSON Web Tokens (RFC 7519)</span><span class="lc-sub">Giải phẫu trực quan 3 phần Header, Payload, Signature giúp hiểu rõ vì sao giải mã không bao giờ là xác minh.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Express Official Guide — Error Handling</span><span class="lc-sub">Cách Express 5 tự động chuyển Promise bị reject trong handler async tới bộ bắt lỗi tập trung 4 tham số.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.5 — Chapter 3 quiz|||3.5 — Kiểm tra Chương 3",
      slug: "wdp301-d3-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 3 (Bài 3.1–3.4): bcrypt 72 byte, JWT verify, xoay vòng Refresh Token, chặn IDOR/Rate Limit/lộ .env, query whitelist, escapeRegex chống ReDoS, Multer Magic Bytes và Mailer/Thông báo chịu lỗi.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 3 · Lesson 3.5 · Quiz (Iteration 1–2 — Security &amp; Shared Features · CLO2, CLO3, CLO4 · CQ4.3, CQ6.2, CQ7.2, CQ7.3)</span>
<h2>Check if your team&#39;s API security, JWT auth and shared utilities are ready for Iteration 2 review</h2>
<p class="lead">Eight scenario-based questions (12 minutes) synthesizing all of Chapter 3 from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-3-1-auth-jwt">Lesson 3.1</a> through <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Lesson 3.4</a> across our running project <strong>ClinicBook</strong> and Lab project <strong>CourtBook (Group G07)</strong>. Think of this quiz like an <strong>international airport security &amp; terminal inspection</strong>: <code>jwt.verify()</code> is the boarding-pass stamp check (unlike <code>jwt.decode()</code>, which only reads the printed name without checking the seal), Access + Refresh Token rotation is a short-lived gate pass backed by a revocable vault membership, Role Guard + Ownership check stops a passenger with a valid ticket from cancelling someone else&#39;s seat (IDOR), Multer Magic Bytes is the baggage X-ray that looks inside the bag instead of trusting the luggage tag, and the resilient Mailer Adapter ensures a delayed mail truck never halts flight check-in. Every question puts you inside a realistic team code review, security audit, or Iteration 2 review checkpoint.</p>

<div class="callout ok"><strong>Target score: 7/8 or higher.</strong> Pay closest attention to two high-cost mistake groups in WDP301 Iteration 1–2 reviews: (1) <strong>security shortcuts that collapse under live testing</strong> (calling <code>jwt.decode()</code> instead of <code>jwt.verify()</code>, hardcoding fallback secrets, leaving out Ownership checks behind <code>requireRole()</code>, skipping secret rotation after pushing <code>.env</code>, or misconfiguring <code>trust proxy</code> / <code>SameSite</code> cookies) and (2) <strong>shared-utility traps</strong> (passing raw <code>req.query.q</code> into <code>new RegExp()</code>, trusting <code>file.mimetype</code>/<code>.svg</code> without Magic Bytes, or letting an SMTP timeout crash a saved booking with HTTP <code>500</code>). Studying solo? Answer each scenario wearing both the Backend Security Lead and Code Reviewer hats.</div>

<h3>Self-check before you start</h3>
<p>Every checkpoint below maps directly to the 8 questions in this quiz, with quick glosses for key terms and links back to the source lesson. Scan all six items first — if any point feels fuzzy, review that lesson for five minutes before starting:</p>
<ul>
  <li><strong>I can</strong> hash passwords asynchronously with <code>bcrypt</code> (never <code>hashSync</code> or fast <code>SHA-256</code>), enforce the 72-byte UTF-8 ceiling via <code>Buffer.byteLength(password, &#39;utf8&#39;)</code>, hide <code>passwordHash</code> with <code>select: false</code> (opting in via <code>.select(&#39;+passwordHash&#39;)</code> only at login), and compare against a <code>DUMMY_HASH</code> when an email does not exist to prevent timing-based account enumeration (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-3-1-auth-jwt">Lesson 3.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>).</li>
  <li><strong>I can</strong> verify JWTs strictly via <code>jwt.verify(token, secret, { algorithms: [&#39;HS256&#39;] })</code> (never <code>jwt.decode()</code>), crash fast at startup if <code>JWT_SECRET</code> is missing (no fallback secret), keep sensitive data out of Base64URL payloads, and run a 15-minute Access Token + 7-day <code>HttpOnly</code> Refresh Token stored as <code>sha256(refreshToken)</code> with <strong>Rotation</strong>, <strong>Reuse Detection</strong> (revoking the full <code>familyId</code>), <code>POST /auth/logout</code> revocation, and client single-flight / brief grace-window handling for parallel browser tabs (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Lesson 3.4</a>).</li>
  <li><strong>I can</strong> separate <code>401 Unauthorized</code> from <code>403 Forbidden</code>, combine <code>requireAuth</code> + <code>requireRole()</code> + server-side <strong>Ownership checks</strong> (<code>ownerId === req.user.id</code> — or <code>404</code> on sensitive medical records to hide ID existence) to block <strong>IDOR</strong> (Insecure Direct Object Reference), configure two independent login rate-limit buckets (<code>IP:email</code> and <code>IP</code>) with conditional <code>app.set(&#39;trust proxy&#39;, 1)</code> behind Nginx, reject <code>origin: &#39;*&#39;</code> + <code>credentials: true</code>, and immediately rotate secrets if <code>.env</code> is ever pushed to GitLab (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>).</li>
  <li><strong>I can</strong> enforce one shared listing query contract (<code>?q=&amp;status=&amp;sort=-createdAt&amp;page=&amp;limit=</code>) inside <code>src/shared/</code> that blocks NoSQL operators (<code>$ne</code>, dotted keys), handles duplicate-parameter arrays (<strong>HPP</strong> — HTTP Parameter Pollution) with <code>readSingleString()</code>, clamps <code>limit</code> to <code>MAX_LIMIT</code>, and validates <code>sort</code> against an explicit <code>allowedSortFields</code> whitelist with an <code>_id</code> tie-breaker (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-3-tinh-nang-chung">Lesson 3.3</a>).</li>
  <li><strong>I can</strong> sanitize regex search with length caps plus <code>escapeRegex()</code> to prevent <code>SyntaxError</code> crashes and <strong>ReDoS</strong> (Regular Expression Denial of Service), explain why a standard B-tree index only accelerates case-sensitive anchored prefixes (<code>^abc</code>) while <code>$text</code> requires a text index, and lock down Multer uploads across 4 layers: <code>limits</code> (<code>fileSize</code>/<code>files</code>), raster-only MIME+extension whitelist (excluding <code>.svg</code> against Stored XSS), binary <strong>Magic Bytes</strong> inspection, and server-generated UUID filenames + <code>X-Content-Type-Options: nosniff</code> + <code>uploads/</code> in <code>.gitignore</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-3-tinh-nang-chung">Lesson 3.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Lesson 3.4</a>).</li>
  <li><strong>I can</strong> isolate external SMTP email behind a resilient <strong>Mailer Adapter</strong> (<code>mock</code> in dev/test, <code>try/catch</code> + <code>logger.error</code> in production so network/SMTP errors never break <code>201</code> writes), guard <code>PATCH /notifications/:id/read</code> against IDOR with proper compound indexes, and diagnose cross-site cookie delivery (<code>SameSite=Lax</code> vs <code>SameSite=None; Secure</code> over HTTPS + explicit CORS origin whitelist + CSRF defense) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-3-tinh-nang-chung">Lesson 3.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Lesson 3.4</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — believing "our login returns a JWT and Multer saves the image" means Chapter 3 is done.</strong> The most missed Chapter 3 questions come straight from live Iteration 2 demo crashes: <code>jwt.decode()</code> accepting a forged admin token, <code>requireRole(&#39;PATIENT&#39;)</code> letting Patient A open Patient B&#39;s medical record, running <code>git rm .env</code> without rotating the leaked Atlas password, <code>try/catch</code> around <code>new RegExp()</code> failing to stop a syntactically valid ReDoS payload, <code>fileFilter</code> letting a renamed script or <code>.svg</code> slip past without Magic Bytes, or an uncaught SMTP timeout turning a saved booking into HTTP <code>500</code> on campus Wi-Fi. Security and shared utilities only count when they hold up against hostile inputs and real deployment conditions.</p></div>

<h3>Chapter 3 roadmap at a glance</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">3.1 · Baseline</span> <span class="lz-t">Register, Login &amp; Basic JWT</span> <span class="lz-d">Understand the starter flow: bcrypt hashing, signing a JWT, verifying it in middleware, and guarding a route by role (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-3-1-auth-jwt">Lesson 3.1</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.2 · API Security</span> <span class="lz-t">Tokens, Anti-IDOR &amp; OWASP</span> <span class="lz-d">Harden bcrypt (72 bytes, <code>DUMMY_HASH</code>), enforce <code>jwt.verify</code> + Refresh Rotation/Reuse Detection, block IDOR, add 2-tier Rate Limit + CORS whitelist, and defend against <code>.env</code> leaks &amp; <code>$ne</code> injection (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.3 · Shared Features</span> <span class="lz-t">Query, Upload, Mail &amp; Alerts</span> <span class="lz-d">Centralize <code>parseListQuery</code> + <code>escapeRegex</code>, 4-layer Multer + Magic Bytes image upload, and resilient Mailer Adapter + In-app Notifications in <code>src/shared/</code> for quality LOC (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-3-tinh-nang-chung">Lesson 3.3</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.4 · Lab &amp; M3</span> <span class="lz-t">15-Point Audit &amp; Milestone 3</span> <span class="lz-d">Patch 15 live security/shared-feature defects on CourtBook (including <code>POST /auth/logout</code> and cross-site cookie config) and harden your own project (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Lesson 3.4</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.5 · Quiz &amp; Next</span> <span class="lz-t">Chapter 3 Gate &rarr; React SPA</span> <span class="lz-d">Pass this 8-question review gate, then move to <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Lesson 4.2 (Structuring the React front end for a team)</a> to connect protected routes and API interceptors.</span>
  </div>
</div>

<h3>🎯 What the lecturer asks</h3>
<p>Beyond picking the right quiz answers, rehearse crisp 30-second verbal answers to the FLM Constructive Questions tied to Chapter 3 (<code>CQ4.3</code>, <code>CQ6.2</code>, <code>CQ7.2</code>, <code>CQ7.3</code>) plus one frequent security follow-up at your 45-minute team review:</p>
<ol>
  <li><strong>CQ4.3 — "How did your team organize security middleware and shared utilities, and why put them in <code>server/src/shared/</code> instead of each member&#39;s own folder?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "We place <code>auth.mjs</code> and <code>security.mjs</code> in <code>middlewares/</code> and extract <code>query.utils.mjs</code>, <code>upload.middleware.mjs</code>, and <code>mailer.mjs</code> into <code>server/src/shared/</code>. That guarantees every listing screen uses one identical query contract, sort whitelist, and error format for Frontend, ensures one security fix (such as <code>escapeRegex</code> or Magic Bytes) protects every endpoint at once, and keeps our team focused on real business logic rather than copy-pasted boilerplate that lowers evaluated LOC quality."</li>
    </ul>
  </li>
  <li><strong>CQ6.2 — "Your route already has <code>requireAuth</code> and <code>requireRole(&#39;PATIENT&#39;, &#39;ADMIN&#39;)</code>. How does your business logic enforce per-screen authorization rules?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "<code>requireAuth</code> answers <em>who you are</em> (returning <code>401</code> on missing, tampered, or expired JWTs) and <code>requireRole</code> answers <em>which role you hold</em> (returning <code>403</code> for wrong roles). For any record-level action like viewing medical records, cancelling a booking, or marking a notification read, our service adds an Ownership check (<code>resource.ownerId === req.user.id</code> unless <code>ADMIN</code>) — returning <code>403</code> (or <code>404</code> on sensitive records to avoid ID enumeration) and always deriving <code>patientId</code> from <code>req.user.id</code> rather than <code>req.body</code>."</li>
    </ul>
  </li>
  <li><strong>CQ7.2 — "Which backend security and shared modules must be ready for Iteration 2, and which Frontend screens integrate with them?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "Five shared modules back our screens: (1) <code>auth</code> (login, register, refresh rotation, logout) connects to Login/Register and the global Auth interceptor; (2) <code>security</code> (CORS whitelist, NoSQL operator guard, 2-tier login rate limiter) wraps the whole API; (3) <code>query.utils</code> feeds all Search/Filter/Pagination list screens; (4) <code>upload.middleware</code> backs profile avatar and photo upload modals; and (5) <code>notification.service</code> + <code>mailer.mjs</code> power the header notification bell and booking confirmation alerts."</li>
    </ul>
  </li>
  <li><strong>CQ7.3 — "What integration bugs happen most often between Frontend, Backend, cookies, and email during a live demo — and how did your team prevent them?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "Three bugs break demos most often: (1) pairing <code>cors({ origin: &#39;*&#39; })</code> with <code>credentials: true</code> (blocked immediately by browsers — fixed via an explicit <code>CORS_ORIGINS</code> whitelist); (2) deploying Frontend and Backend on different sites while leaving the refresh cookie on <code>SameSite=Lax</code> (browsers drop it on cross-site fetch — fixed via <code>SameSite=None; Secure</code> over HTTPS + CSRF protection, or placing both on the same site behind a reverse proxy); and (3) calling SMTP synchronously without catching errors (fixed with a resilient Mailer Adapter using <code>mock</code> in dev/test and <code>try/catch</code> + logging in production so bookings still return <code>201</code>)."</li>
    </ul>
  </li>
  <li><strong>Security follow-up (CLO3 &amp; CLO4) — "What do you do if a teammate accidentally commits <code>.env</code> to your private GitLab repository?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "Running <code>git rm .env</code> is never enough because Git keeps the secret in earlier commits (as seen in the real 2016 Uber private-repo credential incident). First — and mandatory — we immediately rotate every exposed credential (MongoDB Atlas password, <code>JWT_SECRET</code>, SMTP credentials). Second, we untrack the file with <code>git rm --cached .env</code>, verify <code>.env</code> is in <code>.gitignore</code>, and share only placeholder keys in <code>.env.example</code>. Rewriting Git history with <code>git filter-repo</code> or BFG is optional and only done after coordinating with the whole team because force-pushing rewrites shared branches."</li>
    </ul>
  </li>
</ol>

<h3>🏢 At work: why reviewers block Merge Requests on Chapter 3 mistakes</h3>
<div class="note-ct">
  <p>During an OJT placement or a production Node/Express team review (including setups like <code>cuongthai.com</code>, which runs a Next.js frontend and a Node.js + Express + TypeScript backend in Docker behind Nginx with media stored on Cloudflare R2), senior reviewers immediately leave a <strong>Request Changes</strong> blocker on Merge Requests containing these three shortcuts:</p>
  <ul>
    <li><strong>Leaving <code>jwt.decode()</code>, fallback secrets, or <code>.env</code> in the diff:</strong> Even a single <code>process.env.JWT_SECRET || &#39;dev&#39;</code> or a stray <code>.env</code> file triggers CI secret-scanning alarms and fails security review on sight.</li>
    <li><strong>Trusting client input for search, sorting, or uploads:</strong> Unescaped <code>new RegExp(req.query.q)</code> opens a one-request ReDoS outage (as Cloudflare documented in its July 2019 WAF regex incident), unwhitelisted <code>sort</code> exposes internal fields, and trusting <code>file.mimetype</code> or allowing <code>.svg</code> without Magic Bytes invites Stored XSS and file spoofing.</li>
    <li><strong>Blocking the main request path on third-party email or storing uploads on ephemeral container disks:</strong> Production teams isolate SMTP/email behind resilient adapters or background queues and move uploaded images off local container folders onto Object Storage (such as Cloudflare R2 or AWS S3) so redeploys never wipe user media.</li>
  </ul>
</div>

<h3>💼 Interviewer will ask</h3>
<p>OJT and junior backend interviews routinely probe whether you understand security mechanics beyond copying middleware snippets. Rehearse crisp 20-second answers to these three questions:</p>
<ol>
  <li><strong>"Why use <code>bcrypt</code> instead of <code>SHA-256</code> for passwords, and what edge case does <code>bcrypt</code> have?"</strong>
    <ul>
      <li><strong>Short answer:</strong> "<code>SHA-256</code> is designed to be blazing fast with no built-in salt, so an attacker with a leaked DB can brute-force passwords rapidly on GPUs. <code>bcrypt</code> automatically generates a unique salt per password and uses a tunable cost factor to stay deliberately slow. One critical edge case: OpenBSD <code>bcrypt</code> silently truncates UTF-8 input at 72 bytes, so we validate <code>Buffer.byteLength(password, &#39;utf8&#39;)</code> (not <code>.length</code>) and always call the async API."</li>
    </ul>
  </li>
  <li><strong>"Why pair a short-lived Access Token with a rotating <code>HttpOnly</code> Refresh Token instead of one 7-day JWT in <code>localStorage</code>?"</strong>
    <ul>
      <li><strong>Short answer:</strong> "Stateless JWTs cannot be revoked before expiry, and anything in <code>localStorage</code> is readable by a single XSS script. A 15-minute Access Token in memory shrinks exposure, while a 7-day Refresh Token sealed in an <code>HttpOnly</code> cookie (with only its <code>SHA-256</code> hash and <code>familyId</code> stored in DB) supports instant logout revocation and Reuse Detection — if a rotated token is replayed, we revoke the whole session family."</li>
    </ul>
  </li>
  <li><strong>"How do you prevent IDOR and malicious file uploads in an Express API?"</strong>
    <ul>
      <li><strong>Short answer:</strong> "For IDOR, never rely on <code>requireRole()</code> alone — always check <code>resource.ownerId === req.user.id</code> on the server and read actor IDs from <code>req.user.id</code>, never <code>req.body</code>. For uploads, enforce four layers in Multer: strict size/count <code>limits</code>, raster-only MIME+extension whitelist (blocking <code>.svg</code>), binary Magic Bytes validation on the buffer, and server-generated UUID filenames."</li>
    </ul>
  </li>
</ol>

<p>Want to go deeper on any security or backend utility topic after this quiz? Revisit <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> or jump straight to the deep-dive lessons: <a href="/courses/authentication/learn?lessonSlug=auth-5-2-xoay-vong">Authentication — Rotation &amp; reuse detection</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-9-3-dau-vao-doc-hai">Node.js — Malicious input &amp; ReDoS</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-3-kiem-file-that">Node.js — Magic bytes &amp; real file checks</a>, and <a href="/courses/mongodb/learn?lessonSlug=mgo-9-3-nosql-injection">MongoDB — NoSQL injection &amp; Regex DoS</a>.</p>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OWASP Password Storage Cheat Sheet</span><span class="lc-sub">Official reference on bcrypt work factors, the 72-byte UTF-8 input limit, and why fast hashes like SHA-256 must not store passwords.</span></span>
</a>
<a class="link-card" href="https://jwt.io/introduction" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">JWT Introduction (RFC 7519)</span><span class="lc-sub">Review Header.Payload.Signature structure, Base64URL encoding vs encryption, and HMAC signature verification rules.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 Web Application Security Risks</span><span class="lc-sub">Primary reference for Broken Access Control (IDOR), Cryptographic Failures, Injection (NoSQL), and Security Misconfiguration.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Checklist for input validation, strict CORS allowlists, login rate limiting, error hiding, and safe file upload headers.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — Config</span><span class="lc-sub">Why JWT secrets, database URIs, CORS origins, and SMTP credentials live strictly in environment variables rather than Git history.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 3 · Bài 3.5 · Kiểm tra (Iteration 1–2 — Bảo mật &amp; Tính năng chung · CLO2, CLO3, CLO4 · CQ4.3, CQ6.2, CQ7.2, CQ7.3)</span>
<h2>Kiểm tra xem bảo mật API, xác thực JWT và tiện ích dùng chung của nhóm đã sẵn sàng cho review Iteration 2 chưa</h2>
<p class="lead">Tám câu hỏi tình huống (12 phút) tổng hợp trọn bộ Chương 3 từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-3-1-auth-jwt">Bài 3.1</a> đến <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Bài 3.4</a> xoay quanh đề tài xuyên suốt <strong>ClinicBook</strong> và dự án Lab <strong>CourtBook (Nhóm G07)</strong>. Hãy hình dung bài kiểm tra này giống <strong>đợt kiểm tra an ninh và vận hành nhà ga sân bay quốc tế</strong>: <code>jwt.verify()</code> là khâu soi con dấu chống giả trên thẻ lên máy bay (khác hẳn <code>jwt.decode()</code> chỉ đọc tên in trên giấy), Access Token + xoay vòng Refresh Token là vé vào cổng sống ngắn gắn với sổ thành viên thu hồi được trong két sắt, Role Guard + kiểm quyền sở hữu chặn chuyện hành khách cầm vé thật nhưng bấm hủy ghế của người khác (IDOR), Magic Bytes trong Multer là máy soi X-quang nhìn thẳng vào ruột hành lý thay vì tin nhãn dán ngoài vỏ, còn Mailer Adapter chịu lỗi giúp xe bưu điện kẹt đường không bao giờ làm kẹt quầy làm thủ tục. Mỗi câu đặt bạn thẳng vào một ca review mã nhóm, kiểm toán bảo mật hoặc buổi review Iteration 2 thật.</p>

<div class="callout ok"><strong>Mục tiêu: đạt từ 7/8 câu trở lên.</strong> Hãy cảnh giác đặc biệt với hai nhóm lỗi đắt giá nhất ở các buổi chấm Iteration 1–2 của WDP301: (1) <strong>làm tắt bảo mật khiến API vỡ ngay khi kiểm thử thật</strong> (gọi <code>jwt.decode()</code> thay cho <code>jwt.verify()</code>, để khóa bí mật dự phòng cứng trong mã, quên kiểm quyền sở hữu sau <code>requireRole()</code>, đẩy nhầm <code>.env</code> rồi chỉ xóa mà không xoay vòng bí mật, hay cấu hình sai <code>trust proxy</code> / cookie <code>SameSite</code>) và (2) <strong>bẫy tiện ích dùng chung</strong> (truyền thẳng <code>req.query.q</code> vào <code>new RegExp()</code>, tin mù <code>file.mimetype</code>/cho phép <code>.svg</code> mà bỏ qua Magic Bytes, hay để lỗi SMTP timeout kéo sập đơn đặt đã lưu thành HTTP <code>500</code>). Nếu đang tự học một mình, hãy giải từng tình huống trong vai đồng thời Backend Security Lead và Người review mã.</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Mọi gạch đầu dòng dưới đây đều được kiểm tra trực tiếp trong 8 câu hỏi, có kèm giải nghĩa nhanh từng thuật ngữ và đường dẫn về đúng bài gốc. Hãy rà trước khi bấm bắt đầu — thấy ý nào còn lơ mơ, mở lại bài gốc xem nhanh 5 phút:</p>
<ul>
  <li><strong>Tôi làm được:</strong> băm mật khẩu bất đồng bộ bằng <code>bcrypt</code> (không dùng <code>hashSync</code> hay hàm băm nhanh <code>SHA-256</code>), kiểm giới hạn 72 byte UTF-8 bằng <code>Buffer.byteLength(password, &#39;utf8&#39;)</code>, ẩn <code>passwordHash</code> với <code>select: false</code> (chỉ gọi <code>.select(&#39;+passwordHash&#39;)</code> lúc đăng nhập), và so với <code>DUMMY_HASH</code> khi email không tồn tại để chống dò tài khoản qua thời gian phản hồi (timing attack) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-3-1-auth-jwt">Bài 3.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>).</li>
  <li><strong>Tôi làm được:</strong> xác minh JWT chặt bằng <code>jwt.verify(token, secret, { algorithms: [&#39;HS256&#39;] })</code> (tuyệt đối không dùng <code>jwt.decode()</code>), dừng server ngay lúc khởi động nếu thiếu <code>JWT_SECRET</code> (không để khóa dự phòng), không nhét dữ liệu nhạy cảm vào payload Base64URL, và vận hành cặp Access Token 15 phút + Refresh Token 7 ngày đặt trong cookie <code>HttpOnly</code> lưu bản băm <code>sha256(refreshToken)</code> trong CSDL kèm <strong>xoay vòng (Rotation)</strong>, <strong>phát hiện tái dùng (Reuse Detection — thu hồi cả chuỗi <code>familyId</code>)</strong>, thu hồi phiên khi gọi <code>POST /auth/logout</code> và xử lý gọi <code>/refresh</code> song song giữa nhiều tab bằng khóa single-flight ở client (và/hoặc khoảng ân hạn ngắn ở server) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Bài 3.4</a>).</li>
  <li><strong>Tôi làm được:</strong> phân biệt dứt khoát <code>401 Unauthorized</code> (chưa xác thực) với <code>403 Forbidden</code> (đã xác thực nhưng thiếu quyền), kết hợp <code>requireAuth</code> + <code>requireRole()</code> + kiểm <strong>quyền sở hữu (Ownership)</strong> phía server (<code>ownerId === req.user.id</code> — hoặc <code>404</code> với hồ sơ bệnh án nhạy cảm để không lộ ID tồn tại) nhằm chặn <strong>IDOR</strong> (Insecure Direct Object Reference — truy cập trái phép bản ghi người khác qua ID), cấu hình 2 bộ đếm rate limit độc lập (<code>IP:email</code> và <code>IP</code>) kèm <code>app.set(&#39;trust proxy&#39;, 1)</code> có điều kiện khi đứng sau Nginx, cấm ghép <code>origin: &#39;*&#39;</code> với <code>credentials: true</code>, và xoay vòng bí mật ngay lập tức nếu lỡ đẩy <code>.env</code> lên GitLab (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>).</li>
  <li><strong>Tôi làm được:</strong> áp đúng một hợp đồng query string chuẩn (<code>?q=&amp;status=&amp;sort=-createdAt&amp;page=&amp;limit=</code>) đặt chung trong <code>src/shared/</code> để chặn toán tử NoSQL (<code>$ne</code>, khóa chứa dấu <code>.</code>), xử lý tham số trùng dạng mảng (<strong>HPP</strong> — HTTP Parameter Pollution: đầu độc tham số HTTP) bằng <code>readSingleString()</code>, kẹp trần <code>limit</code> về <code>MAX_LIMIT</code>, và kiểm <code>sort</code> qua danh sách <code>allowedSortFields</code> cho phép kèm <code>_id</code> phá hòa (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-3-tinh-nang-chung">Bài 3.3</a>).</li>
  <li><strong>Tôi làm được:</strong> làm sạch tìm kiếm regex bằng giới hạn độ dài cộng <code>escapeRegex()</code> để chặn vỡ <code>SyntaxError</code> và tấn công <strong>ReDoS</strong> (Regular Expression Denial of Service — treo CPU bằng regex độc hại), giải thích đúng vì sao B-tree index thường chỉ hỗ trợ mẫu neo đầu phân biệt hoa/thường (<code>^abc</code>) còn <code>$text</code> cần tạo sẵn text index, và khóa chặt Multer upload đủ 4 lớp: <code>limits</code> (<code>fileSize</code>/<code>files</code>), whitelist MIME+đuôi chỉ gồm ảnh raster an toàn (loại <code>.svg</code> chống Stored XSS — chèn mã kịch bản lưu sẵn), soi chữ ký nhị phân <strong>Magic Bytes</strong>, và đặt tên UUID phía server + header <code>X-Content-Type-Options: nosniff</code> + đưa <code>uploads/</code> vào <code>.gitignore</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-3-tinh-nang-chung">Bài 3.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Bài 3.4</a>).</li>
  <li><strong>Tôi làm được:</strong> cô lập gửi email SMTP (giao thức gửi thư) sau một <strong>Mailer Adapter</strong> chịu lỗi (<code>mock</code> ở dev/test, bọc <code>try/catch</code> + <code>logger.error</code> ở production để lỗi mạng/SMTP không đánh sập phản hồi <code>201</code>), chặn IDOR trên <code>PATCH /notifications/:id/read</code> kèm compound index chuẩn, và chẩn đoán lỗi gửi cookie khác site (<code>SameSite=Lax</code> vs <code>SameSite=None; Secure</code> trên HTTPS + whitelist origin CORS cụ thể + phòng chống CSRF — giả mạo yêu cầu liên trang) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-3-tinh-nang-chung">Bài 3.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Bài 3.4</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng "đăng nhập trả ra được JWT và Multer lưu được ảnh lên thư mục" là xong Chương 3.</strong> Những câu hay sai nhất của Chương 3 trùng khít với các pha sập demo Iteration 2 ngoài đời thật: <code>jwt.decode()</code> cho qua token giả mạo vai trò quản trị, <code>requireRole(&#39;PATIENT&#39;)</code> để Bệnh nhân A đọc trộm bệnh án của Bệnh nhân B, chạy <code>git rm .env</code> rồi yên tâm không đổi mật khẩu MongoDB Atlas, bọc <code>try/catch</code> quanh <code>new RegExp()</code> nhưng vẫn treo server vì chuỗi ReDoS hợp lệ cú pháp, <code>fileFilter</code> để lọt tệp script đổi đuôi hoặc <code>.svg</code> vì thiếu soi Magic Bytes, hay lỗi SMTP timeout chưa bắt biến đơn đặt đã lưu thành HTTP <code>500</code> ngay trên Wi-Fi trường. Bảo mật và tiện ích dùng chung chỉ đạt chuẩn khi đứng vững trước đầu vào độc hại và điều kiện triển khai thật.</p></div>

<h3>Ôn nhanh mạch Chương 3 trước khi bấm làm bài</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">3.1 · Nền Auth</span> <span class="lz-t">Đăng ký, Đăng nhập &amp; JWT cơ bản</span> <span class="lz-d">Nắm luồng khởi đầu: băm bằng bcrypt, ký JWT, xác minh trong middleware và chặn route theo vai trò (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-3-1-auth-jwt">Bài 3.1</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.2 · Bảo mật API</span> <span class="lz-t">Token, Anti-IDOR &amp; OWASP</span> <span class="lz-d">Gia cố bcrypt (72 byte, <code>DUMMY_HASH</code>), buộc <code>jwt.verify</code> + xoay vòng/phát hiện tái dùng Refresh Token, chặn IDOR, Rate Limit 2 lớp + whitelist CORS, và phòng lộ <code>.env</code> &amp; <code>$ne</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.3 · Tính năng chung</span> <span class="lz-t">Query, Upload, Mail &amp; Thông báo</span> <span class="lz-d">Gom <code>parseListQuery</code> + <code>escapeRegex</code>, Multer 4 lớp soi Magic Bytes, và Mailer Adapter chịu lỗi + Thông báo trong app vào <code>src/shared/</code> để giữ LOC chất lượng (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-3-tinh-nang-chung">Bài 3.3</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.4 · Lab &amp; M3</span> <span class="lz-t">Kiểm toán 15 lỗi &amp; Mốc dự án 3</span> <span class="lz-d">Vá đủ 15 lỗi bảo mật/tính năng chung trên CourtBook (gồm <code>POST /auth/logout</code> và cookie khác site) rồi áp thẳng vào đề tài của chính bạn (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Bài 3.4</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.5 · Chốt &amp; Tiếp</span> <span class="lz-t">Kiểm tra Chương 3 &rarr; React SPA</span> <span class="lz-d">Vượt chốt kiểm tra 8 câu này rồi bước sang <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Bài 4.2 (Cấu trúc front end React cho cả nhóm)</a> để nối route bảo vệ và interceptor API.</span>
  </div>
</div>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Ngoài việc chọn đúng 8 câu trắc nghiệm, hãy tập trả lời gọn trong khoảng 30 giây cho các câu hỏi kiến tạo FLM gắn với Chương 3 (<code>CQ4.3</code>, <code>CQ6.2</code>, <code>CQ7.2</code>, <code>CQ7.3</code>) cùng 1 câu hỏi bảo mật thường gặp trong buổi review 45 phút/nhóm:</p>
<ol>
  <li><strong>CQ4.3 — "Nhóm tổ chức các middleware bảo mật và tiện ích dùng chung như thế nào, vì sao gom vào <code>server/src/shared/</code> thay vì để mỗi bạn tự viết trong thư mục riêng?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Nhóm đặt <code>auth.mjs</code> và <code>security.mjs</code> trong <code>middlewares/</code>, còn <code>query.utils.mjs</code>, <code>upload.middleware.mjs</code> và <code>mailer.mjs</code> tách chung vào <code>server/src/shared/</code>. Cách này ép mọi màn hình danh sách dùng đúng một hợp đồng query, danh sách sort cho phép và khuôn lỗi cho Frontend; khi vá một lỗi bảo mật (như <code>escapeRegex</code> hay Magic Bytes) là bảo vệ luôn toàn bộ API; đồng thời giúp mỗi thành viên tập trung LOC vào nghiệp vụ thật thay vì chép-dán mã lặp."</li>
    </ul>
  </li>
  <li><strong>CQ6.2 — "Route đã gắn đủ <code>requireAuth</code> và <code>requireRole(&#39;PATIENT&#39;, &#39;ADMIN&#39;)</code> rồi, luật nghiệp vụ của nhóm kiểm soát quyền trên từng màn hình thêm bước nào nữa?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "<code>requireAuth</code> trả lời <em>bạn là ai</em> (trả <code>401</code> khi thiếu, sai chữ ký hoặc hết hạn JWT), còn <code>requireRole</code> trả lời <em>bạn giữ vai trò gì</em> (trả <code>403</code> khi sai vai trò). Với mọi thao tác lên bản ghi riêng như xem hồ sơ bệnh án, hủy lịch hẹn hay đánh dấu đã đọc thông báo, tầng service bắt buộc kiểm thêm quyền sở hữu (<code>resource.ownerId === req.user.id</code> trừ <code>ADMIN</code>) — trả <code>403</code> (hoặc <code>404</code> với hồ sơ nhạy cảm để không lộ ID tồn tại) và luôn lấy <code>patientId</code> từ <code>req.user.id</code> chứ không tin <code>req.body</code>."</li>
    </ul>
  </li>
  <li><strong>CQ7.2 — "Ở Iteration 2 nhóm cần có những module bảo mật và dùng chung nào ở backend, và từng module đó nối trực tiếp với màn hình nào bên Frontend?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Có 5 module trụ cột: (1) <code>auth</code> (đăng nhập, đăng ký, xoay vòng refresh, đăng xuất) nối với màn Đăng nhập/Đăng ký và bộ interceptor xác thực chung; (2) <code>security</code> (whitelist CORS, chặn toán tử NoSQL, rate limit 2 lớp) bọc toàn bộ API; (3) <code>query.utils</code> nuôi toàn bộ màn hình Tìm kiếm/Lọc/Phân trang; (4) <code>upload.middleware</code> phục vụ modal tải ảnh đại diện/ảnh minh họa; và (5) <code>notification.service</code> + <code>mailer.mjs</code> cấp dữ liệu cho chuông thông báo trên thanh điều hướng cùng thông báo xác nhận đặt lịch."</li>
    </ul>
  </li>
  <li><strong>CQ7.3 — "Những lỗi tích hợp nào hay xảy ra nhất giữa Frontend, Backend, cookie và email khi demo thật — và nhóm phòng tránh bằng cách nào?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Có ba lỗi rất hay phá demo: (1) ghép <code>cors({ origin: &#39;*&#39; })</code> với <code>credentials: true</code> (trình duyệt chặn ngay — sửa bằng whitelist <code>CORS_ORIGINS</code> cụ thể); (2) triển khai Frontend và Backend ở hai site khác nhau nhưng vẫn để cookie refresh là <code>SameSite=Lax</code> (trình duyệt bỏ cookie khi gọi fetch khác site — sửa bằng <code>SameSite=None; Secure</code> trên HTTPS kèm phòng chống CSRF, hoặc đặt chung site sau reverse proxy); và (3) gọi SMTP đồng bộ không bọc bắt lỗi (sửa bằng Mailer Adapter chạy <code>mock</code> ở dev/test và <code>try/catch</code> + ghi log ở production để đơn đặt vẫn trả <code>201</code>)."</li>
    </ul>
  </li>
  <li><strong>Câu hỏi bảo mật bổ sung (CLO3 &amp; CLO4) — "Nếu một thành viên lỡ commit tệp <code>.env</code> lên repo GitLab Private của nhóm, em xử lý thế nào?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Chạy <code>git rm .env</code> tuyệt đối chưa đủ vì Git lưu nguyên tệp trong lịch sử commit cũ (đúng bài học từ sự cố thật Uber năm 2016 lộ thông tin đăng nhập trong repo riêng tư). Bước 1 và bắt buộc: xoay vòng/đổi ngay toàn bộ bí mật đã lộ (mật khẩu MongoDB Atlas, <code>JWT_SECRET</code>, thông tin SMTP). Bước 2: gỡ theo dõi bằng <code>git rm --cached .env</code>, kiểm tra <code>.env</code> đã nằm trong <code>.gitignore</code> và chỉ giữ tên biến mẫu trong <code>.env.example</code>. Viết lại lịch sử bằng <code>git filter-repo</code> hoặc BFG là tùy chọn và chỉ làm sau khi thống nhất cả nhóm vì force-push ảnh hưởng toàn bộ nhánh."</li>
    </ul>
  </li>
</ol>

<h3>🏢 Ở công ty: vì sao reviewer chặn Merge Request vì những lỗi Chương 3</h3>
<div class="note-ct">
  <p>Khi đi OJT hoặc review mã backend Node/Express thật ở doanh nghiệp (kể cả những hệ thống thực tế như <code>cuongthai.com</code> chạy frontend Next.js và backend Node.js + Express + TypeScript trong Docker sau Nginx, lưu tệp trên Cloudflare R2), reviewer thường bấm <strong>Request Changes</strong> chặn ngay Merge Request nếu thấy ba thói quen làm tắt sau:</p>
  <ul>
    <li><strong>Để sót <code>jwt.decode()</code>, khóa bí mật dự phòng hoặc tệp <code>.env</code> trong diff:</strong> Chỉ cần một dòng <code>process.env.JWT_SECRET || &#39;dev&#39;</code> hay tệp <code>.env</code> bị đẩy nhầm là hệ thống quét bí mật CI báo đỏ và MR bị chặn ngay lập tức.</li>
    <li><strong>Tin đầu vào người dùng khi tìm kiếm, sắp xếp hoặc tải tệp:</strong> Viết <code>new RegExp(req.query.q)</code> không thoát ký tự có thể gây sập dịch vụ ReDoS chỉ bằng một request (như bài học từ sự cố quy tắc regex WAF của Cloudflare tháng 7/2019), không whitelist <code>sort</code> dễ lộ trường nội bộ, còn tin <code>file.mimetype</code> hoặc cho tải <code>.svg</code> không soi Magic Bytes mở cửa cho Stored XSS và tệp giả mạo.</li>
    <li><strong>Gọi email đồng bộ trên luồng chính hoặc lưu ảnh vào ổ đĩa tạm của container:</strong> Đội kỹ sư tách gửi email sau adapter chịu lỗi hoặc hàng đợi nền, và đẩy ảnh lên Object Storage (như Cloudflare R2, AWS S3) thay vì giữ trong ổ đĩa cục bộ dễ bay sạch mỗi lần redeploy.</li>
  </ul>
</div>

<h3>💼 Phỏng vấn viên sẽ hỏi</h3>
<p>Phỏng vấn OJT và vị trí Node.js junior rất hay đào sâu xem bạn có thật sự hiểu cơ chế bảo mật hay chỉ chép middleware mẫu. Hãy tập trả lời gọn trong khoảng 20 giây cho 3 câu sau:</p>
<ol>
  <li><strong>"Vì sao băm mật khẩu phải dùng <code>bcrypt</code> thay vì <code>SHA-256</code>, và <code>bcrypt</code> có giới hạn nào cần chú ý?"</strong>
    <ul>
      <li><strong>Trả lời gọn:</strong> "<code>SHA-256</code> được thiết kế chạy siêu nhanh và không tích hợp salt, nên kẻ xấu có DB bị rò sẽ dò vét cạn cực nhanh trên GPU. <code>bcrypt</code> tự sinh salt riêng cho từng mật khẩu và có cost factor cố tình làm chậm. Điểm cần lưu ý: <code>bcrypt</code> gốc âm thầm cắt cụt đầu vào UTF-8 ở mốc 72 byte, nên phải kiểm độ dài bằng <code>Buffer.byteLength(password, &#39;utf8&#39;)</code> (không dùng <code>.length</code>) và luôn gọi bản bất đồng bộ <code>async</code>."</li>
    </ul>
  </li>
  <li><strong>"Tại sao dùng cặp Access Token sống ngắn cộng Refresh Token xoay vòng trong cookie <code>HttpOnly</code> thay vì một JWT sống 7 ngày lưu ở <code>localStorage</code>?"</strong>
    <ul>
      <li><strong>Trả lời gọn:</strong> "JWT không lưu trạng thái nên không thu hồi được trước khi hết hạn, còn dữ liệu trong <code>localStorage</code> có thể bị hút sạch chỉ bằng một lỗi XSS. Access Token 15 phút giữ trên RAM giúp thu nhỏ thời gian phơi nhiễm, trong khi Refresh Token 7 ngày khóa trong cookie <code>HttpOnly</code> (chỉ lưu bản băm <code>SHA-256</code> và <code>familyId</code> trong DB) cho phép thu hồi ngay lúc đăng xuất và kích hoạt Phát hiện tái dùng — hễ token đã xoay vòng bị dùng lại thì thu hồi trọn chuỗi phiên."</li>
    </ul>
  </li>
  <li><strong>"Bạn chặn lỗ hổng IDOR và tải tệp độc hại trong API Express bằng cách nào?"</strong>
    <ul>
      <li><strong>Trả lời gọn:</strong> "Với IDOR, không bao giờ chỉ dựa vào <code>requireRole()</code> — luôn kiểm <code>resource.ownerId === req.user.id</code> ở server và lấy ID người thao tác từ <code>req.user.id</code> chứ không lấy từ <code>req.body</code>. Với tải tệp, dựng đủ 4 lớp ở Multer: giới hạn dung lượng/số tệp bằng <code>limits</code>, whitelist MIME+đuôi chỉ gồm ảnh raster (loại <code>.svg</code>), soi chữ ký nhị phân Magic Bytes trên buffer, và tự đặt tên tệp UUID phía server."</li>
    </ul>
  </li>
</ol>

<p>Muốn đào sâu thêm phần bảo mật hoặc tiện ích backend sau bài kiểm tra này? Bạn có thể ôn lại môn <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> hoặc mở thẳng các bài chuyên sâu: <a href="/courses/authentication/learn?lessonSlug=auth-5-2-xoay-vong">Authentication — Xoay vòng và cú tái dùng tố giác kẻ cắp</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-9-3-dau-vao-doc-hai">Node.js — Đầu vào độc hại và ReDoS</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-3-kiem-file-that">Node.js — Magic bytes và kiểm tệp thật</a>, và <a href="/courses/mongodb/learn?lessonSlug=mgo-9-3-nosql-injection">MongoDB — NoSQL injection và Regex DoS</a>.</p>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OWASP Password Storage Cheat Sheet</span><span class="lc-sub">Tài liệu chuẩn về hệ số chi phí bcrypt, giới hạn 72 byte UTF-8 và lý do tuyệt đối không lưu mật khẩu bằng SHA-256.</span></span>
</a>
<a class="link-card" href="https://jwt.io/introduction" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Giới thiệu JWT (RFC 7519)</span><span class="lc-sub">Tra cứu cấu trúc Header.Payload.Signature, phân biệt mã hóa Base64URL với mật mã hóa và cách xác minh chữ ký HMAC.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 rủi ro bảo mật ứng dụng web</span><span class="lc-sub">Nguồn chính thống về Broken Access Control (IDOR), lỗi mật mã, Injection (NoSQL) và sai cấu hình bảo mật.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Danh sách kiểm tra validate đầu vào, whitelist CORS chặt, rate limit đăng nhập, ẩn stack trace và header an toàn khi phục vụ tệp.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — Config</span><span class="lc-sub">Nguyên lý đặt khóa JWT, chuỗi kết nối DB, danh sách CORS và thông tin SMTP trong biến môi trường thay vì đưa vào lịch sử Git.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Before Iteration 2 review, you audit auth.service.mjs in ClinicBook and spot three issues:\n1) Registration calls bcrypt.hashSync(password, 10) and only checks password.length >= 8 without checking UTF-8 byte length.\n2) The User Mongoose schema defines passwordHash without select: false.\n3) Login returns HTTP 401 immediately when !user (skipping bcrypt.compare) and only hashes when the email exists, leaking via response time whether an email is registered.\nWhich refactor fixes ALL THREE issues cleanly per Lesson 3.2?|||Trước buổi review Iteration 2, bạn kiểm toán auth.service.mjs của ClinicBook và thấy ba vấn đề:\n1) Đăng ký gọi bcrypt.hashSync(password, 10) và chỉ kiểm password.length >= 8 mà không kiểm số byte UTF-8.\n2) Schema User trong Mongoose khai báo passwordHash nhưng thiếu select: false.\n3) Đăng nhập trả HTTP 401 ngay khi !user (bỏ qua bcrypt.compare) và chỉ chạy bcrypt.compare khi email tồn tại, làm lộ qua thời gian phản hồi xem email đã đăng ký chưa.\nCách sửa nào khắc phục SẠCH cả ba vấn đề theo Bài 3.2?",
            "options": [
              "Switch from bcrypt to crypto.createHash('sha256') so any UTF-8 password hashes in microseconds without blocking Node.js, keep passwordHash selectable for debugging, and return early when !user to save CPU.|||Đổi từ bcrypt sang crypto.createHash('sha256') để mọi mật khẩu UTF-8 băm trong vài micro-giây không chặn Node.js, giữ passwordHash luôn đọc được khi debug, và trả sớm khi !user để tiết kiệm CPU.",
              "Keep bcrypt.hashSync with cost factor 14 for extra strength, cap input at password.length <= 72 JavaScript characters, keep select: true, and return 'Email not found' vs 'Wrong password' for clearer UX.|||Giữ bcrypt.hashSync với hệ số chi phí 14 cho an toàn hơn, giới hạn password.length <= 72 ký tự JavaScript, giữ select: true và trả 'Không thấy email' vs 'Sai mật khẩu' cho người dùng dễ sửa.",
              "Use async await bcrypt.hash, check 8-72 UTF-8 bytes via Buffer.byteLength, set select: false on passwordHash (.select('+passwordHash') at login), and compare against DUMMY_HASH when !user with one 401 error.|||Dùng async await bcrypt.hash, kiểm 8-72 byte UTF-8 bằng Buffer.byteLength, đặt select: false cho passwordHash (.select('+passwordHash') lúc login) và so với DUMMY_HASH khi !user cùng một lỗi 401 chung.",
              "Mark passwordHash with select: false so Mongoose strips it from every query including login, enforce password.length >= 16 characters, and verify returning accounts by matching jwt.decode() to their email.|||Đặt select: false cho passwordHash để Mongoose lọc bỏ nó ở mọi truy vấn kể cả lúc đăng nhập, bắt buộc password.length >= 16 ký tự và xác thực tài khoản quay lại bằng cách đối chiếu jwt.decode() với email."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Lesson 3.2 highlights all three bcrypt disciplines in Node.js: (1) bcrypt.hashSync blocks the single-threaded event loop, and OpenBSD bcrypt silently truncates UTF-8 input at 72 bytes (Vietnamese diacritics and emojis take 2-4 bytes per character, so you must validate Buffer.byteLength(password, 'utf8') rather than string .length). (2) Setting select: false on passwordHash prevents accidental hash leaks across find()/populate() queries, opting in explicitly via .select('+passwordHash') only during login. (3) Running bcrypt.compare against a precomputed DUMMY_HASH when !user plus returning one generic 401 message prevents timing-based account enumeration. Option A is the most tempting trap: SHA-256 is far too fast and lacks built-in salt, letting an attacker with a leaked DB brute-force passwords rapidly on GPUs.|||Bài 3.2 chốt đủ ba kỷ luật dùng bcrypt trong Node.js: (1) bcrypt.hashSync làm đơ luồng sự kiện đơn luồng, còn thuật toán bcrypt gốc âm thầm cắt cụt đầu vào UTF-8 ở mốc 72 byte (chữ tiếng Việt có dấu và emoji tốn 2-4 byte mỗi ký tự nên phải kiểm bằng Buffer.byteLength(password, 'utf8') thay vì .length). (2) Đặt select: false cho passwordHash giúp tránh vô tình trả trường băm ở mọi lệnh find()/populate(), chỉ chủ động gọi .select('+passwordHash') lúc đăng nhập. (3) Luôn chạy bcrypt.compare với một DUMMY_HASH dựng sẵn kể cả khi !user kèm một thông báo 401 chung để chống dò tài khoản qua thời gian phản hồi (timing attack). Phương án A là bẫy phổ biến nhất: SHA-256 chạy quá nhanh và không có salt tích hợp nên kẻ xấu có DB bị rò sẽ dò vét cạn cực nhanh trên GPU."
          },
          {
            "question": "Hours before demo, a teammate commits a quick patch in middlewares/auth.mjs:\nconst secret = process.env.JWT_SECRET || 'clinicbook-dev-secret';\nconst payload = jwt.decode(token);\nAt login, they also sign { sub: user._id, role: user.role, citizenId: user.cccd, phone: user.phone } into the JWT.\nWhat is the ACCURATE security diagnosis and fix per Lesson 3.2 and Lab 3.4?|||Vài giờ trước buổi demo, một thành viên commit bản vá nhanh vào middlewares/auth.mjs:\nconst secret = process.env.JWT_SECRET || 'clinicbook-dev-secret';\nconst payload = jwt.decode(token);\nLúc đăng nhập, bạn đó cũng ký luôn { sub: user._id, role: user.role, citizenId: user.cccd, phone: user.phone } vào JWT.\nChẩn đoán bảo mật và cách sửa nào ĐÚNG theo Bài 3.2 và Lab 3.4?",
            "options": [
              "jwt.decode() skips signature/exp checks, fallback secrets weaken missing-env setups, and Base64URL is readable by anyone — use jwt.verify(token, secret, { algorithms: ['HS256'] }), fail fast on missing JWT_SECRET, and keep only minimal claims (sub, role).|||jwt.decode() bỏ qua kiểm chữ ký/exp, khóa dự phòng gây yếu khi thiếu env và Base64URL ai cũng đọc được — dùng jwt.verify(token, secret, { algorithms: ['HS256'] }), dừng server khi thiếu JWT_SECRET và chỉ giữ claim tối thiểu (sub, role).",
              "jwt.decode() is safe whenever the site runs over HTTPS because TLS protects the token in transit, so just lengthen the hardcoded fallback string and keep citizenId plus phone inside the JWT payload to avoid extra MongoDB lookups during requests.|||jwt.decode() hoàn toàn an toàn khi web chạy HTTPS vì TLS đã bảo vệ token trên đường truyền, nên chỉ cần kéo dài chuỗi dự phòng cứng và giữ nguyên citizenId cùng phone trong payload JWT để đỡ truy vấn MongoDB thêm mỗi request.",
              "jwt.decode() automatically validates the HS256 signature and exp claim whenever process.env.JWT_SECRET exists in memory, so the real defect is putting role inside the JWT instead of reading userRole directly from browser localStorage on each route.|||jwt.decode() tự động xác minh chữ ký HS256 và hạn exp miễn trong bộ nhớ có process.env.JWT_SECRET, nên lỗi thật sự chỉ là đặt role vào trong JWT thay vì đọc userRole trực tiếp từ localStorage của trình duyệt ở mỗi route.",
              "Switching jwt.sign and verification to algorithm 'none' eliminates invalid-signature errors across teammate laptops, while Base64URL encoding already encrypts citizenId and phone so nobody inspecting DevTools or jwt.io can read those fields.|||Đổi jwt.sign và xác minh sang thuật toán 'none' sẽ hết lỗi sai chữ ký giữa máy các thành viên, còn mã hóa Base64URL đã tự mật mã hóa citizenId và phone nên không ai mở DevTools hay jwt.io đọc được các trường đó."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Lesson 3.2 and Lab 3.4 show live why all three habits are fatal: (1) jwt.decode() only Base64URL-decodes the payload without verifying the cryptographic signature or exp timestamp, so an attacker can craft { sub: 'u-admin', role: 'ADMIN' } on jwt.io and bypass auth completely; you must use jwt.verify(token, secret, { algorithms: ['HS256'] }). (2) Hardcoded fallback secrets like || 'clinicbook-dev-secret' silently activate if .env is misconfigured in staging/production; the server must throw and exit on startup when JWT_SECRET is missing. (3) JWT payloads are Base64URL-encoded, NOT encrypted — anyone holding the token can read citizenId or phone without the secret. Option B is the most tempting trap because beginners confuse transport encryption (HTTPS) with token integrity verification on the server.|||Bài 3.2 và Lab 3.4 chứng minh trực tiếp vì sao cả ba thói quen đều chết người: (1) jwt.decode() chỉ giải mã Base64URL phần payload mà KHÔNG kiểm chữ ký số lẫn thời hạn exp, nên kẻ xấu dựng ngay { sub: 'u-admin', role: 'ADMIN' } trên jwt.io để đi thẳng vào API quản trị; bắt buộc dùng jwt.verify(token, secret, { algorithms: ['HS256'] }). (2) Khóa dự phòng dạng || 'clinicbook-dev-secret' sẽ âm thầm kích hoạt nếu môi trường triển khai quên cấu hình .env; server phải báo lỗi và dừng ngay lúc khởi động khi thiếu JWT_SECRET. (3) Payload của JWT chỉ mã hóa Base64URL chứ KHÔNG phải mật mã hóa — ai cầm token đều đọc được citizenId hay phone mà không cần bí mật. Phương án B là bẫy dễ mắc vì người mới hay nhầm giữa mã hóa đường truyền (HTTPS) với việc xác minh chữ ký token ở server."
          },
          {
            "question": "ClinicBook uses a 15-minute Access Token (in React memory) paired with a 7-day Refresh Token (in an HttpOnly cookie, storing sha256(refreshToken) + familyId in DB). On Tuesday morning, POST /api/v1/auth/refresh receives token RT-1, which was ALREADY rotated into RT-2 ten minutes earlier. What does this indicate, how must the server respond, and how do teams prevent false logouts when two browser tabs refresh at the same instant?|||ClinicBook dùng Access Token 15 phút (giữ trên RAM React) đi kèm Refresh Token 7 ngày (đặt trong cookie HttpOnly, lưu bản băm sha256(refreshToken) + familyId trong CSDL). Sáng Thứ Ba, POST /api/v1/auth/refresh nhận được token RT-1 vốn ĐÃ được xoay vòng sang RT-2 cách đó 10 phút. Tình huống này báo hiệu điều gì, server phải xử lý ra sao, và nhóm tránh đăng xuất oan khi hai tab trình duyệt cùng gọi refresh một lúc bằng cách nào?",
            "options": [
              "RT-1 merely hit normal rotation expiry; mint a brand-new RT-3 while leaving RT-2 valid so both tabs stay logged in seamlessly, and store raw refresh tokens in MongoDB so indexed lookups stay faster under load.|||RT-1 chỉ hết lượt xoay bình thường; cấp tiếp RT-3 mới trong khi giữ nguyên RT-2 còn hiệu lực để cả hai tab không bị ngắt phiên, và lưu refresh token thô trong MongoDB để tra cứu theo index nhanh hơn khi có tải.",
              "Reject RT-1 with HTTP 401 while keeping RT-2 valid indefinitely so the genuine user is never logged out, and move the Refresh Token to localStorage so browser tabs share one value without racing on /refresh.|||Từ chối RT-1 bằng HTTP 401 nhưng giữ RT-2 sống tiếp mãi để người dùng chính chủ không bị đăng xuất, đồng thời chuyển Refresh Token sang localStorage để các tab đọc chung một giá trị mà khỏi đua nhau gọi /refresh.",
              "Mark only RT-1 as revoked without touching RT-2 or the rest of the familyId chain, because whoever replayed RT-1 cannot reach RT-2, and skip concurrent-tab guards since Node.js handles HTTP single-threaded.|||Chỉ đánh dấu thu hồi riêng RT-1 mà không đụng tới RT-2 hay chuỗi familyId còn lại, vì kẻ gửi lại RT-1 không thể chạm tới RT-2, và bỏ qua bước chống đua giữa 2 tab vì Node.js xử lý HTTP đơn luồng.",
              "Replaying a rotated token triggers Reuse Detection (possible theft): revoke the entire familyId chain and clear the cookie (401), while guarding parallel tab/StrictMode refreshes via a client single-flight lock (and/or brief server grace window).|||Gửi lại token đã xoay kích hoạt Phát hiện tái dùng (nghi bị đánh cắp): thu hồi trọn chuỗi familyId và xóa cookie (401), đồng thời chống lỗi nhiều tab/StrictMode gọi song song bằng khóa single-flight ở client (và/hoặc khoảng ân hạn ngắn ở server)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Lesson 3.2 explains Refresh Token Rotation with Reuse Detection: each refresh consumes the current token and issues a successor within the same familyId. When an already-rotated token (RT-1) reappears minutes later, either the attacker is replaying a stolen old token or the attacker already rotated RT-1 into RT-2 before the victim tried to refresh — so the server cannot tell who holds the live RT-2 and must immediately revoke the whole familyId and force re-login. Because two open browser tabs (or React StrictMode) can legitimately fire /refresh milliseconds apart, teams also add a client single-flight promise lock (and/or a short grace window of a few seconds on the server) to avoid false revocations. Option B is a tempting trap: keeping RT-2 alive hands the attacker persistent access if they were the ones who rotated RT-1 first, and localStorage exposes the 7-day token to any XSS bug.|||Bài 3.2 phân tích cơ chế Xoay vòng Refresh Token kèm Phát hiện tái dùng (Reuse Detection): mỗi lần làm mới sẽ tiêu hủy token hiện tại và cấp bản kế tiếp cùng một familyId. Khi token cũ đã xoay vòng (RT-1) xuất hiện lại sau nhiều phút, có thể kẻ xấu đang dùng lại token đánh cắp HOẶC chính kẻ xấu đã xoay RT-1 thành RT-2 trước khi nạn nhân kịp làm mới — vì server không biết ai đang cầm RT-2 nên bắt buộc thu hồi toàn bộ chuỗi familyId và yêu cầu đăng nhập lại. Để tránh hai tab mở song song (hoặc React StrictMode) vô tình kích hoạt báo động giả, đội phát triển bổ sung khóa single-flight ở client (và/hoặc khoảng ân hạn vài giây phía server). Phương án B là bẫy hấp dẫn nhưng nguy hiểm: giữ RT-2 sống tiếp có thể mở cửa cho chính kẻ xấu nếu chúng là bên xoay RT-1 trước, còn localStorage khiến token 7 ngày bị hút sạch chỉ bằng một lỗi XSS."
          },
          {
            "question": "During a security audit of ClinicBook running behind an Nginx reverse proxy, you uncover three defects:\n1) GET /api/v1/medical-records/:id attaches requireAuth and requireRole('PATIENT', 'DOCTOR'), but never checks record.patientId === req.user.id for PATIENT callers.\n2) Login rate limiting keys solely on req.ip without app.set('trust proxy', 1) — so every user shares Nginx's 127.0.0.1 counter — and lacks a separate IP+email bucket.\n3) A teammate pushed .env (MongoDB Atlas password + JWT_SECRET) to the private GitLab repo, then ran git rm .env && git commit && git push.\nWhich remediation plan is CORRECT for ALL THREE?|||Khi kiểm toán bảo mật cho ClinicBook chạy sau reverse proxy Nginx, bạn phát hiện ba lỗ hổng:\n1) GET /api/v1/medical-records/:id gắn requireAuth và requireRole('PATIENT', 'DOCTOR'), nhưng không kiểm record.patientId === req.user.id khi người gọi là PATIENT.\n2) Rate limit đăng nhập chỉ đếm theo req.ip mà thiếu app.set('trust proxy', 1) — khiến mọi người dùng gom chung vào 127.0.0.1 của Nginx — và không tách bộ đếm IP+email.\n3) Một thành viên lỡ push .env (mật khẩu MongoDB Atlas + JWT_SECRET) lên repo GitLab Private của nhóm, rồi chạy git rm .env && git commit && git push.\nKế hoạch khắc phục nào ĐÚNG cho CẢ BA lỗ hổng?",
            "options": [
              "Rely on requireRole('PATIENT', 'DOCTOR') because 24-hex MongoDB ObjectIds cannot be guessed; turn off rate limiting behind Nginx to avoid locking out legitimate clinics; and keep the Atlas password since git rm .env cleared the private repo's latest commit.|||Yên tâm với requireRole('PATIENT', 'DOCTOR') vì ObjectId 24 ký tự hex khó đoán; tắt rate limit khi chạy sau Nginx để khỏi khóa oan người dùng; và giữ nguyên mật khẩu Atlas vì git rm .env đã xóa tệp ở commit mới nhất trên repo Private.",
              "Check ownership (record.patientId === req.user.id, returning 403 or 404 on sensitive records); set app.set('trust proxy', 1) only behind your trusted proxy with two buckets (IP:email and IP); and rotate every leaked .env secret plus git rm --cached .env + .gitignore.|||Kiểm quyền sở hữu (record.patientId === req.user.id, trả 403 hoặc 404 với bệnh án nhạy cảm); bật app.set('trust proxy', 1) chỉ sau proxy tin cậy kèm 2 bộ đếm (IP:email và IP); và đổi ngay mọi bí mật trong .env kèm git rm --cached .env + .gitignore.",
              "Move the patient ownership check into React Router so other patients' record links never render on screen; key login rate limiting purely by req.body.email without tracking IP; and run git revert on commit #1 so the original JWT_SECRET becomes safe again.|||Chuyển bước kiểm quyền sở hữu sang React Router để giao diện không hiện link bệnh án người khác; chỉ đếm rate limit theo req.body.email bỏ qua IP; và chạy git revert commit đầu để giữ nguyên JWT_SECRET cũ vẫn an toàn.",
              "Return HTTP 401 Unauthorized whenever Patient A requests Patient B's medical record; enable app.set('trust proxy', true) unconditionally even without Nginx in front; and rename .env to .env.prod before pushing the updated config back to GitLab.|||Trả HTTP 401 Unauthorized mỗi khi Bệnh nhân A mở bệnh án của Bệnh nhân B; bật app.set('trust proxy', true) vô điều kiện kể cả khi không có Nginx phía trước; và đổi tên .env thành .env.prod rồi push lại cấu hình lên GitLab."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Lesson 3.2 and Lab 3.4 cover all three production traps: (1) Role checks alone never stop IDOR (Broken Access Control) between two users sharing the PATIENT role — the server must check ownership (returning 403, or 404 on sensitive medical records to avoid ID enumeration). (2) Behind one Nginx hop, Express needs app.set('trust proxy', 1) (never blindly enabled without a trusted proxy, or attackers can spoof X-Forwarded-For) plus two independent buckets: IP:email blocks brute-forcing one account, while an IP bucket blocks credential stuffing across rotating emails. (3) Git retains every past snapshot even in a private repo (like the real 2016 Uber private-repo credential incident), so git rm or git revert NEVER erases exposure — rotating every leaked secret is mandatory (history rewrite via git filter-repo/BFG is optional and requires team coordination). Option A is the classic student misconception that private repos and git rm make leaked secrets safe.|||Bài 3.2 và Lab 3.4 xử lý trọn ba bẫy thực chiến này: (1) Kiểm vai trò không bao giờ chặn được IDOR giữa hai tài khoản cùng vai trò PATIENT — server bắt buộc kiểm quyền sở hữu (trả 403, hoặc 404 với hồ sơ bệnh án nhạy cảm để không lộ ID có tồn tại hay không). (2) Khi chạy sau một tầng Nginx, Express cần app.set('trust proxy', 1) (không bật bừa nếu không đứng sau proxy tin cậy kẻo bị giả mạo X-Forwarded-For) cùng hai bộ đếm độc lập: IP:email chặn dò mật khẩu một tài khoản, còn bộ đếm IP chặn quét credential stuffing xoay vòng nhiều email. (3) Git lưu mọi ảnh chụp lịch sử kể cả trên repo Private (bài học từ sự cố thật Uber 2016 lộ thông tin đăng nhập trong repo riêng tư), nên git rm hay git revert không bao giờ xóa được việc đã lộ — đổi/xoay vòng toàn bộ bí mật là bắt buộc (viết lại lịch sử bằng git filter-repo/BFG là tùy chọn và cần báo cả nhóm). Phương án A là hiểu lầm kinh điển khi sinh viên tưởng repo Private cộng git rm là đã an toàn."
          },
          {
            "question": "A hostile script sends this request to ClinicBook's shared listing endpoint:\nGET /api/v1/appointments?page=1&page=2&limit=99999&sort=-passwordHash&status[$ne]=CANCELLED\nFollowing the shared query parser and NoSQL guard in Lessons 3.2 and 3.3, how should the backend process ALL FOUR parameters?|||Một kịch bản độc hại gửi request sau tới endpoint danh sách dùng chung của ClinicBook:\nGET /api/v1/appointments?page=1&page=2&limit=99999&sort=-passwordHash&status[$ne]=CANCELLED\nTheo bộ đọc query dùng chung và lớp chặn NoSQL ở Bài 3.2 và Bài 3.3, backend phải xử lý CẢ BỐN tham số này thế nào?",
            "options": [
              "Pass sort('-passwordHash') and limit(99999) straight into Mongoose since passwordHash has select: false, join page=['1','2'] into page 12, and let MongoDB evaluate status[$ne] so the API still returns 200 OK.|||Truyền thẳng sort('-passwordHash') và limit(99999) xuống Mongoose vì passwordHash đã có select: false, ghép mảng page=['1','2'] thành trang 12, và để MongoDB chạy status[$ne] cho API vẫn trả 200 OK.",
              "Silently strip the '$' prefix so status turns into { ne: 'CANCELLED' }, allow limit=99999 whenever req.user.role === 'ADMIN', and permit sorting on any field present in the Mongoose schema without an allowlist.|||Âm thầm cắt tiền tố '$' để status thành { ne: 'CANCELLED' }, cho phép limit=99999 nếu là ADMIN, và cho phép sắp xếp theo mọi trường có trên schema Mongoose mà không cần danh sách cho phép.",
              "Reject '$'-prefixed keys ($ne) with 400, normalize duplicate HPP arrays (?page=1&page=2) via readSingleString(), clamp limit to MAX_LIMIT (e.g. 50), and reject sort fields outside allowedSortFields with 400 (adding _id tie-breaker).|||Từ chối khóa bắt đầu bằng '$' ($ne) với 400, chuẩn hóa mảng trùng HPP (?page=1&page=2) qua readSingleString(), kẹp trần limit về MAX_LIMIT (vd 50) và trả 400 cho sort ngoài allowedSortFields (kèm _id phá hòa).",
              "Switch Express 5's default simple query parser to extended so $ne nested objects are dropped automatically, and rely on React's filter dropdowns to keep limit and sort parameters within valid bounds.|||Đổi bộ đọc query mặc định simple của Express 5 sang extended để các object lồng $ne tự bị bỏ qua, và dựa vào các menu thả xuống của React để giữ giá trị limit và sort luôn trong giới hạn hợp lệ."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Lessons 3.2 and 3.3 design parseListQuery() + rejectNoSqlOperators() as one reusable defense-in-depth contract in src/shared/: (1) Any key starting with '$' (like $ne) or containing '.' is rejected with 400 (and note that Express 5 defaults to the 'simple' query parser rather than Express 4's 'extended', yet keeping readSingleString() + rejectNoSqlOperators protects both query arrays and JSON bodies — or if extended mode is enabled). (2) Duplicate query parameters (?page=1&page=2) arrive as an array (HTTP Parameter Pollution — HPP); readSingleString() handles arrays safely instead of crashing string methods. (3) Clamping limit to MAX_LIMIT (e.g. 50) stops memory/bandwidth exhaustion. (4) Enforcing an explicit allowedSortFields whitelist blocks probing or sorting by unindexed/sensitive fields (while adding _id as a tie-breaker keeps pages stable). Option D gets Express 5 backwards: switching to 'extended' is what parses status[$ne] into a nested object in the first place, and frontend dropdowns never stop curl/Postman requests.|||Bài 3.2 và 3.3 thiết kế parseListQuery() + rejectNoSqlOperators() thành một hợp đồng phòng thủ nhiều lớp đặt chung trong src/shared/: (1) Mọi khóa bắt đầu bằng '$' (như $ne) hoặc chứa dấu '.' bị chặn ngay bằng 400 (lưu ý Express 5 dùng parser mặc định 'simple' thay vì 'extended' như Express 4, nhưng giữ readSingleString() + rejectNoSqlOperators bảo vệ cả thân JSON lẫn trường hợp bật extended). (2) Tham số lặp (?page=1&page=2) đến server dưới dạng mảng (tấn công HPP); readSingleString() xử lý gọn thay vì làm vỡ hàm chuỗi. (3) Kẹp trần limit ở MAX_LIMIT (vd 50) chặn làm cạn RAM/băng thông. (4) Bắt buộc kiểm sort qua danh sách allowedSortFields giúp chặn dò hoặc sắp xếp trên trường nhạy cảm/không có index (đồng thời gắn thêm _id phá hòa giữ trang ổn định). Phương án D hiểu ngược về Express 5: bật 'extended' chính là thứ phân tích status[$ne] thành object lồng, còn dropdown React không bao giờ chặn được curl hay Postman."
          },
          {
            "question": "On ClinicBook's patient search bar, a receptionist types 'An (VIP)' or 'C++' and the backend crashes with SyntaxError: Invalid regular expression because the controller runs new RegExp(req.query.q, 'i'). Worse, a malicious caller sends a crafted nested-quantifier payload to trigger catastrophic backtracking (ReDoS) and freeze Node.js's event loop. What is the RIGHT fix AND accurate note about MongoDB $regex indexing per Lesson 3.3?|||Ở ô tìm bệnh nhân của ClinicBook, lễ tân gõ 'An (VIP)' hoặc 'C++' thì backend văng lỗi SyntaxError: Invalid regular expression vì controller viết new RegExp(req.query.q, 'i'). Nguy hiểm hơn, kẻ xấu gửi chuỗi chứa lượng từ lồng nhau để gây catastrophic backtracking (ReDoS), làm treo vòng lặp sự kiện Node.js. Cách sửa ĐÚNG và hiểu biết chính xác về index của $regex trong MongoDB theo Bài 3.3 là gì?",
            "options": [
              "Trim and cap q (e.g. 80 chars) and run escapeRegex() so '(', ')', '+' match literally; note a standard B-tree index only helps a case-sensitive anchored prefix (^abc), while $options: 'i' scans far more index entries and $text needs a text index.|||Cắt khoảng trắng, giới hạn độ dài q (vd 80 ký tự) và dùng escapeRegex() để '(', ')', '+' khớp nghĩa đen; nhớ B-tree index thường chỉ hỗ trợ mẫu neo đầu phân biệt hoa/thường (^abc), $options: 'i' quét nhiều hơn hẳn và $text cần tạo text index.",
              "Wrap new RegExp(req.query.q, 'i') inside a try/catch that returns an empty array on SyntaxError — this eliminates ReDoS too because catastrophic backtracking only occurs on syntactically broken patterns, and B-tree indexes speed up any $options: 'i' search.|||Bọc new RegExp(req.query.q, 'i') trong try/catch để trả mảng rỗng khi gặp SyntaxError — cách này cũng chặn luôn ReDoS vì catastrophic backtracking chỉ xảy ra với mẫu sai cú pháp, còn B-tree index luôn tăng tốc mọi truy vấn $options: 'i'.",
              "Pass { $regex: req.query.q, $options: 'i' } straight into MongoDB without escaping, because MongoDB's native regex engine automatically escapes parentheses and plus signs and executes a narrow IXSCAN whenever $options: 'i' is enabled.|||Truyền thẳng { $regex: req.query.q, $options: 'i' } vào MongoDB không cần escape, vì bộ máy regex của MongoDB tự động thoát dấu ngoặc cùng dấu cộng và luôn thực thi IXSCAN hẹp mỗi khi bật $options: 'i'.",
              "Replace $regex with MongoDB's $where JavaScript operator running this.patientName.includes(q), because $where treats user text literally, leverages B-tree indexes natively, and removes JavaScript injection concerns.|||Thay $regex bằng toán tử JavaScript $where của MongoDB chạy this.patientName.includes(q), vì $where so chuỗi theo nghĩa đen, tận dụng trực tiếp B-tree index và loại bỏ rủi ro tiêm mã JavaScript."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Lesson 3.3 combines three practical layers for search: (1) trim + length cap (e.g. 80 chars) and escape all regex metacharacters via escapeRegex() so user input is matched literally — eliminating both SyntaxError crashes on 'An (VIP)'/'C++' and attacker-injected quantifiers that cause ReDoS (illustrated by the real July 2019 Cloudflare WAF regex outage). (2) Understand MongoDB's scaling behavior accurately: a standard B-tree index is only used efficiently by a case-sensitive anchored prefix regex (^abc); adding $options: 'i' forces MongoDB to scan far more index entries, and switching to $text requires defining a text index on the searched fields first. Option B is the most tempting trap: a ReDoS payload like '(a+)+$' is 100% syntactically valid, so try/catch never catches it — it simply burns CPU until the server hangs.|||Bài 3.3 kết hợp đủ ba lớp bảo vệ cho tìm kiếm: (1) cắt khoảng trắng + giới hạn độ dài (vd 80 ký tự) và thoát toàn bộ ký tự đặc biệt bằng escapeRegex() để chữ người dùng gõ luôn khớp đúng nghĩa đen — chặn cả lỗi vỡ SyntaxError với 'An (VIP)'/'C++' lẫn mẫu lượng từ độc hại gây ReDoS (như sự cố thật của Cloudflare tháng 7/2019 vì quy tắc regex trong WAF). (2) Hiểu đúng hiệu năng trên MongoDB: B-tree index thường chỉ hỗ trợ hiệu quả mẫu neo đầu chuỗi phân biệt hoa/thường (^abc); thêm $options: 'i' buộc MongoDB quét rất nhiều mục trong index, còn muốn dùng $text thì phải tạo sẵn text index trên các trường cần tìm. Phương án B là bẫy dễ tin nhất: chuỗi ReDoS như '(a+)+$' hoàn toàn hợp lệ về cú pháp nên try/catch không hề bắt được — nó chỉ âm thầm đốt CPU tới khi treo server."
          },
          {
            "question": "You are reviewing Group G07's upload.middleware.mjs for CourtBook's court-photo upload route (POST /api/v1/courts/:id/photo). Which complete defense strategy stops Stored XSS, fake-extension uploads, Path Traversal / filename collisions, oversized-RAM DoS, and GitLab repo bloat per Lesson 3.3 and Lab 3.4?|||Bạn đang review tệp upload.middleware.mjs của Nhóm G07 cho route tải ảnh sân thể thao của CourtBook (POST /api/v1/courts/:id/photo). Chiến lược phòng thủ đầy đủ nào chặn được đồng thời Stored XSS, tải tệp giả mạo đuôi, Path Traversal / ghi đè tệp, làm tràn RAM và phình repo GitLab theo Bài 3.3 và Lab 3.4?",
            "options": [
              "Accept image/* (including image/svg+xml) so vector icons stay sharp, save uploads straight to ./uploads/${file.originalname} with diskStorage before checking size, serve them without extra headers, and commit uploads/ to GitLab so every teammate shares sample photos.|||Chấp nhận image/* (kể cả image/svg+xml) cho ảnh sắc nét, lưu thẳng vào ./uploads/${file.originalname} bằng diskStorage trước khi kiểm dung lượng, phục vụ không cần header phụ và commit uploads/ lên GitLab để cả nhóm có chung ảnh mẫu.",
              "Set limits ({ fileSize, files: 1 }), allow only PNG/JPEG/WebP (excluding .svg against Stored XSS), check Magic Bytes on req.file.buffer, rename to a server UUID, serve with X-Content-Type-Options: nosniff, and put uploads/ in .gitignore (Object Storage in prod).|||Đặt limits ({ fileSize, files: 1 }), chỉ cho phép PNG/JPEG/WebP (loại .svg chống Stored XSS), soi Magic Bytes trên req.file.buffer, đổi tên sang UUID phía server, phục vụ kèm X-Content-Type-Options: nosniff và đưa uploads/ vào .gitignore (lên prod dùng Object Storage).",
              "Rely on Multer 2.5 automatically stripping '../' from file.originalname so keeping the original filename is safe, skip Magic Bytes whenever file.mimetype === 'image/png', and raise memoryStorage() fileSize to 100 MB so Node.js buffers large photos quickly.|||Dựa vào việc Multer 2.5 tự lọc '../' khỏi file.originalname nên giữ nguyên tên gốc là an toàn, bỏ qua Magic Bytes miễn file.mimetype === 'image/png', và nâng fileSize của memoryStorage() lên 100 MB để Node.js đệm ảnh lớn nhanh hơn.",
              "Accept uploaded photos as Base64 strings inside a regular express.json() body with no size limit, store the Base64 blob directly inside MongoDB court documents, and rely solely on React's <input type=\"file\" accept=\"image/*\"> to block non-image files.|||Nhận ảnh tải lên dưới dạng chuỗi Base64 trong body express.json() không giới hạn kích thước, lưu thẳng chuỗi Base64 vào tài liệu sân trong MongoDB và chỉ dựa vào <input type=\"file\" accept=\"image/*\"> của React để chặn tệp không phải ảnh."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Lesson 3.3 and Lab 3.4 build a 4-layer Multer upload stack: (1) limits: { fileSize, files: 1 } stops oversized uploads from exhausting RAM (returning HTTP 413); (2) MIME + extension whitelist strictly limited to PNG/JPEG/WebP blocks .svg files that can embed executable <script> tags (Stored XSS); (3) inspecting real binary Magic Bytes (PNG 89 50 4E 47..., JPEG FF D8 FF, WebP RIFF....WEBP) catches renamed scripts spoofing Content-Type: image/png; (4) discarding file.originalname for a server UUID stops both Path Traversal and User B overwriting User A's 'avatar.png', paired with X-Content-Type-Options: nosniff on static delivery, uploads/ in .gitignore, and Object Storage (R2/S3) in production so container redeploys do not wipe images. Option C is a subtle trap verified in Lab 3.4: even though Multer 2.5 strips '../' from originalname, keeping originalname still lets users overwrite each other's files, and skipping Magic Bytes leaves fake PNGs wide open.|||Bài 3.3 và Lab 3.4 xây dựng chuỗi Multer 4 lớp bảo vệ: (1) limits: { fileSize, files: 1 } chặn tệp quá khổ làm tràn RAM (trả HTTP 413); (2) whitelist MIME + đuôi chỉ gồm PNG/JPEG/WebP loại bỏ .svg vốn nhúng được thẻ <script> (Stored XSS); (3) soi chữ ký nhị phân Magic Bytes thật (PNG 89 50 4E 47..., JPEG FF D8 FF, WebP RIFF....WEBP) bắt gọn tệp script đổi đuôi giả mạo Content-Type: image/png; (4) bỏ hẳn file.originalname để tự đặt tên UUID nhằm chặn cả Path Traversal lẫn lỗi người B ghi đè tệp 'avatar.png' của người A, đi kèm header X-Content-Type-Options: nosniff khi phục vụ tĩnh, ghi uploads/ vào .gitignore và chuyển sang Object Storage (R2/S3) trên production để không mất ảnh khi redeploy. Phương án C là bẫy tinh vi đã kiểm chứng ở Lab 3.4: dù Multer 2.5 tự lọc '../' khỏi originalname, giữ tên gốc vẫn bị ghi đè chéo giữa các user, và bỏ qua Magic Bytes sẽ để lọt ảnh PNG giả mạo."
          },
          {
            "question": "48 hours before Iteration 2 review, Group G07 diagnoses three end-to-end integration bugs in CourtBook:\n1) Confirming a booking crashes with HTTP 500 whenever campus Wi-Fi blocks SMTP port 587, even though the booking was saved.\n2) PATCH /api/v1/notifications/:id/read allows Player B to mark Player A's private notifications as read.\n3) When Frontend (https://courtbook.pages.dev) calls Backend (https://api.courtbook-demo.com) with credentials: 'include', the browser drops the refresh cookie marked SameSite=Lax, and POST /api/v1/auth/logout clears the cookie without revoking familyId in DB.\nWhich set of fixes resolves ALL THREE cleanly per Lessons 3.3 and 3.4?|||48 giờ trước buổi review Iteration 2, Nhóm G07 chẩn đoán ba lỗi tích hợp đầu-cuối trong CourtBook:\n1) Bấm Xác nhận đặt sân bị văng HTTP 500 mỗi khi Wi-Fi trường chặn cổng SMTP 587, dù đơn đặt sân đã lưu xong.\n2) PATCH /api/v1/notifications/:id/read cho phép Người chơi B đánh dấu đã đọc hộ thông báo riêng tư của Người chơi A.\n3) Khi Frontend (https://courtbook.pages.dev) gọi Backend (https://api.courtbook-demo.com) kèm credentials: 'include', trình duyệt không gửi cookie refresh gắn SameSite=Lax, còn POST /api/v1/auth/logout chỉ xóa cookie mà không thu hồi familyId trong CSDL.\nBộ giải pháp nào xử lý GỌN cả ba lỗi theo Bài 3.3 và Lab 3.4?",
            "options": [
              "Retry await transporter.sendMail() ten times synchronously inside the booking controller until campus Wi-Fi recovers; skip ownership checks on notifications since marking read is harmless; and set cors({ origin: '*', credentials: true }) so browsers send SameSite=Lax cookies cross-site.|||Thử lại đồng bộ await transporter.sendMail() 10 lần trong controller tới khi Wi-Fi trường ổn định; bỏ qua kiểm quyền sở hữu thông báo vì đánh dấu đã đọc vô hại; và đặt cors({ origin: '*', credentials: true }) để trình duyệt gửi cookie SameSite=Lax khác site.",
              "Drop email sending and in-app notifications from the project; keep POST /auth/logout cookie-only because once the browser clears a cookie nobody can replay it; and turn off HttpOnly so React reads the cookie directly and forwards it in a custom header cross-site.|||Bỏ hẳn gửi email và thông báo trong app; giữ POST /auth/logout chỉ xóa cookie vì trình duyệt xóa xong là không ai dùng lại được; và tắt HttpOnly để React đọc thẳng cookie rồi đính kèm vào header riêng khi gọi khác site.",
              "Keep returning HTTP 500 on SMTP timeouts so players retry the booking; add only a single { createdAt: -1 } index on notifications; and switch the refresh cookie to SameSite=None without Secure so cross-site calls work identically over both HTTP and HTTPS.|||Giữ trả HTTP 500 khi SMTP timeout để người chơi bấm đặt lại; chỉ đánh một index { createdAt: -1 } trên notifications; và đổi cookie refresh sang SameSite=None không kèm Secure để gọi khác site chạy giống nhau trên cả HTTP lẫn HTTPS.",
              "Wrap email behind a resilient Mailer Adapter (mock in dev/test, try/catch + logger.error so bookings still return 201); check notification.userId === req.user.id with userId compound indexes; and revoke familyId on /logout (matching Path) while using SameSite=None; Secure (HTTPS) + CORS whitelist + CSRF guard cross-site.|||Bọc gửi email sau Mailer Adapter chịu lỗi (mock ở dev/test, try/catch + logger.error để đơn vẫn trả 201); kiểm notification.userId === req.user.id kèm compound index theo userId; và thu hồi familyId ở /logout (khớp Path) đồng thời dùng SameSite=None; Secure (HTTPS) + whitelist CORS + phòng CSRF khi khác site."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Lessons 3.3 and 3.4 weave these three integration fixes together for Milestone 3: (1) Treat external SMTP email as a resilient side effect behind a Mailer Adapter (MAIL_DRIVER=mock in dev/test, try/catch + logger.error in production) so campus Wi-Fi blocking port 587 never turns a saved booking into HTTP 500. (2) Enforce notification.userId === req.user.id on PATCH /notifications/:id/read to close notification IDOR, backed by compound indexes { userId: 1, isRead: 1, createdAt: -1 } (unread filter/count) and { userId: 1, createdAt: -1 } (full inbox). (3) Logout must revoke familyId server-side AND clear the cookie with matching Path — otherwise a stolen cookie stays valid until expiry; and across truly different sites (courtbook.pages.dev vs api.courtbook-demo.com), browsers drop SameSite=Lax on XHR/fetch, requiring SameSite=None; Secure over HTTPS plus explicit CORS origin whitelist and CSRF protection (or placing FE/BE under the same site/reverse proxy). Option C contains two classic traps: returning 500 on an already-saved booking causes duplicate bookings on retry, and modern browsers reject SameSite=None unless Secure (HTTPS) is set.|||Bài 3.3 và Lab 3.4 nối liền cả ba mảng tích hợp này cho Mốc dự án 3: (1) Coi email SMTP ngoài là tác dụng phụ chịu lỗi đặt sau Mailer Adapter (MAIL_DRIVER=mock ở dev/test, bọc try/catch + logger.error trên production) để Wi-Fi trường chặn cổng 587 không bao giờ biến đơn đặt sân đã lưu thành HTTP 500. (2) Kiểm notification.userId === req.user.id trên PATCH /notifications/:id/read để bịt lỗ hổng IDOR thông báo, kết hợp hai compound index { userId: 1, isRead: 1, createdAt: -1 } (lọc/đếm chưa đọc) và { userId: 1, createdAt: -1 } (hộp thư đầy đủ). (3) /logout bắt buộc thu hồi familyId phía server VÀ xóa cookie khớp Path — nếu không, cookie đã bị chép trước đó vẫn gọi /refresh được; còn khi FE và BE ở hai site thật sự khác nhau (courtbook.pages.dev vs api.courtbook-demo.com), trình duyệt chặn gửi cookie SameSite=Lax qua fetch/XHR, buộc dùng SameSite=None; Secure trên HTTPS kèm whitelist origin CORS cụ thể và phòng CSRF (hoặc đặt FE/BE chung site sau reverse proxy). Phương án C chứa hai bẫy rất hay gặp: trả 500 khi đơn đã lưu khiến người dùng bấm đặt trùng, còn trình duyệt hiện đại từ chối SameSite=None nếu thiếu cờ Secure (HTTPS)."
          }
        ]
      },
    },
  ],
};
