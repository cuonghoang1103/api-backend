/**
 * api-gateway — Chapter 2 — Authentication and authorization at the gateway / Chương 2 — Xác thực và phân quyền ở tầng gateway
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-api-gateway/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-27T17:17. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 2 — Authentication and authorization at the gateway|||Chương 2 — Xác thực và phân quyền ở tầng gateway",
  description: "Kiểm vé một lần ở cửa, service phía sau tin gateway.",
  lessons: [
    {
      title: "2.1 — API keys and consumers|||2.1 — API key và consumer",
      slug: "api-gateway-2-1-key-auth",
      type: "LESSON",
      isFreePreview: true,
      description: "Quản lý danh tính client bằng Consumer và plugin key-auth ở tầng API Gateway: cấp khoá, xoay vòng không gián đoạn, chuyển header tin cậy xuống service và ứng cứu khi lộ khoá.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1 · Authentication &amp; Authorization at the Gateway</span>
<h2>API keys and consumers identify who is calling at the front door — without duplicating auth code in every service</h2>
<p class="lead">In Chapter 1 you wired Kong to route traffic to your Node.js and Spring Boot services (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1</a>) and managed routes in Git (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>). Now every route is still wide open: anyone who knows the URL can call <code>/api/bookings</code>. This lesson starts Chapter 2 with the simplest gateway authentication mechanism — <strong>Consumers</strong> and <strong>API keys (<code>key-auth</code>)</strong> — so you can tell exactly <em>who is calling</em>, rotate or revoke keys in seconds without redeploying backend code, pass trusted identity headers downstream safely, and contain the damage the moment a key leaks.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-6-1-xac-thuc">API Design 6.1 (Authentication: session, JWT, API key, OAuth)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-1-2-ngau-nhien">Authentication 1.2 (Randomness and entropy bits)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-1-3-so-sanh-hang-thoi-gian">Authentication 1.3 (Constant-time secret comparison)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-1-5-bi-mat-ro-o-dau">Authentication 1.5 (Where secrets leak without an attacker)</a>, and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5 (Rotating a secret without kicking everyone out)</a>: what an API key is compared to sessions/JWT/OAuth, why keys need cryptographic randomness and constant-time comparison, and general secret-rotation concepts. We will not re-teach those foundations here — instead, this lesson focuses strictly on <strong>Kong&#39;s Consumer model, the <code>key-auth</code> plugin&#39;s security settings, multi-key rotation and rapid revocation at the gateway, forwarding <code>X-Consumer-*</code> headers safely to Node.js and Spring Boot, and defending against key-leak and header-spoofing attacks</strong>.</p></div>

<h3>Who is calling? Separating the Consumer from the API key at the gateway</h3>
<p>Return to our office-building analogy. Imagine ten partner companies visit your building every day. You do <strong>not</strong> print one generic keycard labeled <code>VISITOR</code> and hand copies of it to all ten companies — because if someone trashes a meeting room, the lobby log only says <em>"VISITOR entered"</em> and turning off that card locks out all nine innocent companies too. Instead, the reception desk keeps a <strong>registry of companies (Consumers)</strong>, and issues one or more <strong>individual access cards (API keys)</strong> linked to each company. When an employee taps their card at the lobby turnstile, the receptionist verifies the card once, keeps the card&#39;s serial number private, and intercoms the 4th-floor company: <em>"Guest from the IoT Lab just cleared security."</em></p>
<p>Kong models this exact separation with two distinct objects:</p>
<ul>
  <li><strong>Consumer (who is calling):</strong> a logical identity representing an <em>application, partner, IoT gateway, internal microservice, or API customer</em> — identified by <code>username</code> (human-readable, e.g., <code>iot-sensor-hub</code>), <code>custom_id</code> (maps to your own database <strong>tenant</strong> ID — where a <em>tenant</em> is a customer, partner, or organization that owns its own isolated slice of data, e.g., <code>tenant_lab_iot</code>), and internal Kong <code>id</code> (UUID).</li>
  <li><strong>Credential / <code>keyauth_credentials</code> (the card they present):</strong> one or more secret API keys attached to that Consumer. Because the Consumer and its keys are separate objects, <strong>one Consumer can hold multiple active API keys at the same time</strong> (essential for zero-downtime rotation), and deleting a key never deletes the Consumer&#39;s identity, rate-limit history, or access-control group.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Credential (<code>keyauth_credentials</code>)</span><span class="lz-v">The secret key string sent in a request header (<code>apikey</code> or <code>x-api-key</code>). Ephemeral and rotatable: one Consumer can hold Key A and Key B concurrently.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Consumer (<code>username</code>, <code>custom_id</code>, <code>id</code>)</span><span class="lz-v">The durable caller identity in Kong. Everything else in the gateway attaches to the Consumer, not to a raw key string.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Downstream Identity Headers</span><span class="lz-v">After validating the key, Kong injects <code>X-Consumer-ID</code>, <code>X-Consumer-Custom-ID</code>, and <code>X-Consumer-Username</code> so Node.js and Spring Boot know who called without touching any auth database.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Consumer-level Policies (Upcoming Chapters)</span><span class="lz-v">Once the Consumer is known at the door, Kong can enforce ACL groups (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>), Free vs Pro rate limits (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Lesson 3.3</a>), and per-client latency/error dashboards (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a>).</span></div>
</div>

<p><strong>When an API key is the right tool — and when it is the wrong tool:</strong> An API key identifies an <em>application or machine client</em>, <strong>not</strong> an individual logged-in human user. Keep this boundary sharp in your LabFlow project and in interviews:</p>

<table>
  <thead>
    <tr><th>Scenario in LabFlow / Production</th><th>Use API Key (<code>key-auth</code>)?</th><th>Why (and what to use instead)</th></tr>
  </thead>
  <tbody>
    <tr><td>ESP32 / Raspberry Pi IoT hub pushing lab temperature readings to <code>/api/telemetry</code></td><td><strong>Yes</strong></td><td>Machine-to-machine client with no human login screen; secret lives on the device/gateway server, rotatable per lab room.</td></tr>
    <tr><td>Partner portal backend calling LabFlow&#39;s <code>/api/bookings</code> server-to-server</td><td><strong>Yes</strong></td><td>Server-side partner keeps the key in environment variables; gateway identifies <code>partner-univ-portal</code> for audit and quota billing.</td></tr>
    <tr><td>React web app or mobile app authenticating individual students (<code>khanh</code>, <code>minh</code>)</td><td><strong>No</strong></td><td>Any API key shipped in browser JavaScript or a mobile APK can be extracted in seconds via DevTools or decompilation, and it cannot distinguish one student from another. Use <strong>JWT</strong> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a>) or <strong>OAuth2 / OIDC</strong> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-3-oauth2-oidc">Lesson 2.3</a>).</td></tr>
    <tr><td>Public read-only catalog (<code>GET /api/rooms</code>) with no usage tracking needed</td><td><strong>Optional / No</strong></td><td>Leave unauthenticated (still strip forged <code>X-Consumer-*</code> headers!) or use an anonymous fallback consumer if you need separate anonymous rate limits.</td></tr>
  </tbody>
</table>

<p><strong>What if?</strong> In your team capstone project, your team builds <code>rooms-service</code> in Node.js (Express) and <code>bookings-service</code> in Spring Boot (Java), and starts with a quick <code>if (req.headers[&#39;x-api-key&#39;] !== process.env.PARTNER_KEY)</code> middleware copy-pasted into both repos. Two weeks later, you onboard three different partner apps and need to revoke one partner&#39;s key. Suddenly you have to edit environment variables and restart <em>both</em> Node.js and Spring Boot, and if Spring Boot forgets to reload, the revoked partner still enters <code>/api/bookings</code>. Moving key verification to Kong&#39;s <code>key-auth</code> plugin turns authentication into a <strong>single choke point</strong>: both services drop their duplicate key-checking middleware and read <code>X-Consumer-Username</code> / <code>X-Consumer-Custom-ID</code> instead.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — embedding an API key in frontend code OR sharing one master key across multiple clients.</strong> Two mistakes hit junior projects constantly: (1) putting <code>NEXT_PUBLIC_API_KEY</code> or a React <code>VITE_API_KEY</code> in browser code — anyone pressing F12 → Network tab copies your key in three seconds (an API key in a browser is only a public project identifier, never a secret); (2) giving five partners or five IoT devices the <em>exact same</em> API key. The day one partner leaks it, you cannot tell who leaked it in logs, and revoking it breaks the other four partners immediately. Always follow <strong>one Consumer = one client/partner, one key per environment</strong>.</p></div>

<h3>Issuing, scoping, zero-downtime rotation, and revoking keys</h3>
<p>How a request flows through Kong&#39;s <code>key-auth</code> plugin when properly hardened:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 — Receive</span><span class="lz-t">Client sends key in header</span><span class="lz-d">Client sends <code>apikey: lf_live_…</code> (or <code>x-api-key</code>) over HTTPS. Query-string keys (<code>?apikey=…</code>) are rejected because <code>key_in_query: false</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 — Verify</span><span class="lz-t">Gateway looks up credential</span><span class="lz-d">Missing key ⇒ <code>401 {"message":"No API key found in request"}</code>. Unknown or revoked key ⇒ <code>401 {"message":"Unauthorized"}</code> (Kong 3.9 default). Upstream is never touched.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 — Hide</span><span class="lz-t">Strip raw key (<code>hide_credentials</code>)</span><span class="lz-d">With <code>hide_credentials: true</code>, Kong deletes the raw <code>apikey</code> header before forwarding so downstream services cannot accidentally dump it into debug logs.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 — Stamp</span><span class="lz-t">Inject <code>X-Consumer-*</code></span><span class="lz-d">Kong sets <code>X-Consumer-ID</code>, <code>X-Consumer-Custom-ID</code>, <code>X-Consumer-Username</code>, and <code>X-Credential-Identifier</code> on the upstream request (overwriting any client values on this protected route).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 — Serve</span><span class="lz-t">Service enforces business rules</span><span class="lz-d">Node.js or Spring Boot reads <code>X-Consumer-Custom-ID</code> to scope queries to that <strong>tenant</strong>&#39;s (owning customer/organization&#39;s) records — preventing <strong>BOLA</strong> (Broken Object Level Authorization, OWASP API1:2023: a caller who authenticated legitimately can still read someone else&#39;s record by swapping an ID such as <code>/bookings/42</code>).</span></div>
</div>

<p><strong>Four hardened settings of Kong&#39;s <code>key-auth</code> plugin you should always set explicitly:</strong></p>
<ul>
  <li><code>key_names: [apikey, x-api-key]</code> — header names Kong inspects (default is <code>[apikey]</code>).</li>
  <li><code>key_in_header: true</code>, <code>key_in_query: false</code>, <code>key_in_body: false</code> — <strong>critical!</strong> By default in Kong, <code>key_in_query</code> is <code>true</code>, which silently lets clients pass <code>?apikey=SECRET</code> in the URL. URLs end up in proxy access logs, CDN logs, browser history, and <code>Referer</code> headers. Always disable <code>key_in_query</code> and <code>key_in_body</code>.</li>
  <li><code>hide_credentials: true</code> — default is <code>false</code>! Always turn it on so downstream microservices only see <em>who</em> called (<code>X-Consumer-Username</code>), never the raw secret key itself.</li>
  <li><code>run_on_preflight: false</code> — default is <code>true</code>. In Kong, the <code>cors</code> plugin (priority <code>2000</code>) runs <em>before</em> <code>key-auth</code> (priority <code>1250</code>), and with its default <code>preflight_continue: false</code> it answers <code>OPTIONS</code> preflight requests directly. A <code>401</code> only occurs when <code>OPTIONS</code> actually reaches <code>key-auth</code> — either because the <code>cors</code> plugin is not enabled on Kong (e.g., your backend handles CORS) or because <code>preflight_continue: true</code> is set. Setting <code>run_on_preflight: false</code> lets <code>OPTIONS</code> pass through <code>key-auth</code> without requiring an API key (covered in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Lesson 4.3</a>).</li>
</ul>

<p><strong>Design good API keys from day one:</strong> Generate at least 128–256 bits of cryptographic randomness (e.g., <code>crypto.randomBytes(24)</code> or <code>32</code>), and add a short non-secret prefix encoding your app and environment — for example <code>lf_live_…</code> for production and <code>lf_test_…</code> for staging/local dev. That prefix gives you two immediate wins: (1) developers instantly spot if a production key slipped into a local <code>.env</code> file; and (2) secret scanners in Git/CI match the pattern with near-zero false positives. Note that an environment prefix alone does <strong>not</strong> separate individual keys (for example, Key A and Key B for the same consumer both start with <code>lf_live_</code>), and Kong&#39;s default nginx-style access log does not include key prefixes, consumer names, or credential IDs — to tell individual keys apart in gateway logs without logging secrets, enable the <code>file-log</code> plugin (e.g., <code>config.path: /dev/stdout</code>, or another logging plugin such as <code>http-log</code>): its JSON log contains <code>consumer.username</code> and <code>authenticated_entity.id</code> (and downstream services receive the credential ID via the <code>X-Credential-Identifier</code> header).</p>

<div class="note-ct"><p><strong>A common real-world lesson:</strong> Running local dev/test with a real production Cloudflare R2 key dumped test files onto the production bucket (and an automated run sent real report emails outward). The same hazard hits API keys: if staging and production keys look identical or share a gateway, a single copy-paste runs tests against live data. Distinct prefixes (<code>lf_test_</code> vs <code>lf_live_</code>) plus isolated staging/production gateways make that mistake visually obvious and technically blocked.</p></div>

<p><strong>Zero-downtime rotation (the dual-key window):</strong> Never rotate an API key by deleting the old key first and emailing the new one — the moment you delete Key A, every partner request hits <code>401</code>. On <code>cuongthai.com</code>&#39;s own LLM gateway, a <code>401/403</code> triggers a circuit breaker that rests the endpoint for 10 minutes — showing how even a brief key-rotation mismatch cascades into minutes of downtime! Because one Kong Consumer can hold <strong>two active keys simultaneously</strong>, follow this five-step sequence:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Issue Key B alongside Key A</div><div class="lz-nsub">Attach a second <code>keyauth_credentials</code> entry (Key B) to the same Consumer (<code>iot-sensor-hub</code>). Both Key A and Key B now authenticate as the exact same <code>X-Consumer-ID</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Deliver Key B securely</div><div class="lz-nsub">Store Key B in the client&#39;s secrets manager / CI secrets (never in plain Slack messages or Git commits).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Roll out client with Key B</div><div class="lz-nsub">Restart/redeploy the partner app or IoT gateway to send Key B. Requests already in flight with Key A still succeed with <code>200 OK</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Verify Key A traffic hits zero</div><div class="lz-nsub">Filter the <code>file-log</code> plugin JSON logs by <code>consumer.username</code> and <code>authenticated_entity.id</code> (or inspect the <code>X-Credential-Identifier</code> header downstream) until zero requests arrive using Key A&#39;s credential ID over your grace window.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Revoke Key A and confirm <code>401</code></div><div class="lz-nsub">Delete Key A via Admin API (DB mode; in multi-node clusters wait a few seconds for each node&#39;s <code>db_update_frequency</code> cache poll) or remove it from declarative config and push <code>POST /config</code> to <strong>every</strong> Kong node (DB-less). Test Key A ⇒ <code>401</code> on each node; Key B ⇒ <code>200</code>.</div></div></div>
</div>

<p><strong>DB mode vs DB-less mode for key lifecycle (and an honest note on storage):</strong></p>
<ul>
  <li><strong>In DB mode (PostgreSQL):</strong> You can create/revoke keys live via Admin API (<code>POST /consumers/{username}/key-auth</code>, <code>DELETE /consumers/{username}/key-auth/{id}</code>), and Kong supports setting an automatic expiration (<code>ttl</code> in seconds) on a credential so temporary partner keys expire automatically. In a multi-node DB cluster, revocation is <em>not</em> instantaneous across nodes: each node polls PostgreSQL for cache-invalidation events every <code>db_update_frequency</code> (default <strong>5 seconds</strong>), so expect a propagation delay of a few seconds.</li>
  <li><strong>In DB-less mode (<code>KONG_DATABASE=off</code>):</strong> Admin API is read-only except <code>POST /config</code>, and DB-backed entity <code>ttl</code> is not available. Rotation and revocation work by updating your rendered declarative YAML (injecting keys from Vault/CI secrets via <code>deck file render --populate-env-vars</code>, never committing raw keys to Git!) and reloading via <code>POST /config</code>. Because <code>POST /config</code> updates only the single node that receives it, multi-node DB-less deployments must push the updated config to <strong>every</strong> node and verify <code>401</code> on each node.</li>
  <li><strong>Honest security note on how Kong OSS stores keys:</strong> In our Node.js demo below, we hash every API key with SHA-256 and compare digests with <code>crypto.timingSafeEqual</code> (best practice when building your own key store). In <strong>Kong OSS <code>key-auth</code></strong>, however, the credential <code>key</code> field is stored as a string in Kong&#39;s PostgreSQL table / DB-less memory (Kong OSS does not hash <code>key-auth</code> values by default). That is why protecting Kong&#39;s database, restricting Admin API <code>:8001</code> to <code>127.0.0.1</code>/private network, and keeping raw keys out of Git (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>) are mandatory!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — leaving Kong&#39;s <code>key-auth</code> defaults untouched.</strong> If you drop <code>- name: key-auth</code> into <code>kong.yml</code> with no <code>config:</code> block, Kong runs with <code>key_in_query: true</code> (clients can leak keys in URLs and access logs), <code>hide_credentials: false</code> (Kong forwards the raw secret key to every downstream service), and <code>run_on_preflight: true</code> (whenever browser CORS <code>OPTIONS</code> preflight requests reach <code>key-auth</code> — because Kong&#39;s <code>cors</code> plugin is not enabled or uses <code>preflight_continue: true</code> — they fail with <code>401</code>). Always write an explicit hardened <code>config:</code> block on every <code>key-auth</code> plugin.</p></div>

<h3>Forwarding identity to Node.js and Spring Boot — and two header-spoofing traps</h3>
<p>Once Kong authenticates a Consumer, your backend services no longer validate API keys. They read the injected identity headers instead:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Example: Express (Node.js) middleware reading Kong-injected consumer headers</span>
<span class="tok-comment">// (Illustrative snippet — not run standalone; full working version runs in Demo 1 &amp; Demo 2 below)</span>
export function requireGatewayConsumer(req, res, next) {
  const consumerId = req.get('x-consumer-id');
  const customId = req.get('x-consumer-custom-id');
  const username = req.get('x-consumer-username');

  if (!consumerId || !customId) {
    return res.status(401).json({ error: 'Missing trusted consumer identity from gateway' });
  }
  req.consumer = { id: consumerId, tenantId: customId, username };
  return next();
}</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Example: Spring Boot controller reading the same Kong headers</span>
<span class="tok-comment">// (Illustrative snippet — not run standalone; needs a Spring Boot app)</span>
@GetMapping("/bookings")
public ResponseEntity&lt;?&gt; listBookings(
    @RequestHeader("X-Consumer-Custom-ID") String tenantId,
    @RequestHeader("X-Consumer-Username") String consumerUsername) {
  // Always scope DB queries by tenantId (the customer/org owning its slice of data) —
  // gateway proved WHO called, your service still prevents BOLA (OWASP API1:2023:
  // an authenticated caller swapping an ID like /bookings/42 to read another tenant's record).
  return ResponseEntity.ok(bookingService.findByTenant(tenantId));
}</code></pre>

<p>Now ask the attacker&#39;s favorite question: <strong>"If the backend trusts <code>X-Consumer-Username</code>, what stops me from sending <code>-H &#39;X-Consumer-Username: admin-internal&#39;</code> myself?"</strong> Two very real holes can make that attack succeed:</p>
<ol>
  <li><strong>Hole 1 — Public routes where <code>key-auth</code> is NOT attached:</strong> On a protected route (with <code>key-auth</code>), Kong overwrites <code>X-Consumer-*</code> after verifying the key (or rejects with <code>401</code>). On a <em>public</em> route like <code>GET /api/rooms</code>, <code>key-auth</code> does not run — so Kong happily forwards whatever <code>X-Consumer-Username: admin-internal</code> header the attacker typed straight to your backend! <em>Fix:</em> attach Kong&#39;s <code>request-transformer</code> plugin on public routes to remove <code>X-Consumer-ID</code>, <code>X-Consumer-Custom-ID</code>, <code>X-Consumer-Username</code>, <code>X-Credential-Identifier</code>, and <code>X-Anonymous-Consumer</code>. (<strong>Subtle Kong rule:</strong> do <em>not</em> attach that <code>request-transformer</code> globally on routes that also use <code>key-auth</code>, because <code>key-auth</code> runs at higher priority than <code>request-transformer</code> — a global removal would wipe out the valid headers that <code>key-auth</code> just injected!)</li>
  <li><strong>Hole 2 — The unlocked back door (bypassing the gateway):</strong> If your Express container or Spring Boot port (<code>:8080</code>) is accidentally published on <code>0.0.0.0</code> or reachable from outside the private Docker/VPC network, an attacker skips Kong altogether and sends forged <code>X-Consumer-Username: admin-internal</code> straight to the backend! <em>Fix:</em> bind backend services to a private internal network only (never expose their ports publicly), and for defense-in-depth add mTLS between gateway and upstream services (you will implement this in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a> and audit bypass attacks in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a>). As an extra lightweight check — which Demo 2 and Practice step 4 demonstrate using <code>x-gateway-proof</code> — teams also sometimes add a shared-secret header via Kong&#39;s <code>request-transformer</code> plugin (<code>config.add.headers</code>, after stripping any client-sent copy) and configure the backend to reject every request missing that secret with <code>403</code>. Keep its limit clear: a shared header like <code>x-gateway-proof</code> is <strong>only a supplementary layer</strong>, never a replacement for private-network isolation or mTLS, and on public routes you must still strip client-supplied <code>X-Consumer-*</code> headers because Kong attaches the proof header to public routes too.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming "because we added Kong, our backend can blindly trust <code>X-Consumer-*</code>."</strong> Authentication at the gateway only works if <strong>two invariants hold simultaneously</strong>: (1) every route without auth strips untrusted <code>X-Consumer-*</code> headers before forwarding, and (2) no external client can reach the backend port directly without going through the gateway. Break either invariant and anyone on the Internet can impersonate any tenant in one <code>curl</code> command — as Demo 2 proves live below.</p></div>

<h3>Run it step by step: two live Node.js demos and the equivalent Kong 3.9 setup</h3>
<p>We keep the two layers strictly separate: first, <strong>two self-contained Node.js 22+ scripts executed directly on the authoring machine (macOS arm64, Node v22.23.3 — outputs copied verbatim below; your local environment may differ slightly)</strong>; second, the <strong>complete Kong 3.9 declarative YAML and <code>curl</code> commands</strong> to run on your own machine with Docker (explicitly marked as not executed on the authoring machine, with no fabricated output blocks).</p>

<p><strong>Demo 1 — Consumer identity, SHA-256 + <code>timingSafeEqual</code> validation, <code>hide_credentials</code>, zero-downtime dual-key rotation, and emergency leak revocation:</strong> Save and run <code>chay/api-gateway-2-1-key-auth/01-key-auth-consumer-lifecycle.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-2-1-key-auth/01-key-auth-consumer-lifecycle.mjs</span>
<span class="tok-comment">// Mini API Gateway demonstrating Kong-style Consumer + key-auth lifecycle:</span>
<span class="tok-comment">//   Phase 1: Consumer identity, key validation (SHA-256 + timingSafeEqual), hide_credentials, X-Consumer-* injection</span>
<span class="tok-comment">//   Phase 2: Zero-downtime dual-key rotation (add Key B -&gt; switch client -&gt; revoke Key A)</span>
<span class="tok-comment">//   Phase 3: Emergency key-leak containment (blast radius isolated to one consumer) + blocking ?apikey= in URL</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-2-1-key-auth/01-key-auth-consumer-lifecycle.mjs</span>

import http from 'node:http';
import crypto from 'node:crypto';

const PORT_GW = 21435;
const PORT_ADMIN = 21436;
const PORT_ROOMS = 21437;
const PORT_BOOKINGS = 21438;

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

const readJson = (req) =&gt;
  new Promise((resolve, reject) =&gt; {
    const chunks = [];
    req.on('data', (c) =&gt; chunks.push(c));
    req.on('end', () =&gt; {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });

function hashKey(rawKey) {
  return crypto.createHash('sha256').update(rawKey, 'utf8').digest();
}

function generateApiKey(envPrefix = 'lf_live') {
  return &#96;&#36;{envPrefix}_&#36;{crypto.randomBytes(16).toString('hex')}&#96;;
}

function keyPreview(rawKey) {
  return &#96;&#36;{rawKey.slice(0, 8)}...&#36;{rawKey.slice(-4)}&#96;;
}

<span class="tok-comment">// --- Two LabFlow backend services (do NOT validate API keys; trust gateway headers) ---</span>
const roomsService = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(
    JSON.stringify({
      service: 'rooms-node',
      path: req.url,
      upstreamSawApikey: Boolean(req.headers['apikey'] || req.headers['x-api-key']),
      consumer: {
        id: req.headers['x-consumer-id'] ?? null,
        customId: req.headers['x-consumer-custom-id'] ?? null,
        username: req.headers['x-consumer-username'] ?? null,
      },
    }),
  );
});

const bookingsService = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(
    JSON.stringify({
      service: 'bookings-spring',
      path: req.url,
      upstreamSawApikey: Boolean(req.headers['apikey'] || req.headers['x-api-key']),
      credentialId: req.headers['x-credential-identifier'] ?? null,
      consumer: {
        id: req.headers['x-consumer-id'] ?? null,
        customId: req.headers['x-consumer-custom-id'] ?? null,
        username: req.headers['x-consumer-username'] ?? null,
      },
      bookingsCount: 4,
    }),
  );
});

<span class="tok-comment">// --- Gateway store: Consumers (who) separated from Key Credentials (their cards) ---</span>
const consumers = new Map(); <span class="tok-comment">// username -&gt; { id, username, custom_id, tier }</span>
const credentials = new Map(); <span class="tok-comment">// credId -&gt; { credId, consumerUsername, keyHashBuf, createdAt, useCount }</span>
let credSeq = 1;

function upsertConsumer({ id, username, custom_id, tier }) {
  consumers.set(username, { id, username, custom_id, tier });
}

function issueKey(consumerUsername, explicitRawKey = null) {
  if (!consumers.has(consumerUsername)) {
    throw new Error(&#96;Consumer not found: &#36;{consumerUsername}&#96;);
  }
  const rawKey = explicitRawKey ?? generateApiKey('lf_live');
  const credId = &#96;cred_&#36;{String(credSeq++).padStart(3, '0')}&#96;;
  credentials.set(credId, {
    credId,
    consumerUsername,
    keyHashBuf: hashKey(rawKey),
    createdAt: new Date().toISOString(),
    useCount: 0,
  });
  return { credId, rawKey, preview: keyPreview(rawKey) };
}

function revokeKey(credId) {
  return credentials.delete(credId);
}

<span class="tok-comment">// Constant-time digest comparison across active credentials</span>
function authenticateKey(rawKey) {
  const candidateHash = hashKey(rawKey);
  let matchedCred = null;
  for (const cred of credentials.values()) {
    if (
      candidateHash.length === cred.keyHashBuf.length &amp;&amp;
      crypto.timingSafeEqual(candidateHash, cred.keyHashBuf)
    ) {
      matchedCred = cred;
    }
  }
  if (!matchedCred) return null;
  matchedCred.useCount += 1;
  return { cred: matchedCred, consumer: consumers.get(matchedCred.consumerUsername) };
}

<span class="tok-comment">// Plugin policy mirrors hardened Kong key-auth settings</span>
const KEY_AUTH_POLICY = {
  key_names: ['apikey', 'x-api-key'],
  key_in_header: true,
  key_in_query: false, <span class="tok-comment">// Hardened: never accept ?apikey= in URL</span>
  hide_credentials: true, <span class="tok-comment">// Hardened: strip apikey before forwarding upstream</span>
  run_on_preflight: false,
};

<span class="tok-comment">// --- Data Plane: Gateway Proxy (:21435, like Kong :8000) ---</span>
const gatewayServer = http.createServer(async (req, res) =&gt; {
  const parsed = new URL(req.url ?? '/', &#96;http://127.0.0.1:&#36;{PORT_GW}&#96;);
  const reqPath = parsed.pathname;

  let route = null;
  if (reqPath === '/api/bookings' || reqPath.startsWith('/api/bookings/')) {
    route = { name: 'bookings-route', targetPort: PORT_BOOKINGS, prefix: '/api/bookings', keyAuth: true };
  } else if (reqPath === '/api/rooms' || reqPath.startsWith('/api/rooms/')) {
    route = { name: 'rooms-route', targetPort: PORT_ROOMS, prefix: '/api/rooms', keyAuth: false };
  }

  if (!route) {
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no Route matched with those values' }));
    return;
  }

  <span class="tok-comment">// Always strip client-supplied identity headers first</span>
  const upstreamHeaders = {};
  for (const [k, v] of Object.entries(req.headers)) {
    const lower = k.toLowerCase();
    if (lower.startsWith('x-consumer-') || lower.startsWith('x-credential-') || lower === 'host') {
      continue;
    }
    if (typeof v === 'string') upstreamHeaders[lower] = v;
  }

  <span class="tok-comment">// Apply key-auth plugin on protected routes (skip CORS OPTIONS when run_on_preflight=false)</span>
  if (route.keyAuth &amp;&amp; !(req.method === 'OPTIONS' &amp;&amp; !KEY_AUTH_POLICY.run_on_preflight)) {
    let rawKey = null;
    if (KEY_AUTH_POLICY.key_in_header) {
      for (const name of KEY_AUTH_POLICY.key_names) {
        if (typeof req.headers[name] === 'string' &amp;&amp; req.headers[name].trim()) {
          rawKey = req.headers[name].trim();
          break;
        }
      }
    }
    if (!rawKey &amp;&amp; KEY_AUTH_POLICY.key_in_query) {
      for (const name of KEY_AUTH_POLICY.key_names) {
        const q = parsed.searchParams.get(name);
        if (q) {
          rawKey = q;
          break;
        }
      }
    }

    if (!rawKey) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'No API key found in request' }));
      return;
    }

    const auth = authenticateKey(rawKey);
    if (!auth) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Unauthorized' }));
      return;
    }

    if (KEY_AUTH_POLICY.hide_credentials) {
      for (const name of KEY_AUTH_POLICY.key_names) {
        delete upstreamHeaders[name];
      }
    }

    <span class="tok-comment">// Inject trusted consumer identity headers for downstream services</span>
    upstreamHeaders['x-consumer-id'] = auth.consumer.id;
    upstreamHeaders['x-consumer-custom-id'] = auth.consumer.custom_id;
    upstreamHeaders['x-consumer-username'] = auth.consumer.username;
    upstreamHeaders['x-credential-identifier'] = auth.cred.credId;
  }

  const forwardedPath = reqPath.slice(route.prefix.length) || '/';
  const upstreamRes = await fetch(&#96;http://127.0.0.1:&#36;{route.targetPort}&#36;{forwardedPath}&#96;, {
    method: req.method,
    headers: upstreamHeaders,
  });
  const body = await upstreamRes.text();
  res.writeHead(upstreamRes.status, {
    'content-type': 'application/json',
    'x-matched-route': route.name,
  });
  res.end(body);
});

<span class="tok-comment">// --- Control Plane: Localhost-only Admin API (:21436, like Kong :8001) ---</span>
const adminServer = http.createServer(async (req, res) =&gt; {
  const method = req.method ?? 'GET';
  const urlPath = (req.url ?? '/').split('?')[0];

  const issueMatch = urlPath.match(/^&#92;/consumers&#92;/([a-z0-9-]+)&#92;/key-auth$/);
  if (method === 'POST' &amp;&amp; issueMatch) {
    const username = issueMatch[1];
    if (!consumers.has(username)) {
      res.writeHead(404, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'consumer not found' }));
      return;
    }
    const body = await readJson(req);
    const issued = issueKey(username, body.key ?? null);
    res.writeHead(201, { 'content-type': 'application/json' });
    res.end(JSON.stringify(issued));
    return;
  }

  const revokeMatch = urlPath.match(/^&#92;/consumers&#92;/([a-z0-9-]+)&#92;/key-auth&#92;/([a-z0-9_]+)$/);
  if (method === 'DELETE' &amp;&amp; revokeMatch) {
    const credId = revokeMatch[2];
    const ok = revokeKey(credId);
    res.writeHead(ok ? 204 : 404);
    res.end();
    return;
  }

  if (method === 'GET' &amp;&amp; urlPath === '/audit/credentials') {
    const summary = [...credentials.values()].map((c) =&gt; ({
      credId: c.credId,
      consumer: c.consumerUsername,
      useCount: c.useCount,
    }));
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(summary));
    return;
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'not found' }));
});

async function callProxy(path, headers = {}) {
  const res = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}&#36;{path}&#96;, { headers });
  const body = await res.json();
  return { status: res.status, body };
}

async function main() {
  const hardTimeout = setTimeout(() =&gt; {
    console.error('TIMEOUT: force exit after 15s');
    process.exit(1);
  }, 15000);
  hardTimeout.unref();

  await Promise.all([
    listen(roomsService, PORT_ROOMS),
    listen(bookingsService, PORT_BOOKINGS),
    listen(gatewayServer, PORT_GW),
    listen(adminServer, PORT_ADMIN),
  ]);

  try {
    upsertConsumer({ id: 'cns-001-iot', username: 'iot-sensor-hub', custom_id: 'tenant_lab_iot', tier: 'pro' });
    upsertConsumer({ id: 'cns-002-univ', username: 'partner-univ-portal', custom_id: 'tenant_univ_web', tier: 'free' });

    const iotKeyA = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/consumers/iot-sensor-hub/key-auth&#96;, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ key: 'lf_live_iot_key_A_9f8e7d6c5b4a3210' }),
    }).then((r) =&gt; r.json());

    const partnerKey = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/consumers/partner-univ-portal/key-auth&#96;, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ key: 'lf_live_univ_key_1_1a2b3c4d5e6f7890' }),
    }).then((r) =&gt; r.json());

    console.log('=== PHASE 1: WHO IS CALLING (CONSUMER IDENTITY + HIDE_CREDENTIALS) ===');
    const rNoKey = await callProxy('/api/bookings');
    console.log(&#96;1) GET /api/bookings (no key)        -&gt; HTTP &#36;{rNoKey.status} &#36;{JSON.stringify(rNoKey.body)}&#96;);

    const rBadKey = await callProxy('/api/bookings', { apikey: 'lf_live_fake_000000' });
    console.log(&#96;2) GET /api/bookings (wrong key)     -&gt; HTTP &#36;{rBadKey.status} &#36;{JSON.stringify(rBadKey.body)}&#96;);

    const rIot = await callProxy('/api/bookings', { apikey: iotKeyA.rawKey });
    console.log(
      &#96;3) GET /api/bookings (iot-sensor-hub)-&gt; HTTP &#36;{rIot.status} user=&#36;{rIot.body.consumer.username} customId=&#36;{rIot.body.consumer.customId} upstreamSawApikey=&#36;{rIot.body.upstreamSawApikey}&#96;,
    );

    const rPartner = await callProxy('/api/bookings', { 'x-api-key': partnerKey.rawKey });
    console.log(
      &#96;4) GET /api/bookings (partner-univ)  -&gt; HTTP &#36;{rPartner.status} user=&#36;{rPartner.body.consumer.username} customId=&#36;{rPartner.body.consumer.customId} upstreamSawApikey=&#36;{rPartner.body.upstreamSawApikey}&#96;,
    );

    const rQueryBlocked = await callProxy(&#96;/api/bookings?apikey=&#36;{iotKeyA.rawKey}&#96;);
    console.log(
      &#96;5) GET /api/bookings?apikey=...      -&gt; HTTP &#36;{rQueryBlocked.status} &#36;{JSON.stringify(rQueryBlocked.body)} (key_in_query=false)&#96;,
    );

    console.log('&#92;n=== PHASE 2: ZERO-DOWNTIME DUAL-KEY ROTATION FOR iot-sensor-hub ===');
    const iotKeyB = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/consumers/iot-sensor-hub/key-auth&#96;, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ key: 'lf_live_iot_key_B_0123456789abcdef' }),
    }).then((r) =&gt; r.json());
    console.log(&#96;Issued overlapping Key B: credId=&#36;{iotKeyB.credId} preview=&#36;{iotKeyB.preview}&#96;);

    const rOldDuring = await callProxy('/api/bookings', { apikey: iotKeyA.rawKey });
    const rNewDuring = await callProxy('/api/bookings', { apikey: iotKeyB.rawKey });
    console.log(
      &#96;During overlap window: Key A -&gt; HTTP &#36;{rOldDuring.status} (&#36;{rOldDuring.body.consumer.id}, cred=&#36;{rOldDuring.body.credentialId}) | Key B -&gt; HTTP &#36;{rNewDuring.status} (&#36;{rNewDuring.body.consumer.id}, cred=&#36;{rNewDuring.body.credentialId})&#96;,
    );

    const delRes = await fetch(
      &#96;http://127.0.0.1:&#36;{PORT_ADMIN}/consumers/iot-sensor-hub/key-auth/&#36;{iotKeyA.credId}&#96;,
      { method: 'DELETE' },
    );
    console.log(&#96;Revoked old Key A (&#36;{iotKeyA.credId}): Admin API HTTP &#36;{delRes.status}&#96;);

    const rOldAfter = await callProxy('/api/bookings', { apikey: iotKeyA.rawKey });
    const rNewAfter = await callProxy('/api/bookings', { apikey: iotKeyB.rawKey });
    console.log(
      &#96;After revoking Key A:  Key A -&gt; HTTP &#36;{rOldAfter.status} (&#36;{rOldAfter.body.message}) | Key B -&gt; HTTP &#36;{rNewAfter.status} (&#36;{rNewAfter.body.consumer.username})&#96;,
    );

    console.log('&#92;n=== PHASE 3: EMERGENCY LEAK REVOCATION (BLAST RADIUS ISOLATION) ===');
    console.log('Incident: partner-univ-portal leaked its key in a public GitHub repo.');
    const delLeak = await fetch(
      &#96;http://127.0.0.1:&#36;{PORT_ADMIN}/consumers/partner-univ-portal/key-auth/&#36;{partnerKey.credId}&#96;,
      { method: 'DELETE' },
    );
    console.log(&#96;Revoked leaked partner key (&#36;{partnerKey.credId}): Admin API HTTP &#36;{delLeak.status}&#96;);

    const rAttacker = await callProxy('/api/bookings', { apikey: partnerKey.rawKey });
    const rOtherTenant = await callProxy('/api/bookings', { apikey: iotKeyB.rawKey });
    console.log(&#96;Attacker replaying leaked key -&gt; HTTP &#36;{rAttacker.status} &#36;{JSON.stringify(rAttacker.body)}&#96;);
    console.log(
      &#96;Unaffected iot-sensor-hub     -&gt; HTTP &#36;{rOtherTenant.status} user=&#36;{rOtherTenant.body.consumer.username} (zero collateral downtime)&#96;,
    );

    const audit = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/audit/credentials&#96;).then((r) =&gt; r.json());
    console.log(&#96;Active credentials remaining in gateway: &#36;{JSON.stringify(audit)}&#96;);
  } finally {
    await Promise.all([close(gatewayServer), close(adminServer), close(roomsService), close(bookingsService)]);
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>

<div class="out">=== PHASE 1: WHO IS CALLING (CONSUMER IDENTITY + HIDE_CREDENTIALS) ===
1) GET /api/bookings (no key)        -&gt; HTTP 401 {"message":"No API key found in request"}
2) GET /api/bookings (wrong key)     -&gt; HTTP 401 {"message":"Unauthorized"}
3) GET /api/bookings (iot-sensor-hub)-&gt; HTTP 200 user=iot-sensor-hub customId=tenant_lab_iot upstreamSawApikey=false
4) GET /api/bookings (partner-univ)  -&gt; HTTP 200 user=partner-univ-portal customId=tenant_univ_web upstreamSawApikey=false
5) GET /api/bookings?apikey=...      -&gt; HTTP 401 {"message":"No API key found in request"} (key_in_query=false)

=== PHASE 2: ZERO-DOWNTIME DUAL-KEY ROTATION FOR iot-sensor-hub ===
Issued overlapping Key B: credId=cred_003 preview=lf_live_...cdef
During overlap window: Key A -&gt; HTTP 200 (cns-001-iot, cred=cred_001) | Key B -&gt; HTTP 200 (cns-001-iot, cred=cred_003)
Revoked old Key A (cred_001): Admin API HTTP 204
After revoking Key A:  Key A -&gt; HTTP 401 (Unauthorized) | Key B -&gt; HTTP 200 (iot-sensor-hub)

=== PHASE 3: EMERGENCY LEAK REVOCATION (BLAST RADIUS ISOLATION) ===
Incident: partner-univ-portal leaked its key in a public GitHub repo.
Revoked leaked partner key (cred_002): Admin API HTTP 204
Attacker replaying leaked key -&gt; HTTP 401 {"message":"Unauthorized"}
Unaffected iot-sensor-hub     -&gt; HTTP 200 user=iot-sensor-hub (zero collateral downtime)
Active credentials remaining in gateway: [{"credId":"cred_003","consumer":"iot-sensor-hub","useCount":3}]</div>

<p>Read those three phases carefully: (1) <code>bookings-spring</code> received <code>user=iot-sensor-hub</code> and <code>upstreamSawApikey=false</code> without validating any key itself; (2) during rotation, both Key A and Key B resolved to the exact same Consumer <code>cns-001-iot</code> until Key A was revoked; and (3) revoking <code>partner-univ-portal</code>&#39;s leaked key shut the attacker out instantly while <code>iot-sensor-hub</code> experienced zero interruption.</p>

<p><strong>Demo 2 — Reproducing 4 real API-key and header-spoofing attacks locally on <code>127.0.0.1</code> (vulnerable vs hardened gateway):</strong> Save and run <code>chay/api-gateway-2-1-key-auth/02-key-leak-and-spoofing-attacks.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-2-1-key-auth/02-key-leak-and-spoofing-attacks.mjs</span>
<span class="tok-comment">// Demonstrates 4 real API-key &amp; gateway-identity attacks on 127.0.0.1 and their exact fixes:</span>
<span class="tok-comment">//   1) Query-string API key leaking into access logs (key_in_query: true vs false)</span>
<span class="tok-comment">//   2) Raw API key forwarded to backend logs (hide_credentials: false vs true)</span>
<span class="tok-comment">//   3) Forging X-Consumer-Username on a public route (not stripping client headers vs stripping)</span>
<span class="tok-comment">//   4) Bypassing the gateway to call backend directly (open backend vs server-enforced edge proof)</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-2-1-key-auth/02-key-leak-and-spoofing-attacks.mjs</span>

import http from 'node:http';
import crypto from 'node:crypto';

const PORT_GW_VULN = 21440;
const PORT_GW_SAFE = 21441;
const PORT_BACKEND_OPEN = 21442;
const PORT_BACKEND_LOCKED = 21443;

const VALID_KEY = 'lf_live_partner_secret_88776655';
const VALID_KEY_HASH = crypto.createHash('sha256').update(VALID_KEY).digest();
const INTERNAL_GW_PROOF = 'gw_internal_edge_proof_v1';
const INTERNAL_GW_PROOF_HASH = crypto.createHash('sha256').update(INTERNAL_GW_PROOF).digest();

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

function verifyDigest(raw, expectedHash) {
  if (!raw) return false;
  const h = crypto.createHash('sha256').update(raw).digest();
  return h.length === expectedHash.length &amp;&amp; crypto.timingSafeEqual(h, expectedHash);
}

const accessLogs = [];
const backendLogs = [];

<span class="tok-comment">// Server-side config enforces x-gateway-proof on EVERY request when locked (no client query toggle)</span>
function createBackend({ port, requireEdgeProof }) {
  return http.createServer((req, res) =&gt; {
    const url = new URL(req.url ?? '/', &#96;http://127.0.0.1:&#36;{port}&#96;);
    backendLogs.push(
      &#96;[backend] path=&#36;{url.pathname} seenApikey=&#36;{req.headers['apikey'] ?? '&lt;none&gt;'} x-consumer-username=&#36;{req.headers['x-consumer-username'] ?? '&lt;none&gt;'}&#96;,
    );

    if (requireEdgeProof &amp;&amp; !verifyDigest(req.headers['x-gateway-proof'], INTERNAL_GW_PROOF_HASH)) {
      res.writeHead(403, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'Direct backend access forbidden — must arrive via API Gateway' }));
      return;
    }

    const caller = req.headers['x-consumer-username'] ?? 'anonymous';
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        servedBy: 'labflow-rooms-service',
        trustedCaller: caller,
        isAdminView: caller === 'admin-internal',
        leakedApikeyHeaderToBackend: Boolean(req.headers['apikey']),
      }),
    );
  });
}

const openBackend = createBackend({ port: PORT_BACKEND_OPEN, requireEdgeProof: false });
const lockedBackend = createBackend({ port: PORT_BACKEND_LOCKED, requireEdgeProof: true });

<span class="tok-comment">// Vulnerable Gateway: key_in_query=true, hide_credentials=false, no X-Consumer-* strip on public route</span>
const vulnGateway = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url ?? '/', &#96;http://127.0.0.1:&#36;{PORT_GW_VULN}&#96;);
  accessLogs.push(&#96;[vuln-gw] &#36;{req.method} &#36;{req.url}&#96;);

  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) {
    if (k.toLowerCase() !== 'host' &amp;&amp; typeof v === 'string') headers[k.toLowerCase()] = v;
  }

  if (url.pathname.startsWith('/api/bookings')) {
    const key = req.headers['apikey'] ?? url.searchParams.get('apikey');
    if (!verifyDigest(key, VALID_KEY_HASH)) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Unauthorized' }));
      return;
    }
    headers['x-consumer-username'] = 'partner-univ-portal';
  }

  const upstream = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BACKEND_OPEN}&#36;{url.pathname}&#96;, { headers });
  const body = await upstream.text();
  res.writeHead(upstream.status, { 'content-type': 'application/json' });
  res.end(body);
});

<span class="tok-comment">// Hardened Gateway: key_in_query=false, hide_credentials=true, strip X-Consumer-* on all routes, attach internal proof</span>
const safeGateway = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url ?? '/', &#96;http://127.0.0.1:&#36;{PORT_GW_SAFE}&#96;);
  accessLogs.push(&#96;[safe-gw] &#36;{req.method} &#36;{url.pathname} (query redacted)&#96;);

  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) {
    const lower = k.toLowerCase();
    if (
      lower === 'host' ||
      lower.startsWith('x-consumer-') ||
      lower.startsWith('x-credential-') ||
      lower === 'x-gateway-proof'
    ) {
      continue;
    }
    if (typeof v === 'string') headers[lower] = v;
  }

  if (url.pathname.startsWith('/api/bookings')) {
    const key = typeof req.headers['apikey'] === 'string' ? req.headers['apikey'].trim() : '';
    if (!key) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'No API key found in request' }));
      return;
    }
    if (!verifyDigest(key, VALID_KEY_HASH)) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Unauthorized' }));
      return;
    }
    delete headers['apikey'];
    headers['x-consumer-username'] = 'partner-univ-portal';
  }

  headers['x-gateway-proof'] = INTERNAL_GW_PROOF;
  const upstream = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BACKEND_LOCKED}&#36;{url.pathname}&#96;, { headers });
  const body = await upstream.text();
  res.writeHead(upstream.status, { 'content-type': 'application/json' });
  res.end(body);
});

async function main() {
  const hardTimeout = setTimeout(() =&gt; {
    console.error('TIMEOUT: force exit after 15s');
    process.exit(1);
  }, 15000);
  hardTimeout.unref();

  await Promise.all([
    listen(openBackend, PORT_BACKEND_OPEN),
    listen(lockedBackend, PORT_BACKEND_LOCKED),
    listen(vulnGateway, PORT_GW_VULN),
    listen(safeGateway, PORT_GW_SAFE),
  ]);

  try {
    console.log('=== ATTACK 1: API KEY IN URL QUERY STRING (?apikey=...) ===');
    const a1Vuln = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_VULN}/api/bookings?apikey=&#36;{VALID_KEY}&#96;);
    const a1Safe = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_SAFE}/api/bookings?apikey=&#36;{VALID_KEY}&#96;);
    console.log(&#96;Vuln gateway -&gt; HTTP &#36;{a1Vuln.status} | log: &#36;{accessLogs[0]}&#96;);
    console.log(&#96;Safe gateway -&gt; HTTP &#36;{a1Safe.status} | log: &#36;{accessLogs[1]}&#96;);

    console.log('&#92;n=== ATTACK 2: RAW API KEY LEAKED TO DOWNSTREAM SERVICE (hide_credentials) ===');
    const a2Vuln = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_VULN}/api/bookings&#96;, { headers: { apikey: VALID_KEY } }).then((r) =&gt; r.json());
    const a2VulnLog = backendLogs.at(-1);
    const a2Safe = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_SAFE}/api/bookings&#96;, { headers: { apikey: VALID_KEY } }).then((r) =&gt; r.json());
    const a2SafeLog = backendLogs.at(-1);
    console.log(&#96;Vuln gateway -&gt; leakedApikeyHeaderToBackend=&#36;{a2Vuln.leakedApikeyHeaderToBackend} | &#36;{a2VulnLog}&#96;);
    console.log(&#96;Safe gateway -&gt; leakedApikeyHeaderToBackend=&#36;{a2Safe.leakedApikeyHeaderToBackend} | &#36;{a2SafeLog}&#96;);

    console.log('&#92;n=== ATTACK 3: SPOOFING X-Consumer-Username ON PUBLIC ROUTE (/api/rooms) ===');
    const a3Vuln = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_VULN}/api/rooms&#96;, { headers: { 'x-consumer-username': 'admin-internal' } }).then((r) =&gt; r.json());
    const a3Safe = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_SAFE}/api/rooms&#96;, { headers: { 'x-consumer-username': 'admin-internal' } }).then((r) =&gt; r.json());
    console.log(&#96;Vuln gateway -&gt; trustedCaller=&#36;{a3Vuln.trustedCaller} isAdminView=&#36;{a3Vuln.isAdminView}&#96;);
    console.log(&#96;Safe gateway -&gt; trustedCaller=&#36;{a3Safe.trustedCaller} isAdminView=&#36;{a3Safe.isAdminView}&#96;);

    console.log('&#92;n=== ATTACK 4: BYPASSING GATEWAY TO CALL BACKEND DIRECTLY (:21442 open vs :21443 locked) ===');
    const a4Open = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BACKEND_OPEN}/api/rooms&#96;, { headers: { 'x-consumer-username': 'admin-internal' } });
    const a4OpenBody = await a4Open.json();
    const a4Locked = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BACKEND_LOCKED}/api/rooms&#96;, { headers: { 'x-consumer-username': 'admin-internal' } });
    const a4LockedBody = await a4Locked.json();
    console.log(&#96;Open backend   -&gt; HTTP &#36;{a4Open.status} trustedCaller=&#36;{a4OpenBody.trustedCaller} isAdminView=&#36;{a4OpenBody.isAdminView}&#96;);
    console.log(&#96;Locked backend -&gt; HTTP &#36;{a4Locked.status} &#36;{JSON.stringify(a4LockedBody)}&#96;);
  } finally {
    await Promise.all([close(openBackend), close(lockedBackend), close(vulnGateway), close(safeGateway)]);
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>

<div class="out">=== ATTACK 1: API KEY IN URL QUERY STRING (?apikey=...) ===
Vuln gateway -&gt; HTTP 200 | log: [vuln-gw] GET /api/bookings?apikey=lf_live_partner_secret_88776655
Safe gateway -&gt; HTTP 401 | log: [safe-gw] GET /api/bookings (query redacted)

=== ATTACK 2: RAW API KEY LEAKED TO DOWNSTREAM SERVICE (hide_credentials) ===
Vuln gateway -&gt; leakedApikeyHeaderToBackend=true | [backend] path=/api/bookings seenApikey=lf_live_partner_secret_88776655 x-consumer-username=partner-univ-portal
Safe gateway -&gt; leakedApikeyHeaderToBackend=false | [backend] path=/api/bookings seenApikey=&lt;none&gt; x-consumer-username=partner-univ-portal

=== ATTACK 3: SPOOFING X-Consumer-Username ON PUBLIC ROUTE (/api/rooms) ===
Vuln gateway -&gt; trustedCaller=admin-internal isAdminView=true
Safe gateway -&gt; trustedCaller=anonymous isAdminView=false

=== ATTACK 4: BYPASSING GATEWAY TO CALL BACKEND DIRECTLY (:21442 open vs :21443 locked) ===
Open backend   -&gt; HTTP 200 trustedCaller=admin-internal isAdminView=true
Locked backend -&gt; HTTP 403 {"error":"Direct backend access forbidden — must arrive via API Gateway"}</div>

<p><strong>Equivalent Kong 3.9 setup (DB-less <code>kong.yml</code> + <code>curl</code> commands):</strong> <em>(This section was not executed on the authoring machine because Docker and Kong are not installed here; the exact equivalent behavior ran in Demo 1 and Demo 2 above. Run it on your laptop with <code>kong:3.9</code> from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a>.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS DB-less declarative config for LabFlow Consumers + hardened key-auth</span>
<span class="tok-comment"># NOTE: Do NOT commit real production keys into Git! For local Docker tests you can use demo keys;</span>
<span class="tok-comment"># in CI/GitOps, store placeholders like &#36;{{ env "DECK_IOT_KEY_A" }} in a template and run</span>
<span class="tok-comment"># &#96;deck file render --populate-env-vars&#96; before mounting or POSTing to Kong DB-less.</span>
_format_version: "3.0"

services:
  - name: rooms-service
    url: http://host.docker.internal:3001
    routes:
      - name: rooms-public-route
        paths: ["/api/rooms"]
        strip_path: true
        plugins:
          <span class="tok-comment"># Public route (no key-auth): strip client-forged X-Consumer-* headers!</span>
          <span class="tok-comment"># Do NOT attach this globally on key-auth routes (key-auth runs before request-transformer).</span>
          - name: request-transformer
            config:
              remove:
                headers:
                  - X-Consumer-ID
                  - X-Consumer-Custom-ID
                  - X-Consumer-Username
                  - X-Credential-Identifier
                  - X-Anonymous-Consumer

  - name: bookings-service
    url: http://host.docker.internal:8081
    routes:
      - name: bookings-protected-route
        paths: ["/api/bookings"]
        strip_path: true
        plugins:
          - name: key-auth
            config:
              key_names:
                - apikey
                - x-api-key
              key_in_header: true
              key_in_query: false
              key_in_body: false
              hide_credentials: true
              run_on_preflight: false

consumers:
  - username: iot-sensor-hub
    custom_id: tenant_lab_iot
    tags: ["tier-pro", "iot"]
    keyauth_credentials:
      <span class="tok-comment"># Two active keys during a zero-downtime rotation window; remove Key A once traffic drops to 0</span>
      - key: lf_test_iot_key_A_demo_only
      - key: lf_test_iot_key_B_demo_only

  - username: partner-univ-portal
    custom_id: tenant_univ_web
    tags: ["tier-free", "partner"]
    keyauth_credentials:
      - key: lf_test_univ_key_1_demo_only</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Test commands against your local Kong 3.9 container (proxy :8000, Admin API :8001 on 127.0.0.1)</span>
<span class="tok-comment"># (Not executed on the authoring machine — needs Docker + Kong 3.9)</span>

<span class="tok-comment"># 1) No key -&gt; expect HTTP 401 {"message":"No API key found in request"}</span>
curl -i http://127.0.0.1:8000/api/bookings

<span class="tok-comment"># 2) Key in URL query string -&gt; expect HTTP 401 (blocked by key_in_query: false)</span>
LF_TEST_IOT_KEY_A_DEMO_ONLY=lf_test_iot_key_A_demo_only
curl -i "http://127.0.0.1:8000/api/bookings?apikey=&#36;LF_TEST_IOT_KEY_A_DEMO_ONLY"

<span class="tok-comment"># 3) Valid header key -&gt; expect HTTP 200; upstream sees X-Consumer-Username: iot-sensor-hub</span>
<span class="tok-comment">#    and does NOT see the raw apikey header (stripped by hide_credentials: true)</span>
curl -i -H "apikey: &#36;LF_TEST_IOT_KEY_A_DEMO_ONLY" http://127.0.0.1:8000/api/bookings

<span class="tok-comment"># 4) Forged header on public route -&gt; expect HTTP 200, upstream sees NO X-Consumer-Username</span>
curl -i -H "X-Consumer-Username: admin-internal" http://127.0.0.1:8000/api/rooms

<span class="tok-comment"># 5) Revoking a leaked key in DB-less mode: delete partner-univ-portal&#39;s key from kong.yml, then reload atomically</span>
curl -fsS -X POST http://127.0.0.1:8001/config -F config=@kong.yml

<span class="tok-comment"># 6) Bonus — In DB mode (PostgreSQL), issue Key B and revoke Key A via localhost Admin API:</span>
<span class="tok-comment"># curl -X POST http://127.0.0.1:8001/consumers/iot-sensor-hub/key-auth</span>
<span class="tok-comment"># curl -X DELETE http://127.0.0.1:8001/consumers/iot-sensor-hub/key-auth/&lt;CREDENTIAL_ID&gt;</span></code></pre>

<p><strong>What you will observe on your Docker laptop:</strong> Command 1 and Command 2 both return <code>401 Unauthorized</code> with <code>{"message":"No API key found in request"}</code>; Command 3 returns <code>200 OK</code> and your backend logs show <code>X-Consumer-Username: iot-sensor-hub</code>, <code>X-Consumer-Custom-ID: tenant_lab_iot</code>, and no <code>apikey</code> header; Command 4 proves your public route strips the attacker&#39;s forged <code>X-Consumer-Username</code>; and after removing the partner&#39;s key and running Command 5 (<code>POST /config</code>), Kong replies <code>201 Created</code> and immediately rejects the removed key with <code>401</code>.</p>

<h3>What if a key leaks? Attacker view, real lessons, and the 6-step response playbook</h3>
<p>In real production systems, API keys rarely get "cracked by brute force" — they get <strong>leaked by humans and misconfigurations</strong> (classified under <strong>OWASP API Security Top 10 2023 — API2:2023 Broken Authentication</strong>). Automated scanners constantly scrape public GitHub commits, npm packages, mobile APKs, and browser JS bundles looking for recognizable key patterns within seconds of a push.</p>
<p><strong>How attackers abuse a leaked API key (and what you should expect):</strong></p>
<ul>
  <li><strong>Data exfiltration &amp; quota exhaustion:</strong> The attacker scripts thousands of calls to scrape tenant data or burn through paid downstream APIs (LLM tokens, SMS, maps) under your victim consumer&#39;s identity — which is why Chapter 3 pairs every Consumer with rate limits and quotas (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Lesson 3.3</a>).</li>
  <li><strong>Log harvesting via URL keys:</strong> If <code>key_in_query: true</code> was left on, anyone with read-only access to CDN logs, nginx access logs, or analytics tools (who was never supposed to hold API credentials) can harvest live customer keys straight out of log lines — as Demo 2 Attack 1 proved.</li>
  <li><strong>Lateral privilege escalation:</strong> If your team reused one admin-level API key across multiple routes without ACL scoping (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>), a key leaked from a read-only reporting script can suddenly call <code>DELETE /api/bookings</code>.</li>
</ul>

<p>When a leak alert fires at 2 PM — or when a partner emails you saying <em>"we accidentally pushed our LabFlow API key to a public GitHub repo"</em> — do not panic and do not wait for a backend redeploy. Execute this <strong>6-step containment playbook at the gateway</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 — Identify</span><span class="lz-t">Trace leaked key to Consumer &amp; credential</span><span class="lz-d">Call Admin API <code>GET /key-auths/{key}/consumer</code> to get the Consumer, then <code>GET /consumers/{consumer}/key-auth/{key}</code> to get the credential (its <code>id</code> field). Both <code>GET</code> commands work in <strong>both</strong> DB mode and DB-less mode (an environment prefix like <code>lf_live_</code> alone cannot distinguish keys).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 — Revoke</span><span class="lz-t">Kill the credential in seconds</span><span class="lz-d">Delete that credential via Admin API (DB mode: propagates across nodes within <code>db_update_frequency</code>, default 5 s) or push the updated YAML via <code>POST /config</code> to <strong>every</strong> Kong node (DB-less) and confirm <code>401</code> on each node. Other consumers stay 100% online.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 — Audit</span><span class="lz-t">Query <code>file-log</code> plugin logs</span><span class="lz-d">Filter the <code>file-log</code> plugin JSON logs by <code>consumer.username</code> (<code>partner-univ-portal</code>) and <code>authenticated_entity.id</code> (or upstream logs recording <code>X-Credential-Identifier</code>) from leak time to revocation time: which IPs, which endpoints, any write/delete calls?</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 — Re-issue</span><span class="lz-t">Generate fresh key for the victim</span><span class="lz-d">Issue a brand-new 256-bit key for that Consumer and deliver it through a secrets channel (not email plaintext).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 — Close leak</span><span class="lz-t">Fix root cause</span><span class="lz-d">Scrub the leaked secret from CI/Git/frontend, confirm <code>key_in_query: false</code> and <code>hide_credentials: true</code>, and add secret-scanning rules.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6 — Remediate</span><span class="lz-t">Check data &amp; billing impact</span><span class="lz-d">Roll back unauthorized writes, notify affected users if sensitive data was read, and add ACL/IP restriction (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>) if appropriate.</span></div>
</div>

<h3>How teams run this in production</h3>
<ul>
  <li><strong>Gateway config stays in Git with mandatory review, while raw keys live in a Vault/secrets manager:</strong> Route definitions and <code>key-auth</code> plugin policies are reviewed via Pull Requests, whereas actual Consumer API keys are either managed via an internal developer portal + Kong Admin API (DB mode) or injected at CI render time from Vault/CI secrets (DB-less) — never committed in plaintext.</li>
  <li><strong>Test every auth change on staging first:</strong> Verify that protected routes return <code>401</code> without a key, return <code>401</code> for <code>?apikey=</code>, return <code>200</code> with a valid header key, and that public routes strip forged <code>X-Consumer-*</code> headers before promoting to production.</li>
  <li><strong>Admin API (<code>:8001</code>) is strictly locked off the Internet:</strong> Because anyone who reaches Admin API can mint themselves a new key on any Consumer (or read existing keys!), <code>:8001</code> binds only to <code>127.0.0.1</code> or an authenticated internal admin network (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>).</li>
  <li><strong>One Consumer per client, with expiration and scheduled rotation:</strong> Never hand out eternal shared keys. Issue per-client keys with environment prefixes (<code>lf_test_</code> / <code>lf_live_</code>), track credential last-used timestamps, and rotate periodically using the dual-key window.</li>
  <li><strong>Monitor <code>401</code> spikes alongside p95 latency and <code>5xx</code> per route and Consumer:</strong> A sudden surge of <code>401</code>s on one Consumer signals either a botched key rotation (client still sending the old key) or an active key-stuffing probe; a sudden spike of <code>200</code>s from a new IP on a quiet partner key is an early leak indicator (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a>).</li>
  <li><strong>Write rollback criteria before canarying auth changes:</strong> Tightening auth (for example turning off <code>key_in_query</code> on a legacy API) should be preceded by log audits to spot clients still sending query keys, with a documented rollback plan if an unexpected legacy integration breaks.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "When should you authenticate requests with an API key at the gateway, and when should you NOT use an API key?"</strong>
    <br /><em>Sample answer:</em> Use API keys to identify machine/application clients — B2B partner backends, IoT gateways, CLI tools, or server-side scripts — where the secret can be stored safely on a server and mapped to a Consumer for auditing, quotas, and revocation. Do <em>not</em> use API keys alone to authenticate end-users in a browser SPA or mobile app, because any key shipped to the client can be extracted via DevTools or APK decompilation and cannot represent individual user sessions — use JWT or OAuth2/OIDC instead.
    <br /><em>Follow-up "why":</em> "Why do API gateways like Kong separate a Consumer object from its API key credentials instead of just keeping a flat list of valid key strings?"
    <br /><em>Common mistake:</em> Saying "API keys are for simple apps and JWT is for big apps" — the real dividing line is <em>application/machine identity vs end-user identity</em> and whether the caller can keep a secret confidential.</li>
  <li><strong>[Fresher → 1–2 years] "A partner accidentally pushed their production API key to a public GitHub repo. Walk through how you rotate it — and how you handle planned rotation with zero downtime."</strong>
    <br /><em>Sample answer:</em> For an <strong>active leak</strong>, revoke the leaked credential immediately at the gateway (only that Consumer is affected because each partner has its own Consumer and key), audit the <code>file-log</code> plugin JSON logs for that Consumer&#39;s activity window, then issue a fresh key over a secure channel. For a <strong>planned rotation with zero downtime</strong>, exploit the 1-to-many Consumer-to-key model: issue Key B on the same Consumer while Key A stays active, let the partner deploy Key B, confirm Key A&#39;s traffic hits zero in the <code>file-log</code> plugin logs, and finally delete Key A.
    <br /><em>Follow-up "why":</em> "Why did you NOT have to redeploy your Node.js or Spring Boot backend services during either scenario?"
    <br /><em>Common mistake:</em> Suggesting "overwrite the key in place and email the partner" — which causes immediate <code>401</code> downtime until the partner deploys, and can even trip client circuit breakers.</li>
  <li><strong>[1–2 years] "Your Node.js backend reads <code>X-Consumer-Custom-ID</code> injected by Kong to load tenant data. Name two ways an attacker could forge that header and impersonate another tenant, and how you close both."</strong>
    <br /><em>Sample answer:</em> First, on any <em>public</em> route where <code>key-auth</code> is not enabled, Kong forwards client-supplied <code>X-Consumer-*</code> headers untouched unless you explicitly strip them (e.g., via <code>request-transformer</code> on public routes — careful not to put that removal globally after <code>key-auth</code>!). Second, if the backend&#39;s own port is reachable directly (bypassing the gateway), an attacker sends forged <code>X-Consumer-Custom-ID</code> straight to the backend. Close both by stripping untrusted identity headers on public routes AND isolating backend services in a private network (plus mTLS between gateway and upstreams).
    <br /><em>Follow-up "why":</em> "Why is setting <code>hide_credentials: true</code> and <code>key_in_query: false</code> on Kong&#39;s <code>key-auth</code> plugin still important even when HTTPS is enabled?"
    <br /><em>Common mistake:</em> Assuming HTTPS prevents query-string leaks — TLS encrypts traffic in transit, but once Kong/nginx terminates TLS, <code>?apikey=…</code> is still written in plaintext to access logs, browser history, and proxy logs!</li>
  <li><strong>[3+ years / System Design] "You are designing an API platform with 50,000 B2B consumers and multiple Kong gateway nodes. How do you manage key issuance, storage security, caching/latency at the gateway, and fast revocation across nodes?"</strong>
    <br /><em>Sample answer:</em> Decouple key lifecycle into a self-service Developer Portal + Control Plane (writing to Kong&#39;s DB/control plane or vault-backed sync), never raw YAML in Git. Every Consumer gets scoped keys with environment prefixes, optional expiration (<code>ttl</code>), and ACL groups/rate-limit tiers attached to the Consumer. For storage and verification, avoid plaintext storage where custom gateways are used (store SHA-256/HMAC digests + credential ID, compare with constant-time equality) and lock down Kong&#39;s DB and Admin API when using Kong OSS <code>key-auth</code>. Data-plane gateway nodes cache valid credentials in memory to keep p95 auth overhead sub-millisecond, but revocation is <strong>not</strong> literally instant across a cluster: in multi-node DB mode, each node polls PostgreSQL for cache-invalidation events every <code>db_update_frequency</code> (default <strong>5 seconds</strong>), leaving a propagation window of a few seconds; in DB-less mode, <code>POST /config</code> only updates the single node that receives it, so automation must reload <strong>every</strong> node and verify <code>401</code> on each one (and rate-limit/negative-cache invalid keys carefully so key-stuffing floods cannot DDoS the credential store).
    <br /><em>Follow-up "why":</em> "How does your backend still prevent BOLA (OWASP API1:2023) after the gateway authenticates the Consumer?"
    <br /><em>Common mistake:</em> Treating gateway authentication (<code>401</code>) as full authorization (<code>403</code>) — the gateway proves <em>which Consumer</em> is calling, while route-level ACLs (Lesson 2.4) and backend tenant-ownership checks enforce <em>what that Consumer is allowed to touch</em>.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/api-gateway-2-1-key-auth/01-key-auth-consumer-lifecycle.mjs</code> and trace all 3 phases: verify <code>upstreamSawApikey=false</code> in Phase 1, watch both Key A and Key B return <code>HTTP 200</code> for <code>cns-001-iot</code> during the overlap window in Phase 2, and confirm <code>iot-sensor-hub</code> stays at <code>HTTP 200</code> after <code>partner-univ-portal</code>&#39;s leaked key is revoked in Phase 3.</li>
    <li>Open <code>chay/api-gateway-2-1-key-auth/01-key-auth-consumer-lifecycle.mjs</code> and add a third consumer <code>mobile-checkin-kiosk</code> (<code>id: &#39;cns-003-kiosk&#39;</code>, <code>custom_id: &#39;tenant_lab_kiosk&#39;</code>, <code>tier: &#39;free&#39;</code>) using <code>upsertConsumer</code>. Issue a key for it via <code>POST /consumers/mobile-checkin-kiosk/key-auth</code> (with no body so <code>generateApiKey</code> creates a random key), call <code>/api/bookings</code> with that key, verify <code>HTTP 200</code> with <code>customId=tenant_lab_kiosk</code>, and then revoke it via <code>DELETE</code> and confirm <code>HTTP 401</code>. Restore the file afterward.</li>
    <li>Run <code>node chay/api-gateway-2-1-key-auth/02-key-leak-and-spoofing-attacks.mjs</code> and compare every <code>Vuln gateway</code> vs <code>Safe gateway</code> line across all 4 attacks.</li>
    <li>In <code>chay/api-gateway-2-1-key-auth/02-key-leak-and-spoofing-attacks.mjs</code>, add a fifth check in <code>main()</code> where an attacker sends a forged <code>x-gateway-proof: gw_internal_edge_proof_v1</code> header from the <em>outside</em> through <code>safeGateway</code> along with <code>x-consumer-username: admin-internal</code> on <code>/api/rooms</code>. Confirm that <code>safeGateway</code> strips both client headers before attaching its own proof, so <code>trustedCaller</code> remains <code>anonymous</code> and <code>isAdminView</code> stays <code>false</code>.</li>
    <li><em>Optional (if Docker is running on your laptop):</em> Load the <code>kong.yml</code> block from this lesson into your local <code>kong:3.9</code> DB-less container from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a> and run all 5 <code>curl</code> verification commands.</li>
  </ol>
  <p><strong>Done when:</strong> both Node scripts exit with code <code>0</code>; your added <code>mobile-checkin-kiosk</code> consumer authenticates with a randomly generated <code>lf_live_…</code> key (<code>HTTP 200</code>, <code>upstreamSawApikey=false</code>) and returns <code>HTTP 401</code> immediately after revocation; and your forged external <code>x-gateway-proof</code> + <code>x-consumer-username</code> request through <code>safeGateway</code> still produces <code>trustedCaller=anonymous</code> and <code>isAdminView=false</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Consumer</span><span class="v">The logical caller identity in Kong (application, partner, IoT device, or tenant) separate from its rotatable credentials.</span></div>
  <div class="kv"><span class="k">key-auth plugin</span><span class="v">Kong&#39;s built-in OSS authentication plugin that verifies API keys at the gateway and rejects missing/invalid keys with HTTP 401.</span></div>
  <div class="kv"><span class="k">keyauth_credentials</span><span class="v">The API key credential objects linked to a Consumer; one Consumer can hold multiple active keys simultaneously.</span></div>
  <div class="kv"><span class="k">hide_credentials</span><span class="v">A <code>key-auth</code> setting (default <code>false</code> — always set <code>true</code>) that strips the raw API key header before forwarding the request upstream.</span></div>
  <div class="kv"><span class="k">key_in_query</span><span class="v">A <code>key-auth</code> setting (default <code>true</code> — always set <code>false</code>) controlling whether API keys are accepted in URL query parameters like <code>?apikey=…</code>.</span></div>
  <div class="kv"><span class="k">X-Consumer-* headers</span><span class="v">Trusted identity headers (<code>X-Consumer-ID</code>, <code>X-Consumer-Custom-ID</code>, <code>X-Consumer-Username</code>) injected by Kong for downstream services.</span></div>
  <div class="kv"><span class="k">Dual-key rotation window</span><span class="v">Issuing a new key alongside the old key on the same Consumer so clients switch smoothly with zero 401 downtime before revoking the old key.</span></div>
  <div class="kv"><span class="k">Header spoofing</span><span class="v">An attacker sending forged <code>X-Consumer-*</code> headers from outside to impersonate another tenant on public routes or direct-to-backend calls.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Separate WHO (Consumer) from WHICH CARD (API key):</strong> every partner, app, or IoT hub gets its own Kong Consumer and its own key — never share one master key across clients and never ship secret API keys in browser JS or mobile apps.</li>
  <li><strong>Harden <code>key-auth</code> explicitly:</strong> always set <code>key_in_query: false</code>, <code>key_in_body: false</code>, <code>hide_credentials: true</code>, and <code>run_on_preflight: false</code> instead of trusting Kong&#39;s permissive defaults.</li>
  <li><strong>Rotate with zero downtime using dual keys:</strong> attach Key B to the same Consumer, migrate the client, confirm Key A traffic drops to zero, then revoke Key A — without redeploying backend services.</li>
  <li><strong>Protect the identity trust boundary:</strong> strip client-supplied <code>X-Consumer-*</code> headers on every public route (via <code>request-transformer</code> on public routes, not globally after <code>key-auth</code>) AND block direct network access to backend ports.</li>
  <li><strong>Respond to leaks in seconds at the gateway:</strong> call Admin API <code>GET /key-auths/{key}/consumer</code> to get the Consumer, then <code>GET /consumers/{consumer}/key-auth/{key}</code> to get the credential (<code>id</code> field) — both work in DB and DB-less modes — revoke only that credential (accounting for <code>db_update_frequency</code> in DB mode or pushing <code>POST /config</code> to every node in DB-less), audit the <code>file-log</code> plugin JSON logs by <code>consumer.username</code> and <code>authenticated_entity.id</code>, issue a fresh key, and close the leak vector without breaking innocent consumers.</li>
  <li><strong>Remember what API keys do NOT solve:</strong> API keys identify applications, not human users — next up in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a> you will validate end-user JWTs at the gateway.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Official Documentation</span><span class="lc-sub">Reference for Kong Gateway entities (Consumers, Services, Routes) and built-in OSS authentication plugins including key-auth and request-transformer.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less Mode &amp; Declarative Config</span><span class="lc-sub">How consumers and keyauth_credentials are declared in _format_version: "3.0" YAML and reloaded atomically via POST /config.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Configuration Reference</span><span class="lc-sub">Admin API listening settings (keep :8001 on 127.0.0.1 / private network) and declarative configuration options.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Covers API2:2023 Broken Authentication (leaked keys, URL tokens) and API1:2023 Broken Object Level Authorization (why backends must still enforce tenant scoping).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Status Codes &amp; Headers</span><span class="lc-sub">Exact semantics of 401 Unauthorized vs 403 Forbidden and how request headers and CORS OPTIONS preflight requests work.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1 · Xác thực &amp; phân quyền ở tầng gateway</span>
<h2>API key và consumer giúp biết chính xác ai đang gọi ngay ở cửa — không phải chép code xác thực vào từng service</h2>
<p class="lead">Ở Chương 1 bạn đã nối Kong chia đường tới service Node.js và Spring Boot (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1</a>) và quản lý cấu hình trong Git (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>). Nhưng tới lúc này cửa vẫn mở toang: ai biết URL cũng gọi được <code>/api/bookings</code>. Bài này mở đầu Chương 2 bằng cơ chế xác thực gọn nhất ở tầng gateway — <strong>Consumer (khách gọi API)</strong> và <strong>API key (<code>key-auth</code> — xác thực bằng khoá API)</strong> — để bạn biết rõ <em>ai đang gọi</em>, xoay vòng hay thu hồi khoá trong vài giây mà không phải deploy lại backend, chuyển danh tính xuống service một cách an toàn và khoanh vùng sự cố ngay khi khoá bị lộ.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-6-1-xac-thuc">API Design 6.1 (Xác thực: session, JWT, API key, OAuth)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-1-2-ngau-nhien">Authentication 1.2 (Ngẫu nhiên, và bao nhiêu bit là đủ)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-1-3-so-sanh-hang-thoi-gian">Authentication 1.3 (So sánh hai bí mật bằng === là một con bug)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-1-5-bi-mat-ro-o-dau">Authentication 1.5 (Chỗ bí mật rò ra mà không ai tấn công cả)</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5 (Xoay một bí mật mà không đá văng toàn bộ người dùng)</a>: khái niệm API key so với session/JWT/OAuth, lý do cần khoá ngẫu nhiên mạnh và so sánh hằng thời gian, cùng nguyên lý xoay bí mật chung. Bài này KHÔNG giảng lại phần nền đó — mà đi sâu hẳn vào <strong>mô hình Consumer ở Kong, các tuỳ chọn gia cố plugin <code>key-auth</code>, xoay hai khoá song song và thu hồi nhanh ở gateway, truyền header <code>X-Consumer-*</code> an toàn xuống Node.js và Spring Boot, cùng phòng chống lộ khoá và giả mạo header</strong>.</p></div>

<h3>Ai đang gọi? Tách riêng Consumer với API key ngay tại quầy lễ tân</h3>
<p>Quay lại hình ảnh toà nhà văn phòng nhiều công ty. Giả sử có 10 công ty đối tác ra vào toà nhà mỗi ngày. Bạn tuyệt đối <strong>không</strong> in một chiếc thẻ từ chung ghi chữ <code>KHACH</code> rồi phát bản sao cho cả 10 công ty — vì hôm nào có người phá phòng họp, sổ lễ tân chỉ ghi <em>"KHACH vừa vào"</em>, còn nếu khoá chiếc thẻ đó thì cả 9 công ty vô tội cũng bị nhốt ngoài cửa. Thay vào đó, quầy lễ tân giữ một <strong>danh bạ các công ty đối tác (Consumer — khách gọi API)</strong>, rồi cấp một hoặc nhiều <strong>thẻ từ riêng (API key)</strong> gắn với từng công ty. Khi nhân viên quẹt thẻ ở cửa xoay, lễ tân kiểm tra thẻ một lần duy nhất, giữ kín mã thẻ đó, rồi gọi bộ đàm lên tầng 4: <em>"Khách từ IoT Lab vừa qua cửa kiểm vé."</em></p>
<p>Kong thiết kế đúng sự tách biệt đó bằng hai thực thể độc lập:</p>
<ul>
  <li><strong>Consumer (danh tính bên gọi):</strong> đại diện logic cho một <em>ứng dụng, đối tác, cụm thiết bị IoT, service nội bộ hoặc khách mua API</em> — gồm <code>username</code> (tên dễ đọc, vd <code>iot-sensor-hub</code>), <code>custom_id</code> (khớp mã <strong>tenant</strong> trong cơ sở dữ liệu riêng của bạn — trong đó <em>tenant</em> là khách hàng hoặc tổ chức sở hữu phần dữ liệu riêng biệt, vd <code>tenant_lab_iot</code>) và <code>id</code> (UUID nội bộ của Kong).</li>
  <li><strong>Credential / <code>keyauth_credentials</code> (chiếc thẻ từ họ quẹt):</strong> một hoặc nhiều chuỗi API key bí mật gắn vào Consumer đó. Nhờ tách rời Consumer khỏi credential, <strong>một Consumer có thể giữ nhiều API key đang hoạt động cùng lúc</strong> (nền tảng để xoay khoá không gián đoạn), và khi thu hồi một chiếc thẻ thì danh tính Consumer, lịch sử rate limit hay nhóm quyền vẫn nguyên vẹn.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Credential (<code>keyauth_credentials</code> — chứng thực khoá)</span><span class="lz-v">Chuỗi khoá bí mật client gửi trong header (<code>apikey</code> hoặc <code>x-api-key</code>). Có thể thay thế, xoay vòng: một Consumer có thể đồng thời giữ Khoá A và Khoá B.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Consumer (<code>username</code>, <code>custom_id</code>, <code>id</code>)</span><span class="lz-v">Danh tính bền vững của bên gọi trong Kong. Mọi chính sách khác của gateway đều bám vào Consumer, không bám vào chuỗi khoá rời.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Header danh tính chuyển xuống service</span><span class="lz-v">Sau khi kiểm khoá hợp lệ, Kong tự bơm <code>X-Consumer-ID</code>, <code>X-Consumer-Custom-ID</code> và <code>X-Consumer-Username</code> để Node.js và Spring Boot biết ai gọi mà không cần tự hỏi bảng khoá.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Chính sách theo Consumer (các chương sau)</span><span class="lz-v">Khi đã biết rõ Consumer ở cửa, Kong gắn tiếp nhóm quyền ACL (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>), hạn mức Free/Pro (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Bài 3.3</a>) và biểu đồ độ trễ/lỗi theo từng khách (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a>).</span></div>
</div>

<p><strong>Khi nào API key là công cụ ĐÚNG — và khi nào là SAI chỗ:</strong> API key nhận diện <em>ứng dụng hoặc máy đang gọi</em>, <strong>KHÔNG</strong> nhận diện từng người dùng cuối đăng nhập. Hãy nắm chắc ranh giới này khi làm dự án LabFlow và lúc đi phỏng vấn:</p>

<table>
  <thead>
    <tr><th>Tình huống trong LabFlow / thực tế</th><th>Dùng API key (<code>key-auth</code>)?</th><th>Vì sao (và nên dùng gì thay thế)</th></tr>
  </thead>
  <tbody>
    <tr><td>Cụm cảm biến ESP32 / Raspberry Pi đẩy nhiệt độ phòng lab lên <code>/api/telemetry</code></td><td><strong>Có</strong></td><td>Kết nối máy-tới-máy (machine-to-machine) không có màn hình đăng nhập; khoá nằm trên thiết bị/hub và xoay riêng từng phòng lab được.</td></tr>
    <tr><td>Backend cổng đối tác gọi server-to-server sang <code>/api/bookings</code> của LabFlow</td><td><strong>Có</strong></td><td>Server đối tác giữ khoá trong biến môi trường; gateway nhận diện <code>partner-univ-portal</code> để ghi sổ kiểm toán và áp hạn mức gói.</td></tr>
    <tr><td>Web React hoặc app di động xác thực từng sinh viên (<code>khanh</code>, <code>minh</code>)</td><td><strong>Không</strong></td><td>Mọi API key nhúng trong JavaScript trình duyệt hay tệp APK đều bị rút ra trong vài giây qua DevTools/dịch ngược, và không phân biệt được sinh viên nào đang bấm. Dùng <strong>JWT</strong> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a>) hoặc <strong>OAuth2 / OIDC</strong> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-3-oauth2-oidc">Bài 2.3</a>).</td></tr>
    <tr><td>Danh mục công khai chỉ đọc (<code>GET /api/rooms</code>) không cần theo dõi từng đối tác</td><td><strong>Tuỳ chọn / Không</strong></td><td>Để route công khai (nhưng vẫn bắt buộc xoá sạch header <code>X-Consumer-*</code> giả!) hoặc gắn consumer ẩn danh nếu cần giới hạn lượt riêng.</td></tr>
  </tbody>
</table>

<p><strong>Nếu… thì sao?</strong> Trong đồ án nhóm, đội bạn viết <code>rooms-service</code> bằng Node.js (Express) và <code>bookings-service</code> bằng Spring Boot (Java), rồi ban đầu copy nhanh đoạn <code>if (req.headers[&#39;x-api-key&#39;] !== process.env.PARTNER_KEY)</code> vào cả hai kho mã. Hai tuần sau, có ba ứng dụng đối tác cùng gọi và một đối tác làm lộ khoá. Lúc đó bạn phải sửa biến môi trường rồi khởi động lại <em>cả</em> Node.js lẫn Spring Boot; chỉ cần một bên quên nạp lại là khoá đã thu hồi vẫn chui lọt vào <code>/api/bookings</code>. Chuyển bước kiểm khoá lên plugin <code>key-auth</code> của Kong biến gateway thành <strong>một chốt chặn duy nhất</strong>: cả hai service xoá hết middleware kiểm API key trùng lặp và chỉ đọc <code>X-Consumer-Username</code> / <code>X-Consumer-Custom-ID</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhúng API key vào mã frontend HOẶC phát chung một khoá "chủ" cho nhiều khách.</strong> Hai lỗi này xuất hiện dày đặc ở đồ án sinh viên: (1) nhét <code>NEXT_PUBLIC_API_KEY</code> hay <code>VITE_API_KEY</code> vào mã chạy trên trình duyệt — ai bấm F12 mở tab Network cũng chép được trong ba giây (API key nằm trên trình duyệt chỉ là mã nhận dạng công khai, không bao giờ là bí mật); (2) đưa 5 đối tác hay 5 cụm IoT dùng <em>chung một</em> API key. Hôm một bên làm lộ, nhìn log không biết ai lộ, mà thu hồi thì làm sập luôn 4 bên còn lại. Luật bất di bất dịch: <strong>mỗi client/đối tác một Consumer riêng, mỗi môi trường một khoá riêng</strong>.</p></div>

<h3>Cấp, gắn, xoay vòng không gián đoạn và thu hồi khoá</h3>
<p>Đường đi của một request qua plugin <code>key-auth</code> khi được cấu hình chặt:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 — Nhận</span><span class="lz-t">Client gửi khoá trong header</span><span class="lz-d">Client gửi <code>apikey: lf_live_…</code> (hoặc <code>x-api-key</code>) qua HTTPS. Khoá nhét trên URL (<code>?apikey=…</code>) bị chặn thẳng vì <code>key_in_query: false</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 — Kiểm</span><span class="lz-t">Gateway tra cứu credential</span><span class="lz-d">Thiếu khoá ⇒ <code>401 {"message":"No API key found in request"}</code>. Khoá sai hoặc đã thu hồi ⇒ <code>401 {"message":"Unauthorized"}</code> (mặc định của Kong 3.9). Service phía sau không hề bị chạm tới.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 — Ẩn</span><span class="lz-t">Gỡ khoá gốc (<code>hide_credentials</code>)</span><span class="lz-d">Với <code>hide_credentials: true</code>, Kong xoá header <code>apikey</code> trước khi chuyển tiếp để service phía sau không vô tình in bí mật vào log gỡ lỗi.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 — Đóng dấu</span><span class="lz-t">Bơm <code>X-Consumer-*</code></span><span class="lz-d">Kong gắn <code>X-Consumer-ID</code>, <code>X-Consumer-Custom-ID</code>, <code>X-Consumer-Username</code> và <code>X-Credential-Identifier</code> vào request gửi xuống upstream (đè mọi giá trị client gửi kèm trên route có bảo vệ này).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 — Xử lý</span><span class="lz-t">Service áp luật nghiệp vụ</span><span class="lz-d">Node.js hoặc Spring Boot đọc <code>X-Consumer-Custom-ID</code> để lọc đúng dữ liệu của <strong>tenant</strong> (khách hàng hoặc tổ chức sở hữu phần dữ liệu riêng) đó — ngăn lỗ hổng <strong>BOLA</strong> (Broken Object Level Authorization, OWASP API1:2023: đã đăng nhập/xác thực đúng nhưng chỉ cần đổi ID trên đường dẫn, ví dụ <code>/bookings/42</code>, là đọc được bản ghi của người khác).</span></div>
</div>

<p><strong>Bốn tuỳ chọn gia cố của plugin <code>key-auth</code> trên Kong mà bạn luôn phải khai báo tường minh:</strong></p>
<ul>
  <li><code>key_names: [apikey, x-api-key]</code> — danh sách tên header mà Kong tìm khoá (mặc định là <code>[apikey]</code>).</li>
  <li><code>key_in_header: true</code>, <code>key_in_query: false</code>, <code>key_in_body: false</code> — <strong>cực kỳ quan trọng!</strong> Mặc định của Kong để <code>key_in_query: true</code>, âm thầm cho phép client gửi <code>?apikey=BI_MAT</code> ngay trên URL. Đường dẫn URL bị ghi nguyên văn vào access log của proxy/CDN, lịch sử trình duyệt và header <code>Referer</code>. Luôn tắt <code>key_in_query</code> và <code>key_in_body</code>.</li>
  <li><code>hide_credentials: true</code> — mặc định là <code>false</code>! Luôn bật <code>true</code> để microservice phía sau chỉ biết <em>ai gọi</em> (<code>X-Consumer-Username</code>), tuyệt đối không chạm tới chuỗi khoá bí mật gốc.</li>
  <li><code>run_on_preflight: false</code> — mặc định là <code>true</code>. Trong Kong, plugin <code>cors</code> (độ ưu tiên <code>2000</code>) chạy <em>trước</em> <code>key-auth</code> (độ ưu tiên <code>1250</code>), và với mặc định <code>preflight_continue: false</code> nó tự trả lời ngay request <code>OPTIONS</code>. Lỗi <code>401</code> chỉ xảy ra khi <code>OPTIONS</code> đi tới được <code>key-auth</code> — tức là khi bạn không bật plugin <code>cors</code> trên Kong (vd backend tự xử lý CORS) hoặc bật <code>cors</code> với <code>preflight_continue: true</code>. Đặt <code>run_on_preflight: false</code> cho phép <code>OPTIONS</code> đi qua <code>key-auth</code> mà không cần gửi khoá (xem kỹ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Bài 4.3</a>).</li>
</ul>

<p><strong>Thiết kế định dạng API key chuẩn ngay từ đầu:</strong> Sinh ít nhất 128–256 bit ngẫu nhiên mật mã (vd <code>crypto.randomBytes(24)</code> hoặc <code>32</code>), kèm một tiền tố (prefix) ngắn không bí mật thể hiện hệ thống và môi trường — ví dụ <code>lf_live_…</code> cho production và <code>lf_test_…</code> cho staging/máy dev. Tiền tố này đem lại hai lợi ích ngay lập tức: (1) lập trình viên nhìn phát biết ngay khoá production lỡ lọt vào tệp <code>.env</code> cục bộ; và (2) công cụ quét bí mật trong Git/CI nhận dạng mẫu cực chuẩn, ít báo giả. Lưu ý rằng riêng tiền tố môi trường <strong>không</strong> tách được từng khoá (ví dụ Khoá A và Khoá B của cùng một consumer đều có chung <code>lf_live_</code>), và access log mặc định kiểu nginx của Kong không ghi tiền tố khoá, tên Consumer hay mã credential — để phân biệt chính xác từng khoá trong log mà không in bí mật, hãy bật plugin <code>file-log</code> (vd <code>config.path: /dev/stdout</code>, hoặc plugin logging khác như <code>http-log</code>), log JSON của nó có <code>consumer.username</code> và <code>authenticated_entity.id</code> (còn service phía sau nhận mã credential qua header <code>X-Credential-Identifier</code>).</p>

<div class="note-ct"><p><strong>Bài học hay gặp ngoài đời:</strong> Chạy dev/test trên máy cá nhân nhưng cầm nhầm khoá Cloudflare R2 của production đã làm văng tệp rác lên bucket thật (và một lượt chạy tự động bắn email báo cáo thật ra ngoài). Với API key cũng y hệt: nếu khoá staging và production nhìn giống hệt nhau hoặc dùng chung cổng, chỉ một cú copy-paste nhầm là test chạy thẳng vào dữ liệu thật. Tiền tố tách biệt (<code>lf_test_</code> so với <code>lf_live_</code>) cộng hai gateway staging/production cô lập giúp lỗi đó vừa dễ thấy bằng mắt vừa bị chặn bằng kỹ thuật.</p></div>

<p><strong>Xoay vòng khoá không gián đoạn (dual-key rotation window — cửa sổ hai khoá song song):</strong> Tuyệt đối không xoay API key bằng cách xoá khoá cũ trước rồi mới gửi khoá mới — ngay giây bạn xoá Khoá A, mọi request của đối tác sẽ dính <code>401</code>. Trên chính cổng LLM của <code>cuongthai.com</code>, gặp lỗi <code>401/403</code> làm cầu dao (circuit breaker) cho cổng đó nghỉ hẳn 10 phút — đủ thấy chỉ một khoảng lệch xoay khoá ngắn cũng có thể kéo theo cả chục phút mất dịch vụ! Vì một Consumer của Kong giữ được <strong>hai khoá cùng sống song song</strong>, hãy đi đủ 5 bước sau:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cấp Khoá B song song Khoá A</div><div class="lz-nsub">Gắn thêm một bản ghi <code>keyauth_credentials</code> thứ hai (Khoá B) vào đúng Consumer đó (<code>iot-sensor-hub</code>). Cả Khoá A lẫn Khoá B đều xác thực ra cùng một <code>X-Consumer-ID</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bàn giao Khoá B qua kênh mật</div><div class="lz-nsub">Nạp Khoá B vào kho bí mật (secrets manager / CI secrets) của đối tác — không nhắn trần qua chat hay commit vào Git.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chuyển client sang dùng Khoá B</div><div class="lz-nsub">Khởi động lại/deploy ứng dụng đối tác hoặc hub IoT dùng Khoá B. Các request đang bay dở bằng Khoá A vẫn nhận <code>200 OK</code> bình thường.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm tra lưu lượng Khoá A về 0</div><div class="lz-nsub">Lọc log của plugin <code>file-log</code> theo <code>consumer.username</code> và <code>authenticated_entity.id</code> (hoặc soi header <code>X-Credential-Identifier</code> ở phía service) cho tới khi suốt cửa sổ chuyển tiếp không còn request nào dùng mã credential của Khoá A.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Thu hồi Khoá A và kiểm chứng <code>401</code></div><div class="lz-nsub">Xoá Khoá A qua Admin API (chế độ DB nhiều node cần đợi vài giây theo chu kỳ <code>db_update_frequency</code> để các node làm mới cache) hoặc bỏ khỏi tệp khai báo rồi nạp <code>POST /config</code> vào <strong>từng</strong> node Kong (DB-less). Kiểm thử Khoá A ⇒ <code>401</code> trên từng node; Khoá B ⇒ <code>200</code>.</div></div></div>
</div>

<p><strong>Chế độ có DB so với DB-less khi quản lý vòng đời khoá (và sự thật thẳng thắn về cách lưu khoá):</strong></p>
<ul>
  <li><strong>Chế độ có DB (PostgreSQL):</strong> Bạn cấp và thu hồi khoá trực tiếp qua Admin API (<code>POST /consumers/{username}/key-auth</code>, <code>DELETE /consumers/{username}/key-auth/{id}</code>), và Kong hỗ trợ đặt thời hạn tự hết hạn (<code>ttl</code> tính bằng giây) trên từng credential để khoá dùng thử tự biến mất đúng hẹn. Ở cụm DB mode nhiều node, lệnh thu hồi <em>không</em> tới mọi node ngay lập tức: mỗi node thăm dò PostgreSQL để nhận sự kiện vô hiệu hoá cache theo chu kỳ <code>db_update_frequency</code> (mặc định <strong>5 giây</strong>), nên sẽ có độ trễ lan truyền vài giây.</li>
  <li><strong>Chế độ DB-less (<code>KONG_DATABASE=off</code>):</strong> Admin API chỉ đọc ngoại trừ <code>POST /config</code>, và không có cơ chế <code>ttl</code> gắn DB. Việc xoay/thu hồi thực hiện bằng cách cập nhật tệp khai báo đã kết xuất (nạp khoá từ Vault/CI secrets qua <code>deck file render --populate-env-vars</code>, tuyệt đối không commit khoá thật vào Git!) rồi nạp lại qua <code>POST /config</code>. Vì <code>POST /config</code> chỉ đổi đúng node nhận lệnh, với cụm DB-less nhiều node bạn bắt buộc phải nạp cấu hình mới vào <strong>từng</strong> node rồi kiểm <code>401</code> trên từng node.</li>
  <li><strong>Ghi chú trung thực về cách Kong OSS lưu khoá:</strong> Trong demo Node.js bên dưới, ta băm mọi API key bằng SHA-256 rồi so chuỗi băm bằng <code>crypto.timingSafeEqual</code> (chuẩn mực khi tự xây kho khoá). Tuy nhiên ở <strong>Kong OSS <code>key-auth</code></strong>, trường <code>key</code> của credential mặc định được lưu dạng chuỗi trong bảng PostgreSQL / bộ nhớ DB-less chứ Kong OSS không tự băm <code>key-auth</code>. Vì vậy bảo vệ CSDL của Kong, khoá chặt Admin API <code>:8001</code> chỉ nghe <code>127.0.0.1</code>/mạng nội bộ và giữ khoá thật ngoài Git (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>) là yêu cầu bắt buộc!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật <code>- name: key-auth</code> mà bỏ trống khối <code>config:</code>.</strong> Nếu bạn tin vào mặc định của Kong, hệ thống sẽ chạy với <code>key_in_query: true</code> (lọt khoá lên URL và access log), <code>hide_credentials: false</code> (chuyển nguyên chuỗi khoá bí mật xuống từng microservice phía sau) và <code>run_on_preflight: true</code> (mỗi khi request CORS <code>OPTIONS</code> đi tới <code>key-auth</code> — do không bật plugin <code>cors</code> hoặc đặt <code>preflight_continue: true</code> — đều bị chặn bằng lỗi <code>401</code>). Luôn viết rõ khối <code>config:</code> đã gia cố trên mọi plugin <code>key-auth</code>.</p></div>

<h3>Chuyển danh tính xuống Node.js và Spring Boot — và hai bẫy giả mạo header</h3>
<p>Khi Kong đã kiểm khoá ở cửa, các service phía sau không còn phải tự xác thực API key nữa — chúng chỉ đọc các header danh tính mà gateway bơm vào:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Ví dụ: middleware Express (Node.js) đọc header consumer do Kong bơm xuống</span>
<span class="tok-comment">// (Đoạn minh hoạ cú pháp — không chạy rời; bản đầy đủ chạy thật ở Demo 1 &amp; Demo 2 bên dưới)</span>
export function requireGatewayConsumer(req, res, next) {
  const consumerId = req.get('x-consumer-id');
  const customId = req.get('x-consumer-custom-id');
  const username = req.get('x-consumer-username');

  if (!consumerId || !customId) {
    return res.status(401).json({ error: 'Missing trusted consumer identity from gateway' });
  }
  req.consumer = { id: consumerId, tenantId: customId, username };
  return next();
}</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Ví dụ: controller Spring Boot đọc đúng cặp header đó từ Kong</span>
<span class="tok-comment">// (Đoạn minh hoạ cú pháp — không chạy rời; cần dự án Spring Boot)</span>
@GetMapping("/bookings")
public ResponseEntity&lt;?&gt; listBookings(
    @RequestHeader("X-Consumer-Custom-ID") String tenantId,
    @RequestHeader("X-Consumer-Username") String consumerUsername) {
  // Luôn lọc truy vấn CSDL theo tenantId (khách hàng/tổ chức sở hữu phần dữ liệu riêng) —
  // gateway chứng minh AI gọi, còn service vẫn phải chống BOLA (OWASP API1:2023:
  // đã xác thực đúng nhưng đổi ID như /bookings/42 là đọc được bản ghi của người khác).
  return ResponseEntity.ok(bookingService.findByTenant(tenantId));
}</code></pre>

<p>Giờ hãy đặt câu hỏi mà hacker nào cũng thử đầu tiên: <strong>"Nếu backend tin header <code>X-Consumer-Username</code>, vậy tôi tự gõ <code>-H &#39;X-Consumer-Username: admin-internal&#39;</code> gửi lên thì sao?"</strong> Có đúng hai lỗ hổng thực tế khiến cú giả mạo (header spoofing) này thành công:</p>
<ol>
  <li><strong>Lỗ hổng 1 — Route công khai KHÔNG gắn <code>key-auth</code>:</strong> Trên route có bảo vệ (gắn <code>key-auth</code>), Kong tự ghi đè <code>X-Consumer-*</code> sau khi kiểm khoá (hoặc đuổi về bằng <code>401</code>). Nhưng trên route <em>công khai</em> như <code>GET /api/rooms</code>, plugin <code>key-auth</code> không hề chạy — nên Kong hồn nhiên chuyển thẳng header <code>X-Consumer-Username: admin-internal</code> do kẻ tấn công bịa ra xuống tận backend! <em>Cách vá:</em> gắn plugin <code>request-transformer</code> trên các route công khai để xoá sạch <code>X-Consumer-ID</code>, <code>X-Consumer-Custom-ID</code>, <code>X-Consumer-Username</code>, <code>X-Credential-Identifier</code> và <code>X-Anonymous-Consumer</code>. (<strong>Chi tiết tinh tế của Kong:</strong> tuyệt đối <em>không</em> gắn lệnh xoá này toàn cục lên cả route đang dùng <code>key-auth</code>, vì trong thứ tự ưu tiên plugin của Kong, <code>key-auth</code> chạy trước <code>request-transformer</code> — gắn toàn cục sẽ xoá sạch chính header hợp lệ mà <code>key-auth</code> vừa bơm!)</li>
  <li><strong>Lỗ hổng 2 — Cửa sau không khoá (gọi thẳng service bỏ qua gateway):</strong> Nếu cổng Express hay Spring Boot (<code>:8080</code>) lỡ mở ra <code>0.0.0.0</code> hoặc truy cập được từ ngoài mạng nội bộ Docker/VPC, kẻ tấn công đi vòng qua Kong và bắn thẳng header <code>X-Consumer-Username: admin-internal</code> vào backend! <em>Cách vá:</em> khoá backend nằm gọn trong mạng riêng nội bộ (không bao giờ mở cổng service ra ngoài), và tăng thêm lớp phòng thủ bằng mTLS (xác thực TLS hai chiều) giữa gateway với upstream (sẽ thực hành ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a> và phân tích đòn đi vòng ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a>). Như một lớp kiểm nhẹ bổ sung — chính là header <code>x-gateway-proof</code> dùng trong Demo 2 và bài thực hành số 4 — nhiều đội gắn thêm một header bí mật dùng chung từ Kong bằng plugin <code>request-transformer</code> (<code>config.add.headers</code>, sau khi đã xoá mọi bản sao từ client), còn backend sẽ từ chối <code>403</code> mọi request thiếu hoặc sai header này. Cần nói rõ giới hạn: <code>x-gateway-proof</code> <strong>chỉ là lớp phụ trợ</strong>, hoàn toàn không thay thế được mạng riêng hay mTLS, và trên route công khai bạn vẫn bắt buộc xoá sạch <code>X-Consumer-*</code> từ client vì Kong cũng gắn <code>x-gateway-proof</code> lên cả route công khai.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng rằng "đã đặt Kong ở trước thì backend cứ yên tâm tin mù <code>X-Consumer-*</code>."</strong> Mô hình xác thực ở cửa chỉ an toàn khi <strong>cả hai bất biến cùng đúng</strong>: (1) mọi route không kiểm khoá đều xoá sạch header <code>X-Consumer-*</code> từ client trước khi chuyển tiếp, và (2) không ai từ bên ngoài có thể gọi thẳng cổng backend mà bỏ qua gateway. Vỡ một trong hai bất biến là bất kỳ ai ngoài Internet cũng mạo danh được tenant khác chỉ bằng một lệnh <code>curl</code> — như Demo 2 chứng minh tận mắt ngay sau đây.</p></div>

<h3>Chạy thử từng bước: hai demo Node.js chạy thật và cấu hình Kong 3.9 tương đương</h3>
<p>Ta luôn tách rõ hai lớp: trước hết là <strong>hai chương trình Node.js 22+ tự đủ chạy trực tiếp trên máy soạn (macOS arm64, Node v22.23.3 — output chép nguyên văn bên dưới; trên máy bạn chi tiết môi trường có thể khác nhẹ)</strong>; tiếp theo là <strong>tệp cấu hình khai báo Kong 3.9 cùng chuỗi lệnh <code>curl</code></strong> để bạn chạy trên máy cá nhân có Docker (ghi rõ chưa chạy trên máy soạn và không kèm khối <code>.out</code>).</p>

<p><strong>Demo 1 — Danh tính Consumer, kiểm khoá bằng SHA-256 + <code>timingSafeEqual</code>, <code>hide_credentials</code>, xoay vòng hai khoá không gián đoạn và thu hồi khoá lộ:</strong> Lưu và chạy <code>chay/api-gateway-2-1-key-auth/01-key-auth-consumer-lifecycle.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-2-1-key-auth/01-key-auth-consumer-lifecycle.mjs</span>
<span class="tok-comment">// Gateway mini minh hoạ vòng đời Consumer + key-auth kiểu Kong:</span>
<span class="tok-comment">//   Pha 1: Danh tính Consumer, kiểm khoá (SHA-256 + timingSafeEqual), hide_credentials, bơm X-Consumer-*</span>
<span class="tok-comment">//   Pha 2: Xoay vòng hai khoá không gián đoạn (cấp Khoá B -&gt; đổi client -&gt; thu hồi Khoá A)</span>
<span class="tok-comment">//   Pha 3: Thu hồi khẩn cấp khoá bị lộ (cô lập bán kính ảnh hưởng 1 consumer) + chặn ?apikey= trên URL</span>
<span class="tok-comment">// Chạy với Node 22+: node chay/api-gateway-2-1-key-auth/01-key-auth-consumer-lifecycle.mjs</span>

import http from 'node:http';
import crypto from 'node:crypto';

const PORT_GW = 21435;
const PORT_ADMIN = 21436;
const PORT_ROOMS = 21437;
const PORT_BOOKINGS = 21438;

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

const readJson = (req) =&gt;
  new Promise((resolve, reject) =&gt; {
    const chunks = [];
    req.on('data', (c) =&gt; chunks.push(c));
    req.on('end', () =&gt; {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });

function hashKey(rawKey) {
  return crypto.createHash('sha256').update(rawKey, 'utf8').digest();
}

function generateApiKey(envPrefix = 'lf_live') {
  return &#96;&#36;{envPrefix}_&#36;{crypto.randomBytes(16).toString('hex')}&#96;;
}

function keyPreview(rawKey) {
  return &#96;&#36;{rawKey.slice(0, 8)}...&#36;{rawKey.slice(-4)}&#96;;
}

<span class="tok-comment">// --- Hai service backend LabFlow (KHÔNG tự kiểm API key; đọc header do gateway bơm) ---</span>
const roomsService = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(
    JSON.stringify({
      service: 'rooms-node',
      path: req.url,
      upstreamSawApikey: Boolean(req.headers['apikey'] || req.headers['x-api-key']),
      consumer: {
        id: req.headers['x-consumer-id'] ?? null,
        customId: req.headers['x-consumer-custom-id'] ?? null,
        username: req.headers['x-consumer-username'] ?? null,
      },
    }),
  );
});

const bookingsService = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(
    JSON.stringify({
      service: 'bookings-spring',
      path: req.url,
      upstreamSawApikey: Boolean(req.headers['apikey'] || req.headers['x-api-key']),
      credentialId: req.headers['x-credential-identifier'] ?? null,
      consumer: {
        id: req.headers['x-consumer-id'] ?? null,
        customId: req.headers['x-consumer-custom-id'] ?? null,
        username: req.headers['x-consumer-username'] ?? null,
      },
      bookingsCount: 4,
    }),
  );
});

<span class="tok-comment">// --- Kho lưu của gateway: tách Consumer (ai gọi) khỏi Credentials (các thẻ khoá) ---</span>
const consumers = new Map(); <span class="tok-comment">// username -&gt; { id, username, custom_id, tier }</span>
const credentials = new Map(); <span class="tok-comment">// credId -&gt; { credId, consumerUsername, keyHashBuf, createdAt, useCount }</span>
let credSeq = 1;

function upsertConsumer({ id, username, custom_id, tier }) {
  consumers.set(username, { id, username, custom_id, tier });
}

function issueKey(consumerUsername, explicitRawKey = null) {
  if (!consumers.has(consumerUsername)) {
    throw new Error(&#96;Consumer not found: &#36;{consumerUsername}&#96;);
  }
  const rawKey = explicitRawKey ?? generateApiKey('lf_live');
  const credId = &#96;cred_&#36;{String(credSeq++).padStart(3, '0')}&#96;;
  credentials.set(credId, {
    credId,
    consumerUsername,
    keyHashBuf: hashKey(rawKey),
    createdAt: new Date().toISOString(),
    useCount: 0,
  });
  return { credId, rawKey, preview: keyPreview(rawKey) };
}

function revokeKey(credId) {
  return credentials.delete(credId);
}

<span class="tok-comment">// So sánh hằng thời gian (timingSafeEqual) trên chuỗi băm SHA-256</span>
function authenticateKey(rawKey) {
  const candidateHash = hashKey(rawKey);
  let matchedCred = null;
  for (const cred of credentials.values()) {
    if (
      candidateHash.length === cred.keyHashBuf.length &amp;&amp;
      crypto.timingSafeEqual(candidateHash, cred.keyHashBuf)
    ) {
      matchedCred = cred;
    }
  }
  if (!matchedCred) return null;
  matchedCred.useCount += 1;
  return { cred: matchedCred, consumer: consumers.get(matchedCred.consumerUsername) };
}

<span class="tok-comment">// Cấu hình plugin key-auth đã gia cố tương đương Kong</span>
const KEY_AUTH_POLICY = {
  key_names: ['apikey', 'x-api-key'],
  key_in_header: true,
  key_in_query: false, <span class="tok-comment">// Gia cố: cấm gửi ?apikey= trên URL</span>
  hide_credentials: true, <span class="tok-comment">// Gia cố: xoá apikey trước khi chuyển xuống service</span>
  run_on_preflight: false,
};

<span class="tok-comment">// --- Mặt phẳng dữ liệu: Proxy Gateway (:21435, như cổng :8000 của Kong) ---</span>
const gatewayServer = http.createServer(async (req, res) =&gt; {
  const parsed = new URL(req.url ?? '/', &#96;http://127.0.0.1:&#36;{PORT_GW}&#96;);
  const reqPath = parsed.pathname;

  let route = null;
  if (reqPath === '/api/bookings' || reqPath.startsWith('/api/bookings/')) {
    route = { name: 'bookings-route', targetPort: PORT_BOOKINGS, prefix: '/api/bookings', keyAuth: true };
  } else if (reqPath === '/api/rooms' || reqPath.startsWith('/api/rooms/')) {
    route = { name: 'rooms-route', targetPort: PORT_ROOMS, prefix: '/api/rooms', keyAuth: false };
  }

  if (!route) {
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no Route matched with those values' }));
    return;
  }

  <span class="tok-comment">// Luôn xoá sạch header danh tính do client tự gửi lên ngay từ đầu</span>
  const upstreamHeaders = {};
  for (const [k, v] of Object.entries(req.headers)) {
    const lower = k.toLowerCase();
    if (lower.startsWith('x-consumer-') || lower.startsWith('x-credential-') || lower === 'host') {
      continue;
    }
    if (typeof v === 'string') upstreamHeaders[lower] = v;
  }

  <span class="tok-comment">// Áp dụng key-auth trên route có bảo vệ (bỏ qua CORS OPTIONS khi run_on_preflight=false)</span>
  if (route.keyAuth &amp;&amp; !(req.method === 'OPTIONS' &amp;&amp; !KEY_AUTH_POLICY.run_on_preflight)) {
    let rawKey = null;
    if (KEY_AUTH_POLICY.key_in_header) {
      for (const name of KEY_AUTH_POLICY.key_names) {
        if (typeof req.headers[name] === 'string' &amp;&amp; req.headers[name].trim()) {
          rawKey = req.headers[name].trim();
          break;
        }
      }
    }
    if (!rawKey &amp;&amp; KEY_AUTH_POLICY.key_in_query) {
      for (const name of KEY_AUTH_POLICY.key_names) {
        const q = parsed.searchParams.get(name);
        if (q) {
          rawKey = q;
          break;
        }
      }
    }

    if (!rawKey) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'No API key found in request' }));
      return;
    }

    const auth = authenticateKey(rawKey);
    if (!auth) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Unauthorized' }));
      return;
    }

    if (KEY_AUTH_POLICY.hide_credentials) {
      for (const name of KEY_AUTH_POLICY.key_names) {
        delete upstreamHeaders[name];
      }
    }

    <span class="tok-comment">// Bơm header danh tính tin cậy cho các service phía sau</span>
    upstreamHeaders['x-consumer-id'] = auth.consumer.id;
    upstreamHeaders['x-consumer-custom-id'] = auth.consumer.custom_id;
    upstreamHeaders['x-consumer-username'] = auth.consumer.username;
    upstreamHeaders['x-credential-identifier'] = auth.cred.credId;
  }

  const forwardedPath = reqPath.slice(route.prefix.length) || '/';
  const upstreamRes = await fetch(&#96;http://127.0.0.1:&#36;{route.targetPort}&#36;{forwardedPath}&#96;, {
    method: req.method,
    headers: upstreamHeaders,
  });
  const body = await upstreamRes.text();
  res.writeHead(upstreamRes.status, {
    'content-type': 'application/json',
    'x-matched-route': route.name,
  });
  res.end(body);
});

<span class="tok-comment">// --- Mặt phẳng điều khiển: Admin API chỉ nghe 127.0.0.1 (:21436, như :8001 của Kong) ---</span>
const adminServer = http.createServer(async (req, res) =&gt; {
  const method = req.method ?? 'GET';
  const urlPath = (req.url ?? '/').split('?')[0];

  const issueMatch = urlPath.match(/^&#92;/consumers&#92;/([a-z0-9-]+)&#92;/key-auth$/);
  if (method === 'POST' &amp;&amp; issueMatch) {
    const username = issueMatch[1];
    if (!consumers.has(username)) {
      res.writeHead(404, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'consumer not found' }));
      return;
    }
    const body = await readJson(req);
    const issued = issueKey(username, body.key ?? null);
    res.writeHead(201, { 'content-type': 'application/json' });
    res.end(JSON.stringify(issued));
    return;
  }

  const revokeMatch = urlPath.match(/^&#92;/consumers&#92;/([a-z0-9-]+)&#92;/key-auth&#92;/([a-z0-9_]+)$/);
  if (method === 'DELETE' &amp;&amp; revokeMatch) {
    const credId = revokeMatch[2];
    const ok = revokeKey(credId);
    res.writeHead(ok ? 204 : 404);
    res.end();
    return;
  }

  if (method === 'GET' &amp;&amp; urlPath === '/audit/credentials') {
    const summary = [...credentials.values()].map((c) =&gt; ({
      credId: c.credId,
      consumer: c.consumerUsername,
      useCount: c.useCount,
    }));
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(summary));
    return;
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'not found' }));
});

async function callProxy(path, headers = {}) {
  const res = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}&#36;{path}&#96;, { headers });
  const body = await res.json();
  return { status: res.status, body };
}

async function main() {
  const hardTimeout = setTimeout(() =&gt; {
    console.error('TIMEOUT: force exit after 15s');
    process.exit(1);
  }, 15000);
  hardTimeout.unref();

  await Promise.all([
    listen(roomsService, PORT_ROOMS),
    listen(bookingsService, PORT_BOOKINGS),
    listen(gatewayServer, PORT_GW),
    listen(adminServer, PORT_ADMIN),
  ]);

  try {
    upsertConsumer({ id: 'cns-001-iot', username: 'iot-sensor-hub', custom_id: 'tenant_lab_iot', tier: 'pro' });
    upsertConsumer({ id: 'cns-002-univ', username: 'partner-univ-portal', custom_id: 'tenant_univ_web', tier: 'free' });

    const iotKeyA = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/consumers/iot-sensor-hub/key-auth&#96;, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ key: 'lf_live_iot_key_A_9f8e7d6c5b4a3210' }),
    }).then((r) =&gt; r.json());

    const partnerKey = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/consumers/partner-univ-portal/key-auth&#96;, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ key: 'lf_live_univ_key_1_1a2b3c4d5e6f7890' }),
    }).then((r) =&gt; r.json());

    console.log('=== PHASE 1: WHO IS CALLING (CONSUMER IDENTITY + HIDE_CREDENTIALS) ===');
    const rNoKey = await callProxy('/api/bookings');
    console.log(&#96;1) GET /api/bookings (no key)        -&gt; HTTP &#36;{rNoKey.status} &#36;{JSON.stringify(rNoKey.body)}&#96;);

    const rBadKey = await callProxy('/api/bookings', { apikey: 'lf_live_fake_000000' });
    console.log(&#96;2) GET /api/bookings (wrong key)     -&gt; HTTP &#36;{rBadKey.status} &#36;{JSON.stringify(rBadKey.body)}&#96;);

    const rIot = await callProxy('/api/bookings', { apikey: iotKeyA.rawKey });
    console.log(
      &#96;3) GET /api/bookings (iot-sensor-hub)-&gt; HTTP &#36;{rIot.status} user=&#36;{rIot.body.consumer.username} customId=&#36;{rIot.body.consumer.customId} upstreamSawApikey=&#36;{rIot.body.upstreamSawApikey}&#96;,
    );

    const rPartner = await callProxy('/api/bookings', { 'x-api-key': partnerKey.rawKey });
    console.log(
      &#96;4) GET /api/bookings (partner-univ)  -&gt; HTTP &#36;{rPartner.status} user=&#36;{rPartner.body.consumer.username} customId=&#36;{rPartner.body.consumer.customId} upstreamSawApikey=&#36;{rPartner.body.upstreamSawApikey}&#96;,
    );

    const rQueryBlocked = await callProxy(&#96;/api/bookings?apikey=&#36;{iotKeyA.rawKey}&#96;);
    console.log(
      &#96;5) GET /api/bookings?apikey=...      -&gt; HTTP &#36;{rQueryBlocked.status} &#36;{JSON.stringify(rQueryBlocked.body)} (key_in_query=false)&#96;,
    );

    console.log('&#92;n=== PHASE 2: ZERO-DOWNTIME DUAL-KEY ROTATION FOR iot-sensor-hub ===');
    const iotKeyB = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/consumers/iot-sensor-hub/key-auth&#96;, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ key: 'lf_live_iot_key_B_0123456789abcdef' }),
    }).then((r) =&gt; r.json());
    console.log(&#96;Issued overlapping Key B: credId=&#36;{iotKeyB.credId} preview=&#36;{iotKeyB.preview}&#96;);

    const rOldDuring = await callProxy('/api/bookings', { apikey: iotKeyA.rawKey });
    const rNewDuring = await callProxy('/api/bookings', { apikey: iotKeyB.rawKey });
    console.log(
      &#96;During overlap window: Key A -&gt; HTTP &#36;{rOldDuring.status} (&#36;{rOldDuring.body.consumer.id}, cred=&#36;{rOldDuring.body.credentialId}) | Key B -&gt; HTTP &#36;{rNewDuring.status} (&#36;{rNewDuring.body.consumer.id}, cred=&#36;{rNewDuring.body.credentialId})&#96;,
    );

    const delRes = await fetch(
      &#96;http://127.0.0.1:&#36;{PORT_ADMIN}/consumers/iot-sensor-hub/key-auth/&#36;{iotKeyA.credId}&#96;,
      { method: 'DELETE' },
    );
    console.log(&#96;Revoked old Key A (&#36;{iotKeyA.credId}): Admin API HTTP &#36;{delRes.status}&#96;);

    const rOldAfter = await callProxy('/api/bookings', { apikey: iotKeyA.rawKey });
    const rNewAfter = await callProxy('/api/bookings', { apikey: iotKeyB.rawKey });
    console.log(
      &#96;After revoking Key A:  Key A -&gt; HTTP &#36;{rOldAfter.status} (&#36;{rOldAfter.body.message}) | Key B -&gt; HTTP &#36;{rNewAfter.status} (&#36;{rNewAfter.body.consumer.username})&#96;,
    );

    console.log('&#92;n=== PHASE 3: EMERGENCY LEAK REVOCATION (BLAST RADIUS ISOLATION) ===');
    console.log('Incident: partner-univ-portal leaked its key in a public GitHub repo.');
    const delLeak = await fetch(
      &#96;http://127.0.0.1:&#36;{PORT_ADMIN}/consumers/partner-univ-portal/key-auth/&#36;{partnerKey.credId}&#96;,
      { method: 'DELETE' },
    );
    console.log(&#96;Revoked leaked partner key (&#36;{partnerKey.credId}): Admin API HTTP &#36;{delLeak.status}&#96;);

    const rAttacker = await callProxy('/api/bookings', { apikey: partnerKey.rawKey });
    const rOtherTenant = await callProxy('/api/bookings', { apikey: iotKeyB.rawKey });
    console.log(&#96;Attacker replaying leaked key -&gt; HTTP &#36;{rAttacker.status} &#36;{JSON.stringify(rAttacker.body)}&#96;);
    console.log(
      &#96;Unaffected iot-sensor-hub     -&gt; HTTP &#36;{rOtherTenant.status} user=&#36;{rOtherTenant.body.consumer.username} (zero collateral downtime)&#96;,
    );

    const audit = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/audit/credentials&#96;).then((r) =&gt; r.json());
    console.log(&#96;Active credentials remaining in gateway: &#36;{JSON.stringify(audit)}&#96;);
  } finally {
    await Promise.all([close(gatewayServer), close(adminServer), close(roomsService), close(bookingsService)]);
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>

<div class="out">=== PHASE 1: WHO IS CALLING (CONSUMER IDENTITY + HIDE_CREDENTIALS) ===
1) GET /api/bookings (no key)        -&gt; HTTP 401 {"message":"No API key found in request"}
2) GET /api/bookings (wrong key)     -&gt; HTTP 401 {"message":"Unauthorized"}
3) GET /api/bookings (iot-sensor-hub)-&gt; HTTP 200 user=iot-sensor-hub customId=tenant_lab_iot upstreamSawApikey=false
4) GET /api/bookings (partner-univ)  -&gt; HTTP 200 user=partner-univ-portal customId=tenant_univ_web upstreamSawApikey=false
5) GET /api/bookings?apikey=...      -&gt; HTTP 401 {"message":"No API key found in request"} (key_in_query=false)

=== PHASE 2: ZERO-DOWNTIME DUAL-KEY ROTATION FOR iot-sensor-hub ===
Issued overlapping Key B: credId=cred_003 preview=lf_live_...cdef
During overlap window: Key A -&gt; HTTP 200 (cns-001-iot, cred=cred_001) | Key B -&gt; HTTP 200 (cns-001-iot, cred=cred_003)
Revoked old Key A (cred_001): Admin API HTTP 204
After revoking Key A:  Key A -&gt; HTTP 401 (Unauthorized) | Key B -&gt; HTTP 200 (iot-sensor-hub)

=== PHASE 3: EMERGENCY LEAK REVOCATION (BLAST RADIUS ISOLATION) ===
Incident: partner-univ-portal leaked its key in a public GitHub repo.
Revoked leaked partner key (cred_002): Admin API HTTP 204
Attacker replaying leaked key -&gt; HTTP 401 {"message":"Unauthorized"}
Unaffected iot-sensor-hub     -&gt; HTTP 200 user=iot-sensor-hub (zero collateral downtime)
Active credentials remaining in gateway: [{"credId":"cred_003","consumer":"iot-sensor-hub","useCount":3}]</div>

<p>Nhìn kỹ ba pha vừa chạy thật: (1) <code>bookings-spring</code> nhận được <code>user=iot-sensor-hub</code> và <code>upstreamSawApikey=false</code> mà không hề tự kiểm khoá; (2) trong cửa sổ xoay vòng, cả Khoá A lẫn Khoá B đều ra cùng một Consumer <code>cns-001-iot</code> cho tới khi Khoá A bị thu hồi; và (3) khi thu hồi khoá lộ của <code>partner-univ-portal</code>, kẻ tấn công lập tức ăn <code>401</code> còn <code>iot-sensor-hub</code> vẫn chạy <code>200 OK</code> không hề bị vạ lây.</p>

<p><strong>Demo 2 — Tái hiện 4 đòn tấn công API key &amp; giả mạo header ngay trên <code>127.0.0.1</code> (gateway hở so với gateway đã gia cố):</strong> Lưu và chạy <code>chay/api-gateway-2-1-key-auth/02-key-leak-and-spoofing-attacks.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-2-1-key-auth/02-key-leak-and-spoofing-attacks.mjs</span>
<span class="tok-comment">// Minh hoạ 4 đòn tấn công API key &amp; danh tính gateway trên 127.0.0.1 kèm cách vá tương ứng:</span>
<span class="tok-comment">//   1) Lộ API key trên URL query string vào access log (key_in_query: true vs false)</span>
<span class="tok-comment">//   2) Chuyển nguyên API key gốc xuống log backend (hide_credentials: false vs true)</span>
<span class="tok-comment">//   3) Giả mạo X-Consumer-Username trên route công khai (không xoá header vs xoá sạch)</span>
<span class="tok-comment">//   4) Đi vòng bỏ qua gateway gọi thẳng backend (backend mở vs backend khoá cưỡng bức ở server)</span>
<span class="tok-comment">// Chạy với Node 22+: node chay/api-gateway-2-1-key-auth/02-key-leak-and-spoofing-attacks.mjs</span>

import http from 'node:http';
import crypto from 'node:crypto';

const PORT_GW_VULN = 21440;
const PORT_GW_SAFE = 21441;
const PORT_BACKEND_OPEN = 21442;
const PORT_BACKEND_LOCKED = 21443;

const VALID_KEY = 'lf_live_partner_secret_88776655';
const VALID_KEY_HASH = crypto.createHash('sha256').update(VALID_KEY).digest();
const INTERNAL_GW_PROOF = 'gw_internal_edge_proof_v1';
const INTERNAL_GW_PROOF_HASH = crypto.createHash('sha256').update(INTERNAL_GW_PROOF).digest();

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

function verifyDigest(raw, expectedHash) {
  if (!raw) return false;
  const h = crypto.createHash('sha256').update(raw).digest();
  return h.length === expectedHash.length &amp;&amp; crypto.timingSafeEqual(h, expectedHash);
}

const accessLogs = [];
const backendLogs = [];

<span class="tok-comment">// Cấu hình phía server ép kiểm x-gateway-proof trên MỌI request khi khoá (không phụ thuộc query của client)</span>
function createBackend({ port, requireEdgeProof }) {
  return http.createServer((req, res) =&gt; {
    const url = new URL(req.url ?? '/', &#96;http://127.0.0.1:&#36;{port}&#96;);
    backendLogs.push(
      &#96;[backend] path=&#36;{url.pathname} seenApikey=&#36;{req.headers['apikey'] ?? '&lt;none&gt;'} x-consumer-username=&#36;{req.headers['x-consumer-username'] ?? '&lt;none&gt;'}&#96;,
    );

    if (requireEdgeProof &amp;&amp; !verifyDigest(req.headers['x-gateway-proof'], INTERNAL_GW_PROOF_HASH)) {
      res.writeHead(403, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'Direct backend access forbidden — must arrive via API Gateway' }));
      return;
    }

    const caller = req.headers['x-consumer-username'] ?? 'anonymous';
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        servedBy: 'labflow-rooms-service',
        trustedCaller: caller,
        isAdminView: caller === 'admin-internal',
        leakedApikeyHeaderToBackend: Boolean(req.headers['apikey']),
      }),
    );
  });
}

const openBackend = createBackend({ port: PORT_BACKEND_OPEN, requireEdgeProof: false });
const lockedBackend = createBackend({ port: PORT_BACKEND_LOCKED, requireEdgeProof: true });

<span class="tok-comment">// Gateway hở: key_in_query=true, hide_credentials=false, quên xoá X-Consumer-* trên route công khai</span>
const vulnGateway = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url ?? '/', &#96;http://127.0.0.1:&#36;{PORT_GW_VULN}&#96;);
  accessLogs.push(&#96;[vuln-gw] &#36;{req.method} &#36;{req.url}&#96;);

  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) {
    if (k.toLowerCase() !== 'host' &amp;&amp; typeof v === 'string') headers[k.toLowerCase()] = v;
  }

  if (url.pathname.startsWith('/api/bookings')) {
    const key = req.headers['apikey'] ?? url.searchParams.get('apikey');
    if (!verifyDigest(key, VALID_KEY_HASH)) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Unauthorized' }));
      return;
    }
    headers['x-consumer-username'] = 'partner-univ-portal';
  }

  const upstream = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BACKEND_OPEN}&#36;{url.pathname}&#96;, { headers });
  const body = await upstream.text();
  res.writeHead(upstream.status, { 'content-type': 'application/json' });
  res.end(body);
});

<span class="tok-comment">// Gateway gia cố: key_in_query=false, hide_credentials=true, xoá sạch X-Consumer-* mọi route, gắn dấu nội bộ</span>
const safeGateway = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url ?? '/', &#96;http://127.0.0.1:&#36;{PORT_GW_SAFE}&#96;);
  accessLogs.push(&#96;[safe-gw] &#36;{req.method} &#36;{url.pathname} (query redacted)&#96;);

  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) {
    const lower = k.toLowerCase();
    if (
      lower === 'host' ||
      lower.startsWith('x-consumer-') ||
      lower.startsWith('x-credential-') ||
      lower === 'x-gateway-proof'
    ) {
      continue;
    }
    if (typeof v === 'string') headers[lower] = v;
  }

  if (url.pathname.startsWith('/api/bookings')) {
    const key = typeof req.headers['apikey'] === 'string' ? req.headers['apikey'].trim() : '';
    if (!key) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'No API key found in request' }));
      return;
    }
    if (!verifyDigest(key, VALID_KEY_HASH)) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Unauthorized' }));
      return;
    }
    delete headers['apikey'];
    headers['x-consumer-username'] = 'partner-univ-portal';
  }

  headers['x-gateway-proof'] = INTERNAL_GW_PROOF;
  const upstream = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BACKEND_LOCKED}&#36;{url.pathname}&#96;, { headers });
  const body = await upstream.text();
  res.writeHead(upstream.status, { 'content-type': 'application/json' });
  res.end(body);
});

async function main() {
  const hardTimeout = setTimeout(() =&gt; {
    console.error('TIMEOUT: force exit after 15s');
    process.exit(1);
  }, 15000);
  hardTimeout.unref();

  await Promise.all([
    listen(openBackend, PORT_BACKEND_OPEN),
    listen(lockedBackend, PORT_BACKEND_LOCKED),
    listen(vulnGateway, PORT_GW_VULN),
    listen(safeGateway, PORT_GW_SAFE),
  ]);

  try {
    console.log('=== ATTACK 1: API KEY IN URL QUERY STRING (?apikey=...) ===');
    const a1Vuln = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_VULN}/api/bookings?apikey=&#36;{VALID_KEY}&#96;);
    const a1Safe = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_SAFE}/api/bookings?apikey=&#36;{VALID_KEY}&#96;);
    console.log(&#96;Vuln gateway -&gt; HTTP &#36;{a1Vuln.status} | log: &#36;{accessLogs[0]}&#96;);
    console.log(&#96;Safe gateway -&gt; HTTP &#36;{a1Safe.status} | log: &#36;{accessLogs[1]}&#96;);

    console.log('&#92;n=== ATTACK 2: RAW API KEY LEAKED TO DOWNSTREAM SERVICE (hide_credentials) ===');
    const a2Vuln = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_VULN}/api/bookings&#96;, { headers: { apikey: VALID_KEY } }).then((r) =&gt; r.json());
    const a2VulnLog = backendLogs.at(-1);
    const a2Safe = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_SAFE}/api/bookings&#96;, { headers: { apikey: VALID_KEY } }).then((r) =&gt; r.json());
    const a2SafeLog = backendLogs.at(-1);
    console.log(&#96;Vuln gateway -&gt; leakedApikeyHeaderToBackend=&#36;{a2Vuln.leakedApikeyHeaderToBackend} | &#36;{a2VulnLog}&#96;);
    console.log(&#96;Safe gateway -&gt; leakedApikeyHeaderToBackend=&#36;{a2Safe.leakedApikeyHeaderToBackend} | &#36;{a2SafeLog}&#96;);

    console.log('&#92;n=== ATTACK 3: SPOOFING X-Consumer-Username ON PUBLIC ROUTE (/api/rooms) ===');
    const a3Vuln = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_VULN}/api/rooms&#96;, { headers: { 'x-consumer-username': 'admin-internal' } }).then((r) =&gt; r.json());
    const a3Safe = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_SAFE}/api/rooms&#96;, { headers: { 'x-consumer-username': 'admin-internal' } }).then((r) =&gt; r.json());
    console.log(&#96;Vuln gateway -&gt; trustedCaller=&#36;{a3Vuln.trustedCaller} isAdminView=&#36;{a3Vuln.isAdminView}&#96;);
    console.log(&#96;Safe gateway -&gt; trustedCaller=&#36;{a3Safe.trustedCaller} isAdminView=&#36;{a3Safe.isAdminView}&#96;);

    console.log('&#92;n=== ATTACK 4: BYPASSING GATEWAY TO CALL BACKEND DIRECTLY (:21442 open vs :21443 locked) ===');
    const a4Open = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BACKEND_OPEN}/api/rooms&#96;, { headers: { 'x-consumer-username': 'admin-internal' } });
    const a4OpenBody = await a4Open.json();
    const a4Locked = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BACKEND_LOCKED}/api/rooms&#96;, { headers: { 'x-consumer-username': 'admin-internal' } });
    const a4LockedBody = await a4Locked.json();
    console.log(&#96;Open backend   -&gt; HTTP &#36;{a4Open.status} trustedCaller=&#36;{a4OpenBody.trustedCaller} isAdminView=&#36;{a4OpenBody.isAdminView}&#96;);
    console.log(&#96;Locked backend -&gt; HTTP &#36;{a4Locked.status} &#36;{JSON.stringify(a4LockedBody)}&#96;);
  } finally {
    await Promise.all([close(openBackend), close(lockedBackend), close(vulnGateway), close(safeGateway)]);
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>

<div class="out">=== ATTACK 1: API KEY IN URL QUERY STRING (?apikey=...) ===
Vuln gateway -&gt; HTTP 200 | log: [vuln-gw] GET /api/bookings?apikey=lf_live_partner_secret_88776655
Safe gateway -&gt; HTTP 401 | log: [safe-gw] GET /api/bookings (query redacted)

=== ATTACK 2: RAW API KEY LEAKED TO DOWNSTREAM SERVICE (hide_credentials) ===
Vuln gateway -&gt; leakedApikeyHeaderToBackend=true | [backend] path=/api/bookings seenApikey=lf_live_partner_secret_88776655 x-consumer-username=partner-univ-portal
Safe gateway -&gt; leakedApikeyHeaderToBackend=false | [backend] path=/api/bookings seenApikey=&lt;none&gt; x-consumer-username=partner-univ-portal

=== ATTACK 3: SPOOFING X-Consumer-Username ON PUBLIC ROUTE (/api/rooms) ===
Vuln gateway -&gt; trustedCaller=admin-internal isAdminView=true
Safe gateway -&gt; trustedCaller=anonymous isAdminView=false

=== ATTACK 4: BYPASSING GATEWAY TO CALL BACKEND DIRECTLY (:21442 open vs :21443 locked) ===
Open backend   -&gt; HTTP 200 trustedCaller=admin-internal isAdminView=true
Locked backend -&gt; HTTP 403 {"error":"Direct backend access forbidden — must arrive via API Gateway"}</div>

<p><strong>Phần Kong 3.9 tương đương (tệp DB-less <code>kong.yml</code> + lệnh <code>curl</code>):</strong> <em>(Đoạn này chưa chạy trên máy soạn vì không cài Docker và Kong; hành vi tương đương đã chạy thật ở Demo 1 và Demo 2 phía trên. Bạn tự chạy trên máy cá nhân với <code>kong:3.9</code> đã dựng ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a>.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Cấu hình khai báo DB-less cho Kong 3.9 OSS: Consumer + key-auth đã gia cố</span>
<span class="tok-comment"># LƯU Ý: KHÔNG commit khoá production thật vào Git! Thử trên máy cá nhân dùng khoá mẫu;</span>
<span class="tok-comment"># khi lên CI/GitOps, đặt biến giữ chỗ &#36;{{ env "DECK_IOT_KEY_A" }} rồi chạy</span>
<span class="tok-comment"># &#96;deck file render --populate-env-vars&#96; trước khi nạp vào Kong DB-less.</span>
_format_version: "3.0"

services:
  - name: rooms-service
    url: http://host.docker.internal:3001
    routes:
      - name: rooms-public-route
        paths: ["/api/rooms"]
        strip_path: true
        plugins:
          <span class="tok-comment"># Route công khai (không có key-auth): xoá sạch X-Consumer-* giả do client gửi!</span>
          <span class="tok-comment"># KHÔNG gắn toàn cục lên route có key-auth (vì key-auth chạy trước request-transformer).</span>
          - name: request-transformer
            config:
              remove:
                headers:
                  - X-Consumer-ID
                  - X-Consumer-Custom-ID
                  - X-Consumer-Username
                  - X-Credential-Identifier
                  - X-Anonymous-Consumer

  - name: bookings-service
    url: http://host.docker.internal:8081
    routes:
      - name: bookings-protected-route
        paths: ["/api/bookings"]
        strip_path: true
        plugins:
          - name: key-auth
            config:
              key_names:
                - apikey
                - x-api-key
              key_in_header: true
              key_in_query: false
              key_in_body: false
              hide_credentials: true
              run_on_preflight: false

consumers:
  - username: iot-sensor-hub
    custom_id: tenant_lab_iot
    tags: ["tier-pro", "iot"]
    keyauth_credentials:
      <span class="tok-comment"># Hai khoá sống song song trong cửa sổ xoay vòng; xoá Khoá A khi lưu lượng của nó về 0</span>
      - key: lf_test_iot_key_A_demo_only
      - key: lf_test_iot_key_B_demo_only

  - username: partner-univ-portal
    custom_id: tenant_univ_web
    tags: ["tier-free", "partner"]
    keyauth_credentials:
      - key: lf_test_univ_key_1_demo_only</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Chuỗi lệnh kiểm thử vào container Kong 3.9 cục bộ (proxy :8000, Admin API :8001 nghe 127.0.0.1)</span>
<span class="tok-comment"># (Đoạn này chưa chạy trên máy soạn — cần Docker + Kong 3.9)</span>

<span class="tok-comment"># 1) Không gửi khoá -&gt; bạn sẽ thấy HTTP 401 {"message":"No API key found in request"}</span>
curl -i http://127.0.0.1:8000/api/bookings

<span class="tok-comment"># 2) Nhét khoá lên URL query string -&gt; bạn sẽ thấy HTTP 401 (bị chặn bởi key_in_query: false)</span>
LF_TEST_IOT_KEY_A_DEMO_ONLY=lf_test_iot_key_A_demo_only
curl -i "http://127.0.0.1:8000/api/bookings?apikey=&#36;LF_TEST_IOT_KEY_A_DEMO_ONLY"

<span class="tok-comment"># 3) Gửi khoá hợp lệ qua header -&gt; bạn sẽ thấy HTTP 200; backend nhận X-Consumer-Username: iot-sensor-hub</span>
<span class="tok-comment">#    và KHÔNG thấy header apikey gốc (đã bị gỡ bởi hide_credentials: true)</span>
curl -i -H "apikey: &#36;LF_TEST_IOT_KEY_A_DEMO_ONLY" http://127.0.0.1:8000/api/bookings

<span class="tok-comment"># 4) Gửi header giả lên route công khai -&gt; HTTP 200, backend KHÔNG thấy X-Consumer-Username</span>
curl -i -H "X-Consumer-Username: admin-internal" http://127.0.0.1:8000/api/rooms

<span class="tok-comment"># 5) Thu hồi khoá bị lộ ở chế độ DB-less: xoá dòng key của partner-univ-portal trong kong.yml rồi nạp lại nguyên tử</span>
curl -fsS -X POST http://127.0.0.1:8001/config -F config=@kong.yml

<span class="tok-comment"># 6) Mở rộng — Ở chế độ DB (PostgreSQL), cấp Khoá B và thu hồi Khoá A qua Admin API cục bộ:</span>
<span class="tok-comment"># curl -X POST http://127.0.0.1:8001/consumers/iot-sensor-hub/key-auth</span>
<span class="tok-comment"># curl -X DELETE http://127.0.0.1:8001/consumers/iot-sensor-hub/key-auth/&lt;CREDENTIAL_ID&gt;</span></code></pre>

<p><strong>Bạn sẽ thấy gì khi chạy trên máy có Docker:</strong> Lệnh 1 và lệnh 2 cùng trả <code>401 Unauthorized</code> với thân <code>{"message":"No API key found in request"}</code>; lệnh 3 trả <code>200 OK</code> và log của backend in ra <code>X-Consumer-Username: iot-sensor-hub</code>, <code>X-Consumer-Custom-ID: tenant_lab_iot</code> mà hoàn toàn không có header <code>apikey</code>; lệnh 4 chứng minh route công khai đã gột sạch <code>X-Consumer-Username</code> giả; còn sau khi xoá khoá của đối tác và chạy lệnh 5 (<code>POST /config</code>), Kong trả <code>201 Created</code> rồi ngay lập tức chặn khoá cũ bằng <code>401</code>.</p>

<h3>Khoá lộ thì sao? Góc kẻ xấu, sự cố thật và quy trình ứng cứu 6 bước</h3>
<p>Ngoài đời thực, API key rất hiếm khi bị "đoán mò bằng siêu máy tính" — phần lớn vụ việc đều do <strong>lộ từ lỗi con người và cấu hình hở</strong> (nằm trong nhóm <strong>OWASP API Security Top 10 2023 — API2:2023 Broken Authentication</strong>). Các bot tự động quét liên tục commit công khai trên GitHub, gói npm, tệp APK di động và mã JS trình duyệt để gom các chuỗi có dạng API key chỉ vài giây sau khi bạn push.</p>
<p><strong>Kẻ xấu làm gì ngay khi nhặt được một API key — và hậu quả thực tế:</strong></p>
<ul>
  <li><strong>Rút dữ liệu &amp; đốt hạn mức (quota exhaustion):</strong> Kẻ tấn công viết script bắn hàng nghìn request để kéo dữ liệu của tenant hoặc đốt sạch tiền gọi API phía sau (token LLM, SMS, bản đồ) dưới danh nghĩa Consumer bị lộ — đó là lý do Chương 3 ghép chặt từng Consumer với bộ giới hạn lượt gọi và hạn mức gói (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Bài 3.3</a>).</li>
  <li><strong>Gom khoá từ log truy cập nhờ khoá trên URL:</strong> Nếu bạn để quên <code>key_in_query: true</code>, bất kỳ ai chỉ có quyền đọc log CDN, access log nginx hay công cụ phân tích (vốn không được phép cầm bí mật) đều đọc thẳng được khoá khách hàng ngay trên dòng log — như Đòn 1 trong Demo 2 vừa phơi bày.</li>
  <li><strong>Leo thang quyền ngang:</strong> Nếu một khoá dùng chung cho nhiều route mà không phân nhóm ACL (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>), một khoá lộ từ script xuất báo cáo chỉ đọc cũng có thể gọi thẳng <code>DELETE /api/bookings</code>.</li>
</ul>

<p>Khi chuông báo lộ khoá reo lúc 2 giờ chiều — hoặc đối tác gửi email báo <em>"chúng tôi lỡ push API key LabFlow lên kho GitHub công khai"</em> — đừng hoảng và đừng chờ deploy lại backend. Hãy chạy đúng <strong>quy trình ứng cứu 6 bước ngay ở tầng gateway</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 — Khoanh tên</span><span class="lz-t">Tra chuỗi khoá lộ ra đúng Consumer &amp; credential</span><span class="lz-d">Gọi Admin API <code>GET /key-auths/{key}/consumer</code> để lấy Consumer, rồi <code>GET /consumers/{consumer}/key-auth/{key}</code> để lấy credential (trường <code>id</code>). Hai lệnh <code>GET</code> này dùng được ở <strong>cả hai chế độ</strong> DB và DB-less (riêng tiền tố môi trường như <code>lf_live_</code> không tách được từng khoá).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 — Thu hồi</span><span class="lz-t">Cắt khoá trong vài giây</span><span class="lz-d">Xoá credential đó qua Admin API (chế độ DB nhiều node lan truyền theo <code>db_update_frequency</code>, mặc định 5 giây) hoặc nạp tệp khai báo mới qua <code>POST /config</code> vào <strong>từng</strong> node Kong (DB-less) rồi kiểm <code>401</code> trên từng node. Mọi Consumer khác vẫn sống 100%.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 — Kiểm toán</span><span class="lz-t">Đọc log của plugin <code>file-log</code></span><span class="lz-d">Lọc log của plugin <code>file-log</code> theo <code>consumer.username</code> (<code>partner-univ-portal</code>) và <code>authenticated_entity.id</code> (hoặc log phía service ghi lại <code>X-Credential-Identifier</code>) từ lúc lộ tới lúc cắt: những IP nào gọi, gọi endpoint nào, có thao tác ghi/xoá không?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 — Cấp mới</span><span class="lz-t">Tạo khoá mới cho bên bị ảnh hưởng</span><span class="lz-d">Sinh khoá ngẫu nhiên 256-bit mới cho đúng Consumer đó và giao qua kênh lưu bí mật (không gửi trần qua email).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 — Bịt nguồn rò</span><span class="lz-t">Xử lý tận gốc chỗ lộ</span><span class="lz-d">Gỡ khoá khỏi CI/Git/frontend, kiểm lại <code>key_in_query: false</code> và <code>hide_credentials: true</code>, bật luật quét bí mật tự động.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6 — Khắc phục</span><span class="lz-t">Soát dữ liệu &amp; chi phí phát sinh</span><span class="lz-d">Hoàn tác các bản ghi bị sửa trái phép, thông báo bên liên quan nếu có dữ liệu nhạy cảm bị đọc, và cân nhắc khoá thêm ACL/giới hạn IP (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>).</span></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cấu hình gateway nằm trong Git và có người review, còn chuỗi khoá thật nằm ngoài Git trong Vault/kho bí mật:</strong> Định nghĩa route và luật plugin <code>key-auth</code> đi qua Pull Request, còn API key của Consumer được cấp qua cổng developer nội bộ + Admin API (chế độ DB) hoặc bơm lúc chạy CI từ Vault/CI secrets (DB-less) — tuyệt đối không dán trần trong Git.</li>
  <li><strong>Luôn thử mọi thay đổi xác thực trên staging trước:</strong> Chạy tự động bốn phép kiểm trên staging (không khoá ⇒ <code>401</code>, <code>?apikey=</code> ⇒ <code>401</code>, header hợp lệ ⇒ <code>200</code> + ẩn khoá, header giả trên route công khai bị xoá sạch) rồi mới đưa lên production.</li>
  <li><strong>Admin API (<code>:8001</code>) không bao giờ mở ra Internet:</strong> Vì bất kỳ ai chạm được Admin API đều tự tạo được API key mới cho mọi Consumer (hoặc đọc được khoá đang có!), cổng <code>8001</code> chỉ nghe trên <code>127.0.0.1</code> hoặc mạng quản trị nội bộ có xác thực (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>).</li>
  <li><strong>Mỗi client một khoá riêng có hạn, thu hồi được và xoay định kỳ:</strong> Gắn tiền tố theo môi trường (<code>lf_test_</code> / <code>lf_live_</code>), ghi nhận lần sử dụng gần nhất để dọn khoá bỏ hoang, và xoay định kỳ bằng cửa sổ hai khoá song song.</li>
  <li><strong>Theo dõi đột biến mã <code>401</code> cạnh p95 và tỉ lệ <code>5xx</code> theo từng route và Consumer:</strong> Lỗi <code>401</code> vọt lên ở một Consumer báo hiệu đối tác xoay khoá bị lệch hoặc có kẻ đang dò khoá; còn lưu lượng <code>200</code> bất thường từ IP lạ trên khoá ít dùng là dấu hiệu khoá đã bị rò (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a>).</li>
  <li><strong>Viết sẵn tiêu chí quay lui trước khi siết xác thực:</strong> Khi muốn tắt <code>key_in_query</code> trên một API cũ đang chạy, nhóm vận hành luôn soi access log trước để tìm đối tác cũ còn gửi khoá trên URL, nhắc chuyển sang header và ghi sẵn phương án quay lui nếu có hệ thống cũ vỡ đột ngột.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Khi nào nên xác thực ở API Gateway bằng API key, và khi nào KHÔNG nên dùng API key?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Dùng API key để nhận diện ứng dụng hoặc máy gọi — như backend đối tác B2B, cụm thiết bị IoT, công cụ CLI hay script phía server — nơi chuỗi khoá được giữ kín ở server và ánh xạ vào một Consumer để ghi log, tính hạn mức và thu hồi. <em>Không</em> dùng riêng API key để xác thực người dùng cuối trên web SPA hay app di động, vì bất kỳ khoá nào đưa xuống trình duyệt/APK đều bị đọc ra bằng DevTools hay dịch ngược và không phân biệt được từng tài khoản người dùng — khi đó cần JWT hoặc OAuth2/OIDC.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao Kong tách riêng đối tượng Consumer với các credential API key thay vì chỉ lưu một danh sách phẳng các chuỗi khoá hợp lệ?"
    <br /><em>Lỗi hay gặp:</em> Trả lời kiểu "app nhỏ dùng API key, app lớn dùng JWT" — ranh giới thật là <em>danh tính ứng dụng/máy (giữ được bí mật)</em> so với <em>danh tính người dùng cuối</em>.</li>
  <li><strong>[Fresher → 1–2 năm] "Một đối tác lỡ push API key production lên kho GitHub công khai. Bạn xử lý sự cố này ra sao — và nếu xoay khoá định kỳ thì làm thế nào để không gây gián đoạn (zero downtime)?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Khi <strong>đã lộ khoá</strong>, thu hồi ngay lập tức credential đó ở gateway (chỉ ảnh hưởng đúng Consumer đó vì mỗi đối tác có Consumer riêng), kiểm toán log của plugin <code>file-log</code> trong khoảng từ lúc lộ tới lúc cắt, rồi cấp khoá mới qua kênh an toàn. Khi <strong>xoay định kỳ không gián đoạn</strong>, tận dụng mô hình 1 Consumer – nhiều khoá: cấp thêm Khoá B song song Khoá A trên cùng Consumer, để đối tác triển khai Khoá B, theo dõi log của plugin <code>file-log</code> tới khi lưu lượng Khoá A về 0 rồi mới xoá Khoá A.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao trong cả hai tình huống bạn KHÔNG cần khởi động lại hay deploy lại các service Node.js và Spring Boot phía sau?"
    <br /><em>Lỗi hay gặp:</em> Đề xuất "xoá khoá cũ thay khoá mới một lượt rồi gửi mail cho đối tác" — làm mọi request của đối tác dính <code>401</code> ngay lập tức, thậm chí kích hoạt cầu dao ngắt mạch ở phía client.</li>
  <li><strong>[1–2 năm] "Backend Node.js đọc header <code>X-Consumer-Custom-ID</code> do Kong bơm để lấy dữ liệu tenant. Chỉ ra hai cách kẻ tấn công có thể giả mạo header đó để đọc dữ liệu tenant khác, và cách bịt cả hai."</strong>
    <br /><em>Câu trả lời mẫu:</em> Cách 1: gọi một route <em>công khai</em> (không gắn <code>key-auth</code>) kèm header <code>X-Consumer-Custom-ID</code> giả — vì <code>key-auth</code> không chạy, Kong chuyển nguyên header giả xuống backend nếu bạn không xoá trước (dùng <code>request-transformer</code> trên route công khai, và tránh gắn toàn cục đè sau <code>key-auth</code>). Cách 2: đi vòng qua gateway gọi thẳng vào cổng mở của backend với header giả. Bịt cả hai bằng cách xoá sạch header <code>X-Consumer-*</code> từ client trên route công khai VÀ cô lập backend trong mạng riêng không mở cổng công khai (kết hợp mTLS xuống upstream).
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Đã bật HTTPS rồi thì sao vẫn phải đặt <code>key_in_query: false</code> và <code>hide_credentials: true</code> trên <code>key-auth</code>?"
    <br /><em>Lỗi hay gặp:</em> Tưởng HTTPS che được mọi thứ — TLS chỉ mã hoá trên đường truyền; khi proxy/gateway giải mã TLS xong, <code>?apikey=…</code> vẫn nằm trần trong access log, lịch sử trình duyệt và log trung gian!</li>
  <li><strong>[3+ năm / System Design] "Bạn thiết kế nền tảng API có 50.000 đối tác B2B với nhiều node Kong. Làm sao tổ chức cấp khoá, bảo mật lưu trữ, giữ độ trễ xác thực thấp và bảo đảm thu hồi có hiệu lực nhanh trên mọi node?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Tách vòng đời khoá sang Developer Portal + Control Plane (ghi qua DB/Control Plane của Kong hoặc kho bí mật), không nhét 50.000 khoá vào tệp YAML trong Git. Mỗi Consumer dùng khoá có tiền tố môi trường, tuỳ chọn <code>ttl</code> hết hạn và gắn nhóm ACL/hạn mức ở cấp Consumer. Về lưu trữ: nếu tự xây gateway thì chỉ lưu bản băm SHA-256/HMAC + mã credential và so hằng thời gian; nếu dùng Kong OSS <code>key-auth</code> thì khoá chặt DB, Admin API và mã hoá tầng đĩa/Vault. Các node data plane cache credential trong bộ nhớ để bước kiểm khoá chỉ tốn dưới mili-giây, nhưng lệnh thu hồi <strong>không</strong> có hiệu lực tức thời trên toàn cụm: ở DB mode nhiều node, mỗi node thăm dò sự kiện vô hiệu hoá cache theo chu kỳ <code>db_update_frequency</code> (mặc định <strong>5 giây</strong>) nên có độ trễ vài giây; còn ở DB-less, <code>POST /config</code> chỉ đổi đúng node nhận lệnh nên hệ thống triển khai phải nạp cấu hình vào <strong>từng</strong> node rồi kiểm <code>401</code> trên từng node (đồng thời giới hạn tần suất lỗi <code>401</code> để kẻ tấn công không bắn khoá sai làm sập kho tra cứu).
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Gateway đã xác thực xong Consumer rồi thì vì sao backend vẫn có thể dính lỗ hổng BOLA (OWASP API1:2023)?"
    <br /><em>Lỗi hay gặp:</em> Đánh đồng xác thực ở gateway (<code>401</code> — biết ai gọi) với phân quyền mức đối tượng (<code>403</code> — người đó có quyền xem đúng đơn đặt phòng này không).</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/api-gateway-2-1-key-auth/01-key-auth-consumer-lifecycle.mjs</code> và đọc kỹ cả 3 pha: xác nhận <code>upstreamSawApikey=false</code> ở Pha 1, thấy cả Khoá A lẫn Khoá B cùng trả <code>HTTP 200</code> với mã <code>cns-001-iot</code> trong cửa sổ xoay vòng ở Pha 2, và kiểm chứng <code>iot-sensor-hub</code> vẫn <code>HTTP 200</code> sau khi thu hồi khoá lộ của <code>partner-univ-portal</code> ở Pha 3.</li>
    <li>Mở <code>chay/api-gateway-2-1-key-auth/01-key-auth-consumer-lifecycle.mjs</code>, thêm Consumer thứ ba <code>mobile-checkin-kiosk</code> (<code>id: &#39;cns-003-kiosk&#39;</code>, <code>custom_id: &#39;tenant_lab_kiosk&#39;</code>, <code>tier: &#39;free&#39;</code>) bằng hàm <code>upsertConsumer</code>. Cấp khoá mới qua <code>POST /consumers/mobile-checkin-kiosk/key-auth</code> (gửi thân rỗng <code>{}</code> để <code>generateApiKey</code> tự sinh khoá ngẫu nhiên), gọi <code>/api/bookings</code> bằng khoá đó xác nhận nhận <code>HTTP 200</code> và <code>customId=tenant_lab_kiosk</code>, rồi thu hồi bằng <code>DELETE</code> và kiểm chứng trả ngay <code>HTTP 401</code>. Sau đó trả tệp về trạng thái ban đầu.</li>
    <li>Chạy <code>node chay/api-gateway-2-1-key-auth/02-key-leak-and-spoofing-attacks.mjs</code> và đối chiếu từng dòng <code>Vuln gateway</code> với <code>Safe gateway</code> ở cả 4 đòn tấn công.</li>
    <li>Trong <code>chay/api-gateway-2-1-key-auth/02-key-leak-and-spoofing-attacks.mjs</code>, thêm một phép thử thứ 5 trong hàm <code>main()</code>: kẻ tấn công gửi từ <em>bên ngoài</em> qua <code>safeGateway</code> tới <code>/api/rooms</code> kèm cả hai header giả <code>x-gateway-proof: gw_internal_edge_proof_v1</code> và <code>x-consumer-username: admin-internal</code>. Xác nhận <code>safeGateway</code> xoá sạch cả hai header giả trước khi tự gắn dấu nội bộ, nên kết quả vẫn là <code>trustedCaller=anonymous</code> và <code>isAdminView=false</code>.</li>
    <li><em>Tuỳ chọn (nếu máy bạn đang chạy Docker):</em> Nạp tệp <code>kong.yml</code> ở bài này vào container <code>kong:3.9</code> DB-less đã dựng ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a> rồi chạy thử đủ 5 lệnh <code>curl</code> kiểm chứng.</li>
  </ol>
  <p><strong>Đạt khi:</strong> cả hai chương trình Node thoát mã <code>0</code>; Consumer <code>mobile-checkin-kiosk</code> bạn thêm vào xác thực thành công bằng khoá <code>lf_live_…</code> sinh ngẫu nhiên (<code>HTTP 200</code>, <code>upstreamSawApikey=false</code>) và trả ngay <code>HTTP 401</code> sau khi thu hồi; và phép thử gửi giả <code>x-gateway-proof</code> + <code>x-consumer-username</code> qua <code>safeGateway</code> vẫn giữ <code>trustedCaller=anonymous</code> và <code>isAdminView=false</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Consumer (Khách gọi API)</span><span class="v">Thực thể đại diện danh tính logic của bên gọi (ứng dụng, đối tác, cụm IoT, tenant) trong Kong, tách biệt với các khoá xác thực.</span></div>
  <div class="kv"><span class="k">key-auth plugin (Plugin xác thực API key)</span><span class="v">Plugin mã nguồn mở tích hợp sẵn của Kong kiểm API key tại cổng vào và từ chối khoá thiếu/sai bằng mã HTTP 401.</span></div>
  <div class="kv"><span class="k">keyauth_credentials (Chứng thực khoá API)</span><span class="v">Các bản ghi API key gắn vào một Consumer; một Consumer có thể giữ nhiều khoá hoạt động song song.</span></div>
  <div class="kv"><span class="k">hide_credentials (Ẩn khoá trước khi chuyển tiếp)</span><span class="v">Tuỳ chọn của <code>key-auth</code> (mặc định <code>false</code> — luôn đặt <code>true</code>) giúp gỡ header API key gốc trước khi đẩy request xuống service.</span></div>
  <div class="kv"><span class="k">key_in_query (Cho phép khoá trên URL)</span><span class="v">Tuỳ chọn của <code>key-auth</code> (mặc định <code>true</code> — luôn đặt <code>false</code>) quyết định có chấp nhận <code>?apikey=…</code> trên query string hay không.</span></div>
  <div class="kv"><span class="k">X-Consumer-* headers (Header danh tính khách gọi)</span><span class="v">Các header tin cậy (<code>X-Consumer-ID</code>, <code>X-Consumer-Custom-ID</code>, <code>X-Consumer-Username</code>) do Kong bơm xuống cho backend sử dụng.</span></div>
  <div class="kv"><span class="k">Dual-key rotation window (Cửa sổ xoay hai khoá)</span><span class="v">Kỹ thuật cấp Khoá B song song Khoá A trên cùng Consumer để client chuyển đổi êm ru không dính 401 trước khi thu hồi Khoá A.</span></div>
  <div class="kv"><span class="k">Header spoofing (Giả mạo header)</span><span class="v">Đòn tấn công tự chèn <code>X-Consumer-*</code> giả từ bên ngoài để mạo danh tenant khác trên route công khai hoặc khi gọi thẳng backend.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Tách rạch ròi AI GỌI (Consumer) khỏi CHIẾC THẺ (API key):</strong> mỗi đối tác, ứng dụng hay cụm IoT có Consumer và khoá riêng — không bao giờ dùng chung một khoá chủ và không nhúng khoá bí mật vào mã frontend/di động.</li>
  <li><strong>Luôn gia cố plugin <code>key-auth</code> tường minh:</strong> đặt rõ <code>key_in_query: false</code>, <code>key_in_body: false</code>, <code>hide_credentials: true</code> và <code>run_on_preflight: false</code> thay vì để mặc định dễ rò khoá của Kong.</li>
  <li><strong>Xoay khoá không gián đoạn bằng cửa sổ hai khoá:</strong> gắn Khoá B song song trên cùng Consumer, chuyển client, đợi lưu lượng Khoá A về 0 rồi thu hồi Khoá A — không cần deploy lại bất kỳ service nào.</li>
  <li><strong>Khoá chặt ranh giới tin cậy header danh tính:</strong> xoá sạch <code>X-Consumer-*</code> từ client trên mọi route công khai (bằng <code>request-transformer</code> trên route công khai, không đặt toàn cục sau <code>key-auth</code>) VÀ chặn gọi thẳng cổng backend.</li>
  <li><strong>Ứng cứu khi lộ khoá trong vài giây ngay tại cửa:</strong> gọi Admin API <code>GET /key-auths/{key}/consumer</code> để lấy Consumer, rồi <code>GET /consumers/{consumer}/key-auth/{key}</code> để lấy credential (trường <code>id</code>) — cả hai lệnh dùng được ở DB và DB-less — thu hồi chỉ credential đó (tính tới độ trễ <code>db_update_frequency</code> ở DB mode nhiều node hoặc nạp <code>POST /config</code> vào từng node ở DB-less), kiểm toán log của plugin <code>file-log</code> theo <code>consumer.username</code> và <code>authenticated_entity.id</code>, cấp khoá mới và bịt gốc rò mà không làm sập các đối tác khác.</li>
  <li><strong>Nhớ ranh giới của API key:</strong> API key định danh ứng dụng/máy chứ không định danh người dùng cuối — sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a> bạn sẽ kiểm JWT của từng người dùng ngay tại gateway.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tài liệu chính thức</span><span class="lc-sub">Tài liệu gốc về thực thể Consumer, Service, Route và các plugin xác thực mã nguồn mở như key-auth, request-transformer.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Chế độ DB-less &amp; Cấu hình khai báo</span><span class="lc-sub">Cách khai báo consumers, keyauth_credentials trong YAML _format_version: "3.0" và nạp lại nguyên tử qua POST /config.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tài liệu tham chiếu cấu hình</span><span class="lc-sub">Thiết lập lắng nghe của Admin API (khoá cổng :8001 về 127.0.0.1 / mạng nội bộ) và tham số cấu hình khai báo.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Phân tích API2:2023 Broken Authentication (lộ khoá, token trên URL) và API1:2023 BOLA (vì sao backend vẫn phải lọc dữ liệu theo tenant).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Mã trạng thái &amp; Header HTTP</span><span class="lc-sub">Phân biệt chuẩn xác 401 Unauthorized với 403 Forbidden cùng cơ chế request header và CORS OPTIONS preflight.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.2 — Validating JWTs at the gateway|||2.2 — Kiểm JWT ở gateway",
      slug: "api-gateway-2-2-jwt",
      type: "LESSON",
      isFreePreview: true,
      description: "Kiểm chữ ký, hạn, claim JWT tập trung một lần ở tầng API Gateway với Kong 3.9 OSS, xoay khoá ký không gián đoạn, chuyển danh tính người dùng an toàn xuống Node.js và Spring Boot và chặn bẫy giả mạo header.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.2 · Authentication &amp; Authorization at the Gateway</span>
<h2>Validating JWTs once at the gateway keeps signature, expiration, and claims checks out of every microservice</h2>
<p class="lead">In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Lesson 2.1</a> you used API keys and Consumers to identify <em>applications and machine clients</em> such as IoT hubs and B2B partner backends. But API keys cannot tell student <code>sv_khanh</code> apart from lecturer <code>gv_lan</code> logging into LabFlow from a browser or mobile app. For human end-users, services issue <strong>JWTs (JSON Web Tokens)</strong>. This lesson shows how to validate JWT signatures, expiration, and claims <strong>once at the API Gateway</strong>, navigate Kong 3.9 OSS&#39;s real <code>jwt</code> plugin settings and limits, rotate signing keys without logging users out, forward trusted user identity safely to Node.js and Spring Boot, and shut down header-spoofing and smuggling attacks.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Web Security 4.3 (The traps of JWT)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-4-7-lab-kiem-jwt">Authentication Lab 4 (LabFlow ID JWT verifier)</a>, and <a href="/courses/authentication/learn?lessonSlug=auth-4-4-khoa-va-jwks">Authentication 4.4 (Keys, kid, JWKS, and zero-downtime rotation)</a>: Base64URL anatomy (encoding is not encryption), cryptographic traps like <code>alg: &quot;none&quot;</code>, RS256→HS256 algorithm confusion, weak HMAC secrets, <code>kid</code> injection, and refresh-token/<code>jti</code> revocation mechanics. We will not re-teach those token internals here — instead, this lesson focuses strictly on <strong>centralizing JWT validation at the API Gateway, Kong 3.9 OSS&#39;s <code>jwt</code> plugin defaults and boundaries, gateway-side key rotation, propagating verified user claims to downstream Node.js and Spring Boot services, and defending against client header spoofing</strong>.</p></div>

<h3>Why validate JWTs once at the front door — and how it differs from API keys</h3>
<p>Return to our multi-company office building analogy. In Lesson 2.1, an API key was a partner company&#39;s access card for machines and server-to-server traffic. Now picture hundreds of individual students and lecturers walking into the lobby. The university ID office (<code>auth-service</code>) issues each person a short-lived digital pass (<strong>JWT</strong>) stamped with an unforgeable asymmetric seal (private key) stating their ID (<code>sub</code>), role (<code>role</code>), and expiration time (<code>exp</code>). You have two architectural choices: station a security guard with a seal-checking manual on <em>every single floor</em> (Node.js on Floor 2, Spring Boot on Floor 4, Notifications on Floor 6), or <strong>check the seal and expiry ONCE at the lobby reception desk (the API Gateway)</strong>.</p>
<p>Validating at the lobby immediately changes the failure profile of your system. Expired, malformed, or tampered tokens are turned away at the front door with <code>401 Unauthorized</code> — <strong>zero</strong> invalid requests ever reach your backend containers, database pools, or JVM threads. Even better, your polyglot backend services no longer drift apart in how they verify tokens:</p>

<table>
  <thead>
    <tr><th>Dimension</th><th>JWT verified inside every service</th><th>JWT verified ONCE at the API Gateway</th></tr>
  </thead>
  <tbody>
    <tr><td>Polyglot stack (Node.js + Spring Boot)</td><td>Express uses <code>jose</code>/<code>jsonwebtoken</code> while Spring Boot uses Spring Security; easy for one team to forget <code>aud</code>, <code>nbf</code>, or clock skew.</td><td>One policy in Git governs signature algorithm, expiration, and trusted issuers for every route in front of every language.</td></tr>
    <tr><td>Signing-key rotation</td><td>Every service must refresh or redeploy keys; one lagging service breaks cross-service user flows with random <code>401</code>s.</td><td>Update the gateway&#39;s key set / JWKS cache in one place — zero backend redeploys required.</td></tr>
    <tr><td>Invalid-token flood protection</td><td>Bogus Bearer tokens wake up Express/Spring worker threads and consume app CPU before failing.</td><td>Rejected at the gateway edge (<code>0</code> upstream hits), protecting backend resources.</td></tr>
    <tr><td>Boundary between <code>401</code> and <code>403</code></td><td>AuthN (who you are) and AuthZ (what you own) often get tangled in the same controller filter.</td><td>Crystal-clear split: Gateway returns <code>401</code> (invalid/expired token); Service reads trusted identity and returns <code>403</code> (e.g., BOLA — student trying to read another student&#39;s booking).</td></tr>
  </tbody>
</table>

<p><strong>What if?</strong> Imagine your LabFlow project team rotates the RS256 signing key at 10:00 AM. The Spring Boot developer updates <code>bookings-service</code>, but the Node.js developer forgets to restart <code>rooms-service</code> with the new public key. Students log in, receive tokens signed by the new key, open <code>/api/bookings</code> with <code>200 OK</code>, and immediately get kicked back to the login screen with <code>401</code> the moment the UI fetches <code>/api/rooms/manage</code>! Putting JWT verification at the API Gateway eliminates cross-service drift because every route shares one verification gate.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 — Extract</span><span class="lz-t">Read Bearer token &amp; scrub headers</span><span class="lz-d">Gateway strips any client-supplied <code>X-User-*</code> / <code>X-Auth-*</code> headers first, then extracts the JWT strictly from <code>Authorization: Bearer &lt;jwt&gt;</code> (never from <code>?jwt=</code> in URLs).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 — Verify signature</span><span class="lz-t">Pin algorithm + check key</span><span class="lz-d">Gateway matches the pinned algorithm (e.g., <code>RS256</code>) and verifies the signature using the issuer&#39;s cached public key. Tampered tokens fail immediately with <code>401</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 — Check claims</span><span class="lz-t">Enforce <code>exp</code>, <code>nbf</code>, <code>iss</code>, <code>aud</code></span><span class="lz-d">Only after the signature passes does the gateway check expiration (with small clock skew), not-before time, issuer, audience, and non-empty subject (<code>sub</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 — Propagate</span><span class="lz-t">Inject trusted user identity</span><span class="lz-d">Gateway writes verified <code>X-User-Id</code>, <code>X-User-Role</code>, and <code>X-Jwt-Id</code> (and optionally strips raw <code>Authorization</code>) before proxying over the private network.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 — Authorize</span><span class="lz-t">Service enforces BOLA / business rules</span><span class="lz-d">Node.js or Spring Boot reads the trusted identity, checks whether <code>sv_khanh</code> actually owns booking <code>bk-101</code>, and returns <code>200</code> or <code>403 Forbidden</code>.</span></div>
</div>

<h3>Signature, expiration, claims, and key rotation at the gateway — how Kong 3.9 OSS&#39;s <code>jwt</code> plugin really works</h3>
<p>Before touching YAML, choose the right signing model for a gateway architecture: <strong>asymmetric (<code>RS256</code> or <code>ES256</code>)</strong> instead of symmetric (<code>HS256</code>). With <code>HS256</code>, the exact same secret signs and verifies tokens — meaning you have to copy your token-minting secret into the gateway, so anyone who compromises the gateway configuration can mint unlimited <code>admin</code> tokens. With <code>RS256</code>, <strong>only <code>auth-service</code> holds the private key</strong>; the API Gateway only ever holds the <strong>public key</strong>. Even if someone dumps your gateway&#39;s entire declarative YAML, they cannot forge a single valid JWT.</p>

<p>Now let&#39;s look closely at <strong>Kong 3.9 OSS&#39;s built-in <code>jwt</code> plugin</strong> — because it has four specific behaviors that surprise almost every developer coming from Express or Spring Security:</p>
<ol>
  <li><strong>Kong maps each JWT to a Consumer via <code>key_claim_name</code> (default <code>iss</code>):</strong> In Kong OSS, verification keys live under a Consumer&#39;s <code>jwt_secrets</code> list (each entry has <code>key</code>, <code>algorithm</code>, and <code>rsa_public_key</code> for RS256 or <code>secret</code> for HS256). When a request arrives, Kong reads the payload claim named by <code>key_claim_name</code> (default <code>iss</code> — e.g., <code>https://auth.labflow.local</code>) to find the matching <code>jwt_secrets</code> entry. You therefore create a Consumer representing your <em>token issuer</em> (such as <code>labflow-auth-issuer</code>), NOT one Kong Consumer per million end-users!</li>
  <li><strong>Default Trap #1 — <code>claims_to_verify</code> is EMPTY by default (and every listed claim becomes mandatory):</strong> Out of the box, Kong&#39;s <code>jwt</code> plugin verifies the cryptographic signature and <em>does not check <code>exp</code> or <code>nbf</code> at all</em>! If you forget <code>claims_to_verify: [exp, nbf]</code>, an expired JWT from last month keeps returning <code>200 OK</code> forever (you will witness this live in Demo 2). Conversely, any claim you list in <code>claims_to_verify</code> becomes <strong>required</strong>: if <code>nbf</code> is listed and a token omits <code>nbf</code>, Kong rejects it with <code>401</code> (<code>nbf must be a number</code>), so <code>auth-service</code> must emit both numeric <code>nbf</code> and <code>exp</code> on every token (or only list <code>[exp]</code> if your issuer omits <code>nbf</code>). You can also set <code>maximum_expiration</code> (in seconds, e.g., <code>3600</code>, which requires <code>exp</code> in <code>claims_to_verify</code>): Kong checks <code>exp - current_time</code> (the <strong>remaining</strong> lifetime at request time, not <code>exp - iat</code>) and rejects any token with more than 3600 seconds left when called — so a mistakenly minted 10-year token is rejected right away instead of working for years (note: it could only pass during its final hour before <code>exp</code>).</li>
  <li><strong>Default Trap #2 — <code>uri_param_names: [jwt]</code> is ENABLED by default:</strong> Just like <code>key_in_query</code> in Lesson 2.1, Kong&#39;s <code>jwt</code> plugin accepts <code>?jwt=eyJ…</code> in URL query parameters unless you explicitly set <code>uri_param_names: []</code>. Leaving it on leaks user tokens straight into access logs, CDN logs, browser history, and <code>Referer</code> headers. Also set <code>cookie_names: []</code> (when using Bearer APIs) and <code>run_on_preflight: false</code> so CORS <code>OPTIONS</code> preflight requests are not rejected with <code>401</code> if they reach the plugin.</li>
  <li><strong>Honest boundary between Kong 3.9 OSS <code>jwt</code> and the paid <code>openid-connect</code> plugin:</strong>
    <ul>
      <li><strong>What Kong 3.9 OSS <code>jwt</code> DOES:</strong> verifies signatures (<code>HS256</code>/<code>RS256</code>/<code>ES256</code>, etc.) against static <code>jwt_secrets</code>, enforces <code>exp</code> and <code>nbf</code> (when configured in <code>claims_to_verify</code>) plus <code>maximum_expiration</code>, injects issuer-level <code>X-Consumer-*</code> headers, and leaves the original <code>Authorization: Bearer &lt;jwt&gt;</code> header intact (unlike <code>key-auth</code>, the <code>jwt</code> plugin has <strong>no</strong> <code>hide_credentials</code> toggle).</li>
      <li><strong>What Kong 3.9 OSS <code>jwt</code> does NOT do natively:</strong> it does <em>not</em> auto-fetch remote <code>/.well-known/jwks.json</code> endpoints, does <em>not</em> validate <code>aud</code>/<code>scope</code> claims automatically, and does <em>not</em> natively extract <code>sub</code>/<code>role</code> payload claims into custom <code>X-User-*</code> headers. Those features belong to Kong&#39;s <strong>paid <code>openid-connect</code> plugin</strong> (covered in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-3-oauth2-oidc">Lesson 2.3</a>). On Kong OSS 3.9, teams either sync public keys into <code>jwt_secrets</code> via CI/<code>deck</code>/<code>POST /config</code> during rotation and enforce <code>aud</code> + claim extraction via a small OSS <code>post-function</code> / custom Lua plugin (note: <code>post-function</code> runs <em>after</em> <code>jwt</code>, whereas <code>pre-function</code> runs <em>before</em> <code>jwt</code>!), or let services read claims from the Kong-verified <code>Authorization</code> header while locking down direct network bypasses.</li>
    </ul>
  </li>
</ol>

<p><strong>Clock skew and unknown-<code>kid</code> JWKS protection:</strong> In real multi-server deployments, two machines rarely agree to the exact millisecond. Custom gateways and libraries (like Demo 1 below) therefore often allow a small <strong>clock skew</strong> (typically 5–60 seconds) when checking <code>exp</code> and <code>nbf</code>, while running NTP (Network Time Protocol) on all nodes. <strong>Important difference on Kong 3.9 OSS:</strong> Kong&#39;s OSS <code>jwt</code> plugin has <em>no</em> clock-skew/leeway setting — the instant a token passes <code>exp</code> (or arrives before <code>nbf</code>), Kong returns <code>401</code> immediately. Because of that, strict NTP synchronization across <code>auth-service</code> and Kong nodes is mandatory, and clients should refresh access tokens proactively before <code>exp</code> (e.g., 30–60 seconds early). And whenever a gateway fetches keys dynamically from a remote JWKS URL (like Demo 1 below, Envoy, or Kong&#39;s paid OIDC plugin), it must <strong>cache JWKS in memory, coalesce concurrent refreshes onto one shared in-flight promise, and apply a refresh cooldown recorded before <code>await</code></strong> — preventing both an unknown-<code>kid</code> stampede DoS against <code>auth-service</code> and spurious <code>401</code>s when multiple valid requests arrive together with a freshly rotated <code>kid</code>.</p>

<p><strong>Zero-downtime signing-key rotation at the gateway:</strong> Whether your gateway pulls JWKS dynamically or receives <code>jwt_secrets</code> from CI/<code>POST /config</code>, never swap Key 1 for Key 2 in one shot — every student holding a valid Key 1 token would suddenly hit <code>401</code>. Always use a four-step overlap window lasting at least <code>max_access_token_ttl + clock_skew</code>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Publish Key 2 alongside Key 1</div><div class="lz-nsub">Add the new RS256 public key (<code>lf-rs-2026-02</code>) to JWKS or Kong&#39;s <code>jwt_secrets</code> while keeping <code>lf-rs-2026-01</code> active. (In Kong OSS, point <code>key_claim_name</code> to a per-key identifier such as <code>kid</code> — or use distinct <code>iss</code> values per key version — so both keys coexist cleanly on the same Consumer.)</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Switch <code>auth-service</code> to sign with Key 2</div><div class="lz-nsub">Newly logged-in users receive tokens signed by Key 2; existing users still hold valid Key 1 tokens. The gateway accepts both with <code>200 OK</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Wait out the overlap window</div><div class="lz-nsub">Because access tokens are kept short-lived (e.g., 15 minutes), wait <code>15 min + clock_skew</code> until every legitimate Key 1 token has naturally expired.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Retire Key 1 and confirm <code>401</code></div><div class="lz-nsub">Remove <code>lf-rs-2026-01</code> from JWKS / Kong config (pushing <code>POST /config</code> to every DB-less node). Verify any Key 1 token now returns <code>401</code> while Key 2 stays <code>200</code>.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — dropping <code>- name: jwt</code> into <code>kong.yml</code> with no <code>config:</code> block.</strong> Kong 3.9 OSS defaults leave <code>claims_to_verify</code> empty (expired JWTs pass forever!), <code>uri_param_names: [jwt]</code> enabled (clients leak tokens in <code>?jwt=…</code> URLs and access logs), and <code>run_on_preflight: true</code> (CORS <code>OPTIONS</code> fails with <code>401</code> when it reaches <code>jwt</code>). Always declare an explicit hardened <code>config:</code> block and test an expired token on staging to prove it returns <code>401</code>.</p></div>

<h3>Forwarding user identity to Node.js and Spring Boot — three patterns and header-spoofing traps</h3>
<p>Validating the JWT at the door solves half the problem. The second half is just as critical: <strong>how does the gateway pass the verified user identity (<code>sub</code>, <code>role</code>, <code>campus</code>, <code>jti</code>) down to your Node.js and Spring Boot services — and which headers can those services safely trust?</strong></p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Untrusted Client (Internet)</span><span class="lz-v">Sends <code>Authorization: Bearer &lt;jwt&gt;</code> — and might also sneak in forged <code>X-User-Role: admin</code> or <code>X-User-Id: gv_lan</code> headers. Nothing from the client is trusted.</span></div>
  <div class="lz-layer"><span class="lz-k">2. API Gateway (Trust Boundary)</span><span class="lz-v">First strips ALL client <code>X-User-*</code>, <code>X-Auth-*</code>, and <code>X-Consumer-*</code> headers on every route (public and protected). On protected routes, verifies JWT and injects clean trusted identity.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Private Internal Network (+ mTLS)</span><span class="lz-v">Backend ports (<code>:3001</code>, <code>:8081</code>) are never exposed to the Internet. Services only accept connections from the gateway (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Node.js &amp; Spring Boot Services</span><span class="lz-v">Read trusted user identity to enforce fine-grained ownership (BOLA <code>403</code>) and business rules — zero duplicate signature-verification logic.</span></div>
</div>

<p>In real engineering teams, you will encounter <strong>three distinct patterns</strong> for passing user identity downstream:</p>

<table>
  <thead>
    <tr><th>Pattern</th><th>What the service receives</th><th>Pros</th><th>Risks / Requirements</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>A. Forward verified JWT</strong> (Kong OSS <code>jwt</code> default)</td><td>Original <code>Authorization: Bearer &lt;jwt&gt;</code> + Kong&#39;s <code>X-Consumer-*</code> (issuer identity).</td><td>Zero extra Kong plugin code; works out of the box on Kong 3.9 OSS; service can read any claim (<code>aud</code>, <code>role</code>, <code>scope</code>).</td><td>Every service still decodes JWT payloads; <strong>public routes must strip unverified <code>Authorization</code></strong> so a service never accidentally decodes an unverified token!</td></tr>
    <tr><td><strong>B. Claim-to-Header translation</strong> (Demo 1 &amp; Demo 2)</td><td>Clean <code>X-User-Id</code>, <code>X-User-Role</code>, <code>X-Jwt-Id</code>; raw <code>Authorization</code> stripped.</td><td>Backend services have zero JWT code and cannot accidentally log raw Bearer tokens.</td><td>Requires stripping client <code>X-User-*</code> on <em>every</em> route (public &amp; protected), overwriting (never appending!), and blocking direct backend access. On Kong OSS needs a small <code>post-function</code> / custom Lua plugin (or paid <code>openid-connect</code>).</td></tr>
    <tr><td><strong>C. Internal Signed JWT / Phantom Token</strong></td><td>A short-lived internal JWT signed by the gateway (or opaque external token swapped for internal JWT).</td><td>Defense-in-depth for Zero Trust: even if one internal service is compromised, it cannot spoof <code>X-User-Role: admin</code> to a peer service.</td><td>Higher operational complexity; common in regulated fintech/enterprise microservice meshes.</td></tr>
  </tbody>
</table>

<p><strong>Implementing Pattern B + <code>aud</code> validation on Kong 3.9 OSS with <code>post-function</code>:</strong> Since Kong OSS&#39;s <code>jwt</code> plugin does not validate <code>aud</code> or copy payload claims to <code>X-User-*</code> headers on its own, attach a small <code>post-function</code> plugin (phase <code>access</code>) on <code>bookings-jwt-route</code> alongside <code>jwt</code> and <code>request-transformer</code>. Execution order matters: <code>jwt</code> verifies the signature/<code>exp</code>/<code>nbf</code> and stores the verified raw token in <code>kong.ctx.shared.authenticated_jwt_token</code>; next, <code>request-transformer</code> removes any client-forged <code>X-User-*</code> / <code>X-Jwt-Id</code> / <code>X-Gateway-Proof</code> headers; finally, <code>post-function</code> runs <em>after</em> the removal step, decodes the payload, checks <code>aud</code>, clears <code>Authorization</code>, and calls <code>kong.service.request.set_header</code> to overwrite <code>X-User-Id</code> and <code>X-User-Role</code> cleanly. <em>(Not executed on the authoring machine — requires Docker + Kong 3.9. Note: under Kong 3.x&#39;s default Lua sandbox <code>untrusted_lua = sandbox</code>, calling <code>require(&quot;cjson.safe&quot;)</code> may require explicitly whitelisting it via <code>untrusted_lua_sandbox_requires = cjson.safe</code> — or env <code>KONG_UNTRUSTED_LUA_SANDBOX_REQUIRES=cjson.safe</code>.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># Optional Pattern B add-on for bookings-jwt-route in kong.yml (Kong 3.9 OSS, not executed here)</span>
<span class="tok-comment"># Requires allowing cjson.safe in Kong's Lua sandbox if untrusted_lua=sandbox:</span>
<span class="tok-comment">#   KONG_UNTRUSTED_LUA_SANDBOX_REQUIRES=cjson.safe</span>
- name: post-function
  config:
    access:
      - |
        local cjson = require("cjson.safe")
        local token = kong.ctx.shared.authenticated_jwt_token
        if not token then
          return kong.response.exit(401, { message = "Unauthorized" })
        end

        local payload_b64 = token:match("^[^.]+%.([^.]+)%.[^.]+&#36;")
        if not payload_b64 then
          return kong.response.exit(401, { message = "Unauthorized" })
        end

        payload_b64 = payload_b64:gsub("-", "+"):gsub("_", "/")
        local rem = #payload_b64 % 4
        if rem &gt; 0 then
          payload_b64 = payload_b64 .. string.rep("=", 4 - rem)
        end

        local payload_json = ngx.decode_base64(payload_b64)
        local claims = payload_json and cjson.decode(payload_json)
        if type(claims) ~= "table" or type(claims.sub) ~= "string" or claims.sub == "" then
          return kong.response.exit(401, { message = "Unauthorized" })
        end

        local aud_ok = false
        if claims.aud == "labflow-api" then
          aud_ok = true
        elseif type(claims.aud) == "table" then
          for _, v in ipairs(claims.aud) do
            if v == "labflow-api" then
              aud_ok = true
              break
            end
          end
        end
        if not aud_ok then
          return kong.response.exit(401, { message = "Unauthorized" })
        end

        -- Runs after jwt and request-transformer; set_header overwrites cleanly (never appends)
        kong.service.request.clear_header("Authorization")
        kong.service.request.set_header("X-User-Id", claims.sub)
        kong.service.request.set_header("X-User-Role", tostring(claims.role or "student"))
        if claims.campus then
          kong.service.request.set_header("X-User-Campus", tostring(claims.campus))
        end
        if claims.jti then
          kong.service.request.set_header("X-Jwt-Id", tostring(claims.jti))
        end</code></pre>

<p>Under Pattern B (what Demo 1 runs live below), notice how clean both your Express (Node.js) and Spring Boot (Java) handlers become — and notice how they still enforce <strong>BOLA (OWASP API1:2023)</strong> by checking ownership against <code>X-User-Id</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Example: Express (Node.js) middleware trusting gateway-verified user headers</span>
<span class="tok-comment">// (Illustrative snippet — not run standalone; full working version runs in Demo 1 below)</span>
export function requireGatewayUser(req, res, next) {
  const userId = req.get('x-user-id');
  const role = req.get('x-user-role');
  if (!userId || !role) {
    return res.status(401).json({ error: 'Missing verified user identity from gateway' });
  }
  req.user = { id: userId, role, jwtId: req.get('x-jwt-id') };
  return next();
}</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Example: Spring Boot controller reading gateway-injected headers &amp; enforcing BOLA (403)</span>
<span class="tok-comment">// (Illustrative snippet — not run standalone; needs a Spring Boot app)</span>
@GetMapping("/bookings/{id}")
public ResponseEntity&lt;?&gt; getBooking(
    @PathVariable String id,
    @RequestHeader("X-User-Id") String userId,
    @RequestHeader("X-User-Role") String userRole) {
  Booking booking = bookingService.findOrThrow(id);
  // Gateway proved WHO called (401); service proves OWNERSHIP (403 BOLA — OWASP API1:2023)
  if (!"lecturer".equals(userRole) &amp;&amp; !booking.getOwnerId().equals(userId)) {
    return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "FORBIDDEN_BOLA"));
  }
  return ResponseEntity.ok(booking);
}</code></pre>

<p><strong>Now put on the attacker&#39;s hat — three ways to spoof <code>X-User-Role: admin</code> if the gateway is sloppy:</strong></p>
<ol>
  <li><strong>Hole 1 — Public routes without the <code>jwt</code> plugin:</strong> On <code>GET /api/rooms</code>, no JWT is required, so the <code>jwt</code> plugin does not run. If the gateway does not explicitly strip <code>X-User-*</code> (and <code>Authorization</code>) on public routes, an unauthenticated attacker sends <code>-H &quot;X-User-Role: admin&quot;</code> and your backend treats them as an admin!</li>
  <li><strong>Hole 2 — Duplicate-header smuggling (<code>add</code> instead of <code>strip-and-set</code>):</strong> Suppose student <code>sv_khanh</code> sends a completely valid student JWT <em>together with</em> a forged header <code>-H &quot;X-User-Role: admin&quot;</code>. If the gateway appends its verified value instead of wiping the client&#39;s copy first, two distinct wire shapes can reach your backend:
    <ul>
      <li><em>Two separate header lines</em> (client&#39;s <code>X-User-Role: admin</code> line followed by gateway&#39;s <code>X-User-Role: student</code> line): Java Servlet / Spring Boot&#39;s <code>request.getHeader(&quot;X-User-Role&quot;)</code> returns ONLY the <strong>first</strong> header line — <code>&quot;admin&quot;</code>!</li>
      <li><em>One comma-joined header line</em> (<code>X-User-Role: admin, student</code>, e.g., when a proxy or Node.js merges duplicate headers): Java&#39;s <code>request.getHeader(&quot;X-User-Role&quot;)</code> returns the entire string <code>&quot;admin, student&quot;</code> (not <code>&quot;admin&quot;</code>). However, this single-line form is still exploitable whenever backend code manually splits on commas (<code>split(&quot;,&quot;)[0]</code>) or uses a comma-splitting binding such as Spring MVC&#39;s <code>@RequestHeader(&quot;X-User-Role&quot;) List&lt;String&gt;</code> and reads index <code>0</code>.</li>
    </ul>
    Always strip client identity headers first and overwrite, never append!</li>
  <li><strong>Hole 3 — Unlocked back door (bypassing the gateway):</strong> If your Node.js or Spring Boot port is exposed on <code>0.0.0.0</code> outside the private Docker/VPC network, the attacker skips the gateway completely and injects <code>X-User-Role: admin</code> straight into the service. Lock backends to the internal network and layer mTLS (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>) — and remember that a shared header like <code>x-gateway-proof</code> (shown in Demo 1 &amp; Demo 2) is only a supplementary defense, never a substitute for network isolation or mTLS.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — appending headers instead of stripping first, OR assuming a <code>200</code> past the JWT gateway means the user is authorized.</strong> Two separate bugs bite production teams: (1) adding <code>X-User-Role</code> without deleting client copies first lets a student smuggle <code>admin</code> in front — as two separate header lines it tricks Java&#39;s <code>request.getHeader()</code> directly, and as one comma-joined line <code>&quot;admin, student&quot;</code> it tricks any backend that splits on commas and takes the first element (such as <code>split(&quot;,&quot;)[0]</code> or <code>@RequestHeader List&lt;String&gt;</code>, demonstrated in Trap 4 of Demo 2); (2) forgetting that JWT verification at Kong only proves <em>authentication (<code>401</code>)</em> — a valid student token still triggers <strong>BOLA (OWASP API1:2023)</strong> if your backend forgets to check <code>booking.ownerId === x-user-id</code> and return <code>403</code>!</p></div>

<h3>Run it step by step: two live Node.js demos and the equivalent Kong 3.9 setup</h3>
<p>We keep the two layers strictly separate: first, <strong>two self-contained Node.js 22+ scripts executed directly on the authoring machine (macOS arm64, Node v22.23.3 — outputs copied verbatim below; your machine&#39;s timing or environment may differ)</strong>; second, the <strong>Kong 3.9 OSS declarative <code>kong.yml</code> and <code>curl</code> commands</strong> to run on your laptop with Docker (explicitly marked as not executed on the authoring machine, with no fabricated <code>.out</code> block).</p>

<p><strong>Demo 1 — Centralized RS256 verification (signature + <code>exp</code>/<code>nbf</code> + clock skew + <code>iss</code>/<code>aud</code>), <code>X-User-*</code> forwarding, <code>401</code> vs <code>403</code> BOLA, and zero-downtime JWKS key rotation:</strong> Save and run <code>chay/api-gateway-2-2-jwt/01-gateway-jwt-and-claims.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-2-2-jwt/01-gateway-jwt-and-claims.mjs</span>
<span class="tok-comment">// Mini API Gateway demonstrating centralized JWT validation at the front door:</span>
<span class="tok-comment">//   Phase 1: RS256 verification (signature + exp/nbf + iss + aud) ONCE at gateway,</span>
<span class="tok-comment">//            injecting trusted X-User-* headers to Node.js &amp; Spring Boot mocks,</span>
<span class="tok-comment">//            and separating Gateway 401 (authN) from Service 403 (BOLA authZ).</span>
<span class="tok-comment">//   Phase 2: Invalid/expired/future/wrong-aud/tampered tokens rejected at gateway</span>
<span class="tok-comment">//            with 0 requests reaching backend services (plus clock-skew tolerance).</span>
<span class="tok-comment">//   Phase 3: Zero-downtime RS256 signing-key rotation via JWKS with rate-limited refresh.</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-2-2-jwt/01-gateway-jwt-and-claims.mjs</span>

import http from 'node:http';
import crypto from 'node:crypto';

const PORT_GW = 21440;
const PORT_AUTH = 21441;
const PORT_ROOMS = 21442;
const PORT_BOOKINGS = 21443;

const EXPECTED_ISS = 'https://auth.labflow.local';
const EXPECTED_AUD = 'labflow-api';
const CLOCK_SKEW_SEC = 30;
const INTERNAL_GW_PROOF = 'gw_jwt_edge_proof_v1';

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

function b64urlJson(obj) {
  return Buffer.from(JSON.stringify(obj), 'utf8').toString('base64url');
}

function decodeB64urlJson(part, label) {
  if (!/^[A-Za-z0-9_-]+&#36;/.test(part)) {
    throw new Error(&#96;Malformed base64url in &#36;{label}&#96;);
  }
  const obj = JSON.parse(Buffer.from(part, 'base64url').toString('utf8'));
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    throw new Error(&#96;Invalid JSON object in &#36;{label}&#96;);
  }
  return obj;
}

function generateRsaKey(kid) {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
  });
  return {
    kid,
    privateKey,
    publicKey,
    jwk: {
      ...publicKey.export({ format: 'jwk' }),
      kid,
      alg: 'RS256',
      use: 'sig',
    },
  };
}

function signRs256(payload, keyObj) {
  const header = { alg: 'RS256', typ: 'JWT', kid: keyObj.kid };
  const signingInput = &#96;&#36;{b64urlJson(header)}.&#36;{b64urlJson(payload)}&#96;;
  const sig = crypto.sign('RSA-SHA256', Buffer.from(signingInput, 'utf8'), keyObj.privateKey);
  return &#96;&#36;{signingInput}.&#36;{sig.toString('base64url')}&#96;;
}

<span class="tok-comment">// --- 1. LabFlow Auth Issuer (:21441) — publishes /.well-known/jwks.json ---</span>
const keyV1 = generateRsaKey('lf-rs-2026-01');
const keyV2 = generateRsaKey('lf-rs-2026-02');
let activeSigningKey = keyV1;
let publishedKeys = [keyV1];
let jwksFetchCount = 0;

const authService = http.createServer((req, res) =&gt; {
  if (req.url === '/.well-known/jwks.json') {
    jwksFetchCount += 1;
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ keys: publishedKeys.map((k) =&gt; k.jwk) }));
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'NOT_FOUND' }));
});

<span class="tok-comment">// --- 2. Downstream Services (do NOT parse JWTs; trust gateway headers + proof) ---</span>
let upstreamHitCount = 0;

const BOOKINGS = {
  'bk-101': { id: 'bk-101', room: 'Lab-IoT-B301', ownerId: 'sv_khanh', slot: '09:00-11:00' },
  'bk-202': { id: 'bk-202', room: 'Lab-AI-C204', ownerId: 'sv_minh', slot: '13:30-15:30' },
};

const roomsService = http.createServer((req, res) =&gt; {
  upstreamHitCount += 1;
  if (req.headers['x-gateway-proof'] !== INTERNAL_GW_PROOF) {
    res.writeHead(403, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'DIRECT_ACCESS_FORBIDDEN' }));
    return;
  }
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(
    JSON.stringify({
      service: 'rooms-node',
      path: req.url,
      upstreamSawRawJwt: Boolean(req.headers['authorization']),
      user: {
        id: req.headers['x-user-id'] ?? null,
        role: req.headers['x-user-role'] ?? 'guest',
        campus: req.headers['x-user-campus'] ?? null,
      },
      rooms: ['Lab-IoT-B301', 'Lab-AI-C204'],
    }),
  );
});

const bookingsService = http.createServer((req, res) =&gt; {
  upstreamHitCount += 1;
  if (req.headers['x-gateway-proof'] !== INTERNAL_GW_PROOF) {
    res.writeHead(403, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'DIRECT_ACCESS_FORBIDDEN' }));
    return;
  }

  const userId = req.headers['x-user-id'];
  const userRole = req.headers['x-user-role'];
  if (!userId || !userRole) {
    res.writeHead(401, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'MISSING_GATEWAY_IDENTITY' }));
    return;
  }

  const idMatch = (req.url ?? '').match(/^&#92;/([a-z0-9-]+)&#36;/);
  if (idMatch) {
    const booking = BOOKINGS[idMatch[1]];
    if (!booking) {
      res.writeHead(404, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'BOOKING_NOT_FOUND' }));
      return;
    }
    <span class="tok-comment">// BOLA check (OWASP API1:2023): Gateway proved WHO called; service checks OWNERSHIP</span>
    if (userRole !== 'lecturer' &amp;&amp; booking.ownerId !== userId) {
      res.writeHead(403, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          error: 'FORBIDDEN_BOLA',
          message: &#96;User &#36;{userId} (&#36;{userRole}) cannot view booking owned by &#36;{booking.ownerId}&#96;,
        }),
      );
      return;
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        service: 'bookings-spring',
        upstreamSawRawJwt: Boolean(req.headers['authorization']),
        forwardedUser: { id: userId, role: userRole, jwtId: req.headers['x-jwt-id'] },
        booking,
      }),
    );
    return;
  }

  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(
    JSON.stringify({
      service: 'bookings-spring',
      upstreamSawRawJwt: Boolean(req.headers['authorization']),
      forwardedUser: { id: userId, role: userRole },
      visibleCount: userRole === 'lecturer' ? 2 : 1,
    }),
  );
});

<span class="tok-comment">// --- 3. API Gateway (:21440) — JWKS cache + RS256 validator + claim-to-header translator ---</span>
let cachedKeysByKid = new Map();
let lastJwksRefreshMs = 0;
let inflightJwksRefresh = null;
const JWKS_REFRESH_COOLDOWN_MS = 100; <span class="tok-comment">// cooldown + single-flight prevents unknown-kid JWKS stampede</span>

async function refreshJwks(force = false) {
  if (inflightJwksRefresh) {
    return inflightJwksRefresh;
  }
  const nowMs = Date.now();
  if (!force &amp;&amp; nowMs - lastJwksRefreshMs &lt; JWKS_REFRESH_COOLDOWN_MS) {
    return false;
  }
  <span class="tok-comment">// Record timestamp BEFORE awaiting so concurrent unknown-kid bursts cannot stampede JWKS</span>
  lastJwksRefreshMs = nowMs;
  inflightJwksRefresh = (async () =&gt; {
    try {
      const resp = await fetch(&#96;http://127.0.0.1:&#36;{PORT_AUTH}/.well-known/jwks.json&#96;);
      const data = await resp.json();
      const nextMap = new Map();
      for (const jwk of data.keys ?? []) {
        if (jwk.kid &amp;&amp; jwk.alg === 'RS256') {
          nextMap.set(jwk.kid, crypto.createPublicKey({ key: jwk, format: 'jwk' }));
        }
      }
      cachedKeysByKid = nextMap;
      return true;
    } finally {
      inflightJwksRefresh = null;
    }
  })();
  return inflightJwksRefresh;
}

async function verifyJwtAtGateway(token) {
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    throw new Error('Malformed JWT');
  }
  const [hPart, pPart, sPart] = parts;
  const header = decodeB64urlJson(hPart, 'header');
  const payload = decodeB64urlJson(pPart, 'payload');

  <span class="tok-comment">// Pin expected algorithm from gateway policy (never trust header.alg blindly)</span>
  if (header.alg !== 'RS256') {
    throw new Error(&#96;Disallowed alg: &#36;{header.alg}&#96;);
  }
  if (typeof header.kid !== 'string' || !header.kid) {
    throw new Error('Missing kid in header');
  }

  let pubKey = cachedKeysByKid.get(header.kid);
  if (!pubKey) {
    await refreshJwks(false);
    pubKey = cachedKeysByKid.get(header.kid);
  }
  if (!pubKey) {
    throw new Error(&#96;Unknown signing key kid=&#36;{header.kid}&#96;);
  }

  const ok = crypto.verify(
    'RSA-SHA256',
    Buffer.from(&#96;&#36;{hPart}.&#36;{pPart}&#96;, 'utf8'),
    pubKey,
    Buffer.from(sPart, 'base64url'),
  );
  if (!ok) {
    throw new Error('Invalid signature');
  }

  <span class="tok-comment">// Claims verification (after signature succeeds)</span>
  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || nowSec - CLOCK_SKEW_SEC &gt;= payload.exp) {
    throw new Error('Token expired');
  }
  if (typeof payload.nbf === 'number' &amp;&amp; nowSec + CLOCK_SKEW_SEC &lt; payload.nbf) {
    throw new Error('Token not yet valid (nbf)');
  }
  if (payload.iss !== EXPECTED_ISS) {
    throw new Error(&#96;Invalid iss: &#36;{payload.iss}&#96;);
  }
  const audList = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!audList.includes(EXPECTED_AUD)) {
    throw new Error(&#96;Invalid aud: &#36;{String(payload.aud)}&#96;);
  }
  if (typeof payload.sub !== 'string' || !payload.sub) {
    throw new Error('Missing sub claim');
  }
  return { header, payload };
}

const gatewayServer = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url ?? '/', &#96;http://127.0.0.1:&#36;{PORT_GW}&#96;);

  let route = null;
  if (url.pathname === '/api/bookings' || url.pathname.startsWith('/api/bookings/')) {
    route = { name: 'bookings-jwt-route', port: PORT_BOOKINGS, prefix: '/api/bookings', requireJwt: true };
  } else if (url.pathname === '/api/rooms' || url.pathname.startsWith('/api/rooms/')) {
    route = { name: 'rooms-public-route', port: PORT_ROOMS, prefix: '/api/rooms', requireJwt: false };
  }

  if (!route) {
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no Route matched with those values' }));
    return;
  }

  <span class="tok-comment">// Step 1: ALWAYS strip client-supplied identity &amp; proof headers before auth</span>
  const upstreamHeaders = {};
  for (const [k, v] of Object.entries(req.headers)) {
    const lower = k.toLowerCase();
    if (
      lower === 'host' ||
      lower.startsWith('x-user-') ||
      lower.startsWith('x-auth-') ||
      lower.startsWith('x-consumer-') ||
      lower === 'x-jwt-id' ||
      lower === 'x-gateway-proof'
    ) {
      continue;
    }
    if (typeof v === 'string') upstreamHeaders[lower] = v;
  }

  <span class="tok-comment">// Step 2: Validate JWT on protected routes (Bearer header ONLY; ignore ?jwt= query)</span>
  if (route.requireJwt) {
    const authHeader = typeof req.headers['authorization'] === 'string' ? req.headers['authorization'] : '';
    if (!authHeader.startsWith('Bearer ')) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Unauthorized', detail: 'Missing Bearer token' }));
      return;
    }
    const token = authHeader.slice(7).trim();
    try {
      const { header, payload } = await verifyJwtAtGateway(token);
      <span class="tok-comment">// Translate verified claims into trusted X-User-* headers &amp; strip raw Authorization</span>
      delete upstreamHeaders['authorization'];
      upstreamHeaders['x-user-id'] = String(payload.sub);
      upstreamHeaders['x-user-role'] = String(payload.role ?? 'student');
      upstreamHeaders['x-user-campus'] = String(payload.campus ?? 'unknown');
      upstreamHeaders['x-jwt-id'] = String(payload.jti ?? '');
      upstreamHeaders['x-auth-issuer'] = String(payload.iss);
      upstreamHeaders['x-auth-kid'] = String(header.kid);
    } catch (err) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Unauthorized', detail: err.message }));
      return;
    }
  } else {
    <span class="tok-comment">// Public route: also drop Authorization so backend does not accidentally decode unverified JWT</span>
    delete upstreamHeaders['authorization'];
  }

  upstreamHeaders['x-gateway-proof'] = INTERNAL_GW_PROOF;
  const forwardedPath = url.pathname.slice(route.prefix.length) || '/';
  const upstream = await fetch(&#96;http://127.0.0.1:&#36;{route.port}&#36;{forwardedPath}&#96;, {
    method: req.method,
    headers: upstreamHeaders,
  });
  const body = await upstream.text();
  res.writeHead(upstream.status, {
    'content-type': 'application/json',
    'x-matched-route': route.name,
  });
  res.end(body);
});

async function main() {
  const hardTimeout = setTimeout(() =&gt; {
    console.error('TIMEOUT: force exit after 15s');
    process.exit(1);
  }, 15000);
  hardTimeout.unref();

  await Promise.all([
    listen(authService, PORT_AUTH),
    listen(roomsService, PORT_ROOMS),
    listen(bookingsService, PORT_BOOKINGS),
    listen(gatewayServer, PORT_GW),
  ]);

  try {
    await refreshJwks(true);
    const now = Math.floor(Date.now() / 1000);

    const khanhTokenV1 = signRs256(
      {
        iss: EXPECTED_ISS,
        aud: EXPECTED_AUD,
        sub: 'sv_khanh',
        role: 'student',
        campus: 'univ-c01',
        jti: 'jwt-khanh-001',
        iat: now,
        nbf: now,
        exp: now + 900,
      },
      activeSigningKey,
    );

    console.log('=== PHASE 1: CENTRALIZED JWT CHECK + X-USER-* HEADERS + 401 VS 403 ===');
    const rOwn = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings/bk-101&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{khanhTokenV1}&#96; },
    });
    console.log(&#96;1.1 Student sv_khanh owns bk-101 -&gt; HTTP &#36;{rOwn.status} | &#36;{await rOwn.text()}&#96;);

    const rOther = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings/bk-202&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{khanhTokenV1}&#96; },
    });
    console.log(&#96;1.2 Student sv_khanh reads sv_minh's bk-202 (BOLA) -&gt; HTTP &#36;{rOther.status} | &#36;{await rOther.text()}&#96;);

    const rPub = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/rooms&#96;);
    console.log(&#96;1.3 Public route /api/rooms -&gt; HTTP &#36;{rPub.status} | &#36;{await rPub.text()}&#96;);

    console.log('&#92;n=== PHASE 2: INVALID TOKENS BLOCKED AT GATEWAY (0 UPSTREAM HITS) ===');
    const hitsBeforeBad = upstreamHitCount;

    const expiredOld = signRs256(
      { iss: EXPECTED_ISS, aud: EXPECTED_AUD, sub: 'sv_khanh', role: 'student', iat: now - 1000, nbf: now - 1000, exp: now - 120 },
      activeSigningKey,
    );
    const expiredWithinSkew = signRs256(
      { iss: EXPECTED_ISS, aud: EXPECTED_AUD, sub: 'sv_khanh', role: 'student', iat: now - 910, nbf: now - 910, exp: now - 10 },
      activeSigningKey,
    );
    const futureNbf = signRs256(
      { iss: EXPECTED_ISS, aud: EXPECTED_AUD, sub: 'sv_khanh', role: 'student', iat: now, nbf: now + 120, exp: now + 900 },
      activeSigningKey,
    );
    const wrongAud = signRs256(
      { iss: EXPECTED_ISS, aud: 'labflow-sandbox', sub: 'sv_khanh', role: 'student', iat: now, nbf: now, exp: now + 900 },
      activeSigningKey,
    );
    const [h0, , s0] = khanhTokenV1.split('.');
    const tamperedPayload = b64urlJson({
      iss: EXPECTED_ISS,
      aud: EXPECTED_AUD,
      sub: 'sv_khanh',
      role: 'lecturer',
      exp: now + 900,
    });
    const tamperedToken = &#96;&#36;{h0}.&#36;{tamperedPayload}.&#36;{s0}&#96;;

    const badCases = [
      ['2.1 Missing Authorization header', null],
      ['2.2 Expired 120s ago (&gt;30s skew)', expiredOld],
      ['2.3 Future nbf (+120s)', futureNbf],
      ['2.4 Wrong aud (labflow-sandbox)', wrongAud],
      ['2.5 Tampered role-&gt;lecturer', tamperedToken],
    ];
    for (const [label, tok] of badCases) {
      const headers = tok ? { Authorization: &#96;Bearer &#36;{tok}&#96; } : {};
      const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings&#96;, { headers });
      console.log(&#96;&#36;{label} -&gt; HTTP &#36;{r.status} | &#36;{await r.text()}&#96;);
    }
    const hitsAfterBad = upstreamHitCount;
    console.log(&#96;Upstream hits during 5 bad-token calls: &#36;{hitsAfterBad - hitsBeforeBad} (expected 0)&#96;);

    const rSkew = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{expiredWithinSkew}&#96; },
    });
    console.log(&#96;2.6 Expired 10s ago (within 30s clock skew) -&gt; HTTP &#36;{rSkew.status} | &#36;{await rSkew.text()}&#96;);

    console.log('&#92;n=== PHASE 3: ZERO-DOWNTIME JWKS KEY ROTATION (lf-rs-2026-01 -&gt; lf-rs-2026-02) ===');
    publishedKeys = [keyV1, keyV2];
    activeSigningKey = keyV2;
    await new Promise((r) =&gt; setTimeout(r, 120));

    const lecturerTokenV2 = signRs256(
      {
        iss: EXPECTED_ISS,
        aud: EXPECTED_AUD,
        sub: 'gv_lan',
        role: 'lecturer',
        campus: 'univ-c01',
        jti: 'jwt-lan-002',
        iat: now,
        nbf: now,
        exp: now + 900,
      },
      activeSigningKey,
    );

    const rOldDuringOverlap = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings/bk-101&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{khanhTokenV1}&#96; },
    });
    const [rNewDuringOverlap1, rNewDuringOverlap2] = await Promise.all([
      fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings/bk-202&#96;, {
        headers: { Authorization: &#96;Bearer &#36;{lecturerTokenV2}&#96; },
      }),
      fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings/bk-202&#96;, {
        headers: { Authorization: &#96;Bearer &#36;{lecturerTokenV2}&#96; },
      }),
    ]);
    console.log(&#96;3.1 Overlap window | sv_khanh (key-01) -&gt; HTTP &#36;{rOldDuringOverlap.status}&#96;);
    console.log(&#96;3.2 Overlap window | gv_lan   (key-02) x2 concurrent -&gt; HTTP &#36;{rNewDuringOverlap1.status} &amp; &#36;{rNewDuringOverlap2.status} | &#36;{await rNewDuringOverlap1.text()}&#96;);
    console.log(&#96;    JWKS fetches so far: &#36;{jwksFetchCount} (single-flight auto-refreshed once on new kid)&#96;);

    publishedKeys = [keyV2];
    await refreshJwks(true);

    const rOldRetired = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings/bk-101&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{khanhTokenV1}&#96; },
    });
    const rNewAfterRetire = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings/bk-202&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{lecturerTokenV2}&#96; },
    });
    console.log(&#96;3.3 After retiring key-01 | sv_khanh (key-01) -&gt; HTTP &#36;{rOldRetired.status} | &#36;{await rOldRetired.text()}&#96;);
    console.log(&#96;3.4 After retiring key-01 | gv_lan   (key-02) -&gt; HTTP &#36;{rNewAfterRetire.status}&#96;);
  } finally {
    await Promise.all([
      close(gatewayServer),
      close(bookingsService),
      close(roomsService),
      close(authService),
    ]);
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>

<div class="out">=== PHASE 1: CENTRALIZED JWT CHECK + X-USER-* HEADERS + 401 VS 403 ===
1.1 Student sv_khanh owns bk-101 -&gt; HTTP 200 | {"service":"bookings-spring","upstreamSawRawJwt":false,"forwardedUser":{"id":"sv_khanh","role":"student","jwtId":"jwt-khanh-001"},"booking":{"id":"bk-101","room":"Lab-IoT-B301","ownerId":"sv_khanh","slot":"09:00-11:00"}}
1.2 Student sv_khanh reads sv_minh's bk-202 (BOLA) -&gt; HTTP 403 | {"error":"FORBIDDEN_BOLA","message":"User sv_khanh (student) cannot view booking owned by sv_minh"}
1.3 Public route /api/rooms -&gt; HTTP 200 | {"service":"rooms-node","path":"/","upstreamSawRawJwt":false,"user":{"id":null,"role":"guest","campus":null},"rooms":["Lab-IoT-B301","Lab-AI-C204"]}

=== PHASE 2: INVALID TOKENS BLOCKED AT GATEWAY (0 UPSTREAM HITS) ===
2.1 Missing Authorization header -&gt; HTTP 401 | {"message":"Unauthorized","detail":"Missing Bearer token"}
2.2 Expired 120s ago (&gt;30s skew) -&gt; HTTP 401 | {"message":"Unauthorized","detail":"Token expired"}
2.3 Future nbf (+120s) -&gt; HTTP 401 | {"message":"Unauthorized","detail":"Token not yet valid (nbf)"}
2.4 Wrong aud (labflow-sandbox) -&gt; HTTP 401 | {"message":"Unauthorized","detail":"Invalid aud: labflow-sandbox"}
2.5 Tampered role-&gt;lecturer -&gt; HTTP 401 | {"message":"Unauthorized","detail":"Invalid signature"}
Upstream hits during 5 bad-token calls: 0 (expected 0)
2.6 Expired 10s ago (within 30s clock skew) -&gt; HTTP 200 | {"service":"bookings-spring","upstreamSawRawJwt":false,"forwardedUser":{"id":"sv_khanh","role":"student"},"visibleCount":1}

=== PHASE 3: ZERO-DOWNTIME JWKS KEY ROTATION (lf-rs-2026-01 -&gt; lf-rs-2026-02) ===
3.1 Overlap window | sv_khanh (key-01) -&gt; HTTP 200
3.2 Overlap window | gv_lan   (key-02) x2 concurrent -&gt; HTTP 200 &amp; 200 | {"service":"bookings-spring","upstreamSawRawJwt":false,"forwardedUser":{"id":"gv_lan","role":"lecturer","jwtId":"jwt-lan-002"},"booking":{"id":"bk-202","room":"Lab-AI-C204","ownerId":"sv_minh","slot":"13:30-15:30"}}
    JWKS fetches so far: 2 (single-flight auto-refreshed once on new kid)
3.3 After retiring key-01 | sv_khanh (key-01) -&gt; HTTP 401 | {"message":"Unauthorized","detail":"Unknown signing key kid=lf-rs-2026-01"}
3.4 After retiring key-01 | gv_lan   (key-02) -&gt; HTTP 200</div>

<p>Read every phase carefully: in Phase 1, <code>upstreamSawRawJwt: false</code> confirms the backend never even touched the raw Bearer token yet still enforced <code>403 FORBIDDEN_BOLA</code> when <code>sv_khanh</code> requested <code>sv_minh</code>&#39;s booking; in Phase 2, all five bad tokens died at the door with <strong><code>0</code> upstream hits</strong>, while a token 10 seconds past <code>exp</code> (inside Demo 1&#39;s 30-second clock skew — remember Kong OSS&#39;s <code>jwt</code> plugin has no leeway and would return <code>401</code> immediately) still passed smoothly; in Phase 3, both <code>lf-rs-2026-01</code> and two concurrent <code>lf-rs-2026-02</code> requests succeeded during the overlap window while sharing a single JWKS refresh (<code>JWKS fetches so far: 2</code>) before retiring key 1 cleanly cut off old tokens with <code>401</code>. (Note: in production responses, return a generic <code>{"message":"Unauthorized"}</code> to external clients and write the detailed failure reason only to server-side security logs!)</p>

<p><strong>Demo 2 — Five real gateway JWT misconfigurations and spoofing attacks side by side (<code>vulnGateway</code> vs <code>safeGateway</code>):</strong> Save and run <code>chay/api-gateway-2-2-jwt/02-jwt-gateway-traps-and-spoofing.mjs</code> (only targeting <code>127.0.0.1</code>!):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-2-2-jwt/02-jwt-gateway-traps-and-spoofing.mjs</span>
<span class="tok-comment">// Demonstrates 5 real-world JWT gateway misconfigurations &amp; attacks on 127.0.0.1:</span>
<span class="tok-comment">//   Trap 1: Forgetting claims_to_verify: [exp] (Kong OSS default!) -&gt; expired JWT passes</span>
<span class="tok-comment">//   Trap 2: Allowing ?jwt= in URL query string (Kong OSS default!) -&gt; JWT leaks into access logs</span>
<span class="tok-comment">//   Trap 3: Public route not stripping client X-User-Role: admin -&gt; instant privilege escalation</span>
<span class="tok-comment">//   Trap 4: Protected route appending instead of stripping X-User-Role -&gt; duplicate-header smuggling</span>
<span class="tok-comment">//   Trap 5: Direct-to-backend bypass (open port vs gateway-proof locked backend)</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-2-2-jwt/02-jwt-gateway-traps-and-spoofing.mjs</span>

import http from 'node:http';
import crypto from 'node:crypto';

const PORT_BACKEND_OPEN = 21444;
const PORT_BACKEND_LOCKED = 21445;
const PORT_GW_VULN = 21446;
const PORT_GW_SAFE = 21447;

const INTERNAL_GW_PROOF = 'gw_jwt_edge_proof_v1';

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

function b64urlJson(obj) {
  return Buffer.from(JSON.stringify(obj), 'utf8').toString('base64url');
}

const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });

function signRs256(payload) {
  const h = b64urlJson({ alg: 'RS256', typ: 'JWT', kid: 'lf-rs-2026-01' });
  const p = b64urlJson(payload);
  const sig = crypto.sign('RSA-SHA256', Buffer.from(&#96;&#36;{h}.&#36;{p}&#96;, 'utf8'), privateKey).toString('base64url');
  return &#96;&#36;{h}.&#36;{p}.&#36;{sig}&#96;;
}

function verifyRs256(token, { verifyExp }) {
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    throw new Error('Malformed JWT');
  }
  const [h, p, s] = parts;
  const header = JSON.parse(Buffer.from(h, 'base64url').toString('utf8'));
  const payload = JSON.parse(Buffer.from(p, 'base64url').toString('utf8'));
  if (header.alg !== 'RS256') throw new Error('Bad alg');
  const valid = crypto.verify(
    'RSA-SHA256',
    Buffer.from(&#96;&#36;{h}.&#36;{p}&#96;, 'utf8'),
    publicKey,
    Buffer.from(s, 'base64url'),
  );
  if (!valid) throw new Error('Bad signature');
  if (verifyExp) {
    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== 'number' || now &gt;= payload.exp) {
      throw new Error('Token expired');
    }
  }
  return payload;
}

<span class="tok-comment">// Simulates a backend that splits a comma-joined header value and reads the FIRST element</span>
<span class="tok-comment">// (e.g., raw.split(',')[0] or comma-splitting bindings like @RequestHeader List&lt;String&gt;).</span>
function readFirstHeaderValue(rawValue) {
  if (!rawValue) return 'guest';
  return String(rawValue).split(',')[0].trim();
}

function createBackend({ requireProof }) {
  return http.createServer((req, res) =&gt; {
    if (requireProof &amp;&amp; req.headers['x-gateway-proof'] !== INTERNAL_GW_PROOF) {
      res.writeHead(403, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'Direct backend access forbidden — must arrive via API Gateway' }));
      return;
    }
    const rawRoleHeader = req.headers['x-user-role'] ?? null;
    const effectiveRole = readFirstHeaderValue(rawRoleHeader);
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        path: req.url,
        userId: readFirstHeaderValue(req.headers['x-user-id']),
        rawRoleHeader,
        effectiveRole,
        isAdmin: effectiveRole === 'admin',
      }),
    );
  });
}

const openBackend = createBackend({ requireProof: false });
const lockedBackend = createBackend({ requireProof: true });
const accessLogs = [];

<span class="tok-comment">// Misconfigured gateway: verifyExp=false, ?jwt= allowed, no public strip, appends X-User-Role</span>
const vulnGateway = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url ?? '/', &#96;http://127.0.0.1:&#36;{PORT_GW_VULN}&#96;);
  accessLogs.push(&#96;[vuln-gw] &#36;{req.method} &#36;{url.pathname}&#36;{url.search}&#96;);

  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) {
    if (k.toLowerCase() !== 'host' &amp;&amp; typeof v === 'string') headers[k.toLowerCase()] = v;
  }

  if (url.pathname.startsWith('/api/bookings')) {
    const auth = typeof req.headers['authorization'] === 'string' ? req.headers['authorization'] : '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : (url.searchParams.get('jwt') ?? '');
    if (!token) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Unauthorized' }));
      return;
    }
    try {
      const claims = verifyRs256(token, { verifyExp: false });
      <span class="tok-comment">// BUG: appends instead of stripping/overwriting client-supplied X-User-Role!</span>
      headers['x-user-id'] = headers['x-user-id']
        ? &#96;&#36;{headers['x-user-id']}, &#36;{claims.sub}&#96;
        : String(claims.sub);
      headers['x-user-role'] = headers['x-user-role']
        ? &#96;&#36;{headers['x-user-role']}, &#36;{claims.role}&#96;
        : String(claims.role);
    } catch (err) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Unauthorized', detail: err.message }));
      return;
    }
  }

  const upstream = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BACKEND_OPEN}&#36;{url.pathname}&#96;, { headers });
  res.writeHead(upstream.status, { 'content-type': 'application/json' });
  res.end(await upstream.text());
});

<span class="tok-comment">// Hardened gateway: verifyExp=true, Bearer-only, strips client X-User-* everywhere first</span>
const safeGateway = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url ?? '/', &#96;http://127.0.0.1:&#36;{PORT_GW_SAFE}&#96;);
  accessLogs.push(&#96;[safe-gw] &#36;{req.method} &#36;{url.pathname} (query redacted)&#96;);

  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) {
    const lower = k.toLowerCase();
    if (
      lower === 'host' ||
      lower.startsWith('x-user-') ||
      lower.startsWith('x-auth-') ||
      lower.startsWith('x-consumer-') ||
      lower === 'x-gateway-proof'
    ) {
      continue;
    }
    if (typeof v === 'string') headers[lower] = v;
  }

  if (url.pathname.startsWith('/api/bookings')) {
    const auth = typeof req.headers['authorization'] === 'string' ? req.headers['authorization'] : '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
    if (!token) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Unauthorized' }));
      return;
    }
    try {
      const claims = verifyRs256(token, { verifyExp: true });
      delete headers['authorization'];
      headers['x-user-id'] = String(claims.sub);
      headers['x-user-role'] = String(claims.role);
    } catch (err) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Unauthorized', detail: err.message }));
      return;
    }
  } else {
    delete headers['authorization'];
  }

  headers['x-gateway-proof'] = INTERNAL_GW_PROOF;
  const upstream = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BACKEND_LOCKED}&#36;{url.pathname}&#96;, { headers });
  res.writeHead(upstream.status, { 'content-type': 'application/json' });
  res.end(await upstream.text());
});

async function main() {
  const hardTimeout = setTimeout(() =&gt; {
    console.error('TIMEOUT: force exit after 15s');
    process.exit(1);
  }, 15000);
  hardTimeout.unref();

  await Promise.all([
    listen(openBackend, PORT_BACKEND_OPEN),
    listen(lockedBackend, PORT_BACKEND_LOCKED),
    listen(vulnGateway, PORT_GW_VULN),
    listen(safeGateway, PORT_GW_SAFE),
  ]);

  try {
    const now = Math.floor(Date.now() / 1000);
    const validStudentJwt = signRs256({ sub: 'sv_khanh', role: 'student', iat: now, exp: now + 900 });
    const expiredStudentJwt = signRs256({ sub: 'sv_khanh', role: 'student', iat: now - 7200, exp: now - 3600 });

    console.log('=== TRAP 1: FORGETTING claims_to_verify: [exp] (EXPIRED JWT 1 HOUR AGO) ===');
    const t1Vuln = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_VULN}/api/bookings&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{expiredStudentJwt}&#96; },
    });
    const t1Safe = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_SAFE}/api/bookings&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{expiredStudentJwt}&#96; },
    });
    console.log(&#96;Vuln gateway -&gt; HTTP &#36;{t1Vuln.status} | &#36;{await t1Vuln.text()}&#96;);
    console.log(&#96;Safe gateway -&gt; HTTP &#36;{t1Safe.status} | &#36;{await t1Safe.text()}&#96;);

    console.log('&#92;n=== TRAP 2: JWT IN URL QUERY STRING (?jwt=...) LEAKING TO ACCESS LOGS ===');
    const logIdxBefore = accessLogs.length;
    const t2Vuln = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_VULN}/api/bookings?jwt=&#36;{validStudentJwt}&#96;);
    const t2Safe = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_SAFE}/api/bookings?jwt=&#36;{validStudentJwt}&#96;);
    console.log(&#96;Vuln gateway -&gt; HTTP &#36;{t2Vuln.status} | log: &#36;{accessLogs[logIdxBefore].slice(0, 82)}...&#96;);
    console.log(&#96;Safe gateway -&gt; HTTP &#36;{t2Safe.status} | log: &#36;{accessLogs[logIdxBefore + 1]}&#96;);

    console.log('&#92;n=== TRAP 3: SPOOFING X-User-Role: admin ON PUBLIC ROUTE (/api/rooms) ===');
    const t3Vuln = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_VULN}/api/rooms&#96;, {
      headers: { 'x-user-id': 'attacker', 'x-user-role': 'admin' },
    }).then((r) =&gt; r.json());
    const t3Safe = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_SAFE}/api/rooms&#96;, {
      headers: { 'x-user-id': 'attacker', 'x-user-role': 'admin' },
    }).then((r) =&gt; r.json());
    console.log(&#96;Vuln gateway -&gt; userId=&#36;{t3Vuln.userId} effectiveRole=&#36;{t3Vuln.effectiveRole} isAdmin=&#36;{t3Vuln.isAdmin}&#96;);
    console.log(&#96;Safe gateway -&gt; userId=&#36;{t3Safe.userId} effectiveRole=&#36;{t3Safe.effectiveRole} isAdmin=&#36;{t3Safe.isAdmin}&#96;);

    console.log('&#92;n=== TRAP 4: DUPLICATE-HEADER SMUGGLING ON PROTECTED ROUTE (ADD VS STRIP-AND-SET) ===');
    const t4Vuln = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_VULN}/api/bookings&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{validStudentJwt}&#96;, 'x-user-role': 'admin' },
    }).then((r) =&gt; r.json());
    const t4Safe = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_SAFE}/api/bookings&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{validStudentJwt}&#96;, 'x-user-role': 'admin' },
    }).then((r) =&gt; r.json());
    console.log(
      &#96;Vuln gateway -&gt; rawRoleHeader="&#36;{t4Vuln.rawRoleHeader}" effectiveRole=&#36;{t4Vuln.effectiveRole} isAdmin=&#36;{t4Vuln.isAdmin}&#96;,
    );
    console.log(
      &#96;Safe gateway -&gt; rawRoleHeader="&#36;{t4Safe.rawRoleHeader}" effectiveRole=&#36;{t4Safe.effectiveRole} isAdmin=&#36;{t4Safe.isAdmin}&#96;,
    );

    console.log('&#92;n=== TRAP 5: BYPASSING GATEWAY TO CALL BACKEND DIRECTLY (:21444 OPEN VS :21445 LOCKED) ===');
    const t5Open = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BACKEND_OPEN}/api/bookings&#96;, {
      headers: { 'x-user-id': 'attacker', 'x-user-role': 'admin' },
    });
    const t5Locked = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BACKEND_LOCKED}/api/bookings&#96;, {
      headers: { 'x-user-id': 'attacker', 'x-user-role': 'admin' },
    });
    console.log(&#96;Open backend   -&gt; HTTP &#36;{t5Open.status} | &#36;{await t5Open.text()}&#96;);
    console.log(&#96;Locked backend -&gt; HTTP &#36;{t5Locked.status} | &#36;{await t5Locked.text()}&#96;);
  } finally {
    await Promise.all([
      close(openBackend),
      close(lockedBackend),
      close(vulnGateway),
      close(safeGateway),
    ]);
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>

<div class="out">=== TRAP 1: FORGETTING claims_to_verify: [exp] (EXPIRED JWT 1 HOUR AGO) ===
Vuln gateway -&gt; HTTP 200 | {"path":"/api/bookings","userId":"sv_khanh","rawRoleHeader":"student","effectiveRole":"student","isAdmin":false}
Safe gateway -&gt; HTTP 401 | {"message":"Unauthorized","detail":"Token expired"}

=== TRAP 2: JWT IN URL QUERY STRING (?jwt=...) LEAKING TO ACCESS LOGS ===
Vuln gateway -&gt; HTTP 200 | log: [vuln-gw] GET /api/bookings?jwt=eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6ImxmLX...
Safe gateway -&gt; HTTP 401 | log: [safe-gw] GET /api/bookings (query redacted)

=== TRAP 3: SPOOFING X-User-Role: admin ON PUBLIC ROUTE (/api/rooms) ===
Vuln gateway -&gt; userId=attacker effectiveRole=admin isAdmin=true
Safe gateway -&gt; userId=guest effectiveRole=guest isAdmin=false

=== TRAP 4: DUPLICATE-HEADER SMUGGLING ON PROTECTED ROUTE (ADD VS STRIP-AND-SET) ===
Vuln gateway -&gt; rawRoleHeader="admin, student" effectiveRole=admin isAdmin=true
Safe gateway -&gt; rawRoleHeader="student" effectiveRole=student isAdmin=false

=== TRAP 5: BYPASSING GATEWAY TO CALL BACKEND DIRECTLY (:21444 OPEN VS :21445 LOCKED) ===
Open backend   -&gt; HTTP 200 | {"path":"/api/bookings","userId":"attacker","rawRoleHeader":"admin","effectiveRole":"admin","isAdmin":true}
Locked backend -&gt; HTTP 403 | {"error":"Direct backend access forbidden — must arrive via API Gateway"}</div>

<p><strong>Equivalent Kong 3.9 OSS setup (DB-less <code>kong.yml</code> + <code>curl</code> commands):</strong> <em>(This section was not run on the authoring machine because Docker and Kong are not installed here; the equivalent gateway behavior ran live in Demo 1 and Demo 2 above. Run this on your own machine using the <code>kong:3.9</code> container from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a>.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS DB-less config: hardened RS256 jwt plugin + client identity header scrubbing</span>
<span class="tok-comment"># Generate a local RSA keypair on your laptop:</span>
<span class="tok-comment">#   openssl genrsa -out labflow-private.pem 2048</span>
<span class="tok-comment">#   openssl rsa -in labflow-private.pem -pubout -out labflow-public.pem</span>
<span class="tok-comment"># Put ONLY labflow-public.pem here; keep labflow-private.pem exclusively inside auth-service!</span>
_format_version: "3.0"

services:
  - name: rooms-service
    url: http://host.docker.internal:3001
    routes:
      - name: rooms-public-route
        paths: ["/api/rooms"]
        strip_path: true
        plugins:
          <span class="tok-comment"># Public route (no jwt plugin): scrub every client-forged identity/proof/Bearer header.</span>
          <span class="tok-comment"># NOTE: request-transformer does NOT support wildcards like X-User-* — list each header explicitly!</span>
          - name: request-transformer
            config:
              remove:
                headers:
                  - Authorization
                  - X-User-Id
                  - X-User-Role
                  - X-User-Campus
                  - X-Jwt-Id
                  - X-Gateway-Proof
                  - X-Consumer-ID
                  - X-Consumer-Custom-ID
                  - X-Consumer-Username
                  - X-Credential-Identifier

  - name: bookings-service
    url: http://host.docker.internal:8081
    routes:
      - name: bookings-jwt-route
        paths: ["/api/bookings"]
        strip_path: true
        plugins:
          - name: jwt
            config:
              header_names:
                - authorization
              uri_param_names: []        <span class="tok-comment"># Hardened: disable ?jwt= in URLs (default is ["jwt"]!)</span>
              cookie_names: []
              key_claim_name: iss        <span class="tok-comment"># Matches jwt_secrets[].key below</span>
              claims_to_verify:
                - exp                    <span class="tok-comment"># Hardened: MUST list exp &amp; nbf (default is empty!)</span>
                - nbf                    <span class="tok-comment"># Every listed claim is MANDATORY (missing nbf -&gt; 401)</span>
              maximum_expiration: 3600   <span class="tok-comment"># Safety cap: reject tokens with &gt;3600s remaining at request time</span>
              run_on_preflight: false
          <span class="tok-comment"># Protected route MUST ALSO scrub client-supplied X-User-* / proof headers!</span>
          <span class="tok-comment"># Do NOT list X-Consumer-* here (jwt runs before request-transformer and sets X-Consumer-*).</span>
          <span class="tok-comment"># Again, request-transformer cannot match wildcard X-User-*, so list every header explicitly.</span>
          - name: request-transformer
            config:
              remove:
                headers:
                  - X-User-Id
                  - X-User-Role
                  - X-User-Campus
                  - X-Jwt-Id
                  - X-Gateway-Proof
          <span class="tok-comment"># To extract sub/role and enforce aud on Kong OSS (Pattern B), add the post-function</span>
          <span class="tok-comment"># plugin shown earlier: post-function runs AFTER request-transformer and overwrites</span>
          <span class="tok-comment"># X-User-Id / X-User-Role via set_header after client copies have been stripped.</span>

consumers:
  - username: labflow-auth-issuer
    custom_id: issuer_labflow_id
    jwt_secrets:
      - key: https://auth.labflow.local
        algorithm: RS256
        rsa_public_key: |
          -----BEGIN PUBLIC KEY-----
          &lt;PASTE_YOUR_LABFLOW_PUBLIC_PEM_HERE&gt;
          -----END PUBLIC KEY-----</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Verification commands against your local Kong 3.9 container (:8000 proxy, :8001 Admin API on 127.0.0.1)</span>
<span class="tok-comment"># (Not executed on the authoring machine — requires Docker + Kong 3.9)</span>

<span class="tok-comment"># 1) Reload declarative config atomically</span>
curl -fsS -X POST http://127.0.0.1:8001/config -F config=@kong.yml

<span class="tok-comment"># 2) Missing token -&gt; you will see HTTP 401 Unauthorized (upstream is never called)</span>
curl -i http://127.0.0.1:8000/api/bookings

<span class="tok-comment"># 3) Valid RS256 token placed in URL query (?jwt=...) -&gt; HTTP 401 (blocked by uri_param_names: [])</span>
curl -i "http://127.0.0.1:8000/api/bookings?jwt=&lt;VALID_RS256_JWT&gt;"

<span class="tok-comment"># 4) Expired RS256 token in Authorization header -&gt; HTTP 401 (blocked by claims_to_verify: [exp, nbf])</span>
curl -i -H "Authorization: Bearer &lt;EXPIRED_RS256_JWT&gt;" http://127.0.0.1:8000/api/bookings

<span class="tok-comment"># 5) Valid RS256 token (MUST include iss = https://auth.labflow.local, numeric nbf &lt;= now,</span>
<span class="tok-comment">#    and exp &lt;= now + 3600; omitting nbf returns 401 "nbf must be a number") -&gt; HTTP 200 OK;</span>
<span class="tok-comment">#    upstream receives X-Consumer-Username: labflow-auth-issuer, verified Authorization, and NO client X-User-*</span>
curl -i -H "Authorization: Bearer &lt;VALID_RS256_JWT&gt;" http://127.0.0.1:8000/api/bookings

<span class="tok-comment"># 6) Forged X-User-Role on public route -&gt; HTTP 200 OK, and backend sees NO X-User-Role header</span>
curl -i -H "X-User-Role: admin" http://127.0.0.1:8000/api/rooms</code></pre>

<p><strong>What you will observe on your Docker setup:</strong> Commands 2, 3, and 4 all return <code>401 Unauthorized</code> straight from Kong without hitting your backend container; command 5 returns <code>200 OK</code> with <code>X-Consumer-Username: labflow-auth-issuer</code> and the Kong-verified <code>Authorization</code> header (while stripping any client-forged <code>X-User-Role</code>, and returning <code>401</code> if your test token omits <code>nbf</code>); and command 6 returns <code>200 OK</code> while your backend logs confirm that both <code>X-User-Role</code> and any unverified <code>Authorization</code> header were stripped completely.</p>

<h3>The attacker&#39;s view, real-world lessons, and gateway defense checklist</h3>
<p>In the <strong>OWASP API Security Top 10 (2023)</strong>, misconfigured JWT validation at gateways maps directly to three top risks: <strong>API2:2023 Broken Authentication</strong> (unverified expiration, tokens leaked in URLs), <strong>API1:2023 Broken Object Level Authorization (BOLA)</strong> (assuming gateway authentication replaces object-ownership checks), and <strong>API5:2023 Broken Function Level Authorization (BFLA)</strong> (spoofed <code>X-User-Role: admin</code> reaching admin endpoints). Combine that with <strong>RFC 8725 (JWT Best Current Practices)</strong> and three gateway-specific attacker moves stand out:</p>
<ul>
  <li><strong>Abusing permissive plugin defaults:</strong> Attackers actively test old stolen JWTs against API gateways hoping someone omitted <code>claims_to_verify: [exp]</code>, and scan leaked proxy logs / <code>Referer</code> headers hoping <code>?jwt=</code> was left enabled.</li>
  <li><strong>Exploiting header-parser differentials:</strong> Sending <code>X-User-Role: admin</code> alongside a valid student JWT probes whether the gateway appends headers instead of stripping first — either producing two separate header lines (where Java&#39;s <code>request.getHeader()</code> reads <code>admin</code>) or a comma-joined <code>&quot;admin, student&quot;</code> line (where comma-splitting code like <code>split(&quot;,&quot;)[0]</code> or <code>@RequestHeader List&lt;String&gt;</code> reads <code>admin</code>).</li>
  <li><strong>Unknown-<code>kid</code> JWKS cache-busting DoS:</strong> Sending high-rate requests with random <code>kid</code> values tries to make an auto-refreshing gateway hammer the Identity Provider&#39;s <code>/.well-known/jwks.json</code> endpoint until login fails for everyone. Defend with an in-memory JWKS cache plus a refresh cooldown (as coded in Demo 1&#39;s <code>JWKS_REFRESH_COOLDOWN_MS</code>) and rate limiting (Chapter 3).</li>
</ul>

<div class="note-ct"><p><strong>Real lessons from <code>cuongthai.com</code>:</strong> Today <code>cuongthai.com</code> runs a single Express backend behind nginx on one VPS — so JWT checking rightly stays inside Express rather than adding a Kong layer for one monolith. Yet two real operational events from <code>cuongthai.com</code> apply the moment you run a multi-service gateway for LabFlow: (1) on <code>cuongthai.com</code>&#39;s LLM gateway, <code>401/403</code> errors trip a circuit breaker that rests the route for 10 minutes — illustrating why rotating JWT keys without an overlap window or ignoring clock skew can cascade into minutes of downtime; and (2) after the 02/07/2026 stale-build missing-route incident, <code>cuongthai.com</code> added post-deploy smoke tests — for a JWT gateway, your smoke test should automatically confirm <em>no token → <code>401</code></em>, <em>expired token → <code>401</code></em>, <em>forged <code>X-User-Role</code> → stripped</em>, and <em>valid token → <code>200</code></em>.</p></div>

<h3>How companies run this in production</h3>
<ul>
  <li><strong>Gateway JWT policy lives in Git with mandatory review; private signing keys never touch the gateway:</strong> Route definitions, <code>claims_to_verify</code>, <code>uri_param_names: []</code>, and public-route header-stripping rules go through Pull Requests. Only <code>auth-service</code> holds the private signing key in Vault/KMS; Kong only receives the public key.</li>
  <li><strong>Automated negative auth tests on staging before production:</strong> CI runs smoke tests against staging proving that missing tokens, expired tokens, wrong-<code>aud</code> tokens, <code>?jwt=</code> query tokens, and forged <code>X-User-Role</code> headers are rejected or stripped before traffic ever moves.</li>
  <li><strong>Never expose Kong Admin API (<code>:8001</code>) to the Internet:</strong> Anyone who can call <code>:8001</code> can attach their <em>own</em> RSA public key to your Consumer&#39;s <code>jwt_secrets</code> — and immediately mint valid admin JWTs accepted by your gateway (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>).</li>
  <li><strong>Short-lived access tokens (5–15 min) + scheduled asymmetric key rotation:</strong> Keeping access tokens short bounds the blast radius of a stolen token without forcing the gateway to query a database on every single request; overlap windows (<code>≥ max_ttl + clock_skew</code>) guarantee zero-downtime rotation.</li>
  <li><strong>Monitor <code>401</code> and <code>403</code> rates alongside p95 latency and <code>5xx</code> per route:</strong> A sudden spike in <code>401</code>s right after a release points to a key-rotation mismatch, wrong <code>iss</code>/<code>aud</code>, or NTP clock drift; a spike in <code>403</code>s on a single user ID often reveals BOLA enumeration probing (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>).</li>
  <li><strong>Canary auth tightening with written rollback criteria:</strong> Before disabling legacy <code>?jwt=</code> query tokens or tightening <code>maximum_expiration</code>, inspect gateway logs for legacy clients, roll out to a small slice first, and write clear rollback thresholds.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Why validate JWTs at the API Gateway instead of inside every microservice — and what security check does the microservice STILL have to do?&quot;</strong>
    <br /><em>Sample answer:</em> Validating at the gateway gives one consistent source of truth across Node.js, Spring Boot, and other stacks — one place to enforce signature, <code>exp</code>/<code>nbf</code>, and key rotation, while rejecting invalid tokens with <code>401</code> before they consume backend CPU. However, the gateway only proves <em>authentication</em> (who called); each microservice still must enforce fine-grained <em>authorization</em> — especially BOLA (OWASP API1:2023), verifying that <code>sv_khanh</code> actually owns <code>/api/bookings/bk-101</code> and returning <code>403 Forbidden</code> otherwise.
    <br /><em>Follow-up &quot;why&quot;:</em> &quot;Why shouldn&#39;t the API Gateway itself query the bookings database to check whether <code>sv_khanh</code> owns <code>bk-101</code>?&quot;
    <br /><em>Common mistake:</em> Claiming &quot;once Kong validates the JWT, the backend doesn&#39;t need any security checks&quot; — that opens the door wide to BOLA and BFLA.</li>
  <li><strong>[Fresher → 1–2 years] &quot;For gateway JWT validation, would you pick <code>HS256</code> or <code>RS256</code>/<code>ES256</code>, and how do you rotate keys with zero downtime?&quot;</strong>
    <br /><em>Sample answer:</em> Prefer asymmetric <code>RS256</code> or <code>ES256</code>: only the auth server keeps the private key to <em>sign</em> tokens, while the gateway only holds the <em>public</em> key to verify them — so a compromised gateway config cannot mint tokens. To rotate with zero downtime, publish Key 2 alongside Key 1 in JWKS (or Kong <code>jwt_secrets</code>), switch <code>auth-service</code> to sign new tokens with Key 2, wait at least <code>max_access_token_ttl + clock_skew</code> so all Key 1 tokens expire naturally, and only then remove Key 1.
    <br /><em>Follow-up &quot;why&quot;:</em> &quot;What happens if you enable Kong OSS&#39;s <code>jwt</code> plugin without configuring <code>claims_to_verify</code>?&quot;
    <br /><em>Common mistake:</em> Assuming Kong verifies <code>exp</code> automatically — in Kong OSS, <code>claims_to_verify</code> is empty by default, so expired tokens pass until you explicitly list <code>[exp, nbf]</code>.</li>
  <li><strong>[1–2 years] &quot;Your gateway strips the JWT and forwards <code>X-User-Id</code> and <code>X-User-Role</code> to Node.js and Spring Boot. Name three ways an attacker could forge <code>X-User-Role: admin</code> and how you close all three.&quot;</strong>
    <br /><em>Sample answer:</em> (1) Sending <code>X-User-Role: admin</code> to a <em>public</em> route where the JWT plugin does not run — fix by stripping all client <code>X-User-*</code> / <code>X-Auth-*</code> headers on every route, including public routes. (2) Sending <code>X-User-Role: admin</code> alongside a valid student JWT when the gateway uses header <em>append</em> instead of <em>strip-and-replace</em>: if two separate header lines reach the backend (client&#39;s line first), Java&#39;s <code>request.getHeader()</code> returns <code>&quot;admin&quot;</code>; if merged into one line <code>&quot;admin, student&quot;</code>, <code>getHeader()</code> returns the whole string, which still escalates if code splits on commas (<code>split(&quot;,&quot;)[0]</code> or <code>@RequestHeader List&lt;String&gt;</code>) — fix by always deleting client identity headers before overwriting with verified ones. (3) Calling the backend port directly, bypassing the gateway — fix by isolating backends on a private internal network and enforcing mTLS between gateway and upstreams (Lesson 2.4).
    <br /><em>Follow-up &quot;why&quot;:</em> &quot;What if you choose Pattern A (forwarding the original <code>Authorization: Bearer</code> header) instead of <code>X-User-*</code> headers — does that eliminate the public-route trap?&quot;
    <br /><em>Common mistake:</em> Forgetting that on a public route, an unverified <code>Authorization</code> header forwarded untouched can trick a backend helper that calls <code>jwt.decode()</code> — you must strip unverified <code>Authorization</code> on public routes too!</li>
  <li><strong>[3+ years / System Design] &quot;You run 20 gateway nodes verifying 50,000 req/s of JWTs against JWKS, and security requires &#39;Log out of all devices&#39; to revoke access within seconds. How do you design this without turning the gateway into a DB bottleneck?&quot;</strong>
    <br /><em>Sample answer:</em> Keep signature verification 100% local in memory on each gateway node using a cached JWKS map with a cooldown/rate-limit on unknown-<code>kid</code> refreshes (preventing JWKS DoS). Keep access JWTs short-lived (5–10 minutes) so normal expiration bounds risk. For near-instant revocation on sensitive routes, pair stateless JWT checks with an ultra-fast in-memory Redis check (either a small <code>jti</code> denylist with TTL equal to remaining token lifetime, or a cached <code>user:{sub}:token_version</code> integer) — or switch edge clients to opaque Phantom Tokens that the gateway exchanges/introspects via Redis-cached introspection (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-3-oauth2-oidc">Lesson 2.3</a>), with explicit fail-closed vs fail-open policy if Redis blinks.
    <br /><em>Follow-up &quot;why&quot;:</em> &quot;Why shouldn&#39;t the gateway blindly refetch <code>/.well-known/jwks.json</code> every time a request arrives with an unknown <code>kid</code>?&quot;
    <br /><em>Common mistake:</em> Putting a PostgreSQL query inside every gateway request path — which destroys the whole latency and scalability advantage of stateless JWTs.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/api-gateway-2-2-jwt/01-gateway-jwt-and-claims.mjs</code> and trace all 3 phases: confirm <code>upstreamSawRawJwt: false</code> in Phase 1, verify <code>1.2</code> returns <code>HTTP 403 FORBIDDEN_BOLA</code> while <code>2.1</code>–<code>2.5</code> return <code>HTTP 401</code> with <code>0</code> upstream hits, and watch both <code>key-01</code> and <code>key-02</code> return <code>HTTP 200</code> during the overlap window in Phase 3.</li>
    <li>Open <code>chay/api-gateway-2-2-jwt/01-gateway-jwt-and-claims.mjs</code> and add a <code>2.7</code> check in Phase 2 that sends a token signed by a rogue attacker RSA keypair (generated with <code>generateRsaKey(&#39;lf-rs-2026-01&#39;)</code> — same <code>kid</code>, wrong private key!). Run the script and verify <code>verifyJwtAtGateway</code> rejects it with <code>HTTP 401</code> (<code>Invalid signature</code>) and <code>upstreamHitCount</code> increases by <code>0</code>. Restore the file afterward.</li>
    <li>In <code>chay/api-gateway-2-2-jwt/01-gateway-jwt-and-claims.mjs</code>, temporarily change <code>CLOCK_SKEW_SEC</code> from <code>30</code> to <code>5</code> and re-run: watch case <code>2.6</code> (expired 10s ago) flip from <code>HTTP 200</code> to <code>HTTP 401 Token expired</code>. Change it back to <code>30</code>.</li>
    <li>Run <code>node chay/api-gateway-2-2-jwt/02-jwt-gateway-traps-and-spoofing.mjs</code> and compare every <code>Vuln gateway</code> vs <code>Safe gateway</code> line across all 5 traps — pay special attention to Trap 4 (<code>rawRoleHeader=&quot;admin, student&quot;</code> vs <code>&quot;student&quot;</code>).</li>
    <li><em>Optional (if Docker is running on your laptop):</em> Generate an RSA keypair with <code>openssl</code>, paste the public PEM into the <code>kong.yml</code> block from this lesson, load it into your local <code>kong:3.9</code> container, mint a test RS256 JWT containing <code>iss</code>, numeric <code>nbf</code> (&lt;= now), and <code>exp</code> (with &lt;= 3600s remaining — remember <code>claims_to_verify: [exp, nbf]</code> requires both!), and run all 6 <code>curl</code> verification commands (plus try sending <code>-H &quot;X-User-Role: admin&quot;</code> on command 5 to confirm <code>request-transformer</code> strips it on the protected route too).</li>
  </ol>
  <p><strong>Done when:</strong> both Node scripts exit with code <code>0</code>; your rogue-key test with matching <code>kid</code> returns <code>HTTP 401 Invalid signature</code> with <code>0</code> upstream hits; shrinking <code>CLOCK_SKEW_SEC</code> to <code>5</code> flips case <code>2.6</code> from <code>200</code> to <code>401</code>; and you can explain why Trap 4 gave <code>isAdmin=true</code> on <code>vulnGateway</code> and <code>isAdmin=false</code> on <code>safeGateway</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">JWT plugin (Kong OSS)</span><span class="v">Built-in Kong plugin that verifies JWT signatures against Consumer <code>jwt_secrets</code> and enforces <code>exp</code>/<code>nbf</code> when listed in <code>claims_to_verify</code>.</span></div>
  <div class="kv"><span class="k">claims_to_verify</span><span class="v">Kong <code>jwt</code> plugin option (empty by default!) that must list <code>exp</code> and <code>nbf</code> so expired or not-yet-valid tokens are rejected; every listed claim also becomes mandatory on every token.</span></div>
  <div class="kv"><span class="k">key_claim_name</span><span class="v">The JWT payload claim (default <code>iss</code>) Kong OSS reads to match a token against a Consumer&#39;s <code>jwt_secrets[].key</code>.</span></div>
  <div class="kv"><span class="k">Asymmetric verification (RS256/ES256)</span><span class="v">Signing tokens with a private key kept only on <code>auth-service</code> while the gateway verifies using only the public key.</span></div>
  <div class="kv"><span class="k">Clock skew</span><span class="v">A small tolerance window (e.g., 5–30 seconds) accounting for minor time drift when checking <code>exp</code>/<code>nbf</code>; note Kong OSS&#39;s <code>jwt</code> plugin has no leeway option, so NTP sync and early client refresh are essential.</span></div>
  <div class="kv"><span class="k">Claim-to-Header propagation</span><span class="v">Translating verified JWT claims (<code>sub</code>, <code>role</code>) into trusted downstream headers (<code>X-User-Id</code>, <code>X-User-Role</code>) after stripping client copies.</span></div>
  <div class="kv"><span class="k">Duplicate-header smuggling</span><span class="v">Sending a forged <code>X-User-Role: admin</code> alongside a valid student JWT to exploit gateways that append headers instead of stripping first.</span></div>
  <div class="kv"><span class="k">BOLA (OWASP API1:2023)</span><span class="v">Broken Object Level Authorization: an authenticated user accessing another user&#39;s resource ID — prevented by service-level <code>403</code> ownership checks, not gateway <code>401</code> checks.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Validate JWTs once at the gateway for multi-service systems:</strong> keep signature, expiration, and key rotation consistent across Node.js and Spring Boot, and reject bad tokens with <code>401</code> before they ever hit backend containers.</li>
  <li><strong>Prefer asymmetric keys (<code>RS256</code>/<code>ES256</code>):</strong> the gateway only needs the public key, so a leaked gateway config cannot forge tokens; always rotate keys with an overlap window lasting at least <code>max_ttl + clock_skew</code>.</li>
  <li><strong>Never trust Kong 3.9 OSS <code>jwt</code> plugin defaults:</strong> always set <code>claims_to_verify: [exp, nbf]</code>, <code>uri_param_names: []</code>, <code>cookie_names: []</code>, <code>run_on_preflight: false</code>, and a sane <code>maximum_expiration</code>.</li>
  <li><strong>Know Kong OSS&#39;s real boundary:</strong> Kong OSS <code>jwt</code> uses static <code>jwt_secrets</code> (no auto-JWKS, no native <code>aud</code>/claim-to-header mapping, and no <code>hide_credentials</code>); plan either Pattern A (forward verified Bearer + strip on public routes) or Pattern B (<code>post-function</code>/custom plugin or paid <code>openid-connect</code>).</li>
  <li><strong>Lock down the downstream trust boundary:</strong> strip client <code>X-User-*</code> / <code>X-Auth-*</code> / <code>Authorization</code> on public routes, <em>strip-then-set</em> (never append!) on protected routes, isolate backend ports on a private network, and keep <code>403</code> BOLA ownership checks inside your services.</li>
  <li><strong>Need third-party login, auto-JWKS, or opaque-token introspection?</strong> Continue to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-3-oauth2-oidc">Lesson 2.3 — OAuth2 and OpenID Connect at the gateway</a>.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Official Documentation</span><span class="lc-sub">Reference for Kong Gateway entities and built-in OSS authentication plugins including jwt, request-transformer, and post-function.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less Mode &amp; Declarative Config</span><span class="lc-sub">How consumers and jwt_secrets (with RS256 rsa_public_key) are declared in _format_version: &quot;3.0&quot; YAML and reloaded via POST /config.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Configuration Reference</span><span class="lc-sub">Admin API binding rules (keep :8001 off the Internet so attackers cannot inject their own RSA public keys) and runtime settings.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Details API2:2023 Broken Authentication, API1:2023 BOLA, and API5:2023 BFLA — explaining why gateway 401 checks and service 403 checks work together.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Authentication &amp; Headers</span><span class="lc-sub">Reference for Authorization: Bearer headers, multi-value HTTP header semantics, and 401 Unauthorized vs 403 Forbidden.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.2 · Xác thực &amp; phân quyền ở tầng gateway</span>
<h2>Kiểm JWT một lần ở gateway để mọi service phía sau khỏi chép lại mã kiểm chữ ký, hạn và claim</h2>
<p class="lead">Ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Bài 2.1</a> bạn đã dùng API key và Consumer để nhận diện <em>ứng dụng hoặc máy gọi</em> như cụm cảm biến IoT hay backend đối tác B2B. Nhưng API key không phân biệt được sinh viên <code>sv_khanh</code> với giảng viên <code>gv_lan</code> đang đăng nhập LabFlow trên trình duyệt hay điện thoại. Với người dùng cuối, hệ thống dùng <strong>JWT (JSON Web Token — thẻ định danh JSON có chữ ký)</strong>. Bài này hướng dẫn cách kiểm chữ ký, hạn dùng và các <strong>claim (trường tuyên bố thông tin)</strong> của JWT <strong>một lần duy nhất ở tầng API Gateway</strong>, nắm rõ tuỳ chọn lẫn giới hạn thật của plugin <code>jwt</code> trên Kong 3.9 OSS, xoay khoá ký không đá văng người dùng, chuyển danh tính an toàn xuống Node.js và Spring Boot, và bịt sạch các bẫy giả mạo hay nhồi trùng header.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Web Security 4.3 (Những cái bẫy của JWT)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-4-7-lab-kiem-jwt">Authentication Lab 4 (Bộ xác minh JWT của LabFlow ID)</a> và <a href="/courses/authentication/learn?lessonSlug=auth-4-4-khoa-va-jwks">Authentication 4.4 (Khoá, kid, JWKS, và xoay vòng không ngừng dịch vụ)</a>: cấu trúc Base64URL (mã hoá ký tự chứ không phải mã hoá bí mật), các lỗi mật mã kinh điển như <code>alg: &quot;none&quot;</code>, nhầm lẫn thuật toán RS256→HS256, secret HMAC yếu, tiêm <code>kid</code> và cơ chế thu hồi bằng <code>jti</code> / refresh token. Bài này KHÔNG giảng lại phần ruột token đó — mà đi sâu hoàn toàn vào <strong>tập trung kiểm JWT ở tầng API Gateway, mặc định dễ chết và ranh giới của plugin <code>jwt</code> trên Kong 3.9 OSS, xoay khoá ở cổng, truyền danh tính người dùng xuống service Node.js &amp; Spring Boot và chống giả mạo header từ client</strong>.</p></div>

<h3>Vì sao kiểm JWT MỘT chỗ ở cổng — và khác gì với API key?</h3>
<p>Quay lại hình ảnh toà nhà văn phòng nhiều công ty. Ở Bài 2.1, API key giống chiếc thẻ từ cấp cho cả một công ty đối tác hoặc máy móc. Giờ hãy tưởng tượng hàng trăm sinh viên và giảng viên ra vào toà nhà mỗi ngày. Phòng quản lý thẻ trường (<code>auth-service</code>) cấp cho từng người một chiếc thẻ ra vào điện tử ngắn hạn (<strong>JWT</strong>) có đóng dấu nổi bất đối xứng (khoá riêng — private key), ghi rõ mã người dùng (<code>sub</code>), vai trò (<code>role</code>) và giờ hết hạn (<code>exp</code>). Bạn đứng trước hai lựa chọn kiến trúc: thuê bảo vệ cầm sổ hướng dẫn soi dấu ở <em>từng tầng một</em> (Node.js tầng 2, Spring Boot tầng 4, Notification tầng 6), hay <strong>soi dấu và hạn dùng MỘT LẦN ngay tại quầy lễ tân tầng trệt (API Gateway)</strong>?</p>
<p>Kiểm ngay ở quầy lễ tân thay đổi hẳn sức chịu đựng của hệ thống. Mọi tấm thẻ hết hạn, sai định dạng hay bị sửa chữ đều bị đuổi về bằng mã <code>401 Unauthorized</code> ngay tại cửa — <strong>0 request rác</strong> chạm được tới container backend, hồ kết nối CSDL hay luồng JVM. Quan trọng hơn, các service viết bằng ngôn ngữ khác nhau sẽ không bị lệch luật xác thực:</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Tự kiểm JWT ở từng service</th><th>Kiểm JWT MỘT LẦN ở API Gateway</th></tr>
  </thead>
  <tbody>
    <tr><td>Hệ thống đa ngôn ngữ (Node.js + Spring Boot)</td><td>Express dùng <code>jose</code>/<code>jsonwebtoken</code> còn Spring Boot dùng Spring Security; rất dễ một đội quên kiểm <code>aud</code>, <code>nbf</code> hoặc đặt độ lệch đồng hồ khác nhau.</td><td>Một cấu hình duy nhất trong Git áp chặt thuật toán, hạn dùng và nơi phát hành tin cậy cho mọi route phía trước mọi ngôn ngữ.</td></tr>
    <tr><td>Xoay vòng khoá ký (key rotation)</td><td>Mọi service đều phải nạp lại khoá hoặc deploy lại; chỉ một service chậm chân là luồng người dùng đứt gãy bởi lỗi <code>401</code> chập chờn.</td><td>Cập nhật bộ khoá / cache JWKS một chỗ tại gateway — không cần deploy lại service phía sau.</td></tr>
    <tr><td>Chống xả rác token lỗi</td><td>Token giả vẫn đánh thức luồng Express/Spring và đốt CPU ứng dụng trước khi bị từ chối.</td><td>Chặn đứng ngay ở biên cổng (<code>0</code> lượt chạm upstream), giữ tài nguyên cho request thật.</td></tr>
    <tr><td>Ranh giới <code>401</code> và <code>403</code></td><td>Xác thực (AuthN — bạn là ai) và phân quyền (AuthZ — bạn có sở hữu dữ liệu không) hay bị trộn chung trong cùng bộ lọc.</td><td>Tách bạch: Gateway trả <code>401</code> (token sai/hết hạn); Service đọc danh tính tin cậy và trả <code>403</code> (vd BOLA — sinh viên xem đơn đặt phòng của người khác).</td></tr>
  </tbody>
</table>

<p><strong>Nếu… thì sao?</strong> Giả sử nhóm đồ án làm LabFlow đổi khoá ký RS256 lúc 10 giờ sáng. Bạn làm Spring Boot cập nhật xong <code>bookings-service</code>, nhưng bạn làm Node.js quên khởi động lại <code>rooms-service</code> để nạp khoá công khai mới. Sinh viên đăng nhập lấy token mới, mở <code>/api/bookings</code> thấy <code>200 OK</code>, nhưng vừa bấm xem chi tiết phòng <code>/api/rooms/manage</code> liền bị đá văng ra màn hình đăng nhập với lỗi <code>401</code>! Đưa khâu kiểm JWT lên API Gateway xoá sổ kiểu lệch pha này vì mọi tuyến đều qua chung một cổng kiểm.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 — Tách &amp; gột</span><span class="lz-t">Xoá header giả, lấy Bearer token</span><span class="lz-d">Gateway xoá sạch mọi header <code>X-User-*</code> / <code>X-Auth-*</code> do client gửi lên trước, rồi chỉ đọc JWT từ <code>Authorization: Bearer &lt;jwt&gt;</code> (tuyệt đối không lấy <code>?jwt=</code> trên URL).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 — Kiểm chữ ký</span><span class="lz-t">Ghim thuật toán + đối chiếu khoá</span><span class="lz-d">Gateway đối chiếu đúng thuật toán ghim sẵn (vd <code>RS256</code>) và xác minh chữ ký bằng khoá công khai đang cache của nơi phát hành. Token bị sửa chết ngay với <code>401</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 — Kiểm claim</span><span class="lz-t">Ép <code>exp</code>, <code>nbf</code>, <code>iss</code>, <code>aud</code></span><span class="lz-d">Chỉ sau khi chữ ký hợp lệ, gateway mới kiểm giờ hết hạn (kèm độ lệch đồng hồ nhỏ), giờ bắt đầu hiệu lực, bên cấp, dịch vụ đích và mã chủ thể <code>sub</code> khác rỗng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 — Chuyển tiếp</span><span class="lz-t">Bơm danh tính người dùng tin cậy</span><span class="lz-d">Gateway gắn <code>X-User-Id</code>, <code>X-User-Role</code>, <code>X-Jwt-Id</code> đã kiểm (và tuỳ chọn gỡ bỏ <code>Authorization</code> gốc) trước khi đẩy qua mạng nội bộ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 — Phân quyền</span><span class="lz-t">Service kiểm BOLA / luật nghiệp vụ</span><span class="lz-d">Node.js hoặc Spring Boot đọc danh tính tin cậy, kiểm xem <code>sv_khanh</code> có thật sự là chủ đơn <code>bk-101</code> không, rồi trả <code>200</code> hoặc <code>403 Forbidden</code>.</span></div>
</div>

<h3>Chữ ký, hạn, claim và xoay khoá ở tầng gateway — sự thật về plugin <code>jwt</code> của Kong 3.9 OSS</h3>
<p>Trước khi viết YAML, hãy chốt kiểu ký đúng cho kiến trúc có gateway: dùng <strong>khoá bất đối xứng (asymmetric — <code>RS256</code> hoặc <code>ES256</code>)</strong> thay vì đối xứng (<code>HS256</code>). Với <code>HS256</code>, cùng một bí mật vừa ký vừa kiểm — tức bạn phải chép khoá tạo token sang gateway; hễ ai đọc được cấu hình gateway là tự đúc được vô hạn token <code>admin</code>. Với <code>RS256</code>, <strong>chỉ duy nhất <code>auth-service</code> giữ khoá riêng (private key)</strong>; API Gateway chỉ giữ <strong>khoá công khai (public key)</strong>. Ngay cả khi lộ sạch tệp cấu hình của gateway, kẻ xấu vẫn không ký giả nổi một token nào.</p>

<p>Giờ hãy nhìn thẳng vào <strong>plugin <code>jwt</code> mã nguồn mở trên Kong 3.9 OSS</strong> — vì nó có đúng bốn điểm hoạt động khiến gần như mọi lập trình viên chuyển từ Express hay Spring Security sang đều bất ngờ:</p>
<ol>
  <li><strong>Kong ánh xạ mỗi JWT vào một Consumer thông qua <code>key_claim_name</code> (mặc định là <code>iss</code>):</strong> Ở Kong OSS, khoá kiểm JWT nằm trong danh sách <code>jwt_secrets</code> gắn với một Consumer (mỗi bản ghi có <code>key</code>, <code>algorithm</code> và <code>rsa_public_key</code> cho RS256 hoặc <code>secret</code> cho HS256). Khi request tới, Kong đọc trường claim trong payload có tên trùng <code>key_claim_name</code> (mặc định <code>iss</code> — vd <code>https://auth.labflow.local</code>) để tra đúng bản ghi <code>jwt_secrets</code>. Do đó bạn chỉ cần tạo một Consumer đại diện cho <em>dịch vụ cấp token</em> (như <code>labflow-auth-issuer</code>), KHÔNG tạo một triệu Kong Consumer cho từng người dùng cuối!</li>
  <li><strong>Bẫy mặc định #1 — <code>claims_to_verify</code> mặc định ĐỂ TRỐNG (và mọi claim liệt kê ở đây đều thành BẮT BUỘC):</strong> Khi mới bật, plugin <code>jwt</code> của Kong chỉ kiểm chữ ký mật mã và <em>hoàn toàn KHÔNG kiểm <code>exp</code> hay <code>nbf</code></em>! Quên khai báo <code>claims_to_verify: [exp, nbf]</code> là một JWT hết hạn từ tháng trước vẫn đi qua <code>200 OK</code> vô tư (bạn sẽ chứng kiến tận mắt ở Demo 2). Ngược lại, hễ claim nào có tên trong <code>claims_to_verify</code> thì token <strong>bắt buộc phải có</strong>: nếu liệt kê <code>nbf</code> mà token thiếu <code>nbf</code>, Kong từ chối ngay với <code>401</code> (<code>nbf must be a number</code>), nên <code>auth-service</code> phải phát đủ cả <code>nbf</code> và <code>exp</code> dạng số nguyên Unix trên mọi token (hoặc chỉ ghi <code>[exp]</code> nếu bên cấp không phát <code>nbf</code>). Bạn còn đặt thêm được <code>maximum_expiration</code> (tính bằng giây, vd <code>3600</code>, yêu cầu phải có <code>exp</code> trong <code>claims_to_verify</code>): Kong so <code>exp - thời điểm hiện tại</code> (thời gian <strong>còn lại</strong> tính từ lúc gọi, không phải <code>exp - iat</code>) và từ chối mọi token còn hạn hơn 3600 giây tại thời điểm gửi request — nhờ đó token lỡ cấp hạn 10 năm bị chặn ngay thay vì chạy suốt nhiều năm (lưu ý: về kỹ thuật nó chỉ có thể được nhận trong đúng giờ cuối trước <code>exp</code>).</li>
  <li><strong>Bẫy mặc định #2 — <code>uri_param_names: [jwt]</code> mặc định ĐANG BẬT:</strong> Y hệt <code>key_in_query</code> ở Bài 2.1, plugin <code>jwt</code> của Kong chấp nhận <code>?jwt=eyJ…</code> trên đường dẫn URL nếu bạn không chủ động đặt <code>uri_param_names: []</code>. Để mặc định là token người dùng phơi trần trong access log, log CDN, lịch sử trình duyệt và header <code>Referer</code>. Đồng thời đặt <code>cookie_names: []</code> (với API dùng Bearer) và <code>run_on_preflight: false</code> để request CORS <code>OPTIONS</code> không bị chặn <code>401</code> nếu đi tới plugin.</li>
  <li><strong>Ranh giới trung thực giữa plugin <code>jwt</code> (Kong 3.9 OSS) và plugin trả phí <code>openid-connect</code>:</strong>
    <ul>
      <li><strong>Những gì Kong 3.9 OSS <code>jwt</code> LÀM ĐƯỢC:</strong> kiểm chữ ký (<code>HS256</code>/<code>RS256</code>/<code>ES256</code>…) dựa trên <code>jwt_secrets</code> khai báo tĩnh, ép <code>exp</code> và <code>nbf</code> (khi ghi vào <code>claims_to_verify</code>) cùng <code>maximum_expiration</code>, bơm header <code>X-Consumer-*</code> của bên phát hành và giữ nguyên header <code>Authorization: Bearer &lt;jwt&gt;</code> đi tiếp xuống dưới (khác <code>key-auth</code>, plugin <code>jwt</code> <strong>không</strong> có tuỳ chọn <code>hide_credentials</code>).</li>
      <li><strong>Những gì Kong 3.9 OSS <code>jwt</code> KHÔNG tự làm sẵn:</strong> nó <em>không</em> tự kéo khoá động từ URL <code>/.well-known/jwks.json</code>, <em>không</em> tự kiểm <code>aud</code>/<code>scope</code> và <em>không</em> tự rút claim <code>sub</code>/<code>role</code> ra header <code>X-User-*</code>. Các tính năng đó thuộc <strong>plugin trả phí <code>openid-connect</code></strong> của Kong (sẽ bàn kỹ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-3-oauth2-oidc">Bài 2.3</a>). Với Kong OSS 3.9, các đội kỹ sư thường chọn một trong hai cách gọn: (a) đồng bộ khoá công khai vào <code>jwt_secrets</code> qua CI/<code>deck</code>/<code>POST /config</code> lúc xoay khoá rồi kiểm <code>aud</code> và rút claim bằng một đoạn <code>post-function</code> (plugin OSS chạy <em>sau</em> <code>jwt</code>; lưu ý <code>pre-function</code> chạy <em>trước</em> <code>jwt</code>!) hoặc plugin Lua nhỏ; hoặc (b) để service đọc claim từ chính header <code>Authorization</code> đã được Kong xác minh chữ ký kèm mạng nội bộ khoá chặt.</li>
    </ul>
  </li>
</ol>

<p><strong>Độ lệch đồng hồ (clock skew) và chống tấn công cạn cache JWKS bằng <code>kid</code> lạ:</strong> Giữa nhiều máy chủ thật, đồng hồ rất hiếm khi khớp tuyệt đối tới từng mili-giây. Các gateway tự viết hoặc thư viện xác minh (như Demo 1 bên dưới) vì vậy hay cho phép một khoảng <strong>clock skew</strong> nhỏ (khoảng 5–60 giây) khi so <code>exp</code> và <code>nbf</code>, đi kèm đồng bộ giờ NTP trên mọi máy chủ. <strong>Khác biệt quan trọng trên Kong 3.9 OSS:</strong> plugin <code>jwt</code> mã nguồn mở của Kong <em>không</em> có tuỳ chọn leeway (dung sai lệch giờ) — token vừa quá <code>exp</code> (hoặc chưa tới <code>nbf</code>) là Kong trả <code>401</code> ngay lập tức. Vì thế mọi node <code>auth-service</code> và Kong bắt buộc phải đồng bộ giờ NTP chặt, đồng thời client nên chủ động refresh lấy token mới sớm trước hạn (vd trước <code>exp</code> 30–60 giây). Và bất cứ khi nào gateway tự kéo khoá từ URL JWKS (như Demo 1 bên dưới, Envoy hay plugin OIDC bản trả phí), nó bắt buộc phải <strong>cache JWKS trong RAM, gộp các yêu cầu làm mới đến cùng lúc vào một promise chạy chung (single-flight), và ghi nhận mốc cooldown trước <code>await</code></strong> — vừa chặn đứng đòn xả <code>kid</code> lạ làm sập <code>auth-service</code>, vừa tránh trả <code>401</code> oan khi nhiều request hợp lệ mang <code>kid</code> mới xoay tới đồng thời.</p>

<p><strong>Xoay vòng khoá ký không gián đoạn tại gateway:</strong> Dù gateway lấy JWKS động hay nạp <code>jwt_secrets</code> qua CI/<code>POST /config</code>, tuyệt đối không tráo Khoá 1 bằng Khoá 2 trong một nhát — mọi sinh viên đang cầm token ký bằng Khoá 1 sẽ dính <code>401</code> đồng loạt. Luôn đi đủ 4 bước với cửa sổ gối đầu dài ít nhất <code>max_access_token_ttl + clock_skew</code>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Công bố Khoá 2 song song Khoá 1</div><div class="lz-nsub">Thêm khoá công khai RS256 mới (<code>lf-rs-2026-02</code>) vào JWKS hoặc <code>jwt_secrets</code> của Kong trong khi vẫn giữ <code>lf-rs-2026-01</code> hoạt động. (Với Kong OSS, trỏ <code>key_claim_name</code> tới mã khoá theo phiên bản như <code>kid</code> — hoặc dùng giá trị <code>iss</code> riêng theo phiên bản khoá — để hai khoá cùng tồn tại gọn gàng trên cùng một Consumer.)</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chuyển <code>auth-service</code> sang ký bằng Khoá 2</div><div class="lz-nsub">Người mới đăng nhập nhận token ký bởi Khoá 2; người đang dùng tiếp tục gửi token Khoá 1. Gateway chấp nhận cả hai với <code>200 OK</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chờ hết cửa sổ gối đầu</div><div class="lz-nsub">Nhờ access token chỉ sống ngắn (vd 15 phút), bạn chỉ cần chờ <code>15 phút + clock_skew</code> để mọi token Khoá 1 hợp lệ tự hết hạn tự nhiên.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Gỡ Khoá 1 và xác nhận trả <code>401</code></div><div class="lz-nsub">Xoá <code>lf-rs-2026-01</code> khỏi JWKS / cấu hình Kong (nhớ nạp <code>POST /config</code> lên từng node DB-less). Kiểm chứng token Khoá 1 dính <code>401</code> còn Khoá 2 vẫn <code>200</code>.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dán <code>- name: jwt</code> vào <code>kong.yml</code> mà bỏ trống khối <code>config:</code>.</strong> Mặc định của Kong 3.9 OSS để trống <code>claims_to_verify</code> (JWT hết hạn vẫn qua cửa mãi mãi!), bật <code>uri_param_names: [jwt]</code> (lộ token lên URL <code>?jwt=…</code> và access log) và đặt <code>run_on_preflight: true</code> (request CORS <code>OPTIONS</code> dính <code>401</code> khi chạm plugin <code>jwt</code>). Luôn viết tường minh khối <code>config:</code> đã gia cố và bắn thử một token hết hạn trên staging để chắc chắn nhận <code>401</code>.</p></div>

<h3>Chuyển thông tin người dùng xuống Node.js và Spring Boot — ba mẫu thiết kế và bẫy giả mạo header</h3>
<p>Kiểm xong JWT ở cửa mới giải quyết được một nửa bài toán. Nửa còn lại quan trọng không kém: <strong>gateway chuyển danh tính người dùng (<code>sub</code>, <code>role</code>, <code>campus</code>, <code>jti</code>) xuống các service Node.js và Spring Boot bằng cách nào — và service phía sau được phép tin header nào?</strong></p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Client ngoài Internet (Không tin cậy)</span><span class="lz-v">Gửi <code>Authorization: Bearer &lt;jwt&gt;</code> — và hoàn toàn có thể cài thêm header giả <code>X-User-Role: admin</code> hay <code>X-User-Id: gv_lan</code>. Mọi thứ từ client đều bị coi là thù địch.</span></div>
  <div class="lz-layer"><span class="lz-k">2. API Gateway (Ranh giới tin cậy)</span><span class="lz-v">Trước hết xoá sạch mọi <code>X-User-*</code>, <code>X-Auth-*</code> và <code>X-Consumer-*</code> từ client trên MỌI route (cả công khai lẫn có bảo vệ). Trên route bảo vệ, kiểm JWT rồi mới bơm danh tính sạch.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Mạng riêng nội bộ (+ mTLS)</span><span class="lz-v">Cổng backend (<code>:3001</code>, <code>:8081</code>) tuyệt đối không mở ra Internet. Service chỉ nhận kết nối đến từ gateway (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Service Node.js &amp; Spring Boot</span><span class="lz-v">Đọc danh tính tin cậy để kiểm quyền sở hữu dữ liệu (BOLA <code>403</code>) và luật nghiệp vụ — không phải lặp lại mã kiểm chữ ký mật mã.</span></div>
</div>

<p>Đi làm thực tế, bạn sẽ gặp đúng <strong>ba mẫu truyền danh tính người dùng từ gateway xuống service</strong>:</p>

<table>
  <thead>
    <tr><th>Mẫu thiết kế</th><th>Service phía sau nhận được gì</th><th>Ưu điểm</th><th>Rủi ro / Điều kiện bắt buộc</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mẫu A. Chuyển tiếp JWT đã xác minh</strong> (mặc định của Kong OSS <code>jwt</code>)</td><td>Nguyên header <code>Authorization: Bearer &lt;jwt&gt;</code> + <code>X-Consumer-*</code> của Kong (danh tính bên cấp).</td><td>Không cần viết thêm plugin Kong; chạy ngay trên Kong 3.9 OSS; service đọc được mọi claim (<code>aud</code>, <code>role</code>, <code>scope</code>).</td><td>Mỗi service vẫn phải giải mã payload JWT; <strong>mọi route công khai bắt buộc phải xoá header <code>Authorization</code> chưa kiểm</strong> để service không vô tình giải mã token giả!</td></tr>
    <tr><td><strong>Mẫu B. Rút claim ra header tin cậy</strong> (Demo 1 &amp; Demo 2)</td><td>Các header gọn <code>X-User-Id</code>, <code>X-User-Role</code>, <code>X-Jwt-Id</code>; header <code>Authorization</code> gốc được gỡ sạch.</td><td>Service phía sau không có một dòng code JWT nào và không bao giờ vô tình ghi lộ Bearer token vào log.</td><td>Bắt buộc xoá sạch <code>X-User-*</code> từ client trên <em>mọi</em> route (cả công khai lẫn bảo vệ), ghi đè (cấm nối thêm!) và khoá cổng backend. Trên Kong OSS cần thêm <code>post-function</code> / plugin Lua nhỏ (hoặc plugin trả phí <code>openid-connect</code>).</td></tr>
    <tr><td><strong>Mẫu C. Đổi sang JWT nội bộ ngắn hạn (Phantom Token / Internal JWT)</strong></td><td>Một JWT nội bộ sống rất ngắn do chính gateway ký (hoặc đổi token mờ bên ngoài sang JWT nội bộ).</td><td>Phòng thủ nhiều lớp kiểu Zero Trust: ngay cả khi một service nội bộ bị chiếm quyền, nó vẫn không thể bịa <code>X-User-Role: admin</code> gọi sang service khác.</td><td>Nhiều thành phần vận hành hơn; hay dùng ở hệ ngân hàng/fintech hoặc microservice độ nhạy cảm cao.</td></tr>
  </tbody>
</table>

<p><strong>Cài Mẫu B + kiểm <code>aud</code> trên Kong 3.9 OSS bằng plugin <code>post-function</code>:</strong> Vì plugin <code>jwt</code> mã nguồn mở không tự kiểm <code>aud</code> hay rút claim sang <code>X-User-*</code>, bạn gắn thêm một khối <code>post-function</code> (phase <code>access</code>) lên <code>bookings-jwt-route</code> đi kèm <code>jwt</code> và <code>request-transformer</code>. Thứ tự chạy rất rõ ràng: <code>jwt</code> xác minh chữ ký/<code>exp</code>/<code>nbf</code> rồi lưu chuỗi token đã kiểm vào <code>kong.ctx.shared.authenticated_jwt_token</code>; kế đến <code>request-transformer</code> xoá sạch mọi header <code>X-User-*</code> / <code>X-Jwt-Id</code> / <code>X-Gateway-Proof</code> do client gửi lên; cuối cùng <code>post-function</code> chạy <em>sau</em> bước xoá, giải mã payload, kiểm <code>aud</code>, gỡ <code>Authorization</code> và gọi <code>kong.service.request.set_header</code> để ghi đè sạch <code>X-User-Id</code> và <code>X-User-Role</code>. <em>(Đoạn cấu hình này chưa chạy thử trên máy soạn vì không cài Docker/Kong. Lưu ý: với chế độ sandbox Lua mặc định <code>untrusted_lua = sandbox</code> trên Kong 3.x, lệnh <code>require(&quot;cjson.safe&quot;)</code> có thể cần khai báo cho phép qua <code>untrusted_lua_sandbox_requires = cjson.safe</code> — hoặc biến môi trường <code>KONG_UNTRUSTED_LUA_SANDBOX_REQUIRES=cjson.safe</code>.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># Đoạn post-function tuỳ chọn cho Mẫu B trên bookings-jwt-route trong kong.yml (Kong 3.9 OSS — chưa chạy thử)</span>
<span class="tok-comment"># Với sandbox Lua mặc định (untrusted_lua=sandbox), có thể phải cho phép cjson.safe:</span>
<span class="tok-comment">#   KONG_UNTRUSTED_LUA_SANDBOX_REQUIRES=cjson.safe</span>
- name: post-function
  config:
    access:
      - |
        local cjson = require("cjson.safe")
        local token = kong.ctx.shared.authenticated_jwt_token
        if not token then
          return kong.response.exit(401, { message = "Unauthorized" })
        end

        local payload_b64 = token:match("^[^.]+%.([^.]+)%.[^.]+&#36;")
        if not payload_b64 then
          return kong.response.exit(401, { message = "Unauthorized" })
        end

        payload_b64 = payload_b64:gsub("-", "+"):gsub("_", "/")
        local rem = #payload_b64 % 4
        if rem &gt; 0 then
          payload_b64 = payload_b64 .. string.rep("=", 4 - rem)
        end

        local payload_json = ngx.decode_base64(payload_b64)
        local claims = payload_json and cjson.decode(payload_json)
        if type(claims) ~= "table" or type(claims.sub) ~= "string" or claims.sub == "" then
          return kong.response.exit(401, { message = "Unauthorized" })
        end

        local aud_ok = false
        if claims.aud == "labflow-api" then
          aud_ok = true
        elseif type(claims.aud) == "table" then
          for _, v in ipairs(claims.aud) do
            if v == "labflow-api" then
              aud_ok = true
              break
            end
          end
        end
        if not aud_ok then
          return kong.response.exit(401, { message = "Unauthorized" })
        end

        -- Chạy sau jwt và request-transformer; set_header ghi đè sạch (không nối thêm)
        kong.service.request.clear_header("Authorization")
        kong.service.request.set_header("X-User-Id", claims.sub)
        kong.service.request.set_header("X-User-Role", tostring(claims.role or "student"))
        if claims.campus then
          kong.service.request.set_header("X-User-Campus", tostring(claims.campus))
        end
        if claims.jti then
          kong.service.request.set_header("X-Jwt-Id", tostring(claims.jti))
        end</code></pre>

<p>Theo Mẫu B (chính là mô hình chạy thật ở Demo 1 bên dưới), hãy nhìn mã Express (Node.js) và Spring Boot (Java) trở nên gọn gàng ra sao — đồng thời thấy rõ vì sao service vẫn phải kiểm <strong>BOLA (OWASP API1:2023)</strong> bằng <code>X-User-Id</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Ví dụ: middleware Express (Node.js) đọc header người dùng đã được gateway xác minh</span>
<span class="tok-comment">// (Đoạn minh hoạ cú pháp — không chạy rời; bản đầy đủ chạy thật ở Demo 1 bên dưới)</span>
export function requireGatewayUser(req, res, next) {
  const userId = req.get('x-user-id');
  const role = req.get('x-user-role');
  if (!userId || !role) {
    return res.status(401).json({ error: 'Missing verified user identity from gateway' });
  }
  req.user = { id: userId, role, jwtId: req.get('x-jwt-id') };
  return next();
}</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Ví dụ: controller Spring Boot đọc header từ gateway &amp; chặn BOLA (403)</span>
<span class="tok-comment">// (Đoạn minh hoạ cú pháp — không chạy rời; cần dự án Spring Boot)</span>
@GetMapping("/bookings/{id}")
public ResponseEntity&lt;?&gt; getBooking(
    @PathVariable String id,
    @RequestHeader("X-User-Id") String userId,
    @RequestHeader("X-User-Role") String userRole) {
  Booking booking = bookingService.findOrThrow(id);
  // Gateway chứng minh AI gọi (401); service chứng minh QUYỀN SỞ HỮU (403 BOLA — OWASP API1:2023)
  if (!"lecturer".equals(userRole) &amp;&amp; !booking.getOwnerId().equals(userId)) {
    return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "FORBIDDEN_BOLA"));
  }
  return ResponseEntity.ok(booking);
}</code></pre>

<p><strong>Giờ thử đội mũ kẻ tấn công — ba cách giả mạo <code>X-User-Role: admin</code> nếu gateway làm ẩu:</strong></p>
<ol>
  <li><strong>Lỗ hổng 1 — Route công khai không gắn plugin <code>jwt</code>:</strong> Trên <code>GET /api/rooms</code>, không yêu cầu JWT nên plugin <code>jwt</code> không chạy. Nếu gateway không chủ động xoá <code>X-User-*</code> (và <code>Authorization</code>) trên route công khai, kẻ tấn công không cần đăng nhập chỉ việc gửi <code>-H &quot;X-User-Role: admin&quot;</code> là backend tưởng admin thật!</li>
  <li><strong>Lỗ hổng 2 — Nhồi trùng header (duplicate-header smuggling: dùng <code>add</code> thay vì <code>strip-and-set</code>):</strong> Giả sử sinh viên <code>sv_khanh</code> gửi một JWT sinh viên hoàn toàn hợp lệ <em>kèm theo</em> header giả <code>-H &quot;X-User-Role: admin&quot;</code>. Nếu gateway nối thêm giá trị mới thay vì xoá bản của client trước, có hai tình huống khác nhau ở phía backend:
    <ul>
      <li><em>Hai dòng header riêng biệt</em> (dòng <code>X-User-Role: admin</code> của client đứng trước dòng <code>X-User-Role: student</code> của gateway): khi đó <code>request.getHeader(&quot;X-User-Role&quot;)</code> của Java Servlet / Spring Boot chỉ trả đúng <strong>dòng đầu tiên</strong> — <code>&quot;admin&quot;</code>!</li>
      <li><em>Một dòng nối bằng dấu phẩy</em> (<code>X-User-Role: admin, student</code>, vd khi gateway hoặc Node.js gộp các header trùng tên): lúc này <code>request.getHeader(&quot;X-User-Role&quot;)</code> của Java trả <strong>cả chuỗi</strong> <code>&quot;admin, student&quot;</code> chứ không phải <code>&quot;admin&quot;</code>. Trường hợp một dòng này chỉ gây leo thang quyền khi code backend tự tách theo dấu phẩy rồi lấy phần tử đầu (<code>split(&quot;,&quot;)[0]</code>) hoặc dùng cơ chế tự tách theo dấu phẩy như <code>@RequestHeader(&quot;X-User-Role&quot;) List&lt;String&gt;</code> trong Spring MVC rồi đọc phần tử <code>0</code>.</li>
    </ul>
    Luôn xoá sạch header danh tính của client trước rồi mới ghi đè, tuyệt đối không nối thêm!</li>
  <li><strong>Lỗ hổng 3 — Cửa sau không khoá (gọi thẳng cổng backend bỏ qua gateway):</strong> Nếu cổng Node.js hay Spring Boot mở trên <code>0.0.0.0</code> ra ngoài mạng nội bộ Docker/VPC, kẻ tấn công đi vòng qua gateway và bắn thẳng <code>X-User-Role: admin</code> vào backend. Hãy cô lập backend trong mạng riêng và bổ sung mTLS (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>) — nhớ rằng một header bí mật nội bộ kiểu <code>x-gateway-proof</code> (như Demo 1 &amp; Demo 2) chỉ là lớp phụ trợ, không thay thế được mạng riêng hay mTLS.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nối thêm header thay vì xoá trước rồi ghi đè, HOẶC tưởng qua được cổng JWT là khỏi kiểm quyền ở backend.</strong> Hai lỗi riêng biệt này xuất hiện liên tục ngoài thực tế: (1) gắn <code>X-User-Role</code> mà không xoá bản client gửi trước cho phép sinh viên tuồn <code>admin</code> lên đầu — nếu đi xuống thành hai dòng header riêng thì <code>request.getHeader()</code> của Java trả thẳng <code>admin</code>, còn nếu bị gộp thành một dòng <code>&quot;admin, student&quot;</code> thì mọi backend tự tách theo dấu phẩy và lấy phần tử đầu (như <code>split(&quot;,&quot;)[0]</code> hay <code>@RequestHeader List&lt;String&gt;</code>, minh hoạ ở Bẫy 4 của Demo 2) vẫn đọc trúng <code>admin</code>; (2) quên rằng kiểm JWT ở Kong mới là <em>xác thực (<code>401</code>)</em> — một token sinh viên hợp lệ vẫn gây lỗ hổng <strong>BOLA (OWASP API1:2023)</strong> nếu backend không đối chiếu <code>booking.ownerId === x-user-id</code> để trả <code>403</code>!</p></div>

<h3>Chạy thử từng bước: hai demo Node.js chạy thật và cấu hình Kong 3.9 tương đương</h3>
<p>Ta tách rạch ròi hai lớp: trước hết là <strong>hai chương trình Node.js 22+ tự đủ chạy trực tiếp trên máy soạn (macOS arm64, Node v22.23.3 — output chép nguyên văn bên dưới; trên máy bạn chi tiết thời gian/môi trường có thể khác nhẹ)</strong>; tiếp theo là <strong>tệp khai báo Kong 3.9 OSS <code>kong.yml</code> cùng chuỗi lệnh <code>curl</code></strong> để bạn tự chạy trên máy cá nhân có Docker (ghi rõ chưa chạy trên máy soạn và không kèm khối <code>.out</code>).</p>

<p><strong>Demo 1 — Kiểm RS256 tập trung (chữ ký + <code>exp</code>/<code>nbf</code> + độ lệch đồng hồ + <code>iss</code>/<code>aud</code>), truyền <code>X-User-*</code>, tách <code>401</code> với <code>403</code> BOLA và xoay khoá JWKS không gián đoạn:</strong> Lưu và chạy <code>chay/api-gateway-2-2-jwt/01-gateway-jwt-and-claims.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-2-2-jwt/01-gateway-jwt-and-claims.mjs</span>
<span class="tok-comment">// Gateway mini minh hoạ kiểm JWT tập trung ngay tại cửa:</span>
<span class="tok-comment">//   Pha 1: Kiểm RS256 (chữ ký + exp/nbf + iss + aud) MỘT LẦN ở gateway,</span>
<span class="tok-comment">//          bơm header X-User-* tin cậy xuống Node.js &amp; Spring Boot giả lập,</span>
<span class="tok-comment">//          và tách bạch 401 (xác thực ở gateway) với 403 BOLA (phân quyền ở service).</span>
<span class="tok-comment">//   Pha 2: Chặn sạch token thiếu/hết hạn/chưa tới hạn/sai aud/bị sửa với 0 lượt chạm backend</span>
<span class="tok-comment">//          (kèm minh hoạ dung sai clock skew 30 giây).</span>
<span class="tok-comment">//   Pha 3: Xoay vòng khoá ký RS256 không gián đoạn qua JWKS có cooldown chống DoS.</span>
<span class="tok-comment">// Chạy với Node 22+: node chay/api-gateway-2-2-jwt/01-gateway-jwt-and-claims.mjs</span>

import http from 'node:http';
import crypto from 'node:crypto';

const PORT_GW = 21440;
const PORT_AUTH = 21441;
const PORT_ROOMS = 21442;
const PORT_BOOKINGS = 21443;

const EXPECTED_ISS = 'https://auth.labflow.local';
const EXPECTED_AUD = 'labflow-api';
const CLOCK_SKEW_SEC = 30;
const INTERNAL_GW_PROOF = 'gw_jwt_edge_proof_v1';

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

function b64urlJson(obj) {
  return Buffer.from(JSON.stringify(obj), 'utf8').toString('base64url');
}

function decodeB64urlJson(part, label) {
  if (!/^[A-Za-z0-9_-]+&#36;/.test(part)) {
    throw new Error(&#96;Malformed base64url in &#36;{label}&#96;);
  }
  const obj = JSON.parse(Buffer.from(part, 'base64url').toString('utf8'));
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    throw new Error(&#96;Invalid JSON object in &#36;{label}&#96;);
  }
  return obj;
}

function generateRsaKey(kid) {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
  });
  return {
    kid,
    privateKey,
    publicKey,
    jwk: {
      ...publicKey.export({ format: 'jwk' }),
      kid,
      alg: 'RS256',
      use: 'sig',
    },
  };
}

function signRs256(payload, keyObj) {
  const header = { alg: 'RS256', typ: 'JWT', kid: keyObj.kid };
  const signingInput = &#96;&#36;{b64urlJson(header)}.&#36;{b64urlJson(payload)}&#96;;
  const sig = crypto.sign('RSA-SHA256', Buffer.from(signingInput, 'utf8'), keyObj.privateKey);
  return &#96;&#36;{signingInput}.&#36;{sig.toString('base64url')}&#96;;
}

<span class="tok-comment">// --- 1. Dịch vụ phát hành LabFlow Auth (:21441) — công bố /.well-known/jwks.json ---</span>
const keyV1 = generateRsaKey('lf-rs-2026-01');
const keyV2 = generateRsaKey('lf-rs-2026-02');
let activeSigningKey = keyV1;
let publishedKeys = [keyV1];
let jwksFetchCount = 0;

const authService = http.createServer((req, res) =&gt; {
  if (req.url === '/.well-known/jwks.json') {
    jwksFetchCount += 1;
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ keys: publishedKeys.map((k) =&gt; k.jwk) }));
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'NOT_FOUND' }));
});

<span class="tok-comment">// --- 2. Hai service phía sau (KHÔNG giải mã JWT; chỉ tin header + dấu nội bộ từ gateway) ---</span>
let upstreamHitCount = 0;

const BOOKINGS = {
  'bk-101': { id: 'bk-101', room: 'Lab-IoT-B301', ownerId: 'sv_khanh', slot: '09:00-11:00' },
  'bk-202': { id: 'bk-202', room: 'Lab-AI-C204', ownerId: 'sv_minh', slot: '13:30-15:30' },
};

const roomsService = http.createServer((req, res) =&gt; {
  upstreamHitCount += 1;
  if (req.headers['x-gateway-proof'] !== INTERNAL_GW_PROOF) {
    res.writeHead(403, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'DIRECT_ACCESS_FORBIDDEN' }));
    return;
  }
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(
    JSON.stringify({
      service: 'rooms-node',
      path: req.url,
      upstreamSawRawJwt: Boolean(req.headers['authorization']),
      user: {
        id: req.headers['x-user-id'] ?? null,
        role: req.headers['x-user-role'] ?? 'guest',
        campus: req.headers['x-user-campus'] ?? null,
      },
      rooms: ['Lab-IoT-B301', 'Lab-AI-C204'],
    }),
  );
});

const bookingsService = http.createServer((req, res) =&gt; {
  upstreamHitCount += 1;
  if (req.headers['x-gateway-proof'] !== INTERNAL_GW_PROOF) {
    res.writeHead(403, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'DIRECT_ACCESS_FORBIDDEN' }));
    return;
  }

  const userId = req.headers['x-user-id'];
  const userRole = req.headers['x-user-role'];
  if (!userId || !userRole) {
    res.writeHead(401, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'MISSING_GATEWAY_IDENTITY' }));
    return;
  }

  const idMatch = (req.url ?? '').match(/^&#92;/([a-z0-9-]+)&#36;/);
  if (idMatch) {
    const booking = BOOKINGS[idMatch[1]];
    if (!booking) {
      res.writeHead(404, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'BOOKING_NOT_FOUND' }));
      return;
    }
    <span class="tok-comment">// Kiểm BOLA (OWASP API1:2023): Gateway chứng minh AI gọi; service kiểm QUYỀN SỞ HỮU</span>
    if (userRole !== 'lecturer' &amp;&amp; booking.ownerId !== userId) {
      res.writeHead(403, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          error: 'FORBIDDEN_BOLA',
          message: &#96;User &#36;{userId} (&#36;{userRole}) cannot view booking owned by &#36;{booking.ownerId}&#96;,
        }),
      );
      return;
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        service: 'bookings-spring',
        upstreamSawRawJwt: Boolean(req.headers['authorization']),
        forwardedUser: { id: userId, role: userRole, jwtId: req.headers['x-jwt-id'] },
        booking,
      }),
    );
    return;
  }

  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(
    JSON.stringify({
      service: 'bookings-spring',
      upstreamSawRawJwt: Boolean(req.headers['authorization']),
      forwardedUser: { id: userId, role: userRole },
      visibleCount: userRole === 'lecturer' ? 2 : 1,
    }),
  );
});

<span class="tok-comment">// --- 3. API Gateway (:21440) — Cache JWKS + kiểm RS256 + rút claim ra header X-User-* ---</span>
let cachedKeysByKid = new Map();
let lastJwksRefreshMs = 0;
let inflightJwksRefresh = null;
const JWKS_REFRESH_COOLDOWN_MS = 100; <span class="tok-comment">// cooldown + single-flight chống xả request làm sập JWKS</span>

async function refreshJwks(force = false) {
  if (inflightJwksRefresh) {
    return inflightJwksRefresh;
  }
  const nowMs = Date.now();
  if (!force &amp;&amp; nowMs - lastJwksRefreshMs &lt; JWKS_REFRESH_COOLDOWN_MS) {
    return false;
  }
  <span class="tok-comment">// Ghi mốc thời gian TRƯỚC await để loạt request kid lạ đến cùng lúc không gọi trùng JWKS</span>
  lastJwksRefreshMs = nowMs;
  inflightJwksRefresh = (async () =&gt; {
    try {
      const resp = await fetch(&#96;http://127.0.0.1:&#36;{PORT_AUTH}/.well-known/jwks.json&#96;);
      const data = await resp.json();
      const nextMap = new Map();
      for (const jwk of data.keys ?? []) {
        if (jwk.kid &amp;&amp; jwk.alg === 'RS256') {
          nextMap.set(jwk.kid, crypto.createPublicKey({ key: jwk, format: 'jwk' }));
        }
      }
      cachedKeysByKid = nextMap;
      return true;
    } finally {
      inflightJwksRefresh = null;
    }
  })();
  return inflightJwksRefresh;
}

async function verifyJwtAtGateway(token) {
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    throw new Error('Malformed JWT');
  }
  const [hPart, pPart, sPart] = parts;
  const header = decodeB64urlJson(hPart, 'header');
  const payload = decodeB64urlJson(pPart, 'payload');

  <span class="tok-comment">// Ghim cứng thuật toán từ chính sách gateway (không tin header.alg mù quáng)</span>
  if (header.alg !== 'RS256') {
    throw new Error(&#96;Disallowed alg: &#36;{header.alg}&#96;);
  }
  if (typeof header.kid !== 'string' || !header.kid) {
    throw new Error('Missing kid in header');
  }

  let pubKey = cachedKeysByKid.get(header.kid);
  if (!pubKey) {
    await refreshJwks(false);
    pubKey = cachedKeysByKid.get(header.kid);
  }
  if (!pubKey) {
    throw new Error(&#96;Unknown signing key kid=&#36;{header.kid}&#96;);
  }

  const ok = crypto.verify(
    'RSA-SHA256',
    Buffer.from(&#96;&#36;{hPart}.&#36;{pPart}&#96;, 'utf8'),
    pubKey,
    Buffer.from(sPart, 'base64url'),
  );
  if (!ok) {
    throw new Error('Invalid signature');
  }

  <span class="tok-comment">// Kiểm đủ các claim (CHỈ sau khi chữ ký hợp lệ)</span>
  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || nowSec - CLOCK_SKEW_SEC &gt;= payload.exp) {
    throw new Error('Token expired');
  }
  if (typeof payload.nbf === 'number' &amp;&amp; nowSec + CLOCK_SKEW_SEC &lt; payload.nbf) {
    throw new Error('Token not yet valid (nbf)');
  }
  if (payload.iss !== EXPECTED_ISS) {
    throw new Error(&#96;Invalid iss: &#36;{payload.iss}&#96;);
  }
  const audList = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!audList.includes(EXPECTED_AUD)) {
    throw new Error(&#96;Invalid aud: &#36;{String(payload.aud)}&#96;);
  }
  if (typeof payload.sub !== 'string' || !payload.sub) {
    throw new Error('Missing sub claim');
  }
  return { header, payload };
}

const gatewayServer = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url ?? '/', &#96;http://127.0.0.1:&#36;{PORT_GW}&#96;);

  let route = null;
  if (url.pathname === '/api/bookings' || url.pathname.startsWith('/api/bookings/')) {
    route = { name: 'bookings-jwt-route', port: PORT_BOOKINGS, prefix: '/api/bookings', requireJwt: true };
  } else if (url.pathname === '/api/rooms' || url.pathname.startsWith('/api/rooms/')) {
    route = { name: 'rooms-public-route', port: PORT_ROOMS, prefix: '/api/rooms', requireJwt: false };
  }

  if (!route) {
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no Route matched with those values' }));
    return;
  }

  <span class="tok-comment">// Bước 1: LUÔN xoá sạch header danh tính &amp; dấu nội bộ từ client trước khi xác thực</span>
  const upstreamHeaders = {};
  for (const [k, v] of Object.entries(req.headers)) {
    const lower = k.toLowerCase();
    if (
      lower === 'host' ||
      lower.startsWith('x-user-') ||
      lower.startsWith('x-auth-') ||
      lower.startsWith('x-consumer-') ||
      lower === 'x-jwt-id' ||
      lower === 'x-gateway-proof'
    ) {
      continue;
    }
    if (typeof v === 'string') upstreamHeaders[lower] = v;
  }

  <span class="tok-comment">// Bước 2: Kiểm JWT trên route bảo vệ (chỉ đọc header Bearer; bỏ qua ?jwt= trên URL)</span>
  if (route.requireJwt) {
    const authHeader = typeof req.headers['authorization'] === 'string' ? req.headers['authorization'] : '';
    if (!authHeader.startsWith('Bearer ')) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Unauthorized', detail: 'Missing Bearer token' }));
      return;
    }
    const token = authHeader.slice(7).trim();
    try {
      const { header, payload } = await verifyJwtAtGateway(token);
      <span class="tok-comment">// Rút claim đã xác minh ra header X-User-* tin cậy và gỡ bỏ Authorization gốc</span>
      delete upstreamHeaders['authorization'];
      upstreamHeaders['x-user-id'] = String(payload.sub);
      upstreamHeaders['x-user-role'] = String(payload.role ?? 'student');
      upstreamHeaders['x-user-campus'] = String(payload.campus ?? 'unknown');
      upstreamHeaders['x-jwt-id'] = String(payload.jti ?? '');
      upstreamHeaders['x-auth-issuer'] = String(payload.iss);
      upstreamHeaders['x-auth-kid'] = String(header.kid);
    } catch (err) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Unauthorized', detail: err.message }));
      return;
    }
  } else {
    <span class="tok-comment">// Route công khai: cũng gỡ Authorization để backend không vô tình giải mã JWT chưa kiểm</span>
    delete upstreamHeaders['authorization'];
  }

  upstreamHeaders['x-gateway-proof'] = INTERNAL_GW_PROOF;
  const forwardedPath = url.pathname.slice(route.prefix.length) || '/';
  const upstream = await fetch(&#96;http://127.0.0.1:&#36;{route.port}&#36;{forwardedPath}&#96;, {
    method: req.method,
    headers: upstreamHeaders,
  });
  const body = await upstream.text();
  res.writeHead(upstream.status, {
    'content-type': 'application/json',
    'x-matched-route': route.name,
  });
  res.end(body);
});

async function main() {
  const hardTimeout = setTimeout(() =&gt; {
    console.error('TIMEOUT: force exit after 15s');
    process.exit(1);
  }, 15000);
  hardTimeout.unref();

  await Promise.all([
    listen(authService, PORT_AUTH),
    listen(roomsService, PORT_ROOMS),
    listen(bookingsService, PORT_BOOKINGS),
    listen(gatewayServer, PORT_GW),
  ]);

  try {
    await refreshJwks(true);
    const now = Math.floor(Date.now() / 1000);

    const khanhTokenV1 = signRs256(
      {
        iss: EXPECTED_ISS,
        aud: EXPECTED_AUD,
        sub: 'sv_khanh',
        role: 'student',
        campus: 'univ-c01',
        jti: 'jwt-khanh-001',
        iat: now,
        nbf: now,
        exp: now + 900,
      },
      activeSigningKey,
    );

    console.log('=== PHASE 1: CENTRALIZED JWT CHECK + X-USER-* HEADERS + 401 VS 403 ===');
    const rOwn = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings/bk-101&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{khanhTokenV1}&#96; },
    });
    console.log(&#96;1.1 Student sv_khanh owns bk-101 -&gt; HTTP &#36;{rOwn.status} | &#36;{await rOwn.text()}&#96;);

    const rOther = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings/bk-202&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{khanhTokenV1}&#96; },
    });
    console.log(&#96;1.2 Student sv_khanh reads sv_minh's bk-202 (BOLA) -&gt; HTTP &#36;{rOther.status} | &#36;{await rOther.text()}&#96;);

    const rPub = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/rooms&#96;);
    console.log(&#96;1.3 Public route /api/rooms -&gt; HTTP &#36;{rPub.status} | &#36;{await rPub.text()}&#96;);

    console.log('&#92;n=== PHASE 2: INVALID TOKENS BLOCKED AT GATEWAY (0 UPSTREAM HITS) ===');
    const hitsBeforeBad = upstreamHitCount;

    const expiredOld = signRs256(
      { iss: EXPECTED_ISS, aud: EXPECTED_AUD, sub: 'sv_khanh', role: 'student', iat: now - 1000, nbf: now - 1000, exp: now - 120 },
      activeSigningKey,
    );
    const expiredWithinSkew = signRs256(
      { iss: EXPECTED_ISS, aud: EXPECTED_AUD, sub: 'sv_khanh', role: 'student', iat: now - 910, nbf: now - 910, exp: now - 10 },
      activeSigningKey,
    );
    const futureNbf = signRs256(
      { iss: EXPECTED_ISS, aud: EXPECTED_AUD, sub: 'sv_khanh', role: 'student', iat: now, nbf: now + 120, exp: now + 900 },
      activeSigningKey,
    );
    const wrongAud = signRs256(
      { iss: EXPECTED_ISS, aud: 'labflow-sandbox', sub: 'sv_khanh', role: 'student', iat: now, nbf: now, exp: now + 900 },
      activeSigningKey,
    );
    const [h0, , s0] = khanhTokenV1.split('.');
    const tamperedPayload = b64urlJson({
      iss: EXPECTED_ISS,
      aud: EXPECTED_AUD,
      sub: 'sv_khanh',
      role: 'lecturer',
      exp: now + 900,
    });
    const tamperedToken = &#96;&#36;{h0}.&#36;{tamperedPayload}.&#36;{s0}&#96;;

    const badCases = [
      ['2.1 Missing Authorization header', null],
      ['2.2 Expired 120s ago (&gt;30s skew)', expiredOld],
      ['2.3 Future nbf (+120s)', futureNbf],
      ['2.4 Wrong aud (labflow-sandbox)', wrongAud],
      ['2.5 Tampered role-&gt;lecturer', tamperedToken],
    ];
    for (const [label, tok] of badCases) {
      const headers = tok ? { Authorization: &#96;Bearer &#36;{tok}&#96; } : {};
      const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings&#96;, { headers });
      console.log(&#96;&#36;{label} -&gt; HTTP &#36;{r.status} | &#36;{await r.text()}&#96;);
    }
    const hitsAfterBad = upstreamHitCount;
    console.log(&#96;Upstream hits during 5 bad-token calls: &#36;{hitsAfterBad - hitsBeforeBad} (expected 0)&#96;);

    const rSkew = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{expiredWithinSkew}&#96; },
    });
    console.log(&#96;2.6 Expired 10s ago (within 30s clock skew) -&gt; HTTP &#36;{rSkew.status} | &#36;{await rSkew.text()}&#96;);

    console.log('&#92;n=== PHASE 3: ZERO-DOWNTIME JWKS KEY ROTATION (lf-rs-2026-01 -&gt; lf-rs-2026-02) ===');
    publishedKeys = [keyV1, keyV2];
    activeSigningKey = keyV2;
    await new Promise((r) =&gt; setTimeout(r, 120));

    const lecturerTokenV2 = signRs256(
      {
        iss: EXPECTED_ISS,
        aud: EXPECTED_AUD,
        sub: 'gv_lan',
        role: 'lecturer',
        campus: 'univ-c01',
        jti: 'jwt-lan-002',
        iat: now,
        nbf: now,
        exp: now + 900,
      },
      activeSigningKey,
    );

    const rOldDuringOverlap = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings/bk-101&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{khanhTokenV1}&#96; },
    });
    const [rNewDuringOverlap1, rNewDuringOverlap2] = await Promise.all([
      fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings/bk-202&#96;, {
        headers: { Authorization: &#96;Bearer &#36;{lecturerTokenV2}&#96; },
      }),
      fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings/bk-202&#96;, {
        headers: { Authorization: &#96;Bearer &#36;{lecturerTokenV2}&#96; },
      }),
    ]);
    console.log(&#96;3.1 Overlap window | sv_khanh (key-01) -&gt; HTTP &#36;{rOldDuringOverlap.status}&#96;);
    console.log(&#96;3.2 Overlap window | gv_lan   (key-02) x2 concurrent -&gt; HTTP &#36;{rNewDuringOverlap1.status} &amp; &#36;{rNewDuringOverlap2.status} | &#36;{await rNewDuringOverlap1.text()}&#96;);
    console.log(&#96;    JWKS fetches so far: &#36;{jwksFetchCount} (single-flight auto-refreshed once on new kid)&#96;);

    publishedKeys = [keyV2];
    await refreshJwks(true);

    const rOldRetired = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings/bk-101&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{khanhTokenV1}&#96; },
    });
    const rNewAfterRetire = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings/bk-202&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{lecturerTokenV2}&#96; },
    });
    console.log(&#96;3.3 After retiring key-01 | sv_khanh (key-01) -&gt; HTTP &#36;{rOldRetired.status} | &#36;{await rOldRetired.text()}&#96;);
    console.log(&#96;3.4 After retiring key-01 | gv_lan   (key-02) -&gt; HTTP &#36;{rNewAfterRetire.status}&#96;);
  } finally {
    await Promise.all([
      close(gatewayServer),
      close(bookingsService),
      close(roomsService),
      close(authService),
    ]);
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>

<div class="out">=== PHASE 1: CENTRALIZED JWT CHECK + X-USER-* HEADERS + 401 VS 403 ===
1.1 Student sv_khanh owns bk-101 -&gt; HTTP 200 | {"service":"bookings-spring","upstreamSawRawJwt":false,"forwardedUser":{"id":"sv_khanh","role":"student","jwtId":"jwt-khanh-001"},"booking":{"id":"bk-101","room":"Lab-IoT-B301","ownerId":"sv_khanh","slot":"09:00-11:00"}}
1.2 Student sv_khanh reads sv_minh's bk-202 (BOLA) -&gt; HTTP 403 | {"error":"FORBIDDEN_BOLA","message":"User sv_khanh (student) cannot view booking owned by sv_minh"}
1.3 Public route /api/rooms -&gt; HTTP 200 | {"service":"rooms-node","path":"/","upstreamSawRawJwt":false,"user":{"id":null,"role":"guest","campus":null},"rooms":["Lab-IoT-B301","Lab-AI-C204"]}

=== PHASE 2: INVALID TOKENS BLOCKED AT GATEWAY (0 UPSTREAM HITS) ===
2.1 Missing Authorization header -&gt; HTTP 401 | {"message":"Unauthorized","detail":"Missing Bearer token"}
2.2 Expired 120s ago (&gt;30s skew) -&gt; HTTP 401 | {"message":"Unauthorized","detail":"Token expired"}
2.3 Future nbf (+120s) -&gt; HTTP 401 | {"message":"Unauthorized","detail":"Token not yet valid (nbf)"}
2.4 Wrong aud (labflow-sandbox) -&gt; HTTP 401 | {"message":"Unauthorized","detail":"Invalid aud: labflow-sandbox"}
2.5 Tampered role-&gt;lecturer -&gt; HTTP 401 | {"message":"Unauthorized","detail":"Invalid signature"}
Upstream hits during 5 bad-token calls: 0 (expected 0)
2.6 Expired 10s ago (within 30s clock skew) -&gt; HTTP 200 | {"service":"bookings-spring","upstreamSawRawJwt":false,"forwardedUser":{"id":"sv_khanh","role":"student"},"visibleCount":1}

=== PHASE 3: ZERO-DOWNTIME JWKS KEY ROTATION (lf-rs-2026-01 -&gt; lf-rs-2026-02) ===
3.1 Overlap window | sv_khanh (key-01) -&gt; HTTP 200
3.2 Overlap window | gv_lan   (key-02) x2 concurrent -&gt; HTTP 200 &amp; 200 | {"service":"bookings-spring","upstreamSawRawJwt":false,"forwardedUser":{"id":"gv_lan","role":"lecturer","jwtId":"jwt-lan-002"},"booking":{"id":"bk-202","room":"Lab-AI-C204","ownerId":"sv_minh","slot":"13:30-15:30"}}
    JWKS fetches so far: 2 (single-flight auto-refreshed once on new kid)
3.3 After retiring key-01 | sv_khanh (key-01) -&gt; HTTP 401 | {"message":"Unauthorized","detail":"Unknown signing key kid=lf-rs-2026-01"}
3.4 After retiring key-01 | gv_lan   (key-02) -&gt; HTTP 200</div>

<p>Đọc kỹ cả ba pha: ở Pha 1, <code>upstreamSawRawJwt: false</code> chứng minh backend không hề chạm tới chuỗi Bearer gốc nhưng vẫn chặn chuẩn xác <code>403 FORBIDDEN_BOLA</code> khi <code>sv_khanh</code> gọi vào đơn của <code>sv_minh</code>; ở Pha 2, cả năm token xấu bị chặn sạch ngay tại cửa với <strong><code>0</code> lượt chạm upstream</strong>, còn token mới quá hạn 10 giây (nằm trong dung sai clock skew 30 giây của riêng Demo 1 — nhớ rằng plugin <code>jwt</code> trên Kong OSS không có leeway nên sẽ trả <code>401</code> ngay) vẫn đi qua êm; ở Pha 3, cả <code>lf-rs-2026-01</code> lẫn hai request đồng thời mang <code>lf-rs-2026-02</code> cùng trả <code>200</code> trong cửa sổ gối đầu mà chỉ tốn đúng một lượt làm mới JWKS dùng chung (<code>JWKS fetches so far: 2</code>), rồi sau khi gỡ khoá 1 thì token cũ lập tức nhận <code>401</code>. (Lưu ý ngoài production: chỉ trả câu chung chung <code>{"message":"Unauthorized"}</code> ra client và ghi lý do chi tiết vào log bảo mật nội bộ!)</p>

<p><strong>Demo 2 — Đối chiếu trực tiếp năm cấu hình sai và đòn giả mạo ở tầng gateway (<code>vulnGateway</code> so với <code>safeGateway</code>):</strong> Lưu và chạy <code>chay/api-gateway-2-2-jwt/02-jwt-gateway-traps-and-spoofing.mjs</code> (chỉ gọi <code>127.0.0.1</code>!):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-2-2-jwt/02-jwt-gateway-traps-and-spoofing.mjs</span>
<span class="tok-comment">// Minh hoạ 5 cấu hình sai &amp; đòn tấn công JWT ở tầng gateway trên 127.0.0.1:</span>
<span class="tok-comment">//   Bẫy 1: Quên claims_to_verify: [exp] (mặc định của Kong OSS!) -&gt; JWT hết hạn vẫn lọt</span>
<span class="tok-comment">//   Bẫy 2: Mở ?jwt= trên URL query string (mặc định của Kong OSS!) -&gt; lộ JWT vào access log</span>
<span class="tok-comment">//   Bẫy 3: Route công khai không xoá X-User-Role: admin của client -&gt; leo thang quyền ngay lập tức</span>
<span class="tok-comment">//   Bẫy 4: Route bảo vệ nối thêm thay vì xoá X-User-Role -&gt; nhồi trùng header</span>
<span class="tok-comment">//   Bẫy 5: Đi vòng qua gateway gọi thẳng backend (cổng mở so với cổng khoá dấu gateway)</span>
<span class="tok-comment">// Chạy với Node 22+: node chay/api-gateway-2-2-jwt/02-jwt-gateway-traps-and-spoofing.mjs</span>

import http from 'node:http';
import crypto from 'node:crypto';

const PORT_BACKEND_OPEN = 21444;
const PORT_BACKEND_LOCKED = 21445;
const PORT_GW_VULN = 21446;
const PORT_GW_SAFE = 21447;

const INTERNAL_GW_PROOF = 'gw_jwt_edge_proof_v1';

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

function b64urlJson(obj) {
  return Buffer.from(JSON.stringify(obj), 'utf8').toString('base64url');
}

const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });

function signRs256(payload) {
  const h = b64urlJson({ alg: 'RS256', typ: 'JWT', kid: 'lf-rs-2026-01' });
  const p = b64urlJson(payload);
  const sig = crypto.sign('RSA-SHA256', Buffer.from(&#96;&#36;{h}.&#36;{p}&#96;, 'utf8'), privateKey).toString('base64url');
  return &#96;&#36;{h}.&#36;{p}.&#36;{sig}&#96;;
}

function verifyRs256(token, { verifyExp }) {
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    throw new Error('Malformed JWT');
  }
  const [h, p, s] = parts;
  const header = JSON.parse(Buffer.from(h, 'base64url').toString('utf8'));
  const payload = JSON.parse(Buffer.from(p, 'base64url').toString('utf8'));
  if (header.alg !== 'RS256') throw new Error('Bad alg');
  const valid = crypto.verify(
    'RSA-SHA256',
    Buffer.from(&#96;&#36;{h}.&#36;{p}&#96;, 'utf8'),
    publicKey,
    Buffer.from(s, 'base64url'),
  );
  if (!valid) throw new Error('Bad signature');
  if (verifyExp) {
    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== 'number' || now &gt;= payload.exp) {
      throw new Error('Token expired');
    }
  }
  return payload;
}

<span class="tok-comment">// Mô phỏng một backend tự lấy phần tử đầu sau khi tách dấu phẩy</span>
<span class="tok-comment">// (vd raw.split(',')[0] hoặc cơ chế tách dấu phẩy như @RequestHeader List&lt;String&gt;).</span>
function readFirstHeaderValue(rawValue) {
  if (!rawValue) return 'guest';
  return String(rawValue).split(',')[0].trim();
}

function createBackend({ requireProof }) {
  return http.createServer((req, res) =&gt; {
    if (requireProof &amp;&amp; req.headers['x-gateway-proof'] !== INTERNAL_GW_PROOF) {
      res.writeHead(403, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'Direct backend access forbidden — must arrive via API Gateway' }));
      return;
    }
    const rawRoleHeader = req.headers['x-user-role'] ?? null;
    const effectiveRole = readFirstHeaderValue(rawRoleHeader);
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        path: req.url,
        userId: readFirstHeaderValue(req.headers['x-user-id']),
        rawRoleHeader,
        effectiveRole,
        isAdmin: effectiveRole === 'admin',
      }),
    );
  });
}

const openBackend = createBackend({ requireProof: false });
const lockedBackend = createBackend({ requireProof: true });
const accessLogs = [];

<span class="tok-comment">// Gateway cấu hình hở: verifyExp=false, cho ?jwt=, không xoá header công khai, nối thêm X-User-Role</span>
const vulnGateway = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url ?? '/', &#96;http://127.0.0.1:&#36;{PORT_GW_VULN}&#96;);
  accessLogs.push(&#96;[vuln-gw] &#36;{req.method} &#36;{url.pathname}&#36;{url.search}&#96;);

  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) {
    if (k.toLowerCase() !== 'host' &amp;&amp; typeof v === 'string') headers[k.toLowerCase()] = v;
  }

  if (url.pathname.startsWith('/api/bookings')) {
    const auth = typeof req.headers['authorization'] === 'string' ? req.headers['authorization'] : '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : (url.searchParams.get('jwt') ?? '');
    if (!token) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Unauthorized' }));
      return;
    }
    try {
      const claims = verifyRs256(token, { verifyExp: false });
      <span class="tok-comment">// LỖI: nối thêm thay vì xoá/ghi đè X-User-Role do client gửi lên!</span>
      headers['x-user-id'] = headers['x-user-id']
        ? &#96;&#36;{headers['x-user-id']}, &#36;{claims.sub}&#96;
        : String(claims.sub);
      headers['x-user-role'] = headers['x-user-role']
        ? &#96;&#36;{headers['x-user-role']}, &#36;{claims.role}&#96;
        : String(claims.role);
    } catch (err) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Unauthorized', detail: err.message }));
      return;
    }
  }

  const upstream = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BACKEND_OPEN}&#36;{url.pathname}&#96;, { headers });
  res.writeHead(upstream.status, { 'content-type': 'application/json' });
  res.end(await upstream.text());
});

<span class="tok-comment">// Gateway gia cố: verifyExp=true, chỉ nhận Bearer, xoá sạch X-User-* trên mọi route trước</span>
const safeGateway = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url ?? '/', &#96;http://127.0.0.1:&#36;{PORT_GW_SAFE}&#96;);
  accessLogs.push(&#96;[safe-gw] &#36;{req.method} &#36;{url.pathname} (query redacted)&#96;);

  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) {
    const lower = k.toLowerCase();
    if (
      lower === 'host' ||
      lower.startsWith('x-user-') ||
      lower.startsWith('x-auth-') ||
      lower.startsWith('x-consumer-') ||
      lower === 'x-gateway-proof'
    ) {
      continue;
    }
    if (typeof v === 'string') headers[lower] = v;
  }

  if (url.pathname.startsWith('/api/bookings')) {
    const auth = typeof req.headers['authorization'] === 'string' ? req.headers['authorization'] : '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
    if (!token) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Unauthorized' }));
      return;
    }
    try {
      const claims = verifyRs256(token, { verifyExp: true });
      delete headers['authorization'];
      headers['x-user-id'] = String(claims.sub);
      headers['x-user-role'] = String(claims.role);
    } catch (err) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Unauthorized', detail: err.message }));
      return;
    }
  } else {
    delete headers['authorization'];
  }

  headers['x-gateway-proof'] = INTERNAL_GW_PROOF;
  const upstream = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BACKEND_LOCKED}&#36;{url.pathname}&#96;, { headers });
  res.writeHead(upstream.status, { 'content-type': 'application/json' });
  res.end(await upstream.text());
});

async function main() {
  const hardTimeout = setTimeout(() =&gt; {
    console.error('TIMEOUT: force exit after 15s');
    process.exit(1);
  }, 15000);
  hardTimeout.unref();

  await Promise.all([
    listen(openBackend, PORT_BACKEND_OPEN),
    listen(lockedBackend, PORT_BACKEND_LOCKED),
    listen(vulnGateway, PORT_GW_VULN),
    listen(safeGateway, PORT_GW_SAFE),
  ]);

  try {
    const now = Math.floor(Date.now() / 1000);
    const validStudentJwt = signRs256({ sub: 'sv_khanh', role: 'student', iat: now, exp: now + 900 });
    const expiredStudentJwt = signRs256({ sub: 'sv_khanh', role: 'student', iat: now - 7200, exp: now - 3600 });

    console.log('=== TRAP 1: FORGETTING claims_to_verify: [exp] (EXPIRED JWT 1 HOUR AGO) ===');
    const t1Vuln = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_VULN}/api/bookings&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{expiredStudentJwt}&#96; },
    });
    const t1Safe = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_SAFE}/api/bookings&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{expiredStudentJwt}&#96; },
    });
    console.log(&#96;Vuln gateway -&gt; HTTP &#36;{t1Vuln.status} | &#36;{await t1Vuln.text()}&#96;);
    console.log(&#96;Safe gateway -&gt; HTTP &#36;{t1Safe.status} | &#36;{await t1Safe.text()}&#96;);

    console.log('&#92;n=== TRAP 2: JWT IN URL QUERY STRING (?jwt=...) LEAKING TO ACCESS LOGS ===');
    const logIdxBefore = accessLogs.length;
    const t2Vuln = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_VULN}/api/bookings?jwt=&#36;{validStudentJwt}&#96;);
    const t2Safe = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_SAFE}/api/bookings?jwt=&#36;{validStudentJwt}&#96;);
    console.log(&#96;Vuln gateway -&gt; HTTP &#36;{t2Vuln.status} | log: &#36;{accessLogs[logIdxBefore].slice(0, 82)}...&#96;);
    console.log(&#96;Safe gateway -&gt; HTTP &#36;{t2Safe.status} | log: &#36;{accessLogs[logIdxBefore + 1]}&#96;);

    console.log('&#92;n=== TRAP 3: SPOOFING X-User-Role: admin ON PUBLIC ROUTE (/api/rooms) ===');
    const t3Vuln = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_VULN}/api/rooms&#96;, {
      headers: { 'x-user-id': 'attacker', 'x-user-role': 'admin' },
    }).then((r) =&gt; r.json());
    const t3Safe = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_SAFE}/api/rooms&#96;, {
      headers: { 'x-user-id': 'attacker', 'x-user-role': 'admin' },
    }).then((r) =&gt; r.json());
    console.log(&#96;Vuln gateway -&gt; userId=&#36;{t3Vuln.userId} effectiveRole=&#36;{t3Vuln.effectiveRole} isAdmin=&#36;{t3Vuln.isAdmin}&#96;);
    console.log(&#96;Safe gateway -&gt; userId=&#36;{t3Safe.userId} effectiveRole=&#36;{t3Safe.effectiveRole} isAdmin=&#36;{t3Safe.isAdmin}&#96;);

    console.log('&#92;n=== TRAP 4: DUPLICATE-HEADER SMUGGLING ON PROTECTED ROUTE (ADD VS STRIP-AND-SET) ===');
    const t4Vuln = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_VULN}/api/bookings&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{validStudentJwt}&#96;, 'x-user-role': 'admin' },
    }).then((r) =&gt; r.json());
    const t4Safe = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW_SAFE}/api/bookings&#96;, {
      headers: { Authorization: &#96;Bearer &#36;{validStudentJwt}&#96;, 'x-user-role': 'admin' },
    }).then((r) =&gt; r.json());
    console.log(
      &#96;Vuln gateway -&gt; rawRoleHeader="&#36;{t4Vuln.rawRoleHeader}" effectiveRole=&#36;{t4Vuln.effectiveRole} isAdmin=&#36;{t4Vuln.isAdmin}&#96;,
    );
    console.log(
      &#96;Safe gateway -&gt; rawRoleHeader="&#36;{t4Safe.rawRoleHeader}" effectiveRole=&#36;{t4Safe.effectiveRole} isAdmin=&#36;{t4Safe.isAdmin}&#96;,
    );

    console.log('&#92;n=== TRAP 5: BYPASSING GATEWAY TO CALL BACKEND DIRECTLY (:21444 OPEN VS :21445 LOCKED) ===');
    const t5Open = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BACKEND_OPEN}/api/bookings&#96;, {
      headers: { 'x-user-id': 'attacker', 'x-user-role': 'admin' },
    });
    const t5Locked = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BACKEND_LOCKED}/api/bookings&#96;, {
      headers: { 'x-user-id': 'attacker', 'x-user-role': 'admin' },
    });
    console.log(&#96;Open backend   -&gt; HTTP &#36;{t5Open.status} | &#36;{await t5Open.text()}&#96;);
    console.log(&#96;Locked backend -&gt; HTTP &#36;{t5Locked.status} | &#36;{await t5Locked.text()}&#96;);
  } finally {
    await Promise.all([
      close(openBackend),
      close(lockedBackend),
      close(vulnGateway),
      close(safeGateway),
    ]);
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>

<div class="out">=== TRAP 1: FORGETTING claims_to_verify: [exp] (EXPIRED JWT 1 HOUR AGO) ===
Vuln gateway -&gt; HTTP 200 | {"path":"/api/bookings","userId":"sv_khanh","rawRoleHeader":"student","effectiveRole":"student","isAdmin":false}
Safe gateway -&gt; HTTP 401 | {"message":"Unauthorized","detail":"Token expired"}

=== TRAP 2: JWT IN URL QUERY STRING (?jwt=...) LEAKING TO ACCESS LOGS ===
Vuln gateway -&gt; HTTP 200 | log: [vuln-gw] GET /api/bookings?jwt=eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6ImxmLX...
Safe gateway -&gt; HTTP 401 | log: [safe-gw] GET /api/bookings (query redacted)

=== TRAP 3: SPOOFING X-User-Role: admin ON PUBLIC ROUTE (/api/rooms) ===
Vuln gateway -&gt; userId=attacker effectiveRole=admin isAdmin=true
Safe gateway -&gt; userId=guest effectiveRole=guest isAdmin=false

=== TRAP 4: DUPLICATE-HEADER SMUGGLING ON PROTECTED ROUTE (ADD VS STRIP-AND-SET) ===
Vuln gateway -&gt; rawRoleHeader="admin, student" effectiveRole=admin isAdmin=true
Safe gateway -&gt; rawRoleHeader="student" effectiveRole=student isAdmin=false

=== TRAP 5: BYPASSING GATEWAY TO CALL BACKEND DIRECTLY (:21444 OPEN VS :21445 LOCKED) ===
Open backend   -&gt; HTTP 200 | {"path":"/api/bookings","userId":"attacker","rawRoleHeader":"admin","effectiveRole":"admin","isAdmin":true}
Locked backend -&gt; HTTP 403 | {"error":"Direct backend access forbidden — must arrive via API Gateway"}</div>

<p><strong>Phần Kong 3.9 OSS tương đương (tệp DB-less <code>kong.yml</code> + lệnh <code>curl</code>):</strong> <em>(Đoạn này chưa chạy trên máy soạn vì không cài Docker và Kong; hành vi tương đương đã chạy thật ở Demo 1 và Demo 2 phía trên. Bạn tự chạy trên máy cá nhân với container <code>kong:3.9</code> đã dựng ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a>.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Cấu hình DB-less Kong 3.9 OSS: plugin jwt RS256 đã gia cố + gột header danh tính từ client</span>
<span class="tok-comment"># Tự sinh cặp khoá RSA trên máy cá nhân:</span>
<span class="tok-comment">#   openssl genrsa -out labflow-private.pem 2048</span>
<span class="tok-comment">#   openssl rsa -in labflow-private.pem -pubout -out labflow-public.pem</span>
<span class="tok-comment"># CHỈ đặt labflow-public.pem vào đây; giữ labflow-private.pem kín trong auth-service!</span>
_format_version: "3.0"

services:
  - name: rooms-service
    url: http://host.docker.internal:3001
    routes:
      - name: rooms-public-route
        paths: ["/api/rooms"]
        strip_path: true
        plugins:
          <span class="tok-comment"># Route công khai (không có jwt): xoá sạch mọi header danh tính/dấu nội bộ giả &amp; Bearer chưa kiểm.</span>
          <span class="tok-comment"># LƯU Ý: request-transformer KHÔNG hỗ trợ xoá theo mẫu X-User-* — phải liệt kê rõ từng tên header!</span>
          - name: request-transformer
            config:
              remove:
                headers:
                  - Authorization
                  - X-User-Id
                  - X-User-Role
                  - X-User-Campus
                  - X-Jwt-Id
                  - X-Gateway-Proof
                  - X-Consumer-ID
                  - X-Consumer-Custom-ID
                  - X-Consumer-Username
                  - X-Credential-Identifier

  - name: bookings-service
    url: http://host.docker.internal:8081
    routes:
      - name: bookings-jwt-route
        paths: ["/api/bookings"]
        strip_path: true
        plugins:
          - name: jwt
            config:
              header_names:
                - authorization
              uri_param_names: []        <span class="tok-comment"># Gia cố: tắt ?jwt= trên URL (mặc định là ["jwt"]!)</span>
              cookie_names: []
              key_claim_name: iss        <span class="tok-comment"># Khớp với trường key trong jwt_secrets bên dưới</span>
              claims_to_verify:
                - exp                    <span class="tok-comment"># Gia cố: BẮT BUỘC ghi exp &amp; nbf (mặc định để trống!)</span>
                - nbf                    <span class="tok-comment"># Mọi claim liệt kê đều thành BẮT BUỘC (thiếu nbf -&gt; 401)</span>
              maximum_expiration: 3600   <span class="tok-comment"># Trần an toàn: từ chối token còn hạn hơn 3600 giây tính từ lúc gọi</span>
              run_on_preflight: false
          <span class="tok-comment"># Route bảo vệ CŨNG PHẢI xoá header X-User-* / dấu nội bộ do client tự gửi lên!</span>
          <span class="tok-comment"># KHÔNG xoá X-Consumer-* ở đây (jwt chạy trước request-transformer và tự gắn X-Consumer-*).</span>
          <span class="tok-comment"># Plugin này không xoá được theo mẫu X-User-*, nên phải liệt kê đủ từng header.</span>
          - name: request-transformer
            config:
              remove:
                headers:
                  - X-User-Id
                  - X-User-Role
                  - X-User-Campus
                  - X-Jwt-Id
                  - X-Gateway-Proof
          <span class="tok-comment"># Nếu áp dụng Mẫu B để rút sub/role và kiểm aud trên Kong OSS, gắn thêm khối post-function</span>
          <span class="tok-comment"># ở mục trên: post-function chạy SAU request-transformer nên việc set_header ghi đè sạch</span>
          <span class="tok-comment"># sau khi đã xoá bản của client.</span>

consumers:
  - username: labflow-auth-issuer
    custom_id: issuer_labflow_id
    jwt_secrets:
      - key: https://auth.labflow.local
        algorithm: RS256
        rsa_public_key: |
          -----BEGIN PUBLIC KEY-----
          &lt;DAN_NOI_DUNG_LABFLOW_PUBLIC_PEM_VAO_DAY&gt;
          -----END PUBLIC KEY-----</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Chuỗi lệnh kiểm thử vào container Kong 3.9 cục bộ (proxy :8000, Admin API :8001 nghe 127.0.0.1)</span>
<span class="tok-comment"># (Đoạn này chưa chạy trên máy soạn — cần Docker + Kong 3.9)</span>

<span class="tok-comment"># 1) Nạp lại tệp khai báo nguyên tử</span>
curl -fsS -X POST http://127.0.0.1:8001/config -F config=@kong.yml

<span class="tok-comment"># 2) Không gửi token -&gt; bạn sẽ thấy HTTP 401 Unauthorized (backend không hề bị chạm tới)</span>
curl -i http://127.0.0.1:8000/api/bookings

<span class="tok-comment"># 3) Nhét JWT hợp lệ lên URL (?jwt=...) -&gt; HTTP 401 (bị chặn bởi uri_param_names: [])</span>
curl -i "http://127.0.0.1:8000/api/bookings?jwt=&lt;VALID_RS256_JWT&gt;"

<span class="tok-comment"># 4) Gửi JWT RS256 đã hết hạn -&gt; HTTP 401 (bị chặn bởi claims_to_verify: [exp, nbf])</span>
curl -i -H "Authorization: Bearer &lt;EXPIRED_RS256_JWT&gt;" http://127.0.0.1:8000/api/bookings

<span class="tok-comment"># 5) Gửi JWT RS256 hợp lệ (BẮT BUỘC có iss = https://auth.labflow.local, nbf dạng số &lt;= hiện tại,</span>
<span class="tok-comment">#    và exp còn hạn &lt;= 3600 giây tính từ lúc gọi; thiếu nbf bị 401 "nbf must be a number") -&gt; HTTP 200 OK;</span>
<span class="tok-comment">#    upstream nhận X-Consumer-Username: labflow-auth-issuer, Authorization đã xác minh và KHÔNG dính X-User-* của client</span>
curl -i -H "Authorization: Bearer &lt;VALID_RS256_JWT&gt;" http://127.0.0.1:8000/api/bookings

<span class="tok-comment"># 6) Gửi X-User-Role giả lên route công khai -&gt; HTTP 200 OK, backend KHÔNG thấy header X-User-Role</span>
curl -i -H "X-User-Role: admin" http://127.0.0.1:8000/api/rooms</code></pre>

<p><strong>Bạn sẽ thấy gì khi chạy trên máy có Docker:</strong> Lệnh 2, 3 và 4 đều nhận <code>401 Unauthorized</code> ngay từ Kong mà không hề đụng tới container backend; lệnh 5 trả <code>200 OK</code> kèm <code>X-Consumer-Username: labflow-auth-issuer</code> và header <code>Authorization</code> đã qua cửa kiểm chữ ký (đồng thời xoá sạch mọi <code>X-User-Role</code> client cố nhét vào, và sẽ trả <code>401</code> nếu token thử nghiệm thiếu <code>nbf</code>); còn lệnh 6 trả <code>200 OK</code> trong khi log backend xác nhận cả <code>X-User-Role</code> lẫn mọi <code>Authorization</code> chưa kiểm đều đã bị gột sạch.</p>

<h3>Góc kẻ xấu, sự cố thực tế và bài học phòng thủ ở tầng gateway</h3>
<p>Trong bảng <strong>OWASP API Security Top 10 (2023)</strong>, cấu hình kiểm JWT sai ở gateway chạm thẳng ba rủi ro hàng đầu: <strong>API2:2023 Broken Authentication</strong> (quên kiểm hạn, lộ token trên URL), <strong>API1:2023 Broken Object Level Authorization — BOLA</strong> (tưởng gateway xác thực xong là khỏi kiểm quyền sở hữu bản ghi) và <strong>API5:2023 Broken Function Level Authorization — BFLA</strong> (header giả <code>X-User-Role: admin</code> chui lọt vào route quản trị). Kết hợp cùng <strong>RFC 8725 (JWT Best Current Practices)</strong>, có ba đòn đánh đặc thù ở tầng gateway mà kẻ xấu luôn thử trước:</p>
<ul>
  <li><strong>Khai thác mặc định lỏng lẻo của plugin gateway:</strong> Kẻ xấu giữ lại các JWT cũ đã hết hạn để bắn thử xem đội vận hành có quên <code>claims_to_verify: [exp]</code> không, và soi log proxy / header <code>Referer</code> tìm token rò do quên tắt <code>?jwt=</code>.</li>
  <li><strong>Lợi dụng khác biệt đọc header giữa gateway và backend:</strong> Gửi kèm <code>X-User-Role: admin</code> cùng một JWT sinh viên hợp lệ để dò xem gateway có dùng kiểu <em>nối thêm</em> thay vì <em>xoá trước rồi ghi đè</em> không — tạo ra hai dòng header riêng (khiến <code>request.getHeader()</code> của Java trả <code>admin</code>) hoặc một dòng nối dấu phẩy <code>&quot;admin, student&quot;</code> (khiến backend tự <code>split(&quot;,&quot;)[0]</code> hoặc dùng <code>@RequestHeader List&lt;String&gt;</code> đọc trúng <code>admin</code>).</li>
  <li><strong>Bắn <code>kid</code> ngẫu nhiên để đánh sập JWKS (cache-busting DoS):</strong> Xả hàng loạt request gắn <code>kid</code> bịa để ép gateway tự động gọi lại <code>/.well-known/jwks.json</code> liên tục cho tới khi đánh sập máy chủ đăng nhập. Chặn bằng cache JWKS trong RAM kèm thời gian nghỉ làm mới (như <code>JWKS_REFRESH_COOLDOWN_MS</code> ở Demo 1) cộng giới hạn lượt gọi (Chương 3).</li>
</ul>

<div class="note-ct"><p><strong>Bài học thật từ chính <code>cuongthai.com</code>:</strong> Hiện tại <code>cuongthai.com</code> chỉ chạy một backend Express duy nhất sau nginx trên một VPS — nên kiểm JWT đặt gọn trong Express là hoàn toàn hợp lý, không dựng thêm Kong cho một monolith. Tuy vậy, hai bài học vận hành thật của <code>cuongthai.com</code> áp dụng nguyên xi khi bạn dựng gateway cho hệ nhiều service như LabFlow: (1) trên cổng LLM của <code>cuongthai.com</code>, lỗi <code>401/403</code> làm cầu dao nghỉ hẳn 10 phút — minh chứng vì sao xoay khoá JWT thiếu cửa sổ gối đầu hoặc lệch đồng hồ có thể kéo sập lưu lượng nhiều phút liền; và (2) sau sự cố bản dựng cũ thiếu route ngày 02/07/2026, <code>cuongthai.com</code> đã thêm cửa kiểm smoke-test sau mỗi lần deploy — với gateway kiểm JWT, smoke-test phải tự động kiểm <em>thiếu token → <code>401</code></em>, <em>token hết hạn → <code>401</code></em>, <em>header <code>X-User-Role</code> giả → bị xoá</em> và <em>token hợp lệ → <code>200</code></em>.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cấu hình JWT của gateway nằm trong Git và có người review; khoá ký riêng tư không bao giờ chạm tới gateway:</strong> Khai báo route, <code>claims_to_verify</code>, <code>uri_param_names: []</code> và luật xoá header route công khai đều đi qua Pull Request. Chỉ <code>auth-service</code> giữ khoá riêng trong Vault/KMS; Kong chỉ nhận khoá công khai.</li>
  <li><strong>Chạy bộ kiểm thử phủ định tự động trên staging trước khi lên production:</strong> CI bắn sẵn các ca lỗi lên staging (thiếu token, token hết hạn, sai <code>aud</code>, <code>?jwt=</code> trên URL, giả mạo <code>X-User-Role</code>) để chắc chắn bị chặn hoặc xoá sạch trước khi đụng production.</li>
  <li><strong>Admin API (<code>:8001</code>) tuyệt đối không mở ra Internet:</strong> Bất kỳ ai gọi được vào <code>:8001</code> đều có thể gắn <em>khoá công khai RSA của chính họ</em> vào <code>jwt_secrets</code> của Consumer — rồi tự ký token admin hợp lệ đi thẳng qua gateway (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>).</li>
  <li><strong>Access token sống ngắn (5–15 phút) + xoay khoá bất đối xứng theo lịch:</strong> Thời hạn ngắn thu hẹp bán kính thiệt hại khi lộ token mà gateway không phải hỏi CSDL trên từng request; cửa sổ gối đầu (<code>≥ max_ttl + clock_skew</code>) giúp xoay khoá không gián đoạn.</li>
  <li><strong>Theo dõi tỉ lệ <code>401</code> và <code>403</code> song song độ trễ p95 và <code>5xx</code> theo từng route:</strong> Đột biến <code>401</code> ngay sau bản phát hành thường do lệch khoá xoay vòng, sai <code>iss</code>/<code>aud</code> hoặc lệch giờ NTP; còn đột biến <code>403</code> từ một tài khoản hay là dấu hiệu đang dò BOLA (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>).</li>
  <li><strong>Phát hành canary có tiêu chí quay lui viết sẵn khi siết luật JWT:</strong> Trước khi tắt <code>?jwt=</code> trên API cũ hay hạ <code>maximum_expiration</code>, soi log tìm client cũ còn dùng, mở dần từng phần nhỏ và ghi sẵn ngưỡng quay lui.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Vì sao nên kiểm JWT ở API Gateway thay vì viết ở từng microservice — và service phía sau VẪN phải tự làm phần bảo mật nào?&quot;</strong>
    <br /><em>Câu trả lời mẫu:</em> Kiểm ở gateway giúp thống nhất một luật duy nhất cho cả Node.js, Spring Boot và các stack khác — một chỗ kiểm chữ ký, <code>exp</code>/<code>nbf</code> và xoay khoá, đồng thời chặn sạch token sai bằng <code>401</code> trước khi đốt CPU backend. Tuy nhiên gateway chỉ làm khâu <em>xác thực</em> (biết ai gọi); từng microservice vẫn phải tự làm <em>phân quyền chi tiết</em> — đặc biệt là chống BOLA (OWASP API1:2023), kiểm tra xem <code>sv_khanh</code> có đúng là chủ đơn <code>/api/bookings/bk-101</code> không rồi mới cho xem hoặc trả <code>403 Forbidden</code>.
    <br /><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao không để luôn API Gateway truy vấn bảng bookings trong CSDL để kiểm quyền sở hữu <code>bk-101</code>?&quot;
    <br /><em>Lỗi hay gặp:</em> Trả lời &quot;Kong kiểm JWT xong rồi thì backend khỏi cần kiểm quyền nữa&quot; — câu này mở toang lỗ hổng BOLA và BFLA.</li>
  <li><strong>[Fresher → 1–2 năm] &quot;Kiểm JWT ở gateway bạn chọn <code>HS256</code> hay <code>RS256</code>/<code>ES256</code>, và xoay vòng khoá thế nào để không đá văng người dùng?&quot;</strong>
    <br /><em>Câu trả lời mẫu:</em> Ưu tiên bất đối xứng <code>RS256</code> hoặc <code>ES256</code>: chỉ dịch vụ đăng nhập giữ khoá riêng để <em>ký</em> token, còn gateway chỉ giữ <em>khoá công khai</em> để kiểm — nhờ đó lộ cấu hình gateway cũng không ký giả được token. Để xoay không gián đoạn, công bố Khoá 2 song song Khoá 1 trong JWKS (hoặc <code>jwt_secrets</code> của Kong), chuyển <code>auth-service</code> sang ký token mới bằng Khoá 2, chờ ít nhất <code>max_access_token_ttl + clock_skew</code> cho mọi token Khoá 1 tự hết hạn, rồi mới gỡ Khoá 1.
    <br /><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Điều gì xảy ra nếu bạn bật plugin <code>jwt</code> của Kong OSS mà quên cấu hình <code>claims_to_verify</code>?&quot;
    <br /><em>Lỗi hay gặp:</em> Đinh ninh Kong tự kiểm <code>exp</code> — thực tế mặc định của Kong OSS để trống <code>claims_to_verify</code> nên token hết hạn vẫn qua cửa cho tới khi bạn ghi rõ <code>[exp, nbf]</code>.</li>
  <li><strong>[1–2 năm] &quot;Gateway gỡ JWT rồi bơm <code>X-User-Id</code> và <code>X-User-Role</code> xuống Node.js và Spring Boot. Nêu ba cách kẻ tấn công có thể giả mạo <code>X-User-Role: admin</code> và cách chặn cả ba.&quot;</strong>
    <br /><em>Câu trả lời mẫu:</em> (1) Gửi <code>X-User-Role: admin</code> vào một route <em>công khai</em> không gắn plugin JWT — vá bằng cách xoá sạch mọi <code>X-User-*</code> / <code>X-Auth-*</code> từ client trên tất cả các route, kể cả route công khai. (2) Gửi <code>X-User-Role: admin</code> kèm một JWT sinh viên hợp lệ khi gateway dùng thao tác <em>nối thêm</em> thay vì <em>xoá rồi ghi đè</em>: nếu tới backend dưới dạng hai dòng header riêng (dòng của client đứng trước) thì <code>request.getHeader()</code> của Java trả <code>&quot;admin&quot;</code>; nếu bị nối thành một dòng <code>&quot;admin, student&quot;</code> thì <code>getHeader()</code> trả cả chuỗi nhưng vẫn leo thang quyền nếu code tự <code>split(&quot;,&quot;)[0]</code> hoặc dùng <code>@RequestHeader List&lt;String&gt;</code> — vá bằng cách luôn xoá header client trước khi ghi đè bằng giá trị đã xác minh. (3) Gọi thẳng vào cổng backend bỏ qua gateway — vá bằng cách đặt backend trong mạng riêng nội bộ và bật mTLS giữa gateway với upstream (Bài 2.4).
    <br /><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu đổi sang Mẫu A (chuyển tiếp nguyên header <code>Authorization: Bearer</code>) thay vì <code>X-User-*</code> thì có hết hẳn bẫy ở route công khai không?&quot;
    <br /><em>Lỗi hay gặp:</em> Quên rằng trên route công khai, header <code>Authorization</code> chưa được kiểm nếu lọt xuống backend có thể đánh lừa hàm tiện ích lỡ gọi <code>jwt.decode()</code> — nên route công khai cũng phải xoá <code>Authorization</code>!</li>
  <li><strong>[3+ năm / System Design] &quot;Hệ thống có 20 node gateway kiểm 50.000 req/s JWT bằng JWKS, nhưng bộ phận bảo mật yêu cầu bấm &#39;Đăng xuất mọi thiết bị&#39; phải có hiệu lực trong vài giây. Bạn thiết kế sao để gateway không thành nút cổ chai CSDL?&quot;</strong>
    <br /><em>Câu trả lời mẫu:</em> Giữ bước kiểm chữ ký 100% cục bộ trong RAM mỗi node bằng cache JWKS có cooldown chống DoS khi gặp <code>kid</code> lạ. Giữ access JWT sống ngắn (5–10 phút) để hạn chế rủi ro mặc định. Với nhu cầu thu hồi tức thì trên các tuyến nhạy cảm, ghép bước kiểm JWT phi trạng thái với một lượt tra Redis cực nhanh (danh sách chặn <code>jti</code> có TTL bằng thời gian sống còn lại, hoặc số nguyên <code>user:{sub}:token_version</code> cache ngắn) — hoặc đổi sang mô hình Phantom Token mờ ngoài biên để gateway tra cứu có cache trên Redis (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-3-oauth2-oidc">Bài 2.3</a>), đồng thời định rõ chính sách đóng hay mở cửa nếu Redis chớp lỗi.
    <br /><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao gateway không được mù quáng tải lại <code>/.well-known/jwks.json</code> mỗi khi gặp một <code>kid</code> lạ?&quot;
    <br /><em>Lỗi hay gặp:</em> Đưa truy vấn PostgreSQL vào từng request trên gateway — phá sạch ưu thế độ trễ thấp và khả năng mở rộng của JWT phi trạng thái.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/api-gateway-2-2-jwt/01-gateway-jwt-and-claims.mjs</code> và đọc kỹ cả 3 pha: xác nhận <code>upstreamSawRawJwt: false</code> ở Pha 1, kiểm chứng ca <code>1.2</code> trả <code>HTTP 403 FORBIDDEN_BOLA</code> trong khi các ca <code>2.1</code>–<code>2.5</code> trả <code>HTTP 401</code> với <code>0</code> lượt chạm upstream, và thấy cả <code>key-01</code> lẫn <code>key-02</code> cùng trả <code>HTTP 200</code> trong cửa sổ gối đầu ở Pha 3.</li>
    <li>Mở <code>chay/api-gateway-2-2-jwt/01-gateway-jwt-and-claims.mjs</code>, thêm một phép thử <code>2.7</code> trong Pha 2 gửi token ký bằng cặp khoá RSA giả của kẻ tấn công (tạo bằng <code>generateRsaKey(&#39;lf-rs-2026-01&#39;)</code> — trùng <code>kid</code> nhưng sai khoá riêng!). Chạy lại và xác nhận <code>verifyJwtAtGateway</code> chặn bằng <code>HTTP 401</code> (<code>Invalid signature</code>) với số lượt chạm <code>upstreamHitCount</code> tăng <code>0</code>. Sau đó trả tệp về như cũ.</li>
    <li>Trong <code>chay/api-gateway-2-2-jwt/01-gateway-jwt-and-claims.mjs</code>, đổi tạm <code>CLOCK_SKEW_SEC</code> từ <code>30</code> xuống <code>5</code> rồi chạy lại: quan sát ca <code>2.6</code> (hết hạn 10 giây trước) chuyển ngay từ <code>HTTP 200</code> thành <code>HTTP 401 Token expired</code>. Đổi lại về <code>30</code> sau khi xong.</li>
    <li>Chạy <code>node chay/api-gateway-2-2-jwt/02-jwt-gateway-traps-and-spoofing.mjs</code> và so sánh từng dòng <code>Vuln gateway</code> với <code>Safe gateway</code> ở cả 5 bẫy — chú ý kỹ Bẫy 4 (<code>rawRoleHeader=&quot;admin, student&quot;</code> so với <code>&quot;student&quot;</code>).</li>
    <li><em>Tuỳ chọn (nếu máy bạn đang chạy Docker):</em> Sinh cặp khoá RSA bằng <code>openssl</code>, dán nội dung khoá công khai PEM vào tệp <code>kong.yml</code> ở bài này, nạp vào container <code>kong:3.9</code> cục bộ, tạo một JWT RS256 thử nghiệm có đủ <code>iss</code>, <code>nbf</code> dạng số (&lt;= hiện tại) và <code>exp</code> còn hạn không quá 3600 giây (nhớ rằng <code>claims_to_verify: [exp, nbf]</code> bắt buộc cả hai!), rồi chạy đủ 6 lệnh <code>curl</code> kiểm chứng (thử thêm <code>-H &quot;X-User-Role: admin&quot;</code> ở lệnh 5 để thấy <code>request-transformer</code> cũng xoá sạch trên route bảo vệ).</li>
  </ol>
  <p><strong>Đạt khi:</strong> cả hai chương trình Node thoát mã <code>0</code>; phép thử khoá giả trùng <code>kid</code> trả <code>HTTP 401 Invalid signature</code> với <code>0</code> lượt chạm upstream; hạ <code>CLOCK_SKEW_SEC</code> xuống <code>5</code> làm ca <code>2.6</code> đổi từ <code>200</code> sang <code>401</code>; và bạn giải thích được trôi chảy vì sao Bẫy 4 cho ra <code>isAdmin=true</code> trên <code>vulnGateway</code> còn <code>safeGateway</code> giữ <code>isAdmin=false</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">JWT plugin (Plugin kiểm JWT của Kong OSS)</span><span class="v">Plugin mã nguồn mở của Kong xác minh chữ ký JWT theo <code>jwt_secrets</code> của Consumer và kiểm <code>exp</code>/<code>nbf</code> khi khai báo trong <code>claims_to_verify</code>.</span></div>
  <div class="kv"><span class="k">claims_to_verify (Danh sách claim cần kiểm)</span><span class="v">Tuỳ chọn của plugin <code>jwt</code> trên Kong (mặc định để trống!) cần ghi <code>exp</code> và <code>nbf</code> để chặn token hết hạn hay chưa tới hạn; mọi claim liệt kê đều thành bắt buộc trên token.</span></div>
  <div class="kv"><span class="k">key_claim_name (Tên claim tra khoá)</span><span class="v">Trường trong payload JWT (mặc định <code>iss</code>) mà Kong OSS đọc để tìm bản ghi <code>jwt_secrets[].key</code> tương ứng trên Consumer.</span></div>
  <div class="kv"><span class="k">Asymmetric verification (Xác minh bất đối xứng RS256/ES256)</span><span class="v">Ký token bằng khoá riêng giữ kín ở <code>auth-service</code>, còn gateway chỉ dùng khoá công khai để kiểm nên lộ cấu hình gateway vẫn không đúc giả được token.</span></div>
  <div class="kv"><span class="k">Clock skew (Độ lệch đồng hồ)</span><span class="v">Khoảng dung sai ngắn (vd 5–30 giây) bù sai lệch giờ khi so <code>exp</code> và <code>nbf</code>; lưu ý plugin <code>jwt</code> của Kong OSS không có tuỳ chọn leeway nên cần đồng bộ NTP và để client refresh sớm.</span></div>
  <div class="kv"><span class="k">Claim-to-Header propagation (Chuyển claim sang header)</span><span class="v">Kỹ thuật rút các claim đã xác minh (<code>sub</code>, <code>role</code>) thành header nội bộ tin cậy (<code>X-User-Id</code>, <code>X-User-Role</code>) sau khi đã xoá bản của client.</span></div>
  <div class="kv"><span class="k">Duplicate-header smuggling (Nhồi trùng header)</span><span class="v">Kỹ thuật gửi kèm <code>X-User-Role: admin</code> cùng JWT sinh viên hợp lệ để khai thác gateway nối thêm header thay vì xoá trước rồi ghi đè.</span></div>
  <div class="kv"><span class="k">BOLA (Phân quyền sai mức đối tượng — OWASP API1:2023)</span><span class="v">Người dùng đã đăng nhập hợp lệ nhưng sửa ID để đọc dữ liệu của người khác — chỉ chặn được bằng kiểm tra quyền sở hữu <code>403</code> tại service, không phải <code>401</code> ở gateway.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Kiểm JWT một chỗ ở gateway cho hệ nhiều service:</strong> giữ nhất quán chữ ký, hạn dùng và xoay khoá cho cả Node.js lẫn Spring Boot, đồng thời chặn token xấu bằng <code>401</code> với <code>0</code> lượt chạm backend.</li>
  <li><strong>Ưu tiên khoá bất đối xứng (<code>RS256</code>/<code>ES256</code>):</strong> gateway chỉ giữ khoá công khai nên không thể bị lợi dụng để ký giả; luôn xoay khoá qua cửa sổ gối đầu dài tối thiểu <code>max_ttl + clock_skew</code>.</li>
  <li><strong>Đừng bao giờ tin mặc định của plugin <code>jwt</code> trên Kong 3.9 OSS:</strong> luôn khai báo tường minh <code>claims_to_verify: [exp, nbf]</code>, <code>uri_param_names: []</code>, <code>cookie_names: []</code>, <code>run_on_preflight: false</code> và một mức <code>maximum_expiration</code> hợp lý.</li>
  <li><strong>Nắm chắc ranh giới Kong OSS:</strong> plugin <code>jwt</code> mã nguồn mở dùng <code>jwt_secrets</code> tĩnh (không tự kéo JWKS, không tự kiểm <code>aud</code> hay rút ra <code>X-User-*</code>, và không có <code>hide_credentials</code>); chọn rõ Mẫu A (chuyển tiếp Bearer đã kiểm + xoá trên route công khai) hay Mẫu B (<code>post-function</code>/plugin Lua hoặc plugin trả phí <code>openid-connect</code>).</li>
  <li><strong>Khoá chặt ranh giới tin cậy xuống service:</strong> xoá sạch <code>X-User-*</code> / <code>X-Auth-*</code> / <code>Authorization</code> trên route công khai, luôn <em>xoá trước rồi ghi đè</em> (cấm nối thêm!) trên route bảo vệ, cô lập cổng backend trong mạng riêng và giữ bước kiểm quyền sở hữu BOLA <code>403</code> tại service.</li>
  <li><strong>Cần đăng nhập bên thứ ba, tự kéo JWKS hay kiểm tra token mờ (introspection)?</strong> Học tiếp <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-3-oauth2-oidc">Bài 2.3 — OAuth2 và OpenID Connect ở tầng gateway</a>.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tài liệu chính thức</span><span class="lc-sub">Tài liệu gốc về thực thể Kong Gateway và các plugin xác thực mã nguồn mở gồm jwt, request-transformer và post-function.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Chế độ DB-less &amp; Cấu hình khai báo</span><span class="lc-sub">Cách khai báo consumers và jwt_secrets (kèm rsa_public_key RS256) trong YAML _format_version: &quot;3.0&quot; và nạp lại qua POST /config.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tài liệu tham chiếu cấu hình</span><span class="lc-sub">Quy tắc khoá cổng Admin API (:8001 không mở ra Internet để kẻ xấu không thể chèn khoá công khai RSA của chính họ) và các tham số chạy.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Phân tích API2:2023 Broken Authentication, API1:2023 BOLA và API5:2023 BFLA — lý giải vì sao cổng 401 và service 403 phải đi đôi với nhau.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Xác thực &amp; Header HTTP</span><span class="lc-sub">Chuẩn header Authorization: Bearer, ngữ nghĩa header trùng tên trong HTTP và khác biệt giữa 401 Unauthorized với 403 Forbidden.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.3 — OAuth2 and OpenID Connect|||2.3 — OAuth2 và OpenID Connect",
      slug: "api-gateway-2-3-oauth2-oidc",
      type: "LESSON",
      isFreePreview: true,
      description: "Vai trò của API Gateway trong OAuth2/OIDC: Token Introspection (RFC 7662), mẫu Phantom Token, gateway làm OIDC client/BFF, ranh giới Kong 3.9 OSS với bản trả phí và nguyên tắc không tự chế.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.3 · Authentication &amp; Authorization at the Gateway</span>
<h2>Putting OAuth2 and OpenID Connect at the gateway: introspection, OIDC client BFF, and why you never roll your own</h2>
<p class="lead">In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a> your API Gateway checked stateless RS256 JWTs locally using cached public keys. That works well when your own <code>auth-service</code> mints short-lived JWTs — but real companies quickly hit three harder questions: what if an external <strong>Identity Provider (IdP)</strong> like Google, Keycloak, Auth0, or Microsoft Entra ID issues <em>opaque</em> access tokens that cannot be decoded? What if security demands instant revocation the second a student is suspended? And how do you let browsers log in via OIDC without ever putting OAuth tokens into <code>localStorage</code>? This lesson teaches the exact role of an API Gateway in OAuth2/OIDC — <strong>Token Introspection (RFC 7662) with Phantom Tokens</strong>, <strong>Gateway-as-OIDC-Client (BFF)</strong>, the honest boundary between <strong>Kong 3.9 OSS and paid Enterprise plugins</strong>, and why you should <strong>never roll your own OAuth2/OIDC server or crypto</strong>.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/authentication/learn?lessonSlug=auth-8-1-oauth-la-gi">Authentication 8.1 (What OAuth is for, and three things it is confused with)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-8-2-luong-code-pkce">8.2 (Authorization code + PKCE)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-8-3-state-nonce-redirect">8.3 (state, nonce, redirect_uri)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-8-4-id-token">8.4 (ID token vs access token)</a>, and <a href="/courses/authentication/learn?lessonSlug=auth-8-5-lam-client-that">8.5 (Building a real OIDC client)</a>: OAuth 2.1 delegates scoped access (authorization), OpenID Connect adds an identity layer (<code>id_token</code> + discovery), and every modern client uses Authorization Code + PKCE instead of the dead implicit flow. We will not re-teach those protocol fundamentals here — instead, this lesson focuses strictly on <strong>how an API Gateway participates in OAuth2/OIDC: token introspection, Phantom Token translation, acting as an OIDC client/BFF, Kong 3.9 OSS vs paid Enterprise reality, and gateway-side pitfalls</strong>.</p></div>

<h3>Three roles an API Gateway can play in OAuth2 and OIDC — and which one to avoid</h3>
<p>Return to our multi-company office building analogy. Until now, the university issued its own building badges (Lesson 2.2). Now imagine LabFlow integrates with an external national passport authority (an <strong>Identity Provider — IdP</strong> such as Keycloak, Auth0, Google, or university SSO). Standing at the lobby reception desk (the <strong>API Gateway</strong>), you can give the receptionist one of <strong>three very different jobs</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Role 1 — OAuth2 Resource Gate (PEP — Policy Enforcement Point)</span><span class="lz-v">A <strong>PEP</strong> (Policy Enforcement Point) is the security checkpoint at the front door that enforces rules and decides whether to allow or block each request. Here, mobile apps, partner backends, or SPAs already hold a Bearer <code>access_token</code> from the IdP; the gateway validates it locally (JWT + JWKS) or calls the IdP&#39;s <strong>Introspection</strong> hotline (RFC 7662), verifies <code>iss</code>/<code>aud</code> and required <code>scope</code>, and forwards trusted identity to Node.js and Spring Boot.</span></div>
  <div class="lz-layer"><span class="lz-k">Role 2 — OIDC Client / Token Handler BFF</span><span class="lz-v">The browser never sees OAuth tokens at all. The receptionist runs the OIDC login handshake with the IdP, locks the real <code>access_token</code> and <code>refresh_token</code> in a vault behind the desk (<strong>Redis</strong>), and hands the browser a plain <code>HttpOnly</code> wristband (session cookie). On each API call, the receptionist swaps the cookie for the real token.</span></div>
  <div class="lz-layer"><span class="lz-k">Role 3 — Authorization Server (Issuing tokens itself)</span><span class="lz-v">Turning the lobby receptionist into the passport office itself (which is what Kong 3.9 OSS&#39;s built-in <code>oauth2</code> plugin does). In modern architectures, <strong>almost nobody wants this</strong>: identity lifecycle, MFA, password resets, and user directories belong in a dedicated IdP, not inside your gateway&#39;s database.</span></div>
</div>

<p>Keeping those three roles separate immediately clears up the biggest source of confusion for junior engineers. When a senior architect says "put OAuth2/OIDC on the gateway," they almost always mean <strong>Role 1</strong> (validating external IdP tokens + scopes via JWKS or Introspection) or <strong>Role 2</strong> (handling browser OIDC login + <code>HttpOnly</code> sessions at the edge) — almost never Role 3.</p>

<p><strong>What if?</strong> Picture your LabFlow project expanding to let lecturers sign in with Microsoft Entra ID (university email) while external partner portals call <code>/api/rooms</code> using OAuth2 client-credentials tokens. If you hardcode Entra ID login inside Express and copy it into Spring Boot, every new microservice inherits a separate OIDC integration, separate session store, and separate redirect URL. Moving OIDC login and token verification to the edge gateway gives both Node.js and Spring Boot a single, uniform identity contract.</p>

<h3>Token Introspection (RFC 7662) and the Phantom Token pattern — instant revocation without leaking internal data</h3>
<p>In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a> we noted JWT&#39;s famous trade-off: a self-contained JWT is fast to verify offline, but <strong>anyone can Base64URL-decode its payload</strong> (exposing internal role names, tenant IDs, or email addresses to the outside world), and <strong>you cannot instantly revoke it</strong> before <code>exp</code> without adding server-side state. For high-security APIs (banking, healthcare, admin portals, or systems where "Log out all devices" must work within a second), IdPs issue an <strong>opaque access token</strong> (random unguessable string such as <code>lf_op_student_booking_9f8a7b6c5d4e</code>).</p>

<p>Because an opaque token carries zero readable claims, the gateway cannot verify it offline. Instead, it uses <strong>OAuth 2.0 Token Introspection (RFC 7662)</strong>: the gateway sends a back-channel <code>POST /oauth/introspect</code> request to the IdP, authenticating itself with its own <code>client_id</code> and <code>client_secret</code> (HTTP Basic Auth), and passes <code>token=&lt;opaque_token&gt;&amp;token_type_hint=access_token</code>. Once the gateway authenticates itself validly (otherwise the IdP returns <code>401 invalid_client</code>), the IdP returns <strong>HTTP 200 OK</strong> even if the token is dead — containing <code>{ "active": true, "iss": "...", "aud": "labflow-api", "sub": "sv_khanh", "scope": "rooms:read bookings:write", "exp": ... }</code> for a valid token, or simply <code>{ "active": false }</code> if the token is unknown, expired, or revoked.</p>

<p><strong>The catch — and the two patterns that make Introspection production-ready:</strong></p>
<ol>
  <li><strong>Bounded Redis Caching + Single-Flight Coalescing:</strong> Calling the IdP over the network on every API request doubles your gateway latency and turns the IdP into a single bottleneck that collapses under traffic spikes. <strong>Single-flight</strong> means that if 100 concurrent requests arrive at the same instant carrying the same uncached token, the gateway sends only <em>one</em> request to the IdP and shares the result with the other 99 waiting requests instead of flooding the IdP. Caching positive introspection responses in <strong>Redis</strong> (shared across all gateway nodes) follows three strict rules:
    <ul>
      <li><strong>Never use the raw Bearer token as the Redis key:</strong> hash it with <code>SHA-256</code> first (<code>introspect:&lt;sha256&gt;</code>). If someone inspects Redis with <code>KEYS</code> or <code>MONITOR</code>, they see hashes, never usable credentials.</li>
      <li><strong>Cap TTL by both a short policy window and the token&#39;s own <code>exp</code>:</strong> compute <code>ttl = min(MAX_CACHE_TTL_SEC, token.exp - now)</code> (for example, 15–60 seconds). Never cache an introspection result past <code>exp</code>!</li>
      <li><strong>Plan explicitly for back-channel invalidation:</strong> an IdP does <em>not</em> automatically run <code>DEL introspect:&lt;sha256&gt;</code> on your Redis — standard OIDC Back-Channel Logout only posts a signed <code>logout_token</code> carrying <code>sub</code>/<code>sid</code> (never the raw access token). To make revocation instant, your team must build an internal logout/revocation webhook endpoint and maintain a Redis index mapping <code>sid</code>/<code>sub</code> → the cached <code>introspect:&lt;sha256&gt;</code> keys so that endpoint can delete them immediately; without that endpoint and index, revocation lags by at most the cache TTL.</li>
    </ul>
  </li>
  <li><strong>The Phantom Token Pattern (Opaque outside, Signed JWT inside):</strong> Why forward the raw opaque token downstream if <code>bookings-service</code> (Spring Boot) would just have to call <code>/oauth/introspect</code> a second time? Instead, after the gateway introspects the opaque token once, it <strong>strips the opaque token</strong> and swaps it for a <strong>short-lived internal JWT</strong> (e.g., 60 seconds, signed with the gateway&#39;s internal key) plus clean <code>X-User-Id</code> / <code>X-User-Scope</code> headers. External attackers only ever see meaningless random strings; internal microservices get rich, verifiable claims with zero extra IdP calls!</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 — Opaque in</span><span class="lz-t">Client sends opaque Bearer</span><span class="lz-d">External client sends <code>Authorization: Bearer lf_op_...</code>. No internal roles or user metadata ever leave your network.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 — Hash &amp; Cache</span><span class="lz-t">Check Redis by SHA-256</span><span class="lz-d">Gateway computes <code>introspect:&lt;sha256(token)&gt;</code>. On cache HIT, skips the IdP completely; on MISS, coalesces concurrent calls onto one request.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 — RFC 7662</span><span class="lz-t">POST /oauth/introspect</span><span class="lz-d">Gateway authenticates to IdP with strict timeout (e.g., 250ms). Verifies <code>body.active === true</code> (never just HTTP 200!), checks <code>iss</code> and <code>aud</code> (rejecting tokens issued for another API), and enforces the route&#39;s required <code>scope</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 — Phantom Swap</span><span class="lz-t">Strip opaque, mint internal JWT</span><span class="lz-d">Gateway caches result with <code>min(30s, exp - now)</code>, removes the opaque token, and attaches a 60s internal signed JWT + <code>X-User-*</code> headers.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 — Upstream</span><span class="lz-t">Node.js / Spring Boot handles request</span><span class="lz-d">Backend verifies internal identity, enforces object ownership to prevent <strong>BOLA</strong> (Broken Object Level Authorization — where student A uses their own valid token to view or edit student B&#39;s booking), and returns <code>200 OK</code> without ever talking to the external IdP.</span></div>
</div>

<table>
  <thead>
    <tr><th>Dimension</th><th>Stateless JWT + JWKS (Lesson 2.2)</th><th>Opaque Token + Introspection (RFC 7662)</th><th>Phantom Token (Opaque outside → Internal JWT inside)</th></tr>
  </thead>
  <tbody>
    <tr><td>Gateway latency per request</td><td>Lowest (local crypto verification in RAM).</td><td>High without cache; low with Redis SHA-256 cache.</td><td>Low with Redis SHA-256 cache; upstream stays local.</td></tr>
    <tr><td>Instant revocation</td><td>Hard (wait until <code>exp</code> unless you add a <code>jti</code> denylist).</td><td>Native at IdP (instant with short TTL or cache invalidation).</td><td>Instant at gateway boundary (internal JWT lives only ~60s).</td></tr>
    <tr><td>Data leaked to browser/network</td><td>Payload readable via Base64URL by anyone holding token.</td><td>Zero — random opaque string reveals nothing.</td><td>Zero outside; full structured claims available inside.</td></tr>
    <tr><td>Behavior when IdP is down</td><td>Existing tokens keep working until cached JWKS/token expires.</td><td>Uncached tokens fail closed (<code>503</code>); cached tokens last until short TTL.</td><td>Same as Introspection — requires strict timeout + circuit breaker.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — checking <code>res.status === 200</code> on RFC 7662 Introspection and forgetting <code>body.active === true</code>.</strong> Under RFC 7662, once the gateway authenticates validly with its client credentials, the IdP returns <strong>HTTP 200 OK</strong> even for a revoked, expired, or completely fabricated token — the only signal that the token is dead is <code>{ "active": false }</code> in the JSON body! Homegrown gateway middleware that only checks <code>if (res.ok)</code> lets revoked users walk right into your production API (you will see this exact bypass fire in Demo 2).</p></div>

<h3>Gateway as an OIDC Client (Token Handler BFF) — keeping OAuth tokens out of the browser</h3>
<p>Now consider browser apps — like LabFlow&#39;s React frontend or a Next.js dashboard. As you learned in <a href="/courses/authentication/learn?lessonSlug=auth-4-5-cat-token-o-dau">Authentication 4.5</a>, storing OAuth <code>access_token</code> and <code>refresh_token</code> in <code>localStorage</code> means a single XSS bug (or one compromised npm dependency) lets an attacker steal the user&#39;s long-lived refresh token and impersonate them from another country.</p>

<p>The modern defense recommended by security architects (often called the <strong>Token Handler</strong> or <strong>OIDC-aware BFF</strong> pattern — we will explore the broader BFF pattern in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Lesson 4.4</a>) moves the OIDC client <em>out of browser JavaScript and into the API Gateway</em> (or a dedicated auth proxy sitting right beside the gateway):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 — Redirect</span><span class="lz-t">Unauthenticated browser hits /app</span><span class="lz-d">No <code>lf_sid</code> cookie exists. Gateway generates <code>state</code>, <code>nonce</code>, and PKCE <code>S256</code> verifier, saves them in Redis (5 min TTL), sets a short-lived temporary cookie <code>lf_oidc_state=&lt;sha256(state)&gt;; HttpOnly; Secure; SameSite=Lax; Path=/oauth2/callback</code> binding this login attempt to the exact browser, and returns <code>302</code> to IdP <code>/authorize</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 — Callback</span><span class="lz-t">IdP returns one-time code</span><span class="lz-d">After login, browser lands on <code>/oauth2/callback?code=...&amp;state=...</code> carrying its <code>lf_oidc_state</code> cookie. Gateway checks that <code>sha256(query.state)</code> matches the cookie (blocking Login CSRF even when an attacker tricks a victim into opening a real <code>code</code>+<code>state</code> link from the attacker&#39;s own login), atomically reads and deletes the Redis key via <code>GETDEL</code> (single-use), and clears the temporary cookie.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 — Back-channel</span><span class="lz-t">Exchange code + verify ID token</span><span class="lz-d">Gateway posts <code>code</code> + <code>code_verifier</code> + <code>client_secret</code> directly to IdP <code>/token</code>, then verifies the RS256 <code>id_token</code> (<code>iss</code>, <code>aud</code>, <code>exp</code>, <code>nonce</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 — Vault &amp; Cookie</span><span class="lz-t">Store tokens in Redis, issue cookie</span><span class="lz-d">Gateway saves <code>access_token</code> and <code>refresh_token</code> inside Redis under a random <code>sid</code> and returns <code>Set-Cookie: lf_sid=...; HttpOnly; Secure; SameSite=Lax</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 — Proxy &amp; Refresh</span><span class="lz-t">Attach token &amp; refresh silently</span><span class="lz-d">On every API call, browser sends only the cookie. Gateway fetches tokens from Redis, transparently refreshes expired access tokens via <code>refresh_token</code> (persisting any rotated <code>refresh_token</code> under a per-session lock so parallel requests cannot race), and forwards trusted headers to Node.js / Spring Boot.</span></div>
</div>

<p><strong>Important security note when switching from Bearer headers to cookies:</strong> Putting sessions into an <code>HttpOnly</code> cookie protects tokens from XSS theft, but cookies are attached automatically by browsers — which re-introduces <strong>CSRF (Cross-Site Request Forgery)</strong> risk on state-changing routes (<code>POST</code>, <code>PUT</code>, <code>DELETE</code>). Always set <code>SameSite=Lax</code> (or <code>Strict</code> where UX permits), enforce strict CORS allowlists (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Lesson 4.3</a>), and verify the <code>Origin</code> header or a custom anti-CSRF header on mutating API calls.</p>

<div class="note-ct"><strong>Real-world note from cuongthai.com:</strong> On cuongthai.com (Cloudflare → nginx → Docker Compose with Next.js, Express, PostgreSQL, and Redis on one 6 GB VPS), the system does <em>not</em> deploy a heavy paid Enterprise gateway just to run OIDC. On a single-VPS stack, either Express + Redis handles OAuth/OIDC sessions directly behind nginx, or a lightweight open-source OIDC proxy sits in front of protected routes. Remember Lesson 0.9: add gateway OIDC layers when you actually have multiple backend services (like LabFlow&#39;s Node.js + Spring Boot split) that need unified login!</div>

<h3>Kong 3.9 OSS vs paid Enterprise — what is actually free, and how real OSS teams ship OIDC</h3>
<p>This is where many tutorials accidentally mislead learners, because Kong&#39;s official website documents features from Kong Gateway Enterprise alongside open-source Kong. Here is the exact, honest breakdown for <strong><code>kong:3.9</code> OSS (Apache-2.0)</strong>:</p>

<table>
  <thead>
    <tr><th>Feature / Plugin</th><th>Available in <code>kong:3.9</code> OSS?</th><th>Truth &amp; Practical Consequence</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>openid-connect</code> plugin</strong></td><td><strong>No — paid Enterprise only</strong></td><td>This is Kong&#39;s all-in-one OIDC client, auto-JWKS fetcher, session cookie manager, and RFC 7662 introspection plugin. It is <em>not</em> bundled in the free <code>kong:3.9</code> Docker image.</td></tr>
    <tr><td><strong><code>oauth2</code> plugin</strong></td><td><strong>Yes (OSS) — DB mode only</strong></td><td>Turns Kong itself into an OAuth2 Authorization Server (Role 3). <strong>Requires PostgreSQL</strong> (does NOT work in DB-less mode <code>KONG_DATABASE=off</code>) and does NOT speak OpenID Connect (no <code>id_token</code>, no external Google/Keycloak login).</td></tr>
    <tr><td><strong><code>jwt</code> plugin</strong> (Lesson 2.2)</td><td><strong>Yes (OSS) — DB &amp; DB-less</strong></td><td>Verifies RS256/ES256 JWTs issued by an external IdP (Keycloak/Auth0/LabFlow ID) if you sync the IdP&#39;s public keys into <code>jwt_secrets</code> via CI/<code>deck</code>. Does not auto-fetch remote JWKS or run introspection.</td></tr>
    <tr><td><strong>OSS alternatives for OIDC login vs. Introspection</strong></td><td><strong>100% open-source</strong></td><td><strong>Browser OIDC login / BFF (and Bearer JWT):</strong> pair Kong 3.9 OSS with a battle-tested <strong>sidecar</strong> (a helper container deployed alongside the gateway to handle a dedicated concern without modifying Kong&#39;s core) such as <strong><code>oauth2-proxy</code></strong> + <strong>Keycloak</strong> — note that <code>oauth2-proxy</code> does <em>not</em> perform RFC 7662 opaque token introspection. <strong>RFC 7662 opaque introspection:</strong> on Kong OSS you need a custom Kong plugin or a dedicated verification service; outside Kong, use <strong>Spring Cloud Gateway / Spring Security Resource Server</strong> (<code>opaqueToken</code>) or <strong>Envoy</strong> <code>ext_authz</code> backed by your own verification service (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">Lesson 7.3</a>).</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — copying an <code>openid-connect</code> YAML snippet from Kong&#39;s docs into <code>kong:3.9</code> OSS and wondering why Kong refuses to start.</strong> Because <code>developer.konghq.com</code> covers licensed Enterprise builds as well, pasting <code>- name: openid-connect</code> into a free <code>kong:3.9</code> container crashes declarative config loading with an unknown-plugin error. Similarly, pasting <code>- name: oauth2</code> into a DB-less <code>kong.yml</code> fails because the OSS <code>oauth2</code> plugin requires a database to store issued tokens. Always check whether a plugin is OSS and DB-less compatible before designing around it.</p></div>

<h3>Hands-on step-by-step: running Introspection + Phantom Token and Gateway OIDC Client with real Node.js + Redis</h3>
<p>Let&#39;s verify every mechanism live on <code>127.0.0.1</code> with <strong>real Redis</strong> (via <code>ioredis</code>) and <strong>real RSA cryptography</strong> (<code>node:crypto</code>) before looking at Docker/Kong configuration. The authoring machine uses an internal helper <code>cong-cu/redis-tam.mjs</code> to start a temporary local Redis server automatically. <strong>On your own laptop</strong> (where <code>cong-cu/</code> does not exist), install <code>ioredis</code>, start Redis exposing <em>both</em> ports (<code>21430</code> for Demo 1 and <code>21435</code> for Demo 2 — or start two separate containers), and comment out the <code>import</code> line along with <code>batRedisTam</code> and <code>redisSrv.tat()</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Run on your laptop before Demo 1 (port 21430) or Demo 2 (port 21435)</span>
npm i ioredis
docker run --rm -d --name labflow-redis -p 21430:6379 -p 21435:6379 redis:8
<span class="tok-comment"># In the script, comment out ALL THREE lines:</span>
<span class="tok-comment">#   1) import { batRedisTam } from '../../cong-cu/redis-tam.mjs'; (otherwise ERR_MODULE_NOT_FOUND)</span>
<span class="tok-comment">#   2) const redisSrv = await batRedisTam(PORT_REDIS);</span>
<span class="tok-comment">#   3) await redisSrv.tat();</span></code></pre>

<h4>Demo 1 — Opaque Token Introspection (RFC 7662) + Redis SHA-256 Cache + Phantom Token + Fail-Closed</h4>
<p><code>chay/api-gateway-2-3-oauth2-oidc/01-introspection-phantom-token.mjs</code> starts a real Redis instance (<code>:21430</code>), a mock external IdP implementing <code>POST /oauth/introspect</code> and <code>POST /oauth/revoke</code> (<code>:21431</code>), Node.js <code>rooms-service</code> (<code>:21432</code>), Spring Boot <code>bookings-service</code> (<code>:21433</code>), and our API Gateway (<code>:21434</code>). Below is the core introspection cache, Phantom Token swap, and fail-closed logic:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-2-3-oauth2-oidc/01-introspection-phantom-token.mjs</span>
async function introspectWithCache(opaqueToken) {
  const tokenHash = sha256Hex(opaqueToken);
  const cacheKey = &#96;introspect:&#36;{tokenHash}&#96;;

  const cached = await redis.get(cacheKey);
  if (cached) return { data: JSON.parse(cached), cacheStatus: &#39;HIT&#39;, cacheKey };

  if (!inflight.has(tokenHash)) {
    const p = (async () =&gt; {
      const controller = new AbortController();
      const timer = setTimeout(() =&gt; controller.abort(), IDP_TIMEOUT_MS); <span class="tok-comment">// 250ms strict timeout</span>
      try {
        const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_IDP}/oauth/introspect&#96;, {
          method: &#39;POST&#39;,
          headers: { &#39;content-type&#39;: &#39;application/x-www-form-urlencoded&#39;, authorization: GW_BASIC_AUTH },
          body: new URLSearchParams({ token: opaqueToken, token_type_hint: &#39;access_token&#39; }),
          signal: controller.signal,
        });
        if (!r.ok) throw new Error(&#96;idp_http_&#36;{r.status}&#96;);
        const data = await r.json();
        if (data.active === true &amp;&amp; typeof data.exp === &#39;number&#39;) {
          const ttl = Math.min(MAX_CACHE_TTL_SEC, data.exp - nowSec());
          if (ttl &gt; 0) await redis.set(cacheKey, JSON.stringify(data), &#39;EX&#39;, ttl);
        }
        return data;
      } finally {
        clearTimeout(timer);
        inflight.delete(tokenHash);
      }
    })();
    inflight.set(tokenHash, p);
  }
  return { data: await inflight.get(tokenHash), cacheStatus: &#39;MISS&#39;, cacheKey };
}

<span class="tok-comment">// After introspectWithCache: check active, iss/aud (reject tokens for other APIs), and required scope</span>
if (result.data.active !== true) return sendJson(res, 401, { error: &#39;token_inactive&#39; });
const audList = Array.isArray(result.data.aud) ? result.data.aud : [result.data.aud];
if (result.data.iss !== EXPECTED_ISS || !audList.includes(EXPECTED_AUD)) {
  return sendJson(res, 401, { error: &#39;invalid_audience_or_issuer&#39;, expectedAud: EXPECTED_AUD, gotAud: result.data.aud });
}</code></pre>

<p>Run Demo 1 (measured on the authoring machine: macOS arm64, Node v22.23.3, Redis 8.2.2 — single run; exact milliseconds and hash prefix depend on your machine and token):</p>

<pre><code class="language-bash">node chay/api-gateway-2-3-oauth2-oidc/01-introspection-phantom-token.mjs</code></pre>

<div class="out">=== PHASE 1: OPAQUE TOKEN INTROSPECTION + REDIS CACHE + PHANTOM TOKEN ===
1.1 First GET /api/rooms -&gt; HTTP 200 | cache=MISS | idpCalls=1
    upstream=rooms-service (Node.js) | sawOpaque=false | verifiedInternalJwt=true | sub=sv_khanh
1.2 Second POST /api/bookings -&gt; HTTP 200 | cache=HIT | idpCalls=1
    upstream=bookings-service (Spring Boot) | sawOpaque=false | x-user-id=sv_khanh | x-user-scope="rooms:read bookings:read bookings:write"
1.3 Kiosk (rooms:read only) POST /api/bookings -&gt; HTTP 403 | error=insufficient_scope | required=bookings:write | upstreamHits=2
1.4 Wrong-audience token (aud=billing-api) GET /api/rooms -&gt; HTTP 401 | error=invalid_audience_or_issuer | gotAud=billing-api | upstreamHits=2
1.5 Redis keys count=3 | sampleKey=introspect:1346e6be9654a6a07ac... | rawTokenInKey=false

=== PHASE 2: INSTANT REVOCATION + BACK-CHANNEL CACHE INVALIDATION ===
2.1 Revoked at IdP &amp; invalidated Redis key -&gt; invalidated=true | key=introspect:46e019704de99dd7...
2.2 Immediately call GET /api/rooms with revoked token -&gt; HTTP 401 | error=token_inactive | cache=MISS | newUpstreamHits=0

=== PHASE 3: IDP HANG / OUTAGE -&gt; STRICT TIMEOUT + FAIL-CLOSED (503) ===
3.1 Fresh token while IdP hangs -&gt; HTTP 503 | error=idp_unavailable | detail=introspection_timeout | elapsedMs=257 | newUpstreamHits=0</div>

<p>Read every line of that real output carefully:</p>
<ul>
  <li><strong>1.1 &amp; 1.2 (Cache + Phantom Token):</strong> Request 1 misses Redis, calls IdP once (<code>idpCalls=1</code>), swaps the opaque token for an internal signed RS256 JWT (<code>sawOpaque=false</code>, <code>verifiedInternalJwt=true</code>), and reaches Node.js <code>rooms-service</code>. Request 2 hits Spring Boot <code>bookings-service</code> with <code>cache=HIT</code> and <strong>zero additional IdP calls</strong> (<code>idpCalls</code> stays <code>1</code>).</li>
  <li><strong>1.3, 1.4 &amp; 1.5 (Scope enforcement + Audience check + hashed Redis keys):</strong> The lobby kiosk token is active at the IdP, but its scope is only <code>rooms:read</code> — so the gateway blocks <code>POST /api/bookings</code> with <code>403 insufficient_scope</code>. On <code>1.4</code>, a valid, active token issued for a <em>different</em> API on the same IdP (<code>aud=billing-api</code>) even with <code>rooms:read</code> is rejected with <code>401 invalid_audience_or_issuer</code> (<code>upstreamHits</code> stays <code>2</code>). Notice <code>rawTokenInKey=false</code>: Redis stores 3 hashed entries like <code>introspect:1346e6be...</code>, never <code>lf_op_...</code>.</li>
  <li><strong>2.1 &amp; 2.2 (Instant revocation):</strong> Once the token is revoked and its hashed key deleted in Redis, the very next call gets <code>HTTP 401 token_inactive</code> with <code>0</code> upstream hits. (In this simplified local demo we pass the token to <code>/internal/cache/invalidate</code> directly; in production with OIDC Back-Channel Logout, the IdP only posts a signed <code>logout_token</code> containing <code>sub</code>/<code>sid</code>, so your logout endpoint looks up a <code>sid</code>/<code>sub</code> → cache-key index in Redis to delete the matching keys.)</li>
  <li><strong>3.1 (Fail-closed under IdP hang):</strong> When the IdP hangs for 1.2 seconds, the gateway cuts it off at <code>257 ms</code> and returns <code>503 Service Unavailable</code> — zero unverified requests leak through, and gateway threads never pile up waiting 100+ seconds!</li>
</ul>

<h4>Demo 2 — Gateway as OIDC Client (BFF + State Cookie + HttpOnly Session + Rotating Refresh) and 5 Homegrown Traps</h4>
<p><code>chay/api-gateway-2-3-oauth2-oidc/02-gateway-oidc-client-and-traps.mjs</code> boots a real Redis server (<code>:21435</code>), a mock OIDC Provider (<code>:21436</code>) enforcing <code>S256</code> PKCE, minting RS256 <code>id_token</code>s, and rotating single-use <code>refresh_token</code>s, upstream <code>bookings-service</code> (<code>:21437</code>), a <strong>Safe Gateway-as-OIDC-Client</strong> (<code>:21438</code>), and a <strong>Vulnerable Homegrown Gateway</strong> (<code>:21439</code>). Notice two critical production details in the Safe Gateway below: (1) binding <code>state</code> to the browser via a temporary <code>HttpOnly; SameSite=Lax</code> cookie + atomic <code>GETDEL</code>, and (2) saving rotated <code>refresh_token</code>s behind a per-session lock so concurrent requests never submit the same rotating refresh token twice (which would trigger reuse detection and kill the session!):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-2-3-oauth2-oidc/02-gateway-oidc-client-and-traps.mjs</span>
<span class="tok-comment">// 1) Callback: match query state against browser&#39;s HttpOnly cookie, then atomically GETDEL</span>
if (!code || !state || !stateCookie || !timingSafeEqualStr(sha256B64url(state), stateCookie)) {
  return sendJson(res, 400, { error: &#39;state_cookie_mismatch_or_missing&#39; });
}
const rawPending = await redis.getdel(&#96;oidc:state:&#36;{state}&#96;);

<span class="tok-comment">// 2) Transparent refresh: lock per sid (use a Redis lock across multiple nodes) + persist rotated refresh_token</span>
if (sess.accessExp &lt;= now) {
  if (!refreshInFlight.has(sid)) {
    const p = (async () =&gt; {
      const refRes = await fetch(&#96;&#36;{ISSUER}/token&#96;, {
        method: &#39;POST&#39;,
        headers: { &#39;content-type&#39;: &#39;application/x-www-form-urlencoded&#39; },
        body: new URLSearchParams({
          grant_type: &#39;refresh_token&#39;,
          refresh_token: sess.refreshToken,
          client_id: OIDC_CLIENT_ID,
          client_secret: OIDC_CLIENT_SECRET,
        }),
      });
      if (!refRes.ok) throw new Error(&#39;session_expired&#39;);
      const refTokens = await refRes.json();
      sess.accessToken = refTokens.access_token;
      if (refTokens.refresh_token) sess.refreshToken = refTokens.refresh_token; <span class="tok-comment">// keep rotated refresh token!</span>
      sess.accessExp = now + refTokens.expires_in;
      await redis.set(&#96;oidc:sess:&#36;{sid}&#96;, JSON.stringify(sess), &#39;EX&#39;, 3600);
      return sess;
    })().finally(() =&gt; refreshInFlight.delete(sid));
    refreshInFlight.set(sid, p);
  }
  sess = await refreshInFlight.get(sid);
}</code></pre>

<p>Run Demo 2 (real output on macOS arm64, Node v22.23.3, Redis 8.2.2):</p>

<pre><code class="language-bash">node chay/api-gateway-2-3-oauth2-oidc/02-gateway-oidc-client-and-traps.mjs</code></pre>

<div class="out">=== PHASE 1: GATEWAY AS OIDC CLIENT (BFF + STATE COOKIE + HttpOnly SESSION + ROTATING REFRESH) ===
1.1 Unauthenticated GET /app/bookings -&gt; HTTP 302 -&gt; IdP /authorize + Set-Cookie="lf_oidc_state=&lt;sha256&gt;; HttpOnly; Secure; SameSite=Lax"
1.2 IdP authenticates sv_khanh -&gt; HTTP 302 -&gt; callback with one-time code + state
1.3 Gateway /oauth2/callback -&gt; HTTP 302 -&gt; Set-Cookie="lf_sid=sid_&lt;redacted&gt;; HttpOnly; Secure; SameSite=Lax; Path=/" (state cookie cleared)
1.4 Browser sends ONLY cookie -&gt; HTTP 200 | xUserId=sv_khanh | upstreamToken=at_v1_... | browserSawAccessToken=false
1.5 Two parallel calls after expiry -&gt; HTTP 200/200 | refreshed=true | newToken=at_v2_... | idpRefreshCount=1 | refreshTokenRotated=true

=== PHASE 2: 5 HOMEGROWN OAUTH2/OIDC GATEWAY TRAPS (VULN VS SAFE) ===
Trap 1 (HTTP 200 active:false) -&gt; Vuln GW: HTTP 200 (BYPASS!) | Safe GW: HTTP 401 (token_inactive)
Trap 2 (Login CSRF real state) -&gt; Vuln GW: HTTP 302 Set-Cookie="vuln_user=attacker_acct; Path=/" | Safe GW: HTTP 400 (state_cookie_mismatch_or_missing)
Trap 3 (IdP timeout fail-open) -&gt; Vuln GW: HTTP 200 (BYPASS as anonymous_bypass!) | Safe GW: HTTP 503 (idp_timeout_fail_closed)
Trap 4 (Scope confusion)       -&gt; Vuln GW: HTTP 200 (BYPASS!) | Safe GW: HTTP 403 (insufficient_scope)
Trap 5 (Audience mix-up)       -&gt; Vuln GW: HTTP 200 (BYPASS!) | Safe GW: HTTP 401 (invalid_audience_or_issuer)</div>

<p>Look closely at Phase 1 step 1.5: when <code>sv_khanh</code>&#39;s <code>access_token</code> expires and the SPA fires <strong>two parallel API calls at the exact same millisecond</strong>, the gateway&#39;s per-session lock sends only <code>1</code> refresh request (<code>idpRefreshCount=1</code>), saves the rotated refresh token (<code>refreshTokenRotated=true</code>) so future refreshes don&#39;t break or trigger reuse revocation, and returns <code>200/200</code>! And look at Phase 2: in Trap 2, the attacker actually opened a real login flow on Safe GW, obtained a <em>valid</em> <code>code</code> + <code>state</code> stored in Redis, and lured the victim into opening the callback URL — yet Safe GW still blocked it with <code>400 state_cookie_mismatch_or_missing</code> because the victim&#39;s browser did not carry the attacker&#39;s <code>lf_oidc_state</code> cookie! Across all five traps, the vulnerable gateway suffered complete bypasses while the safe gateway returned <code>401</code>, <code>400</code>, <code>503</code>, <code>403</code>, and <code>401</code>.</p>

<h4>Running this with Kong 3.9 OSS on your machine (Docker Compose + declarative <code>kong.yml</code>)</h4>
<p><em>(The Docker/Kong configs and <code>curl</code> commands below are NOT executed on the authoring machine — Docker and Kong are not installed here; the equivalent gateway mechanisms ran live in Demo 1 and Demo 2 above.)</em></p>
<p>Because Kong 3.9 OSS does not include the paid <code>openid-connect</code> plugin, a clean 100% open-source architecture pairs <strong>Kong 3.9 OSS (DB-less)</strong> with either:</p>
<ul>
  <li><strong>Path A (Browser OIDC Client):</strong> <code>oauth2-proxy</code> handling the OIDC login handshake with Keycloak/Google/Entra ID and setting the <code>HttpOnly</code> cookie, while Kong routes traffic and applies rate limits/logging; or</li>
  <li><strong>Path B (API Bearer JWT from external OIDC IdP):</strong> Keycloak/Auth0/LabFlow ID mints RS256 access JWTs, and Kong 3.9 OSS verifies them with the hardened <code>jwt</code> plugin (from Lesson 2.2) + <code>request-transformer</code> stripping spoofed client headers. Kong OSS&#39;s <code>jwt</code> plugin does <em>not</em> check <code>aud</code>, so a token the same IdP issued for another app would still pass this gate (exactly Trap 5 above): check <code>aud</code> inside the service, or with the <code>post-function</code> snippet from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a>.</li>
</ul>

<div class="callout warn"><p><strong>Prerequisite before running <code>docker compose up</code> and the four <code>curl</code> commands:</strong> You <strong>must already have a real OIDC IdP</strong> (such as Keycloak, Auth0, or Microsoft Entra ID) running and reachable from Docker containers. The hostname <code>idp.labflow.local</code> below is only a placeholder and is <strong>not</strong> started by this Compose file — on startup <code>oauth2-proxy</code> fetches the IdP&#39;s OIDC discovery document (<code>/.well-known/openid-configuration</code>) and <strong>exits immediately</strong> if it cannot download it. Register a client with redirect URI <code>http://127.0.0.1:8000/oauth2/callback</code> in your IdP, supply <code>OIDC_CLIENT_SECRET</code> and <code>OAUTH2_COOKIE_SECRET</code> via <code>.env</code>, and replace <code>--oidc-issuer-url</code> (in <code>docker-compose.yml</code>), <code>key</code> and <code>rsa_public_key</code> (in <code>kong.yml</code>), and <code>&lt;VALID_IDP_RS256_JWT&gt;</code> (in Command 4) with your real IdP&#39;s values before starting the stack.</p></div>

<p>First, here is the matching <code>docker-compose.yml</code> wiring <code>kong:3.9</code> (DB-less), <code>oauth2-proxy</code>, <code>redis:8</code>, and a minimal Node.js <code>bookings-service</code> on port <code>8081</code> together. Pay attention to three details that tutorials often get wrong: (1) <code>oauth2-proxy</code> defaults to returning a <code>403</code> / sign-in button page and storing sessions in cookies — you must pass <code>--skip-provider-button=true</code> to get a direct <code>302 Found</code> redirect to the IdP and <code>--session-store-type=redis</code> to keep OAuth tokens server-side; (2) inside the Kong container you must set <code>KONG_ADMIN_LISTEN=0.0.0.0:8001</code> while publishing <em>only</em> to host loopback <code>127.0.0.1:8001:8001</code>, otherwise Command 1 from your host cannot reach the Admin API; and (3) Compose must define a real <code>bookings-service</code> container listening on port <code>8081</code> so both <code>--upstream=http://bookings-service:8081</code> (for <code>/app</code> after login) and Kong&#39;s <code>bookings-service</code> upstream (for Command 4 on <code>/api/bookings</code>) resolve cleanly on the Compose network:</p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — Kong 3.9 OSS (DB-less) + oauth2-proxy (Redis sessions) + Redis + bookings-service</span>
<span class="tok-comment"># Not executed on authoring machine — replace --oidc-issuer-url with your real IdP (Keycloak/Auth0/Entra ID)</span>
<span class="tok-comment"># and supply OIDC_CLIENT_SECRET &amp; OAUTH2_COOKIE_SECRET via .env before running docker compose up</span>
<span class="tok-comment"># OAUTH2_COOKIE_SECRET must decode to 16, 24 or 32 bytes, e.g.: openssl rand -base64 32 | tr -- '+/' '-_'</span>
services:
  redis:
    image: redis:8

  bookings-service:
    image: node:22-alpine
    command:
      - node
      - -e
      - |
        const http = require('node:http');
        http.createServer((req, res) =&gt; {
          res.writeHead(200, { 'content-type': 'application/json' });
          res.end(JSON.stringify({
            service: 'bookings-service',
            path: req.url,
            xUserRole: req.headers['x-user-role'] || null
          }));
        }).listen(8081, '0.0.0.0');

  oauth2-proxy:
    image: quay.io/oauth2-proxy/oauth2-proxy:v7.15.6
    command:
      - --provider=oidc
      - --oidc-issuer-url=https://idp.labflow.local/realms/labflow  <span class="tok-comment"># placeholder: replace with your real IdP issuer URL</span>
      - --client-id=labflow-gw-bff
      - --client-secret=&#36;{OIDC_CLIENT_SECRET}
      - --cookie-secret=&#36;{OAUTH2_COOKIE_SECRET}
      - --redirect-url=http://127.0.0.1:8000/oauth2/callback
      - --http-address=0.0.0.0:4180
      - --upstream=http://bookings-service:8081
      - --skip-provider-button=true
      - --session-store-type=redis
      - --redis-connection-url=redis://redis:6379
      - --code-challenge-method=S256
      - --cookie-httponly=true
      - --cookie-secure=false  <span class="tok-comment"># local http lab ONLY; keep true (the default) behind HTTPS</span>
      - --cookie-samesite=lax
      - --email-domain=*
    depends_on:
      - redis
      - bookings-service

  kong:
    image: kong:3.9
    environment:
      KONG_DATABASE: "off"
      KONG_PROXY_LISTEN: "0.0.0.0:8000"
      KONG_ADMIN_LISTEN: "0.0.0.0:8001"
    ports:
      - "127.0.0.1:8000:8000"
      - "127.0.0.1:8001:8001"
    depends_on:
      - oauth2-proxy
      - bookings-service</code></pre>

<p>Next, here is the DB-less <code>kong.yml</code> (<code>_format_version: &quot;3.0&quot;</code>) for <code>kong:3.9</code> OSS showing how Kong sits cleanly alongside <code>oauth2-proxy</code> (routing <code>/oauth2</code> and browser app traffic to it) and protects direct Bearer JWT APIs — without touching paid Enterprise plugins (note that <code>claims_to_verify</code> checks only <code>exp</code>, because many modern IdPs such as newer Keycloak and Auth0 omit <code>nbf</code> from access tokens by default, and listing <code>nbf</code> makes Kong return <code>401</code> when it is missing). <strong>Check the token lifetime too:</strong> <code>maximum_expiration: 900</code> makes Kong reject any token whose <code>exp</code> is more than 900 seconds away, with <code>401</code> and the message <code>exceeds maximum allowed expiration</code>. Default lifetimes are often longer: 24 hours for a custom API on Auth0, a random 60–90 minutes on Microsoft Entra ID. So either configure your IdP to issue access tokens that live at most 900 seconds, or raise this number to match your IdP&#39;s real lifetime — and remember that a longer-lived token stays usable longer after it leaks. Remember to replace both <code>key</code> (your IdP&#39;s exact <code>iss</code> URL) and <code>rsa_public_key</code> with values from your real IdP:</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS (DB-less, _format_version: "3.0")</span>
<span class="tok-comment"># Not executed on authoring machine — requires Docker + real IdP; replace key &amp; rsa_public_key with your IdP values</span>
_format_version: "3.0"
_transform: true

services:
  <span class="tok-comment"># Route 1: Browser OIDC flow handled by open-source oauth2-proxy (Role 2 — OIDC Client/BFF)</span>
  - name: labflow-oidc-bff
    url: http://oauth2-proxy:4180
    routes:
      - name: oidc-auth-and-app
        paths:
          - /oauth2
          - /app
        strip_path: false

  <span class="tok-comment"># Route 2: Direct API traffic verified by Kong OSS jwt plugin against synced IdP RS256 public key</span>
  - name: bookings-service
    url: http://bookings-service:8081
    routes:
      - name: api-bookings-route
        paths:
          - /api/bookings
        strip_path: false
        plugins:
          - name: jwt
            config:
              key_claim_name: iss
              claims_to_verify:
                - exp  <span class="tok-comment"># omit nbf unless your IdP guarantees emitting nbf in every access token</span>
              maximum_expiration: 900  <span class="tok-comment"># seconds; must be &gt;= your IdP&#39;s real access-token lifetime</span>
              uri_param_names: []
              cookie_names: []
              run_on_preflight: false
          - name: request-transformer
            config:
              remove:
                headers:
                  - X-User-Id
                  - X-User-Role
                  - X-User-Scope

consumers:
  - username: labflow-oidc-idp
    jwt_secrets:
      - key: "https://idp.labflow.local/realms/labflow"  <span class="tok-comment"># replace with your real IdP issuer URL (iss claim)</span>
        algorithm: RS256
        rsa_public_key: |
          -----BEGIN PUBLIC KEY-----
          &lt;PASTE_IDP_RS256_PUBLIC_KEY_HERE&gt;
          -----END PUBLIC KEY-----</code></pre>

<p>Once your real IdP is running and you have replaced <code>--oidc-issuer-url</code>, <code>key</code>, and <code>rsa_public_key</code> with its values, start the stack with <code>docker compose up -d</code> and run the four matching <code>curl</code> commands on your laptop:</p>

<pre><code class="language-bash"><span class="tok-comment"># Not executed on authoring machine — start after pointing --oidc-issuer-url, key, and rsa_public_key at your real IdP</span>
docker compose up -d

<span class="tok-comment"># 1. Load declarative config into DB-less Kong (container listens 0.0.0.0:8001, published only on host 127.0.0.1:8001)</span>
curl -sS -X POST http://127.0.0.1:8001/config -F config=@kong.yml

<span class="tok-comment"># 2. Unauthenticated browser hitting /app/bookings through Kong -&gt; oauth2-proxy (--skip-provider-button=true)</span>
curl -i http://127.0.0.1:8000/app/bookings

<span class="tok-comment"># 3. Unauthenticated API client hitting /api/bookings directly</span>
curl -i http://127.0.0.1:8000/api/bookings

<span class="tok-comment"># 4. API client with valid RS256 Bearer JWT from your real IdP + forged X-User-Role header</span>
curl -i http://127.0.0.1:8000/api/bookings &#92;
  -H "Authorization: Bearer &lt;VALID_IDP_RS256_JWT&gt;" &#92;
  -H "X-User-Role: admin"</code></pre>

<p><strong>What you will observe on your laptop (with your real IdP configured):</strong> Command 1 returns <code>201 Created</code> as Kong validates and loads the declarative YAML. Command 2 returns <code>302 Found</code> with a <code>Location</code> header pointing straight to your IdP&#39;s <code>/authorize</code> endpoint (enabled by <code>--skip-provider-button=true</code>; without that flag <code>oauth2-proxy</code> serves a <code>403</code> / sign-in button page instead), and after completing login in a browser <code>/app/bookings</code> proxies cleanly to the Compose <code>bookings-service:8081</code> container. Command 3 returns <code>401 Unauthorized</code> straight from Kong&#39;s <code>jwt</code> plugin without ever waking up <code>bookings-service</code>. Command 4 returns <code>200 OK</code> (as long as the token&#39;s remaining lifetime is within <code>maximum_expiration</code>; otherwise you get <code>401</code>) from the Compose <code>bookings-service</code> container with <code>&quot;xUserRole&quot;:null</code> in the JSON body because Kong&#39;s <code>request-transformer</code> strips the client&#39;s spoofed <code>X-User-Role: admin</code> header before forwarding.</p>

<p><em>What if your company pays for Kong Enterprise or uses Spring Cloud Gateway?</em> On Kong Enterprise, the paid <code>openid-connect</code> plugin replaces <code>oauth2-proxy</code> + static <code>jwt_secrets</code> by accepting an <code>issuer</code> discovery URL, <code>client_id</code>, <code>client_secret</code>, and <code>auth_methods</code> (such as <code>authorization_code</code>, <code>introspection</code>, or <code>bearer</code>) directly inside Kong. On Java stacks, <strong>Spring Cloud Gateway</strong> provides <code>spring-boot-starter-oauth2-client</code> with its built-in <code>TokenRelay</code> gateway filter (or <code>spring-boot-starter-oauth2-resource-server</code> for JWKS/opaque introspection; Spring Boot 4 renames both to <code>spring-boot-starter-security-oauth2-…</code> and deprecates the old names) completely free and open-source — we compare Kong with Spring Cloud Gateway in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">Lesson 7.3</a>.</p>

<h3>Don&#39;t roll your own OAuth2/OIDC — attacker&#39;s view and when to pick battle-tested tools</h3>
<p>Every semester, a student team in team project (or a startup backend dev) says: "OAuth2 is just three HTTP endpoints — <code>/authorize</code>, <code>/token</code>, and <code>/introspect</code> — let&#39;s write our own OAuth2 server in Express/Spring over the weekend so we don&#39;t have to learn Keycloak." <strong>Do not do this in production.</strong></p>

<p>OAuth 2.0 + OpenID Connect is one of the most attack-prone protocol stacks on the modern web. The official IETF <strong>OAuth 2.0 Security Best Current Practice (RFC 9700)</strong> and <strong>OWASP API Security Top 10 (2023)</strong> (<code>API2:2023 Broken Authentication</code> and <code>API5:2023 Broken Function Level Authorization</code>) catalog dozens of subtle failure modes that homegrown implementations almost always miss:</p>

<ul>
  <li><strong>Login CSRF &amp; Session Fixation:</strong> Storing <code>state</code> only in Redis without binding it to the initiating browser (or skipping <code>state</code> entirely — Trap 2 in Demo 2) lets an attacker start their own login, grab a real <code>code</code>+<code>state</code> callback URL, and lure a victim into opening it — silently logging the victim into the attacker&#39;s account to harvest whatever sensitive bookings or payment cards the victim saves next. Always bind <code>state</code> to a temporary <code>HttpOnly; SameSite=Lax</code> cookie and consume it atomically with <code>GETDEL</code>.</li>
  <li><strong>Loose <code>redirect_uri</code> prefix matching:</strong> Checking <code>redirectUri.startsWith(&quot;https://labflow.vn&quot;)</code> instead of exact byte-for-byte allowlist matching allows <code>https://labflow.vn.evil.com/steal</code> or open-redirect chains to exfiltrate one-time authorization codes.</li>
  <li><strong>Introspection HTTP 200 trap &amp; Fail-Open outages:</strong> Treating HTTP 200 <code>{ &quot;active&quot;: false }</code> as valid (Trap 1) or letting traffic through when the IdP times out (Trap 3) turns authentication into decoration.</li>
  <li><strong>Token leakage across boundaries:</strong> Logging raw <code>Authorization</code> headers or query-string <code>?code=</code>/<code>?access_token=</code> values into gateway access logs (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a>), or storing raw tokens as Redis cache keys instead of SHA-256 hashes.</li>
  <li><strong>Scope confusion &amp; Audience mix-up:</strong> Accepting an active token without verifying both <code>iss</code>/<code>aud</code> (confirming the token was minted for LabFlow API, not another app on the same IdP — Trap 5) and the exact <code>scope</code> required by the route (Trap 4).</li>
</ul>

<div class="callout danger"><p><strong>Real-world incident — GitHub OAuth token theft via Heroku and Travis CI (disclosed April 2022):</strong> Even when an IdP&#39;s cryptography is solid, leaked OAuth tokens cause massive blast radius. In April 2022, GitHub disclosed that attackers compromised two third-party OAuth integrators — <strong>Heroku</strong> and <strong>Travis CI</strong> — stole OAuth user tokens issued to those apps, and used them to download data from private repositories across dozens of victim organizations. The four core defenses apply directly to your gateway and OAuth architecture: enforce <strong>least-privilege scopes</strong> per client, keep access <strong>tokens short-lived</strong>, make every token and client <strong>fast to revoke</strong>, and run <strong>anomaly monitoring</strong> (alerting on unusual download spikes, new IP/ASN patterns, or sudden <code>401</code>/<code>403</code> bursts).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "we only built a tiny internal OAuth2 server for our team, we&#39;ll harden it later."</strong> Authentication code is the hardest code in a company to rip out once mobile apps, partner integrations, and microservices depend on its token format and endpoints. A small weekend shortcut routinely lives for 5 years — missing PKCE, missing refresh-token rotation reuse detection, missing key rotation, and missing audit trails. Use a battle-tested IdP or certified client library from day one.</p></div>

<p><strong>Decision map — pick the right battle-tested building block instead of rolling your own:</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Need an Identity Provider (IdP / Authorization Server)?</div><div class="lz-nsub">Run open-source <strong>Keycloak</strong> (self-hosted via Docker/Kubernetes) or a managed IdP (<strong>Auth0</strong>, <strong>AWS Cognito</strong>, <strong>Microsoft Entra ID</strong>, <strong>Clerk</strong>). Never hand-code an OAuth2 Authorization Server.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Need Gateway-as-OIDC-Client (BFF) with Kong 3.9 OSS?</div><div class="lz-nsub">Deploy battle-tested <strong><code>oauth2-proxy</code></strong> beside Kong OSS, or write a thin BFF using certified libraries (<code>openid-client</code> in Node.js, <code>spring-boot-starter-oauth2-client</code> in Spring Boot) — never hand-parse JWTs or write PKCE/state crypto from scratch.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Need high-throughput stateless API auth on Kong 3.9 OSS?</div><div class="lz-nsub">Have your IdP issue short-lived RS256 JWTs, sync public keys into Kong&#39;s hardened <code>jwt</code> plugin via CI/decK, and lock down backend ports on a private network (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Need RFC 7662 opaque introspection or native OIDC inside the gateway?</div><div class="lz-nsub">On Kong 3.9 OSS, opaque introspection requires a custom Kong plugin or a dedicated verification service (remember: <code>oauth2-proxy</code> handles OIDC login and Bearer JWTs, not RFC 7662 opaque introspection). Outside Kong, use <strong>Spring Cloud Gateway / Spring Security Resource Server</strong> (<code>opaqueToken</code>), <strong>Envoy</strong> with your own <code>ext_authz</code> service, or licensed <strong>Kong Enterprise</strong> (<code>openid-connect</code> plugin) — weigh license cost against operational simplicity.</div></div></div>
</div>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>Keep gateway OAuth2/OIDC config in Git with peer review — and secrets in a vault, never in YAML:</strong> Route-to-scope policies, discovery URLs, and <code>redirect_uri</code> allowlists live in Git and pass staging first. Meanwhile <code>client_secret</code>, session-encryption keys, and Redis passwords are injected at runtime via environment variables or a secret manager (Vault/KMS) — never committed to <code>kong.yml</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>).</li>
  <li><strong>Keep the Admin API locked off the Internet and use per-client revocable credentials:</strong> Every calling application (web BFF, mobile app, partner backend, lobby kiosk) receives its own <code>client_id</code> and minimal <code>scope</code> set so revoking one compromised client never knocks out the others.</li>
  <li><strong>Set tight timeouts and circuit breakers on every IdP call:</strong> Just as cuongthai.com&#39;s Cloudflare edge cuts hung requests around 100–125 seconds (524) and its LLM gateway opens a circuit breaker on auth failures, your API Gateway must cap <code>/oauth/introspect</code> and <code>/token</code> calls at a few hundred milliseconds to ~1–2 seconds and <strong>fail closed</strong> (<code>503</code>), preventing an IdP slowdown from exhausting all gateway worker connections (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Lesson 6.3</a>).</li>
  <li><strong>Monitor introspection cache hit ratio, IdP p95 latency, and <code>401</code>/<code>403</code>/<code>503</code> spikes per route:</strong> A sudden drop in Redis cache hit rate signals either a Redis blip or a random-token flood attack hammering your IdP; a spike in <code>403 insufficient_scope</code> flags a misconfigured client deployment (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>).</li>
  <li><strong>Roll out auth migrations with canary traffic and written rollback criteria:</strong> When switching a service from legacy session cookies or static API keys to OIDC/Phantom Tokens, run dual acceptance or route a small canary cohort first with explicit rollback triggers on <code>401</code>/<code>5xx</code> rates.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;When an API Gateway already has a JWT plugin, why do some companies still use OAuth2 Token Introspection (RFC 7662)?&quot;</strong>
    <br /><em>Model answer:</em> Stateless JWTs are fast, but their payload is readable via Base64URL and they cannot be revoked instantly before <code>exp</code>. Opaque access tokens reveal zero internal data outside your network and can be revoked at the IdP immediately — the gateway verifies them via back-channel <code>POST /oauth/introspect</code>, checks <code>active === true</code>, <code>iss</code>/<code>aud</code>, and <code>scope</code>, and caches the active result briefly in Redis so the IdP isn&#39;t overwhelmed.
    <br /><em>Follow-up &quot;why&quot;:</em> &quot;Why must the gateway check <code>body.active === true</code> instead of just checking HTTP status <code>200</code>?&quot;
    <br /><em>Common mistake:</em> Saying &quot;Introspection returns 401 for revoked tokens&quot; — once the gateway authenticates validly with its client credentials, RFC 7662 returns HTTP <code>200 OK</code> with <code>{&quot;active&quot;: false}</code> even for dead tokens (<code>401</code> only happens if the gateway&#39;s own client credentials fail)!</li>
  <li><strong>[Fresher → 1–2 years] &quot;Explain the Phantom Token pattern at an API Gateway and why microservices behind the gateway love it.&quot;</strong>
    <br /><em>Model answer:</em> External clients hold an opaque access token (nothing sensitive is exposed). The API Gateway introspects it once (with Redis SHA-256 caching), strips the opaque token, and swaps it for a short-lived signed internal JWT (e.g., 60s) or trusted <code>X-User-*</code> headers before proxying downstream. Microservices get rich, structured claims with local verification and zero extra network calls to the IdP.
    <br /><em>Follow-up &quot;why&quot;:</em> &quot;Why should the Redis cache key be <code>SHA-256(token)</code> instead of the raw Bearer token string?&quot;
    <br /><em>Common mistake:</em> Forwarding the raw opaque token to every microservice so every service calls <code>/oauth/introspect</code> redundantly, multiplying latency and IdP load.</li>
  <li><strong>[1–2 years] &quot;Why would a team make the API Gateway (or a BFF proxy) act as the OIDC Client instead of letting a React SPA hold <code>access_token</code> and <code>refresh_token</code> in <code>localStorage</code>?&quot;</strong>
    <br /><em>Model answer:</em> Browser JavaScript can be compromised by XSS, which would immediately steal tokens stored in <code>localStorage</code>. With Gateway-as-OIDC-Client (Token Handler BFF), the gateway completes Authorization Code + PKCE + <code>nonce</code>, binds <code>state</code> to the initiating browser with a temporary <code>HttpOnly; SameSite=Lax</code> cookie verified and atomically deleted via <code>GETDEL</code> on callback (preventing Login CSRF), keeps <code>access_token</code> and <code>refresh_token</code> server-side in Redis, and gives the browser only an <code>HttpOnly; Secure; SameSite=Lax</code> session cookie. When refreshing expired access tokens, it locks per session and persists any rotated <code>refresh_token</code>.
    <br /><em>Follow-up &quot;why&quot;:</em> &quot;Why is storing <code>state</code> in Redis alone not enough to stop Login CSRF — and what new attack vector do cookies introduce on mutating routes?&quot;
    <br /><em>Common mistake:</em> Only checking whether <code>state</code> exists in Redis (allowing an attacker to send their own valid <code>code</code>+<code>state</code> link to a victim), or forgetting CSRF defenses (<code>SameSite=Lax</code> + <code>Origin</code>/CSRF token checks) after moving from Bearer headers to cookies.</li>
  <li><strong>[3+ years / System Design] &quot;We run 15 Kong 3.9 OSS nodes serving 30,000 req/s and must integrate with Keycloak using opaque tokens and instant logout. Walk through the architecture, failure modes, and what happens if Keycloak hangs for 10 seconds.&quot;</strong>
    <br /><em>Model answer:</em> First, be honest about licensing and tool boundaries: Kong 3.9 OSS does not include the paid <code>openid-connect</code> plugin, Kong&#39;s OSS <code>oauth2</code> plugin requires DB mode and acts as an Authorization Server, and <code>oauth2-proxy</code> only handles browser OIDC login and Bearer JWTs (not RFC 7662 opaque introspection). So for opaque token introspection, either write a custom Kong OSS plugin / dedicated auth verification service, switch to Envoy <code>ext_authz</code> with your own verification service or Spring Cloud Gateway (<code>opaqueToken</code> resource server), or budget for Kong Enterprise. At 30,000 req/s, cache positive results in a Redis cluster keyed by <code>SHA-256(token)</code> with TTL = <code>min(30s, exp - now)</code>, coalesce concurrent misses (single-flight), and check <code>active</code> + <code>iss</code>/<code>aud</code> + <code>scope</code>. For instant logout, remember Keycloak does not directly delete Redis keys — OIDC Back-Channel Logout only posts a <code>logout_token</code> containing <code>sub</code>/<code>sid</code>, so you must build a logout webhook endpoint plus a <code>sid</code>/<code>sub</code> → cache-key index in Redis (without it, revocation lags by up to the TTL). If Keycloak hangs, enforce a strict 200–500ms timeout + circuit breaker and <strong>fail closed</strong> with <code>503</code> for uncached tokens so gateway worker pools don&#39;t saturate while cached active sessions finish their short TTL cleanly.
    <br /><em>Follow-up &quot;why&quot;:</em> &quot;Why not fail open when Keycloak is unreachable so paying customers aren&#39;t interrupted?&quot;
    <br /><em>Common mistake:</em> Assuming Kong OSS includes <code>openid-connect</code>, claiming <code>oauth2-proxy</code> does opaque introspection, assuming Keycloak deletes Redis keys automatically, or proposing fail-open on authentication — turning an availability incident into a total security breach.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/api-gateway-2-3-oauth2-oidc/01-introspection-phantom-token.mjs</code> (if running on your laptop outside this workspace, run <code>npm i ioredis</code>, start Redis with <code>-p 21430:6379 -p 21435:6379</code> so both Demo 1 and Demo 2 connect, and comment out the <code>import ... cong-cu/redis-tam.mjs</code> line along with <code>batRedisTam</code> and <code>redisSrv.tat()</code>). Confirm that <code>1.2</code> returns <code>cache=HIT</code> with <code>idpCalls=1</code>, <code>sawOpaque=false</code>, <code>1.4</code> rejects <code>aud=billing-api</code> with <code>401 invalid_audience_or_issuer</code>, and <code>1.5</code> prints <code>rawTokenInKey=false</code>.</li>
    <li>Open <code>chay/api-gateway-2-3-oauth2-oidc/01-introspection-phantom-token.mjs</code> and temporarily change <code>const deleted = await redis.del(cacheKey);</code> to <code>const deleted = 0;</code> inside the <code>/internal/cache/invalidate</code> handler. Re-run and observe lines <code>2.1</code> and <code>2.2</code>: line <code>2.1</code> prints <code>invalidated=false</code> and line <code>2.2</code> still returns <code>HTTP 200</code> from the stale Redis cache until <code>MAX_CACHE_TTL_SEC</code> expires! This proves firsthand why short TTLs plus back-channel invalidation matter. Restore the line afterwards.</li>
    <li>Run <code>node chay/api-gateway-2-3-oauth2-oidc/02-gateway-oidc-client-and-traps.mjs</code> and inspect Phase 1 step <code>1.5</code> (two parallel calls → <code>HTTP 200/200</code>, <code>idpRefreshCount=1</code>, <code>refreshTokenRotated=true</code>) and all five <code>Vuln GW</code> vs <code>Safe GW</code> rows in Phase 2 (including Trap 2 where Safe GW blocks an attacker&#39;s real <code>code</code>+<code>state</code> link via the missing <code>lf_oidc_state</code> cookie, and Trap 5 blocking wrong <code>aud</code>).</li>
    <li>In <code>chay/api-gateway-2-3-oauth2-oidc/02-gateway-oidc-client-and-traps.mjs</code>, inspect <code>createVulnGateway()</code> and write down the exact fixes needed for Trap 1 (<code>info.active !== true</code>), Trap 4 (checking <code>bookings:write</code> in <code>info.scope</code>), and Trap 5 (checking <code>info.iss</code> and <code>info.aud</code>).</li>
    <li><em>LabFlow architecture exercise (on paper):</em> Decide whether your LabFlow web frontend (React) and mobile/IoT clients should use <strong>Role 1 (JWKS or Introspection + Phantom Token)</strong> or <strong>Role 2 (Gateway OIDC Client / BFF)</strong>, and write two sentences explaining how you would deploy it on <code>kong:3.9</code> OSS without paying for Kong Enterprise (remembering what <code>oauth2-proxy</code> can and cannot do).</li>
  </ol>
  <p><strong>Done when:</strong> both Node scripts exit with code <code>0</code>; changing <code>redis.del(cacheKey)</code> to <code>0</code> in Demo 1 prints <code>invalidated=false</code> on <code>2.1</code> and <code>HTTP 200</code> on <code>2.2</code>; and you can clearly distinguish <code>401 token_inactive</code>, <code>401 invalid_audience_or_issuer</code>, <code>403 insufficient_scope</code>, <code>400 state_cookie_mismatch_or_missing</code>, and <code>503 idp_unavailable</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Token Introspection (RFC 7662)</span><span class="v">A standard back-channel <code>POST /oauth/introspect</code> call where the gateway asks the IdP whether an opaque token is currently active and what claims/scopes it carries.</span></div>
  <div class="kv"><span class="k">Opaque token</span><span class="v">A random, unguessable access token string carrying zero readable payload — prevents leaking internal claims and enables instant revocation at the IdP.</span></div>
  <div class="kv"><span class="k">Phantom Token pattern</span><span class="v">An API Gateway pattern that accepts an opaque token externally, introspects it once (with cache), strips it, and forwards a short-lived signed internal JWT to microservices.</span></div>
  <div class="kv"><span class="k">Gateway as OIDC Client (Token Handler BFF)</span><span class="v">Running the OIDC login handshake and storing OAuth tokens server-side in Redis at the gateway, issuing only an <code>HttpOnly</code> session cookie to the browser.</span></div>
  <div class="kv"><span class="k">Fail-closed</span><span class="v">Rejecting requests (<code>503</code>/<code>401</code>) whenever the IdP is unreachable or times out — never letting unverified traffic pass during an outage.</span></div>
  <div class="kv"><span class="k">Scope enforcement</span><span class="v">Checking that an active token actually carries the specific permission string (e.g., <code>bookings:write</code>) required by a route, returning <code>403 insufficient_scope</code> otherwise.</span></div>
  <div class="kv"><span class="k">Kong OSS vs Enterprise boundary</span><span class="v"><code>kong:3.9</code> OSS includes <code>jwt</code> and DB-only <code>oauth2</code>, while the full <code>openid-connect</code> plugin is paid Enterprise only.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Separate the gateway&#39;s three OAuth2/OIDC roles:</strong> use the gateway as an <em>OAuth2 Resource Gate (PEP)</em> (JWT or Introspection) or an <em>OIDC Client / BFF</em> — avoid turning the gateway into your Authorization Server.</li>
  <li><strong>Make Introspection fast and safe:</strong> verify <code>body.active === true</code> (not just HTTP 200), <code>iss</code>/<code>aud</code>, and required <code>scope</code>; cache in Redis under <code>SHA-256(token)</code> with TTL = <code>min(policy_ttl, exp - now)</code> + single-flight; build a logout webhook + <code>sid</code>/<code>sub</code> index if you need revocation faster than TTL; and fail closed (<code>503</code>) on IdP timeouts.</li>
  <li><strong>Use Phantom Tokens to protect internal details:</strong> keep meaningless opaque tokens outside your perimeter and translate them to short-lived signed internal JWTs or trusted <code>X-User-*</code> headers inside.</li>
  <li><strong>Keep browser tokens out of <code>localStorage</code>:</strong> when acting as an OIDC Client / BFF, bind <code>state</code> to a temporary <code>HttpOnly; SameSite=Lax</code> cookie + atomic <code>GETDEL</code> (stopping Login CSRF), store tokens in Redis behind an <code>HttpOnly; Secure; SameSite=Lax</code> session cookie, lock parallel refreshes + save rotated <code>refresh_token</code>s, and pair cookies with CSRF defenses.</li>
  <li><strong>Know Kong 3.9 OSS&#39;s real limits:</strong> <code>openid-connect</code> is paid Enterprise only and OSS <code>oauth2</code> requires PostgreSQL (not DB-less); open-source teams pair Kong OSS with <code>oauth2-proxy</code> for browser OIDC login (and Bearer JWTs), synced RS256 <code>jwt</code> for stateless APIs, or a custom plugin / separate service / Spring Resource Server (<code>opaqueToken</code>) / Envoy <code>ext_authz</code> for RFC 7662 opaque introspection.</li>
  <li><strong>Never roll your own OAuth2/OIDC (and learn from GitHub&#39;s April 2022 incident):</strong> rely on Keycloak/Auth0/Cognito/Entra ID and certified client libraries, keep scopes minimal and tokens short-lived/revocable, and monitor anomalies; next, learn how to lock down consumer groups, IP allowlists, and mTLS to upstreams in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Official Documentation</span><span class="lc-sub">Reference for Kong Gateway architecture and plugins, including which authentication plugins belong to OSS versus licensed Enterprise tiers.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less Mode &amp; Declarative Config</span><span class="lc-sub">Explains DB-less constraints (including why DB-backed plugins such as OSS oauth2 cannot run with KONG_DATABASE=off) and _format_version: &quot;3.0&quot; setup.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-cloud-gateway/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Cloud Gateway — Official Reference</span><span class="lc-sub">Open-source Java gateway alternative with first-class Spring Security OAuth2 Client (TokenRelay BFF) and OAuth2 Resource Server (JWT + opaque introspection) support.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Covers API2:2023 Broken Authentication and API5:2023 Broken Function Level Authorization — why missing scope checks, weak state validation, and fail-open auth break APIs.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Cookies, Authentication &amp; Status Codes</span><span class="lc-sub">Exact semantics of HttpOnly, Secure, SameSite cookies, Authorization headers, and 401 vs 403 vs 503 responses.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.3 · Xác thực và phân quyền ở tầng gateway</span>
<h2>Đặt OAuth2 và OpenID Connect ở tầng gateway: introspection, gateway làm client OIDC và vì sao tuyệt đối không tự chế</h2>
<p class="lead">Ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a>, API Gateway của bạn đã tự kiểm JWT ký bất đối xứng RS256 ngay tại chỗ bằng khoá công khai lưu sẵn. Cách đó chạy rất nhanh khi chính <code>auth-service</code> của đội phát JWT ngắn hạn — nhưng ra công ty bạn sẽ lập tức gặp ba bài toán khó hơn: nếu một <strong>Identity Provider (IdP — nhà cung cấp danh tính bên ngoài)</strong> như Google, Keycloak, Auth0 hay Microsoft Entra ID phát <em>opaque token (token mờ, chuỗi ngẫu nhiên không giải mã được)</em> thì gateway kiểm kiểu gì? Nếu bộ phận bảo mật yêu cầu khoá tài khoản sinh viên vi phạm và thu hồi phiên có hiệu lực <em>ngay lập tức</em> thì làm sao? Và làm thế nào để trình duyệt đăng nhập qua OIDC mà không bao giờ phải lưu token OAuth vào <code>localStorage</code>? Bài này giải trọn vai trò của API Gateway trong OAuth2/OIDC: <strong>Token Introspection (kiểm tra trạng thái token theo RFC 7662) kèm mẫu Phantom Token (token bóng ma)</strong>, <strong>gateway đóng vai OIDC Client / BFF</strong>, sự thật giữa <strong>Kong 3.9 OSS (bản mã nguồn mở) và bản trả phí Enterprise</strong>, cùng lý do vì sao <strong>không bao giờ tự chế máy chủ OAuth2/OIDC</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/authentication/learn?lessonSlug=auth-8-1-oauth-la-gi">Authentication 8.1 (OAuth dùng để làm gì, và ba thứ nó bị lẫn với)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-8-2-luong-code-pkce">8.2 (Luồng authorization code kèm PKCE)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-8-3-state-nonce-redirect">8.3 (state, nonce và redirect_uri)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-8-4-id-token">8.4 (ID token so với access token)</a> và <a href="/courses/authentication/learn?lessonSlug=auth-8-5-lam-client-that">8.5 (Làm client thật)</a>: OAuth 2.1 dùng để uỷ quyền truy cập có phạm vi (authorization), OpenID Connect (OIDC) thêm lớp danh tính bằng <code>id_token</code> và tài liệu discovery, còn mọi client hiện đại đều dùng luồng Authorization Code kèm PKCE thay cho luồng implicit đã bị bỏ. Bài này KHÔNG giảng lại lý thuyết giao thức gốc đó — mà tập trung 100% vào <strong>vai trò của API Gateway trong luồng OAuth2/OIDC: introspection, mẫu Phantom Token, gateway làm OIDC client/BFF, phần nào có sẵn hay thuộc bản trả phí ở Kong 3.9 OSS và các bẫy thực chiến ở tầng cổng</strong>.</p></div>

<h3>Ba vai trò khác nhau của API Gateway trong OAuth2 và OIDC — và vai trò bạn nên tránh</h3>
<p>Quay lại hình ảnh toà nhà văn phòng nhiều công ty quen thuộc. Ở Bài 2.2, tự trường đại học in thẻ ra vào cho từng người. Bây giờ giả sử LabFlow kết nối với cơ quan cấp hộ chiếu bên ngoài — một <strong>Identity Provider (IdP — nhà cung cấp danh tính)</strong> như Keycloak, Auth0, Google hoặc tài khoản SSO của trường. Đứng ở quầy lễ tân tầng trệt (<strong>API Gateway</strong>), bạn có thể giao cho lễ tân một trong <strong>ba vai trò hoàn toàn khác nhau</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Vai 1 — Cổng bảo vệ tài nguyên (OAuth2 Resource Gate / PEP)</span><span class="lz-v"><strong>PEP</strong> (Policy Enforcement Point — điểm thực thi chính sách) là chốt kiểm tra ở ngay cửa ra vào, nơi đối chiếu quy tắc bảo mật để quyết định cho request đi tiếp hay chặn lại. Ở vai này, ứng dụng di động, backend đối tác hoặc SPA đã có sẵn <code>access_token</code> do IdP cấp; lễ tân kiểm vé tại chỗ (JWT + JWKS) hoặc gọi điện đường dây nóng hỏi thẳng cơ quan cấp hộ chiếu xem vé còn hiệu lực không (<strong>Token Introspection — RFC 7662</strong>), đối chiếu <code>iss</code>/<code>aud</code> và <code>scope (phạm vi quyền)</code>, rồi mới cho lên tầng Node.js và Spring Boot.</span></div>
  <div class="lz-layer"><span class="lz-k">Vai 2 — Client OIDC ở cổng (OIDC Client / Token Handler BFF)</span><span class="lz-v">Trình duyệt KHÔNG BAO GIỜ cầm token OAuth thật. Chính quầy lễ tân đứng ra bắt tay đăng nhập OIDC với IdP, cất chặt <code>access_token</code> và <code>refresh_token</code> vào két sắt sau quầy (<strong>Redis</strong>), rồi chỉ phát cho trình duyệt một vòng tay nhựa <code>HttpOnly</code> (session cookie). Mỗi lần khách gọi API, lễ tân tự lấy token thật trong két gắn vào trước khi gọi service phía sau.</span></div>
  <div class="lz-layer"><span class="lz-k">Vai 3 — Máy chủ uỷ quyền (Authorization Server — tự phát token)</span><span class="lz-v">Biến quầy lễ tân thành luôn sở cấp hộ chiếu (đây là điều plugin <code>oauth2</code> có sẵn trong Kong 3.9 OSS làm). Ở kiến trúc hiện đại, <strong>gần như không đội nào chọn cách này</strong>: quản lý tài khoản, xác thực hai lớp (MFA), quên mật khẩu và danh bạ người dùng thuộc về IdP chuyên dụng, không phải nhồi vào cơ sở dữ liệu của gateway.</span></div>
</div>

<p>Tách bạch ba vai trò này xoá sạch sự mơ hồ lớn nhất khi sinh viên hay fresher nghe tới "gắn OAuth2/OIDC vào gateway". Khi kiến trúc sư trưởng bảo "đưa OAuth2/OIDC lên gateway", ý họ gần như luôn là <strong>Vai 1</strong> (kiểm token + scope từ IdP ngoài bằng JWKS hoặc Introspection) hoặc <strong>Vai 2</strong> (để cổng lo đăng nhập OIDC và giữ phiên bằng cookie <code>HttpOnly</code> cho trình duyệt) — hiếm khi là Vai 3.</p>

<p><strong>Nếu… thì sao?</strong> Thử tưởng tượng đồ án nhóm LabFlow mở rộng để giảng viên đăng nhập bằng tài khoản Microsoft Entra ID của trường, còn cổng đối tác gọi <code>/api/rooms</code> bằng token OAuth2 máy-với-máy. Nếu bạn viết code đăng nhập Entra ID trong Express rồi lại viết lại bản khác trong Spring Boot, mỗi service mới sinh ra lại kéo theo một bộ cấu hình OIDC riêng, kho phiên riêng và <code>redirect_uri</code> riêng. Đưa khâu kiểm token và đăng nhập OIDC lên tầng cổng giúp cả Node.js lẫn Spring Boot chỉ cần tuân theo một hợp đồng danh tính duy nhất.</p>

<h3>Token Introspection (RFC 7662) và mẫu Phantom Token — thu hồi tức thì mà không lộ dữ liệu nội bộ</h3>
<p>Ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a>, ta đã thấy hai mặt của JWT tự chứa: kiểm ngoại tuyến cực nhanh, nhưng <strong>bất kỳ ai cầm chuỗi JWT cũng giải mã Base64URL đọc sạch payload</strong> (lộ tên vai trò nội bộ, mã phòng ban hay email ra ngoài Internet), và <strong>không thể thu hồi ngay lập tức</strong> trước hạn <code>exp</code> nếu không thêm kho trạng thái ở máy chủ. Với các API yêu cầu bảo mật chặt (ngân hàng, y tế, trang quản trị, hoặc hệ thống đòi bấm "Đăng xuất mọi thiết bị" phải có tác dụng ngay trong vài giây), IdP sẽ cấp <strong>opaque access token (token truy cập mờ)</strong> — chỉ là một chuỗi ngẫu nhiên vô nghĩa như <code>lf_op_student_booking_9f8a7b6c5d4e</code>.</p>

<p>Vì token mờ không chứa bất kỳ trường thông tin nào bên trong, gateway không thể tự giải mã. Thay vào đó, gateway dùng chuẩn <strong>OAuth 2.0 Token Introspection (RFC 7662 — kiểm tra thông tin token)</strong>: cổng gửi một yêu cầu <code>POST /oauth/introspect</code> qua kênh sau (back-channel) tới IdP, tự xác thực bằng <code>client_id</code> và <code>client_secret</code> của chính gateway (HTTP Basic Auth), kèm thân biểu mẫu <code>token=&lt;opaque_token&gt;&amp;token_type_hint=access_token</code>. Khi gateway tự xác thực hợp lệ (còn nếu sai <code>client_id</code>/<code>client_secret</code> thì IdP trả <code>401 invalid_client</code>), IdP trả về mã <strong>HTTP 200 OK</strong> kể cả khi token đã chết — kèm JSON dạng <code>{ "active": true, "iss": "...", "aud": "labflow-api", "sub": "sv_khanh", "scope": "rooms:read bookings:write", "exp": ... }</code> nếu còn sống, hoặc chỉ vỏn vẹn <code>{ "active": false }</code> nếu token bị thu hồi, hết hạn hay bịa đặt.</p>

<p><strong>Cái giá phải trả — và hai kỹ thuật biến Introspection thành kiến trúc chạy được ở production:</strong></p>
<ol>
  <li><strong>Cache có trần thời gian trong Redis + gom yêu cầu trùng (Single-Flight Coalescing):</strong> Nếu mỗi request vào API đều buộc gateway gọi mạng sang IdP, độ trễ sẽ tăng gấp đôi và IdP trở thành nút cổ chai chết đầu tiên khi đông khách. <strong>Single-flight</strong> (gom lượt gọi trùng) nghĩa là nếu 100 request cùng mang một token chưa có trong cache ập tới cùng lúc, gateway chỉ gửi <em>đúng 1</em> yêu cầu sang IdP rồi chia chung kết quả cho cả 99 request đang chờ, tránh làm ngập IdP. Việc lưu tạm kết quả introspection hợp lệ vào <strong>Redis</strong> (dùng chung cho mọi node gateway) tuân theo ba quy tắc thép:
    <ul>
      <li><strong>Tuyệt đối KHÔNG dùng chuỗi Bearer token gốc làm khoá Redis:</strong> luôn băm bằng <code>SHA-256</code> trước (<code>introspect:&lt;sha256&gt;</code>). Lỡ ai chạy <code>KEYS</code> hay <code>MONITOR</code> trên Redis cũng chỉ thấy mã băm, không trộm được token sống.</li>
      <li><strong>Chặn trần TTL (thời gian sống cache) theo cả chính sách lẫn hạn <code>exp</code> của chính token:</strong> tính <code>ttl = min(MAX_CACHE_TTL_SEC, token.exp - now)</code> (thường 15–60 giây). Không bao giờ để cache sống dai hơn <code>exp</code>!</li>
      <li><strong>Thiết kế rõ cơ chế xoá cache kênh sau (back-channel invalidation):</strong> IdP <em>không</em> tự bắn lệnh <code>DEL introspect:&lt;sha256&gt;</code> vào Redis của bạn — chuẩn OIDC Back-Channel Logout chỉ gửi một <code>logout_token</code> đã ký chứa <code>sub</code>/<code>sid</code> chứ không chứa chuỗi access token gốc. Muốn thu hồi có hiệu lực tức thì, đội bạn phải tự viết một endpoint nhận sự kiện đăng xuất/thu hồi đó và giữ thêm chỉ mục trong Redis ánh xạ <code>sid</code>/<code>sub</code> → các khoá <code>introspect:&lt;sha256&gt;</code> đang cache để xoá ngay; nếu không xây cơ chế này, việc thu hồi sẽ trễ tối đa bằng thời gian TTL của cache.</li>
    </ul>
  </li>
  <li><strong>Mẫu Phantom Token (Token bóng ma — ngoài mờ, trong JWT đã ký):</strong> Nếu gateway cứ chuyển tiếp nguyên cái token mờ xuống <code>bookings-service</code> (Spring Boot), chẳng lẽ backend lại phải gọi <code>/oauth/introspect</code> thêm một lần nữa? Thay vì thế, sau khi gateway gọi introspection một lần ở cửa, gateway <strong>gỡ bỏ hoàn toàn token mờ</strong> và đổi nó thành một <strong>JWT nội bộ ngắn hạn</strong> (ví dụ sống 60 giây, ký bằng khoá nội bộ của gateway) kèm các header sạch <code>X-User-Id</code> / <code>X-User-Scope</code>. Người ngoài Internet chỉ thấy chuỗi ngẫu nhiên vô nghĩa; còn các microservice bên trong nhận đầy đủ thông tin có chữ ký xác minh được mà tốn 0 lượt gọi thêm tới IdP!</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 — Vào cửa</span><span class="lz-t">Client gửi opaque Bearer</span><span class="lz-d">Client bên ngoài gửi <code>Authorization: Bearer lf_op_...</code>. Không một vai trò hay dữ liệu nội bộ nào bị lộ ra khỏi mạng công ty.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 — Băm &amp; Tra cache</span><span class="lz-t">Tìm trong Redis theo SHA-256</span><span class="lz-d">Gateway tính <code>introspect:&lt;sha256(token)&gt;</code>. Nếu trúng cache (HIT) thì bỏ qua IdP; nếu trượt (MISS) thì gom các request cùng token vào một lượt gọi duy nhất.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 — RFC 7662</span><span class="lz-t">Gọi POST /oauth/introspect</span><span class="lz-d">Gateway gọi IdP với timeout ngắn (vd 250ms). Kiểm tra <code>body.active === true</code> (không bao giờ chỉ nhìn mã HTTP 200!), đối chiếu <code>iss</code> và <code>aud</code> (từ chối token cấp cho API khác), và kiểm <code>scope</code> bắt buộc của route.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 — Hoán đổi bóng ma</span><span class="lz-t">Gỡ token mờ, cấp JWT nội bộ</span><span class="lz-d">Gateway lưu cache với <code>min(30s, exp - now)</code>, xoá token mờ khỏi request và gắn JWT nội bộ sống 60s kèm header <code>X-User-*</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 — Xuống service</span><span class="lz-t">Node.js / Spring Boot xử lý</span><span class="lz-d">Backend xác minh danh tính nội bộ, tự kiểm quyền sở hữu để chặn <strong>BOLA</strong> (Broken Object Level Authorization — lỗi phân quyền mức đối tượng, ví dụ sinh viên A dùng token hợp lệ của mình để xem hoặc sửa lịch đặt phòng của sinh viên B) và trả <code>200 OK</code> mà không cần gọi sang IdP bên ngoài.</span></div>
</div>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>JWT phi trạng thái + JWKS (Bài 2.2)</th><th>Opaque Token + Introspection (RFC 7662)</th><th>Mẫu Phantom Token (Ngoài mờ → Trong JWT nội bộ)</th></tr>
  </thead>
  <tbody>
    <tr><td>Độ trễ ở tầng gateway</td><td>Thấp nhất (chỉ kiểm chữ ký cục bộ trong RAM).</td><td>Cao nếu không cache; thấp khi có cache SHA-256 trên Redis.</td><td>Thấp với cache Redis; các service phía sau vẫn kiểm cục bộ cực nhanh.</td></tr>
    <tr><td>Thu hồi tức thì (Instant revocation)</td><td>Khó (phải chờ hết <code>exp</code> trừ khi dựng thêm danh sách chặn <code>jti</code>).</td><td>Có sẵn ở IdP (tức thì khi TTL ngắn hoặc có lệnh xoá cache).</td><td>Tức thì ở ranh giới gateway (JWT nội bộ chỉ sống tầm ~60 giây).</td></tr>
    <tr><td>Dữ liệu lộ ra trình duyệt / mạng ngoài</td><td>Payload đọc được bằng Base64URL bởi bất kỳ ai cầm token.</td><td>Không lộ gì — chỉ là chuỗi ngẫu nhiên mờ đục.</td><td>Không lộ gì bên ngoài; đầy đủ claim cấu trúc cho service bên trong.</td></tr>
    <tr><td>Khi IdP bị chậm hoặc sập</td><td>Token đang có vẫn chạy tới khi cache JWKS hoặc token hết hạn.</td><td>Token chưa cache phải <strong>đóng cửa</strong> (<code>503</code>); token trong cache chạy nốt TTL ngắn.</td><td>Giống Introspection — bắt buộc có timeout chặt và cầu dao (circuit breaker).</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy RFC 7662 Introspection trả <code>HTTP 200</code> tưởng là token hợp lệ mà quên kiểm <code>body.active === true</code>.</strong> Theo đúng đặc tả RFC 7662, khi gateway xác thực hợp lệ bằng thông tin client của mình, IdP vẫn trả mã <strong>HTTP 200 OK</strong> ngay cả khi token đã bị thu hồi, hết hạn hay là chuỗi bịa đặt — dấu hiệu duy nhất báo token chết nằm ở trường <code>{ "active": false }</code> trong JSON! Đoạn middleware tự viết nào chỉ kiểm <code>if (res.ok)</code> sẽ mở toang cửa cho tài khoản đã bị khoá đi thẳng vào API production (bạn sẽ tận mắt thấy cú vượt rào này ở Demo 2).</p></div>

<h3>Gateway làm Client OIDC (Token Handler BFF) — giữ sạch token OAuth khỏi trình duyệt</h3>
<p>Bây giờ xét tới ứng dụng chạy trên trình duyệt — như giao diện React của LabFlow hay bảng quản trị Next.js. Như bạn đã học ở <a href="/courses/authentication/learn?lessonSlug=auth-4-5-cat-token-o-dau">Authentication 4.5</a>, lưu <code>access_token</code> và <code>refresh_token</code> vào <code>localStorage</code> đồng nghĩa chỉ cần một lỗi XSS (chèn mã JavaScript độc) hoặc một gói npm bị cài cắm là kẻ xấu đọc sạch cả refresh token sống dài ngày rồi giả mạo người dùng từ nửa vòng trái đất.</p>

<p>Kiến trúc phòng thủ hiện đại (hay gọi là <strong>Token Handler</strong> hoặc <strong>BFF có OIDC</strong> — ta sẽ học sâu hơn về mô hình BFF ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Bài 4.4</a>) nhấc hẳn phần OIDC client <em>ra khỏi mã JavaScript trên trình duyệt và đặt lên tầng API Gateway</em> (hoặc một proxy xác thực đứng ngay sát gateway):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 — Chuyển hướng</span><span class="lz-t">Trình duyệt chưa có cookie vào /app</span><span class="lz-d">Không thấy cookie <code>lf_sid</code>. Gateway sinh <code>state</code>, <code>nonce</code> và bộ PKCE <code>S256</code>, lưu vào Redis (TTL 5 phút), đồng thời đặt thêm cookie tạm <code>lf_oidc_state=&lt;sha256(state)&gt;; HttpOnly; Secure; SameSite=Lax; Path=/oauth2/callback</code> để trói phiên đăng nhập vào đúng trình duyệt này rồi trả <code>302</code> đẩy sang trang <code>/authorize</code> của IdP.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 — Quay lại</span><span class="lz-t">IdP trả mã dùng một lần (code)</span><span class="lz-d">Đăng nhập xong, trình duyệt quay về <code>/oauth2/callback?code=...&amp;state=...</code> kèm theo cookie <code>lf_oidc_state</code>. Gateway kiểm <code>sha256(query.state)</code> phải khớp cookie (chặn Login CSRF ngay cả khi kẻ tấn công tự đăng nhập lấy <code>code</code>+<code>state</code> thật rồi dụ nạn nhân mở link), đọc và xoá nguyên tử khoá Redis bằng lệnh <code>GETDEL</code> (dùng đúng một lần), rồi xoá cookie tạm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 — Kênh sau</span><span class="lz-t">Đổi code lấy token + kiểm ID token</span><span class="lz-d">Gateway tự gửi <code>code</code> + <code>code_verifier</code> + <code>client_secret</code> thẳng tới <code>/token</code> của IdP, rồi xác minh chữ ký RS256 và <code>iss</code>, <code>aud</code>, <code>exp</code>, <code>nonce</code> của <code>id_token</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 — Két Redis &amp; Cookie</span><span class="lz-t">Cất token trong Redis, phát cookie</span><span class="lz-d">Gateway lưu <code>access_token</code> và <code>refresh_token</code> trong Redis dưới mã phiên ngẫu nhiên <code>sid</code>, rồi chỉ trả cho trình duyệt <code>Set-Cookie: lf_sid=...; HttpOnly; Secure; SameSite=Lax</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 — Chuyển tiếp &amp; Tự làm mới</span><span class="lz-t">Gắn token &amp; tự refresh âm thầm</span><span class="lz-d">Mọi lượt gọi API sau trình duyệt chỉ gửi cookie. Gateway tra Redis lấy token, tự dùng <code>refresh_token</code> gia hạn nếu <code>access_token</code> hết hạn (có khoá theo phiên để các request song song không đua nhau refresh và luôn lưu đè <code>refresh_token</code> mới khi IdP xoay vòng) rồi đẩy header tin cậy xuống Node.js / Spring Boot.</span></div>
</div>

<p><strong>Lưu ý bảo mật sống còn khi chuyển từ header Bearer sang cookie:</strong> Giữ phiên trong cookie <code>HttpOnly</code> giúp JavaScript (và XSS) không thể trộm token, nhưng trình duyệt lại tự động đính kèm cookie trên mọi request cùng tên miền — mở lại nguy cơ <strong>CSRF (giả mạo yêu cầu liên trang)</strong> với các route ghi dữ liệu (<code>POST</code>, <code>PUT</code>, <code>DELETE</code>). Luôn đặt cờ <code>SameSite=Lax</code> (hoặc <code>Strict</code> nếu luồng UX cho phép), siết danh sách trắng CORS (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Bài 4.3</a>) và kiểm header <code>Origin</code> hoặc header chống CSRF riêng trên các thao tác thay đổi dữ liệu.</p>

<div class="note-ct"><strong>Liên hệ thực tế với cuongthai.com:</strong> Trên cuongthai.com (Cloudflare → nginx → Docker Compose gồm Next.js, Express, PostgreSQL và Redis trên một VPS 6 GB RAM), hệ thống <em>không</em> dựng thêm một gateway trả phí nặng nề chỉ để chạy OIDC. Với kiến trúc một VPS, hoặc Express + Redis đứng sau nginx trực tiếp giữ phiên OAuth/OIDC, hoặc gắn một proxy OIDC mã nguồn mở gọn nhẹ trước các tuyến cần bảo vệ. Nhớ nguyên tắc ở Bài 0.9: chỉ đưa OIDC lên tầng API Gateway khi bạn thật sự có nhiều microservice phía sau (như cặp Node.js + Spring Boot của LabFlow) cần chung một cửa đăng nhập!</div>

<h3>Sự thật về Kong 3.9 OSS với OAuth2/OIDC — phần nào miễn phí, phần nào thuộc bản trả phí</h3>
<p>Đây là chỗ cực nhiều bài hướng dẫn trên mạng làm người mới học bị sập bẫy, vì trang tài liệu chính thức của Kong viết chung cả tính năng của bản thương mại (Kong Gateway Enterprise) bên cạnh bản mã nguồn mở. Dưới đây là ranh giới trung thực, kiểm chứng rõ cho ảnh Docker <strong><code>kong:3.9</code> OSS (giấy phép Apache-2.0)</strong>:</p>

<table>
  <thead>
    <tr><th>Tính năng / Plugin</th><th>Có trong <code>kong:3.9</code> OSS không?</th><th>Sự thật &amp; Hệ quả khi triển khai</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Plugin <code>openid-connect</code></strong></td><td><strong>KHÔNG — chỉ có ở bản trả phí Enterprise</strong></td><td>Đây là plugin đa năng của Kong làm đủ OIDC client, tự kéo JWKS, giữ phiên cookie và chạy RFC 7662 introspection. Nó <em>không</em> có trong ảnh Docker miễn phí <code>kong:3.9</code>.</td></tr>
    <tr><td><strong>Plugin <code>oauth2</code></strong></td><td><strong>Có (OSS) — CHỈ chạy ở chế độ DB mode</strong></td><td>Biến chính Kong thành máy chủ cấp phát token OAuth2 (Vai 3). <strong>Bắt buộc có PostgreSQL</strong> (KHÔNG chạy được ở chế độ DB-less <code>KONG_DATABASE=off</code>) và KHÔNG hỗ trợ OpenID Connect (không có <code>id_token</code>, không kết nối đăng nhập Google/Keycloak).</td></tr>
    <tr><td><strong>Plugin <code>jwt</code></strong> (Bài 2.2)</td><td><strong>Có (OSS) — chạy cả DB &amp; DB-less</strong></td><td>Kiểm chữ ký RS256/ES256 cho JWT do IdP ngoài (Keycloak/Auth0/LabFlow ID) phát nếu bạn đồng bộ khoá công khai của IdP vào <code>jwt_secrets</code> qua CI/<code>deck</code>. Không tự kéo JWKS từ xa và không làm introspection.</td></tr>
    <tr><td><strong>Giải pháp 100% mã nguồn mở cho OIDC và Introspection</strong></td><td><strong>Miễn phí hoàn toàn</strong></td><td><strong>Đăng nhập OIDC trình duyệt / BFF (và kiểm Bearer JWT):</strong> ghép Kong 3.9 OSS với một <strong>sidecar</strong> (dịch vụ chạy kề bên — container phụ đặt cạnh gateway để gánh riêng phần xác thực mà không phải sửa mã lõi của Kong) như <strong><code>oauth2-proxy</code></strong> + <strong>Keycloak</strong> — lưu ý <code>oauth2-proxy</code> <em>không</em> làm RFC 7662 introspection cho opaque Bearer token. <strong>RFC 7662 opaque introspection:</strong> trên Kong OSS cần plugin tự viết hoặc dịch vụ kiểm riêng; ngoài Kong thì dùng <strong>Spring Cloud Gateway / Spring Security Resource Server</strong> (<code>opaqueToken</code>) hoặc <strong>Envoy</strong> <code>ext_authz</code> gọi dịch vụ kiểm của chính bạn (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">Bài 7.3</a>).</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép đoạn cấu hình <code>- name: openid-connect</code> từ trang tài liệu Kong dán vào <code>kong:3.9</code> OSS rồi thắc mắc sao container không chịu khởi động.</strong> Vì trang <code>developer.konghq.com</code> tài liệu hoá cả bản Enterprise có giấy phép, khai báo <code>openid-connect</code> trên ảnh miễn phí <code>kong:3.9</code> sẽ văng lỗi không tìm thấy plugin ngay lúc nạp YAML. Tương tự, dán <code>- name: oauth2</code> vào tệp <code>kong.yml</code> ở chế độ DB-less cũng báo lỗi vì plugin <code>oauth2</code> OSS đòi có cơ sở dữ liệu lưu token. Luôn kiểm tra kỹ hai điều trước khi thiết kế: plugin đó có thuộc OSS không và có chạy được DB-less không.</p></div>

<h3>Chạy thử từng bước: chạy thật Introspection + Phantom Token và Gateway làm OIDC Client với Node.js + Redis thật</h3>
<p>Ta kiểm chứng tận mắt từng cơ chế trên <code>127.0.0.1</code> bằng <strong>Redis thật</strong> (qua gói <code>ioredis</code>) và <strong>mật mã RSA thật</strong> (<code>node:crypto</code>) trước khi sang phần cấu hình Docker/Kong. Trên máy soạn, tệp trợ giúp nội bộ <code>cong-cu/redis-tam.mjs</code> tự bật một máy chủ Redis tạm rồi tự tắt. <strong>Trên máy cá nhân của bạn</strong> (không có thư mục <code>cong-cu/</code>), hãy cài <code>ioredis</code>, bật Redis mở <em>cả hai cổng</em> (<code>21430</code> cho Demo 1 và <code>21435</code> cho Demo 2 — hoặc chạy hai container riêng), rồi ẩn cả dòng <code>import</code> lẫn hai dòng <code>batRedisTam</code> / <code>redisSrv.tat()</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Chạy trên máy bạn trước khi chạy Demo 1 (cổng 21430) hoặc Demo 2 (cổng 21435)</span>
npm i ioredis
docker run --rm -d --name labflow-redis -p 21430:6379 -p 21435:6379 redis:8
<span class="tok-comment"># Trong script, ẩn CẢ BA dòng sau:</span>
<span class="tok-comment">#   1) import { batRedisTam } from '../../cong-cu/redis-tam.mjs'; (không ẩn sẽ bị ERR_MODULE_NOT_FOUND)</span>
<span class="tok-comment">#   2) const redisSrv = await batRedisTam(PORT_REDIS);</span>
<span class="tok-comment">#   3) await redisSrv.tat();</span></code></pre>

<h4>Demo 1 — Kiểm tra token mờ (RFC 7662 Introspection) + Cache SHA-256 trên Redis + Phantom Token + Đóng cửa khi IdP treo</h4>
<p>Tệp <code>chay/api-gateway-2-3-oauth2-oidc/01-introspection-phantom-token.mjs</code> bật Redis thật (<code>:21430</code>), một IdP giả lập hỗ trợ <code>POST /oauth/introspect</code> và <code>POST /oauth/revoke</code> (<code>:21431</code>), <code>rooms-service</code> Node.js (<code>:21432</code>), <code>bookings-service</code> Spring Boot (<code>:21433</code>) và API Gateway (<code>:21434</code>). Dưới đây là phần lõi xử lý cache băm SHA-256, gom request trùng và timeout chặt:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-2-3-oauth2-oidc/01-introspection-phantom-token.mjs</span>
async function introspectWithCache(opaqueToken) {
  const tokenHash = sha256Hex(opaqueToken);
  const cacheKey = &#96;introspect:&#36;{tokenHash}&#96;;

  const cached = await redis.get(cacheKey);
  if (cached) return { data: JSON.parse(cached), cacheStatus: &#39;HIT&#39;, cacheKey };

  if (!inflight.has(tokenHash)) {
    const p = (async () =&gt; {
      const controller = new AbortController();
      const timer = setTimeout(() =&gt; controller.abort(), IDP_TIMEOUT_MS); <span class="tok-comment">// timeout chặt 250ms</span>
      try {
        const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_IDP}/oauth/introspect&#96;, {
          method: &#39;POST&#39;,
          headers: { &#39;content-type&#39;: &#39;application/x-www-form-urlencoded&#39;, authorization: GW_BASIC_AUTH },
          body: new URLSearchParams({ token: opaqueToken, token_type_hint: &#39;access_token&#39; }),
          signal: controller.signal,
        });
        if (!r.ok) throw new Error(&#96;idp_http_&#36;{r.status}&#96;);
        const data = await r.json();
        if (data.active === true &amp;&amp; typeof data.exp === &#39;number&#39;) {
          const ttl = Math.min(MAX_CACHE_TTL_SEC, data.exp - nowSec());
          if (ttl &gt; 0) await redis.set(cacheKey, JSON.stringify(data), &#39;EX&#39;, ttl);
        }
        return data;
      } finally {
        clearTimeout(timer);
        inflight.delete(tokenHash);
      }
    })();
    inflight.set(tokenHash, p);
  }
  return { data: await inflight.get(tokenHash), cacheStatus: &#39;MISS&#39;, cacheKey };
}

<span class="tok-comment">// Sau introspectWithCache: kiểm active, iss/aud (từ chối token cấp cho API khác) và scope bắt buộc</span>
if (result.data.active !== true) return sendJson(res, 401, { error: &#39;token_inactive&#39; });
const audList = Array.isArray(result.data.aud) ? result.data.aud : [result.data.aud];
if (result.data.iss !== EXPECTED_ISS || !audList.includes(EXPECTED_AUD)) {
  return sendJson(res, 401, { error: &#39;invalid_audience_or_issuer&#39;, expectedAud: EXPECTED_AUD, gotAud: result.data.aud });
}</code></pre>

<p>Chạy Demo 1 (đo trên máy soạn: macOS arm64, Node v22.23.3, Redis 8.2.2 — một lần chạy; số mili-giây và đoạn mã băm trên máy bạn sẽ khác):</p>

<pre><code class="language-bash">node chay/api-gateway-2-3-oauth2-oidc/01-introspection-phantom-token.mjs</code></pre>

<div class="out">=== PHASE 1: OPAQUE TOKEN INTROSPECTION + REDIS CACHE + PHANTOM TOKEN ===
1.1 First GET /api/rooms -&gt; HTTP 200 | cache=MISS | idpCalls=1
    upstream=rooms-service (Node.js) | sawOpaque=false | verifiedInternalJwt=true | sub=sv_khanh
1.2 Second POST /api/bookings -&gt; HTTP 200 | cache=HIT | idpCalls=1
    upstream=bookings-service (Spring Boot) | sawOpaque=false | x-user-id=sv_khanh | x-user-scope="rooms:read bookings:read bookings:write"
1.3 Kiosk (rooms:read only) POST /api/bookings -&gt; HTTP 403 | error=insufficient_scope | required=bookings:write | upstreamHits=2
1.4 Wrong-audience token (aud=billing-api) GET /api/rooms -&gt; HTTP 401 | error=invalid_audience_or_issuer | gotAud=billing-api | upstreamHits=2
1.5 Redis keys count=3 | sampleKey=introspect:1346e6be9654a6a07ac... | rawTokenInKey=false

=== PHASE 2: INSTANT REVOCATION + BACK-CHANNEL CACHE INVALIDATION ===
2.1 Revoked at IdP &amp; invalidated Redis key -&gt; invalidated=true | key=introspect:46e019704de99dd7...
2.2 Immediately call GET /api/rooms with revoked token -&gt; HTTP 401 | error=token_inactive | cache=MISS | newUpstreamHits=0

=== PHASE 3: IDP HANG / OUTAGE -&gt; STRICT TIMEOUT + FAIL-CLOSED (503) ===
3.1 Fresh token while IdP hangs -&gt; HTTP 503 | error=idp_unavailable | detail=introspection_timeout | elapsedMs=257 | newUpstreamHits=0</div>

<p>Đọc kỹ từng dòng kết quả thật ở trên:</p>
<ul>
  <li><strong>1.1 &amp; 1.2 (Cache Redis + Phantom Token):</strong> Lượt 1 trượt cache, gọi IdP đúng một lần (<code>idpCalls=1</code>), gỡ token mờ rồi đổi sang JWT nội bộ ký RS256 (<code>sawOpaque=false</code>, <code>verifiedInternalJwt=true</code>) gửi xuống <code>rooms-service</code> Node.js. Lượt 2 sang <code>bookings-service</code> Spring Boot trúng cache (<code>cache=HIT</code>) với <strong>0 lượt gọi thêm tới IdP</strong> (<code>idpCalls</code> vẫn là <code>1</code>).</li>
  <li><strong>1.3, 1.4 &amp; 1.5 (Chặn sai scope + chặn sai <code>aud</code>/<code>iss</code> + khoá Redis đã băm):</strong> Token của màn hình kiosk ở sảnh vẫn còn hoạt động ở IdP, nhưng chỉ mang quyền <code>rooms:read</code> — gateway lập tức chặn <code>POST /api/bookings</code> bằng <code>403 insufficient_scope</code>. Ở dòng <code>1.4</code>, một token còn sống do cùng IdP cấp nhưng cho API <em>khác</em> (<code>aud=billing-api</code>) dù có <code>rooms:read</code> vẫn bị chặn bằng <code>401 invalid_audience_or_issuer</code> (<code>upstreamHits</code> giữ nguyên <code>2</code>). Chú ý <code>rawTokenInKey=false</code>: trong Redis có 3 khoá đã băm như <code>introspect:1346e6be...</code>, tuyệt đối không thấy chuỗi <code>lf_op_...</code>.</li>
  <li><strong>2.1 &amp; 2.2 (Thu hồi tức thì):</strong> Ngay khi thu hồi ở IdP và xoá khoá băm trong Redis, request kế tiếp nhận ngay <code>HTTP 401 token_inactive</code> với <code>0</code> lượt chạm backend. (Trong demo rút gọn này ta truyền thẳng token vào <code>/internal/cache/invalidate</code>; ngoài production với OIDC Back-Channel Logout, IdP chỉ gửi <code>logout_token</code> chứa <code>sub</code>/<code>sid</code>, nên endpoint đăng xuất của bạn phải tra chỉ mục <code>sid</code>/<code>sub</code> → các khoá cache trong Redis để xoá.)</li>
  <li><strong>3.1 (Đóng cửa khi IdP treo):</strong> Khi IdP treo 1,2 giây, gateway cắt ngay ở <code>257 ms</code> và trả <code>503 Service Unavailable</code> — không một request chưa kiểm nào lọt xuống service, và luồng xử lý của gateway không bị treo dây chuyền hơn trăm giây!</li>
</ul>

<h4>Demo 2 — Gateway làm Client OIDC (BFF + Cookie State + Phiên HttpOnly + Xoay vòng Refresh) và 5 bẫy khi tự chế</h4>
<p>Tệp <code>chay/api-gateway-2-3-oauth2-oidc/02-gateway-oidc-client-and-traps.mjs</code> bật Redis thật (<code>:21435</code>), máy chủ OIDC giả lập (<code>:21436</code>) bắt buộc PKCE <code>S256</code>, ký <code>id_token</code> RS256 và xoay vòng <code>refresh_token</code> dùng một lần, backend <code>bookings-service</code> (<code>:21437</code>), một <strong>Safe Gateway làm Client OIDC</strong> (<code>:21438</code>) và một <strong>Vulnerable Gateway tự chế cẩu thả</strong> (<code>:21439</code>). Hãy chú ý hai chi tiết sống còn của Safe Gateway dưới đây: (1) gắn <code>state</code> vào đúng trình duyệt bằng cookie tạm <code>HttpOnly; SameSite=Lax</code> rồi đọc-và-xoá nguyên tử bằng <code>GETDEL</code>, và (2) khoá theo phiên khi tự làm mới token đồng thời lưu đè <code>refresh_token</code> mới khi IdP xoay vòng, tránh các request song song đua nhau dùng lại refresh token cũ khiến IdP huỷ cả phiên!</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-2-3-oauth2-oidc/02-gateway-oidc-client-and-traps.mjs</span>
<span class="tok-comment">// 1) Callback: bắt state ở query khớp cookie HttpOnly của trình duyệt, rồi GETDEL nguyên tử</span>
if (!code || !state || !stateCookie || !timingSafeEqualStr(sha256B64url(state), stateCookie)) {
  return sendJson(res, 400, { error: &#39;state_cookie_mismatch_or_missing&#39; });
}
const rawPending = await redis.getdel(&#96;oidc:state:&#36;{state}&#96;);

<span class="tok-comment">// 2) Tự làm mới token: khoá theo sid (nhiều node thì dùng Redis lock) + lưu refresh_token mới</span>
if (sess.accessExp &lt;= now) {
  if (!refreshInFlight.has(sid)) {
    const p = (async () =&gt; {
      const refRes = await fetch(&#96;&#36;{ISSUER}/token&#96;, {
        method: &#39;POST&#39;,
        headers: { &#39;content-type&#39;: &#39;application/x-www-form-urlencoded&#39; },
        body: new URLSearchParams({
          grant_type: &#39;refresh_token&#39;,
          refresh_token: sess.refreshToken,
          client_id: OIDC_CLIENT_ID,
          client_secret: OIDC_CLIENT_SECRET,
        }),
      });
      if (!refRes.ok) throw new Error(&#39;session_expired&#39;);
      const refTokens = await refRes.json();
      sess.accessToken = refTokens.access_token;
      if (refTokens.refresh_token) sess.refreshToken = refTokens.refresh_token; <span class="tok-comment">// lưu refresh token xoay vòng!</span>
      sess.accessExp = now + refTokens.expires_in;
      await redis.set(&#96;oidc:sess:&#36;{sid}&#96;, JSON.stringify(sess), &#39;EX&#39;, 3600);
      return sess;
    })().finally(() =&gt; refreshInFlight.delete(sid));
    refreshInFlight.set(sid, p);
  }
  sess = await refreshInFlight.get(sid);
}</code></pre>

<p>Chạy Demo 2 (output thật trên máy soạn: macOS arm64, Node v22.23.3, Redis 8.2.2):</p>

<pre><code class="language-bash">node chay/api-gateway-2-3-oauth2-oidc/02-gateway-oidc-client-and-traps.mjs</code></pre>

<div class="out">=== PHASE 1: GATEWAY AS OIDC CLIENT (BFF + STATE COOKIE + HttpOnly SESSION + ROTATING REFRESH) ===
1.1 Unauthenticated GET /app/bookings -&gt; HTTP 302 -&gt; IdP /authorize + Set-Cookie="lf_oidc_state=&lt;sha256&gt;; HttpOnly; Secure; SameSite=Lax"
1.2 IdP authenticates sv_khanh -&gt; HTTP 302 -&gt; callback with one-time code + state
1.3 Gateway /oauth2/callback -&gt; HTTP 302 -&gt; Set-Cookie="lf_sid=sid_&lt;redacted&gt;; HttpOnly; Secure; SameSite=Lax; Path=/" (state cookie cleared)
1.4 Browser sends ONLY cookie -&gt; HTTP 200 | xUserId=sv_khanh | upstreamToken=at_v1_... | browserSawAccessToken=false
1.5 Two parallel calls after expiry -&gt; HTTP 200/200 | refreshed=true | newToken=at_v2_... | idpRefreshCount=1 | refreshTokenRotated=true

=== PHASE 2: 5 HOMEGROWN OAUTH2/OIDC GATEWAY TRAPS (VULN VS SAFE) ===
Trap 1 (HTTP 200 active:false) -&gt; Vuln GW: HTTP 200 (BYPASS!) | Safe GW: HTTP 401 (token_inactive)
Trap 2 (Login CSRF real state) -&gt; Vuln GW: HTTP 302 Set-Cookie="vuln_user=attacker_acct; Path=/" | Safe GW: HTTP 400 (state_cookie_mismatch_or_missing)
Trap 3 (IdP timeout fail-open) -&gt; Vuln GW: HTTP 200 (BYPASS as anonymous_bypass!) | Safe GW: HTTP 503 (idp_timeout_fail_closed)
Trap 4 (Scope confusion)       -&gt; Vuln GW: HTTP 200 (BYPASS!) | Safe GW: HTTP 403 (insufficient_scope)
Trap 5 (Audience mix-up)       -&gt; Vuln GW: HTTP 200 (BYPASS!) | Safe GW: HTTP 401 (invalid_audience_or_issuer)</div>

<p>Nhìn kỹ Pha 1 bước 1.5: khi <code>access_token</code> của <code>sv_khanh</code> hết hạn và SPA bắn <strong>hai request API song song cùng một mili-giây</strong>, khoá theo phiên ở gateway gom lại chỉ gọi <code>/token</code> đúng <code>1</code> lần (<code>idpRefreshCount=1</code>), lưu lại <code>refresh_token</code> mới sau khi IdP xoay vòng (<code>refreshTokenRotated=true</code>) để lần gia hạn kế tiếp không bị hỏng hay bị coi là dùng lại token cũ, rồi trả về <code>200/200</code> mượt mà! Và nhìn xuống Pha 2: ở Bẫy 2, kẻ tấn công thực sự mở một luồng đăng nhập hợp lệ trên Safe GW, lấy được cặp <code>code</code> + <code>state</code> <em>có thật trong Redis</em> rồi dụ nạn nhân mở link callback — nhưng Safe GW vẫn chặn đứng bằng <code>400 state_cookie_mismatch_or_missing</code> vì trình duyệt nạn nhân không có cookie <code>lf_oidc_state</code> của kẻ tấn công! Qua đủ 5 bẫy, gateway tự chế ẩu đều bị vượt rào hoàn toàn, còn gateway an toàn chặn gọn bằng đúng năm mã <code>401</code>, <code>400</code>, <code>503</code>, <code>403</code> và <code>401</code>.</p>

<h4>Cách làm bằng Kong 3.9 OSS trên máy bạn (Docker Compose + tệp khai báo <code>kong.yml</code>)</h4>
<p><em>(Đoạn cấu hình Kong và lệnh <code>curl</code> dưới đây chưa chạy trên máy soạn — cần Docker và ảnh <code>kong:3.9</code>; hành vi gateway tương đương đã chạy thật ở Demo 1 và Demo 2 phía trên.)</em></p>
<p>Vì <code>kong:3.9</code> OSS không có plugin trả phí <code>openid-connect</code>, một kiến trúc 100% mã nguồn mở gọn sạch sẽ ghép <strong>Kong 3.9 OSS (DB-less)</strong> theo hai hướng:</p>
<ul>
  <li><strong>Hướng A (Client OIDC cho trình duyệt):</strong> Để <code>oauth2-proxy</code> đảm nhiệm bắt tay OIDC với Keycloak/Google/Entra ID và giữ cookie <code>HttpOnly</code>, còn Kong đứng ở cửa chia route, giới hạn lượt gọi và ghi log; hoặc</li>
  <li><strong>Hướng B (Bearer JWT từ IdP OIDC ngoài cho API):</strong> Keycloak/Auth0/LabFlow ID cấp access JWT ký RS256, còn Kong 3.9 OSS kiểm bằng plugin <code>jwt</code> đã gia cố (từ Bài 2.2) kết hợp <code>request-transformer</code> xoá sạch header giả từ client. Plugin <code>jwt</code> của Kong OSS <em>không</em> kiểm <code>aud</code>, nên token do cùng IdP cấp cho ứng dụng khác vẫn lọt qua cổng này (đúng Bẫy 5 ở trên): hãy kiểm <code>aud</code> trong service, hoặc bằng đoạn <code>post-function</code> ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a>.</li>
</ul>

<div class="callout warn"><p><strong>Điều kiện bắt buộc trước khi chạy <code>docker compose up</code> và bốn lệnh <code>curl</code>:</strong> Bạn <strong>phải có sẵn một IdP OIDC thật</strong> (ví dụ Keycloak, Auth0 hoặc Microsoft Entra ID) đang chạy và truy cập được từ trong container Docker. Tên miền <code>idp.labflow.local</code> dưới đây chỉ là giá trị giữ chỗ minh hoạ, <strong>không</strong> có trong tệp Compose — lúc khởi động <code>oauth2-proxy</code> sẽ tải tài liệu OIDC discovery (<code>/.well-known/openid-configuration</code>) và <strong>thoát ngay lập tức</strong> nếu không tải được. Hãy tạo một client có redirect URI <code>http://127.0.0.1:8000/oauth2/callback</code> trên IdP của bạn, nạp <code>OIDC_CLIENT_SECRET</code> và <code>OAUTH2_COOKIE_SECRET</code> qua <code>.env</code>, rồi thay <code>--oidc-issuer-url</code> (trong <code>docker-compose.yml</code>), <code>key</code> và <code>rsa_public_key</code> (trong <code>kong.yml</code>) cùng <code>&lt;VALID_IDP_RS256_JWT&gt;</code> (ở lệnh 4) bằng giá trị thật của IdP đó trước khi bật stack.</p></div>

<p>Trước tiên là tệp <code>docker-compose.yml</code> nối <code>kong:3.9</code> (DB-less), <code>oauth2-proxy</code>, <code>redis:8</code> và một máy chủ Node.js nhỏ <code>bookings-service</code> nghe cổng <code>8081</code> với nhau. Chú ý ba điểm nhiều bài hướng dẫn trên mạng hay viết sót: (1) mặc định <code>oauth2-proxy</code> trả <code>403</code> kèm trang nút đăng nhập và giữ phiên ngay trong cookie — bạn phải bật <code>--skip-provider-button=true</code> mới nhận <code>302 Found</code> chuyển thẳng sang IdP và bật <code>--session-store-type=redis</code> để giữ token OAuth phía máy chủ; (2) trong container Kong bắt buộc đặt <code>KONG_ADMIN_LISTEN=0.0.0.0:8001</code> nhưng chỉ publish ra <code>127.0.0.1:8001:8001</code> của máy host, nếu không lệnh 1 chạy từ máy host sẽ không tới được Admin API; và (3) Compose phải có một service <code>bookings-service</code> nghe cổng <code>8081</code> để cả <code>--upstream=http://bookings-service:8081</code> (cho <code>/app</code> sau khi đăng nhập) lẫn upstream <code>bookings-service</code> trong Kong (cho lệnh 4 gọi <code>/api/bookings</code>) đều phân giải tên thành công trong mạng Compose:</p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — Kong 3.9 OSS (DB-less) + oauth2-proxy (phiên trên Redis) + Redis + bookings-service</span>
<span class="tok-comment"># Chưa chạy trên máy soạn — thay --oidc-issuer-url bằng IdP thật của bạn (Keycloak/Auth0/Entra ID)</span>
<span class="tok-comment"># và nạp OIDC_CLIENT_SECRET &amp; OAUTH2_COOKIE_SECRET từ .env trước khi chạy docker compose up</span>
<span class="tok-comment"># OAUTH2_COOKIE_SECRET phải dài đúng 16, 24 hoặc 32 byte sau giải mã, vd: openssl rand -base64 32 | tr -- '+/' '-_'</span>
services:
  redis:
    image: redis:8

  bookings-service:
    image: node:22-alpine
    command:
      - node
      - -e
      - |
        const http = require('node:http');
        http.createServer((req, res) =&gt; {
          res.writeHead(200, { 'content-type': 'application/json' });
          res.end(JSON.stringify({
            service: 'bookings-service',
            path: req.url,
            xUserRole: req.headers['x-user-role'] || null
          }));
        }).listen(8081, '0.0.0.0');

  oauth2-proxy:
    image: quay.io/oauth2-proxy/oauth2-proxy:v7.15.6
    command:
      - --provider=oidc
      - --oidc-issuer-url=https://idp.labflow.local/realms/labflow  <span class="tok-comment"># giữ chỗ: thay bằng issuer URL của IdP thật</span>
      - --client-id=labflow-gw-bff
      - --client-secret=&#36;{OIDC_CLIENT_SECRET}
      - --cookie-secret=&#36;{OAUTH2_COOKIE_SECRET}
      - --redirect-url=http://127.0.0.1:8000/oauth2/callback
      - --http-address=0.0.0.0:4180
      - --upstream=http://bookings-service:8081
      - --skip-provider-button=true
      - --session-store-type=redis
      - --redis-connection-url=redis://redis:6379
      - --code-challenge-method=S256
      - --cookie-httponly=true
      - --cookie-secure=false  <span class="tok-comment"># CHỈ cho lab http trên máy; chạy HTTPS thì để true (mặc định)</span>
      - --cookie-samesite=lax
      - --email-domain=*
    depends_on:
      - redis
      - bookings-service

  kong:
    image: kong:3.9
    environment:
      KONG_DATABASE: "off"
      KONG_PROXY_LISTEN: "0.0.0.0:8000"
      KONG_ADMIN_LISTEN: "0.0.0.0:8001"
    ports:
      - "127.0.0.1:8000:8000"
      - "127.0.0.1:8001:8001"
    depends_on:
      - oauth2-proxy
      - bookings-service</code></pre>

<p>Tiếp theo là tệp khai báo DB-less <code>kong.yml</code> (<code>_format_version: &quot;3.0&quot;</code>) cho <code>kong:3.9</code> OSS minh hoạ cách Kong đứng cạnh dịch vụ <code>oauth2-proxy</code> (chia tuyến <code>/oauth2</code> và <code>/app</code> sang proxy OIDC) đồng thời bảo vệ route API nhận Bearer JWT mà không đụng plugin trả phí (lưu ý <code>claims_to_verify</code> chỉ giữ <code>exp</code> vì access token của nhiều IdP hiện đại như Keycloak bản mới hay Auth0 mặc định không có claim <code>nbf</code> — nếu thêm <code>nbf</code>, plugin <code>jwt</code> sẽ trả <code>401</code> cho token thiếu claim đó). <strong>Kiểm cả thời gian sống của token:</strong> <code>maximum_expiration: 900</code> khiến Kong từ chối mọi token có <code>exp</code> còn xa hơn 900 giây, trả <code>401</code> kèm thông báo <code>exceeds maximum allowed expiration</code>. Mặc định của nhiều IdP dài hơn thế: 24 giờ với API tự tạo trên Auth0, ngẫu nhiên 60–90 phút trên Microsoft Entra ID. Vì vậy hãy cấu hình IdP phát access token sống tối đa 900 giây, hoặc nâng con số này cho khớp thời gian sống thật của IdP — và nhớ rằng token sống càng dài thì lỡ lộ ra càng bị lợi dụng lâu. Đừng quên thay cả <code>key</code> (đúng chuỗi <code>iss</code> của IdP) lẫn <code>rsa_public_key</code> bằng giá trị từ IdP thật của bạn:</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS (DB-less, _format_version: "3.0")</span>
<span class="tok-comment"># Chưa chạy trên máy soạn — cần Docker + IdP thật; thay key &amp; rsa_public_key bằng giá trị IdP của bạn</span>
_format_version: "3.0"
_transform: true

services:
  <span class="tok-comment"># Tuyến 1: Luồng OIDC cho trình duyệt giao cho oauth2-proxy mã nguồn mở (Vai 2 — OIDC Client/BFF)</span>
  - name: labflow-oidc-bff
    url: http://oauth2-proxy:4180
    routes:
      - name: oidc-auth-and-app
        paths:
          - /oauth2
          - /app
        strip_path: false

  <span class="tok-comment"># Tuyến 2: Gọi API trực tiếp kiểm bằng plugin jwt OSS với khoá công khai RS256 đồng bộ từ IdP</span>
  - name: bookings-service
    url: http://bookings-service:8081
    routes:
      - name: api-bookings-route
        paths:
          - /api/bookings
        strip_path: false
        plugins:
          - name: jwt
            config:
              key_claim_name: iss
              claims_to_verify:
                - exp  <span class="tok-comment"># bỏ nbf trừ khi IdP của bạn chắc chắn luôn phát claim nbf</span>
              maximum_expiration: 900  <span class="tok-comment"># giây; phải &gt;= thời gian sống thật của access token ở IdP</span>
              uri_param_names: []
              cookie_names: []
              run_on_preflight: false
          - name: request-transformer
            config:
              remove:
                headers:
                  - X-User-Id
                  - X-User-Role
                  - X-User-Scope

consumers:
  - username: labflow-oidc-idp
    jwt_secrets:
      - key: "https://idp.labflow.local/realms/labflow"  <span class="tok-comment"># thay bằng issuer URL (claim iss) của IdP thật</span>
        algorithm: RS256
        rsa_public_key: |
          -----BEGIN PUBLIC KEY-----
          &lt;DAN_KHOA_CONG_KHAI_RS256_CUA_IDP_VAO_DAY&gt;
          -----END PUBLIC KEY-----</code></pre>

<p>Sau khi IdP thật đã chạy và bạn đã thay <code>--oidc-issuer-url</code>, <code>key</code> và <code>rsa_public_key</code> bằng giá trị của IdP đó, bật stack bằng <code>docker compose up -d</code> rồi chạy bốn lệnh <code>curl</code> sau trên máy cá nhân:</p>

<pre><code class="language-bash"><span class="tok-comment"># Chưa chạy trên máy soạn — chạy sau khi đã trỏ --oidc-issuer-url, key và rsa_public_key sang IdP thật</span>
docker compose up -d

<span class="tok-comment"># 1. Nạp cấu hình khai báo vào Kong DB-less (container nghe 0.0.0.0:8001, chỉ publish ra 127.0.0.1:8001 trên host)</span>
curl -sS -X POST http://127.0.0.1:8001/config -F config=@kong.yml

<span class="tok-comment"># 2. Trình duyệt chưa đăng nhập vào /app/bookings qua Kong -&gt; oauth2-proxy (--skip-provider-button=true)</span>
curl -i http://127.0.0.1:8000/app/bookings

<span class="tok-comment"># 3. Client gọi API /api/bookings không có Bearer token</span>
curl -i http://127.0.0.1:8000/api/bookings

<span class="tok-comment"># 4. Client gọi API kèm JWT RS256 hợp lệ từ IdP thật của bạn + cố tình chèn giả header X-User-Role</span>
curl -i http://127.0.0.1:8000/api/bookings &#92;
  -H "Authorization: Bearer &lt;VALID_IDP_RS256_JWT&gt;" &#92;
  -H "X-User-Role: admin"</code></pre>

<p><strong>Kết quả bạn sẽ thấy trên máy mình (khi đã cấu hình IdP thật):</strong> Lệnh 1 trả <code>201 Created</code> khi Kong kiểm cú pháp và nạp xong tệp YAML. Lệnh 2 trả <code>302 Found</code> kèm header <code>Location</code> chuyển thẳng sang trang <code>/authorize</code> của IdP (nhờ bật cờ <code>--skip-provider-button=true</code>; nếu bỏ cờ này, <code>oauth2-proxy</code> mặc định trả <code>403</code> kèm trang nút đăng nhập), và sau khi hoàn tất đăng nhập trên trình duyệt thì <code>/app/bookings</code> cũng đi tới container <code>bookings-service:8081</code> trong Compose. Lệnh 3 trả <code>401 Unauthorized</code> ngay tại plugin <code>jwt</code> của Kong mà không hề đánh thức <code>bookings-service</code>. Lệnh 4 trả <code>200 OK</code> (miễn là thời gian sống còn lại của token không vượt <code>maximum_expiration</code>, nếu vượt bạn sẽ nhận <code>401</code>) từ container <code>bookings-service</code> trong Compose với phần thân JSON có <code>&quot;xUserRole&quot;:null</code> vì <code>request-transformer</code> đã gọt sạch header giả <code>X-User-Role: admin</code> trước khi chuyển xuống backend.</p>

<p><em>Nếu công ty mua bản Kong Enterprise hoặc dùng Spring Cloud Gateway thì sao?</em> Trên Kong Enterprise, plugin trả phí <code>openid-connect</code> thay cho cả <code>oauth2-proxy</code> lẫn <code>jwt_secrets</code> tĩnh bằng cách khai báo thẳng URL <code>issuer</code> discovery, <code>client_id</code>, <code>client_secret</code> và danh sách <code>auth_methods</code> (như <code>authorization_code</code>, <code>introspection</code>, <code>bearer</code>) ngay trong Kong. Còn với đội dùng Java, <strong>Spring Cloud Gateway</strong> cung cấp sẵn <code>spring-boot-starter-oauth2-client</code> kèm bộ lọc <code>TokenRelay</code> (hoặc <code>spring-boot-starter-oauth2-resource-server</code> cho JWKS và opaque introspection; Spring Boot 4 đổi tên cả hai thành <code>spring-boot-starter-security-oauth2-…</code>, tên cũ chỉ còn dùng tạm) hoàn toàn miễn phí và mã nguồn mở — ta sẽ so Kong với Spring Cloud Gateway ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">Bài 7.3</a>.</p>

<h3>Không tự chế OAuth2/OIDC — góc kẻ xấu và cách chọn công cụ đã qua kiểm chiến</h3>
<p>Học kỳ nào cũng có nhóm làm đồ án nhóm (hoặc lập trình viên startup) bảo nhau: "OAuth2 trông có mỗi ba endpoint — <code>/authorize</code>, <code>/token</code>, <code>/introspect</code> — để cuối tuần tự code một máy chủ OAuth2 bằng Express/Spring cho nhanh, đỡ phải học Keycloak." <strong>Đừng bao giờ làm thế ở sản phẩm thật.</strong></p>

<p>OAuth 2.0 kết hợp OpenID Connect là một trong những bộ giao thức nhiều cạm bẫy nhất trên web hiện đại. Tài liệu chuẩn thực hành bảo mật mới nhất của IETF — <strong>RFC 9700 (OAuth 2.0 Security Best Current Practice)</strong> — cùng <strong>OWASP API Security Top 10 (2023)</strong> (<code>API2:2023 Broken Authentication</code> và <code>API5:2023 Broken Function Level Authorization</code>) đã ghi nhận hàng loạt lỗi tinh vi mà các bản tự chế gần như chắc chắn vướng phải:</p>

<ul>
  <li><strong>Login CSRF &amp; Cố định phiên (Session Fixation):</strong> Chỉ lưu <code>state</code> trong Redis mà không gắn vào trình duyệt nào (hoặc bỏ qua <code>state</code> hoàn toàn — Bẫy 2 ở Demo 2) cho phép kẻ tấn công tự mở luồng đăng nhập, lấy cặp <code>code</code>+<code>state</code> thật rồi dụ nạn nhân bấm vào link callback — âm thầm đăng nhập nạn nhân vào tài khoản của kẻ tấn công để hốt trọn dữ liệu đặt lịch hay thẻ thanh toán nạn nhân nhập sau đó. Luôn gắn <code>state</code> vào cookie tạm <code>HttpOnly; SameSite=Lax</code> và đọc-xoá nguyên tử bằng <code>GETDEL</code>.</li>
  <li><strong>Khớp lỏng <code>redirect_uri</code> theo tiền tố:</strong> Dùng <code>redirectUri.startsWith(&quot;https://labflow.vn&quot;)</code> thay vì so khớp chính xác từng ký tự trong danh sách trắng sẽ để lọt <code>https://labflow.vn.evil.com/steal</code> hoặc lỗi chuyển hướng mở (open redirect), làm trộm mã <code>code</code> dùng một lần.</li>
  <li><strong>Bẫy HTTP 200 ở Introspection &amp; Lỗi mở cửa (Fail-Open):</strong> Thấy <code>res.status === 200</code> mà quên kiểm <code>active === true</code> (Bẫy 1), hoặc bắt lỗi timeout rồi cho request đi luôn để "đỡ ảnh hưởng khách" (Bẫy 3) biến lớp xác thực thành đồ trang trí.</li>
  <li><strong>Rò rỉ token qua ranh giới:</strong> Ghi thẳng header <code>Authorization</code> hay tham số URL <code>?code=</code>/<code>?access_token=</code> vào log truy cập của gateway (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a>), hoặc lấy token thô làm khoá Redis thay vì băm SHA-256.</li>
  <li><strong>Lẫn lộn phạm vi (Scope Confusion) &amp; sai đối tượng (Audience Mix-up):</strong> Chỉ kiểm token còn <code>active</code> mà quên kiểm cả <code>iss</code>/<code>aud</code> (token cấp cho LabFlow API chứ không phải app khác cùng IdP — Bẫy 5) lẫn đúng <code>scope</code> mà route đòi hỏi (Bẫy 4).</li>
</ul>

<div class="callout danger"><p><strong>Sự cố thực tế — vụ đánh cắp OAuth token của GitHub qua Heroku và Travis CI (công bố 04/2022):</strong> Kể cả khi mật mã của IdP không hề bị phá, token OAuth bị rò rỉ vẫn gây thiệt hại dây chuyền rất lớn. Tháng 04/2022, GitHub công bố sự cố kẻ tấn công đánh cắp các OAuth user token đã cấp cho hai nền tảng tích hợp bên thứ ba là <strong>Heroku</strong> và <strong>Travis CI</strong>, rồi dùng chính những token đó để tải mã nguồn từ các kho (repo) riêng tư của hàng chục tổ chức nạn nhân. Bốn tuyến phòng thủ cốt lõi áp dụng thẳng cho tầng gateway và OAuth của bạn: chỉ cấp <strong><code>scope</code> tối thiểu</strong> cho từng client, để <strong>token sống ngắn</strong>, thiết kế cơ chế <strong>thu hồi được ngay</strong>, và <strong>theo dõi bất thường</strong> (cảnh báo khi lượt tải tăng đột biến, token gọi từ IP/vùng lạ hoặc <code>401</code>/<code>403</code> vọt lên bất thường).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đội em chỉ tự viết tạm máy chủ OAuth2 nội bộ nhỏ nhỏ, sau này lớn rồi gia cố."</strong> Mã xác thực là phần khó đập đi xây lại nhất trong cả công ty một khi app di động, đối tác và các microservice đã bám chặt vào định dạng token và endpoint của nó. Một bản "viết tạm cuối tuần" thường sống dai 5 năm — thiếu PKCE, thiếu xoay vòng và phát hiện dùng lại refresh token, thiếu xoay vòng khoá ký và thiếu sổ vết kiểm toán. Hãy dùng IdP hoặc thư viện client chuẩn ngay từ ngày đầu tiên.</p></div>

<p><strong>Bản đồ chọn công cụ — thay vì tự chế, ghép đúng mảnh ghép đã qua kiểm chiến:</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cần Identity Provider (IdP / Máy chủ uỷ quyền)?</div><div class="lz-nsub">Dùng <strong>Keycloak</strong> mã nguồn mở (tự chạy qua Docker/Kubernetes) hoặc dịch vụ quản lý sẵn như <strong>Auth0</strong>, <strong>AWS Cognito</strong>, <strong>Microsoft Entra ID</strong>, <strong>Clerk</strong>. Tuyệt đối không tự code máy chủ OAuth2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cần Gateway làm Client OIDC (BFF) cùng Kong 3.9 OSS?</div><div class="lz-nsub">Đặt <strong><code>oauth2-proxy</code></strong> đã qua kiểm chiến cạnh Kong OSS, hoặc viết một BFF mỏng dùng thư viện chuẩn (<code>openid-client</code> bên Node.js, <code>spring-boot-starter-oauth2-client</code> bên Spring Boot) — không tự tay viết mật mã PKCE/state hay tự parse JWT.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cần xác thực API lưu lượng cao trên Kong 3.9 OSS?</div><div class="lz-nsub">Để IdP phát JWT RS256 sống ngắn, đồng bộ khoá công khai vào plugin <code>jwt</code> đã gia cố của Kong qua CI/<code>deck</code>, và khoá chặt cổng backend trong mạng riêng (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cần RFC 7662 opaque introspection hoặc OIDC tích hợp ngay trong lõi gateway?</div><div class="lz-nsub">Trên Kong 3.9 OSS, opaque introspection cần plugin tự viết hoặc dịch vụ kiểm riêng (nhớ rằng <code>oauth2-proxy</code> chỉ lo đăng nhập OIDC và kiểm Bearer JWT, không làm RFC 7662 introspection cho opaque token). Ngoài Kong, dùng <strong>Spring Cloud Gateway / Spring Security Resource Server</strong> (<code>opaqueToken</code>), <strong>Envoy</strong> kèm dịch vụ <code>ext_authz</code> của bạn, hoặc <strong>Kong Enterprise</strong> trả phí (plugin <code>openid-connect</code>) — cân bằng chi phí bản quyền với độ gọn khi vận hành.</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cấu hình OAuth2/OIDC của gateway nằm trong Git có người review — còn bí mật nằm trong vault, tuyệt đối không nằm trong YAML:</strong> Quy tắc route → <code>scope</code>, URL discovery và danh sách trắng <code>redirect_uri</code> quản trong Git và luôn chạy thử trên staging trước. Riêng <code>client_secret</code>, khoá mã hoá cookie phiên và mật khẩu Redis được bơm lúc chạy từ biến môi trường hoặc trình quản lý bí mật (Vault/KMS) — không bao giờ commit vào <code>kong.yml</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>).</li>
  <li><strong>Khoá cổng Admin API khỏi Internet và cấp định danh riêng thu hồi được cho từng client:</strong> Mỗi ứng dụng gọi vào (web BFF, app di động, backend đối tác, màn hình kiosk) có <code>client_id</code> và tập <code>scope</code> tối thiểu riêng, để khi thu hồi một client bị lộ không làm sập các client còn lại.</li>
  <li><strong>Đặt timeout ngắn và cầu dao (circuit breaker) cho mọi lời gọi tới IdP:</strong> Giống như Cloudflare trên cuongthai.com cắt request treo quanh 100–125 giây (lỗi 524) và cổng LLM mở cầu dao khi gặp lỗi xác thực, API Gateway phải giới hạn <code>/oauth/introspect</code> và <code>/token</code> ở mức vài trăm mili-giây tới ~1–2 giây rồi <strong>đóng cửa</strong> (<code>503</code>), tránh việc IdP chậm kéo treo toàn bộ kết nối của gateway (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Bài 6.3</a>).</li>
  <li><strong>Theo dõi tỉ lệ trúng cache introspection, độ trễ p95 của IdP và đột biến <code>401</code>/<code>403</code>/<code>503</code> theo từng route:</strong> Tỉ lệ trúng cache Redis tụt đột ngột báo hiệu Redis chập chờn hoặc kẻ xấu đang dội hàng loạt token ngẫu nhiên đánh sập IdP; còn đột biến <code>403 insufficient_scope</code> chỉ ra một bản phát hành client xin thiếu scope (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>).</li>
  <li><strong>Chuyển đổi cơ chế xác thực bằng phát hành canary kèm tiêu chí quay lui viết sẵn:</strong> Khi chuyển một service từ cookie phiên cũ hay API key sang OIDC/Phantom Token, chạy song song hai chế độ hoặc mở cho một nhóm nhỏ canary trước với ngưỡng quay lui rõ ràng theo tỉ lệ <code>401</code> và <code>5xx</code>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Khi API Gateway đã có plugin kiểm JWT, vì sao nhiều công ty vẫn phải dùng OAuth2 Token Introspection (RFC 7662)?&quot;</strong>
    <br /><em>Câu trả lời mẫu:</em> JWT tự chứa kiểm nhanh nhưng ai cầm cũng giải mã Base64URL đọc được payload và rất khó thu hồi tức thì trước hạn <code>exp</code>. Token mờ (opaque token) không lộ bất kỳ thông tin nội bộ nào ra ngoài mạng và thu hồi được ngay tại IdP — gateway kiểm bằng cách gọi kênh sau <code>POST /oauth/introspect</code>, đối chiếu <code>active === true</code>, <code>iss</code>/<code>aud</code> và <code>scope</code>, rồi lưu tạm kết quả hợp lệ một thời gian ngắn trong Redis để không đánh sập IdP.
    <br /><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao gateway bắt buộc kiểm <code>body.active === true</code> thay vì chỉ kiểm mã HTTP <code>200</code>?&quot;
    <br /><em>Lỗi hay gặp:</em> Trả lời &quot;token bị thu hồi thì Introspection trả mã 401&quot; — khi gateway xác thực hợp lệ bằng thông tin client của mình, RFC 7662 vẫn trả <code>HTTP 200 OK</code> kèm JSON <code>{&quot;active&quot;: false}</code> kể cả token đã chết (<code>401</code> chỉ xảy ra nếu chính gateway gửi sai <code>client_id</code>/<code>client_secret</code>)!</li>
  <li><strong>[Fresher → 1–2 năm] &quot;Giải thích mẫu Phantom Token ở API Gateway và vì sao các microservice phía sau rất thích mẫu này.&quot;</strong>
    <br /><em>Câu trả lời mẫu:</em> Phía ngoài Internet client chỉ giữ token mờ (không lộ vai trò hay dữ liệu nội bộ). API Gateway gọi introspection đúng một lần (có cache SHA-256 trên Redis), gỡ bỏ token mờ đó rồi hoán đổi thành một JWT nội bộ ngắn hạn đã ký (ví dụ 60 giây) hoặc header <code>X-User-*</code> tin cậy trước khi chuyển tiếp xuống backend. Nhờ vậy microservice phía sau vừa đọc được đầy đủ claim cấu trúc, vừa kiểm chữ ký cục bộ nhanh mà không phải gọi thêm lượt nào tới IdP.
    <br /><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao khoá cache trong Redis phải là <code>SHA-256(token)</code> chứ không dùng thẳng chuỗi Bearer token?&quot;
    <br /><em>Lỗi hay gặp:</em> Chuyển tiếp nguyên token mờ xuống từng microservice khiến mỗi service lại tự gọi <code>/oauth/introspect</code>, nhân đôi nhân ba độ trễ và tải lên IdP.</li>
  <li><strong>[1–2 năm] &quot;Vì sao nhiều đội cho API Gateway (hoặc proxy BFF) đóng vai OIDC Client thay vì để ứng dụng React giữ <code>access_token</code> và <code>refresh_token</code> trong <code>localStorage</code>?&quot;</strong>
    <br /><em>Câu trả lời mẫu:</em> JavaScript trên trình duyệt dễ bị tấn công XSS đánh cắp sạch mọi thứ nằm trong <code>localStorage</code>. Khi để gateway làm OIDC Client (Token Handler BFF), chính gateway thực hiện Authorization Code + PKCE + <code>nonce</code>, gắn <code>state</code> vào đúng trình duyệt bằng cookie tạm <code>HttpOnly; SameSite=Lax</code> rồi đối chiếu và xoá nguyên tử bằng <code>GETDEL</code> ở callback (chặn Login CSRF), giữ kín <code>access_token</code> và <code>refresh_token</code> trong Redis phía máy chủ và chỉ cấp cookie phiên <code>HttpOnly; Secure; SameSite=Lax</code> cho trình duyệt. Khi tự gia hạn <code>access_token</code> hết hạn, gateway đặt khoá theo phiên và lưu đè <code>refresh_token</code> mới nếu IdP xoay vòng.
    <br /><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao chỉ lưu <code>state</code> trong Redis là chưa đủ để chặn Login CSRF — và khi chuyển sang cookie thì bạn mở ra nguy cơ nào trên các route ghi dữ liệu?&quot;
    <br /><em>Lỗi hay gặp:</em> Chỉ kiểm <code>state</code> có tồn tại trong Redis (khiến kẻ tấn công vẫn tự đăng nhập lấy <code>code</code>+<code>state</code> thật dụ nạn nhân bấm link), hoặc quên chống CSRF (<code>SameSite=Lax</code> kết hợp kiểm <code>Origin</code> / anti-CSRF header) sau khi đổi từ header Bearer sang cookie.</li>
  <li><strong>[3+ năm / System Design] &quot;Hệ thống có 15 node Kong 3.9 OSS phục vụ 30.000 req/s và cần tích hợp Keycloak bằng token mờ có đăng xuất tức thì. Hãy trình bày kiến trúc, các điểm gãy và chuyện gì xảy ra nếu Keycloak bị treo 10 giây.&quot;</strong>
    <br /><em>Câu trả lời mẫu:</em> Trước hết phải trung thực về bản quyền và giới hạn công cụ: Kong 3.9 OSS không có plugin trả phí <code>openid-connect</code>, plugin <code>oauth2</code> OSS đòi DB mode và biến Kong thành Authorization Server, còn <code>oauth2-proxy</code> chỉ lo đăng nhập OIDC trình duyệt và kiểm Bearer JWT chứ không làm RFC 7662 introspection cho opaque token. Do đó để chạy opaque introspection, hoặc tự viết plugin Kong OSS / dựng dịch vụ kiểm riêng làm sidecar, hoặc dùng Spring Cloud Gateway (resource server <code>opaqueToken</code>) / Envoy <code>ext_authz</code> gọi dịch vụ kiểm của mình, hoặc dự trù ngân sách Kong Enterprise. Ở mức 30.000 req/s, cache kết quả introspection hợp lệ trên cụm Redis theo khoá <code>SHA-256(token)</code> với TTL = <code>min(30s, exp - now)</code>, gom các lượt trượt cache trùng nhau (single-flight), và kiểm đủ <code>active</code> + <code>iss</code>/<code>aud</code> + <code>scope</code>. Với đăng xuất tức thì, nhớ rằng Keycloak không tự xoá khoá Redis — OIDC Back-Channel Logout chỉ gửi <code>logout_token</code> chứa <code>sub</code>/<code>sid</code>, nên phải tự viết endpoint nhận sự kiện và giữ chỉ mục <code>sid</code>/<code>sub</code> → các khoá cache trong Redis để xoá (không có thì thu hồi trễ tối đa bằng TTL). Khi Keycloak treo 10 giây, đặt timeout chặt 200–500ms + cầu dao và <strong>đóng cửa (fail-closed)</strong> trả <code>503</code> cho token chưa cache để không làm cạn kết nối gateway, trong khi các phiên đang nằm trong cache chạy nốt TTL ngắn một cách trơn tru.
    <br /><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao không chọn mở cửa (fail-open) lúc Keycloak sập để khách trả tiền đỡ bị gián đoạn?&quot;
    <br /><em>Lỗi hay gặp:</em> Đinh ninh Kong OSS có sẵn <code>openid-connect</code>, tưởng <code>oauth2-proxy</code> làm được opaque introspection, tưởng Keycloak tự bắn <code>DEL</code> vào Redis, hoặc đề xuất fail-open cho xác thực — biến sự cố gián đoạn thành lỗ hổng bảo mật toàn hệ thống.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/api-gateway-2-3-oauth2-oidc/01-introspection-phantom-token.mjs</code> (nếu chạy trên máy cá nhân ngoài thư mục bài học, chạy <code>npm i ioredis</code>, bật Redis với <code>-p 21430:6379 -p 21435:6379</code> để đủ cổng cho cả Demo 1 lẫn Demo 2, và ẩn cả dòng <code>import ... cong-cu/redis-tam.mjs</code> lẫn <code>batRedisTam</code> / <code>redisSrv.tat()</code>). Kiểm chứng dòng <code>1.2</code> in <code>cache=HIT</code> với <code>idpCalls=1</code>, <code>sawOpaque=false</code>, dòng <code>1.4</code> chặn <code>aud=billing-api</code> bằng <code>401 invalid_audience_or_issuer</code>, và dòng <code>1.5</code> in <code>rawTokenInKey=false</code>.</li>
    <li>Mở <code>chay/api-gateway-2-3-oauth2-oidc/01-introspection-phantom-token.mjs</code>, trong handler <code>/internal/cache/invalidate</code> tạm đổi dòng <code>const deleted = await redis.del(cacheKey);</code> thành <code>const deleted = 0;</code> rồi chạy lại: quan sát dòng <code>2.1</code> in <code>invalidated=false</code> và dòng <code>2.2</code> vẫn trả <code>HTTP 200</code> do còn nằm trong cache Redis cho tới khi hết <code>MAX_CACHE_TTL_SEC</code>! Qua đó thấy tận mắt vì sao TTL ngắn phải đi kèm xoá cache chủ động. Khôi phục lại dòng vừa sửa sau khi thử xong.</li>
    <li>Chạy <code>node chay/api-gateway-2-3-oauth2-oidc/02-gateway-oidc-client-and-traps.mjs</code>, đọc kỹ bước <code>1.5</code> ở Pha 1 (hai lời gọi song song → <code>HTTP 200/200</code>, <code>idpRefreshCount=1</code>, <code>refreshTokenRotated=true</code>) và đối chiếu đủ 5 dòng <code>Vuln GW</code> với <code>Safe GW</code> ở Pha 2 (kể cả Bẫy 2 khi Safe GW chặn link <code>code</code>+<code>state</code> thật của kẻ tấn công nhờ thiếu cookie <code>lf_oidc_state</code>, và Bẫy 5 chặn sai <code>aud</code>).</li>
    <li>Mở hàm <code>createVulnGateway()</code> trong <code>chay/api-gateway-2-3-oauth2-oidc/02-gateway-oidc-client-and-traps.mjs</code> và tự viết ra đúng dòng vá cho Bẫy 1 (kiểm <code>info.active !== true</code>), Bẫy 4 (kiểm <code>bookings:write</code> trong <code>info.scope</code>) và Bẫy 5 (kiểm <code>info.iss</code> và <code>info.aud</code>).</li>
    <li><em>Bài tập thiết kế cho LabFlow (viết ra giấy):</em> Quyết định xem giao diện web (React) và ứng dụng di động/IoT của LabFlow nên dùng <strong>Vai 1 (JWKS hoặc Introspection + Phantom Token)</strong> hay <strong>Vai 2 (Gateway làm Client OIDC / BFF)</strong>, và viết hai câu giải thích bạn sẽ triển khai nó cùng <code>kong:3.9</code> OSS ra sao mà không phải mua bản Kong Enterprise (nhớ rõ phần nào <code>oauth2-proxy</code> làm được và phần nào không).</li>
  </ol>
  <p><strong>Đạt khi:</strong> cả hai chương trình Node thoát mã <code>0</code>; đổi <code>redis.del(cacheKey)</code> thành <code>0</code> ở Demo 1 in <code>invalidated=false</code> ở dòng <code>2.1</code> và trả <code>HTTP 200</code> ở dòng <code>2.2</code>; và bạn phân biệt rõ ràng khi nào gateway trả <code>401 token_inactive</code>, <code>401 invalid_audience_or_issuer</code>, <code>403 insufficient_scope</code>, <code>400 state_cookie_mismatch_or_missing</code> và <code>503 idp_unavailable</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Token Introspection (Kiểm tra trạng thái token — RFC 7662)</span><span class="v">Cuộc gọi kênh sau chuẩn <code>POST /oauth/introspect</code> để gateway hỏi IdP xem một token mờ còn hiệu lực (<code>active: true</code>) và mang các quyền gì.</span></div>
  <div class="kv"><span class="k">Opaque token (Token mờ)</span><span class="v">Chuỗi access token ngẫu nhiên không mang payload đọc được — ngăn lộ thông tin nội bộ ra ngoài và cho phép thu hồi tức thì ở IdP.</span></div>
  <div class="kv"><span class="k">Phantom Token (Mẫu token bóng ma)</span><span class="v">Mẫu thiết kế ở gateway: nhận token mờ từ ngoài Internet, kiểm introspection một lần (có cache), gỡ bỏ nó và chuyển tiếp JWT nội bộ ngắn hạn đã ký xuống microservice.</span></div>
  <div class="kv"><span class="k">Gateway as OIDC Client / Token Handler BFF (Gateway làm client OIDC)</span><span class="v">Để gateway xử lý bắt tay đăng nhập OIDC, giữ kín token trong Redis phía máy chủ và chỉ phát cookie phiên <code>HttpOnly</code> cho trình duyệt.</span></div>
  <div class="kv"><span class="k">Fail-closed (Đóng cửa khi lỗi)</span><span class="v">Từ chối yêu cầu (<code>503</code>/<code>401</code>) bất cứ khi nào IdP sập hoặc timeout — tuyệt đối không cho lưu lượng chưa xác minh lọt qua.</span></div>
  <div class="kv"><span class="k">Scope enforcement (Thực thi phạm vi quyền)</span><span class="v">Kiểm tra token còn hoạt động có thật sự mang đúng chuỗi quyền route đòi hỏi (vd <code>bookings:write</code>) hay không, thiếu thì trả <code>403 insufficient_scope</code>.</span></div>
  <div class="kv"><span class="k">Kong OSS vs Enterprise (Ranh giới bản miễn phí và trả phí)</span><span class="v"><code>kong:3.9</code> OSS có plugin <code>jwt</code> và <code>oauth2</code> (chỉ chạy DB mode), còn plugin <code>openid-connect</code> đầy đủ thuộc bản trả phí Enterprise.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Tách bạch ba vai trò của gateway trong OAuth2/OIDC:</strong> dùng gateway làm <em>Cổng bảo vệ tài nguyên (PEP)</em> (JWT hoặc Introspection) hoặc <em>Client OIDC / BFF</em> — tránh biến gateway thành máy chủ phát token (Authorization Server).</li>
  <li><strong>Chạy Introspection nhanh và an toàn:</strong> luôn kiểm <code>body.active === true</code> (đừng chỉ tin mã HTTP 200), <code>iss</code>/<code>aud</code> và <code>scope</code> bắt buộc; cache trong Redis bằng khoá <code>SHA-256(token)</code> với TTL = <code>min(policy_ttl, exp - now)</code> kèm single-flight; muốn thu hồi nhanh hơn TTL thì tự viết endpoint nhận sự kiện đăng xuất cùng chỉ mục <code>sid</code>/<code>sub</code> → khoá cache; và luôn đóng cửa (<code>503</code>) lúc IdP treo.</li>
  <li><strong>Dùng mẫu Phantom Token để che sạch chi tiết nội bộ:</strong> giữ chuỗi token mờ vô nghĩa ngoài Internet và hoán đổi sang JWT nội bộ ngắn hạn hoặc header <code>X-User-*</code> tin cậy ở mạng trong.</li>
  <li><strong>Giữ token tránh xa <code>localStorage</code> trình duyệt:</strong> khi gateway làm Client OIDC / BFF, gắn <code>state</code> vào cookie tạm <code>HttpOnly; SameSite=Lax</code> và đọc-xoá nguyên tử bằng <code>GETDEL</code> (chặn Login CSRF), cất token trong Redis sau cookie phiên <code>HttpOnly; Secure; SameSite=Lax</code>, khoá refresh song song + lưu <code>refresh_token</code> mới khi xoay vòng, và luôn kèm lớp chống CSRF.</li>
  <li><strong>Nhớ đúng ranh giới Kong 3.9 OSS:</strong> <code>openid-connect</code> là bản trả phí Enterprise còn <code>oauth2</code> OSS đòi PostgreSQL (không chạy DB-less); các đội mã nguồn mở ghép Kong OSS với <code>oauth2-proxy</code> cho đăng nhập OIDC trình duyệt (và kiểm Bearer JWT), <code>jwt</code> RS256 đồng bộ cho API phi trạng thái, còn RFC 7662 opaque introspection thì cần plugin tự viết / dịch vụ kiểm riêng hoặc Spring Resource Server (<code>opaqueToken</code>) / Envoy <code>ext_authz</code>.</li>
  <li><strong>Tuyệt đối không tự chế OAuth2/OIDC (và rút bài học từ vụ GitHub 04/2022):</strong> dùng Keycloak/Auth0/Cognito/Entra ID và thư viện client chuẩn, cấp scope tối thiểu, token sống ngắn/thu hồi được và theo dõi bất thường; bước tiếp theo, học cách khoá nhóm consumer, danh sách IP và mTLS xuống service ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tài liệu chính thức</span><span class="lc-sub">Tài liệu tham chiếu kiến trúc Kong Gateway và danh mục plugin xác thực, giúp phân biệt rõ plugin mã nguồn mở với bản Enterprise trả phí.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Chế độ DB-less &amp; Cấu hình khai báo</span><span class="lc-sub">Giải thích giới hạn của chế độ DB-less (bao gồm lý do plugin cần CSDL như oauth2 OSS không chạy được với KONG_DATABASE=off) và cấu hình _format_version: &quot;3.0&quot;.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-cloud-gateway/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Cloud Gateway — Tài liệu tham chiếu chính thức</span><span class="lc-sub">Lựa chọn gateway mã nguồn mở cho hệ Java với hỗ trợ sẵn Spring Security OAuth2 Client (bộ lọc TokenRelay cho BFF) và Resource Server (JWT + opaque introspection).</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Phân tích API2:2023 Broken Authentication và API5:2023 Broken Function Level Authorization — lý do thiếu kiểm scope, thiếu state và fail-open phá vỡ bảo mật API.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Cookie HTTP, Xác thực &amp; Mã trạng thái</span><span class="lc-sub">Chuẩn hoạt động của cookie HttpOnly, Secure, SameSite, header Authorization và ý nghĩa mã lỗi 401, 403, 503.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.4 — ACLs, IP restriction and mTLS to upstreams|||2.4 — ACL, giới hạn IP và mTLS xuống service",
      slug: "api-gateway-2-4-acl-mtls",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân nhóm ACL cho consumer bằng plugin acl, chặn theo dải IP tránh bẫy giả mạo X-Forwarded-For, dựng Zero Trust bên trong bằng mTLS từ API Gateway xuống service và khoá kín backend không mở ra Internet.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.4 · Authentication &amp; Authorization at the Gateway</span>
<h2>Locking the inner doors: ACL groups, IP restriction, and mTLS to upstream services</h2>
<p class="lead">Across Lessons <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">2.1</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">2.2</a>, and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-3-oauth2-oidc">2.3</a>, your API Gateway learned to verify <em>who</em> is knocking at the front door using API keys, JWTs, and OAuth2/OIDC. That still leaves three dangerous gaps: a legitimate IoT sensor key calling an admin route, an admin calling a lockdown endpoint from a café Wi-Fi, or an attacker skipping the gateway and talking straight to your backend over plain HTTP. This lesson closes all three gaps with <strong>ACL groups</strong>, <strong>proxy-safe IP restriction</strong>, <strong>Zero Trust mTLS from the gateway to upstream services</strong>, and <strong>three-layer network isolation</strong> so backend services never face the public Internet.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/authentication/learn?lessonSlug=auth-9-1-phan-quyen-la-gi">Authentication 9.1–9.2 (Authorization &amp; RBAC)</a>, <a href="/courses/api-design/learn?lessonSlug=api-6-2-phan-quyen">API Design 6.2 (Object-level BOLA)</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-1-tls-la-gi">Networking 6.1–6.3 (TLS 1.3 handshake &amp; CA chains)</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Logs 13.3</a> and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-5-proxy-header">Networking 7.5 (<code>X-Forwarded-For</code> behind proxies)</a>, and <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.1–8.2</a> / <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">Linux 9.5</a> / <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-3-security-group">AWS 3.3 (container networks, port publishing, and firewalls)</a>: you already know the foundations of RBAC, one-way HTTPS/TLS, proxy IP headers, and firewall rules. We will not re-teach those fundamentals here — instead, this lesson focuses strictly on <strong>enforcing ACL groups and <code>trusted_ips</code>-aware IP rules inside Kong 3.9 OSS, proving gateway identity to Node.js and Spring Boot over real TLS 1.3 mTLS, and closing every bypass path behind the gateway</strong>.</p></div>

<h3>ACL groups at the gate — why checking the badge is only half the job</h3>
<p>Return to our multi-company office building analogy. Suppose an IoT temperature sensor box in Room 301 holds a valid building badge (<code>lf_live_iot_01</code>) from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Lesson 2.1</a>. The receptionist checks the badge: it is genuine and not expired. Does that mean the sensor should be allowed to walk into the building manager&#39;s office and trigger an emergency building lockdown? Of course not! Proving <em>who you are</em> is <strong>Authentication</strong> (<code>401 Unauthorized</code> when it fails). Deciding <em>which rooms you are allowed to enter</em> is <strong>Authorization</strong> (<code>403 Forbidden</code> when it fails).</p>

<p>At the API Gateway layer, coarse-grained authorization is handled by Kong&#39;s <strong><code>acl</code> plugin (Access Control List)</strong> using <strong>ACL groups</strong> (declared under <code>consumers[].acls[].group</code>). <em>Watch out for Kong terminology:</em> Kong also has a separate entity named <strong>Consumer Groups</strong> (<code>consumer_groups</code>, used to share plugin overrides such as per-tier rate limits), which is <em>not</em> the same thing as the <strong>ACL groups</strong> checked by the <code>acl</code> plugin — so throughout this lesson we call the latter <strong>ACL groups</strong> to avoid mixing them up when you read Kong&#39;s docs. Instead of maintaining a fragile list of 50 individual consumer usernames on every single route, you assign each Consumer to one or more ACL groups — for example, in our LabFlow project: <code>lab-iot</code> (sensor hubs), <code>student-app</code> (mobile and web clients), <code>partner-readonly</code> (university partner portals), and <code>internal-ops</code> (lab administrators). Each route then simply declares which ACL groups are permitted (<code>allow</code>) or explicitly blocked (<code>deny</code>). When a new partner joins next month, you add that Consumer to <code>partner-readonly</code> once, and every route allowing <code>partner-readonly</code> grants access immediately; when their contract ends, removing them from the group cuts off all routes at once.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 — AuthN</span><span class="lz-t">Identify the Consumer</span><span class="lz-d"><code>key-auth</code> or <code>jwt</code> verifies the credential and binds the request to a Consumer (e.g., <code>iot-sensor-hub</code>). Missing/bad key stops here with <code>401</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 — Group lookup</span><span class="lz-t">Load Consumer&#39;s ACL groups</span><span class="lz-d">The <code>acl</code> plugin looks up the Consumer&#39;s group tags (e.g., <code>lab-iot</code>) in Kong&#39;s in-memory config.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 — Route policy</span><span class="lz-t">Match against allow / deny</span><span class="lz-d">Route <code>POST /api/bookings</code> requires <code>allow: [student-app, internal-ops]</code>. <code>lab-iot</code> does not match, so Kong returns <code>403 Forbidden</code> with <strong>0 hits</strong> reaching Spring Boot.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 — Forward</span><span class="lz-t">Attach X-Consumer-Groups</span><span class="lz-d">When allowed, Kong forwards the request upstream and sends <code>X-Consumer-Groups</code> (unless <code>hide_groups_header: true</code> is set).</span></div>
</div>

<p><strong>Where Gateway ACL stops and Backend RBAC/BOLA begins:</strong> Do not try to push every business rule into the gateway! The gateway does not query your PostgreSQL <code>bookings</code> table to check whether student <code>sv_khanh</code> owns booking <code>#9042</code>. Keep the boundary clean:</p>

<table>
  <thead>
    <tr><th>Question</th><th>Enforced at API Gateway (<code>acl</code>)</th><th>Enforced inside Node.js / Spring Boot</th></tr>
  </thead>
  <tbody>
    <tr><td>Can an IoT sensor key call <code>POST /api/bookings</code> or <code>/api/admin/*</code>?</td><td><strong>Yes — block right at the gate (<code>403</code>)</strong> before touching backend CPU or DB connections.</td><td><strong>Still check roles in the service:</strong> a second gate against BFLA if gateway config is wrong or bypassed.</td></tr>
    <tr><td>Can a free-tier API partner access a paid <code>/api/analytics</code> service?</td><td><strong>Yes — ACL group <code>plan-pro</code></strong> cleanly separates API tiers.</td><td>Service stays simple, focused on analytics logic.</td></tr>
    <tr><td>Can student A delete student B&#39;s booking on <code>DELETE /api/bookings/9042</code>?</td><td><strong>No</strong> — the gateway does not own booking rows (BOLA check).</td><td><strong>Yes — mandatory</strong> check <code>booking.ownerId === req.userId</code> (<a href="/courses/api-design/learn?lessonSlug=api-6-2-phan-quyen">API Design 6.2</a>).</td></tr>
  </tbody>
</table>

<p><strong>Three concrete rules of the <code>acl</code> plugin in <code>kong:3.9</code> OSS:</strong></p>
<ul>
  <li><strong>An authentication plugin is mandatory:</strong> <code>acl</code> only works after an auth plugin (<code>key-auth</code>, <code>jwt</code>, <code>basic-auth</code>, etc.) has identified a Consumer. If you attach <code>acl</code> to a route without an auth plugin, every request is rejected with <code>401 Unauthorized</code> because nobody has been authenticated yet (there is no Consumer, ACL group, or credential on the request).</li>
  <li><strong><code>allow</code> and <code>deny</code> are mutually exclusive:</strong> On a given <code>acl</code> plugin instance, you configure <em>either</em> <code>allow</code> (recommended: default-deny allowlist) <em>or</em> <code>deny</code> (denylist) — never both at the same time. In production, prefer <code>allow</code> so newly created groups never gain accidental access to sensitive routes.</li>
  <li><strong><code>hide_groups_header</code>:</strong> By default <code>hide_groups_header</code> is <code>false</code>, so Kong sends <code>X-Consumer-Groups</code> upstream. Set it to <code>true</code> if your downstream service does not need group names (or if an external upstream should not see your internal group taxonomy).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>acl</code> with a <code>deny</code> list instead of an <code>allow</code> list on admin routes.</strong> Suppose today LabFlow has two groups: <code>student-app</code> and <code>internal-ops</code>. Someone protects <code>/api/admin/lockdown</code> with <code>deny: [student-app]</code>. Three months later, another teammate adds a new group <code>lab-iot</code> for classroom sensors — and because <code>lab-iot</code> is not in the <code>deny</code> list, every sensor box suddenly has permission to call the admin lockdown endpoint! Always protect sensitive routes with an explicit <code>allow: [internal-ops]</code> allowlist (fail-closed by default).</p></div>

<h3>IP restriction (<code>ip-restriction</code>) and the <code>X-Forwarded-For</code> trap behind a CDN or Load Balancer</h3>
<p>Imagine an administrator&#39;s API key (<code>lf_live_ops_01</code>) accidentally leaks onto a public GitHub Gist or gets stolen from a developer&#39;s laptop. With only <code>key-auth</code> and <code>acl</code>, the thief sitting in another country can immediately call <code>POST /api/admin/lockdown</code>. Adding <strong>IP restriction</strong> (<code>ip-restriction</code> plugin in <code>kong:3.9</code> OSS) adds a second lock: even with a valid admin key and the right ACL group, the request is rejected with <code>403 Forbidden</code> unless it originates from an allowed IP address or <strong>CIDR</strong> (Classless Inter-Domain Routing — a compact notation like <code>10.20.0.0/16</code> representing an entire IP range, here all 65,536 addresses from <code>10.20.0.0</code> to <code>10.20.255.255</code>).</p>

<p>In our office building analogy, IP restriction is an elevator to the server room that only unlocks when you walk in across the <strong>private internal bridge</strong> (your company VPN or campus subnet) — never from the public street entrance.</p>

<p><strong>When IP restriction shines — and when it is the wrong tool:</strong></p>
<ul>
  <li><strong>Great fit:</strong> Internal admin/ops routes (allow only office VPN / bastion CIDR), B2B partner webhooks with documented static egress IPs, or campus IoT hubs behind a fixed NAT gateway.</li>
  <li><strong>Poor fit:</strong> Regular end users on mobile 4G/5G (CGNAT shares one public IP across hundreds of phones and changes every few minutes) or students moving between home Wi-Fi and campus cafés. Blocking one abusive IP on a mobile network can accidentally block an entire dorm! (Rate limiting and bot defense in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Lesson 3.4</a> and <a href="/courses/ddos-protection">DDoS Protection</a> handle public consumer traffic.)</li>
</ul>

<p><strong>The #1 production trap: reading the wrong IP behind Cloudflare, Nginx, or a Cloud Load Balancer.</strong> When Kong sits behind a CDN or Load Balancer (LB), the raw TCP connection arriving at Kong always comes from the LB&#39;s IP — never the user&#39;s laptop. The real client IP travels inside HTTP headers such as <code>X-Forwarded-For</code> (or <code>CF-Connecting-IP</code> from Cloudflare). As you saw in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Logs 13.3</a>, an attacker can write <em>anything</em> into <code>X-Forwarded-For</code> before their request even reaches Cloudflare!</p>

<p>In Kong 3.9 OSS, three global proxy settings control how <code>ip-restriction</code> determines the client IP: <code>trusted_ips</code> (<code>KONG_TRUSTED_IPS</code>), <code>real_ip_header</code> (<code>KONG_REAL_IP_HEADER</code>, default <code>X-Real-IP</code>), and <code>real_ip_recursive</code> (<code>KONG_REAL_IP_RECURSIVE</code>, default <code>off</code>). When you configure <code>KONG_TRUSTED_IPS</code> with the exact CIDR list of your upstream CDN/LB and set <code>KONG_REAL_IP_HEADER=X-Forwarded-For</code> plus <code>KONG_REAL_IP_RECURSIVE=on</code>, Kong resolves the client IP strictly from <strong>right to left</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 — Check TCP peer</span><span class="lz-t">Is the socket IP in trusted_ips?</span><span class="lz-d">If the TCP peer is NOT in <code>trusted_ips</code> (direct attacker connection), Kong ignores <code>X-Forwarded-For</code> completely and uses the TCP peer IP.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 — Read right to left</span><span class="lz-t">Peel off trusted proxies</span><span class="lz-d">Suppose header is <code>10.20.1.50, 198.51.100.77</code> (attacker forged <code>10.20.1.50</code>, Cloudflare appended the attacker&#39;s true IP <code>198.51.100.77</code> on the right).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 — Stop at first untrusted IP</span><span class="lz-t">Found true client: 198.51.100.77</span><span class="lz-d"><code>198.51.100.77</code> is NOT in <code>trusted_ips</code>, so Kong stops immediately. The forged leftmost <code>10.20.1.50</code> is never even reached.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 — Enforce CIDR</span><span class="lz-t">Compare against ip-restriction</span><span class="lz-d"><code>198.51.100.77</code> is outside <code>10.20.0.0/16</code> ⇒ Kong returns <code>403 Your IP address is not allowed</code>.</span></div>
</div>

<div class="note-ct"><strong>Real-world connection to cuongthai.com:</strong> On <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose on one 6 GB VPS), every HTTP connection reaching nginx comes from a Cloudflare edge IP. If you restrict an admin path by IP on nginx or a gateway behind Cloudflare, forgetting to list Cloudflare&#39;s published IP ranges as trusted proxies causes every visitor to share Cloudflare&#39;s proxy IP (locking out admins or accidentally allowing everyone), while blindly trusting <code>0.0.0.0/0</code> lets any attacker bypass IP rules with one forged header!</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — setting <code>KONG_TRUSTED_IPS=0.0.0.0/0,::/0</code> "just to make real IP work."</strong> You will see this shortcut in old blog posts and StackOverflow answers. It is catastrophic for <code>ip-restriction</code>: telling Kong to trust <em>every</em> IP on Earth means Kong keeps peeling <code>X-Forwarded-For</code> all the way to the leftmost value — the exact string the attacker typed! Anyone on the Internet can send <code>curl -H "X-Forwarded-For: 10.20.1.50"</code> and walk straight through your admin IP allowlist (you will watch this exact bypass succeed on Vulnerable GW and fail on Safe GW in Demo 1).</p></div>

<h3>Internal Zero Trust and mTLS to upstreams — locking the back door behind the gateway</h3>
<p>So far we fortified the front entrance: API keys, JWTs, OIDC, ACLs, and IP restrictions all run at the reception desk. Now ask a classic "what if?" question that separates junior engineers from senior security-minded engineers: <strong>what happens behind the reception desk?</strong></p>

<p>In a traditional <strong>castle-and-moat</strong> architecture, security lives only at the outer wall. Once inside the private Docker network or VPC, <code>rooms-service</code> (Node.js) and <code>bookings-service</code> (Spring Boot) listen on plain HTTP and blindly trust headers like <code>X-Consumer-Username: lab-admin-portal</code> and <code>X-Consumer-Groups: internal-ops</code>. If an attacker finds <em>one</em> crack inside the moat — a misconfigured firewall port, an SSRF bug in a helper service, or a compromised third-party npm package inside an image-thumbnail worker — they can call <code>http://bookings-service:8081/bookings</code> directly, skip Kong completely, and forge admin headers!</p>

<p><strong>Zero Trust</strong> replaces &quot;trust everything on the internal network&quot; with a stricter principle: <strong>never trust, always verify — cryptographically, on every hop</strong> (you will study Zero Trust networks in depth in <a href="/courses/network-security">Network Security &amp; Zero Trust</a>). At the API Gateway boundary, the concrete mechanism that proves a request truly came from your gateway — and encrypts traffic inside the data center — is <strong>mTLS (Mutual TLS — two-way TLS authentication)</strong> to upstream services.</p>

<p>In normal HTTPS (one-way TLS, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-2-bat-tay-tls">Networking 6.2</a>), only the <em>server</em> proves its identity to the browser. In <strong>mTLS between the API Gateway and an upstream service</strong>, <em>both sides</em> present X.509 certificates signed by your team&#39;s <strong>Internal Private CA</strong> (a private Certificate Authority controlled exclusively by your organization, never trusted by public browsers):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 — Server proves itself</span><span class="lz-t">Upstream sends server cert</span><span class="lz-d"><code>bookings-service</code> presents <code>bookings-service.crt</code>. Kong checks it against <code>ca_certificates</code> with <code>tls_verify: true</code> (blocks rogue internal servers / MITM).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 — Upstream asks for ID</span><span class="lz-t">CertificateRequest (TLS 1.3)</span><span class="lz-d">Because <code>bookings-service</code> runs with <code>requestCert: true</code> and <code>rejectUnauthorized: true</code>, it demands a client certificate signed by LabFlow&#39;s Internal CA.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 — Gateway proves itself</span><span class="lz-t">Kong sends client_certificate</span><span class="lz-d">Kong presents <code>labflow-gateway.crt</code> (<code>CN=labflow-gateway</code>) and signs the TLS handshake transcript with its private key — proving possession without ever transmitting the key.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 — Identity check (CN/SAN)</span><span class="lz-t">Verify caller CN allowlist</span><span class="lz-d">Handshake alone only proves "some service signed by our Internal CA." <code>bookings-service</code> checks <code>peerCert.subject.CN === &#39;labflow-gateway&#39;</code> so a compromised sibling worker (<code>CN=pdf-thumbnail-worker</code>) is still blocked with <code>403</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 — Trust headers safely</span><span class="lz-t">Process X-Consumer-* &amp; BOLA</span><span class="lz-d">Only now does <code>bookings-service</code> trust <code>X-Consumer-Username</code> / <code>X-User-Id</code> from Kong and apply object-level BOLA checks.</span></div>
</div>

<p><strong>Honest boundary in <code>kong:3.9</code> OSS — do not mix up the two directions of mTLS!</strong> Just like OAuth2/OIDC in Lesson 2.3, Kong&#39;s documentation covers both open-source and paid Enterprise features. Keep these two directions strictly separate:</p>

<table>
  <thead>
    <tr><th>mTLS Direction</th><th>Purpose</th><th>Available in <code>kong:3.9</code> OSS?</th><th>How it is configured</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Client → Kong (Downstream mTLS)</strong></td><td>Authenticating external B2B API clients or mobile/IoT devices via client certs mapped to Consumers (<code>mtls-auth</code> plugin).</td><td><strong>No — paid Enterprise only</strong></td><td>The <code>mtls-auth</code> plugin is NOT bundled in free <code>kong:3.9</code> OSS. (For OSS downstream mTLS, teams terminate client certs in Nginx/HAProxy/Envoy in front of Kong.)</td></tr>
    <tr><td><strong>Kong → Upstream (Upstream mTLS)</strong></td><td>Proving to internal Node.js / Spring Boot services that the connection came from Kong, plus encrypting internal traffic.</td><td><strong>Yes — built into <code>kong:3.9</code> OSS!</strong></td><td>Configured directly on Kong&#39;s <code>services</code> entity: <code>url: https://...</code>, <code>tls_verify: true</code>, <code>ca_certificates</code>, and <code>client_certificate</code>.</td></tr>
  </tbody>
</table>

<p><strong>What if a certificate expires?</strong> Unlike an API key that lives until someone revokes it, every X.509 certificate has a hard expiration timestamp (<code>notAfter</code>). If your gateway&#39;s client certificate expires at 03:00 AM, <em>every</em> upstream call immediately fails TLS handshake and users see a wall of <code>502 Bad Gateway</code> errors. The safe operational pattern is <strong>zero-downtime rotation</strong>: because the upstream trusts the <em>Internal CA</em> (not one pinned leaf certificate), you mint a fresh gateway client certificate (<code>gw-v2</code>, same <code>CN=labflow-gateway</code>, signed by the same Internal CA) days before <code>gw-v1</code> expires, roll out the new certificate to Kong, and old + new connections both validate seamlessly without a single dropped request (you will verify this live in Demo 2 Phase 3!). When rotating the <em>Internal CA itself</em>, load a bundle containing <strong>both</strong> the old CA and the new CA onto upstreams first, switch leaf certs to the new CA, and remove the old CA last.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>tls_verify: true</code> on a Kong Service, or reusing one Internal CA across dev and production.</strong> Two silent killers appear constantly in real teams: (1) On Kong, if you set <code>url: https://bookings-service:8443</code> with <code>client_certificate</code> but leave <code>tls_verify</code> disabled, Kong presents its own cert yet skips verifying the upstream&#39;s server cert — leaving the channel open to an internal MITM server. Always set <code>tls_verify: true</code> plus <code>ca_certificates</code>. (2) Never sign dev/staging gateway certs with the production Internal CA! Remember the common incident where dev tests using production credentials wrote test files into the live bucket: isolate dev, staging, and production with completely separate Internal CAs so a dev certificate is mathematically rejected by every production service.</p></div>

<h3>Keeping services off the public Internet — three-layer Defense in Depth for Node.js and Spring Boot</h3>
<p>A common mistake when engineers learn mTLS is thinking: <em>"Great, now bookings-service has mTLS, so I can leave port 8443 published on the VPS!"</em> Never rely on a single layer. If a zero-day bug appears in your TLS library or someone accidentally deploys a config with <code>requestCert: false</code>, an exposed port becomes an instant breach. Conversely, relying <em>only</em> on network isolation (no mTLS) fails the moment any sibling container in the same Docker bridge or VPC is compromised.</p>

<p>Production backends combine <strong>three independent layers (Defense in Depth)</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 — Network isolation</span><span class="lz-v">Backend containers have <strong>NO <code>ports:</code></strong> mapped to the host (only <code>expose:</code>) and sit on a Docker network marked <code>internal: true</code> (no public routing), or on AWS/Cloud inside a private subnet whose Security Group allows inbound traffic <strong>only from the Gateway&#39;s Security Group</strong> (<a href="/courses/cloud-aws/learn?lessonSlug=aws-3-3-security-group">AWS 3.3</a>). Remember <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2</a>: publishing <code>ports: ["8443:8443"]</code> injects <code>iptables</code> rules that bypass UFW!</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — Cryptographic mTLS</span><span class="lz-v">Even inside the private network, <code>rooms-service</code> and <code>bookings-service</code> listen only on HTTPS with <code>requestCert: true</code> and <code>rejectUnauthorized: true</code>, trusting only your production Internal CA. Plain HTTP and Rogue-CA certificates fail at the TLS handshake with zero application code executed.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 — Caller CN + BOLA</span><span class="lz-v">The service checks <code>peerCert.subject.CN</code> against an allowlist (<code>[&#39;labflow-gateway&#39;]</code>) to stop lateral movement from other internal workers, and then enforces object ownership (BOLA) using the trusted identity headers from Kong.</span></div>
</div>

<p><strong>How Node.js (Express) and Spring Boot enable mTLS on the upstream side</strong> (illustrative application snippets — not run separately; the exact Node.js TLS handshake and CN allowlist run live in Demo 2 below):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Node.js / Express — enforce mTLS + caller CN allowlist (illustrative; verified live in Demo 2)</span>
import https from &#39;node:https&#39;;
import fs from &#39;node:fs&#39;;
import express from &#39;express&#39;;

const app = express();
const ALLOWED_CALLERS = new Set([&#39;labflow-gateway&#39;]);

app.use((req, res, next) =&gt; {
  const cert = req.socket.getPeerCertificate();
  if (!req.socket.authorized || !ALLOWED_CALLERS.has(cert?.subject?.CN)) {
    return res.status(403).json({ error: &#39;caller_not_allowed&#39; });
  }
  next();
});

https.createServer({
  cert: fs.readFileSync(&#39;/run/secrets/rooms-srv.crt&#39;),
  key: fs.readFileSync(&#39;/run/secrets/rooms-srv.key&#39;),
  ca: fs.readFileSync(&#39;/run/secrets/internal-ca.crt&#39;),
  requestCert: true,
  rejectUnauthorized: true,
}, app).listen(8443, &#39;0.0.0.0&#39;);</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># Spring Boot (application.yml) — require valid client cert from Internal CA</span>
<span class="tok-comment"># (illustrative snippet — not run on authoring machine; pair with Spring Security x509 CN check)</span>
server:
  port: 8443
  ssl:
    enabled: true
    client-auth: need
    key-store: file:/run/secrets/bookings-keystore.p12
    key-store-password: &#36;{SSL_KEYSTORE_PASS}
    key-store-type: PKCS12
    trust-store: file:/run/secrets/internal-ca-truststore.p12
    trust-store-password: &#36;{SSL_TRUSTSTORE_PASS}
    trust-store-type: PKCS12</code></pre>

<p>And do not forget the gateway&#39;s <strong>own</strong> back door: Kong&#39;s <strong>Admin API (<code>:8001</code>)</strong>! Anyone who can reach <code>:8001</code> can delete your <code>acl</code> and <code>ip-restriction</code> plugins in one HTTP request. By default Kong binds Admin API to <code>127.0.0.1:8001</code> inside its own container loopback — keep it private (do not publish port <code>8001</code> to the host; inspect it from a temporary container sharing Kong&#39;s network namespace via <code>docker run --rm --network container:$(docker compose ps -q kong) curlimages/curl -s http://127.0.0.1:8001/status</code> — because the official <code>kong:3.9</code> image purges <code>curl</code> at build time — and never casually switch it to <code>0.0.0.0:8001</code> because every other container on the same Docker network would then be able to call the Admin API!). We will harden Kong&#39;s Admin API and attack paths thoroughly in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a> and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>.</p>

<h3>Hands-on step-by-step: ACL, <code>X-Forwarded-For</code> spoofing, and real TLS 1.3 mTLS on <code>127.0.0.1</code></h3>
<p>Before touching Docker or Kong YAML, let&#39;s prove every single mechanism live on your own machine using two self-contained Node.js scripts (Node 22+, zero npm packages required; Demo 2 uses the system <code>openssl</code> CLI — preinstalled on macOS/Linux and included with Git Bash on Windows — to generate temporary ECDSA X.509 certificates and deletes them automatically when done).</p>

<h4>Demo 1 — ACL Groups (<code>acl</code> plugin) + CIDR IP Restriction + <code>X-Forwarded-For</code> Spoofing Defense</h4>
<p><code>chay/api-gateway-2-4-acl-mtls/01-acl-and-ip-restriction-gateway.mjs</code> starts two upstream services — <code>rooms-service</code> (<code>:21440</code>) and <code>bookings-service</code> (<code>:21441</code>) — behind both a <strong>Safe Gateway</strong> (<code>:21442</code>, strict right-to-left <code>trusted_ips</code>) and a <strong>Vulnerable Gateway</strong> (<code>:21443</code>, naive leftmost <code>X-Forwarded-For</code> equivalent to <code>trusted_ips: 0.0.0.0/0</code>). Below is the core right-to-left IP resolver and ACL check:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-2-4-acl-mtls/01-acl-and-ip-restriction-gateway.mjs</span>
function resolveRealClientIp(peerIp, xffHeader, trustedProxies) {
  const cleanPeer = (peerIp || &#39;&#39;).replace(/^::ffff:/, &#39;&#39;);
  if (!matchesAnyCidr(cleanPeer, trustedProxies)) {
    <span class="tok-comment">// Peer is NOT a trusted proxy: ignore any X-Forwarded-For header completely!</span>
    return { realIp: cleanPeer, source: &#39;peer_direct&#39; };
  }
  if (!xffHeader) return { realIp: cleanPeer, source: &#39;trusted_peer_no_xff&#39; };
  const chain = xffHeader.split(&#39;,&#39;).map((s) =&gt; s.trim()).filter(Boolean);
  for (let i = chain.length - 1; i &gt;= 0; i--) {
    if (!matchesAnyCidr(chain[i], trustedProxies)) {
      return { realIp: chain[i], source: &#39;xff_right_to_left&#39; };
    }
  }
  return { realIp: chain[0] || cleanPeer, source: &#39;xff_all_trusted&#39; };
}</code></pre>

<p>Run Demo 1 (measured on the authoring machine: macOS arm64, Node v22.23.3 — single run):</p>

<pre><code class="language-bash">node chay/api-gateway-2-4-acl-mtls/01-acl-and-ip-restriction-gateway.mjs</code></pre>

<div class="out">=== PHASE 1: ACL GROUPS (PLUGIN acl) + IP RESTRICTION ON SAFE GATEWAY ===
1.1 iot-sensor-hub GET /api/rooms -&gt; HTTP 200 | service=rooms-service (Node.js) | groups="lab-iot" | upstreamHits=1
1.2 iot-sensor-hub POST /api/bookings -&gt; HTTP 403 | blockedBy=acl | msg="You cannot consume this service" | upstreamHits=1
1.3 student-mobile (campus VPN IP) POST /api/admin/lockdown -&gt; HTTP 403 | blockedBy=acl | upstreamHits=1
1.4 lab-admin-portal (public cafe IP 203.0.113.45) POST /api/admin/lockdown -&gt; HTTP 403 | blockedBy=ip-restriction | resolvedIp=203.0.113.45 | upstreamHits=1
1.5 lab-admin-portal (campus VPN IP 10.20.1.50) POST /api/admin/lockdown -&gt; HTTP 200 | resolvedIp=10.20.1.50 | groups="internal-ops, student-app" | upstreamHits=2

=== PHASE 2: X-FORWARDED-FOR SPOOFING ATTACK (VULNERABLE GW vs SAFE GW) ===
2.1 VULN GW (leftmost XFF) with "10.20.1.50, 198.51.100.77" -&gt; HTTP 200 | resolvedIp=10.20.1.50 | BYPASSED! upstreamHits=3
2.2 SAFE GW (right-to-left trusted_ips) with "10.20.1.50, 198.51.100.77" -&gt; HTTP 403 | resolvedIp=198.51.100.77 | source=xff_right_to_left | BLOCKED! upstreamHits=3
2.3 SAFE GW direct connection from untrusted peer 198.51.100.77 spoofing XFF="10.20.1.50" -&gt; HTTP 403 | resolvedIp=198.51.100.77 | source=peer_direct | BLOCKED!</div>

<p>Read every single line of that output carefully:</p>
<ul>
  <li>In <strong>1.2</strong>, <code>iot-sensor-hub</code> had a 100% valid API key, yet <code>POST /api/bookings</code> stopped at the gateway with <code>HTTP 403</code> and <code>upstreamHits</code> stayed at <code>1</code>.</li>
  <li>In <strong>1.3 &amp; 1.4</strong>, having <em>only</em> the campus VPN IP (<code>student-mobile</code>) failed ACL, and having <em>only</em> the admin key + <code>internal-ops</code> group from a café IP (<code>203.0.113.45</code>) failed <code>ip-restriction</code>. Only <strong>1.5</strong> — possessing valid key + <code>internal-ops</code> group + campus VPN IP — reached upstream (<code>upstreamHits=2</code>).</li>
  <li>In <strong>2.1 vs 2.2</strong>, the attacker at <code>198.51.100.77</code> sent a forged <code>X-Forwarded-For: 10.20.1.50</code> header. Cloudflare/LB appended the attacker&#39;s real IP on the right (<code>"10.20.1.50, 198.51.100.77"</code>). The Vulnerable GW took the leftmost entry and let the attacker straight into <code>/api/admin/lockdown</code> (<code>HTTP 200</code>, <code>upstreamHits=3</code>)! The Safe GW walked right-to-left, stopped at <code>198.51.100.77</code>, and blocked it cold with <code>403</code>. And in <strong>2.3</strong>, when the attacker bypassed the CDN and connected directly, Safe GW saw an untrusted TCP peer and ignored <code>X-Forwarded-For</code> completely. <em>(Demo script note:</em> because every real local connection in Demo 1 arrives from <code>127.0.0.1</code> — which is trusted — case 2.3 simulates an untrusted remote peer using a demo-only header <code>x-demo-tcp-peer</code>. <strong>Never</strong> keep such a header in a real gateway: production code must always read <code>req.socket.remoteAddress</code>, otherwise any caller could spoof the TCP peer itself!)</li>
</ul>

<h4>Demo 2 — Real TLS 1.3 mTLS from Gateway to Upstream + 4 Zero-Trust Bypass Attacks + Zero-Downtime Cert Rotation</h4>
<p><code>chay/api-gateway-2-4-acl-mtls/02-mtls-upstream-and-bypass-defense.mjs</code> generates a fresh LabFlow Internal Root CA, an upstream server cert, two gateway client certs (<code>gw-v1</code> and <code>gw-v2</code>, both <code>CN=labflow-gateway</code>), a sibling worker cert signed by the same Internal CA (<code>CN=pdf-thumbnail-worker</code>), and a Rogue-CA cert faking <code>CN=labflow-gateway</code>. It starts a hardened mTLS <code>bookings-service</code> (<code>:21444</code>), a legacy plain-HTTP <code>bookings-service</code> (<code>:21445</code>), and the API Gateway (<code>:21446</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-2-4-acl-mtls/02-mtls-upstream-and-bypass-defense.mjs</span>
const ALLOWED_CALLER_CNS = new Set([&#39;labflow-gateway&#39;]);

mtlsBookings = https.createServer({
  cert: pki.srvCert,
  key: pki.srvKey,
  ca: pki.ca,
  requestCert: true,
  rejectUnauthorized: true, <span class="tok-comment">// Reject any peer without a cert signed by our Internal CA</span>
}, (req, res) =&gt; {
  mtlsHandlerHits++;
  const peerCert = req.socket.getPeerCertificate();
  const cn = peerCert?.subject?.CN || &#39;unknown&#39;;
  if (!req.socket.authorized || !ALLOWED_CALLER_CNS.has(cn)) {
    return sendJson(res, 403, { error: &#39;client_cert_cn_not_allowed&#39;, callerCN: cn });
  }
  <span class="tok-comment">// Only reached when TLS mTLS handshake succeeded AND caller CN is labflow-gateway</span>
  sendJson(res, 200, { service: &#39;bookings-service (mTLS hardened)&#39;, callerCN: cn, /* ... */ });
});</code></pre>

<p>Run Demo 2 (measured on the authoring machine: macOS arm64, Node v22.23.3, OpenSSL 4.1.0 — single run; exact SHA-256 fingerprints vary on every run because certificates are minted freshly):</p>

<pre><code class="language-bash">node chay/api-gateway-2-4-acl-mtls/02-mtls-upstream-and-bypass-defense.mjs</code></pre>

<div class="out">=== PHASE 1: NORMAL TRAFFIC THROUGH GATEWAY -&gt; UPSTREAM OVER REAL mTLS ===
1.1 Client -&gt; Gateway -&gt; bookings-service (mTLS) -&gt; HTTP 200 | tls=TLSv1.3 | authorized=true | callerCN=labflow-gateway | fp=FD:4F:83:E2:01:34 | consumer=student-mobile

=== PHASE 2: FOUR ZERO-TRUST BYPASS &amp; LATERAL MOVEMENT ATTACKS ===
2.1 Bypass legacy plain-HTTP upstream (forged admin header) -&gt; HTTP 200 | consumer=lab-admin-portal | groups=internal-ops | PWNED!
2.2 Direct call to mTLS upstream with NO client cert -&gt; REJECTED at TLS layer | code=ERR_SSL_TLSV13_ALERT_CERTIFICATE_REQUIRED | appHandlerHitsAdded=0
2.3 Direct call with Rogue-CA cert (forged CN=labflow-gateway) -&gt; REJECTED at TLS layer | code=ECONNRESET | appHandlerHitsAdded=0
2.4 Compromised sibling container (valid Internal CA, CN=pdf-thumbnail-worker) -&gt; HTTP 403 | error=client_cert_cn_not_allowed | callerCN=pdf-thumbnail-worker | BLOCKED!

=== PHASE 3: ZERO-DOWNTIME GATEWAY CLIENT CERT ROTATION ===
3.1 After swapping gateway cert v1 -&gt; v2 -&gt; HTTP 200 | callerCN=labflow-gateway | oldFp=FD:4F:83:E2:01:34 | newFp=CF:13:B7:8E:A4:27 | rotated=true</div>

<p>Look at how decisively mTLS + CN verification neutralizes every attack:</p>
<ul>
  <li><strong>2.1</strong> shows the old castle-and-moat disaster: calling plain-HTTP <code>bookings-service</code> directly with forged <code>X-Consumer-Username: lab-admin-portal</code> returns <code>200 OK</code> immediately.</li>
  <li><strong>2.2 &amp; 2.3</strong> prove cryptographic enforcement: calling the mTLS upstream with no client cert (<code>ERR_SSL_TLSV13_ALERT_CERTIFICATE_REQUIRED</code>) or with a Rogue-CA cert faking <code>CN=labflow-gateway</code> (<code>ECONNRESET</code>) dies <em>at the TLS layer</em> — <code>appHandlerHitsAdded=0</code> means your Node.js/Spring Boot HTTP handler was never even invoked!</li>
  <li><strong>2.4</strong> proves why least-privilege identity checks matter inside Zero Trust: even a compromised sibling container holding a <em>genuine</em> Internal CA certificate (<code>CN=pdf-thumbnail-worker</code>) is rejected with <code>HTTP 403 client_cert_cn_not_allowed</code>.</li>
  <li><strong>3.1</strong> proves zero-downtime certificate rotation: swapping the gateway from <code>gw-v1</code> (<code>fp=FD:4F:83:E2:01:34</code>) to <code>gw-v2</code> (<code>fp=CF:13:B7:8E:A4:27</code>) succeeds immediately with <code>HTTP 200</code> because both are signed by LabFlow&#39;s Internal CA.</li>
</ul>

<h4>Corresponding Kong 3.9 OSS configuration (Docker Compose + DB-less <code>kong.yml</code> + <code>curl</code>)</h4>
<p><em>(Note: the authoring machine does not have Docker or Kong installed, so the Compose, <code>kong.yml</code>, and <code>curl</code> commands below were NOT executed here and carry no <code>.out</code> block; equivalent runtime behavior was verified live in Demos 1 and 2 above.)</em></p>

<p>Notice two critical Defense-in-Depth choices in <code>docker-compose.yml</code> below: (1) <code>kong</code> keeps the Admin API bound strictly to container loopback <code>127.0.0.1:8001</code> with <strong>no host <code>ports:</code> entry for <code>8001</code></strong> — because <code>127.0.0.1</code> inside a container cannot be reached via <code>ports: &quot;127.0.0.1:8001:8001&quot;</code>, while switching <code>KONG_ADMIN_LISTEN</code> to <code>0.0.0.0:8001</code> would allow any sibling container on the same Docker network to call the Admin API; instead, inspect it via a temporary <code>curlimages/curl</code> container sharing Kong&#39;s network namespace (<code>docker run --rm --network container:$(docker compose ps -q kong) curlimages/curl -s http://127.0.0.1:8001/status</code>, since the official <code>kong:3.9</code> image does not include <code>curl</code>) — and configures <code>KONG_TRUSTED_IPS</code> to the exact edge proxy subnet (never <code>0.0.0.0/0</code>); (2) <code>bookings-service</code> sits on the <code>labflow-internal</code> network marked <code>internal: true</code> and has <strong>zero <code>ports:</code></strong> mapped to the host:</p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — Kong 3.9 OSS DB-less + internal-only backend network (not run on authoring machine)</span>
services:
  kong:
    image: kong:3.9
    environment:
      KONG_DATABASE: &quot;off&quot;
      KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
      KONG_PROXY_LISTEN: &quot;0.0.0.0:8000&quot;
      KONG_ADMIN_LISTEN: &quot;127.0.0.1:8001&quot; <span class="tok-comment"># Container loopback only; do NOT map 8001 in ports: (inspect via --network container:...)</span>
      KONG_TRUSTED_IPS: &quot;173.245.48.0/20,103.21.244.0/22&quot; <span class="tok-comment"># Replace with your real CDN/LB CIDRs (NEVER 0.0.0.0/0)</span>
      KONG_REAL_IP_HEADER: &quot;X-Forwarded-For&quot;
      KONG_REAL_IP_RECURSIVE: &quot;on&quot;
    ports:
      - &quot;8000:8000&quot;
    volumes:
      - ./kong.yml:/kong/declarative/kong.yml:ro
    networks:
      - edge
      - labflow-internal

  bookings-service:
    build: ./bookings-service
    <span class="tok-comment"># NO ports: section! Service cannot be reached directly from the host or public Internet.</span>
    expose:
      - &quot;8443&quot;
    volumes:
      - ./certs/bookings-srv.crt:/run/secrets/bookings-srv.crt:ro
      - ./certs/bookings-srv.key:/run/secrets/bookings-srv.key:ro
      - ./certs/internal-ca.crt:/run/secrets/internal-ca.crt:ro
    networks:
      - labflow-internal

networks:
  edge:
  labflow-internal:
    internal: true</code></pre>

<p><strong>Crucial certificate &amp; upstream details before running Docker Compose:</strong> Unlike Demo 2 (where the server certificate only had SAN <code>IP:127.0.0.1,DNS:localhost</code>), Kong connects to <code>https://bookings-service:8443</code> with <code>tls_verify: true</code> — so the server certificate <strong>must</strong> include SAN <code>DNS:bookings-service</code> (otherwise TLS hostname verification fails and <code>curl</code> #2 returns <code>502 Bad Gateway</code>), and Kong&#39;s client certificate must include <code>extendedKeyUsage=clientAuth</code>. Generate all three pairs into <code>./certs/</code> with these <code>openssl</code> commands (verified on OpenSSL 4.1.0):</p>

<pre><code class="language-bash">mkdir -p certs
<span class="tok-comment"># 1) Internal CA</span>
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes -keyout certs/internal-ca.key -out certs/internal-ca.crt -days 30 -subj &quot;/CN=LabFlow-Internal-CA&quot;

<span class="tok-comment"># 2) bookings-service server cert — MUST have SAN DNS:bookings-service for tls_verify: true</span>
cat &lt;&lt;&#39;EOF&#39; &gt; certs/srv.ext
subjectAltName=DNS:bookings-service
extendedKeyUsage=serverAuth
EOF
openssl req -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes -keyout certs/bookings-srv.key -out certs/bookings-srv.csr -subj &quot;/CN=bookings-service&quot;
openssl x509 -req -in certs/bookings-srv.csr -CA certs/internal-ca.crt -CAkey certs/internal-ca.key -CAcreateserial -out certs/bookings-srv.crt -days 30 -extfile certs/srv.ext

<span class="tok-comment"># 3) Kong gateway client cert — CN=labflow-gateway with clientAuth EKU</span>
cat &lt;&lt;&#39;EOF&#39; &gt; certs/cli.ext
extendedKeyUsage=clientAuth
EOF
openssl req -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes -keyout certs/labflow-gw.key -out certs/labflow-gw.csr -subj &quot;/CN=labflow-gateway&quot;
openssl x509 -req -in certs/labflow-gw.csr -CA certs/internal-ca.crt -CAkey certs/internal-ca.key -CAcreateserial -out certs/labflow-gw.crt -days 30 -extfile certs/cli.ext</code></pre>

<p>And create a minimal zero-dependency upstream in <code>./bookings-service/server.mjs</code> + <code>./bookings-service/Dockerfile</code> so <code>docker compose up -d --build</code> runs end-to-end without any npm packages:</p>

<pre><code class="language-javascript"><span class="tok-comment">// bookings-service/server.mjs — minimal mTLS upstream for Docker Compose (not run in Docker on authoring machine)</span>
import https from &#39;node:https&#39;;
import fs from &#39;node:fs&#39;;

const ALLOWED_CNS = new Set([&#39;labflow-gateway&#39;]);

https.createServer({
  cert: fs.readFileSync(&#39;/run/secrets/bookings-srv.crt&#39;),
  key: fs.readFileSync(&#39;/run/secrets/bookings-srv.key&#39;),
  ca: fs.readFileSync(&#39;/run/secrets/internal-ca.crt&#39;),
  requestCert: true,
  rejectUnauthorized: true,
}, (req, res) =&gt; {
  const cn = req.socket.getPeerCertificate()?.subject?.CN || &#39;unknown&#39;;
  if (!req.socket.authorized || !ALLOWED_CNS.has(cn)) {
    res.writeHead(403, { &#39;content-type&#39;: &#39;application/json&#39; });
    return res.end(JSON.stringify({ error: &#39;caller_not_allowed&#39;, callerCN: cn }));
  }
  res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39; });
  res.end(JSON.stringify({
    service: &#39;bookings-service&#39;,
    callerCN: cn,
    consumer: req.headers[&#39;x-consumer-username&#39;] || null,
    groups: req.headers[&#39;x-consumer-groups&#39;] || null,
  }));
}).listen(8443, &#39;0.0.0.0&#39;);</code></pre>

<pre><code class="language-text"># bookings-service/Dockerfile
FROM node:22-alpine
WORKDIR /app
COPY server.mjs .
EXPOSE 8443
CMD [&quot;node&quot;, &quot;server.mjs&quot;]</code></pre>

<p>Now insert <code>certs/internal-ca.crt</code>, <code>certs/labflow-gw.crt</code>, and <code>certs/labflow-gw.key</code> into the DB-less <code>kong.yml</code> (<code>_format_version: &quot;3.0&quot;</code>) below — <strong>replace all three lines (<code>-----BEGIN ...-----</code>, <code>&lt;PASTE_...&gt;</code>, and <code>-----END ...-----</code>) with the full contents of each PEM file, indenting every line by exactly 6 spaces under <code>cert: |</code> / <code>key: |</code></strong> (do not paste a full PEM file between the existing <code>BEGIN</code>/<code>END</code> lines, or the duplicated headers will prevent Kong from loading the config; in real projects, keep private keys out of Git and inject them via CI/CD secrets or a vault):</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS DB-less: ACL + IP Restriction + Upstream mTLS (not run on authoring machine)</span>
_format_version: &quot;3.0&quot;

ca_certificates:
  - id: 11111111-1111-4111-8111-111111111111
    cert: |
      &lt;PASTE_LABFLOW_INTERNAL_CA_PEM&gt;

certificates:
  - id: 22222222-2222-4222-8222-222222222222
    cert: |
      &lt;PASTE_LABFLOW_GATEWAY_CLIENT_CERT_PEM&gt;
    key: |
      &lt;PASTE_LABFLOW_GATEWAY_CLIENT_KEY_PEM&gt;

consumers:
  - username: iot-sensor-hub
    keyauth_credentials:
      - key: lf_live_iot_01
    acls:
      - group: lab-iot
  - username: student-mobile
    keyauth_credentials:
      - key: lf_live_stu_01
    acls:
      - group: student-app
  - username: lab-admin-portal
    keyauth_credentials:
      - key: lf_live_ops_01
    acls:
      - group: internal-ops
      - group: student-app

services:
  - name: bookings-service
    url: https://bookings-service:8443
    tls_verify: true
    ca_certificates:
      - 11111111-1111-4111-8111-111111111111
    client_certificate: 22222222-2222-4222-8222-222222222222
    routes:
      - name: bookings-create
        paths: [&quot;/api/bookings&quot;]
        methods: [&quot;POST&quot;]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: [&quot;apikey&quot;]
              key_in_query: false
              hide_credentials: true
          - name: acl
            config:
              allow: [&quot;student-app&quot;, &quot;internal-ops&quot;]
              hide_groups_header: false

      - name: admin-lockdown
        paths: [&quot;/api/admin/lockdown&quot;]
        methods: [&quot;POST&quot;]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: [&quot;apikey&quot;]
              key_in_query: false
              hide_credentials: true
          - name: acl
            config:
              allow: [&quot;internal-ops&quot;]
          - name: ip-restriction
            config:
              allow: [&quot;10.20.0.0/16&quot;]</code></pre>

<p>When you run <code>docker compose up -d --build</code> on your laptop and execute the following <code>curl</code> tests, here is what you will observe:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) IoT key calls POST /api/bookings -&gt; expect HTTP 403 (blocked by acl: not in student-app/internal-ops)</span>
curl -i -X POST http://127.0.0.1:8000/api/bookings -H &quot;apikey: lf_live_iot_01&quot;

<span class="tok-comment"># 2) Student key calls POST /api/bookings -&gt; expect HTTP 200 (passes key-auth + acl + mTLS to bookings-service:8443)</span>
curl -i -X POST http://127.0.0.1:8000/api/bookings -H &quot;apikey: lf_live_stu_01&quot;

<span class="tok-comment"># 3) Admin key from your host (seen by Kong as the Docker bridge IP, outside 10.20.0.0/16) spoofing X-Forwarded-For -&gt; expect HTTP 403 (blocked by ip-restriction)</span>
curl -i -X POST http://127.0.0.1:8000/api/admin/lockdown -H &quot;apikey: lf_live_ops_01&quot; -H &quot;X-Forwarded-For: 10.20.1.50&quot;

<span class="tok-comment"># 4) Inspect Kong Admin API safely inside Kong&#39;s loopback via a temporary curl container (official kong:3.9 removes curl; no host port 8001 exposed)</span>
docker run --rm --network container:$(docker compose ps -q kong) curlimages/curl -s http://127.0.0.1:8001/status</code></pre>

<p>Expected behavior on your local Docker run: request (1) returns <code>403 Forbidden</code> with Kong&#39;s message <code>You cannot consume this service</code>; request (2) succeeds with <code>200 OK</code> over encrypted mTLS to <code>bookings-service:8443</code> (which receives <code>X-Consumer-Username: student-mobile</code> and <code>X-Consumer-Groups: student-app</code> while the raw <code>apikey</code> is stripped); request (3) returns <code>403 Forbidden</code> (<code>Your IP address is not allowed</code>) because your laptop&#39;s Docker host bridge IP is not in <code>KONG_TRUSTED_IPS</code>, proving the forged <code>X-Forwarded-For</code> header is ignored!</p>

<h3>The attacker&#39;s view, real-world incidents, and what happens when you tighten too blindly</h3>
<p>In the <strong>OWASP API Security Top 10 (2023)</strong>, two categories hit this lesson directly: <strong>API5:2023 Broken Function Level Authorization (BFLA)</strong> — where a valid low-privilege account discovers and invokes an administrative or partner endpoint — and <strong>API8:2023 Security Misconfiguration</strong> — where internal services stay reachable on public ports, <code>trusted_ips</code> is opened to <code>0.0.0.0/0</code>, or TLS verification is left off. Attackers systematically scan cloud IP ranges and Docker VPS hosts for forgotten ports like <code>3000</code>, <code>8080</code>, <code>8081</code>, and <code>8001</code>; the instant they find an unprotected backend port behind a gateway, every plugin you configured in Kong becomes completely useless.</p>

<div class="callout danger"><p><strong>Real-world incident — Meta/Facebook global outage (October 4, 2021):</strong> According to Meta&#39;s official engineering postmortem, a routine network maintenance command unintentionally severed connections between their data-center backbone network, an internal audit tool had a bug that failed to stop the command, and their authoritative DNS servers automatically withdrew BGP route advertisements — locking even Meta&#39;s own engineers out of remote internal tools for hours. <strong>Lesson for ACL, IP restriction, and mTLS:</strong> strict network/gateway access rules are double-edged swords. One typo in an <code>ip-restriction</code> CIDR list, or pushing a broken mTLS CA bundle globally without staging checks, can lock out your entire app and even your own ops team&#39;s monitoring and recovery scripts! Always test gateway changes on staging, keep an out-of-band break-glass access path, and roll out certificate updates gradually.</p></div>

<p>The same discipline showed up on a smaller scale on <code>cuongthai.com</code>: on <strong>18/08/2026</strong>, building with the wrong Alpine/glibc Dockerfile produced a green build that still crashed into a ~7-minute <code>502</code> API outage — teaching the rule that <em>"a green build or valid YAML syntax does not prove the live request path works."</em> Whenever you add an <code>acl</code>, <code>ip-restriction</code>, or upstream mTLS certificate, pair it with automated smoke tests verifying <strong>both</strong> positive paths (legitimate consumer + valid mTLS gets <code>200</code>) and negative paths (wrong group, spoofed IP, and direct bypass without client cert get <code>403</code> / TLS rejection).</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Default-deny ACL allowlists</div><div class="lz-nsub">Every sensitive route uses <code>acl.allow</code> (never <code>deny</code>), paired with an explicit auth plugin.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Exact trusted_ips for edge proxies</div><div class="lz-nsub">List only real CDN/LB CIDRs in <code>KONG_TRUSTED_IPS</code> + <code>KONG_REAL_IP_RECURSIVE=on</code>; never use <code>0.0.0.0/0</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Separate Internal CAs per environment + CN allowlist</div><div class="lz-nsub">Dev, staging, and prod each have their own Internal CA; upstreams verify both TLS trust chain and caller <code>CN</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Zero public backend ports + private Admin API</div><div class="lz-nsub">No <code>ports:</code> on backend containers, private Security Groups, and Kong Admin API kept on container loopback <code>127.0.0.1:8001</code> with no host port mapping (inspect via a temporary <code>curlimages/curl</code> container with <code>--network container:...</code>).</div></div></div>
</div>

<h3>How engineering teams run this in production</h3>
<ul>
  <li><strong>Declarative config in Git with PR review:</strong> ACL group mappings, route <code>acl</code> allowlists, and <code>ip-restriction</code> CIDRs live in Git (synced via <code>deck</code> in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>) — never edited ad-hoc via curl against production Admin API. Every CIDR or ACL change requires peer review and runs on staging first.</li>
  <li><strong>Automated short-lived certificates (never manual yearly spreadsheets):</strong> Teams do not manually run <code>openssl</code> once a year and pray nobody forgets to renew before expiry. Instead, internal certificates are issued and rotated automatically by a Private PKI tool (such as HashiCorp Vault PKI, AWS Private CA, or <code>cert-manager</code> on Kubernetes — covered in <a href="/courses/kubernetes">Kubernetes</a>) with short lifetimes (days or weeks) and Prometheus alerts firing weeks before expiry.</li>
  <li><strong>Keep private keys out of Git:</strong> Notice our <code>kong.yml</code> example above had placeholders for PEM keys — in production, keys are mounted from a secret manager or runtime vault, never committed in plaintext to a repository.</li>
  <li><strong>Monitor <code>403</code> spikes and TLS handshake errors by route:</strong> A sudden jump in <code>403</code> from <code>ip-restriction</code> often means your ISP or partner rotated their egress IP; a jump in <code>502</code> with upstream TLS errors signals a mismatched or expired mTLS certificate (you will wire up these metrics and alerts in Chapter 5).</li>
  <li><strong>Know when to upgrade to a Service Mesh:</strong> Upstream mTLS from Kong protects the <em>north-south</em> hop (Gateway → Service). When you have dozens of microservices calling <em>each other</em> east-west (<code>bookings-service</code> → <code>notifications-service</code> → <code>billing-service</code>), managing per-service mTLS certs by hand gets painful — that is the exact point where teams introduce a <strong>Service Mesh</strong> like Istio or Linkerd (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">Lesson 0.1</a>).</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "My gateway already checks API keys and JWTs. Why do I still need an ACL plugin?"</strong>
    <ul>
      <li><em>Sample answer:</em> API key and JWT checks perform <strong>Authentication</strong> (proving who the caller is — <code>401</code> on failure), while ACL performs <strong>coarse-grained Authorization</strong> (proving which ACL group may call a specific route — <code>403</code> on failure). For example, an IoT sensor key is valid for <code>GET /api/rooms</code>, but ACL blocks it from calling <code>POST /api/admin/lockdown</code> before the request ever hits backend services.</li>
      <li><em>Follow-up "why":</em> "Then can I remove authorization checks inside my Spring Boot / Node.js controllers?" — <em>No!</em> Gateway ACL only knows route and ACL group; it does not know database ownership (and keeping role checks in the service also protects against BFLA if gateway config drifts or is bypassed). The backend must still enforce object-level checks (BOLA) so student A cannot modify student B&#39;s booking.</li>
      <li><em>Common mistake:</em> Treating <code>401</code> and <code>403</code> as interchangeable, or thinking gateway ACL replaces BOLA checks inside microservices.</li>
    </ul>
  </li>
  <li><strong>[1–2 years] "Our admin route has <code>ip-restriction</code> allowing only office VPN <code>10.20.0.0/16</code>, yet a pentester bypassed it from the public Internet. How did they do it, and how do you fix it?"</strong>
    <ul>
      <li><em>Sample answer:</em> Almost certainly the gateway sat behind a CDN/LB and was misconfigured to trust the leftmost IP in <code>X-Forwarded-For</code> (such as <code>KONG_TRUSTED_IPS=0.0.0.0/0</code>). The pentester sent <code>X-Forwarded-For: 10.20.1.50</code>, and the gateway read their forged value instead of the real client IP appended by the edge proxy. The fix is to set <code>KONG_TRUSTED_IPS</code> strictly to the CDN/LB&#39;s real CIDRs with <code>KONG_REAL_IP_RECURSIVE=on</code> so the gateway walks <code>X-Forwarded-For</code> right-to-left and stops at the first untrusted IP (and block direct non-CDN access to the origin via firewall/Security Group).</li>
      <li><em>Follow-up "why":</em> "Why is IP restriction alone a bad choice for protecting a mobile app&#39;s user API?" — Mobile users sit behind dynamic IPs and carrier-grade NAT (CGNAT); IPs change constantly and are shared by hundreds of users.</li>
      <li><em>Common mistake:</em> Saying "just strip <code>X-Forwarded-For</code> at the gateway" (which breaks real IP detection completely because then every client looks like the Load Balancer&#39;s IP!).</li>
    </ul>
  </li>
  <li><strong>[2–3 years] "How do you prevent an attacker — or a compromised internal service — from bypassing the API Gateway and forging <code>X-User-Id: admin</code> directly against your backend?"</strong>
    <ul>
      <li><em>Sample answer:</em> Combine three layers (Defense in Depth): (1) Network isolation so backends have no public ports and sit on an internal network / private Security Group; (2) <strong>mTLS from the gateway to upstreams</strong> signed by a private Internal CA so the backend rejects plain HTTP and any caller without a valid client certificate at the TLS handshake; (3) Caller identity verification (<code>peerCert.subject.CN</code> or SAN allowlist) so even another compromised internal container holding a cert from the same Internal CA cannot impersonate the gateway.</li>
      <li><em>Follow-up "why":</em> "Why isn&#39;t a static shared secret header like <code>X-Gateway-Secret</code> as strong as mTLS?" — A shared secret is transmitted on every request (risk of leaking into logs, crash dumps, or proxy traces) and gives no transport encryption or asymmetric proof of possession; mTLS never sends the private key over the wire and integrates cleanly with short-lived certificate rotation.</li>
      <li><em>Common mistake:</em> Checking only <code>req.socket.authorized === true</code> without checking the client certificate&#39;s <code>CN</code>/SAN, leaving lateral movement wide open whenever multiple services share one Internal CA.</li>
    </ul>
  </li>
  <li><strong>[3+ years / System Design] "If you enable mTLS between Kong and 15 backend services, how do you rotate certificates and the Internal CA without downtime — and when should you switch to a Service Mesh?"</strong>
    <ul>
      <li><em>Sample answer:</em> Never pin a single leaf cert on upstreams; trust the Internal CA + caller identity (CN/SAN). To rotate the gateway&#39;s leaf cert, mint <code>gw-v2</code> from the same Internal CA and hot-reload/roll Kong nodes — zero downtime. To rotate the Internal CA itself, use a 3-step overlap: (a) deploy a trust bundle containing <code>CA_old + CA_new</code> to all upstreams and Kong; (b) reissue and roll out leaf certs signed by <code>CA_new</code>; (c) remove <code>CA_old</code> once metrics confirm zero traffic on old certs. While Kong upstream mTLS covers north-south traffic cleanly, once east-west service-to-service traffic grows large, a Service Mesh (Istio/Linkerd) automates sidecar mTLS and short-lived SPIFFE identities across every service pair.</li>
      <li><em>Follow-up "why":</em> "What is the blast radius if an automated rotation pushes a bad CA bundle?" — Immediate cluster-wide <code>502</code> errors; prevent this with staging canary validation, separate dev/prod CAs, and automated rollback on TLS handshake error spikes.</li>
      <li><em>Common mistake:</em> Suggesting "just restart all 15 services and Kong at midnight with the new CA at the same time" — that guarantees downtime during the switchover window.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/api-gateway-2-4-acl-mtls/01-acl-and-ip-restriction-gateway.mjs</code> and inspect Phase 1 and Phase 2 output. Then add a 4th Consumer to <code>KEY_TO_CONSUMER</code> named <code>partner-univ-portal</code> (key <code>lf_live_partner_01</code>, group <code>[&#39;partner-readonly&#39;]</code>) and add <code>&#39;partner-readonly&#39;</code> ONLY to the <code>rooms-read</code> route&#39;s <code>aclAllow</code>. Add two requests in <code>main()</code> verifying <code>GET /api/rooms</code> returns <code>200</code> while <code>POST /api/bookings</code> returns <code>403</code> with <code>blockedBy=acl</code>.</li>
  <li>In <code>01-acl-and-ip-restriction-gateway.mjs</code>, add a second CIDR <code>&#39;10.30.0.0/24&#39;</code> to the <code>admin-lockdown</code> route&#39;s <code>ipAllow</code> and test a request from <code>10.30.0.9</code> (must return <code>200</code>) and <code>10.30.1.9</code> (must return <code>403</code> — outside <code>/24</code>!).</li>
  <li>Run <code>node chay/api-gateway-2-4-acl-mtls/02-mtls-upstream-and-bypass-defense.mjs</code> and observe all three phases. Then add a 5th test in Phase 2 where an attacker calls <code>bookings-service</code> over <strong>plain HTTP</strong> (<code>http://127.0.0.1:21444/bookings</code>) against the mTLS port and confirm the connection is rejected cleanly with <code>0</code> extra application handler hits.</li>
  <li><em>(Optional if Docker is installed on your laptop)</em> Run the <code>openssl</code> commands in this lesson to generate <code>./certs/</code> (making sure <code>bookings-srv.crt</code> has SAN <code>DNS:bookings-service</code> and <code>labflow-gw.crt</code> has <code>clientAuth</code>), save the minimal <code>./bookings-service/server.mjs</code> + <code>Dockerfile</code>, <code>docker-compose.yml</code>, and <code>kong.yml</code> (replacing each 3-line <code>BEGIN</code>/placeholder/<code>END</code> block with the full PEM file indented 6 spaces under <code>cert: |</code> / <code>key: |</code>), run <code>docker compose up -d --build</code>, and execute the four <code>curl</code> / <code>docker run --network container:...</code> checks above to observe real Kong 3.9 OSS enforcing <code>acl</code>, <code>ip-restriction</code>, upstream mTLS, and container-loopback Admin API.</li>
</ol>
<p><strong>Done when:</strong> Your modified <code>01-acl-and-ip-restriction-gateway.mjs</code> prints <code>HTTP 200</code> for <code>partner-univ-portal</code> on <code>GET /api/rooms</code>, <code>HTTP 403</code> on <code>POST /api/bookings</code>, <code>HTTP 200</code> for <code>10.30.0.9</code>, and <code>HTTP 403</code> for <code>10.30.1.9</code>; and your modified <code>02-mtls-upstream-and-bypass-defense.mjs</code> prints <code>rotated=true</code> in Phase 3 plus <code>appHandlerHitsAdded=0</code> for plain HTTP against port <code>21444</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ACL groups (Access Control List)</span><span class="v">Coarse-grained route authorization tags attached to Consumers via <code>consumers[].acls[].group</code> for Kong&#39;s <code>acl</code> plugin (distinct from Kong&#39;s separate <code>consumer_groups</code> entity).</span></div>
  <div class="kv"><span class="k">CIDR (Classless Inter-Domain Routing)</span><span class="v">Compact notation for an IP address range such as <code>10.20.0.0/16</code>, used by <code>ip-restriction</code> and <code>trusted_ips</code>.</span></div>
  <div class="kv"><span class="k">trusted_ips</span><span class="v">Explicit list of upstream proxy/CDN CIDRs that Kong trusts when reading <code>X-Forwarded-For</code> from right to left; never set to <code>0.0.0.0/0</code>.</span></div>
  <div class="kv"><span class="k">Zero Trust</span><span class="v">Security model that never trusts traffic merely because it came from an internal network — every hop must authenticate and authorize explicitly.</span></div>
  <div class="kv"><span class="k">mTLS (Mutual TLS)</span><span class="v">Two-way TLS handshake in which both server and client present X.509 certificates signed by a trusted CA, proving both identities cryptographically.</span></div>
  <div class="kv"><span class="k">Internal Private CA</span><span class="v">A private Certificate Authority owned by your organization to issue and verify certificates for internal gateway-to-service mTLS; isolated per environment.</span></div>
  <div class="kv"><span class="k">Defense in Depth</span><span class="v">Layering independent protections (network isolation + mTLS + caller CN &amp; BOLA checks) so a failure in one layer never exposes the whole system.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>AuthN is not AuthZ:</strong> <code>key-auth</code>/<code>jwt</code> proves who is calling (<code>401</code>), while Kong&#39;s <code>acl</code> plugin checks whether that Consumer&#39;s ACL group (<code>consumers[].acls[].group</code>, distinct from Kong&#39;s <code>consumer_groups</code> entity) is allowed on the route (<code>403</code>) — always prefer default-deny <code>allow</code> lists over <code>deny</code> lists.</li>
  <li><strong>Keep the authorization boundary clear:</strong> Gateway ACL handles coarse-grained group-to-route access; Node.js and Spring Boot should still keep role checks as a second line of defense against BFLA and must enforce object ownership (BOLA).</li>
  <li><strong>IP restriction is only as trustworthy as <code>trusted_ips</code>:</strong> Behind Cloudflare or a Load Balancer, always configure exact proxy CIDRs with <code>real_ip_recursive=on</code> so the gateway walks <code>X-Forwarded-For</code> right-to-left — never trust <code>0.0.0.0/0</code>.</li>
  <li><strong>Know Kong 3.9 OSS&#39;s mTLS boundary:</strong> Client → Kong mTLS (<code>mtls-auth</code>) is paid Enterprise only, while <strong>Kong → Upstream mTLS</strong> (<code>tls_verify: true</code>, <code>ca_certificates</code>, <code>client_certificate</code>) works natively in free <code>kong:3.9</code> OSS.</li>
  <li><strong>Verify caller <code>CN</code>/SAN, not just the CA:</strong> Checking only <code>authorized === true</code> lets any compromised sibling service holding a cert from the same Internal CA impersonate the gateway; allowlist <code>CN=labflow-gateway</code> on every upstream.</li>
  <li><strong>Never rely on one lock:</strong> Combine private internal networks (zero public backend <code>ports:</code>, Admin API kept on container loopback <code>127.0.0.1:8001</code> with no host port mapping, inspected via a temporary <code>curlimages/curl</code> container with <code>--network container:...</code>) + upstream mTLS + application CN/role/BOLA checks, and isolate dev vs. prod with separate Internal CAs.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Documentation</span><span class="lc-sub">Official reference for Kong Gateway plugins (including ACL and IP Restriction), Service TLS settings, and OSS vs. Enterprise feature boundaries.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Configuration Reference</span><span class="lc-sub">Exact definitions for <code>trusted_ips</code>, <code>real_ip_header</code>, <code>real_ip_recursive</code>, and Admin API listen addresses.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong DB-less &amp; Declarative Configuration</span><span class="lc-sub">How to declare <code>consumers</code>, <code>acls</code>, <code>certificates</code>, and <code>ca_certificates</code> cleanly in <code>kong.yml</code> (<code>_format_version: &quot;3.0&quot;</code>).</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Authoritative catalog including API5:2023 (Broken Function Level Authorization) and API8:2023 (Security Misconfiguration).</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">More Details About the October 4 Outage — Meta Engineering</span><span class="lc-sub">Official postmortem illustrating how a faulty network/access change can sever remote management and why staged validation matters.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.4 · Xác thực và phân quyền ở tầng gateway</span>
<h2>Khoá luôn các cánh cửa bên trong: nhóm ACL, giới hạn IP và mTLS xuống service</h2>
<p class="lead">Qua các bài <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">2.1</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">2.2</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-3-oauth2-oidc">2.3</a>, API Gateway của bạn đã biết kiểm <em>ai</em> đang gõ cửa bằng API key, JWT và OAuth2/OIDC. Nhưng hệ thống vẫn còn ba khe hở chết người: một API key cảm biến IoT hợp lệ lại gọi được route quản trị, một quản trị viên gọi lệnh khoá hệ thống từ Wi-Fi quán cà phê, hoặc kẻ xấu đi vòng bỏ qua gateway rồi gọi thẳng vào backend qua HTTP thường. Bài này đóng kín cả ba khe hở bằng <strong>nhóm ACL (Access Control List — danh sách kiểm soát truy cập)</strong>, <strong>giới hạn IP chống giả mạo header sau proxy</strong>, <strong>Zero Trust (không tin mặc định) với mTLS (Mutual TLS — TLS xác thực hai chiều) từ gateway xuống service</strong> và <strong>cách ly mạng ba lớp</strong> để service phía sau không bao giờ mở mặt ra Internet.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/authentication/learn?lessonSlug=auth-9-1-phan-quyen-la-gi">Authentication 9.1–9.2 (Phân quyền &amp; RBAC)</a>, <a href="/courses/api-design/learn?lessonSlug=api-6-2-phan-quyen">API Design 6.2 (Phân quyền theo đối tượng BOLA)</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-1-tls-la-gi">Networking 6.1–6.3 (Bắt tay TLS 1.3 &amp; chuỗi CA)</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Log 13.3</a> cùng <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-5-proxy-header">Networking 7.5 (<code>X-Forwarded-For</code> sau proxy)</a>, và <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.1–8.2</a> / <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">Linux 9.5</a> / <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-3-security-group">AWS 3.3 (mạng container, công bố cổng và tường lửa)</a>: bạn đã nắm nền tảng RBAC, HTTPS/TLS một chiều, header IP qua proxy và luật tường lửa. Bài này không giảng lại những phần nền đó — mà đi thẳng vào <strong>cách áp nhóm ACL và giới hạn IP theo <code>trusted_ips</code> trong Kong 3.9 OSS, chứng minh danh tính gateway với Node.js/Spring Boot bằng mTLS thật ở TLS 1.3, và khoá mọi đường vòng phía sau gateway</strong>.</p></div>

<h3>Nhóm ACL ở cổng vào — vì sao kiểm tra thẻ xong vẫn phải chặn theo nhóm?</h3>
<p>Quay lại hình ảnh toà nhà văn phòng nhiều công ty quen thuộc. Giả sử hộp cảm biến nhiệt độ IoT ở phòng 301 đang cầm một thẻ ra vào hoàn toàn hợp lệ (<code>lf_live_iot_01</code>) từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Bài 2.1</a>. Lễ tân quét thẻ: thẻ thật, chưa hết hạn. Thế nhưng điều đó có nghĩa là hộp cảm biến đó được phép bước vào phòng ban quản lý để bấm nút khoá khẩn cấp cả toà nhà không? Chắc chắn là không! Kiểm tra <em>bạn là ai</em> là <strong>Authentication (Xác thực)</strong> — sai thì trả <code>401 Unauthorized</code>. Quyết định <em>bạn được phép vào phòng nào</em> là <strong>Authorization (Phân quyền)</strong> — sai thì trả <code>403 Forbidden</code>.</p>

<p>Ở tầng API Gateway, phân quyền mức thô được làm bằng plugin <strong><code>acl</code> (Access Control List — danh sách kiểm soát truy cập)</strong> dựa trên <strong>nhóm ACL</strong> (khai báo tại <code>consumers[].acls[].group</code>). <em>Lưu ý thuật ngữ Kong để khỏi lẫn khi đọc tài liệu:</em> Kong còn có một thực thể riêng tên <strong>Consumer Groups</strong> (<code>consumer_groups</code>, dùng để gán chung cấu hình plugin như rate-limiting theo gói), <em>khác hoàn toàn</em> với các <strong>nhóm ACL</strong> của plugin <code>acl</code> (<code>consumers[].acls[].group</code>) — nên xuyên suốt bài này ta gọi thống nhất là <strong>nhóm ACL</strong>. Thay vì liệt kê thủ công 50 cái tên consumer lên từng route (dễ sót và rối tung mỗi khi thêm khách mới), bạn gán mỗi Consumer vào một hoặc nhiều nhóm ACL — ví dụ trong dự án xuyên suốt <strong>LabFlow</strong>: <code>lab-iot</code> (các hộp cảm biến), <code>student-app</code> (app web/di động sinh viên), <code>partner-readonly</code> (cổng đối tác trường đại học chỉ đọc), và <code>internal-ops</code> (quản trị viên phòng lab). Từng route sau đó chỉ cần khai báo cho phép nhóm ACL nào (<code>allow</code>) hoặc cấm nhóm nào (<code>deny</code>). Tháng sau thêm một đối tác mới, bạn chỉ gắn họ vào nhóm <code>partner-readonly</code> đúng một chỗ, cả 15 route mở cho nhóm đó tự động nhận ngay; hết hợp đồng thì gỡ khỏi nhóm là cắt sạch mọi route.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 — Xác thực</span><span class="lz-t">Nhận diện Consumer</span><span class="lz-d"><code>key-auth</code> hoặc <code>jwt</code> kiểm tra chứng chỉ và gắn request với một Consumer (vd <code>iot-sensor-hub</code>). Thiếu hoặc sai khoá thì dừng ngay với <code>401</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 — Tra nhóm</span><span class="lz-t">Đọc các nhóm ACL của Consumer</span><span class="lz-d">Plugin <code>acl</code> tra các nhãn nhóm gắn với Consumer đó (vd <code>lab-iot</code>) ngay trong cấu hình trên RAM của Kong.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 — Luật route</span><span class="lz-t">Đối chiếu allow / deny</span><span class="lz-d">Route <code>POST /api/bookings</code> yêu cầu <code>allow: [student-app, internal-ops]</code>. <code>lab-iot</code> không khớp ⇒ Kong trả <code>403 Forbidden</code>, <strong>0 lượt</strong> chạm tới Spring Boot.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 — Chuyển tiếp</span><span class="lz-t">Gửi kèm X-Consumer-Groups</span><span class="lz-d">Nếu khớp, Kong chuyển request xuống upstream (service phía sau) kèm header <code>X-Consumer-Groups</code> (trừ khi bật <code>hide_groups_header: true</code>).</span></div>
</div>

<p><strong>Ranh giới giữa ACL ở Gateway và RBAC/BOLA ở Backend:</strong> Đừng cố nhét mọi luật nghiệp vụ lên gateway! Gateway không nối vào bảng <code>bookings</code> trong PostgreSQL để biết sinh viên <code>sv_khanh</code> có phải chủ đơn đặt lịch <code>#9042</code> hay không. Hãy giữ ranh giới thật sạch:</p>

<table>
  <thead>
    <tr><th>Câu hỏi phân quyền</th><th>Chặn ở API Gateway (<code>acl</code>)</th><th>Chặn trong Node.js / Spring Boot</th></tr>
  </thead>
  <tbody>
    <tr><td>Khoá của cảm biến IoT có được gọi <code>POST /api/bookings</code> hay <code>/api/admin/*</code> không?</td><td><strong>Có — chặn ngay ở cửa (<code>403</code>)</strong> trước khi tốn CPU và kết nối CSDL của backend.</td><td><strong>Vẫn nên kiểm vai trò ở service:</strong> chốt thứ hai chống BFLA khi cấu hình gateway sai hoặc bị đi vòng.</td></tr>
    <tr><td>Đối tác gói miễn phí có được gọi service <code>/api/analytics</code> của gói trả phí không?</td><td><strong>Có — nhóm ACL <code>plan-pro</code></strong> tách gói API rất gọn.</td><td>Service chỉ lo tính toán thống kê.</td></tr>
    <tr><td>Sinh viên A có được xoá đơn đặt phòng của sinh viên B ở <code>DELETE /api/bookings/9042</code> không?</td><td><strong>Không</strong> — gateway không giữ dữ liệu đơn đặt phòng (lỗi <strong>BOLA — Broken Object Level Authorization</strong>, truy cập trái phép đối tượng người khác).</td><td><strong>Có — bắt buộc</strong> kiểm <code>booking.ownerId === req.userId</code> (<a href="/courses/api-design/learn?lessonSlug=api-6-2-phan-quyen">API Design 6.2</a>).</td></tr>
  </tbody>
</table>

<p><strong>Ba quy tắc cụ thể của plugin <code>acl</code> trên <code>kong:3.9</code> OSS:</strong></p>
<ul>
  <li><strong>Bắt buộc đi kèm một plugin xác thực:</strong> <code>acl</code> chỉ hoạt động sau khi một plugin xác thực (<code>key-auth</code>, <code>jwt</code>, <code>basic-auth</code>…) đã xác định được Consumer. Nếu bạn gắn <code>acl</code> lên route không có plugin xác thực, mọi request bị từ chối <code>401 Unauthorized</code> vì chưa ai được xác thực (request chưa gắn Consumer, nhóm ACL hay credential nào).</li>
  <li><strong><code>allow</code> và <code>deny</code> loại trừ nhau:</strong> Trên cùng một plugin <code>acl</code>, bạn chỉ được cấu hình <em>hoặc</em> <code>allow</code> (danh sách cho phép — khuyên dùng) <em>hoặc</em> <code>deny</code> (danh sách cấm) — tuyệt đối không đặt cả hai cùng lúc. Trên production, hãy luôn ưu tiên <code>allow</code> để nhóm mới tạo sau này không bao giờ vô tình lọt qua route nhạy cảm.</li>
  <li><strong><code>hide_groups_header</code>:</strong> Mặc định trường này là <code>false</code>, nên Kong gửi thêm header <code>X-Consumer-Groups</code> xuống upstream. Bật <code>true</code> nếu service phía sau không cần biết tên nhóm (hoặc khi upstream là dịch vụ bên ngoài không nên thấy cấu trúc nhóm nội bộ của bạn).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>deny</code> thay vì <code>allow</code> trên route quản trị.</strong> Giả sử hôm nay LabFlow chỉ có hai nhóm: <code>student-app</code> và <code>internal-ops</code>. Một bạn bảo vệ <code>/api/admin/lockdown</code> bằng <code>deny: [student-app]</code>. Ba tháng sau, thành viên khác trong nhóm đồ án thêm nhóm <code>lab-iot</code> cho các cảm biến phòng học — vì <code>lab-iot</code> không nằm trong danh sách <code>deny</code>, mọi hộp cảm biến bỗng nhiên gọi được lệnh khoá hệ thống quản trị! Với route nhạy cảm, luôn dùng danh sách trắng tường minh <code>allow: [internal-ops]</code> (mặc định từ chối mọi thứ không có tên).</p></div>

<h3>Giới hạn IP (<code>ip-restriction</code>) và cái bẫy <code>X-Forwarded-For</code> sau CDN / Load Balancer</h3>
<p>Giả sử khoá API của quản trị viên (<code>lf_live_ops_01</code>) vô tình bị lộ lên GitHub hoặc bị lấy trộm trên máy cá nhân. Nếu chỉ có <code>key-auth</code> và <code>acl</code>, kẻ trộm ngồi ở bất kỳ quán cà phê nào cũng gọi được <code>POST /api/admin/lockdown</code>. Gắn thêm plugin <strong><code>ip-restriction</code> (giới hạn địa chỉ IP)</strong> của <code>kong:3.9</code> OSS tạo ra lớp khoá thứ hai: kể cả cầm đúng khoá quản trị và thuộc đúng nhóm <code>internal-ops</code>, request vẫn bị chặn <code>403 Forbidden</code> nếu không đến từ IP hoặc dải <strong>CIDR (Classless Inter-Domain Routing — ký hiệu rút gọn một dải địa chỉ IP</strong>, ví dụ <code>10.20.0.0/16</code> đại diện toàn bộ 65.536 địa chỉ từ <code>10.20.0.0</code> đến <code>10.20.255.255</code>) nằm trong danh sách cho phép.</p>

<p>Theo hình ảnh toà nhà văn phòng, giới hạn IP giống như thang máy lên phòng máy chủ chỉ mở cửa nếu bạn bước vào từ <strong>cầu nối nội bộ riêng</strong> (VPN công ty hoặc mạng nội bộ trường), tuyệt đối không mở nếu bạn đi thẳng từ cửa ngoài mặt phố.</p>

<p><strong>Khi nào giới hạn IP rất hiệu quả — và khi nào KHÔNG nên dùng:</strong></p>
<ul>
  <li><strong>Rất hợp:</strong> Route quản trị/vận hành nội bộ (chỉ mở cho dải IP VPN văn phòng hoặc máy chủ trung gian bastion), webhook đối tác B2B có dải IP xuất phát tĩnh công bố rõ, hoặc cụm IoT phòng lab đi ra qua một cổng NAT cố định.</li>
  <li><strong>Không hợp:</strong> Người dùng cuối dùng mạng 4G/5G (nhà mạng dùng CGNAT gom hàng trăm điện thoại chung một IP công khai và đổi IP liên tục) hoặc sinh viên di chuyển giữa Wi-Fi nhà trọ và trường học. Chặn một IP trên mạng di động có thể vô tình khoá cả ký túc xá! (Lưu lượng khách công khai hãy chặn bằng rate limiting và chống bot ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Bài 3.4</a> và sẽ học kỹ ở <a href="/courses/ddos-protection">DDoS Protection</a>.)</li>
</ul>

<p><strong>Cái bẫy số 1 trên production: đọc nhầm IP khi đứng sau Cloudflare, Nginx hoặc Load Balancer (bộ cân bằng tải).</strong> Khi Kong đứng sau CDN hoặc Load Balancer, kết nối TCP trực tiếp chạm vào Kong lúc nào cũng mang IP của proxy phía trước, không phải IP máy khách. IP thật của khách được gửi qua header HTTP như <code>X-Forwarded-For</code> (hoặc <code>CF-Connecting-IP</code> từ Cloudflare). Như bạn đã biết ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Log 13.3</a>, kẻ tấn công có thể tự gõ <em>bất kỳ</em> chuỗi IP nào vào <code>X-Forwarded-For</code> ngay từ máy của hắn trước khi gói tin đi qua CDN!</p>

<p>Trong Kong 3.9 OSS, ba tham số cấu hình toàn cục quyết định cách <code>ip-restriction</code> lấy ra IP thật của khách: <code>trusted_ips</code> (biến môi trường <code>KONG_TRUSTED_IPS</code> — danh sách IP proxy mà Kong tin tưởng), <code>real_ip_header</code> (<code>KONG_REAL_IP_HEADER</code>, mặc định <code>X-Real-IP</code>), và <code>real_ip_recursive</code> (<code>KONG_REAL_IP_RECURSIVE</code>, mặc định <code>off</code>). Khi bạn đặt <code>KONG_TRUSTED_IPS</code> đúng bằng dải CIDR của CDN/Load Balancer và bật <code>KONG_REAL_IP_HEADER=X-Forwarded-For</code> cùng <code>KONG_REAL_IP_RECURSIVE=on</code>, Kong bóc tách địa chỉ IP nghiêm ngặt từ <strong>phải sang trái</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 — Kiểm TCP peer</span><span class="lz-t">IP socket có nằm trong trusted_ips?</span><span class="lz-d">Nếu đầu nối TCP KHÔNG nằm trong <code>trusted_ips</code> (kẻ xấu nối thẳng), Kong bỏ qua hoàn toàn <code>X-Forwarded-For</code> và lấy luôn IP của đầu nối TCP.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 — Đọc từ phải sang trái</span><span class="lz-t">Bóc dần các proxy tin cậy</span><span class="lz-d">Giả sử header là <code>10.20.1.50, 198.51.100.77</code> (kẻ xấu tự bịa <code>10.20.1.50</code>, còn Cloudflare nối IP thật <code>198.51.100.77</code> của hắn vào bên phải).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 — Dừng ở IP lạ đầu tiên</span><span class="lz-t">Bắt trúng IP thật: 198.51.100.77</span><span class="lz-d"><code>198.51.100.77</code> không thuộc <code>trusted_ips</code> nên Kong dừng lại ngay. Chuỗi giả <code>10.20.1.50</code> bên trái không bao giờ được đụng tới.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 — So dải CIDR</span><span class="lz-t">Đối chiếu với ip-restriction</span><span class="lz-d"><code>198.51.100.77</code> nằm ngoài <code>10.20.0.0/16</code> ⇒ Kong chặn ngay với <code>403 Your IP address is not allowed</code>.</span></div>
</div>

<div class="note-ct"><strong>Liên hệ thực tế với cuongthai.com:</strong> Trên <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose trên một VPS 6 GB RAM), mọi kết nối HTTP chạm tới nginx đều xuất phát từ IP biên của Cloudflare. Nếu bạn chặn IP cho đường dẫn quản trị sau Cloudflare mà quên khai báo danh sách dải IP tin cậy của Cloudflare, mọi khách đều chung một IP của Cloudflare (khoá nhầm quản trị hoặc vô tình mở cho cả thế giới); ngược lại nếu mở tin cậy <code>0.0.0.0/0</code> thì kẻ xấu chỉ cần giả mạo một dòng header là vượt qua ngay!</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt <code>KONG_TRUSTED_IPS=0.0.0.0/0,::/0</code> "cho nó chạy cái đã".</strong> Rất nhiều bài hướng dẫn cũ trên mạng bày mẹo này để khỏi phải cập nhật dải IP của proxy. Với <code>ip-restriction</code>, đây là lỗ hổng chí mạng: nói với Kong rằng <em>mọi</em> IP trên Trái Đất đều đáng tin nghĩa là Kong bóc <code>X-Forwarded-For</code> tuốt về tận phần tử ngoài cùng bên trái — chính là chuỗi IP mà kẻ tấn công tự gõ! Bất kỳ ai ngoài Internet chỉ cần chạy <code>curl -H "X-Forwarded-For: 10.20.1.50"</code> là đi xuyên qua hàng rào giới hạn IP quản trị (bạn sẽ chứng kiến tận mắt đòn vượt rào này thành công trên Vulnerable GW và bị chặn trên Safe GW ở Demo 1).</p></div>

<h3>Zero Trust bên trong và mTLS xuống service — khoá chặt "cửa sau" phía sau gateway</h3>
<p>Tới đây, cửa trước đã rất chắc: API key, JWT, OIDC, ACL và giới hạn IP đều gác ngay tại quầy lễ tân. Bây giờ hãy đặt câu hỏi "nếu… thì sao" phân biệt lập trình viên mới ra trường với kỹ sư backend vững tay: <strong>chuyện gì xảy ra ĐẰNG SAU quầy lễ tân?</strong></p>

<p>Trong mô hình cũ gọi là <strong>lâu đài và hào nước (castle-and-moat)</strong>, toàn bộ phòng thủ dồn ở bức tường ngoài. Đã lọt vào mạng nội bộ Docker hay mạng riêng VPC (Virtual Private Cloud) rồi thì <code>rooms-service</code> (Node.js) và <code>bookings-service</code> (Spring Boot) mở HTTP trần và tin sái cổ các header như <code>X-Consumer-Username: lab-admin-portal</code> hay <code>X-Consumer-Groups: internal-ops</code>. Chỉ cần kẻ xấu tìm ra <em>một</em> khe hở bên trong hào nước — một cổng firewall mở quên tắt, một lỗi SSRF (Server-Side Request Forgery — lừa máy chủ tự gửi request nội bộ) ở dịch vụ phụ, hoặc một gói npm bị nhiễm mã độc trong worker nén ảnh — hắn gọi thẳng <code>http://bookings-service:8081/bookings</code>, bỏ qua hoàn toàn Kong và tự điền header admin!</p>

<p><strong>Zero Trust (Không tin mặc định)</strong> lật ngược tư duy "ở trong mạng nội bộ thì cứ tin": <strong>không bao giờ mặc nhiên tin một request chỉ vì nó đi từ mạng LAN — mọi chặng đều phải xác minh bằng mật mã</strong> (bạn sẽ học sâu kiến trúc mạng Zero Trust ở khoá <a href="/courses/network-security">Network Security &amp; Zero Trust</a>). Ở ranh giới API Gateway, cơ chế cụ thể để chứng minh kết nối thực sự xuất phát từ chính gateway của bạn — đồng thời mã hoá toàn bộ lưu lượng nội bộ — là <strong>mTLS (Mutual TLS — TLS xác thực hai chiều)</strong> từ gateway xuống các service phía sau.</p>

<p>Trong HTTPS thông thường (TLS một chiều, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-2-bat-tay-tls">Networking 6.2</a>), chỉ có <em>máy chủ</em> xuất trình chứng chỉ cho trình duyệt kiểm tra. Còn trong <strong>mTLS giữa API Gateway và upstream service</strong>, <em>CẢ HAI BÊN</em> đều phải xuất trình chứng chỉ số X.509 do <strong>Internal Private CA (CA nội bộ — tổ chức cấp chứng chỉ riêng</strong> do chính đội bạn quản lý, trình duyệt công cộng không tin) ký phát:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 — Service chứng minh</span><span class="lz-t">Upstream gửi chứng chỉ server</span><span class="lz-d"><code>bookings-service</code> trình <code>bookings-service.crt</code>. Kong kiểm lại bằng <code>ca_certificates</code> với <code>tls_verify: true</code> (chặn máy chủ giả mạo / nghe lén trong mạng LAN).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 — Service đòi thẻ lại</span><span class="lz-t">CertificateRequest (TLS 1.3)</span><span class="lz-d">Vì <code>bookings-service</code> chạy với <code>requestCert: true</code> và <code>rejectUnauthorized: true</code>, nó buộc phía gọi phải nộp chứng chỉ client do CA nội bộ của LabFlow ký.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 — Gateway chứng minh</span><span class="lz-t">Kong trình client_certificate</span><span class="lz-d">Kong nộp <code>labflow-gateway.crt</code> (<code>CN=labflow-gateway</code>) và dùng khoá riêng (private key) ký lên phiên bắt tay — chứng minh mình nắm khoá mà không bao giờ gửi khoá qua mạng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 — Kiểm danh tính CN/SAN</span><span class="lz-t">So với danh sách CN được phép</span><span class="lz-d">Bắt tay TLS thành công mới chỉ chứng minh "người gọi thuộc cùng CA nội bộ". <code>bookings-service</code> kiểm tiếp <code>peerCert.subject.CN === &#39;labflow-gateway&#39;</code> để chặn container hàng xóm bị chiếm quyền (<code>CN=pdf-thumbnail-worker</code>) bằng <code>403</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 — Tin header an toàn</span><span class="lz-t">Đọc X-Consumer-* &amp; kiểm BOLA</span><span class="lz-d">Lúc này <code>bookings-service</code> mới tin <code>X-Consumer-Username</code> / <code>X-User-Id</code> do Kong gửi và kiểm quyền sở hữu đối tượng (BOLA).</span></div>
</div>

<p><strong>Sự thật minh bạch trên <code>kong:3.9</code> OSS — đừng nhầm hai chiều của mTLS!</strong> Giống như OAuth2/OIDC ở Bài 2.3, tài liệu Kong trộn cả bản mã nguồn mở và bản trả phí. Bạn cần phân biệt rạch ròi hai chiều sau:</p>

<table>
  <thead>
    <tr><th>Chiều mTLS</th><th>Mục đích</th><th>Có trong <code>kong:3.9</code> OSS không?</th><th>Cách cấu hình</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Client → Kong (mTLS đầu vào)</strong></td><td>Xác thực khách B2B hoặc thiết bị IoT bằng chứng chỉ client rồi ánh xạ sang Consumer (plugin <code>mtls-auth</code>).</td><td><strong>Không — chỉ có ở bản trả phí (Enterprise)</strong></td><td>Plugin <code>mtls-auth</code> KHÔNG có trong ảnh <code>kong:3.9</code> miễn phí. (Muốn làm mTLS đầu vào bằng mã nguồn mở, các đội thường đặt Nginx/HAProxy/Envoy kiểm chứng chỉ client phía trước Kong.)</td></tr>
    <tr><td><strong>Kong → Upstream (mTLS xuống service)</strong></td><td>Chứng minh với service Node.js / Spring Boot rằng request thực sự đi từ Kong, kèm mã hoá đường truyền nội bộ.</td><td><strong>Có — tích hợp sẵn trong <code>kong:3.9</code> OSS!</strong></td><td>Cấu hình ngay trên thực thể <code>services</code> của Kong: <code>url: https://...</code>, <code>tls_verify: true</code>, <code>ca_certificates</code> và <code>client_certificate</code>.</td></tr>
  </tbody>
</table>

<p><strong>Nếu chứng chỉ hết hạn thì sao?</strong> Khác với API key sống mãi tới khi bị thu hồi, mọi chứng chỉ X.509 đều có mốc hết hạn cứng (<code>notAfter</code>). Nếu chứng chỉ client của gateway hết hạn lúc 3 giờ sáng, <em>mọi</em> cuộc gọi xuống upstream lập tức rớt bắt tay TLS và người dùng thấy toàn lỗi <code>502 Bad Gateway</code>. Cách làm an toàn là <strong>xoay chứng chỉ không gián đoạn (zero-downtime rotation)</strong>: vì service phía sau tin vào <em>CA nội bộ</em> (chứ không ghim cứng một chứng chỉ lá duy nhất), bạn chỉ cần cấp chứng chỉ mới <code>gw-v2</code> (cùng <code>CN=labflow-gateway</code>, cùng CA nội bộ ký) vài ngày trước khi <code>gw-v1</code> hết hạn rồi nạp sang Kong — kết nối cũ và mới đều hợp lệ, không rớt một request nào (bạn sẽ chạy thật bước này ở Demo 2 Pha 3!). Khi cần xoay chính <em>CA nội bộ</em>, bạn nạp gói tin cậy gồm <strong>cả CA cũ lẫn CA mới</strong> lên các upstream trước, đổi chứng chỉ lá sang CA mới, rồi mới gỡ CA cũ sau cùng.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên bật <code>tls_verify: true</code> trên Service của Kong, hoặc dùng chung một CA nội bộ cho cả dev và production.</strong> Hai lỗi âm thầm gặp liên tục ở đội đi làm: (1) Trên Kong, nếu bạn chỉ khai báo <code>url: https://bookings-service:8443</code> và <code>client_certificate</code> mà quên <code>tls_verify: true</code> cùng <code>ca_certificates</code>, Kong sẽ nộp chứng chỉ của mình nhưng bỏ qua bước xác minh chứng chỉ của server phía sau — mở khe hở cho kẻ xấu dựng server giả trong mạng nội bộ. (2) Tuyệt đối không dùng CA nội bộ production để ký chứng chỉ cho môi trường dev/staging! Hãy nhớ sự cố hay gặp khi test/dev cầm khoá thật làm văng tệp rác lên bucket production: hãy tách riêng CA nội bộ cho dev, staging và production để chứng chỉ dev bị mọi service production từ chối ngay về mặt toán học.</p></div>

<h3>Service không mở ra ngoài — phòng thủ ba lớp (Defense in Depth) cho Node.js và Spring Boot</h3>
<p>Một sai lầm hay gặp sau khi học mTLS là nghĩ: <em>"Tuyệt, <code>bookings-service</code> có mTLS rồi, vậy cứ mở cổng 8443 ra ngoài VPS cũng chẳng sao!"</em> Đừng bao giờ đặt cược cả hệ thống vào một lớp khoá duy nhất. Nếu thư viện TLS lộ lỗi bảo mật hoặc ai đó vô tình đẩy nhầm cấu hình <code>requestCert: false</code>, một cổng mở ra Internet lập tức thành thảm hoạ. Ngược lại, chỉ giấu cổng trong mạng Docker mà <em>không</em> bật mTLS cũng sụp đổ ngay khi một container khác trong cùng mạng bị chiếm quyền.</p>

<p>Hệ thống production luôn kết hợp <strong>ba lớp độc lập (Defense in Depth — Phòng thủ nhiều lớp)</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lớp 1 — Cách ly mạng</span><span class="lz-v">Container backend <strong>KHÔNG có mục <code>ports:</code></strong> ánh xạ ra máy chủ (chỉ dùng <code>expose:</code>) và nằm trên mạng Docker đánh dấu <code>internal: true</code> (không có đường ra Internet); trên AWS/Cloud thì nằm trong subnet riêng có Security Group chỉ mở cổng cho <strong>đúng Security Group của Gateway</strong> (<a href="/courses/cloud-aws/learn?lessonSlug=aws-3-3-security-group">AWS 3.3</a>). Nhớ bài <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2</a>: khai báo <code>ports: ["8443:8443"]</code> làm Docker tự chèn luật <code>iptables</code> đi xuyên qua cả tường lửa UFW!</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 2 — mTLS bằng mật mã</span><span class="lz-v">Ngay cả bên trong mạng nội bộ, <code>rooms-service</code> và <code>bookings-service</code> chỉ nghe HTTPS với <code>requestCert: true</code> và <code>rejectUnauthorized: true</code>, chỉ tin CA nội bộ production. HTTP trần và chứng chỉ từ CA lạ chết ngay ở vòng bắt tay TLS, chưa chạy một dòng mã ứng dụng nào.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 3 — Kiểm CN &amp; BOLA</span><span class="lz-v">Service đối chiếu <code>peerCert.subject.CN</code> với danh sách trắng (<code>[&#39;labflow-gateway&#39;]</code>) để chặn dịch chuyển ngang (lateral movement) từ worker nội bộ khác, sau đó kiểm quyền sở hữu đối tượng (BOLA) dựa trên header danh tính tin cậy từ Kong.</span></div>
</div>

<p><strong>Cách Node.js (Express) và Spring Boot bật mTLS ở phía upstream</strong> (đoạn mã minh hoạ cấu hình khung ứng dụng — không chạy tách riêng; cơ chế bắt tay TLS và kiểm danh sách <code>CN</code> tương đương chạy thật ở Demo 2 ngay bên dưới):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Node.js / Express — bắt buộc mTLS + danh sách trắng CN người gọi (minh hoạ; chạy thật ở Demo 2)</span>
import https from &#39;node:https&#39;;
import fs from &#39;node:fs&#39;;
import express from &#39;express&#39;;

const app = express();
const ALLOWED_CALLERS = new Set([&#39;labflow-gateway&#39;]);

app.use((req, res, next) =&gt; {
  const cert = req.socket.getPeerCertificate();
  if (!req.socket.authorized || !ALLOWED_CALLERS.has(cert?.subject?.CN)) {
    return res.status(403).json({ error: &#39;caller_not_allowed&#39; });
  }
  next();
});

https.createServer({
  cert: fs.readFileSync(&#39;/run/secrets/rooms-srv.crt&#39;),
  key: fs.readFileSync(&#39;/run/secrets/rooms-srv.key&#39;),
  ca: fs.readFileSync(&#39;/run/secrets/internal-ca.crt&#39;),
  requestCert: true,
  rejectUnauthorized: true,
}, app).listen(8443, &#39;0.0.0.0&#39;);</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># Spring Boot (application.yml) — buộc client phải có chứng chỉ hợp lệ từ CA nội bộ</span>
<span class="tok-comment"># (đoạn này không chạy trên máy soạn; ghép thêm kiểm tra x509 CN trong Spring Security)</span>
server:
  port: 8443
  ssl:
    enabled: true
    client-auth: need
    key-store: file:/run/secrets/bookings-keystore.p12
    key-store-password: &#36;{SSL_KEYSTORE_PASS}
    key-store-type: PKCS12
    trust-store: file:/run/secrets/internal-ca-truststore.p12
    trust-store-password: &#36;{SSL_TRUSTSTORE_PASS}
    trust-store-type: PKCS12</code></pre>

<p>Và tuyệt đối đừng quên <strong>cửa sau của chính gateway</strong>: cổng <strong>Admin API (<code>:8001</code>)</strong> của Kong! Bất kỳ ai gọi tới được <code>:8001</code> đều có thể xoá sạch plugin <code>acl</code> và <code>ip-restriction</code> chỉ bằng một lệnh HTTP. Mặc định Kong chỉ mở Admin API trên <code>127.0.0.1:8001</code> bên trong loopback của chính container — hãy giữ kín nó (đừng ánh xạ cổng <code>8001</code> ra máy chủ; khi cần kiểm tra hãy gọi bằng container tạm dùng chung không gian mạng với Kong qua <code>docker run --rm --network container:$(docker compose ps -q kong) curlimages/curl -s http://127.0.0.1:8001/status</code> — vì ảnh <code>kong:3.9</code> chính thức gỡ <code>curl</code> sau khi build — và đừng tiện tay đổi sang <code>0.0.0.0:8001</code> vì mọi container khác trên cùng mạng Docker sẽ gọi được Admin API!). Ta sẽ mổ xẻ sâu các đòn tấn công qua gateway và gia cố Admin API ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>.</p>

<h3>Chạy thử từng bước: ACL, giả mạo <code>X-Forwarded-For</code> và bắt tay mTLS thật trên <code>127.0.0.1</code></h3>
<p>Trước khi viết Docker và YAML cho Kong, hãy tự tay kiểm chứng từng cơ chế ngay trên máy bạn bằng hai script Node.js tự đủ (Node 22+, không cần cài gói npm nào; Demo 2 gọi công cụ <code>openssl</code> có sẵn trên macOS/Linux và đi kèm Git Bash trên Windows để sinh bộ chứng chỉ ECDSA X.509 tạm thời rồi tự xoá sạch khi chạy xong).</p>

<h4>Demo 1 — Nhóm ACL (plugin <code>acl</code>) + Giới hạn IP theo CIDR + Chống giả mạo <code>X-Forwarded-For</code></h4>
<p>Tệp <code>chay/api-gateway-2-4-acl-mtls/01-acl-and-ip-restriction-gateway.mjs</code> bật hai service phía sau — <code>rooms-service</code> (<code>:21440</code>) và <code>bookings-service</code> (<code>:21441</code>) — đứng sau cả <strong>Safe Gateway</strong> (<code>:21442</code>, đọc <code>X-Forwarded-For</code> từ phải sang trái theo <code>trusted_ips</code>) lẫn <strong>Vulnerable Gateway</strong> (<code>:21443</code>, lấy ngây thơ IP ngoài cùng bên trái tương đương <code>trusted_ips: 0.0.0.0/0</code>). Dưới đây là hàm bóc tách IP thật từ phải sang trái:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-2-4-acl-mtls/01-acl-and-ip-restriction-gateway.mjs</span>
function resolveRealClientIp(peerIp, xffHeader, trustedProxies) {
  const cleanPeer = (peerIp || &#39;&#39;).replace(/^::ffff:/, &#39;&#39;);
  if (!matchesAnyCidr(cleanPeer, trustedProxies)) {
    <span class="tok-comment">// Đầu nối TCP KHÔNG phải proxy tin cậy: bỏ qua hoàn toàn header X-Forwarded-For!</span>
    return { realIp: cleanPeer, source: &#39;peer_direct&#39; };
  }
  if (!xffHeader) return { realIp: cleanPeer, source: &#39;trusted_peer_no_xff&#39; };
  const chain = xffHeader.split(&#39;,&#39;).map((s) =&gt; s.trim()).filter(Boolean);
  for (let i = chain.length - 1; i &gt;= 0; i--) {
    if (!matchesAnyCidr(chain[i], trustedProxies)) {
      return { realIp: chain[i], source: &#39;xff_right_to_left&#39; };
    }
  }
  return { realIp: chain[0] || cleanPeer, source: &#39;xff_all_trusted&#39; };
}</code></pre>

<p>Chạy Demo 1 (đo thật trên máy soạn: macOS arm64, Node v22.23.3 — một lần chạy):</p>

<pre><code class="language-bash">node chay/api-gateway-2-4-acl-mtls/01-acl-and-ip-restriction-gateway.mjs</code></pre>

<div class="out">=== PHASE 1: ACL GROUPS (PLUGIN acl) + IP RESTRICTION ON SAFE GATEWAY ===
1.1 iot-sensor-hub GET /api/rooms -&gt; HTTP 200 | service=rooms-service (Node.js) | groups="lab-iot" | upstreamHits=1
1.2 iot-sensor-hub POST /api/bookings -&gt; HTTP 403 | blockedBy=acl | msg="You cannot consume this service" | upstreamHits=1
1.3 student-mobile (campus VPN IP) POST /api/admin/lockdown -&gt; HTTP 403 | blockedBy=acl | upstreamHits=1
1.4 lab-admin-portal (public cafe IP 203.0.113.45) POST /api/admin/lockdown -&gt; HTTP 403 | blockedBy=ip-restriction | resolvedIp=203.0.113.45 | upstreamHits=1
1.5 lab-admin-portal (campus VPN IP 10.20.1.50) POST /api/admin/lockdown -&gt; HTTP 200 | resolvedIp=10.20.1.50 | groups="internal-ops, student-app" | upstreamHits=2

=== PHASE 2: X-FORWARDED-FOR SPOOFING ATTACK (VULNERABLE GW vs SAFE GW) ===
2.1 VULN GW (leftmost XFF) with "10.20.1.50, 198.51.100.77" -&gt; HTTP 200 | resolvedIp=10.20.1.50 | BYPASSED! upstreamHits=3
2.2 SAFE GW (right-to-left trusted_ips) with "10.20.1.50, 198.51.100.77" -&gt; HTTP 403 | resolvedIp=198.51.100.77 | source=xff_right_to_left | BLOCKED! upstreamHits=3
2.3 SAFE GW direct connection from untrusted peer 198.51.100.77 spoofing XFF="10.20.1.50" -&gt; HTTP 403 | resolvedIp=198.51.100.77 | source=peer_direct | BLOCKED!</div>

<p>Đọc kỹ từng dòng kết quả vừa chạy:</p>
<ul>
  <li>Ở <strong>1.2</strong>, <code>iot-sensor-hub</code> cầm API key đúng 100%, nhưng gọi <code>POST /api/bookings</code> bị chặn ngay tại cửa với <code>HTTP 403</code> và <code>upstreamHits</code> giữ nguyên <code>1</code>.</li>
  <li>Ở <strong>1.3 &amp; 1.4</strong>, chỉ có IP VPN trường (<code>student-mobile</code>) thì trượt ACL, còn chỉ có khoá quản trị + nhóm <code>internal-ops</code> mà ngồi ở IP quán cà phê (<code>203.0.113.45</code>) thì trượt <code>ip-restriction</code>. Chỉ đến <strong>1.5</strong> — hội đủ khoá hợp lệ + nhóm <code>internal-ops</code> + IP VPN trường — request mới chạm tới upstream (<code>upstreamHits=2</code>).</li>
  <li>Ở <strong>2.1 so với 2.2</strong>, kẻ tấn công ở <code>198.51.100.77</code> tự gài header <code>X-Forwarded-For: 10.20.1.50</code>. Proxy biên nối IP thật của hắn vào bên phải thành <code>"10.20.1.50, 198.51.100.77"</code>. Vulnerable GW đọc phần tử bên trái nhất nên cho hắn vượt rào <code>/api/admin/lockdown</code> (<code>HTTP 200</code>, <code>upstreamHits=3</code>)! Safe GW đi từ phải sang trái, dừng ngay ở <code>198.51.100.77</code> và chặn đứng <code>403</code>. Ở <strong>2.3</strong>, khi kẻ xấu đi vòng CDN nối thẳng vào Safe GW, đầu nối TCP không thuộc <code>trusted_ips</code> nên header giả bị vứt bỏ hoàn toàn. <em>(Lưu ý về script demo:</em> vì mọi kết nối thật chạy trên máy bạn đều đi từ <code>127.0.0.1</code> — vốn đang được tin — nên ca 2.3 giả lập peer không tin cậy bằng header chỉ để demo là <code>x-demo-tcp-peer</code>. <strong>Tuyệt đối không</strong> giữ header này trong mã thật: gateway thật phải luôn lấy <code>req.socket.remoteAddress</code>, nếu không ai cũng giả được cả địa chỉ peer!)</li>
</ul>

<h4>Demo 2 — Bắt tay TLS 1.3 mTLS thật từ Gateway xuống Upstream + 4 đòn vượt rào Zero Trust + Xoay chứng chỉ không gián đoạn</h4>
<p>Tệp <code>chay/api-gateway-2-4-acl-mtls/02-mtls-upstream-and-bypass-defense.mjs</code> tạo mới CA nội bộ LabFlow, chứng chỉ server cho upstream, hai chứng chỉ client cho gateway (<code>gw-v1</code> và <code>gw-v2</code>, đều mang <code>CN=labflow-gateway</code>), một chứng chỉ worker hàng xóm do cùng CA nội bộ ký (<code>CN=pdf-thumbnail-worker</code>), và một chứng chỉ từ CA giả (Rogue CA) cố mạo danh <code>CN=labflow-gateway</code>. Script bật <code>bookings-service</code> gia cố mTLS (<code>:21444</code>), <code>bookings-service</code> cũ chạy HTTP thường (<code>:21445</code>), và API Gateway (<code>:21446</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-2-4-acl-mtls/02-mtls-upstream-and-bypass-defense.mjs</span>
const ALLOWED_CALLER_CNS = new Set([&#39;labflow-gateway&#39;]);

mtlsBookings = https.createServer({
  cert: pki.srvCert,
  key: pki.srvKey,
  ca: pki.ca,
  requestCert: true,
  rejectUnauthorized: true, <span class="tok-comment">// Từ chối mọi kết nối không có chứng chỉ do CA nội bộ ký</span>
}, (req, res) =&gt; {
  mtlsHandlerHits++;
  const peerCert = req.socket.getPeerCertificate();
  const cn = peerCert?.subject?.CN || &#39;unknown&#39;;
  if (!req.socket.authorized || !ALLOWED_CALLER_CNS.has(cn)) {
    return sendJson(res, 403, { error: &#39;client_cert_cn_not_allowed&#39;, callerCN: cn });
  }
  <span class="tok-comment">// Chỉ chạy tới đây khi bắt tay mTLS thành công VÀ CN đúng là labflow-gateway</span>
  sendJson(res, 200, { service: &#39;bookings-service (mTLS hardened)&#39;, callerCN: cn, /* ... */ });
});</code></pre>

<p>Chạy Demo 2 (đo thật trên máy soạn: macOS arm64, Node v22.23.3, OpenSSL 4.1.0 — một lần chạy; dấu vân tay SHA-256 <code>fp=...</code> sẽ đổi ở mỗi lần chạy vì chứng chỉ được sinh mới):</p>

<pre><code class="language-bash">node chay/api-gateway-2-4-acl-mtls/02-mtls-upstream-and-bypass-defense.mjs</code></pre>

<div class="out">=== PHASE 1: NORMAL TRAFFIC THROUGH GATEWAY -&gt; UPSTREAM OVER REAL mTLS ===
1.1 Client -&gt; Gateway -&gt; bookings-service (mTLS) -&gt; HTTP 200 | tls=TLSv1.3 | authorized=true | callerCN=labflow-gateway | fp=FD:4F:83:E2:01:34 | consumer=student-mobile

=== PHASE 2: FOUR ZERO-TRUST BYPASS &amp; LATERAL MOVEMENT ATTACKS ===
2.1 Bypass legacy plain-HTTP upstream (forged admin header) -&gt; HTTP 200 | consumer=lab-admin-portal | groups=internal-ops | PWNED!
2.2 Direct call to mTLS upstream with NO client cert -&gt; REJECTED at TLS layer | code=ERR_SSL_TLSV13_ALERT_CERTIFICATE_REQUIRED | appHandlerHitsAdded=0
2.3 Direct call with Rogue-CA cert (forged CN=labflow-gateway) -&gt; REJECTED at TLS layer | code=ECONNRESET | appHandlerHitsAdded=0
2.4 Compromised sibling container (valid Internal CA, CN=pdf-thumbnail-worker) -&gt; HTTP 403 | error=client_cert_cn_not_allowed | callerCN=pdf-thumbnail-worker | BLOCKED!

=== PHASE 3: ZERO-DOWNTIME GATEWAY CLIENT CERT ROTATION ===
3.1 After swapping gateway cert v1 -&gt; v2 -&gt; HTTP 200 | callerCN=labflow-gateway | oldFp=FD:4F:83:E2:01:34 | newFp=CF:13:B7:8E:A4:27 | rotated=true</div>

<p>Nhìn cách mTLS + kiểm <code>CN</code> bẻ gãy gọn gàng cả bốn tình huống tấn công:</p>
<ul>
  <li><strong>2.1</strong> phơi bày thảm hoạ của mô hình cũ: gọi vòng thẳng vào <code>bookings-service</code> chạy HTTP trần kèm header giả <code>X-Consumer-Username: lab-admin-portal</code> ăn ngay <code>200 OK</code>.</li>
  <li><strong>2.2 &amp; 2.3</strong> chứng minh sức mạnh mật mã: gọi thẳng vào cổng mTLS mà không nộp chứng chỉ client (<code>ERR_SSL_TLSV13_ALERT_CERTIFICATE_REQUIRED</code>) hoặc nộp chứng chỉ từ Rogue CA cố giả mạo <code>CN=labflow-gateway</code> (<code>ECONNRESET</code>) đều chết ngay <em>ở tầng TLS</em> — <code>appHandlerHitsAdded=0</code> cho thấy handler ứng dụng Node.js/Spring Boot còn chưa kịp được gọi!</li>
  <li><strong>2.4</strong> giải thích vì sao Zero Trust cần nguyên tắc đặc quyền tối thiểu (least privilege): dù kẻ xấu chiếm được container hàng xóm đang giữ chứng chỉ <em>thật</em> của CA nội bộ (<code>CN=pdf-thumbnail-worker</code>), nó vẫn bị chặn ngay với <code>HTTP 403 client_cert_cn_not_allowed</code>.</li>
  <li><strong>3.1</strong> chứng minh xoay chứng chỉ không gián đoạn: tráo chứng chỉ gateway từ <code>gw-v1</code> (<code>fp=FD:4F:83:E2:01:34</code>) sang <code>gw-v2</code> (<code>fp=CF:13:B7:8E:A4:27</code>) chạy mượt ngay với <code>HTTP 200</code> vì cả hai đều do CA nội bộ LabFlow ký.</li>
</ul>

<h4>Cấu hình Kong 3.9 OSS tương ứng (Docker Compose + <code>kong.yml</code> DB-less + <code>curl</code>)</h4>
<p><em>(Lưu ý: máy soạn không cài Docker và Kong nên tệp Compose, <code>kong.yml</code> và các lệnh <code>curl</code> bên dưới chưa chạy trực tiếp trên máy soạn và không kèm khối <code>.out</code>; hành vi tương đương đã chạy kiểm chứng thật ở Demo 1 và Demo 2 phía trên.)</em></p>

<p>Để ý hai chi tiết phòng thủ nhiều lớp trong <code>docker-compose.yml</code> dưới đây: (1) <code>kong</code> giữ Admin API chỉ nghe trên loopback nội bộ container <code>127.0.0.1:8001</code> và <strong>không ánh xạ cổng <code>8001</code> trong <code>ports:</code></strong> — vì <code>127.0.0.1</code> bên trong container không thể vào từ máy chủ qua <code>ports: &quot;127.0.0.1:8001:8001&quot;</code>, còn đổi <code>KONG_ADMIN_LISTEN</code> sang <code>0.0.0.0:8001</code> lại mở đường cho mọi container cùng mạng Docker gọi vào Admin API; thay vào đó hãy kiểm tra qua container tạm <code>curlimages/curl</code> dùng chung không gian mạng với Kong (<code>docker run --rm --network container:$(docker compose ps -q kong) curlimages/curl -s http://127.0.0.1:8001/status</code>, vì ảnh <code>kong:3.9</code> chính thức không có sẵn <code>curl</code>) — đồng thời đặt <code>KONG_TRUSTED_IPS</code> đúng dải IP proxy biên (tuyệt đối không <code>0.0.0.0/0</code>); (2) <code>bookings-service</code> nằm trên mạng <code>labflow-internal</code> gắn cờ <code>internal: true</code> và <strong>không hề có mục <code>ports:</code></strong> mở ra máy chủ:</p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — Kong 3.9 OSS DB-less + mạng nội bộ không mở ra ngoài (chưa chạy trên máy soạn)</span>
services:
  kong:
    image: kong:3.9
    environment:
      KONG_DATABASE: &quot;off&quot;
      KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
      KONG_PROXY_LISTEN: &quot;0.0.0.0:8000&quot;
      KONG_ADMIN_LISTEN: &quot;127.0.0.1:8001&quot; <span class="tok-comment"># Chỉ nghe loopback trong container; KHÔNG map 8001 ở ports: (kiểm bằng --network container:...)</span>
      KONG_TRUSTED_IPS: &quot;173.245.48.0/20,103.21.244.0/22&quot; <span class="tok-comment"># Thay bằng dải CIDR CDN/LB thật (TUYỆT ĐỐI KHÔNG 0.0.0.0/0)</span>
      KONG_REAL_IP_HEADER: &quot;X-Forwarded-For&quot;
      KONG_REAL_IP_RECURSIVE: &quot;on&quot;
    ports:
      - &quot;8000:8000&quot;
    volumes:
      - ./kong.yml:/kong/declarative/kong.yml:ro
    networks:
      - edge
      - labflow-internal

  bookings-service:
    build: ./bookings-service
    <span class="tok-comment"># KHÔNG có mục ports:! Không ai gọi thẳng được từ máy chủ hay Internet.</span>
    expose:
      - &quot;8443&quot;
    volumes:
      - ./certs/bookings-srv.crt:/run/secrets/bookings-srv.crt:ro
      - ./certs/bookings-srv.key:/run/secrets/bookings-srv.key:ro
      - ./certs/internal-ca.crt:/run/secrets/internal-ca.crt:ro
    networks:
      - labflow-internal

networks:
  edge:
  labflow-internal:
    internal: true</code></pre>

<p><strong>Hai điểm bắt buộc về chứng chỉ và service trước khi chạy Docker Compose:</strong> Khác với Demo 2 (chứng chỉ server chỉ có SAN <code>IP:127.0.0.1,DNS:localhost</code>), ở đây Kong gọi <code>https://bookings-service:8443</code> với <code>tls_verify: true</code> — nên chứng chỉ server <strong>bắt buộc</strong> phải có SAN <code>DNS:bookings-service</code> (nếu không, kiểm tra tên miền TLS sẽ trượt và lệnh <code>curl</code> số 2 trả <code>502 Bad Gateway</code>), còn chứng chỉ client của Kong phải có <code>extendedKeyUsage=clientAuth</code>. Hãy sinh đủ ba cặp chứng chỉ vào thư mục <code>./certs/</code> bằng các lệnh <code>openssl</code> sau (đã kiểm trên OpenSSL 4.1.0):</p>

<pre><code class="language-bash">mkdir -p certs
<span class="tok-comment"># 1) CA nội bộ</span>
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes -keyout certs/internal-ca.key -out certs/internal-ca.crt -days 30 -subj &quot;/CN=LabFlow-Internal-CA&quot;

<span class="tok-comment"># 2) Chứng chỉ server cho bookings-service — BẮT BUỘC có SAN DNS:bookings-service cho tls_verify: true</span>
cat &lt;&lt;&#39;EOF&#39; &gt; certs/srv.ext
subjectAltName=DNS:bookings-service
extendedKeyUsage=serverAuth
EOF
openssl req -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes -keyout certs/bookings-srv.key -out certs/bookings-srv.csr -subj &quot;/CN=bookings-service&quot;
openssl x509 -req -in certs/bookings-srv.csr -CA certs/internal-ca.crt -CAkey certs/internal-ca.key -CAcreateserial -out certs/bookings-srv.crt -days 30 -extfile certs/srv.ext

<span class="tok-comment"># 3) Chứng chỉ client cho Kong gateway — CN=labflow-gateway kèm clientAuth</span>
cat &lt;&lt;&#39;EOF&#39; &gt; certs/cli.ext
extendedKeyUsage=clientAuth
EOF
openssl req -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes -keyout certs/labflow-gw.key -out certs/labflow-gw.csr -subj &quot;/CN=labflow-gateway&quot;
openssl x509 -req -in certs/labflow-gw.csr -CA certs/internal-ca.crt -CAkey certs/internal-ca.key -CAcreateserial -out certs/labflow-gw.crt -days 30 -extfile certs/cli.ext</code></pre>

<p>Và tạo thêm thư mục upstream tối thiểu không cần gói npm nào gồm <code>./bookings-service/server.mjs</code> và <code>./bookings-service/Dockerfile</code> để chạy trọn vẹn <code>docker compose up -d --build</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// bookings-service/server.mjs — upstream mTLS tối thiểu cho Docker Compose (chưa chạy trong Docker trên máy soạn)</span>
import https from &#39;node:https&#39;;
import fs from &#39;node:fs&#39;;

const ALLOWED_CNS = new Set([&#39;labflow-gateway&#39;]);

https.createServer({
  cert: fs.readFileSync(&#39;/run/secrets/bookings-srv.crt&#39;),
  key: fs.readFileSync(&#39;/run/secrets/bookings-srv.key&#39;),
  ca: fs.readFileSync(&#39;/run/secrets/internal-ca.crt&#39;),
  requestCert: true,
  rejectUnauthorized: true,
}, (req, res) =&gt; {
  const cn = req.socket.getPeerCertificate()?.subject?.CN || &#39;unknown&#39;;
  if (!req.socket.authorized || !ALLOWED_CNS.has(cn)) {
    res.writeHead(403, { &#39;content-type&#39;: &#39;application/json&#39; });
    return res.end(JSON.stringify({ error: &#39;caller_not_allowed&#39;, callerCN: cn }));
  }
  res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39; });
  res.end(JSON.stringify({
    service: &#39;bookings-service&#39;,
    callerCN: cn,
    consumer: req.headers[&#39;x-consumer-username&#39;] || null,
    groups: req.headers[&#39;x-consumer-groups&#39;] || null,
  }));
}).listen(8443, &#39;0.0.0.0&#39;);</code></pre>

<pre><code class="language-text"># bookings-service/Dockerfile
FROM node:22-alpine
WORKDIR /app
COPY server.mjs .
EXPOSE 8443
CMD [&quot;node&quot;, &quot;server.mjs&quot;]</code></pre>

<p>Sau đó đưa nội dung <code>certs/internal-ca.crt</code>, <code>certs/labflow-gw.crt</code> và <code>certs/labflow-gw.key</code> vào tệp khai báo DB-less <code>kong.yml</code> (<code>_format_version: &quot;3.0&quot;</code>) bên dưới — <strong>thay cả ba dòng (<code>-----BEGIN ...-----</code>, <code>&lt;DAN_NOI_DUNG_...&gt;</code>, <code>-----END ...-----</code>) bằng toàn bộ nội dung tệp PEM tương ứng, mỗi dòng thụt đúng 6 dấu cách dưới <code>cert: |</code> / <code>key: |</code></strong> (không dán cả tệp PEM vào giữa hai dòng <code>BEGIN</code>/<code>END</code> sẵn có kẻo bị lặp header làm Kong không nạp được cấu hình; trên thực tế khoá riêng không bao giờ commit vào Git mà nạp từ kho bí mật lúc triển khai):</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS DB-less: ACL + IP Restriction + Upstream mTLS (chưa chạy trên máy soạn)</span>
_format_version: &quot;3.0&quot;

ca_certificates:
  - id: 11111111-1111-4111-8111-111111111111
    cert: |
      &lt;DAN_NOI_DUNG_LABFLOW_INTERNAL_CA_PEM&gt;

certificates:
  - id: 22222222-2222-4222-8222-222222222222
    cert: |
      &lt;DAN_NOI_DUNG_LABFLOW_GATEWAY_CLIENT_CERT_PEM&gt;
    key: |
      &lt;DAN_NOI_DUNG_LABFLOW_GATEWAY_CLIENT_KEY_PEM&gt;

consumers:
  - username: iot-sensor-hub
    keyauth_credentials:
      - key: lf_live_iot_01
    acls:
      - group: lab-iot
  - username: student-mobile
    keyauth_credentials:
      - key: lf_live_stu_01
    acls:
      - group: student-app
  - username: lab-admin-portal
    keyauth_credentials:
      - key: lf_live_ops_01
    acls:
      - group: internal-ops
      - group: student-app

services:
  - name: bookings-service
    url: https://bookings-service:8443
    tls_verify: true
    ca_certificates:
      - 11111111-1111-4111-8111-111111111111
    client_certificate: 22222222-2222-4222-8222-222222222222
    routes:
      - name: bookings-create
        paths: [&quot;/api/bookings&quot;]
        methods: [&quot;POST&quot;]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: [&quot;apikey&quot;]
              key_in_query: false
              hide_credentials: true
          - name: acl
            config:
              allow: [&quot;student-app&quot;, &quot;internal-ops&quot;]
              hide_groups_header: false

      - name: admin-lockdown
        paths: [&quot;/api/admin/lockdown&quot;]
        methods: [&quot;POST&quot;]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: [&quot;apikey&quot;]
              key_in_query: false
              hide_credentials: true
          - name: acl
            config:
              allow: [&quot;internal-ops&quot;]
          - name: ip-restriction
            config:
              allow: [&quot;10.20.0.0/16&quot;]</code></pre>

<p>Khi chạy <code>docker compose up -d --build</code> trên máy bạn và gõ các lệnh dưới đây, bạn sẽ quan sát được đúng chuỗi phản hồi sau:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Khoá IoT gọi POST /api/bookings -&gt; kỳ vọng HTTP 403 (bị acl chặn vì không thuộc student-app/internal-ops)</span>
curl -i -X POST http://127.0.0.1:8000/api/bookings -H &quot;apikey: lf_live_iot_01&quot;

<span class="tok-comment"># 2) Khoá sinh viên gọi POST /api/bookings -&gt; kỳ vọng HTTP 200 (qua key-auth + acl + mTLS xuống bookings-service:8443)</span>
curl -i -X POST http://127.0.0.1:8000/api/bookings -H &quot;apikey: lf_live_stu_01&quot;

<span class="tok-comment"># 3) Khoá quản trị gọi từ máy host (Kong thấy IP cầu nối Docker, ngoài dải 10.20.0.0/16) dù giả X-Forwarded-For -&gt; kỳ vọng HTTP 403 (bị ip-restriction chặn)</span>
curl -i -X POST http://127.0.0.1:8000/api/admin/lockdown -H &quot;apikey: lf_live_ops_01&quot; -H &quot;X-Forwarded-For: 10.20.1.50&quot;

<span class="tok-comment"># 4) Kiểm tra Kong Admin API an toàn trong loopback của Kong bằng container curl tạm (ảnh kong:3.9 không có sẵn curl; không mở cổng 8001 ra host)</span>
docker run --rm --network container:$(docker compose ps -q kong) curlimages/curl -s http://127.0.0.1:8001/status</code></pre>

<p>Kết quả bạn sẽ thấy khi chạy Docker trên máy mình: lệnh (1) trả <code>403 Forbidden</code> kèm thông báo <code>You cannot consume this service</code> của Kong; lệnh (2) trả <code>200 OK</code> qua kết nối mTLS đã mã hoá tới <code>bookings-service:8443</code> (backend nhận được <code>X-Consumer-Username: student-mobile</code> và <code>X-Consumer-Groups: student-app</code>, trong khi khoá <code>apikey</code> gốc đã bị gỡ bỏ); lệnh (3) trả <code>403 Forbidden</code> (<code>Your IP address is not allowed</code>) vì IP cầu nối Docker của máy bạn không nằm trong <code>KONG_TRUSTED_IPS</code>, chứng minh header giả <code>X-Forwarded-For</code> đã bị phớt lờ hoàn toàn!</p>

<h3>Góc kẻ xấu, sự cố thật và bài học khi siết cổng quá tay</h3>
<p>Trong bảng xếp hạng <strong>OWASP API Security Top 10 (2023)</strong>, có hai hạng mục đánh thẳng vào bài học hôm nay: <strong>API5:2023 Broken Function Level Authorization (BFLA — hỏng phân quyền mức chức năng)</strong> — khi tài khoản quyền thấp dò ra và gọi được endpoint quản trị/đối tác — và <strong>API8:2023 Security Misconfiguration (cấu hình bảo mật sai)</strong> — khi cổng nội bộ hở ra ngoài, <code>trusted_ips</code> để <code>0.0.0.0/0</code> hoặc quên bật kiểm tra chứng chỉ TLS. Kẻ tấn công liên tục quét tự động các dải IP cloud và VPS tìm những cổng hay bị bỏ quên như <code>3000</code>, <code>8080</code>, <code>8081</code> và <code>8001</code>; chỉ cần chúng tìm thấy một cổng backend hở đằng sau gateway, toàn bộ plugin bạn dựng trong Kong coi như vô tác dụng.</p>

<div class="callout danger"><p><strong>Sự cố thật — Meta/Facebook sập toàn cầu ngày 04/10/2021:</strong> Theo bài kỹ thuật chính thức của chính Meta, một lệnh trong quá trình bảo trì định kỳ vô tình cắt kết nối mạng xương sống giữa các trung tâm dữ liệu, công cụ kiểm tra tự động lại có lỗi nên không chặn lệnh đó, kéo theo máy chủ DNS tự rút quảng bá tuyến BGP — khiến ngay cả kỹ sư của Meta cũng bị khoá ngoài, không thể vào các công cụ nội bộ từ xa suốt nhiều giờ. <strong>Bài học cho ACL, giới hạn IP và mTLS:</strong> luật khoá mạng và cổng vào là con dao hai lưỡi. Chỉ một dòng gõ nhầm trong danh sách CIDR của <code>ip-restriction</code>, hay đẩy gói CA mTLS hỏng lên toàn cụm mà không thử trên staging, có thể tự khoá luôn ứng dụng lẫn đường cứu hộ của đội vận hành! Luôn kiểm trên staging trước, giữ sẵn đường vào khẩn cấp (break-glass) độc lập và xoay chứng chỉ từng bước.</p></div>

<p>Chính <code>cuongthai.com</code> cũng rút ra kỷ luật tương tự ở quy mô nhỏ hơn: ngày <strong>18/08/2026</strong>, dựng ảnh bằng nhầm Dockerfile Alpine/glibc cho kết quả build xanh nhưng vẫn gây sập API <code>502</code> khoảng bảy phút — chứng minh nguyên tắc <em>"build xanh hay YAML đúng cú pháp không có nghĩa là đường request thật chạy đúng."</em> Mỗi lần thêm luật <code>acl</code>, <code>ip-restriction</code> hay chứng chỉ mTLS xuống upstream, hãy viết smoke-test tự động kiểm <strong>cả hai chiều</strong>: chiều dương (consumer đúng nhóm + mTLS chuẩn nhận <code>200</code>) và chiều âm (sai nhóm, giả mạo IP, gọi vòng không chứng chỉ nhận <code>403</code> / rớt bắt tay TLS).</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">ACL luôn dùng danh sách trắng (allow)</div><div class="lz-nsub">Mọi route nhạy cảm khai báo <code>acl.allow</code> (không dùng <code>deny</code>), luôn đi kèm plugin xác thực rõ ràng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Khai báo đúng trusted_ips của proxy biên</div><div class="lz-nsub">Chỉ liệt kê dải CIDR thật của CDN/LB trong <code>KONG_TRUSTED_IPS</code> + <code>KONG_REAL_IP_RECURSIVE=on</code>; cấm đặt <code>0.0.0.0/0</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tách riêng CA nội bộ từng môi trường + kiểm CN</div><div class="lz-nsub">Dev, staging và production mỗi nơi một CA riêng; upstream kiểm đủ cả chuỗi tin cậy TLS lẫn <code>CN</code> người gọi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Backend không mở cổng công khai + khoá Admin API</div><div class="lz-nsub">Container backend không có <code>ports:</code>, khoá Security Group riêng, và Admin API Kong giữ kín ở loopback container <code>127.0.0.1:8001</code> không mở cổng ra host (kiểm qua container tạm <code>curlimages/curl</code> với <code>--network container:...</code>).</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cấu hình khai báo nằm trong Git và có người review:</strong> Bảng gán nhóm ACL, danh sách <code>acl</code> theo route và các dải CIDR của <code>ip-restriction</code> đều lưu trong Git (đồng bộ qua <code>deck</code> ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>) — tuyệt đối không bấm tay bằng curl vào Admin API production. Mọi thay đổi CIDR hay nhóm quyền đều phải qua Pull Request và chạy thử trên staging trước.</li>
  <li><strong>Tự động xoay chứng chỉ ngắn hạn (không ghi lịch nhắc bằng tay):</strong> Các đội vận hành không chạy tay <code>openssl</code> mỗi năm một lần rồi cầu trời không ai quên gia hạn. Thay vào đó, chứng chỉ nội bộ được cấp phát và xoay vòng tự động bằng hạ tầng PKI nội bộ (như HashiCorp Vault PKI, AWS Private CA hoặc <code>cert-manager</code> trên Kubernetes — bạn sẽ học kỹ ở khoá <a href="/courses/kubernetes">Kubernetes</a>) với thời hạn ngắn (vài ngày đến vài tuần) kèm cảnh báo Prometheus báo sớm nhiều tuần trước khi hết hạn.</li>
  <li><strong>Không bao giờ commit khoá riêng vào Git:</strong> Trong ví dụ <code>kong.yml</code> trên ta để chỗ giữ chỗ cho khoá PEM — ngoài đời thật khoá riêng được nạp từ secret manager hoặc gắn lúc chạy container, không lưu dạng chữ rõ trong kho mã nguồn.</li>
  <li><strong>Theo dõi đột biến <code>403</code> và lỗi bắt tay TLS theo từng route:</strong> Số <code>403</code> từ <code>ip-restriction</code> tăng vọt thường báo hiệu văn phòng hoặc đối tác vừa đổi dải IP ra; số <code>502</code> kèm lỗi TLS upstream tăng vọt là dấu hiệu chứng chỉ mTLS lệch CA hoặc hết hạn (Chương 5 sẽ hướng dẫn dựng chỉ số và cảnh báo cho những tín hiệu này).</li>
  <li><strong>Biết lúc nào cần nâng cấp lên Service Mesh:</strong> mTLS từ Kong xuống upstream bảo vệ rất gọn chiều <em>Bắc–Nam (north-south)</em> từ Gateway vào Service. Khi hệ thống phình lên hàng chục microservice gọi chéo qua lại lẫn nhau theo chiều <em>Đông–Tây (east-west)</em> (<code>bookings-service</code> → <code>notifications-service</code> → <code>billing-service</code>), quản lý chứng chỉ mTLS bằng tay giữa từng cặp service sẽ quá tải — đó đúng là lúc các đội đưa vào <strong>Service Mesh</strong> như Istio hay Linkerd (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">Bài 0.1</a>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Gateway của em đã kiểm tra API key và JWT rồi, sao còn phải gắn thêm plugin ACL làm gì?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Kiểm API key và JWT là <strong>Authentication (Xác thực)</strong> — chứng minh người gọi là ai (sai trả <code>401</code>); còn ACL là <strong>Authorization mức thô (Phân quyền theo nhóm ACL)</strong> — quyết định nhóm ACL đó có được vào route này hay không (sai trả <code>403</code>). Ví dụ khoá của cảm biến IoT hợp lệ với <code>GET /api/rooms</code>, nhưng ACL chặn ngay không cho nó gọi <code>POST /api/admin/lockdown</code> trước khi chạm xuống backend.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Vậy gắn ACL ở gateway xong thì trong controller Spring Boot / Node.js có bỏ hẳn kiểm tra phân quyền được không?" — <em>Không!</em> ACL ở gateway chỉ biết route và nhóm ACL, không biết ai sở hữu dòng dữ liệu nào trong CSDL (và giữ kiểm vai trò ở service cũng là chốt thứ hai chống BFLA khi cấu hình gateway sai hoặc bị đi vòng); backend vẫn bắt buộc kiểm BOLA để sinh viên A không xoá được đơn đặt phòng của sinh viên B.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Đánh đồng <code>401</code> với <code>403</code>, hoặc nhầm tưởng ACL ở gateway thay được hoàn toàn kiểm tra quyền sở hữu đối tượng trong service.</li>
    </ul>
  </li>
  <li><strong>[1–2 năm] "Route quản trị bên anh đã bật <code>ip-restriction</code> chỉ cho VPN văn phòng <code>10.20.0.0/16</code>, vậy mà pentester ngồi ngoài Internet vẫn gọi lọt. Họ vượt qua kiểu gì và em sửa thế nào?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Rất có thể gateway đứng sau CDN/Load Balancer nhưng bị cấu hình tin nhầm IP ngoài cùng bên trái của <code>X-Forwarded-For</code> (ví dụ đặt <code>KONG_TRUSTED_IPS=0.0.0.0/0</code>). Pentester chỉ cần gửi <code>X-Forwarded-For: 10.20.1.50</code> là gateway đọc trúng chuỗi giả thay vì IP thật mà proxy biên nối vào bên phải. Cách sửa là đặt <code>KONG_TRUSTED_IPS</code> đúng bằng dải CIDR thật của CDN/LB kèm <code>KONG_REAL_IP_RECURSIVE=on</code> để gateway đọc từ phải sang trái và dừng ở IP không tin cậy đầu tiên, đồng thời khoá tường lửa không cho ai gọi vòng qua CDN.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao không nên dùng <code>ip-restriction</code> để bảo vệ API của người dùng app điện thoại?" — Người dùng di động dùng IP động và đi qua CGNAT (nhiều người chung một IP công khai), chặn theo IP sẽ chặn nhầm cả trăm người vô tội hoặc khoá luôn khách hợp lệ khi họ đổi sóng.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Trả lời "xoá bỏ hoàn toàn header <code>X-Forwarded-For</code> ở gateway" — làm vậy sẽ khiến mọi khách đều hiện cùng một IP của Load Balancer!</li>
    </ul>
  </li>
  <li><strong>[2–3 năm] "Làm sao ngăn kẻ tấn công — hoặc một service nội bộ bị chiếm quyền — đi vòng bỏ qua API Gateway rồi giả mạo header <code>X-User-Id: admin</code> gọi thẳng vào backend?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Kết hợp phòng thủ ba lớp (Defense in Depth): (1) Cách ly mạng — backend không mở cổng công khai, chỉ nhận kết nối từ mạng nội bộ hoặc Security Group của gateway; (2) <strong>mTLS từ gateway xuống upstream</strong> dùng CA nội bộ để backend chặn HTTP trần và mọi kết nối thiếu chứng chỉ client ngay ở tầng bắt tay TLS; (3) Kiểm danh sách trắng <code>peerCert.subject.CN</code> (hoặc SAN) trên backend để kể cả một container hàng xóm bị chiếm quyền mang chứng chỉ của cùng CA nội bộ cũng không mạo danh được gateway.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Tại sao không dùng một chuỗi bí mật cố định kiểu <code>X-Gateway-Secret</code> thay cho mTLS cho nhẹ?" — Chuỗi bí mật tĩnh phải gửi đi trên mọi request (dễ lộ vào log, crash dump hay trace), không mã hoá đường truyền và không chứng minh mật mã hai chiều; mTLS không bao giờ gửi khoá riêng qua mạng và dễ xoay vòng chứng chỉ ngắn hạn không gián đoạn.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Chỉ kiểm <code>req.socket.authorized === true</code> mà quên đối chiếu <code>CN</code>/SAN của chứng chỉ client, để hở nguy cơ dịch chuyển ngang (lateral movement) khi nhiều service dùng chung một CA nội bộ.</li>
    </ul>
  </li>
  <li><strong>[3+ năm / System Design] "Khi bật mTLS giữa Kong và 15 backend service, em xoay chứng chỉ và xoay cả CA nội bộ thế nào để không downtime — và lúc nào thì chuyển sang Service Mesh?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Không bao giờ ghim cứng một chứng chỉ lá trên upstream mà chỉ tin CA nội bộ + danh tính <code>CN</code>/SAN. Xoay chứng chỉ lá của gateway thì cấp <code>gw-v2</code> từ cùng CA nội bộ rồi nạp cuốn chiếu lên các node Kong — không gián đoạn. Xoay chính CA nội bộ thì làm 3 bước gối đầu: (a) nạp gói tin cậy gồm cả <code>CA_cu + CA_moi</code> lên mọi upstream và Kong; (b) cấp mới và thay chứng chỉ lá ký bằng <code>CA_moi</code>; (c) chỉ gỡ <code>CA_cu</code> sau khi chỉ số xác nhận không còn kết nối nào dùng chứng chỉ cũ. Kong upstream mTLS giải quyết gọn chiều Bắc–Nam, nhưng khi lưu lượng Đông–Tây giữa hàng chục service gọi nhau dày đặc thì chuyển sang Service Mesh (Istio/Linkerd) để tự động hoá sidecar mTLS và xoay chứng chỉ ngắn hạn cho mọi cặp service.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu hệ thống tự động xoay chứng chỉ đẩy nhầm một gói CA hỏng lên production thì hậu quả ra sao và phòng thế nào?" — Gây bão <code>502</code> toàn cụm ngay lập tức; phòng bằng cách tách CA từng môi trường, thử trên staging/canary trước và tự động quay lui khi tỉ lệ lỗi bắt tay TLS tăng đột biến.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Đề xuất "nửa đêm khởi động lại đồng loạt cả Kong và 15 service với CA mới cùng lúc" — chắc chắn gây downtime trong khoảng lệch khởi động.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/api-gateway-2-4-acl-mtls/01-acl-and-ip-restriction-gateway.mjs</code> và đọc kỹ kết quả Pha 1 và Pha 2. Sau đó thêm Consumer thứ 4 vào <code>KEY_TO_CONSUMER</code> tên là <code>partner-univ-portal</code> (khoá <code>lf_live_partner_01</code>, nhóm <code>[&#39;partner-readonly&#39;]</code>) và thêm <code>&#39;partner-readonly&#39;</code> CHỈ vào mảng <code>aclAllow</code> của route <code>rooms-read</code>. Thêm hai lệnh gọi trong <code>main()</code> kiểm chứng <code>GET /api/rooms</code> trả <code>200</code> còn <code>POST /api/bookings</code> trả <code>403</code> kèm <code>blockedBy=acl</code>.</li>
  <li>Trong <code>01-acl-and-ip-restriction-gateway.mjs</code>, thêm dải CIDR thứ hai <code>&#39;10.30.0.0/24&#39;</code> vào <code>ipAllow</code> của route <code>admin-lockdown</code> rồi thử hai request: một từ <code>10.30.0.9</code> (phải trả <code>200</code>) và một từ <code>10.30.1.9</code> (phải trả <code>403</code> — ngoài dải <code>/24</code>!).</li>
  <li>Chạy <code>node chay/api-gateway-2-4-acl-mtls/02-mtls-upstream-and-bypass-defense.mjs</code> và quan sát đủ cả ba pha. Sau đó thêm phép thử thứ 5 ở Pha 2: kẻ xấu gọi vào cổng mTLS <code>21444</code> bằng <strong>HTTP thường</strong> (<code>http://127.0.0.1:21444/bookings</code>) và xác nhận kết nối bị từ chối sạch sẽ với <code>appHandlerHitsAdded=0</code>.</li>
  <li><em>(Tuỳ chọn nếu máy bạn có Docker)</em> Chạy bộ lệnh <code>openssl</code> trong bài để sinh <code>./certs/</code> (đảm bảo <code>bookings-srv.crt</code> có SAN <code>DNS:bookings-service</code> và <code>labflow-gw.crt</code> có <code>clientAuth</code>), lưu <code>./bookings-service/server.mjs</code> + <code>Dockerfile</code> tối thiểu, <code>docker-compose.yml</code> và <code>kong.yml</code> (thay cả ba dòng <code>BEGIN</code>/chỗ giữ chỗ/<code>END</code> bằng toàn bộ nội dung từng tệp PEM, mỗi dòng thụt đúng 6 dấu cách dưới <code>cert: |</code> / <code>key: |</code>), chạy <code>docker compose up -d --build</code> rồi thử cả bốn lệnh <code>curl</code> / <code>docker run --network container:...</code> ở trên để thấy Kong 3.9 OSS thật chặn <code>acl</code>, <code>ip-restriction</code>, nối mTLS xuống upstream và giữ kín Admin API trong loopback container.</li>
</ol>
<p><strong>Đạt khi:</strong> Bản sửa <code>01-acl-and-ip-restriction-gateway.mjs</code> của bạn in <code>HTTP 200</code> cho <code>partner-univ-portal</code> ở <code>GET /api/rooms</code>, <code>HTTP 403</code> ở <code>POST /api/bookings</code>, <code>HTTP 200</code> cho <code>10.30.0.9</code> và <code>HTTP 403</code> cho <code>10.30.1.9</code>; bản sửa <code>02-mtls-upstream-and-bypass-defense.mjs</code> in <code>rotated=true</code> ở Pha 3 kèm <code>appHandlerHitsAdded=0</code> khi gọi HTTP trần vào cổng <code>21444</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Nhóm ACL (ACL groups)</span><span class="v">Nhãn phân quyền mức thô gắn cho Consumer tại <code>consumers[].acls[].group</code> để plugin <code>acl</code> của Kong cho phép hoặc chặn theo route (khác với thực thể <code>consumer_groups</code> riêng của Kong).</span></div>
  <div class="kv"><span class="k">CIDR (ký hiệu dải IP)</span><span class="v">Cách viết gọn một khoảng địa chỉ IP như <code>10.20.0.0/16</code>, dùng trong plugin <code>ip-restriction</code> và cấu hình <code>trusted_ips</code>.</span></div>
  <div class="kv"><span class="k">trusted_ips (danh sách IP proxy tin cậy)</span><span class="v">Danh sách tường minh các dải CIDR của CDN/Load Balancer mà Kong tin tưởng khi đọc <code>X-Forwarded-For</code> từ phải sang trái; cấm đặt <code>0.0.0.0/0</code>.</span></div>
  <div class="kv"><span class="k">Zero Trust (không tin mặc định)</span><span class="v">Mô hình bảo mật không bao giờ mặc nhiên tin lưu lượng chỉ vì nó đến từ mạng nội bộ — mọi chặng đều phải xác thực và phân quyền tường minh.</span></div>
  <div class="kv"><span class="k">mTLS (Mutual TLS — TLS xác thực hai chiều)</span><span class="v">Bắt tay TLS trong đó cả máy chủ lẫn máy khách đều xuất trình chứng chỉ X.509 do CA tin cậy ký, chứng minh danh tính hai chiều bằng mật mã.</span></div>
  <div class="kv"><span class="k">Internal Private CA (CA nội bộ)</span><span class="v">Tổ chức cấp chứng chỉ riêng do chính đội bạn quản lý để ký và xác minh chứng chỉ mTLS giữa gateway với service; luôn tách riêng từng môi trường.</span></div>
  <div class="kv"><span class="k">Defense in Depth (phòng thủ nhiều lớp)</span><span class="v">Xếp chồng nhiều chốt độc lập (cách ly mạng + mTLS + kiểm <code>CN</code> và BOLA) để một lớp bị hở vẫn không làm sụp cả hệ thống.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Xác thực chưa phải phân quyền:</strong> <code>key-auth</code>/<code>jwt</code> kiểm ai đang gọi (<code>401</code>), còn plugin <code>acl</code> kiểm nhóm ACL của Consumer đó (<code>consumers[].acls[].group</code>, khác với thực thể <code>consumer_groups</code> riêng của Kong) có được vào route không (<code>403</code>) — luôn ưu tiên danh sách trắng <code>allow</code> thay vì danh sách đen <code>deny</code>.</li>
  <li><strong>Giữ rõ ranh giới trách nhiệm:</strong> ACL ở gateway lo phân quyền thô theo nhóm và route; backend Node.js và Spring Boot vẫn nên giữ kiểm vai trò làm chốt thứ hai chống BFLA và bắt buộc tự kiểm quyền sở hữu đối tượng (BOLA).</li>
  <li><strong>Giới hạn IP chỉ an toàn khi đặt đúng <code>trusted_ips</code>:</strong> Đứng sau Cloudflare hay Load Balancer, phải khai báo đúng dải CIDR proxy kèm <code>real_ip_recursive=on</code> để đọc <code>X-Forwarded-For</code> từ phải sang trái — tuyệt đối không dùng <code>0.0.0.0/0</code>.</li>
  <li><strong>Nhớ đúng ranh giới mTLS của <code>kong:3.9</code> OSS:</strong> mTLS đầu vào Client → Kong (<code>mtls-auth</code>) thuộc bản trả phí, còn <strong>mTLS xuống service Kong → Upstream</strong> (<code>tls_verify: true</code>, <code>ca_certificates</code>, <code>client_certificate</code>) có sẵn miễn phí trong <code>kong:3.9</code> OSS.</li>
  <li><strong>Kiểm thêm <code>CN</code>/SAN, không chỉ dừng ở CA:</strong> Chỉ kiểm <code>authorized === true</code> vẫn để hở dịch chuyển ngang từ container hàng xóm dùng chung CA nội bộ; hãy lập danh sách trắng <code>CN=labflow-gateway</code> ở mỗi upstream.</li>
  <li><strong>Khoá cả ba lớp và tách môi trường:</strong> Giữ backend trong mạng nội bộ không mở <code>ports:</code>, giữ Admin API ở loopback container <code>127.0.0.1:8001</code> (không ánh xạ cổng <code>8001</code> ra host, kiểm tra qua container tạm <code>curlimages/curl</code> với <code>--network container:...</code>), bật mTLS xuống upstream cùng kiểm <code>CN</code>/vai trò/BOLA và dùng CA nội bộ riêng biệt giữa dev, staging và production.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tra cứu chi tiết các plugin ACL, IP Restriction, thiết lập TLS trên Service và ranh giới tính năng OSS với bản trả phí.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Configuration Reference</span><span class="lc-sub">Định nghĩa chính xác của <code>trusted_ips</code>, <code>real_ip_header</code>, <code>real_ip_recursive</code> và tham số lắng nghe Admin API.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong DB-less &amp; Declarative Configuration</span><span class="lc-sub">Hướng dẫn khai báo <code>consumers</code>, <code>acls</code>, <code>certificates</code> và <code>ca_certificates</code> trong tệp <code>kong.yml</code> (<code>_format_version: &quot;3.0&quot;</code>).</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Danh mục chính thức về API5:2023 (Hỏng phân quyền mức chức năng — BFLA) và API8:2023 (Cấu hình bảo mật sai).</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">More Details About the October 4 Outage — Meta Engineering</span><span class="lc-sub">Báo cáo sự cố chính thức của Meta cho thấy một thay đổi cấu hình mạng sai có thể tự khoá luôn đường quản trị từ xa.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.5 — 🧪 Lab 2 & Milestone 2: Harden auth, OIDC, ACL, IP & mTLS at the gateway|||2.5 — 🧪 Lab 2 & Mốc dự án 2: Gia cố xác thực, OIDC, ACL, IP & mTLS ở gateway",
      slug: "api-gateway-2-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 2: vá 9 lỗ hổng bảo mật (API key, JWT RS256/JWKS, OIDC introspection + Redis SHA-256 + Phantom Token, ACL, XFF IP và TLS 1.3 mTLS) đạt 10/10, kiểm định Red-Team bằng curl thật, đối chiếu Kong 3.9 DB-less và hoàn thành Mốc dự án 2.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.5 · Lab 2 &amp; Course Project Milestone 2</span>
<h2>Harden every front-door security layer — from API keys and JWTs to OIDC introspection, ACLs, IP rules, and mTLS</h2>
<p class="lead">Authentication and authorization only stick when every layer works together under attack. In this hands-on lab you will diagnose and fix nine real Chapter 2 security flaws on a two-service gateway (Node.js + Spring Boot over TLS 1.3 mTLS with real Redis caching), audit the hardened gateway with real <code>curl</code> and backdoor bypass tests, translate the setup to Kong OSS <code>kong:3.9</code> DB-less, and deliver Milestone 2 of your ongoing course project.</p>

<div class="callout ok"><p>↪ Already covered in prerequisite courses: general auth mechanisms &amp; BOLA (<a href="/courses/api-design/learn?lessonSlug=api-6-1-xac-thuc">API Design 6.1</a>, <a href="/courses/api-design/learn?lessonSlug=api-6-2-phan-quyen">6.2</a>), JWT internals, JWKS &amp; pitfalls (<a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Web Security 4.3</a>, <a href="/courses/authentication/learn?lessonSlug=auth-4-4-khoa-va-jwks">Authentication 4.4</a>, <a href="/courses/authentication/learn?lessonSlug=auth-4-7-lab-kiem-jwt">Lab 4</a>), OAuth2/OIDC &amp; RBAC fundamentals (<a href="/courses/authentication/learn?lessonSlug=auth-8-1-oauth-la-gi">Authentication 8.1</a>, <a href="/courses/authentication/learn?lessonSlug=auth-9-2-rbac">9.2</a>), X.509 certificates &amp; <code>X-Forwarded-For</code> (<a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-3-chung-chi">Networking 6.3</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-5-proxy-header">7.5</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Logs 13.3</a>), and Docker isolated networks (<a href="/courses/docker/learn?lessonSlug=dk-8-1-mang-bridge">Docker 8.1</a>, <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">8.2</a>).</p></div>
<p><strong>Synthesizing Chapter 2 of this course:</strong> this lab pulls all four lessons of Chapter 2 into one end-to-end defense architecture — Consumer-scoped API keys, <code>hide_credentials</code>, blocking query-string leaks, and zero-downtime dual-key rotation (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Lesson 2.1</a>); gateway-level RS256 JWT validation, enforcing <code>exp</code>/<code>aud</code>, stripping spoofed <code>X-User-*</code> headers on both public and protected routes while keeping backend BOLA <code>403</code> intact, and JWKS rotation with unknown-<code>kid</code> cooldown (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a>); RFC 7662 opaque Token Introspection with SHA-256 Redis caching, Phantom Token swapping, and fail-closed <code>503</code> timeouts (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-3-oauth2-oidc">Lesson 2.3</a>); and ACL group allowlists, right-to-left <code>X-Forwarded-For</code> IP restriction, plus Zero Trust TLS 1.3 mutual TLS (mTLS) with caller <code>CN</code> allowlisting (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>).</p>

<h3>Context &amp; real-world ticket (GW-205)</h3>
<p>Imagine your third week on an internship backend team. Security just ran a pre-launch audit on a brand-new internal portal — <strong>Campus Clinic &amp; Pharmacy Hub</strong> — which puts one API Gateway in front of two services: <strong><code>pharmacy-node</code></strong> (a Node.js service serving lobby kiosks and student/doctor prescriptions) and <strong><code>clinic-spring</code></strong> (a Spring Boot medical-records and emergency-quarantine service). Picture a multi-floor hospital wing with one front reception desk: delivery kiosks show a company badge at the desk (API key, kept off the hallway sign-in sheet), students and doctors tap a signed smart card with an expiry date (JWT), external visitors hold an opaque guest pass that reception verifies by phone with the central ID office and swaps for a short-lived internal slip (OIDC Introspection + Phantom Token), the quarantine floor is restricted to the <code>clinic-admins</code> badge group entering only through the internal bridge elevator (ACL + IP restriction), and the records room behind the desk has a two-way badge lock that opens only for the reception desk itself — never for a neighbour from billing sneaking through the back stair (mTLS + <code>CN</code> allowlist).</p>
<p>The draft gateway fails nine out of ten audit checks: API keys leak through <code>?apikey=</code> and downstream headers, expired and wrong-audience JWTs pass straight to Node.js, a student spoofing <code>X-User-Role: doctor</code> reads another student&#39;s prescription, rotating to a new JWKS key breaks logins, revoked opaque tokens return <code>200 OK</code> because the gateway only checked the IdP&#39;s HTTP status, an IdP timeout fails OPEN, a lobby kiosk activates emergency clinic quarantine, an external attacker bypasses the IP check with a forged left-hand <code>X-Forwarded-For</code> header, and anyone on the LAN can call <code>clinic-spring</code> directly without mTLS. Your team lead assigns you ticket <strong>GW-205</strong>: <em>"Close all nine Chapter 2 vulnerabilities until the 10-point grader passes, prove every defense with a live <code>curl</code> and mTLS backdoor audit, and ship the matching Kong OSS <code>kong:3.9</code> DB-less bundle."</em></p>

<div class="note-ct"><strong>Real incidents behind checks in this lab:</strong> a very common mishap is running local dev/test with a production R2 key dropped test files into the live bucket and sent real automated emails — a textbook reason to isolate keys and credentials strictly by environment (with non-production sandboxes for storage and email). In the wider industry, the <strong>April 2022 GitHub OAuth token theft</strong> (via compromised third-party Heroku and Travis CI integrations, documented in GitHub&#39;s security advisory) proved why narrow scopes, short-lived tokens, and fast revocation matter, while <strong>Meta&#39;s 04/10/2021 outage</strong> (documented on Meta Engineering&#39;s blog) showed why strict access/network changes need automated negative and positive tests before rollout.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Edge &amp; Identity Normalization</span><span class="lz-v">Client / <code>curl</code> hits Proxy (<code>127.0.0.1:21430</code> starter / <code>:21435</code> reference / <code>:8000</code> Kong). The Node.js gateway strips ALL incoming <code>X-User-*</code>, <code>X-Consumer-*</code>, <code>X-Credential-Identifier</code>, <code>x-api-key</code>, and <code>Authorization</code> headers by prefix before route logic runs; on Kong OSS, <code>request-transformer</code> does not support wildcards, so every header name must be listed explicitly in <code>remove.headers</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Authentication (401)</span><span class="lz-v">API key via header only (<code>key_in_query: false</code>, SHA-256 + <code>timingSafeEqual</code>, dual-key rotation) · RS256 JWT (<code>exp</code>, <code>iss</code>, <code>aud</code>, JWKS rotation + cooldown) · RFC 7662 Introspection (<code>active === true</code>, SHA-256 Redis cache, fail-closed <code>503</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Coarse Authorization (403)</span><span class="lz-v">ACL allowlist (<code>clinic-admins</code>), OAuth <code>scope</code> check (<code>records:read</code>), and right-to-left <code>X-Forwarded-For</code> CIDR check (<code>10.80.0.0/24</code>) through <code>TRUSTED_PROXIES</code> only.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Zero Trust Upstream &amp; BOLA</span><span class="lz-v">Node.js <code>pharmacy-node</code> enforces object ownership (<code>403 FORBIDDEN_BOLA</code>); Spring Boot <code>clinic-spring</code> demands TLS 1.3 mTLS signed by Internal CA + <code>peerCert.subject.CN === 'clinic-gateway'</code> + short-lived internal Phantom JWT.</span></div>
</div>

<h3>📋 Lab requirements (10 checks across all 4 Chapter 2 lessons)</h3>
<ol>
  <li><strong>Predict before running:</strong> read <code>chay/api-gateway-2-5-lab/01-starter-ch2-auth-gateway.mjs</code> first and predict which of <code>A1</code>–<code>A10</code> will pass or fail, then run it to confirm the baseline <code>1/10</code> score.</li>
  <li><strong>Harden API keys &amp; dual-key rotation (<code>A1</code>, <code>A2</code> — Lesson 2.1):</strong> reject <code>?apikey=</code> in the query string (<code>401</code>), strip <code>x-api-key</code> before forwarding to <code>pharmacy-node</code> (<code>hide_credentials: true</code>), store hashed keys per consumer so <code>kiosk-lobby</code> can hold <code>cl_live_kiosk_01</code> and <code>cl_live_kiosk_02</code> simultaneously, compare hashes with <code>crypto.timingSafeEqual</code>, and ensure revoking <code>cl_live_kiosk_01</code> leaves <code>cl_live_kiosk_02</code> and <code>clinic-admin-bot</code> unaffected.</li>
  <li><strong>Harden RS256 JWT, header stripping &amp; JWKS rotation (<code>A3</code>, <code>A4</code>, <code>A5</code> — Lesson 2.2):</strong> reject <code>?jwt=</code>, enforce RS256 signature + <code>exp</code> + <code>iss</code> + <code>aud === 'clinic-api'</code> with <code>0</code> upstream hits on bad tokens; strip ALL client-supplied <code>X-User-*</code>/<code>X-Consumer-*</code> headers on BOTH <code>/api/pharmacy/public-hours</code> and <code>/api/pharmacy/prescriptions/:id</code> so student <code>sv-101</code> spoofing <code>x-user-role: doctor</code> receives <code>403 FORBIDDEN_BOLA</code> on <code>rx-202</code>; and dynamically fetch JWKS for <code>kid: 'cl-rs-2026-02'</code> with a cooldown (5 s) so repeated unknown attacker <code>kid</code>s cannot DoS the IdP.</li>
  <li><strong>Harden OIDC Introspection, Phantom Token &amp; fail-closed timeout (<code>A6</code>, <code>A7</code> — Lesson 2.3):</strong> inspect <code>body.active === true</code>, <code>iss</code>, <code>aud</code> (<code>401</code> on failure) and <code>scope</code> containing <code>records:read</code> (<code>403 insufficient_scope</code>); cache active records in real Redis under a <strong>SHA-256 hashed key</strong> (never the raw opaque token!) with TTL capped at <code>min(30, exp - now)</code>; swap the opaque token for a short-lived internal RS256 Phantom Token (<code>iss: 'clinic-gateway-internal'</code>); and fail <strong>CLOSED</strong> with <code>503</code> (0 upstream hits) when IdP introspection exceeds <code>250 ms</code>.</li>
  <li><strong>Harden ACL allowlist, right-to-left IP restriction &amp; TLS 1.3 mTLS (<code>A8</code>, <code>A9</code>, <code>A10</code> — Lesson 2.4):</strong> block <code>kiosk-lobby</code> (group <code>kiosks</code>) on <code>POST /api/clinic/admin/quarantine</code> with <code>403</code> (0 upstream hits); parse <code>X-Forwarded-For</code> from <strong>right to left</strong> only when the peer is in <code>TRUSTED_PROXIES</code> (<code>10.0.0.10</code>) before matching <code>10.80.0.0/24</code>; and enable strict TLS 1.3 mTLS (<code>rejectUnauthorized: true</code> + Internal CA + client cert <code>CN=clinic-gateway</code> on the gateway, plus <code>requestCert: true</code> + <code>rejectUnauthorized: true</code> + <code>CN === 'clinic-gateway'</code> allowlist on <code>clinic-spring</code>) so direct no-cert calls fail the TLS handshake and sibling container <code>CN=billing-worker</code> gets <code>403 FORBIDDEN_CALLER_CN</code>.</li>
  <li><strong>Audit with live <code>curl</code> + mTLS backdoor probes, review Kong 3.9 DB-less &amp; ship Milestone 2:</strong> run the red-team audit script, map every OSS plugin cleanly to <code>kong.yml</code> + <code>docker-compose.yml</code>, and tag <code>milestone-2</code> in your ongoing project repo.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">Strip &amp; Authenticate</span><span class="lz-d">Drop all client <code>X-User-*</code>/<code>X-Consumer-*</code>. Reject query tokens. Verify API key hash, RS256 JWT (<code>exp</code>/<code>aud</code>/JWKS), or RFC 7662 <code>active === true</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">Authorize Coarse Policy</span><span class="lz-d">Check <code>scope</code> (<code>403</code>), ACL group allowlist (<code>clinic-admins</code>), and real client IP extracted right-to-left via <code>TRUSTED_PROXIES</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">Swap &amp; Dial mTLS</span><span class="lz-d">Hide external API keys; swap opaque tokens for short-lived Phantom JWTs; open TLS 1.3 mTLS with <code>tls_verify: true</code> and <code>CN=clinic-gateway</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4</span><span class="lz-t">Verify Backdoor &amp; BOLA</span><span class="lz-d">Upstream rejects missing/rogue certs at TLS handshake, blocks sibling <code>CN=billing-worker</code> with <code>403</code>, and enforces per-record ownership (<code>403 BOLA</code>).</span></div>
</div>

<h3>▶️ Runnable starter code — sample topic “Campus Clinic &amp; Pharmacy Hub”</h3>
<p class="note-ct"><strong>Note on sample topic, prerequisites &amp; measurement environment:</strong> the starter and reference solution intentionally use <em>Campus Clinic &amp; Pharmacy Hub</em> — NOT LabFlow Front Door or any of the four suggested course tracks — so you practise every Chapter 2 defense without a copy-paste answer for your own project. All Node.js, OpenSSL, Redis, and <code>curl</code> outputs below were captured verbatim on the authoring machine (macOS arm64, Node v22.23.3, OpenSSL 4.1.0, Redis 8.2.2 — single local run; timings or JWT signatures will differ on your computer). <strong>Running standalone on your own machine</strong> (outside this repo without <code>cong-cu/redis-tam.mjs</code>): make sure <strong>Node.js 22+</strong> and <strong><code>openssl</code></strong> are available in your <code>PATH</code> (check with <code>openssl version</code>; macOS/Linux include it, Windows users can run inside Git Bash or WSL2), install <code>ioredis</code> in your working folder with <code>npm init -y &amp;&amp; npm i ioredis</code> (otherwise Node throws <code>ERR_MODULE_NOT_FOUND</code>), start Redis via <code>docker run --rm -p 6379:6379 redis:7-alpine</code>, and run <code>REDIS_URL=redis://127.0.0.1:6379 node 01-starter-ch2-auth-gateway.mjs</code>.</p>

<pre><code class="language-javascript">// chay/api-gateway-2-5-lab/01-starter-ch2-auth-gateway.mjs
// Starter Lab 2: "Campus Clinic &amp; Pharmacy Hub" — Chapter 2 Auth &amp; Zero Trust Gateway.
// 9 intentional Chapter 2 security bugs (A2-A10) to diagnose and fix.
// Run with Node 22+ and &#96;openssl&#96; in PATH:
//   node chay/api-gateway-2-5-lab/01-starter-ch2-auth-gateway.mjs
// On your own machine outside this repo (without cong-cu/redis-tam.mjs):
//   npm init -y &amp;&amp; npm i ioredis
//   docker run --rm -p 6379:6379 redis:7-alpine
//   REDIS_URL=redis://127.0.0.1:6379 node 01-starter-ch2-auth-gateway.mjs

import http from 'node:http';
import https from 'node:https';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';

const PORT_PROXY = 21430;
const PORT_PHARMACY = 21431;
const PORT_CLINIC_MTLS = 21432;
const PORT_IDP = 21433;
const PORT_REDIS = 21434;

const EXPECTED_ISS = 'https://idp.campus.local';
const EXPECTED_AUD = 'clinic-api';
const TRUSTED_PROXY_IP = '10.0.0.10';
// LOCALHOST TEST HARNESS ONLY: on 127.0.0.1 every TCP peer is 127.0.0.1, so the grader
// simulates trusted vs untrusted peer IPs via x-simulated-peer-ip ONLY when this flag is true.
// Production code MUST NEVER read x-simulated-peer-ip — ALWAYS use req.socket.remoteAddress!
const ENABLE_TEST_PEER_SIMULATION = true;

const killer = setTimeout(() =&gt; {
  console.error('TIMEOUT: forcing exit after 18s');
  process.exit(1);
}, 18_000);
killer.unref();

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt; new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

const readBody = (req) =&gt;
  new Promise((resolve) =&gt; {
    const chunks = [];
    req.on('data', (c) =&gt; chunks.push(c));
    req.on('end', () =&gt; resolve(Buffer.concat(chunks).toString('utf8')));
  });

function b64url(input) {
  return Buffer.from(input).toString('base64url');
}

function sha256Hex(str) {
  return crypto.createHash('sha256').update(str).digest('hex');
}

// ---- 1. PKI helper (real X.509 certs via openssl for mTLS) ----
function openssl(args) {
  execFileSync('openssl', args, { stdio: 'pipe' });
}

function generatePki(dir) {
  const f = (name) =&gt; path.join(dir, name);
  openssl(['req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes',
    '-keyout', f('ca.key'), '-out', f('ca.crt'), '-days', '1', '-subj', '/CN=Clinic-Internal-CA']);

  fs.writeFileSync(f('srv.ext'), 'subjectAltName=IP:127.0.0.1,DNS:localhost&#92;nextendedKeyUsage=serverAuth&#92;n');
  openssl(['req', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes',
    '-keyout', f('srv.key'), '-out', f('srv.csr'), '-subj', '/CN=clinic-spring']);
  openssl(['x509', '-req', '-in', f('srv.csr'), '-CA', f('ca.crt'), '-CAkey', f('ca.key'),
    '-CAcreateserial', '-out', f('srv.crt'), '-days', '1', '-extfile', f('srv.ext')]);

  fs.writeFileSync(f('cli.ext'), 'extendedKeyUsage=clientAuth&#92;n');
  const mintClient = (prefix, cn, caCrt, caKey) =&gt; {
    openssl(['req', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes',
      '-keyout', f(&#96;&#36;{prefix}.key&#96;), '-out', f(&#96;&#36;{prefix}.csr&#96;), '-subj', &#96;/CN=&#36;{cn}&#96;]);
    openssl(['x509', '-req', '-in', f(&#96;&#36;{prefix}.csr&#96;), '-CA', caCrt, '-CAkey', caKey,
      '-CAcreateserial', '-out', f(&#96;&#36;{prefix}.crt&#96;), '-days', '1', '-extfile', f('cli.ext')]);
    return { cert: fs.readFileSync(f(&#96;&#36;{prefix}.crt&#96;)), key: fs.readFileSync(f(&#96;&#36;{prefix}.key&#96;)) };
  };

  const gwCert = mintClient('gw', 'clinic-gateway', f('ca.crt'), f('ca.key'));
  const billingWorker = mintClient('worker', 'billing-worker', f('ca.crt'), f('ca.key'));

  return {
    ca: fs.readFileSync(f('ca.crt')),
    srvCert: fs.readFileSync(f('srv.crt')),
    srvKey: fs.readFileSync(f('srv.key')),
    gwCert,
    billingWorker,
  };
}

// ---- 2. RS256 keys for IdP (2 kids for rotation, exported as RFC 7517 JWK) ----
const idpKey1 = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const idpKey2 = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwkPub1 = { ...idpKey1.publicKey.export({ format: 'jwk' }), kid: 'cl-rs-2026-01', use: 'sig', alg: 'RS256' };
const jwkPub2 = { ...idpKey2.publicKey.export({ format: 'jwk' }), kid: 'cl-rs-2026-02', use: 'sig', alg: 'RS256' };

function signRs256(payload, privKey, kid) {
  const h = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid }));
  const p = b64url(JSON.stringify(payload));
  const sig = crypto.createSign('RSA-SHA256').update(&#96;&#36;{h}.&#36;{p}&#96;).sign(privKey).toString('base64url');
  return &#96;&#36;{h}.&#36;{p}.&#36;{sig}&#96;;
}

function verifyRs256Sig(token, pubKey) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  const [h, p, s] = parts;
  const header = JSON.parse(Buffer.from(h, 'base64url').toString('utf8'));
  if (header.alg !== 'RS256') return null;
  const ok = crypto.createVerify('RSA-SHA256').update(&#96;&#36;{h}.&#36;{p}&#96;).verify(pubKey, Buffer.from(s, 'base64url'));
  if (!ok) return null;
  const payload = JSON.parse(Buffer.from(p, 'base64url').toString('utf8'));
  return { header, payload };
}

function rawHttp(port, { method = 'GET', path: reqPath = '/', headers = {}, body = null, timeout = 3000 } = {}) {
  return new Promise((resolve, reject) =&gt; {
    const reqHeaders = { ...headers };
    if (body !== null &amp;&amp; reqHeaders['content-length'] === undefined) {
      reqHeaders['content-length'] = Buffer.byteLength(body);
    }
    const req = http.request({ host: '127.0.0.1', port, method, path: reqPath, headers: reqHeaders, timeout }, (res) =&gt; {
      const chunks = [];
      res.on('data', (c) =&gt; chunks.push(c));
      res.on('end', () =&gt; {
        const text = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try { json = JSON.parse(text); } catch {}
        resolve({ status: res.statusCode, headers: res.headers, text, json });
      });
    });
    req.on('timeout', () =&gt; req.destroy(new Error('HTTP_TIMEOUT')));
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

function rawHttps(port, { method = 'GET', path: reqPath = '/', headers = {}, body = null, tls = {} } = {}) {
  return new Promise((resolve, reject) =&gt; {
    const reqHeaders = { ...headers };
    if (body !== null &amp;&amp; reqHeaders['content-length'] === undefined) {
      reqHeaders['content-length'] = Buffer.byteLength(body);
    }
    const req = https.request(
      { host: '127.0.0.1', port, method, path: reqPath, headers: reqHeaders, timeout: 3000, ...tls },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try { json = JSON.parse(text); } catch {}
          resolve({ status: res.statusCode, headers: res.headers, text, json });
        });
      }
    );
    req.on('timeout', () =&gt; req.destroy(new Error('HTTPS_TIMEOUT')));
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

// ---- 3. Mock IdP (JWKS + RFC 7662 Introspection) ----
const idpState = {
  jwksCalls: 0,
  introspectCalls: 0,
  slowIntrospect: false,
  publishKey2: true,
};

const opaqueTokens = {
  op_valid_student: {
    active: true,
    sub: 'sv-101',
    role: 'student',
    iss: EXPECTED_ISS,
    aud: EXPECTED_AUD,
    scope: 'openid records:read',
    exp: Math.floor(Date.now() / 1000) + 300,
  },
  op_revoked: { active: false },
  op_wrong_scope: {
    active: true,
    sub: 'sv-101',
    role: 'student',
    iss: EXPECTED_ISS,
    aud: EXPECTED_AUD,
    scope: 'openid profile',
    exp: Math.floor(Date.now() / 1000) + 300,
  },
  op_timeout_probe: {
    active: true,
    sub: 'sv-101',
    role: 'student',
    iss: EXPECTED_ISS,
    aud: EXPECTED_AUD,
    scope: 'openid records:read',
    exp: Math.floor(Date.now() / 1000) + 300,
  },
};

const idpServer = http.createServer(async (req, res) =&gt; {
  if (req.method === 'GET' &amp;&amp; req.url === '/.well-known/jwks.json') {
    idpState.jwksCalls += 1;
    // Standard RFC 7517 JWKS payload: { keys: [ { kty, kid, use, alg, n, e }, ... ] }
    const keys = [jwkPub1];
    if (idpState.publishKey2) keys.push(jwkPub2);
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ keys }));
    return;
  }
  if (req.method === 'POST' &amp;&amp; req.url === '/oauth/introspect') {
    idpState.introspectCalls += 1;
    if (idpState.slowIntrospect) {
      await new Promise((r) =&gt; setTimeout(r, 600));
    }
    const raw = await readBody(req);
    const params = new URLSearchParams(raw);
    const tok = params.get('token') || '';
    const record = opaqueTokens[tok] || { active: false };
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(record));
    return;
  }
  res.writeHead(404).end();
});

// ---- 4. Upstream 1: Node.js Pharmacy Service ----
const pharmacyHits = { total: 0 };
const prescriptions = {
  'rx-101': { id: 'rx-101', owner: 'sv-101', drug: 'Paracetamol 500mg' },
  'rx-202': { id: 'rx-202', owner: 'sv-202', drug: 'Amoxicillin 500mg' },
};

const pharmacyServer = http.createServer((req, res) =&gt; {
  pharmacyHits.total += 1;
  const [pathname] = req.url.split('?');

  if (pathname === '/public-hours') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        service: 'pharmacy-node',
        hours: '07:30-17:30',
        seenUserRole: req.headers['x-user-role'] ?? null,
      })
    );
    return;
  }

  if (pathname === '/meds') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        service: 'pharmacy-node',
        consumerUsername: req.headers['x-consumer-username'] ?? null,
        receivedApiKeyHeader: req.headers['x-api-key'] ?? null,
        meds: ['Paracetamol', 'Vitamin C'],
      })
    );
    return;
  }

  if (pathname.startsWith('/prescriptions/')) {
    const id = pathname.split('/')[2];
    const rx = prescriptions[id];
    const uid = req.headers['x-user-id'] ?? '';
    const roleHeader = String(req.headers['x-user-role'] ?? '');
    const roles = roleHeader.split(',').map((s) =&gt; s.trim()).filter(Boolean);
    if (!rx) {
      res.writeHead(404, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'NOT_FOUND' }));
      return;
    }
    if (!roles.includes('doctor') &amp;&amp; rx.owner !== uid) {
      res.writeHead(403, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'FORBIDDEN_BOLA', owner: rx.owner, caller: uid }));
      return;
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ service: 'pharmacy-node', prescription: rx, caller: uid, roles }));
    return;
  }

  res.writeHead(404).end();
});

// ---- 5. Upstream 2: Spring Boot Clinic Service (Starter has weak mTLS!) ----
const clinicHits = { total: 0 };

function createStarterClinicServer(pki) {
  // BUG (TODO A10): rejectUnauthorized: false lets unauthenticated direct calls through,
  // and no CN allowlist blocks sibling containers (e.g., billing-worker)!
  return https.createServer(
    { key: pki.srvKey, cert: pki.srvCert, ca: pki.ca, requestCert: true, rejectUnauthorized: false, minVersion: 'TLSv1.3' },
    async (req, res) =&gt; {
      clinicHits.total += 1;
      const peerCert = req.socket.getPeerCertificate();
      const callerCN = peerCert?.subject?.CN ?? null;
      const tlsProtocol = req.socket.getProtocol();
      const [pathname] = req.url.split('?');

      if (pathname === '/v1/records/rec-101') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(
          JSON.stringify({
            service: 'clinic-spring',
            recordId: 'rec-101',
            receivedAuthHeader: req.headers['authorization'] ?? null,
            tlsAuthorized: req.socket.authorized,
            tlsProtocol,
            callerCN,
          })
        );
        return;
      }

      if (req.method === 'POST' &amp;&amp; pathname === '/v1/admin/quarantine') {
        await readBody(req);
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(
          JSON.stringify({
            service: 'clinic-spring',
            quarantine: 'ACTIVATED',
            consumer: req.headers['x-consumer-username'] ?? null,
            tlsAuthorized: req.socket.authorized,
            tlsProtocol,
            callerCN,
          })
        );
        return;
      }

      res.writeHead(404).end();
    }
  );
}

// ---- 6. Starter Consumer &amp; Key Store (BUG A2: only 1 plaintext string key per consumer!) ----
// TODO (A2): migrate to hashed keys array:
//   keys: [{ id: 'k1', hash: ..., revoked: false }, { id: 'k2', hash: ..., revoked: false }]
const consumers = [
  { username: 'kiosk-lobby', customId: 'kiosk-01', groups: ['kiosks'], key: 'cl_live_kiosk_01' },
  { username: 'clinic-admin-bot', customId: 'admin-01', groups: ['clinic-admins'], key: 'cl_live_admin_01' },
];

// Used by grader A2 to verify isolated key revocation once you migrate to &#96;keys: [{ id, hash, revoked }]&#96;
function revokeKey(username, credId) {
  const c = consumers.find((x) =&gt; x.username === username);
  const k = Array.isArray(c?.keys) ? c.keys.find((x) =&gt; x.id === credId) : null;
  if (k) k.revoked = true;
}

// BUG (TODO A5): static 1-key map — never fetches cl-rs-2026-02 from RFC 7517 JWKS!
const staticJwks = { 'cl-rs-2026-01': idpKey1.publicKey };

function createStarterGateway(redis) {
  return http.createServer(async (req, res) =&gt; {
    const urlObj = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT_PROXY}&#96;);
    const pathname = urlObj.pathname;

    // Route 1: Public pharmacy hours
    if (req.method === 'GET' &amp;&amp; pathname === '/api/pharmacy/public-hours') {
      // BUG (TODO A4): forwards client-supplied x-user-role straight to backend!
      const up = await rawHttp(PORT_PHARMACY, {
        path: '/public-hours',
        headers: req.headers['x-user-role'] ? { 'x-user-role': req.headers['x-user-role'] } : {},
      });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    // Route 2: API key protected pharmacy inventory
    if (req.method === 'GET' &amp;&amp; pathname === '/api/pharmacy/meds') {
      // BUG (TODO A2): accepts ?apikey= in query string AND forwards x-api-key downstream!
      const key = req.headers['x-api-key'] || urlObj.searchParams.get('apikey') || '';
      const consumer = consumers.find((c) =&gt; c.key === key);
      if (!consumer) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      const fwdHeaders = { 'x-consumer-username': consumer.username };
      if (req.headers['x-api-key']) fwdHeaders['x-api-key'] = req.headers['x-api-key'];
      const up = await rawHttp(PORT_PHARMACY, { path: '/meds', headers: fwdHeaders });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    // Route 3: JWT RS256 protected prescriptions
    if (req.method === 'GET' &amp;&amp; pathname.startsWith('/api/pharmacy/prescriptions/')) {
      // BUG (TODO A3): accepts ?jwt=, forgets exp &amp; aud validation!
      const auth = String(req.headers['authorization'] || '');
      const tok = auth.startsWith('Bearer ') ? auth.slice(7) : (urlObj.searchParams.get('jwt') || '');
      let verified = null;
      try {
        const hdr = JSON.parse(Buffer.from(tok.split('.')[0] || '', 'base64url').toString('utf8'));
        const pub = staticJwks[hdr.kid];
        if (pub) verified = verifyRs256Sig(tok, pub);
      } catch {}
      if (!verified) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      // BUG (TODO A4): merges client's spoofed x-user-role instead of stripping &amp; overwriting!
      const spoofedRole = req.headers['x-user-role'];
      const finalRole = spoofedRole ? &#96;&#36;{spoofedRole}, &#36;{verified.payload.role}&#96; : verified.payload.role;
      const rxPath = pathname.replace('/api/pharmacy', '');
      const up = await rawHttp(PORT_PHARMACY, {
        path: rxPath,
        headers: { 'x-user-id': verified.payload.sub, 'x-user-role': finalRole },
      });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    // Route 4: OIDC Introspection + Redis cache + Phantom Token -&gt; clinic-spring
    if (req.method === 'GET' &amp;&amp; pathname === '/api/clinic/records/rec-101') {
      const auth = String(req.headers['authorization'] || '');
      const opaque = auth.startsWith('Bearer ') ? auth.slice(7) : '';
      if (!opaque) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      // BUG (TODO A6): stores RAW opaque token directly as Redis key!
      const cacheKey = &#96;introspect:&#36;{opaque}&#96;;
      let cached = await redis.get(cacheKey);
      let info = cached ? JSON.parse(cached) : null;
      if (!info) {
        try {
          const idpRes = await rawHttp(PORT_IDP, {
            method: 'POST',
            path: '/oauth/introspect',
            headers: { 'content-type': 'application/x-www-form-urlencoded' },
            body: &#96;token=&#36;{encodeURIComponent(opaque)}&#96;,
            timeout: 250,
          });
          // BUG (TODO A6): trusts HTTP 200 without checking body.active === true or scope!
          if (idpRes.status === 200) {
            info = idpRes.json;
            await redis.set(cacheKey, JSON.stringify(info), 'EX', 30);
          }
        } catch {
          // BUG (TODO A7): FAIL-OPEN when IdP times out!
          info = { active: true, sub: 'fallback-open', role: 'student' };
        }
      }
      // BUG (TODO A6 &amp; A10): forwards raw opaque token AND calls clinic-spring without mTLS verify/client cert!
      const up = await rawHttps(PORT_CLINIC_MTLS, {
        path: '/v1/records/rec-101',
        headers: { authorization: &#96;Bearer &#36;{opaque}&#96; },
        tls: { rejectUnauthorized: false },
      });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    // Route 5: Admin quarantine (needs key-auth + ACL + IP restriction + mTLS)
    if (req.method === 'POST' &amp;&amp; pathname === '/api/clinic/admin/quarantine') {
      const key = req.headers['x-api-key'] || '';
      const consumer = consumers.find((c) =&gt; c.key === key);
      if (!consumer) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      // BUG (TODO A8): missing ACL allowlist check ('clinic-admins')!
      // BUG (TODO A9): reads X-Forwarded-For from LEFT (index 0) and ignores trusted peer!
      // Note: when fixing A9, read peerIp from req.socket.remoteAddress (use x-simulated-peer-ip
      // ONLY when ENABLE_TEST_PEER_SIMULATION is true for this localhost grader).
      const xff = String(req.headers['x-forwarded-for'] || '');
      const clientIp = xff.split(',')[0].trim();
      if (!clientIp.startsWith('10.80.0.')) {
        res.writeHead(403, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Your IP address is not allowed' }));
        return;
      }
      // BUG (TODO A10): no mTLS client cert, rejectUnauthorized: false!
      const up = await rawHttps(PORT_CLINIC_MTLS, {
        method: 'POST',
        path: '/v1/admin/quarantine',
        headers: { 'x-consumer-username': consumer.username },
        body: '{}',
        tls: { rejectUnauthorized: false },
      });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no Route matched with those values' }));
  });
}

// ---- 7. Built-in 10-point Chapter 2 Lab Grader (A1-A10) ----
async function runGrader(redis, pki) {
  let score = 0;
  const check = (id, title, passed, detail) =&gt; {
    if (passed) score += 1;
    console.log(&#96;[&#36;{passed ? 'PASS' : 'FAIL'}] (&#36;{passed ? 1 : 0}/1) &#36;{id} &#36;{title} -&gt; &#36;{detail}&#96;);
  };

  // A1: Baseline API key auth via header (missing key -&gt; 401, valid header -&gt; 200)
  const a1NoKey = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/meds' });
  const a1Ok = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_kiosk_01' } });
  check(
    'A1',
    'API key via header authenticates consumer &amp; blocks missing key (401)',
    a1NoKey.status === 401 &amp;&amp; a1Ok.status === 200 &amp;&amp; a1Ok.json?.consumerUsername === 'kiosk-lobby',
    &#96;noKey=&#36;{a1NoKey.status}, valid=&#36;{a1Ok.status}, consumer=&#36;{a1Ok.json?.consumerUsername ?? 'none'}&#96;
  );

  // A2: Reject ?apikey=, hide_credentials downstream, dual-key rotation &amp; isolated revoke
  const a2Query = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/meds?apikey=cl_live_kiosk_01' });
  const a2Hidden = a1Ok.json?.receivedApiKeyHeader === null;
  const a2Key2Before = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_kiosk_02' } });
  revokeKey('kiosk-lobby', 'k1');
  const a2Key1After = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_kiosk_01' } });
  const a2Key2After = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_kiosk_02' } });
  const a2AdminUnaffected = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_admin_01' } });
  check(
    'A2',
    'Block ?apikey=, hide_credentials downstream, dual-key rotation &amp; isolated revoke',
    a2Query.status === 401 &amp;&amp; a2Hidden &amp;&amp; a2Key2Before.status === 200 &amp;&amp; a2Key1After.status === 401 &amp;&amp; a2Key2After.status === 200 &amp;&amp; a2AdminUnaffected.status === 200,
    &#96;queryStatus=&#36;{a2Query.status}, leakedKeyHeader=&#36;{a1Ok.json?.receivedApiKeyHeader ?? 'null'}, oldAfterRevoke=&#36;{a2Key1After.status}, newAfterRevoke=&#36;{a2Key2After.status}, otherConsumer=&#36;{a2AdminUnaffected.status}&#96;
  );

  // A3: JWT RS256 checks exp, aud, and rejects ?jwt=
  const now = Math.floor(Date.now() / 1000);
  const jwtExpired = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: EXPECTED_AUD, exp: now - 60 }, idpKey1.privateKey, 'cl-rs-2026-01');
  const jwtWrongAud = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: 'library-api', exp: now + 300 }, idpKey1.privateKey, 'cl-rs-2026-01');
  const jwtValid = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: EXPECTED_AUD, exp: now + 300 }, idpKey1.privateKey, 'cl-rs-2026-01');
  const hitsBeforeA3 = pharmacyHits.total;
  const rExp = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtExpired}&#96; } });
  const rAud = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtWrongAud}&#96; } });
  const rQry = await rawHttp(PORT_PROXY, { path: &#96;/api/pharmacy/prescriptions/rx-101?jwt=&#36;{jwtValid}&#96; });
  const badHitsA3 = pharmacyHits.total - hitsBeforeA3;
  const rOk = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtValid}&#96; } });
  check(
    'A3',
    'JWT RS256 enforces exp, aud, blocks ?jwt= with 0 upstream hits',
    rExp.status === 401 &amp;&amp; rAud.status === 401 &amp;&amp; rQry.status === 401 &amp;&amp; badHitsA3 === 0 &amp;&amp; rOk.status === 200,
    &#96;exp=&#36;{rExp.status}, wrongAud=&#36;{rAud.status}, queryJwt=&#36;{rQry.status}, badUpstreamHits=&#36;{badHitsA3}, valid=&#36;{rOk.status}&#96;
  );

  // A4: Strip spoofed X-User-* on public AND protected routes (keeps BOLA 403 intact)
  const rPubSpoof = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/public-hours', headers: { 'x-user-role': 'doctor' } });
  const rBolaSpoof = await rawHttp(PORT_PROXY, {
    path: '/api/pharmacy/prescriptions/rx-202',
    headers: { authorization: &#96;Bearer &#36;{jwtValid}&#96;, 'x-user-role': 'doctor' },
  });
  check(
    'A4',
    'Strip spoofed X-User-* everywhere &amp; preserve 403 BOLA in backend',
    rPubSpoof.json?.seenUserRole === null &amp;&amp; rBolaSpoof.status === 403 &amp;&amp; rBolaSpoof.json?.error === 'FORBIDDEN_BOLA',
    &#96;publicSeenRole=&#36;{rPubSpoof.json?.seenUserRole ?? 'null'}, rx202Status=&#36;{rBolaSpoof.status}, err=&#36;{rBolaSpoof.json?.error ?? 'LEAKED'}&#96;
  );

  // A5: JWKS key rotation by kid (cl-rs-2026-02) + unknown kid cooldown DoS guard
  const jwtK2 = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: EXPECTED_AUD, exp: now + 300 }, idpKey2.privateKey, 'cl-rs-2026-02');
  const jwtBogus = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: EXPECTED_AUD, exp: now + 300 }, idpKey2.privateKey, 'attacker-kid-999');
  const rK2 = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtK2}&#96; } });
  const jwksBeforeBogus = idpState.jwksCalls;
  await rawHttp(PORT_PROXY, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtBogus}&#96; } });
  await rawHttp(PORT_PROXY, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtBogus}&#96; } });
  const rBogus3 = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtBogus}&#96; } });
  const jwksDelta = idpState.jwksCalls - jwksBeforeBogus;
  check(
    'A5',
    'JWKS rotation accepts cl-rs-2026-02 &amp; cooldown caps unknown-kid fetches',
    rK2.status === 200 &amp;&amp; rBogus3.status === 401 &amp;&amp; jwksDelta &lt;= 1,
    &#96;key2Status=&#36;{rK2.status}, bogusStatus=&#36;{rBogus3.status}, jwksCallsOn3Bogus=&#36;{jwksDelta}&#96;
  );

  // A6: RFC 7662 Introspection (active:false-&gt;401, scope-&gt;403, Redis SHA-256 cache, Phantom Token)
  const rRev = await rawHttp(PORT_PROXY, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_revoked' } });
  const rScope = await rawHttp(PORT_PROXY, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_wrong_scope' } });
  const idpBeforeValid = idpState.introspectCalls;
  const rInt1 = await rawHttp(PORT_PROXY, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_valid_student' } });
  const rInt2 = await rawHttp(PORT_PROXY, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_valid_student' } });
  const idpDeltaValid = idpState.introspectCalls - idpBeforeValid;
  const allKeys = await redis.keys('*');
  const leakedRawKey = allKeys.some((k) =&gt; k.includes('op_valid_student'));
  const upAuth = String(rInt1.json?.receivedAuthHeader || '');
  const isPhantomJwt = upAuth.startsWith('Bearer ') &amp;&amp; upAuth.slice(7).split('.').length === 3 &amp;&amp; !upAuth.includes('op_valid_student');
  check(
    'A6',
    'Introspection checks active+scope, caches by SHA-256 in Redis &amp; swaps Phantom Token',
    rRev.status === 401 &amp;&amp; rScope.status === 403 &amp;&amp; rInt1.status === 200 &amp;&amp; rInt2.status === 200 &amp;&amp; idpDeltaValid === 1 &amp;&amp; !leakedRawKey &amp;&amp; isPhantomJwt,
    &#96;revoked=&#36;{rRev.status}, badScope=&#36;{rScope.status}, idpCalls=&#36;{idpDeltaValid}, rawInRedisKey=&#36;{leakedRawKey}, phantomJwt=&#36;{isPhantomJwt}&#96;
  );

  // A7: Fail-closed 503 when IdP Introspection times out
  idpState.slowIntrospect = true;
  const clinicBeforeA7 = clinicHits.total;
  const rTimeout = await rawHttp(PORT_PROXY, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_timeout_probe' } });
  const clinicDeltaA7 = clinicHits.total - clinicBeforeA7;
  idpState.slowIntrospect = false;
  check(
    'A7',
    'Fail-closed 503 when IdP Introspection times out (0 upstream hits)',
    rTimeout.status === 503 &amp;&amp; clinicDeltaA7 === 0,
    &#96;status=&#36;{rTimeout.status}, clinicHitsAdded=&#36;{clinicDeltaA7}&#96;
  );

  // A8: ACL allowlist blocks kiosks group on admin quarantine (403)
  const clinicBeforeA8 = clinicHits.total;
  const kioskActiveKey = Array.isArray(consumers[0].keys) ? 'cl_live_kiosk_02' : 'cl_live_kiosk_01';
  const rKioskAdmin = await rawHttp(PORT_PROXY, {
    method: 'POST',
    path: '/api/clinic/admin/quarantine',
    headers: { 'x-api-key': kioskActiveKey, 'x-simulated-peer-ip': TRUSTED_PROXY_IP, 'x-forwarded-for': '10.80.0.25' },
    body: '{}',
  });
  const clinicDeltaA8 = clinicHits.total - clinicBeforeA8;
  check(
    'A8',
    'ACL allowlist [clinic-admins] blocks kiosks consumer (403, 0 upstream hits)',
    rKioskAdmin.status === 403 &amp;&amp; clinicDeltaA8 === 0,
    &#96;kioskStatus=&#36;{rKioskAdmin.status}, clinicHitsAdded=&#36;{clinicDeltaA8}&#96;
  );

  // A9: IP restriction parses X-Forwarded-For RIGHT-to-LEFT via trusted proxy
  const rSpoofLeft = await rawHttp(PORT_PROXY, {
    method: 'POST',
    path: '/api/clinic/admin/quarantine',
    headers: { 'x-api-key': 'cl_live_admin_01', 'x-simulated-peer-ip': TRUSTED_PROXY_IP, 'x-forwarded-for': '10.80.0.5, 198.51.100.77' },
    body: '{}',
  });
  const rUntrustedPeer = await rawHttp(PORT_PROXY, {
    method: 'POST',
    path: '/api/clinic/admin/quarantine',
    headers: { 'x-api-key': 'cl_live_admin_01', 'x-simulated-peer-ip': '203.0.113.9', 'x-forwarded-for': '10.80.0.5' },
    body: '{}',
  });
  const rLegitAdmin = await rawHttp(PORT_PROXY, {
    method: 'POST',
    path: '/api/clinic/admin/quarantine',
    headers: { 'x-api-key': 'cl_live_admin_01', 'x-simulated-peer-ip': TRUSTED_PROXY_IP, 'x-forwarded-for': '10.80.0.25' },
    body: '{}',
  });
  check(
    'A9',
    'IP restriction parses XFF right-to-left &amp; rejects untrusted peer spoof',
    rSpoofLeft.status === 403 &amp;&amp; rUntrustedPeer.status === 403 &amp;&amp; rLegitAdmin.status === 200,
    &#96;spoofLeft=&#36;{rSpoofLeft.status}, untrustedPeer=&#36;{rUntrustedPeer.status}, legitAdmin=&#36;{rLegitAdmin.status}&#96;
  );

  // A10: Mutual TLS 1.3 to clinic-spring + block direct no-cert &amp; sibling billing-worker CN
  let directNoCertBlocked = false;
  let directNoCertInfo = 'allowed';
  try {
    const rNoCert = await rawHttps(PORT_CLINIC_MTLS, { path: '/v1/records/rec-101', tls: { ca: pki.ca } });
    directNoCertInfo = &#96;HTTP &#36;{rNoCert.status}&#96;;
  } catch (err) {
    directNoCertBlocked = true;
    directNoCertInfo = err.code || err.message;
  }
  const rSibling = await rawHttps(PORT_CLINIC_MTLS, {
    path: '/v1/records/rec-101',
    tls: { ca: pki.ca, cert: pki.billingWorker.cert, key: pki.billingWorker.key },
  });
  const gwMtlsOk = rLegitAdmin.json?.tlsAuthorized === true &amp;&amp; rLegitAdmin.json?.tlsProtocol === 'TLSv1.3' &amp;&amp; rLegitAdmin.json?.callerCN === 'clinic-gateway';
  check(
    'A10',
    'mTLS TLSv1.3 verified + blocks direct no-cert &amp; sibling CN=billing-worker',
    gwMtlsOk &amp;&amp; directNoCertBlocked &amp;&amp; rSibling.status === 403,
    &#96;gwAuthorized=&#36;{rLegitAdmin.json?.tlsAuthorized}, callerCN=&#36;{rLegitAdmin.json?.callerCN ?? 'null'}, noCert=&#36;{directNoCertInfo}, siblingWorker=&#36;{rSibling.status}&#96;
  );

  console.log(&#96;&#92;nLAB 2 STARTER SCORE: &#36;{score}/10&#96;);
  return score;
}

// ---- Main ----
const pkiDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ch2-lab-starter-'));
const pki = generatePki(pkiDir);
const clinicServer = createStarterClinicServer(pki);
let redisTam = null;
let redis = null;
let gatewayServer = null;

try {
  if (process.env.REDIS_URL) {
    redis = new Redis(process.env.REDIS_URL);
  } else {
    const { batRedisTam } = await import('../../cong-cu/redis-tam.mjs');
    redisTam = await batRedisTam(PORT_REDIS);
    redis = new Redis({ host: '127.0.0.1', port: PORT_REDIS });
  }
  gatewayServer = createStarterGateway(redis);
  await Promise.all([
    listen(idpServer, PORT_IDP),
    listen(pharmacyServer, PORT_PHARMACY),
    listen(clinicServer, PORT_CLINIC_MTLS),
    listen(gatewayServer, PORT_PROXY),
  ]);
  const score = await runGrader(redis, pki);
  process.exitCode = score === 10 ? 0 : 1;
} finally {
  if (gatewayServer) await close(gatewayServer);
  await close(clinicServer);
  await close(pharmacyServer);
  await close(idpServer);
  if (redis) await redis.quit();
  if (redisTam) await redisTam.tat();
  fs.rmSync(pkiDir, { recursive: true, force: true });
}</code></pre>

<p>Running <code>node chay/api-gateway-2-5-lab/01-starter-ch2-auth-gateway.mjs</code> produces this real baseline output (exit code <code>1</code>, score <code>1/10</code> — notice how <code>A2</code>–<code>A4</code> and <code>A6</code>–<code>A10</code> let attacker traffic slip through with <code>200</code>, while <code>A5</code> falsely rejects a valid token signed by the rotated key with <code>401</code>):</p>
<div class="out">[PASS] (1/1) A1 API key via header authenticates consumer &amp; blocks missing key (401) -&gt; noKey=401, valid=200, consumer=kiosk-lobby
[FAIL] (0/1) A2 Block ?apikey=, hide_credentials downstream, dual-key rotation &amp; isolated revoke -&gt; queryStatus=200, leakedKeyHeader=cl_live_kiosk_01, oldAfterRevoke=200, newAfterRevoke=401, otherConsumer=200
[FAIL] (0/1) A3 JWT RS256 enforces exp, aud, blocks ?jwt= with 0 upstream hits -&gt; exp=200, wrongAud=200, queryJwt=200, badUpstreamHits=3, valid=200
[FAIL] (0/1) A4 Strip spoofed X-User-* everywhere &amp; preserve 403 BOLA in backend -&gt; publicSeenRole=doctor, rx202Status=200, err=LEAKED
[FAIL] (0/1) A5 JWKS rotation accepts cl-rs-2026-02 &amp; cooldown caps unknown-kid fetches -&gt; key2Status=401, bogusStatus=401, jwksCallsOn3Bogus=0
[FAIL] (0/1) A6 Introspection checks active+scope, caches by SHA-256 in Redis &amp; swaps Phantom Token -&gt; revoked=200, badScope=200, idpCalls=1, rawInRedisKey=true, phantomJwt=false
[FAIL] (0/1) A7 Fail-closed 503 when IdP Introspection times out (0 upstream hits) -&gt; status=200, clinicHitsAdded=1
[FAIL] (0/1) A8 ACL allowlist [clinic-admins] blocks kiosks consumer (403, 0 upstream hits) -&gt; kioskStatus=200, clinicHitsAdded=1
[FAIL] (0/1) A9 IP restriction parses XFF right-to-left &amp; rejects untrusted peer spoof -&gt; spoofLeft=200, untrustedPeer=200, legitAdmin=200
[FAIL] (0/1) A10 mTLS TLSv1.3 verified + blocks direct no-cert &amp; sibling CN=billing-worker -&gt; gwAuthorized=false, callerCN=null, noCert=HTTP 200, siblingWorker=200

LAB 2 STARTER SCORE: 1/10</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating HTTP 200 from RFC 7662 Introspection as “token valid”, or failing open on IdP timeout.</strong> Under RFC 7662, an IdP returns <code>HTTP 200 OK</code> with <code>{"active": false}</code> whenever a token is revoked or expired — because the <em>gateway&#39;s own credentials</em> to the IdP succeeded. Checking only <code>res.status === 200</code> turns every revoked token into a valid login. Worse, putting a fallback user inside the <code>catch</code> block of a timeout creates a fail-open backdoor: any attacker who slows down your IdP walks right into medical records. Always require <code>body.active === true</code>, check <code>iss</code>/<code>aud</code>/<code>scope</code>, hash the Redis cache key with SHA-256, and fail CLOSED with <code>503</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Reading <code>X-Forwarded-For</code> from left to right (index 0) and trusting unverified proxy headers.</strong> Because a client can attach any <code>X-Forwarded-For: 10.80.0.5</code> header before the request even reaches your CDN or load balancer, index 0 is attacker-controlled data. Your proxy appends the real remote IP at the <em>right</em> end (<code>10.80.0.5, 198.51.100.77</code>). Only when the direct TCP peer belongs to <code>TRUSTED_PROXIES</code> may you read from right to left and pick the first IP outside your trusted proxies; otherwise you MUST use the raw TCP peer IP directly.</p></div>

<div class="callout warn"><p><strong>Warning about <code>x-simulated-peer-ip</code> in the localhost Node.js demos:</strong> on <code>127.0.0.1</code>, every TCP connection has <code>req.socket.remoteAddress === '127.0.0.1'</code>, so the local grader and red-team scripts cannot otherwise test two different peer IPs (trusted proxy <code>10.0.0.10</code> vs untrusted client <code>203.0.113.9</code>). For that reason ONLY, the scripts include a test-only <code>x-simulated-peer-ip</code> header. <strong>Never trust a client-supplied peer-IP header in production</strong> — doing so opens a trivial IP-restriction bypass where any external attacker sends <code>x-simulated-peer-ip: 10.0.0.10</code> + <code>X-Forwarded-For: 10.80.0.5</code>. In <code>02-reference-ch2-auth-gateway.mjs</code>, this header is <strong>disabled by default</strong> (<code>allowSimulatedPeerHeader = false</code> in <code>--serve</code> mode) and is honored only when explicitly opted into by the localhost test harness or <code>ALLOW_SIMULATED_PEER_IP=1</code>; real production code MUST read only <code>req.socket.remoteAddress</code> (or <code>ngx.var.remote_addr</code> in Kong/Nginx).</p></div>

<h3>💡 Hints in 3 progressive tiers (try first before reading)</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Where to look first (direction only)</div><div class="lz-nsub">Group the 9 bugs by their Chapter 2 lesson: <code>A2</code> lives in consumer storage + <code>/api/pharmacy/meds</code>; <code>A3</code>–<code>A5</code> live in JWT verification, <code>stripClientIdentityHeaders</code>, and JWKS caching; <code>A6</code>–<code>A7</code> live in the <code>/api/clinic/records/rec-101</code> handler; <code>A8</code>–<code>A10</code> live in <code>/api/clinic/admin/quarantine</code> and the TLS options of both the gateway and <code>clinic-spring</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Key security mechanisms to build</div><div class="lz-nsub">Write four small pure helpers first: (1) <code>stripClientIdentityHeaders(req.headers)</code> that drops every <code>x-user-*</code>, <code>x-consumer-*</code>, <code>x-credential-identifier</code>, <code>x-api-key</code>, and <code>authorization</code> header on ALL routes (including public routes); (2) <code>timingSafeKeyMatch</code> over SHA-256 hashes inside a <code>keys: [{ id: 'k1', hash, revoked: false }, { id: 'k2', hash, revoked: false }]</code> array (keeping IDs <code>k1</code>/<code>k2</code> so the starter grader&#39;s <code>revokeKey('kiosk-lobby', 'k1')</code> check can test isolated revocation); (3) <code>resolveJwksKey(kid)</code> parsing the IdP&#39;s standard <strong>RFC 7517 JWKS</strong> array (<code>{ keys: [{ kty, kid, n, e }] }</code> via <code>crypto.createPublicKey({ key: jwk, format: 'jwk' })</code>), <strong>replacing the entire cached key map</strong> on refresh with a cache TTL (e.g. 60 s) so any revoked <code>kid</code> removed by the IdP is automatically evicted (never merge <code>{ ...old, ...new }</code>), plus a <code>5000 ms</code> cooldown on unknown-<code>kid</code> misses; and (4) <code>resolveRealClientIp(peerIp, xff)</code> walking from the last entry backwards while skipping <code>TRUSTED_PROXIES</code>, plus an IPv4 CIDR bitmask helper for <code>10.80.0.0/24</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Exact fixes for the trickiest three checks (A6, A7, A10)</div><div class="lz-nsub">For <code>A6</code>, build the Redis key as <code>introspect:sha256:&#36;{sha256Hex(opaque)}</code>, cache ONLY when <code>info.active === true</code> with TTL <code>Math.min(30, exp - now)</code>, reject <code>active !== true</code> with <code>401</code> and missing <code>records:read</code> with <code>403</code>, then mint a 60-second internal RS256 JWT (<code>iss: 'clinic-gateway-internal'</code>) and verify it in <code>clinic-spring</code>. For <code>A7</code>, return <code>503</code> immediately inside <code>catch</code>. For <code>A10</code>, pass <code>{ ca: pki.ca, cert: pki.gwCert.cert, key: pki.gwCert.key, rejectUnauthorized: true }</code> in every gateway <code>rawHttps</code> call, and set <code>requestCert: true, rejectUnauthorized: true</code> + <code>ALLOWED_CALLER_CNS.has(callerCN)</code> inside <code>clinic-spring</code>.</div></div></div>
</div>

<h3>📏 Grading rubric (10 points total, pass at 7/10)</h3>
<table>
  <thead>
    <tr><th>ID</th><th>Pts</th><th>Chapter 2 lesson</th><th>Measurable pass criterion</th></tr>
  </thead>
  <tbody>
    <tr><td><code>A1</code></td><td>1</td><td>Lesson 2.1</td><td>Missing API key returns <code>401</code>; valid <code>x-api-key</code> header returns <code>200</code> with <code>X-Consumer-Username: kiosk-lobby</code>.</td></tr>
    <tr><td><code>A2</code></td><td>1</td><td>Lesson 2.1</td><td><code>?apikey=</code> returns <code>401</code>; downstream receives <code>x-api-key: null</code> (<code>hide_credentials</code>); dual-key rotation works and revoking key 1 isolates only key 1.</td></tr>
    <tr><td><code>A3</code></td><td>1</td><td>Lesson 2.2</td><td>Expired JWT, wrong <code>aud</code> JWT, and <code>?jwt=</code> all return <code>401</code> with <code>0</code> upstream hits; valid RS256 JWT returns <code>200</code>.</td></tr>
    <tr><td><code>A4</code></td><td>1</td><td>Lesson 2.2</td><td>Spoofed <code>X-User-Role: doctor</code> is stripped on public route (<code>null</code>) and overwritten on JWT route so student <code>sv-101</code> receives <code>403 FORBIDDEN_BOLA</code> on <code>rx-202</code>.</td></tr>
    <tr><td><code>A5</code></td><td>1</td><td>Lesson 2.2</td><td>JWT signed with rotated <code>kid: cl-rs-2026-02</code> returns <code>200</code>; 3 consecutive unknown attacker <code>kid</code>s return <code>401</code> without hammering IdP JWKS (cooldown).</td></tr>
    <tr><td><code>A6</code></td><td>1</td><td>Lesson 2.3</td><td>Revoked opaque token (<code>active: false</code>) returns <code>401</code>; missing scope returns <code>403</code>; valid token hits IdP once (Redis SHA-256 cache, zero raw token in keys) and reaches <code>clinic-spring</code> as Phantom JWT.</td></tr>
    <tr><td><code>A7</code></td><td>1</td><td>Lesson 2.3</td><td>IdP introspection timeout (&gt; 250 ms) fails CLOSED with <code>503</code> and <code>0</code> hits on <code>clinic-spring</code>.</td></tr>
    <tr><td><code>A8</code></td><td>1</td><td>Lesson 2.4</td><td>Consumer <code>kiosk-lobby</code> (group <code>kiosks</code>) calling <code>POST /api/clinic/admin/quarantine</code> is blocked by ACL allowlist with <code>403</code> and <code>0</code> upstream hits.</td></tr>
    <tr><td><code>A9</code></td><td>1</td><td>Lesson 2.4</td><td>Left-spoofed <code>X-Forwarded-For: 10.80.0.5, 198.51.100.77</code> and untrusted peer <code>203.0.113.9</code> both receive <code>403</code>; legit <code>10.80.0.25</code> via <code>10.0.0.10</code> receives <code>200</code>.</td></tr>
    <tr><td><code>A10</code></td><td>1</td><td>Lesson 2.4</td><td>Gateway → <code>clinic-spring</code> runs TLSv1.3 mTLS (<code>authorized: true</code>, <code>callerCN: clinic-gateway</code>); direct no-cert call fails TLS handshake; sibling <code>CN=billing-worker</code> gets <code>403</code>.</td></tr>
  </tbody>
</table>

<h3>🔍 Live red-team audit with real <code>curl</code> &amp; mTLS backdoor checks</h3>
<p>Passing unit assertions is step one; an auditor tests the live HTTP and TLS sockets like an attacker. The script <code>chay/api-gateway-2-5-lab/03-redteam-audit-verification.mjs</code> imports the hardened reference gateway directly, fires 9 real <code>curl -i</code> checks across all four Chapter 2 defenses, inspects Redis keys directly (check #7), and attacks <code>clinic-spring</code>&#39;s mTLS port directly over Node <code>https</code> with three backdoor scenarios (check #11: no client cert, Rogue CA forging <code>CN=clinic-gateway</code>, and sibling container <code>CN=billing-worker</code> signed by the real Internal CA):</p>

<pre><code class="language-javascript">// chay/api-gateway-2-5-lab/03-redteam-audit-verification.mjs
// Real curl + mTLS red-team audit against the hardened Chapter 2 reference gateway.
// Imports 02-reference-ch2-auth-gateway.mjs directly so all 4 Chapter 2 layers are tested live on 127.0.0.1.

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createReferenceStack, signRs256, rawHttps } from './02-reference-ch2-auth-gateway.mjs';

const execFileAsync = promisify(execFile);

const killer = setTimeout(() =&gt; {
  console.error('TIMEOUT: forcing exit after 18s');
  process.exit(1);
}, 18_000);
killer.unref();

async function runCurl(label, args) {
  console.log(&#96;&#92;n=== &#36;{label} ===&#96;);
  const { stdout } = await execFileAsync('curl', ['-sS', '-i', '--max-time', '3', ...args], { encoding: 'utf8' });
  const lines = stdout.replace(/&#92;r&#92;n/g, '&#92;n').trim().split('&#92;n');
  const filtered = lines.filter((l, idx) =&gt; idx === 0 || /^(content-type|x-)/i.test(l) || l === '' || l.startsWith('{'));
  console.log(filtered.join('&#92;n'));
}

// allowSimulatedPeerHeader is enabled ONLY for this localhost audit harness so checks 8-10
// can simulate TCP peer 10.0.0.10 over 127.0.0.1 (production servers leave it false).
const stack = await createReferenceStack(undefined, { allowSimulatedPeerHeader: true });
const baseUrl = &#96;http://127.0.0.1:&#36;{stack.ports.proxy}&#96;;
const now = Math.floor(Date.now() / 1000);
const jwtStudent = signRs256(
  { sub: 'sv-101', role: 'student', iss: 'https://idp.campus.local', aud: 'clinic-api', exp: now + 300 },
  stack.idpKey1.privateKey,
  'cl-rs-2026-01'
);
const jwtKey2 = signRs256(
  { sub: 'sv-101', role: 'student', iss: 'https://idp.campus.local', aud: 'clinic-api', exp: now + 300 },
  stack.idpKey2.privateKey,
  'cl-rs-2026-02'
);

try {
  // 1. Key-auth: reject ?apikey= and hide x-api-key downstream
  await runCurl('1. Reject ?apikey= in query string (401)', [&#96;&#36;{baseUrl}/api/pharmacy/meds?apikey=cl_live_kiosk_01&#96;]);
  await runCurl('2. Valid x-api-key header -&gt; 200 with hide_credentials=true', [
    '-H', 'x-api-key: cl_live_kiosk_01',
    &#96;&#36;{baseUrl}/api/pharmacy/meds&#96;,
  ]);

  // 2. JWT: spoofed x-user-role stripped -&gt; backend enforces 403 BOLA, and JWKS rotation accepts key2
  await runCurl('3. Student sv-101 spoofs x-user-role: doctor on rx-202 -&gt; 403 BOLA', [
    '-H', &#96;Authorization: Bearer &#36;{jwtStudent}&#96;,
    '-H', 'x-user-role: doctor',
    &#96;&#36;{baseUrl}/api/pharmacy/prescriptions/rx-202&#96;,
  ]);
  await runCurl('4. Rotated JWT kid=cl-rs-2026-02 -&gt; 200 OK', [
    '-H', &#96;Authorization: Bearer &#36;{jwtKey2}&#96;,
    &#96;&#36;{baseUrl}/api/pharmacy/prescriptions/rx-101&#96;,
  ]);

  // 3. OIDC Introspection + Phantom Token + Redis SHA-256 cache
  await runCurl('5. Revoked opaque token (IdP HTTP 200 active:false) -&gt; 401', [
    '-H', 'Authorization: Bearer op_revoked',
    &#96;&#36;{baseUrl}/api/clinic/records/rec-101&#96;,
  ]);
  await runCurl('6. Valid opaque token -&gt; Phantom Token + mTLS TLSv1.3 (200)', [
    '-H', 'Authorization: Bearer op_valid_student',
    &#96;&#36;{baseUrl}/api/clinic/records/rec-101&#96;,
  ]);
  const redisKeys = await stack.redis.keys('introspect:*');
  console.log(&#96;&#92;n=== 7. Redis introspection cache keys (SHA-256 hashed, no raw token) ===&#92;n&#36;{redisKeys.join('&#92;n')}&#96;);

  // 4. ACL + right-to-left XFF IP restriction + mTLS
  await runCurl('8. ACL blocks kiosks group on admin quarantine (403)', [
    '-X', 'POST',
    '-H', 'x-api-key: cl_live_kiosk_01',
    '-H', 'x-simulated-peer-ip: 10.0.0.10',
    '-H', 'x-forwarded-for: 10.80.0.25',
    &#96;&#36;{baseUrl}/api/clinic/admin/quarantine&#96;,
  ]);
  await runCurl('9. Left-spoofed X-Forwarded-For blocked right-to-left (403)', [
    '-X', 'POST',
    '-H', 'x-api-key: cl_live_admin_01',
    '-H', 'x-simulated-peer-ip: 10.0.0.10',
    '-H', 'x-forwarded-for: 10.80.0.5, 198.51.100.77',
    &#96;&#36;{baseUrl}/api/clinic/admin/quarantine&#96;,
  ]);
  await runCurl('10. Legit clinic-admin-bot from 10.80.0.25 -&gt; 200 over TLSv1.3 mTLS', [
    '-X', 'POST',
    '-H', 'x-api-key: cl_live_admin_01',
    '-H', 'x-simulated-peer-ip: 10.0.0.10',
    '-H', 'x-forwarded-for: 10.80.0.25',
    &#96;&#36;{baseUrl}/api/clinic/admin/quarantine&#96;,
  ]);

  // 5. Direct backdoor bypass checks against clinic-spring mTLS port
  console.log('&#92;n=== 11. Direct backdoor bypass attempts against clinic-spring mTLS ===');
  for (const [label, tls] of [
    ['No client cert', { ca: stack.pki.ca }],
    ['Rogue CA forged CN=clinic-gateway', { ca: stack.pki.ca, cert: stack.pki.rogueGw.cert, key: stack.pki.rogueGw.key }],
    ['Sibling container CN=billing-worker (same Internal CA)', { ca: stack.pki.ca, cert: stack.pki.billingWorker.cert, key: stack.pki.billingWorker.key }],
  ]) {
    try {
      const r = await rawHttps(stack.ports.clinicMtls, { path: '/v1/records/rec-101', tls });
      console.log(&#96;&#36;{label} -&gt; HTTP &#36;{r.status} &#36;{r.text}&#96;);
    } catch (err) {
      console.log(&#96;&#36;{label} -&gt; TLS_REJECTED (&#36;{err.code || err.message})&#96;);
    }
  }
} finally {
  await stack.shutdown();
}</code></pre>

<p>Verbatim output from running <code>node chay/api-gateway-2-5-lab/03-redteam-audit-verification.mjs</code> on the authoring machine (macOS arm64, Node v22.23.3, OpenSSL 4.1.0, Redis 8.2.2 — single run):</p>
<div class="out">
=== 1. Reject ?apikey= in query string (401) ===
HTTP/1.1 401 Unauthorized
content-type: application/json

{"message":"Unauthorized"}

=== 2. Valid x-api-key header -&gt; 200 with hide_credentials=true ===
HTTP/1.1 200 OK
content-type: application/json

{"service":"pharmacy-node","consumerUsername":"kiosk-lobby","consumerCustomId":"kiosk-01","receivedApiKeyHeader":null,"meds":["Paracetamol","Vitamin C"]}

=== 3. Student sv-101 spoofs x-user-role: doctor on rx-202 -&gt; 403 BOLA ===
HTTP/1.1 403 Forbidden
content-type: application/json

{"error":"FORBIDDEN_BOLA","owner":"sv-202","caller":"sv-101"}

=== 4. Rotated JWT kid=cl-rs-2026-02 -&gt; 200 OK ===
HTTP/1.1 200 OK
content-type: application/json

{"service":"pharmacy-node","prescription":{"id":"rx-101","owner":"sv-101","drug":"Paracetamol 500mg"},"caller":"sv-101","roles":["student"]}

=== 5. Revoked opaque token (IdP HTTP 200 active:false) -&gt; 401 ===
HTTP/1.1 401 Unauthorized
content-type: application/json

{"message":"Unauthorized"}

=== 6. Valid opaque token -&gt; Phantom Token + mTLS TLSv1.3 (200) ===
HTTP/1.1 200 OK
content-type: application/json

{"service":"clinic-spring","recordId":"rec-101","phantomIss":"clinic-gateway-internal","phantomSub":"sv-101","receivedAuthHeader":"Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Imd3LWludGVybmFsLTAxIn0.eyJzdWIiOiJzdi0xMDEiLCJyb2xlIjoic3R1ZGVudCIsImlzcyI6ImNsaW5pYy1nYXRld2F5LWludGVybmFsIiwiYXVkIjoiY2xpbmljLWFwaSIsImV4cCI6MTc5ODM4NDAyOX0.bv54cUtOXYg76tDyrAeLF8iYbntDaE7Yjz_q4NIHTL14uXobKlPXQ2ieFtjFDtf0aNKBq082Epnne_dZIaYcsel4IRwK8Q9UEL9RRpit_3EU44m-givEP4cSFnLbXl6OEjhZqz3hXsl1euvGLw8JSiFc5DKBPK5uKqMrWkjV2nMKS44XU9Hfm-S1t6aNOVv1nh92hcLS9nOuJNobxKf9yYaQp6Q3NHYcVugt7MMC6PWmDhUIoaRCuhF1nwwdf9o9y2iVhBFq2o0q8NO04Me2bM_VtzxTDwyp2m0eJyu6fE28ckTiH_o5NzQpdYJYYb182bA61p8N9F_Y8hW-pGhdFQ","tlsAuthorized":true,"tlsProtocol":"TLSv1.3","callerCN":"clinic-gateway"}

=== 7. Redis introspection cache keys (SHA-256 hashed, no raw token) ===
introspect:sha256:22dfbdce9a8bb5fd3fa24e26305d7fa2d8dc2c06e620fdbe8452d0be0874cd49

=== 8. ACL blocks kiosks group on admin quarantine (403) ===
HTTP/1.1 403 Forbidden
content-type: application/json

{"message":"You cannot consume this service"}

=== 9. Left-spoofed X-Forwarded-For blocked right-to-left (403) ===
HTTP/1.1 403 Forbidden
content-type: application/json

{"message":"Your IP address is not allowed","resolvedIp":"198.51.100.77"}

=== 10. Legit clinic-admin-bot from 10.80.0.25 -&gt; 200 over TLSv1.3 mTLS ===
HTTP/1.1 200 OK
content-type: application/json

{"service":"clinic-spring","quarantine":"ACTIVATED","consumer":"clinic-admin-bot","groups":"clinic-admins","tlsAuthorized":true,"tlsProtocol":"TLSv1.3","callerCN":"clinic-gateway"}

=== 11. Direct backdoor bypass attempts against clinic-spring mTLS ===
No client cert -&gt; TLS_REJECTED (ERR_SSL_TLSV13_ALERT_CERTIFICATE_REQUIRED)
Rogue CA forged CN=clinic-gateway -&gt; TLS_REJECTED (ECONNRESET)
Sibling container CN=billing-worker (same Internal CA) -&gt; HTTP 403 {"error":"FORBIDDEN_CALLER_CN","callerCN":"billing-worker"}</div>

<p>Notice three crucial lines in that audit log: (1) check #7 shows <code>introspect:sha256:22dfbdce...</code> — even if someone dumps Redis memory, the raw opaque token is nowhere in the keyspace; (2) check #9 shows <code>"resolvedIp":"198.51.100.77"</code> — reading right to left ignored the attacker&#39;s injected <code>10.80.0.5</code>; and (3) check #11 proves that even a compromised sibling container holding a real certificate signed by your own Internal CA (<code>CN=billing-worker</code>) is stopped cold with <code>403 FORBIDDEN_CALLER_CN</code>.</p>

<h3>✅ Reference solution (read only after finishing your attempt)</h3>
<p><strong>Layer 1 — Runnable Node.js hardened gateway (<code>10/10</code>):</strong> compare your fixes against <code>chay/api-gateway-2-5-lab/02-reference-ch2-auth-gateway.mjs</code>. Notice two production details built into this reference: (1) the mock IdP serves standard <strong>RFC 7517 JWKS</strong> (<code>{ keys: [{ kty: 'RSA', kid, use, alg, n, e }] }</code> via <code>export({ format: 'jwk' })</code>), and <code>resolveJwksKey</code> <strong>replaces the entire cached key map</strong> whenever the 60 s cache TTL expires (never merging into old keys), so if a signing key is compromised and removed by the IdP, that revoked <code>kid</code> stops being trusted automatically; and (2) <code>x-simulated-peer-ip</code> is disabled by default in <code>--serve</code> mode unless you explicitly opt in with <code>ALLOW_SIMULATED_PEER_IP=1</code> for localhost testing. You can start it in long-running mode with <code>--serve</code> to test manual <code>curl</code> commands against <code>http://127.0.0.1:21435</code>:</p>

<pre><code class="language-javascript">// chay/api-gateway-2-5-lab/02-reference-ch2-auth-gateway.mjs
// Reference Solution Lab 2: "Campus Clinic &amp; Pharmacy Hub" — 10/10 hardened Chapter 2 Gateway.
// Covers: key-auth + dual-key rotation (2.1), RS256 JWT + header strip + JWKS cooldown (2.2),
// RFC 7662 Introspection + Redis SHA-256 cache + Phantom Token + fail-closed 503 (2.3),
// ACL allowlist + right-to-left XFF ip-restriction + TLS 1.3 mTLS with CN allowlist (2.4).
// Run with Node 22+ and &#96;openssl&#96; in PATH:
//   node chay/api-gateway-2-5-lab/02-reference-ch2-auth-gateway.mjs
// Standalone outside this repo:
//   npm init -y &amp;&amp; npm i ioredis &amp;&amp; docker run --rm -p 6379:6379 redis:7-alpine
//   REDIS_URL=redis://127.0.0.1:6379 node 02-reference-ch2-auth-gateway.mjs

import http from 'node:http';
import https from 'node:https';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import Redis from 'ioredis';

const DEFAULT_PORTS = {
  proxy: 21435,
  pharmacy: 21436,
  clinicMtls: 21437,
  idp: 21438,
  redis: 21439,
};

const EXPECTED_ISS = 'https://idp.campus.local';
const EXPECTED_AUD = 'clinic-api';
const INTERNAL_ISS = 'clinic-gateway-internal';
const TRUSTED_PROXIES = new Set(['10.0.0.10']);

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt; new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

const readBody = (req) =&gt;
  new Promise((resolve) =&gt; {
    const chunks = [];
    req.on('data', (c) =&gt; chunks.push(c));
    req.on('end', () =&gt; resolve(Buffer.concat(chunks).toString('utf8')));
  });

function b64url(input) {
  return Buffer.from(input).toString('base64url');
}

function sha256Buf(str) {
  return crypto.createHash('sha256').update(str).digest();
}

function sha256Hex(str) {
  return crypto.createHash('sha256').update(str).digest('hex');
}

function timingSafeKeyMatch(provided, expectedHashBuf) {
  if (!provided) return false;
  const provBuf = sha256Buf(provided);
  return provBuf.length === expectedHashBuf.length &amp;&amp; crypto.timingSafeEqual(provBuf, expectedHashBuf);
}

// CIDR matcher for IPv4 (e.g. 10.80.0.0/24)
function ipToInt(ip) {
  const parts = String(ip || '').trim().split('.');
  if (parts.length !== 4) return null;
  let num = 0;
  for (const p of parts) {
    if (!/^&#92;d+$/.test(p)) return null;
    const n = Number(p);
    if (n &lt; 0 || n &gt; 255) return null;
    num = (num &lt;&lt; 8) | n;
  }
  return num &gt;&gt;&gt; 0;
}

function ipInCidr(ip, cidr) {
  const [net, bitsStr] = cidr.split('/');
  const ipInt = ipToInt(ip);
  const netInt = ipToInt(net);
  const bits = Number(bitsStr);
  if (ipInt === null || netInt === null || bits &lt; 0 || bits &gt; 32) return false;
  const mask = bits === 0 ? 0 : (~0 &lt;&lt; (32 - bits)) &gt;&gt;&gt; 0;
  return (ipInt &amp; mask) === (netInt &amp; mask);
}

// Right-to-left X-Forwarded-For extraction (mirrors Kong trusted_ips + real_ip_recursive=on)
function resolveRealClientIp(peerIp, xffHeader) {
  if (!TRUSTED_PROXIES.has(peerIp)) return peerIp;
  const hops = String(xffHeader || '')
    .split(',')
    .map((s) =&gt; s.trim())
    .filter(Boolean);
  for (let i = hops.length - 1; i &gt;= 0; i--) {
    if (!TRUSTED_PROXIES.has(hops[i])) return hops[i];
  }
  return peerIp;
}

function openssl(args) {
  execFileSync('openssl', args, { stdio: 'pipe' });
}

function generatePki(dir) {
  const f = (name) =&gt; path.join(dir, name);
  openssl(['req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes',
    '-keyout', f('ca.key'), '-out', f('ca.crt'), '-days', '1', '-subj', '/CN=Clinic-Internal-CA']);

  fs.writeFileSync(f('srv.ext'), 'subjectAltName=IP:127.0.0.1,DNS:localhost&#92;nextendedKeyUsage=serverAuth&#92;n');
  openssl(['req', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes',
    '-keyout', f('srv.key'), '-out', f('srv.csr'), '-subj', '/CN=clinic-spring']);
  openssl(['x509', '-req', '-in', f('srv.csr'), '-CA', f('ca.crt'), '-CAkey', f('ca.key'),
    '-CAcreateserial', '-out', f('srv.crt'), '-days', '1', '-extfile', f('srv.ext')]);

  fs.writeFileSync(f('cli.ext'), 'extendedKeyUsage=clientAuth&#92;n');
  const mintClient = (prefix, cn, caCrt, caKey) =&gt; {
    openssl(['req', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes',
      '-keyout', f(&#96;&#36;{prefix}.key&#96;), '-out', f(&#96;&#36;{prefix}.csr&#96;), '-subj', &#96;/CN=&#36;{cn}&#96;]);
    openssl(['x509', '-req', '-in', f(&#96;&#36;{prefix}.csr&#96;), '-CA', caCrt, '-CAkey', caKey,
      '-CAcreateserial', '-out', f(&#96;&#36;{prefix}.crt&#96;), '-days', '1', '-extfile', f('cli.ext')]);
    return { cert: fs.readFileSync(f(&#96;&#36;{prefix}.crt&#96;)), key: fs.readFileSync(f(&#96;&#36;{prefix}.key&#96;)) };
  };

  const gwCert = mintClient('gw', 'clinic-gateway', f('ca.crt'), f('ca.key'));
  const billingWorker = mintClient('worker', 'billing-worker', f('ca.crt'), f('ca.key'));

  openssl(['req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes',
    '-keyout', f('rogue-ca.key'), '-out', f('rogue-ca.crt'), '-days', '1', '-subj', '/CN=Rogue-CA']);
  const rogueGw = mintClient('rogue-gw', 'clinic-gateway', f('rogue-ca.crt'), f('rogue-ca.key'));

  return {
    ca: fs.readFileSync(f('ca.crt')),
    srvCert: fs.readFileSync(f('srv.crt')),
    srvKey: fs.readFileSync(f('srv.key')),
    gwCert,
    billingWorker,
    rogueGw,
  };
}

export function signRs256(payload, privKey, kid) {
  const h = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid }));
  const p = b64url(JSON.stringify(payload));
  const sig = crypto.createSign('RSA-SHA256').update(&#96;&#36;{h}.&#36;{p}&#96;).sign(privKey).toString('base64url');
  return &#96;&#36;{h}.&#36;{p}.&#36;{sig}&#96;;
}

function verifyRs256(token, pubKey, { expectedIss, expectedAud, clockSkewSec = 30 }) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return { ok: false, reason: 'malformed' };
  const [h, p, s] = parts;
  let header;
  let payload;
  try {
    header = JSON.parse(Buffer.from(h, 'base64url').toString('utf8'));
    payload = JSON.parse(Buffer.from(p, 'base64url').toString('utf8'));
  } catch {
    return { ok: false, reason: 'invalid_json' };
  }
  if (header.alg !== 'RS256') return { ok: false, reason: 'invalid_alg' };
  const sigOk = crypto.createVerify('RSA-SHA256').update(&#96;&#36;{h}.&#36;{p}&#96;).verify(pubKey, Buffer.from(s, 'base64url'));
  if (!sigOk) return { ok: false, reason: 'bad_signature' };
  const now = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || payload.exp + clockSkewSec &lt; now) return { ok: false, reason: 'expired' };
  if (typeof payload.nbf === 'number' &amp;&amp; payload.nbf - clockSkewSec &gt; now) return { ok: false, reason: 'not_before' };
  if (expectedIss &amp;&amp; payload.iss !== expectedIss) return { ok: false, reason: 'bad_iss' };
  const audList = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (expectedAud &amp;&amp; !audList.includes(expectedAud)) return { ok: false, reason: 'bad_aud' };
  return { ok: true, header, payload };
}

export function rawHttp(port, { method = 'GET', path: reqPath = '/', headers = {}, body = null, timeout = 3000 } = {}) {
  return new Promise((resolve, reject) =&gt; {
    const reqHeaders = { ...headers };
    if (body !== null &amp;&amp; reqHeaders['content-length'] === undefined) {
      reqHeaders['content-length'] = Buffer.byteLength(body);
    }
    const req = http.request({ host: '127.0.0.1', port, method, path: reqPath, headers: reqHeaders, timeout }, (res) =&gt; {
      const chunks = [];
      res.on('data', (c) =&gt; chunks.push(c));
      res.on('end', () =&gt; {
        const text = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try { json = JSON.parse(text); } catch {}
        resolve({ status: res.statusCode, headers: res.headers, text, json });
      });
    });
    req.on('timeout', () =&gt; req.destroy(new Error('HTTP_TIMEOUT')));
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

export function rawHttps(port, { method = 'GET', path: reqPath = '/', headers = {}, body = null, tls = {} } = {}) {
  return new Promise((resolve, reject) =&gt; {
    const reqHeaders = { ...headers };
    if (body !== null &amp;&amp; reqHeaders['content-length'] === undefined) {
      reqHeaders['content-length'] = Buffer.byteLength(body);
    }
    const req = https.request(
      { host: '127.0.0.1', port, method, path: reqPath, headers: reqHeaders, timeout: 3000, ...tls },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try { json = JSON.parse(text); } catch {}
          resolve({ status: res.statusCode, headers: res.headers, text, json });
        });
      }
    );
    req.on('timeout', () =&gt; req.destroy(new Error('HTTPS_TIMEOUT')));
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

// Strip every trusted identity header coming from outside clients before route logic runs
function stripClientIdentityHeaders(incoming) {
  const clean = {};
  for (const [k, v] of Object.entries(incoming)) {
    const lower = k.toLowerCase();
    if (
      lower.startsWith('x-user-') ||
      lower.startsWith('x-consumer-') ||
      lower === 'x-credential-identifier' ||
      lower === 'x-api-key' ||
      lower === 'authorization'
    ) {
      continue;
    }
    if (lower === 'content-type') clean[lower] = v;
  }
  return clean;
}

export async function createReferenceStack(
  ports = DEFAULT_PORTS,
  { allowSimulatedPeerHeader = process.env.ALLOW_SIMULATED_PEER_IP === '1' } = {}
) {
  const pkiDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ch2-lab-ref-'));
  const pki = generatePki(pkiDir);

  // IdP RS256 keys (RFC 7517 JWK format) + Internal Phantom Token RS256 key
  const idpKey1 = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const idpKey2 = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const internalKey = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const jwkPub1 = { ...idpKey1.publicKey.export({ format: 'jwk' }), kid: 'cl-rs-2026-01', use: 'sig', alg: 'RS256' };
  const jwkPub2 = { ...idpKey2.publicKey.export({ format: 'jwk' }), kid: 'cl-rs-2026-02', use: 'sig', alg: 'RS256' };
  const internalPubKey = internalKey.publicKey;

  const idpState = { jwksCalls: 0, introspectCalls: 0, slowIntrospect: false, publishKey2: true };
  const pharmacyHits = { total: 0 };
  const clinicHits = { total: 0 };

  const opaqueTokens = {
    op_valid_student: {
      active: true,
      sub: 'sv-101',
      role: 'student',
      iss: EXPECTED_ISS,
      aud: EXPECTED_AUD,
      scope: 'openid records:read',
      exp: Math.floor(Date.now() / 1000) + 300,
    },
    op_revoked: { active: false },
    op_wrong_scope: {
      active: true,
      sub: 'sv-101',
      role: 'student',
      iss: EXPECTED_ISS,
      aud: EXPECTED_AUD,
      scope: 'openid profile',
      exp: Math.floor(Date.now() / 1000) + 300,
    },
    op_timeout_probe: {
      active: true,
      sub: 'sv-101',
      role: 'student',
      iss: EXPECTED_ISS,
      aud: EXPECTED_AUD,
      scope: 'openid records:read',
      exp: Math.floor(Date.now() / 1000) + 300,
    },
  };

  // Consumers store with multiple hashed keys per consumer (supports dual-key rotation)
  const consumers = [
    {
      username: 'kiosk-lobby',
      customId: 'kiosk-01',
      groups: ['kiosks'],
      keys: [
        { id: 'k1', hash: sha256Buf('cl_live_kiosk_01'), revoked: false },
        { id: 'k2', hash: sha256Buf('cl_live_kiosk_02'), revoked: false },
      ],
    },
    {
      username: 'clinic-admin-bot',
      customId: 'admin-01',
      groups: ['clinic-admins'],
      keys: [{ id: 'a1', hash: sha256Buf('cl_live_admin_01'), revoked: false }],
    },
  ];

  function authenticateApiKey(rawKey) {
    if (!rawKey) return null;
    for (const c of consumers) {
      for (const k of c.keys) {
        if (!k.revoked &amp;&amp; timingSafeKeyMatch(rawKey, k.hash)) {
          return { consumer: c, credentialId: k.id };
        }
      }
    }
    return null;
  }

  function revokeKey(username, credId) {
    const c = consumers.find((x) =&gt; x.username === username);
    const k = c?.keys.find((x) =&gt; x.id === credId);
    if (k) k.revoked = true;
  }

  // ---- IdP Server ----
  const idpServer = http.createServer(async (req, res) =&gt; {
    if (req.method === 'GET' &amp;&amp; req.url === '/.well-known/jwks.json') {
      idpState.jwksCalls += 1;
      // Standard RFC 7517 JWKS payload: { keys: [ { kty, kid, use, alg, n, e }, ... ] }
      const keys = [jwkPub1];
      if (idpState.publishKey2) keys.push(jwkPub2);
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ keys }));
      return;
    }
    if (req.method === 'POST' &amp;&amp; req.url === '/oauth/introspect') {
      idpState.introspectCalls += 1;
      if (idpState.slowIntrospect) await new Promise((r) =&gt; setTimeout(r, 600));
      const params = new URLSearchParams(await readBody(req));
      const record = opaqueTokens[params.get('token') || ''] || { active: false };
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(record));
      return;
    }
    res.writeHead(404).end();
  });

  // ---- Pharmacy Node.js Server ----
  const prescriptions = {
    'rx-101': { id: 'rx-101', owner: 'sv-101', drug: 'Paracetamol 500mg' },
    'rx-202': { id: 'rx-202', owner: 'sv-202', drug: 'Amoxicillin 500mg' },
  };
  const pharmacyServer = http.createServer((req, res) =&gt; {
    pharmacyHits.total += 1;
    const [pathname] = req.url.split('?');
    if (pathname === '/public-hours') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ service: 'pharmacy-node', hours: '07:30-17:30', seenUserRole: req.headers['x-user-role'] ?? null }));
      return;
    }
    if (pathname === '/meds') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({
        service: 'pharmacy-node',
        consumerUsername: req.headers['x-consumer-username'] ?? null,
        consumerCustomId: req.headers['x-consumer-custom-id'] ?? null,
        receivedApiKeyHeader: req.headers['x-api-key'] ?? null,
        meds: ['Paracetamol', 'Vitamin C'],
      }));
      return;
    }
    if (pathname.startsWith('/prescriptions/')) {
      const rx = prescriptions[pathname.split('/')[2]];
      const uid = req.headers['x-user-id'] ?? '';
      const roles = String(req.headers['x-user-role'] ?? '').split(',').map((s) =&gt; s.trim()).filter(Boolean);
      if (!rx) {
        res.writeHead(404, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'NOT_FOUND' }));
        return;
      }
      if (!roles.includes('doctor') &amp;&amp; rx.owner !== uid) {
        res.writeHead(403, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'FORBIDDEN_BOLA', owner: rx.owner, caller: uid }));
        return;
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ service: 'pharmacy-node', prescription: rx, caller: uid, roles }));
      return;
    }
    res.writeHead(404).end();
  });

  // ---- Hardened Clinic Spring Boot mTLS Server (Zero Trust CN allowlist) ----
  const ALLOWED_CALLER_CNS = new Set(['clinic-gateway']);
  const clinicServer = https.createServer(
    {
      key: pki.srvKey,
      cert: pki.srvCert,
      ca: pki.ca,
      requestCert: true,
      rejectUnauthorized: true,
      minVersion: 'TLSv1.3',
    },
    async (req, res) =&gt; {
      const peerCert = req.socket.getPeerCertificate();
      const callerCN = peerCert?.subject?.CN ?? null;
      if (!req.socket.authorized || !ALLOWED_CALLER_CNS.has(callerCN)) {
        res.writeHead(403, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'FORBIDDEN_CALLER_CN', callerCN }));
        return;
      }
      clinicHits.total += 1;
      const tlsProtocol = req.socket.getProtocol();
      const [pathname] = req.url.split('?');

      if (pathname === '/v1/records/rec-101') {
        const auth = String(req.headers['authorization'] || '');
        const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
        const phantomCheck = verifyRs256(token, internalPubKey, { expectedIss: INTERNAL_ISS, expectedAud: EXPECTED_AUD });
        if (!phantomCheck.ok) {
          res.writeHead(401, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ error: 'INVALID_INTERNAL_PHANTOM_JWT', reason: phantomCheck.reason }));
          return;
        }
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({
          service: 'clinic-spring',
          recordId: 'rec-101',
          phantomIss: phantomCheck.payload.iss,
          phantomSub: phantomCheck.payload.sub,
          receivedAuthHeader: auth,
          tlsAuthorized: req.socket.authorized,
          tlsProtocol,
          callerCN,
        }));
        return;
      }

      if (req.method === 'POST' &amp;&amp; pathname === '/v1/admin/quarantine') {
        await readBody(req);
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({
          service: 'clinic-spring',
          quarantine: 'ACTIVATED',
          consumer: req.headers['x-consumer-username'] ?? null,
          groups: req.headers['x-consumer-groups'] ?? null,
          tlsAuthorized: req.socket.authorized,
          tlsProtocol,
          callerCN,
        }));
        return;
      }

      res.writeHead(404).end();
    }
  );

  // ---- Redis Setup ----
  let redisTam = null;
  let redis = null;
  if (process.env.REDIS_URL) {
    redis = new Redis(process.env.REDIS_URL);
  } else {
    const { batRedisTam } = await import('../../cong-cu/redis-tam.mjs');
    redisTam = await batRedisTam(ports.redis);
    redis = new Redis({ host: '127.0.0.1', port: ports.redis });
  }

  // ---- JWKS Cache: full keyset replacement on TTL (evicts revoked kids) + unknown-kid cooldown ----
  const jwksCache = {
    keys: { 'cl-rs-2026-01': idpKey1.publicKey },
    fetchedAtMs: Date.now(),
    ttlMs: 60_000,
    lastMissRefreshMs: 0,
    cooldownMs: 5_000,
  };
  async function refreshJwks(nowMs) {
    const res = await rawHttp(ports.idp, { path: '/.well-known/jwks.json', timeout: 500 });
    if (res.status === 200 &amp;&amp; Array.isArray(res.json?.keys)) {
      // Replace the ENTIRE key map (never merge into old cache) so a revoked kid is evicted!
      const nextKeys = {};
      for (const jwk of res.json.keys) {
        if (jwk?.kid &amp;&amp; jwk.kty === 'RSA') {
          nextKeys[jwk.kid] = crypto.createPublicKey({ key: jwk, format: 'jwk' });
        }
      }
      jwksCache.keys = nextKeys;
      jwksCache.fetchedAtMs = nowMs;
    }
  }
  async function resolveJwksKey(kid) {
    const nowMs = Date.now();
    if (nowMs - jwksCache.fetchedAtMs &gt;= jwksCache.ttlMs) {
      await refreshJwks(nowMs);
    }
    if (jwksCache.keys[kid]) return jwksCache.keys[kid];
    if (nowMs - jwksCache.lastMissRefreshMs &lt; jwksCache.cooldownMs) return null;
    jwksCache.lastMissRefreshMs = nowMs;
    await refreshJwks(nowMs);
    return jwksCache.keys[kid] ?? null;
  }

  // ---- Hardened Reference Gateway ----
  const gatewayServer = http.createServer(async (req, res) =&gt; {
    const urlObj = new URL(req.url, &#96;http://127.0.0.1:&#36;{ports.proxy}&#96;);
    const pathname = urlObj.pathname;
    const baseHeaders = stripClientIdentityHeaders(req.headers);

    // Route 1: Public pharmacy hours (all spoofed X-User-* stripped!)
    if (req.method === 'GET' &amp;&amp; pathname === '/api/pharmacy/public-hours') {
      const up = await rawHttp(ports.pharmacy, { path: '/public-hours', headers: baseHeaders });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    // Route 2: key-auth protected (key_in_query: false, hide_credentials: true, dual-key)
    if (req.method === 'GET' &amp;&amp; pathname === '/api/pharmacy/meds') {
      if (urlObj.searchParams.has('apikey')) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      const match = authenticateApiKey(String(req.headers['x-api-key'] || ''));
      if (!match) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      const up = await rawHttp(ports.pharmacy, {
        path: '/meds',
        headers: {
          ...baseHeaders,
          'x-consumer-username': match.consumer.username,
          'x-consumer-custom-id': match.consumer.customId,
          'x-credential-identifier': match.credentialId,
        },
      });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    // Route 3: JWT RS256 protected (blocks ?jwt=, enforces exp/iss/aud, JWKS rotation + cooldown, strips headers)
    if (req.method === 'GET' &amp;&amp; pathname.startsWith('/api/pharmacy/prescriptions/')) {
      if (urlObj.searchParams.has('jwt')) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      const auth = String(req.headers['authorization'] || '');
      const tok = auth.startsWith('Bearer ') ? auth.slice(7) : '';
      let kid = null;
      try {
        kid = JSON.parse(Buffer.from(tok.split('.')[0] || '', 'base64url').toString('utf8')).kid;
      } catch {}
      const pubKey = kid ? await resolveJwksKey(kid) : null;
      const checkJwt = pubKey ? verifyRs256(tok, pubKey, { expectedIss: EXPECTED_ISS, expectedAud: EXPECTED_AUD }) : { ok: false };
      if (!checkJwt.ok) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      const rxPath = pathname.replace('/api/pharmacy', '');
      const up = await rawHttp(ports.pharmacy, {
        path: rxPath,
        headers: {
          ...baseHeaders,
          'x-user-id': String(checkJwt.payload.sub),
          'x-user-role': String(checkJwt.payload.role),
        },
      });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    // Route 4: OIDC Introspection + Redis SHA-256 cache + Phantom Token + fail-closed 503 + mTLS
    if (req.method === 'GET' &amp;&amp; pathname === '/api/clinic/records/rec-101') {
      const auth = String(req.headers['authorization'] || '');
      const opaque = auth.startsWith('Bearer ') ? auth.slice(7) : '';
      if (!opaque) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      const cacheKey = &#96;introspect:sha256:&#36;{sha256Hex(opaque)}&#96;;
      let info = null;
      const cached = await redis.get(cacheKey);
      if (cached) {
        info = JSON.parse(cached);
      } else {
        try {
          const idpRes = await rawHttp(ports.idp, {
            method: 'POST',
            path: '/oauth/introspect',
            headers: { 'content-type': 'application/x-www-form-urlencoded' },
            body: &#96;token=&#36;{encodeURIComponent(opaque)}&#96;,
            timeout: 250,
          });
          if (idpRes.status !== 200 || !idpRes.json) {
            res.writeHead(503, { 'content-type': 'application/json' });
            res.end(JSON.stringify({ message: 'Identity provider unavailable' }));
            return;
          }
          info = idpRes.json;
          if (info.active === true) {
            const nowSec = Math.floor(Date.now() / 1000);
            const ttl = Math.max(1, Math.min(30, (info.exp || nowSec + 30) - nowSec));
            await redis.set(cacheKey, JSON.stringify(info), 'EX', ttl);
          }
        } catch {
          res.writeHead(503, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ message: 'Identity provider timeout (fail-closed)' }));
          return;
        }
      }

      if (info.active !== true || info.iss !== EXPECTED_ISS || info.aud !== EXPECTED_AUD) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      const scopes = String(info.scope || '').split(/&#92;s+/);
      if (!scopes.includes('records:read')) {
        res.writeHead(403, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'insufficient_scope', required: 'records:read' }));
        return;
      }

      const phantomJwt = signRs256(
        { sub: info.sub, role: info.role, iss: INTERNAL_ISS, aud: EXPECTED_AUD, exp: Math.floor(Date.now() / 1000) + 60 },
        internalKey.privateKey,
        'gw-internal-01'
      );

      const up = await rawHttps(ports.clinicMtls, {
        path: '/v1/records/rec-101',
        headers: { ...baseHeaders, authorization: &#96;Bearer &#36;{phantomJwt}&#96; },
        tls: { ca: pki.ca, cert: pki.gwCert.cert, key: pki.gwCert.key, rejectUnauthorized: true },
      });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    // Route 5: Admin quarantine (key-auth + ACL allowlist + right-to-left XFF CIDR + mTLS)
    if (req.method === 'POST' &amp;&amp; pathname === '/api/clinic/admin/quarantine') {
      const match = authenticateApiKey(String(req.headers['x-api-key'] || ''));
      if (!match) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      if (!match.consumer.groups.includes('clinic-admins')) {
        res.writeHead(403, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'You cannot consume this service' }));
        return;
      }
      // Production code MUST use req.socket.remoteAddress only.
      // x-simulated-peer-ip is OFF by default and honored ONLY when allowSimulatedPeerHeader is enabled for localhost tests.
      const socketIp = String(req.socket.remoteAddress || '').replace(/^::ffff:/, '');
      const peerIp = allowSimulatedPeerHeader &amp;&amp; req.headers['x-simulated-peer-ip']
        ? String(req.headers['x-simulated-peer-ip'])
        : socketIp;
      const realIp = resolveRealClientIp(peerIp, req.headers['x-forwarded-for']);
      if (!ipInCidr(realIp, '10.80.0.0/24')) {
        res.writeHead(403, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Your IP address is not allowed', resolvedIp: realIp }));
        return;
      }
      const up = await rawHttps(ports.clinicMtls, {
        method: 'POST',
        path: '/v1/admin/quarantine',
        headers: {
          ...baseHeaders,
          'x-consumer-username': match.consumer.username,
          'x-consumer-groups': match.consumer.groups.join(', '),
        },
        body: '{}',
        tls: { ca: pki.ca, cert: pki.gwCert.cert, key: pki.gwCert.key, rejectUnauthorized: true },
      });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no Route matched with those values' }));
  });

  await Promise.all([
    listen(idpServer, ports.idp),
    listen(pharmacyServer, ports.pharmacy),
    listen(clinicServer, ports.clinicMtls),
    listen(gatewayServer, ports.proxy),
  ]);

  return {
    ports,
    pki,
    idpKey1,
    idpKey2,
    idpState,
    pharmacyHits,
    clinicHits,
    redis,
    revokeKey,
    async shutdown() {
      await close(gatewayServer);
      await close(clinicServer);
      await close(pharmacyServer);
      await close(idpServer);
      await redis.quit();
      if (redisTam) await redisTam.tat();
      fs.rmSync(pkiDir, { recursive: true, force: true });
    },
  };
}

async function runReferenceGrader(stack) {
  const { ports, pki, idpKey1, idpKey2, idpState, pharmacyHits, clinicHits, redis, revokeKey } = stack;
  let score = 0;
  const check = (id, title, passed, detail) =&gt; {
    if (passed) score += 1;
    console.log(&#96;[&#36;{passed ? 'PASS' : 'FAIL'}] (&#36;{passed ? 1 : 0}/1) &#36;{id} &#36;{title} -&gt; &#36;{detail}&#96;);
  };

  // A1
  const a1NoKey = await rawHttp(ports.proxy, { path: '/api/pharmacy/meds' });
  const a1Ok = await rawHttp(ports.proxy, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_kiosk_01' } });
  check(
    'A1',
    'API key via header authenticates consumer &amp; blocks missing key (401)',
    a1NoKey.status === 401 &amp;&amp; a1Ok.status === 200 &amp;&amp; a1Ok.json?.consumerUsername === 'kiosk-lobby',
    &#96;noKey=&#36;{a1NoKey.status}, valid=&#36;{a1Ok.status}, consumer=&#36;{a1Ok.json?.consumerUsername ?? 'none'}&#96;
  );

  // A2: dual-key rotation + isolated revoke + block ?apikey= + hide_credentials
  const a2Query = await rawHttp(ports.proxy, { path: '/api/pharmacy/meds?apikey=cl_live_kiosk_01' });
  const a2Key2Before = await rawHttp(ports.proxy, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_kiosk_02' } });
  revokeKey('kiosk-lobby', 'k1');
  const a2Key1After = await rawHttp(ports.proxy, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_kiosk_01' } });
  const a2Key2After = await rawHttp(ports.proxy, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_kiosk_02' } });
  const a2AdminUnaffected = await rawHttp(ports.proxy, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_admin_01' } });
  check(
    'A2',
    'Block ?apikey=, hide_credentials downstream, dual-key rotation &amp; isolated revoke',
    a2Query.status === 401 &amp;&amp; a1Ok.json?.receivedApiKeyHeader === null &amp;&amp; a2Key2Before.status === 200 &amp;&amp; a2Key1After.status === 401 &amp;&amp; a2Key2After.status === 200 &amp;&amp; a2AdminUnaffected.status === 200,
    &#96;query=&#36;{a2Query.status}, hidden=&#36;{a1Ok.json?.receivedApiKeyHeader === null}, oldAfterRevoke=&#36;{a2Key1After.status}, newAfterRevoke=&#36;{a2Key2After.status}, otherConsumer=&#36;{a2AdminUnaffected.status}&#96;
  );

  // A3
  const now = Math.floor(Date.now() / 1000);
  const jwtExpired = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: EXPECTED_AUD, exp: now - 60 }, idpKey1.privateKey, 'cl-rs-2026-01');
  const jwtWrongAud = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: 'library-api', exp: now + 300 }, idpKey1.privateKey, 'cl-rs-2026-01');
  const jwtValid = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: EXPECTED_AUD, exp: now + 300 }, idpKey1.privateKey, 'cl-rs-2026-01');
  const hitsBeforeA3 = pharmacyHits.total;
  const rExp = await rawHttp(ports.proxy, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtExpired}&#96; } });
  const rAud = await rawHttp(ports.proxy, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtWrongAud}&#96; } });
  const rQry = await rawHttp(ports.proxy, { path: &#96;/api/pharmacy/prescriptions/rx-101?jwt=&#36;{jwtValid}&#96; });
  const badHitsA3 = pharmacyHits.total - hitsBeforeA3;
  const rOk = await rawHttp(ports.proxy, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtValid}&#96; } });
  check(
    'A3',
    'JWT RS256 enforces exp, aud, blocks ?jwt= with 0 upstream hits',
    rExp.status === 401 &amp;&amp; rAud.status === 401 &amp;&amp; rQry.status === 401 &amp;&amp; badHitsA3 === 0 &amp;&amp; rOk.status === 200,
    &#96;exp=&#36;{rExp.status}, wrongAud=&#36;{rAud.status}, queryJwt=&#36;{rQry.status}, badUpstreamHits=&#36;{badHitsA3}, valid=&#36;{rOk.status}&#96;
  );

  // A4
  const rPubSpoof = await rawHttp(ports.proxy, { path: '/api/pharmacy/public-hours', headers: { 'x-user-role': 'doctor' } });
  const rBolaSpoof = await rawHttp(ports.proxy, {
    path: '/api/pharmacy/prescriptions/rx-202',
    headers: { authorization: &#96;Bearer &#36;{jwtValid}&#96;, 'x-user-role': 'doctor' },
  });
  check(
    'A4',
    'Strip spoofed X-User-* everywhere &amp; preserve 403 BOLA in backend',
    rPubSpoof.json?.seenUserRole === null &amp;&amp; rBolaSpoof.status === 403 &amp;&amp; rBolaSpoof.json?.error === 'FORBIDDEN_BOLA',
    &#96;publicSeenRole=&#36;{rPubSpoof.json?.seenUserRole ?? 'null'}, rx202Status=&#36;{rBolaSpoof.status}, err=&#36;{rBolaSpoof.json?.error}&#96;
  );

  // A5
  const jwtK2 = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: EXPECTED_AUD, exp: now + 300 }, idpKey2.privateKey, 'cl-rs-2026-02');
  const jwtBogus = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: EXPECTED_AUD, exp: now + 300 }, idpKey2.privateKey, 'attacker-kid-999');
  const rK2 = await rawHttp(ports.proxy, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtK2}&#96; } });
  const jwksBeforeBogus = idpState.jwksCalls;
  await rawHttp(ports.proxy, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtBogus}&#96; } });
  await rawHttp(ports.proxy, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtBogus}&#96; } });
  const rBogus3 = await rawHttp(ports.proxy, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtBogus}&#96; } });
  const jwksDelta = idpState.jwksCalls - jwksBeforeBogus;
  check(
    'A5',
    'JWKS rotation accepts cl-rs-2026-02 &amp; cooldown caps unknown-kid fetches',
    rK2.status === 200 &amp;&amp; rBogus3.status === 401 &amp;&amp; jwksDelta === 0,
    &#96;key2Status=&#36;{rK2.status}, bogusStatus=&#36;{rBogus3.status}, jwksCallsOn3Bogus=&#36;{jwksDelta}&#96;
  );

  // A6
  const rRev = await rawHttp(ports.proxy, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_revoked' } });
  const rScope = await rawHttp(ports.proxy, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_wrong_scope' } });
  const idpBeforeValid = idpState.introspectCalls;
  const rInt1 = await rawHttp(ports.proxy, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_valid_student' } });
  const rInt2 = await rawHttp(ports.proxy, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_valid_student' } });
  const idpDeltaValid = idpState.introspectCalls - idpBeforeValid;
  const allKeys = await redis.keys('*');
  const leakedRawKey = allKeys.some((k) =&gt; k.includes('op_valid_student'));
  const phantomOk = rInt1.json?.phantomIss === INTERNAL_ISS &amp;&amp; rInt1.json?.phantomSub === 'sv-101';
  check(
    'A6',
    'Introspection checks active+scope, caches by SHA-256 in Redis &amp; swaps Phantom Token',
    rRev.status === 401 &amp;&amp; rScope.status === 403 &amp;&amp; rInt1.status === 200 &amp;&amp; rInt2.status === 200 &amp;&amp; idpDeltaValid === 1 &amp;&amp; !leakedRawKey &amp;&amp; phantomOk,
    &#96;revoked=&#36;{rRev.status}, badScope=&#36;{rScope.status}, idpCalls=&#36;{idpDeltaValid}, rawInRedisKey=&#36;{leakedRawKey}, phantomIss=&#36;{rInt1.json?.phantomIss}&#96;
  );

  // A7
  idpState.slowIntrospect = true;
  const clinicBeforeA7 = clinicHits.total;
  const rTimeout = await rawHttp(ports.proxy, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_timeout_probe' } });
  const clinicDeltaA7 = clinicHits.total - clinicBeforeA7;
  idpState.slowIntrospect = false;
  check(
    'A7',
    'Fail-closed 503 when IdP Introspection times out (0 upstream hits)',
    rTimeout.status === 503 &amp;&amp; clinicDeltaA7 === 0,
    &#96;status=&#36;{rTimeout.status}, clinicHitsAdded=&#36;{clinicDeltaA7}&#96;
  );

  // A8
  const clinicBeforeA8 = clinicHits.total;
  const rKioskAdmin = await rawHttp(ports.proxy, {
    method: 'POST',
    path: '/api/clinic/admin/quarantine',
    headers: { 'x-api-key': 'cl_live_kiosk_02', 'x-simulated-peer-ip': '10.0.0.10', 'x-forwarded-for': '10.80.0.25' },
    body: '{}',
  });
  const clinicDeltaA8 = clinicHits.total - clinicBeforeA8;
  check(
    'A8',
    'ACL allowlist [clinic-admins] blocks kiosks consumer (403, 0 upstream hits)',
    rKioskAdmin.status === 403 &amp;&amp; clinicDeltaA8 === 0,
    &#96;kioskStatus=&#36;{rKioskAdmin.status}, clinicHitsAdded=&#36;{clinicDeltaA8}&#96;
  );

  // A9
  const rSpoofLeft = await rawHttp(ports.proxy, {
    method: 'POST',
    path: '/api/clinic/admin/quarantine',
    headers: { 'x-api-key': 'cl_live_admin_01', 'x-simulated-peer-ip': '10.0.0.10', 'x-forwarded-for': '10.80.0.5, 198.51.100.77' },
    body: '{}',
  });
  const rUntrustedPeer = await rawHttp(ports.proxy, {
    method: 'POST',
    path: '/api/clinic/admin/quarantine',
    headers: { 'x-api-key': 'cl_live_admin_01', 'x-simulated-peer-ip': '203.0.113.9', 'x-forwarded-for': '10.80.0.5' },
    body: '{}',
  });
  const rLegitAdmin = await rawHttp(ports.proxy, {
    method: 'POST',
    path: '/api/clinic/admin/quarantine',
    headers: { 'x-api-key': 'cl_live_admin_01', 'x-simulated-peer-ip': '10.0.0.10', 'x-forwarded-for': '10.80.0.25' },
    body: '{}',
  });
  check(
    'A9',
    'IP restriction parses XFF right-to-left &amp; rejects untrusted peer spoof',
    rSpoofLeft.status === 403 &amp;&amp; rUntrustedPeer.status === 403 &amp;&amp; rLegitAdmin.status === 200,
    &#96;spoofLeft=&#36;{rSpoofLeft.status}, untrustedPeer=&#36;{rUntrustedPeer.status}, legitAdmin=&#36;{rLegitAdmin.status}&#96;
  );

  // A10
  let directNoCertBlocked = false;
  let directNoCertInfo = 'allowed';
  try {
    const rNoCert = await rawHttps(ports.clinicMtls, { path: '/v1/records/rec-101', tls: { ca: pki.ca } });
    directNoCertInfo = &#96;HTTP &#36;{rNoCert.status}&#96;;
  } catch (err) {
    directNoCertBlocked = true;
    directNoCertInfo = err.code || err.message;
  }
  const rSibling = await rawHttps(ports.clinicMtls, {
    path: '/v1/records/rec-101',
    tls: { ca: pki.ca, cert: pki.billingWorker.cert, key: pki.billingWorker.key },
  });
  const gwMtlsOk = rLegitAdmin.json?.tlsAuthorized === true &amp;&amp; rLegitAdmin.json?.tlsProtocol === 'TLSv1.3' &amp;&amp; rLegitAdmin.json?.callerCN === 'clinic-gateway';
  check(
    'A10',
    'mTLS TLSv1.3 verified + blocks direct no-cert &amp; sibling CN=billing-worker',
    gwMtlsOk &amp;&amp; directNoCertBlocked &amp;&amp; rSibling.status === 403,
    &#96;gwAuthorized=&#36;{rLegitAdmin.json?.tlsAuthorized}, callerCN=&#36;{rLegitAdmin.json?.callerCN}, noCert=&#36;{directNoCertInfo}, siblingWorker=&#36;{rSibling.status}&#96;
  );

  console.log(&#96;&#92;nLAB 2 REFERENCE SCORE: &#36;{score}/10&#96;);
  return score;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const serveMode = process.argv.includes('--serve');
  if (!serveMode) {
    const killer = setTimeout(() =&gt; {
      console.error('TIMEOUT: forcing exit after 18s');
      process.exit(1);
    }, 18_000);
    killer.unref();
  }
  const stack = await createReferenceStack(DEFAULT_PORTS, {
    allowSimulatedPeerHeader: !serveMode || process.env.ALLOW_SIMULATED_PEER_IP === '1',
  });
  if (serveMode) {
    console.log(&#96;Reference Ch2 Gateway listening on http://127.0.0.1:&#36;{stack.ports.proxy} (Ctrl+C to stop)&#96;);
    process.on('SIGINT', async () =&gt; {
      await stack.shutdown();
      process.exit(0);
    });
  } else {
    try {
      const score = await runReferenceGrader(stack);
      process.exitCode = score === 10 ? 0 : 1;
    } finally {
      await stack.shutdown();
    }
  }
}</code></pre>

<p>Real output of <code>node chay/api-gateway-2-5-lab/02-reference-ch2-auth-gateway.mjs</code> (exit code <code>0</code>, score <code>10/10</code>):</p>
<div class="out">[PASS] (1/1) A1 API key via header authenticates consumer &amp; blocks missing key (401) -&gt; noKey=401, valid=200, consumer=kiosk-lobby
[PASS] (1/1) A2 Block ?apikey=, hide_credentials downstream, dual-key rotation &amp; isolated revoke -&gt; query=401, hidden=true, oldAfterRevoke=401, newAfterRevoke=200, otherConsumer=200
[PASS] (1/1) A3 JWT RS256 enforces exp, aud, blocks ?jwt= with 0 upstream hits -&gt; exp=401, wrongAud=401, queryJwt=401, badUpstreamHits=0, valid=200
[PASS] (1/1) A4 Strip spoofed X-User-* everywhere &amp; preserve 403 BOLA in backend -&gt; publicSeenRole=null, rx202Status=403, err=FORBIDDEN_BOLA
[PASS] (1/1) A5 JWKS rotation accepts cl-rs-2026-02 &amp; cooldown caps unknown-kid fetches -&gt; key2Status=200, bogusStatus=401, jwksCallsOn3Bogus=0
[PASS] (1/1) A6 Introspection checks active+scope, caches by SHA-256 in Redis &amp; swaps Phantom Token -&gt; revoked=401, badScope=403, idpCalls=1, rawInRedisKey=false, phantomIss=clinic-gateway-internal
[PASS] (1/1) A7 Fail-closed 503 when IdP Introspection times out (0 upstream hits) -&gt; status=503, clinicHitsAdded=0
[PASS] (1/1) A8 ACL allowlist [clinic-admins] blocks kiosks consumer (403, 0 upstream hits) -&gt; kioskStatus=403, clinicHitsAdded=0
[PASS] (1/1) A9 IP restriction parses XFF right-to-left &amp; rejects untrusted peer spoof -&gt; spoofLeft=403, untrustedPeer=403, legitAdmin=200
[PASS] (1/1) A10 mTLS TLSv1.3 verified + blocks direct no-cert &amp; sibling CN=billing-worker -&gt; gwAuthorized=true, callerCN=clinic-gateway, noCert=ERR_SSL_TLSV13_ALERT_CERTIFICATE_REQUIRED, siblingWorker=403

LAB 2 REFERENCE SCORE: 10/10</div>

<p><strong>Layer 2 — Matching Kong OSS <code>kong:3.9</code> DB-less configuration (Docker):</strong> before copying into Docker, keep four exact OSS details clear:</p>
<ul>
  <li><strong>Built into <code>kong:3.9</code> OSS (free, Apache-2.0):</strong> <code>key-auth</code> (multi-key per consumer, <code>key_in_query: false</code>, <code>hide_credentials: true</code>), <code>jwt</code> (RS256 static public keys matched via <code>key_claim_name: kid</code>, <code>claims_to_verify: ["exp"]</code>, <code>uri_param_names: []</code>), <code>request-transformer</code> (strip spoofed headers — note that <code>request-transformer</code> does <strong>not</strong> support wildcards like <code>X-User-*</code>, so every header name must be listed explicitly), <code>post-function</code> (verify both <code>iss</code> and <code>aud</code>, then overwrite <code>X-User-Id</code>/<code>X-User-Role</code>), <code>acl</code> (allowlist by group), <code>ip-restriction</code> (with <code>KONG_TRUSTED_IPS</code> + <code>KONG_REAL_IP_RECURSIVE=on</code>), and <strong>gateway-to-upstream mTLS</strong> (<code>services[].tls_verify: true</code>, <code>ca_certificates</code>, <code>client_certificate</code>).</li>
  <li><strong>No automatic JWKS fetching in Kong OSS:</strong> the OSS <code>jwt</code> plugin does NOT fetch <code>/.well-known/jwks.json</code> dynamically. To support zero-downtime key rotation (<code>cl-rs-2026-01</code> → <code>cl-rs-2026-02</code>, criterion <code>A5</code>), set <code>key_claim_name: kid</code> (Kong reads <code>kid</code> from the JWT header), declare <strong>both</strong> <code>jwt_secrets</code> under the issuer consumer during the overlap window via Git/decK, and validate <code>payload.iss</code> alongside <code>payload.aud</code> in <code>post-function</code>.</li>
  <li><strong>Why <code>/api/clinic/records/rec-101</code> (<code>A6</code>, <code>A7</code>) is omitted from <code>kong.yml</code>:</strong> RFC 7662 Token Introspection + Redis caching + Phantom Token swapping belong to Kong&#39;s paid Enterprise <code>openid-connect</code> plugin (and client-to-gateway mTLS belongs to Enterprise <code>mtls-auth</code>). On <code>kong:3.9</code> OSS, you run a dedicated OIDC/introspection sidecar or <code>oauth2-proxy</code> (as in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-3-oauth2-oidc">Lesson 2.3</a>) or a thin Node/Spring gateway layer like <code>02-reference-ch2-auth-gateway.mjs</code>.</li>
  <li><strong>Self-contained Docker upstreams:</strong> both <code>services/pharmacy-server.mjs</code> and <code>services/clinic-mtls-server.mjs</code> (complete with TLS 1.3 mTLS and the <code>CN === 'clinic-gateway'</code> allowlist) are provided right below <code>docker-compose.yml</code> so <code>docker compose up -d</code> actually boots cleanly on your machine.</li>
</ul>

<p><em>(The blocks below — <code>docker-compose.yml</code>, the two upstream service scripts, <code>kong.yml</code>, and the CLI commands — were NOT executed on the authoring machine because Docker, Kong, and decK are not installed here; the equivalent behaviors ran live in the Node.js + OpenSSL + Redis demos above.)</em></p>

<pre><code class="language-yaml"># docker-compose.yml — Kong OSS 3.9 DB-less + isolated internal mTLS network (not executed on authoring host — requires Docker)
services:
  pharmacy-node:
    image: node:22-alpine
    working_dir: /app
    command: ["node", "pharmacy-server.mjs"]
    volumes:
      - ./services/pharmacy-server.mjs:/app/pharmacy-server.mjs:ro
    networks:
      - clinic-internal
    # No "ports:" published to the host — only reachable via Kong on clinic-internal!

  clinic-spring:
    image: node:22-alpine  # Swap for your Spring Boot 3 mTLS image listening on 8443 when ready
    working_dir: /app
    command: ["node", "clinic-mtls-server.mjs"]
    volumes:
      - ./services/clinic-mtls-server.mjs:/app/clinic-mtls-server.mjs:ro
      - ./certs/ca.crt:/certs/ca.crt:ro
      - ./certs/srv.crt:/certs/srv.crt:ro
      - ./certs/srv.key:/certs/srv.key:ro
    networks:
      - clinic-internal
    # No "ports:" published to the host — Zero Trust layer 1 (network isolation) + layer 2 (TLS 1.3 mTLS)

  kong:
    image: kong:3.9
    depends_on:
      - pharmacy-node
      - clinic-spring
    environment:
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
      KONG_PROXY_ACCESS_LOG: /dev/stdout
      KONG_PROXY_ERROR_LOG: /dev/stderr
      KONG_ADMIN_LISTEN: 127.0.0.1:8001
      # Trust ONLY your edge load balancer / CDN proxy subnet — NEVER 0.0.0.0/0
      KONG_TRUSTED_IPS: "10.0.0.10/32"
      KONG_REAL_IP_HEADER: X-Forwarded-For
      KONG_REAL_IP_RECURSIVE: "on"
      # Needed only if post-function requires cjson.safe in Kong 3.9 sandbox
      KONG_UNTRUSTED_LUA_SANDBOX_REQUIRES: cjson.safe
    volumes:
      - ./kong.yml:/kong/declarative/kong.yml:ro
    ports:
      - "8000:8000"
    networks:
      - edge-net
      - clinic-internal

networks:
  edge-net:
    driver: bridge
  clinic-internal:
    driver: bridge
    internal: true</code></pre>

<pre><code class="language-javascript">// services/pharmacy-server.mjs — Minimal upstream mounted by docker-compose.yml (not executed in Docker on authoring host)
import http from 'node:http';

const prescriptions = {
  'rx-101': { id: 'rx-101', owner: 'sv-101', drug: 'Paracetamol 500mg' },
  'rx-202': { id: 'rx-202', owner: 'sv-202', drug: 'Amoxicillin 500mg' },
};

http.createServer((req, res) =&gt; {
  const [pathname] = req.url.split('?');
  res.setHeader('content-type', 'application/json');
  if (pathname === '/public-hours') {
    return res.end(JSON.stringify({ service: 'pharmacy-node', hours: '07:30-17:30', seenUserRole: req.headers['x-user-role'] ?? null }));
  }
  if (pathname === '/meds') {
    return res.end(JSON.stringify({
      service: 'pharmacy-node',
      consumerUsername: req.headers['x-consumer-username'] ?? null,
      receivedApiKeyHeader: req.headers['x-api-key'] ?? null,
      meds: ['Paracetamol', 'Vitamin C'],
    }));
  }
  if (pathname.startsWith('/prescriptions/')) {
    const rx = prescriptions[pathname.split('/')[2]];
    const uid = req.headers['x-user-id'] ?? '';
    const roles = String(req.headers['x-user-role'] ?? '').split(',').map((s) =&gt; s.trim()).filter(Boolean);
    if (!rx) { res.statusCode = 404; return res.end(JSON.stringify({ error: 'NOT_FOUND' })); }
    if (!roles.includes('doctor') &amp;&amp; rx.owner !== uid) {
      res.statusCode = 403;
      return res.end(JSON.stringify({ error: 'FORBIDDEN_BOLA', owner: rx.owner, caller: uid }));
    }
    return res.end(JSON.stringify({ service: 'pharmacy-node', prescription: rx, caller: uid, roles }));
  }
  res.statusCode = 404;
  res.end(JSON.stringify({ error: 'NOT_FOUND' }));
}).listen(3001, '0.0.0.0', () =&gt; console.log('pharmacy-node listening on :3001'));</code></pre>

<pre><code class="language-javascript">// services/clinic-mtls-server.mjs — Hardened TLS 1.3 mTLS upstream with CN allowlist (mounted by docker-compose.yml)
import https from 'node:https';
import fs from 'node:fs';

const ALLOWED_CNS = new Set(['clinic-gateway']);

https.createServer(
  {
    key: fs.readFileSync('/certs/srv.key'),
    cert: fs.readFileSync('/certs/srv.crt'),
    ca: fs.readFileSync('/certs/ca.crt'),
    requestCert: true,
    rejectUnauthorized: true,
    minVersion: 'TLSv1.3',
  },
  (req, res) =&gt; {
    res.setHeader('content-type', 'application/json');
    const callerCN = req.socket.getPeerCertificate()?.subject?.CN ?? null;
    if (!req.socket.authorized || !ALLOWED_CNS.has(callerCN)) {
      res.statusCode = 403;
      return res.end(JSON.stringify({ error: 'FORBIDDEN_CALLER_CN', callerCN }));
    }
    if (req.method === 'POST' &amp;&amp; req.url.split('?')[0] === '/v1/admin/quarantine') {
      return res.end(JSON.stringify({
        service: 'clinic-spring',
        quarantine: 'ACTIVATED',
        consumer: req.headers['x-consumer-username'] ?? null,
        groups: req.headers['x-consumer-groups'] ?? null,
        tlsAuthorized: req.socket.authorized,
        tlsProtocol: req.socket.getProtocol(),
        callerCN,
      }));
    }
    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'NOT_FOUND' }));
  }
).listen(8443, '0.0.0.0', () =&gt; console.log('clinic-spring mTLS listening on :8443'));</code></pre>

<pre><code class="language-yaml"># kong.yml — Kong OSS 3.9 DB-less (_format_version: "3.0", not executed on authoring host)
# Replace placeholder PEM blocks and UUIDs with the certificates generated by openssl below.
# Note: /api/clinic/records/rec-101 (A6/A7 RFC 7662 Introspection + Phantom Token) is intentionally
# omitted here because Kong OSS 3.9 does not include the Enterprise openid-connect plugin.
_format_version: "3.0"
_transform: true

ca_certificates:
  - id: 11111111-1111-4111-8111-111111111111
    cert: |
      &lt;PASTE certs/ca.crt HERE&gt;

certificates:
  - id: 22222222-2222-4222-8222-222222222222
    cert: |
      &lt;PASTE certs/gw.crt (CN=clinic-gateway) HERE&gt;
    key: |
      &lt;PASTE certs/gw.key HERE&gt;

consumers:
  - username: kiosk-lobby
    custom_id: kiosk-01
    keyauth_credentials:
      - key: cl_live_kiosk_01
      - key: cl_live_kiosk_02
    acls:
      - group: kiosks

  - username: clinic-admin-bot
    custom_id: admin-01
    keyauth_credentials:
      - key: cl_live_admin_01
    acls:
      - group: clinic-admins

  - username: idp-campus-students
    custom_id: idp-issuer-01
    # Kong OSS does NOT auto-fetch JWKS: declare BOTH old and new kids here during rotation overlap
    jwt_secrets:
      - key: cl-rs-2026-01
        algorithm: RS256
        rsa_public_key: |
          -----BEGIN PUBLIC KEY-----
          &lt;PASTE IdP RS256 PUBLIC KEY PEM FOR cl-rs-2026-01 HERE&gt;
          -----END PUBLIC KEY-----
      - key: cl-rs-2026-02
        algorithm: RS256
        rsa_public_key: |
          -----BEGIN PUBLIC KEY-----
          &lt;PASTE IdP RS256 PUBLIC KEY PEM FOR cl-rs-2026-02 HERE&gt;
          -----END PUBLIC KEY-----

services:
  - name: pharmacy-public-service
    url: http://pharmacy-node:3001/public-hours
    routes:
      - name: pharmacy-public-route
        paths: ["~/api/pharmacy/public-hours$"]
        methods: ["GET"]
        strip_path: true
        plugins:
          # request-transformer does NOT support wildcards (no X-User-*): list every header explicitly!
          - name: request-transformer
            config:
              remove:
                headers:
                  - X-User-Id
                  - X-User-Role
                  - X-Consumer-ID
                  - X-Consumer-Custom-ID
                  - X-Consumer-Username
                  - X-Consumer-Groups
                  - X-Credential-Identifier
                  - x-api-key
                  - Authorization

  - name: pharmacy-meds-service
    url: http://pharmacy-node:3001/meds
    routes:
      - name: pharmacy-meds-route
        paths: ["~/api/pharmacy/meds$"]
        methods: ["GET"]
        strip_path: true
        plugins:
          - name: key-auth
            config:
              key_names: ["x-api-key"]
              key_in_header: true
              key_in_query: false
              key_in_body: false
              hide_credentials: true
              run_on_preflight: false

  - name: pharmacy-rx-service
    url: http://pharmacy-node:3001/prescriptions
    routes:
      - name: pharmacy-rx-route
        paths: ["/api/pharmacy/prescriptions/"]
        methods: ["GET"]
        strip_path: true
        plugins:
          - name: jwt
            config:
              # Match JWT header "kid" against jwt_secrets[].key so cl-rs-2026-01 &amp; -02 overlap cleanly
              key_claim_name: kid
              claims_to_verify: ["exp"]
              uri_param_names: []
              cookie_names: []
              run_on_preflight: false
          - name: post-function
            config:
              access:
                - |
                  local cjson = require "cjson.safe"
                  local raw_jwt = kong.ctx.shared.authenticated_jwt_token
                  if not raw_jwt then return kong.response.exit(401, { message = "Unauthorized" }) end
                  local part = raw_jwt:match("^[^%.]+%.([^%.]+)%.")
                  local payload = cjson.decode(ngx.decode_base64((part:gsub("-", "+"):gsub("_", "/")) .. string.rep("=", (4 - #part % 4) % 4)))
                  if not payload or payload.iss ~= "https://idp.campus.local" or payload.aud ~= "clinic-api" then
                    return kong.response.exit(401, { message = "Unauthorized" })
                  end
                  kong.service.request.clear_header("Authorization")
                  kong.service.request.set_header("X-User-Id", tostring(payload.sub or ""))
                  kong.service.request.set_header("X-User-Role", tostring(payload.role or ""))

  - name: clinic-admin-service
    protocol: https
    host: clinic-spring
    port: 8443
    path: /v1/admin/quarantine
    tls_verify: true
    tls_verify_depth: 2
    ca_certificates:
      - 11111111-1111-4111-8111-111111111111
    client_certificate: 22222222-2222-4222-8222-222222222222
    routes:
      - name: clinic-quarantine-route
        paths: ["~/api/clinic/admin/quarantine$"]
        methods: ["POST"]
        strip_path: true
        plugins:
          - name: key-auth
            config:
              key_names: ["x-api-key"]
              key_in_query: false
              hide_credentials: true
              run_on_preflight: false
          - name: acl
            config:
              allow: ["clinic-admins"]
              hide_groups_header: false
          - name: ip-restriction
            config:
              allow: ["10.80.0.0/24"]</code></pre>

<pre><code class="language-bash"># 1. Generate internal CA + server cert (SAN DNS:clinic-spring) + gateway client cert (CN=clinic-gateway)
mkdir -p certs
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes &#92;
  -keyout certs/ca.key -out certs/ca.crt -days 30 -subj "/CN=Clinic-Internal-CA"
printf "subjectAltName=DNS:clinic-spring,IP:127.0.0.1&#92;nextendedKeyUsage=serverAuth&#92;n" &gt; certs/srv.ext
openssl req -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes &#92;
  -keyout certs/srv.key -out certs/srv.csr -subj "/CN=clinic-spring"
openssl x509 -req -in certs/srv.csr -CA certs/ca.crt -CAkey certs/ca.key &#92;
  -CAcreateserial -out certs/srv.crt -days 30 -extfile certs/srv.ext
printf "extendedKeyUsage=clientAuth&#92;n" &gt; certs/cli.ext
openssl req -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes &#92;
  -keyout certs/gw.key -out certs/gw.csr -subj "/CN=clinic-gateway"
openssl x509 -req -in certs/gw.csr -CA certs/ca.crt -CAkey certs/ca.key &#92;
  -CAcreateserial -out certs/gw.crt -days 30 -extfile certs/cli.ext

# 2. Validate declarative config offline with decK before starting Kong
deck file validate kong.yml

# 3. Start the isolated Compose stack and verify auth, header stripping, and IP restriction
docker compose up -d
CL_LIVE_KIOSK_01=cl_live_kiosk_01
curl -i "http://127.0.0.1:8000/api/pharmacy/meds?apikey=&#36;CL_LIVE_KIOSK_01"
curl -i -H "x-api-key: &#36;CL_LIVE_KIOSK_01" http://127.0.0.1:8000/api/pharmacy/meds
curl -i -H "X-User-Role: doctor" http://127.0.0.1:8000/api/pharmacy/public-hours
# Hits ip-restriction (priority 990) BEFORE acl (950) -&gt; 403 with {"message":"IP address not allowed: &lt;Docker bridge IP&gt;"} (plus request_id)
curl -i -X POST -H "x-api-key: &#36;CL_LIVE_KIOSK_01" http://127.0.0.1:8000/api/clinic/admin/quarantine

# 4. To test ACL (403) and a valid mTLS call (200) locally from your host:
#    Temporarily add your Docker bridge subnet (e.g. 172.16.0.0/12 or 192.168.65.0/24 — check docker compose logs kong)
#    to ip-restriction.config.allow in kong.yml, run docker compose restart kong, then:
curl -i -X POST -H "x-api-key: &#36;CL_LIVE_KIOSK_01" http://127.0.0.1:8000/api/clinic/admin/quarantine
CL_LIVE_ADMIN_01=cl_live_admin_01
curl -i -X POST -H "x-api-key: &#36;CL_LIVE_ADMIN_01" http://127.0.0.1:8000/api/clinic/admin/quarantine
#    (Remember to remove the temporary local Docker subnet from allow afterwards!)</code></pre>

<p><strong>What you will observe on real Docker + <code>kong:3.9</code>:</strong> <code>deck file validate kong.yml</code> reports zero schema errors. Once <code>docker compose up -d</code> starts, <code>GET /api/pharmacy/meds?apikey=...</code> returns <code>401 Unauthorized</code> directly from Kong; <code>GET /api/pharmacy/meds</code> with <code>-H "x-api-key: cl_live_kiosk_01"</code> returns <code>200 OK</code> with <code>X-Consumer-Username: kiosk-lobby</code> injected and <code>x-api-key</code> stripped; and <code>GET /api/pharmacy/public-hours</code> with <code>-H "X-User-Role: doctor"</code> reaches Node.js with <code>seenUserRole: null</code>. On the 4th <code>curl</code> (<code>POST /api/clinic/admin/quarantine</code> from your host), remember Kong OSS 3.9&#39;s plugin priority order: <strong><code>key-auth</code> (1250) → <code>ip-restriction</code> (990) → <code>acl</code> (950)</strong>. Because your host&#39;s Docker bridge IP is outside <code>10.80.0.0/24</code>, <code>ip-restriction</code> triggers first and rejects the request with <code>403 Forbidden</code> whose JSON body includes <code>{"message":"IP address not allowed: &lt;Docker bridge IP&gt;"}</code> (alongside Kong&#39;s <code>request_id</code>) — before <code>acl</code> ever runs. To verify <code>acl</code> and mTLS end to end on localhost, temporarily add your Docker bridge range (e.g. <code>172.16.0.0/12</code> or Docker Desktop&#39;s <code>192.168.65.0/24</code>) to <code>ip-restriction.config.allow</code> and restart Kong: now <code>cl_live_kiosk_01</code> passes IP restriction and is rejected by <code>acl</code> with <code>403 Forbidden</code> (body includes <code>{"message":"You cannot consume this service"}</code> plus <code>request_id</code>), while <code>cl_live_admin_01</code> passes all three plugins plus TLS 1.3 mTLS (<code>CN=clinic-gateway</code>) and returns <code>200 OK</code> (<code>{"service":"clinic-spring","quarantine":"ACTIVATED",...}</code>). Meanwhile, because <code>clinic-internal</code> has <code>internal: true</code> and neither backend publishes <code>ports:</code>, no external host can reach <code>pharmacy-node</code> or <code>clinic-spring</code> around Kong.</p>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Challenge A — Instant revocation via OIDC Back-Channel Logout:</strong> add a <code>POST /oidc/backchannel-logout</code> endpoint to <code>02-reference-ch2-auth-gateway.mjs</code> plus a Redis set index <code>user_tokens:&#36;{sub}</code> so logging out <code>sv-101</code> deletes every cached <code>introspect:sha256:*</code> entry immediately instead of waiting for the 30-second TTL.</li>
  <li><strong>Challenge B — Zero-downtime mTLS client certificate rotation:</strong> mint a second certificate <code>gwCertV2</code> (still <code>CN=clinic-gateway</code>) in <code>02-reference-ch2-auth-gateway.mjs</code>, swap the gateway&#39;s active TLS credentials at runtime while requests are in flight, and verify <code>clinic-spring</code> accepts both generations seamlessly with zero failed requests.</li>
  <li><strong>Challenge C — Automated Chapter 2 security policy gate in CI:</strong> extend your <code>scripts/policy-check.mjs</code> from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-4-lab-1">Lab 1</a> so CI automatically fails any Pull Request whose <code>kong.yml</code> enables <code>key_in_query: true</code>, leaves <code>claims_to_verify</code> empty on a <code>jwt</code> plugin, sets <code>tls_verify: false</code> on an HTTPS upstream, or puts <code>0.0.0.0/0</code> in <code>KONG_TRUSTED_IPS</code>.</li>
</ul>

<h3>🛠 Course Project Milestone 2 — Authentication, ACL/IP &amp; Zero Trust mTLS for your ongoing project</h3>
<p>Build directly on top of your <code>milestone-1</code> tag from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-4-lab-1">Lab 1</a>. In Milestone 1 your gateway routed traffic safely across two stacks; in Milestone 2 you lock the front door AND the back door so every caller is verified at the gateway and no service is reachable directly from outside.</p>

<p class="note-ct"><strong>Guidance for LabFlow Front Door (your LabFlow AI project):</strong> this section gives requirements, folder layout, and acceptance criteria ONLY — not a copy-paste solution. For LabFlow Front Door, attach <code>key-auth</code> (prefixed keys like <code>lf_live_</code>, <code>key_in_query: false</code>, <code>hide_credentials: true</code>, dual-key ready) for IoT sensors/partners calling the Lab service (Node.js); attach RS256 <code>jwt</code> (<code>claims_to_verify: ["exp"]</code>, strip all client <code>X-User-*</code> headers on public &amp; protected routes, keep <code>403 BOLA</code> inside Spring Boot) for students/lecturers calling the Booking service (Spring Boot); protect admin routes with <code>acl</code> allowlist + <code>ip-restriction</code> (with strict <code>KONG_TRUSTED_IPS</code>); and isolate both backends on a Docker <code>internal: true</code> network with TLS 1.3 mTLS between Kong and Spring Boot.</p>

<table>
  <thead>
    <tr><th>Project topic (chosen in Lesson 0.8)</th><th>What you build in Milestone 2</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Default — LabFlow Front Door</strong></td><td><code>key-auth</code> (dual-key + <code>hide_credentials</code>) for IoT/partners, RS256 <code>jwt</code> + header stripping + Spring Boot BOLA <code>403</code> for student bookings, <code>acl</code> (<code>lab-admins</code>) + <code>ip-restriction</code> for admin routes, and <code>internal: true</code> Docker network + mTLS to Spring Boot Bookings.</td></tr>
    <tr><td><strong>Track 1 — Tiered Weather / FX API</strong></td><td>Separate Consumers (<code>free-partner</code>, <code>pro-partner</code>) with <code>key-auth</code> (blocking <code>?apikey=</code>, dual-key rotation) + <code>acl</code> group <code>pro-tier</code> guarding the 14-day forecast route, plus isolated backend network.</td></tr>
    <tr><td><strong>Track 2 — Event Ticketing / Homestay</strong></td><td>RS256 <code>jwt</code> for buyers with public-route header stripping and backend <code>403 BOLA</code> on <code>GET /reservations/:id</code>, <code>acl</code> (<code>organizers</code>) + <code>ip-restriction</code> for organizer routes, and mTLS to Spring Boot Reservations.</td></tr>
    <tr><td><strong>Track 3 — Learning Platform BFF (Web + Mobile)</strong></td><td>Web OIDC Token Handler BFF (<code>HttpOnly; SameSite=Lax</code> cookie + Redis session) or <code>oauth2-proxy</code>, Mobile RS256 <code>jwt</code> at Kong (<code>claims_to_verify: ["exp"]</code>), <code>acl</code> for <code>instructors</code>, and mTLS to Spring Boot Progress.</td></tr>
    <tr><td><strong>Track 4 — Mini E-Commerce Gateway</strong></td><td>RS256 <code>jwt</code> for shoppers + BOLA <code>403</code> on <code>GET /orders/:id</code>, <code>key-auth</code> + <code>acl</code> (<code>warehouse-bots</code>) + <code>ip-restriction</code> for warehouse webhooks, and <code>internal: true</code> network + mTLS to Spring Boot Orders.</td></tr>
    <tr><td><strong>Track 5 — Self-chosen (đồ án nhóm / personal)</strong></td><td>Apply all four Chapter 2 layers (API key/Consumer, JWT or OIDC introspection, ACL + IP restriction, network isolation + mTLS) to your own services and document any deviations in <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>Recommended Milestone 2 repository layout (extending Milestone 1):</strong></p>
<pre><code class="language-text">my-api-gateway-project/
├── .gitignore                        # MUST ignore certs/*.key, .env, and live secrets!
├── docker-compose.yml                # kong:3.9 DB-less + edge-net + internal:true network + KONG_TRUSTED_IPS
├── certs/                            # Local dev CA &amp; leaf certs (generated by script, private keys NEVER committed)
├── gateway/
│   ├── base.yaml                     # Upstreams, CA/client certs placeholders, global policies
│   ├── consumers.yaml                # Consumers, ACL groups, key/JWT credential templates
│   ├── services/
│   │   ├── service-a.yaml            # Node.js routes (public header strip + key-auth / jwt)
│   │   └── service-b.yaml            # Spring Boot routes (tls_verify: true + acl + ip-restriction)
│   └── kong.yml                      # Merged declarative bundle passing deck file validate
├── docs/
│   ├── adr-01-routing-upstreams.md   # From Milestone 1
│   └── adr-02-auth-zero-trust.md     # Auth matrix (route -&gt; 401/403 owner), key rotation runbook, OSS vs Enterprise notes
├── scripts/
│   ├── gen-dev-certs.sh              # Generates local Internal CA + SAN server cert + gateway client cert
│   ├── policy-check.mjs              # Extended: blocks key_in_query, empty claims_to_verify, tls_verify:false, 0.0.0.0/0
│   └── auth-audit.sh                 # Automated negative + positive curl checks (401, 403 BOLA, 403 ACL, 403 IP, 200)
└── NOTES.md                          # Add your 2 summary sentences for Chapter 2</code></pre>

<div class="callout ok">
  <p><strong>🎯 Milestone 2 — Done when:</strong></p>
  <ul>
    <li>Git commit/tag <code>milestone-2</code> includes <code>gateway/consumers.yaml</code>, updated <code>gateway/kong.yml</code> passing <code>deck file validate</code>, <code>scripts/gen-dev-certs.sh</code>, <code>scripts/auth-audit.sh</code>, and <code>docs/adr-02-auth-zero-trust.md</code> — and <code>git status</code> confirms zero private keys (<code>*.key</code>) or live secrets are tracked.</li>
    <li>Running <code>scripts/auth-audit.sh</code> proves BOTH positive and negative paths: missing/query API key → <code>401</code>; expired/wrong-<code>aud</code> JWT → <code>401</code>; spoofed <code>X-User-Role: admin</code> stripped on public and protected routes (backend still returns <code>403 BOLA</code>); unauthorized ACL group or spoofed left-side <code>X-Forwarded-For</code> → <code>403</code>; legitimate requests → <code>200</code>.</li>
    <li>Backend services publish zero host <code>ports:</code> (Docker <code>internal: true</code> network), Admin API <code>:8001</code> is bound to loopback only, and the Spring Boot service verifies mTLS (<code>TLSv1.3</code> + Internal CA + allowed gateway <code>CN</code>).</li>
    <li><code>NOTES.md</code> has your two handwritten Chapter 2 sentences: <em>what gateway auth/ACL/IP/mTLS solves</em>, and <em>what breaks when misconfigured</em>.</li>
  </ul>
</div>

<h3>How companies run this in production</h3>
<ul>
  <li><strong>Every security plugin option is linted in Git before merge:</strong> platform teams run an automated policy checker on every PR targeting <code>kong.yml</code> or Terraform/Helm manifests — blocking <code>key_in_query: true</code>, empty <code>claims_to_verify</code>, <code>tls_verify: false</code>, wildcard <code>KONG_TRUSTED_IPS=0.0.0.0/0</code>, or accidental exposure of Kong&#39;s Admin API.</li>
  <li><strong>Separate CAs, key prefixes, and IdP realms per environment:</strong> dev, staging, and production NEVER share an Internal CA, signing key, or API key prefix (preventing cross-environment leaks like the bucket incident above<code></code>).</li>
  <li><strong>Zero-downtime rotation is scripted and rehearsed:</strong> API keys rotate with a two-key overlap window per consumer, JWT signing keys publish both old and new <code>kid</code>s in JWKS before switching, and internal mTLS leaf certs rotate automatically (for example via short-lived certificates issued by cert-manager or Vault PKI).</li>
  <li><strong>Negative smoke-tests run right after every deploy:</strong> just like checking that valid routes return <code>200</code>, production CI fires negative probes (no token, expired token, spoofed <code>X-User-Role</code>, wrong ACL group) to confirm no refactor accidentally detached an auth plugin.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Once Kong verifies a user&#39;s JWT at the gateway, can we remove all authorization checks inside our Node.js and Spring Boot services?"</strong>
    <br /><em>Sample answer:</em> No. The gateway handles <strong>authentication (<code>401</code>)</strong> and coarse-grained <strong>ACL / scope checks (<code>403</code>)</strong>, but it does not own database records. Only the backend service knows whether prescription <code>rx-202</code> belongs to student <code>sv-101</code> or <code>sv-202</code>, so the service MUST still enforce object-level ownership (<strong>BOLA — OWASP API1:2023</strong>) and sensitive function roles (<strong>BFLA</strong>).
    <br /><em>Follow-up "why":</em> "Why do we still have to strip <code>X-User-Role</code> on public routes that don&#39;t even have the <code>jwt</code> plugin enabled?"
    <br /><em>Common mistake:</em> Saying "the gateway already checked auth so backend can trust everything" — or forgetting that unauthenticated public routes also forward client headers unless stripped.</li>
  <li><strong>[Fresher → 1–2 years] "Your gateway calls an OAuth2 IdP&#39;s <code>/oauth/introspect</code> endpoint. Why did a revoked token still get <code>200 OK</code> in staging, and what should happen if the IdP hangs for 5 seconds?"</strong>
    <br /><em>Sample answer:</em> Under RFC 7662, the IdP returns <code>HTTP 200</code> with <code>{"active": false}</code> for a revoked token because the gateway&#39;s own Basic Auth request succeeded — the gateway MUST check <code>body.active === true</code>, <code>iss</code>, <code>aud</code>, and <code>scope</code>. If the IdP hangs past a short timeout (e.g., 250–500 ms), authentication MUST <strong>fail closed</strong> (return <code>503</code> or <code>401</code>), never fail open, while short-TTL SHA-256 Redis caching absorbs steady traffic.
    <br /><em>Follow-up "why":</em> "Why do we hash the opaque token with SHA-256 before using it as a Redis cache key?"
    <br /><em>Common mistake:</em> Treating HTTP 200 as valid, storing raw bearer tokens as plaintext Redis keys, or suggesting fail-open "for availability".</li>
  <li><strong>[1–2 years] "An attacker outside the campus network bypassed our gateway&#39;s <code>ip-restriction</code> plugin simply by sending <code>X-Forwarded-For: 10.80.0.5</code>. How did that work and how do you fix it in Kong?"</strong>
    <br /><em>Sample answer:</em> Either the gateway read <code>X-Forwarded-For</code> from the left (client-controlled) or <code>KONG_TRUSTED_IPS</code> was misconfigured as <code>0.0.0.0/0</code> (trusting every client). The fix is setting <code>KONG_TRUSTED_IPS</code> strictly to the actual CDN/load-balancer CIDR(s), setting <code>KONG_REAL_IP_HEADER=X-Forwarded-For</code> and <code>KONG_REAL_IP_RECURSIVE=on</code> so Kong walks the header from <strong>right to left</strong> and stops at the first untrusted IP.
    <br /><em>Follow-up "why":</em> "What happens if an attacker bypasses your CDN and hits the gateway&#39;s public IP directly with a forged <code>X-Forwarded-For</code>?"
    <br /><em>Common mistake:</em> Recommending "strip <code>X-Forwarded-For</code> at the gateway" without realizing the CDN is what sets it, or leaving <code>trusted_ips</code> as <code>0.0.0.0/0</code>.</li>
  <li><strong>[3+ years] "We turned on mTLS between Kong and Spring Boot using our company Internal CA. If a compromised sibling microservice container (<code>billing-worker</code>) inside the same cluster holds a valid certificate from that same Internal CA, can it call <code>clinic-spring</code> directly?"</strong>
    <br /><em>Sample answer:</em> Yes, if <code>clinic-spring</code> only verifies the CA signature (<code>rejectUnauthorized: true</code>). Checking the CA proves <em>membership in the cluster</em>, not <em>permission to call this specific service</em>. True Zero Trust requires verifying the peer certificate&#39;s identity — an explicit allowlist on <code>CN</code> or SAN URI (e.g. allowing only <code>CN=clinic-gateway</code>) — combined with network policies / Docker <code>internal: true</code> networks and short-lived internal tokens.
    <br /><em>Follow-up "why":</em> "How do you rotate the Internal CA itself without dropping live mTLS traffic between Kong and 20 backend services?"
    <br /><em>Common mistake:</em> Equating "CA-signed mTLS enabled" with full service-to-service authorization and forgetting lateral movement across sibling containers sharing one CA.</li>
</ol>

<p><strong>Next step:</strong> lock in your Chapter 2 reflexes with the 8 scenario questions in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-6-quiz">Chapter 2 Quiz (2.6)</a> before moving on to protecting the system from traffic spikes and abuse in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Chapter 3 (Lesson 3.1 — Rate limiting algorithms)</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run the unmodified starter <code>node chay/api-gateway-2-5-lab/01-starter-ch2-auth-gateway.mjs</code> (if running outside this repo, ensure <code>openssl</code> is in your <code>PATH</code>, run <code>npm init -y &amp;&amp; npm i ioredis</code>, start Redis via <code>docker run --rm -p 6379:6379 redis:7-alpine</code>, and pass <code>REDIS_URL=redis://127.0.0.1:6379</code>). Confirm exit code <code>1</code>, score <code>LAB 2 STARTER SCORE: 1/10</code>, and inspect how <code>A2</code>–<code>A4</code> and <code>A6</code>–<code>A10</code> leak <code>200</code> while <code>A5</code> falsely rejects the rotated-key token with <code>401</code>.</li>
<li>Copy <code>01-starter-ch2-auth-gateway.mjs</code> to your working file and patch <code>A2</code> through <code>A10</code> one layer at a time (API key + dual-key + isolated revoke → JWT + header strip + RFC 7517 JWKS full replacement/TTL/cooldown → Introspection + SHA-256 Redis + Phantom Token + fail-closed <code>503</code> → ACL + right-to-left XFF + TLS 1.3 mTLS + <code>CN</code> allowlist), re-running after each fix.</li>
<li>Run <code>node chay/api-gateway-2-5-lab/02-reference-ch2-auth-gateway.mjs</code> to verify <code>10/10</code> (exit code <code>0</code>), then run <code>node chay/api-gateway-2-5-lab/03-redteam-audit-verification.mjs</code> to inspect all 9 live <code>curl -i</code> checks, the hashed Redis keyspace (check #7), and all 3 Node <code>https</code> mTLS backdoor rejections (check #11).</li>
<li>Apply Milestone 2 to your ongoing course project repository, run your <code>scripts/auth-audit.sh</code>, verify zero private keys are tracked by Git, and create tag <code>milestone-2</code>.</li>
</ol>
<p><strong>Done when:</strong> your patched starter prints <code>10/10</code> with zero <code>[FAIL]</code> lines and exit code <code>0</code>; <code>03-redteam-audit-verification.mjs</code> confirms <code>401</code> on <code>?apikey=</code> and <code>op_revoked</code>, <code>403 FORBIDDEN_BOLA</code> on spoofed <code>rx-202</code>, <code>introspect:sha256:...</code> in Redis, <code>403</code> on ACL/left-spoofed XFF, <code>TLSv1.3</code> + <code>callerCN: clinic-gateway</code> on legit calls, and <code>TLS_REJECTED</code> / <code>403 FORBIDDEN_CALLER_CN</code> on all three direct backdoor probes; and your course project has tag <code>milestone-2</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">hide_credentials &amp; key_in_query</span><span class="v">Two <code>key-auth</code> hardening flags: strip the API key before forwarding to upstreams, and refuse keys sent in URL query strings.</span></div>
  <div class="kv"><span class="k">Dual-key rotation</span><span class="v">Attaching two active API keys to one Consumer during a migration window so clients switch smoothly before the old key is revoked.</span></div>
  <div class="kv"><span class="k">Header stripping &amp; BOLA boundary</span><span class="v">Deleting every client-supplied <code>X-User-*</code>/<code>X-Consumer-*</code> header at the gateway (even on public routes) while keeping per-object ownership checks (<code>403</code>) in the backend.</span></div>
  <div class="kv"><span class="k">RFC 7662 Introspection &amp; Phantom Token</span><span class="v">Validating an opaque external token at the IdP (checking <code>active === true</code>), caching by SHA-256 in Redis, and swapping it for a short-lived internal JWT.</span></div>
  <div class="kv"><span class="k">Fail-closed (503)</span><span class="v">Refusing requests with <code>503</code> when the IdP times out instead of letting unverified traffic slip through.</span></div>
  <div class="kv"><span class="k">Right-to-left XFF parsing</span><span class="v">Walking <code>X-Forwarded-For</code> from the rightmost hop backwards across <code>TRUSTED_PROXIES</code> so attackers cannot spoof internal IPs on the left.</span></div>
  <div class="kv"><span class="k">mTLS + CN allowlist (Zero Trust)</span><span class="v">Two-way TLS 1.3 authentication where the backend checks both the Internal CA signature and an explicit list of allowed caller identities (<code>CN=clinic-gateway</code>).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Never leave default auth settings untouched: disable query-string keys/JWTs, hide API keys downstream, enforce <code>claims_to_verify: ["exp"]</code> plus <code>iss</code>/<code>aud</code>, and support two-key / multi-<code>kid</code> overlap windows for zero-downtime rotation.</li>
  <li>Strip all client-supplied <code>X-User-*</code> and <code>X-Consumer-*</code> headers on EVERY route (including public routes) so attackers cannot inject roles or bypass backend <code>403 BOLA</code> checks.</li>
  <li>For RFC 7662 opaque tokens, always check <code>body.active === true</code> and <code>scope</code>, cache in Redis using SHA-256 hashed keys (never raw tokens), swap to a short-lived Phantom JWT internally, and fail CLOSED (<code>503</code>) on IdP timeout.</li>
  <li>Combine ACL allowlists with right-to-left <code>X-Forwarded-For</code> extraction via strict <code>KONG_TRUSTED_IPS</code> — never <code>0.0.0.0/0</code> and never index 0.</li>
  <li>Lock the back door with Defense in Depth: isolate backend containers on an <code>internal: true</code> network with no host <code>ports:</code>, require TLS 1.3 mTLS, and verify an explicit <code>CN</code> allowlist so even a compromised sibling container cannot move laterally.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Official Documentation</span><span class="lc-sub">Reference for Kong Gateway plugins (key-auth, jwt, acl, ip-restriction, request-transformer, post-function) and OSS vs Enterprise boundaries.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less &amp; Declarative Configuration</span><span class="lc-sub">Official guide for KONG_DATABASE=off, _format_version 3.0 consumers, credentials, certificates, and upstream mTLS settings.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">decK — Declarative CLI for Kong</span><span class="lc-sub">Validate and diff Kong declarative YAML files offline in CI before shipping auth or ACL changes.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Covers API1 (BOLA), API2 (Broken Authentication), API5 (BFLA), and API8 (Security Misconfiguration) tested directly in this lab.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Authentication, Headers &amp; Status Codes</span><span class="lc-sub">Clear reference for 401 vs 403 vs 503 semantics, Authorization Bearer headers, and X-Forwarded-For proxy behavior.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.5 · Lab 2 &amp; Mốc dự án 2</span>
<h2>Gia cố toàn bộ lớp bảo vệ ở cửa vào — từ API key, JWT tới OIDC introspection, ACL, giới hạn IP và mTLS</h2>
<p class="lead">Xác thực và phân quyền chỉ thực sự ăn sâu khi mọi lớp phối hợp nhịp nhàng dưới đòn tấn công thật. Trong bài lab thực hành này, bạn sẽ tự chẩn đoán và vá chín lỗ hổng bảo mật Chương 2 trên một gateway đứng trước hai service (Node.js + Spring Boot qua kênh TLS 1.3 mTLS kèm cache Redis thật), kiểm định lại bằng lệnh <code>curl</code> và các đòn đột nhập cửa sau, đối chiếu cấu hình Kong OSS <code>kong:3.9</code> DB-less, và hoàn thành Mốc dự án 2 cho dự án xuyên suốt của bạn.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá nền: cơ chế xác thực &amp; lỗi BOLA (<a href="/courses/api-design/learn?lessonSlug=api-6-1-xac-thuc">API Design 6.1</a>, <a href="/courses/api-design/learn?lessonSlug=api-6-2-phan-quyen">6.2</a>), cấu tạo JWT, JWKS &amp; các bẫy kinh điển (<a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Web Security 4.3</a>, <a href="/courses/authentication/learn?lessonSlug=auth-4-4-khoa-va-jwks">Authentication 4.4</a>, <a href="/courses/authentication/learn?lessonSlug=auth-4-7-lab-kiem-jwt">Lab 4</a>), nền tảng OAuth2/OIDC &amp; RBAC (<a href="/courses/authentication/learn?lessonSlug=auth-8-1-oauth-la-gi">Authentication 8.1</a>, <a href="/courses/authentication/learn?lessonSlug=auth-9-2-rbac">9.2</a>), chứng chỉ X.509 &amp; header <code>X-Forwarded-For</code> (<a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-3-chung-chi">Networking 6.3</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-5-proxy-header">7.5</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Log từ A đến Z 13.3</a>), và mạng cách ly Docker (<a href="/courses/docker/learn?lessonSlug=dk-8-1-mang-bridge">Docker 8.1</a>, <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">8.2</a>).</p></div>
<p><strong>Tổng hợp trọn Chương 2 của khoá này:</strong> bài lab gộp cả bốn bài dạy Chương 2 vào một kiến trúc phòng thủ xuyên suốt — API key tách theo Consumer (đối tượng tiêu thụ API), <code>hide_credentials</code> (ẩn khoá trước khi chuyển tiếp), chặn rò qua query string và xoay vòng hai khoá không gián đoạn (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Bài 2.1</a>); kiểm JWT RS256 tập trung tại cổng, ép kiểm <code>exp</code>/<code>aud</code>, xoá sạch header giả <code>X-User-*</code> trên cả tuyến công khai lẫn tuyến bảo vệ để giữ nguyên chốt <code>403 BOLA</code> ở backend, và xoay khoá JWKS có cooldown chống DoS <code>kid</code> lạ (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a>); Token Introspection theo chuẩn RFC 7662 (hỏi lại máy chủ danh tính với token mờ) kèm cache Redis băm SHA-256, đổi sang Phantom Token (JWT nội bộ ngắn hạn) và đóng cửa <code>503</code> khi IdP treo (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-3-oauth2-oidc">Bài 2.3</a>); cùng danh sách trắng nhóm ACL (danh sách kiểm soát truy cập), giới hạn IP đọc <code>X-Forwarded-For</code> từ phải sang trái và mTLS (TLS xác thực hai chiều) chuẩn Zero Trust có kiểm danh sách trắng <code>CN</code> xuống service (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>).</p>

<h3>Bối cảnh &amp; nhiệm vụ thực tế (ticket thực tập GW-205)</h3>
<p>Hãy đặt mình vào tuần thứ ba thực tập ở một đội backend. Nhóm an ninh vừa quét kiểm thử trước ngày mở chạy cho một cổng dịch vụ nội bộ mới — <strong>Phòng khám &amp; Quầy thuốc khuôn viên (Campus Clinic &amp; Pharmacy Hub)</strong> — đặt một API Gateway duy nhất trước hai service: <strong><code>pharmacy-node</code></strong> (service Node.js phục vụ màn hình kiosk sảnh và đơn thuốc sinh viên/bác sĩ) và <strong><code>clinic-spring</code></strong> (service Spring Boot giữ hồ sơ khám bệnh và công tắc phong toả khẩn cấp). Hãy hình dung một khu phòng khám nhiều tầng có một quầy lễ tân chung: màn hình kiosk trình thẻ đối tác ở sảnh (API key — không viết lên sổ khách công khai), sinh viên và bác sĩ quẹt thẻ điện tử có dấu mộc và hạn dùng (JWT), khách bên ngoài cầm phiếu mờ không ghi thông tin nhạy cảm buộc lễ tân gọi điện xác nhận với tổng đài trung tâm rồi đổi sang phiếu nội bộ ngắn hạn (OIDC Introspection + Phantom Token), tầng phong toả khẩn cấp chỉ mở cho đúng nhóm thẻ <code>clinic-admins</code> đi từ thang máy cầu nối nội bộ (ACL + giới hạn IP), còn phòng hồ sơ phía sau có cửa khoá hai chiều chỉ mở cho đúng quầy lễ tân — tuyệt đối không mở cho nhân viên kế toán cùng toà nhà lẻn lối cầu thang sau (mTLS + danh sách trắng <code>CN</code>).</p>
<p>Bản gateway nháp hiện rớt tới chín trên mười tiêu chí kiểm định: API key lọt qua tham số URL <code>?apikey=</code> lẫn header gửi xuống backend, JWT hết hạn và sai <code>aud</code> vẫn đi thẳng vào Node.js, một sinh viên nhồi giả <code>X-User-Role: doctor</code> đọc trộm được đơn thuốc của bạn khác, xoay sang khoá JWKS mới là lỗi đăng nhập, token mờ đã thu hồi vẫn trả <code>200 OK</code> vì cổng chỉ kiểm mã HTTP từ IdP, khi IdP treo thì cổng mở toang (fail-open), kiosk ngoài sảnh bấm được lệnh phong toả phòng khám, kẻ tấn công ngoài mạng qua mặt lớp chặn IP chỉ bằng cách chèn <code>X-Forwarded-For</code> giả ở bên trái, và bất kỳ ai trong mạng LAN cũng gọi thẳng được <code>clinic-spring</code> bỏ qua gateway. Trưởng nhóm giao cho bạn ticket <strong>GW-205</strong>: <em>"Đóng kín toàn bộ chín lỗ hổng Chương 2 cho tới khi bộ chấm tự động đạt 10/10, chứng minh bằng loạt lệnh <code>curl</code> và mũi thử cửa sau mTLS thật, rồi bàn giao bộ cấu hình Kong OSS <code>kong:3.9</code> DB-less tương đương."</em></p>

<div class="note-ct"><strong>Sự cố thật đứng sau các chốt kiểm trong bài lab này:</strong> sự cố hay gặp khi chạy dev/test trên máy cá nhân với khoá R2 production làm văng tệp rác lên bucket thật và gửi hàng loạt email báo cáo thật ra ngoài — minh chứng sống động vì sao phải tách khoá và thông tin xác thực rạch ròi theo từng môi trường (kèm hộp cát lưu trữ/email cho môi trường không phải production). Ở quy mô toàn cầu, vụ <strong>đánh cắp OAuth token của GitHub tháng 04/2022</strong> (qua hạ tầng tích hợp bên thứ ba Heroku và Travis CI, theo thông báo bảo mật chính thức của GitHub) khẳng định tầm quan trọng của <code>scope</code> tối thiểu, token sống ngắn và thu hồi nhanh; còn <strong>sự cố Meta ngày 04/10/2021</strong> (theo bài kỹ thuật chính thức trên blog Meta Engineering) nhắc nhở rằng mọi thay đổi siết mạng/chính sách đều cần bộ kiểm tự động cả chiều dương lẫn chiều âm trước khi đẩy lên.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Biên &amp; Chuẩn hoá danh tính</span><span class="lz-v">Client / <code>curl</code> gọi vào Proxy (<code>127.0.0.1:21430</code> bản starter / <code>:21435</code> lời giải / <code>:8000</code> Kong). Gateway Node.js xoá SẠCH mọi header <code>X-User-*</code>, <code>X-Consumer-*</code>, <code>X-Credential-Identifier</code>, <code>x-api-key</code> và <code>Authorization</code> từ client theo tiền tố trước khi xử lý tuyến; riêng trên Kong OSS, <code>request-transformer</code> không hỗ trợ ký tự đại diện (wildcard) nên phải liệt kê rõ từng tên header trong <code>remove.headers</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Xác thực (Authentication — 401)</span><span class="lz-v">API key chỉ qua header (<code>key_in_query: false</code>, băm SHA-256 + <code>timingSafeEqual</code>, xoay hai khoá) · JWT RS256 (<code>exp</code>, <code>iss</code>, <code>aud</code>, xoay JWKS + cooldown) · RFC 7662 Introspection (<code>active === true</code>, cache Redis băm SHA-256, fail-closed <code>503</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Phân quyền thô (Coarse AuthZ — 403)</span><span class="lz-v">Danh sách trắng nhóm ACL (<code>clinic-admins</code>), kiểm <code>scope</code> OAuth (<code>records:read</code>), và kiểm dải IP CIDR (<code>10.80.0.0/24</code>) đọc <code>X-Forwarded-For</code> từ phải sang trái qua đúng <code>TRUSTED_PROXIES</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Zero Trust nội bộ &amp; BOLA</span><span class="lz-v">Node.js <code>pharmacy-node</code> giữ chốt sở hữu đối tượng (<code>403 FORBIDDEN_BOLA</code>); Spring Boot <code>clinic-spring</code> ép TLS 1.3 mTLS ký bởi CA nội bộ + <code>peerCert.subject.CN === 'clinic-gateway'</code> + Phantom JWT nội bộ ngắn hạn.</span></div>
</div>

<h3>📋 Yêu cầu bài lab (10 tiêu chí phủ trọn 4 bài Chương 2)</h3>
<ol>
  <li><strong>Đoán trước khi chạy:</strong> đọc trước <code>chay/api-gateway-2-5-lab/01-starter-ch2-auth-gateway.mjs</code>, ghi ra giấy tiêu chí nào trong <code>A1</code>–<code>A10</code> sẽ đậu/rớt, rồi mới chạy để xác nhận điểm nền <code>1/10</code>.</li>
  <li><strong>Gia cố API key &amp; xoay vòng hai khoá (<code>A1</code>, <code>A2</code> — Bài 2.1):</strong> chặn <code>?apikey=</code> trong chuỗi truy vấn (<code>401</code>), xoá <code>x-api-key</code> trước khi chuyển tiếp xuống <code>pharmacy-node</code> (<code>hide_credentials: true</code>), lưu mảng khoá đã băm theo từng consumer để <code>kiosk-lobby</code> giữ song song <code>cl_live_kiosk_01</code> và <code>cl_live_kiosk_02</code>, so khớp bằng <code>crypto.timingSafeEqual</code>, và đảm bảo thu hồi <code>cl_live_kiosk_01</code> không ảnh hưởng <code>cl_live_kiosk_02</code> hay <code>clinic-admin-bot</code>.</li>
  <li><strong>Gia cố JWT RS256, xoá header giả &amp; xoay khoá JWKS (<code>A3</code>, <code>A4</code>, <code>A5</code> — Bài 2.2):</strong> chặn <code>?jwt=</code>, kiểm đủ chữ ký RS256 + <code>exp</code> + <code>iss</code> + <code>aud === 'clinic-api'</code> với <code>0</code> lượt chạm upstream khi token xấu; xoá SẠCH mọi header <code>X-User-*</code>/<code>X-Consumer-*</code> từ client trên CẢ <code>/api/pharmacy/public-hours</code> lẫn <code>/api/pharmacy/prescriptions/:id</code> để sinh viên <code>sv-101</code> giả <code>x-user-role: doctor</code> nhận đúng <code>403 FORBIDDEN_BOLA</code> khi gọi <code>rx-202</code>; và tự nạp JWKS cho <code>kid: 'cl-rs-2026-02'</code> kèm cooldown 5 giây để kẻ xấu bắn liên tiếp <code>kid</code> giả không thể làm quá tải IdP.</li>
  <li><strong>Gia cố OIDC Introspection, Phantom Token &amp; đóng cửa khi timeout (<code>A6</code>, <code>A7</code> — Bài 2.3):</strong> kiểm đủ <code>body.active === true</code>, <code>iss</code>, <code>aud</code> (trả <code>401</code> nếu sai) và <code>scope</code> chứa <code>records:read</code> (trả <code>403 insufficient_scope</code>); lưu cache trên Redis thật bằng <strong>khoá băm SHA-256</strong> (tuyệt đối không lưu chuỗi token mờ gốc làm tên key Redis!) với TTL tối đa <code>min(30, exp - now)</code>; đổi token mờ sang Phantom Token (JWT nội bộ RS256 sống ngắn, <code>iss: 'clinic-gateway-internal'</code>); và <strong>đóng cửa (fail-closed)</strong> trả <code>503</code> (0 lượt chạm upstream) khi gọi IdP quá <code>250 ms</code>.</li>
  <li><strong>Gia cố danh sách trắng ACL, giới hạn IP phải sang trái &amp; mTLS TLS 1.3 (<code>A8</code>, <code>A9</code>, <code>A10</code> — Bài 2.4):</strong> chặn <code>kiosk-lobby</code> (nhóm <code>kiosks</code>) gọi <code>POST /api/clinic/admin/quarantine</code> bằng <code>403</code> (0 lượt chạm upstream); chỉ đọc <code>X-Forwarded-For</code> từ <strong>phải sang trái</strong> khi peer kết nối nằm trong <code>TRUSTED_PROXIES</code> (<code>10.0.0.10</code>) rồi mới so dải CIDR <code>10.80.0.0/24</code>; và bật chặt TLS 1.3 mTLS (<code>rejectUnauthorized: true</code> + CA nội bộ + chứng chỉ client <code>CN=clinic-gateway</code> ở gateway, cộng <code>requestCert: true</code> + <code>rejectUnauthorized: true</code> + danh sách trắng <code>CN === 'clinic-gateway'</code> ở <code>clinic-spring</code>) để gọi thẳng không cert bị từ chối ngay lúc bắt tay TLS, còn container hàng xóm <code>CN=billing-worker</code> nhận <code>403 FORBIDDEN_CALLER_CN</code>.</li>
  <li><strong>Kiểm định Red-Team bằng <code>curl</code> + mTLS, đối chiếu Kong 3.9 DB-less &amp; nộp Mốc dự án 2:</strong> chạy kịch bản kiểm định tấn công thật, ánh xạ từng plugin mã nguồn mở sang <code>kong.yml</code> + <code>docker-compose.yml</code>, và gắn tag <code>milestone-2</code> cho repo dự án xuyên suốt.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chốt 1</span><span class="lz-t">Xoá sạch &amp; Xác thực</span><span class="lz-d">Gỡ mọi <code>X-User-*</code>/<code>X-Consumer-*</code> từ client. Chặn token trên query. Kiểm băm API key, JWT RS256 (<code>exp</code>/<code>aud</code>/JWKS) hoặc RFC 7662 <code>active === true</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 2</span><span class="lz-t">Phân quyền mức thô</span><span class="lz-d">Kiểm <code>scope</code> (<code>403</code>), danh sách trắng nhóm ACL (<code>clinic-admins</code>), và IP thật bóc từ phải sang trái qua <code>TRUSTED_PROXIES</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 3</span><span class="lz-t">Đổi vé &amp; Bắt tay mTLS</span><span class="lz-d">Ẩn API key bên ngoài; đổi token mờ thành Phantom JWT nội bộ; mở kênh TLS 1.3 mTLS với <code>tls_verify: true</code> và <code>CN=clinic-gateway</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 4</span><span class="lz-t">Chốt cửa sau &amp; BOLA</span><span class="lz-d">Upstream từ chối thiếu cert/Rogue CA ngay ở bắt tay TLS, chặn hàng xóm <code>CN=billing-worker</code> bằng <code>403</code> và kiểm chủ sở hữu dữ liệu (<code>403 BOLA</code>).</span></div>
</div>

<h3>▶️ Mã khởi đầu chạy thật — đề tài mẫu “Phòng khám &amp; Quầy thuốc khuôn viên”</h3>
<p class="note-ct"><strong>Lưu ý về đề tài mẫu, điều kiện chạy &amp; môi trường đo:</strong> mã khởi đầu và lời giải tham khảo cố ý dùng đề tài <em>Phòng khám &amp; Quầy thuốc khuôn viên</em> — KHÔNG phải Cổng vào LabFlow hay bốn biến thể dự án gợi ý — để bạn tự luyện từng cơ chế Chương 2 mà không có sẵn bài chép cho dự án của mình. Mọi output Node.js, OpenSSL, Redis và <code>curl</code> bên dưới đều đo thật trên máy soạn (macOS arm64, Node v22.23.3, OpenSSL 4.1.0, Redis 8.2.2 — một lần chạy cục bộ; máy bạn sẽ khác nhẹ về thời gian và chữ ký JWT). <strong>Khi tự chạy trên máy cá nhân</strong> (ngoài repo này, không có tệp hỗ trợ <code>cong-cu/redis-tam.mjs</code>): hãy đảm bảo đã có <strong>Node.js 22+</strong> và lệnh <strong><code>openssl</code></strong> trong <code>PATH</code> (kiểm bằng <code>openssl version</code>; macOS/Linux có sẵn, Windows dùng Git Bash hoặc WSL2), cài gói <code>ioredis</code> trong thư mục làm việc bằng <code>npm init -y &amp;&amp; npm i ioredis</code> (nếu thiếu Node sẽ báo <code>ERR_MODULE_NOT_FOUND</code>), bật Redis bằng <code>docker run --rm -p 6379:6379 redis:7-alpine</code> rồi chạy <code>REDIS_URL=redis://127.0.0.1:6379 node 01-starter-ch2-auth-gateway.mjs</code>.</p>

<pre><code class="language-javascript">// chay/api-gateway-2-5-lab/01-starter-ch2-auth-gateway.mjs
// Starter Lab 2: "Campus Clinic &amp; Pharmacy Hub" — Chapter 2 Auth &amp; Zero Trust Gateway.
// 9 intentional Chapter 2 security bugs (A2-A10) to diagnose and fix.
// Run with Node 22+ and &#96;openssl&#96; in PATH:
//   node chay/api-gateway-2-5-lab/01-starter-ch2-auth-gateway.mjs
// On your own machine outside this repo (without cong-cu/redis-tam.mjs):
//   npm init -y &amp;&amp; npm i ioredis
//   docker run --rm -p 6379:6379 redis:7-alpine
//   REDIS_URL=redis://127.0.0.1:6379 node 01-starter-ch2-auth-gateway.mjs

import http from 'node:http';
import https from 'node:https';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';

const PORT_PROXY = 21430;
const PORT_PHARMACY = 21431;
const PORT_CLINIC_MTLS = 21432;
const PORT_IDP = 21433;
const PORT_REDIS = 21434;

const EXPECTED_ISS = 'https://idp.campus.local';
const EXPECTED_AUD = 'clinic-api';
const TRUSTED_PROXY_IP = '10.0.0.10';
// LOCALHOST TEST HARNESS ONLY: on 127.0.0.1 every TCP peer is 127.0.0.1, so the grader
// simulates trusted vs untrusted peer IPs via x-simulated-peer-ip ONLY when this flag is true.
// Production code MUST NEVER read x-simulated-peer-ip — ALWAYS use req.socket.remoteAddress!
const ENABLE_TEST_PEER_SIMULATION = true;

const killer = setTimeout(() =&gt; {
  console.error('TIMEOUT: forcing exit after 18s');
  process.exit(1);
}, 18_000);
killer.unref();

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt; new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

const readBody = (req) =&gt;
  new Promise((resolve) =&gt; {
    const chunks = [];
    req.on('data', (c) =&gt; chunks.push(c));
    req.on('end', () =&gt; resolve(Buffer.concat(chunks).toString('utf8')));
  });

function b64url(input) {
  return Buffer.from(input).toString('base64url');
}

function sha256Hex(str) {
  return crypto.createHash('sha256').update(str).digest('hex');
}

// ---- 1. PKI helper (real X.509 certs via openssl for mTLS) ----
function openssl(args) {
  execFileSync('openssl', args, { stdio: 'pipe' });
}

function generatePki(dir) {
  const f = (name) =&gt; path.join(dir, name);
  openssl(['req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes',
    '-keyout', f('ca.key'), '-out', f('ca.crt'), '-days', '1', '-subj', '/CN=Clinic-Internal-CA']);

  fs.writeFileSync(f('srv.ext'), 'subjectAltName=IP:127.0.0.1,DNS:localhost&#92;nextendedKeyUsage=serverAuth&#92;n');
  openssl(['req', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes',
    '-keyout', f('srv.key'), '-out', f('srv.csr'), '-subj', '/CN=clinic-spring']);
  openssl(['x509', '-req', '-in', f('srv.csr'), '-CA', f('ca.crt'), '-CAkey', f('ca.key'),
    '-CAcreateserial', '-out', f('srv.crt'), '-days', '1', '-extfile', f('srv.ext')]);

  fs.writeFileSync(f('cli.ext'), 'extendedKeyUsage=clientAuth&#92;n');
  const mintClient = (prefix, cn, caCrt, caKey) =&gt; {
    openssl(['req', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes',
      '-keyout', f(&#96;&#36;{prefix}.key&#96;), '-out', f(&#96;&#36;{prefix}.csr&#96;), '-subj', &#96;/CN=&#36;{cn}&#96;]);
    openssl(['x509', '-req', '-in', f(&#96;&#36;{prefix}.csr&#96;), '-CA', caCrt, '-CAkey', caKey,
      '-CAcreateserial', '-out', f(&#96;&#36;{prefix}.crt&#96;), '-days', '1', '-extfile', f('cli.ext')]);
    return { cert: fs.readFileSync(f(&#96;&#36;{prefix}.crt&#96;)), key: fs.readFileSync(f(&#96;&#36;{prefix}.key&#96;)) };
  };

  const gwCert = mintClient('gw', 'clinic-gateway', f('ca.crt'), f('ca.key'));
  const billingWorker = mintClient('worker', 'billing-worker', f('ca.crt'), f('ca.key'));

  return {
    ca: fs.readFileSync(f('ca.crt')),
    srvCert: fs.readFileSync(f('srv.crt')),
    srvKey: fs.readFileSync(f('srv.key')),
    gwCert,
    billingWorker,
  };
}

// ---- 2. RS256 keys for IdP (2 kids for rotation, exported as RFC 7517 JWK) ----
const idpKey1 = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const idpKey2 = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwkPub1 = { ...idpKey1.publicKey.export({ format: 'jwk' }), kid: 'cl-rs-2026-01', use: 'sig', alg: 'RS256' };
const jwkPub2 = { ...idpKey2.publicKey.export({ format: 'jwk' }), kid: 'cl-rs-2026-02', use: 'sig', alg: 'RS256' };

function signRs256(payload, privKey, kid) {
  const h = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid }));
  const p = b64url(JSON.stringify(payload));
  const sig = crypto.createSign('RSA-SHA256').update(&#96;&#36;{h}.&#36;{p}&#96;).sign(privKey).toString('base64url');
  return &#96;&#36;{h}.&#36;{p}.&#36;{sig}&#96;;
}

function verifyRs256Sig(token, pubKey) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  const [h, p, s] = parts;
  const header = JSON.parse(Buffer.from(h, 'base64url').toString('utf8'));
  if (header.alg !== 'RS256') return null;
  const ok = crypto.createVerify('RSA-SHA256').update(&#96;&#36;{h}.&#36;{p}&#96;).verify(pubKey, Buffer.from(s, 'base64url'));
  if (!ok) return null;
  const payload = JSON.parse(Buffer.from(p, 'base64url').toString('utf8'));
  return { header, payload };
}

function rawHttp(port, { method = 'GET', path: reqPath = '/', headers = {}, body = null, timeout = 3000 } = {}) {
  return new Promise((resolve, reject) =&gt; {
    const reqHeaders = { ...headers };
    if (body !== null &amp;&amp; reqHeaders['content-length'] === undefined) {
      reqHeaders['content-length'] = Buffer.byteLength(body);
    }
    const req = http.request({ host: '127.0.0.1', port, method, path: reqPath, headers: reqHeaders, timeout }, (res) =&gt; {
      const chunks = [];
      res.on('data', (c) =&gt; chunks.push(c));
      res.on('end', () =&gt; {
        const text = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try { json = JSON.parse(text); } catch {}
        resolve({ status: res.statusCode, headers: res.headers, text, json });
      });
    });
    req.on('timeout', () =&gt; req.destroy(new Error('HTTP_TIMEOUT')));
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

function rawHttps(port, { method = 'GET', path: reqPath = '/', headers = {}, body = null, tls = {} } = {}) {
  return new Promise((resolve, reject) =&gt; {
    const reqHeaders = { ...headers };
    if (body !== null &amp;&amp; reqHeaders['content-length'] === undefined) {
      reqHeaders['content-length'] = Buffer.byteLength(body);
    }
    const req = https.request(
      { host: '127.0.0.1', port, method, path: reqPath, headers: reqHeaders, timeout: 3000, ...tls },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try { json = JSON.parse(text); } catch {}
          resolve({ status: res.statusCode, headers: res.headers, text, json });
        });
      }
    );
    req.on('timeout', () =&gt; req.destroy(new Error('HTTPS_TIMEOUT')));
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

// ---- 3. Mock IdP (JWKS + RFC 7662 Introspection) ----
const idpState = {
  jwksCalls: 0,
  introspectCalls: 0,
  slowIntrospect: false,
  publishKey2: true,
};

const opaqueTokens = {
  op_valid_student: {
    active: true,
    sub: 'sv-101',
    role: 'student',
    iss: EXPECTED_ISS,
    aud: EXPECTED_AUD,
    scope: 'openid records:read',
    exp: Math.floor(Date.now() / 1000) + 300,
  },
  op_revoked: { active: false },
  op_wrong_scope: {
    active: true,
    sub: 'sv-101',
    role: 'student',
    iss: EXPECTED_ISS,
    aud: EXPECTED_AUD,
    scope: 'openid profile',
    exp: Math.floor(Date.now() / 1000) + 300,
  },
  op_timeout_probe: {
    active: true,
    sub: 'sv-101',
    role: 'student',
    iss: EXPECTED_ISS,
    aud: EXPECTED_AUD,
    scope: 'openid records:read',
    exp: Math.floor(Date.now() / 1000) + 300,
  },
};

const idpServer = http.createServer(async (req, res) =&gt; {
  if (req.method === 'GET' &amp;&amp; req.url === '/.well-known/jwks.json') {
    idpState.jwksCalls += 1;
    // Standard RFC 7517 JWKS payload: { keys: [ { kty, kid, use, alg, n, e }, ... ] }
    const keys = [jwkPub1];
    if (idpState.publishKey2) keys.push(jwkPub2);
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ keys }));
    return;
  }
  if (req.method === 'POST' &amp;&amp; req.url === '/oauth/introspect') {
    idpState.introspectCalls += 1;
    if (idpState.slowIntrospect) {
      await new Promise((r) =&gt; setTimeout(r, 600));
    }
    const raw = await readBody(req);
    const params = new URLSearchParams(raw);
    const tok = params.get('token') || '';
    const record = opaqueTokens[tok] || { active: false };
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(record));
    return;
  }
  res.writeHead(404).end();
});

// ---- 4. Upstream 1: Node.js Pharmacy Service ----
const pharmacyHits = { total: 0 };
const prescriptions = {
  'rx-101': { id: 'rx-101', owner: 'sv-101', drug: 'Paracetamol 500mg' },
  'rx-202': { id: 'rx-202', owner: 'sv-202', drug: 'Amoxicillin 500mg' },
};

const pharmacyServer = http.createServer((req, res) =&gt; {
  pharmacyHits.total += 1;
  const [pathname] = req.url.split('?');

  if (pathname === '/public-hours') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        service: 'pharmacy-node',
        hours: '07:30-17:30',
        seenUserRole: req.headers['x-user-role'] ?? null,
      })
    );
    return;
  }

  if (pathname === '/meds') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        service: 'pharmacy-node',
        consumerUsername: req.headers['x-consumer-username'] ?? null,
        receivedApiKeyHeader: req.headers['x-api-key'] ?? null,
        meds: ['Paracetamol', 'Vitamin C'],
      })
    );
    return;
  }

  if (pathname.startsWith('/prescriptions/')) {
    const id = pathname.split('/')[2];
    const rx = prescriptions[id];
    const uid = req.headers['x-user-id'] ?? '';
    const roleHeader = String(req.headers['x-user-role'] ?? '');
    const roles = roleHeader.split(',').map((s) =&gt; s.trim()).filter(Boolean);
    if (!rx) {
      res.writeHead(404, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'NOT_FOUND' }));
      return;
    }
    if (!roles.includes('doctor') &amp;&amp; rx.owner !== uid) {
      res.writeHead(403, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'FORBIDDEN_BOLA', owner: rx.owner, caller: uid }));
      return;
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ service: 'pharmacy-node', prescription: rx, caller: uid, roles }));
    return;
  }

  res.writeHead(404).end();
});

// ---- 5. Upstream 2: Spring Boot Clinic Service (Starter has weak mTLS!) ----
const clinicHits = { total: 0 };

function createStarterClinicServer(pki) {
  // BUG (TODO A10): rejectUnauthorized: false lets unauthenticated direct calls through,
  // and no CN allowlist blocks sibling containers (e.g., billing-worker)!
  return https.createServer(
    { key: pki.srvKey, cert: pki.srvCert, ca: pki.ca, requestCert: true, rejectUnauthorized: false, minVersion: 'TLSv1.3' },
    async (req, res) =&gt; {
      clinicHits.total += 1;
      const peerCert = req.socket.getPeerCertificate();
      const callerCN = peerCert?.subject?.CN ?? null;
      const tlsProtocol = req.socket.getProtocol();
      const [pathname] = req.url.split('?');

      if (pathname === '/v1/records/rec-101') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(
          JSON.stringify({
            service: 'clinic-spring',
            recordId: 'rec-101',
            receivedAuthHeader: req.headers['authorization'] ?? null,
            tlsAuthorized: req.socket.authorized,
            tlsProtocol,
            callerCN,
          })
        );
        return;
      }

      if (req.method === 'POST' &amp;&amp; pathname === '/v1/admin/quarantine') {
        await readBody(req);
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(
          JSON.stringify({
            service: 'clinic-spring',
            quarantine: 'ACTIVATED',
            consumer: req.headers['x-consumer-username'] ?? null,
            tlsAuthorized: req.socket.authorized,
            tlsProtocol,
            callerCN,
          })
        );
        return;
      }

      res.writeHead(404).end();
    }
  );
}

// ---- 6. Starter Consumer &amp; Key Store (BUG A2: only 1 plaintext string key per consumer!) ----
// TODO (A2): migrate to hashed keys array:
//   keys: [{ id: 'k1', hash: ..., revoked: false }, { id: 'k2', hash: ..., revoked: false }]
const consumers = [
  { username: 'kiosk-lobby', customId: 'kiosk-01', groups: ['kiosks'], key: 'cl_live_kiosk_01' },
  { username: 'clinic-admin-bot', customId: 'admin-01', groups: ['clinic-admins'], key: 'cl_live_admin_01' },
];

// Used by grader A2 to verify isolated key revocation once you migrate to &#96;keys: [{ id, hash, revoked }]&#96;
function revokeKey(username, credId) {
  const c = consumers.find((x) =&gt; x.username === username);
  const k = Array.isArray(c?.keys) ? c.keys.find((x) =&gt; x.id === credId) : null;
  if (k) k.revoked = true;
}

// BUG (TODO A5): static 1-key map — never fetches cl-rs-2026-02 from RFC 7517 JWKS!
const staticJwks = { 'cl-rs-2026-01': idpKey1.publicKey };

function createStarterGateway(redis) {
  return http.createServer(async (req, res) =&gt; {
    const urlObj = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT_PROXY}&#96;);
    const pathname = urlObj.pathname;

    // Route 1: Public pharmacy hours
    if (req.method === 'GET' &amp;&amp; pathname === '/api/pharmacy/public-hours') {
      // BUG (TODO A4): forwards client-supplied x-user-role straight to backend!
      const up = await rawHttp(PORT_PHARMACY, {
        path: '/public-hours',
        headers: req.headers['x-user-role'] ? { 'x-user-role': req.headers['x-user-role'] } : {},
      });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    // Route 2: API key protected pharmacy inventory
    if (req.method === 'GET' &amp;&amp; pathname === '/api/pharmacy/meds') {
      // BUG (TODO A2): accepts ?apikey= in query string AND forwards x-api-key downstream!
      const key = req.headers['x-api-key'] || urlObj.searchParams.get('apikey') || '';
      const consumer = consumers.find((c) =&gt; c.key === key);
      if (!consumer) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      const fwdHeaders = { 'x-consumer-username': consumer.username };
      if (req.headers['x-api-key']) fwdHeaders['x-api-key'] = req.headers['x-api-key'];
      const up = await rawHttp(PORT_PHARMACY, { path: '/meds', headers: fwdHeaders });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    // Route 3: JWT RS256 protected prescriptions
    if (req.method === 'GET' &amp;&amp; pathname.startsWith('/api/pharmacy/prescriptions/')) {
      // BUG (TODO A3): accepts ?jwt=, forgets exp &amp; aud validation!
      const auth = String(req.headers['authorization'] || '');
      const tok = auth.startsWith('Bearer ') ? auth.slice(7) : (urlObj.searchParams.get('jwt') || '');
      let verified = null;
      try {
        const hdr = JSON.parse(Buffer.from(tok.split('.')[0] || '', 'base64url').toString('utf8'));
        const pub = staticJwks[hdr.kid];
        if (pub) verified = verifyRs256Sig(tok, pub);
      } catch {}
      if (!verified) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      // BUG (TODO A4): merges client's spoofed x-user-role instead of stripping &amp; overwriting!
      const spoofedRole = req.headers['x-user-role'];
      const finalRole = spoofedRole ? &#96;&#36;{spoofedRole}, &#36;{verified.payload.role}&#96; : verified.payload.role;
      const rxPath = pathname.replace('/api/pharmacy', '');
      const up = await rawHttp(PORT_PHARMACY, {
        path: rxPath,
        headers: { 'x-user-id': verified.payload.sub, 'x-user-role': finalRole },
      });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    // Route 4: OIDC Introspection + Redis cache + Phantom Token -&gt; clinic-spring
    if (req.method === 'GET' &amp;&amp; pathname === '/api/clinic/records/rec-101') {
      const auth = String(req.headers['authorization'] || '');
      const opaque = auth.startsWith('Bearer ') ? auth.slice(7) : '';
      if (!opaque) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      // BUG (TODO A6): stores RAW opaque token directly as Redis key!
      const cacheKey = &#96;introspect:&#36;{opaque}&#96;;
      let cached = await redis.get(cacheKey);
      let info = cached ? JSON.parse(cached) : null;
      if (!info) {
        try {
          const idpRes = await rawHttp(PORT_IDP, {
            method: 'POST',
            path: '/oauth/introspect',
            headers: { 'content-type': 'application/x-www-form-urlencoded' },
            body: &#96;token=&#36;{encodeURIComponent(opaque)}&#96;,
            timeout: 250,
          });
          // BUG (TODO A6): trusts HTTP 200 without checking body.active === true or scope!
          if (idpRes.status === 200) {
            info = idpRes.json;
            await redis.set(cacheKey, JSON.stringify(info), 'EX', 30);
          }
        } catch {
          // BUG (TODO A7): FAIL-OPEN when IdP times out!
          info = { active: true, sub: 'fallback-open', role: 'student' };
        }
      }
      // BUG (TODO A6 &amp; A10): forwards raw opaque token AND calls clinic-spring without mTLS verify/client cert!
      const up = await rawHttps(PORT_CLINIC_MTLS, {
        path: '/v1/records/rec-101',
        headers: { authorization: &#96;Bearer &#36;{opaque}&#96; },
        tls: { rejectUnauthorized: false },
      });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    // Route 5: Admin quarantine (needs key-auth + ACL + IP restriction + mTLS)
    if (req.method === 'POST' &amp;&amp; pathname === '/api/clinic/admin/quarantine') {
      const key = req.headers['x-api-key'] || '';
      const consumer = consumers.find((c) =&gt; c.key === key);
      if (!consumer) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      // BUG (TODO A8): missing ACL allowlist check ('clinic-admins')!
      // BUG (TODO A9): reads X-Forwarded-For from LEFT (index 0) and ignores trusted peer!
      // Note: when fixing A9, read peerIp from req.socket.remoteAddress (use x-simulated-peer-ip
      // ONLY when ENABLE_TEST_PEER_SIMULATION is true for this localhost grader).
      const xff = String(req.headers['x-forwarded-for'] || '');
      const clientIp = xff.split(',')[0].trim();
      if (!clientIp.startsWith('10.80.0.')) {
        res.writeHead(403, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Your IP address is not allowed' }));
        return;
      }
      // BUG (TODO A10): no mTLS client cert, rejectUnauthorized: false!
      const up = await rawHttps(PORT_CLINIC_MTLS, {
        method: 'POST',
        path: '/v1/admin/quarantine',
        headers: { 'x-consumer-username': consumer.username },
        body: '{}',
        tls: { rejectUnauthorized: false },
      });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no Route matched with those values' }));
  });
}

// ---- 7. Built-in 10-point Chapter 2 Lab Grader (A1-A10) ----
async function runGrader(redis, pki) {
  let score = 0;
  const check = (id, title, passed, detail) =&gt; {
    if (passed) score += 1;
    console.log(&#96;[&#36;{passed ? 'PASS' : 'FAIL'}] (&#36;{passed ? 1 : 0}/1) &#36;{id} &#36;{title} -&gt; &#36;{detail}&#96;);
  };

  // A1: Baseline API key auth via header (missing key -&gt; 401, valid header -&gt; 200)
  const a1NoKey = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/meds' });
  const a1Ok = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_kiosk_01' } });
  check(
    'A1',
    'API key via header authenticates consumer &amp; blocks missing key (401)',
    a1NoKey.status === 401 &amp;&amp; a1Ok.status === 200 &amp;&amp; a1Ok.json?.consumerUsername === 'kiosk-lobby',
    &#96;noKey=&#36;{a1NoKey.status}, valid=&#36;{a1Ok.status}, consumer=&#36;{a1Ok.json?.consumerUsername ?? 'none'}&#96;
  );

  // A2: Reject ?apikey=, hide_credentials downstream, dual-key rotation &amp; isolated revoke
  const a2Query = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/meds?apikey=cl_live_kiosk_01' });
  const a2Hidden = a1Ok.json?.receivedApiKeyHeader === null;
  const a2Key2Before = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_kiosk_02' } });
  revokeKey('kiosk-lobby', 'k1');
  const a2Key1After = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_kiosk_01' } });
  const a2Key2After = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_kiosk_02' } });
  const a2AdminUnaffected = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_admin_01' } });
  check(
    'A2',
    'Block ?apikey=, hide_credentials downstream, dual-key rotation &amp; isolated revoke',
    a2Query.status === 401 &amp;&amp; a2Hidden &amp;&amp; a2Key2Before.status === 200 &amp;&amp; a2Key1After.status === 401 &amp;&amp; a2Key2After.status === 200 &amp;&amp; a2AdminUnaffected.status === 200,
    &#96;queryStatus=&#36;{a2Query.status}, leakedKeyHeader=&#36;{a1Ok.json?.receivedApiKeyHeader ?? 'null'}, oldAfterRevoke=&#36;{a2Key1After.status}, newAfterRevoke=&#36;{a2Key2After.status}, otherConsumer=&#36;{a2AdminUnaffected.status}&#96;
  );

  // A3: JWT RS256 checks exp, aud, and rejects ?jwt=
  const now = Math.floor(Date.now() / 1000);
  const jwtExpired = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: EXPECTED_AUD, exp: now - 60 }, idpKey1.privateKey, 'cl-rs-2026-01');
  const jwtWrongAud = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: 'library-api', exp: now + 300 }, idpKey1.privateKey, 'cl-rs-2026-01');
  const jwtValid = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: EXPECTED_AUD, exp: now + 300 }, idpKey1.privateKey, 'cl-rs-2026-01');
  const hitsBeforeA3 = pharmacyHits.total;
  const rExp = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtExpired}&#96; } });
  const rAud = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtWrongAud}&#96; } });
  const rQry = await rawHttp(PORT_PROXY, { path: &#96;/api/pharmacy/prescriptions/rx-101?jwt=&#36;{jwtValid}&#96; });
  const badHitsA3 = pharmacyHits.total - hitsBeforeA3;
  const rOk = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtValid}&#96; } });
  check(
    'A3',
    'JWT RS256 enforces exp, aud, blocks ?jwt= with 0 upstream hits',
    rExp.status === 401 &amp;&amp; rAud.status === 401 &amp;&amp; rQry.status === 401 &amp;&amp; badHitsA3 === 0 &amp;&amp; rOk.status === 200,
    &#96;exp=&#36;{rExp.status}, wrongAud=&#36;{rAud.status}, queryJwt=&#36;{rQry.status}, badUpstreamHits=&#36;{badHitsA3}, valid=&#36;{rOk.status}&#96;
  );

  // A4: Strip spoofed X-User-* on public AND protected routes (keeps BOLA 403 intact)
  const rPubSpoof = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/public-hours', headers: { 'x-user-role': 'doctor' } });
  const rBolaSpoof = await rawHttp(PORT_PROXY, {
    path: '/api/pharmacy/prescriptions/rx-202',
    headers: { authorization: &#96;Bearer &#36;{jwtValid}&#96;, 'x-user-role': 'doctor' },
  });
  check(
    'A4',
    'Strip spoofed X-User-* everywhere &amp; preserve 403 BOLA in backend',
    rPubSpoof.json?.seenUserRole === null &amp;&amp; rBolaSpoof.status === 403 &amp;&amp; rBolaSpoof.json?.error === 'FORBIDDEN_BOLA',
    &#96;publicSeenRole=&#36;{rPubSpoof.json?.seenUserRole ?? 'null'}, rx202Status=&#36;{rBolaSpoof.status}, err=&#36;{rBolaSpoof.json?.error ?? 'LEAKED'}&#96;
  );

  // A5: JWKS key rotation by kid (cl-rs-2026-02) + unknown kid cooldown DoS guard
  const jwtK2 = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: EXPECTED_AUD, exp: now + 300 }, idpKey2.privateKey, 'cl-rs-2026-02');
  const jwtBogus = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: EXPECTED_AUD, exp: now + 300 }, idpKey2.privateKey, 'attacker-kid-999');
  const rK2 = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtK2}&#96; } });
  const jwksBeforeBogus = idpState.jwksCalls;
  await rawHttp(PORT_PROXY, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtBogus}&#96; } });
  await rawHttp(PORT_PROXY, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtBogus}&#96; } });
  const rBogus3 = await rawHttp(PORT_PROXY, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtBogus}&#96; } });
  const jwksDelta = idpState.jwksCalls - jwksBeforeBogus;
  check(
    'A5',
    'JWKS rotation accepts cl-rs-2026-02 &amp; cooldown caps unknown-kid fetches',
    rK2.status === 200 &amp;&amp; rBogus3.status === 401 &amp;&amp; jwksDelta &lt;= 1,
    &#96;key2Status=&#36;{rK2.status}, bogusStatus=&#36;{rBogus3.status}, jwksCallsOn3Bogus=&#36;{jwksDelta}&#96;
  );

  // A6: RFC 7662 Introspection (active:false-&gt;401, scope-&gt;403, Redis SHA-256 cache, Phantom Token)
  const rRev = await rawHttp(PORT_PROXY, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_revoked' } });
  const rScope = await rawHttp(PORT_PROXY, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_wrong_scope' } });
  const idpBeforeValid = idpState.introspectCalls;
  const rInt1 = await rawHttp(PORT_PROXY, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_valid_student' } });
  const rInt2 = await rawHttp(PORT_PROXY, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_valid_student' } });
  const idpDeltaValid = idpState.introspectCalls - idpBeforeValid;
  const allKeys = await redis.keys('*');
  const leakedRawKey = allKeys.some((k) =&gt; k.includes('op_valid_student'));
  const upAuth = String(rInt1.json?.receivedAuthHeader || '');
  const isPhantomJwt = upAuth.startsWith('Bearer ') &amp;&amp; upAuth.slice(7).split('.').length === 3 &amp;&amp; !upAuth.includes('op_valid_student');
  check(
    'A6',
    'Introspection checks active+scope, caches by SHA-256 in Redis &amp; swaps Phantom Token',
    rRev.status === 401 &amp;&amp; rScope.status === 403 &amp;&amp; rInt1.status === 200 &amp;&amp; rInt2.status === 200 &amp;&amp; idpDeltaValid === 1 &amp;&amp; !leakedRawKey &amp;&amp; isPhantomJwt,
    &#96;revoked=&#36;{rRev.status}, badScope=&#36;{rScope.status}, idpCalls=&#36;{idpDeltaValid}, rawInRedisKey=&#36;{leakedRawKey}, phantomJwt=&#36;{isPhantomJwt}&#96;
  );

  // A7: Fail-closed 503 when IdP Introspection times out
  idpState.slowIntrospect = true;
  const clinicBeforeA7 = clinicHits.total;
  const rTimeout = await rawHttp(PORT_PROXY, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_timeout_probe' } });
  const clinicDeltaA7 = clinicHits.total - clinicBeforeA7;
  idpState.slowIntrospect = false;
  check(
    'A7',
    'Fail-closed 503 when IdP Introspection times out (0 upstream hits)',
    rTimeout.status === 503 &amp;&amp; clinicDeltaA7 === 0,
    &#96;status=&#36;{rTimeout.status}, clinicHitsAdded=&#36;{clinicDeltaA7}&#96;
  );

  // A8: ACL allowlist blocks kiosks group on admin quarantine (403)
  const clinicBeforeA8 = clinicHits.total;
  const kioskActiveKey = Array.isArray(consumers[0].keys) ? 'cl_live_kiosk_02' : 'cl_live_kiosk_01';
  const rKioskAdmin = await rawHttp(PORT_PROXY, {
    method: 'POST',
    path: '/api/clinic/admin/quarantine',
    headers: { 'x-api-key': kioskActiveKey, 'x-simulated-peer-ip': TRUSTED_PROXY_IP, 'x-forwarded-for': '10.80.0.25' },
    body: '{}',
  });
  const clinicDeltaA8 = clinicHits.total - clinicBeforeA8;
  check(
    'A8',
    'ACL allowlist [clinic-admins] blocks kiosks consumer (403, 0 upstream hits)',
    rKioskAdmin.status === 403 &amp;&amp; clinicDeltaA8 === 0,
    &#96;kioskStatus=&#36;{rKioskAdmin.status}, clinicHitsAdded=&#36;{clinicDeltaA8}&#96;
  );

  // A9: IP restriction parses X-Forwarded-For RIGHT-to-LEFT via trusted proxy
  const rSpoofLeft = await rawHttp(PORT_PROXY, {
    method: 'POST',
    path: '/api/clinic/admin/quarantine',
    headers: { 'x-api-key': 'cl_live_admin_01', 'x-simulated-peer-ip': TRUSTED_PROXY_IP, 'x-forwarded-for': '10.80.0.5, 198.51.100.77' },
    body: '{}',
  });
  const rUntrustedPeer = await rawHttp(PORT_PROXY, {
    method: 'POST',
    path: '/api/clinic/admin/quarantine',
    headers: { 'x-api-key': 'cl_live_admin_01', 'x-simulated-peer-ip': '203.0.113.9', 'x-forwarded-for': '10.80.0.5' },
    body: '{}',
  });
  const rLegitAdmin = await rawHttp(PORT_PROXY, {
    method: 'POST',
    path: '/api/clinic/admin/quarantine',
    headers: { 'x-api-key': 'cl_live_admin_01', 'x-simulated-peer-ip': TRUSTED_PROXY_IP, 'x-forwarded-for': '10.80.0.25' },
    body: '{}',
  });
  check(
    'A9',
    'IP restriction parses XFF right-to-left &amp; rejects untrusted peer spoof',
    rSpoofLeft.status === 403 &amp;&amp; rUntrustedPeer.status === 403 &amp;&amp; rLegitAdmin.status === 200,
    &#96;spoofLeft=&#36;{rSpoofLeft.status}, untrustedPeer=&#36;{rUntrustedPeer.status}, legitAdmin=&#36;{rLegitAdmin.status}&#96;
  );

  // A10: Mutual TLS 1.3 to clinic-spring + block direct no-cert &amp; sibling billing-worker CN
  let directNoCertBlocked = false;
  let directNoCertInfo = 'allowed';
  try {
    const rNoCert = await rawHttps(PORT_CLINIC_MTLS, { path: '/v1/records/rec-101', tls: { ca: pki.ca } });
    directNoCertInfo = &#96;HTTP &#36;{rNoCert.status}&#96;;
  } catch (err) {
    directNoCertBlocked = true;
    directNoCertInfo = err.code || err.message;
  }
  const rSibling = await rawHttps(PORT_CLINIC_MTLS, {
    path: '/v1/records/rec-101',
    tls: { ca: pki.ca, cert: pki.billingWorker.cert, key: pki.billingWorker.key },
  });
  const gwMtlsOk = rLegitAdmin.json?.tlsAuthorized === true &amp;&amp; rLegitAdmin.json?.tlsProtocol === 'TLSv1.3' &amp;&amp; rLegitAdmin.json?.callerCN === 'clinic-gateway';
  check(
    'A10',
    'mTLS TLSv1.3 verified + blocks direct no-cert &amp; sibling CN=billing-worker',
    gwMtlsOk &amp;&amp; directNoCertBlocked &amp;&amp; rSibling.status === 403,
    &#96;gwAuthorized=&#36;{rLegitAdmin.json?.tlsAuthorized}, callerCN=&#36;{rLegitAdmin.json?.callerCN ?? 'null'}, noCert=&#36;{directNoCertInfo}, siblingWorker=&#36;{rSibling.status}&#96;
  );

  console.log(&#96;&#92;nLAB 2 STARTER SCORE: &#36;{score}/10&#96;);
  return score;
}

// ---- Main ----
const pkiDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ch2-lab-starter-'));
const pki = generatePki(pkiDir);
const clinicServer = createStarterClinicServer(pki);
let redisTam = null;
let redis = null;
let gatewayServer = null;

try {
  if (process.env.REDIS_URL) {
    redis = new Redis(process.env.REDIS_URL);
  } else {
    const { batRedisTam } = await import('../../cong-cu/redis-tam.mjs');
    redisTam = await batRedisTam(PORT_REDIS);
    redis = new Redis({ host: '127.0.0.1', port: PORT_REDIS });
  }
  gatewayServer = createStarterGateway(redis);
  await Promise.all([
    listen(idpServer, PORT_IDP),
    listen(pharmacyServer, PORT_PHARMACY),
    listen(clinicServer, PORT_CLINIC_MTLS),
    listen(gatewayServer, PORT_PROXY),
  ]);
  const score = await runGrader(redis, pki);
  process.exitCode = score === 10 ? 0 : 1;
} finally {
  if (gatewayServer) await close(gatewayServer);
  await close(clinicServer);
  await close(pharmacyServer);
  await close(idpServer);
  if (redis) await redis.quit();
  if (redisTam) await redisTam.tat();
  fs.rmSync(pkiDir, { recursive: true, force: true });
}</code></pre>

<p>Chạy <code>node chay/api-gateway-2-5-lab/01-starter-ch2-auth-gateway.mjs</code> sẽ cho ra kết quả nền thật sau đây (mã thoát <code>1</code>, điểm <code>1/10</code> — để ý cách <code>A2</code>–<code>A4</code> và <code>A6</code>–<code>A10</code> để lọt lưu lượng xấu bằng mã <code>200</code>, còn <code>A5</code> thì chặn nhầm token hợp lệ ký bằng khoá xoay vòng mới bằng mã <code>401</code>):</p>
<div class="out">[PASS] (1/1) A1 API key via header authenticates consumer &amp; blocks missing key (401) -&gt; noKey=401, valid=200, consumer=kiosk-lobby
[FAIL] (0/1) A2 Block ?apikey=, hide_credentials downstream, dual-key rotation &amp; isolated revoke -&gt; queryStatus=200, leakedKeyHeader=cl_live_kiosk_01, oldAfterRevoke=200, newAfterRevoke=401, otherConsumer=200
[FAIL] (0/1) A3 JWT RS256 enforces exp, aud, blocks ?jwt= with 0 upstream hits -&gt; exp=200, wrongAud=200, queryJwt=200, badUpstreamHits=3, valid=200
[FAIL] (0/1) A4 Strip spoofed X-User-* everywhere &amp; preserve 403 BOLA in backend -&gt; publicSeenRole=doctor, rx202Status=200, err=LEAKED
[FAIL] (0/1) A5 JWKS rotation accepts cl-rs-2026-02 &amp; cooldown caps unknown-kid fetches -&gt; key2Status=401, bogusStatus=401, jwksCallsOn3Bogus=0
[FAIL] (0/1) A6 Introspection checks active+scope, caches by SHA-256 in Redis &amp; swaps Phantom Token -&gt; revoked=200, badScope=200, idpCalls=1, rawInRedisKey=true, phantomJwt=false
[FAIL] (0/1) A7 Fail-closed 503 when IdP Introspection times out (0 upstream hits) -&gt; status=200, clinicHitsAdded=1
[FAIL] (0/1) A8 ACL allowlist [clinic-admins] blocks kiosks consumer (403, 0 upstream hits) -&gt; kioskStatus=200, clinicHitsAdded=1
[FAIL] (0/1) A9 IP restriction parses XFF right-to-left &amp; rejects untrusted peer spoof -&gt; spoofLeft=200, untrustedPeer=200, legitAdmin=200
[FAIL] (0/1) A10 mTLS TLSv1.3 verified + blocks direct no-cert &amp; sibling CN=billing-worker -&gt; gwAuthorized=false, callerCN=null, noCert=HTTP 200, siblingWorker=200

LAB 2 STARTER SCORE: 1/10</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin HTTP 200 từ RFC 7662 Introspection là “token hợp lệ”, hoặc mở cửa (fail-open) khi IdP bị timeout.</strong> Theo RFC 7662, máy chủ danh tính (IdP) trả <code>HTTP 200 OK</code> kèm thân <code>{"active": false}</code> ngay cả khi token đã bị thu hồi hoặc hết hạn — bởi vì <em>lời gọi xác thực của chính gateway</em> gửi lên IdP là hợp lệ. Chỉ kiểm <code>res.status === 200</code> biến mọi token chết thành vé hợp lệ. Nguy hiểm hơn nữa, gán một user dự phòng trong khối <code>catch</code> khi timeout sẽ tạo cửa hậu fail-open: kẻ xấu chỉ cần làm chậm IdP là đi thẳng vào hồ sơ bệnh án. Luôn bắt buộc <code>body.active === true</code>, kiểm <code>iss</code>/<code>aud</code>/<code>scope</code>, băm SHA-256 cho key cache Redis và đóng cửa trả <code>503</code> khi IdP không phản hồi.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đọc <code>X-Forwarded-For</code> từ trái sang phải (phần tử 0) và tin header proxy chưa kiểm chứng.</strong> Kẻ tấn công hoàn toàn có thể tự gắn sẵn header <code>X-Forwarded-For: 10.80.0.5</code> ngay từ máy mình trước khi gói tin chạm tới CDN hay Load Balancer — tức là phần tử bên trái (chỉ số 0) là dữ liệu do kẻ xấu kiểm soát. Proxy tin cậy của bạn luôn nối IP thật vào <em>bên phải</em> (<code>10.80.0.5, 198.51.100.77</code>). Chỉ khi IP peer kết nối TCP trực tiếp nằm trong <code>TRUSTED_PROXIES</code> bạn mới được duyệt từ phải sang trái để lấy IP đầu tiên ngoài danh sách tin cậy; ngược lại phải dùng thẳng IP kết nối TCP.</p></div>

<div class="callout warn"><p><strong>Cảnh báo về header <code>x-simulated-peer-ip</code> trong các demo Node.js chạy trên localhost:</strong> vì trên <code>127.0.0.1</code> mọi kết nối TCP đều có <code>req.socket.remoteAddress === '127.0.0.1'</code>, bộ chấm tự động và kịch bản Red-Team cục bộ không thể tự tạo hai IP peer khác nhau (proxy tin cậy <code>10.0.0.10</code> so với máy lạ <code>203.0.113.9</code>). Chỉ riêng vì lý do mô phỏng đó, các tệp demo mới có header kiểm thử <code>x-simulated-peer-ip</code>. <strong>Tuyệt đối KHÔNG bao giờ tin header chỉ định IP peer do client gửi ở mã thật</strong> — làm vậy tạo ngay cửa hậu cho phép bất kỳ ai tự xưng <code>x-simulated-peer-ip: 10.0.0.10</code> rồi giả <code>X-Forwarded-For: 10.80.0.5</code> để vượt rào IP. Trong <code>02-reference-ch2-auth-gateway.mjs</code>, header này <strong>mặc định TẮT</strong> (<code>allowSimulatedPeerHeader = false</code> ở chế độ <code>--serve</code>) và chỉ được đọc khi bộ test localhost hoặc biến môi trường <code>ALLOW_SIMULATED_PEER_IP=1</code> bật tường minh; mã chạy thật CHỈ được dùng <code>req.socket.remoteAddress</code> (hoặc <code>ngx.var.remote_addr</code> trong Kong/Nginx).</p></div>

<h3>💡 Gợi ý theo 3 bậc (tự làm trước rồi mới đọc)</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Hướng khoanh vùng lỗi</div><div class="lz-nsub">Gom 9 lỗi theo đúng 4 bài Chương 2: <code>A2</code> nằm ở cấu trúc lưu khoá consumer và tuyến <code>/api/pharmacy/meds</code>; <code>A3</code>–<code>A5</code> nằm ở hàm kiểm JWT, hàm xoá header từ client và bộ nhớ đệm JWKS; <code>A6</code>–<code>A7</code> nằm ở tuyến <code>/api/clinic/records/rec-101</code>; còn <code>A8</code>–<code>A10</code> nằm ở <code>/api/clinic/admin/quarantine</code> cùng tuỳ chọn TLS của cả gateway lẫn <code>clinic-spring</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Bốn hàm tiện ích lõi cần tách riêng</div><div class="lz-nsub">Viết bốn hàm nhỏ thuần tuý trước: (1) <code>stripClientIdentityHeaders(req.headers)</code> xoá sạch mọi <code>x-user-*</code>, <code>x-consumer-*</code>, <code>x-credential-identifier</code>, <code>x-api-key</code> và <code>authorization</code> cho MỌI tuyến (kể cả tuyến công khai); (2) <code>timingSafeKeyMatch</code> đối chiếu băm SHA-256 trên mảng <code>keys: [{ id: 'k1', hash, revoked: false }, { id: 'k2', hash, revoked: false }]</code> (giữ đúng mã <code>k1</code>/<code>k2</code> để hàm <code>revokeKey('kiosk-lobby', 'k1')</code> trong bộ chấm starter kiểm được thu hồi cô lập); (3) <code>resolveJwksKey(kid)</code> đọc mảng <strong>RFC 7517 JWKS</strong> chuẩn từ IdP (<code>{ keys: [{ kty, kid, n, e }] }</code> qua <code>crypto.createPublicKey({ key: jwk, format: 'jwk' })</code>), <strong>thay mới toàn bộ tập khoá</strong> mỗi lần nạp lại kèm TTL (vd. 60 giây) để mọi <code>kid</code> đã bị IdP gỡ khi lộ khoá tự động bị loại khỏi cache (tuyệt đối không gộp <code>{ ...old, ...new }</code>), đồng thời giữ cooldown <code>5000 ms</code> cho <code>kid</code> lạ chống DoS; và (4) <code>resolveRealClientIp(peerIp, xff)</code> duyệt ngược từ cuối mảng bỏ qua các IP thuộc <code>TRUSTED_PROXIES</code>, cộng hàm kiểm mặt nạ bit IPv4 CIDR cho <code>10.80.0.0/24</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Cách vá chính xác ba tiêu chí khó nhất (A6, A7, A10)</div><div class="lz-nsub">Với <code>A6</code>, đặt key Redis là <code>introspect:sha256:&#36;{sha256Hex(opaque)}</code>, CHỈ lưu cache khi <code>info.active === true</code> với TTL <code>Math.min(30, exp - now)</code>, trả <code>401</code> nếu <code>active !== true</code> và <code>403</code> nếu thiếu <code>records:read</code>, rồi ký Phantom JWT RS256 sống 60 giây (<code>iss: 'clinic-gateway-internal'</code>) để <code>clinic-spring</code> kiểm chứng. Với <code>A7</code>, trả ngay <code>503</code> trong khối <code>catch</code>. Với <code>A10</code>, truyền đủ <code>{ ca: pki.ca, cert: pki.gwCert.cert, key: pki.gwCert.key, rejectUnauthorized: true }</code> trong mọi lời gọi <code>rawHttps</code> từ gateway, và bật <code>requestCert: true, rejectUnauthorized: true</code> + kiểm <code>ALLOWED_CALLER_CNS.has(callerCN)</code> trong <code>clinic-spring</code>.</div></div></div>
</div>

<h3>📏 Bảng chấm điểm — Rubric (tổng 10 điểm, đạt từ 7/10)</h3>
<table>
  <thead>
    <tr><th>Mã</th><th>Điểm</th><th>Bài Chương 2</th><th>Tiêu chí kiểm định đo được</th></tr>
  </thead>
  <tbody>
    <tr><td><code>A1</code></td><td>1</td><td>Bài 2.1</td><td>Thiếu API key trả <code>401</code>; gửi đúng header <code>x-api-key</code> trả <code>200</code> và backend nhận <code>X-Consumer-Username: kiosk-lobby</code>.</td></tr>
    <tr><td><code>A2</code></td><td>1</td><td>Bài 2.1</td><td><code>?apikey=</code> bị chặn <code>401</code>; backend nhận <code>x-api-key: null</code> (<code>hide_credentials</code>); hỗ trợ 2 khoá song song và thu hồi khoá 1 chỉ cô lập đúng khoá 1.</td></tr>
    <tr><td><code>A3</code></td><td>1</td><td>Bài 2.2</td><td>JWT hết hạn, JWT sai <code>aud</code> và <code>?jwt=</code> đều trả <code>401</code> với <code>0</code> lượt chạm upstream; JWT RS256 hợp lệ trả <code>200</code>.</td></tr>
    <tr><td><code>A4</code></td><td>1</td><td>Bài 2.2</td><td>Header giả <code>X-User-Role: doctor</code> bị xoá sạch trên tuyến công khai (<code>null</code>) và bị ghi đè trên tuyến JWT để sinh viên <code>sv-101</code> nhận <code>403 FORBIDDEN_BOLA</code> khi gọi <code>rx-202</code>.</td></tr>
    <tr><td><code>A5</code></td><td>1</td><td>Bài 2.2</td><td>JWT ký bằng khoá xoay vòng <code>kid: cl-rs-2026-02</code> trả <code>200</code>; 3 lượt bắn liên tiếp <code>kid</code> lạ trả <code>401</code> mà không dội yêu cầu JWKS về IdP nhờ cooldown.</td></tr>
    <tr><td><code>A6</code></td><td>1</td><td>Bài 2.3</td><td>Token mờ thu hồi (<code>active: false</code>) trả <code>401</code>; thiếu scope trả <code>403</code>; token hợp lệ gọi IdP đúng 1 lần (cache Redis băm SHA-256, không chứa token thô) và xuống <code>clinic-spring</code> dạng Phantom JWT.</td></tr>
    <tr><td><code>A7</code></td><td>1</td><td>Bài 2.3</td><td>IdP introspection bị timeout (&gt; 250 ms) phải đóng cửa trả <code>503</code> và <code>0</code> lượt chạm <code>clinic-spring</code>.</td></tr>
    <tr><td><code>A8</code></td><td>1</td><td>Bài 2.4</td><td>Consumer <code>kiosk-lobby</code> (nhóm <code>kiosks</code>) gọi <code>POST /api/clinic/admin/quarantine</code> bị ACL danh sách trắng chặn <code>403</code> với <code>0</code> lượt chạm upstream.</td></tr>
    <tr><td><code>A9</code></td><td>1</td><td>Bài 2.4</td><td><code>X-Forwarded-For: 10.80.0.5, 198.51.100.77</code> (giả bên trái) và peer không tin cậy <code>203.0.113.9</code> đều nhận <code>403</code>; IP thật <code>10.80.0.25</code> qua <code>10.0.0.10</code> nhận <code>200</code>.</td></tr>
    <tr><td><code>A10</code></td><td>1</td><td>Bài 2.4</td><td>Gateway → <code>clinic-spring</code> chạy TLSv1.3 mTLS (<code>authorized: true</code>, <code>callerCN: clinic-gateway</code>); gọi thẳng không cert bị TLS chặn; hàng xóm <code>CN=billing-worker</code> nhận <code>403</code>.</td></tr>
  </tbody>
</table>

<h3>🔍 Kiểm định Red-Team bằng <code>curl</code> &amp; mũi thử cửa sau mTLS thật</h3>
<p>Đậu bộ kiểm đơn vị mới là bước một; đội an ninh sẽ đánh thẳng vào socket HTTP và TLS giống hệt kẻ tấn công thật. Tệp <code>chay/api-gateway-2-5-lab/03-redteam-audit-verification.mjs</code> import trực tiếp bản gateway đã gia cố, bắn 9 lệnh <code>curl -i</code> thật qua cả bốn lớp Chương 2, soi thẳng khoá cache trong Redis (mục #7) và đánh trực diện vào cổng mTLS của <code>clinic-spring</code> bằng <code>https</code> của Node qua ba mũi cửa sau (mục #11: không trình cert, chứng chỉ giả mạo <code>CN=clinic-gateway</code> ký bởi Rogue CA, và container hàng xóm <code>CN=billing-worker</code> ký bởi chính CA nội bộ thật):</p>

<pre><code class="language-javascript">// chay/api-gateway-2-5-lab/03-redteam-audit-verification.mjs
// Real curl + mTLS red-team audit against the hardened Chapter 2 reference gateway.
// Imports 02-reference-ch2-auth-gateway.mjs directly so all 4 Chapter 2 layers are tested live on 127.0.0.1.

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createReferenceStack, signRs256, rawHttps } from './02-reference-ch2-auth-gateway.mjs';

const execFileAsync = promisify(execFile);

const killer = setTimeout(() =&gt; {
  console.error('TIMEOUT: forcing exit after 18s');
  process.exit(1);
}, 18_000);
killer.unref();

async function runCurl(label, args) {
  console.log(&#96;&#92;n=== &#36;{label} ===&#96;);
  const { stdout } = await execFileAsync('curl', ['-sS', '-i', '--max-time', '3', ...args], { encoding: 'utf8' });
  const lines = stdout.replace(/&#92;r&#92;n/g, '&#92;n').trim().split('&#92;n');
  const filtered = lines.filter((l, idx) =&gt; idx === 0 || /^(content-type|x-)/i.test(l) || l === '' || l.startsWith('{'));
  console.log(filtered.join('&#92;n'));
}

// allowSimulatedPeerHeader is enabled ONLY for this localhost audit harness so checks 8-10
// can simulate TCP peer 10.0.0.10 over 127.0.0.1 (production servers leave it false).
const stack = await createReferenceStack(undefined, { allowSimulatedPeerHeader: true });
const baseUrl = &#96;http://127.0.0.1:&#36;{stack.ports.proxy}&#96;;
const now = Math.floor(Date.now() / 1000);
const jwtStudent = signRs256(
  { sub: 'sv-101', role: 'student', iss: 'https://idp.campus.local', aud: 'clinic-api', exp: now + 300 },
  stack.idpKey1.privateKey,
  'cl-rs-2026-01'
);
const jwtKey2 = signRs256(
  { sub: 'sv-101', role: 'student', iss: 'https://idp.campus.local', aud: 'clinic-api', exp: now + 300 },
  stack.idpKey2.privateKey,
  'cl-rs-2026-02'
);

try {
  // 1. Key-auth: reject ?apikey= and hide x-api-key downstream
  await runCurl('1. Reject ?apikey= in query string (401)', [&#96;&#36;{baseUrl}/api/pharmacy/meds?apikey=cl_live_kiosk_01&#96;]);
  await runCurl('2. Valid x-api-key header -&gt; 200 with hide_credentials=true', [
    '-H', 'x-api-key: cl_live_kiosk_01',
    &#96;&#36;{baseUrl}/api/pharmacy/meds&#96;,
  ]);

  // 2. JWT: spoofed x-user-role stripped -&gt; backend enforces 403 BOLA, and JWKS rotation accepts key2
  await runCurl('3. Student sv-101 spoofs x-user-role: doctor on rx-202 -&gt; 403 BOLA', [
    '-H', &#96;Authorization: Bearer &#36;{jwtStudent}&#96;,
    '-H', 'x-user-role: doctor',
    &#96;&#36;{baseUrl}/api/pharmacy/prescriptions/rx-202&#96;,
  ]);
  await runCurl('4. Rotated JWT kid=cl-rs-2026-02 -&gt; 200 OK', [
    '-H', &#96;Authorization: Bearer &#36;{jwtKey2}&#96;,
    &#96;&#36;{baseUrl}/api/pharmacy/prescriptions/rx-101&#96;,
  ]);

  // 3. OIDC Introspection + Phantom Token + Redis SHA-256 cache
  await runCurl('5. Revoked opaque token (IdP HTTP 200 active:false) -&gt; 401', [
    '-H', 'Authorization: Bearer op_revoked',
    &#96;&#36;{baseUrl}/api/clinic/records/rec-101&#96;,
  ]);
  await runCurl('6. Valid opaque token -&gt; Phantom Token + mTLS TLSv1.3 (200)', [
    '-H', 'Authorization: Bearer op_valid_student',
    &#96;&#36;{baseUrl}/api/clinic/records/rec-101&#96;,
  ]);
  const redisKeys = await stack.redis.keys('introspect:*');
  console.log(&#96;&#92;n=== 7. Redis introspection cache keys (SHA-256 hashed, no raw token) ===&#92;n&#36;{redisKeys.join('&#92;n')}&#96;);

  // 4. ACL + right-to-left XFF IP restriction + mTLS
  await runCurl('8. ACL blocks kiosks group on admin quarantine (403)', [
    '-X', 'POST',
    '-H', 'x-api-key: cl_live_kiosk_01',
    '-H', 'x-simulated-peer-ip: 10.0.0.10',
    '-H', 'x-forwarded-for: 10.80.0.25',
    &#96;&#36;{baseUrl}/api/clinic/admin/quarantine&#96;,
  ]);
  await runCurl('9. Left-spoofed X-Forwarded-For blocked right-to-left (403)', [
    '-X', 'POST',
    '-H', 'x-api-key: cl_live_admin_01',
    '-H', 'x-simulated-peer-ip: 10.0.0.10',
    '-H', 'x-forwarded-for: 10.80.0.5, 198.51.100.77',
    &#96;&#36;{baseUrl}/api/clinic/admin/quarantine&#96;,
  ]);
  await runCurl('10. Legit clinic-admin-bot from 10.80.0.25 -&gt; 200 over TLSv1.3 mTLS', [
    '-X', 'POST',
    '-H', 'x-api-key: cl_live_admin_01',
    '-H', 'x-simulated-peer-ip: 10.0.0.10',
    '-H', 'x-forwarded-for: 10.80.0.25',
    &#96;&#36;{baseUrl}/api/clinic/admin/quarantine&#96;,
  ]);

  // 5. Direct backdoor bypass checks against clinic-spring mTLS port
  console.log('&#92;n=== 11. Direct backdoor bypass attempts against clinic-spring mTLS ===');
  for (const [label, tls] of [
    ['No client cert', { ca: stack.pki.ca }],
    ['Rogue CA forged CN=clinic-gateway', { ca: stack.pki.ca, cert: stack.pki.rogueGw.cert, key: stack.pki.rogueGw.key }],
    ['Sibling container CN=billing-worker (same Internal CA)', { ca: stack.pki.ca, cert: stack.pki.billingWorker.cert, key: stack.pki.billingWorker.key }],
  ]) {
    try {
      const r = await rawHttps(stack.ports.clinicMtls, { path: '/v1/records/rec-101', tls });
      console.log(&#96;&#36;{label} -&gt; HTTP &#36;{r.status} &#36;{r.text}&#96;);
    } catch (err) {
      console.log(&#96;&#36;{label} -&gt; TLS_REJECTED (&#36;{err.code || err.message})&#96;);
    }
  }
} finally {
  await stack.shutdown();
}</code></pre>

<p>Output nguyên văn khi chạy <code>node chay/api-gateway-2-5-lab/03-redteam-audit-verification.mjs</code> trên máy soạn (macOS arm64, Node v22.23.3, OpenSSL 4.1.0, Redis 8.2.2 — một lần chạy):</p>
<div class="out">
=== 1. Reject ?apikey= in query string (401) ===
HTTP/1.1 401 Unauthorized
content-type: application/json

{"message":"Unauthorized"}

=== 2. Valid x-api-key header -&gt; 200 with hide_credentials=true ===
HTTP/1.1 200 OK
content-type: application/json

{"service":"pharmacy-node","consumerUsername":"kiosk-lobby","consumerCustomId":"kiosk-01","receivedApiKeyHeader":null,"meds":["Paracetamol","Vitamin C"]}

=== 3. Student sv-101 spoofs x-user-role: doctor on rx-202 -&gt; 403 BOLA ===
HTTP/1.1 403 Forbidden
content-type: application/json

{"error":"FORBIDDEN_BOLA","owner":"sv-202","caller":"sv-101"}

=== 4. Rotated JWT kid=cl-rs-2026-02 -&gt; 200 OK ===
HTTP/1.1 200 OK
content-type: application/json

{"service":"pharmacy-node","prescription":{"id":"rx-101","owner":"sv-101","drug":"Paracetamol 500mg"},"caller":"sv-101","roles":["student"]}

=== 5. Revoked opaque token (IdP HTTP 200 active:false) -&gt; 401 ===
HTTP/1.1 401 Unauthorized
content-type: application/json

{"message":"Unauthorized"}

=== 6. Valid opaque token -&gt; Phantom Token + mTLS TLSv1.3 (200) ===
HTTP/1.1 200 OK
content-type: application/json

{"service":"clinic-spring","recordId":"rec-101","phantomIss":"clinic-gateway-internal","phantomSub":"sv-101","receivedAuthHeader":"Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Imd3LWludGVybmFsLTAxIn0.eyJzdWIiOiJzdi0xMDEiLCJyb2xlIjoic3R1ZGVudCIsImlzcyI6ImNsaW5pYy1nYXRld2F5LWludGVybmFsIiwiYXVkIjoiY2xpbmljLWFwaSIsImV4cCI6MTc5ODM4NDAyOX0.bv54cUtOXYg76tDyrAeLF8iYbntDaE7Yjz_q4NIHTL14uXobKlPXQ2ieFtjFDtf0aNKBq082Epnne_dZIaYcsel4IRwK8Q9UEL9RRpit_3EU44m-givEP4cSFnLbXl6OEjhZqz3hXsl1euvGLw8JSiFc5DKBPK5uKqMrWkjV2nMKS44XU9Hfm-S1t6aNOVv1nh92hcLS9nOuJNobxKf9yYaQp6Q3NHYcVugt7MMC6PWmDhUIoaRCuhF1nwwdf9o9y2iVhBFq2o0q8NO04Me2bM_VtzxTDwyp2m0eJyu6fE28ckTiH_o5NzQpdYJYYb182bA61p8N9F_Y8hW-pGhdFQ","tlsAuthorized":true,"tlsProtocol":"TLSv1.3","callerCN":"clinic-gateway"}

=== 7. Redis introspection cache keys (SHA-256 hashed, no raw token) ===
introspect:sha256:22dfbdce9a8bb5fd3fa24e26305d7fa2d8dc2c06e620fdbe8452d0be0874cd49

=== 8. ACL blocks kiosks group on admin quarantine (403) ===
HTTP/1.1 403 Forbidden
content-type: application/json

{"message":"You cannot consume this service"}

=== 9. Left-spoofed X-Forwarded-For blocked right-to-left (403) ===
HTTP/1.1 403 Forbidden
content-type: application/json

{"message":"Your IP address is not allowed","resolvedIp":"198.51.100.77"}

=== 10. Legit clinic-admin-bot from 10.80.0.25 -&gt; 200 over TLSv1.3 mTLS ===
HTTP/1.1 200 OK
content-type: application/json

{"service":"clinic-spring","quarantine":"ACTIVATED","consumer":"clinic-admin-bot","groups":"clinic-admins","tlsAuthorized":true,"tlsProtocol":"TLSv1.3","callerCN":"clinic-gateway"}

=== 11. Direct backdoor bypass attempts against clinic-spring mTLS ===
No client cert -&gt; TLS_REJECTED (ERR_SSL_TLSV13_ALERT_CERTIFICATE_REQUIRED)
Rogue CA forged CN=clinic-gateway -&gt; TLS_REJECTED (ECONNRESET)
Sibling container CN=billing-worker (same Internal CA) -&gt; HTTP 403 {"error":"FORBIDDEN_CALLER_CN","callerCN":"billing-worker"}</div>

<p>Hãy để ý ba dòng đắt giá nhất trong nhật ký kiểm định trên: (1) mục #7 hiện <code>introspect:sha256:22dfbdce...</code> — kể cả khi lộ bộ nhớ Redis cũng không làm lộ chuỗi opaque token gốc; (2) mục #9 hiện <code>"resolvedIp":"198.51.100.77"</code> — đọc từ phải sang trái đã bỏ qua hoàn toàn địa chỉ giả <code>10.80.0.5</code> ở bên trái; và (3) mục #11 chứng minh ngay cả một container hàng xóm bị chiếm quyền và cầm chứng chỉ thật do chính CA nội bộ ký (<code>CN=billing-worker</code>) vẫn bị chặn cứng bằng <code>403 FORBIDDEN_CALLER_CN</code>.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><strong>Lớp 1 — Gateway mini Node.js chạy thật đạt <code>10/10</code>:</strong> đối chiếu phần sửa của bạn với <code>chay/api-gateway-2-5-lab/02-reference-ch2-auth-gateway.mjs</code>. Hãy để ý hai chi tiết sống còn đã được xử lý trong lời giải này: (1) IdP giả trả đúng định dạng chuẩn <strong>RFC 7517 JWKS</strong> (mảng <code>{ keys: [{ kty: 'RSA', kid, use, alg, n, e }] }</code> xuất từ <code>export({ format: 'jwk' })</code>), và <code>resolveJwksKey</code> <strong>thay mới toàn bộ tập khoá</strong> khi hết TTL 60 giây (không gộp vào cache cũ), nhờ vậy nếu một khoá ký bị lộ và IdP gỡ khỏi JWKS thì <code>kid</code> bị thu hồi sẽ tự động hết hiệu lực thay vì được tin mãi; và (2) header <code>x-simulated-peer-ip</code> mặc định bị tắt ở chế độ <code>--serve</code> trừ khi bạn bật tường minh <code>ALLOW_SIMULATED_PEER_IP=1</code> để test trên localhost. Bạn có thể bật cờ <code>--serve</code> để giữ server lắng nghe ở <code>http://127.0.0.1:21435</code> rồi tự gõ lệnh <code>curl</code> thủ công:</p>

<pre><code class="language-javascript">// chay/api-gateway-2-5-lab/02-reference-ch2-auth-gateway.mjs
// Reference Solution Lab 2: "Campus Clinic &amp; Pharmacy Hub" — 10/10 hardened Chapter 2 Gateway.
// Covers: key-auth + dual-key rotation (2.1), RS256 JWT + header strip + JWKS cooldown (2.2),
// RFC 7662 Introspection + Redis SHA-256 cache + Phantom Token + fail-closed 503 (2.3),
// ACL allowlist + right-to-left XFF ip-restriction + TLS 1.3 mTLS with CN allowlist (2.4).
// Run with Node 22+ and &#96;openssl&#96; in PATH:
//   node chay/api-gateway-2-5-lab/02-reference-ch2-auth-gateway.mjs
// Standalone outside this repo:
//   npm init -y &amp;&amp; npm i ioredis &amp;&amp; docker run --rm -p 6379:6379 redis:7-alpine
//   REDIS_URL=redis://127.0.0.1:6379 node 02-reference-ch2-auth-gateway.mjs

import http from 'node:http';
import https from 'node:https';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import Redis from 'ioredis';

const DEFAULT_PORTS = {
  proxy: 21435,
  pharmacy: 21436,
  clinicMtls: 21437,
  idp: 21438,
  redis: 21439,
};

const EXPECTED_ISS = 'https://idp.campus.local';
const EXPECTED_AUD = 'clinic-api';
const INTERNAL_ISS = 'clinic-gateway-internal';
const TRUSTED_PROXIES = new Set(['10.0.0.10']);

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt; new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

const readBody = (req) =&gt;
  new Promise((resolve) =&gt; {
    const chunks = [];
    req.on('data', (c) =&gt; chunks.push(c));
    req.on('end', () =&gt; resolve(Buffer.concat(chunks).toString('utf8')));
  });

function b64url(input) {
  return Buffer.from(input).toString('base64url');
}

function sha256Buf(str) {
  return crypto.createHash('sha256').update(str).digest();
}

function sha256Hex(str) {
  return crypto.createHash('sha256').update(str).digest('hex');
}

function timingSafeKeyMatch(provided, expectedHashBuf) {
  if (!provided) return false;
  const provBuf = sha256Buf(provided);
  return provBuf.length === expectedHashBuf.length &amp;&amp; crypto.timingSafeEqual(provBuf, expectedHashBuf);
}

// CIDR matcher for IPv4 (e.g. 10.80.0.0/24)
function ipToInt(ip) {
  const parts = String(ip || '').trim().split('.');
  if (parts.length !== 4) return null;
  let num = 0;
  for (const p of parts) {
    if (!/^&#92;d+$/.test(p)) return null;
    const n = Number(p);
    if (n &lt; 0 || n &gt; 255) return null;
    num = (num &lt;&lt; 8) | n;
  }
  return num &gt;&gt;&gt; 0;
}

function ipInCidr(ip, cidr) {
  const [net, bitsStr] = cidr.split('/');
  const ipInt = ipToInt(ip);
  const netInt = ipToInt(net);
  const bits = Number(bitsStr);
  if (ipInt === null || netInt === null || bits &lt; 0 || bits &gt; 32) return false;
  const mask = bits === 0 ? 0 : (~0 &lt;&lt; (32 - bits)) &gt;&gt;&gt; 0;
  return (ipInt &amp; mask) === (netInt &amp; mask);
}

// Right-to-left X-Forwarded-For extraction (mirrors Kong trusted_ips + real_ip_recursive=on)
function resolveRealClientIp(peerIp, xffHeader) {
  if (!TRUSTED_PROXIES.has(peerIp)) return peerIp;
  const hops = String(xffHeader || '')
    .split(',')
    .map((s) =&gt; s.trim())
    .filter(Boolean);
  for (let i = hops.length - 1; i &gt;= 0; i--) {
    if (!TRUSTED_PROXIES.has(hops[i])) return hops[i];
  }
  return peerIp;
}

function openssl(args) {
  execFileSync('openssl', args, { stdio: 'pipe' });
}

function generatePki(dir) {
  const f = (name) =&gt; path.join(dir, name);
  openssl(['req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes',
    '-keyout', f('ca.key'), '-out', f('ca.crt'), '-days', '1', '-subj', '/CN=Clinic-Internal-CA']);

  fs.writeFileSync(f('srv.ext'), 'subjectAltName=IP:127.0.0.1,DNS:localhost&#92;nextendedKeyUsage=serverAuth&#92;n');
  openssl(['req', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes',
    '-keyout', f('srv.key'), '-out', f('srv.csr'), '-subj', '/CN=clinic-spring']);
  openssl(['x509', '-req', '-in', f('srv.csr'), '-CA', f('ca.crt'), '-CAkey', f('ca.key'),
    '-CAcreateserial', '-out', f('srv.crt'), '-days', '1', '-extfile', f('srv.ext')]);

  fs.writeFileSync(f('cli.ext'), 'extendedKeyUsage=clientAuth&#92;n');
  const mintClient = (prefix, cn, caCrt, caKey) =&gt; {
    openssl(['req', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes',
      '-keyout', f(&#96;&#36;{prefix}.key&#96;), '-out', f(&#96;&#36;{prefix}.csr&#96;), '-subj', &#96;/CN=&#36;{cn}&#96;]);
    openssl(['x509', '-req', '-in', f(&#96;&#36;{prefix}.csr&#96;), '-CA', caCrt, '-CAkey', caKey,
      '-CAcreateserial', '-out', f(&#96;&#36;{prefix}.crt&#96;), '-days', '1', '-extfile', f('cli.ext')]);
    return { cert: fs.readFileSync(f(&#96;&#36;{prefix}.crt&#96;)), key: fs.readFileSync(f(&#96;&#36;{prefix}.key&#96;)) };
  };

  const gwCert = mintClient('gw', 'clinic-gateway', f('ca.crt'), f('ca.key'));
  const billingWorker = mintClient('worker', 'billing-worker', f('ca.crt'), f('ca.key'));

  openssl(['req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes',
    '-keyout', f('rogue-ca.key'), '-out', f('rogue-ca.crt'), '-days', '1', '-subj', '/CN=Rogue-CA']);
  const rogueGw = mintClient('rogue-gw', 'clinic-gateway', f('rogue-ca.crt'), f('rogue-ca.key'));

  return {
    ca: fs.readFileSync(f('ca.crt')),
    srvCert: fs.readFileSync(f('srv.crt')),
    srvKey: fs.readFileSync(f('srv.key')),
    gwCert,
    billingWorker,
    rogueGw,
  };
}

export function signRs256(payload, privKey, kid) {
  const h = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid }));
  const p = b64url(JSON.stringify(payload));
  const sig = crypto.createSign('RSA-SHA256').update(&#96;&#36;{h}.&#36;{p}&#96;).sign(privKey).toString('base64url');
  return &#96;&#36;{h}.&#36;{p}.&#36;{sig}&#96;;
}

function verifyRs256(token, pubKey, { expectedIss, expectedAud, clockSkewSec = 30 }) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return { ok: false, reason: 'malformed' };
  const [h, p, s] = parts;
  let header;
  let payload;
  try {
    header = JSON.parse(Buffer.from(h, 'base64url').toString('utf8'));
    payload = JSON.parse(Buffer.from(p, 'base64url').toString('utf8'));
  } catch {
    return { ok: false, reason: 'invalid_json' };
  }
  if (header.alg !== 'RS256') return { ok: false, reason: 'invalid_alg' };
  const sigOk = crypto.createVerify('RSA-SHA256').update(&#96;&#36;{h}.&#36;{p}&#96;).verify(pubKey, Buffer.from(s, 'base64url'));
  if (!sigOk) return { ok: false, reason: 'bad_signature' };
  const now = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || payload.exp + clockSkewSec &lt; now) return { ok: false, reason: 'expired' };
  if (typeof payload.nbf === 'number' &amp;&amp; payload.nbf - clockSkewSec &gt; now) return { ok: false, reason: 'not_before' };
  if (expectedIss &amp;&amp; payload.iss !== expectedIss) return { ok: false, reason: 'bad_iss' };
  const audList = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (expectedAud &amp;&amp; !audList.includes(expectedAud)) return { ok: false, reason: 'bad_aud' };
  return { ok: true, header, payload };
}

export function rawHttp(port, { method = 'GET', path: reqPath = '/', headers = {}, body = null, timeout = 3000 } = {}) {
  return new Promise((resolve, reject) =&gt; {
    const reqHeaders = { ...headers };
    if (body !== null &amp;&amp; reqHeaders['content-length'] === undefined) {
      reqHeaders['content-length'] = Buffer.byteLength(body);
    }
    const req = http.request({ host: '127.0.0.1', port, method, path: reqPath, headers: reqHeaders, timeout }, (res) =&gt; {
      const chunks = [];
      res.on('data', (c) =&gt; chunks.push(c));
      res.on('end', () =&gt; {
        const text = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try { json = JSON.parse(text); } catch {}
        resolve({ status: res.statusCode, headers: res.headers, text, json });
      });
    });
    req.on('timeout', () =&gt; req.destroy(new Error('HTTP_TIMEOUT')));
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

export function rawHttps(port, { method = 'GET', path: reqPath = '/', headers = {}, body = null, tls = {} } = {}) {
  return new Promise((resolve, reject) =&gt; {
    const reqHeaders = { ...headers };
    if (body !== null &amp;&amp; reqHeaders['content-length'] === undefined) {
      reqHeaders['content-length'] = Buffer.byteLength(body);
    }
    const req = https.request(
      { host: '127.0.0.1', port, method, path: reqPath, headers: reqHeaders, timeout: 3000, ...tls },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try { json = JSON.parse(text); } catch {}
          resolve({ status: res.statusCode, headers: res.headers, text, json });
        });
      }
    );
    req.on('timeout', () =&gt; req.destroy(new Error('HTTPS_TIMEOUT')));
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

// Strip every trusted identity header coming from outside clients before route logic runs
function stripClientIdentityHeaders(incoming) {
  const clean = {};
  for (const [k, v] of Object.entries(incoming)) {
    const lower = k.toLowerCase();
    if (
      lower.startsWith('x-user-') ||
      lower.startsWith('x-consumer-') ||
      lower === 'x-credential-identifier' ||
      lower === 'x-api-key' ||
      lower === 'authorization'
    ) {
      continue;
    }
    if (lower === 'content-type') clean[lower] = v;
  }
  return clean;
}

export async function createReferenceStack(
  ports = DEFAULT_PORTS,
  { allowSimulatedPeerHeader = process.env.ALLOW_SIMULATED_PEER_IP === '1' } = {}
) {
  const pkiDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ch2-lab-ref-'));
  const pki = generatePki(pkiDir);

  // IdP RS256 keys (RFC 7517 JWK format) + Internal Phantom Token RS256 key
  const idpKey1 = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const idpKey2 = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const internalKey = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const jwkPub1 = { ...idpKey1.publicKey.export({ format: 'jwk' }), kid: 'cl-rs-2026-01', use: 'sig', alg: 'RS256' };
  const jwkPub2 = { ...idpKey2.publicKey.export({ format: 'jwk' }), kid: 'cl-rs-2026-02', use: 'sig', alg: 'RS256' };
  const internalPubKey = internalKey.publicKey;

  const idpState = { jwksCalls: 0, introspectCalls: 0, slowIntrospect: false, publishKey2: true };
  const pharmacyHits = { total: 0 };
  const clinicHits = { total: 0 };

  const opaqueTokens = {
    op_valid_student: {
      active: true,
      sub: 'sv-101',
      role: 'student',
      iss: EXPECTED_ISS,
      aud: EXPECTED_AUD,
      scope: 'openid records:read',
      exp: Math.floor(Date.now() / 1000) + 300,
    },
    op_revoked: { active: false },
    op_wrong_scope: {
      active: true,
      sub: 'sv-101',
      role: 'student',
      iss: EXPECTED_ISS,
      aud: EXPECTED_AUD,
      scope: 'openid profile',
      exp: Math.floor(Date.now() / 1000) + 300,
    },
    op_timeout_probe: {
      active: true,
      sub: 'sv-101',
      role: 'student',
      iss: EXPECTED_ISS,
      aud: EXPECTED_AUD,
      scope: 'openid records:read',
      exp: Math.floor(Date.now() / 1000) + 300,
    },
  };

  // Consumers store with multiple hashed keys per consumer (supports dual-key rotation)
  const consumers = [
    {
      username: 'kiosk-lobby',
      customId: 'kiosk-01',
      groups: ['kiosks'],
      keys: [
        { id: 'k1', hash: sha256Buf('cl_live_kiosk_01'), revoked: false },
        { id: 'k2', hash: sha256Buf('cl_live_kiosk_02'), revoked: false },
      ],
    },
    {
      username: 'clinic-admin-bot',
      customId: 'admin-01',
      groups: ['clinic-admins'],
      keys: [{ id: 'a1', hash: sha256Buf('cl_live_admin_01'), revoked: false }],
    },
  ];

  function authenticateApiKey(rawKey) {
    if (!rawKey) return null;
    for (const c of consumers) {
      for (const k of c.keys) {
        if (!k.revoked &amp;&amp; timingSafeKeyMatch(rawKey, k.hash)) {
          return { consumer: c, credentialId: k.id };
        }
      }
    }
    return null;
  }

  function revokeKey(username, credId) {
    const c = consumers.find((x) =&gt; x.username === username);
    const k = c?.keys.find((x) =&gt; x.id === credId);
    if (k) k.revoked = true;
  }

  // ---- IdP Server ----
  const idpServer = http.createServer(async (req, res) =&gt; {
    if (req.method === 'GET' &amp;&amp; req.url === '/.well-known/jwks.json') {
      idpState.jwksCalls += 1;
      // Standard RFC 7517 JWKS payload: { keys: [ { kty, kid, use, alg, n, e }, ... ] }
      const keys = [jwkPub1];
      if (idpState.publishKey2) keys.push(jwkPub2);
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ keys }));
      return;
    }
    if (req.method === 'POST' &amp;&amp; req.url === '/oauth/introspect') {
      idpState.introspectCalls += 1;
      if (idpState.slowIntrospect) await new Promise((r) =&gt; setTimeout(r, 600));
      const params = new URLSearchParams(await readBody(req));
      const record = opaqueTokens[params.get('token') || ''] || { active: false };
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(record));
      return;
    }
    res.writeHead(404).end();
  });

  // ---- Pharmacy Node.js Server ----
  const prescriptions = {
    'rx-101': { id: 'rx-101', owner: 'sv-101', drug: 'Paracetamol 500mg' },
    'rx-202': { id: 'rx-202', owner: 'sv-202', drug: 'Amoxicillin 500mg' },
  };
  const pharmacyServer = http.createServer((req, res) =&gt; {
    pharmacyHits.total += 1;
    const [pathname] = req.url.split('?');
    if (pathname === '/public-hours') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ service: 'pharmacy-node', hours: '07:30-17:30', seenUserRole: req.headers['x-user-role'] ?? null }));
      return;
    }
    if (pathname === '/meds') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({
        service: 'pharmacy-node',
        consumerUsername: req.headers['x-consumer-username'] ?? null,
        consumerCustomId: req.headers['x-consumer-custom-id'] ?? null,
        receivedApiKeyHeader: req.headers['x-api-key'] ?? null,
        meds: ['Paracetamol', 'Vitamin C'],
      }));
      return;
    }
    if (pathname.startsWith('/prescriptions/')) {
      const rx = prescriptions[pathname.split('/')[2]];
      const uid = req.headers['x-user-id'] ?? '';
      const roles = String(req.headers['x-user-role'] ?? '').split(',').map((s) =&gt; s.trim()).filter(Boolean);
      if (!rx) {
        res.writeHead(404, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'NOT_FOUND' }));
        return;
      }
      if (!roles.includes('doctor') &amp;&amp; rx.owner !== uid) {
        res.writeHead(403, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'FORBIDDEN_BOLA', owner: rx.owner, caller: uid }));
        return;
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ service: 'pharmacy-node', prescription: rx, caller: uid, roles }));
      return;
    }
    res.writeHead(404).end();
  });

  // ---- Hardened Clinic Spring Boot mTLS Server (Zero Trust CN allowlist) ----
  const ALLOWED_CALLER_CNS = new Set(['clinic-gateway']);
  const clinicServer = https.createServer(
    {
      key: pki.srvKey,
      cert: pki.srvCert,
      ca: pki.ca,
      requestCert: true,
      rejectUnauthorized: true,
      minVersion: 'TLSv1.3',
    },
    async (req, res) =&gt; {
      const peerCert = req.socket.getPeerCertificate();
      const callerCN = peerCert?.subject?.CN ?? null;
      if (!req.socket.authorized || !ALLOWED_CALLER_CNS.has(callerCN)) {
        res.writeHead(403, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'FORBIDDEN_CALLER_CN', callerCN }));
        return;
      }
      clinicHits.total += 1;
      const tlsProtocol = req.socket.getProtocol();
      const [pathname] = req.url.split('?');

      if (pathname === '/v1/records/rec-101') {
        const auth = String(req.headers['authorization'] || '');
        const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
        const phantomCheck = verifyRs256(token, internalPubKey, { expectedIss: INTERNAL_ISS, expectedAud: EXPECTED_AUD });
        if (!phantomCheck.ok) {
          res.writeHead(401, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ error: 'INVALID_INTERNAL_PHANTOM_JWT', reason: phantomCheck.reason }));
          return;
        }
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({
          service: 'clinic-spring',
          recordId: 'rec-101',
          phantomIss: phantomCheck.payload.iss,
          phantomSub: phantomCheck.payload.sub,
          receivedAuthHeader: auth,
          tlsAuthorized: req.socket.authorized,
          tlsProtocol,
          callerCN,
        }));
        return;
      }

      if (req.method === 'POST' &amp;&amp; pathname === '/v1/admin/quarantine') {
        await readBody(req);
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({
          service: 'clinic-spring',
          quarantine: 'ACTIVATED',
          consumer: req.headers['x-consumer-username'] ?? null,
          groups: req.headers['x-consumer-groups'] ?? null,
          tlsAuthorized: req.socket.authorized,
          tlsProtocol,
          callerCN,
        }));
        return;
      }

      res.writeHead(404).end();
    }
  );

  // ---- Redis Setup ----
  let redisTam = null;
  let redis = null;
  if (process.env.REDIS_URL) {
    redis = new Redis(process.env.REDIS_URL);
  } else {
    const { batRedisTam } = await import('../../cong-cu/redis-tam.mjs');
    redisTam = await batRedisTam(ports.redis);
    redis = new Redis({ host: '127.0.0.1', port: ports.redis });
  }

  // ---- JWKS Cache: full keyset replacement on TTL (evicts revoked kids) + unknown-kid cooldown ----
  const jwksCache = {
    keys: { 'cl-rs-2026-01': idpKey1.publicKey },
    fetchedAtMs: Date.now(),
    ttlMs: 60_000,
    lastMissRefreshMs: 0,
    cooldownMs: 5_000,
  };
  async function refreshJwks(nowMs) {
    const res = await rawHttp(ports.idp, { path: '/.well-known/jwks.json', timeout: 500 });
    if (res.status === 200 &amp;&amp; Array.isArray(res.json?.keys)) {
      // Replace the ENTIRE key map (never merge into old cache) so a revoked kid is evicted!
      const nextKeys = {};
      for (const jwk of res.json.keys) {
        if (jwk?.kid &amp;&amp; jwk.kty === 'RSA') {
          nextKeys[jwk.kid] = crypto.createPublicKey({ key: jwk, format: 'jwk' });
        }
      }
      jwksCache.keys = nextKeys;
      jwksCache.fetchedAtMs = nowMs;
    }
  }
  async function resolveJwksKey(kid) {
    const nowMs = Date.now();
    if (nowMs - jwksCache.fetchedAtMs &gt;= jwksCache.ttlMs) {
      await refreshJwks(nowMs);
    }
    if (jwksCache.keys[kid]) return jwksCache.keys[kid];
    if (nowMs - jwksCache.lastMissRefreshMs &lt; jwksCache.cooldownMs) return null;
    jwksCache.lastMissRefreshMs = nowMs;
    await refreshJwks(nowMs);
    return jwksCache.keys[kid] ?? null;
  }

  // ---- Hardened Reference Gateway ----
  const gatewayServer = http.createServer(async (req, res) =&gt; {
    const urlObj = new URL(req.url, &#96;http://127.0.0.1:&#36;{ports.proxy}&#96;);
    const pathname = urlObj.pathname;
    const baseHeaders = stripClientIdentityHeaders(req.headers);

    // Route 1: Public pharmacy hours (all spoofed X-User-* stripped!)
    if (req.method === 'GET' &amp;&amp; pathname === '/api/pharmacy/public-hours') {
      const up = await rawHttp(ports.pharmacy, { path: '/public-hours', headers: baseHeaders });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    // Route 2: key-auth protected (key_in_query: false, hide_credentials: true, dual-key)
    if (req.method === 'GET' &amp;&amp; pathname === '/api/pharmacy/meds') {
      if (urlObj.searchParams.has('apikey')) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      const match = authenticateApiKey(String(req.headers['x-api-key'] || ''));
      if (!match) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      const up = await rawHttp(ports.pharmacy, {
        path: '/meds',
        headers: {
          ...baseHeaders,
          'x-consumer-username': match.consumer.username,
          'x-consumer-custom-id': match.consumer.customId,
          'x-credential-identifier': match.credentialId,
        },
      });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    // Route 3: JWT RS256 protected (blocks ?jwt=, enforces exp/iss/aud, JWKS rotation + cooldown, strips headers)
    if (req.method === 'GET' &amp;&amp; pathname.startsWith('/api/pharmacy/prescriptions/')) {
      if (urlObj.searchParams.has('jwt')) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      const auth = String(req.headers['authorization'] || '');
      const tok = auth.startsWith('Bearer ') ? auth.slice(7) : '';
      let kid = null;
      try {
        kid = JSON.parse(Buffer.from(tok.split('.')[0] || '', 'base64url').toString('utf8')).kid;
      } catch {}
      const pubKey = kid ? await resolveJwksKey(kid) : null;
      const checkJwt = pubKey ? verifyRs256(tok, pubKey, { expectedIss: EXPECTED_ISS, expectedAud: EXPECTED_AUD }) : { ok: false };
      if (!checkJwt.ok) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      const rxPath = pathname.replace('/api/pharmacy', '');
      const up = await rawHttp(ports.pharmacy, {
        path: rxPath,
        headers: {
          ...baseHeaders,
          'x-user-id': String(checkJwt.payload.sub),
          'x-user-role': String(checkJwt.payload.role),
        },
      });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    // Route 4: OIDC Introspection + Redis SHA-256 cache + Phantom Token + fail-closed 503 + mTLS
    if (req.method === 'GET' &amp;&amp; pathname === '/api/clinic/records/rec-101') {
      const auth = String(req.headers['authorization'] || '');
      const opaque = auth.startsWith('Bearer ') ? auth.slice(7) : '';
      if (!opaque) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      const cacheKey = &#96;introspect:sha256:&#36;{sha256Hex(opaque)}&#96;;
      let info = null;
      const cached = await redis.get(cacheKey);
      if (cached) {
        info = JSON.parse(cached);
      } else {
        try {
          const idpRes = await rawHttp(ports.idp, {
            method: 'POST',
            path: '/oauth/introspect',
            headers: { 'content-type': 'application/x-www-form-urlencoded' },
            body: &#96;token=&#36;{encodeURIComponent(opaque)}&#96;,
            timeout: 250,
          });
          if (idpRes.status !== 200 || !idpRes.json) {
            res.writeHead(503, { 'content-type': 'application/json' });
            res.end(JSON.stringify({ message: 'Identity provider unavailable' }));
            return;
          }
          info = idpRes.json;
          if (info.active === true) {
            const nowSec = Math.floor(Date.now() / 1000);
            const ttl = Math.max(1, Math.min(30, (info.exp || nowSec + 30) - nowSec));
            await redis.set(cacheKey, JSON.stringify(info), 'EX', ttl);
          }
        } catch {
          res.writeHead(503, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ message: 'Identity provider timeout (fail-closed)' }));
          return;
        }
      }

      if (info.active !== true || info.iss !== EXPECTED_ISS || info.aud !== EXPECTED_AUD) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      const scopes = String(info.scope || '').split(/&#92;s+/);
      if (!scopes.includes('records:read')) {
        res.writeHead(403, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'insufficient_scope', required: 'records:read' }));
        return;
      }

      const phantomJwt = signRs256(
        { sub: info.sub, role: info.role, iss: INTERNAL_ISS, aud: EXPECTED_AUD, exp: Math.floor(Date.now() / 1000) + 60 },
        internalKey.privateKey,
        'gw-internal-01'
      );

      const up = await rawHttps(ports.clinicMtls, {
        path: '/v1/records/rec-101',
        headers: { ...baseHeaders, authorization: &#96;Bearer &#36;{phantomJwt}&#96; },
        tls: { ca: pki.ca, cert: pki.gwCert.cert, key: pki.gwCert.key, rejectUnauthorized: true },
      });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    // Route 5: Admin quarantine (key-auth + ACL allowlist + right-to-left XFF CIDR + mTLS)
    if (req.method === 'POST' &amp;&amp; pathname === '/api/clinic/admin/quarantine') {
      const match = authenticateApiKey(String(req.headers['x-api-key'] || ''));
      if (!match) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Unauthorized' }));
        return;
      }
      if (!match.consumer.groups.includes('clinic-admins')) {
        res.writeHead(403, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'You cannot consume this service' }));
        return;
      }
      // Production code MUST use req.socket.remoteAddress only.
      // x-simulated-peer-ip is OFF by default and honored ONLY when allowSimulatedPeerHeader is enabled for localhost tests.
      const socketIp = String(req.socket.remoteAddress || '').replace(/^::ffff:/, '');
      const peerIp = allowSimulatedPeerHeader &amp;&amp; req.headers['x-simulated-peer-ip']
        ? String(req.headers['x-simulated-peer-ip'])
        : socketIp;
      const realIp = resolveRealClientIp(peerIp, req.headers['x-forwarded-for']);
      if (!ipInCidr(realIp, '10.80.0.0/24')) {
        res.writeHead(403, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Your IP address is not allowed', resolvedIp: realIp }));
        return;
      }
      const up = await rawHttps(ports.clinicMtls, {
        method: 'POST',
        path: '/v1/admin/quarantine',
        headers: {
          ...baseHeaders,
          'x-consumer-username': match.consumer.username,
          'x-consumer-groups': match.consumer.groups.join(', '),
        },
        body: '{}',
        tls: { ca: pki.ca, cert: pki.gwCert.cert, key: pki.gwCert.key, rejectUnauthorized: true },
      });
      res.writeHead(up.status, { 'content-type': 'application/json' });
      res.end(up.text);
      return;
    }

    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no Route matched with those values' }));
  });

  await Promise.all([
    listen(idpServer, ports.idp),
    listen(pharmacyServer, ports.pharmacy),
    listen(clinicServer, ports.clinicMtls),
    listen(gatewayServer, ports.proxy),
  ]);

  return {
    ports,
    pki,
    idpKey1,
    idpKey2,
    idpState,
    pharmacyHits,
    clinicHits,
    redis,
    revokeKey,
    async shutdown() {
      await close(gatewayServer);
      await close(clinicServer);
      await close(pharmacyServer);
      await close(idpServer);
      await redis.quit();
      if (redisTam) await redisTam.tat();
      fs.rmSync(pkiDir, { recursive: true, force: true });
    },
  };
}

async function runReferenceGrader(stack) {
  const { ports, pki, idpKey1, idpKey2, idpState, pharmacyHits, clinicHits, redis, revokeKey } = stack;
  let score = 0;
  const check = (id, title, passed, detail) =&gt; {
    if (passed) score += 1;
    console.log(&#96;[&#36;{passed ? 'PASS' : 'FAIL'}] (&#36;{passed ? 1 : 0}/1) &#36;{id} &#36;{title} -&gt; &#36;{detail}&#96;);
  };

  // A1
  const a1NoKey = await rawHttp(ports.proxy, { path: '/api/pharmacy/meds' });
  const a1Ok = await rawHttp(ports.proxy, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_kiosk_01' } });
  check(
    'A1',
    'API key via header authenticates consumer &amp; blocks missing key (401)',
    a1NoKey.status === 401 &amp;&amp; a1Ok.status === 200 &amp;&amp; a1Ok.json?.consumerUsername === 'kiosk-lobby',
    &#96;noKey=&#36;{a1NoKey.status}, valid=&#36;{a1Ok.status}, consumer=&#36;{a1Ok.json?.consumerUsername ?? 'none'}&#96;
  );

  // A2: dual-key rotation + isolated revoke + block ?apikey= + hide_credentials
  const a2Query = await rawHttp(ports.proxy, { path: '/api/pharmacy/meds?apikey=cl_live_kiosk_01' });
  const a2Key2Before = await rawHttp(ports.proxy, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_kiosk_02' } });
  revokeKey('kiosk-lobby', 'k1');
  const a2Key1After = await rawHttp(ports.proxy, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_kiosk_01' } });
  const a2Key2After = await rawHttp(ports.proxy, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_kiosk_02' } });
  const a2AdminUnaffected = await rawHttp(ports.proxy, { path: '/api/pharmacy/meds', headers: { 'x-api-key': 'cl_live_admin_01' } });
  check(
    'A2',
    'Block ?apikey=, hide_credentials downstream, dual-key rotation &amp; isolated revoke',
    a2Query.status === 401 &amp;&amp; a1Ok.json?.receivedApiKeyHeader === null &amp;&amp; a2Key2Before.status === 200 &amp;&amp; a2Key1After.status === 401 &amp;&amp; a2Key2After.status === 200 &amp;&amp; a2AdminUnaffected.status === 200,
    &#96;query=&#36;{a2Query.status}, hidden=&#36;{a1Ok.json?.receivedApiKeyHeader === null}, oldAfterRevoke=&#36;{a2Key1After.status}, newAfterRevoke=&#36;{a2Key2After.status}, otherConsumer=&#36;{a2AdminUnaffected.status}&#96;
  );

  // A3
  const now = Math.floor(Date.now() / 1000);
  const jwtExpired = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: EXPECTED_AUD, exp: now - 60 }, idpKey1.privateKey, 'cl-rs-2026-01');
  const jwtWrongAud = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: 'library-api', exp: now + 300 }, idpKey1.privateKey, 'cl-rs-2026-01');
  const jwtValid = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: EXPECTED_AUD, exp: now + 300 }, idpKey1.privateKey, 'cl-rs-2026-01');
  const hitsBeforeA3 = pharmacyHits.total;
  const rExp = await rawHttp(ports.proxy, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtExpired}&#96; } });
  const rAud = await rawHttp(ports.proxy, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtWrongAud}&#96; } });
  const rQry = await rawHttp(ports.proxy, { path: &#96;/api/pharmacy/prescriptions/rx-101?jwt=&#36;{jwtValid}&#96; });
  const badHitsA3 = pharmacyHits.total - hitsBeforeA3;
  const rOk = await rawHttp(ports.proxy, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtValid}&#96; } });
  check(
    'A3',
    'JWT RS256 enforces exp, aud, blocks ?jwt= with 0 upstream hits',
    rExp.status === 401 &amp;&amp; rAud.status === 401 &amp;&amp; rQry.status === 401 &amp;&amp; badHitsA3 === 0 &amp;&amp; rOk.status === 200,
    &#96;exp=&#36;{rExp.status}, wrongAud=&#36;{rAud.status}, queryJwt=&#36;{rQry.status}, badUpstreamHits=&#36;{badHitsA3}, valid=&#36;{rOk.status}&#96;
  );

  // A4
  const rPubSpoof = await rawHttp(ports.proxy, { path: '/api/pharmacy/public-hours', headers: { 'x-user-role': 'doctor' } });
  const rBolaSpoof = await rawHttp(ports.proxy, {
    path: '/api/pharmacy/prescriptions/rx-202',
    headers: { authorization: &#96;Bearer &#36;{jwtValid}&#96;, 'x-user-role': 'doctor' },
  });
  check(
    'A4',
    'Strip spoofed X-User-* everywhere &amp; preserve 403 BOLA in backend',
    rPubSpoof.json?.seenUserRole === null &amp;&amp; rBolaSpoof.status === 403 &amp;&amp; rBolaSpoof.json?.error === 'FORBIDDEN_BOLA',
    &#96;publicSeenRole=&#36;{rPubSpoof.json?.seenUserRole ?? 'null'}, rx202Status=&#36;{rBolaSpoof.status}, err=&#36;{rBolaSpoof.json?.error}&#96;
  );

  // A5
  const jwtK2 = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: EXPECTED_AUD, exp: now + 300 }, idpKey2.privateKey, 'cl-rs-2026-02');
  const jwtBogus = signRs256({ sub: 'sv-101', role: 'student', iss: EXPECTED_ISS, aud: EXPECTED_AUD, exp: now + 300 }, idpKey2.privateKey, 'attacker-kid-999');
  const rK2 = await rawHttp(ports.proxy, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtK2}&#96; } });
  const jwksBeforeBogus = idpState.jwksCalls;
  await rawHttp(ports.proxy, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtBogus}&#96; } });
  await rawHttp(ports.proxy, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtBogus}&#96; } });
  const rBogus3 = await rawHttp(ports.proxy, { path: '/api/pharmacy/prescriptions/rx-101', headers: { authorization: &#96;Bearer &#36;{jwtBogus}&#96; } });
  const jwksDelta = idpState.jwksCalls - jwksBeforeBogus;
  check(
    'A5',
    'JWKS rotation accepts cl-rs-2026-02 &amp; cooldown caps unknown-kid fetches',
    rK2.status === 200 &amp;&amp; rBogus3.status === 401 &amp;&amp; jwksDelta === 0,
    &#96;key2Status=&#36;{rK2.status}, bogusStatus=&#36;{rBogus3.status}, jwksCallsOn3Bogus=&#36;{jwksDelta}&#96;
  );

  // A6
  const rRev = await rawHttp(ports.proxy, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_revoked' } });
  const rScope = await rawHttp(ports.proxy, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_wrong_scope' } });
  const idpBeforeValid = idpState.introspectCalls;
  const rInt1 = await rawHttp(ports.proxy, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_valid_student' } });
  const rInt2 = await rawHttp(ports.proxy, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_valid_student' } });
  const idpDeltaValid = idpState.introspectCalls - idpBeforeValid;
  const allKeys = await redis.keys('*');
  const leakedRawKey = allKeys.some((k) =&gt; k.includes('op_valid_student'));
  const phantomOk = rInt1.json?.phantomIss === INTERNAL_ISS &amp;&amp; rInt1.json?.phantomSub === 'sv-101';
  check(
    'A6',
    'Introspection checks active+scope, caches by SHA-256 in Redis &amp; swaps Phantom Token',
    rRev.status === 401 &amp;&amp; rScope.status === 403 &amp;&amp; rInt1.status === 200 &amp;&amp; rInt2.status === 200 &amp;&amp; idpDeltaValid === 1 &amp;&amp; !leakedRawKey &amp;&amp; phantomOk,
    &#96;revoked=&#36;{rRev.status}, badScope=&#36;{rScope.status}, idpCalls=&#36;{idpDeltaValid}, rawInRedisKey=&#36;{leakedRawKey}, phantomIss=&#36;{rInt1.json?.phantomIss}&#96;
  );

  // A7
  idpState.slowIntrospect = true;
  const clinicBeforeA7 = clinicHits.total;
  const rTimeout = await rawHttp(ports.proxy, { path: '/api/clinic/records/rec-101', headers: { authorization: 'Bearer op_timeout_probe' } });
  const clinicDeltaA7 = clinicHits.total - clinicBeforeA7;
  idpState.slowIntrospect = false;
  check(
    'A7',
    'Fail-closed 503 when IdP Introspection times out (0 upstream hits)',
    rTimeout.status === 503 &amp;&amp; clinicDeltaA7 === 0,
    &#96;status=&#36;{rTimeout.status}, clinicHitsAdded=&#36;{clinicDeltaA7}&#96;
  );

  // A8
  const clinicBeforeA8 = clinicHits.total;
  const rKioskAdmin = await rawHttp(ports.proxy, {
    method: 'POST',
    path: '/api/clinic/admin/quarantine',
    headers: { 'x-api-key': 'cl_live_kiosk_02', 'x-simulated-peer-ip': '10.0.0.10', 'x-forwarded-for': '10.80.0.25' },
    body: '{}',
  });
  const clinicDeltaA8 = clinicHits.total - clinicBeforeA8;
  check(
    'A8',
    'ACL allowlist [clinic-admins] blocks kiosks consumer (403, 0 upstream hits)',
    rKioskAdmin.status === 403 &amp;&amp; clinicDeltaA8 === 0,
    &#96;kioskStatus=&#36;{rKioskAdmin.status}, clinicHitsAdded=&#36;{clinicDeltaA8}&#96;
  );

  // A9
  const rSpoofLeft = await rawHttp(ports.proxy, {
    method: 'POST',
    path: '/api/clinic/admin/quarantine',
    headers: { 'x-api-key': 'cl_live_admin_01', 'x-simulated-peer-ip': '10.0.0.10', 'x-forwarded-for': '10.80.0.5, 198.51.100.77' },
    body: '{}',
  });
  const rUntrustedPeer = await rawHttp(ports.proxy, {
    method: 'POST',
    path: '/api/clinic/admin/quarantine',
    headers: { 'x-api-key': 'cl_live_admin_01', 'x-simulated-peer-ip': '203.0.113.9', 'x-forwarded-for': '10.80.0.5' },
    body: '{}',
  });
  const rLegitAdmin = await rawHttp(ports.proxy, {
    method: 'POST',
    path: '/api/clinic/admin/quarantine',
    headers: { 'x-api-key': 'cl_live_admin_01', 'x-simulated-peer-ip': '10.0.0.10', 'x-forwarded-for': '10.80.0.25' },
    body: '{}',
  });
  check(
    'A9',
    'IP restriction parses XFF right-to-left &amp; rejects untrusted peer spoof',
    rSpoofLeft.status === 403 &amp;&amp; rUntrustedPeer.status === 403 &amp;&amp; rLegitAdmin.status === 200,
    &#96;spoofLeft=&#36;{rSpoofLeft.status}, untrustedPeer=&#36;{rUntrustedPeer.status}, legitAdmin=&#36;{rLegitAdmin.status}&#96;
  );

  // A10
  let directNoCertBlocked = false;
  let directNoCertInfo = 'allowed';
  try {
    const rNoCert = await rawHttps(ports.clinicMtls, { path: '/v1/records/rec-101', tls: { ca: pki.ca } });
    directNoCertInfo = &#96;HTTP &#36;{rNoCert.status}&#96;;
  } catch (err) {
    directNoCertBlocked = true;
    directNoCertInfo = err.code || err.message;
  }
  const rSibling = await rawHttps(ports.clinicMtls, {
    path: '/v1/records/rec-101',
    tls: { ca: pki.ca, cert: pki.billingWorker.cert, key: pki.billingWorker.key },
  });
  const gwMtlsOk = rLegitAdmin.json?.tlsAuthorized === true &amp;&amp; rLegitAdmin.json?.tlsProtocol === 'TLSv1.3' &amp;&amp; rLegitAdmin.json?.callerCN === 'clinic-gateway';
  check(
    'A10',
    'mTLS TLSv1.3 verified + blocks direct no-cert &amp; sibling CN=billing-worker',
    gwMtlsOk &amp;&amp; directNoCertBlocked &amp;&amp; rSibling.status === 403,
    &#96;gwAuthorized=&#36;{rLegitAdmin.json?.tlsAuthorized}, callerCN=&#36;{rLegitAdmin.json?.callerCN}, noCert=&#36;{directNoCertInfo}, siblingWorker=&#36;{rSibling.status}&#96;
  );

  console.log(&#96;&#92;nLAB 2 REFERENCE SCORE: &#36;{score}/10&#96;);
  return score;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const serveMode = process.argv.includes('--serve');
  if (!serveMode) {
    const killer = setTimeout(() =&gt; {
      console.error('TIMEOUT: forcing exit after 18s');
      process.exit(1);
    }, 18_000);
    killer.unref();
  }
  const stack = await createReferenceStack(DEFAULT_PORTS, {
    allowSimulatedPeerHeader: !serveMode || process.env.ALLOW_SIMULATED_PEER_IP === '1',
  });
  if (serveMode) {
    console.log(&#96;Reference Ch2 Gateway listening on http://127.0.0.1:&#36;{stack.ports.proxy} (Ctrl+C to stop)&#96;);
    process.on('SIGINT', async () =&gt; {
      await stack.shutdown();
      process.exit(0);
    });
  } else {
    try {
      const score = await runReferenceGrader(stack);
      process.exitCode = score === 10 ? 0 : 1;
    } finally {
      await stack.shutdown();
    }
  }
}</code></pre>

<p>Output chạy thật của <code>node chay/api-gateway-2-5-lab/02-reference-ch2-auth-gateway.mjs</code> (mã thoát <code>0</code>, điểm <code>10/10</code>):</p>
<div class="out">[PASS] (1/1) A1 API key via header authenticates consumer &amp; blocks missing key (401) -&gt; noKey=401, valid=200, consumer=kiosk-lobby
[PASS] (1/1) A2 Block ?apikey=, hide_credentials downstream, dual-key rotation &amp; isolated revoke -&gt; query=401, hidden=true, oldAfterRevoke=401, newAfterRevoke=200, otherConsumer=200
[PASS] (1/1) A3 JWT RS256 enforces exp, aud, blocks ?jwt= with 0 upstream hits -&gt; exp=401, wrongAud=401, queryJwt=401, badUpstreamHits=0, valid=200
[PASS] (1/1) A4 Strip spoofed X-User-* everywhere &amp; preserve 403 BOLA in backend -&gt; publicSeenRole=null, rx202Status=403, err=FORBIDDEN_BOLA
[PASS] (1/1) A5 JWKS rotation accepts cl-rs-2026-02 &amp; cooldown caps unknown-kid fetches -&gt; key2Status=200, bogusStatus=401, jwksCallsOn3Bogus=0
[PASS] (1/1) A6 Introspection checks active+scope, caches by SHA-256 in Redis &amp; swaps Phantom Token -&gt; revoked=401, badScope=403, idpCalls=1, rawInRedisKey=false, phantomIss=clinic-gateway-internal
[PASS] (1/1) A7 Fail-closed 503 when IdP Introspection times out (0 upstream hits) -&gt; status=503, clinicHitsAdded=0
[PASS] (1/1) A8 ACL allowlist [clinic-admins] blocks kiosks consumer (403, 0 upstream hits) -&gt; kioskStatus=403, clinicHitsAdded=0
[PASS] (1/1) A9 IP restriction parses XFF right-to-left &amp; rejects untrusted peer spoof -&gt; spoofLeft=403, untrustedPeer=403, legitAdmin=200
[PASS] (1/1) A10 mTLS TLSv1.3 verified + blocks direct no-cert &amp; sibling CN=billing-worker -&gt; gwAuthorized=true, callerCN=clinic-gateway, noCert=ERR_SSL_TLSV13_ALERT_CERTIFICATE_REQUIRED, siblingWorker=403

LAB 2 REFERENCE SCORE: 10/10</div>

<p><strong>Lớp 2 — Cấu hình Kong OSS <code>kong:3.9</code> DB-less tương đương (chạy trên Docker máy bạn):</strong> trước khi chép sang Docker, cần nắm rõ bốn điểm kỹ thuật quan trọng của bản OSS:</p>
<ul>
  <li><strong>Có sẵn trong <code>kong:3.9</code> OSS (miễn phí, Apache-2.0):</strong> <code>key-auth</code> (nhiều khoá trên một consumer, <code>key_in_query: false</code>, <code>hide_credentials: true</code>), <code>jwt</code> (khoá công khai RS256 tĩnh tra theo <code>key_claim_name: kid</code>, <code>claims_to_verify: ["exp"]</code>, <code>uri_param_names: []</code>), <code>request-transformer</code> (xoá sạch header giả — lưu ý <code>request-transformer</code> <strong>không</strong> hỗ trợ ký tự đại diện kiểu <code>X-User-*</code>, nên phải liệt kê đủ từng tên header trong <code>remove.headers</code>), <code>post-function</code> (kiểm cả <code>iss</code> lẫn <code>aud</code> và ghi đè <code>X-User-Id</code>/<code>X-User-Role</code>), <code>acl</code> (danh sách trắng theo nhóm), <code>ip-restriction</code> (kèm <code>KONG_TRUSTED_IPS</code> + <code>KONG_REAL_IP_RECURSIVE=on</code>), và <strong>mTLS từ gateway xuống upstream</strong> (<code>services[].tls_verify: true</code>, <code>ca_certificates</code>, <code>client_certificate</code>).</li>
  <li><strong>Kong OSS không tự nạp JWKS động:</strong> plugin <code>jwt</code> bản OSS không tự gọi <code>/.well-known/jwks.json</code>. Để xoay khoá không gián đoạn từ <code>cl-rs-2026-01</code> sang <code>cl-rs-2026-02</code> (tiêu chí <code>A5</code>), hãy đặt <code>key_claim_name: kid</code> (Kong đọc được <code>kid</code> ngay từ header JWT), khai báo <strong>cả hai</strong> <code>jwt_secrets</code> theo hai <code>kid</code> trong giai đoạn gối đầu qua Git/decK, rồi kiểm bổ sung <code>payload.iss</code> cùng <code>payload.aud</code> trong <code>post-function</code>.</li>
  <li><strong>Vì sao tuyến <code>/api/clinic/records/rec-101</code> (<code>A6</code>, <code>A7</code>) được bỏ khỏi <code>kong.yml</code>:</strong> RFC 7662 Token Introspection + cache Redis + đổi Phantom Token nằm trong plugin trả phí Enterprise <code>openid-connect</code> (và mTLS chiều client → gateway thuộc Enterprise <code>mtls-auth</code>). Trên <code>kong:3.9</code> OSS, bạn tách tuyến đó sang sidecar OIDC/introspection hoặc <code>oauth2-proxy</code> (như <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-3-oauth2-oidc">Bài 2.3</a>) hoặc lớp gateway mỏng bằng Node/Spring như <code>02-reference-ch2-auth-gateway.mjs</code>.</li>
  <li><strong>Đầy đủ hai service upstream cho Docker:</strong> cả <code>services/pharmacy-server.mjs</code> lẫn <code>services/clinic-mtls-server.mjs</code> (có đủ TLS 1.3 mTLS và danh sách trắng <code>CN === 'clinic-gateway'</code>) được cung cấp ngay dưới <code>docker-compose.yml</code> để bạn chạy <code>docker compose up -d</code> là lên ngay trên máy cá nhân.</li>
</ul>

<p><em>(Các khối dưới đây — <code>docker-compose.yml</code>, hai tệp service upstream, <code>kong.yml</code> và chuỗi lệnh CLI — CHƯA chạy trên máy soạn vì máy soạn không cài Docker, Kong hay decK; hành vi tương đương đã chạy thật trọn vẹn ở các demo Node.js + OpenSSL + Redis phía trên.)</em></p>

<pre><code class="language-yaml"># docker-compose.yml — Kong OSS 3.9 DB-less + isolated internal mTLS network (not executed on authoring host — requires Docker)
services:
  pharmacy-node:
    image: node:22-alpine
    working_dir: /app
    command: ["node", "pharmacy-server.mjs"]
    volumes:
      - ./services/pharmacy-server.mjs:/app/pharmacy-server.mjs:ro
    networks:
      - clinic-internal
    # No "ports:" published to the host — only reachable via Kong on clinic-internal!

  clinic-spring:
    image: node:22-alpine  # Swap for your Spring Boot 3 mTLS image listening on 8443 when ready
    working_dir: /app
    command: ["node", "clinic-mtls-server.mjs"]
    volumes:
      - ./services/clinic-mtls-server.mjs:/app/clinic-mtls-server.mjs:ro
      - ./certs/ca.crt:/certs/ca.crt:ro
      - ./certs/srv.crt:/certs/srv.crt:ro
      - ./certs/srv.key:/certs/srv.key:ro
    networks:
      - clinic-internal
    # No "ports:" published to the host — Zero Trust layer 1 (network isolation) + layer 2 (TLS 1.3 mTLS)

  kong:
    image: kong:3.9
    depends_on:
      - pharmacy-node
      - clinic-spring
    environment:
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
      KONG_PROXY_ACCESS_LOG: /dev/stdout
      KONG_PROXY_ERROR_LOG: /dev/stderr
      KONG_ADMIN_LISTEN: 127.0.0.1:8001
      # Trust ONLY your edge load balancer / CDN proxy subnet — NEVER 0.0.0.0/0
      KONG_TRUSTED_IPS: "10.0.0.10/32"
      KONG_REAL_IP_HEADER: X-Forwarded-For
      KONG_REAL_IP_RECURSIVE: "on"
      # Needed only if post-function requires cjson.safe in Kong 3.9 sandbox
      KONG_UNTRUSTED_LUA_SANDBOX_REQUIRES: cjson.safe
    volumes:
      - ./kong.yml:/kong/declarative/kong.yml:ro
    ports:
      - "8000:8000"
    networks:
      - edge-net
      - clinic-internal

networks:
  edge-net:
    driver: bridge
  clinic-internal:
    driver: bridge
    internal: true</code></pre>

<pre><code class="language-javascript">// services/pharmacy-server.mjs — Upstream tối giản được mount bởi docker-compose.yml (chưa chạy Docker trên máy soạn)
import http from 'node:http';

const prescriptions = {
  'rx-101': { id: 'rx-101', owner: 'sv-101', drug: 'Paracetamol 500mg' },
  'rx-202': { id: 'rx-202', owner: 'sv-202', drug: 'Amoxicillin 500mg' },
};

http.createServer((req, res) =&gt; {
  const [pathname] = req.url.split('?');
  res.setHeader('content-type', 'application/json');
  if (pathname === '/public-hours') {
    return res.end(JSON.stringify({ service: 'pharmacy-node', hours: '07:30-17:30', seenUserRole: req.headers['x-user-role'] ?? null }));
  }
  if (pathname === '/meds') {
    return res.end(JSON.stringify({
      service: 'pharmacy-node',
      consumerUsername: req.headers['x-consumer-username'] ?? null,
      receivedApiKeyHeader: req.headers['x-api-key'] ?? null,
      meds: ['Paracetamol', 'Vitamin C'],
    }));
  }
  if (pathname.startsWith('/prescriptions/')) {
    const rx = prescriptions[pathname.split('/')[2]];
    const uid = req.headers['x-user-id'] ?? '';
    const roles = String(req.headers['x-user-role'] ?? '').split(',').map((s) =&gt; s.trim()).filter(Boolean);
    if (!rx) { res.statusCode = 404; return res.end(JSON.stringify({ error: 'NOT_FOUND' })); }
    if (!roles.includes('doctor') &amp;&amp; rx.owner !== uid) {
      res.statusCode = 403;
      return res.end(JSON.stringify({ error: 'FORBIDDEN_BOLA', owner: rx.owner, caller: uid }));
    }
    return res.end(JSON.stringify({ service: 'pharmacy-node', prescription: rx, caller: uid, roles }));
  }
  res.statusCode = 404;
  res.end(JSON.stringify({ error: 'NOT_FOUND' }));
}).listen(3001, '0.0.0.0', () =&gt; console.log('pharmacy-node listening on :3001'));</code></pre>

<pre><code class="language-javascript">// services/clinic-mtls-server.mjs — Upstream mTLS TLS 1.3 gia cố kèm danh sách trắng CN (mount bởi docker-compose.yml)
import https from 'node:https';
import fs from 'node:fs';

const ALLOWED_CNS = new Set(['clinic-gateway']);

https.createServer(
  {
    key: fs.readFileSync('/certs/srv.key'),
    cert: fs.readFileSync('/certs/srv.crt'),
    ca: fs.readFileSync('/certs/ca.crt'),
    requestCert: true,
    rejectUnauthorized: true,
    minVersion: 'TLSv1.3',
  },
  (req, res) =&gt; {
    res.setHeader('content-type', 'application/json');
    const callerCN = req.socket.getPeerCertificate()?.subject?.CN ?? null;
    if (!req.socket.authorized || !ALLOWED_CNS.has(callerCN)) {
      res.statusCode = 403;
      return res.end(JSON.stringify({ error: 'FORBIDDEN_CALLER_CN', callerCN }));
    }
    if (req.method === 'POST' &amp;&amp; req.url.split('?')[0] === '/v1/admin/quarantine') {
      return res.end(JSON.stringify({
        service: 'clinic-spring',
        quarantine: 'ACTIVATED',
        consumer: req.headers['x-consumer-username'] ?? null,
        groups: req.headers['x-consumer-groups'] ?? null,
        tlsAuthorized: req.socket.authorized,
        tlsProtocol: req.socket.getProtocol(),
        callerCN,
      }));
    }
    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'NOT_FOUND' }));
  }
).listen(8443, '0.0.0.0', () =&gt; console.log('clinic-spring mTLS listening on :8443'));</code></pre>

<pre><code class="language-yaml"># kong.yml — Kong OSS 3.9 DB-less (_format_version: "3.0", chưa chạy trên máy soạn)
# Thay các khối PEM và UUID mẫu bằng chứng chỉ sinh ra từ lệnh openssl bên dưới.
# Lưu ý: tuyến /api/clinic/records/rec-101 (A6/A7 RFC 7662 Introspection + Phantom Token) cố ý bỏ qua
# vì Kong OSS 3.9 không có plugin trả phí openid-connect.
_format_version: "3.0"
_transform: true

ca_certificates:
  - id: 11111111-1111-4111-8111-111111111111
    cert: |
      &lt;PASTE certs/ca.crt HERE&gt;

certificates:
  - id: 22222222-2222-4222-8222-222222222222
    cert: |
      &lt;PASTE certs/gw.crt (CN=clinic-gateway) HERE&gt;
    key: |
      &lt;PASTE certs/gw.key HERE&gt;

consumers:
  - username: kiosk-lobby
    custom_id: kiosk-01
    keyauth_credentials:
      - key: cl_live_kiosk_01
      - key: cl_live_kiosk_02
    acls:
      - group: kiosks

  - username: clinic-admin-bot
    custom_id: admin-01
    keyauth_credentials:
      - key: cl_live_admin_01
    acls:
      - group: clinic-admins

  - username: idp-campus-students
    custom_id: idp-issuer-01
    # Kong OSS KHÔNG tự nạp JWKS: khai báo CẢ HAI kid ở đây trong cửa sổ xoay khoá
    jwt_secrets:
      - key: cl-rs-2026-01
        algorithm: RS256
        rsa_public_key: |
          -----BEGIN PUBLIC KEY-----
          &lt;PASTE IdP RS256 PUBLIC KEY PEM FOR cl-rs-2026-01 HERE&gt;
          -----END PUBLIC KEY-----
      - key: cl-rs-2026-02
        algorithm: RS256
        rsa_public_key: |
          -----BEGIN PUBLIC KEY-----
          &lt;PASTE IdP RS256 PUBLIC KEY PEM FOR cl-rs-2026-02 HERE&gt;
          -----END PUBLIC KEY-----

services:
  - name: pharmacy-public-service
    url: http://pharmacy-node:3001/public-hours
    routes:
      - name: pharmacy-public-route
        paths: ["~/api/pharmacy/public-hours$"]
        methods: ["GET"]
        strip_path: true
        plugins:
          # request-transformer KHÔNG hỗ trợ wildcard (không viết X-User-* được): liệt kê đủ từng header!
          - name: request-transformer
            config:
              remove:
                headers:
                  - X-User-Id
                  - X-User-Role
                  - X-Consumer-ID
                  - X-Consumer-Custom-ID
                  - X-Consumer-Username
                  - X-Consumer-Groups
                  - X-Credential-Identifier
                  - x-api-key
                  - Authorization

  - name: pharmacy-meds-service
    url: http://pharmacy-node:3001/meds
    routes:
      - name: pharmacy-meds-route
        paths: ["~/api/pharmacy/meds$"]
        methods: ["GET"]
        strip_path: true
        plugins:
          - name: key-auth
            config:
              key_names: ["x-api-key"]
              key_in_header: true
              key_in_query: false
              key_in_body: false
              hide_credentials: true
              run_on_preflight: false

  - name: pharmacy-rx-service
    url: http://pharmacy-node:3001/prescriptions
    routes:
      - name: pharmacy-rx-route
        paths: ["/api/pharmacy/prescriptions/"]
        methods: ["GET"]
        strip_path: true
        plugins:
          - name: jwt
            config:
              # Khớp "kid" trong header JWT với jwt_secrets[].key để xoay cl-rs-2026-01 -&gt; -02 không gián đoạn
              key_claim_name: kid
              claims_to_verify: ["exp"]
              uri_param_names: []
              cookie_names: []
              run_on_preflight: false
          - name: post-function
            config:
              access:
                - |
                  local cjson = require "cjson.safe"
                  local raw_jwt = kong.ctx.shared.authenticated_jwt_token
                  if not raw_jwt then return kong.response.exit(401, { message = "Unauthorized" }) end
                  local part = raw_jwt:match("^[^%.]+%.([^%.]+)%.")
                  local payload = cjson.decode(ngx.decode_base64((part:gsub("-", "+"):gsub("_", "/")) .. string.rep("=", (4 - #part % 4) % 4)))
                  if not payload or payload.iss ~= "https://idp.campus.local" or payload.aud ~= "clinic-api" then
                    return kong.response.exit(401, { message = "Unauthorized" })
                  end
                  kong.service.request.clear_header("Authorization")
                  kong.service.request.set_header("X-User-Id", tostring(payload.sub or ""))
                  kong.service.request.set_header("X-User-Role", tostring(payload.role or ""))

  - name: clinic-admin-service
    protocol: https
    host: clinic-spring
    port: 8443
    path: /v1/admin/quarantine
    tls_verify: true
    tls_verify_depth: 2
    ca_certificates:
      - 11111111-1111-4111-8111-111111111111
    client_certificate: 22222222-2222-4222-8222-222222222222
    routes:
      - name: clinic-quarantine-route
        paths: ["~/api/clinic/admin/quarantine$"]
        methods: ["POST"]
        strip_path: true
        plugins:
          - name: key-auth
            config:
              key_names: ["x-api-key"]
              key_in_query: false
              hide_credentials: true
              run_on_preflight: false
          - name: acl
            config:
              allow: ["clinic-admins"]
              hide_groups_header: false
          - name: ip-restriction
            config:
              allow: ["10.80.0.0/24"]</code></pre>

<pre><code class="language-bash"># 1. Sinh CA nội bộ + cert server (SAN DNS:clinic-spring) + cert client cho gateway (CN=clinic-gateway)
mkdir -p certs
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes &#92;
  -keyout certs/ca.key -out certs/ca.crt -days 30 -subj "/CN=Clinic-Internal-CA"
printf "subjectAltName=DNS:clinic-spring,IP:127.0.0.1&#92;nextendedKeyUsage=serverAuth&#92;n" &gt; certs/srv.ext
openssl req -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes &#92;
  -keyout certs/srv.key -out certs/srv.csr -subj "/CN=clinic-spring"
openssl x509 -req -in certs/srv.csr -CA certs/ca.crt -CAkey certs/ca.key &#92;
  -CAcreateserial -out certs/srv.crt -days 30 -extfile certs/srv.ext
printf "extendedKeyUsage=clientAuth&#92;n" &gt; certs/cli.ext
openssl req -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes &#92;
  -keyout certs/gw.key -out certs/gw.csr -subj "/CN=clinic-gateway"
openssl x509 -req -in certs/gw.csr -CA certs/ca.crt -CAkey certs/ca.key &#92;
  -CAcreateserial -out certs/gw.crt -days 30 -extfile certs/cli.ext

# 2. Kiểm cú pháp tệp khai báo ngoại tuyến bằng decK trước khi chạy Kong
deck file validate kong.yml

# 3. Dựng Compose cách ly và kiểm xác thực, xoá header giả, và chặn IP
docker compose up -d
CL_LIVE_KIOSK_01=cl_live_kiosk_01
curl -i "http://127.0.0.1:8000/api/pharmacy/meds?apikey=&#36;CL_LIVE_KIOSK_01"
curl -i -H "x-api-key: &#36;CL_LIVE_KIOSK_01" http://127.0.0.1:8000/api/pharmacy/meds
curl -i -H "X-User-Role: doctor" http://127.0.0.1:8000/api/pharmacy/public-hours
# Chạm ip-restriction (priority 990) TRƯỚC acl (950) -&gt; 403 chứa {"message":"IP address not allowed: &lt;IP cầu nối Docker&gt;"} (kèm request_id)
curl -i -X POST -H "x-api-key: &#36;CL_LIVE_KIOSK_01" http://127.0.0.1:8000/api/clinic/admin/quarantine

# 4. Để thử riêng ACL (403) và ca hợp lệ qua mTLS (200) từ máy host:
#    Tạm thêm dải IP cầu nối Docker của bạn (vd. 172.16.0.0/12 hoặc 192.168.65.0/24 — xem trong docker compose logs kong)
#    vào ip-restriction.config.allow trong kong.yml, chạy docker compose restart kong, rồi gọi:
curl -i -X POST -H "x-api-key: &#36;CL_LIVE_KIOSK_01" http://127.0.0.1:8000/api/clinic/admin/quarantine
CL_LIVE_ADMIN_01=cl_live_admin_01
curl -i -X POST -H "x-api-key: &#36;CL_LIVE_ADMIN_01" http://127.0.0.1:8000/api/clinic/admin/quarantine
#    (Nhớ gỡ dải IP Docker tạm ra khỏi allow sau khi thử xong!)</code></pre>

<p><strong>Bạn sẽ thấy gì trên Docker + <code>kong:3.9</code> thật:</strong> <code>deck file validate kong.yml</code> báo hợp lệ không lỗi. Sau khi chạy <code>docker compose up -d</code>, gọi <code>GET /api/pharmacy/meds?apikey=...</code> nhận ngay <code>401 Unauthorized</code> từ Kong; gọi <code>GET /api/pharmacy/meds</code> kèm <code>-H "x-api-key: cl_live_kiosk_01"</code> trả <code>200 OK</code> với header <code>X-Consumer-Username: kiosk-lobby</code> được gắn vào còn <code>x-api-key</code> bị ẩn sạch; và gọi <code>GET /api/pharmacy/public-hours</code> kèm <code>-H "X-User-Role: doctor"</code> tới Node.js với <code>seenUserRole: null</code>. Riêng lệnh <code>curl</code> thứ 4 (<code>POST /api/clinic/admin/quarantine</code> bắn từ máy host), cần nhớ thứ tự ưu tiên plugin của Kong OSS 3.9: <strong><code>key-auth</code> (1250) → <code>ip-restriction</code> (990) → <code>acl</code> (950)</strong>. Vì IP cầu nối Docker của máy host nằm ngoài <code>10.80.0.0/24</code>, <code>ip-restriction</code> chạy trước và chặn ngay bằng <code>403 Forbidden</code> với thân JSON chứa <code>{"message":"IP address not allowed: &lt;IP cầu nối Docker&gt;"}</code> (kèm trường <code>request_id</code> của Kong) — chưa kịp chạm tới <code>acl</code>. Để thử riêng <code>acl</code> cùng một ca hợp lệ trả <code>200</code> ngay trên máy cá nhân, bạn tạm thêm dải IP cầu nối Docker (ví dụ <code>172.16.0.0/12</code> hoặc <code>192.168.65.0/24</code> của Docker Desktop) vào <code>ip-restriction.config.allow</code> rồi chạy <code>docker compose restart kong</code>: lúc này khoá <code>cl_live_kiosk_01</code> qua được lớp IP và bị <code>acl</code> chặn đúng lỗi <code>403 Forbidden</code> (thân JSON chứa <code>{"message":"You cannot consume this service"}</code> kèm <code>request_id</code>), còn khoá <code>cl_live_admin_01</code> vượt qua cả ba plugin lẫn kênh mTLS TLS 1.3 (<code>CN=clinic-gateway</code>) và nhận <code>200 OK</code> (<code>{"service":"clinic-spring","quarantine":"ACTIVATED",...}</code>). Đồng thời, vì mạng <code>clinic-internal</code> đặt <code>internal: true</code> và cả hai backend không khai báo <code>ports:</code>, không máy nào bên ngoài đi vòng qua Kong để chạm thẳng vào service được.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách A — Thu hồi tức thì qua OIDC Back-Channel Logout:</strong> thêm endpoint <code>POST /oidc/backchannel-logout</code> vào <code>02-reference-ch2-auth-gateway.mjs</code> cùng chỉ mục Redis dạng tập hợp <code>user_tokens:&#36;{sub}</code> để khi đăng xuất <code>sv-101</code>, mọi khoá cache <code>introspect:sha256:*</code> liên quan bị xoá ngay lập tức thay vì phải đợi hết 30 giây TTL.</li>
  <li><strong>Thử thách B — Xoay vòng chứng chỉ mTLS không gián đoạn:</strong> sinh thêm chứng chỉ <code>gwCertV2</code> (vẫn mang <code>CN=clinic-gateway</code>) trong <code>02-reference-ch2-auth-gateway.mjs</code>, tráo cặp chứng chỉ client của gateway ngay trong lúc đang gửi request và chứng minh <code>clinic-spring</code> chấp nhận trơn tru cả hai thế hệ mà không rớt request nào.</li>
  <li><strong>Thử thách C — Nâng cấp cổng kiểm chính sách CI cho Chương 2:</strong> mở rộng tệp <code>scripts/policy-check.mjs</code> từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-4-lab-1">Lab 1</a> để CI tự động đánh rớt mọi Pull Request có <code>kong.yml</code> bật <code>key_in_query: true</code>, bỏ trống <code>claims_to_verify</code> trên plugin <code>jwt</code>, đặt <code>tls_verify: false</code> cho upstream HTTPS, hoặc ghi <code>0.0.0.0/0</code> vào <code>KONG_TRUSTED_IPS</code>.</li>
</ul>

<h3>🛠 Mốc dự án 2 — Xác thực, phân quyền ACL/IP và Zero Trust mTLS cho dự án xuyên suốt</h3>
<p>Nâng cấp trực tiếp từ tag <code>milestone-1</code> bạn đã nộp ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-4-lab-1">Lab 1</a>. Ở Mốc 1, gateway của bạn đã chia đường an toàn qua hai stack; sang Mốc 2, bạn khoá chặt cả "cửa trước" lẫn "cửa sau" để mọi lời gọi đều được kiểm vé ở cổng và không service nào bị lộ thẳng ra ngoài.</p>

<p class="note-ct"><strong>Hướng dẫn cho Cổng vào LabFlow (dự án LabFlow AI của bạn):</strong> mục này CHỈ nêu yêu cầu, cấu trúc thư mục và tiêu chí đạt — KHÔNG viết lời giải sẵn. Với Cổng vào LabFlow, hãy gắn <code>key-auth</code> (khoá có tiền tố <code>lf_live_</code>, <code>key_in_query: false</code>, <code>hide_credentials: true</code>, hỗ trợ hai khoá song song) cho cảm biến IoT/đối tác gọi vào service Phòng lab (Node.js); gắn <code>jwt</code> RS256 (<code>claims_to_verify: ["exp"]</code>, xoá sạch header <code>X-User-*</code> trên cả tuyến công khai lẫn tuyến bảo vệ, giữ chốt <code>403 BOLA</code> trong Spring Boot) cho sinh viên/giảng viên gọi vào service Đặt lịch (Spring Boot); bảo vệ tuyến quản trị bằng danh sách trắng <code>acl</code> + <code>ip-restriction</code> (cùng <code>KONG_TRUSTED_IPS</code> chặt chẽ); và cách ly cả hai backend trên mạng Docker <code>internal: true</code> kết hợp TLS 1.3 mTLS giữa Kong và Spring Boot.</p>

<table>
  <thead>
    <tr><th>Đề tài dự án (chọn từ Bài 0.8)</th><th>Phần bạn xây ở Mốc dự án 2</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mặc định — Cổng vào LabFlow</strong></td><td><code>key-auth</code> (hai khoá + <code>hide_credentials</code>) cho IoT/đối tác, <code>jwt</code> RS256 + xoá header giả + BOLA <code>403</code> trong Spring Boot cho đặt lịch, <code>acl</code> (<code>lab-admins</code>) + <code>ip-restriction</code> cho tuyến quản trị, và mạng Docker <code>internal: true</code> + mTLS xuống Spring Boot Đặt lịch.</td></tr>
    <tr><td><strong>Biến thể 1 — API Thời tiết / Tỉ giá theo gói</strong></td><td>Tách Consumer (<code>free-partner</code>, <code>pro-partner</code>) bằng <code>key-auth</code> (chặn <code>?apikey=</code>, xoay hai khoá) + nhóm <code>acl</code> <code>pro-tier</code> khoá tuyến dự báo 14 ngày, cùng mạng backend cách ly.</td></tr>
    <tr><td><strong>Biến thể 2 — Đặt vé sự kiện / Homestay</strong></td><td><code>jwt</code> RS256 cho người mua kèm xoá header giả trên tuyến công khai và chốt <code>403 BOLA</code> trên <code>GET /reservations/:id</code>, <code>acl</code> (<code>organizers</code>) + <code>ip-restriction</code> cho ban tổ chức, và mTLS xuống Spring Boot Reservation.</td></tr>
    <tr><td><strong>Biến thể 3 — BFF Nền tảng học tập (Web + Mobile)</strong></td><td>Web dùng OIDC Token Handler BFF (cookie <code>HttpOnly; SameSite=Lax</code> + phiên Redis) hoặc <code>oauth2-proxy</code>, Mobile dùng <code>jwt</code> RS256 qua Kong (<code>claims_to_verify: ["exp"]</code>), <code>acl</code> tách <code>instructors</code> và mTLS xuống Spring Boot Progress.</td></tr>
    <tr><td><strong>Biến thể 4 — Cổng Thương mại điện tử mini</strong></td><td><code>jwt</code> RS256 cho người mua + BOLA <code>403</code> trên <code>GET /orders/:id</code>, <code>key-auth</code> + <code>acl</code> (<code>warehouse-bots</code>) + <code>ip-restriction</code> cho webhook kho vận, và mạng <code>internal: true</code> + mTLS xuống Spring Boot Orders.</td></tr>
    <tr><td><strong>Biến thể 5 — Tự chọn (đồ án / cá nhân)</strong></td><td>Áp đủ cả bốn lớp Chương 2 (API key/Consumer, JWT hoặc OIDC introspection, ACL + giới hạn IP, cách ly mạng + mTLS) lên service của bạn và ghi rõ mọi điều chỉnh trong <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>Cấu trúc thư mục gợi ý cho Mốc dự án 2 (nối tiếp Mốc 1):</strong></p>
<pre><code class="language-text">my-api-gateway-project/
├── .gitignore                        # BẮT BUỘC loại trừ certs/*.key, .env và mọi khoá thật!
├── docker-compose.yml                # kong:3.9 DB-less + edge-net + mạng internal:true + KONG_TRUSTED_IPS
├── certs/                            # CA &amp; cert cục bộ (do script tự sinh, KHÔNG BAO GIỜ commit private key)
├── gateway/
│   ├── base.yaml                     # Upstream, chỗ đặt chứng chỉ CA/client, chính sách chung
│   ├── consumers.yaml                # Consumer, nhóm ACL, mẫu khoá API key / JWT
│   ├── services/
│   │   ├── service-a.yaml            # Tuyến Node.js (xoá header công khai + key-auth / jwt)
│   │   └── service-b.yaml            # Tuyến Spring Boot (tls_verify: true + acl + ip-restriction)
│   └── kong.yml                      # Tệp khai báo gộp vượt qua deck file validate
├── docs/
│   ├── adr-01-routing-upstreams.md   # Từ Mốc dự án 1
│   └── adr-02-auth-zero-trust.md     # Ma trận xác thực (route -&gt; ai trả 401/403), quy trình xoay khoá, ranh giới OSS
├── scripts/
│   ├── gen-dev-certs.sh              # Sinh CA nội bộ + cert server có SAN + cert client cho gateway
│   ├── policy-check.mjs              # Nâng cấp: chặn key_in_query, claims_to_verify rỗng, tls_verify:false, 0.0.0.0/0
│   └── auth-audit.sh                 # Bộ kiểm curl tự động cả chiều âm lẫn dương (401, 403 BOLA, 403 ACL, 403 IP, 200)
└── NOTES.md                          # Ghi thêm 2 câu tổng kết Chương 2</code></pre>

<div class="callout ok">
  <p><strong>🎯 Mốc dự án 2 — Đạt khi:</strong></p>
  <ul>
    <li>Trong Git có commit/tag <code>milestone-2</code> đủ <code>gateway/consumers.yaml</code>, <code>gateway/kong.yml</code> vượt qua <code>deck file validate</code>, <code>scripts/gen-dev-certs.sh</code>, <code>scripts/auth-audit.sh</code> và <code>docs/adr-02-auth-zero-trust.md</code> — đồng thời <code>git status</code> xác nhận KHÔNG có tệp private key (<code>*.key</code>) hay bí mật thật nào bị đưa lên Git.</li>
    <li>Chạy <code>scripts/auth-audit.sh</code> chứng minh cả chiều dương lẫn chiều âm: thiếu khoá / gửi khoá qua query → <code>401</code>; JWT hết hạn / sai <code>aud</code> → <code>401</code>; nhồi giả <code>X-User-Role: admin</code> bị xoá sạch trên cả tuyến công khai lẫn tuyến bảo vệ (backend vẫn trả <code>403 BOLA</code>); sai nhóm ACL hoặc giả <code>X-Forwarded-For</code> bên trái → <code>403</code>; lời gọi hợp lệ → <code>200</code>.</li>
    <li>Các service backend không công bố cổng <code>ports:</code> ra host (nằm trong mạng Docker <code>internal: true</code>), cổng Admin API <code>:8001</code> chỉ nghe loopback, và service Spring Boot xác minh mTLS (<code>TLSv1.3</code> + CA nội bộ + <code>CN</code> gateway hợp lệ).</li>
    <li><code>NOTES.md</code> có đủ hai câu tự viết cho Chương 2: <em>xác thực + ACL/IP + mTLS ở gateway giải bài toán gì</em>, và <em>cấu hình sai thì hỏng những gì</em>.</li>
  </ul>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Mọi tuỳ chọn bảo mật của plugin đều bị soát tự động trong CI trước khi merge:</strong> đội nền tảng chạy script kiểm chính sách trên mọi PR chạm vào <code>kong.yml</code> hoặc Terraform/Helm — chặn ngay từ cửa nếu ai đó bật <code>key_in_query: true</code>, bỏ trống <code>claims_to_verify</code>, đặt <code>tls_verify: false</code>, ghi <code>KONG_TRUSTED_IPS=0.0.0.0/0</code> hoặc vô tình mở cổng Admin API ra ngoài.</li>
  <li><strong>Tách riêng CA nội bộ, tiền tố khoá và IdP realm theo từng môi trường:</strong> dev, staging và production KHÔNG BAO GIỜ dùng chung CA nội bộ, khoá ký JWT hay tiền tố API key (tránh dẫm lại sự cố lộ khoá lệch môi trường hay gặp).</li>
  <li><strong>Xoay khoá không gián đoạn được viết thành quy trình và diễn tập sẵn:</strong> API key xoay theo cửa sổ hai khoá song song cho từng consumer, khoá ký JWT công bố đồng thời <code>kid</code> cũ và mới trên JWKS trước khi chuyển, còn chứng chỉ mTLS nội bộ sống ngắn và tự gia hạn (ví dụ qua cert-manager hoặc Vault PKI).</li>
  <li><strong>Smoke-test chiều âm chạy ngay sau mỗi lần deploy:</strong> bên cạnh kiểm tuyến hợp lệ trả <code>200</code>, pipeline còn bắn mũi dò phủ định (không token, token hết hạn, giả <code>X-User-Role</code>, sai nhóm ACL) để đảm bảo không có lần sửa nào vô tình làm rơi plugin xác thực.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Khi Kong đã kiểm tra xong JWT ở gateway rồi, ta có thể bỏ hết các đoạn kiểm quyền bên trong Node.js và Spring Boot cho gọn code không?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Không. Gateway chỉ phụ trách <strong>xác thực (<code>401</code>)</strong> và <strong>phân quyền mức thô theo nhóm ACL / <code>scope</code> (<code>403</code>)</strong>, chứ không nắm cơ sở dữ liệu nghiệp vụ. Chỉ có service backend mới biết đơn thuốc <code>rx-202</code> thuộc về sinh viên <code>sv-101</code> hay <code>sv-202</code>, nên backend BẮT BUỘC phải giữ chốt kiểm quyền sở hữu đối tượng (<strong>BOLA — OWASP API1:2023</strong>) và vai trò chức năng nhạy cảm (<strong>BFLA</strong>).
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao ta vẫn phải xoá sạch header <code>X-User-Role</code> trên cả các tuyến công khai vốn không bật plugin <code>jwt</code>?"
    <br /><em>Lỗi trả lời hay gặp:</em> Trả lời "gateway đã kiểm rồi nên backend cứ tin hết", hoặc quên rằng tuyến công khai không chạy plugin <code>jwt</code> sẽ chuyển thẳng header giả từ client xuống backend nếu không có lớp dọn sạch.</li>
  <li><strong>[Fresher → 1–2 năm] "Gateway gọi endpoint <code>/oauth/introspect</code> của IdP. Vì sao một token đã bị thu hồi trên staging vẫn trả <code>200 OK</code>, và nếu IdP bị treo 5 giây thì gateway phải xử lý thế nào?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Theo RFC 7662, IdP vẫn trả <code>HTTP 200</code> với thân <code>{"active": false}</code> cho token bị thu hồi vì thông tin xác thực của chính gateway gửi lên IdP là hợp lệ — nên gateway BẮT BUỘC phải đọc <code>body.active === true</code>, <code>iss</code>, <code>aud</code> và <code>scope</code>. Khi IdP treo quá ngưỡng timeout ngắn (ví dụ 250–500 ms), tầng xác thực phải <strong>đóng cửa (fail-closed)</strong> trả <code>503</code> hoặc <code>401</code>, tuyệt đối không mở cửa cho đi qua, đồng thời dùng cache Redis TTL ngắn băm khoá SHA-256 để gánh lưu lượng ổn định.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao phải băm opaque token bằng SHA-256 trước khi đặt làm key trong Redis?"
    <br /><em>Lỗi trả lời hay gặp:</em> Chỉ kiểm mã <code>200</code>, lưu thẳng chuỗi bearer token làm key chữ rõ trong Redis, hoặc đề xuất mở cửa (fail-open) "để giữ tính sẵn sàng".</li>
  <li><strong>[1–2 năm] "Một kẻ tấn công bên ngoài mạng trường vừa qua mặt plugin <code>ip-restriction</code> trên gateway chỉ bằng cách gửi <code>X-Forwarded-For: 10.80.0.5</code>. Vì sao họ làm được và sửa trên Kong thế nào?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Do gateway đọc <code>X-Forwarded-For</code> từ bên trái (vị trí kẻ tấn công tự điền được) hoặc đặt sai <code>KONG_TRUSTED_IPS=0.0.0.0/0</code> (tin mọi địa chỉ). Cách sửa là chỉ điền đúng dải CIDR của CDN/Load Balancer thật vào <code>KONG_TRUSTED_IPS</code>, bật <code>KONG_REAL_IP_HEADER=X-Forwarded-For</code> và <code>KONG_REAL_IP_RECURSIVE=on</code> để Kong duyệt chuỗi từ <strong>phải sang trái</strong> và dừng ở IP đầu tiên không nằm trong danh sách tin cậy.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Chuyện gì xảy ra nếu kẻ tấn công bỏ qua CDN và bắn thẳng vào IP công khai của gateway kèm header <code>X-Forwarded-For</code> giả?"
    <br /><em>Lỗi trả lời hay gặp:</em> Đề xuất "xoá sạch <code>X-Forwarded-For</code> ở gateway" mà quên rằng chính CDN mới là nơi ghi IP thật vào header đó, hoặc để <code>trusted_ips</code> là <code>0.0.0.0/0</code>.</li>
  <li><strong>[3+ năm] "Hệ thống đã bật mTLS giữa Kong và Spring Boot bằng CA nội bộ của công ty. Nếu một container microservice hàng xóm (<code>billing-worker</code>) trong cùng cụm bị chiếm quyền và có chứng chỉ hợp lệ do chính CA nội bộ đó ký, nó có gọi thẳng được vào <code>clinic-spring</code> không?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Có, nếu <code>clinic-spring</code> chỉ kiểm chữ ký CA (<code>rejectUnauthorized: true</code>). Xác minh CA chỉ chứng minh container đó <em>nằm trong cùng công ty/cụm</em> chứ không chứng minh nó <em>được phép gọi service này</em>. Zero Trust thực thụ phải kiểm thêm danh tính trong chứng chỉ khách — dùng danh sách trắng <code>CN</code> hoặc SAN URI (chỉ cho <code>CN=clinic-gateway</code>) — đi kèm cách ly mạng (<code>internal: true</code> / NetworkPolicy) và token nội bộ sống ngắn.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Làm sao xoay chính chứng chỉ gốc (Internal CA) mà không làm đứt kênh mTLS giữa Kong và 20 service phía sau?"
    <br /><em>Lỗi trả lời hay gặp:</em> Đánh đồng "bật mTLS có CA" với "đã phân quyền xong giữa các service", bỏ quên nguy cơ dịch chuyển ngang (lateral movement) giữa các container dùng chung một CA.</li>
</ol>

<p><strong>Bước tiếp theo:</strong> kiểm tra phản xạ Chương 2 qua 8 câu tình huống ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-6-quiz">Kiểm tra Chương 2 (2.6)</a> trước khi bước sang bảo vệ hệ thống khỏi quá tải và lạm dụng ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Chương 3 (Bài 3.1 — Thuật toán giới hạn lượt gọi)</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy nguyên bản tệp khởi đầu <code>node chay/api-gateway-2-5-lab/01-starter-ch2-auth-gateway.mjs</code> (nếu chạy ngoài repo, đảm bảo có <code>openssl</code> trong <code>PATH</code>, chạy <code>npm init -y &amp;&amp; npm i ioredis</code>, bật Redis bằng <code>docker run --rm -p 6379:6379 redis:7-alpine</code> rồi truyền <code>REDIS_URL=redis://127.0.0.1:6379</code>). Xác nhận mã thoát <code>1</code>, điểm <code>LAB 2 STARTER SCORE: 1/10</code> và nhìn rõ <code>A2</code>–<code>A4</code> và <code>A6</code>–<code>A10</code> để lọt mã <code>200</code>, còn <code>A5</code> chặn nhầm token ký bằng khoá mới (<code>401</code>).</li>
<li>Chép <code>01-starter-ch2-auth-gateway.mjs</code> sang tệp làm việc của bạn rồi vá lần lượt từ <code>A2</code> tới <code>A10</code> theo từng lớp (API key + xoay hai khoá + thu hồi cô lập → JWT + xoá header + nạp RFC 7517 JWKS thay mới toàn bộ/TTL/cooldown → Introspection + Redis SHA-256 + Phantom Token + fail-closed <code>503</code> → ACL + XFF phải sang trái + mTLS TLS 1.3 + danh sách trắng <code>CN</code>), chạy lại sau mỗi lớp sửa.</li>
<li>Chạy <code>node chay/api-gateway-2-5-lab/02-reference-ch2-auth-gateway.mjs</code> để kiểm chứng <code>10/10</code> (mã thoát <code>0</code>), rồi chạy <code>node chay/api-gateway-2-5-lab/03-redteam-audit-verification.mjs</code> để đọc trọn 9 lượt kiểm <code>curl -i</code> thật, khoá băm SHA-256 trong Redis (mục #7) và cả 3 mũi thử cửa sau mTLS bằng <code>https</code> của Node bị chặn (mục #11).</li>
<li>Áp Mốc dự án 2 vào repo dự án xuyên suốt của bạn, chạy <code>scripts/auth-audit.sh</code>, kiểm tra <code>git status</code> không sót private key nào rồi gắn tag <code>milestone-2</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> tệp starter bạn tự vá in đủ <code>10/10</code> không còn dòng <code>[FAIL]</code> với mã thoát <code>0</code>; chạy <code>03-redteam-audit-verification.mjs</code> trả <code>401</code> cho <code>?apikey=</code> và <code>op_revoked</code>, trả <code>403 FORBIDDEN_BOLA</code> cho lượt giả vai trò vào <code>rx-202</code>, hiện key dạng <code>introspect:sha256:...</code> trong Redis, trả <code>403</code> cho ACL và XFF giả bên trái, hiện <code>TLSv1.3</code> + <code>callerCN: clinic-gateway</code> cho lời gọi hợp lệ và chặn đủ cả ba mũi cửa sau (<code>TLS_REJECTED</code> / <code>403 FORBIDDEN_CALLER_CN</code>); và repo dự án đã có tag <code>milestone-2</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">hide_credentials &amp; key_in_query (Ẩn khoá &amp; chặn khoá trên URL)</span><span class="v">Hai cờ gia cố của <code>key-auth</code>: gỡ bỏ API key trước khi đẩy xuống backend và từ chối khoá gửi trong chuỗi truy vấn.</span></div>
  <div class="kv"><span class="k">Dual-key rotation (Xoay vòng hai khoá song song)</span><span class="v">Gắn đồng thời hai API key cho cùng một Consumer trong cửa sổ chuyển đổi để client đổi khoá êm ái trước khi thu hồi khoá cũ.</span></div>
  <div class="kv"><span class="k">Header stripping &amp; BOLA boundary (Xoá header giả &amp; ranh giới BOLA)</span><span class="v">Xoá sạch mọi <code>X-User-*</code>/<code>X-Consumer-*</code> từ client ở cổng (kể cả tuyến công khai), đồng thời giữ chốt kiểm chủ sở hữu đối tượng (<code>403</code>) ở backend.</span></div>
  <div class="kv"><span class="k">RFC 7662 Introspection &amp; Phantom Token (Tra cứu token mờ &amp; vé nội bộ)</span><span class="v">Hỏi lại IdP để kiểm <code>active === true</code> cho token mờ, lưu đệm bằng khoá băm SHA-256 trong Redis và đổi sang JWT nội bộ sống ngắn.</span></div>
  <div class="kv"><span class="k">Fail-closed (Đóng cửa an toàn — 503)</span><span class="v">Từ chối request bằng <code>503</code> khi IdP bị timeout thay vì mở cửa cho lưu lượng chưa xác minh đi vào hệ thống.</span></div>
  <div class="kv"><span class="k">Right-to-left XFF parsing (Đọc X-Forwarded-For phải sang trái)</span><span class="v">Duyệt chuỗi IP từ phía cuối ngược lại qua <code>TRUSTED_PROXIES</code> để kẻ tấn công không thể giả IP nội bộ ở phía bên trái.</span></div>
  <div class="kv"><span class="k">mTLS + CN allowlist (TLS hai chiều &amp; danh sách trắng CN)</span><span class="v">Bắt tay TLS 1.3 hai chiều nơi backend kiểm cả chữ ký CA nội bộ lẫn danh sách rõ tên chứng chỉ được phép gọi (<code>CN=clinic-gateway</code>).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Không bao giờ giữ nguyên mặc định của plugin xác thực: tắt khoá/JWT trên query string, ẩn API key gửi xuống backend, bắt buộc <code>claims_to_verify: ["exp"]</code> cùng <code>iss</code>/<code>aud</code>, và luôn duy trì cửa sổ gối đầu khi xoay API key hoặc <code>kid</code> JWKS.</li>
  <li>Xoá sạch mọi header <code>X-User-*</code> và <code>X-Consumer-*</code> đến từ client trên MỌI tuyến (kể cả tuyến công khai) để chặn nhồi vai trò giả và giữ nguyên hàng rào <code>403 BOLA</code> ở backend.</li>
  <li>Với token mờ theo RFC 7662, luôn kiểm <code>body.active === true</code> và <code>scope</code>, đặt khoá cache Redis bằng băm SHA-256 (không lưu token gốc), đổi sang Phantom JWT ngắn hạn và luôn đóng cửa (<code>503</code>) khi IdP timeout.</li>
  <li>Kết hợp danh sách trắng ACL với giới hạn IP đọc <code>X-Forwarded-For</code> từ phải sang trái dựa trên <code>KONG_TRUSTED_IPS</code> chặt chẽ — tuyệt đối không dùng <code>0.0.0.0/0</code> và không đọc phần tử 0.</li>
  <li>Khoá kín cửa sau theo phòng thủ nhiều lớp: đặt backend trong mạng Docker <code>internal: true</code> không mở <code>ports:</code>, ép TLS 1.3 mTLS, và kiểm danh sách trắng <code>CN</code> để ngăn cả container hàng xóm cùng CA dịch chuyển ngang.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tài liệu chính thức</span><span class="lc-sub">Tài liệu tham khảo cho các plugin key-auth, jwt, acl, ip-restriction, request-transformer, post-function và ranh giới OSS/Enterprise.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Chế độ DB-less &amp; cấu hình khai báo</span><span class="lc-sub">Hướng dẫn chính thức cho KONG_DATABASE=off, định dạng _format_version 3.0 cho consumer, khoá, chứng chỉ và mTLS xuống upstream.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">decK — Công cụ CLI khai báo cho Kong</span><span class="lc-sub">Kiểm cú pháp và so sánh tệp YAML khai báo ngoại tuyến trong CI trước khi đẩy thay đổi xác thực hay ACL.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Danh mục rủi ro bảo mật API gồm API1 (BOLA), API2 (Broken Authentication), API5 (BFLA) và API8 (Security Misconfiguration) được diễn tập trực tiếp trong bài lab này.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Xác thực HTTP, Header &amp; Mã trạng thái</span><span class="lc-sub">Tài liệu rõ ràng về sự khác biệt giữa 401, 403 và 503, header Authorization Bearer và cơ chế X-Forwarded-For qua proxy.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.6 — Chapter 2 quiz|||2.6 — Kiểm tra Chương 2",
      slug: "api-gateway-2-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 2: API key và Consumer, kiểm JWT và chống giả mạo header ở gateway, RFC 7662 Introspection và OIDC BFF trên Kong 3.9 OSS, ACL danh sách trắng, giới hạn IP đọc X-Forwarded-For và Zero Trust mTLS xuống service.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Quiz</span>
<h2>Chapter 2 quiz: eight authentication, OIDC, ACL, IP restriction, and mTLS scenarios</h2>
<p class="lead">Eight scenario-based questions covering every lesson in Chapter 2, ordered from <code>key-auth</code> Consumers and <code>jwt</code> defaults on <code>kong:3.9</code> OSS to RFC 7662 Token Introspection, OIDC Token Handler BFFs, <code>acl</code> whitelists, right-to-left <code>X-Forwarded-For</code> parsing, and Zero Trust mTLS to upstreams. Time limit: 12 minutes — trace each header, status code, and trust boundary carefully.</p>

<div class="callout ok"><p>Aim for <strong>7/8</strong> before moving to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Lesson 3.1 — Rate limiting algorithms</a>. The three mistakes that cause real security incidents in production and trip up backend interviews: leaving <code>key-auth</code> or <code>jwt</code> with empty default configs on <code>kong:3.9</code> OSS (leaking keys in query strings or skipping <code>exp</code>), treating an HTTP <code>200 OK</code> from RFC 7662 introspection as valid without checking <code>body.active === true</code> (or failing open on IdP timeout), and setting <code>KONG_TRUSTED_IPS=0.0.0.0/0</code> or checking only <code>authorized === true</code> without an upstream <code>CN</code> allowlist.</p></div>

<h3>Self-check before you start</h3>
<p>Check these six items honestly before starting the timer. If any line feels fuzzy, spend two minutes reviewing the linked lesson first:</p>
<ul>
  <li>I can separate Consumer identity from API keys, harden <code>key-auth</code> explicitly (<code>key_in_query: false</code>, <code>key_in_body: false</code>, <code>hide_credentials: true</code>, <code>run_on_preflight: false</code>), rotate keys without downtime via a dual-key window on one Consumer, and revoke a leaked key without taking down other partners (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Lesson 2.1</a>).</li>
  <li>I know the exact boundaries of Kong 3.9 OSS <code>jwt</code>: <code>claims_to_verify</code> defaults to empty, <code>uri_param_names</code> defaults to <code>["jwt"]</code>, there is no <code>hide_credentials</code>, and OSS validates static <code>jwt_secrets</code> without auto-fetching JWKS or checking <code>aud</code> — so I must configure <code>claims_to_verify: [exp, nbf]</code>, strip <code>X-User-*</code> / <code>X-Consumer-*</code> on every route (including public routes), and keep <code>403</code> BOLA (Broken Object Level Authorization) ownership checks inside each backend service (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a>).</li>
  <li>I can run RFC 7662 Token Introspection safely: verify <code>body.active === true</code>, <code>iss</code>/<code>aud</code>, and required <code>scope</code> (returning <code>403 insufficient_scope</code>), cache in Redis under a <code>SHA-256</code> key (never storing raw tokens) with <code>TTL = min(policy_ttl, exp - now)</code>, swap to short-lived internal Phantom JWTs, and fail closed with <code>503</code> when the IdP times out (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-3-oauth2-oidc">Lesson 2.3</a>).</li>
  <li>I can explain the Token Handler BFF pattern (binding <code>state</code> to a temporary <code>HttpOnly; SameSite=Lax</code> cookie + atomic Redis <code>GETDEL</code> read-and-delete against Login CSRF, keeping OAuth tokens in Redis behind an <code>HttpOnly; Secure; SameSite=Lax</code> session cookie, locking concurrent refresh) and separate <code>kong:3.9</code> OSS from paid Enterprise <code>openid-connect</code> and DB-only <code>oauth2</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-3-oauth2-oidc">Lesson 2.3</a>).</li>
  <li>I can distinguish <code>401</code> (authentication) from <code>403</code> (authorization), prefer <code>acl</code> <code>allow</code> whitelists over <code>deny</code> blacklists on sensitive routes (knowing <code>consumers[].acls[].group</code> is distinct from <code>consumer_groups</code>), and list every real proxy CIDR (such as both Load Balancer and Cloudflare ranges) in <code>KONG_TRUSTED_IPS</code> alongside <code>KONG_REAL_IP_HEADER</code> and <code>KONG_REAL_IP_RECURSIVE=on</code> so <code>ip-restriction</code> parses <code>X-Forwarded-For</code> right to left — while avoiding <code>ip-restriction</code> for individual callers behind 4G/CGNAT (carrier-grade NAT sharing one public IP) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>).</li>
  <li>I can build three-layer Defense in Depth for Node.js and Spring Boot upstreams: Docker <code>internal: true</code> network with no host <code>ports:</code> (keeping Kong Admin API at container loopback <code>127.0.0.1:8001</code>), Kong-to-upstream mTLS in <code>kong:3.9</code> OSS (<code>tls_verify: true</code>, <code>ca_certificates</code>, <code>client_certificate</code> — distinct from paid inbound <code>mtls-auth</code>), and an upstream <code>CN</code>/SAN allowlist plus environment-isolated internal CAs (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-5-lab">Lab 2</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — the two questions learners miss most often in Chapter 2.</strong> First, trusting Kong 3.9 OSS plugin defaults or confusing OSS with Enterprise docs: an empty <code>- name: jwt</code> block does <em>not</em> verify <code>exp</code> (<code>claims_to_verify</code> defaults to empty), still accepts <code>?jwt=</code> in URLs, and never auto-fetches JWKS or checks <code>aud</code> — while pasting <code>openid-connect</code> or <code>mtls-auth</code> from Kong&#39;s Enterprise docs breaks on <code>kong:3.9</code> OSS. Second, stopping one step short on trust boundaries: checking <code>res.status === 200</code> on RFC 7662 introspection lets revoked tokens through (<code>{"active": false}</code> still returns HTTP 200), and checking only <code>req.socket.authorized === true</code> on upstream mTLS still lets a compromised neighbor container sharing the same internal CA move laterally unless the backend also allowlists the gateway&#39;s <code>CN</code>.</p></div>

<h3>Chapter 2 map at a glance</h3>
<p>Review the five-step security pipeline below — the eight quiz questions follow this exact order:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">2.1 · API Key &amp; Consumer</span>
    <span class="lz-t">Identify apps, rotate cleanly</span>
    <span class="lz-d">One Consumer per client, disable query/body keys, hide credentials from upstreams, rotate via a dual-key window, and strip <code>X-Consumer-*</code> on public routes.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.2 · JWT at the Door</span>
    <span class="lz-t">Verify once, guard headers</span>
    <span class="lz-d">Prefer RS256/ES256, force <code>claims_to_verify: [exp, nbf]</code> and empty <code>uri_param_names</code>, strip and overwrite <code>X-User-*</code>, and keep <code>403</code> BOLA in services.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.3 · OAuth2 &amp; OIDC</span>
    <span class="lz-t">Introspect safely, never roll your own</span>
    <span class="lz-d">Verify <code>active === true</code> + <code>scope</code>, cache by <code>SHA-256</code>, swap to Phantom JWTs, fail closed <code>503</code>, keep tokens out of <code>localStorage</code> with BFF, and respect OSS limits.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.4 · ACL, IP &amp; mTLS</span>
    <span class="lz-t">Coarse gates &amp; Zero Trust</span>
    <span class="lz-d">Use <code>acl</code> <code>allow</code> lists, parse <code>X-Forwarded-For</code> right-to-left with strict <code>KONG_TRUSTED_IPS</code>, enable Kong-to-upstream mTLS with <code>tls_verify: true</code>, and allowlist gateway <code>CN</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.5 · Lab 2 &amp; M2</span>
    <span class="lz-t">Defense in Depth end to end</span>
    <span class="lz-d">Combine Docker <code>internal: true</code> networks, loopback-only Admin API, red-team <code>curl</code> checks, and mTLS backdoor probes across Node.js and Spring Boot.</span>
  </div>
</div>

<p>Once you score 7/8 or higher, move on to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Lesson 3.1 — Rate limiting algorithms</a> to protect your authenticated front door against traffic spikes and abuse.</p>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Official Documentation</span><span class="lc-sub">Reference for Kong plugins (key-auth, jwt, acl, ip-restriction) and clear edition boundaries between OSS and Enterprise features.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less and Declarative Mode</span><span class="lc-sub">Official guide to declarative kong.yml (_format_version: "3.0"), plugin compatibility in DB-less mode, and upstream TLS/mTLS entities.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Authoritative catalog of API1 (BOLA), API2 (Broken Authentication), API5 (BFLA), and API8 (Security Misconfiguration) mapped throughout Chapter 2.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Kiểm tra</span>
<h2>Kiểm tra Chương 2: tám tình huống xác thực, OIDC, ACL, giới hạn IP và mTLS xuống service</h2>
<p class="lead">Tám câu trắc nghiệm tình huống phủ trọn mọi bài học trong Chương 2, đi đúng thứ tự từ Consumer (khách gọi API) của <code>key-auth</code> và mặc định của plugin <code>jwt</code> trên <code>kong:3.9</code> OSS (mã nguồn mở) tới RFC 7662 Token Introspection (tra cứu trạng thái token), mô hình OIDC Token Handler BFF, danh sách trắng <code>acl</code>, đọc <code>X-Forwarded-For</code> từ phải sang trái và Zero Trust mTLS (TLS xác thực hai chiều) xuống service. Thời gian làm bài 12 phút — hãy lần theo từng header, mã trạng thái và ranh giới tin cậy thật kỹ.</p>

<div class="callout ok"><p>Mục tiêu đạt <strong>7/8</strong> trước khi bước sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Bài 3.1 — Thuật toán giới hạn lượt gọi</a>. Ba sai lầm hay gây sự cố bảo mật thật trên production và dễ mất điểm khi phỏng vấn backend nhất: bật <code>key-auth</code> hoặc <code>jwt</code> mà để trống khối cấu hình mặc định trên <code>kong:3.9</code> OSS (làm rò khoá qua query string hoặc bỏ qua bước kiểm <code>exp</code>), tưởng mã HTTP <code>200 OK</code> từ RFC 7662 introspection là token hợp lệ mà quên kiểm <code>body.active === true</code> (hoặc mở cửa fail-open lúc IdP timeout), và đặt <code>KONG_TRUSTED_IPS=0.0.0.0/0</code> hoặc chỉ kiểm <code>authorized === true</code> trong mTLS mà quên lập danh sách trắng <code>CN</code> ở backend.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<p>Đọc nhanh sáu gạch đầu dòng dưới đây trước khi bấm giờ. Dòng nào bạn thấy còn lơ mơ thì mở lại bài tương ứng xem 2 phút rồi hãy làm:</p>
<ul>
  <li>Tôi tách rạch ròi Consumer khỏi API key, luôn gia cố <code>key-auth</code> tường minh (<code>key_in_query: false</code>, <code>key_in_body: false</code>, <code>hide_credentials: true</code>, <code>run_on_preflight: false</code>), xoay vòng khoá không gián đoạn qua cửa sổ hai khoá trên cùng Consumer và thu hồi khoá lộ mà không làm sập các đối tác khác (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Bài 2.1</a>).</li>
  <li>Tôi nhớ chính xác ranh giới plugin <code>jwt</code> của <code>kong:3.9</code> OSS: <code>claims_to_verify</code> mặc định trống, <code>uri_param_names</code> mặc định là <code>["jwt"]</code>, không có <code>hide_credentials</code>, và bản OSS chỉ kiểm khoá tĩnh <code>jwt_secrets</code> chứ không tự kéo JWKS hay kiểm <code>aud</code> — nên tôi luôn khai báo <code>claims_to_verify: [exp, nbf]</code>, xoá sạch <code>X-User-*</code> / <code>X-Consumer-*</code> trên mọi tuyến (kể cả tuyến công khai), và giữ lớp kiểm quyền sở hữu <code>403</code> BOLA (lỗi phân quyền mức đối tượng) trong từng backend (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a>).</li>
  <li>Tôi triển khai được RFC 7662 Token Introspection an toàn: kiểm đủ <code>body.active === true</code>, <code>iss</code>/<code>aud</code> và <code>scope</code> bắt buộc (trả <code>403 insufficient_scope</code>), cache vào Redis dưới khoá băm <code>SHA-256</code> (không lưu token thô) với <code>TTL = min(policy_ttl, exp - now)</code>, hoán đổi sang Phantom JWT (JWT nội bộ sống ngắn) và luôn đóng cửa <code>503</code> khi IdP timeout (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-3-oauth2-oidc">Bài 2.3</a>).</li>
  <li>Tôi giải thích được mẫu Token Handler BFF (gắn <code>state</code> vào cookie tạm <code>HttpOnly; SameSite=Lax</code> + đọc-xoá nguyên tử <code>GETDEL</code> ở Redis chống Login CSRF, cất token OAuth trong Redis sau cookie phiên <code>HttpOnly; Secure; SameSite=Lax</code>, khoá chống đua khi refresh) và phân biệt rõ <code>kong:3.9</code> OSS với plugin bản trả phí <code>openid-connect</code> cùng <code>oauth2</code> đòi PostgreSQL (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-3-oauth2-oidc">Bài 2.3</a>).</li>
  <li>Tôi phân biệt rành mạch <code>401</code> (xác thực) với <code>403</code> (phân quyền), ưu tiên danh sách trắng <code>allow</code> thay vì danh sách đen <code>deny</code> trong <code>acl</code> cho tuyến nhạy cảm (nhớ <code>consumers[].acls[].group</code> khác thực thể <code>consumer_groups</code>), và đưa đủ mọi dải CIDR proxy thật (như cả Load Balancer lẫn Cloudflare) vào <code>KONG_TRUSTED_IPS</code> kèm <code>KONG_REAL_IP_HEADER</code> + <code>KONG_REAL_IP_RECURSIVE=on</code> để <code>ip-restriction</code> đọc <code>X-Forwarded-For</code> từ phải sang trái — đồng thời không dùng <code>ip-restriction</code> để cô lập từng người qua 4G/CGNAT (NAT nhà mạng dùng chung một IP công khai) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>).</li>
  <li>Tôi dựng được phòng thủ ba lớp (Defense in Depth) cho backend Node.js và Spring Boot: mạng Docker <code>internal: true</code> không mở <code>ports:</code> (giữ Admin API Kong ở loopback container <code>127.0.0.1:8001</code>), bật mTLS Kong → Upstream có sẵn miễn phí trên <code>kong:3.9</code> OSS (<code>tls_verify: true</code>, <code>ca_certificates</code>, <code>client_certificate</code> — khác với plugin trả phí <code>mtls-auth</code> đầu vào), kèm danh sách trắng <code>CN</code>/SAN ở upstream và tách riêng CA nội bộ theo môi trường (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-5-lab">Lab 2</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai câu người học Chương 2 hay chọn nhầm nhất.</strong> Thứ nhất, tin vào mặc định plugin của <code>kong:3.9</code> OSS hoặc nhầm tài liệu Enterprise sang bản mã nguồn mở: dán <code>- name: jwt</code> mà bỏ trống <code>config:</code> sẽ <em>không</em> kiểm hạn <code>exp</code> (vì <code>claims_to_verify</code> mặc định trống), vẫn nhận <code>?jwt=</code> trên URL, và không tự kéo JWKS hay kiểm <code>aud</code> — còn chép <code>openid-connect</code> hay <code>mtls-auth</code> từ trang tài liệu Enterprise sẽ lỗi ngay trên <code>kong:3.9</code> OSS. Thứ hai, dừng sớm trước ranh giới tin cậy cuối cùng: chỉ kiểm <code>res.status === 200</code> ở RFC 7662 introspection sẽ cho token đã thu hồi đi lọt (vì <code>{"active": false}</code> vẫn đi kèm HTTP 200), và chỉ kiểm <code>req.socket.authorized === true</code> trong mTLS vẫn để container hàng xóm dùng chung CA nội bộ dịch chuyển ngang nếu backend không lập thêm danh sách trắng <code>CN</code> của gateway.</p></div>

<h3>Ôn nhanh mạch Chương 2</h3>
<p>Nhìn lại năm chặng xây hàng rào xác thực và bảo vệ cửa sau của Chương 2 — tám câu kiểm tra sẽ đi lần lượt theo đúng mạch này:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">2.1 · API key &amp; Consumer</span>
    <span class="lz-t">Định danh app, xoay khoá êm</span>
    <span class="lz-d">Mỗi client một Consumer, tắt khoá trên query/body, ẩn credential khỏi backend, xoay bằng cửa sổ hai khoá và xoá <code>X-Consumer-*</code> trên tuyến công khai.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.2 · JWT ở cổng vào</span>
    <span class="lz-t">Kiểm một chỗ, khoá header</span>
    <span class="lz-d">Ưu tiên RS256/ES256, ép <code>claims_to_verify: [exp, nbf]</code> và <code>uri_param_names: []</code>, xoá trước khi ghi đè <code>X-User-*</code> và giữ <code>403</code> BOLA ở service.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.3 · OAuth2 &amp; OIDC</span>
    <span class="lz-t">Tra cứu chuẩn, không tự chế</span>
    <span class="lz-d">Kiểm <code>active === true</code> + <code>scope</code>, cache khoá <code>SHA-256</code>, đổi sang Phantom JWT, đóng cửa <code>503</code>, cất token ngoài <code>localStorage</code> bằng BFF và nhớ ranh giới OSS.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.4 · ACL, IP &amp; mTLS</span>
    <span class="lz-t">Chặn thô &amp; Zero Trust</span>
    <span class="lz-d">Dùng danh sách trắng <code>allow</code> ở <code>acl</code>, đọc <code>X-Forwarded-For</code> phải sang trái bằng <code>KONG_TRUSTED_IPS</code> chặt, bật mTLS xuống upstream với <code>tls_verify: true</code> và kiểm <code>CN</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.5 · Lab 2 &amp; Mốc 2</span>
    <span class="lz-t">Phòng thủ nhiều lớp trọn vòng</span>
    <span class="lz-d">Kết hợp mạng Docker <code>internal: true</code>, Admin API loopback, kiểm định red-team bằng <code>curl</code> và mũi thử cửa sau mTLS cho Node.js cùng Spring Boot.</span>
  </div>
</div>

<p>Làm xong và đạt từ 7/8 trở lên, bạn sẵn sàng bước thẳng sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Bài 3.1 — Thuật toán giới hạn lượt gọi</a> để bảo vệ cổng vào đã có kiểm vé khỏi các đợt bão lưu lượng và lạm dụng.</p>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tài liệu chính thức</span><span class="lc-sub">Tra cứu cấu hình các plugin (key-auth, jwt, acl, ip-restriction) và đối chiếu ranh giới giữa bản mã nguồn mở (OSS) với bản trả phí Enterprise.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Chế độ DB-less và nạp khai báo</span><span class="lc-sub">Hướng dẫn chính thức về tệp khai báo kong.yml (_format_version: "3.0"), độ tương thích plugin ở chế độ DB-less và đối tượng TLS/mTLS xuống upstream.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Danh mục chuẩn về API1 (BOLA), API2 (Broken Authentication), API5 (BFLA) và API8 (Security Misconfiguration) xuyên suốt Chương 2.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "On kong:3.9 (DB-less), you enable - name: key-auth on /api/iot/readings with an empty config: block. Later, you add a new key for Consumer iot-sensor-hub and immediately delete its old key while two other partners use separate Consumers. What breaks?|||Trên kong:3.9 (DB-less), bạn bật - name: key-auth cho /api/iot/readings với khối config: trống. Sau đó, bạn thêm khoá mới cho Consumer iot-sensor-hub rồi xoá ngay khoá cũ trong khi hai đối tác khác dùng Consumer riêng. Chuyện gì hỏng?",
            "options": [
              "Kong defaults already set key_in_query: false and hide_credentials: true; only early deletion causes 401 for iot-sensor-hub, so rotate with two keys on one Consumer|||Mặc định Kong đã đặt sẵn key_in_query: false và hide_credentials: true; chỉ việc xoá khoá sớm gây 401 cho iot-sensor-hub, nên cần xoay bằng cửa sổ hai khoá trên một Consumer",
              "Defaults leave key_in_query: true and hide_credentials: false, and deleting iot-sensor-hub's old key also triggers 401 for the two other partners calling /api/iot/readings|||Mặc định để key_in_query: true cùng hide_credentials: false, còn xoá khoá cũ của iot-sensor-hub cũng gây 401 cho hai đối tác kia vì họ gọi chung tuyến /api/iot/readings",
              "Defaults leave key_in_query: true and hide_credentials: false, and early deletion gives iot-sensor-hub 401 — harden config explicitly and rotate with two keys on one Consumer|||Mặc định giữ key_in_query: true và hide_credentials: false, còn xoá sớm gây 401 cho iot-sensor-hub — cần gia cố config tường minh và xoay bằng hai khoá trên cùng Consumer",
              "Defaults leave key_in_query: true and hide_credentials: false; early deletion breaks sensors because DB-less mode permits one key per Consumer, requiring a new Consumer to rotate|||Mặc định giữ key_in_query: true và hide_credentials: false; xoá sớm làm lỗi cảm biến vì DB-less chỉ cho gắn một khoá mỗi Consumer, buộc phải tạo Consumer mới khi xoay"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Kong's key-auth defaults leave key_in_query: true, hide_credentials: false, and run_on_preflight: true — so you must explicitly set key_in_query: false, key_in_body: false, hide_credentials: true, and run_on_preflight: false. Because Consumers are decoupled from keys, deleting iot-sensor-hub's old key isolates blast radius to that Consumer only (not the other two partners), and DB-less mode supports attaching two keys to the same Consumer for a zero-downtime dual-key window.|||Mặc định plugin key-auth của Kong để key_in_query: true, hide_credentials: false và run_on_preflight: true — nên bắt buộc khai báo tường minh key_in_query: false, key_in_body: false, hide_credentials: true và run_on_preflight: false. Do Consumer tách biệt khỏi khoá, xoá khoá cũ chỉ ảnh hưởng riêng iot-sensor-hub (không ảnh hưởng hai đối tác kia), và chế độ DB-less hỗ trợ gắn hai khoá trên cùng một Consumer để xoay không gián đoạn."
          },
          {
            "question": "You attach - name: jwt to /api/bookings on kong:3.9 OSS (DB-less) with an empty config: block, expecting Kong to reject expired tokens, fetch Keycloak's rotating JWKS, and block tokens with aud \"chat-app\". What actually happens?|||Bạn gắn - name: jwt lên /api/bookings trên kong:3.9 OSS (DB-less) với khối config: trống, kỳ vọng Kong chặn token hết hạn, tự kéo JWKS xoay vòng từ Keycloak và chặn token có aud \"chat-app\". Thực tế chuyện gì xảy ra?",
            "options": [
              "Expired tokens pass (claims_to_verify is empty), ?jwt= URLs work, and OSS jwt uses static jwt_secrets without JWKS or aud checks — set claims_to_verify and verify aud via post-function|||Token hết hạn vẫn lọt (claims_to_verify trống), ?jwt= vẫn chạy, và jwt OSS dùng jwt_secrets tĩnh không kéo JWKS hay kiểm aud — cần khai báo claims_to_verify và kiểm aud ở post-function",
              "Kong rejects expired tokens by default per RFC 7519, but ?jwt= URLs work and OSS jwt uses static jwt_secrets without JWKS or aud checks — set uri_param_names: [] and check aud in post-function|||Kong mặc định chặn token hết hạn theo RFC 7519, nhưng ?jwt= vẫn chạy và jwt OSS dùng jwt_secrets tĩnh không kéo JWKS hay kiểm aud — cần đặt uri_param_names: [] và kiểm aud ở post-function",
              "Expired tokens pass and ?jwt= URLs work unless configured; however, setting key_claim_name: kid lets kong:3.9 OSS jwt fetch Keycloak's JWKS endpoint and enforce aud without custom Lua code|||Token hết hạn vẫn lọt và ?jwt= vẫn chạy nếu không cấu hình; tuy nhiên đặt key_claim_name: kid giúp jwt trên kong:3.9 OSS kéo JWKS từ Keycloak và kiểm aud mà không cần viết thêm Lua",
              "Expired tokens pass (claims_to_verify is empty) and OSS jwt uses static jwt_secrets without aud checks, while ?jwt= query tokens are blocked by default and sub/role map to X-User-* headers|||Token hết hạn vẫn lọt (claims_to_verify trống) và jwt OSS dùng jwt_secrets tĩnh không kiểm aud, trong khi ?jwt= trên URL mặc định bị chặn còn claim sub/role được ánh xạ sang header X-User-*"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "On kong:3.9 OSS, jwt leaves claims_to_verify empty by default (expired tokens pass unless you set claims_to_verify: [exp, nbf]), keeps uri_param_names: [\"jwt\"] (leaking tokens into URLs/logs unless set to []), has no hide_credentials option, and checks static jwt_secrets without auto-fetching JWKS, verifying aud, or mapping X-User-* headers (handle aud and X-User-* in post-function/custom plugin or an auth sidecar).|||Trên kong:3.9 OSS, plugin jwt để claims_to_verify mặc định trống (token hết hạn vẫn lọt trừ khi khai báo claims_to_verify: [exp, nbf]), giữ uri_param_names: [\"jwt\"] (rò token lên URL/log nếu không đặt []), không có hide_credentials, và chỉ kiểm jwt_secrets tĩnh chứ không tự kéo JWKS, không kiểm aud hay ánh xạ X-User-* (cần làm ở post-function/plugin tự viết hoặc dịch vụ ngoài)."
          },
          {
            "question": "LabFlow has public GET /api/rooms (no jwt) and protected GET /api/bookings/99 (jwt forwarding X-User-*). (1) Forged X-User-Role: admin on /api/rooms leaks admin notes; (2) stu-01's valid JWT reads stu-02's booking #99. What caused (1) and where should (2) be blocked?|||LabFlow có tuyến công khai GET /api/rooms (không jwt) và tuyến bảo vệ GET /api/bookings/99 (jwt đẩy X-User-*). (1) Header giả X-User-Role: admin vào /api/rooms lộ ghi chú quản trị; (2) JWT hợp lệ của stu-01 đọc được đơn #99 của stu-02. Nguyên nhân (1) và chặn (2) ở đâu?",
            "options": [
              "(1) stems from missing request-transformer on /api/rooms — fix by appending X-User-Role on protected routes so Express reads the last value; (2) is BOLA (Broken Object Level Authorization) blocked with 403 in the backend|||(1) do thiếu request-transformer ở /api/rooms — cần nối thêm (append) X-User-Role trên tuyến bảo vệ để Express đọc giá trị cuối; (2) là BOLA (lỗi phân quyền mức đối tượng) phải chặn 403 ở backend",
              "(1) happens because Kong does not strip client X-User-* headers on public routes without request-transformer; (2) should be blocked at Kong with 401 by checking booking ownership inside a jwt plugin rule|||(1) do Kong không xoá header X-User-* từ client trên tuyến công khai nếu thiếu request-transformer; (2) nên chặn ngay tại Kong bằng 401 khi đối chiếu chủ sở hữu đơn đặt phòng trong plugin jwt",
              "(1) happens because request-transformer ran only on /api/bookings/99; enabling jwt on /api/rooms stops forged headers from leaking, and (2) is a 403 BOLA check that belongs in the backend service|||(1) do chỉ gắn request-transformer ở /api/bookings/99; chỉ cần bật thêm plugin jwt lên /api/rooms là chặn được header giả, còn (2) là lỗi BOLA phải do backend kiểm chủ sở hữu và chặn bằng mã 403",
              "(1) happens because client X-User-* headers were not stripped on public routes (and must be replaced, not appended, on protected ones); (2) is BOLA (OWASP API1:2023) that the backend must reject with 403|||(1) do chưa xoá header X-User-* từ client trên tuyến công khai (và cần ghi đè thay vì nối thêm ở tuyến bảo vệ); (2) là lỗi BOLA (OWASP API1:2023) mà chính backend có CSDL phải chặn bằng mã 403"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Kong does not strip client-supplied X-User-* headers on public routes unless configured, so every route (public and protected) must strip untrusted identity headers and protected routes must replace—never append—them. Adding jwt to public /api/rooms breaks anonymous browsing instead of stripping headers. Meanwhile, stu-01 has a valid JWT (passing gateway 401 AuthN), so verifying booking #99's owner is BOLA (Broken Object Level Authorization, OWASP API1:2023) that only the backend with DB access can reject with 403.|||Kong không tự xoá header X-User-* từ client trên tuyến công khai, nên mọi tuyến (cả công khai lẫn bảo vệ) đều phải xoá sạch header danh tính từ client và tuyến bảo vệ phải ghi đè chứ không nối thêm. Bật jwt lên tuyến công khai /api/rooms sẽ chặn luôn khách vãng lai thay vì dọn header. Còn stu-01 có JWT hợp lệ (qua bước xác thực 401 ở cổng), nên kiểm chủ sở hữu đơn #99 là BOLA (lỗi phân quyền mức đối tượng, OWASP API1:2023) mà chỉ backend có CSDL mới chặn được bằng 403."
          },
          {
            "question": "Your gateway checks mobile opaque tokens via IdP POST /oauth/introspect (RFC 7662). For a recently revoked token, the IdP returns HTTP 200 OK with {\"active\": false}; later, the IdP exceeds its 250 ms timeout. How should the gateway handle both cases and Redis caching?|||Gateway kiểm token mờ (opaque token) của app di động qua POST /oauth/introspect (RFC 7662) ở IdP. Với token vừa thu hồi, IdP trả HTTP 200 OK kèm {\"active\": false}; sau đó IdP quá hạn 250 ms. Gateway phải xử lý hai ca này và cache Redis ra sao?",
            "options": [
              "Verify body.active === true (401 if false) and return 503 on timeout, but store introspect:<raw_token> in Redis with a fixed 15-minute TTL before swapping to a Phantom JWT (short-lived internal JWT)|||Kiểm body.active === true (401 nếu false) và trả 503 khi timeout, nhưng lưu khoá introspect:<raw_token> trong Redis với TTL cố định 15 phút rồi đổi sang Phantom JWT (JWT nội bộ sống ngắn)",
              "Check body.active === true plus iss/aud/scope (401 if false), fail closed with 503 on timeout, cache under SHA-256(token) with TTL = min(policy_ttl, exp - now), and swap to a Phantom JWT|||Kiểm body.active === true kèm iss/aud/scope (401 nếu false), đóng cửa 503 khi timeout, cache dưới khoá SHA-256(token) với TTL = min(policy_ttl, exp - now) và đổi sang Phantom JWT nội bộ",
              "Accept HTTP 200 OK as valid unless the IdP returns 401, cache under SHA-256(token) with TTL = min(policy_ttl, exp - now), swap to a Phantom JWT, and fall back to cached or guest access on timeout|||Coi HTTP 200 OK là hợp lệ trừ khi IdP trả 401, cache dưới khoá SHA-256(token) với TTL = min(policy_ttl, exp - now), đổi sang Phantom JWT và tạm mở dự phòng khi IdP quá hạn 250 ms",
              "Reject active: false with 401 and cache under SHA-256(token) before issuing a Phantom JWT, but return 503 when an active token lacks a required scope and reuse expired cache entries during IdP timeouts|||Chặn active: false bằng 401 và cache dưới khoá SHA-256(token) trước khi cấp Phantom JWT, nhưng trả 503 khi token còn active thiếu scope bắt buộc và dùng tạm cache đã quá exp lúc IdP timeout"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Under RFC 7662, an authenticated gateway gets HTTP 200 OK even for revoked tokens—only body.active === true confirms validity (plus iss/aud and scope, with missing scope returning 403 insufficient_scope, not 503). Redis keys must hash the token with SHA-256 (never raw tokens) with TTL capped by min(policy_ttl, exp - now) (never fixed 15 min or served past exp), the gateway swaps to a short-lived internal Phantom JWT, and IdP timeouts must fail closed with 503.|||Theo RFC 7662, khi gateway xác thực hợp lệ với IdP, IdP vẫn trả HTTP 200 OK cho cả token đã thu hồi — chỉ body.active === true mới xác nhận token còn sống (kèm iss/aud và scope, thiếu scope trả 403 insufficient_scope chứ không phải 503). Khoá Redis phải băm SHA-256(token) (không dùng token gốc) với TTL = min(policy_ttl, exp - now) (không cố định 15 phút hay dùng quá exp), gateway đổi sang Phantom JWT nội bộ sống ngắn và đóng cửa fail-closed 503 khi IdP timeout."
          },
          {
            "question": "Building a Token Handler BFF with kong:3.9 OSS (DB-less) to keep OAuth2 tokens out of React's localStorage, a teammate adds - name: openid-connect to kong.yml and skips binding the OAuth state to a browser cookie on /auth/callback. What goes wrong?|||Khi dựng Token Handler BFF cùng kong:3.9 OSS (DB-less) để không lưu token OAuth2 trong localStorage của React, đồng đội thêm - name: openid-connect vào kong.yml và bỏ qua việc gắn tham số state với cookie trình duyệt ở /auth/callback. Chuyện gì hỏng?",
            "options": [
              "kong:3.9 OSS rejects Enterprise-only openid-connect (use oauth2-proxy/BFF; OSS oauth2 needs PostgreSQL), and omitting state-cookie binding + Redis GETDEL (atomic read-and-delete) opens Login CSRF|||kong:3.9 OSS báo lỗi openid-connect vì là bản Enterprise (cần ghép oauth2-proxy/BFF; oauth2 OSS đòi PostgreSQL), còn thiếu gắn state vào cookie + GETDEL (đọc-xoá nguyên tử ở Redis) mở Login CSRF",
              "Swapping openid-connect for OSS - name: oauth2 works in kong:3.9 DB-less as an OIDC client, while binding state to a temporary HttpOnly; SameSite=Lax cookie + Redis GETDEL stops Login CSRF|||Đổi openid-connect sang - name: oauth2 bản OSS sẽ chạy được ở chế độ DB-less như OIDC client, còn gắn state vào cookie tạm HttpOnly; SameSite=Lax cùng lệnh GETDEL ở Redis giúp chặn Login CSRF",
              "kong:3.9 OSS lacks openid-connect so you pair Kong with oauth2-proxy or a BFF; however, enabling PKCE S256 already stops Login CSRF on /auth/callback, making state-cookie binding and GETDEL optional|||kong:3.9 OSS không có openid-connect nên phải ghép oauth2-proxy hoặc BFF; tuy nhiên bật PKCE S256 đã chặn được Login CSRF ở /auth/callback, nên gắn state vào cookie và dùng GETDEL là không bắt buộc",
              "kong:3.9 OSS lacks openid-connect so you pair Kong with oauth2-proxy; once the BFF sets an HttpOnly; SameSite=Lax session cookie, /auth/callback needs state-cookie binding but concurrent refresh needs no lock|||kong:3.9 OSS không có openid-connect nên phải ghép oauth2-proxy; khi BFF dùng cookie phiên HttpOnly; SameSite=Lax thì /auth/callback cần gắn state vào cookie, nhưng refresh đồng thời không cần khoá"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Openid-connect is a paid Kong Enterprise plugin (unavailable in kong:3.9 OSS), and OSS oauth2 requires PostgreSQL and acts as an Authorization Server rather than an OIDC client—OSS teams pair Kong with oauth2-proxy or a dedicated BFF. Meanwhile, PKCE S256 stops authorization-code interception, whereas binding state to a temporary HttpOnly; SameSite=Lax cookie and consuming it once via Redis GETDEL (atomic read-and-delete) stops Login CSRF; and rotating refresh tokens still need a per-session lock against concurrent requests.|||Openid-connect là plugin trả phí Enterprise (không có trong kong:3.9 OSS), còn oauth2 OSS đòi PostgreSQL và đóng vai Authorization Server chứ không phải OIDC client — các đội OSS ghép Kong với oauth2-proxy hoặc BFF riêng. Song song đó, PKCE S256 chống trộm authorization code, còn gắn state vào cookie tạm HttpOnly; SameSite=Lax rồi đọc-xoá nguyên tử bằng lệnh GETDEL ở Redis mới chặn được Login CSRF; và xoay refresh token vẫn cần khoá theo phiên chống request đồng thời."
          },
          {
            "question": "Route POST /api/admin/lockdown first runs with ONLY acl (deny: [\"student-app\"]) and no auth plugin. Later, you add key-auth while keeping deny: [\"student-app\"], and another team adds a new ACL group lab-iot for sensors. What happens?|||Tuyến POST /api/admin/lockdown ban đầu chỉ gắn acl (deny: [\"student-app\"]) mà chưa có plugin xác thực. Sau đó bạn thêm key-auth nhưng vẫn giữ deny: [\"student-app\"], rồi nhóm khác tạo thêm nhóm ACL mới lab-iot cho cảm biến. Chuyện gì xảy ra?",
            "options": [
              "Without auth, acl lets requests through because student-app is absent; to block lab-iot after adding key-auth, set both allow: [\"internal-ops\"] and deny: [\"student-app\"] in the same acl block|||Thiếu xác thực thì acl cho qua vì không có nhóm student-app; để chặn lab-iot sau khi thêm key-auth, đặt đồng thời allow: [\"internal-ops\"] và deny: [\"student-app\"] trong cùng khối acl",
              "Without auth, acl returns 401; switching to allow: [\"internal-ops\"] blocks lab-iot, and mapping consumers[].acls[].group is identical to consumer_groups so backends can skip role/BOLA checks|||Thiếu xác thực thì acl trả 401; đổi sang allow: [\"internal-ops\"] sẽ chặn lab-iot, và khai báo consumers[].acls[].group giống hệt consumer_groups nên backend có thể bỏ kiểm vai trò và BOLA",
              "Without auth, acl returns 401 Unauthorized; with key-auth + deny: [\"student-app\"], lab-iot slips through — use an allow whitelist on sensitive routes and keep backend role/BOLA checks|||Thiếu xác thực thì acl trả 401 Unauthorized; khi thêm key-auth mà giữ deny: [\"student-app\"], nhóm mới lab-iot vẫn lọt qua — hãy dùng danh sách trắng allow và giữ kiểm vai trò/BOLA ở backend",
              "Without auth, acl returns 403 Forbidden (and 401 when a Consumer is in a denied group); once key-auth is added, new groups like lab-iot stay blocked unless explicitly excluded from deny|||Thiếu xác thực thì acl trả 403 Forbidden (còn Consumer thuộc nhóm bị cấm trả 401); khi đã thêm key-auth, nhóm mới như lab-iot mặc định bị chặn cho đến khi được mở ngoại lệ ngoài danh sách deny"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Kong's acl plugin requires an authenticated Consumer from key-auth/jwt first—without one it rejects calls with 401 Unauthorized (not 200 as or 403). Once key-auth is added, a blacklist (deny: [\"student-app\"]) implicitly permits every newly created ACL group like lab-iot—sensitive routes must use an explicit allow whitelist (allow: [\"internal-ops\"], mutually exclusive with deny), consumers[].acls[].group is distinct from consumer_groups, and gateway ACLs never replace backend role/BOLA checks.|||Plugin acl của Kong đòi có Consumer đã xác thực từ key-auth/jwt trước — thiếu xác thực thì trả 401 Unauthorized (không phải 200 hay 403). Khi đã có key-auth, danh sách đen (deny: [\"student-app\"]) mặc định cho qua mọi nhóm ACL tạo mới như lab-iot — tuyến nhạy cảm phải dùng danh sách trắng allow (allow: [\"internal-ops\"], loại trừ nhau với deny), trường consumers[].acls[].group khác thực thể consumer_groups và ACL ở gateway không thay thế kiểm vai trò/BOLA ở backend."
          },
          {
            "question": "Kong sits behind Cloudflare (103.21.244.0/22) and Load Balancer 10.0.1.5. Attacker 198.51.100.77 injects X-Forwarded-For: 10.80.0.5 (allowed VPN IP), so Kong receives peer 10.0.1.5 with X-Forwarded-For: 10.80.0.5, 198.51.100.77, 103.21.244.5. An engineer sets KONG_TRUSTED_IPS=0.0.0.0/0,::/0 (recursive on). What happens and how do you fix it?|||Kong đứng sau Cloudflare (103.21.244.0/22) và Load Balancer 10.0.1.5. Kẻ tấn công ở 198.51.100.77 chèn giả X-Forwarded-For: 10.80.0.5 (IP VPN được phép), nên Kong nhận peer 10.0.1.5 và X-Forwarded-For: 10.80.0.5, 198.51.100.77, 103.21.244.5. Kỹ sư đặt KONG_TRUSTED_IPS=0.0.0.0/0,::/0 (recursive on). Hậu quả và cách sửa?",
            "options": [
              "0.0.0.0/0 lets Kong peel X-Forwarded-For to spoofed 10.80.0.5 (bypass); fix by setting KONG_TRUSTED_IPS=10.0.1.5/32 with KONG_REAL_IP_HEADER=X-Forwarded-For and KONG_REAL_IP_RECURSIVE=on to extract 198.51.100.77|||0.0.0.0/0 khiến Kong bóc X-Forwarded-For tới tận 10.80.0.5 bịa đặt (vượt rào); sửa bằng KONG_TRUSTED_IPS=10.0.1.5/32 kèm KONG_REAL_IP_HEADER=X-Forwarded-For và KONG_REAL_IP_RECURSIVE=on để rút ra 198.51.100.77",
              "0.0.0.0/0 lets Kong peel X-Forwarded-For to spoofed 10.80.0.5 (bypass); set KONG_TRUSTED_IPS=10.0.1.5/32,103.21.244.0/22 with KONG_REAL_IP_HEADER=X-Forwarded-For and KONG_REAL_IP_RECURSIVE=on to stop at 198.51.100.77|||0.0.0.0/0 khiến Kong bóc X-Forwarded-For tới 10.80.0.5 bịa đặt (vượt rào); đặt KONG_TRUSTED_IPS=10.0.1.5/32,103.21.244.0/22 kèm KONG_REAL_IP_HEADER=X-Forwarded-For và KONG_REAL_IP_RECURSIVE=on để dừng ở 198.51.100.77",
              "0.0.0.0/0 lets Kong peel X-Forwarded-For to spoofed 10.80.0.5 (bypass); set KONG_TRUSTED_IPS=10.0.1.5/32,103.21.244.0/22 with KONG_REAL_IP_HEADER=X-Forwarded-For and KONG_REAL_IP_RECURSIVE=off to stop at 198.51.100.77|||0.0.0.0/0 khiến Kong bóc X-Forwarded-For tới 10.80.0.5 bịa đặt (vượt rào); đặt KONG_TRUSTED_IPS=10.0.1.5/32,103.21.244.0/22 kèm KONG_REAL_IP_HEADER=X-Forwarded-For và KONG_REAL_IP_RECURSIVE=off để dừng ở 198.51.100.77",
              "0.0.0.0/0 lets spoofed 10.80.0.5 bypass ip-restriction; fix with KONG_TRUSTED_IPS=10.0.1.5/32,103.21.244.0/22 plus recursive=on, then apply ip-restriction to isolate individual users on 4G/CGNAT (carrier-grade NAT sharing one public IP)|||0.0.0.0/0 để 10.80.0.5 vượt rào; sửa bằng KONG_TRUSTED_IPS=10.0.1.5/32,103.21.244.0/22 kèm recursive=on, rồi gắn ip-restriction để cô lập từng người dùng qua 4G/CGNAT (NAT nhà mạng dùng chung một IP công khai)"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Cloudflare appends the client IP (198.51.100.77) and the Load Balancer appends Cloudflare's hop IP (103.21.244.5), producing X-Forwarded-For: 10.80.0.5, 198.51.100.77, 103.21.244.5. With KONG_TRUSTED_IPS=0.0.0.0/0,::/0 and recursive=on, Kong trusts every hop and peels right-to-left all the way to spoofed 10.80.0.5 (bypassing ip-restriction). Listing BOTH the Load Balancer (10.0.1.5/32) and Cloudflare's CIDR (103.21.244.0/22) in KONG_TRUSTED_IPS with KONG_REAL_IP_HEADER=X-Forwarded-For and KONG_REAL_IP_RECURSIVE=on peels 10.0.1.5 and 103.21.244.5, then stops at untrusted 198.51.100.77 (returning 403). Listing only 10.0.1.5/32 or setting KONG_REAL_IP_RECURSIVE=off makes Kong stop at Cloudflare's IP 103.21.244.5 instead of 198.51.100.77; 4G/CGNAT shares one public IP across many users so ip-restriction cannot isolate individuals.|||Cloudflare nối IP client (198.51.100.77) còn Load Balancer nối IP chặng Cloudflare (103.21.244.5), tạo chuỗi X-Forwarded-For: 10.80.0.5, 198.51.100.77, 103.21.244.5. Khi đặt KONG_TRUSTED_IPS=0.0.0.0/0,::/0 kèm recursive=on, Kong tin mọi chặng và bóc từ phải sang trái tới tận 10.80.0.5 bịa đặt (vượt rào ip-restriction). Khai báo ĐỦ cả Load Balancer (10.0.1.5/32) lẫn dải Cloudflare (103.21.244.0/22) trong KONG_TRUSTED_IPS kèm KONG_REAL_IP_HEADER=X-Forwarded-For và KONG_REAL_IP_RECURSIVE=on giúp Kong bóc 10.0.1.5 rồi 103.21.244.5 và dừng đúng ở 198.51.100.77 không tin cậy (trả 403). Chỉ liệt kê 10.0.1.5/32 hoặc đặt KONG_REAL_IP_RECURSIVE=off đều làm Kong dừng ở IP Cloudflare 103.21.244.5 thay vì 198.51.100.77; còn 4G/CGNAT dùng chung một IP công khai cho rất nhiều người nên ip-restriction không cô lập được từng cá nhân."
          },
          {
            "question": "In Lab 2, bookings-service sits on a Docker internal: true network (no host ports:) with kong:3.9 OSS mTLS using an internal CA. However, Kong's Service sets client_certificate without tls_verify: true/ca_certificates, and the backend checks only req.socket.authorized === true (no CN check). What risks remain?|||Ở Lab 2, bookings-service nằm trong mạng Docker internal: true (không mở ports:) với mTLS từ kong:3.9 OSS dùng CA nội bộ. Nhưng Service của Kong gắn client_certificate mà quên tls_verify: true/ca_certificates, còn backend chỉ kiểm req.socket.authorized === true (không kiểm CN). Rủi ro nào còn sót?",
            "options": [
              "Missing tls_verify skips upstream server checks, whereas authorized === true already blocks sibling containers on the same CA; moreover, Kong-to-upstream mTLS requires Enterprise's mtls-auth plugin|||Thiếu tls_verify bỏ qua xác minh upstream, còn authorized === true đã đủ chặn container hàng xóm dùng cùng CA; ngoài ra mTLS từ Kong xuống upstream đòi plugin mtls-auth của bản Enterprise",
              "Setting url: https://bookings-service:8443 enables tls_verify against the internal CA by default, so you only need an upstream CN allowlist; upstream mTLS is free in OSS while inbound mtls-auth is paid|||Khai báo url: https://bookings-service:8443 đã tự bật tls_verify với CA nội bộ, nên chỉ cần thêm danh sách trắng CN ở upstream; mTLS xuống upstream miễn phí ở OSS còn mtls-auth đầu vào trả phí",
              "Missing tls_verify skips upstream verification and authorized === true allows sibling lateral movement — add a CN allowlist, though reusing one internal CA across dev and prod simplifies cert rotation safely|||Thiếu tls_verify bỏ qua xác minh upstream và authorized === true hở dịch chuyển ngang — cần kiểm CN gateway, còn dùng chung một CA nội bộ cho dev và prod giúp xoay chứng chỉ gọn mà không tăng rủi ro",
              "Missing tls_verify skips upstream checks and authorized === true allows sibling lateral movement — allowlist gateway CN, split dev/prod CAs; upstream mTLS is free in OSS, inbound mtls-auth is paid|||Thiếu tls_verify bỏ qua xác minh upstream, còn authorized === true hở dịch chuyển ngang — cần kiểm CN gateway, tách CA dev/prod; mTLS xuống upstream miễn phí ở OSS, mtls-auth đầu vào trả phí"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Omitting tls_verify: true and ca_certificates means Kong presents its client cert without verifying the upstream server's cert (enabling backend impersonation — url: https:// alone does not enable internal-CA verification as B claims). Meanwhile, checking only req.socket.authorized === true allows any compromised sibling container signed by the same internal CA (e.g. CN=billing-worker) to call bookings-service directly—each upstream must allowlist CN=labflow-gateway and environments must use separate dev/staging/prod CAs (reusing one CA across dev and prod as lets a leaked dev CA sign prod certs). Also keep the kong:3.9 OSS boundary clear: Kong-to-upstream mTLS is built into OSS for free, whereas inbound Client-to-Kong mtls-auth is paid Enterprise.|||Thiếu tls_verify: true và ca_certificates khiến Kong nộp chứng chỉ của mình mà không xác minh chứng chỉ máy chủ upstream (hở giả mạo backend — riêng url: https:// không tự bật xác minh CA nội bộ nêu). Song song đó, chỉ kiểm req.socket.authorized === true cho phép mọi container hàng xóm bị chiếm quyền có chứng chỉ cùng CA nội bộ (vd CN=billing-worker) gọi thẳng bookings-service — mỗi upstream phải lập danh sách trắng CN=labflow-gateway và tách riêng CA giữa dev/staging/prod (dùng chung một CA khiến lộ CA dev là ký giả được chứng chỉ prod). Đồng thời nhớ ranh giới kong:3.9 OSS: mTLS Kong → Upstream miễn phí trong OSS, còn plugin mtls-auth đầu vào Client → Kong thuộc bản trả phí Enterprise."
          }
        ]
      },
    },
  ],
};
