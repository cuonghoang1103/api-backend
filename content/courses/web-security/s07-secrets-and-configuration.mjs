/**
 * web-security — Chapter 7 — Secrets and configuration / Chương 7 — Bí mật và cấu hình
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-web-security/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-11-29T18:24. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 7 — Secrets and configuration|||Chương 7 — Bí mật và cấu hình",
  description: "Khoá API, .env, và lộ bí mật qua Git/Docker/CI.",
  lessons: [
    {
      title: "7.1 — Where secrets live, and where they must not|||7.1 — Bí mật sống ở đâu, và không được ở đâu",
      slug: "sec-7-1-env",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân biệt cấu hình thường với bí mật (secrets), nắm 6 cấm địa tuyệt đối không đặt khoá/mật khẩu (CWE-798, CWE-522, OWASP A02/A04/A07:2025), dùng đúng .env và biến môi trường kèm kiểm tra fail-fast, hiểu cơ chế Secret Manager (AES-256-GCM, RBAC, audit log, xoay khoá không gián đoạn) qua 4 script Node.js chạy thật, mẫu Spring Boot, và 8 test hồi quy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.1 · Secrets and configuration</span>
<h2>Secrets are not code — where to store them safely, and where they must never live</h2>
<p class="lead">Every real web application needs sensitive values to operate: a PostgreSQL connection password, a Redis credential, a JWT signing secret, a Cloudflare R2 key, or a payment gateway token. Where you put those values decides whether a single mistake hands your entire database and cloud bill to an attacker. Hardcoded or poorly stored secrets sit at the intersection of <strong>CWE-798</strong> (Use of Hard-coded Credentials), <strong>CWE-522</strong> (Insufficiently Protected Credentials), <strong>CWE-200</strong> (Exposure of Sensitive Information), and <strong>CWE-532</strong> (Insertion of Sensitive Information into Log File) — mapping in <strong>OWASP Top 10:2025</strong> to <strong>A02:2025 Security Misconfiguration</strong> (previously <strong>A05:2021</strong>), <strong>A04:2025 Cryptographic Failures</strong> (previously <strong>A02:2021</strong>), and <strong>A07:2025 Authentication Failures</strong> (same slot <strong>A07:2021</strong>). In this lesson, you will learn from zero how to separate secrets from code, map the six places secrets must never live, master <code>.env</code> files and OS environment variables with fail-fast startup validation, build a working AES-256-GCM Mini Secret Manager with zero-downtime key rotation, apply the same standards in Express and Spring Boot, and verify everything with eight automated regression tests.</p>

<div class="callout warn"><strong>Ethical boundary first:</strong> every secret-exposure demo in this lesson (requesting <code>/.env</code> and <code>/debug/config</code>, inspecting environment precedence, and testing encryption/rotation) runs strictly inside local Node.js scripts and a disposable HTTP server bound to <code>127.0.0.1</code> on your own machine using fake dummy credentials. Never probe <code>/.env</code>, <code>/.git/config</code>, or debug endpoints on any school website, classmate's VPS, or production server without explicit written permission.</div>

<h3>1. How a secret differs from ordinary config — and why it must never live in code (from zero)</h3>
<p>Start with an everyday picture. Imagine you run a coffee shop. On the front glass door, you tape a paper sign reading <em>"Open 07:00 – 22:00, Table Capacity: 40"</em>. That is <strong>ordinary configuration</strong>: it changes from one shop branch to another, and nothing bad happens if a passerby takes a photo of it. Now compare that to the <strong>six-digit combination to the cash safe</strong> in the back office. Both the opening hours and the safe code are short strings of characters — yet you would never tape the safe code onto the front window, print it on customer receipts, or post it in the staff group chat.</p>

<p>In software engineering, the exact same boundary divides <strong>non-sensitive configuration</strong> from <strong>secrets</strong>:</p>
<table>
  <thead>
    <tr>
      <th>Category</th>
      <th>What it is</th>
      <th>Examples in a Node.js / Next.js / Spring stack</th>
      <th>Safe to commit to Git?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Ordinary config</strong> (non-sensitive)</td>
      <td>Settings that vary per environment (local, staging, prod) and carry no privilege if seen</td>
      <td><code>PORT=3000</code>, <code>NODE_ENV=production</code>, <code>LOG_LEVEL=info</code>, <code>CORS_ORIGIN=https://app.example</code>, <code>UPLOAD_MAX_MB=10</code></td>
      <td>Defaults or templates (<code>.env.example</code>) are safe; per-deploy values still belong in env</td>
    </tr>
    <tr>
      <td><strong>Secrets</strong> (credentials &amp; keys)</td>
      <td>Anything that grants access, proves identity, signs/decrypts data, or bills your account if copied</td>
      <td><code>DATABASE_URL</code> password, <code>REDIS_PASSWORD</code>, <code>JWT_SECRET</code>, <code>R2_SECRET_ACCESS_KEY</code>, <code>STRIPE_SECRET_KEY</code>, <code>SMTP_PASS</code>, OAuth client secrets, TLS private keys</td>
      <td><strong>NEVER</strong> — not even in a private Git repository</td>
    </tr>
  </tbody>
</table>

<p>To check whether your project has cleanly separated code from secrets, use the famous <strong>Open-Source Test</strong> from <em>The Twelve-Factor App (III. Config)</em>: <strong>if you clicked "Make Repository Public" on GitHub right this second, would any password, API key, database credential, or signing secret leak?</strong> If the answer is yes — or even "maybe, let me check old commits" — then your code and secrets are still dangerously tangled.</p>

<p><strong>Why does this happen constantly in university projects (SWP391), OJT internships, and student VPS deployments?</strong> Because when a deadline is two hours away, it feels ten times faster to paste a database password straight into <code>prisma.ts</code>, copy a teammate's <code>.env</code> over Messenger, or drop a third-party API key into a Next.js frontend file so a feature "just works". Every single shortcut leaves copies of that key scattered across places you can no longer control.</p>

<div class="note-ct"><strong>Two lessons from a real student production project:</strong> on 02/07/2026, a GIF picker feature on a real student production web app became flaky and then broke with HTTP 403 because the frontend called GIPHY directly using <code>NEXT_PUBLIC_GIPHY_API_KEY</code> (baked into the browser bundle at build time) and fell back to GIPHY's revoked public beta key whenever that variable was missing during build. The team fixed it by routing browser requests through a backend proxy (<code>/api/v1/gifs</code>), keeping the API key strictly server-side as a runtime environment variable, caching responses, and making key rotation a fast container restart with zero rebuild (we dive deeply into the frontend boundary in <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Lesson 7.4</a>). Separately, on 15/11/2026, a code audit of the same production backend caught an internal route (<code>/role</code>) comparing its server-side secret <code>X-Internal-Token</code> with plain <code>===</code> instead of <code>crypto.timingSafeEqual</code> — reminding us that keeping a secret on the server is step one, and handling it safely in code is step two.</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-7-1-env-a1.webp" alt="Unsafe secret sprawl versus clean separation of code and secrets: on the left, golden keys stuck in source files, browser windows, chat bubbles, and public folders are grabbed by attackers; on the right, source code stays completely free of keys while a locked vault injects credentials only into the backend server at runtime."></p>
<p><em>Above:</em> the core mental model of Chapter 7. On the left, copying keys into source code, public web directories, browser bundles, and chat messages creates copies attackers harvest effortlessly. On the right, source code stays completely secret-free while a locked runtime channel injects secrets straight into backend memory.</p>

<h3>2. The forbidden map: 6 places secrets must NEVER live</h3>
<p>Before learning where secrets <em>should</em> live, memorise the six places where secrets <strong>must never appear</strong>. Every single one of these six leaks happens every day in real production systems:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hardcoded in source code or committed to Git (even private repos)</div><div class="lz-nsub">Source files (<code>.ts</code>, <code>.java</code>, <code>application.yml</code>) and committed <code>.env</code> files live forever in Git history, forks, CI caches, and every teammate's laptop (see <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Inside a web root or served by static middleware / nginx</div><div class="lz-nsub">If nginx or Express serves your project root instead of a dedicated <code>public/</code> folder, automated bots scanning <code>GET /.env</code> or <code>GET /.git/config</code> download every password in seconds.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Frontend bundles and browser-exposed env prefixes</div><div class="lz-nsub">Anything prefixed <code>NEXT_PUBLIC_*</code> or <code>VITE_*</code> is compiled straight into public JavaScript downloaded by every visitor's browser (covered in detail in <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Lesson 7.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Docker image layers (ENV / ARG / COPY .env) and CI/CD logs</div><div class="lz-nsub">Even if you run <code>rm .env</code> in a later Dockerfile step, the earlier image layer keeps the file intact forever; printing env vars in CI logs leaks them to anyone with repo read access (see <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Lesson 7.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Application logs, error/debug endpoints, and URL query strings</div><div class="lz-nsub"><code>GET /api?api_key=sk_...</code> lands in nginx access logs, browser history, and <code>Referer</code> headers (<a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Lesson 5.4</a>); dumping <code>process.env</code> in <code>/debug/config</code> or stack traces hands keys to strangers (see <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Lesson 9.1</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Plaintext chat apps, emails, tickets, and unredacted prompts</div><div class="lz-nsub">Pasting production <code>.env</code> files into Zalo, Messenger, Discord, Slack, or Jira creates permanent searchable copies that outlive offboarding and device theft.</div></div></div>
</div>

<p><strong>"What if..." quick reality check:</strong></p>
<ul>
  <li><strong>What if I accidentally committed <code>.env</code> and immediately deleted it in the next commit?</strong> The secret is <em>still sitting in the previous commit</em> inside <code>.git/objects</code>! Anyone who clones the repo runs <code>git log -p</code> and reads your password immediately. You must treat the secret as compromised, <strong>rotate it immediately</strong>, and then scrub history (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a>).</li>
  <li><strong>What if my code is clean, but I have a path traversal or XXE bug?</strong> Remember <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Lesson 1.3</a> and <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Lesson 6.3</a>: attackers frequently aim path traversal (<code>../../.env</code>) and XXE (<code>file:///app/.env</code>) directly at <code>.env</code> files sitting next to your app! Defence in depth means keeping secrets out of the web root, locking file permissions, and eventually avoiding disk <code>.env</code> files in production altogether.</li>
</ul>

<p><strong>See two classic runtime leaks — and the hardened fix — live on <code>127.0.0.1:18571</code>.</strong> Script <code>chay/sec-7-1-env/01-lo-bi-mat-va-chan.mjs</code> starts a vulnerable server that serves static files from the project root and exposes a forgotten <code>/debug/config</code> endpoint, attacks it locally, then starts a hardened server that isolates static assets inside <code>public/</code>, blocks dotfiles (<code>/.env</code>, <code>/.git/config</code>, and nested dotfiles like <code>/.well-known/.env</code>) with HTTP <code>404</code> while explicitly keeping <code>/.well-known/</code> open for Let's Encrypt/Certbot ACME challenges, strips <code>/debug/config</code>, returns only safe fields on <code>/health</code>, and redacts secrets before logging:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-7-1-env/01-lo-bi-mat-va-chan.mjs</span>
<span class="tok-comment">// Excerpt: hardened static/health handler + log redactor</span>
export function redactSecrets(input) {
  const text = typeof input === 'string' ? input : JSON.stringify(input);
  return text
    .replace(/(postgres(?:ql)?:&#92;/&#92;/[^:&#92;s"']+:)(?:[^@&#92;s"']+)(@)/gi, '&#36;1[REDACTED]&#36;2')
    .replace(/(Bearer&#92;s+)[A-Za-z0-9._-]+/gi, '&#36;1[REDACTED]')
    .replace(/("(?:JWT_SECRET|STRIPE_SECRET_KEY|API_KEY|PASSWORD|SECRET|TOKEN)[^"]*"&#92;s*:&#92;s*")[^"]+(")/gi, '&#36;1[REDACTED]&#36;2')
    .replace(/(sk_(?:live|test)_[A-Za-z0-9_]+)/g, '[REDACTED_STRIPE_KEY]');
}

export function createHardenedServer(publicDir) {
  return http.createServer((req, res) =&gt; {
    const urlPath = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT}&#96;).pathname;

    <span class="tok-comment">// 1. Block every dotfile segment (/.env, /.git/config, /.well-known/.env) with 404</span>
    <span class="tok-comment">//    EXCEPT the standard leading /.well-known/ prefix (needed for Let's Encrypt/certbot)</span>
    const segments = urlPath.split('/').filter(Boolean);
    const hasBlockedDotSegment = segments.some(
      (seg, idx) =&gt; seg.startsWith('.') &amp;&amp; !(idx === 0 &amp;&amp; seg === '.well-known')
    );
    if (hasBlockedDotSegment) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Not Found' }));
      return;
    }

    <span class="tok-comment">// 2. /health exposes minimal non-secret status only — NEVER process.env</span>
    if (urlPath === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', nodeEnv: simulatedEnv.NODE_ENV, service: 'labflow-api' }));
      return;
    }

    <span class="tok-comment">// 3. Serve static files strictly from dedicated public/ directory (never containing .env)</span>
    const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^&#92;/+/, '');
    const filePath = path.resolve(publicDir, rel);
    if (filePath.startsWith(publicDir + path.sep) &amp;&amp; fs.existsSync(filePath) &amp;&amp; fs.statSync(filePath).isFile()) {
      const contentType = filePath.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8';
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(fs.readFileSync(filePath, 'utf8'));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  });
}</code></pre>

<div class="out">=== PHASE A: VULNERABLE SERVER (serves project root + /debug/config) ===
  GET /.env -&gt; HTTP 200
    body: NODE_ENV=production | PORT=18571 | DATABASE_URL=postgres://labflow:FAKE_DB_PASS_2026_DEMO@127.0.0.1:5432/labflow | JWT_SECRET=FAKE_JWT_SIGNING_SECRET_64_CHARS_FOR_LOCAL_LAB_DEMO_ONLY_998877 | STRIPE_SECRET_KEY=sk_test_FAKE_DEMO_KEY_NOT_REAL_000111222
  GET /debug/config -&gt; HTTP 200
    body: {"status":"ok","env":{"NODE_ENV":"production","PORT":"18571","DATABASE_URL":"postgres://labflow:FAKE_DB_PASS_2026_DEMO@127.0.0.1:5432/labflow","JWT_SECRET":"FAKE_JWT_SIGNING_SECRET_64_CHARS_FOR_LOCAL_LAB_DEMO_ONLY_998877","STRIPE_SECRET_KEY":"sk_test_FAKE_DEMO_KEY_NOT_REAL_000111222"}}

=== PHASE B: HARDENED SERVER (public/ only, dotfiles blocked except /.well-known/, clean /health) ===
  GET /.env -&gt; HTTP 404
    body: {"error":"Not Found"}
  GET /.git/config -&gt; HTTP 404
    body: {"error":"Not Found"}
  GET /.well-known/acme-challenge/demo-token -&gt; HTTP 200
    body: acme-http01-challenge-ok
  GET /debug/config -&gt; HTTP 404
    body: {"error":"Not Found"}
  GET /health -&gt; HTTP 200
    body: {"status":"ok","nodeEnv":"production","service":"labflow-api"}
  GET /index.html -&gt; HTTP 200
    body: &lt;h1&gt;LabFlow Public Home&lt;/h1&gt;

=== PHASE C: LOG REDACTION CHECK ===
  raw_has_password=true
  redacted={"msg":"DB connection failed","url":"postgres://labflow:[REDACTED]@127.0.0.1:5432/labflow","authHeader":"Bearer [REDACTED]","STRIPE_SECRET_KEY":"[REDACTED]"}</div>

<p>Notice two subtle production details in Phase B: first, when a scanner requests <code>/.env</code> or <code>/.git/config</code>, the hardened server returns <code>404 Not Found</code> instead of <code>403 Forbidden</code> — returning <code>403</code> confirms to an attacker that the file exists on disk, whereas <code>404</code> gives away zero information. Second, we explicitly exempt the leading <code>/.well-known/</code> prefix (while still blocking nested dotfiles like <code>/.well-known/.env</code>) so Let's Encrypt / Certbot webroot challenges at <code>/.well-known/acme-challenge/</code> keep renewing TLS certificates without breaking.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Our GitHub repository is Private, so committing <code>.env</code> makes onboarding our SWP391 teammates super convenient!"</strong> A private repository is <strong>not</strong> a secret vault. Every teammate who runs <code>git clone</code> downloads a full plaintext copy of your production keys onto their personal laptop; any intern who leaves the team still has them; a single leaked engineer GitHub account or token without MFA exposes every key in the repo (that is exactly how the 2016 Uber breach happened, covered in Section 6); and one accidental click to make the project public for a portfolio leaks the entire history. Always add <code>.env</code> to <code>.gitignore</code> and commit only a secret-free <code>.env.example</code>.</p></div>

<h3>3. .env files and Environment Variables — how to use them properly</h3>
<p>Many beginners mix up <strong><code>.env</code> files</strong> and <strong>Environment Variables (env vars)</strong> as if they were the same thing. Let us separate them cleanly from zero:</p>
<ul>
  <li><strong>Environment Variable (OS level):</strong> a key-value pair held in <strong>process memory (RAM)</strong> by the operating system when a parent process (your terminal shell, <code>systemd</code>, Docker, or Kubernetes) launches your Node.js or Java program. In Node.js, you read it from <code>process.env.DATABASE_URL</code>; in Java, from <code>System.getenv("DATABASE_URL")</code>. There does not need to be any <code>.env</code> file on disk at all!</li>
  <li><strong><code>.env</code> file (developer convenience file):</strong> a plain text file on disk containing lines like <code>PORT=3000</code> and <code>DATABASE_URL=...</code>. On your laptop during development, typing ten <code>export KEY=VALUE</code> commands every morning is tedious, so tools read <code>.env</code> and copy those pairs into <code>process.env</code> at startup.</li>
</ul>

<p><strong>Built-in Node.js support (zero npm packages needed):</strong> since <strong>Node.js v20.6.0</strong>, Node natively supports <code>node --env-file=.env server.mjs</code> (and <code>--env-file-if-exists=.env</code> since <strong>v22.9.0</strong>). Since <strong>Node.js v20.12.0</strong> (and <strong>v21.7.0</strong>), you can also call <code>process.loadEnvFile()</code> directly in JavaScript! Crucially, both Node's built-in loader and <code>dotenv</code> follow one golden rule: <strong>real OS environment variables already set in the process always WIN over values inside <code>.env</code></strong> (unless you explicitly ask to override). That lets your laptop use a local <code>.env</code> file while production Docker/VPS injects real runtime environment variables without changing a single line of code.</p>

<p>Always commit two small files into every repository right on Day 1 — <code>.gitignore</code> (to keep real secrets out) and <code>.env.example</code> (as living documentation for your teammates):</p>

<pre><code class="language-bash"><span class="tok-comment"># .gitignore (committed to Git)</span>
.env
.env.*
!.env.example

<span class="tok-comment"># .env.example (committed to Git — dummy placeholders ONLY, NEVER real keys!)</span>
NODE_ENV=development
PORT=3000
DATABASE_URL=postgres://user:change-me-locally@127.0.0.1:5432/labflow_dev
JWT_SECRET=generate-with-openssl-rand-hex-32-min-32-chars
STRIPE_SECRET_KEY=sk_test_replace_with_your_own_sandbox_key</code></pre>

<p>Memorise the <strong>actual runtime precedence order</strong> from highest priority (top) to lowest priority (bottom): <strong>OS env &gt; loaded env file &gt; code defaults</strong>:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. OS / Runtime env</span><span class="lz-v"><strong>Highest priority (always wins):</strong> variables already injected into process memory by your shell, <code>systemd</code> (e.g., <code>EnvironmentFile=/etc/labflow/app.env</code>), Docker (<code>-e</code> / <code>env_file</code>), Kubernetes, or a Secret Manager agent. When Node runs <code>--env-file</code> or <code>process.loadEnvFile()</code> (or <code>dotenv</code>), it will <strong>not</strong> overwrite variables already present in <code>process.env</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Loaded env file</span><span class="lz-v"><strong>Middle priority (only if explicitly loaded):</strong> whichever env file you pass to Node/<code>dotenv</code> on that machine — for example, a gitignored local <code>.env</code> on your laptop, or a host-locked file outside the repo (<code>/etc/labflow/app.env</code>, <code>chmod 600</code>) on a VPS. Note: a VPS env file does <em>not</em> automatically override a dev <code>.env</code> — they simply sit on different machines, and you choose which file to load (or inject it via <code>systemd</code> so it becomes Layer 1).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Code defaults</span><span class="lz-v"><strong>Lowest priority (non-sensitive settings ONLY):</strong> fallback values in code such as <code>PORT = 3000</code> or <code>LOG_LEVEL = 'info'</code>. <strong>NEVER</strong> write a fallback default for any password, token, or signing secret!</span></div>
</div>

<p><strong>Where does <code>.env.example</code> fit?</strong> <em>Outside</em> this stack! Your application <strong>never loads <code>.env.example</code> at runtime</strong> — it is purely committed documentation so teammates and CI know which variable names and formats to configure in their own <code>.env</code> or production environment. Concrete example: if your shell sets <code>PORT=8080</code>, your loaded <code>.env</code> has <code>PORT=4000</code>, and your code defaults to <code>3000</code>, the app receives <code>8080</code> (<code>OS env &gt; loaded .env &gt; code default</code>).</p>

<p><strong>Fail-Fast Startup Validation + Protecting Secrets in Memory:</strong> what happens if you deploy to your VPS and accidentally type <code>JWT_SECRECT</code> (one extra letter) in your environment config? If your code wrote <code>const secret = process.env.JWT_SECRET || 'dev-secret'</code>, your server boots with zero errors and starts signing real production tokens with <code>'dev-secret'</code> — allowing any attacker to forge admin JWTs (<a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Lesson 4.3</a>)! Instead, validate every required environment variable in one dedicated <code>config.mjs</code> module at startup and <strong>crash immediately (fail fast)</strong> if any secret is missing, shorter than 32 characters, or matches a weak placeholder.</p>

<p><strong>Quick JS syntax note before Demo 2:</strong> in Demo 2 below, our <code>SecretBox</code> class uses three built-in JavaScript features so accidental <code>console.log(config)</code> or <code>JSON.stringify(config)</code> cannot leak the secret:</p>
<ul>
  <li><code>#value</code> — a <strong>private class field</strong>: outside code cannot read <code>box.#value</code> directly or discover it via <code>Object.keys(box)</code>; callers must explicitly invoke <code>box.reveal()</code> right where they sign a token or open a DB pool.</li>
  <li><code>Object.freeze(obj)</code> — locks the config object so no later code can mutate <code>config.port</code> or swap out <code>config.jwtSecret</code> at runtime.</li>
  <li><code>[util.inspect.custom]()</code> — a special Node.js hook called by <code>console.log()</code> and <code>util.inspect()</code>; returning <code>'SecretBox([REDACTED])'</code> keeps secrets out of terminal and crash logs, while <code>toJSON()</code> and <code>toString()</code> return <code>'[REDACTED]'</code>.</li>
</ul>

<p><strong>Run Demo 2 locally</strong> to watch Node's native <code>process.loadEnvFile()</code> obey OS env precedence, contrast the deadly <code>|| 'dev-secret'</code> fallback against fail-fast validation, and verify <code>SecretBox</code> masking:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-7-1-env/02-env-validation-va-node-load.mjs</span>
<span class="tok-comment">// Excerpt: SecretBox wrapper + fail-fast loadConfig()</span>
export class SecretBox {
  #value;
  constructor(value) {
    this.#value = value;
    Object.freeze(this);
  }
  reveal() { return this.#value; }
  toString() { return '[REDACTED]'; }
  toJSON() { return '[REDACTED]'; }
  [util.inspect.custom]() { return 'SecretBox([REDACTED])'; }
}

export function loadConfig(env = process.env) {
  const errors = [];
  const nodeEnv = env.NODE_ENV || 'development';
  const port = Number(env.PORT ?? 3000);
  const dbUrl = (env.DATABASE_URL || '').trim();
  const jwtSecret = (env.JWT_SECRET || '').trim();

  if (!dbUrl) errors.push('DATABASE_URL is required');
  else if (!/^postgres(?:ql)?:&#92;/&#92;/.+/.test(dbUrl)) errors.push('DATABASE_URL must start with postgres:// or postgresql://');

  if (!jwtSecret) errors.push('JWT_SECRET is required (no insecure fallback allowed)');
  else if (WEAK_PLACEHOLDERS.has(jwtSecret.toLowerCase())) errors.push('JWT_SECRET matches a known weak placeholder');
  else if (jwtSecret.length &lt; 32) errors.push(&#96;JWT_SECRET too short (&#36;{jwtSecret.length} chars; minimum 32 required)&#96;);

  if (errors.length &gt; 0) {
    throw new Error(&#96;ERR_CONFIG_INVALID:&#92;n  - &#36;{errors.join('&#92;n  - ')}&#96;);
  }

  return Object.freeze({
    nodeEnv,
    port,
    databaseUrl: new SecretBox(dbUrl),
    jwtSecret: new SecretBox(jwtSecret),
  });
}</code></pre>

<div class="out">=== PHASE A: NODE.JS BUILT-IN process.loadEnvFile() &amp; OS PRECEDENCE ===
  LABFLOW_DEMO_PORT (only in .env)          = 4000
  LABFLOW_DEMO_MODE (set in OS AND in .env) = from-os-runtime-env
  -&gt; OS runtime env WINS over .env file!

=== PHASE B: THE DEADLY FALLBACK BUG vs. FAIL-FAST VALIDATION ===
  [UNSAFE FALLBACK] Server booted silently with JWT_SECRET="dev-secret"!
  [FAIL-FAST] Blocked startup -&gt; ERR_CONFIG_INVALID:   - JWT_SECRET is required (no insecure fallback allowed)
  [FAIL-FAST] Blocked weak secret -&gt; ERR_CONFIG_INVALID:   - JWT_SECRET too short (8 chars; minimum 32 required)

=== PHASE C: VALID CONFIG + SecretBox MASKING ===
  util.inspect(config)   = { nodeEnv: 'production', port: 8080, databaseUrl: SecretBox([REDACTED]), jwtSecret: SecretBox([REDACTED]) }
  JSON.stringify(config) = {"nodeEnv":"production","port":8080,"databaseUrl":"[REDACTED]","jwtSecret":"[REDACTED]"}
  template string        = jwtSecret=[REDACTED]
  explicit reveal length = 64 chars (only call .reveal() right at signing/connect site)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I wrote <code>const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret'</code> so teammates can run the app without setting up <code>.env</code>."</strong> This is one of the most common vulnerabilities found in real code reviews! One typo in a deployment script (<code>JWT_SECRECT</code>) or a missing secret in a new staging/production container silently activates <code>'dev-secret'</code> with zero warnings. Never provide a hardcoded fallback for a secret; require it unconditionally and let the process exit immediately with a clear error naming the missing variable (never printing its value).</p></div>

<h3>4. When .env and environment variables are not enough: how a Secret Manager works</h3>
<p>As your application grows from a solo student VPS to a multi-developer team or an enterprise cloud system (like the projects you will join during OJT at FPT Software), plain <code>.env</code> files and static environment variables hit four serious walls:</p>
<ol>
  <li><strong>Zero audit trail:</strong> if someone copies a <code>.env</code> file from a server, nobody knows who read the database password or when.</li>
  <li><strong>Painful rotation (high risk of downtime):</strong> when an engineer leaves or a third-party key leaks, manually SSHing into five servers to edit <code>.env</code> files and restart containers is slow and error-prone.</li>
  <li><strong>Process inheritance &amp; memory/file exposure:</strong> on Linux, any process running under the same user account can inspect <code>/proc/&lt;pid&gt;/environ</code>, crash dumps often include environment blocks, and every <code>child_process.spawn()</code> inherits your entire <code>process.env</code> by default unless you scrub it!</li>
  <li><strong>Secret sprawl:</strong> staging, production, CI, and developer laptops accumulate dozens of duplicated, out-of-sync keys.</li>
</ol>

<p><strong>Everyday analogy for a Secret Manager:</strong> think of a modern <strong>hotel front-desk keycard system</strong>. Instead of handing every cleaner and technician a permanent metal master key (a static <code>.env</code> file), each staff member scans their employee badge at the front desk. The system checks <em>which exact rooms</em> they are allowed to enter today, logs the timestamp in an audit ledger, and encodes a temporary keycard that expires automatically at 18:00. If a card is lost, the front desk revokes it in one click without changing a single metal lock on the doors.</p>

<p>That is exactly how real Secret Managers — such as <strong>AWS Secrets Manager</strong>, <strong>Google Secret Manager</strong>, <strong>Azure Key Vault</strong>, <strong>HashiCorp Vault</strong>, <strong>Doppler</strong>, and <strong>Infisical</strong> — work in production:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Machine identity auth</span><span class="lz-d">Your backend authenticates using a platform identity (AWS IAM Role, GCP Workload Identity, Kubernetes ServiceAccount, or Vault AppRole) — solving the "secret zero" problem without a static password on disk.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Least-privilege RBAC</span><span class="lz-d">The Secret Manager verifies policy: <code>auth-api</code> may read <code>prod/jwt-signing-key</code>, while <code>analytics-worker</code> gets <code>ACCESS_DENIED</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Audit log &amp; KMS decrypt</span><span class="lz-d">Every ALLOW and DENY is written to an immutable audit log (with zero raw secret values). The vault decrypts the stored ciphertext using a KMS master key (AES-256-GCM).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">RAM delivery &amp; rotation</span><span class="lz-d">The secret arrives over TLS directly into app RAM (or a RAM-backed <code>tmpfs</code> file). Versioned keys (<code>current</code> + <code>previous</code>) allow zero-downtime rotation without logging out active users.</span></div>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-7-1-env-a2.webp" alt="How a Secret Manager delivers short-lived credentials without writing secrets to disk: the backend server authenticates with a machine identity badge, the vault checks least-privilege rules and logs an audit entry, then decrypts and streams a time-limited key directly into server RAM while keeping the hard drive clean."></p>
<p><em>Above:</em> how a Secret Manager eliminates static keys on disk. Notice all four pillars working together: machine identity, least-privilege policy, immutable audit ledger, and direct-to-RAM delivery of versioned or expiring credentials.</p>

<p><strong>Which option fits your project size right now?</strong> Do not over-engineer a campus toy project, and do not under-engineer a company production cluster — pick the right tier:</p>
<table>
  <thead>
    <tr>
      <th>Stage / Environment</th>
      <th>Recommended storage</th>
      <th>Key security rules to enforce</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Local laptop dev (SWP391 / learning)</strong></td>
      <td>Gitignored <code>.env</code> + committed <code>.env.example</code> + <code>node --env-file=.env</code></td>
      <td>Only local/sandbox keys (never prod DB); fail-fast startup check; pre-commit scanner (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a>)</td>
    </tr>
    <tr>
      <td><strong>Solo VPS / Docker Compose (e.g. student prod VPS)</strong></td>
      <td>Host-only env file outside repo (<code>/etc/app/prod.env</code>, <code>chmod 600</code>), Compose file-based secrets mounted from host (still on host disk — keep outside repo with <code>chmod 600</code>; RAM <code>tmpfs</code> applies only in Docker Swarm or Kubernetes), or SOPS/age</td>
      <td>Never inside web root or Docker image; nginx blocks dotfiles (except <code>/.well-known/</code>); separate DB user per app with least privilege; rotate keys via container restart</td>
    </tr>
    <tr>
      <td><strong>Team / Startup / Cloud / Enterprise OJT</strong></td>
      <td>AWS Secrets Manager, GCP Secret Manager, Azure Key Vault, HashiCorp Vault, Doppler, or Infisical</td>
      <td>Authenticate via IAM/OIDC (no static vault password); least-privilege per service; audit logs alerted; automated/versioned rotation</td>
    </tr>
  </tbody>
</table>

<p><strong>Build a Mini Secret Manager from scratch (zero dependencies) to see every pillar work with your own eyes!</strong> Script <code>chay/sec-7-1-env/03-mini-secret-manager.mjs</code> uses Node's built-in <code>node:crypto</code> to implement: (1) <strong>AES-256-GCM encryption at rest</strong> (with random 12-byte IV and authentication tag), (2) <strong>least-privilege RBAC</strong> per service ID, (3) <strong>zero-downtime key rotation</strong> (keeping <code>current</code> + <code>previous</code> during a grace window so tokens signed by <code>v1</code> still verify while new tokens are signed by <code>v2</code>, until <code>revokePrevious()</code> cuts off <code>v1</code>), and (4) a <strong>clean audit log</strong> containing zero raw secrets:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-7-1-env/03-mini-secret-manager.mjs</span>
<span class="tok-comment">// Excerpt: AES-256-GCM encryption at rest + zero-downtime HMAC rotation verification</span>
#encrypt(plaintext) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', this.#masterKey, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return { iv: iv.toString('hex'), authTag: authTag.toString('hex'), ciphertext: ciphertext.toString('hex') };
}

export function verifyTokenWithRotation(token, activeSecrets) {
  const dotIdx = token.lastIndexOf('.');
  if (dotIdx &lt; 0) return { valid: false, matchedVersion: null };
  const payload = token.slice(0, dotIdx);
  const sigHex = token.slice(dotIdx + 1);

  <span class="tok-comment">// Accept current version first, then previous version during the rotation grace window</span>
  const candidates = [
    { version: activeSecrets.currentVersion, key: activeSecrets.current },
    ...(activeSecrets.previous ? [{ version: activeSecrets.previousVersion, key: activeSecrets.previous }] : []),
  ];

  for (const c of candidates) {
    const expectedHex = crypto.createHmac('sha256', c.key).update(payload).digest('hex');
    const a = Buffer.from(sigHex, 'hex');
    const b = Buffer.from(expectedHex, 'hex');
    if (a.length === b.length &amp;&amp; crypto.timingSafeEqual(a, b)) {
      return { valid: true, matchedVersion: &#96;v&#36;{c.version}&#96; };
    }
  }
  return { valid: false, matchedVersion: null };
}</code></pre>

<div class="out">=== PHASE A: ENCRYPTION AT REST (AES-256-GCM) ===
  stored_iv_len=24 hex chars | authTag_len=32 hex chars
  ciphertext_preview=bab5a9777895953080dc573e0de93f03...
  contains_plaintext=false

=== PHASE B: LEAST-PRIVILEGE RBAC ===
  auth-api read -&gt; ALLOW (currentVersion=v1)
  analytics-worker read -&gt; ERR_ACCESS_DENIED: service "analytics-worker" cannot read "prod/jwt-signing-key"

=== PHASE C: ZERO-DOWNTIME KEY ROTATION (v1 -&gt; v2 -&gt; REVOKE v1) ===
  [GRACE WINDOW] verify token(v1) -&gt; valid=true matched=v1
  [GRACE WINDOW] verify token(v2) -&gt; valid=true matched=v2
  [AFTER REVOKE] verify token(v1) -&gt; valid=false matched=null
  [AFTER REVOKE] verify token(v2) -&gt; valid=true matched=v2

=== PHASE D: AUDIT LOG (WHO READ WHAT, ZERO RAW SECRETS) ===
  platform-admin | STORE | prod/jwt-signing-key | v1 | ALLOW
  auth-api | READ | prod/jwt-signing-key | v1 | ALLOW
  analytics-worker | READ | prod/jwt-signing-key | - | DENY
  platform-admin | ROTATE | prod/jwt-signing-key | v2 | ALLOW
  auth-api | READ | prod/jwt-signing-key | v2 | ALLOW
  platform-admin | REVOKE_OLD | prod/jwt-signing-key | v1 | ALLOW
  auth-api | READ | prod/jwt-signing-key | v2 | ALLOW
  audit_contains_raw_secret=false</div>

<p>Read Phase C and Phase D closely: during rotation, active users holding <code>v1</code> tokens were not abruptly kicked out, new sessions immediately signed with <code>v2</code>, and once the grace window closed, <code>v1</code> stopped working cleanly — while the audit log proved exactly which service read or failed to read the key without leaking a single byte of the secret itself! (To learn how AES-256-GCM and KMS envelope encryption work mathematically, see <a href="/courses/applied-cryptography">Applied Cryptography for Developers</a>.)</p>

<h3>5. Applying this in Express (Node.js), VPS/nginx — and Over in Spring Boot (Java)</h3>
<p><strong>5A. Node.js + Express + nginx on a VPS:</strong> combine three clean habits in every Node.js backend: (1) validate all secrets once at startup (e.g., with Zod or our fail-fast <code>loadConfig()</code> from Demo 2) before calling <code>app.listen()</code>; (2) pass an explicit allowlist <code>env</code> whenever spawning subprocesses like <code>ffmpeg</code> so child binaries never inherit <code>DATABASE_URL</code> or <code>JWT_SECRET</code>; and (3) block dotfiles in nginx using <code>location ~ /&#92;.(?!well-known) { return 404; }</code> and lock the host env file to <code>chmod 600</code> or <code>640</code> (see <a href="/courses/deploy-vps">Deploy lên VPS</a>, <a href="/courses/nginx">Nginx</a>, and <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Lesson 7.3</a> for Docker secrets and CI logs). <strong>Watch out for the <code>/.well-known/</code> exception:</strong> do <em>not</em> write a blanket <code>location ~ /&#92;. { return 404; }</code>, because that also blocks <code>/.well-known/acme-challenge/</code> and silently breaks Let's Encrypt / Certbot webroot TLS certificate renewal! <em>(The snippet below is illustrative and not executed in this lesson; it follows the same mechanisms proven in Demos 1 and 2 above.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative production pattern (not executed here; same principles as Demos 1 &amp; 2)</span>
import { execFile } from 'node:child_process';
import { loadConfig } from './config.mjs';

<span class="tok-comment">// 1. Fail fast BEFORE binding HTTP port</span>
const config = loadConfig(process.env);

<span class="tok-comment">// 2. When spawning a subprocess (e.g., ffmpeg), strip secrets via an explicit env allowlist!</span>
execFile('ffmpeg', ['-i', inputPath, outputPath], {
  env: {
    PATH: process.env.PATH,
    LANG: process.env.LANG || 'C.UTF-8',
    TZ: 'UTC',
  },
});

<span class="tok-comment">// 3. Nginx defense-in-depth block (inside server { ... }): block dotfiles EXCEPT /.well-known/</span>
<span class="tok-comment">// location ~ /&#92;.(?!well-known) { return 404; }</span>
<span class="tok-comment">// On VPS host: sudo chown root:appuser /etc/labflow/app.env &amp;&amp; sudo chmod 640 /etc/labflow/app.env</span></code></pre>

<p><strong>5B. Over in Spring Boot (Java):</strong> Spring Boot's <strong>Externalized Configuration</strong> follows the exact same philosophy as Node.js — OS environment variables automatically override values in <code>application.yml</code> packaged inside the JAR, and Spring Boot 2.4+ natively supports reading mounted secret files via <code>spring.config.import=configtree:/run/secrets/</code> (meaning secrets never even have to sit in <code>process.env</code>!). <strong>Important <code>configtree:</code> filename rule:</strong> Spring uses each file's <em>exact filename</em> as the property name and the file's contents as the value. That means a lowercase file <code>/run/secrets/db_password</code> will <strong>not</strong> match <code>&#36;{DB_PASSWORD}</code> in <code>application.yml</code> — either name the mounted file <code>/run/secrets/DB_PASSWORD</code> (and <code>/run/secrets/JWT_SECRET</code>) to match the uppercase placeholders below, or keep lowercase filenames like <code>/run/secrets/db_password</code> and reference <code>&#36;{db_password}</code> in YAML. For fail-fast validation, prefer type-safe <code>@ConfigurationProperties</code> combined with Bean Validation annotations rather than scattered <code>@Value</code> strings.</p>

<p><strong>Quick Java annotation note:</strong> <code>@ConfigurationProperties(prefix = "app.security")</code> binds matching YAML/env properties (like <code>APP_SECURITY_JWT_SECRET</code>) onto a typed Java record; <code>@Validated</code> tells Spring Boot to run Jakarta Validation checks during startup; <code>@NotBlank</code> and <code>@Size(min = 32)</code> abort startup immediately if a secret is missing or too short! <em>(Illustrative Spring Boot 3.x configuration; not executed in this lesson.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// application.yml (committed to Git — NO hardcoded passwords or fallback secrets!)</span>
<span class="tok-comment">// Note: configtree:/run/secrets/ maps each EXACT filename to a property name:</span>
<span class="tok-comment">// mount /run/secrets/DB_PASSWORD (uppercase) for &#36;{DB_PASSWORD}, or use &#36;{db_password} for /run/secrets/db_password</span>
<span class="tok-comment">// spring:</span>
<span class="tok-comment">//   config:</span>
<span class="tok-comment">//     import: optional:configtree:/run/secrets/</span>
<span class="tok-comment">//   datasource:</span>
<span class="tok-comment">//     url: &#36;{DB_URL}</span>
<span class="tok-comment">//     username: &#36;{DB_USERNAME}</span>
<span class="tok-comment">//     password: &#36;{DB_PASSWORD}</span>
<span class="tok-comment">// app:</span>
<span class="tok-comment">//   security:</span>
<span class="tok-comment">//     jwt-secret: &#36;{JWT_SECRET}</span>

package com.labflow.config;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "app.security")
public record SecurityProperties(
    @NotBlank(message = "JWT_SECRET is required")
    @Size(min = 32, message = "JWT_SECRET must be at least 32 characters")
    String jwtSecret
) {
    <span class="tok-comment">// Override toString() so accidental logging of the record NEVER prints jwtSecret!</span>
    @Override
    public String toString() {
        return "SecurityProperties[jwtSecret=[REDACTED]]";
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — "In <code>application.yml</code> I wrote <code>jwt-secret: &#36;{JWT_SECRET:local-dev-secret}</code> and exposed <code>/actuator/env</code> so I can inspect variables quickly!"</strong> Two classic Spring Boot traps in one line! First, writing <code>:local-dev-secret</code> after the colon gives production a silent hardcoded fallback — identical to <code>|| 'dev-secret'</code> in JavaScript. Keep local dev overrides strictly in an untracked <code>application-local.yml</code> or local env, never as a default fallback in <code>application.yml</code>. Second, never expose Spring Boot Actuator endpoints like <code>/actuator/env</code> or <code>/actuator/configprops</code> to the public internet; keep them bound to an internal management port behind authentication (and keep <code>management.endpoint.env.show-values=NEVER</code>).</p></div>

<h3>6. Attacker's lens: real-world secret breaches, detection, and advanced variants</h3>
<p>Attackers rarely bother cracking AES-256 or bcrypt when developers leave keys lying in the open. Study three documented real-world incidents that reshaped how the industry handles secrets:</p>
<ul>
  <li><strong>Uber (October–November 2016; publicly disclosed November 2017 — Uber disclosure, US FTC &amp; DOJ filings):</strong> attackers used leaked credentials for an Uber engineer's GitHub account (which lacked MFA) to access a <em>private</em> GitHub repository, discovered hardcoded AWS credentials inside the source code, and used those keys to download Amazon S3 backups containing personal data of roughly 57 million riders and drivers worldwide (including driver's license numbers of ~600,000 US drivers). <em>Defense:</em> never treat a private Git repo as a vault; ban static credentials in code, enforce MFA, and use IAM roles / short-lived tokens.</li>
  <li><strong>Toyota T-Connect (December 2017 – September 2022; disclosed October 2022 — Toyota Motor Corporation official notice):</strong> a development subcontractor mistakenly uploaded part of the T-Connect source code containing a hardcoded data-server access key to a public GitHub repository, where it remained exposed for nearly five years, potentially exposing email addresses and customer management numbers of 296,019 customers. <em>Defense:</em> enforce GitHub Push Protection and pre-commit secret scanning (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a>), separate config from code, and rotate keys on a schedule.</li>
  <li><strong>CircleCI (December 2022 – January 2023; disclosed January 4, 2023 — CircleCI official incident report):</strong> malware on a CircleCI engineer's laptop stole a valid 2FA-backed SSO session token, enabling attackers to access internal systems and exfiltrate customer environment variables, tokens, and encryption keys — forcing CircleCI to instruct all customers to rotate every secret ever stored in the platform. <em>Defense:</em> replace long-lived static cloud keys in CI with short-lived OIDC federation (zero static keys stored!) and practise rapid secret rotation (<a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Lesson 9.3</a>).</li>
</ul>

<p><strong>Three advanced topics interviewers love to probe:</strong></p>
<ol>
  <li><strong>Mounted secret files (<code>/run/secrets/...</code> on RAM <code>tmpfs</code>) vs. Environment Variables (<code>process.env</code>):</strong> why do Docker Swarm and Kubernetes often prefer mounting secrets as read-only files on <code>tmpfs</code> instead of injecting them into <code>process.env</code>? Because environment variables are automatically inherited by every child process, exposed in <code>/proc/&lt;pid&gt;/environ</code>, and frequently dumped whole by crash reporters or debug middleware. By contrast, a mounted file at <code>/run/secrets/db_password</code> is not automatically inherited like <code>process.env</code> — a process must explicitly open that path (though a child process running under the same user permissions can still read it if it opens the file). Also note that while <code>tmpfs</code> keeps secrets out of regular disk files, Linux can still page <code>tmpfs</code> to swap unless swap is disabled in production.</li>
  <li><strong>Dynamic Secrets &amp; OIDC Workload Identity (zero static keys):</strong> instead of storing a permanent <code>AWS_SECRET_ACCESS_KEY</code> or a shared PostgreSQL password, modern cloud apps exchange a signed short-lived OIDC token for 15-minute AWS STS credentials (via IAM Roles), or ask HashiCorp Vault to create a brand-new PostgreSQL user on the fly that automatically expires after one hour. Even if an attacker steals that credential, it dies before they can pivot!</li>
  <li><strong>Subprocess environment leakage:</strong> even if you never commit <code>.env</code> and never expose <code>/debug/config</code>, calling <code>child_process.execFile()</code> or <code>spawn()</code> without an explicit <code>env</code> option copies <em>every single secret</em> in <code>process.env</code> into the child binary (such as ImageMagick, FFmpeg, or a third-party CLI tool).</li>
</ol>

<p><strong>How to detect and test secret leaks in your own projects (4-step verification workflow):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Scan code &amp; Git</span><span class="lz-d">Run secret scanners (<code>gitleaks</code>, <code>trufflehog</code>) locally and enable GitHub Secret Scanning / Push Protection to catch hardcoded keys before merge (see <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Probe your own HTTP</span><span class="lz-d">On your local/staging server, run <code>curl -i http://127.0.0.1:PORT/.env</code> and <code>/.git/config</code> (confirm <code>404</code>), inspect <code>/health</code>, and verify VPS env permissions (<code>ls -la</code> shows <code>-rw-------</code> / <code>600</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Automate unit tests</span><span class="lz-d">Run regression tests in CI proving missing/weak secrets fail startup, <code>SecretBox</code> / <code>toString()</code> mask values, and log redactors strip passwords and Bearer tokens.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Monitor vault audits</span><span class="lz-d">In cloud Secret Managers (AWS CloudTrail / Vault audit logs), alert on unusual read spikes, denied RBAC attempts, or secret reads from unknown IPs.</span></div>
</div>

<p><strong>Where this lesson fits in Chapter 7:</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">7.1</span><div class="lz-nbody"><div class="lz-ntitle">Where secrets live (you are here)</div><div class="lz-nsub">Separating code from secrets, 6 forbidden places, <code>.env</code> vs OS env, fail-fast validation, and Secret Manager architecture.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7.2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Leaked secrets in Git history</a></div><div class="lz-nsub">Scanning commits with <code>gitleaks</code>, why deleting a file is not enough, immediate key rotation, and rewriting history safely.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Secrets in Docker images &amp; CI logs</a></div><div class="lz-nsub">Why Dockerfile layers leak <code>ARG</code>/<code>COPY .env</code>, BuildKit <code>--mount=type=secret</code>, and masking secrets in GitHub Actions.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7.4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">What must never ship to the browser</a></div><div class="lz-nsub"><code>NEXT_PUBLIC_*</code> pitfalls and building a clean backend proxy for third-party API keys.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7.5</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-7-5-lab">Chapter 7 Lab + Project Milestone</a></div><div class="lz-nsub">Audit and harden a vulnerable multi-service app and apply secret hygiene to your capstone project.</div></div></div>
</div>

<h3>7. Lock it down with automated regression tests</h3>
<p>Security rules that live only in people's heads break the week before a release. Script <code>chay/sec-7-1-env/04-test-hoi-quy-secrets.mjs</code> uses Node's built-in <code>node:test</code> runner (zero extra packages) to prove eight concrete security guarantees automatically:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node --test chay/sec-7-1-env/04-test-hoi-quy-secrets.mjs</span>
<span class="tok-comment">// Excerpt of 8 automated regression tests covering HTTP dotfiles, fail-fast config, redaction, and rotation</span>
test('1. Hardened HTTP server blocks /.env and /.git/config with 404 while allowing /.well-known/', async () =&gt; {
  const { tmpRoot, publicDir } = setupDemoDirs();
  const server = createHardenedServer(publicDir);
  await new Promise((resolve) =&gt; server.listen(18572, '127.0.0.1', resolve));
  try {
    assert.equal((await fetch('http://127.0.0.1:18572/.env')).status, 404);
    assert.equal((await fetch('http://127.0.0.1:18572/.git/config')).status, 404);
    assert.equal((await fetch('http://127.0.0.1:18572/.well-known/.env')).status, 404);
    assert.equal((await fetch('http://127.0.0.1:18572/.well-known/acme-challenge/demo-token')).status, 200);
  } finally {
    await new Promise((resolve) =&gt; server.close(resolve));
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test('3. loadConfig fails fast when required secrets are missing (no dev fallback)', () =&gt; {
  assert.throws(
    () =&gt; loadConfig({ NODE_ENV: 'production', PORT: '8080' }),
    /ERR_CONFIG_INVALID[&#92;s&#92;S]*DATABASE_URL is required[&#92;s&#92;S]*JWT_SECRET is required/
  );
});

test('8. MiniSecretManager supports zero-downtime rotation and clean revocation', () =&gt; {
  const sm = new MiniSecretManager();
  sm.storeSecret('admin', 'prod/hmac', 'KEY_V1_00000000000000000000000000000001');
  sm.grantAccess('auth-api', 'prod/hmac');
  <span class="tok-comment">// ... signs tok1 with v1, rotates to v2, verifies both during grace window, revokes v1 ...</span>
});</code></pre>

<div class="out">✔ 1. Hardened HTTP server blocks /.env and /.git/config with 404 while allowing /.well-known/ (34.207834ms)
✔ 2. Hardened /health returns 200 without leaking DATABASE_URL or JWT_SECRET (7.59375ms)
✔ 3. loadConfig fails fast when required secrets are missing (no dev fallback) (0.453584ms)
✔ 4. loadConfig rejects weak placeholder and short secrets (0.177417ms)
✔ 5. SecretBox masks raw secret in toString, JSON.stringify, and util.inspect (0.161083ms)
✔ 6. redactSecrets strips DB passwords, Bearer tokens, and Stripe keys from logs (0.441625ms)
✔ 7. MiniSecretManager encrypts at rest and enforces least-privilege RBAC (0.770125ms)
✔ 8. MiniSecretManager supports zero-downtime rotation and clean revocation (1.377167ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 124.551666</div>

<h3>8. How teams manage secrets in production</h3>
<p>Before shipping a pull request or deploying a service at a software company, engineers check their secret handling against two tools: a <strong>"Not enough vs. Production-grade"</strong> table and a concise PR checklist.</p>

<table>
  <thead>
    <tr>
      <th>Common fix that is NOT ENOUGH</th>
      <th>Why it fails</th>
      <th>Production-grade fix</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Committing <code>.env</code> to a <strong>Private</strong> Git repo</td>
      <td>Every laptop clone, contractor, or leaked token gets every key forever</td>
      <td><code>.gitignore</code> all <code>.env*</code>; commit only <code>.env.example</code>; share dev secrets via password manager / Secret Manager</td>
    </tr>
    <tr>
      <td><code>process.env.JWT_SECRET || 'dev-secret'</code></td>
      <td>One typo in prod env silently boots the app with a publicly known key</td>
      <td>Fail-fast schema validation at startup (Zod / <code>loadConfig</code> / Spring <code>@Validated</code>) with zero fallback secrets</td>
    </tr>
    <tr>
      <td>Base64-encoding secrets in YAML/Kubernetes</td>
      <td>Base64 is <em>encoding</em>, not encryption — anyone runs <code>base64 -d</code> in one second</td>
      <td>Encrypt at rest with KMS (AES-256-GCM) or fetch from AWS Secrets Manager / Vault / External Secrets Operator</td>
    </tr>
    <tr>
      <td>Placing <code>.env</code> in project root served by static files</td>
      <td>One wrong nginx/Express static root exposes <code>GET /.env</code> as HTTP 200</td>
      <td>Serve static files only from <code>public/</code>, block dotfiles except <code>/.well-known/</code> with <code>404</code> in nginx, keep host env outside repo with <code>chmod 600</code></td>
    </tr>
    <tr>
      <td>Sharing production keys over Zalo / Slack / email</td>
      <td>Permanent unencrypted copies stay on personal devices and chat servers</td>
      <td>Use team Secret Manager (Doppler, Infisical, AWS Secrets Manager, Vault) or 1Password/Bitwarden with RBAC</td>
    </tr>
    <tr>
      <td>Spawning <code>ffmpeg</code>/CLIs with default <code>process.env</code></td>
      <td>Child binary inherits <code>DATABASE_URL</code>, <code>JWT_SECRET</code>, and cloud tokens</td>
      <td>Pass an explicit allowlist <code>env</code> (<code>PATH</code>, <code>LANG</code>, <code>TZ</code>) to every <code>execFile</code> / <code>spawn</code> call</td>
    </tr>
    <tr>
      <td>Overwriting a signing key directly during rotation</td>
      <td>Immediately invalidates all active user sessions and causes an outage</td>
      <td>Versioned dual-key window (<code>current</code> + <code>previous</code>), then revoke old version after token TTL expires</td>
    </tr>
  </tbody>
</table>

<p><strong>Production PR &amp; ops checklist (used in real engineering teams — see also <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a> and <a href="/courses/cloud-aws">Cloud Fundamentals (AWS)</a>):</strong></p>
<ol>
  <li><strong>Separate secrets per environment:</strong> dev, staging, and production NEVER share a database password, JWT secret, or S3/R2 bucket key.</li>
  <li><strong>One credential per service (least privilege):</strong> the read-only reporting worker gets a read-only DB user, not the migration superuser.</li>
  <li><strong>Zero secrets in code, logs, or URLs:</strong> PR diff contains no hardcoded keys, no secret defaults, no <code>console.log(process.env)</code>, and no <code>?api_key=</code> query parameters.</li>
  <li><strong>Fail fast on boot:</strong> removing a required secret from the environment must crash startup immediately with a clear error message naming the variable only.</li>
  <li><strong>Rotation ready before launch:</strong> every critical key has an owner, a documented rotation procedure, and supports overlapping versions (or container restart without code rebuild).</li>
  <li><strong>Automated guardrails:</strong> pre-commit/CI secret scanning is turned on so human forgetfulness cannot slip a key into Git.</li>
</ol>

<h3>9. What interviewers will ask</h3>
<ul>
  <li><strong>Q1: "Where should you store API keys and database passwords in a Node.js or Spring Boot project — and why is a <code>.env</code> file alone not enough at scale?"</strong><br>
  <em>Strong short answer:</em> "Locally we use a gitignored <code>.env</code> file plus a committed <code>.env.example</code> and fail-fast startup validation (never hardcoded fallbacks). In production, secrets are injected at runtime via environment variables, RAM-mounted secret files (<code>/run/secrets/</code>), or a Secret Manager like AWS Secrets Manager or HashiCorp Vault. Plain <code>.env</code> files don't scale because they lack audit logs, RBAC per service, encryption at rest, and smooth zero-downtime key rotation."</li>
  <li><strong>Q2: "A developer asks why Kubernetes or Docker Swarm often mounts secrets as files in <code>/run/secrets/</code> instead of environment variables. How do you explain the difference?"</strong><br>
  <em>Strong short answer:</em> "Environment variables are inherited automatically by every child process spawned by the app, appear in <code>/proc/&lt;pid&gt;/environ</code> on Linux, and frequently leak when crash handlers or debug routes dump <code>process.env</code>. Mounted secret files sit on an in-memory <code>tmpfs</code> filesystem (not persisted as regular disk files, though swap should be disabled in production), can be restricted with strict POSIX permissions, and are not automatically inherited like <code>process.env</code> — though any process with the same user permissions can still read the file if it explicitly opens that path."</li>
  <li><strong>Q3: "How do you rotate a JWT or webhook signing secret in production without immediately logging out every active user?"</strong><br>
  <em>Strong short answer:</em> "Use versioned overlapping keys (<code>current</code> and <code>previous</code>, often paired with a <code>kid</code> key ID). First publish the new key <code>v2</code> as <code>current</code> while keeping <code>v1</code> in the verification list so existing tokens keep validating while new tokens sign with <code>v2</code>. After the maximum token lifetime elapses (or immediately if <code>v1</code> was actively compromised), revoke <code>v1</code>."</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all four local demos:</strong> execute <code>node chay/sec-7-1-env/01-lo-bi-mat-va-chan.mjs</code>, <code>02-env-validation-va-node-load.mjs</code>, <code>03-mini-secret-manager.mjs</code>, and <code>node --test chay/sec-7-1-env/04-test-hoi-quy-secrets.mjs</code>. Read each output line and verify how the vulnerable and hardened phases differ.</li>
    <li><strong>Implement subprocess secret isolation:</strong> open <code>chay/sec-7-1-env/02-env-validation-va-node-load.mjs</code> and find the <code>// TODO (Bai tap Thuc hanh)</code> marker on <code>buildSafeChildEnv(baseEnv, allowedKeys)</code>. Implement it so it builds a clean null-prototype object containing <em>only</em> keys present in <code>allowedKeys</code> (default <code>['PATH', 'LANG', 'TZ']</code>) whose value in <code>baseEnv</code> is a defined string — stripping <code>DATABASE_URL</code>, <code>JWT_SECRET</code>, and any other secret automatically!</li>
    <li><strong>Lock it down with Test #9:</strong> import <code>buildSafeChildEnv</code> in <code>chay/sec-7-1-env/04-test-hoi-quy-secrets.mjs</code> and add Test #9 asserting that calling <code>buildSafeChildEnv({ PATH: '/usr/bin', TZ: 'UTC', DATABASE_URL: 'postgres://...', JWT_SECRET: 'top-secret' })</code> keeps <code>PATH</code> and <code>TZ</code> while returning <code>undefined</code> for <code>DATABASE_URL</code> and <code>JWT_SECRET</code>.</li>
    <li><strong>Audit one of your own repos:</strong> check that <code>.gitignore</code> blocks <code>.env</code> and <code>.env.*</code> (allowing <code>!.env.example</code>), search your codebase for risky <code>|| '</code> fallbacks next to <code>SECRET</code>/<code>KEY</code>/<code>PASSWORD</code>, and on macOS/Linux verify your local <code>.env</code> permission with <code>chmod 600 .env</code>.</li>
  </ol>
  <p><strong>Done when:</strong> running <code>node --test chay/sec-7-1-env/04-test-hoi-quy-secrets.mjs</code> prints <code>tests 9</code>, <code>pass 9</code>, <code>fail 0</code>, and your own project passes the <code>.gitignore</code> and fallback-secret check.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Secret</span><span class="v">Any credential, password, API key, signing secret, or private key that grants access, proves identity, or incurs cost if exposed.</span></div>
  <div class="kv"><span class="k">Environment Variable</span><span class="v">A runtime key-value pair injected into process memory by the OS, shell, container runtime, or orchestrator (<code>process.env</code> / <code>System.getenv</code>).</span></div>
  <div class="kv"><span class="k">.env &amp; .env.example</span><span class="v"><code>.env</code> holds local dev values and is always gitignored; <code>.env.example</code> is committed with dummy placeholders documenting required keys.</span></div>
  <div class="kv"><span class="k">Fail-Fast Config Validation</span><span class="v">Validating every required secret at application startup and aborting immediately if any key is missing, too short, or a weak placeholder.</span></div>
  <div class="kv"><span class="k">Secret Manager</span><span class="v">A centralized vault (AWS Secrets Manager, HashiCorp Vault, GCP Secret Manager, Doppler, Infisical) offering encryption at rest, RBAC, audit logs, and rotation.</span></div>
  <div class="kv"><span class="k">Secret Zero</span><span class="v">The bootstrap challenge of how an app authenticates to a Secret Manager without hardcoding a master password — solved via IAM roles / OIDC workload identity.</span></div>
  <div class="kv"><span class="k">Zero-Downtime Rotation</span><span class="v">Replacing a secret safely using overlapping key versions (<code>current</code> + <code>previous</code>) before revoking the old key.</span></div>
  <div class="kv"><span class="k">tmpfs Mounted Secret</span><span class="v">A secret mounted into a container as a read-only memory-backed file (e.g., <code>/run/secrets/db_pass</code>; note that <code>tmpfs</code> can still be paged to swap unless swap is disabled). Unlike environment variables, it is not automatically inherited like <code>process.env</code>, though a process with the same user permissions can still read it if it opens that exact path.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Apply the Open-Source Test:</strong> code and secrets must be cleanly separated so making a repository public would never leak a single password, API key, or signing secret.</li>
  <li><strong>Respect the six forbidden zones:</strong> never put secrets in Git (even private repos), web roots, browser bundles (<code>NEXT_PUBLIC_*</code>), Docker layers/CI logs, app logs/URLs/debug routes, or chat messages.</li>
  <li><strong>Use <code>.env</code> properly:</strong> keep <code>.env</code> out of Git, commit <code>.env.example</code>, rely on OS env winning over <code>.env</code>, and use Node.js built-in <code>--env-file</code> / <code>process.loadEnvFile()</code> when convenient locally.</li>
  <li><strong>Never write fallback secrets:</strong> ban <code>process.env.JWT_SECRET || 'dev-secret'</code> and <code>&#36;{JWT_SECRET:default}</code>; fail fast at startup and mask secrets in <code>toString()</code> / <code>toJSON()</code> / log redactors.</li>
  <li><strong>Graduate to a Secret Manager as you scale:</strong> encrypt secrets at rest (AES-256-GCM / KMS), enforce least-privilege RBAC per service, keep clean audit logs, and support versioned zero-downtime key rotation.</li>
  <li><strong>Protect runtime boundaries too:</strong> block dotfiles (except <code>/.well-known/</code>) with <code>404</code> in nginx/Express, keep <code>/health</code> secret-free, and strip secrets via an allowlist <code>env</code> before spawning child processes.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Secrets Management Cheat Sheet</span><span class="lc-sub">The authoritative reference covering secret lifecycle, storage encryption, CI/CD, containers, and cloud Secret Managers.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Official 2025 edition mapping secret mismanagement across A02:2025 Security Misconfiguration, A04:2025 Cryptographic Failures, and A07:2025 Authentication Failures.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/798.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-798: Use of Hard-coded Credentials</span><span class="lc-sub">Formal vulnerability classification, real-world failure modes, and mitigations for embedded passwords and API keys.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — III. Config</span><span class="lc-sub">The classic architectural guideline defining strict separation of code from config and the Open-Source Test.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/cli.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js CLI Documentation (--env-file)</span><span class="lc-sub">Official reference for Node's built-in <code>--env-file</code> and <code>--env-file-if-exists</code> flags and precedence behavior.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-boot/reference/features/external-config.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Boot Reference — Externalized Configuration</span><span class="lc-sub">Official guide to property source precedence, <code>@ConfigurationProperties</code> validation, and <code>configtree:</code> mounted secrets.</span></span>
</a>
<a class="link-card" href="/courses/deploy-vps" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">Course: Deploy lên VPS</span><span class="lc-sub">Hands-on Linux VPS deployment covering systemd/Docker env files, file permissions, and nginx hardening.</span></span>
</a>
<a class="link-card" href="/courses/devsecops" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Course: DevSecOps: Security in CI/CD</span><span class="lc-sub">Automating secret scanning, OIDC cloud authentication, and security gates across your delivery pipeline.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.1 · Bí mật và cấu hình</span>
<h2>Bí mật không phải mã nguồn — đặt chúng ở đâu cho an toàn, và tuyệt đối không được để ở đâu</h2>
<p class="lead">Mọi ứng dụng web chạy thật đều cần những giá trị nhạy cảm để hoạt động: mật khẩu kết nối PostgreSQL, mật khẩu Redis, khoá ký JWT, khoá Cloudflare R2, hay mã bí mật cổng thanh toán. Chỗ bạn cất những giá trị đó quyết định liệu một cú gõ nhầm có dâng trọn cơ sở dữ liệu và hoá đơn cloud cho kẻ xấu hay không. Bí mật bị viết cứng (hardcode) hoặc cất sai chỗ nằm ngay giao điểm của <strong>CWE-798</strong> (dùng thông tin đăng nhập viết cứng), <strong>CWE-522</strong> (thông tin xác thực bảo vệ không đủ), <strong>CWE-200</strong> (lộ thông tin nhạy cảm), và <strong>CWE-532</strong> (ghi thông tin nhạy cảm vào tệp log) — ánh xạ trong <strong>OWASP Top 10:2025</strong> sang <strong>A02:2025 Security Misconfiguration</strong> (cấu hình bảo mật sai — trước là <strong>A05:2021</strong>), <strong>A04:2025 Cryptographic Failures</strong> (lỗi mật mã — trước là <strong>A02:2021</strong>), và <strong>A07:2025 Authentication Failures</strong> (lỗi xác thực — giữ nguyên vị trí <strong>A07:2021</strong>). Trong bài này, bạn sẽ học từ con số 0 cách tách bạch bí mật khỏi mã nguồn, nắm 6 cấm địa tuyệt đối không được để bí mật, dùng đúng tệp <code>.env</code> và biến môi trường kèm kiểm tra thất bại sớm (fail-fast), tự tay xây một Mini Secret Manager mã hoá AES-256-GCM có xoay khoá không gián đoạn, áp chuẩn này vào Express và Spring Boot, và khoá chặt bằng 8 test hồi quy tự động.</p>

<div class="callout warn"><strong>Luật đạo đức trước khi chạy demo:</strong> mọi thí nghiệm lộ bí mật trong bài này (gọi <code>/.env</code> và <code>/debug/config</code>, kiểm thứ tự ưu tiên biến môi trường, thử mã hoá và xoay khoá) chỉ chạy hoàn toàn trên script Node.js cục bộ và máy chủ thử gắn địa chỉ <code>127.0.0.1</code> trên chính máy bạn, dùng toàn bộ khoá GIẢ. Tuyệt đối không tự ý dò <code>/.env</code>, <code>/.git/config</code> hay đường dẫn debug trên web trường, VPS bạn học hay bất kỳ máy chủ thật nào khi chưa có văn bản cho phép.</div>

<h3>1. Bí mật (Secret) khác gì cấu hình thường — và vì sao không được nhét vào code? (Học từ con số 0)</h3>
<p>Bắt đầu bằng một hình ảnh đời thường. Giả sử bạn mở một quán cà phê. Trước cửa kính, bạn dán tờ giấy ghi <em>"Mở cửa 07:00 – 22:00, sức chứa 40 chỗ"</em>. Đó là <strong>cấu hình thường (ordinary configuration)</strong>: nó thay đổi theo từng chi nhánh, và khách đi ngang chụp ảnh lại cũng chẳng sao cả. Bây giờ so nó với <strong>mật mã 6 số của két sắt tiền mặt</strong> trong phòng kho. Cả giờ mở cửa lẫn mã két sắt đều là những chuỗi ký tự ngắn — nhưng không ai dán mã két sắt lên cửa kính, in lên hoá đơn đưa khách, hay nhắn vào nhóm chat nhân viên.</p>

<p>Trong lập trình backend, ranh giới y hệt như vậy tách đôi <strong>cấu hình công khai (non-sensitive config)</strong> với <strong>bí mật (secrets)</strong>:</p>
<table>
  <thead>
    <tr>
      <th>Phân loại</th>
      <th>Bản chất</th>
      <th>Ví dụ trên stack Node.js / Next.js / Spring</th>
      <th>Có được commit lên Git không?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Cấu hình thường</strong> (không nhạy cảm)</td>
      <td>Thông số thay đổi giữa máy cá nhân / staging / production, người ngoài thấy cũng không chiếm được quyền gì</td>
      <td><code>PORT=3000</code>, <code>NODE_ENV=production</code>, <code>LOG_LEVEL=info</code>, <code>CORS_ORIGIN=https://app.example</code>, <code>UPLOAD_MAX_MB=10</code></td>
      <td>Giá trị mặc định hoặc tệp mẫu (<code>.env.example</code>) thì được; giá trị theo từng môi trường vẫn nên truyền qua biến môi trường</td>
    </tr>
    <tr>
      <td><strong>Bí mật</strong> (Secrets — khoá &amp; thông tin xác thực)</td>
      <td>Bất kỳ thứ gì cho quyền truy cập, chứng minh danh tính, ký/giải mã dữ liệu, hoặc làm bạn tốn tiền cloud nếu bị chép</td>
      <td>Mật khẩu trong <code>DATABASE_URL</code>, <code>REDIS_PASSWORD</code>, <code>JWT_SECRET</code>, <code>R2_SECRET_ACCESS_KEY</code>, <code>STRIPE_SECRET_KEY</code>, <code>SMTP_PASS</code>, OAuth client secret, khoá riêng TLS</td>
      <td><strong>TUYỆT ĐỐI KHÔNG</strong> — kể cả trong kho Git để chế độ Private</td>
    </tr>
  </tbody>
</table>

<p>Để tự kiểm tra xem dự án của mình đã tách sạch mã nguồn với bí mật chưa, hãy dùng <strong>Phép thử Mở mã nguồn (Open-Source Test)</strong> nổi tiếng trong bộ nguyên tắc <em>The Twelve-Factor App (mục III. Config)</em>: <strong>nếu ngay giây phút này bạn bấm nút "Make Repository Public" trên GitHub, liệu có mật khẩu, khoá API, tài khoản CSDL hay khoá ký nào bị lộ không?</strong> Nếu câu trả lời là "có" — hoặc chỉ cần bạn ngập ngừng "chắc phải kiểm lại vài commit cũ" — nghĩa là mã nguồn và bí mật của bạn vẫn đang dính chặt vào nhau đầy nguy hiểm.</p>

<p><strong>Vì sao lỗi này xảy ra liên tục ở đồ án nhóm SWP391, kỳ OJT thực tập, và VPS sinh viên tự dựng?</strong> Bởi vì lúc còn 2 tiếng tới hạn nộp bài, dán thẳng mật khẩu PostgreSQL vào <code>prisma.ts</code>, gửi tệp <code>.env</code> qua Messenger cho bạn trong nhóm, hay nhét khoá API vào frontend Next.js cho "chạy kịp demo" cảm giác nhanh hơn gấp mười lần. Nhưng mỗi đường tắt đó đều để lại các bản sao của chìa khoá rải rác ở những nơi bạn không thể thu hồi được nữa.</p>

<div class="note-ct"><strong>Hai bài học từ một dự án sinh viên thật đang chạy production:</strong> ngày 02/07/2026, tính năng chọn ảnh GIF trên một web sinh viên thật bị chập chờn rồi chết hẳn với mã lỗi 403 vì phía trình duyệt gọi thẳng tới GIPHY bằng biến <code>NEXT_PUBLIC_GIPHY_API_KEY</code> (bị đóng cứng vào gói JavaScript lúc build), và khi biến này bị thiếu lúc build thì app tự lùi về khoá public beta cũ của GIPHY vốn đã bị thu hồi. Đội đã sửa bằng cách cho trình duyệt gọi qua một proxy backend (<code>/api/v1/gifs</code>), giữ khoá API hoàn toàn ở máy chủ dưới dạng biến môi trường lúc chạy (runtime env), cache lại phản hồi, và khi cần xoay khoá chỉ việc khởi động lại container mà không phải build lại (chúng ta sẽ mổ xẻ sâu biên giới trình duyệt ở <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Bài 7.4</a>). Ngoài ra, ngày 15/11/2026, lúc rà soát mã của chính backend này còn phát hiện route nội bộ (<code>/role</code>) so sánh bí mật máy chủ <code>X-Internal-Token</code> bằng dấu <code>===</code> thường thay vì <code>crypto.timingSafeEqual</code> (có thể làm lộ dần khoá qua thời gian phản hồi) — nhắc ta rằng giữ bí mật ở server mới là bước một, xử lý nó cẩn thận trong code là bước hai.</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-7-1-env-a1.webp" alt="So sánh rải bí mật không an toàn với tách bạch sạch giữa mã nguồn và bí mật: bên trái, chìa khoá vàng gắn trong tệp mã nguồn, cửa sổ trình duyệt, bong bóng chat và thư mục công khai bị kẻ xấu dễ dàng lấy mất; bên phải, mã nguồn hoàn toàn sạch không chứa khoá còn két sắt khoá chặt chỉ bơm khoá vào máy chủ backend lúc chạy."></p>
<p><em>Hình trên:</em> mô hình tư duy cốt lõi của Chương 7. Bên trái, rải chìa khoá vào tệp mã nguồn, thư mục web công khai, gói trình duyệt và tin nhắn chat khiến kẻ xấu thu gom dễ dàng. Bên phải, mã nguồn hoàn toàn sạch không dính khoá, còn két sắt chỉ bơm bí mật thẳng vào bộ nhớ máy chủ backend lúc chạy.</p>

<h3>2. Bản đồ cấm địa: 6 chỗ bí mật TUYỆT ĐỐI không được ở</h3>
<p>Trước khi học bí mật <em>nên</em> đặt ở đâu, hãy thuộc lòng 6 nơi bí mật <strong>tuyệt đối không bao giờ được xuất hiện</strong>. Cả 6 lỗi này đều đang diễn ra hằng ngày ngoài thực tế:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Viết cứng (hardcode) trong mã nguồn hoặc commit vào Git (kể cả repo Private)</div><div class="lz-nsub">Tệp code (<code>.ts</code>, <code>.java</code>, <code>application.yml</code>) và tệp <code>.env</code> đã commit sẽ nằm mãi trong lịch sử Git, bản fork, bộ đệm CI và máy tính của mọi thành viên (xem <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nằm trong thư mục web công khai hoặc bị static middleware / nginx phục vụ</div><div class="lz-nsub">Nếu nginx hoặc Express trỏ nhầm thư mục tĩnh ra gốc dự án thay vì thư mục <code>public/</code> riêng, bot tự động quét <code>GET /.env</code> hay <code>GET /.git/config</code> sẽ tải sạch mọi mật khẩu chỉ trong vài giây.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Gói mã frontend và biến môi trường có tiền tố lộ ra trình duyệt</div><div class="lz-nsub">Mọi biến mang tiền tố <code>NEXT_PUBLIC_*</code> hoặc <code>VITE_*</code> đều bị nhúng thẳng vào tệp JavaScript công khai tải về máy mọi người truy cập (chi tiết ở <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Bài 7.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tầng ảnh Docker (ENV / ARG / COPY .env) và nhật ký CI/CD</div><div class="lz-nsub">Dù bạn chạy <code>rm .env</code> ở dòng sau trong Dockerfile, tầng ảnh (layer) phía trước vẫn lưu nguyên tệp đó mãi mãi; in biến môi trường ra log CI làm lộ khoá cho bất kỳ ai có quyền xem repo (xem <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Bài 7.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Log ứng dụng, đường dẫn debug/báo lỗi, và tham số trên URL (query string)</div><div class="lz-nsub"><code>GET /api?api_key=sk_...</code> lọt thẳng vào access log của nginx, lịch sử trình duyệt và header <code>Referer</code> (<a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Bài 5.4</a>); in <code>process.env</code> ở <code>/debug/config</code> hay stack trace là tự nộp khoá cho người lạ (xem <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Bài 9.1</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Nhắn trần qua ứng dụng chat, email, phiếu việc và prompt công cụ ngoài</div><div class="lz-nsub">Dán tệp <code>.env</code> production vào Zalo, Messenger, Discord, Slack hay Jira tạo ra bản sao vĩnh viễn tìm lại được dù nhân sự đã nghỉ việc hay máy bị mất.</div></div></div>
</div>

<p><strong>Kiểm nhanh hai tình huống "Nếu… thì sao?":</strong></p>
<ul>
  <li><strong>Nếu mình lỡ commit tệp <code>.env</code> rồi xoá ngay ở commit tiếp theo thì sao?</strong> Bí mật <em>vẫn nằm nguyên ở commit trước đó</em> trong thư mục <code>.git/objects</code>! Bất kỳ ai clone repo chỉ cần chạy <code>git log -p</code> là đọc được mật khẩu ngay lập tức. Bạn phải coi khoá đó đã lộ, <strong>xoay khoá (rotate) ngay lập tức</strong>, rồi mới dọn lịch sử (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a>).</li>
  <li><strong>Nếu code mình không commit <code>.env</code>, nhưng bị dính lỗi đi ngược thư mục (path traversal) hoặc XXE thì sao?</strong> Nhớ lại <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Bài 1.3</a> và <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Bài 6.3</a>: mục tiêu đầu tiên kẻ tấn công nhắm tới khi có path traversal (<code>../../.env</code>) hay XXE (<code>file:///app/.env</code>) chính là tệp <code>.env</code> nằm ngay cạnh mã nguồn! Phòng thủ nhiều lớp nghĩa là tách tệp tĩnh khỏi thư mục gốc, khoá quyền tệp trên hệ điều hành, và tiến tới không để tệp <code>.env</code> nằm trên đĩa ở môi trường production.</li>
</ul>

<p><strong>Nhìn tận mắt 2 lỗi lộ bí mật lúc chạy — và bản đã vá — ngay trên <code>127.0.0.1:18571</code>.</strong> Chương trình <code>chay/sec-7-1-env/01-lo-bi-mat-va-chan.mjs</code> dựng một server cố ý có lỗ (phục vụ tệp tĩnh từ gốc dự án và để quên đường dẫn <code>/debug/config</code>), tự gọi tấn công cục bộ, rồi dựng bản đã vá chỉ phục vụ thư mục <code>public/</code> tách biệt, chặn tệp dấu chấm (dotfiles: <code>/.env</code>, <code>/.git/config</code>, kể cả dotfile lồng bên trong như <code>/.well-known/.env</code>) bằng HTTP <code>404</code> nhưng chủ động mở ngoại lệ tiền tố <code>/.well-known/</code> cho Let's Encrypt/certbot, bỏ <code>/debug/config</code>, trả <code>/health</code> sạch và che bí mật trước khi ghi log:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node chay/sec-7-1-env/01-lo-bi-mat-va-chan.mjs</span>
<span class="tok-comment">// Trích đoạn: hàm che bí mật trước khi ghi log + máy chủ đã vá</span>
export function redactSecrets(input) {
  const text = typeof input === 'string' ? input : JSON.stringify(input);
  return text
    .replace(/(postgres(?:ql)?:&#92;/&#92;/[^:&#92;s"']+:)(?:[^@&#92;s"']+)(@)/gi, '&#36;1[REDACTED]&#36;2')
    .replace(/(Bearer&#92;s+)[A-Za-z0-9._-]+/gi, '&#36;1[REDACTED]')
    .replace(/("(?:JWT_SECRET|STRIPE_SECRET_KEY|API_KEY|PASSWORD|SECRET|TOKEN)[^"]*"&#92;s*:&#92;s*")[^"]+(")/gi, '&#36;1[REDACTED]&#36;2')
    .replace(/(sk_(?:live|test)_[A-Za-z0-9_]+)/g, '[REDACTED_STRIPE_KEY]');
}

export function createHardenedServer(publicDir) {
  return http.createServer((req, res) =&gt; {
    const urlPath = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT}&#96;).pathname;

    <span class="tok-comment">// 1. Chặn mọi đoạn đường dẫn bắt đầu bằng dấu chấm (/.env, /.git/config, /.well-known/.env) bằng 404</span>
    <span class="tok-comment">//    TRỪ tiền tố chuẩn /.well-known/ (dùng cho Let's Encrypt/certbot gia hạn chứng chỉ TLS)</span>
    const segments = urlPath.split('/').filter(Boolean);
    const hasBlockedDotSegment = segments.some(
      (seg, idx) =&gt; seg.startsWith('.') &amp;&amp; !(idx === 0 &amp;&amp; seg === '.well-known')
    );
    if (hasBlockedDotSegment) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Not Found' }));
      return;
    }

    <span class="tok-comment">// 2. /health chỉ trả trạng thái tối thiểu — TUYỆT ĐỐI không dump process.env</span>
    if (urlPath === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', nodeEnv: simulatedEnv.NODE_ENV, service: 'labflow-api' }));
      return;
    }

    <span class="tok-comment">// 3. Chỉ phục vụ tệp tĩnh nằm gọn trong thư mục public/ riêng (không bao giờ chứa .env)</span>
    const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^&#92;/+/, '');
    const filePath = path.resolve(publicDir, rel);
    if (filePath.startsWith(publicDir + path.sep) &amp;&amp; fs.existsSync(filePath) &amp;&amp; fs.statSync(filePath).isFile()) {
      const contentType = filePath.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8';
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(fs.readFileSync(filePath, 'utf8'));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  });
}</code></pre>

<div class="out">=== PHASE A: VULNERABLE SERVER (serves project root + /debug/config) ===
  GET /.env -&gt; HTTP 200
    body: NODE_ENV=production | PORT=18571 | DATABASE_URL=postgres://labflow:FAKE_DB_PASS_2026_DEMO@127.0.0.1:5432/labflow | JWT_SECRET=FAKE_JWT_SIGNING_SECRET_64_CHARS_FOR_LOCAL_LAB_DEMO_ONLY_998877 | STRIPE_SECRET_KEY=sk_test_FAKE_DEMO_KEY_NOT_REAL_000111222
  GET /debug/config -&gt; HTTP 200
    body: {"status":"ok","env":{"NODE_ENV":"production","PORT":"18571","DATABASE_URL":"postgres://labflow:FAKE_DB_PASS_2026_DEMO@127.0.0.1:5432/labflow","JWT_SECRET":"FAKE_JWT_SIGNING_SECRET_64_CHARS_FOR_LOCAL_LAB_DEMO_ONLY_998877","STRIPE_SECRET_KEY":"sk_test_FAKE_DEMO_KEY_NOT_REAL_000111222"}}

=== PHASE B: HARDENED SERVER (public/ only, dotfiles blocked except /.well-known/, clean /health) ===
  GET /.env -&gt; HTTP 404
    body: {"error":"Not Found"}
  GET /.git/config -&gt; HTTP 404
    body: {"error":"Not Found"}
  GET /.well-known/acme-challenge/demo-token -&gt; HTTP 200
    body: acme-http01-challenge-ok
  GET /debug/config -&gt; HTTP 404
    body: {"error":"Not Found"}
  GET /health -&gt; HTTP 200
    body: {"status":"ok","nodeEnv":"production","service":"labflow-api"}
  GET /index.html -&gt; HTTP 200
    body: &lt;h1&gt;LabFlow Public Home&lt;/h1&gt;

=== PHASE C: LOG REDACTION CHECK ===
  raw_has_password=true
  redacted={"msg":"DB connection failed","url":"postgres://labflow:[REDACTED]@127.0.0.1:5432/labflow","authHeader":"Bearer [REDACTED]","STRIPE_SECRET_KEY":"[REDACTED]"}</div>

<p>Chú ý hai chi tiết bảo mật thực chiến ở Phase B: thứ nhất, khi bot quét gọi <code>/.env</code> hay <code>/.git/config</code>, máy chủ đã vá trả về <code>404 Not Found</code> chứ không trả <code>403 Forbidden</code> — trả <code>403</code> vô tình xác nhận với kẻ tấn công rằng tệp đó <em>có tồn tại trên đĩa</em>, còn <code>404</code> không lộ manh mối nào. Thứ hai, chúng ta chừa ngoại lệ cho tiền tố đầu <code>/.well-known/</code> (nhưng vẫn chặn dotfile lồng bên trong như <code>/.well-known/.env</code>) để xác thực webroot của Let's Encrypt/certbot tại <code>/.well-known/acme-challenge/</code> gia hạn chứng chỉ TLS bình thường.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Kho GitHub của nhóm em để Private rồi, nên commit luôn tệp <code>.env</code> cho mấy bạn làm SWP391 kéo về chạy cho tiện!"</strong> Một kho Git riêng tư (private repository) <strong>không phải</strong> két sắt giữ bí mật. Mỗi bạn bấm <code>git clone</code> là có ngay một bản sao trần chứa mật khẩu trên laptop cá nhân; một thực tập sinh rời dự án vẫn giữ nguyên khoá cũ; chỉ cần một tài khoản/token GitHub của kỹ sư bị lộ, không có MFA là toàn bộ khoá trong repo bị hốt sạch (đó chính là nguyên nhân vụ Uber 2016 ở Mục 6); và chỉ một cú bấm nhầm chuyển repo sang Public để khoe CV là toàn bộ lịch sử bị phơi bày. Luôn đưa <code>.env</code> vào <code>.gitignore</code> và chỉ commit <code>.env.example</code> không có khoá thật.</p></div>

<h3>3. Tệp .env và Biến môi trường (Environment Variables) — dùng thế nào cho đúng chuẩn</h3>
<p>Nhiều người mới học đánh đồng <strong>tệp <code>.env</code></strong> với <strong>biến môi trường (Environment Variable)</strong> thành một. Hãy tách rạch ròi hai khái niệm này từ con số 0:</p>
<ul>
  <li><strong>Biến môi trường (Environment Variable — cấp hệ điều hành):</strong> một cặp khoá–giá trị nằm trong <strong>bộ nhớ tiến trình (RAM)</strong> do hệ điều hành (hoặc tiến trình cha như terminal shell, <code>systemd</code>, Docker, Kubernetes) nạp vào lúc khởi chạy chương trình Node.js hoặc Java của bạn. Trong Node.js bạn đọc bằng <code>process.env.DATABASE_URL</code>; trong Java đọc bằng <code>System.getenv("DATABASE_URL")</code>. Trên server hoàn toàn có thể <em>không tồn tại bất kỳ tệp <code>.env</code> nào trên đĩa</em>!</li>
  <li><strong>Tệp <code>.env</code> (tệp tiện ích lúc lập trình trên máy):</strong> một tệp văn bản thường nằm trên ổ đĩa chứa các dòng dạng <code>PORT=3000</code>, <code>DATABASE_URL=...</code>. Sáng nào mở máy làm việc cũng gõ mười lệnh <code>export KEY=VALUE</code> thì rất mệt, nên công cụ đọc tệp <code>.env</code> rồi chép từng cặp vào <code>process.env</code> lúc chương trình khởi động.</li>
</ul>

<p><strong>Hỗ trợ tích hợp sẵn trong Node.js (không cần cài gói npm):</strong> từ <strong>Node.js v20.6.0</strong>, Node có sẵn cờ <code>node --env-file=.env server.mjs</code> (và <code>--env-file-if-exists=.env</code> từ <strong>v22.9.0</strong>). Từ <strong>Node.js v20.12.0</strong> (và <strong>v21.7.0</strong>), bạn còn gọi thẳng được hàm <code>process.loadEnvFile()</code> trong JavaScript! Điểm cực kỳ quan trọng: cả bộ nạp sẵn của Node lẫn thư viện <code>dotenv</code> đều tuân theo một quy tắc vàng — <strong>biến môi trường thật của hệ điều hành luôn THẮNG giá trị trong tệp <code>.env</code></strong> (trừ khi bạn cố tình bật cờ ghi đè). Nhờ vậy, máy cá nhân dùng tệp <code>.env</code> cục bộ còn khi đưa lên Docker/VPS production, hạ tầng bơm biến môi trường thật vào mà không cần sửa một dòng code nào.</p>

<p>Ngay ngày đầu tạo dự án, luôn commit sẵn cặp đôi <code>.gitignore</code> (chặn bí mật lọt vào Git) và <code>.env.example</code> (tài liệu sống cho cả nhóm):</p>

<pre><code class="language-bash"><span class="tok-comment"># .gitignore (commit lên Git)</span>
.env
.env.*
!.env.example

<span class="tok-comment"># .env.example (commit lên Git — CHỈ chứa chuỗi giả mẫu, TUYỆT ĐỐI không có khoá thật!)</span>
NODE_ENV=development
PORT=3000
DATABASE_URL=postgres://user:change-me-locally@127.0.0.1:5432/labflow_dev
JWT_SECRET=generate-with-openssl-rand-hex-32-min-32-chars
STRIPE_SECRET_KEY=sk_test_replace_with_your_own_sandbox_key</code></pre>

<p>Hãy nhớ nằm lòng <strong>thứ tự thắng thật lúc chạy (Runtime Precedence Stack)</strong> từ ưu tiên cao nhất (trên cùng) xuống thấp nhất (dưới cùng): <strong>biến OS &gt; tệp env được nạp &gt; mặc định trong code</strong>:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Biến OS / Runtime</span><span class="lz-v"><strong>Ưu tiên cao nhất (luôn thắng):</strong> biến đã có sẵn trong bộ nhớ tiến trình do shell, <code>systemd</code> (vd <code>EnvironmentFile=/etc/labflow/app.env</code>), Docker (<code>-e</code> / <code>env_file</code>), Kubernetes hoặc Secret Manager bơm vào lúc khởi chạy. Khi Node chạy <code>--env-file</code> hay <code>process.loadEnvFile()</code> (hoặc <code>dotenv</code>), các biến đã có trong <code>process.env</code> mặc định sẽ <strong>không bị ghi đè</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Tệp env được nạp</span><span class="lz-v"><strong>Ưu tiên giữa (chỉ có tác dụng khi bạn chủ động nạp):</strong> tệp env mà bạn truyền cho Node/<code>dotenv</code> trên máy đó — ví dụ tệp <code>.env</code> cục bộ trên laptop (đã đưa vào <code>.gitignore</code>), hoặc tệp khoá trên VPS đặt ngoài repo (<code>/etc/labflow/app.env</code>, <code>chmod 600</code>). Lưu ý: tệp trên VPS không tự động "thắng" tệp <code>.env</code> máy dev — đơn giản là chúng nằm ở hai máy khác nhau, và bạn chủ động chọn nạp tệp nào (hoặc để <code>systemd</code> nạp thành Tầng 1).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Mặc định trong code</span><span class="lz-v"><strong>Ưu tiên thấp nhất (CHỈ cho cấu hình thường):</strong> giá trị mặc định trong code như <code>PORT = 3000</code> hay <code>LOG_LEVEL = 'info'</code>. <strong>TUYỆT ĐỐI KHÔNG</strong> viết giá trị mặc định dự phòng cho mật khẩu, token hay khoá ký!</span></div>
</div>

<p><strong>Còn <code>.env.example</code> nằm ở đâu?</strong> <em>Nằm ngoài chồng tầng này!</em> Ứng dụng <strong>không bao giờ nạp <code>.env.example</code> lúc chạy</strong> — nó thuần tuý là tệp tài liệu mẫu commit trong Git để đồng đội và CI biết cần khai báo những tên biến nào vào tệp <code>.env</code> riêng hoặc môi trường production. Ví dụ cụ thể: nếu shell đặt <code>PORT=8080</code>, tệp <code>.env</code> được nạp ghi <code>PORT=4000</code>, còn code đặt mặc định <code>3000</code>, thì app nhận <code>8080</code> (<code>biến OS &gt; tệp env được nạp &gt; mặc định trong code</code>).</p>

<p><strong>Kiểm tra thất bại sớm lúc khởi động (Fail-Fast Config Validation) + Che bí mật trong bộ nhớ:</strong> chuyện gì xảy ra nếu lên VPS bạn gõ nhầm tên biến thành <code>JWT_SECRECT</code> (dư một chữ C)? Nếu trong code bạn viết <code>const secret = process.env.JWT_SECRET || 'dev-secret'</code>, máy chủ vẫn khởi động êm ru không một dòng báo lỗi rồi bắt đầu ký toàn bộ phiên đăng nhập thật bằng chuỗi <code>'dev-secret'</code> — ai cũng tự ký giả token admin được (<a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Bài 4.3</a>)! Thay vào đó, hãy kiểm tra toàn bộ biến môi trường bắt buộc ở một tệp <code>config.mjs</code> duy nhất lúc bật server và <strong>dừng ngay lập tức (fail fast)</strong> nếu thiếu bất kỳ bí mật nào, độ dài dưới 32 ký tự, hoặc trùng chuỗi mẫu yếu.</p>

<p><strong>Giải thích nhanh cú pháp JavaScript dùng trong Demo 2:</strong> lớp <code>SecretBox</code> dưới đây dùng 3 tính năng chuẩn của JavaScript/Node.js để lỡ tay gọi <code>console.log(config)</code> hay <code>JSON.stringify(config)</code> cũng không làm lộ khoá:</p>
<ul>
  <li><code>#value</code> — <strong>trường riêng tư (private class field)</strong>: code bên ngoài không đọc thẳng được <code>box.#value</code> và <code>Object.keys(box)</code> cũng không thấy; chỗ nào thật sự cần ký token hay nối CSDL phải gọi tường minh <code>box.reveal()</code>.</li>
  <li><code>Object.freeze(obj)</code> — đóng băng đối tượng cấu hình để không đoạn mã nào phía sau sửa trộm <code>config.port</code> hay tráo <code>config.jwtSecret</code> lúc đang chạy.</li>
  <li><code>[util.inspect.custom]()</code> — hàm móc (hook) chuẩn của Node.js mỗi khi gọi <code>console.log()</code> hoặc <code>util.inspect()</code>; trả về <code>'SecretBox([REDACTED])'</code> giúp khoá không rơi vào terminal hay log lỗi, còn <code>toJSON()</code> và <code>toString()</code> đều trả <code>'[REDACTED]'</code>.</li>
</ul>

<p><strong>Chạy thử Demo 2 trên máy bạn</strong> để xem hàm có sẵn <code>process.loadEnvFile()</code> tuân thủ ưu tiên OS env thắng <code>.env</code>, thấy rõ sự khác biệt giữa bẫy <code>|| 'dev-secret'</code> với kiểm tra fail-fast, và kiểm chứng <code>SecretBox</code> che bí mật:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node chay/sec-7-1-env/02-env-validation-va-node-load.mjs</span>
<span class="tok-comment">// Trích đoạn: lớp SecretBox che log + hàm loadConfig() thất bại sớm (fail-fast)</span>
export class SecretBox {
  #value;
  constructor(value) {
    this.#value = value;
    Object.freeze(this);
  }
  reveal() { return this.#value; }
  toString() { return '[REDACTED]'; }
  toJSON() { return '[REDACTED]'; }
  [util.inspect.custom]() { return 'SecretBox([REDACTED])'; }
}

export function loadConfig(env = process.env) {
  const errors = [];
  const nodeEnv = env.NODE_ENV || 'development';
  const port = Number(env.PORT ?? 3000);
  const dbUrl = (env.DATABASE_URL || '').trim();
  const jwtSecret = (env.JWT_SECRET || '').trim();

  if (!dbUrl) errors.push('DATABASE_URL is required');
  else if (!/^postgres(?:ql)?:&#92;/&#92;/.+/.test(dbUrl)) errors.push('DATABASE_URL must start with postgres:// or postgresql://');

  if (!jwtSecret) errors.push('JWT_SECRET is required (no insecure fallback allowed)');
  else if (WEAK_PLACEHOLDERS.has(jwtSecret.toLowerCase())) errors.push('JWT_SECRET matches a known weak placeholder');
  else if (jwtSecret.length &lt; 32) errors.push(&#96;JWT_SECRET too short (&#36;{jwtSecret.length} chars; minimum 32 required)&#96;);

  if (errors.length &gt; 0) {
    throw new Error(&#96;ERR_CONFIG_INVALID:&#92;n  - &#36;{errors.join('&#92;n  - ')}&#96;);
  }

  return Object.freeze({
    nodeEnv,
    port,
    databaseUrl: new SecretBox(dbUrl),
    jwtSecret: new SecretBox(jwtSecret),
  });
}</code></pre>

<div class="out">=== PHASE A: NODE.JS BUILT-IN process.loadEnvFile() &amp; OS PRECEDENCE ===
  LABFLOW_DEMO_PORT (only in .env)          = 4000
  LABFLOW_DEMO_MODE (set in OS AND in .env) = from-os-runtime-env
  -&gt; OS runtime env WINS over .env file!

=== PHASE B: THE DEADLY FALLBACK BUG vs. FAIL-FAST VALIDATION ===
  [UNSAFE FALLBACK] Server booted silently with JWT_SECRET="dev-secret"!
  [FAIL-FAST] Blocked startup -&gt; ERR_CONFIG_INVALID:   - JWT_SECRET is required (no insecure fallback allowed)
  [FAIL-FAST] Blocked weak secret -&gt; ERR_CONFIG_INVALID:   - JWT_SECRET too short (8 chars; minimum 32 required)

=== PHASE C: VALID CONFIG + SecretBox MASKING ===
  util.inspect(config)   = { nodeEnv: 'production', port: 8080, databaseUrl: SecretBox([REDACTED]), jwtSecret: SecretBox([REDACTED]) }
  JSON.stringify(config) = {"nodeEnv":"production","port":8080,"databaseUrl":"[REDACTED]","jwtSecret":"[REDACTED]"}
  template string        = jwtSecret=[REDACTED]
  explicit reveal length = 64 chars (only call .reveal() right at signing/connect site)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Em viết <code>const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret'</code> để bạn trong nhóm không cần tạo <code>.env</code> vẫn chạy được, lên server đặt biến thật là xong!"</strong> Đây là một trong những lỗi phổ biến nhất khi review mã nguồn thực tế! Chỉ cần gõ sai một ký tự tên biến trên VPS (<code>JWT_SECRECT</code>) hoặc quên truyền biến ở container mới, ứng dụng sẽ lặng lẽ chạy thật với khoá <code>'dev-secret'</code> mà không hề báo lỗi. Tuyệt đối không đặt giá trị dự phòng cho bí mật; hãy bắt buộc có biến đó và cho tiến trình dừng ngay kèm câu báo rõ thiếu biến nào (nhưng không bao giờ in giá trị thật).</p></div>

<h3>4. Khi .env và biến môi trường chưa đủ: Secret Manager hoạt động ra sao?</h3>
<p>Khi dự án lớn dần từ một VPS sinh viên thành sản phẩm có nhiều lập trình viên hoặc hệ thống cloud doanh nghiệp (đúng kiểu bạn sẽ gặp khi đi OJT ở FPT Software), tệp <code>.env</code> và biến môi trường tĩnh sẽ đụng 4 bức tường lớn:</p>
<ol>
  <li><strong>Không có nhật ký kiểm toán (Audit Log):</strong> ai đã mở tệp <code>.env</code> trên server chép mật khẩu CSDL lúc mấy giờ? Không cách nào truy vết được.</li>
  <li><strong>Xoay khoá (rotation) đau đầu và dễ sập dịch vụ:</strong> khi một thành viên nghỉ việc hoặc một khoá bên thứ ba bị lộ, phải SSH vào từng máy sửa tệp <code>.env</code> rồi khởi động lại hàng loạt container vừa chậm vừa dễ sót.</li>
  <li><strong>Rò rỉ qua tiến trình con và bộ nhớ tiến trình:</strong> trên Linux, tiến trình chạy cùng tài khoản người dùng có thể đọc <code>/proc/&lt;pid&gt;/environ</code>, tệp báo lỗi sập (crash dump) thường chụp cả khối biến môi trường, và mọi lệnh <code>child_process.spawn()</code> đều mặc định kế thừa trọn vẹn <code>process.env</code> trừ khi bạn tự lọc bỏ!</li>
  <li><strong>Bí mật phình to và lệch phiên bản (Secret sprawl):</strong> dev, staging, production, CI và laptop mỗi nơi một bản sao chắp vá khác nhau.</li>
</ol>

<p><strong>Liên tưởng đời thường cho Secret Manager (Trình quản lý bí mật):</strong> hãy hình dung <strong>quầy thẻ từ lễ tân ở khách sạn hiện đại</strong>. Thay vì phát cho mỗi nhân viên buồng phòng một chùm chìa khoá sắt vạn năng dùng vĩnh viễn (tệp <code>.env</code> tĩnh), nhân viên quẹt thẻ định danh của mình tại quầy. Hệ thống kiểm tra <em>đúng danh sách phòng</em> người đó được phép vào hôm nay, ghi giờ quẹt vào sổ kiểm toán, rồi cấp một thẻ từ tạm thời tự hết hạn lúc 18:00. Nếu rơi mất thẻ, lễ tân bấm vô hiệu hoá trong một giây mà không cần thay một ổ khoá cửa nào.</p>

<p>Đó chính xác là cách các hệ thống Secret Manager ngoài đời thật — như <strong>AWS Secrets Manager</strong>, <strong>Google Secret Manager</strong>, <strong>Azure Key Vault</strong>, <strong>HashiCorp Vault</strong>, <strong>Doppler</strong>, và <strong>Infisical</strong> — vận hành:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xác thực bằng định danh máy</span><span class="lz-d">Backend tự chứng minh danh tính bằng thẻ hạ tầng (AWS IAM Role, GCP Workload Identity, Kubernetes ServiceAccount hoặc Vault AppRole) — giải quyết bài toán "Secret Zero" (bí mật gốc) mà không cần lưu mật khẩu tĩnh trên đĩa.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phân quyền tối thiểu (RBAC)</span><span class="lz-d">Secret Manager đối chiếu luật: <code>auth-api</code> được đọc <code>prod/jwt-signing-key</code>, còn <code>analytics-worker</code> bị từ chối <code>ACCESS_DENIED</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ghi Audit Log &amp; giải mã KMS</span><span class="lz-d">Mọi lượt ALLOW và DENY đều ghi vào sổ kiểm toán không sửa được (tuyệt đối không ghi giá trị bí mật). Két giải mã bản mã hoá bằng khoá chủ KMS (AES-256-GCM).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đưa vào RAM &amp; xoay khoá</span><span class="lz-d">Bí mật truyền qua TLS thẳng vào RAM tiến trình (hoặc tệp <code>tmpfs</code> nằm trong RAM). Khoá có phiên bản (<code>current</code> + <code>previous</code>) cho phép xoay khoá không gián đoạn mà không đá văng người đang đăng nhập.</span></div>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-7-1-env-a2.webp" alt="Cách Secret Manager cấp bí mật ngắn hạn mà không ghi ra ổ đĩa: máy chủ backend xác thực bằng thẻ định danh máy, két kiểm tra quyền tối thiểu và ghi dấu vào sổ kiểm toán, rồi giải mã và đưa chìa khoá có hạn giờ thẳng vào thanh RAM của máy chủ trong khi ổ cứng bên dưới hoàn toàn sạch."></p>
<p><em>Hình trên:</em> cách Secret Manager loại bỏ khoá tĩnh nằm trên ổ đĩa. Cả 4 trụ cột phối hợp nhịp nhàng: thẻ định danh máy, luật phân quyền tối thiểu, sổ kiểm toán, và luồng đưa khoá có phiên bản/có hạn giờ thẳng vào RAM.</p>

<p><strong>Dự án cỡ nào thì chọn cách nào?</strong> Đừng làm quá cồng kềnh cho đồ án nhỏ, nhưng cũng đừng dùng cách tạm bợ cho hệ thống công ty — chọn đúng bậc:</p>
<table>
  <thead>
    <tr>
      <th>Quy mô / Môi trường</th>
      <th>Cách lưu bí mật khuyên dùng</th>
      <th>Luật bảo mật bắt buộc kèm theo</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Máy cá nhân (SWP391 / tự học)</strong></td>
      <td>Tệp <code>.env</code> đã đưa vào <code>.gitignore</code> + <code>.env.example</code> commit sẵn + <code>node --env-file=.env</code></td>
      <td>Chỉ dùng khoá cục bộ/sandbox (không dùng CSDL prod); kiểm tra fail-fast lúc khởi động; bật quét bí mật trước khi commit (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a>)</td>
    </tr>
    <tr>
      <td><strong>VPS cá nhân / Docker Compose (web sinh viên tự host)</strong></td>
      <td>Tệp env đặt ngoài kho Git (<code>/etc/app/prod.env</code>, <code>chmod 600</code>), Compose: secret dạng tệp gắn từ host (vẫn nằm trên đĩa, cần <code>chmod 600</code> và đặt ngoài repo; <code>tmpfs</code>/RAM chỉ khi dùng Docker Swarm hoặc Kubernetes), hoặc SOPS/age</td>
      <td>Không đặt trong thư mục web hay ảnh Docker; nginx chặn dotfile (trừ <code>/.well-known/</code>); tách tài khoản CSDL quyền tối thiểu cho từng app; xoay khoá chỉ cần restart container</td>
    </tr>
    <tr>
      <td><strong>Nhóm / Startup / Cloud / Công ty OJT</strong></td>
      <td>AWS Secrets Manager, GCP Secret Manager, Azure Key Vault, HashiCorp Vault, Doppler, hoặc Infisical</td>
      <td>Xác thực bằng IAM/OIDC (không lưu mật khẩu két cứng); phân quyền theo từng dịch vụ; bật cảnh báo audit log; xoay khoá tự động có phiên bản</td>
    </tr>
  </tbody>
</table>

<p><strong>Tự tay xây một Mini Secret Manager từ gốc (không cài gói ngoài) để nhìn tận mắt cả 4 trụ cột chạy thật!</strong> Chương trình <code>chay/sec-7-1-env/03-mini-secret-manager.mjs</code> dùng thư viện chuẩn <code>node:crypto</code> để làm đủ 4 thứ: (1) <strong>mã hoá lúc nghỉ AES-256-GCM</strong> (IV ngẫu nhiên 12 byte + thẻ xác thực AuthTag), (2) <strong>phân quyền tối thiểu RBAC</strong> theo từng dịch vụ, (3) <strong>xoay khoá không gián đoạn (Zero-Downtime Key Rotation)</strong> giữ song song <code>current</code> và <code>previous</code> trong cửa sổ chuyển tiếp để token ký bằng <code>v1</code> vẫn hợp lệ trong khi token mới ký bằng <code>v2</code> cho tới khi gọi <code>revokePrevious()</code>, và (4) <strong>nhật ký kiểm toán sạch</strong> không lọt một ký tự bí mật nào:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node chay/sec-7-1-env/03-mini-secret-manager.mjs</span>
<span class="tok-comment">// Trích đoạn: mã hoá AES-256-GCM lúc nghỉ + xác minh token hỗ trợ xoay khoá không gián đoạn</span>
#encrypt(plaintext) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', this.#masterKey, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return { iv: iv.toString('hex'), authTag: authTag.toString('hex'), ciphertext: ciphertext.toString('hex') };
}

export function verifyTokenWithRotation(token, activeSecrets) {
  const dotIdx = token.lastIndexOf('.');
  if (dotIdx &lt; 0) return { valid: false, matchedVersion: null };
  const payload = token.slice(0, dotIdx);
  const sigHex = token.slice(dotIdx + 1);

  <span class="tok-comment">// Thử khoá hiện tại trước, sau đó thử khoá cũ trong thời gian chuyển tiếp (grace window)</span>
  const candidates = [
    { version: activeSecrets.currentVersion, key: activeSecrets.current },
    ...(activeSecrets.previous ? [{ version: activeSecrets.previousVersion, key: activeSecrets.previous }] : []),
  ];

  for (const c of candidates) {
    const expectedHex = crypto.createHmac('sha256', c.key).update(payload).digest('hex');
    const a = Buffer.from(sigHex, 'hex');
    const b = Buffer.from(expectedHex, 'hex');
    if (a.length === b.length &amp;&amp; crypto.timingSafeEqual(a, b)) {
      return { valid: true, matchedVersion: &#96;v&#36;{c.version}&#96; };
    }
  }
  return { valid: false, matchedVersion: null };
}</code></pre>

<div class="out">=== PHASE A: ENCRYPTION AT REST (AES-256-GCM) ===
  stored_iv_len=24 hex chars | authTag_len=32 hex chars
  ciphertext_preview=bab5a9777895953080dc573e0de93f03...
  contains_plaintext=false

=== PHASE B: LEAST-PRIVILEGE RBAC ===
  auth-api read -&gt; ALLOW (currentVersion=v1)
  analytics-worker read -&gt; ERR_ACCESS_DENIED: service "analytics-worker" cannot read "prod/jwt-signing-key"

=== PHASE C: ZERO-DOWNTIME KEY ROTATION (v1 -&gt; v2 -&gt; REVOKE v1) ===
  [GRACE WINDOW] verify token(v1) -&gt; valid=true matched=v1
  [GRACE WINDOW] verify token(v2) -&gt; valid=true matched=v2
  [AFTER REVOKE] verify token(v1) -&gt; valid=false matched=null
  [AFTER REVOKE] verify token(v2) -&gt; valid=true matched=v2

=== PHASE D: AUDIT LOG (WHO READ WHAT, ZERO RAW SECRETS) ===
  platform-admin | STORE | prod/jwt-signing-key | v1 | ALLOW
  auth-api | READ | prod/jwt-signing-key | v1 | ALLOW
  analytics-worker | READ | prod/jwt-signing-key | - | DENY
  platform-admin | ROTATE | prod/jwt-signing-key | v2 | ALLOW
  auth-api | READ | prod/jwt-signing-key | v2 | ALLOW
  platform-admin | REVOKE_OLD | prod/jwt-signing-key | v1 | ALLOW
  auth-api | READ | prod/jwt-signing-key | v2 | ALLOW
  audit_contains_raw_secret=false</div>

<p>Đọc kỹ Phase C và Phase D: trong suốt lúc xoay khoá, người dùng đang giữ token <code>v1</code> không hề bị đá văng đột ngột, phiên mới lập tức được ký bằng <code>v2</code>, và khi hết cửa sổ chuyển tiếp thì <code>v1</code> dừng hoạt động sạch sẽ — còn sổ kiểm toán chứng minh rõ dịch vụ nào đọc được, dịch vụ nào bị chặn mà không làm lọt một byte khoá nào! (Muốn hiểu sâu toán học phía sau AES-256-GCM và mã hoá phong bì KMS, đọc thêm khoá <a href="/courses/applied-cryptography">Applied Cryptography for Developers</a>.)</p>

<h3>5. Áp dụng vào Express (Node.js), VPS/nginx — và Bên Spring Boot (Java)</h3>
<p><strong>5A. Node.js + Express + nginx trên VPS:</strong> hãy giữ 3 thói quen gọn gàng trong mọi backend Node.js: (1) kiểm tra toàn bộ bí mật một lần lúc khởi động (bằng Zod hoặc hàm <code>loadConfig()</code> fail-fast như Demo 2) trước khi gọi <code>app.listen()</code>; (2) khi gọi tiến trình con như <code>ffmpeg</code>, chỉ truyền một danh sách trắng <code>env</code> tối thiểu để tiến trình con không kế thừa <code>DATABASE_URL</code> hay <code>JWT_SECRET</code>; và (3) chặn dotfile ở nginx bằng <code>location ~ /&#92;.(?!well-known) { return 404; }</code> cùng khoá quyền tệp env trên VPS bằng <code>chmod 600</code> hoặc <code>640</code> (xem thêm <a href="/courses/deploy-vps">Deploy lên VPS</a>, <a href="/courses/nginx">Nginx</a>, và <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Bài 7.3</a> về Docker secret và log CI). <strong>Cảnh báo ngoại lệ <code>/.well-known/</code>:</strong> đừng viết <code>location ~ /&#92;. { return 404; }</code> chặn trắng tất cả, vì sẽ chặn luôn <code>/.well-known/acme-challenge/</code> và làm Let's Encrypt / certbot webroot không gia hạn được chứng chỉ TLS! <em>(Đoạn này chỉ minh hoạ mẫu cấu hình production, không chạy trong bài; cùng nguyên lý đã chạy thật ở Demo 1 và Demo 2.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Mẫu cấu hình production minh hoạ (không chạy trong bài; cùng hành vi với Demo 1 &amp; 2)</span>
import { execFile } from 'node:child_process';
import { loadConfig } from './config.mjs';

<span class="tok-comment">// 1. Kiểm tra cấu hình thất bại sớm TRƯỚC khi mở cổng HTTP</span>
const config = loadConfig(process.env);

<span class="tok-comment">// 2. Khi chạy tiến trình con (vd ffmpeg), lọc bí mật bằng danh sách trắng env!</span>
execFile('ffmpeg', ['-i', inputPath, outputPath], {
  env: {
    PATH: process.env.PATH,
    LANG: process.env.LANG || 'C.UTF-8',
    TZ: 'UTC',
  },
});

<span class="tok-comment">// 3. Chốt phòng thủ nhiều lớp trong nginx (bên trong khối server { ... }): chặn dotfile TRỪ /.well-known/</span>
<span class="tok-comment">// location ~ /&#92;.(?!well-known) { return 404; }</span>
<span class="tok-comment">// Trên máy chủ VPS: sudo chown root:appuser /etc/labflow/app.env &amp;&amp; sudo chmod 640 /etc/labflow/app.env</span></code></pre>

<p><strong>5B. Bên Spring Boot (Java):</strong> cơ chế <strong>Externalized Configuration (cấu hình tách ngoài)</strong> của Spring Boot đi đúng một triết lý với Node.js — biến môi trường hệ điều hành tự động ghi đè giá trị trong <code>application.yml</code> đóng gói bên trong tệp JAR, và từ Spring Boot 2.4+ còn hỗ trợ sẵn đọc tệp bí mật gắn vào container bằng dòng <code>spring.config.import=configtree:/run/secrets/</code> (tức là bí mật thậm chí không cần nằm trong <code>process.env</code>!). <strong>Lưu ý quan trọng về cách <code>configtree:</code> ánh xạ tên tệp:</strong> Spring lấy chính <em>TÊN TỆP</em> làm tên thuộc tính (property name) và nội dung bên trong tệp làm giá trị. Do đó, tệp tên chữ thường <code>/run/secrets/db_password</code> sẽ <strong>không khớp</strong> với <code>&#36;{DB_PASSWORD}</code> trong <code>application.yml</code> — bạn phải đặt tên tệp đúng chữ hoa <code>/run/secrets/DB_PASSWORD</code> (và <code>/run/secrets/JWT_SECRET</code>) cho khớp placeholder bên dưới, hoặc giữ tên tệp chữ thường <code>/run/secrets/db_password</code> rồi dùng <code>&#36;{db_password}</code> trong YAML. Để kiểm tra fail-fast lúc khởi động, hãy dùng <code>@ConfigurationProperties</code> có kiểu rõ ràng kết hợp kiểm tra hợp lệ thay vì rải rác <code>@Value</code> khắp nơi.</p>

<p><strong>Giải thích nhanh các annotation Java dùng bên dưới:</strong> <code>@ConfigurationProperties(prefix = "app.security")</code> tự ánh xạ nhóm cấu hình trong YAML/biến môi trường (như <code>APP_SECURITY_JWT_SECRET</code>) vào record Java; <code>@Validated</code> báo Spring Boot chạy kiểm tra Jakarta Validation ngay lúc khởi động; <code>@NotBlank</code> và <code>@Size(min = 32)</code> khiến app từ chối khởi động ngay nếu khoá rỗng hoặc ngắn hơn 32 ký tự! <em>(Đoạn này minh hoạ cấu hình Spring Boot 3.x, không chạy trong bài.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// application.yml (commit lên Git — KHÔNG mật khẩu viết cứng, KHÔNG giá trị khoá mặc định!)</span>
<span class="tok-comment">// Lưu ý: configtree:/run/secrets/ lấy ĐÚNG TÊN TỆP làm tên thuộc tính:</span>
<span class="tok-comment">// gắn /run/secrets/DB_PASSWORD (chữ hoa) cho &#36;{DB_PASSWORD}, hoặc dùng &#36;{db_password} nếu tệp là /run/secrets/db_password</span>
<span class="tok-comment">// spring:</span>
<span class="tok-comment">//   config:</span>
<span class="tok-comment">//     import: optional:configtree:/run/secrets/</span>
<span class="tok-comment">//   datasource:</span>
<span class="tok-comment">//     url: &#36;{DB_URL}</span>
<span class="tok-comment">//     username: &#36;{DB_USERNAME}</span>
<span class="tok-comment">//     password: &#36;{DB_PASSWORD}</span>
<span class="tok-comment">// app:</span>
<span class="tok-comment">//   security:</span>
<span class="tok-comment">//     jwt-secret: &#36;{JWT_SECRET}</span>

package com.labflow.config;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "app.security")
public record SecurityProperties(
    @NotBlank(message = "JWT_SECRET is required")
    @Size(min = 32, message = "JWT_SECRET must be at least 32 characters")
    String jwtSecret
) {
    <span class="tok-comment">// Ghi đè toString() để lỡ log nguyên record cũng KHÔNG BAO GIỜ in jwtSecret!</span>
    @Override
    public String toString() {
        return "SecurityProperties[jwtSecret=[REDACTED]]";
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Trong <code>application.yml</code> em viết <code>jwt-secret: &#36;{JWT_SECRET:local-dev-secret}</code> rồi mở <code>/actuator/env</code> cho dễ kiểm tra biến!"</strong> Một dòng code dính liền hai cái bẫy kinh điển của Spring Boot! Thứ nhất, viết <code>:local-dev-secret</code> sau dấu hai chấm chính là tạo khoá dự phòng viết cứng cho production — nguy hiểm y hệt <code>|| 'dev-secret'</code> bên JavaScript. Cấu hình máy cá nhân phải đặt trong tệp <code>application-local.yml</code> đã đưa vào <code>.gitignore</code> hoặc biến môi trường cục bộ, tuyệt đối không viết fallback trong <code>application.yml</code>. Thứ hai, không bao giờ mở đường dẫn Spring Boot Actuator như <code>/actuator/env</code> hay <code>/actuator/configprops</code> ra mạng Internet; hãy khoá ở cổng quản trị nội bộ có xác thực (và giữ nguyên mặc định <code>management.endpoint.env.show-values=NEVER</code>).</p></div>

<h3>6. Góc kẻ xấu: những vụ lộ bí mật chấn động thật, cách phát hiện và biến thể nâng cao</h3>
<p>Kẻ tấn công hiếm khi tốn công bẻ khoá AES-256 hay bcrypt khi lập trình viên bỏ quên chìa khoá ngay trước cửa. Hãy nhìn 3 sự cố bảo mật có thật và có nguồn công bố chính thức đã thay đổi cách cả ngành quản lý bí mật:</p>
<ul>
  <li><strong>Uber (10–11/2016; công bố 11/2017 — nguồn công bố chính thức của Uber, hồ sơ FTC &amp; Bộ Tư pháp Mỹ DOJ):</strong> kẻ tấn công dùng thông tin đăng nhập bị lộ của một tài khoản GitHub kỹ sư Uber (không bật MFA) để truy cập vào một kho GitHub <em>để chế độ Private</em>, tìm thấy khoá truy cập AWS viết cứng ngay trong mã nguồn, rồi dùng khoá đó tải các bản sao lưu Amazon S3 chứa dữ liệu cá nhân của khoảng 57 triệu hành khách và tài xế toàn cầu (gồm số bằng lái của khoảng 600.000 tài xế tại Mỹ). <em>Cách phòng:</em> tuyệt đối không coi repo Private là két sắt; cấm khoá tĩnh trong code, bật MFA, và dùng IAM Role / khoá ngắn hạn.</li>
  <li><strong>Toyota T-Connect (12/2017 – 09/2022; công bố 10/2022 — thông báo chính thức của Toyota Motor Corporation):</strong> một nhà thầu phát triển lỡ đẩy một phần mã nguồn dịch vụ T-Connect có chứa khoá truy cập máy chủ dữ liệu viết cứng lên kho GitHub công khai, để lộ suốt gần 5 năm và làm phơi bày nguy cơ rò địa chỉ email cùng mã quản lý khách hàng của 296.019 người dùng. <em>Cách phòng:</em> bật GitHub Push Protection và quét bí mật trước commit (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a>), tách sạch cấu hình khỏi code, và định kỳ xoay khoá.</li>
  <li><strong>CircleCI (12/2022 – 01/2023; công bố 04/01/2023 — báo cáo sự cố chính thức của CircleCI):</strong> mã độc trên laptop một kỹ sư CircleCI đánh cắp được cookie phiên SSO (đã vượt qua 2FA), giúp kẻ tấn công truy cập hệ thống nội bộ và trích xuất biến môi trường, token cùng khoá mã hoá của khách hàng — buộc CircleCI khuyến cáo toàn bộ khách hàng lập tức xoay mọi bí mật từng lưu trên nền tảng này. <em>Cách phòng:</em> thay khoá cloud tĩnh sống lâu trong CI bằng liên kết OIDC ngắn hạn (không lưu khoá tĩnh!) và diễn tập quy trình xoay khoá nhanh (<a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Bài 9.3</a>).</li>
</ul>

<p><strong>Ba biến thể nâng cao mà phỏng vấn viên rất hay hỏi sâu:</strong></p>
<ol>
  <li><strong>Tệp bí mật gắn trên RAM (<code>/run/secrets/...</code> dạng <code>tmpfs</code>) so với Biến môi trường (<code>process.env</code>):</strong> vì sao Docker Swarm và Kubernetes hay khuyên gắn bí mật thành tệp chỉ đọc trên <code>tmpfs</code> thay vì nhét vào <code>process.env</code>? Vì biến môi trường tự động truyền sang mọi tiến trình con, nằm ở <code>/proc/&lt;pid&gt;/environ</code> trên Linux, và hay bị in nguyên cục khi chương trình báo lỗi hoặc qua route debug. Ngược lại, tệp gắn tại <code>/run/secrets/db_password</code> không tự động kế thừa như <code>process.env</code> — chương trình phải chủ động mở đúng đường dẫn đó (tuy nhiên tiến trình con chạy cùng quyền người dùng vẫn đọc được nếu mở đúng tệp). Ngoài ra, dù <code>tmpfs</code> giữ bí mật không bị ghi thành tệp thường xuống SSD, hệ điều hành vẫn có thể đẩy <code>tmpfs</code> xuống swap nếu máy chủ chưa tắt swap.</li>
  <li><strong>Bí mật động (Dynamic Secrets) &amp; Định danh khối lượng công việc OIDC (không khoá tĩnh):</strong> thay vì cất một <code>AWS_SECRET_ACCESS_KEY</code> hay mật khẩu PostgreSQL dùng chung suốt nhiều năm, ứng dụng cloud hiện đại đổi một token OIDC ký sẵn lấy chứng chỉ AWS STS chỉ sống 15 phút (qua IAM Role), hoặc nhờ HashiCorp Vault tự tạo một tài khoản PostgreSQL hoàn toàn mới chỉ sống 1 giờ rồi tự xoá khi hết hạn. Kẻ xấu có trộm được khoá thì khoá cũng tự chết trước khi kịp lan rộng!</li>
  <li><strong>Rò bí mật qua tiến trình con (Subprocess env leakage):</strong> ngay cả khi bạn không commit <code>.env</code> và không mở <code>/debug/config</code>, việc gọi <code>child_process.execFile()</code> hoặc <code>spawn()</code> mà quên truyền tham số <code>env</code> sẽ chép <em>toàn bộ bí mật</em> trong <code>process.env</code> đưa cho chương trình con (như ImageMagick, FFmpeg hay một công cụ CLI bên thứ ba).</li>
</ol>

<p><strong>Quy trình 4 bước phát hiện và kiểm thử rò rỉ bí mật trong dự án của bạn:</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Quét mã &amp; lịch sử Git</span><span class="lz-d">Chạy máy quét bí mật (<code>gitleaks</code>, <code>trufflehog</code>) trên máy và bật GitHub Secret Scanning / Push Protection để chặn khoá viết cứng trước khi merge (xem <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tự kiểm HTTP &amp; quyền tệp</span><span class="lz-d">Trên máy cục bộ/staging của mình, chạy <code>curl -i http://127.0.0.1:PORT/.env</code> và <code>/.git/config</code> (phải ra <code>404</code>), kiểm <code>/health</code>, và xem quyền tệp env trên VPS (<code>ls -la</code> hiện <code>-rw-------</code> / <code>600</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chạy test hồi quy tự động</span><span class="lz-d">Đưa bộ test vào CI chứng minh thiếu/yếu bí mật sẽ chặn khởi động, <code>SecretBox</code> / <code>toString()</code> che giá trị, và bộ lọc log xoá sạch mật khẩu cùng Bearer token.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Giám sát sổ kiểm toán két</span><span class="lz-d">Với Secret Manager trên cloud (AWS CloudTrail / Vault audit log), cài cảnh báo khi số lượt đọc tăng bất thường, có lượt RBAC bị từ chối, hoặc truy cập từ IP lạ.</span></div>
</div>

<p><strong>Vị trí của bài học này trong bản đồ Chương 7:</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">7.1</span><div class="lz-nbody"><div class="lz-ntitle">Bí mật sống ở đâu (bạn đang ở đây)</div><div class="lz-nsub">Tách mã nguồn khỏi bí mật, 6 cấm địa, <code>.env</code> vs biến môi trường, fail-fast validation, và kiến trúc Secret Manager.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7.2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bí mật lộ trong lịch sử Git</a></div><div class="lz-nsub">Quét lịch sử commit bằng <code>gitleaks</code>, vì sao xoá tệp là chưa đủ, xoay khoá ngay lập tức và dọn lịch sử an toàn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Bí mật trong ảnh Docker và log CI</a></div><div class="lz-nsub">Vì sao tầng ảnh Docker làm lộ <code>ARG</code>/<code>COPY .env</code>, dùng BuildKit <code>--mount=type=secret</code> và che log GitHub Actions.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7.4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Thứ không bao giờ được gửi xuống trình duyệt</a></div><div class="lz-nsub">Bẫy <code>NEXT_PUBLIC_*</code> và xây backend proxy bảo vệ khoá API bên thứ ba.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7.5</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-7-5-lab">Lab Chương 7 + Mốc dự án</a></div><div class="lz-nsub">Rà soát và tăng cứng ứng dụng nhiều dịch vụ có lỗi lộ bí mật rồi áp thẳng vào dự án cuối khoá của bạn.</div></div></div>
</div>

<h3>7. Khoá chặt bằng bộ test hồi quy tự động</h3>
<p>Quy tắc bảo mật chỉ nằm trong đầu người thì kiểu gì cũng bị bỏ quên ngay tuần trước deadline. Tệp <code>chay/sec-7-1-env/04-test-hoi-quy-secrets.mjs</code> dùng bộ chạy test tích hợp sẵn <code>node:test</code> (không cài thêm gói) để kiểm tự động 8 cam kết bảo mật cụ thể:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node --test chay/sec-7-1-env/04-test-hoi-quy-secrets.mjs</span>
<span class="tok-comment">// Trích đoạn 8 test hồi quy kiểm dotfiles HTTP, fail-fast config, che log và xoay khoá</span>
test('1. Hardened HTTP server blocks /.env and /.git/config with 404 while allowing /.well-known/', async () =&gt; {
  const { tmpRoot, publicDir } = setupDemoDirs();
  const server = createHardenedServer(publicDir);
  await new Promise((resolve) =&gt; server.listen(18572, '127.0.0.1', resolve));
  try {
    assert.equal((await fetch('http://127.0.0.1:18572/.env')).status, 404);
    assert.equal((await fetch('http://127.0.0.1:18572/.git/config')).status, 404);
    assert.equal((await fetch('http://127.0.0.1:18572/.well-known/.env')).status, 404);
    assert.equal((await fetch('http://127.0.0.1:18572/.well-known/acme-challenge/demo-token')).status, 200);
  } finally {
    await new Promise((resolve) =&gt; server.close(resolve));
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test('3. loadConfig fails fast when required secrets are missing (no dev fallback)', () =&gt; {
  assert.throws(
    () =&gt; loadConfig({ NODE_ENV: 'production', PORT: '8080' }),
    /ERR_CONFIG_INVALID[&#92;s&#92;S]*DATABASE_URL is required[&#92;s&#92;S]*JWT_SECRET is required/
  );
});

test('8. MiniSecretManager supports zero-downtime rotation and clean revocation', () =&gt; {
  const sm = new MiniSecretManager();
  sm.storeSecret('admin', 'prod/hmac', 'KEY_V1_00000000000000000000000000000001');
  sm.grantAccess('auth-api', 'prod/hmac');
  <span class="tok-comment">// ... ký tok1 bằng v1, xoay sang v2, xác minh cả hai trong cửa sổ chuyển tiếp, rồi thu hồi v1 ...</span>
});</code></pre>

<div class="out">✔ 1. Hardened HTTP server blocks /.env and /.git/config with 404 while allowing /.well-known/ (34.207834ms)
✔ 2. Hardened /health returns 200 without leaking DATABASE_URL or JWT_SECRET (7.59375ms)
✔ 3. loadConfig fails fast when required secrets are missing (no dev fallback) (0.453584ms)
✔ 4. loadConfig rejects weak placeholder and short secrets (0.177417ms)
✔ 5. SecretBox masks raw secret in toString, JSON.stringify, and util.inspect (0.161083ms)
✔ 6. redactSecrets strips DB passwords, Bearer tokens, and Stripe keys from logs (0.441625ms)
✔ 7. MiniSecretManager encrypts at rest and enforces least-privilege RBAC (0.770125ms)
✔ 8. MiniSecretManager supports zero-downtime rotation and clean revocation (1.377167ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 124.551666</div>

<h3>8. Ở công ty làm thế nào</h3>
<p>Trước khi gộp một Pull Request hoặc triển khai dịch vụ mới ở công ty phần mềm, kỹ sư rà soát bí mật dựa trên hai công cụ: bảng phân biệt <strong>"Cách làm CHƯA ĐỦ mà nhiều người tưởng đủ vs. Cách làm ĐÚNG"</strong> và checklist 6 bước thực chiến.</p>

<table>
  <thead>
    <tr>
      <th>Cách làm CHƯA ĐỦ (nhiều người tưởng ổn)</th>
      <th>Vì sao vẫn thủng</th>
      <th>Cách làm ĐÚNG chuẩn production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Commit tệp <code>.env</code> vào repo Git <strong>Private</strong></td>
      <td>Mỗi máy clone, nhà thầu hay một token GitHub lộ đều lấy trọn khoá vĩnh viễn</td>
      <td>Đưa mọi <code>.env*</code> vào <code>.gitignore</code>; chỉ commit <code>.env.example</code>; chia sẻ khoá qua trình quản lý mật khẩu / Secret Manager</td>
    </tr>
    <tr>
      <td><code>process.env.JWT_SECRET || 'dev-secret'</code></td>
      <td>Một lỗi gõ nhầm tên biến trên prod làm app âm thầm chạy bằng khoá ai cũng đoán ra</td>
      <td>Kiểm tra schema thất bại sớm lúc khởi động (Zod / <code>loadConfig</code> / Spring <code>@Validated</code>), tuyệt đối không có fallback bí mật</td>
    </tr>
    <tr>
      <td>Mã hoá Base64 trong tệp YAML / Kubernetes</td>
      <td>Base64 chỉ là <em>mã chuyển dạng (encoding)</em>, không phải mã hoá bảo mật — gõ <code>base64 -d</code> 1 giây là đọc hết</td>
      <td>Mã hoá lúc nghỉ bằng KMS (AES-256-GCM) hoặc nạp từ AWS Secrets Manager / Vault / External Secrets Operator</td>
    </tr>
    <tr>
      <td>Để <code>.env</code> ở gốc dự án nơi phục vụ tệp tĩnh</td>
      <td>Một dòng cấu hình nginx/Express sai làm <code>GET /.env</code> trả về HTTP 200</td>
      <td>Chỉ phục vụ tệp tĩnh trong <code>public/</code>, chặn dotfile trừ <code>/.well-known/</code> bằng <code>404</code> trên nginx, cất tệp env VPS ngoài repo với <code>chmod 600</code></td>
    </tr>
    <tr>
      <td>Gửi khoá production qua Zalo / Slack / email</td>
      <td>Bản sao không mã hoá nằm vĩnh viễn trên máy cá nhân và máy chủ chat</td>
      <td>Dùng Secret Manager cho nhóm (Doppler, Infisical, AWS Secrets Manager, Vault) hoặc 1Password/Bitwarden có phân quyền</td>
    </tr>
    <tr>
      <td>Chạy <code>ffmpeg</code>/CLI con với mặc định <code>process.env</code></td>
      <td>Chương trình con kế thừa trọn <code>DATABASE_URL</code>, <code>JWT_SECRET</code> và token cloud</td>
      <td>Truyền danh sách trắng <code>env</code> (<code>PATH</code>, <code>LANG</code>, <code>TZ</code>) cho mọi lệnh <code>execFile</code> / <code>spawn</code></td>
    </tr>
    <tr>
      <td>Xoay khoá ký bằng cách ghi đè trực tiếp ngay lập tức</td>
      <td>Làm toàn bộ phiên người dùng đang hoạt động hỏng đồng loạt gây gián đoạn dịch vụ</td>
      <td>Dùng cửa sổ 2 phiên bản (<code>current</code> + <code>previous</code>), rồi thu hồi bản cũ sau khi token cũ hết hạn</td>
    </tr>
  </tbody>
</table>

<p><strong>Checklist review PR &amp; vận hành thực tế ở công ty (xem thêm <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a> và <a href="/courses/cloud-aws">Cloud Fundamentals (AWS)</a>):</strong></p>
<ol>
  <li><strong>Tách biệt bí mật theo từng môi trường:</strong> dev, staging và production TUYỆT ĐỐI không dùng chung mật khẩu CSDL, khoá JWT hay khoá bucket R2/S3.</li>
  <li><strong>Mỗi dịch vụ một bộ quyền riêng (quyền tối thiểu):</strong> worker chỉ chạy báo cáo dùng tài khoản DB chỉ đọc (read-only), không dùng tài khoản quản trị chạy migration.</li>
  <li><strong>Không bí mật trong code, log hay URL:</strong> PR diff không có khoá viết cứng, không có fallback bí mật, không <code>console.log(process.env)</code> và không truyền khoá qua <code>?api_key=</code>.</li>
  <li><strong>Chết sớm khi thiếu cấu hình:</strong> rút bớt một biến bí mật khỏi môi trường phải khiến app báo lỗi rõ tên biến thiếu và thoát ngay, không khởi động ngầm.</li>
  <li><strong>Sẵn sàng xoay khoá trước ngày ra mắt:</strong> mọi khoá quan trọng đều có người chịu trách nhiệm, quy trình xoay ghi sẵn, và hỗ trợ phiên bản song song (hoặc chỉ cần restart container không cần build lại).</li>
  <li><strong>Rào chắn tự động:</strong> bật quét bí mật ở pre-commit và CI để sự vội vàng của con người không bao giờ làm lọt khoá lên Git.</li>
</ol>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Câu 1: "Trong dự án Node.js hoặc Spring Boot, bạn lưu khoá API và mật khẩu CSDL ở đâu — và vì sao chỉ dùng tệp <code>.env</code> là chưa đủ khi hệ thống lớn lên?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> "Ở máy dev thì dùng tệp <code>.env</code> đã đưa vào <code>.gitignore</code> kèm <code>.env.example</code> commit sẵn và kiểm tra fail-fast lúc khởi động (tuyệt đối không có fallback bí mật). Lên production thì bơm lúc chạy qua biến môi trường, tệp gắn RAM (<code>/run/secrets/</code>), hoặc Secret Manager như AWS Secrets Manager / HashiCorp Vault. Tệp <code>.env</code> đơn lẻ không đủ khi mở rộng vì thiếu audit log, thiếu phân quyền RBAC theo từng dịch vụ, không mã hoá lúc nghỉ bằng KMS và rất khó xoay khoá không gián đoạn."</li>
  <li><strong>Câu 2: "Tại sao Kubernetes hay Docker Swarm thường ưu tiên gắn bí mật dạng tệp trong <code>/run/secrets/</code> thay vì truyền qua biến môi trường?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> "Vì biến môi trường tự động truyền xuống mọi tiến trình con mà app gọi, có thể bị đọc qua <code>/proc/&lt;pid&gt;/environ</code> trên Linux, và dễ bị in nguyên khối trong báo lỗi sập hay route debug. Ngược lại, tệp gắn ở <code>/run/secrets/</code> nằm trên hệ tệp bộ nhớ <code>tmpfs</code> (không ghi thành tệp thường xuống ổ đĩa, dù cần tắt swap trên production), khoá được quyền đọc theo người dùng Linux, và không tự động kế thừa như <code>process.env</code> — tuy vậy tiến trình cùng quyền vẫn đọc được nếu mở đúng đường dẫn."</li>
  <li><strong>Câu 3: "Làm sao xoay khoá ký JWT hoặc webhook trên production mà không đá văng toàn bộ người dùng đang đăng nhập?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> "Dùng cơ chế khoá có phiên bản chạy song song (<code>current</code> và <code>previous</code>, thường đi kèm mã định danh <code>kid</code>). Bước 1 nạp khoá mới <code>v2</code> làm <code>current</code> (mọi token mới ký bằng <code>v2</code>) nhưng vẫn giữ <code>v1</code> trong danh sách xác minh để token cũ chưa hết hạn vẫn hợp lệ. Bước 2, sau khi hết thời gian sống tối đa của token (hoặc lập tức nếu <code>v1</code> đã bị kẻ xấu đánh cắp), thu hồi hẳn <code>v1</code>."</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tự tay chạy đủ 4 demo cục bộ:</strong> chạy lần lượt <code>node chay/sec-7-1-env/01-lo-bi-mat-va-chan.mjs</code>, <code>02-env-validation-va-node-load.mjs</code>, <code>03-mini-secret-manager.mjs</code>, và <code>node --test chay/sec-7-1-env/04-test-hoi-quy-secrets.mjs</code>. Đọc từng dòng output để thấy rõ khác biệt giữa bản có lỗ và bản đã vá.</li>
    <li><strong>Tự viết hàm cách ly bí mật cho tiến trình con:</strong> mở tệp <code>chay/sec-7-1-env/02-env-validation-va-node-load.mjs</code>, tìm đúng dòng đánh dấu <code>// TODO (Bai tap Thuc hanh)</code> ở hàm <code>buildSafeChildEnv(baseEnv, allowedKeys)</code>. Viết phần thân sao cho hàm tạo một đối tượng nguyên mẫu null (<code>Object.create(null)</code>) chỉ giữ lại đúng các khoá nằm trong danh sách trắng <code>allowedKeys</code> (mặc định <code>['PATH', 'LANG', 'TZ']</code>) và có giá trị chuỗi hợp lệ trong <code>baseEnv</code> — tự động loại bỏ sạch <code>DATABASE_URL</code>, <code>JWT_SECRET</code> và mọi bí mật khác!</li>
    <li><strong>Khoá lại bằng Test #9:</strong> import <code>buildSafeChildEnv</code> vào <code>chay/sec-7-1-env/04-test-hoi-quy-secrets.mjs</code> và thêm Test #9 kiểm chứng rằng gọi <code>buildSafeChildEnv({ PATH: '/usr/bin', TZ: 'UTC', DATABASE_URL: 'postgres://...', JWT_SECRET: 'top-secret' })</code> giữ nguyên <code>PATH</code> và <code>TZ</code>, còn <code>DATABASE_URL</code> và <code>JWT_SECRET</code> đều là <code>undefined</code>.</li>
    <li><strong>Tự rà một kho mã của chính bạn:</strong> kiểm tra tệp <code>.gitignore</code> đã chặn <code>.env</code> và <code>.env.*</code> (nhưng giữ <code>!.env.example</code>) chưa, tìm trong code xem có chỗ nào viết <code>|| '</code> cạnh biến <code>SECRET</code>/<code>KEY</code>/<code>PASSWORD</code> không, và trên macOS/Linux khoá quyền tệp <code>.env</code> bằng lệnh <code>chmod 600 .env</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> chạy <code>node --test chay/sec-7-1-env/04-test-hoi-quy-secrets.mjs</code> báo <code>tests 9</code>, <code>pass 9</code>, <code>fail 0</code>, và dự án của bạn vượt qua kiểm tra <code>.gitignore</code> cùng không còn fallback bí mật nào.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Secret (Bí mật)</span><span class="v">Mọi mật khẩu, khoá API, khoá ký, token hay khoá riêng tư giúp truy cập hệ thống, chứng minh danh tính hoặc phát sinh chi phí nếu bị sao chép.</span></div>
  <div class="kv"><span class="k">Environment Variable (Biến môi trường)</span><span class="v">Cặp khoá–giá trị nạp lúc chạy vào bộ nhớ tiến trình bởi hệ điều hành, shell, Docker hoặc Kubernetes (<code>process.env</code> / <code>System.getenv</code>).</span></div>
  <div class="kv"><span class="k">.env &amp; .env.example (Tệp biến cục bộ &amp; tệp mẫu)</span><span class="v"><code>.env</code> chứa giá trị chạy máy cá nhân và luôn bị <code>.gitignore</code>; <code>.env.example</code> commit lên Git với chuỗi giả làm tài liệu tên biến.</span></div>
  <div class="kv"><span class="k">Fail-Fast Config Validation (Kiểm tra cấu hình thất bại sớm)</span><span class="v">Kiểm mọi biến bí mật bắt buộc ngay lúc khởi động và dừng tiến trình lập tức nếu thiếu, quá ngắn hoặc trùng chuỗi mẫu yếu.</span></div>
  <div class="kv"><span class="k">Secret Manager (Trình quản lý bí mật)</span><span class="v">Két tập trung (AWS Secrets Manager, HashiCorp Vault, GCP Secret Manager, Doppler, Infisical) cung cấp mã hoá lúc nghỉ, RBAC, audit log và xoay khoá.</span></div>
  <div class="kv"><span class="k">Secret Zero (Bài toán bí mật gốc)</span><span class="v">Câu hỏi làm sao app xác thực được với Secret Manager mà không viết cứng mật khẩu gốc — giải quyết bằng IAM Role / OIDC workload identity.</span></div>
  <div class="kv"><span class="k">Zero-Downtime Rotation (Xoay khoá không gián đoạn)</span><span class="v">Đổi khoá an toàn bằng cách giữ song song hai phiên bản (<code>current</code> + <code>previous</code>) trong cửa sổ chuyển tiếp rồi mới thu hồi khoá cũ.</span></div>
  <div class="kv"><span class="k">tmpfs Mounted Secret (Bí mật gắn tệp trên RAM)</span><span class="v">Bí mật gắn cho container dưới dạng tệp chỉ đọc trên bộ nhớ <code>tmpfs</code> (vd <code>/run/secrets/db_pass</code>; lưu ý <code>tmpfs</code> vẫn có thể bị đẩy xuống swap nếu bật swap). Khác với biến môi trường, nó không tự động kế thừa như <code>process.env</code>, nhưng tiến trình cùng quyền vẫn đọc được nếu mở đúng đường dẫn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Áp dụng Phép thử Mở mã nguồn:</strong> tách sạch mã nguồn với bí mật sao cho bấm Public kho Git ngay lúc này cũng không lộ một mật khẩu, khoá API hay khoá ký nào.</li>
  <li><strong>Tránh xa 6 cấm địa:</strong> tuyệt đối không để bí mật trong Git (kể cả repo Private), thư mục web công khai, gói frontend (<code>NEXT_PUBLIC_*</code>), tầng ảnh Docker/log CI, log ứng dụng/URL/route debug, hay tin nhắn chat.</li>
  <li><strong>Dùng <code>.env</code> đúng vai:</strong> giữ <code>.env</code> ngoài Git, commit <code>.env.example</code>, tận dụng quy tắc biến môi trường hệ điều hành luôn thắng <code>.env</code>, và dùng sẵn <code>node --env-file</code> / <code>process.loadEnvFile()</code> khi dev cục bộ.</li>
  <li><strong>Cấm viết khoá dự phòng mặc định:</strong> bỏ hẳn <code>process.env.JWT_SECRET || 'dev-secret'</code> và <code>&#36;{JWT_SECRET:default}</code>; kiểm tra fail-fast lúc khởi động và che bí mật trong <code>toString()</code> / <code>toJSON()</code> / bộ lọc log.</li>
  <li><strong>Lên đời Secret Manager khi dự án lớn:</strong> mã hoá lúc nghỉ (AES-256-GCM / KMS), phân quyền tối thiểu RBAC theo từng dịch vụ, giữ audit log sạch và hỗ trợ xoay khoá có phiên bản không gián đoạn.</li>
  <li><strong>Khoá nốt các biên giới lúc chạy:</strong> chặn dotfile (trừ <code>/.well-known/</code>) bằng <code>404</code> ở nginx/Express, giữ <code>/health</code> sạch, và lọc biến môi trường bằng danh sách trắng trước khi gọi tiến trình con.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Secrets Management Cheat Sheet</span><span class="lc-sub">Tài liệu chuẩn mực về vòng đời bí mật, mã hoá lưu trữ, CI/CD, container và các hệ thống Secret Manager trên cloud.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Ấn bản chính thức 2025 ánh xạ lỗi quản lý bí mật vào A02:2025 Security Misconfiguration, A04:2025 Cryptographic Failures và A07:2025 Authentication Failures.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/798.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-798: Use of Hard-coded Credentials</span><span class="lc-sub">Phân loại lỗ hổng chuẩn quốc tế, các kiểu lỗi thường gặp và biện pháp phòng ngừa cho mật khẩu/khoá viết cứng.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — III. Config</span><span class="lc-sub">Nguyên tắc kiến trúc kinh điển về tách sạch cấu hình khỏi mã nguồn và Phép thử Mở mã nguồn.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/cli.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu CLI Node.js (--env-file)</span><span class="lc-sub">Hướng dẫn chính thức về cờ tích hợp sẵn <code>--env-file</code>, <code>--env-file-if-exists</code> và thứ tự ưu tiên biến môi trường của Node.js.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-boot/reference/features/external-config.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Boot Reference — Externalized Configuration</span><span class="lc-sub">Tài liệu chính thức về thứ tự ưu tiên cấu hình ngoài, kiểm tra <code>@ConfigurationProperties</code> và đọc bí mật gắn RAM qua <code>configtree:</code>.</span></span>
</a>
<a class="link-card" href="/courses/deploy-vps" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">Khoá học: Deploy lên VPS</span><span class="lc-sub">Thực hành triển khai lên VPS Linux gồm tệp biến môi trường cho systemd/Docker, phân quyền tệp và tăng cứng nginx.</span></span>
</a>
<a class="link-card" href="/courses/devsecops" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Khoá học: DevSecOps: Security in CI/CD</span><span class="lc-sub">Tự động hoá quét bí mật, xác thực cloud bằng OIDC không khoá tĩnh và chốt kiểm bảo mật trên đường ống triển khai.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.2 — Leaked secrets in Git history|||7.2 — Bí mật lộ trong lịch sử Git",
      slug: "sec-7-2-git",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tận gốc vì sao git rm .env không xoá được bí mật khỏi .git/objects, thực hành nguyên tắc vàng xoay và thu hồi khoá ngay trước khi dọn lịch sử bằng git-filter-repo, tự viết máy quét Regex + Shannon Entropy rồi chạy gitleaks thật, dựng rào chắn 4 lớp (pre-commit hook, GitHub Push Protection, CI fetch-depth: 0, Spring Boot) cùng 8 test hồi quy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.2 · Secrets and configuration</span>
<h2>Deleting a file in Git does not erase the secret — rotate first, scrub history second, and block leaks with gitleaks</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Lesson 7.1</a>, you learned that secrets must never live inside a Git repository. Yet almost every developer eventually hits the same panic moment: a late-night <code>git add . &amp;&amp; git push</code> accidentally uploads <code>.env</code>, an AWS key, or a PostgreSQL password. Most beginners immediately run <code>git rm .env</code>, commit, push, see the file disappear on GitHub, and breathe a sigh of relief — not realising the secret is still sitting intact inside <code>.git/objects</code>, forks, and automated scraper caches. Leaked secrets in version control sit squarely under <strong>CWE-540</strong> (Inclusion of Sensitive Information in Source Code), <strong>CWE-798</strong> (Use of Hard-coded Credentials), and <strong>CWE-312</strong> (Cleartext Storage of Sensitive Information), mapping in <strong>OWASP Top 10:2025</strong> to <strong>A02:2025 Security Misconfiguration</strong> (previously <strong>A05:2021</strong>), <strong>A04:2025 Cryptographic Failures</strong> (previously <strong>A02:2021</strong>), and <strong>A03:2025 Software Supply Chain Failures</strong> (new in 2025 when leaked Git or CI tokens compromise repositories). In this lesson, you will look inside <code>.git/objects</code> to see why <code>git rm</code> fails, follow the golden incident rule (<strong>rotate and revoke first, rewrite history second</strong>), build a Regex + Shannon Entropy secret scanner from scratch, run real <code>gitleaks</code> and <code>git-filter-repo</code>, wire up a four-layer guardrail stack (including Spring Boot), and lock it all down with eight automated regression tests.</p>

<div class="callout warn"><strong>Ethical boundary first:</strong> every Git leak inspection, secret scan, key-revocation simulation, and history-scrubbing demo in this lesson runs strictly inside temporary disposable Git repositories on your own machine using synthetic fake tokens (such as dummy Base32 AWS IDs and fake <code>ghp_</code> strings). Never run secret scanners against other people's public GitHub repositories to extract or test real credentials — testing someone else's leaked key against a live API is unauthorised access even if they left the key in public view.</div>

<h3>1. Why deleting .env in the next commit does NOT erase a secret (looking inside .git)</h3>
<p>Start with an everyday picture. Many people imagine Git as a <strong>whiteboard</strong>: if you write a password by mistake and wipe it off in the next step, it is gone. That mental model is dangerously wrong. Git is actually a <strong>permanent, append-only accounting ledger</strong> (or a bound photo album where every commit glues in a new page and never tears out an old one). When commit #1 adds <code>.env</code>, Git saves the exact bytes of <code>.env</code> as an immutable object. When commit #2 runs <code>git rm .env</code>, Git simply records a new snapshot saying <em>"commit #2's directory no longer points to that file"</em> — while commit #1 and the original file bytes remain untouched inside the <code>.git/objects</code> folder.</p>

<h4>How Git links commits, trees, and blobs</h4>
<p>To understand this from zero without jumping away (and if you want deeper coverage of Git internals, branching, and rebase, read the dedicated <a href="/courses/git">Git &amp; GitHub</a> course), remember Git's three core building blocks inside <code>.git/objects</code>:</p>
<ul>
  <li><strong>Blob (Binary Large Object):</strong> stores the raw content of one file (such as your <code>.env</code>), identified by the cryptographic hash of its bytes.</li>
  <li><strong>Tree:</strong> stores a directory listing mapping file names (<code>.env</code>, <code>app.js</code>) to blob hashes or sub-trees.</li>
  <li><strong>Commit:</strong> points to one root tree plus the hash of its parent commit(s), author name, timestamp, and commit message.</li>
</ul>
<p>Follow the pointer chain below to see why <code>git rm .env</code> leaves the secret completely intact:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">commit #2 (HEAD)</span><span class="lz-t">git rm .env</span><span class="lz-d">Points to a new tree without <code>.env</code>, AND keeps a parent link back to <code>commit #1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">commit #1 (parent)</span><span class="lz-t">add .env, app.js</span><span class="lz-d">Never modified or erased; still points to the original root directory snapshot (<code>tree #1</code>).</span></div>
  <div class="lz-step"><span class="lz-k">tree #1</span><span class="lz-t">Directory map</span><span class="lz-d">Maps filename <code>.env</code> directly to its immutable object hash (<code>038a0e2...</code>) inside <code>.git/objects</code>.</span></div>
  <div class="lz-step"><span class="lz-k">blob (.env)</span><span class="lz-t">Plaintext secret</span><span class="lz-d">Holds the exact bytes of <code>AWS_ACCESS_KEY_ID</code>, <code>DATABASE_URL</code>, and <code>GITHUB_TOKEN</code> intact.</span></div>
</div>

<h4>Five places a leaked secret keeps surviving after git push</h4>
<p>Because commit #2 points back to commit #1 as its parent, anyone who clones your repository downloads commit #1, its tree, and the <code>.env</code> blob automatically. Even worse, once a commit leaves your laptop via <code>git push</code>, copies multiply across places you cannot directly delete:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Old commits &amp; .git/objects</span><span class="lz-v">Every earlier commit keeps pointing to the original <code>.env</code> blob; <code>git log -p</code> or <code>git cat-file -p</code> prints it in seconds.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Branches, tags &amp; local reflog</span><span class="lz-v">Even if you rewrite <code>main</code>, an old release tag, feature branch, or <code>.git/logs</code> reflog entry keeps the secret object alive.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Dangling commits &amp; Pull Requests</span><span class="lz-v">On GitHub, force-pushing a branch does not immediately erase cached commits reachable by direct SHA hash or attached to closed Pull Requests — running <code>git fetch origin 'refs/pull/*/head'</code> can still pull orphaned PR commits into a local repo.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Forks, teammate laptops &amp; CI caches</span><span class="lz-v">Every fork, local clone on a classmate's laptop, and CI runner cache holds its own independent copy of the old history.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Automated public scraper bots</span><span class="lz-v">Continuous bots watch public GitHub push events and copy recognisable cloud/API keys within seconds to minutes of a push.</span></div>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-7-2-git-a1.webp" alt="Why deleting a secret file in a later Git commit does not erase it: above ground the latest commit looks clean after tossing the file into the trash, while underground the chained Git object history still preserves glowing copies of the golden key that branch out to forks, teammate laptops, and automated scraper bots."></p>
<p><em>Above:</em> above ground, running <code>git rm .env</code> makes your latest commit look spotless. Underground, the chained Git object archive still preserves the glowing golden key blob, and copies branch out to remote caches, forks, teammate clones, and automated scraper bots.</p>

<h4>Demo 1: Recovering .env from .git/objects after git rm</h4>

<p><strong>See it with your own eyes in a real local Git repository.</strong> Script <code>chay/sec-7-2-git/01-git-history-song-dai.mjs</code> creates a disposable Git repo in your OS temporary folder, commits a fake <code>.env</code> alongside <code>app.js</code>, panics and deletes <code>.env</code> with <code>git rm .env</code> plus <code>.gitignore</code> in commit #2, confirms <code>.env</code> no longer exists on disk, and then recovers the exact plaintext secrets directly from <code>.git/objects</code> using two standard Git commands:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-7-2-git/01-git-history-song-dai.mjs</span>
<span class="tok-comment">// Step 2: Developer deletes .env and adds .gitignore in commit 2</span>
git(tmpDir, ['rm', '.env']);
fs.writeFileSync(path.join(tmpDir, '.gitignore'), '.env&#92;n.env.*&#92;n!.env.example&#92;n');
git(tmpDir, ['add', '.gitignore']);
git(tmpDir, ['commit', '-m', 'fix: remove accidental .env and update gitignore']);
console.log('Files at HEAD (commit 2):', git(tmpDir, ['ls-files']).split('&#92;n').join(', '));
console.log('.env exists on disk now?', fs.existsSync(path.join(tmpDir, '.env')));

<span class="tok-comment">// Step 3: Anyone who clones the repo recovers the exact blob from .git/objects</span>
const objects = git(tmpDir, ['rev-list', '--all', '--objects'])
  .split('&#92;n')
  .filter((line) =&gt; line.endsWith(' .env'));
const blobHash = objects[0].split(' ')[0];
const blobType = git(tmpDir, ['cat-file', '-t', blobHash]);
const blobContent = git(tmpDir, ['cat-file', '-p', blobHash]);</code></pre>

<div class="out">=== BUOC 1: Lo tay git add . &amp;&amp; git commit dinh tep .env ===
Files at commit 1: .env, app.js

=== BUOC 2: Hot hoang xoa .env va them .gitignore o commit 2 ===
Files at HEAD (commit 2): .gitignore, app.js
.env exists on disk now? false

=== BUOC 3: Ke xau chi can 2 lenh Git de dao lai nguyen ven bi mat ===
Object .env van con song trong .git/objects:
  038a0e2bf08ff8d74c628545c83debe11eb9f17e .env

git cat-file -t 038a0e2bf08ff8d74c628545c83debe11eb9f17e -&gt; blob
git cat-file -p 038a0e2bf08ff8d74c628545c83debe11eb9f17e:
  | AWS_ACCESS_KEY_ID=AKIA************U3I5
  | DATABASE_URL=postgres://labflow:S3cr3t_P@ss_LabFlow_2026@db.internal:5432/labflow
  | GITHUB_TOKEN=ghp_9kLm****************************6jKl

Tom tat log 2 commit:
ca79037 fix: remove accidental .env and update gitignore
 .env       | 3 ---
 .gitignore | 3 +++
 2 files changed, 3 insertions(+), 3 deletions(-)
ae5802c feat: initial backend setup
 .env   | 3 +++
 app.js | 1 +
 2 files changed, 4 insertions(+)</div>

<p><em>About the output box:</em> the middle of the two fake keys is shown as <code>*</code> so that this course repository's own secret scanner (a gitleaks pre-commit hook) does not block the lesson — a nice proof that such a gate works; when you run the script yourself, <code>git cat-file -p</code> prints them in full.</p>

<p>Look closely at those lines: <code>.env exists on disk now? false</code>, yet <code>git cat-file -p 038a0e2bf08ff8d74c628545c83debe11eb9f17e</code> prints every single fake credential intact. Notice also why adding <code>.env</code> to <code>.gitignore</code> in commit #2 does not protect what was already committed: <code>.gitignore</code> only ignores <em>untracked</em> files going forward; it never rewrites past commits or untracks already-committed history.</p>

<p><strong>"What if..." quick reality checks:</strong></p>
<ul>
  <li><strong>What if I caught the mistake BEFORE running <code>git push</code>?</strong> That is the <em>only</em> scenario where nobody outside your laptop has seen the commit. You can immediately run <code>git reset --soft HEAD~1</code>, unstage <code>.env</code> with <code>git restore --staged .env</code>, add <code>.env</code> to <code>.gitignore</code>, and re-commit cleanly — then expire local reflog if you share the machine. Even then, double-check you never pushed to any backup remote.</li>
  <li><strong>What if I pushed to a Private GitHub repo for my SWP391 university team?</strong> You still treat the secret as exposed to every teammate's laptop, every CI runner that checked out the branch, and anyone who later joins or compromises a teammate's GitHub account. Rotate it anyway — especially if it is a shared cloud, payment, or production database credential.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I ran <code>git rm .env</code> and pushed, and GitHub no longer shows <code>.env</code> on the main page, so we are safe!"</strong> No. Deleting a file in a new commit only hides it from the latest directory snapshot (<code>HEAD</code>). Every single clone, pull, and <code>git log -p</code> still contains the full plaintext secret inside <code>.git/objects</code>. Furthermore, on GitHub anyone can click the "Commits" tab, open the previous commit, and read the red deleted lines directly in the browser.</p></div>

<h3>2. The golden rule when a secret leaks to Git: ROTATE FIRST, REWRITE HISTORY SECOND</h3>
<p>Use an everyday analogy you will never forget. Suppose you accidentally drop a sharp photo of your house key along with your street address into a public group chat. Deleting that chat message three minutes later does <em>not</em> protect your house — anyone who already saved a screenshot can walk to a locksmith and cut an identical copy. What is the <strong>first</strong> thing a sensible homeowner does? <strong>Change the door lock immediately</strong> so every copied photo becomes a useless scrap of metal. Only <em>after</em> the new lock is bolted onto the door do you clean up the chat message.</p>

<p>In production security, the exact same priority rule governs every Git secret leak: <strong>once a secret touches a remote Git server, assume it is compromised and rotate/revoke it FIRST — before you spend even one minute rewriting Git history.</strong></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Assume compromised</span><span class="lz-d">Do not waste 20 minutes debating "did a bot see it?". Treat any pushed secret as already copied.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Rotate &amp; revoke NOW</span><span class="lz-d">Use two-phase rotation when multiple services share a key: issue a new credential at the provider (AWS IAM, Stripe, PostgreSQL, R2, GitHub), deploy it everywhere, then revoke the old key and verify it fails (e.g., <code>aws sts get-caller-identity</code> returns <code>InvalidClientTokenId</code>, or <code>curl -H "Authorization: Bearer ghp_..." https://api.github.com/user</code> returns <code>401</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Audit access logs</span><span class="lz-d">Inspect provider logs (CloudTrail, Stripe API logs, DB logs, GitHub audit log) across the exposure window to confirm whether attackers made calls before revocation.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Scrub Git history</span><span class="lz-d">Remove the file or string from all commits with <code>git-filter-repo</code>, confirm nothing remains via <code>git log -S'AKIA' --all -p</code> and <code>gitleaks git</code>, force-push, and have teammates fresh-clone.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Install guardrails</span><span class="lz-d">Turn on pre-commit <code>gitleaks</code>, GitHub Push Protection, and CI scanning so the same slip can never reach Git again.</span></div>
</div>

<p><strong>Two production realities beginners often miss during Step 2:</strong></p>
<ul>
  <li><strong>Avoid taking down production with two-phase rotation:</strong> if a leaked key is shared across multiple microservices, workers, or cron jobs, revoking the old key <em>before</em> deploying the new key immediately triggers a production outage. Instead, use <strong>two-phase rotation</strong>: (1) issue the new key alongside the old one and roll it out to every service, then (2) revoke the old key and verify it returns <code>401</code> (if logs show active exploitation right now, emergency immediate revocation takes priority over brief downtime).</li>
  <li><strong>Check whether an old key is still live (including TruffleHog verification):</strong> when triaging an older repository, tools like <strong>TruffleHog</strong> go beyond regex/entropy scanning with a <strong>"verified"</strong> check — actively calling the provider API to test whether a discovered secret is still alive or already dead. Only ever run live verification against your <em>own</em> authorised repositories, never against someone else's repo.</li>
</ul>

<p><strong>Real verification commands for Step 2 and Step 4</strong> <em>(illustrative CLI commands — run against your own revoked keys and local repo)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># Step 2: Verify an old AWS IAM key is truly dead (expect: InvalidClientTokenId)</span>
AWS_ACCESS_KEY_ID=AKIA_OLD_KEY AWS_SECRET_ACCESS_KEY=OLD_SECRET aws sts get-caller-identity

<span class="tok-comment"># Step 2: Verify a revoked GitHub PAT is truly dead (OLD_GITHUB_TOKEN = the revoked token; expect: HTTP 401 Bad credentials)</span>
curl -i -H "Authorization: Bearer &#36;OLD_GITHUB_TOKEN" https://api.github.com/user

<span class="tok-comment"># Step 4: Check whether a secret prefix/string still exists anywhere in Git history</span>
git log -S'AKIA' --all -p</code></pre>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-7-2-git-a2.webp" alt="Incident response order when a secret leaks to Git: in the wrong top lane, scrubbing Git history while leaving the old key active still lets an attacker unlock the cloud server; in the right bottom lane, rotating and revoking the key first immediately blocks the stolen key, followed by scrubbing Git history and installing a scanner gate."></p>
<p><em>Above:</em> compare the two timelines. In the wrong top lane, scrubbing Git history while leaving the old key active leaves the cloud door wide open to anyone who already copied the key. In the right bottom lane, swapping the lock (rotating and revoking the key) kills the stolen key immediately, after which scrubbing history and adding a scanner gate finishes the cleanup cleanly.</p>

<div class="note-ct"><strong>Lesson from a real incident (15/11/2026 — always verify revocation actually kills the old credential!):</strong> An audit of a real student production project showed that after revoking old sessions on password change without verifying via a real request, stolen tokens remained usable for up to 30 days. The exact same rule applies to Git leaks: never stop at clicking "Rotate" — send a real test call with the leaked old key and confirm the provider rejects it (<code>401</code> or <code>InvalidClientTokenId</code>).</div>

<p><strong>Run the two timelines side by side (including two-phase rotation).</strong> Script <code>chay/sec-7-2-git/02-xoay-khoa-truoc-don-sau.mjs</code> creates a local mock billing provider and a temporary Git repo. An attacker bot copies <code>BILLING_API_KEY</code> from commit #1. In Branch A, the developer deletes <code>.env</code> in Git but forgets to rotate — and the bot still exports sensitive invoices with HTTP <code>200</code>. In Branch B, the developer runs <strong>two-phase rotation</strong>: Phase 1 issues <code>key_v2</code> and deploys it to backend services with zero downtime (HTTP <code>200</code>), Phase 2 revokes <code>key_v1</code> and verifies the stolen key fails with HTTP <code>401 KEY_REVOKED</code> while the backend keeps running smoothly, and Step 3 inspects the audit log:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-7-2-git/02-xoay-khoa-truoc-don-sau.mjs</span>
<span class="tok-comment">// Branch B: two-phase rotation BEFORE rewriting Git history (zero downtime)</span>
const issued = provider.handleRequest({ method: 'POST', path: '/admin/issue-key' }).body;
<span class="tok-comment">// Phase 1: deploy key_v2 to backend services and verify HTTP 200</span>
const rDeploy = provider.handleRequest({
  method: 'GET',
  path: '/api/billing/export',
  headers: { authorization: &#96;Bearer &#36;{issued.newKey}&#96;, 'x-caller': 'labflow-backend' },
});
<span class="tok-comment">// Phase 2: revoke key_v1 and confirm stolen key returns HTTP 401 KEY_REVOKED</span>
provider.handleRequest({
  method: 'POST',
  path: '/admin/revoke-key',
  headers: { 'x-key-id': 'key_v1' },
});
const r2 = provider.handleRequest({
  method: 'GET',
  path: '/api/billing/export',
  headers: { authorization: &#96;Bearer &#36;{stolenFromGit}&#96;, 'x-caller': 'attacker-bot' },
});
console.log(&#96;  Bot thu lai khoa cu (key_v1)   -&gt; HTTP &#36;{r2.status}&#96;, JSON.stringify(r2.body));</code></pre>

<div class="out">=== TINH HUONG: Bot da sao chep khoa tu commit #1 ===
Bot thu duoc khoa: lf_live_7b4e91...[masked]

=== NHANH A (SAI THU TU): Chi xoa .env trong Git, quen xoay khoa ===
Dev da xoa .env khoi HEAD. Bot goi API bang khoa da copy:
  GET /api/billing/export (stolen key_v1) -&gt; HTTP 200 {"status":"ok","keyId":"key_v1","exportedInvoices":42,"sensitive":true}

=== NHANH B (DUNG THU TU): Xoay hai pha (cap + deploy truoc, thu hoi sau) ===
  Pha 1: Da cap key_v2 va deploy len cac dich vu backend (khong sap production)
  Backend dung khoa moi (key_v2) -&gt; HTTP 200 {"status":"ok","keyId":"key_v2","exportedInvoices":42,"sensitive":true}
  Pha 2: Da thu hoi key_v1 sau khi dich vu chuyen sang key_v2
  Bot thu lai khoa cu (key_v1)   -&gt; HTTP 401 {"error":"KEY_REVOKED","keyId":"key_v1"}
  Backend sau thu hoi (key_v2)   -&gt; HTTP 200 {"status":"ok","keyId":"key_v2","exportedInvoices":42,"sensitive":true}

=== BUOC 3: Doc Audit Log de xem ke xau da kip goi gi truoc khi xoay ===
  [ALLOWED_200] actor=attacker-bot key=key_v1 action=billing.export
  [DONE] actor=incident-responder key=key_v2 action=key.issue_new
  [ALLOWED_200] actor=labflow-backend key=key_v2 action=billing.export
  [DONE] actor=incident-responder key=key_v1 action=key.revoke
  [BLOCKED_REVOKED] actor=attacker-bot key=key_v1 action=billing.export
  [ALLOWED_200] actor=labflow-backend key=key_v2 action=billing.export</div>

<p>Read that audit log from top to bottom. Even a few seconds of exposure let <code>attacker-bot</code> execute <code>billing.export</code> once (<code>ALLOWED_200</code>). That is why Step 3 (audit logs) is non-negotiable: revoking the key stops <em>future</em> damage, while reading the audit log tells you whether customer data was already exfiltrated during the leak window (see <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Lesson 9.3</a> and the <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> course for full incident handling).</p>

<h3>3. Build a secret scanner from scratch (Regex + Shannon Entropy) — then run real gitleaks</h3>
<p>Before blindly running a tool like <code>gitleaks</code>, build a working miniature version yourself in 60 lines of Node.js so you understand <em>exactly</em> how modern secret scanners catch leaks — and why they sometimes produce false positives or miss clever leaks.</p>

<p>Under the hood, tools such as <strong>Gitleaks</strong> and <strong>TruffleHog</strong> combine two complementary detection engines:</p>
<ol>
  <li><strong>Structured Regex Rules (Known Token Formats):</strong> Major cloud providers add distinctive prefixes and character sets specifically so scanners can recognise their keys instantly with near-zero false positives. For example:
    <ul>
      <li>AWS IAM Access Key IDs start with <code>AKIA</code> followed by 16 Base32 characters (<code>A–Z</code> and <code>2–7</code> — never <code>0</code>, <code>1</code>, <code>8</code>, or <code>9</code>!).</li>
      <li>Classic GitHub Personal Access Tokens start with <code>ghp_</code> followed by 36 alphanumeric characters (fine-grained tokens start with <code>github_pat_</code>).</li>
      <li>Stripe secret keys use <code>sk_live_</code> or <code>rk_live_</code>; PEM private keys start with <code>-----BEGIN ... PRIVATE KEY-----</code>.</li>
    </ul>
  </li>
  <li><strong>Shannon Entropy + Keyword Context (Catching Unknown / Custom Secrets):</strong> What about your own <code>JWT_SECRET</code> or custom internal API key that has no standard prefix? Scanners measure <strong>Shannon Entropy</strong> — the average amount of randomness (information) per character, measured in <em>bits per character</em>: <code>H = -sum(p(c) * log2(p(c)))</code>.
    <br><em>Quick worked-by-hand 4-character examples:</em> for <code>"aaaa"</code>, <code>p('a') = 1</code> and <code>log2(1) = 0</code>, so <code>H = 0</code> bits/char (zero randomness). For <code>"aabb"</code>, each letter has <code>p = 2/4 = 0.5</code> and <code>log2(0.5) = -1</code>, so <code>H = -(0.5*(-1) + 0.5*(-1)) = 1</code> bit/char. For <code>"abcd"</code>, all 4 characters are distinct with <code>p = 1/4 = 0.25</code> and <code>log2(0.25) = -2</code>, so <code>H = -4 * (0.25 * (-2)) = 2</code> bits/char.
    <br><em>Everyday analogy:</em> imagine drawing Scrabble tiles from a bag. A human placeholder like <code>change_me_in_local_env</code> repeats letters heavily (<code>e</code>, <code>_</code>, <code>n</code>, <code>l</code>), so its entropy is low (~3.39 bits/char). A cryptographically random secret like <code>8fK2mP9qX4vL7nR1tW6zB3yC5dH0jA2e</code> spreads across uppercase, lowercase, and digits almost uniformly, pushing entropy close to ~4.94 bits/char! Combining a sensitive variable name (<code>SECRET</code>, <code>TOKEN</code>, <code>API_KEY</code>) with a rule-specific entropy threshold (for example, Gitleaks' default <code>generic-api-key</code> rule starts around ~3.5 bits/char) catches random keys while ignoring safe placeholders in <code>.env.example</code>.</li>
</ol>

<p><strong>Quick JavaScript syntax note:</strong> inside our scanner below, <code>execFileSync('git', ['log', '--all', '-p', ...])</code> passes arguments as an array rather than concatenating a shell command string — applying the exact command-injection defence you learned in <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Lesson 1.3</a>. And <code>freq.set(ch, (freq.get(ch) ?? 0) + 1)</code> uses the nullish coalescing operator (<code>??</code>) to default unseen characters to <code>0</code> cleanly.</p>

<p><strong>Watch our custom Node.js scanner and real <code>gitleaks</code> (v8.30.1) scan the exact same leaked Git repo side by side.</strong> Script <code>chay/sec-7-2-git/03-may-quet-va-gitleaks.mjs</code> commits a clean <code>.env.example</code> plus a leaked <code>.env</code> (containing a fake Base32 AWS key, a fake GitHub token, and a random 32-char <code>JWT_SECRET</code>), deletes <code>.env</code> in commit #2, and scans full history with both engines:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-7-2-git/03-may-quet-va-gitleaks.mjs</span>
<span class="tok-comment">// Excerpt: Shannon entropy + structured rules + safe placeholder filtering</span>
export function shannonEntropy(str) {
  if (!str) return 0;
  const freq = new Map();
  for (const ch of str) freq.set(ch, (freq.get(ch) ?? 0) + 1);
  let h = 0;
  for (const count of freq.values()) {
    const p = count / str.length;
    h -= p * Math.log2(p);
  }
  return Number(h.toFixed(2));
}

const STRUCTURED_RULES = [
  { id: 'aws-access-key-id', regex: /&#92;b(AKIA[A-Z2-7]{16})&#92;b/g },
  { id: 'github-pat-classic', regex: /&#92;b(ghp_[A-Za-z0-9]{36})&#92;b/g },
  { id: 'postgres-password-uri', regex: /postgres(?:ql)?:&#92;/&#92;/[^:&#92;s"']+:([^@&#92;s"']{8,})@/gi },
];

<span class="tok-comment">// Real gitleaks CLI (v8.19+ modern command: &#96;gitleaks git&#96;, with --redact=80 so logs stay safe)</span>
const gl = spawnSync(
  'gitleaks',
  ['git', '--no-banner', '--no-color', '--redact=80', '--verbose', tmpDir],
  { encoding: 'utf8' }
);</code></pre>

<div class="out">=== PHAN A: Do Shannon Entropy giua chuoi gia va khoa ngau nhien ===
  Placeholder an toan     -&gt; entropy = 3.39 bits/char
  Mat khau yeu            -&gt; entropy = 4 bits/char
  JWT secret ngau nhien   -&gt; entropy = 4.94 bits/char

=== PHAN B: May quet tu viet quet toan bo lich su Git ===
Tim thay 3 bi mat (khong bao nham .env.example):
  [aws-access-key-id] 7e91af0 feat: add env and example -&gt; .env | entropy=3.92 | AKIA...U3I5 (len=20)
  [github-pat-classic] 7e91af0 feat: add env and example -&gt; .env | entropy=5.12 | ghp_...6jKl (len=40)
  [high-entropy-jwt_secret] 7e91af0 feat: add env and example -&gt; .env | entropy=4.94 | 8fK2...jA2e (len=32)

=== PHAN C: Chay gitleaks that tren cung kho Git ===
gitleaks exit code: 1
  Finding:     AKIA...
  Secret:      AKIA...
  RuleID:      aws-access-token
  Entropy:     3.921928
  File:        .env
  Line:        1
  Commit:      7e91af0c0ae49eac70cac03775821b93de162d1b
  Author:      Cuong Dev
  Email:       cuong@labflow.local
  Date:        2026-11-30T02:00:00Z
  Fingerprint: 7e91af0c0ae49eac70cac03775821b93de162d1b:.env:aws-access-token:1
  Finding:     ghp_9kLm...
  Secret:      ghp_9kLm...
  RuleID:      github-pat
  Entropy:     5.121928
  File:        .env
  Line:        2
  Commit:      7e91af0c0ae49eac70cac03775821b93de162d1b
  Author:      Cuong Dev
  Email:       cuong@labflow.local
  Date:        2026-11-30T02:00:00Z
  Fingerprint: 7e91af0c0ae49eac70cac03775821b93de162d1b:.env:github-pat:2
  Finding:     JWT_SECRET=8fK2mP...
  Secret:      8fK2mP...
  RuleID:      generic-api-key
  Entropy:     4.937500
  File:        .env
  Line:        3
  Commit:      7e91af0c0ae49eac70cac03775821b93de162d1b
  Author:      Cuong Dev
  Email:       cuong@labflow.local
  Date:        2026-11-30T02:00:00Z
  Fingerprint: 7e91af0c0ae49eac70cac03775821b93de162d1b:.env:generic-api-key:3
  INF 1 commits scanned.
  INF scanned ~216 bytes (216 bytes) in 56.1ms
  WRN leaks found: 3</div>

<p>Compare Part B and Part C line for line — that moment is pure clarity! Our 12-line <code>shannonEntropy</code> function computed <code>3.92</code>, <code>5.12</code>, and <code>4.94</code>; real <code>gitleaks</code> computed <code>3.921928</code>, <code>5.121928</code>, and <code>4.937500</code> on the exact same three findings, skipped <code>.env.example</code> completely, redacted the secrets in stdout thanks to <code>--redact=80</code>, and exited with code <code>1</code> (so CI or a Git hook can fail automatically). Notice also the modern Gitleaks command syntax (v8.19+): use <code>gitleaks git</code> for repository history, <code>gitleaks git --pre-commit --staged</code> for staged pre-commit checks, and <code>gitleaks dir</code> for plain directories without Git history (older commands <code>detect</code> and <code>protect</code> still exist for backwards compatibility).</p>

<div class="callout ok"><strong>Handling false positives and legacy repo debt (never turn off Gitleaks globally!):</strong>
<ul>
  <li><strong>Single fake test line (<code># gitleaks:allow</code>):</strong> append <code># gitleaks:allow</code> (or <code>// gitleaks:allow</code> in JS/Java) on a deliberate synthetic fixture line — always require PR review so nobody hides a real key behind it.</li>
  <li><strong>Specific historical finding (<code>.gitleaksignore</code>):</strong> paste the exact <code>Fingerprint</code> printed by Gitleaks (for example <code>7e91af0c0ae49eac70cac03775821b93de162d1b:.env:aws-access-token:1</code> from Demo 3 above) into a root <code>.gitleaksignore</code> file to silence a reviewed false positive without rewriting history.</li>
  <li><strong>Inherited legacy repo with 300+ commits full of old alerts (<code>--baseline-path</code>):</strong> first triage and rotate any real keys that are still alive. Then generate a baseline snapshot once (<code>gitleaks git --report-format json --report-path gitleaks-baseline.json .</code>) and run CI with <code>gitleaks git --baseline-path gitleaks-baseline.json --redact .</code> — known historical noise stops breaking every PR while <strong>any newly added secret is still blocked immediately</strong>.</li>
</ul></div>

<h3>4. Cleaning Git history properly (git-filter-repo) — and what rewriting history CANNOT undo</h3>
<p>Suppose you have <strong>already rotated and revoked</strong> the leaked keys and audited provider logs. Should you still clean the dead secret out of Git history? Yes — for three practical reasons: it stops future <code>gitleaks</code> CI scans from screaming about old commits forever, prevents leaking internal hostnames or database usernames, and removes accidental binary/key files from bloating clones.</p>

<p>How should you rewrite history cleanly? Compare the three tools you will hear about at work:</p>
<table>
  <thead>
    <tr>
      <th>Tool</th>
      <th>Status &amp; recommendation</th>
      <th>Typical command</th>
      <th>Notes</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>git-filter-repo</code></td>
      <td><strong>Officially recommended</strong> by both Git and GitHub Docs</td>
      <td><code>git filter-repo --invert-paths --path .env</code> or <code>--replace-text expressions.txt</code></td>
      <td>Fast, safe defaults (refuses dirty non-fresh clones unless <code>--force</code>), rewrites tags and removes old origin remote automatically to prevent accidental push.</td>
    </tr>
    <tr>
      <td>BFG Repo-Cleaner</td>
      <td>Good alternative for simple bulk file/string removal</td>
      <td><code>bfg --delete-files .env</code> or <code>bfg --replace-text passwords.txt</code></td>
      <td>Java-based; intentionally leaves the latest commit (<code>HEAD</code>) untouched unless cleaned first.</td>
    </tr>
    <tr>
      <td><code>git filter-branch</code></td>
      <td><strong>Deprecated</strong> by Git itself</td>
      <td><em>Avoid in new workflows</em></td>
      <td>Extremely slow on large repos and notorious for subtle data-loss traps; Git prints a deprecation warning recommending <code>git-filter-repo</code>.</td>
    </tr>
  </tbody>
</table>

<p><strong>Watch real <code>git-filter-repo</code> scrub a leaked repo to <code>gitleaks exit code: 0</code>, and then install a real pre-commit hook that stops the next mistake before a commit even exists.</strong> Script <code>chay/sec-7-2-git/04-don-lich-su-va-hook.mjs</code> verifies <code>gitleaks</code> fails (<code>exit 1</code>) even after <code>git rm .env</code>, runs <code>git-filter-repo --invert-paths --path .env --force</code> so <code>gitleaks</code> passes (<code>exit 0</code>), and then installs <code>.git/hooks/pre-commit</code> and attempts to commit a hardcoded AWS key:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-7-2-git/04-don-lich-su-va-hook.mjs</span>
<span class="tok-comment">// Part A: Scrub .env from every commit using git-filter-repo (AFTER rotating keys!)</span>
execFileSync('git-filter-repo', ['--invert-paths', '--path', '.env', '--force'], {
  cwd: tmpDir,
  encoding: 'utf8',
});

<span class="tok-comment">// Part B: Install .git/hooks/pre-commit running gitleaks on staged changes</span>
export function installGitleaksPreCommitHook(repoDir) {
  const hookPath = path.join(repoDir, '.git', 'hooks', 'pre-commit');
  const script = [
    '#!/bin/sh',
    'echo "[pre-commit] Dang quet thay doi staged bang gitleaks..."',
    'gitleaks git --pre-commit --staged --no-banner --no-color --redact',
    'status=&#36;?',
    'if [ "&#36;status" -ne 0 ]; then',
    '  echo "[pre-commit] CHAN COMMIT: Phat hien bi mat trong staged diff!"',
    '  exit 1',
    'fi',
    'echo "[pre-commit] OK: Khong phat hien bi mat."',
    'exit 0',
    '',
  ].join('&#92;n');
  fs.writeFileSync(hookPath, script, { mode: 0o755 });
  return hookPath;
}</code></pre>

<div class="out">=== PHAN A: Don lich su bang git-filter-repo (SAU KHI da xoay khoa) ===
1) Truoc khi don -&gt; gitleaks exit code: 1
   git log --all --oneline -- .env: dcdf6ff chore: remove .env via git rm
6c99e4e feat: initial commit with leaked .env
2) Sau git-filter-repo -&gt; gitleaks exit code: 0
   git log --all --oneline -- .env: (trong - da go sach)

=== PHAN B: Cai pre-commit hook chan bi mat truoc khi tao commit ===
3) Thu commit khoa viet cung -&gt; git commit exit code: 1
   [pre-commit] Dang quet thay doi staged bang gitleaks...
   WRN leaks found: 1
   [pre-commit] CHAN COMMIT: Phat hien bi mat trong staged diff!
4) Sua sang process.env roi commit -&gt; git commit exit code: 0
   [pre-commit] Dang quet thay doi staged bang gitleaks...
   INF no leaks found
   [pre-commit] OK: Khong phat hien bi mat.</div>

<p><strong>What <code>git-filter-repo</code> + <code>git push --force</code> STILL cannot erase on GitHub:</strong></p>
<ul>
  <li><strong>Forks created by other users:</strong> GitHub Docs explicitly warns that force-pushing your repo does <em>not</em> alter existing forks.</li>
  <li><strong>Cached commits and Pull Request refs:</strong> Old commit SHAs may still be viewable directly on GitHub or inside closed PR discussions until GitHub garbage-collects unreachable objects (for private repos, you can contact GitHub Support to request clearing cached views; for public repos, assume external mirrors copied it permanently).</li>
  <li><strong>Every teammate's local repository:</strong> Rewriting history changes every commit hash after the cleaned commit. Every teammate must discard their old branch (or make a fresh <code>git clone</code>) — never run plain <code>git pull</code> and merge!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — force-pushing scrubbed history without coordinating the team brings the leaked secret right back!</strong> Picture an SWP391 group or OJT squad of five developers. You carefully run <code>git-filter-repo</code> and <code>git push --force --all</code>. Ten minutes later, a teammate who still has the old history on their laptop runs <code>git pull</code> (creating a merge commit tying old leaked history to new clean history) and <code>git push</code>. Boom — the deleted <code>.env</code> commit is resurrected onto <code>main</code>! Always announce a brief push freeze, rewrite history, push cleaned branches/tags, and have every teammate either run a fresh <code>git clone</code> or <code>git fetch origin &amp;&amp; git reset --hard origin/main</code> (see <a href="/courses/git">Git &amp; GitHub</a> for safe history workflows).</p></div>

<h3>5. Four-layer guardrails: Pre-commit Hook, GitHub Push Protection, CI/CD — and Over in Spring Boot (Java)</h3>
<p>Humans get tired before deadlines. Relying on willpower ("I will always check <code>git diff</code> carefully") fails sooner or later. Mature engineering teams build <strong>four independent guardrail layers</strong> so even if one layer is skipped or bypassed, the next layer catches the leak:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Laptop</span><span class="lz-v">Strict <code>.gitignore</code> (<code>.env</code>, <code>.env.*</code>, <code>!.env.example</code>, <code>*.pem</code>, <code>*.p12</code>) + local pre-commit hook (<code>gitleaks git --pre-commit --staged</code> via Husky or the Python <code>pre-commit</code> framework). Catches slips in milliseconds before a commit exists.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Git Server</span><span class="lz-v"><strong>GitHub Push Protection</strong> (built into GitHub Secret Scanning). Rejects <code>git push</code> at the GitHub server gate if a known secret pattern is detected — even when a developer bypassed local hooks with <code>git commit --no-verify</code>. <em>Important limits:</em> by default, developers can click bypass with a stated reason, so organisations should enable <strong>delegated bypass</strong> (reviewer approval) and monitor bypass alerts. Free for public repos; private/org repos require a paid <strong>GitHub Secret Protection</strong> licence.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · CI/CD PR Gate</span><span class="lz-v">GitHub Actions running <code>gitleaks</code> with custom <code>.gitleaks.toml</code> rules (catching internal app prefixes) and <code>fetch-depth: 0</code> on every Pull Request (see <a href="/courses/github-actions">GitHub Actions</a> and <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Post-push &amp; OIDC</span><span class="lz-v">Secret Scanning alerts + partner response (providers in GitHub's partner program <em>may</em> automatically revoke or quarantine exposed public keys — for instance, AWS typically attaches a quarantine policy like <code>AWSCompromisedKeyQuarantine</code> and sends an alert rather than deleting the key, and actions vary by provider, so <strong>never rely on it — always rotate keys yourself</strong>) + eliminating long-lived static keys via short-lived OIDC tokens (covered in <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Lesson 7.1</a> and <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Lesson 7.3</a>).</span></div>
</div>

<p><strong>Production-ready <code>.gitleaks.toml</code> and GitHub Actions workflow</strong> <em>(this snippet is illustrative and not executed directly in this lesson; it mirrors the exact scanning behaviour demonstrated in Demos 3 and 4)</em>:</p>

<pre><code class="language-text"><span class="tok-comment"># .gitleaks.toml — extend default Gitleaks rules with custom internal tokens + safe test allowlist</span>
title = "LabFlow Gitleaks Config"

[extend]
useDefault = true

[[rules]]
id = "labflow-internal-token"
description = "Internal LabFlow service-to-service API token"
regex = '''&#92;b(lf_internal_[a-f0-9]{24})&#92;b'''
keywords = ["lf_internal_"]

[allowlist]
description = "Ignore intentional synthetic fixtures only"
paths = [
  '''^&#92;.env&#92;.example&#36;''',
  '''^test/fixtures/fake-tokens&#92;.json&#36;''',
]</code></pre>

<pre><code class="language-text"><span class="tok-comment"># .github/workflows/secret-scan.yml (illustrative — not executed in this lesson)</span>
name: Secret Scan (Gitleaks)
on:
  pull_request:
  push:
    branches: [main]

jobs:
  gitleaks:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout full history (CRITICAL: fetch-depth 0!)
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Install open-source Gitleaks binary and scan commits
        run: |
          curl -sSfL https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_linux_x64.tar.gz -o gitleaks.tar.gz
          tar -xzf gitleaks.tar.gz gitleaks
          ./gitleaks git --no-banner --redact --verbose .</code></pre>
<p><em>Licensing note for GitHub Actions:</em> you will often see tutorials using <code>gitleaks/gitleaks-action@v2</code>. That Action runs free on <strong>personal</strong> GitHub accounts, but on <strong>GitHub Organization</strong> repositories it requires a paid <code>GITLEAKS_LICENSE</code> secret — otherwise CI fails red immediately at a company! Installing the open-source (MIT-licensed) <code>gitleaks</code> CLI binary directly as shown above (and optionally passing <code>--baseline-path</code> on legacy repos) works on both personal and organisation repos without needing <code>GITLEAKS_LICENSE</code>.</p>

<p><strong>Over in Spring Boot (Java):</strong> Java and Spring Boot teams face the exact same Git leak traps — just under different filenames. Instead of <code>.env</code>, Spring developers most often leak secrets in three places: <code>src/main/resources/application.properties</code> or <code>application-prod.yml</code>, TLS/JWT keystores (<code>*.p12</code>, <code>*.jks</code>), and local Maven credentials (<code>settings.xml</code> — in Maven 3, user settings live outside the repo at <code>~/.m2/settings.xml</code>, so keep that file separated from the project and never copy it into Git; project-level <code>.mvn/settings.xml</code> was only introduced in Maven 4). Keep committed <code>application.yml</code> strictly placeholder-driven, put local dev overrides in an ignored profile file (<code>application-local.yml</code>), and block keystores in <code>.gitignore</code> <em>(illustrative Java/Spring snippet — not executed in this lesson; follows the exact same Git discipline as our Node.js demos)</em>:</p>

<pre><code class="language-text"><span class="tok-comment"># .gitignore for a Spring Boot + Maven/Gradle repository (illustrative)</span>
.env
.env.*
!.env.example
src/main/resources/application-local.yml
src/main/resources/application-local.properties
*.p12
*.jks
*.pem
*.key
<span class="tok-comment"># Maven 3 reads ~/.m2/settings.xml (keep it outside the repo!). Ignore stray copies &amp; Maven 4 project settings:</span>
settings.xml
.mvn/settings.xml

<span class="tok-comment"># src/main/resources/application.yml (SAFE to commit — zero hardcoded secrets)</span>
spring:
  datasource:
    url: &#36;{DB_URL}
    username: &#36;{DB_USERNAME}
    password: &#36;{DB_PASSWORD}
app:
  security:
    jwt-secret: &#36;{JWT_SECRET}
    <span class="tok-comment"># NEVER add a fallback secret like &#36;{JWT_SECRET:my-hardcoded-dev-secret}</span></code></pre>
<p><em>Spring syntax note:</em> <code>&#36;{DB_PASSWORD}</code> tells Spring Boot to resolve the value from an OS environment variable (or mounted <code>configtree:</code> file as shown in <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Lesson 7.1</a>) at startup, and to fail fast if the variable is missing. When you run locally on your laptop, start the app with <code>SPRING_PROFILES_ACTIVE=local</code> so Spring loads your Git-ignored <code>application-local.yml</code> — while the committed <code>application.yml</code> passes the Open-Source Test cleanly.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — <code>git commit --no-verify</code> plus default <code>actions/checkout@v4</code> (<code>fetch-depth: 1</code>) creates a double blind spot!</strong> First, local pre-commit hooks are <em>developer convenience</em>, not a security boundary: any developer in a rush can bypass them with <code>git commit --no-verify</code>, or forget to install hooks after a fresh clone. Second, in GitHub Actions, <code>actions/checkout@v4</code> defaults to a shallow clone of only <code>fetch-depth: 1</code> (just the single newest commit). If a developer commits <code>.env</code> in commit A and deletes it in commit B inside the same Pull Request, a shallow checkout misses commit A completely! Always pair local hooks with <strong>GitHub Push Protection</strong> and set <strong><code>fetch-depth: 0</code></strong> in CI.</p></div>

<h3>6. Attacker's lens: real-world Git secret breaches, detection, and advanced variants</h3>
<p>Real attackers do not guess your passwords by hand when leaked Git credentials hand them legitimate administrative access on a silver platter. Study three real-world patterns backed by official disclosures:</p>
<ul>
  <li><strong>Dropbox (October 2022 — official Dropbox security disclosure, November 2022):</strong> Threat actors phished employee credentials and gained access to Dropbox's GitHub organisation, copying 130 private repositories that contained some API keys used by Dropbox developers alongside employee details. <em>Lesson:</em> even a <strong>private</strong> GitHub repository is not a vault; when one developer account or laptop is compromised, every hardcoded key sitting in private Git history becomes collateral damage.</li>
  <li><strong>Toyota T-Connect (December 2017 – September 2022 — official Toyota Motor Corporation announcement, October 2022):</strong> As introduced in <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Lesson 7.1</a>, a contractor pushed source code containing a data-server access key to a public GitHub repository, where it remained exposed for nearly five years before discovery, potentially affecting 296,019 customer email addresses and management numbers. <em>Git-specific lesson:</em> without automated secret scanning in CI and Push Protection, a single accidental commit can sit undetected for years.</li>
  <li><strong>Automated public GitHub cloud-key scraping bots — documented $2,375 AWS crypto-mining bill &amp; NDSS 2019 study:</strong> Researchers Meli, McNiece, &amp; Reaves (<em>"How Bad Can It Git?"</em>, NDSS 2019) found secret leakage across over 100,000 public GitHub repositories with thousands of new keys exposed daily. In one widely cited real-world post-mortem, developer Andrew Hoffman (DevFactor, 2014/2015) accidentally pushed AWS keys to a public GitHub repo; automated bots grabbed the keys within minutes and spun up EC2 instances to mine cryptocurrency, racking up a <strong>$2,375 AWS bill</strong> over a few hours before he revoked the keys (AWS later waived the charge after verification). Students who push <code>.env</code> to a public repo overnight hit the exact same automated botnet pattern — which is why GitHub built its Secret Scanning Partner Program so providers <em>may</em> alert, quarantine (for example, AWS typically attaches <code>AWSCompromisedKeyQuarantine</code>), or revoke exposed public keys, though you must never rely on partner automation alone.</li>
</ul>

<p><strong>Four advanced leak variants that catch even experienced engineers (and frequently appear in security interviews):</strong></p>
<ol>
  <li><strong>Exposed <code>.git/</code> folder on a live VPS or web server:</strong> Even if your GitHub repo is 100% private, deploying by running <code>git clone</code> directly inside an nginx/Apache public document root exposes <code>https://your-site/.git/HEAD</code>, <code>/.git/config</code>, and <code>/.git/objects/</code>. Attackers use automated dump tools to reconstruct your entire Git history from HTTP! <em>Fix:</em> build and deploy artifacts cleanly without <code>.git</code> in the web root, and add <code>location ~ /&#92;.git { return 404; }</code> in nginx.</li>
  <li><strong>Secrets hidden outside normal source files:</strong> Developers remember <code>.env</code>, yet forget <code>.npmrc</code> (containing npm <code>_authToken</code>), <code>.netrc</code>, <code>id_ed25519</code> SSH private keys, database SQL dumps (<code>backup.sql</code>), Postman collection exports (<code>*.postman_collection.json</code>), and commit messages or PR descriptions where someone pasted a full <code>curl -H "Authorization: Bearer ..."</code> command!</li>
  <li><strong>Scanner evasion &amp; blind spots (false negatives):</strong> Regex + entropy scanners can miss secrets that are split across concatenated strings, Base64-encoded inside fixtures (note: modern <code>gitleaks</code> adds recursive decoding with <code>--max-decode-depth</code>, default 5), or buried inside compressed archives (<code>.zip</code>, <code>.jar</code>, <code>.sqlite</code> — Gitleaks defaults to <code>--max-archive-depth 0</code> unless explicitly enabled).</li>
  <li><strong>Leaking secrets via Docker build layers and CI logs:</strong> Even when your Git repository is completely clean, passing secrets via Dockerfile <code>ARG</code>/<code>ENV</code> or printing them in GitHub Actions logs leaks them in the next stage — which we tackle hands-on in <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Lesson 7.3</a>!</li>
</ol>

<p><strong>How to audit an existing Git repository you inherit at school or OJT (4-step detection workflow):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Full scan</span><span class="lz-t">Run gitleaks git</span><span class="lz-d">Run <code>gitleaks git --redact --report-format json --report-path report.json .</code> across the entire history, not just working files.</span></div>
  <div class="lz-step"><span class="lz-k">2. Triage</span><span class="lz-t">Real vs. dummy</span><span class="lz-d">Separate real live credentials from obvious test fixtures; check if a key is still active (e.g., via provider test calls or TruffleHog verification on your own repo — never assume an old commit is dead).</span></div>
  <div class="lz-step"><span class="lz-k">3. Rotate first</span><span class="lz-t">Kill live keys</span><span class="lz-d">Rotate and revoke every real finding immediately (two-phase if shared across live services), verify HTTP <code>401</code> on old keys, and inspect provider audit logs.</span></div>
  <div class="lz-step"><span class="lz-k">4. Clean &amp; lock</span><span class="lz-t">Scrub or baseline</span><span class="lz-d">Scrub with <code>git-filter-repo</code> (or create a <code>--baseline-path</code> / <code>.gitleaksignore</code> for triaged legacy noise so new leaks still fail CI), commit <code>.gitleaks.toml</code>, and enable Push Protection + CI scanning.</span></div>
</div>

<h3>7. Lock it down with automated regression tests</h3>
<p>Just like every security control in this course, your Git secret defences should be backed by automated tests that prove each guarantee holds. Script <code>chay/sec-7-2-git/05-test-hoi-quy-git-secrets.mjs</code> runs eight real tests via Node's built-in test runner (<code>node --test</code>), verifying Shannon entropy separation, zero false positives on <code>.env.example</code>, multi-commit history detection after <code>git rm</code>, two-phase rotation (issue, deploy, then revoke so the old key returns HTTP <code>401 KEY_REVOKED</code> while the new key returns <code>200</code>), real <code>gitleaks git</code> failure before cleanup and exit <code>0</code> after <code>git-filter-repo</code>, pre-commit hook blocking vs. allowing, and <code>git check-ignore</code> rules:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node --test chay/sec-7-2-git/05-test-hoi-quy-git-secrets.mjs</span>
<span class="tok-comment">// Excerpt: verifying git-filter-repo + gitleaks exit 0 and pre-commit hook enforcement</span>
test('6. git-filter-repo go sach .env khoi lich su va gitleaks git tra ma 0', () =&gt; {
  const repo = makeTempRepo();
  try {
    fs.writeFileSync(path.join(repo, 'index.js'), 'export const ok = true;&#92;n');
    fs.writeFileSync(path.join(repo, '.env'), &#96;GITHUB_TOKEN=&#36;{FAKE_GH_TOKEN}&#92;n&#96;);
    git(repo, ['add', '.']);
    git(repo, ['commit', '-m', 'initial leak']);

    execFileSync('git-filter-repo', ['--invert-paths', '--path', '.env', '--force'], {
      cwd: repo,
      encoding: 'utf8',
    });
    assert.equal(git(repo, ['log', '--all', '--oneline', '--', '.env']), '');

    const res = spawnSync('gitleaks', ['git', '--no-banner', '--no-color', '--redact', repo], {
      encoding: 'utf8',
    });
    assert.equal(res.status, 0);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});</code></pre>

<div class="out">✔ 1. shannonEntropy phan biet placeholder yeu voi khoa ngau nhien (1.29675ms)
✔ 2. scanText khong bao nham (false positive) tren .env.example sach (0.587667ms)
✔ 3. scanGitHistory van bat duoc bi mat du .env da bi xoa bang git rm (113.5535ms)
✔ 4. Xoay khoa hai pha (cap -&gt; deploy -&gt; thu hoi) khien khoa cu tra 401 KEY_REVOKED, khoa moi 200 (0.559042ms)
✔ 5. gitleaks git tra ma thoat 1 du .env da bi xoa o commit sau (194.161208ms)
✔ 6. git-filter-repo go sach .env khoi lich su va gitleaks git tra ma 0 (541.917208ms)
✔ 7. pre-commit hook chan commit chua khoa gia va cho phep commit dung process.env (752.79875ms)
✔ 8. git check-ignore xac nhan .env va *.pem bi bo qua con .env.example duoc giu (44.973541ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1734.629125</div>

<h3>8. How teams prevent and respond to Git secret leaks in production</h3>
<p>Before shipping code during your OJT internship or a team project, memorise the difference between <strong>half-measures that feel safe</strong> and <strong>practices that actually hold under pressure</strong>:</p>
<table>
  <thead>
    <tr>
      <th>Insufficient fix (people think it is enough)</th>
      <th>Why it fails</th>
      <th>Production-grade fix</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Running <code>git rm .env &amp;&amp; git commit &amp;&amp; git push</code></td>
      <td>The <code>.env</code> blob stays intact inside <code>.git/objects</code> and commit history forever</td>
      <td>Rotate &amp; revoke the secret FIRST, audit logs, then scrub with <code>git-filter-repo</code></td>
    </tr>
    <tr>
      <td>Scrubbing Git history first, rotating keys "later today"</td>
      <td>Bots or forks that copied the key within seconds keep full access until revocation</td>
      <td>Always revoke/rotate within minutes and verify HTTP <code>401</code> before touching Git history</td>
    </tr>
    <tr>
      <td>Keeping the repository Private and skipping secret scanning</td>
      <td>Teammate laptops, CI caches, contractors, or one phished GitHub account expose all private repos</td>
      <td>Treat every repo as potentially public; run <code>gitleaks</code> in CI on every private repo, and enable GitHub Secret Scanning &amp; Push Protection with <strong>delegated bypass</strong> + bypass alerts where the org holds a <strong>GitHub Secret Protection</strong> licence</td>
    </tr>
    <tr>
      <td>Installing only a local pre-commit hook</td>
      <td>Developers can skip hooks via <code>git commit --no-verify</code> or forget to install hooks after cloning</td>
      <td>Combine local hook + server-side GitHub Push Protection (with delegated bypass) + required CI check with <code>fetch-depth: 0</code></td>
    </tr>
    <tr>
      <td>Running <code>git filter-branch</code> and force-pushing without telling teammates</td>
      <td><code>filter-branch</code> is deprecated/error-prone, and a teammate running <code>git pull</code> merges leaked history back in</td>
      <td>Use <code>git-filter-repo</code>, freeze pushes briefly, force-push cleaned refs, and require fresh clones from the team</td>
    </tr>
    <tr>
      <td>Turning off <code>gitleaks</code> globally because unit tests contain fake keys or old commits are noisy</td>
      <td>Disabling the scanner removes protection for the entire codebase</td>
      <td>Keep scanner strict; use narrow <code>.gitleaks.toml</code> allowlists, reviewed <code># gitleaks:allow</code>, <code>.gitleaksignore</code> fingerprints, or <code>--baseline-path</code> for triaged legacy debt</td>
    </tr>
    <tr>
      <td>Deploying to VPS by running <code>git clone</code> inside nginx public root</td>
      <td>Visitors can download <code>/.git/config</code> and objects over HTTP to rebuild private history</td>
      <td>Never place <code>.git</code> in web root; block <code>/.git</code> with HTTP <code>404</code> in nginx</td>
    </tr>
  </tbody>
</table>

<p><strong>Company PR review &amp; incident checklist (cross-reference <a href="/courses/git">Git &amp; GitHub</a>, <a href="/courses/github-actions">GitHub Actions</a>, and <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>):</strong></p>
<ol>
  <li><strong>Verify <code>.gitignore</code> on Day 1:</strong> block <code>.env</code>, <code>.env.*</code> (except <code>!.env.example</code>), <code>*.pem</code>, <code>*.key</code>, <code>*.p12</code>, <code>*.jks</code>, <code>application-local.yml</code>, and <code>.npmrc</code> before the very first commit.</li>
  <li><strong>Configure GitHub Push Protection properly:</strong> free on all public repositories, while private/organisation repos require a paid <strong>GitHub Secret Protection</strong> licence. Because Push Protection lets developers bypass with a reason by default, organisations should turn on <strong>delegated bypass</strong> (designated reviewers approve bypasses) and monitor bypass alerts — and pair it with open-source <code>gitleaks</code> in CI.</li>
  <li><strong>Require green <code>gitleaks</code> CI with <code>fetch-depth: 0</code>:</strong> make it a branch-protection required status check on <code>main</code> so no PR can merge without scanning every commit in the PR.</li>
  <li><strong>Audit PR diffs for indirect secret files:</strong> watch for Postman exports, SQL dumps, hardcoded bearer tokens in test files, and accidental <code>curl</code> commands in commit messages or PR comments.</li>
  <li><strong>Keep a one-page Key Rotation Runbook &amp; cloud billing alarms:</strong> list every external provider (DB, Redis, R2/S3, Stripe, OAuth, GitHub PAT) with the exact two-phase rotation steps to complete in under five minutes — and set strict cloud budget/billing alerts so an accidental public push cannot silently run up a $2,375+ crypto-mining bill overnight.</li>
  <li><strong>Escalate personal data breaches beyond Audit Log:</strong> if provider/DB audit logs show that a leaked key was used to access or export personal/customer data, do not stop at rotating the key — trigger your company's <strong>data breach notification &amp; incident reporting process</strong> immediately (escalating to security, legal/DPO, regulators, and affected users as required by data protection laws such as Vietnam's Decree 13/2023/ND-CP or GDPR's 72-hour rule; see <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Lesson 9.3</a>).</li>
  <li><strong>Never shame — fix fast:</strong> good engineering cultures treat an accidental push as a tooling gap to fix quickly (rotate in 5 minutes, improve guardrails), because fear makes people try to hide leaks with <code>git rm</code> instead of rotating immediately!</li>
</ol>

<h3>9. What interviewers will ask</h3>
<ul>
  <li><strong>Question 1: "You just accidentally ran <code>git push</code> with a production <code>.env</code> containing AWS and PostgreSQL credentials. Walk me through your exact steps in the next 30 minutes."</strong><br>
  <em>Concise model answer:</em> "Step 1: Assume the keys are already compromised — do not waste time deleting files in Git first. Step 2: Immediately rotate and revoke the AWS IAM key and PostgreSQL password at the providers (using two-phase rotation if multiple services share them: issue and deploy first, then revoke), and verify the old credentials return authentication failures (<code>InvalidClientTokenId</code> / <code>401</code>). Step 3: Check CloudTrail and database audit logs across the exposure window for any unauthorised access (and trigger breach notification if personal data was exposed). Step 4: Clean the commit history with <code>git-filter-repo --invert-paths --path .env</code>, verify with <code>git log -S'AKIA' --all -p</code>, force-push, and instruct every teammate to do a fresh clone. Step 5: Enable pre-commit <code>gitleaks</code>, GitHub Push Protection, and CI scanning so it cannot recur."</li>
  <li><strong>Question 2: "Why is a local pre-commit hook running <code>gitleaks</code> not enough on its own, and what common GitHub Actions configuration mistake breaks secret scanning in CI?"</strong><br>
  <em>Concise model answer:</em> "A local pre-commit hook runs on the developer's laptop, so it can be skipped with <code>git commit --no-verify</code> or missing on a newly cloned machine — it is a fast feedback loop, not enforcement. You need server-side GitHub Push Protection (ideally with delegated bypass) and a required CI gate. In GitHub Actions, the classic mistake is leaving <code>actions/checkout@v4</code> at its default <code>fetch-depth: 1</code>, which only checks out the newest commit and misses a secret added in an earlier commit of the same Pull Request; you must set <code>fetch-depth: 0</code>."</li>
  <li><strong>Question 3: "How do secret scanners like Gitleaks detect custom internal secrets that do not have a famous prefix like <code>AKIA</code> or <code>ghp_</code>?"</strong><br>
  <em>Concise model answer:</em> "They combine structured regex rules with <strong>Shannon entropy</strong> and keyword context. The exact entropy threshold depends on the rule — Gitleaks' default <code>generic-api-key</code> rule starts around ~3.5 bits/char (and structured rules like AWS <code>AKIA...</code> match keys around ~3.92 bits/char as in Demo 3), while long, cryptographically random secrets typically exceed 4 bits/char (far above placeholders like <code>change_me_in_local_env</code> at ~3.39 bits/char). When a high-entropy string sits next to keywords like <code>SECRET</code>, <code>TOKEN</code>, or <code>API_KEY</code>, generic rules flag it — and teams can also define exact custom regex patterns for their internal token prefixes inside <code>.gitleaks.toml</code>."</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all five local scripts and read every output line:</strong> run <code>node chay/sec-7-2-git/01-git-history-song-dai.mjs</code>, <code>02-xoay-khoa-truoc-don-sau.mjs</code>, <code>03-may-quet-va-gitleaks.mjs</code>, <code>04-don-lich-su-va-hook.mjs</code>, and <code>node --test chay/sec-7-2-git/05-test-hoi-quy-git-secrets.mjs</code>. Notice how your custom <code>shannonEntropy</code> values match real <code>gitleaks</code> to the second decimal place.</li>
    <li><strong>Implement a custom internal token detector:</strong> open <code>chay/sec-7-2-git/03-may-quet-va-gitleaks.mjs</code> and locate the exact <code>// TODO (Bai tap Thuc hanh)</code> marker above <code>detectInternalTokens(text)</code>. Implement the function so it scans line by line, skips any line containing <code>gitleaks:allow</code>, finds every token matching <code>lf_internal_[a-f0-9]{24}</code> (case-insensitive), and returns an array of objects <code>{ ruleId: 'labflow-internal-token', entropy: shannonEntropy(token), preview: maskSecret(token) }</code>.</li>
    <li><strong>Lock it in with Test #9:</strong> import <code>detectInternalTokens</code> in <code>chay/sec-7-2-git/05-test-hoi-quy-git-secrets.mjs</code> and add Test #9 proving that a real-looking fake token <code>INTERNAL_KEY=lf_internal_a1b2c3d4e5f60718293a4b5c</code> returns 1 finding with <code>ruleId === 'labflow-internal-token'</code>, while a line marked with <code># gitleaks:allow</code> returns <code>0</code> findings.</li>
    <li><strong>Audit one of your own Git repos right now:</strong> run <code>gitleaks git --no-banner --redact .</code> inside a personal or university Git project and verify <code>git check-ignore .env</code> returns exit code <code>0</code>. If any real key ever appears, rotate it first!</li>
  </ol>
  <p><strong>Done when:</strong> <code>node --test chay/sec-7-2-git/05-test-hoi-quy-git-secrets.mjs</code> reports <code>tests 9</code>, <code>pass 9</code>, <code>fail 0</code>, and your own repository passes <code>gitleaks git</code> with zero unrotated findings.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Git Blob &amp; .git/objects</span><span class="v">The immutable content-addressed file storage inside Git; deleting a file in a new commit leaves its old blob untouched in history.</span></div>
  <div class="kv"><span class="k">Rotate First, Scrub Second</span><span class="v">The mandatory incident order for Git leaks: revoke and replace compromised keys immediately before rewriting repository history.</span></div>
  <div class="kv"><span class="k">Gitleaks</span><span class="v">An open-source secret scanner that inspects Git history (<code>gitleaks git</code>), staged commits (<code>--pre-commit --staged</code>), and directories using regex + entropy rules.</span></div>
  <div class="kv"><span class="k">Shannon Entropy</span><span class="v">A measure of character randomness (bits per character) used by secret scanners to tell high-randomness keys apart from human placeholders.</span></div>
  <div class="kv"><span class="k">git-filter-repo</span><span class="v">The officially recommended tool for rewriting Git history to purge files (<code>--invert-paths</code>) or replace secret strings (<code>--replace-text</code>), replacing deprecated <code>git filter-branch</code>.</span></div>
  <div class="kv"><span class="k">Pre-commit Hook</span><span class="v">A local script in <code>.git/hooks/pre-commit</code> that runs before Git creates a commit and aborts the commit if a secret is detected in staged changes.</span></div>
  <div class="kv"><span class="k">GitHub Push Protection</span><span class="v">Server-side secret scanning at GitHub that blocks <code>git push</code> when known credential formats appear (free on public repos; private/org repos need a Secret Protection licence, and orgs should enable delegated bypass + bypass alerts).</span></div>
  <div class="kv"><span class="k">Shallow Clone Trap (fetch-depth)</span><span class="v">The CI pitfall where <code>actions/checkout</code> defaults to <code>fetch-depth: 1</code>, missing secrets committed earlier in the same Pull Request unless set to <code>fetch-depth: 0</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong><code>git rm .env</code> never erases a secret:</strong> Git is an append-only ledger; old blobs remain readable in <code>.git/objects</code>, forks, teammate clones, and remote caches.</li>
  <li><strong>Always rotate and revoke FIRST:</strong> assume any pushed secret was copied within seconds — replace and revoke it immediately, verify HTTP <code>401</code> on the old key, and audit provider logs before rewriting Git history.</li>
  <li><strong>Understand how scanners work:</strong> combine structured regex rules (like Base32 <code>AKIA...</code> and <code>ghp_...</code>) with Shannon entropy and keyword context, plus custom <code>.gitleaks.toml</code> rules for internal tokens.</li>
  <li><strong>Clean history properly with <code>git-filter-repo</code>:</strong> avoid deprecated <code>git filter-branch</code>, coordinate a brief push freeze, and make every teammate fresh-clone so nobody merges leaked commits back onto <code>main</code>.</li>
  <li><strong>Build four guardrail layers:</strong> <code>.gitignore</code> + local pre-commit hook (<code>gitleaks git --pre-commit --staged</code>), server-side GitHub Push Protection, CI scanning with <code>fetch-depth: 0</code>, and short-lived credentials.</li>
  <li><strong>Watch the overlooked surfaces:</strong> protect Spring Boot <code>application-local.yml</code> / keystores (<code>*.p12</code>, <code>*.jks</code>), <code>.npmrc</code>, commit messages, and never expose <code>/.git</code> inside a live web server root.</li>
</ul>

<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Gitleaks Official Repository &amp; Docs</span><span class="lc-sub">Installation, modern CLI commands (<code>gitleaks git</code>, <code>--pre-commit --staged</code>), <code>.gitleaks.toml</code> custom rules, and CI setup.</span></span>
</a>
<a class="link-card" href="https://github.com/newren/git-filter-repo" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">git-filter-repo Official Repository &amp; Manual</span><span class="lc-sub">The Git-recommended tool for safely purging files and replacing strings across repository history.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs: Removing Sensitive Data from a Repository</span><span class="lc-sub">Official step-by-step playbook covering <code>git-filter-repo</code>, rotating credentials, cached PR views, and coordinating collaborators.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/secret-scanning/about-secret-scanning" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs: Secret Scanning &amp; Push Protection</span><span class="lc-sub">How GitHub blocks leaked credentials at push time and partners with cloud providers to alert and revoke exposed keys.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Secrets Management Cheat Sheet</span><span class="lc-sub">Comprehensive guidance on secret lifecycles, rotation, CI/CD hygiene, and automated secret detection.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/540.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-540: Inclusion of Sensitive Information in Source Code</span><span class="lc-sub">Formal vulnerability classification and mitigations for secrets and credentials committed into source repositories.</span></span>
</a>
<a class="link-card" href="/courses/git" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Course: Git &amp; GitHub</span><span class="lc-sub">Deep dive into Git object internals (blob, tree, commit), reflog, interactive rebase, force-with-lease, and safe team workflows.</span></span>
</a>
<a class="link-card" href="/courses/github-actions" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Course: GitHub Actions</span><span class="lc-sub">Learn CI workflows, branch protection checks, checkout depth, and handling GitHub Secrets safely in pipelines.</span></span>
</a>
<a class="link-card" href="/courses/devsecops" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Course: DevSecOps: Security in CI/CD</span><span class="lc-sub">Automate secret scanning, SAST, dependency audits, and keyless OIDC cloud deployments across your delivery pipeline.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.2 · Bí mật và cấu hình</span>
<h2>Xoá tệp trong Git không hề xoá bí mật — xoay khoá trước, dọn lịch sử sau và chặn đứng bằng gitleaks</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Bài 7.1</a>, bạn đã biết bí mật tuyệt đối không được sống trong kho Git. Vậy nhưng hầu như lập trình viên nào rồi cũng có một tối sát deadline lỡ gõ <code>git add . &amp;&amp; git push</code> rồi đẩy luôn tệp <code>.env</code>, khoá AWS hay mật khẩu PostgreSQL lên GitHub. Phản xạ quen thuộc của người mới là cuống cuồng chạy <code>git rm .env</code>, commit, push, thấy trên GitHub không còn tệp <code>.env</code> nữa liền thở phào — mà không biết bí mật vẫn nằm nguyên vẹn trong <code>.git/objects</code>, các bản fork (nhân bản kho mã) và bộ nhớ đệm của bot quét tự động. Lộ bí mật trong hệ thống quản lý phiên bản (version control) nằm ngay tâm điểm của <strong>CWE-540</strong> (Inclusion of Sensitive Information in Source Code — đưa thông tin nhạy cảm vào mã nguồn), <strong>CWE-798</strong> (Use of Hard-coded Credentials — viết cứng thông tin xác thực) và <strong>CWE-312</strong> (Cleartext Storage of Sensitive Information — lưu thông tin nhạy cảm dạng rõ), ánh xạ trong <strong>OWASP Top 10:2025</strong> vào <strong>A02:2025 Security Misconfiguration</strong> (Cấu hình bảo mật sai, trước là <strong>A05:2021</strong>), <strong>A04:2025 Cryptographic Failures</strong> (Lỗi mật mã, trước là <strong>A02:2021</strong>) và <strong>A03:2025 Software Supply Chain Failures</strong> (Lỗi chuỗi cung ứng phần mềm — mục mới 2025 khi token Git/CI bị lộ dẫn tới chiếm kho mã). Trong bài này, bạn sẽ nhìn thẳng vào bên trong <code>.git/objects</code> để thấy vì sao <code>git rm</code> vô tác dụng, nắm nguyên tắc vàng khi sự cố xảy ra (<strong>xoay và thu hồi khoá trước, dọn lịch sử sau</strong>), tự viết máy quét bí mật từ gốc bằng Regex + Shannon Entropy, chạy <code>gitleaks</code> và <code>git-filter-repo</code> thật, dựng rào chắn 4 lớp (kèm góc Spring Boot/Java), và khoá chặt bằng 8 bài test hồi quy tự động.</p>

<div class="callout warn"><strong>Luật đạo đức đặt lên đầu:</strong> mọi thao tác mổ xẻ lịch sử Git, quét bí mật, mô phỏng thu hồi khoá và dọn lịch sử trong bài đều chỉ chạy trên các kho Git tạm cục bộ ngay trên máy của bạn bằng các chuỗi khoá giả (như mã AWS Base32 giả và chuỗi <code>ghp_</code> giả). Tuyệt đối không chạy công cụ quét bí mật lên kho GitHub công khai của người khác để lấy hay thử khoá thật — thử một khoá bị lộ của người khác vào API thật vẫn là hành vi truy cập trái phép kể cả khi họ để hở ngoài công khai.</div>

<h3>1. Vì sao xoá .env trong commit sau KHÔNG xoá được bí mật? (Nhìn tận mắt bên trong .git)</h3>
<p>Bắt đầu từ một hình ảnh đời thường. Nhiều bạn hình dung Git giống như một <strong>tấm bảng trắng</strong>: lỡ viết mật khẩu lên bảng thì lấy khăn lau đi ở bước sau là sạch bóng. Mô hình tư duy đó sai hoàn toàn và cực kỳ nguy hiểm. Git thực chất là một <strong>cuốn sổ cái kế toán chỉ ghi nối tiếp (append-only ledger)</strong> — hoặc giống một quyển album ảnh đóng gáy cứng, mỗi lần commit là dán thêm một trang ảnh mới chứ không bao giờ xé trang cũ. Khi commit #1 thêm tệp <code>.env</code>, Git lưu nguyên vẹn từng byte của <code>.env</code> thành một đối tượng bất biến (immutable object). Khi commit #2 chạy <code>git rm .env</code>, Git chỉ dán thêm trang #2 ghi chú rằng <em>"thư mục ở thời điểm commit #2 không còn trỏ tới tệp đó nữa"</em> — còn trang #1 và toàn bộ nội dung <code>.env</code> vẫn nằm im vẹn nguyên trong thư mục ẩn <code>.git/objects</code>.</p>

<h4>Cách Git nối commit, tree và blob với nhau</h4>
<p>Để tự đủ ngay từ con số 0 mà không phải bỏ ngang bài (và nếu muốn đi sâu hơn vào kiến trúc bên trong Git, nhánh, <code>rebase</code> hay <code>reflog</code>, bạn đọc thêm ở khoá <a href="/courses/git">Git &amp; GitHub</a>), bạn chỉ cần nắm đúng 3 viên gạch lõi bên trong <code>.git/objects</code>:</p>
<ul>
  <li><strong>Blob (Binary Large Object — khối dữ liệu tệp):</strong> lưu nguyên nội dung của một tệp (chẳng hạn tệp <code>.env</code> của bạn), định danh bằng mã băm (hash) tính từ đúng nội dung byte của nó.</li>
  <li><strong>Tree (Cây thư mục):</strong> lưu danh sách thư mục ánh xạ tên tệp (<code>.env</code>, <code>app.js</code>) tới mã băm của blob hoặc thư mục con.</li>
  <li><strong>Commit (Bản ghi mốc lịch sử):</strong> trỏ tới một cây thư mục gốc kèm mã băm của commit cha (parent commit), tên tác giả, thời điểm và lời nhắn commit.</li>
</ul>
<p>Nhìn theo chuỗi con trỏ bên dưới để thấy rõ vì sao chạy <code>git rm .env</code> vẫn để bí mật sống nguyên vẹn:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">commit #2 (HEAD)</span><span class="lz-t">git rm .env</span><span class="lz-d">Trỏ tới cây thư mục mới không có <code>.env</code>, NHƯNG vẫn giữ liên kết cha ngược về <code>commit #1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">commit #1 (cha)</span><span class="lz-t">add .env, app.js</span><span class="lz-d">Không hề bị sửa hay xoá; vẫn trỏ thẳng tới ảnh chụp thư mục ban đầu (<code>tree #1</code>).</span></div>
  <div class="lz-step"><span class="lz-k">tree #1</span><span class="lz-t">Bản đồ thư mục</span><span class="lz-d">Ánh xạ tên tệp <code>.env</code> tới đúng mã băm đối tượng bất biến (<code>038a0e2...</code>) trong <code>.git/objects</code>.</span></div>
  <div class="lz-step"><span class="lz-k">blob (.env)</span><span class="lz-t">Bí mật dạng rõ</span><span class="lz-d">Giữ nguyên từng byte của <code>AWS_ACCESS_KEY_ID</code>, <code>DATABASE_URL</code> và <code>GITHUB_TOKEN</code>.</span></div>
</div>

<h4>5 nơi bí mật tiếp tục sống dai sau khi git push</h4>
<p>Vì commit #2 vẫn trỏ ngược về commit #1 làm commit cha, bất kỳ ai <code>git clone</code> kho mã của bạn đều tải trọn cả commit #1, cây thư mục lẫn blob <code>.env</code> về máy. Tệ hơn nữa, một khi commit đã rời máy tính của bạn qua lệnh <code>git push</code>, các bản sao lập tức nhân rộng ra nhiều nơi mà bạn không thể tự tay bấm xoá hết:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Commit cũ &amp; .git/objects</span><span class="lz-v">Mọi commit trước thời điểm xoá vẫn trỏ thẳng tới blob <code>.env</code> gốc; chỉ cần <code>git log -p</code> hoặc <code>git cat-file -p</code> là in ra hết trong vài giây.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Nhánh phụ, tag &amp; reflog</span><span class="lz-v">Dù bạn sửa nhánh <code>main</code>, một thẻ phát hành (tag) cũ, nhánh tính năng phụ hay nhật ký <code>.git/logs</code> (reflog — nhật ký dịch chuyển đầu nhánh) vẫn giữ đối tượng bí mật sống sót.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Commit mồ côi &amp; Pull Request</span><span class="lz-v">Trên GitHub, <code>git push --force</code> không xoá ngay các commit đã lưu đệm (cached) truy cập được bằng mã SHA trực tiếp hoặc gắn trong các Pull Request đã đóng — chỉ cần chạy <code>git fetch origin 'refs/pull/*/head'</code> là vẫn kéo được các commit mồ côi của PR về máy để xem.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Fork, máy đồng đội &amp; cache CI</span><span class="lz-v">Mọi bản fork, bản clone trên laptop các thành viên nhóm đồ án và bộ nhớ đệm của máy chạy CI đều giữ một bản lịch sử cũ hoàn toàn độc lập.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Bot quét công khai tức thì</span><span class="lz-v">Các bot tự động liên tục theo dõi luồng sự kiện push công khai trên GitHub và sao chép khoá cloud/API có định dạng nhận diện được chỉ trong vài giây đến vài phút.</span></div>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-7-2-git-a1.webp" alt="Vì sao xoá tệp bí mật ở commit sau không xoá được khoá trong Git: phía trên mặt đất commit mới nhất trông sạch sẽ sau khi bỏ tệp vào thùng rác, nhưng bên dưới tầng lịch sử đối tượng Git vẫn giữ nguyên bản sao phát sáng của chìa khoá vàng và lan ra các bản fork, máy đồng đội và bot quét tự động."></p>
<p><em>Hình trên:</em> phía trên mặt đất, chạy <code>git rm .env</code> khiến commit mới nhất trông sạch bong. Nhưng ngay bên dưới tầng mặt đất, chuỗi khung lịch sử đối tượng Git vẫn giữ nguyên bản sao phát sáng của chìa khoá vàng, rồi toả nhánh sang máy chủ từ xa, bản clone trên máy đồng đội và nam châm của bot quét tự động.</p>

<h4>Demo 1: Đào lại nguyên vẹn .env từ .git/objects sau lệnh git rm</h4>

<p><strong>Nhìn tận mắt trên một kho Git thật ngay trên máy bạn.</strong> Chương trình <code>chay/sec-7-2-git/01-git-history-song-dai.mjs</code> tạo một kho Git tạm trong thư mục tạm của hệ điều hành, commit tệp <code>.env</code> giả chung với <code>app.js</code>, rồi hốt hoảng xoá bằng <code>git rm .env</code> kèm <code>.gitignore</code> ở commit #2, xác nhận <code>.env</code> đã biến mất khỏi ổ đĩa, và cuối cùng đào lại nguyên vẹn từng dòng bí mật từ <code>.git/objects</code> chỉ bằng hai lệnh Git cơ bản:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node chay/sec-7-2-git/01-git-history-song-dai.mjs</span>
<span class="tok-comment">// Bước 2: Lập trình viên hốt hoảng xoá .env và thêm .gitignore ở commit 2</span>
git(tmpDir, ['rm', '.env']);
fs.writeFileSync(path.join(tmpDir, '.gitignore'), '.env&#92;n.env.*&#92;n!.env.example&#92;n');
git(tmpDir, ['add', '.gitignore']);
git(tmpDir, ['commit', '-m', 'fix: remove accidental .env and update gitignore']);
console.log('Files at HEAD (commit 2):', git(tmpDir, ['ls-files']).split('&#92;n').join(', '));
console.log('.env exists on disk now?', fs.existsSync(path.join(tmpDir, '.env')));

<span class="tok-comment">// Bước 3: Bất kỳ ai clone kho mã đều đào lại nguyên blob từ .git/objects</span>
const objects = git(tmpDir, ['rev-list', '--all', '--objects'])
  .split('&#92;n')
  .filter((line) =&gt; line.endsWith(' .env'));
const blobHash = objects[0].split(' ')[0];
const blobType = git(tmpDir, ['cat-file', '-t', blobHash]);
const blobContent = git(tmpDir, ['cat-file', '-p', blobHash]);</code></pre>

<div class="out">=== BUOC 1: Lo tay git add . &amp;&amp; git commit dinh tep .env ===
Files at commit 1: .env, app.js

=== BUOC 2: Hot hoang xoa .env va them .gitignore o commit 2 ===
Files at HEAD (commit 2): .gitignore, app.js
.env exists on disk now? false

=== BUOC 3: Ke xau chi can 2 lenh Git de dao lai nguyen ven bi mat ===
Object .env van con song trong .git/objects:
  038a0e2bf08ff8d74c628545c83debe11eb9f17e .env

git cat-file -t 038a0e2bf08ff8d74c628545c83debe11eb9f17e -&gt; blob
git cat-file -p 038a0e2bf08ff8d74c628545c83debe11eb9f17e:
  | AWS_ACCESS_KEY_ID=AKIA************U3I5
  | DATABASE_URL=postgres://labflow:S3cr3t_P@ss_LabFlow_2026@db.internal:5432/labflow
  | GITHUB_TOKEN=ghp_9kLm****************************6jKl

Tom tat log 2 commit:
ca79037 fix: remove accidental .env and update gitignore
 .env       | 3 ---
 .gitignore | 3 +++
 2 files changed, 3 insertions(+), 3 deletions(-)
ae5802c feat: initial backend setup
 .env   | 3 +++
 app.js | 1 +
 2 files changed, 4 insertions(+)</div>

<p><em>Về khung kết quả:</em> phần giữa hai khoá giả được thay bằng <code>*</code> để chính máy quét bí mật của kho bài giảng này (hook pre-commit gitleaks) không chặn bài — cũng là bằng chứng chốt chặn đó hoạt động thật; khi bạn tự chạy script, <code>git cat-file -p</code> sẽ in đầy đủ.</p>

<p>Đọc kỹ kết quả chạy thật đó: dòng <code>.env exists on disk now? false</code> báo tệp đã biến mất trên ổ đĩa, vậy mà <code>git cat-file -p 038a0e2bf08ff8d74c628545c83debe11eb9f17e</code> vẫn in ra trọn vẹn từng dòng khoá giả. Bạn cũng thấy rõ lý do việc thêm <code>.env</code> vào <code>.gitignore</code> ở commit #2 không cứu được commit #1: <code>.gitignore</code> chỉ bỏ qua các tệp <em>chưa được theo dõi (untracked)</em> về sau, tuyệt đối không tự xoá quá khứ đã commit.</p>

<p><strong>Tình huống "Nếu… thì sao?" hay gặp nhất ở trường và lúc đi làm:</strong></p>
<ul>
  <li><strong>Nếu mình phát hiện lỡ commit <code>.env</code> TRƯỚC KHI chạy <code>git push</code> thì sao?</strong> Đây là trường hợp <em>duy nhất</em> chưa ai ngoài laptop của bạn thấy commit đó. Bạn chạy ngay <code>git reset --soft HEAD~1</code> (lùi 1 commit nhưng giữ thay đổi), gỡ <code>.env</code> khỏi vùng staged bằng <code>git restore --staged .env</code>, đưa <code>.env</code> vào <code>.gitignore</code> rồi commit lại cho sạch — và nếu dùng máy chung thì dọn thêm reflog cục bộ. Dù vậy, vẫn nên kiểm chắc bạn chưa push sang nhánh hay remote dự phòng nào.</li>
  <li><strong>Nếu mình chỉ lỡ push lên kho GitHub Private (riêng tư) của nhóm đồ án SWP391 thì sao?</strong> Khoá đó vẫn đã nằm trên laptop mọi thành viên, trong bộ nhớ đệm CI, và trong tài khoản GitHub của từng người (chỉ cần 1 bạn bị lộ tài khoản hoặc sau này bật Public kho mã làm portfolio là lộ sạch). Nếu đó là khoá cloud, thanh toán hay mật khẩu CSDL thật, vẫn phải xoay ngay.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Mình đã chạy <code>git rm .env</code> rồi push lên, trên trang chính GitHub không còn thấy tệp <code>.env</code> nữa là an toàn rồi!"</strong> Sai hoàn toàn. Xoá tệp ở commit mới chỉ giấu nó khỏi ảnh chụp thư mục mới nhất (<code>HEAD</code>). Mọi bản clone, lệnh pull và lệnh <code>git log -p</code> vẫn chứa trọn mật khẩu dạng rõ trong <code>.git/objects</code>. Thậm chí chẳng cần dùng lệnh: trên giao diện web GitHub, bất kỳ ai cũng chỉ cần bấm mục "Commits", mở commit ngay trước đó là đọc luôn các dòng xoá màu đỏ hiện nguyên mật khẩu.</p></div>

<h3>2. Nguyên tắc vàng khi phát hiện lộ khoá trên Git: XOAY KHOÁ TRƯỚC, DỌN LỊCH SỬ SAU</h3>
<p>Hãy nhớ một liên tưởng đời thường cực dễ thuộc. Giả sử bạn lỡ tay gửi nhầm bức ảnh chụp rõ chìa khoá nhà kèm địa chỉ lên một nhóm chat đông người. Việc bấm "Thu hồi tin nhắn" 3 phút sau <em>không</em> bảo vệ được ngôi nhà — bất kỳ ai đã chụp màn hình đều có thể ra tiệm đánh chìa y hệt. Việc <strong>đầu tiên</strong> một chủ nhà tỉnh táo làm là gì? <strong>Thay ổ khoá cửa ngay lập tức</strong> để mọi bức ảnh bị lưu lại trở thành một miếng sắt vô dụng. Chỉ <em>sau khi</em> lắp ổ khoá mới xong thì bạn mới quay lại xoá tin nhắn cũ cho gọn.</p>

<p>Trong bảo mật hệ thống thật, đúng nguyên tắc ưu tiên đó chi phối mọi sự cố lộ bí mật lên Git: <strong>hễ một bí mật đã chạm vào máy chủ Git từ xa, hãy coi như nó ĐÃ BỊ LỘ và xoay/thu hồi khoá NGAY LẬP TỨC — trước khi tốn dù chỉ một phút đi sửa lịch sử Git.</strong></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Giả định đã bị lộ</span><span class="lz-d">Không mất 20 phút tranh cãi "liệu có bot nào kịp thấy không?". Coi mọi khoá đã push là đã bị sao chép.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Xoay &amp; thu hồi NGAY</span><span class="lz-d">Dùng xoay hai pha nếu nhiều dịch vụ dùng chung khoá: cấp khoá mới tại nhà cung cấp (AWS IAM, Stripe, PostgreSQL, R2, GitHub), deploy lên tất cả dịch vụ, rồi mới thu hồi khoá cũ và kiểm chứng khoá cũ đã chết (vd. <code>aws sts get-caller-identity</code> trả <code>InvalidClientTokenId</code>, hoặc <code>curl -H "Authorization: Bearer ghp_..." https://api.github.com/user</code> trả <code>401</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm tra nhật ký (Audit Log)</span><span class="lz-d">Rà nhật ký nhà cung cấp (CloudTrail, Stripe logs, DB audit, GitHub audit log) trong khoảng thời gian lộ để biết kẻ xấu đã kịp gọi API nào trước lúc thu hồi chưa.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dọn lịch sử Git</span><span class="lz-d">Gỡ tệp hoặc thay chuỗi bí mật khỏi toàn bộ commit bằng <code>git-filter-repo</code>, kiểm chứng không còn dấu vết bằng <code>git log -S'AKIA' --all -p</code> và <code>gitleaks git</code>, <code>git push --force</code>, rồi báo cả nhóm clone mới.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Bật rào chắn tự động</span><span class="lz-d">Cài pre-commit <code>gitleaks</code>, bật GitHub Push Protection và chốt quét CI để lỗi tương tự không thể tái diễn.</span></div>
</div>

<p><strong>Hai điểm thực tế ở production mà người mới hay bỏ sót ở Bước 2:</strong></p>
<ul>
  <li><strong>Tránh làm sập production nhờ xoay hai pha (two-phase rotation):</strong> khi một khoá đang được nhiều dịch vụ (API, worker chạy nền, cron job) dùng chung, nếu bạn thu hồi khoá cũ <em>trước</em> khi cập nhật khoá mới lên tất cả dịch vụ thì production sẽ lập tức lỗi <code>401</code> hàng loạt. Cách làm chuẩn là <strong>xoay hai pha</strong>: (1) cấp khoá mới song song với khoá cũ và deploy khoá mới lên mọi dịch vụ trước, sau đó (2) thu hồi khoá cũ và xác nhận khoá cũ trả <code>401</code> (chỉ khi thấy kẻ xấu đang rút dữ liệu/tiền trực tiếp mới ưu tiên thu hồi khẩn cấp dù chấp nhận gián đoạn ngắn).</li>
  <li><strong>Kiểm tra khoá cũ còn sống hay không (gồm tính năng "verified" của TruffleHog):</strong> khi rà soát một kho mã cũ, các công cụ như <strong>TruffleHog</strong> ngoài quét regex/entropy còn có chế độ <strong>"verified"</strong> — chủ động gọi thử API nhà cung cấp để báo khoá phát hiện được đang còn sống hay đã chết. Lưu ý luật đạo đức: chỉ bật chế độ kiểm chứng trực tiếp này trên <em>chính kho mã của bạn</em> (có quyền sở hữu), tuyệt đối không chạy trên kho của người khác.</li>
</ul>

<p><strong>Lệnh thật để kiểm chứng ở Bước 2 và Bước 4</strong> <em>(lệnh CLI minh hoạ — chạy trên khoá đã thu hồi và kho Git cục bộ của chính bạn)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># Bước 2: Kiểm chứng khoá AWS IAM cũ đã chết thật (kỳ vọng: InvalidClientTokenId)</span>
AWS_ACCESS_KEY_ID=AKIA_OLD_KEY AWS_SECRET_ACCESS_KEY=OLD_SECRET aws sts get-caller-identity

<span class="tok-comment"># Bước 2: Kiểm chứng GitHub PAT đã thu hồi (OLD_GITHUB_TOKEN = token vừa thu hồi; kỳ vọng: HTTP 401 Bad credentials)</span>
curl -i -H "Authorization: Bearer &#36;OLD_GITHUB_TOKEN" https://api.github.com/user

<span class="tok-comment"># Bước 4: Tìm xem tiền tố/chuỗi bí mật còn sót ở bất kỳ commit nào trong lịch sử không</span>
git log -S'AKIA' --all -p</code></pre>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-7-2-git-a2.webp" alt="Thứ tự ứng phó khi lộ bí mật lên Git: ở làn sai phía trên, dọn lịch sử Git mà chưa đổi khoá vẫn để kẻ xấu mở cửa máy chủ bằng chìa khoá đã sao chép; ở làn đúng phía dưới, đổi ổ khoá và thu hồi chìa cũ trước khiến chìa bị đánh cắp bật ra ngay lập tức, sau đó mới dọn lịch sử Git và đặt cổng quét chặn ở đầu vào."></p>
<p><em>Hình trên:</em> so sánh hai trình tự xử lý. Ở làn sai phía trên, loay hoay quét sạch chuỗi commit Git trong khi chưa đổi khoá vẫn để kẻ xấu cầm chìa đã sao chép mở toang cửa máy chủ lấy dữ liệu. Ở làn đúng phía dưới, thay ổ khoá (xoay và thu hồi khoá) ngay bước đầu khiến chìa bị đánh cắp bật ra lập tức, rồi sau đó mới dọn lịch sử Git và đặt cổng quét chặn ở đầu vào.</p>

<div class="note-ct"><strong>Bài học từ sự cố thật (15/11/2026 — thu hồi xong phải kiểm chứng thật sự chết!):</strong> Một sự cố thật ở dự án sinh viên chạy production cho thấy khi thu hồi phiên cũ lúc đổi mật khẩu mà không kiểm chứng lại bằng request thật, token cũ vẫn dùng được suốt 30 ngày. Quy tắc ấy đúng y hệt khi lộ khoá trên Git: đừng dừng ở việc bấm nút "Rotate" — hãy tự gửi một lệnh thử bằng chính khoá cũ bị lộ và tận mắt thấy nhà cung cấp từ chối (<code>401</code> hoặc <code>InvalidClientTokenId</code>).</div>

<p><strong>Chạy thử song song hai kịch bản ngay trên máy bạn (gồm xoay hai pha).</strong> Chương trình <code>chay/sec-7-2-git/02-xoay-khoa-truoc-don-sau.mjs</code> dựng một nhà cung cấp API thanh toán giả lập cục bộ cùng một kho Git tạm. Bot tấn công lấy trộm <code>BILLING_API_KEY</code> ngay từ commit #1. Ở Nhánh A, lập trình viên chỉ xoá <code>.env</code> trong Git mà quên xoay khoá — bot vẫn xuất trọn 42 hoá đơn nhạy cảm với HTTP <code>200</code>. Ở Nhánh B, lập trình viên áp dụng <strong>xoay hai pha</strong>: Pha 1 cấp <code>key_v2</code> và deploy lên backend không gián đoạn (HTTP <code>200</code>), Pha 2 thu hồi <code>key_v1</code> và xác nhận khoá bị đánh cắp nhận HTTP <code>401 KEY_REVOKED</code> trong khi backend vẫn chạy mượt, còn Bước 3 đọc Audit Log (nhật ký kiểm toán):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node chay/sec-7-2-git/02-xoay-khoa-truoc-don-sau.mjs</span>
<span class="tok-comment">// Nhánh B: xoay hai pha TRƯỚC KHI đụng tới lịch sử Git (không làm sập production)</span>
const issued = provider.handleRequest({ method: 'POST', path: '/admin/issue-key' }).body;
<span class="tok-comment">// Pha 1: deploy key_v2 lên các dịch vụ backend và kiểm chứng HTTP 200</span>
const rDeploy = provider.handleRequest({
  method: 'GET',
  path: '/api/billing/export',
  headers: { authorization: &#96;Bearer &#36;{issued.newKey}&#96;, 'x-caller': 'labflow-backend' },
});
<span class="tok-comment">// Pha 2: thu hồi key_v1 và xác nhận khoá bị lộ trả HTTP 401 KEY_REVOKED</span>
provider.handleRequest({
  method: 'POST',
  path: '/admin/revoke-key',
  headers: { 'x-key-id': 'key_v1' },
});
const r2 = provider.handleRequest({
  method: 'GET',
  path: '/api/billing/export',
  headers: { authorization: &#96;Bearer &#36;{stolenFromGit}&#96;, 'x-caller': 'attacker-bot' },
});
console.log(&#96;  Bot thu lai khoa cu (key_v1)   -&gt; HTTP &#36;{r2.status}&#96;, JSON.stringify(r2.body));</code></pre>

<div class="out">=== TINH HUONG: Bot da sao chep khoa tu commit #1 ===
Bot thu duoc khoa: lf_live_7b4e91...[masked]

=== NHANH A (SAI THU TU): Chi xoa .env trong Git, quen xoay khoa ===
Dev da xoa .env khoi HEAD. Bot goi API bang khoa da copy:
  GET /api/billing/export (stolen key_v1) -&gt; HTTP 200 {"status":"ok","keyId":"key_v1","exportedInvoices":42,"sensitive":true}

=== NHANH B (DUNG THU TU): Xoay hai pha (cap + deploy truoc, thu hoi sau) ===
  Pha 1: Da cap key_v2 va deploy len cac dich vu backend (khong sap production)
  Backend dung khoa moi (key_v2) -&gt; HTTP 200 {"status":"ok","keyId":"key_v2","exportedInvoices":42,"sensitive":true}
  Pha 2: Da thu hoi key_v1 sau khi dich vu chuyen sang key_v2
  Bot thu lai khoa cu (key_v1)   -&gt; HTTP 401 {"error":"KEY_REVOKED","keyId":"key_v1"}
  Backend sau thu hoi (key_v2)   -&gt; HTTP 200 {"status":"ok","keyId":"key_v2","exportedInvoices":42,"sensitive":true}

=== BUOC 3: Doc Audit Log de xem ke xau da kip goi gi truoc khi xoay ===
  [ALLOWED_200] actor=attacker-bot key=key_v1 action=billing.export
  [DONE] actor=incident-responder key=key_v2 action=key.issue_new
  [ALLOWED_200] actor=labflow-backend key=key_v2 action=billing.export
  [DONE] actor=incident-responder key=key_v1 action=key.revoke
  [BLOCKED_REVOKED] actor=attacker-bot key=key_v1 action=billing.export
  [ALLOWED_200] actor=labflow-backend key=key_v2 action=billing.export</div>

<p>Đọc kỹ 4 dòng Audit Log ở cuối: chỉ vài giây hở cũng đủ để <code>attacker-bot</code> gọi thành công <code>billing.export</code> một lần (<code>ALLOWED_200</code>). Đó là lý do Bước 3 (kiểm tra Audit Log) bắt buộc phải có: thu hồi khoá giúp chặn thiệt hại <em>từ lúc này trở đi</em>, còn đọc Audit Log mới cho bạn biết dữ liệu khách hàng đã bị rút ra trong khoảng thời gian lộ hay chưa (xem quy trình ứng phó đầy đủ ở <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Bài 9.3</a> và khoá <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>).</p>

<h3>3. Tự xây máy quét bí mật từ gốc (Regex + Shannon Entropy) — rồi chạy gitleaks thật</h3>
<p>Trước khi gõ một công cụ có sẵn như <code>gitleaks</code> theo kiểu hộp đen, hãy tự viết một phiên bản mini chạy thật trong khoảng 60 dòng Node.js để hiểu <em>tận gốc</em> cách máy quét phát hiện bí mật — và hiểu luôn vì sao thỉnh thoảng nó báo nhầm (false positive — dương tính giả) hoặc bỏ sót.</p>

<p>Bên dưới lớp vỏ CLI, các công cụ chuyên nghiệp như <strong>Gitleaks</strong> hay <strong>TruffleHog</strong> kết hợp hai động cơ phát hiện bổ trợ nhau:</p>
<ol>
  <li><strong>Khớp mẫu biểu thức chính quy (Structured Regex Rules):</strong> Các nhà cung cấp lớn cố tình gắn tiền tố (prefix) và tập ký tự đặc trưng cho khoá của họ để máy quét nhận ra tức thì mà hầu như không báo nhầm. Ví dụ:
    <ul>
      <li>Mã <code>AWS Access Key ID</code> bắt đầu bằng <code>AKIA</code> theo sau là 16 ký tự Base32 (<code>A–Z</code> và <code>2–7</code> — không bao giờ chứa số <code>0</code>, <code>1</code>, <code>8</code> hay <code>9</code>!).</li>
      <li>Token GitHub cổ điển (Personal Access Token) bắt đầu bằng <code>ghp_</code> kèm 36 ký tự chữ và số (token phân quyền chi tiết bắt đầu bằng <code>github_pat_</code>).</li>
      <li>Khoá bí mật Stripe dùng tiền tố <code>sk_live_</code> hoặc <code>rk_live_</code>; khoá riêng tư PEM mở đầu bằng <code>-----BEGIN ... PRIVATE KEY-----</code>.</li>
    </ul>
  </li>
  <li><strong>Độ hỗn loạn Shannon (Shannon Entropy) + ngữ cảnh tên biến (bắt bí mật tự chế không có tiền tố):</strong> Thế còn biến <code>JWT_SECRET</code> hay khoá API nội bộ do chính nhóm bạn tự sinh thì sao? Máy quét tính <strong>Shannon Entropy</strong> — mức độ ngẫu nhiên trung bình của mỗi ký tự, đo bằng đơn vị <em>bit trên ký tự (bits/char)</em>: <code>H = -tổng(p(c) * log2(p(c)))</code>.
    <br><em>Ví dụ tính tay nhanh với chuỗi 4 ký tự:</em> với <code>"aaaa"</code>, chỉ có 1 ký tự nên <code>p('a') = 1</code>, <code>log2(1) = 0</code> → <code>H = 0</code> bit/ký tự (không ngẫu nhiên chút nào). Với <code>"aabb"</code>, mỗi ký tự chiếm <code>p = 2/4 = 0,5</code> và <code>log2(0,5) = -1</code> → <code>H = -(0,5*(-1) + 0,5*(-1)) = 1</code> bit/ký tự. Với <code>"abcd"</code>, cả 4 ký tự khác nhau với <code>p = 1/4 = 0,25</code> và <code>log2(0,25) = -2</code> → <code>H = -4 * (0,25 * (-2)) = 2</code> bit/ký tự.
    <br><em>Liên tưởng đời thường:</em> tưởng tượng bạn bốc các quân chữ cái trong một túi. Một chuỗi mẫu do người viết như <code>change_me_in_local_env</code> lặp lại rất nhiều chữ quen (<code>e</code>, <code>_</code>, <code>n</code>, <code>l</code>), nên độ hỗn loạn thấp (~3,39 bits/char). Ngược lại, một khoá mật mã sinh ngẫu nhiên như <code>8fK2mP9qX4vL7nR1tW6zB3yC5dH0jA2e</code> rải đều chữ hoa, chữ thường và số, đẩy độ hỗn loạn lên tới ~4,94 bits/char! Kết hợp tên biến nhạy cảm (<code>SECRET</code>, <code>TOKEN</code>, <code>API_KEY</code>) với ngưỡng entropy tuỳ từng luật (chẳng hạn luật <code>generic-api-key</code> mặc định của Gitleaks bắt đầu khoảng ~3,5 bits/char) giúp máy quét bắt trúng khoá ngẫu nhiên mà không báo nhầm chuỗi mẫu an toàn trong <code>.env.example</code>.</li>
</ol>

<p><strong>Giải thích nhanh 2 cú pháp JS trong demo:</strong> lệnh <code>execFileSync('git', ['log', '--all', '-p', ...])</code> truyền từng tham số dưới dạng mảng thay vì nối chuỗi shell — áp dụng đúng kỹ thuật chống Command Injection đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Bài 1.3</a>. Còn biểu thức <code>freq.set(ch, (freq.get(ch) ?? 0) + 1)</code> dùng toán tử hợp nhất nullish (<code>??</code>): nếu ký tự <code>ch</code> chưa có trong <code>Map</code> (<code>undefined</code>) thì mặc định lấy <code>0</code> rồi cộng 1.</p>

<p><strong>Xem máy quét tự viết và <code>gitleaks</code> thật (v8.30.1) cùng quét một kho Git có lỗi.</strong> Chương trình <code>chay/sec-7-2-git/03-may-quet-va-gitleaks.mjs</code> commit tệp <code>.env.example</code> sạch cùng tệp <code>.env</code> lộ (gồm 1 mã AWS Base32 giả, 1 token GitHub giả và 1 chuỗi <code>JWT_SECRET</code> ngẫu nhiên 32 ký tự), xoá <code>.env</code> ở commit #2, rồi chạy lần lượt cả hai động cơ quét toàn bộ lịch sử:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node chay/sec-7-2-git/03-may-quet-va-gitleaks.mjs</span>
<span class="tok-comment">// Trích đoạn: tính Shannon entropy + luật regex cấu trúc + lọc chuỗi mẫu an toàn</span>
export function shannonEntropy(str) {
  if (!str) return 0;
  const freq = new Map();
  for (const ch of str) freq.set(ch, (freq.get(ch) ?? 0) + 1);
  let h = 0;
  for (const count of freq.values()) {
    const p = count / str.length;
    h -= p * Math.log2(p);
  }
  return Number(h.toFixed(2));
}

const STRUCTURED_RULES = [
  { id: 'aws-access-key-id', regex: /&#92;b(AKIA[A-Z2-7]{16})&#92;b/g },
  { id: 'github-pat-classic', regex: /&#92;b(ghp_[A-Za-z0-9]{36})&#92;b/g },
  { id: 'postgres-password-uri', regex: /postgres(?:ql)?:&#92;/&#92;/[^:&#92;s"']+:([^@&#92;s"']{8,})@/gi },
];

<span class="tok-comment">// Chạy gitleaks thật (cú pháp hiện đại v8.19+: &#96;gitleaks git&#96;, kèm --redact=80 để che log)</span>
const gl = spawnSync(
  'gitleaks',
  ['git', '--no-banner', '--no-color', '--redact=80', '--verbose', tmpDir],
  { encoding: 'utf8' }
);</code></pre>

<div class="out">=== PHAN A: Do Shannon Entropy giua chuoi gia va khoa ngau nhien ===
  Placeholder an toan     -&gt; entropy = 3.39 bits/char
  Mat khau yeu            -&gt; entropy = 4 bits/char
  JWT secret ngau nhien   -&gt; entropy = 4.94 bits/char

=== PHAN B: May quet tu viet quet toan bo lich su Git ===
Tim thay 3 bi mat (khong bao nham .env.example):
  [aws-access-key-id] 7e91af0 feat: add env and example -&gt; .env | entropy=3.92 | AKIA...U3I5 (len=20)
  [github-pat-classic] 7e91af0 feat: add env and example -&gt; .env | entropy=5.12 | ghp_...6jKl (len=40)
  [high-entropy-jwt_secret] 7e91af0 feat: add env and example -&gt; .env | entropy=4.94 | 8fK2...jA2e (len=32)

=== PHAN C: Chay gitleaks that tren cung kho Git ===
gitleaks exit code: 1
  Finding:     AKIA...
  Secret:      AKIA...
  RuleID:      aws-access-token
  Entropy:     3.921928
  File:        .env
  Line:        1
  Commit:      7e91af0c0ae49eac70cac03775821b93de162d1b
  Author:      Cuong Dev
  Email:       cuong@labflow.local
  Date:        2026-11-30T02:00:00Z
  Fingerprint: 7e91af0c0ae49eac70cac03775821b93de162d1b:.env:aws-access-token:1
  Finding:     ghp_9kLm...
  Secret:      ghp_9kLm...
  RuleID:      github-pat
  Entropy:     5.121928
  File:        .env
  Line:        2
  Commit:      7e91af0c0ae49eac70cac03775821b93de162d1b
  Author:      Cuong Dev
  Email:       cuong@labflow.local
  Date:        2026-11-30T02:00:00Z
  Fingerprint: 7e91af0c0ae49eac70cac03775821b93de162d1b:.env:github-pat:2
  Finding:     JWT_SECRET=8fK2mP...
  Secret:      8fK2mP...
  RuleID:      generic-api-key
  Entropy:     4.937500
  File:        .env
  Line:        3
  Commit:      7e91af0c0ae49eac70cac03775821b93de162d1b
  Author:      Cuong Dev
  Email:       cuong@labflow.local
  Date:        2026-11-30T02:00:00Z
  Fingerprint: 7e91af0c0ae49eac70cac03775821b93de162d1b:.env:generic-api-key:3
  INF 1 commits scanned.
  INF scanned ~216 bytes (216 bytes) in 56.1ms
  WRN leaks found: 3</div>

<p>Đối chiếu từng con số giữa Phần B và Phần C để thấy sự sáng rõ: hàm <code>shannonEntropy</code> 12 dòng do bạn tự viết ra kết quả <code>3.92</code>, <code>5.12</code> và <code>4.94</code>; còn <code>gitleaks</code> thật tính ra đúng <code>3.921928</code>, <code>5.121928</code> và <code>4.937500</code> trên y hệt 3 điểm lộ đó, bỏ qua sạch sẽ <code>.env.example</code>, tự che bí mật trong log nhờ cờ <code>--redact=80</code>, và trả mã thoát (exit code) <code>1</code> (để CI hay Git hook biết đường chặn tự động). Ghi nhớ thêm cú pháp lệnh mới của Gitleaks (từ bản v8.19+): dùng <code>gitleaks git</code> để quét lịch sử kho Git, <code>gitleaks git --pre-commit --staged</code> cho bước chặn trước khi commit, và <code>gitleaks dir</code> để quét thư mục thường (các lệnh cũ <code>detect</code>/<code>protect</code> vẫn còn giữ tương thích ngược).</p>

<div class="callout ok"><strong>Cách xử lý báo nhầm (false positive) và "nợ cũ" trong kho có sẵn (tuyệt đối không tắt Gitleaks toàn dự án!):</strong>
<ul>
  <li><strong>Một dòng test giả cố ý (<code># gitleaks:allow</code>):</strong> thêm <code># gitleaks:allow</code> (hoặc <code>// gitleaks:allow</code> trong JS/Java) ngay cuối dòng fixture giả — luôn bắt buộc review PR để không ai lén gắn vào khoá thật.</li>
  <li><strong>Một cảnh báo lịch sử cụ thể (<code>.gitleaksignore</code>):</strong> dán chính xác dòng <code>Fingerprint</code> mà Gitleaks in ra (vd. <code>7e91af0c0ae49eac70cac03775821b93de162d1b:.env:aws-access-token:1</code> ở Demo 3 trên) vào tệp <code>.gitleaksignore</code> ở thư mục gốc kho để bỏ qua đúng một báo nhầm đã soát mà không cần viết lại lịch sử.</li>
  <li><strong>Kho cũ 300+ commit đầy cảnh báo lịch sử (<code>--baseline-path</code>):</strong> trước hết rà và xoay mọi khoá thật còn sống. Sau đó tạo tệp mốc nợ cũ một lần (<code>gitleaks git --report-format json --report-path gitleaks-baseline.json .</code>) rồi chạy CI kèm <code>gitleaks git --baseline-path gitleaks-baseline.json --redact .</code> — các cảnh báo cũ đã chốt mốc sẽ không làm đỏ mọi PR, trong khi <strong>mọi bí mật mới đẩy vào vẫn bị chặn ngay lập tức</strong>.</li>
</ul></div>

<h3>4. Dọn lịch sử Git đúng cách (git-filter-repo) — và những gì dọn lịch sử KHÔNG cứu được</h3>
<p>Giả sử bạn đã <strong>xoay và thu hồi khoá xong</strong> và rà Audit Log cẩn thận. Vậy có cần dọn chuỗi khoá đã chết đó khỏi lịch sử Git nữa không? Có — vì 3 lý do thực tế: để <code>gitleaks</code> trong CI về sau không báo đỏ mãi vì commit cũ, tránh lộ tên miền nội bộ hay tên người dùng CSDL đi kèm, và loại bỏ các tệp khoá/sao lưu lỡ commit làm nặng kho mã.</p>

<p>Khi cần viết lại lịch sử Git, hãy nắm bảng so sánh 3 công cụ bạn sẽ gặp ngoài đời:</p>
<table>
  <thead>
    <tr>
      <th>Công cụ</th>
      <th>Tình trạng &amp; khuyến nghị</th>
      <th>Lệnh điển hình</th>
      <th>Ghi chú quan trọng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>git-filter-repo</code></td>
      <td><strong>Được Git và GitHub Docs khuyên dùng chính thức</strong></td>
      <td><code>git filter-repo --invert-paths --path .env</code> hoặc <code>--replace-text expressions.txt</code></td>
      <td>Rất nhanh, mặc định an toàn (chỉ cho chạy trên bản clone mới trừ khi truyền <code>--force</code>), tự viết lại tag và tự gỡ remote <code>origin</code> để tránh lỡ push nhầm trước khi kiểm tra.</td>
    </tr>
    <tr>
      <td>BFG Repo-Cleaner</td>
      <td>Lựa chọn gọn nhẹ cho xoá tệp hoặc thay chuỗi hàng loạt</td>
      <td><code>bfg --delete-files .env</code> hoặc <code>bfg --replace-text passwords.txt</code></td>
      <td>Viết bằng Java; mặc định giữ nguyên commit mới nhất (<code>HEAD</code>) nên phải dọn <code>HEAD</code> sạch trước khi chạy.</td>
    </tr>
    <tr>
      <td><code>git filter-branch</code></td>
      <td><strong>Đã bị Git khuyến cáo ngừng dùng (deprecated)</strong></td>
      <td><em>Tránh dùng cho quy trình mới</em></td>
      <td>Rất chậm trên kho lớn và nổi tiếng nhiều bẫy mất dữ liệu; chính Git cũng in cảnh báo khuyên chuyển sang <code>git-filter-repo</code>.</td>
    </tr>
  </tbody>
</table>

<p><strong>Chạy thử <code>git-filter-repo</code> thật đưa <code>gitleaks</code> từ mã lỗi <code>1</code> về sạch <code>0</code>, rồi cài pre-commit hook thật chặn đứng sai lầm kế tiếp trước khi commit kịp ra đời.</strong> Chương trình <code>chay/sec-7-2-git/04-don-lich-su-va-hook.mjs</code> kiểm chứng <code>gitleaks</code> vẫn báo lỗi (<code>exit 1</code>) sau khi chạy <code>git rm .env</code>, sau đó chạy <code>git-filter-repo --invert-paths --path .env --force</code> làm <code>gitleaks</code> trả <code>exit 0</code>, rồi cài tệp <code>.git/hooks/pre-commit</code> và thử commit một tệp chứa mã AWS viết cứng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node chay/sec-7-2-git/04-don-lich-su-va-hook.mjs</span>
<span class="tok-comment">// Phần A: Gỡ sạch .env khỏi mọi commit bằng git-filter-repo (SAU KHI đã xoay khoá!)</span>
execFileSync('git-filter-repo', ['--invert-paths', '--path', '.env', '--force'], {
  cwd: tmpDir,
  encoding: 'utf8',
});

<span class="tok-comment">// Phần B: Cài .git/hooks/pre-commit chạy gitleaks quét phần thay đổi đã stage</span>
export function installGitleaksPreCommitHook(repoDir) {
  const hookPath = path.join(repoDir, '.git', 'hooks', 'pre-commit');
  const script = [
    '#!/bin/sh',
    'echo "[pre-commit] Dang quet thay doi staged bang gitleaks..."',
    'gitleaks git --pre-commit --staged --no-banner --no-color --redact',
    'status=&#36;?',
    'if [ "&#36;status" -ne 0 ]; then',
    '  echo "[pre-commit] CHAN COMMIT: Phat hien bi mat trong staged diff!"',
    '  exit 1',
    'fi',
    'echo "[pre-commit] OK: Khong phat hien bi mat."',
    'exit 0',
    '',
  ].join('&#92;n');
  fs.writeFileSync(hookPath, script, { mode: 0o755 });
  return hookPath;
}</code></pre>

<div class="out">=== PHAN A: Don lich su bang git-filter-repo (SAU KHI da xoay khoa) ===
1) Truoc khi don -&gt; gitleaks exit code: 1
   git log --all --oneline -- .env: dcdf6ff chore: remove .env via git rm
6c99e4e feat: initial commit with leaked .env
2) Sau git-filter-repo -&gt; gitleaks exit code: 0
   git log --all --oneline -- .env: (trong - da go sach)

=== PHAN B: Cai pre-commit hook chan bi mat truoc khi tao commit ===
3) Thu commit khoa viet cung -&gt; git commit exit code: 1
   [pre-commit] Dang quet thay doi staged bang gitleaks...
   WRN leaks found: 1
   [pre-commit] CHAN COMMIT: Phat hien bi mat trong staged diff!
4) Sua sang process.env roi commit -&gt; git commit exit code: 0
   [pre-commit] Dang quet thay doi staged bang gitleaks...
   INF no leaks found
   [pre-commit] OK: Khong phat hien bi mat.</div>

<p><strong>Những thứ mà ngay cả <code>git-filter-repo</code> + <code>git push --force</code> VẪN KHÔNG THỂ xoá hết trên GitHub:</strong></p>
<ul>
  <li><strong>Các bản fork do người khác tạo:</strong> tài liệu chính thức của GitHub cảnh báo rõ ràng rằng force-push trên kho gốc <em>không</em> cập nhật hay xoá dữ liệu ở các bản fork đã tách ra.</li>
  <li><strong>Commit lưu đệm và tham chiếu Pull Request:</strong> mã băm SHA của commit cũ vẫn có thể mở xem được trực tiếp trên GitHub hoặc trong luồng Pull Request đã đóng cho tới khi GitHub chạy dọn rác (với repo private bạn có thể nhắn GitHub Support xin xoá cache; với repo public thì coi như đã có bản sao bên ngoài vĩnh viễn).</li>
  <li><strong>Kho mã cục bộ trên máy mọi thành viên nhóm:</strong> viết lại lịch sử làm đổi toàn bộ mã băm commit phía sau mốc sửa. Mọi đồng đội phải bỏ nhánh cũ (hoặc <code>git clone</code> mới hoàn toàn) — tuyệt đối không gõ <code>git pull</code> rồi merge!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>git push --force</code> dọn lịch sử xong mà quên báo đồng đội sẽ làm bí mật bị lộ "đội mồ sống dậy"!</strong> Tưởng tượng nhóm đồ án SWP391 hoặc đội OJT có 5 người. Bạn chạy <code>git-filter-repo</code> và <code>git push --force --all</code> sạch tinh. Mười phút sau, một bạn vẫn đang giữ lịch sử cũ trên laptop chạy <code>git pull</code> (tạo một merge commit nối trọn lịch sử lộ cũ vào lịch sử sạch mới) rồi <code>git push</code>. Xong phim — commit lộ <code>.env</code> lại trồi lên nhánh <code>main</code> y như cũ! Quy trình đúng là luôn thông báo đóng băng push ngắn hạn, viết lại lịch sử, push sạch mọi nhánh/tag, rồi yêu cầu cả nhóm chạy <code>git clone</code> mới hoặc <code>git fetch origin &amp;&amp; git reset --hard origin/main</code> (xem thêm cách thao tác lịch sử an toàn ở khoá <a href="/courses/git">Git &amp; GitHub</a>).</p></div>

<h3>5. Rào chắn 4 lớp: Pre-commit Hook, GitHub Push Protection, CI/CD — và Bên Spring Boot (Java)</h3>
<p>Con người ai cũng có lúc mệt mỏi trước giờ nộp bài hay giờ deploy. Dựa vào ý chí ("lần nào mình cũng đọc kỹ <code>git diff</code>") sớm muộn sẽ trượt tay. Các đội ngũ chuyên nghiệp dựng <strong>4 lớp rào chắn độc lập</strong> để dù một lớp bị lọt, lớp kế tiếp vẫn chặn đứng ngay:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lớp 1 · Laptop dev</span><span class="lz-v">Tệp <code>.gitignore</code> chặt (<code>.env</code>, <code>.env.*</code>, <code>!.env.example</code>, <code>*.pem</code>, <code>*.p12</code>) + pre-commit hook cục bộ (<code>gitleaks git --pre-commit --staged</code> qua Husky hoặc framework <code>pre-commit</code>). Chặn sai sót chỉ trong vài mili-giây trước khi commit kịp tồn tại.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 2 · Cổng GitHub</span><span class="lz-v"><strong>GitHub Push Protection</strong> (bảo vệ lúc push, tích hợp sẵn trong GitHub Secret Scanning). Từ chối ngay lệnh <code>git push</code> ở cổng máy chủ GitHub khi thấy mẫu bí mật — chặn được kể cả khi lập trình viên bỏ qua hook bằng <code>git commit --no-verify</code>. <em>Giới hạn quan trọng:</em> mặc định lập trình viên vẫn có thể bấm bypass (vượt chặn) kèm ghi lý do; tổ chức nên bật <strong>delegated bypass</strong> (người duyệt bypass) và theo dõi cảnh báo bypass. Kho public được miễn phí, còn kho private/tổ chức cần giấy phép trả phí <strong>GitHub Secret Protection</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 3 · Cổng CI/CD PR</span><span class="lz-v">GitHub Actions chạy <code>gitleaks</code> kèm tệp cấu hình riêng <code>.gitleaks.toml</code> (bắt cả tiền tố token nội bộ của công ty) với <code>fetch-depth: 0</code> trên mọi Pull Request (xem thêm khoá <a href="/courses/github-actions">GitHub Actions</a> và <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 4 · Hậu kiểm &amp; OIDC</span><span class="lz-v">Cảnh báo Secret Scanning + phản hồi từ đối tác (đối tác trong chương trình GitHub <em>có thể</em> tự thu hồi hoặc cách ly khoá lộ công khai — chẳng hạn AWS thường gắn chính sách cách ly <code>AWSCompromisedKeyQuarantine</code> và gửi cảnh báo chứ không xoá khoá, tuỳ từng nhà cung cấp; do đó <strong>không được trông chờ vào đối tác — vẫn phải tự xoay khoá ngay</strong>) + loại bỏ dần khoá tĩnh dài hạn bằng token OIDC ngắn hạn (xem <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Bài 7.1</a> và <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Bài 7.3</a>).</span></div>
</div>

<p><strong>Mẫu cấu hình <code>.gitleaks.toml</code> và quy trình GitHub Actions sẵn sàng cho dự án thật</strong> <em>(đoạn này không chạy trực tiếp trong bài; cùng hành vi quét với Demo 3 và Demo 4 ở trên)</em>:</p>

<pre><code class="language-text"><span class="tok-comment"># .gitleaks.toml — mở rộng bộ luật mặc định của Gitleaks thêm token nội bộ + ngoại lệ test an toàn</span>
title = "LabFlow Gitleaks Config"

[extend]
useDefault = true

[[rules]]
id = "labflow-internal-token"
description = "Internal LabFlow service-to-service API token"
regex = '''&#92;b(lf_internal_[a-f0-9]{24})&#92;b'''
keywords = ["lf_internal_"]

[allowlist]
description = "Ignore intentional synthetic fixtures only"
paths = [
  '''^&#92;.env&#92;.example&#36;''',
  '''^test/fixtures/fake-tokens&#92;.json&#36;''',
]</code></pre>

<pre><code class="language-text"><span class="tok-comment"># .github/workflows/secret-scan.yml (minh hoạ — không chạy trong bài)</span>
name: Secret Scan (Gitleaks)
on:
  pull_request:
  push:
    branches: [main]

jobs:
  gitleaks:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout full history (QUAN TRỌNG: bắt buộc fetch-depth: 0!)
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Cài binary Gitleaks mã nguồn mở và quét toàn bộ lịch sử
        run: |
          curl -sSfL https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_linux_x64.tar.gz -o gitleaks.tar.gz
          tar -xzf gitleaks.tar.gz gitleaks
          ./gitleaks git --no-banner --redact --verbose .</code></pre>
<p><em>Lưu ý giấy phép khi chạy trên GitHub Actions:</em> nhiều hướng dẫn dùng sẵn <code>gitleaks/gitleaks-action@v2</code>. Action đó chạy miễn phí trên tài khoản <strong>cá nhân</strong>, nhưng với kho thuộc <strong>tổ chức (GitHub Organization)</strong> ở công ty thì nó đòi secret trả phí <code>GITLEAKS_LICENSE</code> — bỏ sót sẽ khiến CI báo đỏ ngay lập tức! Tải trực tiếp binary <code>gitleaks</code> mã nguồn mở (giấy phép MIT) rồi chạy <code>gitleaks git --redact</code> như mẫu trên chạy mượt cho cả kho cá nhân lẫn tổ chức mà không phụ thuộc license (có thể thêm <code>--baseline-path</code> cho kho cũ).</p>

<p><strong>Bên Spring Boot (Java):</strong> Các dự án Java/Spring Boot gặp y hệt những cái bẫy lộ Git này — chỉ khác tên tệp. Thay vì <code>.env</code>, lập trình viên Spring hay lỡ commit mật khẩu vào 3 chỗ: tệp <code>src/main/resources/application.properties</code> hoặc <code>application-prod.yml</code>, tệp khoá chứng chỉ TLS/JWT (<code>*.p12</code>, <code>*.jks</code>), và tệp cấu hình Maven (<code>settings.xml</code> — với Maven 3, tệp này nằm <em>ngoài</em> repo tại <code>~/.m2/settings.xml</code> nên hãy luôn tách hẳn khỏi dự án và không sao chép vào Git; đường dẫn <code>.mvn/settings.xml</code> ở cấp dự án chỉ mới có từ Maven 4). Hãy giữ tệp <code>application.yml</code> được commit hoàn toàn sạch bằng biến môi trường, đặt cấu hình máy cá nhân trong tệp profile bị <code>.gitignore</code> (<code>application-local.yml</code>), và chặn hẳn các tệp keystore <em>(đoạn minh hoạ Spring Boot/Java không chạy trong bài; tuân cùng kỷ luật Git với các demo Node.js ở trên)</em>:</p>

<pre><code class="language-text"><span class="tok-comment"># .gitignore cho dự án Spring Boot + Maven/Gradle (minh hoạ)</span>
.env
.env.*
!.env.example
src/main/resources/application-local.yml
src/main/resources/application-local.properties
*.p12
*.jks
*.pem
*.key
<span class="tok-comment"># Maven 3 đọc ~/.m2/settings.xml (luôn giữ ngoài repo!). Chặn bản sao lỡ chép &amp; tệp cấp dự án của Maven 4:</span>
settings.xml
.mvn/settings.xml

<span class="tok-comment"># src/main/resources/application.yml (AN TOÀN để commit — không chứa bí mật)</span>
spring:
  datasource:
    url: &#36;{DB_URL}
    username: &#36;{DB_USERNAME}
    password: &#36;{DB_PASSWORD}
app:
  security:
    jwt-secret: &#36;{JWT_SECRET}
    <span class="tok-comment"># TUYỆT ĐỐI không viết giá trị dự phòng kiểu &#36;{JWT_SECRET:my-hardcoded-dev-secret}</span></code></pre>
<p><em>Giải thích nhanh cú pháp Spring:</em> <code>&#36;{DB_PASSWORD}</code> bảo Spring Boot đọc giá trị từ biến môi trường hệ điều hành (hoặc tệp <code>configtree:</code> như ở <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Bài 7.1</a>) lúc khởi động, và báo lỗi dừng ngay nếu thiếu. Khi chạy trên máy cá nhân, bạn bật biến <code>SPRING_PROFILES_ACTIVE=local</code> để Spring nạp tệp <code>application-local.yml</code> đã nằm trong <code>.gitignore</code> — còn tệp <code>application.yml</code> trên Git vượt qua Phép thử Mở mã nguồn một cách sạch sẽ.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>git commit --no-verify</code> cộng với mặc định của <code>actions/checkout@v4</code> (<code>fetch-depth: 1</code>) tạo thành điểm mù kép!</strong> Thứ nhất, pre-commit hook trên máy dev chỉ là <em>công cụ nhắc sớm tiện lợi</em>, không phải chốt cưỡng chế: bất kỳ ai đang vội đều có thể gõ <code>git commit --no-verify</code> để nhảy cóc qua hook, hoặc quên cài hook sau khi clone máy mới. Thứ hai, trong GitHub Actions, bước <code>actions/checkout@v4</code> mặc định chỉ tải bản nông <code>fetch-depth: 1</code> (duy nhất 1 commit mới nhất). Nếu một thành viên lỡ commit <code>.env</code> ở commit A rồi chạy <code>git rm .env</code> ở commit B trong cùng một Pull Request, bản checkout nông sẽ bỏ lọt hoàn toàn commit A! Luôn kết hợp hook cục bộ với <strong>GitHub Push Protection</strong> và đặt <strong><code>fetch-depth: 0</code></strong> trong CI.</p></div>

<h3>6. Góc kẻ xấu: các vụ lộ bí mật qua Git có thật, cách phát hiện và biến thể nâng cao</h3>
<p>Kẻ tấn công thật chẳng dại gì ngồi dò mật khẩu thủ công khi khoá lộ trong Git trao tận tay họ quyền truy cập hợp pháp. Hãy nhìn ba kịch bản thực tế có nguồn công bố chính thức:</p>
<ul>
  <li><strong>Dropbox (10/2022 — báo cáo sự cố chính thức trên blog bảo mật Dropbox tháng 11/2022):</strong> Kẻ tấn công lừa đảo (phishing) chiếm thông tin đăng nhập GitHub của nhân viên và truy cập tổ chức GitHub của Dropbox, sao chép 130 kho mã private trong đó có chứa một số khoá API phục vụ lập trình viên Dropbox cùng thông tin nhân sự. <em>Bài học:</em> kho GitHub <strong>private</strong> không bao giờ là két sắt; chỉ cần một tài khoản hoặc laptop bị xâm nhập, mọi khoá nằm trong lịch sử Git riêng tư đều trở thành chiến lợi phẩm.</li>
  <li><strong>Toyota T-Connect (12/2017 – 09/2022 — thông báo chính thức của Toyota Motor Corporation tháng 10/2022):</strong> Như đã nhắc ở <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Bài 7.1</a>, một nhà thầu đẩy mã nguồn chứa khoá truy cập máy chủ dữ liệu lên kho GitHub công khai và để lộ suốt gần 5 năm trước khi bị phát hiện, ảnh hưởng tiềm năng tới 296.019 địa chỉ email và mã quản lý khách hàng. <em>Bài học góc Git:</em> thiếu quét bí mật tự động ở CI và Push Protection khiến một commit sai lầm có thể nằm im hàng năm trời.</li>
  <li><strong>Bot tự động săn khoá cloud trên GitHub công khai — hoá đơn AWS 2.375 USD từ bot đào coin &amp; nghiên cứu NDSS 2019:</strong> Nghiên cứu khoa học <em>"How Bad Can It Git?"</em> (Meli, McNiece &amp; Reaves, NDSS 2019) ghi nhận hơn 100.000 kho GitHub công khai bị lộ bí mật với hàng nghìn khoá mới hở mỗi ngày. Trong một vụ thực tế được trích dẫn rộng rãi, lập trình viên Andrew Hoffman (DevFactor, 2014/2015) lỡ đẩy tệp cấu hình chứa khoá AWS lên kho GitHub công khai; bot tự động lấy khoá chỉ sau vài phút và khởi chạy hàng loạt máy ảo EC2 để đào tiền mã hoá, khiến hoá đơn <strong>2.375 USD trên AWS</strong> dồn lại trong vài giờ trước khi anh thu hồi (sau khi xác minh, AWS đã miễn khoản phí sự cố đó). Sinh viên lỡ đẩy tệp <code>.env</code> lên repo public qua đêm gặp đúng kịch bản bot tự động này — đó là lý do GitHub lập Secret Scanning Partner Program để các hãng <em>có thể</em> cảnh báo, cách ly (như AWS thường gắn <code>AWSCompromisedKeyQuarantine</code>) hoặc thu hồi khoá lộ công khai, nhưng bạn tuyệt đối không được ỷ lại vào cơ chế đó thay cho tự xoay khoá.</li>
</ul>

<p><strong>Bốn biến thể nâng cao khiến ngay cả lập trình viên có kinh nghiệm cũng hay sập bẫy (và rất hay bị hỏi khi phỏng vấn):</strong></p>
<ol>
  <li><strong>Lộ thư mục <code>.git/</code> qua HTTP ngay trên VPS hoặc web server thật:</strong> Dù kho GitHub của bạn để Private 100%, nếu bạn deploy bằng cách chạy <code>git clone</code> thẳng vào thư mục web công khai của nginx/Apache thì người lạ có thể truy cập <code>https://trang-web/.git/HEAD</code>, <code>/.git/config</code> và <code>/.git/objects/</code> để dựng lại toàn bộ lịch sử Git của bạn qua HTTP! <em>Cách chặn:</em> không bao giờ đặt thư mục <code>.git</code> trong thư mục phục vụ tệp tĩnh, và chặn thẳng bằng nginx <code>location ~ /&#92;.git { return 404; }</code>.</li>
  <li><strong>Bí mật nấp ngoài các tệp mã nguồn quen thuộc:</strong> Ai cũng nhớ <code>.env</code> nhưng rất dễ quên <code>.npmrc</code> (chứa <code>_authToken</code> của npm), <code>.netrc</code>, khoá riêng tư SSH (<code>id_ed25519</code>), bản sao lưu CSDL (<code>backup.sql</code>), tệp xuất bộ thử Postman (<code>*.postman_collection.json</code>), và thậm chí cả lời nhắn commit hay mô tả Pull Request nơi ai đó dán nguyên lệnh <code>curl -H "Authorization: Bearer ..."</code>!</li>
  <li><strong>Điểm mù của máy quét (false negatives — âm tính giả):</strong> Máy quét regex + entropy có thể bỏ sót bí mật bị tách nhỏ bằng phép nối chuỗi, mã hoá Base64 (lưu ý: <code>gitleaks</code> bản mới hỗ trợ giải mã đệ quy qua cờ <code>--max-decode-depth</code>, mặc định 5 tầng), hoặc nằm trong tệp nén/nhị phân (<code>.zip</code>, <code>.jar</code>, <code>.sqlite</code> — Gitleaks mặc định <code>--max-archive-depth 0</code> nên không mở tệp nén trừ khi bật tường minh).</li>
  <li><strong>Kho Git sạch nhưng lại rò ở bước kế tiếp (Docker &amp; CI log):</strong> Dù lịch sử Git đã sạch bong, đưa bí mật qua <code>ARG</code>/<code>ENV</code> trong Dockerfile hoặc in biến môi trường ra log GitHub Actions vẫn làm lộ trọn bộ — đó chính là nội dung thực hành của <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Bài 7.3</a>!</li>
</ol>

<p><strong>Quy trình 4 bước rà soát một kho Git có sẵn khi bạn nhận dự án ở trường hay đi thực tập OJT:</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Quét toàn bộ</span><span class="lz-t">Chạy gitleaks git</span><span class="lz-d">Chạy <code>gitleaks git --redact --report-format json --report-path report.json .</code> trên toàn lịch sử, không chỉ quét thư mục hiện tại.</span></div>
  <div class="lz-step"><span class="lz-k">2. Phân loại</span><span class="lz-t">Thật vs. giả</span><span class="lz-d">Tách khoá thật khỏi dữ liệu test giả; kiểm tra xem khoá cũ còn hoạt động không (gọi thử API nhà cung cấp hoặc chạy chế độ verified của TruffleHog trên chính kho của mình — đừng đoán mò khoá cũ đã hết hạn).</span></div>
  <div class="lz-step"><span class="lz-k">3. Xoay trước</span><span class="lz-t">Khoá chết khoá thật</span><span class="lz-d">Xoay và thu hồi ngay mọi khoá thật phát hiện được (xoay hai pha nếu nhiều dịch vụ dùng chung), kiểm chứng HTTP <code>401</code> trên khoá cũ và rà Audit Log của nhà cung cấp.</span></div>
  <div class="lz-step"><span class="lz-k">4. Dọn &amp; khoá cổng</span><span class="lz-t">Dọn hoặc baseline</span><span class="lz-d">Dọn bằng <code>git-filter-repo</code> (hoặc tạo <code>--baseline-path</code> / <code>.gitleaksignore</code> cho nợ cũ đã xử lý để CI vẫn chặn bí mật mới), commit <code>.gitleaks.toml</code> và bật Push Protection + quét CI.</span></div>
</div>

<h3>7. Khoá chặt bằng bộ test hồi quy tự động</h3>
<p>Giống mọi chốt bảo mật khác trong khoá học, cơ chế phòng chống lộ bí mật trên Git cũng cần được chứng minh bằng bộ test tự động. Chương trình <code>chay/sec-7-2-git/05-test-hoi-quy-git-secrets.mjs</code> chạy 8 ca test thật bằng trình test tích hợp sẵn của Node (<code>node --test</code>), kiểm chứng: phân biệt ngưỡng Shannon entropy, không báo nhầm trên <code>.env.example</code> sạch, quét ra bí mật dù đã chạy <code>git rm</code>, xoay khoá hai pha (cấp khoá mới, deploy rồi mới thu hồi khoá cũ khiến khoá cũ trả HTTP <code>401 KEY_REVOKED</code> còn khoá mới trả <code>200</code>), <code>gitleaks git</code> thật báo lỗi trước khi dọn và trả mã <code>0</code> sau <code>git-filter-repo</code>, pre-commit hook chặn commit lỗi và cho qua commit sạch, cùng <code>git check-ignore</code> xác minh luật <code>.gitignore</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node --test chay/sec-7-2-git/05-test-hoi-quy-git-secrets.mjs</span>
<span class="tok-comment">// Trích đoạn: kiểm chứng git-filter-repo dọn sạch để gitleaks trả mã 0</span>
test('6. git-filter-repo go sach .env khoi lich su va gitleaks git tra ma 0', () =&gt; {
  const repo = makeTempRepo();
  try {
    fs.writeFileSync(path.join(repo, 'index.js'), 'export const ok = true;&#92;n');
    fs.writeFileSync(path.join(repo, '.env'), &#96;GITHUB_TOKEN=&#36;{FAKE_GH_TOKEN}&#92;n&#96;);
    git(repo, ['add', '.']);
    git(repo, ['commit', '-m', 'initial leak']);

    execFileSync('git-filter-repo', ['--invert-paths', '--path', '.env', '--force'], {
      cwd: repo,
      encoding: 'utf8',
    });
    assert.equal(git(repo, ['log', '--all', '--oneline', '--', '.env']), '');

    const res = spawnSync('gitleaks', ['git', '--no-banner', '--no-color', '--redact', repo], {
      encoding: 'utf8',
    });
    assert.equal(res.status, 0);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});</code></pre>

<div class="out">✔ 1. shannonEntropy phan biet placeholder yeu voi khoa ngau nhien (1.29675ms)
✔ 2. scanText khong bao nham (false positive) tren .env.example sach (0.587667ms)
✔ 3. scanGitHistory van bat duoc bi mat du .env da bi xoa bang git rm (113.5535ms)
✔ 4. Xoay khoa hai pha (cap -&gt; deploy -&gt; thu hoi) khien khoa cu tra 401 KEY_REVOKED, khoa moi 200 (0.559042ms)
✔ 5. gitleaks git tra ma thoat 1 du .env da bi xoa o commit sau (194.161208ms)
✔ 6. git-filter-repo go sach .env khoi lich su va gitleaks git tra ma 0 (541.917208ms)
✔ 7. pre-commit hook chan commit chua khoa gia va cho phep commit dung process.env (752.79875ms)
✔ 8. git check-ignore xac nhan .env va *.pem bi bo qua con .env.example duoc giu (44.973541ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1734.629125</div>

<h3>8. Ở công ty làm thế nào</h3>
<p>Trước khi đi thực tập OJT hoặc làm dự án nhóm thật, hãy ghi nhớ bảng đối chiếu giữa <strong>những cách xử lý tưởng là đủ nhưng thật ra rất hổng</strong> với <strong>cách làm chuẩn production</strong>:</p>
<table>
  <thead>
    <tr>
      <th>Cách làm CHƯA ĐỦ (nhiều người tưởng xong)</th>
      <th>Vì sao vẫn thủng</th>
      <th>Cách làm ĐÚNG ở production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Chạy <code>git rm .env &amp;&amp; git commit &amp;&amp; git push</code></td>
      <td>Blob <code>.env</code> vẫn sống nguyên trong <code>.git/objects</code> và lịch sử commit</td>
      <td>Xoay &amp; thu hồi khoá TRƯỚC, rà Audit Log, rồi mới dọn bằng <code>git-filter-repo</code></td>
    </tr>
    <tr>
      <td>Dọn lịch sử Git trước, "chiều rảnh mới đổi khoá"</td>
      <td>Bot hoặc fork sao chép khoá từ những giây đầu vẫn gọi API bình thường tới khi thu hồi</td>
      <td>Luôn thu hồi/xoay khoá trong vài phút đầu và kiểm chứng HTTP <code>401</code> trước khi đụng vào Git</td>
    </tr>
    <tr>
      <td>Để kho Git chế độ Private rồi bỏ qua quét bí mật</td>
      <td>Laptop đồng đội, cache CI, nhà thầu hoặc một tài khoản GitHub bị lừa đảo làm lộ toàn bộ kho private</td>
      <td>Coi mọi kho mã đều có nguy cơ lộ; chạy <code>gitleaks</code> trong CI cho cả kho private, và bật Secret Scanning &amp; Push Protection kèm <strong>delegated bypass</strong> + cảnh báo bypass nếu tổ chức có giấy phép <strong>GitHub Secret Protection</strong></td>
    </tr>
    <tr>
      <td>Chỉ cài pre-commit hook trên máy dev</td>
      <td>Dễ bị vượt qua bằng <code>git commit --no-verify</code> hoặc quên cài khi clone máy mới</td>
      <td>Kết hợp pre-commit hook + GitHub Push Protection phía máy chủ (có delegated bypass) + chốt CI bắt buộc với <code>fetch-depth: 0</code></td>
    </tr>
    <tr>
      <td>Chạy <code>git filter-branch</code> và force-push mà không báo cả nhóm</td>
      <td><code>filter-branch</code> đã lỗi thời, dễ lỗi; đồng đội chạy <code>git pull</code> sẽ gộp ngược lịch sử lộ lên lại</td>
      <td>Dùng <code>git-filter-repo</code>, đóng băng push ngắn, force-push sạch và bắt buộc cả nhóm clone mới</td>
    </tr>
    <tr>
      <td>Tắt hẳn <code>gitleaks</code> toàn dự án vì tệp unit test có khoá giả hoặc lịch sử cũ nhiều cảnh báo</td>
      <td>Tắt toàn cục khiến cả codebase mất lá chắn bảo vệ</td>
      <td>Giữ máy quét bật chặt; dùng allowlist hẹp trong <code>.gitleaks.toml</code>, <code># gitleaks:allow</code> có review, <code>.gitleaksignore</code> theo fingerprint hoặc <code>--baseline-path</code> cho nợ cũ đã xử lý</td>
    </tr>
    <tr>
      <td>Deploy lên VPS bằng cách <code>git clone</code> thẳng vào thư mục gốc web của nginx</td>
      <td>Khách truy cập tải được <code>/.git/config</code> và các object qua HTTP để khôi phục lịch sử kín</td>
      <td>Không đặt <code>.git</code> trong thư mục web công khai; chặn <code>/.git</code> bằng HTTP <code>404</code> ở nginx</td>
    </tr>
  </tbody>
</table>

<p><strong>Checklist review PR &amp; quy trình ứng phó ở công ty (liên kết thêm khoá <a href="/courses/git">Git &amp; GitHub</a>, <a href="/courses/github-actions">GitHub Actions</a> và <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>):</strong></p>
<ol>
  <li><strong>Khoá <code>.gitignore</code> ngay ngày đầu tạo repo:</strong> chặn sẵn <code>.env</code>, <code>.env.*</code> (giữ <code>!.env.example</code>), <code>*.pem</code>, <code>*.key</code>, <code>*.p12</code>, <code>*.jks</code>, <code>application-local.yml</code> và <code>.npmrc</code> ngay trước commit đầu tiên.</li>
  <li><strong>Cấu hình GitHub Push Protection đúng mức:</strong> miễn phí cho mọi kho công khai, còn kho riêng tư/tổ chức cần giấy phép trả phí <strong>GitHub Secret Protection</strong>. Vì mặc định dev vẫn bấm bypass kèm lý do được, tổ chức nên bật <strong>delegated bypass</strong> (người duyệt bypass) và theo dõi cảnh báo bypass — đồng thời kết hợp <code>gitleaks</code> mã nguồn mở trong CI.</li>
  <li><strong>Bắt buộc bước CI <code>gitleaks</code> với <code>fetch-depth: 0</code>:</strong> gắn làm required status check (kiểm tra bắt buộc trước khi merge) trên nhánh <code>main</code> để không PR nào được gộp nếu chưa quét đủ mọi commit.</li>
  <li><strong>Soi cả các tệp gián tiếp khi review PR:</strong> để ý tệp xuất Postman, tệp <code>backup.sql</code>, token viết cứng trong test, và lệnh <code>curl</code> chứa Bearer token lỡ dán vào lời nhắn commit hay bình luận PR.</li>
  <li><strong>Có sẵn sổ tay xoay khoá 1 trang (Key Rotation Runbook) &amp; cảnh báo hoá đơn cloud:</strong> liệt kê từng dịch vụ ngoài (CSDL, Redis, R2/S3, Stripe, OAuth, GitHub PAT) kèm đúng quy trình xoay hai pha trong dưới 5 phút — và đặt cảnh báo ngân sách cloud để một cú push nhầm không âm thầm biến thành hoá đơn đào coin hàng nghìn USD (như vụ 2.375 USD trên AWS đã nêu).</li>
  <li><strong>Quy trình thông báo/báo cáo sự cố khi lộ dữ liệu cá nhân:</strong> nếu Audit Log cho thấy khoá lộ đã bị dùng để truy cập hoặc trích xuất dữ liệu cá nhân khách hàng, tuyệt đối không dừng lại ở việc xoay khoá — phải kích hoạt ngay quy trình <strong>báo cáo và thông báo sự cố lộ dữ liệu</strong> (báo lên đội bảo mật/pháp chế/DPO, cơ quan quản lý và người dùng bị ảnh hưởng theo quy định pháp luật như Nghị định 13/2023/NĐ-CP hay mốc 72 giờ của GDPR; xem <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Bài 9.3</a>).</li>
  <li><strong>Văn hoá không đổ lỗi — xử lý nhanh:</strong> công ty làm bảo mật tốt coi một cú lỡ push là lỗ hổng của rào chắn công cụ cần vá nhanh (xoay trong 5 phút, siết thêm hook/CI), vì văn hoá mắng mỏ chỉ khiến lập trình viên hoảng sợ đi giấu bằng <code>git rm</code> thay vì báo xoay khoá ngay!</li>
</ol>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Câu 1: "Em vừa lỡ tay chạy <code>git push</code> tệp <code>.env</code> production chứa khoá AWS và mật khẩu PostgreSQL lên GitHub. Hãy kể đúng thứ tự các việc em làm trong 30 phút tới."</strong><br>
  <em>Gợi ý trả lời ngắn:</em> "Bước 1: Coi như khoá đã bị lộ, không mất thời gian đi xoá tệp trong Git trước. Bước 2: Lập tức xoay và thu hồi khoá AWS IAM cùng mật khẩu PostgreSQL ngay trên bảng điều khiển nhà cung cấp (dùng xoay hai pha nếu nhiều dịch vụ cùng dùng: cấp và deploy khoá mới trước, rồi mới thu hồi khoá cũ), và kiểm chứng khoá cũ trả lỗi xác thực (<code>InvalidClientTokenId</code> / <code>401</code>). Bước 3: Kiểm tra AWS CloudTrail và log CSDL trong khung giờ lộ để xem có truy cập trái phép nào không (kích hoạt báo cáo sự cố nếu lộ dữ liệu cá nhân). Bước 4: Dùng <code>git-filter-repo --invert-paths --path .env</code> dọn sạch lịch sử, rà lại bằng <code>git log -S'AKIA' --all -p</code>, <code>git push --force</code> và yêu cầu cả nhóm clone mới. Bước 5: Cài pre-commit <code>gitleaks</code>, bật GitHub Push Protection và chốt CI để không tái diễn."</li>
  <li><strong>Câu 2: "Vì sao chỉ cài pre-commit hook chạy <code>gitleaks</code> trên máy dev là chưa đủ, và có cái bẫy cấu hình nào trong GitHub Actions khiến máy quét bỏ lọt bí mật?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> "Pre-commit hook chạy cục bộ trên laptop nên có thể bị bỏ qua bằng <code>git commit --no-verify</code> hoặc thiếu khi thành viên clone máy mới — nó chỉ là lớp nhắc nhanh, không phải chốt cưỡng chế. Cần thêm GitHub Push Protection phía máy chủ (nên bật delegated bypass) và chốt CI bắt buộc. Trong GitHub Actions, bẫy kinh điển là quên cấu hình <code>fetch-depth: 0</code> ở <code>actions/checkout@v4</code>: mặc định <code>fetch-depth: 1</code> chỉ tải duy nhất commit mới nhất nên sẽ bỏ lọt bí mật đã commit ở commit trước đó trong cùng Pull Request."</li>
  <li><strong>Câu 3: "Các công cụ như Gitleaks làm sao phát hiện được khoá API tự chế của công ty khi nó không có tiền tố chuẩn như <code>AKIA</code> hay <code>ghp_</code>?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> "Chúng kết hợp luật biểu thức chính quy (regex) với <strong>độ hỗn loạn Shannon (Shannon entropy)</strong> và ngữ cảnh tên biến. Ngưỡng entropy tuỳ từng luật — ví dụ luật <code>generic-api-key</code> mặc định của Gitleaks dùng ngưỡng khoảng ~3,5 bits/ký tự (và luật có cấu trúc như AWS <code>AKIA...</code> ở Demo 3 vẫn bắt khoá có entropy 3,92 bits/ký tự), còn chuỗi mật mã dài, ngẫu nhiên thường vượt mức 4 bits/ký tự (cao hơn hẳn placeholder kiểu <code>change_me_in_local_env</code> ~3,39 bits/ký tự). Khi chuỗi entropy cao đứng cạnh từ khoá như <code>SECRET</code>, <code>TOKEN</code>, <code>API_KEY</code>, luật tổng quát sẽ bắt được — ngoài ra đội ngũ còn khai báo thêm luật regex riêng cho tiền tố token nội bộ trong <code>.gitleaks.toml</code>."</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tự tay chạy đủ 5 chương trình cục bộ và đọc từng dòng output:</strong> chạy lần lượt <code>node chay/sec-7-2-git/01-git-history-song-dai.mjs</code>, <code>02-xoay-khoa-truoc-don-sau.mjs</code>, <code>03-may-quet-va-gitleaks.mjs</code>, <code>04-don-lich-su-va-hook.mjs</code>, và <code>node --test chay/sec-7-2-git/05-test-hoi-quy-git-secrets.mjs</code>. So sánh con số <code>shannonEntropy</code> tự tính với số của <code>gitleaks</code> thật.</li>
    <li><strong>Tự viết luật bắt token nội bộ cho máy quét của bạn:</strong> mở tệp <code>chay/sec-7-2-git/03-may-quet-va-gitleaks.mjs</code>, tìm đúng dòng đánh dấu <code>// TODO (Bai tap Thuc hanh)</code> phía trên hàm <code>detectInternalTokens(text)</code>. Hoàn thiện hàm sao cho nó duyệt từng dòng, bỏ qua dòng có chứa <code>gitleaks:allow</code>, tìm mọi chuỗi khớp định dạng <code>lf_internal_[a-f0-9]{24}</code> (không phân biệt hoa thường), và trả về mảng các đối tượng <code>{ ruleId: 'labflow-internal-token', entropy: shannonEntropy(token), preview: maskSecret(token) }</code>.</li>
    <li><strong>Khoá chặt bằng Test #9:</strong> import <code>detectInternalTokens</code> vào <code>chay/sec-7-2-git/05-test-hoi-quy-git-secrets.mjs</code> và thêm Test #9 kiểm chứng rằng dòng <code>INTERNAL_KEY=lf_internal_a1b2c3d4e5f60718293a4b5c</code> trả về 1 kết quả với <code>ruleId === 'labflow-internal-token'</code>, còn dòng có ghi chú <code># gitleaks:allow</code> trả về <code>0</code> kết quả.</li>
    <li><strong>Tự rà một kho Git thật của chính bạn ngay hôm nay:</strong> chạy <code>gitleaks git --no-banner --redact .</code> trong một đồ án trường hoặc dự án cá nhân của bạn và kiểm tra <code>git check-ignore .env</code> trả mã <code>0</code>. Nếu lỡ thấy khoá thật nào, hãy xoay khoá ngay bước đầu tiên!</li>
  </ol>
  <p><strong>Đạt khi:</strong> chạy <code>node --test chay/sec-7-2-git/05-test-hoi-quy-git-secrets.mjs</code> báo <code>tests 9</code>, <code>pass 9</code>, <code>fail 0</code>, và kho Git dự án của bạn chạy <code>gitleaks git</code> sạch không còn bí mật nào chưa xoay.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Git Blob &amp; .git/objects (Khối đối tượng Git)</span><span class="v">Kho lưu nội dung tệp bất biến theo mã băm bên trong Git; xoá tệp ở commit sau không hề đụng tới blob cũ trong lịch sử.</span></div>
  <div class="kv"><span class="k">Rotate First, Scrub Second (Xoay trước, dọn sau)</span><span class="v">Thứ tự ứng phó bắt buộc khi lộ bí mật lên Git: đổi và thu hồi khoá ngay lập tức rồi mới viết lại lịch sử kho mã.</span></div>
  <div class="kv"><span class="k">Gitleaks (Máy quét bí mật mã nguồn mở)</span><span class="v">Công cụ quét lịch sử Git (<code>gitleaks git</code>), thay đổi staged (<code>--pre-commit --staged</code>) và thư mục bằng luật regex kết hợp entropy.</span></div>
  <div class="kv"><span class="k">Shannon Entropy (Độ hỗn loạn Shannon)</span><span class="v">Thước đo mức độ ngẫu nhiên của ký tự (bit/ký tự) giúp máy quét phân biệt khoá ngẫu nhiên thật với chuỗi mẫu do người viết.</span></div>
  <div class="kv"><span class="k">git-filter-repo (Công cụ viết lại lịch sử Git)</span><span class="v">Công cụ được Git và GitHub khuyên dùng chính thức để gỡ tệp (<code>--invert-paths</code>) hoặc thay chuỗi (<code>--replace-text</code>) xuyên lịch sử, thay cho <code>git filter-branch</code> đã lỗi thời.</span></div>
  <div class="kv"><span class="k">Pre-commit Hook (Móc kiểm tra trước khi commit)</span><span class="v">Tệp kịch bản trong <code>.git/hooks/pre-commit</code> tự chạy trước khi Git tạo commit và huỷ lệnh commit nếu phát hiện bí mật trong vùng staged.</span></div>
  <div class="kv"><span class="k">GitHub Push Protection (Bảo vệ lúc push của GitHub)</span><span class="v">Cơ chế quét phía máy chủ GitHub chặn lệnh <code>git push</code> khi thấy mẫu khoá nhận diện được (miễn phí kho public; kho private/tổ chức cần giấy phép Secret Protection, và tổ chức nên bật delegated bypass + cảnh báo bypass).</span></div>
  <div class="kv"><span class="k">Shallow Clone Trap (Bẫy checkout nông fetch-depth)</span><span class="v">Lỗi cấu hình CI khi <code>actions/checkout</code> mặc định <code>fetch-depth: 1</code> làm bỏ lọt bí mật nằm ở commit cũ hơn trong cùng PR nếu không đặt <code>fetch-depth: 0</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong><code>git rm .env</code> không bao giờ xoá được bí mật:</strong> Git là sổ cái nối tiếp; blob cũ vẫn đọc được nguyên vẹn trong <code>.git/objects</code>, các bản fork, máy đồng đội và cache từ xa.</li>
  <li><strong>Luôn xoay và thu hồi khoá TRƯỚC:</strong> giả định mọi bí mật đã push đều bị sao chép ngay lập tức — đổi và thu hồi khoá trước, kiểm chứng HTTP <code>401</code> trên khoá cũ và rà Audit Log trước khi sửa lịch sử Git.</li>
  <li><strong>Hiểu tận gốc máy quét bí mật:</strong> kết hợp luật regex có cấu trúc (như AWS Base32 <code>AKIA...</code>, <code>ghp_...</code>) với Shannon entropy + ngữ cảnh tên biến, và khai báo luật nội bộ trong <code>.gitleaks.toml</code>.</li>
  <li><strong>Dọn lịch sử đúng chuẩn bằng <code>git-filter-repo</code>:</strong> tránh <code>git filter-branch</code> đã lỗi thời, thông báo đóng băng push ngắn hạn và yêu cầu cả nhóm clone mới để không ai gộp ngược commit lộ lên <code>main</code>.</li>
  <li><strong>Dựng đủ 4 lớp rào chắn:</strong> <code>.gitignore</code> + pre-commit hook (<code>gitleaks git --pre-commit --staged</code>), GitHub Push Protection phía máy chủ, bước CI với <code>fetch-depth: 0</code>, và chuyển dần sang thông tin xác thực ngắn hạn.</li>
  <li><strong>Canh kỹ các góc hay bị quên:</strong> bảo vệ tệp <code>application-local.yml</code> / keystore (<code>*.p12</code>, <code>*.jks</code>) của Spring Boot, <code>.npmrc</code>, lời nhắn commit, và tuyệt đối không để lộ <code>/.git</code> trên web server công khai.</li>
</ul>

<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Kho mã &amp; tài liệu chính thức Gitleaks</span><span class="lc-sub">Hướng dẫn cài đặt, bộ lệnh mới (<code>gitleaks git</code>, <code>--pre-commit --staged</code>), viết luật riêng trong <code>.gitleaks.toml</code> và tích hợp CI.</span></span>
</a>
<a class="link-card" href="https://github.com/newren/git-filter-repo" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Kho mã &amp; sổ tay chính thức git-filter-repo</span><span class="lc-sub">Công cụ được Git khuyên dùng để gỡ tệp và thay thế chuỗi bí mật xuyên lịch sử kho mã an toàn và nhanh chóng.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs: Xoá dữ liệu nhạy cảm khỏi kho mã</span><span class="lc-sub">Quy trình chính thức từng bước với <code>git-filter-repo</code>, xoay khoá, xử lý cache Pull Request và phối hợp cộng tác viên.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/secret-scanning/about-secret-scanning" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs: Secret Scanning &amp; Push Protection</span><span class="lc-sub">Cách GitHub chặn bí mật lộ ngay lúc <code>git push</code> và phối hợp nhà cung cấp cloud tự cảnh báo/thu hồi khoá.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Secrets Management Cheat Sheet</span><span class="lc-sub">Tài liệu chuẩn mực về vòng đời bí mật, xoay khoá, vệ sinh CI/CD và phát hiện bí mật tự động.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/540.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-540: Inclusion of Sensitive Information in Source Code</span><span class="lc-sub">Phân loại lỗ hổng chuẩn quốc tế và biện pháp phòng ngừa khi bí mật, thông tin xác thực lọt vào mã nguồn.</span></span>
</a>
<a class="link-card" href="/courses/git" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Khoá học: Git &amp; GitHub</span><span class="lc-sub">Học sâu kiến trúc đối tượng Git (blob, tree, commit), reflog, interactive rebase, force-with-lease và quy trình làm việc nhóm an toàn.</span></span>
</a>
<a class="link-card" href="/courses/github-actions" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Khoá học: GitHub Actions</span><span class="lc-sub">Làm chủ workflow CI, chốt kiểm bắt buộc trước khi merge, cấu hình checkout lịch sử và quản lý GitHub Secrets an toàn.</span></span>
</a>
<a class="link-card" href="/courses/devsecops" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Khoá học: DevSecOps: Security in CI/CD</span><span class="lc-sub">Tự động hoá quét bí mật, SAST, rà thư viện phụ thuộc và triển khai cloud bằng OIDC không cần khoá tĩnh.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.3 — Secrets in Docker images and CI logs|||7.3 — Bí mật trong ảnh Docker và log CI",
      slug: "sec-7-3-docker-ci",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tận gốc tầng ảnh bất biến (OverlayFS/whiteout) khiến RUN rm .env, ARG và ENV vẫn lộ bí mật trong ảnh Docker, dùng chuẩn .dockerignore + BuildKit --mount=type=secret + multi-stage build (kèm npm prune --omit=dev), bóc tách 4 kiểu lọt log CI (***) và 3 thói quen workflow nguy hiểm, khoá chặt GitHub Actions (env binding, OIDC, ghim commit SHA theo bài học CVE-2025-30066), áp dụng sang Spring Boot/Maven và kiểm chứng bằng 4 script chạy thật cùng 8 test hồi quy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.3 · Secrets and configuration</span>
<h2>Docker images remember everything, and CI logs hide less than you think</h2>
<p class="lead">Keeping secrets out of your source files (<a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Lesson 7.1</a>) and out of Git history (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a>) is only half the battle. Every week, clean repositories still leak database passwords, private npm tokens, and cloud keys through two automated channels developers rarely inspect: <strong>Docker image layers &amp; metadata</strong> and <strong>CI/CD build logs</strong>. These leaks fall under <strong>CWE-798</strong> (Use of Hard-coded Credentials), <strong>CWE-532</strong> (Insertion of Sensitive Information into Log File), <strong>CWE-200</strong> (Exposure of Sensitive Information), and <strong>CWE-522</strong> (Insufficiently Protected Credentials) — mapping in <strong>OWASP Top 10:2025</strong> to <strong>A02:2025 Security Misconfiguration</strong> (previously <strong>A05:2021</strong>), <strong>A03:2025 Software Supply Chain Failures</strong> (a new standalone category in 2025), and <strong>A04:2025 Cryptographic Failures</strong> (previously <strong>A02:2021</strong>). In this lesson, you will learn from zero how Docker image layers and whiteout files work, pass build-time credentials safely with <code>.dockerignore</code>, BuildKit <code>--mount=type=secret</code>, and multi-stage builds, expose four classic CI log leak patterns (plus dangerous workflow habits), harden GitHub Actions workflows (including Spring Boot / Maven builds), and lock down every rule with four runnable Node.js scripts and eight automated regression tests.</p>

<div class="callout warn"><strong>Ethical boundary first:</strong> every image-layer extraction, Dockerfile audit, and CI log-masking bypass in this lesson runs strictly inside local Node.js scripts on your own machine using fake dummy credentials (<code>FAKE_*</code>). Never pull, unpack, or scan another person's or company's private container images, nor probe third-party CI logs without explicit written authorization.</div>

<h3>1. Why Docker images keep deleted secrets forever (image layers from zero)</h3>
<p>Start with an everyday picture. Imagine stacking <strong>transparent glass tracing plates</strong> one on top of another. On Plate 1, you write your database password in permanent marker (<code>COPY . .</code> copies your local <code>.env</code>). Halfway through building, you realize your mistake — so on Plate 2, you paste an opaque white sticker directly on top of the password (<code>RUN rm -f .env</code>). Looking straight down from the top (running <code>ls -la</code> inside the container), the password looks completely gone! Yet anyone who tilts the stack sideways or lifts Plate 2 off (<code>docker save</code>) still reads the exact plaintext password written permanently on Plate 1.</p>

<p>That is literally how <strong>Docker / OCI container images</strong> work under the hood. Every instruction in a <code>Dockerfile</code> that changes files (<code>COPY</code>, <code>ADD</code>, <code>RUN</code>) creates a brand-new, <strong>immutable read-only layer</strong> stored as a tar archive. At runtime, Linux stacks those layers together using a union filesystem (typically <strong>OverlayFS</strong>). When a later layer deletes a file from an earlier layer (<code>RUN rm -f .env</code>), Docker <strong>cannot edit the earlier layer</strong> because layers are immutable and content-addressed by SHA-256 hash. Instead, the new layer writes a special marker called a <strong>whiteout file</strong> (<code>.wh..env</code>) that merely tells OverlayFS: <em>"hide <code>.env</code> from the merged directory view."</em> The original <code>.env</code> bytes remain intact forever inside the earlier layer tarball!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Image metadata</span><span class="lz-v"><strong><code>Config.Env</code> &amp; <code>history</code>:</strong> visible to anyone via <code>docker inspect</code> and <code>docker history --no-trunc</code>. Every <code>ENV</code> and <code>ARG</code> value baked into the build lands here.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 (RUN rm)</span><span class="lz-v"><strong>Whiteout marker (<code>.wh..env</code>):</strong> hides <code>.env</code> and <code>.git/config</code> when you run <code>ls -la</code> inside the container, creating a dangerous false sense of security.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 (COPY .)</span><span class="lz-v"><strong>Immutable tar archive:</strong> because <code>.dockerignore</code> was missing, <code>COPY . /app</code> archived your local <code>.env</code> and <code>.git/config</code> permanently into this layer.</span></div>
  <div class="lz-layer"><span class="lz-k">Base layer</span><span class="lz-v"><strong><code>FROM node:22-alpine</code>:</strong> clean read-only operating system + Node.js runtime layers shared across builds.</span></div>
</div>

<p>And file layers are not the only place secrets stick inside an image. There are <strong>four classic Docker image leak channels</strong> every backend engineer must recognize immediately:</p>
<table>
  <thead>
    <tr>
      <th>Leak channel in Dockerfile</th>
      <th>Why developers do it</th>
      <th>Where the secret persists</th>
      <th>Command an attacker runs</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>COPY . .</code> without <code>.dockerignore</code></td>
      <td>Fastest way to copy project files on a laptop that already has <code>.env</code> and <code>.git/</code></td>
      <td>Inside the <code>COPY</code> layer tar archive</td>
      <td><code>docker save app:latest -o img.tar &amp;&amp; tar -xf img.tar</code></td>
    </tr>
    <tr>
      <td><code>COPY .env</code> + <code>RUN rm -f .env</code></td>
      <td>"I needed <code>.env</code> during build, then deleted it before shipping!"</td>
      <td>Earlier layer still keeps <code>.env</code>; later layer only adds whiteout <code>.wh..env</code></td>
      <td>Unpack earlier layer tarball or inspect with <code>dive app:latest</code></td>
    </tr>
    <tr>
      <td><code>ARG NPM_TOKEN</code> (passed via <code>--build-arg</code>)</td>
      <td>"<code>ARG</code> only exists during <code>docker build</code>, not at runtime!"</td>
      <td>Image build history, layer cache, and BuildKit provenance attestations (when <code>provenance: mode=max</code> is enabled)</td>
      <td><code>docker history --no-trunc app:latest</code></td>
    </tr>
    <tr>
      <td><code>ENV STRIPE_SECRET_KEY=...</code></td>
      <td>Hardcoding production config right into the image for convenience</td>
      <td>Image JSON config (<code>Config.Env</code>) AND every container spawned from it</td>
      <td><code>docker inspect --format '{{.Config.Env}}' app:latest</code></td>
    </tr>
  </tbody>
</table>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-7-3-docker-ci-a1.webp" alt="Docker image layer leak versus BuildKit ephemeral secret mount: on the left, stacked translucent layers keep a golden key permanently inside the middle layer even when covered by a patch on the top layer, easily seen from the side; on the right, a secret slides in temporarily during assembly and is withdrawn completely before the final container image is sealed."></p>
<p><em>Above:</em> on the left, deleting a secret in a later Dockerfile layer only puts an opaque patch on top — the golden key remains fused inside the earlier glass layer for anyone inspecting from the side. On the right, BuildKit mounts the key temporarily during one build step and withdraws it completely before sealing the final container image.</p>

<div class="note-ct"><strong>Lesson from a real student production project:</strong> on 02/07/2026, a real student web app's GIF picker broke with HTTP 403 because <code>NEXT_PUBLIC_GIPHY_API_KEY</code> was baked in at build time and fell back to GIPHY's revoked public beta key whenever the variable was missing during build. Moving the key to a backend proxy (<code>/api/v1/gifs</code>) as a <strong>runtime environment variable</strong> solved two problems at once: the secret stayed off the browser AND rotating the key became a fast container restart with <strong>zero Docker rebuild</strong>. That is the golden rule of container design: <strong>build an image ONCE with zero secrets, then inject runtime secrets when starting the container</strong> (we examine the browser side in <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Lesson 7.4</a>).</div>

<p><strong>"What if..." quick reality checks:</strong></p>
<ul>
  <li><strong>What if we push our Docker image to a Private registry (Docker Hub Private or private GHCR)?</strong> Just like a private Git repository (<a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Lesson 7.1</a>), a private registry is <em>not</em> a secret vault. Anyone with pull permissions (teammates, CI runners, VPS deploy tokens), any compromised read-only registry token, or one accidental toggle to public visibility exposes every layer and history entry inside the image.</li>
  <li><strong>What if I delete the file in the <em>same</em> <code>RUN</code> command (<code>RUN download-key &amp;&amp; use-key &amp;&amp; rm key</code>)?</strong> Keeping creation and deletion inside a single <code>RUN</code> does prevent the file from entering that layer's tarball — <em>however</em>, any key passed via <code>ARG</code> or inline shell command still lands in <code>docker history --no-trunc</code>, and if the command crashes halfway before <code>rm</code> runs, the intermediate cache layer keeps the secret! BuildKit secret mounts eliminate both risks cleanly.</li>
</ul>

<p><strong>See it with your own eyes on your machine (no Docker daemon required).</strong> Script <code>chay/sec-7-3-docker-ci/01-tang-anh-docker-va-build-secret.mjs</code> implements a miniature OCI/Docker layer engine with immutable layers, whiteouts, build history, and BuildKit ephemeral mounts. Run it to watch a vulnerable image hide <code>.env</code> from <code>ls -la</code> while an attacker extracts 5 leaked secrets, then watch the hardened BuildKit multi-stage image leak zero:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-7-3-docker-ci/01-tang-anh-docker-va-build-secret.mjs</span>
<span class="tok-comment">// Excerpt: vulnerable image build vs. hardened BuildKit multi-stage build</span>
export function buildVulnerableImage() {
  <span class="tok-comment">// No .dockerignore! Everything in project directory enters build context.</span>
  const img = new MiniDockerBuilder('single-stage-vuln', SAMPLE_CONTEXT, []);
  img.arg('NPM_TOKEN', 'npm_FAKE_BUILD_ARG_TOKEN_002');
  img.env('STRIPE_SECRET_KEY', 'sk_test_FAKE_ENV_STRIPE_003');
  img.copyAllFromContext();
  <span class="tok-comment">// Developer thinks deleting .env in a later RUN command removes it from the image!</span>
  img.runCreateOrDelete('rm -f .env &amp;&amp; rm -rf .git', {
    deletePaths: ['.env', '.git/config'],
  });
  return img.exportImage('labflow-api:vuln');
}

export function buildHardenedImage() {
  const dockerignore = ['.env', '.env.*', '.git/', '*.pem', '*.key', 'node_modules/'];
  <span class="tok-comment">// Stage 1: builder with .dockerignore + BuildKit ephemeral secret mount</span>
  const builder = new MiniDockerBuilder('builder', SAMPLE_CONTEXT, dockerignore);
  builder.copyAllFromContext();
  builder.runWithBuildKitSecret(
    'id=npmrc,target=/root/.npmrc npm ci &amp;&amp; npm run build',
    { '/root/.npmrc': '//registry.npmjs.org/:_authToken=npm_FAKE_BUILD_ARG_TOKEN_002' },
    (mounted) =&gt; {
      const authPresent = mounted['/root/.npmrc'].includes('_authToken=');
      return { 'dist/server.mjs': &#96;// compiled bundle (private registry auth ok: &#36;{authPresent})&#92;n&#96; };
    }
  );
  <span class="tok-comment">// Stage 2: clean runtime stage (copies ONLY compiled dist/ and package.json, zero secrets)</span>
  const runtime = new MiniDockerBuilder('runtime', {}, dockerignore);
  const builderFs = builder.getVisibleFilesystem();
  runtime.env('NODE_ENV', 'production');
  runtime.copyFiles(
    { 'package.json': builderFs['package.json'], 'dist/server.mjs': builderFs['dist/server.mjs'] },
    'COPY --from=builder /app/dist /app/dist'
  );
  return runtime.exportImage('labflow-api:hardened');
}</code></pre>

<div class="out">=== PHASE A: VULNERABLE DOCKER IMAGE (no .dockerignore + ARG + ENV + RUN rm .env) ===
  Visible files inside running container (ls -la): package.json, src/server.mjs
  Is .env visible in container ls? -&gt; false
  Layer 2 whiteout markers created by RUN rm: .env, .git/config
  Attacker inspection (docker save + history + inspect) found 5 LEAKED SECRETS:
    [LEAK] layer:layer-1 (COPY . /app) | .env -&gt; FAKE_DB_PASS_DOCKER_LAYER_001
    [LEAK] layer:layer-1 (COPY . /app) | .git/config -&gt; ghp_FAKE_GIT_TOKEN_IN_CONTEXT
    [LEAK] docker history --no-trunc | ARG NPM_TOKEN=npm_FAKE_BUILD_ARG_TOKEN_002 -&gt; npm_FAKE_BUILD_ARG_TOKEN_002
    [LEAK] docker history --no-trunc | ENV STRIPE_SECRET_KEY=sk_test_FAKE_ENV_STRIPE_003 -&gt; sk_test_FAKE_ENV_STRIPE_003
    [LEAK] docker inspect (.Config.Env) | STRIPE_SECRET_KEY=sk_test_FAKE_ENV_STRIPE_003 -&gt; sk_test_FAKE_ENV_STRIPE_003

=== PHASE B: HARDENED BUILDKIT MULTI-STAGE IMAGE (.dockerignore + --mount=type=secret) ===
  Visible files inside running container: package.json, dist/server.mjs
  Config.Env in final image: {"NODE_ENV":"production"}
  Attacker inspection found 0 leaked secrets (CLEAN!)</div>

<p>Read lines 2–7 of that output twice: inside the running container, <code>Is .env visible in container ls? -&gt; false</code>. A developer who checks only with <code>docker run --rm labflow-api:vuln ls -la</code> walks away convinced the image is clean — while an attacker unpacking <code>layer-1</code> pulls out both <code>.env</code> and <code>.git/config</code> effortlessly!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I added <code>RUN rm -f .env</code> right after <code>COPY . .</code>, and I checked with <code>docker exec ... ls -la</code> that <code>.env</code> is gone!"</strong> Running <code>rm</code> in a subsequent <code>RUN</code> instruction NEVER erases bytes from an earlier immutable layer — it only writes a whiteout marker hiding the file from the merged runtime view. Anyone who can pull the image runs <code>docker save</code> (or opens it in <code>dive</code>) and recovers your entire <code>.env</code> in seconds. Never let <code>.env</code> enter the build context in the first place.</p></div>

<h3>2. Passing build-time secrets safely: .dockerignore, BuildKit --mount=type=secret, and multi-stage builds</h3>
<p>Sometimes your application genuinely needs a credential <em>during</em> <code>docker build</code> — for example, an npm token (<code>.npmrc</code>) to install private company packages during your OJT internship, or an SSH key to clone a private Git dependency. How do you let <code>npm ci</code> authenticate during build without leaving a single byte of the token inside the final image?</p>

<p>Use an everyday analogy: <strong>borrowing a security guard's access badge to unlock the stockroom, grabbing the parts you need, and handing the badge right back BEFORE sealing the shipping box</strong>. The shipping box (your Docker image) contains the assembled product, never the guard's badge.</p>

<p>Docker solves this with three layers working together — all explained from zero:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Block at the door with <code>.dockerignore</code></span><span class="lz-d">When you run <code>docker build .</code>, Docker zips the current folder (the <strong>build context</strong>) and sends it to the build daemon. A <code>.dockerignore</code> file strips <code>.env</code>, <code>.env.*</code>, <code>.git</code>, <code>.npmrc</code>, and <code>*.pem</code> before they ever leave your disk.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Mount transiently via BuildKit</span><span class="lz-d"><code>RUN --mount=type=secret,id=npmrc,target=/root/.npmrc,required=true npm ci</code> mounts the secret in temporary memory (<code>tmpfs</code>) strictly for that one <code>RUN</code> instruction. The instant <code>npm ci</code> exits, the mount vanishes — zero bytes in layers, history, or cache.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Discard build stage (multi-stage)</span><span class="lz-d">Use <code>FROM node:22-alpine AS builder</code> to compile TypeScript/Next.js, then start a fresh <code>FROM node:22-alpine AS runtime</code> and copy <em>only</em> compiled artifacts (<code>COPY --from=builder</code>) as a non-root <code>USER node</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Inject runtime secrets only at startup</span><span class="lz-d"><code>DATABASE_URL</code>, <code>JWT_SECRET</code>, and payment keys NEVER appear in the Dockerfile. Pass them only at startup — preferring read-only secret files (<code>/run/secrets/</code>) or a Secret Manager over plain env vars.</span></div>
</div>

<div class="callout warn"><strong>Watch out for plain runtime environment variables:</strong> passing secrets via <code>docker run -e</code> or Compose <code>environment:</code> keeps them out of the image, but they still remain readable via <code>docker inspect &lt;container&gt;</code>, inside the container at <code>/proc/&lt;pid&gt;/environ</code> (inherited by child processes), and in crash or debug logs whenever code dumps <code>process.env</code>. For highly sensitive production credentials (database passwords, signing keys, payment keys), mount them as read-only files via Docker/Compose <code>secrets:</code> (mounted at <code>/run/secrets/&lt;name&gt;</code>) or fetch them directly from a Secret Manager (Vault, AWS/GCP Secret Manager) instead of plain env vars.</div>

<p>Here is the exact production-ready <code>Dockerfile</code>, <code>.dockerignore</code>, and <code>docker build</code> command pattern for a Node.js backend <em>(illustrative Docker/CLI reference not executed in this Node script; the exact layer &amp; lint rules are verified live in Demo 1 and Demo 2)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># --- .dockerignore (commit on Day 1 alongside .gitignore!) ---</span>
.env
.env.*
.git
.npmrc
*.pem
*.key
node_modules
dist

<span class="tok-comment"># --- Dockerfile (BuildKit multi-stage + ephemeral secret mount + non-root user) ---</span>
# syntax=docker/dockerfile:1
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
<span class="tok-comment"># Mount secret ONLY for this RUN step; required=true fails fast if secret is missing</span>
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc,required=true &#92;
    npm ci
COPY . .
RUN npm run build
<span class="tok-comment"># Strip devDependencies (TypeScript, ESLint, test runners...) before copying to runtime</span>
RUN npm prune --omit=dev

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/package.json ./package.json
USER node
CMD ["node", "dist/server.mjs"]

<span class="tok-comment"># --- Build command passing secret from host file OR host env (NEVER --build-arg!) ---</span>
docker build --secret id=npmrc,src=&#36;HOME/.npmrc -t labflow-api:1.4.2 .
<span class="tok-comment"># Or pass an environment variable directly from CI without creating a temp file:</span>
<span class="tok-comment"># RUN --mount=type=secret,id=npm_token,env=NPM_TOKEN npm ci</span>
docker build --secret id=npm_token,env=NPM_TOKEN -t labflow-api:1.4.2 .</code></pre>

<p><strong>Quick syntax note on the Dockerfile directives above:</strong></p>
<ul>
  <li><code># syntax=docker/dockerfile:1</code> — selects the Dockerfile frontend image (stable 1.x channel), ensuring newer BuildKit syntax such as <code>--mount=type=secret,env=...</code> and <code>required=true</code> is supported consistently across developer laptops and CI.</li>
  <li><code>id=npmrc,target=/root/.npmrc</code> — connects the CLI flag <code>--secret id=npmrc,src=...</code> to the temporary path <code>/root/.npmrc</code> inside that single <code>RUN</code> step (if you omit <code>target=</code>, BuildKit mounts it at <code>/run/secrets/&lt;id&gt;</code> by default).</li>
  <li><code>RUN npm prune --omit=dev</code> (or a dedicated prod-deps stage using <code>npm ci --omit=dev</code>) — strips build-only <code>devDependencies</code> (TypeScript compiler, linters, test frameworks) so the final <code>runtime</code> image truly stays minimal instead of shipping build tools into production.</li>
  <li><code>--chown=node:node</code> + <code>USER node</code> — ensures the final container runs with least privilege rather than <code>root</code>, limiting damage if an attacker ever achieves code execution inside the container.</li>
</ul>

<p><strong>Automate catching bad Dockerfiles before anyone runs <code>docker build</code>!</strong> Script <code>chay/sec-7-3-docker-ci/02-dockerfile-lint-va-scanner.mjs</code> implements a static analyzer (inspired by <strong>Hadolint</strong> and <strong>Trivy config</strong>) that audits a <code>Dockerfile</code>, <code>.dockerignore</code>, and <code>compose.yml</code> bundle together:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-7-3-docker-ci/02-dockerfile-lint-va-scanner.mjs</span>
<span class="tok-comment">// Excerpt: core static audit rules for Dockerfile + .dockerignore + compose.yml</span>
const SECRET_KEY_RE = /(SECRET|TOKEN|PASSWORD|PASSWD|API_KEY|PRIVATE_KEY|DATABASE_URL|AUTH_KEY|ACCESS_KEY)/i;

<span class="tok-comment">// DKR-002: Sensitive ARG or ENV baked into image metadata/history</span>
const argEnvMatch = line.match(/^(ARG|ENV)&#92;s+([A-Za-z0-9_]+)/i);
if (argEnvMatch &amp;&amp; SECRET_KEY_RE.test(argEnvMatch[2])) {
  findings.push({
    id: 'DKR-002', severity: 'CRITICAL', line: lineNo,
    message: &#96;&#36;{argEnvMatch[1].toUpperCase()} &#36;{argEnvMatch[2]} bakes secret into image metadata/history; use BuildKit --mount=type=secret or runtime env&#96;,
  });
}

<span class="tok-comment">// DKR-003: Directly copying secret files into an immutable layer</span>
if (/^(COPY|ADD)&#92;s+.*(&#92;.env&#92;b|&#92;.npmrc&#92;b|&#92;.pem&#92;b|&#92;.key&#92;b|id_rsa&#92;b)/i.test(line)) {
  findings.push({ id: 'DKR-003', severity: 'CRITICAL', line: lineNo, message: &#96;Direct copy of sensitive file in "&#36;{line}" permanently embeds it in a layer&#96; });
}

<span class="tok-comment">// DKR-004: Deleting secret files in a later RUN layer (whiteout trap!)</span>
if (/^RUN&#92;s+.*&#92;brm&#92;b.*(&#92;.env&#92;b|&#92;.npmrc&#92;b|&#92;.pem&#92;b|&#92;.key&#92;b|&#92;.git&#92;b)/i.test(line)) {
  findings.push({ id: 'DKR-004', severity: 'HIGH', line: lineNo, message: &#96;Deleting secret in RUN (&#36;{line}) only adds a whiteout; earlier layers still keep the file&#96; });
}</code></pre>

<div class="out">=== AUDIT A: VULNERABLE DOCKERFILE + EMPTY .dockerignore + VULNERABLE compose.yml ===
  Status: FAIL (7 issues detected)
    [CRITICAL] DKR-002 (line 3): ARG NPM_TOKEN bakes secret into image metadata/history; use BuildKit --mount=type=secret or runtime env
    [CRITICAL] DKR-002 (line 4): ENV DATABASE_URL bakes secret into image metadata/history; use BuildKit --mount=type=secret or runtime env
    [CRITICAL] DKR-003 (line 6): Direct copy of sensitive file in "COPY .env .env" permanently embeds it in a layer
    [HIGH] DKR-004 (line 7): Deleting secret in RUN (RUN npm ci &amp;&amp; rm -f .env) only adds a whiteout; earlier layers still keep the file
    [CRITICAL] DKR-001 (line 1): COPY . used but .dockerignore is missing: .env, .env.*, .git
    [MEDIUM] DKR-005 (line 1): Final image stage runs as root (missing non-root USER instruction)
    [HIGH] DKR-006 (line 6): compose.yml hardcodes JWT_SECRET in plaintext; use host env substitution or Docker secrets

=== AUDIT B: HARDENED MULTI-STAGE BUILDKIT DOCKERFILE + .dockerignore + compose.yml ===
  Status: PASS (0 issues detected)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I used <code>ARG NPM_TOKEN</code> with <code>docker build --build-arg</code> instead of <code>ENV</code>, so it is completely safe!"</strong> Wrong! Even without <code>ENV</code>, Docker records <code>ARG</code> values in <code>docker history --no-trunc</code>, build cache metadata, and BuildKit provenance attestations whenever <code>provenance: mode=max</code> is enabled (the default of <code>docker/build-push-action</code> on public repos — even when the <code>ARG</code> lived only inside an earlier discarded <code>builder</code> stage!). Docker's own official BuildKit documentation explicitly warns: <strong>never pass secrets through <code>ARG</code> or <code>ENV</code> — always use <code>--mount=type=secret</code></strong> (or <code>--mount=type=ssh</code> for SSH agents).</p></div>

<p><em>Want to go deeper into Docker build caching, Compose networking, volumes, and multi-stage optimization?</em> Explore our dedicated <a href="/courses/docker">Docker course</a> (everything needed for security is covered right here; that course expands your operational Docker mastery).</p>

<h3>3. Secrets in CI logs: how masking (***) works, and 4 classic CI log leak patterns</h3>
<p>Now follow your code from your laptop into <strong>CI/CD</strong> (Continuous Integration / Continuous Deployment — such as GitHub Actions, GitLab CI, or Jenkins). Every time you push a commit, a CI runner boots up, checks out your code, injects your configured CI Secrets (<code>GITHUB_TOKEN</code>, Docker Hub password, VPS SSH key, AWS key), builds your Docker image, runs tests, and streams every line of <code>stdout</code> and <code>stderr</code> to a web log page visible to every contributor (and to the entire public internet on public repositories!).</p>

<p>To prevent accidents, GitHub Actions runs an automatic <strong>log masker</strong>: whenever a log line contains the exact string of a registered secret, the runner replaces it with <code>***</code> before saving the log. Beginners see <code>API_KEY=***</code> once and assume CI logs can never leak secrets. <strong>That assumption is dangerously false!</strong></p>

<p>Think of the CI log masker as an <strong>automatic black marker scanning a printed newspaper for one exact word</strong> (say, <code>"SECRET123"</code>). Look at what happens the moment that word changes shape:</p>
<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-7-3-docker-ci-a2.webp" alt="Naive CI log masking versus hardened CI log protection: on top, an exact-match scanner hides plain keys but lets transformed or multi-piece keys slip through onto a public log monitor; on the bottom, a multi-layer gate catches plain, encoded, and split secrets so the log monitor stays completely clean."></p>
<p><em>Above:</em> an exact-string CI masker blacks out the unmodified secret, but transformed forms (Base64, URL-encoded, Basic Auth headers) and split multi-line keys glide straight past it onto the public build log screen. Hardened CI pipelines combine strict workflow hygiene with multi-encoding, multi-line, and pattern-based scrubbing.</p>

<p>Here are the <strong>4 classic CI log leak patterns</strong> tested in Demo 3 (Phase A):</p>
<table>
  <thead>
    <tr>
      <th>CI Log Leak Pattern</th>
      <th>How it happens in real pipelines</th>
      <th>Why <code>***</code> misses it</th>
      <th>How to prevent it</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Encoding / transformation</strong><br>(Base64, plus variants like URL-encode <code>%40</code> &amp; JSON-escape)</td>
      <td><code>echo &#36;KEY | base64</code>, URL-encoded database password in a connection string, or JSON-escaped characters printed in debug output</td>
      <td>The resulting characters no longer match the raw registered secret string</td>
      <td>Never pipe secrets into <code>base64</code>/<code>echo</code>; avoid printing connection strings; scrub encoded variants</td>
    </tr>
    <tr>
      <td><strong>2. Combined / wrapped auth headers</strong><br>(e.g., Basic Auth <code>base64(user:pass)</code>)</td>
      <td>Running <code>curl -v</code> or verbose HTTP clients that print <code>Authorization: Basic &lt;base64(user:pass)&gt;</code></td>
      <td>Combining <code>user:</code> + secret and Base64-encoding produces a completely different token string</td>
      <td>Never run <code>curl -v</code> / verbose HTTP debug with credentials; scrub <code>Authorization:</code> headers at the log boundary</td>
    </tr>
    <tr>
      <td><strong>3. Multiline / structured secrets</strong><br>(SSH / PEM keys, service-account JSON)</td>
      <td>Printing or debugging a multi-line <code>SSH_PRIVATE_KEY</code> or structured JSON credential line by line, or after reformatting/line-wrapping</td>
      <td>A <strong>naive whole-block masker</strong> (like Demo 3's <code>NaiveCiMasker</code>) fails when logs arrive one line at a time. Real GitHub Actions runners split Settings secrets per line, <em>yet</em> structured JSON/PEM values still frequently break masking when transformed, escaped, or re-wrapped across lines</td>
      <td>Decode Base64 straight into a <code>chmod 600</code> file (never stdout), register each line/field with <code>::add-mask::</code> when loaded dynamically, and prefer OIDC over static keys</td>
    </tr>
    <tr>
      <td><strong>4. Dynamically minted tokens</strong><br>(logged before <code>::add-mask::</code>)</td>
      <td>A step calls Vault, AWS STS, or a GitHub App API to mint a short-lived token, then logs the JSON response</td>
      <td>The runner only masks secrets declared in Settings — it has no idea your script just minted a brand-new token</td>
      <td>Emit <code>echo "::add-mask::&#36;TOKEN"</code> <strong>BEFORE</strong> any command that could print it, and suppress raw API response output (<code>curl -sS</code>)</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><strong>Plus 3 bad workflow habits that actively dump secrets into logs (caught in Demo 3 Phase C):</strong> even if a masker works perfectly, writing inline <code>&#36;{{ secrets.* }}</code> directly inside a shell <code>run:</code> block (exposing secrets in script text/error traces), enabling debug flags like <code>set -x</code> or <code>printenv</code> with secrets in scope, or checking out untrusted fork PR code under <code>pull_request_target</code> (letting an attacker run <code>env | base64</code>) actively hands secrets to the logs!</div>

<p>Memorize these <strong>5 hard rules for leak-free CI workflows</strong>:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bind secrets via step <code>env:</code> — NEVER inline <code>&#36;{{ secrets.* }}</code> in <code>run:</code></div><div class="lz-nsub">Write <code>env: { API_KEY: &#36;{{ secrets.API_KEY }} }</code> and reference <code>"&#36;API_KEY"</code> in Bash so the secret never enters script text or error traces.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Call <code>::add-mask::</code> BEFORE printing or using dynamically fetched tokens</div><div class="lz-nsub">Any credential fetched from Vault, AWS STS, or an internal login API during a job is invisible to the default masker until registered.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ban <code>set -x</code>, <code>curl -v</code>, and <code>printenv</code> in jobs with secrets in scope</div><div class="lz-nsub">Debug flags echo expanded arguments, Authorization headers, and full environment dumps straight into persistent CI logs.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Pin third-party Actions to full 40-char commit SHAs + minimal <code>permissions:</code></div><div class="lz-nsub">Mutable tags like <code>@v45</code> can be hijacked to dump runner memory straight into Base64 logs (exact mechanism of <code>CVE-2025-30066</code> in Section 5!).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Prefer OIDC short-lived federation over static cloud keys</div><div class="lz-nsub">With <code>id-token: write</code>, GitHub proves your repo/branch identity to AWS/GCP/Azure and gets temporary credentials that expire in minutes — zero static secret to leak!</div></div></div>
</div>

<p><strong>Watch all four CI log leak patterns happen live — and watch our hardened masker + workflow linter shut them down!</strong> Note that Phase A models a <em>naive whole-block masker</em> (which misses multiline SSH lines altogether), while Phase C catches the bad workflow habits (<code>set -x</code>, inline <code>&#36;{{ secrets.* }}</code>, <code>pull_request_target</code>, unpinned tags). Run <code>chay/sec-7-3-docker-ci/03-che-log-ci-va-bypass.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-7-3-docker-ci/03-che-log-ci-va-bypass.mjs</span>
<span class="tok-comment">// Excerpt: HardenedCiMasker (multi-encoding + multiline + ::add-mask:: + pattern scrubbers)</span>
export class HardenedCiMasker {
  constructor(initialSecrets = []) {
    this.needles = new Set();
    for (const s of initialSecrets) this.addMask(s);
  }

  addMask(value) {
    if (!value) return;
    const raw = String(value);
    const variants = new Set([
      raw,
      Buffer.from(raw, 'utf8').toString('base64'),
      encodeURIComponent(raw),
      JSON.stringify(raw).slice(1, -1),
    ]);
    <span class="tok-comment">// Register every non-header body line of multiline secrets (PEM / SSH keys)</span>
    for (const line of raw.split(/&#92;r?&#92;n/)) {
      const trimmed = line.trim();
      if (trimmed.length &gt;= 12 &amp;&amp; !trimmed.startsWith('-----')) {
        variants.add(trimmed);
        variants.add(Buffer.from(trimmed, 'utf8').toString('base64'));
      }
    }
    for (const v of variants) {
      if (v &amp;&amp; v.length &gt;= 6) this.needles.add(v);
    }
  }

  maskLine(line) {
    let out = String(line);
    const sorted = [...this.needles].sort((a, b) =&gt; b.length - a.length);
    for (const needle of sorted) out = out.split(needle).join('***');
    return out
      .replace(/(Authorization:&#92;s*(?:Bearer|Basic)&#92;s+)[A-Za-z0-9+/=._*-]+/gi, '&#36;1***')
      .replace(/(postgres(?:ql)?:&#92;/&#92;/[^:&#92;s"']+:)(?:[^@&#92;s"']+)(@)/gi, '&#36;1***&#36;2')
      .replace(/&#92;b(gh[pousr]_[A-Za-z0-9_]{10,})&#92;b/g, '***')
      .replace(/&#92;b(sk_(?:live|test)_[A-Za-z0-9_]{8,})&#92;b/g, '***')
      .replace(/&#92;b(AKIA[0-9A-Z]{16})&#92;b/g, '***');
  }
}</code></pre>

<div class="out">=== PHASE A: NAIVE WHOLE-BLOCK CI MASKER (4 log-leak patterns) ===
  Step 1 (direct echo): API_KEY=***
  Step 2 (base64 encoded): B64=c2tfdGVzdF9GQUtFX0NJX0RFTU9fS0VZXzk4NzY1NDMyMTA=
  Step 3 (Basic auth header): Authorization: Basic Y2k6c2tfdGVzdF9GQUtFX0NJX0RFTU9fS0VZXzk4NzY1NDMyMTA=
  Step 4 (multiline SSH line 1): -----BEGIN OPENSSH … KEY-----
  Step 4 (multiline SSH line 2): b3BlbnNzaC1FAKE_SSH_LINE_1_SECRET_MATERIAL_AAAA
  Step 4 (multiline SSH line 3): b3BlbnNzaC1FAKE_SSH_LINE_2_SECRET_MATERIAL_BBBB
  Step 4 (multiline SSH line 4): -----END OPENSSH … KEY-----
  Step 5 (minted token logged BEFORE ::add-mask::): token=ghs_FAKE_RUNTIME_TOKEN_778899AABB
  Leaked Base64 key?                        -&gt; true
  Leaked Basic Auth header?                 -&gt; true
  Leaked SSH inner line (whole-block miss)? -&gt; true
  Leaked minted token?                      -&gt; true

=== PHASE B: HARDENED CI MASKER (multi-encoding + multiline + ::add-mask::-first + regex) ===
  Step 1 (direct echo): API_KEY=***
  Step 2 (base64 encoded): B64=***
  Step 3 (Basic auth header): Authorization: Basic ***
  Step 4 (multiline SSH line 1): -----BEGIN OPENSSH … KEY-----
  Step 4 (multiline SSH line 2): ***
  Step 4 (multiline SSH line 3): ***
  Step 4 (multiline SSH line 4): -----END OPENSSH … KEY-----
  Step 5 (minted token logged BEFORE ::add-mask::): token=***
  Any secret leaked (raw, base64, Basic, SSH, or minted)? -&gt; false

=== PHASE C: GITHUB ACTIONS WORKFLOW SECURITY LINTER ===
  Vulnerable workflow findings: 5
    [HIGH] CI-004 (line 7): Action actions/checkout@v4 uses mutable tag instead of 40-char commit SHA (CVE-2025-30066 lesson)
    [CRITICAL] CI-003 (line 9): pull_request_target checks out untrusted fork head code with repository secrets!
    [HIGH] CI-004 (line 10): Action tj-actions/changed-files@v45 uses mutable tag instead of 40-char commit SHA (CVE-2025-30066 lesson)
    [HIGH] CI-002 (line 13): Debug trace/env dump "set -x" inside CI step risks leaking secrets into logs
    [CRITICAL] CI-001 (line 14): Direct &#36;{{ secrets.* }} interpolated inside shell run: block; bind via env:
  Hardened workflow findings:   0 (CLEAN!)</div>

<p><em>About the output box:</em> the two header lines of the fake SSH key are abbreviated to <code>-----BEGIN/END OPENSSH … KEY-----</code> so this repository's own gitleaks pre-commit hook does not flag the lesson; the script prints the full standard header.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "My workflow runs on <code>pull_request_target</code> so external contributors' PRs can run full integration tests with our staging secrets!"</strong> Combining <code>pull_request_target</code> with <code>actions/checkout</code> pointing to <code>&#36;{{ github.event.pull_request.head.sha }}</code> is one of the most famous GitHub Actions exploits ("pwn request"). Anyone on the internet can open a Pull Request that edits <code>package.json</code>'s <code>test</code> script to run <code>env | base64</code>, stealing every staging and production secret in your repository! Use normal <code>pull_request</code> (which withholds secrets from forks), or separate untrusted builds from privileged steps completely.</p></div>

<p><em>Want to master full GitHub Actions workflows, reusable jobs, environments, and deployment approvals?</em> Read our <a href="/courses/github-actions">GitHub Actions course</a> alongside this lesson.</p>

<h3>4. Real-world templates: Node.js + Docker + GitHub Actions OIDC — and Over in Spring Boot (Java)</h3>
<p>Let us put Docker BuildKit secrets and hardened GitHub Actions together into a real production workflow you can adapt for your own VPS or OJT team. Pay close attention to four things: minimal top-level <code>permissions:</code>, full 40-character commit SHAs on every <code>uses:</code> action, passing the build secret to <code>docker/build-push-action</code> via <code>secrets:</code> (never <code>build-args:</code>!), and logging into cloud/registry via <strong>OIDC</strong> instead of a permanent static password <em>(illustrative GitHub Actions YAML not executed locally; the exact rules it obeys are enforced by Demo 2 and Demo 3)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># .github/workflows/build-and-push.yml (illustrative reference — verify real SHAs when copying)</span>
name: Build and push hardened image
on:
  push:
    branches: [main]

<span class="tok-comment"># Least-privilege GITHUB_TOKEN + OIDC id-token for keyless auth</span>
permissions:
  contents: read
  packages: write
  id-token: write

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      <span class="tok-comment"># Pin every third-party action to a full 40-char immutable commit SHA</span>
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 <span class="tok-comment"># v4.2.2</span>

      - uses: docker/setup-buildx-action@b5ca514318bd6ebac0fb2aedd5d36ec1b5c232a2 <span class="tok-comment"># v3.10.0</span>

      - name: Login to GHCR with short-lived GITHUB_TOKEN
        uses: docker/login-action@74a5d142397b4f367a81961eba4e8cd7edddf772 <span class="tok-comment"># v3.4.0</span>
        with:
          registry: ghcr.io
          username: &#36;{{ github.actor }}
          password: &#36;{{ secrets.GITHUB_TOKEN }}

      <span class="tok-comment"># BuildKit secret passed via &#96;secrets:&#96; (NEVER &#96;build-args:&#96;!)</span>
      - name: Build and push image
        uses: docker/build-push-action@471d1dc4e07e5cdedd4c2171150001c434f0b7a4 <span class="tok-comment"># v6.15.0</span>
        with:
          context: .
          push: true
          tags: ghcr.io/&#36;{{ github.repository }}:&#36;{{ github.sha }}
          secrets: |
            npmrc=&#36;{{ secrets.NPMRC_CONTENT }}

      <span class="tok-comment"># Keyless OIDC step using &#96;id-token: write&#96; (omit &#96;id-token: write&#96; if you do not use OIDC!)</span>
      - name: Assume AWS deploy role via OIDC (zero static AWS keys)
        uses: aws-actions/configure-aws-credentials@e3dd6a429d7300a6a4c196c26e071d42e0343502 <span class="tok-comment"># v4.0.2</span>
        with:
          role-to-assume: arn:aws:iam::123456789012:role/github-labflow-deploy
          aws-region: ap-southeast-1</code></pre>

<p><strong>Over in Spring Boot (Java):</strong> Java backend teams at companies like FPT Software hit the exact same Docker &amp; CI secret traps — usually with <strong>Maven <code>settings.xml</code></strong> (containing credentials for private Nexus, Artifactory, or GitHub Packages repositories) or <code>application-prod.yml</code> (containing PostgreSQL / Redis passwords). Never <code>COPY settings.xml /root/.m2/settings.xml</code> into your image! Instead, mount <code>settings.xml</code> transiently via BuildKit, compile a lean JAR in the builder stage, copy only the JAR into a JRE-only runtime image as a non-root user, and load runtime secrets via Spring Boot's <code>configtree:/run/secrets/</code> from <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Lesson 7.1</a> <em>(illustrative Dockerfile not run locally; same multi-stage &amp; BuildKit secret isolation verified in Demo 1)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># syntax=docker/dockerfile:1</span>
<span class="tok-comment"># Spring Boot / Maven multi-stage Dockerfile (illustrative reference)</span>
FROM maven:3.9-eclipse-temurin-21-alpine AS builder
WORKDIR /workspace
COPY pom.xml .
COPY src ./src
<span class="tok-comment"># Mount private Nexus/Artifactory settings.xml ONLY during Maven build (-B = batch mode)</span>
RUN --mount=type=secret,id=maven_settings,target=/root/.m2/settings.xml,required=true &#92;
    mvn -B clean package -DskipTests

<span class="tok-comment"># Runtime stage: JRE-only (no Maven, no JDK compiler, no settings.xml), non-root user</span>
FROM eclipse-temurin:21-jre-alpine AS runtime
RUN addgroup -S spring &amp;&amp; adduser -S spring -G spring
WORKDIR /app
COPY --from=builder --chown=spring:spring /workspace/target/*.jar app.jar
USER spring
<span class="tok-comment"># Runtime secrets injected ONLY at container startup (e.g. SPRING_CONFIG_IMPORT=configtree:/run/secrets/)</span>
ENTRYPOINT ["java", "-jar", "/app/app.jar"]</code></pre>

<p><strong>Quick Java/Maven flags explained:</strong> <code>-B</code> puts Maven in non-interactive batch mode (clean CI logs without noisy progress bars); <code>eclipse-temurin:21-jre-alpine</code> ships only the Java Runtime Environment (JRE) needed to run the JAR, excluding <code>javac</code>, <code>mvn</code>, and any cached build metadata from the final attack surface.</p>

<h3>5. Attacker's lens: 3 real-world Docker &amp; CI secret breaches, detection tools, and advanced variants</h3>
<p>Everything in this lesson exists because real attackers repeatedly harvest billions of dollars worth of infrastructure from Docker build mistakes and CI logs. Study three well-documented real-world incidents:</p>
<ol>
  <li><strong>Codecov Bash Uploader supply-chain &amp; CI secret exfiltration (January – April 2021, disclosed April 15, 2021 — source: Codecov Official Post-Mortem):</strong> attackers exploited an error in Codecov's <strong>Docker image creation process</strong> to extract a credential that allowed them to modify the official Codecov Bash Uploader script. For over two months, whenever customer CI pipelines ran that uploader, the modified script silently read all CI environment variables (API tokens, Git credentials, cloud keys) and exfiltrated them to an external server — forcing major organizations (including HashiCorp, Twilio, and Rapid7) to rotate credentials. <em>Lesson:</em> one Docker image build leak can escalate into a massive CI/CD supply-chain compromise; keep CI secrets narrowly scoped and short-lived.</li>
  <li><strong>Travis CI Forked Pull Request Secret Exposure (September 2021 — <code>CVE-2021-41077</code>, source: Travis CI Security Bulletin / NVD):</strong> for roughly a week in September 2021, a bug in Travis CI exposed secure environment variables of public repositories to builds triggered by external forked Pull Requests. Any attacker who forked a public repo and opened a PR could print the upstream project's signing keys and deployment tokens. <em>Lesson:</em> treat untrusted PR triggers as an adversarial boundary, rotate secrets immediately after any CI platform advisory, and avoid keeping long-lived static admin keys in CI.</li>
  <li><strong><code>tj-actions/changed-files</code> GitHub Actions Compromise (March 14–15, 2025 — <code>CVE-2025-30066</code>, source: GitHub Security Advisory / CISA KEV / NVD):</strong> attackers compromised the repository of a widely used third-party GitHub Action (<code>tj-actions/changed-files</code>) and retroactively repointed floating version tags (<code>v1</code> through <code>v45.0.7</code>) to a malicious commit. The payload scanned the GitHub Actions Runner worker process memory, extracted active CI secrets (PATs, npm tokens, cloud keys, SSH keys), and <strong>printed them Base64-encoded directly into the public GitHub Actions workflow logs</strong> — deliberately bypassing GitHub's built-in <code>***</code> log masker! <em>Lesson:</em> never trust mutable tags like <code>@v45</code> (pin to full 40-char commit SHAs), enforce minimal <code>permissions:</code>, and remember that <code>***</code> masking cannot defend against encoded output.</li>
</ol>

<p><strong>How to detect Docker &amp; CI leaks on your own projects (manual inspection + industry scanners):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Manual inspect</span><span class="lz-t"><code>docker history</code> &amp; <code>dive</code></span><span class="lz-d">Run <code>docker history --no-trunc &lt;img&gt;</code>, <code>docker inspect &lt;img&gt;</code>, and open the image in <strong>dive</strong> (a terminal layer explorer that shows every file added, changed, or deleted in each layer) before pushing.</span></div>
  <div class="lz-step"><span class="lz-k">2. Static lint</span><span class="lz-t"><code>hadolint</code>, <code>actionlint</code> &amp; <code>zizmor</code></span><span class="lz-d">Run <strong>Hadolint</strong> (a Dockerfile linter) on Dockerfiles, plus <strong>actionlint</strong> (a GitHub Actions syntax &amp; bug linter) and <strong>zizmor</strong> (a security scanner for GitHub Actions workflows) on PRs to catch bad <code>ARG</code>/<code>ENV</code>, inline <code>&#36;{{ secrets.* }}</code>, <code>pull_request_target</code>, and unpinned actions.</span></div>
  <div class="lz-step"><span class="lz-k">3. Image secret scan</span><span class="lz-t"><code>trivy image --scanners secret</code></span><span class="lz-d">Run <strong>Trivy</strong> (an open-source container vulnerability and secret scanner) in CI right after <code>docker build</code> and <em>before</em> <code>docker push</code>; fail the pipeline immediately (<code>--exit-code 1</code>) if any secret pattern appears in any layer.</span></div>
  <div class="lz-step"><span class="lz-k">4. CI hygiene &amp; OIDC</span><span class="lz-t">Audit logs &amp; kill static keys</span><span class="lz-d">Review workflow permissions (<code>contents: read</code> by default), migrate AWS/GCP/Azure deploy steps to OIDC federation, and delete obsolete CI logs if an accident occurs (after rotating keys first!).</span></div>
</div>

<p><strong>Three advanced variants interviewers and senior AppSec engineers test:</strong></p>
<ul>
  <li><strong>BuildKit provenance &amp; SBOM attestations:</strong> a <em>provenance attestation</em> is a machine-readable record of how, where, and with what inputs an image was built; an <em>SBOM attestation</em> (Software Bill of Materials) lists every package inside the image (see <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Lesson 8.3</a>). Standard local <code>docker build</code> does not attach provenance, and BuildKit's default <code>mode=min</code> omits build arguments — <strong>however</strong>, with <code>provenance: mode=max</code> (the default of <code>docker/build-push-action</code> on public GitHub repos, or when enabled explicitly), <code>build-arg</code> values can end up inside the attestation even if the <code>ARG</code> lived only in a discarded <code>builder</code> stage!</li>
  <li><strong>CI Artifacts &amp; Cache leaks:</strong> uploading your whole workspace via <code>actions/upload-artifact</code> or caching <code>~/.npmrc</code> / <code>~/.docker/config.json</code> via <code>actions/cache</code> lets anyone with artifact read permission download your credentials — or lets a forked PR poison a shared build cache (covered further in <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>).</li>
  <li><strong>Non-ephemeral self-hosted runners:</strong> on a student or company VPS running a persistent GitHub self-hosted runner, files written to <code>/tmp</code>, environment caches, or <code>~/.docker/config.json</code> survive from Job 1 into Job 2! Never connect a non-ephemeral self-hosted runner to a public repository.</li>
</ul>

<h3>6. Lock it down with automated regression tests</h3>
<p>Just like every chapter in this course, security rules that live only in someone's head get broken at 2 AM before a deadline. Script <code>chay/sec-7-3-docker-ci/04-test-hoi-quy-docker-ci.mjs</code> runs eight automated regression tests with Node's built-in <code>node:test</code> verifying image layer leaks, BuildKit clean builds, Dockerfile/compose auditing, CI log masking bypasses vs. hardened masking, and GitHub Actions workflow linting:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node --test chay/sec-7-3-docker-ci/04-test-hoi-quy-docker-ci.mjs</span>
<span class="tok-comment">// Excerpt: automated regression tests for Docker layers, BuildKit, and CI masking</span>
test('1. Vulnerable image hides .env in container view after RUN rm, yet leaks it in layer 1', () =&gt; {
  const vuln = buildVulnerableImage();
  assert.equal(Object.hasOwn(vuln.visibleFiles, '.env'), false);
  const findings = attackerInspectImage(vuln, DEMO_SECRETS);
  assert.ok(findings.some((f) =&gt; f.source.startsWith('layer:layer-1') &amp;&amp; f.location === '.env'));
});

test('3. Hardened BuildKit multi-stage image with .dockerignore leaks zero secrets', () =&gt; {
  const safe = buildHardenedImage();
  const findings = attackerInspectImage(safe, DEMO_SECRETS);
  assert.equal(findings.length, 0);
  assert.equal(safe.configEnv.NODE_ENV, 'production');
});

test('7. Hardened CI masker redacts plaintext, Base64, URL-encoded, Basic auth, multiline PEM, and minted tokens', () =&gt; {
  const masker = new HardenedCiMasker([FAKE_API_KEY, FAKE_SSH_KEY]);
  masker.addMask(FAKE_MINTED_TOKEN);
  const b64 = Buffer.from(FAKE_API_KEY, 'utf8').toString('base64');
  assert.equal(masker.maskLine(&#96;b64=&#36;{b64}&#96;).includes(b64), false);
  assert.equal(masker.maskLine(&#96;oidc=&#36;{FAKE_MINTED_TOKEN}&#96;).includes(FAKE_MINTED_TOKEN), false);
});</code></pre>

<div class="out">✔ 1. Vulnerable image hides .env in container view after RUN rm, yet leaks it in layer 1 (0.832459ms)
✔ 2. Vulnerable image leaks ARG in docker history and ENV in Config.Env (0.140791ms)
✔ 3. Hardened BuildKit multi-stage image with .dockerignore leaks zero secrets (0.353791ms)
✔ 4. auditDockerBundle flags all 7 findings (6 rules: DKR-001..DKR-006) in vulnerable bundle (0.651792ms)
✔ 5. auditDockerBundle passes clean hardened Dockerfile + .dockerignore + compose.yml (0.299292ms)
✔ 6. Naive whole-block CI masker misses Base64-encoded secret and multiline SSH key lines (0.209833ms)
✔ 7. Hardened CI masker redacts plaintext, Base64, URL-encoded, Basic auth, multiline PEM, and minted tokens (0.941375ms)
✔ 8. auditWorkflowYaml catches inline secrets, set -x, pull_request_target checkout, and unpinned actions (0.742375ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 76.278</div>

<h3>7. How teams handle Docker &amp; CI secrets in production</h3>
<p>Compare the shortcuts that <em>feel</em> safe during a student demo against the practices required in real engineering teams:</p>
<table>
  <thead>
    <tr>
      <th>Approach that feels enough (NOT safe!)</th>
      <th>Production-grade practice</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>COPY . .</code> then <code>RUN rm -f .env</code></td>
      <td>Exclude <code>.env</code>, <code>.env.*</code>, <code>.git</code>, <code>.npmrc</code>, <code>*.pem</code> in <code>.dockerignore</code> so they never enter the build context</td>
    </tr>
    <tr>
      <td>Passing tokens via <code>ARG NPM_TOKEN</code> / <code>--build-arg</code></td>
      <td>Use BuildKit <code>RUN --mount=type=secret,id=...,required=true</code> (ephemeral tmpfs, zero trace in layers/history)</td>
    </tr>
    <tr>
      <td>Single-stage image running as default <code>root</code></td>
      <td>Multi-stage build (builder → lean runtime) + explicit non-root <code>USER</code> + Trivy secret scan gate before <code>docker push</code></td>
    </tr>
    <tr>
      <td>Relying on GitHub's <code>***</code> while debugging with <code>set -x</code> or <code>base64</code></td>
      <td>Never echo/encode/debug secrets; register dynamic tokens with <code>::add-mask::</code> BEFORE use; avoid <code>curl -v</code> with auth headers</td>
    </tr>
    <tr>
      <td><code>run: curl -H "Bearer &#36;{{ secrets.KEY }}"</code></td>
      <td>Bind secret in step <code>env:</code> and reference quoted shell variable <code>"&#36;KEY"</code></td>
    </tr>
    <tr>
      <td>Pinning third-party Actions with mutable tags (<code>@v4</code>, <code>@main</code>)</td>
      <td>Pin to full 40-char commit SHA (with version comment) + Dependabot/Renovate updates (see <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Lesson 8.3</a>)</td>
    </tr>
    <tr>
      <td>Storing permanent AWS/GCP admin keys in GitHub Secrets</td>
      <td>Use GitHub OIDC (<code>id-token: write</code>) + short-lived least-privilege cloud IAM roles + protected Environments with reviewer approval</td>
    </tr>
  </tbody>
</table>

<p><strong>6-point PR &amp; CI/CD Security Review Checklist (use this on your team projects and OJT):</strong></p>
<ol>
  <li>Every repo with a <code>Dockerfile</code> has a <code>.dockerignore</code> blocking <code>.env</code>, <code>.env.*</code>, <code>.git</code>, <code>.npmrc</code>, <code>*.pem</code>, <code>*.key</code>.</li>
  <li>Zero sensitive <code>ARG</code> or <code>ENV</code> values in any Dockerfile; build-time credentials use <code>--mount=type=secret</code>.</li>
  <li>Final stage is minimal, runs as a non-root <code>USER</code>, and passes <code>trivy image --scanners secret --exit-code 1</code> before pushing to a registry.</li>
  <li>Every GitHub Actions workflow sets minimal top-level <code>permissions:</code> (starting at <code>contents: read</code>) and pins third-party <code>uses:</code> actions to full 40-character commit SHAs.</li>
  <li>Zero inline <code>&#36;{{ secrets.* }}</code> inside <code>run:</code> blocks, zero <code>set -x</code>/<code>printenv</code> with secrets in scope, and zero <code>pull_request_target</code> checking out untrusted fork head code.</li>
  <li>If a secret ever touches a Docker image layer or CI log, treat it as permanently compromised: <strong>rotate and revoke it immediately first</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a>), then delete the affected image tag/log run!</li>
</ol>

<p>For end-to-end automated pipeline security gates and container hardening beyond this lesson, explore <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a> and <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a>. Next up in <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Lesson 7.4</a>, we tackle the final leak channel of Chapter 7: what must never ship to the browser (<code>NEXT_PUBLIC_*</code> and backend proxies).</p>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>"You ran <code>COPY . .</code> and then <code>RUN rm -f .env</code> in your Dockerfile, and <code>docker run ... ls -la</code> shows no <code>.env</code>. Is the image safe to push?"</strong><br>
  <em>Concise answer:</em> No. Docker image layers are immutable. <code>RUN rm -f .env</code> only creates a whiteout file (<code>.wh..env</code>) in the new layer to hide <code>.env</code> from the merged OverlayFS view. The earlier <code>COPY</code> layer tarball still holds the complete plaintext <code>.env</code>, recoverable via <code>docker save</code> or <code>dive</code>. Fix: block <code>.env</code> in <code>.dockerignore</code> and never bake runtime secrets into the image.</li>
  <li><strong>"How do you install private npm or Maven packages inside <code>docker build</code> without leaking the registry token into the image?"</strong><br>
  <em>Concise answer:</em> Never use <code>COPY .npmrc</code>, <code>ARG</code>, or <code>ENV</code> (they persist in layers, <code>docker history --no-trunc</code>, or BuildKit provenance when <code>mode=max</code> is enabled). Use Docker BuildKit's <code>RUN --mount=type=secret,id=npmrc,target=/root/.npmrc,required=true npm ci</code> (or <code>target=/root/.m2/settings.xml</code> for Maven) paired with a multi-stage build and <code>npm prune --omit=dev</code>. The secret is mounted transiently in memory only for that single <code>RUN</code> step and never written to any layer or metadata.</li>
  <li><strong>"GitHub Actions masks secrets as <code>***</code> automatically. Can a workflow still leak secrets into build logs?"</strong><br>
  <em>Concise answer:</em> Yes — through 4 classic log-leak patterns plus bad workflow habits: (1) encoded/transformed values such as Base64, URL-encoding, or JSON escaping (the exact technique used in the March 2025 <code>CVE-2025-30066</code> <code>tj-actions/changed-files</code> attack); (2) combined auth headers like <code>Authorization: Basic &lt;base64(user:pass)&gt;</code> from <code>curl -v</code>; (3) multiline or structured secrets (SSH/PEM/JSON) that break whole-block maskers or fail when reformatted/wrapped; (4) dynamically minted tokens printed before calling <code>::add-mask::</code>; plus bad workflow habits like <code>set -x</code>, inline <code>&#36;{{ secrets.* }}</code> in <code>run:</code>, or checking out untrusted fork code under <code>pull_request_target</code>. Defend with <code>env:</code> binding, <code>::add-mask::</code> before use, 40-char SHA pinning, minimal <code>permissions:</code>, and OIDC short-lived federation.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run all four local scripts from the workspace root and verify every output on your machine: <code>node chay/sec-7-3-docker-ci/01-tang-anh-docker-va-build-secret.mjs</code>, <code>node chay/sec-7-3-docker-ci/02-dockerfile-lint-va-scanner.mjs</code>, <code>node chay/sec-7-3-docker-ci/03-che-log-ci-va-bypass.mjs</code>, and <code>node --test chay/sec-7-3-docker-ci/04-test-hoi-quy-docker-ci.mjs</code>.</li>
    <li>Open <code>chay/sec-7-3-docker-ci/02-dockerfile-lint-va-scanner.mjs</code> and locate <code>// TODO (Bai tap Thuc hanh)</code> inside <code>checkEmbeddedAuthUrls(dockerfileText)</code>.</li>
    <li>Implement <code>checkEmbeddedAuthUrls(dockerfileText)</code> so it scans each non-comment line and returns a finding <code>{ id: 'DKR-007', severity: 'CRITICAL', line, message }</code> whenever a Dockerfile embeds credentials in a URL (e.g. <code>ADD https://user:pass@host/...</code> or <code>RUN curl https://user:pass@...</code>) OR writes an npm auth token directly in a layer via <code>npm config set ... _authToken=</code>.</li>
    <li>Open <code>chay/sec-7-3-docker-ci/04-test-hoi-quy-docker-ci.mjs</code> and add <strong>Test #9</strong> verifying that <code>auditDockerBundle()</code> raises <code>DKR-007</code> on a Dockerfile containing <code>ADD https://ci:FAKEPASS@artifacts.internal/app.tgz /app/</code> and <code>RUN npm config set //registry.npmjs.org/:_authToken=npm_FAKE</code>, while returning <code>0</code> findings on <code>HARDENED_DOCKERFILE</code>.</li>
    <li>Inspect one real <code>Dockerfile</code> and one <code>.github/workflows/*.yml</code> in your own capstone or personal project using the 6-point checklist in Section 7.</li>
  </ol>
  <p><strong>Done when:</strong> running <code>node --test chay/sec-7-3-docker-ci/04-test-hoi-quy-docker-ci.mjs</code> prints <code>tests 9</code>, <code>pass 9</code>, <code>fail 0</code>, and your own project's <code>.dockerignore</code> blocks <code>.env</code>, <code>.env.*</code>, and <code>.git</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Image Layer</span><span class="v">An immutable read-only filesystem diff (tar archive) created by a Dockerfile instruction like <code>COPY</code> or <code>RUN</code>; once created, later layers cannot erase its bytes.</span></div>
  <div class="kv"><span class="k">Whiteout file (<code>.wh.*</code>)</span><span class="v">A special OverlayFS marker written in a newer layer when you run <code>rm</code>; it hides a file from the running container while leaving its original bytes intact in the older layer.</span></div>
  <div class="kv"><span class="k">Build Context</span><span class="v">The directory tree packaged and sent to the Docker daemon during <code>docker build .</code>; controlled by <code>.dockerignore</code>.</span></div>
  <div class="kv"><span class="k">BuildKit Secret Mount</span><span class="v"><code>RUN --mount=type=secret,...</code> — mounts a build-time credential transiently in memory for one <code>RUN</code> step without storing it in layers, history, or cache.</span></div>
  <div class="kv"><span class="k">Multi-stage Build</span><span class="v">Using multiple <code>FROM</code> blocks in one Dockerfile so build tools and temporary artifacts stay in a discarded builder stage while the runtime stage stays tiny and clean.</span></div>
  <div class="kv"><span class="k">CI Log Masking (<code>::add-mask::</code>)</span><span class="v">Runner mechanism that replaces registered secret strings with <code>***</code> before saving logs; missed by Base64/Basic Auth encodings, reformatted structured secrets (JSON/PEM), or unregistered dynamic tokens.</span></div>
  <div class="kv"><span class="k">OIDC Federation</span><span class="v">Keyless CI-to-cloud authentication where GitHub issues a short-lived signed JWT and AWS/GCP/Azure exchange it for temporary least-privilege credentials.</span></div>
  <div class="kv"><span class="k">SHA Pinning</span><span class="v">Referencing a third-party GitHub Action by its immutable 40-character Git commit SHA instead of a mutable tag like <code>@v45</code> to prevent supply-chain tag hijacking.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Docker image layers are immutable: <code>RUN rm -f .env</code> only adds an OverlayFS whiteout marker while the earlier layer keeps <code>.env</code> forever, and <code>ARG</code>/<code>ENV</code> remain readable via <code>docker history --no-trunc</code> and <code>docker inspect</code>.</li>
  <li>Always pair a strict <code>.dockerignore</code> (blocking <code>.env</code>, <code>.env.*</code>, <code>.git</code>, <code>.npmrc</code>, <code>*.pem</code>) with BuildKit <code>RUN --mount=type=secret</code> for build-time credentials, multi-stage builds, and non-root <code>USER</code>.</li>
  <li>Separate build time from runtime: build one secret-free image (pruning <code>devDependencies</code>) and inject sensitive runtime secrets via mounted secret files (<code>/run/secrets</code>) or a Secret Manager rather than plain env vars whenever possible.</li>
  <li>Never treat CI log masking (<code>***</code>) as an unbreakable shield: Base64/URL encoding, Basic Auth headers, reformatted structured/multiline secrets (JSON/PEM), and dynamically minted tokens logged before <code>::add-mask::</code> all leak past naive masking.</li>
  <li>Harden GitHub Actions by binding secrets via step <code>env:</code>, banning <code>set -x</code>/<code>printenv</code> with secrets in scope, avoiding untrusted checkouts on <code>pull_request_target</code>, pinning Actions to 40-char commit SHAs (lesson of <code>CVE-2025-30066</code>), and migrating static cloud keys to OIDC.</li>
  <li>Automate enforcement before code ever reaches production: run Hadolint, actionlint, Trivy secret scans, and automated regression tests on every Pull Request.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">OWASP Docker Security Cheat Sheet</span><span class="lc-sub">Official hardening checklist for Dockerfiles, non-root users, secret handling, and container runtime isolation.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/build/building/secrets/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Docker Docs — Build Secrets (BuildKit)</span><span class="lc-sub">Official reference for --mount=type=secret, file vs. env secrets, required=true, and why ARG/ENV leak.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Secrets Management Cheat Sheet</span><span class="lc-sub">Complete lifecycle guidance for CI/CD secrets, rotation, audit trails, and keyless cloud authentication.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/532.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-532: Insertion of Sensitive Information into Log File</span><span class="lc-sub">Formal weakness definition, real-world patterns, and mitigations for preventing secret leaks in CI and app logs.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🔟</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Latest standard mapping Docker &amp; CI secret leaks to A02:2025 Security Misconfiguration and A03:2025 Software Supply Chain Failures.</span></span>
</a>
<a class="link-card" href="https://github.com/aquasecurity/trivy" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Trivy — Container, Config &amp; Secret Scanner</span><span class="lc-sub">Open-source scanner used in CI to catch leaked secrets in Docker layers, Dockerfiles, and IaC before push.</span></span>
</a>
<a class="link-card" href="/courses/docker" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Course: Docker</span><span class="lc-sub">Deep dive into image layers, BuildKit cache mounts, Docker Compose, networking, and multi-stage builds.</span></span>
</a>
<a class="link-card" href="/courses/github-actions" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Course: GitHub Actions</span><span class="lc-sub">Build complete CI/CD workflows with Environments, OIDC cloud deploys, matrix testing, and secure Docker pushes.</span></span>
</a>
<a class="link-card" href="/courses/devsecops" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Course: DevSecOps: Security in CI/CD</span><span class="lc-sub">Automate Hadolint, Trivy, secret scanning, and supply-chain security gates across every pipeline stage.</span></span>
</a>
<a class="link-card" href="/courses/cloud-container-security" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Course: Cloud, Container &amp; Kubernetes Security</span><span class="lc-sub">Go further into runtime container hardening, rootless engines, image signing, and Kubernetes secret security.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.3 · Bí mật và cấu hình</span>
<h2>Ảnh Docker nhớ mọi tầng cũ, còn log CI che ít hơn bạn tưởng</h2>
<p class="lead">Giữ bí mật sạch ngoài mã nguồn (<a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Bài 7.1</a>) và ngoài lịch sử Git (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a>) mới đi được một nửa chặng đường. Tuần nào ngoài thực tế cũng có những kho mã nguồn tưởng rất sạch nhưng vẫn để lộ mật khẩu CSDL, token npm riêng và khoá cloud qua hai kênh tự động ít ai kiểm tra: <strong>tầng ảnh Docker &amp; siêu dữ liệu ảnh (Docker image layers &amp; metadata)</strong> và <strong>nhật ký chạy CI/CD (CI build logs)</strong>. Các lỗ hổng này nằm thẳng trong <strong>CWE-798</strong> (dùng thông tin xác thực viết cứng), <strong>CWE-532</strong> (ghi thông tin nhạy cảm vào tệp log), <strong>CWE-200</strong> (lộ thông tin nhạy cảm) và <strong>CWE-522</strong> (bảo vệ thông tin xác thực không đủ) — ánh xạ sang <strong>OWASP Top 10:2025</strong> ở <strong>A02:2025 Security Misconfiguration</strong> (cấu hình bảo mật sai — trước là <strong>A05:2021</strong>), <strong>A03:2025 Software Supply Chain Failures</strong> (lỗi chuỗi cung ứng phần mềm — mục đứng riêng mới từ bản 2025) và <strong>A04:2025 Cryptographic Failures</strong> (lỗi mật mã — trước là <strong>A02:2021</strong>). Trong bài này, bạn sẽ hiểu từ con số 0 cách tầng ảnh Docker và tệp che xoá (whiteout) hoạt động, truyền bí mật lúc build an toàn bằng <code>.dockerignore</code>, BuildKit <code>--mount=type=secret</code> và build nhiều giai đoạn (multi-stage build), tận mắt thấy 4 kiểu lọt log CI kinh điển (cùng các thói quen viết workflow nguy hiểm), tăng cứng GitHub Actions (kèm mẫu Spring Boot / Maven) và khoá chặt toàn bộ bằng 4 script Node.js chạy thật cùng 8 test hồi quy tự động.</p>

<div class="callout warn"><strong>Luật đạo đức trước khi chạy demo:</strong> mọi thí nghiệm bóc tầng ảnh Docker, kiểm tra Dockerfile và phá bộ che log CI trong bài này chỉ chạy hoàn toàn trên script Node.js cục bộ tại máy bạn bằng toàn bộ khoá GIẢ (<code>FAKE_*</code>). Tuyệt đối không kéo về, giải nén hay quét ảnh container riêng tư của cá nhân/công ty khác, và không tự ý soi nhật ký CI của bên thứ ba khi chưa có văn bản cho phép.</div>

<h3>1. Vì sao ảnh Docker giữ mãi bí mật dù bạn đã xoá? (Tầng ảnh từ con số 0)</h3>
<p>Bắt đầu bằng một hình ảnh đời thường dễ nhớ. Hãy tưởng tượng bạn xếp chồng nhiều <strong>tấm kính trong suốt</strong> lên nhau. Trên Tấm số 1, bạn dùng bút dạ viết mật khẩu cơ sở dữ liệu (lệnh <code>COPY . .</code> lỡ chép luôn tệp <code>.env</code> trên máy bạn vào). Đến giữa quá trình build, bạn giật mình nhớ ra — nên trên Tấm số 2, bạn dán một miếng đề-can trắng đục che kín đúng chỗ mật khẩu đó (lệnh <code>RUN rm -f .env</code>). Nếu nhìn thẳng từ trên xuống (chạy <code>ls -la</code> trong container đang chạy), mật khẩu biến mất hoàn toàn! Nhưng chỉ cần ai đó nghiêng chồng kính sang bên hoặc nhấc Tấm số 2 ra (lệnh <code>docker save</code>), toàn bộ mật khẩu viết trên Tấm số 1 vẫn hiện rõ mồn một.</p>

<p>Đó chính xác là cơ chế bên trong của <strong>ảnh Docker / OCI (container image)</strong>. Mỗi lệnh trong <code>Dockerfile</code> làm thay đổi tệp (<code>COPY</code>, <code>ADD</code>, <code>RUN</code>) sẽ tạo ra một <strong>tầng ảnh chỉ đọc và bất biến (immutable read-only layer)</strong> lưu dưới dạng tệp nén <code>tar</code>. Lúc chạy container, nhân Linux ghép các tầng đó chồng lên nhau qua hệ thống tệp hợp nhất (thường là <strong>OverlayFS</strong>). Khi tầng sau xoá một tệp nằm ở tầng trước (<code>RUN rm -f .env</code>), Docker <strong>không bao giờ sửa được tầng trước</strong> vì tầng cũ đã chốt cứng theo mã băm SHA-256. Thay vào đó, tầng mới ghi một tệp đánh dấu gọi là <strong>tệp che xoá (whiteout file — <code>.wh..env</code>)</strong> chỉ để bảo OverlayFS rằng: <em>"hãy giấu <code>.env</code> đi khi hiển thị thư mục ghép"</em>. Từng byte gốc của <code>.env</code> vẫn nằm yên mãi mãi trong tệp nén của tầng cũ!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Siêu dữ liệu ảnh</span><span class="lz-v"><strong><code>Config.Env</code> &amp; <code>history</code>:</strong> ai kéo được ảnh đều đọc được bằng <code>docker inspect</code> và <code>docker history --no-trunc</code>. Mọi giá trị <code>ENV</code> và <code>ARG</code> đóng vào lúc build đều nằm ở đây.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 (RUN rm)</span><span class="lz-v"><strong>Tệp che xoá (whiteout <code>.wh..env</code>):</strong> giấu <code>.env</code> và <code>.git/config</code> khi bạn gõ <code>ls -la</code> trong container, tạo ra cảm giác an toàn giả tạo cực nguy hiểm.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 (COPY .)</span><span class="lz-v"><strong>Kho nén tar bất biến:</strong> vì thiếu <code>.dockerignore</code>, lệnh <code>COPY . /app</code> đã đóng gói vĩnh viễn tệp <code>.env</code> và <code>.git/config</code> trên máy bạn vào tầng này.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng nền (Base)</span><span class="lz-v"><strong><code>FROM node:22-alpine</code>:</strong> các tầng hệ điều hành tối giản và bộ chạy Node.js sạch, chỉ đọc, dùng chung giữa nhiều lần build.</span></div>
</div>

<p>Và tầng tệp không phải chỗ duy nhất bí mật bị mắc kẹt trong ảnh. Có đúng <strong>4 đường rò bí mật kinh điển trong ảnh Docker</strong> mà lập trình viên backend nào cũng phải nhận ra ngay trong 3 giây:</p>
<table>
  <thead>
    <tr>
      <th>Đường rò trong Dockerfile</th>
      <th>Vì sao dev hay viết vậy</th>
      <th>Bí mật nằm lại ở đâu</th>
      <th>Lệnh kẻ xấu chạy để lấy</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>COPY . .</code> mà quên <code>.dockerignore</code></td>
      <td>Nhanh gọn nhất để chép code trên laptop vốn đang có sẵn <code>.env</code> và <code>.git/</code></td>
      <td>Bên trong tệp tar của tầng <code>COPY</code></td>
      <td><code>docker save app:latest -o img.tar &amp;&amp; tar -xf img.tar</code></td>
    </tr>
    <tr>
      <td><code>COPY .env</code> + <code>RUN rm -f .env</code></td>
      <td>"Lúc build em cần <code>.env</code>, chạy xong em xoá rồi mà!"</td>
      <td>Tầng trước vẫn giữ nguyên <code>.env</code>; tầng sau chỉ thêm dấu che <code>.wh..env</code></td>
      <td>Giải nén tầng cũ hoặc mở xem từng tầng bằng công cụ <code>dive app:latest</code></td>
    </tr>
    <tr>
      <td><code>ARG NPM_TOKEN</code> (truyền qua <code>--build-arg</code>)</td>
      <td>"<code>ARG</code> chỉ sống lúc <code>docker build</code> thôi, không có lúc chạy container!"</td>
      <td>Lịch sử build ảnh, bộ đệm tầng và chứng thực nguồn gốc BuildKit (khi bật <code>provenance: mode=max</code>)</td>
      <td><code>docker history --no-trunc app:latest</code></td>
    </tr>
    <tr>
      <td><code>ENV STRIPE_SECRET_KEY=...</code></td>
      <td>Viết cứng cấu hình production ngay vào ảnh cho tiện chạy</td>
      <td>Tệp cấu hình JSON của ảnh (<code>Config.Env</code>) VÀ mọi container tạo từ ảnh đó</td>
      <td><code>docker inspect --format '{{.Config.Env}}' app:latest</code></td>
    </tr>
  </tbody>
</table>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-7-3-docker-ci-a1.webp" alt="So sánh rò bí mật qua tầng ảnh Docker với cơ chế gắn bí mật tạm thời BuildKit: bên trái, các tầng kính chồng lên nhau vẫn giữ nguyên chìa khoá vàng ở tầng giữa dù tầng trên dán miếng che, dễ dàng bị nhìn thấy khi soi ngang; bên phải, chìa khoá chỉ trượt vào tạm thời lúc đóng gói rồi rút ra hoàn toàn trước khi niêm phong ảnh cuối."></p>
<p><em>Hình trên:</em> bên trái, xoá bí mật ở một tầng Dockerfile phía sau chỉ giống như dán miếng che trắng lên tấm kính trên cùng — chiếc chìa khoá vàng vẫn nằm nguyên trong tấm kính giữa cho bất kỳ ai soi ngang. Bên phải, BuildKit chỉ cho chìa khoá trượt vào tạm thời ở đúng bước lắp ráp rồi rút sạch ra trước khi niêm phong kiện ảnh cuối cùng.</p>

<div class="note-ct"><strong>Bài học từ một dự án sinh viên thật đang chạy production:</strong> ngày 02/07/2026, tính năng chọn ảnh GIF trên một web sinh viên thật bị lỗi rồi chết hẳn với mã HTTP 403 do biến <code>NEXT_PUBLIC_GIPHY_API_KEY</code> bị đóng cứng ngay lúc build (baked at build time), và khi thiếu biến lúc build thì app tự lùi về khoá public beta đã bị GIPHY thu hồi. Việc chuyển khoá về proxy backend (<code>/api/v1/gifs</code>) dưới dạng <strong>biến môi trường lúc chạy (runtime env)</strong> giải quyết trọn vẹn hai việc cùng lúc: không lộ khoá ra trình duyệt VÀ mỗi lần xoay khoá chỉ cần khởi động lại container mà <strong>không phải build lại ảnh Docker</strong>. Đó chính là nguyên tắc vàng khi đóng gói container: <strong>build ảnh MỘT LẦN hoàn toàn sạch bóng bí mật, rồi mới bơm bí mật lúc khởi chạy container</strong> (phần ranh giới trình duyệt sẽ đi sâu ở <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Bài 7.4</a>).</div>

<p><strong>Kiểm nhanh hai tình huống "Nếu… thì sao?":</strong></p>
<ul>
  <li><strong>Nếu mình đẩy ảnh Docker lên kho riêng tư (Docker Hub Private hoặc GHCR Private) thì sao?</strong> Y hệt kho Git Private (<a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Bài 7.1</a>), kho ảnh Private <em>không phải</em> két sắt giữ bí mật. Bất kỳ ai có quyền pull (thành viên nhóm SWP391, máy CI, token deploy trên VPS), một token chỉ đọc bị lộ, hay một cú bấm nhầm chuyển sang Public đều phơi bày sạch mọi tầng và lịch sử trong ảnh.</li>
  <li><strong>Nếu mình tạo rồi xoá tệp bí mật trong <em>CÙNG MỘT</em> lệnh <code>RUN</code> (<code>RUN download-key &amp;&amp; use-key &amp;&amp; rm key</code>) thì sao?</strong> Gộp trong cùng một <code>RUN</code> đúng là không lưu tệp vào tar của tầng đó — <em>nhưng</em> bất kỳ khoá nào truyền qua <code>ARG</code> hoặc nằm trong câu lệnh shell vẫn dính trong <code>docker history --no-trunc</code>, và nếu lệnh chết giữa chừng trước khi kịp chạy <code>rm</code> thì tầng cache trung gian vẫn giữ nguyên bí mật! BuildKit secret mount loại bỏ sạch cả hai rủi ro này.</li>
</ul>

<p><strong>Nhìn tận mắt trên chính máy bạn (không cần cài sẵn Docker daemon).</strong> Chương trình <code>chay/sec-7-3-docker-ci/01-tang-anh-docker-va-build-secret.mjs</code> tự dựng một bộ mô phỏng tầng ảnh Docker/OCI với tầng bất biến, dấu whiteout, lịch sử build và gắn bí mật tạm thời BuildKit. Chạy thử để thấy ảnh có lỗ giấu biến <code>.env</code> khỏi <code>ls -la</code> nhưng kẻ xấu vẫn lôi ra 5 bí mật bị lộ, còn ảnh BuildKit nhiều giai đoạn sạch bóng 0 lỗ:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node chay/sec-7-3-docker-ci/01-tang-anh-docker-va-build-secret.mjs</span>
<span class="tok-comment">// Trích đoạn: build ảnh có lỗ so với build ảnh BuildKit nhiều giai đoạn đã vá</span>
export function buildVulnerableImage() {
  <span class="tok-comment">// Không có .dockerignore! Toàn bộ thư mục dự án bị kéo vào build context.</span>
  const img = new MiniDockerBuilder('single-stage-vuln', SAMPLE_CONTEXT, []);
  img.arg('NPM_TOKEN', 'npm_FAKE_BUILD_ARG_TOKEN_002');
  img.env('STRIPE_SECRET_KEY', 'sk_test_FAKE_ENV_STRIPE_003');
  img.copyAllFromContext();
  <span class="tok-comment">// Lập trình viên tưởng xoá .env ở lệnh RUN sau là sạch ảnh!</span>
  img.runCreateOrDelete('rm -f .env &amp;&amp; rm -rf .git', {
    deletePaths: ['.env', '.git/config'],
  });
  return img.exportImage('labflow-api:vuln');
}

export function buildHardenedImage() {
  const dockerignore = ['.env', '.env.*', '.git/', '*.pem', '*.key', 'node_modules/'];
  <span class="tok-comment">// Giai đoạn 1 (builder): chặn bằng .dockerignore + gắn bí mật tạm thời BuildKit</span>
  const builder = new MiniDockerBuilder('builder', SAMPLE_CONTEXT, dockerignore);
  builder.copyAllFromContext();
  builder.runWithBuildKitSecret(
    'id=npmrc,target=/root/.npmrc npm ci &amp;&amp; npm run build',
    { '/root/.npmrc': '//registry.npmjs.org/:_authToken=npm_FAKE_BUILD_ARG_TOKEN_002' },
    (mounted) =&gt; {
      const authPresent = mounted['/root/.npmrc'].includes('_authToken=');
      return { 'dist/server.mjs': &#96;// compiled bundle (private registry auth ok: &#36;{authPresent})&#92;n&#96; };
    }
  );
  <span class="tok-comment">// Giai đoạn 2 (runtime): chỉ chép dist/ và package.json đã biên dịch, không dính bí mật</span>
  const runtime = new MiniDockerBuilder('runtime', {}, dockerignore);
  const builderFs = builder.getVisibleFilesystem();
  runtime.env('NODE_ENV', 'production');
  runtime.copyFiles(
    { 'package.json': builderFs['package.json'], 'dist/server.mjs': builderFs['dist/server.mjs'] },
    'COPY --from=builder /app/dist /app/dist'
  );
  return runtime.exportImage('labflow-api:hardened');
}</code></pre>

<div class="out">=== PHASE A: VULNERABLE DOCKER IMAGE (no .dockerignore + ARG + ENV + RUN rm .env) ===
  Visible files inside running container (ls -la): package.json, src/server.mjs
  Is .env visible in container ls? -&gt; false
  Layer 2 whiteout markers created by RUN rm: .env, .git/config
  Attacker inspection (docker save + history + inspect) found 5 LEAKED SECRETS:
    [LEAK] layer:layer-1 (COPY . /app) | .env -&gt; FAKE_DB_PASS_DOCKER_LAYER_001
    [LEAK] layer:layer-1 (COPY . /app) | .git/config -&gt; ghp_FAKE_GIT_TOKEN_IN_CONTEXT
    [LEAK] docker history --no-trunc | ARG NPM_TOKEN=npm_FAKE_BUILD_ARG_TOKEN_002 -&gt; npm_FAKE_BUILD_ARG_TOKEN_002
    [LEAK] docker history --no-trunc | ENV STRIPE_SECRET_KEY=sk_test_FAKE_ENV_STRIPE_003 -&gt; sk_test_FAKE_ENV_STRIPE_003
    [LEAK] docker inspect (.Config.Env) | STRIPE_SECRET_KEY=sk_test_FAKE_ENV_STRIPE_003 -&gt; sk_test_FAKE_ENV_STRIPE_003

=== PHASE B: HARDENED BUILDKIT MULTI-STAGE IMAGE (.dockerignore + --mount=type=secret) ===
  Visible files inside running container: package.json, dist/server.mjs
  Config.Env in final image: {"NODE_ENV":"production"}
  Attacker inspection found 0 leaked secrets (CLEAN!)</div>

<p>Đọc kỹ dòng 2–7 trong output trên hai lần: bên trong container đang chạy, <code>Is .env visible in container ls? -&gt; false</code>. Người kiểm tra hời hợt bằng <code>docker run --rm labflow-api:vuln ls -la</code> sẽ yên tâm đi ngủ — trong khi kẻ tấn công bóc <code>layer-1</code> lôi ra sạch cả <code>.env</code> lẫn <code>.git/config</code> chỉ trong vài giây!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Em đã thêm <code>RUN rm -f .env</code> ngay sau <code>COPY . .</code>, còn chui vào container gõ <code>ls -la</code> kiểm tra thấy mất tiêu <code>.env</code> rồi!"</strong> Chạy <code>rm</code> ở lệnh <code>RUN</code> sau KHÔNG BAO GIỜ xoá được byte nào khỏi tầng ảnh bất biến phía trước — nó chỉ tạo một dấu che whiteout ẩn tệp khỏi khung nhìn ghép lúc chạy. Ai kéo được ảnh chỉ cần chạy <code>docker save</code> (hoặc mở bằng <code>dive</code>) là đọc lại nguyên vẹn <code>.env</code> ngay lập tức. Đừng bao giờ để <code>.env</code> lọt vào build context ngay từ đầu.</p></div>

<h3>2. Truyền bí mật lúc build cho an toàn: .dockerignore, BuildKit --mount=type=secret và multi-stage build</h3>
<p>Có những tình huống dự án <em>thật sự cần</em> một thông tin xác thực ngay trong lúc <code>docker build</code> — ví dụ token npm riêng (<code>.npmrc</code>) để cài gói nội bộ công ty lúc đi thực tập OJT, hoặc khoá SSH để kéo một thư viện Git riêng tư. Làm sao cho <code>npm ci</code> xác thực được lúc build mà không để rơi lại dù chỉ một byte token vào ảnh cuối?</p>

<p>Hãy dùng một liên tưởng đời thường: <strong>mượn thẻ từ của bác bảo vệ để mở cửa kho lấy linh kiện, rồi trả thẻ lại ngay TRƯỚC KHI dán băng keo niêm phong thùng hàng gửi đi</strong>. Thùng hàng (ảnh Docker) chỉ chứa sản phẩm đã lắp xong, tuyệt đối không chứa thẻ từ bảo vệ.</p>

<p>Docker giải bài toán này bằng quy trình 4 bước ăn khớp nhau — giảng từ số 0:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chặn ngay từ cửa bằng <code>.dockerignore</code></span><span class="lz-d">Khi gõ <code>docker build .</code>, Docker gom toàn bộ thư mục hiện tại (gọi là <strong>build context — ngữ cảnh build</strong>) gửi cho Docker daemon. Tệp <code>.dockerignore</code> loại sạch <code>.env</code>, <code>.env.*</code>, <code>.git</code>, <code>.npmrc</code> và <code>*.pem</code> trước khi chúng rời khỏi ổ đĩa.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gắn tạm thời bằng BuildKit</span><span class="lz-d"><code>RUN --mount=type=secret,id=npmrc,target=/root/.npmrc,required=true npm ci</code> gắn tệp bí mật vào bộ nhớ tạm (<code>tmpfs</code>) chỉ trong thời gian chạy đúng lệnh <code>RUN</code> đó. Vừa xong <code>npm ci</code>, tệp biến mất — không lưu vào tầng ảnh, lịch sử hay cache.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Vứt bỏ giai đoạn build (multi-stage)</span><span class="lz-d">Dùng <code>FROM node:22-alpine AS builder</code> để biên dịch TypeScript/Next.js, rồi mở tầng mới <code>FROM node:22-alpine AS runtime</code> chỉ chép đúng đầu ra biên dịch (<code>COPY --from=builder</code>) chạy dưới tài khoản không phải root <code>USER node</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Bơm bí mật lúc chạy (runtime)</span><span class="lz-d"><code>DATABASE_URL</code>, <code>JWT_SECRET</code> và khoá cổng thanh toán TUYỆT ĐỐI không xuất hiện trong Dockerfile. Chỉ truyền lúc bật container — ưu tiên mount tệp bí mật chỉ đọc (<code>/run/secrets/</code>) hoặc Secret Manager thay vì env thuần.</span></div>
</div>

<div class="callout warn"><strong>Cẩn thận với biến môi trường thuần lúc chạy:</strong> truyền bí mật qua <code>docker run -e</code> hay mục <code>environment:</code> của Compose giúp ảnh sạch hơn, nhưng giá trị vẫn lộ qua <code>docker inspect &lt;container&gt;</code>, qua tệp <code>/proc/&lt;pid&gt;/environ</code> bên trong container (tiến trình con kế thừa) và qua log lỗi mỗi khi ứng dụng in <code>process.env</code>. Với các bí mật nhạy cảm trên production (mật khẩu CSDL, khoá ký token, khoá thanh toán), nên mount tệp chỉ đọc bằng Docker/Compose <code>secrets:</code> (gắn vào <code>/run/secrets/&lt;tên&gt;</code>) hoặc lấy trực tiếp từ Secret Manager (Vault, AWS/GCP Secret Manager) thay vì biến môi trường thuần.</div>

<p>Dưới đây là bộ khuôn mẫu chuẩn production gồm <code>.dockerignore</code>, <code>Dockerfile</code> và lệnh <code>docker build --secret</code> cho backend Node.js <em>(đoạn mẫu Docker/CLI minh hoạ không chạy trực tiếp trong bài; đúng các luật tầng ảnh và kiểm tĩnh này đã được kiểm chứng chạy thật ở Demo 1 và Demo 2)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># --- .dockerignore (commit ngay từ Ngày 1 song song với .gitignore!) ---</span>
.env
.env.*
.git
.npmrc
*.pem
*.key
node_modules
dist

<span class="tok-comment"># --- Dockerfile (BuildKit nhiều giai đoạn + gắn bí mật tạm + user không phải root) ---</span>
# syntax=docker/dockerfile:1
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
<span class="tok-comment"># Gắn bí mật CHỈ trong lệnh RUN này; required=true báo lỗi ngay nếu thiếu bí mật</span>
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc,required=true &#92;
    npm ci
COPY . .
RUN npm run build
<span class="tok-comment"># Xoá devDependencies (TypeScript, ESLint, bộ chạy test...) trước khi chép sang runtime</span>
RUN npm prune --omit=dev

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/package.json ./package.json
USER node
CMD ["node", "dist/server.mjs"]

<span class="tok-comment"># --- Lệnh build truyền bí mật từ tệp máy chủ HOẶC biến môi trường (CẤM --build-arg!) ---</span>
docker build --secret id=npmrc,src=&#36;HOME/.npmrc -t labflow-api:1.4.2 .
<span class="tok-comment"># Hoặc truyền thẳng biến môi trường từ CI không cần tạo tệp tạm trên đĩa:</span>
<span class="tok-comment"># RUN --mount=type=secret,id=npm_token,env=NPM_TOKEN npm ci</span>
docker build --secret id=npm_token,env=NPM_TOKEN -t labflow-api:1.4.2 .</code></pre>

<p><strong>Giải thích nhanh 4 cú pháp Dockerfile quan trọng ở trên:</strong></p>
<ul>
  <li><code># syntax=docker/dockerfile:1</code> — chọn phiên bản frontend Dockerfile (nhánh 1.x ổn định), đảm bảo các cú pháp BuildKit mới như <code>--mount=type=secret,env=...</code> và <code>required=true</code> luôn được hỗ trợ đồng nhất giữa máy dev và CI.</li>
  <li><code>id=npmrc,target=/root/.npmrc</code> — nối cờ <code>--secret id=npmrc,src=...</code> ở dòng lệnh với đường dẫn tạm <code>/root/.npmrc</code> trong đúng lệnh <code>RUN</code> đó (nếu bỏ <code>target=</code>, BuildKit mặc định gắn vào <code>/run/secrets/&lt;id&gt;</code>).</li>
  <li><code>RUN npm prune --omit=dev</code> (hoặc tách một stage cài riêng bằng <code>npm ci --omit=dev</code>) — loại bỏ toàn bộ <code>devDependencies</code> (trình biên dịch TypeScript, linter, công cụ test) để ảnh <code>runtime</code> cuối cùng thật sự tối giản, không mang theo công cụ build lên production.</li>
  <li><code>--chown=node:node</code> + <code>USER node</code> — ép container chạy bằng tài khoản thường ít đặc quyền thay vì <code>root</code>, hạn chế thiệt hại nếu kẻ tấn công chiếm được quyền chạy lệnh trong container.</li>
</ul>

<p><strong>Tự động bắt Dockerfile lỗi trước khi ai đó kịp bấm <code>docker build</code>!</strong> Chương trình <code>chay/sec-7-3-docker-ci/02-dockerfile-lint-va-scanner.mjs</code> cài đặt một bộ phân tích tĩnh (lấy cảm hứng từ <strong>Hadolint</strong> và <strong>Trivy config</strong>) soát đồng thời <code>Dockerfile</code>, <code>.dockerignore</code> và <code>compose.yml</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node chay/sec-7-3-docker-ci/02-dockerfile-lint-va-scanner.mjs</span>
<span class="tok-comment">// Trích đoạn: các luật rà soát tĩnh cốt lõi cho Dockerfile + .dockerignore + compose.yml</span>
const SECRET_KEY_RE = /(SECRET|TOKEN|PASSWORD|PASSWD|API_KEY|PRIVATE_KEY|DATABASE_URL|AUTH_KEY|ACCESS_KEY)/i;

<span class="tok-comment">// DKR-002: Đóng cứng bí mật trong ARG hoặc ENV vào siêu dữ liệu/lịch sử ảnh</span>
const argEnvMatch = line.match(/^(ARG|ENV)&#92;s+([A-Za-z0-9_]+)/i);
if (argEnvMatch &amp;&amp; SECRET_KEY_RE.test(argEnvMatch[2])) {
  findings.push({
    id: 'DKR-002', severity: 'CRITICAL', line: lineNo,
    message: &#96;&#36;{argEnvMatch[1].toUpperCase()} &#36;{argEnvMatch[2]} bakes secret into image metadata/history; use BuildKit --mount=type=secret or runtime env&#96;,
  });
}

<span class="tok-comment">// DKR-003: Chép thẳng tệp nhạy cảm vào một tầng ảnh bất biến</span>
if (/^(COPY|ADD)&#92;s+.*(&#92;.env&#92;b|&#92;.npmrc&#92;b|&#92;.pem&#92;b|&#92;.key&#92;b|id_rsa&#92;b)/i.test(line)) {
  findings.push({ id: 'DKR-003', severity: 'CRITICAL', line: lineNo, message: &#96;Direct copy of sensitive file in "&#36;{line}" permanently embeds it in a layer&#96; });
}

<span class="tok-comment">// DKR-004: Xoá tệp bí mật ở lệnh RUN phía sau (bẫy whiteout!)</span>
if (/^RUN&#92;s+.*&#92;brm&#92;b.*(&#92;.env&#92;b|&#92;.npmrc&#92;b|&#92;.pem&#92;b|&#92;.key&#92;b|&#92;.git&#92;b)/i.test(line)) {
  findings.push({ id: 'DKR-004', severity: 'HIGH', line: lineNo, message: &#96;Deleting secret in RUN (&#36;{line}) only adds a whiteout; earlier layers still keep the file&#96; });
}</code></pre>

<div class="out">=== AUDIT A: VULNERABLE DOCKERFILE + EMPTY .dockerignore + VULNERABLE compose.yml ===
  Status: FAIL (7 issues detected)
    [CRITICAL] DKR-002 (line 3): ARG NPM_TOKEN bakes secret into image metadata/history; use BuildKit --mount=type=secret or runtime env
    [CRITICAL] DKR-002 (line 4): ENV DATABASE_URL bakes secret into image metadata/history; use BuildKit --mount=type=secret or runtime env
    [CRITICAL] DKR-003 (line 6): Direct copy of sensitive file in "COPY .env .env" permanently embeds it in a layer
    [HIGH] DKR-004 (line 7): Deleting secret in RUN (RUN npm ci &amp;&amp; rm -f .env) only adds a whiteout; earlier layers still keep the file
    [CRITICAL] DKR-001 (line 1): COPY . used but .dockerignore is missing: .env, .env.*, .git
    [MEDIUM] DKR-005 (line 1): Final image stage runs as root (missing non-root USER instruction)
    [HIGH] DKR-006 (line 6): compose.yml hardcodes JWT_SECRET in plaintext; use host env substitution or Docker secrets

=== AUDIT B: HARDENED MULTI-STAGE BUILDKIT DOCKERFILE + .dockerignore + compose.yml ===
  Status: PASS (0 issues detected)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Em truyền <code>ARG NPM_TOKEN</code> qua cờ <code>--build-arg</code> chứ không dùng <code>ENV</code>, nên vào container không thấy đâu, an toàn tuyệt đối!"</strong> Sai hoàn toàn! Dù không viết <code>ENV</code>, Docker vẫn lưu giá trị <code>ARG</code> trong <code>docker history --no-trunc</code>, siêu dữ liệu bộ đệm build và bản chứng thực nguồn gốc BuildKit khi bật <code>provenance: mode=max</code> (mặc định của <code>docker/build-push-action</code> trên repo public — kể cả khi <code>ARG</code> nằm ở giai đoạn <code>builder</code> đã bỏ đi!). Chính tài liệu chính thức của Docker BuildKit nhấn mạnh: <strong>tuyệt đối không truyền bí mật qua <code>ARG</code> hay <code>ENV</code> — hãy luôn dùng <code>--mount=type=secret</code></strong> (hoặc <code>--mount=type=ssh</code> cho tác nhân SSH).</p></div>

<p><em>Muốn học sâu thêm về cơ chế cache tầng ảnh, mạng Docker Compose, volume và tối ưu ảnh siêu nhẹ?</em> Xem thêm <a href="/courses/docker">khoá Docker</a> (mọi kiến thức bảo mật cốt lõi đã có trọn vẹn trong bài này; khoá kia giúp bạn làm chủ phần vận hành Docker).</p>

<h3>3. Bí mật trong log CI: cơ chế che (***) hoạt động ra sao, và 4 kiểu lọt log kinh điển</h3>
<p>Bây giờ hãy theo dấu mã nguồn từ máy cá nhân lên dây chuyền <strong>CI/CD</strong> (Continuous Integration / Continuous Deployment — tích hợp và triển khai liên tục, như GitHub Actions, GitLab CI hay Jenkins). Mỗi khi bạn <code>git push</code>, một máy chạy ảo (<strong>CI runner</strong>) bật lên, tải mã nguồn, nạp các bí mật CI bạn cài trong mục Settings (<code>GITHUB_TOKEN</code>, mật khẩu Docker Hub, khoá SSH vào VPS, khoá AWS), chạy test/build ảnh Docker, rồi phát trực tiếp từng dòng <code>stdout</code> và <code>stderr</code> lên trang web nhật ký (CI logs) mà mọi thành viên trong kho mã nguồn (và cả thế giới internet nếu kho để Public!) đều xem lại được.</p>

<p>Để đỡ tai nạn, GitHub Actions gắn sẵn một <strong>bộ che log tự động (log masker)</strong>: cứ dòng nào chứa đúng chuỗi ký tự của một bí mật đã khai báo, runner sẽ thay chuỗi đó bằng <code>***</code> trước khi lưu log. Người mới thấy dòng <code>API_KEY=***</code> một lần rồi yên tâm nghĩ log CI không bao giờ lộ khoá được. <strong>Niềm tin đó cực kỳ nguy hiểm!</strong></p>

<p>Hãy hình dung bộ che log CI giống như một <strong>cây bút xoá đen tự động chỉ biết dò đúng một từ nguyên mẫu trên tờ báo</strong> (ví dụ từ <code>"SECRET123"</code>). Chuyện gì xảy ra ngay khi từ đó đổi hình dạng?</p>
<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-7-3-docker-ci-a2.webp" alt="So sánh bộ che log CI ngây thơ với cơ chế bảo vệ nhiều lớp: ở trên, cổng quét khớp chuỗi nguyên bản chỉ che được chìa khoá thẳng nhưng để lọt chìa khoá đã gấp dạng khác và chìa khoá tách mảnh lên màn hình log công khai; ở dưới, cổng bảo vệ nhiều lớp chặn cả dạng gốc, dạng mã hoá lẫn dạng nhiều dòng để màn hình log hoàn toàn sạch."></p>
<p><em>Hình trên:</em> bộ che khớp chuỗi ngây thơ xoá được chìa khoá nguyên vẹn, nhưng các dạng đã biến đổi (Base64, URL-encode, header Basic Auth) và khoá tách nhiều dòng vẫn trượt thẳng ra màn hình log công khai. Hệ thống CI vững chắc kết hợp kỷ luật viết workflow sạch với bộ lọc đa định dạng, đa dòng và dò theo mẫu.</p>

<p>Dưới đây là <strong>4 kiểu lọt log CI kinh điển</strong> được kiểm chứng trực tiếp trong Demo 3 (Phase A):</p>
<table>
  <thead>
    <tr>
      <th>Kiểu lọt log CI</th>
      <th>Hay gặp ở đâu trong thực tế</th>
      <th>Vì sao <code>***</code> bỏ sót</th>
      <th>Cách phòng chuẩn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Mã hoá / biến đổi chuỗi</strong><br>(Base64 — kèm biến thể URL-encode <code>%40</code> &amp; thoát ký tự JSON)</td>
      <td><code>echo &#36;KEY | base64</code>, mật khẩu DB bị URL-encode trong chuỗi kết nối, hoặc chuỗi JSON thoát ký tự in ra log gỡ lỗi</td>
      <td>Chuỗi mới sinh ra không còn trùng khớp từng ký tự với bí mật gốc đã đăng ký</td>
      <td>Cấm nối bí mật vào <code>base64</code>/<code>echo</code>; không in chuỗi kết nối; lọc thêm các dạng đã mã hoá</td>
    </tr>
    <tr>
      <td><strong>2. Ghép chuỗi vào header xác thực</strong><br>(điển hình là Basic Auth <code>base64(user:pass)</code>)</td>
      <td>Bật <code>curl -v</code> hoặc cờ log HTTP chi tiết làm in ra <code>Authorization: Basic &lt;base64(user:pass)&gt;</code></td>
      <td>Ghép <code>user:</code> với bí mật rồi mã hoá Base64 tạo thành một chuỗi hoàn toàn khác chuỗi gốc</td>
      <td>Không dùng <code>curl -v</code> / log HTTP chi tiết khi có thông tin xác thực; lọc chặn header <code>Authorization:</code> ở lớp ghi log</td>
    </tr>
    <tr>
      <td><strong>3. Bí mật nhiều dòng / có cấu trúc</strong><br>(khoá SSH / PEM, tệp JSON tài khoản dịch vụ)</td>
      <td>In/gỡ lỗi từng dòng của <code>SSH_PRIVATE_KEY</code> nhiều dòng hoặc tệp JSON có cấu trúc sau khi định dạng lại hay cắt dòng</td>
      <td>Đây là giới hạn của <strong>bộ che khớp cả khối</strong> (như <code>NaiveCiMasker</code> tự dựng trong Demo 3) khi log in ra từng dòng một. Runner thật của GitHub Actions tự tách che từng dòng với bí mật nhiều dòng từ Settings, <em>nhưng</em> bí mật có cấu trúc (JSON/PEM) vẫn hay bị lọt khi bị biến đổi, thoát ký tự hoặc cắt dòng lại</td>
      <td>Giải mã Base64 ghi thẳng ra tệp <code>chmod 600</code> (không qua stdout), gọi <code>::add-mask::</code> cho từng dòng/trường khi nạp động, và ưu tiên OIDC thay vì khoá tĩnh</td>
    </tr>
    <tr>
      <td><strong>4. Token mới sinh động lúc chạy</strong><br>(bị in trước khi gọi <code>::add-mask::</code>)</td>
      <td>Một bước CI gọi Vault, AWS STS hay API GitHub App lấy token ngắn hạn rồi lỡ in nguyên phản hồi JSON ra log</td>
      <td>Runner chỉ biết che các bí mật khai báo sẵn trong Settings — nó không hề biết script bạn vừa xin được một token mới</td>
      <td>Phát lệnh <code>echo "::add-mask::&#36;TOKEN"</code> <strong>TRƯỚC</strong> mọi lệnh có thể in nó, và tắt in thô phản hồi API (<code>curl -sS</code>)</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><strong>Cộng thêm 3 thói quen viết workflow tồi tự đẩy bí mật ra log (kiểm ở Phase C của Demo 3):</strong> dù bộ che log có tốt tới đâu, việc nhúng thẳng <code>&#36;{{ secrets.* }}</code> vào thân khối <code>run:</code> (lộ qua nội dung script/lỗi cú pháp shell), bật cờ gỡ lỗi <code>set -x</code> hay <code>printenv</code> khi job đang có secrets, hoặc dùng <code>pull_request_target</code> rồi checkout mã PR từ fork (cho phép kẻ tấn công tự chạy <code>env | base64</code>) đều chủ động đẩy sạch bí mật ra log!</div>

<p>Thuộc lòng <strong>5 luật sắt giúp workflow CI không bao giờ lộ bí mật</strong>:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Truyền bí mật qua <code>env:</code> của bước — CẤM nhúng thẳng <code>&#36;{{ secrets.* }}</code> trong <code>run:</code></div><div class="lz-nsub">Khai báo <code>env: { API_KEY: &#36;{{ secrets.API_KEY }} }</code> rồi gọi biến <code>"&#36;API_KEY"</code> trong Bash để bí mật không lọt vào nội dung script hay thông báo lỗi shell.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Gọi <code>::add-mask::</code> TRƯỚC khi in hoặc dùng token lấy động</div><div class="lz-nsub">Mọi token lấy giữa chừng từ Vault, AWS STS hay API đăng nhập đều vô hình trước bộ che mặc định cho tới khi bạn chủ động đăng ký.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cấm <code>set -x</code>, <code>curl -v</code> và <code>printenv</code> trong job đang có bí mật</div><div class="lz-nsub">Các cờ gỡ lỗi này tự động bung tham số lệnh, header Authorization và toàn bộ bảng biến môi trường thẳng ra log lưu trữ lâu dài.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ghim Action bên thứ ba bằng đủ 40 ký tự commit SHA + cấp <code>permissions:</code> tối thiểu</div><div class="lz-nsub">Tag di động như <code>@v45</code> có thể bị kẻ xấu sửa trỏ sang mã độc đọc RAM runner rồi in Base64 ra log (đúng kịch bản <code>CVE-2025-30066</code> ở Mục 5!).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Ưu tiên liên kết định danh OIDC ngắn hạn thay cho khoá cloud tĩnh</div><div class="lz-nsub">Với <code>id-token: write</code>, GitHub chứng minh danh tính repo/nhánh với AWS/GCP/Azure để nhận khoá tạm hết hạn sau vài phút — không còn khoá tĩnh nào để bị lộ!</div></div></div>
</div>

<p><strong>Xem tận mắt cả 4 kiểu lọt log CI — và xem bộ lọc tăng cứng + bộ kiểm workflow chặn đứng chúng!</strong> Lưu ý Phase A mô phỏng một <em>bộ che khớp cả khối ngây thơ</em> (bỏ sót từng dòng khoá SSH), còn Phase C bắt các thói quen viết workflow tồi (<code>set -x</code>, nhúng thẳng <code>&#36;{{ secrets.* }}</code>, <code>pull_request_target</code>, Action chưa ghim SHA). Chạy <code>chay/sec-7-3-docker-ci/03-che-log-ci-va-bypass.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node chay/sec-7-3-docker-ci/03-che-log-ci-va-bypass.mjs</span>
<span class="tok-comment">// Trích đoạn: HardenedCiMasker (đa mã hoá + đa dòng + ::add-mask:: + dò theo mẫu regex)</span>
export class HardenedCiMasker {
  constructor(initialSecrets = []) {
    this.needles = new Set();
    for (const s of initialSecrets) this.addMask(s);
  }

  addMask(value) {
    if (!value) return;
    const raw = String(value);
    const variants = new Set([
      raw,
      Buffer.from(raw, 'utf8').toString('base64'),
      encodeURIComponent(raw),
      JSON.stringify(raw).slice(1, -1),
    ]);
    <span class="tok-comment">// Đăng ký từng dòng thân của bí mật nhiều dòng (khoá PEM / SSH)</span>
    for (const line of raw.split(/&#92;r?&#92;n/)) {
      const trimmed = line.trim();
      if (trimmed.length &gt;= 12 &amp;&amp; !trimmed.startsWith('-----')) {
        variants.add(trimmed);
        variants.add(Buffer.from(trimmed, 'utf8').toString('base64'));
      }
    }
    for (const v of variants) {
      if (v &amp;&amp; v.length &gt;= 6) this.needles.add(v);
    }
  }

  maskLine(line) {
    let out = String(line);
    const sorted = [...this.needles].sort((a, b) =&gt; b.length - a.length);
    for (const needle of sorted) out = out.split(needle).join('***');
    return out
      .replace(/(Authorization:&#92;s*(?:Bearer|Basic)&#92;s+)[A-Za-z0-9+/=._*-]+/gi, '&#36;1***')
      .replace(/(postgres(?:ql)?:&#92;/&#92;/[^:&#92;s"']+:)(?:[^@&#92;s"']+)(@)/gi, '&#36;1***&#36;2')
      .replace(/&#92;b(gh[pousr]_[A-Za-z0-9_]{10,})&#92;b/g, '***')
      .replace(/&#92;b(sk_(?:live|test)_[A-Za-z0-9_]{8,})&#92;b/g, '***')
      .replace(/&#92;b(AKIA[0-9A-Z]{16})&#92;b/g, '***');
  }
}</code></pre>

<div class="out">=== PHASE A: NAIVE WHOLE-BLOCK CI MASKER (4 log-leak patterns) ===
  Step 1 (direct echo): API_KEY=***
  Step 2 (base64 encoded): B64=c2tfdGVzdF9GQUtFX0NJX0RFTU9fS0VZXzk4NzY1NDMyMTA=
  Step 3 (Basic auth header): Authorization: Basic Y2k6c2tfdGVzdF9GQUtFX0NJX0RFTU9fS0VZXzk4NzY1NDMyMTA=
  Step 4 (multiline SSH line 1): -----BEGIN OPENSSH … KEY-----
  Step 4 (multiline SSH line 2): b3BlbnNzaC1FAKE_SSH_LINE_1_SECRET_MATERIAL_AAAA
  Step 4 (multiline SSH line 3): b3BlbnNzaC1FAKE_SSH_LINE_2_SECRET_MATERIAL_BBBB
  Step 4 (multiline SSH line 4): -----END OPENSSH … KEY-----
  Step 5 (minted token logged BEFORE ::add-mask::): token=ghs_FAKE_RUNTIME_TOKEN_778899AABB
  Leaked Base64 key?                        -&gt; true
  Leaked Basic Auth header?                 -&gt; true
  Leaked SSH inner line (whole-block miss)? -&gt; true
  Leaked minted token?                      -&gt; true

=== PHASE B: HARDENED CI MASKER (multi-encoding + multiline + ::add-mask::-first + regex) ===
  Step 1 (direct echo): API_KEY=***
  Step 2 (base64 encoded): B64=***
  Step 3 (Basic auth header): Authorization: Basic ***
  Step 4 (multiline SSH line 1): -----BEGIN OPENSSH … KEY-----
  Step 4 (multiline SSH line 2): ***
  Step 4 (multiline SSH line 3): ***
  Step 4 (multiline SSH line 4): -----END OPENSSH … KEY-----
  Step 5 (minted token logged BEFORE ::add-mask::): token=***
  Any secret leaked (raw, base64, Basic, SSH, or minted)? -&gt; false

=== PHASE C: GITHUB ACTIONS WORKFLOW SECURITY LINTER ===
  Vulnerable workflow findings: 5
    [HIGH] CI-004 (line 7): Action actions/checkout@v4 uses mutable tag instead of 40-char commit SHA (CVE-2025-30066 lesson)
    [CRITICAL] CI-003 (line 9): pull_request_target checks out untrusted fork head code with repository secrets!
    [HIGH] CI-004 (line 10): Action tj-actions/changed-files@v45 uses mutable tag instead of 40-char commit SHA (CVE-2025-30066 lesson)
    [HIGH] CI-002 (line 13): Debug trace/env dump "set -x" inside CI step risks leaking secrets into logs
    [CRITICAL] CI-001 (line 14): Direct &#36;{{ secrets.* }} interpolated inside shell run: block; bind via env:
  Hardened workflow findings:   0 (CLEAN!)</div>

<p><em>Về khung kết quả:</em> hai dòng mở/đóng của khoá SSH giả được viết tắt thành <code>-----BEGIN/END OPENSSH … KEY-----</code> để hook pre-commit gitleaks của chính kho này không chặn bài; script in ra tiêu đề chuẩn đầy đủ.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Workflow của em dùng <code>pull_request_target</code> để PR từ người ngoài vẫn chạy được test tích hợp bằng bí mật staging!"</strong> Kết hợp <code>pull_request_target</code> với <code>actions/checkout</code> kéo nhánh <code>&#36;{{ github.event.pull_request.head.sha }}</code> là một trong những lỗ hổng GitHub Actions khét tiếng nhất (kiểu tấn công "pwn request"). Bất kỳ ai trên mạng cũng có thể mở một Pull Request sửa lệnh <code>test</code> trong <code>package.json</code> thành <code>env | base64</code>, hốt sạch mọi bí mật staging lẫn production của kho! Hãy dùng sự kiện <code>pull_request</code> chuẩn (tự động không cấp secrets cho bản fork), hoặc tách hẳn bước build không tin cậy khỏi bước có đặc quyền.</p></div>

<p><em>Muốn làm chủ trọn bộ workflow GitHub Actions, job tái sử dụng, Environments và quy trình duyệt deploy?</em> Đọc thêm <a href="/courses/github-actions">khoá GitHub Actions</a> song song với bài này.</p>

<h3>4. Mẫu thực chiến: Node.js + Docker + GitHub Actions OIDC — và Bên Spring Boot (Java)</h3>
<p>Hãy ghép Docker BuildKit secrets và GitHub Actions tăng cứng thành một tệp workflow hoàn chỉnh dùng được ngay cho VPS cá nhân hay nhóm OJT. Chú ý 4 điểm cốt lõi: đặt <code>permissions:</code> tối thiểu ngay đầu tệp, ghim đủ 40 ký tự commit SHA cho mọi <code>uses:</code>, truyền bí mật build cho <code>docker/build-push-action</code> qua mục <code>secrets:</code> (tuyệt đối không qua <code>build-args:</code>!), và đăng nhập bằng token ngắn hạn / <strong>OIDC (OpenID Connect — liên kết định danh không cần khoá tĩnh)</strong> thay vì lưu mật khẩu cố định <em>(đoạn YAML minh hoạ không chạy cục bộ trong bài; đúng các luật bảo mật này được kiểm tự động ở Demo 2 và Demo 3)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># .github/workflows/build-and-push.yml (mẫu tham khảo — đối chiếu SHA mới nhất khi áp dụng)</span>
name: Build and push hardened image
on:
  push:
    branches: [main]

<span class="tok-comment"># Cấp quyền GITHUB_TOKEN tối thiểu + quyền cấp thẻ OIDC không cần khoá tĩnh</span>
permissions:
  contents: read
  packages: write
  id-token: write

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      <span class="tok-comment"># Ghim mọi Action bên thứ ba theo đủ 40 ký tự commit SHA bất biến</span>
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 <span class="tok-comment"># v4.2.2</span>

      - uses: docker/setup-buildx-action@b5ca514318bd6ebac0fb2aedd5d36ec1b5c232a2 <span class="tok-comment"># v3.10.0</span>

      - name: Login to GHCR with short-lived GITHUB_TOKEN
        uses: docker/login-action@74a5d142397b4f367a81961eba4e8cd7edddf772 <span class="tok-comment"># v3.4.0</span>
        with:
          registry: ghcr.io
          username: &#36;{{ github.actor }}
          password: &#36;{{ secrets.GITHUB_TOKEN }}

      <span class="tok-comment"># Truyền bí mật BuildKit qua &#96;secrets:&#96; (TUYỆT ĐỐI KHÔNG dùng &#96;build-args:&#96;!)</span>
      - name: Build and push image
        uses: docker/build-push-action@471d1dc4e07e5cdedd4c2171150001c434f0b7a4 <span class="tok-comment"># v6.15.0</span>
        with:
          context: .
          push: true
          tags: ghcr.io/&#36;{{ github.repository }}:&#36;{{ github.sha }}
          secrets: |
            npmrc=&#36;{{ secrets.NPMRC_CONTENT }}

      <span class="tok-comment"># Bước OIDC thật sự dùng &#96;id-token: write&#96; (nếu workflow không dùng OIDC thì BỎ &#96;id-token: write&#96;!)</span>
      - name: Assume AWS deploy role via OIDC (zero static AWS keys)
        uses: aws-actions/configure-aws-credentials@e3dd6a429d7300a6a4c196c26e071d42e0343502 <span class="tok-comment"># v4.0.2</span>
        with:
          role-to-assume: arn:aws:iam::123456789012:role/github-labflow-deploy
          aws-region: ap-southeast-1</code></pre>

<p><strong>Bên Spring Boot (Java):</strong> các đội backend Java ở doanh nghiệp (như các dự án thực tập OJT tại FPT Software) dính đúng y hệt các bẫy ảnh Docker và CI này — phổ biến nhất là tệp <strong>Maven <code>settings.xml</code></strong> (chứa tài khoản truy cập kho gói nội bộ Nexus, Artifactory hay GitHub Packages) hoặc tệp <code>application-prod.yml</code> (chứa mật khẩu PostgreSQL / Redis). Tuyệt đối không viết <code>COPY settings.xml /root/.m2/settings.xml</code> vào ảnh! Thay vào đó, gắn tạm <code>settings.xml</code> bằng BuildKit, đóng gói tệp JAR ở giai đoạn builder, chỉ chép đúng tệp JAR sang ảnh runtime chỉ có JRE chạy bằng user không phải root, rồi nạp bí mật lúc chạy qua cơ chế <code>configtree:/run/secrets/</code> của Spring Boot đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Bài 7.1</a> <em>(mẫu Dockerfile minh hoạ không chạy cục bộ trong bài; cùng nguyên lý tách giai đoạn &amp; BuildKit đã kiểm ở Demo 1)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># syntax=docker/dockerfile:1</span>
<span class="tok-comment"># Dockerfile nhiều giai đoạn cho Spring Boot / Maven (mẫu minh hoạ)</span>
FROM maven:3.9-eclipse-temurin-21-alpine AS builder
WORKDIR /workspace
COPY pom.xml .
COPY src ./src
<span class="tok-comment"># Gắn tạm settings.xml CHỈ lúc chạy Maven build (-B = chế độ batch không tương tác)</span>
RUN --mount=type=secret,id=maven_settings,target=/root/.m2/settings.xml,required=true &#92;
    mvn -B clean package -DskipTests

<span class="tok-comment"># Giai đoạn chạy: chỉ có JRE (không Maven, không trình biên dịch JDK, không settings.xml), chạy user thường</span>
FROM eclipse-temurin:21-jre-alpine AS runtime
RUN addgroup -S spring &amp;&amp; adduser -S spring -G spring
WORKDIR /app
COPY --from=builder --chown=spring:spring /workspace/target/*.jar app.jar
USER spring
<span class="tok-comment"># Bí mật lúc chạy chỉ bơm khi bật container (vd SPRING_CONFIG_IMPORT=configtree:/run/secrets/)</span>
ENTRYPOINT ["java", "-jar", "/app/app.jar"]</code></pre>

<p><strong>Giải thích nhanh cờ Java/Maven ở trên:</strong> cờ <code>-B</code> (batch mode) giúp log CI của Maven gọn gàng không in thanh tiến trình rác; ảnh <code>eclipse-temurin:21-jre-alpine</code> chỉ mang bộ chạy Java (JRE) đủ chạy tệp JAR, bỏ hẳn <code>javac</code>, <code>mvn</code> và mọi dấu vết cấu hình build ra khỏi ảnh cuối.</p>

<h3>5. Góc kẻ xấu: 3 vụ lộ bí mật Docker &amp; CI có thật, cách phát hiện và biến thể nâng cao</h3>
<p>Mọi nguyên tắc trong bài này đều trả giá bằng những vụ tấn công thật quy mô toàn cầu nhắm thẳng vào quy trình build Docker và nhật ký CI. Xem kỹ 3 sự cố có nguồn chính thức:</p>
<ol>
  <li><strong>Sự cố chuỗi cung ứng Codecov Bash Uploader &amp; rút cạn biến môi trường CI (01/2021 – 04/2021, công bố 15/04/2021 — nguồn: báo cáo hậu kiểm chính thức của Codecov):</strong> kẻ tấn công khai thác một lỗi trong <strong>quy trình tạo ảnh Docker</strong> của Codecov để lấy ra thông tin xác thực, từ đó sửa trộm tập lệnh Bash Uploader chính thức. Trong hơn hai tháng, mỗi khi pipeline CI của các công ty khách hàng chạy công cụ này, đoạn mã sửa lén âm thầm đọc sạch toàn bộ biến môi trường CI (khoá API, token Git, khoá cloud) gửi về máy chủ bên ngoài — buộc hàng loạt tổ chức lớn (như HashiCorp, Twilio, Rapid7) phải xoay khoá khẩn cấp. <em>Bài học:</em> một vết rò nhỏ trong bước tạo ảnh Docker có thể bùng thành thảm hoạ chuỗi cung ứng CI; hãy giới hạn phạm vi và thời hạn sống của mọi bí mật trong CI.</li>
  <li><strong>Lỗ hổng lộ biến môi trường CI của Travis CI qua Pull Request từ fork (09/2021 — <code>CVE-2021-41077</code>, nguồn: thông báo bảo mật Travis CI / NVD):</strong> trong khoảng một tuần đầu tháng 9/2021, một lỗi phân quyền kích hoạt build trên Travis CI khiến các biến môi trường bảo mật (secure environment variables) của kho mã nguồn công khai bị phơi sang các bản build kích hoạt bởi Pull Request từ bản fork bên ngoài. Kẻ tấn công chỉ cần fork kho công khai và mở PR là đọc được token deploy và khoá ký của dự án gốc. <em>Bài học:</em> luôn coi PR từ bên ngoài là vùng không tin cậy, xoay khoá ngay khi nền tảng CI phát cảnh báo bảo mật, và tránh để khoá quản trị tĩnh dài hạn trong CI.</li>
  <li><strong>Vụ chiếm quyền GitHub Action <code>tj-actions/changed-files</code> (14–15/03/2025 — <code>CVE-2025-30066</code>, nguồn: GitHub Security Advisory / CISA KEV / NVD):</strong> kẻ tấn công chiếm quyền kho của một GitHub Action bên thứ ba cực kỳ phổ biến (<code>tj-actions/changed-files</code>) và sửa ngược hàng loạt tag phiên bản cũ (từ <code>v1</code> tới <code>v45.0.7</code>) trỏ sang một commit độc hại. Mã độc quét thẳng bộ nhớ RAM của tiến trình GitHub Actions Runner, lấy ra toàn bộ bí mật CI đang hoạt động (PAT, token npm, khoá cloud, khoá SSH) rồi <strong>in chúng dưới dạng mã hoá Base64 thẳng ra nhật ký (CI logs) công khai của GitHub Actions</strong> — cố tình vượt mặt bộ che log <code>***</code>! <em>Bài học:</em> không bao giờ tin tag di động như <code>@v45</code> (hãy ghim đủ 40 ký tự commit SHA), cấp <code>permissions:</code> tối thiểu, và nhớ rằng cơ chế che <code>***</code> hoàn toàn bất lực trước dữ liệu đã mã hoá.</li>
</ol>

<p><strong>Cách tự phát hiện rò rỉ trong ảnh Docker và CI của chính bạn (kiểm thủ công + công cụ nghề dùng):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Soi thủ công</span><span class="lz-t"><code>docker history</code> &amp; <code>dive</code></span><span class="lz-d">Chạy <code>docker history --no-trunc &lt;img&gt;</code>, <code>docker inspect &lt;img&gt;</code> và mở ảnh bằng <strong>dive</strong> (công cụ terminal cho soi từng tệp thêm/sửa/xoá ở mỗi tầng ảnh) trước khi đẩy ảnh lên kho.</span></div>
  <div class="lz-step"><span class="lz-k">2. Soát tĩnh PR</span><span class="lz-t"><code>hadolint</code>, <code>actionlint</code> &amp; <code>zizmor</code></span><span class="lz-d">Chạy <strong>Hadolint</strong> (linter kiểm tĩnh <code>Dockerfile</code>), cùng <strong>actionlint</strong> (linter bắt lỗi cú pháp/cấu hình workflow GitHub Actions) và <strong>zizmor</strong> (công cụ quét lỗ hổng bảo mật chuyên cho workflow Actions) ngay trên PR để bắt sớm <code>ARG</code>/<code>ENV</code> nhạy cảm, <code>&#36;{{ secrets.* }}</code> nhúng trực tiếp, <code>pull_request_target</code> và Action chưa ghim SHA.</span></div>
  <div class="lz-step"><span class="lz-k">3. Quét bí mật ảnh</span><span class="lz-t"><code>trivy image --scanners secret</code></span><span class="lz-d">Chạy <strong>Trivy</strong> (công cụ mã nguồn mở quét lỗ hổng và bí mật trong ảnh container) ở CI ngay sau <code>docker build</code> và <em>trước</em> <code>docker push</code>; chặn đứng pipeline (<code>--exit-code 1</code>) nếu phát hiện mẫu bí mật trong bất kỳ tầng nào.</span></div>
  <div class="lz-step"><span class="lz-k">4. Kỷ luật CI &amp; OIDC</span><span class="lz-t">Soát log &amp; bỏ khoá tĩnh</span><span class="lz-d">Rà quyền <code>permissions:</code> (mặc định <code>contents: read</code>), chuyển deploy AWS/GCP/Azure sang OIDC, và xoá log chạy cũ khi có sự cố (luôn xoay khoá trước rồi mới xoá log!).</span></div>
</div>

<p><strong>Ba biến thể nâng cao phỏng vấn viên và kỹ sư AppSec rất hay hỏi sâu:</strong></p>
<ul>
  <li><strong>Chứng thực nguồn gốc BuildKit (provenance &amp; SBOM attestations):</strong> <em>provenance attestation</em> là bản ghi siêu dữ liệu cho biết ảnh được build theo cách nào, ở đâu và từ tham số nào; còn <em>SBOM attestation</em> (Software Bill of Materials) là bản kê khai danh sách mọi gói/thư viện nằm bên trong ảnh (xem <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Bài 8.3</a>). Lệnh <code>docker build</code> cục bộ bình thường không đính kèm provenance, và mặc định của BuildKit là <code>mode=min</code> (không chứa <code>build-arg</code>) — <strong>tuy nhiên</strong>, với <code>provenance: mode=max</code> (mặc định của <code>docker/build-push-action</code> trên repo public, hoặc khi bật thủ công), giá trị <code>build-arg</code> có thể nằm trong attestation kể cả khi <code>ARG</code> chỉ dùng ở giai đoạn <code>builder</code> đã bỏ đi!</li>
  <li><strong>Rò rỉ qua CI Artifacts &amp; Cache:</strong> tải cả thư mục dự án lên bằng <code>actions/upload-artifact</code> hoặc lưu đệm <code>~/.npmrc</code> / <code>~/.docker/config.json</code> qua <code>actions/cache</code> giúp bất kỳ ai có quyền tải artifact lấy sạch khoá — hoặc tạo cơ hội cho PR từ fork đầu độc cache dùng chung (tìm hiểu sâu hơn ở khoá <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>).</li>
  <li><strong>Máy chạy tự lưu trữ không tự xoá (non-ephemeral self-hosted runner):</strong> nếu bạn tự cài GitHub self-hosted runner trên VPS cá nhân hay máy công ty mà không tạo mới sạch sau mỗi job, tệp ghi vào <code>/tmp</code> hay <code>~/.docker/config.json</code> từ Job 1 sẽ còn nguyên sang Job 2! Tuyệt đối không gắn self-hosted runner dạng này vào kho mã nguồn công khai.</li>
</ul>

<h3>6. Khoá chặt bằng bộ test hồi quy tự động</h3>
<p>Giống mọi chương khác trong khoá, quy tắc bảo mật chỉ nằm trong đầu sẽ bị phá vỡ lúc 2 giờ sáng trước hạn nộp đồ án. Chương trình <code>chay/sec-7-3-docker-ci/04-test-hoi-quy-docker-ci.mjs</code> chạy 8 test hồi quy tự động bằng <code>node:test</code> có sẵn của Node.js, kiểm chứng đủ rò tầng ảnh, build BuildKit sạch, bộ rà soát Dockerfile/compose, vượt rào che log vs. bộ lọc tăng cứng và bộ kiểm workflow GitHub Actions:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node --test chay/sec-7-3-docker-ci/04-test-hoi-quy-docker-ci.mjs</span>
<span class="tok-comment">// Trích đoạn: test hồi quy tự động cho tầng ảnh Docker, BuildKit và che log CI</span>
test('1. Vulnerable image hides .env in container view after RUN rm, yet leaks it in layer 1', () =&gt; {
  const vuln = buildVulnerableImage();
  assert.equal(Object.hasOwn(vuln.visibleFiles, '.env'), false);
  const findings = attackerInspectImage(vuln, DEMO_SECRETS);
  assert.ok(findings.some((f) =&gt; f.source.startsWith('layer:layer-1') &amp;&amp; f.location === '.env'));
});

test('3. Hardened BuildKit multi-stage image with .dockerignore leaks zero secrets', () =&gt; {
  const safe = buildHardenedImage();
  const findings = attackerInspectImage(safe, DEMO_SECRETS);
  assert.equal(findings.length, 0);
  assert.equal(safe.configEnv.NODE_ENV, 'production');
});

test('7. Hardened CI masker redacts plaintext, Base64, URL-encoded, Basic auth, multiline PEM, and minted tokens', () =&gt; {
  const masker = new HardenedCiMasker([FAKE_API_KEY, FAKE_SSH_KEY]);
  masker.addMask(FAKE_MINTED_TOKEN);
  const b64 = Buffer.from(FAKE_API_KEY, 'utf8').toString('base64');
  assert.equal(masker.maskLine(&#96;b64=&#36;{b64}&#96;).includes(b64), false);
  assert.equal(masker.maskLine(&#96;oidc=&#36;{FAKE_MINTED_TOKEN}&#96;).includes(FAKE_MINTED_TOKEN), false);
});</code></pre>

<div class="out">✔ 1. Vulnerable image hides .env in container view after RUN rm, yet leaks it in layer 1 (0.832459ms)
✔ 2. Vulnerable image leaks ARG in docker history and ENV in Config.Env (0.140791ms)
✔ 3. Hardened BuildKit multi-stage image with .dockerignore leaks zero secrets (0.353791ms)
✔ 4. auditDockerBundle flags all 7 findings (6 rules: DKR-001..DKR-006) in vulnerable bundle (0.651792ms)
✔ 5. auditDockerBundle passes clean hardened Dockerfile + .dockerignore + compose.yml (0.299292ms)
✔ 6. Naive whole-block CI masker misses Base64-encoded secret and multiline SSH key lines (0.209833ms)
✔ 7. Hardened CI masker redacts plaintext, Base64, URL-encoded, Basic auth, multiline PEM, and minted tokens (0.941375ms)
✔ 8. auditWorkflowYaml catches inline secrets, set -x, pull_request_target checkout, and unpinned actions (0.742375ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 76.278</div>

<h3>7. Ở công ty làm thế nào</h3>
<p>So sánh những đường tắt <em>tưởng là đủ</em> ở đồ án sinh viên với chuẩn vận hành thực tế ở doanh nghiệp:</p>
<table>
  <thead>
    <tr>
      <th>Cách làm CHƯA ĐỦ (nhiều người tưởng đủ)</th>
      <th>Cách làm ĐÚNG chuẩn production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>COPY . .</code> rồi chạy <code>RUN rm -f .env</code></td>
      <td>Chặn sạch <code>.env</code>, <code>.env.*</code>, <code>.git</code>, <code>.npmrc</code>, <code>*.pem</code> ngay trong <code>.dockerignore</code> để chúng không lọt vào build context</td>
    </tr>
    <tr>
      <td>Truyền token qua <code>ARG NPM_TOKEN</code> / <code>--build-arg</code></td>
      <td>Dùng BuildKit <code>RUN --mount=type=secret,id=...,required=true</code> (gắn tạm trong RAM, 0 dấu vết trong tầng ảnh và lịch sử)</td>
    </tr>
    <tr>
      <td>Ảnh một giai đoạn (single-stage) chạy bằng mặc định <code>root</code></td>
      <td>Build nhiều giai đoạn (builder → runtime tối giản) + chỉ định <code>USER</code> không phải root + cổng quét Trivy trước <code>docker push</code></td>
    </tr>
    <tr>
      <td>Trông chờ vào <code>***</code> của GitHub rồi bật <code>set -x</code> hay <code>base64</code> để gỡ lỗi</td>
      <td>Không in/mã hoá/trace bí mật; đăng ký token động bằng <code>::add-mask::</code> TRƯỚC khi dùng; tránh <code>curl -v</code> kèm header xác thực</td>
    </tr>
    <tr>
      <td><code>run: curl -H "Bearer &#36;{{ secrets.KEY }}"</code></td>
      <td>Truyền bí mật qua mục <code>env:</code> của bước và gọi biến có dấu ngoặc kép <code>"&#36;KEY"</code> trong shell</td>
    </tr>
    <tr>
      <td>Ghim Action bên thứ ba theo tag di động (<code>@v4</code>, <code>@main</code>)</td>
      <td>Ghim theo đủ 40 ký tự commit SHA (kèm chú thích số phiên bản) + cập nhật tự động bằng Dependabot/Renovate (xem <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Bài 8.3</a>)</td>
    </tr>
    <tr>
      <td>Lưu khoá quản trị AWS/GCP cố định mãi mãi trong GitHub Secrets</td>
      <td>Dùng liên kết OIDC (<code>id-token: write</code>) + vai trò IAM ngắn hạn quyền tối thiểu + Environments có người duyệt trước deploy</td>
    </tr>
  </tbody>
</table>

<p><strong>Checklist 6 điểm review PR &amp; CI/CD (dùng luôn cho đồ án nhóm và kỳ OJT):</strong></p>
<ol>
  <li>Mọi kho mã nguồn có <code>Dockerfile</code> bắt buộc có <code>.dockerignore</code> chặn <code>.env</code>, <code>.env.*</code>, <code>.git</code>, <code>.npmrc</code>, <code>*.pem</code>, <code>*.key</code>.</li>
  <li>Không có bất kỳ <code>ARG</code> hay <code>ENV</code> nhạy cảm nào trong Dockerfile; bí mật lúc build đều dùng <code>--mount=type=secret</code>.</li>
  <li>Giai đoạn runtime tối giản, chạy dưới tài khoản không phải <code>root</code> (<code>USER</code>), và qua cổng <code>trivy image --scanners secret --exit-code 1</code> trước khi đẩy lên registry.</li>
  <li>Mọi workflow GitHub Actions đặt <code>permissions:</code> tối thiểu ngay đầu tệp (bắt đầu từ <code>contents: read</code>) và ghim mọi <code>uses:</code> bên thứ ba theo đủ 40 ký tự commit SHA.</li>
  <li>Không có <code>&#36;{{ secrets.* }}</code> nhúng thẳng trong khối <code>run:</code>, không có <code>set -x</code>/<code>printenv</code> khi đang nạp secrets, và tuyệt đối không dùng <code>pull_request_target</code> để checkout mã từ PR fork.</li>
  <li>Nếu bí mật lỡ dính vào một tầng ảnh Docker hay dòng log CI, coi như đã lộ vĩnh viễn: <strong>xoay và thu hồi khoá ngay lập tức trước tiên</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a>), rồi mới xoá tag ảnh / lượt log cũ!</li>
</ol>

<p>Để dựng trọn bộ cổng kiểm bảo mật tự động trong pipeline và tăng cứng container ở quy mô lớn, bạn có thể đọc tiếp <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a> và <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a>. Ở bài kế tiếp — <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Bài 7.4</a> — chúng ta chốt lỗ rò cuối cùng của Chương 7: những thứ không bao giờ được gửi xuống trình duyệt (<code>NEXT_PUBLIC_*</code> và proxy backend).</p>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Trong Dockerfile bạn đã chạy <code>COPY . .</code> rồi chạy tiếp <code>RUN rm -f .env</code>, vào container gõ <code>ls -la</code> không thấy <code>.env</code> nữa. Đẩy ảnh này lên có an toàn không?"</strong><br>
  <em>Cách trả lời ngắn gọn:</em> Không an toàn. Tầng ảnh Docker là bất biến (immutable). Lệnh <code>RUN rm -f .env</code> chỉ tạo một tệp che xoá (whiteout <code>.wh..env</code>) ở tầng mới để giấu <code>.env</code> khỏi khung nhìn ghép OverlayFS. Tệp nén tar của tầng <code>COPY</code> trước đó vẫn giữ nguyên bản rõ <code>.env</code>, ai kéo được ảnh đều đọc lại bằng <code>docker save</code> hoặc <code>dive</code>. Cách đúng: chặn <code>.env</code> ngay trong <code>.dockerignore</code> và không bao giờ đóng bí mật runtime vào ảnh.</li>
  <li><strong>"Làm sao cài gói npm hoặc Maven riêng tư trong lúc <code>docker build</code> mà không làm lộ token vào ảnh?"</strong><br>
  <em>Cách trả lời ngắn gọn:</em> Không dùng <code>COPY .npmrc</code>, <code>ARG</code> hay <code>ENV</code> (vì đều lưu vết trong tầng ảnh, <code>docker history --no-trunc</code> hoặc provenance BuildKit khi bật <code>mode=max</code>). Dùng <code>RUN --mount=type=secret,id=npmrc,target=/root/.npmrc,required=true npm ci</code> của Docker BuildKit (hoặc <code>target=/root/.m2/settings.xml</code> bên Maven) kết hợp multi-stage build và <code>npm prune --omit=dev</code>. Bí mật chỉ gắn tạm trong bộ nhớ cho đúng lệnh <code>RUN</code> đó rồi biến mất, không chạm vào tầng ảnh hay siêu dữ liệu nào.</li>
  <li><strong>"GitHub Actions đã tự che bí mật thành <code>***</code> rồi — liệu workflow CI có còn làm lộ bí mật ra log được không? Cho ví dụ và cách chống."</strong><br>
  <em>Cách trả lời ngắn gọn:</em> Có, qua 4 kiểu lọt log kinh điển cùng các thói quen viết workflow tồi: (1) giá trị bị mã hoá/biến đổi như Base64, URL-encode, thoát ký tự JSON (đúng kỹ thuật trong vụ tấn công <code>CVE-2025-30066</code> nhắm vào <code>tj-actions/changed-files</code> tháng 3/2025); (2) ghép chuỗi vào header xác thực như <code>Authorization: Basic &lt;base64(user:pass)&gt;</code> khi bật <code>curl -v</code>; (3) bí mật nhiều dòng/có cấu trúc (SSH/PEM/JSON) bị lọt qua bộ che khớp cả khối hoặc khi bị biến đổi/cắt dòng; (4) token mới sinh động trong job bị in ra trước khi gọi <code>::add-mask::</code> — cộng thêm thói quen viết workflow tồi như <code>set -x</code>, nhúng thẳng <code>&#36;{{ secrets.* }}</code> trong <code>run:</code>, hoặc dùng <code>pull_request_target</code> checkout mã PR lạ. Cách chống: truyền qua <code>env:</code>, gọi <code>::add-mask::</code> trước khi dùng, ghim Action theo đủ 40 ký tự SHA, đặt <code>permissions:</code> tối thiểu và chuyển sang OIDC ngắn hạn.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy lần lượt cả 4 chương trình cục bộ từ thư mục gốc để tự nhìn tận mắt kết quả trên máy mình: <code>node chay/sec-7-3-docker-ci/01-tang-anh-docker-va-build-secret.mjs</code>, <code>node chay/sec-7-3-docker-ci/02-dockerfile-lint-va-scanner.mjs</code>, <code>node chay/sec-7-3-docker-ci/03-che-log-ci-va-bypass.mjs</code> và <code>node --test chay/sec-7-3-docker-ci/04-test-hoi-quy-docker-ci.mjs</code>.</li>
    <li>Mở tệp <code>chay/sec-7-3-docker-ci/02-dockerfile-lint-va-scanner.mjs</code> và tìm dòng đánh dấu <code>// TODO (Bai tap Thuc hanh)</code> bên trong hàm <code>checkEmbeddedAuthUrls(dockerfileText)</code>.</li>
    <li>Hoàn thiện hàm <code>checkEmbeddedAuthUrls(dockerfileText)</code> để duyệt từng dòng không phải chú thích và trả về phát hiện <code>{ id: 'DKR-007', severity: 'CRITICAL', line, message }</code> mỗi khi Dockerfile nhúng tài khoản vào URL (vd <code>ADD https://user:pass@host/...</code> hoặc <code>RUN curl https://user:pass@...</code>) HOẶC ghi thẳng token npm vào tầng ảnh qua <code>npm config set ... _authToken=</code>.</li>
    <li>Mở <code>chay/sec-7-3-docker-ci/04-test-hoi-quy-docker-ci.mjs</code> và thêm <strong>Test #9</strong> kiểm chứng <code>auditDockerBundle()</code> bật mã lỗi <code>DKR-007</code> với Dockerfile chứa <code>ADD https://ci:FAKEPASS@artifacts.internal/app.tgz /app/</code> và <code>RUN npm config set //registry.npmjs.org/:_authToken=npm_FAKE</code>, đồng thời trả về <code>0</code> lỗi với <code>HARDENED_DOCKERFILE</code>.</li>
    <li>Tự mở 1 tệp <code>Dockerfile</code> và 1 tệp <code>.github/workflows/*.yml</code> thật trong đồ án hoặc dự án cá nhân của bạn và rà theo đúng Checklist 6 điểm ở Mục 7.</li>
  </ol>
  <p><strong>Đạt khi:</strong> chạy <code>node --test chay/sec-7-3-docker-ci/04-test-hoi-quy-docker-ci.mjs</code> in ra <code>tests 9</code>, <code>pass 9</code>, <code>fail 0</code>, và tệp <code>.dockerignore</code> ở dự án cá nhân của bạn chặn đủ <code>.env</code>, <code>.env.*</code>, <code>.git</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Image Layer (Tầng ảnh Docker)</span><span class="v">Một bản lưu thay đổi hệ thống tệp dạng nén tar chỉ đọc và bất biến sinh ra bởi lệnh <code>COPY</code> hay <code>RUN</code>; các tầng sau không thể sửa hay xoá byte của tầng trước.</span></div>
  <div class="kv"><span class="k">Whiteout file (Tệp che xoá <code>.wh.*</code>)</span><span class="v">Dấu đánh dấu đặc biệt của OverlayFS được ghi ở tầng mới khi bạn chạy <code>rm</code>; nó chỉ giấu tệp khỏi container đang chạy chứ không xoá dữ liệu gốc ở tầng cũ.</span></div>
  <div class="kv"><span class="k">Build Context (Ngữ cảnh build)</span><span class="v">Toàn bộ thư mục được đóng gói gửi sang Docker daemon khi chạy <code>docker build .</code>; được lọc sạch bởi tệp <code>.dockerignore</code>.</span></div>
  <div class="kv"><span class="k">BuildKit Secret Mount (Gắn bí mật tạm thời)</span><span class="v">Cú pháp <code>RUN --mount=type=secret,...</code> gắn bí mật tạm vào bộ nhớ chỉ trong đúng một lệnh <code>RUN</code>, không để lại dấu vết ở tầng ảnh, lịch sử hay bộ đệm.</span></div>
  <div class="kv"><span class="k">Multi-stage Build (Build nhiều giai đoạn)</span><span class="v">Dùng nhiều khối <code>FROM</code> trong cùng một Dockerfile để bỏ lại công cụ biên dịch ở giai đoạn builder, chỉ giữ sản phẩm cuối gọn sạch ở giai đoạn runtime.</span></div>
  <div class="kv"><span class="k">CI Log Masking (Che log CI <code>::add-mask::</code>)</span><span class="v">Cơ chế runner thay thế chuỗi bí mật đã đăng ký bằng <code>***</code> trước khi lưu log; dễ bị bỏ sót bởi Base64/Basic Auth, bí mật có cấu trúc (JSON/PEM) bị biến đổi/cắt dòng hoặc token mới sinh chưa đăng ký.</span></div>
  <div class="kv"><span class="k">OIDC Federation (Liên kết định danh OIDC)</span><span class="v">Xác thực không dùng khoá tĩnh giữa CI và cloud: GitHub ký JWT ngắn hạn chứng minh danh tính repo/nhánh để AWS/GCP/Azure đổi lấy quyền tạm hết hạn sau vài phút.</span></div>
  <div class="kv"><span class="k">SHA Pinning (Ghim theo mã băm commit)</span><span class="v">Trỏ GitHub Action bên thứ ba bằng đủ 40 ký tự commit SHA bất biến thay vì tag di động như <code>@v45</code> nhằm chống tấn công tráo tag chuỗi cung ứng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Tầng ảnh Docker là bất biến: <code>RUN rm -f .env</code> chỉ thêm dấu che whiteout của OverlayFS trong khi tầng trước giữ <code>.env</code> mãi mãi, còn <code>ARG</code>/<code>ENV</code> vẫn đọc được qua <code>docker history --no-trunc</code> và <code>docker inspect</code>.</li>
  <li>Luôn kết hợp <code>.dockerignore</code> chặt chẽ (chặn <code>.env</code>, <code>.env.*</code>, <code>.git</code>, <code>.npmrc</code>, <code>*.pem</code>) với BuildKit <code>RUN --mount=type=secret</code> cho bí mật lúc build, multi-stage build và tài khoản không phải root <code>USER</code>.</li>
  <li>Tách bạch lúc build với lúc chạy: build một ảnh duy nhất không chứa bí mật (đã xoá <code>devDependencies</code>), và ưu tiên bơm bí mật nhạy cảm lúc chạy qua mount tệp (<code>/run/secrets</code>) hoặc Secret Manager thay vì env thuần.</li>
  <li>Đừng bao giờ coi cơ chế che log CI (<code>***</code>) là khiên bất khả xâm phạm: mã hoá Base64/URL, header Basic Auth, bí mật nhiều dòng/có cấu trúc (JSON/PEM) bị biến đổi và token mới sinh in trước <code>::add-mask::</code> đều có thể lọt ra log.</li>
  <li>Tăng cứng GitHub Actions bằng cách truyền secrets qua <code>env:</code>, cấm <code>set -x</code>/<code>printenv</code> khi có secrets, không checkout mã PR lạ dưới <code>pull_request_target</code>, ghim Action theo đủ 40 ký tự commit SHA (bài học <code>CVE-2025-30066</code>) và chuyển khoá cloud tĩnh sang OIDC.</li>
  <li>Tự động hoá kiểm soát trước khi mã ra production: chạy Hadolint, actionlint, quét bí mật Trivy và bộ test hồi quy tự động ngay trên từng Pull Request.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">OWASP Docker Security Cheat Sheet</span><span class="lc-sub">Checklist chính thức của OWASP về tăng cứng Dockerfile, user không phải root, xử lý bí mật và cô lập container lúc chạy.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/build/building/secrets/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Docker — Build Secrets (BuildKit)</span><span class="lc-sub">Hướng dẫn chính thức về --mount=type=secret, truyền từ tệp vs biến môi trường, required=true và lý do ARG/ENV làm lộ bí mật.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Secrets Management Cheat Sheet</span><span class="lc-sub">Hướng dẫn trọn vòng đời quản lý bí mật trong CI/CD, xoay khoá, nhật ký kiểm toán và xác thực cloud không khoá tĩnh.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/532.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-532: Ghi thông tin nhạy cảm vào tệp log</span><span class="lc-sub">Định nghĩa chuẩn, tình huống lỗi thực tế và biện pháp chống rò bí mật vào nhật ký CI cũng như log ứng dụng.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🔟</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Bản mới nhất ánh xạ rò bí mật Docker &amp; CI sang A02:2025 Security Misconfiguration và A03:2025 Software Supply Chain Failures.</span></span>
</a>
<a class="link-card" href="https://github.com/aquasecurity/trivy" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Trivy — Công cụ quét ảnh container, cấu hình &amp; bí mật</span><span class="lc-sub">Công cụ mã nguồn mở chạy ngay trong CI để bắt bí mật lộ trong tầng ảnh Docker, Dockerfile và IaC trước khi đẩy ảnh.</span></span>
</a>
<a class="link-card" href="/courses/docker" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Khoá học: Docker</span><span class="lc-sub">Đào sâu tầng ảnh, cache mount BuildKit, mạng Docker Compose, volume và tối ưu multi-stage build.</span></span>
</a>
<a class="link-card" href="/courses/github-actions" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Khoá học: GitHub Actions</span><span class="lc-sub">Tự tay dựng workflow CI/CD hoàn chỉnh với Environments, deploy cloud bằng OIDC, matrix test và đẩy ảnh Docker an toàn.</span></span>
</a>
<a class="link-card" href="/courses/devsecops" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Khoá học: DevSecOps: Security in CI/CD</span><span class="lc-sub">Tự động hoá Hadolint, Trivy, quét bí mật và cổng bảo mật chuỗi cung ứng xuyên suốt pipeline.</span></span>
</a>
<a class="link-card" href="/courses/cloud-container-security" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Khoá học: Cloud, Container &amp; Kubernetes Security</span><span class="lc-sub">Đi xa hơn với tăng cứng runtime container, ký ảnh (image signing) và bảo mật bí mật trên Kubernetes.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.4 — What must never ship to the browser|||7.4 — Thứ không bao giờ được gửi xuống trình duyệt",
      slug: "sec-7-4-frontend",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tận gốc ranh giới tin cậy của trình duyệt, cách NEXT_PUBLIC_* / VITE_* bị đóng cứng vào bundle JS lúc build, vì sao che bằng Base64 hay ẩn UI đều vô tác dụng, xây dựng Backend Proxy (BFF) giữ khoá API bên thứ ba trên server (kèm cache, rate limit, chống open-proxy SSRF và xoay khoá không cần rebuild), chặn rò SSR/RSC props và source map công khai, áp dụng sang Next.js/Express/Spring Boot và khoá chặt bằng 4 script chạy thật cùng 8 test hồi quy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.4 · Secrets and configuration</span>
<h2>Anything you ship to the browser belongs to the user — never send secrets there</h2>
<p class="lead">You kept credentials out of source files (<a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Lesson 7.1</a>), scrubbed them from Git history (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a>), and sealed your Docker images and CI logs (<a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Lesson 7.3</a>). Yet one single prefix — <code>NEXT_PUBLIC_OPENAI_API_KEY</code> or <code>VITE_SENDGRID_API_KEY</code> — can silently bake your private API key straight into every visitor's JavaScript bundle. Browser-side exposure maps directly to <strong>CWE-798</strong> (Use of Hard-coded Credentials), <strong>CWE-200</strong> (Exposure of Sensitive Information to an Unauthorized Actor), and <strong>CWE-312</strong> (Cleartext Storage of Sensitive Information), falling in <strong>OWASP Top 10:2025</strong> under <strong>A02:2025 Security Misconfiguration</strong> (previously <strong>A05:2021</strong>), <strong>A04:2025 Cryptographic Failures</strong> (previously <strong>A02:2021</strong>), and <strong>A01:2025 Broken Access Control</strong> (when client-side checks or unrestricted public keys replace server authorization). In this lesson, you will learn from zero how the browser trust boundary works, watch how bundlers inline <code>NEXT_PUBLIC_*</code> variables at build time, build a hardened <strong>Backend Proxy (BFF)</strong> for third-party APIs with caching, rate limiting, SSRF defense, and zero-rebuild key rotation, close silent leaks in SSR/RSC props and public source maps, apply the same pattern in Next.js, Express, and Spring Boot, and verify everything with four runnable local Node.js scripts and eight regression tests.</p>

<div class="callout warn"><strong>Ethical boundary first:</strong> every bundle inspection, Base64 decoding, source-map read, and proxy test in this lesson runs exclusively against local servers on <code>127.0.0.1</code> using fake dummy keys (<code>FAKE_*</code>). Never scrape, abuse, or test API keys belonging to real websites or third parties without written authorization.</div>

<h3>1. The browser is untrusted territory: why anything shipped to the client is public</h3>
<p>Start with an everyday mental model. Imagine running a busy café and printing your <strong>back-office safe PIN</strong> on the back of every laminated menu you hand to customers — then covering the PIN with a tiny peel-off sticker (hiding it in CSS) or writing it backward in Caesar cipher (encoding it in Base64). Even if honest customers never peel the sticker, <em>anyone sitting at a table owns that piece of paper while holding it</em>. They can flip it over, take a photo, decode it in two seconds, and share it online.</p>

<p>A web browser works the exact same way. The moment your server sends HTML, JavaScript bundles, JSON responses, CSS, or source maps across the network, those bytes live in <strong>the user's RAM and disk</strong>, under <strong>the user's full control</strong>. Anyone can press <code>F12</code> (Chrome DevTools), inspect the <strong>Network</strong> tab, search every JavaScript chunk with <code>Ctrl+Shift+F</code>, read <code>View Page Source</code>, or fetch the exact same URLs using <code>curl</code> in a terminal without even opening a browser.</p>

<p>In modern frameworks like Next.js, keep two component types straight from the start: a <strong>Server Component</strong> runs <em>strictly on your server</em> (it can query the database and read secrets, shipping only rendered output and selected data to the browser), whereas a <strong>Client Component</strong> (marked <code>'use client'</code>) is bundled into JavaScript and executes <em>inside the user's browser</em> — so it must never hold secrets.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Browser (Untrusted)</span><span class="lz-v"><strong>Full user visibility:</strong> HTML, data embedded in the page HTML (see §4a), <code>.js</code> chunks, <code>.js.map</code> files, Network headers/bodies, <code>localStorage</code>, and DOM state. Assume an attacker reads and modifies every byte here.</span></div>
  <div class="lz-layer"><span class="lz-k">Network Boundary</span><span class="lz-v"><strong>HTTPS protects the wire, NOT the endpoint:</strong> TLS stops Wi-Fi eavesdroppers on the street, but the browser itself decrypts everything to execute it.</span></div>
  <div class="lz-layer"><span class="lz-k">Your Backend (Trusted)</span><span class="lz-v"><strong>Server-side runtime:</strong> Node.js / Express, Next.js Route Handlers &amp; Server Components, or Spring Boot. Reads secrets from runtime environment variables or a Secret Manager, enforces auth/rate limits, and proxies external APIs.</span></div>
  <div class="lz-layer"><span class="lz-k">External APIs &amp; DB</span><span class="lz-v"><strong>Protected assets:</strong> PostgreSQL, Redis, GIPHY, OpenAI, Stripe, SendGrid, cloud object storage. Only your trusted backend holds the credentials to talk to them directly.</span></div>
</div>

<p>Before writing a single line of frontend code, memorize the <strong>four categories of things that must NEVER ship to the browser</strong>:</p>
<table>
  <thead>
    <tr>
      <th>Category that must NEVER ship</th>
      <th>Concrete examples</th>
      <th>What happens if it reaches the browser</th>
      <th>Correct home</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Private API keys &amp; credentials</strong></td>
      <td><code>OPENAI_API_KEY</code>, <code>STRIPE_SECRET_KEY</code> (<code>sk_live_*</code>), <code>SENDGRID_API_KEY</code>, <code>SUPABASE_SERVICE_ROLE_KEY</code>, <code>DATABASE_URL</code>, <code>JWT_SECRET</code></td>
      <td>Attackers drain your API quota/credit card, bypass Row-Level Security, or forge sessions for any user</td>
      <td>Server-side runtime env / Secret Manager behind a backend proxy</td>
    </tr>
    <tr>
      <td><strong>2. Internal database fields in SSR / API JSON</strong></td>
      <td><code>passwordHash</code>, <code>resetToken</code>, <code>twoFactorSecret</code>, <code>roleVersion</code>, <code>internalModNotes</code></td>
      <td>Visible in data embedded in the page HTML (see §4a) or Network JSON even if the React UI never renders them</td>
      <td>Filter through a strict allowlist <strong>Public DTO</strong> before serializing</td>
    </tr>
    <tr>
      <td><strong>3. Production source maps &amp; internal hints</strong></td>
      <td>Public <code>*.js.map</code> files, developer <code>TODO</code> comments mentioning internal admin URLs or test accounts</td>
      <td>Reconstructs your original TypeScript source tree and reveals hidden endpoints or logic flaws</td>
      <td>Disable public maps (<code>productionBrowserSourceMaps: false</code>); upload privately to error tracker</td>
    </tr>
    <tr>
      <td><strong>4. Security decisions &amp; trusted pricing</strong></td>
      <td>Hiding an Admin button via <code>if (isAdmin)</code> only, computing final cart total or coupon discount in React</td>
      <td>Attacker calls the API directly with modified JSON or unhides the UI (<a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Lesson 3.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Lesson 3.3</a>)</td>
      <td>Enforce authorization, ownership, and price calculation strictly on the server</td>
    </tr>
  </tbody>
</table>

<h3>2. How NEXT_PUBLIC_* (and VITE_*, REACT_APP_*) actually work at build time</h3>
<p>Many beginners assume that writing <code>process.env.NEXT_PUBLIC_GIPHY_API_KEY</code> in React means the browser asks the server for that value secretly at runtime. <strong>That is completely false.</strong> Browsers do not even have a real Node.js <code>process.env</code> object!</p>

<p>Instead, when you run <code>next build</code> or <code>vite build</code>, the bundler performs <strong>build-time static replacement (inlining)</strong>. It scans your client-side JavaScript files for expressions matching the framework's public prefix and literally performs a <em>find-and-replace</em>, pasting the raw string value straight into the compiled <code>.js</code> file that every visitor downloads:</p>
<ul>
  <li><strong>Before build (your source):</strong> <code>const key = process.env.NEXT_PUBLIC_GIPHY_API_KEY;</code></li>
  <li><strong>After build (shipped to every browser in <code>_next/static/chunks/*.js</code>):</strong> <code>const key = "giphy_live_FAKE_BAKED_V1_998877";</code></li>
</ul>

<p>Every major JavaScript frontend framework uses the exact same build-time inlining rule — only the prefix name changes:</p>
<table>
  <thead>
    <tr>
      <th>Framework / Tool</th>
      <th>Public prefix (baked into browser JS!)</th>
      <th>Server-only env vars (safe from browser bundler)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Next.js</strong></td>
      <td><code>NEXT_PUBLIC_*</code></td>
      <td>Unprefixed vars (e.g., <code>GIPHY_API_KEY</code>, <code>DATABASE_URL</code>) — readable only in Server Components, Route Handlers, Server Actions</td>
    </tr>
    <tr>
      <td><strong>Vite</strong> (React, Vue, Svelte)</td>
      <td><code>VITE_*</code> (accessed via <code>import.meta.env.VITE_*</code>)</td>
      <td>Not bundled into client code (only available in Node build scripts or a separate backend server)</td>
    </tr>
    <tr>
      <td><strong>Create React App</strong> (legacy)</td>
      <td><code>REACT_APP_*</code></td>
      <td>No backend runtime; pure static SPA requires a separate backend API</td>
    </tr>
    <tr>
      <td><strong>Nuxt</strong></td>
      <td><code>NUXT_PUBLIC_*</code> (via <code>runtimeConfig.public</code>)</td>
      <td>Private keys under <code>runtimeConfig</code> (server routes &amp; SSR only)</td>
    </tr>
  </tbody>
</table>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-7-4-frontend-a1.webp" alt="Build-time secret baking into a browser bundle versus keeping secrets server-side: on the left, a build step seals a golden key inside a transparent bundle shipped to the user's browser where anyone with a magnifying glass copies it effortlessly; on the right, the golden key stays locked inside the server vault while only clean UI code ships to the browser."></p>
<p><em>Above:</em> on the left, prefixing a secret with <code>NEXT_PUBLIC_*</code> seals the golden key inside a transparent glass bundle shipped to every browser — anyone with DevTools or <code>curl</code> copies it instantly. On the right, the golden key stays locked inside the server vault while only clean UI code travels to the browser.</p>

<div class="note-ct"><strong>Real incident from a student production project (02/07/2026):</strong> on 02/07/2026, a real student web app's GIF picker became flaky and then completely broke with HTTP <code>403</code>. The root cause: the browser called GIPHY directly using <code>NEXT_PUBLIC_GIPHY_API_KEY</code> (baked in at build time), and whenever that build-time env variable was missing during a build, the code fell back to GIPHY's revoked public beta key (returning <code>403</code>). The team fixed it properly by routing browser-facing third-party API calls through a backend proxy (<code>/api/v1/gifs</code> in <code>src/routes/gifs.routes.ts</code>): the API key now lives strictly server-side as a runtime environment variable, responses are cached, and rotating the key is a fast container restart with <strong>zero frontend rebuild</strong>.</div>

<p><strong>Three "What if..." questions every student asks:</strong></p>
<ul>
  <li><strong>What if I hide the key with Base64 (<code>atob(...)</code>), string splitting, or a JavaScript obfuscator?</strong> Zero security. The browser STILL has to decode the real key in plaintext before putting it in the HTTP request header or URL. An attacker does not even need to reverse your obfuscator — they simply open the DevTools <strong>Network</strong> tab and read the outgoing request header or query string in one click!</li>
  <li><strong>What if I only render the component for logged-in Admins?</strong> With static code-splitting or shared bundles, the chunk URL is often still publicly downloadable without authentication — and even if loaded only after login, any user (or any XSS payload from <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a>) running inside that browser reads the key in plain text.</li>
  <li><strong>What if I rotate <code>NEXT_PUBLIC_GIPHY_API_KEY</code> in my VPS <code>.env</code> and restart the Next.js Docker container?</strong> Nothing changes! Because Next.js replaced <code>process.env.NEXT_PUBLIC_GIPHY_API_KEY</code> with a hardcoded string literal <em>during <code>next build</code></em>, restarting the container still serves the old baked-in key until you run a brand-new build and redeploy. That is an operational nightmare during a security incident (see <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Lesson 7.3</a>).</li>
</ul>

<p><strong>See it with your own eyes (runnable locally on <code>127.0.0.1:18574</code>).</strong> Script <code>chay/sec-7-4-frontend/01-nextjs-bundle-va-client-leak.mjs</code> simulates a Next.js build-time bundler, serves both a vulnerable build and a hardened build locally, and inspects them using plain <code>fetch()</code> just like a browser or <code>curl</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-7-4-frontend/01-nextjs-bundle-va-client-leak.mjs</span>
<span class="tok-comment">// Excerpt: bundler static inlining + vulnerable vs. hardened build</span>
export function compileClientBundle(sourceCode, buildEnv) {
  return sourceCode.replace(/process&#92;.env&#92;.(NEXT_PUBLIC_[A-Z0-9_]+)/g, (_match, varName) =&gt; {
    const val = Object.hasOwn(buildEnv, varName) ? buildEnv[varName] : undefined;
    return val === undefined ? 'undefined' : JSON.stringify(val);
  });
}

<span class="tok-comment">// Strict allowlist DTO so SSR / RSC never ships passwordHash or resetToken</span>
export function toPublicUserDto(dbUser) {
  return {
    id: dbUser.id,
    displayName: dbUser.displayName,
    avatarUrl: dbUser.avatarUrl,
  };
}</code></pre>

<div class="out">=== PHASE A: VULNERABLE NEXT.JS BUILD &amp; SSR PAGE (127.0.0.1:18574) ===
  Source map HTTP status: 200
  Secrets &amp; private fields extracted via plain HTTP fetch: 9
    [LEAK] /static/chunks/main.js | GIPHY API key baked in JS -&gt; giphy_live_FAKE_BAKED_V1_998877
    [LEAK] /static/chunks/main.js | OpenAI API key baked in JS -&gt; sk-proj-FAKE_OPENAI_KEY_DO_NOT_SHIP_1234
    [LEAK] /static/chunks/main.js | Revoked fallback beta key -&gt; dc6zaTOxFJmzC_FAKE_REVOKED_BETA
    [LEAK] /static/chunks/main.js (atob Base64) | Base64-encoded secret -&gt; sk_live_FAKE_BASE64_STRIPE_KEY
    [LEAK] / (__NEXT_DATA__) | Private DB field "passwordHash" -&gt; $scrypt$16384$8$1$FAKE_HASH_NEVER_SHIP_TO_BROWSER
    [LEAK] / (__NEXT_DATA__) | Private DB field "resetToken" -&gt; rst_FAKE_PASSWORD_RESET_TOKEN_776655
    [LEAK] / (__NEXT_DATA__) | Private DB field "internalModNotes" -&gt; Flagged for manual review on lab quota
    [LEAK] / (__NEXT_DATA__) | Private DB field "roleVersion" -&gt; 3
    [LEAK] /static/chunks/main.js.map | Public source map exposed original TS file -&gt; src/components/GifAndAiWidget.tsx

=== PHASE B: BUILD-TIME BAKING TRAP (rotating env AFTER build does NOT update JS!) ===
  Built when NEXT_PUBLIC_GIPHY_API_KEY was missing -&gt; fell back to revoked key? true
  Updating process.env.NEXT_PUBLIC_GIPHY_API_KEY after build changes served JS? false
  Rebuilding frontend with updated env includes new key in JS? true

=== PHASE C: HARDENED BUILD (NO SECRETS IN CLIENT ENV + PUBLIC DTO + NO SOURCE MAPS) ===
  Source map HTTP status: 404
  Secrets &amp; private fields extracted via plain HTTP fetch: 0 (CLEAN!)</div>

<p>Notice two syntax details in that snippet: <code>Object.hasOwn(buildEnv, varName)</code> checks whether <code>varName</code> is a direct property on <code>buildEnv</code> (safer than <code>varName in buildEnv</code>, which also matches inherited prototype properties like <code>toString</code>). And <code>JSON.stringify(val)</code> turns a string into a properly quoted JavaScript string literal during bundling.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I didn't commit <code>.env</code> to Git, and I only stored <code>NEXT_PUBLIC_OPENAI_API_KEY</code> in Vercel / GitHub Secrets — so nobody can see it!"</strong> Keeping a secret out of Git does NOT stop the bundler from pasting it into your public JavaScript bundle during <code>next build</code>! The moment Vercel or Docker builds the app, that key is hardcoded into <code>/_next/static/chunks/*.js</code> and downloaded by every visitor on the internet. Rule of thumb: <strong>read <code>NEXT_PUBLIC_</code> and <code>VITE_</code> as <code>PUBLIC_TO_THE_ENTIRE_INTERNET_</code></strong>.</p></div>

<h3>3. Backend proxy (BFF) for third-party APIs: server-side keys, caching, rate limiting, and zero-rebuild rotation</h3>
<p>So how SHOULD a React or Next.js frontend search GIPHY, call OpenAI, geocode an address, or send a transactional email without shipping the API key to the browser? Use a <strong>Backend Proxy</strong> (often part of the <strong>BFF — Backend for Frontend</strong> pattern).</p>

<p>Picture a <strong>hotel front desk (concierge)</strong>. The hotel holds a corporate VIP membership card for a private airport shuttle service. Guests do NOT get handed the hotel's corporate card — if a guest took it, they could share the card number with strangers or book a hundred luxury cars on the hotel's tab. Instead, guests walk up to the front desk, show their room key (authentication), and ask for one ride (validated request). The receptionist checks they haven't already booked five rides today (rate limit), checks if a shuttle is already scheduled for that time (cache), and places the call using the hotel's card kept behind the counter (server-side runtime secret). If the card ever gets replaced, the hotel swaps the card in the drawer behind the desk — guests never notice a thing!</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-7-4-frontend-a2.webp" alt="Direct browser call to a third-party API versus a hardened backend proxy: on top, the browser carries an exposed API key directly to the external API and breaks when the key rotates; on the bottom, the browser calls a backend proxy that validates, rate-limits, caches, attaches the runtime key from the server vault, and rotates keys seamlessly without rebuilding the frontend."></p>
<p><em>Above:</em> calling a third-party API directly from the browser leaks the key in transit and breaks whenever the key rotates without a frontend rebuild. Routing through your own backend proxy keeps the key inside the server vault, enforces auth, rate limits, and caching, and makes key rotation a single runtime restart.</p>

<p>A production-grade backend proxy has <strong>five mandatory steps</strong>:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Authenticate the caller</span><span class="lz-d">Verify the user's session cookie or token so anonymous bots on the internet cannot burn your paid GIPHY/OpenAI quota for free.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Validate &amp; lock the upstream URL</span><span class="lz-d">Hardcode the upstream origin and path (e.g., <code>https://api.giphy.com/v1/gifs/search</code>). Validate query parameters (<code>q</code> length, <code>limit</code> range) and NEVER accept an arbitrary <code>?url=</code> parameter.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Rate-limit &amp; check cache</span><span class="lz-d">Cap requests per user/IP (<code>429 Too Many Requests</code>) and check Redis or in-memory cache first so 500 users searching "cat" only make ONE upstream API call.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Attach runtime server secret</span><span class="lz-d">Read <code>process.env.GIPHY_API_KEY</code> at runtime (never baked at build time), attach it on the server-to-server call with a strict timeout (e.g., 5 seconds).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Filter response &amp; sanitize errors</span><span class="lz-d">Return only the JSON fields the UI actually needs. If upstream fails with <code>403</code>/<code>500</code>, log internally and send a clean generic <code>502</code> so raw upstream errors never echo your key back to the browser.</span></div>
</div>

<p><strong>Run the live Backend Proxy demo locally (<code>127.0.0.1:18575</code> &amp; <code>18576</code>).</strong> Script <code>chay/sec-7-4-frontend/02-backend-proxy-api-ben-thu-ba.mjs</code> spins up both a mock third-party upstream API and a hardened Express-style proxy, demonstrating caching (<code>MISS</code> → <code>HIT</code>), simulated auth gating (<code>401</code>), open-proxy SSRF blocking (<code>400</code>), upstream error sanitization (<code>502</code>), per-caller rate limiting (<code>429</code>), and zero-rebuild key rotation (<code>V1</code> → <code>V2</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-7-4-frontend/02-backend-proxy-api-ben-thu-ba.mjs</span>
<span class="tok-comment">// Excerpt: hardened proxy validates params, caches, attaches runtime key, sanitizes errors</span>
if (url.searchParams.has('url') || url.searchParams.has('target')) {
  res.writeHead(400, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Arbitrary upstream URL is not allowed' }));
  return;
}

const upstreamUrl = new URL('/v1/gifs/search', upstreamBaseUrl);
upstreamUrl.searchParams.set('q', q);
upstreamUrl.searchParams.set('limit', String(limit));

const upstreamRes = await fetch(upstreamUrl, {
  headers: { 'X-Api-Key': runtimeConfig.GIPHY_API_KEY },
});

if (!upstreamRes.ok) {
  <span class="tok-comment">// NEVER forward raw upstream error bodies — they may echo headers or keys!</span>
  res.writeHead(502, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Upstream GIF provider temporarily unavailable' }));
  return;
}</code></pre>

<div class="out">=== PHASE A: NORMAL CLIENT CALLS THROUGH BACKEND PROXY (KEY STAYS SERVER-SIDE) ===
  Call 1: status=200, X-Proxy-Cache=MISS, upstreamCalls=1
  Does response leak API key? -&gt; false
  Call 2 (same query): status=200, X-Proxy-Cache=HIT, upstreamCalls=1 (saved quota!)

=== PHASE B: DEFENSE AGAINST UNAUTHENTICATED, OPEN-PROXY SSRF, ERROR LEAK &amp; ABUSE ===
  No session header -&gt; HTTP 401 ({"error":"Authentication required"})
  Open-proxy attempt (?url=...) -&gt; HTTP 400 ({"error":"Arbitrary upstream URL is not allowed"})
  Upstream 500 error sanitized -&gt; HTTP 502 ({"error":"Upstream GIF provider temporarily unavailable"}), leaks key? false
  6th request from student_01 (limit=5) -&gt; HTTP 429 ({"error":"Rate limit exceeded"})

=== PHASE C: ZERO-REBUILD KEY ROTATION (V1 REVOKED -&gt; V2 ACTIVE) ===
  Direct browser call with baked V1 key after rotation -&gt; HTTP 403 (OUTAGE until rebuild!)
  Backend proxy with runtime V2 key (0 frontend rebuild) -&gt; HTTP 200 (OK!)</div>

<p>Look closely at Phase C: the instant the upstream provider revokes <code>V1</code> and activates <code>V2</code>, a browser calling upstream directly with a build-baked <code>NEXT_PUBLIC_*</code> key suffers an immediate <code>403</code> outage until you rebuild and redeploy the frontend (plus wait for stale browser caches to expire!). With the backend proxy, swapping the runtime environment variable and restarting the backend container restores <code>200 OK</code> in seconds with zero frontend rebuild.</p>

<div class="callout warn"><strong>Demo simplification note (<code>X-Demo-User</code>):</strong> in this standalone local script, <code>X-Demo-User</code> is strictly a mock placeholder standing in for a real session — in real life, any client can set or spoof a custom header freely (which would also defeat per-<code>callerId</code> rate limiting). In production, NEVER trust a client-supplied user header: verify an <code>HttpOnly</code> session cookie or a server-verified signed token (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Lesson 4.2</a> / <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Lesson 4.3</a>), derive <code>userId</code> from that verified server session, and key your user/IP rate limiter off that trusted source.</div>

<div class="callout danger"><strong>Emergency runbook — what if a secret ALREADY leaked into a browser bundle?</strong> Deleting the key from your code and deploying a clean build is NOT enough: the old <code>.js</code> chunk still sits in CDN edge caches, users' browser caches, public web archives, and automated scrapers. Follow the same containment discipline as a Git leak (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a>):
  <ol>
    <li><strong>Revoke &amp; rotate immediately at the provider first:</strong> invalidate the exposed key in the provider dashboard (OpenAI, Stripe, AWS, SendGrid, etc.) and generate a new key <em>before</em> waiting for any frontend rebuild.</li>
    <li><strong>Inspect provider usage &amp; billing logs:</strong> review API call history, source IPs, and spend spikes from the moment the bad bundle went live to see whether attackers already exploited the key.</li>
    <li><strong>Rebuild &amp; deploy cleanly without the key:</strong> move the call behind a backend proxy reading runtime env vars and ship a fresh build containing zero secrets.</li>
    <li><strong>Purge CDN &amp; edge caches:</strong> invalidate CDN caches (Cloudflare, CloudFront, Vercel) so stale <code>.js</code> chunks stop being served to visitors.</li>
    <li><strong>Treat the old key as permanently lost:</strong> never re-enable or reuse it on staging/dev; once a secret reaches a public bundle, assume it is copied forever.</li>
  </ol>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Fixing a frontend key leak by writing a generic "Open Proxy" (<code>GET /api/proxy?url=https://...</code>)!</strong> Some developers get tired of writing one proxy route per feature and write a single route that forwards <code>fetch(req.query.url)</code> with their API key attached. Congratulations: you just traded a client key leak for a critical <strong>SSRF (Server-Side Request Forgery)</strong> vulnerability (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>) — attackers can point <code>?url=</code> at <code>http://169.254.169.254/latest/meta-data/</code>, internal Redis/PostgreSQL ports, OR their own attacker server to steal the attached <code>X-Api-Key</code> header! Always hardcode the allowed upstream host and path on the server.</p></div>

<h3>4. Other silent browser leaks: SSR/RSC props, Source Maps, and unrestricted "public" keys</h3>
<p>Even if you never create a single <code>NEXT_PUBLIC_*</code> secret variable, three other subtle channels routinely ship private data to every visitor's browser.</p>

<h4>4a. Next.js SSR (<code>__NEXT_DATA__</code>) and React Server Components (RSC) serialization leaks</h4>
<p>In Next.js Pages Router (<code>getServerSideProps</code>), every prop you return is serialized as JSON inside <code>&lt;script id="__NEXT_DATA__"&gt;</code> in the HTML. In Next.js App Router, every prop passed from a <strong>Server Component</strong> to a <code>'use client'</code> component is serialized into the <strong>RSC Flight payload</strong> sent over HTTP. Beginners frequently query Prisma (<code>const user = await prisma.user.findUnique(...)</code>) and pass the whole <code>user</code> object to <code>&lt;ProfileCard user={user} /&gt;</code> — thinking "the card only displays <code>user.displayName</code>, so <code>passwordHash</code> and <code>resetToken</code> aren't shown!" Wrong: the entire object was serialized and shipped to the browser, as Demo 1 proved.</p>
<ul>
  <li><strong>Fix 1 — Explicit Prisma <code>select</code> + Public DTO:</strong> only fetch the exact columns needed (<code>select: { id: true, displayName: true, avatarUrl: true }</code>) and project through an explicit allowlist DTO before crossing the server-to-client boundary.</li>
  <li><strong>Fix 2 — <code>import 'server-only'</code>:</strong> install the official <code>server-only</code> marker package at the top of modules that read secrets or talk to the database (e.g., <code>lib/giphy-client.ts</code>). If a teammate accidentally imports that file inside a <code>'use client'</code> component, Next.js fails the build immediately instead of silently bundling server code into the browser!</li>
</ul>

<h4>4b. Public Production Source Maps (<code>*.js.map</code>)</h4>
<p>When TypeScript/JSX compiles to minified JavaScript, a <strong>source map</strong> (<code>*.js.map</code>) stores the mapping back to original file names, line numbers, and often the entire <code>sourcesContent</code> original code so stack traces are readable. In Next.js, <code>productionBrowserSourceMaps</code> defaults to <code>false</code> — but developers sometimes turn it to <code>true</code> while debugging a production bug and forget to turn it off. Leaving <code>*.js.map</code> publicly downloadable hands attackers your clean original source code, developer comments, internal route names, and hardcoded test hints on a silver platter. In production, upload source maps privately to your error tracker (such as Sentry or Datadog) during CI and delete <code>*.map</code> files before publishing the container or CDN assets. <strong>Important:</strong> disabling source maps only hides your original source code — it does NOT hide secrets already inlined inside minified <code>.js</code> chunks, so you must still remove all secrets from client code.</p>

<h4>4c. Truly "public" browser keys vs. secret keys — know the difference!</h4>
<p>Not every key in a frontend bundle is a bug. Some third-party SDKs (Stripe Elements, Google Maps JS SDK, Firebase Web SDK, Supabase client) are <em>intentionally designed</em> to run in the browser using a <strong>public identifier / publishable key</strong>. The danger happens when developers confuse a publishable key with a secret key — or ship a publishable key without configuring its mandatory server-side restrictions:</p>
<table>
  <thead>
    <tr>
      <th>Service</th>
      <th>Safe to ship to browser?</th>
      <th>NEVER ship to browser</th>
      <th>Mandatory guardrail for the browser key</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Stripe</strong></td>
      <td>Publishable key (<code>pk_live_*</code> / <code>pk_test_*</code>)</td>
      <td>Secret key (<code>sk_live_*</code>) &amp; Webhook secret (<code>whsec_*</code>)</td>
      <td><code>pk_*</code> can only tokenize cards; charging, refunding, and reading customers require <code>sk_*</code> on your backend</td>
    </tr>
    <tr>
      <td><strong>Google Maps / Mapbox</strong></td>
      <td>Browser Maps API key</td>
      <td>Unrestricted server geocoding/billing keys</td>
      <td>Lock key to exact <strong>HTTP Referer</strong> domains (<code>https://yourdomain.com/*</code>), restrict enabled APIs, and set strict daily quota + billing alerts</td>
    </tr>
    <tr>
      <td><strong>Firebase / Supabase</strong></td>
      <td>Firebase Web <code>apiKey</code> / Supabase <code>anon</code> key</td>
      <td>Firebase Admin service account JSON / Supabase <code>service_role</code> key</td>
      <td>Treat the client key purely as a project ID; enforce strict <strong>Firestore Security Rules</strong> or PostgreSQL <strong>Row-Level Security (RLS)</strong> on the server</td>
    </tr>
    <tr>
      <td><strong>GIPHY</strong></td>
      <td>Public rate-limited <code>api_key</code> (allowed by GIPHY docs)</td>
      <td>Hardcoded revoked beta keys or unthrottled shared quota keys</td>
      <td>Designed for client-side use but strictly rate-limited. In this project, we still route GIPHY through a backend proxy to cache responses, enforce per-user rate limits, and rotate keys without rebuilding</td>
    </tr>
    <tr>
      <td><strong>OpenAI / Anthropic / SendGrid / AWS</strong></td>
      <td><strong>NONE</strong> — no safe browser key exists</td>
      <td>All API keys &amp; access keys</td>
      <td>ALWAYS call through your own authenticated, rate-limited backend proxy</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Firebase's docs say the Web <code>apiKey</code> is safe in client code, so my database is safe too!"</strong> The Firebase Web <code>apiKey</code> (and Supabase <code>anon</code> key) only identifies <em>which project</em> the browser is talking to — it is NOT a secret, and it does NOT protect your data by itself. If you leave Firestore Security Rules set to <code>allow read, write: if true;</code> or forget to enable PostgreSQL RLS on a Supabase table, anyone who copies that public key from Chrome DevTools can read, overwrite, or delete every record in your database.</p></div>

<h3>5. Real-world templates: Next.js App Router + Express Proxy — and Over in Spring Boot (Java)</h3>
<p>Below are two production-ready reference templates showing how the exact guardrails from Demo 1 and Demo 2 look in real frameworks <em>(illustrative framework code not executed in this Node script; identical behavior to Demo 1 and Demo 2 above)</em>.</p>

<h4>Next.js App Router (<code>server-only</code> + <code>next.config.mjs</code>) &amp; Express Proxy (<code>gifs.routes.ts</code>)</h4>
<pre><code class="language-javascript"><span class="tok-comment">// --- next.config.mjs: never expose source maps publicly in production ---</span>
const nextConfig = {
  productionBrowserSourceMaps: false,
};
export default nextConfig;

<span class="tok-comment">// --- src/lib/server-user.ts: guard against accidental 'use client' import ---</span>
import 'server-only';

export async function getPublicProfile(prisma, userId) {
  const row = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, displayName: true, avatarUrl: true }, <span class="tok-comment">// explicit allowlist!</span>
  });
  return row ? Object.freeze(row) : null;
}

<span class="tok-comment">// --- Express backend: src/routes/gifs.routes.ts (mirrors the 02/07/2026 proxy fix) ---</span>
import { Router } from 'express';
export const gifsRouter = Router();

gifsRouter.get('/search', requireAuth, gifsRateLimiter, async (req, res) =&gt; {
  const q = String(req.query.q ?? '').trim();
  const limit = Number(req.query.limit ?? 12);
  if (!q || q.length &gt; 40 || !Number.isInteger(limit) || limit &lt; 1 || limit &gt; 25) {
    return res.status(400).json({ error: 'Invalid search query' });
  }
  const cacheKey = &#96;gifs:&#36;{q.toLowerCase()}:&#36;{limit}&#96;;
  try {
    const cached = await redis.get(cacheKey);
    if (cached) return res.type('application/json').send(cached);

    <span class="tok-comment">// Fixed upstream origin + runtime server env key + 5-second timeout</span>
    const url = new URL('https://api.giphy.com/v1/gifs/search');
    url.searchParams.set('api_key', process.env.GIPHY_API_KEY);
    url.searchParams.set('q', q);
    url.searchParams.set('limit', String(limit));

    const upstream = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!upstream.ok) {
      return res.status(502).json({ error: 'GIF service temporarily unavailable' });
    }
    const json = await upstream.json();
    const payload = JSON.stringify({
      items: (json.data ?? []).map((g) =&gt; ({ id: g.id, title: g.title, url: g.images?.fixed_height?.url })),
    });
    await redis.set(cacheKey, payload, 'EX', 300); <span class="tok-comment">// cache 5 minutes</span>
    return res.type('application/json').send(payload);
  } catch {
    <span class="tok-comment">// Catches TimeoutError / network errors (essential on Express 4 where async rejections are not auto-caught)</span>
    return res.status(502).json({ error: 'GIF service temporarily unavailable' });
  }
});</code></pre>

<p><strong>Quick syntax note:</strong> <code>AbortSignal.timeout(5000)</code> (built into modern Node.js) automatically aborts the upstream <code>fetch</code> with a <code>TimeoutError</code> if GIPHY hangs longer than 5 seconds so slow third-party APIs cannot tie up your server. Notice the surrounding <code>try/catch</code>: on Express 4, rejected promises inside <code>async</code> route handlers are NOT forwarded to the error handler automatically (only Express 5 does that), so without <code>try/catch</code> (or an async wrapper) a timeout would hang the request and risk an unhandled rejection. And <code>import 'server-only'</code> throws a compile-time error in Next.js if any <code>'use client'</code> file tries to import that module.</p>

<h4>Over in Spring Boot (Java): <code>RestClient</code> Proxy + Java <code>record</code> Public DTO</h4>
<p>When your React/Next.js frontend talks to a <strong>Spring Boot 3</strong> backend, the exact same boundary applies: never return a raw JPA <code>@Entity</code> (which risks leaking <code>passwordHash</code> or triggering lazy-load surprises) and keep third-party keys in server-side properties injected via runtime environment variables (<code>GIPHY_API_KEY</code> → <code>giphy.api-key</code>):</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot 3 reference (not executed here; same behavior as Demo 2)</span>
<span class="tok-comment">// application.yml: giphy.api-key: &#36;{GIPHY_API_KEY}  (no hardcoded default!)</span>
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

<span class="tok-comment">// Java record = immutable DTO carrying ONLY safe browser fields</span>
public record GifItemDto(String id, String title, String url) {}

@RestController
@RequestMapping("/api/v1/gifs")
@Validated <span class="tok-comment">// Throws ConstraintViolationException; pair with @RestControllerAdvice to map to HTTP 400</span>
public class GifProxyController {
    private final RestClient restClient;
    private final String giphyApiKey;

    public GifProxyController(
            RestClient.Builder builder,
            @Value("&#36;{giphy.api-key}") String giphyApiKey) {
        this.restClient = builder.baseUrl("https://api.giphy.com").build();
        this.giphyApiKey = giphyApiKey;
    }

    @GetMapping("/search")
    @Cacheable(cacheNames = "gifSearch", key = "#q.toLowerCase() + ':' + #limit")
    public List&lt;GifItemDto&gt; search(
            @RequestParam @NotBlank @Size(max = 40) String q,
            @RequestParam(defaultValue = "12") @Min(1) @Max(25) int limit) {
        <span class="tok-comment">// Upstream host is fixed; key stays strictly on the JVM server; map to GifItemDto</span>
        var response = restClient.get()
                .uri(uri -&gt; uri.path("/v1/gifs/search")
                        .queryParam("api_key", giphyApiKey)
                        .queryParam("q", q)
                        .queryParam("limit", limit)
                        .build())
                .retrieve()
                .body(GiphyRawResponse.class);
        return response.data().stream()
                .map(g -&gt; new GifItemDto(g.id(), g.title(), g.safeUrl()))
                .toList();
    }
}</code></pre>

<p><strong>Quick Java syntax note:</strong> <code>public record GifItemDto(String id, String title, String url) {}</code> (Java 16+) creates a compact, immutable data carrier class with automatic constructor, getters, and JSON serialization via Jackson — making it impossible to accidentally attach extra database entity fields. <code>@Value("&#36;{giphy.api-key}")</code> injects the server-side runtime property. Watch out for one Spring MVC gotcha: class-level <code>@Validated</code> on <code>@RequestParam</code> constraints (<code>@Size</code>/<code>@Min</code>/<code>@Max</code>) throws <code>ConstraintViolationException</code>, which defaults to HTTP <code>500</code> unless you add an <code>@ExceptionHandler</code> / <code>@RestControllerAdvice</code> to map it to HTTP <code>400</code> (alternatively, on Spring Boot 3.2+ / Spring 6.1+, omit class-level <code>@Validated</code> to use built-in controller method validation, or bind query params into a <code>@Valid</code> DTO to get HTTP <code>400</code> automatically).</p>

<h3>6. Automated CI scanning &amp; early detection before deploy</h3>
<p>Human code reviews miss accidental <code>NEXT_PUBLIC_</code> variables and sneaky Base64 keys all the time. Mature teams test the <strong>actual built frontend artifacts</strong> (<code>.next/static/</code>, <code>dist/</code>, rendered HTML) automatically inside CI before deploying:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Check 1</span><span class="lz-t">Audit client env names</span><span class="lz-d">Block any <code>NEXT_PUBLIC_*</code> or <code>VITE_*</code> variable whose name contains <code>SECRET</code>, <code>TOKEN</code>, <code>API_KEY</code>, <code>DATABASE_URL</code>, or <code>SERVICE_ROLE</code> — and verify publishable keys match their exact prefix (e.g., <code>pk_</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Check 2</span><span class="lz-t">Scan built JS &amp; HTML</span><span class="lz-d">Run <code>gitleaks dir .next/static</code> (or a custom CI script) right after <code>npm run build</code> to catch plaintext keys, <code>atob(...)</code> Base64 blobs, and private DB fields in SSR HTML.</span></div>
  <div class="lz-step"><span class="lz-k">Check 3</span><span class="lz-t">Verify zero public source maps</span><span class="lz-d">Assert that no <code>*.js.map</code> exists in public static directories (or check <code>curl -I https://your-staging/.../main.js.map</code> returns <code>404</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Check 4</span><span class="lz-t">Manual DevTools spot-check</span><span class="lz-d">Before releasing a feature using a new third-party API, open Chrome DevTools → <strong>Network</strong> + <code>Ctrl+Shift+F</code> across <strong>Sources</strong> and search for the provider domain and key prefix.</span></div>
</div>

<p><strong>Run the CI bundle scanner demo locally.</strong> Script <code>chay/sec-7-4-frontend/03-quet-bundle-va-dto-guard.mjs</code> implements five automated rules (<code>FE-001</code> through <code>FE-005</code>):</p>
<ul>
  <li><strong><code>FE-001</code> (Pre-build client env audit):</strong> inspects every variable with a public browser prefix (<code>NEXT_PUBLIC_*</code>, <code>VITE_*</code>, <code>REACT_APP_*</code>, <code>NUXT_PUBLIC_*</code>). If the variable name is in the publishable allowlist (<code>ALLOWED_PUBLISHABLE_VARS</code>, such as <code>NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code>), the scanner still validates that its <em>value</em> starts with the safe <code>pk_test_</code>/<code>pk_live_</code> prefix — catching mistakes where someone pastes <code>sk_live_...</code> into the publishable slot. For every other public variable, if its <em>name</em> matches the dangerous-keyword regex (<code>DANGEROUS_VAR_NAME_RE</code>: <code>SECRET</code>, <code>API_KEY</code>, <code>DATABASE_URL</code>, <code>SERVICE_ROLE</code>…), it flags <code>CRITICAL</code> immediately.</li>
  <li><strong><code>FE-002</code> (Plaintext secret scan):</strong> scans compiled <code>.js</code>/<code>.html</code> artifacts against known key signatures (<code>sk_live_</code>, <code>sk-proj-</code>, <code>ghp_</code>, <code>AKIA...</code>, <code>giphy_live_</code>).</li>
  <li><strong><code>FE-003</code> (Base64 obfuscation scan):</strong> finds <code>atob("...")</code> calls in built JS, decodes the Base64 payload, and re-runs the secret signature rules against the decoded string.</li>
  <li><strong><code>FE-004</code> (SSR/hydration field scan):</strong> checks rendered HTML for forbidden server-only DB keys like <code>"passwordHash":</code>, <code>"resetToken":</code>, or <code>"twoFactorSecret":</code>.</li>
  <li><strong><code>FE-005</code> (Strict Public DTO guard):</strong> <code>projectPublicDto</code> copies only explicit allowlisted fields and returns <code>Object.freeze(out)</code> so newly added DB columns never leak to the browser.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-7-4-frontend/03-quet-bundle-va-dto-guard.mjs</span>
<span class="tok-comment">// Excerpt: FE-001 checks allowlisted publishable prefixes (pk_) AND flags dangerous public var names</span>
const PUBLIC_ENV_PREFIX_RE = /^(NEXT_PUBLIC_|VITE_|REACT_APP_|NUXT_PUBLIC_)/;
const DANGEROUS_VAR_NAME_RE = /(SECRET|PRIVATE|PASSWORD|PASSWD|DATABASE_URL|SERVICE_ROLE|API_KEY|ACCESS_KEY|AUTH_TOKEN|WEBHOOK_SECRET|SIGNING_KEY)/i;

const ALLOWED_PUBLISHABLE_VARS = {
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: /^pk_(test|live)_[A-Za-z0-9]+$/,
  VITE_STRIPE_PUBLISHABLE_KEY: /^pk_(test|live)_[A-Za-z0-9]+$/,
};

export function auditClientEnvNames(envObj) {
  const findings = [];
  for (const [key, rawVal] of Object.entries(envObj)) {
    if (!PUBLIC_ENV_PREFIX_RE.test(key)) continue;
    const val = String(rawVal ?? '');
    if (Object.hasOwn(ALLOWED_PUBLISHABLE_VARS, key)) {
      if (!ALLOWED_PUBLISHABLE_VARS[key].test(val)) findings.push({ id: 'FE-001', target: key });
      continue;
    }
    if (DANGEROUS_VAR_NAME_RE.test(key)) findings.push({ id: 'FE-001', target: key });
  }
  return findings;
}

export function projectPublicDto(record, allowedFields) {
  const out = {};
  for (const field of allowedFields) {
    if (Object.hasOwn(record, field)) out[field] = record[field];
  }
  return Object.freeze(out);
}</code></pre>

<div class="out">=== PHASE A: AUDIT VULNERABLE FRONTEND ENV &amp; BUILT BUNDLE ===
  Env schema findings: 4
    [FE-001][CRITICAL] NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY -&gt; NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY value does not match expected publishable key prefix (possible secret key pasted by mistake!)
    [FE-001][CRITICAL] NEXT_PUBLIC_OPENAI_API_KEY -&gt; Public browser prefix on secret-like variable "NEXT_PUBLIC_OPENAI_API_KEY" will bake it into client JS
    [FE-001][CRITICAL] VITE_DATABASE_URL -&gt; Public browser prefix on secret-like variable "VITE_DATABASE_URL" will bake it into client JS
    [FE-001][CRITICAL] NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY -&gt; Public browser prefix on secret-like variable "NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY" will bake it into client JS
  Built bundle findings: 4
    [FE-002][CRITICAL] .next/static/chunks/main.js -&gt; GIPHY live key found in shipped artifact (giphy_live_F...)
    [FE-003][CRITICAL] .next/static/chunks/main.js -&gt; Base64-obfuscated Stripe secret key decoded from atob(...) in shipped bundle
    [FE-004][HIGH] .next/server/pages/profile.html -&gt; Forbidden server-only DB field "passwordHash" serialized into browser payload
    [FE-004][HIGH] .next/server/pages/profile.html -&gt; Forbidden server-only DB field "resetToken" serialized into browser payload

=== PHASE B: AUDIT HARDENED FRONTEND ENV &amp; BUILT BUNDLE ===
  Env schema findings: 0 (PASS)
  Built bundle findings: 0 (PASS)

=== PHASE C: STRICT PUBLIC DTO PROJECTION ===
  Serialized DTO sent to Client Component: {"id":"usr_1042","displayName":"Minh Cuong"}</div>

<p>Look at that very first finding in Phase A: <code>NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code> is normally allowed, yet someone accidentally pasted <code>sk_live_...</code> (the SECRET key!) into the publishable variable slot — and rule <code>FE-001</code> caught it immediately before build!</p>

<h3>7. Attacker's lens: real-world incidents and advanced interview variants</h3>
<p>Real attackers do not guess frontend secrets by hand — they run automated scripts that download every <code>.js</code> chunk, HTML page, and <code>.js.map</code> file across thousands of sites looking for high-value keys and hidden fields. Four documented examples (combining concrete incidents and industry-wide scan studies) illustrate why this boundary is non-negotiable:</p>
<ul>
  <li><strong>Missouri Department of Elementary and Secondary Education — DESE (October 2021; reported by <em>St. Louis Post-Dispatch</em>):</strong> a public Missouri educator web application shipped teachers' Social Security Numbers directly inside the HTML page source sent to browsers, simply hidden from the visible UI and Base64-encoded. A journalist discovered them using standard browser "View Source", forcing the agency to take the site offline and fix the data exposure. <strong>Takeaway:</strong> hiding data in UI or encoding it before sending it to the browser is NOT protection — anything in the HTML/JSON payload is already disclosed.</li>
  <li><strong>Unrestricted Firebase client bundles (industry-wide studies, not a single breach — Appthority June 2018 &amp; Check Point Research March 2022):</strong> in June 2018, Appthority scanned <strong>28,502</strong> mobile apps connected to Firebase and found <strong>3,046 unsecured apps</strong> (2,446 Android and 600 iOS) exposing over <strong>100 million records</strong> (113 GB) across more than 2,300 open databases. Years later, in March 2022, Check Point Research still found <strong>2,113</strong> mobile apps (~5% of Firebase apps analyzed) with misconfigured, publicly readable backends because teams left server-side Security Rules wide open. <strong>Takeaway:</strong> client identifiers are always public; authorization must live on the server.</li>
  <li><strong>Live API keys scraped from public HTML &amp; JavaScript bundles (industry-wide study — Truffle Security Common Crawl report, February 2025):</strong> researchers scanned the December 2024 Common Crawl public web archive (2.67 billion web pages) with TruffleHog and uncovered <strong>11,908 live, active secrets</strong> across 219 credential types — including AWS credentials, Slack tokens, and nearly 1,500 Mailchimp API keys — hardcoded directly in public frontend HTML and JavaScript snippets (and swept into public AI training datasets). <strong>Takeaway:</strong> secrets shipped to browsers are harvested automatically at web scale and stay archived outside your control.</li>
  <li><strong>Real student production project incident (02/07/2026):</strong> even for a service like GIPHY that permits client-side keys, baking <code>NEXT_PUBLIC_GIPHY_API_KEY</code> into the bundle at build time and falling back to a revoked beta key when the build env was missing caused a full <code>403</code> production outage — solved permanently by moving calls behind an authenticated, cached server-side proxy (<code>/api/v1/gifs</code>).</li>
</ul>

<p><strong>Three advanced variants senior interviewers love to ask about:</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">React Server Actions &amp; accidental closure serialization</div><div class="lz-nsub">In Next.js App Router, if a Server Component defines an inline <code>'use server'</code> action that closes over a variable (like an entire <code>user</code> record or secret config), Next.js encrypts bound closure arguments and sends them through the client round-trip. Keep sensitive lookups inside the Server Action body instead of closing over secrets from outer scope, and use strict DTOs.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">BFF Token Handler pattern for OAuth SPAs</div><div class="lz-nsub">Instead of storing third-party OAuth <code>access_token</code> and <code>refresh_token</code> in browser <code>localStorage</code> (where any XSS steals them — <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Lesson 4.3</a>), modern banking and SaaS apps terminate OAuth on a BFF server, store tokens server-side, and issue only an <code>HttpOnly; Secure; SameSite=Lax</code> session cookie (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Lesson 4.2</a>) to the browser.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Build-once, deploy-anywhere Docker images with Next.js</div><div class="lz-nsub">Because <code>NEXT_PUBLIC_*</code> values are baked at <code>docker build</code> time, using them for environment-specific URLs forces you to rebuild separate images for staging vs. production. Serving dynamic config from a server-rendered layout or routing calls through same-origin <code>/api/*</code> paths lets one immutable image (<a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Lesson 7.3</a>) run cleanly across every environment.</div></div></div>
</div>

<h3>8. Lock it down with automated regression tests</h3>
<p>Security fixes survive team changes only when guarded by automated tests. Script <code>chay/sec-7-4-frontend/04-test-hoi-quy-frontend-secrets.mjs</code> uses Node.js's built-in <code>node:test</code> runner to verify all eight protections automatically (vulnerable vs. hardened build, env schema audit, bundle scanner, strict DTO projection, proxy caching/rate-limiting, auth/SSRF/error sanitization, and zero-rebuild key rotation):</p>

<pre><code class="language-bash"><span class="tok-comment"># Run the full 8-test regression suite locally (zero npm packages needed):</span>
node --test chay/sec-7-4-frontend/04-test-hoi-quy-frontend-secrets.mjs</code></pre>

<div class="out">✔ 1. Vulnerable Next.js build leaks baked NEXT_PUBLIC keys, Base64 key, source map, and DB fields (30.447792ms)
✔ 2. Hardened Next.js build ships zero secrets, blocks source maps (404), and sends only Public DTO (11.941791ms)
✔ 3. auditClientEnvNames catches dangerous NEXT_PUBLIC_/VITE_ vars and wrong Stripe key prefix (0.480667ms)
✔ 4. scanBuiltArtifacts flags plaintext keys, atob() Base64 secrets, and private hydration fields (1.072625ms)
✔ 5. projectPublicDto strips private DB columns even when schema adds new secret fields (0.715ms)
✔ 6. Backend proxy hides API key from browser, caches repeat queries, and enforces rate limit (8.684959ms)
✔ 7. Backend proxy blocks unauthenticated callers, open-proxy ?url= SSRF, and sanitizes upstream 500 (4.843375ms)
✔ 8. Rotating runtime API key on backend proxy succeeds immediately with zero frontend rebuild (7.152084ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 163.962166</div>

<h3>9. How teams protect the browser boundary in production</h3>
<p>Before reviewing a frontend or full-stack Pull Request at your internship or company, compare the <strong>most common half-fixes</strong> against the <strong>real production standards</strong>:</p>
<table>
  <thead>
    <tr>
      <th>Not enough (common misconception)</th>
      <th>Production-grade standard</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Putting <code>OPENAI_API_KEY</code> in <code>.env.local</code> with <code>NEXT_PUBLIC_</code> prefix (not committed to Git)</td>
      <td>Remove <code>NEXT_PUBLIC_</code> entirely; keep key in server-side runtime env / Secret Manager and call via backend proxy</td>
    </tr>
    <tr>
      <td>Encoding API keys with Base64 (<code>atob</code>), XOR, or JavaScript obfuscators</td>
      <td>Never send private keys to the browser in any form — DevTools Network tab sees the decoded request immediately</td>
    </tr>
    <tr>
      <td>Writing a generic <code>/api/proxy?url=...</code> endpoint that forwards any URL</td>
      <td>Hardcode allowed upstream origin &amp; path per feature, strictly validate query params, enforce auth + rate limit + timeout</td>
    </tr>
    <tr>
      <td>Passing raw Prisma/JPA <code>user</code> objects to Client Components and "only rendering <code>name</code>"</td>
      <td>Select explicit safe columns in DB queries and serialize through an allowlist Public DTO (<code>toPublicUserDto</code> / Java <code>record</code>)</td>
    </tr>
    <tr>
      <td>Enabling <code>productionBrowserSourceMaps: true</code> so production errors are readable</td>
      <td>Keep public source maps disabled (<code>false</code>); upload maps privately to Sentry/Datadog in CI and strip <code>.map</code> files from public assets</td>
    </tr>
    <tr>
      <td>Shipping Google Maps / Firebase client keys with zero restrictions</td>
      <td>Restrict Maps keys by HTTP Referer + enabled APIs + daily quota; enforce Firestore Rules / PostgreSQL RLS on the server</td>
    </tr>
    <tr>
      <td>Relying on CORS (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Lesson 5.2</a>) to protect a leaked browser API key</td>
      <td>CORS is a browser rule only — attackers copy your key and call the API from <code>curl</code>/Python where CORS does not exist</td>
    </tr>
  </tbody>
</table>

<p><strong>6-point PR &amp; release checklist used on real engineering teams:</strong></p>
<ol>
  <li><strong>Prefix gate in PR review:</strong> flag every newly added <code>NEXT_PUBLIC_*</code>, <code>VITE_*</code>, or <code>REACT_APP_*</code> variable and ask: <em>"Is it 100% fine if we post this value on our public homepage?"</em></li>
  <li><strong><code>server-only</code> enforcement:</strong> add <code>import 'server-only'</code> to every module touching database clients, signing keys, or third-party secret API keys.</li>
  <li><strong>Proxy hardening checklist:</strong> every backend proxy route MUST have authentication (or explicit public rate limit), strict input validation, fixed upstream host, response caching where appropriate, timeout, and sanitized error responses.</li>
  <li><strong>Zero raw ORM entities across the wire:</strong> require explicit <code>select</code> / DTO mapping for every REST controller, Server Component prop, and API response.</li>
  <li><strong>CI artifact scan:</strong> run an automated secret + source-map check against <code>.next/static</code> or <code>dist/</code> right after build, failing the pipeline on any match.</li>
  <li><strong>Rotation drill:</strong> verify you can rotate every third-party API key with a runtime config update + container restart in under 5 minutes — zero frontend rebuild required. Ready to combine all of Chapter 7 in a hands-on mission? Continue to <a href="/courses/web-security/learn?lessonSlug=sec-7-5-lab">Lab 7.5</a>.</li>
</ol>

<h3>10. What interviewers will ask</h3>
<ol>
  <li><strong>"Why can't we safely store an OpenAI or SendGrid API key in <code>NEXT_PUBLIC_API_KEY</code> even if our <code>.env</code> file is in <code>.gitignore</code>?"</strong><br><em>Strong concise answer:</em> <code>.gitignore</code> only keeps the file out of Git; during <code>next build</code>, Next.js statically inlines every <code>NEXT_PUBLIC_*</code> variable directly into the client JavaScript chunks downloaded by every browser. Anyone can extract it from DevTools or <code>curl</code>, abuse our paid quota, and rotating the key would force a full frontend rebuild (even for client-permitted rate-limited keys like GIPHY, baking into <code>NEXT_PUBLIC_*</code> still forces rebuilds on rotation and forfeits server-side caching/rate limiting). The right architecture is keeping the key as a server-side runtime secret behind an authenticated, rate-limited, cached backend proxy.</li>
  <li><strong>"Wait — Stripe gives us <code>pk_live_...</code> and Firebase gives us an <code>apiKey</code> to put in frontend code. Doesn't that contradict 'no keys in the browser'?"</strong><br><em>Strong concise answer:</em> Those are public project identifiers/publishable keys, NOT private secrets — they are designed to be public. They stay safe ONLY because sensitive capabilities stay locked on the server: Stripe requires <code>sk_live_*</code> on the backend to charge/refund, Google Maps requires HTTP Referer + quota limits, and Firebase/Supabase require server-side Security Rules / PostgreSQL RLS.</li>
  <li><strong>"If I move a third-party API call to an Express proxy route, what security risks do I still need to prevent on that proxy?"</strong><br><em>Strong concise answer:</em> Four main risks: (1) <strong>SSRF / Open Proxy</strong> if the route accepts an arbitrary target URL instead of hardcoding the upstream host/path; (2) <strong>quota/billing abuse</strong> without authentication, per-user rate limiting, and caching; (3) <strong>secret leakage in error handling</strong> if raw upstream error bodies or headers are forwarded to the browser; and (4) <strong>availability / DoS</strong> if upstream requests lack strict timeouts.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run all four baseline scripts locally to confirm your environment is clean:<br><code>node chay/sec-7-4-frontend/01-nextjs-bundle-va-client-leak.mjs</code><br><code>node chay/sec-7-4-frontend/02-backend-proxy-api-ben-thu-ba.mjs</code><br><code>node chay/sec-7-4-frontend/03-quet-bundle-va-dto-guard.mjs</code><br><code>node --test chay/sec-7-4-frontend/04-test-hoi-quy-frontend-secrets.mjs</code></li>
    <li>Open <code>chay/sec-7-4-frontend/03-quet-bundle-va-dto-guard.mjs</code> and locate the comment <code>// TODO (Bai tap Thuc hanh)</code> above <code>export function detectPublicSourceMaps(filesMap)</code>.</li>
    <li>Implement <code>detectPublicSourceMaps(filesMap)</code> so it inspects every <code>[file, content]</code> entry in <code>filesMap</code> and returns findings with <code>{ id: 'FE-006', severity: 'HIGH', file, message }</code> whenever: (a) <code>file</code> ends with <code>.js.map</code> or <code>.mjs.map</code>, OR (b) a <code>.js</code>/<code>.mjs</code> file contains a non-empty <code>//# sourceMappingURL=...</code> directive (trimmed path is non-empty).</li>
    <li>Open <code>chay/sec-7-4-frontend/04-test-hoi-quy-frontend-secrets.mjs</code>, import <code>detectPublicSourceMaps</code> (or call <code>scanBuiltArtifacts</code>), and add <strong>Test #9</strong> using its own dedicated mock build object (or a shallow copy such as <code>{ ...SAMPLE_VULNERABLE_BUILD, '.next/static/chunks/main.js.map': '...' }</code>) — do <strong>not</strong> mutate the shared <code>SAMPLE_VULNERABLE_BUILD</code> constant directly (mutating it would fail Test #4's <code>assert.equal(bad.length, 4)</code>). Verify that a build containing <code>.next/static/chunks/main.js.map</code> and <code>//# sourceMappingURL=main.js.map</code> yields 2 <code>FE-006</code> findings, while <code>SAMPLE_HARDENED_BUILD</code> yields 0 <code>FE-006</code> findings.</li>
  </ol>
  <p><strong>Done when:</strong> running <code>node --test chay/sec-7-4-frontend/04-test-hoi-quy-frontend-secrets.mjs</code> prints <code>ℹ tests 9</code>, <code>ℹ pass 9</code>, and <code>ℹ fail 0</code>, with Test #9 confirming that its own isolated build object containing a fake <code>main.js.map</code> entry is flagged as <code>[FE-006][HIGH]</code> while Test #4 stays green.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Browser Trust Boundary</span><span class="v">The dividing line between your controlled server environment and the user's browser; anything crossing to the browser is readable and modifiable by the user.</span></div>
  <div class="kv"><span class="k">Build-time Inlining</span><span class="v">The bundler step that statically replaces <code>NEXT_PUBLIC_*</code> or <code>VITE_*</code> expressions with hardcoded string literals inside compiled JavaScript chunks.</span></div>
  <div class="kv"><span class="k">Backend Proxy / BFF</span><span class="v">A server-side route (Backend for Frontend) that authenticates browser requests, caches, rate-limits, and attaches runtime third-party API keys safely on the server.</span></div>
  <div class="kv"><span class="k">Publishable Key</span><span class="v">A deliberately public client identifier (such as Stripe <code>pk_*</code> or Firebase Web config) that carries zero administrative power on its own and relies on server-side rules.</span></div>
  <div class="kv"><span class="k">Hydration Payload (<code>__NEXT_DATA__</code> / RSC)</span><span class="v">Serialized JSON/Flight data embedded in SSR responses so client React can hydrate the UI; passing raw DB rows here leaks private columns.</span></div>
  <div class="kv"><span class="k">Public DTO (Data Transfer Object)</span><span class="v">An explicit allowlisted shape (e.g., <code>toPublicUserDto</code> or Java <code>record</code>) ensuring only safe public fields cross the server-to-browser boundary.</span></div>
  <div class="kv"><span class="k">Source Map (<code>*.js.map</code>)</span><span class="v">A file mapping minified production JavaScript back to original TypeScript/JSX source; keep off public servers and upload privately to error trackers.</span></div>
  <div class="kv"><span class="k">Zero-Rebuild Key Rotation</span><span class="v">Replacing a compromised or expiring runtime secret on the backend server via container restart without recompiling or redeploying the frontend bundle.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Everything sent to the browser — JS bundles, HTML, <code>__NEXT_DATA__</code>/RSC payloads, Network JSON, and source maps — is completely public to anyone with DevTools or <code>curl</code>.</li>
  <li><code>NEXT_PUBLIC_*</code>, <code>VITE_*</code>, and <code>REACT_APP_*</code> are statically pasted into client JS at build time: never use them for secrets, and never rely on Base64, obfuscation, or hidden UI.</li>
  <li>Route browser-facing third-party APIs through a hardened <strong>Backend Proxy (BFF)</strong> that keeps keys in server runtime env, validates fixed upstream paths (preventing open-proxy SSRF), caches responses, enforces rate limits, sanitizes errors, and enables zero-rebuild key rotation.</li>
  <li>Guard silent browser leaks by disabling public production source maps, importing <code>server-only</code> on secret modules, and projecting every DB query through an explicit allowlist Public DTO (in both Node/Prisma and Spring Boot/Java <code>record</code>).</li>
  <li>Know the difference between secret keys (never ship) and publishable client keys (safe only with Referer/quota limits or server-side Security Rules / RLS).</li>
  <li>Automate CI checks on client env names and compiled build artifacts, and lock down regressions with automated tests.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Secrets Management Cheat Sheet</span><span class="lc-sub">Official guidance on secret lifecycle, client vs. server trust boundaries, and secure key rotation.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Official 2025 specification covering A01 Broken Access Control, A02 Security Misconfiguration, and A04 Cryptographic Failures.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/798.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-798 — Use of Hard-coded Credentials</span><span class="lc-sub">Reference classification for credentials baked into shipped client artifacts and source code.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/Security" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Security</span><span class="lc-sub">Browser security model fundamentals explaining what browsers do and do not protect.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/advanced/best-practice-security.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Express Security Best Practices</span><span class="lc-sub">Official Express checklist for hardening backend routes, rate limiting, and error handling.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-boot/reference/features/external-config.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring Boot Externalized Configuration</span><span class="lc-sub">Official docs for injecting runtime API keys safely into Spring Boot proxies without hardcoding.</span></span>
</a>
<a class="link-card" href="/courses/nextjs" target="_blank" rel="noopener">
  <span class="lc-ico">▲</span>
  <span class="lc-body"><span class="lc-title">Related course: Next.js — The React Framework</span><span class="lc-sub">Go deeper on Server Components, Route Handlers, SSR serialization, and environment variables.</span></span>
</a>
<a class="link-card" href="/courses/react" target="_blank" rel="noopener">
  <span class="lc-ico">⚛️</span>
  <span class="lc-body"><span class="lc-title">Related course: React</span><span class="lc-sub">Understand how client components bundle, hydrate, and communicate safely with backend APIs.</span></span>
</a>
<a class="link-card" href="/courses/api-design" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Related course: API &amp; System Design</span><span class="lc-sub">Design clean BFF endpoints, caching layers, DTO contracts, and rate-limiting strategies.</span></span>
</a>
<a class="link-card" href="/courses/spring-boot" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Related course: Spring Boot</span><span class="lc-sub">Build production Java RestClient proxies, Bean Validation, and record DTOs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.4 · Bí mật và cấu hình</span>
<h2>Mọi thứ bạn gửi xuống trình duyệt đều thuộc về người dùng — đừng bao giờ gửi bí mật xuống đó</h2>
<p class="lead">Bạn đã tách bí mật khỏi mã nguồn (<a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Bài 7.1</a>), dọn sạch lịch sử Git (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a>), và khoá kín tầng ảnh Docker lẫn log CI (<a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Bài 7.3</a>). Thế nhưng chỉ cần gõ nhầm MỘT tiền tố — <code>NEXT_PUBLIC_OPENAI_API_KEY</code> hay <code>VITE_SENDGRID_API_KEY</code> — trình đóng gói sẽ âm thầm nướng thẳng khoá API bí mật của bạn vào tệp JavaScript gửi xuống máy của mọi người truy cập. Lỗ hổng rò rỉ phía trình duyệt thuộc <strong>CWE-798</strong> (dùng thông tin xác thực gắn cứng), <strong>CWE-200</strong> (lộ thông tin nhạy cảm cho người không có quyền) và <strong>CWE-312</strong> (lưu thông tin nhạy cảm dạng chữ rõ), tương ứng trong <strong>OWASP Top 10:2025</strong> với <strong>A02:2025 Security Misconfiguration</strong> (cấu hình bảo mật sai, trước là <strong>A05:2021</strong>), <strong>A04:2025 Cryptographic Failures</strong> (lỗi mật mã/bảo vệ dữ liệu, trước là <strong>A02:2021</strong>) và <strong>A01:2025 Broken Access Control</strong> (phân quyền hỏng, khi dùng UI hoặc khoá công khai thiếu ràng buộc thay cho kiểm quyền ở server). Trong bài này, bạn sẽ hiểu từ con số 0 về <em>browser trust boundary</em> (ranh giới tin cậy của trình duyệt), nhìn tận mắt cách <code>NEXT_PUBLIC_*</code> bị nhúng cứng lúc build, tự dựng một <strong>Proxy backend (BFF)</strong> cho API bên thứ ba có cache (bộ nhớ đệm), rate limit (giới hạn tần suất), chống SSRF open-proxy và xoay khoá không cần rebuild, chặn các đường rò âm thầm ở SSR/RSC props và source map công khai, áp dụng sang Next.js, Express, Spring Boot và kiểm chứng bằng 4 script Node.js chạy thật cùng 8 test hồi quy.</p>

<div class="callout warn"><strong>Luật đạo đức trước khi chạy thử:</strong> mọi bước soi bundle (gói mã đã đóng gói), giải mã Base64, đọc source map và thử proxy trong bài này chỉ chạy trên server thử cục bộ tại <code>127.0.0.1</code> với khoá giả (<code>FAKE_*</code>). Tuyệt đối không quét trộm, đánh cắp hay gọi thử khoá API từ trang web của người khác hoặc doanh nghiệp khi chưa có uỷ quyền bằng văn bản.</div>

<h3>1. Trình duyệt là vùng không tin cậy: vì sao bất kỳ thứ gì gửi xuống máy khách đều là công khai?</h3>
<p>Hãy bắt đầu bằng một liên tưởng đời thường. Tưởng tượng bạn mở một quán cà phê đông khách, rồi in <strong>mã mở két sắt phòng quản lý</strong> lên mặt sau của mọi tờ thực đơn đưa cho khách — sau đó dán đè một miếng đề-can nhỏ lên (ẩn bằng CSS) hoặc viết ngược chữ cái lại cho "khó đọc" (mã hoá Base64). Dù khách bình thường không bóc miếng đề-can, <em>bất kỳ ai ngồi ở bàn đều đang cầm trọn tờ giấy đó trong tay</em>. Họ chỉ cần lật mặt sau, bóc miếng dán, chụp ảnh, đảo chữ trong 2 giây rồi đăng lên mạng.</p>

<p>Trình duyệt web (browser) vận hành y hệt như vậy. Ngay khoảnh khắc máy chủ của bạn gửi HTML, tệp JavaScript (<em>bundle</em> — gói mã gom lại), phản hồi JSON, CSS hay <em>source map</em> (bản đồ ánh xạ mã nguồn gốc) qua mạng, toàn bộ số byte đó nằm trong <strong>RAM và ổ đĩa trên máy của người dùng</strong>, dưới <strong>toàn quyền kiểm soát của người dùng</strong>. Ai cũng có thể bấm <code>F12</code> mở Chrome DevTools (công cụ nhà phát triển), xem thẻ <strong>Network</strong> (Mạng), bấm <code>Ctrl+Shift+F</code> tìm chữ trong toàn bộ tệp JS, bấm <code>View Page Source</code> (Xem nguồn trang), hoặc chạy lệnh <code>curl</code> ngoài terminal để tải thẳng từng tệp mà chẳng cần mở trình duyệt.</p>

<p>Trong các framework hiện đại như Next.js, bạn cần phân biệt rõ hai loại component ngay từ đầu: <strong>Server Component</strong> chạy <em>hoàn toàn trên máy chủ</em> (truy vấn trực tiếp CSDL, đọc bí mật rồi chỉ gửi kết quả HTML và dữ liệu đã chọn lọc ra ngoài), còn <strong>Client Component</strong> (đánh dấu <code>'use client'</code>) bị đóng gói thành tệp JavaScript gửi xuống <em>chạy ngay trên trình duyệt người dùng</em> — nên tuyệt đối không được chứa bí mật.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Trình duyệt (Không tin cậy)</span><span class="lz-v"><strong>Người dùng thấy 100%:</strong> HTML, dữ liệu nhúng trong HTML trang (xem §4a), các mảnh <code>.js</code>, tệp <code>.js.map</code>, header/body trong thẻ Network, <code>localStorage</code> và DOM. Luôn mặc định kẻ tấn công đọc và sửa được từng byte ở đây.</span></div>
  <div class="lz-layer"><span class="lz-k">Đường truyền mạng</span><span class="lz-v"><strong>HTTPS bảo vệ đường dây, KHÔNG giấu khỏi người dùng:</strong> TLS chặn người nghe lén trên Wi-Fi quán cà phê, nhưng chính trình duyệt của người dùng sẽ giải mã toàn bộ để chạy.</span></div>
  <div class="lz-layer"><span class="lz-k">Backend của bạn (Tin cậy)</span><span class="lz-v"><strong>Môi trường chạy máy chủ:</strong> Node.js / Express, Next.js Route Handlers &amp; Server Components, hoặc Spring Boot. Đọc bí mật từ biến môi trường lúc chạy (<em>runtime env</em>) hoặc Secret Manager, kiểm tra đăng nhập/giới hạn tần suất rồi gọi hộ API ngoài.</span></div>
  <div class="lz-layer"><span class="lz-k">API bên thứ ba &amp; CSDL</span><span class="lz-v"><strong>Tài sản cần bảo vệ:</strong> PostgreSQL, Redis, GIPHY, OpenAI, Stripe, SendGrid, kho lưu trữ tệp đám mây. Chỉ backend tin cậy mới được giữ chìa khoá để nói chuyện trực tiếp với chúng.</span></div>
</div>

<p>Trước khi viết bất kỳ dòng code frontend nào, hãy ghi nhớ <strong>4 nhóm thứ TUYỆT ĐỐI không bao giờ được gửi xuống trình duyệt</strong>:</p>
<table>
  <thead>
    <tr>
      <th>Nhóm thứ không được gửi xuống</th>
      <th>Ví dụ cụ thể</th>
      <th>Hậu quả nếu lọt ra trình duyệt</th>
      <th>Nơi ở đúng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Khoá API bí mật &amp; thông tin xác thực</strong></td>
      <td><code>OPENAI_API_KEY</code>, <code>STRIPE_SECRET_KEY</code> (<code>sk_live_*</code>), <code>SENDGRID_API_KEY</code>, <code>SUPABASE_SERVICE_ROLE_KEY</code>, <code>DATABASE_URL</code>, <code>JWT_SECRET</code></td>
      <td>Kẻ xấu xài chùa sạch hạn mức/thẻ tín dụng, vượt qua luật phân quyền dữ liệu, hoặc giả mạo phiên đăng nhập của mọi người dùng</td>
      <td>Biến môi trường lúc chạy trên server / Secret Manager đứng sau proxy backend</td>
    </tr>
    <tr>
      <td><strong>2. Trường CSDL nội bộ trong SSR / JSON API</strong></td>
      <td><code>passwordHash</code>, <code>resetToken</code>, <code>twoFactorSecret</code>, <code>roleVersion</code>, <code>internalModNotes</code></td>
      <td>Hiện nguyên hình trong dữ liệu nhúng trong HTML trang (xem §4a) hoặc JSON thẻ Network dù giao diện React không hề vẽ ra màn hình</td>
      <td>Lọc qua <strong>Public DTO</strong> (đối tượng truyền dữ liệu công khai) theo danh sách trắng trước khi gửi</td>
    </tr>
    <tr>
      <td><strong>3. Source map production &amp; ghi chú nội bộ</strong></td>
      <td>Tệp <code>*.js.map</code> công khai, comment <code>TODO</code> nhắc đường dẫn admin ẩn hoặc tài khoản thử nghiệm</td>
      <td>Dựng lại nguyên vẹn cây mã nguồn TypeScript gốc cùng tên route ẩn và lỗ hổng logic</td>
      <td>Tắt source map công khai (<code>productionBrowserSourceMaps: false</code>); tải riêng lên công cụ theo dõi lỗi</td>
    </tr>
    <tr>
      <td><strong>4. Quyết định phân quyền &amp; tính tiền</strong></td>
      <td>Chỉ ẩn nút Admin bằng <code>if (isAdmin)</code>, tự tính tổng tiền giỏ hàng hay mã giảm giá trên React</td>
      <td>Kẻ xấu sửa JSON gửi thẳng lên API hoặc bật lại giao diện bị ẩn (<a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Bài 3.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Bài 3.3</a>)</td>
      <td>Kiểm tra quyền, chủ sở hữu và tính toán giá tiền hoàn toàn trên máy chủ</td>
    </tr>
  </tbody>
</table>

<h3>2. NEXT_PUBLIC_* (và VITE_*, REACT_APP_*) thật sự hoạt động ra sao lúc build?</h3>
<p>Nhiều bạn mới học Next.js tưởng rằng viết <code>process.env.NEXT_PUBLIC_GIPHY_API_KEY</code> trong component React có nghĩa là trình duyệt sẽ hỏi ngầm máy chủ lấy giá trị lúc chạy. <strong>Hiểu như vậy là hoàn toàn sai.</strong> Trình duyệt thậm chí không có đối tượng <code>process.env</code> thật của Node.js!</p>

<p>Thực tế, khi bạn chạy <code>next build</code> hoặc <code>vite build</code>, trình đóng gói (<em>bundler</em>) thực hiện bước <strong>thay thế tĩnh lúc build (<em>build-time inlining</em>)</strong>. Nó quét toàn bộ tệp JavaScript phía khách, thấy chỗ nào có tiền tố công khai của framework thì thực hiện đúng thao tác <em>Tìm-và-Thay (find-and-replace)</em>, dán thẳng chuỗi giá trị thật vào tệp <code>.js</code> biên dịch để gửi cho mọi người truy cập:</p>
<ul>
  <li><strong>Trước khi build (mã bạn viết):</strong> <code>const key = process.env.NEXT_PUBLIC_GIPHY_API_KEY;</code></li>
  <li><strong>Sau khi build (gửi xuống mọi trình duyệt trong <code>_next/static/chunks/*.js</code>):</strong> <code>const key = "giphy_live_FAKE_BAKED_V1_998877";</code></li>
</ul>

<p>Mọi framework frontend JavaScript phổ biến đều dùng chung đúng cơ chế đóng cứng lúc build này — chỉ khác tên tiền tố:</p>
<table>
  <thead>
    <tr>
      <th>Framework / Công cụ</th>
      <th>Tiền tố công khai (bị dán cứng vào JS trình duyệt!)</th>
      <th>Biến chỉ sống ở server (an toàn trước bundler trình duyệt)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Next.js</strong></td>
      <td><code>NEXT_PUBLIC_*</code></td>
      <td>Biến không có tiền tố (vd <code>GIPHY_API_KEY</code>, <code>DATABASE_URL</code>) — chỉ đọc được trong Server Components, Route Handlers, Server Actions</td>
    </tr>
    <tr>
      <td><strong>Vite</strong> (React, Vue, Svelte)</td>
      <td><code>VITE_*</code> (đọc qua <code>import.meta.env.VITE_*</code>)</td>
      <td>Không được đóng gói vào mã client (chỉ tồn tại ở script build Node hoặc một backend server tách riêng)</td>
    </tr>
    <tr>
      <td><strong>Create React App</strong> (đời cũ)</td>
      <td><code>REACT_APP_*</code></td>
      <td>Không có runtime server; ứng dụng SPA thuần bắt buộc phải có backend API riêng</td>
    </tr>
    <tr>
      <td><strong>Nuxt</strong></td>
      <td><code>NUXT_PUBLIC_*</code> (qua <code>runtimeConfig.public</code>)</td>
      <td>Khoá riêng đặt trong <code>runtimeConfig</code> (chỉ chạy ở server routes &amp; SSR)</td>
    </tr>
  </tbody>
</table>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-7-4-frontend-a1.webp" alt="So sánh đóng cứng bí mật vào bundle trình duyệt với việc giữ bí mật trên máy chủ: bên trái, bước build niêm phong chìa khoá vàng vào gói trong suốt gửi xuống trình duyệt khiến ai soi kính lúp cũng sao chép được; bên phải, chìa khoá vàng ở yên trong két máy chủ, chỉ có mã giao diện sạch đi xuống trình duyệt."></p>
<p><em>Hình trên:</em> bên trái, gắn tiền tố <code>NEXT_PUBLIC_*</code> cho bí mật giống như niêm phong chìa khoá vàng vào hộp kính trong suốt gửi xuống từng trình duyệt — ai mở DevTools hay chạy <code>curl</code> cũng chép được ngay. Bên phải, chìa khoá vàng ở yên trong két máy chủ, chỉ có mã giao diện sạch đi xuống trình duyệt.</p>

<div class="note-ct"><strong>Sự cố bảo mật thật từ một dự án sinh viên đang chạy production (02/07/2026):</strong> ngày 02/07/2026, tính năng chọn ảnh động (GIF picker) của một dự án sinh viên thật chạy chập chờn rồi chết hẳn với lỗi HTTP <code>403</code>. Nguyên nhân gốc: trình duyệt gọi thẳng tới GIPHY bằng <code>NEXT_PUBLIC_GIPHY_API_KEY</code> (bị đóng cứng ngay lúc build), và mỗi khi biến môi trường bị thiếu ở bước build thì mã lùi về dùng khoá public beta đã bị GIPHY thu hồi (trả <code>403</code>). Cách sửa triệt để là đưa toàn bộ lời gọi API bên thứ ba phục vụ trình duyệt đi qua một <strong>proxy backend</strong> (<code>/api/v1/gifs</code> trong <code>src/routes/gifs.routes.ts</code>): khoá API nằm yên ở phía máy chủ dưới dạng biến môi trường lúc chạy (<em>runtime env</em>), kết quả được lưu cache, và khi cần xoay khoá chỉ việc khởi động lại container — <strong>không cần build lại frontend</strong>.</div>

<p><strong>Ba câu hỏi "Nếu… thì sao?" sinh viên hay nghĩ tới nhất:</strong></p>
<ul>
  <li><strong>Nếu mình mã hoá khoá bằng Base64 (<code>atob(...)</code>), cắt ghép chuỗi, hay dùng công cụ làm rối mã (<em>JavaScript obfuscator</em>) thì sao?</strong> Tác dụng bằng 0. Trình duyệt VẪN phải giải mã ra chuỗi khoá thật trước khi gắn vào header hoặc URL của request HTTP. Kẻ xấu thậm chí chẳng cần giải mã code rối — họ chỉ cần mở thẻ <strong>Network</strong> của DevTools là đọc nguyên văn khoá đang bay ra ngoài trong 1 cú bấm chuột!</li>
  <li><strong>Nếu mình chỉ render component đó cho tài khoản Admin đã đăng nhập thì sao?</strong> Với các mảnh code chia tách tĩnh (code-splitting), URL tệp JS thường vẫn tải trực tiếp được mà không cần đăng nhập — và kể cả khi chỉ tải sau đăng nhập, bất kỳ người dùng nào (hoặc một đoạn mã XSS từ <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a>) chạy trên trình duyệt đó đều đọc trọn khoá dạng chữ rõ.</li>
  <li><strong>Nếu mình đổi <code>NEXT_PUBLIC_GIPHY_API_KEY</code> trong tệp <code>.env</code> trên VPS rồi restart container Docker Next.js thì sao?</strong> Không có gì thay đổi! Vì Next.js đã thay <code>process.env.NEXT_PUBLIC_GIPHY_API_KEY</code> thành chuỗi cố định <em>ngay lúc chạy <code>next build</code></em>, khởi động lại container vẫn phục vụ khoá cũ đã đóng cứng cho tới khi bạn build ảnh mới và triển khai lại. Lúc đang gặp sự cố lộ khoá mà phải chờ build lại là cơn ác mộng vận hành (xem thêm <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Bài 7.3</a>).</li>
</ul>

<p><strong>Nhìn tận mắt trên máy của bạn (chạy cục bộ tại <code>127.0.0.1:18574</code>).</strong> Script <code>chay/sec-7-4-frontend/01-nextjs-bundle-va-client-leak.mjs</code> mô phỏng trình đóng gói Next.js lúc build, chạy hai bản lỗi và bản đã vá ngay trên máy rồi dùng <code>fetch()</code> thuần (y hệt trình duyệt hay <code>curl</code>) để soi xem lấy được những gì:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node chay/sec-7-4-frontend/01-nextjs-bundle-va-client-leak.mjs</span>
<span class="tok-comment">// Trích đoạn: cơ chế thay thế tĩnh của bundler + lọc DTO công khai</span>
export function compileClientBundle(sourceCode, buildEnv) {
  return sourceCode.replace(/process&#92;.env&#92;.(NEXT_PUBLIC_[A-Z0-9_]+)/g, (_match, varName) =&gt; {
    const val = Object.hasOwn(buildEnv, varName) ? buildEnv[varName] : undefined;
    return val === undefined ? 'undefined' : JSON.stringify(val);
  });
}

<span class="tok-comment">// DTO danh sách trắng để SSR / RSC không bao giờ gửi lọt passwordHash hay resetToken</span>
export function toPublicUserDto(dbUser) {
  return {
    id: dbUser.id,
    displayName: dbUser.displayName,
    avatarUrl: dbUser.avatarUrl,
  };
}</code></pre>

<div class="out">=== PHASE A: VULNERABLE NEXT.JS BUILD &amp; SSR PAGE (127.0.0.1:18574) ===
  Source map HTTP status: 200
  Secrets &amp; private fields extracted via plain HTTP fetch: 9
    [LEAK] /static/chunks/main.js | GIPHY API key baked in JS -&gt; giphy_live_FAKE_BAKED_V1_998877
    [LEAK] /static/chunks/main.js | OpenAI API key baked in JS -&gt; sk-proj-FAKE_OPENAI_KEY_DO_NOT_SHIP_1234
    [LEAK] /static/chunks/main.js | Revoked fallback beta key -&gt; dc6zaTOxFJmzC_FAKE_REVOKED_BETA
    [LEAK] /static/chunks/main.js (atob Base64) | Base64-encoded secret -&gt; sk_live_FAKE_BASE64_STRIPE_KEY
    [LEAK] / (__NEXT_DATA__) | Private DB field "passwordHash" -&gt; $scrypt$16384$8$1$FAKE_HASH_NEVER_SHIP_TO_BROWSER
    [LEAK] / (__NEXT_DATA__) | Private DB field "resetToken" -&gt; rst_FAKE_PASSWORD_RESET_TOKEN_776655
    [LEAK] / (__NEXT_DATA__) | Private DB field "internalModNotes" -&gt; Flagged for manual review on lab quota
    [LEAK] / (__NEXT_DATA__) | Private DB field "roleVersion" -&gt; 3
    [LEAK] /static/chunks/main.js.map | Public source map exposed original TS file -&gt; src/components/GifAndAiWidget.tsx

=== PHASE B: BUILD-TIME BAKING TRAP (rotating env AFTER build does NOT update JS!) ===
  Built when NEXT_PUBLIC_GIPHY_API_KEY was missing -&gt; fell back to revoked key? true
  Updating process.env.NEXT_PUBLIC_GIPHY_API_KEY after build changes served JS? false
  Rebuilding frontend with updated env includes new key in JS? true

=== PHASE C: HARDENED BUILD (NO SECRETS IN CLIENT ENV + PUBLIC DTO + NO SOURCE MAPS) ===
  Source map HTTP status: 404
  Secrets &amp; private fields extracted via plain HTTP fetch: 0 (CLEAN!)</div>

<p>Chú thích nhanh hai cú pháp JavaScript trong đoạn trên: <code>Object.hasOwn(buildEnv, varName)</code> kiểm tra <code>varName</code> có thật sự là thuộc tính riêng của <code>buildEnv</code> không (an toàn hơn toán tử <code>in</code> vì <code>in</code> dính cả thuộc tính kế thừa như <code>toString</code>). Còn <code>JSON.stringify(val)</code> bọc chuỗi thành literal JavaScript có dấu ngoặc kép hợp lệ khi đóng gói.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Mình đâu có commit tệp <code>.env</code> lên Git, mình chỉ khai báo <code>NEXT_PUBLIC_OPENAI_API_KEY</code> trên Vercel / GitHub Secrets nên không ai thấy được đâu!"</strong> Giữ bí mật ngoài Git KHÔNG ngăn trình đóng gói dán nó vào tệp JavaScript công khai lúc chạy <code>next build</code>! Ngay giây phút Vercel hoặc Docker build xong, khoá đó nằm trần trụi trong <code>/_next/static/chunks/*.js</code> cho mọi khách ghé trang tải về. Mẹo nhớ cả đời: <strong>hãy đọc <code>NEXT_PUBLIC_</code> và <code>VITE_</code> thành <code>CONG_KHAI_CHO_CA_THE_GIOI_</code></strong>.</p></div>

<h3>3. Proxy backend (BFF) cho API bên thứ ba: giữ khoá trên server, cache, rate limit và xoay khoá không cần rebuild</h3>
<p>Vậy làm sao để giao diện React hay Next.js tìm ảnh GIPHY, gọi OpenAI, tra bản đồ hay gửi email mà KHÔNG gửi khoá API xuống trình duyệt? Câu trả lời chuẩn ngành là <strong>Proxy backend</strong> (thường nằm trong kiến trúc <strong>BFF — Backend for Frontend</strong>, tức lớp máy chủ trung gian phục vụ riêng cho giao diện).</p>

<p>Hãy liên tưởng tới <strong>quầy lễ tân khách sạn</strong>. Khách sạn có thẻ thành viên VIP doanh nghiệp với hãng xe đưa đón sân bay. Khách lưu trú KHÔNG bao giờ được cầm thẻ doanh nghiệp của khách sạn — vì nếu cầm, khách có thể chia sẻ số thẻ cho người ngoài hoặc đặt trăm chuyến xe tính vào hoá đơn khách sạn. Thay vào đó, khách ra quầy lễ tân, đưa chìa khoá phòng (xác thực đăng nhập) và báo điểm đón (kiểm tra tham số hợp lệ). Lễ tân kiểm xem hôm nay khách đã đặt quá 5 chuyến chưa (<em>rate limit</em> — giới hạn tần suất), xem đã có xe ghép cùng giờ chưa (<em>cache</em> — bộ nhớ đệm), rồi tự cầm thẻ VIP trong ngăn kéo sau quầy để gọi hãng xe (bí mật lúc chạy trên server). Hôm nào đổi thẻ VIP mới, khách sạn chỉ việc thay thẻ trong ngăn kéo — khách lưu trú chẳng hề bị gián đoạn!</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-7-4-frontend-a2.webp" alt="So sánh trình duyệt gọi thẳng API bên thứ ba với mô hình proxy backend: ở trên, trình duyệt mang theo khoá API lộ thiên gọi thẳng ra ngoài và hỏng khi xoay khoá; ở dưới, trình duyệt gọi qua cổng proxy backend kiểm tra, giới hạn tần suất, lưu cache, gắn khoá runtime từ két máy chủ và đổi khoá mượt mà không cần build lại frontend."></p>
<p><em>Hình trên:</em> trình duyệt gọi thẳng API bên thứ ba vừa để lộ khoá trên đường gọi vừa sập khi đổi khoá mà chưa rebuild frontend. Đi qua proxy backend giúp khoá ở yên trong két máy chủ, có đủ lớp xác thực, giới hạn tần suất, bộ nhớ đệm, và đổi khoá chỉ bằng một lần khởi động lại backend.</p>

<p>Một proxy backend đạt chuẩn production gồm đúng <strong>5 bước bắt buộc</strong>:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xác thực người gọi</span><span class="lz-d">Kiểm tra cookie phiên hoặc token đăng nhập để bot ẩn danh ngoài internet không thể đốt sạch hạn mức GIPHY/OpenAI trả phí của bạn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Validate &amp; khoá cứng URL đích</span><span class="lz-d">Gắn cứng tên miền và đường dẫn đích (vd <code>https://api.giphy.com/v1/gifs/search</code>). Kiểm tra chặt tham số (độ dài <code>q</code>, khoảng <code>limit</code>) và TUYỆT ĐỐI không nhận tham số <code>?url=</code> tự do.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Rate limit &amp; kiểm tra cache</span><span class="lz-d">Chặn số lượt gọi mỗi người dùng/IP (<code>429 Too Many Requests</code>) và kiểm tra Redis hoặc bộ nhớ đệm trước để 500 người cùng tìm chữ "cat" chỉ tốn ĐÚNG 1 lượt gọi ra API ngoài.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gắn bí mật runtime ở server</span><span class="lz-d">Đọc <code>process.env.GIPHY_API_KEY</code> lúc chạy (không đóng cứng lúc build), gắn vào lời gọi server-to-server kèm thời gian chờ tối đa (<em>timeout</em>, vd 5 giây).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Lọc kết quả &amp; làm sạch lỗi</span><span class="lz-d">Chỉ trả về đúng vài trường JSON giao diện cần. Nếu API ngoài báo lỗi <code>403</code>/<code>500</code>, ghi log nội bộ và trả lỗi chung <code>502</code> để chuỗi lỗi thô không vô tình in ngược khoá API ra trình duyệt.</span></div>
</div>

<p><strong>Chạy thử trực tiếp Proxy backend trên máy (<code>127.0.0.1:18575</code> &amp; <code>18576</code>).</strong> Script <code>chay/sec-7-4-frontend/02-backend-proxy-api-ben-thu-ba.mjs</code> dựng đồng thời cả API bên thứ ba giả lập lẫn proxy backend đã tăng cứng, trình diễn đủ 6 lớp bảo vệ: cache (<code>MISS</code> → <code>HIT</code>), mô phỏng chặn chưa đăng nhập (<code>401</code>), chặn SSRF open-proxy (<code>400</code>), che lỗi thô từ upstream (<code>502</code>), giới hạn tần suất theo người gọi (<code>429</code>), và xoay khoá <code>V1</code> → <code>V2</code> không cần rebuild:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node chay/sec-7-4-frontend/02-backend-proxy-api-ben-thu-ba.mjs</span>
<span class="tok-comment">// Trích đoạn: proxy chặn open-proxy SSRF, khoá cứng đích, gắn runtime key, che lỗi thô</span>
if (url.searchParams.has('url') || url.searchParams.has('target')) {
  res.writeHead(400, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Arbitrary upstream URL is not allowed' }));
  return;
}

const upstreamUrl = new URL('/v1/gifs/search', upstreamBaseUrl);
upstreamUrl.searchParams.set('q', q);
upstreamUrl.searchParams.set('limit', String(limit));

const upstreamRes = await fetch(upstreamUrl, {
  headers: { 'X-Api-Key': runtimeConfig.GIPHY_API_KEY },
});

if (!upstreamRes.ok) {
  <span class="tok-comment">// KHÔNG chuyển nguyên body lỗi từ upstream ra trình duyệt — có thể chứa khoá hoặc stack trace!</span>
  res.writeHead(502, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Upstream GIF provider temporarily unavailable' }));
  return;
}</code></pre>

<div class="out">=== PHASE A: NORMAL CLIENT CALLS THROUGH BACKEND PROXY (KEY STAYS SERVER-SIDE) ===
  Call 1: status=200, X-Proxy-Cache=MISS, upstreamCalls=1
  Does response leak API key? -&gt; false
  Call 2 (same query): status=200, X-Proxy-Cache=HIT, upstreamCalls=1 (saved quota!)

=== PHASE B: DEFENSE AGAINST UNAUTHENTICATED, OPEN-PROXY SSRF, ERROR LEAK &amp; ABUSE ===
  No session header -&gt; HTTP 401 ({"error":"Authentication required"})
  Open-proxy attempt (?url=...) -&gt; HTTP 400 ({"error":"Arbitrary upstream URL is not allowed"})
  Upstream 500 error sanitized -&gt; HTTP 502 ({"error":"Upstream GIF provider temporarily unavailable"}), leaks key? false
  6th request from student_01 (limit=5) -&gt; HTTP 429 ({"error":"Rate limit exceeded"})

=== PHASE C: ZERO-REBUILD KEY ROTATION (V1 REVOKED -&gt; V2 ACTIVE) ===
  Direct browser call with baked V1 key after rotation -&gt; HTTP 403 (OUTAGE until rebuild!)
  Backend proxy with runtime V2 key (0 frontend rebuild) -&gt; HTTP 200 (OK!)</div>

<p>Nhìn kỹ Pha C trong output thật: ngay khi nhà cung cấp bên thứ ba thu hồi khoá <code>V1</code> và kích hoạt <code>V2</code>, trình duyệt gọi trực tiếp bằng khoá đóng cứng trong <code>NEXT_PUBLIC_*</code> dính lỗi <code>403</code> lập tức (chết tính năng cho tới khi build + deploy lại frontend và chờ bộ nhớ đệm trình duyệt hết hạn!). Còn với proxy backend, đổi biến môi trường lúc chạy và khởi động lại container backend là trả <code>200 OK</code> ngay trong vài giây, không đụng tới một dòng frontend nào.</p>

<div class="callout warn"><strong>Lưu ý về header giả lập <code>X-Demo-User</code> trong demo:</strong> <code>X-Demo-User</code> trong script chạy cục bộ này chỉ là đồ giả thay cho phiên đăng nhập thật — ngoài thực tế client tự đặt và giả mạo được bất kỳ giá trị nào (làm luôn cả rate limit theo <code>callerId</code> bị giả theo). Trên production, TUYỆT ĐỐI không tin header do client gửi lên: phải dùng cookie phiên <code>HttpOnly</code> hoặc token đã kiểm chữ ký phía server (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Bài 4.2</a> / <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Bài 4.3</a>), lấy <code>userId</code> từ phiên đã xác thực đó, và rate limit theo user/IP dựa trên chính nguồn tin cậy này.</div>

<div class="callout danger"><strong>Quy trình ứng cứu khẩn cấp — khi khoá ĐÃ lộ lên bundle trình duyệt:</strong> chỉ xoá khoá khỏi code rồi deploy bản sạch là CHƯA ĐỦ, vì tệp <code>.js</code> cũ vẫn còn nằm trong CDN, cache trình duyệt của người dùng và có thể đã bị lưu vào các kho archive hay bộ nhớ đệm bên ngoài. Hãy xử lý theo đúng tư duy ứng cứu sự cố lộ bí mật lên Git (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a>):
  <ol>
    <li><strong>Revoke/rotate ngay ở nhà cung cấp trước tiên:</strong> thu hồi khoá đã lộ trên trang quản trị nhà cung cấp (OpenAI, Stripe, AWS, SendGrid…) và tạo khoá mới ngay lập tức — đừng chờ build lại frontend xong mới thu hồi.</li>
    <li><strong>Xem nhật ký sử dụng (usage &amp; billing log):</strong> kiểm tra lịch sử gọi API, địa chỉ IP và chi phí bất thường từ thời điểm bản build lỗi lên mạng để biết khoá có bị khai thác chưa.</li>
    <li><strong>Build lại và deploy bản sạch không có khoá:</strong> chuyển lời gọi qua proxy backend dùng biến môi trường runtime, rồi phát hành bản build mới hoàn toàn sạch bí mật.</li>
    <li><strong>Xoá sạch cache CDN (purge CDN):</strong> làm rỗng bộ nhớ đệm trên CDN (Cloudflare, CloudFront, Vercel…) để không còn trả tệp <code>.js</code> cũ chứa khoá lộ cho khách truy cập.</li>
    <li><strong>Coi khoá cũ là đã mất vĩnh viễn:</strong> tuyệt đối không bật lại hay dùng lại cho staging/dev; một khi bí mật đã lọt xuống bundle công khai thì coi như đã bị sao chép mãi mãi.</li>
  </ol>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sửa lỗi lộ khoá frontend bằng cách viết một "Open Proxy" đa năng (<code>GET /api/proxy?url=https://...</code>)!</strong> Nhiều bạn ngại viết mỗi API một route proxy nên gom lại thành một route duy nhất gọi thẳng <code>fetch(req.query.url)</code> kèm header chứa khoá API. Chúc mừng: bạn vừa đổi lỗi lộ khoá thành lỗ hổng <strong>SSRF (Server-Side Request Forgery — giả mạo yêu cầu phía máy chủ)</strong> cực nặng (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>) — kẻ tấn công truyền <code>?url=http://169.254.169.254/latest/meta-data/</code> để đọc dữ liệu cloud, chọc vào Redis/PostgreSQL nội bộ, HOẶC trỏ <code>?url=</code> về chính server của hắn để hứng trọn header <code>X-Api-Key</code> bạn tự tay đính kèm! Luôn gắn cứng tên miền và đường dẫn đích ở phía server.</p></div>

<h3>4. Những đường rò âm thầm khác ra trình duyệt: SSR/RSC props, Source Maps và "khoá công khai" thiếu ràng buộc</h3>
<p>Ngay cả khi bạn không tạo một biến <code>NEXT_PUBLIC_*</code> bí mật nào, vẫn còn 3 đường rò âm thầm khác thường xuyên tuồn dữ liệu nhạy cảm xuống trình duyệt.</p>

<h4>4a. Lộ trường CSDL qua Next.js SSR (<code>__NEXT_DATA__</code>) và React Server Components (RSC)</h4>
<p>Trong Next.js Pages Router (<code>getServerSideProps</code>), toàn bộ props bạn trả về đều được tuần tự hoá (<em>serialize</em>) thành JSON nằm gọn trong thẻ <code>&lt;script id="__NEXT_DATA__"&gt;</code> của HTML. Trong Next.js App Router, mọi props truyền từ <strong>Server Component</strong> xuống một <code>'use client'</code> component đều bị tuần tự hoá vào gói <strong>RSC Flight payload</strong> gửi qua HTTP. Sinh viên làm đồ án SWP391 rất hay truy vấn Prisma (<code>const user = await prisma.user.findUnique(...)</code>) rồi ném nguyên đối tượng <code>user</code> vào <code>&lt;ProfileCard user={user} /&gt;</code> — cứ nghĩ "thẻ giao diện chỉ in mỗi <code>user.displayName</code> nên <code>passwordHash</code> với <code>resetToken</code> đâu có lộ!". Sai hoàn toàn: toàn bộ đối tượng đã bị gửi xuống trình duyệt như Demo 1 vừa chứng minh.</p>
<ul>
  <li><strong>Cách chặn 1 — Prisma <code>select</code> tường minh + Public DTO:</strong> chỉ lấy đúng cột cần hiển thị (<code>select: { id: true, displayName: true, avatarUrl: true }</code>) và đi qua hàm lọc DTO danh sách trắng trước khi vượt ranh giới server → client.</li>
  <li><strong>Cách chặn 2 — <code>import 'server-only'</code>:</strong> thêm gói đánh dấu chính thức <code>server-only</code> lên dòng đầu của mọi tệp đọc bí mật hoặc gọi CSDL (vd <code>lib/giphy-client.ts</code>). Nếu đồng đội lỡ tay <code>import</code> tệp đó vào một component có <code>'use client'</code>, Next.js báo lỗi ngắt build ngay lập tức thay vì âm thầm đóng gói mã server xuống trình duyệt!</li>
</ul>

<h4>4b. Source Map công khai trên production (<code>*.js.map</code>)</h4>
<p>Khi TypeScript/JSX được nén (<em>minify</em>) thành JavaScript gọn nhẹ, tệp <strong>source map</strong> (<code>*.js.map</code>) lưu bản đồ đối chiếu ngược về tên tệp gốc, số dòng gốc và thường chứa nguyên văn mã gốc trong trường <code>sourcesContent</code> để đọc stack trace dễ hơn. Mặc định Next.js đặt <code>productionBrowserSourceMaps: false</code>, nhưng nhiều bạn bật sang <code>true</code> lúc dò lỗi trên production rồi quên tắt. Để tệp <code>*.js.map</code> tải công khai tức là tặng không cho kẻ xấu toàn bộ mã nguồn TypeScript sạch đẹp, ghi chú nội bộ và danh sách API ẩn. Chuẩn công ty: tải tệp <code>.map</code> riêng tư lên hệ thống theo dõi lỗi (như Sentry hoặc Datadog) ngay trong bước CI rồi xoá sạch mọi tệp <code>*.map</code> trước khi đưa lên CDN hay container. <strong>Lưu ý quan trọng:</strong> tắt source map chỉ giấu mã nguồn gốc, KHÔNG giấu bí mật đã bị inline trong tệp <code>.js</code> sau khi nén — chuỗi khoá vẫn nằm nguyên vẹn để đọc bằng DevTools hay <code>grep</code>. Vì vậy vẫn phải gỡ mọi bí mật khỏi phía client.</p>

<h4>4c. "Khoá công khai" phía trình duyệt vs. khoá bí mật — phân biệt cho rạch ròi!</h4>
<p>Không phải khoá nào xuất hiện trong bundle frontend cũng là lỗi. Một số SDK (như Stripe Elements, Google Maps JS SDK, Firebase Web SDK, Supabase client) được <em>thiết kế có chủ đích</em> để chạy trên trình duyệt bằng một <strong>publishable key / mã định danh công khai</strong>. Tai hoạ chỉ xảy ra khi lập trình viên dán nhầm khoá bí mật vào chỗ khoá công khai — hoặc dùng khoá công khai mà quên bật lớp ràng buộc bắt buộc trên máy chủ:</p>
<table>
  <thead>
    <tr>
      <th>Dịch vụ</th>
      <th>Được phép gửi xuống trình duyệt?</th>
      <th>TUYỆT ĐỐI không gửi xuống</th>
      <th>Rào chắn bắt buộc đi kèm cho khoá phía khách</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Stripe</strong></td>
      <td>Publishable key (<code>pk_live_*</code> / <code>pk_test_*</code>)</td>
      <td>Secret key (<code>sk_live_*</code>) &amp; Webhook secret (<code>whsec_*</code>)</td>
      <td><code>pk_*</code> chỉ mã hoá thẻ thành token; trừ tiền, hoàn tiền hay xem khách hàng bắt buộc dùng <code>sk_*</code> ở backend</td>
    </tr>
    <tr>
      <td><strong>Google Maps / Mapbox</strong></td>
      <td>Khoá Maps JS cho trình duyệt</td>
      <td>Khoá server geocoding/billing không giới hạn</td>
      <td>Khoá chặt theo <strong>HTTP Referer</strong> đúng tên miền (<code>https://tenmien.com/*</code>), giới hạn API được phép gọi, đặt trần hạn mức ngày + cảnh báo hoá đơn</td>
    </tr>
    <tr>
      <td><strong>Firebase / Supabase</strong></td>
      <td>Firebase Web <code>apiKey</code> / Supabase <code>anon</code> key</td>
      <td>Tệp JSON tài khoản Firebase Admin / Supabase <code>service_role</code> key</td>
      <td>Coi khoá client chỉ như mã định danh dự án; bắt buộc viết chặt <strong>Firestore Security Rules</strong> hoặc PostgreSQL <strong>Row-Level Security (RLS)</strong> trên máy chủ</td>
    </tr>
    <tr>
      <td><strong>GIPHY</strong></td>
      <td>Khoá <code>api_key</code> công khai có giới hạn tần suất (tài liệu GIPHY cho phép)</td>
      <td>Khoá beta cũ đã thu hồi hoặc khoá dùng chung hạn mức thiếu kiểm soát</td>
      <td>Khoá được thiết kế dùng phía client nhưng có hạn mức. Trong dự án này vẫn đưa qua proxy backend để cache kết quả, rate limit theo người dùng và xoay khoá không cần rebuild</td>
    </tr>
    <tr>
      <td><strong>OpenAI / Anthropic / SendGrid / AWS</strong></td>
      <td><strong>KHÔNG CÓ</strong> — không tồn tại khoá an toàn cho trình duyệt</td>
      <td>Toàn bộ API key &amp; access key</td>
      <td>LUÔN đi qua proxy backend có xác thực và giới hạn tần suất</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Tài liệu Firebase ghi Web <code>apiKey</code> để công khai trong frontend được, vậy dữ liệu của mình cũng an toàn!"</strong> Firebase Web <code>apiKey</code> (và Supabase <code>anon</code> key) chỉ cho máy chủ biết trình duyệt đang kết nối tới <em>dự án nào</em> — nó KHÔNG phải bí mật và KHÔNG tự bảo vệ dữ liệu. Nếu bạn để luật Firestore là <code>allow read, write: if true;</code> hoặc quên bật PostgreSQL RLS trên bảng Supabase, bất kỳ ai chép khoá công khai từ Chrome DevTools đều có thể đọc, sửa hoặc xoá sạch toàn bộ cơ sở dữ liệu của bạn.</p></div>

<h3>5. Mẫu thực chiến: Next.js App Router + Express Proxy — và Bên Spring Boot (Java)</h3>
<p>Dưới đây là hai mẫu chuẩn đi làm cho thấy các lớp bảo vệ từ Demo 1 và Demo 2 được viết ra sao trên framework thật <em>(đoạn này không chạy trong bài; cùng hành vi với Demo 1 và Demo 2 ở trên)</em>.</p>

<h4>Next.js App Router (<code>server-only</code> + <code>next.config.mjs</code>) &amp; Express Proxy (<code>gifs.routes.ts</code>)</h4>
<pre><code class="language-javascript"><span class="tok-comment">// --- next.config.mjs: không bao giờ phát hành source map công khai trên production ---</span>
const nextConfig = {
  productionBrowserSourceMaps: false,
};
export default nextConfig;

<span class="tok-comment">// --- src/lib/server-user.ts: chặn lỗi import nhầm vào 'use client' ngay lúc build ---</span>
import 'server-only';

export async function getPublicProfile(prisma, userId) {
  const row = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, displayName: true, avatarUrl: true }, <span class="tok-comment">// danh sách trắng rõ ràng!</span>
  });
  return row ? Object.freeze(row) : null;
}

<span class="tok-comment">// --- Backend Express: src/routes/gifs.routes.ts (theo đúng mẫu sửa sự cố 02/07/2026) ---</span>
import { Router } from 'express';
export const gifsRouter = Router();

gifsRouter.get('/search', requireAuth, gifsRateLimiter, async (req, res) =&gt; {
  const q = String(req.query.q ?? '').trim();
  const limit = Number(req.query.limit ?? 12);
  if (!q || q.length &gt; 40 || !Number.isInteger(limit) || limit &lt; 1 || limit &gt; 25) {
    return res.status(400).json({ error: 'Invalid search query' });
  }
  const cacheKey = &#96;gifs:&#36;{q.toLowerCase()}:&#36;{limit}&#96;;
  try {
    const cached = await redis.get(cacheKey);
    if (cached) return res.type('application/json').send(cached);

    <span class="tok-comment">// Tên miền đích cố định + khoá runtime ở server + timeout 5 giây</span>
    const url = new URL('https://api.giphy.com/v1/gifs/search');
    url.searchParams.set('api_key', process.env.GIPHY_API_KEY);
    url.searchParams.set('q', q);
    url.searchParams.set('limit', String(limit));

    const upstream = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!upstream.ok) {
      return res.status(502).json({ error: 'GIF service temporarily unavailable' });
    }
    const json = await upstream.json();
    const payload = JSON.stringify({
      items: (json.data ?? []).map((g) =&gt; ({ id: g.id, title: g.title, url: g.images?.fixed_height?.url })),
    });
    await redis.set(cacheKey, payload, 'EX', 300); <span class="tok-comment">// lưu cache 5 phút</span>
    return res.type('application/json').send(payload);
  } catch {
    <span class="tok-comment">// Bắt TimeoutError / lỗi mạng (bắt buộc trên Express 4 vì rejection trong async không tự chuyển sang error handler)</span>
    return res.status(502).json({ error: 'GIF service temporarily unavailable' });
  }
});</code></pre>

<p><strong>Giải thích cú pháp ngay tại chỗ:</strong> <code>AbortSignal.timeout(5000)</code> (có sẵn trong Node.js hiện đại) tự động ngắt lời gọi <code>fetch</code> bằng <code>TimeoutError</code> nếu GIPHY treo quá 5 giây, tránh làm tắc nghẽn server. Đừng bỏ quên khối <code>try/catch</code> bao ngoài: với <strong>Express 4</strong>, lỗi promise (rejection) bên trong hàm <code>async</code> KHÔNG được tự động bắt (chỉ Express 5 mới tự chuyển sang error handler), nên thiếu <code>try/catch</code> (hoặc wrapper async) sẽ khiến request bị treo và dễ dính <em>unhandled rejection</em>. Còn <code>import 'server-only'</code> sẽ khiến quá trình biên dịch Next.js báo lỗi ngay nếu bất kỳ tệp <code>'use client'</code> nào cố gắng nhập mô-đun này.</p>

<h4>Bên Spring Boot (Java): Proxy bằng <code>RestClient</code> + DTO bất biến bằng Java <code>record</code></h4>
<p>Khi frontend React/Next.js gọi về backend <strong>Spring Boot 3</strong>, quy tắc ranh giới y hệt: tuyệt đối không trả thẳng JPA <code>@Entity</code> ra JSON (rất dễ lộ <code>passwordHash</code> hoặc vướng lỗi lazy-loading) và giữ khoá bên thứ ba trong cấu hình runtime phía server (<code>GIPHY_API_KEY</code> → <code>giphy.api-key</code>):</p>

<pre><code class="language-java"><span class="tok-comment">// Mẫu minh hoạ Spring Boot 3 (đoạn này không chạy trong bài; cùng hành vi với Demo 2 ở trên)</span>
<span class="tok-comment">// application.yml: giphy.api-key: &#36;{GIPHY_API_KEY}  (không viết giá trị mặc định cứng!)</span>
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

<span class="tok-comment">// Java record = lớp DTO bất biến chỉ chứa đúng các trường công khai cho trình duyệt</span>
public record GifItemDto(String id, String title, String url) {}

@RestController
@RequestMapping("/api/v1/gifs")
@Validated <span class="tok-comment">// Ném ConstraintViolationException; cần @RestControllerAdvice để đổi sang HTTP 400</span>
public class GifProxyController {
    private final RestClient restClient;
    private final String giphyApiKey;

    public GifProxyController(
            RestClient.Builder builder,
            @Value("&#36;{giphy.api-key}") String giphyApiKey) {
        this.restClient = builder.baseUrl("https://api.giphy.com").build();
        this.giphyApiKey = giphyApiKey;
    }

    @GetMapping("/search")
    @Cacheable(cacheNames = "gifSearch", key = "#q.toLowerCase() + ':' + #limit")
    public List&lt;GifItemDto&gt; search(
            @RequestParam @NotBlank @Size(max = 40) String q,
            @RequestParam(defaultValue = "12") @Min(1) @Max(25) int limit) {
        <span class="tok-comment">// Tên miền đích khoá cứng; khoá ở yên trên JVM; ánh xạ sang GifItemDto trước khi trả</span>
        var response = restClient.get()
                .uri(uri -&gt; uri.path("/v1/gifs/search")
                        .queryParam("api_key", giphyApiKey)
                        .queryParam("q", q)
                        .queryParam("limit", limit)
                        .build())
                .retrieve()
                .body(GiphyRawResponse.class);
        return response.data().stream()
                .map(g -&gt; new GifItemDto(g.id(), g.title(), g.safeUrl()))
                .toList();
    }
}</code></pre>

<p><strong>Giải thích cú pháp Java ngay tại chỗ:</strong> <code>public record GifItemDto(String id, String title, String url) {}</code> (Java 16+) tạo ra một lớp chứa dữ liệu bất biến siêu gọn — tự sinh constructor, getter và tuần tự hoá JSON qua Jackson, nhờ đó không bao giờ vô tình lọt thêm cột mật từ Entity. Chú thích <code>@Value("&#36;{giphy.api-key}")</code> tiêm giá trị cấu hình runtime ở server. Lưu ý một điểm hay vấp ở Spring MVC: đặt <code>@Validated</code> ở cấp lớp trên <code>@RequestParam</code> (<code>@Size</code>/<code>@Min</code>/<code>@Max</code>) sẽ ném <code>ConstraintViolationException</code> — và mặc định Spring trả HTTP <code>500</code> chứ không phải <code>400</code>, nên cần thêm <code>@ExceptionHandler</code> / <code>@RestControllerAdvice</code> để đổi sang <code>400</code> (hoặc trên Spring Boot 3.2+ / Spring 6.1+, bỏ <code>@Validated</code> cấp lớp để dùng method validation mặc định, hay gói tham số vào DTO kèm <code>@Valid</code> thì Spring tự trả <code>400</code>).</p>

<h3>6. Quét tự động trong CI &amp; phát hiện sớm trước khi deploy</h3>
<p>Mắt người review code rất dễ bỏ sót một biến <code>NEXT_PUBLIC_</code> thêm vội hoặc một chuỗi Base64 che mắt. Các đội ngũ chuyên nghiệp luôn chạy kiểm tra tự động ngay trên <strong>tạo phẩm đã build thật</strong> (<code>.next/static/</code>, <code>dist/</code>, HTML đã render) trong CI trước khi deploy:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kiểm duyệt tên biến client</span><span class="lz-d">Chặn mọi biến <code>NEXT_PUBLIC_*</code> hoặc <code>VITE_*</code> có tên chứa <code>SECRET</code>, <code>TOKEN</code>, <code>API_KEY</code>, <code>DATABASE_URL</code>, <code>SERVICE_ROLE</code> — và kiểm cả tiền tố giá trị của khoá công khai (vd Stripe phải bắt đầu bằng <code>pk_</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Quét tệp JS &amp; HTML sau build</span><span class="lz-d">Chạy <code>gitleaks dir .next/static</code> (hoặc script CI tự viết) ngay sau <code>npm run build</code> để bắt khoá chữ rõ, chuỗi Base64 trong <code>atob(...)</code> và trường CSDL nội bộ trong HTML SSR.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Khẳng định không có source map công khai</span><span class="lz-d">Kiểm tra không có tệp <code>*.js.map</code> nào trong thư mục tĩnh công khai (hoặc kiểm <code>curl -I https://staging/.../main.js.map</code> trả <code>404</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Soi tay bằng DevTools trước khi ra mắt</span><span class="lz-d">Trước khi phát hành tính năng gọi API bên thứ ba mới, mở Chrome DevTools → thẻ <strong>Network</strong> + bấm <code>Ctrl+Shift+F</code> ở thẻ <strong>Sources</strong> tìm tên nhà cung cấp và tiền tố khoá.</span></div>
</div>

<p><strong>Chạy thử bộ quét CI cục bộ ngay trên máy.</strong> Script <code>chay/sec-7-4-frontend/03-quet-bundle-va-dto-guard.mjs</code> cài đặt 5 luật tự động từ <code>FE-001</code> đến <code>FE-005</code> với logic rõ ràng:</p>
<ul>
  <li><strong><code>FE-001</code> (Kiểm duyệt tên biến &amp; tiền tố giá trị trước khi build):</strong> duyệt mọi biến có tiền tố công khai (<code>NEXT_PUBLIC_*</code>, <code>VITE_*</code>, <code>REACT_APP_*</code>, <code>NUXT_PUBLIC_*</code>). Nếu tên biến nằm trong danh sách trắng khoá công khai (<code>ALLOWED_PUBLISHABLE_VARS</code>, vd <code>NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code>), bộ quét kiểm tiếp <em>giá trị</em> có bắt đầu bằng tiền tố an toàn <code>pk_test_</code>/<code>pk_live_</code> không — nhờ đó bắt ngay lỗi dán nhầm <code>sk_live_...</code> vào biến vốn được phép! Còn với mọi biến public khác, nếu <em>tên biến</em> khớp regex nguy hiểm (<code>DANGEROUS_VAR_NAME_RE</code>: <code>SECRET</code>, <code>API_KEY</code>, <code>DATABASE_URL</code>, <code>SERVICE_ROLE</code>…) thì báo <code>CRITICAL</code> ngay lập tức.</li>
  <li><strong><code>FE-002</code> (Quét khoá chữ rõ trong bundle):</strong> đối chiếu toàn bộ tệp <code>.js</code>/<code>.html</code> đã build với tập chữ ký khoá (<code>sk_live_</code>, <code>sk-proj-</code>, <code>ghp_</code>, <code>AKIA...</code>, <code>giphy_live_</code>).</li>
  <li><strong><code>FE-003</code> (Giải mã Base64 bắt khoá "giả vờ giấu"):</strong> tìm các lời gọi <code>atob("...")</code> trong bundle JS, giải mã Base64 rồi quét lại bằng đúng bộ chữ ký khoá ở <code>FE-002</code>.</li>
  <li><strong><code>FE-004</code> (Quét trường CSDL cấm trong HTML hydration):</strong> kiểm tra tệp HTML xuất ra có chứa các trường chỉ thuộc máy chủ như <code>"passwordHash":</code>, <code>"resetToken":</code> hay <code>"twoFactorSecret":</code> không.</li>
  <li><strong><code>FE-005</code> (Chốt chặn DTO danh sách trắng):</strong> hàm <code>projectPublicDto</code> chỉ sao chép đúng các trường được liệt kê rồi đóng băng bằng <code>Object.freeze(out)</code>, đảm bảo dù sau này CSDL thêm cột bí mật mới cũng không lọt sang trình duyệt.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node chay/sec-7-4-frontend/03-quet-bundle-va-dto-guard.mjs</span>
<span class="tok-comment">// Trích đoạn: FE-001 kiểm tiền tố pk_ cho khoá publishable VÀ chặn tên biến public khớp regex nguy hiểm</span>
const PUBLIC_ENV_PREFIX_RE = /^(NEXT_PUBLIC_|VITE_|REACT_APP_|NUXT_PUBLIC_)/;
const DANGEROUS_VAR_NAME_RE = /(SECRET|PRIVATE|PASSWORD|PASSWD|DATABASE_URL|SERVICE_ROLE|API_KEY|ACCESS_KEY|AUTH_TOKEN|WEBHOOK_SECRET|SIGNING_KEY)/i;

const ALLOWED_PUBLISHABLE_VARS = {
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: /^pk_(test|live)_[A-Za-z0-9]+$/,
  VITE_STRIPE_PUBLISHABLE_KEY: /^pk_(test|live)_[A-Za-z0-9]+$/,
};

export function auditClientEnvNames(envObj) {
  const findings = [];
  for (const [key, rawVal] of Object.entries(envObj)) {
    if (!PUBLIC_ENV_PREFIX_RE.test(key)) continue;
    const val = String(rawVal ?? '');
    if (Object.hasOwn(ALLOWED_PUBLISHABLE_VARS, key)) {
      if (!ALLOWED_PUBLISHABLE_VARS[key].test(val)) findings.push({ id: 'FE-001', target: key });
      continue;
    }
    if (DANGEROUS_VAR_NAME_RE.test(key)) findings.push({ id: 'FE-001', target: key });
  }
  return findings;
}

export function projectPublicDto(record, allowedFields) {
  const out = {};
  for (const field of allowedFields) {
    if (Object.hasOwn(record, field)) out[field] = record[field];
  }
  return Object.freeze(out);
}</code></pre>

<div class="out">=== PHASE A: AUDIT VULNERABLE FRONTEND ENV &amp; BUILT BUNDLE ===
  Env schema findings: 4
    [FE-001][CRITICAL] NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY -&gt; NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY value does not match expected publishable key prefix (possible secret key pasted by mistake!)
    [FE-001][CRITICAL] NEXT_PUBLIC_OPENAI_API_KEY -&gt; Public browser prefix on secret-like variable "NEXT_PUBLIC_OPENAI_API_KEY" will bake it into client JS
    [FE-001][CRITICAL] VITE_DATABASE_URL -&gt; Public browser prefix on secret-like variable "VITE_DATABASE_URL" will bake it into client JS
    [FE-001][CRITICAL] NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY -&gt; Public browser prefix on secret-like variable "NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY" will bake it into client JS
  Built bundle findings: 4
    [FE-002][CRITICAL] .next/static/chunks/main.js -&gt; GIPHY live key found in shipped artifact (giphy_live_F...)
    [FE-003][CRITICAL] .next/static/chunks/main.js -&gt; Base64-obfuscated Stripe secret key decoded from atob(...) in shipped bundle
    [FE-004][HIGH] .next/server/pages/profile.html -&gt; Forbidden server-only DB field "passwordHash" serialized into browser payload
    [FE-004][HIGH] .next/server/pages/profile.html -&gt; Forbidden server-only DB field "resetToken" serialized into browser payload

=== PHASE B: AUDIT HARDENED FRONTEND ENV &amp; BUILT BUNDLE ===
  Env schema findings: 0 (PASS)
  Built bundle findings: 0 (PASS)

=== PHASE C: STRICT PUBLIC DTO PROJECTION ===
  Serialized DTO sent to Client Component: {"id":"usr_1042","displayName":"Minh Cuong"}</div>

<p>Để ý phát hiện đầu tiên ở Pha A: dù <code>NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code> vốn được phép xuất hiện ở frontend, ai đó đã lỡ tay dán nhầm <code>sk_live_...</code> (khoá BÍ MẬT!) vào biến này — và luật <code>FE-001</code> đã bắt sống ngay trước khi build!</p>

<h3>7. Góc kẻ xấu: sự cố thực tế và biến thể nâng cao phỏng vấn hay hỏi</h3>
<p>Kẻ tấn công thực tế không ngồi đoán khoá frontend bằng tay — chúng chạy script tự động tải toàn bộ tệp <code>.js</code>, trang HTML và tệp <code>.js.map</code> trên hàng loạt website công khai để gom khoá API giá trị cao và dữ liệu ẩn. Bốn ví dụ có dẫn chứng sau (gồm cả sự cố cụ thể lẫn báo cáo quét tổng quan quy mô ngành) cho thấy ranh giới này không thể nhân nhượng:</p>
<ul>
  <li><strong>Sở Giáo dục bang Missouri — DESE (tháng 10/2021; nguồn: báo <em>St. Louis Post-Dispatch</em>):</strong> một ứng dụng web công khai tra cứu chứng chỉ giáo viên của bang Missouri đã gửi thẳng số An sinh xã hội (SSN) của giáo viên vào mã nguồn HTML trả về trình duyệt, chỉ ẩn khỏi giao diện hiển thị và mã hoá Base64. Một phóng viên chỉ cần dùng tính năng "View Source" bình thường của trình duyệt là phát hiện ra, buộc cơ quan này phải tạm tắt trang web để vá lỗ hổng lộ dữ liệu. <strong>Bài học:</strong> ẩn trên giao diện hay mã hoá trước khi gửi xuống trình duyệt KHÔNG phải bảo mật — bất cứ gì có trong gói HTML/JSON đều đã bị tiết lộ.</li>
  <li><strong>Cơ sở dữ liệu Firebase mở toang từ cấu hình client (báo cáo khảo sát tổng quan quy mô ngành, không phải một vụ đơn lẻ — Appthority 06/2018 &amp; Check Point Research 03/2022):</strong> tháng 06/2018, Appthority quét <strong>28.502</strong> ứng dụng di động kết nối Firebase và phát hiện <strong>3.046 ứng dụng</strong> (2.446 Android và 600 iOS) để lộ hơn <strong>100 triệu bản ghi</strong> (113 GB) trên hơn 2.300 cơ sở dữ liệu không khoá quyền. Tới tháng 03/2022, Check Point Research vẫn tiếp tục ghi nhận <strong>2.113</strong> ứng dụng di động (~5% số ứng dụng dùng Firebase được quét) để mở toang backend do lập trình viên bỏ quên Security Rules phía máy chủ. <strong>Bài học:</strong> mã định danh phía client luôn công khai; phân quyền bắt buộc phải đứng ở máy chủ.</li>
  <li><strong>Khoá API còn sống bị cào từ HTML &amp; bundle JS công khai (báo cáo quét tổng quan — Truffle Security trên Common Crawl, tháng 02/2025):</strong> nhóm nghiên cứu dùng TruffleHog quét kho lưu trữ web công khai Common Crawl tháng 12/2024 (2,67 tỷ trang web) và phát hiện <strong>11.908 bí mật đang còn hiệu lực</strong> thuộc 219 loại thông tin xác thực — gồm cả khoá AWS, token Slack và gần 1.500 khoá API Mailchimp — bị gắn cứng ngay trong mã HTML và JavaScript phía client (thậm chí bị hút luôn vào tập dữ liệu huấn luyện AI công khai). <strong>Bài học:</strong> bí mật gửi xuống trình duyệt bị bot thu hoạch tự động ở quy mô toàn mạng và tồn tại lâu dài ngoài tầm kiểm soát của bạn.</li>
  <li><strong>Sự cố dự án sinh viên thật chạy production (02/07/2026):</strong> ngay cả với dịch vụ cho phép khoá phía client như GIPHY, việc đóng cứng <code>NEXT_PUBLIC_GIPHY_API_KEY</code> lúc build và lùi về khoá beta đã bị thu hồi khi thiếu biến môi trường lúc build đã gây sập tính năng với HTTP <code>403</code> — chỉ xử lý dứt điểm khi đưa lời gọi qua proxy backend (<code>/api/v1/gifs</code>) có cache và xoay khoá runtime.</li>
</ul>

<p><strong>Ba biến thể nâng cao mà phỏng vấn viên cấp cao rất thích hỏi:</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">React Server Actions &amp; vô tình đóng gói biến bao đóng (closure)</div><div class="lz-nsub">Trong Next.js App Router, nếu một Server Component viết hàm inline <code>'use server'</code> và tham chiếu tới một biến ngoài hàm (như nguyên bản ghi <code>user</code> hay cấu hình mật), Next.js phải mã hoá các tham số bao đóng đó rồi gửi đi-về qua trình duyệt. Hãy truy vấn dữ liệu nhạy cảm ngay bên trong thân Server Action thay vì bắt biến từ phạm vi ngoài, và luôn dùng DTO chặt.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mẫu BFF Token Handler cho ứng dụng SPA dùng OAuth</div><div class="lz-nsub">Thay vì lưu <code>access_token</code> và <code>refresh_token</code> OAuth trong <code>localStorage</code> của trình duyệt (nơi chỉ cần 1 lỗi XSS là mất sạch — <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Bài 4.3</a>), các ứng dụng ngân hàng và SaaS hiện đại kết thúc luồng OAuth ngay tại máy chủ BFF, cất token ở server và chỉ cấp cho trình duyệt một cookie phiên <code>HttpOnly; Secure; SameSite=Lax</code> (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Bài 4.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ảnh Docker "build 1 lần, chạy mọi môi trường" với Next.js</div><div class="lz-nsub">Vì giá trị <code>NEXT_PUBLIC_*</code> bị dán cứng lúc <code>docker build</code>, dùng nó cho URL khác nhau giữa staging và production buộc bạn phải build ảnh riêng cho từng môi trường. Đọc cấu hình động từ Server Component hoặc gọi API cùng nguồn (same-origin <code>/api/*</code>) giúp giữ trọn nguyên tắc một ảnh Docker bất biến (<a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Bài 7.3</a>) chạy mượt ở mọi môi trường.</div></div></div>
</div>

<h3>8. Khoá chặt bằng bộ test hồi quy tự động</h3>
<p>Bản vá bảo mật chỉ bền vững qua nhiều lần sửa code của nhóm khi có test tự động canh gác. Script <code>chay/sec-7-4-frontend/04-test-hoi-quy-frontend-secrets.mjs</code> dùng trình chạy test có sẵn <code>node:test</code> để kiểm chứng đủ 8 lớp phòng thủ (bản lỗi vs bản vá, kiểm tên biến env, quét bundle JS/HTML, lọc DTO, proxy cache &amp; rate limit, chặn unauth/SSRF/lộ lỗi upstream, và xoay khoá không cần rebuild):</p>

<pre><code class="language-bash"><span class="tok-comment"># Chạy trọn bộ 8 ca test hồi quy cục bộ (không cần cài thêm gói npm):</span>
node --test chay/sec-7-4-frontend/04-test-hoi-quy-frontend-secrets.mjs</code></pre>

<div class="out">✔ 1. Vulnerable Next.js build leaks baked NEXT_PUBLIC keys, Base64 key, source map, and DB fields (30.447792ms)
✔ 2. Hardened Next.js build ships zero secrets, blocks source maps (404), and sends only Public DTO (11.941791ms)
✔ 3. auditClientEnvNames catches dangerous NEXT_PUBLIC_/VITE_ vars and wrong Stripe key prefix (0.480667ms)
✔ 4. scanBuiltArtifacts flags plaintext keys, atob() Base64 secrets, and private hydration fields (1.072625ms)
✔ 5. projectPublicDto strips private DB columns even when schema adds new secret fields (0.715ms)
✔ 6. Backend proxy hides API key from browser, caches repeat queries, and enforces rate limit (8.684959ms)
✔ 7. Backend proxy blocks unauthenticated callers, open-proxy ?url= SSRF, and sanitizes upstream 500 (4.843375ms)
✔ 8. Rotating runtime API key on backend proxy succeeds immediately with zero frontend rebuild (7.152084ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 163.962166</div>

<h3>9. Ở công ty làm thế nào</h3>
<p>Khi review Pull Request frontend hoặc full-stack ở đồ án nhóm hay lúc đi thực tập OJT, hãy đối chiếu ngay <strong>7 cách vá chưa đủ hay gặp</strong> với <strong>chuẩn làm đúng trên production</strong>:</p>
<table>
  <thead>
    <tr>
      <th>Cách làm CHƯA ĐỦ (hiểu nhầm phổ biến)</th>
      <th>Cách làm ĐÚNG trên production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Đặt <code>OPENAI_API_KEY</code> vào <code>.env.local</code> với tiền tố <code>NEXT_PUBLIC_</code> (dù không đẩy lên Git)</td>
      <td>Xoá hẳn tiền tố <code>NEXT_PUBLIC_</code>; giữ khoá ở runtime env trên server / Secret Manager và gọi qua proxy backend</td>
    </tr>
    <tr>
      <td>Mã hoá khoá API bằng Base64 (<code>atob</code>), XOR hoặc làm rối mã JS</td>
      <td>Không gửi khoá bí mật xuống trình duyệt dưới bất kỳ hình thức nào — thẻ Network thấy ngay giá trị sau khi giải mã</td>
    </tr>
    <tr>
      <td>Viết route đa năng <code>/api/proxy?url=...</code> chuyển tiếp mọi URL client gửi lên</td>
      <td>Gắn cứng tên miền &amp; đường dẫn đích cho từng tính năng, validate tham số chặt, bắt buộc auth + rate limit + timeout</td>
    </tr>
    <tr>
      <td>Truyền nguyên đối tượng Prisma/JPA <code>user</code> xuống Client Component rồi "chỉ hiển thị mỗi <code>name</code>"</td>
      <td>Chọn tường minh từng cột an toàn trong truy vấn CSDL và ánh xạ qua Public DTO danh sách trắng (<code>toPublicUserDto</code> / Java <code>record</code>)</td>
    </tr>
    <tr>
      <td>Bật <code>productionBrowserSourceMaps: true</code> để dễ xem lỗi trên production</td>
      <td>Giữ source map công khai ở trạng thái tắt (<code>false</code>); tải map riêng tư lên Sentry/Datadog trong CI rồi xoá tệp <code>.map</code> khỏi bản phát hành</td>
    </tr>
    <tr>
      <td>Dùng khoá trình duyệt Google Maps / Firebase mà không bật ràng buộc nào</td>
      <td>Khoá Google Maps theo HTTP Referer + giới hạn API + trần hạn mức ngày; viết chặt Firestore Rules / PostgreSQL RLS trên máy chủ</td>
    </tr>
    <tr>
      <td>Trông chờ vào CORS (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Bài 5.2</a>) để bảo vệ khoá API đã lộ trên trình duyệt</td>
      <td>CORS chỉ là quy tắc của trình duyệt — kẻ xấu chép khoá rồi gọi API bằng <code>curl</code>/Python thì CORS không hề có tác dụng</td>
    </tr>
  </tbody>
</table>

<p><strong>Checklist 6 điểm review PR &amp; phát hành tại các công ty phần mềm:</strong></p>
<ol>
  <li><strong>Chốt chặn tiền tố khi review PR:</strong> đánh dấu kiểm tra mọi biến mới mang tiền tố <code>NEXT_PUBLIC_*</code>, <code>VITE_*</code>, <code>REACT_APP_*</code> bằng một câu hỏi duy nhất: <em>"Đăng giá trị này lên trang chủ công khai có 100% an toàn không?"</em></li>
  <li><strong>Khoá ranh giới bằng <code>server-only</code>:</strong> đặt <code>import 'server-only'</code> ở đầu mọi tệp đụng tới kết nối CSDL, khoá ký hoặc khoá API bên thứ ba.</li>
  <li><strong>Checklist tăng cứng proxy:</strong> mọi route proxy backend bắt buộc có xác thực (hoặc rate limit công khai rõ ràng), validate đầu vào chặt, đích đến cố định, cache khi phù hợp, timeout và làm sạch thông báo lỗi.</li>
  <li><strong>Không để Entity ORM đi thẳng ra mạng:</strong> bắt buộc dùng <code>select</code> tường minh / lớp DTO cho mọi REST controller, props Server Component và phản hồi API.</li>
  <li><strong>Quét tạo phẩm ngay trong CI:</strong> chạy kiểm tra bí mật + source map trên <code>.next/static</code> hoặc <code>dist/</code> ngay sau bước build, đánh đỏ pipeline nếu phát hiện vi phạm.</li>
  <li><strong>Diễn tập xoay khoá:</strong> đảm bảo mọi khoá API bên thứ ba đều xoay được bằng cách cập nhật cấu hình runtime + khởi động lại container trong dưới 5 phút mà không cần build lại frontend. Sẵn sàng tổng hợp toàn bộ Chương 7 vào một nhiệm vụ thực chiến? Đi tiếp sang <a href="/courses/web-security/learn?lessonSlug=sec-7-5-lab">Bài Lab 7.5</a>.</li>
</ol>

<h3>10. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Vì sao không thể để khoá OpenAI hay SendGrid vào <code>NEXT_PUBLIC_API_KEY</code> ngay cả khi tệp <code>.env</code> đã nằm trong <code>.gitignore</code>?"</strong><br><em>Gợi ý trả lời ngắn:</em> <code>.gitignore</code> chỉ ngăn tệp lên Git; lúc chạy <code>next build</code>, Next.js thay thế tĩnh mọi biến <code>NEXT_PUBLIC_*</code> thẳng vào các tệp JavaScript gửi xuống mọi trình duyệt. Bất kỳ ai cũng đọc được từ DevTools hoặc <code>curl</code> để xài chùa hạn mức trả phí, và mỗi lần xoay khoá đều phải build lại toàn bộ frontend (ngay cả với dịch vụ cho phép khoá phía client có hạn mức như GIPHY, đóng cứng vào <code>NEXT_PUBLIC_*</code> vẫn buộc phải rebuild khi đổi khoá và mất quyền cache/rate limit tập trung). Kiến trúc đúng là giữ khoá ở biến môi trường runtime phía server sau một proxy backend có xác thực, rate limit và cache.</li>
  <li><strong>"Nhưng Stripe vẫn đưa <code>pk_live_...</code> và Firebase đưa <code>apiKey</code> để đặt ở frontend mà — vậy có mâu thuẫn với nguyên tắc không gửi khoá xuống trình duyệt không?"</strong><br><em>Gợi ý trả lời ngắn:</em> Đó là mã định danh công khai / <em>publishable key</em>, KHÔNG phải bí mật — chúng được thiết kế sẵn để công khai. Chúng chỉ an toàn vì mọi quyền nhạy cảm vẫn nằm trên máy chủ: Stripe bắt buộc dùng <code>sk_live_*</code> ở backend để trừ/hoàn tiền, Google Maps phải khoá theo HTTP Referer + hạn mức ngày, còn Firebase/Supabase bắt buộc có Security Rules / PostgreSQL RLS phía máy chủ.</li>
  <li><strong>"Khi chuyển lời gọi API bên thứ ba sang một route proxy ở Express, bạn còn phải phòng những rủi ro bảo mật nào ở chính route proxy đó?"</strong><br><em>Gợi ý trả lời ngắn:</em> Bốn rủi ro chính: (1) <strong>SSRF / Open Proxy</strong> nếu nhận URL đích tự do thay vì khoá cứng tên miền &amp; đường dẫn; (2) <strong>lạm dụng hạn mức/hoá đơn</strong> nếu thiếu xác thực, rate limit theo người dùng và cache; (3) <strong>lộ khoá qua thông báo lỗi</strong> nếu chuyển thẳng body lỗi thô của upstream về trình duyệt; và (4) <strong>treo tài nguyên / DoS</strong> nếu gọi upstream mà không đặt timeout chặt.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy cả 4 script nền trên máy để chắc chắn môi trường chạy sạch:<br><code>node chay/sec-7-4-frontend/01-nextjs-bundle-va-client-leak.mjs</code><br><code>node chay/sec-7-4-frontend/02-backend-proxy-api-ben-thu-ba.mjs</code><br><code>node chay/sec-7-4-frontend/03-quet-bundle-va-dto-guard.mjs</code><br><code>node --test chay/sec-7-4-frontend/04-test-hoi-quy-frontend-secrets.mjs</code></li>
    <li>Mở tệp <code>chay/sec-7-4-frontend/03-quet-bundle-va-dto-guard.mjs</code> và tìm dòng ghi chú <code>// TODO (Bai tap Thuc hanh)</code> ngay trên hàm <code>export function detectPublicSourceMaps(filesMap)</code>.</li>
    <li>Hoàn thiện hàm <code>detectPublicSourceMaps(filesMap)</code> để duyệt từng cặp <code>[file, content]</code> trong <code>filesMap</code> và trả về mảng phát hiện dạng <code>{ id: 'FE-006', severity: 'HIGH', file, message }</code> khi gặp 1 trong 2 trường hợp: (a) tên tệp <code>file</code> kết thúc bằng <code>.js.map</code> hoặc <code>.mjs.map</code>, HOẶC (b) tệp <code>.js</code>/<code>.mjs</code> chứa dòng chỉ thị <code>//# sourceMappingURL=...</code> có đường dẫn khác rỗng (sau khi <code>trim()</code>).</li>
    <li>Mở tệp <code>chay/sec-7-4-frontend/04-test-hoi-quy-frontend-secrets.mjs</code>, import <code>detectPublicSourceMaps</code> (hoặc gọi qua <code>scanBuiltArtifacts</code>) và bổ sung <strong>Test #9</strong> bằng một đối tượng build riêng bên trong Test #9 (hoặc sao chép nông <code>{ ...SAMPLE_VULNERABLE_BUILD, '.next/static/chunks/main.js.map': '...' }</code>) — <strong>không sửa</strong> trực tiếp hằng số dùng chung <code>SAMPLE_VULNERABLE_BUILD</code> (sửa trực tiếp sẽ làm Test #4 với <code>assert.equal(bad.length, 4)</code> bị đỏ). Kiểm chứng rằng bản build chứa tệp <code>.next/static/chunks/main.js.map</code> cùng dòng <code>//# sourceMappingURL=main.js.map</code> trả ra đúng 2 phát hiện <code>FE-006</code>, còn <code>SAMPLE_HARDENED_BUILD</code> trả về 0 phát hiện <code>FE-006</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> chạy <code>node --test chay/sec-7-4-frontend/04-test-hoi-quy-frontend-secrets.mjs</code> in ra <code>ℹ tests 9</code>, <code>ℹ pass 9</code>, <code>ℹ fail 0</code>, trong đó Test #9 dùng đối tượng build riêng (hoặc bản sao chép của <code>SAMPLE_VULNERABLE_BUILD</code>) có thêm mục <code>main.js.map</code> giả và được bộ quét báo ngay <code>[FE-006][HIGH]</code> mà Test #4 vẫn xanh.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Browser Trust Boundary (Ranh giới tin cậy của trình duyệt)</span><span class="v">Lằn ranh ngăn giữa máy chủ bạn kiểm soát với trình duyệt người dùng; mọi byte vượt qua sang trình duyệt đều bị đọc và sửa được.</span></div>
  <div class="kv"><span class="k">Build-time Inlining (Thay thế tĩnh lúc build)</span><span class="v">Bước trình đóng gói thay mọi biểu thức <code>NEXT_PUBLIC_*</code> hoặc <code>VITE_*</code> thành chuỗi chữ cứng trong tệp JS biên dịch.</span></div>
  <div class="kv"><span class="k">Backend Proxy / BFF (Máy chủ trung gian cho giao diện)</span><span class="v">Route phía máy chủ đứng giữa trình duyệt và API ngoài để xác thực, cache, giới hạn tần suất và gắn khoá runtime an toàn.</span></div>
  <div class="kv"><span class="k">Publishable Key (Khoá công khai phía khách)</span><span class="v">Mã định danh cố ý công khai (như Stripe <code>pk_*</code> hay Firebase Web config), tự nó không có quyền quản trị và luôn cần luật kiểm ở server.</span></div>
  <div class="kv"><span class="k">Hydration Payload (Dữ liệu khởi tạo giao diện SSR/RSC)</span><span class="v">Khối JSON/Flight nhúng trong phản hồi SSR để React kích hoạt giao diện; truyền nguyên dòng CSDL vào đây sẽ làm lộ cột mật.</span></div>
  <div class="kv"><span class="k">Public DTO (Đối tượng truyền dữ liệu công khai)</span><span class="v">Cấu trúc danh sách trắng tường minh (vd <code>toPublicUserDto</code> hay Java <code>record</code>) đảm bảo chỉ các trường an toàn đi ra trình duyệt.</span></div>
  <div class="kv"><span class="k">Source Map (Bản đồ ánh xạ mã nguồn <code>*.js.map</code>)</span><span class="v">Tệp ánh xạ JS đã nén ngược về mã TypeScript/JSX gốc; cần tắt công khai trên production và chỉ tải riêng tư lên công cụ theo dõi lỗi.</span></div>
  <div class="kv"><span class="k">Zero-Rebuild Key Rotation (Xoay khoá không cần build lại)</span><span class="v">Đổi khoá bí mật runtime ở máy chủ bằng cách cập nhật cấu hình và khởi động lại container mà không phải biên dịch lại frontend.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mọi thứ gửi xuống trình duyệt — bundle JS, HTML, gói <code>__NEXT_DATA__</code>/RSC, JSON thẻ Network và source map — đều công khai với bất kỳ ai mở DevTools hay dùng <code>curl</code>.</li>
  <li><code>NEXT_PUBLIC_*</code>, <code>VITE_*</code>, <code>REACT_APP_*</code> bị dán cứng vào JS phía khách ngay lúc build: không bao giờ đặt bí mật ở đó, và đừng ảo tưởng Base64, làm rối mã hay ẩn nút UI có thể giấu được.</li>
  <li>Đưa mọi lời gọi API bên thứ ba phục vụ trình duyệt đi qua <strong>Proxy backend (BFF)</strong> giữ khoá ở runtime env trên server, khoá cứng URL đích (chặn SSRF open-proxy), lưu cache, giới hạn tần suất, làm sạch lỗi và xoay khoá không cần rebuild.</li>
  <li>Bịt các đường rò âm thầm bằng cách tắt source map công khai trên production, dùng <code>import 'server-only'</code> cho mô-đun chứa bí mật và lọc mọi truy vấn CSDL qua Public DTO tường minh (cả Node/Prisma lẫn Spring Boot/Java <code>record</code>).</li>
  <li>Phân biệt rõ khoá bí mật (tuyệt đối không gửi) với khoá công khai phía khách (chỉ an toàn khi đi kèm giới hạn HTTP Referer/hạn mức ngày hoặc Security Rules / RLS ở máy chủ).</li>
  <li>Tự động hoá bước kiểm tra tên biến client và quét tạo phẩm sau build ngay trong CI, khoá chặt bằng bộ test hồi quy.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Secrets Management Cheat Sheet</span><span class="lc-sub">Hướng dẫn chính thức về vòng đời bí mật, ranh giới client vs. server và quy trình xoay khoá an toàn.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Đặc tả chính thức 2025 gồm A01 Broken Access Control, A02 Security Misconfiguration và A04 Cryptographic Failures.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/798.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-798 — Use of Hard-coded Credentials</span><span class="lc-sub">Tài liệu phân loại chuẩn cho lỗi gắn cứng thông tin xác thực trong mã nguồn và tạo phẩm gửi ra máy khách.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/Security" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Security</span><span class="lc-sub">Nền tảng mô hình bảo mật trình duyệt giúp hiểu rõ trình duyệt bảo vệ được gì và không bảo vệ được gì.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/advanced/best-practice-security.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Express Security Best Practices</span><span class="lc-sub">Danh sách kiểm tra chính thức của Express cho tăng cứng route proxy, rate limit và xử lý lỗi an toàn.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-boot/reference/features/external-config.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring Boot Externalized Configuration</span><span class="lc-sub">Tài liệu chính thức hướng dẫn tiêm khoá API lúc chạy vào proxy Spring Boot mà không gắn cứng trong mã.</span></span>
</a>
<a class="link-card" href="/courses/nextjs" target="_blank" rel="noopener">
  <span class="lc-ico">▲</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Next.js — The React Framework</span><span class="lc-sub">Học sâu thêm về Server Components, Route Handlers, tuần tự hoá SSR và biến môi trường Next.js.</span></span>
</a>
<a class="link-card" href="/courses/react" target="_blank" rel="noopener">
  <span class="lc-ico">⚛️</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: React</span><span class="lc-sub">Hiểu cách component phía khách được đóng gói, hydrate và gọi API backend an toàn.</span></span>
</a>
<a class="link-card" href="/courses/api-design" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: API &amp; System Design</span><span class="lc-sub">Thiết kế endpoint BFF sạch, tầng cache, hợp đồng DTO và chiến lược rate limit.</span></span>
</a>
<a class="link-card" href="/courses/spring-boot" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Spring Boot</span><span class="lc-sub">Xây dựng proxy Java RestClient, Bean Validation và lớp DTO bằng Java record thực chiến.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.5 — 🧪 Lab 7: Secrets, Git, Docker/CI & Frontend + 🛠 Milestone 7|||7.5 — 🧪 Lab 7: Bí mật, Git, Docker/CI & Frontend + 🛠 Mốc dự án 7",
      slug: "sec-7-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Thực hành tổng hợp phá, vá và chấm điểm tự động 10/10 cho 4 trụ cột Chương 7 (quản lý .env/Secret Vault/xoay hai pha, quét lịch sử Git & pre-commit, tầng ảnh Docker/BuildKit/che log CI & audit GitHub Actions, biên giới trình duyệt/NEXT_PUBLIC_*/proxy BFF xoay khoá không rebuild) và hoàn thành Mốc dự án 7.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.5 · Lab &amp; Project Milestone 7</span>
<h2>Break, patch, and score a release pipeline leaking secrets across .env, Git, Docker/CI, and Next.js — then build your Secret-Zero Fortress</h2>
<p class="lead">Think of a modern web app&apos;s release pipeline as a <strong>chain of one-way exit doors</strong>: runtime endpoints, Git commits, Docker image layers, CI logs, and the user&apos;s browser — once a secret slips through any one of those doors, you can never pull it back in. Across Lessons 7.1 to 7.4, you traced how a single API key or signing secret escapes through every door: sitting inside weak fallback configs or public <code>/.env</code> paths, surviving forever in Git commit blobs even after <code>git rm .env</code>, hiding beneath Docker OverlayFS whiteouts or slipping past naive CI log masks via Base64, and getting baked straight into browser JavaScript through <code>NEXT_PUBLIC_*</code>. In this hands-on Chapter 7 capstone lab, you combine all four pillars into one realistic engineering ticket: reproduce 10 secret-leak and misconfiguration groups in LabFlow&apos;s release pipeline (summarized in 8 starter output lines), fix every single one cleanly, score 10/10 on the automated grader, and deliver Project Milestone 7 for your course project.</p>

<h3>Context &amp; real work ticket: hardening the LabFlow Release &amp; Configuration Pipeline before launch</h3>
<p>Picture your third backend-and-DevOps sprint on <strong>LabFlow</strong> — the university lab and equipment booking portal built with Node.js, Next.js, PostgreSQL, Docker, and GitHub Actions. Right before the production deployment freeze, the AppSec reviewer opens a release-blocking P0 ticket: the new <strong>Release &amp; Media Pipeline</strong> has <strong>10 secret-management and configuration vulnerabilities</strong> spanning runtime environment loading, Git history and pre-commit hooks, Docker image layers and CI/CD workflows, and the browser trust boundary.</p>

<p>Think of these four defence pillars as <strong>four security rings protecting the master safe of a campus printing &amp; booking office</strong>. Ring 1 (<strong>Runtime &amp; Vault Hygiene</strong>) keeps the safe combination locked inside a tamper-evident box that fails fast if missing, hides <code>/.env</code> and <code>/.git</code> from passers-by (without breaking Let&apos;s Encrypt&apos;s <code>/.well-known/</code> door), strips vault codes before handing tools to child workers like <code>ffmpeg</code>, and swaps combinations in two phases so guests are never locked out mid-shift. Ring 2 (<strong>Git History &amp; Pre-commit Guard</strong>) remembers that Git is an immutable accounting ledger — tearing out page 2 does not erase page 1 — so you scan every commit by pattern and Shannon entropy, block secrets before they ever reach a commit, and always <strong>rotate first, rewrite history second</strong> with <code>git-filter-repo</code>. Ring 3 (<strong>Docker Layers &amp; CI/CD Logs</strong>) treats Docker layers like stacked sheets of transparent glass (pasting a whiteout sticker on sheet 3 never erases ink on sheet 2), passes build keys only through detachable BuildKit secret conduits, masks Base64/URL/Basic-Auth/multi-line variants in CI logs, and pins GitHub Actions to 40-character commit SHAs. Ring 4 (<strong>Browser Trust Boundary</strong>) treats everything shipped to the browser as printed on the back of a public café menu — keeping third-party API keys behind a guarded Backend-for-Frontend (BFF) proxy with caching, rate limiting, open-proxy SSRF blocks, and zero-rebuild rotation, while stripping private fields from SSR/RSC props and disabling public source maps.</p>

<div class="callout warn">
  <p><strong>Ethics &amp; safety rule:</strong> Every leak simulation, secret scanner, and proxy test in this lab uses obviously synthetic dummy keys (such as <code>AKIAIOSFODNN7EXAMPLE</code> and <code>lf_giphy_v1_demo_key_11223344</code>) and runs strictly inside your local Node.js process or against your own loopback server on <code>127.0.0.1</code>. Never scan third-party repositories you do not own to harvest live keys, and never probe <code>/.env</code> or <code>/.git/config</code> on any server without written permission.</p>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-7-5-lab-a1.webp" alt="Illustration of the four-pillar Chapter 7 Secret Lifecycle Fortress: a sealed runtime vault filtering static routes and child processes, a Git commit-chain scanner paired with two-phase key rotation, stacked transparent Docker image layers using temporary build secret conduits alongside automated CI log masking, and a fortress wall keeping third-party API keys behind a guarded backend proxy instead of shipping them to the browser."></p>
<p>The illustration above maps how all four rings interlock across the full lifecycle of a secret: runtime configuration stays sealed in memory and encrypted vaults, Git blocks leaks before commit and rotates first when exposed, Docker/CI keep build layers and logs clean, and a strict wall stops secrets from crossing into browser bundles.</p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Pillar 1 · Runtime Config, .env &amp; Secret Vault (Lesson 7.1 · Tests #1–#2)</div>
      <div class="lz-nsub">Enforce fail-fast config validation with zero weak fallbacks, wrap secrets in <code>SecretBox</code> (redacting <code>toString</code>/<code>toJSON</code>/<code>util.inspect</code>), allowlist child-process <code>env</code>, compare internal tokens with <code>crypto.timingSafeEqual</code>, block <code>/.env</code> &amp; <code>/.git</code> while preserving <code>/.well-known/</code>, and run an AES-256-GCM vault with RBAC, two-phase rotation, and clean audit logs.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Pillar 2 · Git History Leaks, Entropy Scanner &amp; Pre-commit Guard (Lesson 7.2 · Tests #3–#4)</div>
      <div class="lz-nsub">Compute Shannon entropy <code>H(X)</code>, detect structured prefixes (<code>AKIA…</code>, <code>ghp_…</code>, <code>sk_live_…</code>, <code>lf_internal_…</code>, PEM headers) and high-entropy assignments while honouring <code>gitleaks:allow</code> and masking previews, audit full commit history past <code>git rm .env</code>, block staged <code>.env</code>/secrets in pre-commit (allowing <code>.env.example</code>), and enforce Rotate First → <code>git-filter-repo</code> Second.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Pillar 3 · Docker Layers, BuildKit Secrets &amp; CI/CD Hardening (Lesson 7.3 · Tests #5–#7)</div>
      <div class="lz-nsub">Inspect OverlayFS layers beneath <code>.wh..env</code> whiteouts, enforce 5 Dockerfile/<code>.dockerignore</code> rules (<code>DKR-001</code>..<code>005</code>) with BuildKit <code>--mount=type=secret</code> and non-root <code>USER</code>, mask raw + Base64 + URL-encoded + Basic Auth + multi-line + dynamic CI tokens, and audit GitHub Actions for <code>set -x</code>, shell <code>&#36;{{ secrets.* }}</code>, <code>pull_request_target</code>, missing <code>fetch-depth: 0</code>, and unpinned action tags.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Pillar 4 · Browser Trust Boundary, BFF Proxy &amp; Safe DTOs (Lesson 7.4 · Tests #8–#10)</div>
      <div class="lz-nsub">Flag secret-like <code>NEXT_PUBLIC_*</code>/<code>VITE_*</code> variable names, scan built JS chunks, <code>__NEXT_DATA__</code>, and public <code>.js.map</code>/<code>sourceMappingURL</code> directives, route third-party APIs through a hardened BFF proxy (<code>401</code> auth, <code>400</code> open-proxy block, <code>MISS</code>/<code>HIT</code> cache, <code>429</code> rate limit, <code>502</code> sanitized errors, zero-rebuild V1→V2 rotation), and project frozen allowlist DTOs for SSR/RSC props.</div>
    </div>
  </div>
</div>

<h3>Lab requirements (in order)</h3>
<p>All lab files live in <code>chay/sec-7-5-lab/</code> and run on plain Node.js 22+ with zero npm installs. To let you start coding right away instead of facing a blank file, <code>chay/sec-7-5-lab/my-fix.mjs</code> is <strong>already pre-scaffolded</strong> with all 19 export signatures checked by the automated grader (<code>SecretBox</code>, <code>loadStrictConfig</code>, <code>buildSafeChildEnv</code>, <code>verifyInternalToken</code>, <code>serveSafeStaticPath</code>, <code>createTwoPhaseKeyVault</code>, <code>shannonEntropy</code>, <code>scanSecrets</code>, <code>auditGitCommitHistory</code>, <code>evaluatePreCommitDiff</code>, <code>planLeakIncidentResponse</code>, <code>inspectImageLayersForLeaks</code>, <code>auditDockerBundle</code>, <code>createSafeCiLogger</code>, <code>auditGithubWorkflow</code>, <code>auditClientEnvNames</code>, <code>scanBuiltFrontendArtifacts</code>, <code>createSafeThirdPartyProxy</code>, <code>projectSafePublicUserDto</code>) — each body currently throws <code>new Error(&apos;TODO: ...&apos;)</code> alongside inline parameter hints. Switch line 29 of <code>03-bo-test-cham-diem.mjs</code> to <code>&apos;./my-fix.mjs&apos;</code> right away so the test runner executes cleanly with zero missing-export crashes, then complete the 10 numbered requirements one test at a time (watching your score climb from <code>0/10</code> to <code>10/10</code>):</p>

<ol>
  <li><strong>Fail-fast config, <code>SecretBox</code>, child-env allowlist &amp; <code>timingSafeEqual</code> (Test #1):</strong> In <code>loadStrictConfig(env)</code>, throw immediately if <code>JWT_SECRET</code> is missing (<code>ERR_MISSING_JWT_SECRET</code>), shorter than 32 chars, or matches a banned placeholder like <code>dev-secret</code>/<code>changeme</code> (<code>ERR_WEAK_JWT_SECRET</code>), or if <code>DATABASE_URL</code>/<code>INTERNAL_TOKEN</code> is invalid. Wrap secrets in <code>SecretBox</code> using a private field <code>#value</code> so <code>String()</code>, <code>JSON.stringify()</code>, and <code>util.inspect()</code> all print <code>[SecretBox:REDACTED]</code> while <code>.reveal()</code> returns the plaintext. Implement <code>buildSafeChildEnv()</code> using <code>Object.create(null)</code> to keep only allowlisted keys (<code>PATH</code>, <code>LANG</code>, <code>TZ</code>) and implement <code>verifyInternalToken()</code> using <code>crypto.timingSafeEqual</code> (checking UTF-8 byte length first).</li>
  <li><strong>Dotfile web-root block (keeping <code>/.well-known/</code>) &amp; AES-256-GCM Vault with two-phase rotation (Test #2):</strong> In <code>serveSafeStaticPath(rawPath)</code>, decode percent-encoding (catching <code>/%2eenv</code>), block <code>/.env</code>, <code>/.git/config</code>, and <code>/debug/config</code> with <code>404</code>, while still serving <code>/.well-known/acme-challenge/...</code> and normal public files with <code>200</code>. In <code>createTwoPhaseKeyVault()</code>, encrypt stored secrets with AES-256-GCM (random 12-byte IV + auth tag), enforce RBAC (<code>403</code> for unauthorized roles), support two-phase rotation (<code>stageNewVersion</code> keeps v1 &amp; v2 both valid during rollout; <code>revokeVersion</code> makes v1 return <code>401 KEY_REVOKED</code> while v2 returns <code>200</code>), and keep audit logs free of plaintext secret strings.</li>
  <li><strong>Regex + Shannon entropy scanner &amp; full Git commit-history audit (Test #3):</strong> Implement <code>shannonEntropy(str)</code> returning <code>0</code> for <code>&apos;aaaa&apos;</code>, <code>1</code> for <code>&apos;aabb&apos;</code>, and <code>2</code> for <code>&apos;abcd&apos;</code>. In <code>scanSecrets()</code>, detect structured prefixes (<code>AKIA</code>, <code>ghp_</code>, <code>sk_live_</code>, <code>lf_internal_</code>, PEM private key headers) plus high-entropy assignments (&ge; 3.5 bits/char), skip lines containing <code>gitleaks:allow</code>, and mask previews (<code>AKIA****MPLE</code>) so scanner output never exposes raw secrets. In <code>auditGitCommitHistory(commits)</code>, scan every commit in the chain so a secret deleted in commit #2 is still caught in commit #1.</li>
  <li><strong>Pre-commit hook evaluator &amp; Rotate-First incident plan (Test #4):</strong> In <code>evaluatePreCommitDiff(stagedFiles)</code>, reject staged <code>.env</code> files and staged secrets with <code>{ allowed: false, exitCode: 1 }</code>, while allowing <code>.env.example</code> placeholders and code reading <code>process.env.*</code> with <code>{ allowed: true, exitCode: 0 }</code>. In <code>planLeakIncidentResponse()</code>, return a 4-step plan placing <code>ROTATE_AND_REVOKE_KEY</code> at step 1, <code>AUDIT_USAGE_LOGS</code> at step 2, <code>REWRITE_HISTORY_GIT_FILTER_REPO</code> at step 3 (using <code>git-filter-repo</code>, not deprecated <code>git filter-branch</code>), and <code>FORCE_PUSH_AND_NOTIFY_TEAM</code> at step 4.</li>
  <li><strong>Docker OverlayFS whiteout inspector &amp; 5-rule Dockerfile/<code>.dockerignore</code> auditor (Test #5):</strong> In <code>inspectImageLayersForLeaks(layers)</code>, scan every layer tarball independently so <code>/app/.env</code> in layer 1 is still flagged even when layer 2 contains whiteout <code>/app/.wh..env</code>. In <code>auditDockerBundle(dockerfile, dockerignore)</code>, enforce <code>DKR-001</code> (<code>COPY . .</code> needs <code>.env</code> and <code>.git</code> in <code>.dockerignore</code>), <code>DKR-002</code> (no secret-named <code>ARG</code>/<code>ENV</code>), <code>DKR-003</code> (no <code>RUN rm ... .env</code>), <code>DKR-004</code> (no credentialed URLs or <code>npm config set _authToken=</code>), and <code>DKR-005</code> (non-root <code>USER</code> in final stage), returning <code>0</code> findings on a BuildKit multi-stage bundle.</li>
  <li><strong>Multi-variant CI log masker defeating 4 classic bypasses (Test #6):</strong> In <code>createSafeCiLogger(initialSecrets)</code>, automatically mask each secret&apos;s raw string, Base64 encoding, URL-encoded form, individual non-header lines of multi-line secrets (such as PEM keys), HTTP Basic Auth <code>user:pass</code> + Base64 via <code>addBasicAuthMask(user, pass)</code>, and dynamically generated runtime tokens registered with <code>addMask(token)</code> <em>before</em> logging.</li>
  <li><strong>5-rule GitHub Actions workflow auditor (Test #7):</strong> In <code>auditGithubWorkflow(yamlText)</code>, flag <code>CI-001</code> (<code>set -x</code> / <code>xtrace</code>), <code>CI-002</code> (direct <code>&#36;{{ secrets.* }}</code> inside shell <code>run:</code> lines instead of <code>env:</code>), <code>CI-003</code> (<code>pull_request_target</code> combined with checking out untrusted PR head), <code>CI-004</code> (secret-scanning job missing <code>fetch-depth: 0</code> on <code>actions/checkout</code>), and <code>CI-005</code> (mutable action tags instead of 40-char commit SHA pinning). Return <code>0</code> findings on a hardened workflow.</li>
  <li><strong><code>NEXT_PUBLIC_*</code> variable auditor &amp; built frontend/source-map scanner (Test #8):</strong> In <code>auditClientEnvNames(envObj)</code>, flag client-prefixed variables (<code>NEXT_PUBLIC_*</code>, <code>VITE_*</code>, <code>REACT_APP_*</code>, <code>NUXT_PUBLIC_*</code>) with secret-like names (excluding explicit publishable keys like <code>NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code> and <code>NEXT_PUBLIC_APP_URL</code>). In <code>scanBuiltFrontendArtifacts(filesMap)</code>, flag shipped <code>.js.map</code> files and <code>sourceMappingURL</code> comments (<code>FE-004</code>), inlined secret prefixes (<code>FE-002</code>), and leaked database URLs or server-only user fields inside <code>__NEXT_DATA__</code> (<code>FE-003</code>).</li>
  <li><strong>Hardened Backend Proxy (BFF) with zero-rebuild key rotation (Test #9):</strong> In <code>createSafeThirdPartyProxy()</code>, enforce <code>401 AUTH_REQUIRED</code> when unauthenticated, reject arbitrary <code>?url=</code>/<code>?target=</code> params with <code>400 OPEN_PROXY_FORBIDDEN</code> (blocking SSRF), validate query <code>q</code>, keep <code>getApiKey()</code> strictly server-side, serve cached answers with <code>X-Proxy-Cache: MISS</code> → <code>HIT</code>, enforce per-user rate limit (<code>429 RATE_LIMIT_EXCEEDED</code>), mask upstream failures as generic <code>502 UPSTREAM_UNAVAILABLE</code> (leaking zero key bytes), and immediately recover with <code>200</code> when <code>getApiKey()</code> switches from revoked V1 to V2 with zero frontend rebuild.</li>
  <li><strong>Allowlist SSR/RSC DTO projection (Test #10):</strong> In <code>projectSafePublicUserDto(dbUser)</code>, project strictly <code>{ id, displayName, role, avatarUrl }</code>, freeze the returned object, drop <code>passwordHash</code>, <code>mfaSecret</code>, <code>apiSecret</code>, and <code>internalToken</code>, and verify that embedding the DTO inside simulated <code>__NEXT_DATA__</code> triggers <code>0</code> findings in <code>scanBuiltFrontendArtifacts()</code>.</li>
</ol>

<h3>Starter code — run and inspect 8 output lines summarizing 10 Chapter 7 secret-leak groups</h3>
<p>Before writing a single defence, run the deliberately vulnerable starter file <code>chay/sec-7-5-lab/01-starter-lo-hong.mjs</code> to see every Chapter 7 leak succeed locally inside Node.js (zero network ports required, identical results on macOS, Windows, and Linux):</p>

<pre><code class="language-bash">node chay/sec-7-5-lab/01-starter-lo-hong.mjs</code></pre>

<div class="out">=== LAB 7 STARTER — 8 DONG TOM TAT 10 NHOM LO HONG BI MAT &amp; CAU HINH CHUONG 7 ===
[1] Fallback yeu &amp; ro /.env: jwtSecret=dev-secret | GET /.env -&gt; status=200
[2] Ro process.env sang tien trinh con: childHasDbUrl=true, childHasJwt=true
[3] Git rm .env: headOnlyClean=true, secretStillInCommit1=true
[4] Docker RUN rm -f .env: envVisibleInLs=false, secretStillInLayer2=true
[5] CI log mask bypass (Base64): leakedBase64=true, output="debug_b64=bGZfY2lfZGVtb19zZWNyZXRfOTk0NA=="
[6] NEXT_PUBLIC_* &amp; SourceMap: stripeInBundle=true, mapShipped=true
[7] SSR __NEXT_DATA__ lo truong nhay cam: leaksPasswordHash=true, leaksInternalToken=true
[8] Goi thang GIPHY sau xoay khoa V1-&gt;V2: status=403, error=REVOKED_KEY_OUTAGE_NEED_FRONTEND_REBUILD</div>

<p>Notice that the starter prints <strong>8 compact summary lines (<code>[1]</code>–<code>[8]</code>) covering all 10 vulnerability &amp; grading groups (Tests <code>#1</code>–<code>#10</code>)</strong> — several lines bundle two closely related leaks (for example <code>[1]</code> combines weak fallback + public <code>/.env</code>, and <code>[6]</code> combines <code>NEXT_PUBLIC_*</code> + public <code>.js.map</code>) or pair a leak demo with both its detection and prevention tests. Use the map below to trace every output line straight to its grading test:</p>

<table>
  <thead>
    <tr><th>Starter line</th><th>Reproduced vulnerability group(s)</th><th>Mapped grading test(s)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>[1]</code></td><td>Weak hardcoded fallback (<code>dev-secret</code>) + exposed <code>/.env</code> (<code>200</code>)</td><td>Test <strong>#1</strong> (fail-fast config) &amp; Test <strong>#2</strong> (dotfile guard + Vault)</td></tr>
    <tr><td><code>[2]</code></td><td>Child process inherits <code>DATABASE_URL</code> &amp; <code>JWT_SECRET</code> from <code>process.env</code></td><td>Test <strong>#1</strong> (<code>buildSafeChildEnv</code> + <code>SecretBox</code> + <code>timingSafeEqual</code>)</td></tr>
    <tr><td><code>[3]</code></td><td>Checking only <code>HEAD</code> misses <code>AKIA…</code> still alive in commit #1 after <code>git rm .env</code></td><td>Test <strong>#3</strong> (full Git history + entropy scan) &amp; Test <strong>#4</strong> (pre-commit + Rotate-First plan)</td></tr>
    <tr><td><code>[4]</code></td><td>Docker <code>RUN rm -f .env</code> writes whiteout <code>.wh..env</code> while layer 2 keeps <code>.env</code></td><td>Test <strong>#5</strong> (OverlayFS layer scan + 5 Dockerfile/<code>.dockerignore</code> rules)</td></tr>
    <tr><td><code>[5]</code></td><td>Base64 bypasses naive CI log masking (paired with unsafe workflow hygiene)</td><td>Test <strong>#6</strong> (multi-variant CI masker) &amp; Test <strong>#7</strong> (GitHub Actions audit)</td></tr>
    <tr><td><code>[6]</code></td><td><code>NEXT_PUBLIC_STRIPE_SECRET_KEY</code> baked into <code>main.js</code> + public <code>.js.map</code></td><td>Test <strong>#8</strong> (<code>NEXT_PUBLIC_*</code> audit + built bundle &amp; source-map scan)</td></tr>
    <tr><td><code>[7]</code></td><td>SSR <code>__NEXT_DATA__</code> dumps <code>passwordHash</code> &amp; <code>internalToken</code> to the browser</td><td>Test <strong>#8</strong> (SSR leak scan) &amp; Test <strong>#10</strong> (allowlist <code>projectSafePublicUserDto</code>)</td></tr>
    <tr><td><code>[8]</code></td><td>Direct browser GIPHY call breaks with <code>403</code> after V1→V2 key rotation</td><td>Test <strong>#9</strong> (hardened BFF proxy with zero-rebuild rotation)</td></tr>
  </tbody>
</table>

<p>Inspect every red flag in that real output:</p>
<ul>
  <li><strong>Lines [1]–[2] (Lesson 7.1):</strong> A missing env variable silently fell back to <code>dev-secret</code> instead of crashing at boot; requesting <code>/.env</code> returned HTTP <code>200</code> with production secrets; and spawning a child process inherited <code>DATABASE_URL</code> and <code>JWT_SECRET</code> directly from <code>process.env</code>.</li>
  <li><strong>Line [3] (Lesson 7.2):</strong> Checking only <code>HEAD</code> declared the repo &ldquo;clean&rdquo; after <code>git rm .env</code>, yet commit #1 still held <code>AKIAIOSFODNN7EXAMPLE</code> intact in Git history.</li>
  <li><strong>Lines [4]–[5] (Lesson 7.3):</strong> <code>ls /app</code> inside the running container saw no <code>.env</code> because of OverlayFS whiteout <code>.wh..env</code>, while layer 2 preserved <code>DemoLayerSecret_8821</code> verbatim; and encoding a CI secret as Base64 sailed right past naive string-replacement masking.</li>
  <li><strong>Lines [6]–[8] (Lesson 7.4):</strong> <code>NEXT_PUBLIC_STRIPE_SECRET_KEY</code> got baked straight into <code>main.js</code> alongside a public <code>.js.map</code> source map; SSR dumped <code>passwordHash</code> and <code>internalToken</code> into <code>__NEXT_DATA__</code>; and rotating the GIPHY key from V1 to V2 immediately broke the browser feature with HTTP <code>403</code> until a full frontend rebuild!</li>
</ul>

<div class="callout ok">
  <p><strong>Quick syntax guide for JavaScript helpers used in this lab:</strong></p>
  <ul>
    <li><code>#value</code> inside a JavaScript class declares a <strong>hard private field</strong> (ES2022) — external code, <code>Object.keys()</code>, and <code>JSON.stringify()</code> cannot read it at all, unlike the old underscore convention <code>_value</code>.</li>
    <li><code>[util.inspect.custom]()</code> is a Node.js built-in Symbol method: whenever someone calls <code>console.log(cfg)</code> or <code>util.inspect(cfg)</code>, Node calls this method instead of dumping object properties — preventing accidental secret leaks into logs.</li>
    <li><code>crypto.createCipheriv(&apos;aes-256-gcm&apos;, key, iv)</code> performs <strong>authenticated encryption</strong> (AEAD): besides hiding plaintext, <code>cipher.getAuthTag()</code> produces a 16-byte integrity tag so any tampering with the ciphertext fails decryption immediately.</li>
  </ul>
</div>

<h3>Three-tier hints — read the next tier only when stuck</h3>
<p>Fill in the pre-scaffolded <code>chay/sec-7-5-lab/my-fix.mjs</code> on your own first using your notes from Lessons 7.1–7.4. Open one tier at a time if you get stuck.</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Tier 1 · Lifecycle mindset</span>
    <span class="lz-t">Never rely on &ldquo;deleting later&rdquo; or &ldquo;hiding on the client&rdquo;</span>
    <span class="lz-d">Immutable stores (Git commits, Docker image layers, published JS bundles, CI logs) never forget once a secret touches them. Every guard in this lab works <em>before</em> the secret crosses a permanent boundary: fail fast before boot, block in pre-commit before Git, ignore/mount temporarily before Docker layer commit, mask variants before stdout, and proxy behind the backend before the browser.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Tier 2 · Classic edge cases</span>
    <span class="lz-t">Close the five subtle edge cases automated tests target</span>
    <span class="lz-d">(1) In <code>serveSafeStaticPath</code>, call <code>decodeURIComponent</code> first so <code>/%2eenv</code> cannot slip past a dotfile check, and allow <code>.well-known</code> only as the first segment. (2) In <code>verifyInternalToken</code>, compare <code>Buffer.from(..., &apos;utf8&apos;).length</code> before <code>crypto.timingSafeEqual</code> so different lengths return <code>false</code> instead of throwing <code>RangeError</code>. (3) In <code>auditDockerBundle</code>, watch out for multi-stage Dockerfiles: if the <code>builder</code> stage sets <code>USER node</code> but the final <code>runner</code> stage forgets <code>USER</code>, the final container still runs as <code>root</code>! Track whether the current stage declares a non-root <code>USER</code> with a boolean flag (named <code>finalStageHasNonRootUser</code> in <code>02-loi-giai-va-chuan.mjs</code>, lines 422–455) and reset it to <code>false</code> whenever you hit a new <code>FROM</code> line. (4) In <code>createSafeCiLogger</code>, sort registered patterns longest-first before <code>replaceAll</code> so shorter substrings never break longer masks. (5) In <code>createSafeThirdPartyProxy</code>, <code>handleRequest({ userId, query })</code> receives URL query-string parameters as a plain object <code>query</code> (such as <code>{ q: &apos;cat&apos;, url: &apos;http://169.254.169.254&apos; }</code>); check <code>Object.hasOwn(query, &apos;url&apos;) || Object.hasOwn(query, &apos;target&apos;)</code> right at the start (see <code>02-loi-giai-va-chuan.mjs</code>, lines 618–624) to detect client-supplied destination keys directly on <code>query</code> (ignoring inherited prototype keys) and reject them with <code>400 OPEN_PROXY_FORBIDDEN</code> to kill open-proxy SSRF.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Tier 3 · Rotation &amp; scanning mechanics</span>
    <span class="lz-t">Two-phase rotation and Shannon entropy formula</span>
    <span class="lz-d">Shannon entropy is <code>H = -sum(p * Math.log2(p))</code> where <code>p = count / str.length</code>; filter generic assignments at <code>H &gt;= 3.5</code> while always catching known prefixes (<code>AKIA</code>, <code>ghp_</code>, <code>sk_live_</code>, <code>lf_internal_</code>). In <code>createTwoPhaseKeyVault</code>, keep a <code>Map</code> of versions with statuses <code>ACTIVE</code>, <code>ACTIVE_PREVIOUS</code>, and <code>REVOKED</code>: staging v2 marks v1 as <code>ACTIVE_PREVIOUS</code> (still accepted with <code>200</code> during rollout), and calling <code>revokeVersion(actor, name, 1)</code> flips v1 to <code>REVOKED</code> so <code>verifyCandidateKey</code> returns <code>{ status: 401, error: &apos;KEY_REVOKED&apos; }</code>.</span>
  </div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Believing <code>git rm .env</code> or <code>RUN rm -f .env</code> removes a leaked secret.</strong> Both Git and Docker OverlayFS are append-only, content-addressed/layered systems. Deleting <code>.env</code> in commit #2 leaves the original <code>blob</code> readable in commit #1 via <code>git log -p</code>; deleting <code>.env</code> in Dockerfile layer 3 merely writes a whiteout marker <code>.wh..env</code> that hides the file from <code>ls</code> while <code>docker save</code> or <code>trivy image --scanners secret</code> still extracts the full plaintext file from layer 2. Once a secret lands in Git or a pushed image, treat it as compromised: <strong>rotate &amp; revoke first</strong>, then clean history with <code>git-filter-repo</code> or rebuild from scratch using <code>.dockerignore</code> and BuildKit <code>--mount=type=secret</code>.</p>
</div>

<h3>Grading Rubric (10 points total)</h3>
<p>Each row maps 1-to-1 to an automated test in <code>chay/sec-7-5-lab/03-bo-test-cham-diem.mjs</code>. To grade your own <code>my-fix.mjs</code>, edit the <code>import</code> statement at lines 8–29 of <code>03-bo-test-cham-diem.mjs</code> (specifically line 29):</p>

<pre><code class="language-javascript">// chay/sec-7-5-lab/03-bo-test-cham-diem.mjs (lines 8–29)
import {
  SecretBox,
  loadStrictConfig,
  buildSafeChildEnv,
  verifyInternalToken,
  serveSafeStaticPath,
  createTwoPhaseKeyVault,
  shannonEntropy,
  scanSecrets,
  auditGitCommitHistory,
  evaluatePreCommitDiff,
  planLeakIncidentResponse,
  inspectImageLayersForLeaks,
  auditDockerBundle,
  createSafeCiLogger,
  auditGithubWorkflow,
  auditClientEnvNames,
  scanBuiltFrontendArtifacts,
  createSafeThirdPartyProxy,
  projectSafePublicUserDto,
} from &apos;./my-fix.mjs&apos;; // switch from &apos;./02-loi-giai-va-chuan.mjs&apos;</code></pre>

<p>Then execute <code>node --test chay/sec-7-5-lab/03-bo-test-cham-diem.mjs</code> using Node.js&apos;s built-in test runner. Every <code>✔</code> line is a passing test, <code>✖</code> shows the exact failing assertion, and the trailing summary reports <code>tests 10</code>, <code>pass 10</code>, <code>fail 0</code>. Aim for a clean <strong>10/10</strong>.</p>

<table>
  <thead>
    <tr><th>Test</th><th>Pillar &amp; Lesson</th><th>Verification criteria</th><th>Points</th></tr>
  </thead>
  <tbody>
    <tr><td>#1</td><td>Runtime · 7.1</td><td><code>loadStrictConfig</code> fails fast on missing/weak secrets; <code>SecretBox</code> redacts <code>String</code>/<code>JSON</code>/<code>inspect</code>; <code>buildSafeChildEnv</code> strips DB/JWT; <code>verifyInternalToken</code> uses <code>timingSafeEqual</code> safely.</td><td>1.0</td></tr>
    <tr><td>#2</td><td>Vault · 7.1</td><td>Blocks <code>/.env</code>, <code>/%2eenv</code>, <code>/.git/config</code>, <code>/debug/config</code> (<code>404</code>) while allowing <code>/.well-known/</code> (<code>200</code>); AES-256-GCM vault enforces RBAC (<code>403</code>), two-phase rotation (v1→<code>401 KEY_REVOKED</code>), and clean audit logs.</td><td>1.0</td></tr>
    <tr><td>#3</td><td>Git Scan · 7.2</td><td>Exact Shannon entropy (<code>0</code>/<code>1</code>/<code>2</code>); detects structured prefixes + high-entropy secrets, respects <code>gitleaks:allow</code>, masks previews, and catches secrets in older commits past <code>git rm .env</code>.</td><td>1.0</td></tr>
    <tr><td>#4</td><td>Pre-commit · 7.2</td><td>Pre-commit blocks staged <code>.env</code>/secrets (exit <code>1</code>) while allowing <code>.env.example</code> &amp; <code>process.env.*</code> (exit <code>0</code>); incident plan puts Rotate/Revoke at step 1 and <code>git-filter-repo</code> at step 3.</td><td>1.0</td></tr>
    <tr><td>#5</td><td>Docker · 7.3</td><td>Detects secrets beneath OverlayFS <code>.wh..env</code> whiteouts; flags <code>DKR-001</code>..<code>DKR-005</code> on insecure Dockerfile/<code>.dockerignore</code> and returns <code>0</code> findings on hardened BuildKit multi-stage bundle.</td><td>1.0</td></tr>
    <tr><td>#6</td><td>CI Mask · 7.3</td><td>Masks raw, Base64, URL-encoded, HTTP Basic Auth, individual lines of multi-line PEM secrets, and dynamic runtime tokens registered via <code>addMask()</code> before logging.</td><td>1.0</td></tr>
    <tr><td>#7</td><td>CI Audit · 7.3</td><td>Flags <code>CI-001</code>..<code>CI-005</code> (<code>set -x</code>, shell <code>&#36;{{ secrets.* }}</code>, <code>pull_request_target</code>, missing <code>fetch-depth: 0</code>, unpinned tags) and passes cleanly (<code>0</code>) on SHA-pinned workflow.</td><td>1.0</td></tr>
    <tr><td>#8</td><td>Frontend · 7.4</td><td>Flags secret-named <code>NEXT_PUBLIC_*</code>/<code>VITE_*</code> vars (allowing publishable keys); flags inlined secrets (<code>FE-002</code>), DB URLs/<code>passwordHash</code> in <code>__NEXT_DATA__</code> (<code>FE-003</code>), and <code>.js.map</code>/<code>sourceMappingURL</code> (<code>FE-004</code>).</td><td>1.0</td></tr>
    <tr><td>#9</td><td>BFF Proxy · 7.4</td><td>Enforces <code>401</code> auth, <code>400</code> open-proxy SSRF block, <code>MISS</code>→<code>HIT</code> cache, <code>429</code> rate limit, <code>502</code> sanitized upstream errors (0 key leaks), and zero-rebuild V1→V2 runtime rotation.</td><td>1.0</td></tr>
    <tr><td>#10</td><td>SSR DTO · 7.4</td><td><code>projectSafePublicUserDto</code> returns a frozen allowlist object stripping <code>passwordHash</code>, <code>mfaSecret</code>, <code>apiSecret</code>, and <code>internalToken</code> so <code>__NEXT_DATA__</code> scans with <code>0</code> findings.</td><td>1.0</td></tr>
    <tr><td colspan="3"><strong>Total</strong></td><td><strong>10.0</strong></td></tr>
  </tbody>
</table>

<h3>Over in Spring Boot / Java: equivalent 4-pillar secrets &amp; configuration hardening</h3>
<p>If your team builds LabFlow with Spring Boot 3 / Java 21, the exact same four secret-lifecycle boundaries apply. Note four Spring/Java specifics from Lessons 7.1–7.4: (1) load runtime secrets from <code>configtree:/run/secrets/</code> instead of committing credentials in <code>application.yml</code>, and never leave fallback defaults like <code>&#36;{JWT_SECRET:dev-secret}</code> or expose <code>/actuator/env</code>; (2) keep Maven 3 credentials in <code>~/.m2/settings.xml</code> outside Git (or mount them via BuildKit <code>--mount=type=secret,id=maven_settings,target=/root/.m2/settings.xml</code> in Docker); (3) override <code>toString()</code> on <code>@ConfigurationProperties</code> classes so Spring logs never print secrets; and (4) route third-party APIs through a Spring <code>RestClient</code> BFF controller returning a Java <code>record</code> DTO with <code>@Cacheable</code> (the snippet below is illustrative and does not run inside this Node.js lab):</p>

<pre><code class="language-java">// Illustrative Spring Boot 3 / Java 21 equivalents for Chapter 7 (not executed in this Node.js lab)
// 1. Runtime config (7.1): application.yml imports secrets from mounted /run/secrets/ files
// spring.config.import: optional:configtree:/run/secrets/
// management.endpoints.web.exposure.include: health   (NEVER expose env or heapdump!)
@Validated
@ConfigurationProperties(prefix = "labflow.security")
public class SecuritySecretsProps {
    @NotBlank @Size(min = 32)
    private String jwtSecret;

    @NotBlank
    private String giphyApiKey;

    public String getJwtSecret() { return jwtSecret; }
    public void setJwtSecret(String jwtSecret) { this.jwtSecret = jwtSecret; }
    public String getGiphyApiKey() { return giphyApiKey; }
    public void setGiphyApiKey(String giphyApiKey) { this.giphyApiKey = giphyApiKey; }

    @Override
    public String toString() { return "SecuritySecretsProps[REDACTED]"; }
}

// 2. Docker multi-stage build (7.3): mount Maven settings as temporary BuildKit secret + non-root USER
// RUN --mount=type=secret,id=maven_settings,target=/root/.m2/settings.xml mvn -B package -DskipTests
// FROM eclipse-temurin:21-jre-alpine &amp;&amp; USER spring

// 3. Backend proxy (BFF) + strict Java record DTO (7.4): key stays server-side, zero-rebuild rotation
public record GifItemDto(String id, String url) {}

@RestController
@RequestMapping("/api/v1/gifs")
public class GifProxyController {
    private final RestClient restClient;
    private final SecuritySecretsProps secrets;

    public GifProxyController(RestClient.Builder builder, SecuritySecretsProps secrets) {
        this.restClient = builder.baseUrl("https://api.giphy.com/v1/gifs").build(); // hardcoded base URL!
        this.secrets = secrets;
    }

    @GetMapping
    @Cacheable(value = "gifs", key = "#q")
    public List&lt;GifItemDto&gt; search(@RequestParam String q) {
        if (q == null || q.isBlank() || q.length() &gt; 64) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "INVALID_QUERY");
        }
        // Call upstream using secrets.getGiphyApiKey(), catch errors -&gt; throw 502 without echoing key
        return List.of();
    }
}</code></pre>

<div class="callout ok">
  <p><strong>Java syntax quick note:</strong> <code>@Validated</code> + <code>@NotBlank</code> + <code>@Size(min = 32)</code> make Spring Boot <strong>fail fast</strong> at startup if a secret is missing or too short — just like <code>loadStrictConfig()</code> in Node.js. A Java <code>record</code> (<code>public record GifItemDto(...)</code>) is an immutable allowlist data class that only serialises the fields you explicitly declare, preventing accidental leaks of JPA entity columns like <code>passwordHash</code>.</p>
</div>

<h3>Real-world lens: actual breaches, &ldquo;what if…&rdquo;, company workflow &amp; interviews</h3>
<p>Every test in this lab corresponds to documented real-world incidents studied across Lessons 7.1–7.4:</p>
<ul>
  <li><strong>Hardcoded &amp; runtime secrets (Lesson 7.1):</strong> In <strong>Uber (2016, disclosed Nov 2017)</strong>, AWS credentials embedded in a private GitHub repository led to the exposure of an S3 backup containing records of roughly 57 million riders and drivers plus ~600,000 US driver&apos;s license numbers (Uber disclosure / FTC &amp; DOJ filings). In <strong>CircleCI (Dec 2022 – Jan 2023)</strong>, malware stole a 2FA-authenticated SSO session on an engineer&apos;s laptop, exposing customer environment variables and tokens and forcing customers worldwide to rotate every secret stored on the platform.</li>
  <li><strong>Git history &amp; leaked repos (Lesson 7.2):</strong> In <strong>Toyota T-Connect (2017–2022, disclosed Oct 2022)</strong>, a contractor pushed a data server access key to a public GitHub repository where it sat for nearly five years, potentially exposing 296,019 customer emails and management numbers. In <strong>Dropbox (Oct 2022)</strong>, phishing an employee&apos;s GitHub account let attackers clone 130 private repositories containing internal developer API keys. And in the <strong>Andrew Hoffman / DevFactor incident (2014/2015)</strong> — echoed by the NDSS 2019 study <em>&ldquo;How Bad Can It Git?&rdquo;</em> finding over 100,000 public GitHub repos leaking secrets — automated bots scraped a pushed AWS key within minutes and racked up $2,375 in crypto-mining charges within hours.</li>
  <li><strong>Docker layers &amp; CI/CD logs (Lesson 7.3):</strong> In <strong>Codecov (Jan–Apr 2021)</strong>, an error during Docker image creation let attackers extract credentials, tamper with the Bash Uploader script, and exfiltrate CI environment variables from customer pipelines. In <strong>Travis CI (Sep 2021 — <code>CVE-2021-41077</code>)</strong>, a build-trigger bug exposed secret environment variables of public repos to forked Pull Requests. And in <strong><code>tj-actions/changed-files</code> (Mar 2025 — <code>CVE-2025-30066</code>)</strong>, attackers hijacked the repository and repointed mutable version tags (<code>v1</code>–<code>v45.0.7</code>) to a malicious commit that dumped runner memory secrets as Base64 straight into public CI logs — bypassing GitHub&apos;s default <code>***</code> masker!</li>
  <li><strong>Browser boundary &amp; frontend leaks (Lesson 7.4):</strong> In <strong>Missouri DESE (Oct 2021, <em>St. Louis Post-Dispatch</em>)</strong>, a teacher certification portal shipped teachers&apos; Social Security Numbers (Base64-encoded, hidden from UI) directly inside HTML source viewable via View Source. And in <strong>February 2025</strong>, <strong>Truffle Security</strong> scanned the December 2024 Common Crawl archive and found <strong>11,908 live secrets</strong> baked into public HTML and JavaScript files. Under <strong>OWASP Top 10:2025</strong>, Chapter 7 spans <strong>A02:2025 Security Misconfiguration</strong> (previously A05:2021), <strong>A03:2025 Software Supply Chain Failures</strong> (new in 2025), <strong>A04:2025 Cryptographic Failures</strong> (previously A02:2021), and <strong>A07:2025 Authentication Failures</strong>.</li>
</ul>

<div class="note-ct">
  <p><strong>Lessons from a real student production project:</strong> Two real entries in the internal bug log of a live student web app directly motivated Pillar 1 and Pillar 4 of this lab. First (<strong>02/07/2026</strong>): the app&apos;s GIF picker turned flaky and then died completely with HTTP <code>403</code> because the browser called GIPHY directly using <code>NEXT_PUBLIC_GIPHY_API_KEY</code> (baked at build time) and fell back to GIPHY&apos;s revoked public beta key when the env var was missing during build. Moving GIPHY behind a backend proxy (<code>/api/v1/gifs</code> in <code>src/routes/gifs.routes.ts</code>) kept the key server-side as a runtime env var, added response caching, and turned key rotation into a simple container restart with zero frontend rebuild — the exact architecture tested in Test #9! Second (<strong>15/11/2026</strong>): a code review caught an internal route (<code>/role</code>) comparing <code>X-Internal-Token</code> with <code>===</code> instead of <code>crypto.timingSafeEqual</code> (fixed by comparing byte lengths first, tested in Test #1), and another finding showed that incrementing a revocation version without actually verifying it on every request left old tokens valid — proving why Test #2 verifies that revoked v1 keys explicitly receive <code>401 KEY_REVOKED</code>.</p>
</div>

<p><strong>Three &ldquo;what if…&rdquo; scenarios you will meet on real teams:</strong></p>
<ul>
  <li><strong>What if a teammate accidentally pushed <code>.env</code> to a private GitHub repo 10 minutes ago — do you still have to rotate the keys?</strong> Yes, always! A private repo is not a vault (think Uber 2016 and Dropbox 2022): forks, local clones, CI caches, webhook logs, and GitHub pull-request refs may already hold copies. Rotate in two phases first, verify the old keys return <code>401</code>, and only then scrub history with <code>git-filter-repo</code> and ask every teammate to fresh-clone.</li>
  <li><strong>What if your team genuinely needs a third-party client SDK key in the browser (like Stripe Elements or Google Maps)?</strong> Distinguish <em>publishable client identifiers</em> from <em>privileged secrets</em>. Stripe&apos;s <code>pk_*</code> is safe in browser JS (never <code>sk_*</code>); Google Maps browser keys must be locked down by HTTP Referer + API scope + daily billing quota; Firebase/Supabase client keys are public identifiers whose real protection lives in server-side Security Rules / PostgreSQL Row-Level Security (RLS). Keys with billing/write power like OpenAI, Anthropic, SendGrid, AWS, or Stripe <code>sk_*</code> must <strong>never</strong> leave the backend.</li>
  <li><strong>What if you need a private npm or Maven token during <code>docker build</code>?</strong> Never put it in <code>ARG</code>, <code>ENV</code>, or a committed <code>.npmrc</code>/<code>settings.xml</code>. Pass it strictly with BuildKit <code>RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci</code> so the file is mounted temporarily in memory during that single <code>RUN</code> step and never written to any image layer, <code>docker history</code>, or BuildKit provenance attestation.</li>
</ul>

<table>
  <thead>
    <tr><th>Fix many developers think is enough (still leaks!)</th><th>Why it still fails</th><th>Production-grade fix</th></tr>
  </thead>
  <tbody>
    <tr><td>Putting <code>.env</code> in <code>.gitignore</code> AFTER already committing it once</td><td><code>.gitignore</code> only ignores untracked files; old commits keep the <code>.env</code> blob forever</td><td>Rotate &amp; revoke keys first, run <code>git-filter-repo --invert-paths --path .env</code>, force-push, and add pre-commit + CI <code>gitleaks</code></td></tr>
    <tr><td>Running <code>RUN rm -f .env</code> at the end of a Dockerfile</td><td>OverlayFS only adds a <code>.wh..env</code> whiteout; layer 2 still holds plaintext <code>.env</code> extractable via <code>docker save</code></td><td>Block <code>.env*</code> &amp; <code>.git</code> in <code>.dockerignore</code>, pass build credentials via BuildKit <code>--mount=type=secret</code>, use multi-stage build + non-root <code>USER</code></td></tr>
    <tr><td>Relying on GitHub Actions default <code>***</code> masking while printing Base64 or running <code>set -x</code></td><td>Default masking only catches exact raw strings — Base64/URL/Basic-Auth variants and unmasked dynamic tokens print in cleartext</td><td>Never enable <code>set -x</code> around secrets, pass secrets via <code>env:</code> (not shell <code>&#36;{{ secrets.* }}</code>), register dynamic tokens with <code>::add-mask::</code> before printing, and pin Actions by 40-char SHA</td></tr>
    <tr><td>Hiding an API key in Base64 or an &ldquo;admin-only&rdquo; React component with <code>NEXT_PUBLIC_*</code></td><td>Every byte of client JS/HTML/<code>__NEXT_DATA__</code> downloads to the browser and can be inspected in DevTools in seconds</td><td>Move third-party API calls behind a BFF proxy with runtime env, auth, cache, rate limit &amp; open-proxy guard; use <code>import &apos;server-only&apos;</code> and strict DTOs</td></tr>
    <tr><td>Relying on CORS to protect an API key baked into frontend JavaScript</td><td>CORS is a browser rule (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Lesson 5.2</a>); attackers copy the key from DevTools and call the API via <code>curl</code> with zero CORS checks</td><td>Keep the key exclusively on the backend proxy, require user authentication, and enforce per-user rate limits</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Writing an &ldquo;open proxy&rdquo; (<code>GET /api/proxy?url=…</code>) when moving a third-party API key to the backend.</strong> Moving a key out of <code>NEXT_PUBLIC_*</code> into an Express/Spring proxy solves the key-exposure bug, but if your proxy lets the browser supply the target URL, you just opened a critical <strong>SSRF vulnerability</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>) allowing attackers to query <code>169.254.169.254</code> or internal Redis/Postgres ports! Always hardcode the upstream base URL on the server (such as <code>https://api.giphy.com/v1/gifs/search</code>), allow only tightly validated query parameters (<code>q</code>), require authentication, and rate-limit per user.</p>
</div>

<h4>How companies handle this in production</h4>
<ol>
  <li><strong>Zero static secrets in code, images, or CI where OIDC works:</strong> Production teams inject runtime secrets from a Secret Manager (AWS Secrets Manager, GCP Secret Manager, HashiCorp Vault, or Docker/Kubernetes <code>/run/secrets/</code>) and replace long-lived cloud keys in GitHub Actions with short-lived <strong>OIDC Workload Identity</strong> tokens (<a href="/courses/devsecops">DevSecOps course</a>, <a href="/courses/github-actions">GitHub Actions course</a>).</li>
  <li><strong>Four-layer automated secret scanning:</strong> Local pre-commit hooks (<code>gitleaks git --pre-commit --staged</code>), GitHub Push Protection, full-history CI scans (<code>fetch-depth: 0</code>), and built-artifact checks (<code>trivy image --scanners secret</code> + scanning <code>.next/static/</code> and <code>__NEXT_DATA__</code>) run automatically on every Pull Request (<a href="/courses/git">Git &amp; GitHub course</a>, <a href="/courses/docker">Docker course</a>).</li>
  <li><strong>Drill key rotation before an incident happens:</strong> Mature teams test two-phase key rotation and zero-rebuild proxy restarts on staging regularly, pair them with cloud billing anomaly alerts, and lock every rule into automated regression tests (<a href="/courses/testing">Testing course</a>; and within this Web Security course, <a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">Lesson 10.1 — Security checklist</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3 — Regression tests</a>).</li>
</ol>

<h4>What interviewers will ask</h4>
<ul>
  <li><strong>Question 1: &ldquo;A junior developer accidentally committed <code>.env</code> with production AWS and Stripe keys to GitHub, then pushed a second commit deleting <code>.env</code>. What exact steps do you take, and in what order?&rdquo;</strong><br><em>Short answer:</em> <strong>Rotate and revoke first, rewrite history second.</strong> Assume bots or clones already captured the keys from commit #1: (1) perform two-phase rotation (issue new keys, deploy to runtime, revoke leaked keys) and verify the old keys return <code>401</code>/<code>InvalidClientTokenId</code>; (2) audit provider access logs and billing for abuse; (3) scrub history with <code>git-filter-repo</code> (never deprecated <code>git filter-branch</code>) and force-push; (4) ask teammates to fresh-clone (not <code>git pull</code>) and enable pre-commit <code>gitleaks</code> + GitHub Push Protection so it cannot happen again.</li>
  <li><strong>Question 2: &ldquo;Why is passing <code>--build-arg NPM_TOKEN=…</code> or running <code>RUN rm -f .env</code> in a Dockerfile insecure, and how do you fix it?&rdquo;</strong><br><em>Short answer:</em> <code>ARG</code> values remain visible in <code>docker history --no-trunc</code> and BuildKit provenance attestations, while <code>RUN rm -f .env</code> only writes an OverlayFS whiteout marker in the upper layer — leaving the plaintext <code>.env</code> intact inside the earlier layer tarball. Fix it by excluding <code>.env*</code> and <code>.git</code> in <code>.dockerignore</code>, passing build-time credentials strictly via BuildKit <code>RUN --mount=type=secret</code>, using multi-stage builds with a non-root <code>USER</code>, and injecting runtime secrets via <code>/run/secrets/</code> or a Secret Manager.</li>
  <li><strong>Question 3: &ldquo;Why shouldn&apos;t we put a paid third-party API key in <code>NEXT_PUBLIC_*</code>, and what extra protections must a backend proxy add?&rdquo;</strong><br><em>Short answer:</em> Next.js inlines <code>NEXT_PUBLIC_*</code> literally into browser JavaScript at build time — anyone can copy it from DevTools, abuse your quota/bill, and rotating the key forces a full frontend rebuild (causing outages until redeployed). Moving the key into a backend proxy (BFF) keeps it in server-side runtime env for zero-rebuild rotation, and must also enforce user authentication (<code>401</code>), a hardcoded upstream base URL to prevent open-proxy SSRF (<code>400</code>), caching, per-user rate limiting (<code>429</code>), and sanitized <code>502</code> error messages that never echo the key.</li>
</ul>

<h3>✅ Reference solution (read only after trying yourself)</h3>
<p>Open <code>chay/sec-7-5-lab/02-loi-giai-va-chuan.mjs</code> only after attempting <code>my-fix.mjs</code>. Here is the structural map of the reference solution:</p>
<ul>
  <li><strong>Pillar 1 (<code>SecretBox</code>, <code>loadStrictConfig</code>, <code>buildSafeChildEnv</code>, <code>verifyInternalToken</code>, <code>serveSafeStaticPath</code>, <code>createTwoPhaseKeyVault</code>):</strong> Enforces strict boot validation with no weak fallbacks, hides secrets behind private <code>#value</code> + <code>[util.inspect.custom]</code>, filters child env via <code>Object.create(null)</code>, checks byte length before <code>crypto.timingSafeEqual</code>, blocks encoded dotfiles while allowing <code>/.well-known/</code>, and encrypts vault versions with AES-256-GCM + RBAC + two-phase rotation.</li>
  <li><strong>Pillar 2 (<code>shannonEntropy</code>, <code>scanSecrets</code>, <code>auditGitCommitHistory</code>, <code>evaluatePreCommitDiff</code>, <code>planLeakIncidentResponse</code>):</strong> Combines 5 structured secret regexes with Shannon entropy (&ge; 3.5), honours <code>gitleaks:allow</code>, masks previews, scans full commit chains, blocks staged <code>.env</code> while allowing <code>.env.example</code>, and puts Rotate-First ahead of <code>git-filter-repo</code>.</li>
  <li><strong>Pillar 3 (<code>inspectImageLayersForLeaks</code>, <code>auditDockerBundle</code>, <code>createSafeCiLogger</code>, <code>auditGithubWorkflow</code>):</strong> Scans layer files beneath whiteouts, enforces <code>DKR-001</code>..<code>005</code> resetting root checks on every <code>FROM</code>, registers raw + Base64 + URL + Basic Auth + per-line PEM + dynamic masks sorted longest-first, and enforces <code>CI-001</code>..<code>005</code> including 40-char SHA pinning.</li>
  <li><strong>Pillar 4 (<code>auditClientEnvNames</code>, <code>scanBuiltFrontendArtifacts</code>, <code>createSafeThirdPartyProxy</code>, <code>projectSafePublicUserDto</code>):</strong> Audits client-prefixed env vars and built chunks/source maps/<code>__NEXT_DATA__</code>, implements a full BFF proxy with auth/open-proxy guard/cache/rate-limit/sanitized 502/zero-rebuild rotation, and freezes allowlisted SSR DTOs.</li>
</ul>

<pre><code class="language-javascript">// Exact excerpts from chay/sec-7-5-lab/02-loi-giai-va-chuan.mjs (runs for real on your machine)
export function createSafeCiLogger(initialSecrets = []) {
  const patterns = new Set();
  const logs = [];

  function registerVariant(val) {
    if (typeof val === &apos;string&apos; &amp;&amp; val.length &gt;= 4) patterns.add(val);
  }

  function addMask(secretValue) {
    const raw = String(secretValue || &apos;&apos;);
    if (!raw) return;
    registerVariant(raw);
    registerVariant(Buffer.from(raw, &apos;utf8&apos;).toString(&apos;base64&apos;));
    registerVariant(encodeURIComponent(raw));
    for (const part of raw.split(/&#92;r?&#92;n/)) {
      const trimmed = part.trim();
      if (trimmed.length &gt;= 8 &amp;&amp; !trimmed.startsWith(&apos;-----&apos;)) {
        registerVariant(trimmed);
        registerVariant(Buffer.from(trimmed, &apos;utf8&apos;).toString(&apos;base64&apos;));
      }
    }
  }

  function addBasicAuthMask(user, pass) {
    addMask(pass);
    const pair = &#96;&#36;{user}:&#36;{pass}&#96;;
    registerVariant(pair);
    registerVariant(Buffer.from(pair, &apos;utf8&apos;).toString(&apos;base64&apos;));
  }

  for (const s of initialSecrets) addMask(s);

  function maskText(input) {
    let out = String(input ?? &apos;&apos;);
    const sorted = [...patterns].sort((a, b) =&gt; b.length - a.length);
    for (const pat of sorted) out = out.replaceAll(pat, &apos;***&apos;);
    return out;
  }

  function log(line) {
    const safeLine = maskText(line);
    logs.push(safeLine);
    return safeLine;
  }

  return { addMask, addBasicAuthMask, maskText, log, getLogs: () =&gt; [...logs] };
}</code></pre>

<p>Run the reference solution quick-check directly to confirm all 4 pillars seal every leak path cleanly:</p>

<pre><code class="language-bash">node chay/sec-7-5-lab/02-loi-giai-va-chuan.mjs</code></pre>

<div class="out">=== LAB 7 LOI GIAI CHUAN — KIEM CHUNG NHANH ===
7.1 Config &amp; Vault: secretBox=[SecretBox:REDACTED] | /.env=404 | /.well-known=200 | v1AfterRevoke=401/KEY_REVOKED
7.2 Scanner &amp; Pre-commit: entropy("abcd")=2 | preCommitEnvExit=1
7.3 Docker &amp; CI Mask: maskedB64="debug_b64=***"
7.4 BFF Proxy &amp; DTO: call1=200/MISS | call2=200/HIT | dtoKeys=id,displayName,role,avatarUrl</div>

<p>Next, run the automated 10-point grading suite against the reference solution (or against your own <code>my-fix.mjs</code> after updating line 29 of <code>03-bo-test-cham-diem.mjs</code>):</p>

<pre><code class="language-bash">node --test chay/sec-7-5-lab/03-bo-test-cham-diem.mjs</code></pre>

<div class="out">✔ Test #1 (1.0d) — Fail-fast config, SecretBox an log, loc env tien trinh con &amp; timingSafeEqual (0.953417ms)
✔ Test #2 (1.0d) — Chan /.env &amp; /.git (giu /.well-known/) + Secret Vault AES-GCM, RBAC &amp; xoay hai pha (1.080708ms)
✔ Test #3 (1.0d) — Quet bi mat Regex + Shannon Entropy &amp; quet xuyen lich su Git da git rm .env (0.839333ms)
✔ Test #4 (1.0d) — Pre-commit hook chan .env/khoa that (cho qua .env.example) &amp; ke hoach xoay truoc don sau (0.242083ms)
✔ Test #5 (1.0d) — Phat hien bi mat trong tang anh Docker co whiteout &amp; 5 luat lint Dockerfile/.dockerignore (0.615875ms)
✔ Test #6 (1.0d) — Bo che log CI chong bypass Base64, URL-encode, Basic Auth, nhieu dong &amp; token dong (0.291417ms)
✔ Test #7 (1.0d) — Audit GitHub Actions: chan set -x, secrets trong run:, pull_request_target, thieu fetch-depth &amp; tag chua ghim SHA (0.562708ms)
✔ Test #8 (1.0d) — Quet ten bien NEXT_PUBLIC_* nhay cam &amp; quet bundle JS, __NEXT_DATA__, SourceMap (.js.map) (0.545834ms)
✔ Test #9 (1.0d) — Proxy backend (BFF): auth 401, chan open-proxy 400, cache MISS/HIT, rate limit 429, che loi 502 &amp; xoay khoa 0-rebuild (0.385167ms)
✔ Test #10 (1.0d) — Loc DTO an toan cho SSR/RSC props (__NEXT_DATA__ sach 0 canh bao) (0.520542ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 80.363667</div>

<h3>🚀 Stretch challenges (for learners going deeper)</h3>
<ol>
  <li><strong>Test the live loopback BFF &amp; zero-rebuild rotation with <code>curl</code> on your machine:</strong> Start the optional local server <code>node chay/sec-7-5-lab/04-server-http-cuc-bo.mjs</code> (listens strictly on <code>127.0.0.1:18578</code>). In a second terminal, probe <code>GET /.env</code> (expect <code>404</code>), <code>GET /.well-known/acme-challenge/demo-token</code> (expect <code>200</code>), <code>GET /api/v1/gifs?q=lab</code> with header <code>X-Demo-User: student-1</code> twice (observe <code>X-Proxy-Cache: MISS</code> → <code>HIT</code>), then trigger runtime rotation via <code>POST /internal/rotate-demo-key</code> with <code>X-Internal-Token: lf_internal_a1b2c3d4e5f60718293a4b5c</code> and confirm zero rebuild is needed! Press <code>Ctrl+C</code> when done.</li>
  <li><strong>Add JSON-escaped secret masking to <code>createSafeCiLogger</code>:</strong> Some CI scripts dump secrets inside JSON strings where <code>/</code>, <code>&quot;</code>, or <code>&#92;</code> are escaped (for example <code>JSON.stringify(raw).slice(1, -1)</code>). Register the JSON-escaped variant inside <code>addMask()</code> and add Test #11 proving JSON-logged secrets are masked cleanly.</li>
  <li><strong>Extend <code>auditGithubWorkflow</code> to check <code>permissions:</code> least privilege:</strong> Flag workflows that omit top-level <code>permissions:</code> or grant overly broad <code>permissions: write-all</code> as <code>CI-006</code>, and verify your hardened OIDC workflow passes with minimal explicit permissions (<code>contents: read</code>, <code>id-token: write</code> only on deploy jobs).</li>
</ol>

<h3>🛠 Project Milestone 7 — Secret-Zero Release Fortress for your course project</h3>
<p>Now apply all four Chapter 7 pillars directly to the course project topic you registered in <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here (1/2)</a> and <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a>. You will build a four-layer <strong>Secret-Zero Release Fortress</strong> inside your repository, continuing directly from Milestones 1–6.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Runtime Config &amp; Server Hygiene</span><span class="lz-v">Centralise fail-fast startup env validation (zero weak fallbacks), provide <code>.env.example</code> with safe placeholders only, block dotfiles in Nginx/static servers (preserving <code>/.well-known/</code>), use <code>crypto.timingSafeEqual</code> for internal/webhook tokens, filter child-process env, and document your two-phase key rotation runbook.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Clean Git History &amp; Pre-commit Guard</span><span class="lz-v">Verify full Git history with <code>gitleaks git --redact</code> (0 leaks), keep <code>.env*</code>/<code>*.pem</code> in <code>.gitignore</code>, install a local pre-commit secret check, enable GitHub Push Protection on your repository, and add a full-history (<code>fetch-depth: 0</code>) secret-scanning CI job.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Hardened Docker &amp; CI/CD Pipeline</span><span class="lz-v">Exclude <code>.env*</code> and <code>.git</code> in <code>.dockerignore</code>, remove every secret from Dockerfile <code>ARG</code>/<code>ENV</code> (use BuildKit <code>--mount=type=secret</code> for private registries), run multi-stage builds with a non-root <code>USER</code>, pass CI secrets via <code>env:</code> only, disable <code>set -x</code>, and pin GitHub Actions to 40-char commit SHAs.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Browser Boundary &amp; BFF Proxy</span><span class="lz-v">Audit every <code>NEXT_PUBLIC_*</code>/<code>VITE_*</code> variable, route all paid or privileged third-party APIs through an authenticated backend proxy (hardcoded upstream base URL, caching, rate limiting, sanitized <code>502</code> errors, runtime env for zero-rebuild rotation), disable <code>productionBrowserSourceMaps</code>, enforce allowlist SSR/RSC DTOs, and lock all four layers with CI regression tests.</span></div>
</div>

<h4>What Milestone 7 means for each suggested topic</h4>
<table>
  <thead>
    <tr><th>#</th><th>Course project topic</th><th>Concrete Milestone 7 hardening deliverables</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>LabFlow — University lab &amp; equipment booking API</strong></td><td>Fail-fast env validation + <code>SecretBox</code>; full-history <code>gitleaks</code> clean + pre-commit hook; multi-stage Dockerfile with <code>.dockerignore</code> &amp; non-root <code>USER node</code> + SHA-pinned CI; BFF proxy for calendar/email/GIF third-party APIs with zero-rebuild rotation &amp; safe user DTOs.</td></tr>
    <tr><td>2</td><td><strong>MiniLMS — Mini course platform &amp; assignment portal</strong></td><td>Strict startup checks for JWT/DB/R2 keys + child-env allowlist around FFmpeg/media workers; clean Git history + CI scan; BuildKit secret mount for private packages; BFF proxy for video/AI grading APIs (no <code>NEXT_PUBLIC_OPENAI_API_KEY</code>!) &amp; stripped instructor/student SSR props.</td></tr>
    <tr><td>3</td><td><strong>CampusWallet — Campus points wallet &amp; mock checkout</strong></td><td>Two-phase rotation runbook + <code>timingSafeEqual</code> on payment webhook/internal secrets; <code>gitleaks</code> guard blocking Stripe/VNPay/MoMo secret keys; zero <code>ARG</code>/<code>ENV</code> secrets in Docker &amp; masked CI logs; only <code>pk_*</code> publishable keys in browser while all payment calls go through backend proxy.</td></tr>
    <tr><td>4</td><td><strong>StudyHub — Q&amp;A social network &amp; Markdown notes</strong></td><td>Fail-fast config + Nginx dotfile block keeping <code>/.well-known/</code>; pre-commit + full-history CI secret scan; hardened Dockerfile + SHA-pinned GitHub Actions; backend proxy <code>/api/v1/gifs</code> / link-metadata API keeping keys server-side with cache &amp; rate limit, plus disabled public source maps.</td></tr>
    <tr><td>5</td><td><strong>ClinicDesk — Clinic appointment &amp; patient records portal</strong></td><td>Encrypted runtime vault/<code>/run/secrets/</code> pattern + clean audit logs (no patient/secret values in logs); clean Git history &amp; Push Protection; non-root Docker + masked CI; backend proxy for SMS/email reminder providers &amp; strict allowlist DTOs keeping patient IDs/secrets out of <code>__NEXT_DATA__</code>.</td></tr>
    <tr><td>6</td><td><strong>TeamVault — Group project file &amp; link sharing portal</strong></td><td>Strict env validation + filtered env when spawning thumbnail/archive tools; pre-commit blocking accidental <code>.env</code>/<code>*.pem</code> commits; BuildKit multi-stage Docker + <code>trivy</code> secret scan in CI; server-side R2 signing keys only, zero secret <code>NEXT_PUBLIC_*</code> vars, and disabled <code>.js.map</code> exposure.</td></tr>
    <tr><td>7</td><td><strong>Self-chosen topic</strong></td><td>Apply all four Secret-Zero layers across your runtime config, Git history, Docker/CI pipeline, and frontend/BFF boundary; document every secret inventory &amp; rotation procedure in <code>README.md</code>.</td></tr>
  </tbody>
</table>

<div class="callout ok">
  <p><strong>🎯 Done when (Milestone 7 Checklist):</strong></p>
  <ul>
    <li>Your repository has fail-fast env validation + <code>.env.example</code>, passes <code>gitleaks</code> on full Git history (<code>0</code> leaks), builds cleanly with a hardened multi-stage Dockerfile + <code>.dockerignore</code> + SHA-pinned CI workflow, and routes every privileged third-party API through a hardened BFF proxy with zero secret <code>NEXT_PUBLIC_*</code> vars or public <code>.js.map</code> files.</li>
    <li><code>docs/milestone-7-secrets-fortress.md</code> contains your secret inventory (where each secret lives, who can read it, and its two-phase rotation runbook) plus before/after scan and test outputs.</li>
    <li>Push your commit or tag (for example <code>milestone-7-secrets-fortress</code>) and submit the repository link + tag below.</li>
  </ul>
</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/sec-7-5-lab/01-starter-lo-hong.mjs</code> and confirm all 8 output lines (<code>[1]</code>–<code>[8]</code>) summarizing the 10 Chapter 7 secret-leak and misconfiguration groups mapped to Tests <code>#1</code>–<code>#10</code> on your machine.</li>
    <li>Open the pre-scaffolded <code>chay/sec-7-5-lab/my-fix.mjs</code> (which already exports all 19 signatures throwing <code>Error(&apos;TODO&apos;)</code>), switch line 29 of <code>chay/sec-7-5-lab/03-bo-test-cham-diem.mjs</code> to import from <code>./my-fix.mjs</code>, and run <code>node --test chay/sec-7-5-lab/03-bo-test-cham-diem.mjs</code> to see all 10 tests fail cleanly with <code>TODO</code> instead of missing-export errors.</li>
    <li>Implement the 19 exported symbols test by test (starting with Test #1 and working through Test #10), re-running <code>node --test chay/sec-7-5-lab/03-bo-test-cham-diem.mjs</code> after each test until you hit <code>pass 10</code>, <code>fail 0</code>.</li>
    <li>Deliberately break one guard in <code>02-loi-giai-va-chuan.mjs</code> — for example remove Base64 registration inside <code>createSafeCiLogger</code> or skip the <code>Object.hasOwn(query, &apos;url&apos;)</code> check inside <code>createSafeThirdPartyProxy</code> — re-run <code>node --test chay/sec-7-5-lab/03-bo-test-cham-diem.mjs</code> to watch the exact regression test turn red, then restore it.</li>
  </ol>
  <p><strong>Done when:</strong> <code>node --test chay/sec-7-5-lab/03-bo-test-cham-diem.mjs</code> prints <code>tests 10</code>, <code>pass 10</code>, <code>fail 0</code> against your own <code>my-fix.mjs</code>, and you have verified that weakening a single guard triggers an immediate test failure.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Fail-Fast Config Validation</span><span class="v">Validating required secrets and formats at startup and crashing immediately rather than falling back to weak hardcoded defaults like dev-secret.</span></div>
  <div class="kv"><span class="k">Two-Phase Key Rotation</span><span class="v">Zero-downtime rotation that first stages and deploys a new key version alongside the old one, then revokes the old version and verifies 401 KEY_REVOKED.</span></div>
  <div class="kv"><span class="k">Shannon Entropy (H)</span><span class="v">Information-theoretic measure of randomness in bits per character used by secret scanners to spot high-entropy tokens that lack known prefixes.</span></div>
  <div class="kv"><span class="k">git-filter-repo</span><span class="v">Modern Git history rewriting tool recommended over deprecated git filter-branch to scrub leaked secret blobs after keys have been rotated.</span></div>
  <div class="kv"><span class="k">OverlayFS Whiteout (.wh.*)</span><span class="v">Marker file created by Docker when deleting a file in an upper image layer — hiding it from ls while leaving the original secret readable in lower layers.</span></div>
  <div class="kv"><span class="k">BuildKit Secret Mount (--mount=type=secret)</span><span class="v">Temporary in-memory secret mount for a single Docker RUN instruction so build credentials never enter image layers, docker history, or provenance metadata.</span></div>
  <div class="kv"><span class="k">Commit SHA Pinning</span><span class="v">Referencing third-party GitHub Actions by their immutable 40-character Git commit hash instead of mutable tags like @v4 to prevent supply-chain hijacks.</span></div>
  <div class="kv"><span class="k">Backend-for-Frontend (BFF) Proxy</span><span class="v">Authenticated server-side route that holds third-party API keys in runtime env, caches responses, enforces rate limits, blocks open-proxy SSRF, and enables zero-rebuild rotation.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Chapter 7 protects secrets across their entire lifecycle: runtime memory and vaults (7.1), Git history and pre-commit hooks (7.2), Docker image layers and CI/CD logs (7.3), and the browser trust boundary (7.4).</li>
  <li>Fail fast on missing/weak secrets, wrap them in redacting containers like <code>SecretBox</code>, allowlist child-process <code>env</code>, compare internal tokens with <code>crypto.timingSafeEqual</code>, and block dotfiles while keeping <code>/.well-known/</code>.</li>
  <li>Git commits and Docker image layers are immutable: <code>git rm .env</code> and <code>RUN rm -f .env</code> never erase leaked secrets — always <strong>rotate first (two-phase)</strong>, then rewrite with <code>git-filter-repo</code> or rebuild cleanly with <code>.dockerignore</code> and BuildKit <code>--mount=type=secret</code>.</li>
  <li>Naive CI log masking breaks on Base64, URL-encoding, Basic Auth, multi-line secrets, and unmasked dynamic tokens; pair multi-variant masking with <code>env:</code> bindings, no <code>set -x</code>, <code>fetch-depth: 0</code>, and 40-char commit SHA pinning.</li>
  <li>Anything sent to the browser (<code>NEXT_PUBLIC_*</code>, JS bundles, <code>__NEXT_DATA__</code>, <code>.js.map</code>) is public: move privileged third-party API keys behind a hardened BFF proxy for caching, rate limiting, open-proxy SSRF defence, and zero-rebuild rotation.</li>
  <li>Lock all four pillars into fast automated regression tests so future refactors, Dockerfile edits, or workflow updates can never silently re-open a secret leak.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Official 2025 classification linking Chapter 7 across A02 (Security Misconfiguration), A03 (Software Supply Chain Failures), A04 (Cryptographic Failures), and A07 (Authentication Failures).</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OWASP Secrets Management Cheat Sheet</span><span class="lc-sub">End-to-end engineering checklist for secret storage, encryption at rest, least-privilege access, audit logging, and safe key rotation.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Gitleaks — Official Secret Scanner</span><span class="lc-sub">Open-source CLI for scanning full Git history, staged pre-commit diffs, and CI pipelines using regex + entropy rules and .gitleaks.toml.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/build/building/secrets/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Docker Docs — BuildKit Build Secrets</span><span class="lc-sub">Official guide to --mount=type=secret and why ARG/ENV leak secrets into docker history, image layers, and provenance attestations.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">OWASP Docker Security Cheat Sheet</span><span class="lc-sub">Production rules for .dockerignore, non-root USER, minimal base images, runtime secret mounts, and container image scanning.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-boot/reference/features/external-config.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring Boot Externalized Configuration</span><span class="lc-sub">Official reference for environment precedence, configtree:/run/secrets/, and @ConfigurationProperties + @Validated fail-fast checks.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-7-6-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 7.6 — Chapter 7 Quiz (8 scenario questions)</span><span class="lc-sub">Test your reflexes on .env, Git history leaks, Docker layers, CI log masking, and NEXT_PUBLIC_* before moving to Chapter 8 (Supply chain and dependencies).</span></span>
</a>
<a class="link-card" href="/courses/devsecops">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Related course: DevSecOps — Security in CI/CD</span><span class="lc-sub">Go deeper into automated secret scanning, OIDC workload identity, container signing, and hardened CI/CD pipelines.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.5 · Lab &amp; Mốc dự án 7</span>
<h2>Phá, vá và chấm điểm một dây chuyền phát hành lộ bí mật qua .env, Git, Docker/CI và Next.js — rồi dựng Pháo đài Secret-Zero cho dự án của bạn</h2>
<p class="lead">Hãy hình dung dây chuyền phát hành của một ứng dụng web hiện đại như một <strong>chuỗi cửa ra vào một chiều</strong>: tệp cấu hình lúc chạy, lịch sử Git, tầng ảnh Docker, nhật ký CI và trình duyệt người dùng — ở bất kỳ cánh cửa nào, một bí mật đã lọt ra ngoài thì không bao giờ rút ngược lại được. Qua Bài 7.1 đến Bài 7.4, bạn đã thấy một khoá API hay bí mật ký token thoát qua từng cánh cửa ấy ra sao: nằm trong giá trị dự phòng yếu hoặc đường dẫn công khai <code>/.env</code>, sống mãi trong đối tượng blob của lịch sử Git dù đã <code>git rm .env</code>, ẩn dưới lớp nhãn xoá (whiteout) của ảnh Docker hay vượt mặt bộ che log CI bằng Base64, rồi bị dán thẳng vào mã JavaScript trình duyệt qua <code>NEXT_PUBLIC_*</code>. Ở bài lab tổng hợp Chương 7 này, bạn ghép cả 4 trụ cột vào một phiếu việc thật: tái hiện 10 nhóm lỗ hổng lộ bí mật và cấu hình sai trên dây chuyền phát hành của LabFlow (tóm gọn trong 8 dòng output khởi đầu), vá sạch từng điểm, đạt trọn 10/10 trên bộ test chấm điểm tự động và hoàn thành Mốc dự án 7 cho đề tài xuyên suốt của mình.</p>

<h3>Bối cảnh &amp; phiếu việc thật: tăng cứng dây chuyền LabFlow Release &amp; Configuration Pipeline trước ngày ra mắt</h3>
<p>Hãy tưởng tượng bạn bước vào sprint thứ ba kết hợp backend và DevOps trong nhóm phát triển <strong>LabFlow</strong> — cổng đặt phòng lab và thiết bị trường học xây bằng Node.js, Next.js, PostgreSQL, Docker và GitHub Actions. Ngay trước ngày chốt bản phát hành (deployment freeze), kỹ sư bảo mật ứng dụng (AppSec) mở một phiếu việc mức chặn phát hành (release-blocking P0 ticket): dịch vụ <strong>Release &amp; Media Pipeline (Dây chuyền Phát hành &amp; Đa phương tiện)</strong> đang dính <strong>10 lỗ hổng quản lý bí mật và cấu hình (secrets &amp; configuration vulnerabilities)</strong> trải dài từ lúc nạp biến môi trường khi khởi chạy, lịch sử Git và móc kiểm trước khi commit (pre-commit hook), tầng ảnh Docker và luồng CI/CD, cho tới ranh giới tin cậy của trình duyệt.</p>

<p>Bạn có thể hình dung 4 trụ cột phòng thủ này như <strong>4 vòng bảo vệ chiếc két sắt tổng của văn phòng in ấn và đặt phòng tại trường đại học</strong>. Vòng 1 (<strong>Vệ sinh cấu hình lúc chạy &amp; két bí mật</strong>) khoá mã két vào chiếc hộp chống rò tự dừng ngay nếu thiếu mã, giấu kín cửa <code>/.env</code> và <code>/.git</code> khỏi người qua đường (nhưng vẫn mở cửa <code>/.well-known/</code> cho chứng chỉ HTTPS Let&apos;s Encrypt), lọc sạch mã két trước khi giao việc cho thợ phụ như <code>ffmpeg</code>, và đổi mã két theo hai pha để khách đang giao dịch không bị đuổi ra giữa chừng. Vòng 2 (<strong>Lịch sử Git &amp; rào chắn pre-commit</strong>) ghi nhớ rằng Git là cuốn sổ cái kế toán không thể tẩy xoá — xé trang 2 không làm biến mất trang 1 — nên bạn quét xuyên mọi commit bằng mẫu nhận diện và độ hỗn loạn Shannon (Shannon entropy), chặn bí mật ngay trước khi commit, và luôn <strong>xoay khoá trước, dọn lịch sử sau</strong> bằng <code>git-filter-repo</code>. Vòng 3 (<strong>Tầng ảnh Docker &amp; log CI/CD</strong>) coi ảnh Docker như chồng tấm kính trong suốt (dán miếng đề-can che ở tấm 3 không xoá được mực viết ở tấm 2), chỉ đưa khoá lúc build qua ống dẫn bí mật tạm của BuildKit, che đủ biến thể Base64/URL/Basic-Auth/nhiều dòng trong log CI, và ghim chặt GitHub Actions theo mã băm commit SHA 40 ký tự. Vòng 4 (<strong>Ranh giới tin cậy trình duyệt</strong>) coi mọi thứ gửi xuống trình duyệt như in công khai sau tờ thực đơn quán cà phê — giữ khoá API bên thứ ba sau quầy proxy backend (BFF — Backend-for-Frontend) có bộ nhớ đệm (cache), giới hạn tần suất (rate limit), chặn proxy mở chống SSRF và xoay khoá không cần build lại frontend, đồng thời lọc bỏ trường nhạy cảm khỏi dữ liệu SSR/RSC và tắt bản đồ mã nguồn công khai (source map).</p>

<div class="callout warn">
  <p><strong>Luật đạo đức &amp; an toàn:</strong> Mọi mô phỏng rò rỉ, máy quét bí mật và kiểm thử proxy trong bài lab này đều dùng khoá giả định rõ ràng (như <code>AKIAIOSFODNN7EXAMPLE</code> và <code>lf_giphy_v1_demo_key_11223344</code>) và chạy hoàn toàn trong tiến trình Node.js cục bộ hoặc trên máy chủ vòng lặp (loopback) của chính bạn tại <code>127.0.0.1</code>. Tuyệt đối không quét kho mã của người khác để thu thập khoá thật, và không dò thử <code>/.env</code> hay <code>/.git/config</code> trên bất kỳ máy chủ nào bạn không sở hữu hoặc chưa có văn bản cho phép.</p>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-7-5-lab-a1.webp" alt="Minh hoạ Pháo đài Vòng đời Bí mật bốn trụ cột của Chương 7: két sắt cấu hình lúc chạy lọc đường dẫn tĩnh và tiến trình con, kính lúp quét chuỗi commit Git kết hợp ổ khoá xoay hai pha, các tầng kính ảnh Docker trong suốt dùng ống truyền bí mật tạm lúc build cùng con lăn che log CI tự động, và bức tường ranh giới giữ khoá API bên thứ ba sau quầy proxy backend thay vì gửi ra trình duyệt công khai."></p>
<p>Hình minh hoạ trên cho thấy 4 vòng phòng thủ khớp chặt nhau xuyên suốt vòng đời một bí mật: cấu hình lúc chạy nằm kín trong RAM và két mã hoá, Git chặn rò từ trước lúc commit và xoay khoá ngay khi lộ, Docker/CI giữ sạch tầng ảnh và nhật ký, còn bức tường ranh giới ngăn bí mật lọt xuống gói mã trình duyệt.</p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Trụ cột 1 · Cấu hình lúc chạy, .env &amp; Két bí mật (Bài 7.1 · Test #1–#2)</div>
      <div class="lz-nsub">Kiểm hợp lệ kiểu hỏng-sớm (fail-fast) không dùng mặc định yếu, bọc bí mật trong <code>SecretBox</code> (che sạch <code>toString</code>/<code>toJSON</code>/<code>util.inspect</code>), lọc danh sách trắng <code>env</code> tiến trình con, so token nội bộ bằng <code>crypto.timingSafeEqual</code>, chặn <code>/.env</code> &amp; <code>/.git</code> nhưng giữ <code>/.well-known/</code>, và chạy két AES-256-GCM có phân quyền RBAC, xoay khoá hai pha và nhật ký kiểm toán sạch.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Trụ cột 2 · Lịch sử Git, Máy quét Entropy &amp; Pre-commit (Bài 7.2 · Test #3–#4)</div>
      <div class="lz-nsub">Tính độ hỗn loạn Shannon <code>H(X)</code>, bắt tiền tố cấu trúc (<code>AKIA…</code>, <code>ghp_…</code>, <code>sk_live_…</code>, <code>lf_internal_…</code>, tiêu đề PEM) và chuỗi gán entropy cao trong khi tôn trọng <code>gitleaks:allow</code> và che bớt bản xem trước, quét xuyên lịch sử commit qua cả <code>git rm .env</code>, chặn tệp <code>.env</code>/bí mật ở pre-commit (cho qua <code>.env.example</code>), và ép thứ tự Xoay trước → <code>git-filter-repo</code> sau.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Trụ cột 3 · Tầng ảnh Docker, BuildKit Secrets &amp; Tăng cứng CI/CD (Bài 7.3 · Test #5–#7)</div>
      <div class="lz-nsub">Soi tầng OverlayFS xuyên qua nhãn xoá <code>.wh..env</code>, áp 5 luật kiểm Dockerfile/<code>.dockerignore</code> (<code>DKR-001</code>..<code>005</code>) với BuildKit <code>--mount=type=secret</code> và <code>USER</code> không phải root, che bản gốc + Base64 + URL-encode + Basic Auth + nhiều dòng + token động trong log CI, và rà soát GitHub Actions chống <code>set -x</code>, nội suy <code>&#36;{{ secrets.* }}</code> trong shell, <code>pull_request_target</code>, thiếu <code>fetch-depth: 0</code> và tag chưa ghim SHA.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Trụ cột 4 · Biên giới Trình duyệt, Proxy BFF &amp; DTO An toàn (Bài 7.4 · Test #8–#10)</div>
      <div class="lz-nsub">Bắt biến <code>NEXT_PUBLIC_*</code>/<code>VITE_*</code> mang tên nhạy cảm, quét bundle JS đã build, <code>__NEXT_DATA__</code> và tệp <code>.js.map</code>/<code>sourceMappingURL</code>, đưa API bên thứ ba qua proxy BFF tăng cứng (<code>401</code> xác thực, <code>400</code> chặn proxy mở, cache <code>MISS</code>/<code>HIT</code>, <code>429</code> giới hạn tần suất, <code>502</code> che lỗi gốc, xoay khoá V1→V2 không cần rebuild), và chiếu DTO danh sách trắng đóng băng cho SSR/RSC.</div>
    </div>
  </div>
</div>

<h3>Yêu cầu bài lab (theo thứ tự)</h3>
<p>Toàn bộ tệp lab nằm trong thư mục <code>chay/sec-7-5-lab/</code> và chạy thuần trên Node.js 22+ không cần cài bất kỳ gói npm nào. Để bạn có thể bắt tay viết ngay thay vì phải tự dựng từ tệp trống, tệp <code>chay/sec-7-5-lab/my-fix.mjs</code> đã được <strong>dựng khung sẵn</strong> với đủ 19 chữ ký xuất ra (export) mà bộ chấm điểm gọi tới (<code>SecretBox</code>, <code>loadStrictConfig</code>, <code>buildSafeChildEnv</code>, <code>verifyInternalToken</code>, <code>serveSafeStaticPath</code>, <code>createTwoPhaseKeyVault</code>, <code>shannonEntropy</code>, <code>scanSecrets</code>, <code>auditGitCommitHistory</code>, <code>evaluatePreCommitDiff</code>, <code>planLeakIncidentResponse</code>, <code>inspectImageLayersForLeaks</code>, <code>auditDockerBundle</code>, <code>createSafeCiLogger</code>, <code>auditGithubWorkflow</code>, <code>auditClientEnvNames</code>, <code>scanBuiltFrontendArtifacts</code>, <code>createSafeThirdPartyProxy</code>, <code>projectSafePublicUserDto</code>) — mỗi thân hàm hiện ném sẵn <code>new Error(&apos;TODO: ...&apos;)</code> kèm chú thích đầu vào/đầu ra cho từng test. Bạn hãy đổi ngay dòng 29 của <code>03-bo-test-cham-diem.mjs</code> sang <code>&apos;./my-fix.mjs&apos;</code> để bộ test chạy mượt không bị lỗi thiếu export, rồi hoàn thiện dần từng bài một từ yêu cầu 1 tới yêu cầu 10 (thấy điểm xanh tăng từng bước từ <code>0/10</code> lên <code>10/10</code>):</p>

<ol>
  <li><strong>Cấu hình hỏng-sớm (fail-fast), <code>SecretBox</code>, lọc <code>env</code> tiến trình con &amp; <code>timingSafeEqual</code> (Test #1):</strong> Trong <code>loadStrictConfig(env)</code>, ném lỗi ngay khi thiếu <code>JWT_SECRET</code> (<code>ERR_MISSING_JWT_SECRET</code>), ngắn hơn 32 ký tự hoặc trùng chuỗi mẫu cấm như <code>dev-secret</code>/<code>changeme</code> (<code>ERR_WEAK_JWT_SECRET</code>), hay khi <code>DATABASE_URL</code>/<code>INTERNAL_TOKEN</code> sai chuẩn. Bọc bí mật trong lớp <code>SecretBox</code> dùng trường riêng tư <code>#value</code> sao cho <code>String()</code>, <code>JSON.stringify()</code> và <code>util.inspect()</code> đều in <code>[SecretBox:REDACTED]</code> còn <code>.reveal()</code> mới trả bản rõ. Viết <code>buildSafeChildEnv()</code> dùng <code>Object.create(null)</code> chỉ giữ danh sách trắng (<code>PATH</code>, <code>LANG</code>, <code>TZ</code>) và viết <code>verifyInternalToken()</code> dùng <code>crypto.timingSafeEqual</code> (so độ dài byte UTF-8 trước).</li>
  <li><strong>Chặn dotfile web root (giữ <code>/.well-known/</code>) &amp; Két bí mật AES-256-GCM xoay hai pha (Test #2):</strong> Trong <code>serveSafeStaticPath(rawPath)</code>, giải mã phần trăm URL (bắt cả <code>/%2eenv</code>), chặn <code>/.env</code>, <code>/.git/config</code> và <code>/debug/config</code> bằng mã <code>404</code>, nhưng vẫn phục vụ <code>/.well-known/acme-challenge/...</code> và tài nguyên công khai thường bằng <code>200</code>. Trong <code>createTwoPhaseKeyVault()</code>, mã hoá bí mật bằng AES-256-GCM (IV ngẫu nhiên 12 byte + thẻ xác thực auth tag), ép kiểm quyền RBAC (<code>403</code> cho vai trò lạ), hỗ trợ xoay hai pha (<code>stageNewVersion</code> giữ cả v1 lẫn v2 đều hợp lệ lúc triển khai dần; <code>revokeVersion</code> làm v1 nhận <code>401 KEY_REVOKED</code> trong khi v2 vẫn trả <code>200</code>), và giữ nhật ký kiểm toán sạch hoàn toàn không lộ chuỗi bí mật bản rõ.</li>
  <li><strong>Máy quét Regex + Độ hỗn loạn Shannon &amp; quét xuyên lịch sử Git (Test #3):</strong> Viết <code>shannonEntropy(str)</code> trả đúng <code>0</code> cho <code>&apos;aaaa&apos;</code>, <code>1</code> cho <code>&apos;aabb&apos;</code> và <code>2</code> cho <code>&apos;abcd&apos;</code>. Trong <code>scanSecrets()</code>, phát hiện các tiền tố có cấu trúc (<code>AKIA</code>, <code>ghp_</code>, <code>sk_live_</code>, <code>lf_internal_</code>, tiêu đề khoá riêng PEM) cộng phép gán entropy cao (&ge; 3,5 bit/ký tự), bỏ qua dòng có <code>gitleaks:allow</code>, và che bớt bản xem trước (<code>AKIA****MPLE</code>) để chính output máy quét không làm lộ bí mật. Trong <code>auditGitCommitHistory(commits)</code>, quét mọi commit trong chuỗi để bí mật đã xoá ở commit #2 vẫn bị tóm ở commit #1.</li>
  <li><strong>Đánh giá pre-commit hook &amp; kế hoạch ứng cứu Xoay-Trước-Dọn-Sau (Test #4):</strong> Trong <code>evaluatePreCommitDiff(stagedFiles)</code>, chặn tệp <code>.env</code> và mã chứa bí mật đang staged với <code>{ allowed: false, exitCode: 1 }</code>, nhưng cho qua tệp mẫu <code>.env.example</code> và mã đọc <code>process.env.*</code> với <code>{ allowed: true, exitCode: 0 }</code>. Trong <code>planLeakIncidentResponse()</code>, trả kế hoạch 4 bước đặt <code>ROTATE_AND_REVOKE_KEY</code> ở bước 1, <code>AUDIT_USAGE_LOGS</code> ở bước 2, <code>REWRITE_HISTORY_GIT_FILTER_REPO</code> ở bước 3 (chỉ định <code>git-filter-repo</code> thay vì <code>git filter-branch</code> đã lỗi thời) và <code>FORCE_PUSH_AND_NOTIFY_TEAM</code> ở bước 4.</li>
  <li><strong>Soi tầng OverlayFS Docker qua nhãn xoá &amp; 5 luật kiểm Dockerfile/<code>.dockerignore</code> (Test #5):</strong> Trong <code>inspectImageLayersForLeaks(layers)</code>, quét độc lập từng tầng ảnh để <code>/app/.env</code> ở tầng 1 vẫn bị bắt dù tầng 2 có nhãn xoá <code>/app/.wh..env</code>. Trong <code>auditDockerBundle(dockerfile, dockerignore)</code>, kiểm đủ <code>DKR-001</code> (<code>COPY . .</code> phải có <code>.env</code> và <code>.git</code> trong <code>.dockerignore</code>), <code>DKR-002</code> (cấm <code>ARG</code>/<code>ENV</code> mang tên bí mật), <code>DKR-003</code> (cấm mẫu phản tác dụng <code>RUN rm ... .env</code>), <code>DKR-004</code> (cấm URL nhúng mật khẩu và <code>npm config set _authToken=</code>), và <code>DKR-005</code> (tầng chạy cuối phải dùng <code>USER</code> không phải root), trả về <code>0</code> lỗi trên bộ BuildKit multi-stage đã tăng cứng.</li>
  <li><strong>Bộ che log CI đa biến thể phá 4 chiêu vượt rào kinh điển (Test #6):</strong> Trong <code>createSafeCiLogger(initialSecrets)</code>, tự động che chuỗi gốc, bản mã hoá Base64, bản mã hoá URL (URL-encode), từng dòng riêng của bí mật nhiều dòng (như khoá PEM), cặp HTTP Basic Auth <code>user:pass</code> + Base64 qua <code>addBasicAuthMask(user, pass)</code>, và token sinh động đăng ký qua <code>addMask(token)</code> <em>trước khi</em> in log.</li>
  <li><strong>Bộ kiểm soát 5 luật cho GitHub Actions workflow (Test #7):</strong> Trong <code>auditGithubWorkflow(yamlText)</code>, bắt đủ <code>CI-001</code> (<code>set -x</code> / <code>xtrace</code>), <code>CI-002</code> (nội suy trực tiếp <code>&#36;{{ secrets.* }}</code> vào câu lệnh shell <code>run:</code> thay vì truyền qua <code>env:</code>), <code>CI-003</code> (<code>pull_request_target</code> kết hợp checkout mã từ nhánh PR chưa tin cậy), <code>CI-004</code> (job quét bí mật thiếu <code>fetch-depth: 0</code> trên <code>actions/checkout</code>), và <code>CI-005</code> (tag action thả nổi thay vì ghim commit SHA 40 ký tự). Trả <code>0</code> lỗi trên workflow đã tăng cứng.</li>
  <li><strong>Rà biến <code>NEXT_PUBLIC_*</code> &amp; quét gói frontend/source map đã build (Test #8):</strong> Trong <code>auditClientEnvNames(envObj)</code>, bắt các biến có tiền tố client (<code>NEXT_PUBLIC_*</code>, <code>VITE_*</code>, <code>REACT_APP_*</code>, <code>NUXT_PUBLIC_*</code>) mang tên nhạy cảm (trừ danh sách cho phép rõ ràng như <code>NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code> và <code>NEXT_PUBLIC_APP_URL</code>). Trong <code>scanBuiltFrontendArtifacts(filesMap)</code>, bắt tệp <code>.js.map</code> và chỉ thị <code>sourceMappingURL</code> công khai (<code>FE-004</code>), tiền tố bí mật bị dán cứng (<code>FE-002</code>), và chuỗi kết nối CSDL hoặc trường người dùng nhạy cảm lọt vào <code>__NEXT_DATA__</code> (<code>FE-003</code>).</li>
  <li><strong>Proxy backend (BFF) tăng cứng xoay khoá không cần rebuild (Test #9):</strong> Trong <code>createSafeThirdPartyProxy()</code>, ép <code>401 AUTH_REQUIRED</code> khi chưa đăng nhập, chặn tham số <code>?url=</code>/<code>?target=</code> bằng <code>400 OPEN_PROXY_FORBIDDEN</code> (chặn SSRF), kiểm hợp lệ truy vấn <code>q</code>, giữ <code>getApiKey()</code> kín phía máy chủ, trả cache <code>X-Proxy-Cache: MISS</code> → <code>HIT</code>, ép giới hạn tần suất theo người dùng (<code>429 RATE_LIMIT_EXCEEDED</code>), che lỗi từ máy chủ đích thành <code>502 UPSTREAM_UNAVAILABLE</code> (lộ 0 byte khoá), và hồi phục ngay <code>200</code> khi đổi <code>getApiKey()</code> từ V1 đã thu hồi sang V2 mà không cần build lại frontend.</li>
  <li><strong>Chiếu DTO danh sách trắng cho SSR/RSC props (Test #10):</strong> Trong <code>projectSafePublicUserDto(dbUser)</code>, chỉ chiếu đúng <code>{ id, displayName, role, avatarUrl }</code>, đóng băng đối tượng trả về, loại sạch <code>passwordHash</code>, <code>mfaSecret</code>, <code>apiSecret</code> và <code>internalToken</code>, và chứng minh nhúng DTO đó vào <code>__NEXT_DATA__</code> mô phỏng cho ra <code>0</code> cảnh báo khi quét bằng <code>scanBuiltFrontendArtifacts()</code>.</li>
</ol>

<h3>Mã khởi đầu — chạy và xem 8 dòng output gộp 10 nhóm lỗ hổng bí mật Chương 7</h3>
<p>Trước khi viết bất kỳ dòng phòng thủ nào, hãy chạy tệp khởi đầu cố ý cài sẵn lỗ hổng <code>chay/sec-7-5-lab/01-starter-lo-hong.mjs</code> để tận mắt chứng kiến từng đường rò rỉ xảy ra ngay trên máy bạn (chạy hoàn toàn trong tiến trình Node.js, không cần mở cổng mạng, kết quả đồng nhất trên macOS, Windows và Linux):</p>

<pre><code class="language-bash">node chay/sec-7-5-lab/01-starter-lo-hong.mjs</code></pre>

<div class="out">=== LAB 7 STARTER — 8 DONG TOM TAT 10 NHOM LO HONG BI MAT &amp; CAU HINH CHUONG 7 ===
[1] Fallback yeu &amp; ro /.env: jwtSecret=dev-secret | GET /.env -&gt; status=200
[2] Ro process.env sang tien trinh con: childHasDbUrl=true, childHasJwt=true
[3] Git rm .env: headOnlyClean=true, secretStillInCommit1=true
[4] Docker RUN rm -f .env: envVisibleInLs=false, secretStillInLayer2=true
[5] CI log mask bypass (Base64): leakedBase64=true, output="debug_b64=bGZfY2lfZGVtb19zZWNyZXRfOTk0NA=="
[6] NEXT_PUBLIC_* &amp; SourceMap: stripeInBundle=true, mapShipped=true
[7] SSR __NEXT_DATA__ lo truong nhay cam: leaksPasswordHash=true, leaksInternalToken=true
[8] Goi thang GIPHY sau xoay khoa V1-&gt;V2: status=403, error=REVOKED_KEY_OUTAGE_NEED_FRONTEND_REBUILD</div>

<p>Lưu ý rằng tệp khởi đầu in ra <strong>8 dòng tóm tắt (<code>[1]</code>–<code>[8]</code>), gộp đủ 10 nhóm lỗi &amp; bài kiểm tra (Test <code>#1</code>–<code>#10</code>)</strong> — một số dòng gộp hai lỗ hổng đi liền nhau (ví dụ dòng <code>[1]</code> gộp fallback yếu + lộ <code>/.env</code>, dòng <code>[6]</code> gộp <code>NEXT_PUBLIC_*</code> + lộ tệp <code>.js.map</code>) hoặc nối thẳng hiện tượng rò rỉ với cả test phát hiện lẫn test phòng ngừa. Dùng bảng ánh xạ ngắn dưới đây để đối chiếu từng dòng output sang đúng bài test chấm điểm:</p>

<table>
  <thead>
    <tr><th>Dòng output starter</th><th>Nhóm lỗ hổng tái hiện</th><th>Bài test chấm điểm tương ứng</th></tr>
  </thead>
  <tbody>
    <tr><td><code>[1]</code></td><td>Giá trị fallback yếu (<code>dev-secret</code>) + lộ <code>/.env</code> (<code>200</code>)</td><td>Test <strong>#1</strong> (cấu hình fail-fast) &amp; Test <strong>#2</strong> (chặn dotfile + Vault)</td></tr>
    <tr><td><code>[2]</code></td><td>Tiến trình con thừa hưởng <code>DATABASE_URL</code> &amp; <code>JWT_SECRET</code> từ <code>process.env</code></td><td>Test <strong>#1</strong> (<code>buildSafeChildEnv</code> + <code>SecretBox</code> + <code>timingSafeEqual</code>)</td></tr>
    <tr><td><code>[3]</code></td><td>Chỉ kiểm <code>HEAD</code> bỏ sót <code>AKIA…</code> còn sống ở commit #1 sau <code>git rm .env</code></td><td>Test <strong>#3</strong> (quét lịch sử Git + entropy) &amp; Test <strong>#4</strong> (pre-commit + Xoay trước dọn sau)</td></tr>
    <tr><td><code>[4]</code></td><td>Docker <code>RUN rm -f .env</code> chỉ tạo nhãn xoá <code>.wh..env</code>, tầng 2 vẫn giữ <code>.env</code></td><td>Test <strong>#5</strong> (soi tầng OverlayFS + 5 luật Dockerfile/<code>.dockerignore</code>)</td></tr>
    <tr><td><code>[5]</code></td><td>Base64 vượt mặt bộ che log CI đơn giản (đi cùng lỗi vệ sinh workflow CI)</td><td>Test <strong>#6</strong> (che log CI đa biến thể) &amp; Test <strong>#7</strong> (audit GitHub Actions)</td></tr>
    <tr><td><code>[6]</code></td><td><code>NEXT_PUBLIC_STRIPE_SECRET_KEY</code> dán vào <code>main.js</code> + lộ tệp <code>.js.map</code></td><td>Test <strong>#8</strong> (rà <code>NEXT_PUBLIC_*</code> + quét bundle &amp; source map)</td></tr>
    <tr><td><code>[7]</code></td><td>SSR <code>__NEXT_DATA__</code> đổ luôn <code>passwordHash</code> &amp; <code>internalToken</code> ra trình duyệt</td><td>Test <strong>#8</strong> (quét rò SSR) &amp; Test <strong>#10</strong> (lọc DTO danh sách trắng <code>projectSafePublicUserDto</code>)</td></tr>
    <tr><td><code>[8]</code></td><td>Trình duyệt gọi thẳng GIPHY chết <code>403</code> sau khi xoay khoá V1→V2</td><td>Test <strong>#9</strong> (proxy backend BFF xoay khoá 0-rebuild)</td></tr>
  </tbody>
</table>

<p>Hãy đọc kỹ từng dấu hiệu báo động đỏ trong output chạy thật ở trên:</p>
<ul>
  <li><strong>Dòng [1]–[2] (Bài 7.1):</strong> Thiếu biến môi trường nhưng ứng dụng âm thầm lùi về <code>dev-secret</code> thay vì dừng ngay lúc khởi động; yêu cầu <code>/.env</code> trả HTTP <code>200</code> mang nguyên bí mật production; và tiến trình con mới sinh thừa hưởng luôn <code>DATABASE_URL</code> cùng <code>JWT_SECRET</code> từ <code>process.env</code>.</li>
  <li><strong>Dòng [3] (Bài 7.2):</strong> Kiểm tra mỗi <code>HEAD</code> tuyên bố kho mã &ldquo;sạch&rdquo; sau lệnh <code>git rm .env</code>, nhưng commit #1 vẫn giữ nguyên vẹn <code>AKIAIOSFODNN7EXAMPLE</code> trong lịch sử Git.</li>
  <li><strong>Dòng [4]–[5] (Bài 7.3):</strong> Chạy <code>ls /app</code> trong container tưởng <code>.env</code> đã biến mất nhờ nhãn xoá OverlayFS <code>.wh..env</code>, nhưng tầng 2 vẫn lưu nguyên <code>DemoLayerSecret_8821</code>; còn khi bí mật CI bị in dưới dạng Base64 thì bộ che chuỗi đơn giản bó tay hoàn toàn.</li>
  <li><strong>Dòng [6]–[8] (Bài 7.4):</strong> <code>NEXT_PUBLIC_STRIPE_SECRET_KEY</code> bị dán cứng thẳng vào <code>main.js</code> kèm tệp source map <code>.js.map</code> công khai; trang SSR đổ luôn <code>passwordHash</code> và <code>internalToken</code> vào <code>__NEXT_DATA__</code>; và khi xoay khoá GIPHY từ V1 sang V2, trình duyệt lập tức chết tính năng với mã <code>403</code> cho tới khi build và deploy lại toàn bộ frontend!</li>
</ul>

<div class="callout ok">
  <p><strong>Giải thích nhanh cú pháp JavaScript dùng trong bài lab này:</strong></p>
  <ul>
    <li><code>#value</code> bên trong lớp JavaScript khai báo <strong>trường riêng tư cứng (private class field, ES2022)</strong> — mã bên ngoài, <code>Object.keys()</code> và <code>JSON.stringify()</code> đều không đọc được, khác hẳn quy ước đặt dấu gạch dưới <code>_value</code> kiểu cũ.</li>
    <li><code>[util.inspect.custom]()</code> là phương thức Symbol có sẵn của Node.js: hễ ai gọi <code>console.log(cfg)</code> hay <code>util.inspect(cfg)</code>, Node sẽ gọi hàm này thay vì in toàn bộ thuộc tính — ngăn bí mật vô tình trôi ra log.</li>
    <li><code>crypto.createCipheriv(&apos;aes-256-gcm&apos;, key, iv)</code> thực hiện <strong>mã hoá có xác thực (authenticated encryption — AEAD)</strong>: ngoài việc giấu bản rõ, <code>cipher.getAuthTag()</code> tạo thêm thẻ toàn vẹn 16 byte để mọi hành vi sửa trộm bản mã đều báo lỗi ngay lúc giải mã.</li>
  </ul>
</div>

<h3>Gợi ý theo 3 bậc — chỉ mở bậc tiếp theo khi thật sự kẹt</h3>
<p>Hãy điền vào tệp khung có sẵn <code>chay/sec-7-5-lab/my-fix.mjs</code> trước dựa trên ghi chú của Bài 7.1–7.4. Nếu vướng ở chỗ nào, mở dần từng bậc gợi ý dưới đây.</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bậc 1 · Tư duy vòng đời</span>
    <span class="lz-t">Không bao giờ trông chờ vào &ldquo;lát nữa xoá&rdquo; hay &ldquo;giấu ở client&rdquo;</span>
    <span class="lz-d">Những kho lưu trữ bất biến (commit Git, tầng ảnh Docker, gói JS đã phát hành, log CI) không bao giờ quên một khi bí mật đã chạm vào. Mọi chốt chặn trong bài lab này đều đứng <em>trước</em> ranh giới bất biến: hỏng sớm trước khi mở máy chủ, chặn ở pre-commit trước khi vào Git, loại trừ/gắn tạm trước khi đóng tầng ảnh Docker, che đa biến thể trước khi ra stdout, và đặt sau proxy backend trước khi gửi xuống trình duyệt.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bậc 2 · 5 góc khuất hay sót</span>
    <span class="lz-t">Khoá chặt năm tình huống biên mà bộ test luôn xoáy vào</span>
    <span class="lz-d">(1) Trong <code>serveSafeStaticPath</code>, gọi <code>decodeURIComponent</code> trước để <code>/%2eenv</code> không lọt qua chốt dotfile, và chỉ cho phép <code>.well-known</code> khi nó là đoạn đầu tiên. (2) Trong <code>verifyInternalToken</code>, so <code>Buffer.from(..., &apos;utf8&apos;).length</code> trước khi gọi <code>crypto.timingSafeEqual</code> để hai chuỗi khác độ dài trả <code>false</code> thay vì ném <code>RangeError</code>. (3) Trong <code>auditDockerBundle</code>, hãy chú ý Dockerfile nhiều tầng (multi-stage): nếu tầng <code>builder</code> đặt <code>USER node</code> nhưng tầng chạy cuối <code>runner</code> lại quên <code>USER</code> thì container thành phẩm vẫn chạy bằng <code>root</code>! Hãy dùng một biến cờ boolean theo dõi tầng hiện tại đã có <code>USER</code> khác root chưa (trong <code>02-loi-giai-va-chuan.mjs</code> dòng 422–455 đặt tên là <code>finalStageHasNonRootUser</code>) và đặt lại về <code>false</code> mỗi khi gặp lệnh <code>FROM</code> mới. (4) Trong <code>createSafeCiLogger</code>, sắp xếp mẫu cần che theo thứ tự dài trước ngắn sau trước khi <code>replaceAll</code>. (5) Trong <code>createSafeThirdPartyProxy</code>, hàm <code>handleRequest({ userId, query })</code> nhận các tham số truy vấn URL dưới dạng đối tượng phẳng <code>query</code> (ví dụ <code>{ q: &apos;cat&apos;, url: &apos;http://169.254.169.254&apos; }</code>); hãy kiểm <code>Object.hasOwn(query, &apos;url&apos;) || Object.hasOwn(query, &apos;target&apos;)</code> ngay đầu hàm (xem <code>02-loi-giai-va-chuan.mjs</code> dòng 618–624) để phát hiện khoá đích do trình duyệt tự truyền trực tiếp trên <code>query</code> (bỏ qua thuộc tính kế thừa từ prototype) và trả ngay <code>400 OPEN_PROXY_FORBIDDEN</code> nhằm dập tắt proxy mở SSRF.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bậc 3 · Cơ chế xoay khoá &amp; quét</span>
    <span class="lz-t">Xoay hai pha và công thức độ hỗn loạn Shannon</span>
    <span class="lz-d">Độ hỗn loạn Shannon tính bằng <code>H = -sum(p * Math.log2(p))</code> với <code>p = count / str.length</code>; lọc phép gán tổng quát từ ngưỡng <code>H &gt;= 3.5</code> đồng thời luôn bắt các tiền tố cố định (<code>AKIA</code>, <code>ghp_</code>, <code>sk_live_</code>, <code>lf_internal_</code>). Trong <code>createTwoPhaseKeyVault</code>, lưu <code>Map</code> các phiên bản với trạng thái <code>ACTIVE</code>, <code>ACTIVE_PREVIOUS</code> và <code>REVOKED</code>: mở pha 1 thêm v2 sẽ chuyển v1 sang <code>ACTIVE_PREVIOUS</code> (vẫn hợp lệ <code>200</code> trong lúc triển khai dần), còn pha 2 gọi <code>revokeVersion(actor, name, 1)</code> chuyển v1 sang <code>REVOKED</code> để <code>verifyCandidateKey</code> trả đúng <code>{ status: 401, error: &apos;KEY_REVOKED&apos; }</code>.</span>
  </div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Tin rằng chạy <code>git rm .env</code> hay <code>RUN rm -f .env</code> là đã xoá sạch bí mật bị lộ.</strong> Cả Git lẫn hệ tệp tầng OverlayFS của Docker đều hoạt động theo kiểu chỉ ghi thêm (append-only). Xoá <code>.env</code> ở commit #2 vẫn để nguyên đối tượng <code>blob</code> trong commit #1 đọc được bằng <code>git log -p</code>; xoá <code>.env</code> ở tầng 3 của Dockerfile chỉ tạo thêm tệp nhãn xoá <code>.wh..env</code> che mắt lệnh <code>ls</code> trong khi <code>docker save</code> hoặc <code>trivy image --scanners secret</code> vẫn rút được nguyên tệp <code>.env</code> bản rõ từ tầng 2. Hễ bí mật đã lỡ lọt vào Git hoặc ảnh đẩy lên registry, hãy coi như đã lộ: <strong>xoay và thu hồi khoá trước</strong>, rồi mới dọn lịch sử bằng <code>git-filter-repo</code> hoặc build lại từ đầu với <code>.dockerignore</code> và BuildKit <code>--mount=type=secret</code>.</p>
</div>

<h3>Bảng tiêu chí chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Mỗi dòng tương ứng 1-1 với một bài test tự động trong <code>chay/sec-7-5-lab/03-bo-test-cham-diem.mjs</code>. Để chấm tệp <code>my-fix.mjs</code> do bạn tự viết, sửa câu lệnh <code>import</code> ở dòng 8–29 của <code>03-bo-test-cham-diem.mjs</code> (cụ thể là dòng 29):</p>

<pre><code class="language-javascript">// chay/sec-7-5-lab/03-bo-test-cham-diem.mjs (dong 8–29)
import {
  SecretBox,
  loadStrictConfig,
  buildSafeChildEnv,
  verifyInternalToken,
  serveSafeStaticPath,
  createTwoPhaseKeyVault,
  shannonEntropy,
  scanSecrets,
  auditGitCommitHistory,
  evaluatePreCommitDiff,
  planLeakIncidentResponse,
  inspectImageLayersForLeaks,
  auditDockerBundle,
  createSafeCiLogger,
  auditGithubWorkflow,
  auditClientEnvNames,
  scanBuiltFrontendArtifacts,
  createSafeThirdPartyProxy,
  projectSafePublicUserDto,
} from &apos;./my-fix.mjs&apos;; // doi tu &apos;./02-loi-giai-va-chuan.mjs&apos;</code></pre>

<p>Sau đó chạy <code>node --test chay/sec-7-5-lab/03-bo-test-cham-diem.mjs</code> bằng trình chạy test tích hợp sẵn của Node.js. Mỗi dòng <code>✔</code> là một test đạt, <code>✖</code> chỉ rõ phép kiểm bị lệch, và phần tóm tắt cuối báo <code>tests 10</code>, <code>pass 10</code>, <code>fail 0</code>. Mục tiêu của bạn là đạt trọn <strong>10/10</strong>.</p>

<table>
  <thead>
    <tr><th>Test</th><th>Trụ cột &amp; Bài</th><th>Tiêu chí kiểm chứng</th><th>Điểm</th></tr>
  </thead>
  <tbody>
    <tr><td>#1</td><td>Runtime · 7.1</td><td><code>loadStrictConfig</code> hỏng sớm khi thiếu/yếu; <code>SecretBox</code> che <code>String</code>/<code>JSON</code>/<code>inspect</code>; <code>buildSafeChildEnv</code> bỏ DB/JWT; <code>verifyInternalToken</code> dùng <code>timingSafeEqual</code> an toàn.</td><td>1,0</td></tr>
    <tr><td>#2</td><td>Vault · 7.1</td><td>Chặn <code>/.env</code>, <code>/%2eenv</code>, <code>/.git/config</code>, <code>/debug/config</code> (<code>404</code>) nhưng cho qua <code>/.well-known/</code> (<code>200</code>); két AES-256-GCM kiểm RBAC (<code>403</code>), xoay hai pha (v1→<code>401 KEY_REVOKED</code>) và audit log sạch.</td><td>1,0</td></tr>
    <tr><td>#3</td><td>Git Scan · 7.2</td><td>Tính đúng Shannon entropy (<code>0</code>/<code>1</code>/<code>2</code>); bắt tiền tố cấu trúc + chuỗi entropy cao, bỏ qua <code>gitleaks:allow</code>, che bản xem trước, và bắt được bí mật ở commit cũ dù đã <code>git rm .env</code>.</td><td>1,0</td></tr>
    <tr><td>#4</td><td>Pre-commit · 7.2</td><td>Pre-commit chặn <code>.env</code>/bí mật staged (exit <code>1</code>) nhưng cho qua <code>.env.example</code> &amp; <code>process.env.*</code> (exit <code>0</code>); kế hoạch ứng cứu đặt Xoay/Thu hồi ở bước 1 và <code>git-filter-repo</code> ở bước 3.</td><td>1,0</td></tr>
    <tr><td>#5</td><td>Docker · 7.3</td><td>Phát hiện bí mật nằm dưới nhãn xoá OverlayFS <code>.wh..env</code>; bắt đủ <code>DKR-001</code>..<code>DKR-005</code> trên Dockerfile/<code>.dockerignore</code> lỗi và trả <code>0</code> lỗi trên bộ BuildKit multi-stage chuẩn.</td><td>1,0</td></tr>
    <tr><td>#6</td><td>Che log CI · 7.3</td><td>Che sạch bản gốc, Base64, URL-encode, HTTP Basic Auth, từng dòng của khoá PEM nhiều dòng và token động đăng ký qua <code>addMask()</code> trước khi in log.</td><td>1,0</td></tr>
    <tr><td>#7</td><td>Audit CI · 7.3</td><td>Bắt đủ <code>CI-001</code>..<code>CI-005</code> (<code>set -x</code>, <code>&#36;{{ secrets.* }}</code> trong shell, <code>pull_request_target</code>, thiếu <code>fetch-depth: 0</code>, tag chưa ghim SHA) và trả <code>0</code> lỗi trên workflow đã ghim SHA.</td><td>1,0</td></tr>
    <tr><td>#8</td><td>Frontend · 7.4</td><td>Bắt tên biến <code>NEXT_PUBLIC_*</code>/<code>VITE_*</code> nhạy cảm (trừ khoá công khai hợp lệ); bắt bí mật dán cứng (<code>FE-002</code>), DB URL/<code>passwordHash</code> trong <code>__NEXT_DATA__</code> (<code>FE-003</code>) và <code>.js.map</code>/<code>sourceMappingURL</code> (<code>FE-004</code>).</td><td>1,0</td></tr>
    <tr><td>#9</td><td>Proxy BFF · 7.4</td><td>Ép <code>401</code> xác thực, <code>400</code> chặn proxy mở SSRF, cache <code>MISS</code>→<code>HIT</code>, <code>429</code> giới hạn tần suất, <code>502</code> che lỗi upstream (lộ 0 byte khoá), và xoay khoá runtime V1→V2 không cần rebuild.</td><td>1,0</td></tr>
    <tr><td>#10</td><td>SSR DTO · 7.4</td><td><code>projectSafePublicUserDto</code> trả đối tượng danh sách trắng đóng băng bỏ sạch <code>passwordHash</code>, <code>mfaSecret</code>, <code>apiSecret</code> và <code>internalToken</code> để <code>__NEXT_DATA__</code> quét đạt <code>0</code> cảnh báo.</td><td>1,0</td></tr>
    <tr><td colspan="3"><strong>Tổng điểm</strong></td><td><strong>10,0</strong></td></tr>
  </tbody>
</table>

<h3>Bên Spring Boot / Java: 4 lớp bảo vệ bí mật và cấu hình tương đương</h3>
<p>Nếu nhóm của bạn xây LabFlow bằng Spring Boot 3 / Java 21, bốn ranh giới vòng đời bí mật hoàn toàn giống hệt. Hãy nhớ 4 đặc thù Spring/Java đã học ở Bài 7.1–7.4: (1) nạp bí mật lúc chạy từ <code>configtree:/run/secrets/</code> thay vì lưu trong <code>application.yml</code>, tuyệt đối không để giá trị dự phòng kiểu <code>&#36;{JWT_SECRET:dev-secret}</code> hay mở công khai <code>/actuator/env</code>; (2) giữ thông tin đăng nhập Maven 3 ở <code>~/.m2/settings.xml</code> ngoài Git (hoặc gắn tạm bằng BuildKit <code>--mount=type=secret,id=maven_settings,target=/root/.m2/settings.xml</code> trong Docker); (3) ghi đè <code>toString()</code> trên lớp <code>@ConfigurationProperties</code> để log Spring không in ra bí mật; và (4) đưa API bên thứ ba qua bộ điều khiển proxy dùng <code>RestClient</code> trả về Java <code>record</code> DTO kèm <code>@Cacheable</code> (đoạn dưới đây là mẫu minh hoạ, không chạy trong lab Node.js này):</p>

<pre><code class="language-java">// Mau minh hoa tuong duong ben Spring Boot 3 / Java 21 cho Chuong 7 (khong chay trong lab Node.js nay)
// 1. Cau hinh luc chay (7.1): application.yml nap bi mat tu thu muc /run/secrets/
// spring.config.import: optional:configtree:/run/secrets/
// management.endpoints.web.exposure.include: health   (KHONG bao gio mo env hay heapdump!)
@Validated
@ConfigurationProperties(prefix = "labflow.security")
public class SecuritySecretsProps {
    @NotBlank @Size(min = 32)
    private String jwtSecret;

    @NotBlank
    private String giphyApiKey;

    public String getJwtSecret() { return jwtSecret; }
    public void setJwtSecret(String jwtSecret) { this.jwtSecret = jwtSecret; }
    public String getGiphyApiKey() { return giphyApiKey; }
    public void setGiphyApiKey(String giphyApiKey) { this.giphyApiKey = giphyApiKey; }

    @Override
    public String toString() { return "SecuritySecretsProps[REDACTED]"; }
}

// 2. Docker multi-stage build (7.3): gan settings Maven bang BuildKit secret tam + USER khong phai root
// RUN --mount=type=secret,id=maven_settings,target=/root/.m2/settings.xml mvn -B package -DskipTests
// FROM eclipse-temurin:21-jre-alpine &amp;&amp; USER spring

// 3. Proxy backend (BFF) + Java record DTO (7.4): khoa o server, xoay khoa khong can rebuild
public record GifItemDto(String id, String url) {}

@RestController
@RequestMapping("/api/v1/gifs")
public class GifProxyController {
    private final RestClient restClient;
    private final SecuritySecretsProps secrets;

    public GifProxyController(RestClient.Builder builder, SecuritySecretsProps secrets) {
        this.restClient = builder.baseUrl("https://api.giphy.com/v1/gifs").build(); // khoa cung dia chi goc!
        this.secrets = secrets;
    }

    @GetMapping
    @Cacheable(value = "gifs", key = "#q")
    public List&lt;GifItemDto&gt; search(@RequestParam String q) {
        if (q == null || q.isBlank() || q.length() &gt; 64) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "INVALID_QUERY");
        }
        // Goi upstream bang secrets.getGiphyApiKey(), bat loi -&gt; tra 502 khong lap lai khoa
        return List.of();
    }
}</code></pre>

<div class="callout ok">
  <p><strong>Giải thích nhanh cú pháp Java:</strong> Bộ chú thích (annotation) <code>@Validated</code> + <code>@NotBlank</code> + <code>@Size(min = 32)</code> buộc Spring Boot <strong>dừng ngay lúc khởi động (fail fast)</strong> nếu thiếu bí mật hoặc chuỗi quá ngắn — giống hệt <code>loadStrictConfig()</code> bên Node.js. Còn Java <code>record</code> (<code>public record GifItemDto(...)</code>) là kiểu dữ liệu danh sách trắng bất biến chỉ xuất đúng các trường khai báo, chặn triệt để việc vô tình trả nhầm cột <code>passwordHash</code> từ JPA entity.</p>
</div>

<h3>Góc thực tế: sự cố lộ bí mật có thật, &ldquo;nếu… thì sao&rdquo;, ở công ty &amp; phỏng vấn</h3>
<p>Mỗi bài test trong bài lab này đều gắn trực tiếp với những sự cố bảo mật có thật đã phân tích từ Bài 7.1 đến Bài 7.4:</p>
<ul>
  <li><strong>Bí mật viết cứng &amp; lúc chạy (Bài 7.1):</strong> Vụ <strong>Uber (2016, công bố tháng 11/2017)</strong> bắt nguồn từ khoá AWS viết cứng trong kho GitHub private dẫn tới rò bản sao lưu S3 chứa dữ liệu khoảng 57 triệu hành khách/tài xế và ~600.000 số bằng lái Mỹ (công bố Uber / hồ sơ FTC &amp; DOJ). Vụ <strong>CircleCI (12/2022 – 01/2023)</strong> cho thấy mã độc đánh cắp phiên đăng nhập SSO có 2FA trên máy kỹ sư có thể làm lộ biến môi trường và token của khách hàng, buộc toàn bộ người dùng phải xoay sạch mọi bí mật lưu trên nền tảng.</li>
  <li><strong>Lịch sử Git &amp; kho mã lộ khoá (Bài 7.2):</strong> Vụ <strong>Toyota T-Connect (2017–2022, công bố tháng 10/2022)</strong> xảy ra khi nhà thầu đẩy khoá máy chủ dữ liệu lên GitHub công khai gần 5 năm, ảnh hưởng tiềm năng 296.019 địa chỉ email và mã khách hàng. Vụ <strong>Dropbox (10/2022)</strong> bắt đầu từ việc lừa đảo chiếm tài khoản GitHub nhân viên để tải 130 kho private chứa khoá API nội bộ của lập trình viên. Và vụ <strong>Andrew Hoffman / DevFactor (2014/2015)</strong> — cùng nghiên cứu NDSS 2019 <em>&ldquo;How Bad Can It Git?&rdquo;</em> tìm thấy hơn 100.000 kho GitHub công khai lộ bí mật — chứng minh bot tự động lấy khoá AWS chỉ sau vài phút và dồn hoá đơn đào coin 2.375 USD chỉ trong vài giờ.</li>
  <li><strong>Tầng ảnh Docker &amp; log CI/CD (Bài 7.3):</strong> Vụ <strong>Codecov (01–04/2021)</strong> xuất phát từ lỗi trong quá trình tạo ảnh Docker giúp kẻ tấn công lấy thông tin xác thực, sửa tập lệnh Bash Uploader và hút biến môi trường CI của hàng loạt khách hàng. Vụ <strong>Travis CI (09/2021 — <code>CVE-2021-41077</code>)</strong> do lỗi kích hoạt build làm lộ biến môi trường bí mật của kho công khai sang Pull Request từ bản fork. Và vụ <strong><code>tj-actions/changed-files</code> (03/2025 — <code>CVE-2025-30066</code>)</strong> khi kẻ tấn công chiếm kho và trỏ ngược các tag <code>v1</code>–<code>v45.0.7</code> sang commit độc hại đọc RAM của runner rồi in bí mật dưới dạng Base64 thẳng ra log CI công khai — vượt mặt hoàn toàn bộ che <code>***</code> mặc định!</li>
  <li><strong>Biên giới trình duyệt &amp; frontend (Bài 7.4):</strong> Vụ <strong>Missouri DESE (10/2021, <em>St. Louis Post-Dispatch</em>)</strong> làm lộ số An sinh xã hội (SSN) giáo viên vì mã hoá Base64 rồi gửi thẳng trong mã nguồn HTML xem được bằng View Source. Và tháng <strong>02/2025</strong>, <strong>Truffle Security</strong> quét kho Common Crawl tháng 12/2024 tìm thấy <strong>11.908 bí mật còn sống</strong> dán cứng trong HTML/JavaScript công khai. Theo <strong>OWASP Top 10:2025</strong>, Chương 7 phủ qua <strong>A02:2025 Security Misconfiguration</strong> (trước là A05:2021), <strong>A03:2025 Software Supply Chain Failures</strong> (mục mới năm 2025), <strong>A04:2025 Cryptographic Failures</strong> (trước là A02:2021) và <strong>A07:2025 Authentication Failures</strong>.</li>
</ul>

<div class="note-ct">
  <p><strong>Bài học từ một dự án sinh viên đang chạy thật:</strong> Hai ghi chép thật trong sổ lỗi của một ứng dụng web sinh viên nối thẳng vào Trụ cột 1 và Trụ cột 4 của bài lab này. Thứ nhất (<strong>02/07/2026</strong>): tính năng chọn ảnh GIF chập chờn rồi chết hẳn với HTTP <code>403</code> do trình duyệt gọi thẳng GIPHY bằng biến <code>NEXT_PUBLIC_GIPHY_API_KEY</code> (đóng cứng lúc build) và rơi về khoá public beta đã thu hồi khi thiếu biến lúc build. Đưa GIPHY qua proxy backend (<code>/api/v1/gifs</code> trong <code>src/routes/gifs.routes.ts</code>) giữ khoá phía máy chủ bằng biến môi trường lúc chạy, thêm bộ nhớ đệm, và biến việc xoay khoá thành thao tác khởi động lại container không cần rebuild frontend — đúng kiến trúc được chấm ở Test #9! Thứ hai (<strong>15/11/2026</strong>): rà soát mã nguồn phát hiện tuyến nội bộ <code>/role</code> so <code>X-Internal-Token</code> bằng <code>===</code> thay vì <code>crypto.timingSafeEqual</code> (đã sửa bằng cách so độ dài byte trước, kiểm ở Test #1), và một lỗi khác nhắc rằng tăng số phiên bản thu hồi mà không kiểm chứng thực sự trên đường đi request thì token cũ vẫn sống — lý do Test #2 kiểm trực tiếp khoá v1 sau khi thu hồi phải nhận đúng <code>401 KEY_REVOKED</code>.</p>
</div>

<p><strong>Ba tình huống &ldquo;nếu… thì sao&rdquo; bạn sẽ gặp khi đi làm nhóm:</strong></p>
<ul>
  <li><strong>Nếu bạn cùng nhóm vừa lỡ push tệp <code>.env</code> lên kho GitHub Private cách đây 10 phút — có bắt buộc phải xoay khoá không?</strong> Có, luôn luôn phải xoay! Kho Private không phải két sắt (nhớ vụ Uber 2016 và Dropbox 2022): bản clone máy khác, cache CI, webhook log và các tham chiếu Pull Request có thể đã giữ bản sao. Hãy xoay hai pha trước, kiểm chứng khoá cũ trả <code>401</code>, sau đó mới dọn lịch sử bằng <code>git-filter-repo</code> và báo đồng đội clone lại kho mới.</li>
  <li><strong>Nếu dự án thật sự cần một khoá SDK bên thứ ba ở trình duyệt (như Stripe Elements hay Google Maps) thì sao?</strong> Phân biệt rạch ròi <em>khoá công khai định danh (publishable key)</em> với <em>khoá bí mật có quyền ghi/tính tiền</em>. Khoá <code>pk_*</code> của Stripe dùng an toàn phía trình duyệt (tuyệt đối không phải <code>sk_*</code>); khoá Google Maps trình duyệt phải khoá chặt theo HTTP Referer + phạm vi API + hạn mức chi tiêu theo ngày; khoá client của Firebase/Supabase là mã định danh công khai mà lớp bảo vệ thật nằm ở Security Rules / Row-Level Security (RLS) phía máy chủ. Các khoá như OpenAI, Anthropic, SendGrid, AWS hay Stripe <code>sk_*</code> tuyệt đối <strong>không bao giờ</strong> được rời khỏi backend.</li>
  <li><strong>Nếu bước <code>docker build</code> thật sự cần token npm private hoặc Maven private thì sao?</strong> Tuyệt đối không truyền bằng <code>ARG</code>, <code>ENV</code> hay commit tệp <code>.npmrc</code>/<code>settings.xml</code>. Hãy truyền duy nhất bằng BuildKit <code>RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci</code> để tệp chỉ gắn tạm trong RAM suốt duy nhất lệnh <code>RUN</code> đó và không bao giờ ghi xuống tầng ảnh, <code>docker history</code> hay siêu dữ liệu BuildKit provenance.</li>
</ul>

<table>
  <thead>
    <tr><th>Cách vá nhiều người tưởng đủ (vẫn rò!)</th><th>Vì sao vẫn hỏng</th><th>Cách vá chuẩn production</th></tr>
  </thead>
  <tbody>
    <tr><td>Thêm <code>.env</code> vào <code>.gitignore</code> SAU khi đã lỡ commit một lần</td><td><code>.gitignore</code> chỉ bỏ qua tệp chưa theo dõi; commit cũ vẫn giữ mãi blob <code>.env</code></td><td>Xoay &amp; thu hồi khoá trước, chạy <code>git-filter-repo --invert-paths --path .env</code>, force-push, và bật pre-commit + CI <code>gitleaks</code></td></tr>
    <tr><td>Chạy <code>RUN rm -f .env</code> ở cuối Dockerfile</td><td>OverlayFS chỉ thêm nhãn xoá <code>.wh..env</code>; tầng 2 vẫn giữ nguyên <code>.env</code> bản rõ rút được bằng <code>docker save</code></td><td>Chặn <code>.env*</code> &amp; <code>.git</code> trong <code>.dockerignore</code>, truyền khoá build bằng BuildKit <code>--mount=type=secret</code>, dùng multi-stage + <code>USER</code> không phải root</td></tr>
    <tr><td>Tin bộ che <code>***</code> mặc định của GitHub Actions trong khi in Base64 hay bật <code>set -x</code></td><td>Bộ che mặc định chỉ bắt chuỗi gốc nguyên mẫu — biến thể Base64/URL/Basic-Auth và token động chưa đăng ký in sạch bản rõ</td><td>Cấm <code>set -x</code> quanh bí mật, truyền qua <code>env:</code> (không nội suy <code>&#36;{{ secrets.* }}</code> trong shell), gọi <code>::add-mask::</code> trước khi in token động, ghim Action theo SHA 40 ký tự</td></tr>
    <tr><td>Giấu khoá API bằng Base64 hoặc đặt trong trang &ldquo;chỉ Admin thấy&rdquo; với <code>NEXT_PUBLIC_*</code></td><td>Mọi byte của bundle JS/HTML/<code>__NEXT_DATA__</code> đều tải về trình duyệt và mở xem trong DevTools sau vài giây</td><td>Chuyển cuộc gọi API bên thứ ba qua proxy BFF có runtime env, xác thực, cache, rate limit &amp; chặn proxy mở; dùng <code>import &apos;server-only&apos;</code> và DTO danh sách trắng</td></tr>
    <tr><td>Dựa vào CORS để bảo vệ khoá API đã dán cứng vào JavaScript frontend</td><td>CORS là luật của trình duyệt (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Bài 5.2</a>); kẻ xấu chép khoá từ DevTools rồi gọi thẳng bằng <code>curl</code> không bị CORS chặn</td><td>Giữ khoá hoàn toàn trên proxy backend, bắt buộc đăng nhập và giới hạn tần suất theo từng tài khoản</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Tự viết &ldquo;proxy mở (open proxy)&rdquo; dạng <code>GET /api/proxy?url=…</code> khi chuyển khoá API bên thứ ba lên backend.</strong> Rút khoá khỏi <code>NEXT_PUBLIC_*</code> đưa vào proxy Express/Spring giúp đóng lỗ lộ khoá, nhưng nếu proxy cho phép trình duyệt tự gửi đường dẫn đích, bạn vừa tự tay mở lỗ hổng <strong>SSRF nghiêm trọng</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>) cho kẻ tấn công gọi thẳng vào <code>169.254.169.254</code> hay cổng nội bộ Redis/PostgreSQL! Luôn khoá cứng địa chỉ gốc phía máy chủ (ví dụ <code>https://api.giphy.com/v1/gifs/search</code>), chỉ nhận tham số tìm kiếm đã kiểm hợp lệ (<code>q</code>), bắt buộc xác thực và giới hạn tần suất theo người dùng.</p>
</div>

<h4>Ở công ty làm thế nào</h4>
<ol>
  <li><strong>Tiến tới không còn bí mật tĩnh trong mã, ảnh hay CI ở nơi dùng được OIDC:</strong> Đội ngũ sản xuất nạp bí mật lúc chạy từ Secret Manager (AWS Secrets Manager, GCP Secret Manager, HashiCorp Vault hoặc tệp <code>/run/secrets/</code> của Docker/Kubernetes) và thay khoá cloud sống lâu trong GitHub Actions bằng token ngắn hạn <strong>OIDC Workload Identity</strong> (<a href="/courses/devsecops">khoá DevSecOps</a>, <a href="/courses/github-actions">khoá GitHub Actions</a>).</li>
  <li><strong>Quét bí mật tự động 4 lớp:</strong> Hook cục bộ pre-commit (<code>gitleaks git --pre-commit --staged</code>), GitHub Push Protection, quét toàn bộ lịch sử trong CI (<code>fetch-depth: 0</code>), và quét thành phẩm sau build (<code>trivy image --scanners secret</code> + quét <code>.next/static/</code> và <code>__NEXT_DATA__</code>) chạy tự động trên mọi Pull Request (<a href="/courses/git">khoá Git &amp; GitHub</a>, <a href="/courses/docker">khoá Docker</a>).</li>
  <li><strong>Diễn tập xoay khoá trước khi sự cố xảy ra:</strong> Nhóm có kinh nghiệm chạy thử xoay khoá hai pha và khởi động lại proxy không rebuild trên môi trường staging định kỳ, gắn cảnh báo hoá đơn cloud bất thường, và khoá mọi luật vào bộ test hồi quy tự động (<a href="/courses/testing">khoá Testing</a>; và ngay trong khoá Bảo mật Web này là <a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">Bài 10.1 — Checklist bảo mật</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3 — Test hồi quy</a>).</li>
</ol>

<h4>Phỏng vấn viên sẽ hỏi</h4>
<ul>
  <li><strong>Câu 1: &ldquo;Một thành viên mới lỡ commit tệp <code>.env</code> chứa khoá AWS và Stripe production lên GitHub, rồi push thêm commit thứ hai xoá <code>.env</code>. Bạn xử lý theo đúng thứ tự các bước nào?&rdquo;</strong><br><em>Gợi ý trả lời ngắn:</em> <strong>Xoay và thu hồi khoá trước, viết lại lịch sử sau.</strong> Coi như bot hoặc bản clone đã lấy được khoá từ commit #1: (1) xoay hai pha (cấp khoá mới, triển khai lên runtime, thu hồi khoá cũ) và kiểm chứng khoá cũ trả <code>401</code>/<code>InvalidClientTokenId</code>; (2) kiểm nhật ký sử dụng và hoá đơn cloud xem có bị lạm dụng không; (3) dọn lịch sử bằng <code>git-filter-repo</code> (không dùng <code>git filter-branch</code> đã lỗi thời) và force-push; (4) yêu cầu cả nhóm clone mới (không <code>git pull</code>) và bật pre-commit <code>gitleaks</code> + GitHub Push Protection để chặn tái diễn.</li>
  <li><strong>Câu 2: &ldquo;Vì sao truyền <code>--build-arg NPM_TOKEN=…</code> hoặc chạy <code>RUN rm -f .env</code> trong Dockerfile vẫn không an toàn, và sửa thế nào cho đúng?&rdquo;</strong><br><em>Gợi ý trả lời ngắn:</em> Giá trị <code>ARG</code> vẫn hiện rõ trong <code>docker history --no-trunc</code> và siêu dữ liệu BuildKit provenance, còn <code>RUN rm -f .env</code> chỉ tạo nhãn xoá OverlayFS ở tầng trên trong khi tầng trước vẫn giữ nguyên tệp <code>.env</code> bản rõ. Cách đúng là chặn <code>.env*</code> và <code>.git</code> trong <code>.dockerignore</code>, truyền bí mật lúc build duy nhất bằng BuildKit <code>RUN --mount=type=secret</code>, dùng multi-stage build kèm <code>USER</code> không phải root, và nạp bí mật lúc chạy qua <code>/run/secrets/</code> hoặc Secret Manager.</li>
  <li><strong>Câu 3: &ldquo;Vì sao không nên đặt khoá API bên thứ ba trả phí vào <code>NEXT_PUBLIC_*</code>, và khi chuyển sang proxy backend cần thêm những chốt bảo vệ nào?&rdquo;</strong><br><em>Gợi ý trả lời ngắn:</em> Next.js dán nguyên chuỗi <code>NEXT_PUBLIC_*</code> vào mã JavaScript trình duyệt lúc build — ai cũng chép được từ DevTools để xài chùa hạn mức/tiền của bạn, và mỗi lần xoay khoá đều phải build lại frontend (gây chết tính năng trong lúc chờ deploy). Chuyển sang proxy backend (BFF) giữ khoá ở biến môi trường lúc chạy để xoay không cần rebuild, đồng thời bắt buộc thêm xác thực người dùng (<code>401</code>), khoá cứng địa chỉ gốc chống proxy mở SSRF (<code>400</code>), bộ nhớ đệm, giới hạn tần suất theo người dùng (<code>429</code>) và làm sạch lỗi <code>502</code> không lặp lại khoá.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chỉ mở tệp <code>chay/sec-7-5-lab/02-loi-giai-va-chuan.mjs</code> sau khi bạn đã tự viết thử <code>my-fix.mjs</code>. Dưới đây là bản đồ cấu trúc của lời giải chuẩn:</p>
<ul>
  <li><strong>Trụ cột 1 (<code>SecretBox</code>, <code>loadStrictConfig</code>, <code>buildSafeChildEnv</code>, <code>verifyInternalToken</code>, <code>serveSafeStaticPath</code>, <code>createTwoPhaseKeyVault</code>):</strong> Kiểm cấu hình hỏng sớm không fallback yếu, giấu bí mật sau <code>#value</code> + <code>[util.inspect.custom]</code>, lọc env tiến trình con bằng <code>Object.create(null)</code>, so độ dài byte trước <code>crypto.timingSafeEqual</code>, chặn dotfile kể cả đã mã hoá URL nhưng giữ <code>/.well-known/</code>, và mã hoá các phiên bản khoá bằng AES-256-GCM + RBAC + xoay hai pha.</li>
  <li><strong>Trụ cột 2 (<code>shannonEntropy</code>, <code>scanSecrets</code>, <code>auditGitCommitHistory</code>, <code>evaluatePreCommitDiff</code>, <code>planLeakIncidentResponse</code>):</strong> Kết hợp 5 luật regex cấu trúc với độ hỗn loạn Shannon (&ge; 3,5), tôn trọng <code>gitleaks:allow</code>, che bản xem trước, quét xuyên chuỗi commit, chặn <code>.env</code> staged nhưng cho qua <code>.env.example</code>, và đặt Xoay-Trước đi trước <code>git-filter-repo</code>.</li>
  <li><strong>Trụ cột 3 (<code>inspectImageLayersForLeaks</code>, <code>auditDockerBundle</code>, <code>createSafeCiLogger</code>, <code>auditGithubWorkflow</code>):</strong> Soi tệp tầng ảnh dưới nhãn xoá, kiểm đủ <code>DKR-001</code>..<code>005</code> có đặt lại kiểm tra root ở mỗi tầng <code>FROM</code>, đăng ký đủ biến thể gốc + Base64 + URL + Basic Auth + từng dòng PEM + token động sắp xếp dài trước ngắn sau, và kiểm đủ <code>CI-001</code>..<code>005</code> gồm ghim SHA 40 ký tự.</li>
  <li><strong>Trụ cột 4 (<code>auditClientEnvNames</code>, <code>scanBuiltFrontendArtifacts</code>, <code>createSafeThirdPartyProxy</code>, <code>projectSafePublicUserDto</code>):</strong> Rà biến tiền tố client và gói build/source map/<code>__NEXT_DATA__</code>, triển khai proxy BFF đủ chốt xác thực/chặn proxy mở/cache/rate-limit/che lỗi 502/xoay khoá 0-rebuild, và đóng băng DTO danh sách trắng cho SSR.</li>
</ul>

<pre><code class="language-javascript">// Trich nguyen van tu chay/sec-7-5-lab/02-loi-giai-va-chuan.mjs (chay that tren may ban)
export function createSafeCiLogger(initialSecrets = []) {
  const patterns = new Set();
  const logs = [];

  function registerVariant(val) {
    if (typeof val === &apos;string&apos; &amp;&amp; val.length &gt;= 4) patterns.add(val);
  }

  function addMask(secretValue) {
    const raw = String(secretValue || &apos;&apos;);
    if (!raw) return;
    registerVariant(raw);
    registerVariant(Buffer.from(raw, &apos;utf8&apos;).toString(&apos;base64&apos;));
    registerVariant(encodeURIComponent(raw));
    // Che tung dong rieng cho bi mat nhieu dong (khoa PEM, JSON)
    for (const part of raw.split(/&#92;r?&#92;n/)) {
      const trimmed = part.trim();
      if (trimmed.length &gt;= 8 &amp;&amp; !trimmed.startsWith(&apos;-----&apos;)) {
        registerVariant(trimmed);
        registerVariant(Buffer.from(trimmed, &apos;utf8&apos;).toString(&apos;base64&apos;));
      }
    }
  }

  function addBasicAuthMask(user, pass) {
    addMask(pass);
    const pair = &#96;&#36;{user}:&#36;{pass}&#96;;
    registerVariant(pair);
    registerVariant(Buffer.from(pair, &apos;utf8&apos;).toString(&apos;base64&apos;));
  }

  for (const s of initialSecrets) addMask(s);

  function maskText(input) {
    let out = String(input ?? &apos;&apos;);
    // Sap xep chuoi dai truoc de tranh cat do dang chuoi con
    const sorted = [...patterns].sort((a, b) =&gt; b.length - a.length);
    for (const pat of sorted) out = out.replaceAll(pat, &apos;***&apos;);
    return out;
  }

  function log(line) {
    const safeLine = maskText(line);
    logs.push(safeLine);
    return safeLine;
  }

  return { addMask, addBasicAuthMask, maskText, log, getLogs: () =&gt; [...logs] };
}</code></pre>

<p>Chạy trực tiếp lời giải chuẩn để kiểm chứng nhanh cả 4 trụ cột đều đóng kín mọi đường rò:</p>

<pre><code class="language-bash">node chay/sec-7-5-lab/02-loi-giai-va-chuan.mjs</code></pre>

<div class="out">=== LAB 7 LOI GIAI CHUAN — KIEM CHUNG NHANH ===
7.1 Config &amp; Vault: secretBox=[SecretBox:REDACTED] | /.env=404 | /.well-known=200 | v1AfterRevoke=401/KEY_REVOKED
7.2 Scanner &amp; Pre-commit: entropy("abcd")=2 | preCommitEnvExit=1
7.3 Docker &amp; CI Mask: maskedB64="debug_b64=***"
7.4 BFF Proxy &amp; DTO: call1=200/MISS | call2=200/HIT | dtoKeys=id,displayName,role,avatarUrl</div>

<p>Tiếp theo, chạy bộ test chấm điểm tự động 10 điểm trên lời giải chuẩn (hoặc trên tệp <code>my-fix.mjs</code> của bạn sau khi đổi dòng 29 trong <code>03-bo-test-cham-diem.mjs</code>):</p>

<pre><code class="language-bash">node --test chay/sec-7-5-lab/03-bo-test-cham-diem.mjs</code></pre>

<div class="out">✔ Test #1 (1.0d) — Fail-fast config, SecretBox an log, loc env tien trinh con &amp; timingSafeEqual (0.953417ms)
✔ Test #2 (1.0d) — Chan /.env &amp; /.git (giu /.well-known/) + Secret Vault AES-GCM, RBAC &amp; xoay hai pha (1.080708ms)
✔ Test #3 (1.0d) — Quet bi mat Regex + Shannon Entropy &amp; quet xuyen lich su Git da git rm .env (0.839333ms)
✔ Test #4 (1.0d) — Pre-commit hook chan .env/khoa that (cho qua .env.example) &amp; ke hoach xoay truoc don sau (0.242083ms)
✔ Test #5 (1.0d) — Phat hien bi mat trong tang anh Docker co whiteout &amp; 5 luat lint Dockerfile/.dockerignore (0.615875ms)
✔ Test #6 (1.0d) — Bo che log CI chong bypass Base64, URL-encode, Basic Auth, nhieu dong &amp; token dong (0.291417ms)
✔ Test #7 (1.0d) — Audit GitHub Actions: chan set -x, secrets trong run:, pull_request_target, thieu fetch-depth &amp; tag chua ghim SHA (0.562708ms)
✔ Test #8 (1.0d) — Quet ten bien NEXT_PUBLIC_* nhay cam &amp; quet bundle JS, __NEXT_DATA__, SourceMap (.js.map) (0.545834ms)
✔ Test #9 (1.0d) — Proxy backend (BFF): auth 401, chan open-proxy 400, cache MISS/HIT, rate limit 429, che loi 502 &amp; xoay khoa 0-rebuild (0.385167ms)
✔ Test #10 (1.0d) — Loc DTO an toan cho SSR/RSC props (__NEXT_DATA__ sach 0 canh bao) (0.520542ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 80.363667</div>

<h3>🚀 Thử thách thêm (cho người muốn đi sâu hơn)</h3>
<ol>
  <li><strong>Gọi thử máy chủ proxy BFF và xoay khoá không rebuild bằng <code>curl</code> trên máy bạn:</strong> Khởi chạy máy chủ vòng lặp tuỳ chọn <code>node chay/sec-7-5-lab/04-server-http-cuc-bo.mjs</code> (chỉ lắng nghe trên <code>127.0.0.1:18578</code>). Mở cửa sổ dòng lệnh thứ hai, thử gọi <code>GET /.env</code> (nhận <code>404</code>), <code>GET /.well-known/acme-challenge/demo-token</code> (nhận <code>200</code>), <code>GET /api/v1/gifs?q=lab</code> kèm header <code>X-Demo-User: student-1</code> hai lần liên tiếp (thấy <code>X-Proxy-Cache: MISS</code> → <code>HIT</code>), sau đó kích hoạt xoay khoá lúc chạy qua <code>POST /internal/rotate-demo-key</code> với <code>X-Internal-Token: lf_internal_a1b2c3d4e5f60718293a4b5c</code> để thấy hệ thống đổi khoá không cần rebuild! Bấm <code>Ctrl+C</code> để tắt khi xong.</li>
  <li><strong>Bổ sung che biến thể JSON-escape cho <code>createSafeCiLogger</code>:</strong> Một số script CI in bí mật nằm trong chuỗi JSON có thoát ký tự <code>/</code>, <code>&quot;</code> hoặc <code>&#92;</code> (ví dụ <code>JSON.stringify(raw).slice(1, -1)</code>). Hãy đăng ký thêm biến thể JSON-escape trong <code>addMask()</code> và viết Test #11 chứng minh bí mật trong chuỗi JSON vẫn bị che sạch.</li>
  <li><strong>Mở rộng <code>auditGithubWorkflow</code> kiểm tra quyền tối thiểu <code>permissions:</code>:</strong> Thêm luật <code>CI-006</code> cảnh báo các workflow bỏ quên khối <code>permissions:</code> ở cấp cao nhất hoặc cấp quá rộng <code>permissions: write-all</code>, và kiểm chứng workflow OIDC chuẩn đạt 0 cảnh báo với quyền tối thiểu (<code>contents: read</code>, chỉ mở <code>id-token: write</code> ở đúng job deploy).</li>
</ol>

<h3>🛠 Mốc dự án 7 — Pháo đài Secret-Zero cho dự án xuyên suốt của bạn</h3>
<p>Bây giờ hãy áp dụng trực tiếp cả 4 trụ cột Chương 7 vào đề tài dự án xuyên suốt mà bạn đã đăng ký ở <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a> và <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a>. Bạn sẽ dựng <strong>Pháo đài Secret-Zero (Secret-Zero Release Fortress)</strong> gồm 4 tầng ngay trong kho mã của mình, nối tiếp từ Mốc 1–6.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Cấu hình lúc chạy &amp; Vệ sinh máy chủ</span><span class="lz-v">Tập trung hoá bước kiểm biến môi trường hỏng-sớm lúc khởi động (cấm fallback yếu), tạo tệp <code>.env.example</code> chỉ chứa giá trị mẫu, chặn dotfile ở Nginx/static server (giữ <code>/.well-known/</code>), dùng <code>crypto.timingSafeEqual</code> cho token nội bộ/webhook, lọc env tiến trình con và viết sổ tay xoay khoá hai pha.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Sạch lịch sử Git &amp; Chốt Pre-commit</span><span class="lz-v">Quét toàn bộ lịch sử Git bằng <code>gitleaks git --redact</code> (0 lộ lọt), đưa <code>.env*</code>/<code>*.pem</code> vào <code>.gitignore</code>, cài hook kiểm bí mật pre-commit cục bộ, bật GitHub Push Protection trên kho mã và thêm job CI quét trọn lịch sử (<code>fetch-depth: 0</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Tăng cứng Docker &amp; Dây chuyền CI/CD</span><span class="lz-v">Chặn <code>.env*</code> và <code>.git</code> trong <code>.dockerignore</code>, bỏ sạch bí mật khỏi <code>ARG</code>/<code>ENV</code> (dùng BuildKit <code>--mount=type=secret</code> nếu có registry riêng), build multi-stage chạy bằng <code>USER</code> không phải root, truyền bí mật CI chỉ qua <code>env:</code>, cấm <code>set -x</code> và ghim GitHub Actions theo commit SHA 40 ký tự.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Biên giới Trình duyệt &amp; Proxy BFF</span><span class="lz-v">Rà sạch mọi biến <code>NEXT_PUBLIC_*</code>/<code>VITE_*</code>, đưa toàn bộ API bên thứ ba trả phí hoặc có đặc quyền qua proxy backend có xác thực (khoá cứng URL gốc, cache, rate limit, che lỗi <code>502</code>, biến runtime xoay khoá không rebuild), tắt <code>productionBrowserSourceMaps</code>, ép DTO danh sách trắng cho SSR/RSC và khoá cả 4 tầng bằng test hồi quy CI.</span></div>
</div>

<h4>Mốc dự án 7 nghĩa là gì với từng đề tài gợi ý</h4>
<table>
  <thead>
    <tr><th>#</th><th>Đề tài dự án xuyên suốt</th><th>Đầu ra tăng cứng cụ thể ở Mốc 7</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>LabFlow — API đặt phòng lab &amp; thiết bị trường học</strong></td><td>Kiểm env hỏng-sớm + <code>SecretBox</code>; lịch sử Git sạch <code>gitleaks</code> + pre-commit hook; Dockerfile multi-stage có <code>.dockerignore</code> &amp; <code>USER node</code> + CI ghim SHA; proxy BFF cho API lịch/email/GIF xoay khoá 0-rebuild &amp; DTO người dùng sạch.</td></tr>
    <tr><td>2</td><td><strong>MiniLMS — Nền tảng khoá học &amp; nộp bài mini</strong></td><td>Kiểm chặt JWT/DB/R2 lúc khởi động + lọc env tiến trình con quanh FFmpeg/xử lý media; lịch sử Git sạch + quét CI; BuildKit secret mount cho gói private; proxy BFF cho API video/AI chấm bài (cấm <code>NEXT_PUBLIC_OPENAI_API_KEY</code>!) &amp; lọc sạch SSR props giảng viên/sinh viên.</td></tr>
    <tr><td>3</td><td><strong>CampusWallet — Ví điểm trường học &amp; thanh toán thử</strong></td><td>Sổ tay xoay hai pha + <code>timingSafeEqual</code> cho bí mật webhook/nội bộ thanh toán; chốt <code>gitleaks</code> chặn khoá bí mật Stripe/VNPay/MoMo; không có <code>ARG</code>/<code>ENV</code> bí mật trong Docker &amp; log CI được che kín; chỉ giữ <code>pk_*</code> ở trình duyệt còn mọi lệnh thanh toán qua proxy backend.</td></tr>
    <tr><td>4</td><td><strong>StudyHub — Mạng xã hội hỏi đáp &amp; ghi chú Markdown</strong></td><td>Cấu hình hỏng-sớm + chặn dotfile Nginx giữ <code>/.well-known/</code>; pre-commit + quét lịch sử CI; Dockerfile tăng cứng + GitHub Actions ghim SHA; proxy backend <code>/api/v1/gifs</code> / xem trước liên kết giữ khoá phía server có cache &amp; rate limit, kèm tắt source map công khai.</td></tr>
    <tr><td>5</td><td><strong>ClinicDesk — Cổng đặt lịch phòng khám &amp; hồ sơ</strong></td><td>Mẫu két mã hoá/<code>/run/secrets/</code> + nhật ký kiểm toán sạch (không in dữ liệu bệnh nhân hay bí mật ra log); lịch sử Git sạch &amp; Push Protection; Docker non-root + che log CI; proxy backend cho dịch vụ gửi SMS/email nhắc lịch &amp; DTO danh sách trắng giữ bí mật khỏi <code>__NEXT_DATA__</code>.</td></tr>
    <tr><td>6</td><td><strong>TeamVault — Cổng chia sẻ tệp &amp; liên kết nhóm đồ án</strong></td><td>Kiểm env chặt + lọc env khi gọi công cụ tạo ảnh thu nhỏ/nén tệp; pre-commit chặn lỡ tay commit <code>.env</code>/<code>*.pem</code>; Docker multi-stage BuildKit + quét bí mật <code>trivy</code> trong CI; khoá ký R2 chỉ nằm ở server, không có <code>NEXT_PUBLIC_*</code> nhạy cảm và tắt lộ <code>.js.map</code>.</td></tr>
    <tr><td>7</td><td><strong>Đề tài tự chọn</strong></td><td>Áp đủ cả 4 tầng Secret-Zero cho cấu hình lúc chạy, lịch sử Git, Docker/CI và biên giới frontend/BFF; ghi danh mục bí mật và quy trình xoay khoá vào <code>README.md</code>.</td></tr>
  </tbody>
</table>

<div class="callout ok">
  <p><strong>🎯 Đạt khi (Checklist Mốc dự án 7):</strong></p>
  <ul>
    <li>Kho mã của bạn có kiểm tra biến môi trường hỏng-sớm + tệp <code>.env.example</code>, vượt qua <code>gitleaks</code> trên toàn bộ lịch sử Git (<code>0</code> lộ lọt), build sạch bằng Dockerfile multi-stage + <code>.dockerignore</code> + workflow CI ghim SHA, và đưa mọi API bên thứ ba đặc quyền qua proxy BFF không còn biến <code>NEXT_PUBLIC_*</code> nhạy cảm hay tệp <code>.js.map</code> công khai.</li>
    <li>Tệp <code>docs/milestone-7-secrets-fortress.md</code> liệt kê danh mục bí mật (mỗi bí mật nằm đâu, ai được đọc và kịch bản xoay khoá hai pha) kèm kết quả quét và chạy test trước/sau.</li>
    <li>Đẩy commit hoặc tag (ví dụ <code>milestone-7-secrets-fortress</code>) rồi nộp đường dẫn kho mã + tag ở khung bên dưới.</li>
  </ul>
</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/sec-7-5-lab/01-starter-lo-hong.mjs</code> và đối chiếu 8 dòng output (<code>[1]</code>–<code>[8]</code>) gộp 10 nhóm lỗ hổng bí mật &amp; cấu hình Chương 7 (ánh xạ sang Test <code>#1</code>–<code>#10</code>) trên máy của bạn.</li>
    <li>Mở tệp khung dựng sẵn <code>chay/sec-7-5-lab/my-fix.mjs</code> (đã export đủ 19 chữ ký hàm ném <code>Error(&apos;TODO&apos;)</code>), đổi dòng 29 trong <code>chay/sec-7-5-lab/03-bo-test-cham-diem.mjs</code> để import từ <code>./my-fix.mjs</code> và chạy <code>node --test chay/sec-7-5-lab/03-bo-test-cham-diem.mjs</code> để thấy bộ test chạy gọn và báo 10 lỗi <code>TODO</code> (không bị lỗi thiếu export).</li>
    <li>Hoàn thiện dần 19 thành phần xuất ra theo từng bài test một (từ Test #1 đến Test #10), chạy lại <code>node --test chay/sec-7-5-lab/03-bo-test-cham-diem.mjs</code> sau mỗi bước cho tới khi xanh đủ <code>pass 10</code>, <code>fail 0</code>.</li>
    <li>Cố ý làm yếu một chốt trong <code>02-loi-giai-va-chuan.mjs</code> — ví dụ tạm bỏ dòng đăng ký Base64 trong <code>createSafeCiLogger</code> hoặc bỏ phép kiểm <code>Object.hasOwn(query, &apos;url&apos;)</code> trong <code>createSafeThirdPartyProxy</code> — chạy lại <code>node --test chay/sec-7-5-lab/03-bo-test-cham-diem.mjs</code> để thấy đúng bài test hồi quy lập tức báo đỏ, rồi khôi phục lại.</li>
  </ol>
  <p><strong>Đạt khi:</strong> lệnh <code>node --test chay/sec-7-5-lab/03-bo-test-cham-diem.mjs</code> in ra <code>tests 10</code>, <code>pass 10</code>, <code>fail 0</code> khi chấm tệp <code>my-fix.mjs</code> do bạn tự viết, và bạn đã kiểm chứng việc gỡ một chốt lập tức làm test báo đỏ.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Fail-Fast Config Validation (Kiểm cấu hình hỏng-sớm)</span><span class="v">Kiểm tra đủ và đúng định dạng các bí mật ngay lúc khởi động và dừng tiến trình lập tức thay vì lùi về giá trị dự phòng yếu như dev-secret.</span></div>
  <div class="kv"><span class="k">Two-Phase Key Rotation (Xoay khoá hai pha)</span><span class="v">Quy trình đổi khoá không gián đoạn: pha 1 cấp và triển khai khoá mới song song khoá cũ, pha 2 thu hồi khoá cũ và kiểm chứng mã 401 KEY_REVOKED.</span></div>
  <div class="kv"><span class="k">Shannon Entropy (Độ hỗn loạn Shannon)</span><span class="v">Thước đo mức độ ngẫu nhiên theo bit trên mỗi ký tự giúp máy quét bí mật nhận diện các token ngẫu nhiên cao dù không có tiền tố quen thuộc.</span></div>
  <div class="kv"><span class="k">git-filter-repo (Công cụ viết lại lịch sử Git)</span><span class="v">Công cụ hiện đại được khuyến nghị thay cho git filter-branch lỗi thời để dọn sạch blob bí mật khỏi lịch sử Git sau khi đã xoay khoá.</span></div>
  <div class="kv"><span class="k">OverlayFS Whiteout (Nhãn xoá .wh.* tầng ảnh)</span><span class="v">Tệp đánh dấu Docker tạo ra khi xoá tệp ở tầng trên — chỉ ẩn khỏi lệnh ls trong khi tầng bên dưới vẫn lưu nguyên tệp bí mật bản rõ.</span></div>
  <div class="kv"><span class="k">BuildKit Secret Mount (Gắn bí mật tạm lúc build)</span><span class="v">Cờ --mount=type=secret gắn tệp bí mật tạm trong RAM cho một lệnh RUN duy nhất để khoá build không bao giờ ghi vào tầng ảnh hay docker history.</span></div>
  <div class="kv"><span class="k">Commit SHA Pinning (Ghim mã băm commit 40 ký tự)</span><span class="v">Gọi GitHub Action bằng mã băm commit 40 ký tự bất biến thay vì tag thả nổi như @v4 nhằm ngăn tấn công chiếm quyền chuỗi cung ứng.</span></div>
  <div class="kv"><span class="k">Backend-for-Frontend / BFF Proxy (Proxy trung gian phía máy chủ)</span><span class="v">Tuyến backend có xác thực giữ khoá API bên thứ ba trong biến môi trường lúc chạy, hỗ trợ cache, giới hạn tần suất, chặn proxy mở SSRF và xoay khoá không cần rebuild.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chương 7 bảo vệ bí mật xuyên suốt cả vòng đời: bộ nhớ lúc chạy và két mã hoá (7.1), lịch sử Git và pre-commit (7.2), tầng ảnh Docker và log CI/CD (7.3), cùng ranh giới tin cậy của trình duyệt (7.4).</li>
  <li>Luôn hỏng sớm khi thiếu hoặc yếu bí mật, bọc bí mật trong hộp che log như <code>SecretBox</code>, lọc danh sách trắng <code>env</code> tiến trình con, so token nội bộ bằng <code>crypto.timingSafeEqual</code> và chặn dotfile nhưng giữ <code>/.well-known/</code>.</li>
  <li>Commit Git và tầng ảnh Docker đều bất biến: <code>git rm .env</code> và <code>RUN rm -f .env</code> không bao giờ xoá được bí mật đã lọt — luôn <strong>xoay khoá trước (hai pha)</strong>, rồi mới dọn bằng <code>git-filter-repo</code> hoặc build sạch với <code>.dockerignore</code> và BuildKit <code>--mount=type=secret</code>.</li>
  <li>Bộ che log CI kiểu chuỗi đơn giản gãy ngay trước Base64, URL-encode, Basic Auth, khoá nhiều dòng và token động; cần kết hợp che đa biến thể với truyền biến qua <code>env:</code>, cấm <code>set -x</code>, <code>fetch-depth: 0</code> và ghim commit SHA 40 ký tự.</li>
  <li>Mọi thứ gửi xuống trình duyệt (<code>NEXT_PUBLIC_*</code>, gói JS, <code>__NEXT_DATA__</code>, <code>.js.map</code>) đều công khai: đưa khoá API bên thứ ba đặc quyền vào proxy BFF tăng cứng để cache, giới hạn tần suất, chặn proxy mở SSRF và xoay khoá không cần rebuild.</li>
  <li>Khoá chặt cả 4 trụ cột bằng bộ test hồi quy tự động để mọi lần sửa mã, chỉnh Dockerfile hay cập nhật workflow sau này không bao giờ âm thầm mở lại đường rò bí mật.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Phân loại chuẩn 2025 nối Chương 7 qua A02 (Cấu hình sai), A03 (Lỗi chuỗi cung ứng phần mềm), A04 (Lỗi mật mã) và A07 (Lỗi xác thực).</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OWASP Secrets Management Cheat Sheet</span><span class="lc-sub">Bảng kiểm toàn diện về lưu trữ bí mật, mã hoá lúc nghỉ, phân quyền tối thiểu, nhật ký kiểm toán và quy trình xoay khoá an toàn.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Gitleaks — Máy quét bí mật mã nguồn mở chính thức</span><span class="lc-sub">Công cụ dòng lệnh quét trọn lịch sử Git, vùng staged pre-commit và dây chuyền CI bằng luật regex + entropy và tệp .gitleaks.toml.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/build/building/secrets/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Docker Docs — BuildKit Build Secrets</span><span class="lc-sub">Tài liệu chính thức về --mount=type=secret và lý do ARG/ENV làm lộ bí mật vào docker history, tầng ảnh và siêu dữ liệu provenance.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">OWASP Docker Security Cheat Sheet</span><span class="lc-sub">Quy chuẩn production cho .dockerignore, USER không phải root, ảnh nền tối giản, gắn bí mật lúc chạy và quét ảnh container.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-boot/reference/features/external-config.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring Boot Externalized Configuration</span><span class="lc-sub">Tài liệu chính thức về thứ tự ưu tiên biến môi trường, configtree:/run/secrets/ và kiểm hợp lệ hỏng-sớm @ConfigurationProperties + @Validated.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-7-6-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 7.6 — Kiểm tra Chương 7 (8 câu tình huống)</span><span class="lc-sub">Kiểm tra phản xạ về .env, rò lịch sử Git, tầng ảnh Docker, che log CI và NEXT_PUBLIC_* trước khi sang Chương 8 (Chuỗi cung ứng và thư viện phụ thuộc).</span></span>
</a>
<a class="link-card" href="/courses/devsecops">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: DevSecOps — Bảo mật trong CI/CD</span><span class="lc-sub">Đi sâu hơn vào quét bí mật tự động, định danh OIDC ngắn hạn, ký số container và tăng cứng dây chuyền CI/CD.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.6 — Chapter 7 quiz|||7.6 — Kiểm tra Chương 7",
      slug: "sec-7-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu hỏi tình huống thực tế kiểm tra toàn bộ Chương 7: lưu trữ bí mật đúng chỗ (.env, fail-fast, /run/secrets/, Secret Manager, Spring Boot configtree), ứng phó và chặn lộ bí mật trong lịch sử Git (xoay khoá trước, git-filter-repo, gitleaks, fetch-depth: 0), giữ bí mật sạch trong ảnh Docker & log CI (tầng ảnh, BuildKit --mount=type=secret, vượt bộ che ***, pull_request_target, OIDC) và bảo vệ ranh giới trình duyệt (NEXT_PUBLIC_*, proxy backend BFF, SSR/RSC props, Source Maps, Security Rules/RLS).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.6 · Quiz</span>
<h2>Check what stuck across Secrets Management, Git History Leaks, Docker/CI Pipelines, and Browser Boundaries</h2>
<p class="lead">Eight realistic code-review, cloud-deployment, and incident-response scenarios covering all of Chapter 7 (Lessons 7.1 to 7.4 and Lab 7.5). You have 20 minutes — inspect every <code>.env</code> loader, Git incident plan, Dockerfile, GitHub Actions workflow, Next.js bundle, and Spring Boot config as if you are the backend engineer signing off a production release.</p>

<div class="callout ok">
<p><strong>Target score: 7/8 or higher.</strong> None of these questions test rote memorisation — each recreates a real student-project (SWP391) or internship (OJT) trap checking whether you catch silent secret fallbacks and <code>process.env</code> leaks (7.1), wrong Git leak recovery order and CI blind spots (7.2), immutable Docker layer / CI masking bypasses (7.3), and <code>NEXT_PUBLIC_*</code> / Open Proxy / SSR prop / RLS mistakes (7.4). Remember our lab ethics rule: only test secret scanners, local proxies, or demo exploit scripts against your own local <code>127.0.0.1</code> apps and dummy keys.</p>
</div>

<h3>Self-check before you start</h3>
<p>Before starting the timer, ask yourself these six quick questions — if any one feels fuzzy, review that lesson first:</p>
<ul>
<li>Can I explain why a private GitHub repository is NOT a secret vault, why <code>process.env.JWT_SECRET || 'dev-secret'</code> and Spring's <code>&#36;{JWT_SECRET:local-dev-secret}</code> silently break production security, and why production favors <code>/run/secrets/</code> (<code>tmpfs</code>) or a Secret Manager over plain <code>.env</code> + inherited <code>process.env</code>? — review <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Lesson 7.1</a>.</li>
<li>Can I explain why zero-downtime key rotation uses versioned <code>current</code> + <code>previous</code> keys (and immediate revocation on compromise), and why comparing internal tokens with <code>===</code> leaks secrets compared to <code>crypto.timingSafeEqual</code>? — review <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Lesson 7.1</a>.</li>
<li>Can I execute the exact leak response order — <strong>ROTATE FIRST, verify 401/<code>InvalidClientTokenId</code>, audit logs, THEN rewrite history with <code>git-filter-repo</code> and require fresh clones</strong> — and explain why <code>git rm .env</code> fails and why a teammate running <code>git pull</code> resurrects leaked history? — review <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a>.</li>
<li>Can I explain why local pre-commit hooks (<code>--no-verify</code>) and default <code>actions/checkout@v4</code> (<code>fetch-depth: 1</code>) leave a double blind spot, how <code>gitleaks</code> catches custom internal keys via regex + Shannon Entropy, and where Maven credentials belong in Spring Boot projects? — review <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a>.</li>
<li>Can I explain why <code>RUN rm -f .env</code> (whiteout <code>.wh..env</code>) and <code>ARG NPM_TOKEN</code> (<code>docker history --no-trunc</code> + BuildKit <code>provenance: mode=max</code>) still leak secrets in Docker images, and how <code>.dockerignore</code> + <code>RUN --mount=type=secret</code> + multi-stage builds eliminate build-time leaks? — review <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Lesson 7.3</a>.</li>
<li>Can I spot all four GitHub Actions <code>***</code> log-masking bypasses (Base64, <code>curl -v</code> Basic Auth, multi-line secrets, unmasked dynamic tokens), <code>pull_request_target</code> pwn requests, mutable action tags (<code>CVE-2025-30066</code>), and browser leaks (<code>NEXT_PUBLIC_*</code> inlining, Open Proxy SSRF, SSR/RSC props, public <code>.js.map</code>, and unrestricted Firebase/Supabase rules)? — review <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Lesson 7.3</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Lesson 7.4</a>.</li>
</ul>

<h3>Chapter 7 mental map in 30 seconds</h3>
<p>In <strong>OWASP Top 10:2025</strong>, Chapter 7 touches five categories that frequently chain together in real breaches:</p>
<ul>
<li><strong>A02:2025 Security Misconfiguration</strong> (formerly <code>A05:2021</code>): unsafe defaults and deployment exposure — such as <code>.env</code> served by Nginx, public <code>/actuator/env</code>, missing <code>.dockerignore</code>, dangerous <code>pull_request_target</code> workflows, and public production Source Maps (<code>*.js.map</code>).</li>
<li><strong>A04:2025 Cryptographic Failures</strong> (formerly <code>A02:2021</code>): weak protection of keys and sensitive data at rest or in artifacts — such as cleartext secrets left in Git history, Docker layers, JS bundles, or application/CI logs.</li>
<li><strong>A03:2025 Software Supply Chain Failures</strong> (new standalone category in 2025): compromised CI actions pinned to mutable tags (such as <code>tj-actions/changed-files</code>, <code>CVE-2025-30066</code>) and poisoned build uploaders (Codecov 2021) harvesting pipeline secrets.</li>
<li><strong>A07:2025 Authentication Failures</strong> (<code>A07:2021</code>): broken credential verification and lifecycle — such as silent fallback signing keys (<code>|| 'dev-secret'</code>), non-constant-time token checks (<code>===</code>), and failing to revoke/verify old credentials after a leak.</li>
<li><strong>A01:2025 Broken Access Control</strong> (<code>A01:2021</code>): missing server-side authorization — such as leaving Firestore Security Rules open (<code>if true</code>) or PostgreSQL RLS disabled behind a public client key, and writing an unhardened Open Proxy (<code>?url=</code>) that enables SSRF.</li>
</ul>
<p><em>Note:</em> this OWASP mapping is approximate — one real-world bug often spans multiple categories and CWEs depending on impact and OWASP edition (for example, hardcoded credentials like <code>CWE-798</code> appear under <code>A07</code> in OWASP 2021 and overlap with <code>A04</code>/<code>A02</code>, while secrets in logs like <code>CWE-532</code> overlap with logging and cryptographic failures).</p>
<p><strong>Everyday analogy:</strong> think of Chapter 7 as four places where a cafe's safe combination leaks if you are careless:</p>
<ul>
<li><strong>7.1 · Secrets &amp; <code>.env</code>:</strong> Writing the cafe's opening hours (ordinary config) on the glass door is fine — writing the safe combination (secret) on the door, leaving a default code like <code>0000</code>, or handing the whole key ring to every delivery runner (<code>process.env</code> inheritance) is not.</li>
<li><strong>7.2 · Git History:</strong> Git is an accounting ledger written in ink — crossing out a password on page 2 (<code>git rm .env</code>) leaves page 1 completely readable forever; once a key touches the ledger, change the lock FIRST, then clean the book.</li>
<li><strong>7.3 · Docker &amp; CI Logs:</strong> Docker layers are stacked glass sheets (<code>rm</code> only sticks an opaque sticker on top while the sheet underneath still holds <code>.env</code>), and CI log masking is an automatic black marker that only recognizes one exact word — encode it in Base64 and the marker walks right past it.</li>
<li><strong>7.4 · Browser Boundary:</strong> Putting a private API key in <code>NEXT_PUBLIC_*</code> is like printing your safe combination on the back of every customer's paper menu; keep the VIP card behind the reception counter (a hardened backend proxy / BFF) and only hand customers public table numbers.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">7.1 · Storage</span>
    <span class="lz-t">Fail fast, isolate runtime</span>
    <span class="lz-d">Keep <code>.env</code> in <code>.gitignore</code> (commit only <code>.env.example</code>); ban fallback secrets (<code>|| 'dev'</code> / <code>&#36;{K:dev}</code>); restrict child <code>env</code>; compare tokens with <code>timingSafeEqual</code>; graduate to <code>/run/secrets/</code> (<code>configtree:</code>) or a Secret Manager with versioned rotation.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">7.2 · Git</span>
    <span class="lz-t">Rotate first, block at 4 layers</span>
    <span class="lz-d">Never rely on <code>git rm .env</code>; rotate/revoke first (two-phase if shared) and verify <code>401</code>; clean with <code>git-filter-repo</code> + team fresh clone; combine pre-commit <code>gitleaks</code>, GitHub Push Protection, and CI <code>fetch-depth: 0</code> (regex + Shannon Entropy).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">7.3 · Docker &amp; CI</span>
    <span class="lz-t">Zero secrets in layers &amp; logs</span>
    <span class="lz-d">Exclude <code>.env*</code> in <code>.dockerignore</code>; replace <code>ARG</code>/<code>ENV</code>/<code>COPY</code> tokens with BuildKit <code>--mount=type=secret</code> + multi-stage + non-root <code>USER</code>; avoid <code>set -x</code>/<code>curl -v</code>/Base64 dumps; ban <code>pull_request_target</code> + <code>head.sha</code>; pin action SHAs and use OIDC.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">7.4 · Browser</span>
    <span class="lz-t">Treat client code as public</span>
    <span class="lz-d">Never put secrets in <code>NEXT_PUBLIC_*</code>/<code>VITE_*</code>; proxy paid APIs behind a hardcoded-host BFF with auth, cache, rate limit, timeout, and sanitized errors; trim SSR/RSC props with Prisma <code>select</code> + <code>server-only</code>; disable public <code>.js.map</code>; lock down Security Rules/RLS.</span>
  </div>
</div>

<p>When reviewing a full-stack application (Next.js + Express + Docker + GitHub Actions + Spring Boot 3) during your capstone or OJT, check that all four secret-lifecycle layers reinforce one another:</p>

<div class="lz-stack">
  <div class="lz-layer">
    <span class="lz-k">Layer 1 · Workstation &amp; Git boundary (7.1, 7.2)</span>
    <span class="lz-v"><code>.env</code> and <code>application-local.yml</code> in <code>.gitignore</code>, Maven credentials outside Git (<code>~/.m2/settings.xml</code>), local <code>gitleaks</code> pre-commit hook, server-side GitHub Push Protection (with delegated bypass — requiring reviewer approval — and alerts), and mandatory CI scan with <code>fetch-depth: 0</code>.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Layer 2 · Build, Docker image &amp; CI pipeline (7.3)</span>
    <span class="lz-v">Strict <code>.dockerignore</code>, <code>RUN --mount=type=secret</code> (never <code>ARG</code>/<code>ENV</code>/<code>COPY</code> for tokens), multi-stage builds + <code>npm prune --omit=dev</code> + non-root <code>USER</code>, <code>trivy image --scanners secret</code>, minimal workflow <code>permissions:</code>, 40-char pinned action SHAs, OIDC (<code>id-token: write</code>), and zero <code>pull_request_target</code> + <code>head.sha</code> checkouts.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Layer 3 · Runtime server &amp; Secret Manager (7.1)</span>
    <span class="lz-v">Fail-fast schema validation on startup (Express / Spring <code>@ConfigurationProperties</code> + <code>@Validated</code>), no hardcoded fallback values, <code>/run/secrets/</code> (<code>tmpfs</code> / Spring <code>configtree:</code> reading each secret file as a property) or AWS Secrets Manager / Vault, allowlisted child-process <code>env</code>, masked <code>inspect</code>/<code>toString()</code>, locked-down <code>/actuator/env</code>, and Nginx dotfile block preserving <code>/.well-known/</code>.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Layer 4 · Browser, BFF proxy &amp; public-key controls (7.4)</span>
    <span class="lz-v">Zero server secrets in <code>NEXT_PUBLIC_*</code>, dedicated backend proxies (fixed upstream host/path, runtime key, cache, per-user rate limit, <code>AbortSignal.timeout</code>, generic <code>502</code>), Prisma <code>select</code> / Java <code>record</code> DTOs + <code>import 'server-only'</code>, <code>productionBrowserSourceMaps: false</code>, and enforced Firestore Security Rules / PostgreSQL RLS + Google Maps Referer/quota caps.</span>
  </div>
</div>

<h3>Quick glossary of key terms in the quiz</h3>
<p>Six compact engineering terms appear across the quiz options and explanations — scan this one-line refresher before starting the timer:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Fail-fast validation</span><span class="v">Refusing to start the server immediately with a clear error naming the missing variable (never printing its value) when required secrets are absent or too short — instead of falling back to <code>'dev-secret'</code> (review <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Lesson 7.1</a>).</span></div>
  <div class="kv"><span class="k">Shannon Entropy</span><span class="v">A numeric measure of character randomness used by scanners like <code>gitleaks</code> alongside regex to flag high-randomness custom keys that lack standard vendor prefixes (review <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a>).</span></div>
  <div class="kv"><span class="k">Whiteout file (<code>.wh.*</code>)</span><span class="v">A hidden OverlayFS marker created when a later Docker layer runs <code>rm</code>; it hides a file at runtime without erasing a single byte from the immutable layer below (review <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Lesson 7.3</a>).</span></div>
  <div class="kv"><span class="k">Provenance attestation</span><span class="v">BuildKit metadata describing how an image was built; with <code>mode=max</code> (default in <code>docker/build-push-action</code> on public repos), build args (<code>ARG</code>) are recorded even from discarded stages (review <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Lesson 7.3</a>).</span></div>
  <div class="kv"><span class="k">Build-time inlining</span><span class="v">Static find-and-replace performed during <code>next build</code> or <code>vite build</code> that pastes <code>NEXT_PUBLIC_*</code> / <code>VITE_*</code> values literally into public client JavaScript chunks (review <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Lesson 7.4</a>).</span></div>
  <div class="kv"><span class="k">Publishable key &amp; RLS</span><span class="v">A public project identifier (Stripe <code>pk_*</code>, Firebase <code>apiKey</code>, Supabase <code>anon</code>) safe in browsers ONLY because authorization is enforced server-side via <code>sk_*</code>, Security Rules, or PostgreSQL Row Level Security (review <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Lesson 7.4</a>).</span></div>
</div>

<h3>At work: a real pull-request review</h3>
<p>Picture an OJT sprint where a teammate opens a pull request titled <em>"Wire up prod config, Dockerfile, GitHub Actions CI, and AI/GIF frontend integration"</em> across a Next.js + Express + Spring Boot 3 monorepo. Everything builds green locally, yet a senior engineer blocks the PR with four Chapter 7 review comments:</p>
<ul>
<li><strong>Fallback secrets, child env &amp; Actuator (7.1):</strong> <em>"Never write <code>process.env.JWT_SECRET || 'dev-secret'</code> in Express or <code>&#36;{JWT_SECRET:local-dev-secret}</code> in Spring's <code>application.yml</code> — one env typo on VPS silently runs production with a guessable key! Also lock down <code>/actuator/env</code>, compare <code>X-Internal-Token</code> with <code>crypto.timingSafeEqual</code>, and pass an allowlisted <code>env</code> to <code>execFile('ffmpeg')</code> so child processes do not inherit <code>DATABASE_URL</code>."</em></li>
<li><strong>Shallow CI scan &amp; Git leak hygiene (7.2):</strong> <em>"Your workflow calls <code>actions/checkout@v4</code> without <code>fetch-depth: 0</code>, so a PR that adds <code>.env</code> in commit 1 and runs <code>git rm .env</code> in commit 2 passes CI silently! Also remove <code>.mvn/settings.xml</code> credentials from Git, turn on GitHub Push Protection, and if a real key ever hits Git, rotate/revoke it FIRST before touching <code>git-filter-repo</code>."</em></li>
<li><strong>Docker layer &amp; CI masking leaks (7.3):</strong> <em>"<code>COPY . .</code> without <code>.dockerignore</code> followed by <code>RUN rm -f .env</code> still leaves <code>.env</code> inside the lower layer, and <code>ARG NPM_TOKEN</code> leaks via <code>docker history --no-trunc</code> and BuildKit <code>provenance: mode=max</code> — switch to <code>RUN --mount=type=secret</code> + multi-stage + non-root <code>USER</code>. In Actions, drop <code>pull_request_target</code> with <code>head.sha</code>, remove <code>set -x</code>/<code>curl -v</code>, pin third-party actions to 40-char commit SHAs, and switch AWS deploy to OIDC."</em></li>
<li><strong>Browser leaks &amp; Open Proxy trap (7.4):</strong> <em>"<code>NEXT_PUBLIC_OPENAI_API_KEY</code> is baked into public <code>/_next/static/chunks/*.js</code> regardless of <code>.gitignore</code> or CORS — move it behind a dedicated Express/Spring proxy with a hardcoded host, auth, rate limit, cache, timeout, and clean <code>502</code> errors (NEVER a generic <code>/api/proxy?url=</code> Open Proxy!). Also add Prisma <code>select</code> so <code>passwordHash</code> does not serialize into RSC props, set <code>productionBrowserSourceMaps: false</code>, and lock down Firestore Rules / PostgreSQL RLS."</em></li>
</ul>

<h3>What interviewers will ask</h3>
<p>These three Chapter 7 synthesis questions appear frequently in OJT and junior backend interviews — open with the crisp verdict, then name the exact defense layers:</p>
<ul>
<li><strong>"You just pushed a production <code>.env</code> with an AWS key and DB password to GitHub. What exact steps do you take in the next 30 minutes, and why is <code>git rm .env</code> useless?"</strong> — Treat the credentials as compromised immediately (bots scrape public GitHub in minutes; <code>git rm .env</code> only hides the file from <code>HEAD</code> while the plaintext blob remains in <code>.git/objects</code>, forks, and PR refs). Step 1: <strong>rotate and revoke first</strong> (two-phase rotation if multiple live services share the key: deploy new key, then revoke old key) and verify the old key returns <code>InvalidClientTokenId</code> / <code>401</code>. Step 2: audit CloudTrail and DB logs across the exposure window. Step 3: rewrite history with <code>git-filter-repo --invert-paths --path .env</code>, force-push after a brief freeze, and require every teammate to freshly clone (avoiding <code>git pull</code> resurrection). Step 4: prevent recurrence with pre-commit <code>gitleaks</code>, GitHub Push Protection, and CI <code>fetch-depth: 0</code>.</li>
<li><strong>"Why do <code>RUN rm -f .env</code> and <code>ARG NPM_TOKEN</code> still leak inside a Docker image, and how can a GitHub Actions workflow leak a secret even though GitHub masks secrets as <code>***</code>?"</strong> — Docker layers are immutable: <code>rm</code> only writes an OverlayFS whiteout (<code>.wh..env</code>) while the earlier <code>COPY</code> layer retains <code>.env</code> (visible via <code>docker save</code>/<code>dive</code>), and <code>ARG</code> is recorded in <code>docker history --no-trunc</code> and BuildKit <code>provenance: mode=max</code> — use <code>.dockerignore</code> + <code>RUN --mount=type=secret</code> + multi-stage builds. In GitHub Actions, <code>***</code> only masks the exact literal string: Base64/URL/JSON encoding (as in <code>tj-actions/changed-files</code> <code>CVE-2025-30066</code>), <code>curl -v</code> <code>Authorization: Basic</code> headers, multi-line PEM/JSON keys, unmasked dynamic tokens, and <code>pull_request_target</code> + <code>head.sha</code> checkouts all bypass masking — pin action SHAs, minimize <code>permissions:</code>, never log transformed secrets, and prefer OIDC.</li>
<li><strong>"Why can't we store an OpenAI key in <code>NEXT_PUBLIC_*</code> even when <code>.env</code> is in <code>.gitignore</code> and CORS is locked down — yet Stripe gives us <code>pk_live_*</code> and Firebase gives us <code>apiKey</code> for the browser?"</strong> — <code>.gitignore</code> only keeps <code>.env</code> out of Git; <code>next build</code> statically inlines <code>NEXT_PUBLIC_*</code> into public <code>.js</code> chunks, and CORS only restricts browsers (not <code>curl</code> or attacker scripts), plus rotating a build-baked key requires rebuilding the frontend. Paid/privileged keys must live in server-side runtime env behind a hardened, fixed-host backend proxy (with auth, cache, rate limit, timeout, and sanitized errors). By contrast, Stripe <code>pk_*</code> and Firebase/Supabase client keys are public identifiers — safe ONLY because real authorization lives on the server (Stripe <code>sk_*</code>, Google Maps Referer/quota limits, Firestore Security Rules, and PostgreSQL RLS).</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — confusing "hidden from my quick check" with "actually removed from the blast radius."</strong> Almost every missed question in Chapter 7 — and most real-world secret breaches — comes from four false comforts: trusting a private GitHub repo, secret fallback (<code>|| 'dev-secret'</code> / <code>&#36;{K:dev}</code>), or plain <code>process.env</code> without fail-fast checks and child-env isolation (7.1); running <code>git rm .env</code>, cleaning history before rotating keys, or trusting local hooks + shallow <code>fetch-depth: 1</code> CI (7.2); checking <code>ls -la</code> after <code>RUN rm -f .env</code>, passing tokens via <code>ARG</code>, or assuming GitHub's <code>***</code> masking catches Base64 and <code>pull_request_target</code> (7.3); and assuming <code>.gitignore</code>/CORS protect <code>NEXT_PUBLIC_*</code>, replacing them with an Open Proxy <code>?url=</code>, or leaving SSR props / <code>.js.map</code> / Firestore rules wide open (7.4). Always verify at the storage, ledger, layer, and network-payload level.</p>
</div>

<h3>How to use your score</h3>
<p>Every missed question maps straight to a Chapter 7 lesson and the real-world breaches behind it — re-run that lesson's Node.js demo before moving on to Chapter 8:</p>
<table>
  <thead>
    <tr>
      <th>Real-world milestone / CVE</th>
      <th>Key lesson</th>
      <th>Quiz &amp; review</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Uber private GitHub AWS keys (2016/2017), Toyota T-Connect (2017–2022) &amp; CircleCI session/env breach (01/2023)</td>
      <td>Private repos are not vaults; ban fallback secrets, isolate child <code>env</code>, and move to <code>/run/secrets/</code> or a Secret Manager with versioned rotation.</td>
      <td>Q1–2 · <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Lesson 7.1</a></td>
    </tr>
    <tr>
      <td>Dropbox 130 private repos (10/2022), Andrew Hoffman AWS mining bill (2014/2015) &amp; NDSS 2019 <em>"How Bad Can It Git?"</em></td>
      <td><code>git rm .env</code> leaves plaintext blobs in <code>.git/objects</code>; rotate &amp; verify <code>401</code> first, clean with <code>git-filter-repo</code> + fresh clone, and scan CI with <code>fetch-depth: 0</code>.</td>
      <td>Q3–4 · <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a></td>
    </tr>
    <tr>
      <td>Codecov Bash Uploader (2021), Travis CI fork PR leak (<code>CVE-2021-41077</code>, 2021) &amp; <code>tj-actions/changed-files</code> (<code>CVE-2025-30066</code>, 03/2025)</td>
      <td>Never pass secrets via <code>COPY</code>/<code>ARG</code>/<code>ENV</code> (use <code>--mount=type=secret</code>); Base64/<code>curl -v</code>/<code>pull_request_target</code> bypass <code>***</code> — pin 40-char SHAs and use OIDC.</td>
      <td>Q5–6 · <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Lesson 7.3</a></td>
    </tr>
    <tr>
      <td>Missouri DESE HTML SSN leak (2021), Appthority (2018) / Check Point (2022) open Firebase surveys &amp; Truffle Security Common Crawl (02/2025)</td>
      <td>Anything shipped to the browser (<code>NEXT_PUBLIC_*</code>, SSR/RSC props, <code>.js.map</code>) is public; use hardened fixed-host backend proxies and enforce Security Rules / RLS.</td>
      <td>Q7–8 · <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Lesson 7.4</a></td>
    </tr>
  </tbody>
</table>

<div class="note-ct">
  <p><strong>Two illustrative lessons from internal student-project logs (internal engineering examples, not public incidents; no production exploitation observed):</strong></p>
  <ul>
    <li><strong>02/07/2026 (Browser-exposed third-party key — Q5, Q7):</strong> A GIF picker became flaky and returned HTTP <code>403</code> because the frontend called GIPHY directly with <code>NEXT_PUBLIC_GIPHY_API_KEY</code> (baked at build time) and fell back to GIPHY's revoked public beta key when missing at build — fixed by routing through a backend proxy (<code>/api/v1/gifs</code> in <code>src/routes/gifs.routes.ts</code>) with a server-side runtime env key, response caching, and zero-rebuild key rotation via container restart.</li>
    <li><strong>15/11/2026 (Internal token comparison &amp; revocation verification — Q1, Q3):</strong> A code review caught an internal route (<code>/role</code>) comparing <code>X-Internal-Token</code> with plain <code>===</code> instead of <code>timingSafeEqual</code> (with byte-length check first), and separately confirmed why updating revocation state without verifying that old tokens actually fail with HTTP <code>401</code> leaves revoked credentials usable.</li>
  </ul>
</div>

<p><strong>Want deeper infrastructure context?</strong> Explore the companion <a href="/courses/git">Git &amp; GitHub</a>, <a href="/courses/docker">Docker</a>, <a href="/courses/github-actions">GitHub Actions</a>, <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>, <a href="/courses/nextjs">Next.js</a>, <a href="/courses/deploy-vps">Deploy to VPS</a>, and <a href="/courses/spring-boot">Spring Boot</a> courses.</p>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OWASP Secrets Management Cheat Sheet</span><span class="lc-sub">End-to-end lifecycle guidance covering storage, least-privilege access, CI/CD injection, audit logging, and key rotation.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/secret-scanning/about-secret-scanning" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secret Scanning &amp; Push Protection</span><span class="lc-sub">Official reference on blocking leaked credentials before they reach GitHub, delegated bypasses, and partner revocation alerts.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/build/building/secrets/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Docker Docs — BuildKit Build Secrets</span><span class="lc-sub">How to pass npm, Maven, or SSH credentials with --mount=type=secret without leaving traces in image layers, history, or provenance.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">OWASP Docker Security Cheat Sheet</span><span class="lc-sub">Hardening checklist for non-root containers, minimal multi-stage images, runtime secret mounts, and avoiding secret leakage in image metadata.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-boot/reference/features/external-config.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Boot — Externalized Configuration</span><span class="lc-sub">Official guide to environment variable precedence, configtree:/run/secrets/, and validated @ConfigurationProperties without hardcoded fallbacks.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-7-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Review Lab 7.5 — Chapter 7 Lab &amp; Project Milestone 7</span><span class="lc-sub">Re-run the hands-on secrets hardening lab across .env validation, Git scanning, Docker/CI hygiene, and backend proxy architecture.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next up: Chapter 8, Lesson 8.1 — npm audit and reading advisories</span><span class="lc-sub">Move from secrets and configuration hygiene to software supply chain security: reading vulnerability advisories and upgrading dependencies safely.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.6 · Kiểm tra</span>
<h2>Kiểm tra độ vững Chương 7: Quản lý Bí mật, Lịch sử Git, Ảnh Docker/Log CI và Ranh giới Trình duyệt</h2>
<p class="lead">Tám câu hỏi tình huống đọc mã, triển khai cloud và xử lý sự cố bám sát toàn bộ Chương 7 (từ Bài 7.1 đến Bài 7.4 và Lab 7.5). Bạn có 20 phút — hãy soi từng bộ nạp <code>.env</code>, kế hoạch xử lý lộ Git, Dockerfile, workflow GitHub Actions, bundle Next.js và cấu hình Spring Boot như một kỹ sư backend đang ký duyệt bản phát hành production.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 câu trở lên.</strong> Đề không hỏi học thuộc định nghĩa suông — mỗi câu tái hiện một cái bẫy có thật ở đồ án nhóm (SWP391) hoặc kỳ thực tập (OJT), kiểm tra xem bạn có bắt ra lỗi dự phòng bí mật âm thầm và rò <code>process.env</code> (7.1), sai thứ tự ứng cứu lộ Git và điểm mù CI (7.2), vượt rào tầng ảnh Docker / che log CI (7.3), cùng các lỗi <code>NEXT_PUBLIC_*</code> / Open Proxy / SSR props / RLS (7.4) hay không. Nhớ luật đạo đức xuyên suốt khoá: chỉ chạy máy quét bí mật, proxy cục bộ hay kịch bản kiểm thử trên ứng dụng <code>127.0.0.1</code> và khoá giả của chính bạn.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Trước khi bấm bắt đầu, hãy tự hỏi 6 câu ngắn sau — câu nào còn lấn cấn, mở lại đúng bài đó xem trước:</p>
<ul>
<li>Tôi có giải thích được vì sao kho GitHub Private KHÔNG phải két sắt, vì sao <code>process.env.JWT_SECRET || 'dev-secret'</code> và <code>&#36;{JWT_SECRET:local-dev-secret}</code> bên Spring âm thầm phá vỡ bảo mật production, và vì sao production ưu tiên <code>/run/secrets/</code> (<code>tmpfs</code>) hay Secret Manager (trình quản lý bí mật) hơn tệp <code>.env</code> trần và <code>process.env</code> kế thừa không? — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Bài 7.1</a>.</li>
<li>Tôi có giải thích được cách xoay khoá không gián đoạn bằng khoá có phiên bản <code>current</code> + <code>previous</code> (và thu hồi ngay khi bị đánh cắp), cũng như lý do so sánh token nội bộ bằng <code>===</code> kém an toàn hơn <code>crypto.timingSafeEqual</code> không? — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Bài 7.1</a>.</li>
<li>Tôi có làm đúng thứ tự vàng khi lộ bí mật lên Git — <strong>XOAY KHOÁ TRƯỚC, kiểm chứng mã lỗi 401/<code>InvalidClientTokenId</code>, rà log, RỒI MỚI dọn lịch sử bằng <code>git-filter-repo</code> và yêu cầu cả nhóm clone mới</strong> — và giải thích được vì sao <code>git rm .env</code> vô tác dụng còn đồng đội chạy <code>git pull</code> sẽ làm lịch sử lộ sống dậy không? — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a>.</li>
<li>Tôi có giải thích được vì sao pre-commit hook cục bộ (<code>--no-verify</code>) cộng mặc định <code>actions/checkout@v4</code> (<code>fetch-depth: 1</code>) tạo thành điểm mù kép, cách <code>gitleaks</code> bắt khoá nội bộ không theo tiền tố chuẩn nhờ regex + Shannon Entropy (độ hỗn loạn Shannon), và nơi đặt thông tin đăng nhập Maven đúng chuẩn bên Spring Boot không? — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a>.</li>
<li>Tôi có giải thích được vì sao <code>RUN rm -f .env</code> (tệp che xoá whiteout <code>.wh..env</code>) và <code>ARG NPM_TOKEN</code> (lộ trong <code>docker history --no-trunc</code> + <code>provenance: mode=max</code> của BuildKit) vẫn giữ nguyên bí mật trong ảnh Docker, và cách <code>.dockerignore</code> + <code>RUN --mount=type=secret</code> + multi-stage build (xây nhiều giai đoạn) triệt tiêu rò rỉ lúc build không? — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Bài 7.3</a>.</li>
<li>Tôi có bắt ra đủ 4 kiểu lọt bộ che <code>***</code> trong log CI (Base64, Basic Auth ở <code>curl -v</code>, bí mật nhiều dòng, token mới sinh trước <code>::add-mask::</code>), lỗi <code>pull_request_target</code> ("pwn request"), thẻ action thay đổi được (<code>CVE-2025-30066</code>), cùng các đường rò ra trình duyệt (<code>NEXT_PUBLIC_*</code> gắn cứng lúc build, Open Proxy SSRF, SSR/RSC props, <code>.js.map</code> công khai và luật Firebase/Supabase mở toang) không? — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Bài 7.3</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Bài 7.4</a>.</li>
</ul>

<h3>Ôn nhanh mạch Chương 7 trong 30 giây</h3>
<p>Trong <strong>OWASP Top 10:2025</strong>, Chương 7 chạm tới năm nhóm rủi ro trọng yếu thường nối chuỗi nhau trong các vụ lộ lọt thật:</p>
<ul>
<li><strong>A02:2025 Security Misconfiguration</strong> (Cấu hình bảo mật sai — trước là <code>A05:2021</code>): mặc định lỏng lẻo và lộ khi triển khai — như tệp <code>.env</code> lộ qua Nginx, mở công khai <code>/actuator/env</code>, thiếu <code>.dockerignore</code>, workflow <code>pull_request_target</code> nguy hiểm và phát hành Source Map công khai (<code>*.js.map</code>).</li>
<li><strong>A04:2025 Cryptographic Failures</strong> (Lỗi mật mã và bảo vệ bí mật — trước là <code>A02:2021</code>): bảo vệ kém khoá và dữ liệu nhạy cảm khi lưu hoặc đóng gói — như để khoá dạng rõ trong lịch sử Git, tầng ảnh Docker, bundle JS hay log ứng dụng/CI.</li>
<li><strong>A03:2025 Software Supply Chain Failures</strong> (Lỗi chuỗi cung ứng phần mềm — mục độc lập mới năm 2025): Action CI bị chiếm quyền khi ghim bằng thẻ mềm (như <code>tj-actions/changed-files</code>, <code>CVE-2025-30066</code>) và công cụ tải báo cáo bị đầu độc (Codecov 2021) hút sạch bí mật pipeline.</li>
<li><strong>A07:2025 Authentication Failures</strong> (Lỗi xác thực — giữ nguyên <code>A07:2021</code>): hỏng khâu kiểm tra và vòng đời thông tin xác thực — như khoá ký dự phòng viết cứng (<code>|| 'dev-secret'</code>), so sánh token không hằng thời gian (<code>===</code>) và không thu hồi/kiểm chứng khoá cũ sau sự cố lộ.</li>
<li><strong>A01:2025 Broken Access Control</strong> (Phân quyền hỏng — giữ nguyên <code>A01:2021</code>): thiếu kiểm soát quyền phía máy chủ — như để mở luật Firestore (<code>if true</code>) hoặc tắt PostgreSQL RLS đằng sau khoá khách công khai, và viết Open Proxy (<code>?url=</code>) mở cửa cho SSRF.</li>
</ul>
<p><em>Lưu ý:</em> ánh xạ sang OWASP Top 10 chỉ mang tính gần đúng — một lỗi thực tế thường thuộc nhiều mục và nhiều CWE cùng lúc tuỳ hệ quả và phiên bản OWASP (ví dụ thông tin xác thực viết cứng <code>CWE-798</code> thường nằm ở <code>A07</code> trong bản 2021 và giao thoa với <code>A04</code>/<code>A02</code>, còn in bí mật ra log <code>CWE-532</code> giao thoa giữa lỗi ghi nhật ký và bảo vệ bí mật).</p>
<p><strong>Liên tưởng đời thường:</strong> hãy hình dung Chương 7 là bốn chỗ khiến mã két sắt của quán cà phê bị lộ nếu bạn sơ suất:</p>
<ul>
<li><strong>7.1 · Bí mật &amp; <code>.env</code>:</strong> Ghi giờ mở cửa (cấu hình thường) lên cửa kính là chuyện bình thường — nhưng ghi mã két sắt (bí mật) lên cửa, đặt mã dự phòng kiểu <code>0000</code> hay đưa nguyên chùm chìa khoá cho mọi nhân viên giao hàng (kế thừa <code>process.env</code>) là tự rước hoạ.</li>
<li><strong>7.2 · Lịch sử Git:</strong> Git là cuốn sổ cái kế toán viết bằng mực không tẩy — gạch bỏ mật khẩu ở trang 2 (<code>git rm .env</code>) thì trang 1 vẫn đọc rõ mồn một mãi mãi; khoá đã chạm sổ là phải ĐỔI Ổ KHOÁ TRƯỚC rồi mới dọn sổ sau.</li>
<li><strong>7.3 · Docker &amp; Log CI:</strong> Tầng ảnh Docker như chồng tấm kính trong suốt (<code>rm</code> chỉ dán thêm miếng đề-can đục lên trên chứ tấm kính dưới vẫn còn nguyên <code>.env</code>), còn bộ che log CI như cây bút xoá đen tự động chỉ biết dò đúng một từ nguyên mẫu — đổi sang Base64 là bút lướt qua luôn.</li>
<li><strong>7.4 · Ranh giới Trình duyệt:</strong> Đặt khoá API trả phí vào <code>NEXT_PUBLIC_*</code> chẳng khác nào in mã két sắt lên mặt sau mọi tờ thực đơn đưa cho khách; hãy giữ thẻ VIP sau quầy lễ tân (proxy backend / BFF tăng cứng) và chỉ phát cho khách số bàn công khai.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">7.1 · Lưu trữ</span>
    <span class="lz-t">Dừng sớm, cô lập lúc chạy</span>
    <span class="lz-d">Đưa <code>.env</code> vào <code>.gitignore</code> (chỉ commit <code>.env.example</code>); cấm khoá dự phòng (<code>|| 'dev'</code> / <code>&#36;{K:dev}</code>); lọc <code>env</code> tiến trình con; so token bằng <code>timingSafeEqual</code>; nâng cấp lên <code>/run/secrets/</code> (<code>configtree:</code>) hay Secret Manager có xoay khoá theo phiên bản.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">7.2 · Git</span>
    <span class="lz-t">Xoay trước, chặn 4 lớp</span>
    <span class="lz-d">Không tin <code>git rm .env</code>; xoay/thu hồi trước (hai pha nếu dùng chung) và kiểm chứng lỗi <code>401</code>; dọn bằng <code>git-filter-repo</code> + cả nhóm clone mới; ghép pre-commit <code>gitleaks</code>, GitHub Push Protection và CI <code>fetch-depth: 0</code> (regex + Shannon Entropy).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">7.3 · Docker &amp; CI</span>
    <span class="lz-t">Tầng ảnh &amp; log sạch bóng</span>
    <span class="lz-d">Chặn <code>.env*</code> trong <code>.dockerignore</code>; thay <code>ARG</code>/<code>ENV</code>/<code>COPY</code> token bằng BuildKit <code>--mount=type=secret</code> + multi-stage + <code>USER</code> thường; bỏ <code>set -x</code>/<code>curl -v</code>/in Base64; cấm <code>pull_request_target</code> + <code>head.sha</code>; ghim SHA action và dùng OIDC.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">7.4 · Trình duyệt</span>
    <span class="lz-t">Mọi mã phía khách đều công khai</span>
    <span class="lz-d">Không đặt bí mật vào <code>NEXT_PUBLIC_*</code>/<code>VITE_*</code>; bọc API trả phí sau proxy BFF khoá cứng host có xác thực, cache, rate limit, timeout và che lỗi; lọc SSR/RSC props bằng Prisma <code>select</code> + <code>server-only</code>; tắt <code>.js.map</code> công khai; siết Security Rules/RLS.</span>
  </div>
</div>

<p>Khi review một hệ thống full-stack (Next.js + Express + Docker + GitHub Actions + Spring Boot 3) trong dự án xuyên suốt hay lúc đi thực tập OJT, hãy kiểm tra xem cả 4 tầng vòng đời bí mật có bọc lót cho nhau hay không:</p>

<div class="lz-stack">
  <div class="lz-layer">
    <span class="lz-k">Tầng 1 · Máy dev &amp; ranh giới Git (7.1, 7.2)</span>
    <span class="lz-v">Đưa <code>.env</code> và <code>application-local.yml</code> vào <code>.gitignore</code>, để thông tin đăng nhập Maven ngoài Git (<code>~/.m2/settings.xml</code>), cài pre-commit hook <code>gitleaks</code>, bật GitHub Push Protection phía máy chủ (kèm delegated bypass — buộc người duyệt đồng ý mới vượt chốt — và cảnh báo) và quét CI bắt buộc với <code>fetch-depth: 0</code>.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Tầng 2 · Build, ảnh Docker &amp; pipeline CI (7.3)</span>
    <span class="lz-v"><code>.dockerignore</code> chặt, <code>RUN --mount=type=secret</code> (tuyệt đối không dùng <code>ARG</code>/<code>ENV</code>/<code>COPY</code> cho token), multi-stage build + <code>npm prune --omit=dev</code> + <code>USER</code> không phải root, <code>trivy image --scanners secret</code>, <code>permissions:</code> tối thiểu, ghim SHA 40 ký tự cho action, OIDC (<code>id-token: write</code>) và tuyệt đối không checkout <code>head.sha</code> trong <code>pull_request_target</code>.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Tầng 3 · Máy chủ lúc chạy &amp; Secret Manager (7.1)</span>
    <span class="lz-v">Kiểm tra fail-fast (dừng sớm ngay lúc khởi động) trên Express và Spring (<code>@ConfigurationProperties</code> + <code>@Validated</code>), cấm giá trị dự phòng viết cứng, gắn <code>/run/secrets/</code> (<code>tmpfs</code> / Spring <code>configtree:</code> đọc từng tệp bí mật thành thuộc tính cấu hình) hay AWS Secrets Manager / Vault, danh sách trắng <code>env</code> tiến trình con, che giá trị trong <code>inspect</code>/<code>toString()</code>, khoá <code>/actuator/env</code> và chặn dotfile trên Nginx có chừa <code>/.well-known/</code>.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Tầng 4 · Trình duyệt, proxy BFF &amp; kiểm soát khoá công khai (7.4)</span>
    <span class="lz-v">Không có bí mật máy chủ trong <code>NEXT_PUBLIC_*</code>, proxy backend riêng cho từng API (khoá cứng tên miền/đường dẫn đích, khoá runtime, cache, rate limit theo người dùng, <code>AbortSignal.timeout</code>, trả <code>502</code> gọn), Prisma <code>select</code> / Java <code>record</code> DTO + <code>import 'server-only'</code>, tắt <code>productionBrowserSourceMaps: false</code> và bật chặt Firestore Security Rules / PostgreSQL RLS + giới hạn HTTP Referer/hạn mức Google Maps.</span>
  </div>
</div>

<h3>Bảng thuật ngữ nhanh trong bài kiểm tra</h3>
<p>Sáu thuật ngữ kỹ thuật ngắn gọn xuất hiện xuyên suốt các phương án và lời giải — lướt nhanh một dòng trước khi bấm giờ:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Fail-fast validation (Kiểm tra dừng sớm)</span><span class="v">Từ chối khởi động máy chủ ngay lập tức kèm thông báo rõ tên biến thiếu (không bao giờ in giá trị thật) khi thiếu hoặc ngắn bí mật bắt buộc — thay vì âm thầm lùi về <code>'dev-secret'</code> (xem <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Bài 7.1</a>).</span></div>
  <div class="kv"><span class="k">Shannon Entropy (Độ hỗn loạn Shannon)</span><span class="v">Chỉ số đo mức độ ngẫu nhiên của chuỗi ký tự mà máy quét như <code>gitleaks</code> kết hợp cùng regex để bắt khoá nội bộ không mang tiền tố chuẩn (xem <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a>).</span></div>
  <div class="kv"><span class="k">Whiteout file (Tệp che xoá <code>.wh.*</code>)</span><span class="v">Dấu đánh dấu ẩn của OverlayFS tạo ra khi một tầng Docker sau chạy lệnh <code>rm</code>; nó chỉ giấu tệp lúc chạy chứ không xoá byte nào khỏi tầng bất biến phía dưới (xem <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Bài 7.3</a>).</span></div>
  <div class="kv"><span class="k">Provenance attestation (Chứng thực nguồn gốc)</span><span class="v">Siêu dữ liệu BuildKit ghi lại cách ảnh được dựng; khi bật <code>mode=max</code> (mặc định của <code>docker/build-push-action</code> trên repo công khai), giá trị <code>ARG</code> bị ghi lại ngay cả ở giai đoạn builder đã vứt bỏ (xem <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Bài 7.3</a>).</span></div>
  <div class="kv"><span class="k">Build-time inlining (Gắn cứng lúc build)</span><span class="v">Cơ chế tìm-và-thay tĩnh khi chạy <code>next build</code> hay <code>vite build</code> dán thẳng giá trị biến <code>NEXT_PUBLIC_*</code> / <code>VITE_*</code> vào tệp JavaScript công khai gửi xuống trình duyệt (xem <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Bài 7.4</a>).</span></div>
  <div class="kv"><span class="k">Publishable key &amp; RLS (Khoá công khai &amp; bảo mật cấp dòng)</span><span class="v">Mã định danh dự án công khai (Stripe <code>pk_*</code>, Firebase <code>apiKey</code>, Supabase <code>anon</code>) chỉ an toàn trên trình duyệt khi mọi quyền ghi/đọc nhạy cảm được khoá ở máy chủ bằng <code>sk_*</code>, Security Rules hoặc PostgreSQL Row Level Security (xem <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Bài 7.4</a>).</span></div>
</div>

<h3>Ở công ty: một pha review PR thực tế</h3>
<p>Hình dung một sprint OJT khi đồng đội mở Pull Request có tên <em>"Cấu hình prod, Dockerfile, CI GitHub Actions và tích hợp AI/GIF lên frontend"</em> trên monorepo Next.js + Express + Spring Boot 3. Chạy máy cá nhân xanh hết, nhưng anh senior vẫn chặn PR với bốn nhận xét chuẩn Chương 7:</p>
<ul>
<li><strong>Khoá dự phòng, env tiến trình con &amp; Actuator (7.1):</strong> <em>"Tuyệt đối không viết <code>process.env.JWT_SECRET || 'dev-secret'</code> bên Express hay <code>&#36;{JWT_SECRET:local-dev-secret}</code> trong <code>application.yml</code> bên Spring — chỉ cần gõ nhầm một chữ trên VPS là production âm thầm chạy bằng khoá dễ đoán! Ngoài ra khoá ngay <code>/actuator/env</code>, so <code>X-Internal-Token</code> bằng <code>crypto.timingSafeEqual</code> và truyền danh sách trắng <code>env</code> vào <code>execFile('ffmpeg')</code> để tiến trình con không kế thừa <code>DATABASE_URL</code>."</em></li>
<li><strong>CI quét nông &amp; kỷ luật lộ Git (7.2):</strong> <em>"Workflow gọi <code>actions/checkout@v4</code> mà quên <code>fetch-depth: 0</code>, nên PR nào commit <code>.env</code> ở commit 1 rồi <code>git rm .env</code> ở commit 2 sẽ lọt CI êm ru! Gỡ ngay thông tin đăng nhập khỏi <code>.mvn/settings.xml</code> trong Git, bật GitHub Push Protection, và nhớ quy tắc sống còn: lỡ lộ khoá thật lên Git là xoay/thu hồi TRƯỚC rồi mới đụng tới <code>git-filter-repo</code>."</em></li>
<li><strong>Rò tầng Docker &amp; vượt bộ che log CI (7.3):</strong> <em>"<code>COPY . .</code> thiếu <code>.dockerignore</code> rồi <code>RUN rm -f .env</code> vẫn giữ nguyên <code>.env</code> ở tầng dưới, còn <code>ARG NPM_TOKEN</code> lộ ngay trong <code>docker history --no-trunc</code> và BuildKit <code>provenance: mode=max</code> — chuyển sang <code>RUN --mount=type=secret</code> + multi-stage + <code>USER</code> thường. Trong Actions, bỏ ngay <code>pull_request_target</code> kéo <code>head.sha</code>, tắt <code>set -x</code>/<code>curl -v</code>, ghim action bên thứ ba bằng commit SHA 40 ký tự và đổi deploy AWS sang OIDC."</em></li>
<li><strong>Rò trình duyệt &amp; bẫy Open Proxy (7.4):</strong> <em>"<code>NEXT_PUBLIC_OPENAI_API_KEY</code> bị dán thẳng vào <code>/_next/static/chunks/*.js</code> công khai bất chấp <code>.gitignore</code> hay CORS — chuyển qua proxy backend Express/Spring riêng với tên miền đích gắn cứng, xác thực, rate limit, cache, timeout và lỗi <code>502</code> gọn (TUYỆT ĐỐI không viết Open Proxy <code>/api/proxy?url=</code>!). Nhớ thêm Prisma <code>select</code> kẻo <code>passwordHash</code> bị đóng gói vào RSC props, đặt <code>productionBrowserSourceMaps: false</code> và siết chặt Firestore Rules / PostgreSQL RLS."</em></li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Ba câu hỏi tổng hợp Chương 7 này xuất hiện rất dày trong các buổi phỏng vấn OJT và backend junior — mở đầu bằng kết luận dứt khoát rồi nêu đúng các lớp phòng thủ:</p>
<ul>
<li><strong>"Em vừa lỡ đẩy tệp <code>.env</code> production chứa khoá AWS và mật khẩu CSDL lên GitHub. Hãy kể đúng thứ tự việc cần làm trong 30 phút tới, và vì sao <code>git rm .env</code> vô tác dụng?"</strong> — Coi như khoá đã lộ lập tức (bot quét GitHub công khai chỉ trong vài phút; <code>git rm .env</code> chỉ giấu tệp khỏi <code>HEAD</code>, còn blob bản rõ vẫn nằm nguyên trong <code>.git/objects</code>, các bản fork và PR ref). Bước 1: <strong>xoay và thu hồi khoá trước</strong> (xoay hai pha nếu nhiều dịch vụ sống đang dùng chung: nạp khoá mới trước rồi mới huỷ khoá cũ) và gọi thử chứng minh khoá cũ trả <code>InvalidClientTokenId</code> / <code>401</code>. Bước 2: rà CloudTrail và log CSDL trong khung giờ lộ. Bước 3: viết lại lịch sử bằng <code>git-filter-repo --invert-paths --path .env</code>, đóng băng push ngắn hạn, force-push rồi yêu cầu cả nhóm clone mới (tránh ai đó chạy <code>git pull</code> làm lịch sử lộ sống dậy). Bước 4: khoá tái diễn bằng pre-commit <code>gitleaks</code>, GitHub Push Protection và CI <code>fetch-depth: 0</code>.</li>
<li><strong>"Vì sao <code>RUN rm -f .env</code> và <code>ARG NPM_TOKEN</code> vẫn làm lộ bí mật trong ảnh Docker, và vì sao workflow GitHub Actions vẫn lộ bí mật dù GitHub tự che bằng <code>***</code>?"</strong> — Tầng ảnh Docker bất biến: lệnh <code>rm</code> chỉ tạo tệp che xoá OverlayFS (<code>.wh..env</code>) còn tầng <code>COPY</code> trước vẫn giữ nguyên <code>.env</code> (đọc được qua <code>docker save</code>/<code>dive</code>), còn <code>ARG</code> bị ghi lại trong <code>docker history --no-trunc</code> và <code>provenance: mode=max</code> của BuildKit — cách chuẩn là <code>.dockerignore</code> + <code>RUN --mount=type=secret</code> + multi-stage build. Bên GitHub Actions, <code>***</code> chỉ che đúng chuỗi nguyên gốc: biến đổi sang Base64/URL/JSON (như vụ <code>tj-actions/changed-files</code> <code>CVE-2025-30066</code>), header <code>Authorization: Basic</code> khi bật <code>curl -v</code>, khoá PEM/JSON nhiều dòng, token mới sinh chưa gọi <code>::add-mask::</code> và lỗi <code>pull_request_target</code> + <code>head.sha</code> đều vượt qua lớp che — cần ghim SHA 40 ký tự, đặt <code>permissions:</code> tối thiểu, không in bí mật đã biến đổi và ưu tiên OIDC.</li>
<li><strong>"Vì sao không được để khoá OpenAI trong <code>NEXT_PUBLIC_*</code> dù <code>.env</code> đã nằm trong <code>.gitignore</code> và đã khoá CORS — trong khi Stripe lại đưa <code>pk_live_*</code> và Firebase đưa <code>apiKey</code> cho frontend?"</strong> — <code>.gitignore</code> chỉ chặn tệp lên Git; <code>next build</code> thay tĩnh <code>NEXT_PUBLIC_*</code> vào các chunk <code>.js</code> công khai, còn CORS chỉ là luật của trình duyệt (không chặn <code>curl</code> hay script kẻ xấu), chưa kể xoay khoá đóng cứng lúc build buộc phải build lại frontend. Khoá trả phí/đặc quyền phải nằm ở biến môi trường runtime phía server sau proxy backend khoá cứng host đích (có xác thực, cache, rate limit, timeout và che lỗi upstream). Ngược lại, Stripe <code>pk_*</code> và khoá client Firebase/Supabase chỉ là mã định danh công khai — chúng an toàn CHỈ VÌ quyền hạn thật nằm ở phía máy chủ (Stripe <code>sk_*</code>, giới hạn HTTP Referer/hạn mức Google Maps, Firestore Security Rules và PostgreSQL RLS).</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — nhầm giữa "mắt thường không thấy nữa" với "đã thật sự loại khỏi vùng lộ".</strong> Hầu hết câu hay sai nhất của Chương 7 — và đa số vụ lộ bí mật ngoài đời — xuất phát từ bốn cảm giác an toàn giả: tin kho GitHub Private, đặt khoá dự phòng (<code>|| 'dev-secret'</code> / <code>&#36;{K:dev}</code>) hay dùng <code>process.env</code> trần mà quên fail-fast và cô lập tiến trình con (7.1); chạy <code>git rm .env</code>, dọn lịch sử trước khi xoay khoá hoặc chỉ tin hook cục bộ + CI <code>fetch-depth: 1</code> (7.2); kiểm <code>ls -la</code> sau <code>RUN rm -f .env</code>, truyền token qua <code>ARG</code> hay tưởng <code>***</code> của GitHub Actions che được Base64 và <code>pull_request_target</code> (7.3); và tưởng <code>.gitignore</code>/CORS bảo vệ được <code>NEXT_PUBLIC_*</code>, sửa thành Open Proxy <code>?url=</code> hoặc bỏ ngỏ SSR props / <code>.js.map</code> / luật Firestore (7.4). Luôn kiểm chứng ở đúng tầng lưu trữ, sổ cái Git, tầng ảnh và dữ liệu thực tế truyền xuống mạng.</p>
</div>

<h3>Cách dùng kết quả để vá lỗ hổng kiến thức</h3>
<p>Mỗi câu làm sai đều trỏ thẳng về một bài học của Chương 7 và các sự cố thật đứng sau nó — hãy chạy lại demo Node.js của bài đó trước khi sang Chương 8:</p>
<table>
  <thead>
    <tr>
      <th>Sự cố / CVE thực tế</th>
      <th>Bài học cốt lõi</th>
      <th>Câu hỏi &amp; ôn lại</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Uber lộ khoá AWS trong repo GitHub private (2016/2017), Toyota T-Connect (2017–2022) &amp; CircleCI lộ phiên/env (01/2023)</td>
      <td>Repo private không phải két sắt; cấm khoá dự phòng, cô lập <code>env</code> tiến trình con và nâng cấp lên <code>/run/secrets/</code> hay Secret Manager có xoay khoá theo phiên bản.</td>
      <td>Câu 1–2 · <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Bài 7.1</a></td>
    </tr>
    <tr>
      <td>Dropbox bị chép 130 repo private (10/2022), Andrew Hoffman bị đào coin AWS (2014/2015) &amp; nghiên cứu NDSS 2019 <em>"How Bad Can It Git?"</em></td>
      <td><code>git rm .env</code> vẫn giữ nguyên blob bản rõ trong <code>.git/objects</code>; xoay &amp; kiểm <code>401</code> trước, dọn bằng <code>git-filter-repo</code> + clone mới và quét CI với <code>fetch-depth: 0</code>.</td>
      <td>Câu 3–4 · <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a></td>
    </tr>
    <tr>
      <td>Codecov Bash Uploader (2021), Travis CI lộ env sang PR fork (<code>CVE-2021-41077</code>, 2021) &amp; <code>tj-actions/changed-files</code> (<code>CVE-2025-30066</code>, 03/2025)</td>
      <td>Không truyền bí mật qua <code>COPY</code>/<code>ARG</code>/<code>ENV</code> (dùng <code>--mount=type=secret</code>); Base64/<code>curl -v</code>/<code>pull_request_target</code> vượt <code>***</code> — ghim SHA 40 ký tự và dùng OIDC.</td>
      <td>Câu 5–6 · <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Bài 7.3</a></td>
    </tr>
    <tr>
      <td>Missouri DESE lộ SSN trong HTML (2021), khảo sát Firebase mở toang của Appthority (2018) / Check Point (2022) &amp; Truffle Security Common Crawl (02/2025)</td>
      <td>Mọi thứ gửi xuống trình duyệt (<code>NEXT_PUBLIC_*</code>, SSR/RSC props, <code>.js.map</code>) đều là công khai; dùng proxy backend khoá cứng host và bật chặt Security Rules / RLS.</td>
      <td>Câu 7–8 · <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Bài 7.4</a></td>
    </tr>
  </tbody>
</table>

<div class="note-ct">
  <p><strong>Hai bài học minh hoạ từ sổ lỗi nội bộ của một dự án sinh viên thật (ghi chép kỹ thuật nội bộ, không phải sự cố công khai; chưa ghi nhận bị khai thác trên production):</strong></p>
  <ul>
    <li><strong>02/07/2026 (Khoá API bên thứ ba lộ ra trình duyệt — Câu 5, Câu 7):</strong> Tính năng chọn GIF bị chập chờn rồi chết hẳn với HTTP <code>403</code> vì trình duyệt gọi thẳng GIPHY bằng <code>NEXT_PUBLIC_GIPHY_API_KEY</code> (đóng cứng lúc build) và lùi về khoá public beta đã thu hồi khi thiếu biến lúc build — sửa bằng cách chuyển qua proxy backend (<code>/api/v1/gifs</code> trong <code>src/routes/gifs.routes.ts</code>) giữ khoá ở biến môi trường runtime phía server, cache phản hồi và xoay khoá chỉ bằng khởi động lại container không cần rebuild.</li>
    <li><strong>15/11/2026 (So sánh token nội bộ &amp; kiểm chứng thu hồi — Câu 1, Câu 3):</strong> Quá trình đọc mã phát hiện tuyến nội bộ (<code>/role</code>) so <code>X-Internal-Token</code> bằng <code>===</code> thay vì <code>timingSafeEqual</code> (so độ dài byte trước), đồng thời ghi nhận bài học rằng cập nhật trạng thái thu hồi mà không kiểm chứng bằng request thật rằng token cũ trả HTTP <code>401</code> sẽ để lọt thông tin xác thực đã thu hồi.</li>
  </ul>
</div>

<p><strong>Muốn đào sâu thêm phần hạ tầng và quy trình?</strong> Tham khảo các khoá đi kèm <a href="/courses/git">Git &amp; GitHub</a>, <a href="/courses/docker">Docker</a>, <a href="/courses/github-actions">GitHub Actions</a>, <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>, <a href="/courses/nextjs">Next.js</a>, <a href="/courses/deploy-vps">Deploy lên VPS</a> và <a href="/courses/spring-boot">Spring Boot</a>.</p>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OWASP Secrets Management Cheat Sheet</span><span class="lc-sub">Tài liệu chuẩn về trọn vòng đời bí mật: lưu trữ, quyền tối thiểu, bơm bí mật trong CI/CD, nhật ký kiểm toán và xoay khoá.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/secret-scanning/about-secret-scanning" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secret Scanning &amp; Push Protection</span><span class="lc-sub">Hướng dẫn chính thức cách chặn khoá lộ trước khi chạm máy chủ GitHub, cơ chế delegated bypass và cảnh báo thu hồi từ đối tác.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/build/building/secrets/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Docker Docs — BuildKit Build Secrets</span><span class="lc-sub">Cách truyền thông tin xác thực npm, Maven hay SSH bằng --mount=type=secret mà không để dấu vết trong tầng ảnh, lịch sử hay provenance.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">OWASP Docker Security Cheat Sheet</span><span class="lc-sub">Checklist tăng cứng container chạy user thường, ảnh multi-stage gọn nhẹ, gắn bí mật lúc chạy và tránh rò bí mật qua siêu dữ liệu ảnh.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-boot/reference/features/external-config.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Boot — Externalized Configuration</span><span class="lc-sub">Tài liệu chính thức về thứ tự ưu tiên biến môi trường, configtree:/run/secrets/ và @ConfigurationProperties có @Validated không dùng fallback viết cứng.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-7-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Ôn lại Lab 7.5 — 🧪 Lab chương 7 + 🛠 Mốc dự án 7</span><span class="lc-sub">Chạy lại bài thực hành tăng cứng quản lý bí mật qua kiểm tra .env, quét Git, Dockerfile/CI sạch và kiến trúc proxy backend.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: Chương 8, Bài 8.1 — npm audit và đọc cảnh báo bảo mật</span><span class="lc-sub">Chuyển từ quản lý bí mật và cấu hình sang bảo mật chuỗi cung ứng: đọc cảnh báo lỗ hổng thư viện và cập nhật gói phụ thuộc an toàn.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 1200,
        "questions": [
          {
            "question": "A student SWP391 team commits .env to a PRIVATE GitHub repository \"so everyone can clone and run quickly\", writes const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret' and checks X-Internal-Token with === in Express, and configures Spring Boot's application.yml with jwt-secret: ${JWT_SECRET:local-dev-secret} while exposing /actuator/env publicly for debugging. Which analysis is ACCURATE?|||Một nhóm đồ án SWP391 commit tệp .env lên kho GitHub PRIVATE \"để cả nhóm clone về chạy cho nhanh\", viết const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret' kèm so X-Internal-Token bằng === bên Express, và đặt jwt-secret: ${JWT_SECRET:local-dev-secret} trong application.yml của Spring Boot đồng thời mở công khai /actuator/env để dễ kiểm tra biến. Phân tích nào dưới đây CHÍNH XÁC?",
            "options": [
              "A private GitHub repo protected with 2FA and branch protection safely holds .env for small teams, and || 'dev-secret' stays harmless on production once Docker Compose sets JWT_SECRET; only public /actuator/env and === require locking down with Spring Security and timingSafeEqual.|||Kho GitHub private bật 2FA và branch protection là nơi an toàn để lưu .env cho nhóm nhỏ, còn || 'dev-secret' vô hại trên production miễn Docker Compose đã đặt JWT_SECRET; chỉ cần khoá /actuator/env bằng Spring Security và đổi === sang timingSafeEqual.",
              "All four choices are unsafe: private repos still leak via clones or stolen tokens, JS and Spring fallbacks silently boot weak keys on env typos, === leaks timing, and /actuator/env exposes config details externally.|||Cả bốn đều mất an toàn: kho private vẫn lộ qua máy clone hay token bị chiếm, fallback JS và Spring âm thầm chạy khoá yếu khi gõ nhầm tên biến, === rò thời gian so sánh và /actuator/env lộ thông tin cấu hình ra ngoài.",
              "Node's --env-file lets .env override OS environment variables so committing .env avoids VPS typos; meanwhile === runs in constant time inside V8, and Spring Boot's ${JWT_SECRET:local-dev-secret} fallback only activates when the local dev profile is enabled.|||Cờ --env-file của Node cho phép .env ghi đè biến OS nên commit .env giúp tránh gõ nhầm trên VPS; đồng thời === chạy hằng thời gian trong V8 và fallback ${JWT_SECRET:local-dev-secret} của Spring Boot chỉ chạy khi bật profile dev cục bộ.",
              "Moving .env into public/ with chmod 644 prevents Git exposure without breaking Docker Compose, while Spring's default show-values=NEVER makes exposing /actuator/env to the Internet completely safe.|||Chuyển .env vào thư mục public/ với chmod 644 giúp tránh lộ trên Git mà không hỏng Docker Compose, còn mặc định show-values=NEVER của Spring giúp mở công khai /actuator/env ra Internet an toàn tuyệt đối."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 7.1): all four choices violate basic secrets hygiene—keep .env in .gitignore, fail fast on missing/short secrets, compare tokens with crypto.timingSafeEqual, and keep /actuator/env internal.\n- A is wrong: private repos copy plaintext secrets to every laptop (and fail if one token leaks or visibility flips), and one VPS env typo silently activates || 'dev-secret'.\n- C is wrong: OS env vars override --env-file, === is not constant-time, and Spring's :default applies to every profile.\n- D is wrong: files in public/ are directly downloadable, and /actuator/env still exposes property names and config layout.|||B đúng (Bài 7.1): cả bốn cách làm đều hở—đưa .env vào .gitignore, kiểm tra dừng sớm khi thiếu hoặc ngắn bí mật, so token bằng crypto.timingSafeEqual và khoá nội bộ /actuator/env.\n- A sai: kho private vẫn chép mật khẩu về mọi máy clone (lộ sạch nếu mất token hay lỡ đổi Public) và chỉ cần gõ nhầm tên biến trên VPS là || 'dev-secret' tự chạy.\n- C sai: biến OS ưu tiên cao hơn --env-file, === không hằng thời gian và :default bên Spring áp cho mọi profile.\n- D sai: tệp trong public/ tải thẳng được và /actuator/env vẫn lộ tên biến lẫn cấu trúc cấu hình."
          },
          {
            "question": "As an OJT Node.js + Spring Boot backend grows, an Express route calls execFile('ffmpeg', args) with default options (no custom env), logs config objects directly on errors, and the team asks (a) why Docker Swarm/Kubernetes prefer mounting secrets as files in /run/secrets/ over process.env, and (b) how to rotate JWT_SECRET without logging out active users. Which answer is CORRECT?|||Khi hệ thống OJT Node.js + Spring Boot mở rộng, một tuyến Express gọi execFile('ffmpeg', args) với tuỳ chọn mặc định (không truyền env riêng), in thẳng object cấu hình khi có lỗi, và nhóm thắc mắc (a) vì sao Docker Swarm/Kubernetes ưu tiên gắn bí mật dạng tệp ở /run/secrets/ thay vì process.env, và (b) làm sao xoay JWT_SECRET mà không đá văng người dùng đang đăng nhập. Câu trả lời nào ĐÚNG?",
            "options": [
              "Unlike exec(), Node's execFile() strips process.env by default so ffmpeg cannot read DATABASE_URL, and /run/secrets/ blocks even processes running as the same Linux UID from reading the file; to rotate JWT_SECRET cleanly, replace v1 with v2 and roll-restart every container.|||Khác với exec(), execFile() mặc định cắt bỏ process.env nên ffmpeg không đọc được DATABASE_URL, còn /run/secrets/ chặn cả tiến trình chạy cùng UID Linux đọc tệp; để xoay JWT_SECRET gọn gàng chỉ cần thay v1 bằng v2 rồi khởi động lại lần lượt các container.",
              "Plain .env files on disk already provide per-service RBAC, KMS encryption at rest, and access audit logs; to avoid logging active users out during rotation, keep JWT_SECRET unchanged and rely on browser cookie caching.|||Tệp .env thường trên đĩa đã tự có sẵn phân quyền RBAC theo dịch vụ, mã hoá KMS lúc nghỉ và nhật ký kiểm toán; để không đá văng người dùng khi xoay khoá, chỉ cần giữ nguyên JWT_SECRET và dựa vào bộ đệm cookie trình duyệt.",
              "Calling Object.freeze(process.env) at startup stops child processes and /proc/<pid>/environ from reading secrets, and Docker Compose secrets: on a single VPS always mounts a RAM-only tmpfs volume automatically without needing host chmod 600 permissions.|||Gọi Object.freeze(process.env) lúc khởi động sẽ chặn tiến trình con và /proc/<pid>/environ đọc bí mật, còn mục secrets: của Docker Compose trên một VPS đơn luôn tự gắn ổ RAM tmpfs mà không cần phân quyền chmod 600 cho tệp trên máy chủ.",
              "Default execFile() still inherits full process.env (so pass an allowlisted env and mask error logs), /run/secrets/ avoids auto-inheritance using RAM-backed tmpfs in Swarm/K8s, and zero-downtime rotation verifies both current and previous keys (kid).|||execFile() mặc định vẫn kế thừa trọn process.env (nên lọc env con và che log lỗi), /run/secrets/ lưu trên RAM tmpfs trong Swarm/K8s để không tự kế thừa, còn xoay khoá không gián đoạn cần song song khoá current và previous (kid)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 7.1): omitting options.env gives child binaries your entire process.env, so pass only needed variables (like PATH) and mask secrets in logs. Mounting files in /run/secrets/ (RAM tmpfs in Swarm/Kubernetes) avoids child inheritance, and keeping current + previous keys lets old tokens expire smoothly.\n- A is wrong: execFile() prevents shell injection, not env inheritance; same-UID processes can still read /run/secrets/; dropping v1 immediately logs users out.\n- B is wrong: flat .env files have no RBAC, KMS encryption, or audit logs.\n- C is wrong: Object.freeze() does not hide /proc/<pid>/environ or child env, and plain Compose bind-mounts host files (needing chmod 600).|||D đúng (Bài 7.1): bỏ trống options.env khiến execFile() truyền cả process.env cho tiến trình con, nên chỉ truyền biến cần thiết (như PATH) và che bí mật trong log. Gắn tệp ở /run/secrets/ (RAM tmpfs) tránh tự kế thừa sang tiến trình con, còn giữ song song khoá current + previous giúp token cũ hết hạn êm.\n- A sai: execFile() chỉ tránh shell chứ vẫn kế thừa env, tiến trình cùng UID vẫn đọc được tệp và xoá v1 ngay sẽ đá văng người dùng.\n- B sai: tệp .env phẳng không có RBAC, mã hoá KMS hay audit log.\n- C sai: Object.freeze() không ẩn /proc/<pid>/environ hay env con, còn Compose đơn thuần chỉ bind-mount tệp host."
          },
          {
            "question": "A developer accidentally runs git push on a public repository with a production .env containing an AWS IAM key and PostgreSQL password. A teammate suggests running git rm .env && git commit && git push, then rewriting history with git filter-branch and telling everyone to run git pull — planning to rotate the keys \"tomorrow after our demo so nothing breaks\". What is the CORRECT response?|||Một lập trình viên lỡ chạy git push lên kho công khai có tệp .env production chứa khoá AWS IAM và mật khẩu PostgreSQL. Đồng đội khuyên chạy git rm .env && git commit && git push, sau đó dùng git filter-branch dọn lịch sử rồi bảo cả nhóm chạy git pull — còn chuyện đổi khoá thì \"để mai demo xong hãy đổi kẻo sập app\". Cách xử lý nào ĐÚNG?",
            "options": [
              "git rm .env leaves plaintext blobs in Git history and forks: rotate and revoke the credentials FIRST (verifying 401/InvalidClientTokenId), audit access logs, then purge history with git-filter-repo and require fresh clones.|||git rm .env vẫn giữ blob bản rõ trong lịch sử Git và bản fork: hãy xoay và thu hồi khoá TRƯỚC (kiểm chứng lỗi 401/InvalidClientTokenId), rà log truy cập, rồi mới dọn bằng git-filter-repo và yêu cầu cả nhóm clone mới.",
              "Purge the leaked commit with git-filter-repo and git push --force FIRST so bots stop scraping it, tell teammates to run git pull --rebase, and rotate the AWS key right after tomorrow's demo.|||Dọn ngay commit lộ bằng git-filter-repo và git push --force TRƯỚC để bot ngừng quét, bảo đồng đội chạy git pull --rebase, rồi ngay sau buổi demo ngày mai mới xoay khoá AWS và mật khẩu CSDL.",
              "Running git rm .env followed by git gc --prune=now on your laptop erases the leaked blob from GitHub's servers and all forks, so rotating the AWS key is only needed if CloudTrail flags suspicious calls.|||Chạy git rm .env kèm git gc --prune=now trên laptop sẽ tự xoá sạch blob bị lộ khỏi máy chủ GitHub lẫn mọi bản fork, nên chỉ cần xoay khoá AWS nếu CloudTrail báo có lời gọi API bất thường.",
              "Using git revert removes the secret from .git/objects without rewriting shared history, and GitHub Secret Scanning's partner program automatically revokes every leaked AWS key before abuse.|||Dùng git revert lên commit lỡ tay sẽ xoá bí mật khỏi .git/objects mà không phải viết lại lịch sử chung, còn chương trình đối tác GitHub Secret Scanning tự thu hồi mọi khoá AWS lộ trước khi bị dùng."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 7.2): bots scrape public GitHub commits within minutes, and git rm .env only hides the file at HEAD while .git/objects, forks, and PR refs keep the plaintext blob. Always rotate/revoke first, verify old keys fail (401/InvalidClientTokenId), audit logs, then rewrite history with git-filter-repo and require fresh clones.\n- B is wrong: delaying rotation leaves attackers holding live keys, and git pull can merge leaked history back in.\n- C is wrong: local git gc never touches GitHub servers or forks.\n- D is wrong: git revert adds a new commit leaving the old blob intact, and partner alerts never replace rotating keys yourself.|||A đúng (Bài 7.2): bot quét kho công khai trong vài phút, còn git rm .env chỉ ẩn tệp ở HEAD trong khi .git/objects, bản fork và PR ref vẫn giữ bản rõ. Phải xoay/thu hồi khoá trước, kiểm khoá cũ trả 401/InvalidClientTokenId, rà log, rồi mới dọn bằng git-filter-repo và clone mới.\n- B sai: trì hoãn đổi khoá thả rông chìa thật cho kẻ xấu, còn git pull dễ kéo lịch sử lộ quay lại.\n- C sai: git gc chỉ chạy cục bộ, không tác động GitHub hay bản fork.\n- D sai: git revert chỉ thêm commit mới giữ nguyên blob cũ, còn cảnh báo đối tác không thay việc tự đổi khoá."
          },
          {
            "question": "To stop future Git leaks across a Node.js + Spring Boot organization repo, a team installs a local .git/hooks/pre-commit running gitleaks, adds a GitHub Actions scan using default actions/checkout@v4 (no fetch-depth option), skips GitHub Push Protection because \"our custom lf_internal_... token has no AWS prefix anyway\", and commits Spring Maven credentials inside .mvn/settings.xml in the repo. Which evaluation is ACCURATE?|||Để chặn lộ bí mật lên Git cho kho tổ chức Node.js + Spring Boot, một nhóm cài .git/hooks/pre-commit cục bộ chạy gitleaks, thêm bước quét GitHub Actions dùng actions/checkout@v4 mặc định (không đặt fetch-depth), bỏ qua GitHub Push Protection vì \"token nội bộ lf_internal_... không có tiền tố AWS\", và commit thông tin đăng nhập Maven của Spring trong .mvn/settings.xml vào kho mã. Đánh giá nào CHÍNH XÁC?",
            "options": [
              "Local .git/hooks/pre-commit scripts are cloned automatically with git clone and cannot be bypassed without admin rights, while default actions/checkout@v4 already pulls full commit history (fetch-depth: 0) for gitleaks.|||Tệp .git/hooks/pre-commit tự đi kèm khi git clone và không thể bỏ qua nếu thiếu quyền admin kho mã, đồng thời actions/checkout@v4 mặc định đã tải đủ lịch sử commit (fetch-depth: 0) cho gitleaks.",
              "Local hooks are easily skipped with git commit --no-verify and CI must add fetch-depth: 0 so deleted commits get scanned, yet the team is right that gitleaks cannot catch custom tokens lacking AWS/GitHub prefixes and that Maven 4 ignores .mvn/settings.xml in Git.|||Hook cục bộ dễ bị vượt bằng git commit --no-verify và CI phải thêm fetch-depth: 0 để quét cả commit đã xoá, nhưng nhóm đúng ở chỗ gitleaks không bắt nổi token tự chế thiếu tiền tố AWS/GitHub và Maven 4 tự loại .mvn/settings.xml khỏi Git.",
              "All four leave gaps: --no-verify skips local hooks, default fetch-depth: 1 misses deleted secrets in earlier commits, gitleaks catches custom keys via custom regex/entropy rules, and Maven credentials belong in ~/.m2/settings.xml.|||Cả bốn đều là điểm mù: --no-verify vượt hook cục bộ, fetch-depth: 1 mặc định bỏ sót bí mật ở commit trước, gitleaks bắt được khoá tự chế bằng luật regex/độ ngẫu nhiên, còn mật khẩu Maven phải đặt ở ~/.m2/settings.xml.",
              "Turning on GitHub Push Protection is always free on private organization repos without any Secret Protection license and blocks every custom-format secret with zero bypass options, making both CI gitleaks jobs and local pre-commit hooks redundant.|||Bật GitHub Push Protection luôn miễn phí cho mọi kho private của tổ chức mà không cần gói Secret Protection và chặn tuyệt đối mọi bí mật tự chế không có nút vượt qua, nên cả job gitleaks trong CI lẫn pre-commit hook đều dư thừa."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 7.2): combine local pre-commit hooks, server-side Push Protection, and full-history CI scanning. Set fetch-depth: 0 so a PR that adds then deletes .env cannot slip past CI, define custom regex and randomness (entropy) rules in .gitleaks.toml for internal tokens, and keep Maven credentials outside Git in ~/.m2/settings.xml.\n- A is wrong: .git/hooks is never cloned, --no-verify skips it, and default checkout uses fetch-depth: 1.\n- B is wrong: gitleaks catches custom keys via .gitleaks.toml and entropy checks, and Maven never auto-gitignores .mvn/settings.xml.\n- D is wrong: private org repos need a Secret Protection license and Push Protection allows bypasses unless restricted.|||C đúng (Bài 7.2): cần ghép hook cục bộ, Push Protection phía máy chủ và quét CI đủ lịch sử. Đặt fetch-depth: 0 để PR lỡ thêm rồi xoá .env không lọt CI, viết luật regex kèm độ ngẫu nhiên (entropy) trong .gitleaks.toml cho khoá nội bộ và để mật khẩu Maven ngoài Git ở ~/.m2/settings.xml.\n- A sai: .git/hooks không đi theo git clone, --no-verify vượt dễ dàng và checkout mặc định là fetch-depth: 1.\n- B sai: gitleaks bắt được khoá tự chế qua .gitleaks.toml/entropy và Maven không tự gitignore .mvn/settings.xml.\n- D sai: kho private tổ chức cần bản quyền Secret Protection và Push Protection vẫn có nút vượt nếu không siết."
          },
          {
            "question": "A Dockerfile without a .dockerignore contains:\nARG NPM_TOKEN\nCOPY . .\nRUN echo \"//registry.npmjs.org/:_authToken=${NPM_TOKEN}\" > .npmrc && npm ci && rm -f .npmrc .env\nAfter running docker run --rm app ls -la and confirming neither .env nor .npmrc appears, the developer pushes the image. Why is this STILL leaking secrets, and what is the production fix?|||Một Dockerfile không có .dockerignore chứa:\nARG NPM_TOKEN\nCOPY . .\nRUN echo \"//registry.npmjs.org/:_authToken=${NPM_TOKEN}\" > .npmrc && npm ci && rm -f .npmrc .env\nSau khi chạy docker run --rm app ls -la thấy mất cả .env lẫn .npmrc, lập trình viên đẩy ảnh lên registry. Vì sao ảnh này VẪN lộ bí mật, và cách vá chuẩn production là gì?",
            "options": [
              "COPY . . followed by RUN rm -f .env leaves .env in the lower layer so adding .dockerignore fixes the .env leak; meanwhile, keeping ARG NPM_TOKEN strictly inside a discarded multi-stage builder stage completely erases NPM_TOKEN from docker history and BuildKit metadata.|||COPY . . rồi RUN rm -f .env vẫn giữ .env ở tầng dưới nên thêm .dockerignore là xong lỗi .env; trong khi đó đặt ARG NPM_TOKEN riêng ở giai đoạn builder bỏ đi của multi-stage build sẽ xoá sạch NPM_TOKEN khỏi docker history và siêu dữ liệu BuildKit.",
              "Deleting .npmrc inside the same RUN layer guarantees NPM_TOKEN never appears in docker history --no-trunc or build cache metadata, and ls -la inside the running container confirms .env was erased from every layer.|||Xoá .npmrc ngay trong cùng lệnh RUN đảm bảo NPM_TOKEN không xuất hiện trong docker history --no-trunc hay bộ đệm build, còn ls -la trong container đang chạy chứng minh .env đã bị xoá khỏi mọi tầng ảnh.",
              "Adding ENV NPM_TOKEN=\"\" on the next Dockerfile line overwrites and purges the earlier ARG value from docker inspect and layer metadata, and Docker BuildKit automatically reads .gitignore whenever a .dockerignore file is missing.|||Thêm dòng ENV NPM_TOKEN=\"\" ở dòng kế tiếp sẽ ghi đè và xoá sạch giá trị ARG trước đó khỏi docker inspect cùng siêu dữ liệu tầng ảnh, đồng thời Docker BuildKit tự đọc .gitignore mỗi khi dự án thiếu .dockerignore.",
              "Both leak: Docker layers are immutable so rm -f .env only hides .env from the top view, and ARG leaks in docker history and BuildKit metadata; use .dockerignore with RUN --mount=type=secret.|||Cả hai đều lộ: tầng ảnh Docker bất biến nên rm -f .env chỉ giấu tệp ở mặt trên, còn ARG bị lưu trong docker history và siêu dữ liệu BuildKit; hãy dùng .dockerignore cùng RUN --mount=type=secret."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 7.3): Docker layers are immutable—RUN rm -f .env only places a hidden marker on top while .env stays readable in the earlier COPY layer (via docker save or dive). Meanwhile, ARG values leak in docker history --no-trunc and BuildKit metadata. Fix both using .dockerignore and RUN --mount=type=secret (plus multi-stage builds and a non-root USER).\n- A is wrong: multi-stage drops builder files, yet BuildKit provenance metadata still records ARG values from discarded stages.\n- B is wrong: ls -la only shows the merged top view, not lower layers or docker history.\n- C is wrong: Docker never reads .gitignore, and ENV \"\" cannot erase earlier layers.|||D đúng (Bài 7.3): tầng ảnh Docker bất biến—RUN rm -f .env chỉ đặt dấu ẩn ở tầng trên còn .env vẫn còn nguyên ở tầng COPY dưới (đọc được bằng docker save hay dive). Còn ARG bị ghi trong docker history --no-trunc và siêu dữ liệu BuildKit. Hãy dùng .dockerignore cùng RUN --mount=type=secret (kèm multi-stage và USER thường).\n- A sai: multi-stage bỏ được tệp builder nhưng siêu dữ liệu nguồn gốc (provenance) của BuildKit vẫn lưu giá trị ARG từ giai đoạn đã bỏ.\n- B sai: ls -la chỉ thấy lớp gộp cuối cùng, không kiểm tầng dưới hay docker history.\n- C sai: Docker không đọc .gitignore và ENV \"\" không xoá được tầng cũ."
          },
          {
            "question": "A GitHub Actions workflow triggers on pull_request_target, checks out ${{ github.event.pull_request.head.sha }}, uses a third-party action pinned to @v45, and runs bash with set -x and curl -v -u \"ci:${{ secrets.API_PASS }}\" while encoding a secret in Base64 — assuming \"GitHub Actions automatically masks every secret as *** in logs\". Which evaluation is ACCURATE?|||Một workflow GitHub Actions kích hoạt bằng pull_request_target, checkout ${{ github.event.pull_request.head.sha }}, gọi action bên thứ ba ghim bằng thẻ @v45 và chạy bash có set -x cùng curl -v -u \"ci:${{ secrets.API_PASS }}\" kèm mã hoá Base64 một bí mật — vì nghĩ \"GitHub Actions tự che mọi bí mật thành *** trong log\". Đánh giá nào CHÍNH XÁC?",
            "options": [
              "GitHub Actions decodes Base64 strings and HTTP Basic Auth headers before applying *** masking, so removing set -x closes every log leak while pull_request_target + head.sha stays safely isolated from fork PRs.|||GitHub Actions tự giải mã Base64 và header HTTP Basic Auth trước khi che ***, nên chỉ cần bỏ set -x là bịt mọi lỗ rò log còn pull_request_target + head.sha vẫn cô lập an toàn với PR từ bản fork.",
              "Multiple severe leaks: *** misses Base64 and curl -v Basic Auth, pull_request_target + head.sha lets fork PRs run code with repo secrets, and mutable @v45 tags can be hijacked—pin 40-char SHAs and use pull_request.|||Rò rỉ nghiêm trọng: *** lọt Base64 và Basic Auth của curl -v, pull_request_target + head.sha cho PR fork chạy mã kèm bí mật kho gốc, còn thẻ mềm @v45 có thể bị trỏ lại—hãy ghim SHA 40 ký tự và dùng pull_request.",
              "pull_request_target + head.sha and set -x must be removed immediately and replaced with minimal permissions: plus OIDC, yet pinning third-party actions to a major tag like @v45 is immutable on GitHub and calling ::add-mask:: right after printing a token redacts earlier log lines.|||Phải bỏ ngay pull_request_target + head.sha và set -x để chuyển sang permissions: tối thiểu kèm OIDC, nhưng ghim action bên thứ ba bằng thẻ lớn như @v45 là bất biến trên GitHub, còn gọi ::add-mask:: sau khi in token sẽ che ngược các dòng log cũ.",
              "Standard pull_request triggers pass repository secrets to untrusted fork PRs by default (unlike pull_request_target which strips them), and curl -v automatically redacts Authorization: Basic headers before printing verbose output to stderr.|||Sự kiện pull_request chuẩn mặc định cấp bí mật kho cho PR từ bản fork (khác với pull_request_target vốn tự cắt bí mật), đồng thời curl -v tự động che header Authorization: Basic trước khi in log chi tiết ra luồng stderr."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 7.3): GitHub's *** filter only masks exact literal secrets, so Base64, curl -v Basic Auth headers, multi-line keys, and unmasked dynamic tokens leak in plaintext. Checking out fork code (head.sha) under pull_request_target hands repo secrets to untrusted PRs, and mutable tags enabled CVE-2025-30066. Use pull_request, pin 40-char SHAs, drop set -x/curl -v, minimize permissions:, and prefer OIDC.\n- A is wrong: *** never decodes Base64 or Basic Auth.\n- C is wrong: Git tags can be repointed, and ::add-mask:: only masks future log lines.\n- D is wrong: it reverses pull_request (safe) vs. pull_request_target, and curl -v prints Basic Auth verbatim.|||B đúng (Bài 7.3): bộ che *** chỉ khớp đúng chuỗi nguyên gốc nên Base64, header Basic Auth của curl -v, khoá nhiều dòng và token mới sinh đều lộ trần. Checkout mã fork (head.sha) trong pull_request_target trao bí mật kho gốc cho PR lạ, còn thẻ mềm từng gây ra CVE-2025-30066. Hãy dùng pull_request, ghim SHA 40 ký tự, bỏ set -x/curl -v, đặt permissions: tối thiểu và ưu tiên OIDC.\n- A sai: *** không tự giải mã Base64 hay Basic Auth.\n- C sai: thẻ Git có thể sửa trỏ lại và ::add-mask:: chỉ che dòng log về sau.\n- D sai: đảo ngược hành vi pull_request và pull_request_target, còn curl -v vẫn in trần Basic Auth."
          },
          {
            "question": "Modeled on an illustrative student-project incident (02/07/2026), a Next.js + Express app keeps .env in .gitignore and sets NEXT_PUBLIC_OPENAI_API_KEY and NEXT_PUBLIC_GIPHY_API_KEY in Vercel/Docker, assuming \".env is not in Git and CORS only allows our domain, so the keys are safe\". When asked to move calls to Express, a teammate writes a single route GET /api/proxy?url=... that runs fetch(req.query.url) with Authorization: Bearer ${process.env.OPENAI_API_KEY} and returns upstream error JSON verbatim. Which assessment is CORRECT?|||Dựa trên ví dụ minh hoạ từ sự cố của một dự án sinh viên (02/07/2026), một ứng dụng Next.js + Express đã đưa .env vào .gitignore rồi đặt NEXT_PUBLIC_OPENAI_API_KEY và NEXT_PUBLIC_GIPHY_API_KEY trên Vercel/Docker vì nghĩ \".env không lên Git và CORS chỉ mở cho tên miền của mình nên khoá an toàn\". Khi được yêu cầu chuyển sang Express, đồng đội viết một tuyến dùng chung GET /api/proxy?url=... gọi thẳng fetch(req.query.url) kèm header Authorization: Bearer ${process.env.OPENAI_API_KEY} và trả nguyên văn lỗi JSON từ upstream. Đánh giá nào ĐÚNG?",
            "options": [
              "Keeping .env in .gitignore, Base64-encoding NEXT_PUBLIC_OPENAI_API_KEY, and locking CORS strictly to your frontend origin prevent attackers from extracting or replaying the key; once authenticated, GET /api/proxy?url=... is also safe.|||Đưa .env vào .gitignore, mã hoá Base64 cho NEXT_PUBLIC_OPENAI_API_KEY và khoá chặt CORS về đúng origin frontend sẽ chặn kẻ xấu lấy hay dùng lại khoá; hễ có đăng nhập thì GET /api/proxy?url=... cũng an toàn.",
              "Moving keys out of NEXT_PUBLIC_* into Express runtime env fixes build-time inlining, and the generic GET /api/proxy?url=... route is production-ready once you enforce req.user authentication, per-user rate limiting, and forward raw upstream error JSON for easier debugging.|||Chuyển khoá khỏi NEXT_PUBLIC_* sang biến runtime của Express đã xử lý xong lỗi dán cứng lúc build, còn tuyến dùng chung GET /api/proxy?url=... đạt chuẩn production miễn kiểm đăng nhập req.user, bật rate limit theo người dùng và trả thẳng lỗi JSON upstream cho dễ debug.",
              "Both are broken: next build pastes NEXT_PUBLIC_* straight into public JS bundles regardless of .gitignore or CORS, and /api/proxy?url= is an Open Proxy (SSRF) that sends your server's Authorization header to attacker URLs.|||Cả hai đều hỏng: next build dán thẳng NEXT_PUBLIC_* vào tệp JS công khai bất chấp .gitignore hay CORS, còn /api/proxy?url= là Open Proxy (SSRF) tự nộp header Authorization của máy chủ cho URL kẻ xấu.",
              "NEXT_PUBLIC_* variables are read dynamically at runtime on the Next.js server without entering .next/static/chunks/*.js, so rotating a leaked GIPHY or OpenAI key only requires restarting the container without rebuilding.|||Biến NEXT_PUBLIC_* chỉ được đọc động lúc chạy trên máy chủ Next.js mà không ghi vào .next/static/chunks/*.js, nên khi xoay khoá GIPHY hay OpenAI bị lộ chỉ cần khởi động lại container mà không phải build lại."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 7.4): .gitignore only keeps .env out of Git—next build inlines NEXT_PUBLIC_* into public JS chunks (forcing a rebuild on rotation), and CORS never stops curl. Meanwhile, GET /api/proxy?url=... allows SSRF and sends your server's Authorization header to any attacker URL. Fix: build a fixed-host backend proxy with runtime env keys, auth, rate limit, timeout, and generic 502 errors.\n- A is wrong: Base64 is trivial to decode and CORS only restricts browsers.\n- B is wrong: auth and rate limits never stop SSRF or raw error leaks on an open ?url= route.\n- D is wrong: NEXT_PUBLIC_* is baked at build time, not read at runtime.|||C đúng (Bài 7.4): .gitignore chỉ chặn .env lên Git—next build dán tĩnh NEXT_PUBLIC_* vào tệp JS công khai (đổi khoá phải build lại), còn CORS không chặn được curl. Nặng hơn, GET /api/proxy?url=... mở lỗ SSRF và tự nộp header Authorization của máy chủ cho URL kẻ xấu. Cách chuẩn: viết proxy backend khoá cứng tên miền đích, giữ khoá runtime, kèm xác thực, rate limit, timeout và trả 502 gọn.\n- A sai: Base64 giải trong một giây và CORS chỉ là luật trình duyệt.\n- B sai: đăng nhập và rate limit không chặn SSRF hay lộ lỗi upstream ở tuyến ?url=.\n- D sai: NEXT_PUBLIC_* bị đóng cứng lúc build, không đọc động lúc chạy."
          },
          {
            "question": "After removing all secrets from NEXT_PUBLIC_*, a team still ships: (1) a Next.js Server Component that queries prisma.user.findUnique(...) without select and passes the full user object (containing passwordHash and mfaSecret) as props to a Client Component that only renders user.name; (2) productionBrowserSourceMaps: true in next.config.mjs; and (3) a Firebase Web apiKey / Supabase anon key in the browser while leaving Firestore rules as allow read, write: if true; (or PostgreSQL RLS off) because \"Firebase docs say apiKey is safe to expose\". Which evaluation is ACCURATE?|||Sau khi dọn sạch bí mật khỏi NEXT_PUBLIC_*, một nhóm vẫn phát hành: (1) một Next.js Server Component gọi prisma.user.findUnique(...) không có select rồi truyền nguyên object user (chứa passwordHash và mfaSecret) làm props xuống Client Component dù JSX chỉ hiển thị user.name; (2) productionBrowserSourceMaps: true trong next.config.mjs; và (3) đặt Firebase Web apiKey / Supabase anon key ở trình duyệt nhưng để luật Firestore là allow read, write: if true; (hoặc tắt PostgreSQL RLS) vì \"tài liệu Firebase nói apiKey để công khai được\". Đánh giá nào CHÍNH XÁC?",
            "options": [
              "All three leak: Next.js serializes every Client Component prop into the page payload, public .js.map exposes TypeScript source, and Firebase/Supabase client keys still require server-side Security Rules or RLS.|||Cả ba đều rò: Next.js tuần tự hoá mọi prop gửi xuống Client Component vào payload trang, .js.map công khai lộ mã TypeScript gốc và khoá client Firebase/Supabase vẫn bắt buộc có Security Rules hoặc RLS phía máy chủ.",
              "Passing full Prisma models without select and shipping productionBrowserSourceMaps: true are real leaks that should be fixed with explicit DTOs and private Sentry uploads, yet open Firestore rules or disabled RLS remain harmless because Firebase and Supabase enforce browser CORS.|||Truyền nguyên object Prisma thiếu select và bật productionBrowserSourceMaps: true đúng là lỗ rò cần sửa bằng DTO tường minh và tải map riêng lên Sentry, nhưng để mở luật Firestore hay tắt RLS vẫn vô hại vì Firebase và Supabase tự chặn bằng CORS trình duyệt.",
              "Next.js automatically strips prop fields not rendered in JSX before generating __NEXT_DATA__ or RSC payloads, and setting productionBrowserSourceMaps: false alone hides any NEXT_PUBLIC_* secrets already bundled into .js files.|||Next.js tự động cắt bỏ các trường prop không hiển thị trong JSX trước khi tạo __NEXT_DATA__ hay RSC payload, còn tắt productionBrowserSourceMaps: false một mình đã đủ giấu mọi bí mật NEXT_PUBLIC_* đã biên dịch vào tệp .js.",
              "Stripe pk_live_*, Google Maps keys, and Firebase Web apiKey must all be banned from browser code just like OpenAI keys, while productionBrowserSourceMaps: true is safe in production because browsers only fetch .js.map files for authenticated admin sessions.|||Stripe pk_live_*, khoá Google Maps và Firebase Web apiKey đều phải cấm tuyệt đối khỏi trình duyệt y hệt khoá OpenAI, còn productionBrowserSourceMaps: true an toàn trên production vì trình duyệt chỉ tải .js.map cho phiên quản trị viên đã xác thực."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 7.4): every prop sent to a Client Component is serialized into the HTML/RSC response (even unused fields like passwordHash)—use Prisma select and import 'server-only'. Keep productionBrowserSourceMaps: false (upload privately to Sentry), and enforce Firestore Security Rules or PostgreSQL RLS because client keys are only project IDs.\n- B is wrong: CORS only restricts browsers; attackers can query open Firebase/Supabase REST endpoints directly with curl.\n- C is wrong: Next.js never strips unused props, and disabling source maps never hides secrets already inlined in .js.\n- D is wrong: publishable keys belong in browsers when paired with server controls, and .js.map files are public to everyone.|||A đúng (Bài 7.4): mọi prop gửi xuống Client Component đều bị tuần tự hoá vào HTML/RSC (kể cả passwordHash không hiện trên giao diện)—hãy chọn trường bằng Prisma select và thêm import 'server-only'. Tắt productionBrowserSourceMaps: false (tải riêng lên Sentry) và siết Security Rules hoặc RLS vì khoá client chỉ là mã dự án.\n- B sai: CORS chỉ chặn trình duyệt; kẻ xấu vẫn gọi thẳng API Firebase/Supabase đang mở bằng curl.\n- C sai: Next.js không tự cắt prop thừa và tắt source map không giấu bí mật đã dán vào .js.\n- D sai: khoá công khai được thiết kế cho trình duyệt khi có chốt phía server, còn .js.map công khai với mọi người."
          }
        ]
      },
    },
  ],
};
