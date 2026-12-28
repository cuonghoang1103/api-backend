/**
 * api-gateway — Chapter 6 — Versioning and safe releases / Chương 6 — Versioning và phát hành an toàn
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-api-gateway/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:53. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 6 — Versioning and safe releases|||Chương 6 — Versioning và phát hành an toàn",
  description: "Đổi API mà không làm vỡ client.",
  lessons: [
    {
      title: "6.1 — API versioning at the gateway|||6.1 — Versioning API ở gateway",
      slug: "api-gateway-6-1-versioning",
      type: "LESSON",
      isFreePreview: true,
      description: "Định tuyến nhiều phiên bản API ở API Gateway theo path (/v1), header và host, né bẫy cache Vary/CORS, và điều phối ngừng hỗ trợ có lịch (Deprecation, Sunset, brownout, 410 Gone) chống Zombie API.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.1 · Versioning and Safe Releases</span>
<h2>API versioning and scheduled deprecation at the API Gateway: /v1 vs. header vs. host, cache traps, and zero-surprise sunsets</h2>
<p class="lead">Sooner or later, LabFlow&#39;s booking contract has to change in a breaking way — splitting a flat <code>roomName</code> string into a structured <code>room</code> object, adding <code>currency</code>, or migrating the backend from Express to Spring Boot. If you push that breaking change straight onto the live endpoint, every older mobile app and partner IoT script breaks overnight. This lesson shows how to run <strong>multiple API versions side by side at the API Gateway</strong> using <strong>path</strong>, <strong>header</strong>, and <strong>host</strong> routing, how to avoid subtle gateway traps like cache poisoning and CORS preflight overhead, and how to retire old versions cleanly on a schedule — using centralized <code>Deprecation</code>/<code>Sunset</code> headers, per-consumer telemetry, brownout tests, and <code>410 Gone</code> instead of leaving vulnerable zombie APIs behind.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-4-1-thay-doi">API Design 4.1 (Breaking vs. non-breaking changes)</a>, <a href="/courses/api-design/learn?lessonSlug=api-4-2-chien-luoc">4.2 (Versioning strategies &amp; in-app router)</a>, <a href="/courses/api-design/learn?lessonSlug=api-4-3-deprecation">4.3 (Scheduled deprecation &amp; 410)</a>, <a href="/courses/api-design/learn?lessonSlug=api-4-4-app-di-dong">4.4 (Mobile clients that never update)</a>, and <a href="/courses/nginx/learn?lessonSlug=nginx-1-2-server-name">Nginx 1.2</a> / <a href="/courses/nginx/learn?lessonSlug=nginx-1-4-host-la-dau-vao">1.4 (Host header routing)</a>: you already know what counts as a breaking schema change and how a single monolith handles two versions inside one router. This lesson does NOT repeat those fundamentals — it focuses strictly on <strong>the API Gateway layer (Kong 3.9 OSS)</strong>: routing cleanly across completely separate v1 and v2 backend deployments, handling <code>strip_path</code>, cache <code>Vary</code>, CORS, and TLS trade-offs, orchestrating deprecation/brownout/sunset centrally from the front door without touching legacy service code, and blocking OWASP API9:2023 version-downgrade attacks.</p></div>

<h3>1. Why route API versions at the Gateway instead of piling if-statements inside one service?</h3>
<p>Return to our multi-company office building analogy. Suppose the Booking Department is upgrading its entire office layout and paperwork process from an old suite on <strong>Floor 3 (v1 — Node.js)</strong> to a redesigned suite on <strong>Floor 8 (v2 — Spring Boot)</strong>. Without a lobby reception desk, every visitor has to walk into Floor 3 first, and the Floor 3 staff have to juggle two sets of forms, two printers, and endless <code>if (visitor.version === 1)</code> branches in the same cramped room. With an <strong>API Gateway acting as the lobby reception desk</strong>, visitors announce which version they speak — via the door sign (<code>/v1</code> vs. <code>/v2</code>), a badge header (<code>X-API-Version: 2</code>), or a separate building wing address (<code>v2.api…</code>) — and the receptionist directs them straight to Floor 3 or Floor 8.</p>
<p>Putting version dispatch at the API Gateway unlocks four operational advantages that in-app versioning alone cannot give you:</p>
<ol>
  <li><strong>Independent deployment and independent tech stack:</strong> <code>bookings-v1</code> (legacy Node.js) and <code>bookings-v2</code> (new Spring Boot) can live in separate Docker containers, scale independently, and deploy on separate schedules. Fixing a bug in v2 never risks breaking v1.</li>
  <li><strong>Zero legacy clutter in new code:</strong> The v2 codebase stays clean — it only knows v2 endpoints (<code>/bookings</code>) and v2 schemas, never branching on obsolete fields.</li>
  <li><strong>Strangler-fig migration endpoint by endpoint:</strong> You do not have to rewrite every service at once. The gateway can send <code>/v2/bookings</code> to the new Spring Boot service while <code>/v2/rooms</code> still points to the existing Node.js service until you are ready to migrate rooms later (you will explore broader architectural migration patterns further in <a href="/courses/software-architecture">Software Architecture</a>).</li>
  <li><strong>Centralized lifecycle control:</strong> Turning on deprecation warnings, measuring which consumers still call v1, running a 15-minute brownout test, and finally returning <code>410 Gone</code> all happen in one Git-reviewed <code>kong.yml</code> file — without ever opening the old v1 repository again.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Station 1</span><span class="lz-t">Client Request Arrives</span><span class="lz-d">Old iOS app sends <code>/v1/bookings</code> (or <code>X-API-Version: 1</code>); new web SPA sends <code>/v2/bookings</code> (or <code>X-API-Version: 2</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Station 2</span><span class="lz-t">Shared Security Gate</span><span class="lz-d">Kong validates API key / JWT and enforces rate limits uniformly before choosing a version route (no unguarded backdoor).</span></div>
  <div class="lz-step"><span class="lz-k">Station 3</span><span class="lz-t">Version Route Match</span><span class="lz-d">Kong matches Path, Header, or Host rules, strips prefix if configured, and attaches route-level plugins (cache, deprecation headers).</span></div>
  <div class="lz-step"><span class="lz-k">Station 4</span><span class="lz-t">Isolated Upstream Service</span><span class="lz-d"><code>v1</code> lands on <code>bookings-v1</code> (Node.js); <code>v2</code> lands on <code>bookings-v2</code> (Spring Boot). Neither service needs to know the other exists.</span></div>
</div>

<p><strong>What if a minor change is backward-compatible?</strong> Do <em>not</em> bump the major API version at the gateway just because you added one optional field like <code>wifiPassword</code>! Every major version you keep alive at the gateway multiplies routes, tests, monitoring dashboards, and container RAM. Reserve gateway-level major versions (<code>v1</code> → <code>v2</code>) strictly for genuine breaking changes: renaming or removing fields, changing data types, changing auth models, or redesigning resource URLs.</p>

<h3>2. Three gateway versioning strategies: /v1 path vs. header vs. host</h3>
<p>In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1</a>, you saw that Kong routes match requests across four axes: <code>paths</code>, <code>hosts</code>, <code>methods</code>, and <code>headers</code>. Those exact primitives power the three main gateway versioning patterns — and each pattern behaves very differently once you add CDN caching, browser CORS, TLS certificates, and access logs into the picture.</p>

<h4>Strategy A — Path prefix versioning (<code>/v1/bookings</code> vs. <code>/v2/bookings</code>)</h4>
<p>This is the default choice for most public REST APIs and for LabFlow. The version sits right in the URL path. In Kong 3.9 OSS, you attach route <code>paths: ["/v1/bookings"]</code> (with <code>strip_path: true</code>) to service <code>bookings-v1-svc</code> (whose upstream path is <code>/bookings</code>), and route <code>paths: ["/v2/bookings"]</code> to <code>bookings-v2-svc</code>. Because the URL itself differs between v1 and v2:</p>
<ul>
  <li><strong>Cache-friendly by default:</strong> Any CDN (Cloudflare), browser cache, or Kong <code>proxy-cache</code> automatically stores <code>GET /v1/bookings</code> and <code>GET /v2/bookings</code> under separate cache keys with zero extra header configuration.</li>
  <li><strong>Zero extra CORS preflight:</strong> Plain <code>GET</code> requests do not carry custom headers, so browsers do not trigger an extra <code>OPTIONS</code> preflight just to negotiate the version.</li>
  <li><strong>Instant visibility in logs and curl:</strong> One glance at an access log line or a bug-report screenshot immediately tells you which version failed.</li>
  <li><strong>Trade-off:</strong> Clients must update endpoint URLs when upgrading, and you must stay disciplined with <code>strip_path</code> + <code>service.path</code> (as covered in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1</a>) so sub-paths like <code>/v1/bookings/BK-101</code> map cleanly to <code>/bookings/BK-101</code> instead of accidentally turning into <code>/BK-101</code>.</li>
</ul>

<h4>Strategy B — Header versioning (<code>X-API-Version: 2</code> or <code>Accept</code> media type)</h4>
<p>Here the URL stays identical (<code>/bookings</code>) across versions, and the client declares its desired version in a request header — either a custom header like <code>X-API-Version: 2</code> or content negotiation via <code>Accept: application/vnd.labflow.v2+json</code>. In Kong 3.9 OSS, you define a route matching <code>paths: ["/bookings"]</code> plus <code>headers: { X-API-Version: ["2"] }</code> pointing to <code>bookings-v2-svc</code>, and a route for <code>"1"</code> (plus an explicit fallback route or <code>400</code> rule when the header is missing).</p>
<p>Remember Kong&#39;s route priority rule from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1</a>: a route that specifies <code>headers</code> is <strong>more specific</strong> than a route with only <code>paths</code>, so Kong automatically evaluates the versioned header routes before a no-header fallback route — regardless of YAML line order! However, Header versioning introduces <strong>two dangerous operational traps</strong> at the gateway layer:</p>
<ol>
  <li><strong>Cache Poisoning if <code>Vary</code> is missing:</strong> Because both v1 and v2 share the exact same URL <code>/bookings</code>, a gateway cache (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Lesson 4.2</a>) or Cloudflare CDN that keys solely on <code>method + URL</code> will cache v1&#39;s JSON response and hand it straight to a v2 client! You <em>must</em> configure both the cache key (e.g., <code>vary_headers</code> in Kong&#39;s <code>proxy-cache</code>) and the HTTP response header <code>Vary: X-API-Version</code> (or <code>Vary: Accept</code>).</li>
  <li><strong>Extra CORS Preflight for browser apps:</strong> A custom header like <code>X-API-Version</code> is <em>not</em> a CORS-safelisted request header. Every cross-origin browser call triggers an extra <code>OPTIONS</code> preflight round-trip (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Lesson 4.3</a>), and you must list <code>X-API-Version</code> inside Kong&#39;s <code>cors</code> plugin <code>headers</code> allowlist or browsers will block the request!</li>
</ol>

<h4>Strategy C — Host / Subdomain versioning (<code>v1.api.labflow.local</code> vs. <code>v2.api.labflow.local</code>)</h4>
<p>Here the version lives in the hostname itself, and Kong routes using <code>hosts: ["v1.api.labflow.local"]</code> vs. <code>hosts: ["v2.api.labflow.local"]</code>. Its superpower is <strong>infrastructure-level isolation</strong>: if v2 grows so big that it needs a completely separate cluster, region, or cloud provider, you simply point the DNS record of <code>v2.api.labflow.local</code> to the new load balancer without touching v1&#39;s traffic at all. Like Path versioning, cache keys stay naturally separated because the host differs.</p>
<p>Its cost is operational overhead: every new version needs a new DNS record, a wildcard TLS certificate (<code>*.api.labflow.com</code>) or updated <strong>SAN</strong> (Subject Alternative Name — a list of multiple domain names covered by a single TLS certificate) certificate, and updated browser CORS allowlists (because <code>https://v1.api…</code> and <code>https://v2.api…</code> are distinct origins). Also remember from <a href="/courses/nginx/learn?lessonSlug=nginx-1-4-host-la-dau-vao">Nginx 1.4</a> that the <code>Host</code> header is client-supplied input — it is a routing signal, never a security boundary.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 — DNS &amp; TLS</span><span class="lz-v"><strong>Path &amp; Header</strong> share one domain and one TLS cert. <strong>Host</strong> needs a DNS record per version plus wildcard/SAN TLS certificates.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — CDN &amp; Gateway Cache</span><span class="lz-v"><strong>Path &amp; Host</strong> isolate cache keys automatically. <strong>Header</strong> causes cross-version Cache Poisoning unless <code>Vary</code> and cache key headers are configured!</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 — Browser CORS</span><span class="lz-v"><strong>Path</strong> adds zero preflights. <strong>Header</strong> triggers <code>OPTIONS</code> preflights on custom headers. <strong>Host</strong> creates a new origin per version to whitelist.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 — Kong Route Match &amp; Logs</span><span class="lz-v"><strong>Path</strong> is self-evident in every log/URL. <strong>Header</strong> needs explicit header logging + fallback handling for missing/unknown versions.</span></div>
</div>

<h4>Gateway-level comparison table: choosing the right strategy</h4>
<table>
  <thead>
    <tr><th>Criterion (Gateway Layer)</th><th>Path Prefix (<code>/v1/…</code>)</th><th>Header (<code>X-API-Version</code> / <code>Accept</code>)</th><th>Host (<code>v1.api.…</code>)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Kong 3.9 OSS Route Config</strong></td><td><code>paths: ["/v1/bookings"]</code> + <code>strip_path: true</code></td><td><code>paths: ["/bookings"]</code> + <code>headers: { X-API-Version: ["2"] }</code></td><td><code>hosts: ["v2.api.labflow.local"]</code> + <code>paths: ["/bookings"]</code></td></tr>
    <tr><td><strong>Gateway / CDN Caching</strong></td><td>Safe by default (distinct URLs)</td><td><strong>High risk</strong> — requires <code>Vary</code> header + cache-key header</td><td>Safe by default (distinct hosts)</td></tr>
    <tr><td><strong>Browser CORS &amp; TLS Overhead</strong></td><td>Lowest (1 origin, 1 cert, no extra preflight)</td><td>Medium (1 cert, but triggers CORS preflight on custom header)</td><td>Highest (DNS + wildcard/SAN cert + origin per version)</td></tr>
    <tr><td><strong>Visibility in Logs &amp; Debugging</strong></td><td>Visible in every URL, browser bar, and access log</td><td>Hidden unless access log captures request header &amp; route name</td><td>Visible in <code>Host</code> field and DNS/TLS logs</td></tr>
    <tr><td><strong>Separating Clusters / Infra</strong></td><td>Harder (must route through shared front gateway)</td><td>Harder (must parse HTTP header before routing)</td><td><strong>Best</strong> (can point <code>v2.</code> DNS to a brand-new cluster/cloud)</td></tr>
    <tr><td><strong>Best Fit</strong></td><td>Public REST APIs, student/startup backends, LabFlow default</td><td>Internal service-to-service APIs or strict REST purists with strong SDKs</td><td>Large multi-cluster migrations or enterprise tenant/version isolation</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — enabling gateway or CDN caching with Header versioning while forgetting <code>Vary: X-API-Version</code>.</strong> Demo 1 Part B proves this live: Client 1 requests <code>GET /bookings</code> with <code>X-API-Version: 1</code> (cache <code>MISS</code>, gateway stores the v1 JSON). One millisecond later, Client 2 requests <code>GET /bookings</code> with <code>X-API-Version: 2</code> and receives a cache <code>HIT</code> containing <code>schema: "v1"</code>! Your v2 frontend crashes with <code>TypeError: Cannot read properties of undefined (reading &#39;code&#39;)</code> because it expected <code>data.room.code</code> and got flat <code>data.roomName</code>. Whenever version selection lives in a header, you MUST include that header in both Kong&#39;s cache key (<code>vary_headers</code>) and the outgoing HTTP <code>Vary</code> response header — or stick to Path prefix versioning where URLs naturally partition the cache.</p></div>

<h3>3. Scheduled deprecation and sunset orchestrated at the Gateway</h3>
<p>Shipping <code>v2</code> is the easy half. The hard half in real engineering teams is <strong>turning off <code>v1</code> without blindsiding users</strong>. Imagine keeping <code>bookings-v1</code> running forever: every security patch must be applied twice, every database migration must remain backward-compatible with old v1 queries, and on a single 6 GB RAM VPS like <code>cuongthai.com</code>, every zombie container eats precious memory.</p>
<p>Instead of editing old code inside five legacy microservices to emit warning headers or check calendar dates, you run a disciplined <strong>5-stage scheduled sunset lifecycle directly from the API Gateway</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Parallel Run (Active)</span><span class="lz-d"><code>v1</code> and <code>v2</code> run side by side. Smoke-tests verify both routes return <code>200</code> after every deploy.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Announce + Deprecation Headers</span><span class="lz-d">Attach Kong <code>response-transformer</code> on <code>v1</code> to inject <code>Deprecation</code>, <code>Sunset</code>, and <code>Link</code> headers; track laggard consumers by route in logs/metrics.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Outreach + Scheduled Brownout</span><span class="lz-d">Email exact consumers still hitting <code>v1</code>. Run a pre-announced 15–30 min brownout (<code>request-termination</code> → <code>410</code>) to flush out silent scripts, then re-enable briefly.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Hard Sunset (<code>410 Gone</code>)</span><span class="lz-d">On the announced date, keep the <code>v1</code> route alive but attach Kong <code>request-termination</code> returning <code>410 Gone</code> + JSON migration link (never silent <code>404</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Decommission Backend</span><span class="lz-d">Once valid <code>v1</code> traffic is zero and the <code>410</code> window closes, shut down the <code>bookings-v1</code> container and reclaim CPU/RAM.</span></div>
</div>

<h4>Why each stage matters in production</h4>
<ul>
  <li><strong>Standard HTTP headers injected once at Kong:</strong> Using the open-source <code>response-transformer</code> plugin on the <code>v1</code> route, Kong stamps every v1 reply with <code>Deprecation: @1790812800</code> (official IETF <strong>RFC 9745</strong> format: a Structured Field Date written as a Unix timestamp prefixed with <code>@</code>, i.e., <code>@&lt;unix-timestamp&gt;</code> — here <code>2026-10-01T00:00:00Z</code>; note that <code>Deprecation: true</code> only came from older draft/legacy conventions still seen in older APIs, whereas RFC 9745 standardizes <code>@&lt;unix-timestamp&gt;</code>), <code>Sunset: Thu, 01 Apr 2027 00:00:00 GMT</code> (HTTP-date when v1 turns off), and <code>Link: &lt;/v2/bookings&gt;; rel="successor-version", &lt;https://docs.labflow.local/migrate-v1-to-v2&gt;; rel="deprecation"</code>. Zero lines of legacy Node.js code need to be rebuilt or redeployed!</li>
  <li><strong>Consumer-level telemetry beats broadcast emails:</strong> Nobody reads generic "Please upgrade to v2" newsletters. Because Kong already identifies every caller via <code>key-auth</code> or <code>jwt</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Lesson 2.1</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a>) and tags logs/metrics by <code>route</code> and <code>consumer</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>), you can query the exact list of consumers still calling <code>bookings-v1</code> and send targeted reminders with their exact call counts (shown live in Demo 2 Phase 2).</li>
  <li><strong>The Scheduled Brownout ("Scream Test"):</strong> What if an old cron job or partner script ignores emails and never inspects HTTP response headers? A week or two before final retirement, you announce a short <strong>brownout window</strong> (say, 15 minutes on Tuesday at 10:00) and temporarily attach Kong&#39;s <code>request-termination</code> plugin to return <code>410 Gone</code> with a clear brownout JSON message. Whoever forgot about that hidden script immediately sees their alert fire — and because you turn v1 back on 15 minutes later, they still have time to migrate cleanly before the real sunset date!</li>
  <li><strong>Mobile clients that cannot update overnight:</strong> As noted in <a href="/courses/api-design/learn?lessonSlug=api-4-4-app-di-dong">API Design 4.4</a>, students on old mobile builds do not always click Update. At the gateway, you combine a longer sunset horizon with an optional gentle rate limit on v1 (or a temporary <code>request-transformer</code> compatibility bridge from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">Lesson 4.1</a> — strictly time-boxed so the gateway never turns into a permanent business-logic layer).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — deleting the <code>/v1</code> route on sunset day so clients receive a generic <code>404 Not Found</code> (and forgetting <code>strip_path</code> math on <code>/v1/bookings</code>).</strong> First, if you simply delete <code>bookings-v1</code> from <code>kong.yml</code>, Kong returns a bare <code>404 {"message":"no Route matched with those values"}</code>. Developers debugging an old integration waste hours thinking they mistyped a URL or that your server broke! Always keep the <code>v1</code> route during the retirement window and attach Kong&#39;s open-source <code>request-termination</code> plugin returning <strong><code>410 Gone</code></strong> with a JSON body pointing to <code>/v2/bookings</code> and your migration guide. Second, when wiring Path routes in Kong 3.9, remember <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1</a>: with <code>paths: ["/v1/bookings"]</code> and <code>strip_path: true</code>, Kong strips the entire <code>/v1/bookings</code> prefix — so <code>service.url</code> MUST include <code>/bookings</code> (e.g., <code>http://host.docker.internal:21421/bookings</code>), otherwise your upstream receives <code>/</code> instead of <code>/bookings</code> and returns <code>404</code>!</p></div>

<div class="note-ct"><strong>Real lessons from <code>cuongthai.com</code>:</strong> Two real operational incidents on <code>cuongthai.com</code> map directly to API versioning discipline. First, on <strong>02/07/2026</strong>, production ran an older incomplete build that had not mounted the route <code>/api/v1/gifs</code>, returning <code>404</code> — which led to adding an automated post-deploy GET smoke-test that fails any deploy if a core route returns <code>404</code>. When you run <code>/v1</code> and <code>/v2</code> side by side, your smoke-test must check <em>both</em> active versions (and verify retired versions return <code>410</code>, not <code>500</code>!). Second, on <strong>19–20/08/2026</strong> during desktop app releases, concurrent release runs bumped the version number 11 times in 4.5 hours, leaving skipped versions that were never published and one version built twice on top of itself. The lesson for API Gateway versioning is identical: version mappings and sunset schedules must live in <strong>one single source of truth</strong> (Git-reviewed <code>kong.yml</code>) with serialized deployments — never ad-hoc manual edits. And because <code>cuongthai.com</code> runs on a single <strong>6 GB RAM VPS</strong>, actually completing Stage 5 (shutting down retired v1 containers) directly protects the server from memory exhaustion.</div>

<h3>4. Hands-on step-by-step: 3 runnable Node.js gateway demos + Kong 3.9 OSS config</h3>
<p>We keep our two layers strictly separate: first, <strong>three real executable Node.js scripts</strong> on <code>127.0.0.1</code> (ports <code>21420–21428</code>, zero external dependencies) whose output blocks below were captured verbatim from a single run on the authoring machine (macOS arm64, <strong>Node v26.8.1</strong> — your machine will match functionally); second, the complete declarative <strong>Kong 3.9 OSS</strong> <code>kong.yml</code> and <code>curl</code> commands for your own Docker setup (not executed on the authoring machine because Docker/Kong are not installed here — no fabricated <code>.out</code> block).</p>

<h4>Demo 1 — Path vs. Header vs. Host routing + proving Header Cache Poisoning without <code>Vary</code></h4>
<p><code>chay/api-gateway-6-1-versioning/01-routing-3-chien-luoc-va-bay-cache.mjs</code> starts two independent backends — <code>bookings-v1</code> (Node.js flat schema on <code>:21421</code>) and <code>bookings-v2</code> (Spring Boot structured schema on <code>:21422</code>) — behind a mini API Gateway on <code>:21420</code> supporting all three versioning strategies plus a toggleable gateway cache:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-6-1-versioning/01-routing-3-chien-luoc-va-bay-cache.mjs</span>
<span class="tok-comment">// Comparing buggy cache key (no Vary) vs. safe cache key (with X-API-Version)</span>
let cacheKey = null;
if (cacheMode === &#39;BUGGY_NO_VARY&#39;) {
  cacheKey = &#96;&#36;{req.method}:&#36;{url}&#96;; <span class="tok-comment">// TRAP: omits X-API-Version from cache key!</span>
} else if (cacheMode === &#39;SAFE_WITH_VARY&#39;) {
  cacheKey = &#96;&#36;{req.method}:&#36;{url}:v=&#36;{apiVerHeader || &#39;default&#39;}&#96;;
}
<span class="tok-comment">// When SAFE_WITH_VARY is active on Header strategy, gateway also emits:</span>
if (cacheMode === &#39;SAFE_WITH_VARY&#39; &amp;&amp; strategy === &#39;HEADER&#39;) {
  resHeaders[&#39;vary&#39;] = &#39;X-API-Version&#39;;
}</code></pre>

<p>Run <code>node chay/api-gateway-6-1-versioning/01-routing-3-chien-luoc-va-bay-cache.mjs</code> — real output:</p>
<div class="out">=== PART A: 3 VERSIONING STRATEGIES AT THE GATEWAY ===
[PATH]   GET /v1/bookings -&gt; 200 route=bookings-path-v1 upstreamPath=/bookings schema=v1 room=IoT Lab A301
[PATH]   GET /v2/bookings -&gt; 200 route=bookings-path-v2 upstreamPath=/bookings schema=v2 room=A301 (VND)
[HEADER] GET /bookings (X-API-Version: 1)  -&gt; 200 route=bookings-header-v1 schema=v1
[HEADER] GET /bookings (X-API-Version: 2)  -&gt; 200 route=bookings-header-v2 schema=v2
[HEADER] GET /bookings (no header default) -&gt; 200 route=bookings-header-default-v1 schema=v1
[HEADER] GET /bookings (X-API-Version: 99) -&gt; 400 error=unsupported_api_version
[HOST]   GET /bookings (Host: v1.api.labflow.local) -&gt; 200 route=bookings-host-v1 schema=v1
[HOST]   GET /bookings (Host: v2.api.labflow.local) -&gt; 200 route=bookings-host-v2 schema=v2

=== PART B: CACHE POISONING TRAP WITH HEADER VERSIONING (MISSING VARY) ===
[BUGGY CACHE] Req 1 (X-API-Version: 1) -&gt; cache=MISS vary=NONE got_schema=v1
[BUGGY CACHE] Req 2 (X-API-Version: 2) -&gt; cache=HIT vary=NONE got_schema=v1  &lt;-- POISONED! v2 client got v1 JSON!

=== PART C: FIXED CACHE WITH VARY: X-API-VERSION ===
[SAFE CACHE]  Req 1 (X-API-Version: 1) -&gt; cache=MISS vary=X-API-Version got_schema=v1
[SAFE CACHE]  Req 2 (X-API-Version: 2) -&gt; cache=MISS vary=X-API-Version got_schema=v2
[SAFE CACHE]  Req 3 (X-API-Version: 2) -&gt; cache=HIT vary=X-API-Version got_schema=v2</div>

<p>Look closely at Part A and Part B: in Part A, notice that an unknown header value (<code>X-API-Version: 99</code>) fails fast with <code>400 unsupported_api_version</code> instead of silently falling back to v1 and returning unexpected fields. In Part B, without <code>Vary: X-API-Version</code>, request #2 asked for v2 and got poisoned with <code>schema=v1</code> from cache; in Part C, partitioning the key and sending <code>Vary: X-API-Version</code> restores exact isolation while keeping cache hits working (<code>Req 3 -&gt; HIT</code>).</p>

<h4>Demo 2 — 4-phase Scheduled Deprecation, Consumer Telemetry, Brownout, and <code>410 Gone</code> Sunset</h4>
<p><code>chay/api-gateway-6-1-versioning/02-ngung-ho-tro-co-lich-va-brownout.mjs</code> walks route <code>/v1/bookings</code> through <code>ACTIVE</code> → <code>DEPRECATED</code> → <code>BROWNOUT</code> → <code>SUNSET</code> completely at the gateway (<code>:21423</code>), without changing a single line of <code>bookings-v1</code> (<code>:21424</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-6-1-versioning/02-ngung-ho-tro-co-lich-va-brownout.mjs</span>
if (v1Stage === &#39;SUNSET&#39;) {
  res.writeHead(410, {
    &#39;content-type&#39;: &#39;application/json; charset=utf-8&#39;,
    &#39;sunset&#39;: SUNSET_DATE,
    &#39;link&#39;: DOCS_LINK,
  });
  res.end(JSON.stringify({
    error: &#39;api_version_retired&#39;,
    message: &#39;API v1 was retired on 2027-04-01. Use /v2/bookings.&#39;,
    migrationGuide: &#39;https://docs.labflow.local/migrate-v1-to-v2&#39;,
  }));
  return;
}</code></pre>

<p>Run <code>node chay/api-gateway-6-1-versioning/02-ngung-ho-tro-co-lich-va-brownout.mjs</code> — real output:</p>
<div class="out">=== PHASE 1: ACTIVE (v1 &amp; v2 running in parallel, no deprecation headers) ===
GET /v1/bookings -&gt; HTTP 200 Deprecation=null Sunset=null body.version=v1

=== PHASE 2: DEPRECATED (gateway injects headers + tracks laggard consumers) ===
GET /v1/bookings -&gt; HTTP 200
  Deprecation: @1790812800
  Sunset:      Thu, 01 Apr 2027 00:00:00 GMT
  Link:        &lt;/v2/bookings&gt;; rel="successor-version", &lt;https://docs.labflow.local/migrate-v1-to-v2&gt;; rel="deprecation"
Gateway Consumer Telemetry (who is still calling v1?):
  [ACTION: EMAIL REMINDER] consumer=mobile-ios-v1.4 v1_calls=4
  [ACTION: EMAIL REMINDER] consumer=partner-iot-gateway v1_calls=2
  [MIGRATED OK]            consumer=web-spa-latest v2_calls=3

=== PHASE 3: SCHEDULED BROWNOUT (15-min scream test via request-termination) ===
GET /v1/bookings -&gt; HTTP 410 brownout=scheduled-15m-test error=api_v1_brownout successor=/v2/bookings

=== PHASE 4: HARD SUNSET (v1 permanently returns 410 Gone, v2 unaffected) ===
GET /v1/bookings -&gt; HTTP 410 error=api_version_retired guide=https://docs.labflow.local/migrate-v1-to-v2
GET /v2/bookings -&gt; HTTP 200 version=v2 room=B204</div>

<p>Notice how Phase 2 pinpoints the exact two laggards (<code>mobile-ios-v1.4</code> with 4 calls and <code>partner-iot-gateway</code> with 2 calls) while confirming <code>web-spa-latest</code> is already 100% on v2. And in Phase 4, v1 gives a crystal-clear <code>HTTP 410</code> with a migration link while v2 stays completely green.</p>

<h4>Demo 3 — Reproducing and blocking a Version Downgrade Attack on a Zombie <code>/v1</code> (OWASP API9:2023)</h4>
<p><code>chay/api-gateway-6-1-versioning/03-tan-cong-ha-cap-zombie-v1.mjs</code> tests an attacker hitting <code>127.0.0.1:21426</code> when <code>/v2/bookings</code> is properly locked down (API key + rate limit of 2 requests) but <code>/v1/bookings</code> was forgotten without auth, rate limiting, or field filtering — then compares against a hardened gateway:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-6-1-versioning/03-tan-cong-ha-cap-zombie-v1.mjs</span>
if (mode === &#39;HARDENED_PARITY&#39;) {
  <span class="tok-comment">// Enforce the exact same auth + rate limit on v1 as v2, and strip leaked internal fields</span>
  const guard = checkAuthAndLimit(req, &#96;global:&#36;{req.headers[&#39;x-api-key&#39;] || &#39;anon&#39;}&#96;);
  if (!guard.ok) {
    res.writeHead(guard.status, { &#39;content-type&#39;: &#39;application/json; charset=utf-8&#39; });
    res.end(JSON.stringify(guard.body));
    return;
  }
  const up = await fetch(&#96;http://127.0.0.1:&#36;{PORT_V1}/bookings&#96;);
  const data = await up.json();
  delete data.internal_cost_vnd; <span class="tok-comment">// Equivalent to Kong response-transformer remove.json</span>
}</code></pre>

<p>Run <code>node chay/api-gateway-6-1-versioning/03-tan-cong-ha-cap-zombie-v1.mjs</code> — real output:</p>
<div class="out">=== SCENARIO 1: VULNERABLE GATEWAY (ZOMBIE /v1 MISSING AUTH &amp; RATE LIMIT) ===
Attacker -&gt; GET /v2/bookings (no key)  =&gt; HTTP 401 (unauthorized)
Attacker -&gt; GET /v1/bookings (no key)  =&gt; HTTP 200 leaked_internal_cost=4800000  &lt;-- BYPASSED AUTH!
Attacker -&gt; 4 rapid bursts on /v1      =&gt; [200, 200, 200, 200]  &lt;-- NO RATE LIMIT!

=== SCENARIO 2: HARDENED PARITY (SHARED AUTH + RATE LIMIT + STRIP LEAKED FIELD) ===
Attacker -&gt; GET /v1/bookings (no key)  =&gt; HTTP 401 (unauthorized)
Client   -&gt; GET /v1/bookings #1 (key)  =&gt; HTTP 200 has_internal_cost=false
Client   -&gt; GET /v1/bookings #2 (key)  =&gt; HTTP 200
Client   -&gt; GET /v1/bookings #3 (key)  =&gt; HTTP 429 (rate_limit_exceeded)

=== SCENARIO 3: HARDENED SUNSET (RETIRED /v1 RETURNS 410 GONE) ===
Any call -&gt; GET /v1/bookings           =&gt; HTTP 410 (api_version_retired, successor=/v2/bookings)</div>

<h4>Doing the exact same thing in Kong 3.9 OSS (DB-less <code>kong.yml</code> + <code>curl</code>)</h4>
<p><em>(This section was not executed on the authoring machine — Docker and Kong are not installed here; the equivalent routing, deprecation headers, Vary caching, and <code>410 Gone</code> termination behavior were verified live in Demos 1–3 above. All plugins below — <code>key-auth</code>, <code>rate-limiting</code>, <code>response-transformer</code>, <code>proxy-cache</code>, and <code>request-termination</code> — are confirmed open-source plugins in <code>kong:3.9</code>.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS (DB-less, _format_version: "3.0")</span>
<span class="tok-comment"># Demonstrates Path + Header + Host versioning, Deprecation/Sunset headers, and Sunset 410</span>
_format_version: "3.0"

consumers:
  - username: mobile-ios-v1.4
    keyauth_credentials:
      - key: key-mobile-ios-old
  - username: web-spa-latest
    keyauth_credentials:
      - key: key-web-spa

<span class="tok-comment"># Global security parity: BOTH v1 and v2 enforce key-auth and rate-limiting automatically</span>
plugins:
  - name: key-auth
    config:
      key_names: ["x-api-key"]
  - name: rate-limiting
    config:
      minute: 60
      policy: local

services:
  - name: bookings-v1-svc
    <span class="tok-comment"># Note /bookings path: when route strips /v1/bookings, upstream receives /bookings</span>
    url: http://host.docker.internal:21421/bookings
    routes:
      - name: bookings-path-v1
        paths: ["/v1/bookings"]
        strip_path: true
        plugins:
          <span class="tok-comment"># Stage 2 (Deprecated): inject standard deprecation headers + strip legacy internal field</span>
          - name: response-transformer
            config:
              add:
                headers:
                  <span class="tok-comment"># RFC 9745 Structured Field Date (@&lt;unix-timestamp&gt; = 2026-10-01T00:00:00Z)</span>
                  - "Deprecation:@1790812800"
                  - "Sunset:Thu, 01 Apr 2027 00:00:00 GMT"
                  - &#39;Link:&lt;/v2/bookings&gt;; rel="successor-version"&#39;
              remove:
                json:
                  - "internal_cost_vnd"
          <span class="tok-comment"># Stage 3/4 (Brownout or Hard Sunset): uncomment request-termination to return 410 Gone</span>
          <span class="tok-comment"># - name: request-termination</span>
          <span class="tok-comment">#   config:</span>
          <span class="tok-comment">#     status_code: 410</span>
          <span class="tok-comment">#     content_type: "application/json; charset=utf-8"</span>
          <span class="tok-comment">#     body: &#39;{"error":"api_version_retired","successor":"/v2/bookings"}&#39;</span>

      - name: bookings-host-v1
        hosts: ["v1.api.labflow.local"]
        paths: ["/bookings"]
        strip_path: true

      <span class="tok-comment"># Header strategy fallback (evaluated AFTER more specific header-matching route below)</span>
      - name: bookings-header-default-v1
        paths: ["/bookings"]
        strip_path: true
        plugins:
          - name: response-transformer
            config:
              add:
                headers:
                  - "Vary:X-API-Version"
          - name: proxy-cache
            config:
              strategy: memory
              cache_ttl: 30
              vary_headers: ["X-API-Version"]
              <span class="tok-comment"># Exact-string match: default omits "; charset=utf-8", which would Bypass Express/Demo 1 JSON</span>
              content_type: ["application/json", "application/json; charset=utf-8"]

  - name: bookings-v2-svc
    url: http://host.docker.internal:21422/bookings
    routes:
      - name: bookings-path-v2
        paths: ["/v2/bookings"]
        strip_path: true

      - name: bookings-host-v2
        hosts: ["v2.api.labflow.local"]
        paths: ["/bookings"]
        strip_path: true

      <span class="tok-comment"># More specific (has headers) =&gt; Kong evaluates this BEFORE bookings-header-default-v1</span>
      - name: bookings-header-v2
        paths: ["/bookings"]
        headers:
          X-API-Version: ["2"]
        strip_path: true
        plugins:
          - name: response-transformer
            config:
              add:
                headers:
                  - "Vary:X-API-Version"
          - name: proxy-cache
            config:
              strategy: memory
              cache_ttl: 30
              vary_headers: ["X-API-Version"]
              <span class="tok-comment"># Exact-string match: default omits "; charset=utf-8", which would Bypass Express/Demo 1 JSON</span>
              content_type: ["application/json", "application/json; charset=utf-8"]</code></pre>

<p>On your own machine with Docker Kong running on port <code>8000</code> (always assign sample API keys to shell variables before calling <code>curl</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Set sample API keys in shell variables first (never hardcode secrets inline)</span>
KEY_MOBILE=key-mobile-ios-old
KEY_WEB=key-web-spa

<span class="tok-comment"># 1. Path versioning: inspect Deprecation, Sunset, and Link headers on /v1/bookings</span>
curl -i -H "x-api-key: $KEY_MOBILE" http://127.0.0.1:8000/v1/bookings

<span class="tok-comment"># 2. Path versioning: confirm /v2/bookings returns clean v2 schema without Deprecation headers</span>
curl -i -H "x-api-key: $KEY_WEB" http://127.0.0.1:8000/v2/bookings

<span class="tok-comment"># 3. Header versioning: verify Vary: X-API-Version and separate cache hits between v1 and v2</span>
curl -i -H "x-api-key: $KEY_WEB" -H "X-API-Version: 2" http://127.0.0.1:8000/bookings

<span class="tok-comment"># 4. Host versioning: route via Host header without editing /etc/hosts</span>
curl -i -H "x-api-key: $KEY_WEB" -H "Host: v2.api.labflow.local" http://127.0.0.1:8000/bookings</code></pre>

<p><em>When you run these commands against a live <code>kong:3.9</code> container on your machine, command 1 will return <code>HTTP/1.1 200 OK</code> carrying <code>Deprecation: @1790812800</code> (RFC 9745 format), <code>Sunset: Thu, 01 Apr 2027 00:00:00 GMT</code>, and <code>Link: &lt;/v2/bookings&gt;; rel="successor-version"</code> (and after you uncomment <code>request-termination</code> and reload <code>kong.yml</code>, it will switch cleanly to <code>HTTP/1.1 410 Gone</code> with the JSON retirement body). Command 2 returns <code>200 OK</code> from <code>bookings-v2</code> with no deprecation headers. Command 3 returns <code>200 OK</code> with <code>Vary: X-API-Version</code> and <code>X-Cache-Status: Miss</code> on the first call then <code>Hit</code> on the second, without colliding with default v1 responses — notice why <code>content_type: ["application/json", "application/json; charset=utf-8"]</code> is essential in <code>kong.yml</code>: Kong 3.9&#39;s <code>proxy-cache</code> defaults to <code>["text/plain", "application/json"]</code> and matches the upstream <code>Content-Type</code> header by <strong>exact full-string comparison</strong>, so if you leave it out, any backend returning <code>Content-Type: application/json; charset=utf-8</code> (such as <code>:21421</code>/<code>:21422</code> in Demo 1 or Express <code>res.json()</code>) gets <code>X-Cache-Status: Bypass</code> instead of <code>Miss</code> then <code>Hit</code>. Command 4 matches <code>bookings-host-v2</code> and returns v2&#39;s JSON.</em></p>

<h3>5. Attacker perspective, real incidents, and protecting versioned routes</h3>
<p>Old API versions are one of the favorite entry points for real-world attackers — so common that OWASP dedicated an entire category to it in <strong>OWASP API Security Top 10 (2023): API9:2023 — Improper Inventory Management</strong>:</p>

<div class="callout danger">
  <p><strong>How a Version Downgrade / Zombie API attack works step by step:</strong></p>
  <ol>
    <li>The attacker probes your modern endpoint <code>GET /v2/bookings</code> and hits strict protections: valid JWT required (<code>401</code>), per-consumer rate limiting (<code>429</code>), and stripped internal fields.</li>
    <li>Instead of attacking <code>/v2</code> head-on, the attacker fuzzes predictable older prefixes and headers: <code>/v1/bookings</code>, <code>/v0/bookings</code>, <code>/beta/bookings</code>, <code>v1.api…</code>, or <code>X-API-Version: 1</code>.</li>
    <li>If an engineering team forgot to remove <code>/v1</code> — or added new security plugins only on <code>bookings-v2-svc</code> instead of globally — the attacker downgrades straight into the legacy route (as proved in Demo 3 Scenario 1: bypassing auth with <code>200 OK</code>, firing unlimited bursts without <code>429</code>, and leaking <code>internal_cost_vnd</code>!).</li>
  </ol>
</div>

<p><strong>Lesson from a major real-world config incident:</strong> Remember the <strong>Meta/Facebook outage on 04/10/2021</strong> (official postmortem on <code>engineering.fb.com</code>): a routine network configuration command severed backbone connections because the automated safety audit tool had a bug and failed to block it, causing DNS to withdraw BGP routes across the system. The exact same blast-radius lesson applies to gateway versioning changes: enabling <code>request-termination</code> (<code>410 Gone</code>) on the <em>wrong</em> route (accidentally attaching it to <code>bookings-path-v2</code> instead of <code>bookings-path-v1</code>), or miswriting a regex path, will instantly cut off 100% of live v2 users! That is why every versioning and sunset change in <code>kong.yml</code> must go through Git Pull Request review, automated CI checks, and staging smoke-tests before touching production.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 3 — attaching auth and rate-limiting plugins only to the new <code>v2</code> route while leaving <code>v1</code> unguarded, or turning off <code>/v1</code> at the gateway while leaving the <code>bookings-v1</code> container port open.</strong> Demo 3 proved how effortlessly a Version Downgrade attack bypasses v2&#39;s guards through a neglected v1 route. And remember <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a>: even after you attach <code>410 Gone</code> at Kong, if the old <code>bookings-v1</code> container is still running on a reachable port without network isolation, someone inside the network or via misconfigured firewall rules can bypass the gateway completely! Enforce security plugins globally (or via CI policy tests), and always complete Stage 5 by shutting down retired containers.</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Single Inventory in Git (GitOps)</div><div class="lz-nsub">Every active, deprecated, and sunset API version lives in one reviewed <code>kong.yml</code> — zero undocumented shadow routes created manually on the server.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Global Security Parity Across Versions</div><div class="lz-nsub">Apply baseline <code>key-auth</code>/<code>jwt</code> and <code>rate-limiting</code> globally (or verify via CI lint) so older <code>v1</code> routes can never weaken security below <code>v2</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Smoke-Test Both Active &amp; Retired Routes</div><div class="lz-nsub">After staging/production reload, assert <code>/v2</code> returns <code>200</code>, deprecated <code>/v1</code> returns <code>Deprecation</code>+<code>Sunset</code>, and retired <code>/v1</code> returns <code>410</code> (never accidentally breaking v2).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Enforce Hard Sunset + Kill Legacy Containers</div><div class="lz-nsub">Use <code>request-termination</code> (<code>410 Gone</code>) on the sunset date, monitor until traffic hits zero, then stop and remove the old <code>v1</code> container completely.</div></div></div>
</div>

<h3>How teams do this in production</h3>
<ul>
  <li><strong>Version policy documented before v1 even launches:</strong> Mature API teams write a clear deprecation SLA up front (for example, minimum 6–12 months notice for public APIs, or 2 major versions supported concurrently) so partners trust the platform and engineers actually have permission to delete old code later.</li>
  <li><strong>All version routes and sunset states live in Git with PR review:</strong> Turning on <code>Deprecation</code>/<code>Sunset</code> headers, scheduling a 15-minute brownout, or flipping <code>request-termination</code> to <code>410 Gone</code> is a Git commit to <code>kong.yml</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>), tested on staging first — never a late-night curl against the Admin API (and Admin API stays locked off the Internet).</li>
  <li><strong>Per-consumer, per-version dashboards:</strong> Teams build a dedicated Grafana panel showing <em>"Requests to deprecated routes by consumer"</em> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>). When a consumer&#39;s v1 traffic stays non-zero 30 days before sunset, account managers or developers reach out with exact numbers and migration examples.</li>
  <li><strong>Pair versioning with canary rollouts:</strong> When rolling out <code>v2</code> (or replacing a v1 backend implementation behind the scenes), teams do not jump straight to 100% — they gradually shift traffic with canary weights and pre-written rollback criteria (which you will build next in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>).</li>
  <li><strong>Avoid turning the gateway into a permanent schema translator:</strong> A small <code>response-transformer</code> rule to remove one leaked field or add <code>Deprecation</code> headers is great gateway work; translating deeply nested v1 ↔ v2 JSON payloads forever inside Kong creates a fragile "Smart Gateway" (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">Lesson 4.1</a>). Prefer parallel v1/v2 services with a firm sunset date.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Compare Path (<code>/v1</code>), Header (<code>X-API-Version</code>), and Host (<code>v1.api…</code>) versioning from an API Gateway&#39;s point of view. Which one would you pick for a new public REST API?"</strong>
    <p><em>Sample answer:</em> Path prefix (<code>/v1/…</code>) is my default for a new public REST API because every gateway cache and CDN automatically separates v1 and v2 keys, browsers trigger zero extra CORS preflights, and URLs are immediately obvious in logs and curl commands. Header versioning keeps URLs clean but requires careful <code>Vary</code> cache headers and adds CORS preflights on custom headers. Host versioning adds DNS, wildcard/SAN TLS certificate, and multi-origin CORS overhead, so it shines mainly when you need to isolate versions across completely separate infrastructure clusters.</p>
    <p><em>Follow-up "why" question:</em> "What happens if you enable Kong&#39;s <code>proxy-cache</code> on a Header-versioned route without configuring <code>vary_headers</code>?"</p>
    <p><em>Common mistake:</em> Arguing purely about REST URI philosophy ("headers are purer") while ignoring caching, CORS preflight, and operational debugging at the gateway.</p>
  </li>
  <li><strong>[1–2 years] "We launched <code>/v2/bookings</code> six months ago, and management wants to shut down <code>/v1/bookings</code> next month. How do you retire <code>v1</code> using the API Gateway without breaking unknown clients?"</strong>
    <p><em>Sample answer:</em> Never delete the route overnight. First, use Kong&#39;s <code>response-transformer</code> on the v1 route to add <code>Deprecation</code>, <code>Sunset</code>, and <code>Link</code> (<code>rel="successor-version"</code>) headers without modifying legacy code. Second, query gateway metrics and access logs grouped by <code>(route="v1", consumer)</code> to find the exact remaining callers and email them directly. Third, run a pre-announced 15-minute brownout using <code>request-termination</code> (<code>410 Gone</code>) to uncover silent scripts, then turn v1 back on briefly. Finally, on sunset day, permanently return <code>410 Gone</code> with a migration guide JSON instead of a confusing <code>404</code>, and stop the v1 container once traffic drops to zero.</p>
    <p><em>Follow-up "why" question:</em> "Why return <code>410 Gone</code> via <code>request-termination</code> instead of deleting the v1 route and letting Kong return <code>404 Not Found</code>?"</p>
    <p><em>Common mistake:</em> Proposing "just delete the v1 container and send a Slack message" with no telemetry, no brownout, and no <code>410</code> guidance.</p>
  </li>
  <li><strong>[2–3 years] "A security audit flags our API Gateway for OWASP API9:2023 (Improper Inventory Management) after a penetration tester bypassed our new <code>/v2</code> rate limit and auth checks. How did that happen and how do you fix it?"</strong>
    <p><em>Sample answer:</em> That is a classic Version Downgrade / Zombie API attack: the team enforced new JWT, rate-limiting, or response-filtering rules only on <code>/v2</code> while forgetting an old <code>/v1</code> or <code>/beta</code> route still wired to a legacy backend. The attacker simply changed <code>/v2</code> to <code>/v1</code> and walked right around the controls. To fix it: maintain one authoritative route inventory in Git (declarative <code>kong.yml</code>), apply baseline auth and rate-limiting plugins globally (with CI policy checks ensuring no route opts out silently), attach <code>410 Gone</code> on retired versions, and shut down retired containers while keeping internal service ports blocked from external access.</p>
    <p><em>Follow-up "why" question:</em> "Even if Kong returns <code>410 Gone</code> on <code>/v1</code>, how could an attacker still hit the old v1 backend if network hardening was skipped?"</p>
    <p><em>Common mistake:</em> Treating deprecation purely as a developer-experience problem and forgetting that old versions expand the security attack surface.</p>
  </li>
  <li><strong>[Senior 3+ years] "We are migrating a legacy Node.js monolith&#39;s booking API to a redesigned Spring Boot v2 microservice with breaking schema changes, while 40% of mobile users stay on old app versions for 6 months. Design the gateway strategy."</strong>
    <p><em>Sample answer:</em> Use the API Gateway as a Strangler-Fig router with Path prefix versioning: <code>/v1/bookings</code> keeps pointing to the legacy Node.js service while <code>/v2/bookings</code> points to the new Spring Boot service — both behind global auth, rate limiting, and observability. New web and mobile builds move to <code>/v2</code> (rolled out gradually via canary weights in Lesson 6.2). On <code>/v1/bookings</code>, inject <code>Deprecation</code>/<code>Sunset</code> headers at Kong, track remaining traffic by mobile app version/consumer, enforce a 6-month deprecation runway aligned with forced mobile app updates, run scheduled brownouts before sunset, switch <code>/v1</code> to <code>410 Gone</code> at retirement, and only then decommission the legacy Node.js module. Avoid maintaining complex v1 ↔ v2 JSON translation inside Kong permanently — keep transformations minimal and time-boxed.</p>
    <p><em>Follow-up "why" question:</em> "How do both v1 (Node.js) and v2 (Spring Boot) stay consistent if they read and write the same bookings during the 6-month overlap?"</p>
    <p><em>Common mistake:</em> Trying to rewrite every endpoint simultaneously in a "big bang" cutover, or building an unmaintainable <strong>ESB</strong>-style (Enterprise Service Bus — a heavyweight middleware layer packed with data-transformation logic) payload translator inside gateway Lua plugins forever.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p>Run all three Node.js demos in <code>chay/api-gateway-6-1-versioning/</code> on your machine (Node 22+), then modify two behaviors yourself to verify your understanding:</p>
  <ol>
    <li>Run <code>node chay/api-gateway-6-1-versioning/01-routing-3-chien-luoc-va-bay-cache.mjs</code>. Confirm Part A routes Path, Header (including fallback and <code>400</code> on version <code>99</code>), and Host cleanly, while Part B demonstrates cache poisoning (<code>got_schema=v1</code> for a v2 request) and Part C fixes it with <code>Vary: X-API-Version</code>.</li>
    <li>Open <code>01-routing-3-chien-luoc-va-bay-cache.mjs</code> and change the missing-header policy in the <code>HEADER</code> branch: instead of defaulting to <code>bookings-header-default-v1</code> when <code>apiVerHeader === undefined</code>, return <code>400</code> with <code>error: &#39;missing_api_version&#39;</code>. Re-run and verify the <code>no header default</code> line switches from <code>200</code> to <code>400</code> (then revert if you want to keep the original).</li>
    <li>Run <code>node chay/api-gateway-6-1-versioning/02-ngung-ho-tro-co-lich-va-brownout.mjs</code> and inspect the <code>Deprecation</code>, <code>Sunset</code>, <code>Link</code> headers, consumer telemetry table, brownout <code>410</code>, and hard sunset <code>410</code>. Add one more consumer key (for example <code>&#39;key-android-old&#39;: &#39;mobile-android-v1.2&#39;</code>) calling <code>/v1/bookings</code> twice in Phase 2, re-run, and confirm it appears under <code>[ACTION: EMAIL REMINDER]</code>.</li>
    <li>Run <code>node chay/api-gateway-6-1-versioning/03-tan-cong-ha-cap-zombie-v1.mjs</code> and verify how Scenario 1 leaks <code>internal_cost_vnd=4800000</code> without auth/rate limit, whereas Scenario 2 blocks unauthenticated requests (<code>401</code>), enforces <code>429</code> on request #3, and strips the leaked field (<code>has_internal_cost=false</code>).</li>
    <li>Draft a 4-line versioning &amp; sunset policy for your own <strong>LabFlow</strong> (or chosen capstone project) gateway: which versioning strategy you pick and why, how long v1 stays deprecated before sunset, and which Kong plugins you will attach in Stage 2 vs. Stage 4.</li>
  </ol>
  <p><strong>Done when:</strong> All 3 scripts exit with code 0 on your machine, your edited Demo 1 rejects missing <code>X-API-Version</code> with <code>400</code>, your edited Demo 2 reports the new laggard Android consumer with <code>v1_calls=2</code>, and you have saved your LabFlow versioning policy ready for <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-4-lab">Lab 6</a>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Path Prefix Versioning</span><span class="v">Encoding the major API version in the URL path (<code>/v1/…</code>, <code>/v2/…</code>), which naturally separates cache keys and avoids extra CORS preflights.</span></div>
  <div class="kv"><span class="k">Header Versioning</span><span class="v">Keeping the URL unchanged while selecting the API version via a request header (<code>X-API-Version</code> or <code>Accept</code>); requires strict <code>Vary</code> cache configuration.</span></div>
  <div class="kv"><span class="k">Host Versioning</span><span class="v">Routing versions by subdomain (<code>v1.api…</code> vs. <code>v2.api…</code>), enabling DNS/cluster isolation at the cost of extra DNS, TLS, and CORS management.</span></div>
  <div class="kv"><span class="k">Vary Header</span><span class="v">An HTTP response header telling caches and CDNs which request headers (such as <code>X-API-Version</code>) must be part of the cache key to prevent cross-version poisoning.</span></div>
  <div class="kv"><span class="k">Deprecation &amp; Sunset Headers</span><span class="v">Standard HTTP response headers injected at the gateway to warn clients that an API version is deprecated (RFC 9745 uses <code>@&lt;unix-timestamp&gt;</code>; older drafts used <code>true</code>) and announce its exact retirement date.</span></div>
  <div class="kv"><span class="k">Scheduled Brownout (Scream Test)</span><span class="v">Temporarily turning off a deprecated API version for a short pre-announced window (returning <code>410</code>) to surface forgotten callers before permanent shutdown.</span></div>
  <div class="kv"><span class="k">410 Gone</span><span class="v">HTTP status code indicating a resource or API version has been intentionally and permanently retired — far clearer than <code>404 Not Found</code> during sunset.</span></div>
  <div class="kv"><span class="k">Zombie API / Version Downgrade</span><span class="v">An unmaintained older API version left reachable with weaker auth or rate limits, exploited under OWASP API9:2023 to bypass modern <code>v2</code> protections.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Routing API versions at the API Gateway lets <code>v1</code> and <code>v2</code> run as completely separate deployments (even different stacks like Node.js and Spring Boot) without polluting new code with legacy branches.</li>
  <li>For most public REST APIs, Path prefix versioning (<code>/v1/…</code>) is the safest gateway default: natural cache partitioning, zero extra CORS preflights, and immediate visibility in logs; always double-check <code>strip_path</code> + <code>service.path</code>.</li>
  <li>If you use Header versioning, you MUST include the version header in both gateway cache keys (<code>vary_headers</code>) and the HTTP <code>Vary</code> response header — otherwise caches will poison v2 clients with v1 payloads — and whitelist the header for CORS preflight.</li>
  <li>Host versioning shines when versions must live on separate clusters or clouds, but adds DNS, wildcard/SAN TLS, and multi-origin CORS overhead.</li>
  <li>Orchestrate retirement centrally from the gateway in 5 stages: Parallel Run → <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code> headers via <code>response-transformer</code> + per-consumer telemetry → Scheduled Brownout → Hard Sunset returning <code>410 Gone</code> via <code>request-termination</code> → Decommission old containers.</li>
  <li>Prevent OWASP API9:2023 Version Downgrade attacks by tracking all routes in Git, enforcing global auth/rate-limiting parity across versions, and shutting down retired v1 containers completely.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Official Documentation</span><span class="lc-sub">Reference for Kong routes (paths, headers, hosts, strip_path) and open-source plugins including response-transformer, proxy-cache, and request-termination.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong DB-less and Declarative Configuration</span><span class="lc-sub">How to manage every active, deprecated, and sunset API version in a single Git-reviewed kong.yml file.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Reference</span><span class="lc-sub">Authoritative documentation on HTTP status 410 Gone, the Vary header, CORS preflight, and Link relations.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Detailed guidance on API9:2023 Improper Inventory Management — why forgotten old API versions become a top attack vector.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Outage Details (Oct 4, 2021)</span><span class="lc-sub">Official postmortem illustrating why configuration changes at edge/routing layers need automated validation before rollout.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.1 · Versioning và phát hành an toàn</span>
<h2>Versioning API và ngừng hỗ trợ có lịch ở API Gateway: /v1 vs. header vs. host, bẫy cache và khai tử không bất ngờ</h2>
<p class="lead">Sớm hay muộn, hợp đồng đặt phòng của LabFlow cũng phải thay đổi phá vỡ (breaking change) — chẳng hạn tách chuỗi phẳng <code>roomName</code> thành đối tượng <code>room</code> có mã và số tầng, thêm trường <code>currency</code>, hay viết lại dịch vụ đặt phòng từ Express sang Spring Boot. Nếu bạn đẩy thẳng thay đổi đó lên endpoint đang chạy, mọi ứng dụng di động cũ và script IoT của đối tác sẽ vỡ hàng loạt trong một đêm. Bài này giúp bạn vận hành <strong>nhiều phiên bản API song song ngay ở tầng API Gateway</strong> theo ba chiến lược <strong>path (đường dẫn)</strong>, <strong>header (tiêu đề)</strong> và <strong>host (tên miền phụ)</strong>, né những cái bẫy chí mạng của tầng cổng như nhiễm độc cache hay phát sinh CORS preflight, và điều phối <strong>ngừng hỗ trợ có lịch (scheduled deprecation &amp; sunset)</strong> gọn gàng bằng header <code>Deprecation</code>/<code>Sunset</code>, đo lường theo từng consumer, thử nghiệm "tắt đèn ngắn" (brownout) và mã <code>410 Gone</code> thay vì bỏ quên những Zombie API đầy lỗ hổng.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-4-1-thay-doi">API Design 4.1 (Thay đổi phá vỡ và không phá vỡ)</a>, <a href="/courses/api-design/learn?lessonSlug=api-4-2-chien-luoc">4.2 (Chiến lược đánh phiên bản và router trong app)</a>, <a href="/courses/api-design/learn?lessonSlug=api-4-3-deprecation">4.3 (Khai tử có báo trước và 410)</a>, <a href="/courses/api-design/learn?lessonSlug=api-4-4-app-di-dong">4.4 (Client di động không chịu cập nhật)</a>, cùng <a href="/courses/nginx/learn?lessonSlug=nginx-1-2-server-name">Nginx 1.2</a> / <a href="/courses/nginx/learn?lessonSlug=nginx-1-4-host-la-dau-vao">1.4 (Định tuyến theo Host)</a>: bạn đã biết thế nào là breaking change và cách tự rẽ nhánh phiên bản bên trong một ứng dụng đơn lẻ. Bài này KHÔNG giảng lại phần nền đó — toàn bộ bài đi sâu vào <strong>góc nhìn tầng API Gateway (Kong 3.9 OSS)</strong>: chia đường tới hai bản triển khai v1/v2 độc lập (thậm chí khác ngôn ngữ), các bẫy tầng cổng với <code>strip_path</code>, <code>Vary</code> của cache, CORS và chứng chỉ TLS, điều phối khai tử/brownout/410 tập trung mà không đụng mã nguồn cũ, và chặn tấn công hạ cấp phiên bản theo OWASP API9:2023.</p></div>

<h3>1. Vì sao nên chia đường phiên bản ở API Gateway thay vì nhồi if-else trong một service?</h3>
<p>Hãy quay lại hình ảnh toà nhà văn phòng nhiều công ty quen thuộc của chúng ta. Giả sử Công ty Đặt Phòng đang nâng cấp toàn bộ quy trình làm việc từ văn phòng cũ ở <strong>Tầng 3 (bản v1 — Node.js)</strong> sang văn phòng mới thiết kế lại hoàn toàn ở <strong>Tầng 8 (bản v2 — Spring Boot)</strong>. Nếu không có quầy lễ tân ở sảnh, mọi khách đều phải đi lên Tầng 3 trước, còn nhân viên Tầng 3 phải vừa giữ mẫu đơn cũ, vừa in mẫu đơn mới, vừa nhồi hàng chục câu <code>if (version === 1)</code> rối rắm trong cùng một căn phòng chật hẹp. Khi có <strong>API Gateway đóng vai quầy lễ tân</strong>, khách chỉ cần nói mình dùng phiên bản nào — qua biển chỉ đường (<code>/v1</code> hay <code>/v2</code>), qua thẻ kẹp header (<code>X-API-Version: 2</code>), hoặc qua tên cánh toà nhà (<code>v2.api…</code>) — và lễ tân chỉ thẳng khách cũ lên Tầng 3, khách mới lên Tầng 8.</p>
<p>Đưa việc phân luồng phiên bản ra tầng API Gateway mang lại bốn lợi thế vận hành mà việc rẽ nhánh bên trong một ứng dụng khó làm nổi:</p>
<ol>
  <li><strong>Triển khai độc lập và đổi được cả công nghệ phía sau:</strong> <code>bookings-v1</code> (Node.js cũ) và <code>bookings-v2</code> (Spring Boot mới) chạy trên hai container Docker hoàn toàn riêng biệt, mở rộng độc lập và phát hành theo lịch riêng. Sửa lỗi trên v2 không bao giờ vô tình làm hỏng v1.</li>
  <li><strong>Mã nguồn mới sạch bóng nợ cũ:</strong> Dự án v2 chỉ cần biết đúng đường dẫn sạch <code>/bookings</code> và schema v2, không bao giờ phải gánh những nhánh điều kiện cho các trường đã bỏ.</li>
  <li><strong>Di cư từng phần theo mẫu Strangler Fig (Cây đa bóp nghẹt):</strong> Bạn không cần viết lại cả hệ thống trong một đêm. Gateway có thể đẩy <code>/v2/bookings</code> sang service Spring Boot mới trong khi <code>/v2/rooms</code> vẫn gọi service Node.js cũ cho tới khi đội kịp viết lại phần phòng lab (bạn sẽ học kỹ thêm các mẫu di cư kiến trúc lớn ở khoá <a href="/courses/software-architecture">Software Architecture</a>).</li>
  <li><strong>Điều khiển vòng đời khai tử tập trung tại một chỗ:</strong> Bật header cảnh báo sắp ngừng hỗ trợ, thống kê chính xác khách hàng nào còn gọi v1, chạy thử nghiệm "tắt đèn ngắn" 15 phút, và cuối cùng trả về <code>410 Gone</code> — tất cả đều làm trong một tệp <code>kong.yml</code> có Git review mà không cần mở lại kho mã cũ của v1.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trạm 1</span><span class="lz-t">Request từ Client tới cửa</span><span class="lz-d">App iOS cũ gửi <code>/v1/bookings</code> (hoặc <code>X-API-Version: 1</code>); web SPA mới gửi <code>/v2/bookings</code> (hoặc <code>X-API-Version: 2</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Trạm 2</span><span class="lz-t">Cửa bảo mật dùng chung</span><span class="lz-d">Kong kiểm tra API key / JWT và giới hạn lượt gọi đồng nhất trước khi rẽ nhánh phiên bản (không để lọt cửa sau không khoá).</span></div>
  <div class="lz-step"><span class="lz-k">Trạm 3</span><span class="lz-t">Khớp Route theo phiên bản</span><span class="lz-d">Kong khớp luật Path, Header hoặc Host, cắt tiền tố nếu bật <code>strip_path</code>, và gắn plugin riêng của tuyến (cache, header khai tử).</span></div>
  <div class="lz-step"><span class="lz-k">Trạm 4</span><span class="lz-t">Service Upstream độc lập</span><span class="lz-d"><code>v1</code> tới <code>bookings-v1</code> (Node.js); <code>v2</code> tới <code>bookings-v2</code> (Spring Boot). Hai service không cần biết sự tồn tại của nhau.</span></div>
</div>

<p><strong>Nếu thay đổi chỉ là bổ sung tương thích ngược thì sao?</strong> Đừng bao giờ tăng phiên bản lớn ở gateway chỉ vì bạn mới thêm một trường tuỳ chọn như <code>wifiPassword</code>! Mỗi phiên bản lớn giữ song song ở cổng đều nhân đôi số route, bài kiểm thử, bảng theo dõi và lượng RAM container phải nuôi. Chỉ tạo phiên bản lớn ở gateway (<code>v1</code> → <code>v2</code>) cho những thay đổi thật sự phá vỡ hợp đồng: đổi tên/xoá trường, đổi kiểu dữ liệu, đổi cơ chế xác thực hoặc thiết kế lại cấu trúc tài nguyên.</p>

<h3>2. Ba chiến lược versioning ở tầng Gateway: /v1 (path) vs. header vs. host</h3>
<p>Ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1</a>, bạn đã biết mỗi Route của Kong khớp request trên bốn trục: <code>paths</code>, <code>hosts</code>, <code>methods</code> và <code>headers</code>. Chính các trục này tạo nên ba chiến lược versioning (đánh phiên bản) ở tầng cổng — và mỗi cách kéo theo những hệ quả rất khác khi kết hợp với cache CDN, trình duyệt CORS, chứng chỉ TLS và log truy cập.</p>

<h4>Chiến lược A — Theo tiền tố đường dẫn (Path Prefix Versioning: <code>/v1/bookings</code> vs. <code>/v2/bookings</code>)</h4>
<p>Đây là lựa chọn mặc định cho đa số REST API công khai và cho dự án LabFlow. Số phiên bản nằm công khai ngay trong đường dẫn URL. Trên Kong 3.9 OSS, bạn gắn route <code>paths: ["/v1/bookings"]</code> (kèm <code>strip_path: true</code>) vào service <code>bookings-v1-svc</code> (có đường dẫn gốc <code>/bookings</code>), còn <code>paths: ["/v2/bookings"]</code> vào <code>bookings-v2-svc</code>. Vì bản thân URL của v1 và v2 đã khác nhau:</p>
<ul>
  <li><strong>An toàn với cache theo mặc định:</strong> Mọi CDN (như Cloudflare), cache trình duyệt hay plugin <code>proxy-cache</code> của Kong tự động lưu <code>GET /v1/bookings</code> và <code>GET /v2/bookings</code> dưới hai khoá cache tách biệt mà không cần cấu hình thêm header gì.</li>
  <li><strong>Không phát sinh CORS preflight thừa:</strong> Request <code>GET</code> bình thường không mang header tuỳ chỉnh, nên trình duyệt không phải gửi thêm một lượt <code>OPTIONS</code> hỏi đường chỉ để báo phiên bản.</li>
  <li><strong>Rõ rành rành trong log và lệnh curl:</strong> Chỉ cần liếc một dòng access log hay ảnh chụp màn hình báo lỗi là biết ngay khách đang gọi v1 hay v2.</li>
  <li><strong>Đánh đổi:</strong> Client phải sửa URL khi nâng cấp, và người vận hành cổng phải nắm chắc công thức ghép <code>strip_path</code> + <code>service.path</code> (như <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1</a>) để đường dẫn con như <code>/v1/bookings/BK-101</code> tới backend thành <code>/bookings/BK-101</code> thay vì bị cắt nhầm thành <code>/BK-101</code>.</li>
</ul>

<h4>Chiến lược B — Theo Header (Header Versioning: <code>X-API-Version: 2</code> hoặc media type <code>Accept</code>)</h4>
<p>Với cách này, đường dẫn URL giữ nguyên sạch sẽ (<code>/bookings</code>) qua mọi phiên bản, còn client tự khai báo phiên bản mong muốn trong header — hoặc bằng header tuỳ chỉnh như <code>X-API-Version: 2</code>, hoặc theo đàm phán nội dung (content negotiation) <code>Accept: application/vnd.labflow.v2+json</code>. Trên Kong 3.9 OSS, bạn khai báo route khớp <code>paths: ["/bookings"]</code> cộng <code>headers: { X-API-Version: ["2"] }</code> trỏ sang <code>bookings-v2-svc</code>, và một route cho <code>"1"</code> (kèm một route mặc định hoặc quy tắc từ chối <code>400</code> khi client quên gửi header).</p>
<p>Hãy nhớ luật thứ tự ưu tiên route của Kong từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1</a>: route có điều kiện <code>headers</code> luôn <strong>cụ thể hơn</strong> route chỉ có <code>paths</code>, nên Kong tự động ưu tiên xét các route có header phiên bản trước route mặc định — bất kể thứ tự dòng viết trong tệp YAML! Tuy nhiên, Header versioning mang theo <strong>hai cái bẫy vận hành rất nguy hiểm</strong> ngay tại tầng gateway:</p>
<ol>
  <li><strong>Nhiễm độc cache (Cache Poisoning) nếu quên <code>Vary</code>:</strong> Vì cả v1 lẫn v2 dùng chung đúng một URL <code>/bookings</code>, một bộ cache ở gateway (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Bài 4.2</a>) hoặc CDN Cloudflare nếu chỉ tạo khoá cache theo <code>method + URL</code> sẽ cất JSON của v1 rồi trả nhầm cho client gọi v2! Bạn <em>bắt buộc</em> phải vừa đưa header phiên bản vào khoá cache (<code>vary_headers</code> của <code>proxy-cache</code>) vừa phát ra header phản hồi <code>Vary: X-API-Version</code> (hoặc <code>Vary: Accept</code>).</li>
  <li><strong>Phát sinh thêm lượt hỏi CORS Preflight trên trình duyệt:</strong> Một header tự đặt như <code>X-API-Version</code> KHÔNG nằm trong danh sách header an toàn mặc định của CORS. Mọi lời gọi chéo nguồn (cross-origin) từ web frontend sẽ bị trình duyệt chặn lại để gửi thêm một lượt <code>OPTIONS</code> preflight (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Bài 4.3</a>), và bạn bắt buộc phải liệt kê <code>X-API-Version</code> trong danh sách <code>headers</code> cho phép của plugin <code>cors</code> nếu không muốn frontend bị chặn trắng!</li>
</ol>

<h4>Chiến lược C — Theo tên miền phụ (Host / Subdomain Versioning: <code>v1.api.labflow.local</code> vs. <code>v2.api.labflow.local</code>)</h4>
<p>Ở đây phiên bản nằm ngay trên tên miền, và Kong chia đường bằng trường <code>hosts: ["v1.api.labflow.local"]</code> so với <code>hosts: ["v2.api.labflow.local"]</code>. Điểm mạnh nhất của cách này là <strong>tách biệt hẳn ở tầng hạ tầng</strong>: nếu bản v2 lớn tới mức cần chuyển sang một cụm máy chủ, vùng địa lý hay nhà cung cấp cloud hoàn toàn mới, bạn chỉ việc trỏ bản ghi DNS của <code>v2.api.labflow.local</code> sang cụm mới mà không hề động chạm tới luồng lưu lượng v1. Giống Path versioning, khoá cache giữa v1 và v2 tự động tách riêng vì khác host.</p>
<p>Cái giá phải trả là chi phí vận hành: mỗi phiên bản mới đòi hỏi thêm bản ghi DNS, chứng chỉ TLS dạng đại diện (wildcard <code>*.api.labflow.com</code>) hoặc cập nhật danh sách <strong>SAN</strong> (Subject Alternative Name — danh sách nhiều tên miền trong cùng một chứng chỉ TLS), và phải bổ sung nguồn mới vào cấu hình CORS (vì <code>https://v1.api…</code> và <code>https://v2.api…</code> là hai origin khác nhau trong mắt trình duyệt). Đồng thời hãy nhớ bài học từ <a href="/courses/nginx/learn?lessonSlug=nginx-1-4-host-la-dau-vao">Nginx 1.4</a>: header <code>Host</code> là dữ liệu do client tự gửi lên — nó chỉ để chỉ đường, tuyệt đối không phải hàng rào bảo mật.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 — DNS &amp; Chứng chỉ TLS</span><span class="lz-v"><strong>Path &amp; Header</strong> dùng chung 1 tên miền và 1 chứng chỉ TLS. <strong>Host</strong> cần thêm bản ghi DNS cho từng phiên bản cùng chứng chỉ wildcard/SAN.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 — CDN &amp; Cache ở Gateway</span><span class="lz-v"><strong>Path &amp; Host</strong> tự tách khoá cache an toàn. <strong>Header</strong> dễ gây nhiễm độc cache chéo phiên bản nếu thiếu <code>Vary</code> và <code>vary_headers</code>!</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 — CORS trên trình duyệt</span><span class="lz-v"><strong>Path</strong> không sinh preflight thừa. <strong>Header</strong> kích hoạt <code>OPTIONS</code> preflight vì header tuỳ chỉnh. <strong>Host</strong> tạo thêm origin mới phải cho phép trong CORS.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 — Khớp Route Kong &amp; Log</span><span class="lz-v"><strong>Path</strong> nhìn phát biết ngay trên mọi dòng log/URL. <strong>Header</strong> đòi hỏi ghi rõ header/route vào log và xử lý rõ khi thiếu hoặc gửi sai phiên bản.</span></div>
</div>

<h4>Bảng so sánh 3 chiến lược dưới góc nhìn tầng API Gateway</h4>
<table>
  <thead>
    <tr><th>Tiêu chí (Tầng Gateway)</th><th>Tiền tố Path (<code>/v1/…</code>)</th><th>Header (<code>X-API-Version</code> / <code>Accept</code>)</th><th>Tên miền Host (<code>v1.api.…</code>)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Khai báo Route Kong 3.9 OSS</strong></td><td><code>paths: ["/v1/bookings"]</code> + <code>strip_path: true</code></td><td><code>paths: ["/bookings"]</code> + <code>headers: { X-API-Version: ["2"] }</code></td><td><code>hosts: ["v2.api.labflow.local"]</code> + <code>paths: ["/bookings"]</code></td></tr>
    <tr><td><strong>Cache ở Gateway / CDN</strong></td><td>An toàn mặc định (URL khác nhau)</td><td><strong>Rủi ro cao</strong> — bắt buộc cấu hình <code>Vary</code> + khoá cache theo header</td><td>An toàn mặc định (Host khác nhau)</td></tr>
    <tr><td><strong>Chi phí CORS &amp; TLS/DNS</strong></td><td>Thấp nhất (1 origin, 1 chứng chỉ, không preflight thừa)</td><td>Trung bình (1 chứng chỉ, nhưng phát sinh CORS preflight)</td><td>Cao nhất (DNS + chứng chỉ wildcard/SAN + origin riêng mỗi bản)</td></tr>
    <tr><td><strong>Độ rõ trong Log &amp; Gỡ lỗi</strong></td><td>Thấy ngay ở URL, thanh trình duyệt và access log</td><td>Bị ẩn nếu access log không ghi thêm header hoặc tên route</td><td>Thấy rõ ở trường <code>Host</code> và tầng DNS/TLS</td></tr>
    <tr><td><strong>Tách cụm / hạ tầng độc lập</strong></td><td>Khó hơn (phải đi chung một cửa gateway ngoài cùng)</td><td>Khó hơn (phải đọc xong HTTP header mới rẽ được)</td><td><strong>Tốt nhất</strong> (trỏ thẳng DNS <code>v2.</code> sang cụm hoặc cloud khác)</td></tr>
    <tr><td><strong>Hợp nhất với ai</strong></td><td>REST API công khai, đồ án, startup, mặc định cho LabFlow</td><td>API nội bộ giữa các service hoặc hệ thống có SDK quản lý header</td><td>Di cư cụm hạ tầng lớn hoặc tách môi trường theo phiên bản doanh nghiệp</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — bật cache ở gateway hoặc CDN khi dùng Header versioning mà quên <code>Vary: X-API-Version</code>.</strong> Phần B của Demo 1 bên dưới chứng minh tận mắt: Client 1 gọi <code>GET /bookings</code> kèm <code>X-API-Version: 1</code> (cache <code>MISS</code>, gateway cất JSON v1 vào bộ nhớ). Một mili-giây sau, Client 2 gọi <code>GET /bookings</code> kèm <code>X-API-Version: 2</code> lại ăn trúng cache <code>HIT</code> mang <code>schema: "v1"</code>! Frontend v2 lập tức văng lỗi <code>TypeError: Cannot read properties of undefined (reading &#39;code&#39;)</code> vì chờ <code>data.room.code</code> mà lại nhận chuỗi phẳng <code>data.roomName</code>. Mỗi khi chọn phiên bản qua header, bạn BẮT BUỘC phải khai báo header đó trong cả khoá cache của Kong (<code>vary_headers</code>) lẫn header phản hồi <code>Vary</code> — hoặc đơn giản hơn, chọn Path versioning để URL tự tách khoá cache.</p></div>

<h3>3. Ngừng hỗ trợ có lịch (Scheduled Deprecation &amp; Sunset) điều phối tập trung tại Gateway</h3>
<p>Phát hành bản <code>v2</code> mới là nửa dễ. Nửa khó trong các đội làm sản phẩm thật là <strong>tắt được bản <code>v1</code> mà không làm khách hàng bất ngờ vỡ hệ thống</strong>. Hãy tưởng tượng bạn cứ để <code>bookings-v1</code> sống mãi: mỗi bản vá bảo mật phải sửa ở hai nơi, mỗi lần đổi bảng CSDL phải nơm nớp sợ gãy truy vấn của v1, và trên một con VPS 6 GB RAM như <code>cuongthai.com</code>, mỗi container cũ bị bỏ quên đều ngốn một phần RAM quý giá.</p>
<p>Thay vì phải mở lại mã nguồn cũ của năm microservice để chèn header cảnh báo hay câu <code>if (Date.now() &gt; ...)</code>, bạn điều khiển trọn vẹn <strong>lộ trình ngừng hỗ trợ 5 giai đoạn ngay từ API Gateway</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Giai đoạn 1</span><span class="lz-t">Chạy song song (Active)</span><span class="lz-d"><code>v1</code> và <code>v2</code> chạy đồng thời. Smoke-test sau mỗi lần deploy kiểm cả hai route đều trả <code>200</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 2</span><span class="lz-t">Thông báo + Header khai tử</span><span class="lz-d">Bật <code>response-transformer</code> trên route <code>v1</code> để gắn <code>Deprecation</code>, <code>Sunset</code>, <code>Link</code>; đo chính xác consumer nào còn gọi <code>v1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 3</span><span class="lz-t">Nhắc đích danh + Brownout thử</span><span class="lz-d">Gửi email tới đúng consumer còn bám <code>v1</code>. Chạy đợt "tắt đèn ngắn" 15–30 phút có báo trước (<code>request-termination</code> → <code>410</code>) để lộ script ẩn, rồi mở lại.</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 4</span><span class="lz-t">Ngừng chính thức (<code>410 Gone</code>)</span><span class="lz-d">Tới ngày hẹn, giữ nguyên route <code>v1</code> nhưng gắn <code>request-termination</code> trả <code>410 Gone</code> kèm JSON chỉ đường sang v2 (tuyệt đối không để rơi thành <code>404</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 5</span><span class="lz-t">Tắt hẳn Container v1</span><span class="lz-d">Khi lưu lượng hợp lệ trên <code>v1</code> về 0 và hết cửa sổ <code>410</code>, dừng hẳn container <code>bookings-v1</code> để giải phóng CPU/RAM.</span></div>
</div>

<h4>Vì sao từng giai đoạn lại quan trọng khi vận hành thật?</h4>
<ul>
  <li><strong>Chèn header chuẩn HTTP tập trung tại Kong:</strong> Nhờ plugin mã nguồn mở <code>response-transformer</code> gắn trên route <code>v1</code>, Kong tự động đóng dấu lên mọi phản hồi v1 các header chuẩn của IETF: <code>Deprecation: @1790812800</code> (đúng chuẩn <strong>RFC 9745</strong>: kiểu Structured Field Date dạng timestamp Unix có tiền tố <code>@</code>, tức <code>@&lt;unix-timestamp&gt;</code> — ở đây ứng với <code>2026-10-01T00:00:00Z</code>; lưu ý <code>Deprecation: true</code> chỉ là quy ước của các bản nháp draft/legacy cũ đôi khi vẫn gặp trên các API đời trước, còn chuẩn chính thức RFC 9745 dùng <code>@&lt;unix-timestamp&gt;</code>), <code>Sunset: Thu, 01 Apr 2027 00:00:00 GMT</code> (ngày giờ chính thức ngừng phục vụ theo chuẩn HTTP-date), và <code>Link: &lt;/v2/bookings&gt;; rel="successor-version", &lt;https://docs.labflow.local/migrate-v1-to-v2&gt;; rel="deprecation"</code>. Bạn không cần sửa hay build lại dù chỉ một dòng code trong <code>bookings-v1</code>!</li>
  <li><strong>Đo theo từng consumer hiệu quả hơn vạn email gửi hàng loạt:</strong> Ít ai chịu đọc email chung chung kiểu "Xin hãy nâng cấp lên v2". Vì Kong đã nhận diện từng khách gọi qua <code>key-auth</code> hoặc <code>jwt</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Bài 2.1</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a>) và gắn nhãn <code>route</code> + <code>consumer</code> vào log và metrics (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>), bạn lấy ra ngay danh sách đích danh từng đối tác/app còn gọi <code>bookings-v1</code> kèm số lượt gọi cụ thể để nhắc đúng người (minh hoạ trực tiếp ở Demo 2 Pha 2).</li>
  <li><strong>Thử nghiệm tắt đèn ngắn — Scheduled Brownout ("Scream Test"):</strong> Điều gì xảy ra nếu một cron job cũ của đối tác không ai đọc email và mã nguồn cũng chẳng bao giờ kiểm tra header <code>Deprecation</code>? Khoảng một hai tuần trước ngày khai tử thật, bạn thông báo trước một khung giờ <strong>brownout</strong> ngắn (ví dụ 15 phút sáng thứ Ba lúc 10:00) và tạm gắn plugin <code>request-termination</code> trên Kong trả về <code>410 Gone</code> kèm thông báo rõ đây là lượt kiểm tra brownout. Đội nào quên nâng cấp script ẩn sẽ lập tức thấy hệ thống của họ báo lỗi — và vì 15 phút sau bạn mở lại v1 ngay, họ vẫn còn đủ thời gian vá gọn trước ngày tắt vĩnh viễn!</li>
  <li><strong>Ứng xử với app di động không cập nhật ngay được:</strong> Như bạn đã đọc ở <a href="/courses/api-design/learn?lessonSlug=api-4-4-app-di-dong">API Design 4.4</a>, sinh viên cài app cũ trên điện thoại không phải lúc nào cũng bấm Cập nhật ngay. Ở tầng gateway, bạn kết hợp lộ trình <code>Sunset</code> đủ dài với hạn mức riêng nhẹ hơn cho v1 (hoặc một cầu nối <code>request-transformer</code> nhỏ có ngày hết hạn như <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">Bài 4.1</a> — luôn giới hạn thời gian để cổng không biến thành nơi chứa logic nghiệp vụ vĩnh viễn).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — xoá thẳng route <code>/v1</code> vào ngày khai tử khiến khách nhận lỗi <code>404 Not Found</code> mơ hồ (và tính nhầm <code>strip_path</code> trên <code>/v1/bookings</code>).</strong> Thứ nhất, nếu bạn chỉ xoá khối <code>bookings-v1</code> khỏi <code>kong.yml</code>, Kong sẽ trả về một câu <code>404 {"message":"no Route matched with those values"}</code> cụt lủn. Lập trình viên bên đối tác mất cả buổi nghi mình gõ sai đường dẫn hoặc server bạn bị lỗi deploy! Hãy luôn giữ lại route <code>v1</code> trong thời gian chuyển tiếp và gắn plugin mã nguồn mở <code>request-termination</code> trả <strong><code>410 Gone</code></strong> kèm thân JSON trỏ thẳng tới <code>/v2/bookings</code> và tài liệu hướng dẫn di cư. Thứ hai, khi cấu hình Path route trên Kong 3.9, nhớ lại quy tắc ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1</a>: với <code>paths: ["/v1/bookings"]</code> và <code>strip_path: true</code>, Kong cắt sạch cả cụm <code>/v1/bookings</code> — nên <code>service.url</code> BẮT BUỘC phải có sẵn <code>/bookings</code> (vd <code>http://host.docker.internal:21421/bookings</code>), nếu không upstream sẽ nhận <code>/</code> thay vì <code>/bookings</code> và trả <code>404</code>!</p></div>

<div class="note-ct"><strong>Bài học từ sự cố thật của <code>cuongthai.com</code>:</strong> Hai sự cố vận hành thật trên <code>cuongthai.com</code> gắn trực tiếp với kỷ luật versioning ở cửa vào. Thứ nhất, ngày <strong>02/07/2026</strong>, production từng chạy nhầm một bản build cũ dựng dở không gắn route <code>/api/v1/gifs</code> dẫn tới trả <code>404</code> — hệ quả là hệ thống bổ sung chốt kiểm sau deploy (smoke-test) gọi các route GET cốt lõi để chặn ngay deploy lỗi <code>404</code>. Khi chạy song song <code>/v1</code> và <code>/v2</code>, bộ smoke-test phải kiểm <em>cả hai</em> phiên bản đang hoạt động (và khi v1 đã tắt thì xác nhận nó trả <code>410</code> chứ không phải <code>500</code>!). Thứ hai, ngày <strong>19–20/08/2026</strong> khi phát hành app desktop, nhiều phiên làm việc cùng bấm phát hành tạo ra 11 lần tăng số phiên bản trong 4,5 giờ, có bản tăng số mà không bao giờ được công bố và có bản bị dựng hai lượt chồng lên nhau. Bài học chuyển sang API Gateway giống hệt: bảng phiên bản và lịch khai tử chỉ được có <strong>một nguồn sự thật duy nhất</strong> (tệp <code>kong.yml</code> trong Git) với quy trình đẩy tuần tự, không sửa tay chồng chéo. Và vì <code>cuongthai.com</code> chạy trên một <strong>VPS 6 GB RAM</strong>, hoàn thành tới Giai đoạn 5 (tắt hẳn container v1 cũ) trực tiếp cứu máy chủ khỏi tốn RAM vô ích.</div>

<h3>4. Chạy thử từng bước: 3 demo gateway chạy thật bằng Node.js + cấu hình Kong 3.9 OSS</h3>
<p>Như xuyên suốt khoá học, ta tách bạch hai lớp rõ ràng: trước hết là <strong>ba chương trình Node.js chạy thật</strong> trên <code>127.0.0.1</code> (dải cổng <code>21420–21428</code>, không cần cài thêm gói npm) với toàn bộ khối output bên dưới được chép nguyên văn từ một lần chạy thật trên máy soạn (macOS arm64, <strong>Node v26.8.1</strong> — máy bạn sẽ cho hành vi tương tự); tiếp theo là cấu hình <strong>Kong 3.9 OSS</strong> dạng khai báo (<code>kong.yml</code> DB-less) và lệnh <code>curl</code> đầy đủ để bạn tự chạy bằng Docker trên máy mình (đoạn Kong này chưa chạy trên máy soạn vì không cài Docker/Kong — không bịa khối kết quả).</p>

<h4>Demo 1 — Định tuyến đủ 3 chiến lược Path / Header / Host + chứng minh bẫy Cache Poisoning khi thiếu <code>Vary</code></h4>
<p>Tệp <code>chay/api-gateway-6-1-versioning/01-routing-3-chien-luoc-va-bay-cache.mjs</code> bật hai backend độc lập — <code>bookings-v1</code> (mô phỏng Node.js trả schema phẳng ở cổng <code>:21421</code>) và <code>bookings-v2</code> (mô phỏng Spring Boot trả đối tượng lồng <code>room</code> + <code>currency</code> ở cổng <code>:21422</code>) — đứng sau một gateway mini trên cổng <code>:21420</code> hỗ trợ cả 3 chiến lược và lớp cache bật/tắt được:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-6-1-versioning/01-routing-3-chien-luoc-va-bay-cache.mjs</span>
<span class="tok-comment">// So sánh khoá cache lỗi (quên Vary) với khoá cache an toàn (gắn X-API-Version)</span>
let cacheKey = null;
if (cacheMode === &#39;BUGGY_NO_VARY&#39;) {
  cacheKey = &#96;&#36;{req.method}:&#36;{url}&#96;; <span class="tok-comment">// BẪY: quên đưa X-API-Version vào khoá cache!</span>
} else if (cacheMode === &#39;SAFE_WITH_VARY&#39;) {
  cacheKey = &#96;&#36;{req.method}:&#36;{url}:v=&#36;{apiVerHeader || &#39;default&#39;}&#96;;
}
<span class="tok-comment">// Khi bật SAFE_WITH_VARY trên chiến lược HEADER, gateway đồng thời phát header Vary:</span>
if (cacheMode === &#39;SAFE_WITH_VARY&#39; &amp;&amp; strategy === &#39;HEADER&#39;) {
  resHeaders[&#39;vary&#39;] = &#39;X-API-Version&#39;;
}</code></pre>

<p>Chạy <code>node chay/api-gateway-6-1-versioning/01-routing-3-chien-luoc-va-bay-cache.mjs</code> — output chạy thật:</p>
<div class="out">=== PART A: 3 VERSIONING STRATEGIES AT THE GATEWAY ===
[PATH]   GET /v1/bookings -&gt; 200 route=bookings-path-v1 upstreamPath=/bookings schema=v1 room=IoT Lab A301
[PATH]   GET /v2/bookings -&gt; 200 route=bookings-path-v2 upstreamPath=/bookings schema=v2 room=A301 (VND)
[HEADER] GET /bookings (X-API-Version: 1)  -&gt; 200 route=bookings-header-v1 schema=v1
[HEADER] GET /bookings (X-API-Version: 2)  -&gt; 200 route=bookings-header-v2 schema=v2
[HEADER] GET /bookings (no header default) -&gt; 200 route=bookings-header-default-v1 schema=v1
[HEADER] GET /bookings (X-API-Version: 99) -&gt; 400 error=unsupported_api_version
[HOST]   GET /bookings (Host: v1.api.labflow.local) -&gt; 200 route=bookings-host-v1 schema=v1
[HOST]   GET /bookings (Host: v2.api.labflow.local) -&gt; 200 route=bookings-host-v2 schema=v2

=== PART B: CACHE POISONING TRAP WITH HEADER VERSIONING (MISSING VARY) ===
[BUGGY CACHE] Req 1 (X-API-Version: 1) -&gt; cache=MISS vary=NONE got_schema=v1
[BUGGY CACHE] Req 2 (X-API-Version: 2) -&gt; cache=HIT vary=NONE got_schema=v1  &lt;-- POISONED! v2 client got v1 JSON!

=== PART C: FIXED CACHE WITH VARY: X-API-VERSION ===
[SAFE CACHE]  Req 1 (X-API-Version: 1) -&gt; cache=MISS vary=X-API-Version got_schema=v1
[SAFE CACHE]  Req 2 (X-API-Version: 2) -&gt; cache=MISS vary=X-API-Version got_schema=v2
[SAFE CACHE]  Req 3 (X-API-Version: 2) -&gt; cache=HIT vary=X-API-Version got_schema=v2</div>

<p>Đọc kỹ Phần A và Phần B: ở Phần A, khi client gửi giá trị phiên bản không tồn tại (<code>X-API-Version: 99</code>), gateway báo lỗi rõ <code>400 unsupported_api_version</code> thay vì im lặng đẩy nhầm sang v1. Ở Phần B, chỉ vì quên <code>Vary: X-API-Version</code>, lượt gọi #2 xin bản v2 đã bị nhiễm độc cache nhận về <code>schema=v1</code>; sang Phần C, tách khoá cache kèm header <code>Vary: X-API-Version</code> giúp v2 nhận đúng bản v2 và lượt gọi #3 vẫn ăn cache <code>HIT</code> mượt mà.</p>

<h4>Demo 2 — 4 pha Ngừng hỗ trợ có lịch, đo lường Consumer, Brownout và <code>410 Gone</code></h4>
<p>Tệp <code>chay/api-gateway-6-1-versioning/02-ngung-ho-tro-co-lich-va-brownout.mjs</code> đưa tuyến <code>/v1/bookings</code> đi qua đủ 4 trạng thái <code>ACTIVE</code> → <code>DEPRECATED</code> → <code>BROWNOUT</code> → <code>SUNSET</code> hoàn toàn tại cổng (<code>:21423</code>), trong khi mã của <code>bookings-v1</code> (<code>:21424</code>) đứng yên không sửa một dòng nào:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-6-1-versioning/02-ngung-ho-tro-co-lich-va-brownout.mjs</span>
if (v1Stage === &#39;SUNSET&#39;) {
  res.writeHead(410, {
    &#39;content-type&#39;: &#39;application/json; charset=utf-8&#39;,
    &#39;sunset&#39;: SUNSET_DATE,
    &#39;link&#39;: DOCS_LINK,
  });
  res.end(JSON.stringify({
    error: &#39;api_version_retired&#39;,
    message: &#39;API v1 was retired on 2027-04-01. Use /v2/bookings.&#39;,
    migrationGuide: &#39;https://docs.labflow.local/migrate-v1-to-v2&#39;,
  }));
  return;
}</code></pre>

<p>Chạy <code>node chay/api-gateway-6-1-versioning/02-ngung-ho-tro-co-lich-va-brownout.mjs</code> — output chạy thật:</p>
<div class="out">=== PHASE 1: ACTIVE (v1 &amp; v2 running in parallel, no deprecation headers) ===
GET /v1/bookings -&gt; HTTP 200 Deprecation=null Sunset=null body.version=v1

=== PHASE 2: DEPRECATED (gateway injects headers + tracks laggard consumers) ===
GET /v1/bookings -&gt; HTTP 200
  Deprecation: @1790812800
  Sunset:      Thu, 01 Apr 2027 00:00:00 GMT
  Link:        &lt;/v2/bookings&gt;; rel="successor-version", &lt;https://docs.labflow.local/migrate-v1-to-v2&gt;; rel="deprecation"
Gateway Consumer Telemetry (who is still calling v1?):
  [ACTION: EMAIL REMINDER] consumer=mobile-ios-v1.4 v1_calls=4
  [ACTION: EMAIL REMINDER] consumer=partner-iot-gateway v1_calls=2
  [MIGRATED OK]            consumer=web-spa-latest v2_calls=3

=== PHASE 3: SCHEDULED BROWNOUT (15-min scream test via request-termination) ===
GET /v1/bookings -&gt; HTTP 410 brownout=scheduled-15m-test error=api_v1_brownout successor=/v2/bookings

=== PHASE 4: HARD SUNSET (v1 permanently returns 410 Gone, v2 unaffected) ===
GET /v1/bookings -&gt; HTTP 410 error=api_version_retired guide=https://docs.labflow.local/migrate-v1-to-v2
GET /v2/bookings -&gt; HTTP 200 version=v2 room=B204</div>

<p>Hãy để ý Pha 2: sổ theo dõi ở gateway chỉ mặt đặt tên chính xác hai khách chậm nâng cấp (<code>mobile-ios-v1.4</code> gọi 4 lượt và <code>partner-iot-gateway</code> gọi 2 lượt) trong khi xác nhận <code>web-spa-latest</code> đã chuyển 100% sang v2. Sang Pha 4, v1 trả <code>HTTP 410</code> kèm link hướng dẫn di cư rõ ràng còn v2 vẫn trả <code>HTTP 200</code> êm ru.</p>

<h4>Demo 3 — Tái hiện và chặn đòn tấn công hạ cấp phiên bản qua Zombie <code>/v1</code> (OWASP API9:2023)</h4>
<p>Tệp <code>chay/api-gateway-6-1-versioning/03-tan-cong-ha-cap-zombie-v1.mjs</code> chạy trên <code>127.0.0.1:21426</code> mô phỏng kẻ xấu gặp <code>/v2/bookings</code> khoá chặt (đòi API key + giới hạn 2 request) bèn lùi sang gọi <code>/v1/bookings</code> bị quên gắn bảo vệ — rồi so sánh trực tiếp với gateway đã gia cố đồng nhất:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-6-1-versioning/03-tan-cong-ha-cap-zombie-v1.mjs</span>
if (mode === &#39;HARDENED_PARITY&#39;) {
  <span class="tok-comment">// Áp dụng đồng nhất xác thực + rate limit cho v1 như v2, và gỡ trường nội bộ rò rỉ</span>
  const guard = checkAuthAndLimit(req, &#96;global:&#36;{req.headers[&#39;x-api-key&#39;] || &#39;anon&#39;}&#96;);
  if (!guard.ok) {
    res.writeHead(guard.status, { &#39;content-type&#39;: &#39;application/json; charset=utf-8&#39; });
    res.end(JSON.stringify(guard.body));
    return;
  }
  const up = await fetch(&#96;http://127.0.0.1:&#36;{PORT_V1}/bookings&#96;);
  const data = await up.json();
  delete data.internal_cost_vnd; <span class="tok-comment">// Tương đương response-transformer.remove.json của Kong</span>
}</code></pre>

<p>Chạy <code>node chay/api-gateway-6-1-versioning/03-tan-cong-ha-cap-zombie-v1.mjs</code> — output chạy thật:</p>
<div class="out">=== SCENARIO 1: VULNERABLE GATEWAY (ZOMBIE /v1 MISSING AUTH &amp; RATE LIMIT) ===
Attacker -&gt; GET /v2/bookings (no key)  =&gt; HTTP 401 (unauthorized)
Attacker -&gt; GET /v1/bookings (no key)  =&gt; HTTP 200 leaked_internal_cost=4800000  &lt;-- BYPASSED AUTH!
Attacker -&gt; 4 rapid bursts on /v1      =&gt; [200, 200, 200, 200]  &lt;-- NO RATE LIMIT!

=== SCENARIO 2: HARDENED PARITY (SHARED AUTH + RATE LIMIT + STRIP LEAKED FIELD) ===
Attacker -&gt; GET /v1/bookings (no key)  =&gt; HTTP 401 (unauthorized)
Client   -&gt; GET /v1/bookings #1 (key)  =&gt; HTTP 200 has_internal_cost=false
Client   -&gt; GET /v1/bookings #2 (key)  =&gt; HTTP 200
Client   -&gt; GET /v1/bookings #3 (key)  =&gt; HTTP 429 (rate_limit_exceeded)

=== SCENARIO 3: HARDENED SUNSET (RETIRED /v1 RETURNS 410 GONE) ===
Any call -&gt; GET /v1/bookings           =&gt; HTTP 410 (api_version_retired, successor=/v2/bookings)</div>

<h4>Cách làm tương đương bằng Kong 3.9 OSS (tệp khai báo <code>kong.yml</code> DB-less + lệnh <code>curl</code>)</h4>
<p><em>(Đoạn này chưa chạy trên máy soạn vì không cài Docker và Kong; hành vi định tuyến, gắn header khai tử, cache theo <code>Vary</code> và trả <code>410 Gone</code> tương đương đã chạy thật ở Demo 1–3 phía trên. Toàn bộ plugin sử dụng dưới đây — <code>key-auth</code>, <code>rate-limiting</code>, <code>response-transformer</code>, <code>proxy-cache</code> và <code>request-termination</code> — đều thuộc bản mã nguồn mở <code>kong:3.9</code>.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS (DB-less, _format_version: "3.0")</span>
<span class="tok-comment"># Minh hoạ đủ Path + Header + Host versioning, header Deprecation/Sunset và Sunset 410</span>
_format_version: "3.0"

consumers:
  - username: mobile-ios-v1.4
    keyauth_credentials:
      - key: key-mobile-ios-old
  - username: web-spa-latest
    keyauth_credentials:
      - key: key-web-spa

<span class="tok-comment"># Chính sách bảo mật toàn cục: CẢ v1 và v2 đều tự động bắt buộc key-auth và rate-limiting</span>
plugins:
  - name: key-auth
    config:
      key_names: ["x-api-key"]
  - name: rate-limiting
    config:
      minute: 60
      policy: local

services:
  - name: bookings-v1-svc
    <span class="tok-comment"># Lưu ý đuôi /bookings: khi route cắt /v1/bookings (strip_path: true), upstream nhận /bookings</span>
    url: http://host.docker.internal:21421/bookings
    routes:
      - name: bookings-path-v1
        paths: ["/v1/bookings"]
        strip_path: true
        plugins:
          <span class="tok-comment"># Giai đoạn 2 (Deprecated): gắn header khai tử chuẩn + gỡ trường nội bộ rò rỉ</span>
          - name: response-transformer
            config:
              add:
                headers:
                  <span class="tok-comment"># Chuẩn RFC 9745 dạng Structured Field Date (@&lt;unix-timestamp&gt; = 2026-10-01T00:00:00Z)</span>
                  - "Deprecation:@1790812800"
                  - "Sunset:Thu, 01 Apr 2027 00:00:00 GMT"
                  - &#39;Link:&lt;/v2/bookings&gt;; rel="successor-version"&#39;
              remove:
                json:
                  - "internal_cost_vnd"
          <span class="tok-comment"># Giai đoạn 3/4 (Brownout hoặc Hard Sunset): mở chú thích request-termination để trả 410 Gone</span>
          <span class="tok-comment"># - name: request-termination</span>
          <span class="tok-comment">#   config:</span>
          <span class="tok-comment">#     status_code: 410</span>
          <span class="tok-comment">#     content_type: "application/json; charset=utf-8"</span>
          <span class="tok-comment">#     body: &#39;{"error":"api_version_retired","successor":"/v2/bookings"}&#39;</span>

      - name: bookings-host-v1
        hosts: ["v1.api.labflow.local"]
        paths: ["/bookings"]
        strip_path: true

      <span class="tok-comment"># Tuyến mặc định cho chiến lược Header (Kong xét SAU tuyến khớp header cụ thể bên dưới)</span>
      - name: bookings-header-default-v1
        paths: ["/bookings"]
        strip_path: true
        plugins:
          - name: response-transformer
            config:
              add:
                headers:
                  - "Vary:X-API-Version"
          - name: proxy-cache
            config:
              strategy: memory
              cache_ttl: 30
              vary_headers: ["X-API-Version"]
              <span class="tok-comment"># So khớp nguyên chuỗi: mặc định thiếu "; charset=utf-8" nên sẽ Bypass với Express/Demo 1</span>
              content_type: ["application/json", "application/json; charset=utf-8"]

  - name: bookings-v2-svc
    url: http://host.docker.internal:21422/bookings
    routes:
      - name: bookings-path-v2
        paths: ["/v2/bookings"]
        strip_path: true

      - name: bookings-host-v2
        hosts: ["v2.api.labflow.local"]
        paths: ["/bookings"]
        strip_path: true

      <span class="tok-comment"># Cụ thể hơn (có headers) =&gt; Kong tự động xét TRƯỚC bookings-header-default-v1</span>
      - name: bookings-header-v2
        paths: ["/bookings"]
        headers:
          X-API-Version: ["2"]
        strip_path: true
        plugins:
          - name: response-transformer
            config:
              add:
                headers:
                  - "Vary:X-API-Version"
          - name: proxy-cache
            config:
              strategy: memory
              cache_ttl: 30
              vary_headers: ["X-API-Version"]
              <span class="tok-comment"># So khớp nguyên chuỗi: mặc định thiếu "; charset=utf-8" nên sẽ Bypass với Express/Demo 1</span>
              content_type: ["application/json", "application/json; charset=utf-8"]</code></pre>

<p>Trên máy bạn khi đã bật container Docker Kong lắng nghe cổng <code>8000</code> (luôn gán khoá mẫu vào biến shell trước khi gọi <code>curl</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Đặt khoá mẫu vào biến shell trước (không viết thẳng khoá vào dòng lệnh curl)</span>
KEY_MOBILE=key-mobile-ios-old
KEY_WEB=key-web-spa

<span class="tok-comment"># 1. Path versioning: kiểm tra header Deprecation, Sunset và Link trên /v1/bookings</span>
curl -i -H "x-api-key: $KEY_MOBILE" http://127.0.0.1:8000/v1/bookings

<span class="tok-comment"># 2. Path versioning: xác nhận /v2/bookings trả schema v2 sạch, không có header Deprecation</span>
curl -i -H "x-api-key: $KEY_WEB" http://127.0.0.1:8000/v2/bookings

<span class="tok-comment"># 3. Header versioning: kiểm tra Vary: X-API-Version và tách cache độc lập giữa v1 và v2</span>
curl -i -H "x-api-key: $KEY_WEB" -H "X-API-Version: 2" http://127.0.0.1:8000/bookings

<span class="tok-comment"># 4. Host versioning: thử gửi header Host mà không cần sửa tệp /etc/hosts</span>
curl -i -H "x-api-key: $KEY_WEB" -H "Host: v2.api.labflow.local" http://127.0.0.1:8000/bookings</code></pre>

<p><em>Khi tự chạy các lệnh này với container <code>kong:3.9</code> thật trên máy, lệnh 1 sẽ trả về <code>HTTP/1.1 200 OK</code> mang đủ ba header <code>Deprecation: @1790812800</code> (theo chuẩn RFC 9745), <code>Sunset: Thu, 01 Apr 2027 00:00:00 GMT</code> và <code>Link: &lt;/v2/bookings&gt;; rel="successor-version"</code> (và sau khi mở chú thích plugin <code>request-termination</code> rồi nạp lại <code>kong.yml</code>, nó sẽ đổi sang <code>HTTP/1.1 410 Gone</code> cùng thân JSON hướng dẫn di cư). Lệnh 2 trả về <code>200 OK</code> từ <code>bookings-v2</code> sạch bóng header khai tử. Lệnh 3 trả về <code>200 OK</code> kèm <code>Vary: X-API-Version</code> và <code>X-Cache-Status: Miss</code> ở lần gọi đầu, <code>Hit</code> ở lần gọi hai mà không bao giờ dính dữ liệu của v1 — lưu ý vì sao cần khai báo rõ <code>content_type: ["application/json", "application/json; charset=utf-8"]</code> trong <code>kong.yml</code>: mặc định <code>proxy-cache</code> của Kong 3.9 chỉ dùng <code>["text/plain", "application/json"]</code> và so khớp <strong>chính xác nguyên chuỗi</strong> với header <code>Content-Type</code> từ backend, nên nếu bỏ trống thì các backend trả <code>Content-Type: application/json; charset=utf-8</code> (như <code>:21421</code>/<code>:21422</code> ở Demo 1 hay Express <code>res.json()</code>) sẽ nhận <code>X-Cache-Status: Bypass</code> thay vì <code>Miss</code> rồi <code>Hit</code>. Lệnh 4 khớp <code>bookings-host-v2</code> và trả về đúng dữ liệu v2.</em></p>

<h3>5. Góc kẻ xấu, sự cố thật và bảo vệ các phiên bản API ở cổng</h3>
<p>Phiên bản API cũ là một trong những cửa vào ưa thích nhất của kẻ tấn công ngoài đời thật — phổ biến tới mức OWASP dành hẳn một hạng mục riêng trong bộ <strong>OWASP API Security Top 10 (2023): API9:2023 — Improper Inventory Management (Quản lý danh mục API lỏng lẻo)</strong>:</p>

<div class="callout danger">
  <p><strong>Kẻ tấn công thực hiện đòn hạ cấp phiên bản (Version Downgrade / Zombie API) từng bước như thế nào?</strong></p>
  <ol>
    <li>Kẻ tấn công dò thử endpoint mới <code>GET /v2/bookings</code> và đụng tường bảo vệ dày đặc: thiếu JWT bị trả <code>401</code>, gọi nhanh bị chặn <code>429</code>, dữ liệu nhạy cảm đã được lọc sạch.</li>
    <li>Thay vì húc thẳng vào <code>/v2</code>, chúng thử đổi tiền tố và header sang các bản cũ dễ đoán: <code>/v1/bookings</code>, <code>/v0/bookings</code>, <code>/beta/bookings</code>, <code>v1.api…</code> hoặc <code>X-API-Version: 1</code>.</li>
    <li>Nếu đội phát triển quên gỡ <code>/v1</code> — hoặc chỉ gắn plugin bảo mật mới lên <code>bookings-v2-svc</code> chứ không áp toàn cục — kẻ tấn công luồn thẳng qua tuyến v1 cũ (đúng như Demo 3 Kịch bản 1 đã chứng minh: qua mặt xác thực ăn <code>200 OK</code>, bắn liên thanh không bị <code>429</code> và moi luôn trường nội bộ <code>internal_cost_vnd</code>!).</li>
  </ol>
</div>

<p><strong>Bài học từ sự cố cấu hình lớn ngoài đời thật:</strong> Nhớ lại sự cố <strong>Meta/Facebook ngày 04/10/2021</strong> (bài phân tích kỹ thuật chính thức trên <code>engineering.fb.com</code>): một lệnh bảo trì mạng làm đứt kết nối mạng xương sống vì công cụ kiểm tự động có lỗi nên không chặn, kéo theo DNS tự rút quảng bá BGP trên toàn hệ thống. Bài học phạm vi cháy lan y hệt áp cho việc chỉnh cấu hình versioning trên API Gateway: chỉ cần gắn nhầm plugin <code>request-termination</code> (<code>410 Gone</code>) lên <code>bookings-path-v2</code> thay vì <code>bookings-path-v1</code>, hoặc gõ nhầm đường dẫn regex, toàn bộ người dùng bản v2 lập tức bị cắt kết nối! Vì thế mọi thay đổi versioning và khai tử trong <code>kong.yml</code> bắt buộc phải đi qua Pull Request, kiểm tự động trên CI và smoke-test trên staging trước khi chạm vào production.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 3 — chỉ gắn plugin xác thực và rate-limiting lên route <code>v2</code> mới mà bỏ lỏng <code>v1</code>, hoặc đã trả <code>410</code> ở gateway nhưng vẫn mở cổng container <code>bookings-v1</code>.</strong> Demo 3 đã cho thấy đòn hạ cấp phiên bản đi vòng qua mọi lớp bảo vệ của v2 dễ dàng tới mức nào chỉ nhờ một route v1 bị quên. Và hãy nhớ thêm <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a>: ngay cả khi Kong đã trả <code>410 Gone</code> trên <code>/v1</code>, nếu container <code>bookings-v1</code> cũ vẫn chạy trên một cổng mở không được tường lửa chặn, kẻ trong mạng hoặc lỗi cấu hình vẫn gọi thẳng được vào service bỏ qua cổng! Luôn áp dụng plugin bảo mật đồng nhất ở mức toàn cục (hoặc kiểm bắt buộc trên CI), và luôn hoàn tất Giai đoạn 5 bằng cách tắt hẳn container cũ.</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Một danh mục duy nhất trong Git (GitOps)</div><div class="lz-nsub">Mọi phiên bản đang sống, sắp ngừng hay đã khai tử đều nằm gọn trong một tệp <code>kong.yml</code> có review — tuyệt đối không tạo route tay lơ lửng trên server.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đồng nhất bảo mật giữa mọi phiên bản</div><div class="lz-nsub">Bật sẵn <code>key-auth</code>/<code>jwt</code> và <code>rate-limiting</code> ở mức toàn cục (hoặc chạy kiểm tự động trên CI) để bản <code>v1</code> không bao giờ yếu hơn <code>v2</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Smoke-test cả tuyến sống lẫn tuyến đã tắt</div><div class="lz-nsub">Sau khi nạp cấu hình trên staging/production, kiểm tự động <code>/v2</code> trả <code>200</code>, <code>/v1</code> đang khai tử có đủ <code>Deprecation</code>+<code>Sunset</code>, và <code>/v1</code> đã ngừng trả đúng <code>410</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bật 410 Gone rồi tắt hẳn container cũ</div><div class="lz-nsub">Chặn bằng <code>request-termination</code> đúng ngày hẹn, theo dõi tới khi lưu lượng về 0, rồi dừng và gỡ bỏ hoàn toàn container <code>v1</code>.</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Chốt chính sách vòng đời phiên bản ngay trước khi ra mắt v1:</strong> Các đội làm API chuyên nghiệp công bố rõ thời gian báo trước (ví dụ tối thiểu 6–12 tháng cho API công khai, hoặc chỉ duy trì song song tối đa 2 phiên bản lớn) để đối tác tin tưởng và bản thân kỹ sư có cơ sở dọn sạch mã cũ đúng hạn.</li>
  <li><strong>Mọi thay đổi route phiên bản và lịch khai tử nằm trong Git có người review:</strong> Bật header <code>Deprecation</code>/<code>Sunset</code>, bật lịch brownout 15 phút hay chuyển <code>request-termination</code> sang <code>410 Gone</code> đều là một commit trên <code>kong.yml</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>), thử trước trên staging — tuyệt đối không bấm sửa tay vào Admin API lúc nửa đêm (và Admin API luôn khoá kín khỏi Internet).</li>
  <li><strong>Bảng theo dõi riêng theo từng consumer trên tuyến sắp ngừng:</strong> Đội dựng sẵn một biểu đồ Grafana <em>"Số request vào các route đã deprecated theo consumer"</em> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>). Trước ngày khai tử 30 ngày, ai vẫn còn lưu lượng trên v1 sẽ được đội phụ trách liên hệ trực tiếp kèm số liệu gọi thật và hướng dẫn nâng cấp.</li>
  <li><strong>Kết hợp versioning với phát hành canary có tiêu chí quay lui:</strong> Khi đưa <code>v2</code> ra chạy thật (hoặc thay service phía sau v1), đội không chuyển 100% một phát mà dịch lưu lượng dần bằng canary kèm điều kiện quay lui viết sẵn (bạn sẽ học chi tiết ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>).</li>
  <li><strong>Không biến gateway thành bộ dịch schema vĩnh viễn:</strong> Dùng <code>response-transformer</code> để gỡ một trường rò rỉ hay gắn header <code>Deprecation</code> là đúng việc của cổng; ngược lại, cố dịch qua lại payload JSON lồng sâu giữa v1 và v2 mãi mãi trong Kong sẽ tạo ra một "Smart Gateway" mong manh (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">Bài 4.1</a>). Hãy chạy song song hai service và đặt ngày khai tử rõ ràng.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Hãy so sánh versioning theo Path (<code>/v1</code>), Header (<code>X-API-Version</code>) và Host (<code>v1.api…</code>) dưới góc nhìn tầng API Gateway. Nếu làm một REST API công khai mới, em chọn cách nào?"</strong>
    <p><em>Câu trả lời mẫu:</em> Em chọn Path prefix (<code>/v1/…</code>) làm mặc định cho REST API công khai vì mọi bộ cache ở gateway và CDN tự động tách riêng khoá cache giữa v1 và v2, trình duyệt không bị phát sinh thêm lượt hỏi CORS preflight, và nhìn vào access log hay lệnh curl biết ngay phiên bản nào đang lỗi. Header versioning giữ URL sạch nhưng rất dễ dính bẫy nhiễm độc cache nếu quên cấu hình <code>Vary</code> và phải mở CORS cho header tuỳ chỉnh. Host versioning tốn thêm công quản lý DNS, chứng chỉ TLS wildcard/SAN và nhiều origin CORS, nên chỉ thực sự lợi khi cần tách phiên bản sang cụm hạ tầng hoàn toàn độc lập.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Điều gì xảy ra nếu em bật plugin <code>proxy-cache</code> của Kong trên một route dùng Header versioning mà quên đặt <code>vary_headers</code>?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Chỉ tranh luận lý thuyết "header đúng chuẩn REST hơn" mà quên mất tác động thực tế lên cache CDN, CORS preflight và khả năng gỡ lỗi trên log gateway.</p>
  </li>
  <li><strong>[1–2 năm] "Đội đã phát hành <code>/v2/bookings</code> được 6 tháng và muốn tắt <code>/v1/bookings</code> vào tháng sau. Bạn dùng API Gateway điều phối việc khai tử thế nào để không làm vỡ khách hàng?"</strong>
    <p><em>Câu trả lời mẫu:</em> Không bao giờ xoá thẳng route v1 sau một đêm. Bước một, gắn plugin <code>response-transformer</code> trên route v1 ở Kong để chèn <code>Deprecation</code>, <code>Sunset</code> và <code>Link</code> (<code>rel="successor-version"</code>) mà không cần sửa code cũ. Bước hai, lọc log và metrics gateway theo <code>(route="v1", consumer)</code> để tìm đích danh ai còn gọi v1 và gửi email nhắc kèm số liệu thật. Bước ba, tổ chức một khung giờ brownout ngắn 15 phút có báo trước bằng <code>request-termination</code> (<code>410 Gone</code>) để làm lộ các script ẩn rồi mở lại cho họ kịp sửa. Cuối cùng, đúng ngày khai tử mới bật cố định <code>410 Gone</code> kèm link tài liệu di cư thay vì để rơi sang <code>404</code>, và chỉ tắt container v1 khi lưu lượng hợp lệ về 0.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao nên giữ lại route v1 với <code>request-termination</code> trả <code>410 Gone</code> thay vì xoá route để Kong trả <code>404 Not Found</code>?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Trả lời ngắn gọn "gửi thông báo lên Slack rồi tắt container v1" — bỏ qua đo lường theo consumer, brownout và mã <code>410</code>.</p>
  </li>
  <li><strong>[2–3 năm] "Đội bảo mật báo lỗi OWASP API9:2023 (Improper Inventory Management) sau khi pentester vượt qua được xác thực và rate limit mới trên <code>/v2</code>. Chuyện gì đã xảy ra và bạn vá ở tầng Gateway ra sao?"</strong>
    <p><em>Câu trả lời mẫu:</em> Đó là tấn công hạ cấp phiên bản qua Zombie API: đội đã gắn JWT, rate limit và lọc trường dữ liệu lên <code>/v2</code> nhưng bỏ quên một route <code>/v1</code> hoặc <code>/beta</code> cũ thiếu plugin bảo vệ. Kẻ tấn công chỉ việc đổi <code>/v2</code> thành <code>/v1</code> là luồn qua toàn bộ tường rào. Cách vá triệt để: gom toàn bộ danh mục route vào một tệp khai báo <code>kong.yml</code> duy nhất trong Git, áp dụng plugin xác thực và rate limit ở mức toàn cục (kèm bước kiểm trên CI chống route nào bỏ qua), bật <code>410 Gone</code> cho phiên bản đã ngừng, và tắt hẳn container cũ kết hợp tường lửa chặn gọi trực tiếp cổng nội bộ.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Ngay cả khi Kong đã trả <code>410 Gone</code> cho <code>/v1</code>, kẻ tấn công vẫn có thể chạm vào backend v1 bằng cách nào nếu tầng mạng không được siết?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Chỉ coi việc khai tử API là câu chuyện gọn code chứ không nhận ra mỗi phiên bản cũ bị quên là một bề mặt tấn công thật sự.</p>
  </li>
  <li><strong>[Senior 3+ năm] "Công ty đang tách module đặt phòng từ monolith Node.js cũ sang microservice Spring Boot v2 với thay đổi phá vỡ schema, trong khi 40% người dùng app di động còn giữ bản cũ suốt 6 tháng. Hãy thiết kế chiến lược ở tầng Gateway."</strong>
    <p><em>Câu trả lời mẫu:</em> Dùng API Gateway làm bộ định tuyến Strangler-Fig với Path versioning: <code>/v1/bookings</code> tiếp tục trỏ vào Node.js cũ còn <code>/v2/bookings</code> trỏ sang Spring Boot mới — cả hai đi qua chung một lớp xác thực, rate limit và quan sát. Web và bản app mới dần chuyển sang <code>/v2</code> (kết hợp canary trọng số ở Bài 6.2). Trên <code>/v1/bookings</code>, gắn <code>Deprecation</code>/<code>Sunset</code> tại Kong, theo dõi tỉ lệ còn lại theo consumer/phiên bản app, khớp ngày Sunset 6 tháng với cơ chế ép cập nhật tối thiểu của app di động, chạy brownout có báo trước, chuyển sang <code>410 Gone</code> khi hết hạn, rồi mới gỡ hẳn module Node.js cũ. Tuyệt đối tránh viết bộ dịch JSON v1 ↔ v2 phức tạp nằm vĩnh viễn trong plugin Lua của Kong.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Trong 6 tháng cả v1 (Node.js) và v2 (Spring Boot) cùng chạy song song, làm sao giữ nhất quán dữ liệu đặt phòng giữa hai phiên bản?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Cố đập đi xây lại tất cả cùng lúc trong một đêm, hoặc đẻ ra một lớp biến đổi payload nặng nề sống vĩnh viễn ở tầng gateway kiểu <strong>ESB</strong> (Enterprise Service Bus — tầng trung gian nặng nề chứa logic chuyển đổi dữ liệu).</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p>Tự tay chạy cả ba script Node.js trong <code>chay/api-gateway-6-1-versioning/</code> trên máy bạn (Node 22+), sau đó tự sửa hai tình huống thực tế để kiểm chứng:</p>
  <ol>
    <li>Chạy <code>node chay/api-gateway-6-1-versioning/01-routing-3-chien-luoc-va-bay-cache.mjs</code>. Xác nhận Phần A định tuyến chuẩn cả Path, Header (gồm tuyến mặc định và lỗi <code>400</code> cho bản <code>99</code>) lẫn Host; Phần B tái hiện đúng lỗi nhiễm độc cache (<code>got_schema=v1</code> dù gửi <code>X-API-Version: 2</code>) và Phần C khắc phục sạch bằng <code>Vary: X-API-Version</code>.</li>
    <li>Mở <code>01-routing-3-chien-luoc-va-bay-cache.mjs</code> và đổi chính sách thiếu header ở nhánh <code>HEADER</code>: thay vì rơi về <code>bookings-header-default-v1</code> khi <code>apiVerHeader === undefined</code>, hãy trả <code>400</code> với <code>error: &#39;missing_api_version&#39;</code>. Chạy lại và xác nhận dòng <code>no header default</code> đổi từ <code>200</code> sang <code>400</code> (sau đó trả lại như cũ nếu muốn giữ bản gốc).</li>
    <li>Chạy <code>node chay/api-gateway-6-1-versioning/02-ngung-ho-tro-co-lich-va-brownout.mjs</code> để quan sát header <code>Deprecation</code>, <code>Sunset</code>, <code>Link</code>, bảng thống kê consumer, brownout <code>410</code> và sunset <code>410</code>. Thêm một khoá consumer mới (ví dụ <code>&#39;key-android-old&#39;: &#39;mobile-android-v1.2&#39;</code>) gọi <code>/v1/bookings</code> hai lần ở Pha 2, chạy lại và xác nhận nó hiện ra trong mục <code>[ACTION: EMAIL REMINDER]</code>.</li>
    <li>Chạy <code>node chay/api-gateway-6-1-versioning/03-tan-cong-ha-cap-zombie-v1.mjs</code> để tận mắt thấy Kịch bản 1 làm lộ <code>internal_cost_vnd=4800000</code> không cần khoá hay rate limit, còn Kịch bản 2 chặn sạch <code>401</code>, ép <code>429</code> ở lượt gọi thứ 3 và gỡ trường rò rỉ (<code>has_internal_cost=false</code>).</li>
    <li>Viết bản chính sách versioning và khai tử 4 dòng cho cổng vào <strong>LabFlow</strong> (hoặc đề tài cuối khoá bạn chọn): chọn chiến lược nào và vì sao, giữ v1 bao lâu trước ngày Sunset, và gắn những plugin Kong nào ở Giai đoạn 2 so với Giai đoạn 4.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 3 script chạy sạch với mã thoát 0 trên máy bạn, bản sửa Demo 1 từ chối request thiếu <code>X-API-Version</code> bằng <code>400</code>, bản sửa Demo 2 liệt kê đúng consumer Android mới với <code>v1_calls=2</code>, và bản chính sách 4 dòng cho LabFlow đã sẵn sàng mang sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-4-lab">Lab 6</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Path Prefix Versioning (Đánh phiên bản theo đường dẫn)</span><span class="v">Đặt số phiên bản lớn ngay trong URL (<code>/v1/…</code>, <code>/v2/…</code>), tự tách khoá cache an toàn và không phát sinh CORS preflight thừa.</span></div>
  <div class="kv"><span class="k">Header Versioning (Đánh phiên bản theo tiêu đề)</span><span class="v">Giữ nguyên URL và chọn phiên bản qua header (<code>X-API-Version</code> hoặc <code>Accept</code>); bắt buộc phải cấu hình <code>Vary</code> cẩn thận cho cache.</span></div>
  <div class="kv"><span class="k">Host Versioning (Đánh phiên bản theo tên miền phụ)</span><span class="v">Chia phiên bản theo subdomain (<code>v1.api…</code> vs. <code>v2.api…</code>), tách cụm hạ tầng dễ nhưng tốn thêm quản trị DNS, TLS và CORS.</span></div>
  <div class="kv"><span class="k">Vary Header (Tiêu đề phân tách cache)</span><span class="v">Header phản hồi HTTP báo cho proxy cache và CDN biết phải đưa thêm header nào của request (như <code>X-API-Version</code>) vào khoá cache để tránh trả nhầm phiên bản.</span></div>
  <div class="kv"><span class="k">Deprecation &amp; Sunset Headers (Tiêu đề báo khai tử &amp; ngày ngừng)</span><span class="v">Cặp header chuẩn HTTP do gateway chèn vào phản hồi để cảnh báo phiên bản sắp ngừng hỗ trợ (RFC 9745 dùng <code>@&lt;unix-timestamp&gt;</code>; bản nháp cũ dùng <code>true</code>) và công bố đúng ngày giờ tắt.</span></div>
  <div class="kv"><span class="k">Scheduled Brownout (Tắt đèn thử nghiệm có lịch)</span><span class="v">Tạm ngắt phiên bản cũ trong một khung giờ ngắn đã báo trước (trả <code>410</code>) để làm lộ các hệ thống/script bị quên trước khi tắt vĩnh viễn.</span></div>
  <div class="kv"><span class="k">410 Gone (Đã ngừng vĩnh viễn)</span><span class="v">Mã trạng thái HTTP báo tài nguyên hoặc phiên bản API đã chủ động ngừng phục vụ vĩnh viễn — rõ nghĩa hơn hẳn <code>404 Not Found</code> khi khai tử.</span></div>
  <div class="kv"><span class="k">Zombie API / Version Downgrade (API xác sống / Hạ cấp phiên bản)</span><span class="v">Phiên bản API cũ bị bỏ quên với lớp bảo vệ yếu hơn, bị kẻ tấn công lợi dụng (OWASP API9:2023) để vượt rào xác thực hoặc rate limit của bản mới.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Phân luồng phiên bản ở tầng API Gateway cho phép <code>v1</code> và <code>v2</code> chạy như hai bản triển khai độc lập (thậm chí khác stack như Node.js và Spring Boot) mà không nhồi nhánh rẽ cũ vào mã mới.</li>
  <li>Với đa số REST API công khai, Path prefix versioning (<code>/v1/…</code>) là mặc định an toàn nhất ở tầng gateway: tự tách khoá cache, không sinh thêm CORS preflight, dễ nhìn trên log; chỉ cần chú ý đúng công thức <code>strip_path</code> + <code>service.path</code>.</li>
  <li>Nếu chọn Header versioning, BẮT BUỘC phải khai báo header phiên bản vào cả khoá cache (<code>vary_headers</code>) lẫn header phản hồi <code>Vary</code> để chặn nhiễm độc cache chéo phiên bản, đồng thời mở quyền cho header đó trong CORS.</li>
  <li>Host versioning phát huy sức mạnh khi cần tách phiên bản sang cụm hạ tầng hoặc cloud riêng, nhưng đi kèm chi phí quản lý DNS, chứng chỉ TLS wildcard/SAN và nhiều origin CORS.</li>
  <li>Điều phối khai tử tập trung tại gateway theo 5 giai đoạn: Chạy song song → gắn <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code> bằng <code>response-transformer</code> + đo consumer còn gọi v1 → Brownout thử nghiệm có báo trước → <code>410 Gone</code> cố định bằng <code>request-termination</code> → tắt hẳn container v1.</li>
  <li>Chống đòn hạ cấp phiên bản OWASP API9:2023 bằng một danh mục route duy nhất trong Git, áp dụng plugin bảo mật đồng nhất ở mức toàn cục, và tắt hoàn toàn container cũ sau ngày Sunset.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tra cứu cấu hình Route (paths, headers, hosts, strip_path) và các plugin mã nguồn mở response-transformer, proxy-cache, request-termination.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong DB-less &amp; Cấu hình khai báo</span><span class="lc-sub">Cách quản lý mọi phiên bản đang sống, sắp ngừng và đã khai tử trong một tệp kong.yml duy nhất trên Git.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Tài liệu chuẩn HTTP</span><span class="lc-sub">Định nghĩa chuẩn mực cho mã trạng thái 410 Gone, header Vary, CORS preflight và quan hệ Link.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Tài liệu chuẩn về API9:2023 Improper Inventory Management — vì sao các phiên bản API cũ bị quên lại trở thành mục tiêu hàng đầu.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Bài phân tích chính thức minh hoạ vì sao mọi thay đổi cấu hình định tuyến ở biên phải có bước kiểm tự động trước khi áp dụng.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.2 — Canary and blue-green releases|||6.2 — Phát hành canary và blue-green",
      slug: "api-gateway-6-2-canary",
      type: "LESSON",
      isFreePreview: true,
      description: "Chia 5% lưu lượng canary bằng trọng số upstream và sticky hashing, định tuyến QA theo header có bảo vệ chống giả mạo, chuyển mạch blue-green tức thì và tiêu chí quay lui an toàn trên Kong 3.9 OSS.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.2 · Versioning and Safe Releases</span>
<h2>Canary and blue-green releases at the API Gateway: ship to 5% first, route QA by header, and roll back in milliseconds</h2>
<p class="lead">In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">Lesson 6.1</a>, you kept old and new API contracts side by side with versioning. Yet even when the API contract does <em>not</em> change — you only refactor a Spring Boot query, upgrade Prisma, or tweak LabFlow&#39;s room-booking logic — replacing 100% of production containers in one shot can still take down every user at once. Because the API Gateway sits at the single front door of your backend, it can act as a precision traffic valve: sending <strong>0%</strong> of public users while QA tests the new build via a protected header, ramping <strong>5% &rarr; 25% &rarr; 100%</strong> with sticky user assignment (<strong>canary release</strong>), or flipping instantaneously between two complete environments (<strong>blue-green release</strong>) and rolling back in milliseconds when per-version metrics breach your safety gate.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-3-xanh-lam">Deploy VPS 3.3 (Blue-green swap with zero dropped requests)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-1-trao-ngay-tho-ton-bao-nhieu">Deploy VPS 3.1 (Measuring naive swap downtime)</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">Debugging 10.3 (Feature flags, kill switches, canary and rollback)</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3 (Rollback workflows)</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-6-deploy-hong-quay-lui">Node.js 17.6 (When deploy lies: stale builds, smoke tests, rollback)</a>: you already understand single-VPS container swapping, graceful process draining, and CI/CD rollback basics. This lesson does NOT repeat those fundamentals — it focuses strictly on <strong>traffic-release control at the API Gateway layer (Kong 3.9 OSS)</strong>: splitting 5% canary traffic via Upstream target weights without needing Kong&#39;s paid Enterprise plugin, preventing multi-step UI flickering with deterministic sticky hashing, routing internal QA safely by header while blocking external header spoofing, evaluating canary vs. baseline metrics side by side, and executing instant gateway rollback without falling into the database-schema trap.</p></div>

<h3>1. Why deploy through the Gateway? Canary vs. Blue-Green vs. In-Place swap</h3>
<p>Return to our multi-company office building analogy. Suppose the Booking company on Floor 4 just trained a brand-new receptionist crew (<strong><code>booking-service v2</code></strong>) using a faster checkout script. If the building&#39;s lobby reception desk (the <strong>API Gateway</strong>) fires the entire old crew at 9:00 AM and sends 100% of incoming visitors straight to the new crew, one tiny mistake in the new script halts bookings for the whole building! Instead, the lobby receptionist has two far safer playbooks:</p>
<ul>
  <li><strong>Canary release (gradual traffic shift):</strong> Keep the proven crew (<code>v1</code>) handling <strong>95%</strong> of visitors, and send only <strong>5%</strong> of visitors to the new crew (<code>v2</code>) — named after the coal-mine canary that warned miners of toxic gas before everyone walked in. Watch <code>v2</code>&#39;s error rate and latency side by side with <code>v1</code>; if healthy, widen the valve to <code>25% &rarr; 50% &rarr; 100%</code>. If anything smells wrong, close the valve back to <code>0%</code> in less than a second.</li>
  <li><strong>Blue-green release (two full environments, one atomic switch):</strong> Run two complete, identical booking desks side by side — <strong>Blue</strong> (currently live <code>v1.4.0</code>) and <strong>Green</strong> (newly deployed <code>v1.5.0</code>, idle for public users). QA runs full smoke tests against Green using a protected internal route or header at <strong>0% public blast radius</strong>. Once Green passes every check, the lobby receptionist flips one switch: <code>100% Blue &rarr; 100% Green</code> atomically while in-flight Blue visitors finish cleanly. Blue stays warm and untouched for 15–30 minutes so rollback is just flipping the switch back.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 0 — 0% Public</span><span class="lz-t">Header QA Smoke Test</span><span class="lz-d"><code>v2</code> boots alongside <code>v1</code>. Public traffic stays 100% on <code>v1</code>; only authenticated QA sending <code>X-Canary: true</code> reaches <code>v2</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 1 — 5% Canary</span><span class="lz-t">Small Blast Radius</span><span class="lz-d">Gateway shifts Upstream target weights to <code>v1=95, v2=5</code>. Real production inputs test <code>v2</code> while 95% of students stay untouched.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2 — Gate Check</span><span class="lz-t">Compare v2 vs. v1 Metrics</span><span class="lz-d">Wait for minimum sample size, then compare <code>v2</code>&#39;s <code>5xx</code> rate and <code>p95</code> latency directly against baseline <code>v1</code> (from Chapter 5 telemetry).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3 — Ramp or Abort</span><span class="lz-t">25% &rarr; 100% or Instant 0%</span><span class="lz-d">Green gate widens weights (<code>75:25 &rarr; 50:50 &rarr; 0:100</code>). Any breach flips <code>v2</code> weight back to <code>0</code> immediately — zero rebuilds needed.</span></div>
</div>

<table>
  <thead>
    <tr><th>Dimension</th><th>In-Place / Big-Bang Swap</th><th>Blue-Green at Gateway</th><th>Canary at Gateway (5% &rarr; 100%)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Public blast radius if buggy</strong></td><td><strong>100%</strong> of users immediately</td><td><strong>100%</strong> after cutover (but <strong>0%</strong> during pre-cutover Green smoke test)</td><td><strong>5%</strong> (or 1%) capped while validating under real load</td></tr>
    <tr><td><strong>Extra compute / RAM cost</strong></td><td>Minimal (1× capacity)</td><td><strong>2× capacity</strong> while both Blue and Green stay warm</td><td>Small overhead (1× + 1 or 2 canary replicas)</td></tr>
    <tr><td><strong>Rollback speed</strong></td><td>Slow (minutes: re-pull old image, restart container)</td><td><strong>Instant (&lt; 1 s)</strong> — flip gateway route/weight back to Blue</td><td><strong>Instant (&lt; 1 s)</strong> — set canary target <code>weight: 0</code></td></tr>
    <tr><td><strong>Catches load-dependent bugs?</strong></td><td>Only after breaking everyone</td><td>Only after 100% switch (hard to test real concurrency beforehand)</td><td><strong>Yes!</strong> Real production traffic shapes hit <code>v2</code> gradually</td></tr>
    <tr><td><strong>Best fit for LabFlow / real teams</strong></td><td>Dev/staging only, never risky prod</td><td>Low-traffic services, simple cutovers, strict "all users must see one version" releases</td><td>High-traffic APIs, risky refactors, database query changes, pricing/booking engines</td></tr>
  </tbody>
</table>

<div class="note-ct"><p><strong>Real incident from <code>cuongthai.com</code>:</strong> Remember the <strong>18/08/2026 incident</strong> on <code>cuongthai.com</code>: a backend Docker image was accidentally built with the wrong Dockerfile (Alpine/musl base with a glibc Prisma engine). The build succeeded, the push succeeded, the container swap succeeded — and then the backend crashed in an endless loop, causing <strong><code>502 Bad Gateway</code> for roughly seven minutes</strong> for 100% of users! Now imagine putting a gateway with Blue-Green or Canary in front: Green (<code>v2</code>) would have started next to Blue (<code>v1</code>), failed its health check or internal header smoke test at <strong>0% public traffic</strong>, and never received a single real student request. Even if a subtle bug passed health checks and only crashed on real booking payloads, a <strong>5% canary</strong> would have capped the damage to 1 in 20 requests and rolled back in seconds instead of a 7-minute full outage.</p></div>

<h3>2. Splitting 5% traffic in Kong 3.9 OSS — and solving the "flickering user" problem</h3>
<p>First, an essential licensing fact you must know before copying tutorials from the Internet: <strong>Kong&#39;s official <code>canary</code> plugin belongs to Kong Enterprise (paid)</strong>, NOT the open-source <code>kong:3.9</code> image used in this course! Does that mean you cannot run production canary releases on open-source Kong? Not at all. Remember from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Lesson 1.2</a> that every Target inside a Kong Upstream carries an integer <code>weight</code> (from <code>0</code> to <code>65535</code>):</p>
<ul>
  <li>To route <strong>5% canary traffic</strong> to <code>booking-v2</code> while keeping <strong>95%</strong> on <code>booking-v1</code>, simply attach both targets to the same Upstream (<code>booking-upstream</code>) with <code>weight: 95</code> and <code>weight: 5</code>.</li>
  <li>To promote to <strong>25%</strong>, update weights to <code>75</code> and <code>25</code> in <code>kong.yml</code> and apply atomically via <code>POST /config</code> (or <code>deck gateway sync</code> from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>).</li>
  <li>To <strong>drain and roll back</strong> instantly, set <code>booking-v2</code> to <code>weight: 0</code> and <code>booking-v1</code> to <code>weight: 100</code>. Kong stops routing new requests to <code>v2</code> immediately while allowing in-flight requests to finish cleanly!</li>
</ul>

<h4>Why random per-request 5% splits break real apps — and how Sticky User Hashing fixes it</h4>
<p>Wait: what happens if you use default <code>round-robin</code> (or random per-request selection) with <code>95:5</code> weights when a student opens LabFlow&#39;s booking wizard? Request 1 (<code>GET /v1/rooms</code>) hits <code>v1</code>; Request 2 (<code>POST /v1/bookings/draft</code>) hits <code>v2</code>; Request 3 (<code>POST /v1/bookings/confirm</code>) bounces back to <code>v1</code>! If <code>v2</code> returns one extra optional field, uses a slightly different response order, or expects a draft token format introduced in <code>v2</code>, the student&#39;s screen <strong>flickers randomly between old and new behavior</strong> — and debugging support tickets becomes a nightmare because refreshing the page makes the bug vanish!</p>
<p>The fix at the API Gateway layer is <strong>sticky (deterministic) cohort assignment</strong>:</p>
<ul>
  <li>Instead of flipping a coin per request, the gateway hashes a stable, <em>trusted</em> identity — ideally the authenticated <strong>Consumer ID</strong> (verified by Kong&#39;s <code>key-auth</code> or <code>jwt</code> plugin from Chapter 2), or a header such as <code>X-User-Id</code> / <code>X-Tenant-Id</code> that a reverse proxy / auth layer <em>in front of Kong</em> has stripped from the client and overwritten from a verified session.</li>
  <li>In <strong>Kong 3.9 OSS</strong>, set <code>algorithm: consistent-hashing</code> on the Upstream with <code>hash_on: consumer</code> (the safe default when Kong authenticates callers) — or <code>hash_on: header</code> + <code>hash_on_header: X-User-Id</code> only behind a trusted edge proxy — and <code>hash_fallback: none</code> (falls back to weighted round-robin if anonymous), paired with target weights <code>95</code> and <code>5</code>.</li>
  <li>Because Kong&#39;s <code>consistent-hashing</code> uses a <strong>Ketama ring</strong> whose slots are distributed proportionally to each target&#39;s <code>weight</code>, roughly <strong>5% of users</strong> stay locked to <code>v2</code> across <em>every request</em> at the current weight while the other <strong>95%</strong> remain on <code>v1</code> — eliminating session flickering. When you later raise <code>v2</code>&#39;s weight (e.g., <code>5 &rarr; 25</code>), the Ketama ring minimizes churn, though redistributing ring points can still shift a small fraction of existing <code>v2</code> users back to <code>v1</code>. If your app requires <strong>strict monotonicity</strong> (literally 0 users ever downgraded from <code>v2</code> back to <code>v1</code> when ramping <code>10% &rarr; 30%</code>), use <strong>threshold bucketing</strong> (<code>hash(userId) % 100 &lt; canaryPct</code>) at the edge/BFF or in a dedicated feature-flag/canary router (proven live in Demo 1 Part C below).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — assuming Kong OSS includes the paid <code>canary</code> plugin, or using un-sticky random weights for multi-step user flows.</strong> Two classic mistakes: (1) Pasting a blog snippet with <code>name: canary</code> into open-source <code>kong:3.9</code> fails immediately with <code>plugin &#39;canary&#39; not enabled; add it to the &#39;plugins&#39; configuration property</code> (because that plugin only ships in Kong Enterprise). Use native Upstream target <code>weight</code> + Route header priority instead! (2) Even with native weights, using stateless <code>round-robin</code> on a multi-step checkout/booking flow causes the same user to bounce randomly between <code>v1</code> and <code>v2</code> across clicks (proven in Demo 1 Part B: <code>student-nghia</code> flips <code>v1 &rarr; v2 &rarr; v1</code>). Use <code>consistent-hashing</code> on authenticated <code>consumer</code> (or an edge-verified <code>X-User-Id</code>) whenever a user session expects version consistency, and remember that <code>slots</code> (default <code>10000</code>) controls Ketama ring granularity (while strict 0%-downgrade monotonicity during weight ramps requires edge/BFF threshold bucketing).</p></div>

<h3>3. Routing by Header / User Cohort — and running Blue-Green at the Gateway</h3>
<p>Before risking even 5% of random students on a brand-new release, mature engineering teams always run <strong>Stage 0 (0% public blast radius)</strong>: deploying <code>v2</code> (or <code>Green</code>) right into production with real production databases and caches, while routing <strong>only internal QA engineers, developers, or opted-in beta testers</strong> to it.</p>
<p>How does <strong>Kong 3.9 OSS</strong> route specific headers or beta users to <code>v2</code> while keeping everyone else on <code>v1</code>? By exploiting Kong&#39;s <strong>Route matching priority</strong> from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1</a>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Priority 1 — Header / Beta Route</span><span class="lz-v">Matches <code>paths: ["/v1/bookings"]</code> <strong>AND</strong> <code>headers: { X-Canary: ["true"] }</code> (plus an internal auth/IP check). Kong gives routes with <code>headers</code> higher precedence than path-only routes, steering QA straight to <code>booking-green</code> (or <code>booking-v2</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Priority 2 — Public Production Route</span><span class="lz-v">Matches <code>paths: ["/v1/bookings"]</code> (no canary header). Points to <code>booking-blue</code> (in Blue-Green) or <code>booking-upstream</code> with weights <code>v1=95 / v2=5</code> (in Canary).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 — Upstream Pool &amp; Health Checks</span><span class="lz-v">Active + passive health checks (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Lesson 1.2</a>) ensure a crash-looping Green or Canary replica is evicted before serving <code>502</code> to live traffic.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 — Atomic Cutover &amp; Drain</span><span class="lz-v">In DB-less Kong, <code>POST /config</code> swaps Route pointers or target weights in memory in milliseconds without dropping in-flight connections on the old container.</span></div>
</div>

<p><strong>What if you need to route by User Group / Plan (e.g., "only internal staff" or "only Pro Beta tenants")?</strong> Two clean patterns exist in real systems:</p>
<ol>
  <li><strong>Edge header enrichment after authentication:</strong> After verifying the user&#39;s JWT or API key, a reverse proxy / edge auth layer or trusted BFF <em>in front of Kong</em> strips any spoofed header from the outside first and stamps a verified cohort header (e.g., <code>X-Release-Channel: beta</code>), and Kong matches that header to route the entire beta cohort to <code>v2</code>.</li>
  <li><strong>Separate beta hostname or weighted consumer-hash:</strong> For external beta partners (for example, 3 partner labs testing LabFlow&#39;s new IoT ingestion endpoint), bind a dedicated route host (<code>beta-api.labflow.local</code>) pointing to <code>v2</code>, or use <code>consistent-hashing</code> with <code>hash_on: consumer</code> so each partner consumer consistently lands on one version.</li>
</ol>

<p><strong>What if a request is already halfway through Blue when you flip Blue &rarr; Green?</strong> That is one of the cleanest properties of HTTP reverse proxies and Kong: switching the active target (or setting Blue&#39;s <code>weight: 0</code>) affects <strong>only newly arriving requests</strong>. Existing TCP/HTTP requests already forwarded to Blue stay attached to Blue until Blue sends its response and finishes cleanly (proven live in Demo 2 Phase 3!). You simply wait for Blue&#39;s active request count to hit 0 (graceful draining — 15–30 seconds) before stopping or recycling Blue containers.</p>

<h3>4. Rollback: quantitative safety gates, instant traffic switch, and the Database Schema Trap</h3>
<p>A canary release without <strong>written rollback criteria</strong> is just slow gambling. When a junior developer launches a 5% canary and stares at the overall gateway dashboard, an insidious math trap strikes immediately — watch what happens in Demo 3 Stage 2 below:</p>
<ul>
  <li>Suppose <code>booking-v2</code> has a catastrophic bug: <strong>50% of every request it receives crashes with HTTP <code>500</code></strong>, and its <code>p95</code> latency jumps 10× (from <code>4.6 ms</code> to <code>50.9 ms</code>)!</li>
  <li>Because <code>v2</code> only receives <strong>5%</strong> of total traffic (20 out of 400 requests), total <code>5xx</code> errors across the whole route are only <code>10 / 400 = 2.50%</code>!</li>
  <li>If your alert rule only watches <em>global route 5xx &gt; 5%</em> (from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-4-canh-bao">Lesson 5.4</a>), <strong>the dashboard looks completely green</strong> — so you falsely think "canary is fine!", promote it to 100%, and instantly blow up half your entire user base!</li>
</ul>

<p>That is why production canary gates ALWAYS split telemetry <strong>per version / per upstream target</strong> (comparing <code>v2</code> directly against baseline <code>v1</code> running at the exact same minute under the exact same traffic!):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1 — Sample Floor</span><span class="lz-t">Minimum Traffic Check</span><span class="lz-d">Require enough requests on <code>v2</code> (e.g., &ge; 15–50 requests or 5–10 minutes) so 1 stray network blip does not cause false rollback and 2 lucky requests do not trigger blind promotion.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2 — Error Delta</span><span class="lz-t">v2 5xx vs. v1 Baseline</span><span class="lz-d">Compare <code>v2</code>&#39;s own <code>5xx</code> rate against <code>v1</code> (e.g., abort if <code>v2_5xx &gt; 2%</code> or <code>v2_5xx &gt; v1_5xx + 1%</code>). Ignore client <code>400/404/429</code> noise.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3 — Tail Latency</span><span class="lz-t">v2 p95 vs. v1 p95</span><span class="lz-d">A new ORM query might return <code>200 OK</code> yet add an N+1 query that triples <code>p95</code> latency. Abort if <code>v2</code> p95 regresses significantly over <code>v1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4 — Instant Rollback</span><span class="lz-t">Flip Weight to 0 First</span><span class="lz-d">On any breach, set <code>v2</code> weight to <code>0</code> (or flip route to <code>blue</code>) immediately via <code>POST /config</code>. Save users in &lt; 1 s, then inspect <code>v2</code> logs calmly.</span></div>
</div>

<h4>How to actually split <code>v1</code> vs. <code>v2</code> metrics in Kong 3.9 OSS (the Prometheus label gap)</h4>
<p>Here is a critical operational detail that trips up almost every team moving from theory to Kong OSS: Kong&#39;s built-in <strong><code>prometheus</code> plugin</strong> labels request counts (<code>kong_http_requests_total</code>) and latency histograms (<code>kong_request_latency_ms</code>, <code>kong_upstream_latency_ms</code>) by <strong><code>service</code></strong> and <strong><code>route</code></strong> (plus HTTP status <code>code</code> and <code>source</code>) — <strong>it does NOT attach a per-<code>target</code> label</strong> inside an Upstream! That means when <code>booking-v1:8080</code> and <code>booking-v2:8080</code> sit inside the same <code>booking-upstream</code> under one Kong Service (<code>booking-service</code>), looking at Kong&#39;s default Prometheus dashboard <em>still blends <code>v1</code> and <code>v2</code> into one aggregate line</em>.</p>
<p>In real production setups on <strong>Kong 3.9 OSS</strong>, teams separate <code>v1</code> vs. <code>v2</code> telemetry using one of three concrete patterns:</p>
<ol>
  <li><strong>Tag metrics and traces directly at the backend services (<code>version="v1"</code> vs. <code>version="v2"</code>):</strong> Export Prometheus HTTP counters/histograms or OpenTelemetry traces from <code>booking-v1</code> and <code>booking-v2</code> themselves with a <code>version</code> (or container/deployment) label. Because both replicas receive traffic behind <code>booking-upstream</code> simultaneously, Grafana/PromQL queries compare <code>v2</code>&#39;s <code>5xx</code> and <code>p95</code> straight against <code>v1</code>&#39;s baseline without changing Kong routing.</li>
  <li><strong>Aggregate per target from Kong access logs (<code>http-log</code> / <code>file-log</code>):</strong> Kong&#39;s JSON access log records the <code>tries</code> array (containing each upstream target&#39;s <code>ip</code> and <code>port</code> — equivalent to <code>upstream_addr</code>) and can also capture a backend version response header (e.g., <code>X-App-Version</code>). Your log backend (Loki, ELK, or ClickHouse) slices <code>5xx</code> and <code>p95</code> per target/version automatically.</li>
  <li><strong>Split into two Kong Services when routing by Route or BFF cohort header:</strong> Whenever <code>v1</code> and <code>v2</code> live on separate Kong Services (such as <code>booking-blue</code> and <code>booking-green</code> in <code>kong-blue-green-header.yml</code>, or when an edge/BFF evaluates <code>hash(userId) % 100 &lt; canaryPct</code>, injects a verified cohort header, and Kong routes it to a dedicated <code>booking-v2-service</code>), Kong&#39;s <code>prometheus</code> plugin separates <code>service="booking-v1"</code> vs. <code>service="booking-v2"</code> natively out of the box!</li>
</ol>

<h4>The #1 reason gateway rollback FAILS in real life: backward-incompatible Database Migrations</h4>
<p>Flipping traffic back from <code>v2</code> to <code>v1</code> at Kong takes 1 millisecond — <strong>IF AND ONLY IF <code>v1</code> can still talk to the shared PostgreSQL database and Redis cache!</strong></p>
<p>Suppose <code>booking-v2</code> runs a Prisma migration that <strong>renames</strong> column <code>room_name</code> to <code>lab_title</code> (or <strong>drops</strong> an old column, or changes a Redis JSON cache format). Everything runs at 5% canary; then <code>v2</code> crashes and you instantly roll Kong back to 100% <code>v1</code>. Now <code>v1</code> tries to execute <code>SELECT room_name FROM bookings</code> — PostgreSQL throws <code>column "room_name" does not exist</code> — and <strong>BOTH <code>v2</code> AND your rollback target <code>v1</code> are dead at the same time!</strong></p>
<p>Production teams prevent this with the <strong>Expand-and-Contract (Backward-Compatible Schema)</strong> discipline — never run a breaking DB change in the same release as code:</p>
<ol>
  <li><strong>Release 1 (Expand):</strong> Add the new column <code>lab_title</code> (nullable) alongside <code>room_name</code>. Deploy code that writes <em>both</em> columns and reads <code>lab_title ?? room_name</code>. Both old <code>v1</code> and new <code>v2</code> work cleanly against the exact same database — rollback is 100% safe!</li>
  <li><strong>Background Backfill:</strong> Copy historical rows so <code>lab_title</code> is populated everywhere.</li>
  <li><strong>Release 2 (Switch reads):</strong> Deploy code reading only <code>lab_title</code> (still keeping <code>room_name</code> intact until fully stable).</li>
  <li><strong>Release 3 (Contract — days later):</strong> Only after <code>v1</code> is permanently retired and rollback is no longer needed, drop <code>room_name</code>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — watching only aggregate route 5xx, AND running a destructive DB migration alongside a canary release.</strong> Both traps destroy safe releases from opposite ends. Watching only global route 5xx hides a 50%-broken 5% canary behind a harmless-looking <code>2.50%</code> overall error rate (proven in Demo 3 Stage 2!). Meanwhile, running <code>DROP COLUMN</code> or renaming a shared Redis key format during a canary/blue-green deploy makes instant gateway rollback impossible — because rolling traffic back to <code>v1</code>/<code>Blue</code> immediately crashes on the altered database (echoing the real <strong>03/07/2026</strong> schema-vs-image <code>500</code> incident on <code>cuongthai.com</code>). Always split canary metrics per target version AND enforce Expand-and-Contract schema compatibility whenever two versions share one database.</p></div>

<h3>5. Hands-on step-by-step: 3 real Node.js demos + Kong 3.9 OSS configs</h3>
<p>Following our strict two-layer rule: first, <strong>three real executable Node.js 22+ scripts</strong> running locally on <code>127.0.0.1</code> (ports <code>21410–21418</code>, zero external packages) — every <code>.out</code> block below is copied verbatim from a single execution on the authoring machine (macOS arm64, <strong>Node v26.8.1</strong>; millisecond timings will vary slightly on your laptop); second, the complete equivalent <strong>Kong 3.9 OSS</strong> DB-less <code>kong.yml</code> configurations and <code>curl</code> / <code>deck</code> commands for your local Docker setup (explicitly marked as not executed on the authoring machine).</p>

<h4>Demo 1 — Weighted Canary ramp (5% &rarr; 25% &rarr; 100%) and Random vs. Sticky User Hashing</h4>
<p><code>chay/api-gateway-6-2-canary/01-canary-trong-so-va-sticky.mjs</code> boots a mini-gateway (<code>:21410</code>) in front of <code>booking-v1</code> (<code>:21411</code>) and <code>booking-v2</code> (<code>:21412</code>), demonstrating progressive weighted splits, random session flickering, and monotonic sticky user assignment:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-6-2-canary/01-canary-trong-so-va-sticky.mjs</span>
<span class="tok-comment">// Threshold bucketing [0..99] per user ID (strictly monotonic on ramp, as in edge/BFF routers;</span>
<span class="tok-comment">// Kong&#39;s Ketama consistent-hashing is sticky at a fixed weight and minimizes churn when weights change)</span>
function userBucket(userId) {
  const digest = crypto.createHash(&#39;sha256&#39;).update(&#96;booking-canary:&#36;{userId}&#96;).digest();
  return digest.readUInt32BE(0) % 100;
}

<span class="tok-comment">// Smooth deterministic weighted ring over 100 slots (mirrors Kong upstream target weights)</span>
function pickWeightedTarget(canaryWeight) {
  if (canaryWeight &lt;= 0) return &#39;v1&#39;;
  if (canaryWeight &gt;= 100) return &#39;v2&#39;;
  const slot = state.rrCursor % 100;
  state.rrCursor += 1;
  const prev = Math.floor((slot * canaryWeight) / 100);
  const next = Math.floor(((slot + 1) * canaryWeight) / 100);
  return next &gt; prev ? &#39;v2&#39; : &#39;v1&#39;;
}</code></pre>

<p>Run <code>node chay/api-gateway-6-2-canary/01-canary-trong-so-va-sticky.mjs</code> — real output:</p>

<div class="out">Demo 1: Weighted canary split &amp; sticky user routing (Node.js mini-gateway)

=== Part A: Progressive weighted canary ramp (200 requests per stage) ===
  weight v1= 95 / v2=  5 -&gt; v1: 190 ( 95.0%) | v2:  10 (  5.0%)
  weight v1= 75 / v2= 25 -&gt; v1: 150 ( 75.0%) | v2:  50 ( 25.0%)
  weight v1=  0 / v2=100 -&gt; v1:   0 (  0.0%) | v2: 200 (100.0%)

=== Part B: Same user sends 10 requests at 20% canary (Random vs Sticky) ===
  [Random 20%] student-nghia sees: v1 -&gt; v1 -&gt; v1 -&gt; v1 -&gt; v2 -&gt; v1 -&gt; v1 -&gt; v1 -&gt; v1 -&gt; v1  (FLICKERS between v1 and v2!)
  [Sticky 20%] student-an     (bucket=13) -&gt; v2, v2, v2, v2, v2, v2 (unique: v2)
  [Sticky 20%] student-binh   (bucket=12) -&gt; v2, v2, v2, v2, v2, v2 (unique: v2)
  [Sticky 20%] student-nghia  (bucket=55) -&gt; v1, v1, v1, v1, v1, v1 (unique: v1)
  [Sticky 20%] student-duy    (bucket=52) -&gt; v1, v1, v1, v1, v1, v1 (unique: v1)
  [Sticky 20%] student-ha     (bucket= 3) -&gt; v2, v2, v2, v2, v2, v2 (unique: v2)

=== Part C: Monotonicity when ramping Sticky canary from 10% -&gt; 30% (100 users) ===
  Users on v2 at 10%: 9 | Users on v2 at 30%: 32
  Users from 10% cohort dropped back to v1: 0 (monotonic sticky upgrade)</div>

<p>Look at Part B and Part C: under random 20%, <code>student-nghia</code> randomly jumps to <code>v2</code> on request #5 and bounces right back to <code>v1</code> on request #6. Under sticky threshold bucketing (<code>hash(userId) % 100 &lt; canaryPct</code>, as used in edge/BFF routers), every user gets a deterministic bucket (<code>student-nghia</code> = bucket <code>55</code> &rarr; 100% <code>v1</code>; <code>student-an</code> = bucket <code>13</code> &rarr; 100% <code>v2</code>), and widening <code>10% &rarr; 30%</code> downgrades <strong>0</strong> users back to <code>v1</code>. <em>(Note: Demo 1 passes <code>x-user-id</code> directly only for local simulation; in production Kong, hash on an authenticated <code>consumer</code> via <code>key-auth</code>/<code>jwt</code> or on an edge-verified header — and remember Kong&#39;s Ketama <code>consistent-hashing</code> keeps users sticky at a fixed weight with low churn rather than strict 0%-downgrade monotonicity.)</em></p>

<h4>Demo 2 — Header-based QA Canary (with spoofing defense), Atomic Blue-Green Cutover &amp; Instant Rollback</h4>
<p><code>chay/api-gateway-6-2-canary/02-dinh-tuyen-header-va-blue-green.mjs</code> runs a mini-gateway (<code>:21413</code>) in front of <code>Blue (v1.4.0)</code> (<code>:21414</code>) and <code>Green (v1.5.0)</code> (<code>:21415</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-6-2-canary/02-dinh-tuyen-header-va-blue-green.mjs</span>
<span class="tok-comment">// Higher-priority header route ONLY honored when paired with verified internal QA token / ACL</span>
const wantsCanary = req.headers[&#39;x-canary&#39;] === &#39;true&#39;;
const qaToken = req.headers[&#39;x-qa-token&#39;];
let targetEnv = activeEnv;
let routeReason = &#96;active-&#36;{activeEnv}&#96;;

if (wantsCanary) {
  if (qaToken === INTERNAL_QA_TOKEN) {
    targetEnv = &#39;green&#39;;
    routeReason = &#39;qa-header-verified&#39;;
  } else {
    routeReason = &#39;untrusted-canary-header-stripped&#39;;
  }
}</code></pre>

<p>Run <code>node chay/api-gateway-6-2-canary/02-dinh-tuyen-header-va-blue-green.mjs</code> — real output:</p>

<div class="out">Demo 2: Header canary, spoofing defense, Blue-Green cutover &amp; instant rollback

=== Phase 1: Public traffic on Blue (100%), QA tests Green via header (0% blast radius) ===
  [Public student request      ] HTTP 200 | env=blue  (v1.4.0) | reason=active-blue
  [Internal QA w/ valid token  ] HTTP 200 | env=green (v1.5.0) | reason=qa-header-verified

=== Phase 2: External attacker spoofs X-Canary: true without internal auth ===
  [Attacker forged X-Canary    ] HTTP 200 | env=blue  (v1.4.0) | reason=untrusted-canary-header-stripped

=== Phase 3: Atomic Blue -&gt; Green cutover while a slow request is in-flight on Blue ===
  * Flipped gateway active pointer blue -&gt; green in 0.001 ms
  [New request after cutover   ] HTTP 200 | env=green (v1.5.0) | reason=active-green
  [In-flight Blue drained      ] HTTP 200 | env=blue (v1.4.0) | reason=active-blue

=== Phase 4: Green starts throwing 500 -&gt; Instant rollback Green -&gt; Blue ===
  [Request hits broken Green   ] HTTP 500 | env=green (v1.5.0) | reason=active-green
  * Rolled back gateway pointer green -&gt; blue in 0.001 ms (no container rebuild)
  [Request 1 after rollback    ] HTTP 200 | env=blue  (v1.4.0) | reason=active-blue
  [Request 2 after rollback    ] HTTP 200 | env=blue  (v1.4.0) | reason=active-blue</div>

<p>Notice Phase 3 and Phase 4 closely: while a slow 120 ms request was already executing inside <code>Blue</code>, flipping the gateway pointer to <code>Green</code> took <code>0.001 ms</code> — new traffic went straight to <code>Green (v1.5.0)</code> while the in-flight request on <code>Blue</code> finished cleanly with <code>HTTP 200</code> (zero dropped connections!). When <code>Green</code> began returning <code>HTTP 500</code>, rolling back to <code>Blue</code> restored 100% <code>HTTP 200</code> instantaneously without touching Docker containers.</p>

<h4>Demo 3 — Per-version Canary Metric Gate &amp; Automated Rollback</h4>
<p><code>chay/api-gateway-6-2-canary/03-giam-sat-va-tu-dong-quay-lui.mjs</code> runs 400 real requests at <code>5%</code> canary traffic (<code>:21416</code> &rarr; <code>v1 :21417</code>, <code>v2 :21418</code>) in two scenarios — healthy <code>v2</code> vs. buggy <code>v2</code> (50% <code>HTTP 500</code> + 45 ms latency regression):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-6-2-canary/03-giam-sat-va-tu-dong-quay-lui.mjs</span>
<span class="tok-comment">// Split metrics by upstream version; require &gt;= 15 canary samples before judging</span>
if (stats.v2.total &lt; 15) {
  console.log(&#39;  [Canary Gate] WAIT — not enough canary samples (&lt; 15)&#39;);
  return &#39;WAIT&#39;;
}
const reasons = [];
if (v2ErrPct &gt; 2.0) reasons.push(&#96;v2_5xx=&#36;{v2ErrPct.toFixed(1)}% &gt; 2.0%&#96;);
if (v2P95 &gt; v1P95 * 3 + 20) reasons.push(&#96;v2_p95=&#36;{v2P95.toFixed(1)}ms &gt;&gt; v1_p95=&#36;{v1P95.toFixed(1)}ms&#96;);

if (reasons.length) {
  console.log(&#96;  [Canary Gate] BREACH (&#36;{reasons.join(&#39;, &#39;)}) -&gt; AUTO-ROLLBACK v2 weight 5 -&gt; 0&#96;);
  return &#39;ROLLBACK&#39;;
}</code></pre>

<p>Run <code>node chay/api-gateway-6-2-canary/03-giam-sat-va-tu-dong-quay-lui.mjs</code> — real output:</p>

<div class="out">Demo 3: Per-version canary metric gate &amp; automated rollback (Node.js mini-gateway)

=== Stage 1: Healthy canary v2 at 5% traffic (400 requests) ===
  Global route: total=400 | 5xx=0 (0.00% — looks small if not split!)
  Baseline v1 : total=380 | 5xx= 0 (  0.0%) | p95=4.5 ms
  Canary   v2 : total= 20 | 5xx= 0 (  0.0%) | p95=5.3 ms
  [Canary Gate] PASS -&gt; Safe to promote canary weight 5% -&gt; 25%

=== Stage 2: Buggy canary v2 (50% fail + 45ms latency regression) at 5% (400 requests) ===
  Global route: total=400 | 5xx=10 (2.50% — looks small if not split!)
  Baseline v1 : total=380 | 5xx= 0 (  0.0%) | p95=4.6 ms
  Canary   v2 : total= 20 | 5xx=10 ( 50.0%) | p95=50.9 ms
  [Canary Gate] BREACH (v2_5xx=50.0% &gt; 2.0%, v2_p95=50.9ms &gt;&gt; v1_p95=4.6ms) -&gt; AUTO-ROLLBACK v2 weight 5 -&gt; 0

=== Stage 3: Post-rollback verification (50 requests, v1=100% / v2=0%) ===
  After rollback -&gt; v1: 50/50 (5xx=0) | v2: 0/50 (5xx=0) | Service 100% healthy</div>

<p>Look at Stage 2 — that single line is worth memorizing for production ops and interviews: <strong>Global route 5xx was only <code>2.50%</code></strong> (10/400), completely invisible to a standard 5% alert! Only by slicing metrics per target version did the canary gate catch <strong><code>v2_5xx = 50.0%</code></strong> and <strong><code>v2_p95 = 50.9 ms</code> vs. <code>v1_p95 = 4.6 ms</code></strong> and automatically roll <code>v2</code> back to <code>0%</code>, restoring <code>50/50</code> healthy traffic in Stage 3.</p>

<h4>Doing the exact same patterns in Kong 3.9 OSS (DB-less <code>kong.yml</code> + <code>curl</code> / <code>deck</code>)</h4>
<p><em>(The Kong configs and shell commands below were NOT executed on the authoring machine — Docker and Kong are not installed here; the equivalent routing and rollback behavior ran live in Demos 1–3 above. Copy these into your own Docker <code>kong:3.9</code> environment to test locally.)</em></p>

<p><strong>1. Weighted Canary (95% v1 / 5% v2) with authenticated Sticky Consumer Hashing in Kong 3.9 OSS (no paid <code>canary</code> plugin needed):</strong></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong-canary-weighted.yml — Kong 3.9 OSS DB-less (_format_version: "3.0")</span>
_format_version: "3.0"
_transform: true

consumers:
  - username: student-nghia
    keyauth_credentials:
      - key: key-khanh-01
  - username: student-an
    keyauth_credentials:
      - key: key-an-01

upstreams:
  - name: booking-upstream
    <span class="tok-comment"># Safe default: hash on verified Kong Consumer (resolved by key-auth/jwt), never a raw client header!</span>
    <span class="tok-comment"># Only switch to hash_on: header + hash_on_header: X-User-Id if a reverse proxy/auth layer</span>
    <span class="tok-comment"># IN FRONT OF Kong strips any client-supplied X-User-Id and overwrites it from a verified token.</span>
    algorithm: consistent-hashing
    hash_on: consumer
    hash_fallback: none
    slots: 10000
    healthchecks:
      active:
        http_path: /actuator/health
        healthy:
          interval: 5
          successes: 2
        unhealthy:
          interval: 5
          http_failures: 3
      passive:
        unhealthy:
          http_failures: 3
          http_statuses: [500, 502, 503, 504]
    targets:
      - target: booking-v1:8080
        weight: 95
      - target: booking-v2:8080
        weight: 5      <span class="tok-comment"># Stage 1: 5% canary; ramp 25 -&gt; 50 -&gt; 100; rollback by setting weight: 0</span>

services:
  - name: booking-service
    host: booking-upstream
    port: 8080
    protocol: http
    retries: 0         <span class="tok-comment"># Never blindly retry non-idempotent POST bookings across versions!</span>
    routes:
      - name: bookings-public-route
        paths: ["/v1/bookings"]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: ["x-api-key"]</code></pre>

<div class="callout warn"><p><strong>Why <code>hash_on: consumer</code> (with <code>key-auth</code>/<code>jwt</code>) instead of raw <code>hash_on_header: X-User-Id</code>?</strong> If you point Kong directly at <code>X-User-Id</code> without stripping external headers in front of Kong, any user can forge <code>X-User-Id: anything</code> to pick their own canary bucket or skew your 5% sample. Hashing on <code>consumer</code> uses the identity Kong verified from <code>x-api-key</code> (or JWT); if your end users authenticate at a BFF/reverse proxy instead of Kong Consumers, strip incoming <code>X-User-Id</code> at that front proxy and inject the verified user ID before forwarding to Kong. Also remember Section 4: because <code>booking-v1</code> and <code>booking-v2</code> share one <code>booking-service</code> here, Kong&#39;s <code>prometheus</code> plugin merges their metrics — separate <code>v1</code> vs. <code>v2</code> via backend <code>version</code> metric labels or <code>http-log</code> <code>tries</code>!</p></div>

<p><strong>2. Header-based QA Canary (locked by IP restriction) + Atomic Blue-Green Cutover in Kong 3.9 OSS:</strong></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong-blue-green-header.yml — Kong 3.9 OSS DB-less</span>
<span class="tok-comment"># Because booking-blue and booking-green are separate Kong Services, the prometheus plugin splits them automatically!</span>
_format_version: "3.0"
_transform: true

services:
  - name: booking-blue
    url: http://booking-blue:8080
    retries: 0
    routes:
      <span class="tok-comment"># Public production traffic: swap this route&#39;s parent service to booking-green to cut over!</span>
      - name: bookings-prod-route
        paths: ["/v1/bookings"]
        strip_path: false

  - name: booking-green
    url: http://booking-green:8080
    retries: 0
    routes:
      <span class="tok-comment"># Higher priority than path-only route because it matches header X-Canary: true</span>
      - name: bookings-qa-canary-route
        paths: ["/v1/bookings"]
        headers:
          X-Canary: ["true"]
        strip_path: false
        plugins:
          <span class="tok-comment"># Block public Internet callers from spoofing X-Canary: true into unreleased Green.</span>
          <span class="tok-comment"># (You can also protect this route with key-auth + acl allow: ["qa-internal"].)</span>
          - name: ip-restriction
            config:
              allow:
                - 127.0.0.1
                - 10.0.0.0/8
                - 172.16.0.0/12  <span class="tok-comment"># Local Docker Compose bridge NAT (host curl enters as 172.17-31.x.x); remove in prod!</span></code></pre>

<p><strong>3. Applying each config atomically, testing sticky canary + rollback, then loading Blue-Green for QA smoke tests (<code>curl</code> + <code>deck</code>):</strong></p>

<pre><code class="language-bash"><span class="tok-comment"># --- Scenario A: Weighted Canary (kong-canary-weighted.yml) ---</span>
<span class="tok-comment"># Step 1: Validate syntax before touching Kong (never push unvalidated YAML!)</span>
deck file validate kong-canary-weighted.yml

<span class="tok-comment"># Step 2: Load DB-less config atomically via local-only Admin API (127.0.0.1:8001)</span>
curl -sS -X POST http://127.0.0.1:8001/config -F config=@kong-canary-weighted.yml

<span class="tok-comment"># Step 3: Verify sticky consumer routing (key-auth resolves consumer student-nghia -&gt; always hits same version)</span>
KEY_KHANH=key-khanh-01
curl -i -H "x-api-key: $KEY_KHANH" http://127.0.0.1:8000/v1/bookings

<span class="tok-comment"># Step 4: Emergency canary rollback — flip v2 weight to 0 in Git/YAML and re-POST /config</span>
sed &#39;s/weight: 5/weight: 0/&#39; kong-canary-weighted.yml &gt; kong-rollback.yml
curl -sS -X POST http://127.0.0.1:8001/config -F config=@kong-rollback.yml

<span class="tok-comment"># --- Scenario B: Header QA Canary &amp; Blue-Green (kong-blue-green-header.yml) ---</span>
<span class="tok-comment"># Step 5: Validate and load the Blue-Green YAML BEFORE sending X-Canary: true!</span>
deck file validate kong-blue-green-header.yml
curl -sS -X POST http://127.0.0.1:8001/config -F config=@kong-blue-green-header.yml

<span class="tok-comment"># Step 6: QA smoke test against Green via header (gated by ip-restriction; no unused token header).</span>
<span class="tok-comment"># Note: host curl into Docker Compose arrives via bridge NAT (172.16.0.0/12). If you tighten allow</span>
<span class="tok-comment"># strictly to 10.0.0.0/8, run curl from a container on the same Docker network instead!</span>
curl -i -H "X-Canary: true" http://127.0.0.1:8000/v1/bookings

<span class="tok-comment"># Public traffic (no X-Canary header) continues hitting booking-blue</span>
curl -i http://127.0.0.1:8000/v1/bookings</code></pre>

<p><em>When you run these commands against a live local <code>kong:3.9</code> container: in Scenario A, <code>POST /config</code> returns <code>HTTP 201 Created</code> and swaps the in-memory balancer without restarting workers; calling <code>/v1/bookings</code> with <code>x-api-key: key-khanh-01</code> authenticates consumer <code>student-nghia</code> via <code>key-auth</code> and consistently hashes to the same upstream version (while missing/invalid keys receive <code>401 Unauthorized</code>); and applying <code>kong-rollback.yml</code> immediately returns 100% of new traffic to <code>booking-v1</code> while in-flight requests finish cleanly. In Scenario B, after loading <code>kong-blue-green-header.yml</code> via <code>POST /config</code>, sending <code>X-Canary: true</code> from an allowed IP (including your host via Docker bridge <code>172.16.0.0/12</code>, or from a container on the same Docker network) lands on <code>booking-green</code> (while any disallowed IP receives <code>403 Forbidden</code> from <code>ip-restriction</code>), and normal requests without the header keep hitting <code>booking-blue</code>.</em></p>

<h3>6. Attacker&#39;s perspective, real incidents, and securing your release channels</h3>
<p>Safe release mechanics create a brand-new attack surface at the front door if you treat canary headers and automated rollback loosely:</p>
<div class="callout danger">
  <p><strong>Two real-world attacks targeting API Gateway canary &amp; blue-green setups:</strong></p>
  <ul>
    <li><strong>Unauthenticated Canary Header Spoofing (OWASP API8:2023 — Security Misconfiguration &amp; API9:2023 — Improper Inventory Management):</strong> Suppose a developer exposes <code>X-Canary: true</code> on the public Internet so QA can test an unreleased <code>booking-v2</code> (which may still have a relaxed rate limit, verbose stack traces, or an experimental endpoint). Attackers routinely fuzz common staging headers (<code>X-Canary</code>, <code>X-Beta</code>, <code>X-Env: staging</code>) or inspect mobile app bundles. Without stripping untrusted <code>X-Canary</code> at the reverse proxy/CDN in front of Kong, isolating QA on an internal-only listener, or enforcing <code>ip-restriction</code> / <code>key-auth</code> + <code>acl</code> directly on the QA route, any stranger on the Internet can force-route straight into your half-baked Green environment (defended live in Demo 2 Phase 2!).</li>
    <li><strong>Canary Poisoning / Forced-Rollback DoS:</strong> Suppose your CI/CD pipeline automatically rolls back a critical security patch whenever the canary branch sees an elevated error rate, and your rule mistakenly includes <code>4xx</code> errors or allows unauthenticated attackers to target the canary via a public header. An attacker can intentionally flood the canary with invalid payloads to trip your automated rollback loop over and over — pinning production onto the old vulnerable <code>v1</code> indefinitely!</li>
  </ul>
</div>

<p><strong>Lesson from a famous configuration outage:</strong> In the <strong>Meta/Facebook outage on 04/10/2021</strong> (detailed on <code>engineering.fb.com</code>), a routine maintenance command accidentally severed backbone network connectivity — and an audit tool designed to stop bad changes had a bug that failed to prevent the rollout. That exact lesson scales down to your API Gateway: <strong>a gateway config reload (<code>POST /config</code> or <code>deck gateway sync</code>) is itself a release!</strong> Pushing an unvalidated <code>kong.yml</code> directly to 100% of production nodes can break routing for every service at once (explored further in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1</a>). Always validate <code>kong.yml</code> in CI, test on staging first, and canary-rollout gateway config changes too!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 3 — trusting client-supplied <code>X-Canary</code> headers on the public Internet, trying to strip them with Kong&#39;s <code>request-transformer</code>, or keeping a stale "old Blue" container running forever with unpatched secrets.</strong> Never trust a raw canary header from an untrusted browser or mobile client — and do <em>not</em> rely on Kong&#39;s <code>request-transformer</code> plugin to strip <code>X-Canary</code> before routing! In Kong 3.9, Route matching (such as <code>headers: { X-Canary: ["true"] }</code>) executes <em>before</em> plugins run in the <code>access</code> phase, and <code>request-transformer</code> does not support conditional "keep only if from VPN/ACL" rules — so Kong has already routed the request to <code>booking-green</code> before <code>request-transformer</code> runs. Instead, strip client-supplied <code>X-Canary</code> at the <strong>reverse proxy or CDN standing in front of Kong</strong> (such as Nginx or Cloudflare), OR move the QA route onto a <strong>dedicated internal-only listener</strong>, OR enforce access directly on the QA route using <code>ip-restriction</code> or <code>key-auth</code> + <code>acl</code>. Equally important: after Blue-Green cutover succeeds and stabilizes (for example, after 24 hours), <strong>shut down and remove old Blue</strong> — leaving old unpatched versions accessible on an old route or port is textbook OWASP API9:2023 (Improper Inventory Management).</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lock QA Canary Routes</div><div class="lz-nsub">Strip client <code>X-Canary</code> at the reverse proxy/CDN in front of Kong, isolate QA on an internal listener, or block directly on the route with <code>ip-restriction</code> / <code>key-auth</code> + <code>acl</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Expand-and-Contract DB Schema</div><div class="lz-nsub">Never pair a breaking SQL migration or Redis schema change with a canary/blue-green deploy so rolling Kong back to <code>v1</code> always works cleanly.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Per-Version Telemetry &amp; Sample Floor</div><div class="lz-nsub">Slice <code>5xx</code> and <code>p95</code> by upstream target/version (ignoring <code>4xx</code>/<code>429</code> noise), require a minimum sample count, and write abort thresholds before deploying.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Validate Config + Decommission Old Blue</div><div class="lz-nsub">Run <code>deck file validate</code> in CI, apply via GitOps, drain in-flight requests on cutover, and retire old Blue once the rollback window closes.</div></div></div>
</div>

<h3>How teams do this in production</h3>
<ul>
  <li><strong>Canary weights and Blue-Green pointers live in Git, reviewed like code:</strong> Teams do not ssh into production to hack weights by hand during calm hours. Weight steps (<code>0 &rarr; 5 &rarr; 25 &rarr; 50 &rarr; 100</code>) or Blue/Green swaps are stored in Git (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>), validated on staging first, and synced via CI/CD (<code>deck gateway sync</code> or automated progressive delivery tools — you will study Kubernetes-level canary/blue-green controllers in <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">Kubernetes 2.3</a> and automated canary analysis at scale in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">Operating Systems at Scale 4.3</a> once those courses open in full).</li>
  <li><strong>Written rollback criteria BEFORE pressing deploy:</strong> Every release ticket lists explicit quantitative gates before traffic shifts — for example, <em>"hold 5% for 15 minutes; abort immediately if <code>v2</code> 5xx &gt; 1% or <code>v2</code> p95 &gt; 2× <code>v1</code> p95"</em>. Emergency rollback is a pre-tested one-command revert to the last known-good Git commit or <code>weight: 0</code>.</li>
  <li><strong>Keep Admin API locked off the public Internet:</strong> Because <code>POST /config</code> can reroute 100% of traffic in a millisecond — and open-source <code>kong:3.9</code> does <em>not</em> include built-in Admin API authentication or RBAC (RBAC belongs to Kong Enterprise) — Kong&#39;s Admin API (<code>127.0.0.1:8001</code>) must stay strictly inside a private network/VPN or behind an authenticating/mTLS reverse proxy in front of <code>:8001</code> so only the CI/CD pipeline can reach it (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>).</li>
  <li><strong>Pair traffic splitting with graceful shutdown and circuit breakers:</strong> When draining <code>weight: 0</code>, the backend waits for in-flight requests to finish on <code>SIGTERM</code> before exiting; and if a canary target crashes hard, Kong&#39;s passive health checks + circuit breakers (covered next in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Lesson 6.3</a>) evict it automatically within seconds.</li>
  <li><strong>No dual-deploy races:</strong> Remember <code>cuongthai.com</code>&#39;s real <strong>03/07/2026</strong> and <strong>19–20/08/2026</strong> incidents where overlapping release runs raced each other! Production teams enforce a single serialized release lock per service so two engineers can never push conflicting canary weights at the same time.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Compare Blue-Green deployment and Canary release at the API Gateway. When would you pick one over the other?"</strong>
    <p><em>Model answer:</em> Blue-Green runs two full environments (Blue = live, Green = new), lets QA verify Green at 0% public traffic, and switches 100% of traffic atomically at the gateway — giving instant rollback by flipping back to Blue, at the cost of 2× compute capacity and exposing 100% of users at once after cutover. Canary keeps <code>v1</code> serving 95% and sends only 5% (then 25%, 50%, 100%) to <code>v2</code>, capping blast radius under real production traffic while needing far less extra capacity. Pick Blue-Green for smaller services or releases that require every user to see the same version simultaneously; pick Canary for high-traffic or risky backend changes where load-dependent bugs might appear.</p>
    <p><em>Follow-up "why" question:</em> "Why can&#39;t you just kill the old Blue container the exact millisecond you flip traffic to Green?"</p>
    <p><em>Common mistake:</em> Saying "Blue-Green has zero bugs because QA tested it" — forgetting that staging/synthetic tests rarely reproduce full production traffic concurrency.</p>
  </li>
  <li><strong>[1–2 years] "We deployed a 5% canary in Kong OSS using weighted round-robin, and users complain the booking page randomly switches between old and new UI/fields when they click Next. How do you fix this without buying Kong Enterprise?"</strong>
    <p><em>Model answer:</em> Weighted round-robin splits traffic per request, so one user&#39;s multi-step session bounces randomly between <code>v1</code> and <code>v2</code>. In open-source <code>kong:3.9</code> (without the paid Enterprise <code>canary</code> plugin), switch the Upstream algorithm to <code>consistent-hashing</code> with <code>hash_on: consumer</code> (or <code>hash_on: header</code> on a verified <code>X-User-Id</code>/<code>X-Tenant-Id</code>) while keeping target weights <code>95</code> and <code>5</code>. Now every user hashes deterministically onto one version across all clicks — and for QA testing before 5%, add a higher-priority Route matching <code>headers: { X-Canary: ["true"] }</code> protected by <code>ip-restriction</code> or internal auth.</p>
    <p><em>Follow-up "why" question:</em> "Why is hashing on client IP a bad choice for sticky canary routing on a university campus or behind Cloudflare?"</p>
    <p><em>Common mistake:</em> Suggesting Kong&#39;s Enterprise <code>canary</code> plugin without realizing it is paid, or putting sticky session state inside local Node.js memory.</p>
  </li>
  <li><strong>[2–3 years] "Our 5% canary had a 50% crash rate on <code>v2</code>, yet our gateway alert (<code>5xx &gt; 5%</code>) never fired — so the team promoted <code>v2</code> to 100% and caused a major outage. Why did that happen, and how do you design a real canary gate?"</strong>
    <p><em>Model answer:</em> At 5% traffic, a 50% error rate on <code>v2</code> produces only <code>2.5%</code> total errors across the route — hiding completely underneath a 5% global alert! A proper canary gate must slice metrics <strong>by upstream target/version</strong> (remembering that Kong OSS&#39;s <code>prometheus</code> plugin labels by <code>service</code>/<code>route</code> rather than target, so you pull per-version metrics from backend <code>version</code> labels, <code>http-log</code> <code>tries</code>, or separate Kong Services), compare <code>v2</code> directly against baseline <code>v1</code> running at the same time (checking both <code>5xx</code> error delta and <code>p95</code> tail latency), exclude <code>4xx</code>/<code>429</code> client noise, and enforce a minimum sample floor before deciding to promote or automatically flip <code>v2</code> weight back to <code>0</code>.</p>
    <p><em>Follow-up "why" question:</em> "What happens if an attacker discovers your canary header and floods it with malformed requests that return <code>400</code> — should your gate roll back?"</p>
    <p><em>Common mistake:</em> Lowering the global route 5xx threshold to 0.5% instead of splitting metrics per version (which just creates massive alert fatigue on normal days).</p>
  </li>
  <li><strong>[Senior 3+ years] "Your gateway rolled back a failing canary from 25% to 0% in under 1 second, yet <code>v1</code> immediately started throwing <code>500</code> errors too. What went wrong, and how do you architect zero-downtime releases end-to-end?"</strong>
    <p><em>Model answer:</em> Gateway traffic rollback is only stateless routing — it fails whenever <code>v2</code> mutated shared state incompatibly (for example, a SQL migration that dropped/renamed a column <code>v1</code> queries, or a new Redis cache/JWT payload shape <code>v1</code> cannot deserialize). End-to-end safe releases enforce <strong>Expand-and-Contract</strong> schema evolution (always backward-compatible with <code>N-1</code>), versioned cache keys (e.g., <code>booking:v2:...</code>), strict decoupling of DB migrations from code flips, serialized release locks, and tested rollback drills on staging.</p>
    <p><em>Follow-up "why" question:</em> "How do you safely handle a breaking change to an asynchronous queue message format when <code>v1</code> and <code>v2</code> workers consume the same queue during a canary?"</p>
    <p><em>Common mistake:</em> Treating rollback as "just reverting the Docker tag or Kong YAML" without mentioning database schema, cache serialization, and message-contract backward compatibility.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p>Run all three scripts in <code>chay/api-gateway-6-2-canary/</code> on your laptop (Node 22+), then make two targeted experiments to verify every mechanic with your own eyes:</p>
  <ol>
    <li>Run <code>node chay/api-gateway-6-2-canary/01-canary-trong-so-va-sticky.mjs</code>. Confirm Part A hits exact <code>95/5</code>, <code>75/25</code>, and <code>0/100</code> ratios, Part B shows <code>student-nghia</code> flickering under Random vs. locked to <code>v1</code> under Sticky, and Part C shows <code>0</code> users dropped back to <code>v1</code> when ramping <code>10% &rarr; 30%</code>. Next, change <code>state.canaryWeight = 60</code> in Part B and re-run — confirm <code>student-nghia</code> (bucket <code>55</code>) flips cleanly and stays 100% locked to <code>v2</code> across all 6 requests.</li>
    <li>Run <code>node chay/api-gateway-6-2-canary/02-dinh-tuyen-header-va-blue-green.mjs</code>. Inspect all four phases: QA reaching Green at 0% public impact, attacker spoofing stripped back to Blue, in-flight Blue request finishing with <code>HTTP 200</code> after the <code>0.001 ms</code> cutover, and instant rollback recovering from Green&#39;s <code>HTTP 500</code>.</li>
    <li>Open <code>chay/api-gateway-6-2-canary/03-giam-sat-va-tu-dong-quay-lui.mjs</code> and run it once to observe Stage 2 catching <code>v2_5xx = 50.0%</code> despite global 5xx being only <code>2.50%</code>. Then simulate a <strong>pure latency regression</strong> (no crashes!): in Stage 2, set <code>v2Behavior.failEvery = 0</code> while keeping <code>v2Behavior.extraDelayMs = 45</code>. Re-run and verify the Canary Gate STILL triggers <code>BREACH</code> and rolls back automatically on <code>v2_p95 &gt;&gt; v1_p95</code> alone!</li>
    <li>Draft a 4-line <strong>Canary Rollback Policy</strong> for your <strong>LabFlow</strong> project (or capstone topic) to reuse in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-4-lab">Lab 6</a>: (a) ramp schedule (e.g., <code>0% QA &rarr; 5% &rarr; 25% &rarr; 100%</code>), (b) sticky hash key (<code>X-User-Id</code> or <code>consumer</code>), (c) numeric <code>5xx</code> and <code>p95</code> abort thresholds + minimum sample count, and (d) your Expand-and-Contract DB rule.</li>
  </ol>
  <p><strong>Done when:</strong> All 3 scripts exit 0 cleanly on your machine; your Demo 1 edit proves <code>student-nghia</code> moves monotonically to <code>unique: v2</code> at 60%; your Demo 3 latency-only edit still triggers <code>AUTO-ROLLBACK v2 weight 5 -&gt; 0</code> with <code>v2_5xx = 0.0%</code>; and your 4-line LabFlow Canary Policy is saved for Lab 6.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Canary Release</span><span class="v">Gradually shifting a small slice of real production traffic (e.g., 5% &rarr; 25% &rarr; 100%) to a new service version while watching per-version metrics.</span></div>
  <div class="kv"><span class="k">Blue-Green Release</span><span class="v">Running two complete production environments side by side (Blue = live, Green = new) and flipping 100% of traffic atomically at the gateway.</span></div>
  <div class="kv"><span class="k">Upstream Target Weight</span><span class="v">An integer (0–65535) in Kong OSS controlling what share of traffic each backend target receives — setting <code>weight: 0</code> drains a target immediately.</span></div>
  <div class="kv"><span class="k">Sticky Cohort Assignment</span><span class="v">Deterministically mapping each user or consumer to the same release version across requests (via consistent hashing) to eliminate session flickering.</span></div>
  <div class="kv"><span class="k">Header-Based Canary</span><span class="v">Using a higher-priority gateway Route matching a protected header (e.g., <code>X-Canary: true</code>) so QA can test <code>v2</code> at 0% public blast radius.</span></div>
  <div class="kv"><span class="k">Canary Gate</span><span class="v">Quantitative pass/fail criteria comparing <code>v2</code> vs. baseline <code>v1</code> (5xx rate, p95 latency, minimum sample floor) before promoting or rolling back.</span></div>
  <div class="kv"><span class="k">Expand-and-Contract</span><span class="v">A multi-step backward-compatible database migration pattern ensuring old <code>v1</code> and new <code>v2</code> can safely share the same database during canary and rollback.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>The API Gateway turns risky 100% container swaps into controlled releases: <strong>Blue-Green</strong> for atomic environment flips with instant fallback, and <strong>Canary</strong> (<code>5% &rarr; 25% &rarr; 100%</code>) to cap blast radius under real production traffic.</li>
  <li>Kong&#39;s official <code>canary</code> plugin belongs to Kong Enterprise (paid); in open-source <code>kong:3.9</code>, you achieve full canary and blue-green control using native <strong>Upstream target <code>weight</code></strong>, <strong><code>consistent-hashing</code></strong>, <strong>Route header priority</strong>, and atomic DB-less <code>POST /config</code>.</li>
  <li>Never use un-sticky random weights for multi-step user flows — in Kong OSS, hash on authenticated <code>consumer</code> (via <code>key-auth</code>/<code>jwt</code>) or an edge-verified <code>X-User-Id</code> with <code>consistent-hashing</code> for sticky sessions at a fixed weight with low ramp churn (and use edge/BFF threshold bucketing <code>hash(id) % 100 &lt; pct</code> when you require strict 0%-downgrade monotonicity).</li>
  <li>Never rely on Kong&#39;s <code>request-transformer</code> to strip <code>X-Canary</code> before routing (Route matching runs first) — strip client <code>X-Canary</code> at the reverse proxy/CDN in front of Kong, isolate QA on an internal listener, or protect the QA route directly with <code>ip-restriction</code> or <code>key-auth</code> + <code>acl</code>.</li>
  <li>Never judge a 5% canary from global route 5xx (a 50%-broken canary looks like just 2.5% overall!) — and since Kong OSS&#39;s <code>prometheus</code> plugin labels by <code>service</code>/<code>route</code> rather than upstream target, split <code>v2</code> vs. <code>v1</code> metrics using backend <code>version</code> labels, <code>http-log</code> <code>tries</code>, or separate Kong Services with a minimum sample floor.</li>
  <li>Instant gateway rollback (&lt; 1 s) only works when shared state stays backward-compatible — always pair canary/blue-green deploys with <strong>Expand-and-Contract</strong> database migrations and graceful in-flight draining.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Official Documentation</span><span class="lc-sub">Reference for Upstreams, Targets, weights, consistent-hashing, Route header priority, and Enterprise vs. OSS plugin differences.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong DB-less &amp; Declarative Configuration</span><span class="lc-sub">How Kong swaps declarative YAML atomically in memory via POST /config without restarting workers or dropping in-flight requests.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">decK — Declarative Configuration CLI for Kong</span><span class="lc-sub">Validate YAML in CI (deck file validate), diff canary weight changes, and sync gateway configs safely via GitOps.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Covers API8:2023 (Security Misconfiguration) and API9:2023 (Improper Inventory Management — why exposed canary routes and forgotten Blue environments are risky).</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Details of the October 4, 2021 Outage</span><span class="lc-sub">Official postmortem showing why configuration changes themselves need validation, guardrails, and gradual rollouts.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.2 · Versioning và phát hành an toàn</span>
<h2>Phát hành canary và blue-green ở tầng API Gateway: mở 5% lưu lượng trước, định tuyến QA theo header và quay lui trong tích tắc</h2>
<p class="lead">Ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">Bài 6.1</a>, bạn đã giữ hợp đồng API cũ và mới chạy song song bằng versioning. Nhưng ngay cả khi hợp đồng API <em>không</em> đổi — bạn chỉ tối ưu lại một câu truy vấn Spring Boot, nâng cấp Prisma hay sửa logic đặt phòng của LabFlow — việc thay đồng loạt 100% container production cùng một lúc vẫn có thể đánh sập toàn bộ người dùng chỉ vì một lỗi nhỏ. Vì API Gateway đứng ngay một cửa vào duy nhất của hệ thống, nó đóng vai <strong>van điều tiết lưu lượng chính xác</strong>: giữ <strong>0%</strong> ảnh hưởng tới khách thật trong khi QA kiểm thử bản mới qua một header được bảo vệ, mở dần <strong>5% &rarr; 25% &rarr; 100%</strong> có bám người dùng (<strong>phát hành canary — canary release</strong>), hoặc tráo tức thì giữa hai môi trường song song (<strong>phát hành xanh-lam — blue-green release</strong>) và <strong>quay lui (rollback)</strong> trong tích tắc ngay khi chỉ số của riêng bản mới vượt ngưỡng an toàn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-3-xanh-lam">Deploy VPS 3.3 (Xanh-lam: cùng lần deploy đó, không cái nào hỏng)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-1-trao-ngay-tho-ton-bao-nhieu">Deploy VPS 3.1 (Đo chi phí bước tráo ngây thơ)</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">Gỡ lỗi có phương pháp 10.3 (Feature flag, công tắc ngắt, canary và rollback)</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3 (Rollback trong CI/CD)</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-6-deploy-hong-quay-lui">Node.js 17.6 (Khi deploy nói dối: build cũ, smoke test, quay lui)</a>: bạn đã biết cách tráo container trên một VPS, tắt tiến trình êm không làm đứt kết nối và quy trình quay lui cơ bản ở CI/CD. Bài này KHÔNG giảng lại các nền tảng đó — mà đi sâu hoàn toàn vào <strong>điều khiển phát hành ngay ở tầng API Gateway (Kong 3.9 OSS)</strong>: chia 5% lưu lượng canary bằng trọng số target trên Upstream mà không cần plugin trả phí, chặn lỗi nhấp nháy phiên người dùng bằng băm dính (sticky hashing), định tuyến QA nội bộ theo header có chống giả mạo từ Internet, so sánh chỉ số canary theo từng phiên bản để tự động quay lui, và né cái bẫy lớn nhất khiến rollback thất bại là schema cơ sở dữ liệu.</p></div>

<h3>1. Vì sao điều phối phát hành ngay ở Gateway? So Canary, Blue-Green và Tráo tại chỗ</h3>
<p>Quay lại liên tưởng quen thuộc về toà nhà văn phòng nhiều công ty. Giả sử công ty Đặt phòng ở tầng 4 vừa huấn luyện xong một ca nhân viên mới (<strong><code>booking-service v2</code></strong>) làm việc theo quy trình nhanh hơn. Nếu quầy lễ tân ở sảnh (<strong>API Gateway</strong>) cho toàn bộ ca cũ nghỉ lúc 9 giờ sáng rồi đẩy 100% khách vào ca mới, chỉ cần quy trình mới sót một bước là cả toà nhà tắc nghẽn! Thay vào đó, lễ tân có hai cách đổi ca an toàn hơn nhiều:</p>
<ul>
  <li><strong>Phát hành canary (Canary release — mở van lưu lượng từ từ):</strong> Giữ ca cũ đã chạy ổn định (<code>v1</code>) tiếp <strong>95%</strong> khách, chỉ rẽ <strong>5%</strong> khách sang ca mới (<code>v2</code>) — lấy tên từ con chim hoàng yến thợ mỏ mang xuống hầm để phát hiện khí độc sớm trước khi cả đoàn đi vào. Lễ tân theo dõi tỉ lệ lỗi và thời gian xử lý của riêng <code>v2</code> đặt cạnh <code>v1</code>; nếu sạch sẽ thì mới nới dần <code>25% &rarr; 50% &rarr; 100%</code>. Có bất kỳ mùi lạ nào thì khoá van về <code>0%</code> ngay trong chưa tới một giây.</li>
  <li><strong>Phát hành blue-green (Blue-green release — hai dây chuyền đầy đủ, một công tắc tráo tức thì):</strong> Mở song song hai quầy đặt phòng đầy đủ như nhau — <strong>Blue</strong> (đang chạy bản thật <code>v1.4.0</code>) và <strong>Green</strong> (bản mới <code>v1.5.0</code> vừa dựng, chưa mở cho khách công khai). Đội QA vào kiểm thử chạy thật trên Green qua một route hoặc header nội bộ với <strong>0% phạm vi ảnh hưởng tới khách thật</strong>. Khi Green xanh hết các phép kiểm, lễ tân gạt đúng một công tắc: <code>100% Blue &rarr; 100% Green</code> tức thì trong lúc những vị khách đang làm dở ở Blue vẫn xử lý xong trọn vẹn. Giữ nguyên Blue đang nóng thêm 15–30 phút để nếu có sự cố chỉ cần gạt công tắc ngược lại là cứu được ngay.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 0 — 0% khách thật</span><span class="lz-t">Smoke test QA qua header</span><span class="lz-d"><code>v2</code> khởi động cạnh <code>v1</code>. 100% khách thật vẫn vào <code>v1</code>; chỉ QA nội bộ có xác thực gửi <code>X-Canary: true</code> mới đi tới <code>v2</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 1 — 5% Canary</span><span class="lz-t">Khoá chặt phạm vi cháy lan</span><span class="lz-d">Gateway đặt trọng số target trên Upstream thành <code>v1=95, v2=5</code>. Dữ liệu thật ngoài đời thử lửa <code>v2</code> trong khi 95% sinh viên vẫn an toàn tuyệt đối.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 — Cửa kiểm chỉ số</span><span class="lz-t">So riêng v2 với nền v1</span><span class="lz-d">Đợi đủ số mẫu tối thiểu rồi so tỉ lệ lỗi <code>5xx</code> và độ trễ <code>p95</code> của riêng <code>v2</code> đặt cạnh bản nền <code>v1</code> (từ hệ quan sát Chương 5).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 — Nới van hay Quay lui</span><span class="lz-t">25% &rarr; 100% hoặc lập tức 0%</span><span class="lz-d">Đạt chuẩn thì nâng trọng số (<code>75:25 &rarr; 50:50 &rarr; 0:100</code>). Vi phạm bất kỳ ngưỡng nào thì kéo trọng số <code>v2</code> về <code>0</code> ngay lập tức — không cần build lại container.</span></div>
</div>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Tráo tại chỗ (In-Place / Big-Bang)</th><th>Blue-Green ở Gateway</th><th>Canary ở Gateway (5% &rarr; 100%)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Phạm vi hỏng nếu có bug (Blast radius)</strong></td><td><strong>100%</strong> người dùng dính ngay lập tức</td><td><strong>100%</strong> sau khi gạt công tắc (nhưng <strong>0%</strong> lúc smoke test Green trước đó)</td><td><strong>5%</strong> (hoặc 1%) bị giới hạn chặt khi thử tải thật</td></tr>
    <tr><td><strong>Chi phí RAM / máy chủ thêm</strong></td><td>Thấp nhất (1× tài nguyên)</td><td><strong>2× tài nguyên</strong> khi giữ cả Blue và Green cùng chạy</td><td>Nhẹ hơn nhiều (1× + thêm 1–2 bản sao canary)</td></tr>
    <tr><td><strong>Tốc độ quay lui (Rollback)</strong></td><td>Chậm (vài phút: kéo lại ảnh cũ, khởi động lại)</td><td><strong>Tức thì (&lt; 1 giây)</strong> — gạt route/trọng số về lại Blue</td><td><strong>Tức thì (&lt; 1 giây)</strong> — đặt target <code>v2</code> về <code>weight: 0</code></td></tr>
    <tr><td><strong>Bắt được lỗi chỉ nổ khi có tải thật?</strong></td><td>Chỉ thấy sau khi cả hệ thống sập</td><td>Chỉ thấy sau khi đã cắt 100% tải sang Green</td><td><strong>Có!</strong> Tải thật ngoài đời đi qua <code>v2</code> tăng dần từng nấc</td></tr>
    <tr><td><strong>Phù hợp nhất với LabFlow / công ty</strong></td><td>Chỉ dùng ở dev/staging, tránh trên production</td><td>Service tải vừa, cần cắt gọn 100% cùng một phiên bản</td><td>API lưu lượng cao, sửa truy vấn DB, tính tiền/đặt phòng nhạy cảm</td></tr>
  </tbody>
</table>

<div class="note-ct"><p><strong>Liên hệ sự cố thật trên <code>cuongthai.com</code>:</strong> Nhớ lại sự cố ngày <strong>18/08/2026</strong> trên <code>cuongthai.com</code>: ảnh Docker backend bị dựng nhầm bằng Dockerfile nền Alpine/musl trong khi engine Prisma cần glibc. Build báo xanh, đẩy lên registry xanh, tráo container cũng xanh — rồi backend rơi vào vòng lặp khởi động lại vô tận, khiến <strong>API trả <code>502 Bad Gateway</code> khoảng bảy phút</strong> cho 100% người dùng! Giờ hãy đặt mình vào vai có cổng Blue-Green hoặc Canary phía trước: bản Green (<code>v2</code>) khởi động cạnh Blue (<code>v1</code>), lập tức trượt kiểm tra sức khoẻ hoặc trượt smoke test qua header ở mức <strong>0% khách thật</strong> — không một sinh viên nào thấy 502! Còn nếu một lỗi tinh vi hơn qua được health check nhưng cứ gặp payload đặt phòng thật là nổ <code>500</code>, phát hành <strong>canary 5%</strong> khoanh thiệt hại lại tối đa 1 trên 20 request và quay lui chỉ trong tích tắc thay vì sập trọn 7 phút.</p></div>

<h3>2. Chia 5% lưu lượng trên Kong 3.9 OSS — và xử lý lỗi "người dùng nhấp nháy phiên bản"</h3>
<p>Trước khi copy cấu hình trên mạng, có một sự thật cực quan trọng về giấy phép bạn phải biết: <strong>plugin <code>canary</code> chính thức của Kong thuộc bản trả phí (Kong Enterprise)</strong>, KHÔNG có trong ảnh mã nguồn mở <code>kong:3.9</code> dùng suốt khoá này! Vậy dùng bản mã nguồn mở thì có làm canary được không? Hoàn toàn được — và rất gọn! Nhớ lại từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Bài 1.2</a>, mỗi Target (máy đích) gắn trong một Upstream của Kong đều có trường trọng số nguyên <code>weight</code> (từ <code>0</code> tới <code>65535</code>):</p>
<ul>
  <li>Muốn chia <strong>5% lưu lượng canary</strong> sang <code>booking-v2</code> và giữ <strong>95%</strong> ở <code>booking-v1</code>, bạn chỉ cần đặt hai target trong cùng một Upstream (<code>booking-upstream</code>) với <code>weight: 95</code> và <code>weight: 5</code>.</li>
  <li>Muốn nới lên <strong>25%</strong>, đổi trọng số thành <code>75</code> và <code>25</code> trong tệp <code>kong.yml</code> rồi nạp nguyên tử qua <code>POST /config</code> (hoặc <code>deck gateway sync</code> từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>).</li>
  <li>Muốn <strong>rút cạn và quay lui (drain &amp; rollback)</strong> tức thì, đặt <code>booking-v2</code> về <code>weight: 0</code> và <code>booking-v1</code> về <code>weight: 100</code>. Kong lập tức ngừng đẩy request mới sang <code>v2</code> trong khi các request đang chạy dở vẫn về đích êm ái!</li>
</ul>

<h4>Vì sao chia ngẫu nhiên 5% theo từng request làm hỏng trải nghiệm — và cách Băm dính theo người dùng (Sticky Hashing) sửa triệt để</h4>
<p>Khoan đã: chuyện gì xảy ra nếu bạn để mặc định <code>round-robin</code> (hoặc tung đồng xu ngẫu nhiên theo từng request) ở tỉ lệ <code>95:5</code> khi một sinh viên đang đặt phòng trên LabFlow? Request 1 (<code>GET /v1/rooms</code>) vào <code>v1</code>; Request 2 (<code>POST /v1/bookings/draft</code>) nhảy sang <code>v2</code>; Request 3 (<code>POST /v1/bookings/confirm</code>) lại bật ngược về <code>v1</code>! Chỉ cần <code>v2</code> trả thêm một trường mới, sắp xếp danh sách hơi khác, hay đổi định dạng mã nháp mới của <code>v2</code>, giao diện của bạn ấy sẽ <strong>nhấp nháy nhảy qua nhảy lại giữa bản cũ và bản mới</strong> — còn đội hỗ trợ kỹ thuật phát điên vì khách bấm F5 một cái là lỗi tự biến mất!</p>
<p>Cách giải quyết gọn gàng ở tầng API Gateway là <strong>phân nhóm dính có tính quyết định (sticky / deterministic cohort assignment)</strong>:</p>
<ul>
  <li>Thay vì tung đồng xu mỗi lần có request, gateway lấy một định danh ổn định và <em>đã được tin cậy</em> — tốt nhất là <strong>Consumer ID</strong> đã xác thực qua plugin <code>key-auth</code> hoặc <code>jwt</code> của Kong (Chương 2), hoặc một header như <code>X-User-Id</code> / <code>X-Tenant-Id</code> đã được lớp reverse proxy / xác thực đứng <em>trước Kong</em> xoá giá trị từ client rồi ghi đè lại từ phiên đã kiểm chứng.</li>
  <li>Trong <strong>Kong 3.9 OSS</strong>, bạn đặt <code>algorithm: consistent-hashing</code> (thuật toán băm nhất quán) trên Upstream kèm <code>hash_on: consumer</code> (lựa chọn an toàn mặc định khi Kong trực tiếp xác thực người gọi) — hoặc <code>hash_on: header</code> + <code>hash_on_header: X-User-Id</code> chỉ khi đứng sau proxy biên tin cậy — cùng <code>hash_fallback: none</code> (rơi về round-robin có trọng số nếu là khách ẩn danh), đi với trọng số target <code>95</code> và <code>5</code>.</li>
  <li>Vì thuật toán <code>consistent-hashing</code> của Kong dùng <strong>vòng Ketama</strong> trải số điểm (slot) tỉ lệ thuận với <code>weight</code> của từng target, khoảng <strong>5% số người dùng</strong> sẽ bám cố định vào <code>v2</code> suốt <em>mọi request liên tiếp</em> ở mức trọng số hiện tại, còn <strong>95%</strong> kia ở yên tại <code>v1</code> — chấm dứt cảnh nhấp nháy phiên. Khi bạn nới trọng số <code>v2</code> (vd <code>5 &rarr; 25</code>), vòng Ketama giúp giảm thiểu xáo trộn, nhưng vì các điểm trên vòng được phân bổ lại nên một tỉ lệ nhỏ người dùng đang ở <code>v2</code> vẫn có thể bị đẩy ngược về <code>v1</code>. Nếu sản phẩm đòi hỏi <strong>tính đơn điệu tuyệt đối</strong> (đúng 0 người dùng từ <code>v2</code> bị tụt ngược về <code>v1</code> khi nới <code>10% &rarr; 30%</code>), hãy dùng cơ chế <strong>phân ngưỡng theo ô (threshold bucketing: <code>hash(userId) % 100 &lt; canaryPct</code>)</strong> ở tầng edge/BFF hoặc bộ định tuyến canary/feature-flag chuyên biệt (chứng minh chạy thật ở Demo 1 Phần C bên dưới).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — tưởng Kong mã nguồn mở có sẵn plugin <code>canary</code> trả phí, hoặc chia trọng số không dính cho luồng nhiều bước.</strong> Hai lỗi kinh điển khi mới làm canary: (1) Copy đoạn YAML chứa <code>name: canary</code> trên blog dán vào <code>kong:3.9</code> bản mã nguồn mở sẽ bị Kong từ chối ngay vì plugin <code>canary</code> chỉ có ở bản Kong Enterprise trả phí — trên bản OSS hãy dùng trực tiếp <code>weight</code> của Target trên Upstream kết hợp độ ưu tiên header trên Route! (2) Ngay cả khi dùng <code>weight</code> chuẩn, nếu để <code>round-robin</code> không dính cho luồng đặt phòng/thanh toán nhiều bước, cùng một người dùng sẽ bị nhảy qua nhảy lại giữa <code>v1</code> và <code>v2</code> (chứng minh ở Demo 1 Phần B: <code>student-nghia</code> nhảy <code>v1 &rarr; v2 &rarr; v1</code>). Hãy bật <code>consistent-hashing</code> theo <code>consumer</code> đã xác thực (hoặc <code>X-User-Id</code> đã kiểm chứng ở proxy biên) mỗi khi phiên làm việc cần nhất quán phiên bản, và nhớ <code>slots</code> (mặc định <code>10000</code>) quyết định độ mịn vòng Ketama (còn tính đơn điệu tuyệt đối 0 người tụt về <code>v1</code> khi đổi tỉ lệ cần phân ngưỡng ở tầng edge/BFF).</p></div>

<h3>3. Định tuyến theo Header / Nhóm người dùng — và chạy Blue-Green ngay tại Gateway</h3>
<p>Trước khi cho dù chỉ 5% sinh viên thật chạm vào bản mới, các đội kỹ thuật chuyên nghiệp luôn chạy <strong>Bước 0 (0% phạm vi ảnh hưởng công khai)</strong>: bật <code>v2</code> (hoặc <code>Green</code>) chạy ngay trên production với đúng cơ sở dữ liệu và Redis thật, nhưng chỉ cho phép <strong>QA nội bộ, lập trình viên hoặc nhóm người dùng đăng ký thử nghiệm (beta cohort)</strong> đi vào bản đó.</p>
<p><strong>Kong 3.9 OSS</strong> định tuyến riêng theo header hoặc nhóm thử nghiệm thế nào mà không cần sửa code ứng dụng? Bằng cách tận dụng <strong>thứ tự ưu tiên khớp Route</strong> bạn đã học ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1</a>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Ưu tiên 1 — Route QA / Beta theo Header</span><span class="lz-v">Khớp <code>paths: ["/v1/bookings"]</code> <strong>VÀ</strong> <code>headers: { X-Canary: ["true"] }</code> (kèm lớp chặn IP hoặc xác thực nội bộ). Kong luôn ưu tiên Route có điều kiện <code>headers</code> cao hơn Route chỉ có <code>paths</code>, dẫn thẳng QA vào <code>booking-green</code> (hoặc <code>booking-v2</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Ưu tiên 2 — Route Production công khai</span><span class="lz-v">Chỉ khớp <code>paths: ["/v1/bookings"]</code> (không có header canary). Trỏ sang <code>booking-blue</code> (với Blue-Green) hoặc <code>booking-upstream</code> mang trọng số <code>v1=95 / v2=5</code> (với Canary).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 — Cụm Upstream &amp; Kiểm tra sức khoẻ</span><span class="lz-v">Active + passive health check (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Bài 1.2</a>) loại ngay bản sao Green hoặc Canary đang chết vòng lặp trước khi kịp trả <code>502</code> ra ngoài.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 — Chuyển mạch nguyên tử &amp; Rút cạn</span><span class="lz-v">Ở chế độ DB-less của Kong, <code>POST /config</code> tráo con trỏ Route hoặc trọng số target nguyên tử trong RAM trong vài mili-giây mà không làm đứt các request đang chạy dở trên container cũ.</span></div>
</div>

<p><strong>Nếu muốn mở thử theo nhóm người dùng cụ thể (ví dụ "chỉ nhân viên nội bộ" hoặc "chỉ 3 phòng lab đối tác Pro Beta") thì làm sao?</strong> Ngoài thực tế có hai cách rất gọn:</p>
<ol>
  <li><strong>Gắn nhãn nhóm ở biên sau khi xác thực:</strong> Sau khi kiểm JWT hoặc API key, lớp reverse proxy / xác thực biên (hoặc BFF tin cậy) đứng <em>trước Kong</em> xoá sạch mọi header giả mạo từ bên ngoài gửi vào rồi tự đóng dấu header phân nhóm đã kiểm chứng (vd <code>X-Release-Channel: beta</code>), sau đó Kong khớp đúng header đó để dẫn cả nhóm beta vào <code>v2</code>.</li>
  <li><strong>Tên miền beta riêng hoặc băm theo Consumer:</strong> Với đối tác thử nghiệm bên ngoài (chẳng hạn 3 phòng lab thử endpoint nhận dữ liệu IoT mới của LabFlow), gắn một Route riêng theo tên miền (<code>beta-api.labflow.local</code>) trỏ sang <code>v2</code>, hoặc dùng <code>consistent-hashing</code> với <code>hash_on: consumer</code> để mỗi đối tác luôn đi vào ổn định một phiên bản.</li>
</ol>

<p><strong>Chuyện gì xảy ra nếu một request đang chạy dở trên Blue đúng lúc bạn gạt Blue &rarr; Green?</strong> Đây là ưu điểm cực sướng của reverse proxy HTTP và Kong: việc gạt con trỏ sang Green (hay hạ Blue về <code>weight: 0</code>) <strong>chỉ áp dụng cho các request mới đến</strong>. Những request HTTP đã chuyển vào Blue trước đó vẫn bám nguyên kết nối với Blue tới khi Blue trả lời xong (chứng minh chạy thật ở Demo 2 Pha 3 bên dưới!). Bạn chỉ cần chờ số kết nối đang chạy trên Blue tụt về 0 (rút cạn êm — graceful draining, khoảng 15–30 giây) rồi mới tắt container Blue nếu cần.</p>

<h3>4. Quay lui (Rollback): cửa kiểm bằng số liệu, tráo tức thì và Cái bẫy Schema Cơ sở dữ liệu</h3>
<p>Phát hành canary mà không có <strong>tiêu chí quay lui viết sẵn bằng con số</strong> thì chẳng khác nào đánh bạc chậm. Khi một lập trình viên mới mở canary 5% rồi chỉ nhìn vào bảng tổng của cả route trên Grafana, một cái bẫy toán học chết người lập tức xuất hiện — hãy nhìn đúng hiện tượng chạy thật ở Demo 3 Chặng 2 bên dưới:</p>
<ul>
  <li>Giả sử <code>booking-v2</code> dính bug cực nặng: <strong>50% số request đi vào nó chết với mã <code>HTTP 500</code></strong>, đồng thời độ trễ <code>p95</code> tăng vọt gấp 10 lần (từ <code>4.6 ms</code> lên <code>50.9 ms</code>)!</li>
  <li>Nhưng vì <code>v2</code> chỉ nhận <strong>5%</strong> tổng lưu lượng (20 trên 400 request), tổng lỗi <code>5xx</code> tính trên cả route chỉ là <code>10 / 400 = 2.50%</code>!</li>
  <li>Nếu luật cảnh báo của bạn chỉ canh <em>tổng 5xx toàn route &gt; 5%</em> (từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-4-canh-bao">Bài 5.4</a>), <strong>màn hình giám sát vẫn xanh mướt</strong> — bạn tưởng nhầm "canary chạy ngon quá!", tự tin đẩy lên 100%, và lập tức làm nổ <code>500</code> cho một nửa toàn bộ người dùng!</li>
</ul>

<p>Đó là lý do cửa kiểm canary chuẩn production LUÔN tách chỉ số <strong>theo từng phiên bản / từng target upstream</strong> (đặt <code>v2</code> so trực tiếp với nền <code>v1</code> đang chạy cùng đúng một phút đó dưới cùng một hình dạng lưu lượng!):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cửa 1 — Sàn mẫu tối thiểu</span><span class="lz-t">Đủ dữ liệu mới phán</span><span class="lz-d">Bắt buộc <code>v2</code> có đủ số request tối thiểu (vd &ge; 15–50 request hoặc 5–10 phút) để 1 lỗi mạng lẻ không gây quay lui oan và 2 request may mắn không làm đẩy vội.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 2 — Chênh lệch lỗi</span><span class="lz-t">So 5xx của v2 với nền v1</span><span class="lz-d">So tỉ lệ <code>5xx</code> của riêng <code>v2</code> với <code>v1</code> (vd dừng ngay nếu <code>v2_5xx &gt; 2%</code> hoặc <code>v2_5xx &gt; v1_5xx + 1%</code>). Bỏ qua nhiễu <code>400/404/429</code> do client.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 3 — Độ trễ đuôi</span><span class="lz-t">So p95 của v2 với p95 của v1</span><span class="lz-d">Một câu truy vấn ORM mới có thể vẫn trả <code>200 OK</code> nhưng dính lỗi N+1 làm <code>p95</code> tăng gấp ba. Dừng ngay nếu độ trễ đuôi <code>v2</code> tụt hậu rõ so với <code>v1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 4 — Quay lui tức thì</span><span class="lz-t">Kéo trọng số về 0 trước đã</span><span class="lz-d">Vi phạm bất kỳ cửa nào thì lập tức kéo trọng số <code>v2</code> về <code>0</code> (hoặc gạt Route về <code>blue</code>) qua <code>POST /config</code>. Cứu người dùng trong &lt; 1 giây rồi mới bình tĩnh đọc log <code>v2</code>.</span></div>
</div>

<h4>Cách tách thật chỉ số <code>v1</code> và <code>v2</code> khi dùng Kong 3.9 OSS (giới hạn nhãn của plugin Prometheus)</h4>
<p>Có một chi tiết vận hành rất dễ làm người mới vấp ngã khi đưa lý thuyết vào Kong OSS: plugin <strong><code>prometheus</code></strong> tích hợp sẵn của Kong OSS gắn nhãn số request (<code>kong_http_requests_total</code>) và biểu đồ độ trễ (<code>kong_request_latency_ms</code>, <code>kong_upstream_latency_ms</code>) theo <strong><code>service</code></strong> và <strong><code>route</code></strong> (cùng mã trạng thái <code>code</code>, <code>source</code>) — <strong>chứ KHÔNG có nhãn riêng theo từng <code>target</code></strong> bên trong một Upstream! Nghĩa là khi <code>booking-v1:8080</code> và <code>booking-v2:8080</code> nằm chung trong một <code>booking-upstream</code> dưới cùng một Kong Service (<code>booking-service</code>), nhìn vào dashboard Prometheus mặc định của Kong thì chỉ số <code>v1</code> và <code>v2</code> <em>vẫn bị gộp chung thành một đường tổng</em>.</p>
<p>Trong thực tế dùng <strong>Kong 3.9 OSS</strong>, các đội tách số liệu <code>v1</code> và <code>v2</code> thật bằng một trong ba cách sau:</p>
<ol>
  <li><strong>Gắn nhãn <code>version="v1"|"v2"</code> ngay từ metrics/trace của hai service phía sau:</strong> Để chính <code>booking-v1</code> và <code>booking-v2</code> xuất metrics Prometheus HTTP (hoặc trace OpenTelemetry) có gắn nhãn <code>version</code> / <code>release</code> (hoặc nhãn container/deployment). Vì cả hai bản chạy song song sau <code>booking-upstream</code>, truy vấn Grafana/PromQL so thẳng <code>5xx</code> và <code>p95</code> của <code>v2</code> với nền <code>v1</code> mà không cần sửa cấu trúc định tuyến của Kong.</li>
  <li><strong>Tách theo địa chỉ đích từ log truy cập của Kong (<code>http-log</code> / <code>file-log</code>):</strong> Log JSON của Kong ghi sẵn mảng <code>tries</code> (chứa <code>ip</code> và <code>port</code> của từng target upstream đã phục vụ — tương đương <code>upstream_addr</code>) và có thể lưu kèm header phiên bản do backend trả về (vd <code>X-App-Version</code>). Hệ thống log (Loki, ELK hoặc ClickHouse) nhóm chỉ số <code>5xx</code> và <code>p95</code> theo đúng từng target/phiên bản.</li>
  <li><strong>Tách thành 2 Kong Service riêng khi định tuyến theo Route hoặc header từ BFF:</strong> Mỗi khi <code>v1</code> và <code>v2</code> đi qua hai Service riêng (như <code>booking-blue</code> và <code>booking-green</code> trong <code>kong-blue-green-header.yml</code>, hoặc khi tầng edge/BFF tính <code>hash(userId) % 100 &lt; canaryPct</code>, gắn header cohort tin cậy rồi Kong định tuyến sang <code>booking-v2-service</code> riêng), plugin <code>prometheus</code> của Kong tự động tách nhãn <code>service="booking-v1"</code> và <code>service="booking-v2"</code> ngay trên dashboard Kong!</li>
</ol>

<h4>Nguyên nhân số 1 làm rollback ở Gateway THẤT BẠI ngoài đời: Migration cơ sở dữ liệu phá tương thích ngược</h4>
<p>Gạt lưu lượng ngược từ <code>v2</code> về <code>v1</code> ở Kong chỉ mất 1 mili-giây — <strong>CHỈ KHI VÀ CHỈ KHI <code>v1</code> vẫn đọc ghi được bình thường trên cơ sở dữ liệu PostgreSQL và cache Redis dùng chung!</strong></p>
<p>Thử tưởng tượng <code>booking-v2</code> chạy một bản migration Prisma <strong>đổi tên</strong> cột <code>room_name</code> thành <code>lab_title</code> (hoặc <strong>xoá</strong> cột cũ, hoặc đổi cấu trúc JSON lưu trong Redis). Bạn mở 5% canary; <code>v2</code> gặp lỗi nên bạn quay lui Kong về 100% <code>v1</code> trong 1 giây. Ngay lập tức <code>v1</code> chạy câu <code>SELECT room_name FROM bookings</code> — PostgreSQL ném lỗi <code>column "room_name" does not exist</code> — và <strong>CẢ <code>v2</code> LẪN đường lui <code>v1</code> cùng chết một lượt!</strong></p>
<p>Các đội production chặn thảm hoạ này bằng kỷ luật <strong>Mở rộng rồi mới Thu gọn (Expand-and-Contract — tương thích ngược schema)</strong> — không bao giờ gộp thay đổi phá cấu trúc DB vào cùng một đợt phát hành code:</p>
<ol>
  <li><strong>Đợt 1 (Expand — Mở rộng):</strong> Chỉ <em>thêm</em> cột mới <code>lab_title</code> (cho phép null) cạnh cột cũ <code>room_name</code>. Triển khai code ghi song song <em>cả hai</em> cột và đọc ưu tiên <code>lab_title ?? room_name</code>. Cả <code>v1</code> cũ lẫn <code>v2</code> mới đều chạy êm trên đúng một cơ sở dữ liệu — quay lui an toàn 100%!</li>
  <li><strong>Chạy nền lấp dữ liệu (Backfill):</strong> Sao chép dữ liệu các dòng cũ sang cột <code>lab_title</code>.</li>
  <li><strong>Đợt 2 (Đổi đọc sang cột mới):</strong> Triển khai code chỉ đọc <code>lab_title</code> (vẫn giữ nguyên cột <code>room_name</code> cho tới khi ổn định hẳn).</li>
  <li><strong>Đợt 3 (Contract — Thu gọn, vài ngày sau):</strong> Chỉ khi <code>v1</code> đã nghỉ hưu vĩnh viễn và không còn nhu cầu quay lui, mới xoá cột <code>room_name</code>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — chỉ nhìn tổng 5xx của cả route, VÀ chạy migration phá schema DB cùng lúc với đợt phát hành canary.</strong> Hai cái bẫy này đánh sập phát hành an toàn từ hai đầu. Chỉ nhìn tổng 5xx làm che giấu một bản canary 5% hỏng tới 50% đằng sau con số toàn cục tưởng như vô hại <code>2.50%</code> (chứng minh ở Demo 3 Chặng 2!). Trong khi đó, chạy <code>DROP COLUMN</code> hay đổi định dạng khoá Redis dùng chung ngay trong đợt deploy canary/blue-green sẽ phá huỷ hoàn toàn khả năng quay lui tức thì của gateway — vì gạt về <code>v1</code>/<code>Blue</code> là vỡ ngay trên DB đã đổi (giống sự cố thật ngày <strong>03/07/2026</strong> trên <code>cuongthai.com</code> khi schema lệch ảnh gây lỗi <code>500</code>). Luôn tách chỉ số canary theo từng target/phiên bản VÀ tuân thủ Expand-and-Contract mỗi khi hai phiên bản dùng chung một cơ sở dữ liệu.</p></div>

<h3>5. Chạy thử từng bước: 3 demo chạy thật bằng Node.js + cấu hình Kong 3.9 OSS tương ứng</h3>
<p>Giữ nguyên quy tắc tách bạch hai lớp của khoá: lớp 1 là <strong>3 chương trình Node.js 22+ chạy thật</strong> trên <code>127.0.0.1</code> (dải cổng <code>21410–21418</code>, không cần cài gói ngoài) — mọi khối <code>.out</code> bên dưới được chép nguyên văn từ một lần chạy thật trên máy soạn (macOS arm64, <strong>Node v26.8.1</strong> — số mili-giây trên máy bạn sẽ chênh nhẹ); lớp 2 là bộ tệp <strong><code>kong.yml</code> DB-less cho Kong 3.9 OSS</strong> và lệnh <code>curl</code> / <code>deck</code> tương ứng để bạn tự chạy với Docker trên máy mình (ghi rõ chưa chạy trên máy soạn).</p>

<h4>Demo 1 — Nới dần canary theo trọng số (5% &rarr; 25% &rarr; 100%) và so sánh Ngẫu nhiên vs. Băm dính theo người dùng</h4>
<p>Tệp <code>chay/api-gateway-6-2-canary/01-canary-trong-so-va-sticky.mjs</code> dựng gateway mini (<code>:21410</code>) đứng trước <code>booking-v1</code> (<code>:21411</code>) và <code>booking-v2</code> (<code>:21412</code>), đo thật ba chặng trọng số, lỗi nhấp nháy khi chia ngẫu nhiên, và tính bám đơn điệu khi băm theo <code>X-User-Id</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-6-2-canary/01-canary-trong-so-va-sticky.mjs</span>
<span class="tok-comment">// Phân ngưỡng theo ô [0..99] theo user ID (đơn điệu tuyệt đối khi nới tỉ lệ, như ở tầng edge/BFF;</span>
<span class="tok-comment">// còn consistent-hashing vòng Ketama của Kong bám dính ở trọng số cố định và giảm xáo trộn khi đổi weight)</span>
function userBucket(userId) {
  const digest = crypto.createHash(&#39;sha256&#39;).update(&#96;booking-canary:&#36;{userId}&#96;).digest();
  return digest.readUInt32BE(0) % 100;
}

<span class="tok-comment">// Chia vòng tròn 100 ô theo trọng số đều (mô phỏng vòng slot của Upstream trên Kong)</span>
function pickWeightedTarget(canaryWeight) {
  if (canaryWeight &lt;= 0) return &#39;v1&#39;;
  if (canaryWeight &gt;= 100) return &#39;v2&#39;;
  const slot = state.rrCursor % 100;
  state.rrCursor += 1;
  const prev = Math.floor((slot * canaryWeight) / 100);
  const next = Math.floor(((slot + 1) * canaryWeight) / 100);
  return next &gt; prev ? &#39;v2&#39; : &#39;v1&#39;;
}</code></pre>

<p>Chạy <code>node chay/api-gateway-6-2-canary/01-canary-trong-so-va-sticky.mjs</code> — output chạy thật:</p>

<div class="out">Demo 1: Weighted canary split &amp; sticky user routing (Node.js mini-gateway)

=== Part A: Progressive weighted canary ramp (200 requests per stage) ===
  weight v1= 95 / v2=  5 -&gt; v1: 190 ( 95.0%) | v2:  10 (  5.0%)
  weight v1= 75 / v2= 25 -&gt; v1: 150 ( 75.0%) | v2:  50 ( 25.0%)
  weight v1=  0 / v2=100 -&gt; v1:   0 (  0.0%) | v2: 200 (100.0%)

=== Part B: Same user sends 10 requests at 20% canary (Random vs Sticky) ===
  [Random 20%] student-nghia sees: v1 -&gt; v1 -&gt; v1 -&gt; v1 -&gt; v2 -&gt; v1 -&gt; v1 -&gt; v1 -&gt; v1 -&gt; v1  (FLICKERS between v1 and v2!)
  [Sticky 20%] student-an     (bucket=13) -&gt; v2, v2, v2, v2, v2, v2 (unique: v2)
  [Sticky 20%] student-binh   (bucket=12) -&gt; v2, v2, v2, v2, v2, v2 (unique: v2)
  [Sticky 20%] student-nghia  (bucket=55) -&gt; v1, v1, v1, v1, v1, v1 (unique: v1)
  [Sticky 20%] student-duy    (bucket=52) -&gt; v1, v1, v1, v1, v1, v1 (unique: v1)
  [Sticky 20%] student-ha     (bucket= 3) -&gt; v2, v2, v2, v2, v2, v2 (unique: v2)

=== Part C: Monotonicity when ramping Sticky canary from 10% -&gt; 30% (100 users) ===
  Users on v2 at 10%: 9 | Users on v2 at 30%: 32
  Users from 10% cohort dropped back to v1: 0 (monotonic sticky upgrade)</div>

<p>Nhìn kỹ Phần B và Phần C: với chế độ ngẫu nhiên 20%, <code>student-nghia</code> đang ở <code>v1</code> bỗng nhảy sang <code>v2</code> ở request thứ 5 rồi lại văng về <code>v1</code> ở request thứ 6. Với cơ chế phân ngưỡng theo ô (<code>hash(userId) % 100 &lt; canaryPct</code>, thường dùng ở tầng edge/BFF), mỗi người dùng nhận một ô cố định (<code>student-nghia</code> = ô <code>55</code> &rarr; 100% <code>v1</code>; <code>student-an</code> = ô <code>13</code> &rarr; 100% <code>v2</code>), và khi nới <code>10% &rarr; 30%</code> có đúng <strong>0 người</strong> bị rớt ngược về <code>v1</code>. <em>(Lưu ý: Demo 1 truyền trực tiếp <code>x-user-id</code> chỉ để mô phỏng gọn trên máy cục bộ; trên Kong production, hãy băm theo <code>consumer</code> đã xác thực qua <code>key-auth</code>/<code>jwt</code> hoặc header đã được proxy biên xoá và ghi đè lại — và nhớ vòng Ketama <code>consistent-hashing</code> của Kong giúp bám dính ở trọng số cố định với độ xáo trộn thấp chứ không đơn điệu tuyệt đối 0 người dịch ngược khi đổi trọng số.)</em></p>

<h4>Demo 2 — Định tuyến QA theo Header (kèm chặn giả mạo), Chuyển mạch Blue-Green nguyên tử và Quay lui tức thì</h4>
<p>Tệp <code>chay/api-gateway-6-2-canary/02-dinh-tuyen-header-va-blue-green.mjs</code> chạy gateway mini (<code>:21413</code>) trước hai môi trường <code>Blue (v1.4.0)</code> (<code>:21414</code>) và <code>Green (v1.5.0)</code> (<code>:21415</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-6-2-canary/02-dinh-tuyen-header-va-blue-green.mjs</span>
<span class="tok-comment">// Route ưu tiên theo header CHỈ được chấp nhận khi kèm token QA nội bộ / ACL hợp lệ</span>
const wantsCanary = req.headers[&#39;x-canary&#39;] === &#39;true&#39;;
const qaToken = req.headers[&#39;x-qa-token&#39;];
let targetEnv = activeEnv;
let routeReason = &#96;active-&#36;{activeEnv}&#96;;

if (wantsCanary) {
  if (qaToken === INTERNAL_QA_TOKEN) {
    targetEnv = &#39;green&#39;;
    routeReason = &#39;qa-header-verified&#39;;
  } else {
    routeReason = &#39;untrusted-canary-header-stripped&#39;;
  }
}</code></pre>

<p>Chạy <code>node chay/api-gateway-6-2-canary/02-dinh-tuyen-header-va-blue-green.mjs</code> — output chạy thật:</p>

<div class="out">Demo 2: Header canary, spoofing defense, Blue-Green cutover &amp; instant rollback

=== Phase 1: Public traffic on Blue (100%), QA tests Green via header (0% blast radius) ===
  [Public student request      ] HTTP 200 | env=blue  (v1.4.0) | reason=active-blue
  [Internal QA w/ valid token  ] HTTP 200 | env=green (v1.5.0) | reason=qa-header-verified

=== Phase 2: External attacker spoofs X-Canary: true without internal auth ===
  [Attacker forged X-Canary    ] HTTP 200 | env=blue  (v1.4.0) | reason=untrusted-canary-header-stripped

=== Phase 3: Atomic Blue -&gt; Green cutover while a slow request is in-flight on Blue ===
  * Flipped gateway active pointer blue -&gt; green in 0.001 ms
  [New request after cutover   ] HTTP 200 | env=green (v1.5.0) | reason=active-green
  [In-flight Blue drained      ] HTTP 200 | env=blue (v1.4.0) | reason=active-blue

=== Phase 4: Green starts throwing 500 -&gt; Instant rollback Green -&gt; Blue ===
  [Request hits broken Green   ] HTTP 500 | env=green (v1.5.0) | reason=active-green
  * Rolled back gateway pointer green -&gt; blue in 0.001 ms (no container rebuild)
  [Request 1 after rollback    ] HTTP 200 | env=blue  (v1.4.0) | reason=active-blue
  [Request 2 after rollback    ] HTTP 200 | env=blue  (v1.4.0) | reason=active-blue</div>

<p>Quan sát kỹ Pha 3 và Pha 4: trong khi một request chậm 120 ms đang chạy dở trên <code>Blue</code>, thao tác gạt con trỏ sang <code>Green</code> chỉ tốn <code>0.001 ms</code> — request mới lập tức sang <code>Green (v1.5.0)</code> trong khi request đang chạy dở ở <code>Blue</code> vẫn trả <code>HTTP 200</code> trọn vẹn (không rớt một kết nối nào!). Khi <code>Green</code> đột ngột ném <code>HTTP 500</code>, gạt ngược về <code>Blue</code> khôi phục 100% <code>HTTP 200</code> tức thì mà không đụng gì tới container Docker.</p>

<h4>Demo 3 — Cửa kiểm chỉ số canary theo từng phiên bản &amp; Tự động quay lui</h4>
<p>Tệp <code>chay/api-gateway-6-2-canary/03-giam-sat-va-tu-dong-quay-lui.mjs</code> chạy 400 request thật ở mức canary <code>5%</code> (<code>:21416</code> &rarr; <code>v1 :21417</code>, <code>v2 :21418</code>) qua hai kịch bản: <code>v2</code> khoẻ mạnh vs. <code>v2</code> dính bug (50% trả <code>HTTP 500</code> + tụt tốc độ thêm 45 ms):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-6-2-canary/03-giam-sat-va-tu-dong-quay-lui.mjs</span>
<span class="tok-comment">// Tách chỉ số theo từng phiên bản upstream; yêu cầu tối thiểu 15 mẫu canary mới ra quyết định</span>
if (stats.v2.total &lt; 15) {
  console.log(&#39;  [Canary Gate] WAIT — not enough canary samples (&lt; 15)&#39;);
  return &#39;WAIT&#39;;
}
const reasons = [];
if (v2ErrPct &gt; 2.0) reasons.push(&#96;v2_5xx=&#36;{v2ErrPct.toFixed(1)}% &gt; 2.0%&#96;);
if (v2P95 &gt; v1P95 * 3 + 20) reasons.push(&#96;v2_p95=&#36;{v2P95.toFixed(1)}ms &gt;&gt; v1_p95=&#36;{v1P95.toFixed(1)}ms&#96;);

if (reasons.length) {
  console.log(&#96;  [Canary Gate] BREACH (&#36;{reasons.join(&#39;, &#39;)}) -&gt; AUTO-ROLLBACK v2 weight 5 -&gt; 0&#96;);
  return &#39;ROLLBACK&#39;;
}</code></pre>

<p>Chạy <code>node chay/api-gateway-6-2-canary/03-giam-sat-va-tu-dong-quay-lui.mjs</code> — output chạy thật:</p>

<div class="out">Demo 3: Per-version canary metric gate &amp; automated rollback (Node.js mini-gateway)

=== Stage 1: Healthy canary v2 at 5% traffic (400 requests) ===
  Global route: total=400 | 5xx=0 (0.00% — looks small if not split!)
  Baseline v1 : total=380 | 5xx= 0 (  0.0%) | p95=4.5 ms
  Canary   v2 : total= 20 | 5xx= 0 (  0.0%) | p95=5.3 ms
  [Canary Gate] PASS -&gt; Safe to promote canary weight 5% -&gt; 25%

=== Stage 2: Buggy canary v2 (50% fail + 45ms latency regression) at 5% (400 requests) ===
  Global route: total=400 | 5xx=10 (2.50% — looks small if not split!)
  Baseline v1 : total=380 | 5xx= 0 (  0.0%) | p95=4.6 ms
  Canary   v2 : total= 20 | 5xx=10 ( 50.0%) | p95=50.9 ms
  [Canary Gate] BREACH (v2_5xx=50.0% &gt; 2.0%, v2_p95=50.9ms &gt;&gt; v1_p95=4.6ms) -&gt; AUTO-ROLLBACK v2 weight 5 -&gt; 0

=== Stage 3: Post-rollback verification (50 requests, v1=100% / v2=0%) ===
  After rollback -&gt; v1: 50/50 (5xx=0) | v2: 0/50 (5xx=0) | Service 100% healthy</div>

<p>Đọc kỹ Chặng 2 — đây là con số đáng nhớ cả lúc trực ca lẫn đi phỏng vấn: <strong>tổng 5xx toàn route chỉ là <code>2.50%</code></strong> (10/400), lọt hoàn toàn dưới ngưỡng báo động 5% thông thường! Chỉ nhờ tách riêng chỉ số theo phiên bản, cửa kiểm canary mới tóm gọn <strong><code>v2_5xx = 50.0%</code></strong> và <strong><code>v2_p95 = 50.9 ms</code> so với <code>v1_p95 = 4.6 ms</code></strong>, lập tức quay lui <code>v2</code> về <code>0%</code> và đưa hệ thống về sạch bóng <code>50/50</code> ở Chặng 3.</p>

<h4>Cách làm tương đương trên Kong 3.9 OSS (tệp <code>kong.yml</code> DB-less + lệnh <code>curl</code> / <code>deck</code>)</h4>
<p><em>(Đoạn cấu hình Kong và lệnh shell dưới đây chưa chạy trên máy soạn — cần Docker và container <code>kong:3.9</code> trên máy bạn; hành vi chia trọng số, băm dính, lọc header và quay lui tương đương đã chạy thật ở Demo 1–3 phía trên.)</em></p>

<p><strong>1. Chia 5% canary có băm dính theo Consumer đã xác thực trên Kong 3.9 OSS (không cần plugin <code>canary</code> trả phí):</strong></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong-canary-weighted.yml — Kong 3.9 OSS chế độ DB-less (_format_version: "3.0")</span>
_format_version: "3.0"
_transform: true

consumers:
  - username: student-nghia
    keyauth_credentials:
      - key: key-khanh-01
  - username: student-an
    keyauth_credentials:
      - key: key-an-01

upstreams:
  - name: booking-upstream
    <span class="tok-comment"># Mặc định an toàn: băm theo Consumer đã xác thực (từ key-auth/jwt), KHÔNG tin header client tự gửi!</span>
    <span class="tok-comment"># Chỉ đổi sang hash_on: header + hash_on_header: X-User-Id nếu có reverse proxy/lớp xác thực ĐỨNG TRƯỚC</span>
    <span class="tok-comment"># Kong đã xoá sạch X-User-Id từ client và ghi đè lại từ token/phiên hợp lệ.</span>
    algorithm: consistent-hashing
    hash_on: consumer
    hash_fallback: none
    slots: 10000
    healthchecks:
      active:
        http_path: /actuator/health
        healthy:
          interval: 5
          successes: 2
        unhealthy:
          interval: 5
          http_failures: 3
      passive:
        unhealthy:
          http_failures: 3
          http_statuses: [500, 502, 503, 504]
    targets:
      - target: booking-v1:8080
        weight: 95
      - target: booking-v2:8080
        weight: 5      <span class="tok-comment"># Chặng 1: 5% canary; nới 25 -&gt; 50 -&gt; 100; quay lui bằng weight: 0</span>

services:
  - name: booking-service
    host: booking-upstream
    port: 8080
    protocol: http
    retries: 0         <span class="tok-comment"># Tuyệt đối không tự retry các lệnh ghi POST đặt phòng qua lại giữa 2 phiên bản!</span>
    routes:
      - name: bookings-public-route
        paths: ["/v1/bookings"]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: ["x-api-key"]</code></pre>

<div class="callout warn"><p><strong>Vì sao nên dùng <code>hash_on: consumer</code> (đi kèm <code>key-auth</code>/<code>jwt</code>) thay vì đọc thẳng <code>hash_on_header: X-User-Id</code>?</strong> Nếu cấu hình Kong băm thẳng theo <code>X-User-Id</code> mà không có lớp xoá header giả phía trước Kong, bất kỳ khách nào cũng có thể tự sửa <code>X-User-Id: anything</code> để tự ép mình vào hoặc ra khỏi nhóm canary, làm méo mẫu 5%. Băm trên <code>consumer</code> lấy đúng danh tính Kong đã kiểm chứng qua <code>x-api-key</code> (hoặc JWT); nếu ứng dụng xác thực người dùng cuối ở BFF/reverse proxy thay vì Kong Consumer, hãy xoá <code>X-User-Id</code> từ client tại proxy đứng trước rồi mới ghi đè ID thật trước khi chuyển vào Kong. Đồng thời nhớ lưu ý Mục 4: vì <code>booking-v1</code> và <code>booking-v2</code> ở đây dùng chung một <code>booking-service</code>, plugin <code>prometheus</code> của Kong sẽ gộp chung số liệu hai bản — hãy tách <code>v1</code> với <code>v2</code> bằng nhãn <code>version</code> từ chính backend hoặc mảng <code>tries</code> trong <code>http-log</code>!</p></div>

<p><strong>2. Định tuyến QA theo Header (khoá bằng danh sách IP nội bộ) + Chuyển mạch Blue-Green nguyên tử trên Kong 3.9 OSS:</strong></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong-blue-green-header.yml — Kong 3.9 OSS chế độ DB-less</span>
<span class="tok-comment"># Vì booking-blue và booking-green là 2 Kong Service riêng, plugin prometheus tự động tách riêng số liệu theo service!</span>
_format_version: "3.0"
_transform: true

services:
  - name: booking-blue
    url: http://booking-blue:8080
    retries: 0
    routes:
      <span class="tok-comment"># Lưu lượng thật của khách: chỉ cần chuyển route này sang dưới booking-green để cắt Blue -&gt; Green!</span>
      - name: bookings-prod-route
        paths: ["/v1/bookings"]
        strip_path: false

  - name: booking-green
    url: http://booking-green:8080
    retries: 0
    routes:
      <span class="tok-comment"># Độ ưu tiên cao hơn route chỉ có path nhờ khớp thêm header X-Canary: true</span>
      - name: bookings-qa-canary-route
        paths: ["/v1/bookings"]
        headers:
          X-Canary: ["true"]
        strip_path: false
        plugins:
          <span class="tok-comment"># Chặn khách ngoài Internet giả mạo X-Canary: true lẻn vào bản Green chưa công bố.</span>
          <span class="tok-comment"># (Bạn cũng có thể bảo vệ route này bằng key-auth + acl allow: ["qa-internal"].)</span>
          - name: ip-restriction
            config:
              allow:
                - 127.0.0.1
                - 10.0.0.0/8
                - 172.16.0.0/12  <span class="tok-comment"># Dải bridge NAT của Docker Compose trên máy học (host curl vào có IP 172.17-31.x.x); nhớ bỏ trên prod!</span></code></pre>

<p><strong>3. Nạp từng tệp cấu hình nguyên tử, kiểm thử canary + quay lui, rồi nạp Blue-Green để QA kiểm thử Green (<code>curl</code> + <code>deck</code>):</strong></p>

<pre><code class="language-bash"><span class="tok-comment"># --- Kịch bản A: Canary theo trọng số (kong-canary-weighted.yml) ---</span>
<span class="tok-comment"># Bước 1: Kiểm cú pháp YAML trước khi đụng vào Kong (không bao giờ đẩy YAML chưa kiểm!)</span>
deck file validate kong-canary-weighted.yml

<span class="tok-comment"># Bước 2: Nạp cấu hình DB-less nguyên tử qua Admin API nội bộ (127.0.0.1:8001)</span>
curl -sS -X POST http://127.0.0.1:8001/config -F config=@kong-canary-weighted.yml

<span class="tok-comment"># Bước 3: Kiểm tra bám phiên bản theo Consumer (key-auth xác thực student-nghia -&gt; luôn về đúng một phiên bản)</span>
KEY_KHANH=key-khanh-01
curl -i -H "x-api-key: $KEY_KHANH" http://127.0.0.1:8000/v1/bookings

<span class="tok-comment"># Bước 4: Quay lui canary khẩn cấp — đưa weight v2 về 0 rồi nạp lại qua POST /config</span>
sed &#39;s/weight: 5/weight: 0/&#39; kong-canary-weighted.yml &gt; kong-rollback.yml
curl -sS -X POST http://127.0.0.1:8001/config -F config=@kong-rollback.yml

<span class="tok-comment"># --- Kịch bản B: QA theo Header &amp; Blue-Green (kong-blue-green-header.yml) ---</span>
<span class="tok-comment"># Bước 5: Kiểm cú pháp và nạp tệp Blue-Green TRƯỚC khi gửi X-Canary: true!</span>
deck file validate kong-blue-green-header.yml
curl -sS -X POST http://127.0.0.1:8001/config -F config=@kong-blue-green-header.yml

<span class="tok-comment"># Bước 6: QA kiểm thử bản Green qua header (chặn bằng ip-restriction; không gửi header token thừa).</span>
<span class="tok-comment"># Lưu ý: curl từ máy host vào Docker Compose đi qua cầu NAT (172.16.0.0/12). Nếu bạn siết allow</span>
<span class="tok-comment"># chỉ còn 10.0.0.0/8 thì hãy chạy curl từ một container nằm chung mạng Docker nội bộ!</span>
curl -i -H "X-Canary: true" http://127.0.0.1:8000/v1/bookings

<span class="tok-comment"># Khách công khai (không gửi X-Canary) vẫn đi vào booking-blue</span>
curl -i http://127.0.0.1:8000/v1/bookings</code></pre>

<p><em>Khi bạn tự chạy các lệnh này trên container <code>kong:3.9</code> cục bộ: ở Kịch bản A, <code>POST /config</code> trả <code>HTTP 201 Created</code> và tráo bảng cân bằng tải trong RAM mà không khởi động lại worker; gọi <code>/v1/bookings</code> kèm <code>x-api-key: key-khanh-01</code> sẽ qua <code>key-auth</code> để nhận diện consumer <code>student-nghia</code> và luôn băm về đúng một phiên bản upstream qua các lần gọi lặp (thiếu hoặc sai key nhận <code>401 Unauthorized</code>); còn nạp <code>kong-rollback.yml</code> lập tức kéo 100% lưu lượng mới về lại <code>booking-v1</code> mà không làm đứt request đang chạy dở. Ở Kịch bản B, sau khi nạp <code>kong-blue-green-header.yml</code> bằng <code>POST /config</code>, gửi <code>X-Canary: true</code> từ IP nằm trong danh sách trắng (gồm máy host qua cầu bridge Docker <code>172.16.0.0/12</code>, hoặc từ container cùng mạng Docker) sẽ đi thẳng vào <code>booking-green</code> (còn IP ngoài danh sách trắng bị <code>ip-restriction</code> chặn bằng <code>403 Forbidden</code>), trong khi request thường không có header vẫn vào <code>booking-blue</code>.</em></p>

<h3>6. Góc kẻ xấu, sự cố thật và bảo vệ kênh phát hành</h3>
<p>Cơ chế phát hành canary và blue-green giúp đội bạn an toàn hơn — nhưng nếu mở hớ hênh header canary hoặc viết luật tự quay lui ngây thơ, chính nó lại trở thành mục tiêu khai thác:</p>
<div class="callout danger">
  <p><strong>Hai kiểu tấn công nhắm thẳng vào cơ chế Canary và Blue-Green ở API Gateway:</strong></p>
  <ul>
    <li><strong>Giả mạo header Canary để lẻn vào bản chưa công bố (OWASP API8:2023 — Security Misconfiguration &amp; API9:2023 — Improper Inventory Management):</strong> Nếu lập trình viên để lộ điều kiện <code>X-Canary: true</code> ra hẳn Internet cho tiện QA kiểm thử bản <code>booking-v2</code> chưa hoàn thiện (có thể còn thiếu rate limit, đang bật log lỗi chi tiết, hoặc có endpoint thử nghiệm), kẻ tấn công thường xuyên dò các header phổ biến (<code>X-Canary</code>, <code>X-Beta</code>, <code>X-Env: staging</code>) hoặc đọc ngược mã nguồn JS/APK để chui thẳng vào Green! Giải pháp là xoá sạch header <code>X-Canary</code> từ client ở lớp reverse proxy/CDN đứng trước Kong, tách route QA sang listener nội bộ riêng, hoặc chặn trực tiếp trên route QA bằng <code>ip-restriction</code> hay <code>key-auth</code> + <code>acl</code> (đã chứng minh chặn thành công ở Demo 2 Pha 2!).</li>
    <li><strong>Đầu độc chỉ số Canary để ép quay lui liên tục (Canary Poisoning / Forced-Rollback DoS):</strong> Giả sử hệ thống CI/CD tự động quay lui một bản vá bảo mật quan trọng mỗi khi nhánh canary tăng tỉ lệ lỗi, nhưng luật lại tính gộp cả mã <code>4xx</code> hoặc để kẻ lạ tự gắn header chui vào nhánh canary. Kẻ xấu chỉ cần dội request sai định dạng vào nhánh canary là kích hoạt vòng lặp tự quay lui — ghim chặt hệ thống ở bản <code>v1</code> còn lỗ hổng mãi không vá được!</li>
  </ul>
</div>

<p><strong>Bài học từ sự cố cấu hình thật:</strong> Trong sự cố <strong>Meta/Facebook ngày 04/10/2021</strong> (phân tích chính thức trên <code>engineering.fb.com</code>), một lệnh bảo trì định kỳ cắt đứt kết nối mạng xương sống và công cụ kiểm duyệt tự động lại có lỗi nên không chặn được thay đổi đó. Bài học tương tự áp thẳng cho API Gateway: <strong>chính thao tác nạp lại tệp <code>kong.yml</code> (<code>POST /config</code> hay <code>deck gateway sync</code>) cũng là một lần phát hành!</strong> Đẩy tệp cấu hình chưa qua kiểm chứng thẳng lên 100% node gateway có thể làm đứt đường toàn bộ service cùng lúc (phân tích sâu ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1</a>). Luôn kiểm cú pháp tự động trong CI, chạy thử ở staging trước và đừng bao giờ đẩy cấu hình mù quáng.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 3 — tin tưởng header <code>X-Canary</code> gửi từ Internet công khai, cố dùng <code>request-transformer</code> của Kong để xoá trước khi định tuyến, hoặc giữ bản "Blue cũ" chạy mãi không tắt sau khi chuyển mạch.</strong> Tuyệt đối không tin header canary thô từ trình duyệt hay app điện thoại ngoài Internet — và cũng <em>không</em> trông cậy vào plugin <code>request-transformer</code> của Kong để xoá <code>X-Canary</code> trước khi chọn route! Trong Kong 3.9, bước khớp Route (như <code>headers: { X-Canary: ["true"] }</code>) chạy <em>trước</em> khi plugin thực thi ở pha <code>access</code>, đồng thời <code>request-transformer</code> không hỗ trợ điều kiện "chỉ giữ lại nếu đi từ VPN/ACL", nên Kong đã chọn xong <code>booking-green</code> trước khi plugin kịp chạy. Thay vào đó, hãy xoá mọi <code>X-Canary</code> từ client ngay tại <strong>lớp reverse proxy hoặc CDN đứng trước Kong</strong> (như Nginx/Cloudflare), HOẶC tách route QA ra một <strong>listener nội bộ riêng</strong>, HOẶC chặn trực tiếp trên chính route QA bằng <code>ip-restriction</code> hay <code>key-auth</code> + <code>acl</code>. Quan trọng không kém: sau khi cắt Blue &rarr; Green ổn định hết cửa sổ theo dõi (ví dụ sau 24 giờ), <strong>hãy tắt và dọn dẹp hẳn Blue cũ</strong> — để quên bản cũ không vá bảo mật chạy âm thầm trên một route hay cổng dự phòng là lỗi kinh điển trong nhóm OWASP API9:2023 (Quản lý danh mục API lỏng lẻo).</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Khoá kín Route QA Canary</div><div class="lz-nsub">Xoá <code>X-Canary</code> từ client ở lớp reverse proxy/CDN đứng trước Kong, tách route QA sang listener nội bộ riêng, hoặc chặn trực tiếp trên route bằng <code>ip-restriction</code> / <code>key-auth</code> + <code>acl</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Schema DB theo Expand-and-Contract</div><div class="lz-nsub">Không bao giờ gộp migration xoá/đổi tên cột hay đổi cấu trúc Redis vào cùng đợt phát hành canary/blue-green để đường quay lui về <code>v1</code> luôn sống.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tách chỉ số theo phiên bản + Sàn mẫu</div><div class="lz-nsub">So riêng <code>5xx</code> và <code>p95</code> của <code>v2</code> với nền <code>v1</code> (loại nhiễu <code>4xx</code>/<code>429</code>), đòi đủ số mẫu tối thiểu và viết sẵn ngưỡng dừng trước khi bấm deploy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm cấu hình CI + Dọn Blue cũ</div><div class="lz-nsub">Chạy <code>deck file validate</code> trong CI, quản lý trọng số trong Git, rút cạn êm khi tráo và tắt hẳn bản Blue cũ khi cửa sổ quay lui đã đóng.</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Trọng số canary và con trỏ Blue-Green nằm trong Git, có người review như code:</strong> Ở công ty, không ai SSH vào production gõ tay sửa trọng số lúc bình thường. Các nấc trọng số (<code>0 &rarr; 5 &rarr; 25 &rarr; 50 &rarr; 100</code>) hay lệnh chuyển Blue/Green được lưu trong Git (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>), chạy thử trên staging trước rồi đồng bộ qua CI/CD (<code>deck gateway sync</code> — bạn sẽ học kỹ cách điều phối blue-green/canary ở tầng Kubernetes tại <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">Kubernetes 2.3</a> và phân tích canary tự động ở quy mô lớn tại <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">Vận hành hệ thống lớn 4.3</a> khi các khoá đó mở đầy đủ).</li>
  <li><strong>Viết sẵn tiêu chí quay lui TRƯỚC khi bấm nút phát hành:</strong> Mọi phiếu phát hành đều chốt rõ ngưỡng số trước khi nới van — ví dụ <em>"giữ 5% trong 15 phút; lập tức quay lui nếu <code>v2</code> có 5xx &gt; 1% hoặc p95 tăng gấp đôi nền <code>v1</code>"</em>. Lệnh quay lui khẩn cấp được diễn tập trước: chỉ một lệnh hoàn nguyên commit Git gần nhất hoặc đặt <code>weight: 0</code>.</li>
  <li><strong>Khoá Admin API khỏi Internet tuyệt đối:</strong> Vì <code>POST /config</code> đủ sức bẻ lái 100% lưu lượng trong tích tắc — mà bản mã nguồn mở <code>kong:3.9</code> <em>không</em> có sẵn tính năng xác thực hay RBAC cho Admin API (RBAC thuộc bản Kong Enterprise) — nên Admin API của Kong (<code>127.0.0.1:8001</code>) phải luôn nằm trong mạng riêng/VPN hoặc đứng sau một reverse proxy có xác thực/mTLS phía trước <code>:8001</code> để chỉ pipeline CI/CD truy cập được (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>).</li>
  <li><strong>Kết hợp rút cạn êm với Circuit Breaker:</strong> Khi hạ <code>weight: 0</code>, backend chờ request đang dở chạy xong khi nhận tín hiệu <code>SIGTERM</code>; còn nếu bản canary chết đột ngột, passive health check và cầu dao ngắt mạch (circuit breaker — học ngay ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Bài 6.3</a>) tự loại nó khỏi vòng quay trong vài giây.</li>
  <li><strong>Khoá tuần tự chống hai lượt deploy đua nhau:</strong> Nhớ lại các sự cố thật trên <code>cuongthai.com</code> ngày <strong>03/07/2026</strong> và <strong>19–20/08/2026</strong> khi nhiều lượt deploy/phát hành chạy chồng nhau gây hỏng dữ liệu và trùng phiên bản! Công ty luôn đặt khoá tuần tự (release lock) cho từng service để hai kỹ sư không bao giờ ghi đè trọng số canary của nhau.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "So sánh phát hành Blue-Green và Canary ở tầng API Gateway. Khi nào em chọn cách nào?"</strong>
    <p><em>Câu trả lời mẫu:</em> Blue-Green chạy song song hai môi trường đầy đủ (Blue = đang phục vụ, Green = bản mới), cho QA kiểm thử Green ở mức 0% ảnh hưởng công khai rồi gạt 100% lưu lượng tức thì ở gateway — ưu điểm là quay lui cực nhanh chỉ bằng gạt ngược lại Blue, nhưng tốn gấp đôi tài nguyên và khi gạt thì 100% khách chuyển cùng lúc. Canary giữ <code>v1</code> gánh 95% và chỉ mở 5% (rồi 25%, 50%, 100%) sang <code>v2</code>, giới hạn chặt phạm vi hỏng dưới lưu lượng thật mà tốn ít máy hơn. Em chọn Blue-Green cho service quy mô vừa hoặc đợt phát hành buộc mọi người thấy cùng một phiên bản đồng thời; chọn Canary cho API tải lớn hoặc thay đổi rủi ro cao dễ lộ lỗi khi gặp tải thật.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao không được tắt ngay container Blue cũ vào đúng mili-giây bạn vừa gạt lưu lượng sang Green?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Nói "Blue-Green không bao giờ có bug vì QA đã test kỹ trên Green" — quên rằng kiểm thử trước khi gạt hiếm khi tái hiện đủ tải đồng thời và dữ liệu muôn hình vạn trạng của người dùng thật.</p>
  </li>
  <li><strong>[1–2 năm] "Đội em mở canary 5% trên Kong bản mã nguồn mở bằng weighted round-robin, nhưng khách kêu trang đặt phòng cứ bấm Tiếp theo là nhảy lung tung giữa giao diện cũ và mới. Em sửa thế nào mà không mua bản Kong Enterprise?"</strong>
    <p><em>Câu trả lời mẫu:</em> Weighted round-robin chia theo từng request riêng lẻ nên cùng một phiên nhiều bước của một người dùng bị nảy qua lại giữa <code>v1</code> và <code>v2</code>. Trên bản mã nguồn mở <code>kong:3.9</code> (không có plugin <code>canary</code> trả phí), em chuyển thuật toán của Upstream sang <code>consistent-hashing</code> với <code>hash_on: consumer</code> (hoặc <code>hash_on: header</code> theo header <code>X-User-Id</code> đã xác thực) và giữ nguyên trọng số target <code>95</code> / <code>5</code>. Khi đó mỗi người dùng luôn băm cố định về đúng một phiên bản suốt phiên làm việc; còn để QA thử trước mức 5%, em thêm một Route ưu tiên cao hơn khớp <code>headers: { X-Canary: ["true"] }</code> và khoá bằng <code>ip-restriction</code> hoặc xác thực nội bộ.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao băm dính theo IP khách (<code>hash_on: ip</code>) lại dễ hỏng trên Wi-Fi trường đại học hoặc khi đứng sau Cloudflare?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Đề xuất cài plugin <code>canary</code> mà không biết nó thuộc bản trả phí của Kong, hoặc lưu trạng thái sticky vào RAM cục bộ của từng node ứng dụng.</p>
  </li>
  <li><strong>[2–3 năm] "Bản canary 5% có tới 50% request vào <code>v2</code> chết <code>500</code>, nhưng cảnh báo <code>5xx &gt; 5%</code> trên gateway vẫn im re — thế là đội đẩy <code>v2</code> lên 100% và gây sự cố lớn. Tại sao bị lọt và bạn thiết kế cửa kiểm canary thế nào?"</strong>
    <p><em>Câu trả lời mẫu:</em> Ở mức 5% tải, tỉ lệ chết 50% trên riêng <code>v2</code> chỉ tạo ra <code>2.5%</code> lỗi nếu tính gộp trên toàn bộ route — lọt thẳng dưới ngưỡng 5% của cảnh báo tổng! Một cửa kiểm canary đúng chuẩn phải tách chỉ số <strong>theo từng target/phiên bản upstream</strong> (nhớ rằng plugin <code>prometheus</code> của Kong OSS gắn nhãn theo <code>service</code>/<code>route</code> chứ không theo từng target, nên phải tách bằng nhãn <code>version</code> ở backend, trường <code>tries</code> qua <code>http-log</code>, hoặc tách 2 Kong Service riêng), đặt <code>v2</code> so trực tiếp với nền <code>v1</code> đang chạy cùng thời điểm (kiểm cả độ lệch <code>5xx</code> lẫn độ trễ đuôi <code>p95</code>), loại bỏ nhiễu <code>4xx</code>/<code>429</code> do client, và đòi hỏi sàn số mẫu tối thiểu trước khi quyết định nới van hay tự động kéo trọng số <code>v2</code> về <code>0</code>.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Nếu kẻ xấu đoán được header canary rồi cố tình xả request sai định dạng gây <code>400</code>, cửa kiểm có nên tự quay lui không?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Chỉ hạ ngưỡng <code>5xx</code> toàn cục xuống 0.5% thay vì tách theo phiên bản — cách đó chỉ làm nổ báo động giả suốt ngày thường mà vẫn không thấy rõ chênh lệch giữa <code>v2</code> và <code>v1</code>.</p>
  </li>
  <li><strong>[Senior 3+ năm] "Gateway quay lui bản canary lỗi từ 25% về 0% chưa tới 1 giây, nhưng ngay sau đó <code>v1</code> cũng bắt đầu văng <code>500</code> hàng loạt. Chuyện gì đã xảy ra và bạn thiết kế quy trình phát hành an toàn đầu-cuối ra sao?"</strong>
    <p><em>Câu trả lời mẫu:</em> Quay lui ở tầng gateway chỉ đổi luồng định tuyến phi trạng thái — nó thất bại ngay lập tức nếu <code>v2</code> đã làm biến đổi trạng thái dùng chung theo kiểu phá tương thích ngược (ví dụ chạy migration SQL xoá/đổi tên cột mà <code>v1</code> đang truy vấn, hoặc đổi định dạng JSON cache trong Redis mà <code>v1</code> không đọc nổi). Quy trình đầu-cuối bắt buộc phải áp dụng <strong>Expand-and-Contract</strong> cho schema DB (mọi thay đổi luôn tương thích ngược với bản <code>N-1</code>), đánh phiên bản cho khoá cache (vd <code>booking:v2:...</code>), tách bước migration DB khỏi bước gạt lưu lượng code, khoá tuần tự lượt phát hành và diễn tập quay lui định kỳ trên staging.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Khi cả worker <code>v1</code> và <code>v2</code> cùng đọc một hàng đợi (queue) trong lúc chạy canary, bạn thay đổi cấu trúc message thế nào cho an toàn?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Xem rollback đơn giản chỉ là "đổi lại tag Docker hay sửa lại tệp YAML của Kong" mà quên hoàn toàn tính tương thích ngược của DB, cache và message queue.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p>Tự tay chạy đủ cả 3 script trong <code>chay/api-gateway-6-2-canary/</code> trên máy bạn (Node 22+), sau đó thực hiện hai bài sửa nhỏ để tự kiểm chứng từng cơ chế:</p>
  <ol>
    <li>Chạy <code>node chay/api-gateway-6-2-canary/01-canary-trong-so-va-sticky.mjs</code>. Xác nhận Phần A ra đúng tỉ lệ <code>95/5</code>, <code>75/25</code>, <code>0/100</code>; Phần B cho thấy <code>student-nghia</code> nhấp nháy ở chế độ Random nhưng bám cứng <code>v1</code> ở Sticky; và Phần C có <code>0</code> người bị tụt ngược về <code>v1</code> khi nâng <code>10% &rarr; 30%</code>. Tiếp đó sửa <code>state.canaryWeight = 60</code> trong Phần B rồi chạy lại — xác nhận <code>student-nghia</code> (ô <code>55</code>) chuyển gọn sang <code>v2</code> và bám 100% <code>v2</code> suốt cả 6 request.</li>
    <li>Chạy <code>node chay/api-gateway-6-2-canary/02-dinh-tuyen-header-va-blue-green.mjs</code>. Quan sát đủ 4 pha: QA kiểm Green ở mức 0% ảnh hưởng công khai, đòn giả mạo header bị gạt về Blue, request đang chạy dở trên Blue vẫn về đích <code>HTTP 200</code> sau cú cắt <code>0.001 ms</code>, và cú quay lui tức thì cứu sạch lỗi <code>HTTP 500</code> của Green.</li>
    <li>Mở <code>chay/api-gateway-6-2-canary/03-giam-sat-va-tu-dong-quay-lui.mjs</code>, chạy lần đầu để thấy Chặng 2 tóm <code>v2_5xx = 50.0%</code> dù tổng lỗi toàn route chỉ là <code>2.50%</code>. Sau đó giả lập một <strong>lỗi chậm thuần tuý</strong> (không văng 500!): ở Chặng 2, đổi <code>v2Behavior.failEvery = 0</code> nhưng giữ nguyên <code>v2Behavior.extraDelayMs = 45</code>. Chạy lại và xác nhận Cửa kiểm Canary VẪN báo <code>BREACH</code> và tự động quay lui nhờ riêng độ lệch <code>v2_p95 &gt;&gt; v1_p95</code>!</li>
    <li>Viết bản <strong>Chính sách phát hành &amp; quay lui Canary</strong> gồm 4 dòng cho dự án <strong>LabFlow</strong> (hoặc đề tài cuối khoá bạn chọn) để dùng ngay ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-4-lab">Lab 6</a>: (a) lộ trình nới van (vd <code>0% QA &rarr; 5% &rarr; 25% &rarr; 100%</code>), (b) khoá băm dính (<code>X-User-Id</code> hoặc <code>consumer</code>), (c) ngưỡng dừng bằng số cho <code>5xx</code> và <code>p95</code> kèm sàn số mẫu tối thiểu, và (d) quy tắc Expand-and-Contract cho migration DB.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 3 script thoát sạch với mã 0 trên máy bạn; bản sửa Demo 1 chứng minh <code>student-nghia</code> chuyển đơn điệu sang <code>unique: v2</code> ở mốc 60%; bản sửa Demo 3 chỉ gây chậm (<code>v2_5xx = 0.0%</code>) vẫn kích hoạt <code>AUTO-ROLLBACK v2 weight 5 -&gt; 0</code>; và bản Chính sách Canary 4 dòng của LabFlow đã lưu sẵn cho Lab 6.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Canary Release (Phát hành canary)</span><span class="v">Kỹ thuật mở dần một lát nhỏ lưu lượng thật (vd 5% &rarr; 25% &rarr; 100%) sang phiên bản mới để kiểm chứng dưới tải thật trước khi đẩy toàn bộ.</span></div>
  <div class="kv"><span class="k">Blue-Green Release (Phát hành xanh-lam)</span><span class="v">Chạy song song hai môi trường đầy đủ (Blue đang phục vụ, Green là bản mới) rồi gạt 100% lưu lượng tức thì tại gateway.</span></div>
  <div class="kv"><span class="k">Upstream Target Weight (Trọng số máy đích)</span><span class="v">Số nguyên (0–65535) trong Kong OSS quyết định tỉ lệ lưu lượng mỗi target nhận — đặt <code>weight: 0</code> giúp rút cạn target ngay lập tức.</span></div>
  <div class="kv"><span class="k">Sticky Cohort Assignment (Phân nhóm bám dính)</span><span class="v">Dùng hàm băm quyết định (consistent hashing) gắn cố định mỗi người dùng/consumer vào đúng một phiên bản để tránh nhấp nháy giao diện giữa phiên.</span></div>
  <div class="kv"><span class="k">Header-Based Canary (Canary theo header)</span><span class="v">Dùng Route có độ ưu tiên cao hơn khớp header được bảo vệ (vd <code>X-Canary: true</code>) giúp QA kiểm thử <code>v2</code> với 0% rủi ro cho khách thật.</span></div>
  <div class="kv"><span class="k">Canary Gate (Cửa kiểm canary)</span><span class="v">Tập tiêu chí định lượng so riêng <code>v2</code> với nền <code>v1</code> (tỉ lệ 5xx, độ trễ p95, sàn mẫu tối thiểu) để quyết định nới van hay tự động quay lui.</span></div>
  <div class="kv"><span class="k">Expand-and-Contract (Mở rộng rồi thu gọn)</span><span class="v">Quy trình migration DB nhiều bước giữ tương thích ngược để cả <code>v1</code> cũ lẫn <code>v2</code> mới cùng chạy êm trên một CSDL trong lúc canary và quay lui.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>API Gateway biến những cú tráo container 100% đầy rủi ro thành phát hành có kiểm soát: <strong>Blue-Green</strong> để chuyển mạch nguyên tử và dự phòng tức thì, còn <strong>Canary</strong> (<code>5% &rarr; 25% &rarr; 100%</code>) để khoá chặt phạm vi hỏng dưới lưu lượng thật.</li>
  <li>Plugin <code>canary</code> chính thức của Kong thuộc bản trả phí Enterprise; trên <code>kong:3.9</code> mã nguồn mở, bạn làm trọn vẹn cả canary lẫn blue-green bằng <strong><code>weight</code> của Target trên Upstream</strong>, <strong><code>consistent-hashing</code></strong>, <strong>độ ưu tiên header trên Route</strong> và nạp DB-less nguyên tử qua <code>POST /config</code>.</li>
  <li>Không chia ngẫu nhiên theo từng request cho luồng nhiều bước — trên Kong OSS hãy băm nhất quán theo <code>consumer</code> đã xác thực (qua <code>key-auth</code>/<code>jwt</code>) hoặc <code>X-User-Id</code> đã kiểm chứng ở proxy biên để giữ phiên ổn định và ít xáo trộn khi nới trọng số (còn khi cần đơn điệu tuyệt đối 0 người tụt về <code>v1</code> thì dùng phân ngưỡng <code>hash(id) % 100 &lt; pct</code> ở tầng edge/BFF).</li>
  <li>Không trông cậy vào <code>request-transformer</code> của Kong để xoá <code>X-Canary</code> trước khi định tuyến (khớp Route chạy trước) — hãy xoá <code>X-Canary</code> từ client ở reverse proxy/CDN đứng trước Kong, tách route QA sang listener nội bộ riêng, hoặc khoá trực tiếp trên route bằng <code>ip-restriction</code> hay <code>key-auth</code> + <code>acl</code>.</li>
  <li>Tuyệt đối không đánh giá bản canary 5% qua tổng 5xx của cả route (canary hỏng 50% chỉ hiện thành 2.5% toàn cục!) — và vì plugin <code>prometheus</code> của Kong OSS gắn nhãn theo <code>service</code>/<code>route</code> chứ không theo từng target, hãy tách chỉ số <code>v2</code> với <code>v1</code> qua nhãn <code>version</code> từ backend, trường <code>tries</code> của <code>http-log</code>, hoặc tách 2 Kong Service kèm sàn số mẫu tối thiểu.</li>
  <li>Quay lui ở gateway chỉ mất dưới 1 giây khi trạng thái dùng chung còn tương thích ngược — luôn đi kèm migration cơ sở dữ liệu theo kiểu <strong>Expand-and-Contract</strong> và rút cạn êm các request đang chạy dở.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tra cứu Upstream, Target, trọng số weight, consistent-hashing, độ ưu tiên Route theo header và khác biệt giữa bản OSS với Enterprise.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong DB-less &amp; Cấu hình khai báo</span><span class="lc-sub">Cách Kong nạp tệp YAML nguyên tử trong bộ nhớ qua POST /config mà không cần khởi động lại worker hay làm đứt kết nối đang chạy.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">decK — Công cụ CLI cấu hình khai báo cho Kong</span><span class="lc-sub">Kiểm tra cú pháp YAML trên CI (deck file validate), so sánh chênh lệch trọng số canary và đồng bộ cấu hình gateway theo GitOps.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Tài liệu chuẩn về API8:2023 (Cấu hình bảo mật sai) và API9:2023 (Quản lý danh mục API lỏng lẻo — rủi ro từ route canary hở và bản Blue cũ bị bỏ quên).</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Bài phân tích chính thức chứng minh vì sao ngay cả thay đổi cấu hình mạng/cổng cũng cần bước kiểm duyệt tự động và triển khai từng nấc an toàn.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.3 — Retries, circuit breakers and graceful degradation|||6.3 — Retry, circuit breaker và xuống cấp nhẹ nhàng",
      slug: "api-gateway-6-3-circuit-breaker",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách một service chậm kéo sập cả hệ thống qua API Gateway, ranh giới retry/circuit breaker ở Kong 3.9 OSS vs. tầng ứng dụng, 4 chiến lược fallback xuống cấp nhẹ nhàng, và bức tranh liên kết sang Distributed Systems.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.3 · Versioning and Safe Releases</span>
<h2>When one slow service tries to sink the whole building: safe retries, circuit breakers, and graceful degradation at the API Gateway</h2>
<p class="lead">A crashed microservice fails fast in one millisecond. A <strong>slow microservice</strong> is far deadlier: it holds gateway connections, worker slots, and browser tabs open for seconds until healthy services behind the same front door starve and collapse in a <strong>cascading failure</strong>. This lesson shows how to stop one sick backend from taking down LabFlow — combining <strong>safe gateway retries</strong>, <strong>bulkhead isolation</strong>, the <strong>3-state circuit breaker</strong> (Closed, Open, Half-Open), and <strong>graceful degradation fallbacks</strong> — while drawing the exact boundary between what Kong 3.9 OSS handles at the upstream layer and what belongs in your BFF or distributed-systems layer.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2 (Retries, exponential backoff, jitter, and Idempotency-Key)</a> and <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx 3.4 (Timeouts and deceptive 200s)</a>: you already know how a client function uses backoff with jitter, why POST requires an idempotency key, and what connect/read/send timeouts measure. This lesson does NOT repeat those fundamentals — building on active/passive health checks and the timeout funnel from earlier chapters, it focuses strictly on <strong>fault containment at the API Gateway</strong>: proving live how one slow optional service starves a healthy core service, clarifying what Kong 3.9 OSS circuit breaking can and cannot do, implementing the full Closed/Open/Half-Open state machine with four fallback strategies, blocking Circuit-Breaker Poisoning, and mapping where Gateway stops and Distributed Systems begins.</p></div>

<h3>1. Why a slow service is deadlier than a dead service: cascading failure at the front door</h3>
<p>Return to our multi-company office building analogy. Suppose the building has a lobby reception desk (your <strong>API Gateway</strong>) with <strong>6 waiting chairs</strong> (shared connection pool / worker slots) serving two companies upstairs:</p>
<ul>
  <li><strong>Floor 3 — Bookings Department (<code>bookings-svc</code>, core business):</strong> fast and healthy, finishes every visitor in <strong>15 ms</strong>.</li>
  <li><strong>Floor 9 — AI Study Tips Department (<code>ai-tips-svc</code>, optional nice-to-have):</strong> normally takes 80 ms, but today its external model or database stalls and every visitor takes <strong>900 ms</strong> (or hangs for 30 seconds).</li>
</ul>
<p>Now compare two failure modes for Floor 9:</p>
<ol>
  <li><strong>Hard crash (fail-fast):</strong> Floor 9 locks its door and turns off the lights (TCP <code>ECONNREFUSED</code>). The receptionist walks up, sees the locked door in <strong>1 ms</strong>, comes straight back down, and frees the waiting chair immediately. Floor 3 (Bookings) stays completely untouched.</li>
  <li><strong>Slow degradation (gray failure):</strong> Floor 9 keeps accepting visitors and makes every one of them wait silently for seconds. Within milliseconds, <strong>all 6 lobby chairs fill up with people waiting for AI Tips</strong>. When a student walks in to book a lab on healthy Floor 3, there are zero free chairs left — the receptionist rejects them with <code>503 Service Unavailable</code> or leaves them hanging until Cloudflare cuts the request with <code>524</code>. <strong>One slow optional feature just sank the entire healthy core system!</strong></li>
</ol>
<p>This chain reaction is called a <strong>cascading failure</strong>. Notice why it hits right after a risky release too: in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>, you used canary traffic splitting to limit blast radius to 5% of users. But if that 5% canary slice starts stalling for 30 seconds per request inside a <em>shared</em> gateway worker pool without strict timeouts, bulkheads, and a circuit breaker, even 5% slow traffic can gradually consume 100% of the lobby chairs and drag down the other 95%!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Optional Service Slows Down</span><span class="lz-d"><code>ai-tips-svc</code> stalls at 900 ms per request (slow DB query, GC pause, or overloaded LLM).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Shared Lobby Pool Fills Up</span><span class="lz-d">Without per-service limits, slow requests occupy every gateway worker/connection slot.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Healthy Core Service Starves</span><span class="lz-d">Requests to healthy <code>bookings-svc</code> (15 ms) cannot enter — they fail with <code>503</code> or queue until timeout.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Containment Fix</span><span class="lz-d">Add a <strong>Bulkhead</strong> (isolated slot budget per service), a short <strong>Timeout</strong>, and a <strong>Circuit Breaker</strong> that trips fast and serves a fallback.</span></div>
</div>

<p><strong>What if you just add more worker slots or increase the timeout?</strong> That only makes the collapse bigger and slower to recover! Increasing timeout from 2 seconds to 30 seconds holds every stalled connection 15× longer, multiplying memory usage on your gateway and upstream (deadly on a single 6 GB RAM VPS) while still guaranteeing the user closes the tab in frustration. The real cure is <strong>three cooperating walls</strong>: (1) <strong>Bulkhead</strong> (watertight ship compartments — cap concurrency per upstream so <code>ai-tips</code> can never steal <code>bookings</code>&#39;s slots), (2) <strong>Tight timeouts + disciplined retries</strong>, and (3) <strong>Circuit Breaker + Graceful Degradation</strong>.</p>

<div class="note-ct"><strong>Real operations on <code>cuongthai.com</code>:</strong> In production on <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose on a single 6 GB RAM VPS), two recorded operational behaviors illustrate this exact problem. First, <strong>Cloudflare cuts any HTTP request that waits longer than ~100–125 seconds</strong> (returning error <code>524</code>) — so slow AI tasks cannot simply block an HTTP request indefinitely; they must stream or run asynchronously in the background. Second, <code>cuongthai.com</code>&#39;s LLM gateway protects users with a real <strong>circuit-breaker + failover chain</strong>: if Provider 1 fails, the gateway automatically switches to Provider 2 then Provider 3 within the same turn so users see zero error; and on authentication errors (<code>401</code>/<code>403</code>), a breaker parks that provider for <strong>10 minutes</strong> and sends a single probe every <strong>30 seconds</strong>, switching back automatically once healthy. Third, an error <code>Upstream stream ended without a terminal response event</code> was nearly blamed on a "broken model" until investigation revealed it was actually caused by <strong>overlapping load</strong> from another measurement running at the same time — a crucial reminder to check concurrency and load isolation before blaming a backend!</div>

<h3>2. Safe retries at the API Gateway: what Kong <code>retries</code> actually does (and when to set it to 0)</h3>
<p>Students who already learned client-side exponential backoff in <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2</a> often assume Kong&#39;s <code>service.retries</code> setting sleeps with exponential backoff and retries the same sick pod 5 times. <strong>It does not!</strong> Understanding how gateway-level retry differs from application-level retry prevents two painful production bugs:</p>
<ul>
  <li><strong>Kong <code>service.retries</code> is an immediate failover across upstream targets:</strong> When a Kong <code>upstream</code> holds multiple healthy targets (say <code>rooms-a</code>, <code>rooms-b</code>, <code>rooms-c</code>), and Kong fails to connect to <code>rooms-a</code> or receives a retryable upstream error, Kong immediately hands that request to the next target (<code>rooms-b</code>) with <em>no multi-second backoff sleep</em>. That is fantastic for hiding a single restarting container during a rolling deploy — and completely useless (or actively harmful) if your upstream only has <em>one</em> overloaded pod!</li>
  <li><strong>The duplicate-write disaster on <code>POST</code> after <code>read_timeout</code> (and what Kong/Nginx actually does):</strong> Under the hood, Kong runs on OpenResty/Nginx, whose <code>proxy_next_upstream</code> directive by default <strong>does NOT retry non-idempotent methods</strong> (<code>POST</code>, <code>PATCH</code>, <code>LOCK</code>) once the request has already been sent to the upstream — unless someone explicitly enables <code>non_idempotent</code>. In real incidents, duplicate bookings after a <code>read_timeout</code> (<code>504 Gateway Timeout</code>) happen when a <strong>client/mobile SDK, BFF, or custom reverse proxy</strong> (like the <code>fetch</code> retry loop in Demo 3 Part A below) blindly retries <code>POST /v1/bookings</code> after receiving <code>504</code> — or when <code>non_idempotent</code> is turned on. If <code>bookings-svc</code> already inserted the row into PostgreSQL and merely took 260 ms to reply (past a 150 ms timeout), every retry without a backend-enforced <code>Idempotency-Key</code> creates another duplicate booking (<strong>1 click → 3 duplicate bookings</strong>, proven live in Demo 3 Part A).</li>
  <li><strong>Retry amplification across layers:</strong> As measured in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Lesson 4.3</a>, if the browser retries 3×, Kong retries 3×, and an internal BFF retries 3×, one click turns into 27 requests against an already dying service.</li>
</ul>

<h4>Three non-negotiable gateway retry rules</h4>
<ol>
  <li><strong>Split read vs. write retry policies:</strong> Keep <code>retries: 1</code> or <code>2</code> ONLY on idempotent read routes (<code>GET</code>, <code>HEAD</code>, <code>OPTIONS</code>) backed by ≥ 2 upstream instances. For state-mutating write routes (<code>POST /v1/bookings</code>, <code>POST /v1/payments</code>), explicitly set <strong><code>retries: 0</code></strong> in Kong as <strong>defense in depth</strong> — even though Kong/Nginx already avoids retrying <code>POST</code> post-send by default, <code>retries: 0</code> also blocks pre-send retries and guards against anyone later enabling <code>non_idempotent</code> — and always pair it with a backend-enforced <code>Idempotency-Key</code> so client/SDK retries after <code>504</code> stay safe.</li>
  <li><strong>Enforce a Retry Budget (typically 10%–20% of normal traffic):</strong> If 100% of requests start failing because the database is down, retrying every single request instantly doubles or triples the traffic smashing the recovering database. A Retry Budget stops issuing retries once retries exceed a small cap (e.g., 20% of active requests) and lets the Circuit Breaker take over.</li>
  <li><strong>Never let retries exceed the end-to-end deadline:</strong> If your route budget is 2 seconds total, two retries with a 1.5-second timeout each will always exceed the caller&#39;s patience. Make each attempt&#39;s timeout short enough that total attempts still finish inside the outer timeout funnel.</li>
</ol>

<h3>3. The 3-state Circuit Breaker — and the crucial boundary between Kong 3.9 OSS and app-level breakers</h3>
<p>An electrical circuit breaker in your dorm room does not keep sending electricity through a shorted toaster hoping it magically heals — it <strong>trips open</strong> to save the whole apartment from catching fire. A software <strong>Circuit Breaker</strong> protects both the caller (returns fast instead of waiting on timeouts) and the struggling backend (gives it breathing room to recover instead of hammering it with fresh traffic).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">State 1</span><span class="lz-t">CLOSED (Normal)</span><span class="lz-d">Traffic flows to upstream normally. Gateway counts consecutive <code>5xx</code>, TCP failures, or timeouts (ignoring client <code>4xx</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Trip Event</span><span class="lz-t">Failure Threshold Reached</span><span class="lz-d">For example, 3 consecutive failures (or error rate &gt; 50% in a rolling window) flips the switch to <code>OPEN</code> and starts a cooldown timer.</span></div>
  <div class="lz-step"><span class="lz-k">State 2</span><span class="lz-t">OPEN (Fail-Fast / Fallback)</span><span class="lz-d">Zero requests touch the sick upstream! Gateway immediately serves a fallback (stale cache / default JSON) or fail-fast <code>503 + Retry-After</code> in ~1–3 ms.</span></div>
  <div class="lz-step"><span class="lz-k">State 3</span><span class="lz-t">HALF-OPEN (Cautious Probe)</span><span class="lz-d">When cooldown expires, gateway lets only <strong>1 probe request</strong> (or active <code>/healthz</code> check) through. Success → back to <code>CLOSED</code>; failure → snap right back to <code>OPEN</code>!</span></div>
</div>

<h4>Critical truth for Kong 3.9 OSS: Upstream Health-Check Circuit Breaker vs. App-Level Circuit Breaker</h4>
<p>This is a point many tutorials gloss over — and interviewers love catching candidates who confuse the two layers. In <strong>Kong 3.9 OSS</strong>, there is <em>no built-in open-source plugin</em> that acts like Resilience4j (Spring Boot) or Opossum (Node.js) returning custom fallback JSON per endpoint. Instead, Kong implements circuit breaking at the <strong>Upstream Target layer</strong> via <strong>Passive + Active Health Checks</strong> (introduced in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Lesson 1.2</a>):</p>
<ul>
  <li><strong>Passive Health Check = the <code>CLOSED → OPEN</code> trip mechanism:</strong> Kong inspects real proxied traffic (zero extra probe traffic!). When a target hits <code>unhealthy.http_failures</code> (e.g., 3 consecutive <code>500/502/503/504</code> responses), <code>unhealthy.timeouts</code>, or <code>unhealthy.tcp_failures</code>, Kong marks that target <code>UNHEALTHY</code> and stops routing traffic to it.</li>
  <li><strong>Active Health Check = the <code>OPEN → HALF-OPEN → CLOSED</code> recovery probe:</strong> Remember from Lesson 1.2 that Passive checks alone can <em>never</em> heal a target (once Kong stops sending real traffic to it, Kong sees no new 200s!). Pairing Passive with Active checks (e.g., polling <code>GET /healthz</code> every 5 seconds while unhealthy) automatically detects recovery and flips the target back to <code>HEALTHY</code>.</li>
  <li><strong>When every target is <code>UNHEALTHY</code> (or healthy weight drops below <code>healthchecks.threshold</code>):</strong> Kong stops forwarding and immediately fails fast with <code>503 Service Unavailable</code>.</li>
</ul>

<table>
  <thead>
    <tr><th>Dimension</th><th>Kong 3.9 OSS (Passive + Active Health Checks)</th><th>App / BFF Circuit Breaker (Spring Resilience4j / Node.js)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Granularity</strong></td><td>Per <strong>upstream target</strong> (container/IP:port)</td><td>Per <strong>endpoint, downstream dependency, or business call</strong></td></tr>
    <tr><td><strong>Trip signals</strong></td><td>Consecutive TCP errors, timeouts, configured HTTP status codes (<code>500/502/503/504</code>)</td><td>Error-rate %, sliding window, slow-call duration threshold (e.g., p95 &gt; 500 ms even if HTTP 200!)</td></tr>
    <tr><td><strong>Recovery (Half-Open)</strong></td><td>Active HTTP/TCP probes to <code>/healthz</code> on an interval (or manual Admin API toggle)</td><td>Permits <code>N</code> real canary probe calls after cooldown; closes on <code>K</code> successes</td></tr>
    <tr><td><strong>Fallback response</strong></td><td>Fails over to remaining healthy targets, or returns fail-fast <code>503</code> (or static response via manual <code>request-termination</code>)</td><td>Rich domain fallback: stale Redis cache, empty widget array, secondary provider chain, partial UI assembly</td></tr>
    <tr><td><strong>State sharing</strong></td><td>Shared across workers within a Kong node (via <code>ngx.shared.DICT</code> / <code>kong_healthchecks</code>), independent across Kong nodes</td><td>Local per app instance (or coordinated via Redis/service mesh when needed)</td></tr>
    <tr><td><strong>Best role in LabFlow</strong></td><td>Evicting dead/slow containers fast and keeping traffic on healthy replicas</td><td>Protecting calls from BFF/Spring Boot to optional services (AI tips, notifications, external APIs) with smart fallbacks</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — assuming Kong 3.9 OSS has a plug-and-play "circuit-breaker" plugin that returns custom fallback JSON, or turning on Passive Health Checks without Active Health Checks.</strong> First, never invent a non-existent <code>circuit-breaker</code> plugin name in <code>kong.yml</code> for Kong 3.9 OSS — use <code>upstream.healthchecks.passive</code> + <code>upstream.healthchecks.active</code> for target-level circuit breaking, and place business-aware JSON fallbacks in your BFF/service (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Lesson 4.4</a>). Second, if you enable <em>only</em> <code>passive</code> health checks, a temporarily overloaded container trips to <code>UNHEALTHY</code> (Open) and stays permanently exiled even after it recovers — because no traffic reaches it to prove it is healthy again! Always pair Passive tripping with Active <code>/healthz</code> recovery probes.</p></div>

<h3>4. Graceful degradation and four fallback patterns</h3>
<p>Imagine your favorite campus café loses power to its espresso machine. A brittle café locks the front door and sends every customer away (total outage — <code>500/503</code> on the entire site). A café designed for <strong>graceful degradation</strong> keeps selling iced tea, sandwiches, and pastries at full speed, and simply tapes a polite sign on the espresso counter: <em>"Espresso temporarily unavailable — iced tea ready now."</em></p>
<p>In LabFlow, when a student opens the dashboard to book a lab room before a deadline, the screen fetches three things: (1) core room list (<code>GET /v1/rooms</code>), (2) optional AI room recommendations (<code>GET /v1/recommendations</code>), and (3) booking submission (<code>POST /v1/bookings</code>). Not every endpoint should degrade the same way! Pick from four clear fallback patterns depending on business criticality:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Stale Cache Fallback</span><span class="lz-v"><strong>For read-heavy reference data (<code>GET /v1/rooms</code>):</strong> Serve the last known good cached snapshot (<code>stale-if-error</code> concept) with <code>X-Degraded: true</code> and <code>X-Fallback-Source: stale-cache</code> so users can still browse rooms while the DB recovers.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Static / Default Fallback</span><span class="lz-v"><strong>For optional widgets (<code>GET /v1/recommendations</code>, badges, AI tips):</strong> Return <code>200 OK</code> with safe empty/default JSON (<code>{"items":[],"degraded":true}</code>). The frontend hides that panel cleanly; core booking works 100%.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Secondary Provider Failover</span><span class="lz-v"><strong>For interchangeable upstreams:</strong> Route automatically to a backup replica or secondary vendor (exactly like <code>cuongthai.com</code>&#39;s LLM chain: Provider 1 → Provider 2 → Provider 3).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Fail-Fast + Load Shedding</span><span class="lz-v"><strong>For critical writes (<code>POST /v1/bookings</code>, payments):</strong> NEVER fake a <code>200 OK</code>! Return <code>503 Service Unavailable</code> + <code>Retry-After</code> in milliseconds while preserving capacity for already-running writes, and show a clear retry banner in the UI.</span></div>
</div>

<p><strong>Operational kill switch in Kong 3.9 OSS:</strong> During a major incident (for instance, <code>ai-tips-svc</code> is thrashing the shared database during exam-week peak), you do not even have to deploy new backend code to shed that optional feature. In Kong 3.9 OSS, you can attach the built-in open-source <strong><code>request-termination</code></strong> plugin to <code>/v1/ai-tips</code> (<code>ai-tips-route</code>) in <code>kong.yml</code> to immediately short-circuit all traffic to that route with <code>status_code: 200</code> and body <code>{"service":"ai-tips","tips":[],"degraded":true}</code> (or <code>503</code>), instantly freeing database and CPU headroom for <code>/v1/bookings</code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — faking <code>200 OK</code> on a write endpoint (or silently hiding degradation from monitoring).</strong> Returning <code>200 {"ok":true}</code> when <code>POST /v1/bookings</code> failed to reach the database is data-loss lying: the student thinks their lab is booked and shows up to a locked room. Reserve <code>200</code> fallbacks strictly for <em>non-critical reads</em>, and always stamp degraded replies with explicit headers like <code>X-Degraded: true</code> and <code>X-Fallback-Source</code> — AND count them in a separate Prometheus metric (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>). Otherwise your dashboard glows green ("100% HTTP 200!") while users have been staring at stale or empty recommendations for three days!</p></div>

<h3>5. Hands-on step-by-step: 3 runnable Node.js gateway demos + Kong 3.9 OSS config</h3>
<p>As in every lesson of this course, we keep two layers completely distinct: first, <strong>three real executable Node.js scripts</strong> running on <code>127.0.0.1</code> (ports <code>21430–21437</code>, zero external dependencies) whose output blocks below were captured verbatim from a single run on the authoring machine (macOS arm64, <strong>Node v26.8.1</strong> — timings vary slightly per machine); second, the complete declarative <strong>Kong 3.9 OSS</strong> <code>kong.yml</code> and <code>curl</code> commands for your own Docker setup (not executed on the authoring machine because Docker and Kong are not installed here — no fabricated <code>.out</code> block).</p>

<h4>Demo 1 — Proving one slow optional service kills a healthy core service, and fixing it with Bulkhead + Timeout</h4>
<p><code>chay/api-gateway-6-3-circuit-breaker/01-service-cham-keo-sap-va-vach-ngan.mjs</code> starts two services behind a mini gateway (<code>:21430</code>): healthy <code>bookings-svc</code> (<code>:21431</code>, 15 ms) and slow optional <code>ai-tips-svc</code> (<code>:21432</code>, 900 ms). Phase A shares 6 slots across both routes; Phase B adds a Bulkhead (<code>bookings=4</code>, <code>ai-tips=2</code>) plus a 250 ms timeout and degraded fallback for <code>ai-tips</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-6-3-circuit-breaker/01-service-cham-keo-sap-va-vach-ngan.mjs</span>
<span class="tok-comment">// Bulkhead caps per-service concurrency so slow ai-tips can never starve bookings</span>
const BULKHEAD_MAX = { bookings: 4, aiTips: 2 };

if (bulkheadInFlight[routeKey] &gt;= BULKHEAD_MAX[routeKey]) {
  if (routeKey === &#39;aiTips&#39;) {
    res.writeHead(200, {
      &#39;content-type&#39;: &#39;application/json&#39;,
      &#39;x-gw-mode&#39;: &#39;bulkhead&#39;,
      &#39;x-degraded&#39;: &#39;true&#39;,
      &#39;x-gw-reason&#39;: &#39;bulkhead-full-fallback&#39;,
    });
    res.end(JSON.stringify({ service: &#39;ai-tips&#39;, tips: [], degraded: true }));
    return;
  }
  res.writeHead(503, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;x-gw-reason&#39;: &#39;bookings-bulkhead-full&#39; });
  res.end(JSON.stringify({ error: &#39;bookings_busy&#39; }));
  return;
}</code></pre>

<p>Run <code>node chay/api-gateway-6-3-circuit-breaker/01-service-cham-keo-sap-va-vach-ngan.mjs</code> — real output (single run, macOS arm64, Node v26.8.1):</p>
<div class="out">=== PHASE A: SHARED POOL (6 slots, no bulkhead) — slow ai-tips kills healthy bookings ===
[CORE] bookings#1 -&gt; HTTP 503 in    9ms reason=shared-pool-exhausted
[CORE] bookings#2 -&gt; HTTP 503 in   10ms reason=shared-pool-exhausted
[CORE] bookings#3 -&gt; HTTP 503 in   10ms reason=shared-pool-exhausted
[CORE] bookings#4 -&gt; HTTP 503 in   11ms reason=shared-pool-exhausted
SUMMARY bookings (core): 200=0/4, 503=4/4, max_latency=11ms
SUMMARY ai-tips  (opt) : live200=6/6, degraded200=0/6, 503=0/6

=== PHASE B: BULKHEAD (bookings=4, ai-tips=2) + 250ms timeout + fallback ===
[CORE] bookings#1 -&gt; HTTP 200 in   21ms reason=ok
[CORE] bookings#2 -&gt; HTTP 200 in   21ms reason=ok
[CORE] bookings#3 -&gt; HTTP 200 in   22ms reason=ok
[CORE] bookings#4 -&gt; HTTP 200 in   21ms reason=ok
SUMMARY bookings (core): 200=4/4, 503=0/4, max_latency=22ms
SUMMARY ai-tips  (opt) : live200=0/6, degraded200=6/6, 503=0/6</div>

<p>Look at those numbers side by side. In Phase A, <code>bookings-svc</code> was 100% healthy (15 ms), yet <strong>all 4 core booking requests died with <code>503</code></strong> simply because 6 slow <code>ai-tips</code> requests occupied every slot in the shared pool! In Phase B, isolating concurrency with a bulkhead + 250 ms timeout restored <code>bookings</code> to <strong>4/4 HTTP 200 in 21–22 ms</strong>, while <code>ai-tips</code> degraded gracefully to empty tips with zero UI crash.</p>

<h4>Demo 2 — Full 3-state Circuit Breaker (<code>CLOSED → OPEN → HALF_OPEN → CLOSED</code>) + Stale Cache, Default &amp; Fail-Fast fallbacks</h4>
<p><code>chay/api-gateway-6-3-circuit-breaker/02-circuit-breaker-3-trang-thai-va-fallback.mjs</code> runs a gateway on <code>:21433</code> in front of <code>rooms-svc</code> (<code>:21434</code>) and <code>bookings-write-svc</code> (<code>:21435</code>). Watch how the breaker trips after 3 consecutive <code>503</code> errors, protects the sick upstream (<code>delta=0</code> hits while <code>OPEN</code>), serves three different fallback policies, snaps back to <code>OPEN</code> when the first <code>HALF_OPEN</code> probe still fails, and closes cleanly once <code>rooms-svc</code> recovers:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-6-3-circuit-breaker/02-circuit-breaker-3-trang-thai-va-fallback.mjs</span>
canPass() {
  if (this.state === &#39;CLOSED&#39;) return { allowed: true, probe: false };
  if (this.state === &#39;OPEN&#39;) {
    if (Date.now() - this.openedAt &gt;= this.cooldownMs) {
      this.state = &#39;HALF_OPEN&#39;;
      this.halfOpenSuccesses = 0;
      this.halfOpenInFlight = true;
      return { allowed: true, probe: true };
    }
    return { allowed: false, probe: false };
  }
  <span class="tok-comment">// HALF_OPEN: allow only ONE probe at a time so traffic does not flood a recovering pod</span>
  if (this.halfOpenInFlight) return { allowed: false, probe: false };
  this.halfOpenInFlight = true;
  return { allowed: true, probe: true };
}</code></pre>

<p>Run <code>node chay/api-gateway-6-3-circuit-breaker/02-circuit-breaker-3-trang-thai-va-fallback.mjs</code> — real output:</p>
<div class="out">=== PHASE 1: CLOSED (healthy) — warm up stale cache ===
[healthy-1         ] GET /v1/rooms           -&gt; 200 (19ms) cb=CLOSED degraded=false fallback=none retryAfter=-
upstream roomsHits=1

=== PHASE 2: rooms-svc fails 503 x3 -&gt; breaker trips CLOSED -&gt; OPEN ===
[fail-1            ] GET /v1/rooms           -&gt; 503 (4ms) cb=CLOSED degraded=false fallback=none retryAfter=-
[fail-2            ] GET /v1/rooms           -&gt; 503 (5ms) cb=CLOSED degraded=false fallback=none retryAfter=-
[fail-3-trips      ] GET /v1/rooms           -&gt; 503 (4ms) cb=OPEN degraded=false fallback=none retryAfter=-
upstream roomsHits=4 (breaker is now OPEN)

=== PHASE 3: OPEN — fast fallback without touching rooms-svc ===
[open-stale-1      ] GET /v1/rooms           -&gt; 200 (3ms) cb=OPEN degraded=true fallback=stale-cache retryAfter=-
[open-stale-2      ] GET /v1/rooms           -&gt; 200 (2ms) cb=OPEN degraded=true fallback=stale-cache retryAfter=-
upstream roomsHits stayed at 4 (delta=0) — upstream protected!
[opt-static-def    ] GET /v1/recommendations -&gt; 200 (2ms) cb=OPEN degraded=true fallback=static-default retryAfter=-

=== PHASE 3B: WRITE path (POST /v1/bookings) — Fail-Fast 503, NEVER fake 200 ===
[write-fail-1      ] POST /v1/bookings        -&gt; 503 (4ms) cb=CLOSED degraded=n/a fallback=none retryAfter=-
[write-fail-2-trips] POST /v1/bookings        -&gt; 503 (3ms) cb=OPEN degraded=n/a fallback=none retryAfter=-
[write-open-fast   ] POST /v1/bookings        -&gt; 503 (2ms) cb=OPEN degraded=n/a fallback=fail-fast retryAfter=1
upstream bookingsWriteHits stayed at 2 (delta=0)

=== PHASE 4: cooldown expires -&gt; HALF_OPEN probe fails -&gt; re-OPEN ===
[probe-still-bad   ] GET /v1/rooms           -&gt; 503 (3ms) cb=OPEN degraded=false fallback=none retryAfter=-

=== PHASE 5: cooldown expires again, rooms-svc healthy -&gt; HALF_OPEN -&gt; CLOSED ===
[probe-ok-closes   ] GET /v1/rooms           -&gt; 200 (3ms) cb=CLOSED degraded=false fallback=none retryAfter=-
[normal-again      ] GET /v1/rooms           -&gt; 200 (3ms) cb=CLOSED degraded=false fallback=none retryAfter=-
final upstream roomsHits=7</div>

<p>Read Phase 3 and Phase 3B carefully: once <code>rooms</code> tripped <code>OPEN</code>, <code>upstream roomsHits</code> froze at <code>4 (delta=0)</code> while callers received stale room snapshots in <strong>2–3 ms</strong>. Meanwhile, on the write path <code>POST /v1/bookings</code>, the open breaker returned <strong><code>503</code> + <code>Retry-After: 1</code> in 2 ms</strong> without touching the database — honest fail-fast, never a fake <code>200</code>.</p>

<h4>Demo 3 — Unsafe <code>POST</code> retry in a custom proxy/BFF creating 3 duplicate orders + Circuit-Breaker Poisoning attack &amp; defense</h4>
<p><code>chay/api-gateway-6-3-circuit-breaker/03-bay-retry-va-dau-doc-cau-dao.mjs</code> runs on <code>:21436</code> / <code>:21437</code>. Part A models what happens when a custom proxy, BFF, or SDK blindly retries <code>POST /v1/bookings</code> after a 150 ms <code>read_timeout</code> while the backend already wrote the row and takes 260 ms to reply (comparing <code>retries=2</code> vs. <code>retries=0</code>; remember Kong/Nginx itself does not retry <code>POST</code> post-send unless <code>non_idempotent</code> is enabled, so <code>retries: 0</code> in Kong is defense in depth alongside backend <code>Idempotency-Key</code>). Part B simulates an attacker shooting <code>GET /v1/rooms?id=bad</code> (<code>400 Bad Request</code>) to poison a misconfigured circuit breaker that counts <code>4xx</code> errors:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-6-3-circuit-breaker/03-bay-retry-va-dau-doc-cau-dao.mjs</span>
<span class="tok-comment">// NEVER count client 4xx errors toward tripping a circuit breaker!</span>
const isFailure = count4xxAsBreakerFailure
  ? up.status &gt;= 400 <span class="tok-comment">// MISCONFIGURED: attacker can trip breaker with 400/404</span>
  : up.status &gt;= 500; <span class="tok-comment">// SAFE: only genuine upstream 5xx / timeout / TCP errors trip breaker</span></code></pre>

<p>Run <code>node chay/api-gateway-6-3-circuit-breaker/03-bay-retry-va-dau-doc-cau-dao.mjs</code> — real output:</p>
<div class="out">=== PART A1: UNSAFE — Custom proxy/BFF retries POST x2 after 150ms read_timeout ===
client_click=1 -&gt; HTTP 504, gw_attempts=3, orders_created_in_db=3 [ORD-1, ORD-2, ORD-3]

=== PART A2: SAFE — retries=0 on POST write path (defense-in-depth) ===
client_click=1 -&gt; HTTP 504, gw_attempts=1, orders_created_in_db=1 [ORD-1]

=== PART B1: ATTACK — Circuit-Breaker Poisoning when 4xx is counted ===
[ATTACKER #1] GET /v1/rooms?id=bad -&gt; HTTP 400 cb=CLOSED
[ATTACKER #2] GET /v1/rooms?id=bad -&gt; HTTP 400 cb=CLOSED
[ATTACKER #3] GET /v1/rooms?id=bad -&gt; HTTP 400 cb=OPEN
[LEGIT USER ] GET /v1/rooms        -&gt; HTTP 503 cb=OPEN (DENIED BY POISONED BREAKER!)

=== PART B2: DEFENSE — Ignore 4xx, count only 5xx/timeouts ===
[ATTACKER #1] GET /v1/rooms?id=bad -&gt; HTTP 400 cb=CLOSED
[ATTACKER #2] GET /v1/rooms?id=bad -&gt; HTTP 400 cb=CLOSED
[ATTACKER #3] GET /v1/rooms?id=bad -&gt; HTTP 400 cb=CLOSED
[LEGIT USER ] GET /v1/rooms        -&gt; HTTP 200 cb=CLOSED (PROTECTED!)</div>

<h4>Corresponding Kong 3.9 OSS declarative config (<code>kong.yml</code>) and <code>curl</code> commands</h4>
<p><em>(This Kong 3.9 OSS configuration and the <code>curl</code> commands below were NOT executed on the authoring machine because Docker and Kong are not installed here — no <code>.out</code> block is attached; equivalent mechanisms were verified live in Demos 1–3 above. Notice we strictly use open-source Kong 3.9 capabilities: separate read/write services for <code>retries</code>, <code>upstream</code> with paired Passive + Active health checks that ignore <code>4xx</code>, and optional <code>request-termination</code> as an incident kill switch. Authentication plugins such as <code>key-auth</code>/<code>jwt</code> from Chapter 2 are omitted here to keep the resilience config focused.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS (DB-less, _format_version: "3.0")</span>
<span class="tok-comment"># Safe retries (read=2, write=0) + Passive/Active health-check circuit breaker + kill switch</span>
_format_version: "3.0"

upstreams:
  - name: rooms-upstream
    algorithm: least-connections
    healthchecks:
      threshold: 1
      passive:
        type: http
        healthy:
          http_statuses: [200, 201, 204, 301, 302]
          successes: 2
        unhealthy:
          <span class="tok-comment"># CRITICAL: only 5xx + timeouts + TCP failures trip the target — NEVER 400/401/404!</span>
          http_statuses: [500, 502, 503, 504]
          http_failures: 3
          timeouts: 3
          tcp_failures: 2
      active:
        type: http
        http_path: /healthz
        timeout: 2
        healthy:
          interval: 10
          successes: 2
          http_statuses: [200]
        unhealthy:
          interval: 5
          http_failures: 3
          timeouts: 3
    targets:
      - target: host.docker.internal:21434
        weight: 100
      - target: host.docker.internal:21438
        weight: 100

services:
  <span class="tok-comment"># 1. Read service: safe to retry onto another healthy replica (retries: 2)</span>
  - name: rooms-read-svc
    host: rooms-upstream
    path: /v1/rooms
    retries: 2
    connect_timeout: 1000
    read_timeout: 2000
    write_timeout: 2000
    routes:
      - name: rooms-read-route
        paths: ["/v1/rooms"]
        methods: ["GET", "HEAD"]
        strip_path: true

  <span class="tok-comment"># 2. Write service: set retries: 0 as defense-in-depth (blocks pre-send retries / non_idempotent overrides; pair with backend Idempotency-Key)</span>
  - name: bookings-write-svc
    url: http://host.docker.internal:21435/v1/bookings
    retries: 0
    connect_timeout: 1000
    read_timeout: 3000
    write_timeout: 3000
    routes:
      - name: bookings-write-route
        paths: ["/v1/bookings"]
        methods: ["POST"]
        strip_path: true

  <span class="tok-comment"># 3. Optional feature with an incident kill-switch (uncomment request-termination to degrade)</span>
  - name: ai-tips-svc
    url: http://host.docker.internal:21432/v1/ai-tips
    retries: 0
    connect_timeout: 500
    read_timeout: 500
    write_timeout: 500
    routes:
      - name: ai-tips-route
        paths: ["/v1/ai-tips"]
        methods: ["GET"]
        strip_path: true
        <span class="tok-comment"># Uncomment during an outage to shed load and return graceful empty JSON immediately:</span>
        <span class="tok-comment"># plugins:</span>
        <span class="tok-comment">#   - name: request-termination</span>
        <span class="tok-comment">#     config:</span>
        <span class="tok-comment">#       status_code: 200</span>
        <span class="tok-comment">#       content_type: "application/json"</span>
        <span class="tok-comment">#       body: '{"service":"ai-tips","tips":[],"degraded":true}'</span></code></pre>

<p><strong>Why is there no Bulkhead plugin in <code>kong.yml</code>?</strong> Even though Section 1 and Demo 1 placed the <strong>Bulkhead</strong> (capping simultaneous in-flight requests per route) as Shield #1, <strong>Kong 3.9 OSS has no built-in open-source bulkhead plugin</strong> for per-route in-flight concurrency limits — the built-in <code>rate-limiting</code> plugin only caps request counts per time window (requests per second/minute), not how many stalled connections stay open concurrently. In real Kong OSS deployments, teams enforce concurrency bulkheads either at the underlying <strong>Nginx/OpenResty layer via the <code>limit_conn</code> directive</strong> (injected via custom Nginx config) or by placing <strong>per-service semaphores / isolated worker pools inside the BFF or application layer</strong> (as demonstrated in Demo 1).</p>

<p><strong>Keeping persistent mock upstreams alive before running <code>curl</code> against Docker Kong:</strong> All three scripts in <code>chay/api-gateway-6-3-circuit-breaker/</code> are self-contained demos that shut down immediately after printing their results (and Demo 2&#39;s <code>:21434</code> does not expose <code>/healthz</code> or <code>?id=bad -&gt; 400</code>, while <code>:21438</code> is unused). If you want to test the <code>curl</code> commands below against a real <code>kong:3.9</code> container, first run this small persistent mock server on your host (keep it open until <code>Ctrl+C</code>) so ports <code>21434</code>, <code>21438</code>, <code>21435</code>, and <code>21432</code> stay listening:</p>

<pre><code class="language-javascript"><span class="tok-comment">// mock-kong-upstreams.mjs — run in a separate terminal while testing Docker kong:3.9</span>
import http from &#39;node:http&#39;;

const start = (port, handler) =&gt;
  http.createServer(handler).listen(port, &#39;0.0.0.0&#39;, () =&gt; console.log(&#39;Mock up on :&#39; + port));

const roomsHandler = (replica) =&gt; (req, res) =&gt; {
  if (req.url === &#39;/healthz&#39;) {
    res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39; });
    return res.end(JSON.stringify({ status: &#39;ok&#39;, replica }));
  }
  if (req.url.includes(&#39;id=bad&#39;)) {
    res.writeHead(400, { &#39;content-type&#39;: &#39;application/json&#39; });
    return res.end(JSON.stringify({ error: &#39;invalid_room_id&#39; }));
  }
  if (req.url.includes(&#39;fail=503&#39;)) {
    res.writeHead(503, { &#39;content-type&#39;: &#39;application/json&#39; });
    return res.end(JSON.stringify({ error: &#39;simulated_outage&#39;, replica }));
  }
  res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39; });
  res.end(JSON.stringify({ replica, rooms: [&#39;A301&#39;, &#39;B204&#39;] }));
};

start(21434, roomsHandler(&#39;rooms-a&#39;));
start(21438, roomsHandler(&#39;rooms-b&#39;));
start(21435, (req, res) =&gt; {
  res.writeHead(201, { &#39;content-type&#39;: &#39;application/json&#39; });
  res.end(JSON.stringify({ bookingId: &#39;BK-1&#39;, status: &#39;created&#39; }));
});
start(21432, (req, res) =&gt; {
  setTimeout(() =&gt; {
    res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39; });
    res.end(JSON.stringify({ service: &#39;ai-tips&#39;, tips: [&#39;Lab A301 is quiet at 14:00&#39;] }));
  }, 900);
});</code></pre>

<p>With those persistent mock upstreams running and Docker Kong listening on proxy port <code>8000</code> and Admin API locked to <code>127.0.0.1:8001</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Verify read route works normally</span>
curl -i http://127.0.0.1:8000/v1/rooms

<span class="tok-comment"># 2. Inspect live target health state (HEALTHY vs UNHEALTHY) via local Admin API</span>
curl -s http://127.0.0.1:8001/upstreams/rooms-upstream/health

<span class="tok-comment"># 3. Send 3 bad requests (400) and verify Admin API still reports HEALTHY (no poisoning)</span>
curl -i "http://127.0.0.1:8000/v1/rooms?id=bad"

<span class="tok-comment"># 4. After enabling request-termination on ai-tips-route, verify immediate degraded 200 JSON</span>
curl -i http://127.0.0.1:8000/v1/ai-tips</code></pre>

<p><em>When you run these commands against a real <code>kong:3.9</code> container backed by <code>mock-kong-upstreams.mjs</code>, command 1 returns <code>HTTP/1.1 200 OK</code> from a healthy target; command 2 prints JSON listing each target with <code>"health": "HEALTHY"</code> (if you send <code>?fail=503</code> repeatedly, a target flips to <code>"UNHEALTHY"</code> after 3 consecutive <code>503</code>/timeout errors, then automatically flips back to <code>"HEALTHY"</code> once active <code>/healthz</code> probes pass twice); command 3 returns <code>400 Bad Request</code> without changing target health; and command 4 returns <code>HTTP/1.1 200 OK</code> in ~1 ms with <code>{"service":"ai-tips","tips":[],"degraded":true}</code> without touching the slow upstream.</em></p>

<h3>6. Attacker mindset, real-world lessons, and the bridge to Distributed Systems</h3>
<p>Resilience mechanisms themselves become attack targets if you misconfigure them (mapped to <strong>OWASP API4:2023 — Unrestricted Resource Consumption</strong> and <strong>API8:2023 — Security Misconfiguration</strong>):</p>

<div class="callout danger">
  <p><strong>Two real ways attackers abuse retries and circuit breakers at the API Gateway:</strong></p>
  <ol>
    <li><strong>Circuit-Breaker Poisoning (Self-Inflicted DoS):</strong> As proven in Demo 3 Part B, if a misconfigured breaker counts <code>400</code>, <code>401</code>, or <code>404</code> responses, an attacker needs just 3–5 invalid requests (no massive botnet required!) to flip your breaker <code>OPEN</code> and lock out every legitimate user! <em>Defense:</em> trip strictly on <code>5xx</code>, timeouts, and network errors — never client <code>4xx</code>.</li>
    <li><strong>Slow-Endpoint Slot Exhaustion + Retry Amplification:</strong> An attacker intentionally floods an uncached heavy endpoint (or an endpoint calling a slow third-party API) to pin all gateway slots, while a loose retry policy multiplies each failed call 3×–5× against your own database. <em>Defense:</em> combine rate limiting (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>), per-service bulkheads, short timeouts, and a Retry Budget.</li>
  </ol>
</div>

<p><strong>Lesson from Meta/Facebook (04/10/2021):</strong> In Meta&#39;s official postmortem (<code>engineering.fb.com</code>), after a routine maintenance command disconnected backbone networks and BGP routes were withdrawn, the recovery itself required careful, staged traffic restoration because slamming 100% of pent-up global traffic straight back onto cold systems triggers a secondary collapse. That is the exact intuition behind the <strong><code>HALF_OPEN</code> state</strong>: never jump blindly from <code>OPEN</code> straight to 100% full flood — let a small trickle of probes confirm the service is genuinely healthy first.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 3 — treating the API Gateway as the entire fault-tolerance story (ignoring East–West service calls).</strong> An API Gateway only sits at the <strong>North–South front door</strong> (client ↔ backend). Once a request enters <code>bookings-svc</code> and that service calls <code>rooms-svc</code>, PostgreSQL, or a payment provider behind the scenes, Kong cannot see or break those internal East–West calls! Worse yet, in a distributed system you can never distinguish with 100% certainty between a <em>crashed</em> service and a <em>very slow</em> network. Understanding that boundary is exactly why this chapter links forward to Distributed Systems.</p></div>

<h4>Where API Gateway stops and Distributed Systems begins</h4>
<p>Think of your gateway as the sturdy lobby doors and circuit breaker panel of the building. Inside the building, dozens of rooms coordinate over unreliable wires. You will study those deeper mechanics in detail in the upcoming <a href="/courses/distributed-systems">Distributed Systems</a> course (and see complementary patterns in <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4 — SLOs &amp; designing for failure</a>):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Unreliable networks: slow vs. dead</div><div class="lz-nsub">Why a timeout only means "I did not hear back in time" — never "the write did not happen." You will study this deeply in <a href="/courses/distributed-systems/learn?lessonSlug=dist-1-2-mang-khong-tin-cay">Distributed Systems 1.2</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Partial failure &amp; cascading collapse</div><div class="lz-nsub">How one degraded shard or internal microservice ripples across a whole cluster — explored thoroughly in <a href="/courses/distributed-systems/learn?lessonSlug=dist-1-3-partial-failure">Distributed Systems 1.3</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cross-service idempotency</div><div class="lz-nsub">Making retries safe across multiple services and databases — covered in <a href="/courses/distributed-systems/learn?lessonSlug=dist-9-2-idempotency-key">Distributed Systems 9.2</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chaos engineering &amp; load shedding</div><div class="lz-nsub">Deliberately injecting latency/503s in staging to prove breakers and fallbacks actually fire — coming in <a href="/courses/distributed-systems/learn?lessonSlug=dist-10-3-chaos">Distributed Systems 10.3</a>, <a href="/courses/ddos-protection/learn?lessonSlug=ddos-10-4-uu-tien">DDoS Protection 10.4</a>, and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-3-mau-ben">Operating Large Systems 11.3</a>.</div></div></div>
</div>

<p>And what if the <strong>gateway itself</strong> crashes? That is the Single Point of Failure question coming up in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1</a>.</p>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>Every timeout, retry, and health-check parameter lives in Git with peer review:</strong> Changing <code>retries: 0</code> to <code>retries: 5</code> on a checkout route or adding <code>400</code> into <code>unhealthy.http_statuses</code> is a Sev-1 outage waiting to happen. Teams commit <code>kong.yml</code> in Git (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>), review diffs like production code, keep the Admin API off the public Internet, and test every change on staging first.</li>
  <li><strong>Classify every route into Tier-0 (core) vs. Tier-2 (optional) before writing fallbacks:</strong> Production teams maintain a simple table: <em>"If <code>ai-tips</code> or <code>recommendations</code> dies, degrade silently with empty JSON; if <code>bookings</code> or <code>auth</code> dies, fail fast with <code>503 + Retry-After</code> and page on-call."</em></li>
  <li><strong>Track p95 latency, 5xx rate, breaker state, and degraded-response rate per route:</strong> Never rely solely on overall HTTP 200 rate (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-4-canh-bao">Lesson 5.4</a>). Alert whenever a Kong target flips <code>UNHEALTHY</code> or whenever <code>X-Degraded: true</code> exceeds 1% of traffic.</li>
  <li><strong>Run Game Days / fault injection on staging:</strong> A fallback or circuit breaker you have never tested will almost certainly fail during a real outage (e.g., stale cache key mismatch or broken JSON schema). Teams periodically inject 503s or 2-second delays on staging to verify the breaker trips, the dashboard alerts, and core bookings stay 200 OK.</li>
  <li><strong>Pair safe releases (Canary) with pre-written rollback criteria:</strong> When rolling out v2 in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>, if the canary target triggers passive health-check trips or breaches p95 latency thresholds, the team immediately rolls weight back to 0% rather than waiting for customers to complain.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why is a slow microservice often more dangerous than one that crashes completely, and what are the three states of a Circuit Breaker?"</strong>
    <p><em>Model answer:</em> A crashed service refuses connections in ~1 ms so threads and sockets are freed immediately. A slow service pins connections, worker slots, and memory for seconds — exhausting the gateway&#39;s shared pool and causing a cascading failure that takes down healthy services too. A Circuit Breaker stops that chain using three states: <strong>Closed</strong> (normal flow while counting failures), <strong>Open</strong> (threshold breached — fail fast or return a fallback immediately without touching the sick backend during a cooldown period), and <strong>Half-Open</strong> (after cooldown, let a tiny number of probe requests through: success closes the breaker; failure re-opens it).</p>
    <p><em>Follow-up "why" question:</em> "Why do we need the Half-Open state instead of jumping straight from Open back to Closed after the cooldown timer ends?"</p>
    <p><em>Common mistake:</em> Describing only "Open stops requests" and forgetting how the system safely detects recovery without flooding a still-broken backend.</p>
  </li>
  <li><strong>[1–2 years] "In Kong Gateway (open source), how do retries and circuit breaking actually work? What happens if you leave default retries on a <code>POST /bookings</code> route?"</strong>
    <p><em>Model answer:</em> In Kong 3.9 OSS, <code>service.retries</code> fails over immediately to <em>other</em> targets in the upstream pool (no exponential backoff sleep). Because Kong runs on OpenResty/Nginx, <code>proxy_next_upstream</code> by default does <strong>not</strong> retry non-idempotent <code>POST</code> once the request has already been sent to the upstream (unless <code>non_idempotent</code> is enabled). However, after a <code>read_timeout</code> returns <code>504</code>, a client/mobile SDK, BFF, or custom proxy that retries <code>POST</code> (or a proxy with <code>non_idempotent</code>) will create duplicate bookings unless the backend enforces an <code>Idempotency-Key</code> — so we still explicitly set <code>retries: 0</code> on write routes in Kong as <strong>defense in depth</strong> (blocking pre-send retries and guarding against accidental <code>non_idempotent</code> overrides) alongside backend <code>Idempotency-Key</code>. For circuit breaking, Kong OSS does not ship an app-level JSON-fallback plugin; instead it uses <strong>Passive Health Checks</strong> on the upstream to trip failing targets <code>UNHEALTHY</code>, paired with <strong>Active Health Checks</strong> (<code>/healthz</code>) to probe and automatically recover them.</p>
    <p><em>Follow-up "why" question:</em> "What happens if you enable Passive Health Checks in Kong without enabling Active Health Checks?"</p>
    <p><em>Common mistake:</em> Claiming Kong OSS has a built-in <code>circuit-breaker</code> plugin that returns custom fallback JSON, or forgetting that passive health checks never self-heal on their own.</p>
  </li>
  <li><strong>[2–3 years] "Our booking page shows room list, AI recommendations, and a &#39;Book Now&#39; button. The AI service starts taking 10 seconds and throwing 503s. Design graceful degradation so students can still book rooms."</strong>
    <p><em>Model answer:</em> First, isolate concurrency with a <strong>bulkhead</strong> and a short timeout (e.g., 300–500 ms) on the AI route so it cannot steal slots from <code>rooms</code> or <code>bookings</code>. Second, put a circuit breaker in front of the AI service (or flip Kong&#39;s <code>request-termination</code> kill switch during an incident) that returns a <strong>static default fallback</strong> <code>200 {"items":[],"degraded":true}</code> with header <code>X-Degraded: true</code>. Third, protect <code>GET /v1/rooms</code> with a <strong>stale cache fallback</strong> if needed, while keeping <code>POST /v1/bookings</code> strictly <strong>fail-fast <code>503 + Retry-After</code></strong> if its own DB fails — never faking <code>200</code> on writes. Finally, emit a dedicated <code>degraded_responses_total</code> metric so on-call knows the AI widget is degraded even though HTTP 200 stays high.</p>
    <p><em>Follow-up "why" question:</em> "Why must you alert on <code>X-Degraded: true</code> even though users are seeing HTTP 200 and no crashes?"</p>
    <p><em>Common mistake:</em> Returning the same fallback (either <code>503</code> everywhere or fake <code>200</code> everywhere) without distinguishing optional reads from critical writes.</p>
  </li>
  <li><strong>[Senior 3+ years] "An attacker discovers that sending malformed query strings causes your gateway&#39;s circuit breaker to trip and block all legitimate users. Diagnose the root cause and design a defense-in-depth resilience architecture."</strong>
    <p><em>Model answer:</em> That is <strong>Circuit-Breaker Poisoning</strong>: client validation errors (<code>400</code>/<code>401</code>/<code>404</code>/<code>422</code>) were mistakenly counted as upstream failures. Fix step one: configure Kong&#39;s passive <code>unhealthy.http_statuses</code> and app-level breakers to count strictly server/network faults (<code>500</code>, <code>502</code>, <code>503</code>, <code>504</code>, timeouts, TCP errors) and ignore <code>4xx</code>. Step two: place rate limiting and input/size validation ahead of the breaker so noisy clients are shed early with <code>429</code>/<code>400</code>. Step three: enforce a Retry Budget (10%–20%) across layers so retries cannot amplify an attack, separate bulkheads by traffic tier, and validate the whole chain with periodic fault-injection drills on staging.</p>
    <p><em>Follow-up "why" question:</em> "What about <code>429 Too Many Requests</code> returned by an external third-party API (like an LLM provider) — should a downstream provider breaker count <code>429</code> or ignore it?"</p>
    <p><em>Common mistake:</em> Giving a blanket "never count any 4xx anywhere" answer without realizing that <em>upstream third-party</em> <code>429</code>/<code>401</code> (like an exhausted LLM provider key on <code>cuongthai.com</code>) is a provider-side capacity/credential fault for failover, whereas <em>end-user</em> <code>400</code>/<code>404</code> against your own API must never trip your gateway breaker.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p>Run all three Node.js demos in <code>chay/api-gateway-6-3-circuit-breaker/</code> on your machine (Node 22+), then make two targeted edits to verify you control every lever:</p>
  <ol>
    <li>Run <code>node chay/api-gateway-6-3-circuit-breaker/01-service-cham-keo-sap-va-vach-ngan.mjs</code>. Confirm Phase A fails all 4 core <code>bookings</code> requests with <code>503 shared-pool-exhausted</code> while Phase B returns <code>200=4/4</code> in ~20 ms and gracefully degrades all 6 <code>ai-tips</code> requests.</li>
    <li>Run <code>node chay/api-gateway-6-3-circuit-breaker/02-circuit-breaker-3-trang-thai-va-fallback.mjs</code>. Open the script and raise <code>successThreshold</code> of <code>breakers.rooms</code> from <code>1</code> to <code>2</code>, then add one more <code>await hit(&#39;GET&#39;, &#39;/v1/rooms&#39;, &#39;probe-ok-2&#39;);</code> in Phase 5. Re-run and verify the breaker stays <code>HALF_OPEN</code> after the first successful probe and only transitions back to <code>CLOSED</code> after the second consecutive success.</li>
    <li>Run <code>node chay/api-gateway-6-3-circuit-breaker/03-bay-retry-va-dau-doc-cau-dao.mjs</code>. Confirm Part A1 produces 3 duplicate orders (<code>ORD-1, ORD-2, ORD-3</code>), Part A2 produces 1 order, Part B1 blocks the legitimate user with <code>503</code>, and Part B2 keeps the legitimate user at <code>200 OK</code>.</li>
    <li>Draft a 4-row resilience matrix for your <strong>LabFlow</strong> gateway (ready for <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-4-lab">Lab 6</a>): list <code>GET /v1/rooms</code>, <code>POST /v1/bookings</code>, <code>GET /v1/ai-tips</code>, and <code>POST /v1/notifications</code>, specifying for each: <code>retries</code> value, timeout, Kong health-check status codes, and fallback policy (stale cache, static default, or fail-fast 503).</li>
  </ol>
  <p><strong>Done when:</strong> All three scripts exit with code <code>0</code>, your modified Demo 2 proves <code>HALF_OPEN → CLOSED</code> only after 2 consecutive healthy probes, and your 4-row LabFlow resilience matrix has <code>retries: 0</code> on every write route and zero <code>4xx</code> codes inside passive health-check failure lists.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cascading Failure</span><span class="v">A chain reaction where one slow or failing service exhausts shared resources (threads, sockets, gateway slots) and drags healthy services down with it.</span></div>
  <div class="kv"><span class="k">Bulkhead</span><span class="v">Isolating concurrency or connection pools per service (like watertight ship compartments) so one slow optional route cannot starve a core route.</span></div>
  <div class="kv"><span class="k">Circuit Breaker</span><span class="v">A 3-state switch (Closed, Open, Half-Open) that stops sending traffic to a failing backend so callers fail fast and the backend gets time to recover.</span></div>
  <div class="kv"><span class="k">Half-Open State</span><span class="v">The cautious recovery phase after cooldown where only one (or a few) probe requests test whether the upstream is truly healthy before restoring full traffic.</span></div>
  <div class="kv"><span class="k">Graceful Degradation</span><span class="v">Keeping core user journeys working when optional or struggling features fail by serving reduced/cached/default responses instead of crashing the whole page.</span></div>
  <div class="kv"><span class="k">Fallback</span><span class="v">The backup response served when a circuit is open or an upstream fails: stale cache, static default JSON, secondary provider, or honest fail-fast <code>503</code>.</span></div>
  <div class="kv"><span class="k">Retry Budget</span><span class="v">An upper cap (commonly 10%–20% of normal traffic) on how many extra retry requests a gateway or client may emit, preventing self-inflicted retry storms.</span></div>
  <div class="kv"><span class="k">Circuit-Breaker Poisoning</span><span class="v">An attack or bug where client-caused <code>4xx</code> responses are miscounted as server failures, allowing a handful of invalid requests to trip the breaker for everyone.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A slow backend is deadlier than a crashed one: by holding shared gateway slots open for seconds, one optional slow service can starve and sink a 100% healthy core service (cascading failure) unless you isolate routes with <strong>bulkheads</strong> and short <strong>timeouts</strong>.</li>
  <li>Kong&#39;s <code>service.retries</code> fails over immediately to another target in the upstream pool; keep it only on idempotent reads backed by multiple replicas and enforce a Retry Budget. While Kong/Nginx does not retry non-idempotent <code>POST</code> after sending upstream by default, client SDKs/BFFs or custom proxies frequently retry after <code>504</code> — so explicitly set <strong><code>retries: 0</code></strong> on write routes as defense in depth and enforce <code>Idempotency-Key</code> on the backend.</li>
  <li>A Circuit Breaker moves through <strong>Closed → Open → Half-Open → Closed</strong>; in Kong 3.9 OSS, upstream circuit breaking is implemented by pairing <strong>Passive Health Checks</strong> (to trip failing targets) with <strong>Active Health Checks</strong> (<code>/healthz</code> probes to recover them).</li>
  <li>Match your graceful degradation fallback to business risk: <strong>Stale Cache</strong> for reference reads, <strong>Static Default JSON</strong> (or Kong&#39;s <code>request-termination</code> kill switch) for optional widgets, <strong>Secondary Failover</strong> for interchangeable providers, and honest <strong>Fail-Fast <code>503 + Retry-After</code></strong> for critical writes — always tagged with <code>X-Degraded</code> metrics.</li>
  <li>Prevent <strong>Circuit-Breaker Poisoning</strong> by counting strictly upstream <code>5xx</code>, timeouts, and TCP errors (never end-user <code>400</code>/<code>404</code>) toward tripping the breaker.</li>
  <li>API Gateway guards the North–South front door; deeper East–West partial failure, cross-service idempotency, and chaos engineering live in the <a href="/courses/distributed-systems">Distributed Systems</a> course.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Official Documentation</span><span class="lc-sub">Reference for upstream active &amp; passive health checks, service retries/timeouts, and the open-source request-termination plugin.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong DB-less &amp; Declarative Configuration</span><span class="lc-sub">How to version retries, timeouts, health-check thresholds, and incident kill switches cleanly inside one Git-reviewed kong.yml file.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Reference</span><span class="lc-sub">Exact semantics of 502 Bad Gateway, 503 Service Unavailable, 504 Gateway Timeout, and the Retry-After response header.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Covers API4:2023 (Unrestricted Resource Consumption) and API8:2023 (Security Misconfiguration) behind slot exhaustion and misconfigured resilience controls.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Details of the October 4, 2021 Outage</span><span class="lc-sub">Official postmortem illustrating cascading operational impact and why staged traffic restoration matters after an outage.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.3 · Versioning và phát hành an toàn</span>
<h2>Khi một service chậm kéo sập cả toà nhà: retry an toàn, circuit breaker và xuống cấp nhẹ nhàng ở tầng API Gateway</h2>
<p class="lead">Một microservice chết hẳn sẽ báo lỗi tức thì trong một mili-giây. Một <strong>microservice chạy chậm</strong> nguy hiểm hơn nhiều: nó ngậm kết nối, giữ kín chỗ làm việc của gateway và treo tab trình duyệt hàng chục giây, cho tới khi các service khoẻ mạnh cùng đi qua cổng vào bị chết đói và sập theo trong một vụ <strong>hỏng dây chuyền (cascading failure)</strong>. Bài này chỉ cách chặn một backend đang yếu không được kéo chìm cả hệ thống LabFlow — kết hợp <strong>retry an toàn ở cổng</strong>, <strong>vách ngăn (bulkhead)</strong>, <strong>cầu dao ngắt mạch 3 trạng thái (circuit breaker: Đóng, Mở, Nửa mở)</strong> và <strong>xuống cấp nhẹ nhàng (graceful degradation)</strong> — đồng thời vạch ranh giới rõ ràng giữa phần Kong 3.9 OSS làm ở tầng upstream với phần thuộc về BFF và khoá Distributed Systems.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2 (Thử lại, lùi dần cấp số nhân, jitter và Idempotency-Key)</a> và <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx 3.4 (Timeout và cú 200 nói dối)</a>: bạn đã nắm cách viết hàm client lùi dần có jitter, vì sao POST cần khoá chống trùng, và các đồng hồ timeout đo chặng nào. Bài này KHÔNG giảng lại các nền tảng đó — nối tiếp phần active/passive health check và phễu timeout của các chương trước, ta đi thẳng vào <strong>cô lập sự cố ngay tại API Gateway</strong>: chứng minh chạy thật cách một service phụ chậm giết chết service lõi khoẻ mạnh, phân rõ Kong 3.9 OSS làm được gì và không làm được gì với circuit breaker, tự dựng trọn máy trạng thái Đóng/Mở/Nửa mở kèm bốn chiến lược fallback, chặn đòn đầu độc cầu dao, và nối mạch sang khoá Distributed Systems.</p></div>

<h3>1. Vì sao một service chậm nguy hiểm hơn một service chết hẳn: hỏng dây chuyền tại cổng vào</h3>
<p>Quay lại hình ảnh toà nhà văn phòng nhiều công ty của chúng ta. Giả sử quầy lễ tân ở sảnh (<strong>API Gateway</strong>) có đúng <strong>6 ghế chờ</strong> (bể kết nối / khe xử lý đồng thời dùng chung) phục vụ hai công ty ở tầng trên:</p>
<ul>
  <li><strong>Tầng 3 — Phòng Đặt lịch (<code>bookings-svc</code>, nghiệp vụ lõi):</strong> khoẻ re, xử lý xong mỗi khách chỉ mất <strong>15 ms</strong>.</li>
  <li><strong>Tầng 9 — Phòng Gợi ý học tập AI (<code>ai-tips-svc</code>, tính năng phụ):</strong> ngày thường mất 80 ms, nhưng hôm nay model AI hoặc cơ sở dữ liệu phụ bị nghẽn nên mỗi khách phải chờ tới <strong>900 ms</strong> (ngoài đời thực có khi treo 30 giây).</li>
</ul>
<p>Bây giờ đặt hai kiểu hỏng của Tầng 9 lên bàn cân:</p>
<ol>
  <li><strong>Chết hẳn (fail-fast — lỗi nhanh):</strong> Tầng 9 khoá cửa tắt đèn (lỗi TCP <code>ECONNREFUSED</code>). Lễ tân gọi lên thấy đóng cửa trong <strong>1 ms</strong>, quay lại báo khách ngay và trả ghế chờ về bể. Tầng 3 (Đặt lịch) vẫn hoạt động êm ru không sứt mẻ một sợi tóc.</li>
  <li><strong>Chạy chậm dần (gray failure — hỏng xám):</strong> Tầng 9 vẫn nhận khách nhưng bắt từng người ngồi im chờ hàng giây. Chỉ trong chớp mắt, <strong>cả 6 ghế chờ ở sảnh bị khách đi Tầng 9 chiếm sạch</strong>. Khi một sinh viên tới đặt phòng lab ở Tầng 3 (đang cực khoẻ!), quầy lễ tân không còn một ghế trống nào — sinh viên đó bị đuổi về bằng mã <code>503 Service Unavailable</code> (dịch vụ tạm không sẵn sàng) hoặc treo cho tới khi Cloudflare cắt ngang bằng lỗi <code>524</code>. <strong>Đúng một tính năng phụ chạy chậm vừa kéo sập toàn bộ tính năng lõi đang khoẻ mạnh!</strong></li>
</ol>
<p>Phản ứng domino này gọi là <strong>hỏng dây chuyền (cascading failure)</strong>. Hãy để ý mối liên hệ sát sườn với phát hành an toàn: ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>, bạn chia canary 5% lưu lượng để khoanh vùng rủi ro. Nhưng nếu nhánh canary 5% đó không crash ngay mà bị treo 30 giây mỗi request trong một bể khe xử lý <em>dùng chung</em> không có timeout ngắn, không có vách ngăn và không có cầu dao, thì chỉ 5% lưu lượng chậm ấy cũng từ từ nuốt gọn 100% ghế chờ ở sảnh và kéo sập luôn 95% người dùng đang chạy bản ổn định!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Service phụ bắt đầu chậm</span><span class="lz-d"><code>ai-tips-svc</code> chậm lên 900 ms mỗi lượt (truy vấn DB nặng, nghẽn GC hoặc cổng LLM chậm).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bể chờ dùng chung đầy kín</span><span class="lz-d">Không có giới hạn riêng theo route, các request chậm chiếm trọn toàn bộ khe xử lý/kết nối của gateway.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Service lõi khoẻ mạnh chết oan</span><span class="lz-d">Request vào <code>bookings-svc</code> (chỉ mất 15 ms) không còn chỗ chen chân — nhận <code>503</code> hoặc treo tới hết giờ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chặn đứng bằng 3 lớp lá chắn</span><span class="lz-d">Dựng <strong>Vách ngăn (Bulkhead)</strong> giới hạn chỗ riêng từng service, đặt <strong>Timeout ngắn</strong>, và gắn <strong>Cầu dao (Circuit Breaker)</strong> ngắt nhanh kèm dữ liệu dự phòng.</span></div>
</div>

<p><strong>Nếu ta tăng số ghế chờ thật lớn hoặc tăng timeout lên 60 giây thì sao?</strong> Chỉ làm cú sập nặng hơn và hồi phục lâu hơn! Tăng timeout từ 2 giây lên 30 giây nghĩa là mỗi kết nối treo bị giữ chặt lâu gấp 15 lần, ngốn RAM theo cấp số nhân trên cả gateway lẫn backend (cực kỳ chí mạng trên một VPS 6 GB RAM) trong khi người dùng thật đã đóng tab từ giây thứ năm. Liều thuốc đúng là <strong>ba bức tường phối hợp</strong>: (1) <strong>Vách ngăn (Bulkhead)</strong> — giống các khoang kín nước trên tàu thuỷ, khoanh hạn mức đồng thời riêng cho từng service để <code>ai-tips</code> không bao giờ cướp ghế của <code>bookings</code>; (2) <strong>Timeout ngắn + retry có kỷ luật</strong>; và (3) <strong>Circuit Breaker + Xuống cấp nhẹ nhàng</strong>.</p>

<div class="note-ct"><strong>Chuyện thật đang chạy trên <code>cuongthai.com</code>:</strong> Trên hạ tầng thật của <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose trên một VPS 6 GB RAM), ba ghi nhận vận hành khớp y hệt bài học hôm nay. Thứ nhất, <strong>Cloudflare tự cắt mọi request HTTP chờ quá ~100–125 giây</strong> (trả lỗi <code>524</code>) — nên việc AI chạy lâu tuyệt đối không được ôm một request chờ tới chết, mà phải stream hoặc đẩy sang chạy nền. Thứ hai, cổng gọi LLM của <code>cuongthai.com</code> vận hành đúng một <strong>chuỗi dự phòng có cầu dao thật</strong>: cổng 1 hỏng thì tự chuyển sang cổng 2 rồi cổng 3 ngay trong cùng lượt để người dùng không thấy lỗi; gặp lỗi xác thực (<code>401</code>/<code>403</code>) thì cầu dao cho cổng đó nghỉ <strong>10 phút</strong>, cứ <strong>30 giây</strong> gửi một yêu cầu dò, sống lại thì tự quay về. Thứ ba, lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị ghi oan thành "model hỏng" — hoá ra là lỗi do <strong>tải chồng</strong> khi có phép đo khác chạy song song; đo lại lúc vắng thì chạy chuẩn. Bài học xương máu: luôn kiểm xem cái gì đang chiếm tài nguyên chồng chéo trước khi vội đổ lỗi cho backend!</div>

<h3>2. Retry an toàn ở tầng Gateway: tham số <code>retries</code> của Kong thực chất làm gì (và khi nào phải đặt bằng 0)</h3>
<p>Nhiều bạn đã học lùi dần cấp số nhân ở phía client trong <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2</a> thường tưởng tham số <code>service.retries</code> của Kong cũng sẽ ngủ theo cấp số nhân (200 ms, 400 ms, 800 ms…) rồi gọi lại chính pod đang bệnh đó 5 lần. <strong>Hoàn toàn không phải!</strong> Hiểu rõ khác biệt giữa retry ở gateway và retry ở app giúp bạn né được hai tai nạn đau đớn trên production:</p>
<ul>
  <li><strong><code>service.retries</code> của Kong là chuyển nhanh sang máy khác trong bể upstream:</strong> Khi một <code>upstream</code> của Kong có nhiều target (như <code>rooms-a</code>, <code>rooms-b</code>, <code>rooms-c</code>) và Kong kết nối trượt sang <code>rooms-a</code> hoặc gặp lỗi upstream cho phép thử lại, Kong lập tức đẩy request đó sang target kế tiếp (<code>rooms-b</code>) <em>không ngủ backoff nhiều giây</em>. Cơ chế này cực tốt để che giấu một container vừa khởi động lại khi deploy — nhưng hoàn toàn vô ích (thậm chí phản tác dụng) nếu phía sau bạn chỉ có <em>một</em> container duy nhất đang quá tải!</li>
  <li><strong>Thảm hoạ nhân bản đơn hàng khi retry <code>POST</code> sau <code>read_timeout</code> (và điều Kong/Nginx thực sự làm):</strong> Bên dưới lớp vỏ, Kong chạy trên OpenResty/Nginx dùng chỉ thị <code>proxy_next_upstream</code> nên mặc định <strong>KHÔNG retry các method không luỹ đẳng</strong> (<code>POST</code>, <code>PATCH</code>, <code>LOCK</code>) một khi request đã được gửi sang upstream — trừ khi ai đó chủ động bật cờ <code>non_idempotent</code>. Trên thực tế, thảm hoạ trùng đơn sau <code>read_timeout</code> (<code>504 Gateway Timeout</code>) thường đến từ <strong>client/mobile SDK, BFF hoặc proxy tự viết</strong> (đúng như vòng lặp <code>fetch</code> trong Demo 3 Phần A bên dưới) tự động bắn lại <code>POST /v1/bookings</code> khi nhận <code>504</code> — hoặc do cấu hình Nginx/Kong bật <code>non_idempotent</code>. Nếu <code>bookings-svc</code> đã ghi xong bản ghi vào PostgreSQL nhưng mất 260 ms mới trả lời (vượt mốc timeout 150 ms), mỗi lượt retry thiếu <code>Idempotency-Key</code> ở backend sẽ sinh thêm một đơn trùng (<strong>1 lần bấm → 3 đơn đặt phòng trùng hệt nhau</strong>, chứng minh chạy thật ở Demo 3 Phần A).</li>
  <li><strong>Khuếch đại bão retry qua nhiều tầng:</strong> Như đã đo ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Bài 4.3</a>, nếu trình duyệt thử lại 3 lần, Kong thử lại 3 lần và BFF nội bộ thử lại 3 lần, một lần bấm nở thành 27 request nện thẳng vào một service đang hấp hối.</li>
</ul>

<h4>Ba luật thép cho retry ở tầng API Gateway</h4>
<ol>
  <li><strong>Tách hẳn chính sách retry giữa đường đọc và đường ghi:</strong> Chỉ bật <code>retries: 1</code> hoặc <code>2</code> cho tuyến đọc có tính luỹ đẳng — <strong>idempotent</strong> (gọi nhiều lần kết quả vẫn như một: <code>GET</code>, <code>HEAD</code>, <code>OPTIONS</code>) có từ 2 bản sao upstream trở lên. Với mọi tuyến ghi đổi trạng thái (<code>POST /v1/bookings</code>, <code>POST /v1/payments</code>), đặt dứt khoát <strong><code>retries: 0</code></strong> ngay trên Kong như một lớp <strong>phòng thủ chiều sâu (defense in depth)</strong> — dù Kong/Nginx mặc định không retry <code>POST</code> sau khi đã gửi sang upstream, <code>retries: 0</code> chặn luôn cả retry trước khi gửi lẫn rủi ro ai đó lỡ bật <code>non_idempotent</code> — và luôn đi kèm <code>Idempotency-Key</code> bắt buộc ở backend để các lượt retry từ client/SDK sau <code>504</code> không tạo đơn trùng.</li>
  <li><strong>Đặt Ngân sách thử lại (Retry Budget — thường 10%–20% lưu lượng bình thường):</strong> Khi 100% request lỗi vì cơ sở dữ liệu sập, việc tự động retry mọi request sẽ nhân đôi, nhân ba ngay lượng tải đè lên hệ thống đang cố hồi sinh. Retry Budget chặn phát sinh thêm lượt retry khi tỉ lệ retry vượt trần (ví dụ 20% lượng request đang chảy) để nhường quyền cắt mạch cho Circuit Breaker.</li>
  <li><strong>Tổng thời gian retry không bao giờ vượt trần thời gian đầu-cuối (deadline):</strong> Nếu toàn tuyến chỉ có hạn 2 giây, hai lượt retry mỗi lượt timeout 1,5 giây chắc chắn vượt quá sự kiên nhẫn của client. Timeout mỗi lần thử phải đủ ngắn để mọi lần thử cộng lại vẫn nằm gọn trong phễu timeout bên ngoài.</li>
</ol>

<h3>3. Cầu dao ngắt mạch 3 trạng thái (Circuit Breaker) — và ranh giới bắt buộc phải biết giữa Kong 3.9 OSS với mã ứng dụng</h3>
<p>Cầu dao điện (aptomat) trong phòng trọ sinh viên không bao giờ cố bơm điện vào một ấm siêu tốc đang chập mạch với hy vọng nó tự lành — nó <strong>nhảy ngắt mạch ngay</strong> để cứu cả dãy trọ khỏi cháy. <strong>Circuit Breaker (cầu dao ngắt mạch)</strong> trong phần mềm bảo vệ cùng lúc cả hai đầu: người gọi nhận phản hồi tức thì thay vì treo chờ timeout, còn backend đang ốm có khoảng lặng để hồi phục thay vì tiếp tục bị dội bom request mới.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trạng thái 1</span><span class="lz-t">CLOSED — Đóng (Bình thường)</span><span class="lz-d">Lưu lượng đi qua upstream bình thường. Gateway đếm số lỗi <code>5xx</code>, lỗi TCP hoặc timeout liên tiếp (bỏ qua lỗi <code>4xx</code> của client).</span></div>
  <div class="lz-step"><span class="lz-k">Ngưỡng nhảy</span><span class="lz-t">Vượt ngưỡng lỗi cho phép</span><span class="lz-d">Ví dụ 3 lỗi liên tiếp (hoặc tỉ lệ lỗi &gt; 50% trong cửa sổ trượt) ⇒ gạt cầu dao sang <code>OPEN</code> và bắt đầu đếm đồng hồ nghỉ (<code>cooldownMs</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Trạng thái 2</span><span class="lz-t">OPEN — Mở (Cắt nhanh / Dự phòng)</span><span class="lz-d">Không một request nào chạm tới upstream đang bệnh! Gateway lập tức trả dữ liệu dự phòng (cache cũ / JSON mặc định) hoặc cắt nhanh <code>503 + Retry-After</code> trong ~1–3 ms.</span></div>
  <div class="lz-step"><span class="lz-k">Trạng thái 3</span><span class="lz-t">HALF-OPEN — Nửa mở (Thăm dò)</span><span class="lz-d">Hết giờ nghỉ, gateway chỉ thả <strong>1 request dò</strong> (hoặc lượt kiểm tra <code>/healthz</code> chủ động) đi qua. Thành công ⇒ đóng lại <code>CLOSED</code>; vẫn lỗi ⇒ bật ngược sang <code>OPEN</code> ngay!</span></div>
</div>

<h4>Sự thật quan trọng với Kong 3.9 OSS: Cầu dao tầng Upstream (Health Check) khác cầu dao tầng ứng dụng</h4>
<p>Đây là chỗ rất nhiều tài liệu trên mạng nói mập mờ — và phỏng vấn viên cực thích bắt lỗi ứng viên trộn lẫn hai tầng. Ở bản mã nguồn mở <strong>Kong 3.9 OSS</strong>, <em>không có plugin nào tên là <code>circuit-breaker</code></em> hoạt động giống thư viện Resilience4j (Spring Boot) hay Opossum (Node.js) để tự trả JSON fallback tuỳ biến theo từng endpoint. Thay vào đó, Kong hiện thực cơ chế cầu dao ở <strong>tầng Upstream Target</strong> bằng cặp <strong>Passive + Active Health Check</strong> (đã giới thiệu ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Bài 1.2</a>):</p>
<ul>
  <li><strong>Passive Health Check (Kiểm tra bị động) = cơ chế nhảy <code>CLOSED → OPEN</code>:</strong> Kong soi trực tiếp lưu lượng thật đi qua (không tốn thêm request kiểm tra!). Khi một target chạm ngưỡng <code>unhealthy.http_failures</code> (ví dụ 3 mã <code>500/502/503/504</code> liên tiếp), <code>unhealthy.timeouts</code> hoặc <code>unhealthy.tcp_failures</code>, Kong đánh dấu target đó là <code>UNHEALTHY</code> và cắt không gửi khách sang nữa.</li>
  <li><strong>Active Health Check (Kiểm tra chủ động) = bước thăm dò <code>OPEN → HALF-OPEN → CLOSED</code>:</strong> Nhớ lại Bài 1.2: chỉ bật Passive thì target đã bị loại <em>không bao giờ tự sống lại được</em> (vì Kong ngừng gửi lưu lượng thật sang nên chẳng bao giờ thấy mã 200 mới!). Ghép thêm Active Health Check (định kỳ gọi <code>GET /healthz</code> mỗi 5 giây khi target đang <code>UNHEALTHY</code>) sẽ tự phát hiện lúc container khoẻ lại và đưa nó trở về <code>HEALTHY</code>.</li>
  <li><strong>Khi toàn bộ target đều <code>UNHEALTHY</code> (hoặc tổng trọng số khoẻ tụt dưới <code>healthchecks.threshold</code>):</strong> Kong ngừng chuyển tiếp và trả cắt nhanh <code>503 Service Unavailable</code>.</li>
</ul>

<table>
  <thead>
    <tr><th>Tiêu chí so sánh</th><th>Kong 3.9 OSS (Passive + Active Health Check)</th><th>Circuit Breaker trong App / BFF (Spring Resilience4j / Node.js)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Độ mịn quản lý</strong></td><td>Theo từng <strong>upstream target</strong> (container / IP:cổng)</td><td>Theo từng <strong>endpoint, dịch vụ phụ thuộc hoặc hàm nghiệp vụ</strong></td></tr>
    <tr><td><strong>Tín hiệu nhảy mạch</strong></td><td>Lỗi TCP, timeout, danh sách mã HTTP cấu hình (<code>500/502/503/504</code>) liên tiếp</td><td>Tỉ lệ phần trăm lỗi trong cửa sổ trượt, ngưỡng lời gọi chậm (vd p95 &gt; 500 ms dù vẫn trả HTTP 200!)</td></tr>
    <tr><td><strong>Phục hồi (Half-Open)</strong></td><td>Gọi thăm dò định kỳ tới <code>/healthz</code> (hoặc bật lại thủ công qua Admin API)</td><td>Thả <code>N</code> request thật dò sau giờ nghỉ; đủ <code>K</code> lượt xanh thì đóng mạch</td></tr>
    <tr><td><strong>Phản hồi dự phòng (Fallback)</strong></td><td>Chuyển sang target khoẻ khác, hoặc cắt nhanh <code>503</code> (hoặc trả JSON tĩnh khi bật tay <code>request-termination</code>)</td><td>Fallback giàu ngữ nghĩa: đọc bản cache cũ từ Redis, trả mảng rỗng, chuyển chuỗi nhà cung cấp dự phòng, lắp ghép giao diện một phần</td></tr>
    <tr><td><strong>Phạm vi trạng thái</strong></td><td>Chia sẻ giữa các worker trong cùng một node Kong (qua <code>ngx.shared.DICT</code> / <code>kong_healthchecks</code>), độc lập giữa các node Kong khác nhau</td><td>Cục bộ trên từng bản sao ứng dụng (hoặc phối hợp qua Redis/service mesh khi cần)</td></tr>
    <tr><td><strong>Vai trò đẹp nhất ở LabFlow</strong></td><td>Loại nhanh container chết/treo và giữ lưu lượng trên các bản sao khoẻ</td><td>Bọc các lời gọi từ BFF/Spring Boot tới service phụ (gợi ý AI, thông báo, API ngoài) kèm dữ liệu dự phòng mượt</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — tưởng Kong 3.9 OSS có sẵn plugin <code>circuit-breaker</code> tự trả JSON fallback, hoặc bật Passive Health Check mà quên bật Active Health Check.</strong> Thứ nhất, đừng bịa ra tên plugin <code>circuit-breaker</code> trong <code>kong.yml</code> cho bản Kong 3.9 OSS — hãy dùng <code>upstream.healthchecks.passive</code> + <code>upstream.healthchecks.active</code> cho cầu dao tầng máy chủ, còn fallback JSON theo nghiệp vụ thì đặt ở tầng BFF/service (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Bài 4.4</a>). Thứ hai, nếu chỉ bật mỗi <code>passive</code>, một container chỉ nghẽn tạm 10 giây sẽ bị gắn mác <code>UNHEALTHY</code> (Mở mạch) rồi nằm ngoài vòng xoay vĩnh viễn dù sau đó nó đã khoẻ hẳn — vì chẳng có request nào tới để chứng minh nó sống lại! Luôn đi cặp Passive để ngắt nhanh với Active <code>/healthz</code> để tự hồi phục.</p></div>

<h3>4. Xuống cấp nhẹ nhàng (Graceful Degradation) và bốn chiến lược Fallback</h3>
<p>Hình dung quán cà phê trước cổng trường bị hỏng máy pha espresso lúc giờ cao điểm. Một quán thiết kế giòn sẽ khoá trái cửa đuổi sạch khách về (sập toàn trang — lỗi <code>500/503</code> khắp nơi). Một quán thiết kế theo tư duy <strong>xuống cấp nhẹ nhàng (graceful degradation)</strong> vẫn bán cơm trưa, bánh mì và trà đá bình thường ở tốc độ tối đa, chỉ dán thêm tấm biển lịch sự ở quầy pha máy: <em>"Tạm ngưng cà phê máy 15 phút — mời dùng trà đá sẵn ngay."</em></p>
<p>Trên màn hình LabFlow khi sinh viên mở web đặt phòng trước hạn đồ án, giao diện gọi ba API: (1) danh sách phòng lõi (<code>GET /v1/rooms</code>), (2) gợi ý phòng bằng AI mang tính phụ trợ (<code>GET /v1/recommendations</code>), và (3) lệnh chốt đặt phòng (<code>POST /v1/bookings</code>). Không phải tuyến nào cũng dùng chung một kiểu dự phòng! Hãy chọn đúng trong bốn chiến lược fallback theo độ sống còn của nghiệp vụ:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Stale Cache Fallback (Cache cũ)</span><span class="lz-v"><strong>Cho dữ liệu đọc ít đổi (<code>GET /v1/rooms</code>):</strong> Khi cầu dao mở, trả ngay ảnh chụp cache tốt gần nhất (tư duy <code>stale-if-error</code>) kèm header <code>X-Degraded: true</code> và <code>X-Fallback-Source: stale-cache</code> để người dùng vẫn xem được danh sách phòng trong lúc DB hồi phục.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Static / Default Fallback (Mặc định)</span><span class="lz-v"><strong>Cho tiện ích phụ (<code>GET /v1/recommendations</code>, gợi ý AI, huy hiệu):</strong> Trả <code>200 OK</code> với JSON mặc định an toàn (<code>{"items":[],"degraded":true}</code>). Frontend tự ẩn khung gợi ý êm ru; luồng đặt phòng lõi chạy trọn vẹn 100%.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Secondary Failover (Tuyến dự phòng)</span><span class="lz-v"><strong>Cho các nhà cung cấp thay thế được nhau:</strong> Tự động chuyển lưu lượng sang cụm dự phòng hoặc nhà cung cấp thứ hai (đúng như chuỗi cổng LLM của <code>cuongthai.com</code>: Cổng 1 → Cổng 2 → Cổng 3).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Fail-Fast + Load Shedding (Cắt nhanh)</span><span class="lz-v"><strong>Cho lệnh ghi sống còn (<code>POST /v1/bookings</code>, thanh toán):</strong> TUYỆT ĐỐI KHÔNG bịa <code>200 OK</code>! Trả ngay <code>503 Service Unavailable</code> + <code>Retry-After</code> trong vài mili-giây để giữ tài nguyên cho giao dịch đang chạy và hiện thông báo trung thực cho người dùng thử lại sau.</span></div>
</div>

<p><strong>Công tắc cắt khẩn cấp (Kill Switch) ngay trên Kong 3.9 OSS:</strong> Giữa sự cố lớn (ví dụ tuần thi cử đông nghẹt mà <code>ai-tips-svc</code> đang đè nghẹt cơ sở dữ liệu dùng chung), bạn không cần sửa một dòng code backend nào để tắt bớt tính năng phụ. Ngay trên Kong 3.9 OSS, bạn chỉ cần gắn plugin mã nguồn mở <strong><code>request-termination</code></strong> lên route <code>/v1/ai-tips</code> trong <code>kong.yml</code> để ngắn mạch toàn bộ lưu lượng vào tuyến đó, trả tức thì <code>status_code: 200</code> cùng thân <code>{"service":"ai-tips","tips":[],"degraded":true}</code> (hoặc <code>503</code>), giải phóng ngay lập tức CPU và kết nối DB cho <code>/v1/bookings</code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — bịa mã <code>200 OK</code> cho lệnh ghi (hoặc giấu kín trạng thái xuống cấp khỏi hệ thống giám sát).</strong> Trả <code>200 {"ok":true}</code> khi <code>POST /v1/bookings</code> không hề ghi được xuống cơ sở dữ liệu là hành vi nói dối gây mất dữ liệu: sinh viên tưởng đã đặt được phòng và hôm sau tới đứng trước cửa khoá. Chỉ dùng fallback trả <code>200</code> cho các <em>lệnh đọc không cốt lõi</em>, và luôn đóng dấu rõ các phản hồi xuống cấp bằng header như <code>X-Degraded: true</code> cùng <code>X-Fallback-Source</code> — ĐỒNG THỜI đếm chúng thành một chỉ số Prometheus riêng (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>). Nếu không, bảng điều khiển Grafana sẽ xanh rì ("100% HTTP 200!") trong khi người dùng đã nhìn khung gợi ý trống trơn suốt ba ngày trời!</p></div>

<h3>5. Chạy thử từng bước: 3 demo gateway Node.js chạy thật + cấu hình Kong 3.9 OSS</h3>
<p>Như mọi bài trong khoá, ta tách rạch ròi hai lớp: lớp một là <strong>ba chương trình Node.js chạy thật</strong> trên <code>127.0.0.1</code> (dải cổng <code>21430–21437</code>, không cần cài gói ngoài) với toàn bộ khối kết quả chép nguyên văn từ một lần chạy thật trên máy soạn (macOS arm64, <strong>Node v26.8.1</strong> — số mili-giây trên máy bạn sẽ chênh nhẹ tuỳ tải); lớp hai là tệp khai báo <strong>Kong 3.9 OSS</strong> <code>kong.yml</code> và bộ lệnh <code>curl</code> để bạn tự chạy bằng Docker trên máy mình (đoạn này chưa chạy trên máy soạn vì không cài Docker/Kong — không kèm khối kết quả bịa).</p>

<h4>Demo 1 — Chứng minh một service phụ chậm giết chết service lõi khoẻ mạnh, và cứu sống bằng Vách ngăn + Timeout</h4>
<p>Tệp <code>chay/api-gateway-6-3-circuit-breaker/01-service-cham-keo-sap-va-vach-ngan.mjs</code> dựng một gateway mini (<code>:21430</code>) trước hai backend: <code>bookings-svc</code> lõi khoẻ mạnh (<code>:21431</code>, 15 ms) và <code>ai-tips-svc</code> phụ đang chậm nặng (<code>:21432</code>, 900 ms). Pha A dùng chung 6 khe xử lý cho cả hai tuyến; Pha B dựng Vách ngăn (<code>bookings=4</code>, <code>ai-tips=2</code>) kèm timeout 250 ms và fallback xuống cấp cho <code>ai-tips</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-6-3-circuit-breaker/01-service-cham-keo-sap-va-vach-ngan.mjs</span>
<span class="tok-comment">// Vách ngăn khoanh hạn mức đồng thời theo từng service để ai-tips chậm không cướp chỗ bookings</span>
const BULKHEAD_MAX = { bookings: 4, aiTips: 2 };

if (bulkheadInFlight[routeKey] &gt;= BULKHEAD_MAX[routeKey]) {
  if (routeKey === &#39;aiTips&#39;) {
    res.writeHead(200, {
      &#39;content-type&#39;: &#39;application/json&#39;,
      &#39;x-gw-mode&#39;: &#39;bulkhead&#39;,
      &#39;x-degraded&#39;: &#39;true&#39;,
      &#39;x-gw-reason&#39;: &#39;bulkhead-full-fallback&#39;,
    });
    res.end(JSON.stringify({ service: &#39;ai-tips&#39;, tips: [], degraded: true }));
    return;
  }
  res.writeHead(503, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;x-gw-reason&#39;: &#39;bookings-bulkhead-full&#39; });
  res.end(JSON.stringify({ error: &#39;bookings_busy&#39; }));
  return;
}</code></pre>

<p>Chạy <code>node chay/api-gateway-6-3-circuit-breaker/01-service-cham-keo-sap-va-vach-ngan.mjs</code> — kết quả chạy thật (một lần chạy trên máy soạn, macOS arm64, Node v26.8.1):</p>
<div class="out">=== PHASE A: SHARED POOL (6 slots, no bulkhead) — slow ai-tips kills healthy bookings ===
[CORE] bookings#1 -&gt; HTTP 503 in    9ms reason=shared-pool-exhausted
[CORE] bookings#2 -&gt; HTTP 503 in   10ms reason=shared-pool-exhausted
[CORE] bookings#3 -&gt; HTTP 503 in   10ms reason=shared-pool-exhausted
[CORE] bookings#4 -&gt; HTTP 503 in   11ms reason=shared-pool-exhausted
SUMMARY bookings (core): 200=0/4, 503=4/4, max_latency=11ms
SUMMARY ai-tips  (opt) : live200=6/6, degraded200=0/6, 503=0/6

=== PHASE B: BULKHEAD (bookings=4, ai-tips=2) + 250ms timeout + fallback ===
[CORE] bookings#1 -&gt; HTTP 200 in   21ms reason=ok
[CORE] bookings#2 -&gt; HTTP 200 in   21ms reason=ok
[CORE] bookings#3 -&gt; HTTP 200 in   22ms reason=ok
[CORE] bookings#4 -&gt; HTTP 200 in   21ms reason=ok
SUMMARY bookings (core): 200=4/4, 503=0/4, max_latency=22ms
SUMMARY ai-tips  (opt) : live200=0/6, degraded200=6/6, 503=0/6</div>

<p>Đọc thẳng hai pha đặt cạnh nhau. Ở Pha A, <code>bookings-svc</code> khoẻ 100% (15 ms), vậy mà <strong>cả 4 lượt đặt phòng lõi đều chết <code>503</code></strong> chỉ vì 6 lượt gọi <code>ai-tips</code> chậm đã chiếm sạch 6 khe trong bể dùng chung! Sang Pha B, chỉ cần dựng vách ngăn + timeout 250 ms, tuyến <code>bookings</code> sống trọn <strong>4/4 mã 200 trong 21–22 ms</strong>, còn <code>ai-tips</code> xuống cấp nhẹ nhàng trả mảng rỗng mà không hề làm sập giao diện.</p>

<h4>Demo 2 — Trọn vòng đời Circuit Breaker 3 trạng thái (<code>CLOSED → OPEN → HALF_OPEN → CLOSED</code>) + Stale Cache, Default và Fail-Fast</h4>
<p>Tệp <code>chay/api-gateway-6-3-circuit-breaker/02-circuit-breaker-3-trang-thai-va-fallback.mjs</code> chạy gateway trên <code>:21433</code> trước <code>rooms-svc</code> (<code>:21434</code>) và <code>bookings-write-svc</code> (<code>:21435</code>). Hãy theo dõi cầu dao nhảy sau 3 lỗi <code>503</code> liên tiếp, che chở hoàn toàn cho upstream đang bệnh (<code>delta=0</code> lượt chạm tới upstream khi ở trạng thái <code>OPEN</code>), áp 3 kiểu fallback khác nhau, bật ngược lại <code>OPEN</code> khi lượt dò <code>HALF_OPEN</code> đầu vẫn lỗi, rồi tự đóng sạch về <code>CLOSED</code> khi <code>rooms-svc</code> khoẻ trở lại:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-6-3-circuit-breaker/02-circuit-breaker-3-trang-thai-va-fallback.mjs</span>
canPass() {
  if (this.state === &#39;CLOSED&#39;) return { allowed: true, probe: false };
  if (this.state === &#39;OPEN&#39;) {
    if (Date.now() - this.openedAt &gt;= this.cooldownMs) {
      this.state = &#39;HALF_OPEN&#39;;
      this.halfOpenSuccesses = 0;
      this.halfOpenInFlight = true;
      return { allowed: true, probe: true };
    }
    return { allowed: false, probe: false };
  }
  <span class="tok-comment">// HALF_OPEN: chỉ thả DUY NHẤT 1 request dò tại một thời điểm để không dội tải vào máy vừa gượng dậy</span>
  if (this.halfOpenInFlight) return { allowed: false, probe: false };
  this.halfOpenInFlight = true;
  return { allowed: true, probe: true };
}</code></pre>

<p>Chạy <code>node chay/api-gateway-6-3-circuit-breaker/02-circuit-breaker-3-trang-thai-va-fallback.mjs</code> — kết quả chạy thật:</p>
<div class="out">=== PHASE 1: CLOSED (healthy) — warm up stale cache ===
[healthy-1         ] GET /v1/rooms           -&gt; 200 (19ms) cb=CLOSED degraded=false fallback=none retryAfter=-
upstream roomsHits=1

=== PHASE 2: rooms-svc fails 503 x3 -&gt; breaker trips CLOSED -&gt; OPEN ===
[fail-1            ] GET /v1/rooms           -&gt; 503 (4ms) cb=CLOSED degraded=false fallback=none retryAfter=-
[fail-2            ] GET /v1/rooms           -&gt; 503 (5ms) cb=CLOSED degraded=false fallback=none retryAfter=-
[fail-3-trips      ] GET /v1/rooms           -&gt; 503 (4ms) cb=OPEN degraded=false fallback=none retryAfter=-
upstream roomsHits=4 (breaker is now OPEN)

=== PHASE 3: OPEN — fast fallback without touching rooms-svc ===
[open-stale-1      ] GET /v1/rooms           -&gt; 200 (3ms) cb=OPEN degraded=true fallback=stale-cache retryAfter=-
[open-stale-2      ] GET /v1/rooms           -&gt; 200 (2ms) cb=OPEN degraded=true fallback=stale-cache retryAfter=-
upstream roomsHits stayed at 4 (delta=0) — upstream protected!
[opt-static-def    ] GET /v1/recommendations -&gt; 200 (2ms) cb=OPEN degraded=true fallback=static-default retryAfter=-

=== PHASE 3B: WRITE path (POST /v1/bookings) — Fail-Fast 503, NEVER fake 200 ===
[write-fail-1      ] POST /v1/bookings        -&gt; 503 (4ms) cb=CLOSED degraded=n/a fallback=none retryAfter=-
[write-fail-2-trips] POST /v1/bookings        -&gt; 503 (3ms) cb=OPEN degraded=n/a fallback=none retryAfter=-
[write-open-fast   ] POST /v1/bookings        -&gt; 503 (2ms) cb=OPEN degraded=n/a fallback=fail-fast retryAfter=1
upstream bookingsWriteHits stayed at 2 (delta=0)

=== PHASE 4: cooldown expires -&gt; HALF_OPEN probe fails -&gt; re-OPEN ===
[probe-still-bad   ] GET /v1/rooms           -&gt; 503 (3ms) cb=OPEN degraded=false fallback=none retryAfter=-

=== PHASE 5: cooldown expires again, rooms-svc healthy -&gt; HALF_OPEN -&gt; CLOSED ===
[probe-ok-closes   ] GET /v1/rooms           -&gt; 200 (3ms) cb=CLOSED degraded=false fallback=none retryAfter=-
[normal-again      ] GET /v1/rooms           -&gt; 200 (3ms) cb=CLOSED degraded=false fallback=none retryAfter=-
final upstream roomsHits=7</div>

<p>Để ý kỹ Pha 3 và Pha 3B: ngay khi cầu dao <code>rooms</code> nhảy sang <code>OPEN</code>, biến đếm <code>upstream roomsHits</code> đứng im ở <code>4 (delta=0)</code> trong khi người gọi vẫn nhận được danh sách phòng từ cache cũ chỉ sau <strong>2–3 ms</strong>. Còn trên đường ghi <code>POST /v1/bookings</code>, cầu dao mở lập tức trả <strong><code>503</code> + <code>Retry-After: 1</code> trong 2 ms</strong> mà không chạm tới cơ sở dữ liệu — cắt nhanh trung thực, tuyệt đối không bịa <code>200</code>.</p>

<h4>Demo 3 — Bẫy proxy/BFF tự retry <code>POST</code> đẻ ra 3 đơn trùng + đòn tấn công đầu độc cầu dao (Circuit-Breaker Poisoning) và cách chặn</h4>
<p>Tệp <code>chay/api-gateway-6-3-circuit-breaker/03-bay-retry-va-dau-doc-cau-dao.mjs</code> chạy trên <code>:21436</code> / <code>:21437</code>. Phần A mô phỏng tình huống một proxy tự viết, BFF hoặc SDK mù quáng retry <code>POST /v1/bookings</code> sau <code>read_timeout</code> 150 ms trong khi backend đã ghi xong đơn rồi trả chậm 260 ms (so sánh <code>retries=2</code> với <code>retries=0</code>; nhớ rằng bản thân Kong/Nginx mặc định không retry <code>POST</code> sau khi đã gửi sang upstream trừ khi bật <code>non_idempotent</code>, nên đặt <code>retries: 0</code> ở Kong là phòng thủ chiều sâu đi kèm <code>Idempotency-Key</code> ở backend). Phần B mô phỏng kẻ xấu bắn <code>GET /v1/rooms?id=bad</code> (<code>400 Bad Request</code>) để đầu độc một cầu dao cấu hình sai (đếm cả <code>4xx</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-6-3-circuit-breaker/03-bay-retry-va-dau-doc-cau-dao.mjs</span>
<span class="tok-comment">// TUYỆT ĐỐI không đếm lỗi 4xx của client vào ngưỡng nhảy cầu dao!</span>
const isFailure = count4xxAsBreakerFailure
  ? up.status &gt;= 400 <span class="tok-comment">// CẤU HÌNH SAI: kẻ xấu chỉ cần bắn 400/404 là sập cầu dao</span>
  : up.status &gt;= 500; <span class="tok-comment">// AN TOÀN: chỉ 5xx / timeout / lỗi TCP thật mới nhảy cầu dao</span></code></pre>

<p>Chạy <code>node chay/api-gateway-6-3-circuit-breaker/03-bay-retry-va-dau-doc-cau-dao.mjs</code> — kết quả chạy thật:</p>
<div class="out">=== PART A1: UNSAFE — Custom proxy/BFF retries POST x2 after 150ms read_timeout ===
client_click=1 -&gt; HTTP 504, gw_attempts=3, orders_created_in_db=3 [ORD-1, ORD-2, ORD-3]

=== PART A2: SAFE — retries=0 on POST write path (defense-in-depth) ===
client_click=1 -&gt; HTTP 504, gw_attempts=1, orders_created_in_db=1 [ORD-1]

=== PART B1: ATTACK — Circuit-Breaker Poisoning when 4xx is counted ===
[ATTACKER #1] GET /v1/rooms?id=bad -&gt; HTTP 400 cb=CLOSED
[ATTACKER #2] GET /v1/rooms?id=bad -&gt; HTTP 400 cb=CLOSED
[ATTACKER #3] GET /v1/rooms?id=bad -&gt; HTTP 400 cb=OPEN
[LEGIT USER ] GET /v1/rooms        -&gt; HTTP 503 cb=OPEN (DENIED BY POISONED BREAKER!)

=== PART B2: DEFENSE — Ignore 4xx, count only 5xx/timeouts ===
[ATTACKER #1] GET /v1/rooms?id=bad -&gt; HTTP 400 cb=CLOSED
[ATTACKER #2] GET /v1/rooms?id=bad -&gt; HTTP 400 cb=CLOSED
[ATTACKER #3] GET /v1/rooms?id=bad -&gt; HTTP 400 cb=CLOSED
[LEGIT USER ] GET /v1/rooms        -&gt; HTTP 200 cb=CLOSED (PROTECTED!)</div>

<h4>Cấu hình Kong 3.9 OSS khai báo tương ứng (<code>kong.yml</code>) và lệnh <code>curl</code></h4>
<p><em>(Đoạn cấu hình Kong 3.9 OSS và các lệnh <code>curl</code> dưới đây KHÔNG chạy trên máy soạn — cần Docker và container <code>kong:3.9</code>; hành vi cơ chế tương đương đã chạy kiểm chứng ở Demo 1–3 phía trên, nên không kèm khối <code>.out</code>. Toàn bộ cấu hình chỉ dùng đúng tính năng có ở bản mã nguồn mở Kong 3.9: tách service đọc/ghi cho <code>retries</code>, <code>upstream</code> ghép cặp Passive + Active health check bỏ qua <code>4xx</code>, và plugin <code>request-termination</code> làm công tắc cắt sự cố. Các plugin xác thực như <code>key-auth</code>/<code>jwt</code> đã học ở Chương 2 được lược bỏ tại đây để cấu hình tập trung đúng trọng tâm chịu lỗi.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS (DB-less, _format_version: "3.0")</span>
<span class="tok-comment"># Retry an toàn (đọc=2, ghi=0) + Cầu dao Passive/Active health check + Công tắc cắt khẩn cấp</span>
_format_version: "3.0"

upstreams:
  - name: rooms-upstream
    algorithm: least-connections
    healthchecks:
      threshold: 1
      passive:
        type: http
        healthy:
          http_statuses: [200, 201, 204, 301, 302]
          successes: 2
        unhealthy:
          <span class="tok-comment"># QUAN TRỌNG: chỉ 5xx + timeout + lỗi TCP mới ngắt target — TUYỆT ĐỐI KHÔNG 400/401/404!</span>
          http_statuses: [500, 502, 503, 504]
          http_failures: 3
          timeouts: 3
          tcp_failures: 2
      active:
        type: http
        http_path: /healthz
        timeout: 2
        healthy:
          interval: 10
          successes: 2
          http_statuses: [200]
        unhealthy:
          interval: 5
          http_failures: 3
          timeouts: 3
    targets:
      - target: host.docker.internal:21434
        weight: 100
      - target: host.docker.internal:21438
        weight: 100

services:
  <span class="tok-comment"># 1. Service đọc: an toàn khi retry sang bản sao khoẻ khác (retries: 2)</span>
  - name: rooms-read-svc
    host: rooms-upstream
    path: /v1/rooms
    retries: 2
    connect_timeout: 1000
    read_timeout: 2000
    write_timeout: 2000
    routes:
      - name: rooms-read-route
        paths: ["/v1/rooms"]
        methods: ["GET", "HEAD"]
        strip_path: true

  <span class="tok-comment"># 2. Service ghi: đặt retries: 0 làm phòng thủ chiều sâu (chặn retry trước khi gửi / lỡ bật non_idempotent; đi kèm Idempotency-Key ở backend)</span>
  - name: bookings-write-svc
    url: http://host.docker.internal:21435/v1/bookings
    retries: 0
    connect_timeout: 1000
    read_timeout: 3000
    write_timeout: 3000
    routes:
      - name: bookings-write-route
        paths: ["/v1/bookings"]
        methods: ["POST"]
        strip_path: true

  <span class="tok-comment"># 3. Tính năng phụ có sẵn công tắc cắt khẩn cấp (mở chú thích request-termination khi có sự cố)</span>
  - name: ai-tips-svc
    url: http://host.docker.internal:21432/v1/ai-tips
    retries: 0
    connect_timeout: 500
    read_timeout: 500
    write_timeout: 500
    routes:
      - name: ai-tips-route
        paths: ["/v1/ai-tips"]
        methods: ["GET"]
        strip_path: true
        <span class="tok-comment"># Mở chú thích khi sự cố để cắt tải và trả JSON rỗng xuống cấp êm ngay lập tức:</span>
        <span class="tok-comment"># plugins:</span>
        <span class="tok-comment">#   - name: request-termination</span>
        <span class="tok-comment">#     config:</span>
        <span class="tok-comment">#       status_code: 200</span>
        <span class="tok-comment">#       content_type: "application/json"</span>
        <span class="tok-comment">#       body: '{"service":"ai-tips","tips":[],"degraded":true}'</span></code></pre>

<p><strong>Vì sao trong <code>kong.yml</code> không có plugin Bulkhead?</strong> Dù Mục 1 và Demo 1 đặt <strong>Bulkhead (vách ngăn giới hạn số request đồng thời)</strong> làm lá chắn số 1, <strong>Kong 3.9 OSS không có plugin bulkhead dựng sẵn</strong> để giới hạn số kết nối/request đang chạy đồng thời (in-flight concurrency) cho từng route — plugin <code>rate-limiting</code> có sẵn chỉ đếm tổng số request theo cửa sổ thời gian (giây/phút), không chặn được tình trạng hàng chục kết nối cùng treo khi backend chậm. Thực tế khi dùng Kong OSS, đội kỹ thuật dựng vách ngăn đồng thời bằng chỉ thị <strong><code>limit_conn</code> ở tầng Nginx/OpenResty</strong> (tiêm qua cấu hình Nginx tuỳ biến) hoặc đặt <strong>semaphore / bể xử lý riêng ở tầng BFF hoặc ứng dụng</strong> giống như cách Demo 1 vừa làm.</p>

<p><strong>Dựng server mẫu giữ cổng trước khi chạy <code>curl</code> với Docker Kong:</strong> Cả 3 script trong <code>chay/api-gateway-6-3-circuit-breaker/</code> đều tự đóng cổng và thoát ngay sau khi in kết quả (và cổng <code>:21434</code> của Demo 2 chưa xử lý <code>/healthz</code> hay <code>?id=bad -&gt; 400</code>, còn <code>:21438</code> chưa có server nào chạy). Nếu bạn muốn tự thử bộ lệnh <code>curl</code> bên dưới với container <code>kong:3.9</code> thật, hãy chạy trước đoạn server mẫu gọn sau trên máy host (giữ mở cho tới khi bấm <code>Ctrl+C</code>) để 4 cổng <code>21434</code>, <code>21438</code>, <code>21435</code>, <code>21432</code> luôn lắng nghe:</p>

<pre><code class="language-javascript"><span class="tok-comment">// mock-kong-upstreams.mjs — chạy giữ cổng ở terminal riêng khi thử Docker kong:3.9</span>
import http from &#39;node:http&#39;;

const start = (port, handler) =&gt;
  http.createServer(handler).listen(port, &#39;0.0.0.0&#39;, () =&gt; console.log(&#39;Mock up on :&#39; + port));

const roomsHandler = (replica) =&gt; (req, res) =&gt; {
  if (req.url === &#39;/healthz&#39;) {
    res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39; });
    return res.end(JSON.stringify({ status: &#39;ok&#39;, replica }));
  }
  if (req.url.includes(&#39;id=bad&#39;)) {
    res.writeHead(400, { &#39;content-type&#39;: &#39;application/json&#39; });
    return res.end(JSON.stringify({ error: &#39;invalid_room_id&#39; }));
  }
  if (req.url.includes(&#39;fail=503&#39;)) {
    res.writeHead(503, { &#39;content-type&#39;: &#39;application/json&#39; });
    return res.end(JSON.stringify({ error: &#39;simulated_outage&#39;, replica }));
  }
  res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39; });
  res.end(JSON.stringify({ replica, rooms: [&#39;A301&#39;, &#39;B204&#39;] }));
};

start(21434, roomsHandler(&#39;rooms-a&#39;));
start(21438, roomsHandler(&#39;rooms-b&#39;));
start(21435, (req, res) =&gt; {
  res.writeHead(201, { &#39;content-type&#39;: &#39;application/json&#39; });
  res.end(JSON.stringify({ bookingId: &#39;BK-1&#39;, status: &#39;created&#39; }));
});
start(21432, (req, res) =&gt; {
  setTimeout(() =&gt; {
    res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39; });
    res.end(JSON.stringify({ service: &#39;ai-tips&#39;, tips: [&#39;Lab A301 is quiet at 14:00&#39;] }));
  }, 900);
});</code></pre>

<p>Khi các server mẫu trên đang chạy và container Docker Kong lắng nghe cổng proxy <code>8000</code>, còn Admin API khoá ở <code>127.0.0.1:8001</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Kiểm tra tuyến đọc chạy bình thường</span>
curl -i http://127.0.0.1:8000/v1/rooms

<span class="tok-comment"># 2. Xem trạng thái sức khoẻ trực tiếp (HEALTHY hay UNHEALTHY) qua Admin API cục bộ</span>
curl -s http://127.0.0.1:8001/upstreams/rooms-upstream/health

<span class="tok-comment"># 3. Bắn 3 request sai (400) rồi kiểm tra Admin API vẫn báo HEALTHY (không bị đầu độc)</span>
curl -i "http://127.0.0.1:8000/v1/rooms?id=bad"

<span class="tok-comment"># 4. Sau khi mở chú thích request-termination trên ai-tips-route, kiểm tra trả 200 xuống cấp ngay</span>
curl -i http://127.0.0.1:8000/v1/ai-tips</code></pre>

<p><em>Khi tự chạy các lệnh này với container <code>kong:3.9</code> thật kèm <code>mock-kong-upstreams.mjs</code>, lệnh 1 sẽ trả về <code>HTTP/1.1 200 OK</code> từ target khoẻ; lệnh 2 in JSON liệt kê từng target kèm <code>"health": "HEALTHY"</code> (nếu bạn bắn lặp lại <code>?fail=503</code>, target sẽ chuyển thành <code>"UNHEALTHY"</code> sau 3 lỗi <code>503</code>/timeout liên tiếp, rồi tự quay lại <code>"HEALTHY"</code> sau khi lượt dò chủ động <code>/healthz</code> thành công 2 lần); lệnh 3 trả <code>400 Bad Request</code> mà trạng thái sức khoẻ không hề nhúc nhích; và lệnh 4 trả <code>HTTP/1.1 200 OK</code> trong ~1 ms với thân <code>{"service":"ai-tips","tips":[],"degraded":true}</code> mà không chạm vào backend chậm.</em></p>

<h3>6. Góc kẻ xấu, bài học sự cố thật và nhịp cầu sang khoá Distributed Systems</h3>
<p>Chính các cơ chế chịu lỗi cũng có thể biến thành vũ khí tấn công nếu bạn cấu hình sơ hở (gắn trực tiếp với <strong>OWASP API4:2023 — Tiêu thụ tài nguyên không giới hạn</strong> và <strong>API8:2023 — Cấu hình bảo mật sai</strong>):</p>

<div class="callout danger">
  <p><strong>Hai đòn tấn công thực tế lợi dụng retry và circuit breaker tại API Gateway:</strong></p>
  <ol>
    <li><strong>Đầu độc cầu dao (Circuit-Breaker Poisoning — Tự gây sập dịch vụ DoS):</strong> Đúng như Demo 3 Phần B vừa chứng minh, nếu cầu dao cấu hình sai đếm luôn mã <code>400</code>, <code>401</code> hay <code>404</code>, kẻ xấu chỉ cần bắn 3–5 request sai tham số (chẳng cần cả mạng botnet!) là đủ gạt cầu dao sang <code>OPEN</code> và khoá cửa sạch toàn bộ người dùng thật! <em>Cách phòng:</em> chỉ nhảy mạch trên lỗi <code>5xx</code>, timeout và lỗi kết nối mạng — tuyệt đối bỏ qua lỗi <code>4xx</code> từ người dùng cuối.</li>
    <li><strong>Làm nghẹt khe xử lý bằng tuyến chậm + Khuếch đại retry:</strong> Kẻ tấn công cố tình dội lưu lượng vào một endpoint nặng không cache (hoặc endpoint gọi dịch vụ thứ ba chậm) để chiếm sạch khe xử lý của gateway, đồng thời chính sách retry lỏng lẻo nhân mỗi lượt lỗi lên 3×–5× đập ngược vào cơ sở dữ liệu của bạn. <em>Cách phòng:</em> ghép tầng rate limiting (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>), vách ngăn riêng từng service, timeout ngắn và Retry Budget.</li>
  </ol>
</div>

<p><strong>Bài học từ sự cố Meta/Facebook ngày 04/10/2021:</strong> Theo bài phân tích kỹ thuật chính thức của Meta (<code>engineering.fb.com</code>), sau khi một lệnh bảo trì cắt đứt kết nối mạng xương sống và DNS tự rút quảng bá BGP, bản thân quá trình khôi phục cũng phải đưa lưu lượng trở lại từng nấc thận trọng — vì thả ngay 100% lưu lượng dồn ứ vào một hệ thống vừa nguội lạnh rất dễ gây cú sập lần hai. Đó chính là triết lý đứng sau <strong>trạng thái <code>HALF_OPEN</code> (Nửa mở)</strong>: không bao giờ nhảy vọt từ <code>OPEN</code> về 100% tải ngay lập tức, mà luôn thả một dòng thăm dò nhỏ xác nhận hệ thống đã thực sự vững vàng trước.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 3 — coi API Gateway là toàn bộ câu chuyện chịu lỗi (bỏ quên các cuộc gọi nội bộ Đông–Tây).</strong> API Gateway chỉ đứng gác ở <strong>cửa trước Bắc–Nam (North–South)</strong> giữa client và backend. Một khi request đã vào tới <code>bookings-svc</code> rồi service đó tự gọi sang <code>rooms-svc</code>, PostgreSQL hay cổng thanh toán ở phía sau, Kong không hề nhìn thấy hay ngắt được các kết nối nội bộ Đông–Tây (East–West) ấy! Khó hơn nữa, trong hệ phân tán bạn không bao giờ phân biệt chắc chắn 100% được giữa một service đã <em>chết</em> với một đường mạng đang <em>rất chậm</em>. Thấy rõ ranh giới này là lý do đề cương nối thẳng bài này sang khoá Distributed Systems.</p></div>

<h4>Ranh giới: API Gateway dừng ở đâu và Distributed Systems bắt đầu ở đâu?</h4>
<p>Hãy hình dung API Gateway như bộ cửa sảnh vững chắc cùng tủ cầu dao tổng của toà nhà. Còn bên trong toà nhà, hàng chục phòng ban phối hợp với nhau qua những đường dây chập chờn. Bạn sẽ học kỹ hơn những cơ chế sâu bên trong đó ở khoá <a href="/courses/distributed-systems">Distributed Systems</a> (và có thể đọc thêm về thiết kế chấp nhận lỗi ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4 — SLO, ngân sách lỗi và thiết kế cho hỏng hóc</a>):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mạng không tin cậy: không phân biệt được chậm và chết</div><div class="lz-nsub">Vì sao một cú timeout chỉ có nghĩa là "chưa kịp nhận hồi âm" chứ không có nghĩa "lệnh ghi chưa chạy" — bạn sẽ học kỹ ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-1-2-mang-khong-tin-cay">Distributed Systems 1.2</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hỏng một phần và hỏng dây chuyền</div><div class="lz-nsub">Cách một mảnh dữ liệu hay một microservice suy yếu lan sóng sập ra cả cụm máy chủ — sẽ học kỹ ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-1-3-partial-failure">Distributed Systems 1.3</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Idempotency key xuyên dịch vụ</div><div class="lz-nsub">Làm sao để retry vẫn an toàn khi đi qua nhiều service và cơ sở dữ liệu nối tiếp — sẽ học kỹ ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-9-2-idempotency-key">Distributed Systems 9.2</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chaos engineering và bỏ bớt tải</div><div class="lz-nsub">Chủ động tiêm độ trễ/503 trên staging để chứng minh cầu dao và fallback thật sự hoạt động — sẽ học kỹ ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-10-3-chaos">Distributed Systems 10.3</a>, <a href="/courses/ddos-protection/learn?lessonSlug=ddos-10-4-uu-tien">DDoS Protection 10.4</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-3-mau-ben">Vận hành hệ thống lớn 11.3</a>.</div></div></div>
</div>

<p>Còn nếu chính <strong>bản thân API Gateway</strong> bị sập thì sao? Đó là bài toán điểm chết duy nhất mà ta sẽ mổ xẻ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Mọi thông số timeout, retry và health check nằm trong Git có người review:</strong> Sửa nhầm <code>retries: 0</code> thành <code>retries: 5</code> trên route thanh toán hay lỡ tay thêm mã <code>400</code> vào <code>unhealthy.http_statuses</code> là mầm mống của một sự cố cấp độ nghiêm trọng nhất. Đội kỹ thuật lưu trọn <code>kong.yml</code> trên Git (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>), review từng dòng thay đổi như review code, khoá kín Admin API khỏi Internet và luôn thử trên staging trước.</li>
  <li><strong>Phân hạng mọi route thành Hạng 0 (sống còn) vs. Hạng 2 (phụ trợ) trước khi viết fallback:</strong> Đội vận hành có sẵn bảng quy ước rõ ràng: <em>"Nếu <code>ai-tips</code> hay <code>recommendations</code> hỏng thì xuống cấp êm bằng JSON rỗng; nếu <code>bookings</code> hay <code>auth</code> hỏng thì cắt nhanh <code>503 + Retry-After</code> và đánh thức kỹ sư trực."</em></li>
  <li><strong>Giám sát p95, tỉ lệ 5xx, trạng thái cầu dao và tỉ lệ phản hồi xuống cấp theo từng route:</strong> Không bao giờ chỉ nhìn mỗi tổng tỉ lệ HTTP 200 (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-4-canh-bao">Bài 5.4</a>). Phải đặt cảnh báo ngay khi có target Kong chuyển <code>UNHEALTHY</code> hoặc khi tỉ lệ <code>X-Degraded: true</code> vượt 1%.</li>
  <li><strong>Diễn tập tiêm lỗi (Game Day) định kỳ trên staging:</strong> Một cơ chế cầu dao hay fallback chưa từng được thử nghiệm gần như chắc chắn sẽ hỏng đúng lúc sự cố thật xảy ra (lệch khoá cache cũ, frontend không đọc đúng cờ <code>degraded</code>). Đội định kỳ tắt thử service phụ hoặc tiêm trễ 2 giây trên staging để tận mắt thấy cầu dao nhảy, cảnh báo kêu và tuyến đặt phòng lõi vẫn xanh 200.</li>
  <li><strong>Kết hợp canary với tiêu chí quay lui viết sẵn:</strong> Khi phát hành bản mới theo <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>, hễ target canary bắt đầu dính lượt loại của passive health check hoặc vượt ngưỡng độ trễ p95 là lập tức kéo trọng số về 0% thay vì chờ khách hàng báo lỗi.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Vì sao một microservice chạy chậm thường nguy hiểm hơn một service chết hẳn, và cầu dao ngắt mạch (Circuit Breaker) có ba trạng thái nào?"</strong>
    <p><em>Câu trả lời mẫu:</em> Service chết hẳn từ chối kết nối trong ~1 ms nên luồng và socket được giải phóng tức thì. Service chậm lại ngậm chặt kết nối, khe xử lý và bộ nhớ hàng giây — làm cạn bể dùng chung của gateway và gây hỏng dây chuyền kéo chết cả những service đang khoẻ. Circuit Breaker chặn chuỗi sập đó bằng 3 trạng thái: <strong>Closed (Đóng)</strong> cho lưu lượng qua bình thường và đếm lỗi; <strong>Open (Mở)</strong> khi vượt ngưỡng lỗi thì cắt nhanh trả fallback hoặc <code>503</code> mà không chạm backend trong khoảng nghỉ; <strong>Half-Open (Nửa mở)</strong> sau khi hết giờ nghỉ chỉ thả một lượng nhỏ request dò: nếu xanh thì đóng lại, nếu vẫn lỗi thì bật ngược về Open.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao cần trạng thái Half-Open thay vì hết giờ nghỉ thì nhảy thẳng từ Open về Closed luôn?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Chỉ nói chung chung "Open là ngắt kết nối" mà quên mất cách hệ thống dò đường hồi phục an toàn để không dội 100% tải đánh sập lại máy vừa gượng dậy.</p>
  </li>
  <li><strong>[1–2 năm] "Trên Kong Gateway bản mã nguồn mở, retry và circuit breaker thực tế hoạt động ra sao? Chuyện gì xảy ra nếu bạn để mặc định retry trên route <code>POST /bookings</code>?"</strong>
    <p><em>Câu trả lời mẫu:</em> Trên Kong 3.9 OSS, <code>service.retries</code> chuyển request ngay lập tức sang target khác trong bể upstream (không ngủ lùi dần cấp số nhân). Vì Kong chạy trên OpenResty/Nginx, chỉ thị <code>proxy_next_upstream</code> mặc định <strong>không</strong> retry method không luỹ đẳng <code>POST</code> sau khi request đã được gửi sang upstream (trừ khi bật <code>non_idempotent</code>). Tuy nhiên sau <code>read_timeout</code> trả về <code>504</code>, client/mobile SDK, BFF hoặc proxy tự viết bắn lại <code>POST</code> (hoặc proxy có bật <code>non_idempotent</code>) sẽ tạo ra nhiều đơn đặt phòng trùng lặp nếu backend chưa kiểm <code>Idempotency-Key</code> — nên ta vẫn đặt rõ <code>retries: 0</code> trên route ghi của Kong làm <strong>phòng thủ chiều sâu</strong> (chặn retry trước khi gửi và ngừa ai đó lỡ bật <code>non_idempotent</code>) đi kèm <code>Idempotency-Key</code> ở backend. Về circuit breaker, Kong OSS không có plugin trả JSON fallback tuỳ biến kiểu thư viện app; thay vào đó nó dùng <strong>Passive Health Check</strong> trên upstream để loại nhanh target lỗi thành <code>UNHEALTHY</code>, ghép với <strong>Active Health Check</strong> (<code>/healthz</code>) để thăm dò và tự đưa target sống lại.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Điều gì xảy ra nếu bạn bật Passive Health Check trên Kong mà quên không bật Active Health Check?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Khẳng định chắc nịch Kong OSS có plugin <code>circuit-breaker</code> trả JSON dự phòng, hoặc quên rằng passive health check không bao giờ tự hồi phục target bị loại.</p>
  </li>
  <li><strong>[2–3 năm] "Trang đặt phòng có danh sách phòng, khung gợi ý AI và nút Đặt ngay. Service AI bỗng chậm 10 giây và trả 503. Hãy thiết kế xuống cấp nhẹ nhàng để sinh viên vẫn đặt phòng bình thường."</strong>
    <p><em>Câu trả lời mẫu:</em> Thứ nhất, tách vách ngăn (bulkhead) giới hạn đồng thời riêng và đặt timeout ngắn (300–500 ms) cho tuyến AI để nó không cướp khe xử lý của <code>rooms</code> và <code>bookings</code>. Thứ hai, đặt cầu dao trước service AI (hoặc bật công tắc <code>request-termination</code> của Kong trong sự cố) trả <strong>fallback tĩnh</strong> <code>200 {"items":[],"degraded":true}</code> kèm header <code>X-Degraded: true</code>. Thứ ba, bảo vệ <code>GET /v1/rooms</code> bằng <strong>stale cache fallback</strong> khi cần, còn riêng lệnh ghi <code>POST /v1/bookings</code> nếu DB lỗi thì bắt buộc <strong>fail-fast <code>503 + Retry-After</code></strong>, tuyệt đối không bịa <code>200</code>. Cuối cùng, ghi chỉ số <code>degraded_responses_total</code> riêng để đội trực biết tính năng AI đang xuống cấp dù tổng tỉ lệ HTTP 200 vẫn cao.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao vẫn phải đặt cảnh báo cho <code>X-Degraded: true</code> dù người dùng đang thấy mã 200 và trang không hề lỗi?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Đánh đồng mọi route — hoặc cho trả <code>503</code> cả trang chủ, hoặc bịa <code>200 OK</code> cho cả lệnh ghi đặt phòng.</p>
  </li>
  <li><strong>[Senior 3+ năm] "Kẻ tấn công phát hiện chỉ cần gửi vài truy vấn sai định dạng là làm cầu dao ở gateway nhảy mở, khoá sạch người dùng thật. Hãy chẩn đoán nguyên nhân gốc và thiết kế kiến trúc chịu lỗi nhiều lớp."</strong>
    <p><em>Câu trả lời mẫu:</em> Đây là lỗi <strong>Đầu độc cầu dao (Circuit-Breaker Poisoning)</strong>: các mã lỗi do phía client gửi sai (<code>400</code>/<code>401</code>/<code>404</code>/<code>422</code>) bị cấu hình nhầm thành lỗi của backend. Bước vá một: chỉnh <code>unhealthy.http_statuses</code> trong passive health check của Kong và bộ đếm cầu dao chỉ tính lỗi hệ thống (<code>500</code>, <code>502</code>, <code>503</code>, <code>504</code>, timeout, lỗi TCP), bỏ qua <code>4xx</code>. Bước hai: đặt rate limit và kiểm tra kích thước/đầu vào ở phía trước để cắt sớm client phá quấy bằng <code>429</code>/<code>400</code>. Bước ba: áp dụng Retry Budget (10%–20%) xuyên tầng tránh khuếch đại tải, cô lập vách ngăn theo hạng lưu lượng, và kiểm chứng định kỳ bằng tiêm lỗi trên staging.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Còn mã <code>429 Too Many Requests</code> do một API bên thứ ba (như nhà cung cấp LLM) trả về cho cổng của bạn — cầu dao chuyển nhà cung cấp có nên đếm nó không?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Học thuộc lòng kiểu "cấm đếm mọi 4xx ở mọi chỗ" mà quên phân biệt lỗi <code>400/404</code> do người dùng cuối gửi vào API của mình (không được nhảy mạch) với lỗi <code>429/401</code> từ nhà cung cấp thượng nguồn bên ngoài (như khoá cổng LLM hết hạn mức trên <code>cuongthai.com</code> — lại chính là tín hiệu để cầu dao chuyển sang cổng dự phòng).</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p>Tự tay chạy cả ba script Node.js trong <code>chay/api-gateway-6-3-circuit-breaker/</code> trên máy bạn (Node 22+), sau đó sửa thử hai điểm để chắc chắn bạn làm chủ được từng chốt kiểm soát:</p>
  <ol>
    <li>Chạy <code>node chay/api-gateway-6-3-circuit-breaker/01-service-cham-keo-sap-va-vach-ngan.mjs</code>. Xác nhận Pha A làm chết cả 4 lượt <code>bookings</code> với <code>503 shared-pool-exhausted</code>, còn Pha B giữ <code>bookings</code> xanh <code>200=4/4</code> trong ~20 ms và hạ cấp mượt cả 6 lượt <code>ai-tips</code>.</li>
    <li>Chạy <code>node chay/api-gateway-6-3-circuit-breaker/02-circuit-breaker-3-trang-thai-va-fallback.mjs</code>. Mở tệp, đổi <code>successThreshold</code> của <code>breakers.rooms</code> từ <code>1</code> thành <code>2</code>, rồi thêm một dòng <code>await hit(&#39;GET&#39;, &#39;/v1/rooms&#39;, &#39;probe-ok-2&#39;);</code> ở Pha 5. Chạy lại và kiểm chứng cầu dao giữ nguyên <code>HALF_OPEN</code> sau lượt dò xanh đầu tiên và chỉ đóng về <code>CLOSED</code> sau lượt xanh liên tiếp thứ hai.</li>
    <li>Chạy <code>node chay/api-gateway-6-3-circuit-breaker/03-bay-retry-va-dau-doc-cau-dao.mjs</code>. Xác nhận Phần A1 sinh 3 đơn trùng (<code>ORD-1, ORD-2, ORD-3</code>), Phần A2 chỉ còn 1 đơn, Phần B1 chặn oan người dùng thật bằng <code>503</code>, còn Phần B2 bảo vệ người dùng thật nhận <code>200 OK</code>.</li>
    <li>Lập bảng chịu lỗi 4 dòng cho cổng vào <strong>LabFlow</strong> của bạn (mang sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-4-lab">Lab 6</a>): liệt kê <code>GET /v1/rooms</code>, <code>POST /v1/bookings</code>, <code>GET /v1/ai-tips</code> và <code>POST /v1/notifications</code>, ghi rõ từng dòng: giá trị <code>retries</code>, mức timeout, danh sách mã trạng thái health check của Kong, và chiến lược fallback (cache cũ, mặc định tĩnh hay cắt nhanh 503).</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 3 script chạy sạch với mã thoát <code>0</code>, bản sửa Demo 2 chứng minh chuyển trạng thái <code>HALF_OPEN → CLOSED</code> chỉ sau 2 lượt dò thành công liên tiếp, và bảng chịu lỗi 4 dòng của LabFlow đặt <code>retries: 0</code> cho mọi tuyến ghi cùng danh sách passive health check không chứa bất kỳ mã <code>4xx</code> nào.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cascading Failure (Hỏng dây chuyền)</span><span class="v">Hiệu ứng domino khi một service chậm hoặc lỗi chiếm cạn tài nguyên dùng chung (khe xử lý, kết nối, RAM) và kéo sập cả các service đang khoẻ.</span></div>
  <div class="kv"><span class="k">Bulkhead (Vách ngăn cô lập)</span><span class="v">Tách riêng giới hạn đồng thời hoặc bể kết nối theo từng service (như các khoang kín nước của tàu thuỷ) để tuyến phụ chậm không bao giờ làm chết đói tuyến lõi.</span></div>
  <div class="kv"><span class="k">Circuit Breaker (Cầu dao ngắt mạch)</span><span class="v">Công tắc 3 trạng thái (Đóng, Mở, Nửa mở) tự ngắt lưu lượng tới backend đang hỏng để người gọi nhận lỗi nhanh và backend có thời gian hồi phục.</span></div>
  <div class="kv"><span class="k">Half-Open State (Trạng thái Nửa mở)</span><span class="v">Pha dò đường thận trọng sau thời gian nghỉ: chỉ thả một (hoặc rất ít) request thăm dò kiểm tra xem backend đã thật sự khoẻ trước khi mở lại toàn bộ lưu lượng.</span></div>
  <div class="kv"><span class="k">Graceful Degradation (Xuống cấp nhẹ nhàng)</span><span class="v">Giữ các chức năng sống còn tiếp tục chạy mượt khi tính năng phụ gặp sự cố bằng cách trả dữ liệu rút gọn/cache cũ thay vì sập trắng cả trang.</span></div>
  <div class="kv"><span class="k">Fallback (Phương án dự phòng)</span><span class="v">Phản hồi thay thế khi cầu dao mở hoặc upstream hỏng: bản cache cũ, JSON mặc định rỗng, chuyển nhà cung cấp thứ hai, hoặc cắt nhanh trung thực <code>503</code>.</span></div>
  <div class="kv"><span class="k">Retry Budget (Ngân sách thử lại)</span><span class="v">Mức trần (thường 10%–20% lưu lượng bình thường) giới hạn số request retry được phép sinh thêm, chặn cơn bão retry tự đánh sập hệ thống.</span></div>
  <div class="kv"><span class="k">Circuit-Breaker Poisoning (Đầu độc cầu dao)</span><span class="v">Lỗ hổng cấu hình đếm nhầm lỗi <code>4xx</code> từ phía client thành lỗi backend, giúp kẻ tấn công chỉ cần vài request sai là gạt cầu dao chặn hết người dùng thật.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một backend chạy chậm nguy hiểm hơn backend chết hẳn: bằng cách ngậm kín khe xử lý dùng chung hàng giây, một tuyến phụ chậm có thể kéo chết luôn tuyến lõi khoẻ mạnh (hỏng dây chuyền) nếu thiếu <strong>vách ngăn (bulkhead)</strong> và <strong>timeout ngắn</strong>.</li>
  <li>Tham số <code>service.retries</code> của Kong chuyển nhanh sang target khác trong cùng upstream; chỉ bật nó cho tuyến đọc idempotent có nhiều bản sao kết hợp Retry Budget. Dù Kong/Nginx mặc định không retry <code>POST</code> sau khi đã gửi sang upstream, client SDK/BFF hoặc proxy tự viết vẫn hay retry sau <code>504</code> — nên đặt dứt khoát <strong><code>retries: 0</code></strong> cho tuyến ghi làm phòng thủ chiều sâu và luôn kiểm <code>Idempotency-Key</code> ở backend.</li>
  <li>Circuit Breaker đi qua vòng đời <strong>Closed → Open → Half-Open → Closed</strong>; trên Kong 3.9 OSS, cầu dao tầng upstream được tạo bằng cách ghép <strong>Passive Health Check</strong> (nhảy mạch loại target lỗi) với <strong>Active Health Check</strong> (dò <code>/healthz</code> để tự hồi phục).</li>
  <li>Chọn chiến lược xuống cấp nhẹ nhàng theo tầm quan trọng nghiệp vụ: <strong>Stale Cache</strong> cho dữ liệu đọc tham chiếu, <strong>Static Default JSON</strong> (hoặc công tắc <code>request-termination</code> trên Kong) cho khung phụ trợ, <strong>Secondary Failover</strong> cho nhà cung cấp thay thế được, và <strong>Fail-Fast <code>503 + Retry-After</code></strong> trung thực cho lệnh ghi lõi — luôn gắn header/chỉ số <code>X-Degraded</code> để theo dõi.</li>
  <li>Chống <strong>Đầu độc cầu dao (Circuit-Breaker Poisoning)</strong> bằng nguyên tắc chỉ tính lỗi <code>5xx</code>, timeout và lỗi TCP của hệ thống (bỏ qua <code>400</code>/<code>404</code> từ người dùng cuối) vào ngưỡng mở cầu dao.</li>
  <li>API Gateway canh gác cửa trước Bắc–Nam; các bài toán sâu bên trong như hỏng một phần Đông–Tây, idempotency xuyên dịch vụ và chaos engineering nối tiếp sang khoá <a href="/courses/distributed-systems">Distributed Systems</a>.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tra cứu cấu hình active &amp; passive health check của upstream, tham số retries/timeout của service và plugin mã nguồn mở request-termination.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong DB-less &amp; Cấu hình khai báo</span><span class="lc-sub">Cách quản lý thông số retry, timeout, ngưỡng health check và công tắc cắt sự cố gọn gàng trong một tệp kong.yml trên Git.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Tài liệu chuẩn HTTP</span><span class="lc-sub">Định nghĩa chính xác mã lỗi 502 Bad Gateway, 503 Service Unavailable, 504 Gateway Timeout và header Retry-After.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Phân tích API4:2023 (Tiêu thụ tài nguyên không giới hạn) và API8:2023 (Cấu hình bảo mật sai) phía sau tấn công làm cạn khe xử lý và sai cấu hình cầu dao.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Bài phân tích chính thức minh hoạ tác động dây chuyền ở tầng biên và lý do cần khôi phục lưu lượng từng bước sau sự cố.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.4 — 🧪 Lab 6 & Milestone 6: API versioning, canary/blue-green & circuit breakers|||6.4 — 🧪 Lab 6 & Mốc dự án 6: Versioning, canary/blue-green & cầu dao ngắt mạch",
      slug: "api-gateway-6-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 6: tự tay vá 9 lỗi phát hành và chịu lỗi thật trên cổng LibraryFlow (3 chiến lược versioning + Vary chống nhiễm độc cache, chặn Zombie API v1 & khai tử 410 Gone, chia canary 5% bám người dùng đơn điệu, bảo vệ header QA & cắt Blue-Green không rớt kết nối, cửa kiểm tự quay lui theo riêng v2, vách ngăn Bulkhead, cầu dao ngắt mạch 3 trạng thái, xuống cấp nhẹ nhàng stale/static vs 503 lệnh ghi, và retries: 0 trả 504 + chống đầu độc cầu dao bằng 404) đạt 10/10, kiểm định bằng curl thật, ánh xạ sang Kong 3.9 OSS DB-less và hoàn thành Mốc dự án 6.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.4 · Lab 6 &amp; Milestone 6</span>
<h2>Evolve APIs, ship safely, and survive slow upstreams — fixing 9 real Chapter 6 release &amp; resilience defects</h2>
<p class="lead">Shipping a breaking v2 API, rolling out a 5% canary, and protecting your gateway from a slow downstream dependency look straightforward on a whiteboard — until a shared cache serves v1 JSON to v2 clients because <code>Vary</code> was forgotten, an unauthenticated Zombie v1 route lets attackers bypass API keys, random canary routing makes one student flicker between old and new screens, an unguarded <code>X-Canary: true</code> header leaks unreleased features to the Internet, overall <code>5xx</code> math hides an 80%-broken canary, a slow AI service starves every core booking request, a retried <code>POST</code> silently triples writes, or five <code>404</code> probes trip your circuit breaker into self-inflicted DoS. In this Chapter 6 lab, you diagnose and fix all 9 defects on a live Node.js gateway, prove every guarantee with real <code>curl</code> probes, map the architecture to Kong OSS <code>kong:3.9</code> DB-less, and complete Milestone 6.</p>

<div class="callout ok"><p>↪ Already covered in foundation courses: breaking vs. non-breaking changes, URL/header/date versioning, deprecation timelines, mobile clients, and client-side retry/backoff (<a href="/courses/api-design/learn?lessonSlug=api-4-1-thay-doi">API Design 4.1</a>, <a href="/courses/api-design/learn?lessonSlug=api-4-2-chien-luoc">4.2</a>, <a href="/courses/api-design/learn?lessonSlug=api-4-3-deprecation">4.3</a>, <a href="/courses/api-design/learn?lessonSlug=api-4-4-app-di-dong">4.4</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">5.2</a>), Nginx <code>server_name</code>, untrusted <code>Host</code> headers, and proxy timeouts (<a href="/courses/nginx/learn?lessonSlug=nginx-1-2-server-name">Nginx 1.2</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-1-4-host-la-dau-vao">1.4</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">3.4</a>), naive vs. blue-green VPS swaps (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-1-trao-ngay-tho-ton-bao-nhieu">Deploy VPS 3.1</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-3-xanh-lam">3.3</a>), application feature flags and rollbacks (<a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">Debugging 10.3</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-6-deploy-hong-quay-lui">Node.js 17.6</a>), and SLO error budgets (<a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a>).</p></div>
<p><em>Looking ahead:</em> you will explore distributed partial failures, idempotency keys, chaos testing, Kubernetes rollout strategies, and load shedding in depth in <a href="/courses/distributed-systems">Distributed Systems</a> (<a href="/courses/distributed-systems/learn?lessonSlug=dist-1-2-mang-khong-tin-cay">1.2</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-1-3-partial-failure">1.3</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-9-2-idempotency-key">9.2</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-10-3-chaos">10.3</a>), <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">Kubernetes 2.3</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">Large-Scale Operations 4.3</a> / <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-3-mau-ben">11.3</a>, and <a href="/courses/ddos-protection/learn?lessonSlug=ddos-10-4-uu-tien">DDoS Protection 10.4</a>.</p>

<p><strong>Synthesizing all three Chapter 6 lessons:</strong> this lab wires every release-safety and fault-isolation mechanism into one working gateway — path/header/host versioning with composite cache keys and <code>Vary: X-API-Version</code>, uniform API-key enforcement closing Zombie v1 downgrades, <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code> headers, consumer usage tracking, and <code>410 Gone</code> hard sunset (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">Lesson 6.1</a>); weighted 5% canary with deterministic per-user sticky hashing that ramps monotonically to 25%, secret-gated QA header routing blocking external <code>X-Canary: true</code> spoofing, zero-drop Blue-Green cutover, and a per-version <code>v2</code> error gate that auto-rolls back even when global route <code>5xx</code> stays below 5% (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>); plus Bulkhead concurrency isolation preventing a slow AI service from starving core bookings, a 3-state Circuit Breaker (<code>CLOSED &rarr; OPEN &rarr; HALF_OPEN &rarr; CLOSED</code>), truthful graceful degradation (<code>stale-cache</code> / <code>static-default</code> with <code>X-Degraded: true</code> on reads vs. honest <code>503 + Retry-After</code> on core writes), <code>retries: 0</code> returning <code>504</code> on slow non-idempotent <code>POST</code> writes, and ignoring <code>4xx</code> client errors so attackers cannot poison your breaker (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Lesson 6.3</a>).</p>

<h3>Context &amp; real-world ticket (internship ticket GW-604)</h3>
<p>Picture your seventh week of internship on a backend platform team. The university library is migrating its legacy catalog and room-desk system to a new version through <strong>LibraryFlow — Campus Smart Library &amp; Room-Desk Gateway</strong>, one API Gateway (<code>:21440</code>) standing in front of five local backend services: <strong><code>catalog-v1-node</code></strong> (<code>:21441</code>, legacy Node.js schema <code>books[].book_title</code>), <strong><code>catalog-v2-spring</code></strong> (<code>:21442</code>, new Spring Boot schema <code>items[].title</code>), <strong><code>booking-blue</code></strong> (<code>:21443</code>, stable v1 study-desk booking), <strong><code>booking-green</code></strong> (<code>:21444</code>, canary/green v2 booking candidate), and <strong><code>ai-rec</code></strong> (<code>:21445</code>, optional AI book-recommendation microservice).</p>
<p>Picture the gateway like the main lobby reception desk of a multi-floor university library during a building renovation. Visitors asking for the old Floor 3 catalog (<code>v1</code>) and the brand-new Floor 8 catalog (<code>v2</code>) both check in at the same desk — everyone shows their library card (never leaving Floor 3 unlocked as an unguarded back door), the desk never hands a Floor 3 leaflet to someone who asked for Floor 8, and on retirement day the desk posts a clear notice pointing to Floor 8 (<code>410 Gone</code>) instead of pretending the floor never existed (<code>404</code>). While training the new desk-booking team (<code>green-v2</code>), the supervisor sends 5% of students there — always sending the SAME student to the same counter so their ticket never flickers, keeping an internal staff badge check on the VIP test lane so random outsiders cannot sneak in, and watching <code>green-v2</code>'s error tally separately so a bad batch gets pulled back in under a second. Meanwhile, the optional book-recommendation kiosk sits behind its own roped queue (Bulkhead) with a wall circuit breaker: if the AI kiosk slows down or goes offline, students booking study desks never wait a millisecond longer, and the kiosk gracefully hands out last cached picks or a campus core reading list — while the desk-booking counter NEVER lies and says "Desk booked!" when the database is down.</p>
<p>Right now the draft gateway fails 9 out of 10 release and resilience checks (scoring <code>1/10</code>): it ignores <code>X-API-Version</code> and <code>Host</code> headers and caches <code>/books</code> by path alone (poisoning v2 callers with v1 responses); it forgets API-key checks on <code>/v1/books</code> (a live Zombie API downgrade hole), omits <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code> headers and v1 consumer tracking, and returns <code>404</code> instead of <code>410 Gone</code> at sunset; its 5% canary uses per-request round-robin so one student flickers between <code>blue-v1</code> and <code>green-v2</code> and loses stickiness when ramping to 25%; it blindly trusts external <code>X-Canary: true</code> headers; its rollback gate measures overall route <code>5xx</code> (so an 80%-failing canary at 5% traffic looks like ~4% overall and never rolls back); it puts slow AI recommendations and core desk bookings into one shared 4-slot pool (causing <code>0/4</code> core bookings to succeed when AI stalls); its circuit breaker never opens on upstream <code>503</code> failures and returns raw errors instead of stale/static fallback while fabricating a fake <code>200 OK</code> when a core <code>POST /v2/bookings</code> write fails; and finally, it retries a timed-out <code>POST</code> write 3 times (creating 3 duplicate bookings and returning <code>502</code>) while tripping the AI circuit breaker open after five harmless <code>404</code> lookups. Your mentor assigns ticket <strong>GW-604</strong>: <em>"Patch all 9 Chapter 6 defects until the automated suite scores 10/10, prove every release and resilience guarantee with live <code>curl</code> probes, map the setup to Kong OSS <code>kong:3.9</code> DB-less, and deliver Milestone 6."</em></p>

<div class="note-ct"><strong>Real production incidents behind these 9 checks:</strong> on <code>cuongthai.com</code> (Cloudflare &rarr; Nginx &rarr; Docker Compose on a single 6 GB RAM VPS), real outages directly mirror Chapter 6: on <code>02/07/2026</code> an old build missing route <code>/api/v1/gifs</code> returned ambiguous <code>404</code> responses (leading to post-deploy smoke tests — and showing why retired routes should return explicit <code>410 Gone</code>); on <code>03/07/2026</code> two push-triggered deploys raced and caused <code>500</code> errors because the DB schema lagged behind the new container (the exact reason gateway rollback requires backward-compatible Expand-and-Contract schema migrations); on <code>18/08/2026</code> a wrong Alpine/musl Dockerfile paired with a glibc Prisma engine left the API returning <code>502</code> for roughly seven minutes (the classic "green build, broken runtime" that a 0% QA header + 5% canary catches before 100% of users see it); on <code>19–20/08/2026</code> concurrent desktop release runs caused 11 version bumps in 4.5 hours; Cloudflare cuts any request exceeding ~100–125 seconds with HTTP <code>524</code>; and the site's LLM gateway applies a multi-provider failover chain (port 1 &rarr; port 2 &rarr; port 3) with a circuit breaker that rests an auth-failing (<code>401/403</code>) provider for 10 minutes while probing every 30 seconds until it recovers. At global scale, the <strong>Meta/Facebook outage on October 4, 2021</strong> (per Meta Engineering's official postmortem — a routine backbone maintenance command cut connectivity, the audit tool had a bug and failed to block it, and DNS withdrew BGP routes) shows why every rollout needs staged blast-radius limits, automated policy checks, and a pre-tested instant rollback path.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Plane 1 · Versioning &amp; Lifecycle (<code>6.1</code>)</span><span class="lz-v">Resolves <code>/v1</code>/<code>/v2</code> path, <code>X-API-Version</code> header, and <code>Host: v2.lib.local</code>; enforces uniform API keys on all versions (no Zombie v1), isolates cache keys + emits <code>Vary: X-API-Version</code>, adds <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code> + consumer tracking, and returns <code>410 Gone</code> at sunset.</span></div>
  <div class="lz-layer"><span class="lz-k">Plane 2 · Release Control &amp; Rollback Gate (<code>6.2</code>)</span><span class="lz-v">Gated QA header (<code>X-Canary: true</code> + <code>X-QA-Token</code>), zero-drop Blue-Green cutover, deterministic SHA-256 monotonic sticky canary (<code>5% &rarr; 25%</code>), and per-version <code>v2</code> error gate that auto-rolls back to <code>0%</code> within milliseconds when <code>v2</code> 5xx exceeds 5%.</span></div>
  <div class="lz-layer"><span class="lz-k">Plane 3 · Bulkhead, Circuit Breaker &amp; Fallback (<code>6.3</code>)</span><span class="lz-v">Dedicated concurrency pools (<code>booking: 4</code> vs. <code>aiRec: 2</code>), 3-state Circuit Breaker (<code>CLOSED &rarr; OPEN &rarr; HALF_OPEN &rarr; CLOSED</code>) counting only <code>5xx</code>/timeouts (ignoring <code>4xx</code>), stale-cache/static-default fallback with <code>X-Degraded: true</code> for AI reads, honest <code>503 + Retry-After</code> for down writes, and <code>retries: 0</code> + <code>504</code> on slow <code>POST</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Plane 4 · Five Downstream Services (<code>:21441–:21445</code>)</span><span class="lz-v"><code>catalog-v1-node</code> (<code>:21441</code>), <code>catalog-v2-spring</code> (<code>:21442</code>), <code>booking-blue</code> (<code>:21443</code>), <code>booking-green</code> (<code>:21444</code>), and <code>ai-rec</code> (<code>:21445</code>) with controllable fault, latency, and write-execution counters for deterministic proof.</span></div>
</div>

<h3>📋 Lab requirements (10 checks covering all 3 Chapter 6 lessons)</h3>
<ol>
  <li><strong>Predict before running (baseline <code>R1</code>):</strong> read <code>chay/api-gateway-6-4-lab/01-starter-ch6-release-resilience.mjs</code>, predict which checks pass or fail, then run it to confirm baseline score <code>1/10</code> (only <code>GET /health</code> passes).</li>
  <li><strong>Three versioning strategies &amp; cache safety (<code>R2</code> — Lesson 6.1):</strong> route <code>/v1/books</code> &amp; <code>/v2/books</code> (path), <code>/books</code> + <code>X-API-Version: 2</code> (header), and <code>/books</code> + <code>Host: v2.lib.local</code> (host) to the right backend; include the resolved version in the cache key and emit <code>Vary: X-API-Version</code> on header-versioned responses so a warm v1 cache never poisons v2 callers.</li>
  <li><strong>Zombie API auth, deprecation telemetry &amp; <code>410 Gone</code> sunset (<code>R3</code> — Lesson 6.1):</strong> enforce the exact same <code>x-api-key</code> check on v1 and v2 (missing key on <code>/v1/books</code> must return <code>401</code>); add <code>Deprecation: @1790812800</code> (RFC 9745 Structured Field Date <code>@&lt;unix-timestamp&gt;</code> from Lesson 6.1, rather than the legacy draft <code>true</code>), <code>Sunset</code>, and <code>Link: &lt;/v2/books&gt;; rel="successor-version"</code> on v1 while counting hits per consumer in <code>v1ConsumerHits</code>; and return <code>410 Gone</code> with migration JSON when <code>v1SunsetActive</code> is enabled.</li>
  <li><strong>Sticky monotonic weighted canary (<code>R4</code> — Lesson 6.2):</strong> route ~5% of 200 distinct users to <code>green-v2</code> (<code>4..16/200</code>) using a deterministic hash bucket of <code>X-User-Id</code> (<code>sha256 % 100 &lt; canaryPct</code>) so one user across 25 calls has <code>0</code> flickers, and ramping <code>5% &rarr; 25%</code> keeps 100% of existing v2 users monotonically on <code>green-v2</code>.</li>
  <li><strong>Protected QA header &amp; zero-drop Blue-Green cutover (<code>R5</code> — Lesson 6.2):</strong> honor <code>X-Canary: true</code> ONLY when paired with valid <code>X-QA-Token</code> (external spoofed <code>X-Canary: true</code> must stay on <code>blue-v1</code>), and verify switching <code>activePool</code> from <code>blue</code> to <code>green</code> completes an in-flight <code>80 ms</code> request on <code>blue-v1</code> with <code>200</code> while routing the next request immediately to <code>green-v2</code>.</li>
  <li><strong>Per-version Canary Gate &amp; instant auto-rollback (<code>R6</code> — Lesson 6.2):</strong> track <code>v1Total</code>/<code>v2Total</code> and <code>v2Errors5xx</code> separately; when <code>green-v2</code> fails 80% of requests at 5% traffic (where global route <code>5xx</code> is only ~4%!), once <code>v2Total &gt;= 10</code> and <code>v2Errors5xx / v2Total &gt; 0.05</code>, automatically roll <code>canaryPct</code> back to <code>0</code> so subsequent requests serve <code>200</code> from <code>blue-v1</code>.</li>
  <li><strong>Bulkhead concurrency isolation (<code>R7</code> — Lesson 6.3):</strong> replace the single shared 4-slot pool with dedicated pools (<code>booking: max 4</code>, <code>aiRec: max 2</code>); when 4 concurrent slow AI calls (<code>320 ms</code>) are in flight, all <code>4/4</code> core <code>GET /v2/bookings</code> calls must still return <code>200</code> in <code>&lt; 120 ms</code>.</li>
  <li><strong>3-state Circuit Breaker lifecycle (<code>R8</code> — Lesson 6.3):</strong> after <code>3</code> consecutive <code>5xx</code>/timeout failures from <code>ai-rec</code>, transition <code>CLOSED &rarr; OPEN</code>, short-circuit the next call in <code>&lt; 25 ms</code> without hitting <code>ai-rec</code> (<code>skippedUpstream=true</code>), move to <code>HALF_OPEN</code> after the <code>150 ms</code> open window, and return to <code>CLOSED</code> after <code>2</code> healthy probe successes.</li>
  <li><strong>Truthful Graceful Degradation vs. fail-fast core writes (<code>R9</code> — Lesson 6.3):</strong> while the AI breaker is <code>OPEN</code>, return <code>200</code> with <code>X-Degraded: true</code> and <code>X-Fallback-Source: stale-cache</code> for a previously cached user and <code>static-default</code> for a new user; when <code>booking-blue</code> is down for <code>POST /v2/bookings</code>, NEVER fake <code>200 OK</code> — fail fast with <code>503 Service Unavailable</code> and a <code>Retry-After</code> header.</li>
  <li><strong>Safe <code>POST</code> timeout (<code>retries: 0</code>) &amp; anti-404 breaker poisoning (<code>R10</code> — Lesson 6.3):</strong> remove the retry loop on <code>POST /v2/bookings</code> so a <code>200 ms</code> write exceeding the <code>120 ms</code> timeout returns <code>504 Gateway Timeout</code> with <code>writeExecs === 1</code> (zero duplicate writes); and count ONLY <code>5xx</code>/timeouts toward the AI circuit breaker so <code>5</code> consecutive <code>404</code> responses keep the breaker <code>CLOSED</code>.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pillar 1 · 6.1</span><span class="lz-t">Version &amp; Retire Safely</span><span class="lz-d">Path/Header/Host routing + composite cache key &amp; <code>Vary</code> + uniform auth on v1/v2 + <code>Deprecation</code>/<code>Sunset</code>/<code>410 Gone</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 2 · 6.2</span><span class="lz-t">Canary &amp; Blue-Green</span><span class="lz-d">QA-token-gated preview + SHA-256 sticky canary (<code>5% &rarr; 25%</code>) + zero-drop Blue-Green + per-version <code>v2</code> auto-rollback.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 3 · 6.3</span><span class="lz-t">Isolate &amp; Degrade</span><span class="lz-d">Bulkhead pools + 3-state Circuit Breaker (5xx-only) + <code>stale-cache</code>/<code>static-default</code> reads + honest <code>503</code>/<code>504</code> writes (<code>retries: 0</code>).</span></div>
</div>

<h3>▶️ Runnable starter code — sample topic “LibraryFlow — Campus Smart Library &amp; Room-Desk Gateway”</h3>
<p class="note-ct"><strong>Note on sample topic, prerequisites &amp; measurement environment:</strong> the starter and reference scripts deliberately use <em>LibraryFlow (Campus Smart Library &amp; Room-Desk Gateway)</em> — NOT LabFlow Gateway and NOT the four suggested course variants — so you practise every Chapter 6 release and resilience pattern without copying a pre-made solution for your own project. Zero third-party npm packages are required: everything runs on built-in Node.js modules (<code>node:http</code>, <code>node:crypto</code>) with Node 22+ on macOS, Linux, or Windows. All outputs below were captured from a real single local run on the authoring machine (macOS arm64, Node v26.8.1; millisecond timings on your machine will differ slightly).</p>

<pre><code class="language-javascript">// chay/api-gateway-6-4-lab/01-starter-ch6-release-resilience.mjs (core excerpt — full 542-line file in chay/api-gateway-6-4-lab/)
// LAB 6 STARTER (baseline 1/10): intentionally keeps 9 Chapter 6 defects (R2..R10)
import http from 'node:http';

function createStarterGateway() {
  const responseCache = new Map(); // BUG R2: cache keyed ONLY by pathname (missing version) -&gt; Cache Poisoning!
  let globalActive = 0;            // BUG R7: one shared 4-slot pool for core bookings + slow AI!
  const GLOBAL_MAX = 4;
  let aiConsecutive404 = 0;        // BUG R8 + R10: never opens on 503, wrongly opens on 404!
  let aiBreakerState = 'CLOSED';
  let canarySeq = 0;               // BUG R4: request round-robin -&gt; user flickers between v1 &amp; v2!
  const canaryStats = { total: 0, errors5xx: 0, v2Total: 0, v2Errors5xx: 0 };

  const server = http.createServer(async (req, res) =&gt; {
    const u = new URL(req.url, 'http://127.0.0.1');

    // --- CATALOG ROUTES (BUG R2 &amp; R3) ---
    if (u.pathname === '/v1/books' || u.pathname === '/v2/books' || u.pathname === '/books') {
      const isV2 = u.pathname === '/v2/books'; // BUG R2: ignores X-API-Version &amp; Host headers!
      if (isV2) { /* BUG R3: checks x-api-key ONLY on v2 -&gt; Zombie API v1 has ZERO auth! */ }
      if (!isV2 &amp;&amp; cfg.v1SunsetActive) { /* BUG R3: returns 404 instead of 410 Gone */ }
      // BUG R2: caches /books by pathname alone without Vary -&gt; serves v1 JSON to v2 clients!
    }

    // --- BOOKING ROUTES (BUG R4, R5, R6, R7, R9, R10) ---
    if (u.pathname === '/v2/bookings') {
      if (globalActive &gt;= GLOBAL_MAX) { /* BUG R7: slow AI starves core bookings! */ }
      if (req.method === 'POST') {
        // BUG R10: retries non-idempotent POST 3 times on 120ms timeout -&gt; triples writes!
        // BUG R9: returns fake 200 OK { booked: true, fake: true } when bookingBlue returns 503!
      }
      // BUG R5: blindly trusts X-Canary: true from ANY external caller (no QA token check!)
      if (req.headers['x-canary'] === 'true') { targetPort = PORTS.bookingGreen; chosenVer = 'green-v2'; }
      // BUG R6: checks overall route 5xx (&gt;5% after 100 reqs) instead of v2-only 5xx!
      // At 5% canary traffic and 80% v2 failure, overall 5xx is only ~4% -&gt; never rolls back!
      if (canaryStats.total &gt;= 100 &amp;&amp; (canaryStats.errors5xx / canaryStats.total) &gt; 0.05) {
        cfg.canaryPct = 0;
      }
    }

    // --- AI RECOMMENDATIONS ROUTE (BUG R7, R8, R9, R10) ---
    if (u.pathname === '/v2/recommendations') {
      // BUG R10: counts 404 as breaker failure; BUG R8 + R9: ignores 503 &amp; serves no fallback!
    }
  });
}</code></pre>

<p><strong>Real baseline output when running the starter script</strong> (<code>node chay/api-gateway-6-4-lab/01-starter-ch6-release-resilience.mjs</code>, exit code <code>1</code>):</p>
<div class="out">[PASS] R1 — healthStatus=200
[FAIL] R2 — path=v1/v2 headerV2=v1 hostV2=v1 vary=false
[FAIL] R3 — zombieStatus=200 depHeaders=false trackedV1=false sunsetStatus=404
[FAIL] R4 — v2At5Pct=10/200 userFlickers=1 monotonic=2/10
[FAIL] R5 — spoofServed=green-v2 qaServed=green-v2 inFlightStatus=200 postCut=green-v2
[FAIL] R6 — rolledBack=false canaryPctAfter=5 postRb=200/blue-v1
[FAIL] R7 — coreBookingOk=0/4 coreLatency=18ms
[FAIL] R8 — after3Fails=CLOSED skippedUpstream=false openMs=62ms recovered=CLOSED
[FAIL] R9 — stale=503/none static=503/none writeDown=200
[FAIL] R10 — slowPostStatus=502 writeExecs=3 breakerAfter5x404=OPEN

LAB 6 STARTER SCORE: 1/10</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Four silent release &amp; resilience disasters exposed in that starter output.</strong> Look closely at <code>R3</code>, <code>R6</code>, <code>R7</code>, and <code>R9</code>–<code>R10</code>: (1) <strong>Zombie API downgrade + Cache Poisoning (<code>R2</code> &amp; <code>R3: zombieStatus=200, headerV2=v1</code>)</strong> — an attacker who finds <code>/v1/books</code> skips API-key auth entirely (OWASP API9:2023), while caching <code>/books</code> without the version key or <code>Vary</code> hands v1 payloads to v2 mobile apps; (2) <strong>Canary dilution blindness + spoofed preview (<code>R5</code> &amp; <code>R6: spoofServed=green-v2, rolledBack=false</code>)</strong> — because <code>5% &times; 80% = 4.0% &lt; 5%</code>, an overall route alert says "green" while 4 out of 5 canary users are hitting HTTP 500; (3) <strong>Grey-failure cascading outage (<code>R7: coreBookingOk=0/4</code>)</strong> — four slow optional AI calls hog the shared 4-slot pool and kill 100% of core study-desk bookings; and (4) <strong>Fake-200 lies, triple writes, and 404 breaker poisoning (<code>R9: writeDown=200</code>, <code>R10: writeExecs=3, breakerAfter5x404=OPEN</code>)</strong> — lying to a user that their desk was booked loses real data, retrying a slow <code>POST</code> creates 3 duplicate bookings, and letting five harmless <code>404</code>s trip the circuit breaker lets any external script turn off your AI service on demand (OWASP API4:2023).</p></div>

<h3>💡 Hints in 3 progressive tiers (try first before reading)</h3>
<p>Copy <code>chay/api-gateway-6-4-lab/01-starter-ch6-release-resilience.mjs</code> to your working file and patch <code>R2</code> through <code>R10</code> yourself first. Only open Tier 1 if stuck, then Tier 2, then Tier 3.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Four architectural invariants of Chapter 6</div><div class="lz-nsub">(1) Resolve version cleanly (path &rarr; host &rarr; header), enforce identical auth on v1 &amp; v2 BEFORE routing, and include the resolved version in both the cache key and <code>Vary</code>; (2) hash <code>X-User-Id</code> deterministically into <code>0..99</code> for monotonic sticky canary, gate <code>X-Canary: true</code> behind a secret/trusted check, and compute canary error rate strictly on <code>v2</code> requests; (3) split concurrency into separate Bulkhead pools per service criticality; (4) separate reads (stale/static fallback allowed) from core writes (<code>retries: 0</code>, honest <code>503</code>/<code>504</code>) and count only <code>5xx</code>/timeouts in the circuit breaker.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Exact data structures &amp; HTTP headers for R2–R7</div><div class="lz-nsub">Write <code>resolveCatalogVersion(req, pathname)</code> returning <code>{ version, strategy }</code>; key the cache as <code>&#96;&#36;{u.pathname}::&#36;{version}&#96;</code> and set <code>'vary': 'X-API-Version'</code> when <code>strategy === 'header'</code>. On v1, check <code>VALID_KEYS</code> first (<code>401</code> if missing), return <code>410</code> if <code>cfg.v1SunsetActive</code>, otherwise increment <code>v1ConsumerHits</code> and attach <code>deprecation: '@1790812800'</code> (RFC 9745 <code>@&lt;unix-timestamp&gt;</code>), <code>sunset</code>, and <code>link: '&lt;/v2/books&gt;; rel="successor-version"'</code>. For <code>R4</code>–<code>R6</code>, compute <code>stickyBucket(uid) = crypto.createHash('sha256').update(uid).digest().readUInt32BE(0) % 100</code>, require <code>req.headers['x-qa-token'] === QA_SECRET</code> for QA override, and trigger <code>cfg.canaryPct = 0</code> when <code>!qaAuthorized &amp;&amp; canaryStats.v2Total &gt;= 10 &amp;&amp; canaryStats.v2Errors5xx / canaryStats.v2Total &gt; 0.05</code>. Replace <code>globalActive</code> with <code>bulkheads = { booking: { active: 0, max: 4 }, aiRec: { active: 0, max: 2 } }</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Exact Circuit Breaker, Fallback &amp; POST fixes (R8–R10)</div><div class="lz-nsub">Track <code>breaker = { state: 'CLOSED', consecutiveFailures: 0, failureThreshold: 3, openUntil: 0, openWindowMs: 150, halfOpenSuccesses: 0, halfOpenSuccessNeeded: 2 }</code>. Before calling <code>ai-rec</code>, if <code>state === 'OPEN'</code>: if <code>Date.now() &gt;= openUntil</code> flip to <code>HALF_OPEN</code>, else call <code>serveAiFallback(res, userKey)</code> (returning <code>200</code> + <code>x-degraded: 'true'</code> + <code>x-fallback-source: 'stale-cache'</code> if cached in <code>staleAiCache</code>, else <code>'static-default'</code>). After calling <code>ai-rec</code>, ONLY count <code>up.status &gt;= 500</code> or thrown errors as breaker failures (let <code>404</code> pass through without touching the breaker!), and on <code>2xx</code> record success + update <code>staleAiCache</code>. On <code>POST /v2/bookings</code>, remove the <code>for</code> retry loop: map <code>up.status &gt;= 500</code> to <code>503</code> + <code>retry-after: '5'</code>, and map <code>err.code === 'ETIMEDOUT'</code> to <code>504</code>.</div></div></div>
</div>

<h3>📏 Grading rubric (10 points total, pass at 7/10)</h3>
<table>
  <thead>
    <tr><th>Check</th><th>Chapter 6 skill verified</th><th>Points</th><th>Pass condition</th></tr>
  </thead>
  <tbody>
    <tr><td><code>R1</code></td><td>Baseline gateway health check</td><td>1</td><td><code>GET /health</code> returns <code>200</code>.</td></tr>
    <tr><td><code>R2</code></td><td>3-strategy versioning &amp; <code>Vary</code> cache safety (6.1)</td><td>1</td><td><code>/v1/books</code> &rarr; <code>v1</code>, <code>/v2/books</code> &rarr; <code>v2</code>, <code>/books</code> + <code>X-API-Version: 2</code> &rarr; <code>v2</code> (after warming v1!) with <code>Vary: X-API-Version</code>, and <code>Host: v2.lib.local</code> &rarr; <code>v2</code>.</td></tr>
    <tr><td><code>R3</code></td><td>Zombie API auth, deprecation telemetry &amp; <code>410 Gone</code> (6.1)</td><td>1</td><td>Unauthenticated <code>/v1/books</code> returns <code>401</code>; authenticated v1 sends <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code> and tracks consumer hits; sunset returns <code>410</code>.</td></tr>
    <tr><td><code>R4</code></td><td>Weighted 5% canary + sticky monotonic ramp (6.2)</td><td>1</td><td><code>4..16/200</code> users hit <code>green-v2</code> at 5%; single user has <code>0</code> flickers across 25 calls; 100% of 5% v2 users stay on <code>green-v2</code> at 25%.</td></tr>
    <tr><td><code>R5</code></td><td>Protected QA header &amp; zero-drop Blue-Green cutover (6.2)</td><td>1</td><td>Spoofed <code>X-Canary: true</code> serves <code>blue-v1</code>; valid <code>X-QA-Token</code> serves <code>green-v2</code>; in-flight <code>blue</code> request completes <code>200</code> while next call routes to <code>green-v2</code>.</td></tr>
    <tr><td><code>R6</code></td><td>Per-version Canary Gate &amp; instant auto-rollback (6.2)</td><td>1</td><td>At 5% traffic and 80% <code>green-v2</code> failures, gateway detects <code>v2</code> error rate &gt; 5%, sets <code>canaryPct=0</code>, and serves subsequent calls <code>200/blue-v1</code>.</td></tr>
    <tr><td><code>R7</code></td><td>Bulkhead concurrency isolation (6.3)</td><td>1</td><td>During 4 slow <code>320 ms</code> AI calls, all <code>4/4</code> core <code>GET /v2/bookings</code> finish <code>200</code> in <code>&lt; 120 ms</code>.</td></tr>
    <tr><td><code>R8</code></td><td>3-state Circuit Breaker lifecycle (6.3)</td><td>1</td><td>Opens after 3 <code>503</code>s, short-circuits next call in <code>&lt; 25 ms</code> (<code>skippedUpstream=true</code>), and closes again via <code>HALF_OPEN</code> after 2 healthy probes.</td></tr>
    <tr><td><code>R9</code></td><td>Graceful degradation reads vs. honest <code>503</code> core writes (6.3)</td><td>1</td><td>AI OPEN serves <code>200</code> + <code>x-degraded: true</code> (<code>stale-cache</code> for cached user, <code>static-default</code> for new user); down <code>POST /v2/bookings</code> returns <code>503</code> + <code>Retry-After</code>.</td></tr>
    <tr><td><code>R10</code></td><td>Safe <code>POST</code> timeout (<code>retries: 0</code>) &amp; anti-404 poisoning (6.3)</td><td>1</td><td>Slow <code>POST /v2/bookings</code> returns <code>504</code> with <code>writeExecs === 1</code>; 5 consecutive <code>404</code> lookups leave AI circuit breaker <code>CLOSED</code>.</td></tr>
  </tbody>
</table>

<h3>🔍 Live verification with real <code>curl</code> probes (all 3 pillars)</h3>
<p>Never trust unit assertions alone — inspect the real HTTP wire headers with <code>curl</code> across every Chapter 6 scenario: missing API key on v1, <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code>/<code>Vary</code>/<code>410 Gone</code>, spoofed vs. authorized QA canary headers, automatic rollback, <code>X-Degraded</code> stale vs. static fallbacks, honest <code>503</code>/<code>504</code> on core writes, and five <code>404</code> probes failing to poison the breaker. Notice how every manual <code>curl</code> command stores sample keys and tokens in shell variables first instead of hardcoding them inside headers.</p>

<pre><code class="language-bash"># Run the automated live curl audit against the patched LibraryFlow reference gateway:
node chay/api-gateway-6-4-lab/03-live-curl-audit.mjs

# Equivalent manual curl probes against a running gateway on :21440:
KEY_MOBILE=key-mobile-01
QA_TOKEN=qa-internal-pass-ch6
curl -i "http://127.0.0.1:21440/v1/books"                                        # must be 401 (no Zombie API)
curl -i "http://127.0.0.1:21440/v1/books" -H "x-api-key: $KEY_MOBILE"            # Deprecation + Sunset + Link
curl -i "http://127.0.0.1:21440/books" -H "x-api-key: $KEY_MOBILE" -H "x-api-version: 2" # Vary + v2 schema
curl -i "http://127.0.0.1:21440/v2/bookings" -H "x-canary: true"                 # spoofed -&gt; blue-v1
curl -i "http://127.0.0.1:21440/v2/bookings" -H "x-canary: true" -H "x-qa-token: $QA_TOKEN" # QA -&gt; green-v2
curl -i -X POST "http://127.0.0.1:21440/v2/bookings"                             # 503/504, never fake 200</code></pre>

<p><strong>Real output captured from <code>03-live-curl-audit.mjs</code></strong> (macOS arm64, Node v26.8.1, single local run):</p>
<div class="out">=== 1. Versioning, Cache Safety, Zombie Auth &amp; Hard Sunset (6.1) ===
Zombie v1 (no key)  -&gt; HTTP/1.1 401 Unauthorized | body={"error":"UNAUTHORIZED"}
Deprecated /v1/books -&gt; HTTP/1.1 200 OK | deprecation=@1790812800 | sunset=Thu, 31 Dec 2026 23:59:59 GMT | link=&lt;/v2/books&gt;; rel="successor-version"
Header v2 /books    -&gt; HTTP/1.1 200 OK | vary=X-API-Version | schema=v2
Host v2.lib.local   -&gt; HTTP/1.1 200 OK | strategy=host | schema=v2
Hard Sunset /v1     -&gt; HTTP/1.1 410 Gone | body={"error":"API_V1_SUNSET","message":"Catalog API v1 was retired. Migrate to /v2/books or X-API-Version: 2.","migrateTo":"/v2/books"}

=== 2. Protected QA Header, Sticky Canary &amp; Auto Rollback (6.2) ===
Spoofed X-Canary    -&gt; HTTP/1.1 200 OK | x-served-by=blue-v1
Verified QA Header  -&gt; HTTP/1.1 200 OK | x-served-by=green-v2
Canary Auto-Rollback -&gt; v2Total=10 v2Errors5xx=8 canaryPctAfter=0 postRb=HTTP/1.1 200 OK (blue-v1)

=== 3. Circuit Breaker, Graceful Fallback &amp; Safe POST Timeout (6.3) ===
AI Rec Healthy      -&gt; HTTP/1.1 200 OK | body={"source":"ai-rec-live","picks":["Designing Data-Intensive Applications","Building Microservices"]}
AI OPEN (stale)     -&gt; HTTP/1.1 200 OK | x-degraded=true | x-fallback-source=stale-cache
AI OPEN (static)    -&gt; HTTP/1.1 200 OK | x-degraded=true | x-fallback-source=static-default | body={"source":"static-default","picks":["Introduction to Algorithms (Campus Core)","Database Internals (Campus Core)"]}
POST Write Down     -&gt; HTTP/1.1 503 Service Unavailable | retry-after=5 | body={"error":"BOOKING_SERVICE_UNAVAILABLE","retryAfterSec":5}
POST Slow Timeout   -&gt; HTTP/1.1 504 Gateway Timeout | body={"error":"GATEWAY_TIMEOUT","retriesAttempted":0} | backendWriteExecs=1
After 5x 404 Probes -&gt; breakerState=CLOSED (4xx never poisons breaker)</div>

<p>Read those three sections like a release engineer signing off a production deploy: in Section 1, the unauthenticated v1 call is stopped with <code>401</code>, the deprecated v1 call advertises its retirement date and successor URL, the header-versioned v2 call returns <code>schema=v2</code> with <code>vary=X-API-Version</code> even after v1 warmed the cache, and Hard Sunset switches cleanly to <code>410 Gone</code>. In Section 2, the spoofed <code>X-Canary: true</code> stays safely on <code>blue-v1</code> while verified QA lands on <code>green-v2</code>, and the moment <code>v2</code> records <code>8/10</code> <code>5xx</code> errors, the gateway drops <code>canaryPctAfter=0</code> automatically. In Section 3, the open AI circuit breaker serves <code>stale-cache</code> for returning student <code>khanh</code> and <code>static-default</code> for brand-new <code>guest-new</code> (both marked <code>x-degraded=true</code>), core <code>POST</code> writes fail honestly with <code>503 + retry-after=5</code> or <code>504</code> with <code>backendWriteExecs=1</code>, and five <code>404</code> probes leave <code>breakerState=CLOSED</code>.</p>

<h3>✅ Reference solution (read only after finishing your attempt)</h3>
<p>Compare your patches against the core fixed sections of <code>chay/api-gateway-6-4-lab/02-reference-ch6-release-resilience.mjs</code>. Notice how cleanly every defect disappears once version resolution, sticky hashing, per-version counters, bulkhead pools, and <code>5xx</code>-only breaker accounting are separated.</p>

<pre><code class="language-javascript">// chay/api-gateway-6-4-lab/02-reference-ch6-release-resilience.mjs (key patched sections)
// 1) FIX R2 + R3: uniform auth on v1/v2, composite cache key + Vary, Deprecation/Sunset/410 Gone
function resolveCatalogVersion(req, pathname) {
  if (pathname === '/v2/books') return { version: 'v2', strategy: 'path' };
  if (pathname === '/v1/books') return { version: 'v1', strategy: 'path' };
  const host = String(req.headers['host'] || '').split(':')[0].toLowerCase();
  if (host === 'v2.lib.local') return { version: 'v2', strategy: 'host' };
  if (host === 'v1.lib.local') return { version: 'v1', strategy: 'host' };
  const hdr = String(req.headers['x-api-version'] || '').trim();
  return (hdr === '2' || hdr === 'v2') ? { version: 'v2', strategy: 'header' } : { version: 'v1', strategy: 'header' };
}
// Enforce VALID_KEYS.get(apiKey) BEFORE version branching; cacheKey = &#96;&#36;{u.pathname}::&#36;{version}&#96;;
// If strategy === 'header', set extraHeaders['vary'] = 'X-API-Version'.
// If version === 'v1' &amp;&amp; cfg.v1SunsetActive -&gt; return 410 Gone + successor Link header.

// 2) FIX R4 + R5 + R6: deterministic SHA-256 sticky bucket + QA token check + v2-only rollback gate
function stickyBucket(userId) {
  return crypto.createHash('sha256').update(String(userId)).digest().readUInt32BE(0) % 100;
}
const qaAuthorized = req.headers['x-canary'] === 'true' &amp;&amp; req.headers['x-qa-token'] === QA_SECRET;
// Inside booking GET: if (!qaAuthorized &amp;&amp; cfg.canaryPct &gt; 0 &amp;&amp; canaryStats.v2Total &gt;= 10)
//   if (canaryStats.v2Errors5xx / canaryStats.v2Total &gt; 0.05) cfg.canaryPct = 0;

// 3) FIX R7 + R8 + R9 + R10: Bulkheads + 3-state 5xx-only Circuit Breaker + honest writes (retries: 0)
const bulkheads = { booking: { active: 0, max: 4 }, aiRec: { active: 0, max: 2 } };
// POST /v2/bookings: single attempt (retries: 0) -&gt; 5xx becomes 503 + Retry-After; ETIMEDOUT becomes 504.
// GET /v2/recommendations: OPEN serves staleAiCache or STATIC_DEFAULT_PICKS with x-degraded: 'true';
// ONLY up.status &gt;= 500 or network/timeout errors call recordBreakerFailure() (404 never trips breaker!).</code></pre>

<p><strong>Real output of the reference solution</strong> (<code>node chay/api-gateway-6-4-lab/02-reference-ch6-release-resilience.mjs</code>, exit code <code>0</code>):</p>
<div class="out">[PASS] R1 — healthStatus=200
[PASS] R2 — path=v1/v2 headerV2=v2 hostV2=v2 vary=true
[PASS] R3 — zombieStatus=401 depHeaders=true trackedV1=true sunsetStatus=410
[PASS] R4 — v2At5Pct=10/200 userFlickers=0 monotonic=10/10
[PASS] R5 — spoofServed=blue-v1 qaServed=green-v2 inFlightStatus=200 postCut=green-v2
[PASS] R6 — rolledBack=true canaryPctAfter=0 postRb=200/blue-v1
[PASS] R7 — coreBookingOk=4/4 coreLatency=17ms
[PASS] R8 — after3Fails=OPEN skippedUpstream=true openMs=0ms recovered=CLOSED
[PASS] R9 — stale=200/stale-cache static=200/static-default writeDown=503
[PASS] R10 — slowPostStatus=504 writeExecs=1 breakerAfter5x404=CLOSED

LAB 6 REFERENCE SCORE: 10/10</div>

<p><strong>Equivalent Kong OSS <code>kong:3.9</code> DB-less configuration combining Lessons 6.1, 6.2 &amp; 6.3</strong> <em>(not executed on this authoring machine — requires Docker and Kong 3.9; all equivalent versioning, canary, bulkhead, circuit breaker, and fallback behaviors were executed live in the Node.js scripts above)</em>:</p>

<pre><code class="language-yaml"># kong.yml — Kong OSS kong:3.9 DB-less (_format_version: "3.0") combining Chapter 6 OSS plugins
# Note: Kong Enterprise plugins (canary, proxy-cache-advanced) are NOT used here; everything below uses kong:3.9 OSS.
_format_version: "3.0"
_transform: true

# 6.1 + 6.2: Registered consumers so key-auth ("x-api-key") authenticates v1, v2, and sticky canary consumers
consumers:
  - username: student-app-mobile-v1
    keyauth_credentials:
      - key: key-mobile-01
  - username: student-app-web
    keyauth_credentials:
      - key: key-student-01

upstreams:
  # 6.2 + 6.3: OSS weighted canary (95:5) + sticky consistent-hashing on verified consumer + passive &amp; active health checks
  # Safe default: hash_on: consumer uses the identity Kong verified via key-auth/jwt (clients cannot forge X-User-Id!).
  # Only use hash_on: header (X-User-Id) if a reverse proxy IN FRONT OF Kong strips client X-User-Id and overwrites it from a verified session.
  # Note: Kong's Ketama consistent-hashing keeps users sticky at a fixed weight and minimizes churn when weights change
  # (a small fraction of v2 users may still shift back to v1 when ramping 5 -&gt; 25), unlike strict 0%-downgrade monotonic
  # threshold bucketing (sha256 % 100 &lt; canaryPct) shown in the Node.js lab.
  - name: booking-canary-upstream
    algorithm: consistent-hashing
    hash_on: consumer
    hash_fallback: ip
    slots: 10000
    targets:
      - target: booking-blue:8081
        weight: 95
      - target: booking-green:8082
        weight: 5 # Instant rollback: set weight: 0 and reload POST /config (DB-less)
    healthchecks:
      passive:
        unhealthy:
          http_statuses: [500, 502, 503, 504] # NEVER include 400 or 404 (blocks Circuit-Breaker Poisoning!)
          http_failures: 3
          timeouts: 3
          tcp_failures: 3
      active:
        http_path: /healthz                   # REQUIRED so passive-ejected targets can recover automatically!
        healthy:
          interval: 5
          successes: 2
        unhealthy:
          interval: 5
          http_failures: 3

  # 6.3: Optional AI recommendation upstream with Kong OSS circuit-breaker style passive + active health checks
  - name: ai-rec-upstream
    targets:
      - target: ai-rec-1:3005
        weight: 100
      - target: ai-rec-2:3005
        weight: 100
    healthchecks:
      passive:
        unhealthy:
          http_statuses: [500, 502, 503, 504] # Strictly 5xx/timeouts — NEVER 400 or 404!
          http_failures: 3
          timeouts: 3
          tcp_failures: 3
      active:
        http_path: /healthz                   # REQUIRED so passive-ejected AI instances auto-recover!
        healthy:
          interval: 5
          successes: 2
        unhealthy:
          interval: 5
          http_failures: 3

services:
  # 6.1: Catalog v1 (deprecated — uniform key-auth + RFC 9745 Deprecation/Sunset/Link headers)
  - name: catalog-v1-service
    url: http://catalog-v1-node:3001/books
    routes:
      - name: catalog-v1-path
        paths: ["/v1/books"]
        strip_path: true
      - name: catalog-v1-header
        paths: ["/books"]
        headers:
          X-API-Version: ["1"]
        strip_path: true
    plugins:
      - name: key-auth # Uniform auth on v1 closes Zombie API downgrade (OWASP API9:2023)
        config:
          key_names: ["x-api-key"] # Explicit header name (Kong defaults to "apikey"!)
      - name: response-transformer
        config:
          add:
            headers:
              # RFC 9745 Structured Field Date (@&lt;unix-timestamp&gt; = 2026-10-01T00:00:00Z); legacy "true" is older draft syntax
              - "Deprecation:@1790812800"
              - "Sunset:Thu, 31 Dec 2026 23:59:59 GMT"
              - "Link:&lt;/v2/books&gt;; rel=successor-version"
              - "Vary:X-API-Version"
      # On Sunset day, attach request-termination on catalog-v1-service to return 410 Gone cleanly:
      # - name: request-termination
      #   config:
      #     status_code: 410
      #     content_type: application/json
      #     body: '{"error":"API_V1_SUNSET","migrateTo":"/v2/books"}'

  # 6.1: Catalog v2 (path + header + host versioning, with Vary-aware proxy-cache)
  - name: catalog-v2-service
    url: http://catalog-v2-spring:8080/books
    routes:
      - name: catalog-v2-path
        paths: ["/v2/books"]
        strip_path: true
      - name: catalog-v2-header
        paths: ["/books"]
        headers:
          X-API-Version: ["2"]
        strip_path: true
      - name: catalog-v2-host
        hosts: ["v2.lib.local"]
        paths: ["/books"]
        strip_path: true
    plugins:
      - name: key-auth
        config:
          key_names: ["x-api-key"]
      - name: proxy-cache
        config:
          strategy: memory
          # Exact full-string match: include charset=utf-8 or Spring Boot / Express responses get X-Cache-Status: Bypass!
          content_type: ["application/json", "application/json; charset=utf-8"]
          cache_ttl: 30
          vary_headers: ["X-API-Version", "Host"] # Prevents v1/v2 cross-version Cache Poisoning!
      - name: response-transformer
        config:
          add:
            headers: ["Vary:X-API-Version"]

  # 6.2 + 6.3: Core booking READ service (weighted canary + authenticated consumer hashing + idempotent GET retries: 1)
  # IMPORTANT: Do NOT try to strip X-Canary here with request-transformer! Kong matches higher-priority header routes
  # (booking-qa-header-route) BEFORE running access-phase plugins. Strip untrusted X-Canary at the reverse proxy/CDN
  # IN FRONT OF Kong (Nginx/Cloudflare), or isolate QA preview onto an internal-only listener/host.
  - name: booking-read-service
    host: booking-canary-upstream
    path: /bookings
    connect_timeout: 1000
    read_timeout: 2000
    write_timeout: 2000
    retries: 1
    routes:
      - name: booking-read-route
        paths: ["/v2/bookings"]
        methods: ["GET"]
        strip_path: true
    plugins:
      - name: key-auth # Supplies verified Kong Consumer for hash_on: consumer above
        config:
          key_names: ["x-api-key"]

  # 6.2: Internal QA preview route (higher priority via headers + restricted by IP/VPN -&gt; returns 403 to unauthorized IPs)
  - name: booking-qa-green-service
    url: http://booking-green:8082/bookings
    routes:
      - name: booking-qa-header-route
        paths: ["/v2/bookings"]
        methods: ["GET"]
        headers:
          X-Canary: ["true"]
        strip_path: true
    plugins:
      - name: ip-restriction
        config:
          allow:
            - 10.0.0.0/8       # Internal QA VPN
            - 127.0.0.1        # Loopback
            - 172.16.0.0/12    # Local Docker Compose bridge NAT (host curl arrives as 172.17-31.x.x); remove in prod!

  # 6.3: Core booking WRITE service (STRICT retries: 0 as defense in depth against pre-send retries or non_idempotent!)
  - name: booking-write-service
    url: http://booking-blue:8081/bookings
    connect_timeout: 1000
    read_timeout: 3000
    write_timeout: 3000
    retries: 0 # Defense in depth (always pair with backend-enforced Idempotency-Key!)
    routes:
      - name: booking-write-route
        paths: ["/v2/bookings"]
        methods: ["POST"]
        strip_path: true
    plugins:
      - name: key-auth # Writes need the same auth as reads: never leave POST open
        config:
          key_names: ["x-api-key"]

  # 6.3: Optional AI recommendation service (routes via ai-rec-upstream passive+active health checks + tight timeout)
  - name: ai-rec-service
    host: ai-rec-upstream
    path: /v2/recommendations
    connect_timeout: 500
    read_timeout: 800
    write_timeout: 800
    retries: 0
    routes:
      - name: ai-rec-route
        paths: ["/v2/recommendations"]
        methods: ["GET"]
        strip_path: true
    # Emergency static-default fallback switch in Kong OSS if all AI targets fail simultaneously:
    # plugins:
    #   - name: request-termination
    #     config:
    #       status_code: 200
    #       content_type: application/json
    #       body: '{"source":"static-default","degraded":true,"picks":["Campus Core"]}'</code></pre>

<pre><code class="language-bash"># Verification commands once you run Kong OSS kong:3.9 DB-less locally via Docker:
# 1) Validate kong.yml syntax before reloading (GitOps safety gate)
deck file validate kong.yml

# 2) Atomic DB-less config reload via loopback Admin API (NEVER expose :8001 publicly!)
curl -i -X POST "http://127.0.0.1:8001/config" -F config=@kong.yml

# 3) Test v1 deprecation headers, v2 Vary cache safety, and authenticated sticky canary routing
KEY_MOBILE=key-mobile-01
curl -i "http://127.0.0.1:8000/v1/books" -H "x-api-key: $KEY_MOBILE"
curl -i "http://127.0.0.1:8000/books" -H "x-api-key: $KEY_MOBILE" -H "X-API-Version: 2"
curl -i "http://127.0.0.1:8000/v2/bookings" -H "x-api-key: $KEY_MOBILE"</code></pre>

<p><strong>What you will observe on your own machine with Kong 3.9:</strong> <code>deck file validate</code> passes with zero errors; <code>POST /config</code> swaps the declarative config atomically without dropping active connections; <code>/v1/books</code> returns <code>401</code> without <code>$KEY_MOBILE</code> and returns <code>200</code> with <code>Deprecation: @1790812800</code> (RFC 9745 format), <code>Sunset</code>, and <code>Link</code> when authenticated; <code>/books</code> with <code>X-API-Version: 2</code> caches separately from v1 (including <code>application/json; charset=utf-8</code> responses from Spring Boot/Express) and returns <code>Vary: X-API-Version</code>; <code>/v2/bookings</code> hashes on the authenticated Kong <code>consumer</code> (note: Kong's Ketama <code>consistent-hashing</code> keeps a consumer sticky at a fixed weight with low churn across weight ramps, whereas strict 0%-downgrade monotonicity during <code>5 &rarr; 25</code> ramps requires edge/BFF threshold bucketing); unauthorized external callers sending <code>X-Canary: true</code> directly to Kong are blocked with <code>403</code> by <code>ip-restriction</code> (to have them fall through to <code>blue-v1</code>, strip untrusted <code>X-Canary</code> at the reverse proxy/CDN in front of Kong; keep <code>172.16.0.0/12</code> only for local Docker bridge testing and remove it in production); <code>ai-rec-upstream</code> ejects <code>5xx</code>/timeout AI targets automatically and recovers them via <code>/healthz</code>; and changing <code>booking-green</code>'s <code>weight</code> from <code>5</code> to <code>0</code> + reloading <code>POST /config</code> rolls back canary traffic in under a second. (Because Kong 3.9.5 was not executed on this authoring machine, verify exact plugin parameter details such as <code>vary_headers</code> and <code>healthchecks</code> thresholds against the <a href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">official Kong Gateway docs</a> — and remember that Kong 3.9 OSS does NOT have a native dynamic <code>stale-if-error</code> circuit-breaker plugin, so dynamic per-user stale fallbacks belong in your BFF (Backend-for-Frontend — an aggregation layer tailored to each client type) or app layer while Kong handles passive+active upstream ejection and emergency <code>request-termination</code>.)</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Three classic Chapter 6 production mistakes even experienced teams make.</strong> (1) <strong>Assuming Kong OSS has Enterprise <code>canary</code> or an app-level <code>circuit-breaker</code> plugin:</strong> in <code>kong:3.9</code> OSS, canary uses target <code>weight</code> + <code>consistent-hashing</code>, and circuit breaking at the gateway is upstream <code>passive</code> + <code>active</code> health checks (if you enable <code>passive</code> WITHOUT <code>active.http_path: /healthz</code>, an ejected target stays <code>UNHEALTHY</code> forever!). (2) <strong>Breaking instant gateway rollback with destructive DB migrations:</strong> flipping <code>weight: 0</code> takes &lt; 1 second, but if v2 already ran <code>ALTER TABLE ... DROP COLUMN</code> on a column v1 still reads (like the schema-lag <code>500</code> outage on <code>cuongthai.com</code> on <code>03/07/2026</code>), rolling traffic back to v1 will crash v1 too — always follow <strong>Expand-and-Contract</strong>. (3) <strong>Forgetting East–West calls behind the gateway:</strong> gateway circuit breakers only protect North–South calls entering the door; internal calls between your booking service and database/payment service still need their own timeouts and Resilience4j/Node breakers.</p></div>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Stretch A — Scheduled Brownout ("Scream Test") Window:</strong> extend <code>02-reference-ch6-release-resilience.mjs</code> with a <code>cfg.v1BrownoutActive</code> toggle that rejects <code>/v1/books</code> with <code>503 Service Unavailable</code> + <code>Retry-After: 3600</code> + migration body for 10% of requests (or for 15 minutes before hard sunset), letting forgotten legacy consumers "scream" while you can still flip v1 back on in 1 second.</li>
  <li><strong>Stretch B — CI Release-Safety Policy Gate:</strong> extend <code>scripts/policy-check.mjs</code> from Milestone 5 to fail any Pull Request whose <code>kong.yml</code> (a) omits <code>key-auth</code>/<code>jwt</code> on any <code>v1</code> route when <code>v2</code> requires it, (b) uses <code>proxy-cache</code> on a header-versioned route without <code>vary_headers</code>, (c) sets <code>retries &gt; 0</code> on a <code>POST</code>/<code>PATCH</code> write service, (d) enables <code>healthchecks.passive</code> without <code>healthchecks.active</code>, or (e) includes <code>400</code> or <code>404</code> inside <code>unhealthy.http_statuses</code>.</li>
  <li><strong>Stretch C — Retry Budget &amp; Half-Open Probe Lock:</strong> add a 15% Retry Budget cap on idempotent <code>GET</code> retries AND a single-probe mutex in <code>HALF_OPEN</code> state inside <code>02-reference-ch6-release-resilience.mjs</code> so 50 simultaneous users arriving at the exact millisecond <code>openUntil</code> expires do not launch a 50-request "thundering herd" probe against a barely-recovered AI service.</li>
</ul>

<h3>🛠 Course Project Milestone 6 — Safe versioning, canary/blue-green &amp; resilience for your ongoing project</h3>
<p>Build directly on tag <code>milestone-5</code> from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-5-lab">Lab 5</a>. In Milestone 5 you gave your gateway full X-ray vision (logs, Prometheus RED metrics, traces, and alerts); in Milestone 6 you use those exact signals to evolve APIs without breaking clients, ship v2 safely via QA header + 5% canary / Blue-Green, and keep core routes alive when an optional dependency slows down or dies.</p>

<p class="note-ct"><strong>Guidance for LabFlow Gateway (your LabFlow AI project):</strong> this section lists requirements, architectural boundaries, and acceptance criteria ONLY — NOT a copy-paste solution. For LabFlow Gateway, run a parallel <code>/v1/rooms</code> (Node.js) and <code>/v2/rooms</code> (evolved schema) behind Kong OSS <code>kong:3.9</code> DB-less with identical JWT/API-key auth on BOTH versions (no Zombie v1), attach RFC 9745 <code>Deprecation</code>, <code>Sunset</code>, and <code>Link</code> headers to v1 using <code>response-transformer</code>, and prepare a commented/toggleable <code>request-termination</code> <code>410 Gone</code> sunset block; configure an OSS weighted canary upstream (<code>95:5</code> with <code>consistent-hashing</code> by authenticated <code>consumer</code> or edge-verified user ID) plus an IP/VPN-restricted QA preview route — stripping untrusted <code>X-Canary</code> headers at the reverse proxy/CDN in front of Kong (Nginx/Cloudflare) or isolating QA on an internal-only listener/VPN + <code>ip-restriction</code> (never relying on a Kong plugin on the public route, because Kong matches the header route first) — for LabFlow's Spring Boot booking service; pair <code>healthchecks.passive</code> (strictly <code>5xx</code>/timeouts — zero <code>400</code>/<code>404</code>) with <code>healthchecks.active</code> (<code>/healthz</code>) on upstreams (including the AI assistant upstream); split LabFlow's core booking reads (<code>GET</code>, tight timeout) from writes (<code>POST</code>, strict <code>retries: 0</code>, honest <code>503</code>/<code>504</code>); isolate LabFlow's slow AI assistant / IoT analytics route with tighter timeouts and a documented graceful-degradation fallback (<code>X-Degraded: true</code> in the BFF — Backend-for-Frontend aggregating data for each client type — or an emergency <code>request-termination</code> switch); and write a concrete Expand-and-Contract + rollback runbook in <code>docs/runbook-ch6-release-resilience.md</code>.</p>

<table>
  <thead>
    <tr><th>Project topic (chosen in Lesson 0.8)</th><th>What you build in Milestone 6</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Default — LabFlow Gateway</strong></td><td><code>/v1</code> + <code>/v2</code> rooms with uniform auth &amp; deprecation/<code>410</code> sunset plan; <code>95:5</code> sticky canary + protected QA preview for Spring Boot booking; read/write split (<code>POST retries: 0</code>); passive+active health checks (no <code>404</code>) + degraded fallback for LabFlow AI assistant.</td></tr>
    <tr><td><strong>Variant 1 — Tiered Weather / FX API</strong></td><td>Header/path versioning (<code>X-API-Version</code> + <code>vary_headers</code> in <code>proxy-cache</code>) with <code>Deprecation</code>/<code>Sunset</code> for v1 partners; <code>95:5</code> canary for new FX pricing engine; stale-cache fallback with <code>X-Degraded: true</code> when an external FX provider stalls.</td></tr>
    <tr><td><strong>Variant 2 — Event Ticketing / Homestay</strong></td><td>Blue-Green cutover for seat-map service + QA preview header locked to staff IPs; strict <code>retries: 0</code> and honest <code>503 + Retry-After</code> on checkout/seat-lock <code>POST</code>; Bulkhead isolating slow review/recommendation service from ticket checkout.</td></tr>
    <tr><td><strong>Variant 3 — Learning Platform BFF (Web + Mobile)</strong></td><td>Separate mobile v1 deprecation headers (handling slow app-store update lag) + consumer usage tracking; sticky canary per student ID on BFF v2; BFF partial degradation (hiding AI course suggestions with <code>X-Degraded: true</code> while keeping video playback &amp; enrollment up).</td></tr>
    <tr><td><strong>Variant 4 — Mini E-Commerce Gateway</strong></td><td><code>/v1/products</code> sunset to <code>410 Gone</code> without dropping auth; <code>95:5</code> canary on new search/cart backend with per-version <code>5xx</code> rollback gate; Bulkhead + circuit breaker isolating slow recommendation engine from order-checkout writes (<code>retries: 0</code>).</td></tr>
    <tr><td><strong>Variant 5 — Self-chosen (team / personal project)</strong></td><td>Implement all three Chapter 6 pillars (versioning + deprecation/<code>410</code> + uniform auth; sticky canary or Blue-Green with protected QA header &amp; per-version rollback criteria; Bulkhead + passive/active health checks excluding <code>4xx</code> + read fallback vs. honest <code>POST retries: 0</code>) and document choices in <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>Suggested Milestone 6 repository layout (building on Milestone 5):</strong></p>
<pre><code class="language-text">my-api-gateway-project/
├── docker-compose.yml                      # Adds v2/green candidate container alongside v1/blue + optional slow-fault test mode
├── gateway/
│   ├── kong.yml                            # Adds v1/v2 routes + Deprecation headers, 95:5 sticky upstream, passive+active HC, POST retries:0
│   └── kong-sunset-v1.yml                  # Ready-to-apply Hard Sunset patch (request-termination 410 Gone)
├── docs/
│   ├── runbook-ch5-observability.md        # From Milestone 5
│   └── runbook-ch6-release-resilience.md   # Canary ramp gates (0% -&gt; 5% -&gt; 25% -&gt; 100%), &lt;1s rollback steps, Expand-and-Contract DB checklist
├── scripts/
│   ├── policy-check.mjs                    # Upgraded: blocks Zombie v1 auth drift, missing vary_headers, POST retries&gt;0, 4xx in passive HC
│   └── ch6-release-audit.sh                # Automated curl suite: 401 Zombie check, Vary, spoofed X-Canary blocked, rollback &amp; 504/503 checks
└── NOTES.md                                # Add your 2-sentence Chapter 6 summary</code></pre>

<div class="callout ok">
  <p><strong>🎯 Milestone 6 — Done when:</strong></p>
  <ul>
    <li>Git contains commit/tag <code>milestone-6</code> with updated <code>gateway/kong.yml</code> passing <code>deck file validate</code>, <code>gateway/kong-sunset-v1.yml</code>, <code>docs/runbook-ch6-release-resilience.md</code>, upgraded <code>scripts/policy-check.mjs</code>, and <code>scripts/ch6-release-audit.sh</code>.</li>
    <li>Running <code>scripts/ch6-release-audit.sh</code> proves v1 enforces the exact same auth as v2, emits <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code> (and <code>410 Gone</code> under sunset), never poisons v2 cache, blocks external <code>X-Canary: true</code> spoofing, routes sticky canary users consistently, and enforces <code>retries: 0</code> on core <code>POST</code> writes.</li>
    <li>Deliberately injecting <code>500</code>s into your green/v2 container lets you verify per-version error isolation and roll back to <code>weight: 0</code> in under 5 seconds without restarting Kong; deliberately slowing your optional service proves core read/write endpoints remain fast.</li>
    <li><code>NOTES.md</code> includes your two own sentences for Chapter 6: <em>what problems gateway versioning, canary/blue-green, and bulkhead/circuit-breaker fallback solve</em>, and <em>what breaks when a single setting (missing <code>Vary</code>, overall-only canary alert, <code>POST retries &gt; 0</code>, or <code>404</code> inside passive health checks) is misconfigured</em>.</li>
  </ul>
</div>

<h3>How companies run this in production</h3>
<ul>
  <li><strong>Every rollout is a Git PR with pre-written rollback thresholds:</strong> before promoting a release from 0% (QA header) &rarr; 5% &rarr; 25% &rarr; 100%, the team writes down exact automated stop criteria (for example, <code>v2 5xx &gt; 1%</code> or <code>v2 p95 &gt; 2&times; v1 p95</code> with a minimum sample floor) and tests the rollback command on staging first — never improvising at 3 AM.</li>
  <li><strong>Version retirement follows a calendar, not a surprise delete:</strong> teams monitor per-consumer traffic on deprecated versions from gateway logs, send targeted reminders to remaining owners, run scheduled brownouts ("scream tests") during business hours, flip to <code>410 Gone</code> via <code>request-termination</code>, and only delete old containers after zero traffic is confirmed.</li>
  <li><strong>Database migrations strictly obey Expand-and-Contract:</strong> adding nullable columns and dual-writing comes BEFORE deploying v2; dropping old columns happens ONLY in a later release AFTER v1 is 100% drained so an instant gateway rollback never hits a broken schema.</li>
  <li><strong>Tiered criticality maps every route to a resilience policy:</strong> Tier-0 writes (payments, bookings) get strict <code>retries: 0</code>, <code>Idempotency-Key</code> (a deduplication key preventing duplicate records when the same write is retried), dedicated bulkheads, and honest <code>503</code>/<code>504</code>; Tier-2 enrichment (AI recommendations, analytics) gets short timeouts, circuit breakers ignoring <code>4xx</code>, and pre-tested static/stale fallbacks flagged with <code>X-Degraded: true</code>.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "We retired API <code>/v1/books</code> by deleting its route in Kong, and now mobile users complain about generic errors. Also, an old v1 endpoint had no auth check. What went wrong and how should we retire an API properly?"</strong>
    <br /><em>Sample answer:</em> Deleting a route turns it into an ambiguous <code>404 Not Found</code> (clients and monitoring cannot tell whether it is a typo, a broken deploy, or an intentional retirement). Instead, follow a 5-stage sunset: run v1/v2 in parallel with identical authentication on BOTH versions (blocking OWASP API9:2023 Zombie API downgrade), add <code>Deprecation</code>, <code>Sunset</code>, and <code>Link</code> headers via <code>response-transformer</code> while tracking per-consumer v1 hits, warn remaining owners (and optionally run a scheduled brownout), switch v1 to <code>410 Gone</code> with migration instructions via <code>request-termination</code>, and only shut down the v1 container afterward.
    <br /><em>Follow-up "why":</em> "Why do header-versioned APIs using <code>X-API-Version</code> often suffer subtle bugs when gateway caching is enabled?"
    <br /><em>Common mistake:</em> Forgetting to add <code>X-API-Version</code> to BOTH the gateway's cache key (<code>vary_headers</code>) and the HTTP response <code>Vary</code> header, causing v1 responses to poison v2 clients.</li>
  <li><strong>[Fresher &rarr; 1–2 years] "We launched a 5% canary for <code>booking-v2</code>. Our Datadog/Prometheus alert for 'route 5xx &gt; 5%' never fired, yet 4 out of 5 canary users got HTTP 500 — and some users saw the screen flip back and forth between v1 and v2 on refresh. Explain both bugs."</strong>
    <br /><em>Sample answer:</em> Bug 1 (Dilution math): 80% failure inside a 5% canary slice produces only <code>0.05 &times; 0.80 = 4.0%</code> overall <code>5xx</code> across the route, staying under a 5% route-wide threshold. Canary gates MUST slice <code>5xx</code> and <code>p95</code> separately for <code>v2</code> vs. <code>v1</code> (with a minimum sample floor). Bug 2 (Non-sticky routing): round-robin or random per-request splitting sends the same user to v1 on one request and v2 on the next. Fix with deterministic sticky routing: use Kong's <code>consistent-hashing</code> on an authenticated <code>consumer</code> (or a user ID overwritten by a front proxy from a verified session) to keep users sticky at a fixed weight with low churn when weights change, or use edge/BFF threshold bucketing (<code>hash(userId) % 100 &lt; canaryPct</code>) when you need strict 0%-downgrade monotonicity during 5% &rarr; 25% ramps.
    <br /><em>Follow-up "why":</em> "If we also add an <code>X-Canary: true</code> header route for QA testing at 0% public traffic, what security hole opens up if we stop there?"
    <br /><em>Common mistake:</em> Trusting <code>X-Canary: true</code> from the public Internet, allowing attackers to access unreleased endpoints or poison canary metrics — or assuming a Kong plugin on the public route can strip it (Kong matches the higher-priority header route BEFORE running plugins on the public route!). Always strip untrusted <code>X-Canary</code> at the reverse proxy/CDN in front of Kong (Nginx/Cloudflare), or isolate the QA preview route behind an internal-only listener/VPN + <code>ip-restriction</code> (or verified token).</li>
  <li><strong>[1–2 years] "Our optional AI recommendation service slowed down from 15 ms to 900 ms, and 30 seconds later our completely separate core desk-booking endpoint went down with 503s. How does a slow optional service kill a healthy core service, and how do you stop it?"</strong>
    <br /><em>Sample answer:</em> Cascading failure via shared resource exhaustion. Slow ("grey failure") requests hold open gateway worker slots, sockets, and upstream connections much longer than fast failures, filling the entire shared pool until healthy core booking requests have zero slots left. Stop it with four layers: (1) <strong>Bulkhead isolation</strong> (separate concurrency/connection caps so AI can never consume core booking capacity), (2) <strong>tight timeouts</strong> on optional services, (3) a <strong>3-state Circuit Breaker</strong> (<code>Closed &rarr; Open &rarr; Half-Open</code>) — or Kong OSS passive+active health checks — to fail fast without waiting for stalled sockets, and (4) <strong>graceful degradation</strong> serving stale cache or static defaults marked <code>X-Degraded: true</code>.
    <br /><em>Follow-up "why":</em> "Why must <code>400</code> and <code>404</code> NEVER count as failures in your circuit breaker or Kong passive health check?"
    <br /><em>Common mistake:</em> Counting all non-2xx codes as upstream failures, which lets an attacker send a burst of bogus <code>404</code> IDs to trip the circuit breaker open and take down the service for everyone (Circuit-Breaker Poisoning).</li>
  <li><strong>[3+ years] "We rolled back a 5% canary at Kong in 1 second by setting <code>weight: 0</code>, yet v1 immediately started throwing 500s — AND earlier, a slow <code>POST /bookings</code> timed out at Kong and still created 3 duplicate bookings in PostgreSQL. Diagnose both failures and design the permanent guardrails."</strong>
    <br /><em>Sample answer:</em> Failure 1 (Incompatible schema migration): traffic rollback at the gateway only works if v1 and v2 are schema-compatible; v2 ran a destructive migration (like <code>DROP COLUMN</code> or renaming a column v1 queries). Enforce <strong>Expand-and-Contract</strong> (additive changes first, destructive cleanup only after v1 is retired) plus CI migration linters. Failure 2 (Non-idempotent retries after timeout): closing the proxy socket after <code>read_timeout</code> (returning <code>504</code>) does NOT roll back an in-flight PostgreSQL transaction. Note an important Kong/Nginx detail from Lesson 6.3: Kong's underlying Nginx <code>proxy_next_upstream</code> does <strong>NOT</strong> retry <code>POST</code> after the request has already been sent upstream by default — Kong only retries pre-send connection failures unless someone explicitly turns on <code>non_idempotent</code>. In production, duplicate bookings after <code>read_timeout</code> usually come from a client/mobile SDK, BFF (Backend-for-Frontend — an aggregation layer tailored to each client type), or custom retry loop replaying the <code>POST</code> on <code>504</code> (just like the Node.js starter lab), or from enabling <code>non_idempotent</code>. Permanently split read vs. write services in Kong with <code>retries: 0</code> on <code>POST</code>/<code>PATCH</code> as <strong>defense in depth</strong> (blocking pre-send retries and guarding against <code>non_idempotent</code>), return honest <code>503</code>/<code>504</code> (never fake <code>200</code>), and require a backend-enforced <code>Idempotency-Key</code> (a deduplication key preventing duplicate records when the same write is retried) on critical mutations.
    <br /><em>Follow-up "why":</em> "In Kong 3.9 OSS, if you configure passive health checks to eject failing targets, what happens when the target recovers if you forgot active health checks?"
    <br /><em>Common mistake:</em> Thinking passive health checks auto-probe dead targets; once a target is marked <code>UNHEALTHY</code>, Kong stops sending user traffic to it, so without an active <code>/healthz</code> probe (or manual reset) it stays ejected indefinitely.</li>
</ol>

<p><strong>Next step:</strong> test your Chapter 6 reflexes with 8 realistic scenario questions in the <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-5-quiz">Chapter 6 Quiz (6.5)</a>, then move to comparing gateway engines in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Chapter 7 (Lesson 7.1 — Kong vs. plain Nginx)</a> (and we will examine gateway single points of failure and attacks in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1</a> and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a>).</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run the unmodified starter script: <code>node chay/api-gateway-6-4-lab/01-starter-ch6-release-resilience.mjs</code>. Confirm exit code <code>1</code>, <code>LAB 6 STARTER SCORE: 1/10</code>, and inspect all 9 failures across <code>R2</code>–<code>R10</code> (<code>headerV2=v1 vary=false</code>, <code>zombieStatus=200 sunsetStatus=404</code>, <code>userFlickers=1 monotonic=2/10</code>, <code>spoofServed=green-v2</code>, <code>rolledBack=false</code>, <code>coreBookingOk=0/4</code>, <code>after3Fails=CLOSED</code>, <code>writeDown=200</code>, and <code>writeExecs=3 breakerAfter5x404=OPEN</code>).</li>
<li>Copy <code>01-starter-ch6-release-resilience.mjs</code> to your working file and patch the 9 bugs pillar by pillar: (a) 3-strategy version resolver + composite cache key + <code>Vary: X-API-Version</code> + uniform API-key auth + <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code> + <code>410 Gone</code> (<code>R2–R3</code>), (b) SHA-256 monotonic sticky canary + QA token gate + per-version <code>v2</code> auto-rollback (<code>R4–R6</code>), and (c) separate Bulkhead pools + 3-state <code>5xx</code>-only Circuit Breaker + stale/static AI fallbacks vs. honest <code>503</code>/<code>504</code> and <code>retries: 0</code> on <code>POST</code> writes (<code>R7–R10</code>). Re-run after each pillar.</li>
<li>Run <code>node chay/api-gateway-6-4-lab/02-reference-ch6-release-resilience.mjs</code> to confirm <code>10/10</code> (exit code <code>0</code>), then run <code>node chay/api-gateway-6-4-lab/03-live-curl-audit.mjs</code> to verify real <code>curl</code> wire responses across all three pillars (<code>401</code> Zombie block, <code>Deprecation</code>/<code>Sunset</code>/<code>410 Gone</code>, <code>Vary</code> cache safety, spoofed <code>X-Canary</code> blocked, auto-rollback to <code>blue-v1</code>, <code>stale-cache</code> vs. <code>static-default</code> with <code>x-degraded=true</code>, <code>503</code>/<code>504</code> with <code>backendWriteExecs=1</code>, and <code>CLOSED</code> breaker after 5&times; <code>404</code>).</li>
<li>Complete Milestone 6 in your ongoing course project repo, run <code>deck file validate</code> and <code>scripts/ch6-release-audit.sh</code>, update <code>NOTES.md</code>, and tag <code>milestone-6</code>.</li>
</ol>
<p><strong>Done when:</strong> your patched starter prints <code>10/10</code> with zero <code>[FAIL]</code> lines and exit code <code>0</code>; <code>03-live-curl-audit.mjs</code> confirms all 3 pillars on the wire (including <code>401</code> on Zombie v1, <code>410 Gone</code> at sunset, <code>Vary: X-API-Version</code>, spoofed canary blocked, auto-rollback to <code>blue-v1</code>, <code>x-degraded=true</code> stale/static fallbacks, <code>504</code> with <code>backendWriteExecs=1</code>, and <code>breakerState=CLOSED</code> after 5&times; <code>404</code>); and your project repo has tag <code>milestone-6</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Versioned cache key &amp; Vary</span><span class="v">Including the resolved API version in the gateway cache key (<code>vary_headers</code>) and sending <code>Vary: X-API-Version</code> so v1 payloads never poison v2 callers.</span></div>
  <div class="kv"><span class="k">Zombie API &amp; Hard Sunset (410 Gone)</span><span class="v">An unmaintained old version left with weaker auth/limits (OWASP API9:2023); proper retirement enforces uniform auth, sends <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code>, and terminates cleanly with <code>410 Gone</code>.</span></div>
  <div class="kv"><span class="k">Sticky canary: threshold bucketing vs. Ketama</span><span class="v">Threshold bucketing (<code>sha256 % 100 &lt; canaryPct</code>, used in the Node.js lab / BFF) guarantees strict 0%-downgrade monotonicity from 5% to 25%; Kong OSS's Ketama <code>consistent-hashing</code> (on verified <code>consumer</code> or proxy-overwritten header) keeps users sticky at a fixed weight with low churn, though a small slice may shift when weights change.</span></div>
  <div class="kv"><span class="k">Per-version Canary Gate</span><span class="v">Comparing <code>v2</code> <code>5xx</code> and <code>p95</code> independently against <code>v1</code> (with a minimum sample floor) so a 5% canary failing 80% is never hidden inside ~4% global route errors.</span></div>
  <div class="kv"><span class="k">Expand-and-Contract migration</span><span class="v">A backward-compatible DB schema pattern (add new columns first, drop old columns only after v1 is retired) that keeps instant gateway rollbacks working.</span></div>
  <div class="kv"><span class="k">Bulkhead isolation</span><span class="v">Giving each upstream service its own bounded concurrency/connection pool so a slow optional service ("grey failure") can never starve core business endpoints.</span></div>
  <div class="kv"><span class="k">3-state Circuit Breaker &amp; Anti-Poisoning</span><span class="v"><code>CLOSED &rarr; OPEN &rarr; HALF_OPEN &rarr; CLOSED</code> state machine that counts only upstream <code>5xx</code>/timeouts — excluding <code>400</code>/<code>404</code> so attackers cannot trip it.</span></div>
  <div class="kv"><span class="k">Truthful Graceful Degradation</span><span class="v">Serving labeled <code>X-Degraded: true</code> stale-cache or static defaults for optional reads while failing fast with honest <code>503</code>/<code>504</code> and <code>retries: 0</code> on core writes.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Support path, header, and host versioning cleanly at the gateway, enforce identical authentication on v1 and v2 to close Zombie API downgrades, include the version in cache keys + <code>Vary</code>, and retire v1 cleanly with <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code> and <code>410 Gone</code>.</li>
  <li>Run canary releases on Kong 3.9 OSS with weighted targets + sticky <code>consistent-hashing</code> on authenticated <code>consumer</code> (or an edge-verified user ID — noting that Kong's Ketama ring keeps users sticky with low churn, whereas strict 0%-downgrade monotonic ramps require edge/BFF threshold bucketing), strip untrusted <code>X-Canary</code> headers at the reverse proxy/CDN in front of Kong or isolate QA behind an internal listener/VPN + <code>ip-restriction</code>, and slice rollback metrics strictly by version so 5% traffic dilution never hides a broken v2.</li>
  <li>Keep instant Blue-Green and canary rollbacks actually reversible by following Expand-and-Contract database migrations so old v1 containers never crash against new schemas.</li>
  <li>Protect core routes from slow optional upstreams with Bulkhead concurrency pools, tight timeouts, a <code>5xx</code>-only 3-state Circuit Breaker (or Kong OSS passive + active <code>/healthz</code> health checks), and labeled stale/static read fallbacks.</li>
  <li>Never fabricate <code>200 OK</code> or auto-retry non-idempotent <code>POST</code> writes (<code>retries: 0</code> &rarr; honest <code>503 + Retry-After</code> or <code>504</code>), verify every Chapter 6 invariant with automated <code>curl</code> checks, and lock your progress into tag <code>milestone-6</code>.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Documentation (Official)</span><span class="lc-sub">Reference for OSS routing, weighted upstreams, consistent-hashing, passive/active health checks, proxy-cache, response-transformer, and request-termination.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less &amp; Declarative Config</span><span class="lc-sub">How _format_version: "3.0" declarative files and atomic POST /config reloads power instant canary rollbacks and Blue-Green cutovers.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Kong decK — Declarative Configuration CLI</span><span class="lc-sub">Validate, diff, and sync declarative gateway configs in GitOps pipelines before pushing canary or versioning updates.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Covers API4:2023 (Unrestricted Resource Consumption / breaker poisoning), API8:2023 (Misconfiguration / exposed canary headers), and API9:2023 (Zombie APIs).</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — October 4, 2021 Outage Postmortem</span><span class="lc-sub">Official write-up highlighting why edge config rollouts require staged blast-radius controls, working audit checks, and safe rollback paths.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Standards</span><span class="lc-sub">Authoritative reference on HTTP status codes (401, 410 Gone, 503, 504) and headers (Vary, Link, Retry-After) used in versioning and resilience.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.4 · Lab 6 &amp; Mốc dự án 6</span>
<h2>Nâng cấp API không vỡ client, phát hành an toàn và sống sót khi service chậm — tự tay vá 9 lỗi thật của Chương 6</h2>
<p class="lead">Tách API sang bản v2 (versioning — đánh phiên bản API), chia 5% lưu lượng thử nghiệm (canary — phát hành nhóm nhỏ) và bảo vệ cổng trước service phía sau chạy chậm nghe rất gọn gàng trên bảng trắng — cho tới khi bộ đệm (cache) dùng chung trả nhầm dữ liệu v1 cho ứng dụng v2 vì quên header <code>Vary</code>, tuyến v1 cũ bị bỏ quên xác thực (Zombie API — API xác sống) mở cửa cho kẻ xấu vượt qua API key, chia canary ngẫu nhiên làm cùng một sinh viên nhấp nháy màn hình cũ–mới, header <code>X-Canary: true</code> không được khoá làm lộ bản chưa công bố ra Internet, công thức đo tổng <code>5xx</code> cả tuyến che khuất hoàn toàn một nhánh canary đang hỏng tới 80%, một service AI chậm bóp nghẹt 100% lượt đặt bàn lõi, lệnh ghi <code>POST</code> bị tự động thử lại (retry) tạo trùng 3 đơn đặt bàn, hay 5 phát <code>404</code> gạt sập cầu dao ngắt mạch (circuit breaker) thành đòn tự đánh sập dịch vụ. Trong bài lab tổng hợp Chương 6 này, bạn sẽ tự chẩn đoán và vá sạch cả 9 lỗi trên gateway Node.js chạy thật, kiểm định tận mắt bằng lệnh <code>curl</code> thật, ánh xạ trọn vẹn sang Kong OSS <code>kong:3.9</code> DB-less và hoàn thành Mốc dự án 6.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá nền: thay đổi phá vỡ và không phá vỡ, chiến lược đánh phiên bản theo URL/header/ngày, khai tử có báo trước, ứng dụng di động cập nhật chậm và retry/backoff phía client (<a href="/courses/api-design/learn?lessonSlug=api-4-1-thay-doi">API Design 4.1</a>, <a href="/courses/api-design/learn?lessonSlug=api-4-2-chien-luoc">4.2</a>, <a href="/courses/api-design/learn?lessonSlug=api-4-3-deprecation">4.3</a>, <a href="/courses/api-design/learn?lessonSlug=api-4-4-app-di-dong">4.4</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">5.2</a>), chỉ thị <code>server_name</code>, header <code>Host</code> không đáng tin và timeout của Nginx (<a href="/courses/nginx/learn?lessonSlug=nginx-1-2-server-name">Nginx 1.2</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-1-4-host-la-dau-vao">1.4</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">3.4</a>), bước tráo ngây thơ và xanh-lam (blue-green) trên VPS (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-1-trao-ngay-tho-ton-bao-nhieu">Deploy VPS 3.1</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-3-xanh-lam">3.3</a>), cờ tính năng (feature flag) và quay lui (rollback) ở tầng ứng dụng/CI (<a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">Gỡ lỗi 10.3</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-6-deploy-hong-quay-lui">Node.js 17.6</a>), và ngân sách lỗi SLO (<a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a>).</p></div>
<p><em>Định hướng học tiếp:</em> bạn sẽ học kỹ hơn về lỗi một phần trong hệ phân tán, khoá đẳng lũy (idempotency key), tiêm lỗi chaos, chiến lược phát hành trên Kubernetes và bỏ bớt tải ở <a href="/courses/distributed-systems">Distributed Systems</a> (<a href="/courses/distributed-systems/learn?lessonSlug=dist-1-2-mang-khong-tin-cay">1.2</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-1-3-partial-failure">1.3</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-9-2-idempotency-key">9.2</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-10-3-chaos">10.3</a>), <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">Kubernetes 2.3</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">Vận hành hệ thống lớn 4.3</a> / <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-3-mau-ben">11.3</a> và <a href="/courses/ddos-protection/learn?lessonSlug=ddos-10-4-uu-tien">DDoS Protection 10.4</a>.</p>

<p><strong>Tổng hợp trọn ba bài dạy Chương 6 của khoá này:</strong> bài lab nối liền toàn bộ cơ chế phát hành an toàn và chịu lỗi vào một cổng chạy thật — định tuyến phiên bản theo đường dẫn (path), header và tên miền (host) kèm khoá cache có phiên bản + <code>Vary: X-API-Version</code>, siết xác thực API key đồng nhất đóng lỗ hổng Zombie API v1, gắn header <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code>, đếm lượt gọi v1 theo từng consumer và khai tử sạch bằng <code>410 Gone</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">Bài 6.1</a>); chia 5% lưu lượng canary bám người dùng đơn điệu bằng băm SHA-256 (tăng <code>5% &rarr; 25%</code> không rớt nhóm cũ), khoá tuyến xem trước QA bằng <code>X-QA-Token</code> chống giả mạo <code>X-Canary: true</code> từ Internet, chuyển mạch Blue-Green (xanh-lam) không làm đứt request đang chạy dở, và cửa kiểm lỗi tách riêng <code>v2</code> tự động quay lui ngay cả khi tổng <code>5xx</code> cả tuyến vẫn dưới 5% (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>); cùng vách ngăn đồng thời (Bulkhead) không để service AI chậm kéo chết tuyến đặt bàn lõi, cầu dao ngắt mạch 3 trạng thái (<code>CLOSED &rarr; OPEN &rarr; HALF_OPEN &rarr; CLOSED</code>), xuống cấp nhẹ nhàng trung thực (<code>stale-cache</code> / <code>static-default</code> gắn <code>X-Degraded: true</code> cho tuyến đọc phụ so với <code>503 + Retry-After</code> trung thực cho lệnh ghi lõi), chốt <code>retries: 0</code> trả <code>504</code> cho lệnh <code>POST</code> chậm và bỏ qua mã lỗi <code>4xx</code> để kẻ xấu không thể đầu độc cầu dao (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Bài 6.3</a>).</p>

<h3>Bối cảnh &amp; nhiệm vụ thực tế (ticket thực tập GW-604)</h3>
<p>Hãy đặt mình vào tuần thứ bảy thực tập ở đội nền tảng backend. Thư viện đại học đang nâng cấp hệ thống tra cứu sách và đặt bàn học sang phiên bản mới thông qua <strong>LibraryFlow — Cổng Thư viện Thông minh &amp; Đặt bàn học Nội khu (Campus Smart Library &amp; Room-Desk Gateway)</strong>, một API Gateway (<code>:21440</code>) đứng trước năm service chạy cục bộ: <strong><code>catalog-v1-node</code></strong> (<code>:21441</code>, service Node.js đời cũ trả cấu trúc <code>books[].book_title</code>), <strong><code>catalog-v2-spring</code></strong> (<code>:21442</code>, service Spring Boot đời mới trả cấu trúc <code>items[].title</code>), <strong><code>booking-blue</code></strong> (<code>:21443</code>, bản đặt bàn học v1 đang ổn định), <strong><code>booking-green</code></strong> (<code>:21444</code>, bản ứng viên v2 cho canary/blue-green) và <strong><code>ai-rec</code></strong> (<code>:21445</code>, microservice phụ gợi ý sách bằng AI).</p>
<p>Hãy liên tưởng gateway như quầy lễ tân ở sảnh chính của một toà nhà thư viện đại học nhiều tầng đang cải tạo. Khách hỏi danh mục sách cũ ở Tầng 3 (<code>v1</code>) hay danh mục mới ở Tầng 8 (<code>v2</code>) đều qua cùng quầy lễ tân — ai cũng phải trình thẻ thư viện (tuyệt đối không để cửa Tầng 3 mở toang thành lối sau không kiểm thẻ), lễ tân không bao giờ phát nhầm tờ rơi Tầng 3 cho người hỏi Tầng 8, và tới ngày đóng hẳn Tầng 3 thì treo biển thông báo rõ ràng chỉ đường lên Tầng 8 (<code>410 Gone</code>) thay vì trả lời cụt lủn "không tìm thấy" (<code>404</code>). Khi cho đội đặt bàn ca mới (<code>green-v2</code>) tập làm quen, quản lý chỉ điều 5% sinh viên sang quầy mới — luôn điều CÙNG một sinh viên về đúng một quầy để vé đặt bàn không nhấp nháy cũ–mới, đặt thẻ nhân viên nội bộ cho làn thử nghiệm QA để người lạ ngoài phố không lẻn vào, và đếm riêng số lỗi của quầy <code>green-v2</code> để có vấn đề là kéo lưu lượng về lại <code>blue-v1</code> trong chưa đầy một giây. Ở góc sảnh, ki-ốt gợi ý sách AI có hàng rào xếp hàng riêng (Bulkhead — vách ngăn) gắn cầu dao điện: hễ ki-ốt AI xử lý chậm hay sập nguồn, sinh viên đứng đặt bàn học lõi không bị chậm thêm một mili-giây nào, còn ki-ốt AI lịch sự phát danh sách gợi ý đã lưu tạm hoặc danh mục sách nền tảng — nhưng quầy đặt bàn lõi thì TUYỆT ĐỐI không bao giờ nói dối "Đã đặt xong!" khi máy chủ CSDL đang hỏng.</p>
<p>Hiện bản gateway nháp rớt tới 9/10 tiêu chí phát hành và chịu lỗi (chỉ đạt <code>1/10</code>): nó phớt lờ header <code>X-API-Version</code> cùng <code>Host</code> và lưu cache <code>/books</code> chỉ theo đường dẫn (gây nhiễm độc cache — trả JSON v1 cho khách gọi v2); nó quên kiểm API key trên <code>/v1/books</code> (mở lỗ hổng Zombie API), bỏ quên header <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code> cùng bộ đếm consumer v1, và trả <code>404</code> thay vì <code>410 Gone</code> khi khai tử; nhánh canary 5% lại chia vòng tròn theo từng request nên cùng một sinh viên nhấp nháy giữa <code>blue-v1</code> với <code>green-v2</code> và mất bám nhóm khi nâng lên 25%; nó tin mù quáng header <code>X-Canary: true</code> từ người lạ; cửa kiểm quay lui lại tính tổng <code>5xx</code> cả tuyến (khiến bản v2 lỗi 80% trên 5% lưu lượng chỉ hiện thành ~4% tổng tuyến và không bao giờ tự quay lui); nó dồn cả AI chậm lẫn đặt bàn lõi vào chung một bể 4 khe (khiến <code>0/4</code> lượt đặt bàn lõi sống sót lúc AI bị chậm); cầu dao không hề mở khi AI trả <code>503</code> và không có phương án dự phòng (fallback), trong khi lại bịa mã <code>200 OK</code> giả khi lệnh ghi <code>POST /v2/bookings</code> bị lỗi; cuối cùng, nó tự động thử lại 3 lượt một lệnh <code>POST</code> quá giờ (tạo trùng 3 đơn đặt bàn và trả <code>502</code>) trong khi 5 phát <code>404</code> vô hại lại gạt mở cầu dao AI. Mentor giao cho bạn ticket <strong>GW-604</strong>: <em>"Vá đủ cả 9 lỗi Chương 6 để bộ chấm tự động đạt 10/10, kiểm chứng từng cơ chế bằng lệnh <code>curl</code> thật, ánh xạ cấu hình sang Kong OSS <code>kong:3.9</code> DB-less và bàn giao Mốc dự án 6."</em></p>

<div class="note-ct"><strong>Các sự cố production thật đứng sau 9 bài kiểm này:</strong> ngay trên <code>cuongthai.com</code> (Cloudflare &rarr; Nginx &rarr; Docker Compose trên một VPS 6 GB RAM), nhiều sự cố thật trùng khớp trực tiếp với Chương 6: ngày <code>02/07/2026</code> bản build cũ dựng dở không gắn route <code>/api/v1/gifs</code> trả về <code>404</code> mơ hồ (dẫn tới việc thêm cửa kiểm smoke-test sau deploy — và giải thích vì sao tuyến khai tử có chủ đích phải trả rõ <code>410 Gone</code>); ngày <code>03/07/2026</code> hai quy trình deploy khi push đua nhau làm feed trả lỗi <code>500</code> vì schema CSDL đi sau ảnh mới (lý do sống còn khiến quay lui tại gateway chỉ chạy được nếu migration tuân thủ Expand-and-Contract); ngày <code>18/08/2026</code> dựng nhầm Dockerfile Alpine/musl cho engine Prisma glibc khiến build xanh nhưng chạy thật làm API chết <code>502</code> khoảng bảy phút (lỗi "build xanh, chạy hỏng" mà tuyến xem trước QA 0% + canary 5% chặn đứng trước khi ảnh hưởng 100% người dùng); ngày <code>19–20/08/2026</code> nhiều phiên phát hành app desktop chạy chồng gây 11 lần tăng phiên bản trong 4,5 giờ; Cloudflare cắt request quá ~100–125 giây bằng mã <code>524</code>; và cổng AI của web dùng chuỗi dự phòng 3 cổng (cổng 1 &rarr; cổng 2 &rarr; cổng 3) kèm cầu dao nghỉ 10 phút khi gặp <code>401/403</code>, cứ 30 giây dò một lần tới khi sống lại. Ở quy mô toàn cầu, <strong>sự cố Meta/Facebook ngày 04/10/2021</strong> (theo bài kỹ thuật chính thức của Meta Engineering — một lệnh bảo trì định kỳ cắt kết nối mạng xương sống, công cụ kiểm duyệt có lỗi nên không chặn được và DNS tự rút quảng bá BGP) nhắc lại bài học xương máu: mọi thay đổi cấu hình ở cổng đều phải giới hạn bán kính ảnh hưởng, có kiểm tra tự động đáng tin và đường quay lui tức thì đã diễn tập sẵn.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Versioning &amp; Vòng đời (<code>6.1</code>)</span><span class="lz-v">Giải quyết đồng thời path <code>/v1</code>/<code>/v2</code>, header <code>X-API-Version</code> và <code>Host: v2.lib.local</code>; áp API key đồng nhất cho mọi phiên bản (chặn Zombie v1), tách khoá cache + trả <code>Vary: X-API-Version</code>, gắn <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code> + đếm consumer v1 và trả <code>410 Gone</code> khi khai tử.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Điều phối phát hành &amp; Quay lui (<code>6.2</code>)</span><span class="lz-v">Khoá header QA (<code>X-Canary: true</code> + <code>X-QA-Token</code>), cắt Blue-Green không rớt request đang chạy dở, chia canary bám người dùng đơn điệu bằng SHA-256 (<code>5% &rarr; 25%</code>), và cửa kiểm tách riêng <code>v2</code> tự quay lui về <code>0%</code> tức thì khi <code>v2</code> lỗi 5xx vượt 5%.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Bulkhead, Cầu dao &amp; Fallback (<code>6.3</code>)</span><span class="lz-v">Tách bể khe đồng thời riêng (<code>booking: 4</code> so với <code>aiRec: 2</code>), cầu dao 3 trạng thái (<code>CLOSED &rarr; OPEN &rarr; HALF_OPEN &rarr; CLOSED</code>) chỉ đếm <code>5xx</code>/timeout (bỏ qua <code>4xx</code>), dự phòng <code>stale-cache</code>/<code>static-default</code> gắn <code>X-Degraded: true</code> cho đọc phụ, trả trung thực <code>503 + Retry-After</code> khi lệnh ghi hỏng và <code>retries: 0</code> + <code>504</code> cho <code>POST</code> chậm.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Năm service hạ nguồn (<code>:21441–:21445</code>)</span><span class="lz-v"><code>catalog-v1-node</code> (<code>:21441</code>), <code>catalog-v2-spring</code> (<code>:21442</code>), <code>booking-blue</code> (<code>:21443</code>), <code>booking-green</code> (<code>:21444</code>) và <code>ai-rec</code> (<code>:21445</code>) có công tắc tiêm lỗi, làm chậm và đếm số lượt ghi thật để kiểm chứng chính xác.</span></div>
</div>

<h3>📋 Yêu cầu bài lab (10 tiêu chí phủ trọn 3 bài Chương 6)</h3>
<ol>
  <li><strong>Đoán trước khi chạy (mốc nền <code>R1</code>):</strong> đọc <code>chay/api-gateway-6-4-lab/01-starter-ch6-release-resilience.mjs</code>, dự đoán tiêu chí nào đậu hay rớt rồi chạy để xác nhận mốc nền <code>1/10</code> (chỉ <code>GET /health</code> đạt).</li>
  <li><strong>Ba chiến lược versioning &amp; an toàn cache (<code>R2</code> — Bài 6.1):</strong> định tuyến đúng <code>/v1/books</code> &amp; <code>/v2/books</code> (path), <code>/books</code> + <code>X-API-Version: 2</code> (header), và <code>/books</code> + <code>Host: v2.lib.local</code> (host); đưa phiên bản vào khoá cache và trả header <code>Vary: X-API-Version</code> khi định tuyến theo header để cache v1 nóng không bao giờ đầu độc khách gọi v2.</li>
  <li><strong>Xác thực chống Zombie API, cảnh báo khai tử &amp; <code>410 Gone</code> (<code>R3</code> — Bài 6.1):</strong> kiểm <code>x-api-key</code> đồng nhất trên cả v1 và v2 (gọi <code>/v1/books</code> thiếu khoá phải trả <code>401</code>); gắn <code>Deprecation: @1790812800</code> (định dạng chuẩn RFC 9745 Structured Field Date <code>@&lt;unix-timestamp&gt;</code> đã chốt ở Bài 6.1, thay cho quy ước cũ <code>true</code>), <code>Sunset</code>, <code>Link: &lt;/v2/books&gt;; rel="successor-version"</code> trên v1 kèm đếm lượt gọi theo consumer trong <code>v1ConsumerHits</code>; trả <code>410 Gone</code> kèm JSON hướng dẫn di cư khi bật <code>v1SunsetActive</code>.</li>
  <li><strong>Canary 5% bám người dùng đơn điệu (<code>R4</code> — Bài 6.2):</strong> đưa khoảng 5% trong 200 người dùng khác nhau sang <code>green-v2</code> (<code>4..16/200</code>) bằng xô băm tất định từ <code>X-User-Id</code> (<code>sha256 % 100 &lt; canaryPct</code>) để cùng một người gọi 25 lần có <code>0</code> lần nhấp nháy phiên bản, và khi tăng <code>5% &rarr; 25%</code> thì 100% nhóm đã ở v2 vẫn bám nguyên trên <code>green-v2</code>.</li>
  <li><strong>Khoá header QA &amp; cắt Blue-Green không rớt kết nối (<code>R5</code> — Bài 6.2):</strong> chỉ chấp nhận <code>X-Canary: true</code> khi đi kèm <code>X-QA-Token</code> hợp lệ (khách lạ giả mạo <code>X-Canary: true</code> phải ở lại <code>blue-v1</code>), và xác minh khi đảo <code>activePool</code> từ <code>blue</code> sang <code>green</code> thì một request đang chạy dở <code>80 ms</code> trên <code>blue-v1</code> vẫn xong êm với <code>200</code> trong khi request tiếp theo đi ngay sang <code>green-v2</code>.</li>
  <li><strong>Cửa kiểm Canary tách theo phiên bản &amp; tự quay lui tức thì (<code>R6</code> — Bài 6.2):</strong> đếm riêng <code>v1Total</code>/<code>v2Total</code> và <code>v2Errors5xx</code>; khi <code>green-v2</code> lỗi 80% ở mức 5% lưu lượng (làm tổng <code>5xx</code> cả tuyến chỉ ~4%!), hễ <code>v2Total &gt;= 10</code> và <code>v2Errors5xx / v2Total &gt; 0.05</code> thì tự kéo <code>canaryPct</code> về <code>0</code> để các lượt kế tiếp trả <code>200</code> từ <code>blue-v1</code>.</li>
  <li><strong>Vách ngăn cô lập đồng thời — Bulkhead (<code>R7</code> — Bài 6.3):</strong> thay bể 4 khe dùng chung bằng hai bể độc lập (<code>booking: tối đa 4</code>, <code>aiRec: tối đa 2</code>); khi 4 request AI chậm (<code>320 ms</code>) đang chạy song song, cả <code>4/4</code> lượt <code>GET /v2/bookings</code> lõi vẫn phải trả <code>200</code> trong <code>&lt; 120 ms</code>.</li>
  <li><strong>Vòng đời cầu dao ngắt mạch 3 trạng thái (<code>R8</code> — Bài 6.3):</strong> sau <code>3</code> lỗi <code>5xx</code>/timeout liên tiếp từ <code>ai-rec</code>, chuyển <code>CLOSED &rarr; OPEN</code>, cắt nhanh lượt kế tiếp trong <code>&lt; 25 ms</code> mà không chạm <code>ai-rec</code> (<code>skippedUpstream=true</code>), chuyển sang <code>HALF_OPEN</code> sau cửa sổ nghỉ <code>150 ms</code> và đóng mạch lại <code>CLOSED</code> sau <code>2</code> lượt dò thành công.</li>
  <li><strong>Xuống cấp nhẹ nhàng trung thực vs. báo lỗi thật cho lệnh ghi lõi (<code>R9</code> — Bài 6.3):</strong> khi cầu dao AI đang <code>OPEN</code>, trả <code>200</code> kèm <code>X-Degraded: true</code> và <code>X-Fallback-Source: stale-cache</code> cho người đã có cache cũ hoặc <code>static-default</code> cho người mới; khi <code>booking-blue</code> sập với <code>POST /v2/bookings</code>, TUYỆT ĐỐI không bịa <code>200 OK</code> — phải trả nhanh <code>503 Service Unavailable</code> kèm header <code>Retry-After</code>.</li>
  <li><strong>An toàn timeout cho <code>POST</code> (<code>retries: 0</code>) &amp; chống đầu độc cầu dao bằng 404 (<code>R10</code> — Bài 6.3):</strong> bỏ vòng lặp retry trên <code>POST /v2/bookings</code> để lệnh ghi chậm <code>200 ms</code> vượt ngưỡng <code>120 ms</code> trả <code>504 Gateway Timeout</code> với đúng <code>writeExecs === 1</code> (không ghi trùng); và chỉ tính <code>5xx</code>/timeout vào cầu dao AI để <code>5</code> phát <code>404</code> liên tiếp vẫn giữ cầu dao ở trạng thái <code>CLOSED</code>.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trụ cột 1 · 6.1</span><span class="lz-t">Versioning &amp; Khai tử sạch</span><span class="lz-d">Path/Header/Host + khoá cache kép &amp; <code>Vary</code> + xác thực đồng nhất v1/v2 + <code>Deprecation</code>/<code>Sunset</code>/<code>410 Gone</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 2 · 6.2</span><span class="lz-t">Canary &amp; Blue-Green</span><span class="lz-d">Khoá header QA + canary bám SHA-256 (<code>5% &rarr; 25%</code>) + cắt Blue-Green êm + cửa kiểm tự quay lui riêng <code>v2</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 3 · 6.3</span><span class="lz-t">Cô lập &amp; Xuống cấp</span><span class="lz-d">Vách ngăn Bulkhead + cầu dao 3 trạng thái (chỉ đếm 5xx) + <code>stale-cache</code>/<code>static-default</code> tuyến đọc + <code>503</code>/<code>504</code> lệnh ghi (<code>retries: 0</code>).</span></div>
</div>

<h3>▶️ Mã khởi đầu chạy thật — đề tài mẫu “LibraryFlow — Cổng Thư viện Thông minh &amp; Đặt bàn học Nội khu”</h3>
<p class="note-ct"><strong>Ghi chú về đề tài mẫu, môi trường chạy và số đo:</strong> mã khởi đầu và lời giải cố ý dùng đề tài <em>LibraryFlow (Cổng Thư viện Thông minh &amp; Đặt bàn học Nội khu)</em> — KHÔNG phải Cổng vào LabFlow và KHÔNG trùng 4 biến thể gợi ý của dự án cuối khoá — để bạn tự tay rèn đủ kỹ năng Chương 6 mà không chép sẵn đáp án cho đề tài mình. Không cần cài gói npm ngoài: mọi tệp chỉ dùng mô-đun có sẵn của Node.js (<code>node:http</code>, <code>node:crypto</code>), chạy thẳng trên Node 22+ (macOS, Linux hoặc Windows). Mọi output dưới đây đo trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy cục bộ; số mili-giây trên máy bạn sẽ chênh nhẹ).</p>

<pre><code class="language-javascript">// chay/api-gateway-6-4-lab/01-starter-ch6-release-resilience.mjs (trích lõi — tệp đủ 542 dòng nằm trong chay/api-gateway-6-4-lab/)
// LAB 6 STARTER (mốc nền 1/10): cố ý giữ lại 9 lỗi Chương 6 (R2..R10)
import http from 'node:http';

function createStarterGateway() {
  const responseCache = new Map(); // LỖI R2: khoá cache CHỈ dùng pathname (thiếu version) -&gt; Nhiễm độc cache!
  let globalActive = 0;            // LỖI R7: dùng chung 1 bể 4 khe cho đặt bàn lõi lẫn AI chậm!
  const GLOBAL_MAX = 4;
  let aiConsecutive404 = 0;        // LỖI R8 + R10: không mở khi 503, lại mở oan khi gặp 404!
  let aiBreakerState = 'CLOSED';
  let canarySeq = 0;               // LỖI R4: chia vòng tròn theo request -&gt; cùng 1 người dùng bị nhấp nháy v1/v2!
  const canaryStats = { total: 0, errors5xx: 0, v2Total: 0, v2Errors5xx: 0 };

  const server = http.createServer(async (req, res) =&gt; {
    const u = new URL(req.url, 'http://127.0.0.1');

    // --- TUYẾN DANH MỤC SÁCH (LỖI R2 &amp; R3) ---
    if (u.pathname === '/v1/books' || u.pathname === '/v2/books' || u.pathname === '/books') {
      const isV2 = u.pathname === '/v2/books'; // LỖI R2: bỏ qua header X-API-Version và Host!
      if (isV2) { /* LỖI R3: chỉ kiểm x-api-key trên v2 -&gt; Zombie API v1 hoàn toàn không xác thực! */ }
      if (!isV2 &amp;&amp; cfg.v1SunsetActive) { /* LỖI R3: trả 404 thay vì 410 Gone */ }
      // LỖI R2: cache /books chỉ theo pathname, thiếu Vary -&gt; trả nhầm JSON v1 cho khách gọi v2!
    }

    // --- TUYẾN ĐẶT BÀN HỌC (LỖI R4, R5, R6, R7, R9, R10) ---
    if (u.pathname === '/v2/bookings') {
      if (globalActive &gt;= GLOBAL_MAX) { /* LỖI R7: AI chậm làm chết đói tuyến đặt bàn lõi! */ }
      if (req.method === 'POST') {
        // LỖI R10: thử lại lệnh POST không đẳng lũy 3 lần khi quá giờ 120ms -&gt; ghi trùng 3 đơn!
        // LỖI R9: nói dối bằng 200 OK { booked: true, fake: true } khi bookingBlue trả 503!
      }
      // LỖI R5: tin mù quáng X-Canary: true từ BẤT KỲ ai bên ngoài (không kiểm mã QA!)
      if (req.headers['x-canary'] === 'true') { targetPort = PORTS.bookingGreen; chosenVer = 'green-v2'; }
      // LỖI R6: đo tổng 5xx cả tuyến (&gt;5% sau 100 lượt) thay vì đo riêng v2!
      // Ở mức 5% canary và 80% v2 hỏng, tổng 5xx cả tuyến chỉ ~4% -&gt; không bao giờ quay lui!
      if (canaryStats.total &gt;= 100 &amp;&amp; (canaryStats.errors5xx / canaryStats.total) &gt; 0.05) {
        cfg.canaryPct = 0;
      }
    }

    // --- TUYẾN GỢI Ý AI (LỖI R7, R8, R9, R10) ---
    if (u.pathname === '/v2/recommendations') {
      // LỖI R10: cộng 404 vào lỗi cầu dao; LỖI R8 + R9: làm ngơ 503 &amp; không có dự phòng!
    }
  });
}</code></pre>

<p><strong>Output chạy thật từ bản khởi đầu</strong> (<code>node chay/api-gateway-6-4-lab/01-starter-ch6-release-resilience.mjs</code>, mã thoát <code>1</code>):</p>
<div class="out">[PASS] R1 — healthStatus=200
[FAIL] R2 — path=v1/v2 headerV2=v1 hostV2=v1 vary=false
[FAIL] R3 — zombieStatus=200 depHeaders=false trackedV1=false sunsetStatus=404
[FAIL] R4 — v2At5Pct=10/200 userFlickers=1 monotonic=2/10
[FAIL] R5 — spoofServed=green-v2 qaServed=green-v2 inFlightStatus=200 postCut=green-v2
[FAIL] R6 — rolledBack=false canaryPctAfter=5 postRb=200/blue-v1
[FAIL] R7 — coreBookingOk=0/4 coreLatency=18ms
[FAIL] R8 — after3Fails=CLOSED skippedUpstream=false openMs=62ms recovered=CLOSED
[FAIL] R9 — stale=503/none static=503/none writeDown=200
[FAIL] R10 — slowPostStatus=502 writeExecs=3 breakerAfter5x404=OPEN

LAB 6 STARTER SCORE: 1/10</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bốn thảm hoạ phát hành và chịu lỗi âm thầm lộ rõ trong output khởi đầu.</strong> Nhìn kỹ vào <code>R3</code>, <code>R6</code>, <code>R7</code> và <code>R9</code>–<code>R10</code>: (1) <strong>Hạ cấp qua Zombie API + Nhiễm độc cache (<code>R2</code> &amp; <code>R3: zombieStatus=200, headerV2=v1</code>)</strong> — kẻ tấn công dò ra <code>/v1/books</code> là đi thẳng vào lấy dữ liệu không cần API key (OWASP API9:2023), còn bộ đệm <code>/books</code> thiếu khoá phiên bản và thiếu <code>Vary</code> lại phát JSON đời cũ cho ứng dụng v2; (2) <strong>Mù chỉ số canary vì pha loãng + hở header xem trước (<code>R5</code> &amp; <code>R6: spoofServed=green-v2, rolledBack=false</code>)</strong> — vì <code>5% &times; 80% = 4,0% &lt; 5%</code>, biểu đồ tổng cả tuyến vẫn báo "xanh" trong khi cứ 5 người dùng canary thì 4 người dính HTTP 500; (3) <strong>Hỏng xám kéo sập dây chuyền (<code>R7: coreBookingOk=0/4</code>)</strong> — chỉ 4 lượt gợi ý AI chạy chậm đã ngậm kín 4 khe dùng chung và làm chết 100% lượt đặt bàn học lõi; và (4) <strong>Nói dối <code>200 OK</code>, ghi trùng 3 đơn và đầu độc cầu dao bằng 404 (<code>R9: writeDown=200</code>, <code>R10: writeExecs=3, breakerAfter5x404=OPEN</code>)</strong> — báo giả đặt bàn thành công làm mất dữ liệu thật, tự retry lệnh <code>POST</code> chậm đẻ ra 3 bản ghi trùng, còn tính <code>404</code> vào cầu dao khiến kẻ xấu chỉ cần gửi 5 mã sách không tồn tại là đánh sập dịch vụ AI cho mọi người (OWASP API4:2023).</p></div>

<h3>💡 Gợi ý theo 3 bậc (tự làm trước rồi mới đọc)</h3>
<p>Chép <code>chay/api-gateway-6-4-lab/01-starter-ch6-release-resilience.mjs</code> sang tệp làm việc của bạn và tự tay vá từ <code>R2</code> tới <code>R10</code> trước. Kẹt mới đọc Bậc 1, rồi Bậc 2, rồi mới tới Bậc 3.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Bốn nguyên tắc bất biến của Chương 6</div><div class="lz-nsub">(1) Xác định phiên bản rõ ràng (path &rarr; host &rarr; header), kiểm xác thực đồng nhất cho cả v1 và v2 TRƯỚC khi rẽ nhánh, và đưa phiên bản vào cả khoá cache lẫn <code>Vary</code>; (2) băm <code>X-User-Id</code> tất định vào khoảng <code>0..99</code> để canary bám người dùng đơn điệu, khoá <code>X-Canary: true</code> bằng bí mật QA, và tính tỉ lệ lỗi quay lui trên RIÊNG nhóm <code>v2</code>; (3) tách khe xử lý thành các bể Bulkhead độc lập theo độ quan trọng dịch vụ; (4) phân rạch ròi tuyến đọc (cho phép dự phòng stale/static) với lệnh ghi lõi (<code>retries: 0</code>, trả thật <code>503</code>/<code>504</code>) và chỉ đếm <code>5xx</code>/timeout vào cầu dao.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Cấu trúc dữ liệu và header chuẩn cho R2–R7</div><div class="lz-nsub">Viết hàm <code>resolveCatalogVersion(req, pathname)</code> trả về <code>{ version, strategy }</code>; đặt khoá cache <code>&#96;&#36;{u.pathname}::&#36;{version}&#96;</code> và gắn <code>'vary': 'X-API-Version'</code> khi <code>strategy === 'header'</code>. Với v1, kiểm <code>VALID_KEYS</code> trước (<code>401</code> nếu thiếu), trả <code>410</code> nếu <code>cfg.v1SunsetActive</code>, còn lại cộng dồn <code>v1ConsumerHits</code> và gắn <code>deprecation: '@1790812800'</code> (chuẩn RFC 9745 <code>@&lt;unix-timestamp&gt;</code>), <code>sunset</code> cùng <code>link: '&lt;/v2/books&gt;; rel="successor-version"'</code>. Cho <code>R4</code>–<code>R6</code>, tính <code>stickyBucket(uid) = crypto.createHash('sha256').update(uid).digest().readUInt32BE(0) % 100</code>, yêu cầu <code>req.headers['x-qa-token'] === QA_SECRET</code> cho tuyến QA, và đặt <code>cfg.canaryPct = 0</code> khi <code>!qaAuthorized &amp;&amp; canaryStats.v2Total &gt;= 10 &amp;&amp; canaryStats.v2Errors5xx / canaryStats.v2Total &gt; 0.05</code>. Thay <code>globalActive</code> bằng <code>bulkheads = { booking: { active: 0, max: 4 }, aiRec: { active: 0, max: 2 } }</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Cách vá chuẩn cho Cầu dao, Fallback &amp; POST (R8–R10)</div><div class="lz-nsub">Giữ đối tượng <code>breaker = { state: 'CLOSED', consecutiveFailures: 0, failureThreshold: 3, openUntil: 0, openWindowMs: 150, halfOpenSuccesses: 0, halfOpenSuccessNeeded: 2 }</code>. Trước khi gọi <code>ai-rec</code>, nếu <code>state === 'OPEN'</code>: kiểm tra <code>Date.now() &gt;= openUntil</code> để chuyển sang <code>HALF_OPEN</code>, ngược lại gọi <code>serveAiFallback(res, userKey)</code> (trả <code>200</code> + <code>x-degraded: 'true'</code> + <code>x-fallback-source: 'stale-cache'</code> nếu có trong <code>staleAiCache</code>, ngược lại trả <code>'static-default'</code>). Sau khi gọi <code>ai-rec</code>, CHỈ gọi <code>recordBreakerFailure()</code> khi <code>up.status &gt;= 500</code> hoặc lỗi mạng/timeout (để nguyên <code>404</code> đi qua không đụng cầu dao!), còn khi <code>2xx</code> thì ghi nhận thành công và cập nhật <code>staleAiCache</code>. Trên <code>POST /v2/bookings</code>, xoá vòng lặp <code>for</code> thử lại: trả <code>503</code> + <code>retry-after: '5'</code> khi <code>up.status &gt;= 500</code>, và trả <code>504</code> khi <code>err.code === 'ETIMEDOUT'</code>.</div></div></div>
</div>

<h3>📏 Bảng chấm điểm — Rubric (tổng 10 điểm, đạt từ 7/10)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Kỹ năng Chương 6 được kiểm tra</th><th>Điểm</th><th>Điều kiện đạt</th></tr>
  </thead>
  <tbody>
    <tr><td><code>R1</code></td><td>Kiểm sống cơ bản của gateway</td><td>1</td><td><code>GET /health</code> trả <code>200</code>.</td></tr>
    <tr><td><code>R2</code></td><td>3 chiến lược versioning &amp; an toàn cache <code>Vary</code> (6.1)</td><td>1</td><td><code>/v1/books</code> &rarr; <code>v1</code>, <code>/v2/books</code> &rarr; <code>v2</code>, <code>/books</code> + <code>X-API-Version: 2</code> &rarr; <code>v2</code> (sau khi đã hâm nóng cache v1!) kèm <code>Vary: X-API-Version</code>, và <code>Host: v2.lib.local</code> &rarr; <code>v2</code>.</td></tr>
    <tr><td><code>R3</code></td><td>Chặn Zombie API, đo consumer v1 &amp; khai tử <code>410 Gone</code> (6.1)</td><td>1</td><td>Gọi <code>/v1/books</code> thiếu khoá trả <code>401</code>; gọi có khoá nhận <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code> và tăng bộ đếm consumer; bật khai tử trả <code>410</code>.</td></tr>
    <tr><td><code>R4</code></td><td>Canary 5% bám người dùng &amp; nâng tỉ lệ đơn điệu (6.2)</td><td>1</td><td><code>4..16/200</code> người dùng vào <code>green-v2</code> ở mức 5%; cùng 1 người gọi 25 lần có <code>0</code> lần nhấp nháy; 100% nhóm v2 ở 5% ở lại <code>green-v2</code> khi tăng lên 25%.</td></tr>
    <tr><td><code>R5</code></td><td>Khoá header QA &amp; cắt Blue-Green không rớt kết nối (6.2)</td><td>1</td><td>Giả mạo <code>X-Canary: true</code> vẫn về <code>blue-v1</code>; có <code>X-QA-Token</code> hợp lệ vào <code>green-v2</code>; request đang chạy dở trên <code>blue</code> hoàn tất <code>200</code> trong khi lượt kế tiếp đi sang <code>green-v2</code>.</td></tr>
    <tr><td><code>R6</code></td><td>Cửa kiểm Canary tách riêng <code>v2</code> &amp; tự quay lui tức thì (6.2)</td><td>1</td><td>Ở 5% lưu lượng và 80% lỗi trên <code>green-v2</code>, cổng phát hiện tỉ lệ lỗi riêng <code>v2</code> &gt; 5%, tự đặt <code>canaryPct=0</code> và các lượt sau trả <code>200/blue-v1</code>.</td></tr>
    <tr><td><code>R7</code></td><td>Vách ngăn cô lập đồng thời — Bulkhead (6.3)</td><td>1</td><td>Giữa lúc 4 lượt AI chậm <code>320 ms</code> đang chạy, cả <code>4/4</code> lượt <code>GET /v2/bookings</code> lõi đều xong <code>200</code> trong <code>&lt; 120 ms</code>.</td></tr>
    <tr><td><code>R8</code></td><td>Vòng đời cầu dao ngắt mạch 3 trạng thái (6.3)</td><td>1</td><td>Mở mạch sau 3 lỗi <code>503</code>, cắt nhanh lượt kế trong <code>&lt; 25 ms</code> (<code>skippedUpstream=true</code>), rồi hồi về <code>CLOSED</code> qua <code>HALF_OPEN</code> sau 2 lượt dò xanh.</td></tr>
    <tr><td><code>R9</code></td><td>Xuống cấp tuyến đọc vs. báo lỗi thật <code>503</code> lệnh ghi lõi (6.3)</td><td>1</td><td>Khi cầu dao AI mở, trả <code>200</code> + <code>x-degraded: true</code> (<code>stale-cache</code> cho khách cũ, <code>static-default</code> cho khách mới); lệnh <code>POST /v2/bookings</code> khi backend sập trả <code>503</code> + <code>Retry-After</code>.</td></tr>
    <tr><td><code>R10</code></td><td>Timeout an toàn cho <code>POST</code> (<code>retries: 0</code>) &amp; chống đầu độc 404 (6.3)</td><td>1</td><td>Lệnh <code>POST /v2/bookings</code> chậm trả <code>504</code> với <code>writeExecs === 1</code>; 5 lượt <code>404</code> liên tiếp vẫn giữ cầu dao AI ở trạng thái <code>CLOSED</code>.</td></tr>
  </tbody>
</table>

<h3>🔍 Kiểm định trực tiếp bằng lệnh <code>curl</code> thật (đủ cả 3 trụ cột)</h3>
<p>Đừng chỉ tin vào hàm test nội bộ — hãy dùng <code>curl</code> soi trực tiếp từng dòng header HTTP đi qua mạng ở mọi kịch bản Chương 6: gọi v1 thiếu khoá, kiểm <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code>/<code>Vary</code>/<code>410 Gone</code>, giả mạo so với hợp lệ trên header QA canary, tự động quay lui, phản hồi dự phòng gắn <code>X-Degraded</code>, mã lỗi trung thực <code>503</code>/<code>504</code> trên lệnh ghi lõi và 5 lượt <code>404</code> không làm gãy cầu dao. Lưu ý mọi lệnh <code>curl</code> gõ tay đều đưa khoá mẫu vào biến shell trước thay vì dán thẳng vào header.</p>

<pre><code class="language-bash"># Chạy bộ kiểm định curl thật tự động đối với gateway LibraryFlow đã vá:
node chay/api-gateway-6-4-lab/03-live-curl-audit.mjs

# Các lệnh curl gõ tay tương đương khi gateway đang mở ở cổng :21440:
KEY_MOBILE=key-mobile-01
QA_TOKEN=qa-internal-pass-ch6
curl -i "http://127.0.0.1:21440/v1/books"                                        # phải trả 401 (chặn Zombie API)
curl -i "http://127.0.0.1:21440/v1/books" -H "x-api-key: $KEY_MOBILE"            # thấy Deprecation + Sunset + Link
curl -i "http://127.0.0.1:21440/books" -H "x-api-key: $KEY_MOBILE" -H "x-api-version: 2" # thấy Vary + schema v2
curl -i "http://127.0.0.1:21440/v2/bookings" -H "x-canary: true"                 # giả mạo -&gt; vẫn ở blue-v1
curl -i "http://127.0.0.1:21440/v2/bookings" -H "x-canary: true" -H "x-qa-token: $QA_TOKEN" # QA hợp lệ -&gt; green-v2
curl -i -X POST "http://127.0.0.1:21440/v2/bookings"                             # trả 503/504 thật, cấm bịa 200</code></pre>

<p><strong>Output chạy thật thu từ <code>03-live-curl-audit.mjs</code></strong> (macOS arm64, Node v26.8.1, một lần chạy cục bộ):</p>
<div class="out">=== 1. Versioning, Cache Safety, Zombie Auth &amp; Hard Sunset (6.1) ===
Zombie v1 (no key)  -&gt; HTTP/1.1 401 Unauthorized | body={"error":"UNAUTHORIZED"}
Deprecated /v1/books -&gt; HTTP/1.1 200 OK | deprecation=@1790812800 | sunset=Thu, 31 Dec 2026 23:59:59 GMT | link=&lt;/v2/books&gt;; rel="successor-version"
Header v2 /books    -&gt; HTTP/1.1 200 OK | vary=X-API-Version | schema=v2
Host v2.lib.local   -&gt; HTTP/1.1 200 OK | strategy=host | schema=v2
Hard Sunset /v1     -&gt; HTTP/1.1 410 Gone | body={"error":"API_V1_SUNSET","message":"Catalog API v1 was retired. Migrate to /v2/books or X-API-Version: 2.","migrateTo":"/v2/books"}

=== 2. Protected QA Header, Sticky Canary &amp; Auto Rollback (6.2) ===
Spoofed X-Canary    -&gt; HTTP/1.1 200 OK | x-served-by=blue-v1
Verified QA Header  -&gt; HTTP/1.1 200 OK | x-served-by=green-v2
Canary Auto-Rollback -&gt; v2Total=10 v2Errors5xx=8 canaryPctAfter=0 postRb=HTTP/1.1 200 OK (blue-v1)

=== 3. Circuit Breaker, Graceful Fallback &amp; Safe POST Timeout (6.3) ===
AI Rec Healthy      -&gt; HTTP/1.1 200 OK | body={"source":"ai-rec-live","picks":["Designing Data-Intensive Applications","Building Microservices"]}
AI OPEN (stale)     -&gt; HTTP/1.1 200 OK | x-degraded=true | x-fallback-source=stale-cache
AI OPEN (static)    -&gt; HTTP/1.1 200 OK | x-degraded=true | x-fallback-source=static-default | body={"source":"static-default","picks":["Introduction to Algorithms (Campus Core)","Database Internals (Campus Core)"]}
POST Write Down     -&gt; HTTP/1.1 503 Service Unavailable | retry-after=5 | body={"error":"BOOKING_SERVICE_UNAVAILABLE","retryAfterSec":5}
POST Slow Timeout   -&gt; HTTP/1.1 504 Gateway Timeout | body={"error":"GATEWAY_TIMEOUT","retriesAttempted":0} | backendWriteExecs=1
After 5x 404 Probes -&gt; breakerState=CLOSED (4xx never poisons breaker)</div>

<p>Hãy đọc ba mục trên như kỹ sư ký duyệt trước giờ phát hành: ở Mục 1, lượt gọi v1 thiếu khoá bị chặn ngay bằng <code>401</code>, tuyến v1 sắp khai tử báo rõ ngày ngừng hỗ trợ và địa chỉ kế nhiệm, lượt gọi <code>/books</code> theo header v2 trả đúng <code>schema=v2</code> kèm <code>vary=X-API-Version</code> dù v1 vừa hâm nóng cache ngay trước đó, và lúc khai tử cứng thì chuyển gọn sang <code>410 Gone</code>. Ở Mục 2, header <code>X-Canary: true</code> giả mạo bị giữ nguyên ở <code>blue-v1</code> trong khi QA có token hợp lệ vào thẳng <code>green-v2</code>, và ngay khi nhánh <code>v2</code> ghi nhận <code>8/10</code> lỗi <code>5xx</code> thì cổng tự kéo <code>canaryPctAfter=0</code>. Ở Mục 3, khi cầu dao AI mở mạch, sinh viên <code>khanh</code> đã có dữ liệu cũ nhận <code>stale-cache</code> còn <code>guest-new</code> nhận <code>static-default</code> (đều gắn <code>x-degraded=true</code>), lệnh ghi <code>POST</code> lõi báo lỗi trung thực <code>503 + retry-after=5</code> hoặc <code>504</code> với đúng <code>backendWriteExecs=1</code>, và 5 phát <code>404</code> vẫn giữ nguyên <code>breakerState=CLOSED</code>.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu cách vá của bạn với các đoạn cốt lõi trong <code>chay/api-gateway-6-4-lab/02-reference-ch6-release-resilience.mjs</code>. Bạn sẽ thấy mã rất gọn khi tách bạch khâu xác định phiên bản, hàm băm bám người dùng, bộ đếm theo phiên bản, bể Bulkhead và bộ đếm cầu dao chỉ tính lỗi <code>5xx</code>.</p>

<pre><code class="language-javascript">// chay/api-gateway-6-4-lab/02-reference-ch6-release-resilience.mjs (các đoạn vá cốt lõi)
// 1) VÁ R2 + R3: xác thực đồng nhất v1/v2, khoá cache kép + Vary, Deprecation/Sunset/410 Gone
function resolveCatalogVersion(req, pathname) {
  if (pathname === '/v2/books') return { version: 'v2', strategy: 'path' };
  if (pathname === '/v1/books') return { version: 'v1', strategy: 'path' };
  const host = String(req.headers['host'] || '').split(':')[0].toLowerCase();
  if (host === 'v2.lib.local') return { version: 'v2', strategy: 'host' };
  if (host === 'v1.lib.local') return { version: 'v1', strategy: 'host' };
  const hdr = String(req.headers['x-api-version'] || '').trim();
  return (hdr === '2' || hdr === 'v2') ? { version: 'v2', strategy: 'header' } : { version: 'v1', strategy: 'header' };
}
// Kiểm VALID_KEYS.get(apiKey) TRƯỚC khi rẽ phiên bản; cacheKey = &#96;&#36;{u.pathname}::&#36;{version}&#96;;
// Nếu strategy === 'header', gắn extraHeaders['vary'] = 'X-API-Version'.
// Nếu version === 'v1' &amp;&amp; cfg.v1SunsetActive -&gt; trả 410 Gone + header Link chỉ sang /v2/books.

// 2) VÁ R4 + R5 + R6: băm SHA-256 bám người dùng + kiểm mã QA + cửa kiểm quay lui riêng v2
function stickyBucket(userId) {
  return crypto.createHash('sha256').update(String(userId)).digest().readUInt32BE(0) % 100;
}
const qaAuthorized = req.headers['x-canary'] === 'true' &amp;&amp; req.headers['x-qa-token'] === QA_SECRET;
// Trong GET /v2/bookings: if (!qaAuthorized &amp;&amp; cfg.canaryPct &gt; 0 &amp;&amp; canaryStats.v2Total &gt;= 10)
//   if (canaryStats.v2Errors5xx / canaryStats.v2Total &gt; 0.05) cfg.canaryPct = 0;

// 3) VÁ R7 + R8 + R9 + R10: Bulkhead + Cầu dao 3 trạng thái chỉ đếm 5xx + ghi trung thực (retries: 0)
const bulkheads = { booking: { active: 0, max: 4 }, aiRec: { active: 0, max: 2 } };
// POST /v2/bookings: gọi đúng 1 lần (retries: 0) -&gt; 5xx trả 503 + Retry-After; ETIMEDOUT trả 504.
// GET /v2/recommendations: OPEN trả staleAiCache hoặc STATIC_DEFAULT_PICKS kèm x-degraded: 'true';
// CHỈ up.status &gt;= 500 hoặc lỗi mạng/timeout mới gọi recordBreakerFailure() (404 không bao giờ mở cầu dao!).</code></pre>

<p><strong>Output chạy thật của lời giải tham khảo</strong> (<code>node chay/api-gateway-6-4-lab/02-reference-ch6-release-resilience.mjs</code>, mã thoát <code>0</code>):</p>
<div class="out">[PASS] R1 — healthStatus=200
[PASS] R2 — path=v1/v2 headerV2=v2 hostV2=v2 vary=true
[PASS] R3 — zombieStatus=401 depHeaders=true trackedV1=true sunsetStatus=410
[PASS] R4 — v2At5Pct=10/200 userFlickers=0 monotonic=10/10
[PASS] R5 — spoofServed=blue-v1 qaServed=green-v2 inFlightStatus=200 postCut=green-v2
[PASS] R6 — rolledBack=true canaryPctAfter=0 postRb=200/blue-v1
[PASS] R7 — coreBookingOk=4/4 coreLatency=17ms
[PASS] R8 — after3Fails=OPEN skippedUpstream=true openMs=0ms recovered=CLOSED
[PASS] R9 — stale=200/stale-cache static=200/static-default writeDown=503
[PASS] R10 — slowPostStatus=504 writeExecs=1 breakerAfter5x404=CLOSED

LAB 6 REFERENCE SCORE: 10/10</div>

<p><strong>Cấu hình Kong OSS <code>kong:3.9</code> DB-less tương đương gộp đủ Bài 6.1, 6.2 &amp; 6.3</strong> <em>(đoạn này không chạy trong bài — cần Docker và Kong 3.9 trên máy bạn; toàn bộ hành vi versioning, canary, vách ngăn, cầu dao và dự phòng tương đương đã chạy thật ở các script Node.js phía trên)</em>:</p>

<pre><code class="language-yaml"># kong.yml — Kong OSS kong:3.9 DB-less (_format_version: "3.0") gộp các plugin OSS Chương 6
# Lưu ý: KHÔNG dùng plugin bản trả phí (canary, proxy-cache-advanced); mọi khối dưới đây thuộc kong:3.9 OSS.
_format_version: "3.0"
_transform: true

# 6.1 + 6.2: Khai báo consumers để key-auth ("x-api-key") xác thực được cho v1, v2 và canary theo consumer
consumers:
  - username: student-app-mobile-v1
    keyauth_credentials:
      - key: key-mobile-01
  - username: student-app-web
    keyauth_credentials:
      - key: key-student-01

upstreams:
  # 6.2 + 6.3: canary theo trọng số OSS (95:5) + consistent-hashing theo consumer đã xác thực + passive &amp; active health check
  # Mặc định an toàn: hash_on: consumer dùng danh tính Kong đã kiểm qua key-auth/jwt (client không thể tự giả mạo X-User-Id!).
  # Chỉ dùng hash_on: header (X-User-Id) nếu reverse proxy ĐỨNG TRƯỚC Kong xoá header client gửi lên và ghi đè từ phiên đã xác thực.
  # Lưu ý: vòng Ketama (consistent-hashing) của Kong giữ bám ổn định ở trọng số cố định và giảm xáo trộn khi đổi weight
  # (vẫn có thể xê dịch một phần nhỏ user v2 về v1 khi nâng 5 -&gt; 25), khác với chia ngưỡng đơn điệu tuyệt đối
  # (sha256 % 100 &lt; canaryPct) trong demo Node.js (0% rơi ngược về v1).
  - name: booking-canary-upstream
    algorithm: consistent-hashing
    hash_on: consumer
    hash_fallback: ip
    slots: 10000
    targets:
      - target: booking-blue:8081
        weight: 95
      - target: booking-green:8082
        weight: 5 # Quay lui tức thì: đổi weight: 0 rồi nạp lại qua POST /config (DB-less)
    healthchecks:
      passive:
        unhealthy:
          http_statuses: [500, 502, 503, 504] # TUYỆT ĐỐI không đưa 400 hay 404 (chặn Đầu độc cầu dao!)
          http_failures: 3
          timeouts: 3
          tcp_failures: 3
      active:
        http_path: /healthz                   # BẮT BUỘC để target bị passive loại có thể tự hồi phục!
        healthy:
          interval: 5
          successes: 2
        unhealthy:
          interval: 5
          http_failures: 3

  # 6.3: Upstream cho dịch vụ gợi ý AI kèm cơ chế cầu dao kiểu Kong OSS (passive + active health check)
  - name: ai-rec-upstream
    targets:
      - target: ai-rec-1:3005
        weight: 100
      - target: ai-rec-2:3005
        weight: 100
    healthchecks:
      passive:
        unhealthy:
          http_statuses: [500, 502, 503, 504] # Chỉ 5xx/timeout — TUYỆT ĐỐI loại bỏ 400 và 404!
          http_failures: 3
          timeouts: 3
          tcp_failures: 3
      active:
        http_path: /healthz                   # BẮT BUỘC để target AI bị loại có thể tự quay lại vòng phục vụ!
        healthy:
          interval: 5
          successes: 2
        unhealthy:
          interval: 5
          http_failures: 3

services:
  # 6.1: Catalog v1 (đã báo khai tử — giữ key-auth đồng nhất + header Deprecation chuẩn RFC 9745 / Sunset / Link)
  - name: catalog-v1-service
    url: http://catalog-v1-node:3001/books
    routes:
      - name: catalog-v1-path
        paths: ["/v1/books"]
        strip_path: true
      - name: catalog-v1-header
        paths: ["/books"]
        headers:
          X-API-Version: ["1"]
        strip_path: true
    plugins:
      - name: key-auth # Xác thực đồng nhất trên v1 chặn tấn công hạ cấp Zombie API (OWASP API9:2023)
        config:
          key_names: ["x-api-key"] # Khai báo rõ tên header (mặc định của Kong là "apikey"!)
      - name: response-transformer
        config:
          add:
            headers:
              # Chuẩn RFC 9745 Structured Field Date (@&lt;unix-timestamp&gt; = 2026-10-01T00:00:00Z); giá trị "true" chỉ là quy ước legacy
              - "Deprecation:@1790812800"
              - "Sunset:Thu, 31 Dec 2026 23:59:59 GMT"
              - "Link:&lt;/v2/books&gt;; rel=successor-version"
              - "Vary:X-API-Version"
      # Tới ngày khai tử cứng (Hard Sunset), gắn request-termination lên catalog-v1-service để trả 410 Gone:
      # - name: request-termination
      #   config:
      #     status_code: 410
      #     content_type: application/json
      #     body: '{"error":"API_V1_SUNSET","migrateTo":"/v2/books"}'

  # 6.1: Catalog v2 (đủ path + header + host versioning, cùng proxy-cache phân biệt Vary)
  - name: catalog-v2-service
    url: http://catalog-v2-spring:8080/books
    routes:
      - name: catalog-v2-path
        paths: ["/v2/books"]
        strip_path: true
      - name: catalog-v2-header
        paths: ["/books"]
        headers:
          X-API-Version: ["2"]
        strip_path: true
      - name: catalog-v2-host
        hosts: ["v2.lib.local"]
        paths: ["/books"]
        strip_path: true
    plugins:
      - name: key-auth
        config:
          key_names: ["x-api-key"]
      - name: proxy-cache
        config:
          strategy: memory
          # Khớp chuỗi chính xác tuyệt đối: phải thêm charset=utf-8 để Spring Boot / Express không bị X-Cache-Status: Bypass!
          content_type: ["application/json", "application/json; charset=utf-8"]
          cache_ttl: 30
          vary_headers: ["X-API-Version", "Host"] # Chặn nhiễm độc cache chéo giữa v1 và v2!
      - name: response-transformer
        config:
          add:
            headers: ["Vary:X-API-Version"]

  # 6.2 + 6.3: Tuyến ĐỌC đặt bàn lõi (canary theo trọng số + băm theo consumer đã xác thực + GET retries: 1)
  # QUAN TRỌNG: KHÔNG đặt request-transformer xoá X-Canary ở đây! Kong khớp route có headers ưu tiên cao hơn
  # (booking-qa-header-route) TRƯỚC khi chạy plugin pha access. Muốn bóc X-Canary không tin cậy từ Internet,
  # phải bóc ngay tại reverse proxy/CDN ĐỨNG TRƯỚC Kong (Nginx/Cloudflare), hoặc tách tuyến QA sang listener/host nội bộ riêng.
  - name: booking-read-service
    host: booking-canary-upstream
    path: /bookings
    connect_timeout: 1000
    read_timeout: 2000
    write_timeout: 2000
    retries: 1
    routes:
      - name: booking-read-route
        paths: ["/v2/bookings"]
        methods: ["GET"]
        strip_path: true
    plugins:
      - name: key-auth # Cung cấp Kong Consumer đã xác thực cho hash_on: consumer phía trên
        config:
          key_names: ["x-api-key"]

  # 6.2: Tuyến xem trước nội bộ cho QA (ưu tiên cao hơn nhờ headers + khoá theo IP/VPN -&gt; trả 403 cho IP lạ)
  - name: booking-qa-green-service
    url: http://booking-green:8082/bookings
    routes:
      - name: booking-qa-header-route
        paths: ["/v2/bookings"]
        methods: ["GET"]
        headers:
          X-Canary: ["true"]
        strip_path: true
    plugins:
      - name: ip-restriction
        config:
          allow:
            - 10.0.0.0/8       # VPN nội bộ cho QA
            - 127.0.0.1        # Loopback
            - 172.16.0.0/12    # Dải NAT bridge Docker Compose cục bộ (curl từ host vào bằng 172.17-31.x.x); gỡ bỏ khi lên prod!

  # 6.3: Tuyến GHI đặt bàn lõi (BẮT BUỘC retries: 0 như lớp phòng thủ chiều sâu chống retry trước khi gửi / lỡ bật non_idempotent!)
  - name: booking-write-service
    url: http://booking-blue:8081/bookings
    connect_timeout: 1000
    read_timeout: 3000
    write_timeout: 3000
    retries: 0 # Phòng thủ chiều sâu (luôn đi kèm Idempotency-Key kiểm tra ở backend!)
    routes:
      - name: booking-write-route
        paths: ["/v2/bookings"]
        methods: ["POST"]
        strip_path: true
    plugins:
      - name: key-auth # Tuyến ghi phải xác thực như tuyến đọc: đừng để POST mở
        config:
          key_names: ["x-api-key"]

  # 6.3: Tuyến gợi ý AI phụ (đi qua ai-rec-upstream có passive+active health check + timeout ngắn)
  - name: ai-rec-service
    host: ai-rec-upstream
    path: /v2/recommendations
    connect_timeout: 500
    read_timeout: 800
    write_timeout: 800
    retries: 0
    routes:
      - name: ai-rec-route
        paths: ["/v2/recommendations"]
        methods: ["GET"]
        strip_path: true
    # Công tắc dự phòng tĩnh khẩn cấp trong Kong OSS khi toàn bộ target AI sập đồng loạt:
    # plugins:
    #   - name: request-termination
    #     config:
    #       status_code: 200
    #       content_type: application/json
    #       body: '{"source":"static-default","degraded":true,"picks":["Campus Core"]}'</code></pre>

<pre><code class="language-bash"># Lệnh tự kiểm sau khi bạn chạy Kong OSS kong:3.9 DB-less bằng Docker trên máy mình:
# 1) Kiểm cú pháp tệp khai báo trước khi nạp (cổng an toàn GitOps)
deck file validate kong.yml

# 2) Nạp cấu hình DB-less nguyên tử qua Admin API nội bộ (TUYỆT ĐỐI không mở :8001 ra Internet!)
curl -i -X POST "http://127.0.0.1:8001/config" -F config=@kong.yml

# 3) Kiểm header khai tử v1, an toàn cache Vary của v2 và định tuyến canary theo consumer đã xác thực
KEY_MOBILE=key-mobile-01
curl -i "http://127.0.0.1:8000/v1/books" -H "x-api-key: $KEY_MOBILE"
curl -i "http://127.0.0.1:8000/books" -H "x-api-key: $KEY_MOBILE" -H "X-API-Version: 2"
curl -i "http://127.0.0.1:8000/v2/bookings" -H "x-api-key: $KEY_MOBILE"</code></pre>

<p><strong>Điều bạn sẽ thấy khi chạy Kong 3.9 trên máy mình:</strong> lệnh <code>deck file validate</code> báo xanh không lỗi; lệnh <code>POST /config</code> tráo cấu hình nguyên tử không làm đứt kết nối đang mở; <code>/v1/books</code> trả <code>401</code> khi thiếu <code>$KEY_MOBILE</code> và trả <code>200</code> kèm <code>Deprecation: @1790812800</code> (chuẩn RFC 9745), <code>Sunset</code>, <code>Link</code> khi có khoá; <code>/books</code> với <code>X-API-Version: 2</code> lưu cache tách biệt hoàn toàn khỏi v1 (kể cả khi Spring Boot/Express trả <code>application/json; charset=utf-8</code>) kèm <code>Vary: X-API-Version</code>; <code>/v2/bookings</code> băm bám theo Kong <code>consumer</code> đã xác thực (lưu ý: vòng Ketama <code>consistent-hashing</code> của Kong giữ bám ổn định ở trọng số cố định và giảm xáo trộn khi đổi trọng số, còn tính đơn điệu tuyệt đối 0% rớt ngược khi nâng <code>5 &rarr; 25</code> cần chia ngưỡng ở tầng biên/BFF); khách lạ ngoài Internet gửi <code>X-Canary: true</code> thẳng tới Kong bị <code>ip-restriction</code> chặn trả <code>403</code> (nếu muốn họ tự rơi về <code>blue-v1</code>, phải xoá <code>X-Canary</code> không tin cậy ở reverse proxy/CDN đứng trước Kong; chỉ giữ dải <code>172.16.0.0/12</code> khi test Docker cục bộ và gỡ bỏ khi lên production); <code>ai-rec-upstream</code> tự loại target AI trả <code>5xx</code>/timeout và tự dò hồi phục qua <code>/healthz</code>; và khi sửa <code>weight</code> của <code>booking-green</code> từ <code>5</code> về <code>0</code> rồi nạp lại <code>POST /config</code>, toàn bộ lưu lượng quay lui về <code>booking-blue</code> trong chưa đầy một giây. (Vì Kong 3.9.5 chưa chạy trực tiếp trên máy soạn, bạn hãy đối chiếu chi tiết tham số như <code>vary_headers</code> và ngưỡng <code>healthchecks</code> với <a href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">tài liệu chính thức Kong Gateway</a> — và nhớ rằng Kong 3.9 OSS không có plugin cầu dao <code>stale-if-error</code> động theo từng người dùng, nên phần dự phòng cache cũ động nằm ở tầng BFF (Backend-for-Frontend — tầng gộp dữ liệu riêng cho từng loại client) hoặc ứng dụng, còn Kong gánh phần loại target hỏng bằng passive+active health check và công tắc khẩn cấp <code>request-termination</code>.)</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ba sai lầm Chương 6 kinh điển ngay cả đội có kinh nghiệm vẫn hay mắc.</strong> (1) <strong>Tưởng Kong OSS có sẵn plugin <code>canary</code> bản trả phí hay plugin <code>circuit-breaker</code> cấp ứng dụng:</strong> trên <code>kong:3.9</code> OSS, canary làm bằng trọng số <code>weight</code> + <code>consistent-hashing</code>, còn cầu dao ở cổng là cặp <code>passive</code> + <code>active</code> health check (nếu bật <code>passive</code> mà quên <code>active.http_path: /healthz</code>, target bị loại sẽ kẹt <code>UNHEALTHY</code> vĩnh viễn!). (2) <strong>Phá hỏng đường quay lui tức thì bằng migration CSDL xoá cột:</strong> đảo <code>weight: 0</code> mất dưới 1 giây, nhưng nếu bản v2 đã chạy <code>ALTER TABLE ... DROP COLUMN</code> lên cột mà v1 vẫn đọc (giống bài học lệch schema gây <code>500</code> ngày <code>03/07/2026</code> trên <code>cuongthai.com</code>), quay lưu lượng về v1 sẽ làm v1 sập theo — luôn tuân thủ <strong>Expand-and-Contract (Mở rộng rồi mới Thu gọn)</strong>. (3) <strong>Quên lưu lượng nội bộ Đông–Tây phía sau cổng:</strong> cầu dao ở gateway chỉ chắn cửa Bắc–Nam đi từ ngoài vào; các lời gọi nội bộ giữa service đặt lịch với CSDL hay cổng thanh toán vẫn cần timeout và cầu dao riêng bằng Resilience4j hoặc thư viện Node.</p></div>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách A — Cửa sổ tắt thử có báo trước (Scheduled Brownout / "Scream Test"):</strong> thêm cờ <code>cfg.v1BrownoutActive</code> vào <code>02-reference-ch6-release-resilience.mjs</code> để từ chối tạm 10% lượt gọi <code>/v1/books</code> (hoặc trong 15 phút trước ngày khai tử) bằng mã <code>503 Service Unavailable</code> + <code>Retry-After: 3600</code> kèm JSON hướng dẫn chuyển sang v2, giúp phát hiện các đối tác cũ bị bỏ quên trong khi vẫn bật lại v1 trong 1 giây nếu cần.</li>
  <li><strong>Thử thách B — Cổng kiểm chính sách phát hành trong CI:</strong> nâng cấp <code>scripts/policy-check.mjs</code> từ Mốc dự án 5 để đánh rớt mọi Pull Request có <code>kong.yml</code> (a) thiếu <code>key-auth</code>/<code>jwt</code> trên tuyến <code>v1</code> khi <code>v2</code> đang bật, (b) dùng <code>proxy-cache</code> trên tuyến versioning theo header nhưng thiếu <code>vary_headers</code>, (c) đặt <code>retries &gt; 0</code> cho tuyến ghi <code>POST</code>/<code>PATCH</code>, (d) bật <code>healthchecks.passive</code> mà quên <code>healthchecks.active</code>, hoặc (e) đưa <code>400</code>/<code>404</code> vào <code>unhealthy.http_statuses</code>.</li>
  <li><strong>Thử thách C — Ngân sách thử lại (Retry Budget) &amp; Khoá dò đơn ở trạng thái <code>HALF_OPEN</code>:</strong> bổ sung trần Retry Budget 15% cho các lượt thử lại <code>GET</code> đẳng lũy VÀ một biến khoá (mutex) cho phép đúng 1 request dò tại một thời điểm khi cầu dao vừa chuyển sang <code>HALF_OPEN</code> trong <code>02-reference-ch6-release-resilience.mjs</code> để 50 khách tới cùng mili-giây không đánh sập dịch vụ AI vừa mới tỉnh lại.</li>
</ul>

<h3>🛠 Mốc dự án 6 — Versioning an toàn, phát hành canary/blue-green và chịu lỗi cho dự án xuyên suốt</h3>
<p>Xây nối tiếp trực tiếp từ tag <code>milestone-5</code> bạn đã nộp ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-5-lab">Lab 5</a>. Ở Mốc 5 bạn đã gắn đủ mắt quan sát (log, Prometheus RED, trace và cảnh báo); sang Mốc 6, bạn dùng chính các tín hiệu đó để nâng cấp API không làm vỡ client, phát hành bản mới an toàn bằng tuyến QA + canary 5% / Blue-Green và giữ vững tuyến lõi khi một dịch vụ phụ bị chậm hoặc sập.</p>

<p class="note-ct"><strong>Hướng dẫn cho Cổng vào LabFlow (dự án LabFlow AI của bạn):</strong> mục này CHỈ nêu yêu cầu, ranh giới kiến trúc và tiêu chí đạt — KHÔNG viết lời giải sẵn. Với Cổng vào LabFlow, hãy cho chạy song song <code>/v1/rooms</code> (Node.js) và <code>/v2/rooms</code> (cấu trúc phản hồi mới) sau Kong OSS <code>kong:3.9</code> DB-less với cùng một lớp xác thực JWT/API key trên CẢ hai phiên bản (không để lọt Zombie v1), gắn header <code>Deprecation</code> (chuẩn RFC 9745), <code>Sunset</code>, <code>Link</code> trên v1 bằng <code>response-transformer</code> và chuẩn bị sẵn khối cấu hình khai tử cứng <code>request-termination</code> trả <code>410 Gone</code>; cấu hình upstream canary theo trọng số OSS (<code>95:5</code> kèm <code>consistent-hashing</code> theo <code>consumer</code> đã xác thực hoặc mã người dùng được proxy đứng trước ghi đè) cộng tuyến xem trước QA khoá bằng IP/VPN — đồng thời xoá bỏ <code>X-Canary</code> không tin cậy ngay tại reverse proxy/CDN đứng trước Kong (Nginx/Cloudflare) hoặc cô lập tuyến QA qua listener nội bộ/VPN + <code>ip-restriction</code> (không trông cậy vào plugin trên route công khai trong Kong vì Kong khớp route có <code>headers</code> trước) — cho service đặt lịch Spring Boot của LabFlow; ghép cặp <code>healthchecks.passive</code> (chỉ <code>5xx</code>/timeout — tuyệt đối không đưa <code>400</code>/<code>404</code>) với <code>healthchecks.active</code> (<code>/healthz</code>) trên các upstream (gồm cả upstream trợ lý AI); tách riêng tuyến đọc đặt lịch lõi (<code>GET</code>, timeout ngắn) khỏi tuyến ghi (<code>POST</code>, chốt <code>retries: 0</code>, báo lỗi thật <code>503</code>/<code>504</code>); cô lập tuyến trợ lý AI / phân tích IoT chạy chậm của LabFlow bằng timeout ngắn và cơ chế xuống cấp nhẹ nhàng có gắn nhãn (<code>X-Degraded: true</code> ở tầng BFF — Backend-for-Frontend gộp dữ liệu cho từng loại client — hoặc công tắc khẩn cấp <code>request-termination</code>); cuối cùng viết sổ tay Expand-and-Contract + quy trình quay lui dưới 1 giây vào <code>docs/runbook-ch6-release-resilience.md</code>.</p>

<table>
  <thead>
    <tr><th>Đề tài dự án (chọn từ Bài 0.8)</th><th>Phần bạn xây ở Mốc dự án 6</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mặc định — Cổng vào LabFlow</strong></td><td><code>/v1</code> + <code>/v2</code> phòng lab với xác thực đồng nhất &amp; lộ trình khai tử <code>410</code>; canary bám người dùng <code>95:5</code> + tuyến QA bảo vệ cho đặt lịch Spring Boot; tách đọc/ghi (<code>POST retries: 0</code>); passive+active health check (không <code>404</code>) + xuống cấp nhẹ nhàng cho trợ lý LabFlow AI.</td></tr>
    <tr><td><strong>Biến thể 1 — API Thời tiết / Tỉ giá theo gói</strong></td><td>Versioning theo header/path (<code>X-API-Version</code> + <code>vary_headers</code> trong <code>proxy-cache</code>) kèm <code>Deprecation</code>/<code>Sunset</code> cho đối tác v1; canary <code>95:5</code> cho bộ tính tỉ giá mới; dự phòng <code>stale-cache</code> gắn <code>X-Degraded: true</code> khi nguồn tỉ giá ngoài bị chậm.</td></tr>
    <tr><td><strong>Biến thể 2 — Đặt vé sự kiện / Homestay</strong></td><td>Cắt Blue-Green cho service sơ đồ ghế + tuyến xem trước QA khoá theo IP nội bộ; chốt cứng <code>retries: 0</code> và <code>503 + Retry-After</code> cho lệnh <code>POST</code> giữ ghế/thanh toán; vách ngăn Bulkhead cô lập dịch vụ đánh giá/gợi ý chậm khỏi tuyến đặt vé lõi.</td></tr>
    <tr><td><strong>Biến thể 3 — BFF Nền tảng học tập (Web + Mobile)</strong></td><td>Header khai tử v1 riêng cho ứng dụng di động (tính độ trễ người dùng cập nhật app) + đếm consumer v1; canary bám theo mã học viên trên BFF v2; BFF xuống cấp từng phần (ẩn khung gợi ý khoá học AI kèm <code>X-Degraded: true</code> trong khi phát video và ghi danh vẫn chạy bình thường).</td></tr>
    <tr><td><strong>Biến thể 4 — Cổng Thương mại điện tử mini</strong></td><td>Khai tử <code>/v1/products</code> về <code>410 Gone</code> mà không hạ lỏng xác thực; canary <code>95:5</code> cho backend tìm kiếm/giỏ hàng mới kèm cửa kiểm quay lui theo riêng <code>5xx</code> bản mới; Bulkhead + cầu dao cô lập bộ gợi ý sản phẩm chậm khỏi lệnh tạo đơn (<code>retries: 0</code>).</td></tr>
    <tr><td><strong>Biến thể 5 — Tự chọn (đồ án / cá nhân)</strong></td><td>Áp đủ cả ba trụ cột Chương 6 (versioning + khai tử <code>410</code> + xác thực đồng nhất; canary bám người dùng hoặc Blue-Green có tuyến QA bảo vệ &amp; tiêu chí quay lui tách phiên bản; Bulkhead + passive/active health check loại trừ <code>4xx</code> + dự phòng tuyến đọc so với <code>POST retries: 0</code> trung thực) và ghi chú vào <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>Cấu trúc thư mục gợi ý cho Mốc dự án 6 (nối tiếp Mốc 5):</strong></p>
<pre><code class="language-text">my-api-gateway-project/
├── docker-compose.yml                      # Bổ sung container ứng viên v2/green cạnh v1/blue + chế độ tiêm chậm/lỗi thử nghiệm
├── gateway/
│   ├── kong.yml                            # Bổ sung route v1/v2 + Deprecation, upstream 95:5 sticky, passive+active HC, POST retries:0
│   └── kong-sunset-v1.yml                  # Bản cấu hình Hard Sunset sẵn sàng áp dụng (request-termination 410 Gone)
├── docs/
│   ├── runbook-ch5-observability.md        # Từ Mốc dự án 5
│   └── runbook-ch6-release-resilience.md   # Bậc tăng canary (0% -&gt; 5% -&gt; 25% -&gt; 100%), lệnh quay lui &lt;1s, bảng kiểm Expand-and-Contract
├── scripts/
│   ├── policy-check.mjs                    # Nâng cấp: chặn lệch auth Zombie v1, thiếu vary_headers, POST retries&gt;0, 4xx trong passive HC
│   └── ch6-release-audit.sh                # Bộ kiểm curl tự động: 401 Zombie, Vary, chặn spoof X-Canary, quay lui &amp; 504/503
└── NOTES.md                                # Ghi thêm 2 câu tổng kết Chương 6</code></pre>

<div class="callout ok">
  <p><strong>🎯 Mốc dự án 6 — Đạt khi:</strong></p>
  <ul>
    <li>Trong Git có commit/tag <code>milestone-6</code> đủ <code>gateway/kong.yml</code> vượt qua <code>deck file validate</code>, <code>gateway/kong-sunset-v1.yml</code>, <code>docs/runbook-ch6-release-resilience.md</code>, bản nâng cấp <code>scripts/policy-check.mjs</code> và <code>scripts/ch6-release-audit.sh</code>.</li>
    <li>Chạy <code>scripts/ch6-release-audit.sh</code> chứng minh v1 giữ xác thực đồng nhất với v2, trả đủ <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code> (và <code>410 Gone</code> khi khai tử), không nhiễm độc cache v2, chặn giả mạo <code>X-Canary: true</code> từ ngoài, giữ người dùng canary bám ổn định và khoá <code>retries: 0</code> trên lệnh ghi <code>POST</code> lõi.</li>
    <li>Cố tình tiêm lỗi <code>500</code> vào container green/v2 để xác minh chỉ số tách riêng phiên bản và quay lui <code>weight: 0</code> trong dưới 5 giây không cần khởi động lại Kong; cố tình làm chậm service phụ để chứng minh tuyến đọc/ghi lõi vẫn phản hồi nhanh.</li>
    <li><code>NOTES.md</code> có đủ hai câu tự viết cho Chương 6: <em>versioning ở cổng, phát hành canary/blue-green và vách ngăn/cầu dao giải bài toán gì</em>, và <em>cấu hình sai một chi tiết (quên <code>Vary</code>, đo tổng lỗi thay vì đo riêng canary, để <code>POST retries &gt; 0</code> hay đưa <code>404</code> vào passive health check) thì hỏng điều gì</em>.</li>
  </ul>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Mỗi đợt phát hành là một Pull Request có sẵn ngưỡng quay lui bằng số:</strong> trước khi tăng lưu lượng từ 0% (header QA) &rarr; 5% &rarr; 25% &rarr; 100%, đội ghi rõ tiêu chí dừng tự động (ví dụ <code>v2 5xx &gt; 1%</code> hoặc <code>v2 p95 &gt; 2&times; v1 p95</code> kèm sàn số mẫu tối thiểu) và diễn tập trước lệnh quay lui trên staging — không bao giờ tự ứng biến lúc 3 giờ sáng.</li>
  <li><strong>Khai tử phiên bản theo lịch, tuyệt đối không xoá bất ngờ:</strong> đội dùng log gateway đo chính xác consumer nào còn gọi bản cũ, gửi thông báo đích danh, chạy vài đợt tắt thử có báo trước (brownout / "scream test") vào giờ hành chính, đổi sang <code>410 Gone</code> bằng <code>request-termination</code> và chỉ tắt hẳn container cũ sau khi lưu lượng về 0.</li>
  <li><strong>Migration CSDL tuân thủ nghiêm Expand-and-Contract:</strong> thêm cột mới (cho phép null) và ghi song song TRƯỚC khi đẩy bản v2; việc xoá cột cũ CHỈ diễn ra ở bản phát hành sau khi v1 đã rút sạch 100% lưu lượng để nút quay lui ở gateway luôn hoạt động.</li>
  <li><strong>Phân hạng độ quan trọng dịch vụ để gán chính sách chịu lỗi:</strong> lệnh ghi hạng 0 (thanh toán, đặt phòng) luôn khoá <code>retries: 0</code>, dùng <code>Idempotency-Key</code> (khoá đẳng lũy — mã khoá chống tạo trùng khi gọi lại cùng một lệnh ghi), có vách ngăn riêng và trả thật <code>503</code>/<code>504</code>; dịch vụ phụ hạng 2 (gợi ý AI, thống kê) dùng timeout ngắn, cầu dao loại trừ <code>4xx</code> và phương án dự phòng tĩnh/cache cũ đóng dấu <code>X-Degraded: true</code> đã kiểm thử sẵn.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Đội vừa khai tử API <code>/v1/books</code> bằng cách xoá thẳng route trong Kong, giờ app di động báo lỗi chung chung khó hiểu. Ngoài ra một tuyến v1 cũ còn bị quên lớp xác thực. Sai ở đâu và nên khai tử thế nào?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Xoá route biến tuyến cũ thành <code>404 Not Found</code> mơ hồ (client và hệ thống giám sát không phân biệt được gõ nhầm URL, deploy thiếu route hay đã ngừng hỗ trợ). Đúng quy trình phải đi đủ 5 giai đoạn: chạy song song v1/v2 với xác thực đồng nhất trên CẢ hai (chặn lỗ hổng Zombie API theo OWASP API9:2023), gắn <code>Deprecation</code>, <code>Sunset</code>, <code>Link</code> bằng <code>response-transformer</code> kết hợp đếm lượt gọi theo từng consumer, nhắc đích danh (có thể kèm brownout báo trước), chuyển v1 sang <code>410 Gone</code> kèm JSON hướng dẫn di cư bằng <code>request-termination</code>, rồi mới tắt container v1.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao versioning bằng header <code>X-API-Version</code> hay phát sinh lỗi ngầm khi bật cache ở gateway?"
    <br /><em>Lỗi trả lời hay gặp:</em> Quên đưa <code>X-API-Version</code> vào CẢ khoá cache của cổng (<code>vary_headers</code>) lẫn header phản hồi <code>Vary</code>, khiến bản cache v1 trả nhầm sang cho khách gọi v2.</li>
  <li><strong>[Fresher &rarr; 1–2 năm] "Ta vừa mở canary 5% cho <code>booking-v2</code>. Luật cảnh báo 'tổng 5xx cả tuyến &gt; 5%' im phăng phắc, nhưng cứ 5 người dùng canary thì 4 người dính 500 — lại còn có khách bấm tải lại trang bị nhảy qua lại giữa giao diện v1 và v2. Giải thích hai lỗi này."</strong>
    <br /><em>Câu trả lời mẫu:</em> Lỗi 1 (Toán pha loãng lưu lượng): 80% lỗi bên trong lát cắt 5% canary chỉ tạo ra <code>0,05 &times; 0,80 = 4,0%</code> tổng <code>5xx</code> trên toàn tuyến, nằm lọt dưới ngưỡng báo động 5%. Cửa kiểm canary BẮT BUỘC tách riêng <code>5xx</code> và <code>p95</code> của <code>v2</code> so với nền <code>v1</code> (kèm sàn số mẫu tối thiểu). Lỗi 2 (Không bám phiên bản): chia vòng tròn hoặc ngẫu nhiên theo từng request làm cùng một khách lúc vào v1 lúc sang v2. Cách sửa là định tuyến bám tất định: dùng <code>consistent-hashing</code> của Kong theo <code>consumer</code> đã xác thực (hoặc mã người dùng do reverse proxy đứng trước ghi đè từ phiên) để giữ mỗi người ổn định với ít xáo trộn khi đổi trọng số, hoặc dùng chia ngưỡng (<code>hash(userId) % 100 &lt; canaryPct</code>) ở tầng biên/BFF khi cần tính đơn điệu tuyệt đối (0% rớt ngược về v1) lúc nâng 5% lên 25%.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Nếu ta gắn thêm route <code>X-Canary: true</code> cho QA kiểm thử trước ở mức 0% lưu lượng công khai, sẽ hở lỗ hổng bảo mật nào nếu chỉ làm tới đó?"
    <br /><em>Lỗi trả lời hay gặp:</em> Tin vào header <code>X-Canary: true</code> gửi từ Internet công khai, để kẻ xấu lẻn vào tính năng chưa phát hành hoặc bơm lỗi giả làm hỏng chỉ số canary — hoặc tưởng plugin trên route công khai trong Kong chặn được (thực tế Kong khớp route có <code>headers</code> ưu tiên cao hơn TRƯỚC khi chạy plugin ở route công khai!). Phải xoá header <code>X-Canary</code> không tin cậy ngay tại reverse proxy/CDN đứng trước Kong (Nginx/Cloudflare), hoặc cô lập tuyến xem trước QA qua listener nội bộ/VPN + <code>ip-restriction</code> (hoặc token xác thực).</li>
  <li><strong>[1–2 năm] "Service gợi ý AI phụ bỗng chậm từ 15 ms lên 900 ms, và 30 giây sau tuyến đặt bàn lõi vốn tách biệt hoàn toàn cũng chết hàng loạt 503. Vì sao một service phụ chậm kéo chết được service lõi khoẻ mạnh, và chặn bằng cách nào?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Do hỏng dây chuyền vì cạn kiệt tài nguyên dùng chung. Service chạy chậm ("hỏng xám" — grey failure) giữ chặt khe xử lý, socket và kết nối của gateway lâu hơn nhiều so với service chết hẳn, chiếm kín toàn bộ bể dùng chung khiến tuyến đặt bàn lõi không còn khe để chạy. Chặn bằng bốn lớp: (1) <strong>Vách ngăn Bulkhead</strong> (tách riêng giới hạn đồng thời cho AI để không bao giờ ăn vào phần của đặt bàn lõi), (2) <strong>timeout ngắn</strong> cho dịch vụ phụ, (3) <strong>cầu dao 3 trạng thái</strong> (<code>Closed &rarr; Open &rarr; Half-Open</code>) — hoặc cặp passive+active health check trên Kong OSS — để cắt nhanh thay vì chờ socket treo, và (4) <strong>xuống cấp nhẹ nhàng</strong> trả cache cũ hoặc danh sách mặc định gắn nhãn <code>X-Degraded: true</code>.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao mã <code>400</code> và <code>404</code> TUYỆT ĐỐI không được tính là lỗi trong cầu dao ngắt mạch hoặc passive health check của Kong?"
    <br /><em>Lỗi trả lời hay gặp:</em> Gom mọi mã khác 2xx vào lỗi upstream, mở cửa cho kẻ xấu bắn vài request <code>404</code> gạt mở cầu dao và tự tay đánh sập dịch vụ cho toàn bộ khách thật (tấn công Đầu độc cầu dao — Circuit-Breaker Poisoning).</li>
  <li><strong>[3+ năm] "Ta vừa quay lui một bản canary 5% ở Kong trong 1 giây bằng <code>weight: 0</code>, nhưng ngay lập tức v1 cũ lại báo lỗi 500 hàng loạt — VÀ trước đó một lệnh <code>POST /bookings</code> bị timeout ở Kong vẫn kịp tạo ra 3 đơn đặt bàn trùng trong PostgreSQL. Chẩn đoán cả hai sự cố và thiết kế rào chắn lâu dài."</strong>
    <br /><em>Câu trả lời mẫu:</em> Sự cố 1 (Lệch tương thích ngược schema CSDL): quay lui lưu lượng ở gateway chỉ thành công nếu v1 và v2 đọc/ghi chung được trên cùng schema; bản v2 đã chạy migration phá huỷ (như <code>DROP COLUMN</code> hoặc đổi tên cột v1 còn dùng). Bắt buộc áp dụng <strong>Expand-and-Contract</strong> (chỉ thêm trước, xoá sau khi v1 đã nghỉ hẳn) kèm kiểm tra migration trong CI. Sự cố 2 (Thử lại lệnh ghi không đẳng lũy sau timeout): việc Kong ngắt socket khi quá <code>read_timeout</code> (trả <code>504</code>) KHÔNG làm rollback giao dịch đang chạy trong PostgreSQL. Cần nắm đúng bản chất Kong/Nginx ở Bài 6.3: chỉ thị <code>proxy_next_upstream</code> mặc định của Kong/Nginx <strong>KHÔNG</strong> tự retry <code>POST</code> sau khi đã gửi request sang upstream — mặc định Kong chỉ retry lỗi trước khi gửi (như lỗi kết nối) trừ khi ai đó chủ động bật <code>non_idempotent</code>. Trên thực tế, đơn trùng sau <code>read_timeout</code> thường do client/SDK, tầng BFF (Backend-for-Frontend — tầng gộp dữ liệu cho từng loại client) hoặc proxy tự viết bắn lại <code>POST</code> khi nhận <code>504</code> (như trong bản starter Node.js của lab này), hoặc do lỡ bật <code>non_idempotent</code>. Rào chắn lâu dài là tách riêng service đọc và ghi trong Kong, đặt <code>retries: 0</code> cho <code>POST</code>/<code>PATCH</code> như một lớp <strong>phòng thủ chiều sâu</strong> (chặn retry trước khi gửi và chặn rủi ro bật nhầm <code>non_idempotent</code>), trả trung thực <code>503</code>/<code>504</code> (cấm bịa <code>200</code>), và bắt buộc header <code>Idempotency-Key</code> (mã khoá chống tạo trùng khi gọi lại cùng một lệnh ghi) được kiểm tra ở backend cho mọi lệnh ghi quan trọng.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Trên Kong 3.9 OSS, nếu bạn bật passive health check để loại target hỏng nhưng quên cấu hình active health check thì chuyện gì xảy ra khi target đó sống lại?"
    <br /><em>Lỗi trả lời hay gặp:</em> Nghĩ passive health check tự dò lại target đã chết; thực tế khi target đã bị đánh dấu <code>UNHEALTHY</code>, Kong ngừng gửi lưu lượng người dùng vào nó nên nếu thiếu đầu dò active <code>/healthz</code> (hoặc đặt lại thủ công), target đó sẽ nằm ngoài vòng quay mãi mãi.</li>
</ol>

<p><strong>Bước tiếp theo:</strong> kiểm tra lại phản xạ Chương 6 qua 8 câu tình huống thực tế ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-5-quiz">Kiểm tra Chương 6 (6.5)</a>, rồi chuyển sang so sánh các công cụ gateway ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Chương 7 (Bài 7.1 — Kong so với Nginx thuần)</a> (chúng ta cũng sẽ đi sâu vào điểm chết duy nhất và các kiểu tấn công xuyên cổng ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a>).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy nguyên bản mã khởi đầu: <code>node chay/api-gateway-6-4-lab/01-starter-ch6-release-resilience.mjs</code>. Xác nhận mã thoát <code>1</code>, điểm <code>LAB 6 STARTER SCORE: 1/10</code> và đọc kỹ cả 9 lỗi ở <code>R2</code>–<code>R10</code> (<code>headerV2=v1 vary=false</code>, <code>zombieStatus=200 sunsetStatus=404</code>, <code>userFlickers=1 monotonic=2/10</code>, <code>spoofServed=green-v2</code>, <code>rolledBack=false</code>, <code>coreBookingOk=0/4</code>, <code>after3Fails=CLOSED</code>, <code>writeDown=200</code> và <code>writeExecs=3 breakerAfter5x404=OPEN</code>).</li>
<li>Chép <code>01-starter-ch6-release-resilience.mjs</code> sang tệp làm việc của bạn và tự vá theo từng trụ cột: (a) bộ giải quyết 3 chiến lược versioning + khoá cache kép + <code>Vary: X-API-Version</code> + kiểm API key đồng nhất + <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code> + <code>410 Gone</code> (<code>R2–R3</code>), (b) canary bám người dùng đơn điệu SHA-256 + khoá mã QA + cửa kiểm tự quay lui riêng <code>v2</code> (<code>R4–R6</code>), và (c) tách bể Bulkhead + cầu dao 3 trạng thái chỉ đếm <code>5xx</code> + dự phòng stale/static cho đọc phụ so với <code>503</code>/<code>504</code> trung thực và <code>retries: 0</code> cho <code>POST</code> (<code>R7–R10</code>). Chạy lại sau mỗi trụ cột.</li>
<li>Chạy <code>node chay/api-gateway-6-4-lab/02-reference-ch6-release-resilience.mjs</code> để xác nhận <code>10/10</code> (mã thoát <code>0</code>), rồi chạy <code>node chay/api-gateway-6-4-lab/03-live-curl-audit.mjs</code> để xem trực tiếp kết quả <code>curl</code> thật qua cả ba trụ cột (chặn Zombie v1 <code>401</code>, <code>Deprecation</code>/<code>Sunset</code>/<code>410 Gone</code>, an toàn cache <code>Vary</code>, chặn giả mạo <code>X-Canary</code>, tự quay lui về <code>blue-v1</code>, dự phòng <code>stale-cache</code> và <code>static-default</code> gắn <code>x-degraded=true</code>, <code>503</code>/<code>504</code> với <code>backendWriteExecs=1</code> và cầu dao giữ nguyên <code>CLOSED</code> sau 5 phát <code>404</code>).</li>
<li>Áp Mốc dự án 6 vào repo dự án xuyên suốt của bạn, chạy <code>deck file validate</code> cùng <code>scripts/ch6-release-audit.sh</code>, cập nhật <code>NOTES.md</code> rồi gắn tag <code>milestone-6</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> tệp starter bạn tự vá đạt đủ <code>10/10</code> không còn dòng <code>[FAIL]</code> với mã thoát <code>0</code>; chạy <code>03-live-curl-audit.mjs</code> xác nhận trọn 3 trụ cột qua mạng (gồm <code>401</code> trên Zombie v1, <code>410 Gone</code> lúc khai tử, <code>Vary: X-API-Version</code>, chặn giả mạo canary, tự quay lui về <code>blue-v1</code>, dự phòng stale/static gắn <code>x-degraded=true</code>, <code>504</code> với <code>backendWriteExecs=1</code> và <code>breakerState=CLOSED</code> sau 5 lượt <code>404</code>); đồng thời repo dự án đã có tag <code>milestone-6</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Versioned cache key &amp; Vary (Khoá cache theo phiên bản &amp; header Vary)</span><span class="v">Đưa phiên bản API vào khoá cache của cổng (<code>vary_headers</code>) kèm phản hồi <code>Vary: X-API-Version</code> để dữ liệu v1 không đầu độc khách gọi v2.</span></div>
  <div class="kv"><span class="k">Zombie API &amp; Hard Sunset 410 Gone (API xác sống &amp; Khai tử cứng)</span><span class="v">Phiên bản cũ bị bỏ lỏng xác thực/hạn mức (OWASP API9:2023); khai tử đúng cách giữ xác thực đồng nhất, gửi <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code> và kết thúc bằng <code>410 Gone</code>.</span></div>
  <div class="kv"><span class="k">Sticky canary: threshold bucketing vs. Ketama (Canary bám người dùng: chia ngưỡng vs. vòng Ketama)</span><span class="v">Chia ngưỡng (<code>sha256 % 100 &lt; canaryPct</code>, dùng trong lab Node.js / tầng BFF) bảo đảm đơn điệu tuyệt đối 0% rớt ngược khi tăng 5% lên 25%; còn vòng Ketama <code>consistent-hashing</code> của Kong OSS (băm theo <code>consumer</code> đã xác thực hoặc header do proxy ghi đè) giữ bám ở trọng số cố định và giảm xáo trộn, nhưng vẫn có thể xê dịch một phần nhỏ khi đổi trọng số.</span></div>
  <div class="kv"><span class="k">Per-version Canary Gate (Cửa kiểm canary theo phiên bản)</span><span class="v">So riêng tỉ lệ <code>5xx</code> và độ trễ <code>p95</code> của <code>v2</code> với nền <code>v1</code> (có sàn số mẫu tối thiểu) để lỗi 80% ở nhánh 5% không bị che lấp bởi ~4% tổng tuyến.</span></div>
  <div class="kv"><span class="k">Expand-and-Contract (Mở rộng trước, Thu gọn sau)</span><span class="v">Kỹ thuật migration CSDL tương thích ngược (thêm cột mới trước, chỉ xoá cột cũ khi v1 đã rút sạch) giúp quay lui tức thì ở gateway không làm sập v1.</span></div>
  <div class="kv"><span class="k">Bulkhead isolation (Vách ngăn cô lập đồng thời)</span><span class="v">Cấp cho mỗi dịch vụ hạ nguồn một bể khe đồng thời/kết nối riêng để service phụ chạy chậm ("hỏng xám") không bao giờ làm chết đói tuyến lõi.</span></div>
  <div class="kv"><span class="k">3-state Circuit Breaker &amp; Anti-Poisoning (Cầu dao 3 trạng thái &amp; Chống đầu độc)</span><span class="v">Máy trạng thái <code>CLOSED &rarr; OPEN &rarr; HALF_OPEN &rarr; CLOSED</code> chỉ tính lỗi <code>5xx</code>/timeout của upstream — loại bỏ <code>400</code>/<code>404</code> để kẻ xấu không gạt mở được.</span></div>
  <div class="kv"><span class="k">Truthful Graceful Degradation (Xuống cấp nhẹ nhàng trung thực)</span><span class="v">Trả cache cũ hoặc dữ liệu tĩnh gắn <code>X-Degraded: true</code> cho tuyến đọc phụ, nhưng luôn trả trung thực <code>503</code>/<code>504</code> kèm <code>retries: 0</code> cho lệnh ghi lõi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Hỗ trợ sạch ba chiến lược versioning (path, header, host) tại cổng, giữ xác thực đồng nhất trên cả v1 và v2 để đóng cửa Zombie API, đưa phiên bản vào khoá cache + <code>Vary</code>, và khai tử v1 theo lịch với <code>Deprecation</code>/<code>Sunset</code>/<code>Link</code> rồi <code>410 Gone</code>.</li>
  <li>Triển khai canary trên Kong 3.9 OSS bằng trọng số target + <code>consistent-hashing</code> theo <code>consumer</code> đã xác thực (hoặc mã người dùng do proxy đứng trước ghi đè — lưu ý vòng Ketama giữ bám ít xáo trộn, còn tăng đơn điệu tuyệt đối 0% rớt ngược cần chia ngưỡng ở tầng biên/BFF), xoá <code>X-Canary</code> không tin cậy ở reverse proxy/CDN trước Kong hoặc cô lập tuyến QA qua listener nội bộ/VPN + <code>ip-restriction</code>, và tách riêng chỉ số <code>v2</code> để pha loãng lưu lượng 5% không che giấu bản hỏng.</li>
  <li>Giữ cho nút quay lui Blue-Green và canary thực sự đảo ngược được bằng quy trình migration Expand-and-Contract để container v1 không bao giờ vỡ khi gặp schema mới.</li>
  <li>Bảo vệ tuyến lõi khỏi dịch vụ phụ chạy chậm bằng vách ngăn Bulkhead, timeout ngắn, cầu dao 3 trạng thái chỉ đếm <code>5xx</code> (hoặc cặp passive + active <code>/healthz</code> trên Kong OSS) cùng phương án dự phòng stale/static gắn nhãn <code>X-Degraded: true</code>.</li>
  <li>Tuyệt đối không bịa <code>200 OK</code> hay tự động thử lại lệnh ghi <code>POST</code> không đẳng lũy (<code>retries: 0</code> &rarr; trả thật <code>503 + Retry-After</code> hoặc <code>504</code>), kiểm định tự động bằng <code>curl</code> và khoá tiến độ dự án xuyên suốt ở tag <code>milestone-6</code>.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tra cứu chi tiết định tuyến OSS, upstream theo trọng số, consistent-hashing, passive/active health check, proxy-cache, response-transformer và request-termination.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Chế độ DB-less &amp; Cấu hình khai báo</span><span class="lc-sub">Cách tệp khai báo _format_version: "3.0" và lệnh nạp nguyên tử POST /config giúp quay lui canary và cắt Blue-Green trong dưới một giây.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Kong decK — Công cụ CLI cấu hình khai báo</span><span class="lc-sub">Kiểm cú pháp (validate), so chênh lệch (diff) và đồng bộ cấu hình gateway trong luồng GitOps trước khi đẩy thay đổi versioning hay canary.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Đọc mục API4:2023 (Cạn kiệt tài nguyên / đầu độc cầu dao), API8:2023 (Cấu hình sai / hở header canary) và API9:2023 (Quản lý phiên bản kém / Zombie API).</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Báo cáo sự cố 04/10/2021</span><span class="lc-sub">Bài kỹ thuật chính thức của Meta về lý do mọi thay đổi cấu hình biên cần giới hạn bán kính ảnh hưởng, kiểm tự động đáng tin và đường quay lui sẵn sàng.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Chuẩn giao thức HTTP</span><span class="lc-sub">Tài liệu chuẩn về các mã trạng thái (401, 410 Gone, 503, 504) và header (Vary, Link, Retry-After) dùng trong versioning và cơ chế chịu lỗi.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.5 — Chapter 6 quiz|||6.5 — Kiểm tra Chương 6",
      slug: "api-gateway-6-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 6: chọn chiến lược versioning /v1 vs. header vs. host và chặn nhiễm độc cache thiếu Vary, ngừng hỗ trợ có lịch với 410 Gone và chặn hạ cấp Zombie API, chia 5% canary có băm dính trên Kong 3.9 OSS, định tuyến QA theo header và chuyển mạch Blue-Green nguyên tử, cửa kiểm chỉ số theo từng phiên bản cùng Expand-and-Contract khi quay lui, vách ngăn chống hỏng dây chuyền cùng bẫy retries trên POST, cầu dao 3 trạng thái ghép Passive + Active Health Check chống đầu độc 400/404, và xuống cấp nhẹ nhàng trong ranh giới Bắc–Nam.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Quiz</span>
<h2>Chapter 6 quiz: eight API versioning, canary &amp; blue-green release, retry, circuit breaker, and graceful degradation scenarios</h2>
<p class="lead">Eight scenario-based questions covering every teaching lesson in Chapter 6, ordered from <code>/v1</code> vs. header vs. host versioning, cache-poisoning traps, scheduled deprecation, and Zombie API defense to weighted canary with sticky hashing on <code>kong:3.9</code> OSS, header-based QA routing, atomic blue-green switching, per-version rollback gates, Expand-and-Contract schema safety, bulkhead isolation, safe gateway retries, 3-state circuit breakers with Passive + Active Health Checks, and honest graceful degradation. Time limit: 12 minutes — inspect every route rule, weight split, error rate, timeout, and fallback response carefully.</p>

<div class="callout ok"><p>Aim for <strong>7/8</strong> before moving to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Lesson 7.1 — Kong vs plain Nginx</a>. The three mistakes that break real production releases and cost points in backend interviews: enabling caching on header-versioned routes without <code>Vary</code>/<code>vary_headers</code> (serving v1 JSON to v2 clients) or deleting retired <code>/v1</code> routes into vague <code>404</code> errors instead of <code>410 Gone</code>; trusting overall route <code>5xx</code> to judge a 5% canary (hiding a 50% broken v2 behind 2.5% total error) or running a breaking <code>DROP COLUMN</code> migration that makes gateway rollback impossible; and blindly retrying <code>POST</code> writes on <code>504</code> without <code>Idempotency-Key</code> (or leaving <code>retries &gt; 0</code> / <code>non_idempotent</code> exposed on write services), turning on Passive Health Check without Active <code>/healthz</code>, or faking <code>200 OK</code> on failed writes.</p></div>

<h3>Self-check before you start</h3>
<p>Check these six items honestly before starting the timer. If any line feels fuzzy, spend two minutes reviewing the linked lesson first:</p>
<ul>
  <li>I can compare path (<code>/v1</code>), header (<code>X-API-Version</code>/<code>Accept</code>), and host (<code>v1.api...</code>) versioning at the gateway, pair <code>strip_path: true</code> with the right <code>service.url</code> path so Kong does not forward <code>/</code> into a <code>404</code>, and prevent cross-version cache poisoning by declaring the version header in both <code>vary_headers</code> and the <code>Vary</code> response header (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">Lesson 6.1</a>).</li>
  <li>I can run a 5-phase Scheduled Deprecation &amp; Sunset from the gateway — adding <code>Deprecation</code>, <code>Sunset</code>, and <code>Link</code> via <code>response-transformer</code>, measuring which consumers still call v1, scheduling brownouts, switching to <code>410 Gone</code> via <code>request-termination</code> instead of deleting the route, and finally shutting down old v1 containers while keeping auth and rate limiting uniform across versions against OWASP API9:2023 downgrade attacks (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">Lesson 6.1</a>).</li>
  <li>I know that Kong's <code>canary</code> plugin is Enterprise-only and how to run weighted canary on <code>kong:3.9</code> OSS using Upstream Target <code>weight</code> (e.g., <code>95:5 → 75:25 → 0:100</code>) paired with <code>consistent-hashing</code> on authenticated <code>consumer</code> or <code>X-User-Id</code> so multi-step user flows never flap between v1 and v2 (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>).</li>
  <li>I can configure 0%-public-impact QA header routing (relying on Kong's route priority where <code>headers</code> + <code>paths</code> beats <code>paths</code> alone), strip untrusted <code>X-Canary</code> headers at the reverse proxy/CDN standing in front of Kong (not via Kong's <code>request-transformer</code>, because route matching runs before the plugin <code>access</code> phase), split the QA route onto a separate internal listener, or lock the QA route behind <code>ip-restriction</code> or <code>key-auth</code> + <code>acl</code>, switch Blue to Green atomically via DB-less <code>POST /config</code> with graceful draining, and tear down old Blue after the soak window (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>).</li>
  <li>I know why judging a 5% canary by overall route <code>5xx</code> is a trap (50% v2 failure looks like 2.5% total), why canary gates must compare v2 against v1 separately on both <code>5xx</code> and <code>p95</code> with a minimum sample floor, and why database changes must follow Expand-and-Contract so an instant gateway rollback never crashes on a changed schema (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>).</li>
  <li>I can stop a slow secondary service from killing a healthy core route via Bulkhead concurrency isolation (enforced via Nginx/OpenResty <code>limit_conn</code> or a dedicated semaphore/pool in the BFF/application, since <code>kong:3.9</code> OSS has no built-in Bulkhead plugin) and short timeouts, prevent duplicate <code>POST</code> writes after <code>504</code> by stopping blind client/BFF retries, enforcing backend <code>Idempotency-Key</code>, and setting <code>retries: 0</code> on Kong write services as defense in depth (using Kong's target-failover <code>retries</code> plus a Retry Budget only on idempotent reads), pair Passive Health Check (fast open, counting only <code>5xx</code>/timeouts/TCP — never <code>400</code>/<code>404</code> to block Circuit-Breaker Poisoning) with Active <code>/healthz</code> (automatic recovery), pick honest Graceful Degradation (<code>X-Degraded</code> + metric, never fake <code>200 OK</code> on failed writes), and explain the North–South gateway boundary vs. East–West calls explored further in <a href="/courses/distributed-systems">Distributed Systems</a> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Lesson 6.3</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-4-lab">Lab 6</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — the two groups of questions learners miss most often in Chapter 6.</strong> First, confusing <code>kong:3.9</code> OSS capabilities with Enterprise plugins or app-level libraries: learners often assume <code>kong:3.9</code> OSS ships a built-in <code>canary</code> plugin or a <code>circuit-breaker</code> plugin that returns custom fallback JSON — whereas OSS builds canary with Upstream Target <code>weight</code> + <code>consistent-hashing</code>, builds upstream-level circuit breaking by pairing <code>passive</code> + <code>active</code> health checks (forgetting Active leaves an evicted target dead forever!), and leaves business-level fallback JSON to BFF/application code or a <code>request-termination</code> kill-switch. Second, forgetting the hidden failure multipliers: omitting <code>Vary</code> on Header versioning poisons caches across versions; reading aggregate route <code>5xx</code> hides a broken 5% canary; running <code>DROP COLUMN</code> during deploy breaks instant rollback; and counting <code>400</code>/<code>404</code> in a circuit breaker lets attackers trip the breaker on purpose.</p></div>

<h3>Chapter 6 map at a glance</h3>
<p>Review the four-step safe-evolution flow from API versioning to resilient degradation — the eight quiz questions follow this exact order:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">6.1 · API Versioning</span>
    <span class="lz-t">Route versions cleanly, sunset without surprise</span>
    <span class="lz-d">Choose <code>/v1</code>, header (with <code>Vary</code> + <code>vary_headers</code>), or host; verify <code>strip_path</code> + <code>service.path</code>; sunset in 5 phases via <code>response-transformer</code>, brownout, <code>request-termination</code> <code>410 Gone</code>, and container shutdown while blocking Zombie v1 downgrades.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.2 · Canary &amp; Blue-Green</span>
    <span class="lz-t">Shift traffic safely, keep rollback instant</span>
    <span class="lz-d">Split traffic on OSS with Target <code>weight</code> + <code>consistent-hashing</code>; guard QA <code>X-Canary</code> routes; compare v2 vs. v1 metrics separately with a sample floor; pair atomic DB-less swaps with Expand-and-Contract DB schemas.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.3 · Resilience &amp; Fallback</span>
    <span class="lz-t">Isolate slow hops, trip safely, degrade honestly</span>
    <span class="lz-d">Prevent cascading gray failures with Bulkheads and timeouts; set <code>retries: 0</code> on <code>POST</code>; pair Passive (5xx/timeout only) + Active <code>/healthz</code> health checks; pick Stale Cache, Default JSON, Failover, or honest <code>503 + Retry-After</code> with <code>X-Degraded</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.4 · Lab 6 &amp; M6</span>
    <span class="lz-t">Ship a safe release end-to-end</span>
    <span class="lz-d">Combine versioned routes, weighted canary with rollback gates, and upstream circuit breaking with honest fallback on your gateway project so every upgrade stays reversible under real load.</span>
  </div>
</div>

<h3>Boundary cheat-sheet: what Kong 3.9 OSS does vs. what belongs elsewhere</h3>
<p>Keep these three boundaries sharp before you answer — several quiz traps test whether you put each mechanism in the right layer:</p>
<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Built into <code>kong:3.9</code> OSS</div>
      <div class="lz-nsub">Path/Header/Host routes, <code>response-transformer</code> (<code>Deprecation</code>/<code>Sunset</code>/<code>Link</code>), <code>request-termination</code> (<code>410 Gone</code> or emergency kill-switch), Upstream Target <code>weight</code> + <code>consistent-hashing</code>, DB-less atomic <code>POST /config</code>, <code>service.retries</code>, and Passive + Active Health Checks.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Enterprise-only (do NOT invent in OSS <code>kong.yml</code>)</div>
      <div class="lz-nsub">The dedicated <code>canary</code> plugin, <code>proxy-cache-advanced</code>, <code>rate-limiting-advanced</code>, <code>openid-connect</code>, and <code>mtls-auth</code> belong to licensed Kong editions — never assume they work in <code>kong:3.9</code> OSS.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Owned by Nginx/OpenResty, BFF, application code, and DB discipline</div>
      <div class="lz-nsub">Bulkhead concurrency limits per route (<code>kong:3.9</code> OSS has no built-in Bulkhead plugin — <code>rate-limiting</code> only counts requests per time window — so cap concurrent connections via Nginx/OpenResty <code>limit_conn</code> or a dedicated semaphore/pool in the BFF/application), business-aware JSON fallbacks (e.g., partial recommendations), idempotency keys on writes, Expand-and-Contract database migrations, and East–West circuit breakers between internal microservices and databases.</div>
    </div>
  </div>
</div>

<p>Once you score 7/8 or higher, move on to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Lesson 7.1 — Kong vs plain Nginx</a> to compare gateway options on equal criteria and defend architecture choices in interviews.</p>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Official Documentation</span><span class="lc-sub">Reference for route matching priority, Upstream Target weights, consistent hashing, active and passive health checks, service retries/timeouts, response-transformer, and request-termination.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less &amp; Declarative Configuration</span><span class="lc-sub">How Kong atomically reloads declarative YAML in memory via POST /config for blue-green switches, canary weight steps, and zero-downtime rollbacks.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Security guidance behind API4 (Unrestricted Resource Consumption), API8 (Security Misconfiguration), and API9 (Improper Inventory Management — Zombie APIs and forgotten canary/blue endpoints).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Kiểm tra</span>
<h2>Kiểm tra Chương 6: tám tình huống versioning API, phát hành canary và blue-green, retry, cầu dao ngắt mạch và xuống cấp nhẹ nhàng</h2>
<p class="lead">Tám câu trắc nghiệm tình huống phủ trọn mọi bài dạy của Chương 6, đi đúng thứ tự từ chia phiên bản (versioning) theo <code>/v1</code> vs. header vs. host, bẫy nhiễm độc cache (cache poisoning), ngừng hỗ trợ có lịch (scheduled deprecation) và chặn Zombie API tới chia trọng số canary có băm dính (sticky hashing) trên <code>kong:3.9</code> OSS, định tuyến QA theo header, chuyển mạch blue-green nguyên tử, cửa kiểm chỉ số theo từng phiên bản khi quay lui (rollback), an toàn lược đồ CSDL Expand-and-Contract, vách ngăn (bulkhead), retry an toàn ở cổng, cầu dao ngắt mạch (circuit breaker) 3 trạng thái ghép Passive + Active Health Check và xuống cấp nhẹ nhàng (graceful degradation) trung thực. Thời gian làm bài 12 phút — hãy đọc kỹ từng luật route, tỉ lệ trọng số, tỉ lệ lỗi, timeout và phản hồi dự phòng (fallback) trước khi chọn.</p>

<div class="callout ok"><p>Mục tiêu đạt <strong>7/8</strong> trước khi bước sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Bài 7.1 — Kong so với Nginx thuần</a>. Ba sai lầm dễ làm vỡ đợt phát hành ngoài đời thật và mất điểm phỏng vấn backend nhất: bật cache trên route chia phiên bản bằng header mà quên <code>Vary</code>/<code>vary_headers</code> (trả nhầm JSON v1 cho client v2) hoặc xoá thẳng route <code>/v1</code> thành lỗi <code>404</code> mơ hồ thay vì <code>410 Gone</code>; nhìn tổng <code>5xx</code> cả route để chấm bản canary 5% (che giấu bản v2 hỏng 50% đằng sau con số tổng 2,5%) hay chạy migration <code>DROP COLUMN</code> làm gãy đường quay lui tức thì ở cổng; và bắn lại mù lệnh ghi <code>POST</code> khi gặp <code>504</code> mà thiếu <code>Idempotency-Key</code> (hoặc để hở <code>retries &gt; 0</code> / <code>non_idempotent</code> trên tuyến ghi), bật Passive Health Check mà quên Active <code>/healthz</code>, hoặc bịa <code>200 OK</code> khi lệnh ghi thật sự thất bại.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<p>Đọc nhanh sáu gạch đầu dòng dưới đây trước khi bấm giờ. Dòng nào bạn thấy còn lơ mơ thì mở lại bài tương ứng xem 2 phút rồi hãy làm:</p>
<ul>
  <li>Tôi so sánh được ba chiến lược versioning theo đường dẫn (<code>/v1</code>), header (<code>X-API-Version</code>/<code>Accept</code>) và tên miền phụ (<code>v1.api...</code>) ở tầng cổng, tính đúng cặp <code>strip_path: true</code> + đường dẫn trong <code>service.url</code> để Kong không chuyển tiếp <code>/</code> gây <code>404</code>, và chặn nhiễm độc cache chéo phiên bản bằng cách khai báo header phiên bản vào cả <code>vary_headers</code> lẫn header phản hồi <code>Vary</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">Bài 6.1</a>).</li>
  <li>Tôi điều phối được quy trình Ngừng hỗ trợ có lịch 5 giai đoạn ngay tại cổng — chèn <code>Deprecation</code>, <code>Sunset</code>, <code>Link</code> bằng <code>response-transformer</code>, đo chính xác consumer nào còn gọi v1, chạy brownout có báo trước, chuyển sang <code>410 Gone</code> bằng <code>request-termination</code> thay vì xoá route, rồi tắt hẳn container v1 đồng thời giữ plugin xác thực và rate-limiting đồng nhất mọi phiên bản để chặn đòn hạ cấp OWASP API9:2023 (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">Bài 6.1</a>).</li>
  <li>Tôi nhớ plugin <code>canary</code> của Kong thuộc bản trả phí Enterprise và biết làm canary trên <code>kong:3.9</code> OSS bằng trọng số <code>weight</code> của Target trên Upstream (vd <code>95:5 → 75:25 → 0:100</code>) kết hợp <code>consistent-hashing</code> theo <code>consumer</code> hoặc <code>X-User-Id</code> đã xác thực để luồng nhiều bước của cùng một người dùng không bị nhấp nháy v1/v2 (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>).</li>
  <li>Tôi cấu hình được định tuyến QA theo header với 0% ảnh hưởng công khai (dựa trên độ ưu tiên Route của Kong: có <code>headers</code> + <code>paths</code> thắng chỉ có <code>paths</code>), xoá header <code>X-Canary</code> không tin cậy ngay tại reverse proxy/CDN đứng trước Kong (không dùng plugin <code>request-transformer</code> của Kong vì bước khớp Route chạy trước pha plugin <code>access</code>), tách route QA sang listener nội bộ riêng, hoặc khoá route QA bằng <code>ip-restriction</code> hay <code>key-auth</code> + <code>acl</code>, tráo Blue sang Green nguyên tử qua DB-less <code>POST /config</code> có rút cạn êm request đang chạy dở (graceful draining), và dọn sạch Blue cũ sau cửa sổ theo dõi (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>).</li>
  <li>Tôi giải thích được vì sao nhìn tổng <code>5xx</code> cả route để đánh giá canary 5% là cái bẫy toán học (v2 hỏng 50% chỉ hiện thành 2,5% tổng), vì sao cửa kiểm phải so riêng v2 với nền v1 trên cả <code>5xx</code> lẫn <code>p95</code> kèm sàn số mẫu tối thiểu, và vì sao thay đổi CSDL phải theo Expand-and-Contract để cú quay lui tức thì ở cổng không vỡ vì lệch lược đồ (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>).</li>
  <li>Tôi ngăn được một service phụ chậm kéo chết tuyến lõi khoẻ mạnh bằng vách ngăn giới hạn kết nối đồng thời (Bulkhead — thực hiện qua chỉ thị <code>limit_conn</code> ở Nginx/OpenResty hoặc semaphore/pool riêng trong BFF/ứng dụng vì <code>kong:3.9</code> OSS không có plugin Bulkhead sẵn) và timeout ngắn, chặn đẻ đơn <code>POST</code> trùng sau <code>504</code> bằng cách bỏ bắn lại mù ở client/BFF, bắt buộc <code>Idempotency-Key</code> ở backend và đặt <code>retries: 0</code> trên service ghi của Kong làm lớp phòng thủ chiều sâu (chỉ dùng <code>retries</code> chuyển target của Kong kèm Retry Budget cho tuyến đọc idempotent), ghép Passive Health Check (mở mạch nhanh, chỉ đếm <code>5xx</code>/timeout/lỗi TCP — bỏ qua <code>400</code>/<code>404</code> chống Đầu độc cầu dao) với Active <code>/healthz</code> (tự hồi phục), chọn chiến lược xuống cấp trung thực (gắn <code>X-Degraded</code> + chỉ số riêng, không bao giờ bịa <code>200 OK</code> cho lệnh ghi), và phân định rõ ranh giới Bắc–Nam của gateway với luồng Đông–Tây sẽ học kỹ ở khoá <a href="/courses/distributed-systems">Distributed Systems</a> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Bài 6.3</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-4-lab">Lab 6</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai nhóm câu người học Chương 6 hay chọn nhầm nhất.</strong> Thứ nhất, lẫn lộn khả năng của <code>kong:3.9</code> OSS với plugin bản trả phí Enterprise hoặc thư viện trong mã ứng dụng: nhiều người tưởng <code>kong:3.9</code> OSS có sẵn plugin <code>canary</code> hay plugin <code>circuit-breaker</code> tự trả JSON dự phòng — thực tế bản OSS làm canary bằng <code>weight</code> của Target trên Upstream + <code>consistent-hashing</code>, làm cầu dao tầng máy chủ bằng cặp <code>passive</code> + <code>active</code> health check (quên Active sẽ khiến target bị loại nằm chết vĩnh viễn!), còn JSON dự phòng theo nghiệp vụ thuộc về tầng BFF/ứng dụng hoặc công tắc cắt <code>request-termination</code>. Thứ hai, quên các cơ chế khuếch đại lỗi âm thầm: thiếu <code>Vary</code> trên Header versioning gây nhiễm độc cache chéo phiên bản; đọc tổng <code>5xx</code> cả route che lấp canary 5% hỏng nặng; chạy <code>DROP COLUMN</code> lúc deploy phá vỡ quay lui tức thì; và đếm cả <code>400</code>/<code>404</code> vào cầu dao mở đường cho kẻ tấn công cố tình ngắt mạch.</p></div>

<h3>Ôn nhanh mạch Chương 6</h3>
<p>Nhìn lại bốn chặng nâng cấp API và phát hành an toàn của Chương 6 — tám câu kiểm tra sẽ đi lần lượt theo đúng mạch này:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">6.1 · Versioning API</span>
    <span class="lz-t">Tách đường sạch, khai tử không bất ngờ</span>
    <span class="lz-d">Chọn <code>/v1</code>, header (kèm <code>Vary</code> + <code>vary_headers</code>) hoặc host; tính chuẩn <code>strip_path</code> + <code>service.path</code>; khai tử 5 giai đoạn bằng <code>response-transformer</code>, brownout, <code>request-termination</code> <code>410 Gone</code> và tắt container cũ để chặn hạ cấp Zombie v1.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.2 · Canary &amp; Blue-Green</span>
    <span class="lz-t">Mở lưu lượng dần, giữ đường quay lui tức thì</span>
    <span class="lz-d">Chia lưu lượng bản OSS bằng Target <code>weight</code> + <code>consistent-hashing</code>; khoá chặt route QA <code>X-Canary</code>; so riêng chỉ số v2 vs. v1 kèm sàn mẫu; ghép tráo DB-less nguyên tử với lược đồ CSDL Expand-and-Contract.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.3 · Chịu lỗi &amp; Xuống cấp</span>
    <span class="lz-t">Ngăn dịch vụ chậm, ngắt đúng, dự phòng trung thực</span>
    <span class="lz-d">Chặn hỏng dây chuyền bằng Bulkhead và timeout ngắn; đặt <code>retries: 0</code> trên <code>POST</code>; ghép Passive (chỉ 5xx/timeout) + Active <code>/healthz</code>; chọn Stale Cache, Default JSON, Failover hoặc <code>503 + Retry-After</code> trung thực kèm <code>X-Degraded</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.4 · Lab 6 &amp; Mốc 6</span>
    <span class="lz-t">Vận hành trọn quy trình phát hành an toàn</span>
    <span class="lz-d">Ghép route đa phiên bản, canary có cửa kiểm quay lui và cầu dao upstream kèm dự phòng trung thực trên dự án gateway của bạn để mọi lần nâng cấp đều đảo ngược được dưới tải thật.</span>
  </div>
</div>

<h3>Bảng nhớ ranh giới: Kong 3.9 OSS làm gì vs. việc thuộc tầng khác</h3>
<p>Chốt chắc ba ranh giới này trước khi bấm giờ — nhiều câu bẫy kiểm tra xem bạn có đặt đúng cơ chế vào đúng tầng hay không:</p>
<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Có sẵn trong <code>kong:3.9</code> OSS</div>
      <div class="lz-nsub">Route theo Path/Header/Host, <code>response-transformer</code> (<code>Deprecation</code>/<code>Sunset</code>/<code>Link</code>), <code>request-termination</code> (<code>410 Gone</code> hoặc công tắc cắt khẩn cấp), Target <code>weight</code> + <code>consistent-hashing</code> trên Upstream, nạp DB-less nguyên tử <code>POST /config</code>, <code>service.retries</code> và Passive + Active Health Check.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Chỉ có ở bản trả phí Enterprise (KHÔNG bịa trong <code>kong.yml</code> OSS)</div>
      <div class="lz-nsub">Plugin <code>canary</code> riêng, <code>proxy-cache-advanced</code>, <code>rate-limiting-advanced</code>, <code>openid-connect</code> và <code>mtls-auth</code> thuộc bản có giấy phép của Kong — tuyệt đối không giả định chúng chạy trên <code>kong:3.9</code> OSS.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Thuộc về Nginx/OpenResty, BFF, mã ứng dụng và kỷ luật CSDL</div>
      <div class="lz-nsub">Vách ngăn Bulkhead giới hạn số kết nối đồng thời theo route (<code>kong:3.9</code> OSS không có plugin Bulkhead tích hợp — <code>rate-limiting</code> chỉ đếm lượt theo cửa sổ thời gian — nên thực hiện qua chỉ thị <code>limit_conn</code> ở tầng Nginx/OpenResty hoặc semaphore/pool riêng trong BFF/ứng dụng), JSON dự phòng có ngữ cảnh nghiệp vụ (vd khung gợi ý mặc định), khoá bất biến <code>Idempotency-Key</code> cho lệnh ghi, migration CSDL kiểu Expand-and-Contract, và cầu dao ngắt mạch cho cuộc gọi nội bộ Đông–Tây giữa các microservice với nhau và với CSDL.</div>
    </div>
  </div>
</div>

<p>Làm xong và đạt từ 7/8 trở lên, bạn sẵn sàng bước thẳng sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Bài 7.1 — Kong so với Nginx thuần</a> để đặt các lựa chọn gateway lên cùng một bàn cân và bảo vệ quyết định kiến trúc trong phỏng vấn.</p>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tài liệu chính thức</span><span class="lc-sub">Tài liệu tham chiếu về thứ tự ưu tiên Route, trọng số Target trên Upstream, consistent-hashing, active và passive health check, retries/timeout của service, response-transformer và request-termination.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Chế độ DB-less và cấu hình khai báo</span><span class="lc-sub">Cách Kong nạp nguyên tử tệp YAML khai báo trong bộ nhớ qua POST /config cho chuyển mạch blue-green, nới trọng số canary và quay lui không gián đoạn.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Cơ sở bảo mật đằng sau nhóm rủi ro API4 (tiêu thụ tài nguyên không kiểm soát), API8 (cấu hình sai) và API9 (quản lý danh mục API lỏng lẻo — Zombie API và nhánh canary/blue bị bỏ quên).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "LabFlow splits bookings into v1 (flat JSON data.roomName) and v2 (nested JSON data.room.code) behind kong:3.9 OSS. Two incidents happen on staging: (1) On Header versioning (GET /bookings with X-API-Version: 1 vs. 2) with proxy-cache enabled, Client 1 calls v1 (MISS), then Client 2 calls v2 and receives a cache HIT containing v1's flat JSON, crashing the v2 frontend with TypeError; (2) When a teammate switches to Path versioning using paths: [\"/v1/bookings\"] and strip_path: true while pointing service.url to http://bookings-v1:3001 (without /bookings), every request returns 404 from the upstream. What fixes both?|||LabFlow tách bookings thành v1 (JSON phẳng data.roomName) và v2 (JSON lồng nhau data.room.code) sau kong:3.9 OSS. Hai sự cố xảy ra trên staging: (1) Ở Header versioning (GET /bookings kèm X-API-Version: 1 vs. 2) có bật proxy-cache, Client 1 gọi v1 (cache MISS), ngay sau đó Client 2 gọi v2 lại ăn trúng cache HIT mang JSON phẳng của v1 khiến frontend v2 văng TypeError; (2) Khi đồng đội chuyển sang Path versioning dùng paths: [\"/v1/bookings\"] và strip_path: true nhưng trỏ service.url tới http://bookings-v1:3001 (không có /bookings), mọi request đều bị upstream trả 404. Cách sửa nào giải quyết trọn cả hai?",
            "options": [
              "Keep Header versioning without Vary because proxy-cache automatically hashes every custom X-* header into the cache key, and fix the Path 404 by deleting the /v1 prefix from client URLs while keeping strip_path: true on an empty service path|||Giữ nguyên Header versioning không cần Vary vì proxy-cache tự băm mọi header X-* tuỳ biến vào khoá cache, và sửa lỗi 404 của Path bằng cách xoá tiền tố /v1 ở URL phía client trong khi vẫn giữ strip_path: true với service không có đường dẫn",
              "Switch straight to Host versioning (v1.api... vs. v2.api...) because it eliminates DNS, TLS certificate, and multi-origin CORS overhead completely, and set strip_path: false so Kong forwards /v1/bookings untouched to a service that only listens on /bookings|||Chuyển thẳng sang Host versioning (v1.api... vs. v2.api...) vì nó xoá sạch chi phí DNS, chứng chỉ TLS và nhiều origin CORS, đồng thời đặt strip_path: false để Kong chuyển nguyên /v1/bookings tới service vốn chỉ nghe ở /bookings",
              "For Header versioning, add X-API-Version to BOTH proxy-cache's vary_headers and the response Vary header (plus CORS allowed headers); for Path versioning with strip_path: true on /v1/bookings, include /bookings in service.url (http://bookings-v1:3001/bookings)|||Với Header versioning, khai báo X-API-Version vào CẢ vary_headers của proxy-cache lẫn header phản hồi Vary (cùng danh sách header CORS); với Path versioning bật strip_path: true trên /v1/bookings, phải ghi sẵn /bookings trong service.url (http://bookings-v1:3001/bookings)",
              "Disable caching globally for all GET routes whenever an API has more than one version, and fix the Path 404 by duplicating every v1 and v2 handler inside one Express process with if (req.headers['x-api-version']) instead of routing at Kong|||Tắt hẳn cache trên mọi tuyến GET mỗi khi API có từ hai phiên bản trở lên, và sửa lỗi 404 của Path bằng cách nhồi toàn bộ logic v1 lẫn v2 vào chung một tiến trình Express bằng if (req.headers['x-api-version']) thay vì định tuyến ở Kong"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) Under Header versioning, GET /bookings shares the exact same URL across v1 and v2. Unless X-API-Version is explicitly included in BOTH Kong's proxy-cache key (vary_headers) and the HTTP Vary response header (for downstream CDN/browser caches), a v1 cache entry poisons v2 clients (making A wrong — proxy-cache does not automatically vary on arbitrary custom headers, and you also need CORS to allow custom headers). (2) Under Path versioning with paths: [\"/v1/bookings\"] and strip_path: true, Kong strips the entire matched prefix /v1/bookings and forwards / to the upstream unless service.url carries /bookings (http://bookings-v1:3001/bookings). Leaving strip_path: false in B forwards /v1/bookings to an upstream expecting /bookings (still 404!), and Host versioning actually INCREASES DNS/wildcard TLS/multi-origin CORS overhead rather than eliminating it. D throws away both caching and gateway-level stack isolation. B is the most tempting trap because turning off strip_path sounds like an easy fix for a missing path segment, yet it leaves /v1 attached so an upstream listening only on /bookings still returns 404.|||C đúng: (1) Với Header versioning, cả v1 lẫn v2 dùng chung đúng một URL GET /bookings. Nếu không đưa X-API-Version vào CẢ khoá cache của Kong (vary_headers) lẫn header phản hồi Vary (cho CDN/trình duyệt phía trước), bản ghi cache của v1 sẽ đầu độc client v2 (khiến A sai — proxy-cache không tự tách khoá theo header X-* tuỳ biến, đồng thời CORS cũng phải cho phép header này). (2) Với Path versioning dùng paths: [\"/v1/bookings\"] và strip_path: true, Kong cắt sạch cả cụm /v1/bookings và chuyển / sang upstream trừ phi service.url có sẵn /bookings (http://bookings-v1:3001/bookings). Tắt strip_path: false như B sẽ chuyển nguyên /v1/bookings tới service chỉ nghe /bookings (vẫn 404!), và Host versioning thực tế TĂNG chứ không giảm chi phí DNS/TLS/nhiều origin CORS. D thì vứt bỏ luôn cả cache lẫn lợi thế tách độc lập ở cổng. B là bẫy dễ nhầm nhất vì tắt strip_path nghe có vẻ khắc phục ngay lỗi bị mất /bookings, nhưng nó lại giữ luôn tiền tố /v1 khiến upstream chỉ đăng ký /bookings vẫn trả 404."
          },
          {
            "question": "Six months after launching /v2/bookings on kong:3.9 OSS, your team wants to retire /v1/bookings cleanly. During a security review, you also discover two alarming gaps: (1) a teammate plans to simply delete the bookings-v1 route from kong.yml on sunset day without prior warnings; (2) currently, key-auth and rate-limiting are attached only to the new bookings-v2 route, and the old bookings-v1 container still listens on an open port without firewall isolation even if the route were shut down. What is the right deprecation and security plan?|||Sáu tháng sau khi ra mắt /v2/bookings trên kong:3.9 OSS, đội bạn muốn ngừng hỗ trợ /v1/bookings gọn gàng. Khi rà soát bảo mật, bạn cũng phát hiện hai lỗ hổng đáng báo động: (1) một đồng đội định tới đúng ngày khai tử thì xoá thẳng route bookings-v1 khỏi kong.yml mà không báo trước; (2) hiện tại key-auth và rate-limiting mới chỉ gắn lên route bookings-v2 mới, còn container bookings-v1 cũ vẫn mở cổng chưa khoá tường lửa kể cả khi đóng route. Kế hoạch khai tử và bảo mật nào đúng chuẩn?",
            "options": [
              "Run 5-phase sunset at Kong: response-transformer (Deprecation/Sunset/Link) + consumer metrics, brownouts, request-termination 410 Gone with migration JSON, then shut down v1; enforce auth and rate-limiting uniformly against OWASP API9:2023 downgrades|||Chạy khai tử 5 giai đoạn ở Kong: response-transformer (Deprecation/Sunset/Link) + đo consumer, brownout, request-termination 410 Gone kèm JSON di cư, rồi tắt v1; áp xác thực và rate-limiting đồng nhất chống hạ cấp OWASP API9:2023",
              "Delete bookings-v1 from kong.yml on sunset day so Kong's default 404 Not Found tells partners the endpoint moved, leave key-auth only on /v2 so legacy scripts finish smoothly, and keep the bookings-v1 container running indefinitely as a read-only backup|||Xoá thẳng bookings-v1 khỏi kong.yml vào ngày khai tử để mã 404 Not Found mặc định của Kong báo đối tác endpoint đã dời chỗ, chỉ giữ key-auth ở /v2 để script cũ chạy nốt, và giữ container bookings-v1 chạy vô thời hạn làm bản dự phòng",
              "Edit bookings-v1's legacy Express code to inject Sunset headers and return 500 Internal Server Error after the deadline, drop rate-limiting on v1 so mobile apps retry faster, and rely solely on Kong's 410 plugin without closing the open v1 container port|||Sửa thẳng mã Express cũ của bookings-v1 để tự chèn header Sunset rồi trả 500 Internal Server Error sau hạn chót, gỡ rate-limiting trên v1 để app di động thử lại nhanh hơn, và chỉ dùng plugin 410 trên Kong mà không tắt cổng container v1",
              "Silently rewrite all incoming /v1/bookings requests to /v2/bookings in Kong via request-transformer so legacy mobile apps get v2's nested JSON without warnings or 410, and delete the old route from Git while leaving bookings-v1 alive in Docker Compose|||Âm thầm viết lại mọi request /v1/bookings sang /v2/bookings trong Kong bằng request-transformer để app cũ nhận thẳng JSON lồng nhau của v2 không cần cảnh báo hay 410, và xoá route cũ khỏi Git nhưng vẫn để bookings-v1 chạy trong Docker"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: retiring an API safely from Kong 3.9 OSS follows 5 phases without touching legacy v1 code: Parallel Run -> inject Deprecation, Sunset, and Link headers via response-transformer while measuring exactly which consumers still hit v1 -> notify owners and run scheduled brownouts ('scream test') -> replace forwarding with request-termination returning 410 Gone + a JSON body pointing to /v2 and migration docs (never simply delete the route into a vague 404 as in B, which makes partners think they mistyped a URL or hit a broken deploy like cuongthai.com's 02/07/2026 missing-route 404) -> completely shut down the old v1 container. Security-wise, leaving v1 without auth/rate-limiting (B, C) or leaving its container port open after 410 (C, D) enables OWASP API9:2023 Zombie API downgrade attacks where attackers bypass v2's protections via /v1 or hit the container directly. D silently feeds incompatible v2 JSON to v1 clients, breaking them without explanation. B is the most tempting trap because deleting a retired route from kong.yml looks tidy, yet it produces a confusing 404 and leaves the unprotected v1 container alive as a Zombie API.|||A đúng: ngừng hỗ trợ API chuẩn từ Kong 3.9 OSS đi theo 5 giai đoạn mà không cần đụng mã v1 cũ: Chạy song song -> chèn Deprecation, Sunset và Link bằng response-transformer đồng thời đo chính xác consumer nào còn gọi v1 -> nhắc đích danh và chạy brownout có lịch ('scream test') -> gắn plugin request-termination trả 410 Gone kèm JSON chỉ đường sang /v2 và tài liệu di cư (không xoá thẳng route thành 404 mơ hồ như B khiến đối tác tưởng gõ nhầm URL hoặc deploy sót route như sự cố 02/07/2026 trên cuongthai.com) -> tắt hẳn container v1 để giải phóng RAM và đóng cổng. Về bảo mật, bỏ lỏng xác thực/rate-limiting trên v1 (B, C) hay để container cũ mở cổng sau khi trả 410 (C, D) mở đường cho tấn công hạ cấp Zombie API theo OWASP API9:2023. D thì ép JSON v2 không tương thích về cho client v1 làm sập app mà không báo trước. B là bẫy dễ nhầm nhất vì xoá route cũ khỏi kong.yml trông có vẻ gọn sạch, nhưng lại trả 404 mơ hồ và để sống nguyên container v1 như một Zombie API."
          },
          {
            "question": "You want to roll out LabFlow's booking-service v2 to 5% of real traffic on kong:3.9 OSS. Two things go wrong when a junior engineer tries it: (1) pasting plugins: [{ name: canary, config: { percentage: 5 } }] from a blog into kong.yml fails to load on kong:3.9 OSS; (2) after switching to round-robin targets with weight 95 and 5, user student-nghia calls step 1 (GET /v1/slots -> v1), step 2 (POST /v1/bookings -> v2), and step 3 (GET /v1/bookings/123 -> v1), seeing inconsistent UI and fields across one checkout flow. What is the right kong:3.9 OSS setup?|||Bạn muốn phát hành booking-service v2 cho 5% lưu lượng thật trên kong:3.9 OSS. Hai vấn đề xảy ra khi một kỹ sư mới thử làm: (1) dán plugins: [{ name: canary, config: { percentage: 5 } }] từ blog vào kong.yml thì kong:3.9 OSS từ chối nạp; (2) sau khi đổi sang hai target chạy round-robin với trọng số 95 và 5, người dùng student-nghia gọi bước 1 (GET /v1/slots -> v1), bước 2 (POST /v1/bookings -> v2) rồi bước 3 (GET /v1/bookings/123 -> v1), khiến giao diện và trường dữ liệu nhảy qua lại trong cùng một luồng đặt phòng. Cấu hình chuẩn trên kong:3.9 OSS là gì?",
            "options": [
              "Upgrade the Docker tag from kong:3.9 to kong:3.9-alpine because the official canary plugin is only disabled in Debian builds, and keep round-robin weights 95:5 so every request is evenly randomized across v1 and v2 for better statistical sampling|||Đổi tag Docker từ kong:3.9 sang kong:3.9-alpine vì plugin canary chính thức chỉ bị tắt ở bản Debian, và giữ round-robin trọng số 95:5 để mỗi request nhảy ngẫu nhiên đều giữa v1 và v2 giúp lấy mẫu thống kê tốt hơn",
              "Keep the canary plugin name in kong.yml but switch Kong from DB-less to PostgreSQL mode so the plugin activates automatically, and fix student-nghia's flapping by putting a 5-second cache TTL in front of POST /v1/bookings|||Giữ nguyên tên plugin canary trong kong.yml nhưng chuyển Kong từ DB-less sang chế độ PostgreSQL để plugin tự bật, và sửa lỗi nhấp nháy của student-nghia bằng cách đặt cache 5 giây trước POST /v1/bookings",
              "Avoid Upstream Target weights completely because kong:3.9 OSS cannot split percentages; instead, run two separate Kong containers behind Nginx and use random client-side JavaScript Math.random() < 0.05 in the browser to pick between v1 and v2 URLs|||Tránh hẳn trọng số Target trên Upstream vì kong:3.9 OSS không chia được phần trăm; thay vào đó chạy hai container Kong riêng sau Nginx rồi dùng Math.random() < 0.05 ngay trong JavaScript trình duyệt để chọn ngẫu nhiên URL v1 hay v2",
              "The canary plugin is Enterprise-only; on kong:3.9 OSS, split traffic with Upstream Target weights (95:5 -> 75:25 -> 0:100) and turn on consistent-hashing on consumer (or verified X-User-Id) so each user stays sticky to one version|||Plugin canary thuộc bản Enterprise; trên kong:3.9 OSS, chia lưu lượng bằng trọng số Target trên Upstream (95:5 -> 75:25 -> 0:100) và bật consistent-hashing theo consumer (hoặc X-User-Id đã xác thực) để mỗi người dùng bám một phiên bản"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Kong's official canary plugin belongs to licensed Kong Enterprise (not OSS, regardless of Postgres mode in B — and Alpine images were dropped from Kong 3.4 onward, making A doubly wrong). On kong:3.9 OSS, weighted canary is implemented directly via Upstream Targets (e.g., v1 weight: 95, v2 weight: 5, then 75:25, then 0:100 — proving C wrong). However, plain weighted round-robin routes each individual request independently, causing multi-step workflows for the same user (student-nghia) to flap v1 -> v2 -> v1. Turning on algorithm: consistent-hashing with hash_on: consumer (or a gateway-verified X-User-Id header) keeps each user pinned consistently to one version at a fixed weight and minimizes churn via its Ketama ring when ramping weights (e.g., 95:5 -> 75:25), though redistributing ring points can still shift a small fraction of v2 users back to v1; if strict 0%-downgrade monotonicity is required, use threshold bucketing (hash(id) % 100 < pct) at the edge/BFF (and never cache POST writes as in B!). B is the most tempting trap because learners often assume DB-less mode is why the canary plugin failed to load, rather than knowing it is an Enterprise-only plugin.|||D đúng: plugin canary chính thức của Kong thuộc bản trả phí Kong Enterprise (không có trong bản OSS dù có chuyển sang PostgreSQL như B — và ảnh Alpine đã bị Kong bỏ từ bản 3.4, khiến A sai kép). Trên kong:3.9 OSS, canary theo phần trăm được làm trực tiếp bằng trọng số weight của Target trong Upstream (vd v1 weight: 95, v2 weight: 5 rồi nới lên 75:25 và 0:100 — khiến C sai). Tuy nhiên, round-robin theo trọng số phân bổ độc lập từng request riêng lẻ nên cùng một người dùng (student-nghia) sẽ bị nhảy v1 -> v2 -> v1 giữa chừng luồng nhiều bước. Bật algorithm: consistent-hashing theo hash_on: consumer (hoặc header X-User-Id đã xác thực ở cổng) giữ mỗi người dùng bám yên một phiên bản ở mức trọng số cố định và giảm xáo trộn nhờ vòng Ketama khi nới tỉ lệ (vd 95:5 -> 75:25), dù việc phân bổ lại điểm trên vòng vẫn có thể đẩy một phần nhỏ người dùng v2 tụt ngược về v1; nếu cần đơn điệu tuyệt đối 0% tụt ngược về v1 thì phải chia ngưỡng hash(id) % 100 < pct ở tầng edge/BFF (và tuyệt đối không cache lệnh POST như B!). B là bẫy dễ nhầm nhất vì người mới hay tưởng plugin canary bị từ chối là do đang chạy chế độ DB-less, thay vì biết nó là plugin riêng của bản Enterprise."
          },
          {
            "question": "Before opening booking-service v2 to 5% of public users on kong:3.9 OSS (DB-less), your team wants QA engineers to test v2 at 0% public blast radius using header X-Canary: true, and later perform an atomic Blue-Green cutover. During a security test, an external attacker sends curl -H \"X-Canary: true\" from the public Internet and reaches unreleased v2 features (bypassing beta controls). Meanwhile, after switching Blue -> Green, the team wonders whether to restart Kong workers and whether to leave old Blue reachable forever. Which design handles all three safely?|||Trước khi mở booking-service v2 cho 5% người dùng thật trên kong:3.9 OSS (DB-less), đội bạn muốn đội QA kiểm thử v2 với 0% ảnh hưởng công khai bằng header X-Canary: true, rồi sau đó chuyển mạch Blue-Green nguyên tử. Lúc kiểm thử bảo mật, một kẻ tấn công từ Internet gửi curl -H \"X-Canary: true\" và lẻn thẳng vào tính năng v2 chưa công bố. Đồng thời, sau khi cắt từ Blue sang Green, cả đội phân vân có cần khởi động lại worker Kong không và có nên giữ tuyến Blue cũ mở mãi không. Thiết kế nào xử lý an toàn cả ba?",
            "options": [
              "Keep the X-Canary: true route open to the public Internet so QA can test from home Wi-Fi without VPN, switch Blue -> Green by running docker kill on Kong to drop all connections cleanly, and leave old Blue open permanently on /blue-backup for instant future debugging|||Mở công khai route X-Canary: true ra Internet để QA thử từ Wi-Fi nhà không cần VPN, chuyển Blue -> Green bằng cách chạy docker kill vào Kong để ngắt gọn mọi kết nối, và giữ Blue cũ mở vĩnh viễn tại /blue-backup để tiện gỡ lỗi về sau",
              "Match X-Canary: true + paths (higher Kong route priority), strip untrusted X-Canary at the proxy/CDN before Kong or lock QA via ip-restriction/ACL; swap Blue -> Green atomically via DB-less POST /config (with draining) and shut down old Blue after soak|||Khớp X-Canary: true + paths (độ ưu tiên Route cao hơn), xoá X-Canary không tin cậy tại proxy/CDN trước Kong hoặc khoá QA bằng ip-restriction/ACL; tráo Blue -> Green nguyên tử qua DB-less POST /config (rút cạn êm) và tắt hẳn Blue cũ sau cửa sổ theo dõi",
              "Give the QA route only paths: [\"/v1/bookings\"] with no headers matcher so attackers cannot guess the header name, run Blue -> Green by editing the single running container's code in place over SSH, and keep both Blue and Green active at 50:50 forever after release|||Chỉ khai báo paths: [\"/v1/bookings\"] cho route QA mà không khớp headers để kẻ tấn công không đoán được tên header, chạy Blue -> Green bằng cách SSH sửa mã trực tiếp trong container đang chạy, và giữ Blue lẫn Green chia 50:50 mãi sau khi phát hành",
              "Rely solely on CORS Access-Control-Allow-Headers to stop curl -H \"X-Canary: true\" from the Internet, expose Kong's Admin API (port 8001) publicly so QA can POST /config directly from their laptops, and never drain in-flight requests on Blue during cutover|||Chỉ cần dùng CORS Access-Control-Allow-Headers để chặn lệnh curl -H \"X-Canary: true\" từ Internet, mở công khai Admin API (cổng 8001) của Kong để QA tự gọi POST /config từ laptop, và không cần chờ request đang chạy dở trên Blue kết thúc lúc chuyển mạch"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: (1) In Kong, a route matching both headers (X-Canary: true) and paths has higher priority than a paths-only route, letting QA test v2 with 0% impact on regular traffic — BUT a raw client header from the public Internet is UNTRUSTED input (OWASP API8:2023). Because Kong's Route matching (headers: { X-Canary: [\"true\"] }) runs BEFORE the plugin access phase, Kong's own request-transformer plugin CANNOT strip X-Canary before Kong misroutes the request to QA. Instead, strip untrusted X-Canary at the reverse proxy/CDN standing IN FRONT OF Kong (e.g., Nginx/Cloudflare), split the QA route onto a separate internal listener, or guard the QA route directly with ip-restriction (office/VPN CIDR) or key-auth + acl (CORS in D is enforced only by browsers, never by curl!). (2) In Kong DB-less mode, swapping Blue -> Green via POST /config (or deck gateway sync) updates routing atomically in memory without restarting Kong workers (unlike docker kill in A), allowing in-flight requests on Blue to finish cleanly (graceful draining) while new requests go to Green. (3) Never expose Admin API :8001 publicly (D), and always shut down old Blue once the post-release soak window passes so an unpatched legacy deployment does not linger as an OWASP API9:2023 Zombie API (making A wrong). D is the most tempting trap because beginners frequently overestimate CORS (thinking it blocks curl) or forget that Admin API port 8001 must stay locked to 127.0.0.1/private networks.|||B đúng: (1) Trong Kong, route khớp cả headers (X-Canary: true) lẫn paths có độ ưu tiên cao hơn route chỉ có paths, cho phép QA thử v2 với 0% ảnh hưởng người dùng thật — NHƯNG mọi header từ Internet đều KHÔNG TIN CẬY (OWASP API8:2023). Do bước khớp Route (headers: { X-Canary: [\"true\"] }) của Kong chạy TRƯỚC pha plugin access, plugin request-transformer của chính Kong KHÔNG thể xoá X-Canary trước khi Kong định tuyến nhầm vào route QA. Thay vào đó, phải xoá X-Canary không tin cậy tại reverse proxy/CDN đứng TRƯỚC Kong (như Nginx/Cloudflare), tách route QA sang listener nội bộ riêng, hoặc khoá trực tiếp route QA bằng ip-restriction (dải VPN/văn phòng) hay key-auth + acl (CORS ở D chỉ trình duyệt tuân theo, không chặn được curl!). (2) Ở chế độ Kong DB-less, tráo Blue -> Green qua POST /config (hoặc deck gateway sync) cập nhật định tuyến nguyên tử trong bộ nhớ mà không cần khởi động lại worker Kong (trái với docker kill ở A), giúp request đang chạy dở trên Blue kết thúc êm (graceful draining) trong khi request mới đi sang Green. (3) Không bao giờ mở công khai Admin API :8001 (D), và luôn tắt hẳn Blue cũ sau hết cửa sổ theo dõi để tránh để lại bản cũ không vá bảo mật thành Zombie API theo OWASP API9:2023 (khiến A sai). D là bẫy dễ nhầm nhất vì người mới hay đánh giá quá cao CORS (tưởng CORS chặn được curl) hoặc quên rằng Admin API cổng 8001 phải khoá chặt nội bộ."
          },
          {
            "question": "You open booking-service v2 to 5% of traffic on kong:3.9 OSS. Two serious traps hit during the rollout: (1) v2 actually fails 50% of its requests with HTTP 500, while v1 (95% of traffic) has 0% 5xx — yet your team's alert watches ONLY overall route 5xx > 5%, which reads just 2.50% and stays green; (2) when someone finally spots the bug and tries an instant gateway rollback (setting v2 weight back to 0), v1 immediately starts throwing 500 errors too because the v2 deploy script had just run ALTER TABLE bookings DROP COLUMN legacy_room_name in the shared PostgreSQL database. What prevents both failures?|||Bạn mở booking-service v2 cho 5% lưu lượng trên kong:3.9 OSS. Hai cú bẫy nặng xảy ra trong lúc phát hành: (1) thực tế v2 đang lỗi HTTP 500 tới 50% số request của nó, trong khi v1 (95% lưu lượng) có 0% lỗi 5xx — nhưng cảnh báo của đội CHỈ nhìn tổng 5xx cả route > 5%, nên đồng hồ chỉ báo 2,50% và vẫn xanh rì; (2) khi có người phát hiện ra và bấm quay lui tức thì ở gateway (đặt weight v2 về 0), v1 lập tức văng lỗi 500 theo vì script deploy v2 vừa chạy ALTER TABLE bookings DROP COLUMN legacy_room_name trên PostgreSQL dùng chung. Cách nào ngăn chặn trọn cả hai?",
            "options": [
              "Raise the canary share immediately from 5% to 50% whenever you deploy so a 50% v2 bug crosses the 5% overall route threshold quickly, and always run DROP COLUMN before starting v2 containers so PostgreSQL stays free of unused columns|||Nâng ngay tỉ lệ canary từ 5% lên 50% ngay lúc mới phát hành để lỗi 50% của v2 nhanh vượt ngưỡng 5% tổng route, và luôn chạy DROP COLUMN trước khi bật container v2 để PostgreSQL không dư cột cũ",
              "Lower the overall route alert to 5xx > 0.1% without separating v1 and v2 or setting a minimum sample count, and restore instant gateway rollback by copying the entire PostgreSQL database into a separate instance during every canary deployment|||Hạ cảnh báo tổng toàn route xuống 5xx > 0,1% mà không tách v1 với v2 hay đặt sàn số mẫu tối thiểu, và khôi phục khả năng quay lui ở gateway bằng cách nhân đôi toàn bộ cơ sở dữ liệu PostgreSQL thành hai cụm riêng cho mỗi đợt canary",
              "Compare v2 vs. v1 metrics separately (per-target 5xx and p95 with a minimum sample floor) to trigger automatic rollback (v2 weight: 0), and use Expand-and-Contract DB migrations (only DROP old columns in a later release after v1 is retired)|||So riêng chỉ số v2 với nền v1 (5xx và p95 theo từng target kèm sàn mẫu tối thiểu) để tự quay lui (v2 weight: 0), và dùng migration Expand-and-Contract (chỉ DROP cột cũ ở đợt phát hành sau khi v1 đã tắt hoàn toàn)",
              "Keep watching overall route 5xx because 2.50% is acceptable business impact during a 5% canary, and when v1 crashes after rollback, fix it by leaving v2 at 100% traffic while debugging the 50% 500 rate directly in production|||Tiếp tục chỉ theo dõi tổng 5xx cả route vì 2,50% là mức ảnh hưởng chấp nhận được khi chạy canary 5%, và khi v1 sập sau lúc quay lui thì cứ đẩy v2 lên 100% lưu lượng rồi sửa lỗi 50% 500 ngay trên production"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) The dilution math of a 5% canary means 95% healthy v1 traffic buries a catastrophic 50% v2 failure behind 0.05 x 50% = 2.50% overall route 5xx! Starting at 50% (A) defeats the entire purpose of limiting blast radius, and lowering an unsplit aggregate threshold to 0.1% without a sample floor (B) causes constant false alarms from v1 noise. Always compare v2 vs. v1 metrics SEPARATELY (both 5xx error rate and p95 latency) with a minimum sample floor before deciding to promote or auto-rollback (v2 weight: 0). (2) Gateway rollback takes < 1 second ONLY when shared state (PostgreSQL schema, Redis key format) stays backward-compatible with v1 — just like cuongthai.com's 03/07/2026 500 outage when schema and image drifted out of sync. Expand-and-Contract splits breaking changes across releases: Expand (add nullable new column, dual-write), migrate/backfill, switch reads to v2, and Contract (DROP COLUMN) ONLY in a later release after v1 is 100% retired (duplicating an entire live DB per canary in B splits writes and causes data divergence). B is the most tempting trap because lowering the global threshold to 0.1% sounds strict, yet without per-version breakdown and Expand-and-Contract, you still suffer false pages and still cannot roll back safely.|||C đúng: (1) Theo toán pha loãng của canary 5%, 95% lưu lượng v1 khoẻ mạnh sẽ che lấp một bản v2 hỏng nặng 50% đằng sau con số tổng 0,05 × 50% = 2,50% 5xx cả route! Mở thẳng 50% (A) phá vỡ mục tiêu thu hẹp bán kính ảnh hưởng, còn hạ ngưỡng tổng xuống 0,1% mà không tách phiên bản hay đặt sàn mẫu (B) sẽ gây báo giả liên miên từ tạp âm của v1. Luôn so RIÊNG chỉ số v2 với nền v1 (cả 5xx lẫn p95) kèm sàn số mẫu tối thiểu để quyết định nới hay tự động quay lui (v2 weight: 0). (2) Quay lui ở gateway chỉ mất dưới 1 giây KHI trạng thái dùng chung (lược đồ PostgreSQL, định dạng khoá Redis) còn tương thích ngược với v1 — giống bài học sự cố 500 ngày 03/07/2026 trên cuongthai.com khi schema lệch ảnh mới. Expand-and-Contract tách thay đổi phá vỡ qua nhiều đợt: Expand (thêm cột mới cho phép null, ghi song song), đồng bộ dữ liệu, chuyển đọc sang v2, và chỉ Contract (DROP COLUMN) ở đợt phát hành sau khi v1 đã tắt sạch 100% (tách đôi CSDL sống như B sẽ làm phân mảnh dữ liệu ghi). B là bẫy dễ nhầm nhất vì hạ ngưỡng tổng xuống 0,1% nghe có vẻ gắt, nhưng không tách v1/v2 và không làm Expand-and-Contract thì vừa báo giả vừa vẫn gãy đường quay lui."
          },
          {
            "question": "Two resilience bugs strike LabFlow's gateway at peak time: (1) ai-recommend-svc slows down to 900 ms (gray failure) and eats up all 6 shared concurrency slots at the gateway, causing the completely healthy core bookings-svc (15 ms) to fail 100% of incoming requests; (2) on POST /v1/bookings behind kong:3.9 OSS, read_timeout is 500 ms while the mobile BFF/custom proxy blindly retries 2x on HTTP 504 without an Idempotency-Key (and Kong's service.retries is also left at 2, leaving the write route exposed if non_idempotent is enabled in proxy_next_upstream) — when Target 1 commits the booking to PostgreSQL in 600 ms (just past the 500 ms read_timeout), 2 automatic retries hit the write service and create 3 duplicate bookings for one student click. What fixes both?|||Hai lỗi chịu lỗi cùng đập vào gateway của LabFlow lúc cao điểm: (1) ai-recommend-svc bị chậm còn 900 ms (hỏng xám — gray failure) và ngậm kín cả 6 khe xử lý đồng thời dùng chung tại cổng, khiến tuyến lõi bookings-svc đang hoàn toàn khoẻ mạnh (15 ms) bị lỗi 100% request mới; (2) trên POST /v1/bookings sau kong:3.9 OSS, read_timeout đặt 500 ms trong khi BFF di động/proxy tự viết bắn lại mù 2 lần khi gặp HTTP 504 mà không gửi Idempotency-Key (đồng thời service.retries trên Kong cũng để bằng 2, hở sườn nếu ai đó bật nhầm non_idempotent trong proxy_next_upstream) — khi Target 1 ghi xong đơn vào PostgreSQL mất 600 ms (vừa vượt mốc read_timeout 500 ms), 2 lượt thử lại tự động đập tiếp vào tuyến ghi và đẻ ra 3 đơn đặt phòng trùng chỉ từ một cú bấm của sinh viên. Cách sửa nào đúng cho cả hai?",
            "options": [
              "Isolate ai-recommend-svc with its own Bulkhead concurrency pool and short timeout so it cannot starve bookings-svc; stop blind POST retries on 504, enforce Idempotency-Key at the backend, and set retries: 0 on Kong write services (keep retries + Retry Budget for idempotent GET reads)|||Cô lập ai-recommend-svc bằng nhóm khe đồng thời (Bulkhead) riêng kèm timeout ngắn để không bỏ đói bookings-svc; chặn bắn lại POST mù khi gặp 504, bắt buộc Idempotency-Key ở backend và đặt retries: 0 cho service ghi trên Kong (chỉ giữ retries + Retry Budget cho tuyến đọc GET idempotent)",
              "Raise the gateway's read_timeout from 500 ms to 150 s (above Cloudflare's ~100–125 s limit) and increase shared concurrency slots to unlimited so ai-recommend-svc never fills the pool, while enabling non_idempotent and raising retries to 5 on POST /v1/bookings to guarantee every click succeeds|||Tăng read_timeout của gateway từ 500 ms lên 150 giây (cao hơn ngưỡng ~100–125 giây của Cloudflare) và bỏ giới hạn khe xử lý dùng chung để ai-recommend-svc không làm đầy nhóm, đồng thời bật non_idempotent và tăng retries lên 5 trên POST /v1/bookings để đảm bảo cú bấm nào cũng thành công",
              "Keep one shared pool for all services because a slow upstream is always less dangerous than a dead upstream, and rely on Kong's service.retries to sleep with exponential backoff + jitter before resending POST /v1/bookings after Target 1 rolls back the PostgreSQL write automatically|||Giữ một nhóm khe dùng chung cho mọi service vì upstream chậm luôn ít nguy hiểm hơn upstream chết hẳn, và dựa vào service.retries của Kong tự ngủ theo exponential backoff + jitter trước khi gửi lại POST /v1/bookings sau khi Target 1 tự động rollback giao dịch PostgreSQL",
              "Set retries: 0 on every GET route as well so Kong never fails over a read when one container crashes, and solve the slow ai-recommend-svc starvation by removing all timeouts on bookings-svc so core requests can wait indefinitely in the same shared queue without ever returning 504|||Đặt retries: 0 cho luôn cả mọi tuyến GET để Kong không bao giờ chuyển tải khi một container đọc bị sập, và xử lý nạn ai-recommend-svc chiếm khe bằng cách bỏ hết timeout trên bookings-svc để request lõi đứng chờ vô hạn trong cùng hàng đợi dùng chung mà không bao giờ trả 504"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (1) A slow service (gray failure) is MORE dangerous than a dead service that fails fast in 1 ms (making C wrong), because slow requests hold shared threads/sockets for hundreds of milliseconds and starve healthy core routes (cascading failure). Bulkhead isolation gives secondary routes (ai-recommend-svc) their own capped concurrency pool and strict short timeout, keeping bookings-svc healthy. Note that kong:3.9 OSS has no built-in Bulkhead plugin to cap concurrent connections per route (rate-limiting only counts requests per time window), so Bulkhead concurrency limits are enforced via Nginx/OpenResty limit_conn or a dedicated semaphore/pool in the BFF/application. Raising timeouts to 150 s above Cloudflare's ~100–125 s 524 ceiling (B) or removing timeouts (D) only holds sockets longer and accelerates collapse. (2) Under the hood, Kong/Nginx (proxy_next_upstream) by default does NOT retry POST/PATCH once the request has been sent to upstream even when service.retries: 2 and read_timeout fires — unless someone explicitly adds non_idempotent to KONG_NGINX_PROXY_PROXY_NEXT_UPSTREAM (making B's non_idempotent + retries: 5 catastrophic!). In real incidents, duplicate bookings after a 504 come from a client SDK, BFF, or custom proxy blindly retrying POST on 504 without an Idempotency-Key (or from mistakenly enabling non_idempotent), while Kong's service.retries jumps immediately to the next target (no exponential backoff + jitter) and a read_timeout never rolls back a running DB write (making C doubly wrong). Split read and write services in Kong: stop blind client/BFF POST retries on 504, enforce Idempotency-Key at the backend, set retries: 0 on Kong write services as defense in depth (blocking pre-send retries and guarding against non_idempotent overrides), and reserve retries (plus a 10%–20% Retry Budget) strictly for idempotent reads across multiple replicas. C is the most tempting trap because developers often confuse Kong's immediate target-failover retries with client-side exponential backoff libraries.|||A đúng: (1) Một service chạy chậm (hỏng xám — gray failure) NGUY HIỂM HƠN service chết hẳn báo lỗi ngay trong 1 ms (khiến C sai), vì request chậm ngậm kín luồng/socket dùng chung hàng trăm mili-giây và bỏ đói các tuyến lõi khoẻ mạnh (hỏng dây chuyền). Vách ngăn (Bulkhead) cấp cho tuyến phụ (ai-recommend-svc) một nhóm khe đồng thời có trần riêng kèm timeout ngắn, bảo vệ trọn vẹn bookings-svc. Lưu ý rằng kong:3.9 OSS không có plugin Bulkhead tích hợp để giới hạn số kết nối đồng thời theo route (rate-limiting chỉ đếm lượt theo cửa sổ thời gian), nên vách ngăn Bulkhead được thực hiện qua chỉ thị limit_conn ở tầng Nginx/OpenResty hoặc semaphore/pool riêng trong BFF/ứng dụng. Kéo timeout lên 150 giây vượt trần 524 ~100–125 giây của Cloudflare (B) hay bỏ hết timeout (D) chỉ làm giữ socket lâu hơn và sập nhanh hơn. (2) Bên dưới, Kong/Nginx (proxy_next_upstream) mặc định KHÔNG retry POST/PATCH sau khi đã gửi request sang upstream kể cả khi service.retries: 2 và vượt read_timeout — trừ phi ai đó chủ động thêm non_idempotent vào KONG_NGINX_PROXY_PROXY_NEXT_UPSTREAM (khiến việc bật non_idempotent + retries: 5 ở B thành thảm hoạ!). Trong thực tế, đơn trùng sau 504 đến từ client SDK, BFF hoặc proxy tự viết bắn lại mù POST khi gặp 504 mà thiếu Idempotency-Key (hoặc do bật nhầm non_idempotent), còn service.retries của Kong nhảy ngay lập tức sang target kế tiếp (không ngủ exponential backoff + jitter) và read_timeout không hề rollback giao dịch DB đang ghi (khiến C sai kép). Hãy tách service đọc và ghi trong Kong: chặn bắn lại POST mù sau 504, bắt buộc Idempotency-Key ở backend, đặt retries: 0 cho tuyến ghi trên Kong làm lớp phòng thủ chiều sâu (chặn retry trước khi gửi và ngừa bật nhầm non_idempotent), và chỉ bật retries (kèm Retry Budget 10%–20%) cho tuyến đọc idempotent có nhiều bản sao. C là bẫy dễ nhầm nhất vì lập trình viên hay nhầm cơ chế nhảy target ngay lập tức của Kong với thư viện retry ngủ lùi dần ở phía client."
          },
          {
            "question": "You want circuit breaking on kong:3.9 OSS for rooms-upstream (2 replicas). Three mistakes appear in a PR review: (1) the PR adds plugins: [{ name: circuit-breaker, config: { fallback_json: ... } }] to kong.yml; (2) the author configures upstreams[].healthchecks.passive (tripping after 3 failures) WITHOUT configuring healthchecks.active; (3) unhealthy.http_statuses includes [400, 404, 500, 502, 503, 504], and during load testing a bot requesting /v1/rooms/nonexistent-id triggers 404s that eject both healthy replicas from the upstream! Which fix is right?|||Bạn muốn bật cơ chế cầu dao ngắt mạch trên kong:3.9 OSS cho rooms-upstream (2 bản sao). Ba lỗi lộ ra lúc review PR: (1) PR thêm plugins: [{ name: circuit-breaker, config: { fallback_json: ... } }] vào kong.yml; (2) tác giả cấu hình upstreams[].healthchecks.passive (ngắt sau 3 lỗi) nhưng KHÔNG cấu hình healthchecks.active; (3) unhealthy.http_statuses liệt kê [400, 404, 500, 502, 503, 504], và khi kiểm tải có bot gọi /v1/rooms/nonexistent-id gây loạt lỗi 404 làm Kong loại sạch cả hai bản sao đang hoàn toàn khoẻ mạnh khỏi upstream! Bộ cách sửa nào đúng?",
            "options": [
              "Keep the circuit-breaker plugin name and passive-only config (Kong automatically moves evicted targets back to HEALTHY after 30 seconds without active probes), and keep 400/404 in unhealthy.http_statuses so broken client URLs trip the breaker faster|||Giữ nguyên tên plugin circuit-breaker và cấu hình chỉ bật passive (Kong tự động đưa target bị loại về lại HEALTHY sau 30 giây mà không cần dò active), đồng thời giữ 400/404 trong unhealthy.http_statuses để URL sai từ client làm cầu dao nhảy nhanh hơn",
              "Drop the nonexistent OSS circuit-breaker plugin (business fallback belongs in BFF/app); pair Passive Health Check (fast trip) with Active /healthz probes (auto-recovery); and count only 5xx/timeouts/TCP — never 400/404 — to stop poisoning|||Bỏ plugin circuit-breaker không tồn tại trên OSS (JSON fallback nằm ở BFF/app); ghép Passive Health Check (ngắt nhanh) với Active dò /healthz (tự hồi phục); và chỉ tính lỗi 5xx/timeout/TCP — bỏ 400/404 — để chặn đầu độc cầu dao",
              "Disable Passive Health Check completely because it cannot detect real traffic failures, rely exclusively on Active Health Check polling /healthz every 60 seconds, and keep 404 in unhealthy.http_statuses so missing room IDs isolate failing database shards|||Tắt hẳn Passive Health Check vì nó không phát hiện được lỗi từ lưu lượng thật, chỉ dùng duy nhất Active Health Check dò /healthz mỗi 60 giây, và giữ 404 trong unhealthy.http_statuses để mã phòng không tồn tại giúp cô lập shard CSDL lỗi",
              "Keep 400 and 404 in unhealthy.http_statuses so Kong blocks bot scanners via circuit breaking, remove Active Health Check to save HTTP overhead on /healthz, and skip the Half-Open state so an Open breaker flips straight back to 100% Closed on the first retry|||Giữ 400 và 404 trong unhealthy.http_statuses để Kong chặn bot quét bằng cầu dao, bỏ Active Health Check để tiết kiệm tải gọi /healthz, và bỏ trạng thái Nửa mở (Half-Open) để cầu dao Mở gạt thẳng về Đóng 100% ngay lượt thử đầu tiên"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: (1) kong:3.9 OSS has NO built-in circuit-breaker plugin that synthesizes custom fallback JSON (making A wrong) — upstream-level circuit breaking in Kong OSS is built from Upstream Health Checks, while rich fallback JSON belongs in the BFF/application (or request-termination for an emergency static cutover). (2) Passive Health Check watches live traffic and trips immediately on failures (unlike a slow 60s-only active poll in C), BUT if you enable Passive WITHOUT Active Health Check, once Kong marks a target UNHEALTHY and stops sending it live traffic, NOTHING ever probes that target again — so a container with a brief 10-second hiccup stays evicted FOREVER (making A and D wrong!). Always pair Passive (fast open) with Active (/healthz probe acting like Half-Open recovery). (3) Including 400 or 404 in unhealthy.http_statuses allows Circuit-Breaker Poisoning (OWASP API4:2023): an attacker sending a handful of bad IDs triggers 404s and knocks healthy servers offline! Only count system faults (5xx, timeouts, TCP failures) toward tripping the breaker (and skipping Half-Open in D risks slamming a barely recovering service with 100% traffic immediately). A is the most tempting trap because many engineers assume Kong's passive health check has a built-in auto-recovery timer even when active health checks are turned off.|||B đúng: (1) kong:3.9 OSS KHÔNG có plugin circuit-breaker nào tự sinh JSON dự phòng theo nghiệp vụ (khiến A sai) — cầu dao tầng upstream của Kong OSS nằm ở Health Check của Upstream, còn JSON dự phòng giàu ngữ cảnh thuộc tầng BFF/ứng dụng (hoặc plugin request-termination cho công tắc cắt khẩn cấp). (2) Passive Health Check quan sát lưu lượng thật để ngắt ngay khi lỗi nổ ra (nhanh hơn nhiều so với chỉ dò active 60 giây ở C), NHƯNG nếu bật Passive mà QUÊN Active Health Check, một khi Kong đánh dấu target là UNHEALTHY và ngừng đẩy traffic vào nó thì KHÔNG CÒN GÌ gọi thử lại nữa — một container chỉ nghẽn 10 giây sẽ nằm ngoài vòng xoay VĨNH VIỄN (khiến A và D sai!). Luôn đi cặp Passive (mở nhanh) với Active (dò /healthz đóng vai hồi phục kiểu Half-Open). (3) Đưa 400 hay 404 vào unhealthy.http_statuses mở cửa cho đòn Đầu độc cầu dao (Circuit-Breaker Poisoning, OWASP API4:2023): kẻ xấu chỉ cần gửi vài ID rác gây 404 là đánh sập sạch máy chủ khoẻ! Chỉ tính lỗi hệ thống (5xx, timeout, lỗi TCP) vào ngưỡng ngắt mạch (và bỏ trạng thái Half-Open như D dễ dội thẳng 100% tải vào service vừa gượng dậy). A là bẫy dễ nhầm nhất vì nhiều kỹ sư tưởng nhầm passive health check của Kong tự có đồng hồ hẹn giờ hồi phục kể cả khi tắt active health check."
          },
          {
            "question": "During a partial outage at LabFlow, two dependencies fail at once: (1) ai-recommend-svc (non-critical room suggestions) is down while core GET /v1/rooms and POST /v1/bookings are still reachable; (2) an hour later, PostgreSQL behind POST /v1/bookings freezes, and bookings-svc also hangs when calling an internal payment-svc over the private network (East–West). A teammate proposes returning HTTP 200 {\"ok\":true, \"bookingId\":\"temp\"} for failed POST /v1/bookings without any degraded header so Grafana stays \"100% 200 OK\", and assumes Kong's gateway circuit breaker will automatically trip the internal bookings-svc -> payment-svc call. What is the right graceful degradation and architecture decision?|||Trong một sự cố cục bộ ở LabFlow, hai thành phần phụ thuộc cùng gặp nạn: (1) ai-recommend-svc (gợi ý phòng phụ trợ) chết hẳn trong khi tuyến lõi GET /v1/rooms và POST /v1/bookings vẫn chạy được; (2) một giờ sau, PostgreSQL phía sau POST /v1/bookings bị treo, và bookings-svc cũng bị treo khi gọi nội bộ sang payment-svc trong mạng riêng (Đông–Tây). Một đồng đội đề xuất trả HTTP 200 {\"ok\":true, \"bookingId\":\"temp\"} cho các lệnh POST /v1/bookings bị lỗi mà không gắn header đánh dấu xuống cấp để Grafana vẫn xanh rì \"100% 200 OK\", đồng thời cho rằng cầu dao của Kong sẽ tự động ngắt luôn cuộc gọi nội bộ bookings-svc -> payment-svc. Quyết định xuống cấp nhẹ nhàng và kiến trúc nào đúng?",
            "options": [
              "Return HTTP 200 {\"ok\":true} on failed POST /v1/bookings so students see no error banner, keep X-Degraded headers off to avoid cluttering logs, and configure Kong's upstream passive health check to automatically intercept internal bookings-svc -> payment-svc TCP calls|||Trả HTTP 200 {\"ok\":true} cho lệnh POST /v1/bookings bị lỗi để sinh viên không thấy thông báo đỏ, tắt header X-Degraded cho log gọn sạch, và cấu hình passive health check của Kong tự động chặn giùm cuộc gọi TCP nội bộ bookings-svc -> payment-svc",
              "Shut down the entire LabFlow site with 503 whenever ai-recommend-svc fails so users never see partial pages, return Static Default 200 JSON for failed POST /v1/bookings writes, and move all East–West database queries onto Kong's public proxy port 8000|||Tắt toàn bộ trang LabFlow bằng 503 mỗi khi ai-recommend-svc chết để người dùng không thấy trang thiếu khung, trả Static Default 200 JSON cho lệnh ghi POST /v1/bookings bị lỗi, và đẩy toàn bộ truy vấn CSDL Đông–Tây đi qua cổng proxy công khai 8000 của Kong",
              "Use Stale Cache for POST /v1/bookings so students receive someone else's cached booking confirmation during a DB freeze, return 503 on GET /v1/rooms whenever ai-recommend-svc is down, and disable monitoring on fallback responses since 200 OK guarantees full health|||Dùng Stale Cache cho POST /v1/bookings để sinh viên nhận lại xác nhận đặt phòng đã cache của người khác lúc CSDL treo, trả 503 cho GET /v1/rooms mỗi khi ai-recommend-svc chết, và tắt giám sát phản hồi dự phòng vì 200 OK đã đảm bảo hệ thống khoẻ mạnh",
              "Degrade side reads (Default JSON / request-termination / Stale Cache) marked with X-Degraded + a metric; return honest Fail-Fast 503 + Retry-After on failed POST writes; and place East–West timeouts/breakers inside services, not Kong|||Xuống cấp tuyến đọc phụ (Default JSON / request-termination / Stale Cache) gắn X-Degraded + metric; trả Fail-Fast 503 + Retry-After trung thực khi POST lỗi; và đặt timeout/cầu dao Đông–Tây trong chính service, không phải ở Kong"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: (1) Graceful degradation matches the fallback to business criticality — non-critical reads like ai-recommend-svc degrade to Static Default JSON (or a Kong request-termination kill-switch) and reference reads can serve Stale Cache so core booking stays alive (never take down the whole site over a side widget as in B, nor serve Stale Cache for writes as in C). (2) NEVER lie with HTTP 200 OK on a failed core write like POST /v1/bookings (A, B): students would believe their lab room is booked and show up to a locked door. Return an honest Fail-Fast 503 + Retry-After, AND always tag degraded 200 read responses with X-Degraded / X-Fallback-Source plus a dedicated Prometheus counter so Grafana never stays misleadingly '100% green' for days (making A and C wrong). (3) Architecture boundary: Kong sits at the North–South front door between external clients and backend entry points; it CANNOT see or trip East–West internal calls from bookings-svc to payment-svc or PostgreSQL (making A wrong, and routing DB queries over public port 8000 in B is an anti-pattern). East–West resilience belongs inside the services (or a service mesh), covered further in Distributed Systems. A is the most tempting trap because keeping a '100% 200 OK' dashboard and assuming the gateway shields internal service-to-service hops are two of the most common misconceptions in microservice operations.|||D đúng: (1) Xuống cấp nhẹ nhàng phải khớp mức quan trọng nghiệp vụ — tuyến đọc phụ như ai-recommend-svc xuống cấp về Static Default JSON (hoặc công tắc request-termination ở Kong) và tuyến đọc tham chiếu có thể trả Stale Cache để việc đặt phòng lõi vẫn sống (không sập cả trang vì khung phụ như B, cũng không dùng Stale Cache cho lệnh ghi như C). (2) TUYỆT ĐỐI không nói dối bằng HTTP 200 OK khi lệnh ghi lõi POST /v1/bookings thất bại (A, B): sinh viên tưởng đã đặt được phòng rồi hôm sau tới đứng trước cửa khoá. Phải trả Fail-Fast 503 + Retry-After trung thực, ĐỒNG THỜI gắn header X-Degraded / X-Fallback-Source cùng một bộ đếm Prometheus riêng cho mọi phản hồi đọc xuống cấp để bảng Grafana không xanh rì giả tạo nhiều ngày liền (khiến A và C sai). (3) Ranh giới kiến trúc: Kong chỉ canh cửa Bắc–Nam giữa client bên ngoài với các điểm vào backend; nó KHÔNG nhìn thấy hay ngắt được cuộc gọi nội bộ Đông–Tây từ bookings-svc sang payment-svc hay PostgreSQL (khiến A sai, còn đẩy truy vấn CSDL qua cổng công khai 8000 ở B là phản mẫu). Chịu lỗi Đông–Tây phải nằm trong chính service (hoặc service mesh), sẽ học kỹ tiếp ở khoá Distributed Systems. A là bẫy dễ nhầm nhất vì giữ dashboard '100% 200 OK' và tưởng gateway tự che chắn luôn các chặng nội bộ giữa microservice là hai hiểu lầm phổ biến nhất khi vận hành hệ phân tán."
          }
        ]
      },
    },
  ],
};
