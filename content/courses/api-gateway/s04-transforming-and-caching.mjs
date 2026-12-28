/**
 * api-gateway — Chapter 4 — Transforming and caching / Chương 4 — Biến đổi và cache ở tầng gateway
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-api-gateway/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:52. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 4 — Transforming and caching|||Chương 4 — Biến đổi và cache ở tầng gateway",
  description: "Sửa request/response và trả lời nhanh mà không chạm service.",
  lessons: [
    {
      title: "4.1 — Request and response transformation|||4.1 — Biến đổi request và response",
      slug: "api-gateway-4-1-bien-doi",
      type: "LESSON",
      isFreePreview: true,
      description: "Thêm, bỏ, thay thế, đổi tên header và trường JSON ở API Gateway (Kong 3.9 OSS), tránh bẫy add vs replace và Content-Length, và nhận biết ranh giới khi nào KHÔNG nên biến đổi ở cổng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.1 · Transforming and Caching at the Gateway</span>
<h2>Request and response transformation at the gateway: adding/stripping headers, renaming fields, and knowing where to stop</h2>
<p class="lead">In Chapters 1–3, your gateway routed traffic, verified identities, and blocked floods. Now Chapter 4 asks what happens to the <em>contents</em> of HTTP messages as they pass through the front door. Sometimes your backend leaks internal headers like <code>X-Powered-By: Express</code>, or an old mobile client still sends <code>roomId</code> while your upgraded Spring Boot service expects <code>room_id</code>. This lesson teaches you how to safely <strong>add, strip, replace, and rename headers</strong>, how to run <strong>temporary query/JSON field bridges</strong> with Kong 3.9 OSS (<code>request-transformer</code> and <code>response-transformer</code>), why <code>add</code> vs. <code>replace</code> and stale <code>Content-Length</code> cause real outages, and — most critically for architecture and interviews — <strong>when you must NOT transform traffic at the gateway</strong>.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nginx/learn?lessonSlug=nginx-3-2-header-len-upstream">Nginx 3.2 (What Nginx sends upstream by default)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Web Security 5.4 (Security header checklist)</a>, and <a href="/courses/api-design/learn?lessonSlug=api-4-4-app-di-dong">API Design 4.4 (Mobile and desktop clients that refuse to update)</a>: you already know how Nginx rewrites default upstream headers (like <code>Host</code> and <code>Connection</code>), what each browser security header (<code>X-Content-Type-Options</code>, <code>X-Frame-Options</code>, <code>Strict-Transport-Security</code>) defends against, and why legacy mobile apps take weeks to upgrade. This lesson does not repeat Nginx directives or browser header theory — instead, it focuses on <strong>API Gateway transformation pipelines, Kong 3.9 OSS plugin mechanics, JSON body buffering costs, and the architectural boundary between &quot;dumb pipe&quot; gateway rules and backend business logic</strong>.</p></div>

<h3>1. What gateway transformation is — reception stamps the envelope, never rewrites the contract</h3>
<p>Return to our multi-company office building analogy. The API Gateway is the <strong>lobby reception desk and mailroom</strong> sitting in front of Floor 4 (<code>rooms-service</code> in Node.js) and Floor 5 (<code>booking-service</code> in Spring Boot). When a visitor hands over a folder (an HTTP request) or picks up a reply (an HTTP response), reception can legitimately perform quick, lightweight adjustments right at the counter:</p>
<ul>
  <li><strong>Rip off fake stickers (<code>remove</code>):</strong> If a visitor taped a handwritten &quot;VIP Chairman&quot; badge onto their own folder (<code>X-Internal-Role: superadmin</code>), reception strips it before the envelope goes upstairs.</li>
  <li><strong>Stamp official context (<code>remove</code> + <code>add</code> / <code>correlation-id</code>):</strong> Reception stamps static building metadata (<code>X-Gateway-Env</code>) with a transformer and issues a unique tracking ticket (<code>X-Request-Id</code>) with Kong&#39;s <code>correlation-id</code> plugin so every floor can trace the same visit.</li>
  <li><strong>Relabel an old department code (<code>rename</code>):</strong> An old customer still writes &quot;Old Lab Desk&quot; (<code>X-Legacy-Client</code> or <code>roomId</code>); reception rewrites the label to the new room code (<code>X-Client-App</code> or <code>room_id</code>) during a short transition period.</li>
  <li><strong>Black out internal notes on the way out (response <code>remove</code>):</strong> Before handing a reply folder to the visitor, reception hides the internal server model (<code>X-Powered-By</code>, <code>Server</code>) and internal accounting cost notes (<code>internal_cost_vnd</code>) that never belonged on the public receipt.</li>
</ul>
<p>Notice what reception does <strong>NOT</strong> do: reception never opens a 500-page financial ledger to recalculate student tuition discounts, query the warehouse database, or re-format a huge report page by page. If the lobby desk starts doing accounting work, the line backs up onto the street and nobody can enter the building.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Route &amp; Auth</span><span class="lz-d">Gateway matches the route (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1</a>), verifies API key/JWT (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a>), and enforces size/rate limits (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Lesson 3.4</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Request Transform</span><span class="lz-d">Strip spoofed headers, rename legacy headers/query/flat JSON keys, inject static context (<code>X-Gateway-Env</code>; dynamic UUID <code>X-Request-Id</code> uses the <code>correlation-id</code> plugin), and recalculate <code>Content-Length</code> if the body changed.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Upstream Service</span><span class="lz-d">Node.js or Spring Boot receives clean, standardized inputs and runs real business logic against PostgreSQL/Redis.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Response Transform</span><span class="lz-d">Strip technology fingerprints (<code>X-Powered-By</code>, <code>Server</code>) and accidental internal fields, add baseline security headers, and preserve upstream <code>Cache-Control</code> / <code>Set-Cookie</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Deliver to Client</span><span class="lz-d">Return a clean, properly framed HTTP response with accurate <code>Content-Length</code> (or streamed untouched if no body mutation was needed).</span></div>
</div>

<h3>2. Adding, stripping, replacing, and renaming headers: 5 operations and the deadly <code>add</code> vs. <code>replace</code> trap</h3>
<p>Header transformation is the <strong>safest, cheapest, and most common</strong> transformation at an API Gateway because HTTP headers are small (typically a few kilobytes) and can be modified in memory <em>without buffering the request or response body</em>. In Kong 3.9 OSS (<code>request-transformer</code> and <code>response-transformer</code>), header edits fall into five distinct operations — and confusing two of them opens an immediate security hole:</p>

<table>
  <thead>
    <tr><th>Operation</th><th>Exact behavior</th><th>Safe everyday use</th><th>Danger if misused</th></tr>
  </thead>
  <tbody>
    <tr><td><code>remove</code></td><td>Deletes the header completely if present (no-op if absent).</td><td>Strip client-spoofed <code>X-Internal-Role</code>, <code>X-Debug-Bypass</code>; strip upstream <code>X-Powered-By</code>, <code>Server</code>.</td><td>Accidentally stripping <code>Authorization</code>, <code>Set-Cookie</code>, or <code>Cache-Control</code> breaks login or caching.</td></tr>
    <tr><td><code>rename</code></td><td>Copies value to a new header name and deletes the old name (only if the old header exists).</td><td>Map legacy <code>X-Legacy-Client</code> to <code>X-Client-App</code> during migration.</td><td>Renaming a header into an existing trusted header name without sanitizing first.</td></tr>
    <tr><td><code>replace</code></td><td>Overwrites the value <strong>only if the header already exists</strong> in Kong&#39;s <code>request-transformer</code> (in custom code, always wipe-and-set).</td><td>Normalize a header already present, or pair with <code>remove</code> + <code>add</code> to force an exact value.</td><td>In Kong, <code>replace</code> alone does <em>nothing</em> if the header was absent — so pair <code>remove</code> + <code>add</code> (or verify behavior) when forcing a trusted header!</td></tr>
    <tr><td><code>add</code></td><td>Sets the header to a <strong>static value only if it does NOT already exist</strong>.</td><td>Add baseline <code>X-Content-Type-Options: nosniff</code> or a static tag like <code>X-Gateway-Env: labflow-gw-prod</code> when absent.</td><td><strong>Critical trap:</strong> using <code>add</code> for a security/tier header lets an attacker pre-send <code>X-Tenant-Tier: enterprise</code> and win!</td></tr>
    <tr><td><code>append</code></td><td>Adds another value even if the header already exists (creating a comma-separated list or multiple header lines).</td><td>Append proxy hops to <code>Via</code> or trace metadata.</td><td>Appending to single-value headers like <code>X-User-Role</code> causes header-smuggling bugs (covered in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a>).</td></tr>
  </tbody>
</table>

<p><strong>Two Kong 3.9 OSS rules you must know before writing your first config:</strong></p>
<ul>
  <li><strong><code>request-transformer</code> does NOT generate UUIDs — use <code>correlation-id</code> for <code>X-Request-Id</code>:</strong> In <code>kong:3.9</code> OSS, <code>add.headers</code> only inserts fixed static strings. To generate a unique UUID per request (or preserve an incoming one from your CDN) for <code>X-Request-Id</code>, enable Kong&#39;s built-in OSS <strong><code>correlation-id</code></strong> plugin instead — we cover it in full in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Lesson 5.3 (Distributed tracing)</a>.</li>
  <li><strong>Plugin execution order is decided by numeric <code>priority</code>, not YAML order:</strong> Kong runs plugins in descending priority during the request phase. Authentication plugins (<code>jwt</code> ≈ 1450, <code>key-auth</code> ≈ 1250) execute first, followed by <code>request-size-limiting</code> (≈ 951), and only then <code>request-transformer</code> (≈ 801). That priority order is <em>why</em> <code>request-size-limiting</code> genuinely runs <strong>before</strong> <code>request-transformer</code> (rejecting oversized bodies before JSON parsing), and why verified <code>X-Consumer-*</code> / <code>X-Authenticated-*</code> headers injected by Kong&#39;s auth plugins survive untouched as long as you do not list them in <code>remove.headers</code>.</li>
</ul>

<h4>Four practical header rules every gateway engineer checks</h4>
<ol>
  <li><strong>Always sanitize inbound trust headers first:</strong> As you saw with JWT claims in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a>, treat every incoming client header as untrusted input. If your gateway sets <code>X-Tenant-Tier</code> or <code>X-Gateway-Verified</code>, you must <strong>remove any client-supplied copy first</strong> and then set the gateway&#39;s authoritative value — never rely on <code>add</code> alone.</li>
  <li><strong>Strip backend fingerprints once at the edge:</strong> Express sends <code>X-Powered-By: Express</code> by default unless disabled (<code>app.disable(&#39;x-powered-by&#39;)</code>), and Tomcat/Spring or internal proxies may emit <code>Server</code> or debug headers like <code>X-Db-Shard</code>. Removing them globally at the gateway gives you a uniform safety net across Node.js, Spring Boot, and third-party containers.</li>
  <li><strong>Never blindly overwrite <code>Cache-Control</code>, <code>Vary</code>, or <code>Set-Cookie</code>:</strong> Adding <code>X-Content-Type-Options: nosniff</code> or <code>X-Frame-Options: DENY</code> globally with <code>add</code> is safe because individual routes can still override them. By contrast, slapping a blanket <code>replace: Cache-Control: public, max-age=300</code> on the gateway can turn a private user profile (<code>private, no-store</code>) into a publicly cached leak! (We will dive deep into gateway caching and <code>Vary</code> in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Lesson 4.2</a>.)</li>
  <li><strong>Respect hop-by-hop headers (RFC 9110):</strong> Headers like <code>Connection</code>, <code>Keep-Alive</code>, <code>Transfer-Encoding</code>, <code>TE</code>, <code>Trailer</code>, <code>Proxy-Authorization</code>, and <code>Upgrade</code> apply only to a single network hop (client ↔ gateway), NOT end-to-end (client ↔ backend). A proper gateway (including Kong/Nginx) strips hop-by-hop headers before forwarding so upstream HTTP framing stays intact.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>add</code> instead of <code>remove</code> + <code>add</code> (force-overwrite) for trusted headers.</strong> In Kong&#39;s <code>request-transformer</code> plugin, <code>config.add.headers</code> has a very specific rule: <em>&quot;only add the header if it is not already present.&quot;</em> Suppose a student configures <code>add.headers: [&quot;X-Tenant-Tier:free&quot;]</code> thinking every request will be tagged <code>free</code>. An attacker simply sends <code>X-Tenant-Tier: enterprise</code> in their <code>curl</code> command — Kong sees the header already exists, skips <code>add</code>, and forwards <code>enterprise</code> straight to the backend! Demo 1 Phase 2 reproduces this exact bypass live. Fix: always list trusted headers in <code>remove.headers</code> first (or overwrite unconditionally in middleware) before adding the gateway&#39;s value.</p></div>

<div class="note-ct"><strong>Hypothetical &quot;what if&quot; on a real stack like cuongthai.com:</strong> Imagine a production stack like <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose with Next.js + Express on one VPS). What if someone adds a blanket header rule at the nginx/gateway layer that accidentally strips or overwrites <code>Cache-Control</code> to <code>public, max-age=300</code>? Neither Next.js nor Express would throw an error, yet Cloudflare sitting in front could start caching a private user response! Whenever you add a header transformation rule on a gateway or proxy, always verify both a public route AND a private route (<code>private, no-store</code>) with <code>curl -I</code> afterward. (For more on what proxies should and should not cache, see <a href="/courses/nginx/learn?lessonSlug=nginx-5-2-cai-gi-duoc-cache">Nginx 5.2</a>.)</div>

<h4>Path and method rewrites: <code>replace.uri</code> &amp; <code>http_method</code> vs. <code>strip_path</code></h4>
<p>Another very common request-transformation need — and a classic interview question — is rewriting the upstream URL path or HTTP method. You already saw <strong><code>strip_path: true</code></strong> in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1</a>: when a route matches prefix <code>/api/v1</code> with <code>strip_path: true</code>, Kong automatically turns <code>/api/v1/bookings</code> into <code>/bookings</code> at zero plugin overhead. Reach for <code>request-transformer</code>&#39;s <strong><code>replace.uri</code></strong> only when prefix stripping is not enough (for example, keeping <code>strip_path: false</code> on an exact route <code>/api/v1/bookings</code> while forwarding to <code>/bookings</code> or <code>/internal/v2/reservations</code>), and use <strong><code>http_method</code></strong> sparingly when a legacy client sends the wrong verb (e.g., turning <code>POST</code> into <code>PUT</code> — and ONLY attach it to a route already locked to <code>methods: [&quot;POST&quot;]</code>, otherwise every <code>GET</code> hitting that route would also be forced into <code>PUT</code>). <em>(Example snippet below — not executed on the authoring machine:)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># Rewrite POST /api/v1/bookings -&gt; PUT /bookings on a route with strip_path: false and methods: [&quot;POST&quot;]</span>
<span class="tok-comment"># (Note: for simple prefix removal /api/v1/* -&gt; /*, prefer route strip_path: true from Lesson 1.1)</span>
- name: request-transformer
  config:
    http_method: PUT         <span class="tok-comment"># only attach on a route locked to methods: [&quot;POST&quot;] (otherwise GET becomes PUT too)</span>
    replace:
      uri: &quot;/bookings&quot;       <span class="tok-comment"># rewrites /api/v1/bookings to /bookings before calling upstream</span></code></pre>

<h3>3. Renaming query parameters and JSON fields: temporary compatibility bridges and the <code>Content-Length</code> trap</h3>
<p>Now imagine a realistic team-project / internship scenario on <strong>LabFlow</strong>. Your team upgrades <code>booking-service</code> (Spring Boot) to clean <code>snake_case</code> fields: query parameter <code>lab_code</code> and JSON body <code>room_id</code> + <code>slot_start</code>. Unfortunately, an older mobile app build already installed on 200 students&#39; phones still calls <code>POST /api/v1/bookings?labCode=AI-01</code> with camelCase JSON <code>{&quot;roomId&quot;:&quot;LAB-A1&quot;,&quot;slotStart&quot;:&quot;2026-12-28T09:00:00Z&quot;}</code>. Meanwhile, a junior teammate accidentally serialized two internal fields — <code>internal_cost_vnd</code> and <code>db_node</code> — into the booking JSON response (a textbook <strong>OWASP API3:2023 – Broken Object Property Level Authorization</strong> risk — formerly called <em>Excessive Data Exposure</em> in the 2019 edition, now merged with Mass Assignment).</p>
<p>Instead of rolling back the entire Spring Boot release or breaking every student&#39;s phone overnight, you can place a <strong>short-lived compatibility transformation</strong> at the gateway:</p>
<ul>
  <li><strong>On the request:</strong> rename query <code>labCode</code> → <code>lab_code</code>, rename top-level JSON keys <code>roomId</code> → <code>room_id</code> and <code>slotStart</code> → <code>slot_start</code>, and inject <code>source_channel: &quot;legacy-mobile-bridge&quot;</code> so logs show how many old apps still use the bridge.</li>
  <li><strong>On the response:</strong> remove <code>internal_cost_vnd</code> and <code>db_node</code> immediately as an emergency shield while the Spring Boot team patches their DTO (Data Transfer Object — đối tượng truyền dữ liệu), and attach a deprecation header (<code>X-Deprecation-Warning</code>) pointing to a hard sunset date (we will cover full API versioning and sunset schedules in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">Lesson 6.1</a>).</li>
</ul>

<h4>What happens under the hood when a gateway mutates a JSON body</h4>
<p>Header edits touch a few hundred bytes and let the body stream straight through. <strong>Body edits are fundamentally heavier</strong> because the gateway must execute a 5-layer pipeline in RAM for every single request or response:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Disable/Undo Compression</span><span class="lz-v">If the upstream sends <code>Content-Encoding: gzip</code> or <code>br</code>, the gateway cannot parse compressed binary bytes as JSON! Either send <code>Accept-Encoding: identity</code> upstream (disabling upstream compression for that route) or decompress in CPU before parsing. (See <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Lesson 4.3</a> for gateway compression.)</span></div>
  <div class="lz-layer"><span class="lz-k">2. Buffer Entire Body</span><span class="lz-v">Wait until the <em>very last byte</em> arrives and hold the entire payload in gateway RAM. Streaming (like Server-Sent Events or chunked AI chat) stops completely!</span></div>
  <div class="lz-layer"><span class="lz-k">3. Parse JSON</span><span class="lz-v">Decode UTF-8 bytes and build an in-memory object tree (<code>JSON.parse</code> / Lua <code>cjson</code>) — consuming CPU and multiplying heap memory several times over the raw byte size.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Apply Mutations</span><span class="lz-v">Rename, add, replace, or remove keys. In <code>kong:3.9</code> OSS, built-in plugins operate on flat top-level fields only.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Re-serialize &amp; Fix Framing</span><span class="lz-v">Convert back to JSON bytes and <strong>recalculate <code>Content-Length</code></strong> (or switch to chunked transfer). Forgetting this single step breaks HTTP framing immediately!</span></div>
</div>

<h4>Exact boundaries of <code>kong:3.9</code> OSS: <code>request-transformer</code> and <code>response-transformer</code></h4>
<p>Both <strong><code>request-transformer</code></strong> and <strong><code>response-transformer</code></strong> are included in open-source <strong><code>kong:3.9</code></strong>, but beginners often expect them to do far more than OSS actually supports:</p>
<ul>
  <li><strong><code>request-transformer</code> (OSS):</strong> supports <code>remove</code>, <code>rename</code>, <code>replace</code>, <code>add</code>, and <code>append</code> on <code>headers</code>, <code>querystring</code>, and flat top-level <code>body</code> fields (JSON or form-urlencoded), plus <code>replace.uri</code> and <code>http_method</code>.</li>
  <li><strong><code>response-transformer</code> (OSS):</strong> supports <code>remove</code>, <code>rename</code> (<strong>headers only</strong> — JSON has no <code>rename</code> in OSS; use <code>remove</code> + <code>add</code> for static replacements, or fix the backend DTO for dynamic renames), <code>replace</code>, <code>add</code>, and <code>append</code> on <code>headers</code> and flat top-level <code>json</code> fields. Reshaping deeply nested JSON objects, looping over arrays, or running conditional templates requires Kong&#39;s commercial <code>request-transformer-advanced</code> / <code>response-transformer-advanced</code> plugins or custom Lua in <code>post-function</code> — and before reaching for Lua, pause and read Section 4 first!</li>
  <li><strong>The hidden <code>client_body_buffer_size</code> (8 KB default) ceiling:</strong> Kong&#39;s <code>request-transformer</code> can only parse and rename a request body when Nginx keeps it <em>in memory</em> — governed by <code>nginx_http_client_body_buffer_size</code> (default <code>8k</code>). If a payload is between 8 KB and 32 KB (under a 32 KB size limit), Nginx spills it to a temporary disk file, <code>kong.request.get_raw_body()</code> fails to read it from memory, and <strong><code>request-transformer</code> silently skips renaming the body fields!</strong> Fix: either cap <code>request-size-limiting</code> at <strong>≤ 8 KB</strong> on body-bridge routes, OR set <code>KONG_NGINX_HTTP_CLIENT_BODY_BUFFER_SIZE</code> (<code>nginx_http_client_body_buffer_size</code>) ≥ your <code>request-size-limiting</code> ceiling (e.g., <code>32k</code>) and test with a payload near the cap.</li>
  <li><strong>Always pair with <code>request-size-limiting</code>:</strong> Thanks to Kong&#39;s plugin priority (<code>request-size-limiting</code> ≈ 951 &gt; <code>request-transformer</code> ≈ 801), attaching <code>request-size-limiting</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Lesson 3.4</a>) guarantees oversized payloads are rejected <em>before</em> JSON parsing so a 50 MB request cannot crash the gateway out of memory.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — mutating a JSON body in a custom gateway without recalculating <code>Content-Length</code> (or trying to parse a gzipped response).</strong> First, clarify the boundary: <strong>Kong&#39;s built-in <code>request-transformer</code> / <code>response-transformer</code> plugins handle <code>Content-Length</code> recalculation automatically</strong>; this trap hits custom-written gateways and proxy middleware (Node.js, Go, or custom Express middleware). Suppose an upstream returns a 37-byte JSON body with <code>Content-Length: 37</code>, and your Node middleware adds a <code>compat_bridge</code> field expanding the body to 147 bytes — while accidentally forwarding the stale <code>Content-Length: 37</code>. Two distinct failures occur depending on the client:</p>
<ul>
  <li><strong>Symptom 1 — HTTP/1.1 framing crash (<code>HPE_INVALID_CONSTANT</code>):</strong> On a reused <code>keep-alive</code> socket, a strict parser like Node&#39;s <code>llhttp</code> treats bytes 1–37 as response #1 and tries to parse byte 38 onward as the status line of response #2, aborting with <code>HPE_INVALID_CONSTANT</code>.</li>
  <li><strong>Symptom 2 — truncated JSON (<code>SyntaxError</code>):</strong> A client that stops reading at the declared 37 bytes receives a chopped string (<code>{&quot;booking_id&quot;:&quot;BK-901&quot;,&quot;status&quot;:&quot;ok&quot;,</code>) and crashes in <code>JSON.parse()</code> with <code>SyntaxError</code>.</li>
</ul>
<p>Second half of the trap: if the upstream compressed the response with <code>gzip</code> and your middleware runs <code>JSON.parse()</code> on raw gzip bytes, parsing fails or returns <code>502</code>. Always set <code>Accept-Encoding: identity</code> upstream (or decompress before mutating) and ALWAYS recompute <code>Content-Length</code> from <code>Buffer.byteLength(outBuf)</code>!</p></div>

<h3>4. When you must NOT transform at the gateway</h3>
<p>Because gateway plugins look so convenient — &quot;just edit one YAML file, no need to redeploy Java or Node!&quot; — teams routinely fall into the <strong>&quot;Smart Gateway&quot; anti-pattern</strong> (the modern reincarnation of the old Enterprise Service Bus / ESB). Sam Newman&#39;s classic microservices rule puts it cleanly: <strong>&quot;Smart endpoints and dumb pipes.&quot;</strong> Your gateway is the pipe; your services are the smart endpoints.</p>
<p>Before you add a single transformation rule to Kong, run it through this decision table:</p>

<table>
  <thead>
    <tr><th>Task</th><th>Do at Gateway?</th><th>Why — and where it actually belongs</th></tr>
  </thead>
  <tbody>
    <tr><td>Strip <code>X-Powered-By</code>, <code>Server</code>, spoofed <code>X-Internal-*</code>; add <code>X-Content-Type-Options</code> (transformer) / <code>X-Request-Id</code> (<code>correlation-id</code> plugin)</td><td><strong>Yes</strong></td><td>Cross-cutting infrastructure concern; header-only, zero body buffering, identical across all services.</td></tr>
    <tr><td>Short-term rename of 1–2 flat headers/query/JSON fields for legacy mobile apps (with a sunset date)</td><td><strong>Yes (temporary)</strong></td><td>Buys 2–6 weeks for old clients to upgrade without freezing backend refactors. Remove once traffic drops to 0.</td></tr>
    <tr><td>Emergency strip of an accidentally leaked top-level field (e.g., <code>db_node</code>)</td><td><strong>Yes (hotfix)</strong></td><td>Fastest stop-gap to stop data leakage in minutes while the backend PR fixes the root DTO serializer.</td></tr>
    <tr><td><strong>Business logic</strong> (calculating discounts, checking seat availability, formatting invoice rules, DB lookups)</td><td><strong>NO</strong></td><td>Gateway YAML/Lua has no unit tests, no TypeScript/Java type safety, and splits business rules across two repositories. Keep in Express / Spring Boot!</td></tr>
    <tr><td><strong>Deep nested JSON reshaping</strong> or looping over arrays of thousands of items</td><td><strong>NO</strong></td><td>Forces full-body buffering, spikes RAM &amp; latency (Demo 3 proves ~3.2x slower on 2.25 MB JSON), and becomes unmaintainable. Fix the service serializer or use a dedicated BFF.</td></tr>
    <tr><td><strong>Large file uploads/downloads or SSE / LLM streaming</strong></td><td><strong>NO</strong></td><td>Buffering a response destroys streaming completely — turning live token-by-token AI chat into a &quot;fake stream&quot; that dumps every chunk at the exact same millisecond (Demo 3 Phase 2 proves this!).</td></tr>
    <tr><td><strong>Combining and reshaping responses from 3–5 microservices</strong> for a mobile screen</td><td><strong>NO</strong></td><td>Do not jam multi-service orchestration into gateway plugins — build a <strong>Backend-for-Frontend (BFF)</strong> service (taught in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Lesson 4.4</a>; architectural patterns will also be covered in <a href="/courses/software-architecture">Software Architecture</a>).</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — &quot;temporary duct tape&quot; that lives in Kong for three years (the ESB / Smart Gateway trap).</strong> A team renames <code>roomId</code> → <code>room_id</code> in Kong &quot;just for two weeks&quot;, forgets to set a sunset date, and then adds 14 more field renames, default values, and Lua scripts over the next year. Soon nobody can debug a bug by reading the Express or Spring Boot code alone because the JSON arriving in production does not match what the client actually sent! Every single time you add a body transformation in Kong, attach an expiry ticket (sunset date) and a metric to track when legacy callers hit zero so you can delete the rule cleanly.</p></div>

<div class="note-ct"><strong>Connecting to cuongthai.com&#39;s real streaming &amp; VPS constraints:</strong> On <code>cuongthai.com</code>, everything runs on a single 6 GB RAM VPS behind Cloudflare (which cuts any single request taking longer than ~100–125 seconds with HTTP <code>524</code>). In real tests on its LLM gateway, one upstream provider exhibited a &quot;fake stream&quot; — delivering hundreds of chunks in the <em>exact same millisecond</em> so users saw nothing until the very end. That exact symptom happens whenever an intermediate proxy or gateway buffers the whole response body to run a response transformer on an SSE stream! Keeping body transforms OFF streaming routes and OFF large exports protects both user-perceived speed and VPS RAM.</div>

<h3>5. Hands-on step-by-step: transforming headers, renaming JSON fields, and measuring buffering cost</h3>
<p>All three demos below run locally on <code>127.0.0.1</code> using built-in Node.js (<code>node:http</code> + <code>fetch</code>) with zero third-party packages. Every <code>.out</code> block is copied verbatim from running these scripts on the authoring machine (macOS arm64; Demo 1 on <strong>Node v22.23.3</strong>, Demos 2–3 on <strong>Node v26.8.1</strong> — latency numbers in Demo 3 are from one run and will vary on your machine).</p>

<h4>Demo 1 — Request &amp; Response Header Transformation + the <code>add</code> vs. <code>remove + add</code> (Force-Overwrite) Security Trap</h4>
<p><code>chay/api-gateway-4-1-bien-doi/01-header-transform-va-bay-add-vs-replace.mjs</code> runs two mini gateways — <code>safeGateway (:21440)</code> and <code>buggyGateway (:21441)</code> — in front of <code>rooms-service (:21442)</code>. Notice how <code>safeGateway</code> executes <code>remove → rename → remove+add (force overwrite) → add → append</code> in order and preserves <code>Cache-Control</code>, while <code>buggyGateway</code> uses <code>add</code> for <code>X-Tenant-Tier</code> and blindly overwrites <code>Cache-Control</code>. Note that unconditional assignment in JS (<code>h[&#39;x-tenant-tier&#39;] = &#39;free&#39;</code>) models Kong&#39;s <strong><code>remove + add</code></strong> pair — NOT Kong&#39;s <code>replace</code>, which only overwrites a header that already exists:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-4-1-bien-doi/01-header-transform-va-bay-add-vs-replace.mjs</span>
<span class="tok-comment">// (a) REMOVE: strip spoofed internal headers that clients must never control</span>
delete h[&#39;x-internal-role&#39;];
delete h[&#39;x-debug-bypass&#39;];

<span class="tok-comment">// (b) RENAME: map legacy mobile header to the new standard header</span>
if (h[&#39;x-legacy-client&#39;] !== undefined) {
  h[&#39;x-client-app&#39;] = h[&#39;x-legacy-client&#39;];
  delete h[&#39;x-legacy-client&#39;];
}

<span class="tok-comment">// (c) REMOVE+ADD (force overwrite unconditionally — equivalent to Kong&#39;s remove + add pair,</span>
<span class="tok-comment">// NOT Kong&#39;s replace which only writes when the header already exists)</span>
h[&#39;x-tenant-tier&#39;] = &#39;free&#39;;
h[&#39;x-gateway-env&#39;] = &#39;labflow-gw-prod&#39;;

<span class="tok-comment">// (d) ADD (only when absent; note Kong request-transformer OSS only adds static strings —</span>
<span class="tok-comment">// to auto-generate a UUID X-Request-Id in Kong, use the OSS correlation-id plugin)</span>
if (!h[&#39;x-request-id&#39;]) {
  h[&#39;x-request-id&#39;] = &#39;gw-&#39; + crypto.randomUUID().slice(0, 8);
}

<span class="tok-comment">// (e) APPEND: record this gateway hop in Via</span>
h[&#39;via&#39;] = h[&#39;via&#39;] ? &#96;&#36;{h[&#39;via&#39;]}, 1.1 labflow-gw&#96; : &#39;1.1 labflow-gw&#39;;</code></pre>

<p>Run Demo 1 (authoring machine: macOS arm64, Node v22.23.3):</p>

<pre><code class="language-bash">node chay/api-gateway-4-1-bien-doi/01-header-transform-va-bay-add-vs-replace.mjs</code></pre>

<div class="out">=== DEMO 1: BIEN DOI HEADER REQUEST/RESPONSE VA BAY ADD vs REMOVE+ADD ===

[Pha 1] Safe Gateway (remove + rename + remove+add + append):
  Upstream nhan x-internal-role : null
  Upstream nhan x-tenant-tier   : free
  Upstream nhan x-legacy-client : null
  Upstream nhan x-client-app    : labflow-mobile-1.2
  Upstream nhan x-gateway-env   : labflow-gw-prod
  Upstream nhan via             : 1.1 edge-cdn, 1.1 labflow-gw
  Client nhan x-powered-by      : null
  Client nhan server            : null
  Client nhan x-db-shard        : null
  Client nhan x-content-type-opt: nosniff
  Client nhan x-frame-options   : DENY
  Client nhan cache-control     : public, max-age=30

[Pha 2] Bay ADD thay vi REMOVE+ADD (ep ghi de) + nuot Cache-Control tren /api/v1/profile:
  Buggy Gateway -&gt; tier=enterprise | role=superadmin | cache-control=public, max-age=300 | x-powered-by=Express 5.0-internal
  Safe Gateway  -&gt; tier=free | role=null | cache-control=private, no-store | x-powered-by=null</div>

<p>Compare the two lines in Phase 2 side by side: against the exact same attacker request to <code>/api/v1/profile</code>, <code>Buggy Gateway</code> lets <code>tier=enterprise</code> and <code>role=superadmin</code> straight into the backend, leaks <code>Express 5.0-internal</code>, AND turns a private profile into <code>public, max-age=300</code>! <code>Safe Gateway</code> neutralizes all four issues in one pass.</p>

<h4>Demo 2 — Query &amp; JSON Field Renaming, Stripping Internal Data, and the Stale <code>Content-Length</code> Crash</h4>
<p><code>chay/api-gateway-4-1-bien-doi/02-doi-ten-truong-json-va-an-du-lieu.mjs</code> bridges a legacy mobile request (<code>?labCode=AI-01</code>, <code>roomId</code>, <code>slotStart</code>) to a strict <code>snake_case</code> <code>booking-service (:21445)</code>, strips <code>internal_cost_vnd</code> and <code>db_node</code> from the response, recalculates <code>Content-Length</code>, and then proves what happens on <code>brokenClGateway (:21444)</code> when <code>Content-Length</code> is NOT updated:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-4-1-bien-doi/02-doi-ten-truong-json-va-an-du-lieu.mjs</span>
<span class="tok-comment">// Transform response JSON: remove internal fields + add temporary compatibility marker</span>
const jsonOut = JSON.parse(upstream.body.toString(&#39;utf8&#39;));
delete jsonOut.internal_cost_vnd;
delete jsonOut.db_node;
jsonOut.compat_bridge = &#39;v1-to-v2-sunset-2027-03&#39;;

const outBuf = Buffer.from(JSON.stringify(jsonOut), &#39;utf8&#39;);
const resHeaders = { ...upstream.headers };
<span class="tok-comment">// MANDATORY: recalculate Content-Length to match the new byte length</span>
resHeaders[&#39;content-length&#39;] = String(outBuf.length);
resHeaders[&#39;x-deprecation-warning&#39;] = &#39;Use room_id/slot_start before 2027-03-01&#39;;</code></pre>

<p>Run Demo 2 (authoring machine: macOS arm64, Node v26.8.1):</p>

<pre><code class="language-bash">node chay/api-gateway-4-1-bien-doi/02-doi-ten-truong-json-va-an-du-lieu.mjs</code></pre>

<div class="out">=== DEMO 2: DOI TEN TRUONG JSON/QUERY, AN DU LIEU NOI BO VA BAY CONTENT-LENGTH ===

1. App cu goi thang booking-service (khong qua cau noi):
   HTTP 400 -&gt; {&quot;error&quot;:&quot;VALIDATION_FAILED&quot;,&quot;message&quot;:&quot;Expected snake_case fields: room_id, slot_start&quot;,&quot;receivedKeys&quot;:[&quot;roomId&quot;,&quot;slotStart&quot;]}

2. App cu di qua Gateway bien doi (doi ten + go truong noi bo + tinh lai Content-Length):
   HTTP 200 | content-length=212 | warning=Use room_id/slot_start before 2027-03-01
   Body nhan duoc  : {&quot;booking_id&quot;:&quot;BK-901&quot;,&quot;lab_code&quot;:&quot;AI-01&quot;,&quot;room_id&quot;:&quot;LAB-A1&quot;,&quot;room_name&quot;:&quot;AI Robotics Lab B2&quot;,&quot;slot_start&quot;:&quot;2026-12-28T09:00:00Z&quot;,&quot;source_channel&quot;:&quot;legacy-mobile-bridge&quot;,&quot;compat_bridge&quot;:&quot;v1-to-v2-sunset-2027-03&quot;}
   Con internal_cost_vnd? false | Con db_node? false

3. Bay quen cap nhat Content-Length sau khi sua JSON body:
   Node HTTP client (llhttp) bi hong khung : HPE_INVALID_CONSTANT (Parse Error: Expected HTTP/, RTSP/ or ICE/)
   Client chi doc 37 byte theo CL cu -&gt; &quot;{&quot;booking_id&quot;:&quot;BK-901&quot;,&quot;status&quot;:&quot;ok&quot;,&quot;
   JSON.parse ket qua                     : THAT BAI (SyntaxError: Expected double-quoted property name in JSON at position 37 (line 1 column 38))</div>

<p>Look at section 3 of that output (this applies to custom Node.js/proxy middleware — remember Kong&#39;s built-in plugins recalculate <code>Content-Length</code> automatically): forgetting one single header produces two distinct failures — a strict HTTP/1.1 parser like Node&#39;s <code>llhttp</code> aborts the keep-alive socket with <code>HPE_INVALID_CONSTANT</code> when leftover bytes bleed into the next frame, whereas a client reading strictly the declared 37 bytes gets a chopped JSON string and throws <code>SyntaxError</code> in <code>JSON.parse</code>.</p>

<h4>Demo 3 — Measuring the Real Cost of Body Buffering (2.25 MB JSON &amp; Breaking SSE Streaming)</h4>
<p><code>chay/api-gateway-4-1-bien-doi/03-chi-phi-buffering-va-khi-nao-khong-nen.mjs</code> pits <code>streamGateway (:21447)</code> (header-only transform + <code>proxyRes.pipe(res)</code>) against <code>bufferGateway (:21448)</code> (buffers the full response to parse/filter JSON) on a 2.25 MB export (12,000 booking rows) and a 3-chunk Server-Sent Events stream (<code>/ai-stream</code>, 80 ms between chunks):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-4-1-bien-doi/03-chi-phi-buffering-va-khi-nao-khong-nen.mjs</span>
<span class="tok-comment">// Gateway A: header-only transform + direct pipe (never buffers body in RAM)</span>
const headers = { ...proxyRes.headers };
delete headers[&#39;x-powered-by&#39;];
headers[&#39;x-gateway-mode&#39;] = &#39;header-only-stream&#39;;
res.writeHead(proxyRes.statusCode, headers);
proxyRes.pipe(res);</code></pre>

<p>Run Demo 3 (measured on authoring machine: macOS arm64, Node v26.8.1 — one run; numbers on your machine will differ):</p>

<pre><code class="language-bash">node chay/api-gateway-4-1-bien-doi/03-chi-phi-buffering-va-khi-nao-khong-nen.mjs</code></pre>

<div class="out">=== DEMO 3: CHI PHI BUFFERING BODY LON (2.25 MB JSON) &amp; PHA STREAM ===
Moi truong do: Node v26.8.1, darwin arm64 (mot lan chay)

[Pha 1] Tai payload JSON 2.25 MB x 15 luot:
  Header-only passthrough (pipe)     : avg=5.5 ms | max=6.7 ms
  Full-body buffer + JSON transform  : avg=17.4 ms | max=19.1 ms (~3.2x cham hon)

[Pha 2] Luong SSE 3 chunk cach nhau 80ms (/ai-stream):
  Header-only passthrough (tong 162ms):
    t=2ms -&gt; {&quot;chunk&quot;:1,&quot;text&quot;:&quot;Dang kiem tra l...
    t=82ms -&gt; {&quot;chunk&quot;:2,&quot;text&quot;:&quot;Phong B2 trong ...
    t=162ms -&gt; {&quot;chunk&quot;:3,&quot;text&quot;:&quot;Hoan tat goi y....
  Full-body buffer gateway (tong 161ms — &quot;stream gia&quot;, don het ve cuoi!):
    t=161ms -&gt; {&quot;chunk&quot;:1,&quot;text&quot;:&quot;Dang kiem tra l...
    t=161ms -&gt; {&quot;chunk&quot;:2,&quot;text&quot;:&quot;Phong B2 trong ...
    t=161ms -&gt; {&quot;chunk&quot;:3,&quot;text&quot;:&quot;Hoan tat goi y....</div>

<p>Read Phase 1 and Phase 2 carefully:</p>
<ul>
  <li><strong>Phase 1:</strong> Even on a fast local loopback socket, buffering + parsing + looping through 12,000 JSON items in the gateway jumped average latency from <strong>5.5 ms → 17.4 ms (~3.2× slower)</strong> — and under 50 concurrent users, holding 50 copies of a 2.25 MB JSON string + object tree in gateway RAM can starve every other route on the server!</li>
  <li><strong>Phase 2:</strong> With <code>streamGateway</code>, the user sees chunk 1 at <strong>2 ms</strong>, chunk 2 at <strong>82 ms</strong>, and chunk 3 at <strong>162 ms</strong>. With <code>bufferGateway</code>, the user stares at a blank screen for 161 ms and then receives all three chunks at <strong><code>t=161ms</code></strong> — a classic &quot;fake stream&quot; caused solely by turning on body buffering on a streaming route!</li>
</ul>

<h4>Corresponding <code>kong:3.9</code> OSS Declarative Configuration (<code>kong.yml</code> + <code>curl</code>)</h4>
<p><em>(Note: the authoring machine does not have Docker or Kong installed, so the <code>kong.yml</code> and <code>curl</code> commands below were NOT executed here and carry no <code>.out</code> block; the equivalent header sanitization, field renaming, and internal-field removal behaviors ran live in Demos 1–2 above.)</em></p>
<p><strong>Crucial Kong precedence rule — narrower scope overrides, NEVER merges:</strong> In Kong, when a plugin with the <em>same name</em> (such as <code>request-transformer</code> or <code>response-transformer</code>) is attached both globally and on a specific route, Kong executes <strong>only the route-level plugin</strong> and ignores the global one — it does <em>not</em> merge the two configs! Therefore, on <code>bookings-legacy-v1-bridge</code> below, we MUST repeat the global <code>remove.headers</code>, <code>add.headers</code>, and <code>append.headers</code> lists inside the route-level plugins (otherwise <code>X-Internal-Role</code> and <code>X-Powered-By</code> would leak straight through on that route).</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS DB-less (_format_version: &quot;3.0&quot;)</span>
<span class="tok-comment"># Global response-header hardening + route-level legacy compatibility bridge</span>
<span class="tok-comment"># (not executed on authoring machine — run locally with kong:3.9 via Docker Compose)</span>
<span class="tok-comment"># Note: for dynamic UUID X-Request-Id, enable Kong&#39;s OSS correlation-id plugin (Lesson 5.3)</span>
_format_version: &quot;3.0&quot;

<span class="tok-comment"># Global plugins: safe, header-only hygiene for routes without their own transformer</span>
plugins:
  - name: request-transformer
    config:
      remove:
        headers:
          - X-Internal-Role
          - X-Debug-Bypass
          - X-Tenant-Tier
      add:
        headers:
          - &quot;X-Gateway-Env:labflow-gw-prod&quot;
      append:
        headers:
          - &quot;Via:1.1 labflow-kong&quot;

  - name: response-transformer
    config:
      remove:
        headers:
          - X-Powered-By
          - Server
          - X-Db-Shard
      add:
        headers:
          - &quot;X-Content-Type-Options:nosniff&quot;
          - &quot;X-Frame-Options:DENY&quot;
          - &quot;Referrer-Policy:no-referrer&quot;

services:
  - name: booking-service
    url: http://booking-service:8080
    routes:
      <span class="tok-comment"># Temporary bridge ONLY for legacy mobile clients (sunset: 2027-03-01)</span>
      - name: bookings-legacy-v1-bridge
        paths: [&quot;/api/v1/bookings&quot;]
        methods: [&quot;POST&quot;]
        strip_path: false
        plugins:
          <span class="tok-comment"># Cap payload &lt;= 8 KB so it stays inside Kong&#39;s default client_body_buffer_size (8k)</span>
          <span class="tok-comment"># If you raise this cap (e.g., 32 KB), also set KONG_NGINX_HTTP_CLIENT_BODY_BUFFER_SIZE=32k</span>
          - name: request-size-limiting
            config:
              allowed_payload_size: 8
              size_unit: kilobytes
          <span class="tok-comment"># Same-name plugin at route level OVERRIDES global (no merge) -&gt; repeat global header hygiene!</span>
          - name: request-transformer
            config:
              remove:
                headers:
                  - X-Internal-Role
                  - X-Debug-Bypass
                  - X-Tenant-Tier
              rename:
                headers:
                  - &quot;X-Legacy-Client:X-Client-App&quot;
                querystring:
                  - &quot;labCode:lab_code&quot;
                body:
                  - &quot;roomId:room_id&quot;
                  - &quot;slotStart:slot_start&quot;
              add:
                headers:
                  - &quot;X-Gateway-Env:labflow-gw-prod&quot;
                body:
                  - &quot;source_channel:legacy-mobile-bridge&quot;
              append:
                headers:
                  - &quot;Via:1.1 labflow-kong&quot;
          <span class="tok-comment"># Route-level response-transformer also overrides global -&gt; repeat global header rules!</span>
          - name: response-transformer
            config:
              remove:
                headers:
                  - X-Powered-By
                  - Server
                  - X-Db-Shard
                json:
                  - internal_cost_vnd
                  - db_node
              add:
                headers:
                  - &quot;X-Content-Type-Options:nosniff&quot;
                  - &quot;X-Frame-Options:DENY&quot;
                  - &quot;Referrer-Policy:no-referrer&quot;
                  - &quot;X-Deprecation-Warning:Use room_id/slot_start before 2027-03-01&quot;
                json:
                  - &quot;compat_bridge:v1-to-v2-sunset-2027-03&quot;

  <span class="tok-comment"># Streaming route: ZERO body-transform plugins attached so chunks flow live!</span>
  - name: ai-assistant-service
    url: http://ai-assistant:3005
    routes:
      - name: ai-stream-route
        paths: [&quot;/api/v1/ai/stream&quot;]
        strip_path: false</code></pre>

<p>Once you start <code>kong:3.9</code> with <code>KONG_DATABASE=off</code> and mount <code>kong.yml</code> (from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a>), test both header sanitization and field renaming with <code>curl</code> (not executed on authoring machine):</p>

<pre><code class="language-bash"><span class="tok-comment"># Test legacy mobile call + spoofed internal header against local Kong 3.9 on :8000</span>
curl -i -X POST &quot;http://127.0.0.1:8000/api/v1/bookings?labCode=AI-01&quot; &#92;
  -H &quot;Content-Type: application/json&quot; &#92;
  -H &quot;X-Legacy-Client: labflow-mobile-1.2&quot; &#92;
  -H &quot;X-Internal-Role: superadmin&quot; &#92;
  -d &#39;{&quot;roomId&quot;:&quot;LAB-A1&quot;,&quot;slotStart&quot;:&quot;2026-12-28T09:00:00Z&quot;}&#39;</code></pre>

<p><strong>Expected behavior (not executed on the authoring machine — run locally with the <code>kong.yml</code> above and verify):</strong> Because the route-level plugins explicitly repeat the global header rules and the payload fits within <code>8k</code>, Kong is expected to strip <code>X-Internal-Role</code>, inject <code>X-Gateway-Env</code>/<code>Via</code>, and rename <code>labCode</code> → <code>lab_code</code> and <code>roomId</code>/<code>slotStart</code> → <code>room_id</code>/<code>slot_start</code> so your Spring Boot service accepts the payload with <code>HTTP 200 OK</code>. In the response headers, you should verify that <code>X-Content-Type-Options: nosniff</code>, <code>X-Frame-Options: DENY</code>, <code>Referrer-Policy: no-referrer</code>, and <code>X-Deprecation-Warning</code> appear, while upstream <code>X-Powered-By</code>, <code>Server</code>, and <code>X-Db-Shard</code> are removed — and in the JSON body, <code>internal_cost_vnd</code> and <code>db_node</code> are stripped while <code>compat_bridge</code> is added. Note that Kong&#39;s own <code>Server</code>/<code>Via</code> headers (such as <code>Via: kong/3.9.x</code>) are controlled separately by Kong&#39;s <code>headers</code> setting in <code>kong.conf</code> (<code>KONG_HEADERS=off</code> if you want to hide Kong&#39;s own version banner too).</p>

<h3>6. Attacker perspective, real incidents, and defense checklist</h3>
<p>Three specific abuse patterns target gateway transformations in production:</p>
<ul>
  <li><strong>Header spoofing through <code>add</code>-only rules or unstripped framework override headers:</strong> Beyond <code>X-Tenant-Tier</code> or <code>X-User-Role</code>, attackers probe framework-specific override headers that make the gateway and backend disagree on what request is running. Two concrete examples: (1) if an <strong>Express</strong> service uses the <code>method-override</code> middleware (configured to read <code>X-HTTP-Method-Override</code> on <code>POST</code> or <code>GET</code>), an attacker sends <code>GET /public/bookings/901</code> (or <code>POST</code>) with header <code>X-HTTP-Method-Override: DELETE</code> — the gateway checks permissions for <code>GET</code>/<code>POST</code> and lets it through, while Express swaps <code>req.method</code> to <code>DELETE</code> and deletes the record; (2) if a backend on <strong>IIS or Symfony</strong> is configured to honor <code>X-Original-URL</code> or <code>X-Rewrite-URL</code>, an attacker sends <code>GET /public</code> with <code>X-Original-URL: /admin/users</code> — the gateway authorizes <code>/public</code>, while the backend routes internally to <code>/admin/users</code>! Always strip override headers your stack does not intentionally rely on.</li>
  <li><strong>OWASP API3:2023 – Broken Object Property Level Authorization (formerly Excessive Data Exposure):</strong> Stripping <code>internal_cost_vnd</code> at the gateway stops today&#39;s leak, but remember: if another internal service calls <code>booking-service</code> directly (or a route misses the plugin), the field still leaks. Treat gateway response filtering as a <em>temporary emergency tourniquet</em>, and always fix the DTO in Node.js/Spring Boot as the permanent cure.</li>
  <li><strong>Memory exhaustion via body transformation:</strong> Attaching a JSON <code>request-transformer</code> or <code>response-transformer</code> to an uncapped route lets an attacker send multi-megabyte JSON payloads that multiply heap allocation during parsing — always pair body transforms with a tight <code>request-size-limiting</code> cap (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Lesson 3.4</a>).</li>
</ul>

<div class="callout danger"><p><strong>Analogy on global blast radius — Meta (04/10/2021) &amp; cuongthai.com (02/07/2026):</strong> Neither of these real incidents was a header/body transformer bug — Meta&#39;s official postmortem documents a routine backbone maintenance command that slipped past a buggy audit tool and triggered DNS BGP withdrawal, while <code>cuongthai.com</code> (02/07/2026) deployed an incomplete build missing <code>/api/v1/gifs</code> (returning 404) until a post-deploy smoke-test was added. We cite them strictly as an <strong>analogy for pushing global changes without an automated safety gate</strong>. Imagine the equivalent <em>hypothetical scenario</em> on your API Gateway: a typo in a <strong>global</strong> <code>request-transformer</code> or <code>response-transformer</code> (accidentally stripping <code>Authorization</code> or <code>Set-Cookie</code>, or overwriting <code>Cache-Control</code> across every route) touches <em>every service in one shot</em> and can break login or caching company-wide if no staging smoke-test catches it first!</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Scope as narrowly as possible</div><div class="lz-nsub">Keep global plugins strictly header-only (strip leaky headers, add baseline security headers). Put every field rename or JSON body edit on a specific route, never globally.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pair every body transform with a size cap &amp; no-stream check</div><div class="lz-nsub">Never attach a body transformer to file uploads, exports, or SSE/WebSocket routes; set <code>request-size-limiting</code> ≤ 8 KB on JSON-transform routes (or raise <code>KONG_NGINX_HTTP_CLIENT_BODY_BUFFER_SIZE</code> to match that cap).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Remove before setting trusted headers</div><div class="lz-nsub">Never rely on <code>add</code> alone for security or billing-tier headers — always strip client-supplied values first, and test with forged headers in staging.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Put a sunset date on every compatibility bridge</div><div class="lz-nsub">Tag transformed requests (<code>source_channel</code>), emit a deprecation header, track remaining legacy callers in logs, and delete the rule once legacy traffic reaches zero.</div></div></div>
</div>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>Declarative GitOps + mandatory PR review:</strong> Every <code>request-transformer</code> / <code>response-transformer</code> rule lives in <code>kong.yml</code> inside Git (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>). A second engineer reviews any global header rule specifically checking for accidental removal of <code>Set-Cookie</code>, <code>Cache-Control</code>, <code>Authorization</code>, or <code>Vary</code>.</li>
  <li><strong>Automated header &amp; contract tests on staging:</strong> Before syncing to production, CI runs <code>curl</code>/contract tests that assert (1) forged <code>X-Internal-*</code> / <code>X-Tenant-Tier</code> headers are wiped, (2) <code>X-Powered-By</code>/<code>Server</code> are absent, (3) <code>/api/v1/profile</code> still returns <code>Cache-Control: private, no-store</code>, and (4) legacy mobile payloads still parse cleanly with accurate <code>Content-Length</code>.</li>
  <li><strong>Admin API locked off the Internet &amp; Kong banner hidden:</strong> Admin API (:8001) stays bound to localhost/private network, and production configs set <code>KONG_HEADERS=off</code> (or minimal latency headers only) so Kong does not broadcast its exact patch version to public scanners.</li>
  <li><strong>Monitor p95 latency, RAM, and 5xx per route:</strong> Whenever a team enables a route-level JSON body transformer, they watch that route&#39;s p95 latency and gateway memory usage closely — if payload sizes grow unexpectedly, they move the compatibility layer into the backend or a BFF instead of scaling gateway RAM.</li>
  <li><strong>Canary with a rollback trigger:</strong> Roll out global header changes to a staging or canary gateway node first; if 4xx/5xx rates spike or client JSON parse errors appear, revert the Git commit immediately.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Why strip <code>X-Powered-By</code> and <code>Server</code> headers at the API Gateway instead of inside each Express or Spring Boot service?&quot;</strong><br>
    <em>Model answer:</em> Doing it once at the gateway guarantees consistent coverage across every service — including third-party containers or newly created microservices where a developer might forget <code>app.disable(&#39;x-powered-by&#39;)</code>. Still, disabling them in the services as well is good defense-in-depth.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;Does hiding <code>X-Powered-By</code> stop an attacker from exploiting a vulnerability?&quot; — No, it is only defense-in-depth (reducing noisy automated scanner fingerprinting), never a substitute for patching dependencies and fixing injection/auth bugs.<br>
    <em>Common mistake:</em> Claiming that hiding headers &quot;makes the backend impossible to hack.&quot;</li>
  <li><strong>[1–2 years Backend] &quot;Your Kong gateway adds <code>X-Tenant-Tier: free</code> using <code>request-transformer</code>&#39;s <code>add.headers</code>. An attacker sends <code>X-Tenant-Tier: enterprise</code> and gets Pro features. Why did that happen and how do you fix it?&quot;</strong><br>
    <em>Model answer:</em> In Kong&#39;s <code>request-transformer</code>, <code>add</code> only inserts a header if it does not already exist. Because the attacker pre-supplied <code>X-Tenant-Tier</code>, <code>add</code> did nothing and forwarded the spoofed header. Fix it by listing <code>X-Tenant-Tier</code> in <code>remove.headers</code> first (which runs before <code>add</code>) — and better yet, derive tier from verified Consumer/JWT metadata rather than trusting any raw request header.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;What if I used <code>replace.headers</code> alone without <code>remove</code>/<code>add</code>?&quot; — In Kong, <code>replace</code> only overwrites a header that is <em>already present</em>; if a legitimate client omits the header, <code>replace</code> alone leaves it missing!<br>
    <em>Common mistake:</em> Thinking <code>add</code> overwrites existing headers, or forgetting to test with forged headers.</li>
  <li><strong>[2–3 years / Senior] &quot;A mobile app needs a renamed JSON field and two microservices&#39; outputs merged into one payload. Should we implement that in Kong&#39;s <code>response-transformer</code> or Lua scripts?&quot;</strong><br>
    <em>Model answer:</em> A temporary flat field rename on one route is fine in Kong as a short-lived migration bridge with a sunset date. Merging and reshaping data from multiple microservices, however, does NOT belong in the gateway: it buffers full bodies in gateway RAM, hurts p95 latency, breaks streaming, lacks type-safe tests, and turns the gateway into a brittle ESB (&quot;Smart Gateway&quot;). Put multi-service aggregation and heavy reshaping in a <strong>Backend-for-Frontend (BFF)</strong> service instead.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;What happens to an SSE AI streaming endpoint if someone attaches a global <code>response-transformer</code> that inspects JSON bodies?&quot; — The gateway must buffer the entire stream before forwarding, turning live streaming into a stalled &quot;fake stream&quot; and risking upstream/CDN timeouts.<br>
    <em>Common mistake:</em> Saying &quot;Yes, Kong can do anything with Lua so put all payload conversions in Kong to keep services clean.&quot;</li>
  <li><strong>[3+ years / System Design] &quot;You modified a response JSON body inside a custom Node.js gateway, and clients suddenly fail with <code>HPE_INVALID_CONSTANT</code> or truncated JSON. What went wrong?&quot;</strong><br>
    <em>Model answer:</em> Two classic HTTP proxy bugs cause this: (1) forwarding the upstream&#39;s stale <code>Content-Length</code> header after adding/removing bytes in the body, which corrupts HTTP/1.1 framing on keep-alive connections or truncates the payload, and (2) failing to handle upstream <code>Content-Encoding: gzip</code> (trying to parse compressed bytes or sending uncompressed bytes with a stale <code>Content-Encoding: gzip</code> header). Always remove/recalculate <code>Content-Length</code> using exact byte length (<code>Buffer.byteLength</code>) and handle compression explicitly.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;Why use <code>Buffer.byteLength(str, &#39;utf8&#39;)</code> instead of <code>str.length</code>?&quot; — Vietnamese or emoji characters take 2–4 bytes in UTF-8 while <code>str.length</code> counts UTF-16 code units, so <code>str.length</code> undercounts bytes and truncates Vietnamese JSON responses!<br>
    <em>Common mistake:</em> Using <code>str.length</code> for <code>Content-Length</code>, or assuming Node&#39;s <code>res.writeHead()</code> automatically fixes a manually copied <code>content-length</code> header.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all three demos on your machine:</strong> execute <code>node chay/api-gateway-4-1-bien-doi/01-header-transform-va-bay-add-vs-replace.mjs</code>, <code>02-doi-ten-truong-json-va-an-du-lieu.mjs</code>, and <code>03-chi-phi-buffering-va-khi-nao-khong-nen.mjs</code>. Confirm every output matches the expected behavior.</li>
    <li><strong>Patch <code>buggyGateway</code> in Demo 1:</strong> open <code>chay/api-gateway-4-1-bien-doi/01-header-transform-va-bay-add-vs-replace.mjs</code>, fix <code>buggyGateway</code> so it strips <code>x-internal-role</code>, force-overwrites <code>x-tenant-tier</code> to <code>free</code>, removes <code>x-powered-by</code>, and stops overwriting <code>cache-control</code>. Re-run and verify both gateways now return identical safe results on <code>/api/v1/profile</code>.</li>
    <li><strong>Test the Vietnamese UTF-8 <code>Content-Length</code> trap in Demo 2:</strong> in <code>02-doi-ten-truong-json-va-an-du-lieu.mjs</code>, change <code>room_name</code> in <code>bookingService</code> to <code>&quot;Phòng thí nghiệm AI B2&quot;</code>, then compare <code>jsonStr.length</code> vs. <code>Buffer.byteLength(jsonStr, &#39;utf8&#39;)</code>. Verify that <code>goodGateway</code> still returns valid UTF-8 JSON because it uses <code>outBuf.length</code> (bytes, not JS characters!).</li>
    <li><strong>Add a <code>X-HTTP-Method-Override</code> strip rule:</strong> extend <code>safeGateway</code> in Demo 1 to also delete <code>x-http-method-override</code> and <code>x-original-url</code>, and add one <code>fetch()</code> test proving the upstream receives <code>null</code> for both headers.</li>
  </ol>
  <p><strong>Done when:</strong> running your modified <code>01-header-transform-va-bay-add-vs-replace.mjs</code> prints <code>tier=free | role=null | cache-control=private, no-store | x-powered-by=null</code> for BOTH gateways, and your UTF-8 test in <code>02-doi-ten-truong-json-va-an-du-lieu.mjs</code> parses <code>&quot;Phòng thí nghiệm AI B2&quot;</code> cleanly with zero <code>SyntaxError</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Request / Response Transformation</span><span class="v">Modifying HTTP headers, query strings, or body fields at the gateway on the way in or out.</span></div>
  <div class="kv"><span class="k">Header Sanitization</span><span class="v">Stripping untrusted or spoofed internal headers (e.g., <code>X-Internal-Role</code>) from client requests before forwarding upstream.</span></div>
  <div class="kv"><span class="k">Hop-by-Hop Header</span><span class="v">An HTTP header (such as <code>Connection</code> or <code>Transfer-Encoding</code>) valid only for one proxy hop, not end-to-end.</span></div>
  <div class="kv"><span class="k">Body Buffering</span><span class="v">Holding the entire HTTP payload in gateway RAM before forwarding — required for JSON mutation, fatal for live streaming.</span></div>
  <div class="kv"><span class="k">Content-Length Framing</span><span class="v">The exact UTF-8 byte count of an HTTP body; leaving a stale value after mutating a body truncates responses or corrupts keep-alive sockets.</span></div>
  <div class="kv"><span class="k">API3:2023 – Broken Object Property Level Authorization (formerly Excessive Data Exposure)</span><span class="v">OWASP 2023 category (merging 2019&#39;s Excessive Data Exposure and Mass Assignment) covering APIs that leak sensitive internal fields (like <code>internal_cost_vnd</code> or <code>db_node</code>) without filtering.</span></div>
  <div class="kv"><span class="k">Smart Endpoints, Dumb Pipes</span><span class="v">Microservices principle: keep business logic and complex data shaping inside services (or a BFF), and keep the gateway thin and fast.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Header transformations are cheap and safe when scoped carefully:</strong> use them globally to strip backend fingerprints (<code>X-Powered-By</code>, <code>Server</code>), strip spoofed internal headers, and add baseline security headers — while preserving upstream <code>Cache-Control</code> and <code>Set-Cookie</code>.</li>
  <li><strong>Never confuse <code>add</code> with <code>replace</code>:</strong> in Kong&#39;s <code>request-transformer</code>, <code>add</code> skips headers that already exist, letting attackers spoof <code>X-Tenant-Tier</code> unless you <code>remove</code> first.</li>
  <li><strong>JSON &amp; query field renaming is a temporary bridge, not a permanent home:</strong> use it to buy upgrade time for legacy mobile apps or as an emergency shield against leaked fields, always with a sunset date and a tight <code>request-size-limiting</code> cap.</li>
  <li><strong>Body mutation always costs RAM, CPU, and framing care:</strong> you must handle upstream compression (<code>Accept-Encoding: identity</code>) and recalculate <code>Content-Length</code> in exact UTF-8 bytes (<code>Buffer.byteLength</code>) or risk truncated JSON and <code>HPE_INVALID_CONSTANT</code> desync.</li>
  <li><strong>Know where the gateway stops:</strong> never put business logic, deep array reshaping, large exports, SSE/AI streaming routes, or multi-service aggregation into gateway transformers — keep business rules in your services and multi-service shaping in a BFF (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Lesson 4.4</a>).</li>
  <li><strong>Next up:</strong> once messages are clean, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Lesson 4.2</a> shows how to cache safe responses right at the gateway so repeated reads never even wake up your backend.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Official Documentation</span><span class="lc-sub">Reference for request-transformer, response-transformer, and Kong 3.x configuration (note: docs may mention commercial features beyond kong:3.9 OSS).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Headers &amp; Message Framing</span><span class="lc-sub">Authoritative guide to Content-Length, Transfer-Encoding, Cache-Control, hop-by-hop headers, and security headers.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Includes API3:2023 – Broken Object Property Level Authorization (formerly Excessive Data Exposure) and API4:2023 (Unrestricted Resource Consumption).</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — API Gateway Pattern</span><span class="lc-sub">Clarifies the role of an API Gateway vs. Backend-for-Frontend (BFF) and why business logic stays in services.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.1 · Biến đổi và cache ở tầng gateway</span>
<h2>Biến đổi request và response ở gateway: thêm/bỏ header, đổi tên trường và ranh giới không được vượt qua</h2>
<p class="lead">Ở Chương 1–3, gateway của bạn đã chia đường, kiểm vé và chặn lưu lượng quá tải. Sang Chương 4, câu hỏi là: ta được phép sửa gì trên <em>nội dung</em> của gói tin HTTP khi nó đi qua cổng? Có lúc backend lỡ để lộ <code>X-Powered-By: Express</code>, hoặc ứng dụng di động cũ vẫn gửi <code>roomId</code> trong khi service Spring Boot mới đổi sang <code>room_id</code>. Bài này dạy bạn cách <strong>thêm, bỏ, thay thế và đổi tên header</strong> cho an toàn, cách dựng <strong>cầu nối tạm đổi tên trường query/JSON</strong> bằng Kong 3.9 OSS (<code>request-transformer</code> và <code>response-transformer</code>), vì sao nhầm <code>add</code> với <code>replace</code> hay quên cập nhật <code>Content-Length</code> gây hỏng hệ thống thật, và — quan trọng nhất khi thiết kế kiến trúc và đi phỏng vấn — <strong>khi nào TUYỆT ĐỐI KHÔNG nên biến đổi ở tầng gateway</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nginx/learn?lessonSlug=nginx-3-2-header-len-upstream">Nginx 3.2 (Mặc định Nginx gửi gì lên upstream)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Web Security 5.4 (Checklist header bảo mật)</a> và <a href="/courses/api-design/learn?lessonSlug=api-4-4-app-di-dong">API Design 4.4 (Client di động và desktop không chịu cập nhật)</a>: bạn đã biết Nginx mặc định sửa những header nào khi chuyển tiếp (như <code>Host</code>, <code>Connection</code>), ý nghĩa từng header bảo mật trình duyệt (<code>X-Content-Type-Options</code>, <code>X-Frame-Options</code>, <code>Strict-Transport-Security</code>), và vì sao app di động cũ không thể ép cập nhật trong một đêm. Bài này không giảng lại chỉ thị Nginx hay lý thuyết header trình duyệt — mà đi thẳng vào <strong>luồng biến đổi ở API Gateway, cơ chế plugin của Kong 3.9 OSS, cái giá đệm body (buffering) và ranh giới kiến trúc giữa cổng vào với logic nghiệp vụ ở service</strong>.</p></div>

<h3>1. Biến đổi ở cổng là gì — lễ tân đóng dấu phong bì chứ không viết lại hợp đồng</h3>
<p>Quay lại hình ảnh toà nhà văn phòng nhiều công ty quen thuộc. API Gateway là <strong>quầy lễ tân và phòng văn thư</strong> đứng trước tầng 4 (<code>rooms-service</code> viết bằng Node.js) và tầng 5 (<code>booking-service</code> viết bằng Spring Boot). Khi khách đưa vào một phong bì hồ sơ (request) hoặc nhận lại kết quả (response), lễ tân hoàn toàn có thể làm vài thao tác gọn nhẹ ngay tại quầy:</p>
<ul>
  <li><strong>Bóc nhãn dán giả (<code>remove</code> — xoá):</strong> Nếu khách tự dán lên phong bì tờ giấy &quot;VIP Chủ tịch&quot; (<code>X-Internal-Role: superadmin</code>), lễ tân bóc phăng đi trước khi gửi lên tầng.</li>
  <li><strong>Đóng dấu thông tin chính thức (<code>remove</code> + <code>add</code> / <code>correlation-id</code>):</strong> Lễ tân đóng dấu nhãn môi trường tĩnh (<code>X-Gateway-Env</code>) bằng transformer và cấp mã phiếu theo dõi duy nhất (<code>X-Request-Id</code>) bằng plugin <code>correlation-id</code> của Kong để mọi tầng tra chung một lượt khách.</li>
  <li><strong>Đổi tên mã phòng cũ (<code>rename</code> — đổi tên):</strong> Một khách cũ vẫn ghi tên phòng kiểu năm ngoái (<code>X-Legacy-Client</code> hoặc <code>roomId</code>); lễ tân sửa lại nhãn sang tên mới (<code>X-Client-App</code> hoặc <code>room_id</code>) trong vài tuần chuyển giao.</li>
  <li><strong>Bôi đen ghi chú nội bộ trước khi trả khách (response <code>remove</code>):</strong> Trước khi trao kết quả ra cửa, lễ tân che tên máy chủ nội bộ (<code>X-Powered-By</code>, <code>Server</code>) và ghi chú chi phí nội bộ (<code>internal_cost_vnd</code>) không thuộc về hoá đơn công khai.</li>
</ul>
<p>Hãy để ý điều lễ tân <strong>KHÔNG</strong> bao giờ làm: lễ tân không mở cuốn sổ kế toán dày 500 trang ra để tính lại chiết khấu học phí, không chạy vào kho đếm thiết bị, và không ngồi chép lại nguyên cuốn báo cáo sang bố cục khác. Nếu quầy lễ tân ôm việc kế toán, hàng người chờ sẽ kẹt cứng ra tận ngoài đường và cả toà nhà tê liệt.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trạm 1</span><span class="lz-t">Khớp route &amp; Kiểm vé</span><span class="lz-d">Gateway tìm đúng route (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1</a>), kiểm tra API key/JWT (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a>) và chặn request quá cỡ/quá lượt (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Bài 3.4</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Trạm 2</span><span class="lz-t">Biến đổi Request</span><span class="lz-d">Xoá header giả mạo, đổi tên header/query/trường JSON phẳng từ client cũ, gắn ngữ cảnh tĩnh (<code>X-Gateway-Env</code>; mã UUID động <code>X-Request-Id</code> dùng plugin <code>correlation-id</code>) và tính lại <code>Content-Length</code> nếu sửa body.</span></div>
  <div class="lz-step"><span class="lz-k">Trạm 3</span><span class="lz-t">Service phía sau</span><span class="lz-d">Node.js hoặc Spring Boot nhận dữ liệu sạch, thống nhất và xử lý nghiệp vụ thật với PostgreSQL/Redis.</span></div>
  <div class="lz-step"><span class="lz-k">Trạm 4</span><span class="lz-t">Biến đổi Response</span><span class="lz-d">Gỡ dấu vết công nghệ (<code>X-Powered-By</code>, <code>Server</code>) và trường nội bộ lỡ lộ, bổ sung header bảo mật nền, đồng thời giữ nguyên <code>Cache-Control</code> / <code>Set-Cookie</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Trạm 5</span><span class="lz-t">Trả về Client</span><span class="lz-d">Trả gói tin HTTP sạch, đúng khung độ dài <code>Content-Length</code> (hoặc truyền thẳng dạng stream nếu không đụng tới body).</span></div>
</div>

<h3>2. Thêm, bỏ, thay thế và đổi tên header: 5 động tác và bẫy sống còn giữa <code>add</code> với <code>replace</code></h3>
<p>Biến đổi header (tiêu đề HTTP) là kiểu biến đổi <strong>an toàn nhất, nhẹ nhất và phổ biến nhất</strong> ở API Gateway vì header rất nhỏ (thường vài kilobyte) và sửa ngay trên bộ nhớ <em>mà không cần đệm toàn bộ phần thân (body)</em>. Trong Kong 3.9 OSS (<code>request-transformer</code> và <code>response-transformer</code>), thao tác trên header chia làm năm động tác rõ ràng — và nhầm hai cái trong số đó sẽ mở ngay lỗ hổng bảo mật:</p>

<table>
  <thead>
    <tr><th>Động tác</th><th>Hành vi chính xác</th><th>Chỗ dùng an toàn</th><th>Nguy hiểm nếu dùng sai</th></tr>
  </thead>
  <tbody>
    <tr><td><code>remove</code> (xoá)</td><td>Xoá sạch header nếu có mặt (không có thì bỏ qua).</td><td>Xoá header nội bộ do client giả mạo (<code>X-Internal-Role</code>, <code>X-Debug-Bypass</code>); gỡ <code>X-Powered-By</code>, <code>Server</code> từ backend.</td><td>Xoá nhầm <code>Authorization</code>, <code>Set-Cookie</code> hay <code>Cache-Control</code> làm gãy đăng nhập hoặc hỏng cache.</td></tr>
    <tr><td><code>rename</code> (đổi tên)</td><td>Chuyển giá trị sang tên header mới và xoá tên cũ (chỉ chạy khi header cũ có tồn tại).</td><td>Đổi <code>X-Legacy-Client</code> của app cũ sang <code>X-Client-App</code> trong giai đoạn chuyển đổi.</td><td>Đổi tên đè vào một header tin cậy sẵn có mà chưa làm sạch trước.</td></tr>
    <tr><td><code>replace</code> (thay thế)</td><td>Ghi đè giá trị <strong>chỉ khi header đó đã tồn tại</strong> trong <code>request-transformer</code> của Kong (ở mã tự viết thì xoá rồi gán mới).</td><td>Chuẩn hoá header sẵn có, hoặc kết hợp <code>remove</code> + <code>add</code> để ép đúng một giá trị.</td><td>Trong Kong, dùng <code>replace</code> một mình sẽ <em>không làm gì</em> nếu client không gửi header đó — nên khi cần ép header tin cậy, hãy dùng <code>remove</code> rồi <code>add</code>!</td></tr>
    <tr><td><code>add</code> (thêm nếu thiếu)</td><td>Chỉ gán header bằng một <strong>giá trị tĩnh khi header đó CHƯA tồn tại</strong>.</td><td>Gắn header bảo mật nền <code>X-Content-Type-Options: nosniff</code> hoặc nhãn tĩnh <code>X-Gateway-Env: labflow-gw-prod</code> khi chưa có.</td><td><strong>Bẫy chết người:</strong> dùng <code>add</code> cho header quyền/gói cước ⇒ kẻ tấn công gửi sẵn <code>X-Tenant-Tier: enterprise</code> và thắng!</td></tr>
    <tr><td><code>append</code> (nối thêm)</td><td>Nối thêm giá trị ngay cả khi header đã có (thành danh sách cách dấu phẩy hoặc nhiều dòng header).</td><td>Ghi thêm tên trạm trung gian vào <code>Via</code> hoặc thông tin vết.</td><td>Nối thêm vào header đơn trị như <code>X-User-Role</code> gây lỗi nhồi trùng header (đã gặp ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a>).</td></tr>
  </tbody>
</table>

<p><strong>Hai quy tắc của Kong 3.9 OSS bạn cần nắm rõ trước khi viết cấu hình đầu tiên:</strong></p>
<ul>
  <li><strong><code>request-transformer</code> không sinh UUID — hãy dùng plugin <code>correlation-id</code> cho <code>X-Request-Id</code>:</strong> Trong <code>kong:3.9</code> OSS, <code>add.headers</code> chỉ chèn được chuỗi cố định (giá trị tĩnh). Để tự sinh một mã UUID riêng cho từng request (hoặc giữ nguyên mã từ CDN gửi vào) cho <code>X-Request-Id</code>, hãy bật plugin mã nguồn mở có sẵn <strong><code>correlation-id</code></strong> — chúng ta sẽ thực hành kỹ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Bài 5.3 (Lần vết request phân tán)</a>.</li>
  <li><strong>Thứ tự chạy plugin dựa theo chỉ số ưu tiên (<code>priority</code>), không phải thứ tự ghi trong YAML:</strong> Ở pha request, Kong chạy plugin theo thứ tự <code>priority</code> giảm dần (số lớn hơn chạy trước). Các plugin xác thực (<code>jwt</code> ≈ 1450, <code>key-auth</code> ≈ 1250) chạy đầu tiên, tiếp đến là <code>request-size-limiting</code> (≈ 951), rồi mới tới <code>request-transformer</code> (≈ 801). Nhờ cơ chế priority này mà <code>request-size-limiting</code> thực sự <strong>đứng trước</strong> <code>request-transformer</code> (chặn gói tin quá cỡ trước khi parse JSON), và các header <code>X-Consumer-*</code> / <code>X-Authenticated-*</code> do plugin xác thực của Kong gắn vẫn sống sót nguyên vẹn miễn là bạn không đưa chúng vào <code>remove.headers</code>.</li>
</ul>

<h4>Bốn nguyên tắc thực chiến khi đụng vào header ở gateway</h4>
<ol>
  <li><strong>Luôn tẩy sạch header tin cậy ở cửa vào trước (header sanitization — làm sạch tiêu đề):</strong> Giống quy tắc chuyển danh tính JWT ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a>, hãy coi mọi header từ client là đầu vào không đáng tin. Nếu gateway gắn <code>X-Tenant-Tier</code> hay <code>X-Gateway-Verified</code>, bạn bắt buộc phải <strong>xoá bản do client gửi lên trước</strong> rồi mới đặt giá trị chính thức của gateway — không bao giờ chỉ dùng <code>add</code>.</li>
  <li><strong>Gỡ dấu vết công nghệ một chỗ ở cổng:</strong> Express mặc định trả <code>X-Powered-By: Express</code> nếu dev quên gọi <code>app.disable(&#39;x-powered-by&#39;)</code>, còn Tomcat/Spring hoặc container bên thứ ba có thể trả <code>Server</code> hay header gỡ lỗi <code>X-Db-Shard</code>. Xoá một lần ở tầng gateway tạo lưới an toàn đồng nhất cho cả Node.js lẫn Spring Boot.</li>
  <li><strong>Tuyệt đối không ghi đè mù quáng <code>Cache-Control</code>, <code>Vary</code> hay <code>Set-Cookie</code>:</strong> Gắn <code>X-Content-Type-Options: nosniff</code> hoặc <code>X-Frame-Options: DENY</code> bằng <code>add</code> ở cấp toàn cục thì an toàn vì route riêng vẫn tự ghi đè được. Ngược lại, áp lệnh ghi đè <code>Cache-Control: public, max-age=300</code> lên toàn gateway sẽ biến trang hồ sơ cá nhân (<code>private, no-store</code>) thành dữ liệu cache công khai! (Chi tiết cache ở gateway và <code>Vary</code> sẽ học kỹ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Bài 4.2</a>.)</li>
  <li><strong>Tôn trọng hop-by-hop header (header từng chặng theo chuẩn RFC 9110):</strong> Các header như <code>Connection</code>, <code>Keep-Alive</code>, <code>Transfer-Encoding</code>, <code>TE</code>, <code>Trailer</code>, <code>Proxy-Authorization</code> và <code>Upgrade</code> chỉ có nghĩa trên MỘT chặng mạng (client ↔ gateway), không truyền nguyên xi sang service phía sau. Gateway chuẩn (như Kong/Nginx) tự tách nhóm này để tránh làm hỏng khung truyền HTTP của upstream.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>add</code> thay vì <code>remove</code> + <code>add</code> (ép ghi đè) cho header tin cậy.</strong> Trong plugin <code>request-transformer</code> của Kong, <code>config.add.headers</code> có quy tắc rất chặt: <em>&quot;chỉ thêm header nếu nó chưa tồn tại&quot;.</em> Giả sử bạn cấu hình <code>add.headers: [&quot;X-Tenant-Tier:free&quot;]</code> với suy nghĩ mọi request đều bị gắn nhãn <code>free</code>. Kẻ tấn công chỉ việc tự gửi kèm <code>X-Tenant-Tier: enterprise</code> trong lệnh <code>curl</code> — Kong thấy header đã có sẵn nên bỏ qua bước <code>add</code> và chuyển thẳng chữ <code>enterprise</code> xuống backend! Demo 1 Pha 2 bên dưới tái hiện tận mắt đúng lỗ hổng này. Cách tránh: luôn liệt kê header tin cậy vào <code>remove.headers</code> trước (hoặc ghi đè vô điều kiện trong middleware) rồi mới thêm giá trị của gateway.</p></div>

<div class="note-ct"><strong>Tình huống giả định &quot;nếu… thì sao&quot; trên kiến trúc thật như cuongthai.com:</strong> Hãy tưởng tượng một hệ thống như <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose chạy Next.js + Express trên một VPS). Chuyện gì xảy ra nếu ai đó thêm một luật sửa header chung ở tầng nginx/gateway vô tình xoá hoặc ghi đè <code>Cache-Control</code> thành <code>public, max-age=300</code>? Cả Next.js lẫn Express đều không hề báo lỗi nào, nhưng Cloudflare đứng phía trước có thể bắt đầu cache luôn trang dữ liệu riêng tư của người dùng! Vì vậy, mỗi khi bạn thêm luật biến đổi header ở gateway hay proxy, hãy luôn kiểm bằng <code>curl -I</code> trên CẢ route công khai lẫn route riêng tư (<code>private, no-store</code>). (Xem thêm cách proxy quyết định cache tại <a href="/courses/nginx/learn?lessonSlug=nginx-5-2-cai-gi-duoc-cache">Nginx 5.2</a>.)</div>

<h4>Đổi đường dẫn và phương thức: <code>replace.uri</code>, <code>http_method</code> so với <code>strip_path</code></h4>
<p>Một nhu cầu biến đổi request cực kỳ phổ biến — và rất hay bị hỏi khi phỏng vấn — là viết lại đường dẫn (path rewrite) hoặc đổi phương thức HTTP trước khi đẩy xuống service. Bạn đã học <strong><code>strip_path: true</code></strong> ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1</a>: khi route khớp tiền tố <code>/api/v1</code> và bật <code>strip_path: true</code>, Kong tự cắt tiền tố để biến <code>/api/v1/bookings</code> thành <code>/bookings</code> mà không cần plugin nào. Chỉ dùng <strong><code>replace.uri</code></strong> của <code>request-transformer</code> khi việc cắt tiền tố không đủ (ví dụ route giữ <code>strip_path: false</code> trên đúng đường <code>/api/v1/bookings</code> nhưng cần chuyển sang <code>/bookings</code> hoặc <code>/internal/v2/reservations</code>), và chỉ dùng <strong><code>http_method</code></strong> khi client cũ gửi sai động từ HTTP (vd đổi <code>POST</code> sang <code>PUT</code> — và CHỈ gắn trên route đã khoá <code>methods: [&quot;POST&quot;]</code>, nếu không mọi request <code>GET</code> vào route đó cũng bị ép thành <code>PUT</code>). <em>(Đoạn cấu hình minh hoạ bên dưới — chưa chạy trên máy soạn:)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># Đổi POST /api/v1/bookings -&gt; PUT /bookings trên route đặt strip_path: false và đã khoá methods: [&quot;POST&quot;]</span>
<span class="tok-comment"># (Lưu ý: nếu chỉ cắt tiền tố /api/v1/* -&gt; /*, ưu tiên dùng strip_path: true của route ở Bài 1.1)</span>
- name: request-transformer
  config:
    http_method: PUT         <span class="tok-comment"># chỉ gắn trên route đã khoá methods: [&quot;POST&quot;] (nếu không, cả GET cũng bị ép thành PUT)</span>
    replace:
      uri: &quot;/bookings&quot;       <span class="tok-comment"># viết lại /api/v1/bookings thành /bookings trước khi gọi upstream</span></code></pre>

<h3>3. Đổi tên trường query và JSON body: cầu nối tạm cho client cũ và bẫy <code>Content-Length</code></h3>
<p>Hãy đặt mình vào một tình huống rất đời thực của đồ án nhóm / dự án <strong>LabFlow</strong> khi đi thực tập. Đội backend vừa nâng cấp <code>booking-service</code> (Spring Boot) sang chuẩn đặt tên <code>snake_case</code> sạch sẽ: tham số truy vấn <code>lab_code</code> và thân JSON gồm <code>room_id</code> + <code>slot_start</code>. Oái oăm là bản app di động cũ đang nằm trên máy của 200 sinh viên vẫn gọi <code>POST /api/v1/bookings?labCode=AI-01</code> với thân JSON kiểu camelCase <code>{&quot;roomId&quot;:&quot;LAB-A1&quot;,&quot;slotStart&quot;:&quot;2026-12-28T09:00:00Z&quot;}</code>. Cùng lúc đó, một bạn trong nhóm vô tình để Spring Boot trả thừa hai trường nội bộ — <code>internal_cost_vnd</code> (chi phí nội bộ) và <code>db_node</code> (tên máy CSDL) — trong phản hồi JSON (đúng chuẩn lỗ hổng <strong>OWASP API3:2023 – Broken Object Property Level Authorization</strong>, trước đây là <em>Excessive Data Exposure</em> ở bản 2019, nay gộp chung với Mass Assignment).</p>
<p>Thay vì phải hoàn tác cả bản phát hành Spring Boot hoặc để app của sinh viên lỗi 400 hàng loạt trong đêm, bạn dựng một <strong>cầu nối biến đổi tạm thời (compatibility bridge)</strong> ngay ở gateway:</p>
<ul>
  <li><strong>Chiều request vào:</strong> đổi tên query <code>labCode</code> → <code>lab_code</code>, đổi tên trường JSON cấp 1 <code>roomId</code> → <code>room_id</code> và <code>slotStart</code> → <code>slot_start</code>, đồng thời gắn thêm <code>source_channel: &quot;legacy-mobile-bridge&quot;</code> để đo trong log xem còn bao nhiêu máy cũ đang dùng cầu nối.</li>
  <li><strong>Chiều response ra:</strong> xoá ngay <code>internal_cost_vnd</code> và <code>db_node</code> làm lá chắn khẩn cấp trong lúc đội Spring Boot sửa lại DTO (Data Transfer Object — đối tượng dữ liệu trả về), kèm header cảnh báo ngừng hỗ trợ (<code>X-Deprecation-Warning</code>) ghi rõ ngày khai tử (chiến lược versioning và lịch khai tử học kỹ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">Bài 6.1</a>; phần thiết kế hình dạng phản hồi API xem thêm ở <a href="/courses/api-design/learn?lessonSlug=api-2-3-envelope">API Design 2.3</a>).</li>
</ul>

<h4>Chuyện gì diễn ra bên dưới khi gateway sửa JSON body?</h4>
<p>Sửa header chỉ chạm vài trăm byte rồi cho body chảy thẳng qua. <strong>Sửa body nặng hơn về bản chất</strong> vì gateway buộc phải chạy trọn quy trình 5 tầng trong RAM cho từng request/response:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Tắt/Giải nén dữ liệu</span><span class="lz-v">Nếu upstream trả về <code>Content-Encoding: gzip</code> hoặc <code>br</code>, gateway không thể đọc chuỗi byte nén như JSON! Nó phải gửi <code>Accept-Encoding: identity</code> xuống upstream (tắt nén nội bộ trên route đó) hoặc tốn CPU giải nén trước khi đọc. (Phần nén ở gateway học kỹ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Bài 4.3</a>.)</span></div>
  <div class="lz-layer"><span class="lz-k">2. Đệm toàn bộ Body (Buffering)</span><span class="lz-v">Chờ tới <em>byte cuối cùng</em> từ upstream rồi ôm trọn gói tin trong RAM của gateway. Mọi luồng chảy từng mẩu (như SSE chat AI) bị chặn đứng hoàn toàn!</span></div>
  <div class="lz-layer"><span class="lz-k">3. Giải mã JSON (Parse)</span><span class="lz-v">Chuyển mảng byte UTF-8 thành cây đối tượng trong bộ nhớ (<code>JSON.parse</code> / Lua <code>cjson</code>) — ngốn CPU và phình bộ nhớ heap gấp nhiều lần kích thước chuỗi gốc.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Thực hiện biến đổi</span><span class="lz-v">Đổi tên, thêm, thay thế hoặc xoá trường. Trên <code>kong:3.9</code> OSS, các plugin có sẵn chỉ xử lý trường phẳng cấp 1 (top-level).</span></div>
  <div class="lz-layer"><span class="lz-k">5. Đóng gói lại &amp; Tính lại khung</span><span class="lz-v">Chuyển ngược về mảng byte JSON và <strong>tính lại <code>Content-Length</code></strong> (hoặc chuyển sang <code>chunked</code>). Quên duy nhất bước này sẽ làm hỏng khung HTTP ngay lập tức!</span></div>
</div>

<h4>Giới hạn thật của <code>kong:3.9</code> OSS: <code>request-transformer</code> và <code>response-transformer</code></h4>
<p>Cả <strong><code>request-transformer</code></strong> lẫn <strong><code>response-transformer</code></strong> đều có sẵn trong bản mã nguồn mở <strong><code>kong:3.9</code></strong>, nhưng người mới hay kỳ vọng chúng làm được nhiều hơn thực tế:</p>
<ul>
  <li><strong><code>request-transformer</code> (OSS):</strong> hỗ trợ <code>remove</code>, <code>rename</code>, <code>replace</code>, <code>add</code>, <code>append</code> trên <code>headers</code>, <code>querystring</code> và các trường phẳng cấp 1 của <code>body</code> (JSON hoặc form-urlencoded), kèm <code>replace.uri</code> và <code>http_method</code>.</li>
  <li><strong><code>response-transformer</code> (OSS):</strong> hỗ trợ <code>remove</code>, <code>rename</code> (<strong>chỉ cho header</strong> — phần JSON không có <code>rename</code> trong bản OSS; muốn thay thế giá trị tĩnh thì dùng <code>remove</code> + <code>add</code>, còn đổi tên động phải sửa DTO ở service), <code>replace</code>, <code>add</code>, <code>append</code> trên <code>headers</code> và trường phẳng cấp 1 của <code>json</code>. Các phép đổi tên trường JSON lồng sâu, biến đổi từng phần tử trong mảng hay viết mẫu có điều kiện thuộc nhóm plugin thương mại <code>request-transformer-advanced</code> / <code>response-transformer-advanced</code> hoặc phải viết Lua bằng <code>post-function</code> — và trước khi định viết Lua, hãy đọc kỹ Mục 4 bên dưới!</li>
  <li><strong>Giới hạn ngầm của <code>client_body_buffer_size</code> (mặc định 8 KB):</strong> Trên Kong, <code>request-transformer</code> chỉ đọc và sửa được body trong bộ nhớ khi kích thước body nằm gọn trong <code>nginx_http_client_body_buffer_size</code> (mặc định <code>8k</code>). Nếu một body nặng 8–32 KB (dù vẫn dưới trần 32 KB của <code>request-size-limiting</code>), Nginx sẽ đẩy body ra tệp tạm trên đĩa, hàm <code>kong.request.get_raw_body()</code> báo lỗi / không đọc được trong RAM và <strong><code>request-transformer</code> âm thầm bỏ qua việc đổi tên trường body!</strong> Cách tránh: hoặc hạ trần <code>request-size-limiting</code> xuống <strong>≤ 8 KB</strong> cho route cầu nối, hoặc nâng <code>nginx_http_client_body_buffer_size</code> (biến môi trường <code>KONG_NGINX_HTTP_CLIENT_BODY_BUFFER_SIZE</code>) ≥ trần <code>request-size-limiting</code> (vd <code>32k</code>) và kiểm thử bằng payload cận trần trước khi đưa lên thật.</li>
  <li><strong>Phải đi cặp với <code>request-size-limiting</code>:</strong> Nhờ cơ chế priority của Kong (<code>request-size-limiting</code> ≈ 951 &gt; <code>request-transformer</code> ≈ 801), gắn <code>request-size-limiting</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Bài 3.4</a>) đảm bảo gói tin quá cỡ bị chặn <em>trước</em> bước parse JSON để kẻ xấu không thể ném gói 50 MB làm tràn RAM gateway.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa JSON body trong gateway tự viết nhưng quên tính lại <code>Content-Length</code> (hoặc cố sửa response đang nén gzip).</strong> Cần phân biệt rõ ngay từ đầu: <strong>plugin <code>request-transformer</code> / <code>response-transformer</code> của Kong tự động xử lý và tính lại <code>Content-Length</code></strong>; bẫy này dành cho các gateway hoặc middleware proxy tự viết (Node.js, Go, Express middleware tự dựng…). Giả sử upstream trả chuỗi JSON dài 37 byte kèm header <code>Content-Length: 37</code>, còn middleware Node của bạn chèn thêm trường <code>compat_bridge</code> làm body mới phình lên 147 byte — nhưng lại chép y nguyên <code>Content-Length: 37</code> cũ sang. Hai triệu chứng khác nhau sẽ xảy ra tuỳ phía client:</p>
<ul>
  <li><strong>Triệu chứng 1 — Lỗi khung HTTP/1.1 (<code>HPE_INVALID_CONSTANT</code>):</strong> Trên kết nối <code>keep-alive</code> dùng lại, bộ phân tích chặt như <code>llhttp</code> của Node đọc 37 byte đầu cho response số 1 rồi đem byte thứ 38 trở đi ra phân tích như dòng đầu của response số 2, làm nổ lỗi <code>HPE_INVALID_CONSTANT</code>.</li>
  <li><strong>Triệu chứng 2 — Chuỗi JSON bị cắt cụt (<code>SyntaxError</code>):</strong> Client đọc đúng 37 byte như khai báo trong <code>Content-Length</code> cũ sẽ nhận về chuỗi cụt đuôi (<code>{&quot;booking_id&quot;:&quot;BK-901&quot;,&quot;status&quot;:&quot;ok&quot;,</code>) và văng <code>SyntaxError</code> khi gọi <code>JSON.parse()</code>.</li>
</ul>
<p>Nửa sau của bẫy: nếu upstream nén response bằng <code>gzip</code> mà middleware tự viết đem byte nén đi <code>JSON.parse()</code>, việc giải mã sẽ vỡ hoặc trả <code>502</code>. Luôn gửi <code>Accept-Encoding: identity</code> (hoặc giải nén trước khi sửa) và LUÔN tính lại <code>Content-Length</code> bằng đúng số byte UTF-8 (<code>Buffer.byteLength</code>)!</p></div>

<h3>4. Khi nào KHÔNG nên biến đổi ở gateway?</h3>
<p>Vì plugin gateway trông quá tiện — &quot;sửa mỗi tệp YAML là xong, khỏi deploy lại Java hay Node!&quot; — rất nhiều đội sa vào phản mẫu <strong>&quot;Gateway thông minh quá mức&quot; (Smart Gateway / ESB anti-pattern)</strong>. Nguyên tắc kinh điển của Sam Newman trong kiến trúc microservice nói rất gọn: <strong>&quot;Smart endpoints and dumb pipes&quot;</strong> (đầu cuối thông minh, đường ống đơn giản). Gateway là đường ống; các service mới là đầu cuối thông minh.</p>
<p>Trước khi thêm bất kỳ luật biến đổi nào vào Kong, hãy đối chiếu bảng quyết định này:</p>

<table>
  <thead>
    <tr><th>Việc cần làm</th><th>Làm ở Gateway?</th><th>Vì sao — và nên đặt ở đâu cho đúng</th></tr>
  </thead>
  <tbody>
    <tr><td>Xoá <code>X-Powered-By</code>, <code>Server</code>, header giả <code>X-Internal-*</code>; thêm <code>X-Content-Type-Options</code> (transformer) / <code>X-Request-Id</code> (plugin <code>correlation-id</code>)</td><td><strong>Nên</strong></td><td>Nhu cầu hạ tầng dùng chung mọi service; chỉ sửa header, không đệm body, gần như 0 độ trễ.</td></tr>
    <tr><td>Đổi tên tạm 1–2 trường phẳng cho app di động cũ (có ngày khai tử rõ ràng)</td><td><strong>Nên (tạm thời)</strong></td><td>Mua thêm 2–6 tuần cho người dùng cập nhật app mà không đóng băng backend. Xoá ngay khi lưu lượng cũ về 0.</td></tr>
    <tr><td>Xoá khẩn cấp 1 trường cấp 1 lỡ lộ (vd <code>db_node</code>)</td><td><strong>Nên (chữa cháy)</strong></td><td>Cầm máu rò rỉ dữ liệu trong vài phút trong lúc đội backend mở PR sửa đúng DTO ở service.</td></tr>
    <tr><td><strong>Logic nghiệp vụ</strong> (tính giảm giá, kiểm tra quyền đặt phòng, quy tắc hoá đơn, tra CSDL)</td><td><strong>KHÔNG</strong></td><td>YAML/Lua trong gateway thiếu unit test, thiếu kiểm kiểu TypeScript/Java và xé nhỏ luật nghiệp vụ ra hai kho mã. Phải để ở Express / Spring Boot!</td></tr>
    <tr><td><strong>Biến đổi JSON lồng sâu</strong> hoặc duyệt mảng hàng nghìn phần tử</td><td><strong>KHÔNG</strong></td><td>Ép đệm toàn bộ body vào RAM, đội độ trễ (Demo 3 đo thực tế chậm ~3,2 lần với JSON 2,25 MB) và cực khó bảo trì. Sửa ở serializer của service hoặc BFF.</td></tr>
    <tr><td><strong>Tải lên/tải xuống tệp lớn hoặc luồng SSE / chat AI stream</strong></td><td><strong>KHÔNG</strong></td><td>Đệm response phá huỷ hoàn toàn luồng stream — biến chat chữ chạy dần thành &quot;stream giả&quot; dồn hết về cùng 1 mili-giây cuối (Demo 3 Pha 2 chứng minh tận mắt!).</td></tr>
    <tr><td><strong>Gộp và định dạng lại dữ liệu từ 3–5 microservice</strong> cho một màn hình di động</td><td><strong>KHÔNG</strong></td><td>Đừng nhồi điều phối nhiều service vào plugin gateway — hãy dựng dịch vụ <strong>Backend-for-Frontend (BFF)</strong> (học kỹ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Bài 4.4</a>; tầm kiến trúc sẽ học kỹ ở <a href="/courses/software-architecture">Software Architecture</a>).</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — &quot;băng keo tạm&quot; sống dai ba năm trong Kong (phản mẫu ESB / Smart Gateway).</strong> Một nhóm đổi tên <code>roomId</code> → <code>room_id</code> ở Kong &quot;chỉ hai tuần thôi&quot;, quên ghi ngày gỡ, rồi suốt một năm tiếp theo nhồi thêm 14 luật đổi tên trường, gán giá trị mặc định và đoạn Lua chắp vá. Tới lúc lỗi 2 giờ sáng, không ai hiểu vì sao log ở Spring Boot lại khác hẳn gói JSON mà app di động gửi lên! Mỗi khi đặt một luật biến đổi body ở Kong, bắt buộc phải gắn kèm một ticket ghi ngày khai tử (sunset date) và bộ đếm xem còn bao nhiêu client cũ đang đi qua cầu nối đó để xoá cho dứt điểm.</p></div>

<div class="note-ct"><strong>Liên hệ thực tế với giới hạn RAM và stream của cuongthai.com:</strong> Trên <code>cuongthai.com</code>, toàn bộ hệ thống chạy trên một VPS 6 GB RAM sau Cloudflare (Cloudflare tự cắt request chờ quá ~100–125 giây bằng mã <code>524</code>). Khi đo thật các cổng LLM của hệ thống, từng xuất hiện hiện tượng &quot;stream giả&quot;: cả trăm mẩu (chunk) dồn về <em>cùng một mili-giây</em>, giao thức là stream nhưng người dùng không thấy chữ chạy dần. Đúng triệu chứng đó xảy ra nếu bạn vô tình bật plugin đệm toàn bộ body trên route streaming! Giữ route stream và route xuất dữ liệu lớn <em>sạch bóng</em> biến đổi body giúp bảo vệ cả trải nghiệm người dùng lẫn 6 GB RAM của VPS.</div>

<h3>5. Chạy thử từng bước: tự tay biến đổi header, đổi tên JSON và đo cái giá của buffering</h3>
<p>Cả ba demo bên dưới đều chạy thật trên <code>127.0.0.1</code> bằng Node.js thuần (<code>node:http</code> + <code>fetch</code>), không cần cài thêm gói nào. Mọi khối <code>.out</code> được chép nguyên văn từ lần chạy thật trên máy soạn (macOS arm64; Demo 1 trên <strong>Node v22.23.3</strong>, Demo 2–3 trên <strong>Node v26.8.1</strong> — số đo thời gian ở Demo 3 là kết quả một lần chạy và máy bạn sẽ khác).</p>

<h4>Demo 1 — Biến đổi Header Request/Response và Bẫy bảo mật <code>add</code> vs. <code>remove + add</code> (ép ghi đè)</h4>
<p><code>chay/api-gateway-4-1-bien-doi/01-header-transform-va-bay-add-vs-replace.mjs</code> bật hai gateway mini — <code>safeGateway (:21440)</code> và <code>buggyGateway (:21441)</code> — trước <code>rooms-service (:21442)</code>. Hãy chú ý <code>safeGateway</code> chạy đúng thứ tự <code>remove → rename → remove+add (ép ghi đè) → add → append</code> và giữ nguyên <code>Cache-Control</code>, còn <code>buggyGateway</code> dùng kiểu <code>add</code> cho <code>X-Tenant-Tier</code> và ghi đè mù quáng <code>Cache-Control</code>. Lưu ý: phép gán vô điều kiện trong JS (<code>h[&#39;x-tenant-tier&#39;] = &#39;free&#39;</code>) mô phỏng hành vi tương đương cặp <strong><code>remove + add</code></strong> của Kong — KHÔNG phải <code>replace</code> của Kong (vốn chỉ ghi đè khi header đã tồn tại):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-4-1-bien-doi/01-header-transform-va-bay-add-vs-replace.mjs</span>
<span class="tok-comment">// (a) REMOVE: xoá mọi header nội bộ mà client không được phép tự gửi</span>
delete h[&#39;x-internal-role&#39;];
delete h[&#39;x-debug-bypass&#39;];

<span class="tok-comment">// (b) RENAME: đổi tên header cũ của client mobile sang tên chuẩn mới</span>
if (h[&#39;x-legacy-client&#39;] !== undefined) {
  h[&#39;x-client-app&#39;] = h[&#39;x-legacy-client&#39;];
  delete h[&#39;x-legacy-client&#39;];
}

<span class="tok-comment">// (c) REMOVE+ADD (ép ghi đè vô điều kiện — tương đương cặp remove + add của Kong,</span>
<span class="tok-comment">// KHÁC với replace của Kong vốn chỉ ghi khi header đã tồn tại)</span>
h[&#39;x-tenant-tier&#39;] = &#39;free&#39;;
h[&#39;x-gateway-env&#39;] = &#39;labflow-gw-prod&#39;;

<span class="tok-comment">// (d) ADD (chỉ thêm nếu chưa có; lưu ý Kong request-transformer OSS chỉ thêm giá trị tĩnh —</span>
<span class="tok-comment">// để tự sinh UUID cho X-Request-Id, trên Kong dùng plugin correlation-id)</span>
if (!h[&#39;x-request-id&#39;]) {
  h[&#39;x-request-id&#39;] = &#39;gw-&#39; + crypto.randomUUID().slice(0, 8);
}

<span class="tok-comment">// (e) APPEND: nối thêm trạm trung gian vào Via</span>
h[&#39;via&#39;] = h[&#39;via&#39;] ? &#96;&#36;{h[&#39;via&#39;]}, 1.1 labflow-gw&#96; : &#39;1.1 labflow-gw&#39;;</code></pre>

<p>Chạy Demo 1 (đo trên máy soạn: macOS arm64, Node v22.23.3):</p>

<pre><code class="language-bash">node chay/api-gateway-4-1-bien-doi/01-header-transform-va-bay-add-vs-replace.mjs</code></pre>

<div class="out">=== DEMO 1: BIEN DOI HEADER REQUEST/RESPONSE VA BAY ADD vs REMOVE+ADD ===

[Pha 1] Safe Gateway (remove + rename + remove+add + append):
  Upstream nhan x-internal-role : null
  Upstream nhan x-tenant-tier   : free
  Upstream nhan x-legacy-client : null
  Upstream nhan x-client-app    : labflow-mobile-1.2
  Upstream nhan x-gateway-env   : labflow-gw-prod
  Upstream nhan via             : 1.1 edge-cdn, 1.1 labflow-gw
  Client nhan x-powered-by      : null
  Client nhan server            : null
  Client nhan x-db-shard        : null
  Client nhan x-content-type-opt: nosniff
  Client nhan x-frame-options   : DENY
  Client nhan cache-control     : public, max-age=30

[Pha 2] Bay ADD thay vi REMOVE+ADD (ep ghi de) + nuot Cache-Control tren /api/v1/profile:
  Buggy Gateway -&gt; tier=enterprise | role=superadmin | cache-control=public, max-age=300 | x-powered-by=Express 5.0-internal
  Safe Gateway  -&gt; tier=free | role=null | cache-control=private, no-store | x-powered-by=null</div>

<p>Đặt hai dòng Pha 2 cạnh nhau để thấy ngay hậu quả: cùng một request có cài sẵn header giả đánh vào <code>/api/v1/profile</code>, <code>Buggy Gateway</code> để lọt cả <code>tier=enterprise</code> lẫn <code>role=superadmin</code> xuống backend, để lộ <code>Express 5.0-internal</code>, VÀ biến trang hồ sơ cá nhân thành <code>public, max-age=300</code>! Trong khi đó, <code>Safe Gateway</code> chặn sạch cả bốn lỗi trong một lượt.</p>

<h4>Demo 2 — Đổi tên trường Query/JSON, gỡ dữ liệu nội bộ và Bẫy lệch <code>Content-Length</code></h4>
<p><code>chay/api-gateway-4-1-bien-doi/02-doi-ten-truong-json-va-an-du-lieu.mjs</code> nối request app cũ (<code>?labCode=AI-01</code>, <code>roomId</code>, <code>slotStart</code>) sang <code>booking-service (:21445)</code> chỉ nhận <code>snake_case</code>, xoá <code>internal_cost_vnd</code> và <code>db_node</code> ở chiều trả về, tính lại <code>Content-Length</code>, rồi cho thấy tận mắt điều gì xảy ra ở <code>brokenClGateway (:21444)</code> khi quên cập nhật <code>Content-Length</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-4-1-bien-doi/02-doi-ten-truong-json-va-an-du-lieu.mjs</span>
<span class="tok-comment">// Biến đổi JSON response: bỏ trường nội bộ + thêm trường tương thích tạm cho app cũ</span>
const jsonOut = JSON.parse(upstream.body.toString(&#39;utf8&#39;));
delete jsonOut.internal_cost_vnd;
delete jsonOut.db_node;
jsonOut.compat_bridge = &#39;v1-to-v2-sunset-2027-03&#39;;

const outBuf = Buffer.from(JSON.stringify(jsonOut), &#39;utf8&#39;);
const resHeaders = { ...upstream.headers };
<span class="tok-comment">// BẮT BUỘC cập nhật Content-Length khớp độ dài byte mới</span>
resHeaders[&#39;content-length&#39;] = String(outBuf.length);
resHeaders[&#39;x-deprecation-warning&#39;] = &#39;Use room_id/slot_start before 2027-03-01&#39;;</code></pre>

<p>Chạy Demo 2 (đo trên máy soạn: macOS arm64, Node v26.8.1):</p>

<pre><code class="language-bash">node chay/api-gateway-4-1-bien-doi/02-doi-ten-truong-json-va-an-du-lieu.mjs</code></pre>

<div class="out">=== DEMO 2: DOI TEN TRUONG JSON/QUERY, AN DU LIEU NOI BO VA BAY CONTENT-LENGTH ===

1. App cu goi thang booking-service (khong qua cau noi):
   HTTP 400 -&gt; {&quot;error&quot;:&quot;VALIDATION_FAILED&quot;,&quot;message&quot;:&quot;Expected snake_case fields: room_id, slot_start&quot;,&quot;receivedKeys&quot;:[&quot;roomId&quot;,&quot;slotStart&quot;]}

2. App cu di qua Gateway bien doi (doi ten + go truong noi bo + tinh lai Content-Length):
   HTTP 200 | content-length=212 | warning=Use room_id/slot_start before 2027-03-01
   Body nhan duoc  : {&quot;booking_id&quot;:&quot;BK-901&quot;,&quot;lab_code&quot;:&quot;AI-01&quot;,&quot;room_id&quot;:&quot;LAB-A1&quot;,&quot;room_name&quot;:&quot;AI Robotics Lab B2&quot;,&quot;slot_start&quot;:&quot;2026-12-28T09:00:00Z&quot;,&quot;source_channel&quot;:&quot;legacy-mobile-bridge&quot;,&quot;compat_bridge&quot;:&quot;v1-to-v2-sunset-2027-03&quot;}
   Con internal_cost_vnd? false | Con db_node? false

3. Bay quen cap nhat Content-Length sau khi sua JSON body:
   Node HTTP client (llhttp) bi hong khung : HPE_INVALID_CONSTANT (Parse Error: Expected HTTP/, RTSP/ or ICE/)
   Client chi doc 37 byte theo CL cu -&gt; &quot;{&quot;booking_id&quot;:&quot;BK-901&quot;,&quot;status&quot;:&quot;ok&quot;,&quot;
   JSON.parse ket qua                     : THAT BAI (SyntaxError: Expected double-quoted property name in JSON at position 37 (line 1 column 38))</div>

<p>Nhìn mục 3 của kết quả (đây là lỗi gặp ở gateway/middleware Node.js tự viết — nhớ rằng plugin Kong tự tính lại <code>Content-Length</code>): quên cập nhật đúng MỘT header gây ra hai triệu chứng tách biệt — bộ phân tích chặt như <code>llhttp</code> của Node trên kết nối keep-alive huỷ luôn socket với lỗi <code>HPE_INVALID_CONSTANT</code> vì phần byte dư tràn sang khung gói tiếp theo, còn client đọc đúng 37 byte theo khai báo thì nhận chuỗi JSON cụt đuôi và văng <code>SyntaxError</code> ở <code>JSON.parse</code>.</p>

<h4>Demo 3 — Đo cái giá thật của việc đệm body (JSON 2,25 MB và phá hỏng luồng SSE stream)</h4>
<p><code>chay/api-gateway-4-1-bien-doi/03-chi-phi-buffering-va-khi-nao-khong-nen.mjs</code> đặt <code>streamGateway (:21447)</code> (chỉ sửa header + <code>proxyRes.pipe(res)</code>) cạnh <code>bufferGateway (:21448)</code> (đệm trọn response để parse/lọc JSON) trên một gói xuất 2,25 MB (12.000 dòng đặt phòng) và một luồng Server-Sent Events 3 mẩu (<code>/ai-stream</code>, cách nhau 80 ms):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-4-1-bien-doi/03-chi-phi-buffering-va-khi-nao-khong-nen.mjs</span>
<span class="tok-comment">// Gateway A: CHỈ biến đổi header + pipe thẳng stream (KHÔNG đệm body vào RAM)</span>
const headers = { ...proxyRes.headers };
delete headers[&#39;x-powered-by&#39;];
headers[&#39;x-gateway-mode&#39;] = &#39;header-only-stream&#39;;
res.writeHead(proxyRes.statusCode, headers);
proxyRes.pipe(res);</code></pre>

<p>Chạy Demo 3 (đo trên máy soạn: macOS arm64, Node v26.8.1 — một lần chạy; máy bạn sẽ ra con số khác):</p>

<pre><code class="language-bash">node chay/api-gateway-4-1-bien-doi/03-chi-phi-buffering-va-khi-nao-khong-nen.mjs</code></pre>

<div class="out">=== DEMO 3: CHI PHI BUFFERING BODY LON (2.25 MB JSON) &amp; PHA STREAM ===
Moi truong do: Node v26.8.1, darwin arm64 (mot lan chay)

[Pha 1] Tai payload JSON 2.25 MB x 15 luot:
  Header-only passthrough (pipe)     : avg=5.5 ms | max=6.7 ms
  Full-body buffer + JSON transform  : avg=17.4 ms | max=19.1 ms (~3.2x cham hon)

[Pha 2] Luong SSE 3 chunk cach nhau 80ms (/ai-stream):
  Header-only passthrough (tong 162ms):
    t=2ms -&gt; {&quot;chunk&quot;:1,&quot;text&quot;:&quot;Dang kiem tra l...
    t=82ms -&gt; {&quot;chunk&quot;:2,&quot;text&quot;:&quot;Phong B2 trong ...
    t=162ms -&gt; {&quot;chunk&quot;:3,&quot;text&quot;:&quot;Hoan tat goi y....
  Full-body buffer gateway (tong 161ms — &quot;stream gia&quot;, don het ve cuoi!):
    t=161ms -&gt; {&quot;chunk&quot;:1,&quot;text&quot;:&quot;Dang kiem tra l...
    t=161ms -&gt; {&quot;chunk&quot;:2,&quot;text&quot;:&quot;Phong B2 trong ...
    t=161ms -&gt; {&quot;chunk&quot;:3,&quot;text&quot;:&quot;Hoan tat goi y....</div>

<p>Đọc kỹ hai con số biết nói này:</p>
<ul>
  <li><strong>Pha 1:</strong> Ngay cả khi chạy cục bộ trên cùng máy, việc đệm + parse + duyệt mảng 12.000 phần tử JSON ở gateway đẩy độ trễ trung bình từ <strong>5,5 ms → 17,4 ms (chậm hơn ~3,2 lần)</strong> — và khi 50 người dùng gọi cùng lúc, việc ôm 50 bản sao chuỗi 2,25 MB + cây đối tượng JSON trong RAM gateway có thể bóp nghẹt toàn bộ các route khác!</li>
  <li><strong>Pha 2:</strong> Với <code>streamGateway</code>, người dùng thấy mẩu 1 lúc <strong>2 ms</strong>, mẩu 2 lúc <strong>82 ms</strong>, mẩu 3 lúc <strong>162 ms</strong>. Với <code>bufferGateway</code>, người dùng nhìn màn hình trắng suốt 161 ms rồi cả 3 mẩu mới nổ ra cùng lúc tại <strong><code>t=161ms</code></strong> — đúng kiểu &quot;stream giả&quot; chỉ vì gắn nhầm bước đệm body lên route streaming!</li>
</ul>

<h4>Cách làm tương ứng trên <code>kong:3.9</code> OSS (tệp <code>kong.yml</code> khai báo + lệnh <code>curl</code>)</h4>
<p><em>(Lưu ý: đoạn này chưa chạy trên máy soạn — máy soạn không có Docker và Kong nên không kèm khối <code>.out</code>; hành vi tương đương về làm sạch header, đổi tên trường và ẩn dữ liệu nội bộ đã chạy thật ở Demo 1 và Demo 2 phía trên.)</em></p>
<p><strong>Quy tắc sống còn của Kong — plugin cùng tên ở cấp hẹp hơn THẮNG hẳn, KHÔNG gộp (merge):</strong> Trong Kong, khi cùng một plugin (như <code>request-transformer</code> hay <code>response-transformer</code>) vừa gắn ở cấp toàn cục (global) vừa gắn ở cấp route, Kong chỉ chạy <strong>duy nhất bản cấp route</strong> và bỏ qua hoàn toàn bản toàn cục — không trộn cấu hình hai nơi lại! Vì vậy, trên route <code>bookings-legacy-v1-bridge</code> bên dưới, ta BẮT BUỘC phải lặp lại đầy đủ danh sách <code>remove.headers</code>, <code>add.headers</code> và <code>append.headers</code> toàn cục trong plugin cấp route (nếu không lặp lại thì <code>X-Internal-Role</code> hay <code>X-Powered-By</code> sẽ lọt nguyên xi qua route đó).</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS DB-less (_format_version: &quot;3.0&quot;)</span>
<span class="tok-comment"># Làm sạch header toàn cục + cầu nối đổi tên trường tạm ở đúng 1 route</span>
<span class="tok-comment"># (chưa chạy trên máy soạn — bạn tự chạy bằng Docker với ảnh kong:3.9)</span>
<span class="tok-comment"># Lưu ý: để tự sinh UUID cho X-Request-Id, bật plugin OSS correlation-id (Bài 5.3)</span>
_format_version: &quot;3.0&quot;

<span class="tok-comment"># Plugin toàn cục: áp cho mọi route KHÔNG gắn transformer riêng (không đệm body!)</span>
plugins:
  - name: request-transformer
    config:
      remove:
        headers:
          - X-Internal-Role
          - X-Debug-Bypass
          - X-Tenant-Tier
      add:
        headers:
          - &quot;X-Gateway-Env:labflow-gw-prod&quot;
      append:
        headers:
          - &quot;Via:1.1 labflow-kong&quot;

  - name: response-transformer
    config:
      remove:
        headers:
          - X-Powered-By
          - Server
          - X-Db-Shard
      add:
        headers:
          - &quot;X-Content-Type-Options:nosniff&quot;
          - &quot;X-Frame-Options:DENY&quot;
          - &quot;Referrer-Policy:no-referrer&quot;

services:
  - name: booking-service
    url: http://booking-service:8080
    routes:
      <span class="tok-comment"># Cầu nối tạm CHỈ gắn riêng cho app di động cũ (khai tử: 2027-03-01)</span>
      - name: bookings-legacy-v1-bridge
        paths: [&quot;/api/v1/bookings&quot;]
        methods: [&quot;POST&quot;]
        strip_path: false
        plugins:
          <span class="tok-comment"># Khoá trần &lt;= 8 KB để nằm gọn trong client_body_buffer_size mặc định (8k) của Kong</span>
          <span class="tok-comment"># Nếu nâng trần lên (vd 32 KB), nhớ đặt thêm KONG_NGINX_HTTP_CLIENT_BODY_BUFFER_SIZE=32k</span>
          - name: request-size-limiting
            config:
              allowed_payload_size: 8
              size_unit: kilobytes
          <span class="tok-comment"># Plugin cùng tên ở cấp route ĐÈ HẲN plugin toàn cục (không merge) -&gt; phải lặp lại danh sách header toàn cục!</span>
          - name: request-transformer
            config:
              remove:
                headers:
                  - X-Internal-Role
                  - X-Debug-Bypass
                  - X-Tenant-Tier
              rename:
                headers:
                  - &quot;X-Legacy-Client:X-Client-App&quot;
                querystring:
                  - &quot;labCode:lab_code&quot;
                body:
                  - &quot;roomId:room_id&quot;
                  - &quot;slotStart:slot_start&quot;
              add:
                headers:
                  - &quot;X-Gateway-Env:labflow-gw-prod&quot;
                body:
                  - &quot;source_channel:legacy-mobile-bridge&quot;
              append:
                headers:
                  - &quot;Via:1.1 labflow-kong&quot;
          <span class="tok-comment"># response-transformer cấp route cũng đè hẳn bản toàn cục -&gt; lặp lại luật header bảo mật!</span>
          - name: response-transformer
            config:
              remove:
                headers:
                  - X-Powered-By
                  - Server
                  - X-Db-Shard
                json:
                  - internal_cost_vnd
                  - db_node
              add:
                headers:
                  - &quot;X-Content-Type-Options:nosniff&quot;
                  - &quot;X-Frame-Options:DENY&quot;
                  - &quot;Referrer-Policy:no-referrer&quot;
                  - &quot;X-Deprecation-Warning:Use room_id/slot_start before 2027-03-01&quot;
                json:
                  - &quot;compat_bridge:v1-to-v2-sunset-2027-03&quot;

  <span class="tok-comment"># Route streaming: KHÔNG gắn plugin sửa body để từng chunk chảy mượt!</span>
  - name: ai-assistant-service
    url: http://ai-assistant:3005
    routes:
      - name: ai-stream-route
        paths: [&quot;/api/v1/ai/stream&quot;]
        strip_path: false</code></pre>

<p>Khi chạy <code>kong:3.9</code> bằng Docker với <code>KONG_DATABASE=off</code> và gắn <code>kong.yml</code> (từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a>), bạn kiểm thử bằng lệnh <code>curl</code> sau trên máy mình (chưa chạy trên máy soạn):</p>

<pre><code class="language-bash"><span class="tok-comment"># Gửi request kiểu app cũ + cài sẵn header giả vào Kong 3.9 chạy ở cổng 8000</span>
curl -i -X POST &quot;http://127.0.0.1:8000/api/v1/bookings?labCode=AI-01&quot; &#92;
  -H &quot;Content-Type: application/json&quot; &#92;
  -H &quot;X-Legacy-Client: labflow-mobile-1.2&quot; &#92;
  -H &quot;X-Internal-Role: superadmin&quot; &#92;
  -d &#39;{&quot;roomId&quot;:&quot;LAB-A1&quot;,&quot;slotStart&quot;:&quot;2026-12-28T09:00:00Z&quot;}&#39;</code></pre>

<p><strong>Kết quả kỳ vọng (chưa chạy trên máy soạn — bạn tự chạy với tệp <code>kong.yml</code> đã sửa ở trên và đối chiếu):</strong> Vì hai plugin cấp route đã lặp lại đầy đủ luật header toàn cục và gói tin nằm gọn trong bộ đệm <code>8k</code>, kỳ vọng Kong sẽ gỡ <code>X-Internal-Role</code>, gắn <code>X-Gateway-Env</code>/<code>Via</code>, đồng thời đổi <code>labCode</code> → <code>lab_code</code> và <code>roomId</code>/<code>slotStart</code> → <code>room_id</code>/<code>slot_start</code> để service Spring Boot chấp nhận và trả <code>HTTP 200 OK</code>. Ở response header, bạn cần đối chiếu xem đã có <code>X-Content-Type-Options: nosniff</code>, <code>X-Frame-Options: DENY</code>, <code>Referrer-Policy: no-referrer</code> và <code>X-Deprecation-Warning</code> hay chưa, còn <code>X-Powered-By</code>, <code>Server</code> và <code>X-Db-Shard</code> của upstream đã mất chưa — và trong JSON trả về, <code>internal_cost_vnd</code> và <code>db_node</code> đã bị lọc trong khi <code>compat_bridge</code> xuất hiện. Lưu ý nhỏ: các header do chính Kong tự thêm (như <code>Via: kong/3.9.x</code> hoặc <code>X-Kong-Proxy-Latency</code>) được điều khiển riêng qua cấu hình <code>headers</code> của Kong (đặt biến môi trường <code>KONG_HEADERS=off</code> nếu muốn ẩn luôn phiên bản Kong).</p>

<h3>6. Góc kẻ xấu, sự cố thật và cách phòng thủ</h3>
<p>Có ba kiểu tấn công hay đánh thẳng vào lớp biến đổi ở gateway:</p>
<ul>
  <li><strong>Giả mạo header qua luật <code>add</code>-only hoặc header ghi đè đặc thù của framework/proxy:</strong> Ngoài <code>X-Tenant-Tier</code> hay <code>X-User-Role</code>, kẻ xấu còn dò các header ghi đè khiến gateway và backend hiểu lệch nhau về cùng một request. Hai ví dụ cụ thể: (1) nếu service <strong>Express</strong> gắn middleware <code>method-override</code> (cấu hình đọc <code>X-HTTP-Method-Override</code> cho <code>POST</code> hoặc <code>GET</code>), kẻ tấn công gửi <code>GET /public/bookings/901</code> (hoặc <code>POST</code>) kèm header <code>X-HTTP-Method-Override: DELETE</code> — gateway kiểm quyền theo <code>GET</code>/<code>POST</code> nên cho qua, còn Express đổi <code>req.method</code> sang <code>DELETE</code> và xoá luôn bản ghi; (2) nếu backend chạy <strong>IIS hoặc Symfony</strong> được bật chế độ tin <code>X-Original-URL</code> hay <code>X-Rewrite-URL</code>, kẻ tấn công gửi <code>GET /public</code> kèm <code>X-Original-URL: /admin/users</code> — gateway thấy <code>/public</code> là đường công khai nên cho đi, còn backend lại định tuyến nội bộ sang <code>/admin/users</code>! Hãy xoá sạch mọi header ghi đè mà stack của bạn không cố ý sử dụng.</li>
  <li><strong>API3:2023 – Broken Object Property Level Authorization (trước đây là Excessive Data Exposure):</strong> Lọc <code>internal_cost_vnd</code> ở gateway chặn được vết rò trước mắt, nhưng hãy nhớ: nếu một service nội bộ khác gọi thẳng <code>booking-service</code> (hoặc một route mới quên gắn plugin), trường đó vẫn bị lộ. Hãy coi lọc JSON ở gateway là <em>băng cầm máu khẩn cấp</em>, còn cách chữa tận gốc luôn là sửa DTO ngay trong mã Node.js / Spring Boot.</li>
  <li><strong>Làm cạn RAM bằng biến đổi body:</strong> Gắn <code>request-transformer</code> hoặc <code>response-transformer</code> xử lý JSON lên một route không có trần kích thước cho phép kẻ tấn công ném gói JSON nhiều megabyte làm phình bộ nhớ heap lúc parse — luôn kẹp chặt <code>request-size-limiting</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Bài 3.4</a>) đứng trước!</li>
</ul>

<div class="callout danger"><p><strong>Phép loại suy về thay đổi toàn cục thiếu cửa kiểm — Meta (04/10/2021) &amp; cuongthai.com (02/07/2026):</strong> Cần nói rõ cả hai sự cố thật này <em>không phải</em> lỗi của transformer — theo báo cáo kỹ thuật chính thức của Meta, một lệnh bảo trì định kỳ đã cắt kết nối mạng xương sống khi công cụ kiểm có lỗi nên không chặn lại, dẫn tới DNS tự rút quảng bá BGP; còn trên <code>cuongthai.com</code> (02/07/2026), một bản build dựng dở thiếu route <code>/api/v1/gifs</code> gây trả 404 tới khi bổ sung smoke-test sau deploy. Ta nhắc hai sự cố này như một <strong>phép loại suy về sức công phá của thay đổi toàn cục không có cửa kiểm tự động</strong>. Hãy hình dung <em>tình huống giả định</em> tương ứng ở API Gateway: chỉ một lỗi gõ nhầm trong luật <code>request-transformer</code> hay <code>response-transformer</code> gắn ở cấp <strong>toàn cục (global)</strong> (vd xoá nhầm <code>Authorization</code> / <code>Set-Cookie</code> hoặc ghi đè <code>Cache-Control</code> trên mọi route) sẽ chạm tới <em>toàn bộ service cùng một lúc</em> và làm gãy đăng nhập hoặc hỏng cache cả hệ thống nếu không có smoke-test trên staging chặn trước!</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Khoanh phạm vi hẹp nhất có thể</div><div class="lz-nsub">Plugin toàn cục CHỈ làm việc trên header (gỡ dấu vết server, gắn header bảo mật nền). Mọi luật đổi tên trường hay sửa JSON chỉ gắn trên đúng route cần nó.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kẹp chặt trần kích thước &amp; né tuyệt đối route stream</div><div class="lz-nsub">Không bao giờ gắn biến đổi body lên route tải tệp, xuất báo cáo lớn hay SSE/WebSocket; trên route sửa JSON hãy đặt <code>request-size-limiting</code> ≤ 8 KB (hoặc nâng <code>KONG_NGINX_HTTP_CLIENT_BODY_BUFFER_SIZE</code> bằng trần đó).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Xoá trước khi gán header tin cậy</div><div class="lz-nsub">Không bao giờ dùng <code>add</code> một mình cho header quyền hoặc gói cước — luôn <code>remove</code> bản client gửi lên trước, rồi viết test giả mạo header trên staging.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Gắn ngày khai tử cho mọi cầu nối tương thích</div><div class="lz-nsub">Đánh dấu request cũ (<code>source_channel</code>), trả header cảnh báo ngừng hỗ trợ, theo dõi trong log tới khi lưu lượng app cũ về 0 rồi gỡ luật cho sạch.</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cấu hình nằm trong Git và có người review:</strong> Mọi luật <code>request-transformer</code> / <code>response-transformer</code> nằm trong tệp <code>kong.yml</code> trên Git (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>). Người review PR luôn soi kỹ xem luật toàn cục có lỡ đụng vào <code>Set-Cookie</code>, <code>Cache-Control</code>, <code>Authorization</code> hay <code>Vary</code> không.</li>
  <li><strong>Thử trên staging kèm test tự động kiểm header &amp; hợp đồng:</strong> Trước khi đẩy production, CI chạy bộ kiểm <code>curl</code> / contract test xác nhận: (1) header giả <code>X-Internal-*</code> / <code>X-Tenant-Tier</code> bị xoá sạch, (2) không còn <code>X-Powered-By</code> / <code>Server</code>, (3) <code>/api/v1/profile</code> giữ đúng <code>Cache-Control: private, no-store</code>, và (4) payload app cũ vẫn giải mã JSON chuẩn với đúng <code>Content-Length</code>.</li>
  <li><strong>Khoá Admin API khỏi Internet và ẩn nhãn phiên bản Kong:</strong> Admin API (:8001) chỉ nghe nội bộ, đồng thời đặt <code>KONG_HEADERS=off</code> (hoặc chỉ giữ mức tối thiểu) để không rao số phiên bản Kong cho máy quét ngoài Internet.</li>
  <li><strong>Theo dõi độ trễ p95, RAM và tỉ lệ 5xx theo từng route:</strong> Khi bật biến đổi body trên một route, đội vận hành canh sát p95 và mức RAM của node gateway — nếu kích thước payload phình lên, họ chuyển phần tương thích về service hoặc BFF thay vì bơm thêm RAM cho gateway.</li>
  <li><strong>Phát hành canary có tiêu chí quay lui viết sẵn:</strong> Đẩy luật sửa header toàn cục sang staging hoặc một nhánh canary trước; nếu tỉ lệ 4xx/5xx hay lỗi <code>JSON.parse</code> từ client nhích lên thì hoàn tác commit Git ngay lập tức.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Tại sao lại xoá header <code>X-Powered-By</code> và <code>Server</code> ở API Gateway thay vì tự xoá trong từng service Express hay Spring Boot?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Làm một chỗ ở gateway giúp phủ đồng bộ mọi service — kể cả container bên thứ ba hay service mới lập mà dev quên tắt <code>app.disable(&#39;x-powered-by&#39;)</code>. Tuy vậy, vẫn nên tắt thêm ngay trong từng service để phòng thủ nhiều lớp.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Ẩn <code>X-Powered-By</code> có ngăn hacker khai thác lỗ hổng được không?&quot; — Không, nó chỉ giảm lộ thông tin cho máy quét tự động (phòng thủ nhiều lớp), không bao giờ thay thế việc vá thư viện hay sửa lỗi phân quyền/injection.<br>
    <em>Lỗi hay gặp:</em> Nói rằng ẩn header là &quot;bảo mật tuyệt đối, hacker không biết dùng công nghệ gì thì không đánh được&quot;.</li>
  <li><strong>[1–2 năm Backend] &quot;Kong của bạn gắn <code>X-Tenant-Tier: free</code> bằng <code>add.headers</code> trong <code>request-transformer</code>. Kẻ tấn công gửi sẵn <code>X-Tenant-Tier: enterprise</code> và dùng được tính năng Pro. Vì sao bị và sửa thế nào?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Trong <code>request-transformer</code> của Kong, <code>add</code> chỉ thêm header khi nó chưa có sẵn. Kẻ xấu gửi trước <code>X-Tenant-Tier</code> nên bước <code>add</code> bị bỏ qua và giá trị giả đi thẳng xuống backend. Cách sửa: luôn đưa <code>X-Tenant-Tier</code> vào <code>remove.headers</code> trước (chạy trước <code>add</code>) — và tốt hơn nữa là suy gói cước từ thông tin Consumer/JWT đã xác thực thay vì tin header trần.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu tôi chỉ dùng <code>replace.headers</code> mà không dùng <code>remove</code>/<code>add</code> thì sao?&quot; — Trong Kong, <code>replace</code> chỉ ghi đè khi header <em>đã tồn tại</em>; nếu client hợp lệ không gửi header đó thì <code>replace</code> bỏ qua và upstream bị thiếu luôn header!<br>
    <em>Lỗi hay gặp:</em> Tưởng nhầm <code>add</code> sẽ ghi đè giá trị cũ, hoặc không viết test gửi header giả để kiểm chứng.</li>
  <li><strong>[2–3 năm / Senior] &quot;App di động cần đổi tên một trường JSON và gộp dữ liệu từ hai microservice thành một phản hồi duy nhất. Có nên làm hết trong <code>response-transformer</code> hoặc Lua của Kong không?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Đổi tên phẳng một trường tạm thời cho app cũ (có ngày khai tử) thì làm ở Kong được. Nhưng gộp và định hình lại dữ liệu từ nhiều service thì KHÔNG nên nhồi vào gateway: nó ép đệm toàn bộ body vào RAM gateway, tăng độ trễ p95, phá luồng stream, thiếu kiểm kiểu/unit test và biến gateway thành một ESB cồng kềnh (&quot;Smart Gateway&quot;). Việc gộp dữ liệu nhiều service nên đặt ở dịch vụ <strong>Backend-for-Frontend (BFF)</strong>.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Điều gì xảy ra với một endpoint chat AI dùng SSE nếu ai đó gắn <code>response-transformer</code> đọc JSON body ở cấp toàn cục?&quot; — Gateway phải đệm trọn luồng stream mới trả tiếp, biến luồng chữ chạy dần thành &quot;stream giả&quot; dồn hết về giây cuối và dễ chạm timeout của proxy/CDN.<br>
    <em>Lỗi hay gặp:</em> Trả lời &quot;Kong viết Lua làm gì cũng được nên cứ dồn hết lên Kong cho backend đỡ sửa code&quot;.</li>
  <li><strong>[3+ năm / System Design] &quot;Bạn tự viết middleware biến đổi JSON response trong một gateway Node.js, sau đó client báo lỗi <code>HPE_INVALID_CONSTANT</code> hoặc JSON bị cắt cụt. Nguyên nhân là gì?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Hai lỗi kinh điển ở tầng proxy HTTP: (1) chép lại <code>Content-Length</code> cũ của upstream sau khi body đã dài ra hoặc ngắn đi, làm hỏng khung HTTP/1.1 trên socket keep-alive hoặc cắt cụt chuỗi JSON, và (2) không xử lý <code>Content-Encoding: gzip</code> của upstream (đem byte nén đi parse hoặc trả dữ liệu chưa nén nhưng còn giữ header <code>gzip</code>). Luôn tính lại <code>Content-Length</code> bằng đúng độ dài byte (<code>Buffer.byteLength</code>) và xử lý nén rõ ràng.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao phải dùng <code>Buffer.byteLength(str, &#39;utf8&#39;)</code> chứ không dùng <code>str.length</code>?&quot; — Chữ tiếng Việt có dấu hoặc emoji chiếm 2–4 byte trong UTF-8 trong khi <code>str.length</code> chỉ đếm đơn vị UTF-16, nên dùng <code>str.length</code> sẽ đếm thiếu byte và cắt cụt đúng đoạn cuối của chuỗi JSON tiếng Việt!<br>
    <em>Lỗi hay gặp:</em> Dùng <code>str.length</code> gán cho <code>Content-Length</code>, hoặc tưởng <code>res.writeHead()</code> tự sửa lại <code>content-length</code> mà mình đã chép từ upstream.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy thật cả ba demo trên máy bạn:</strong> mở terminal và chạy lần lượt <code>node chay/api-gateway-4-1-bien-doi/01-header-transform-va-bay-add-vs-replace.mjs</code>, <code>02-doi-ten-truong-json-va-an-du-lieu.mjs</code> và <code>03-chi-phi-buffering-va-khi-nao-khong-nen.mjs</code>. Quan sát từng dòng kết quả so với bảng phân tích trong bài.</li>
    <li><strong>Vá lỗi cho <code>buggyGateway</code> ở Demo 1:</strong> mở tệp <code>chay/api-gateway-4-1-bien-doi/01-header-transform-va-bay-add-vs-replace.mjs</code>, sửa <code>buggyGateway</code> để nó xoá <code>x-internal-role</code>, ép ghi đè <code>x-tenant-tier</code> thành <code>free</code>, gỡ <code>x-powered-by</code> và không ghi đè <code>cache-control</code>. Chạy lại để thấy cả hai gateway đều cho kết quả an toàn giống nhau trên <code>/api/v1/profile</code>.</li>
    <li><strong>Thử bẫy <code>Content-Length</code> với chữ tiếng Việt UTF-8 ở Demo 2:</strong> trong <code>02-doi-ten-truong-json-va-an-du-lieu.mjs</code>, đổi <code>room_name</code> trong <code>bookingService</code> thành <code>&quot;Phòng thí nghiệm AI B2&quot;</code>, rồi in ra so sánh <code>jsonStr.length</code> với <code>Buffer.byteLength(jsonStr, &#39;utf8&#39;)</code>. Kiểm chứng rằng <code>goodGateway</code> vẫn trả về JSON hợp lệ vì nó dùng <code>outBuf.length</code> (tính theo byte, không phải số ký tự JS!).</li>
    <li><strong>Bổ sung luật chặn <code>X-HTTP-Method-Override</code>:</strong> mở rộng <code>safeGateway</code> ở Demo 1 để xoá thêm <code>x-http-method-override</code> và <code>x-original-url</code>, rồi viết thêm 1 lời gọi <code>fetch()</code> chứng minh service phía sau nhận <code>null</code> cho cả hai header này.</li>
  </ol>
  <p><strong>Đạt khi:</strong> chạy lại <code>01-header-transform-va-bay-add-vs-replace.mjs</code> đã sửa in ra <code>tier=free | role=null | cache-control=private, no-store | x-powered-by=null</code> cho CẢ HAI gateway, và bài thử chữ tiếng Việt trong <code>02-doi-ten-truong-json-va-an-du-lieu.mjs</code> giải mã mượt <code>&quot;Phòng thí nghiệm AI B2&quot;</code> mà không văng <code>SyntaxError</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Request / Response Transformation (biến đổi request/response)</span><span class="v">Sửa đổi header, tham số truy vấn hoặc trường dữ liệu body ngay tại gateway ở chiều vào hoặc chiều ra.</span></div>
  <div class="kv"><span class="k">Header Sanitization (làm sạch tiêu đề)</span><span class="v">Xoá các header nội bộ bị client giả mạo (như <code>X-Internal-Role</code>) trước khi chuyển tiếp xuống service phía sau.</span></div>
  <div class="kv"><span class="k">Hop-by-Hop Header (header từng chặng)</span><span class="v">Header HTTP (như <code>Connection</code>, <code>Transfer-Encoding</code>) chỉ có hiệu lực trên một chặng kết nối đơn lẻ, không truyền xuyên suốt.</span></div>
  <div class="kv"><span class="k">Body Buffering (đệm toàn bộ phần thân)</span><span class="v">Giữ trọn toàn bộ dữ liệu gói tin trong RAM của gateway trước khi gửi đi — bắt buộc khi sửa JSON nhưng phá hỏng luồng stream.</span></div>
  <div class="kv"><span class="k">Content-Length Framing (đóng khung theo độ dài byte)</span><span class="v">Số byte UTF-8 chính xác của body; quên tính lại sau khi sửa body sẽ cắt cụt JSON hoặc làm hỏng kết nối keep-alive.</span></div>
  <div class="kv"><span class="k">API3:2023 – Broken Object Property Level Authorization (Phân quyền sai cấp thuộc tính đối tượng, trước đây là Excessive Data Exposure)</span><span class="v">Nhóm lỗ hổng OWASP bản 2023 (gộp Excessive Data Exposure và Mass Assignment) bao gồm việc API trả thừa trường nội bộ nhạy cảm như <code>internal_cost_vnd</code>, <code>db_node</code> mà không lọc.</span></div>
  <div class="kv"><span class="k">Smart Endpoints, Dumb Pipes (đầu cuối thông minh, đường ống đơn giản)</span><span class="v">Nguyên tắc microservice: giữ logic nghiệp vụ và định hình dữ liệu phức tạp trong service (hoặc BFF), giữ gateway gọn nhẹ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Biến đổi header rẻ và an toàn khi khoanh đúng phạm vi:</strong> dùng ở cấp toàn cục để gỡ dấu vết máy chủ (<code>X-Powered-By</code>, <code>Server</code>), xoá header giả mạo và thêm header bảo mật nền — tuyệt đối không ghi đè mù quáng <code>Cache-Control</code> và <code>Set-Cookie</code>.</li>
  <li><strong>Không bao giờ nhầm <code>add</code> với <code>replace</code>:</strong> trong <code>request-transformer</code> của Kong, <code>add</code> bỏ qua header đã tồn tại nên kẻ xấu dễ giả mạo <code>X-Tenant-Tier</code> nếu bạn không <code>remove</code> trước.</li>
  <li><strong>Đổi tên trường JSON/query chỉ là cầu nối tạm, không phải nhà lâu dài:</strong> dùng để giữ app di động cũ chạy thêm vài tuần hoặc cầm máu trường lỡ lộ, luôn gắn ngày khai tử và kẹp chặt <code>request-size-limiting</code>.</li>
  <li><strong>Sửa body luôn trả giá bằng RAM, CPU và khung HTTP:</strong> phải xử lý nén phía upstream (<code>Accept-Encoding: identity</code>) và tính lại <code>Content-Length</code> bằng đúng số byte UTF-8 (<code>Buffer.byteLength</code>), nếu không sẽ cắt cụt JSON hoặc vỡ khung <code>HPE_INVALID_CONSTANT</code>.</li>
  <li><strong>Biết rõ điểm dừng của gateway:</strong> không đặt logic nghiệp vụ, duyệt mảng JSON lớn, tải tệp nặng, luồng SSE/AI stream hay gộp nhiều microservice vào plugin biến đổi của gateway — hãy để nghiệp vụ ở service và gộp dữ liệu ở BFF (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Bài 4.4</a>).</li>
  <li><strong>Bài tiếp theo:</strong> khi gói tin đã sạch gọn, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Bài 4.2</a> chỉ bạn cách cache response an toàn ngay ở gateway để những lượt đọc lặp lại không cần đánh thức backend.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tra cứu cấu hình request-transformer, response-transformer và Kong 3.x (lưu ý: trang tài liệu mới có thể nhắc tính năng bản trả phí không có trong kong:3.9 OSS).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Headers &amp; Đóng khung gói tin</span><span class="lc-sub">Tài liệu chuẩn về Content-Length, Transfer-Encoding, Cache-Control, hop-by-hop header và các header bảo mật.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Bao gồm API3:2023 – Broken Object Property Level Authorization (trước đây là Excessive Data Exposure) và API4:2023 (Tiêu thụ tài nguyên không giới hạn).</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu kiến trúc API Gateway</span><span class="lc-sub">Phân định rõ vai trò của API Gateway so với Backend-for-Frontend (BFF) và vì sao logic nghiệp vụ nên ở lại service.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.2 — Response caching at the gateway|||4.2 — Cache response ở gateway",
      slug: "api-gateway-4-2-cache",
      type: "LESSON",
      isFreePreview: true,
      description: "Cache response an toàn ở API Gateway với Kong proxy-cache, thiết kế khoá cache tách theo consumer và Vary, tránh rò dữ liệu/nổ khoá, và xoá cache đồng bộ trên nhiều node bằng Redis.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.2 · Transforming and Caching at the Gateway</span>
<h2>Response caching at the gateway: <code>proxy-cache</code>, consumer-safe cache keys, <code>Vary</code>, and invalidation when data changes</h2>
<p class="lead">Every time a client asks for the same catalog of lab rooms or pricing tiers, sending that request all the way through Node.js or Spring Boot to PostgreSQL wastes CPU and latency. Caching safe responses right at the API Gateway turns a ~50 ms database round-trip into a ~1 ms reply — without waking up the backend at all. Yet one bad cache key can hand a Pro customer&#39;s private pricing to a Free user, one missing <code>Vary</code> header can serve raw gzip garbage to plain-JSON clients, and purging one gateway node can leave a second node serving stale data. This lesson teaches you how Kong 3.9 OSS&#39;s <strong><code>proxy-cache</code></strong> works, how to design <strong>consumer-isolated cache keys and <code>Vary</code> rules</strong>, <strong>what must never be cached at the gateway</strong>, and how to <strong>invalidate cached responses across multiple gateway nodes</strong>.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nginx/learn?lessonSlug=nginx-5-2-cai-gi-duoc-cache">Nginx 5.2 (What can be cached, and the leak when something should not be)</a> and <a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1 (HTTP caching for APIs: Cache-Control, ETag, and 304)</a>: you already know HTTP <code>Cache-Control</code> directives (<code>public</code>, <code>private</code>, <code>no-cache</code>, <code>no-store</code>, <code>max-age</code>), how <code>ETag</code>/<code>If-None-Match</code> returns <code>304 Not Modified</code>, and why marking personal endpoints <code>public</code> leaks user data through shared proxies. This lesson does NOT repeat HTTP caching basics — instead, it focuses on <strong>Kong 3.9 OSS <code>proxy-cache</code> mechanics, consumer-scoped gateway cache keys, <code>Vary</code> normalization and cache-busting defense, multi-node invalidation (<code>memory</code> vs. shared Redis), and gateway cache attacks</strong>.</p></div>

<h3>1. What gateway caching is — notice sheets taped to the reception desk, and where it sits in the stack</h3>
<p>Return to our multi-company office building analogy. The API Gateway is the lobby reception desk standing in front of Floor 4 (<code>rooms-service</code> in Node.js) and Floor 5 (<code>booking-service</code> in Spring Boot). Suppose 300 students walk into the lobby during registration morning asking the exact same question: <em>&quot;Which AI lab rooms are open in Building B2?&quot;</em> Without a gateway cache, reception dials Floor 4 three hundred times and Floor 4 checks its ledger (PostgreSQL) three hundred times.</p>
<p>With <strong>response caching at the gateway</strong>, the first time reception gets the answer from Floor 4, it <strong>tapes a printed notice sheet onto the glass counter</strong> with a timestamp valid for 30 seconds (the <strong>TTL — Time To Live</strong>). The next 299 students ask the same question, reception points at the notice sheet in under a millisecond, and Floor 4&#39;s phone never even rings! Look closely at the three possible outcomes for every incoming request:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Route &amp; Auth</span><span class="lz-d">Gateway matches the route, authenticates the caller (<code>key-auth</code>/JWT, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Lesson 2.1</a>), and builds a deterministic <strong>cache key</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Cache Lookup</span><span class="lz-d">Checks the cache store (local RAM in Kong OSS or shared Redis). If the method is non-cacheable (e.g., <code>POST</code>/<code>PATCH</code>), skip straight to <strong><code>Bypass</code></strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3a (Hit)</span><span class="lz-t">Return Immediately</span><span class="lz-d">Fresh entry found! Gateway returns the stored status, headers, and body with <code>X-Cache-Status: Hit</code> and <code>Age</code>. Upstream is never contacted.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3b (Miss)</span><span class="lz-t">Forward to Upstream</span><span class="lz-d">Not found or expired. Gateway forwards the request to Node.js / Spring Boot and inspects the response status, <code>Content-Type</code>, and (when <code>cache_control: true</code>) <code>Cache-Control</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Store or Bypass</span><span class="lz-d">If eligible (allowed status &amp; <code>Content-Type</code>, and not <code>private</code>/<code>no-store</code> when <code>cache_control: true</code> — note default is <code>false</code>, and Kong does <strong>not</strong> auto-check <code>Set-Cookie</code>), store under the key and reply <code>X-Cache-Status: Miss</code>; otherwise reply <code>Bypass</code>.</span></div>
</div>

<h4>How gateway caching differs from browser cache, CDN cache, and in-service Redis cache</h4>
<p>Beginners often ask: <em>&quot;I already use Redis inside Express/Spring Boot — why bother caching at Kong?&quot;</em> Each cache layer protects a different bottleneck:</p>

<table>
  <thead>
    <tr><th>Cache Layer</th><th>Where it lives</th><th>Shared across users?</th><th>What it saves</th><th>Best fit</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Browser / App Cache</strong></td><td>Each user&#39;s device</td><td>No (private per device)</td><td>Zero network trip</td><td>User-specific views with <code>private</code> + <code>ETag</code></td></tr>
    <tr><td><strong>CDN Edge Cache</strong> (e.g., Cloudflare)</td><td>Global PoPs near users</td><td>Yes (public/edge)</td><td>WAN latency + VPS bandwidth</td><td>Static assets, R2 media, public pages</td></tr>
    <tr><td><strong>API Gateway Cache</strong> (Kong <code>proxy-cache</code>)</td><td>Front door of backend</td><td>Yes (by route + key/consumer)</td><td>Auth + app CPU + JSON serialization + DB</td><td>Read-heavy API endpoints (catalogs, schedules, public/tier lookups)</td></tr>
    <tr><td><strong>In-Service Redis Cache</strong> (Express / Spring)</td><td>Inside each microservice</td><td>Yes (fine-grained domain objects)</td><td>Slow SQL queries &amp; joins</td><td>Complex user-scoped objects, partial query results, per-entity invalidation</td></tr>
  </tbody>
</table>

<p>Think of it this way: in-service Redis (<a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">API Design 9.2</a>) saves the database query, <em>but the request still hits Express/Spring Boot, parses JSON, runs middleware, and serializes the HTTP response</em>. Gateway cache stops the request one hop earlier — protecting your Node.js event loop and Spring Boot thread pool during traffic spikes.</p>

<h3>2. Kong 3.9 OSS <code>proxy-cache</code> mechanics — and what must NEVER be cached at the gateway</h3>
<p>In open-source <strong><code>kong:3.9</code></strong>, the built-in caching plugin is <strong><code>proxy-cache</code></strong>. Before you write a single line of YAML, learn two critical version facts that trip up developers reading newer Kong docs:</p>
<ul>
  <li><strong>Kong 3.9 OSS <code>proxy-cache</code> supports ONLY <code>strategy: memory</code>:</strong> cached responses are stored inside each Kong node&#39;s local Nginx shared memory dictionary (default <code>memory.dictionary_name: kong_db_cache</code>). Each Kong container has its <em>own</em> isolated RAM store.</li>
  <li><strong>Redis-backed gateway caching belongs to commercial <code>proxy-cache-advanced</code>:</strong> the official docs at <code>developer.konghq.com</code> often showcase <code>proxy-cache-advanced</code> with <code>strategy: redis</code> — that plugin is NOT in open-source <code>kong:3.9</code>! If you run multiple OSS Kong nodes and need shared Redis caching with instant invalidation, you either accept short TTLs in local <code>memory</code>, purge every node&#39;s Admin API, or put shared caching in an application/BFF Redis layer (or upgrade to commercial Kong).</li>
</ul>

<h4>Core <code>proxy-cache</code> knobs and diagnostic headers</h4>
<p>Every response passing through Kong&#39;s <code>proxy-cache</code> plugin carries two diagnostic headers you will inspect constantly with <code>curl -i</code>:</p>
<ul>
  <li><strong><code>X-Cache-Status</code>:</strong> tells you exactly what happened — <code>Miss</code> (fetched from upstream and stored), <code>Hit</code> (served directly from cache), <code>Bypass</code> (ineligible to cache, forwarded untouched), or <code>Refresh</code> (a cached entry existed, but could not satisfy the request so Kong re-fetched upstream and updated the cache — for example when the entry exceeded its TTL, or when <code>cache_control: true</code> and the client sent a stricter freshness header such as <code>Cache-Control: max-age=0</code> or <code>min-fresh</code>).</li>
  <li><strong><code>X-Cache-Key</code>:</strong> the SHA-256 hash identifying the exact slot in cache storage. Two requests with the same <code>X-Cache-Key</code> share the exact same cached response!</li>
</ul>
<p>To control <em>what</em> enters the cache and for how long, <code>proxy-cache</code> evaluates five core parameters:</p>

<table>
  <thead>
    <tr><th>Parameter</th><th>Default (Kong 3.9)</th><th>What it does</th><th>What breaks if misconfigured</th></tr>
  </thead>
  <tbody>
    <tr><td><code>request_method</code></td><td><code>[&quot;GET&quot;, &quot;HEAD&quot;]</code></td><td>HTTP methods eligible for caching.</td><td>Adding <code>POST</code>/<code>PATCH</code>/<code>DELETE</code> caches writes, skipping side effects or replaying stale confirmations.</td></tr>
    <tr><td><code>response_code</code></td><td><code>[200, 301, 404]</code></td><td>Upstream status codes Kong will store.</td><td>Adding <code>500</code>/<code>502</code>/<code>503</code> caches transient errors and turns a 2-second blip into a full-TTL outage; keeping <code>404</code> can temporarily hide newly created IDs.</td></tr>
    <tr><td><code>content_type</code></td><td><code>[&quot;application/json&quot;, &quot;text/plain&quot;]</code></td><td>Exact string match against upstream <code>Content-Type</code>.</td><td>Express/Spring often return <code>application/json; charset=utf-8</code>; omitting that exact variant causes silent <code>X-Cache-Status: Bypass</code> on every request!</td></tr>
    <tr><td><code>cache_ttl</code></td><td><code>300</code> (seconds)</td><td>TTL when <code>cache_control: false</code>, or <strong>fallback TTL</strong> when <code>cache_control: true</code> and upstream omits <code>s-maxage</code>/<code>max-age</code>/<code>Expires</code>.</td><td>Too high serves stale data across nodes; too low wastes hit ratio.</td></tr>
    <tr><td><code>cache_control</code></td><td><strong><code>false</code></strong></td><td>When <code>true</code>, enforces RFC 7234 <code>Cache-Control</code> headers on both requests and responses (<code>private</code>, <code>no-store</code>, <code>no-cache</code>, <code>s-maxage</code>, <code>max-age</code>).</td><td>Leaving the default <strong><code>false</code></strong> causes Kong to <em>ignore</em> upstream <code>Cache-Control: private</code> / <code>no-store</code> and ignore upstream <code>max-age</code>! Note: even when <code>true</code>, Kong does <strong>not</strong> auto-check <code>Set-Cookie</code>.</td></tr>
  </tbody>
</table>

<pre><code class="language-yaml"><span class="tok-comment"># Minimal safe proxy-cache block (five core knobs together)</span>
- name: proxy-cache
  config:
    strategy: memory
    request_method: [&quot;GET&quot;, &quot;HEAD&quot;]
    response_code: [200]
    content_type: [&quot;application/json&quot;, &quot;application/json; charset=utf-8&quot;]
    cache_ttl: 30
    cache_control: true   <span class="tok-comment"># default is false — turn on so Kong obeys upstream Cache-Control!</span></code></pre>

<h4>How <code>cache_control: true</code> handles upstream <code>max-age</code> and client request headers</h4>
<p>Two practical RFC 7234 rules frequently surprise developers in production once <code>cache_control: true</code> is enabled:</p>
<ul>
  <li><strong>Upstream <code>s-maxage</code> / <code>max-age</code> overrides <code>cache_ttl</code>:</strong> with <code>cache_control: true</code>, Kong computes the entry&#39;s actual TTL from the upstream response&#39;s <code>Cache-Control</code> header — checking <code>s-maxage</code> first (shared-cache TTL), then <code>max-age</code> (or <code>Expires</code>). Your configured <code>cache_ttl</code> is <em>only a fallback</em> when the upstream sends no freshness header! If you set <code>cache_ttl: 30</code> in <code>kong.yml</code> yet responses stay cached for 3600 seconds (or 5 seconds), inspect the upstream&#39;s <code>Cache-Control</code> header first.</li>
  <li><strong>Client request <code>Cache-Control</code> can force <code>Bypass</code> or <code>Refresh</code>:</strong> when <code>cache_control: true</code>, callers can send <code>Cache-Control: no-cache</code> or <code>no-store</code> in the <em>request</em> to bypass the cache, or <code>Cache-Control: max-age=0</code> / <code>min-fresh</code> to force a <code>Refresh</code> straight from upstream. On public endpoints exposed to untrusted traffic, pair <code>proxy-cache</code> with rate limiting (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>) — or strip untrusted client <code>Cache-Control</code> headers with <code>request-transformer</code> if external callers must not force upstream refreshes.</li>
</ul>

<h4>What you must NEVER cache at the gateway</h4>
<p>Before enabling <code>proxy-cache</code> on any route, check it against this rule table:</p>

<table>
  <thead>
    <tr><th>Traffic Type</th><th>Cache at Gateway?</th><th>Why — what breaks if you do</th></tr>
  </thead>
  <tbody>
    <tr><td><code>POST</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code></td><td><strong>NEVER</strong></td><td>Write operations have side effects (creating bookings, charging cards); caching them skips writes or replays stale confirmations.</td></tr>
    <tr><td>Responses with <code>Cache-Control: private</code> or <code>no-store</code></td><td><strong>NEVER</strong></td><td>Personal profiles, student grades, tokens, or payment receipts will leak to other callers if stored in a shared cache.</td></tr>
    <tr><td>Responses containing <code>Set-Cookie</code></td><td><strong>NEVER</strong></td><td>Caching <code>Set-Cookie</code> hands User A&#39;s session cookie to User B — instant account takeover! <strong>Important:</strong> Kong <code>proxy-cache</code> does <strong>not</strong> auto-bypass <code>Set-Cookie</code> even with <code>cache_control: true</code> — you must guarantee safety yourself by never attaching <code>proxy-cache</code> to cookie-issuing routes, and ensuring upstream sends <code>Cache-Control: private, no-store</code>.</td></tr>
    <tr><td><code>4xx</code> / <code>5xx</code> error responses (<code>500</code>, <code>502</code>, <code>503</code>)</td><td><strong>NEVER</strong> (unless deliberate short negative-cache for 404)</td><td>If your backend blips for 2 seconds and Kong caches <code>502 Bad Gateway</code> for 60 seconds, you just extended a 2-second blip into a 1-minute outage!</td></tr>
    <tr><td>Real-time inventory / seat locks / wallet balances</td><td><strong>NEVER</strong></td><td>Students see a lab seat as &quot;available&quot; for 30 seconds after it was booked, triggering waves of <code>409 Conflict</code> errors.</td></tr>
    <tr><td>Large file downloads or SSE / LLM streams</td><td><strong>NEVER</strong></td><td>Buffering multi-megabyte responses into Kong&#39;s <code>memory</code> dictionary evicts useful hot keys or crashes RAM on a small VPS (like <code>cuongthai.com</code>&#39;s 6 GB RAM server).</td></tr>
    <tr><td>Public / tier-scoped read-only catalogs (<code>GET /api/v1/rooms</code>, <code>/api/v1/catalog</code>)</td><td><strong>YES</strong></td><td>High read-to-write ratio, small JSON bodies, safe with short TTL (15–60 s) + consumer/<code>Vary</code> isolation.</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Real proxy pitfall on cuongthai.com:</strong> Remember what happened on <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose with Next.js + Express): nginx once swallowed Next.js&#39;s <code>Cache-Control</code> header at the reverse proxy layer. When a gateway or proxy either swallows <code>Cache-Control</code> OR runs <code>proxy-cache</code> with <code>cache_control: false</code>, the backend loses control over whether a route is private or public! Always keep <code>cache_control: true</code> on gateway caches and inspect both upstream and gateway headers with <code>curl -I</code>. (For deep proxy header auditing, see <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-3-nginx-nuot-header">Networking 8.3</a>.)</div>

<h3>3. Designing safe cache keys (consumer isolation) and mastering <code>Vary</code></h3>
<p>If gateway caching has one golden rule, it is this: <strong>every single request attribute that can change the response body MUST be part of the cache key — and nothing else should be.</strong> Put too <em>little</em> in the cache key and you leak data or serve corrupted bytes; put too <em>much</em> in the cache key and your cache hit ratio collapses to 0%.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Route / Service ID</span><span class="lz-v">Prevents two routes sharing similar paths on different services from colliding in the same memory dictionary.</span></div>
  <div class="lz-layer"><span class="lz-k">2. HTTP Method &amp; Path</span><span class="lz-v">E.g. <code>GET /api/v1/catalog</code> (normalized path after route matching).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Consumer / Tier Identity</span><span class="lz-v">On authenticated Kong routes (<code>key-auth</code> runs at priority 1250 before <code>proxy-cache</code> at 100), Kong <strong>automatically</strong> prefixes its cache key with <code>consumer_id:route_id</code> — do <em>not</em> add <code>X-Consumer-ID</code> to <code>vary_headers</code>. You only add consumer/tier identity manually in a custom gateway, reverse proxy, or pre-auth cache.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Allowlisted Query Params</span><span class="lz-v">Only meaningful filter params (<code>vary_query_params: [&quot;building&quot;, &quot;page&quot;]</code>), sorted canonically — ignoring tracking junk like <code>utm_source</code> or attacker cache-busters like <code>_cb=12345</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Normalized <code>Vary</code> Headers</span><span class="lz-v">Only low-cardinality headers that truly alter the payload: <code>Accept-Language</code> (normalized to <code>vi</code>/<code>en</code>) and <code>Accept-Encoding</code> (<code>gzip</code>/<code>identity</code>). NEVER raw <code>User-Agent</code>!</span></div>
</div>

<h4>Why consumer isolation matters on multi-tier APIs — and what Kong handles vs. what you handle</h4>
<p>Suppose your LabFlow gateway serves <code>GET /api/v1/catalog</code> to both Free and Pro API partners (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Lesson 2.1</a> and Chapter 3 plans). Both partners call the exact same URL, passing their API key in the default Kong <code>key-auth</code> header <strong><code>apikey</code></strong> (if your API uses <code>x-api-key</code> instead, declare <code>key_names: [&quot;x-api-key&quot;]</code> on <code>key-auth</code>). After verifying the key, Kong&#39;s <code>key-auth</code> attaches <code>X-Consumer-ID</code>, <code>X-Consumer-Username</code>, and <code>X-Credential-Identifier</code> to the upstream request — Kong does <em>not</em> invent a custom tier header on its own, so <code>catalog-service</code> either maps <code>X-Consumer-Username</code>/<code>X-Consumer-ID</code> to the partner&#39;s tier (or you attach Kong&#39;s <code>acl</code> plugin for <code>X-Consumer-Groups</code>, or <code>request-transformer</code> per consumer) and returns 65,000 VND/hr for Pro vs. 100,000 VND/hr for Free.</p>
<p><strong>What does Kong <code>proxy-cache</code> put in the key automatically?</strong> On an authenticated route, Kong&#39;s <code>proxy-cache</code> already builds its SHA-256 cache key from <strong><code>consumer_id:route_id</code> + HTTP method + URI + configured query params + configured <code>vary_headers</code></strong>. Because <code>X-Consumer-ID</code> is injected by <code>key-auth</code> for the upstream (not sent by the client), putting <code>X-Consumer-ID</code> inside <code>vary_headers</code> is the wrong mechanism — and on an unauthenticated route, a client sending random <code>X-Consumer-ID</code> values would even turn it into a cache-busting vector! You only need to include consumer identity in the cache key yourself when you build a <strong>custom gateway / BFF / Nginx reverse proxy</strong> or place a cache layer <strong>in front of authentication</strong> (such as a CDN or a plugin running before auth).</p>
<p><strong>What happens when a custom gateway or pre-auth cache hashes only <code>METHOD + URL</code>?</strong> The moment <code>consumer-pro</code> warms the cache, <code>consumer-free</code> calls <code>/api/v1/catalog</code> 100 milliseconds later, gets <code>X-Cache-Status: Hit</code>, and reads Pro&#39;s confidential discount table! Even worse, if the gateway also ignores <code>Cache-Control: private, no-store</code> (just like Kong&#39;s default <code>cache_control: false</code>!), Free reads Pro&#39;s student code and wallet balance on <code>/api/v1/me/profile</code>! Demo 1 is a <strong>Node.js simulation of this bug and its fix</strong> (not Kong&#39;s default authenticated behavior).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — caching behind a key without consumer isolation (custom gateway / pre-auth proxy) or leaving <code>cache_control: false</code> on private routes.</strong> A shared cache standing <em>in front of</em> authorization can bypass backend permission checks completely (<strong>OWASP API1:2023 BOLA</strong>). On Kong, authenticated routes already isolate keys by <code>consumer_id:route_id</code> automatically — BOLA instead strikes when you cache in a custom gateway/Nginx/CDN without consumer scoping, run <code>proxy-cache</code> on an unauthenticated route whose response varies by custom headers/cookies, or leave Kong&#39;s default <code>cache_control: false</code> on a <code>private</code> endpoint. Rule: (1) attach <code>proxy-cache</code> only to specific read-only routes, never globally or on <code>/me/*</code>; (2) always turn on <code>cache_control: true</code> (default is <code>false</code>); (3) never put <code>X-Consumer-ID</code> in Kong&#39;s <code>vary_headers</code> — verify consumer isolation on your own <code>kong:3.9</code> with two real API keys before deploying.</p></div>

<h4><code>Vary</code>: the two opposite traps — missing <code>Vary</code> vs. Cache Key Explosion</h4>
<p>An API endpoint often returns different bytes for the same URL depending on request headers — most commonly <strong><code>Accept-Language</code></strong> (Vietnamese vs. English UI labels) and <strong><code>Accept-Encoding</code></strong> (compressed <code>gzip</code> binary vs. plain uncompressed JSON). The HTTP response announces this via <code>Vary: Accept-Language, Accept-Encoding</code>, and in Kong&#39;s <code>proxy-cache</code> you declare the matching headers in <code>vary_headers</code>.</p>
<ul>
  <li><strong>Too little <code>Vary</code> (corruption &amp; wrong language):</strong> If Client A requests <code>Accept-Language: vi</code> + <code>Accept-Encoding: gzip</code> and warms the cache, and your gateway ignores <code>Accept-Encoding</code> in the cache key, then Client B (a simple IoT script or HTTP client requesting uncompressed <code>en</code> JSON with <code>Accept-Encoding: identity</code>) receives raw compressed gzip bytes starting with magic bytes <strong><code>0x1f8b</code></strong> and crashes inside <code>JSON.parse()</code>! Demo 2 Phase 1 proves this exact crash.</li>
  <li><strong>Too much <code>Vary</code> (Cache Explosion / Cache-Busting):</strong> Conversely, suppose a developer thinks <em>&quot;I&#39;ll just vary on every query parameter and <code>User-Agent</code> to be safe!&quot;</em> There are thousands of distinct <code>User-Agent</code> strings (every browser minor version and phone model) and infinite query strings (<code>?_cb=1</code>, <code>?_cb=2</code>, <code>?utm_source=...</code>). Every single request generates a brand-new cache key ⇒ <strong>0% Hit ratio</strong>, gateway RAM fills with one-time garbage, and 100% of traffic slams PostgreSQL! Demo 2 Phase 3 proves 20 requests turn into 20 Misses vs. 1 Miss + 19 Hits when you use an explicit allowlist (<code>vary_query_params: [&quot;building&quot;]</code>) and normalize <code>Accept-Language</code>/<code>Accept-Encoding</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — putting high-cardinality headers (<code>User-Agent</code>, <code>Cookie</code>, raw <code>Accept-Language</code>) or unfiltered query strings into the cache key.</strong> Even <code>Accept-Language</code> has dozens of raw variants (<code>en-US,en;q=0.9</code>, <code>en-GB</code>, <code>en-AU;q=0.8</code>) that all mean &quot;English&quot; to your API. Normalizing headers into a tiny canonical set (<code>vi</code> vs. <code>en</code>; <code>gzip</code> vs. <code>identity</code>) and allowlisting only real filter query parameters keeps cache cardinality tiny and protects your hit ratio against marketing tags (<code>utm_*</code>) and malicious cache-busting floods. (See also <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-2-cache-dung">Networking 8.2</a> for CDN key design.)</p></div>

<h3>4. Invalidating the cache when data changes — and the multi-node <code>memory</code> trap</h3>
<p>There is a famous joke in computer science: <em>&quot;There are only two hard things in Computer Science: cache invalidation and naming things.&quot;</em> At the API Gateway layer, invalidation (xoá cache khi dữ liệu đổi) is even trickier because the gateway does NOT own the database — <code>booking-service</code> updates PostgreSQL, while the stale notice sheet is still taped to the gateway&#39;s counter!</p>
<p>Worse yet, production gateways rarely run as a single container (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a> explained why you run at least two gateway nodes behind a load balancer). Look what happens when you run <strong>two Kong OSS nodes using <code>strategy: memory</code></strong> and an admin changes Lab Room <code>AI-B2</code> from <code>AVAILABLE</code> to <code>MAINTENANCE</code>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">T = 0s</span><span class="lz-t">Both Nodes Warm</span><span class="lz-d">Node A&#39;s local RAM holds <code>AVAILABLE (v1)</code>. Node B&#39;s local RAM ALSO holds <code>AVAILABLE (v1)</code> (TTL 60 s).</span></div>
  <div class="lz-step"><span class="lz-k">T = 5s</span><span class="lz-t">PATCH Write</span><span class="lz-d">Admin calls <code>PATCH /api/v1/rooms/AI-B2/status</code> → PostgreSQL updates to <code>MAINTENANCE (v2)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">T = 6s</span><span class="lz-t">Purge Hits Node A Only</span><span class="lz-d">A script calls <code>DELETE /proxy-cache/&lt;key&gt;</code> on Node A&#39;s Admin API → Node A clears its local RAM (HTTP 204).</span></div>
  <div class="lz-step"><span class="lz-k">T = 7s</span><span class="lz-t">Split-Brain Stale Read!</span><span class="lz-d">Next student lands on Node A → gets fresh <code>MAINTENANCE (v2)</code>. Student refreshes and lands on Node B → gets stale <code>AVAILABLE (v1)</code> from Node B&#39;s untouched RAM!</span></div>
</div>

<h4>Four real-world invalidation strategies at the gateway</h4>
<table>
  <thead>
    <tr><th>Strategy</th><th>How it works</th><th>Pros</th><th>Cons / When to avoid</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Short TTL only</strong> (e.g., 10–30 s)</td><td>Do not purge at all; let entries expire naturally.</td><td>Zero coupling between backend and gateway; works cleanly with Kong OSS <code>strategy: memory</code> across N nodes.</td><td>Users tolerate up to N seconds of staleness — unusable when updates must appear instantly.</td></tr>
    <tr><td><strong>2. Active Purge via Admin API</strong> (<code>DELETE /proxy-cache/&lt;key&gt;</code>)</td><td>Backend (or CI webhook) calls Kong&#39;s internal Admin API to delete a specific key (or flush all) after a write.</td><td>Instant freshness on a single node without waiting for TTL.</td><td>With Kong OSS <code>memory</code> across N nodes, you must fan out the purge to <em>every</em> node; Admin API must stay strictly internal; bulk flush triggers a DB stampede!</td></tr>
    <tr><td><strong>3. Shared Redis Cache + Event-Driven <code>DEL</code></strong></td><td>All gateway nodes read/write one shared Redis cluster; on <code>PATCH</code>/<code>PUT</code>/<code>DELETE</code>, the service (or event consumer) deletes the key in Redis.</td><td>One <code>DEL</code> clears all gateway nodes simultaneously (illustrated via a custom Node.js gateway in Demo 3 Phase 2 — <em>not</em> Kong 3.9 OSS <code>proxy-cache</code>).</td><td>In Kong, native Redis backend requires commercial <code>proxy-cache-advanced</code> (or moving shared cache into a BFF / service Redis layer); adds a Redis hop (~1 ms).</td></tr>
    <tr><td><strong>4. Versioned URL / Key</strong> (e.g., <code>?v=20261228</code> or hash)</td><td>Publish a new immutable version identifier whenever catalog data changes.</td><td>Zero purge coordination; safe across CDN + gateway + browser simultaneously.</td><td>Clients must discover the new version token first (fits static catalogs/configs better than live room status).</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap 3 — purging an entire hot cache at once triggers a Cache Stampede (Thundering Herd).</strong> Suppose one hot key (<code>GET /api/v1/catalog</code>) receives 500 requests/second with a 60-second TTL — normally it refreshes once every 60 seconds, so PostgreSQL sees only ~1 query per minute for that key (~1 in 30,000 requests). An admin runs <code>DELETE /proxy-cache</code> to flush everything during peak hour — suddenly all 500 requests/second miss at the exact same moment and stampede PostgreSQL simultaneously! Always purge <em>only the specific key</em> that changed (never flush-all in peak traffic), keep TTLs staggered, and pair with in-service single-flight/locking when a key is expensive to recompute (covered in <a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">API Design 9.2</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">System Design 3.2</a>; deeper consistency trade-offs will be covered in <a href="/courses/distributed-systems">Distributed Systems</a>).</p></div>

<h3>5. Hands-on step-by-step: proving consumer leaks, <code>Vary</code> crashes, cache-busting, and multi-node Redis purge</h3>
<p>All three demos below run locally on <code>127.0.0.1</code> using Node.js (<code>node:http</code> + <code>fetch</code>, plus real <code>redis-server</code> + <code>ioredis</code> in Demo 3). Every <code>.out</code> block is copied verbatim from running these scripts on the authoring machine (macOS arm64, <strong>Node v22.23.3</strong> for Demos 1 &amp; 3 and Node v26.8.1 for Demo 2 — latency numbers in Demo 1 are from one run and will vary on your machine).</p>

<h4>Demo 1 — Simulating a Missing-Consumer Cache Bug vs. Defensive Gateway Guards (Hit / Miss / Bypass)</h4>
<p><code>chay/api-gateway-4-2-cache/01-proxy-cache-hit-miss-va-khoa-consumer.mjs</code> runs two Node.js gateways — <code>buggyGateway (:21440)</code> and <code>safeGateway (:21441)</code> — in front of <code>catalogService (:21442, ~45 ms simulated DB delay)</code>, reading API keys from the <code>apikey</code> header and forwarding <code>X-Consumer-ID</code> + <code>X-Consumer-Username</code>. <strong>Clarification:</strong> <code>buggyGateway</code> simulates a <em>custom gateway / pre-auth proxy bug</em> (not Kong&#39;s default authenticated <code>proxy-cache</code>, which already prefixes <code>consumer_id:route_id</code>), and the <code>hasSetCookie</code> check in <code>safeGateway</code> is a <em>defensive illustration</em> — Kong <code>proxy-cache</code> itself does <strong>not</strong> inspect <code>Set-Cookie</code> automatically; you protect cookie-issuing routes by not attaching <code>proxy-cache</code> to them and emitting <code>Cache-Control: private, no-store</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-4-2-cache/01-proxy-cache-hit-miss-va-khoa-consumer.mjs</span>
<span class="tok-comment">// Safe custom-gateway key includes verified consumer_id + method + url</span>
const rawKey = &#96;consumer=&#36;{identity.consumerId}|&#36;{req.method}|&#36;{req.url}&#96;;
const cacheKey = sha256Short(rawKey);

<span class="tok-comment">// Defensive illustration: inspect Cache-Control AND Set-Cookie before storing</span>
<span class="tok-comment">// (Note: Kong proxy-cache checks Cache-Control only when cache_control: true, and does NOT auto-check Set-Cookie)</span>
const cc = String(up.headers[&#39;cache-control&#39;] || &#39;&#39;).toLowerCase();
const hasSetCookie = Boolean(up.headers[&#39;set-cookie&#39;]);
const isPrivateOrNoStore = cc.includes(&#39;private&#39;) || cc.includes(&#39;no-store&#39;) || cc.includes(&#39;no-cache&#39;);
const ct = String(up.headers[&#39;content-type&#39;] || &#39;&#39;).toLowerCase();

if (up.status !== 200 || !ct.includes(&#39;application/json&#39;) || isPrivateOrNoStore || hasSetCookie) {
  res.writeHead(up.status, {
    &#39;content-type&#39;: up.headers[&#39;content-type&#39;] || &#39;application/json&#39;,
    &#39;cache-control&#39;: up.headers[&#39;cache-control&#39;] || &#39;&#39;,
    &#39;X-Cache-Status&#39;: &#39;Bypass&#39;,
    &#39;X-Cache-Key&#39;: cacheKey,
  });
  return res.end(up.body);
}</code></pre>

<p>Run Demo 1 (measured on authoring machine: macOS arm64, Node v22.23.3 — one run):</p>

<pre><code class="language-bash">node chay/api-gateway-4-2-cache/01-proxy-cache-hit-miss-va-khoa-consumer.mjs</code></pre>

<div class="out">=== DEMO 1: PROXY-CACHE (HIT/MISS/BYPASS) VA BAY KHOA CACHE KHONG CO CONSUMER ===
Moi truong: Node v22.23.3, darwin arm64 (mot lan chay)

[Pha 1] Buggy Gateway (khoa chi dung METHOD + URL, bo qua Cache-Control):
  Pro  goi /api/v1/catalog    -&gt; X-Cache-Status=Miss | key=65d2c7598b2934a4 | 71.0ms | nhan tier=pro, gia=65000
  Free goi /api/v1/catalog    -&gt; X-Cache-Status=Hit | key=65d2c7598b2934a4 | 2.8ms | nhan tier=pro, gia=65000  &lt;-- RO DU LIEU PRO!
  Pro  goi /api/v1/me/profile -&gt; X-Cache-Status=Miss | nhan student=SE180001-PRO, balance=2500000
  Free goi /api/v1/me/profile -&gt; X-Cache-Status=Hit | nhan student=SE180001-PRO, balance=2500000  &lt;-- RO HO SO CA NHAN!

[Pha 2] Safe Gateway (khoa theo consumer + ton trong private/no-store/Set-Cookie):
  Pro  lan 1 /api/v1/catalog  -&gt; X-Cache-Status=Miss | key=787e4c9c606a8008 | 49.9ms | tier=pro, gia=65000
  Pro  lan 2 /api/v1/catalog  -&gt; X-Cache-Status=Hit | key=787e4c9c606a8008 | 1.9ms | tier=pro, gia=65000
  Free lan 1 /api/v1/catalog  -&gt; X-Cache-Status=Miss | key=370787c04f90a03e | 46.9ms | tier=free, gia=100000
  Free lan 2 /api/v1/catalog  -&gt; X-Cache-Status=Hit | key=370787c04f90a03e | 0.6ms | tier=free, gia=100000
  Free lan 3 /api/v1/catalog  -&gt; X-Cache-Status=Hit | key=370787c04f90a03e | 2.0ms | tier=free, gia=100000
  Tong 5 request vao /api/v1/catalog -&gt; chi cham upstream 2 lan (1 cho Pro, 1 cho Free; 3 luot Hit &lt; 5ms).
  Pro  goi /api/v1/me/profile -&gt; X-Cache-Status=Bypass | student=SE180001-PRO
  Free goi /api/v1/me/profile -&gt; X-Cache-Status=Bypass | student=SE180999-FREE (an toan, khong cache)</div>

<p>Look at the numbers in Phase 1 vs. Phase 2: on <code>Buggy Gateway</code>, both Pro and Free share the exact same key <code>65d2c7598b2934a4</code>, so Free receives Pro&#39;s 65,000 VND pricing AND Pro&#39;s personal profile (<code>SE180001-PRO</code>, balance 2,500,000)! On <code>Safe Gateway</code>, Pro gets key <code>787e4c9c606a8008</code> and Free gets key <code>370787c04f90a03e</code>, cache <code>Hit</code> latency drops from <strong>~47–50 ms → 0.6–2.0 ms</strong> while hitting upstream only twice across 5 calls, and <code>/api/v1/me/profile</code> cleanly returns <strong><code>X-Cache-Status: Bypass</code></strong>.</p>

<h4>Demo 2 — <code>Vary</code> Header Corruption &amp; Cache-Busting Explosion</h4>
<p><code>chay/api-gateway-4-2-cache/02-vary-header-va-bay-phan-manh.mjs</code> runs <code>gateway (:21443)</code> in front of <code>roomsService (:21444)</code> across three modes: <code>no-vary</code> (forgets <code>Accept-Language</code> &amp; <code>Accept-Encoding</code>), <code>safe-vary</code> (canonicalizes language/encoding + allowlists <code>building</code> query param), and <code>raw-query</code> (hashes raw query + <code>User-Agent</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-4-2-cache/02-vary-header-va-bay-phan-manh.mjs</span>
<span class="tok-comment">// Normalize Vary headers into small buckets + allowlist query params only</span>
const langNorm = String(req.headers[&#39;accept-language&#39;] || &#39;en&#39;).toLowerCase().startsWith(&#39;vi&#39;) ? &#39;vi&#39; : &#39;en&#39;;
const encNorm = String(req.headers[&#39;accept-encoding&#39;] || &#39;&#39;).includes(&#39;gzip&#39;) ? &#39;gzip&#39; : &#39;identity&#39;;
const building = url.searchParams.get(&#39;building&#39;) || &#39;&#39;;
keyInput = &#96;&#36;{req.method}|&#36;{url.pathname}|building=&#36;{building}|lang=&#36;{langNorm}|enc=&#36;{encNorm}&#96;;</code></pre>

<p>Run Demo 2 (authoring machine: macOS arm64, Node v26.8.1):</p>

<pre><code class="language-bash">node chay/api-gateway-4-2-cache/02-vary-header-va-bay-phan-manh.mjs</code></pre>

<div class="out">=== DEMO 2: VARY HEADER VA BAY PHAN MANH KHOA CACHE (CACHE EXPLOSION) ===

[Pha 1] Thieu Vary (no-vary): Client A goi vi+gzip, Client B goi en+identity:
  Client A (vi+gzip)     -&gt; Miss | encoding=gzip | giai nen: Danh sach phong toa B2
  Client B (en+identity) -&gt; Hit | encoding=gzip | 2 byte dau=0x1f8b | JSON.parse: THAT BAI (SyntaxError: Unexpected token &#39;?&#39;, &quot;??????????&quot;... is not valid JSON)

[Pha 2] Co Vary chuan hoa (safe-vary): tach dung theo ngon ngu va nen:
  Client A (vi+gzip)           -&gt; Miss | key=add186662d8c | title=Danh sach phong toa B2
  Client B (en+identity)       -&gt; Miss | key=aeea31f8acd6 | title=Room list for building B2
  Client B + query rac utm/cb  -&gt; Hit | key=aeea31f8acd6 | title=Room list for building B2

[Pha 3] Tan cong pha cache (cache-busting) voi 20 request co query rac ?_cb=1..20 &amp; User-Agent ngau nhien:
  Raw query + User-Agent -&gt; Hit=0, Miss=20 | cham upstream=20 lan | o nho RAM=20
  Allowlist vary_query   -&gt; Hit=19, Miss=1 | cham upstream=1 lan | o nho RAM=1</div>

<p>Read every phase carefully: Phase 1 shows Client B choking on raw gzip magic bytes (<code>0x1f8b</code>) because <code>Accept-Encoding</code> was missing from the cache key; Phase 2 separates <code>vi+gzip</code> (<code>add186662d8c</code>) and <code>en+identity</code> (<code>aeea31f8acd6</code>) cleanly while ignoring <code>utm_source=fb&amp;cb=9999</code>; Phase 3 proves that an allowlisted key turns a 20-request cache-busting attack from <strong>20 upstream hits &amp; 20 RAM slots</strong> down to <strong>1 upstream hit &amp; 1 RAM slot</strong>!</p>

<h4>Demo 3 — Cache Invalidation Across Two Gateway Nodes: Local <code>memory</code> vs. Shared Redis (Simulation)</h4>
<p><code>chay/api-gateway-4-2-cache/03-xoa-cache-va-nhieu-node-redis.mjs</code> starts two custom Node.js gateway nodes (<code>gw-node-A :21445</code> and <code>gw-node-B :21446</code>), <code>scheduleService (:21447)</code>, and a real local <code>redis-server (:21448)</code> via <code>ioredis</code>. <strong>Running on your own machine (without our internal <code>cong-cu/redis-tam.mjs</code> helper):</strong> use the ready-to-run standalone variant <code>03-xoa-cache-va-nhieu-node-redis-doc-lap.mjs</code> — install <code>npm i ioredis</code>, start <code>docker run -d --name lab-redis -p 127.0.0.1:6379:6379 redis:7</code>, then run <code>node chay/api-gateway-4-2-cache/03-xoa-cache-va-nhieu-node-redis-doc-lap.mjs</code>. (If you prefer adapting <code>03-xoa-cache-va-nhieu-node-redis.mjs</code> directly: install <code>npm i ioredis</code>, delete the <code>batRedisTam</code> import, delete <code>redisProc</code> startup and <code>redisProc.tat()</code>, pass <code>new Redis({ host: &#39;127.0.0.1&#39;, port: 6379 })</code>, and close it with <code>await redisClient.quit()</code> in <code>finally</code>.)</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-4-2-cache/03-xoa-cache-va-nhieu-node-redis-doc-lap.mjs</span>
<span class="tok-comment">// Standalone setup: connect directly to local/Docker Redis (no cong-cu helper)</span>
const redisClient = new Redis({ host: &#39;127.0.0.1&#39;, port: 6379 });
<span class="tok-comment">// In &#39;redis&#39; mode, BOTH Node.js gateway nodes read/write shared Redis,</span>
<span class="tok-comment">// and PATCH immediately runs redis.del() on the affected key:</span>
const cached = await redis.get(cacheKey);
if (cached) {
  res.writeHead(200, { &#39;Content-Type&#39;: &#39;application/json&#39;, &#39;X-Gateway-Node&#39;: nodeName, &#39;X-Cache-Status&#39;: &#39;Hit&#39; });
  return res.end(cached);
}
const up = await forward(UPSTREAM_PORT, &#39;GET&#39;, req.url);
await redis.set(cacheKey, up.body, &#39;EX&#39;, 60);</code></pre>

<p>Run Demo 3 (authoring machine: macOS arm64, Node v22.23.3 + real Redis 8.2.2):</p>

<pre><code class="language-bash">node chay/api-gateway-4-2-cache/03-xoa-cache-va-nhieu-node-redis.mjs</code></pre>

<div class="out">=== DEMO 3: XOA CACHE KHI DU LIEU DOI — RAM CUC BO (2 NODE) vs REDIS DUNG CHUNG ===

[Pha 1] Hai node gateway dung kho RAM rieng (strategy: memory):
  Lam nong Node A -&gt; Miss | status=AVAILABLE (v1)
  Lam nong Node B -&gt; Miss | status=AVAILABLE (v1)
  PATCH doi phong -&gt; MAINTENANCE (v2), roi goi DELETE purge CHI tren Node A (HTTP 204)
  Doc lai qua Node A -&gt; Miss | status=MAINTENANCE (v2)
  Doc lai qua Node B -&gt; Hit | status=AVAILABLE (v1)  &lt;-- DU LIEU CU TREN NODE B!

[Pha 2] Hai node gateway dung chung Redis + tu dong xoa kho Redis khi PATCH thanh cong:
  Node A doc (lam nong Redis) -&gt; Miss | status=MAINTENANCE (v2)
  Node B doc (dung chung key) -&gt; Hit | status=MAINTENANCE (v2)
  PATCH mo lai phong -&gt; AVAILABLE (v3) + DEL khoa trong Redis
  Doc ngay qua Node A -&gt; Miss | status=AVAILABLE (v3)
  Doc ngay qua Node B -&gt; Hit | status=AVAILABLE (v3)  &lt;-- DONG BO TUC THI CA 2 NODE!</div>

<p><strong>Important note:</strong> Phase 2 is a simulation using our custom Node.js gateway; <strong>Kong 3.9 OSS does not have a Redis store for <code>proxy-cache</code></strong>. To get instant multi-node invalidation via shared Redis like Phase 2 in production, you need commercial <code>proxy-cache-advanced</code> or a Redis cache layer in your BFF/service behind Kong. Meanwhile, Phase 1 reproduces the exact split-brain trap of running multiple Kong OSS <code>strategy: memory</code> nodes behind a load balancer when a purge hits only Node A.</p>

<h4>Corresponding <code>kong:3.9</code> OSS Declarative Configuration (<code>kong.yml</code> + <code>curl</code>)</h4>
<p><em>(Note: the authoring machine does not have Docker or Kong installed, so the <code>kong.yml</code> and <code>curl</code> commands below were NOT executed here and carry no <code>.out</code> block; the equivalent caching, consumer-key isolation, <code>Vary</code> handling, and multi-node purge concepts ran live in Demos 1–3 above.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS DB-less (_format_version: &quot;3.0&quot;)</span>
<span class="tok-comment"># Attach proxy-cache ONLY to safe read-only routes (NEVER globally, NEVER on /me/profile!)</span>
<span class="tok-comment"># Note: Kong 3.9 OSS proxy-cache uses strategy: memory (per-node RAM); Redis backend is commercial proxy-cache-advanced.</span>
_format_version: &quot;3.0&quot;

consumers:
  - username: partner-free
    keyauth_credentials:
      - key: key-free-01
  - username: partner-pro
    keyauth_credentials:
      - key: key-pro-01

services:
  - name: catalog-service
    url: http://catalog-service:3001
    routes:
      <span class="tok-comment"># Route 1: Tiered catalog — key-auth (priority 1250) authenticates first,</span>
      <span class="tok-comment"># then proxy-cache (priority 100) automatically prefixes the cache key with consumer_id:route_id.</span>
      <span class="tok-comment"># Do NOT put X-Consumer-ID into vary_headers!</span>
      - name: catalog-read-cached
        paths: [&quot;/api/v1/catalog&quot;]
        methods: [&quot;GET&quot;, &quot;HEAD&quot;]
        strip_path: false
        plugins:
          - name: key-auth
          - name: proxy-cache
            config:
              strategy: memory
              memory:
                dictionary_name: kong_db_cache
              request_method: [&quot;GET&quot;, &quot;HEAD&quot;]
              response_code: [200]
              content_type:
                - &quot;application/json&quot;
                - &quot;application/json; charset=utf-8&quot;
              cache_ttl: 30
              cache_control: true
              vary_headers:
                - &quot;Accept-Language&quot;
                - &quot;Accept-Encoding&quot;
              vary_query_params:
                - &quot;building&quot;
                - &quot;page&quot;

      <span class="tok-comment"># Route 2: Personal profile — NO proxy-cache plugin attached at all!</span>
      - name: profile-never-cached
        paths: [&quot;/api/v1/me/profile&quot;]
        methods: [&quot;GET&quot;]
        strip_path: false
        plugins:
          - name: key-auth</code></pre>

<p>Once you start <code>kong:3.9</code> locally with Docker Compose and <code>KONG_DATABASE=off</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a>), verify both consumers and <code>Vary</code> with <code>curl</code> (not executed on authoring machine — note that API keys are stored in shell variables rather than written inline in headers):</p>

<pre><code class="language-bash"><span class="tok-comment"># Set test API keys in variables first (never hardcode secrets directly into shared commands)</span>
KEY_PRO=key-pro-01
KEY_FREE=key-free-01

<span class="tok-comment"># 1) Pro calls twice -&gt; check X-Cache-Status: Miss on #1, Hit on #2 with same X-Cache-Key</span>
curl -i &quot;http://127.0.0.1:8000/api/v1/catalog?building=B2&quot; -H &quot;apikey: $KEY_PRO&quot; -H &quot;Accept-Language: vi&quot;
curl -i &quot;http://127.0.0.1:8000/api/v1/catalog?building=B2&quot; -H &quot;apikey: $KEY_PRO&quot; -H &quot;Accept-Language: vi&quot;

<span class="tok-comment"># 2) Free calls the same URL -&gt; verify a DIFFERENT X-Cache-Key and X-Cache-Status: Miss (auto consumer_id:route_id isolation)</span>
curl -i &quot;http://127.0.0.1:8000/api/v1/catalog?building=B2&quot; -H &quot;apikey: $KEY_FREE&quot; -H &quot;Accept-Language: vi&quot;

<span class="tok-comment"># 3) Pro switches Accept-Language to en -&gt; verify a new X-Cache-Key and Miss</span>
curl -i &quot;http://127.0.0.1:8000/api/v1/catalog?building=B2&quot; -H &quot;apikey: $KEY_PRO&quot; -H &quot;Accept-Language: en&quot;

<span class="tok-comment"># 4) Manual purge of a single key on local Admin API (:8001, localhost only!)</span>
<span class="tok-comment"># Copy the X-Cache-Key header value from step 1 into CACHE_KEY:</span>
CACHE_KEY=&lt;PASTE_X_CACHE_KEY_HERE&gt;
curl -i -X DELETE &quot;http://127.0.0.1:8001/proxy-cache/$CACHE_KEY&quot;</code></pre>

<p><strong>How to verify locally on your <code>kong:3.9</code> (not executed on authoring machine):</strong> Per Kong&#39;s <code>proxy-cache</code> key builder (<code>consumer_id:route_id</code> prefix + method + URI + <code>vary_query_params</code> + <code>vary_headers</code>), check that Request 1 returns <code>X-Cache-Status: Miss</code> with a SHA-256 <code>X-Cache-Key</code>, Request 2 returns the identical <code>X-Cache-Key</code> with <code>X-Cache-Status: Hit</code> and an incrementing <code>Age</code> header, while Request 3 (<code>KEY_FREE</code>) and Request 4 (<code>Accept-Language: en</code>) each produce a <em>different</em> <code>X-Cache-Key</code> and <code>X-Cache-Status: Miss</code> — confirming consumer isolation works without putting <code>X-Consumer-ID</code> in <code>vary_headers</code>. Also verify on your local <code>kong:3.9</code> container whether <code>DELETE /proxy-cache/$CACHE_KEY</code> on Admin API <code>:8001</code> returns <code>204 No Content</code> (or <code>404</code> if expired) under your DB-less setup.</p>

<h3>6. Attacker perspective, real incidents, and defense checklist</h3>
<p>A misconfigured gateway cache is a goldmine for attackers. Know these four attack patterns cold:</p>
<ul>
  <li><strong>Cross-tenant / Cross-user Cache Leak (OWASP API1:2023 via shared cache):</strong> If an attacker knows an endpoint is cached without consumer isolation (or ignores <code>private</code>), they wait for a privileged user to visit the endpoint and immediately harvest that user&#39;s cached response at <code>X-Cache-Status: Hit</code>.</li>
  <li><strong>Web Cache Poisoning (poisoning cache via an unkeyed header):</strong> Suppose your backend generates pagination links using an <em>unkeyed</em> request header such as <code>X-Forwarded-Host</code> or <code>X-Forwarded-Prefix</code> (e.g., <code>&quot;nextUrl&quot;: &quot;https://evil.example/api/v1/catalog?page=2&quot;</code>). Because <code>X-Forwarded-Host</code> is NOT in the cache key, the attacker sends one poisoned request on a cache <code>Miss</code>, and Kong cheerfully serves the attacker&#39;s malicious URL to every legitimate user for the next 60 seconds! Fix: strip/overwrite untrusted forwarding headers at the gateway (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">Lesson 4.1</a>) and never build URLs in backend responses from raw client headers.</li>
  <li><strong>Cache-Busting DoS (OWASP API4:2023):</strong> An attacker floods <code>/api/v1/catalog?_cb=1</code>, <code>?_cb=2</code>, …, <code>?_cb=50000</code>. If your gateway hashes raw query strings into the cache key, every call misses the cache, evicts legitimate entries from Kong&#39;s <code>memory</code> dictionary, and pushes 100% of requests straight through to the upstream (Demo 2 Phase 3: 20/20 Misses and 20 upstream hits; under production load this can saturate PostgreSQL CPU). Fix: strict <code>vary_query_params</code> allowlist + rate limiting (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>).</li>
  <li><strong>Abusing an Exposed Admin API Purge:</strong> If Kong&#39;s Admin API (<code>:8001</code>) is accidentally exposed to the Internet (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>), an attacker can call <code>DELETE /proxy-cache</code> in a loop to wipe your cache every second and trigger a permanent thundering herd against your database.</li>
</ul>

<div class="callout danger"><p><strong>Real proxy caching lesson from cuongthai.com:</strong> On <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose on a single 6 GB RAM VPS), a real misconfiguration caused nginx to swallow Next.js&#39;s <code>Cache-Control</code> header. That single silent header drop shows why gateway/proxy caching is dangerous when untested: your Node.js or Spring Boot code looks 100% correct in Git, all unit tests pass, yet the middle proxy quietly overrides or ignores caching intent in production — either leaking private pages or failing to cache hot public endpoints while RAM stays tight on a 6 GB VPS!</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Attach <code>proxy-cache</code> per route, NEVER globally</div><div class="lz-nsub">Opt in only specific read-only <code>GET</code>/<code>HEAD</code> routes (like catalogs and schedules). Leave <code>/me/*</code>, auth, billing, and write routes completely outside the plugin.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Enforce <code>cache_control: true</code> &amp; protect <code>Set-Cookie</code> yourself</div><div class="lz-nsub">Remember <code>cache_control</code> defaults to <code>false</code>! Enable <code>cache_control: true</code> so Kong obeys <code>private</code>/<code>no-store</code>, cache only <code>200</code> JSON (no <code>4xx</code>/<code>5xx</code>), and protect <code>Set-Cookie</code> yourself by never attaching <code>proxy-cache</code> to cookie-issuing routes (and emitting <code>Cache-Control: private, no-store</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Allowlist query params &amp; normalize low-cardinality <code>Vary</code></div><div class="lz-nsub">Kong auto-isolates authenticated routes by <code>consumer_id:route_id</code> (do not put <code>X-Consumer-ID</code> in <code>vary_headers</code>); for custom gateways or pre-auth proxies, include verified consumer/tier identity explicitly. Allowlist <code>vary_query_params</code>, normalize <code>Accept-Language</code>/<code>Accept-Encoding</code>, and strip spoofed <code>X-Forwarded-Host</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Design invalidation for N nodes, not 1 laptop</div><div class="lz-nsub">Accept short TTLs on Kong OSS <code>memory</code>, or move instant cross-node invalidation to shared Redis (or commercial <code>proxy-cache-advanced</code>) — and lock Admin API <code>:8001</code> to localhost/private network.</div></div></div>
</div>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>Declarative GitOps + cache-safety checklist in PR review:</strong> Every <code>proxy-cache</code> block lives in <code>kong.yml</code> inside Git (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>). Reviewers reject any PR that attaches <code>proxy-cache</code> globally, sets <code>cache_control: false</code>, caches <code>5xx</code> codes, or puts <code>User-Agent</code>/<code>Cookie</code> into <code>vary_headers</code>.</li>
  <li><strong>Automated two-consumer staging test:</strong> Before promoting to production, CI calls each cached route on staging with <em>two different API keys / accounts</em> (e.g., <code>KEY_PRO</code> then <code>KEY_FREE</code>) and with two <code>Accept-Language</code> / <code>Accept-Encoding</code> pairs, asserting distinct <code>X-Cache-Key</code> values, zero cross-tenant data bleed, and <code>X-Cache-Status: Bypass</code> on <code>/api/v1/me/profile</code>.</li>
  <li><strong>Lock Admin API off the Internet &amp; scope consumer keys:</strong> Admin API (<code>:8001</code>) stays bound to localhost/private network so external attackers cannot purge caches or inspect keys; every client gets its own revocable key so per-consumer cache entries stay clean.</li>
  <li><strong>Watch cache hit ratio, p95 latency, 5xx rate, and memory usage per route:</strong> A sudden drop in cache hit ratio (e.g., from 90% down to 5%) is an immediate early warning of either a frontend deploying a new random query param or a cache-busting bot attack!</li>
  <li><strong>Canary rollout with explicit rollback criteria:</strong> Roll out new cache TTLs or <code>vary_headers</code> to a staging/canary slice first; if hit ratio collapses, stale-data support tickets spike, or JSON decode errors appear on clients, revert the Git commit immediately.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;We enabled response caching on our API Gateway, and suddenly Free users started seeing Pro users&#39; pricing data. What caused it and how do you fix it?&quot;</strong><br>
    <em>Model answer:</em> Either a custom gateway / reverse proxy / pre-auth cache hashed only the HTTP method and URL without consumer identity, OR Kong ran with <code>proxy-cache</code> on an unauthenticated route / with its default <code>cache_control: false</code> caching a <code>private</code> response. When a Pro user warmed the cache, Free users hit the same slot and bypassed backend authorization. Fix: never cache personal <code>private</code> endpoints at a shared gateway, turn on <code>cache_control: true</code> (default is <code>false</code>), and ensure consumer isolation — on authenticated Kong routes, <code>proxy-cache</code> already prefixes <code>consumer_id:route_id</code> automatically (do not put <code>X-Consumer-ID</code> in <code>vary_headers</code>); on custom gateways or pre-auth caches, explicitly include the verified consumer/tier identity in the cache key.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;Why not just pass the user&#39;s raw <code>Authorization</code> header into <code>vary_headers</code>?&quot; — Putting raw JWTs or session tokens into the cache key splits the cache into one entry per user/token (destroying hit ratio once JWTs rotate every 15 minutes) and risks storing personal data in shared gateway RAM; per-user data usually belongs in browser cache (<code>private</code> + <code>ETag</code>) or in-service Redis instead.<br>
    <em>Common mistake:</em> Suggesting &quot;just lower TTL to 5 seconds&quot; — a 5-second leak is still a severe security breach!</li>
  <li><strong>[1–2 years Backend] &quot;Explain what the <code>Vary</code> header does at an API Gateway, and name one bug from forgetting it and one bug from overusing it.&quot;</strong><br>
    <em>Model answer:</em> <code>Vary</code> tells caches which request headers (like <code>Accept-Language</code> or <code>Accept-Encoding</code>) change the response representation so the cache stores separate variants under different keys. Forgetting <code>Vary: Accept-Encoding</code> can serve raw gzip binary (<code>0x1f8b</code>) to a client expecting plain JSON, crashing <code>JSON.parse</code>. Overusing it — such as varying on <code>User-Agent</code> or unnormalized headers — causes cache key explosion, collapsing hit ratio toward 0% and wasting RAM.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;What if clients send <code>Accept-Language: vi-VN,vi;q=0.9</code> vs. <code>vi</code>?&quot; — Without normalization at the gateway/edge, those create duplicate cache slots for the exact same Vietnamese JSON; normalizing to a small set (<code>vi</code>/<code>en</code>) keeps hit ratio high.<br>
    <em>Common mistake:</em> Thinking <code>Vary</code> controls cache expiration time (that is <code>Cache-Control: max-age</code> / <code>cache_ttl</code>, not <code>Vary</code>).</li>
  <li><strong>[2–3 years / Senior] &quot;You run 4 Kong OSS nodes behind a load balancer with <code>proxy-cache</code> (<code>strategy: memory</code>). An admin updates room prices and calls Kong&#39;s Admin API to purge the cache, yet 75% of users still see old prices. Why?&quot;</strong><br>
    <em>Model answer:</em> Kong OSS <code>proxy-cache</code> only supports <code>strategy: memory</code>, meaning each of the 4 nodes keeps its own isolated local RAM cache. Calling purge on one node only clears 1/4 of the cluster; the other 3 nodes keep serving stale hits until TTL expires. Fixes: (1) use a short TTL (e.g., 10–30 s) if slight staleness is acceptable, (2) fan out the purge call to all 4 internal nodes (brittle as nodes autoscale), or (3) move shared caching with instant invalidation to Redis (either via commercial <code>proxy-cache-advanced</code> or an in-service/BFF Redis layer).<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;Why shouldn&#39;t you just run <code>DELETE /proxy-cache</code> (flush everything) on every database write?&quot; — Flushing the entire cache evicts unrelated hot keys simultaneously and triggers a cache stampede (thundering herd) against PostgreSQL.<br>
    <em>Common mistake:</em> Assuming Kong OSS <code>proxy-cache</code> automatically synchronizes memory caches across nodes or natively supports Redis without <code>proxy-cache-advanced</code>.</li>
  <li><strong>[3+ years / System Design] &quot;How does Web Cache Poisoning work against a cached API Gateway, and how do you defend against both Cache Poisoning and Cache-Busting DoS?&quot;</strong><br>
    <em>Model answer:</em> In Web Cache Poisoning, an attacker exploits an <em>unkeyed input</em> (like <code>X-Forwarded-Host</code>) that influences the response body (e.g., pagination links) without being included in the cache key — poisoning the cached response served to all subsequent victims. In Cache-Busting DoS, an attacker varies a <em>keyed</em> input (like random query params <code>?_cb=1..N</code>) to force 100% cache misses and overload the origin database. Defenses: strip/overwrite untrusted forwarding headers at the gateway, never reflect raw client headers into responses, strictly allowlist <code>vary_query_params</code>, normalize <code>vary_headers</code>, and pair caching with rate limiting.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;Where should you cache: CDN, API Gateway, or in-service Redis?&quot; — Public/static assets at CDN; read-heavy public or tier-scoped JSON endpoints at the API Gateway to protect app servers; user-specific or fine-grained domain objects in Redis inside the service where write paths can invalidate exact keys cleanly.<br>
    <em>Common mistake:</em> Confusing cache poisoning (serving malicious data via a Hit) with cache busting (forcing Misses to DoS the DB).</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all three demos on your machine:</strong> execute <code>node chay/api-gateway-4-2-cache/01-proxy-cache-hit-miss-va-khoa-consumer.mjs</code> and <code>02-vary-header-va-bay-phan-manh.mjs</code> directly. For Demo 3 on your own machine (no <code>cong-cu/redis-tam.mjs</code> needed), run <code>npm i ioredis</code>, start <code>docker run -d --name lab-redis -p 127.0.0.1:6379:6379 redis:7</code>, and execute the standalone script <code>node chay/api-gateway-4-2-cache/03-xoa-cache-va-nhieu-node-redis-doc-lap.mjs</code> (inside this course repo you can also run <code>03-xoa-cache-va-nhieu-node-redis.mjs</code> directly). Inspect every <code>X-Cache-Status</code> and <code>X-Cache-Key</code> line.</li>
    <li><strong>Fix <code>buggyGateway</code> in Demo 1:</strong> open <code>chay/api-gateway-4-2-cache/01-proxy-cache-hit-miss-va-khoa-consumer.mjs</code>, update <code>buggyGateway</code> to include <code>identity.consumerId</code> in <code>rawKey</code> AND skip caching whenever <code>cache-control</code> contains <code>private</code>/<code>no-store</code> or <code>set-cookie</code> is present. Re-run and verify Free no longer sees Pro&#39;s 65,000 VND price or <code>SE180001-PRO</code>.</li>
    <li><strong>Add a second allowlisted query param in Demo 2:</strong> open <code>chay/api-gateway-4-2-cache/02-vary-header-va-bay-phan-manh.mjs</code>, add <code>page</code> to the <code>safe-vary</code> cache key (alongside <code>building</code>), and verify that <code>?building=B2&amp;page=1</code> and <code>?building=B2&amp;page=2</code> produce two distinct cache keys while <code>?building=B2&amp;page=1&amp;_cb=99</code> still hits page 1&#39;s key.</li>
    <li><strong>Fix Phase 1 multi-node purge in Demo 3:</strong> in <code>chay/api-gateway-4-2-cache/03-xoa-cache-va-nhieu-node-redis-doc-lap.mjs</code> (or <code>03-xoa-cache-va-nhieu-node-redis.mjs</code>), add a second <code>DELETE /_admin/proxy-cache/…</code> call to <code>GW_B_PORT</code> right after purging <code>GW_A_PORT</code>, re-run, and confirm Node B now returns <code>Miss | status=MAINTENANCE (v2)</code> — then think about why fanning out purges manually breaks when Kubernetes autoscales from 2 nodes to 12!</li>
  </ol>
  <p><strong>Done when:</strong> your patched <code>01-proxy-cache-hit-miss-va-khoa-consumer.mjs</code> shows zero Pro data leaking to Free on both gateways, your updated <code>02-vary-header-va-bay-phan-manh.mjs</code> separates <code>page=1</code> vs. <code>page=2</code> while ignoring <code>_cb</code>, and your modified Demo 3 script returns <code>MAINTENANCE (v2)</code> on both Node A and Node B in Phase 1.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Proxy Cache (<code>proxy-cache</code>)</span><span class="v">Gateway plugin that stores eligible upstream responses and serves subsequent identical requests without hitting the backend.</span></div>
  <div class="kv"><span class="k">Cache Hit / Miss / Bypass / Refresh</span><span class="v"><code>Hit</code> served from cache; <code>Miss</code> fetched from upstream and cached; <code>Bypass</code> skipped caching (e.g., <code>POST</code>, unlisted <code>Content-Type</code>, or <code>private</code>/<code>no-store</code> when <code>cache_control: true</code> — Kong does not auto-bypass <code>Set-Cookie</code>); <code>Refresh</code> re-fetched stale/revalidated entry.</span></div>
  <div class="kv"><span class="k">Cache Key</span><span class="v">Deterministic hash (e.g., SHA-256) of consumer/route prefix (auto-added by Kong on authenticated routes), method, path, allowlisted query params, and <code>Vary</code> headers identifying a cache slot.</span></div>
  <div class="kv"><span class="k"><code>Vary</code> Header</span><span class="v">HTTP header naming which request headers (like <code>Accept-Language</code>, <code>Accept-Encoding</code>) change the response and must split the cache key.</span></div>
  <div class="kv"><span class="k">Cache Invalidation / Purge</span><span class="v">Removing or expiring stale cached responses when underlying data changes (via TTL, Admin API <code>DELETE</code>, or event-driven Redis <code>DEL</code>).</span></div>
  <div class="kv"><span class="k">Cache Key Explosion / Cache Busting</span><span class="v">Putting high-cardinality inputs (<code>User-Agent</code>, random query params) into the cache key so every request misses and floods the backend.</span></div>
  <div class="kv"><span class="k">Web Cache Poisoning</span><span class="v">Attack where an unkeyed header (like <code>X-Forwarded-Host</code>) alters a cached response that is then served to legitimate users.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Gateway caching protects your backend before app code even runs:</strong> safe read-only endpoints drop from ~49 ms upstream round-trips to ~1 ms <code>X-Cache-Status: Hit</code> replies (Demo 1).</li>
  <li><strong>Know Kong 3.9 OSS boundaries:</strong> built-in <code>proxy-cache</code> only uses per-node local RAM (<code>strategy: memory</code>); shared Redis caching at Kong requires commercial <code>proxy-cache-advanced</code> (or an in-service/BFF Redis cache).</li>
  <li><strong>Never cache unsafe traffic — and enforce <code>Set-Cookie</code> safety yourself:</strong> attach <code>proxy-cache</code> per route (never globally), explicitly enable <code>cache_control: true</code> (default is <code>false</code>!) so Kong obeys RFC 7234 (<code>private</code>, <code>no-store</code>, <code>s-maxage</code>/<code>max-age</code>), cache only <code>GET</code>/<code>HEAD</code> <code>200</code> JSON, and protect <code>Set-Cookie</code> routes yourself (Kong does not auto-bypass <code>Set-Cookie</code> — omit the plugin on cookie routes and emit <code>Cache-Control: private, no-store</code>).</li>
  <li><strong>Design tight, consumer-safe cache keys:</strong> Kong automatically prefixes keys with <code>consumer_id:route_id</code> on authenticated routes (never put <code>X-Consumer-ID</code> in <code>vary_headers</code>); only add consumer/tier identity manually in custom gateways or pre-auth caches. Normalize <code>Accept-Language</code> &amp; <code>Accept-Encoding</code> for <code>Vary</code>, and strictly allowlist <code>vary_query_params</code> to block cache-busting floods.</li>
  <li><strong>Plan invalidation for N nodes:</strong> purging one node&#39;s local <code>memory</code> cache leaves other nodes serving stale data (Demo 3 Phase 1); use short TTLs for tolerant catalogs, or move instant multi-node invalidation to shared Redis + event-driven <code>DEL</code> (simulated with custom Node gateways in Demo 3 Phase 2; in production, use commercial <code>proxy-cache-advanced</code> or a BFF/service Redis layer).</li>
  <li><strong>Next up:</strong> once responses are transformed and cached cleanly, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Lesson 4.3</a> tackles browser CORS rules, gzip/brotli compression, and timeout/retry storms at the gateway.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Official Documentation</span><span class="lc-sub">Reference for proxy-cache configuration, cache keys, and Kong 3.x plugins (note: newer docs also list commercial proxy-cache-advanced beyond kong:3.9 OSS).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Caching &amp; Vary</span><span class="lc-sub">Authoritative guide to Cache-Control directives, Age, Vary, and shared vs. private caches.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Covers API1:2023 (Broken Object Level Authorization — cross-tenant leaks via shared cache) and API4:2023 (Unrestricted Resource Consumption — cache-busting DoS).</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Core commands (GET/SET EX/DEL) and patterns for shared multi-node caching and instant invalidation.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.2 · Biến đổi và cache ở tầng gateway</span>
<h2>Cache response ở gateway: <code>proxy-cache</code>, khoá cache an toàn theo consumer, <code>Vary</code> và xoá cache khi dữ liệu đổi</h2>
<p class="lead">Mỗi khi client hỏi đi hỏi lại cùng một danh sách phòng lab hay bảng giá gói cước, đẩy request xuyên qua Node.js / Spring Boot xuống tận PostgreSQL là đốt CPU và làm tăng độ trễ một cách vô ích. Cache (lưu tạm) những response an toàn ngay ở API Gateway biến một lượt gọi CSDL ~50 ms thành cú trả lời ~1 ms mà không cần đánh thức backend. Thế nhưng chỉ một khoá cache thiếu thông tin có thể đưa bảng giá riêng của khách Pro cho khách Free, thiếu một header <code>Vary</code> có thể trả chuỗi nén gzip rác cho client đọc JSON thường, và xoá cache trên một node gateway vẫn để node thứ hai trả dữ liệu cũ. Bài này dạy bạn cách hoạt động của plugin <strong><code>proxy-cache</code></strong> trên Kong 3.9 OSS, cách thiết kế <strong>khoá cache tách theo consumer và luật <code>Vary</code></strong>, <strong>những thứ tuyệt đối không được cache ở gateway</strong>, và cách <strong>xoá cache khi dữ liệu đổi trên cụm nhiều node gateway</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nginx/learn?lessonSlug=nginx-5-2-cai-gi-duoc-cache">Nginx 5.2 (Cái gì được cache, và vụ rò rỉ khi có thứ lẽ ra không nên)</a> và <a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1 (Cache HTTP cho API: Cache-Control, ETag và 304)</a>: bạn đã biết các chỉ thị <code>Cache-Control</code> (<code>public</code>, <code>private</code>, <code>no-cache</code>, <code>no-store</code>, <code>max-age</code>), cách <code>ETag</code>/<code>If-None-Match</code> trả <code>304 Not Modified</code>, và vì sao gắn nhầm <code>public</code> lên endpoint cá nhân làm lộ dữ liệu qua cache dùng chung. Bài này KHÔNG giảng lại lý thuyết cache HTTP gốc — mà đi sâu vào <strong>cơ chế <code>proxy-cache</code> của Kong 3.9 OSS, khoá cache theo consumer ở tầng gateway, chuẩn hoá <code>Vary</code> &amp; chống phá cache, xoá cache trên cụm nhiều node (<code>memory</code> vs. Redis dùng chung) và các kiểu tấn công nhắm vào cache ở cổng</strong>.</p></div>

<h3>1. Cache ở gateway là gì — tờ thông báo dán ở quầy lễ tân, và vị trí của nó trong hệ thống</h3>
<p>Quay lại liên tưởng toà nhà văn phòng nhiều công ty. API Gateway là quầy lễ tân đứng trước Tầng 4 (<code>rooms-service</code> viết bằng Node.js) và Tầng 5 (<code>booking-service</code> viết bằng Spring Boot). Sáng đăng ký môn học, 300 sinh viên bước vào sảnh hỏi đúng một câu: <em>&quot;Toà B2 đang mở những phòng lab AI nào?&quot;</em> Nếu không có cache ở cổng, lễ tân phải bấm điện thoại lên Tầng 4 đủ 300 lần, và Tầng 4 phải mở sổ cái (PostgreSQL) tra đủ 300 lượt.</p>
<p>Khi bật <strong>response caching (lưu tạm phản hồi) ở gateway</strong>, ngay lượt hỏi đầu tiên nhận được câu trả lời từ Tầng 4, lễ tân <strong>in một tờ thông báo dán sẵn lên mặt kính quầy</strong> kèm hạn dùng 30 giây (<strong>TTL — Time To Live / thời gian sống</strong>). 299 sinh viên kế tiếp hỏi cùng câu đó, lễ tân chỉ tay vào tờ giấy trong chưa tới 1 mili-giây, điện thoại Tầng 4 thậm chí không đổ chuông! Một request đi qua bộ cache ở cổng sẽ rơi vào đúng một trong ba kịch bản sau:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Khớp route &amp; kiểm vé</span><span class="lz-d">Gateway khớp route, xác thực người gọi (<code>key-auth</code>/JWT, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Bài 2.1</a>), rồi dựng một <strong>khoá cache (cache key)</strong> nhất định.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tra kho cache</span><span class="lz-d">Tra kho nhớ (RAM cục bộ ở Kong OSS hoặc Redis dùng chung). Nếu phương thức không được cache (như <code>POST</code>/<code>PATCH</code>) thì đi thẳng nhánh <strong><code>Bypass</code></strong> (bỏ qua cache).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3a (Hit)</span><span class="lz-t">Trả ngay tại quầy</span><span class="lz-d">Trúng cache (<code>Hit</code>) và còn hạn! Gateway trả ngay mã trạng thái, header và body đã lưu kèm <code>X-Cache-Status: Hit</code> và <code>Age</code>. Không chạm tới service phía sau.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3b (Miss)</span><span class="lz-t">Chuyển xuống upstream</span><span class="lz-d">Trượt cache (<code>Miss</code>) hoặc đã hết hạn. Gateway chuyển request xuống Node.js / Spring Boot rồi soi mã trạng thái, <code>Content-Type</code> và (khi bật <code>cache_control: true</code>) header <code>Cache-Control</code> trả về.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lưu lại hoặc bỏ qua</span><span class="lz-d">Nếu đủ điều kiện (đúng mã phản hồi &amp; <code>Content-Type</code>, không phải <code>private</code>/<code>no-store</code> khi bật <code>cache_control: true</code> — lưu ý mặc định là <code>false</code>, và Kong <strong>không</strong> tự xét <code>Set-Cookie</code>), lưu theo khoá rồi trả <code>X-Cache-Status: Miss</code>; ngược lại trả <code>Bypass</code>.</span></div>
</div>

<h4>Cache ở gateway khác gì cache trình duyệt, CDN và Redis trong service?</h4>
<p>Nhiều bạn thắc mắc: <em>&quot;Trong Express/Spring Boot em đã có Redis rồi, sao còn phải cache ở Kong?&quot;</em> Thực ra mỗi tầng cache chắn một nút cổ chai khác nhau:</p>

<table>
  <thead>
    <tr><th>Tầng cache</th><th>Nằm ở đâu</th><th>Dùng chung nhiều người?</th><th>Tiết kiệm được gì</th><th>Hợp nhất cho</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Cache trình duyệt / app</strong></td><td>Ngay máy người dùng</td><td>Không (riêng từng thiết bị)</td><td>Không tốn cả vòng mạng</td><td>Dữ liệu riêng từng người dùng <code>private</code> + <code>ETag</code></td></tr>
    <tr><td><strong>Cache biên CDN</strong> (vd Cloudflare)</td><td>Các nút mạng gần người dùng</td><td>Có (dữ liệu công khai)</td><td>Độ trễ mạng đường dài + băng thông VPS</td><td>Tệp tĩnh, ảnh/video trên R2, trang công khai</td></tr>
    <tr><td><strong>Cache API Gateway</strong> (Kong <code>proxy-cache</code>)</td><td>Ngay cửa vào backend</td><td>Có (theo route + khoá/consumer)</td><td>Xác thực + CPU app + đóng gói JSON + CSDL</td><td>Endpoint API đọc nhiều (danh mục phòng, lịch, bảng giá theo gói)</td></tr>
    <tr><td><strong>Cache Redis trong service</strong> (Express / Spring)</td><td>Bên trong từng microservice</td><td>Có (theo từng đối tượng nghiệp vụ)</td><td>Truy vấn SQL nặng &amp; phép join</td><td>Dữ liệu phức tạp theo từng user, truy vấn con, xoá mịn theo từng bản ghi</td></tr>
  </tbody>
</table>

<p>Hiểu ngắn gọn: Redis trong service (<a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">API Design 9.2</a>) cứu được PostgreSQL, <em>nhưng request vẫn phải chui vào Express/Spring Boot, chạy middleware và tuần tự hoá JSON</em>. Cache ở gateway chặn request sớm hơn một chặng — bảo vệ luôn event loop của Node.js và thread pool của Spring Boot khi lưu lượng tăng đột biến.</p>

<h3>2. Cơ chế <code>proxy-cache</code> trên Kong 3.9 OSS — và những thứ TUYỆT ĐỐI KHÔNG được cache ở gateway</h3>
<p>Trên bản mã nguồn mở <strong><code>kong:3.9</code></strong>, plugin cache dựng sẵn tên là <strong><code>proxy-cache</code></strong>. Trước khi gõ YAML, bạn phải nắm chắc hai sự thật phiên bản để không bị nhầm khi đọc trang tài liệu mới của Kong:</p>
<ul>
  <li><strong><code>proxy-cache</code> trên Kong 3.9 OSS CHỈ hỗ trợ <code>strategy: memory</code>:</strong> phản hồi được lưu trong vùng từ điển RAM dùng chung của tiến trình Nginx bên trong từng node Kong (mặc định <code>memory.dictionary_name: kong_db_cache</code>). Mỗi container Kong giữ <em>một kho RAM riêng</em>.</li>
  <li><strong>Kho cache Redis nằm ở plugin trả phí <code>proxy-cache-advanced</code>:</strong> trang tài liệu mới tại <code>developer.konghq.com</code> hay đưa ví dụ <code>proxy-cache-advanced</code> dùng <code>strategy: redis</code> — plugin đó KHÔNG có trong bản mã nguồn mở <code>kong:3.9</code>! Nếu bạn chạy nhiều node Kong OSS và cần đồng bộ cache qua Redis, bạn phải chọn giữa TTL ngắn trên <code>memory</code>, gửi lệnh purge tới từng node, đặt tầng cache Redis chung trong BFF/service, hoặc dùng bản thương mại.</li>
</ul>

<h4>Các tham số cốt lõi và header chẩn đoán của <code>proxy-cache</code></h4>
<p>Mọi response đi qua <code>proxy-cache</code> của Kong đều gắn sẵn hai header chẩn đoán để bạn kiểm tra bằng <code>curl -i</code>:</p>
<ul>
  <li><strong><code>X-Cache-Status</code>:</strong> cho biết chính xác chuyện gì vừa xảy ra — <code>Miss</code> (hỏi upstream rồi lưu), <code>Hit</code> (trả thẳng từ cache), <code>Bypass</code> (không đủ điều kiện cache, đi thẳng), hoặc <code>Refresh</code> (đã tìm thấy bản lưu trong cache nhưng không thoả mãn điều kiện tươi nên Kong phải gọi lại upstream để làm mới và cập nhật cache — ví dụ bản lưu quá hạn TTL, hoặc khi bật <code>cache_control: true</code> mà client gửi yêu cầu độ tươi chặt hơn như <code>Cache-Control: max-age=0</code> hay <code>min-fresh</code>).</li>
  <li><strong><code>X-Cache-Key</code>:</strong> mã băm SHA-256 chỉ đúng ngăn chứa trong bộ nhớ cache. Hai request sinh ra cùng <code>X-Cache-Key</code> sẽ nhận về <em>y hệt cùng một gói tin đã lưu</em>!</li>
</ul>
<p>Để quyết định gói tin nào được vào cache và giữ bao lâu, <code>proxy-cache</code> kiểm qua 5 tham số cốt lõi:</p>

<table>
  <thead>
    <tr><th>Tham số</th><th>Mặc định (Kong 3.9)</th><th>Tác dụng</th><th>Hậu quả nếu cấu hình sai</th></tr>
  </thead>
  <tbody>
    <tr><td><code>request_method</code></td><td><code>[&quot;GET&quot;, &quot;HEAD&quot;]</code></td><td>Các phương thức HTTP được phép cache.</td><td>Thêm <code>POST</code>/<code>PATCH</code>/<code>DELETE</code> sẽ cache cả lệnh ghi, bỏ qua tác dụng phụ hoặc phát lại xác nhận cũ.</td></tr>
    <tr><td><code>response_code</code></td><td><code>[200, 301, 404]</code></td><td>Các mã trạng thái upstream được Kong lưu lại.</td><td>Thêm <code>500</code>/<code>502</code>/<code>503</code> sẽ cache lỗi tạm và biến cú chớp 2 giây thành sập hết cả TTL; giữ <code>404</code> có thể tạm che khuất tài nguyên vừa tạo mới.</td></tr>
    <tr><td><code>content_type</code></td><td><code>[&quot;application/json&quot;, &quot;text/plain&quot;]</code></td><td>So khớp chính xác toàn chuỗi header <code>Content-Type</code> từ upstream.</td><td>Express/Spring hay trả <code>application/json; charset=utf-8</code>; quên liệt kê đúng biến thể này sẽ làm toàn bộ request âm thầm <code>X-Cache-Status: Bypass</code>!</td></tr>
    <tr><td><code>cache_ttl</code></td><td><code>300</code> (giây)</td><td>TTL khi <code>cache_control: false</code>, hoặc <strong>TTL dự phòng</strong> khi <code>cache_control: true</code> mà upstream không gửi <code>s-maxage</code>/<code>max-age</code>/<code>Expires</code>.</td><td>Đặt quá dài dễ giữ dữ liệu cũ lệch giữa các node; đặt quá ngắn làm giảm tỉ lệ trúng cache.</td></tr>
    <tr><td><code>cache_control</code></td><td><strong><code>false</code></strong></td><td>Khi đặt <code>true</code>, ép Kong tuân theo <code>Cache-Control</code> chuẩn RFC 7234 ở cả request lẫn response (<code>private</code>, <code>no-store</code>, <code>no-cache</code>, <code>s-maxage</code>, <code>max-age</code>).</td><td>Để nguyên mặc định <strong><code>false</code></strong> khiến Kong <em>phớt lờ</em> <code>Cache-Control: private</code> / <code>no-store</code> lẫn <code>max-age</code> của upstream! Lưu ý: ngay cả khi đặt <code>true</code>, Kong vẫn <strong>không</strong> tự xét <code>Set-Cookie</code>.</td></tr>
  </tbody>
</table>

<pre><code class="language-yaml"><span class="tok-comment"># Khối proxy-cache tối giản an toàn (gom đủ 5 tham số cốt lõi)</span>
- name: proxy-cache
  config:
    strategy: memory
    request_method: [&quot;GET&quot;, &quot;HEAD&quot;]
    response_code: [200]
    content_type: [&quot;application/json&quot;, &quot;application/json; charset=utf-8&quot;]
    cache_ttl: 30
    cache_control: true   <span class="tok-comment"># mặc định là false — bật true để Kong tôn trọng Cache-Control từ upstream!</span></code></pre>

<h4>Khi bật <code>cache_control: true</code>: <code>max-age</code> của upstream và <code>Cache-Control</code> từ phía client</h4>
<p>Hai quy tắc chuẩn RFC 7234 dưới đây rất hay gây bỡ ngỡ ngoài thực tế khi bạn bật <code>cache_control: true</code>:</p>
<ul>
  <li><strong><code>s-maxage</code> / <code>max-age</code> của upstream ghi đè <code>cache_ttl</code>:</strong> với <code>cache_control: true</code>, Kong tính thời gian sống thực tế theo header <code>Cache-Control</code> từ upstream — ưu tiên <code>s-maxage</code> (dành cho cache dùng chung), rồi tới <code>max-age</code> (hoặc <code>Expires</code>). Tham số <code>cache_ttl</code> trong cấu hình <em>chỉ là giá trị dự phòng</em> khi upstream không gửi chỉ thị thời hạn! Nếu bạn đặt <code>cache_ttl: 30</code> trong <code>kong.yml</code> mà dữ liệu vẫn nằm im trong cache suốt 3600 giây (hoặc 5 giây), hãy soi ngay header <code>Cache-Control</code> mà backend trả về.</li>
  <li><strong><code>Cache-Control</code> từ phía request của client có thể ép <code>Bypass</code> hoặc <code>Refresh</code>:</strong> khi bật <code>cache_control: true</code>, client gửi <code>Cache-Control: no-cache</code> hoặc <code>no-store</code> trong <em>request</em> có thể ép bỏ qua bản lưu (<code>Bypass</code>), còn gửi <code>Cache-Control: max-age=0</code> hay <code>min-fresh</code> sẽ ép <code>Refresh</code> gọi thẳng xuống upstream. Trên endpoint công khai đón lưu lượng không tin cậy, hãy kẹp thêm rate limiting (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>) — hoặc dùng <code>request-transformer</code> xoá header <code>Cache-Control</code> từ client bên ngoài nếu không muốn họ tự ý ép làm mới cache.</li>
</ul>

<h4>Những thứ TUYỆT ĐỐI KHÔNG được cache ở tầng gateway</h4>
<p>Trước khi bật <code>proxy-cache</code> trên bất kỳ route nào, hãy đối chiếu bảng này:</p>

<table>
  <thead>
    <tr><th>Loại lưu lượng</th><th>Cache ở gateway?</th><th>Vì sao — nếu lỡ cache thì hỏng gì</th></tr>
  </thead>
  <tbody>
    <tr><td><code>POST</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code></td><td><strong>KHÔNG BAO GIỜ</strong></td><td>Lệnh ghi có tác dụng phụ (tạo lịch đặt phòng, trừ tiền); cache lại sẽ bỏ qua lệnh ghi hoặc trả nhầm xác nhận cũ.</td></tr>
    <tr><td>Response có <code>Cache-Control: private</code> hoặc <code>no-store</code></td><td><strong>KHÔNG BAO GIỜ</strong></td><td>Hồ sơ cá nhân, điểm sinh viên, token hay hoá đơn sẽ bị lộ cho người khác qua kho cache dùng chung.</td></tr>
    <tr><td>Response chứa header <code>Set-Cookie</code></td><td><strong>KHÔNG BAO GIỜ</strong></td><td>Cache <code>Set-Cookie</code> đồng nghĩa phát nguyên cookie phiên đăng nhập của người A cho người B — mất tài khoản ngay lập tức! <strong>Lưu ý quan trọng:</strong> <code>proxy-cache</code> của Kong <strong>không</strong> tự động Bypass response có <code>Set-Cookie</code> ngay cả khi bật <code>cache_control: true</code> — an toàn với <code>Set-Cookie</code> do bạn tự bảo đảm bằng cách không gắn <code>proxy-cache</code> lên route phát cookie và ép upstream gửi <code>Cache-Control: private, no-store</code>.</td></tr>
    <tr><td>Mã lỗi <code>4xx</code> / <code>5xx</code> (<code>500</code>, <code>502</code>, <code>503</code>)</td><td><strong>KHÔNG BAO GIỜ</strong> (trừ khi cố ý negative-cache 404 rất ngắn)</td><td>Backend chỉ chớp lỗi 2 giây mà Kong cache <code>502 Bad Gateway</code> suốt 60 giây ⇒ bạn tự kéo sự cố 2 giây thành sập 1 phút!</td></tr>
    <tr><td>Tồn kho thời gian thực / khoá chỗ ngồi / số dư ví</td><td><strong>KHÔNG BAO GIỜ</strong></td><td>Sinh viên thấy phòng vẫn &quot;trống&quot; suốt 30 giây sau khi đã có người đặt, bấm đặt hàng loạt rồi ăn lỗi <code>409 Conflict</code>.</td></tr>
    <tr><td>Tải tệp nặng hoặc luồng SSE / AI streaming</td><td><strong>KHÔNG BAO GIỜ</strong></td><td>Nhồi gói tin nhiều MB vào từ điển <code>memory</code> của Kong sẽ đẩy văng các khoá nóng quan trọng hoặc gây cạn RAM trên VPS nhỏ (như VPS 6 GB RAM của <code>cuongthai.com</code>).</td></tr>
    <tr><td>Danh mục chỉ đọc công khai hoặc theo gói (<code>GET /api/v1/rooms</code>, <code>/api/v1/catalog</code>)</td><td><strong>NÊN DÙNG</strong></td><td>Tỉ lệ đọc/ghi rất cao, JSON nhỏ gọn, an toàn với TTL ngắn (15–60 giây) kèm khoá tách theo consumer và <code>Vary</code>.</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Bài học thật từ proxy trên cuongthai.com:</strong> Trên <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose chạy Next.js + Express), từng xảy ra sự cố thật là nginx nuốt mất header <code>Cache-Control</code> của Next.js ngay ở tầng proxy. Chỉ cần proxy hoặc gateway nuốt <code>Cache-Control</code>, hoặc bật <code>proxy-cache</code> với <code>cache_control: false</code>, ứng dụng phía sau sẽ mất hoàn toàn quyền quyết định trang nào riêng tư hay công khai! Luôn bật <code>cache_control: true</code> ở gateway và dùng <code>curl -I</code> soi lại cả header từ upstream lẫn từ gateway. (Xem thêm cách bắt lỗi proxy ghi đè header ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-3-nginx-nuot-header">Networking 8.3</a>.)</div>

<h3>3. Thiết kế khoá cache an toàn theo consumer và làm chủ <code>Vary</code></h3>
<p>Nếu cache ở gateway chỉ có một quy tắc vàng, đó là: <strong>mọi thuộc tính của request làm thay đổi nội dung response đều PHẢI nằm trong khoá cache — và bất cứ thứ gì không làm thay đổi nội dung thì KHÔNG nên đưa vào.</strong> Đưa vào quá <em>ít</em> ⇒ rò dữ liệu hoặc trả byte hỏng; đưa vào quá <em>nhiều</em> ⇒ tỉ lệ trúng cache (hit ratio) tụt về 0%.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Định danh Route / Service</span><span class="lz-v">Tránh hai route trùng dạng đường dẫn trên hai service khác nhau đụng độ nhau trong cùng kho nhớ.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Phương thức HTTP &amp; Đường dẫn</span><span class="lz-v">Ví dụ <code>GET /api/v1/catalog</code> (đường dẫn đã chuẩn hoá sau khi khớp route).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Danh tính Consumer / Gói cước</span><span class="lz-v">Trên route Kong đã xác thực (<code>key-auth</code> chạy ở độ ưu tiên 1250, trước <code>proxy-cache</code> ở mức 100), Kong <strong>tự động</strong> ghép tiền tố <code>consumer_id:route_id</code> vào khoá cache — <em>không</em> đưa <code>X-Consumer-ID</code> vào <code>vary_headers</code>. Bạn chỉ phải tự ghép danh tính consumer/gói cước khi tự viết gateway, dùng reverse proxy hoặc đặt cache trước bước xác thực.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Tham số query trong danh sách cho phép</span><span class="lz-v">Chỉ lấy tham số lọc thật sự (<code>vary_query_params: [&quot;building&quot;, &quot;page&quot;]</code>), sắp xếp chuẩn — bỏ qua tham số rác như <code>utm_source</code> hay chuỗi phá cache <code>_cb=12345</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Header <code>Vary</code> đã chuẩn hoá</span><span class="lz-v">Chỉ giữ header ít biến thể làm đổi gói tin: <code>Accept-Language</code> (gom về <code>vi</code>/<code>en</code>) và <code>Accept-Encoding</code> (<code>gzip</code>/<code>identity</code>). TUYỆT ĐỐI không đưa <code>User-Agent</code> thô vào!</span></div>
</div>

<h4>Vì sao khoá cache phải tách theo consumer — và phần nào Kong tự lo, phần nào bạn phải lo?</h4>
<p>Giả sử cổng LabFlow của bạn mở endpoint <code>GET /api/v1/catalog</code> cho cả đối tác gói Free và gói Pro (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Bài 2.1</a> và các gói Chương 3). Cả hai gọi đúng một URL, gửi API key trong header mặc định <strong><code>apikey</code></strong> của plugin <code>key-auth</code> trên Kong (nếu API của bạn dùng <code>x-api-key</code>, hãy khai báo <code>key_names: [&quot;x-api-key&quot;]</code> trong <code>key-auth</code>). Sau khi xác thực khoá, <code>key-auth</code> của Kong gắn các header <code>X-Consumer-ID</code>, <code>X-Consumer-Username</code> và <code>X-Credential-Identifier</code> chuyển xuống upstream — Kong <em>không</em> tự sinh header gói cước nào, nên <code>catalog-service</code> sẽ tra gói từ <code>X-Consumer-Username</code>/<code>X-Consumer-ID</code> (hoặc bạn gắn thêm plugin <code>acl</code> tạo <code>X-Consumer-Groups</code>, hay <code>request-transformer</code> theo consumer) rồi trả giá 65.000đ/giờ cho Pro và 100.000đ/giờ cho Free.</p>
<p><strong>Kong <code>proxy-cache</code> tự đưa gì vào khoá?</strong> Trên route đã xác thực, <code>proxy-cache</code> của Kong vốn đã tự tạo khoá băm SHA-256 từ <strong><code>consumer_id:route_id</code> + phương thức HTTP + URI + tham số query đã khai báo + <code>vary_headers</code></strong>. Vì <code>X-Consumer-ID</code> là header do <code>key-auth</code> gắn cho upstream chứ không phải header client gửi lên, đưa <code>X-Consumer-ID</code> vào <code>vary_headers</code> là sai cơ chế — thậm chí trên route chưa xác thực, client tự gửi bừa header này còn biến thành đường phá khoá cache! Bạn chỉ phải tự lo việc tách khoá theo consumer khi <strong>tự viết gateway / BFF / cấu hình Nginx</strong> hoặc đặt tầng cache <strong>đứng trước bước xác thực</strong> (như CDN hay plugin chạy trước auth).</p>
<p><strong>Chuyện gì xảy ra khi gateway tự viết hoặc cache trước auth chỉ băm <code>METHOD + URL</code>?</strong> Ngay khoảnh khắc <code>consumer-pro</code> gọi trước làm nóng cache, 100 mili-giây sau <code>consumer-free</code> gọi đúng <code>/api/v1/catalog</code>, ăn trúng <code>X-Cache-Status: Hit</code> và đọc trọn bảng giá ưu đãi bí mật của gói Pro! Nặng hơn nữa, nếu gateway còn bỏ qua <code>Cache-Control: private, no-store</code> (y hệt mặc định <code>cache_control: false</code> của Kong!), khách Free đọc luôn mã sinh viên và số dư tài khoản của khách Pro trên <code>/api/v1/me/profile</code>! Demo 1 là <strong>bản mô phỏng bằng Node.js cho lỗi này và cách vá</strong> (không phải hành vi mặc định trên route đã xác thực của Kong).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — cache sau một khoá thiếu tách biệt consumer (gateway tự viết / proxy trước auth) hoặc để mặc định <code>cache_control: false</code> trên route <code>private</code>.</strong> Kho cache dùng chung đứng <em>trước</em> bước kiểm quyền có thể khiến cú <code>Hit</code> vượt qua toàn bộ phép phân quyền của backend (<strong>OWASP API1:2023 BOLA</strong>). Trên Kong, route đã xác thực vốn tự tách khoá theo <code>consumer_id:route_id</code> — lỗi BOLA lại phát sinh khi bạn cache ở gateway tự viết/Nginx/CDN quên tách consumer, bật <code>proxy-cache</code> trên route chưa xác thực mà nội dung đổi theo header/cookie tuỳ chỉnh, hoặc quên đổi mặc định <code>cache_control: false</code> trên endpoint <code>private</code>. Nguyên tắc: (1) chỉ gắn <code>proxy-cache</code> đích danh lên route chỉ đọc, tuyệt đối không gắn toàn cục hay lên <code>/me/*</code>; (2) luôn bật <code>cache_control: true</code> (mặc định là <code>false</code>); (3) không đưa <code>X-Consumer-ID</code> vào <code>vary_headers</code> của Kong — hãy tự kiểm chứng trên <code>kong:3.9</code> của bạn bằng hai API key thật trước khi đưa lên production.</p></div>

<h4><code>Vary</code>: hai thái cực chết người — thiếu <code>Vary</code> vs. nổ khoá cache (Cache Key Explosion)</h4>
<p>Cùng một URL nhưng API thường trả ra các dãy byte khác nhau tuỳ header người gửi — phổ biến nhất là <strong><code>Accept-Language</code></strong> (tiếng Việt hay tiếng Anh) và <strong><code>Accept-Encoding</code></strong> (dữ liệu nén nhị phân <code>gzip</code> hay JSON thuần không nén). Response HTTP khai báo điều này qua <code>Vary: Accept-Language, Accept-Encoding</code>, và trong <code>proxy-cache</code> của Kong bạn liệt kê chúng ở <code>vary_headers</code>.</p>
<ul>
  <li><strong>Thiếu <code>Vary</code> (trả sai ngôn ngữ &amp; lỗi giải mã nhị phân):</strong> Nếu Client A gửi <code>Accept-Language: vi</code> + <code>Accept-Encoding: gzip</code> làm nóng cache, mà gateway quên đưa <code>Accept-Encoding</code> vào khoá, thì Client B (một script IoT hay client HTTP yêu cầu JSON không nén <code>Accept-Encoding: identity</code> bằng tiếng Anh) sẽ nhận nguyên khối byte nén gzip mở đầu bằng cặp byte nhận diện <strong><code>0x1f8b</code></strong> và văng <code>SyntaxError</code> ngay trong <code>JSON.parse()</code>! Demo 2 Pha 1 chứng minh tận mắt lỗi này.</li>
  <li><strong>Lạm dụng <code>Vary</code> (nổ khoá cache / cache-busting):</strong> Ngược lại, một bạn nghĩ <em>&quot;Thôi đưa hết mọi query parameter và cả <code>User-Agent</code> vào khoá cho chắc ăn!&quot;</em> Trên Internet có hàng nghìn chuỗi <code>User-Agent</code> (mỗi bản cập nhật trình duyệt/điện thoại là một chuỗi khác nhau) và vô hạn chuỗi truy vấn rác (<code>?_cb=1</code>, <code>?_cb=2</code>, <code>?utm_source=...</code>). Kết quả là mỗi request sinh ra một khoá mới toanh ⇒ <strong>tỉ lệ Hit tụt về 0%</strong>, RAM gateway đầy rác dùng một lần, còn 100% tải đập thẳng vào PostgreSQL! Demo 2 Pha 3 cho thấy 20 request biến thành 20 cú Miss so với chỉ 1 Miss + 19 Hit khi bạn dùng danh sách cho phép (<code>vary_query_params: [&quot;building&quot;]</code>) và chuẩn hoá <code>Accept-Language</code>/<code>Accept-Encoding</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — đưa header quá nhiều biến thể (high-cardinality như <code>User-Agent</code>, <code>Cookie</code>, <code>Accept-Language</code> thô) hoặc query không lọc vào khoá cache.</strong> Ngay cả <code>Accept-Language</code> cũng có hàng chục biến thể thô (<code>en-US,en;q=0.9</code>, <code>en-GB</code>, <code>en-AU;q=0.8</code>) mà với API của bạn đều có nghĩa là &quot;tiếng Anh&quot;. Chuẩn hoá header về một tập giá trị nhỏ gọn (<code>vi</code>/<code>en</code>; <code>gzip</code>/<code>identity</code>) và chỉ cho phép các tham số lọc thật sự giúp số lượng khoá cực nhỏ, giữ tỉ lệ Hit cao và miễn nhiễm với thẻ quảng cáo (<code>utm_*</code>) lẫn bão phá cache. (Đọc thêm cách thiết kế khoá ở tầng CDN tại <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-2-cache-dung">Networking 8.2</a>.)</p></div>

<h3>4. Xoá cache khi dữ liệu đổi — và cái bẫy nhiều node gateway dùng <code>strategy: memory</code></h3>
<p>Trong khoa học máy tính có câu nói kinh điển: <em>&quot;Chỉ có hai thứ khó nhất: đặt tên biến và xoá cache đúng lúc (cache invalidation).&quot;</em> Ở tầng API Gateway, việc xoá cache càng lắt léo hơn vì gateway KHÔNG nắm cơ sở dữ liệu — <code>booking-service</code> cập nhật PostgreSQL, còn tờ thông báo cũ vẫn đang dán trên quầy lễ tân của gateway!</p>
<p>Khó hơn nữa, trên thực tế hiếm khi ai chạy chỉ một container gateway (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a> đã chỉ rõ vì sao phải chạy tối thiểu hai node gateway sau load balancer). Hãy nhìn xem chuyện gì xảy ra khi bạn chạy <strong>2 node Kong OSS dùng <code>strategy: memory</code></strong> và quản trị viên chuyển phòng <code>AI-B2</code> từ <code>AVAILABLE</code> sang <code>MAINTENANCE</code>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">T = 0s</span><span class="lz-t">Cả 2 node đều nóng cache</span><span class="lz-d">RAM cục bộ của Node A lưu <code>AVAILABLE (v1)</code>. RAM cục bộ của Node B CŨNG lưu <code>AVAILABLE (v1)</code> (TTL 60 giây).</span></div>
  <div class="lz-step"><span class="lz-k">T = 5s</span><span class="lz-t">Gửi lệnh ghi PATCH</span><span class="lz-d">Quản trị gọi <code>PATCH /api/v1/rooms/AI-B2/status</code> → PostgreSQL đổi thành <code>MAINTENANCE (v2)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">T = 6s</span><span class="lz-t">Lệnh purge chỉ trúng Node A</span><span class="lz-d">Script gọi <code>DELETE /proxy-cache/&lt;key&gt;</code> vào Admin API của Node A → Node A xoá sạch kho RAM riêng (HTTP 204).</span></div>
  <div class="lz-step"><span class="lz-k">T = 7s</span><span class="lz-t">Lệch dữ liệu giữa 2 cửa!</span><span class="lz-d">Sinh viên hỏi qua Node A → thấy <code>MAINTENANCE (v2)</code> mới. Bấm F5 rơi sang Node B → lại thấy <code>AVAILABLE (v1)</code> cũ rích từ RAM của Node B!</span></div>
</div>

<h4>Bốn chiến lược xoá cache thực chiến ở tầng gateway</h4>
<table>
  <thead>
    <tr><th>Chiến lược</th><th>Cách hoạt động</th><th>Ưu điểm</th><th>Nhược điểm / Khi nào tránh</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Chỉ dùng TTL ngắn</strong> (vd 10–30 giây)</td><td>Không purge gì cả; để bản lưu tự hết hạn.</td><td>Backend và gateway không phụ thuộc nhau; chạy mượt trên Kong OSS <code>strategy: memory</code> dù có N node.</td><td>Người dùng phải chấp nhận trễ tối đa N giây — không dùng được khi dữ liệu đổi phải hiện ngay.</td></tr>
    <tr><td><strong>2. Purge chủ động qua Admin API</strong> (<code>DELETE /proxy-cache/&lt;key&gt;</code>)</td><td>Backend (hoặc webhook) gọi Admin API nội bộ của Kong để xoá đúng khoá sau khi ghi CSDL.</td><td>Cập nhật ngay tức thì trên 1 node mà không chờ hết TTL.</td><td>Với <code>memory</code> trên N node phải gọi xoá đủ CẢ N node; Admin API phải khoá chặt nội bộ; xoá sạch toàn kho dễ gây bão truy vấn vào CSDL!</td></tr>
    <tr><td><strong>3. Kho Redis dùng chung + <code>DEL</code> theo sự kiện</strong></td><td>Mọi node gateway cùng đọc/ghi một cụm Redis chung; khi <code>PATCH</code>/<code>PUT</code>/<code>DELETE</code> thành công, service xoá đúng khoá trong Redis.</td><td>Một lệnh <code>DEL</code> làm sạch đồng bộ mọi node gateway ngay lập tức (minh hoạ bằng gateway Node tự viết ở Demo 3 Pha 2 — <em>không</em> phải <code>proxy-cache</code> của Kong 3.9 OSS).</td><td>Trên Kong, kho Redis dựng sẵn nằm ở bản trả phí <code>proxy-cache-advanced</code> (hoặc chuyển cache dùng chung xuống tầng BFF/service); thêm 1 chặng mạng tới Redis (~1 ms).</td></tr>
    <tr><td><strong>4. Khoá/URL gắn phiên bản</strong> (vd <code>?v=20261228</code> hoặc hash)</td><td>Mỗi lần đổi dữ liệu danh mục thì phát hành mã phiên bản bất biến mới.</td><td>Không cần điều phối lệnh purge; an toàn xuyên suốt cả CDN + gateway + trình duyệt.</td><td>Client phải biết mã phiên bản mới trước (hợp danh mục/cấu hình hơn là trạng thái phòng thay đổi liên tục).</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 3 — xoá sạch toàn bộ cache nóng cùng lúc gây bão giẫm đạp (Cache Stampede / Thundering Herd).</strong> Giả sử một khoá nóng (<code>GET /api/v1/catalog</code>) đang hứng 500 request/giây với TTL 60 giây — bình thường cứ hết 60 giây mới phải nạp lại 1 lần, tức PostgreSQL chỉ nhận khoảng 1 truy vấn mỗi phút cho khoá đó (≈ 1/30.000 lượt gọi). Ai đó chạy lệnh <code>DELETE /proxy-cache</code> quét sạch toàn bộ kho vào giờ cao điểm — lập tức 500 request/giây cùng Miss đồng loạt rồi lao thẳng vào PostgreSQL làm sập CSDL! Luôn chỉ xoá <em>đúng khoá</em> vừa thay đổi (tránh quét sạch giờ cao điểm), đặt TTL lệch nhau nhẹ và kết hợp khoá gom truy vấn (single-flight) khi dựng lại khoá nặng (đã học ở <a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">API Design 9.2</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">System Design 3.2</a>; bài toán nhất quán phân tán sẽ học kỹ hơn ở <a href="/courses/distributed-systems">Distributed Systems</a>).</p></div>

<h3>5. Chạy thử từng bước: mô phỏng rò dữ liệu theo consumer, lỗi <code>Vary</code>, phá cache và đồng bộ nhiều node bằng Redis</h3>
<p>Cả ba demo dưới đây chạy trực tiếp trên <code>127.0.0.1</code> bằng Node.js (<code>node:http</code> + <code>fetch</code>, riêng Demo 3 chạy kèm <code>redis-server</code> thật qua <code>ioredis</code>). Mọi khối <code>.out</code> được chép nguyên văn từ lần chạy thật trên máy soạn (macOS arm64, <strong>Node v22.23.3</strong> ở Demo 1 &amp; 3 và Node v26.8.1 ở Demo 2 — số đo độ trễ ở Demo 1 là một lần chạy, máy bạn sẽ chênh lệch đôi chút).</p>

<h4>Demo 1 — Mô phỏng bẫy khoá thiếu consumer và lớp bảo vệ ở gateway tự viết (Hit / Miss / Bypass)</h4>
<p><code>chay/api-gateway-4-2-cache/01-proxy-cache-hit-miss-va-khoa-consumer.mjs</code> bật hai gateway Node.js — <code>buggyGateway (:21440)</code> và <code>safeGateway (:21441)</code> — đứng trước <code>catalogService (:21442, mô phỏng truy vấn CSDL ~45 ms)</code>, đọc API key từ header <code>apikey</code> và chuyển <code>X-Consumer-ID</code> + <code>X-Consumer-Username</code> xuống upstream. <strong>Nói rõ phạm vi:</strong> <code>buggyGateway</code> là <em>bản mô phỏng bug của gateway tự viết / proxy đứng trước auth</em> (không phải hành vi mặc định của Kong <code>proxy-cache</code> trên route đã xác thực, vốn đã tự ghép <code>consumer_id:route_id</code>), còn phép kiểm <code>hasSetCookie</code> trong <code>safeGateway</code> là <em>lớp phòng vệ minh hoạ thêm</em> — <code>proxy-cache</code> của Kong <strong>không</strong> tự xét <code>Set-Cookie</code>; bạn tự bảo đảm bằng cách không gắn plugin lên route phát cookie và gửi <code>Cache-Control: private, no-store</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/api-gateway-4-2-cache/01-proxy-cache-hit-miss-va-khoa-consumer.mjs</span>
<span class="tok-comment">// Khoá cache an toàn cho gateway tự viết gồm consumer_id đã xác thực + phương thức + URL</span>
const rawKey = &#96;consumer=&#36;{identity.consumerId}|&#36;{req.method}|&#36;{req.url}&#96;;
const cacheKey = sha256Short(rawKey);

<span class="tok-comment">// Minh hoạ lớp bảo vệ: kiểm cả Cache-Control lẫn Set-Cookie trước khi lưu</span>
<span class="tok-comment">// (Lưu ý: Kong proxy-cache chỉ xét Cache-Control khi bật cache_control: true, và KHÔNG tự xét Set-Cookie)</span>
const cc = String(up.headers[&#39;cache-control&#39;] || &#39;&#39;).toLowerCase();
const hasSetCookie = Boolean(up.headers[&#39;set-cookie&#39;]);
const isPrivateOrNoStore = cc.includes(&#39;private&#39;) || cc.includes(&#39;no-store&#39;) || cc.includes(&#39;no-cache&#39;);
const ct = String(up.headers[&#39;content-type&#39;] || &#39;&#39;).toLowerCase();

if (up.status !== 200 || !ct.includes(&#39;application/json&#39;) || isPrivateOrNoStore || hasSetCookie) {
  res.writeHead(up.status, {
    &#39;content-type&#39;: up.headers[&#39;content-type&#39;] || &#39;application/json&#39;,
    &#39;cache-control&#39;: up.headers[&#39;cache-control&#39;] || &#39;&#39;,
    &#39;X-Cache-Status&#39;: &#39;Bypass&#39;,
    &#39;X-Cache-Key&#39;: cacheKey,
  });
  return res.end(up.body);
}</code></pre>

<p>Chạy Demo 1 (đo trên máy soạn: macOS arm64, Node v22.23.3 — một lần chạy):</p>

<pre><code class="language-bash">node chay/api-gateway-4-2-cache/01-proxy-cache-hit-miss-va-khoa-consumer.mjs</code></pre>

<div class="out">=== DEMO 1: PROXY-CACHE (HIT/MISS/BYPASS) VA BAY KHOA CACHE KHONG CO CONSUMER ===
Moi truong: Node v22.23.3, darwin arm64 (mot lan chay)

[Pha 1] Buggy Gateway (khoa chi dung METHOD + URL, bo qua Cache-Control):
  Pro  goi /api/v1/catalog    -&gt; X-Cache-Status=Miss | key=65d2c7598b2934a4 | 71.0ms | nhan tier=pro, gia=65000
  Free goi /api/v1/catalog    -&gt; X-Cache-Status=Hit | key=65d2c7598b2934a4 | 2.8ms | nhan tier=pro, gia=65000  &lt;-- RO DU LIEU PRO!
  Pro  goi /api/v1/me/profile -&gt; X-Cache-Status=Miss | nhan student=SE180001-PRO, balance=2500000
  Free goi /api/v1/me/profile -&gt; X-Cache-Status=Hit | nhan student=SE180001-PRO, balance=2500000  &lt;-- RO HO SO CA NHAN!

[Pha 2] Safe Gateway (khoa theo consumer + ton trong private/no-store/Set-Cookie):
  Pro  lan 1 /api/v1/catalog  -&gt; X-Cache-Status=Miss | key=787e4c9c606a8008 | 49.9ms | tier=pro, gia=65000
  Pro  lan 2 /api/v1/catalog  -&gt; X-Cache-Status=Hit | key=787e4c9c606a8008 | 1.9ms | tier=pro, gia=65000
  Free lan 1 /api/v1/catalog  -&gt; X-Cache-Status=Miss | key=370787c04f90a03e | 46.9ms | tier=free, gia=100000
  Free lan 2 /api/v1/catalog  -&gt; X-Cache-Status=Hit | key=370787c04f90a03e | 0.6ms | tier=free, gia=100000
  Free lan 3 /api/v1/catalog  -&gt; X-Cache-Status=Hit | key=370787c04f90a03e | 2.0ms | tier=free, gia=100000
  Tong 5 request vao /api/v1/catalog -&gt; chi cham upstream 2 lan (1 cho Pro, 1 cho Free; 3 luot Hit &lt; 5ms).
  Pro  goi /api/v1/me/profile -&gt; X-Cache-Status=Bypass | student=SE180001-PRO
  Free goi /api/v1/me/profile -&gt; X-Cache-Status=Bypass | student=SE180999-FREE (an toan, khong cache)</div>

<p>So kỹ Pha 1 với Pha 2: trên <code>Buggy Gateway</code>, cả Pro lẫn Free rơi chung một khoá <code>65d2c7598b2934a4</code> nên Free thấy ngay bảng giá 65.000đ của Pro VÀ đọc luôn hồ sơ cá nhân của Pro (<code>SE180001-PRO</code>, số dư 2.500.000)! Sang <code>Safe Gateway</code>, Pro nhận khoá <code>787e4c9c606a8008</code> còn Free nhận khoá <code>370787c04f90a03e</code>, độ trễ lúc <code>Hit</code> rơi từ <strong>~47–50 ms xuống còn 0,6–2,0 ms</strong> (5 request chỉ chạm upstream 2 lần), và <code>/api/v1/me/profile</code> trả gọn <strong><code>X-Cache-Status: Bypass</code></strong>.</p>

<h4>Demo 2 — Lỗi thiếu <code>Vary</code> và tấn công nổ khoá cache (Cache-Busting)</h4>
<p><code>chay/api-gateway-4-2-cache/02-vary-header-va-bay-phan-manh.mjs</code> chạy <code>gateway (:21443)</code> trước <code>roomsService (:21444)</code> theo ba chế độ: <code>no-vary</code> (bỏ qua <code>Accept-Language</code> &amp; <code>Accept-Encoding</code>), <code>safe-vary</code> (chuẩn hoá ngôn ngữ/nén + lọc danh sách query cho phép <code>building</code>), và <code>raw-query</code> (băm nguyên query thô + <code>User-Agent</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/api-gateway-4-2-cache/02-vary-header-va-bay-phan-manh.mjs</span>
<span class="tok-comment">// Chuẩn hoá header Vary về tập nhỏ gọn + chỉ lấy tham số query trong danh sách cho phép</span>
const langNorm = String(req.headers[&#39;accept-language&#39;] || &#39;en&#39;).toLowerCase().startsWith(&#39;vi&#39;) ? &#39;vi&#39; : &#39;en&#39;;
const encNorm = String(req.headers[&#39;accept-encoding&#39;] || &#39;&#39;).includes(&#39;gzip&#39;) ? &#39;gzip&#39; : &#39;identity&#39;;
const building = url.searchParams.get(&#39;building&#39;) || &#39;&#39;;
keyInput = &#96;&#36;{req.method}|&#36;{url.pathname}|building=&#36;{building}|lang=&#36;{langNorm}|enc=&#36;{encNorm}&#96;;</code></pre>

<p>Chạy Demo 2 (máy soạn: macOS arm64, Node v26.8.1):</p>

<pre><code class="language-bash">node chay/api-gateway-4-2-cache/02-vary-header-va-bay-phan-manh.mjs</code></pre>

<div class="out">=== DEMO 2: VARY HEADER VA BAY PHAN MANH KHOA CACHE (CACHE EXPLOSION) ===

[Pha 1] Thieu Vary (no-vary): Client A goi vi+gzip, Client B goi en+identity:
  Client A (vi+gzip)     -&gt; Miss | encoding=gzip | giai nen: Danh sach phong toa B2
  Client B (en+identity) -&gt; Hit | encoding=gzip | 2 byte dau=0x1f8b | JSON.parse: THAT BAI (SyntaxError: Unexpected token &#39;?&#39;, &quot;??????????&quot;... is not valid JSON)

[Pha 2] Co Vary chuan hoa (safe-vary): tach dung theo ngon ngu va nen:
  Client A (vi+gzip)           -&gt; Miss | key=add186662d8c | title=Danh sach phong toa B2
  Client B (en+identity)       -&gt; Miss | key=aeea31f8acd6 | title=Room list for building B2
  Client B + query rac utm/cb  -&gt; Hit | key=aeea31f8acd6 | title=Room list for building B2

[Pha 3] Tan cong pha cache (cache-busting) voi 20 request co query rac ?_cb=1..20 &amp; User-Agent ngau nhien:
  Raw query + User-Agent -&gt; Hit=0, Miss=20 | cham upstream=20 lan | o nho RAM=20
  Allowlist vary_query   -&gt; Hit=19, Miss=1 | cham upstream=1 lan | o nho RAM=1</div>

<p>Nhìn kỹ từng pha: Pha 1 cho thấy Client B vỡ ngay trong <code>JSON.parse</code> vì nhận nhầm cặp byte nén gzip (<code>0x1f8b</code>) do khoá cache thiếu <code>Accept-Encoding</code>; Pha 2 tách rạch ròi <code>vi+gzip</code> (<code>add186662d8c</code>) và <code>en+identity</code> (<code>aeea31f8acd6</code>) mà vẫn bỏ qua gọn <code>utm_source=fb&amp;cb=9999</code>; Pha 3 chứng minh khoá có allowlist bẻ gãy đòn phá cache 20 lượt từ <strong>20 lần chạm upstream &amp; 20 ô RAM</strong> xuống còn đúng <strong>1 lần chạm upstream &amp; 1 ô RAM</strong>!</p>

<h4>Demo 3 — Xoá cache trên cụm 2 node gateway: RAM cục bộ (<code>memory</code>) vs. Redis dùng chung (mô phỏng)</h4>
<p><code>chay/api-gateway-4-2-cache/03-xoa-cache-va-nhieu-node-redis.mjs</code> dựng 2 node gateway Node.js tự viết (<code>gw-node-A :21445</code> và <code>gw-node-B :21446</code>), <code>scheduleService (:21447)</code> và một máy chủ <code>redis-server (:21448)</code> thật kết nối bằng <code>ioredis</code>. <strong>Chạy trên máy cá nhân (không có tệp nội bộ <code>cong-cu/redis-tam.mjs</code>):</strong> dùng thẳng bản độc lập đi kèm <code>03-xoa-cache-va-nhieu-node-redis-doc-lap.mjs</code> — chỉ cần cài <code>npm i ioredis</code>, bật <code>docker run -d --name lab-redis -p 127.0.0.1:6379:6379 redis:7</code>, rồi chạy <code>node chay/api-gateway-4-2-cache/03-xoa-cache-va-nhieu-node-redis-doc-lap.mjs</code>. (Nếu bạn muốn sửa trực tiếp tệp <code>03-xoa-cache-va-nhieu-node-redis.mjs</code>: cài <code>npm i ioredis</code>, xoá dòng import <code>batRedisTam</code>, xoá biến/lệnh khởi chạy <code>redisProc</code> và <code>redisProc.tat()</code>, thay bằng <code>new Redis({ host: &#39;127.0.0.1&#39;, port: 6379 })</code>, rồi đóng bằng <code>await redisClient.quit()</code> trong <code>finally</code>.)</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/api-gateway-4-2-cache/03-xoa-cache-va-nhieu-node-redis-doc-lap.mjs</span>
<span class="tok-comment">// Bản độc lập: kết nối thẳng Redis máy bạn / Docker (không phụ thuộc cong-cu)</span>
const redisClient = new Redis({ host: &#39;127.0.0.1&#39;, port: 6379 });
<span class="tok-comment">// Ở chế độ &#39;redis&#39;, CẢ HAI node gateway Node.js dùng chung kho Redis,</span>
<span class="tok-comment">// và lệnh PATCH lập tức chạy redis.del() trên đúng khoá vừa đổi:</span>
const cached = await redis.get(cacheKey);
if (cached) {
  res.writeHead(200, { &#39;Content-Type&#39;: &#39;application/json&#39;, &#39;X-Gateway-Node&#39;: nodeName, &#39;X-Cache-Status&#39;: &#39;Hit&#39; });
  return res.end(cached);
}
const up = await forward(UPSTREAM_PORT, &#39;GET&#39;, req.url);
await redis.set(cacheKey, up.body, &#39;EX&#39;, 60);</code></pre>

<p>Chạy Demo 3 (máy soạn: macOS arm64, Node v22.23.3 + Redis 8.2.2 thật):</p>

<pre><code class="language-bash">node chay/api-gateway-4-2-cache/03-xoa-cache-va-nhieu-node-redis.mjs</code></pre>

<div class="out">=== DEMO 3: XOA CACHE KHI DU LIEU DOI — RAM CUC BO (2 NODE) vs REDIS DUNG CHUNG ===

[Pha 1] Hai node gateway dung kho RAM rieng (strategy: memory):
  Lam nong Node A -&gt; Miss | status=AVAILABLE (v1)
  Lam nong Node B -&gt; Miss | status=AVAILABLE (v1)
  PATCH doi phong -&gt; MAINTENANCE (v2), roi goi DELETE purge CHI tren Node A (HTTP 204)
  Doc lai qua Node A -&gt; Miss | status=MAINTENANCE (v2)
  Doc lai qua Node B -&gt; Hit | status=AVAILABLE (v1)  &lt;-- DU LIEU CU TREN NODE B!

[Pha 2] Hai node gateway dung chung Redis + tu dong xoa kho Redis khi PATCH thanh cong:
  Node A doc (lam nong Redis) -&gt; Miss | status=MAINTENANCE (v2)
  Node B doc (dung chung key) -&gt; Hit | status=MAINTENANCE (v2)
  PATCH mo lai phong -&gt; AVAILABLE (v3) + DEL khoa trong Redis
  Doc ngay qua Node A -&gt; Miss | status=AVAILABLE (v3)
  Doc ngay qua Node B -&gt; Hit | status=AVAILABLE (v3)  &lt;-- DONG BO TUC THI CA 2 NODE!</div>

<p><strong>Lưu ý quan trọng:</strong> Pha 2 là bản mô phỏng bằng gateway Node tự viết; <strong>Kong 3.9 OSS không có kho Redis cho <code>proxy-cache</code></strong>. Để có kho Redis dùng chung đồng bộ tức thì giữa nhiều node như Pha 2 trên production, bạn cần plugin trả phí <code>proxy-cache-advanced</code> hoặc đặt tầng cache Redis ở BFF/service phía sau Kong. Còn Pha 1 tái hiện đúng cái bẫy thật khi chạy nhiều node Kong OSS dùng <code>strategy: memory</code> sau load balancer mà lệnh purge chỉ chạm Node A.</p>

<h4>Cấu hình tương ứng trên <code>kong:3.9</code> OSS (tệp khai báo <code>kong.yml</code> + lệnh <code>curl</code>)</h4>
<p><em>(Lưu ý: đoạn này chưa chạy trên máy soạn vì máy soạn không cài Docker/Kong, nên không kèm khối <code>.out</code>; các cơ chế cache, tách khoá consumer, xử lý <code>Vary</code> và xoá cache nhiều node đã được mô phỏng chạy thật ở Demo 1–3 phía trên.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS chế độ DB-less (_format_version: &quot;3.0&quot;)</span>
<span class="tok-comment"># Chỉ gắn proxy-cache lên route chỉ đọc an toàn (KHÔNG gắn toàn cục, KHÔNG gắn lên /me/profile!)</span>
<span class="tok-comment"># Lưu ý: proxy-cache của Kong 3.9 OSS chỉ có strategy: memory (RAM từng node); kho Redis thuộc bản trả phí proxy-cache-advanced.</span>
_format_version: &quot;3.0&quot;

consumers:
  - username: partner-free
    keyauth_credentials:
      - key: key-free-01
  - username: partner-pro
    keyauth_credentials:
      - key: key-pro-01

services:
  - name: catalog-service
    url: http://catalog-service:3001
    routes:
      <span class="tok-comment"># Route 1: Bảng giá theo gói — key-auth (priority 1250) xác thực trước,</span>
      <span class="tok-comment"># rồi proxy-cache (priority 100) tự ghép tiền tố consumer_id:route_id vào khoá cache.</span>
      <span class="tok-comment"># KHÔNG đưa X-Consumer-ID vào vary_headers!</span>
      - name: catalog-read-cached
        paths: [&quot;/api/v1/catalog&quot;]
        methods: [&quot;GET&quot;, &quot;HEAD&quot;]
        strip_path: false
        plugins:
          - name: key-auth
          - name: proxy-cache
            config:
              strategy: memory
              memory:
                dictionary_name: kong_db_cache
              request_method: [&quot;GET&quot;, &quot;HEAD&quot;]
              response_code: [200]
              content_type:
                - &quot;application/json&quot;
                - &quot;application/json; charset=utf-8&quot;
              cache_ttl: 30
              cache_control: true
              vary_headers:
                - &quot;Accept-Language&quot;
                - &quot;Accept-Encoding&quot;
              vary_query_params:
                - &quot;building&quot;
                - &quot;page&quot;

      <span class="tok-comment"># Route 2: Hồ sơ cá nhân — KHÔNG gắn plugin proxy-cache!</span>
      - name: profile-never-cached
        paths: [&quot;/api/v1/me/profile&quot;]
        methods: [&quot;GET&quot;]
        strip_path: false
        plugins:
          - name: key-auth</code></pre>

<p>Khi chạy <code>kong:3.9</code> bằng Docker Compose trên máy mình với <code>KONG_DATABASE=off</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a>), bạn tự kiểm chứng cả hai consumer lẫn <code>Vary</code> bằng loạt lệnh <code>curl</code> sau (chưa chạy trên máy soạn — luôn đặt khoá vào biến shell trước thay vì dán thẳng vào header):</p>

<pre><code class="language-bash"><span class="tok-comment"># Đặt API key mẫu vào biến trước (tránh gõ thẳng khoá vào lệnh chia sẻ)</span>
KEY_PRO=key-pro-01
KEY_FREE=key-free-01

<span class="tok-comment"># 1) Pro gọi 2 lần -&gt; kiểm tra lần 1 X-Cache-Status: Miss, lần 2 Hit với cùng X-Cache-Key</span>
curl -i &quot;http://127.0.0.1:8000/api/v1/catalog?building=B2&quot; -H &quot;apikey: $KEY_PRO&quot; -H &quot;Accept-Language: vi&quot;
curl -i &quot;http://127.0.0.1:8000/api/v1/catalog?building=B2&quot; -H &quot;apikey: $KEY_PRO&quot; -H &quot;Accept-Language: vi&quot;

<span class="tok-comment"># 2) Free gọi cùng URL -&gt; kiểm chứng X-Cache-Key KHÁC và X-Cache-Status: Miss (tự tách theo consumer_id:route_id)</span>
curl -i &quot;http://127.0.0.1:8000/api/v1/catalog?building=B2&quot; -H &quot;apikey: $KEY_FREE&quot; -H &quot;Accept-Language: vi&quot;

<span class="tok-comment"># 3) Pro đổi Accept-Language sang en -&gt; kiểm chứng X-Cache-Key mới và Miss</span>
curl -i &quot;http://127.0.0.1:8000/api/v1/catalog?building=B2&quot; -H &quot;apikey: $KEY_PRO&quot; -H &quot;Accept-Language: en&quot;

<span class="tok-comment"># 4) Xoá tay đúng 1 khoá qua Admin API nội bộ (:8001, chỉ mở 127.0.0.1!)</span>
<span class="tok-comment"># Chép giá trị header X-Cache-Key ở bước 1 vào biến CACHE_KEY:</span>
CACHE_KEY=&lt;PASTE_X_CACHE_KEY_HERE&gt;
curl -i -X DELETE &quot;http://127.0.0.1:8001/proxy-cache/$CACHE_KEY&quot;</code></pre>

<p><strong>Cách tự kiểm chứng trên <code>kong:3.9</code> của bạn (chưa chạy trên máy soạn):</strong> Theo bộ tạo khoá của <code>proxy-cache</code> trong Kong (tiền tố <code>consumer_id:route_id</code> + method + URI + <code>vary_query_params</code> + <code>vary_headers</code>), hãy đối chiếu xem lượt 1 có trả <code>X-Cache-Status: Miss</code> kèm mã băm SHA-256 ở <code>X-Cache-Key</code>, lượt 2 trả y hệt <code>X-Cache-Key</code> với <code>X-Cache-Status: Hit</code> và <code>Age</code> tăng dần, còn lượt 3 (<code>KEY_FREE</code>) và lượt 4 (<code>Accept-Language: en</code>) mỗi lượt có ra một <code>X-Cache-Key</code> <em>khác</em> và <code>X-Cache-Status: Miss</code> hay không — xác nhận Kong tự tách khoá theo consumer mà không cần đưa <code>X-Consumer-ID</code> vào <code>vary_headers</code>. Đồng thời kiểm tra trực tiếp trên container <code>kong:3.9</code> xem lệnh <code>DELETE /proxy-cache/$CACHE_KEY</code> vào Admin API <code>:8001</code> có trả <code>204 No Content</code> (hoặc <code>404</code> nếu đã hết hạn) trong cấu hình DB-less của bạn hay không.</p>

<h3>6. Góc kẻ xấu, sự cố thật và cách phòng thủ</h3>
<p>Một bộ cache gateway cấu hình ẩu là món mồi béo bở cho kẻ tấn công. Hãy thuộc nằm lòng bốn chiêu tấn công này:</p>
<ul>
  <li><strong>Đọc trộm dữ liệu khách khác qua cache dùng chung (OWASP API1:2023):</strong> Kẻ xấu biết một route có cache nhưng thiếu khoá theo consumer (hoặc bỏ qua <code>private</code>), chỉ việc rình sau lưng người dùng gói cao/quản trị vừa gọi rồi gửi lại đúng URL để lấy dữ liệu nhạy cảm ngay ở cú <code>X-Cache-Status: Hit</code>.</li>
  <li><strong>Đầu độc cache (Web Cache Poisoning):</strong> Giả sử backend sinh đường dẫn trang tiếp theo từ một header <em>không nằm trong khoá cache</em> như <code>X-Forwarded-Host</code> hoặc <code>X-Forwarded-Prefix</code> (ví dụ trả về <code>&quot;nextUrl&quot;: &quot;https://evil.example/api/v1/catalog?page=2&quot;</code>). Vì <code>X-Forwarded-Host</code> không nằm trong khoá cache, kẻ xấu chỉ cần gửi đúng 1 request độc lúc cache <code>Miss</code>, thế là Kong hồn nhiên phát đường link độc đó cho toàn bộ người dùng thật suốt 60 giây tiếp theo! Cách phòng: xoá/ghi đè sạch header chuyển tiếp không tin cậy ở gateway (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">Bài 4.1</a>) và tuyệt đối không ghép URL trong JSON bằng header trần từ client.</li>
  <li><strong>Tấn công phá cache làm quá tải upstream (Cache-Busting DoS — OWASP API4:2023):</strong> Kẻ xấu xả hàng chục nghìn request <code>/api/v1/catalog?_cb=1</code>, <code>?_cb=2</code>, …, <code>?_cb=50000</code>. Nếu gateway băm nguyên chuỗi query thô vào khoá, mọi request đều Miss, đẩy sạch khoá thật khỏi RAM của Kong và đẩy 100% request xuống upstream (Demo 2 Pha 3: 20/20 Miss và 20 lần chạm upstream; suy ra ở tải thật có thể làm quá tải CPU PostgreSQL). Cách phòng: khoá chặt <code>vary_query_params</code> theo danh sách cho phép kết hợp rate limiting (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>).</li>
  <li><strong>Lợi dụng Admin API bị hở để quét sạch cache liên tục:</strong> Nếu Admin API của Kong (<code>:8001</code>) lỡ mở ra Internet (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>), kẻ xấu chỉ cần chạy vòng lặp gọi <code>DELETE /proxy-cache</code> mỗi giây một lần để tạo bão truy vấn liên miên đánh gục CSDL.</li>
</ul>

<div class="callout danger"><p><strong>Bài học sự cố cache proxy thật trên cuongthai.com:</strong> Ngay trên <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose trên một VPS 6 GB RAM), một cấu hình proxy sai từng khiến nginx nuốt mất header <code>Cache-Control</code> của Next.js. Sự cố này cho thấy điểm nguy hiểm nhất của cache ở tầng cổng: mã nguồn Node.js / Spring Boot trong Git hoàn toàn đúng, unit test xanh rì, nhưng lớp proxy đứng giữa lại âm thầm nuốt hoặc bỏ qua ý định cache trên production — hoặc làm lộ trang riêng tư, hoặc làm trượt cache hàng loạt trên một VPS 6 GB RAM chật hẹp!</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Gắn <code>proxy-cache</code> theo từng route, KHÔNG gắn toàn cục</div><div class="lz-nsub">Chỉ bật trên đúng các route <code>GET</code>/<code>HEAD</code> chỉ đọc (danh mục, lịch công khai). Tuyệt đối giữ <code>/me/*</code>, đăng nhập, thanh toán và mọi lệnh ghi nằm ngoài plugin.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bật <code>cache_control: true</code> &amp; tự bảo đảm an toàn <code>Set-Cookie</code></div><div class="lz-nsub">Nhớ rằng <code>cache_control</code> mặc định là <code>false</code>! Bật <code>cache_control: true</code> để Kong tôn trọng <code>private</code>/<code>no-store</code>, chỉ cache <code>200</code> đúng kiểu JSON (bỏ qua <code>4xx</code>/<code>5xx</code>), và tự bảo vệ <code>Set-Cookie</code> bằng cách không gắn <code>proxy-cache</code> lên route phát cookie (đồng thời gửi <code>Cache-Control: private, no-store</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lọc danh sách query &amp; chuẩn hoá <code>Vary</code> ít biến thể</div><div class="lz-nsub">Trên route Kong đã xác thực, Kong tự tách khoá theo <code>consumer_id:route_id</code> (không đưa <code>X-Consumer-ID</code> vào <code>vary_headers</code>); chỉ tự ghép consumer/gói cước khi viết gateway riêng hoặc cache trước auth. Lọc <code>vary_query_params</code>, chuẩn hoá <code>Accept-Language</code>/<code>Accept-Encoding</code> và xoá header giả <code>X-Forwarded-Host</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Thiết kế xoá cache cho N node, không phải 1 máy</div><div class="lz-nsub">Chấp nhận TTL ngắn với <code>memory</code> của Kong OSS, hoặc chuyển sang kho Redis dùng chung (hoặc <code>proxy-cache-advanced</code>) khi cần xoá đồng bộ tức thì — và khoá chặt Admin API <code>:8001</code> trong mạng nội bộ.</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cấu hình nằm trong Git và có checklist an toàn cache khi review PR:</strong> Mọi khối <code>proxy-cache</code> nằm trong tệp <code>kong.yml</code> trên Git (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>). Người review từ chối ngay bất kỳ PR nào gắn <code>proxy-cache</code> toàn cục, đặt <code>cache_control: false</code>, cache mã <code>5xx</code>, hoặc nhét <code>User-Agent</code>/<code>Cookie</code> vào <code>vary_headers</code>.</li>
  <li><strong>Chạy test tự động bằng hai tài khoản khác nhau trên staging:</strong> Trước khi lên production, CI gọi từng route có cache bằng <em>hai API key / tài khoản khác gói</em> (<code>KEY_PRO</code> rồi <code>KEY_FREE</code>) và hai cặp <code>Accept-Language</code>/<code>Accept-Encoding</code>, kiểm chứng <code>X-Cache-Key</code> phải khác nhau, không rò dữ liệu chéo, và <code>/api/v1/me/profile</code> phải trả <code>X-Cache-Status: Bypass</code>.</li>
  <li><strong>Khoá Admin API khỏi Internet và tách riêng khoá từng khách hàng:</strong> Admin API (<code>:8001</code>) chỉ nghe ở localhost/mạng nội bộ để người ngoài không thể xoá cache hay xem khoá; mỗi đối tác có một API key riêng thu hồi được giúp dữ liệu cache tách bạch.</li>
  <li><strong>Theo dõi tỉ lệ trúng cache (hit ratio), độ trễ p95, tỉ lệ 5xx và RAM theo từng route:</strong> Nếu hit ratio trên một route bỗng rơi thẳng đứng (ví dụ từ 90% xuống 5%), đó là tín hiệu báo động sớm: hoặc frontend vừa thêm tham số ngẫu nhiên vào URL, hoặc đang có bot đánh cache-busting!</li>
  <li><strong>Phát hành canary có tiêu chí quay lui viết sẵn:</strong> Bật đổi TTL hay <code>vary_headers</code> mới trên staging hoặc một nhánh canary trước; nếu hit ratio tụt sâu, báo lỗi dữ liệu cũ tăng hoặc client báo lỗi giải mã JSON thì hoàn tác commit Git ngay lập tức.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Nhóm mình bật cache response ở API Gateway, tự nhiên người dùng gói Free lại nhìn thấy bảng giá của gói Pro. Tại sao bị và sửa thế nào?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Thường xảy ra khi gateway tự viết / reverse proxy / cache trước auth chỉ băm phương thức HTTP và URL mà quên danh tính người gọi, HOẶC trên Kong khi gắn <code>proxy-cache</code> lên route chưa xác thực / để mặc định <code>cache_control: false</code> làm lưu nhầm response <code>private</code>. Khi khách Pro gọi trước làm nóng cache, khách Free đụng chung ngăn lưu và vượt qua lớp kiểm quyền của backend. Cách sửa: không cache endpoint <code>private</code> ở kho chung, bật <code>cache_control: true</code> (mặc định là <code>false</code>), và bảo đảm tách khoá theo consumer — trên route Kong đã xác thực, <code>proxy-cache</code> vốn tự ghép <code>consumer_id:route_id</code> (không đưa <code>X-Consumer-ID</code> vào <code>vary_headers</code>); còn ở gateway tự viết hoặc cache trước auth thì phải chủ động ghép danh tính consumer/gói cước đã xác thực vào khoá.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao không đưa luôn nguyên chuỗi header <code>Authorization</code> vào <code>vary_headers</code> cho tiện?&quot; — Đưa JWT thô vào khoá làm cache vỡ vụn thành mỗi user/token một ngăn (JWT hết hạn mỗi 15 phút là Miss sạch) lại dễ chứa dữ liệu cá nhân trong RAM chung; dữ liệu riêng từng người nên để cache trình duyệt (<code>private</code> + <code>ETag</code>) hoặc Redis trong service xử lý.<br>
    <em>Lỗi hay gặp:</em> Đề xuất &quot;giảm TTL xuống 5 giây là đỡ&quot; — lộ dữ liệu khách khác dù chỉ 5 giây vẫn là sự cố bảo mật nghiêm trọng!</li>
  <li><strong>[1–2 năm Backend] &quot;Header <code>Vary</code> làm gì ở tầng API Gateway? Kể một lỗi khi quên dùng nó và một lỗi khi lạm dụng nó.&quot;</strong><br>
    <em>Trả lời mẫu:</em> <code>Vary</code> báo cho bộ cache biết header request nào (như <code>Accept-Language</code>, <code>Accept-Encoding</code>) làm đổi nội dung trả về để tách thành các ngăn cache riêng. Quên <code>Vary: Accept-Encoding</code> có thể làm gateway trả nguyên byte nén gzip (<code>0x1f8b</code>) cho client đòi JSON thuần, làm vỡ <code>JSON.parse</code>. Lạm dụng nó — như tách khoá theo <code>User-Agent</code> hay header chưa chuẩn hoá — gây nổ số lượng khoá cache (cache explosion), làm hit ratio rơi về 0% và tốn RAM vô ích.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu trình duyệt này gửi <code>Accept-Language: vi-VN,vi;q=0.9</code> còn app kia gửi <code>vi</code> thì sao?&quot; — Nếu không chuẩn hoá ở cổng, hai chuỗi này tạo ra hai ô nhớ riêng cho cùng một JSON tiếng Việt; chuẩn hoá về tập nhỏ (<code>vi</code>/<code>en</code>) mới giữ được hit ratio cao.<br>
    <em>Lỗi hay gặp:</em> Nhầm <code>Vary</code> dùng để chỉnh thời gian sống của cache (đó là việc của <code>Cache-Control: max-age</code> / <code>cache_ttl</code>).</li>
  <li><strong>[2–3 năm / Senior] &quot;Hệ thống chạy 4 node Kong OSS sau load balancer có bật <code>proxy-cache</code> (<code>strategy: memory</code>). Admin sửa giá phòng và gọi Admin API của Kong để xoá cache, nhưng 75% người dùng vẫn thấy giá cũ. Tại sao?&quot;</strong><br>
    <em>Trả lời mẫu:</em> <code>proxy-cache</code> bản Kong OSS chỉ hỗ trợ <code>strategy: memory</code>, nghĩa là mỗi node trong 4 node giữ một kho RAM cục bộ riêng. Gọi purge trúng 1 node chỉ xoá được 1/4 cụm; 3 node kia vẫn trả dữ liệu cũ tới khi hết TTL. Cách giải quyết: (1) dùng TTL ngắn (10–30 giây) nếu chấp nhận trễ nhẹ, (2) gửi purge tới đủ cả 4 node nội bộ (khó bền khi autoscale), hoặc (3) đưa kho cache dùng chung sang Redis (bằng plugin trả phí <code>proxy-cache-advanced</code> hoặc lớp Redis trong BFF/service) để một lệnh <code>DEL</code> xoá sạch toàn cụm.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao mỗi lần sửa CSDL không gọi luôn <code>DELETE /proxy-cache</code> xoá trắng toàn bộ cho khoẻ?&quot; — Xoá trắng toàn bộ đẩy văng cả những khoá nóng không liên quan, khiến hàng trăm request cùng Miss một lúc và tạo bão giẫm đạp (cache stampede) đánh sập PostgreSQL.<br>
    <em>Lỗi hay gặp:</em> Tưởng nhầm <code>proxy-cache</code> trên Kong OSS tự đồng bộ RAM giữa các node hoặc gắn sẵn được Redis mà không cần <code>proxy-cache-advanced</code>.</li>
  <li><strong>[3+ năm / System Design] &quot;Tấn công đầu độc cache (Web Cache Poisoning) đánh vào API Gateway như thế nào, và làm sao phòng đồng thời cả đầu độc cache lẫn phá cache (Cache-Busting DoS)?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Ở Web Cache Poisoning, kẻ xấu lợi dụng một <em>đầu vào không nằm trong khoá cache</em> (như <code>X-Forwarded-Host</code>) nhưng lại làm đổi nội dung response (vd chèn tên miền độc vào link phân trang) — một cú Miss độc làm hỏng response phục vụ cho mọi nạn nhân sau đó. Ở Cache-Busting DoS, kẻ xấu thay đổi một <em>đầu vào nằm trong khoá</em> (như query rác <code>?_cb=1..N</code>) để ép 100% request bị Miss và dội tải vào CSDL. Phòng thủ: xoá/ghi đè header chuyển tiếp không tin cậy ở gateway, không phản chiếu header trần vào body, khoá chặt danh sách <code>vary_query_params</code>, chuẩn hoá <code>vary_headers</code> và kẹp rate limiting đứng trước.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Đặt cache ở đâu: CDN, API Gateway hay Redis trong service?&quot; — Tệp tĩnh/trang công khai ở CDN; API JSON đọc nhiều công khai hoặc theo gói ở API Gateway để che cho app server; dữ liệu riêng từng user hoặc đối tượng nghiệp vụ cần xoá chính xác lúc ghi thì đặt ở Redis trong service.<br>
    <em>Lỗi hay gặp:</em> Đánh đồng đầu độc cache (trả dữ liệu độc qua cú Hit) với phá cache (ép Miss để làm quá tải backend).</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy thật cả ba demo trên máy bạn:</strong> mở terminal chạy thẳng <code>node chay/api-gateway-4-2-cache/01-proxy-cache-hit-miss-va-khoa-consumer.mjs</code> và <code>02-vary-header-va-bay-phan-manh.mjs</code>. Riêng Demo 3 trên máy cá nhân (không cần <code>cong-cu/redis-tam.mjs</code>), cài <code>npm i ioredis</code>, bật <code>docker run -d --name lab-redis -p 127.0.0.1:6379:6379 redis:7</code>, rồi chạy thẳng bản độc lập <code>node chay/api-gateway-4-2-cache/03-xoa-cache-va-nhieu-node-redis-doc-lap.mjs</code> (nếu đang ở trong repo khoá học thì chạy <code>03-xoa-cache-va-nhieu-node-redis.mjs</code> trực tiếp cũng được). Đọc kỹ từng dòng <code>X-Cache-Status</code> và <code>X-Cache-Key</code>.</li>
    <li><strong>Vá lỗi cho <code>buggyGateway</code> ở Demo 1:</strong> mở <code>chay/api-gateway-4-2-cache/01-proxy-cache-hit-miss-va-khoa-consumer.mjs</code>, sửa <code>buggyGateway</code> để thêm <code>identity.consumerId</code> vào <code>rawKey</code> VÀ bỏ qua cache khi <code>cache-control</code> chứa <code>private</code>/<code>no-store</code> hoặc có <code>set-cookie</code>. Chạy lại để kiểm chứng khách Free không còn thấy giá 65.000đ hay mã <code>SE180001-PRO</code> của Pro.</li>
    <li><strong>Thêm tham số lọc thứ hai ở Demo 2:</strong> mở <code>chay/api-gateway-4-2-cache/02-vary-header-va-bay-phan-manh.mjs</code>, bổ sung tham số <code>page</code> vào khoá <code>safe-vary</code> (cạnh <code>building</code>), rồi kiểm thử để thấy <code>?building=B2&amp;page=1</code> và <code>?building=B2&amp;page=2</code> sinh ra hai khoá khác nhau, còn <code>?building=B2&amp;page=1&amp;_cb=99</code> vẫn Hit đúng khoá của trang 1.</li>
    <li><strong>Sửa lệnh xoá cache ở Pha 1 của Demo 3:</strong> trong <code>chay/api-gateway-4-2-cache/03-xoa-cache-va-nhieu-node-redis-doc-lap.mjs</code> (hoặc <code>03-xoa-cache-va-nhieu-node-redis.mjs</code>), gọi thêm một lệnh <code>DELETE /_admin/proxy-cache/…</code> sang <code>GW_B_PORT</code> ngay sau khi xoá trên <code>GW_A_PORT</code>, chạy lại để thấy Node B trả <code>Miss | status=MAINTENANCE (v2)</code> — rồi tự ngẫm xem cách gọi xoá tay từng node sẽ vỡ ra sao khi Kubernetes tự nhân từ 2 node lên 12 node!</li>
  </ol>
  <p><strong>Đạt khi:</strong> chạy lại <code>01-proxy-cache-hit-miss-va-khoa-consumer.mjs</code> đã vá không còn dòng nào lộ dữ liệu Pro sang Free ở cả hai gateway, <code>02-vary-header-va-bay-phan-manh.mjs</code> tách được <code>page=1</code> với <code>page=2</code> mà vẫn bỏ qua <code>_cb</code>, và Pha 1 của bản Demo 3 bạn sửa trả <code>MAINTENANCE (v2)</code> trên cả Node A lẫn Node B.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Proxy Cache / <code>proxy-cache</code> (cache ở cổng trung gian)</span><span class="v">Plugin của gateway lưu lại các phản hồi hợp lệ từ upstream để trả nhanh cho các request giống hệt kế tiếp mà không chạm backend.</span></div>
  <div class="kv"><span class="k">Cache Hit / Miss / Bypass / Refresh (trúng / trượt / bỏ qua / làm mới)</span><span class="v"><code>Hit</code> lấy từ cache; <code>Miss</code> gọi upstream rồi lưu lại; <code>Bypass</code> không cache (vd <code>POST</code>, sai <code>Content-Type</code>, hoặc <code>private</code>/<code>no-store</code> khi bật <code>cache_control: true</code> — Kong không tự Bypass <code>Set-Cookie</code>); <code>Refresh</code> gọi lại upstream làm mới bản lưu quá hạn hoặc bị client ép độ tươi chặt hơn.</span></div>
  <div class="kv"><span class="k">Cache Key (khoá cache)</span><span class="v">Chuỗi băm cố định (như SHA-256) ghép từ tiền tố consumer/route (Kong tự thêm trên route đã xác thực), method, path, tham số query cho phép và header <code>Vary</code> để chỉ đúng ô nhớ.</span></div>
  <div class="kv"><span class="k"><code>Vary</code> Header (tiêu đề biến thiên)</span><span class="v">Header HTTP chỉ rõ những header request nào (như <code>Accept-Language</code>, <code>Accept-Encoding</code>) làm đổi response và phải tách khoá cache.</span></div>
  <div class="kv"><span class="k">Cache Invalidation / Purge (vô hiệu hoá / xoá cache)</span><span class="v">Làm hết hạn hoặc xoá bản lưu cũ khi dữ liệu gốc thay đổi (bằng TTL, Admin API <code>DELETE</code> hoặc lệnh <code>DEL</code> trên Redis).</span></div>
  <div class="kv"><span class="k">Cache Key Explosion / Cache Busting (nổ khoá / phá cache)</span><span class="v">Đưa đầu vào quá nhiều biến thể (<code>User-Agent</code>, query rác ngẫu nhiên) vào khoá khiến mọi request đều Miss và dội tải vào backend.</span></div>
  <div class="kv"><span class="k">Web Cache Poisoning (đầu độc cache)</span><span class="v">Kỹ thuật tấn công dùng header không nằm trong khoá (như <code>X-Forwarded-Host</code>) làm sai lệch phản hồi được cache rồi phát tán cho mọi nạn nhân.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Cache ở gateway chắn tải trước khi request kịp chạm code ứng dụng:</strong> endpoint chỉ đọc an toàn giảm từ ~49 ms xuống còn ~1 ms ở lượt <code>X-Cache-Status: Hit</code> (Demo 1).</li>
  <li><strong>Nắm rõ ranh giới bản mã nguồn mở Kong 3.9 OSS:</strong> <code>proxy-cache</code> dựng sẵn chỉ dùng RAM cục bộ từng node (<code>strategy: memory</code>); muốn gắn kho Redis trực tiếp trong Kong cần plugin thương mại <code>proxy-cache-advanced</code> (hoặc đặt cache Redis dùng chung ở lớp BFF/service).</li>
  <li><strong>Tuyệt đối không cache dữ liệu không an toàn — và tự bảo đảm <code>Set-Cookie</code>:</strong> gắn <code>proxy-cache</code> theo từng route (không gắn toàn cục), chủ động bật <code>cache_control: true</code> (mặc định là <code>false</code>!) để Kong tuân RFC 7234 (<code>private</code>, <code>no-store</code>, <code>s-maxage</code>/<code>max-age</code>), chỉ cache <code>GET</code>/<code>HEAD</code> mã <code>200</code> JSON, và tự bảo vệ route có <code>Set-Cookie</code> (Kong không tự Bypass <code>Set-Cookie</code> — không gắn plugin lên route phát cookie và gửi <code>Cache-Control: private, no-store</code>).</li>
  <li><strong>Thiết kế khoá cache gọn và tách bạch consumer:</strong> trên route Kong đã xác thực, Kong tự ghép <code>consumer_id:route_id</code> vào khoá (không đưa <code>X-Consumer-ID</code> vào <code>vary_headers</code>); chỉ tự ghép consumer/gói cước ở gateway tự viết hoặc cache trước auth. Chuẩn hoá <code>Accept-Language</code> &amp; <code>Accept-Encoding</code> cho <code>Vary</code>, và lọc chặt <code>vary_query_params</code> để chặn đòn phá cache.</li>
  <li><strong>Xoá cache phải tính cho cụm N node:</strong> xoá trên kho <code>memory</code> của Node A vẫn để Node B trả dữ liệu cũ (Demo 3 Pha 1); dùng TTL ngắn cho danh mục chấp nhận trễ nhẹ, hoặc chuyển sang kho Redis dùng chung + lệnh <code>DEL</code> khi ghi để đồng bộ tức thì cả cụm (Demo 3 Pha 2 mô phỏng bằng gateway Node tự viết; thực tế cần <code>proxy-cache-advanced</code> trả phí hoặc lớp cache Redis ở BFF/service).</li>
  <li><strong>Bài tiếp theo:</strong> khi gói tin đã được biến đổi và cache gọn gàng, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Bài 4.3</a> xử lý tập trung CORS cho trình duyệt, nén gzip/brotli và bẫy timeout/bão retry ở tầng gateway.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tra cứu cấu hình plugin proxy-cache, khoá cache và Kong 3.x (lưu ý: trang tài liệu mới cũng liệt kê bản trả phí proxy-cache-advanced ngoài kong:3.9 OSS).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Caching &amp; Vary</span><span class="lc-sub">Tài liệu chuẩn về các chỉ thị Cache-Control, Age, Vary và sự khác nhau giữa cache riêng với cache dùng chung.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Bao gồm API1:2023 (Broken Object Level Authorization — rò dữ liệu chéo qua cache dùng chung) và API4:2023 (Unrestricted Resource Consumption — tấn công phá cache).</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Các lệnh cốt lõi (GET/SET EX/DEL) và mẫu thiết kế kho cache dùng chung cho nhiều node kèm xoá cache tức thì.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.3 — CORS, compression and timeouts|||4.3 — CORS, nén và timeout",
      slug: "api-gateway-4-3-cors-nen",
      type: "LESSON",
      isFreePreview: true,
      description: "Gom CORS về một chỗ ở API Gateway (tránh trùng header và chặn Preflight), bật nén gzip/brotli đúng ngưỡng, và thiết lập timeout từng chặng cùng ngân sách retry để chặn bão retry.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.3 · Transforming and Caching at the Gateway</span>
<h2>Centralized CORS, gzip/brotli compression, and hop-by-hop timeouts without retry storms</h2>
<p class="lead">When your backend grows from one Express server into three or five services (Node.js rooms, Spring Boot bookings, IoT telemetry, notifications), three &quot;small&quot; cross-cutting HTTP concerns quietly turn into daily production outages: copy-pasted CORS rules that drift or double up, raw 20 KB JSON payloads eating mobile bandwidth and VPS egress, and default 60-second timeouts paired with multi-layer retries that turn a brief slow query into a 27× self-inflicted DoS storm. This lesson teaches you how to <strong>centralize CORS cleanly at the API Gateway</strong> (handling Preflight <code>OPTIONS</code>, double headers, and gateway-generated 401/429 errors), <strong>configure gzip/brotli compression safely</strong> (thresholds, CPU cost, streaming, and BREACH), and <strong>design hop-by-hop timeout budgets (<code>Client &ge; Gateway &gt; Service &gt; DB</code> under the hard CDN ceiling) with retry budgets</strong> so one slow upstream never drags the whole system down.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-6-4-cors">API Design 6.4 (CORS, CSRF and the browser)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Web Security 5.2 (CORS misconfiguration)</a>, and <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2 (Retries, backoff and timeouts)</a>: you already know Same-Origin Policy, why <code>Origin: *</code> cannot pair with credentials, why Origin reflection and sloppy regexes leak data, and how a single client uses <code>AbortSignal.timeout()</code> with exponential backoff, full jitter, and <code>Idempotency-Key</code>. This lesson does NOT repeat browser SOP basics or single-client retry code — instead, it focuses purely on the <strong>API Gateway layer</strong>: centralizing CORS across multiple upstreams without double headers or broken Preflights, gateway-level gzip/brotli trade-offs, hop-by-hop timeout budgets (<code>502</code> vs. <code>503</code> vs. <code>504</code> vs. Cloudflare <code>524</code>), and preventing multiplicative retry storms across Client → Gateway → Service.</p></div>

<h3>1. Centralizing CORS at the API Gateway — one counter, zero drift, and three gateway-only traps</h3>
<p>Picture our multi-company office building again. Suppose your LabFlow backend has three separate offices behind the lobby reception desk (the API Gateway): Floor 4 runs <code>rooms-service</code> in Node.js/Express, Floor 5 runs <code>booking-service</code> in Spring Boot, and Floor 6 runs <code>notification-service</code>. A student opens the React frontend at <code>https://app.labflow.vn</code> and calls endpoints across all three floors via one gateway URL (<code>https://api.labflow.vn</code>).</p>
<p>If every floor manages its own CORS middleware, chaos arrives within two weeks: Floor 4 allows <code>https://app.labflow.vn</code>, Floor 5 accidentally leaves <code>http://localhost:3000</code> enabled in production, and Floor 6 forgets to expose <code>Retry-After</code>. Putting <strong>CORS in ONE place at the API Gateway</strong> means the lobby reception desk holds the single, Git-reviewed guest list (<code>origins</code>), checks every cross-origin browser visitor at the front door, and lets internal microservices focus strictly on business logic.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Browser Sends Preflight</span><span class="lz-d">Before <code>POST /api/v1/bookings</code> with JSON + <code>apikey</code>, Chrome sends <code>OPTIONS</code> carrying <code>Origin</code> — with <strong>NO <code>apikey</code> and NO cookie</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">CORS Short-Circuit</span><span class="lz-d">Gateway checks <code>Origin</code> against its exact allowlist BEFORE auth plugins, and replies <code>204 No Content</code> + <code>Access-Control-Max-Age: 600</code>. Upstreams see <strong>0 hits</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Real Request &amp; Auth</span><span class="lz-d">Browser now sends the actual <code>POST</code> with <code>apikey</code>/JWT. If Gateway rejects it with <code>401</code> or <code>429</code>, Gateway STILL attaches <code>ACAO</code> + <code>Vary: Origin</code> so JS reads the real error code.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Upstream Forward &amp; Clean</span><span class="lz-d">Internal services have CORS <strong>turned OFF</strong> (and Gateway strips any stray upstream <code>Access-Control-*</code> headers) so the browser never receives duplicate values.</span></div>
</div>

<h4>Three gateway-specific CORS traps you never see on a monolith</h4>
<p>Even if you passed <a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Web Security 5.2</a> with flying colors, introducing an API Gateway creates three brand-new failure modes:</p>
<ol>
  <li><strong>Duplicate <code>Access-Control-Allow-Origin</code> headers (Double CORS):</strong> This classic bug happens with Nginx <code>add_header</code> directives or a custom reverse proxy (just like <code>buggyGateway</code> in Demo 1 appends <code>[upstreamAcao, origin]</code>): the proxy appends <code>Access-Control-Allow-Origin: https://app.labflow.vn</code> on top of a Spring Boot <code>@CrossOrigin</code> or Express <code>cors()</code> response that already sent the same header. The browser receives <code>Access-Control-Allow-Origin: https://app.labflow.vn, https://app.labflow.vn</code> — under the Fetch Standard, two values in <code>ACAO</code> are illegal, so Chrome blocks the response even though both layers allowed the exact same origin! What about Kong&#39;s built-in <code>cors</code> plugin? It normally overwrites rather than appends via <code>kong.response.set_header</code> (not tested directly on a live <code>kong:3.9</code> container on this machine — verify with <code>curl -i</code> on your own setup), yet you should STILL disable CORS inside internal services so stray <code>Access-Control-*</code> headers never leak and policies never drift across layers.</li>
  <li><strong>Preflight <code>OPTIONS</code> killed by authentication (<code>401</code>) or rate limiting (<code>429</code>):</strong> Browsers NEVER attach <code>Authorization</code>, <code>apikey</code>, or cookies to a Preflight <code>OPTIONS</code> probe. If a custom gateway checks <code>key-auth</code>/<code>jwt</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Lesson 2.1</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a>) before handling CORS — or if you flip Kong&#39;s <code>cors</code> plugin to <code>preflight_continue: true</code> so <code>OPTIONS</code> falls through to an auth-protected route — every JSON <code>POST</code>/<code>PUT</code>/<code>DELETE</code> from the browser dies at <code>401 Unauthorized</code> before it even starts!</li>
  <li><strong>Missing CORS headers on gateway-generated error responses (<code>401</code>, <code>429</code>, <code>502</code>, <code>504</code>):</strong> Suppose your frontend hits your Kong rate limit (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>) and Kong immediately returns <code>429 Too Many Requests</code> without touching the backend. If the gateway forgets to attach <code>Access-Control-Allow-Origin</code> and <code>Access-Control-Expose-Headers: Retry-After</code> onto that <code>429</code>, Chrome hides the status code and throws a generic <code>TypeError: Failed to fetch</code> with a red CORS error! Frontend engineers waste hours debugging CORS when the real cause was rate limiting or an upstream <code>504</code>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — leaving CORS enabled at BOTH the gateway AND the backend service, or enabling <code>preflight_continue: true</code> blindly.</strong> Pick ONE owner for CORS — the API Gateway — and explicitly turn off <code>cors()</code> / <code>@CrossOrigin</code> inside internal microservices (or strip upstream <code>Access-Control-*</code> headers at the gateway as a safety net). In Kong 3.9 OSS&#39;s built-in <code>cors</code> plugin, keep <code>preflight_continue: false</code> (the default) so Kong answers valid <code>OPTIONS</code> probes directly with <code>204</code> without waking up upstreams or tripping auth, and ALWAYS list exact allowed origins (never <code>*</code> alongside <code>credentials: true</code>, and never trust arbitrary regexes).</p></div>

<h4>What if your frontend and API share the exact same domain through the gateway?</h4>
<p>Before writing any CORS config at all, ask a simple architecture question: <em>&quot;Do we even need cross-origin calls?&quot;</em> On <code>cuongthai.com</code>, Cloudflare and nginx sit in front of both the Next.js frontend and the Express API under the same origin. When a reverse proxy or gateway mounts the web app at <code>https://labflow.vn/</code> and the API at <code>https://labflow.vn/api/*</code>, every browser request is <strong>same-origin</strong> — zero Preflight round-trips, zero CORS config surface! You only need centralized CORS at the gateway when separate origins genuinely must call the API (for example, <code>https://app.labflow.vn</code> and <code>https://admin.labflow.vn</code> calling <code>https://api.labflow.vn</code>, or a partner portal integrating your API).</p>

<h3>2. Gateway compression: <code>gzip</code> and <code>brotli</code> without burning CPU or breaking streams</h3>
<p>You already saw static pre-compression on Nginx (<a href="/courses/nginx/learn?lessonSlug=nginx-4-3-nen">Nginx 4.3</a>) and Node.js compression CPU costs (<a href="/courses/nodejs/learn?lessonSlug=nodejs-16-3-nen-va-duong-truyen">Node.js 16.3</a>). Now look at compression from the <strong>API Gateway&#39;s vantage point</strong>.</p>
<p>Imagine the lobby reception desk has an industrial <strong>vacuum sealer</strong> next to the exit door. Inside the building, Floor 4 (Node.js) and Floor 5 (Spring Boot) pass plain, uncompressed JSON over a fast local Docker/LAN network — zero CPU spent compressing inside your Node.js single-threaded event loop or Spring Boot worker threads! Right before handing the package to a visitor walking out over slow 4G mobile data, reception checks the visitor&#39;s header (<code>Accept-Encoding: br, gzip</code>): if the JSON payload is big enough (say &ge; 1,024 bytes) and compressible, reception (or the edge CDN in front) vacuum-seals it once, stamps <code>Content-Encoding: gzip</code> (or <code>br</code> at a CDN/Nginx with the brotli module) plus <code>Vary: Accept-Encoding</code>, and sends a fraction of the bytes over the Internet.</p>

<table>
  <thead>
    <tr><th>Algorithm</th><th>Typical dynamic API level</th><th>Payload reduction (JSON)</th><th>CPU cost per response</th><th>Best place to run it</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>identity</code> (none)</strong></td><td>—</td><td>0%</td><td>Zero</td><td>Payloads &lt; 1 KB, already-compressed media (<code>image/png</code>, <code>video/mp4</code>, <code>.zip</code>), SSE / AI streams</td></tr>
    <tr><td><strong><code>gzip</code></strong></td><td>Level 4–6</td><td>Huge on repetitive JSON (Demo 2: 23,727 B → 1,070 B, &minus;95.5%)</td><td>Very low (Demo 2: 0.41 ms)</td><td>Dynamic API Gateway (Kong 3.9 OSS via Nginx) / Nginx responses where low latency and broad client compatibility matter</td></tr>
    <tr><td><strong><code>brotli</code> (<code>br</code>)</strong></td><td>Quality 4–5 (dynamic)<br><em>NEVER 11 dynamically!</em></td><td>Even smaller than gzip (Demo 2: 759 B at q=4, &minus;96.8%; 654 B at q=11)</td><td>Moderate at q=4 (2.14 ms); <strong>extreme at q=11 (32.01 ms — ~78× slower than gzip!)</strong></td><td>CDN edge (e.g., Cloudflare) or Nginx compiled with the brotli module over HTTPS at q=4–5 (Kong 3.9 OSS only supports <code>gzip</code> via Nginx); q=11 is strictly for build-time static assets</td></tr>
  </tbody>
</table>

<h4>Three critical compression rules at the API Gateway</h4>
<ol>
  <li><strong>Set a minimum size threshold (<code>min_length</code>, typically 1,024 bytes) and strict MIME allowlist:</strong> Compressing a 25-byte health-check JSON <code>{&quot;ok&quot;:true,&quot;status&quot;:&quot;UP&quot;}</code> actually makes it <strong>larger</strong> (Demo 2 proves 25 bytes bloats to 45 bytes because of the gzip header and CRC32 trailer!) while wasting CPU. Likewise, compressing <code>image/png</code>, <code>image/webp</code>, <code>video/mp4</code>, or <code>application/pdf</code> wastes huge CPU for nearly 0% gain.</li>
  <li><strong>Never double-compress, and NEVER buffer/compress live streams (SSE / LLM tokens):</strong> First, if an upstream already sets <code>Content-Encoding</code>, the gateway must NOT compress it a second time. Second, remember a real-world symptom from <code>cuongthai.com</code>: &quot;fake streaming&quot; where a proxy buffers chunks and flushes them all at once instead of letting tokens flow smoothly! For <code>text/event-stream</code> (Server-Sent Events) or chunked AI chat streams, compression buffering stalls the stream until the buffer fills — always exclude <code>text/event-stream</code> from gateway compression (and disable proxy buffering on streaming routes).</li>
  <li><strong>Always emit <code>Vary: Accept-Encoding</code> and understand when BREACH actually applies:</strong> As you proved in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Lesson 4.2</a>, caching a compressed response without <code>Vary: Accept-Encoding</code> serves raw binary starting with <code>1f 8b</code> (the 2-byte &quot;magic header&quot; at the start of every gzip file) to a plain client that does not know how to decompress it — so the client receives binary garbage and fails to parse JSON. On security, do NOT walk away thinking &quot;compression is inherently dangerous&quot;: compressing normal public or catalog JSON APIs is completely safe! The <strong>BREACH attack</strong> (Gluck, Harris &amp; Prado, Black Hat USA 2013) is ONLY dangerous when an HTTPS compressed response <strong>both reflects attacker-controlled input AND contains a secret</strong> (such as a static CSRF token or sensitive credential) in the same body, letting an attacker infer the secret byte-by-byte via ciphertext length. Only those specific endpoints need protection (skip compression on mixed reflected-input + secret responses, or mask CSRF tokens randomly per request).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — cranking dynamic Brotli to quality 11 or assuming Kong 3.9 OSS ships a built-in <code>compression</code> plugin.</strong> First, Demo 2 measured on the authoring machine (macOS arm64, Node v26.8.1, one run) that <code>brotli</code> quality 11 takes <strong>32.01 ms</strong> vs. <strong>0.41 ms</strong> for <code>gzip</code> level 6 (~78× more CPU!) to shave only 105 extra bytes off a 23.7 KB JSON response — under 200 RPS on a small VPS, quality 11 stalls every CPU core! Second, open-source <strong><code>kong:3.9</code></strong> does NOT include a standalone compression plugin in its OSS plugin list; because Kong runs on OpenResty/Nginx, you enable dynamic <code>gzip</code> via Kong&#39;s Nginx configuration directives (e.g., <code>KONG_NGINX_HTTP_GZIP=on</code>) — or let an edge CDN like Cloudflare handle <code>brotli</code> in front of your gateway.</p></div>

<h3>3. Hop-by-hop timeout budgets, <code>502</code> vs. <code>503</code> vs. <code>504</code>, and how retry storms happen</h3>
<p>In <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2</a>, you built a well-behaved client function with <code>AbortSignal.timeout()</code>, exponential backoff, and full jitter. In <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx 3.4</a>, you saw individual Nginx proxy timeout directives. At the <strong>API Gateway</strong>, you sit right in the middle of a multi-hop chain — and every single hop has its own clock ticking independently:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">0. Hard CDN Ceiling (e.g., Cloudflare)</span><span class="lz-v">Outer platform ceiling you do NOT tune per route (on <code>cuongthai.com</code>, Cloudflare cuts origin requests past <strong>~100–125 s</strong> with HTTP <code>524</code>). Must stay strictly ABOVE every synchronous timeout below.</span></div>
  <div class="lz-layer"><span class="lz-k">1. Client (Browser / Mobile)</span><span class="lz-v">Total user patience budget, e.g., <strong>8–10 s</strong> for normal UI actions. Must be the <strong>widest</strong> among the clocks <em>you</em> control (<code>Client &ge; Gateway</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">2. API Gateway (Kong Service)</span><span class="lz-v">Splits into 3 upstream clocks: <code>connect_timeout</code> (TCP handshake, keep tight: <strong>1–2 s</strong>), <code>write_timeout</code> (sending request body to upstream), and <code>read_timeout</code> (waiting for upstream bytes, e.g., <strong>3–5 s</strong> — NOT Kong&#39;s huge 60,000 ms default!).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Microservice (Node / Spring)</span><span class="lz-v">Downstream HTTP client timeout slightly tighter than Gateway&#39;s <code>read_timeout</code> (e.g., <strong>2–3 s</strong>) so the service returns a clean error instead of keeping zombie work running.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Database (PostgreSQL / Redis)</span><span class="lz-v">Tightest clock of all: <code>statement_timeout</code> (e.g., <strong>1–2 s</strong>) so a missing index cannot lock connections forever.</span></div>
</div>

<h4>Shrinking timeouts inward — and what breaks when you invert them</h4>
<p>Memorize the ordering rule for the clocks you control: <strong><code>Client &ge; Gateway &gt; Service &gt; DB</code></strong>, while the <strong>hard CDN ceiling (~100–125 s)</strong> is simply an outer limit that must sit above all of them (notice why writing <code>Client &gt; CDN</code> would be mathematically wrong: your browser timeout is 8–10 s whereas Cloudflare&#39;s fixed ceiling is ~100–125 s!). Why must deadlines shrink from Client down to Database? Look at what happens when you invert them (<strong>Demo 3 Phase 2</strong>): suppose your React frontend cancels <code>fetch()</code> after 3 seconds, while Kong keeps its default <code>read_timeout: 60000</code> (60 seconds). The user sees an error at second 3 and clicks &quot;Submit&quot; again — meanwhile, Kong and PostgreSQL keep burning CPU and row locks on the abandoned first request for another 57 seconds (<strong>zombie work</strong>)! Worse, on a <code>POST /api/v1/bookings</code> request, that zombie request finishes writing to PostgreSQL <em>after</em> the user already thought it failed.</p>

<h4>Reading Kong&#39;s failure status codes accurately (<code>502</code>, <code>503</code>, <code>504</code>, and Cloudflare <code>524</code>)</h4>
<table>
  <thead>
    <tr><th>HTTP Code</th><th>Meaning at the Gateway</th><th>Typical duration</th><th>Real-world example</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>502 Bad Gateway</code></strong></td><td>Gateway could not connect (<code>ECONNREFUSED</code>), upstream crashed mid-response, or returned malformed HTTP.</td><td>Usually instant (milliseconds)</td><td><code>cuongthai.com</code> on <strong>18/08/2026</strong>: backend container built with wrong Alpine/musl Dockerfile crashed in a restart loop ⇒ API returned <strong>502 for ~7 minutes</strong>.</td></tr>
    <tr><td><strong><code>503 Service Unavailable</code></strong></td><td>Kong&#39;s balancer reports <strong>&quot;no healthy upstream&quot;</strong> (all targets in the upstream pool were marked unhealthy by health checks, or no target is available to route to).</td><td>Instant (fails at balancer before waiting on upstream)</td><td>All replicas of <code>booking-service</code> tripped Kong&#39;s passive health check after consecutive <code>5xx</code>/timeouts (Lesson 6.3).</td></tr>
    <tr><td><strong><code>504 Gateway Timeout</code></strong></td><td>TCP connection succeeded, but upstream did not answer within the gateway&#39;s <code>read_timeout</code>.</td><td>Matches <code>read_timeout</code> almost to the millisecond</td><td>Slow SQL query, deadlocked Spring thread pool, or hung third-party API call.</td></tr>
    <tr><td><strong><code>524</code> (Cloudflare)</strong></td><td>Cloudflare edge connected to your origin VPS, but your origin/gateway did not send HTTP response headers before Cloudflare&#39;s edge timeout.</td><td><strong>~100–125 seconds</strong> on <code>cuongthai.com</code></td><td>Long synchronous AI generation task held open in a single HTTP request instead of streaming or moving to a <a href="/courses/background-jobs">Background Job</a> (also see <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-4-gioi-han-cdn">Networking 8.4</a>).</td></tr>
  </tbody>
</table>

<p>Understanding how Kong reports these errors saves huge debugging time: Kong returns <code>502</code> when a TCP connection fails or the upstream speaks broken HTTP, <code>503</code> (&quot;no healthy upstream&quot;) when health checks have removed every target from the pool, and <code>504</code> when the upstream stays connected past <code>read_timeout</code>. Keep in mind that Kong&#39;s <code>connect_timeout</code> and <code>retries</code> primarily help rescue <strong>connection failures</strong> (or upstream timeouts on idempotent requests by trying another healthy target) — they cannot fix a slow SQL query that misses <code>read_timeout</code>. Never guess Kong&#39;s default values from memory; inspect the actual <code>connect_timeout</code>, <code>read_timeout</code>, <code>write_timeout</code>, and <code>retries</code> of any service directly via Kong&#39;s Admin API on your machine <em>(not executed on the authoring machine — requires Docker/Kong)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Inspect Kong&#39;s live defaults (retries, connect_timeout, read_timeout, write_timeout) via Admin API</span>
curl -s &quot;http://127.0.0.1:8001/services/booking-service&quot;</code></pre>

<h4>The Retry Storm (Retry Amplification): how 10 clicks become 270 total hits</h4>
<p>Now combine a slightly slow database with stacked retries across three hops. Suppose your frontend SDK tries up to <strong>3</strong> times on <code>504</code>, your API Gateway tries up to <strong>3</strong> times, and <code>booking-service</code> tries up to <strong>3</strong> times when calling <code>inventory-service</code>. Do the math:</p>
<ul>
  <li>One user click → Client sends up to <strong>3</strong> requests to Gateway.</li>
  <li>Each request arriving at Gateway triggers up to <strong>3</strong> calls to <code>booking-service</code> (<code>3 × 3 = 9</code>).</li>
  <li>Each call arriving at <code>booking-service</code> triggers up to <strong>3</strong> calls to <code>inventory-service</code> (<code>9 × 3 = 27</code>).</li>
</ul>
<p><strong>Ten user clicks generate up to 270 total requests piling onto Inventory</strong> (27 requests per click if all three layers exhaust their retries — <code>27×</code> is the upper bound when every attempt fails; Demo 3 Phase 3 runs those 10 clicks sequentially to measure the exact total amplification, and in production when users click concurrently those requests also collide in waves against the exact database that was already struggling to breathe!). This phenomenon is called a <strong>Retry Storm</strong> (or multiplicative retry amplification): once traffic multiplies by 9×–27×, the slow service collapses completely into a <strong>metastable failure</strong> — a self-sustaining outage state that stays broken even after the original cause (like a 2-second DB lock) disappears, because the backlog of retries keeps saturating CPU and connection pools and triggering fresh timeouts. Demo 3 Phase 3 reproduces this exact <strong>10 → 270 (27.0×)</strong> amplification live on your machine.</p>

<p>How do you cap retries mathematically? Use a <strong>Retry Budget</strong>: <code>allowedRetries &le; floor(totalRequests × budgetRatio)</code> (in Demo 3 Phase 4, the gateway counts cumulatively via <code>gwTotalRetries &lt; Math.floor(gwTotalRequests * 0.2)</code>; production gateways usually track this over a sliding window such as the last 10–60 seconds). Concrete example with a <strong>20% Retry Budget</strong>: <strong>10 original requests ⇒ at most +2 retries</strong> (<code>floor(10 × 0.2) = 2</code>, capping Inventory at 12 total hits instead of 30 or 270!). Once the budget is exhausted, the gateway stops retrying and fails fast so the backend can recover.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 3 — stacking retries across every layer, or letting a custom gateway / SDK retry non-idempotent <code>POST</code> requests after a <code>read_timeout</code>.</strong> Because Kong runs on OpenResty/nginx, Kong&#39;s service <code>retries</code> setting (commonly defaulting to <code>5</code> — not directly tested on <code>kong:3.9</code> here; verify via Admin API above) primarily rescues connection failures or timeouts for <strong>idempotent</strong> requests; by default nginx does NOT retry <code>POST</code>/<code>PATCH</code> after sending the request to an upstream. By contrast, custom proxies (like our Node gateway in Demo 3 Phase 4, where <code>attempts=3</code> creates 3 duplicate orders!) and frontend/mobile SDKs routinely retry <code>POST</code> blindly after a timeout. Follow two hard rules: (1) <strong>Retry at ONE layer only</strong> (never stacked across Client + Gateway + Service), capped by a <strong>Retry Budget</strong> (10–20%, e.g., 10 requests ⇒ at most +2 retries); (2) <strong>Explicitly set <code>retries: 0</code> on write-heavy Kong services/routes (<code>POST</code>, <code>PATCH</code>)</strong> as defense-in-depth (exact behavior on <code>kong:3.9</code> not tested live here) and ALWAYS require <code>Idempotency-Key</code> whenever a client retries a write. You will pair this with <strong>passive health checks</strong> (watching real traffic for consecutive <code>5xx</code>/timeouts and automatically removing unhealthy targets from the pool — returning <code>503</code> if none remain) and circuit breakers in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Lesson 6.3</a> (and deeper resilience patterns in <a href="/courses/distributed-systems">Distributed Systems</a>).</p></div>

<div class="note-ct"><strong>Real timeout &amp; 502 lessons from cuongthai.com:</strong> Two verified operational facts from <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose on a 6 GB RAM VPS) anchor this entire section. First, <strong>Cloudflare cuts requests exceeding ~100–125 seconds with error <code>524</code></strong>, which means long-running AI tasks can NEVER be solved by simply raising nginx/Kong timeouts — they must switch to streaming or background queues (<a href="/courses/background-jobs">Background Jobs</a>). Second, on <strong>18/08/2026</strong>, a wrong Alpine/musl Dockerfile caused Prisma&#39;s backend container to crash-loop, returning <strong><code>502 Bad Gateway</code> for ~7 minutes</strong>: notice how quickly <code>502</code> points straight at a dead/restarting upstream container, whereas <code>504</code>/<code>524</code> points at an alive but hung upstream.</div>

<h3>4. Hands-on step-by-step: running all three gateway mechanisms locally in Node.js</h3>
<p>Every demo below runs completely locally on <code>127.0.0.1</code> using Node.js 22+ built-in modules (<code>node:http</code>, <code>node:zlib</code>, <code>fetch</code>, <code>AbortSignal.timeout</code>) inside the course&#39;s port range (<code>21431–21449</code>). Every <code>.out</code> block is copied verbatim from running the scripts on the authoring machine (macOS arm64 — Demos 1–2 on Node v26.8.1, Demo 3 on Node v22.23.3; latency and CPU numbers are from one run and will vary on your machine).</p>

<h4>Demo 1 — Centralized CORS vs. Preflight 401, Duplicate <code>ACAO</code>, and Missing CORS on 429</h4>
<p><code>chay/api-gateway-4-3-cors-nen/01-cors-mot-cho-va-bay-trung-header.mjs</code> runs two upstreams (clean <code>rooms-service :21431</code> and a misconfigured <code>booking-service :21432</code> that mistakenly kept its own CORS header) behind <code>buggyGateway (:21433)</code> (simulating Nginx <code>add_header</code> or a naive proxy appending <code>[upstreamAcao, origin]</code>) and <code>centralGateway (:21434)</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-4-3-cors-nen/01-cors-mot-cho-va-bay-trung-header.mjs</span>
<span class="tok-comment">// Step 1: Short-circuit OPTIONS Preflight at the gateway BEFORE key-auth</span>
if (req.method === &#39;OPTIONS&#39;) {
  const preflightHeaders = {
    ...corsHeaders,
    vary: &#39;Origin, Access-Control-Request-Method, Access-Control-Request-Headers&#39;,
  };
  if (isAllowed) {
    preflightHeaders[&#39;access-control-allow-methods&#39;] = &#39;GET, POST, PUT, PATCH, DELETE, OPTIONS&#39;;
    preflightHeaders[&#39;access-control-allow-headers&#39;] = &#39;Content-Type, Authorization, apikey, Idempotency-Key&#39;;
    preflightHeaders[&#39;access-control-max-age&#39;] = &#39;600&#39;;
  }
  res.writeHead(204, preflightHeaders);
  return res.end();
}
<span class="tok-comment">// Step 4: Forward to upstream and strip any stray upstream Access-Control-* headers</span>
const cleanHeaders = {};
for (const [k, v] of Object.entries(up.headers)) {
  if (k.toLowerCase().startsWith(&#39;access-control-&#39;)) continue;
  cleanHeaders[k] = v;
}
res.writeHead(up.status, { ...cleanHeaders, ...corsHeaders, &#39;x-request-id&#39;: &#39;req-ok-demo&#39; });</code></pre>

<p>Run Demo 1:</p>

<pre><code class="language-bash">node chay/api-gateway-4-3-cors-nen/01-cors-mot-cho-va-bay-trung-header.mjs</code></pre>

<div class="out">=== DEMO 1: CORS MOT CHO O GATEWAY VA 3 CAI BAY KINH DIEN ===
Moi truong: Node v26.8.1, darwin arm64

[Ca 1] Buggy Gateway — Preflight OPTIONS (khong co apikey):
  status=401 | ACAO=(none) | upstreamBookingHits=0  &lt;-- BI CHAN 401!
[Ca 2] Buggy Gateway — POST /api/v1/bookings (ca Gateway + Spring cung gan CORS):
  status=201 | ACAO=&quot;https://app.labflow.vn, https://app.labflow.vn&quot;  &lt;-- TRUNG 2 GIA TRI -&gt; TRINH DUYET CHAN!
[Ca 3] Central Gateway — Preflight OPTIONS (nguon hop le, KHONG can apikey):
  status=204 | ACAO=https://app.labflow.vn | Max-Age=600 | upstreamHitsTang=0
[Ca 4] Central Gateway — GET tu nguon la https://evil.example:
  status=200 | ACAO=(none) | Vary=Origin
[Ca 5] Central Gateway — POST /api/v1/bookings (tu dong go ACAO thua tu upstream):
  status=201 | ACAO=&quot;https://app.labflow.vn&quot; | ACAC=true | Vary=Origin
[Ca 6] Central Gateway — Loi 429 tu gateway VAN co CORS + Expose Retry-After:
  status=429 | ACAO=https://app.labflow.vn | Retry-After=10 | Expose=X-Request-Id, Retry-After</div>

<p>Look at <code>Ca 1</code>, <code>Ca 2</code>, and <code>Ca 6</code> in the real output: <code>buggyGateway</code> killed Preflight with <code>401</code> and produced a browser-breaking duplicate header <code>&quot;https://app.labflow.vn, https://app.labflow.vn&quot;</code>, while <code>centralGateway</code> answered <code>OPTIONS</code> with <code>204</code> and <code>0</code> upstream hits, stripped the duplicate upstream header cleanly, and preserved <code>ACAO</code> + <code>Expose=X-Request-Id, Retry-After</code> right on its <code>429</code> response.</p>

<h4>Demo 2 — Gateway Compression: <code>gzip</code> vs. <code>brotli</code> (q=4 vs. q=11), <code>min_length</code>, and Skipping PNG/SSE</h4>
<p><code>chay/api-gateway-4-3-cors-nen/02-nen-gzip-brotli-va-nguong-min-length.mjs</code> runs a plain upstream (<code>:21435</code>) behind a compressing gateway (<code>:21436</code>) using Node&#39;s built-in <code>node:zlib</code>, measuring real byte sizes and CPU times:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-4-3-cors-nen/02-nen-gzip-brotli-va-nguong-min-length.mjs</span>
const alreadyEncoded = Boolean(up.headers[&#39;content-encoding&#39;]);
const bigEnough = forceNoMin || up.body.length &gt;= MIN_COMPRESS_BYTES;

if (!alreadyEncoded &amp;&amp; isCompressible(ct) &amp;&amp; bigEnough) {
  const t0 = performance.now();
  if (ae.includes(&#39;br&#39;)) {
    const compressed = zlib.brotliCompressSync(up.body, {
      params: { [zlib.constants.BROTLI_PARAM_QUALITY]: brQuality },
    });
    outHeaders[&#39;content-encoding&#39;] = &#39;br&#39;;
    outHeaders[&#39;x-compress-ms&#39;] = (performance.now() - t0).toFixed(2);
    outHeaders[&#39;content-length&#39;] = String(compressed.length);
    res.writeHead(up.status, outHeaders);
    return res.end(compressed);
  }
  if (ae.includes(&#39;gzip&#39;)) {
    const compressed = zlib.gzipSync(up.body, { level: 6 });
    <span class="tok-comment">// ... set content-encoding: gzip and return compressed bytes ...</span>
  }
}</code></pre>

<p>Run Demo 2 (measured on authoring machine: macOS arm64, Node v26.8.1 — one run; your CPU timings will differ):</p>

<pre><code class="language-bash">node chay/api-gateway-4-3-cors-nen/02-nen-gzip-brotli-va-nguong-min-length.mjs</code></pre>

<div class="out">=== DEMO 2: NEN GZIP / BROTLI O GATEWAY VA NGUONG MIN_LENGTH ===
Moi truong: Node v26.8.1, darwin arm64 (mot lan chay)

[Pha 1] JSON danh muc 120 phong lab (goc = 23727 bytes):
  Khong nen          -&gt; encoding=identity |  23727 bytes (giam   0.0%) | cpu=0.00ms | Vary=Accept-Encoding
  gzip (level 6)     -&gt; encoding=gzip     |   1070 bytes (giam  95.5%) | cpu=0.41ms | Vary=Accept-Encoding
  brotli (q=4 dong)  -&gt; encoding=br       |    759 bytes (giam  96.8%) | cpu=2.14ms | Vary=Accept-Encoding
  brotli (q=11 tinh) -&gt; encoding=br       |    654 bytes (giam  97.2%) | cpu=32.01ms | Vary=Accept-Encoding
  Kiem chung giai nen: gzip=KHOP 100% | brotli=KHOP 100%

[Pha 2] Goi JSON nho /api/v1/health (goc = 25 bytes, nguong min_length=1024):
  Ep nen (bo qua min_length) -&gt; encoding=gzip | 45 bytes (+20 bytes PHINH TO HON!)
  Co nguong min_length=1024  -&gt; encoding=identity | 25 bytes (giu nguyen, 0ms CPU)

[Pha 3] Bo qua tep nhi phan da nen va SSE stream:
  GET /api/v1/room-map.png (image/png)        -&gt; encoding=identity | 4104 bytes (bo qua dung)
  GET /api/v1/ai-stream (text/event-stream)   -&gt; encoding=identity | 48 bytes (khong dem/nen lam tac stream)</div>

<p>Read those measured numbers carefully: on a 23,727-byte LabFlow JSON catalog, <code>gzip (level 6)</code> shrinks the response by <strong>95.5%</strong> in just <strong>0.41 ms</strong>, and dynamic <code>brotli (q=4)</code> shrinks it to <strong>759 bytes</strong> in <strong>2.14 ms</strong>. Cranking Brotli to <code>q=11</code> saves a mere <strong>105 bytes</strong> while exploding CPU cost to <strong>32.01 ms</strong>! Meanwhile, Phase 2 proves forcing gzip on a 25-byte health response bloats it to <strong>45 bytes (+20 bytes!)</strong>, and Phase 3 leaves both <code>image/png</code> and <code>text/event-stream</code> untouched.</p>

<h4>Demo 3 — Hop-by-Hop Timeouts (<code>502</code> vs. <code>504</code>, Zombie Work) and the 27× Retry Storm</h4>
<p><code>chay/api-gateway-4-3-cors-nen/03-timeout-tung-chang-va-bao-retry.mjs</code> wires a real three-hop local chain: <code>Client → Gateway (:21437) → Booking Service (:21438) → Inventory Service (:21439)</code>. Watch all four phases run live:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-4-3-cors-nen/03-timeout-tung-chang-va-bao-retry.mjs</span>
<span class="tok-comment">// Safe rule: NEVER retry POST after read_timeout; cap GET retries with a 20% Retry Budget</span>
const maxAttempts = safePostNoRetry &amp;&amp; req.method === &#39;POST&#39; ? 1 : gwAttempts;

for (let attempt = 1; attempt &lt;= maxAttempts; attempt++) {
  if (attempt &gt; 1) {
    if (useBudget &amp;&amp; gwTotalRetries &gt;= Math.floor(gwTotalRequests * 0.2)) {
      break;
    }
    gwTotalRetries++;
  }
  <span class="tok-comment">// ... forward to upstream with upReq.setTimeout(readTimeout) ...</span>
}</code></pre>

<p>Run Demo 3 (measured on authoring machine: macOS arm64, Node v22.23.3 — one run):</p>

<pre><code class="language-bash">node chay/api-gateway-4-3-cors-nen/03-timeout-tung-chang-va-bao-retry.mjs</code></pre>

<div class="out">=== DEMO 3: TIMEOUT TUNG CHANG (502 VS 504) VA BAO RETRY 3x3x3 ===
Moi truong: Node v22.23.3, darwin arm64 (mot lan chay)

[Pha 1] Phan biet 502 Bad Gateway vs 504 Gateway Timeout:
  Upstream chet (ECONNREFUSED)     -&gt; HTTP 502 (11.7ms) | stage=upstream-connect-refused
  Upstream cham 400ms (gw=180ms)   -&gt; HTTP 504 (184.8ms) | stage=upstream-read-timeout

[Pha 2] Bay nguoc pheu (Client 100ms &lt; Gateway 500ms -&gt; Zombie Work):
  Client huy sau 101.7ms (TimeoutError), NHUNG Inventory van cay xong: zombieCompleted=1 (lang phi CPU/DB!)

[Pha 3] BAO RETRY 3 TANG (Client x3 * Gateway x3 * Service x3):
  10 luot bam cua nguoi dung -&gt; Inventory an tron: 270 requests (he so khuech dai = 27.0x!)

[Pha 4] Cau hinh dung (chi Gateway retry voi Retry Budget 20% + POST retries=0):
  GET voi Retry Budget 20%: 10 luot bam -&gt; Inventory chi nhan 12 requests (toi da +2 retry, chan dung bao!)
  POST /orders cham hon read_timeout (gateway tu viet): attempts=3 -&gt; tao 3 don TRUNG! | retries=0 (attempts=1) -&gt; chi tao 1 don</div>

<p>Phase 3 and Phase 4 tell the whole story in two lines: stacking 3 attempts across three hops turned 10 user clicks into <strong>270 total requests (27.0× amplification upper bound)</strong>, whereas single-layer retry with a 20% Retry Budget (<code>floor(10 × 0.2) = 2</code> retries) capped total traffic at <strong>12 requests</strong> — and disabling retries on <code>POST /orders</code> (<code>retries=0</code> / <code>attempts=1</code>) eliminated the <strong>3 duplicate orders</strong> created by our custom gateway retrying past a <code>read_timeout</code>!</p>

<h4>Corresponding Kong 3.9 OSS configuration (declarative DB-less <code>kong.yml</code> + Docker env + <code>curl</code>)</h4>
<p><em>(The configuration and commands below were NOT executed on the authoring machine because Docker and Kong are not installed here; the exact equivalent behavior was executed in Demos 1–3 above. Run this on your own machine with Docker Compose from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a>.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS DB-less (_format_version: &quot;3.0&quot;)</span>
<span class="tok-comment"># LabFlow: centralized CORS + key-auth + rate-limiting + per-service timeouts &amp; safe retries</span>
_format_version: &quot;3.0&quot;

consumers:
  - username: student-khanh
    keyauth_credentials:
      - key: key-student-01

services:
  <span class="tok-comment"># Service 1: Read-heavy rooms catalog (Node.js) — tight timeouts, retries=1 safe for GET</span>
  - name: rooms-service
    url: http://rooms-node:4001
    connect_timeout: 2000
    read_timeout: 3000
    write_timeout: 3000
    retries: 1
    routes:
      - name: rooms-read
        paths: [&quot;/api/v1/rooms&quot;, &quot;/api/v1/catalog&quot;]
        methods: [&quot;GET&quot;, &quot;HEAD&quot;, &quot;OPTIONS&quot;]
        strip_path: false

  <span class="tok-comment"># Service 2: Write-heavy bookings (Spring Boot) — retries: 0 as defense-in-depth for writes</span>
  - name: booking-service
    url: http://booking-spring:8080
    connect_timeout: 2000
    read_timeout: 5000
    write_timeout: 5000
    retries: 0
    routes:
      - name: bookings-write
        paths: [&quot;/api/v1/bookings&quot;]
        methods: [&quot;GET&quot;, &quot;POST&quot;, &quot;PATCH&quot;, &quot;DELETE&quot;, &quot;OPTIONS&quot;]
        strip_path: false

plugins:
  <span class="tok-comment"># Priority 2000: cors runs BEFORE key-auth (1250) and rate-limiting (910)</span>
  <span class="tok-comment"># With preflight_continue: false, OPTIONS returns 204 without tripping 401!</span>
  - name: cors
    config:
      origins:
        - &quot;https://app.labflow.vn&quot;
      methods: [&quot;GET&quot;, &quot;POST&quot;, &quot;PUT&quot;, &quot;PATCH&quot;, &quot;DELETE&quot;, &quot;OPTIONS&quot;]
      headers:
        - &quot;Content-Type&quot;
        - &quot;Authorization&quot;
        - &quot;apikey&quot;
        - &quot;Idempotency-Key&quot;
      exposed_headers:
        - &quot;X-Request-Id&quot;
        - &quot;RateLimit-Remaining&quot;
        - &quot;Retry-After&quot;
      credentials: true
      max_age: 600
      preflight_continue: false

  <span class="tok-comment"># Priority 1250: authenticates real requests using the apikey header</span>
  - name: key-auth
    config:
      key_names: [&quot;apikey&quot;]

  <span class="tok-comment"># Priority 910: DB-less rate limiting (policy: local) — triggers 429 after 5 req/min</span>
  - name: rate-limiting
    config:
      minute: 5
      policy: local</code></pre>

<p>Notice the <strong>Kong plugin execution priority</strong> in that configuration: <code>cors</code> (priority <strong>2000</strong>) executes BEFORE <code>key-auth</code> (priority <strong>1250</strong>) and <code>rate-limiting</code> (priority <strong>910</strong>). That is why keeping <code>preflight_continue: false</code> lets Kong answer <code>OPTIONS</code> Preflight probes with <code>204</code> immediately before <code>key-auth</code> ever checks for an <code>apikey</code>, and why <code>cors</code>&#39;s <code>header_filter</code> phase can still attach CORS headers onto <code>401</code> and <code>429</code> responses generated by Kong (verify on your local <code>kong:3.9</code> container with <code>curl -i</code>).</p>

<p>Because open-source <code>kong:3.9</code> does not ship a standalone compression plugin, enable Nginx-layer <code>gzip</code> in your <code>docker-compose.yml</code> environment variables for the <code>kong</code> container (while letting Cloudflare or Nginx with the brotli module handle <code>brotli</code> over HTTPS; not executed on the authoring machine — verify exact Nginx directive injection in your Kong 3.9 setup):</p>

<pre><code class="language-yaml"><span class="tok-comment"># Snippet inside docker-compose.yml -&gt; services.kong.environment (not run on authoring machine)</span>
KONG_DATABASE: &quot;off&quot;
KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
KONG_NGINX_HTTP_GZIP: &quot;on&quot;
KONG_NGINX_HTTP_GZIP_COMP_LEVEL: &quot;5&quot;
KONG_NGINX_HTTP_GZIP_MIN_LENGTH: &quot;1024&quot;
KONG_NGINX_HTTP_GZIP_VARY: &quot;on&quot;
KONG_NGINX_HTTP_GZIP_TYPES: &quot;application/json text/plain application/javascript text/css&quot;</code></pre>

<p>Verify your local Kong container with <code>curl</code> (not run on the authoring machine — always assign sample keys to shell variables first):</p>

<pre><code class="language-bash"><span class="tok-comment"># Assign sample API key to a variable before calling curl</span>
KEY_STUDENT=key-student-01

<span class="tok-comment"># 1) Preflight OPTIONS returns 204 without an API key (cors 2000 runs before key-auth 1250)</span>
curl -i -X OPTIONS &quot;http://127.0.0.1:8000/api/v1/bookings&quot; -H &quot;Origin: https://app.labflow.vn&quot; -H &quot;Access-Control-Request-Method: POST&quot; -H &quot;Access-Control-Request-Headers: Content-Type, apikey&quot;

<span class="tok-comment"># 2) Missing API key returns 401 — verify Access-Control-Allow-Origin is STILL present</span>
curl -i &quot;http://127.0.0.1:8000/api/v1/catalog&quot; -H &quot;Origin: https://app.labflow.vn&quot;

<span class="tok-comment"># 3) Untrusted origin with valid key gets NO Access-Control-Allow-Origin header</span>
curl -i &quot;http://127.0.0.1:8000/api/v1/catalog&quot; -H &quot;Origin: https://evil.example&quot; -H &quot;apikey: $KEY_STUDENT&quot;

<span class="tok-comment"># 4) Verify gzip + Vary: Accept-Encoding (run 6 times in 1 min to trigger 429 with CORS + Retry-After)</span>
curl -i --compressed &quot;http://127.0.0.1:8000/api/v1/catalog&quot; -H &quot;Origin: https://app.labflow.vn&quot; -H &quot;Accept-Encoding: gzip&quot; -H &quot;apikey: $KEY_STUDENT&quot;</code></pre>

<p><strong>What you WILL see on your machine:</strong> Command 1 returns <strong><code>HTTP 204 No Content</code></strong> with a single <code>Access-Control-Allow-Origin: https://app.labflow.vn</code>, <code>Access-Control-Allow-Credentials: true</code>, and <code>Access-Control-Max-Age: 600</code> without touching your backend or hitting <code>401</code>. Command 2 returns <strong><code>401 Unauthorized</code></strong> from <code>key-auth</code> while still carrying <code>Access-Control-Allow-Origin: https://app.labflow.vn</code>. Command 3 returns <code>200 OK</code> with <strong>no</strong> <code>Access-Control-Allow-Origin</code> header for <code>evil.example</code>. Command 4 returns <strong><code>Content-Encoding: gzip</code></strong> and <strong><code>Vary: Accept-Encoding</code></strong> whenever the catalog body exceeds 1,024 bytes — and calling it past 5 requests/minute triggers <strong><code>429 Too Many Requests</code></strong> with <code>Retry-After</code> and CORS headers intact.</p>

<h3>5. Attacker perspective, real incidents, and defense-in-depth</h3>
<p>Every one of the three mechanisms in this lesson is a direct target for attackers or catastrophic misconfigurations:</p>
<ul>
  <li><strong>Wildcard/Reflected CORS at the front door (OWASP API8:2023):</strong> Because a global <code>cors</code> plugin applies to <em>every</em> route behind the gateway, a single bad PR adding a sloppy regex or reflecting arbitrary origins opens every internal service to cross-origin data theft simultaneously.</li>
  <li><strong>CPU exhaustion via compression &amp; BREACH side-channel (OWASP API4:2023):</strong> Enabling high-level dynamic Brotli (<code>q=11</code>) or compressing huge dynamic payloads lets a small botnet saturate gateway CPUs with modest request volume. Meanwhile, compressing HTTPS responses that both reflect attacker-controlled input and contain a secret exposes those specific endpoints to BREACH length-oracle attacks.</li>
  <li><strong>Slow-read / Slow-POST exhaustion (Slowloris-style) on the client → gateway leg:</strong> Note the leg! Slowloris happens between <strong>client → gateway</strong> (not gateway → upstream, so Kong Service&#39;s <code>read_timeout</code>/<code>write_timeout</code> do NOT stop it). An attacker opens hundreds of connections and trickles HTTP headers or request body bytes slowly to pin worker slots without tripping normal request-rate limits (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Lesson 3.4</a>). Defend this leg with tight Nginx client timeouts — <code>client_header_timeout</code> and <code>client_body_timeout</code> (in Kong, tuned via Nginx environment variables such as <code>KONG_NGINX_PROXY_CLIENT_HEADER_TIMEOUT</code> and <code>KONG_NGINX_PROXY_CLIENT_BODY_TIMEOUT</code>; verify on your <code>kong:3.9</code> setup) — plus per-IP connection limits (Nginx <code>limit_conn</code> or an edge CDN/WAF).</li>
  <li><strong>Self-inflicted DoS via Retry Amplification:</strong> An attacker does not even need huge bandwidth — if they target one expensive query that slows a single downstream service past its timeout, your own stacked <code>3 × 3 × 3 = 27×</code> retries finish killing the database for them!</li>
</ul>

<div class="callout danger"><p><strong>Real-world failure pattern:</strong> Combine an unreviewed gateway config (leaving Kong&#39;s default <code>read_timeout: 60000</code> and stacked 3-layer retries on read routes, alongside a frontend/custom proxy that blindly retries <code>POST</code> without <code>Idempotency-Key</code> after a 5-second timeout) with a 2-second PostgreSQL lock spike. Read routes multiply traffic up to 27× while abandoned <code>POST</code> zombie requests keep committing behind the scenes and clients send duplicates — within seconds, a 6 GB RAM VPS (like <code>cuongthai.com</code>&#39;s host) hits 100% CPU, serves waves of <code>502</code>/<code>503</code>/<code>504</code>, and writes duplicate rows to PostgreSQL!</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">One CORS owner, exact allowlist, clean errors</div><div class="lz-nsub">Keep CORS strictly in the gateway with exact <code>origins</code>, <code>preflight_continue: false</code>, disabled backend CORS, and CORS headers preserved on <code>401</code>/<code>429</code>/<code>504</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Safe compression: <code>min_length</code> + allowlist MIME + <code>Vary</code></div><div class="lz-nsub">Use <code>gzip</code> (level 4–6 on Kong/Nginx) or dynamic <code>brotli</code> (q=4–5 at edge CDN like Cloudflare or Nginx with the brotli module; Kong 3.9 OSS supports gzip only), skip &lt; 1 KB, skip media &amp; <code>text/event-stream</code>, and always send <code>Vary: Accept-Encoding</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Shrink timeouts inward under the CDN ceiling</div><div class="lz-nsub">Keep <code>Client &ge; Gateway &gt; Service &gt; DB</code> with explicit <code>connect_timeout</code> (1–2 s) and route-specific <code>read_timeout</code> (never leave 60 s default); move tasks near the hard CDN ceiling (~100–125 s) to streams or async queues.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Retry once, cap with a Retry Budget, <code>retries: 0</code> on writes</div><div class="lz-nsub">Never stack retries across Client + Gateway + Service; enforce a 10–20% Retry Budget, require <code>Idempotency-Key</code> on client-retried writes, and set Kong <code>retries: 0</code> on <code>POST</code>/<code>PATCH</code> services.</div></div></div>
</div>

<h3>How teams do this in production</h3>
<ul>
  <li><strong>Gateway config lives in Git with strict PR review and automated guardrails:</strong> Centralized configuration is a double-edged sword — remember <strong>Meta&#39;s 04/10/2021 outage</strong> (<a href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">Meta Engineering</a>), where a routine maintenance command cut backbone connectivity, a bug in the audit tool failed to block it, and DNS withdrew BGP advertisements. Every centralized <code>kong.yml</code> change (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>) therefore needs BOTH human PR review and working automated policy checks that reject any service missing explicit <code>connect_timeout</code>/<code>read_timeout</code>, any write service with <code>retries &gt; 0</code>, or any <code>cors</code> block containing <code>*</code> with <code>credentials: true</code>.</li>
  <li><strong>Automated smoke tests on staging before production:</strong> CI runs real <code>OPTIONS</code> probes (verifying <code>204</code> without auth), sends an untrusted <code>Origin</code> (verifying no <code>ACAO</code>), confirms there is only ONE <code>ACAO</code> header (no duplicate from Express/Spring), checks <code>Content-Encoding: gzip</code> + <code>Vary: Accept-Encoding</code> on large JSON, and tests a simulated slow upstream for clean <code>504</code>.</li>
  <li><strong>Admin API stays strictly internal and credentials stay scoped:</strong> Kong&#39;s Admin API (<code>:8001</code>) never faces the Internet; each client gets its own revocable API key so rate-limit <code>429</code> responses can be audited per consumer.</li>
  <li><strong>Per-route dashboards track p95 latency, <code>502</code> vs. <code>504</code> rate, and retry ratio:</strong> Alerting separately on <code>502</code> (crashed upstream) vs. <code>504</code> (slow upstream) cuts incident triage time in half, and watching retry volume immediately catches retry storms before they kill the DB.</li>
  <li><strong>Canary rollouts with pre-written rollback criteria:</strong> Tightening a route&#39;s <code>read_timeout</code> (e.g., from 30 s down to 3 s) or changing compression settings rolls out on staging/canary first — if <code>504</code> rate or gateway CPU spikes beyond the agreed threshold, revert the Git commit immediately.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;We added Nginx <code>add_header</code> CORS (or a custom Node gateway) in front of our Spring Boot service and suddenly Chrome broke with a CORS error — even though both layers allow <code>https://app.labflow.vn</code>. Why? And what if we use Kong&#39;s <code>cors</code> plugin instead?&quot;</strong><br>
    <em>Model answer:</em> Nginx <code>add_header</code> (or a naive custom proxy) appends <code>Access-Control-Allow-Origin</code> on top of Spring Boot&#39;s <code>@CrossOrigin</code>, producing a duplicate comma-joined value (<code>https://app.labflow.vn, https://app.labflow.vn</code>), which browsers strictly reject. Also check whether an auth middleware intercepted the Preflight <code>OPTIONS</code> request (which carries no token/cookie) with <code>401</code>. Kong&#39;s <code>cors</code> plugin sets/overwrites <code>ACAO</code> via <code>set_header</code> rather than appending (still verify with <code>curl -i</code> on your Kong version), yet best practice is ALWAYS to own CORS in ONE place (the gateway), disable <code>@CrossOrigin</code>/<code>cors()</code> in upstreams to prevent stray headers and config drift, and short-circuit <code>OPTIONS</code> before auth.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;Why did the frontend report a CORS error when it actually hit our rate limit <code>429</code>?&quot; — Because the gateway generated the <code>429</code> itself without attaching <code>Access-Control-Allow-Origin</code>, so the browser hid the <code>429</code> status behind a generic CORS failure.<br>
    <em>Common mistake:</em> Suggesting setting <code>origins: [&quot;*&quot;]</code> to &quot;fix&quot; the duplicate header — that breaks <code>credentials: true</code> and fails to remove the duplicate header from upstream.</li>
  <li><strong>[1–2 Years Backend] &quot;Should you enable dynamic <code>gzip</code>/<code>brotli</code> on every API route at the gateway? What settings matter most?&quot;</strong><br>
    <em>Model answer:</em> No. Enable compression only for compressible text/JSON MIME types above a minimum threshold (around 1 KB — tiny payloads actually grow larger when compressed, as Demo 2 proved: 25 B → 45 B), use <code>gzip</code> level 4–6 on Kong/Nginx or dynamic <code>brotli</code> quality 4–5 at an edge CDN / Nginx with the brotli module (never quality 11 dynamically because CPU spikes ~78× for negligible size gain), always send <code>Vary: Accept-Encoding</code>, and exclude binary media plus streaming routes (<code>text/event-stream</code>) so buffering does not stall real-time streams.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;Why do many teams terminate <code>brotli</code> at Cloudflare CDN instead of Kong?&quot; — Kong 3.9 OSS only has gzip via Nginx (no brotli module), and edge CDNs offload compression CPU from your origin VPS while serving Brotli close to the user.<br>
    <em>Common mistake:</em> Thinking higher compression level is always better in production, forgetting CPU saturation on the gateway.</li>
  <li><strong>[2–3 Years / Senior] &quot;Explain the difference between <code>502</code>, <code>503</code>, <code>504</code>, and Cloudflare <code>524</code>, and why leaving Kong&#39;s default 60 s timeout is dangerous when your mobile app times out at 5 s.&quot;</strong><br>
    <em>Model answer:</em> <code>502 Bad Gateway</code> means the upstream refused the connection, crashed, or spoke broken HTTP; <code>503 Service Unavailable</code> means Kong&#39;s balancer has &quot;no healthy upstream&quot; available; <code>504 Gateway Timeout</code> means the upstream stayed connected but failed to reply before the gateway&#39;s <code>read_timeout</code>; <code>524</code> is Cloudflare&#39;s hard edge ceiling (~100–125 s on <code>cuongthai.com</code>). When Client timeout (5 s) is shorter than Gateway timeout (60 s), you invert the shrinking budget (<code>Client &ge; Gateway &gt; Service &gt; DB</code>): the client abandons the call and retries while the gateway and database keep executing zombie work for 55 wasted seconds.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;What if an AI report genuinely needs 150 seconds to run?&quot; — Do not raise HTTP timeouts past the CDN ceiling; accept the job quickly with <code>202 Accepted</code> + a background queue/polling or stream progress over SSE.<br>
    <em>Common mistake:</em> Treating <code>502</code>, <code>503</code>, and <code>504</code> as the same &quot;server down&quot; error and blindly bumping every timeout to 300 seconds.</li>
  <li><strong>[3+ Years / System Design] &quot;A brief 2-second database slowdown caused a 20-minute full outage across our microservices. How could retries at the API Gateway have caused that, and how do you prevent it?&quot;</strong><br>
    <em>Model answer:</em> Multiplicative retry amplification (a retry storm): if Client, Gateway, and internal services each try 3 times, total traffic multiplies up to <code>3 × 3 × 3 = 27×</code> right when the database is slowest, pushing it into a metastable failure (a self-sustaining outage where the retry backlog keeps triggering new timeouts even after the original lock clears). Also, retrying <code>POST</code> in a custom gateway or client after a <code>read_timeout</code> without <code>Idempotency-Key</code> creates duplicate writes. Prevention: enforce shrinking hop-by-hop timeouts (<code>Client &ge; Gateway &gt; Service &gt; DB</code>), retry at ONE layer only (with backoff + full jitter), cap retries with a Retry Budget (10–20%, e.g., 10 requests ⇒ at most +2 retries), set Kong <code>retries: 0</code> on write routes as defense-in-depth, and pair with passive health checks / circuit breakers (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Lesson 6.3</a>).<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;Why isn&#39;t exponential backoff alone enough if you still have a Retry Storm across 3 layers?&quot; — Backoff spreads retries in time at one layer, but multiplying retries across 3 layers still multiplies total request count up to 27×; you must eliminate nested retries and enforce a Retry Budget.<br>
    <em>Common mistake:</em> Assuming &quot;more retries = higher reliability&quot; without considering amplification or idempotency.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all three local demos:</strong> execute <code>node chay/api-gateway-4-3-cors-nen/01-cors-mot-cho-va-bay-trung-header.mjs</code>, <code>02-nen-gzip-brotli-va-nguong-min-length.mjs</code>, and <code>03-timeout-tung-chang-va-bao-retry.mjs</code> and inspect every status code, header, byte count, and amplification multiplier.</li>
    <li><strong>Fix <code>buggyGateway</code> in Demo 1:</strong> open <code>chay/api-gateway-4-3-cors-nen/01-cors-mot-cho-va-bay-trung-header.mjs</code>, move <code>OPTIONS</code> handling above the <code>VALID_KEYS</code> check inside <code>buggyGateway</code>, and overwrite (instead of concatenating) <code>outHeaders[&#39;access-control-allow-origin&#39;]</code>. Re-run and verify <code>Ca 1</code> returns <code>204</code> and <code>Ca 2</code> returns a single <code>https://app.labflow.vn</code>.</li>
    <li><strong>Experiment with <code>MIN_COMPRESS_BYTES</code> and Brotli quality in Demo 2:</strong> open <code>chay/api-gateway-4-3-cors-nen/02-nen-gzip-brotli-va-nguong-min-length.mjs</code>, add a medium test with <code>brQuality = 6</code> alongside <code>4</code> and <code>11</code>, and compare its byte savings vs. CPU ms on your own machine.</li>
    <li><strong>Change the Retry Budget in Demo 3:</strong> in <code>chay/api-gateway-4-3-cors-nen/03-timeout-tung-chang-va-bao-retry.mjs</code>, adjust the Phase 4 Retry Budget from <code>0.2</code> (20%) to <code>0.1</code> (10%) and change <code>USER_CLICKS</code> to <code>20</code>; observe how total <code>stats.inventoryHits</code> stays strictly bounded at <code>22</code> instead of exploding to <code>540</code> (<code>20 × 27</code>).</li>
  </ol>
  <p><strong>Done when:</strong> your patched <code>01-cors-mot-cho-va-bay-trung-header.mjs</code> shows <code>204</code> for <code>Ca 1</code> and a single <code>ACAO</code> for <code>Ca 2</code>, Demo 2 prints your local <code>q=4</code> vs. <code>q=6</code> vs. <code>q=11</code> timings, and Demo 3 proves a 10% Retry Budget caps 20 failing clicks to 22 upstream hits.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Centralized CORS (CORS tập trung một chỗ)</span><span class="v">Managing the browser origin allowlist and <code>OPTIONS</code> Preflight solely at the API Gateway while disabling CORS inside internal services.</span></div>
  <div class="kv"><span class="k">Double CORS Header (trùng header CORS)</span><span class="v">Bug where Nginx <code>add_header</code> or a custom proxy appends <code>Access-Control-Allow-Origin</code> on top of upstream CORS, causing browsers to reject the comma-joined duplicate.</span></div>
  <div class="kv"><span class="k"><code>preflight_continue</code></span><span class="v">Kong <code>cors</code> plugin option; keeping it <code>false</code> short-circuits <code>OPTIONS</code> at the gateway with <code>204</code> before auth (priority 2000 &gt; 1250) or upstreams run.</span></div>
  <div class="kv"><span class="k"><code>gzip</code> / <code>brotli</code> (<code>br</code>)</span><span class="v">HTTP response compression algorithms; use <code>gzip</code> (level 4–6 on Kong/Nginx) or dynamic <code>br</code> (q=4–5 at CDN or Nginx with brotli module) above <code>min_length</code>, never q=11 dynamically or on SSE streams.</span></div>
  <div class="kv"><span class="k">Hop-by-hop Timeout Budget (timeout từng chặng giảm dần)</span><span class="v">Ordering tunable deadlines inward: <code>Client &ge; Gateway &gt; Service &gt; DB</code>, while keeping everything under the hard CDN ceiling (~100–125 s) to avoid zombie work.</span></div>
  <div class="kv"><span class="k"><code>502</code> / <code>503</code> / <code>504</code> / <code>524</code></span><span class="v"><code>502</code> = dead/broken upstream; <code>503</code> = no healthy upstream in Kong balancer; <code>504</code> = gateway <code>read_timeout</code> expired; <code>524</code> = Cloudflare edge ceiling (~100–125 s).</span></div>
  <div class="kv"><span class="k">Retry Storm &amp; Retry Budget (bão retry &amp; ngân sách thử lại)</span><span class="v">Multiplicative traffic explosion when multiple hops retry (up to 3×3×3 = 27×), risking a metastable failure; prevented by single-layer retries capped at <code>floor(requests × 0.1–0.2)</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Own CORS in ONE place — the API Gateway:</strong> disable CORS in Express/Spring upstreams to prevent drift and duplicate <code>ACAO</code> headers (especially with Nginx <code>add_header</code> or custom proxies), short-circuit Preflight <code>OPTIONS</code> before auth (<code>preflight_continue: false</code>), and keep CORS headers on gateway-generated <code>401</code>/<code>429</code>/<code>504</code> responses (Demo 1).</li>
  <li><strong>Compress smartly, not blindly:</strong> offload JSON compression from backend event loops/threads to the gateway or edge CDN with <code>min_length</code> (~1 KB), text/JSON MIME allowlist, <code>Vary: Accept-Encoding</code>, and zero compression on images or <code>text/event-stream</code>; avoid dynamic Brotli q=11 (Demo 2: 32.01 ms vs. 0.41 ms for gzip!).</li>
  <li><strong>Know Kong 3.9 OSS boundaries:</strong> Kong 3.9 OSS has built-in <code>cors</code> (priority 2000), <code>key-auth</code> (1250), and <code>rate-limiting</code> (910) plugins, while dynamic <code>gzip</code> is configured via Kong&#39;s Nginx directives (and Brotli runs at the edge CDN like Cloudflare or Nginx with the brotli module).</li>
  <li><strong>Shrink timeouts inward under the CDN ceiling:</strong> keep <code>Client &ge; Gateway &gt; Service &gt; DB</code> with explicit <code>connect_timeout</code> and per-route <code>read_timeout</code> (never leave Kong&#39;s 60 s default; verify via Admin API), keep all synchronous calls below the hard CDN ceiling (~100–125 s), and move long AI/report tasks to streams or <a href="/courses/background-jobs">Background Jobs</a> before Cloudflare cuts them with <code>524</code>.</li>
  <li><strong>Stop Retry Storms and duplicate writes:</strong> never stack retries across Client + Gateway + Service (Demo 3: 10 clicks → 270 total hits upper bound!), cap retries with a Retry Budget (<code>10 requests ⇒ at most +2 retries</code> at 20%), set Kong <code>retries: 0</code> on <code>POST</code>/<code>PATCH</code> services as defense-in-depth, and never let custom proxies/clients retry writes without <code>Idempotency-Key</code>.</li>
  <li><strong>Next lesson:</strong> once individual routes are clean, fast, and safe, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Lesson 4.4</a> shows how to aggregate multiple backend calls for web and mobile screens using the Backend-for-Frontend (BFF) pattern.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Official Documentation</span><span class="lc-sub">Reference for the built-in cors plugin, service timeouts (connect_timeout, read_timeout, write_timeout), and retries on Kong 3.x.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Configuration Reference</span><span class="lc-sub">Official reference for KONG_ environment variables and Nginx directive injection (such as KONG_NGINX_HTTP_GZIP) in Kong 3.x.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP (CORS, Compression, Status Codes)</span><span class="lc-sub">Authoritative guide to CORS Preflight rules, Accept-Encoding / Content-Encoding / Vary, and HTTP 502/504 semantics.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Covers API4:2023 (Unrestricted Resource Consumption — CPU/timeout exhaustion) and API8:2023 (Security Misconfiguration, including overly permissive CORS).</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.3 · Biến đổi và cache ở tầng gateway</span>
<h2>CORS một chỗ, nén gzip/brotli và timeout từng chặng mà không gây bão retry</h2>
<p class="lead">Khi backend lớn dần từ một máy chủ Express thành 3–5 service riêng (phòng lab bằng Node.js, đặt lịch bằng Spring Boot, thu dữ liệu IoT, thông báo), ba thứ tưởng chừng &quot;nhỏ nhặt&quot; của HTTP lại liên tục gây sự cố trên production: cấu hình CORS (Cross-Origin Resource Sharing — chia sẻ tài nguyên khác nguồn gốc) copy-paste khắp nơi dẫn tới lệch hoặc trùng header, gói JSON thô 20 KB ngốn băng thông di động, và mức timeout mặc định 60 giây đi kèm retry nhiều tầng biến một cú chậm CSDL thoáng qua thành cơn bão tự đánh sập hệ thống gấp 27 lần. Bài này giúp bạn <strong>gom CORS gọn về một chỗ ở API Gateway</strong> (xử lý gọn Preflight <code>OPTIONS</code>, lỗi trùng header và CORS trên mã lỗi <code>401</code>/<code>429</code>), <strong>bật nén <code>gzip</code>/<code>brotli</code> an toàn</strong> (ngưỡng kích thước, chi phí CPU, streaming và BREACH), và <strong>thiết lập ngân sách timeout từng chặng (<code>Client &ge; Gateway &gt; Service &gt; DB</code> dưới trần cứng CDN) cùng ngân sách retry</strong> để một service chậm không kéo chết cả toà nhà.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-6-4-cors">API Design 6.4 (CORS, CSRF và trình duyệt)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Web Security 5.2 (Cấu hình CORS sai)</a> và <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2 (Thử lại, lùi dần và timeout)</a>: bạn đã nắm rõ Same-Origin Policy (chính sách cùng nguồn gốc), vì sao <code>Origin: *</code> cấm đi kèm credentials, vì sao phản chiếu Origin hay regex lỏng gây lộ dữ liệu, và cách một client dùng <code>AbortSignal.timeout()</code>, lùi dần theo cấp số nhân, full jitter cùng <code>Idempotency-Key</code>. Bài này KHÔNG giảng lại SOP cơ bản hay hàm client đơn lẻ — thay vào đó đi thẳng vào <strong>tầng API Gateway</strong>: gom CORS cho nhiều service mà không dính trùng header hay chết Preflight, bài toán nén gzip/brotli ở cổng, timeout từng chặng (<code>502</code> vs. <code>503</code> vs. <code>504</code> vs. Cloudflare <code>524</code>) và cách chặn bão retry nhân tầng giữa Client → Gateway → Service.</p></div>

<h3>1. Đặt CORS một chỗ ở API Gateway — một quầy lễ tân, không cấu hình lệch và ba cái bẫy chỉ có ở cổng</h3>
<p>Quay lại hình ảnh toà nhà văn phòng nhiều công ty quen thuộc. Hệ thống LabFlow của bạn nay có ba công ty đứng sau quầy lễ tân (API Gateway): Tầng 4 là <code>rooms-service</code> (Node.js/Express), Tầng 5 là <code>booking-service</code> (Spring Boot), Tầng 6 là <code>notification-service</code>. Sinh viên mở giao diện React tại <code>https://app.labflow.vn</code> và gọi dữ liệu từ cả ba tầng qua chung một cổng <code>https://api.labflow.vn</code>.</p>
<p>Nếu mỗi tầng tự gắn middleware CORS riêng, chỉ sau hai tuần là cấu hình bắt đầu lệch nhau: Tầng 4 chỉ cho <code>https://app.labflow.vn</code>, Tầng 5 quên xoá <code>http://localhost:3000</code> trên production, còn Tầng 6 quên mở <code>Retry-After</code> cho frontend đọc. Khi <strong>đặt CORS tại MỘT CHỖ duy nhất là API Gateway</strong>, quầy lễ tân cầm đúng một bản danh sách trắng (allowlist) duy nhất được review trong Git (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>), kiểm tra mọi yêu cầu từ trình duyệt ngay ngoài cửa, còn các service nội bộ phía sau tắt hẳn CORS để chỉ tập trung xử lý nghiệp vụ.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Trình duyệt gửi Preflight</span><span class="lz-d">Trước khi gửi <code>POST /api/v1/bookings</code> kèm JSON và <code>apikey</code>, Chrome gửi gói thăm dò <code>OPTIONS</code> mang <code>Origin</code> — <strong>KHÔNG kèm <code>apikey</code>, KHÔNG kèm cookie</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cổng ngắn mạch Preflight</span><span class="lz-d">Gateway đối chiếu <code>Origin</code> với danh sách trắng TRƯỚC các plugin xác thực, rồi tự trả <code>204 No Content</code> + <code>Access-Control-Max-Age: 600</code>. Service phía sau nhận <strong>0 request</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Request thật &amp; Lỗi ở cổng</span><span class="lz-d">Trình duyệt gửi lệnh <code>POST</code> thật kèm <code>apikey</code>/JWT. Nếu Gateway tự chặn bằng <code>401</code> hay <code>429</code>, Gateway VẪN gắn <code>ACAO</code> + <code>Vary: Origin</code> để JS đọc đúng mã lỗi.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chuyển tiếp &amp; Làm sạch</span><span class="lz-d">Các service nội bộ đã <strong>TẮT CORS</strong> (và Gateway chủ động xoá mọi header <code>Access-Control-*</code> lạc từ upstream) để trình duyệt không bao giờ ăn lỗi trùng hai giá trị.</span></div>
</div>

<h4>Ba cái bẫy CORS chỉ xuất hiện khi dựng API Gateway</h4>
<p>Ngay cả khi bạn đã làm đồ án nhóm với Express rất rành về CORS (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Web Security 5.2</a>), vừa đặt thêm API Gateway đứng trước là ba cái bẫy mới lập tức chực chờ:</p>
<ol>
  <li><strong>Trùng header <code>Access-Control-Allow-Origin</code> (Double CORS):</strong> Lỗi kinh điển này xảy ra khi dùng chỉ thị <code>add_header</code> của Nginx hoặc một proxy/gateway tự viết (như <code>buggyGateway</code> trong Demo 1 nối mảng <code>[upstreamAcao, origin]</code>): cổng nối thêm <code>Access-Control-Allow-Origin: https://app.labflow.vn</code> chồng lên header mà <code>@CrossOrigin</code> của Spring Boot hoặc <code>cors()</code> của Express đã gắn sẵn. Phản hồi gửi về trình duyệt mang hai giá trị: <code>Access-Control-Allow-Origin: https://app.labflow.vn, https://app.labflow.vn</code> — theo chuẩn trình duyệt, hai giá trị trong <code>ACAO</code> là vi phạm tuyệt đối nên Chrome chặn đỏ lòm dù cả hai nơi đều cho phép đúng tên miền! Còn với plugin <code>cors</code> của Kong? Plugin này thường dùng <code>kong.response.set_header</code> để ghi đè chứ không nối (chưa kiểm trực tiếp trên container <code>kong:3.9</code> tại máy soạn — bạn hãy chạy <code>kong:3.9</code> thật và kiểm bằng <code>curl -i</code>); tuy vậy, bạn VẪN nên tắt CORS ở service nội bộ để tránh rò header <code>Access-Control-*</code> lạc và tránh cấu hình lệch giữa các tầng.</li>
  <li><strong>Gói thăm dò Preflight <code>OPTIONS</code> bị plugin xác thực chặn bằng <code>401</code> (hoặc <code>429</code>):</strong> Trình duyệt KHÔNG BAO GIỜ đính kèm <code>Authorization</code>, <code>apikey</code> hay cookie vào gói <code>OPTIONS</code> thăm dò. Nếu gateway tự viết chạy kiểm tra <code>key-auth</code>/<code>jwt</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Bài 2.1</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a>) trước bước xử lý CORS — hoặc trên Kong bạn lỡ đổi <code>preflight_continue: true</code> đẩy <code>OPTIONS</code> đi qua chốt xác thực — thì mọi lệnh <code>POST</code>/<code>PUT</code>/<code>DELETE</code> JSON từ frontend đều chết đứng ở <code>401 Unauthorized</code> ngay từ vòng gửi xe!</li>
  <li><strong>Quên gắn header CORS trên mã lỗi do CHÍNH Gateway sinh ra (<code>401</code>, <code>429</code>, <code>502</code>, <code>504</code>):</strong> Giả sử frontend bấm gọi nhanh quá bị Kong chặn bằng <code>429 Too Many Requests</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>) mà chưa chạm tới backend. Nếu gateway trả <code>429</code> trần trụi không kèm <code>Access-Control-Allow-Origin</code> và <code>Access-Control-Expose-Headers: Retry-After</code>, trình duyệt giấu luôn mã <code>429</code> và ném lỗi <code>TypeError: Failed to fetch</code> báo đỏ CORS! Cả nhóm frontend mất cả buổi chiều tưởng hỏng CORS trong khi thủ phạm thật là rate limiting hoặc upstream bị <code>504</code>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — để CORS bật đồng thời ở CẢ Gateway LẪN service phía sau, hoặc bật bừa <code>preflight_continue: true</code>.</strong> Chỉ chọn ĐÚNG MỘT nơi quản CORS — đó là API Gateway — và tắt sạch <code>cors()</code> / <code>@CrossOrigin</code> trong các service nội bộ (kèm bước xoá header <code>Access-Control-*</code> rơi rớt từ upstream ở cổng như lưới an toàn). Với plugin <code>cors</code> có sẵn trong Kong 3.9 OSS, giữ nguyên mặc định <code>preflight_continue: false</code> để Kong tự trả <code>204</code> cho <code>OPTIONS</code> mà không đánh thức upstream hay đụng chốt auth, đồng thời luôn khai báo danh sách trắng <code>origins</code> chính xác (không dùng <code>*</code> chung với <code>credentials: true</code>, không viết regex lỏng).</p></div>

<h4>Nếu frontend và API dùng chung một tên miền qua gateway thì sao?</h4>
<p>Trước khi viết cấu hình CORS, hãy tự hỏi một câu kiến trúc cực thực tế: <em>&quot;Hệ thống mình có thật sự cần gọi khác nguồn gốc không?&quot;</em> Trên <code>cuongthai.com</code>, Cloudflare và nginx đứng trước cả giao diện Next.js lẫn backend Express dưới cùng một tên miền. Nếu gateway gắn web tại <code>https://labflow.vn/</code> và API tại <code>https://labflow.vn/api/*</code>, mọi lệnh <code>fetch()</code> từ trình duyệt đều là <strong>same-origin (cùng nguồn gốc)</strong> — không tốn vòng <code>OPTIONS</code>, không cần mở CORS! Chỉ bật CORS tập trung ở gateway khi thực sự có nhiều tên miền con/cổng khác nhau cần gọi API (ví dụ <code>https://app.labflow.vn</code> và <code>https://admin.labflow.vn</code> cùng gọi <code>https://api.labflow.vn</code>).</p>

<h3>2. Nén <code>gzip</code> và <code>brotli</code> ở tầng gateway — giảm 95% băng thông mà không đốt cháy CPU hay làm tắc stream</h3>
<p>Bạn đã đọc về nén tĩnh một lần lúc build ở Nginx (<a href="/courses/nginx/learn?lessonSlug=nginx-4-3-nen">Nginx 4.3</a>) và chi phí CPU theo mức nén trong Node.js (<a href="/courses/nodejs/learn?lessonSlug=nodejs-16-3-nen-va-duong-truyen">Node.js 16.3</a>). Giờ hãy nhìn bài toán nén từ góc đứng của <strong>API Gateway</strong>.</p>
<p>Hãy tưởng tượng quầy lễ tân đặt một chiếc <strong>máy ép chân không</strong> ngay cửa ra vào. Bên trong toà nhà, Tầng 4 (Node.js) và Tầng 5 (Spring Boot) chỉ việc đưa JSON thô ra quầy qua mạng Docker/LAN nội bộ tốc độ gigabit — hoàn toàn KHÔNG đốt CPU của event loop (vòng lặp sự kiện) đơn luồng trong Node.js hay thread pool của Spring Boot! Ngay trước khi giao hàng ra ngoài mạng 4G chập chờn cho người dùng, lễ tân (hoặc tầng biên CDN đứng trước) kiểm tra thẻ yêu cầu <code>Accept-Encoding: br, gzip</code>: nếu gói JSON đủ lớn (ví dụ &ge; 1.024 byte) và là dạng văn bản nén được, cổng ép gọn một lần, dán nhãn <code>Content-Encoding: gzip</code> (hoặc <code>br</code> nếu có CDN / Nginx cài module brotli) kèm <code>Vary: Accept-Encoding</code> rồi mới trao cho khách.</p>

<table>
  <thead>
    <tr><th>Thuật toán</th><th>Mức nén hợp lý cho API động</th><th>Mức giảm dung lượng (JSON)</th><th>Chi phí CPU mỗi response</th><th>Nơi chạy hợp lý nhất</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>identity</code> (không nén)</strong></td><td>—</td><td>0%</td><td>Bằng 0</td><td>Gói nhỏ &lt; 1 KB, tệp đa phương tiện đã nén sẵn (<code>image/png</code>, <code>video/mp4</code>, <code>.zip</code>), luồng SSE / AI stream</td></tr>
    <tr><td><strong><code>gzip</code></strong></td><td>Level 4–6</td><td>Giảm cực mạnh với JSON lặp tên khoá (Demo 2: 23.727 B → 1.070 B, &minus;95,5%)</td><td>Rất thấp (Demo 2: 0,41 ms)</td><td>API Gateway (Kong 3.9 OSS qua Nginx) / Nginx cho JSON động cần độ trễ thấp và tương thích mọi client</td></tr>
    <tr><td><strong><code>brotli</code> (<code>br</code>)</strong></td><td>Quality 4–5 (nén động)<br><em>TUYỆT ĐỐI không dùng q=11 cho API động!</em></td><td>Nhỏ hơn cả gzip (Demo 2: 759 B ở q=4, &minus;96,8%; 654 B ở q=11)</td><td>Vừa phải ở q=4 (2,14 ms); <strong>quá đắt ở q=11 (32,01 ms — chậm gấp ~78 lần gzip!)</strong></td><td>CDN ở biên (như Cloudflare) hoặc Nginx có cài module brotli qua HTTPS ở q=4–5 (Kong 3.9 OSS chỉ có <code>gzip</code> qua Nginx); q=11 chỉ dành cho nén tĩnh lúc build</td></tr>
  </tbody>
</table>

<h4>Ba luật bắt buộc khi bật nén ở API Gateway</h4>
<ol>
  <li><strong>Luôn đặt ngưỡng kích thước tối thiểu (<code>min_length</code>, thường 1.024 byte) và danh sách MIME cho phép:</strong> Nén một gói kiểm tra sức khoẻ 25 byte <code>{&quot;ok&quot;:true,&quot;status&quot;:&quot;UP&quot;}</code> thực chất làm gói tin <strong>PHÌNH TO HƠN</strong> (Demo 2 chứng minh 25 byte phình lên 45 byte vì cộng thêm phần đầu và mã kiểm tra CRC32 của khung gzip!) lại tốn CPU vô ích. Tương tự, cố nén lại <code>image/png</code>, <code>image/webp</code>, <code>video/mp4</code> hay <code>.zip</code> chỉ đốt CPU mà gần như không nhỏ đi được byte nào.</li>
  <li><strong>Không nén chồng hai lần, và TUYỆT ĐỐI không đệm/nén luồng streaming (SSE / chat AI):</strong> Thứ nhất, nếu upstream đã gắn sẵn <code>Content-Encoding</code> thì gateway không được nén chồng thêm lượt hai. Thứ hai, nhớ hiện tượng thật từng gặp trên <code>cuongthai.com</code>: &quot;stream giả&quot; khi lớp trung gian gom hết các mẩu (chunk) rồi mới bung ra cùng một lúc khiến người dùng không thấy chữ chạy dần! Với <code>text/event-stream</code> (Server-Sent Events — dòng sự kiện đẩy liên tục từ server), bật nén làm gateway cố đệm dữ liệu cho đủ khối nên luồng bị nghẽn — luôn loại <code>text/event-stream</code> khỏi danh sách nén và tắt đệm (buffering) trên route stream.</li>
  <li><strong>Luôn trả <code>Vary: Accept-Encoding</code> và hiểu đúng khi nào BREACH mới nguy hiểm:</strong> Như bạn đã chứng minh ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Bài 4.2</a>, cache bản nén mà thiếu <code>Vary: Accept-Encoding</code> sẽ đẩy thẳng byte nhị phân bắt đầu bằng <code>1f 8b</code> (<code>1f 8b</code> là 2 byte đầu nhận diện của mọi tệp gzip; client không biết giải nén sẽ nhận nguyên đống rác nhị phân và vỡ khi đọc JSON). Về bảo mật, đừng hiểu nhầm rằng &quot;cứ nén là nguy hiểm&quot;: nén các API JSON công khai hay danh mục bình thường hoàn toàn an toàn! Công trình <strong>BREACH</strong> (Gluck, Harris &amp; Prado, Black Hat USA 2013) CHỈ nguy hiểm khi phản hồi nén trên HTTPS hội tụ đồng thời hai yếu tố: <strong>vừa phản chiếu đầu vào kẻ tấn công điều khiển được (như tham số tìm kiếm) VÀ vừa chứa bí mật cố định</strong> (như token CSRF hay mã nhạy cảm) trong cùng thân phản hồi, khiến kẻ tấn công dò được từng ký tự qua độ dài gói mã hoá. Chỉ các endpoint rơi đúng giao điểm đó mới cần tắt nén hoặc che mặt nạ ngẫu nhiên cho token CSRF mỗi lượt.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — đẩy Brotli nén động lên mức 11, hoặc tưởng Kong 3.9 OSS có sẵn plugin <code>compression</code>.</strong> Thứ nhất, Demo 2 đo thật trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy) cho thấy <code>brotli</code> mức 11 ngốn tới <strong>32,01 ms</strong> so với <strong>0,41 ms</strong> của <code>gzip</code> mức 6 (đắt CPU gấp ~78 lần!) chỉ để cắt thêm đúng 105 byte trên gói JSON 23,7 KB — chạy 200 request/giây trên VPS nhỏ là CPU chạm trần ngay lập tức! Thứ hai, ảnh mã nguồn mở <strong><code>kong:3.9</code></strong> KHÔNG có plugin nén riêng trong bộ plugin OSS; vì Kong chạy trên nền OpenResty/Nginx, bạn bật nén <code>gzip</code> động bằng biến môi trường chỉ thị Nginx của Kong (như <code>KONG_NGINX_HTTP_GZIP=on</code>) — hoặc để tầng biên Cloudflare CDN đảm nhận nén <code>brotli</code> trước cổng.</p></div>

<h3>3. Timeout từng chặng, phân biệt <code>502</code> vs. <code>503</code> vs. <code>504</code> và cơ chế sinh bão retry</h3>
<p>Ở <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2</a>, bạn đã viết hàm client chuẩn mực với <code>AbortSignal.timeout()</code>, lùi dần cấp số nhân và full jitter. Ở <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx 3.4</a>, bạn đã thấy từng chỉ thị timeout của Nginx. Khi đứng ở vị trí <strong>API Gateway</strong>, bạn nằm ngay giữa một chuỗi nhiều trạm — và mỗi trạm đều có một chiếc đồng hồ bấm giờ chạy riêng biệt:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">0. Trần cứng CDN (vd Cloudflare)</span><span class="lz-v">Giới hạn cứng của nền tảng KHÔNG phải thứ ta chỉnh theo từng route (trên <code>cuongthai.com</code>, Cloudflare cắt request quá <strong>~100–125 giây</strong> bằng lỗi <code>524</code>). Phải luôn nằm TRÊN TẤT CẢ các mốc timeout đồng bộ bên dưới.</span></div>
  <div class="lz-layer"><span class="lz-k">1. Client (Trình duyệt / Mobile)</span><span class="lz-v">Ngưỡng kiên nhẫn tổng của người dùng, ví dụ <strong>8–10 giây</strong> cho thao tác màn hình thường. Phải là đồng hồ <strong>rộng nhất</strong> trong 4 tầng ta tự chỉnh (<code>Client &ge; Gateway</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">2. API Gateway (Kong Service)</span><span class="lz-v">Tách rõ 3 đồng hồ chặng gateway→upstream: <code>connect_timeout</code> (mở TCP tới upstream, để thật ngắn: <strong>1–2 giây</strong>), <code>write_timeout</code> (gửi xong body lên upstream), và <code>read_timeout</code> (chờ byte trả về, vd <strong>3–5 giây</strong> — KHÔNG để mặc định 60.000 ms quá rộng của Kong!).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Microservice (Node / Spring)</span><span class="lz-v">Timeout khi gọi service bên dưới phải hẹp hơn <code>read_timeout</code> của Gateway một chút (vd <strong>2–3 giây</strong>) để tự ngắt gọn thay vì chạy mù phía sau.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Cơ sở dữ liệu (PostgreSQL / Redis)</span><span class="lz-v">Đồng hồ hẹp nhất cả hệ: <code>statement_timeout</code> (vd <strong>1–2 giây</strong>) để một câu SQL thiếu index không giữ khoá kết nối mãi mãi.</span></div>
</div>

<h4>Quy tắc giảm dần timeout từng chặng — chuyện gì xảy ra nếu đặt ngược?</h4>
<p>Hãy thuộc nằm lòng thứ tự cho 4 tầng ta tự chỉnh: <strong><code>Client &ge; Gateway &gt; Service &gt; DB</code></strong>, còn <strong>trần cứng của CDN (~100–125 giây)</strong> chỉ là giới hạn ngoài cùng phải nằm trên tất cả (chú ý vì sao viết <code>Client &gt; CDN</code> là sai về số: Client chỉ chờ 8–10 giây trong khi trần Cloudflare là ~100–125 giây!). Vì sao hạn chờ phải hẹp dần từ Client vào tới DB? Hãy nhìn cảnh đặt ngược (<strong>Demo 3 Pha 2</strong>): trình duyệt React huỷ <code>fetch()</code> ở giây thứ 3 vì hết kiên nhẫn, nhưng Kong lại giữ mặc định <code>read_timeout: 60000</code> (60 giây). Người dùng thấy lỗi ở giây thứ 3 liền bấm nút &quot;Đặt phòng&quot; lại lần nữa — trong khi ở phía sau, Kong và PostgreSQL vẫn cặm cụi cày tiếp yêu cầu đầu tiên suốt 57 giây còn lại (<strong>zombie work — việc xác sống</strong>)! Tệ hơn nữa, với lệnh ghi <code>POST /api/v1/bookings</code>, yêu cầu xác sống đó vẫn ghi xong xuống PostgreSQL <em>sau khi</em> người dùng tưởng mình đã đặt thất bại.</p>

<h4>Đọc đúng bốn mã lỗi ở cổng để khoanh vùng sự cố trong 30 giây</h4>
<table>
  <thead>
    <tr><th>Mã HTTP</th><th>Ý nghĩa tại tầng cổng</th><th>Thời gian trả lỗi thường thấy</th><th>Tình huống thực tế</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>502 Bad Gateway</code></strong></td><td>Gateway không mở được kết nối (<code>ECONNREFUSED</code>), upstream chết giữa chừng hoặc trả gói HTTP hỏng.</td><td>Thường tức thì (vài mili-giây)</td><td><code>cuongthai.com</code> ngày <strong>18/08/2026</strong>: container backend build nhầm Dockerfile Alpine/musl khiến Prisma khởi động lại vô tận ⇒ API trả <strong>502 suốt ~7 phút</strong>.</td></tr>
    <tr><td><strong><code>503 Service Unavailable</code></strong></td><td>Bộ cân bằng tải của Kong báo <strong>&quot;no healthy upstream&quot;</strong> (toàn bộ target trong upstream đã bị health check đánh dấu hỏng, hoặc không còn máy nào khoẻ để chuyển tiếp).</td><td>Tức thì (chặn ngay ở bộ chọn upstream trước khi chờ)</td><td>Tất cả replica của <code>booking-service</code> bị passive health check gạt khỏi vòng vì liên tục trả <code>5xx</code>/timeout (Bài 6.3).</td></tr>
    <tr><td><strong><code>504 Gateway Timeout</code></strong></td><td>Đã nối được TCP tới upstream, nhưng chờ quá <code>read_timeout</code> của gateway mà upstream không trả lời.</td><td>Khớp gần sát con số <code>read_timeout</code></td><td>Câu SQL chậm/treo khoá, thread pool Spring bị nghẽn, hoặc backend chờ API đối tác quá lâu.</td></tr>
    <tr><td><strong><code>524</code> (Cloudflare)</strong></td><td>Cloudflare nối được tới VPS gốc của bạn, nhưng cổng/server không trả kịp header phản hồi trước trần biên của Cloudflare.</td><td><strong>~100–125 giây</strong> trên <code>cuongthai.com</code></td><td>Tác vụ AI chạy lâu bị giữ trong một HTTP request đồng bộ thay vì chuyển sang stream hoặc hàng đợi nền (<a href="/courses/background-jobs">Background Jobs</a>; xem thêm <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-4-gioi-han-cdn">Networking 8.4</a>).</td></tr>
  </tbody>
</table>

<p>Nắm rõ cách Kong báo lỗi giúp bạn khoanh vùng sự cố trong tích tắc: Kong trả <code>502</code> khi kết nối TCP đứt hoặc upstream trả HTTP hỏng, trả <code>503</code> (&quot;no healthy upstream&quot;) khi health check đã gạt hết máy đích khỏi nhóm cân bằng tải, và trả <code>504</code> khi upstream chậm quá <code>read_timeout</code>. Cần nhớ <code>connect_timeout</code> và <code>retries</code> của Kong chủ yếu cứu <strong>lỗi kết nối</strong> (hoặc timeout trên request idempotent bằng cách chuyển sang máy khoẻ khác) — chúng không thể cứu một câu SQL chậm vượt <code>read_timeout</code>. Đừng đoán giá trị mặc định trong đầu; hãy tự kiểm tra trực tiếp <code>connect_timeout</code>, <code>read_timeout</code>, <code>write_timeout</code> và <code>retries</code> của service qua Admin API trên container Kong của bạn <em>(chưa chạy trên máy soạn — cần Docker/Kong)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Kiểm tra giá trị thực tế (retries, connect_timeout, read_timeout, write_timeout) qua Kong Admin API</span>
curl -s &quot;http://127.0.0.1:8001/services/booking-service&quot;</code></pre>

<h4>Bão Retry (Retry Storm / Retry Amplification): 10 cú bấm biến thành 270 request tổng cộng thế nào?</h4>
<p>Giờ hãy ghép một câu truy vấn CSDL hơi chậm với tình huống cả ba tầng đều bật retry: giả sử SDK ở frontend thử tối đa <strong>3</strong> lần khi gặp <code>504</code>, API Gateway thử tối đa <strong>3</strong> lần, và <code>booking-service</code> thử tối đa <strong>3</strong> lần khi gọi sang <code>inventory-service</code>. Hãy nhân thử:</p>
<ul>
  <li>Một cú bấm của người dùng → Client gửi tối đa <strong>3</strong> request tới Gateway.</li>
  <li>Mỗi request vào Gateway kích hoạt tối đa <strong>3</strong> lời gọi tới <code>booking-service</code> (<code>3 × 3 = 9</code>).</li>
  <li>Mỗi lời gọi tới <code>booking-service</code> lại kích hoạt tối đa <strong>3</strong> lời gọi tới <code>inventory-service</code> (<code>9 × 3 = 27</code>).</li>
</ul>
<p><strong>10 cú bấm biến thành 270 request tổng cộng dồn vào Inventory</strong> (27 request cho mỗi cú bấm nếu cả ba tầng cùng retry hết lượt — <code>27×</code> là cận trên khi mọi lần thử đều lỗi; Demo 3 Pha 3 chạy tuần tự 10 cú bấm để đo chính xác tổng hệ số khuếch đại, còn ngoài production khi nhiều người bấm cùng lúc thì lượng request này còn đổ dồn song song vào đúng bảng CSDL đang ngắc ngoải!). Hiện tượng này gọi là <strong>Bão Retry (Retry Storm / khuếch đại thử lại theo cấp số nhân)</strong>: khi tải bị nhân lên 9–27 lần, service đang chậm sẽ rơi vào <strong>metastable failure (trạng thái sập tự duy trì)</strong> — tức hệ thống vẫn kẹt ở trạng thái sập ngay cả khi nguyên nhân ban đầu (như cú khoá DB 2 giây) đã hết, vì hàng đợi retry vẫn liên tục làm nghẹt CPU/connection pool rồi đẻ thêm timeout mới. Demo 3 Pha 3 tái hiện đúng con số <strong>10 → 270 (27,0×)</strong> chạy thật trên máy bạn.</p>

<p>Để chặn bão bằng con số cụ thể, ta dùng <strong>Retry Budget (ngân sách thử lại)</strong> theo công thức: <code>số_retry_cho_phép &le; floor(tổng_request_gốc × tỉ_lệ_ngân_sách)</code> (trong Demo 3 Pha 4, gateway đếm tích luỹ theo điều kiện <code>gwTotalRetries &lt; Math.floor(gwTotalRequests * 0.2)</code>; ở hệ thống production thường đếm trong cửa sổ trượt 10–60 giây gần nhất). Ví dụ dễ nhớ với ngân sách <strong>20%</strong>: <strong>10 request gốc ⇒ tối đa +2 retry</strong> (<code>floor(10 × 0,2) = 2</code>, nên Inventory chỉ nhận tối đa 12 lượt thay vì 30 hay 270!). Hết ngân sách là gateway ngừng retry và trả lỗi ngay để backend kịp thở.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 3 — chồng retry ở nhiều tầng cùng lúc, hoặc để gateway tự viết / SDK retry lệnh ghi <code>POST</code> sau khi gặp <code>read_timeout</code>.</strong> Vì Kong chạy trên OpenResty/nginx, tham số <code>retries</code> của Kong (thường mặc định là <code>5</code> — chưa kiểm trực tiếp trên <code>kong:3.9</code> tại máy soạn; hãy xem bằng lệnh Admin API ở trên) chủ yếu cứu lỗi kết nối/timeout cho các request <strong>idempotent</strong>; mặc định nginx KHÔNG tự retry <code>POST</code>/<code>PATCH</code> sau khi đã gửi request tới upstream. Ngược lại, các proxy tự viết (như gateway Node trong Demo 3 Pha 4, nơi <code>attempts=3</code> tạo ra 3 đơn trùng!) hoặc SDK phía client lại rất hay retry mù <code>POST</code> sau timeout. Giữ hai luật sắt: (1) <strong>Chỉ retry ở ĐÚNG MỘT TẦNG</strong> (không chồng Client + Gateway + Service), kèm <strong>Retry Budget</strong> 10–20% (vd 10 request ⇒ tối đa +2 retry); (2) <strong>Đặt tường minh <code>retries: 0</code> trên các service/route ghi dữ liệu (<code>POST</code>, <code>PATCH</code>) của Kong</strong> để an toàn (hành vi chính xác trên <code>kong:3.9</code> chưa kiểm trực tiếp ở máy soạn) và LUÔN bắt buộc <code>Idempotency-Key</code> nếu client retry lệnh ghi. Bạn sẽ ghép cơ chế này cùng <strong>passive health checks (kiểm tra sức khoẻ thụ động</strong> — gateway quan sát ngay lưu lượng thật đi qua, thấy máy upstream nào liên tục trả <code>5xx</code>/timeout thì tự gạt khỏi vòng và trả <code>503</code> nếu không còn máy khoẻ) và circuit breaker ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Bài 6.3</a> (và sẽ học kỹ hơn ở khoá <a href="/courses/distributed-systems">Distributed Systems</a>).</p></div>

<div class="note-ct"><strong>Bài học timeout và 502 thật từ cuongthai.com:</strong> Hai sự thật vận hành đã ghi nhận trên <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose trên 1 VPS 6 GB RAM) minh hoạ trọn vẹn phần này. Thứ nhất, <strong>Cloudflare cắt mọi request vượt ~100–125 giây bằng mã <code>524</code></strong> — vì vậy việc AI chạy lâu tuyệt đối không giải quyết được bằng cách tăng timeout ở nginx hay Kong, mà phải đổi sang luồng stream hoặc chạy nền (<a href="/courses/background-jobs">Background Jobs</a>). Thứ hai, ngày <strong>18/08/2026</strong>, dựng nhầm Dockerfile Alpine/musl khiến container backend Prisma khởi động lại liên tục, làm API chết <strong><code>502 Bad Gateway</code> khoảng 7 phút</strong>: nhìn mã <code>502</code> là biết ngay container phía sau đang chết/không nghe cổng, khác hẳn <code>504</code>/<code>524</code> (container còn sống nhưng bị treo xử lý).</div>

<h3>4. Chạy thử từng bước: kiểm chứng cả ba cơ chế trên gateway mini Node.js</h3>
<p>Cả ba demo dưới đây đều chạy hoàn toàn cục bộ trên <code>127.0.0.1</code> bằng các module dựng sẵn của Node.js 22+ (<code>node:http</code>, <code>node:zlib</code>, <code>fetch</code>, <code>AbortSignal.timeout</code>) trong đúng dải cổng của khoá (<code>21431–21449</code>). Mọi khối <code>.out</code> được chép nguyên văn từ lần chạy thật trên máy soạn (macOS arm64 — Demo 1–2 trên Node v26.8.1, Demo 3 trên Node v22.23.3; các con số độ trễ và thời gian CPU là của một lần chạy, máy bạn sẽ khác).</p>

<h4>Demo 1 — CORS một chỗ đối đầu 3 cái bẫy: Preflight 401, trùng <code>ACAO</code> và mất CORS khi 429</h4>
<p><code>chay/api-gateway-4-3-cors-nen/01-cors-mot-cho-va-bay-trung-header.mjs</code> dựng 2 service phía sau (<code>rooms-service :21431</code> sạch sẽ và <code>booking-service :21432</code> cố tình quên gỡ header CORS nội bộ) sau <code>buggyGateway (:21433)</code> (mô phỏng hành vi nối mảng <code>[upstreamAcao, origin]</code> giống Nginx <code>add_header</code> hoặc proxy tự viết) và <code>centralGateway (:21434)</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích đoạn chính từ chay/api-gateway-4-3-cors-nen/01-cors-mot-cho-va-bay-trung-header.mjs</span>
<span class="tok-comment">// Bước 1: Ngắn mạch gói thăm dò OPTIONS ngay tại cổng TRƯỚC khi kiểm apikey</span>
if (req.method === &#39;OPTIONS&#39;) {
  const preflightHeaders = {
    ...corsHeaders,
    vary: &#39;Origin, Access-Control-Request-Method, Access-Control-Request-Headers&#39;,
  };
  if (isAllowed) {
    preflightHeaders[&#39;access-control-allow-methods&#39;] = &#39;GET, POST, PUT, PATCH, DELETE, OPTIONS&#39;;
    preflightHeaders[&#39;access-control-allow-headers&#39;] = &#39;Content-Type, Authorization, apikey, Idempotency-Key&#39;;
    preflightHeaders[&#39;access-control-max-age&#39;] = &#39;600&#39;;
  }
  res.writeHead(204, preflightHeaders);
  return res.end();
}
<span class="tok-comment">// Bước 4: Chuyển tiếp xuống upstream và XOÁ sạch mọi header Access-Control-* thừa từ upstream</span>
const cleanHeaders = {};
for (const [k, v] of Object.entries(up.headers)) {
  if (k.toLowerCase().startsWith(&#39;access-control-&#39;)) continue;
  cleanHeaders[k] = v;
}
res.writeHead(up.status, { ...cleanHeaders, ...corsHeaders, &#39;x-request-id&#39;: &#39;req-ok-demo&#39; });</code></pre>

<p>Chạy Demo 1:</p>

<pre><code class="language-bash">node chay/api-gateway-4-3-cors-nen/01-cors-mot-cho-va-bay-trung-header.mjs</code></pre>

<div class="out">=== DEMO 1: CORS MOT CHO O GATEWAY VA 3 CAI BAY KINH DIEN ===
Moi truong: Node v26.8.1, darwin arm64

[Ca 1] Buggy Gateway — Preflight OPTIONS (khong co apikey):
  status=401 | ACAO=(none) | upstreamBookingHits=0  &lt;-- BI CHAN 401!
[Ca 2] Buggy Gateway — POST /api/v1/bookings (ca Gateway + Spring cung gan CORS):
  status=201 | ACAO=&quot;https://app.labflow.vn, https://app.labflow.vn&quot;  &lt;-- TRUNG 2 GIA TRI -&gt; TRINH DUYET CHAN!
[Ca 3] Central Gateway — Preflight OPTIONS (nguon hop le, KHONG can apikey):
  status=204 | ACAO=https://app.labflow.vn | Max-Age=600 | upstreamHitsTang=0
[Ca 4] Central Gateway — GET tu nguon la https://evil.example:
  status=200 | ACAO=(none) | Vary=Origin
[Ca 5] Central Gateway — POST /api/v1/bookings (tu dong go ACAO thua tu upstream):
  status=201 | ACAO=&quot;https://app.labflow.vn&quot; | ACAC=true | Vary=Origin
[Ca 6] Central Gateway — Loi 429 tu gateway VAN co CORS + Expose Retry-After:
  status=429 | ACAO=https://app.labflow.vn | Retry-After=10 | Expose=X-Request-Id, Retry-After</div>

<p>Hãy đối chiếu <code>Ca 1</code>, <code>Ca 2</code> và <code>Ca 6</code> trong kết quả chạy thật: <code>buggyGateway</code> giết chết Preflight bằng <code>401</code> và tạo ra cặp giá trị trùng làm vỡ trình duyệt <code>&quot;https://app.labflow.vn, https://app.labflow.vn&quot;</code>; trong khi <code>centralGateway</code> tự trả <code>204</code> cho <code>OPTIONS</code> (tốn <code>0</code> lượt chạm upstream), gọt sạch header CORS thừa từ Spring giả lập, và giữ nguyên <code>ACAO</code> cùng <code>Expose=X-Request-Id, Retry-After</code> ngay trên phản hồi <code>429</code> do chính nó sinh ra.</p>

<h4>Demo 2 — Nén ở Gateway: <code>gzip</code> vs. <code>brotli</code> (q=4 vs. q=11), ngưỡng <code>min_length</code> và bỏ qua PNG/SSE</h4>
<p><code>chay/api-gateway-4-3-cors-nen/02-nen-gzip-brotli-va-nguong-min-length.mjs</code> chạy một upstream trả dữ liệu thuần (<code>:21435</code>) sau gateway nén động (<code>:21436</code>) bằng thư viện dựng sẵn <code>node:zlib</code> để đo thật số byte và thời gian CPU:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích đoạn chính từ chay/api-gateway-4-3-cors-nen/02-nen-gzip-brotli-va-nguong-min-length.mjs</span>
const alreadyEncoded = Boolean(up.headers[&#39;content-encoding&#39;]);
const bigEnough = forceNoMin || up.body.length &gt;= MIN_COMPRESS_BYTES;

if (!alreadyEncoded &amp;&amp; isCompressible(ct) &amp;&amp; bigEnough) {
  const t0 = performance.now();
  if (ae.includes(&#39;br&#39;)) {
    const compressed = zlib.brotliCompressSync(up.body, {
      params: { [zlib.constants.BROTLI_PARAM_QUALITY]: brQuality },
    });
    outHeaders[&#39;content-encoding&#39;] = &#39;br&#39;;
    outHeaders[&#39;x-compress-ms&#39;] = (performance.now() - t0).toFixed(2);
    outHeaders[&#39;content-length&#39;] = String(compressed.length);
    res.writeHead(up.status, outHeaders);
    return res.end(compressed);
  }
  if (ae.includes(&#39;gzip&#39;)) {
    const compressed = zlib.gzipSync(up.body, { level: 6 });
    <span class="tok-comment">// ... gắn content-encoding: gzip và trả về byte đã nén ...</span>
  }
}</code></pre>

<p>Chạy Demo 2 (đo trên máy soạn: macOS arm64, Node v26.8.1 — một lần chạy; thời gian CPU trên máy bạn sẽ khác):</p>

<pre><code class="language-bash">node chay/api-gateway-4-3-cors-nen/02-nen-gzip-brotli-va-nguong-min-length.mjs</code></pre>

<div class="out">=== DEMO 2: NEN GZIP / BROTLI O GATEWAY VA NGUONG MIN_LENGTH ===
Moi truong: Node v26.8.1, darwin arm64 (mot lan chay)

[Pha 1] JSON danh muc 120 phong lab (goc = 23727 bytes):
  Khong nen          -&gt; encoding=identity |  23727 bytes (giam   0.0%) | cpu=0.00ms | Vary=Accept-Encoding
  gzip (level 6)     -&gt; encoding=gzip     |   1070 bytes (giam  95.5%) | cpu=0.41ms | Vary=Accept-Encoding
  brotli (q=4 dong)  -&gt; encoding=br       |    759 bytes (giam  96.8%) | cpu=2.14ms | Vary=Accept-Encoding
  brotli (q=11 tinh) -&gt; encoding=br       |    654 bytes (giam  97.2%) | cpu=32.01ms | Vary=Accept-Encoding
  Kiem chung giai nen: gzip=KHOP 100% | brotli=KHOP 100%

[Pha 2] Goi JSON nho /api/v1/health (goc = 25 bytes, nguong min_length=1024):
  Ep nen (bo qua min_length) -&gt; encoding=gzip | 45 bytes (+20 bytes PHINH TO HON!)
  Co nguong min_length=1024  -&gt; encoding=identity | 25 bytes (giu nguyen, 0ms CPU)

[Pha 3] Bo qua tep nhi phan da nen va SSE stream:
  GET /api/v1/room-map.png (image/png)        -&gt; encoding=identity | 4104 bytes (bo qua dung)
  GET /api/v1/ai-stream (text/event-stream)   -&gt; encoding=identity | 48 bytes (khong dem/nen lam tac stream)</div>

<p>Nhìn kỹ các con số đo thật ở trên: với danh mục 120 phòng lab nặng 23.727 byte, <code>gzip (level 6)</code> ép gọn còn <strong>1.070 byte (&minus;95,5%)</strong> chỉ trong <strong>0,41 ms</strong>, còn <code>brotli (q=4)</code> ép xuống <strong>759 byte</strong> trong <strong>2,14 ms</strong>. Khi đẩy Brotli lên <code>q=11</code>, ta chỉ tiết kiệm thêm vỏn vẹn <strong>105 byte</strong> nhưng phải trả giá tới <strong>32,01 ms</strong> CPU! Ở Pha 2, cố nén gói <code>/api/v1/health</code> 25 byte làm nó phình thành <strong>45 byte (+20 byte!)</strong>, còn Pha 3 giữ nguyên cả ảnh <code>image/png</code> lẫn luồng <code>text/event-stream</code> không bị nghẽn.</p>

<h4>Demo 3 — Timeout từng chặng (<code>502</code> vs. <code>504</code>, Zombie Work) và Bão Retry 27×</h4>
<p><code>chay/api-gateway-4-3-cors-nen/03-timeout-tung-chang-va-bao-retry.mjs</code> nối một chuỗi 3 trạm thật trên máy: <code>Client → Gateway (:21437) → Booking Service (:21438) → Inventory Service (:21439)</code>. Quan sát cả bốn pha chạy thật:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích đoạn chính từ chay/api-gateway-4-3-cors-nen/03-timeout-tung-chang-va-bao-retry.mjs</span>
<span class="tok-comment">// Luật an toàn: KHÔNG retry POST sau read_timeout; khống chế retry GET bằng Retry Budget 20%</span>
const maxAttempts = safePostNoRetry &amp;&amp; req.method === &#39;POST&#39; ? 1 : gwAttempts;

for (let attempt = 1; attempt &lt;= maxAttempts; attempt++) {
  if (attempt &gt; 1) {
    if (useBudget &amp;&amp; gwTotalRetries &gt;= Math.floor(gwTotalRequests * 0.2)) {
      break;
    }
    gwTotalRetries++;
  }
  <span class="tok-comment">// ... chuyển tiếp xuống upstream với upReq.setTimeout(readTimeout) ...</span>
}</code></pre>

<p>Chạy Demo 3 (đo trên máy soạn: macOS arm64, Node v22.23.3 — một lần chạy):</p>

<pre><code class="language-bash">node chay/api-gateway-4-3-cors-nen/03-timeout-tung-chang-va-bao-retry.mjs</code></pre>

<div class="out">=== DEMO 3: TIMEOUT TUNG CHANG (502 VS 504) VA BAO RETRY 3x3x3 ===
Moi truong: Node v22.23.3, darwin arm64 (mot lan chay)

[Pha 1] Phan biet 502 Bad Gateway vs 504 Gateway Timeout:
  Upstream chet (ECONNREFUSED)     -&gt; HTTP 502 (11.7ms) | stage=upstream-connect-refused
  Upstream cham 400ms (gw=180ms)   -&gt; HTTP 504 (184.8ms) | stage=upstream-read-timeout

[Pha 2] Bay nguoc pheu (Client 100ms &lt; Gateway 500ms -&gt; Zombie Work):
  Client huy sau 101.7ms (TimeoutError), NHUNG Inventory van cay xong: zombieCompleted=1 (lang phi CPU/DB!)

[Pha 3] BAO RETRY 3 TANG (Client x3 * Gateway x3 * Service x3):
  10 luot bam cua nguoi dung -&gt; Inventory an tron: 270 requests (he so khuech dai = 27.0x!)

[Pha 4] Cau hinh dung (chi Gateway retry voi Retry Budget 20% + POST retries=0):
  GET voi Retry Budget 20%: 10 luot bam -&gt; Inventory chi nhan 12 requests (toi da +2 retry, chan dung bao!)
  POST /orders cham hon read_timeout (gateway tu viet): attempts=3 -&gt; tao 3 don TRUNG! | retries=0 (attempts=1) -&gt; chi tao 1 don</div>

<p>Pha 3 và Pha 4 gói gọn toàn bộ bài học trong hai dòng số thật: bật 3 lần thử chồng lên nhau qua 3 tầng biến 10 cú bấm thành <strong>270 request tổng cộng (cận trên khuếch đại 27,0×)</strong>, trong khi chỉ retry ở 1 tầng kèm Retry Budget 20% (<code>floor(10 × 0,2) = 2</code> retry) chặn chặt tổng tải ở <strong>12 request</strong> — và tắt retry cho <code>POST /orders</code> (<code>retries=0</code> / <code>attempts=1</code>) xoá sạch lỗi tạo <strong>3 đơn trùng</strong> do gateway tự viết thử lại khi vượt <code>read_timeout</code>!</p>

<h4>Cấu hình Kong 3.9 OSS tương ứng (tệp <code>kong.yml</code> DB-less + biến môi trường Docker + lệnh <code>curl</code>)</h4>
<p><em>(Đoạn cấu hình và lệnh dưới đây chưa chạy trên máy soạn — cần Docker và Kong; hành vi tương đương đã chạy thật ở Demo 1–3 phía trên. Bạn chạy trực tiếp trên máy mình bằng Docker Compose từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a>.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS DB-less (_format_version: &quot;3.0&quot;)</span>
<span class="tok-comment"># LabFlow: gom CORS + key-auth + rate-limiting + timeout và retries an toàn theo từng service</span>
_format_version: &quot;3.0&quot;

consumers:
  - username: student-khanh
    keyauth_credentials:
      - key: key-student-01

services:
  <span class="tok-comment"># Service 1: Danh mục phòng đọc nhiều (Node.js) — timeout chặt, retries=1 an toàn cho GET</span>
  - name: rooms-service
    url: http://rooms-node:4001
    connect_timeout: 2000
    read_timeout: 3000
    write_timeout: 3000
    retries: 1
    routes:
      - name: rooms-read
        paths: [&quot;/api/v1/rooms&quot;, &quot;/api/v1/catalog&quot;]
        methods: [&quot;GET&quot;, &quot;HEAD&quot;, &quot;OPTIONS&quot;]
        strip_path: false

  <span class="tok-comment"># Service 2: Đặt phòng ghi nhiều (Spring Boot) — đặt retries: 0 để an toàn cho route ghi</span>
  - name: booking-service
    url: http://booking-spring:8080
    connect_timeout: 2000
    read_timeout: 5000
    write_timeout: 5000
    retries: 0
    routes:
      - name: bookings-write
        paths: [&quot;/api/v1/bookings&quot;]
        methods: [&quot;GET&quot;, &quot;POST&quot;, &quot;PATCH&quot;, &quot;DELETE&quot;, &quot;OPTIONS&quot;]
        strip_path: false

plugins:
  <span class="tok-comment"># Ưu tiên 2000: cors chạy TRƯỚC key-auth (1250) và rate-limiting (910)</span>
  <span class="tok-comment"># Nhờ preflight_continue: false, OPTIONS trả 204 ngay mà không dính 401!</span>
  - name: cors
    config:
      origins:
        - &quot;https://app.labflow.vn&quot;
      methods: [&quot;GET&quot;, &quot;POST&quot;, &quot;PUT&quot;, &quot;PATCH&quot;, &quot;DELETE&quot;, &quot;OPTIONS&quot;]
      headers:
        - &quot;Content-Type&quot;
        - &quot;Authorization&quot;
        - &quot;apikey&quot;
        - &quot;Idempotency-Key&quot;
      exposed_headers:
        - &quot;X-Request-Id&quot;
        - &quot;RateLimit-Remaining&quot;
        - &quot;Retry-After&quot;
      credentials: true
      max_age: 600
      preflight_continue: false

  <span class="tok-comment"># Ưu tiên 1250: xác thực request thật bằng header apikey</span>
  - name: key-auth
    config:
      key_names: [&quot;apikey&quot;]

  <span class="tok-comment"># Ưu tiên 910: rate limiting tương thích DB-less (policy: local) — chặn 429 sau 5 req/phút</span>
  - name: rate-limiting
    config:
      minute: 5
      policy: local</code></pre>

<p>Chú ý <strong>thứ tự ưu tiên plugin của Kong</strong> trong cấu hình trên: <code>cors</code> (mức ưu tiên <strong>2000</strong>) chạy TRƯỚC <code>key-auth</code> (mức ưu tiên <strong>1250</strong>) và <code>rate-limiting</code> (mức ưu tiên <strong>910</strong>). Nhờ đó, với <code>preflight_continue: false</code>, Kong tự trả <code>204</code> cho gói thăm dò <code>OPTIONS</code> trước khi <code>key-auth</code> kịp kiểm tra <code>apikey</code> nên không bị dính <code>401</code>; đồng thời pha <code>header_filter</code> của <code>cors</code> vẫn gắn được header CORS lên phản hồi <code>401</code>/<code>429</code> do Kong tự sinh (bạn hãy tự kiểm bằng <code>curl -i</code> trên container <code>kong:3.9</code> ở máy mình).</p>

<p>Vì bản mã nguồn mở <code>kong:3.9</code> không có plugin nén riêng, bạn bật nén <code>gzip</code> ở tầng Nginx của Kong qua các biến môi trường trong <code>docker-compose.yml</code> (còn nén <code>brotli</code> qua HTTPS đặt ở CDN như Cloudflare hoặc Nginx có module brotli; đoạn này chưa chạy trên máy soạn — hãy kiểm tra thêm tài liệu cấu hình chỉ thị Nginx của Kong 3.9 trên máy bạn):</p>

<pre><code class="language-yaml"><span class="tok-comment"># Trích trong docker-compose.yml -&gt; services.kong.environment (chưa chạy trên máy soạn)</span>
KONG_DATABASE: &quot;off&quot;
KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
KONG_NGINX_HTTP_GZIP: &quot;on&quot;
KONG_NGINX_HTTP_GZIP_COMP_LEVEL: &quot;5&quot;
KONG_NGINX_HTTP_GZIP_MIN_LENGTH: &quot;1024&quot;
KONG_NGINX_HTTP_GZIP_VARY: &quot;on&quot;
KONG_NGINX_HTTP_GZIP_TYPES: &quot;application/json text/plain application/javascript text/css&quot;</code></pre>

<p>Kiểm thử container Kong trên máy bạn bằng <code>curl</code> (chưa chạy trên máy soạn — luôn đặt khoá mẫu vào biến shell trước khi gọi lệnh):</p>

<pre><code class="language-bash"><span class="tok-comment"># Đặt API key mẫu vào biến trước (không viết thẳng khoá vào header)</span>
KEY_STUDENT=key-student-01

<span class="tok-comment"># 1) Preflight OPTIONS trả 204 mà KHÔNG cần API key (cors 2000 chạy trước key-auth 1250)</span>
curl -i -X OPTIONS &quot;http://127.0.0.1:8000/api/v1/bookings&quot; -H &quot;Origin: https://app.labflow.vn&quot; -H &quot;Access-Control-Request-Method: POST&quot; -H &quot;Access-Control-Request-Headers: Content-Type, apikey&quot;

<span class="tok-comment"># 2) Thiếu API key trả 401 — kiểm tra Access-Control-Allow-Origin VẪN có mặt</span>
curl -i &quot;http://127.0.0.1:8000/api/v1/catalog&quot; -H &quot;Origin: https://app.labflow.vn&quot;

<span class="tok-comment"># 3) Nguồn lạ kèm key hợp lệ KHÔNG nhận được header Access-Control-Allow-Origin</span>
curl -i &quot;http://127.0.0.1:8000/api/v1/catalog&quot; -H &quot;Origin: https://evil.example&quot; -H &quot;apikey: $KEY_STUDENT&quot;

<span class="tok-comment"># 4) Kiểm tra nén gzip + Vary: Accept-Encoding (gọi 6 lần trong 1 phút để thấy 429 vẫn kèm CORS + Retry-After)</span>
curl -i --compressed &quot;http://127.0.0.1:8000/api/v1/catalog&quot; -H &quot;Origin: https://app.labflow.vn&quot; -H &quot;Accept-Encoding: gzip&quot; -H &quot;apikey: $KEY_STUDENT&quot;</code></pre>

<p><strong>Điều bạn SẼ thấy trên máy mình:</strong> Lệnh 1 trả <strong><code>HTTP 204 No Content</code></strong> kèm duy nhất một dòng <code>Access-Control-Allow-Origin: https://app.labflow.vn</code>, <code>Access-Control-Allow-Credentials: true</code> và <code>Access-Control-Max-Age: 600</code> mà không chạm backend hay dính <code>401</code>. Lệnh 2 trả <strong><code>401 Unauthorized</code></strong> từ <code>key-auth</code> nhưng vẫn có <code>Access-Control-Allow-Origin: https://app.labflow.vn</code>. Lệnh 3 trả <code>200 OK</code> nhưng tuyệt đối <strong>không có</strong> header <code>Access-Control-Allow-Origin</code> cho <code>evil.example</code>. Lệnh 4 trả <strong><code>Content-Encoding: gzip</code></strong> cùng <strong><code>Vary: Accept-Encoding</code></strong> khi gói JSON lớn hơn 1.024 byte — và gọi quá 5 lượt/phút sẽ gặp <strong><code>429 Too Many Requests</code></strong> kèm <code>Retry-After</code> và đủ header CORS.</p>

<h3>5. Góc kẻ xấu, sự cố thật và phòng thủ nhiều lớp</h3>
<p>Cả ba cơ chế trong bài này đều là điểm nóng bị kẻ tấn công nhắm vào hoặc dễ biến thành sự cố dây chuyền:</p>
<ul>
  <li><strong>CORS mở lỏng ở cửa chính lan sang toàn bộ service (OWASP API8:2023):</strong> Vì plugin <code>cors</code> gắn toàn cục áp dụng cho <em>mọi</em> route phía sau cổng, chỉ một PR cấu hình sai (phản chiếu mọi Origin hay regex lỏng) là mở toang hàng loạt microservice cho đòn đánh cắp dữ liệu khác nguồn gốc cùng một lúc.</li>
  <li><strong>Đánh cạn CPU qua nén nặng &amp; kênh kề BREACH (OWASP API4:2023):</strong> Bật Brotli nén động mức <code>q=11</code> hoặc nén tràn lan phản hồi lớn giúp một nhóm bot nhỏ cũng đủ làm nghẹt CPU gateway. Trong khi đó, nén phản hồi HTTPS vừa phản chiếu dữ liệu đầu vào của kẻ tấn công vừa chứa bí mật sẽ mở cửa cho đòn tấn công kênh kề BREACH (đo độ dài bản nén để dò từng ký tự bí mật) trên đúng các endpoint đó.</li>
  <li><strong>Tấn công nhỏ giọt giữ kết nối (Slowloris / Slow-POST) ở chặng client → gateway:</strong> Chú ý đúng chặng! Slowloris diễn ra ở chặng <strong>client → gateway</strong> (chứ KHÔNG phải chặng gateway → upstream, nên <code>read_timeout</code>/<code>write_timeout</code> của Kong Service không chặn được đòn này). Kẻ xấu mở hàng trăm kết nối rồi nhỏ giọt từng byte header hoặc body thật chậm để chiếm trọn bảng kết nối/worker mà không chạm ngưỡng số request/phút (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Bài 3.4</a>). Phòng thủ chặng này bằng cách siết <code>client_header_timeout</code> và <code>client_body_timeout</code> của Nginx (trên Kong đặt qua biến môi trường Nginx như <code>KONG_NGINX_PROXY_CLIENT_HEADER_TIMEOUT</code> và <code>KONG_NGINX_PROXY_CLIENT_BODY_TIMEOUT</code>; kiểm tra lại trên bản <code>kong:3.9</code> của bạn) kết hợp giới hạn số kết nối đồng thời theo IP (Nginx <code>limit_conn</code> hoặc CDN/WAF ở biên).</li>
  <li><strong>Lợi dụng chính Bão Retry của nạn nhân để khuếch đại DoS:</strong> Kẻ tấn công không cần băng thông khổng lồ — chỉ cần đánh vào một endpoint nặng làm 1 service con chậm qua ngưỡng timeout, phần còn lại chính vòng lặp retry <code>3 × 3 × 3 = 27×</code> của nạn nhân tự nhân lưu lượng lên gấp mấy chục lần và tự hạ gục CSDL của mình!</li>
</ul>

<div class="callout danger"><p><strong>Kịch bản sự cố dây chuyền rất hay gặp ngoài đời:</strong> Ghép một cấu hình gateway thiếu kiểm duyệt (để quên mặc định <code>read_timeout: 60000</code> của Kong và chồng retry 3 tầng trên các route đọc, đồng thời frontend hoặc proxy tự viết retry mù lệnh <code>POST</code> không có <code>Idempotency-Key</code> sau 5 giây timeout) với một cú khoá bảng PostgreSQL kéo dài 2 giây. Route đọc tự nhân tải lên tối đa 27×, còn lệnh <code>POST</code> xác sống vẫn tiếp tục ghi phía sau trong khi client gửi lượt mới — chỉ trong vài giây, máy chủ VPS 6 GB RAM (như cấu hình của <code>cuongthai.com</code>) chạm trần CPU, trả liên hoàn <code>502</code>/<code>503</code>/<code>504</code>, kèm theo hàng loạt dòng đơn đặt phòng bị ghi trùng trong CSDL!</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Một chủ sở hữu CORS, allowlist chặt, đủ header trên lỗi</div><div class="lz-nsub">Giữ CORS duy nhất ở gateway với danh sách <code>origins</code> chính xác, <code>preflight_continue: false</code>, tắt CORS ở backend và gắn đủ CORS trên lỗi <code>401</code>/<code>429</code>/<code>504</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nén có kỷ luật: <code>min_length</code> + allowlist MIME + <code>Vary</code></div><div class="lz-nsub">Dùng <code>gzip</code> (mức 4–6 trên Kong/Nginx) hoặc <code>brotli</code> động (q=4–5 ở CDN biên như Cloudflare hoặc Nginx có module brotli; Kong 3.9 OSS chỉ hỗ trợ gzip), bỏ qua gói &lt; 1 KB, bỏ qua ảnh/video và <code>text/event-stream</code>, luôn kèm <code>Vary: Accept-Encoding</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Giảm dần timeout từng chặng dưới trần cứng CDN</div><div class="lz-nsub">Giữ <code>Client &ge; Gateway &gt; Service &gt; DB</code> với <code>connect_timeout</code> (1–2 s) và <code>read_timeout</code> tường minh theo route (không để mặc định 60 s); đẩy tác vụ lâu gần trần cứng CDN (~100–125 s) sang stream hoặc hàng đợi nền.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ retry một tầng, có Retry Budget và <code>retries: 0</code> cho lệnh ghi</div><div class="lz-nsub">Không chồng retry ở Client + Gateway + Service; siết Retry Budget 10–20%, bắt buộc <code>Idempotency-Key</code> nếu client retry lệnh ghi, và đặt <code>retries: 0</code> trên service <code>POST</code>/<code>PATCH</code> của Kong.</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cấu hình gateway nằm trong Git, có checklist review PR và công cụ kiểm chặn tự động:</strong> Đổi cấu hình tập trung là con dao hai lưỡi — hãy nhớ bài học từ sự cố <strong>Meta 04/10/2021</strong> (<a href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">Meta Engineering</a>), khi một lệnh trong bảo trì định kỳ cắt kết nối mạng xương sống, công cụ kiểm có lỗi nên không chặn, và DNS tự rút quảng bá BGP. Vì vậy mọi thay đổi tập trung trong <code>kong.yml</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>) đều phải đi qua CẢ người review PR lẫn công cụ kiểm tự động chặn ngay các service thiếu <code>connect_timeout</code>/<code>read_timeout</code> tường minh, route ghi để <code>retries &gt; 0</code>, hay khối <code>cors</code> đặt <code>origins: [&quot;*&quot;]</code> kèm <code>credentials: true</code>.</li>
  <li><strong>Chạy smoke-test tự động trên staging trước khi đẩy production:</strong> Pipeline CI tự gửi gói <code>OPTIONS</code> không kèm API key (bắt buộc trả <code>204</code>), thử <code>Origin</code> lạ (bắt buộc không có <code>ACAO</code>), kiểm đếm chỉ có ĐÚNG 1 dòng <code>ACAO</code> (không bị trùng từ Express/Spring), kiểm tra <code>Content-Encoding: gzip</code> + <code>Vary: Accept-Encoding</code> trên JSON lớn và test upstream chậm trả đúng <code>504</code>.</li>
  <li><strong>Khoá Admin API khỏi Internet và tách riêng API key cho từng khách hàng:</strong> Cổng Admin API (<code>:8001</code>) chỉ mở trong mạng nội bộ; mỗi đối tác dùng một khoá riêng thu hồi được giúp khoanh vùng ngay khi có client gửi bão retry bất thường.</li>
  <li><strong>Theo dõi riêng p95, tỉ lệ <code>502</code> vs. <code>504</code> và tỉ lệ retry trên từng route:</strong> Tách biểu đồ <code>502</code> (upstream chết) và <code>504</code> (upstream chậm) giúp đội vận hành khoanh vùng nguyên nhân nhanh gấp đôi, còn chỉ số retry báo động sớm ngay khi có nguy cơ bão retry.</li>
  <li><strong>Phát hành canary có tiêu chí quay lui viết sẵn:</strong> Khi siết <code>read_timeout</code> (ví dụ hạ từ 30 s xuống 3 s) hoặc đổi mức nén, đội luôn thử trên staging/canary trước — nếu tỉ lệ <code>504</code> hoặc CPU gateway vượt ngưỡng viết sẵn thì revert commit Git lập tức.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Nhóm mình thêm chỉ thị <code>add_header</code> CORS ở Nginx (hoặc tự viết gateway Node) trước service Spring Boot thì tự dưng Chrome báo lỗi đỏ CORS, dù cả hai tầng đều cho phép <code>https://app.labflow.vn</code>. Vì sao và sửa thế nào? Nếu đổi sang plugin <code>cors</code> của Kong thì sao?&quot;</strong><br>
    <em>Trả lời mẫu:</em> <code>add_header</code> của Nginx (hoặc proxy tự viết) nối thêm <code>Access-Control-Allow-Origin</code> chồng lên header do <code>@CrossOrigin</code> của Spring Boot gửi ra, tạo thành hai giá trị nối dấu phẩy (<code>https://app.labflow.vn, https://app.labflow.vn</code>) mà chuẩn trình duyệt cấm tuyệt đối. Ngoài ra cần kiểm xem chốt auth có chặn nhầm gói Preflight <code>OPTIONS</code> (vốn không có token/cookie) bằng <code>401</code> hay không. Còn plugin <code>cors</code> của Kong thường ghi đè qua <code>set_header</code> chứ không nối (vẫn nên kiểm bằng <code>curl -i</code> trên đúng bản Kong đang dùng), nhưng nguyên tắc chuẩn LUÔN là gom CORS về ĐÚNG một chỗ là API Gateway, tắt sạch <code>@CrossOrigin</code>/<code>cors()</code> ở upstream để tránh rò header lạc và lệch cấu hình, đồng thời ngắn mạch <code>OPTIONS</code> trước bước xác thực.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Tại sao khi user gọi quá rate limit <code>429</code> mà frontend lại báo lỗi CORS thay vì hiện thông báo đợi 10 giây?&quot; — Vì gateway tự trả mã <code>429</code> mà quên gắn <code>Access-Control-Allow-Origin</code> và <code>Access-Control-Expose-Headers: Retry-After</code>, nên trình duyệt che luôn mã <code>429</code> thành lỗi CORS.<br>
    <em>Lỗi hay gặp:</em> Đề xuất sửa bằng cách đặt <code>origins: [&quot;*&quot;]</code> — vừa vi phạm khi có <code>credentials: true</code>, vừa không hề xoá được header trùng từ upstream.</li>
  <li><strong>[1–2 năm Backend] &quot;Có nên bật nén <code>gzip</code>/<code>brotli</code> cho mọi route API ở tầng gateway không? Những tham số nào quan trọng nhất?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Không. Chỉ nén các kiểu văn bản/JSON (MIME allowlist) có kích thước vượt ngưỡng tối thiểu (<code>min_length</code> khoảng 1 KB — gói nhỏ như 25 byte ép nén gzip sẽ phình thành 45 byte, như Demo 2 đã đo), dùng <code>gzip</code> mức 4–6 trên Kong/Nginx hoặc <code>brotli</code> động mức 4–5 ở CDN biên / Nginx có module brotli (tuyệt đối không bật q=11 cho API động vì đốt CPU gấp ~78 lần chỉ đổi thêm vài chục byte), luôn trả <code>Vary: Accept-Encoding</code>, và loại trừ tệp đã nén (<code>image/png</code>, <code>video/mp4</code>) cùng luồng <code>text/event-stream</code> để không làm tắc stream.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao nhiều hệ thống để Cloudflare CDN nén <code>brotli</code> ở biên thay vì nén ngay trên Kong ở VPS?&quot; — Kong 3.9 OSS chỉ có gzip qua Nginx (không có module brotli), đồng thời CDN gánh phần CPU nén cho VPS gốc và đẩy gói siêu nhỏ tới sát người dùng cuối.<br>
    <em>Lỗi hay gặp:</em> Nghĩ mức nén càng cao càng tốt cho mọi trường hợp, quên mất bài toán bão hoà CPU trên gateway.</li>
  <li><strong>[2–3 năm / Senior] &quot;Phân biệt <code>502</code>, <code>503</code>, <code>504</code> và mã <code>524</code> của Cloudflare; và giải thích vì sao để mặc định <code>read_timeout: 60s</code> của Kong là nguy hiểm khi app di động chỉ chờ 5 giây?&quot;</strong><br>
    <em>Trả lời mẫu:</em> <code>502 Bad Gateway</code> là upstream chết/từ chối kết nối hoặc trả HTTP hỏng; <code>503 Service Unavailable</code> là Kong báo &quot;no healthy upstream&quot; (không còn máy đích nào khoẻ); <code>504 Gateway Timeout</code> là nối được nhưng upstream không trả kịp trước <code>read_timeout</code> của gateway; <code>524</code> là trần cứng biên của Cloudflare (~100–125 s trên <code>cuongthai.com</code>). Khi timeout Client (5 s) nhỏ hơn Gateway (60 s), ta đã đảo ngược quy tắc giảm dần (<code>Client &ge; Gateway &gt; Service &gt; DB</code>): app bỏ đi và gửi lại ở giây thứ 5, nhưng gateway và CSDL vẫn tiếp tục cày yêu cầu xác sống suốt 55 giây thừa.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu có tác vụ xuất báo cáo/AI thật sự tốn 150 giây thì xử lý thế nào?&quot; — Không tăng timeout vượt trần CDN; hãy trả ngay <code>202 Accepted</code> rồi đẩy sang hàng đợi nền (background job) kèm polling/webhook, hoặc đẩy tiến độ dần qua SSE stream.<br>
    <em>Lỗi hay gặp:</em> Gộp chung <code>502</code>, <code>503</code> và <code>504</code> thành &quot;server sập&quot; rồi chữa cháy bằng cách tăng mọi timeout lên 300 giây.</li>
  <li><strong>[3+ năm / System Design] &quot;Một cú chậm CSDL chỉ 2 giây bỗng gây sập toàn bộ cụm microservice suốt 20 phút. Cơ chế retry ở API Gateway có thể đã góp phần gây ra chuyện đó thế nào, và cách phòng?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Do bão retry nhân tầng (retry amplification): nếu Client, Gateway và service nội bộ mỗi nơi thử 3 lần thì tổng lưu lượng đập vào CSDL đang chậm bị nhân lên tối đa <code>3 × 3 × 3 = 27×</code>, đẩy CSDL vào trạng thái sập tự duy trì (metastable failure — hàng đợi retry tiếp tục sinh timeout mới dù cú khoá ban đầu đã hết). Chưa kể proxy tự viết hoặc client retry lệnh <code>POST</code> sau <code>read_timeout</code> mà thiếu <code>Idempotency-Key</code> còn sinh đơn trùng. Cách phòng: giữ timeout giảm dần (<code>Client &ge; Gateway &gt; Service &gt; DB</code>), chỉ retry ở ĐÚNG một tầng (có backoff + jitter), chặn trần bằng Retry Budget (10–20%, vd 10 request ⇒ tối đa +2 retry), đặt <code>retries: 0</code> cho route ghi trên Kong để an toàn, và kết hợp passive health check / circuit breaker (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Bài 6.3</a>).<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu đã có exponential backoff rồi thì sao vẫn bị bão retry khi chồng 3 tầng?&quot; — Backoff chỉ giãn thời gian ở từng tầng, nhưng việc 3 tầng cùng thử lại vẫn nhân tổng số request lên tối đa 27 lần; phải bỏ retry lồng nhau và giới hạn bằng Retry Budget.<br>
    <em>Lỗi hay gặp:</em> Nghĩ rằng &quot;càng retry nhiều tầng thì hệ thống càng bền&quot; mà quên tính hệ số nhân tải và tính idempotent.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy thật cả ba demo cục bộ trên máy bạn:</strong> mở terminal chạy lần lượt <code>node chay/api-gateway-4-3-cors-nen/01-cors-mot-cho-va-bay-trung-header.mjs</code>, <code>02-nen-gzip-brotli-va-nguong-min-length.mjs</code> và <code>03-timeout-tung-chang-va-bao-retry.mjs</code>; đọc kỹ từng mã trạng thái, header, số byte và hệ số nhân tải.</li>
    <li><strong>Vá lỗi cho <code>buggyGateway</code> ở Demo 1:</strong> mở <code>chay/api-gateway-4-3-cors-nen/01-cors-mot-cho-va-bay-trung-header.mjs</code>, đưa nhánh xử lý <code>OPTIONS</code> lên TRƯỚC đoạn kiểm tra <code>VALID_KEYS</code> trong <code>buggyGateway</code>, và gán đè (thay vì nối mảng) cho <code>outHeaders[&#39;access-control-allow-origin&#39;]</code>. Chạy lại để kiểm chứng <code>Ca 1</code> ra <code>204</code> và <code>Ca 2</code> chỉ còn đúng một giá trị <code>https://app.labflow.vn</code>.</li>
    <li><strong>Thử nghiệm mức nén <code>brQuality = 6</code> ở Demo 2:</strong> mở <code>chay/api-gateway-4-3-cors-nen/02-nen-gzip-brotli-va-nguong-min-length.mjs</code>, thêm một lượt đo với <code>x-br-quality: &#39;6&#39;</code> bên cạnh mức <code>4</code> và <code>11</code>, rồi so sánh số byte tiết kiệm được với thời gian CPU trên chính máy của bạn.</li>
    <li><strong>Điều chỉnh Retry Budget ở Demo 3:</strong> trong <code>chay/api-gateway-4-3-cors-nen/03-timeout-tung-chang-va-bao-retry.mjs</code>, đổi ngưỡng Retry Budget ở Pha 4 từ <code>0.2</code> (20%) xuống <code>0.1</code> (10%) và tăng <code>USER_CLICKS</code> lên <code>20</code>; chạy lại để thấy <code>stats.inventoryHits</code> bị chặn cứng ở mức <code>22</code> thay vì bùng nổ lên <code>540</code> (<code>20 × 27</code>).</li>
  </ol>
  <p><strong>Đạt khi:</strong> tệp <code>01-cors-mot-cho-va-bay-trung-header.mjs</code> sau khi vá trả <code>204</code> cho <code>Ca 1</code> và chỉ 1 giá trị <code>ACAO</code> cho <code>Ca 2</code>, Demo 2 in đủ bảng so sánh <code>q=4</code> / <code>q=6</code> / <code>q=11</code> trên máy bạn, và Demo 3 chứng minh Retry Budget 10% khống chế 20 cú bấm lỗi xuống tối đa 22 lượt chạm upstream.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Centralized CORS (CORS tập trung một chỗ)</span><span class="v">Quản lý danh sách trắng <code>Origin</code> và gói thăm dò <code>OPTIONS</code> duy nhất tại API Gateway, đồng thời tắt CORS trong các service nội bộ.</span></div>
  <div class="kv"><span class="k">Double CORS Header (trùng header CORS)</span><span class="v">Lỗi <code>add_header</code> của Nginx hoặc proxy tự viết nối thêm <code>Access-Control-Allow-Origin</code> chồng lên CORS của upstream, làm trình duyệt chặn do xuất hiện hai giá trị nối dấu phẩy.</span></div>
  <div class="kv"><span class="k"><code>preflight_continue</code> (chuyển tiếp Preflight)</span><span class="v">Tuỳ chọn của plugin <code>cors</code> trên Kong; giữ <code>false</code> để Kong tự trả <code>204</code> cho <code>OPTIONS</code> ngay tại cổng trước bước xác thực (ưu tiên 2000 &gt; 1250).</span></div>
  <div class="kv"><span class="k"><code>gzip</code> / <code>brotli</code> (nén phản hồi HTTP)</span><span class="v">Hai thuật toán nén dữ liệu; dùng <code>gzip</code> (mức 4–6 trên Kong/Nginx) hoặc <code>br</code> động (q=4–5 ở CDN hoặc Nginx có module brotli) cho gói &ge; 1 KB, bỏ qua ảnh và luồng SSE.</span></div>
  <div class="kv"><span class="k">Hop-by-hop Timeout Budget (timeout từng chặng giảm dần)</span><span class="v">Nguyên tắc xếp hạn chờ giảm dần cho các tầng tự chỉnh: <code>Client &ge; Gateway &gt; Service &gt; DB</code>, còn trần cứng CDN (~100–125 s) phải nằm trên tất cả để tránh việc xác sống (zombie work).</span></div>
  <div class="kv"><span class="k"><code>502</code> / <code>503</code> / <code>504</code> / <code>524</code></span><span class="v"><code>502</code> = upstream chết/hỏng HTTP; <code>503</code> = Kong báo không còn upstream khoẻ; <code>504</code> = quá <code>read_timeout</code> ở gateway; <code>524</code> = trần cứng Cloudflare (~100–125 s).</span></div>
  <div class="kv"><span class="k">Retry Storm &amp; Retry Budget (bão retry &amp; ngân sách thử lại)</span><span class="v">Sự cố tải nhân lên tối đa 3×3×3 = 27× khi nhiều tầng cùng retry, dễ gây trạng thái sập tự duy trì (metastable failure); chặn bằng retry một tầng với trần <code>floor(request × 0,1–0,2)</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Gom CORS về ĐÚNG MỘT chỗ là API Gateway:</strong> tắt CORS ở Express/Spring nội bộ để tránh lệch cấu hình và trùng header <code>ACAO</code> (nhất là với <code>add_header</code> của Nginx hoặc proxy tự viết), ngắn mạch <code>OPTIONS</code> trước bước xác thực (<code>preflight_continue: false</code>), và giữ đủ header CORS ngay cả trên lỗi <code>401</code>/<code>429</code>/<code>504</code> do cổng sinh ra (Demo 1).</li>
  <li><strong>Nén có chọn lọc, không nén mù quáng:</strong> chuyển việc nén JSON khỏi backend lên gateway/CDN với ngưỡng <code>min_length</code> (~1 KB), đúng MIME chữ, luôn trả <code>Vary: Accept-Encoding</code>, bỏ qua ảnh/video và <code>text/event-stream</code>; tuyệt đối tránh Brotli q=11 nén động (Demo 2: 32,01 ms so với 0,41 ms của gzip!).</li>
  <li><strong>Nắm rõ ranh giới bản Kong 3.9 OSS:</strong> <code>cors</code> (ưu tiên 2000), <code>key-auth</code> (1250) và <code>rate-limiting</code> (910) đều có sẵn trong bản mã nguồn mở, còn nén <code>gzip</code> động bật qua chỉ thị Nginx của Kong (trong khi <code>brotli</code> chạy ở CDN như Cloudflare hoặc Nginx có module brotli).</li>
  <li><strong>Giữ timeout giảm dần từ ngoài vào trong dưới trần CDN:</strong> giữ đúng <code>Client &ge; Gateway &gt; Service &gt; DB</code>, khai báo tường minh <code>connect_timeout</code> và <code>read_timeout</code> theo từng route (không giữ mặc định 60 s của Kong; tự kiểm qua Admin API), giữ mọi request đồng bộ dưới trần cứng CDN (~100–125 s) và đẩy tác vụ AI/báo cáo chạy lâu sang stream hoặc <a href="/courses/background-jobs">Background Jobs</a> trước khi Cloudflare cắt bằng <code>524</code>.</li>
  <li><strong>Chặn đứng Bão Retry và lỗi tạo đơn trùng:</strong> không chồng retry qua nhiều tầng (Demo 3: 10 cú bấm → cận trên 270 hit tổng cộng!), khống chế bằng Retry Budget (<code>10 request ⇒ tối đa +2 retry</code> ở mức 20%), đặt <code>retries: 0</code> trên Kong cho mọi service ghi <code>POST</code>/<code>PATCH</code> để an toàn, và không để proxy tự viết hay client retry lệnh ghi thiếu <code>Idempotency-Key</code>.</li>
  <li><strong>Bài tiếp theo:</strong> sau khi từng route đã gọn gàng, nhanh và an toàn, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Bài 4.4</a> hướng dẫn cách gộp dữ liệu từ nhiều service cho màn hình web/mobile bằng mẫu Backend-for-Frontend (BFF).</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tra cứu cấu hình plugin cors, các mốc timeout của service (connect_timeout, read_timeout, write_timeout) và tham số retries trên Kong 3.x.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu cấu hình Kong Gateway</span><span class="lc-sub">Hướng dẫn chính thức về biến môi trường KONG_ và cách truyền chỉ thị Nginx (như KONG_NGINX_HTTP_GZIP) cho Kong 3.x.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP (CORS, Nén và Mã trạng thái)</span><span class="lc-sub">Tài liệu chuẩn về cơ chế CORS Preflight, Accept-Encoding / Content-Encoding / Vary và ý nghĩa mã lỗi 502/504.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Gồm API4:2023 (Unrestricted Resource Consumption — cạn kiệt CPU/timeout) và API8:2023 (Security Misconfiguration, trong đó có cấu hình CORS quá rộng).</span></span>
</a>
</div>
`,
    },
    {
      title: "4.4 — Aggregation and the Backend-for-Frontend pattern|||4.4 — Gộp request và mẫu Backend-for-Frontend (BFF)",
      slug: "api-gateway-4-4-bff-gop",
      type: "LESSON",
      isFreePreview: true,
      description: "Gộp lời gọi tới nhiều microservice song song kèm suy giảm có kiểm soát, thiết kế Backend-for-Frontend (BFF) riêng cho web và mobile sau Kong, và nắm rõ mặt mạnh cùng rủi ro bảo mật của GraphQL gateway.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.4 · Transforming and Caching at the Gateway</span>
<h2>Request aggregation, Backend-for-Frontend (BFF), and GraphQL gateways — one round-trip without turning Kong into a monolith</h2>
<p class="lead">Once a backend splits into microservices, a single screen — like a student opening Room Detail <code>LAB-AI-01</code> on LabFlow — suddenly needs data from five separate services: rooms, bookings, equipment, IoT sensors, and notifications. Making a mobile phone over 4G fire five separate HTTP requests wastes battery, adds round-trip latency, and dumps huge internal JSON payloads onto a tiny screen. This lesson teaches you how to <strong>aggregate calls in parallel with partial degradation</strong>, how to pair <strong>Kong at the edge with dedicated Web and Mobile BFFs</strong> (Backend-for-Frontend) without turning your gateway into a giant monolith, and when a <strong>GraphQL gateway</strong> fits — along with its three real production traps (lost HTTP caching, downstream N+1 fan-out, and alias/depth DoS attacks).</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-7-4-khac">API Design 7.5 (GraphQL and gRPC: when REST is not the answer)</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-4-suy-giam">API Design 8.6 (Intentional graceful degradation)</a>, and <a href="/courses/api-design/learn?lessonSlug=api-4-4-app-di-dong">API Design 4.4 (Mobile and desktop clients that refuse to update)</a>: you already know GraphQL query syntax vs. REST/gRPC, how APIs declare degraded states in contracts, and why mobile builds stay alive for months. This lesson does NOT repeat GraphQL SDL basics or REST fundamentals — instead, it focuses purely on the <strong>gateway &amp; edge aggregation architecture</strong>: fan-out aggregation with <code>Promise.allSettled</code> and per-service timeouts, cleanly dividing work between Kong and Web/Mobile BFFs, and protecting a GraphQL gateway sitting behind Kong.</p></div>

<h3>1. One screen calling five services — the chatty client problem and resilient aggregation</h3>
<p>Return to our multi-company office building analogy. The API Gateway (Kong) is the <strong>lobby reception desk</strong>. Upstairs sit five separate departments: Floor 4 is <code>rooms-service</code> (Node.js/Express), Floor 5 is <code>booking-service</code> (Spring Boot), Floor 6 is <code>equipment-service</code> (Node.js), Floor 7 is <code>iot-service</code> (live temperature &amp; occupancy sensors), and Floor 8 is <code>notification-service</code> (maintenance alerts).</p>
<p>Suppose a student walks into the lobby wanting a single summary card for room <code>LAB-AI-01</code>. Without an aggregation layer, the student has to walk out to the street, come back through security, take the elevator to Floor 4, come back down, take the elevator to Floor 5, then Floor 6, Floor 7, and Floor 8 — <strong>five separate trips</strong> over a shaky 4G mobile connection! In software terms, this is the <strong>chatty client</strong> anti-pattern:</p>
<ul>
  <li><strong>Latency multiplies over mobile networks:</strong> Each extra round-trip on 4G adds dozens to hundreds of milliseconds of radio wake-up and TLS/TCP overhead, especially when requests depend on earlier responses (sequential waterfalls).</li>
  <li><strong>Client code couples directly to internal topology:</strong> Your React Native app and Next.js web app now both hardcode five service URLs, five error formats, and five join rules. When the backend team splits <code>equipment-service</code> into two services, both web and mobile apps break.</li>
  <li><strong>Data leakage &amp; wasted bandwidth:</strong> Each internal microservice returns its full domain object (audit history, hourly maintenance cost, internal warehouse bins) because it does not know which client is asking.</li>
</ul>

<h4>How server-side aggregation solves it — and why naive <code>Promise.all</code> is a trap</h4>
<p>Moving those five calls into a server-side aggregator right behind the lobby changes the picture immediately. Inside your Docker network or cluster LAN, network latency between services is far lower than a mobile 4G round-trip. Instead of five trips from the phone, the phone makes <strong>one single HTTP call</strong>, and the aggregator fans out to all five services <strong>in parallel</strong> over the fast internal network:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">1 Client Call</span><span class="lz-d">Mobile app sends <strong>one</strong> request: <code>GET /mobile-bff/labs/LAB-AI-01/summary</code> through Kong.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Edge Checks (Kong)</span><span class="lz-d">Kong validates JWT/API key (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a>), applies rate limit (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>), strips spoofed headers, and routes to the BFF/aggregator.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Parallel Fan-out</span><span class="lz-d">Aggregator calls all 5 internal services simultaneously using <code>Promise.allSettled</code> with individual <code>AbortSignal.timeout()</code> budgets.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Classify &amp; Shape</span><span class="lz-d"><strong>Critical</strong> services (room, bookings, equipment) must succeed; <strong>optional</strong> services (IoT, notifications) degrade gracefully to <code>null</code> if slow or failing.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">1 Compact Reply</span><span class="lz-d">Returns <code>200 OK</code> + <code>X-Partial-Degradation: true</code> (when degraded) in a single trimmed JSON payload (~45 ms healthy vs. 170 ms sequential in Demo 1).</span></div>
</div>

<p>Notice the subtle trap that trips up almost every junior developer on their first aggregation endpoint: <strong>sequential <code>await</code> vs. <code>Promise.all</code> vs. <code>Promise.allSettled</code></strong>.</p>
<ul>
  <li><strong>Sequential <code>await</code></strong> sums every upstream latency: <code>25 + 35 + 30 + 40 + 20 = 150 ms+</code> (Demo 1 measured <strong>170 ms</strong>).</li>
  <li><strong><code>Promise.all</code> (all-or-nothing)</strong> drops healthy latency to the slowest service (~45 ms), <em>but</em> lowers overall availability! If each of 5 services is 99% reliable independently, the probability all 5 succeed simultaneously drops to roughly <code>0.99^5 ≈ 95.1%</code> (back-of-the-envelope assuming independent failures — try calculating <code>0.99^10</code> yourself!). Worse, it breaks down in two distinct ways: (1) when an optional widget like <code>notification-service</code> throws <code>500</code>, <code>Promise.all</code> rejects immediately (fail-fast in 24 ms in Demo 1), throws away the healthy data from the 3 core services, and hands the student a blank <strong><code>502 Bad Gateway</code></strong> screen; (2) when an optional service like <code>iot-service</code> stalls (900 ms or indefinitely) without a per-call timeout, <code>Promise.all</code> does NOT fail fast — it holds the entire screen hostage waiting 900 ms or hanging until the gateway times out. Both problems stem from lacking <code>Promise.allSettled</code> and per-branch timeouts.</li>
  <li><strong><code>Promise.allSettled</code> + per-service timeouts + Critical vs. Optional rules</strong> keeps the screen alive: if <code>iot-service</code> times out at 180 ms and <code>notification-service</code> crashes with 500, Demo 1 still returns <strong><code>200 OK</code> in 182 ms</strong> with room, bookings, and equipment intact plus <code>degradedServices</code> clearly listing what is missing. Only when a <em>critical</em> dependency (like <code>rooms-service</code>) dies does the aggregator return <code>503 Service Unavailable</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — stuffing 5-service fan-out orchestration directly into Kong plugins, or aggregating with <code>Promise.all</code> without timeouts.</strong> Open-source <strong><code>kong:3.9</code></strong> is designed to proxy 1 incoming request to 1 upstream service with ultra-low overhead — it does NOT ship a declarative multi-service JSON aggregator plugin. Trying to cram five HTTP fan-out calls, timeout fallbacks, and JSON merging into raw Lua scripts inside Kong&#39;s <code>pre-function</code>/<code>post-function</code> turns your front door into a fragile, untestable &quot;Smart Gateway&quot; (remember <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">Lesson 4.1</a>). Put fan-out aggregation in a real Node.js/TypeScript or Spring Boot service behind Kong, and ALWAYS separate critical vs. optional sub-calls using <code>Promise.allSettled</code> and tight per-call timeouts (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Lesson 4.3</a>).</p></div>

<h3>2. Backend-for-Frontend (BFF): Web vs. Mobile — why one generic API hurts everyone</h3>
<p>Once teams build a single aggregator service, a second problem hits six months later. Suppose LabFlow now has two very different clients calling that aggregator:</p>
<ul>
  <li><strong>Web Admin Dashboard (Next.js / React on desktop Wi-Fi):</strong> Lab staff want a wide 12-row booking table, full student IDs and purposes, equipment firmware versions, HTML room descriptions, 4K hero photos, and (for admins) hourly maintenance costs — authenticated via HttpOnly cookies or admin JWTs.</li>
  <li><strong>Student Mobile App (React Native / iOS / Android on 4G):</strong> Students walking to class only want a compact card: room name, status badge, a tiny 320px WebP thumbnail, the next 3 time slots, and an available kit count — authenticated via Bearer JWT, and remember from <a href="/courses/api-design/learn?lessonSlug=api-4-4-app-di-dong">API Design 4.4</a> that old mobile builds stay on phones for months!</li>
</ul>
<p>If both clients share one &quot;generic&quot; endpoint (<code>GET /api/v1/labs/LAB-AI-01/full</code>), you get the worst of both worlds: Mobile downloads <strong>6,503 bytes</strong> (including huge audit histories, 12 booking rows, and even accidental internal fields!) only to throw away 95% of it, while every time the Web team renames a column for a dashboard redesign, they risk breaking students&#39; older mobile apps.</p>

<h4>Enter the BFF pattern (Sam Newman, <em>Building Microservices</em>)</h4>
<p>The <strong>Backend-for-Frontend (BFF)</strong> pattern — named and popularized by Sam Newman in <em>Building Microservices</em> and famously adopted by SoundCloud when scaling across web and mobile apps — gives <strong>each distinct user experience its own dedicated, lightweight backend adapter</strong>. Think of our office building again: instead of one overloaded lobby receptionist trying to prepare both a 20-page desktop binder and a pocket card, you put a <strong>Web Concierge (<code>web-bff</code>)</strong> and a <strong>Mobile Concierge (<code>mobile-bff</code>)</strong> right behind Kong:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Clients (Web / Mobile / Partner)</span><span class="lz-v">Next.js Web Admin calls <code>/web-bff/*</code>; Mobile App calls <code>/mobile-bff/*</code>; External Partners call <code>/public/v1/*</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Edge API Gateway (Kong 3.9 OSS)</span><span class="lz-v"><strong>Single front door</strong> for cross-cutting concerns: TLS termination, JWT/API key verification, global &amp; per-consumer rate limiting, CORS, request size limits, stripping spoofed <code>X-Consumer-*</code> headers, and routing to each BFF.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Dedicated BFF Layer (Node.js / Spring)</span><span class="lz-v"><strong><code>web-bff</code></strong> (owned by web team: desktop tables, admin views, cookie-to-JWT exchange) and <strong><code>mobile-bff</code></strong> (owned by mobile team: 339 B pocket JSON, <code>-94.8%</code> smaller in Demo 2; can also preserve backwards-compatible fields for older app builds, as you will build in Practice step 3).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Core Microservices (Domain Layer)</span><span class="lz-v"><code>rooms-service</code> (Node.js), <code>booking-service</code> (Spring Boot), <code>equipment-service</code>, <code>iot-service</code>, <code>notification-service</code>. Hold the <strong>real business rules &amp; databases</strong>; know nothing about web vs. mobile UI layouts!</span></div>
</div>

<h4>Comparing Web BFF vs. Mobile BFF side by side</h4>
<table>
  <thead>
    <tr><th>Dimension</th><th>Web BFF (<code>web-bff</code>)</th><th>Mobile BFF (<code>mobile-bff</code>)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Primary goal</strong></td><td>Rich tables, multi-panel dashboards, pagination, sorting, desktop UX.</td><td>Minimal round-trips, tiny JSON payloads over 4G, low battery/CPU parsing.</td></tr>
    <tr><td><strong>Payload size (Demo 2)</strong></td><td><code>3,442 B</code> (full 12 booking rows, equipment table, admin cost fields if role=admin).</td><td><code>339 B</code> (<strong>&minus;94.8%</strong> vs. calling 3 core services directly; only 3 next slots + thumbnail).</td></tr>
    <tr><td><strong>Auth style</strong></td><td>Often bridges browser <code>HttpOnly</code> session cookies ↔ internal JWT (keeping tokens out of browser JS).</td><td>Usually Bearer JWT + refresh token flow; relies on Kong to verify signature and forward trusted identity.</td></tr>
    <tr><td><strong>Release cadence</strong></td><td>Deploys simultaneously with the web frontend (changes ship in minutes).</td><td>Must stay backwards-compatible with multiple older iOS/Android app versions still active on user devices.</td></tr>
    <tr><td><strong>Who owns it?</strong></td><td>The Web team (often written in TypeScript/Node.js or Next.js Server layer).</td><td>The Mobile team (can be Node.js/TypeScript or Kotlin/Spring, deployed independently of web).</td></tr>
  </tbody>
</table>

<h4>Trusted identity and safe edge caching in front of a BFF</h4>
<p>Saying &quot;the BFF trusts identity headers from Kong&quot; is dangerous unless you enforce two concrete rules. First, <strong>where does the trusted identity come from?</strong> A BFF must NEVER read a raw client-supplied header like <code>X-Consumer-Role</code>. Either (a) Kong verifies the credential (<code>key-auth</code>/<code>jwt</code> + <code>acl</code>), strips any spoofed headers, and explicitly overwrites them before forwarding over a <strong>private network</strong> unreachable from the Internet (note that Kong&#39;s <code>key-auth</code> injects <code>X-Consumer-Username</code>/<code>X-Consumer-ID</code> and <code>acl</code> injects <code>X-Consumer-Groups</code>, not <code>X-Consumer-Role</code> — you must configure <code>request-transformer</code> or read <code>X-Consumer-Groups</code>), OR (b) Kong verifies the JWT signature at the edge and forwards the signed token so the BFF reads claims directly from the verified JWT.</p>
<p>Second, <strong>watch out for cache leaks when putting <code>proxy-cache</code> in front of a BFF!</strong> If a BFF varies its JSON by role or app version (for example, returning <code>internalCostPerHourVnd</code> to admins but hiding it from students), a shared cache entry could accidentally hand an admin&#39;s cached JSON to a student. In Kong&#39;s <code>proxy-cache</code>, the cache key includes the authenticated <strong>consumer</strong> by default when <code>key-auth</code> or <code>jwt</code> runs on the route — so separate consumers (each bound to its route and ACL group) do not share cache entries. Do <strong>not</strong> add an upstream-injected header such as <code>X-Consumer-Role</code> to <code>vary_headers</code>: <code>proxy-cache</code> reads <code>vary_headers</code> from the incoming client request headers (before <code>request-transformer</code> rewrites upstream headers), so varying on <code>X-Consumer-Role</code> would key the cache on untrusted client-supplied values rather than the real role! Instead, use <code>vary_headers</code> only for legitimate client-supplied presentation headers like <code>X-App-Version</code> (for instance on a public route without <code>key-auth</code>, or when one shared consumer serves multiple mobile app versions). For truly private per-user or multi-role screens served under one shared consumer, do <strong>not</strong> attach <code>proxy-cache</code> to that route (or explicitly set <code>cache_control: true</code>, because Kong&#39;s <code>proxy-cache</code> defaults to <code>cache_control: false</code> and otherwise ignores upstream <code>Cache-Control</code> headers). Also send <code>Cache-Control: private, no-store</code> so CDNs and browsers do not cache the response either, and cache only shared fragments in Redis inside the BFF:</p>

<pre><code class="language-yaml"><span class="tok-comment"># Snippet: Kong 3.9 OSS proxy-cache keying on consumer (default) + X-App-Version (not run on authoring machine)</span>
- name: proxy-cache
  config:
    request_method: [&quot;GET&quot;]
    response_code: [200]
    content_type: [&quot;application/json&quot;]
    vary_headers: [&quot;X-App-Version&quot;]
    cache_ttl: 15
    strategy: memory</code></pre>

<h4>What goes in Kong vs. what goes in a BFF vs. what stays in Core Services?</h4>
<p>This boundary is one of the highest-signal architectural decisions you will ever explain in a job interview:</p>
<ul>
  <li><strong>Edge API Gateway (Kong):</strong> Infrastructure cross-cutting concerns shared by <em>every</em> channel — TLS, routing by path/host, API key/JWT verification, centralized CORS (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Lesson 4.3</a>), rate limiting with Redis (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>), request size limits (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Lesson 3.4</a>), and access logs/metrics (Chapter 5).</li>
  <li><strong>BFF (<code>web-bff</code> / <code>mobile-bff</code>):</strong> Presentation-layer orchestration ONLY — calling 2–5 services in parallel, handling optional fallbacks, trimming/renaming fields for that screen, and mapping error codes to UI-friendly shapes.</li>
  <li><strong>Core Microservices:</strong> All domain business logic, database transactions, pricing/quota rules, and authorization enforcement on sensitive mutations.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — duplicating core business logic inside BFFs, or creating &quot;1 BFF per device&quot; when you only have a small team.</strong> First, NEVER calculate booking conflicts, lab fee discounts, or database invariants inside <code>web-bff</code> and copy-paste them into <code>mobile-bff</code> — within a month, Web and Mobile will disagree on whether a room is free! Keep BFFs <strong>thin</strong> (aggregation + shaping only). Second, do not spawn separate <code>ios-bff</code>, <code>android-bff</code>, <code>ipad-bff</code>, and <code>watch-bff</code> unless their UX truly differs — usually <em>one</em> <code>mobile-bff</code> serves both iOS and Android, and for a solo project or small monolith, you need <strong>zero</strong> separate BFF containers!</p></div>

<div class="note-ct"><strong>Reality check on <code>cuongthai.com</code> (when NOT to over-engineer BFFs):</strong> Look at <code>cuongthai.com</code>&#39;s real architecture: Cloudflare → nginx → Docker Compose on a single 6 GB RAM VPS running Next.js + Express + PostgreSQL + Redis. Because the backend is a single Express app (not split into many separate microservices) and Next.js already handles server-side data composition for the web UI, spinning up separate <code>web-bff</code> and <code>mobile-bff</code> Docker containers right now would only waste precious VPS RAM and add extra network hops for zero gain! BFF shines when you have <em>multiple independent backend services</em> AND <em>distinct client channels (web vs. mobile)</em> maintained by separate teams — you will explore the broader architectural trade-offs later in <a href="/courses/software-architecture">Software Architecture</a>.</div>

<h3>3. GraphQL Gateway — client-driven aggregation, its superpowers, and three dangerous traps</h3>
<p>Look back at the REST BFF model. Every time the Mobile team wants one extra field (say, <code>building</code>) on the room card, they must update <code>mobile-bff</code>, open a PR, and deploy it. What if your organization has five different frontends (Web, iOS, Android, TV kiosk, Partner portal) and dozens of screens changing every week?</p>
<p>That is where a <strong>GraphQL Gateway</strong> enters the picture. You already learned GraphQL query basics and how it compares to REST/gRPC in <a href="/courses/api-design/learn?lessonSlug=api-7-4-khac">API Design 7.5</a>. At the <strong>gateway/aggregation layer</strong>, a GraphQL Gateway acts as a <strong>dynamic, client-driven BFF</strong> sitting behind Kong:</p>
<ul>
  <li><strong>One unified graph across many services (Schema Stitching &amp; Federation):</strong> In a microservice backend, each service owns only its own slice of data — <code>rooms-service</code> owns <code>Room</code>, <code>booking-service</code> owns <code>Booking</code>, and <code>users-service</code> owns <code>User</code>. <strong>Schema Stitching</strong> (merging schemas at the gateway) and <strong>Federation</strong> (letting each service publish a declarative subgraph that a router composes, such as <strong>Apollo Router</strong> — a standalone GraphQL gateway process built specifically for federated graphs) combine those slices into one unified schema exposed at <code>/graphql</code>.</li>
  <li><strong>Zero over-fetching, zero under-fetching on ONE endpoint:</strong> Mobile asks for <code>{ room { name capacity } }</code> and gets a <strong>65-byte</strong> response hitting only <code>rooms-service</code> (Demo 3 Phase 1). Web asks for <code>{ room { name capacity building bookings { slot user { name } } } }</code> on the exact same URL and gets the joined tree in one round-trip.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Edge Gateway (Kong)</span><span class="lz-d">Checks TLS, JWT/API key, <code>request-size-limiting</code>, and coarse IP rate limit before forwarding <code>POST /graphql</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Parse AST &amp; Guard</span><span class="lz-d">GraphQL Gateway parses the query text into an <strong>AST (Abstract Syntax Tree — a structured tree of the query&#39;s fields and nesting)</strong> and enforces <strong>Max Depth</strong>, <strong>Max Aliases</strong>, and <strong>Complexity Cost</strong> — rejecting abusive queries with <strong>0 upstream hits</strong>!</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Batched Execution</span><span class="lz-d">Resolvers fan out to microservices using request-scoped <strong>DataLoader batching</strong> (<code>/users?ids=u1,u2,...</code>) so 8 bookings trigger <strong>1</strong> user call instead of 8 (N+1).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Shape &amp; Return</span><span class="lz-d">Returns ONLY the requested JSON fields (and partial <code>errors</code> array alongside <code>data</code> if an optional subgraph fails).</span></div>
</div>

<h4>The three real production traps of a GraphQL Gateway</h4>
<ol>
  <li><strong>Loss of standard HTTP / CDN / Kong <code>proxy-cache</code>:</strong> Because almost all GraphQL traffic is sent via <strong><code>POST /graphql</code></strong> with the query inside the JSON body, standard HTTP caches (browser cache, Cloudflare CDN, and Kong 3.9 OSS&#39;s <code>proxy-cache</code> from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Lesson 4.2</a>, which caches safe <code>GET</code>/<code>HEAD</code> requests by URL) return <strong><code>BYPASS</code></strong> on every single query! To recover edge caching with GraphQL, teams adopt <strong>Persisted Queries (APQ — Automatic Persisted Queries)</strong>: instead of sending the full query text in a <code>POST</code> body, the client registers/hashes the query into a short ID and sends <code>GET /graphql?extensions=...hash...</code> so CDNs and a dedicated Kong <code>GET /graphql</code> route with <code>proxy-cache</code> (shown in Section 4) can cache the URL — or they build application-level caching in Redis inside the GraphQL layer.</li>
  <li><strong>Downstream N+1 fan-out explosion:</strong> In a REST BFF you see every <code>fetch()</code> line explicitly. In GraphQL, a nested resolver like <code>Booking.user</code> runs once <em>per booking</em>: if a room has 8 bookings, a naive resolver fires <code>1 (room) + 1 (bookings) + 8 (users) = 10</code> internal HTTP calls (Demo 3 Phase 2)! With 50 bookings, one page load fires 52 internal HTTP calls. The mandatory fix is <strong>DataLoader</strong> (request-scoped batching + deduplication) paired with batch endpoints (<code>GET /users?ids=...</code>) on your microservices, slashing Demo 3&#39;s 10 calls down to <strong>3</strong>!</li>
  <li><strong>HTTP-level rate limiting becomes blind (Aliases, Deep Nesting &amp; Query Complexity):</strong> Kong&#39;s <code>rate-limiting</code> plugin only counts <em>HTTP requests</em> (e.g., 5 requests/minute) — it does not read what is packed inside the JSON body of <code>POST /graphql</code>. That creates three distinct abuse vectors inside a <strong>single</strong> HTTP request:
    <ul>
      <li><strong>Alias Amplification:</strong> GraphQL lets a caller rename fields with aliases so the same field can appear multiple times without JSON key collisions — for example, <code>{ a1: room { name } a2: room { name } ... a20: room { name } }</code>. Kong counts it as &quot;1 HTTP request&quot;, but an unguarded GraphQL gateway fires <strong>20 downstream calls</strong> to <code>rooms-service</code>!</li>
      <li><strong>Deep Cyclic Nesting:</strong> If types reference each other, a caller can send a 7-level query like <code>{ room { bookings { user { room { bookings { user { name } } } } } } }</code> that multiplies work exponentially at every level.</li>
      <li><strong>Unbounded Complexity:</strong> Even without many aliases or extreme depth, requesting heavy list fields together costs far more CPU than simple scalar fields, so gateways assign each field a <strong>complexity score</strong> and reject queries exceeding a budget.</li>
    </ul>
  </li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 HTTP Request</span><span class="lz-t">Attacker Sends 20 Aliases</span><span class="lz-d">1 <code>POST /graphql</code> body containing <code>a1: room { ... }</code> through <code>a20: room { ... }</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Kong Blind Spot</span><span class="lz-t">Counts as &quot;1 Request&quot;</span><span class="lz-d">HTTP rate limiter deducts just 1 token (<code>RateLimit-Remaining: 1/5</code> in Demo 3) and forwards the body.</span></div>
  <div class="lz-step"><span class="lz-k">Unguarded GraphQL</span><span class="lz-t">Expands All 20 Aliases</span><span class="lz-d">Without an AST alias/complexity cap, the resolver loops through all 20 aliased roots.</span></div>
  <div class="lz-step"><span class="lz-k">20× Upstream Load</span><span class="lz-t">Backend Hammered</span><span class="lz-d"><code>rooms-service</code> absorbs <strong>20 HTTP calls</strong> from 1 client request — blocked at <strong>0 hits</strong> once AST guards are on!</span></div>
</div>

<h4>Decision table: Direct Gateway Routing vs. REST BFF vs. GraphQL Gateway</h4>
<table>
  <thead>
    <tr><th>Criteria</th><th>Direct Gateway Routing (Kong only)</th><th>Kong + REST BFF (Web / Mobile)</th><th>Kong + GraphQL Gateway</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Best fit</strong></td><td>Monolith, public CRUD APIs, 1-to-1 microservice endpoints.</td><td>Several microservices serving 2–3 distinct UIs (Web + Mobile) with strong team ownership.</td><td>Many microservices + many rapidly changing screens/clients (Web, iOS, Android, Partner UIs).</td></tr>
    <tr><td><strong>HTTP / Kong <code>proxy-cache</code></strong></td><td>Native &amp; effortless (<code>GET</code> URLs).</td><td>Native &amp; effortless (<code>GET /mobile-bff/...</code>).</td><td>Hard by default (<code>POST /graphql</code> bypasses HTTP cache unless using GET Persisted Queries).</td></tr>
    <tr><td><strong>Payload tailoring</strong></td><td>Fixed by upstream service (risk of over-fetching).</td><td>Hand-crafted per client channel (minimal bytes, strict schema).</td><td>Client picks exact fields per screen without backend deploys.</td></tr>
    <tr><td><strong>Rate limiting &amp; security</strong></td><td>Simple HTTP req/min in Kong.</td><td>Simple HTTP req/min per BFF route in Kong.</td><td>Needs <strong>both</strong> Kong edge limits AND GraphQL depth/alias/cost limits (OWASP API4:2023).</td></tr>
    <tr><td><strong>Operational complexity</strong></td><td>Lowest.</td><td>Medium (1–2 lightweight Node/Spring services).</td><td>Highest (schema governance, DataLoader N+1 control, error handling where HTTP is often <code>200</code> even with partial errors).</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap 3 — putting a GraphQL Gateway directly behind Kong&#39;s naive HTTP rate limiter with NO query depth, alias, or complexity guards (and expecting Kong <code>proxy-cache</code> to cache <code>POST /graphql</code>).</strong> Even if Kong enforces <code>5 requests/minute</code>, Demo 3 Phase 3 proves ONE single HTTP request with 20 aliases fires <strong>20 downstream calls</strong> while Kong still reports <code>RateLimit-Remaining: 1/5</code>! And remember: open-source <strong><code>kong:3.9</code></strong> does NOT include a built-in GraphQL depth/complexity inspection plugin — you MUST enforce query depth limits, alias caps, complexity/cost budgets, and ideally allowlisted Persisted Queries inside the GraphQL Gateway itself, while keeping Kong in front for TLS, JWT auth, <code>request-size-limiting</code>, and coarse IP protection.</p></div>

<h3>4. Hands-on step-by-step: running all three patterns locally in Node.js + Kong 3.9 OSS config</h3>
<p>Every demo below runs completely locally on <code>127.0.0.1</code> using built-in Node.js 22+ (<code>node:http</code>, <code>fetch</code>, <code>AbortSignal.timeout</code>) inside the course&#39;s port range (<code>21411–21435</code>) with zero external packages. Every <code>.out</code> block is copied verbatim from running these scripts on the authoring machine (macOS arm64, <strong>Node v26.8.1</strong> — latency measurements are from one run and will vary on your machine).</p>

<h4>Demo 1 — Aggregating 5 LabFlow Microservices: Sequential vs. <code>Promise.all</code> vs. Resilient <code>Promise.allSettled</code></h4>
<p><code>chay/api-gateway-4-4-bff-gop/01-gop-5-service-va-suy-giam.mjs</code> boots 5 mock LabFlow services (<code>:21411–:21415</code>) behind an aggregation layer (<code>:21416</code>). In the script, <code>UPSTREAMS</code> is an array of 5 descriptor objects <code>{ key, url, critical, timeoutMs }</code>: <code>room</code>, <code>bookings</code>, and <code>equipment</code> are marked <code>critical: true</code> (<code>timeoutMs: 250</code>), while <code>iot</code> and <code>notifications</code> are marked <code>critical: false</code> (<code>timeoutMs: 180</code>). The helper <code>fetchJsonWithTimeout(url, timeoutMs)</code> wraps <code>fetch(url, { signal: AbortSignal.timeout(timeoutMs) })</code>, throwing <code>Error(&#39;HTTP_&lt;status&gt;&#39;)</code> on non-2xx responses and <code>TimeoutError</code> when the per-call timer expires:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-4-4-bff-gop/01-gop-5-service-va-suy-giam.mjs</span>
<span class="tok-comment">// Parallel fan-out with per-subcall AbortSignal.timeout and critical vs. optional classification</span>
const settled = await Promise.allSettled(
  UPSTREAMS.map((u) =&gt; fetchJsonWithTimeout(u.url, u.timeoutMs))
);
const out = {};
const degraded = [];

for (let i = 0; i &lt; UPSTREAMS.length; i++) {
  const u = UPSTREAMS[i];
  const item = settled[i];
  if (item.status === &#39;fulfilled&#39;) {
    out[u.key] = item.value.data;
  } else {
    const reason = item.reason?.name === &#39;TimeoutError&#39; ? &#39;timeout&#39; : item.reason?.message;
    if (u.critical) {
      res.writeHead(503, { &#39;content-type&#39;: &#39;application/json&#39; });
      return res.end(JSON.stringify({ error: &#39;critical_service_unavailable&#39;, failedService: u.key, reason }));
    }
    out[u.key] = null;
    degraded.push({ service: u.key, reason });
  }
}</code></pre>

<p>Run <code>node chay/api-gateway-4-4-bff-gop/01-gop-5-service-va-suy-giam.mjs</code> — real output:</p>
<div class="out">=== PHA 1: CA 5 SERVICE KHOE MANH (1 man hinh can du lieu tu 5 service) ===
Tuan tu (sequential)       -&gt; HTTP 200 | total=170ms | keys=room,bookings,equipment,iot,notifications
Song song (parallel)       -&gt; HTTP 200 | total=45ms | degraded=false | tempC=24.3

=== PHA 2: IOT TREO 900ms + NOTIFICATIONS LOI 500 (2 service KHONG BAT BUOC) ===
Promise.all (khong fallback) -&gt; HTTP 502 | total=24ms | body={&quot;error&quot;:&quot;aggregation_failed_all_or_nothing&quot;,&quot;reason&quot;:&quot;HTTP_500&quot;}
Promise.allSettled + timeout -&gt; HTTP 200 | total=182ms | partial=true
  room=Phong AI &amp; Robotics 01 | slots=2 | kits=12
  degradedServices=[{&quot;service&quot;:&quot;iot&quot;,&quot;reason&quot;:&quot;timeout&quot;},{&quot;service&quot;:&quot;notifications&quot;,&quot;reason&quot;:&quot;HTTP_500&quot;}]

=== PHA 3: ROOMS-SERVICE (BAT BUOC) SAP 503 ===
Promise.allSettled (critical fail) -&gt; HTTP 503 | total=42ms | body={&quot;error&quot;:&quot;critical_service_unavailable&quot;,&quot;failedService&quot;:&quot;room&quot;,&quot;reason&quot;:&quot;HTTP_503&quot;}</div>

<p><strong>Read the numbers closely:</strong> In Phase 1, parallel fan-out drops response time from <strong>170 ms → 45 ms</strong> (~3.8× faster) in a single client request. In Phase 2, IoT stalls for 900 ms while Notifications returns <code>500</code> after ~20 ms: naive <code>Promise.all</code> fails fast at <strong>24 ms</strong> because of Notifications&#39; <code>500</code> and kills the entire page with <code>502</code> (and if Notifications were healthy while IoT stalled without a timeout, <code>Promise.all</code> would instead stall the whole screen for 900 ms or until timeout!). By contrast, resilient <code>Promise.allSettled</code> absorbs Notifications&#39; 500, cuts off IoT at 180 ms, and still serves the student a working room page (<code>200 OK</code>, <code>182 ms</code>, <code>partial=true</code>) with clear degradation metadata. In Phase 3, when the critical <code>rooms-service</code> itself is down, it refuses to return a broken empty page and cleanly answers <code>503</code>.</p>

<h4>Demo 2 — Edge API Gateway + Web BFF vs. Mobile BFF (Payload Trimming &amp; Anti-Spoofing)</h4>
<p><code>chay/api-gateway-4-4-bff-gop/02-bff-web-vs-mobile.mjs</code> places an Edge Gateway (<code>:21420</code>, mimicking Kong) in front of <code>web-bff (:21424)</code> and <code>mobile-bff (:21425)</code>, which both call the exact same 3 core microservices (<code>:21421–:21423</code>). Notice how the Edge Gateway verifies the API key once, strips any client-spoofed <code>x-consumer-role</code>, and injects the trusted role downstream:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-4-4-bff-gop/02-bff-web-vs-mobile.mjs</span>
<span class="tok-comment">// Edge Gateway verifies API key once, routes to Web or Mobile BFF, and overwrites trusted identity headers</span>
let targetUrl = null;
if (req.url.startsWith(&#39;/web-bff/&#39;)) {
  targetUrl = &#39;http://127.0.0.1:21424&#39; + req.url;
} else if (req.url.startsWith(&#39;/mobile-bff/&#39;)) {
  targetUrl = &#39;http://127.0.0.1:21425&#39; + req.url;
}
const upstreamRes = await fetch(targetUrl, {
  headers: {
    &#39;x-consumer-username&#39;: identity.consumer,
    &#39;x-consumer-role&#39;: identity.role, <span class="tok-comment">// client-supplied x-consumer-role is ignored/discarded</span>
  },
});</code></pre>

<p>Run <code>node chay/api-gateway-4-4-bff-gop/02-bff-web-vs-mobile.mjs</code> — real output:</p>
<div class="out">=== SO SANH DUNG LUONG &amp; HINH DANG PAYLOAD (TRUC TIEP vs WEB BFF vs MOBILE BFF) ===
Goi thang 3 service | requests=3 | bytes=6503 B | lo_internalCost=true
Web BFF (qua Kong)  | requests=1 | HTTP 200 | channel=web | bytes=3442 B | bookingsRows=12 | role=admin
Mobile BFF (qua Kong)| requests=1 | HTTP 200 | channel=mobile | bytes=339 B (-94.8% so voi goi thang) | nextSlots=3 | role=student
Kiem tra chong gia mao role o Mobile BFF -&gt; client gui &#39;admin&#39;, BFF nhan viewerRole=&#39;student&#39;, lo_internalCost=false
Mobile JSON thuc te -&gt; {&quot;channel&quot;:&quot;mobile-card&quot;,&quot;viewerRole&quot;:&quot;student&quot;,&quot;id&quot;:&quot;LAB-AI-01&quot;,&quot;name&quot;:&quot;Phong AI &amp; Robotics 01&quot;,&quot;status&quot;:&quot;AVAILABLE&quot;,&quot;thumb&quot;:&quot;https://cdn.labflow.vn/rooms/lab-ai-01-320w.webp&quot;,&quot;nextSlots&quot;:[{&quot;slot&quot;:&quot;07:00-08:00&quot;,&quot;status&quot;:&quot;PENDING&quot;},{&quot;slot&quot;:&quot;08:00-09:00&quot;,&quot;status&quot;:&quot;CONFIRMED&quot;},{&quot;slot&quot;:&quot;09:00-10:00&quot;,&quot;status&quot;:&quot;CONFIRMED&quot;}],&quot;availableKits&quot;:7}</div>

<p>Look at that difference: calling the 3 core microservices directly costs <strong>3 requests and 6,503 bytes</strong> while accidentally exposing <code>internalCostPerHourVnd</code>. Through Kong + <code>mobile-bff</code>, the phone makes <strong>1 request</strong>, downloads just <strong>339 bytes (&minus;94.8%!)</strong>, receives zero internal fields, and even when the client tries spoofing <code>x-consumer-role: admin</code>, the Edge Gateway forces <code>viewerRole=&#39;student&#39;</code>.</p>

<h4>Demo 3 — GraphQL Gateway behind Edge Gateway: Cache Bypass, N+1 vs. DataLoader, and Alias/Depth DoS Defense</h4>
<p><code>chay/api-gateway-4-4-bff-gop/03-graphql-gateway-va-phong-thu.mjs</code> runs a lightweight GraphQL Gateway (<code>:21434</code>) behind an Edge Gateway (<code>:21435</code>, 5 req/min HTTP rate limit + GET-only cache check) in front of 3 services counting exact upstream hits (<code>:21431–:21433</code>). Before executing any resolver, the gateway calls <code>inspectQuery(queryStr)</code>, which counts nested <code>{</code>/<code>}</code> braces for <code>maxDepth</code>, matches <code>alias: room</code> patterns for <code>aliasCount</code> / <code>rootRoomCount</code>, and calculates an estimated score using <strong><code>complexity = rootRoomCount × (2 + 4 if bookings + 4 if user)</code></strong> (so 1 plain <code>room</code> scores 2; 20 plain aliases score <code>20 × 2 = 40</code>; 4 aliases with <code>bookings</code> score <code>4 × 6 = 24</code>). <em>Note:</em> this brace-counter + regex <code>inspectQuery</code> is a <strong>teaching stub</strong> to keep the demo zero-dependency; in real production, ALWAYS parse the full GraphQL AST with a real validation library (such as <code>graphql-js</code> AST rules or Apollo Router&#39;s built-in limits) so attackers cannot bypass regexes with fragments or comments:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-4-4-bff-gop/03-graphql-gateway-va-phong-thu.mjs</span>
<span class="tok-comment">// Guard: reject deep nesting (&gt;4) and alias/complexity bombs (&gt;15) BEFORE hitting any upstream</span>
if (guardOn) {
  if (info.maxDepth &gt; 4) {
    res.writeHead(400, { &#39;content-type&#39;: &#39;application/json&#39; });
    return res.end(JSON.stringify({
      errors: [{ code: &#39;MAX_DEPTH_EXCEEDED&#39;, maxDepth: info.maxDepth, limit: 4 }],
    }));
  }
  if (info.aliasCount &gt; 5 || info.complexity &gt; 15) {
    res.writeHead(400, { &#39;content-type&#39;: &#39;application/json&#39; });
    return res.end(JSON.stringify({
      errors: [{ code: &#39;QUERY_COMPLEXITY_EXCEEDED&#39;, aliases: info.aliasCount, complexity: info.complexity, limit: 15 }],
    }));
  }
}</code></pre>

<p>Run <code>node chay/api-gateway-4-4-bff-gop/03-graphql-gateway-va-phong-thu.mjs</code> — real output:</p>
<div class="out">=== PHA 1: CHON TRUONG LINH HOAT TREN 1 ENDPOINT &amp; CACHE HTTP POST ===
Mobile query -&gt; HTTP 200 | cache=BYPASS_POST_NOT_CACHEABLE | bytes=65 B | upstreamHits=1 ({&quot;rooms&quot;:1,&quot;bookings&quot;:0,&quot;users&quot;:0})

=== PHA 2: BAI TOAN N+1 PHIA SAU GRAPHQL GATEWAY vs DATALOADER BATCHING ===
Khong DataLoader (N+1)  -&gt; HTTP 200 | upstreamHits=10 ({&quot;rooms&quot;:1,&quot;bookings&quot;:1,&quot;users&quot;:8})
Co DataLoader (batch)   -&gt; HTTP 200 | upstreamHits=3 ({&quot;rooms&quot;:1,&quot;bookings&quot;:1,&quot;users&quot;:1})

=== PHA 3: TAN CONG ALIAS AMPLIFICATION (1 REQUEST HTTP -&gt; 20 LUOT GOI UPSTREAM) ===
Khong guard (Alias x20) -&gt; HTTP 200 | Kong RateLimit-Remaining=1/5 | upstreamHits=20 ({&quot;rooms&quot;:20,&quot;bookings&quot;:0,&quot;users&quot;:0})

=== PHA 4: BAT CHOT CHAN DO SAU (DEPTH &lt;= 4) &amp; DO PHUC TAP (COMPLEXITY &lt;= 15) ===
Co guard (Alias x20)    -&gt; HTTP 400 | upstreamHits=0 | body={&quot;errors&quot;:[{&quot;code&quot;:&quot;QUERY_COMPLEXITY_EXCEEDED&quot;,&quot;aliases&quot;:20,&quot;complexity&quot;:40,&quot;limit&quot;:15}]}
Co guard (Deep depth 7) -&gt; HTTP 400 | upstreamHits=0 | body={&quot;errors&quot;:[{&quot;code&quot;:&quot;MAX_DEPTH_EXCEEDED&quot;,&quot;maxDepth&quot;:7,&quot;limit&quot;:4}]}</div>

<p>Every single trade-off of GraphQL at the gateway jumps off the screen: <strong>65 bytes</strong> on Mobile with <code>cache=BYPASS_POST_NOT_CACHEABLE</code>; DataLoader batching slashing upstream traffic from <strong>10 → 3 calls</strong>; <strong>1 HTTP request</strong> sneaking past Kong&#39;s 5 req/min limit (<code>RateLimit-Remaining=1/5</code> on request #4) to fire <strong>20 calls</strong> at <code>rooms-service</code>; and Depth/Complexity guards dropping both attacks at <strong><code>HTTP 400</code> with 0 upstream hits</strong>!</p>

<h4>Doing it with Kong 3.9 OSS (Declarative DB-less <code>kong.yml</code> + <code>curl</code>)</h4>
<p>In real production, Kong sits cleanly in front of your BFFs and GraphQL Gateway — handling routing, authentication, header sanitization, ACL group checks, CORS, rate limiting, and size limits declaratively while each BFF handles aggregation. Notice three important production details in the config below: (1) <code>key-auth</code> sets <code>hide_credentials: true</code> so the raw <code>apikey</code> is never leaked downstream; (2) because Kong&#39;s <code>key-auth</code> only injects <code>X-Consumer-Username</code>/<code>X-Consumer-ID</code> (not <code>X-Consumer-Role</code>), we pair <code>acl</code> groups with <code>request-transformer</code> (<code>remove</code> runs before <code>add</code>) so Kong strips spoofed headers and stamps the trusted role per authorized BFF; and (3) on <code>graphql-gateway-service</code>, we attach <code>cors</code> (with <code>preflight_continue: false</code> from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Lesson 4.3</a> so <code>OPTIONS</code> preflight does not hit <code>401</code> at <code>key-auth</code>) and add a dedicated <code>GET /graphql</code> route with <code>proxy-cache</code> for Persisted Queries. <em>(Note: the YAML and <code>curl</code> commands below were NOT executed on the authoring machine because Docker/Kong are not installed here; the equivalent routing, auth, header stripping, and rate-limiting behavior was proved live in Demos 1–3 above.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml (_format_version: &quot;3.0&quot;, DB-less mode on kong:3.9 OSS — not run on authoring machine)</span>
_format_version: &quot;3.0&quot;
_transform: true

consumers:
  - username: labflow-web-admin
    keyauth_credentials:
      - key: key-web-admin
    acls:
      - group: admin
  - username: labflow-mobile-ios
    keyauth_credentials:
      - key: key-mobile-student
    acls:
      - group: student

services:
  <span class="tok-comment"># 1) Web BFF (Node.js / Next.js) — ACL restricts to admin; request-transformer strips spoofed role then adds admin</span>
  - name: web-bff-service
    url: http://web-bff:21424
    connect_timeout: 1500
    read_timeout: 4000
    retries: 0
    routes:
      - name: web-bff-route
        paths: [&quot;/web-bff&quot;]
        strip_path: false
    plugins:
      - name: key-auth
        config:
          hide_credentials: true
      - name: acl
        config:
          allow: [&quot;admin&quot;]
      - name: request-transformer
        config:
          remove:
            headers: [&quot;X-Consumer-Role&quot;, &quot;X-Internal-Admin&quot;]
          add:
            headers: [&quot;X-Consumer-Role:admin&quot;]
      - name: rate-limiting
        config:
          minute: 120
          policy: local

  <span class="tok-comment"># 2) Mobile BFF (compact payload + short proxy-cache keyed by consumer by default and X-App-Version)</span>
  - name: mobile-bff-service
    url: http://mobile-bff:21425
    connect_timeout: 1500
    read_timeout: 2500
    retries: 0
    routes:
      - name: mobile-bff-route
        paths: [&quot;/mobile-bff&quot;]
        strip_path: false
    plugins:
      - name: key-auth
        config:
          hide_credentials: true
      - name: acl
        config:
          allow: [&quot;student&quot;, &quot;admin&quot;]
      - name: request-transformer
        config:
          remove:
            headers: [&quot;X-Consumer-Role&quot;, &quot;X-Internal-Admin&quot;]
          add:
            headers: [&quot;X-Consumer-Role:student&quot;]
      - name: rate-limiting
        config:
          minute: 60
          policy: local
      - name: proxy-cache
        config:
          request_method: [&quot;GET&quot;]
          response_code: [200]
          content_type: [&quot;application/json&quot;]
          vary_headers: [&quot;X-App-Version&quot;]
          cache_ttl: 15
          strategy: memory

  <span class="tok-comment"># 3) GraphQL Gateway — cors handles OPTIONS preflight; POST bypasses cache; GET route supports APQ proxy-cache</span>
  - name: graphql-gateway-service
    url: http://graphql-gateway:21434
    connect_timeout: 1500
    read_timeout: 4000
    retries: 0
    routes:
      - name: graphql-post-route
        paths: [&quot;/graphql&quot;]
        methods: [&quot;POST&quot;, &quot;OPTIONS&quot;]
        strip_path: false
      - name: graphql-apq-get-route
        paths: [&quot;/graphql&quot;]
        methods: [&quot;GET&quot;]
        strip_path: false
        plugins:
          - name: proxy-cache
            config:
              request_method: [&quot;GET&quot;]
              response_code: [200]
              content_type: [&quot;application/json&quot;]
              cache_ttl: 30
              strategy: memory
    plugins:
      - name: cors
        config:
          origins: [&quot;https://labflow.vn&quot;]
          methods: [&quot;GET&quot;, &quot;POST&quot;, &quot;OPTIONS&quot;]
          headers: [&quot;Content-Type&quot;, &quot;apikey&quot;, &quot;Authorization&quot;]
          preflight_continue: false
      - name: key-auth
        config:
          hide_credentials: true
      - name: request-size-limiting
        config:
          allowed_payload_size: 1
          size_unit: megabytes
      - name: rate-limiting
        config:
          minute: 30
          policy: local</code></pre>

<p>Verify against your local Docker Kong container with <code>curl</code> (not run on the authoring machine — always place sample keys in shell variables first):</p>

<pre><code class="language-bash"><span class="tok-comment"># Put sample API keys in shell variables first (never hardcode keys directly inside headers)</span>
KEY_WEB=key-web-admin
KEY_MOBILE=key-mobile-student

<span class="tok-comment"># 1) Web BFF route via Kong</span>
curl -i &quot;http://127.0.0.1:8000/web-bff/labs/LAB-AI-01/dashboard&quot; -H &quot;apikey: $KEY_WEB&quot;

<span class="tok-comment"># 2) Mobile BFF route via Kong (verify spoofed header stripped + repeat identical GET within 15s for proxy-cache Hit)</span>
curl -i &quot;http://127.0.0.1:8000/mobile-bff/labs/LAB-AI-01/summary&quot; -H &quot;apikey: $KEY_MOBILE&quot; -H &quot;X-App-Version: 2.0&quot; -H &quot;X-Consumer-Role: admin&quot;
curl -i &quot;http://127.0.0.1:8000/mobile-bff/labs/LAB-AI-01/summary&quot; -H &quot;apikey: $KEY_MOBILE&quot; -H &quot;X-App-Version: 2.0&quot; -H &quot;X-Consumer-Role: admin&quot;

<span class="tok-comment"># 3) GraphQL Gateway route via Kong (POST /graphql)</span>
curl -i -X POST &quot;http://127.0.0.1:8000/graphql&quot; -H &quot;apikey: $KEY_MOBILE&quot; -H &quot;Content-Type: application/json&quot; -d &#39;{&quot;query&quot;:&quot;{ room { name capacity } }&quot;}&#39;</code></pre>

<p><strong>Expected behavior when you run this against local Kong 3.9 + the BFF/GraphQL backends</strong> <em>(not executed on the authoring machine — verify on your own Docker setup)</em>: Command 1 should return <code>HTTP 200</code> with <code>X-BFF-Channel: web</code> and the desktop JSON with <code>viewerRole: &quot;admin&quot;</code> (while calling <code>/web-bff</code> with <code>$KEY_MOBILE</code> is rejected with <code>403</code> by <code>acl</code>). Command 2&#39;s first call should return <code>HTTP 200</code> with <code>X-Cache-Status: Miss</code> and <code>viewerRole: &quot;student&quot;</code> because Kong strips the spoofed <code>X-Consumer-Role: admin</code>, stamps <code>student</code>, and hides <code>apikey</code>; repeating the <strong>exact same</strong> request within 15 seconds (same consumer <code>$KEY_MOBILE</code> and same <code>X-App-Version: 2.0</code>, with <code>X-Consumer-Role</code> deliberately kept out of <code>vary_headers</code>) is expected to return <code>X-Cache-Status: Hit</code> from Kong&#39;s memory cache <em>(this <code>Hit</code> behavior has not been tested against a real Kong container on the authoring machine)</em>. Command 3 should return <code>HTTP 200</code> with the compact GraphQL JSON (matching Demo 3 Phase 1&#39;s fields) plus <code>RateLimit-Remaining</code> headers, and sending a query exceeding depth 4 or complexity 15 should be rejected by the GraphQL service with <code>HTTP 400</code>.</p>

<h3>5. Attacker perspective, real-world failure modes, and defense in depth</h3>
<p>Aggregation layers, BFFs, and GraphQL gateways sit right at the sweet spot attackers love to abuse:</p>
<ul>
  <li><strong>GraphQL Query Amplification, Batching &amp; Introspection (<a href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">OWASP API4:2023</a> — Unrestricted Resource Consumption):</strong> OWASP API4:2023 explicitly flags GraphQL batching, alias amplification, and unbounded deep queries as primary resource-exhaustion vectors because — as proved in Demo 3 Phase 3 — one HTTP <code>POST /graphql</code> with 20–50 aliases or cyclic nesting bypasses naive HTTP req/min rate limits at Kong and multiplies downstream database CPU by 20×–100×. Attackers also exploit <strong>Introspection</strong> (GraphQL&#39;s built-in feature that lets any client query the full schema definition — useful in dev for autocomplete, risky in production) if left enabled, mapping hidden admin queries and mutations automatically. <em>(Note: beyond OWASP&#39;s documented threat category, we do not cite a named company GraphQL/BFF outage postmortem here because we have not independently verified a specific public report in our checked sources.)</em></li>
  <li><strong>Excessive Data Exposure via &quot;Shared Fat Endpoints&quot; (<a href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">OWASP API3:2023</a> — Broken Object Property Level Authorization):</strong> When teams skip dedicated response shaping and let mobile apps call raw internal microservices (Demo 2&#39;s direct call), internal properties like <code>internalCostPerHourVnd</code>, <code>maintenanceNotes</code>, or other students&#39; emails silently leak in the JSON payload — even if the mobile UI hides them visually!</li>
  <li><strong>Header Spoofing &amp; BFF Bypass (Direct-to-BFF or Direct-to-Service):</strong> If an attacker discovers the internal IP/port of <code>mobile-bff</code> or <code>rooms-service</code> and sends <code>X-Consumer-Role: admin</code> directly (bypassing Kong), they gain admin data instantly — that is why BFFs and core services MUST stay on a private network unreachable from the Internet (covered in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a> and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a>).</li>
  <li><strong>Real edge-timeout cutoff on <code>cuongthai.com</code> (Cloudflare <code>524</code>):</strong> On <code>cuongthai.com</code>&#39;s real stack (Cloudflare → nginx → Express, with no Kong in between), Cloudflare cuts off any HTTP request that waits longer than <strong>~100–125 seconds</strong> with error <code>524</code> — which is why long-running AI tasks had to be moved off synchronous request-response onto streaming or background jobs. The exact same principle governs BFF aggregation: never let an aggregator wait synchronously on an unbounded slow downstream call; enforce strict per-subcall timeouts well below your edge proxy&#39;s timeout!</li>
  <li><strong>Centralized Blast Radius (Analogy from Meta 04/10/2021):</strong> According to <a href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">Meta Engineering&#39;s official postmortem</a>, a command issued during routine maintenance disconnected backbone network connections, an audit tool had a bug and failed to stop it, and DNS servers automatically withdrew BGP route advertisements — knocking out the entire ecosystem at once. <strong>To be clear, Meta&#39;s outage was a backbone/BGP infrastructure failure, NOT an API Gateway or BFF incident</strong> — we use it strictly as an <em>analogy for blast radius</em>: jamming all web, mobile, and partner orchestration into one single &quot;God Gateway&quot; creates a similar single point of failure where one bad deploy for a web table tweak breaks the mobile app too. Isolating <code>web-bff</code> and <code>mobile-bff</code> behind a thin, declarative Kong gateway keeps channel failures contained.</li>
</ul>

<div class="callout danger"><p><strong>Cascading outage scenario in aggregation layers:</strong> A team wires a Node.js <code>mobile-bff</code> to call 5 microservices via <code>Promise.all</code> with NO per-call timeout (Node&#39;s built-in <code>fetch</code>/undici waits up to <strong>300 seconds</strong> by default for headers!). One evening, the non-critical <code>iot-service</code> stalls behind a slow sensor query. Each open mobile screen holds a socket open on <code>mobile-bff</code> AND on Kong until Kong&#39;s default <strong><code>read_timeout</code> (60 s)</strong> expires and returns <strong><code>504 Gateway Timeout</code></strong>. Under load, stalled requests pile up faster than 60 s slots clear, progressively exhausting connection pools across the BFF and Kong so even healthy endpoints degrade — while rooms, bookings, and equipment are 100% healthy! (And if there is no Kong cutting at 60 s — as on <code>cuongthai.com</code>&#39;s Cloudflare → nginx chain — or if someone raised Kong&#39;s <code>read_timeout</code> above 125 s, Cloudflare cuts the stalled request at ~100–125 s with <code>524</code>.)</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Keep Kong Thin, Keep BFFs Channel-Isolated</div><div class="lz-nsub">Kong handles TLS, auth, CORS, size/rate limits, and routing. Separate BFFs handle UI-specific aggregation — never put core domain logic into either.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Enforce Per-Subcall Timeouts &amp; Partial Degradation</div><div class="lz-nsub">Use <code>Promise.allSettled</code> with explicit critical vs. optional classification so one slow widget never takes down the entire screen.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Allowlist Output Fields (DTOs) per Channel</div><div class="lz-nsub">Explicitly pick safe fields in each BFF (never spread raw upstream objects with <code>...room</code>) to block OWASP API3:2023 leaks.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Guard GraphQL at Both Edge &amp; Query AST</div><div class="lz-nsub">Combine Kong&#39;s <code>request-size-limiting</code> with GraphQL max depth, max aliases, complexity budgets, DataLoader batching, disabled prod introspection, and Persisted Queries.</div></div></div>
</div>

<h3>How teams do this at work</h3>
<ul>
  <li><strong>Keep <code>kong.yml</code> and BFF contracts in Git with strict PR review:</strong> Every route mapping (<code>/web-bff</code>, <code>/mobile-bff</code>, <code>/graphql</code>) lives in declarative GitOps (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>). Reviewers verify that Kong strips internal identity headers (<code>X-Consumer-Role</code>) on every BFF route, sets explicit <code>read_timeout</code> (never default 60 s), and leaves <code>retries: 0</code> on mutations.</li>
  <li><strong>Test degraded modes on staging before production:</strong> Teams run automated chaos/staging checks that deliberately turn off or delay optional services (like <code>iot-service</code>) and assert that <code>mobile-bff</code> still returns <code>200 OK</code> with <code>X-Partial-Degradation: true</code> under the latency budget.</li>
  <li><strong>Lock down Kong Admin API and private BFF/service ports:</strong> Admin API (<code>:8001</code>) never touches the public Internet; BFFs and core microservices listen only on private cluster/VPC networks, and each client channel (web, iOS, Android, partner) holds its own revocable API key or OAuth client ID.</li>
  <li><strong>Track p95 latency, 5xx, AND partial-degradation rate per BFF route:</strong> A BFF returning <code>200 OK</code> with <code>X-Partial-Degradation: true</code> hides upstream outages from naive 5xx alerts! Teams graph both route-level p95/5xx (Chapter 5) and per-dependency degradation counts, plus propagate a single <code>X-Request-Id</code> / <code>traceparent</code> across all 5 fan-out sub-calls (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Lesson 5.3</a>).</li>
  <li><strong>Roll out BFF or GraphQL schema changes with canary + rollback criteria:</strong> Before switching mobile traffic to a new BFF version or tightening GraphQL complexity limits, teams ship canary traffic with pre-written rollback thresholds (e.g., if <code>400</code> complexity rejections or p95 latency spike above target, revert immediately).</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Why do we need a Backend-for-Frontend (BFF) if we already have an API Gateway like Kong?&quot;</strong><br>
    <em>Model answer:</em> Kong is a thin, shared edge proxy great at cross-cutting infrastructure work (TLS, JWT/API key verification, rate limiting, CORS, routing), whereas a BFF is a channel-specific application service (Node.js/Spring) that aggregates multiple microservices in parallel, handles partial fallbacks, and shapes payloads differently for Web (rich tables) vs. Mobile (compact 4G JSON). Putting UI-specific aggregation inside Kong plugins couples every frontend team to the gateway config and turns Kong into an untestable &quot;Smart Gateway&quot;.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;Can&#39;t we just share one BFF for both Web and Mobile to save servers?&quot; — You can start with one when small, but as Web and Mobile diverge in payload size, auth (cookies vs. JWT), and release speed (instant web deploys vs. slow App Store updates), a single shared BFF turns into a bottleneck where every web change risks breaking old mobile apps.<br>
    <em>Common mistake:</em> Saying &quot;BFF replaces API Gateway&quot; — in real architectures they work <em>together</em> (Kong at the edge → BFFs behind it).</li>
  <li><strong>[1–2 Years Backend] &quot;One screen calls 5 microservices. How do you design the aggregation endpoint so it stays fast and resilient when 1 service goes down?&quot;</strong><br>
    <em>Model answer:</em> Execute independent calls in parallel (not sequential <code>await</code>), set tight per-subcall timeouts using <code>AbortSignal.timeout()</code> strictly shorter than the gateway&#39;s <code>read_timeout</code>, and replace <code>Promise.all</code> with <code>Promise.allSettled</code>. Classify dependencies into <em>critical</em> (fail with <code>503</code> if down) vs. <em>optional</em> (degrade to <code>null</code>/cached value and flag <code>X-Partial-Degradation: true</code> in a <code>200 OK</code> response).<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;What happens to monitoring if degraded requests still return HTTP 200?&quot; — Standard 5xx alerts will stay green while users miss sensor or notification widgets, so you MUST emit dedicated metrics/logs for degraded dependencies and propagate a trace ID across all 5 sub-calls.<br>
    <em>Common mistake:</em> Using <code>Promise.all</code> without per-call timeouts, causing an optional 500 error to fail-fast the whole screen with 502, or causing a hung optional service to stall the entire screen until timeout.</li>
  <li><strong>[2–3 Years / Mid-Senior] &quot;Compare a REST BFF against a GraphQL Gateway. When would you pick REST BFF over GraphQL?&quot;</strong><br>
    <em>Model answer:</em> REST BFFs shine when you have 2–3 well-defined channels (Web, Mobile), want effortless HTTP/CDN/Kong <code>proxy-cache</code> on <code>GET</code> URLs, simple HTTP rate limiting, and explicit control over exact downstream calls. GraphQL Gateways shine when many diverse frontends rapidly mix and match fields across a complex domain graph — at the cost of losing default HTTP GET caching (unless using Persisted Queries), managing downstream N+1 via DataLoader, and building query depth/complexity defenses.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;Why does Kong&#39;s HTTP rate limiter fail to protect a GraphQL endpoint on its own?&quot; — Because GraphQL packs arbitrary work into a single <code>POST /graphql</code> using aliases or deep nesting; 1 HTTP request can trigger 20–100 downstream queries unless you enforce AST depth, alias, and cost-based limits.<br>
    <em>Common mistake:</em> Claiming &quot;GraphQL is always faster than REST&quot; while forgetting N+1 fan-out and lost HTTP edge caching.</li>
  <li><strong>[3+ Years / System Design] &quot;You have 12 microservices, Web + iOS + Android apps, and a single Kong cluster. Sketch how you organize Kong, BFFs, Auth, Caching, and Circuit Breaking.&quot;</strong><br>
    <em>Model answer:</em> Place Kong at the edge for TLS, JWT verification, stripping untrusted headers, coarse rate limiting, CORS, and routing <code>/web-bff/*</code> and <code>/mobile-bff/*</code> to separate stateless BFF deployments (owned by Web and Mobile teams). Core business logic stays strictly in the 12 domain services on a private network (unreachable directly from the Internet). Cache read-heavy public BFF responses at Kong/CDN (<code>GET</code> + <code>Vary</code>) or in Redis inside BFFs; pair per-subcall timeouts with passive health checks / circuit breakers (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Lesson 6.3</a> and you will explore further in <a href="/courses/distributed-systems">Distributed Systems</a>) so a dying downstream service fails fast in milliseconds instead of waiting for timeout.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;Where should fine-grained authorization like &#39;can student A cancel booking B&#39; live — Kong, BFF, or <code>booking-service</code>?&quot; — Kong verifies authentication (who you are) and coarse ACLs; the domain ownership rule MUST live in <code>booking-service</code> so no BFF or internal caller can bypass it.<br>
    <em>Common mistake:</em> Letting BFFs query other services&#39; PostgreSQL databases directly instead of calling their APIs (breaking service boundaries and creating a distributed monolith).</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all three local demos and inspect the measurements:</strong> run <code>node chay/api-gateway-4-4-bff-gop/01-gop-5-service-va-suy-giam.mjs</code>, <code>02-bff-web-vs-mobile.mjs</code>, and <code>03-graphql-gateway-va-phong-thu.mjs</code> in your terminal; verify the exact latency drop (sequential vs. parallel), payload reduction (<code>-94.8%</code>), and N+1 vs. DataLoader hit counts.</li>
    <li><strong>Add a fallback default in Demo 1:</strong> open <code>chay/api-gateway-4-4-bff-gop/01-gop-5-service-va-suy-giam.mjs</code>, mark <code>equipment</code> as <code>critical: false</code> with <code>timeoutMs: 180</code>, simulate a 500 error in <code>equipment-service (:21413)</code>, and return a cached fallback object <code>{ availableKits: 0, stale: true }</code> instead of <code>null</code> when <code>u.key === &#39;equipment&#39;</code> fails.</li>
    <li><strong>Add a third channel (<code>iot-kiosk-bff</code>) or field filter in Demo 2:</strong> open <code>chay/api-gateway-4-4-bff-gop/02-bff-web-vs-mobile.mjs</code> and add a small <code>x-app-version</code> header check inside <code>mobile-bff (:21425)</code> so older mobile app version <code>1.0</code> receives <code>slotCount</code> (number) while version <code>2.0</code> receives the <code>nextSlots</code> array — demonstrating how a BFF protects legacy mobile builds without touching core microservices.</li>
    <li><strong>Tighten the GraphQL guard in Demo 3:</strong> open <code>chay/api-gateway-4-4-bff-gop/03-graphql-gateway-va-phong-thu.mjs</code>, lower the complexity cap from <code>15</code> to <code>8</code> and add a test query with <code>4</code> aliases that include <code>bookings</code> (<code>a1: room { name bookings { slot } } ... a4: room { name bookings { slot } }</code>). By the formula <code>rootRoomCount × (2 + 4 [bookings] + 4 [user])</code>, this query scores <code>4 × 6 = 24 &gt; 8</code> (notice that 4 plain <code>room</code> aliases without <code>bookings</code> score <code>4 × 2 = 8</code>, which passes <code>complexity &gt; 8</code> unless you also lower the cap to <code>7</code>). Re-run to prove the 4-alias query with <code>bookings</code> is blocked at <code>HTTP 400</code> with <code>upstreamHits=0</code>.</li>
  </ol>
  <p><strong>Done when:</strong> Demo 1 returns <code>HTTP 200</code> with <code>stale: true</code> when <code>equipment-service</code> fails; Demo 2 returns different shapes for <code>x-app-version: 1.0</code> vs. <code>2.0</code> via Kong; and Demo 3 rejects the 4-alias query with <code>bookings</code> (<code>complexity=24 &gt; 8</code>) with <code>HTTP 400</code> and <code>upstreamHits=0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Request Aggregation (Fan-out)</span><span class="v">Combining calls to multiple internal microservices into one client HTTP round-trip, executed in parallel on the server side.</span></div>
  <div class="kv"><span class="k">Partial Degradation</span><span class="v">Returning a working <code>200 OK</code> response with fallback values and a degraded flag when optional services fail or time out.</span></div>
  <div class="kv"><span class="k">Backend-for-Frontend (BFF)</span><span class="v">A dedicated, thin backend adapter tailored to one specific client experience (e.g., <code>web-bff</code> vs. <code>mobile-bff</code>) sitting behind the API Gateway.</span></div>
  <div class="kv"><span class="k">Chatty Client / Over-fetching</span><span class="v">Making too many network round-trips for one screen (chatty) or downloading far more JSON fields than the UI displays (over-fetching).</span></div>
  <div class="kv"><span class="k">GraphQL Gateway</span><span class="v">A client-driven aggregation layer unifying multiple backend services behind one typed graph schema (<code>POST /graphql</code>).</span></div>
  <div class="kv"><span class="k">DataLoader Batching</span><span class="v">Collecting repeated per-item resolver lookups within a single request into one batched upstream call to eliminate the N+1 problem.</span></div>
  <div class="kv"><span class="k">Alias Amplification &amp; Query Depth Limit</span><span class="v">A GraphQL DoS attack packing dozens of aliased or deeply nested lookups into 1 HTTP request; blocked by enforcing AST depth, alias, and complexity limits.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Aggregate on the server in parallel, never sequentially and never with blind <code>Promise.all</code>:</strong> Demo 1 proved parallel fan-out cuts 5-service latency from <strong>170 ms → 45 ms</strong>, while <code>Promise.allSettled</code> + per-subcall timeouts + critical/optional classification keeps the page alive (<code>200 OK</code>, <code>182 ms</code>) even when IoT hangs and Notifications crashes.</li>
  <li><strong>Pair Kong with dedicated BFFs instead of building a &quot;Smart Gateway&quot;:</strong> Kong 3.9 OSS stays thin at the edge (TLS, auth, header sanitization, rate limit, CORS, routing), while <code>web-bff</code> and <code>mobile-bff</code> shape payloads per channel — shrinking mobile payload by <strong>&minus;94.8%</strong> (6,503 B → 339 B in Demo 2) and eliminating accidental internal field leaks.</li>
  <li><strong>Keep BFFs thin and know when NOT to add them:</strong> Never duplicate core business rules into BFFs, and on a single-backend monolith like <code>cuongthai.com</code>, skip extra BFF containers until multiple services and client teams genuinely justify them.</li>
  <li><strong>Use a GraphQL Gateway with eyes wide open:</strong> It eliminates over-fetching across diverse clients on one endpoint, but breaks default <code>GET</code> HTTP caching (<code>POST /graphql</code> bypasses Kong <code>proxy-cache</code>) and requires <strong>DataLoader batching</strong> (Demo 3: 10 → 3 upstream calls) to stop N+1 fan-out.</li>
  <li><strong>Protect GraphQL at BOTH layers:</strong> Kong&#39;s HTTP req/min counter cannot see 20 aliases packed into 1 request (Demo 3 Phase 3); always pair Kong&#39;s size/IP limits with GraphQL AST max-depth, max-alias, complexity limits, and Persisted Queries.</li>
  <li><strong>Next up:</strong> put everything from Chapter 4 (transformation, caching, CORS/compression/timeouts, and BFF aggregation) together in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-5-lab">Lab 4 (Milestone 4)</a>!</li>
</ul>

<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Pattern: API Gateway / Backends for Frontends</span><span class="lc-sub">Classic architectural reference comparing single API Gateways, request aggregation, and the Backend-for-Frontend (BFF) pattern.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Official Documentation</span><span class="lc-sub">Official reference for declarative DB-less routing, key-auth, request-transformer, rate-limiting, and proxy-cache in front of BFFs and GraphQL gateways.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Covers API3:2023 (Excessive Data Exposure from fat unshaped endpoints) and API4:2023 (Unrestricted Resource Consumption including GraphQL query amplification).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Caching &amp; Methods</span><span class="lc-sub">Explains why HTTP caches (CDN/proxy-cache) cache GET responses by default and bypass POST bodies like standard GraphQL requests.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.4 · Biến đổi và cache ở tầng gateway</span>
<h2>Gộp request, mẫu Backend-for-Frontend (BFF) và GraphQL gateway — một lượt gọi gọn nhẹ mà không biến Kong thành monolith</h2>
<p class="lead">Khi backend tách thành nhiều microservice, chỉ một màn hình — ví dụ sinh viên mở trang chi tiết phòng <code>LAB-AI-01</code> trên LabFlow — bỗng cần dữ liệu từ năm service khác nhau: phòng, lịch đặt, thiết bị, cảm biến IoT và thông báo. Nếu bắt chiếc điện thoại chạy mạng 4G tự bắn năm request HTTP rời rạc, máy vừa hao pin, vừa cộng dồn độ trễ mạng, lại vừa tải về hàng đống trường JSON nội bộ không dùng tới. Bài học này hướng dẫn bạn cách <strong>gộp lời gọi (request aggregation) song song kèm suy giảm có kiểm soát</strong>, cách ghép <strong>Kong ở cửa vào với BFF riêng cho Web và Mobile</strong> (Backend-for-Frontend — tầng backend phục vụ riêng từng giao diện) mà không biến cổng vào thành monolith khổng lồ, và khi nào nên dùng <strong>GraphQL gateway</strong> — kèm ba cái bẫy chết người trên production (mất cache HTTP, bão N+1 phía sau và tấn công DoS bằng alias/độ sâu).</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-7-4-khac">API Design 7.5 (GraphQL và gRPC: khi REST không phải câu trả lời)</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-4-suy-giam">API Design 8.6 (Suy giảm có chủ đích)</a> và <a href="/courses/api-design/learn?lessonSlug=api-4-4-app-di-dong">API Design 4.4 (Client di động không chịu cập nhật)</a>: bạn đã biết cú pháp truy vấn GraphQL so với REST/gRPC, cách quy ước trạng thái suy giảm trong hợp đồng API và lý do bản app di động cũ sống dai hàng tháng trời. Bài này KHÔNG giảng lại cú pháp GraphQL hay REST cơ bản — mà đi thẳng vào <strong>kiến trúc gộp dữ liệu ở tầng gateway</strong>: gộp song song bằng <code>Promise.allSettled</code> kèm timeout từng chặng, phân vai chuẩn giữa Kong với Web/Mobile BFF, và cách bảo vệ một GraphQL gateway đứng sau Kong.</p></div>

<h3>1. Một màn hình gọi 5 service — bài toán client &quot;lắm lời&quot; và gộp dữ liệu bền bỉ</h3>
<p>Quay lại hình ảnh toà nhà văn phòng nhiều công ty quen thuộc của khoá. API Gateway (Kong) là <strong>quầy lễ tân ở sảnh</strong>. Trên các tầng là năm công ty (service) riêng biệt: Tầng 4 là <code>rooms-service</code> (Node.js/Express), Tầng 5 là <code>booking-service</code> (Spring Boot), Tầng 6 là <code>equipment-service</code> (Node.js), Tầng 7 là <code>iot-service</code> (cảm biến nhiệt độ và số người trong phòng), còn Tầng 8 là <code>notification-service</code> (cảnh báo bảo trì).</p>
<p>Hãy tưởng tượng một sinh viên đến sảnh chỉ để xem thông tin tổng hợp phòng <code>LAB-AI-01</code>. Nếu không có tầng gộp dữ liệu, sinh viên phải đi ra tận ngoài đường rồi quay lại qua cổng bảo vệ, bấm thang máy lên Tầng 4, xuống sảnh, lại lên Tầng 5, Tầng 6, Tầng 7 rồi Tầng 8 — <strong>năm chuyến đi rời rạc</strong> qua đường mạng 4G chập chờn! Trong kiến trúc phần mềm, đây là kiểu lỗi <strong>chatty client (client gọi lắt nhắt nhiều lượt)</strong>:</p>
<ul>
  <li><strong>Độ trễ nhân lên trên mạng di động:</strong> Mỗi lượt đi-về (round-trip) qua 4G tốn thêm hàng chục tới hàng trăm mili-giây chi phí sóng radio và bắt tay TCP/TLS, đặc biệt tệ nếu request sau phải chờ kết quả của request trước (thác nước tuần tự).</li>
  <li><strong>Mã frontend bị trói chặt vào sơ đồ nội bộ:</strong> Cả app di động React Native lẫn web Next.js đều phải nhớ 5 đường dẫn service, 5 kiểu báo lỗi và tự ghép dữ liệu. Khi đội backend tách <code>equipment-service</code> thành hai service nhỏ hơn, cả web lẫn mobile cùng vỡ.</li>
  <li><strong>Rò rỉ dữ liệu và tốn băng thông (over-fetching — lấy thừa dữ liệu):</strong> Mỗi microservice nội bộ trả nguyên cục dữ liệu đầy đủ (lịch sử chỉnh sửa, đơn giá vận hành nội bộ, mã kệ kho) vì nó không biết ai đang xem màn hình nào.</li>
</ul>

<h4>Gộp lời gọi ở phía server giải quyết ra sao — và vì sao <code>Promise.all</code> ngây thơ là cái bẫy</h4>
<p>Chuyển năm lời gọi đó vào một tầng gộp (aggregator) đặt ngay sau sảnh lễ tân làm bức tranh đổi hẳn. Bên trong mạng Docker nội bộ hay mạng LAN cụm máy chủ, độ trễ giữa các service thấp hơn rất nhiều so với một vòng đi-về qua mạng 4G. Thay vì điện thoại bắn năm lượt qua 4G, điện thoại chỉ gửi <strong>ĐÚNG MỘT request HTTP</strong>, rồi tầng gộp toả tia (fan-out — phát song song nhiều nhánh) gọi cả năm service <strong>cùng lúc</strong> trong mạng nội bộ:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">1 lượt từ Client</span><span class="lz-d">App di động chỉ gửi <strong>một</strong> request: <code>GET /mobile-bff/labs/LAB-AI-01/summary</code> tới Kong.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm vé ở Kong</span><span class="lz-d">Kong kiểm JWT/API key (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a>), giới hạn lượt gọi (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>), xoá header giả mạo rồi chuyển sang BFF/tầng gộp.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Toả tia song song</span><span class="lz-d">Tầng gộp gọi đồng thời cả 5 service nội bộ bằng <code>Promise.allSettled</code> kèm ngân sách <code>AbortSignal.timeout()</code> riêng từng nhánh.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Phân loại &amp; gọt dữ liệu</span><span class="lz-d">Service <strong>bắt buộc</strong> (phòng, lịch đặt, thiết bị) phải sống; service <strong>tuỳ chọn</strong> (IoT, thông báo) chậm hoặc lỗi thì hạ về <code>null</code> có báo rõ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">1 gói gọn trả về</span><span class="lz-d">Trả <code>200 OK</code> kèm <code>X-Partial-Degradation: true</code> (nếu có nhánh suy giảm) trong một gói JSON gọn (Demo 1: 45 ms thay vì 170 ms tuần tự).</span></div>
</div>

<p>Hãy để ý cái bẫy rất nhiều sinh viên dính ngay lần đầu tự viết endpoint gộp trong đồ án nhóm: sự khác biệt giữa <strong><code>await</code> tuần tự</strong>, <strong><code>Promise.all</code></strong> và <strong><code>Promise.allSettled</code></strong>:</p>
<ul>
  <li><strong><code>await</code> tuần tự</strong> cộng dồn thời gian cả năm tầng: <code>25 + 35 + 30 + 40 + 20 = 150 ms+</code> (Demo 1 đo thật ra <strong>170 ms</strong>).</li>
  <li><strong><code>Promise.all</code> (được ăn cả, ngã về không)</strong> kéo độ trễ khi khoẻ xuống bằng nhánh chậm nhất (~45 ms), <em>nhưng</em> lại kéo tụt độ sẵn sàng của cả màn hình! Phép tính nhẩm (giả sử 5 service lỗi độc lập nhau và mỗi service đạt 99% uptime): xác suất cả 5 cùng sống một lúc rơi xuống khoảng <code>0,99^5 ≈ 95,1%</code> (bạn thử tự tính với 10 service: <code>0,99^10</code> xem nó tụt sâu cỡ nào!). Tệ hơn nữa, nó hỏng theo hai tình huống riêng biệt: (1) khi một nhánh tuỳ chọn như <code>notification-service</code> báo lỗi <code>500</code>, <code>Promise.all</code> ngắt tức thì (fail-fast sau 24 ms ở Demo 1), vứt sạch kết quả khoẻ mạnh của 3 service chính và trả màn hình trắng <strong><code>502 Bad Gateway</code></strong> cho sinh viên; (2) khi một nhánh tuỳ chọn như <code>iot-service</code> bị treo (900 ms hoặc treo vô hạn) mà không đặt timeout riêng từng nhánh, <code>Promise.all</code> KHÔNG tự trả 502 ngay — nó bắt cả màn hình chờ hết 900 ms hoặc treo luôn tới khi gateway cắt. Cả hai lỗi đều do thiếu <code>Promise.allSettled</code> và timeout riêng từng nhánh.</li>
  <li><strong><code>Promise.allSettled</code> + timeout từng nhánh + phân loại Bắt buộc (critical) vs. Tuỳ chọn (optional)</strong> giữ màn hình sống khoẻ: khi <code>iot-service</code> treo 900 ms và <code>notification-service</code> chết 500, Demo 1 vẫn cắt gọn nhánh IoT ở mốc 180 ms và trả <strong><code>200 OK</code> sau 182 ms</strong> với đủ thông tin phòng, lịch đặt, thiết bị, kèm danh sách <code>degradedServices</code> báo rõ hai ô phụ đang tạm thiếu. Chỉ khi nhánh <em>bắt buộc</em> (như <code>rooms-service</code>) sập thì tầng gộp mới trả <code>503 Service Unavailable</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — nhồi logic gọi gộp 5 service vào thẳng plugin của Kong, hoặc gộp bằng <code>Promise.all</code> mà không đặt timeout từng nhánh.</strong> Bản mã nguồn mở <strong><code>kong:3.9</code></strong> được thiết kế để chuyển tiếp 1 request vào → 1 service phía sau với chi phí cực thấp; nó KHÔNG có plugin khai báo sẵn để gộp JSON từ nhiều service. Cố nhét 5 lời gọi HTTP fan-out, fallback và ghép JSON vào đoạn Lua dài ngoằng trong <code>pre-function</code>/<code>post-function</code> của Kong sẽ biến quầy lễ tân thành một &quot;Smart Gateway&quot; (cổng thông minh phình to) khó kiểm thử và dễ sập (nhớ lại <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">Bài 4.1</a>). Hãy viết tầng gộp bằng Node.js/TypeScript hoặc Spring Boot đứng sau Kong, và LUÔN tách nhánh bắt buộc/tuỳ chọn bằng <code>Promise.allSettled</code> kèm timeout từng nhánh (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Bài 4.3</a>).</p></div>

<h3>2. Mẫu Backend-for-Frontend (BFF): Web khác Mobile ở đâu, và vì sao một API chung làm khổ cả hai?</h3>
<p>Sau khi dựng xong một tầng gộp dùng chung, khoảng nửa năm sau đội dự án đụng ngay rắc rối thứ hai. Giả sử LabFlow giờ có hai loại ứng dụng rất khác nhau cùng gọi vào tầng gộp đó:</p>
<ul>
  <li><strong>Web quản trị (Next.js / React trên máy tính, mạng Wi-Fi):</strong> Nhân viên quản lý lab cần bảng đầy đủ 12 lượt đặt phòng, mã sinh viên và mục đích sử dụng, phiên bản firmware từng bộ kit, mô tả HTML dài, ảnh 4K, và (với quyền admin) cả chi phí vận hành theo giờ — đăng nhập bằng <code>HttpOnly</code> cookie hoặc JWT quản trị.</li>
  <li><strong>App di động sinh viên (React Native / iOS / Android trên 4G):</strong> Sinh viên đang đi bộ tới phòng lab chỉ cần một thẻ gọn: tên phòng, trạng thái trống/bận, ảnh thu nhỏ 320px WebP, 3 khung giờ gần nhất và tổng số kit còn trống — dùng Bearer JWT, và nhớ từ <a href="/courses/api-design/learn?lessonSlug=api-4-4-app-di-dong">API Design 4.4</a> rằng các bản app cũ vẫn nằm trên điện thoại sinh viên hàng tháng trời!</li>
</ul>
<p>Nếu ép cả hai cùng gọi một endpoint &quot;dùng chung cho mọi nhà&quot; (<code>GET /api/v1/labs/LAB-AI-01/full</code>), kết cục là cả hai đều khổ: điện thoại phải tải tận <strong>6.503 byte</strong> (chứa cả lịch sử kiểm toán, 12 dòng lịch đặt, thậm chí lọt cả trường chi phí nội bộ!) rồi vứt bỏ tới 95% số đó; trong khi mỗi lần đội Web muốn đổi tên một cột trên bảng điều khiển, họ lại nơm nớp sợ làm vỡ app di động bản cũ đang nằm trên máy sinh viên.</p>

<h4>Mẫu Backend-for-Frontend (BFF — Sam Newman, <em>Building Microservices</em>)</h4>
<p>Mẫu <strong>Backend-for-Frontend (BFF — backend riêng cho từng trải nghiệm giao diện)</strong> do Sam Newman đặt tên và phổ biến trong sách <em>Building Microservices</em> (cùng câu chuyện áp dụng nổi tiếng tại SoundCloud khi mở rộng web và di động) giải quyết triệt để bài toán này bằng một ý tưởng rất thẳng: <strong>mỗi trải nghiệm khách hàng khác nhau có một bộ chuyển đổi backend mỏng của riêng mình</strong>. Trở lại toà nhà văn phòng: thay vì bắt một cô lễ tân ở sảnh phải tự đóng cả cuốn hồ sơ 20 trang cho khách ngồi máy tính lẫn chiếc thẻ bỏ túi cho khách đi bộ, ta đặt ngay sau quầy lễ tân Kong một <strong>trợ lý Web (<code>web-bff</code>)</strong> và một <strong>trợ lý Mobile (<code>mobile-bff</code>)</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Client (Web / Mobile / Đối tác)</span><span class="lz-v">Web quản trị Next.js gọi <code>/web-bff/*</code>; App di động gọi <code>/mobile-bff/*</code>; Đối tác ngoài gọi <code>/public/v1/*</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Edge API Gateway (Kong 3.9 OSS)</span><span class="lz-v"><strong>Cửa vào duy nhất</strong> cho các việc dùng chung toàn hệ: chấm dứt TLS, kiểm JWT/API key, rate limiting theo gói, CORS, giới hạn cỡ body, xoá header <code>X-Consumer-*</code> giả mạo và chia đường tới đúng BFF.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Tầng BFF riêng (Node.js / Spring)</span><span class="lz-v"><strong><code>web-bff</code></strong> (đội Web quản lý: bảng desktop đầy đủ, đổi cookie ↔ JWT) và <strong><code>mobile-bff</code></strong> (đội Mobile quản lý: JSON bỏ túi 339 B, nhỏ hơn <strong>94,8%</strong> trong Demo 2; đồng thời có thể giữ tương thích ngược cho bản app cũ như bạn sẽ tự viết ở bước Thực hành 3).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Microservice lõi (Tầng nghiệp vụ)</span><span class="lz-v"><code>rooms-service</code> (Node.js), <code>booking-service</code> (Spring Boot), <code>equipment-service</code>, <code>iot-service</code>, <code>notification-service</code>. Giữ <strong>logic nghiệp vụ thật &amp; CSDL</strong>; hoàn toàn không biết gì về bố cục web hay mobile!</span></div>
</div>

<h4>So sánh trực tiếp Web BFF và Mobile BFF</h4>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Web BFF (<code>web-bff</code>)</th><th>Mobile BFF (<code>mobile-bff</code>)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mục tiêu chính</strong></td><td>Bảng biểu rộng, nhiều khung thông tin, phân trang, sắp xếp cho màn hình lớn.</td><td>Ít round-trip nhất, gói JSON siêu nhẹ qua 4G, ít tốn pin và CPU giải mã.</td></tr>
    <tr><td><strong>Kích thước gói (Demo 2)</strong></td><td><code>3.442 B</code> (đủ 12 dòng lịch đặt, bảng thiết bị, kèm chi phí nếu <code>role=admin</code>).</td><td><code>339 B</code> (<strong>giảm 94,8%</strong> so với gọi thẳng 3 service lõi; chỉ lấy 3 slot gần nhất + thumbnail).</td></tr>
    <tr><td><strong>Kiểu xác thực</strong></td><td>Thường làm cầu nối đổi cookie phiên <code>HttpOnly</code> của trình duyệt ↔ JWT nội bộ (tránh lộ token ra JS).</td><td>Thường dùng Bearer JWT + refresh token; dựa vào Kong kiểm chữ ký và truyền danh tính tin cậy xuống.</td></tr>
    <tr><td><strong>Nhịp phát hành</strong></td><td>Deploy cùng lúc với frontend web (sửa và lên production trong vài phút).</td><td>Phải giữ tương thích ngược với nhiều bản app iOS/Android cũ vẫn còn chạy trên máy người dùng.</td></tr>
    <tr><td><strong>Ai sở hữu mã nguồn?</strong></td><td>Đội Web (thường viết bằng TypeScript/Node.js hoặc tầng server của Next.js).</td><td>Đội Mobile (có thể viết bằng Node.js/TypeScript hoặc Kotlin/Spring, deploy độc lập với đội Web).</td></tr>
  </tbody>
</table>

<h4>Cách BFF nhận danh tính tin cậy &amp; bẫy rò rỉ cache biên trước BFF</h4>
<p>Nói gọn &quot;BFF tin header Kong gắn xuống&quot; sẽ rất nguy hiểm nếu thiếu hai kỷ luật bắt buộc. Thứ nhất, <strong>danh tính tin cậy đến từ đâu?</strong> BFF TUYỆT ĐỐI không tin header <code>X-Consumer-Role</code> trần do client tự gửi lên. Chỉ có hai cách an toàn: (a) Kong xác thực chứng chỉ (<code>key-auth</code>/<code>jwt</code> + <code>acl</code>), xoá sạch mọi header giả mạo rồi tự ghi đè lại trước khi chuyển qua <strong>mạng riêng</strong> mà Internet không chạm trực tiếp được (lưu ý: <code>key-auth</code> của Kong chỉ tự gắn <code>X-Consumer-Username</code>/<code>X-Consumer-ID</code> còn <code>acl</code> gắn <code>X-Consumer-Groups</code>, chứ Kong KHÔNG có sẵn <code>X-Consumer-Role</code> — bạn phải cấu hình <code>request-transformer</code> để gắn hoặc cho BFF đọc <code>X-Consumer-Groups</code>); HOẶC (b) Kong kiểm chữ ký JWT ở biên rồi chuyển tiếp token đã ký để BFF tự đọc claim (<code>sub</code>, <code>role</code>) từ JWT đã verify.</p>
<p>Thứ hai, <strong>cẩn thận bẫy rò rỉ dữ liệu khi đặt <code>proxy-cache</code> trước BFF!</strong> Nếu BFF trả JSON khác nhau theo quyền hoặc phiên bản app (ví dụ trả <code>internalCostPerHourVnd</code> cho <code>admin</code> nhưng giấu với <code>student</code>), cache biên cấu hình ẩu có thể trả nhầm bản JSON đã cache của admin cho sinh viên! Trong <code>proxy-cache</code> của Kong, khoá cache <strong>mặc định đã tính consumer đã xác thực</strong> khi route có bật <code>key-auth</code>/<code>jwt</code>, nên các consumer khác nhau (mỗi consumer gắn với route và nhóm ACL riêng) đã không đè cache của nhau. Tuyệt đối <strong>không</strong> đưa header vai trò được tiêm xuống upstream như <code>X-Consumer-Role</code> vào <code>vary_headers</code>: <code>proxy-cache</code> đọc <code>vary_headers</code> từ header client gửi lên (trước khi <code>request-transformer</code> sửa header gửi xuống upstream), nên đưa <code>X-Consumer-Role</code> vào đó sẽ làm khoá cache phụ thuộc giá trị giả mạo do client tự đặt chứ không tách cache theo vai trò thật! Thay vào đó, chỉ đưa vào <code>vary_headers</code> các header hiển thị hợp lệ từ phía client như <code>X-App-Version</code> (chẳng hạn trên route công khai không có <code>key-auth</code>, hoặc khi một consumer dùng chung phục vụ nhiều phiên bản app di động). Còn với màn hình riêng tư theo từng người dùng hoặc nhiều vai trò dưới một consumer dùng chung, <strong>KHÔNG</strong> gắn <code>proxy-cache</code> vào route đó (hoặc đặt tường minh <code>cache_control: true</code>, vì mặc định <code>proxy-cache</code> của Kong có <code>cache_control: false</code> nên sẽ bỏ qua header <code>Cache-Control</code> do upstream trả về). Gửi thêm <code>Cache-Control: private, no-store</code> để CDN và trình duyệt cũng không cache, và chỉ cache các phần dữ liệu công khai trong Redis bên trong BFF:</p>

<pre><code class="language-yaml"><span class="tok-comment"># Trích mẫu: proxy-cache của Kong 3.9 OSS tách khoá theo consumer (mặc định) và X-App-Version (chưa chạy trên máy soạn)</span>
- name: proxy-cache
  config:
    request_method: [&quot;GET&quot;]
    response_code: [200]
    content_type: [&quot;application/json&quot;]
    vary_headers: [&quot;X-App-Version&quot;]
    cache_ttl: 15
    strategy: memory</code></pre>

<h4>Ranh giới vàng: việc nào để ở Kong, việc nào để ở BFF, việc nào giữ ở Service lõi?</h4>
<p>Đây là câu trả lời &quot;ăn điểm&quot; rất cao khi phỏng vấn thực tập lẫn backend developer:</p>
<ul>
  <li><strong>Edge API Gateway (Kong):</strong> Các bài toán hạ tầng cắt ngang (cross-cutting) giống nhau cho <em>mọi</em> kênh — TLS, chia route theo đường dẫn/host, kiểm API key/JWT, CORS tập trung (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Bài 4.3</a>), giới hạn lượt gọi qua Redis (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>), giới hạn cỡ body (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Bài 3.4</a>), và log/chỉ số (Chương 5).</li>
  <li><strong>Tầng BFF (<code>web-bff</code> / <code>mobile-bff</code>):</strong> CHỈ điều phối hiển thị — gọi song song 2–5 service, xử lý fallback nhánh phụ, gọt/đổi tên trường cho đúng màn hình và chuẩn hoá mã lỗi cho UI.</li>
  <li><strong>Microservice lõi:</strong> Toàn bộ quy tắc nghiệp vụ, giao dịch CSDL, tính tiền/hạn mức và kiểm tra quyền sở hữu dữ liệu khi ghi.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — nhân bản logic nghiệp vụ vào trong BFF, hoặc đẻ ra &quot;mỗi thiết bị một BFF&quot; khi nhóm còn nhỏ.</strong> Thứ nhất, TUYỆT ĐỐI không viết thuật toán kiểm tra trùng lịch phòng hay tính phí mượn thiết bị trong <code>web-bff</code> rồi copy sang <code>mobile-bff</code> — chỉ một tháng sau, Web và Mobile sẽ báo hai kết quả trái ngược nhau! Hãy giữ BFF <strong>mỏng</strong> (chỉ gộp và gọt dữ liệu). Thứ hai, đừng vội tách thành <code>ios-bff</code>, <code>android-bff</code>, <code>ipad-bff</code> nếu trải nghiệm giống hệt nhau — thông thường chỉ cần <em>một</em> <code>mobile-bff</code> chung cho cả iOS lẫn Android, và với dự án cá nhân hay monolith nhỏ thì bạn cần <strong>không</strong> container BFF riêng nào cả!</p></div>

<div class="note-ct"><strong>Nhìn thẳng vào kiến trúc thật của <code>cuongthai.com</code> (biết khi nào KHÔNG nên vẽ thêm BFF):</strong> Trên <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose trên MỘT VPS 6 GB RAM gồm Next.js + Express + PostgreSQL + Redis), backend là một ứng dụng Express thống nhất chứ không tách thành nhiều microservice độc lập, và bản thân Next.js đã có thể gom dữ liệu phía server cho giao diện web khi cần. Nếu lúc này dựng thêm 2 container <code>web-bff</code> và <code>mobile-bff</code> riêng trên cùng VPS 6 GB RAM đó thì chỉ tốn thêm RAM, thêm chặng mạng và thêm thứ phải deploy mà không giải quyết nỗi đau nào! BFF chỉ thật sự đáng giá khi bạn có <em>nhiều service độc lập phía sau</em> VÀ <em>nhiều kênh giao diện khác biệt</em> do các nhánh/đội phát triển với nhịp độ khác nhau — bạn sẽ học sâu hơn về góc nhìn kiến trúc tổng thể ở khoá <a href="/courses/software-architecture">Software Architecture</a>.</div>

<h3>3. GraphQL Gateway — gộp dữ liệu do client tự chọn, sức mạnh thật và ba cái bẫy chết người</h3>
<p>Nhìn lại mô hình REST BFF ở trên. Mỗi lần đội Mobile muốn hiện thêm đúng một trường (chẳng hạn <code>building</code> — tên toà nhà) lên thẻ phòng, họ phải sửa code <code>mobile-bff</code>, mở PR và deploy lại. Nếu công ty bạn có tới năm giao diện khác nhau (Web, iOS, Android, màn hình kiosk đặt ở sảnh, cổng đối tác) và hàng chục màn hình đổi bố cục mỗi tuần thì sao?</p>
<p>Đó là lúc <strong>GraphQL Gateway (cổng gộp đồ thị GraphQL)</strong> xuất hiện. Bạn đã biết cú pháp truy vấn GraphQL và cách so sánh nó với REST/gRPC ở <a href="/courses/api-design/learn?lessonSlug=api-7-4-khac">API Design 7.5</a>. Ở góc nhìn của <strong>tầng gateway</strong>, GraphQL Gateway đóng vai một <strong>BFF linh hoạt do client tự kê đơn</strong> đứng sau Kong:</p>
<ul>
  <li><strong>Một sơ đồ đồ thị thống nhất phủ lên nhiều service (Schema Stitching &amp; Federation):</strong> Trong hệ microservice, mỗi service chỉ giữ một mảnh dữ liệu của riêng nó — <code>rooms-service</code> giữ kiểu <code>Room</code>, <code>booking-service</code> giữ <code>Booking</code>, còn <code>users-service</code> giữ <code>User</code>. <strong>Schema Stitching</strong> (tự nối các schema lại ở cổng) và <strong>Federation</strong> (mỗi service xuất bản một đồ thị con khai báo để bộ điều phối ghép tự động — ví dụ <strong>Apollo Router</strong> là dịch vụ cổng GraphQL chuyên chạy mô hình Federation đó) hợp nhất các mảnh này thành một đồ thị duy nhất tại <code>/graphql</code>.</li>
  <li><strong>Không lấy thừa, không gọi thiếu trên ĐÚNG MỘT endpoint:</strong> Giống tờ <em>phiếu chọn món tự tích</em> thay vì thực đơn combo cố định: Mobile chỉ tích <code>{ room { name capacity } }</code> và nhận đúng gói <strong>65 byte</strong> chỉ chạm <code>rooms-service</code> (Demo 3 Pha 1). Web tích thêm <code>building</code> và <code>bookings { slot user { name } }</code> trên cùng URL đó và nhận đủ cây dữ liệu trong một lượt gọi.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Cửa biên Kong</span><span class="lz-d">Chấm dứt TLS, kiểm JWT/API key, chạy <code>request-size-limiting</code> và rate limit thô theo IP trước khi đẩy <code>POST /graphql</code> vào trong.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phân tích AST &amp; Chặn sớm</span><span class="lz-d">GraphQL Gateway phân tích chuỗi truy vấn thành <strong>AST (Abstract Syntax Tree — cây cú pháp mô tả cấu trúc lồng nhau của câu truy vấn)</strong> rồi kiểm <strong>Độ sâu</strong>, <strong>Số alias</strong> và <strong>Điểm phức tạp</strong> — chặn ngay truy vấn phá hoại với <strong>0 lượt chạm service</strong>!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gọi gộp lô (DataLoader)</span><span class="lz-d">Các resolver gọi xuống microservice kèm <strong>DataLoader</strong> gom lô theo từng request (<code>/users?ids=u1,u2,...</code>) để 8 booking chỉ tốn <strong>1</strong> lượt gọi thay vì 8 (tránh N+1).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Trả đúng trường cần</span><span class="lz-d">Trả đúng các trường JSON client đã tích (và có thể trả mảng <code>errors</code> đi kèm <code>data</code> khi một nhánh phụ lỗi).</span></div>
</div>

<h4>Ba cái bẫy production thật sự khi vận hành GraphQL Gateway</h4>
<ol>
  <li><strong>Mất cơ chế HTTP Cache / CDN / Kong <code>proxy-cache</code> mặc định:</strong> Vì hầu hết truy vấn GraphQL gửi qua <strong><code>POST /graphql</code></strong> với nội dung câu hỏi nằm trong JSON body, mọi tầng cache chuẩn HTTP (cache trình duyệt, Cloudflare CDN, và plugin <code>proxy-cache</code> của Kong 3.9 OSS đã học ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Bài 4.2</a> vốn cache <code>GET</code>/<code>HEAD</code> theo URL) đều trả <strong><code>BYPASS</code></strong>! Để lấy lại cache biên với GraphQL, các đội dùng <strong>Persisted Queries (APQ — truy vấn đăng ký sẵn theo mã băm)</strong>: thay vì gửi cả đoạn chữ truy vấn trong body <code>POST</code>, client gửi mã băm ngắn của truy vấn đã đăng ký trên URL dạng <code>GET /graphql?extensions=...hash...</code> để CDN và một route <code>GET /graphql</code> gắn <code>proxy-cache</code> ở Kong (xem cấu hình ở Mục 4) có thể cache theo URL — hoặc tự dựng tầng cache Redis ngay trong GraphQL Gateway.</li>
  <li><strong>Bùng nổ N+1 phía sau cổng:</strong> Trong REST BFF, bạn nhìn thấy rõ từng dòng <code>fetch()</code>. Còn trong GraphQL, hàm resolver lồng nhau kiểu <code>Booking.user</code> tự chạy lặp lại cho <em>mỗi phần tử booking</em>: một phòng có 8 lịch đặt sẽ làm resolver ngây thơ bắn tới <code>1 (room) + 1 (bookings) + 8 (users) = 10</code> lời gọi HTTP nội bộ (Demo 3 Pha 2)! Nếu có 50 lịch đặt, 1 lượt mở trang nổ thành 52 lời gọi nội bộ. Thuốc giải bắt buộc là mẫu <strong>DataLoader</strong> (gom lô và khử trùng trong phạm vi một request) đi kèm endpoint lấy theo danh sách (<code>GET /users?ids=...</code>) ở microservice — Demo 3 cắt gọn từ 10 lượt xuống còn đúng <strong>3 lượt</strong>!</li>
  <li><strong>Bộ đếm rate limit theo số request HTTP của Kong bị &quot;mù&quot; (Alias, Lồng sâu &amp; Độ phức tạp):</strong> Plugin <code>rate-limiting</code> của Kong chỉ đếm <em>số request HTTP</em> (ví dụ 5 request/phút) — nó không mở body JSON của <code>POST /graphql</code> ra xem bên trong yêu cầu nặng tới đâu. Điều đó mở ra ba mũi tấn công nằm gọn trong <strong>MỘT</strong> request HTTP duy nhất:
    <ul>
      <li><strong>Khuếch đại bí danh (Alias Amplification):</strong> GraphQL cho phép đổi tên trường bằng alias để gọi lặp lại cùng một trường nhiều lần mà không trùng tên key JSON — ví dụ: <code>{ a1: room { name } a2: room { name } ... a20: room { name } }</code>. Kong đếm đó là &quot;1 request HTTP&quot;, nhưng GraphQL Gateway không có chốt chặn sẽ bắn đủ <strong>20 lượt gọi</strong> xuống <code>rooms-service</code>!</li>
      <li><strong>Lồng vòng lặp sâu (Deep Cyclic Nesting):</strong> Nếu các kiểu dữ liệu trỏ chéo sang nhau, kẻ xấu có thể gửi câu truy vấn sâu 7 tầng dạng <code>{ room { bookings { user { room { bookings { user { name } } } } } } }</code> làm khối lượng công việc phình to theo cấp số nhân.</li>
      <li><strong>Độ phức tạp không giới hạn (Unbounded Complexity):</strong> Ngay cả khi ít alias và không quá sâu, việc chọn đồng thời nhiều trường danh sách lồng nhau vẫn ngốn CPU gấp nhiều lần trường đơn giản — nên cổng GraphQL phải chấm điểm độ phức tạp cho từng trường và chặn ngay khi vượt ngân sách.</li>
    </ul>
  </li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 Request HTTP</span><span class="lz-t">Kẻ xấu nhét 20 Alias</span><span class="lz-d">1 gói <code>POST /graphql</code> chứa <code>a1: room { ... }</code> kéo dài tới <code>a20: room { ... }</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Điểm mù ở Kong</span><span class="lz-t">Đếm là &quot;1 Request&quot;</span><span class="lz-d">Bộ đếm HTTP chỉ trừ đúng 1 lượt (<code>RateLimit-Remaining: 1/5</code> ở Demo 3) rồi cho qua.</span></div>
  <div class="lz-step"><span class="lz-k">GraphQL không chốt</span><span class="lz-t">Bung cả 20 Alias</span><span class="lz-d">Vì không chặn số alias/điểm phức tạp trên AST, resolver chạy vòng lặp cho cả 20 nhánh gốc.</span></div>
  <div class="lz-step"><span class="lz-k">20× Tải Upstream</span><span class="lz-t">Backend lãnh đủ</span><span class="lz-d"><code>rooms-service</code> ăn trọn <strong>20 lượt gọi HTTP</strong> từ 1 request — bật chốt AST là chặn về <strong>0 lượt</strong>!</span></div>
</div>

<h4>Bảng quyết định: Định tuyến trực tiếp vs. REST BFF vs. GraphQL Gateway</h4>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Định tuyến thẳng (chỉ dùng Kong)</th><th>Kong + REST BFF (Web / Mobile)</th><th>Kong + GraphQL Gateway</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Hợp nhất khi nào?</strong></td><td>Monolith, API công khai CRUD, 1 route ứng với 1 microservice.</td><td>Nhiều microservice phục vụ 2–3 giao diện tách biệt (Web + Mobile) có đội sở hữu rõ.</td><td>Nhiều microservice + rất nhiều màn hình/client thay đổi trường dữ liệu liên tục.</td></tr>
    <tr><td><strong>Cache HTTP / Kong <code>proxy-cache</code></strong></td><td>Tự nhiên, cấu hình vài dòng (URL <code>GET</code>).</td><td>Tự nhiên, cấu hình vài dòng (<code>GET /mobile-bff/...</code>).</td><td>Khó mặc định (<code>POST /graphql</code> bỏ qua HTTP cache trừ khi dùng Persisted Queries qua <code>GET</code>).</td></tr>
    <tr><td><strong>Gọt payload theo màn hình</strong></td><td>Cố định theo service gốc (dễ lấy thừa).</td><td>May đo chính xác theo từng kênh (nhẹ nhất, kiểm soát schema chặt).</td><td>Client tự tích trường cần lấy mà không cần deploy lại backend.</td></tr>
    <tr><td><strong>Rate limit &amp; bảo mật</strong></td><td>Đếm req/phút ngay ở Kong là đủ.</td><td>Đếm req/phút theo từng route BFF ở Kong.</td><td>Bắt buộc có <strong>cả</strong> giới hạn biên ở Kong LẪN chặn độ sâu/alias/điểm phức tạp (OWASP API4:2023).</td></tr>
    <tr><td><strong>Độ phức tạp vận hành</strong></td><td>Thấp nhất.</td><td>Vừa phải (1–2 service Node/Spring gọn nhẹ).</td><td>Cao nhất (quản trị schema, kiểm soát N+1 bằng DataLoader, bắt lỗi khi HTTP vẫn hay trả <code>200</code> kèm <code>errors</code>).</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 3 — đặt GraphQL Gateway sau bộ đếm HTTP rate limit ngây thơ của Kong mà KHÔNG bật chốt chặn độ sâu, alias và độ phức tạp (và tưởng <code>proxy-cache</code> sẽ cache được <code>POST /graphql</code>).</strong> Ngay cả khi Kong siết cứng <code>5 request/phút</code>, Demo 3 Pha 3 chứng minh CHỈ MỘT request HTTP chứa 20 alias vẫn tạo ra <strong>20 lượt gọi xuống service</strong> trong khi Kong báo <code>RateLimit-Remaining: 1/5</code>! Đồng thời cần nhớ: bản mã nguồn mở <strong><code>kong:3.9</code></strong> KHÔNG tích hợp sẵn plugin đọc và tính điểm độ phức tạp câu truy vấn GraphQL — bạn BẮT BUỘC cài chốt chặn max depth, max aliases, complexity budget và ưu tiên Persisted Queries ngay trong tầng GraphQL Gateway, còn Kong ở ngoài làm tốt việc kiểm TLS, JWT, <code>request-size-limiting</code> và chặn IP thô.</p></div>

<h3>4. Chạy thử từng bước: tự tay chạy cả 3 mô hình bằng Node.js + cấu hình Kong 3.9 OSS</h3>
<p>Cả ba demo dưới đây đều chạy hoàn toàn cục bộ trên <code>127.0.0.1</code> bằng mô-đun có sẵn của Node.js 22+ (<code>node:http</code>, <code>fetch</code>, <code>AbortSignal.timeout</code>) trong dải cổng của khoá (<code>21411–21435</code>), không cần cài thêm gói npm nào. Mọi khối <code>.out</code> được chép nguyên văn từ một lần chạy thật trên máy soạn (macOS arm64, <strong>Node v26.8.1</strong> — các con số mili-giây có thể chênh nhẹ trên máy của bạn).</p>

<h4>Demo 1 — Gộp 5 microservice LabFlow: Tuần tự vs. <code>Promise.all</code> vs. <code>Promise.allSettled</code> suy giảm có kiểm soát</h4>
<p>Tệp <code>chay/api-gateway-4-4-bff-gop/01-gop-5-service-va-suy-giam.mjs</code> bật 5 service giả lập LabFlow (<code>:21411–:21415</code>) đứng sau tầng gộp (<code>:21416</code>). Trong tệp mã, <code>UPSTREAMS</code> là mảng 5 đối tượng cấu hình <code>{ key, url, critical, timeoutMs }</code>: <code>room</code>, <code>bookings</code>, <code>equipment</code> mang cờ <code>critical: true</code> (<code>timeoutMs: 250</code>), còn <code>iot</code> và <code>notifications</code> mang cờ <code>critical: false</code> (<code>timeoutMs: 180</code>). Hàm trợ giúp <code>fetchJsonWithTimeout(url, timeoutMs)</code> bọc <code>fetch(url, { signal: AbortSignal.timeout(timeoutMs) })</code>, ném lỗi <code>Error(&#39;HTTP_&lt;status&gt;&#39;)</code> khi mã không phải 2xx và ném <code>TimeoutError</code> khi quá thời hạn từng nhánh:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-4-4-bff-gop/01-gop-5-service-va-suy-giam.mjs</span>
<span class="tok-comment">// Gọi song song kèm AbortSignal.timeout riêng từng nhánh và phân loại bắt buộc / tuỳ chọn</span>
const settled = await Promise.allSettled(
  UPSTREAMS.map((u) =&gt; fetchJsonWithTimeout(u.url, u.timeoutMs))
);
const out = {};
const degraded = [];

for (let i = 0; i &lt; UPSTREAMS.length; i++) {
  const u = UPSTREAMS[i];
  const item = settled[i];
  if (item.status === &#39;fulfilled&#39;) {
    out[u.key] = item.value.data;
  } else {
    const reason = item.reason?.name === &#39;TimeoutError&#39; ? &#39;timeout&#39; : item.reason?.message;
    if (u.critical) {
      res.writeHead(503, { &#39;content-type&#39;: &#39;application/json&#39; });
      return res.end(JSON.stringify({ error: &#39;critical_service_unavailable&#39;, failedService: u.key, reason }));
    }
    out[u.key] = null;
    degraded.push({ service: u.key, reason });
  }
}</code></pre>

<p>Chạy <code>node chay/api-gateway-4-4-bff-gop/01-gop-5-service-va-suy-giam.mjs</code> — kết quả đo thật:</p>
<div class="out">=== PHA 1: CA 5 SERVICE KHOE MANH (1 man hinh can du lieu tu 5 service) ===
Tuan tu (sequential)       -&gt; HTTP 200 | total=170ms | keys=room,bookings,equipment,iot,notifications
Song song (parallel)       -&gt; HTTP 200 | total=45ms | degraded=false | tempC=24.3

=== PHA 2: IOT TREO 900ms + NOTIFICATIONS LOI 500 (2 service KHONG BAT BUOC) ===
Promise.all (khong fallback) -&gt; HTTP 502 | total=24ms | body={&quot;error&quot;:&quot;aggregation_failed_all_or_nothing&quot;,&quot;reason&quot;:&quot;HTTP_500&quot;}
Promise.allSettled + timeout -&gt; HTTP 200 | total=182ms | partial=true
  room=Phong AI &amp; Robotics 01 | slots=2 | kits=12
  degradedServices=[{&quot;service&quot;:&quot;iot&quot;,&quot;reason&quot;:&quot;timeout&quot;},{&quot;service&quot;:&quot;notifications&quot;,&quot;reason&quot;:&quot;HTTP_500&quot;}]

=== PHA 3: ROOMS-SERVICE (BAT BUOC) SAP 503 ===
Promise.allSettled (critical fail) -&gt; HTTP 503 | total=42ms | body={&quot;error&quot;:&quot;critical_service_unavailable&quot;,&quot;failedService&quot;:&quot;room&quot;,&quot;reason&quot;:&quot;HTTP_503&quot;}</div>

<p><strong>Đọc kỹ các con số:</strong> Ở Pha 1, gọi song song rút độ trễ từ <strong>170 ms → 45 ms</strong> (nhanh gần gấp 3,8 lần) chỉ bằng 1 lượt từ client. Sang Pha 2, IoT treo 900 ms còn Thông báo lỗi <code>500</code> sau ~20 ms: <code>Promise.all</code> ngắt nhanh ở mốc <strong>24 ms</strong> do lỗi 500 từ Thông báo và làm sập trắng cả trang bằng <code>502</code> (còn nếu Thông báo khoẻ mà chỉ có IoT treo không timeout, <code>Promise.all</code> sẽ bắt cả màn hình chờ đủ 900 ms hoặc treo tới khi hết giờ!). Ngược lại, <code>Promise.allSettled</code> nuốt gọn lỗi 500 của Thông báo, cắt IoT đúng mốc 180 ms và vẫn trả <code>200 OK</code> sau <strong>182 ms</strong> (<code>partial=true</code>) với đủ thông tin phòng, lịch đặt, bộ kit kèm danh sách hai nhánh đang suy giảm. Đến Pha 3, khi service bắt buộc <code>rooms-service</code> thật sự chết, tầng gộp từ chối trả trang rỗng mà báo chuẩn <code>503</code>.</p>

<h4>Demo 2 — Edge API Gateway đứng trước Web BFF và Mobile BFF (Gọt dung lượng &amp; Chống giả mạo quyền)</h4>
<p>Tệp <code>chay/api-gateway-4-4-bff-gop/02-bff-web-vs-mobile.mjs</code> đặt một Edge Gateway (<code>:21420</code>, mô phỏng Kong) trước <code>web-bff (:21424)</code> và <code>mobile-bff (:21425)</code> cùng gọi vào 3 microservice lõi (<code>:21421–:21423</code>). Chú ý cách Edge Gateway xác thực API key một lần duy nhất, gạt bỏ mọi header <code>x-consumer-role</code> giả mạo từ client rồi gắn danh tính tin cậy xuống BFF:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-4-4-bff-gop/02-bff-web-vs-mobile.mjs</span>
<span class="tok-comment">// Edge Gateway kiểm API key một lần, chia route sang Web/Mobile BFF và ghi đè header danh tính</span>
let targetUrl = null;
if (req.url.startsWith(&#39;/web-bff/&#39;)) {
  targetUrl = &#39;http://127.0.0.1:21424&#39; + req.url;
} else if (req.url.startsWith(&#39;/mobile-bff/&#39;)) {
  targetUrl = &#39;http://127.0.0.1:21425&#39; + req.url;
}
const upstreamRes = await fetch(targetUrl, {
  headers: {
    &#39;x-consumer-username&#39;: identity.consumer,
    &#39;x-consumer-role&#39;: identity.role, <span class="tok-comment">// bỏ qua mọi x-consumer-role giả mạo từ client</span>
  },
});</code></pre>

<p>Chạy <code>node chay/api-gateway-4-4-bff-gop/02-bff-web-vs-mobile.mjs</code> — kết quả đo thật:</p>
<div class="out">=== SO SANH DUNG LUONG &amp; HINH DANG PAYLOAD (TRUC TIEP vs WEB BFF vs MOBILE BFF) ===
Goi thang 3 service | requests=3 | bytes=6503 B | lo_internalCost=true
Web BFF (qua Kong)  | requests=1 | HTTP 200 | channel=web | bytes=3442 B | bookingsRows=12 | role=admin
Mobile BFF (qua Kong)| requests=1 | HTTP 200 | channel=mobile | bytes=339 B (-94.8% so voi goi thang) | nextSlots=3 | role=student
Kiem tra chong gia mao role o Mobile BFF -&gt; client gui &#39;admin&#39;, BFF nhan viewerRole=&#39;student&#39;, lo_internalCost=false
Mobile JSON thuc te -&gt; {&quot;channel&quot;:&quot;mobile-card&quot;,&quot;viewerRole&quot;:&quot;student&quot;,&quot;id&quot;:&quot;LAB-AI-01&quot;,&quot;name&quot;:&quot;Phong AI &amp; Robotics 01&quot;,&quot;status&quot;:&quot;AVAILABLE&quot;,&quot;thumb&quot;:&quot;https://cdn.labflow.vn/rooms/lab-ai-01-320w.webp&quot;,&quot;nextSlots&quot;:[{&quot;slot&quot;:&quot;07:00-08:00&quot;,&quot;status&quot;:&quot;PENDING&quot;},{&quot;slot&quot;:&quot;08:00-09:00&quot;,&quot;status&quot;:&quot;CONFIRMED&quot;},{&quot;slot&quot;:&quot;09:00-10:00&quot;,&quot;status&quot;:&quot;CONFIRMED&quot;}],&quot;availableKits&quot;:7}</div>

<p>Nhìn sự chênh lệch rõ mồn một: gọi thẳng 3 microservice tốn <strong>3 request và 6.503 byte</strong> lại còn làm lộ trường <code>internalCostPerHourVnd</code>. Đi qua Kong + <code>mobile-bff</code>, điện thoại chỉ gọi <strong>1 request</strong>, tải đúng <strong>339 byte (giảm 94,8%!)</strong>, sạch bóng trường nội bộ, và dù client cố tình nhét <code>x-consumer-role: admin</code> vào header thì Edge Gateway vẫn chặn sạch để BFF nhận đúng <code>viewerRole=&#39;student&#39;</code>.</p>

<h4>Demo 3 — GraphQL Gateway sau Edge Gateway: Bỏ qua HTTP Cache, N+1 vs. DataLoader và Chặn Alias/Deep Nesting</h4>
<p>Tệp <code>chay/api-gateway-4-4-bff-gop/03-graphql-gateway-va-phong-thu.mjs</code> chạy một GraphQL Gateway mini (<code>:21434</code>) sau Edge Gateway (<code>:21435</code>, giới hạn 5 req/phút và chỉ cache <code>GET</code>) trước 3 service có bộ đếm chính xác số lượt chạm (<code>:21431–:21433</code>). Trước khi chạy resolver, cổng gọi hàm <code>inspectQuery(queryStr)</code> để đếm ngoặc lồng <code>{</code>/<code>}</code> lấy <code>maxDepth</code>, khớp regex dạng <code>alias: room</code> lấy <code>aliasCount</code> / <code>rootRoomCount</code>, rồi chấm điểm ước lượng theo công thức <strong><code>complexity = rootRoomCount × (2 + 4 nếu có bookings + 4 nếu có user)</code></strong> (1 nhánh <code>room</code> thuần = 2 điểm; 20 alias <code>room</code> thuần = <code>20 × 2 = 40</code>; 4 alias có <code>bookings</code> = <code>4 × 6 = 24</code>). <em>Lưu ý:</em> hàm đếm ngoặc + regex này chỉ là <strong>chốt chặn minh hoạ</strong> để demo không cần cài gói ngoài; trên production thật BẮT BUỘC dùng thư viện phân tích AST GraphQL chuẩn (như quy tắc AST của <code>graphql-js</code> hoặc bộ giới hạn của Apollo Router) để kẻ xấu không thể lách regex bằng fragment hay chú thích:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-4-4-bff-gop/03-graphql-gateway-va-phong-thu.mjs</span>
<span class="tok-comment">// Chốt chặn: từ chối câu lồng quá sâu (&gt;4) và bom alias/độ phức tạp (&gt;15) TRƯỚC khi gọi service</span>
if (guardOn) {
  if (info.maxDepth &gt; 4) {
    res.writeHead(400, { &#39;content-type&#39;: &#39;application/json&#39; });
    return res.end(JSON.stringify({
      errors: [{ code: &#39;MAX_DEPTH_EXCEEDED&#39;, maxDepth: info.maxDepth, limit: 4 }],
    }));
  }
  if (info.aliasCount &gt; 5 || info.complexity &gt; 15) {
    res.writeHead(400, { &#39;content-type&#39;: &#39;application/json&#39; });
    return res.end(JSON.stringify({
      errors: [{ code: &#39;QUERY_COMPLEXITY_EXCEEDED&#39;, aliases: info.aliasCount, complexity: info.complexity, limit: 15 }],
    }));
  }
}</code></pre>

<p>Chạy <code>node chay/api-gateway-4-4-bff-gop/03-graphql-gateway-va-phong-thu.mjs</code> — kết quả đo thật:</p>
<div class="out">=== PHA 1: CHON TRUONG LINH HOAT TREN 1 ENDPOINT &amp; CACHE HTTP POST ===
Mobile query -&gt; HTTP 200 | cache=BYPASS_POST_NOT_CACHEABLE | bytes=65 B | upstreamHits=1 ({&quot;rooms&quot;:1,&quot;bookings&quot;:0,&quot;users&quot;:0})

=== PHA 2: BAI TOAN N+1 PHIA SAU GRAPHQL GATEWAY vs DATALOADER BATCHING ===
Khong DataLoader (N+1)  -&gt; HTTP 200 | upstreamHits=10 ({&quot;rooms&quot;:1,&quot;bookings&quot;:1,&quot;users&quot;:8})
Co DataLoader (batch)   -&gt; HTTP 200 | upstreamHits=3 ({&quot;rooms&quot;:1,&quot;bookings&quot;:1,&quot;users&quot;:1})

=== PHA 3: TAN CONG ALIAS AMPLIFICATION (1 REQUEST HTTP -&gt; 20 LUOT GOI UPSTREAM) ===
Khong guard (Alias x20) -&gt; HTTP 200 | Kong RateLimit-Remaining=1/5 | upstreamHits=20 ({&quot;rooms&quot;:20,&quot;bookings&quot;:0,&quot;users&quot;:0})

=== PHA 4: BAT CHOT CHAN DO SAU (DEPTH &lt;= 4) &amp; DO PHUC TAP (COMPLEXITY &lt;= 15) ===
Co guard (Alias x20)    -&gt; HTTP 400 | upstreamHits=0 | body={&quot;errors&quot;:[{&quot;code&quot;:&quot;QUERY_COMPLEXITY_EXCEEDED&quot;,&quot;aliases&quot;:20,&quot;complexity&quot;:40,&quot;limit&quot;:15}]}
Co guard (Deep depth 7) -&gt; HTTP 400 | upstreamHits=0 | body={&quot;errors&quot;:[{&quot;code&quot;:&quot;MAX_DEPTH_EXCEEDED&quot;,&quot;maxDepth&quot;:7,&quot;limit&quot;:4}]}</div>

<p>Mọi ưu và nhược điểm của GraphQL ở tầng gateway hiện ra bằng số thật: gói Mobile siêu gọn <strong>65 byte</strong> nhưng <code>cache=BYPASS_POST_NOT_CACHEABLE</code>; DataLoader cắt số lượt gọi nội bộ từ <strong>10 → 3</strong>; <strong>1 request HTTP</strong> (lượt thứ 4 trong cửa sổ 5 req/phút, Kong báo <code>RateLimit-Remaining=1/5</code>) đi lọt qua Kong nhưng bung thành <strong>20 lượt gọi</strong> tới <code>rooms-service</code>; và khi bật chốt chặn độ sâu/độ phức tạp, cả hai đòn tấn công đều bị loại ngay ở <strong><code>HTTP 400</code> với 0 lượt chạm service</strong>!</p>

<h4>Cách làm bằng Kong 3.9 OSS (tệp khai báo DB-less <code>kong.yml</code> + lệnh <code>curl</code>)</h4>
<p>Trên production thật, Kong đứng gọn gàng phía trước các BFF và GraphQL Gateway — lo định tuyến, xác thực, kiểm nhóm ACL, xoá/gắn header, CORS, rate limit và giới hạn cỡ gói bằng tệp khai báo, để phần gộp dữ liệu cho từng BFF. Chú ý ba điểm kỹ thuật quan trọng trong cấu hình dưới đây: (1) <code>key-auth</code> đặt <code>hide_credentials: true</code> để Kong không chuyển tiếp nguyên khoá <code>apikey</code> xuống BFF; (2) vì <code>key-auth</code> của Kong chỉ gắn <code>X-Consumer-Username</code>/<code>X-Consumer-ID</code> (không có <code>X-Consumer-Role</code>), ta ghép nhóm <code>acl</code> với <code>request-transformer</code> (<code>remove</code> chạy trước <code>add</code>) để xoá header giả mạo rồi tự gắn vai trò tin cậy theo từng BFF được phép; và (3) trên <code>graphql-gateway-service</code>, ta thêm plugin <code>cors</code> (<code>preflight_continue: false</code> như <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Bài 4.3</a> để request preflight <code>OPTIONS</code> không bị <code>key-auth</code> chặn 401) kèm một route <code>GET /graphql</code> gắn <code>proxy-cache</code> riêng cho Persisted Queries. <em>(Lưu ý: đoạn <code>kong.yml</code> và các lệnh <code>curl</code> dưới đây chưa chạy trên máy soạn vì máy soạn không cài Docker và Kong; hành vi định tuyến, kiểm API key, xoá header giả mạo và đếm lượt tương đương đã chạy thật ở Demo 1–3 phía trên.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml (_format_version: &quot;3.0&quot;, chế độ DB-less cho kong:3.9 OSS — chưa chạy trên máy soạn)</span>
_format_version: &quot;3.0&quot;
_transform: true

consumers:
  - username: labflow-web-admin
    keyauth_credentials:
      - key: key-web-admin
    acls:
      - group: admin
  - username: labflow-mobile-ios
    keyauth_credentials:
      - key: key-mobile-student
    acls:
      - group: student

services:
  <span class="tok-comment"># 1) Web BFF (Node.js / Next.js) — ACL chỉ cho nhóm admin; request-transformer xoá role giả rồi gắn admin</span>
  - name: web-bff-service
    url: http://web-bff:21424
    connect_timeout: 1500
    read_timeout: 4000
    retries: 0
    routes:
      - name: web-bff-route
        paths: [&quot;/web-bff&quot;]
        strip_path: false
    plugins:
      - name: key-auth
        config:
          hide_credentials: true
      - name: acl
        config:
          allow: [&quot;admin&quot;]
      - name: request-transformer
        config:
          remove:
            headers: [&quot;X-Consumer-Role&quot;, &quot;X-Internal-Admin&quot;]
          add:
            headers: [&quot;X-Consumer-Role:admin&quot;]
      - name: rate-limiting
        config:
          minute: 120
          policy: local

  <span class="tok-comment"># 2) Mobile BFF (gói siêu gọn + proxy-cache tách theo consumer mặc định và X-App-Version)</span>
  - name: mobile-bff-service
    url: http://mobile-bff:21425
    connect_timeout: 1500
    read_timeout: 2500
    retries: 0
    routes:
      - name: mobile-bff-route
        paths: [&quot;/mobile-bff&quot;]
        strip_path: false
    plugins:
      - name: key-auth
        config:
          hide_credentials: true
      - name: acl
        config:
          allow: [&quot;student&quot;, &quot;admin&quot;]
      - name: request-transformer
        config:
          remove:
            headers: [&quot;X-Consumer-Role&quot;, &quot;X-Internal-Admin&quot;]
          add:
            headers: [&quot;X-Consumer-Role:student&quot;]
      - name: rate-limiting
        config:
          minute: 60
          policy: local
      - name: proxy-cache
        config:
          request_method: [&quot;GET&quot;]
          response_code: [200]
          content_type: [&quot;application/json&quot;]
          vary_headers: [&quot;X-App-Version&quot;]
          cache_ttl: 15
          strategy: memory

  <span class="tok-comment"># 3) GraphQL Gateway — cors xử lý preflight OPTIONS; POST bỏ qua cache; route GET hỗ trợ proxy-cache cho APQ</span>
  - name: graphql-gateway-service
    url: http://graphql-gateway:21434
    connect_timeout: 1500
    read_timeout: 4000
    retries: 0
    routes:
      - name: graphql-post-route
        paths: [&quot;/graphql&quot;]
        methods: [&quot;POST&quot;, &quot;OPTIONS&quot;]
        strip_path: false
      - name: graphql-apq-get-route
        paths: [&quot;/graphql&quot;]
        methods: [&quot;GET&quot;]
        strip_path: false
        plugins:
          - name: proxy-cache
            config:
              request_method: [&quot;GET&quot;]
              response_code: [200]
              content_type: [&quot;application/json&quot;]
              cache_ttl: 30
              strategy: memory
    plugins:
      - name: cors
        config:
          origins: [&quot;https://labflow.vn&quot;]
          methods: [&quot;GET&quot;, &quot;POST&quot;, &quot;OPTIONS&quot;]
          headers: [&quot;Content-Type&quot;, &quot;apikey&quot;, &quot;Authorization&quot;]
          preflight_continue: false
      - name: key-auth
        config:
          hide_credentials: true
      - name: request-size-limiting
        config:
          allowed_payload_size: 1
          size_unit: megabytes
      - name: rate-limiting
        config:
          minute: 30
          policy: local</code></pre>

<p>Kiểm thử container Kong trên máy của bạn bằng <code>curl</code> (chưa chạy trên máy soạn — luôn gán khoá mẫu vào biến shell trước khi gọi lệnh):</p>

<pre><code class="language-bash"><span class="tok-comment"># Đặt API key mẫu vào biến shell trước (không viết thẳng khoá trong header)</span>
KEY_WEB=key-web-admin
KEY_MOBILE=key-mobile-student

<span class="tok-comment"># 1) Gọi Web BFF qua Kong</span>
curl -i &quot;http://127.0.0.1:8000/web-bff/labs/LAB-AI-01/dashboard&quot; -H &quot;apikey: $KEY_WEB&quot;

<span class="tok-comment"># 2) Gọi Mobile BFF qua Kong (kiểm tra xoá header giả mạo + lặp lại y hệt trong 15 giây để kiểm tra proxy-cache Hit)</span>
curl -i &quot;http://127.0.0.1:8000/mobile-bff/labs/LAB-AI-01/summary&quot; -H &quot;apikey: $KEY_MOBILE&quot; -H &quot;X-App-Version: 2.0&quot; -H &quot;X-Consumer-Role: admin&quot;
curl -i &quot;http://127.0.0.1:8000/mobile-bff/labs/LAB-AI-01/summary&quot; -H &quot;apikey: $KEY_MOBILE&quot; -H &quot;X-App-Version: 2.0&quot; -H &quot;X-Consumer-Role: admin&quot;

<span class="tok-comment"># 3) Gọi GraphQL Gateway qua Kong (POST /graphql)</span>
curl -i -X POST &quot;http://127.0.0.1:8000/graphql&quot; -H &quot;apikey: $KEY_MOBILE&quot; -H &quot;Content-Type: application/json&quot; -d &#39;{&quot;query&quot;:&quot;{ room { name capacity } }&quot;}&#39;</code></pre>

<p><strong>Hành vi kỳ vọng khi bạn chạy với Kong 3.9 cục bộ và các dịch vụ BFF/GraphQL phía sau</strong> <em>(chưa chạy kiểm chứng trên máy soạn — hãy tự đối chiếu trên Docker máy bạn)</em>: Lệnh 1 kỳ vọng trả <code>HTTP 200</code> kèm <code>X-BFF-Channel: web</code> và gói JSON bảng quản trị có <code>viewerRole: &quot;admin&quot;</code> (còn nếu dùng <code>$KEY_MOBILE</code> gọi vào <code>/web-bff</code> sẽ bị plugin <code>acl</code> chặn <code>403</code>). Lệnh 2 ở lượt đầu kỳ vọng trả <code>HTTP 200</code> kèm <code>X-Cache-Status: Miss</code> và <code>viewerRole: &quot;student&quot;</code> vì Kong đã gỡ <code>X-Consumer-Role: admin</code> giả mạo, gắn lại <code>student</code> và ẩn <code>apikey</code>; gọi lại <strong>y hệt</strong> trong 15 giây (cùng consumer <code>$KEY_MOBILE</code> và cùng <code>X-App-Version: 2.0</code>, vì đã cố ý bỏ <code>X-Consumer-Role</code> khỏi <code>vary_headers</code>) kỳ vọng thấy <code>X-Cache-Status: Hit</code> từ bộ nhớ Kong <em>(hành vi <code>Hit</code> này chưa được chạy kiểm trên Kong thật ở máy soạn)</em>. Lệnh 3 kỳ vọng trả <code>HTTP 200</code> với gói JSON gọn đúng các trường đã chọn (tương tự Pha 1 của Demo 3) kèm header <code>RateLimit-Remaining</code>, và câu truy vấn vượt độ sâu 4 hay độ phức tạp 15 sẽ bị dịch vụ GraphQL phía sau chặn bằng <code>HTTP 400</code>.</p>

<h3>5. Góc kẻ xấu, sự cố thật và phòng thủ nhiều lớp</h3>
<p>Tầng gộp dữ liệu, BFF và GraphQL gateway nằm ngay điểm giao nhau nhạy cảm mà kẻ xấu rất thích khai thác:</p>
<ul>
  <li><strong>Khuếch đại truy vấn GraphQL, gộp lô &amp; Introspection (<a href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">OWASP API4:2023</a> — Unrestricted Resource Consumption):</strong> OWASP API4:2023 nêu đích danh việc gộp lô (batching), khuếch đại alias và lồng truy vấn sâu trong GraphQL là mũi tấn công vắt kiệt tài nguyên điển hình: như Demo 3 Pha 3 đã chứng minh, chỉ 1 request <code>POST /graphql</code> nhét 20–50 alias hoặc lồng vòng lặp sâu là vượt mặt dễ dàng bộ đếm req/phút của Kong để nhân tải CPU CSDL lên 20×–100×. Kẻ xấu còn tận dụng <strong>Introspection</strong> (tính năng có sẵn của GraphQL cho phép client tự truy vấn toàn bộ cấu trúc schema — tiện khi code local để gợi ý trường, nhưng nguy hiểm trên production) nếu bị quên tắt để dò ra mọi mutation quản trị ẩn. <em>(Lưu ý: ngoài nhóm lỗ hổng đã kiểm chứng từ OWASP, bài không nêu tên một sự cố công khai riêng lẻ nào về GraphQL/BFF vì chưa kiểm chứng trực tiếp báo cáo gốc trong bộ nguồn của khoá.)</em></li>
  <li><strong>Lộ dữ liệu nội bộ do dùng chung endpoint &quot;mập&quot; (<a href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">OWASP API3:2023</a> — Broken Object Property Level Authorization):</strong> Khi bỏ qua bước gọt trường theo kênh và cho mobile gọi thẳng microservice lõi (như phép đo gọi thẳng trong Demo 2), các trường nhạy cảm như <code>internalCostPerHourVnd</code>, <code>maintenanceNotes</code> hay email sinh viên khác âm thầm chui vào JSON — dù trên giao diện app không hề vẽ ra!</li>
  <li><strong>Đi vòng qua Kong để giả mạo quyền ở BFF:</strong> Nếu kẻ xấu dò ra cổng nội bộ của <code>mobile-bff</code> hoặc <code>rooms-service</code> rồi gửi thẳng <code>X-Consumer-Role: admin</code> bỏ qua Kong, họ lấy ngay dữ liệu quản trị. Vì thế BFF và microservice lõi BẮT BUỘC nằm trong mạng riêng không mở ra Internet (xem <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a>).</li>
  <li><strong>Sự cố cắt biên thực tế trên <code>cuongthai.com</code> (mã <code>524</code> của Cloudflare):</strong> Trên hệ thống thật của <code>cuongthai.com</code> (chuỗi Cloudflare → nginx → Express, không có Kong ở giữa), Cloudflare tự cắt mọi request chờ quá <strong>~100–125 giây</strong> bằng mã lỗi <code>524</code> — đó là lý do các tác vụ gọi AI chạy lâu bắt buộc phải chuyển sang stream hoặc chạy nền thay vì giữ một request đồng bộ chờ kết quả. Nguyên tắc y hệt áp cho tầng gộp BFF: không bao giờ để tầng gộp chờ đồng bộ vô hạn một nhánh phụ chậm; luôn đặt timeout từng nhánh nhỏ hơn hẳn ngưỡng cắt của cổng biên!</li>
  <li><strong>Bán kính cháy lan của điểm tập trung (Phép so sánh từ sự cố Meta 04/10/2021):</strong> Theo <a href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">bài kỹ thuật chính thức của Meta Engineering</a>, một lệnh trong đợt bảo trì định kỳ đã cắt kết nối mạng xương sống, công cụ kiểm tra có lỗi nên không chặn lại, và máy chủ DNS tự rút quảng bá BGP — kéo sập toàn bộ hệ sinh thái cùng lúc. <strong>Cần nói rõ: sự cố của Meta là sự cố hạ tầng mạng xương sống/BGP, KHÔNG phải sự cố API Gateway hay BFF</strong> — bài chỉ mượn đây làm <em>phép so sánh về bán kính cháy lan</em>: dồn toàn bộ logic gộp của web, mobile và đối tác vào một &quot;cổng thần&quot; duy nhất tạo ra điểm sập đơn tương tự, nơi chỉ một lần sửa bảng web bị lỗi cũng có thể làm hỏng luôn app di động. Tách riêng <code>web-bff</code> và <code>mobile-bff</code> sau một Kong khai báo gọn nhẹ giúp cô lập sự cố theo từng kênh.</li>
</ul>

<div class="callout danger"><p><strong>Kịch bản sập dây chuyền rất hay gặp ở tầng gộp:</strong> Một nhóm viết <code>mobile-bff</code> bằng Node.js gọi 5 microservice bằng <code>Promise.all</code> mà KHÔNG đặt timeout từng nhánh (hàm <code>fetch</code> mặc định của Node/undici chờ headers tới tận <strong>300 giây</strong>!). Một buổi tối, dịch vụ phụ <code>iot-service</code> bị treo vì truy vấn cảm biến chậm. Mỗi màn hình mobile mở lên đều giữ chặt kết nối trên <code>mobile-bff</code> LẪN trên Kong cho tới khi chạm <strong><code>read_timeout</code> mặc định của Kong (60 giây)</strong> rồi client mới nhận <strong><code>504 Gateway Timeout</code></strong>. Khi lưu lượng tiếp tục đổ vào, các kết nối treo tích tụ nhanh hơn tốc độ giải phóng mỗi 60 giây, làm cạn dần hồ kết nối ở BFF và Kong khiến cả những màn hình khác cũng chậm theo — dù phòng, lịch đặt và thiết bị vẫn sống khoẻ 100%! (Còn mã <code>524</code> ở mốc ~100–125 giây của Cloudflare chỉ xảy ra khi KHÔNG có Kong cắt ở mốc 60 giây — như chuỗi Cloudflare → nginx trên <code>cuongthai.com</code> — hoặc khi ai đó nâng <code>read_timeout</code> của Kong lên quá 125 giây.)</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Giữ Kong mỏng, cô lập BFF theo kênh</div><div class="lz-nsub">Kong lo TLS, xác thực, CORS, cỡ gói, rate limit và chia đường. BFF tách riêng theo trải nghiệm giao diện — không nhét logic nghiệp vụ lõi vào cả hai tầng này.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Timeout từng nhánh &amp; suy giảm có kiểm soát</div><div class="lz-nsub">Dùng <code>Promise.allSettled</code> kèm phân loại rõ bắt buộc/tuỳ chọn để một ô phụ chết không kéo sập cả màn hình chính.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ định danh sách trường trả về (DTO) theo kênh</div><div class="lz-nsub">Chọn tường minh từng trường an toàn ở mỗi BFF (tuyệt đối không rải nguyên object bằng <code>...room</code>) để chặn rò rỉ OWASP API3:2023.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bảo vệ GraphQL đủ hai lớp: Biên &amp; AST</div><div class="lz-nsub">Ghép <code>request-size-limiting</code> ở Kong với giới hạn độ sâu, số alias, điểm độ phức tạp, DataLoader gom lô, tắt Introspection trên production và dùng Persisted Queries.</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Giữ <code>kong.yml</code> và hợp đồng BFF trong Git kèm review PR chặt:</strong> Mọi route (<code>/web-bff</code>, <code>/mobile-bff</code>, <code>/graphql</code>) đều quản trị khai báo qua GitOps (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>). Người review kiểm tra kỹ: Kong đã gỡ sạch header danh tính giả mạo (<code>X-Consumer-Role</code>) trên từng route BFF chưa, đã đặt rõ <code>read_timeout</code> (không để 60 s mặc định) và <code>retries: 0</code> cho nhánh ghi chưa.</li>
  <li><strong>Kiểm thử chế độ suy giảm trên staging trước khi lên production:</strong> Pipeline staging cố tình tắt hoặc làm chậm các service phụ (như <code>iot-service</code>) để xác nhận <code>mobile-bff</code> vẫn trả <code>200 OK</code> kèm <code>X-Partial-Degradation: true</code> trong đúng ngân sách thời gian.</li>
  <li><strong>Khoá Admin API khỏi Internet và giữ BFF/service trong mạng riêng:</strong> Cổng Admin API (<code>:8001</code>) không mở ra công cộng; các BFF và microservice lõi chỉ nghe trên mạng cụm nội bộ, và mỗi kênh client (web, iOS, Android, đối tác) có khoá API hoặc OAuth client riêng thu hồi được độc lập.</li>
  <li><strong>Theo dõi p95, tỉ lệ 5xx VÀ tỉ lệ suy giảm từng nhánh trên mỗi route BFF:</strong> Vì BFF suy giảm vẫn trả <code>200 OK</code>, cảnh báo 5xx thông thường sẽ im re trong khi người dùng mất ô cảm biến! Các đội luôn vẽ thêm biểu đồ tỉ lệ <code>X-Partial-Degradation</code> theo từng service con (Chương 5) và truyền xuyên suốt một mã <code>X-Request-Id</code> / <code>traceparent</code> xuống cả 5 lời gọi fan-out (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Bài 5.3</a>).</li>
  <li><strong>Phát hành thay đổi BFF hoặc siết luật GraphQL theo canary có tiêu chí quay lui viết sẵn:</strong> Trước khi chuyển toàn bộ lưu lượng mobile sang bản BFF mới hay hạ ngưỡng độ phức tạp GraphQL, đội chạy canary với ngưỡng quay lui viết sẵn (ví dụ tỉ lệ lỗi <code>400</code> hoặc độ trễ p95 vượt mốc là revert ngay).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Hệ thống đã có API Gateway như Kong rồi, tại sao nhiều công ty vẫn dựng thêm tầng Backend-for-Frontend (BFF)?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Kong là lớp cổng biên mỏng, tối ưu cho các việc hạ tầng dùng chung (TLS, kiểm JWT/API key, rate limit, CORS, định tuyến), còn BFF là dịch vụ ứng dụng viết riêng cho từng kênh giao diện (Node.js/Spring) để gọi gộp song song nhiều microservice, xử lý fallback khi nhánh phụ lỗi và gọt JSON theo đúng nhu cầu Web (bảng lớn) khác Mobile (gói gọn nhẹ cho 4G). Nhồi phần gộp giao diện vào plugin Kong sẽ biến cổng thành &quot;Smart Gateway&quot; khó test và chỉ cần 1 lỗi nhỏ ở kênh Web là ảnh hưởng cả hệ thống.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao không làm một BFF duy nhất cho cả Web lẫn Mobile cho đỡ tốn server?&quot; — Lúc hệ thống còn nhỏ có thể gộp, nhưng khi Web và Mobile tách biệt về kích thước gói, cơ chế auth (cookie vs. JWT) và tốc độ cập nhật (Web deploy trong phút mốt, còn app cũ trên App Store sống hàng tháng), dùng chung 1 BFF khiến mỗi lần sửa cho Web dễ làm vỡ app Mobile cũ.<br>
    <em>Lỗi hay gặp:</em> Trả lời &quot;BFF thay thế API Gateway&quot; — thực tế chúng phối hợp <em>song song hai lớp</em> (Kong ở biên → BFF ngay phía sau).</li>
  <li><strong>[1–2 năm Backend] &quot;Một màn hình cần dữ liệu từ 5 microservice. Bạn thiết kế endpoint gộp thế nào để vừa nhanh vừa không sập khi 1 service bị chậm/lỗi?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Gọi song song các nhánh độc lập (không <code>await</code> tuần tự), đặt <code>AbortSignal.timeout()</code> chặt cho từng nhánh nhỏ hơn <code>read_timeout</code> của gateway, và dùng <code>Promise.allSettled</code> thay vì <code>Promise.all</code>. Phân rõ nhóm service <em>bắt buộc</em> (lỗi thì trả <code>503</code>) và nhóm <em>tuỳ chọn</em> (lỗi/timeout thì trả <code>null</code> hoặc dữ liệu fallback, vẫn trả <code>200 OK</code> kèm header <code>X-Partial-Degradation: true</code>).<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu trả 200 OK khi nhánh phụ lỗi thì hệ thống giám sát có bị mù không?&quot; — Có nếu chỉ canh lỗi 5xx; bắt buộc phải ghi log/metric riêng cho số lượt suy giảm theo từng service con và truyền cùng trace ID xuống cả 5 nhánh.<br>
    <em>Lỗi hay gặp:</em> Dùng <code>Promise.all</code> mà không có timeout từng nhánh, khiến một lỗi 500 ở service phụ làm fail-fast trả 502 cả màn hình, còn một service phụ bị treo sẽ giữ treo toàn bộ màn hình tới khi hết timeout.</li>
  <li><strong>[2–3 năm / Mid-Senior] &quot;So sánh REST BFF và GraphQL Gateway. Khi nào bạn chọn REST BFF thay vì GraphQL?&quot;</strong><br>
    <em>Trả lời mẫu:</em> REST BFF trội hơn khi chỉ có 2–3 kênh rõ ràng (Web, Mobile), cần tận dụng ngon lành HTTP/CDN/Kong <code>proxy-cache</code> trên URL <code>GET</code>, rate limit đơn giản và kiểm soát tường minh từng lời gọi phía sau. GraphQL Gateway phù hợp khi có rất nhiều client và màn hình đổi trường dữ liệu liên tục trên một đồ thị phức tạp — nhưng phải trả giá bằng việc mất HTTP GET cache mặc định (trừ khi dùng Persisted Queries), phải chống N+1 bằng DataLoader và phải tự dựng lớp phòng thủ độ sâu/độ phức tạp truy vấn.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Tại sao rate limit theo số request/phút của Kong không đủ bảo vệ endpoint <code>/graphql</code>?&quot; — Vì 1 request <code>POST /graphql</code> duy nhất có thể nhét 20–50 alias hoặc lồng nhiều tầng để khuếch đại tải phía sau gấp hàng chục lần; bắt buộc giới hạn theo chi phí/độ sâu cây AST.<br>
    <em>Lỗi hay gặp:</em> Khẳng định &quot;GraphQL lúc nào cũng nhanh hơn REST&quot; mà quên bài toán N+1 phía sau và mất cache biên HTTP.</li>
  <li><strong>[3+ năm / System Design] &quot;Công ty có 12 microservice, app Web + iOS + Android và một cụm Kong. Hãy phác thảo cách chia việc giữa Kong, BFF, xác thực, cache và circuit breaker.&quot;</strong><br>
    <em>Trả lời mẫu:</em> Đặt Kong ở biên làm TLS, kiểm JWT, gỡ header giả mạo, rate limit thô, CORS và chia route <code>/web-bff/*</code>, <code>/mobile-bff/*</code> xuống các BFF không trạng thái do đội Web/Mobile sở hữu. Toàn bộ logic nghiệp vụ lõi giữ nguyên ở 12 domain service trong mạng riêng (cấm gọi trực tiếp từ Internet). Cache dữ liệu đọc công khai ở tầng Kong/CDN (<code>GET</code> + <code>Vary</code>) hoặc Redis trong BFF; kết hợp timeout từng nhánh với passive health check / circuit breaker (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Bài 6.3</a> và sẽ học sâu hơn ở <a href="/courses/distributed-systems">Distributed Systems</a>) để nhánh chết ngắt nhanh trong vài mili-giây thay vì chờ hết timeout.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Quyền chi tiết kiểu &#39;sinh viên A có được huỷ lịch đặt B không&#39; nên đặt ở Kong, BFF hay <code>booking-service</code>?&quot; — Kong xác thực danh tính (bạn là ai) và ACL thô; quyền sở hữu tài nguyên BẮT BUỘC kiểm tại <code>booking-service</code> để không BFF hay caller nội bộ nào đi vòng được.<br>
    <em>Lỗi hay gặp:</em> Cho BFF chọc thẳng vào PostgreSQL của các microservice thay vì gọi qua API, phá vỡ ranh giới dịch vụ thành monolith phân tán.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy thật cả ba demo trên máy bạn và đọc kỹ số liệu:</strong> chạy lần lượt <code>node chay/api-gateway-4-4-bff-gop/01-gop-5-service-va-suy-giam.mjs</code>, <code>02-bff-web-vs-mobile.mjs</code> và <code>03-graphql-gateway-va-phong-thu.mjs</code>; đối chiếu độ trễ tuần tự vs. song song, mức giảm dung lượng Mobile BFF (<code>-94,8%</code>) và số lượt gọi N+1 vs. DataLoader.</li>
    <li><strong>Thêm dữ liệu dự phòng (fallback) ở Demo 1:</strong> mở <code>chay/api-gateway-4-4-bff-gop/01-gop-5-service-va-suy-giam.mjs</code>, đổi <code>equipment</code> sang <code>critical: false</code> với <code>timeoutMs: 180</code>, giả lập lỗi 500 ở <code>equipment-service (:21413)</code>, và trả đối tượng dự phòng <code>{ availableKits: 0, stale: true }</code> thay vì <code>null</code> khi <code>u.key === &#39;equipment&#39;</code> gặp lỗi.</li>
    <li><strong>Hỗ trợ hai phiên bản app di động ở Demo 2:</strong> mở <code>chay/api-gateway-4-4-bff-gop/02-bff-web-vs-mobile.mjs</code> và kiểm tra header <code>x-app-version</code> trong <code>mobile-bff (:21425)</code> để app bản cũ <code>1.0</code> nhận trường số <code>slotCount</code> còn bản <code>2.0</code> nhận mảng <code>nextSlots</code> — chứng minh BFF bảo vệ bản app cũ mà không phải sửa một dòng code nào ở 3 microservice lõi.</li>
    <li><strong>Siết chặt chốt chặn GraphQL ở Demo 3:</strong> mở <code>chay/api-gateway-4-4-bff-gop/03-graphql-gateway-va-phong-thu.mjs</code>, hạ ngưỡng <code>complexity</code> từ <code>15</code> xuống <code>8</code> và thêm một câu truy vấn thử nghiệm có <code>4</code> alias kèm trường <code>bookings</code> (<code>a1: room { name bookings { slot } } ... a4: room { name bookings { slot } }</code>). Theo công thức <code>rootRoomCount × (2 + 4 [bookings] + 4 [user])</code>, câu này đạt điểm <code>4 × 6 = 24 &gt; 8</code> (chú ý rằng 4 alias <code>room</code> thuần không có <code>bookings</code> chỉ đạt <code>4 × 2 = 8</code>, vẫn đi qua điều kiện <code>complexity &gt; 8</code> trừ khi bạn hạ ngưỡng xuống <code>7</code>). Chạy lại để thấy câu 4 alias có <code>bookings</code> bị chặn ngay ở <code>HTTP 400</code> với <code>upstreamHits=0</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Demo 1 trả <code>HTTP 200</code> kèm <code>stale: true</code> khi <code>equipment-service</code> lỗi; Demo 2 trả đúng hai hình dạng JSON khác nhau cho <code>x-app-version: 1.0</code> và <code>2.0</code> đi qua Kong; và Demo 3 chặn câu truy vấn 4 alias có <code>bookings</code> (<code>complexity=24 &gt; 8</code>) bằng <code>HTTP 400</code> với <code>upstreamHits=0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Request Aggregation / Fan-out (gộp request / toả tia)</span><span class="v">Gom nhiều lời gọi tới các microservice nội bộ thành một lượt HTTP duy nhất từ client, chạy song song phía server.</span></div>
  <div class="kv"><span class="k">Partial Degradation (suy giảm một phần)</span><span class="v">Vẫn trả <code>200 OK</code> kèm dữ liệu dự phòng và cờ báo suy giảm khi các service phụ gặp lỗi hoặc timeout.</span></div>
  <div class="kv"><span class="k">Backend-for-Frontend — BFF (backend riêng cho từng giao diện)</span><span class="v">Dịch vụ chuyển đổi mỏng phục vụ riêng một trải nghiệm khách hàng (<code>web-bff</code> vs. <code>mobile-bff</code>), đứng ngay sau API Gateway.</span></div>
  <div class="kv"><span class="k">Chatty Client / Over-fetching (gọi lắt nhắt / lấy thừa dữ liệu)</span><span class="v">Màn hình phải bắn quá nhiều lượt request (chatty) hoặc tải về hàng loạt trường JSON không hiển thị tới (over-fetching).</span></div>
  <div class="kv"><span class="k">GraphQL Gateway (cổng gộp đồ thị GraphQL)</span><span class="v">Tầng gộp dữ liệu cho phép client tự chọn đúng các trường cần lấy từ nhiều service phía sau qua một schema thống nhất (<code>POST /graphql</code>).</span></div>
  <div class="kv"><span class="k">DataLoader Batching (gom lô theo request)</span><span class="v">Gom các lần truy vấn lặp theo từng phần tử trong một request thành một lời gọi lô duy nhất để triệt tiêu bài toán N+1.</span></div>
  <div class="kv"><span class="k">Alias Amplification &amp; Query Depth Limit (khuếch đại alias &amp; giới hạn độ sâu)</span><span class="v">Đòn tấn công nhét hàng chục alias hoặc lồng truy vấn sâu vào 1 request GraphQL để qua mặt rate limit HTTP; chặn bằng giới hạn độ sâu, số alias và điểm độ phức tạp AST.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Gộp dữ liệu song song ở server, tránh <code>await</code> tuần tự và <code>Promise.all</code> mù quáng:</strong> Demo 1 chứng minh gọi song song kéo độ trễ 5 service từ <strong>170 ms → 45 ms</strong>, còn <code>Promise.allSettled</code> + timeout từng nhánh + phân loại bắt buộc/tuỳ chọn giúp trang vẫn trả <code>200 OK</code> (<code>182 ms</code>) ngay cả khi IoT treo và Thông báo lỗi 500.</li>
  <li><strong>Ghép Kong với các BFF riêng thay vì biến Kong thành &quot;Smart Gateway&quot;:</strong> Kong 3.9 OSS giữ vai cổng biên mỏng (TLS, xác thực, xoá header giả, rate limit, CORS, chia đường), còn <code>web-bff</code> và <code>mobile-bff</code> gọt gói riêng từng kênh — giảm dung lượng Mobile tới <strong>94,8%</strong> (6.503 B → 339 B ở Demo 2) và chặn lộ trường nội bộ.</li>
  <li><strong>Giữ BFF mỏng và biết khi nào KHÔNG cần BFF:</strong> Tuyệt đối không nhân bản logic nghiệp vụ lõi vào BFF; và với một monolith gọn như <code>cuongthai.com</code>, chưa cần đẻ thêm các container BFF riêng khi chưa có nhiều microservice và nhiều đội frontend độc lập.</li>
  <li><strong>Dùng GraphQL Gateway với cái nhìn tỉnh táo:</strong> Nó xoá bỏ lấy thừa dữ liệu trên một endpoint duy nhất, nhưng làm mất HTTP <code>GET</code> cache mặc định (<code>POST /graphql</code> bỏ qua Kong <code>proxy-cache</code>) và bắt buộc có <strong>DataLoader</strong> (Demo 3: giảm 10 → 3 lượt gọi) để không nổ N+1.</li>
  <li><strong>Bảo vệ GraphQL đủ hai tầng:</strong> Bộ đếm req/phút của Kong không nhìn thấy 20 alias nhét trong 1 request (Demo 3 Pha 3); luôn ghép giới hạn cỡ gói/IP của Kong với chốt chặn độ sâu, số alias, điểm độ phức tạp AST và Persisted Queries.</li>
  <li><strong>Bài tiếp theo:</strong> ghép trọn bộ Chương 4 (biến đổi, cache, CORS/nén/timeout và gộp dữ liệu BFF) vào <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-5-lab">Lab chương 4 (Mốc dự án 4)</a>!</li>
</ul>

<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu kiến trúc API Gateway &amp; Backends for Frontends</span><span class="lc-sub">Tài liệu kiến trúc kinh điển phân tích API Gateway đơn, gộp request nhiều service và mẫu Backend-for-Frontend (BFF).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tra cứu cấu hình khai báo DB-less, key-auth, request-transformer, rate-limiting và proxy-cache đặt trước các dịch vụ BFF và GraphQL.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Gồm API3:2023 (lộ dữ liệu thừa khi không gọt trường theo kênh) và API4:2023 (cạn kiệt tài nguyên do khuếch đại truy vấn GraphQL).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Cache HTTP và Phương thức GET/POST</span><span class="lc-sub">Giải thích chuẩn HTTP về lý do tầng cache biên (CDN/proxy-cache) chỉ cache GET theo mặc định và bỏ qua body của POST /graphql.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.5 — 🧪 Lab 4 & Milestone 4: Transform, cache, CORS, compression, timeouts & BFF|||4.5 — 🧪 Lab 4 & Mốc dự án 4: Biến đổi, cache, CORS, nén, timeout & BFF",
      slug: "api-gateway-4-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 4: vá 9 lỗi thật về biến đổi header/JSON và pass-through SSE, proxy-cache tách Consumer/Vary/Redis dùng chung qua 2 node, CORS tập trung, nén Brotli/gzip thông minh, timeout 504 + retry an toàn, BFF suy giảm một phần và chống N+1/Alias Amplification trên GraphQL đạt 10/10, kiểm định curl thật, đối chiếu Kong 3.9 DB-less và hoàn thành Mốc dự án 4.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.5 · Lab 4 &amp; Milestone 4</span>
<h2>Transform, cache, compress, and aggregate safely at the gateway — fixing 9 real Chapter 4 defects</h2>
<p class="lead">Header rewrites, response caching, CORS, compression, timeouts, and BFF aggregation look simple on slides — until a forged admin header slips past an <code>add</code> rule, a Pro user's pricing leaks into a Free user's cache, gzip bytes corrupt an uncompressed client, a gateway retry duplicates a booking, or one slow optional microservice drags down an entire mobile screen. In this Chapter 4 lab, you diagnose and patch 9 defects across a two-node gateway backed by live Redis 8.2.2 and a BFF/GraphQL tier, audit every header with real <code>curl</code>, map the setup to Kong OSS <code>kong:3.9</code> DB-less, and ship Milestone 4.</p>

<div class="callout ok"><p>↪ Already covered in foundation courses: Nginx upstream headers (<a href="/courses/nginx/learn?lessonSlug=nginx-3-2-header-len-upstream">Nginx 3.2</a>), security header checklist (<a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Web Security 5.4</a>), legacy mobile clients (<a href="/courses/api-design/learn?lessonSlug=api-4-4-app-di-dong">API Design 4.4</a>), HTTP &amp; Nginx caching and proxy header traps (<a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-5-2-cai-gi-duoc-cache">Nginx 5.2</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-3-nginx-nuot-header">Networking 8.3</a>), CORS fundamentals &amp; misconfigurations (<a href="/courses/api-design/learn?lessonSlug=api-6-4-cors">API Design 6.4</a>, <a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Web Security 5.2</a>), compression fundamentals (<a href="/courses/nginx/learn?lessonSlug=nginx-4-3-nen">Nginx 4.3</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-3-nen-va-duong-truyen">Node.js 16.3</a>), client retry/backoff (<a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2</a>), GraphQL/gRPC basics (<a href="/courses/api-design/learn?lessonSlug=api-7-4-khac">API Design 7.5</a>), and intentional degradation contracts (<a href="/courses/api-design/learn?lessonSlug=api-8-4-suy-giam">API Design 8.6</a>). You will explore BFF and distributed resilience architectures further in <a href="/courses/software-architecture">Software Architecture</a> and <a href="/courses/distributed-systems">Distributed Systems</a>.</p></div>

<p><strong>Synthesizing all four Chapter 4 lessons:</strong> this lab wires every Chapter 4 mechanism into one two-node gateway cluster — sanitizing client headers with <code>remove + add</code>, stripping stack fingerprints while preserving upstream <code>Cache-Control</code>, running a temporary UTF-8-safe JSON rename bridge that scrubs internal fields (OWASP API3:2023) without buffering SSE streams (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">Lesson 4.1</a>); isolating cache keys by server-resolved Consumer ID, bypassing <code>private, no-store</code> endpoints, normalizing <code>Vary</code> headers and query allowlists against cache-busting DoS, and invalidating cache synchronously across two gateway nodes via shared Redis (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Lesson 4.2</a>); centralizing CORS (short-circuiting Preflight <code>OPTIONS</code> before auth, deduplicating upstream <code>Access-Control-Allow-Origin</code>, preserving CORS on <code>401</code>/<code>504</code> errors), applying smart <code>brotli</code>/<code>gzip</code> compression with a <code>1024 B</code> floor while skipping PNGs and streams, and enforcing strict timeout funnels (<code>504</code>) with <code>retries: 0</code> on non-idempotent <code>POST</code> writes (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Lesson 4.3</a>); plus Web vs. Mobile BFF fan-out with <code>Promise.allSettled</code> partial degradation and a GraphQL gateway protected by DataLoader batching, max depth, and alias cost limits (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Lesson 4.4</a>).</p>

<h3>Context &amp; real-world ticket (internship ticket GW-405)</h3>
<p>Picture your fifth week of internship on a backend platform team. The university just unified its sports courts and dormitory services behind a new front door — the <strong>Campus Dormitory &amp; Sports Court Gateway</strong>. A round-robin Load Balancer splits traffic across <strong>two API Gateway nodes</strong> (<code>gw-node-1</code> and <code>gw-node-2</code>) sitting in front of two core services and one aggregation tier: <strong><code>courts-node</code></strong> (Node.js service for court details, pricing, catalog, legacy mobile bookings, live SSE scoreboards, and booking writes), <strong><code>dorm-spring</code></strong> (Spring Boot service for private resident profiles, dorm meters, notices, and court managers), and <strong><code>bff-graphql</code></strong> (dedicated Web BFF, Mobile BFF, and GraphQL gateway).</p>
<p>Think of this gateway as the front desk of a busy campus sports complex with two reception counters sharing one digital whiteboard: the receptionist strips fake VIP stickers off incoming envelopes before stamping the verified membership tier, hides internal office memos before handing receipts back, and never holds back a live loudspeaker announcement (SSE) to re-read it in the back room. The shared digital whiteboard posts separate price sheets for Free and Pro members (never pinning a resident's private dorm balance sheet on the wall!), keeps Vietnamese and English flyers in separate pockets, and erases both counters simultaneously whenever prices change. At the door, a single browser checkpoint handles CORS without double-stamping passes, a vacuum sealer compresses only thick paper catalogs (skipping tiny slips and sealed photos), a strict kitchen timer prevents hung counters without ever re-submitting a paid booking, and dedicated Web vs. Mobile concierge desks assemble multi-office packages even when the optional weather desk is offline.</p>
<p>Right now the draft gateway fails 9 out of 10 automated checks: forged <code>X-Internal-Role: admin</code> headers sneak through, upstream <code>Cache-Control</code> gets overwritten with <code>no-store</code>, legacy mobile bookings fail <code>400</code> while live SSE scoreboards collapse into a single buffered chunk, Pro pricing and private dorm profiles leak to Free residents, uncompressed English clients crash on cached gzip bytes, cache-busting query parameters drop hit rate to <code>0/12</code>, purging Node 2 leaves Node 1 serving stale v1 prices, CORS Preflight fails <code>401</code> and duplicates <code>Access-Control-Allow-Origin</code>, tiny pings and PNGs get gzipped, a <code>POST</code> write retries twice after timeout (creating duplicate bookings!), an optional weather <code>500</code> crashes both Web and Mobile BFFs with <code>502</code>, and the GraphQL endpoint suffers from N+1 manager queries plus unrestricted alias amplification. Your team lead assigns ticket <strong>GW-405</strong>: <em>"Patch all 9 Chapter 4 defects until the automated suite scores 10/10, prove every fix with live <code>curl</code> and Redis inspection, and hand over an equivalent Kong OSS <code>kong:3.9</code> DB-less configuration."</em></p>

<div class="note-ct"><strong>Real production lessons behind these checks:</strong> on <code>cuongthai.com</code> (Cloudflare &rarr; Nginx &rarr; Docker Compose on a single 6 GB RAM VPS with media on Cloudflare R2), three real operational incidents mirror this lab directly: Nginx once swallowed Next.js <code>Cache-Control</code> headers, Cloudflare terminates requests running past ~100–125 seconds with HTTP <code>524</code> (forcing long AI jobs onto streams or background workers), and live gateway benchmarks caught a "fake stream" where an intermediate layer buffered chunks so hundreds arrived in the same millisecond. At global scale, the <strong>Meta/Facebook outage on October 4, 2021</strong> (per Meta Engineering's official postmortem) proved that one unchecked edge configuration change can disrupt an entire platform — which is why every transform rule, cache key, CORS list, and timeout in Chapter 4 belongs in Git behind automated tests.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Load Balancer &amp; Edge CORS</span><span class="lz-v">Round-robin LB (<code>127.0.0.1:21445</code>) routes to <code>gw-node-1</code> (<code>:21443</code>) and <code>gw-node-2</code> (<code>:21444</code>). Preflight <code>OPTIONS</code> short-circuits <code>204</code> before auth; exact allowlist CORS headers attach cleanly to both success and <code>401</code>/<code>504</code> responses.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Transform, Compression &amp; Timeouts</span><span class="lz-v">Strips forged client headers before adding trusted role, scrubs stack headers and internal JSON fields with UTF-8 <code>Buffer.byteLength</code>, bypasses buffering on SSE, applies <code>brotli(q=4)</code>/<code>gzip(5)</code> only above <code>1024 B</code> on compressible MIME types, and enforces <code>504</code> timeouts with <code>retries: 0</code> on <code>POST</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Shared Redis 8.2.2 Proxy Cache</span><span class="lz-v">Both gateway nodes read and write shared Redis (<code>:21440</code>) using keys scoped by Consumer ID, normalized <code>Accept-Language</code> + <code>Accept-Encoding</code>, and allowlisted query params (<code>sport</code> only); private <code>no-store</code> routes always return <code>X-Cache-Status: Bypass</code>; admin updates purge keys across both nodes at once.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · BFF / GraphQL &amp; Core Services</span><span class="lz-v"><code>bff-graphql</code> (<code>:21446</code>) fans out across <code>courts-node</code> (<code>:21441</code>) and <code>dorm-spring</code> (<code>:21442</code>) using <code>Promise.allSettled</code> + <code>180 ms</code> branch timeouts (Web full vs. Mobile compact) and guards <code>/graphql</code> with DataLoader batching, max depth 4, and max 8 aliases.</span></div>
</div>

<h3>📋 Lab requirements (10 checks covering all 4 Chapter 4 lessons)</h3>
<ol>
  <li><strong>Predict before running (baseline <code>T1</code>):</strong> read <code>chay/api-gateway-4-5-lab/01-starter-ch4-transform-cache-bff.mjs</code>, write down which checks will pass or fail, then run it to confirm baseline score <code>1/10</code> (only <code>GET /api/v1/health</code> across both nodes passes).</li>
  <li><strong>Sanitize headers without swallowing <code>Cache-Control</code> (<code>T2</code> — Lesson 4.1):</strong> strip client-supplied <code>X-Internal-Role</code> and <code>X-Debug-Bypass</code> before injecting trusted <code>X-Internal-Role: resident</code>; remove <code>X-Powered-By</code> and <code>X-Db-Shard</code> from upstream responses; add <code>X-Content-Type-Options: nosniff</code> while preserving upstream <code>Cache-Control: public, max-age=30</code>.</li>
  <li><strong>Legacy UTF-8 JSON bridge, OWASP API3 scrubbing &amp; true SSE pass-through (<code>T3</code> — Lesson 4.1):</strong> rewrite <code>courtCode &rarr; court_code</code> and <code>startSlot &rarr; start_slot</code> on <code>POST /api/v1/bookings/legacy</code> (recalculating <code>Content-Length</code> via UTF-8 <code>Buffer.byteLength</code> for Vietnamese text like <code>Sân-A1</code>), remove <code>internal_vendor_fee_vnd</code> and <code>db_replica_ip</code> from the response, and stream <code>GET /api/v1/scoreboard/stream</code> chunk-by-chunk with zero RAM buffering (<code>sseSpanMs &gt;= 100</code>).</li>
  <li><strong>Consumer-isolated cache keys &amp; strict <code>Bypass</code> on private routes (<code>T4</code> — Lesson 4.2):</strong> include server-resolved <code>consumer.id</code> in the cache key for <code>GET /api/v1/courts/pricing</code> so Free residents always get <code>80000</code> (never Pro's <code>55000</code>) with <code>X-Cache-Status: Hit</code> on repeat calls, and enforce <code>X-Cache-Status: Bypass</code> on <code>GET /api/v1/me/dorm-profile</code> (<code>private, no-store</code>).</li>
  <li><strong>Normalized <code>Vary</code> &amp; query allowlist against cache busting (<code>T5</code> — Lesson 4.2):</strong> key <code>GET /api/v1/courts/catalog</code> by normalized <code>Accept-Language</code> (<code>vi</code>/<code>en</code>), normalized <code>Accept-Encoding</code> (<code>br</code>/<code>gzip</code>/<code>identity</code>), and allowlisted <code>sport</code> only (ignoring <code>utm_source</code> and random <code>cb=1..12</code>), return <code>Vary: Accept-Language, Accept-Encoding</code>, and achieve at least <code>11/12</code> cache hits under cache-busting probes.</li>
  <li><strong>Shared Redis cache &amp; synchronous cross-node purge (<code>T6</code> — Lesson 4.2):</strong> replace per-node RAM <code>Map</code> with shared Redis 8.2.2 so <code>POST /api/v1/admin/courts/pricing</code> (<code>v2</code> / <code>90000</code>) invalidates <code>cache:pricing:*</code> for BOTH <code>gw-node-1</code> and <code>gw-node-2</code> immediately, followed by shared cache hits on <code>v2</code>.</li>
  <li><strong>Centralized CORS without duplicate headers or broken errors (<code>T7</code> — Lesson 4.3):</strong> short-circuit <code>OPTIONS</code> Preflight with <code>204</code> and <code>Access-Control-Max-Age: 600</code> BEFORE checking API keys; strip upstream <code>Access-Control-Allow-Origin: *</code> so responses carry exactly <code>1</code> allowlisted origin header; keep CORS headers + <code>Vary: Origin</code> on gateway-generated <code>401</code> responses; omit CORS headers for untrusted origins like <code>https://evil.example.net</code>.</li>
  <li><strong>Smart compression &amp; safe timeout/retry policy (<code>T8</code> — Lesson 4.3):</strong> compress large JSON catalogs with <code>brotli</code> (quality 4, shrinking below <code>1500 B</code>) when accepted, skip compression below <code>1024 B</code> (<code>/courts/ping</code>) and on <code>image/png</code> (<code>/courts/logo.png</code>); cut <code>/courts/slow</code> with <code>504 Gateway Timeout</code> in under <code>500 ms</code>; enforce <code>retries: 0</code> on <code>POST /bookings/create</code> (<code>postExecs === 1</code>) and <code>retries: 1</code> on idempotent <code>GET /courts/flaky</code> (<code>200 OK</code>).</li>
  <li><strong>Web vs. Mobile BFF with <code>Promise.allSettled</code> partial degradation (<code>T9</code> — Lesson 4.4):</strong> fan out across 5 branches with a <code>180 ms</code> per-branch timeout, classify <code>courts</code>/<code>bookings</code>/<code>dorm</code> as critical and <code>notices</code>/<code>weather</code> as optional so both BFF endpoints return <code>200 OK</code> with <code>X-Partial-Degradation: true</code> and <code>degradedServices: ["notices", "weather"]</code>, while Mobile BFF payload stays under 35% of Web BFF bytes.</li>
  <li><strong>GraphQL Gateway batching &amp; abuse guards (<code>T10</code> — Lesson 4.4):</strong> collapse N+1 manager lookups on 8 courts into <code>1</code> batched call to <code>dorm-spring</code>, and reject queries exceeding depth <code>4</code> or <code>8</code> aliases with <code>400</code> and <code>0</code> downstream calls.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">CORS Preflight &amp; Auth</span><span class="lz-d">Short-circuit <code>OPTIONS</code> (<code>204</code>) before key check; always attach exact allowlist CORS + <code>Vary: Origin</code> even on <code>401</code>/<code>504</code> errors.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">Header &amp; Body Rules</span><span class="lz-d"><code>remove</code> forged headers before <code>add</code>, scrub stack headers &amp; internal JSON with UTF-8 byte length, and pass SSE through unbuffered.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">Shared Redis Cache &amp; Compression</span><span class="lz-d">Key by Consumer + normalized <code>Vary</code> + allowlisted query; <code>Bypass</code> private routes; purge globally; compress only &ge; 1 KB text/JSON.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4</span><span class="lz-t">Timeouts, BFF &amp; GraphQL Guard</span><span class="lz-d">Enforce <code>504</code> funnel with <code>retries: 0</code> on <code>POST</code>; fan out via <code>Promise.allSettled</code>; batch N+1 and block deep/alias GraphQL queries.</span></div>
</div>

<h3>▶️ Runnable starter code — sample topic “Campus Dormitory &amp; Sports Court Gateway”</h3>
<p class="note-ct"><strong>Note on sample topic, prerequisites &amp; measurement environment:</strong> the starter and reference scripts deliberately use <em>Campus Dormitory &amp; Sports Court Gateway</em> — NOT LabFlow Gateway or the four suggested course variants — so you practice every Chapter 4 skill without copying a pre-made solution for your own project. All Node.js, Redis, and <code>curl</code> outputs below were captured from a real single local run on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2; timings on your machine will differ slightly). <strong>To run outside this repo on your own machine</strong> (without helper <code>cong-cu/redis-tam.mjs</code>): install <code>ioredis</code> via <code>npm init -y &amp;&amp; npm i ioredis</code>, start Redis with <code>docker run --rm -p 127.0.0.1:6379:6379 redis:7-alpine</code>, remove the <code>batRedisTam</code> import line, and run <code>REDIS_URL=redis://127.0.0.1:6379 node 01-starter-ch4-transform-cache-bff.mjs</code>.</p>

<pre><code class="language-javascript">// chay/api-gateway-4-5-lab/01-starter-ch4-transform-cache-bff.mjs (core excerpt — full 871-line file in chay/api-gateway-4-5-lab/)
// LAB 4 STARTER (baseline 1/10): intentionally keeps 9 Chapter 4 defects (T2..T10)
import http from 'node:http';
import zlib from 'node:zlib';

function createStarterGatewayNode(nodeName) {
  const localCache = new Map(); // BUG T6: per-node RAM cache instead of shared Redis

  return http.createServer(async (req, res) =&gt; {
    const u = new URL(req.url, 'http://127.0.0.1');
    const origin = req.headers.origin;
    const base = { 'X-Gateway-Node': nodeName };

    // BUG T7: API key check runs BEFORE CORS Preflight OPTIONS, and 401 drops CORS headers
    const consumer = CONSUMERS[req.headers['x-api-key']];
    if (!isPublic &amp;&amp; !consumer) {
      res.writeHead(401, { ...base, 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'UNAUTHORIZED' }));
    }

    // BUG T2: "add-only" leaves forged X-Internal-Role: admin; leaks X-Powered-By; overwrites Cache-Control
    if (req.method === 'GET' &amp;&amp; u.pathname === '/api/v1/courts/detail') {
      const fwdHeaders = { ...req.headers };
      if (!fwdHeaders['x-internal-role']) fwdHeaders['x-internal-role'] = 'resident';
      const up = await rawRequest({ port: PORTS.courts, path: &#96;/courts/detail&#36;{u.search}&#96;, headers: fwdHeaders });
      res.writeHead(up.status, { ...base, ...up.headers, 'cache-control': 'no-store' });
      return res.end(up.body);
    }

    // BUG T4 + T6 + T7: raw pathname cache key leaks Pro pricing &amp; profile to Free, duplicates ACAO
    if (req.method === 'GET' &amp;&amp; (u.pathname === '/api/v1/courts/pricing' || u.pathname === '/api/v1/me/dorm-profile')) {
      const cacheKey = u.pathname;
      if (localCache.has(cacheKey)) {
        const hit = localCache.get(cacheKey);
        const rawOut = [['X-Gateway-Node', nodeName], ['Content-Type', 'application/json'], ['X-Cache-Status', 'Hit']];
        if (hit.upAcao) rawOut.push(['Access-Control-Allow-Origin', hit.upAcao]);
        if (origin === ALLOWED_ORIGIN) rawOut.push(['Access-Control-Allow-Origin', ALLOWED_ORIGIN]);
        res.writeHead(200, rawOut.flat());
        return res.end(hit.body);
      }
      // ... misses &amp; stores blindly in per-node RAM Map
    }

    // BUG T8b: retries non-idempotent POST on timeout -&gt; duplicate booking!
    if (req.method === 'POST' &amp;&amp; u.pathname === '/api/v1/bookings/create') {
      const raw = await readRawBody(req);
      for (let attempt = 1; attempt &lt;= 2; attempt++) {
        try {
          const up = await rawRequest({ port: PORTS.courts, method: 'POST', path: '/bookings/create', body: raw, timeoutMs: 200 });
          res.writeHead(up.status, { ...base, 'content-type': 'application/json' });
          return res.end(up.body);
        } catch {
          if (attempt === 2) {
            res.writeHead(502, { ...base, 'content-type': 'application/json' });
            return res.end(JSON.stringify({ error: 'RETRIED_POST_FAILED' }));
          }
        }
      }
    }
    // ... T3 (no rename + buffered SSE), T5 (no Vary + raw query), T9 (Promise.all), T10 (N+1 + no GraphQL guard)
  });
}</code></pre>

<p><strong>Real baseline output when running the starter script</strong> (<code>node chay/api-gateway-4-5-lab/01-starter-ch4-transform-cache-bff.mjs</code>, exit code <code>1</code>):</p>
<div class="out">[PASS] T1 — status=200/200, nodes=gw-node-1 &amp; gw-node-2
[FAIL] T2 — role=admin debug="true" xPoweredBy=true cacheControl="no-store"
[FAIL] T3 — legacyStatus=400 leakedFee=false sseChunks=1 sseSpanMs=0
[FAIL] T4 — freePrice=55000 free2Cache=Hit freeProfileOwner=resident-pro profileCache=Hit
[FAIL] T5 — enLang=CORRUPT_GZIP_BYTES vary="" cbHits=0/12
[FAIL] T6 — reads=[gw-node-1:v1/55000/Hit, gw-node-2:v2/90000/Miss, gw-node-1:v1/55000/Hit, gw-node-2:v2/90000/Hit]
[FAIL] T7 — preflight=401 acaoCount=2 err401Acao="" evilAcao="*"
[FAIL] T8 — brEnc=gzip(485B) pingEnc=gzip pngEnc=gzip slow=200/1202ms postExecs=2 flaky=503
[FAIL] T9 — web=502(54B) mob=502(54B) degraded=false totalMs=4
[FAIL] T10 — batchManagerCalls=8 aliasStatus=200(calls=15) deepStatus=200

LAB 4 STARTER SCORE: 1/10</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Four silent killer bugs visible right in that starter output.</strong> Look closely at <code>T4</code>, <code>T5</code>, <code>T6</code>, and <code>T8</code>: (1) <code>freeProfileOwner=resident-pro</code> is a live <strong>BOLA (OWASP API1:2023)</strong> data leak — one resident just read another resident's private dorm room and wallet balance straight out of gateway cache; (2) <code>enLang=CORRUPT_GZIP_BYTES</code> happens when a cached gzip response is handed to an uncompressed client because <code>Accept-Encoding</code> was missing from the cache key; (3) <code>gw-node-1</code> keeps serving stale <code>v1/55000</code> after <code>gw-node-2</code> purged to <code>v2/90000</code> because Kong OSS <code>proxy-cache</code> defaults to per-node RAM (<code>strategy: memory</code>); and (4) <code>postExecs=2</code> proves that retrying a timed-out <code>POST</code> executes the booking twice on the backend even though the client thinks it failed! Always strip before adding headers, scope cache keys safely, purge via shared Redis when scaling past 1 node, and set <code>retries: 0</code> on non-idempotent writes.</p></div>

<h3>💡 Hints in 3 progressive tiers (try first before reading)</h3>
<p>Copy <code>01-starter-ch4-transform-cache-bff.mjs</code> to your working file and patch <code>T2</code> through <code>T10</code> yourself first. Only read Tier 1 if stuck, then Tier 2, then Tier 3.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Mental model &amp; execution order</div><div class="lz-nsub">Process every request in a strict order: (1) handle <code>OPTIONS</code> Preflight before auth so browsers can ask permission; (2) sanitize headers by deleting untrusted keys before setting trusted ones; (3) never buffer <code>text/event-stream</code> or cache <code>private</code>/<code>no-store</code> responses; (4) separate <em>critical</em> vs. <em>optional</em> branches in BFF; (5) reject malformed/expensive GraphQL queries before running any resolver.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Exact data structures &amp; keys to build</div><div class="lz-nsub">For <code>T3</code>, recalculate <code>Content-Length</code> with <code>Buffer.byteLength(buf)</code> (not <code>str.length</code>, because <code>Sân-A1</code> has multi-byte UTF-8) and pipe SSE via <code>proxyRes.on('data', c =&gt; res.write(c))</code>. For <code>T4–T6</code>, move cache storage to <code>redis.get</code>/<code>redis.set(..., 'EX', 60)</code> using keys <code>cache:pricing:&#36;{consumer.id}</code> and <code>cache:catalog:&#36;{sport}:&#36;{normLang}:&#36;{normEnc}</code>, and delete <code>cache:pricing:*</code> on admin updates (using <code>redis.scanStream</code> + <code>unlink</code>, never <code>KEYS *</code> in production). For <code>T8</code>, use <code>zlib.brotliCompressSync</code> at quality <code>4</code> only when <code>byteLength &gt;= 1024</code> and MIME is not <code>image/*</code> or <code>text/event-stream</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Specific guardrails for T7, T8, T9 &amp; T10</div><div class="lz-nsub">In <code>T7</code>, strip any upstream header starting with <code>access-control-</code> before writing gateway CORS headers (and spread <code>...cors</code> into the <code>401</code> and <code>504</code> branches too). In <code>T8</code>, map <code>err.code === 'ETIMEDOUT'</code> to <code>504</code>, remove the retry loop from <code>POST /bookings/create</code>, and add a 1-retry loop only on <code>GET /courts/flaky</code> when <code>status &gt;= 500</code>. In <code>T9</code>, switch <code>Promise.all</code> to <code>Promise.allSettled</code> with <code>timeoutMs: 180</code> and return a trimmed 4-field object for <code>/bff/mobile/home</code>. In <code>T10</code>, count brace nesting depth (&gt; 4 &rarr; <code>400</code>), count aliases (&gt; 8 &rarr; <code>400</code>), and collect <code>uniqueIds = [...new Set(courts.map(c =&gt; c.managerId))]</code> into one <code>/managers?ids=...</code> call.</div></div></div>
</div>

<h3>📏 Grading rubric (10 points total, pass at 7/10)</h3>
<table>
  <thead>
    <tr><th>Check</th><th>Chapter 4 skill verified</th><th>Points</th><th>Pass condition</th></tr>
  </thead>
  <tbody>
    <tr><td><code>T1</code></td><td>Baseline dual-node LB routing</td><td>1</td><td><code>GET /api/v1/health</code> returns <code>200</code> from both <code>gw-node-1</code> and <code>gw-node-2</code>.</td></tr>
    <tr><td><code>T2</code></td><td>Header sanitization &amp; <code>Cache-Control</code> safety (4.1)</td><td>1</td><td><code>x-echo-role=resident</code>, <code>x-echo-debug=""</code>, no <code>X-Powered-By</code>/<code>X-Db-Shard</code>, <code>Cache-Control: public, max-age=30</code> preserved, <code>nosniff</code> added.</td></tr>
    <tr><td><code>T3</code></td><td>Legacy UTF-8 JSON bridge, API3 scrub &amp; SSE pass-through (4.1)</td><td>1</td><td><code>POST /bookings/legacy</code> returns <code>200</code> with <code>court_code: "Sân-A1"</code> and zero internal fields; SSE delivers 3 chunks over <code>&gt;= 100 ms</code>.</td></tr>
    <tr><td><code>T4</code></td><td>Consumer-scoped cache &amp; private <code>Bypass</code> (4.2)</td><td>1</td><td>Free consumer gets <code>80000</code> + <code>Hit</code> on retry; <code>/me/dorm-profile</code> returns own resident with <code>Bypass</code>.</td></tr>
    <tr><td><code>T5</code></td><td>Normalized <code>Vary</code> &amp; query allowlist (4.2)</td><td>1</td><td>English identity client parses valid JSON (no gzip corruption), <code>Vary</code> includes <code>Accept-Language</code>, and <code>cb=1..12</code> scores &ge; <code>11/12</code> hits.</td></tr>
    <tr><td><code>T6</code></td><td>Shared Redis cache &amp; cross-node invalidation (4.2)</td><td>1</td><td>After admin price update to <code>v2/90000</code>, all 4 reads across both nodes return <code>v2/90000</code> with shared <code>Hit</code>.</td></tr>
    <tr><td><code>T7</code></td><td>Centralized CORS &amp; error headers (4.3)</td><td>1</td><td><code>OPTIONS</code> returns <code>204</code> without key; exactly <code>1</code> <code>ACAO</code> header; <code>401</code> includes allowlisted <code>ACAO</code>; evil origin gets none.</td></tr>
    <tr><td><code>T8</code></td><td>Smart Brotli/gzip + <code>504</code> timeout + safe retry (4.3)</td><td>1</td><td>Large catalog uses <code>br</code> (&lt; 1500 B), ping/PNG uncompressed, slow returns <code>504</code> &lt; 500 ms, <code>POST</code> executes <code>1</code> time, flaky <code>GET</code> recovers <code>200</code>.</td></tr>
    <tr><td><code>T9</code></td><td>Web vs. Mobile BFF &amp; partial degradation (4.4)</td><td>1</td><td>Both return <code>200</code> + <code>X-Partial-Degradation: true</code> + <code>["notices","weather"]</code>; Mobile payload &lt; 35% of Web bytes.</td></tr>
    <tr><td><code>T10</code></td><td>GraphQL DataLoader batching &amp; abuse guards (4.4)</td><td>1</td><td>8 courts fetch managers in <code>1</code> batch call; 15 aliases and depth-6 query rejected <code>400</code> with <code>0</code> upstream calls.</td></tr>
  </tbody>
</table>

<h3>🔍 Live verification with real <code>curl</code> &amp; shared Redis inspection</h3>
<p>Passing unit assertions is step one — in production you verify the actual wire headers with <code>curl</code> and inspect Redis keys directly. Notice how every <code>curl</code> command below stores sample API keys in shell variables first (never hardcoding secrets inline inside headers or command histories).</p>

<pre><code class="language-bash"># Run the live curl + Redis 8.2.2 audit script against the patched two-node cluster:
node chay/api-gateway-4-5-lab/03-live-curl-audit.mjs

# Equivalent manual curl probes against any running gateway on :21445 (or Kong on :8000):
KEY_FREE=key-free-01
KEY_PRO=key-pro-01
curl -i "http://127.0.0.1:21445/api/v1/courts/detail?id=C01" -H "x-api-key: $KEY_FREE" -H "x-internal-role: admin" -H "x-debug-bypass: true"
curl -i -X OPTIONS "http://127.0.0.1:21445/api/v1/courts/pricing" -H "Origin: https://campus.example.edu" -H "Access-Control-Request-Method: GET"
curl -o /dev/null -s -w "br=%{size_download}&#92;n" "http://127.0.0.1:21445/api/v1/courts/catalog?sport=all" -H "Accept-Language: en" -H "Accept-Encoding: br"</code></pre>

<p><strong>Real output captured from <code>03-live-curl-audit.mjs</code></strong> (macOS arm64, Node v26.8.1, Redis 8.2.2):</p>
<div class="out">=== 1. Header Sanitization (4.1) ===
HTTP/1.1 200 OK
X-Gateway-Node: gw-node-1
cache-control: public, max-age=30
x-echo-role: resident
x-echo-debug: 
x-content-type-options: nosniff

=== 2. Shared Redis Cache &amp; Purge across 2 Nodes (4.2) ===
Free #1 -&gt; HTTP/1.1 200 OK | X-Gateway-Node: gw-node-1 | x-cache-status: Miss | body={"version":"v1","tier":"free","price_vnd":80000}
Free #2 -&gt; HTTP/1.1 200 OK | X-Gateway-Node: gw-node-2 | x-cache-status: Hit | body={"version":"v1","tier":"free","price_vnd":80000}
Redis keys before purge: ["cache:pricing:resident-free","cache:pricing:resident-pro"]
Purge -&gt; HTTP/1.1 200 OK | x-cache-purged: 2
After purge -&gt; HTTP/1.1 200 OK | X-Gateway-Node: gw-node-2 | x-cache-status: Miss | body={"version":"v2","tier":"free","price_vnd":90000}

=== 3. Centralized CORS &amp; Error Headers (4.3) ===
OPTIONS -&gt; HTTP/1.1 204 No Content | access-control-allow-origin: https://campus.example.edu | access-control-max-age: 600 | Vary: Origin
401 Err -&gt; HTTP/1.1 401 Unauthorized | access-control-allow-origin: https://campus.example.edu | Vary: Origin

=== 4. Smart Compression Byte Savings (4.3) ===
identity=8568 bytes | brotli(q=4)=357 bytes | saved=95.8%

=== 5. Timeout 504 &amp; Mobile BFF Partial Degradation (4.3 + 4.4) ===
Slow route -&gt; HTTP/1.1 504 Gateway Timeout | X-Gateway-Node: gw-node-1 | body={"error":"GATEWAY_TIMEOUT"}
Web BFF=3598 B | Mobile BFF=143 B | HTTP/1.1 200 OK | x-partial-degradation: true
Mobile JSON: {"room":"B2-409","openCourtCount":6,"nextBooking":{"id":"BK-901","courtId":"C1","slot":"18:00-19:00"},"degradedServices":["notices","weather"]}

=== 6. GraphQL Alias Amplification Block (4.4) ===
HTTP/1.1 400 Bad Request | X-Gateway-Node: gw-node-2 | body={"error":"GRAPHQL_QUERY_COST_EXCEEDED","aliases":12,"maxAliases":8}</div>

<p>Look at those numbers from a single real run: <code>Free #1</code> missed on <code>gw-node-1</code> and <code>Free #2</code> immediately got a shared Redis <code>Hit</code> on <code>gw-node-2</code>; Brotli quality 4 shrank the catalog from <code>8568 bytes</code> down to <code>357 bytes</code> (saving <code>95.8%</code> over mobile networks); Mobile BFF trimmed the dashboard from <code>3598 B</code> down to <code>143 B</code> (a <code>96.0%</code> reduction) while gracefully listing <code>degradedServices: ["notices", "weather"]</code>; and 12 GraphQL aliases were rejected with <code>400 GRAPHQL_QUERY_COST_EXCEEDED</code> before touching a single backend service.</p>

<h3>✅ Reference solution (read only after finishing your attempt)</h3>
<p>Compare your fixes against the core patches in <code>chay/api-gateway-4-5-lab/02-reference-ch4-transform-cache-bff.mjs</code>. Notice how clean and deliberate the separation of responsibilities is: the gateway owns edge HTTP mechanics (CORS, header hygiene, caching, compression, timeouts, retry rules), while the BFF/GraphQL tier owns multi-service fan-out, payload shaping, DataLoader batching, and query cost validation.</p>

<pre><code class="language-javascript">// chay/api-gateway-4-5-lab/02-reference-ch4-transform-cache-bff.mjs (key patched sections)
// 1) Smart compression selector: enforce 1024 B floor, skip binary images &amp; SSE streams
function chooseEncoding(acceptEncoding, contentType, byteLength) {
  if (byteLength &lt; 1024) return 'identity';
  const ct = String(contentType || '').toLowerCase();
  if (ct.startsWith('image/') || ct.startsWith('text/event-stream')) return 'identity';
  const ae = String(acceptEncoding || '').toLowerCase();
  if (ae.includes('br')) return 'br';
  if (ae.includes('gzip')) return 'gzip';
  return 'identity';
}

// 2) T7 Preflight short-circuit BEFORE auth + T2 strip-before-add + T3 UTF-8 Content-Length
if (req.method === 'OPTIONS') {
  if (!origin || !ALLOWED_ORIGINS.has(origin)) { res.writeHead(403, { 'X-Gateway-Node': nodeName }); return res.end(); }
  res.writeHead(204, base); // includes allowlisted ACAO + Access-Control-Max-Age: 600 + Vary: Origin
  return res.end();
}
// T3: rename top-level JSON keys &amp; compute UTF-8 byte length (not string.length!)
const outBuf = Buffer.from(JSON.stringify(mapped), 'utf8');
// headers: { 'content-length': String(Buffer.byteLength(outBuf)), 'accept-encoding': 'identity' }

// 3) T4–T6 Shared Redis cache keyed by Consumer + normalized Vary + allowlisted query
const redisKey = &#96;cache:catalog:&#36;{sport}:&#36;{normLang}:&#36;{normEnc}&#96;;
const cachedB64 = await redis.get(redisKey);
// On admin pricing update: purge with cursor-based SCAN + UNLINK (never O(N) KEYS * in production!)
async function purgeByPattern(redis, pattern) {
  let purged = 0;
  for await (const batch of redis.scanStream({ match: pattern, count: 100 })) {
    if (batch.length &gt; 0) purged += await redis.unlink(...batch);
  }
  return purged;
}

// 4) T9 BFF fan-out with Promise.allSettled + 180 ms branch timeouts + compact mobile shape
const settled = await Promise.allSettled(branches.map((b) =&gt; b.promise));
// Critical branch failure -&gt; 502; Optional branch failure -&gt; null + degradedServices.push(b.name) + X-Partial-Degradation: true

// 5) T10 GraphQL Guard (depth &lt;= 4, aliases &lt;= 8) + DataLoader batching (1 call instead of 8)
if (measureGraphqlDepth(query) &gt; 4) return res.writeHead(400, ...);
if (aliasMatches.length &gt; 8) return res.writeHead(400, ...);
const uniqueIds = [...new Set(courts.map((c) =&gt; c.managerId))];
const batchRes = await rawRequest({ port: PORTS.dorm, path: &#96;/managers?ids=&#36;{uniqueIds.join(',')}&#96; });</code></pre>

<p><strong>Real output of the reference solution</strong> (<code>node chay/api-gateway-4-5-lab/02-reference-ch4-transform-cache-bff.mjs</code>, exit code <code>0</code>):</p>
<div class="out">[PASS] T1 — status=200/200, nodes=gw-node-1 &amp; gw-node-2
[PASS] T2 — role=resident debug="" xPoweredBy=false cacheControl="public, max-age=30"
[PASS] T3 — legacyStatus=200 leakedFee=false sseChunks=3 sseSpanMs=144
[PASS] T4 — freePrice=80000 free2Cache=Hit freeProfileOwner=resident-free profileCache=Bypass
[PASS] T5 — enLang=en vary="Accept-Language, Accept-Encoding" cbHits=11/12
[PASS] T6 — reads=[gw-node-1:v2/90000/Miss, gw-node-2:v2/90000/Hit, gw-node-1:v2/90000/Hit, gw-node-2:v2/90000/Hit]
[PASS] T7 — preflight=204 acaoCount=1 err401Acao="https://campus.example.edu" evilAcao=""
[PASS] T8 — brEnc=br(357B) pingEnc=none pngEnc=none slow=504/253ms postExecs=1 flaky=200
[PASS] T9 — web=200(3598B) mob=200(143B) degraded=true totalMs=370
[PASS] T10 — batchManagerCalls=1 aliasStatus=400(calls=0) deepStatus=400

LAB 4 REFERENCE SCORE: 10/10</div>

<div class="callout warn"><p><strong>Why never call <code>redis.keys('cache:pricing:*')</code> in production?</strong> Redis executes commands on a <strong>single main thread</strong>. Calling <code>KEYS *</code> sweeps the entire keyspace in one uninterrupted <code>O(N)</code> pass — on a tiny demo with 2 keys it finishes in microseconds, but on a production Redis holding millions of keys it freezes every other gateway request (rate limits, sessions, cache reads) for hundreds of milliseconds or seconds. In production, use one of two safe approaches: (1) <strong>Cursor-based <code>SCAN</code> + <code>UNLINK</code></strong> (used in <code>purgeByPattern</code> above via <code>redis.scanStream({ match, count: 100 })</code>), which walks keys in small batches so other requests keep flowing and frees memory asynchronously; or (2) <strong>Versioned cache keys (<code>O(1)</code> instant invalidation)</strong> — store a tiny counter <code>pricing:ver = "v2"</code> and name keys <code>cache:pricing:v2:resident-free</code>. When prices change, run a single <code>INCR pricing:ver</code>: all gateway nodes immediately switch to reading <code>v3</code> keys without scanning a single key, while old <code>v2</code> keys expire naturally via TTL.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Where Kong OSS <code>kong:3.9</code> stops, and what must live in your BFF/Nginx edge.</strong> Never assume every feature we coded in Node.js has an identical free Kong OSS plugin. Specifically: (1) Kong OSS <code>proxy-cache</code> supports only <code>strategy: memory</code> (per-node RAM) — Redis-backed shared cache belongs to the paid <code>proxy-cache-advanced</code> plugin, so multi-node OSS setups either use short TTLs, push shared caching to Nginx/CDN/Varnish, or cache inside services with Redis; (2) Kong OSS has no built-in Brotli plugin or GraphQL depth/alias guard — enable Nginx <code>gzip</code> via <code>KONG_NGINX_HTTP_GZIP*</code> env vars (or let Cloudflare compress Brotli at the edge) and enforce GraphQL guards + BFF aggregation inside your dedicated BFF service; (3) deep/conditional JSON body rewrites belong to paid <code>*-transformer-advanced</code> plugins or your BFF, while Kong OSS <code>request-transformer</code> / <code>response-transformer</code> excel at header hygiene and flat top-level fields.</p></div>

<h4>Equivalent Kong OSS <code>kong:3.9</code> DB-less configuration (for running with Docker on your machine)</h4>
<p><em>(Note: the authoring machine does not have Docker or Kong installed, so the YAML and <code>curl</code> commands below were not executed here and carry no <code>.out</code> block; equivalent runtime behavior was executed and verified in the Node.js scripts above.)</em></p>

<pre><code class="language-yaml"># docker-compose.yml — Kong OSS kong:3.9 DB-less with Nginx gzip enabled &amp; Admin API locked to 127.0.0.1
services:
  kong:
    image: kong:3.9
    environment:
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
      KONG_PROXY_LISTEN: "0.0.0.0:8000"
      KONG_ADMIN_LISTEN: "127.0.0.1:8001"
      KONG_HEADERS: "off"
      KONG_NGINX_HTTP_GZIP: "on"
      KONG_NGINX_HTTP_GZIP_COMP_LEVEL: "5"
      KONG_NGINX_HTTP_GZIP_MIN_LENGTH: "1024"
      KONG_NGINX_HTTP_GZIP_VARY: "on"
      KONG_NGINX_HTTP_GZIP_PROXIED: "any"
      KONG_NGINX_HTTP_GZIP_TYPES: "application/json text/plain"
    volumes:
      - ./gateway/kong.yml:/kong/declarative/kong.yml:ro
    ports:
      - "127.0.0.1:8000:8000"</code></pre>

<p><strong>Why <code>KONG_NGINX_HTTP_GZIP_PROXIED: "any"</code> matters behind a CDN/proxy:</strong> Nginx defaults to <code>gzip_proxied off</code>, which disables compression whenever a request arrives with a <code>Via</code> header. When Kong sits behind a CDN or edge reverse proxy such as Cloudflare (like <code>cuongthai.com</code>), omitting <code>KONG_NGINX_HTTP_GZIP_PROXIED</code> causes Kong to skip gzip compression silently. Setting <code>"any"</code> (or stricter cache-aware tokens like <code>"expired no-cache no-store private auth"</code>) ensures Kong compresses proxied responses as expected.</p>

<pre><code class="language-yaml"># gateway/kong.yml — Kong OSS 3.9 DB-less (_format_version: "3.0", OSS plugins only)
_format_version: "3.0"
_transform: true

consumers:
  - username: resident-free
    keyauth_credentials:
      - key: key-free-01
  - username: resident-pro
    keyauth_credentials:
      - key: key-pro-01

services:
  - name: courts-read-service
    url: http://courts-node:21441
    retries: 1
    connect_timeout: 1000
    read_timeout: 5000
    write_timeout: 5000
    routes:
      - name: courts-detail-route
        paths: ["/api/v1/courts/detail"]
        methods: ["GET", "OPTIONS"]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: ["x-api-key"]
              run_on_preflight: false
          - name: request-transformer
            config:
              remove:
                headers: ["x-internal-role", "x-debug-bypass"]
              add:
                headers: ["X-Internal-Role:resident"]
          - name: response-transformer
            config:
              remove:
                # Never list Access-Control-Allow-Origin here: cors (PRIORITY=2000) runs before
                # response-transformer (PRIORITY=800) in header_filter and would get wiped out!
                # Disable CORS in upstream services (or use Nginx proxy_hide_header) instead.
                headers: ["X-Powered-By", "X-Db-Shard"]
              add:
                headers: ["X-Content-Type-Options:nosniff", "Referrer-Policy:no-referrer"]
      - name: courts-catalog-route
        paths: ["/api/v1/courts/catalog"]
        methods: ["GET", "OPTIONS"]
        strip_path: false
        plugins:
          - name: proxy-cache
            config:
              strategy: memory
              request_method: ["GET", "HEAD"]
              response_code: [200]
              content_type: ["application/json", "application/json; charset=utf-8"]
              cache_ttl: 60
              cache_control: true
              vary_headers: ["Accept-Language", "Accept-Encoding"]
              vary_query_params: ["sport"]

  - name: bookings-write-service
    url: http://courts-node:21441
    retries: 0
    connect_timeout: 1000
    read_timeout: 3000
    write_timeout: 3000
    routes:
      - name: bookings-create-route
        paths: ["/api/v1/bookings/create"]
        methods: ["POST", "OPTIONS"]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: ["x-api-key"]
              run_on_preflight: false
          - name: request-size-limiting
            config:
              allowed_payload_size: 16
              size_unit: kilobytes

  - name: bff-graphql-service
    url: http://bff-graphql:21446
    retries: 0
    connect_timeout: 1000
    read_timeout: 4000
    write_timeout: 4000
    routes:
      - name: mobile-bff-route
        paths: ["/api/v1/bff/mobile/home"]
        methods: ["GET", "OPTIONS"]
        strip_path: false
      - name: graphql-route
        paths: ["/api/v1/graphql"]
        methods: ["POST", "OPTIONS"]
        strip_path: false
        plugins:
          - name: request-size-limiting
            config:
              allowed_payload_size: 32
              size_unit: kilobytes

plugins:
  - name: cors
    config:
      origins: ["https://campus.example.edu"]
      methods: ["GET", "POST", "OPTIONS"]
      headers: ["x-api-key", "content-type", "accept-language"]
      exposed_headers: ["X-Cache-Status", "X-Partial-Degradation"]
      max_age: 600
      preflight_continue: false</code></pre>

<p>When you bring this stack up with <code>docker compose up</code> on your machine and test it with <code>curl</code> (storing keys in variables first):</p>
<pre><code class="language-bash">KEY_FREE=key-free-01
# 1. Preflight OPTIONS must return 204 without an API key
curl -i -X OPTIONS "http://127.0.0.1:8000/api/v1/courts/detail" -H "Origin: https://campus.example.edu" -H "Access-Control-Request-Method: GET"
# 2. Forged X-Internal-Role: admin must be stripped before reaching upstream; X-Powered-By must disappear
curl -i "http://127.0.0.1:8000/api/v1/courts/detail?id=C01" -H "x-api-key: $KEY_FREE" -H "x-internal-role: admin"
# 3. Repeat catalog GET with different ?cb= values to see X-Cache-Status change from Miss to Hit
curl -i "http://127.0.0.1:8000/api/v1/courts/catalog?sport=badminton&amp;cb=1" -H "Accept-Language: en" -H "Accept-Encoding: gzip" --compressed
curl -i "http://127.0.0.1:8000/api/v1/courts/catalog?sport=badminton&amp;cb=2" -H "Accept-Language: en" -H "Accept-Encoding: gzip" --compressed</code></pre>
<p><strong>What you should expect to see on Kong 3.9:</strong> request #1 returns <code>204 No Content</code> with <code>Access-Control-Allow-Origin: https://campus.example.edu</code> and <code>Access-Control-Max-Age: 600</code> (because <code>run_on_preflight: false</code> lets <code>cors</code> answer before <code>key-auth</code>); request #2 returns <code>200 OK</code> with <code>X-Content-Type-Options: nosniff</code>, zero <code>X-Powered-By</code>, and <code>x-echo-role: resident</code>; request #3 flips <code>X-Cache-Status</code> from <code>Miss</code> to <code>Hit</code> across <code>cb=1</code> and <code>cb=2</code> because <code>vary_query_params</code> whitelists only <code>sport</code>, while returning <code>Content-Encoding: gzip</code> and <code>Vary: Accept-Encoding</code>.</p>

<div class="callout warn"><p><strong>Kong 3.9 plugin priority trap (<code>cors</code> vs. <code>response-transformer</code>):</strong> in Kong, <code>cors</code> has <code>PRIORITY = 2000</code> and <code>response-transformer</code> has <code>PRIORITY = 800</code>, so <code>cors</code> executes <em>before</em> <code>response-transformer</code> during the <code>header_filter</code> phase. Adding <code>Access-Control-Allow-Origin</code> to <code>response-transformer</code>'s <code>remove.headers</code> strips the exact header that Kong's global <code>cors</code> plugin just emitted — breaking both normal requests and <code>OPTIONS</code> Preflight. To prevent duplicate upstream CORS headers cleanly: (1) <strong>disable CORS middleware inside your upstream services</strong> so Kong is the single source of truth; or (2) if you cannot change a third-party upstream, hide its header <em>before</em> Kong's <code>cors</code> phase with Nginx's <code>proxy_hide_header Access-Control-Allow-Origin;</code> (via <code>KONG_NGINX_PROXY_PROXY_HIDE_HEADER: "Access-Control-Allow-Origin"</code> in <code>docker-compose.yml</code>).</p></div>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Stretch A — Stale-While-Revalidate + Stampede Lock in Redis:</strong> extend <code>02-reference-ch4-transform-cache-bff.mjs</code> so when 15 concurrent requests hit an expired catalog key at the exact same millisecond, only 1 request holds a short Redis lock (<code>SET lock:catalog 1 NX PX 1000</code>) to refresh from <code>courts-node</code> while the other 14 wait briefly or serve a soft-expired copy — verify upstream receives <code>1</code> call instead of <code>15</code>.</li>
  <li><strong>Stretch B — Automated CI Policy Gate for Chapter 4:</strong> extend <code>scripts/policy-check.mjs</code> from Milestone 3 to fail any PR whose <code>kong.yml</code> sets <code>retries &gt; 0</code> on a write service (<code>POST</code>/<code>PATCH</code>/<code>DELETE</code>), allows <code>origins: ["*"]</code> on <code>cors</code>, attaches <code>proxy-cache</code> to a route containing <code>/me</code> or <code>/auth</code>, or forgets <code>run_on_preflight: false</code> alongside <code>key-auth</code>.</li>
  <li><strong>Stretch C — Weighted GraphQL Complexity Scoring:</strong> upgrade the GraphQL guard in <code>02-reference-ch4-transform-cache-bff.mjs</code> from simple alias counting to field-cost scoring (e.g. scalar = <code>1</code>, list field = <code>10</code>, manager relation = <code>5</code>, max total cost = <code>50</code>) and add a test proving an oversized list query fails <code>400</code> with <code>0</code> backend hits.</li>
</ul>

<h3>🛠 Course Project Milestone 4 — Transform, cache, CORS, compression, timeouts &amp; BFF for your ongoing project</h3>
<p>Build directly on tag <code>milestone-3</code> from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-5-lab">Lab 3</a>. In Milestone 3 you protected your front door against traffic spikes and abuse; in Milestone 4 you make it fast, clean, browser-safe, and client-friendly without turning your gateway into a bloated monolith.</p>

<p class="note-ct"><strong>Guidance for LabFlow Gateway (your LabFlow AI project):</strong> this section lists requirements, architecture boundaries, and acceptance criteria ONLY — NOT a copy-paste solution. For LabFlow Gateway, add <code>request-transformer</code> (strip forged internal identity/debug headers before adding trusted ones) and <code>response-transformer</code> (remove <code>X-Powered-By</code> / framework fingerprints while keeping Next.js/Express <code>Cache-Control</code> intact — never add <code>Access-Control-Allow-Origin</code> to <code>response-transformer</code> because Kong's <code>cors</code> plugin at priority <code>2000</code> runs before <code>response-transformer</code> at <code>800</code> in <code>header_filter</code>; instead disable CORS middleware in your upstream Express/Next.js services, or hide third-party upstream CORS headers before <code>cors</code> via Nginx <code>proxy_hide_header</code>); enable <code>proxy-cache</code> ONLY on public read routes such as room/equipment catalogs (with <code>cache_control: true</code> and explicit <code>vary_headers</code> / <code>vary_query_params</code> — strictly NEVER on <code>/api/me/*</code>, <code>/api/bookings/*</code>, or <code>/api/ai/*</code>); centralize <code>cors</code> with exact allowlisted frontend origins and <code>run_on_preflight: false</code>; enable <code>KONG_NGINX_HTTP_GZIP*</code> with <code>min_length: 1024</code> while ensuring AI/IoT SSE streams disable buffering; split Kong service definitions into a read service (<code>retries: 1</code>, short <code>read_timeout</code>) and a write service (<code>retries: 0</code> so timed-out room bookings never double-book); build one lightweight Mobile or Dashboard BFF endpoint that aggregates rooms + active bookings + optional IoT telemetry using <code>Promise.allSettled</code> with per-branch timeouts; and document every rule (including why <code>proxy-cache</code> OSS RAM limitations matter across 2 nodes) in <code>docs/adr-04-transform-cache-bff.md</code>.</p>

<table>
  <thead>
    <tr><th>Project topic (chosen in Lesson 0.8)</th><th>What you build in Milestone 4</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Default — LabFlow Gateway</strong></td><td>Header hygiene + preserve <code>Cache-Control</code>; <code>proxy-cache</code> on room catalog only (never personal bookings/AI); centralized CORS + gzip (&ge; 1 KB) + unbuffered SSE; separate read vs. write timeouts with <code>retries: 0</code> on bookings; 1 BFF screen with partial degradation for optional IoT/AI notices.</td></tr>
    <tr><td><strong>Variant 1 — Tiered Weather / FX API</strong></td><td>Temporary field-rename bridge for legacy v1 SDK clients (with sunset date); consumer/region-scoped cache + strict <code>vary_query_params</code> allowlist; gzip compression for historical JSON series; strict <code>read_timeout</code> + <code>retries: 1</code> on read-only endpoints.</td></tr>
    <tr><td><strong>Variant 2 — Event Ticketing / Homestay</strong></td><td>Scrub internal partner/commission fields from responses; cache public event listings with purge-on-update strategy; strict <code>retries: 0</code> on checkout/seat-reservation <code>POST</code>; Mobile BFF trimming event cards by &gt; 70% with graceful fallback if recommendations service times out.</td></tr>
    <tr><td><strong>Variant 3 — Learning Platform BFF (Web + Mobile)</strong></td><td>Separate <code>web-bff</code> (full syllabus &amp; analytics) vs. <code>mobile-bff</code> (compact lesson cards) behind Kong; centralized CORS for web SPA; <code>proxy-cache</code> for public course catalog only (strictly bypassing student progress); GraphQL/BFF guard capping query depth &amp; batching instructor lookups.</td></tr>
    <tr><td><strong>Variant 4 — Mini E-Commerce Gateway</strong></td><td>Strip internal supplier cost fields (OWASP API3); cache product catalog by language + currency with query allowlist; centralized CORS + gzip; <code>retries: 0</code> on <code>POST /orders</code>; storefront BFF using <code>Promise.allSettled</code> so a slow review service never blocks product checkout.</td></tr>
    <tr><td><strong>Variant 5 — Self-chosen (team / personal project)</strong></td><td>Apply all four Chapter 4 pillars (header/body hygiene, safe caching + invalidation plan, centralized CORS/compression/timeout-retry split, and 1 resilient BFF/GraphQL aggregation route) and note any adaptations in <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>Suggested Milestone 4 repository layout (building on Milestone 3):</strong></p>
<pre><code class="language-text">my-api-gateway-project/
├── docker-compose.yml                  # kong:3.9 DB-less (KONG_NGINX_HTTP_GZIP* on, KONG_HEADERS=off) + redis + bff service
├── gateway/
│   ├── services/
│   │   ├── read-service.yaml           # retries: 1, short read_timeout, request/response-transformer, proxy-cache (public only)
│   │   ├── write-service.yaml          # retries: 0, strict size limit, zero cache
│   │   └── bff-service.yaml            # routes to dedicated BFF / GraphQL service
│   └── kong.yml                        # Merged declarative config passing deck file validate
├── bff/
│   └── server.mjs                      # Web/Mobile BFF with Promise.allSettled + branch timeouts (and DataLoader if GraphQL)
├── docs/
│   ├── adr-03-rate-limit-abuse.md      # From Milestone 3
│   └── adr-04-transform-cache-bff.md   # Transform rules, cache matrix (what is NEVER cached), timeout funnel, BFF boundary
├── scripts/
│   ├── policy-check.mjs                # Upgraded: rejects retries&gt;0 on writes, CORS "*", cache on /me|/auth
│   └── ch4-edge-audit.sh               # Automated curl checks: header scrub, cache Hit/Bypass, OPTIONS 204, gzip, 504, BFF degradation
└── NOTES.md                            # Add your 2-sentence Chapter 4 summary</code></pre>

<div class="callout ok">
  <p><strong>🎯 Milestone 4 — Done when:</strong></p>
  <ul>
    <li>Git contains commit/tag <code>milestone-4</code> with updated <code>docker-compose.yml</code>, <code>gateway/kong.yml</code> passing <code>deck file validate</code>, <code>bff/server.mjs</code>, <code>docs/adr-04-transform-cache-bff.md</code>, upgraded <code>scripts/policy-check.mjs</code>, and <code>scripts/ch4-edge-audit.sh</code>.</li>
    <li>Running <code>scripts/ch4-edge-audit.sh</code> proves forged internal headers are stripped, upstream <code>Cache-Control</code> is preserved, public catalog flips <code>Miss &rarr; Hit</code> while private profile stays <code>Bypass</code>, <code>OPTIONS</code> returns <code>204</code> without credentials, duplicate <code>ACAO</code> headers never appear, and large JSON compresses with <code>Vary: Accept-Encoding</code>.</li>
    <li>Stopping or slowing one optional downstream service proves your BFF still returns <code>200 OK</code> within budget with <code>X-Partial-Degradation: true</code>, while a timed-out write <code>POST</code> executes only once (<code>retries: 0</code>).</li>
    <li><code>NOTES.md</code> includes your two own sentences for Chapter 4: <em>what problems transform/cache/CORS/compression/BFF solve at the gateway</em>, and <em>what breaks when a single setting (cache key, <code>Vary</code>, <code>retries</code>, or buffering) is misconfigured</em>.</li>
  </ul>
</div>

<h3>How companies run this in production</h3>
<ul>
  <li><strong>Every gateway transform, cache rule, and CORS allowlist lives in Git with contract tests in staging:</strong> teams run automated <code>curl</code> assertions verifying both positive paths (cache hit, Brotli/gzip savings, <code>OPTIONS 204</code>) and negative paths (forged headers stripped, private routes return <code>Bypass</code>, untrusted origins receive no <code>ACAO</code>) before promoting to production.</li>
  <li><strong>Sunset dates on every legacy transform bridge:</strong> any field-renaming workaround in the gateway gets a tracked expiry ticket and metric on legacy traffic — otherwise temporary glue silently hardens into an unmaintainable Smart Gateway / ESB.</li>
  <li><strong>Timeout budgets are reviewed top-to-bottom as one funnel:</strong> platform teams document exact numbers from client &rarr; CDN (e.g. Cloudflare 125 s) &rarr; gateway &rarr; BFF &rarr; core service &rarr; DB query, keeping <code>retries: 0</code> on every non-idempotent write unless the backend enforces an <code>Idempotency-Key</code>.</li>
  <li><strong>Track cache hit ratio, <code>504</code> rate, and BFF degradation rate per route:</strong> a sudden hit-ratio collapse exposes a cache-busting query bug or high-cardinality <code>Vary</code> header; rising <code>X-Partial-Degradation: true</code> alerts the team that an optional service is sick long before users notice a total outage.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why did enabling <code>proxy-cache</code> on our API Gateway cause Free users to see Pro pricing — and even worse, see another user's profile?"</strong>
    <br /><em>Sample answer:</em> Because the gateway cached responses using only the URL path as the cache key, ignoring both the authenticated Consumer identity and HTTP <code>Cache-Control: private, no-store</code> directives. User-specific endpoints like <code>/me/profile</code> must NEVER be cached at a shared gateway (always <code>Bypass</code>), while tier-specific public catalogs must explicitly include the server-resolved Consumer ID or tier in the cache key and obey <code>cache_control: true</code>.
    <br /><em>Follow-up "why":</em> "Why isn't adding <code>Accept-Language</code> alone enough if the gateway also compresses responses with gzip?"
    <br /><em>Common mistake:</em> Forgetting <code>Accept-Encoding</code> in the cache key / <code>Vary</code> header, which sends raw gzip binary bytes to clients expecting plain JSON and crashes their parser.</li>
  <li><strong>[Fresher &rarr; 1–2 years] "Our frontend team says every authenticated browser request fails CORS with <code>401</code> or 'multiple Access-Control-Allow-Origin values', even though <code>curl</code> works fine. What happened at the gateway?"</strong>
    <br /><em>Sample answer:</em> Two classic gateway-layer CORS mistakes: (1) authentication runs before the browser's <code>OPTIONS</code> Preflight request (which never carries credentials/API keys), causing Preflight to fail <code>401</code> — fix by setting <code>run_on_preflight: false</code> on auth plugins so <code>cors</code> short-circuits <code>204</code> first; (2) both the gateway and the upstream microservice emit <code>Access-Control-Allow-Origin</code>, creating duplicate headers that browsers reject — fix by configuring CORS in one place (the gateway) and disabling upstream CORS middleware (or hiding upstream <code>Access-Control-*</code> headers before Kong's <code>cors</code> phase with Nginx <code>proxy_hide_header</code> — never in Kong's <code>response-transformer</code>, which runs at priority <code>800</code> after <code>cors</code> at <code>2000</code>).
    <br /><em>Follow-up "why":</em> "Why must the gateway still attach CORS headers on its own <code>401</code>, <code>429</code>, and <code>504</code> error responses?"
    <br /><em>Common mistake:</em> Configuring CORS only on successful upstream proxies, so when the gateway returns <code>429</code> or <code>504</code>, the browser hides the real status code behind a generic opaque CORS error.</li>
  <li><strong>[1–2 years] "We enabled retries on Kong to hide transient network blips, and suddenly customers started getting charged or booked twice during slow database spikes. Why?"</strong>
    <br /><em>Sample answer:</em> When a slow <code>POST</code> exceeds Kong's <code>read_timeout</code>, the backend may still finish committing the transaction milliseconds later. If Kong automatically retries that non-idempotent <code>POST</code>, the backend executes it a second time. The rule is to split services or routes so <code>retries: 0</code> on all non-idempotent writes (or require backend <code>Idempotency-Key</code> support), and allow bounded retries (e.g. <code>retries: 1</code>) only on truly idempotent reads like <code>GET</code>.
    <br /><em>Follow-up "why":</em> "How does a 'retry storm' happen when the mobile app, gateway, and BFF each retry 3 times?"
    <br /><em>Common mistake:</em> Thinking retries are always safe or forgetting the multiplicative effect (3 &times; 3 &times; 3 = 27&times; load hitting an already struggling database).</li>
  <li><strong>[3+ years] "Our mobile home screen calls 5 microservices. Should we write a Lua plugin inside Kong to aggregate them, build a dedicated Mobile BFF, or put a GraphQL Gateway in front?"</strong>
    <br /><em>Sample answer:</em> Never put multi-service fan-out inside Kong's event loop — keep the API Gateway thin for cross-cutting concerns (auth, rate limit, TLS, CORS, basic routing) and place aggregation in a dedicated service behind Kong. If Web and Mobile have very different payloads, release cycles, and error degradation rules, build separate lightweight REST BFFs (using <code>Promise.allSettled</code> + per-branch timeouts so optional failures degrade gracefully). Choose a GraphQL Gateway only when many independent clients truly need flexible ad-hoc field selection — and budget upfront for DataLoader batching (to prevent N+1), persisted queries/caching workarounds (since <code>POST /graphql</code> bypasses default HTTP cache), and strict depth/alias cost limits.
    <br /><em>Follow-up "why":</em> "Why can't Kong's standard requests-per-minute rate limiter alone stop a GraphQL Alias Amplification attack?"
    <br /><em>Common mistake:</em> Assuming 1 HTTP <code>POST /graphql</code> equals 1 unit of backend work, when a single POST with 50 aliases can trigger 50 expensive resolver executions unless GraphQL query-cost analysis blocks it.</li>
</ol>

<p><strong>Next step:</strong> test your Chapter 4 instincts with 8 scenario questions in the <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-6-quiz">Chapter 4 Quiz (4.6)</a>, then move into observability at the front door in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Chapter 5 (Lesson 5.1)</a> (and we will revisit circuit breakers and canary rollouts in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Lesson 6.3</a>).</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run the unmodified starter script: <code>node chay/api-gateway-4-5-lab/01-starter-ch4-transform-cache-bff.mjs</code> (if running outside this repo, install <code>ioredis</code>, start <code>docker run --rm -p 127.0.0.1:6379:6379 redis:7-alpine</code>, and pass <code>REDIS_URL=redis://127.0.0.1:6379</code>). Confirm exit code <code>1</code>, <code>LAB 4 STARTER SCORE: 1/10</code>, and inspect the live failures in <code>T2</code>–<code>T10</code> (forged admin role, Free reading Pro's profile, <code>CORRUPT_GZIP_BYTES</code>, stale node v1, <code>postExecs=2</code>, BFF <code>502</code>, and GraphQL N+1 / 15 aliases).</li>
<li>Copy <code>01-starter-ch4-transform-cache-bff.mjs</code> to your own file and patch the 9 bugs layer by layer: (a) header <code>remove + add</code>, UTF-8 JSON bridge &amp; unbuffered SSE (<code>T2–T3</code>), (b) Redis shared cache keyed by Consumer + normalized <code>Vary</code> + query allowlist + global purge (<code>T4–T6</code>), (c) centralized CORS + smart Brotli/gzip + <code>504</code> timeout + safe retry (<code>T7–T8</code>), and (d) BFF <code>Promise.allSettled</code> + GraphQL DataLoader &amp; depth/alias guards (<code>T9–T10</code>). Re-run after each layer.</li>
<li>Run <code>node chay/api-gateway-4-5-lab/02-reference-ch4-transform-cache-bff.mjs</code> to confirm <code>10/10</code> (exit code <code>0</code>), then run <code>node chay/api-gateway-4-5-lab/03-live-curl-audit.mjs</code> to inspect live <code>curl</code> headers, Redis keys before/after purge, <code>95.8%</code> Brotli savings, <code>143 B</code> Mobile BFF payload, and the <code>400 GRAPHQL_QUERY_COST_EXCEEDED</code> block.</li>
<li>Apply Milestone 4 to your ongoing course project repo, run <code>deck file validate</code> and <code>scripts/ch4-edge-audit.sh</code>, update <code>NOTES.md</code>, and tag <code>milestone-4</code>.</li>
</ol>
<p><strong>Done when:</strong> your patched starter script prints <code>10/10</code> with zero <code>[FAIL]</code> lines and exit code <code>0</code>; <code>03-live-curl-audit.mjs</code> confirms <code>x-echo-role: resident</code>, cross-node Redis <code>Miss &rarr; Hit &rarr; Purge &rarr; v2</code>, <code>OPTIONS 204</code> and <code>401</code> both carrying allowlisted CORS, Brotli savings &gt; 90%, Mobile BFF <code>200</code> with <code>x-partial-degradation: true</code>, and GraphQL alias rejection with <code>400</code>; and your project repo has tag <code>milestone-4</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Header sanitization (remove + add)</span><span class="v">Explicitly deleting untrusted client headers (like <code>X-Internal-Role</code>) before attaching gateway-verified values so attackers cannot inject privileges.</span></div>
  <div class="kv"><span class="k">UTF-8 Buffer.byteLength</span><span class="v">The exact byte count of a rewritten JSON body (essential for accented Vietnamese strings) required to keep HTTP <code>Content-Length</code> valid.</span></div>
  <div class="kv"><span class="k">Consumer-scoped cache key &amp; Vary</span><span class="v">Splitting cached variants by server-verified Consumer ID, normalized <code>Accept-Language</code>, and <code>Accept-Encoding</code> so tiers never leak and gzip never corrupts plain clients.</span></div>
  <div class="kv"><span class="k">Cross-node cache invalidation</span><span class="v">Deleting stale keys in a shared store (like Redis) on writes so every gateway replica serves fresh data immediately instead of diverging in local RAM.</span></div>
  <div class="kv"><span class="k">Preflight short-circuit (run_on_preflight: false)</span><span class="v">Letting the gateway's CORS layer answer browser <code>OPTIONS</code> probes with <code>204</code> before authentication runs, while stripping duplicate upstream CORS headers.</span></div>
  <div class="kv"><span class="k">Non-idempotent write safety (retries: 0)</span><span class="v">Disabling automatic gateway retries on <code>POST</code> writes so a slow commit past <code>read_timeout</code> never executes twice and duplicates bookings or charges.</span></div>
  <div class="kv"><span class="k">Partial degradation (Promise.allSettled)</span><span class="v">Returning <code>200 OK</code> with core data plus <code>X-Partial-Degradation: true</code> when optional BFF dependencies fail or time out instead of failing the whole screen with <code>502</code>.</span></div>
  <div class="kv"><span class="k">GraphQL DataLoader &amp; Alias Guard</span><span class="v">Batching repeated downstream lookups into one request (fixing N+1) while blocking deeply nested or multi-alias queries before execution.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Sanitize incoming headers with <code>remove</code> before <code>add</code>, strip stack fingerprints without overwriting upstream <code>Cache-Control</code>, recalculate UTF-8 byte length when rewriting JSON, and never buffer SSE streams in RAM.</li>
  <li>Cache only public or consumer-scoped responses with normalized <code>Vary</code> headers and strict query allowlists, always <code>Bypass</code> <code>private, no-store</code> routes, and plan shared invalidation (Redis) when running multiple gateway nodes since Kong OSS <code>proxy-cache</code> uses local RAM.</li>
  <li>Centralize CORS at the gateway (short-circuit <code>OPTIONS</code> before auth, strip duplicate upstream <code>ACAO</code>, keep CORS on <code>401</code>/<code>504</code> errors), compress only compressible payloads above <code>1024 B</code>, and enforce a strict timeout funnel with <code>retries: 0</code> on non-idempotent <code>POST</code> writes.</li>
  <li>Keep multi-service fan-out out of Kong plugins: build dedicated Web/Mobile BFFs using <code>Promise.allSettled</code> with per-branch timeouts for graceful partial degradation, and protect GraphQL gateways with DataLoader batching plus max-depth and alias-cost limits.</li>
  <li>Verify every Chapter 4 rule with automated positive and negative <code>curl</code> tests in CI before promoting changes, and lock your progress into tag <code>milestone-4</code>.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Documentation (Official)</span><span class="lc-sub">Reference for request/response-transformer, proxy-cache, cors, request-size-limiting, and OSS vs. Enterprise plugin boundaries.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Configuration &amp; Nginx Directives</span><span class="lc-sub">Official reference for KONG_* environment variables, Nginx gzip injection (KONG_NGINX_HTTP_GZIP*), timeouts, and KONG_HEADERS.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — API Gateway &amp; BFF Pattern</span><span class="lc-sub">Chris Richardson's architectural reference on API Gateway responsibilities, request aggregation, and Backends for Frontends.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Covers API1:2023 (BOLA / cross-user leaks), API3:2023 (Excessive Data Exposure), and API4:2023 (Unrestricted Resource Consumption).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Standards</span><span class="lc-sub">Authoritative guide to Cache-Control, Vary, CORS Preflight, Content-Encoding (gzip/br), and 502 vs. 504 gateway status codes.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.5 · Lab 4 &amp; Mốc dự án 4</span>
<h2>Biến đổi, cache, nén và gộp dữ liệu an toàn ở tầng gateway — tự tay vá 9 lỗi thật của Chương 4</h2>
<p class="lead">Sửa header, bật cache, đặt CORS, nén gzip/Brotli, đặt timeout và dựng BFF nghe có vẻ đơn giản trên slide — cho tới khi một header <code>admin</code> giả lọt qua luật <code>add</code>, bảng giá gói Pro rò sang khách gói Free, byte nén gzip làm sập client không nén, một nhịp retry ở gateway tạo trùng hai đơn đặt sân, hay một service phụ bị chậm kéo sập cả màn hình điện thoại. Trong bài lab tổng hợp Chương 4 này, bạn sẽ tự chẩn đoán và vá 9 lỗi thật trên cụm hai node gateway dùng chung Redis 8.2.2 kèm tầng BFF/GraphQL, kiểm định tận mắt bằng lệnh <code>curl</code> thật, đối chiếu sang Kong OSS <code>kong:3.9</code> DB-less và hoàn thành Mốc dự án 4.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá nền: header mặc định Nginx gửi lên upstream (<a href="/courses/nginx/learn?lessonSlug=nginx-3-2-header-len-upstream">Nginx 3.2</a>), danh sách header bảo mật (<a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Web Security 5.4</a>), client di động bản cũ không chịu cập nhật (<a href="/courses/api-design/learn?lessonSlug=api-4-4-app-di-dong">API Design 4.4</a>), cache HTTP &amp; Nginx và bẫy proxy nuốt header (<a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-5-2-cai-gi-duoc-cache">Nginx 5.2</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-3-nginx-nuot-header">Networking 8.3</a>), nền tảng CORS &amp; lỗi cấu hình CORS sai (<a href="/courses/api-design/learn?lessonSlug=api-6-4-cors">API Design 6.4</a>, <a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Web Security 5.2</a>), nền tảng nén dữ liệu (<a href="/courses/nginx/learn?lessonSlug=nginx-4-3-nen">Nginx 4.3</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-3-nen-va-duong-truyen">Node.js 16.3</a>), thử lại &amp; lùi dần phía client (<a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2</a>), giới thiệu GraphQL/gRPC (<a href="/courses/api-design/learn?lessonSlug=api-7-4-khac">API Design 7.5</a>), và suy giảm có chủ đích trong hợp đồng API (<a href="/courses/api-design/learn?lessonSlug=api-8-4-suy-giam">API Design 8.6</a>). Bạn sẽ học sâu hơn về kiến trúc BFF và chịu lỗi phân tán ở khoá <a href="/courses/software-architecture">Software Architecture</a> và <a href="/courses/distributed-systems">Distributed Systems</a>.</p></div>

<p><strong>Tổng hợp trọn bốn bài dạy Chương 4 của khoá này:</strong> bài lab lắp ghép cả bốn trụ cột Chương 4 vào cùng một cụm gateway hai node chạy thật — làm sạch header giả bằng cặp <code>remove + add</code>, gỡ dấu vết công nghệ mà không nuốt <code>Cache-Control</code> của upstream, dựng cầu nối đổi tên trường JSON tính đúng byte UTF-8 (<code>Buffer.byteLength</code>) kèm lọc trường nội bộ theo OWASP API3:2023 và cho luồng SSE (Server-Sent Events — luồng sự kiện một chiều từ server) đi thẳng không đệm RAM (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">Bài 4.1</a>); tách khoá cache theo mã Consumer do máy chủ xác định, bắt buộc <code>Bypass</code> với tuyến <code>private, no-store</code>, chuẩn hoá <code>Vary</code> và danh sách cho phép query chống tấn công phá cache, đồng thời xoá cache đồng bộ trên cả hai node gateway qua Redis dùng chung (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Bài 4.2</a>); gom CORS một chỗ (ngắn mạch Preflight <code>OPTIONS</code> trước bước kiểm khoá, xoá header <code>Access-Control-Allow-Origin</code> trùng từ upstream, giữ header CORS ngay cả trên lỗi <code>401</code>/<code>504</code> do cổng tự sinh), nén thông minh bằng <code>brotli</code>/<code>gzip</code> với ngưỡng sàn <code>1024 B</code> (bỏ qua ảnh PNG và luồng stream), và dựng phễu timeout trả <code>504</code> kèm <code>retries: 0</code> cho lệnh ghi <code>POST</code> không đẳng lũy (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Bài 4.3</a>); cùng tầng BFF (Backend-for-Frontend — backend riêng cho từng loại giao diện) tách Web với Mobile bằng <code>Promise.allSettled</code> suy giảm một phần và cổng GraphQL chống N+1 bằng gom lô DataLoader kèm chốt chặn độ sâu và khuếch đại bí danh (Alias Amplification) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Bài 4.4</a>).</p>

<h3>Bối cảnh &amp; nhiệm vụ thực tế (ticket thực tập GW-405)</h3>
<p>Hãy đặt mình vào tuần thứ năm thực tập ở một đội nền tảng backend. Trường đại học vừa gom mảng quản lý ký túc xá và đặt sân thể thao sau một cổng vào duy nhất — <strong>Cổng Quản lý Ký túc xá &amp; Sân Thể thao Khuôn viên (Campus Dormitory &amp; Sports Court Gateway)</strong>. Một bộ cân bằng tải (Load Balancer) chia vòng tròn lưu lượng qua <strong>hai node API Gateway</strong> (<code>gw-node-1</code> và <code>gw-node-2</code>) đứng trước hai service lõi và một tầng gộp dữ liệu: <strong><code>courts-node</code></strong> (service Node.js phục vụ chi tiết sân, bảng giá theo gói, danh mục sân, đặt lịch từ bản app cũ, bảng tỉ số trực tiếp qua SSE và tạo lịch đặt sân), <strong><code>dorm-spring</code></strong> (service Spring Boot quản lý hồ sơ phòng ở riêng tư, chỉ số điện nước, thông báo ký túc xá và danh sách quản lý sân), cùng <strong><code>bff-graphql</code></strong> (tầng BFF Web, BFF Mobile và GraphQL Gateway riêng).</p>
<p>Hãy liên tưởng cánh cổng này như quầy lễ tân của một khu thể thao ký túc xá lớn có hai quầy phục vụ dùng chung một bảng điện tử: nhân viên lễ tân bóc sạch nhãn "VIP" tự dán trên phong bì trước khi đóng dấu hạng thẻ thật, rút bỏ giấy ghi chú chi phí nội bộ trước khi trao biên lai cho sinh viên, và tuyệt đối không giữ loa phát thanh tỉ số trực tiếp (SSE) lại phòng sau để nghe hết rồi mới phát một cục. Bảng điện tử dùng chung dán tách biệt tờ giá cho gói Free và gói Pro (tuyệt đối không dán sao kê số dư phòng ở cá nhân lên bảng công cộng!), chia riêng ngăn tờ rơi tiếng Việt với tiếng Anh, và khi ban quản lý đổi giá thì xoá sạch bảng ở cả hai quầy trong cùng một giây. Ở cửa chính, một chốt kiểm tra duy nhất đóng dấu thông hành trình duyệt (CORS) mà không đóng đè hai dấu lên nhau, máy ép chân không chỉ ép các cuốn danh mục dày (bỏ qua mẩu giấy nhỏ dưới 1 KB và ảnh đã ép nhựa), đồng hồ bấm giờ cắt ngang các yêu cầu bị treo mà tuyệt đối không bấm đặt lại đơn thanh toán, còn hai quầy trợ lý riêng cho Web và Mobile gom sẵn hồ sơ từ 5 phòng ban — kể cả lúc phòng dự báo thời tiết phụ bị cúp điện thì sinh viên vẫn mở được màn hình chính bình thường.</p>
<p>Bản gateway nháp hiện rớt tới 9/10 tiêu chí tự động: header giả <code>X-Internal-Role: admin</code> lọt thẳng vào backend, <code>Cache-Control</code> từ upstream bị ghi đè thành <code>no-store</code>, app di động bản cũ đặt sân bị lỗi <code>400</code> còn luồng tỉ số SSE biến thành một cục duy nhất trong 0 ms, bảng giá Pro và hồ sơ phòng ở riêng của khách Pro rò sang khách Free, client tiếng Anh không nén vỡ dữ liệu vì ăn nhầm byte gzip, tham số phá cache <code>cb=1..12</code> làm tụt tỉ lệ trúng cache xuống <code>0/12</code>, xoá cache trên node 2 nhưng node 1 vẫn trả giá v1 cũ, CORS Preflight chết <code>401</code> và bị trùng hai dòng <code>Access-Control-Allow-Origin</code>, gói ping tí hon lẫn ảnh PNG đều bị nén gzip, lệnh ghi <code>POST</code> hết giờ tự thử lại hai lượt tạo trùng hai đơn đặt sân, service thời tiết phụ lỗi <code>500</code> kéo sập cả Web lẫn Mobile BFF bằng mã <code>502</code>, và tuyến GraphQL dính lỗi N+1 cộng thêm để lọt truy vấn 15 bí danh và lồng 6 tầng. Trưởng nhóm giao cho bạn ticket <strong>GW-405</strong>: <em>"Vá sạch cả chín lỗi Chương 4 để bộ chấm tự động đạt 10/10, kiểm chứng tận mắt bằng lệnh <code>curl</code> thật cùng khoá Redis dùng chung, rồi bàn giao bản cấu hình Kong OSS <code>kong:3.9</code> DB-less tương đương."</em></p>

<div class="note-ct"><strong>Bối cảnh vận hành thật đứng sau các bài kiểm này:</strong> trên chính <code>cuongthai.com</code> (Cloudflare &rarr; Nginx &rarr; Docker Compose trên một VPS 6 GB RAM, ảnh/video lưu trên Cloudflare R2), ba sự cố và quan sát thực tế khớp thẳng với bài lab này: Nginx từng nuốt mất header <code>Cache-Control</code> của Next.js; Cloudflare cắt các request chờ quá ~100–125 giây bằng mã <code>524</code> (buộc tác vụ AI chạy lâu chuyển sang stream hoặc chạy nền); và phép đo thật trên cổng từng ghi nhận hiện tượng "stream giả" khi lớp trung gian đệm trọn phản hồi khiến hàng trăm mẩu chunk đổ về cùng một mili-giây. Ở tầm thế giới, <strong>sự cố Meta/Facebook ngày 04/10/2021</strong> (theo bài phân tích kỹ thuật chính thức của chính Meta) cho thấy một thay đổi cấu hình mạng thiếu chốt kiểm tự động có thể cắt đứt toàn hệ thống — vì vậy mọi luật biến đổi, khoá cache, CORS và timeout Chương 4 đều phải nằm trong Git và đi qua kiểm thử tự động.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Cân bằng tải &amp; CORS ở biên</span><span class="lz-v">Load Balancer (<code>127.0.0.1:21445</code>) chia vòng tròn sang <code>gw-node-1</code> (<code>:21443</code>) và <code>gw-node-2</code> (<code>:21444</code>). Preflight <code>OPTIONS</code> ngắn mạch <code>204</code> trước bước xác thực; header CORS đúng danh sách trắng gắn sạch trên cả phản hồi thành công lẫn lỗi <code>401</code>/<code>504</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Biến đổi, Nén &amp; Phễu Timeout</span><span class="lz-v">Xoá header giả từ client trước khi gắn vai trò tin cậy, gỡ dấu vết công nghệ và trường JSON nội bộ kèm tính lại <code>Buffer.byteLength</code> UTF-8, cho luồng SSE đi thẳng không đệm, chỉ nén <code>brotli(q=4)</code>/<code>gzip(5)</code> từ <code>1024 B</code> trở lên với MIME nén được, và siết timeout <code>504</code> kèm <code>retries: 0</code> cho <code>POST</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Proxy Cache dùng chung Redis 8.2.2</span><span class="lz-v">Cả hai node gateway đọc/ghi chung Redis (<code>:21440</code>) bằng khoá tách theo Consumer ID, <code>Accept-Language</code> + <code>Accept-Encoding</code> chuẩn hoá và danh sách query cho phép (chỉ <code>sport</code>); tuyến <code>private, no-store</code> luôn trả <code>X-Cache-Status: Bypass</code>; cập nhật giá xoá sạch cache cả hai node cùng lúc.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · BFF / GraphQL &amp; Service lõi</span><span class="lz-v"><code>bff-graphql</code> (<code>:21446</code>) gộp dữ liệu từ <code>courts-node</code> (<code>:21441</code>) và <code>dorm-spring</code> (<code>:21442</code>) bằng <code>Promise.allSettled</code> + timeout <code>180 ms</code> từng nhánh (Web đầy đủ vs. Mobile gọn nhẹ) và bảo vệ <code>/graphql</code> bằng gom lô DataLoader, độ sâu tối đa 4 và tối đa 8 bí danh.</span></div>
</div>

<h3>📋 Yêu cầu bài lab (10 tiêu chí phủ trọn 4 bài Chương 4)</h3>
<ol>
  <li><strong>Đoán trước khi chạy (mốc nền <code>T1</code>):</strong> đọc trước tệp <code>chay/api-gateway-4-5-lab/01-starter-ch4-transform-cache-bff.mjs</code>, ghi ra giấy tiêu chí nào trong <code>T1</code>–<code>T10</code> sẽ đậu/rớt, rồi mới chạy để xác nhận điểm nền <code>1/10</code> (chỉ tuyến <code>GET /api/v1/health</code> qua hai node đậu sẵn).</li>
  <li><strong>Làm sạch header mà không nuốt <code>Cache-Control</code> (<code>T2</code> — Bài 4.1):</strong> xoá sạch <code>X-Internal-Role</code> và <code>X-Debug-Bypass</code> từ client trước khi gắn <code>X-Internal-Role: resident</code>; gỡ <code>X-Powered-By</code> và <code>X-Db-Shard</code> trên phản hồi; gắn <code>X-Content-Type-Options: nosniff</code> nhưng bảo toàn nguyên vẹn <code>Cache-Control: public, max-age=30</code> của upstream.</li>
  <li><strong>Cầu nối đổi tên JSON chuẩn UTF-8, lọc OWASP API3 &amp; pass-through SSE (<code>T3</code> — Bài 4.1):</strong> đổi <code>courtCode &rarr; court_code</code> và <code>startSlot &rarr; start_slot</code> trên <code>POST /api/v1/bookings/legacy</code> (tính lại <code>Content-Length</code> bằng <code>Buffer.byteLength</code> UTF-8 cho chuỗi có dấu như <code>Sân-A1</code>), xoá hai trường nội bộ <code>internal_vendor_fee_vnd</code> và <code>db_replica_ip</code> khỏi phản hồi, và truyền thẳng từng mẩu SSE trên <code>GET /api/v1/scoreboard/stream</code> không đệm RAM (<code>sseSpanMs &gt;= 100</code>).</li>
  <li><strong>Khoá cache tách theo Consumer &amp; <code>Bypass</code> tuyệt đối với tuyến riêng tư (<code>T4</code> — Bài 4.2):</strong> đưa <code>consumer.id</code> do máy chủ tra cứu vào khoá cache của <code>GET /api/v1/courts/pricing</code> để khách Free luôn nhận <code>80000</code> (không bao giờ ăn nhầm giá Pro <code>55000</code>) kèm <code>X-Cache-Status: Hit</code> ở lượt sau, đồng thời bắt buộc <code>X-Cache-Status: Bypass</code> trên <code>GET /api/v1/me/dorm-profile</code> (<code>private, no-store</code>).</li>
  <li><strong>Chuẩn hoá <code>Vary</code> &amp; allowlist query chống phá cache (<code>T5</code> — Bài 4.2):</strong> dựng khoá cache cho <code>GET /api/v1/courts/catalog</code> theo <code>Accept-Language</code> chuẩn hoá (<code>vi</code>/<code>en</code>), <code>Accept-Encoding</code> chuẩn hoá (<code>br</code>/<code>gzip</code>/<code>identity</code>) và chỉ giữ tham số <code>sport</code> (bỏ qua <code>utm_source</code> và <code>cb=1..12</code>), trả <code>Vary: Accept-Language, Accept-Encoding</code>, đạt tối thiểu <code>11/12</code> lượt trúng cache khi bị bắn phá cache.</li>
  <li><strong>Cache dùng chung Redis &amp; xoá đồng bộ trên cả 2 node gateway (<code>T6</code> — Bài 4.2):</strong> thay <code>Map</code> cục bộ trong RAM bằng Redis 8.2.2 dùng chung để khi <code>POST /api/v1/admin/courts/pricing</code> cập nhật sang <code>v2</code> / <code>90000</code>, lệnh xoá <code>cache:pricing:*</code> có hiệu lực ngay lập tức trên CẢ <code>gw-node-1</code> lẫn <code>gw-node-2</code> và các lượt đọc kế tiếp trúng cache <code>v2</code> chung.</li>
  <li><strong>CORS một chỗ không trùng header và không mất trên lỗi (<code>T7</code> — Bài 4.3):</strong> ngắn mạch Preflight <code>OPTIONS</code> bằng <code>204</code> + <code>Access-Control-Max-Age: 600</code> TRƯỚC khi kiểm API key; gỡ bỏ <code>Access-Control-Allow-Origin: *</code> từ upstream để phản hồi chỉ có đúng <code>1</code> dòng <code>ACAO</code>; giữ nguyên header CORS + <code>Vary: Origin</code> trên lỗi <code>401</code> do cổng tự trả; không trả <code>ACAO</code> cho nguồn lạ <code>https://evil.example.net</code>.</li>
  <li><strong>Nén thông minh + Phễu timeout <code>504</code> &amp; luật retry an toàn (<code>T8</code> — Bài 4.3):</strong> nén danh mục JSON lớn bằng <code>brotli</code> (mức 4, gọn xuống dưới <code>1500 B</code>) khi client hỗ trợ, không nén gói nhỏ dưới <code>1024 B</code> (<code>/courts/ping</code>) và ảnh <code>image/png</code> (<code>/courts/logo.png</code>); cắt tuyến <code>/courts/slow</code> bằng <code>504 Gateway Timeout</code> dưới <code>500 ms</code>; đặt <code>retries: 0</code> cho lệnh ghi <code>POST /bookings/create</code> (<code>postExecs === 1</code>) và <code>retries: 1</code> cho tuyến đọc đẳng lũy <code>GET /courts/flaky</code> (<code>200 OK</code>).</li>
  <li><strong>BFF tách Web vs. Mobile với suy giảm một phần bằng <code>Promise.allSettled</code> (<code>T9</code> — Bài 4.4):</strong> gọi song song 5 nhánh với timeout <code>180 ms</code> mỗi nhánh, phân rõ nhánh lõi (<code>courts</code>, <code>bookings</code>, <code>dorm</code>) với nhánh phụ (<code>notices</code>, <code>weather</code>) để cả Web và Mobile BFF đều trả <code>200 OK</code> kèm <code>X-Partial-Degradation: true</code> và <code>degradedServices: ["notices", "weather"]</code>, đồng thời payload Mobile BFF nhỏ hơn 35% dung lượng Web BFF.</li>
  <li><strong>Cổng GraphQL gom lô DataLoader &amp; chặn truy vấn lạm dụng (<code>T10</code> — Bài 4.4):</strong> gom 8 lượt tra quản lý sân thành đúng <code>1</code> lượt gọi lô tới <code>dorm-spring</code> (diệt N+1), đồng thời chặn ngay truy vấn sâu quá <code>4</code> tầng hoặc quá <code>8</code> bí danh bằng mã <code>400</code> với <code>0</code> lượt chạm service phía sau.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chốt 1</span><span class="lz-t">CORS Preflight &amp; Xác thực</span><span class="lz-d">Ngắn mạch <code>OPTIONS</code> (<code>204</code>) trước bước kiểm khoá; luôn gắn đúng nguồn CORS tin cậy + <code>Vary: Origin</code> kể cả trên lỗi <code>401</code>/<code>504</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 2</span><span class="lz-t">Luật Header &amp; Body</span><span class="lz-d"><code>remove</code> header giả trước khi <code>add</code>, lọc dấu vết stack &amp; trường JSON nội bộ bằng byte UTF-8, và truyền thẳng SSE không đệm RAM.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 3</span><span class="lz-t">Redis Cache &amp; Nén thông minh</span><span class="lz-d">Tách khoá theo Consumer + <code>Vary</code> chuẩn hoá + query allowlist; <code>Bypass</code> tuyến riêng; xoá đồng bộ; chỉ nén JSON/chữ &ge; 1 KB.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 4</span><span class="lz-t">Timeout, BFF &amp; GraphQL Guard</span><span class="lz-d">Siết phễu <code>504</code> kèm <code>retries: 0</code> cho <code>POST</code>; gộp BFF bằng <code>Promise.allSettled</code>; gom lô N+1 và chặn GraphQL sâu/nhiều bí danh.</span></div>
</div>

<h3>▶️ Mã khởi đầu chạy thật — đề tài mẫu “Cổng Quản lý Ký túc xá &amp; Sân Thể thao Khuôn viên”</h3>
<p class="note-ct"><strong>Lưu ý về đề tài mẫu, điều kiện chạy &amp; môi trường đo:</strong> mã khởi đầu và lời giải tham khảo cố ý dùng đề tài <em>Cổng Quản lý Ký túc xá &amp; Sân Thể thao Khuôn viên</em> — KHÔNG trùng với Cổng vào LabFlow hay bốn biến thể dự án gợi ý — để bạn tự tay luyện trọn cơ chế Chương 4 mà không có sẵn bài chép cho dự án của mình. Mọi output Node.js, Redis và <code>curl</code> bên dưới đều chạy thật một lần cục bộ trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2; số mili-giây trên máy bạn sẽ chênh nhẹ). <strong>Khi tự chạy trên máy cá nhân ngoài repo này</strong> (không có tệp hỗ trợ <code>cong-cu/redis-tam.mjs</code>): hãy cài <code>ioredis</code> bằng <code>npm init -y &amp;&amp; npm i ioredis</code>, bật Redis bằng <code>docker run --rm -p 127.0.0.1:6379:6379 redis:7-alpine</code>, bỏ dòng import <code>batRedisTam</code>, rồi chạy <code>REDIS_URL=redis://127.0.0.1:6379 node 01-starter-ch4-transform-cache-bff.mjs</code>.</p>

<pre><code class="language-javascript">// chay/api-gateway-4-5-lab/01-starter-ch4-transform-cache-bff.mjs (trích phần cốt lõi — bản đủ 871 dòng ở chay/api-gateway-4-5-lab/)
// LAB 4 STARTER (mốc nền 1/10): cố tình giữ nguyên 9 lỗ hổng Chương 4 (T2..T10)
import http from 'node:http';
import zlib from 'node:zlib';

function createStarterGatewayNode(nodeName) {
  const localCache = new Map(); // LỖI T6: cache cục bộ RAM từng node, không dùng Redis chung

  return http.createServer(async (req, res) =&gt; {
    const u = new URL(req.url, 'http://127.0.0.1');
    const origin = req.headers.origin;
    const base = { 'X-Gateway-Node': nodeName };

    // LỖI T7: kiểm API key TRƯỚC cả Preflight OPTIONS và quên header CORS trên lỗi 401
    const consumer = CONSUMERS[req.headers['x-api-key']];
    if (!isPublic &amp;&amp; !consumer) {
      res.writeHead(401, { ...base, 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'UNAUTHORIZED' }));
    }

    // LỖI T2: chỉ "add" khi thiếu -&gt; để lọt X-Internal-Role: admin; lộ X-Powered-By; nuốt Cache-Control
    if (req.method === 'GET' &amp;&amp; u.pathname === '/api/v1/courts/detail') {
      const fwdHeaders = { ...req.headers };
      if (!fwdHeaders['x-internal-role']) fwdHeaders['x-internal-role'] = 'resident';
      const up = await rawRequest({ port: PORTS.courts, path: &#96;/courts/detail&#36;{u.search}&#96;, headers: fwdHeaders });
      res.writeHead(up.status, { ...base, ...up.headers, 'cache-control': 'no-store' });
      return res.end(up.body);
    }

    // LỖI T4 + T6 + T7: khoá cache chỉ lấy pathname -&gt; rò giá &amp; hồ sơ Pro sang Free, trùng header ACAO
    if (req.method === 'GET' &amp;&amp; (u.pathname === '/api/v1/courts/pricing' || u.pathname === '/api/v1/me/dorm-profile')) {
      const cacheKey = u.pathname;
      if (localCache.has(cacheKey)) {
        const hit = localCache.get(cacheKey);
        const rawOut = [['X-Gateway-Node', nodeName], ['Content-Type', 'application/json'], ['X-Cache-Status', 'Hit']];
        if (hit.upAcao) rawOut.push(['Access-Control-Allow-Origin', hit.upAcao]);
        if (origin === ALLOWED_ORIGIN) rawOut.push(['Access-Control-Allow-Origin', ALLOWED_ORIGIN]);
        res.writeHead(200, rawOut.flat());
        return res.end(hit.body);
      }
      // ... miss rồi lưu mù vào Map RAM của riêng từng node
    }

    // LỖI T8b: tự retry lệnh ghi POST khi hết giờ -&gt; tạo trùng đơn đặt sân!
    if (req.method === 'POST' &amp;&amp; u.pathname === '/api/v1/bookings/create') {
      const raw = await readRawBody(req);
      for (let attempt = 1; attempt &lt;= 2; attempt++) {
        try {
          const up = await rawRequest({ port: PORTS.courts, method: 'POST', path: '/bookings/create', body: raw, timeoutMs: 200 });
          res.writeHead(up.status, { ...base, 'content-type': 'application/json' });
          return res.end(up.body);
        } catch {
          if (attempt === 2) {
            res.writeHead(502, { ...base, 'content-type': 'application/json' });
            return res.end(JSON.stringify({ error: 'RETRIED_POST_FAILED' }));
          }
        }
      }
    }
    // ... T3 (thiếu đổi tên + đệm SSE), T5 (thiếu Vary + raw query), T9 (Promise.all), T10 (N+1 + thả rông GraphQL)
  });
}</code></pre>

<p><strong>Output chạy thật của bản khởi đầu</strong> (<code>node chay/api-gateway-4-5-lab/01-starter-ch4-transform-cache-bff.mjs</code>, mã thoát <code>1</code>):</p>
<div class="out">[PASS] T1 — status=200/200, nodes=gw-node-1 &amp; gw-node-2
[FAIL] T2 — role=admin debug="true" xPoweredBy=true cacheControl="no-store"
[FAIL] T3 — legacyStatus=400 leakedFee=false sseChunks=1 sseSpanMs=0
[FAIL] T4 — freePrice=55000 free2Cache=Hit freeProfileOwner=resident-pro profileCache=Hit
[FAIL] T5 — enLang=CORRUPT_GZIP_BYTES vary="" cbHits=0/12
[FAIL] T6 — reads=[gw-node-1:v1/55000/Hit, gw-node-2:v2/90000/Miss, gw-node-1:v1/55000/Hit, gw-node-2:v2/90000/Hit]
[FAIL] T7 — preflight=401 acaoCount=2 err401Acao="" evilAcao="*"
[FAIL] T8 — brEnc=gzip(485B) pingEnc=gzip pngEnc=gzip slow=200/1202ms postExecs=2 flaky=503
[FAIL] T9 — web=502(54B) mob=502(54B) degraded=false totalMs=4
[FAIL] T10 — batchManagerCalls=8 aliasStatus=200(calls=15) deepStatus=200

LAB 4 STARTER SCORE: 1/10</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bốn lỗi chết người âm thầm lộ nguyên hình ngay trong output khởi đầu.</strong> Nhìn thật kỹ bốn dòng <code>T4</code>, <code>T5</code>, <code>T6</code> và <code>T8</code>: (1) <code>freeProfileOwner=resident-pro</code> là lỗ hổng rò dữ liệu <strong>BOLA (OWASP API1:2023)</strong> — một sinh viên gói Free vừa đọc trọn số phòng và số dư ví của sinh viên gói Pro ngay từ cache gateway; (2) <code>enLang=CORRUPT_GZIP_BYTES</code> xảy ra khi gateway ném nguyên mảng byte đã nén gzip cho client không hỗ trợ nén vì thiếu <code>Accept-Encoding</code> trong khoá cache; (3) <code>gw-node-1</code> tiếp tục trả giá cũ <code>v1/55000</code> sau khi <code>gw-node-2</code> đã xoá lên <code>v2/90000</code> vì <code>proxy-cache</code> của Kong OSS mặc định lưu RAM cục bộ từng node (<code>strategy: memory</code>); và (4) <code>postExecs=2</code> chứng minh việc tự retry lệnh ghi <code>POST</code> quá giờ khiến backend thực thi hai lần tạo đơn trùng dù client tưởng đã lỗi! Luôn xoá header giả trước khi thêm, khoá cache đúng phạm vi, xoá đồng bộ qua Redis khi chạy nhiều node và chốt <code>retries: 0</code> cho mọi lệnh ghi không đẳng lũy.</p></div>

<h3>💡 Gợi ý theo 3 bậc (tự làm trước rồi mới đọc)</h3>
<p>Chép <code>01-starter-ch4-transform-cache-bff.mjs</code> sang tệp làm việc của bạn và tự vá <code>T2</code> tới <code>T10</code> trước. Kẹt ở đâu hãy đọc Bậc 1, rồi mới mở Bậc 2 và Bậc 3.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Thứ tự xử lý &amp; tư duy tách lớp</div><div class="lz-nsub">Xếp đúng thứ tự xử lý trên cổng: (1) giải quyết Preflight <code>OPTIONS</code> trước khi kiểm API key để trình duyệt hỏi đường được; (2) làm sạch header bằng cách xoá khoá không tin cậy rồi mới ghi khoá chuẩn; (3) tuyệt đối không đệm RAM luồng <code>text/event-stream</code> và không cache tuyến <code>private</code>/<code>no-store</code>; (4) phân nhóm nhánh <em>lõi</em> với nhánh <em>phụ</em> trong BFF; (5) chặn truy vấn GraphQL vượt ngưỡng trước khi chạy bất kỳ resolver nào.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Cấu trúc khoá, byte UTF-8 &amp; nén</div><div class="lz-nsub">Ở <code>T3</code>, tính lại <code>Content-Length</code> bằng <code>Buffer.byteLength(buf)</code> (đừng dùng <code>str.length</code> vì <code>Sân-A1</code> có ký tự UTF-8 nhiều byte) và nối thẳng luồng SSE bằng <code>proxyRes.on('data', c =&gt; res.write(c))</code>. Ở <code>T4–T6</code>, chuyển sang <code>redis.get</code>/<code>redis.set(..., 'EX', 60)</code> với khoá <code>cache:pricing:&#36;{consumer.id}</code> và <code>cache:catalog:&#36;{sport}:&#36;{normLang}:&#36;{normEnc}</code>, rồi xoá <code>cache:pricing:*</code> khi cập nhật giá (bằng <code>redis.scanStream</code> + <code>unlink</code>, tuyệt đối không dùng <code>KEYS *</code> trên production). Ở <code>T8</code>, gọi <code>zlib.brotliCompressSync</code> mức <code>4</code> chỉ khi <code>byteLength &gt;= 1024</code> và MIME không phải <code>image/*</code> hay <code>text/event-stream</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Chốt kỹ thuật cụ thể cho T7, T8, T9 &amp; T10</div><div class="lz-nsub">Ở <code>T7</code>, xoá mọi header từ upstream bắt đầu bằng <code>access-control-</code> trước khi ghi header CORS của gateway (và trải <code>...cors</code> vào cả nhánh lỗi <code>401</code> và <code>504</code>). Ở <code>T8</code>, ánh xạ <code>err.code === 'ETIMEDOUT'</code> sang <code>504</code>, bỏ hẳn vòng retry khỏi <code>POST /bookings/create</code>, và chỉ giữ vòng thử lại 1 lần cho <code>GET /courts/flaky</code> khi <code>status &gt;= 500</code>. Ở <code>T9</code>, đổi <code>Promise.all</code> sang <code>Promise.allSettled</code> kèm <code>timeoutMs: 180</code> và trả JSON gọn 4 trường cho <code>/bff/mobile/home</code>. Ở <code>T10</code>, đếm độ sâu ngoặc nhọn (&gt; 4 &rarr; <code>400</code>), đếm số bí danh (&gt; 8 &rarr; <code>400</code>), và gom <code>uniqueIds = [...new Set(courts.map(c =&gt; c.managerId))]</code> vào một lượt gọi <code>/managers?ids=...</code>.</div></div></div>
</div>

<h3>📏 Bảng chấm điểm — Rubric (tổng 10 điểm, đạt từ 7/10)</h3>
<table>
  <thead>
    <tr><th>Mục</th><th>Kỹ năng Chương 4 được kiểm tra</th><th>Điểm</th><th>Tiêu chí đạt</th></tr>
  </thead>
  <tbody>
    <tr><td><code>T1</code></td><td>Định tuyến nền qua Load Balancer 2 node</td><td>1</td><td><code>GET /api/v1/health</code> trả <code>200</code> từ cả <code>gw-node-1</code> lẫn <code>gw-node-2</code>.</td></tr>
    <tr><td><code>T2</code></td><td>Làm sạch header &amp; giữ <code>Cache-Control</code> (4.1)</td><td>1</td><td><code>x-echo-role=resident</code>, <code>x-echo-debug=""</code>, sạch <code>X-Powered-By</code>/<code>X-Db-Shard</code>, giữ <code>Cache-Control: public, max-age=30</code>, thêm <code>nosniff</code>.</td></tr>
    <tr><td><code>T3</code></td><td>Cầu nối JSON UTF-8, lọc API3 &amp; SSE pass-through (4.1)</td><td>1</td><td><code>POST /bookings/legacy</code> trả <code>200</code> với <code>court_code: "Sân-A1"</code>, sạch trường nội bộ; SSE đổ 3 chunk trải dài <code>&gt;= 100 ms</code>.</td></tr>
    <tr><td><code>T4</code></td><td>Khoá cache tách Consumer &amp; <code>Bypass</code> riêng tư (4.2)</td><td>1</td><td>Khách Free nhận <code>80000</code> + <code>Hit</code> ở lượt sau; <code>/me/dorm-profile</code> trả đúng chủ tài khoản kèm <code>Bypass</code>.</td></tr>
    <tr><td><code>T5</code></td><td><code>Vary</code> chuẩn hoá &amp; allowlist query (4.2)</td><td>1</td><td>Client <code>en + identity</code> parse JSON hợp lệ (không lỗi byte gzip), <code>Vary</code> có <code>Accept-Language</code>, <code>cb=1..12</code> đạt &ge; <code>11/12</code> lượt Hit.</td></tr>
    <tr><td><code>T6</code></td><td>Redis cache dùng chung &amp; xoá đồng bộ 2 node (4.2)</td><td>1</td><td>Sau khi cập nhật giá <code>v2/90000</code>, cả 4 lượt đọc qua 2 node đều trả <code>v2/90000</code> kèm <code>Hit</code> dùng chung.</td></tr>
    <tr><td><code>T7</code></td><td>CORS tập trung &amp; giữ CORS trên lỗi (4.3)</td><td>1</td><td><code>OPTIONS</code> trả <code>204</code> không cần khoá; đúng <code>1</code> header <code>ACAO</code>; <code>401</code> vẫn có <code>ACAO</code> đúng nguồn; nguồn lạ không có <code>ACAO</code>.</td></tr>
    <tr><td><code>T8</code></td><td>Nén Brotli/gzip thông minh + <code>504</code> + retry an toàn (4.3)</td><td>1</td><td>Catalog lớn nén <code>br</code> (&lt; 1500 B), ping/PNG không nén, tuyến chậm trả <code>504</code> &lt; 500 ms, <code>POST</code> chạy đúng <code>1</code> lần, <code>GET</code> chập chờn hồi <code>200</code>.</td></tr>
    <tr><td><code>T9</code></td><td>BFF Web vs. Mobile &amp; suy giảm một phần (4.4)</td><td>1</td><td>Cả hai trả <code>200</code> + <code>X-Partial-Degradation: true</code> + <code>["notices","weather"]</code>; payload Mobile &lt; 35% dung lượng Web.</td></tr>
    <tr><td><code>T10</code></td><td>GraphQL DataLoader &amp; chặn lạm dụng (4.4)</td><td>1</td><td>8 sân lấy quản lý trong <code>1</code> lượt gom lô; 15 bí danh và truy vấn sâu 6 tầng bị chặn <code>400</code> với <code>0</code> lượt chạm backend.</td></tr>
  </tbody>
</table>

<h3>🔍 Kiểm định trực tiếp bằng <code>curl</code> thật &amp; soi khoá Redis dùng chung</h3>
<p>Vượt qua bộ kiểm tự động mới là bước một — ngoài thực tế bạn luôn phải soi trực tiếp header trên đường truyền bằng <code>curl</code> và kiểm tra khoá đang nằm trong Redis. Chú ý thói quen an toàn trong mọi lệnh <code>curl</code> bên dưới: luôn gán API key mẫu vào biến shell trước rồi mới tham chiếu, không dán khoá trần trực tiếp vào header.</p>

<pre><code class="language-bash"># Chạy script kiểm định curl + Redis 8.2.2 thật trên cụm 2 node đã vá:
node chay/api-gateway-4-5-lab/03-live-curl-audit.mjs

# Các lệnh curl tương đương để tự soi tay trên cổng :21445 (hoặc Kong ở cổng :8000):
KEY_FREE=key-free-01
KEY_PRO=key-pro-01
curl -i "http://127.0.0.1:21445/api/v1/courts/detail?id=C01" -H "x-api-key: $KEY_FREE" -H "x-internal-role: admin" -H "x-debug-bypass: true"
curl -i -X OPTIONS "http://127.0.0.1:21445/api/v1/courts/pricing" -H "Origin: https://campus.example.edu" -H "Access-Control-Request-Method: GET"
curl -o /dev/null -s -w "br=%{size_download}&#92;n" "http://127.0.0.1:21445/api/v1/courts/catalog?sport=all" -H "Accept-Language: en" -H "Accept-Encoding: br"</code></pre>

<p><strong>Output chạy thật từ <code>03-live-curl-audit.mjs</code></strong> (đo trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2):</p>
<div class="out">=== 1. Header Sanitization (4.1) ===
HTTP/1.1 200 OK
X-Gateway-Node: gw-node-1
cache-control: public, max-age=30
x-echo-role: resident
x-echo-debug: 
x-content-type-options: nosniff

=== 2. Shared Redis Cache &amp; Purge across 2 Nodes (4.2) ===
Free #1 -&gt; HTTP/1.1 200 OK | X-Gateway-Node: gw-node-1 | x-cache-status: Miss | body={"version":"v1","tier":"free","price_vnd":80000}
Free #2 -&gt; HTTP/1.1 200 OK | X-Gateway-Node: gw-node-2 | x-cache-status: Hit | body={"version":"v1","tier":"free","price_vnd":80000}
Redis keys before purge: ["cache:pricing:resident-free","cache:pricing:resident-pro"]
Purge -&gt; HTTP/1.1 200 OK | x-cache-purged: 2
After purge -&gt; HTTP/1.1 200 OK | X-Gateway-Node: gw-node-2 | x-cache-status: Miss | body={"version":"v2","tier":"free","price_vnd":90000}

=== 3. Centralized CORS &amp; Error Headers (4.3) ===
OPTIONS -&gt; HTTP/1.1 204 No Content | access-control-allow-origin: https://campus.example.edu | access-control-max-age: 600 | Vary: Origin
401 Err -&gt; HTTP/1.1 401 Unauthorized | access-control-allow-origin: https://campus.example.edu | Vary: Origin

=== 4. Smart Compression Byte Savings (4.3) ===
identity=8568 bytes | brotli(q=4)=357 bytes | saved=95.8%

=== 5. Timeout 504 &amp; Mobile BFF Partial Degradation (4.3 + 4.4) ===
Slow route -&gt; HTTP/1.1 504 Gateway Timeout | X-Gateway-Node: gw-node-1 | body={"error":"GATEWAY_TIMEOUT"}
Web BFF=3598 B | Mobile BFF=143 B | HTTP/1.1 200 OK | x-partial-degradation: true
Mobile JSON: {"room":"B2-409","openCourtCount":6,"nextBooking":{"id":"BK-901","courtId":"C1","slot":"18:00-19:00"},"degradedServices":["notices","weather"]}

=== 6. GraphQL Alias Amplification Block (4.4) ===
HTTP/1.1 400 Bad Request | X-Gateway-Node: gw-node-2 | body={"error":"GRAPHQL_QUERY_COST_EXCEEDED","aliases":12,"maxAliases":8}</div>

<p>Nhìn từng con số đo thật đó: <code>Free #1</code> ghi mới ở <code>gw-node-1</code> thì ngay lượt kế tiếp <code>Free #2</code> chạm sang <code>gw-node-2</code> lập tức trúng <code>Hit</code> từ Redis dùng chung; nén Brotli mức 4 ép danh mục từ <code>8568 bytes</code> xuống còn <code>357 bytes</code> (tiết kiệm <code>95.8%</code> băng thông di động); Mobile BFF cắt gọn gói màn hình chính từ <code>3598 B</code> xuống <code>143 B</code> (giảm <code>96.0%</code>) trong khi vẫn báo rõ <code>degradedServices: ["notices", "weather"]</code>; và 12 bí danh GraphQL bị chặn đứng bằng <code>400 GRAPHQL_QUERY_COST_EXCEEDED</code> trước khi chạm bất kỳ service lõi nào.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu bài làm của bạn với các đoạn vá cốt lõi trong <code>chay/api-gateway-4-5-lab/02-reference-ch4-transform-cache-bff.mjs</code>. Hãy để ý cách phân vai rạch ròi: tầng gateway chỉ làm cơ chế HTTP ở biên (CORS, làm sạch header, cache, nén, timeout, luật retry), còn tầng BFF/GraphQL đảm nhận gộp nhiều service, cắt gọt payload theo thiết bị, gom lô DataLoader và chặn truy vấn tốn chi phí.</p>

<pre><code class="language-javascript">// chay/api-gateway-4-5-lab/02-reference-ch4-transform-cache-bff.mjs (các đoạn vá cốt lõi)
// 1) Chọn chế độ nén thông minh: sàn 1024 B, bỏ qua ảnh đã nén và luồng SSE
function chooseEncoding(acceptEncoding, contentType, byteLength) {
  if (byteLength &lt; 1024) return 'identity';
  const ct = String(contentType || '').toLowerCase();
  if (ct.startsWith('image/') || ct.startsWith('text/event-stream')) return 'identity';
  const ae = String(acceptEncoding || '').toLowerCase();
  if (ae.includes('br')) return 'br';
  if (ae.includes('gzip')) return 'gzip';
  return 'identity';
}

// 2) T7 Ngắn mạch Preflight TRƯỚC auth + T2 xoá trước khi thêm + T3 Content-Length chuẩn UTF-8
if (req.method === 'OPTIONS') {
  if (!origin || !ALLOWED_ORIGINS.has(origin)) { res.writeHead(403, { 'X-Gateway-Node': nodeName }); return res.end(); }
  res.writeHead(204, base); // đã kèm ACAO danh sách trắng + Access-Control-Max-Age: 600 + Vary: Origin
  return res.end();
}
// T3: đổi tên trường JSON cấp 1 &amp; tính số byte UTF-8 thật (không dùng string.length!)
const outBuf = Buffer.from(JSON.stringify(mapped), 'utf8');
// headers: { 'content-length': String(Buffer.byteLength(outBuf)), 'accept-encoding': 'identity' }

// 3) T4–T6 Cache dùng chung Redis tách theo Consumer + Vary chuẩn hoá + query allowlist
const redisKey = &#96;cache:catalog:&#36;{sport}:&#36;{normLang}:&#36;{normEnc}&#96;;
const cachedB64 = await redis.get(redisKey);
// Khi admin đổi giá: quét theo lô bằng SCAN + UNLINK (tuyệt đối không dùng KEYS * O(N) trên production!)
async function purgeByPattern(redis, pattern) {
  let purged = 0;
  for await (const batch of redis.scanStream({ match: pattern, count: 100 })) {
    if (batch.length &gt; 0) purged += await redis.unlink(...batch);
  }
  return purged;
}

// 4) T9 BFF gộp 5 nhánh bằng Promise.allSettled + timeout 180 ms/nhánh + gói gọn Mobile
const settled = await Promise.allSettled(branches.map((b) =&gt; b.promise));
// Nhánh lõi lỗi -&gt; 502; Nhánh phụ lỗi -&gt; null + degradedServices.push(b.name) + X-Partial-Degradation: true

// 5) T10 Chốt chặn GraphQL (độ sâu &lt;= 4, bí danh &lt;= 8) + gom lô DataLoader (1 lượt thay vì 8)
if (measureGraphqlDepth(query) &gt; 4) return res.writeHead(400, ...);
if (aliasMatches.length &gt; 8) return res.writeHead(400, ...);
const uniqueIds = [...new Set(courts.map((c) =&gt; c.managerId))];
const batchRes = await rawRequest({ port: PORTS.dorm, path: &#96;/managers?ids=&#36;{uniqueIds.join(',')}&#96; });</code></pre>

<p><strong>Output chạy thật của bản lời giải tham khảo</strong> (<code>node chay/api-gateway-4-5-lab/02-reference-ch4-transform-cache-bff.mjs</code>, mã thoát <code>0</code>):</p>
<div class="out">[PASS] T1 — status=200/200, nodes=gw-node-1 &amp; gw-node-2
[PASS] T2 — role=resident debug="" xPoweredBy=false cacheControl="public, max-age=30"
[PASS] T3 — legacyStatus=200 leakedFee=false sseChunks=3 sseSpanMs=144
[PASS] T4 — freePrice=80000 free2Cache=Hit freeProfileOwner=resident-free profileCache=Bypass
[PASS] T5 — enLang=en vary="Accept-Language, Accept-Encoding" cbHits=11/12
[PASS] T6 — reads=[gw-node-1:v2/90000/Miss, gw-node-2:v2/90000/Hit, gw-node-1:v2/90000/Hit, gw-node-2:v2/90000/Hit]
[PASS] T7 — preflight=204 acaoCount=1 err401Acao="https://campus.example.edu" evilAcao=""
[PASS] T8 — brEnc=br(357B) pingEnc=none pngEnc=none slow=504/253ms postExecs=1 flaky=200
[PASS] T9 — web=200(3598B) mob=200(143B) degraded=true totalMs=370
[PASS] T10 — batchManagerCalls=1 aliasStatus=400(calls=0) deepStatus=400

LAB 4 REFERENCE SCORE: 10/10</div>

<div class="callout warn"><p><strong>Vì sao tuyệt đối không gọi <code>redis.keys('cache:pricing:*')</code> trên production?</strong> Redis xử lý lệnh trên <strong>một luồng chính duy nhất (single-threaded)</strong>. Lệnh <code>KEYS *</code> quét toàn bộ không gian khoá trong một lượt <code>O(N)</code> không ngắt quãng — trên demo chỉ có 2 khoá thì xong trong vài micro-giây, nhưng trên Redis production chứa hàng triệu khoá, nó sẽ đóng băng mọi request khác của gateway (rate limit, session, đọc cache) suốt hàng trăm mili-giây tới vài giây. Trên production, hãy chọn một trong hai cách an toàn: (1) <strong>Quét con trỏ <code>SCAN</code> + <code>UNLINK</code> theo lô</strong> (như hàm <code>purgeByPattern</code> dùng <code>redis.scanStream({ match, count: 100 })</code> ở trên) để duyệt từng mẩu nhỏ nhường luồng cho request khác và giải phóng bộ nhớ bất đồng bộ; hoặc (2) <strong>Nhúng số phiên bản vào tên khoá (xoá tức thì <code>O(1)</code>)</strong> — lưu một biến đếm nhỏ <code>pricing:ver = "v2"</code> rồi đặt tên khoá dạng <code>cache:pricing:v2:resident-free</code>. Khi đổi giá, chỉ cần chạy đúng một lệnh <code>INCR pricing:ver</code>: mọi node gateway lập tức chuyển sang đọc khoá <code>v3</code> mà không cần quét bất kỳ khoá nào, còn các khoá <code>v2</code> cũ tự hết hạn theo TTL.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ranh giới của Kong OSS <code>kong:3.9</code> và phần nào bắt buộc phải đặt ở BFF hoặc biên Nginx/Cloudflare.</strong> Đừng nhầm rằng mọi thứ mình vừa lập trình bằng Node.js đều có sẵn plugin miễn phí y hệt trong Kong OSS. Cụ thể: (1) <code>proxy-cache</code> của Kong OSS chỉ hỗ trợ <code>strategy: memory</code> (RAM cục bộ từng node) — kho Redis dùng chung thuộc plugin trả phí <code>proxy-cache-advanced</code>, nên cụm OSS nhiều node phải dùng TTL ngắn, đẩy cache chung lên CDN/Nginx hoặc cache trong ứng dụng bằng Redis; (2) Kong OSS không có sẵn plugin nén Brotli hay plugin kiểm độ sâu/bí danh GraphQL — bạn bật <code>gzip</code> của Nginx bằng biến môi trường <code>KONG_NGINX_HTTP_GZIP*</code> (hoặc để Cloudflare nén Brotli ở biên) và đặt lớp chặn GraphQL + gộp BFF ngay trong service BFF riêng; (3) đổi tên JSON lồng sâu hay có điều kiện thuộc nhóm plugin trả phí <code>*-transformer-advanced</code> hoặc service BFF, còn <code>request-transformer</code> / <code>response-transformer</code> bản OSS phát huy tốt nhất ở tầng header và trường cấp 1.</p></div>

<h4>Cấu hình Kong OSS <code>kong:3.9</code> DB-less tương đương (để tự chạy bằng Docker trên máy bạn)</h4>
<p><em>(Lưu ý: đoạn cấu hình và lệnh <code>curl</code> bên dưới chưa chạy trên máy soạn — cần Docker và ảnh <code>kong:3.9</code>; hành vi tương đương đã chạy và kiểm chứng thật ở ba script Node.js phía trên.)</em></p>

<pre><code class="language-yaml"># docker-compose.yml — Kong OSS kong:3.9 DB-less bật gzip Nginx và khoá Admin API về 127.0.0.1
services:
  kong:
    image: kong:3.9
    environment:
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
      KONG_PROXY_LISTEN: "0.0.0.0:8000"
      KONG_ADMIN_LISTEN: "127.0.0.1:8001"
      KONG_HEADERS: "off"
      KONG_NGINX_HTTP_GZIP: "on"
      KONG_NGINX_HTTP_GZIP_COMP_LEVEL: "5"
      KONG_NGINX_HTTP_GZIP_MIN_LENGTH: "1024"
      KONG_NGINX_HTTP_GZIP_VARY: "on"
      KONG_NGINX_HTTP_GZIP_PROXIED: "any"
      KONG_NGINX_HTTP_GZIP_TYPES: "application/json text/plain"
    volumes:
      - ./gateway/kong.yml:/kong/declarative/kong.yml:ro
    ports:
      - "127.0.0.1:8000:8000"</code></pre>

<p><strong>Vì sao cần <code>KONG_NGINX_HTTP_GZIP_PROXIED: "any"</code> khi đứng sau CDN/reverse proxy:</strong> Nginx mặc định đặt <code>gzip_proxied off</code>, nghĩa là bỏ qua không nén mọi request có kèm header <code>Via</code>. Khi Kong chạy sau một CDN hay reverse proxy như Cloudflare (giống kiến trúc <code>cuongthai.com</code>), thiếu biến <code>KONG_NGINX_HTTP_GZIP_PROXIED</code> sẽ khiến Kong âm thầm trả JSON chưa nén. Đặt <code>"any"</code> (hoặc chi tiết theo cache như <code>"expired no-cache no-store private auth"</code>) đảm bảo Kong vẫn nén chuẩn cho lưu lượng đi qua proxy.</p>

<pre><code class="language-yaml"># gateway/kong.yml — Kong OSS 3.9 DB-less (_format_version: "3.0", chỉ dùng plugin mã nguồn mở)
_format_version: "3.0"
_transform: true

consumers:
  - username: resident-free
    keyauth_credentials:
      - key: key-free-01
  - username: resident-pro
    keyauth_credentials:
      - key: key-pro-01

services:
  - name: courts-read-service
    url: http://courts-node:21441
    retries: 1
    connect_timeout: 1000
    read_timeout: 5000
    write_timeout: 5000
    routes:
      - name: courts-detail-route
        paths: ["/api/v1/courts/detail"]
        methods: ["GET", "OPTIONS"]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: ["x-api-key"]
              run_on_preflight: false
          - name: request-transformer
            config:
              remove:
                headers: ["x-internal-role", "x-debug-bypass"]
              add:
                headers: ["X-Internal-Role:resident"]
          - name: response-transformer
            config:
              remove:
                # Tuyệt đối KHÔNG đưa Access-Control-Allow-Origin vào đây: trong Kong 3.9,
                # cors (PRIORITY=2000) chạy pha header_filter TRƯỚC response-transformer (PRIORITY=800)
                # nên sẽ bị xoá mất chính header CORS vừa gắn! Hãy tắt CORS ở upstream (hoặc dùng proxy_hide_header).
                headers: ["X-Powered-By", "X-Db-Shard"]
              add:
                headers: ["X-Content-Type-Options:nosniff", "Referrer-Policy:no-referrer"]
      - name: courts-catalog-route
        paths: ["/api/v1/courts/catalog"]
        methods: ["GET", "OPTIONS"]
        strip_path: false
        plugins:
          - name: proxy-cache
            config:
              strategy: memory
              request_method: ["GET", "HEAD"]
              response_code: [200]
              content_type: ["application/json", "application/json; charset=utf-8"]
              cache_ttl: 60
              cache_control: true
              vary_headers: ["Accept-Language", "Accept-Encoding"]
              vary_query_params: ["sport"]

  - name: bookings-write-service
    url: http://courts-node:21441
    retries: 0
    connect_timeout: 1000
    read_timeout: 3000
    write_timeout: 3000
    routes:
      - name: bookings-create-route
        paths: ["/api/v1/bookings/create"]
        methods: ["POST", "OPTIONS"]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: ["x-api-key"]
              run_on_preflight: false
          - name: request-size-limiting
            config:
              allowed_payload_size: 16
              size_unit: kilobytes

  - name: bff-graphql-service
    url: http://bff-graphql:21446
    retries: 0
    connect_timeout: 1000
    read_timeout: 4000
    write_timeout: 4000
    routes:
      - name: mobile-bff-route
        paths: ["/api/v1/bff/mobile/home"]
        methods: ["GET", "OPTIONS"]
        strip_path: false
      - name: graphql-route
        paths: ["/api/v1/graphql"]
        methods: ["POST", "OPTIONS"]
        strip_path: false
        plugins:
          - name: request-size-limiting
            config:
              allowed_payload_size: 32
              size_unit: kilobytes

plugins:
  - name: cors
    config:
      origins: ["https://campus.example.edu"]
      methods: ["GET", "POST", "OPTIONS"]
      headers: ["x-api-key", "content-type", "accept-language"]
      exposed_headers: ["X-Cache-Status", "X-Partial-Degradation"]
      max_age: 600
      preflight_continue: false</code></pre>

<p>Khi bật bằng <code>docker compose up</code> trên máy cá nhân, bạn kiểm chứng bằng loạt lệnh <code>curl</code> (đặt khoá vào biến trước rồi mới gọi):</p>
<pre><code class="language-bash">KEY_FREE=key-free-01
# 1. Preflight OPTIONS phải trả 204 mà không cần gửi API key
curl -i -X OPTIONS "http://127.0.0.1:8000/api/v1/courts/detail" -H "Origin: https://campus.example.edu" -H "Access-Control-Request-Method: GET"
# 2. Header giả X-Internal-Role: admin phải bị gỡ trước khi chạm upstream; X-Powered-By biến mất
curl -i "http://127.0.0.1:8000/api/v1/courts/detail?id=C01" -H "x-api-key: $KEY_FREE" -H "x-internal-role: admin"
# 3. Gọi lặp danh mục với ?cb= khác nhau để thấy X-Cache-Status chuyển từ Miss sang Hit
curl -i "http://127.0.0.1:8000/api/v1/courts/catalog?sport=badminton&amp;cb=1" -H "Accept-Language: en" -H "Accept-Encoding: gzip" --compressed
curl -i "http://127.0.0.1:8000/api/v1/courts/catalog?sport=badminton&amp;cb=2" -H "Accept-Language: en" -H "Accept-Encoding: gzip" --compressed</code></pre>
<p><strong>Điều bạn sẽ thấy khi chạy Kong 3.9 trên máy mình:</strong> lệnh #1 trả <code>204 No Content</code> kèm <code>Access-Control-Allow-Origin: https://campus.example.edu</code> và <code>Access-Control-Max-Age: 600</code> (nhờ <code>run_on_preflight: false</code> cho <code>cors</code> trả lời trước <code>key-auth</code>); lệnh #2 trả <code>200 OK</code> có <code>X-Content-Type-Options: nosniff</code>, không còn <code>X-Powered-By</code> và <code>x-echo-role: resident</code>; lệnh #3 chuyển <code>X-Cache-Status</code> từ <code>Miss</code> sang <code>Hit</code> giữa <code>cb=1</code> và <code>cb=2</code> vì <code>vary_query_params</code> chỉ cho phép <code>sport</code>, đồng thời trả <code>Content-Encoding: gzip</code> kèm <code>Vary: Accept-Encoding</code>.</p>

<div class="callout warn"><p><strong>Bẫy thứ tự ưu tiên plugin trên Kong 3.9 (<code>cors</code> và <code>response-transformer</code>):</strong> trong Kong, plugin <code>cors</code> có <code>PRIORITY = 2000</code> còn <code>response-transformer</code> có <code>PRIORITY = 800</code>, nên pha <code>header_filter</code> chạy <code>cors</code> <em>trước</em> rồi mới chạy <code>response-transformer</code>. Nếu bạn đưa <code>Access-Control-Allow-Origin</code> vào <code>remove.headers</code> của <code>response-transformer</code>, nó sẽ xoá luôn chính header mà plugin <code>cors</code> toàn cục vừa gắn — làm hỏng cả request thường lẫn Preflight <code>OPTIONS</code>! Để chống trùng header CORS từ upstream đúng cách: (1) <strong>tắt hẳn middleware CORS ở các service upstream</strong> để Kong là nơi duy nhất phát CORS; hoặc (2) nếu không sửa được mã nguồn upstream bên thứ ba, hãy ẩn header upstream <em>trước</em> khi tới pha <code>cors</code> bằng chỉ thị Nginx <code>proxy_hide_header Access-Control-Allow-Origin;</code> (tiêm qua <code>KONG_NGINX_PROXY_PROXY_HIDE_HEADER: "Access-Control-Allow-Origin"</code> trong <code>docker-compose.yml</code>).</p></div>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách A — Chống bão giẫm đạp (Cache Stampede Lock) trên Redis:</strong> mở rộng <code>02-reference-ch4-transform-cache-bff.mjs</code> để khi 15 request đồng thời đập vào cùng một khoá danh mục vừa hết hạn, chỉ đúng 1 request lấy được khoá ngắn trong Redis (<code>SET lock:catalog 1 NX PX 1000</code>) đi gọi <code>courts-node</code>, còn 14 request kia chờ nhẹ hoặc nhận bản cũ tạm — kiểm chứng số lượt chạm upstream là <code>1</code> thay vì <code>15</code>.</li>
  <li><strong>Thử thách B — Nâng cấp cổng kiểm chính sách CI cho Chương 4:</strong> mở rộng <code>scripts/policy-check.mjs</code> từ Mốc dự án 3 để CI tự động đánh rớt mọi PR có <code>kong.yml</code> đặt <code>retries &gt; 0</code> trên service ghi (<code>POST</code>/<code>PATCH</code>/<code>DELETE</code>), để <code>origins: ["*"]</code> trong plugin <code>cors</code>, gắn <code>proxy-cache</code> lên route chứa <code>/me</code> hoặc <code>/auth</code>, hoặc quên <code>run_on_preflight: false</code> khi dùng chung <code>key-auth</code>.</li>
  <li><strong>Thử thách C — Tính điểm chi phí (Weighted Complexity) cho GraphQL:</strong> nâng cấp chốt chặn GraphQL trong <code>02-reference-ch4-transform-cache-bff.mjs</code> từ đếm số bí danh sang chấm điểm chi phí theo trường (trường vô hướng = <code>1</code>, danh sách = <code>10</code>, quan hệ manager = <code>5</code>, trần tổng = <code>50</code>) và thêm phép kiểm chứng truy vấn danh sách quá tải bị trả <code>400</code> với <code>0</code> lượt chạm backend.</li>
</ul>

<h3>🛠 Mốc dự án 4 — Biến đổi, cache, CORS, nén, timeout &amp; BFF cho dự án xuyên suốt</h3>
<p>Xây nối tiếp trực tiếp từ tag <code>milestone-3</code> bạn đã nộp ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-5-lab">Lab 3</a>. Ở Mốc 3 bạn đã bảo vệ cổng trước bão lưu lượng và lạm dụng; sang Mốc 4, bạn giúp cổng chạy nhanh hơn, gọn gàng hơn, an toàn với trình duyệt và thân thiện với từng thiết bị mà không biến gateway thành một khối monolith cồng kềnh.</p>

<p class="note-ct"><strong>Hướng dẫn cho Cổng vào LabFlow (dự án LabFlow AI của bạn):</strong> mục này CHỈ nêu yêu cầu, ranh giới kiến trúc và tiêu chí đạt — KHÔNG viết lời giải sẵn. Với Cổng vào LabFlow, hãy gắn <code>request-transformer</code> (xoá các header danh tính/debug giả từ client trước khi gắn giá trị tin cậy) cùng <code>response-transformer</code> (gỡ <code>X-Powered-By</code> / dấu vết framework trong khi giữ nguyên <code>Cache-Control</code> của Next.js/Express — tuyệt đối không đưa <code>Access-Control-Allow-Origin</code> vào <code>response-transformer</code> vì plugin <code>cors</code> độ ưu tiên <code>2000</code> chạy trước <code>response-transformer</code> độ ưu tiên <code>800</code> ở pha <code>header_filter</code>; thay vào đó hãy tắt middleware CORS ở upstream Express/Next.js, hoặc ẩn header CORS của upstream bên thứ ba trước pha <code>cors</code> bằng Nginx <code>proxy_hide_header</code>); chỉ bật <code>proxy-cache</code> cho các tuyến đọc công khai như danh mục phòng lab và thiết bị (bật <code>cache_control: true</code> cùng <code>vary_headers</code> / <code>vary_query_params</code> tường minh — TUYỆT ĐỐI KHÔNG gắn lên <code>/api/me/*</code>, <code>/api/bookings/*</code> hay <code>/api/ai/*</code>); gom <code>cors</code> về một chỗ với danh sách trắng tên miền frontend và <code>run_on_preflight: false</code>; bật <code>KONG_NGINX_HTTP_GZIP*</code> với <code>min_length: 1024</code> đồng thời giữ luồng SSE của trợ lý AI / cảm biến IoT đi thẳng không đệm; tách hai định nghĩa service Kong riêng cho tuyến đọc (<code>retries: 1</code>, <code>read_timeout</code> ngắn) và tuyến ghi (<code>retries: 0</code> để đặt phòng lab bị chậm không bao giờ tạo trùng lịch); dựng một endpoint BFF gọn nhẹ gộp danh sách phòng + lịch đang đặt + dữ liệu cảm biến IoT phụ bằng <code>Promise.allSettled</code> kèm timeout từng nhánh; và ghi toàn bộ quyết định (gồm cả hạn chế <code>strategy: memory</code> của Kong OSS trên 2 node) vào <code>docs/adr-04-transform-cache-bff.md</code>.</p>

<table>
  <thead>
    <tr><th>Đề tài dự án (chọn từ Bài 0.8)</th><th>Phần bạn xây ở Mốc dự án 4</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mặc định — Cổng vào LabFlow</strong></td><td>Làm sạch header + bảo toàn <code>Cache-Control</code>; <code>proxy-cache</code> chỉ trên danh mục phòng (không cache lịch cá nhân/AI); CORS một chỗ + gzip (&ge; 1 KB) + SSE không đệm; tách service đọc/ghi với <code>retries: 0</code> cho đặt phòng; 1 tuyến BFF suy giảm một phần khi nhánh IoT/thông báo chậm.</td></tr>
    <tr><td><strong>Biến thể 1 — API Thời tiết / Tỉ giá theo gói</strong></td><td>Cầu nối đổi tên trường tạm thời cho SDK v1 cũ (kèm ngày khai tử); cache tách theo gói/vùng + allowlist <code>vary_query_params</code>; bật gzip cho chuỗi dữ liệu lịch sử; siết <code>read_timeout</code> + <code>retries: 1</code> cho tuyến chỉ đọc.</td></tr>
    <tr><td><strong>Biến thể 2 — Đặt vé sự kiện / Homestay</strong></td><td>Lọc bỏ trường hoa hồng/đối tác nội bộ khỏi phản hồi; cache danh sách sự kiện công khai kèm chiến lược xoá khi đổi giá; chốt <code>retries: 0</code> cho <code>POST</code> giữ ghế/thanh toán; Mobile BFF cắt gọn &gt; 70% dung lượng và vẫn trả <code>200</code> nếu nhánh gợi ý quá giờ.</td></tr>
    <tr><td><strong>Biến thể 3 — BFF Nền tảng học tập (Web + Mobile)</strong></td><td>Tách riêng <code>web-bff</code> (giáo trình đầy đủ &amp; thống kê) với <code>mobile-bff</code> (thẻ bài học gọn) sau Kong; CORS tập trung cho web SPA; <code>proxy-cache</code> chỉ cho danh mục khoá học công khai (bỏ qua tiến độ học cá nhân); chốt chặn độ sâu + gom lô giảng viên nếu dùng GraphQL.</td></tr>
    <tr><td><strong>Biến thể 4 — Cổng Thương mại điện tử mini</strong></td><td>Xoá trường giá nhập/nhà cung cấp nội bộ (OWASP API3); cache danh mục sản phẩm theo ngôn ngữ + tiền tệ kèm allowlist query; CORS tập trung + gzip; <code>retries: 0</code> cho <code>POST /orders</code>; BFF trang sản phẩm dùng <code>Promise.allSettled</code> để service đánh giá chậm không chặn mua hàng.</td></tr>
    <tr><td><strong>Biến thể 5 — Tự chọn (đồ án / cá nhân)</strong></td><td>Áp đủ cả bốn trụ cột Chương 4 (làm sạch header/body, ma trận cache + kế hoạch xoá, CORS/nén/tách timeout-retry, và 1 tuyến BFF/GraphQL chịu suy giảm) lên các service của bạn và ghi rõ điều chỉnh trong <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>Cấu trúc thư mục gợi ý cho Mốc dự án 4 (nối tiếp Mốc 3):</strong></p>
<pre><code class="language-text">my-api-gateway-project/
├── docker-compose.yml                  # kong:3.9 DB-less (bật KONG_NGINX_HTTP_GZIP*, KONG_HEADERS=off) + redis + service bff
├── gateway/
│   ├── services/
│   │   ├── read-service.yaml           # retries: 1, read_timeout ngắn, request/response-transformer, proxy-cache (chỉ tuyến công khai)
│   │   ├── write-service.yaml          # retries: 0, giới hạn cỡ body chặt, tuyệt đối không cache
│   │   └── bff-service.yaml            # định tuyến vào service BFF / GraphQL riêng
│   └── kong.yml                        # Tệp khai báo gộp vượt qua deck file validate
├── bff/
│   └── server.mjs                      # BFF Web/Mobile dùng Promise.allSettled + timeout từng nhánh (và DataLoader nếu dùng GraphQL)
├── docs/
│   ├── adr-03-rate-limit-abuse.md      # Từ Mốc dự án 3
│   └── adr-04-transform-cache-bff.md   # Luật biến đổi, ma trận cache (tuyến CẤM cache), phễu timeout, ranh giới BFF
├── scripts/
│   ├── policy-check.mjs                # Nâng cấp: chặn retries&gt;0 trên tuyến ghi, chặn CORS "*", chặn cache trên /me|/auth
│   └── ch4-edge-audit.sh               # Kiểm curl tự động: lọc header, Hit/Bypass, OPTIONS 204, gzip, 504, BFF suy giảm
└── NOTES.md                            # Ghi thêm 2 câu tổng kết Chương 4</code></pre>

<div class="callout ok">
  <p><strong>🎯 Mốc dự án 4 — Đạt khi:</strong></p>
  <ul>
    <li>Trong Git có commit/tag <code>milestone-4</code> đủ <code>docker-compose.yml</code> đã cập nhật, <code>gateway/kong.yml</code> vượt qua <code>deck file validate</code>, <code>bff/server.mjs</code>, <code>docs/adr-04-transform-cache-bff.md</code>, bản nâng cấp <code>scripts/policy-check.mjs</code> và <code>scripts/ch4-edge-audit.sh</code>.</li>
    <li>Chạy <code>scripts/ch4-edge-audit.sh</code> chứng minh header nội bộ giả bị gỡ sạch, <code>Cache-Control</code> của upstream được giữ nguyên, danh mục công khai chuyển <code>Miss &rarr; Hit</code> còn hồ sơ cá nhân luôn <code>Bypass</code>, <code>OPTIONS</code> trả <code>204</code> không cần API key, không bao giờ trùng hai dòng <code>ACAO</code>, và JSON lớn được nén kèm <code>Vary: Accept-Encoding</code>.</li>
    <li>Dừng hoặc làm chậm một service phụ chứng minh BFF vẫn trả <code>200 OK</code> trong ngân sách thời gian kèm <code>X-Partial-Degradation: true</code>, còn một lệnh ghi <code>POST</code> quá giờ chỉ thực thi đúng một lần (<code>retries: 0</code>).</li>
    <li><code>NOTES.md</code> có đủ hai câu tự viết cho Chương 4: <em>biến đổi, cache, CORS/nén và BFF giải bài toán gì</em>, và <em>cấu hình sai một tham số (khoá cache, <code>Vary</code>, <code>retries</code> hay đệm stream) thì hỏng điều gì</em>.</li>
  </ul>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Mọi luật biến đổi, cache và danh sách trắng CORS đều nằm trong Git kèm kiểm thử hợp đồng trên staging:</strong> trước khi đẩy lên production, bộ script <code>curl</code> tự động kiểm cả chiều dương (cache trúng, nén Brotli/gzip tiết kiệm băng thông, <code>OPTIONS 204</code>) lẫn chiều âm (header giả bị xoá, tuyến riêng tư trả <code>Bypass</code>, nguồn lạ không nhận <code>ACAO</code>).</li>
  <li><strong>Mọi cầu nối đổi tên trường cho app cũ đều phải gắn hạn khai tử (sunset date):</strong> cầu nối tạm ở gateway đi kèm ticket theo dõi tỉ lệ gọi từ bản cũ — tránh để "miếng băng keo tạm" tích tụ thành một Smart Gateway / ESB cồng kềnh không ai dám sửa.</li>
  <li><strong>Ngân sách timeout được rà soát thành một phễu xuyên suốt từ trên xuống dưới:</strong> đội nền tảng chốt rõ con số từng chặng client &rarr; CDN (như mốc 125 giây của Cloudflare) &rarr; gateway &rarr; BFF &rarr; service lõi &rarr; truy vấn CSDL, và giữ <code>retries: 0</code> cho mọi lệnh ghi không đẳng lũy trừ khi backend đã cài khoá chống trùng (<code>Idempotency-Key</code>).</li>
  <li><strong>Giám sát tỉ lệ trúng cache (hit ratio), tỉ lệ <code>504</code> và tỉ lệ suy giảm BFF theo từng route:</strong> tỉ lệ trúng cache tụt bất ngờ báo ngay lỗi tham số phá cache hoặc header <code>Vary</code> quá phân mảnh; còn tỉ lệ <code>X-Partial-Degradation: true</code> tăng giúp đội phát hiện service phụ đang yếu trước khi người dùng gặp sập trắng màn hình.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Vì sao vừa bật <code>proxy-cache</code> trên API Gateway thì khách gói Free lại thấy giá gói Pro — thậm chí đọc luôn hồ sơ cá nhân của người khác?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Vì gateway chỉ lấy mỗi đường dẫn URL làm khoá cache, bỏ qua danh tính Consumer đã xác thực và phớt lờ chỉ thị <code>Cache-Control: private, no-store</code>. Các tuyến cá nhân như <code>/me/profile</code> tuyệt đối KHÔNG được cache ở gateway dùng chung (luôn <code>Bypass</code>), còn danh mục công khai phân theo gói phải đưa Consumer ID hoặc hạng gói do máy chủ xác định vào khoá cache và bật <code>cache_control: true</code>.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao thêm mỗi <code>Accept-Language</code> vào khoá cache vẫn chưa đủ nếu gateway có bật nén gzip?"
    <br /><em>Lỗi trả lời hay gặp:</em> Quên đưa <code>Accept-Encoding</code> vào khoá cache và header <code>Vary</code>, khiến client không giải nén ăn nhầm mảng byte nhị phân gzip rồi vỡ hàm <code>JSON.parse</code>.</li>
  <li><strong>[Fresher &rarr; 1–2 năm] "Đội frontend kêu gọi API từ trình duyệt toàn lỗi CORS <code>401</code> hoặc báo 'trùng nhiều giá trị Access-Control-Allow-Origin', trong khi test bằng <code>curl</code> vẫn xanh. Gateway sai ở đâu?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Có hai lỗi CORS kinh điển chỉ xảy ra ở tầng cổng: (1) bước kiểm xác thực chạy trước gói thăm dò Preflight <code>OPTIONS</code> (vốn không mang API key hay token), làm Preflight rớt <code>401</code> — sửa bằng cách đặt <code>run_on_preflight: false</code> trên plugin xác thực để <code>cors</code> trả <code>204</code> trước; (2) cả gateway lẫn service phía sau cùng gắn <code>Access-Control-Allow-Origin</code> tạo thành hai dòng trùng khiến trình duyệt từ chối — sửa bằng cách đặt CORS duy nhất ở gateway và tắt middleware CORS ở service upstream (hoặc ẩn header <code>Access-Control-*</code> của upstream trước pha <code>cors</code> bằng Nginx <code>proxy_hide_header</code> — không dùng <code>response-transformer</code> của Kong vì nó chạy ở độ ưu tiên <code>800</code> sau <code>cors</code> độ ưu tiên <code>2000</code>).
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao gateway vẫn phải gắn header CORS ngay cả trên các phản hồi lỗi <code>401</code>, <code>429</code>, <code>504</code> do chính nó tự sinh ra?"
    <br /><em>Lỗi trả lời hay gặp:</em> Chỉ gắn CORS khi chuyển tiếp thành công từ upstream, khiến mỗi lúc chạm giới hạn <code>429</code> hay hết giờ <code>504</code> trình duyệt lại che mất mã lỗi thật bằng một thông báo lỗi CORS mù mờ.</li>
  <li><strong>[1–2 năm] "Đội mình bật retry trên Kong để che lỗi mạng chập chờn, ai ngờ cứ lúc database chậm là khách lại bị trừ tiền hoặc đặt trùng hai lịch. Nguyên nhân do đâu?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Khi lệnh ghi <code>POST</code> chạy chậm quá ngưỡng <code>read_timeout</code> của Kong, gateway cắt kết nối và tưởng lỗi, nhưng backend vẫn kịp ghi xong giao dịch vào cơ sở dữ liệu vài mili-giây sau đó. Nếu Kong tự động thử lại lệnh <code>POST</code> không đẳng lũy này, backend sẽ thực thi lần thứ hai và tạo đơn trùng. Nguyên tắc là tách service/route để chốt <code>retries: 0</code> cho mọi lệnh ghi không đẳng lũy (hoặc buộc dùng <code>Idempotency-Key</code>), chỉ cho phép thử lại có giới hạn (ví dụ <code>retries: 1</code>) với tuyến đọc đẳng lũy như <code>GET</code>.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Bão retry (retry storm) hình thành thế nào khi cả app di động, gateway và BFF đều tự thử lại 3 lần?"
    <br /><em>Lỗi trả lời hay gặp:</em> Nghĩ cứ bật retry là tăng độ tin cậy, quên mất hiệu ứng nhân chồng tầng (3 &times; 3 &times; 3 = 27&times; lưu lượng) giáng thẳng xuống cơ sở dữ liệu đang hấp hối.</li>
  <li><strong>[3+ năm] "Màn hình chính trên điện thoại cần dữ liệu từ 5 microservice. Mình nên viết plugin Lua trong Kong để gộp luôn, dựng Mobile BFF riêng, hay đặt một GraphQL Gateway ở cửa?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Tuyệt đối không nhồi logic gọi tỏa 5 service vào vòng lặp sự kiện của Kong — giữ API Gateway mỏng cho việc chung ở biên (xác thực, giới hạn lượt, TLS, CORS, chia đường) và đặt lớp gộp dữ liệu ở một service riêng ngay sau Kong. Khi Web và Mobile có kích thước payload, nhịp phát hành và luật suy giảm khác nhau rõ rệt, dựng các REST BFF riêng (dùng <code>Promise.allSettled</code> + timeout từng nhánh để nhánh phụ hỏng không kéo chết cả màn hình). Chỉ chọn GraphQL Gateway khi nhiều đội client thực sự cần tự chọn trường linh hoạt — và phải tính trước chi phí cho DataLoader (chặn N+1), chiến lược cache thay cho <code>POST /graphql</code>, cùng bộ giới hạn độ sâu và chi phí bí danh.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao bộ giới hạn lượt gọi theo số request/phút của Kong không thể tự mình chặn được đòn tấn công GraphQL Alias Amplification?"
    <br /><em>Lỗi trả lời hay gặp:</em> Tưởng 1 HTTP <code>POST /graphql</code> tương đương 1 đơn vị tải, quên mất kẻ xấu có thể nhồi 50 bí danh vào đúng 1 HTTP POST để ép backend chạy 50 lượt truy vấn nếu tầng GraphQL không kiểm chi phí truy vấn.</li>
</ol>

<p><strong>Bước tiếp theo:</strong> kiểm tra phản xạ Chương 4 qua 8 câu tình huống ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-6-quiz">Kiểm tra Chương 4 (4.6)</a> trước khi bước sang quan sát hệ thống từ cổng vào trong <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Chương 5 (Bài 5.1)</a> (và ta sẽ quay lại sâu hơn với cầu dao ngắt mạch ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Bài 6.3</a>).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy nguyên bản mã khởi đầu: <code>node chay/api-gateway-4-5-lab/01-starter-ch4-transform-cache-bff.mjs</code> (nếu chạy ngoài repo, cài <code>ioredis</code>, bật <code>docker run --rm -p 127.0.0.1:6379:6379 redis:7-alpine</code> rồi truyền <code>REDIS_URL=redis://127.0.0.1:6379</code>). Xác nhận mã thoát <code>1</code>, điểm <code>LAB 4 STARTER SCORE: 1/10</code> và quan sát rõ các lỗi trong <code>T2</code>–<code>T10</code> (lọt vai trò admin giả, khách Free đọc nhầm hồ sơ Pro, <code>CORRUPT_GZIP_BYTES</code>, node 1 trả giá cũ v1, <code>postExecs=2</code>, BFF trả <code>502</code>, và GraphQL dính N+1 / 15 bí danh).</li>
<li>Chép <code>01-starter-ch4-transform-cache-bff.mjs</code> sang tệp làm việc của bạn rồi vá dần từng lớp: (a) làm sạch header <code>remove + add</code>, cầu nối JSON UTF-8 &amp; SSE không đệm (<code>T2–T3</code>), (b) cache dùng chung Redis theo Consumer + <code>Vary</code> chuẩn hoá + query allowlist + xoá đồng bộ (<code>T4–T6</code>), (c) CORS tập trung + nén Brotli/gzip thông minh + timeout <code>504</code> + retry an toàn (<code>T7–T8</code>), và (d) BFF <code>Promise.allSettled</code> + GraphQL DataLoader &amp; chặn độ sâu/bí danh (<code>T9–T10</code>). Chạy lại sau mỗi lớp sửa.</li>
<li>Chạy <code>node chay/api-gateway-4-5-lab/02-reference-ch4-transform-cache-bff.mjs</code> để kiểm chứng <code>10/10</code> (mã thoát <code>0</code>), rồi chạy <code>node chay/api-gateway-4-5-lab/03-live-curl-audit.mjs</code> để đọc trực tiếp header <code>curl</code> thật, khoá Redis trước/sau khi xoá, mức tiết kiệm Brotli <code>95.8%</code>, gói Mobile BFF <code>143 B</code> và phản hồi chặn <code>400 GRAPHQL_QUERY_COST_EXCEEDED</code>.</li>
<li>Áp Mốc dự án 4 vào repo dự án xuyên suốt của bạn, chạy <code>deck file validate</code> cùng <code>scripts/ch4-edge-audit.sh</code>, cập nhật <code>NOTES.md</code> rồi gắn tag <code>milestone-4</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> tệp starter bạn tự vá in đủ <code>10/10</code> không còn dòng <code>[FAIL]</code> với mã thoát <code>0</code>; chạy <code>03-live-curl-audit.mjs</code> hiện <code>x-echo-role: resident</code>, luồng Redis 2 node <code>Miss &rarr; Hit &rarr; Purge &rarr; v2</code>, cả <code>OPTIONS 204</code> lẫn <code>401</code> đều có đúng header CORS, Brotli giảm &gt; 90%, Mobile BFF trả <code>200</code> kèm <code>x-partial-degradation: true</code>, và bí danh GraphQL bị chặn <code>400</code>; đồng thời repo dự án đã có tag <code>milestone-4</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Header sanitization (Làm sạch header bằng remove + add)</span><span class="v">Xoá tường minh các header không tin cậy từ client (như <code>X-Internal-Role</code>) trước khi gắn giá trị do gateway xác thực để chặn giả mạo quyền.</span></div>
  <div class="kv"><span class="k">UTF-8 Buffer.byteLength (Độ dài theo byte UTF-8)</span><span class="v">Số byte chính xác của chuỗi JSON sau khi biến đổi (rất quan trọng với tiếng Việt có dấu) để tính lại <code>Content-Length</code> không bị cắt cụt khung HTTP.</span></div>
  <div class="kv"><span class="k">Consumer-scoped cache key &amp; Vary (Khoá cache theo khách &amp; Vary)</span><span class="v">Tách bản lưu cache theo Consumer ID, <code>Accept-Language</code> và <code>Accept-Encoding</code> đã chuẩn hoá để không rò giá giữa các gói và không trả nhầm byte nén.</span></div>
  <div class="kv"><span class="k">Cross-node cache invalidation (Xoá cache đồng bộ nhiều node)</span><span class="v">Xoá khoá cũ trên kho dùng chung (như Redis) khi dữ liệu thay đổi để mọi node gateway trả bản mới ngay thay vì lệch nhau trong RAM cục bộ.</span></div>
  <div class="kv"><span class="k">Preflight short-circuit (Ngắn mạch thăm dò CORS)</span><span class="v">Cho lớp CORS ở gateway trả <code>204</code> ngay với yêu cầu <code>OPTIONS</code> trước bước xác thực (<code>run_on_preflight: false</code>), đồng thời gỡ header CORS trùng từ upstream.</span></div>
  <div class="kv"><span class="k">Non-idempotent write safety (An toàn lệnh ghi với retries: 0)</span><span class="v">Tắt tự động thử lại ở gateway đối với các lệnh ghi <code>POST</code> để giao dịch chậm quá <code>read_timeout</code> không bao giờ chạy hai lần gây trùng đơn.</span></div>
  <div class="kv"><span class="k">Partial degradation (Suy giảm một phần với Promise.allSettled)</span><span class="v">Vẫn trả <code>200 OK</code> đủ dữ liệu lõi kèm <code>X-Partial-Degradation: true</code> khi service phụ lỗi hoặc quá giờ thay vì đánh sập cả màn hình bằng <code>502</code>.</span></div>
  <div class="kv"><span class="k">GraphQL DataLoader &amp; Alias Guard (Gom lô &amp; Chặn bí danh GraphQL)</span><span class="v">Gom nhiều lượt tra dữ liệu lặp thành một lệnh gọi lô (diệt N+1) đồng thời chặn truy vấn lồng quá sâu hoặc nhồi nhiều bí danh trước khi thực thi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Làm sạch header đầu vào bằng <code>remove</code> trước khi <code>add</code>, gỡ dấu vết công nghệ mà không ghi đè <code>Cache-Control</code> của upstream, tính lại độ dài theo byte UTF-8 khi sửa JSON và tuyệt đối không đệm luồng SSE trong RAM.</li>
  <li>Chỉ cache tuyến công khai hoặc tách theo Consumer kèm <code>Vary</code> chuẩn hoá và allowlist query, luôn <code>Bypass</code> tuyến <code>private, no-store</code>, và thiết kế xoá đồng bộ qua Redis khi chạy nhiều node vì <code>proxy-cache</code> của Kong OSS dùng RAM cục bộ.</li>
  <li>Đặt CORS một chỗ tại gateway (ngắn mạch <code>OPTIONS</code> trước auth, gỡ trùng <code>ACAO</code> từ upstream, giữ CORS trên lỗi <code>401</code>/<code>504</code>), chỉ nén dữ liệu nén được từ <code>1024 B</code> trở lên, và giữ phễu timeout chặt kèm <code>retries: 0</code> cho lệnh ghi <code>POST</code> không đẳng lũy.</li>
  <li>Giữ tầng gateway mỏng: đẩy việc gộp nhiều service sang các BFF Web/Mobile riêng dùng <code>Promise.allSettled</code> kèm timeout từng nhánh để suy giảm nhẹ nhàng, và bảo vệ GraphQL Gateway bằng DataLoader cộng chốt chặn độ sâu và chi phí bí danh.</li>
  <li>Kiểm chứng mọi cấu hình Chương 4 bằng bộ <code>curl</code> tự động cả chiều dương lẫn chiều âm trong CI trước khi phát hành, và chốt tiến độ dự án xuyên suốt tại tag <code>milestone-4</code>.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tra cứu chi tiết request/response-transformer, proxy-cache, cors, request-size-limiting và ranh giới plugin bản OSS so với Enterprise.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Cấu hình &amp; chỉ thị Nginx</span><span class="lc-sub">Tài liệu chính thức cho biến môi trường KONG_*, bật nén gzip qua KONG_NGINX_HTTP_GZIP*, timeout và ẩn header bằng KONG_HEADERS.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu API Gateway &amp; BFF</span><span class="lc-sub">Tài liệu kiến trúc của Chris Richardson về vai trò API Gateway, gộp request và mẫu Backend-for-Frontend.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Đọc mục API1:2023 (BOLA / rò dữ liệu chéo), API3:2023 (Lộ thừa thuộc tính đối tượng) và API4:2023 (Tiêu thụ tài nguyên không kiểm soát).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Chuẩn giao thức HTTP</span><span class="lc-sub">Tài liệu chuẩn về Cache-Control, Vary, CORS Preflight, Content-Encoding (gzip/br) và mã lỗi gateway 502 so với 504.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.6 — Chapter 4 quiz|||4.6 — Kiểm tra Chương 4",
      slug: "api-gateway-4-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 4: biến đổi header/body và giới hạn Smart Gateway, cache proxy-cache theo consumer kèm Vary và xoá cache nhiều node, CORS một chỗ, nén gzip/brotli, phễu timeout và bão retry, gộp 5 service suy giảm một phần, BFF Web vs. Mobile và bảo vệ GraphQL Gateway.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Quiz</span>
<h2>Chapter 4 quiz: eight transformation, caching, CORS, compression, timeout, BFF, and GraphQL Gateway scenarios</h2>
<p class="lead">Eight scenario-based questions covering every lesson in Chapter 4, ordered from request/response transformation and Smart Gateway boundaries to <code>proxy-cache</code> keying, <code>Vary</code>, multi-node invalidation, centralized CORS, <code>gzip</code>/<code>brotli</code> compression, timeout funnels and retry storms, resilient 5-service aggregation, Web vs. Mobile BFFs, and GraphQL Gateway defense. Time limit: 12 minutes — trace every header, byte length, cache key, timeout budget, and service boundary carefully.</p>

<div class="callout ok"><p>Aim for <strong>7/8</strong> before moving to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1 — Access logs and centralized logging</a>. The three mistakes that cause silent production bugs and cost points in backend interviews: using <code>add.headers</code> instead of <code>remove + add</code> on trusted gateway headers (or mutating UTF-8 JSON bodies without recalculating byte-accurate <code>Content-Length</code>), enabling <code>proxy-cache</code> without scoping by server-verified Consumer + normalized <code>Vary: Accept-Encoding</code> (or forgetting <code>cache_control: true</code> / assuming <code>kong:3.9</code> OSS <code>proxy-cache</code> shares Redis across nodes), and stacking retries across layers — especially retrying non-idempotent <code>POST</code> writes after a timeout at a custom proxy or client/SDK (or omitting defensive <code>retries: 0</code> on Kong write routes) — or trusting naive HTTP rate limits to stop GraphQL Alias Amplification.</p></div>

<h3>Self-check before you start</h3>
<p>Check these six items honestly before starting the timer. If any line feels fuzzy, spend two minutes reviewing the linked lesson first:</p>
<ul>
  <li>I know the five header actions (<code>remove</code>, <code>rename</code>, <code>replace</code>, <code>add</code>, <code>append</code>), why trusted headers like <code>X-Internal-Role</code> require <code>remove + add</code> (never bare <code>add</code>), why a gateway must preserve upstream <code>Cache-Control</code> while removing <code>X-Powered-By</code>, and why body rewrites must recompute <code>Content-Length</code> with <code>Buffer.byteLength</code>, skip compressed bytes unless decompressed, pass SSE streams through unbuffered, and stay out of business logic (no Smart Gateway / ESB) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">Lesson 4.1</a>).</li>
  <li>I can decide what must never enter a shared gateway cache (<code>Cache-Control: private, no-store</code>, <code>Set-Cookie</code>, user profiles — avoiding OWASP API1:2023 BOLA leaks, remembering that <code>kong:3.9</code> OSS <code>proxy-cache</code> defaults to <code>cache_control: false</code> and does not auto-bypass <code>Set-Cookie</code>, so I must enable <code>cache_control: true</code> and keep <code>proxy-cache</code> off cookie-setting routes), key tier-based responses by server-verified Consumer ID + normalized <code>Vary</code> (<code>Accept-Encoding</code>, <code>Accept-Language</code>), and allowlist valid query parameters to defeat <code>?_cb=</code> and random <code>User-Agent</code> Cache-Busting DoS (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Lesson 4.2</a>).</li>
  <li>I know that <code>kong:3.9</code> OSS <code>proxy-cache</code> only supports <code>strategy: memory</code> (shared Redis requires paid <code>proxy-cache-advanced</code> or an app/BFF Redis cache), why purging Node A leaves Node B stale, and how to prevent Cache Stampede (Thundering Herd) with short TTLs, versioned keys, or single-flight refresh (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Lesson 4.2</a>).</li>
  <li>I can centralize CORS in Kong alone (disabling backend <code>cors()</code>/<code>@CrossOrigin</code> or hiding stray upstream headers before the <code>cors</code> plugin via Nginx <code>proxy_hide_header</code> / <code>KONG_NGINX_PROXY_PROXY_HIDE_HEADER</code> — never via <code>response-transformer</code> whose <code>PRIORITY = 800</code> runs after <code>cors</code> <code>PRIORITY = 2000</code> and would wipe Kong&#39;s own header), short-circuit Preflight <code>OPTIONS</code> before <code>key-auth</code> (<code>preflight_continue: false</code> + <code>run_on_preflight: false</code>), distinguish Lua-plugin errors (<code>401</code>/<code>429</code>, which go through <code>cors</code>&#39;s <code>header_filter</code>) from Nginx-level <code>502</code>/<code>504</code> errors (which can jump to <code>/kong_error_handler</code> and require CORS headers in the Nginx error handler), and configure compression cleanly (<code>gzip</code> level 4–6 via <code>KONG_NGINX_HTTP_GZIP*</code> or edge Brotli q=4, never dynamic Brotli q=11, <code>min_length</code> ~1 KB, skipping PNG and SSE) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Lesson 4.3</a>).</li>
  <li>I can design a shrinking timeout funnel (<code>Client &ge; Gateway &gt; Service &gt; DB</code>, with the entire chain below Cloudflare&#39;s hard CDN ceiling of ~100–125 s) so backend queries do not become zombie work and Cloudflare does not throw <code>524</code>, distinguish <code>502</code> vs. <code>504</code> vs. <code>524</code>, avoid <code>3 × 3 × 3 = 27×</code> retry storms by retrying at ONE layer with a retry budget, and set <code>retries: 0</code> on Kong write routes as defense-in-depth (while stopping custom proxies or client SDKs from blindly retrying non-idempotent <code>POST</code> writes) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Lesson 4.3</a>).</li>
  <li>I can keep Kong thin while placing dedicated Web BFF and Mobile BFF services behind it using <code>Promise.allSettled</code> + per-branch timeouts (<code>X-Partial-Degradation: true</code> when optional branches fail, core rules strictly in core services), and protect a <code>POST /graphql</code> Gateway with DataLoader batching (fixing N+1), max depth, alias cap, weighted complexity limits, disabled production Introspection, and persisted GET or resolver/Redis caching (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Lesson 4.4</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-5-lab">Lab 4</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — the two groups of questions learners miss most often in Chapter 4.</strong> First, misjudging what <code>kong:3.9</code> OSS plugins do out of the box: learners often assume <code>request-transformer</code>&#39;s <code>add.headers</code> overwrites client headers (it does not — forged <code>X-Internal-Role: admin</code> passes straight through), assume <code>proxy-cache</code> honors upstream <code>Cache-Control</code> by default or supports <code>strategy: redis</code> like <code>rate-limiting</code> does (in OSS it defaults to <code>cache_control: false</code> and <code>strategy: memory</code> only), or assume Kong OSS ships a standalone Brotli plugin or GraphQL depth limiter. Second, breaking boundaries between layers: leaving CORS enabled on both Kong and Express produces duplicate <code>Access-Control-Allow-Origin</code> headers that browsers reject, letting a custom proxy or client/SDK retry non-idempotent <code>POST</code> writes after a <code>read_timeout</code> creates duplicate bookings (Kong/Nginx&#39;s default <code>proxy_next_upstream</code> does not enable <code>non_idempotent</code> so Kong does not auto-retry already-sent <code>POST</code>/<code>PATCH</code>, yet setting <code>retries: 0</code> on Kong write routes remains essential defense-in-depth against pre-send retries or an accidental <code>non_idempotent</code> flag), and keeping a 5-service fan-out inside <code>Promise.all</code> without timeouts lets one slow optional service drag the whole home screen down to <code>502</code> or Cloudflare <code>524</code>.</p></div>

<h3>Chapter 4 map at a glance</h3>
<p>Review the five-step transformation, caching, edge-tuning, and aggregation pipeline below — the eight quiz questions follow this exact order:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">4.1 · Transform</span>
    <span class="lz-t">Clean headers, keep gateway thin</span>
    <span class="lz-d">Use <code>remove + add</code> on trusted headers, preserve upstream <code>Cache-Control</code>, recompute UTF-8 <code>Buffer.byteLength</code> when editing JSON, pass SSE through unbuffered, and avoid Smart Gateway / ESB bloat.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">4.2 · Proxy Cache</span>
    <span class="lz-t">Scope keys, survive multi-node</span>
    <span class="lz-d">Bypass <code>private, no-store</code> endpoints, key by verified Consumer + normalized <code>Vary</code> + allowlisted queries, remember Kong OSS is <code>memory</code>-only, and prevent Cache Stampede on invalidation.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">4.3 · CORS, Compress &amp; Timeout</span>
    <span class="lz-t">One CORS owner, funnel timeouts</span>
    <span class="lz-d">Centralize CORS and short-circuit <code>OPTIONS</code> before auth, compress JSON safely (skip small/PNG/SSE and Brotli q=11), shrink timeouts inward, retry at one layer only, and set <code>retries: 0</code> on <code>POST</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">4.4 · BFF &amp; GraphQL</span>
    <span class="lz-t">Degrade gracefully, guard queries</span>
    <span class="lz-d">Split Web vs. Mobile BFF behind Kong with <code>Promise.allSettled</code> + branch timeouts, keep domain rules in core services, and defend <code>/graphql</code> with DataLoader, depth/alias/cost caps, and no prod Introspection.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">4.5 · Lab 4 &amp; M4</span>
    <span class="lz-t">Audit end to end under load</span>
    <span class="lz-d">Verify header sanitation, shared Redis 2-node cache invalidation, single-owner CORS, <code>retries: 0</code> idempotency, 96% smaller Mobile BFF payloads, and GraphQL red-team blocks with real <code>curl</code> probes.</span>
  </div>
</div>

<p>Once you score 7/8 or higher, move on to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1 — Access logs and centralized logging</a> to turn the gateway&#39;s front-door vantage point into clean, secret-free observability.</p>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Official Documentation</span><span class="lc-sub">Reference for Kong Gateway plugins (request-transformer, response-transformer, proxy-cache, cors), DB-less configuration, and OSS vs. Enterprise feature boundaries.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — API Gateway &amp; Backend-for-Frontend (BFF) Pattern</span><span class="lc-sub">Clear architectural guidance on keeping gateways thin, separating client-specific BFFs, and handling partial failures during multi-service fan-out.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP (Caching, Vary, CORS &amp; Compression)</span><span class="lc-sub">Authoritative specification guide for Cache-Control, Vary, CORS Preflight, Content-Encoding, Content-Length framing, and 502/504 status codes.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Kiểm tra</span>
<h2>Kiểm tra Chương 4: tám tình huống biến đổi, cache, CORS, nén, timeout, BFF và GraphQL Gateway</h2>
<p class="lead">Tám câu trắc nghiệm tình huống phủ trọn mọi bài học trong Chương 4, đi đúng thứ tự từ biến đổi request/response và ranh giới chống phình thành Smart Gateway (cổng thông minh quá đà) tới khoá cache <code>proxy-cache</code>, <code>Vary</code>, xoá cache nhiều node, gom CORS một chỗ, nén <code>gzip</code>/<code>brotli</code>, phễu timeout và bão retry, gộp 5 service suy giảm một phần (partial degradation), tách BFF (Backend-for-Frontend — tầng hậu trường riêng cho từng giao diện) Web vs. Mobile và phòng thủ GraphQL Gateway. Thời gian làm bài 12 phút — hãy lần theo từng header, độ dài byte, khoá cache, đồng hồ timeout và ranh giới tầng thật kỹ.</p>

<div class="callout ok"><p>Mục tiêu đạt <strong>7/8</strong> trước khi bước sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1 — Log truy cập và log tập trung</a>. Ba sai lầm dễ gây lỗi âm thầm trên production và mất điểm phỏng vấn backend nhất: dùng <code>add.headers</code> thay vì <code>remove + add</code> cho header tin cậy (hoặc sửa JSON body có dấu UTF-8 mà quên tính lại <code>Content-Length</code> theo byte), bật <code>proxy-cache</code> mà quên tách khoá theo Consumer đã xác thực ở máy chủ kèm <code>Vary: Accept-Encoding</code> (hoặc quên bật <code>cache_control: true</code> / tưởng <code>proxy-cache</code> của <code>kong:3.9</code> OSS dùng chung Redis được giữa nhiều node), và chồng retry nhiều tầng — đặc biệt để proxy tự viết hoặc client/SDK retry lệnh ghi không đẳng lũy <code>POST</code> sau timeout (hoặc quên đặt <code>retries: 0</code> phòng thủ trên route ghi của Kong) — hoặc tin bộ đếm lượt gọi HTTP ngây thơ chặn được đòn khuếch đại bí danh (Alias Amplification) trên GraphQL.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<p>Đọc nhanh sáu gạch đầu dòng dưới đây trước khi bấm giờ. Dòng nào bạn thấy còn lơ mơ thì mở lại bài tương ứng xem 2 phút rồi hãy làm:</p>
<ul>
  <li>Tôi phân biệt được 5 động tác header (<code>remove</code>, <code>rename</code>, <code>replace</code>, <code>add</code>, <code>append</code>), giải thích được vì sao header tin cậy như <code>X-Internal-Role</code> bắt buộc dùng <code>remove + add</code> (không dùng <code>add</code> trần), vì sao gateway phải giữ nguyên <code>Cache-Control</code> của upstream trong khi gỡ <code>X-Powered-By</code>, và vì sao sửa body phải tính lại <code>Content-Length</code> bằng <code>Buffer.byteLength</code>, không parse byte nén gzip trực tiếp, cho luồng SSE đi thẳng không đệm RAM và không nhồi logic nghiệp vụ biến cổng thành Smart Gateway / ESB (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">Bài 4.1</a>).</li>
  <li>Tôi chỉ ra được những gì tuyệt đối không được vào kho cache dùng chung ở gateway (<code>Cache-Control: private, no-store</code>, <code>Set-Cookie</code>, hồ sơ cá nhân — tránh rò dữ liệu chéo BOLA / OWASP API1:2023, nhớ <code>proxy-cache</code> của <code>kong:3.9</code> OSS mặc định <code>cache_control: false</code> và không tự <code>Bypass</code> phản hồi có <code>Set-Cookie</code> nên phải chủ động bật <code>cache_control: true</code> và không gắn plugin lên route phát cookie), biết tách khoá bảng giá theo Consumer ID đã xác thực ở máy chủ + <code>Vary</code> chuẩn hoá (<code>Accept-Encoding</code>, <code>Accept-Language</code>), và dùng danh sách cho phép (allowlist) tham số query để chặn đòn phá cache <code>?_cb=</code> và <code>User-Agent</code> ngẫu nhiên (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Bài 4.2</a>).</li>
  <li>Tôi nắm chắc <code>proxy-cache</code> trên <code>kong:3.9</code> OSS chỉ hỗ trợ kho cục bộ <code>strategy: memory</code> (dùng chung Redis thuộc bản trả phí <code>proxy-cache-advanced</code> hoặc tầng cache Redis trong app/BFF), hiểu vì sao xoá cache trên Node A làm Node B vẫn trả dữ liệu cũ, và biết chống bão giẫm đạp (Cache Stampede / Thundering Herd) bằng TTL ngắn, khoá gắn phiên bản hoặc nạp lại có khoá single-flight (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Bài 4.2</a>).</li>
  <li>Tôi biết gom CORS về duy nhất Kong (tắt <code>cors()</code>/<code>@CrossOrigin</code> ở backend hoặc ẩn header trùng từ upstream trước pha <code>cors</code> bằng Nginx <code>proxy_hide_header</code> / <code>KONG_NGINX_PROXY_PROXY_HIDE_HEADER</code> — tránh dùng <code>response-transformer</code> có <code>PRIORITY = 800</code> chạy sau <code>cors</code> <code>PRIORITY = 2000</code> kẻo xoá luôn header Kong vừa gắn), ngắn mạch gói dò đường Preflight <code>OPTIONS</code> trước bước <code>key-auth</code> (<code>preflight_continue: false</code> + <code>run_on_preflight: false</code>), phân biệt giữ đủ CORS + <code>Vary: Origin</code> cho lỗi <code>401</code>/<code>429</code> từ plugin Lua với lỗi <code>502</code>/<code>504</code> từ Nginx (vốn rẽ qua <code>/kong_error_handler</code> có thể bỏ qua pha <code>header_filter</code> của plugin <code>cors</code> nên phải xử lý ở error handler tầng Nginx), và bật nén đúng cách (<code>gzip</code> mức 4–6 qua biến <code>KONG_NGINX_HTTP_GZIP*</code> hoặc Brotli mức 4 ở biên, tránh Brotli động mức 11, ngưỡng <code>min_length</code> ~1 KB, bỏ qua PNG và SSE) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Bài 4.3</a>).</li>
  <li>Tôi thiết kế được phễu timeout giảm dần vào trong (<code>Client &ge; Gateway &gt; Service &gt; DB</code>, cả chuỗi nằm dưới trần cứng CDN Cloudflare ~100–125 giây) để không sinh việc xác sống (zombie work) ở CSDL và không chạm lỗi <code>524</code>, phân biệt rạch ròi <code>502</code> vs. <code>504</code> vs. <code>524</code>, chặn bão retry <code>3 × 3 × 3 = 27×</code> bằng cách chỉ retry ở ĐÚNG MỘT tầng kèm ngân sách retry, và đặt <code>retries: 0</code> cho route ghi <code>POST</code> trên Kong để phòng thủ chiều sâu (đồng thời không để proxy tự viết hay client/SDK retry mù lệnh ghi không đẳng lũy) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Bài 4.3</a>).</li>
  <li>Tôi biết giữ Kong mỏng, tách Web BFF và Mobile BFF đứng sau Kong dùng <code>Promise.allSettled</code> + timeout từng nhánh (trả <code>200</code> kèm <code>X-Partial-Degradation: true</code> khi nhánh phụ lỗi, giữ toàn bộ quy tắc nghiệp vụ ở service lõi), và bảo vệ cổng <code>POST /graphql</code> bằng DataLoader gom lô diệt N+1, trần độ sâu, trần số alias, trần điểm phức tạp, tắt Introspection trên production và dùng persisted GET query hoặc cache resolver/Redis (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Bài 4.4</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-5-lab">Lab 4</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai nhóm câu người học Chương 4 hay chọn nhầm nhất.</strong> Thứ nhất, hiểu nhầm tính năng mặc định của bộ plugin trên <code>kong:3.9</code> OSS: nhiều người tưởng <code>add.headers</code> trong <code>request-transformer</code> sẽ ghi đè header từ client (thật ra không — header giả <code>X-Internal-Role: admin</code> vẫn lọt nguyên xuống backend), tưởng <code>proxy-cache</code> mặc định tôn trọng <code>Cache-Control</code> của upstream hay có <code>strategy: redis</code> giống plugin <code>rate-limiting</code> (bản OSS mặc định <code>cache_control: false</code> và chỉ có kho RAM <code>memory</code>), hoặc tưởng Kong OSS có sẵn plugin nén Brotli hay plugin chặn độ sâu GraphQL. Thứ hai, phá vỡ ranh giới giữa các tầng: bật CORS ở cả Kong lẫn Express tạo hai header <code>Access-Control-Allow-Origin</code> khiến trình duyệt chặn ngay, để proxy tự viết hoặc client/SDK retry lệnh ghi không đẳng lũy <code>POST</code> sau <code>read_timeout</code> gây tạo đơn trùng (mặc định <code>proxy_next_upstream</code> của Kong/Nginx không bật <code>non_idempotent</code> nên Kong không tự retry <code>POST</code>/<code>PATCH</code> sau khi request đã gửi đi, nhưng trên Kong vẫn cần đặt <code>retries: 0</code> cho route ghi để phòng thủ chiều sâu tránh bật nhầm <code>non_idempotent</code> hoặc retry lỗi trước lúc gửi), và nhồi bước gộp 5 service vào <code>Promise.all</code> không timeout khiến một service phụ chậm kéo cả màn hình chính sập <code>502</code> hoặc đụng Cloudflare <code>524</code>.</p></div>

<h3>Ôn nhanh mạch Chương 4</h3>
<p>Nhìn lại năm chặng biến đổi, cache, tối ưu biên và gộp dữ liệu của Chương 4 — tám câu kiểm tra sẽ đi lần lượt theo đúng mạch này:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">4.1 · Biến đổi</span>
    <span class="lz-t">Sạch header, giữ cổng mỏng</span>
    <span class="lz-d">Dùng <code>remove + add</code> cho header tin cậy, giữ nguyên <code>Cache-Control</code> từ upstream, tính lại byte UTF-8 <code>Buffer.byteLength</code> khi sửa JSON, thả thẳng SSE không đệm và tránh phình thành Smart Gateway / ESB.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">4.2 · Proxy Cache</span>
    <span class="lz-t">Khoá chuẩn, sống qua nhiều node</span>
    <span class="lz-d">Bỏ qua tuyến <code>private, no-store</code>, tách khoá theo Consumer đã xác thực + <code>Vary</code> chuẩn hoá + allowlist query, nhớ Kong OSS chỉ có <code>memory</code> và chặn Cache Stampede khi xoá cache.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">4.3 · CORS, Nén &amp; Timeout</span>
    <span class="lz-t">Một chủ CORS, phễu timeout gọn</span>
    <span class="lz-d">Gom CORS một chỗ và ngắn mạch <code>OPTIONS</code> trước auth, nén JSON hợp lý (bỏ gói nhỏ/PNG/SSE và Brotli q=11), xếp phễu timeout giảm dần vào trong, chỉ retry một tầng và đặt <code>retries: 0</code> cho <code>POST</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">4.4 · BFF &amp; GraphQL</span>
    <span class="lz-t">Suy giảm mềm, khoá chặt truy vấn</span>
    <span class="lz-d">Tách Web và Mobile BFF sau Kong với <code>Promise.allSettled</code> + timeout từng nhánh, giữ luật nghiệp vụ ở service lõi, và chặn N+1/Alias/Depth trên <code>/graphql</code> bằng DataLoader cùng chốt AST và tắt Introspection.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">4.5 · Lab 4 &amp; Mốc 4</span>
    <span class="lz-t">Kiểm định trọn vòng bằng curl</span>
    <span class="lz-d">Chứng minh làm sạch header, đồng bộ xoá cache Redis 2 node, CORS một chỗ, <code>retries: 0</code> không tạo đơn trùng, gói Mobile BFF gọn hơn 96% và chặn đỏ Red-Team trên GraphQL bằng mũi thử <code>curl</code> thật.</span>
  </div>
</div>

<p>Làm xong và đạt từ 7/8 trở lên, bạn sẵn sàng bước thẳng sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1 — Log truy cập và log tập trung</a> để tận dụng vị trí cổng vào của gateway mà quan sát toàn bộ lưu lượng một cách sạch sẽ, không rò bí mật.</p>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tài liệu chính thức</span><span class="lc-sub">Tài liệu tham chiếu cho các plugin Kong Gateway (request-transformer, response-transformer, proxy-cache, cors), cấu hình DB-less và ranh giới bản OSS với Enterprise.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu API Gateway &amp; Backend-for-Frontend (BFF)</span><span class="lc-sub">Hướng dẫn kiến trúc rõ ràng về giữ cổng vào mỏng, tách BFF theo từng loại client và xử lý suy giảm một phần khi gộp nhiều service.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Chuẩn HTTP (Cache, Vary, CORS &amp; Nén)</span><span class="lc-sub">Tài liệu chuẩn về Cache-Control, Vary, CORS Preflight, Content-Encoding, khung Content-Length và hai mã lỗi 502/504.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "On kong:3.9 OSS (DB-less), you configure request-transformer with add.headers: [\"X-Internal-Role: student\"] so Express trusts the gateway, and response-transformer with replace.headers: [\"Cache-Control: no-store\"] globally while leaving X-Powered-By untouched. A client sends curl with header X-Internal-Role: admin, and Next.js returns Cache-Control: public, max-age=300 on a catalog page. What happens and how do you fix both?|||Trên kong:3.9 OSS (DB-less), bạn cấu hình request-transformer với add.headers: [\"X-Internal-Role: student\"] để Express tin gateway, và gắn response-transformer toàn cục với replace.headers: [\"Cache-Control: no-store\"] nhưng quên gỡ X-Powered-By. Client gửi curl kèm header X-Internal-Role: admin, còn Next.js trả Cache-Control: public, max-age=300 cho trang danh mục. Chuyện gì xảy ra và cách sửa đúng?",
            "options": [
              "request-transformer's add overwrites client headers so Express sees student, while replace.headers only sets Cache-Control when absent so max-age=300 survives; you only need to add remove.headers: [\"X-Powered-By\"]|||Tham số add trong request-transformer tự ghi đè header của client nên Express thấy student, còn replace.headers chỉ thêm Cache-Control khi chưa có nên max-age=300 giữ nguyên; bạn chỉ cần thêm remove.headers: [\"X-Powered-By\"]",
              "Client X-Internal-Role: admin bypasses add, so switch to append.headers to attach student after admin; meanwhile replace.headers on Cache-Control is safe because gateways should always force no-store across every service|||Header X-Internal-Role: admin lọt qua add, nên cần đổi sang append.headers để nối thêm student sau admin; trong khi replace.headers cho Cache-Control là an toàn vì gateway luôn nên ép no-store cho mọi service",
              "add skips existing headers so forged X-Internal-Role: admin slips through, and global replace.headers wipes Next.js Cache-Control; use remove + add for trusted headers, remove X-Powered-By, and keep upstream Cache-Control|||add bỏ qua header đã có nên X-Internal-Role: admin lọt xuống Express, còn replace.headers toàn cục nuốt Cache-Control của Next.js; hãy dùng remove + add cho header tin cậy, gỡ X-Powered-By và giữ Cache-Control của upstream",
              "Both bugs come from DB-less mode disabling header mutation; switch Kong to PostgreSQL mode so request-transformer strips forged X-Internal-Role headers automatically and response-transformer respects Next.js Cache-Control|||Cả hai lỗi đều do chế độ DB-less vô hiệu hoá biến đổi header; hãy chuyển Kong sang chế độ PostgreSQL để request-transformer tự xoá X-Internal-Role giả và response-transformer tự tôn trọng Cache-Control của Next.js"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: in Kong's request-transformer, add.headers only sets a header if it does not already exist, so a client-forged X-Internal-Role: admin survives straight to Express (making A wrong; append.headers in B creates a comma-joined \"admin, student\" value that still leaks admin). Always strip untrusted incoming headers first with remove.headers then add (or overwrite after stripping). On the response side, blindly replacing Cache-Control globally destroys upstream caching rules (just like a misconfigured reverse proxy accidentally swallowing Next.js's Cache-Control headers), and leaving X-Powered-By exposes backend tech stacks. DB-less mode in D supports request-transformer and response-transformer identically to DB mode. B is the most tempting trap because append sounds stronger than add until you see it preserves the attacker's value alongside yours.|||C đúng: trong plugin request-transformer của Kong, add.headers chỉ thêm header nếu nó chưa tồn tại, nên header giả X-Internal-Role: admin do client gửi sẽ lọt nguyên vẹn xuống Express (khiến A sai; còn append.headers ở B ghép thành \"admin, student\" vẫn để lọt quyền admin). Với mọi header tin cậy, luôn phải remove sạch giá trị từ client rồi mới add (hoặc ghi đè sau khi xoá). Ở chiều response, đặt replace.headers toàn cục cho Cache-Control sẽ phá hỏng quy tắc cache của ứng dụng phía sau (giống tình huống một reverse proxy cấu hình nhầm nuốt mất Cache-Control của Next.js), còn để nguyên X-Powered-By làm lộ dấu vết công nghệ. Chế độ DB-less ở D vẫn chạy request-transformer và response-transformer như bản có DB. B là bẫy dễ nhầm nhất vì chữ append nghe mạnh hơn add nhưng thật ra vẫn giữ lại giá trị giả mạo của kẻ tấn công."
          },
          {
            "question": "A LabFlow gateway middleware renames roomId to room_id (with UTF-8 value \"Phòng-A1\") and strips internal_cost_vnd on a JSON route, and also runs on an AI Server-Sent Events (SSE) stream. Suddenly: (1) clients fail with JSON truncation / HPE_INVALID_CONSTANT; (2) gzipped upstream responses break JSON.parse; (3) the AI SSE stream arrives all at once in 1 ms like a \"fake stream\". What caused all three and what is the right fix?|||Một middleware gateway của LabFlow đổi tên roomId thành room_id (có giá trị UTF-8 \"Phòng-A1\") và lọc bỏ internal_cost_vnd trên tuyến JSON, đồng thời chạy luôn trên tuyến AI Server-Sent Events (SSE). Đột nhiên: (1) client báo cắt cụt JSON / HPE_INVALID_CONSTANT; (2) phản hồi upstream nén gzip làm vỡ JSON.parse; (3) luồng SSE AI dồn tất cả mẩu về cùng 1 ms như \"stream giả\". Nguyên nhân và cách sửa đúng?",
            "options": [
              "Mutating body without recalculating byte-accurate Content-Length (Buffer.byteLength) corrupts framing, gzipped bodies must be decompressed (or requested with Accept-Encoding: identity) before parsing, and SSE routes must pass through unbuffered|||Sửa body mà quên tính lại Content-Length theo byte (Buffer.byteLength) làm hỏng khung HTTP, body nén gzip phải giải nén (hoặc gửi Accept-Encoding: identity) trước khi parse, và tuyến SSE phải cho đi thẳng không đệm RAM",
              "Using string.length instead of Buffer.byteLength fixes UTF-8 framing, kong:3.9 OSS response-transformer automatically decompresses nested JSON arrays, and keeping full-body buffering on SSE only adds 1 ms latency with no UX impact|||Dùng string.length thay cho Buffer.byteLength là đủ chuẩn khung UTF-8, response-transformer của kong:3.9 OSS tự giải nén và đổi tên mọi mảng JSON lồng sâu, còn đệm toàn bộ body trên SSE chỉ thêm 1 ms độ trễ mà không ảnh hưởng trải nghiệm",
              "Set Transfer-Encoding: chunked alongside the old Content-Length header to fix framing, leave upstream gzip enabled during regex body replacement, and move all business-rule calculations into the gateway so services stay simple|||Giữ nguyên Content-Length cũ kèm thêm Transfer-Encoding: chunked để vá khung, giữ nguyên nén gzip từ upstream khi thay chuỗi bằng regex, và dồn luôn các quy tắc nghiệp vụ vào gateway để các service phía sau gọn nhẹ hơn",
              "HPE_INVALID_CONSTANT is caused by stripping internal_cost_vnd (OWASP API3:2023 allows returning internal fields if HTTPS is on); disable body size limits on JSON routes and buffer SSE chunks in Redis so the stream flushes smoothly|||HPE_INVALID_CONSTANT xảy ra vì đã lọc internal_cost_vnd (OWASP API3:2023 cho phép trả trường nội bộ miễn bật HTTPS); hãy tắt giới hạn cỡ body trên tuyến JSON và đệm mọi chunk SSE vào Redis để chữ chảy đều hơn"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: any middleware that changes a JSON body must update Content-Length using exact UTF-8 byte length (Buffer.byteLength, NOT JavaScript string.length which undercounts accented characters like \"Phòng-A1\" — making B wrong), otherwise clients truncate the JSON or hit HTTP framing error HPE_INVALID_CONSTANT. You also cannot JSON.parse compressed gzip bytes unless you decompress first or ask upstream for Accept-Encoding: identity (and note kong:3.9 OSS response-transformer only handles basic top-level edits, not deep nested arrays — deep rewrites belong in services or BFF, not turning the gateway into a Smart Gateway/ESB as C suggests). Finally, buffering an SSE route holds every chunk until the stream closes, creating a \"fake stream\" and risking Cloudflare 524 timeouts (~100–125 s); streaming routes must pass through untouched. Also never send both Content-Length and Transfer-Encoding together (C) or skip OWASP API3 filtering (D). B is the most tempting trap because string.length works on pure ASCII payloads and fails silently the moment Vietnamese UTF-8 characters appear.|||A đúng: bất kỳ lớp trung gian nào sửa JSON body đều bắt buộc tính lại Content-Length theo đúng số byte UTF-8 (Buffer.byteLength, KHÔNG dùng string.length vì đếm thiếu ký tự có dấu như \"Phòng-A1\" — khiến B sai), nếu không client sẽ cắt cụt JSON hoặc văng lỗi khung HTTP HPE_INVALID_CONSTANT. Bạn cũng không thể JSON.parse luồng byte nén gzip mà không giải nén trước hoặc yêu cầu upstream gửi Accept-Encoding: identity (và nhớ response-transformer của kong:3.9 OSS chỉ sửa JSON cấp 1 cơ bản, không biến gateway thành Smart Gateway / ESB ôm logic nghiệp vụ như C gợi ý). Cuối cùng, đệm RAM trên tuyến SSE sẽ giữ mọi mẩu tới tận lúc đóng kết nối tạo ra \"stream giả\" và dễ chạm ngưỡng Cloudflare 524 (~100–125 giây); tuyến stream bắt buộc đi thẳng không đệm. C sai thêm ở chỗ gửi đồng thời Content-Length với Transfer-Encoding, còn D hiểu sai OWASP API3:2023. B là bẫy dễ nhầm nhất vì string.length chạy trơn tru trên chuỗi ASCII tiếng Anh và chỉ nổ ngay khi gặp tiếng Việt có dấu."
          },
          {
            "question": "You turn on gateway response caching for GET /api/v1/catalog (different pricing for consumer-free vs. consumer-pro) and GET /api/v1/me/profile. After launch: (1) a Free user sees Pro pricing and another user's profile; (2) curl without Accept-Encoding gets raw gzip bytes (0x1f 0x8b) and crashes JSON.parse; (3) a bot hits ?_cb=1..20 with random User-Agent values and cache Hit ratio drops to 0%. Which set of fixes resolves all three?|||Bạn bật cache phản hồi ở gateway cho GET /api/v1/catalog (giá khác nhau giữa consumer-free và consumer-pro) và GET /api/v1/me/profile. Sau khi chạy: (1) khách Free thấy giá Pro và hồ sơ người khác; (2) curl không gửi Accept-Encoding nhận thẳng byte gzip (0x1f 0x8b) làm vỡ JSON.parse; (3) bot bắn ?_cb=1..20 kèm User-Agent ngẫu nhiên khiến tỉ lệ trúng cache (Hit ratio) tụt về 0%. Bộ giải pháp nào xử lý trọn cả ba?",
            "options": [
              "Include the raw User-Agent header and every incoming query parameter in the cache key so variants stay separated, keep GET /api/v1/me/profile cached with a 5-second TTL, and strip Accept-Encoding from all requests|||Đưa nguyên header User-Agent thô cùng toàn bộ tham số query vào khoá cache để tách biến thể, giữ cache GET /api/v1/me/profile với TTL ngắn 5 giây, và xoá bỏ Accept-Encoding khỏi mọi request",
              "Bypass cache on /api/v1/me/profile and add consumer ID to the catalog key, but include raw Accept-Language and full query strings in Vary so every curl and browser combination gets its own exact cache entry|||Bỏ qua (Bypass) cache cho /api/v1/me/profile và thêm mã consumer vào khoá bảng giá, nhưng đưa nguyên chuỗi Accept-Language thô cùng toàn bộ query vào Vary để mọi tổ hợp curl và trình duyệt có mục cache riêng",
              "Add the client-supplied X-Plan header to the cache key, keep cache_control: false so gateway TTL overrides upstream private headers, and raise memory cache size to absorb all ?_cb=1..20 cache-busting variants|||Đưa header X-Plan do client tự gửi vào khoá cache, giữ cache_control: false để TTL của gateway ghi đè header private từ upstream, và tăng dung lượng RAM cache để chứa hết các biến thể phá cache ?_cb=1..20",
              "Exclude /api/v1/me/profile & Set-Cookie routes from proxy-cache (enable cache_control: true for private/no-store), key /catalog by verified consumer ID + normalized Vary (Accept-Encoding, Accept-Language), and allowlist valid query params (skip _cb, User-Agent)|||Không gắn proxy-cache lên /api/v1/me/profile hay route phát Set-Cookie (bật cache_control: true để tôn trọng private/no-store), gắn khoá /catalog theo consumer ID đã xác thực + Vary chuẩn hoá (Accept-Encoding, Accept-Language) và allowlist query hợp lệ (bỏ _cb, User-Agent)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: (1) personal endpoints returning Cache-Control: private, no-store (/api/v1/me/profile) must NEVER be stored in a shared gateway cache (even a 5-second TTL in A still causes BOLA / OWASP API1:2023 cross-user leaks). Crucially, on kong:3.9 OSS, proxy-cache defaults to cache_control: false (ignoring upstream Cache-Control headers!) and does NOT automatically bypass responses containing Set-Cookie — so you must explicitly set cache_control: true AND never attach proxy-cache to private or Set-Cookie routes. Meanwhile, tier-specific catalog responses must key off the server-verified consumer ID (not a client-forged X-Plan header as in C); (2) missing Vary: Accept-Encoding serves compressed 0x1f8b bytes to plain clients — always include normalized Accept-Encoding and Accept-Language in the key; (3) putting high-cardinality headers (User-Agent, raw Accept-Language) or unfiltered query parameters (?_cb=1..20) into the cache key (as in A and B) triggers Cache-Busting DoS (OWASP API4:2023) and collapses Hit ratio toward 0% — allowlist only meaningful query parameters (vary_query_params). B is the most tempting trap because it fixes the private-profile and consumer-ID leaks correctly, then re-opens the cache-explosion vulnerability by keying on raw Accept-Language and unfiltered query strings.|||D đúng: (1) tuyến cá nhân trả Cache-Control: private, no-store (/api/v1/me/profile) TUYỆT ĐỐI không được lưu vào kho cache dùng chung ở gateway (dù TTL chỉ 5 giây như A vẫn gây rò dữ liệu chéo BOLA / OWASP API1:2023). Đặc biệt lưu ý trên kong:3.9 OSS: plugin proxy-cache mặc định đặt cache_control: false (phớt lờ hoàn toàn header Cache-Control từ upstream) và KHÔNG tự Bypass phản hồi có Set-Cookie — nên bạn phải chủ động bật cache_control: true đồng thời không gắn proxy-cache lên các route riêng tư hoặc route phát Set-Cookie. Còn tuyến bảng giá theo gói phải gắn khoá theo consumer ID do máy chủ xác thực (không tin header X-Plan client tự gửi như C); (2) thiếu Vary: Accept-Encoding sẽ trả nhầm byte nén 0x1f8b cho client không nén — cần chuẩn hoá Accept-Encoding và Accept-Language trong khoá; (3) đưa header nhiều biến thể (User-Agent, Accept-Language thô) hoặc query không lọc (?_cb=1..20) vào khoá (như A và B) sẽ gây nổ khoá phá cache (Cache-Busting DoS, OWASP API4:2023) làm tỉ lệ Hit rơi về 0% — phải dùng danh sách cho phép (allowlist / vary_query_params) cho đúng tham số query hợp lệ. B là bẫy dễ nhầm nhất vì vá đúng hai lỗi rò dữ liệu đầu tiên nhưng lại mở toang lỗ hổng nổ khoá cache ở vế sau."
          },
          {
            "question": "You run 2 kong:3.9 OSS nodes behind a Load Balancer with the proxy-cache plugin (strategy: memory, TTL 120 s) on GET /api/v1/catalog. An admin updates room prices from v1 to v2, purges cache via Node A's Admin API, and also plans to flush all hot cache keys at once during peak traffic (500 req/s). What two issues will hit production, and how do you handle them properly?|||Bạn chạy 2 node kong:3.9 OSS sau Load Balancer bật plugin proxy-cache (strategy: memory, TTL 120 giây) cho GET /api/v1/catalog. Quản trị viên đổi giá phòng từ v1 sang v2, xoá cache qua Admin API của Node A, đồng thời định xoá sạch toàn bộ khoá cache nóng cùng lúc vào giờ cao điểm (500 lượt/giây). Hai sự cố nào sẽ xảy ra trên production và cách xử lý đúng?",
            "options": [
              "Switch kong:3.9 OSS proxy-cache from strategy: memory to strategy: redis in kong.yml so Node A and Node B share one cache, and flush every hot key at the exact same millisecond so no user ever sees stale data|||Đổi plugin proxy-cache trên kong:3.9 OSS từ strategy: memory sang strategy: redis trong kong.yml để Node A và Node B dùng chung một kho, rồi xoá toàn bộ khoá nóng cùng một mili-giây để không ai thấy giá cũ",
              "Node B's local RAM still serves stale v1 until TTL (Kong OSS proxy-cache is memory-only; shared Redis needs paid proxy-cache-advanced or app/BFF Redis), and a mass flush causes Cache Stampede — use short TTL, versioned keys, or single-flight|||RAM Node B vẫn trả giá cũ v1 tới hết TTL (proxy-cache Kong OSS chỉ có memory; Redis chung cần bản trả phí proxy-cache-advanced hoặc cache app/BFF), còn xoá hàng loạt gây Cache Stampede — dùng TTL ngắn, khoá phiên bản hoặc single-flight",
              "Node A automatically broadcasts memory purges to Node B over Kong's peer-to-peer cluster bus in DB-less mode; the only real risk is Cache Stampede, which you fix by raising cache_ttl to 24 hours on both nodes|||Node A tự phát tín hiệu xoá RAM sang Node B qua bus đồng bộ ngang hàng của Kong ở chế độ DB-less; rủi ro thật sự duy nhất là Cache Stampede, sửa bằng cách tăng cache_ttl lên 24 giờ trên cả hai node",
              "Calling DELETE on Node A's Admin API works identically across all nodes when you expose Admin API port 8001 to the public Internet so the backend can purge every node directly, and 500 req/s never causes Cache Stampede on PostgreSQL|||Gọi DELETE lên Admin API của Node A tự đồng bộ mọi node khi bạn mở cổng Admin API 8001 ra Internet để backend xoá trực tiếp, còn 500 lượt/giây không bao giờ gây bão giẫm đạp Cache Stampede lên PostgreSQL"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: in kong:3.9 OSS, the open-source proxy-cache plugin ONLY supports strategy: memory (shared Redis belongs to the paid Enterprise proxy-cache-advanced plugin, making A wrong; and Kong DB-less has no peer-to-peer cache-purge bus, making C wrong). Purging Node A leaves Node B serving stale v1 prices until TTL expires, so users refresh and see flickering v1/v2 prices. For multi-node instant invalidation on OSS, keep gateway memory TTL short (or version keys/URLs) and place shared Redis caching + event-driven DEL inside the service/BFF layer (and NEVER expose Admin API port 8001 to the Internet as D suggests). Second, flushing all hot keys at 500 req/s sends hundreds of concurrent misses straight into PostgreSQL — a Cache Stampede (Thundering Herd); mitigate with versioned keys, soft TTL / staggered expiry, or single-flight locking. A is the most tempting trap because learners often assume proxy-cache supports policy: redis just like rate-limiting does on kong:3.9 OSS.|||B đúng: trên kong:3.9 OSS, plugin proxy-cache mã nguồn mở CHỈ hỗ trợ kho cục bộ strategy: memory (dùng kho Redis chung thuộc plugin trả phí Enterprise proxy-cache-advanced, khiến A sai; và Kong DB-less không có bus phát lệnh xoá RAM ngang hàng, khiến C sai). Xoá trên Node A khiến Node B vẫn trả giá v1 tới khi hết TTL, làm người dùng F5 thấy giá nhảy lúc cũ lúc mới. Với bản OSS nhiều node cần đồng bộ tức thì, hãy giữ TTL ở RAM gateway ngắn (hoặc đổi phiên bản khoá/URL) và đặt tầng cache Redis dùng chung kèm DEL theo sự kiện ghi ở service/BFF (và TUYỆT ĐỐI không mở cổng Admin API 8001 ra Internet như D nêu). Thứ hai, xoá sạch toàn bộ khoá nóng ở tải 500 lượt/giây sẽ dồn hàng trăm truy vấn trật cache đập thẳng vào PostgreSQL gây bão giẫm đạp (Cache Stampede); cần giảm chấn bằng khoá gắn phiên bản, lệch giờ hết hạn hoặc cơ chế gom một lượt truy vấn (single-flight). A là bẫy dễ nhầm nhất vì nhiều người tưởng proxy-cache trên kong:3.9 OSS cũng có strategy: redis giống như plugin rate-limiting."
          },
          {
            "question": "A React SPA at https://app.labflow.vn calls Kong (api.labflow.vn) in front of Express and Spring Boot. Chrome blocks requests with three errors across routes: (1) \"Access-Control-Allow-Origin contains multiple values 'https://app.labflow.vn, *'\"; (2) Preflight OPTIONS fails with HTTP 401 from key-auth; (3) when Kong's rate-limiting plugin returns 429 or Nginx returns an upstream timeout 504, the browser hides the status as a CORS error. What is the clean gateway-layer fix?|||Một ứng dụng React SPA tại https://app.labflow.vn gọi Kong (api.labflow.vn) đứng trước Express và Spring Boot. Trình duyệt Chrome chặn request với ba lỗi trên các tuyến: (1) \"Access-Control-Allow-Origin chứa nhiều giá trị 'https://app.labflow.vn, *'\"; (2) gói dò đường Preflight OPTIONS nhận 401 từ key-auth; (3) khi plugin rate-limiting của Kong trả 429 hoặc tầng Nginx trả 504 do upstream timeout, trình duyệt đều giấu mã lỗi thành lỗi CORS khiến JS không đọc được. Cách sửa chuẩn ở tầng gateway là gì?",
            "options": [
              "Set preflight_continue: true in Kong's cors plugin so Express and Spring Boot answer OPTIONS themselves, keep cors() / @CrossOrigin enabled on every backend service as a fallback, and set origins: [\"*\"] with credentials: true|||Đặt preflight_continue: true trong plugin cors của Kong để Express và Spring Boot tự trả lời OPTIONS, giữ nguyên cors() / @CrossOrigin trên mọi service phía sau làm dự phòng, và đặt origins: [\"*\"] kèm credentials: true",
              "Remove the cors plugin from Kong completely so each microservice configures its own origins independently, and require the React app to attach x-api-key onto every browser Preflight OPTIONS request to pass key-auth|||Gỡ hẳn plugin cors khỏi Kong để từng microservice tự cấu hình danh sách origin độc lập, và yêu cầu ứng dụng React gắn x-api-key vào mọi gói Preflight OPTIONS của trình duyệt để đi qua key-auth",
              "Centralize CORS in Kong only (disable upstream cors()/@CrossOrigin or hide stray ACAO via Nginx proxy_hide_header), short-circuit Preflight (preflight_continue: false + run_on_preflight: false), and emit CORS + Vary: Origin on Lua 401/429 errors and Nginx 504 error handlers|||Gom CORS về mỗi Kong (tắt cors()/@CrossOrigin ở upstream hoặc ẩn ACAO thừa bằng Nginx proxy_hide_header), ngắn mạch Preflight (preflight_continue: false + run_on_preflight: false), và trả đủ CORS + Vary: Origin cho cả 401/429 từ plugin Lua lẫn 504 ở error handler tầng Nginx",
              "Keep cors() enabled in Express so 200 responses have CORS headers while Kong only handles 429/504 errors, and allow any Origin dynamically by echoing the request Origin header alongside credentials: true without an allowlist|||Giữ cors() bật trong Express để phản hồi 200 có header CORS còn Kong chỉ xử lý lỗi 429/504, và phản chiếu động mọi header Origin từ request kèm credentials: true mà không cần danh sách cho phép (allowlist)"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: browsers immediately reject responses containing two Access-Control-Allow-Origin headers — keep CORS in ONE place (the API Gateway), disable cors() / @CrossOrigin on internal upstreams, and if you need defense-in-depth against stray upstream ACAO headers, hide them before the cors plugin via Nginx proxy_hide_header (KONG_NGINX_PROXY_PROXY_HIDE_HEADER). Do NOT strip ACAO with Kong's response-transformer (PRIORITY = 800), because it runs after the cors plugin (PRIORITY = 2000) and would delete the header Kong just added! Always list explicit allowed origins with Vary: Origin (never wildcard \"*\" with credentials: true as in A, and never blind Origin reflection as in D, which opens cross-origin data theft). Because browsers never attach custom auth headers like x-api-key to Preflight OPTIONS (making B impossible), Kong must answer OPTIONS directly (preflight_continue: false) before key-auth runs (run_on_preflight: false). Finally, distinguish the two gateway error paths: 401/429 responses generated by Lua plugins run through the cors plugin's header_filter phase, whereas Nginx-level 502/504 errors can jump to /kong_error_handler and bypass cors's header_filter — so 504 responses require CORS headers configured in the Nginx error handler as well so the SPA reads the real status instead of an opaque \"CORS error\". A is the most tempting trap because turning on preflight_continue: true and keeping backend CORS \"as backup\" is the exact misconfiguration that creates duplicate ACAO headers.|||C đúng: trình duyệt chặn ngay mọi phản hồi có hai header Access-Control-Allow-Origin — hãy đặt CORS ở ĐÚNG MỘT nơi (API Gateway), tắt cors() / @CrossOrigin trên các service phía sau, và nếu cần lớp phòng thủ ẩn header ACAO thừa từ upstream thì phải dùng chỉ thị Nginx proxy_hide_header (KONG_NGINX_PROXY_PROXY_HIDE_HEADER) trước pha của plugin cors. TUYỆT ĐỐI không dùng response-transformer để gỡ ACAO vì response-transformer có PRIORITY = 800 chạy sau plugin cors (PRIORITY = 2000) nên sẽ xoá luôn header Kong vừa gắn! Đồng thời khai báo rõ danh sách nguồn hợp lệ kèm Vary: Origin (trình duyệt cấm origins: \"*\" đi với credentials: true như A, còn phản chiếu mù mọi Origin như D gây lỗ hổng đánh cắp dữ liệu xuyên nguồn). Do trình duyệt không bao giờ tự gắn header xác thực tuỳ biến như x-api-key vào gói dò đường Preflight OPTIONS (khiến B bất khả thi), Kong phải ngắn mạch trả 204 ngay (preflight_continue: false) trước bước key-auth (run_on_preflight: false). Cuối cùng, cần phân biệt hai đường sinh lỗi ở gateway: lỗi 401/429 từ plugin Lua đi qua pha header_filter của plugin cors, còn lỗi 502/504 từ tầng Nginx có thể rẽ qua /kong_error_handler và bỏ qua pha header_filter của plugin cors — nên phải gắn thêm header CORS tại error handler tầng Nginx cho 504 để SPA đọc được đúng mã lỗi thay vì thấy \"CORS error\" mơ hồ. A là bẫy dễ nhầm nhất vì bật preflight_continue: true và giữ CORS ở backend \"cho chắc\" chính là nguyên nhân sinh ra hai header ACAO trùng nhau."
          },
          {
            "question": "On a 6 GB VPS behind Cloudflare (100–125 s 524 limit), you tune compression and timeouts on kong:3.9 OSS: (1) someone enables dynamic Brotli at quality 11 on ALL routes (including 120-byte pings, PNGs, and SSE); (2) timeouts are inverted (Gateway 30 s, Backend DB 60 s) and retries are set to 3 at Client, 3 at Gateway (including POST /api/bookings), and 3 at Service. What breaks and how do you fix it?|||Trên VPS 6 GB đứng sau Cloudflare (cắt 524 sau ~100–125 giây), bạn chỉnh nén và timeout trên kong:3.9 OSS: (1) có người bật nén động Brotli mức 11 cho MỌI tuyến (kể cả gói ping 120 byte, ảnh PNG và luồng SSE); (2) đồng hồ timeout bị đặt ngược (Gateway 30 giây, DB của backend 60 giây) và bật retry 3 lần ở Client, 3 lần ở Gateway (gồm cả POST /api/bookings) và 3 lần ở Service. Chuyện gì vỡ và cách sửa đúng?",
            "options": [
              "Brotli q=11 burns CPU and breaks SSE/small payloads (use gzip level 4–6 via KONG_NGINX_HTTP_GZIP* or Brotli q=4 at edge, min_length ~1 KB, skip PNG/SSE); enforce Client >= Gateway > Service > DB (all below the ~100–125 s CDN ceiling), retry at ONE layer with budget, and set retries: 0 on POST writes|||Brotli mức 11 đốt CPU và làm phình gói nhỏ/tắc SSE (dùng gzip mức 4–6 qua biến KONG_NGINX_HTTP_GZIP* hoặc Brotli mức 4 ở biên, min_length ~1 KB, bỏ qua PNG/SSE); giữ phễu timeout giảm dần Client >= Gateway > Service > DB (cả chuỗi nằm dưới trần cứng CDN ~100–125 giây), chỉ retry ở MỘT tầng có hạn mức và đặt retries: 0 cho lệnh ghi POST",
              "Install Kong 3.9 OSS's built-in brotli-compression plugin at quality 11 with min_length: 0, keep Gateway read_timeout at 30 s while DB runs 60 s (so Postgres finishes safely), and keep Kong retries: 5 on POST /api/bookings so timeouts never fail user bookings|||Bật plugin brotli-compression có sẵn trong kong:3.9 OSS ở mức 11 với min_length: 0, giữ read_timeout của Gateway 30 giây còn DB 60 giây (để Postgres chạy xong an toàn), và giữ mặc định retries: 5 của Kong trên POST /api/bookings để khách không bao giờ gặp lỗi đặt phòng",
              "Switch dynamic compression to gzip level 9 for PNGs and SSE streams to save RAM, set Gateway read_timeout longer than Cloudflare's 125 s threshold so users see 504 instead of 524, and stack 3 retries at each layer so transient errors disappear|||Đổi nén động sang gzip mức 9 cho cả ảnh PNG lẫn luồng SSE để tiết kiệm RAM, đặt read_timeout của Gateway lớn hơn ngưỡng 125 giây của Cloudflare để người dùng thấy 504 thay vì 524, và chồng 3 lượt retry ở mỗi tầng để lỗi thoáng qua tự biến mất",
              "Compression level does not affect CPU on modern Node/Kong servers so keep Brotli q=11 everywhere; fix retries by turning off timeouts on the gateway (0 ms) so backend queries never create zombie work and never return 502 or 504|||Mức nén không ảnh hưởng CPU trên máy chủ Node/Kong hiện đại nên cứ giữ Brotli mức 11 cho mọi tuyến; sửa bão retry bằng cách tắt hẳn timeout trên gateway (0 ms) để truy vấn backend không sinh việc xác sống và không bao giờ trả 502 hay 504"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (1) dynamic Brotli q=11 is CPU-intensive (meant for static build-time assets, not live API JSON), compressing tiny <1 KB payloads wastes header bytes, re-compressing PNG wastes CPU, and buffering/compressing SSE stalls streams. Also kong:3.9 OSS has NO standalone compression plugin (making B wrong) — enable gzip level 4–6 via Nginx env directives (KONG_NGINX_HTTP_GZIP*) or let Cloudflare handle Brotli q=4, always with min_length >= 1,024 B and Vary: Accept-Encoding. (2) Keep the clocks you control shrinking inward as Client >= Gateway > Service > DB, with the entire chain below Cloudflare's hard ~100–125 s CDN ceiling: inverting the funnel (Gateway 30 s < DB 60 s in B) creates \"zombie work\" where Kong returns 504 while Postgres keeps burning CPU for 30 more seconds, and setting Gateway timeout above ~100–125 s (C) guarantees Cloudflare 524 instead of a clean 504. (3) Stacking 3 retries across 3 layers amplifies 1 outage into 3 x 3 x 3 = 27x load (retry storm), and retrying non-idempotent POST /api/bookings after a read_timeout at a custom proxy or client/SDK creates duplicate bookings. Note Kong/Nginx's actual default behavior: proxy_next_upstream does not enable non_idempotent by default, so Kong's retries: 5 does NOT auto-retry an already-sent POST/PATCH after read_timeout — meaning B's claim that keeping retries: 5 rescues slow POST bookings is doubly wrong, AND you should still set retries: 0 on Kong write routes as defense-in-depth (preventing pre-send retries or an accidental non_idempotent flag), retrying at ONE layer with a retry budget and requiring Idempotency-Key whenever clients retry writes. B is the most tempting trap because Kong really does default retries to 5 on services and learners often assume a built-in brotli plugin exists in kong:3.9 OSS.|||A đúng: (1) nén động Brotli mức 11 cực kỳ ngốn CPU (chỉ hợp nén trước tệp tĩnh lúc build, không dùng cho API JSON động), nén gói nhỏ dưới 1 KB làm phình kích thước, nén lại ảnh PNG phí CPU, còn nén/đệm SSE gây tắc luồng. Đồng thời kong:3.9 OSS KHÔNG có sẵn plugin nén riêng (khiến B sai) — hãy bật gzip mức 4–6 qua chỉ thị Nginx (KONG_NGINX_HTTP_GZIP*) hoặc để Cloudflare nén Brotli mức 4, kèm ngưỡng min_length >= 1.024 byte và Vary: Accept-Encoding. (2) Giữ phễu timeout giảm dần vào trong theo đúng thứ tự Client >= Gateway > Service > DB và cả chuỗi nằm dưới trần cứng CDN Cloudflare (~100–125 giây): đặt ngược phễu (Gateway 30 giây nhỏ hơn DB 60 giây như B) sinh ra \"việc xác sống\" (zombie work) khi Kong đã trả 504 mà Postgres vẫn chạy tốn tải thêm 30 giây; còn đặt Gateway lớn hơn ~100–125 giây (C) chắc chắn đụng Cloudflare 524. (3) Chồng 3 lần retry ở cả 3 tầng khuếch đại 1 sự cố thành 3 x 3 x 3 = 27 lần tải (bão retry), và việc proxy tự viết hoặc client/SDK retry lệnh ghi không đẳng lũy POST /api/bookings sau read_timeout sẽ tạo đơn đặt phòng trùng. Cần nắm đúng hành vi mặc định của Kong/Nginx: proxy_next_upstream mặc định không bật non_idempotent nên retries: 5 của Kong KHÔNG tự retry lệnh POST/PATCH sau khi đã gửi request — vì vậy lập luận ở B càng sai, đồng thời trên Kong bạn vẫn đặt retries: 0 cho route ghi để phòng thủ chiều sâu (tránh trường hợp bật nhầm non_idempotent hoặc retry khi lỗi trước lúc gửi), chỉ retry ở MỘT tầng kèm ngân sách retry (retry budget) và bắt buộc Idempotency-Key nếu client retry lệnh ghi. B là bẫy dễ nhầm nhất vì Kong thật sự có mặc định retries: 5 và nhiều người tưởng kong:3.9 OSS có sẵn plugin brotli."
          },
          {
            "question": "LabFlow's home screen needs data from 5 services: Rooms + Bookings (critical) and Weather + Notices + Recommendations (optional). Web needs wide 25-field tables; Mobile on 4G wants a tiny 4-field card. An engineer puts a 5-service fan-out inside a Kong Lua plugin using Promise.all-style blocking (fail if any branch fails) and plans to copy booking-conflict validation into a single shared BFF. What is the right architecture?|||Màn hình chính LabFlow cần dữ liệu từ 5 service: Phòng + Lịch đặt (bắt buộc — critical) và Thời tiết + Thông báo + Gợi ý (phụ — optional). Web cần bảng rộng 25 trường; Mobile mạng 4G chỉ cần thẻ gọn 4 trường. Một kỹ sư định viết gộp 5 service thẳng trong plugin Lua của Kong kiểu Promise.all (1 nhánh lỗi là hỏng hết) và định chép luôn luật kiểm tra trùng lịch đặt phòng vào một BFF dùng chung. Kiến trúc đúng là gì?",
            "options": [
              "Keep the 5-service fan-out inside Kong's request-transformer plugin so there is one fewer container to deploy, and fail the entire screen with HTTP 502 whenever Weather is slow so users never see partial UI|||Giữ nguyên việc gọi gộp 5 service trong plugin request-transformer của Kong để bớt một container phải deploy, và trả 502 cho cả màn hình mỗi khi service Thời tiết chậm để người dùng không bao giờ thấy giao diện thiếu phần phụ",
              "Move aggregation out of Kong into one shared BFF using Promise.all without per-branch timeouts (so 99%^5 stays fast), and duplicate booking-conflict validation inside the BFF so Web and Mobile both check rules before calling core services|||Chuyển bước gộp ra khỏi Kong vào một BFF dùng chung chạy Promise.all không đặt timeout từng nhánh, đồng thời chép luật kiểm tra trùng lịch phòng vào BFF để cả Web lẫn Mobile đều kiểm quy tắc trước khi gọi service lõi",
              "Let Mobile and Web call all 5 internal microservices directly from the browser/phone bypassing Kong, eliminating both the gateway latency hop and the need to separate critical vs. optional branches|||Để Mobile và Web gọi thẳng cả 5 microservice nội bộ từ trình duyệt/điện thoại bỏ qua Kong, loại bỏ được độ trễ qua cổng lẫn bước phải phân loại nhánh bắt buộc và nhánh phụ",
              "Keep Kong thin (routing, auth, rate limit, CORS), run separate Web and Mobile BFFs behind it using Promise.allSettled + branch timeouts (200 + X-Partial-Degradation: true if optional fails), and keep domain rules in core services|||Giữ Kong mỏng (route, auth, rate limit, CORS), đặt Web BFF và Mobile BFF tách riêng sau Kong dùng Promise.allSettled + timeout từng nhánh (trả 200 + X-Partial-Degradation: true khi nhánh phụ lỗi) và giữ luật nghiệp vụ ở service lõi"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: kong:3.9 OSS is a thin edge proxy built for 1-in-1-out forwarding, not multi-service fan-out aggregation (making A wrong). Putting fan-out in dedicated Web BFF and Mobile BFF services behind Kong lets Mobile cut ~95% payload size over 4G and ship on its own release cadence without breaking Web. Inside the BFF, Promise.all without timeouts (B) drops composite availability (0.99^5 ~= 95.1%) and lets a slow optional Weather service crash the whole home screen with 502 or hit Cloudflare 524; use Promise.allSettled + AbortSignal.timeout per branch, failing only if a critical branch fails and otherwise returning 200 OK with X-Partial-Degradation: true and degradedServices. Finally, NEVER duplicate core domain rules (like booking-conflict validation in B) into BFFs — those belong strictly in core services — and never expose internal microservices directly around Kong (C). B is the most tempting trap because moving aggregation out of Kong is right, yet Promise.all without timeouts and duplicating business logic into the BFF are classic production mistakes.|||D đúng: kong:3.9 OSS là lớp cổng mỏng thiết kế cho luồng 1 vào → 1 ra, không dùng để gộp gọi nhiều service (khiến A sai). Tách bước gộp ra Web BFF và Mobile BFF riêng đứng sau Kong giúp Mobile giảm ~95% dung lượng gói tin qua 4G và theo kịp nhịp phát hành riêng mà không làm vỡ Web. Bên trong BFF, dùng Promise.all không đặt timeout (B) kéo tụt tính sẵn sàng gộp (0,99^5 xấp xỉ 95,1%) và để một service phụ như Thời tiết làm sập cả màn hình chính với 502 hoặc chạm Cloudflare 524; hãy dùng Promise.allSettled + AbortSignal.timeout cho từng nhánh, chỉ trả lỗi khi nhánh bắt buộc hỏng, còn nhánh phụ lỗi vẫn trả 200 OK kèm X-Partial-Degradation: true và danh sách degradedServices. Cuối cùng, TUYỆT ĐỐI không nhân bản luật nghiệp vụ lõi (như kiểm tra trùng lịch phòng ở B) vào BFF mà giữ trọn trong service lõi, và không mở thẳng microservice nội bộ bỏ qua Kong (C). B là bẫy dễ nhầm nhất vì tách gộp khỏi Kong là đúng hướng, nhưng dùng Promise.all thiếu timeout và chép logic nghiệp vụ vào BFF đều là lỗi kinh điển trên production."
          },
          {
            "question": "You put a GraphQL Gateway at POST /graphql behind kong:3.9 OSS with rate-limiting (5 req/min) and proxy-cache (GET only). During a Lab 4 red-team audit: (1) catalog queries never hit Kong's proxy-cache; (2) querying 8 courts triggers 1 + 8 = 9 calls to the manager service (N+1); (3) an attacker sends 1 single HTTP POST containing 20 aliases and 9 levels of nesting, passing Kong's 5 req/min cap and hammering the backend. What fixes all three?|||Bạn đặt một GraphQL Gateway tại POST /graphql sau kong:3.9 OSS đã bật rate-limiting (5 lượt/phút) và proxy-cache (chỉ GET). Trong buổi kiểm định Red-Team Lab 4: (1) truy vấn danh mục không bao giờ trúng proxy-cache của Kong; (2) truy vấn 8 sân kích hoạt 1 + 8 = 9 lượt gọi sang service quản lý (N+1); (3) kẻ tấn công gửi đúng 1 HTTP POST chứa 20 bí danh (alias) và lồng sâu 9 cấp, lọt qua trần 5 lượt/phút của Kong rồi đánh sập backend. Cách sửa trọn cả ba là gì?",
            "options": [
              "Turn on proxy-cache for POST /graphql on kong:3.9 OSS so every GraphQL POST response caches automatically, enable Kong's built-in graphql-depth-limit OSS plugin, and keep Introspection open in production so clients can debug queries|||Bật proxy-cache cho phương thức POST /graphql trên kong:3.9 OSS để mọi phản hồi GraphQL tự cache, bật plugin graphql-depth-limit có sẵn trong kong:3.9 OSS, và giữ mở Introspection trên production để client dễ kiểm lỗi truy vấn",
              "Add DataLoader batching (8 lookups -> 1), enforce max depth, alias cap, complexity limit, and off Introspection inside GraphQL Gateway before resolvers run, and use persisted GET or resolver/Redis caching for read-heavy queries|||Dùng DataLoader gom lô (8 lượt -> 1), chặn sớm trong GraphQL Gateway trước resolver bằng trần độ sâu, trần alias, trần độ phức tạp và tắt Introspection, đồng thời dùng persisted GET hoặc cache resolver/Redis cho dữ liệu hay đọc",
              "Lower Kong's HTTP rate-limiting from 5 req/min to 1 req/min and raise request-size-limiting to 10 MB; that stops Alias Amplification and Deep Nesting DoS without touching the GraphQL Gateway or adding DataLoader|||Hạ rate-limiting HTTP của Kong từ 5 lượt/phút xuống 1 lượt/phút và nâng request-size-limiting lên 10 MB; cách này chặn gọn Alias Amplification lẫn Deep Nesting DoS mà không cần sửa GraphQL Gateway hay thêm DataLoader",
              "Replace POST /graphql with PUT /graphql so Kong's proxy-cache caches every query by URL path, and resolve the N+1 problem by telling Kong to run 8 parallel retries toward the manager service automatically|||Đổi POST /graphql sang PUT /graphql để proxy-cache của Kong tự cache mọi truy vấn theo đường dẫn URL, và xử lý lỗi N+1 bằng cách cấu hình Kong tự chạy 8 lượt retry song song tới service quản lý"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: (1) standard HTTP and Kong proxy-cache do not cache arbitrary POST /graphql bodies by default (and PUT in D is non-cacheable too); use Persisted Queries over GET or resolver/Redis caching for hot read data. (2) N+1 fan-out (8 courts triggering 8 separate manager HTTP calls) is solved inside the GraphQL Gateway using per-request DataLoader batching (collapsing 8 calls into 1 batched lookup). (3) kong:3.9 OSS has NO built-in GraphQL depth/complexity plugin (making A wrong), and even 1 HTTP request/min in C can still pack 20+ aliases and deep nesting (Alias Amplification / OWASP API4:2023) inside a tiny payload under 2 KB — you MUST parse and reject queries exceeding max depth, alias cap, or weighted complexity cost inside the GraphQL Gateway BEFORE executing resolvers (0 backend hits) and disable Introspection in production. A is the most tempting trap because learners often expect Kong OSS to cache POST bodies or ship a native GraphQL depth-limit plugin.|||B đúng: (1) chuẩn HTTP và proxy-cache của Kong mặc định không cache body của POST /graphql (và PUT ở D cũng không cache được); hãy dùng Persisted Queries qua GET hoặc cache tầng resolver/Redis cho dữ liệu đọc nhiều. (2) Lỗi N+1 (8 sân gọi rời 8 lần sang service quản lý) được xử lý ngay trong GraphQL Gateway bằng DataLoader gom lô theo từng request (gộp 8 lượt thành 1 lượt gọi). (3) kong:3.9 OSS KHÔNG có sẵn plugin kiểm độ sâu hay độ phức tạp GraphQL (khiến A sai), và ngay cả khi hạ xuống 1 request/phút như C, một gói tin nhỏ dưới 2 KB vẫn nhét được hơn 20 bí danh và lồng sâu nhiều cấp (Alias Amplification / OWASP API4:2023) — bạn BẮT BUỘC phân tích AST và chặn sớm bằng trần độ sâu, trần số alias, trần điểm phức tạp ngay trong GraphQL Gateway TRƯỚC khi chạy resolver (0 lượt chạm backend), đồng thời tắt Introspection trên production. A là bẫy dễ nhầm nhất vì nhiều người hay kỳ vọng Kong OSS tự cache được POST hoặc có sẵn plugin giới hạn độ sâu GraphQL."
          }
        ]
      },
    },
  ],
};
