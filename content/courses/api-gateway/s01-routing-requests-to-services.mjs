/**
 * api-gateway — Chapter 1 — Routing requests to services / Chương 1 — Chia đường request tới service
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-api-gateway/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-27T17:17. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 1 — Routing requests to services|||Chương 1 — Chia đường request tới service",
  description: "Service, route, upstream — nền của mọi gateway.",
  lessons: [
    {
      title: "1.1 — Services and routes|||1.1 — Service và route",
      slug: "api-gateway-1-1-service-route",
      type: "LESSON",
      isFreePreview: true,
      description: "Tách bạch Service và Route trong Kong Gateway 3.9: khớp request theo path (prefix và regex ~), host, method, header theo luật AND/OR, nắm vững strip_path và preserve_host, hiểu thứ tự ưu tiên route và phòng chống bẫy định tuyến.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.1 · Routing Requests to Services</span>
<h2>Separating Services from Routes lets one front desk steer every request by path, host, method and header</h2>
<p class="lead">At the end of Section 0 you launched a local Kong 3.9 gateway and fixed your first routing bugs. Now Chapter 1 opens the engine hood on <strong>how a gateway actually decides where every incoming HTTP request goes</strong>. You will learn why Kong splits <strong>Services</strong> (where your backend lives) from <strong>Routes</strong> (which traffic rules point there), how matching works across <strong>path, host, method and header</strong>, how <code>strip_path</code> and <code>preserve_host</code> reshape requests in flight, how Kong breaks ties when two routes overlap, and how attackers abuse sloppy routing rules.</p>

<h3>Why Kong splits Service and Route instead of lumping them together</h3>
<p>Return to our office-building analogy from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Start here (1/2)</a>. Inside the building are real companies doing work — the Rooms company (your Node.js service) on floor 3 and the Bookings company (your Spring Boot service) on floor 5. At the front desk sits a rack of directional signs: one sign says <em>"Visitors looking for <code>/api/rooms</code> go to floor 3"</em>, another says <em>"Mobile app visitors carrying a beta badge go to floor 3, wing B"</em>.</p>
<p>In Kong, those two halves are deliberately modeled as <strong>two separate entities</strong>:</p>
<ul>
  <li><strong>Service (the destination):</strong> represents a single upstream backend API (its protocol, host, port, base path, retry count, and connect/read/write timeouts). One Service holds the connection settings to your backend in one place.</li>
  <li><strong>Route (the matching rule):</strong> represents an entry point exposed to clients (which <code>hosts</code>, <code>paths</code>, <code>methods</code>, and <code>headers</code> match it, plus how the gateway rewrites the path with <code>strip_path</code> before forwarding).</li>
</ul>
<p><strong>Why split them instead of putting the URL directly on every route?</strong> Because the relationship is <strong>one Service to many Routes (1-to-N)</strong>. Imagine your LabFlow Bookings service exposes public read endpoints (<code>GET /v1/bookings</code>), partner webhook endpoints (<code>POST /webhooks/bookings</code>), and an internal admin panel (<code>admin.labflow.local/v1/bookings/admin</code>). All three routes can point to the <em>same</em> <code>bookings-service</code>. When the Bookings team moves their container to a new internal hostname or raises <code>read_timeout</code> from 30 seconds to 60 seconds, you update <strong>one Service</strong> instead of hunting down ten routes — and you can still attach different plugins (for example stricter rate limits on public routes and tighter auth on admin routes) to each individual Route.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Client sends HTTP request</span><span class="lz-d">Example: <code>GET /api/rooms/A101</code> with <code>Host: api.labflow.local</code> arrives at Kong proxy port <code>:8000</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Router picks winning Route</span><span class="lz-d">Kong tests declared <code>hosts</code>, <code>paths</code>, <code>methods</code> and <code>headers</code>, applies priority rules, and selects one Route (or returns <code>404</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Rewrite path &amp; Host header</span><span class="lz-d">Applies <code>strip_path</code> + <code>service.path</code> and decides via <code>preserve_host</code> which <code>Host</code> header goes upstream.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Forward to Service upstream</span><span class="lz-d">Sends <code>GET /rooms/A101</code> to <code>rooms-service</code> using its configured timeouts and retries, then returns the response.</span></div>
</div>

<table>
  <thead>
    <tr><th>Entity</th><th>Core fields in Kong 3.x (<code>kong.yml</code>)</th><th>What it controls</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Service</strong></td><td><code>name</code>, <code>url</code> (shorthand for <code>protocol</code>, <code>host</code>, <code>port</code>, <code>path</code>), <code>retries</code>, <code>connect_timeout</code>, <code>read_timeout</code>, <code>write_timeout</code></td><td>Where the backend lives, its base path, and how patiently Kong waits or retries when talking to it.</td></tr>
    <tr><td><strong>Route</strong></td><td><code>name</code>, <code>protocols</code>, <code>hosts</code>, <code>paths</code>, <code>methods</code>, <code>headers</code>, <code>strip_path</code>, <code>preserve_host</code>, <code>regex_priority</code></td><td>Which incoming requests are accepted, which route wins a tie, and how the path/<code>Host</code> header are rewritten.</td></tr>
  </tbody>
</table>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nginx/learn?lessonSlug=nginx-1-2-server-name">Nginx 1.2 (server_name &amp; priority)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-2-1-bon-loai-location">Nginx 2.1 (Four location types &amp; order)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">Nginx 3.1 (proxy_pass &amp; trailing slash)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-2-header-len-upstream">Nginx 3.2 (Upstream headers)</a> and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-5-proxy-header">Networking 7.5 (Proxy headers &amp; Host)</a>: how Nginx matches virtual hosts/locations and rewrites paths with a trailing slash. We will not re-teach Nginx directives here — instead, this lesson focuses on Kong&#39;s Service/Route model, four-axis AND/OR matching, <code>strip_path</code> + <code>service.path</code> composition, Kong 3.x priority rules, and routing security traps.</p></div>

<h3>Matching requests across four axes: path, host, method and header</h3>
<p>Before writing a single YAML route, memorize one rule that explains nearly every routing bug beginners hit in Kong (and in most API gateways): <strong>AND across different fields, OR inside the same list.</strong></p>
<p>Suppose a Route declares <code>hosts: ["api.labflow.local", "mobile.labflow.local"]</code>, <code>paths: ["/api/rooms"]</code>, <code>methods: ["GET", "HEAD"]</code>, and <code>headers: { x-labflow-beta: ["true"] }</code>. For a request to match this route, it must match <strong>at least one</strong> host (<code>api.labflow.local</code> OR <code>mobile.labflow.local</code>), <strong>AND</strong> match the path <code>/api/rooms</code>, <strong>AND</strong> use <code>GET</code> OR <code>HEAD</code>, <strong>AND</strong> carry <code>x-labflow-beta: true</code>. Miss any single axis and the route does not match. Conversely, any field you <em>omit</em> acts as a wildcard for that axis — for example, omitting <code>methods</code> means the route accepts <code>GET</code>, <code>POST</code>, <code>PUT</code>, <code>DELETE</code>, and every other HTTP verb!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Axis 1 — hosts (OR inside)</span><span class="lz-v">Exact domain (<code>api.labflow.local</code>) or prefix/suffix wildcard (<code>*.labflow.local</code>). Great for separating public API, admin portal, or multi-tenant subdomains.</span></div>
  <div class="lz-layer"><span class="lz-k">Axis 2 — paths (OR inside)</span><span class="lz-v">Plain string prefix path (<code>/api/rooms</code> — matches raw string prefixes, NOT path-segment boundaries) or regular expression prefixed with <code>~</code> in Kong 3.x (<code>~/v1/bookings/[0-9]+$</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Axis 3 — methods (OR inside)</span><span class="lz-v">Explicit HTTP verbs such as <code>["GET"]</code> or <code>["POST", "PATCH"]</code>. Leaving it empty allows EVERY verb through.</span></div>
  <div class="lz-layer"><span class="lz-k">Axis 4 — headers (AND across keys, OR across values)</span><span class="lz-v">Exact header-value matching such as <code>x-labflow-beta: ["true"]</code> or <code>x-api-version: ["2"]</code> — the foundation for beta testing and header-based routing (expanded in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">Lesson 6.1</a> and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>).</span></div>
</div>

<table>
  <thead>
    <tr><th>Axis</th><th>Kong 3.x syntax example</th><th>Real-world use case</th><th>What if you leave it out?</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Path (prefix)</strong></td><td><code>paths: ["/api/rooms"]</code></td><td>Steer every Rooms resource (<code>/api/rooms</code>, <code>/api/rooms/A101</code>) to the Node.js service. Note: matches by raw string prefix (so it also matches <code>/api/roomsabc</code>) unless bounded via <code>["~/api/rooms$", "/api/rooms/"]</code>.</td><td>Matches any path (rarely wanted unless routing purely by subdomain).</td></tr>
    <tr><td><strong>Path (regex)</strong></td><td><code>paths: ["~/v1/bookings/[0-9]+$"]</code></td><td>Accept only numeric booking IDs or apply special rules to one URL pattern.</td><td>Remember: Kong 3.x requires the leading <code>~</code> for regex paths, and Kong always matches regex paths from the start of the path.</td></tr>
    <tr><td><strong>Host</strong></td><td><code>hosts: ["admin.labflow.local"]</code> or <code>["*.labflow.local"]</code></td><td>Separate <code>api.</code> from <code>admin.</code>, or route multi-tenant SaaS subdomains like <code>fptu.labflow.local</code>.</td><td>Matches requests regardless of <code>Host</code> header.</td></tr>
    <tr><td><strong>Method</strong></td><td><code>methods: ["GET"]</code></td><td>Expose a read-only public catalog route while forcing writes onto a stricter authenticated route.</td><td>Accepts <strong>all</strong> HTTP methods — including <code>DELETE</code> and <code>PUT</code>!</td></tr>
    <tr><td><strong>Header</strong></td><td><code>headers: { x-labflow-beta: ["true"] }</code></td><td>Send internal testers or QA mobile builds to a v2 service without changing the public URL.</td><td>Ignores custom headers during route selection.</td></tr>
  </tbody>
</table>

<p><strong>Crucial Kong prefix nuance — plain <code>paths</code> match by raw string prefix, NOT segment boundary!</strong> In Kong&#39;s traditional / <code>traditional_compatible</code> router, declaring <code>paths: ["/api/rooms"]</code> matches <code>/api/rooms</code> and <code>/api/rooms/A101</code>, <strong>but it ALSO matches <code>/api/roomsabc</code></strong>. Likewise, <code>paths: ["/api/admin"]</code> matches <code>/api/admin-docs</code>! Never assume Kong automatically enforces <code>/</code> segment boundaries on plain prefixes. When you need strict segment isolation in Kong, either require a trailing slash for subpaths (<code>/api/admin/</code>) or list <strong>two paths</strong> together: <code>paths: ["~/api/admin$", "/api/admin/"]</code> (matching exact <code>/api/admin</code> plus anything under <code>/api/admin/...</code>, while rejecting <code>/api/admin-docs</code>).</p>

<p><strong>What if?</strong> Imagine your SWP391 team creates a public route <code>paths: ["/api/rooms"]</code> to let guests view available rooms, and forgets to set <code>methods: ["GET"]</code>. If the Node.js backend also happens to expose <code>DELETE /rooms/:id</code> assuming the gateway only forwards reads, a client sending <code>DELETE /api/rooms/A101</code> sails straight through the gateway! Explicit <code>methods</code> lists are a simple, zero-cost safety belt (though never a substitute for real auth inside Chapter 2).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting the leading <code>~</code> on regex paths in Kong 3.x.</strong> In older Kong 2.x blog posts and Stack Overflow answers, you will see <code>paths: ["/v1/bookings/[0-9]+$"]</code> without a tilde. Starting in Kong 3.0, Kong changed its router so <strong>every regex path MUST start with <code>~</code></strong> (for example <code>"~/v1/bookings/[0-9]+$"</code>). Also remember that <strong>Kong always matches regex paths from the start of the path</strong> (implicitly anchored with <code>^</code>), so <code>~/v1/bookings/[0-9]+$</code> matches <code>/v1/bookings/42</code> and does not match <code>/abc/v1/bookings/42</code>. If you copy a 2.x regex without <code>~</code> into <code>kong:3.9</code>, Kong treats brackets and dollar signs as literal characters — no real request ever matches, and every call returns <code>404 no Route matched with those values</code>.</p></div>

<h3><code>strip_path</code>, <code>service.path</code> and <code>preserve_host</code>: how paths and headers transform at the door</h3>
<p>Once a Route wins, Kong builds the exact request it will send to the backend Service. Two boolean switches on the Route — <strong><code>strip_path</code></strong> (default <code>true</code> in Kong!) and <strong><code>preserve_host</code></strong> (default <code>false</code> in Kong!) — plus the Service&#39;s own <code>path</code> field control what your Express or Spring Boot controller actually sees.</p>
<p>The formula is simpler than people fear:</p>
<ul>
  <li><strong>When <code>strip_path: true</code> (default):</strong> Kong cuts off the matched route prefix from the incoming URL, then glues the remaining tail onto <code>service.path</code>.</li>
  <li><strong>When <code>strip_path: false</code>:</strong> Kong keeps the entire incoming URL intact and glues it onto <code>service.path</code>.</li>
  <li><strong>When <code>preserve_host: false</code> (default):</strong> Kong replaces the outgoing <code>Host</code> header with the Service&#39;s hostname (e.g., <code>rooms-node:3001</code>).</li>
  <li><strong>When <code>preserve_host: true</code>:</strong> Kong forwards the original client <code>Host</code> header (e.g., <code>tenant-a.labflow.local</code>) untouched — essential for multi-tenant apps that read the subdomain from <code>req.headers.host</code>.</li>
</ul>

<p>Trace one concrete request — <code>GET /api/rooms/A101?floor=2</code> — through all four combinations so you never guess again:</p>

<table>
  <thead>
    <tr><th>Route <code>paths</code></th><th><code>strip_path</code></th><th>Service <code>path</code></th><th>URL received by backend</th><th>Typical result</th></tr>
  </thead>
  <tbody>
    <tr><td><code>/api/rooms</code></td><td><code>true</code> (default)</td><td><code>/rooms</code></td><td><code>/rooms/A101?floor=2</code></td><td>✅ Clean! Gateway hides internal prefix; Node mounts <code>/rooms/:id</code>.</td></tr>
    <tr><td><code>/api/rooms</code></td><td><code>true</code> (default)</td><td><code>/</code></td><td><code>/A101?floor=2</code></td><td>⚠️ Works only if backend mounts root <code>/:id</code>; otherwise <code>404</code>.</td></tr>
    <tr><td><code>/api/rooms</code></td><td><code>false</code></td><td><code>/</code></td><td><code>/api/rooms/A101?floor=2</code></td><td>✅ Good when backend itself defines <code>/api/rooms/:id</code> (common in Spring Boot).</td></tr>
    <tr><td><code>/api/rooms</code></td><td><code>false</code></td><td><code>/rooms</code></td><td><code>/rooms/api/rooms/A101?floor=2</code></td><td>❌ Double-prefix bug! Backend returns <code>404 Not Found</code> (proven in Demo 1, R4).</td></tr>
  </tbody>
</table>

<p><strong>What if your backend generates pagination links or redirects?</strong> Suppose you set <code>strip_path: true</code> so external clients call <code>/api/rooms</code> while Node.js only sees <code>/rooms</code>. If your Node.js service returns a <code>Location: /rooms/A101</code> redirect or a pagination link <code>next: "/rooms?page=2"</code>, the browser tries to fetch <code>/rooms?page=2</code> from Kong and gets <code>404</code> because Kong only exposes <code>/api/rooms</code>! Kong helps by sending the <code>X-Forwarded-Prefix</code> header upstream when stripping a prefix — or you can agree as a team to return relative IDs/cursors in JSON instead of hardcoded paths.</p>

<div class="note-ct"><p><strong>Real-world context from cuongthai.com:</strong> On <strong>02/07/2026</strong>, <code>cuongthai.com</code> shipped a stale build where the <code>/api/v1/gifs</code> route was not mounted, causing immediate <code>404</code> responses in production; the permanent fix was an automated post-deploy GET smoke-test over every core route. Similarly, remember from <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-3-nginx-nuot-header">Networking 8.3</a> how a proxy layer can quietly rewrite or swallow headers if you do not verify both sides of the boundary. Whenever you change <code>strip_path</code>, <code>service.path</code>, or <code>preserve_host</code> on a gateway, inspect what the backend <em>actually receives</em> — never assume it matches what you typed in <code>curl</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting that <code>strip_path</code> defaults to <code>true</code> on Kong routes (especially regex routes!).</strong> Two things break immediately: first, if your Spring Boot controller already has <code>@RequestMapping("/api/v1/bookings")</code> and you create a Kong route with <code>paths: ["/api/v1/bookings"]</code> without setting <code>strip_path: false</code>, a request to <code>/api/v1/bookings/today</code> has its prefix chopped off so the backend receives only <code>/today</code> (and <code>/</code> for <code>/api/v1/bookings</code>) → instant <code>404</code>. Second, on a regex route like <code>~/v1/bookings/[0-9]+$</code>, Kong 3.x strips the <em>entire matched regex substring</em> (including the ID <code>42</code>!) — adding a regex capture group does NOT preserve the ID. Fix it by setting <code>strip_path: false</code>, or rewrite the upstream URI with the <code>request-transformer</code> plugin using a named capture group (e.g., <code>~/v1/bookings/(?&lt;id&gt;[0-9]+)$</code> with <code>replace.uri: /bookings/$(uri_captures['id'])</code>).</p></div>

<h3>Route matching priority: when two signs match the same request, which one wins?</h3>
<p>In Express.js, route priority is simple: whichever <code>app.get(...)</code> line appears <em>first</em> in your file runs first. <strong>API gateways like Kong do NOT work that way.</strong> Because routes can come from YAML files, database rows, or multiple teams merging configs with <code>decK</code>, relying on line order would be fragile. Instead, Kong evaluates routes by <strong>specificity</strong> — just like our office receptionist choosing between <em>"All visitors → elevator A"</em> and <em>"VIP badge holders visiting floor 5 → elevator B"</em>.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">More matching criteria wins (most specific route)</div><div class="lz-nsub">A route matching <code>hosts</code> + <code>paths</code> + <code>methods</code> + <code>headers</code> (4 criteria) beats a route matching only <code>hosts</code> + <code>paths</code> + <code>methods</code> (3 criteria). That is why a beta header route cleanly overrides the default public route.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Exact host beats wildcard host</div><div class="lz-nsub">Between <code>admin.labflow.local</code> and <code>*.labflow.local</code>, the exact host match is more specific and wins.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Regex path (<code>~</code>) ALWAYS precedes plain prefix path — even at <code>regex_priority: 0</code></div><div class="lz-nsub">When the criteria above tie, Kong evaluates regex routes (<code>~...</code>) <strong>before</strong> plain prefix routes, even when the regex route leaves <code>regex_priority</code> at its default <code>0</code>! Between two overlapping regex routes, the higher <code>regex_priority</code> integer wins (<code>regex_priority</code> only compares regex against regex).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Among plain prefix paths, longer prefix beats shorter prefix</div><div class="lz-nsub">Between plain prefixes <code>/v1/bookings/admin</code> (18 chars) and <code>/v1/bookings</code> (12 chars), the longer prefix wins regardless of which one sits higher in <code>kong.yml</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Never depend on tie-breakers or YAML line order</div><div class="lz-nsub">Kong 3.x defaults to <code>router_flavor = traditional_compatible</code> (and also offers <code>expressions</code> where you write explicit boolean expressions with numeric <code>priority</code>). In real teams, design disjoint paths, set <code>regex_priority</code> explicitly, and verify tricky pairs with automated tests.</div></div></div>
</div>

<p><strong>What if a junior developer adds a broad catch-all regex route?</strong> Two shadow-route traps happen constantly: first, if someone adds <code>~/v1/bookings/.+$</code> with <code>regex_priority: 50</code>, it hijacks <code>~/v1/bookings/[0-9]+$</code> (<code>regex_priority: 20</code>). Second, because Kong always checks regex routes before plain prefixes when criteria tie, even a regex route with default <code>regex_priority: 0</code> (such as <code>~/v1/reports/.+$</code>) silently shadows a longer plain prefix route like <code>/v1/reports/daily</code>! This is called a <strong>shadow route</strong> (a broader rule shadowing a narrower one). Because nothing throws a syntax error when Kong loads the YAML, the bug only surfaces when users hit the shadowed endpoint and land on the wrong service.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming YAML line order decides priority just like Express.js <code>app.use()</code>.</strong> Putting a specific route at line 10 and a broader route at line 50 — or reordering routes during a Git merge — does <em>not</em> control Kong&#39;s traditional router. If two overlapping regex routes both leave <code>regex_priority</code> at the default <code>0</code>, the winner can become unpredictable across reloads. Always declare explicit <code>regex_priority</code> values (or separate prefixes cleanly) and keep a small automated routing test suite in CI.</p></div>

<h3>Run it step by step: two live Node.js demos and the equivalent Kong 3.9 DB-less config</h3>
<p>Remember our two-layer rule: first, you will run <strong>two self-contained Node.js 22+ scripts executed directly on the authoring machine (macOS arm64, Node v22.23.3 — outputs captured verbatim below; your machine&#39;s timings may differ)</strong>; second, you get the <strong>complete Kong OSS <code>kong:3.9</code> DB-less <code>kong.yml</code> and <code>curl</code> commands</strong> to run with Docker on your own laptop (marked clearly as not executed on the authoring machine).</p>

<p><strong>Demo 1 — Service vs Route separation, 4-axis matching, <code>strip_path</code>, <code>preserve_host</code>, and priority:</strong> Save and run <code>chay/api-gateway-1-1-service-route/01-service-route-matcher.mjs</code>. Notice that broader routes are deliberately placed <em>above</em> narrower routes in the <code>routes</code> array to prove priority does not rely on file order:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-1-service-route/01-service-route-matcher.mjs</span>
<span class="tok-comment">// Mini API Gateway demonstrating Service vs Route separation, 4-axis matching</span>
<span class="tok-comment">// (Kong-style raw string prefix &amp; regex ~, host exact &amp; wildcard, method, header),</span>
<span class="tok-comment">// Kong priority ranking (regex ~ before plain prefix even at regex_priority 0),</span>
<span class="tok-comment">// strip_path + service.path composition, and preserve_host.</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-1-1-service-route/01-service-route-matcher.mjs</span>

import http from 'node:http';

const PORT_GATEWAY = 21410;
const PORT_ROOMS = 21411;
const PORT_BOOKINGS = 21412;

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

<span class="tok-comment">// ---- 1. Two mock backend services (LabFlow Rooms on Node, Bookings on Spring Boot) ----</span>
const roomsBackend = http.createServer((req, res) =&gt; {
  const pathOnly = (req.url || '/').split('?')[0];
  if (pathOnly.startsWith('/rooms') || pathOnly.startsWith('/internal/v2/rooms')) {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        backend: 'rooms-node',
        method: req.method,
        receivedPath: req.url,
        receivedHost: req.headers.host,
      }),
    );
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(
    JSON.stringify({
      backend: 'rooms-node',
      error: 'Backend route not found',
      receivedPath: req.url,
    }),
  );
});

const bookingsBackend = http.createServer((req, res) =&gt; {
  const pathOnly = (req.url || '/').split('?')[0];
  const validBookingPaths =
    pathOnly === '/bookings/today' ||
    pathOnly === '/bookings/admin' ||
    pathOnly === '/v1/reports/daily' ||
    /^&#92;/v1&#92;/bookings&#92;/[0-9]+$/.test(pathOnly);
  if (validBookingPaths) {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        backend: 'bookings-spring',
        method: req.method,
        receivedPath: req.url,
        receivedHost: req.headers.host,
      }),
    );
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(
    JSON.stringify({
      backend: 'bookings-spring',
      error: 'Backend route not found',
      receivedPath: req.url,
    }),
  );
});

<span class="tok-comment">// ---- 2. Declarative Services &amp; Routes (mirroring Kong 3.x traditional router rules) ----</span>
const services = {
  'rooms-service': { protocol: 'http', host: '127.0.0.1', port: PORT_ROOMS, path: '/rooms' },
  'rooms-v2-service': { protocol: 'http', host: '127.0.0.1', port: PORT_ROOMS, path: '/internal/v2/rooms' },
  'bookings-service': { protocol: 'http', host: '127.0.0.1', port: PORT_BOOKINGS, path: '/bookings' },
  'bookings-admin-service': { protocol: 'http', host: '127.0.0.1', port: PORT_BOOKINGS, path: '/bookings/admin' },
  'bookings-v1-raw-service': { protocol: 'http', host: '127.0.0.1', port: PORT_BOOKINGS, path: '/' },
};

<span class="tok-comment">// Notice the DELIBERATE order: broader routes are listed FIRST to prove priority</span>
<span class="tok-comment">// does NOT depend on file order!</span>
const routes = [
  {
    name: 'rooms-public-get',
    service: 'rooms-service',
    hosts: ['api.labflow.local'],
    paths: ['/api/rooms'],
    methods: ['GET'],
    strip_path: true,
    preserve_host: false,
  },
  {
    name: 'rooms-beta-header',
    service: 'rooms-v2-service',
    hosts: ['api.labflow.local'],
    paths: ['/api/rooms'],
    methods: ['GET'],
    headers: { 'x-labflow-beta': ['true'] },
    strip_path: true,
    preserve_host: false,
  },
  {
    name: 'bookings-forgot-strip',
    service: 'bookings-service',
    hosts: ['api.labflow.local'],
    paths: ['/api/bookings'],
    methods: ['GET'],
    strip_path: false,
    preserve_host: false,
  },
  {
    name: 'bookings-wildcard-host',
    service: 'bookings-service',
    hosts: ['*.labflow.local'],
    paths: ['/v1/bookings'],
    methods: ['GET'],
    strip_path: true,
    preserve_host: true,
  },
  {
    name: 'bookings-admin-exact-host',
    service: 'bookings-admin-service',
    hosts: ['admin.labflow.local'],
    paths: ['/v1/bookings/admin'],
    methods: ['GET'],
    strip_path: true,
    preserve_host: false,
  },
  {
    name: 'bookings-regex-generic',
    service: 'bookings-v1-raw-service',
    hosts: ['api.labflow.local'],
    paths: ['~/v1/bookings/.+$'],
    methods: ['GET'],
    regex_priority: 5,
    strip_path: false,
    preserve_host: false,
  },
  {
    name: 'bookings-regex-numeric-id',
    service: 'bookings-v1-raw-service',
    hosts: ['api.labflow.local'],
    paths: ['~/v1/bookings/[0-9]+$'],
    methods: ['GET'],
    regex_priority: 20,
    strip_path: false,
    preserve_host: false,
  },
  {
    name: 'reports-prefix-long',
    service: 'bookings-v1-raw-service',
    hosts: ['api.labflow.local'],
    paths: ['/v1/reports/daily'],
    methods: ['GET'],
    strip_path: false,
    preserve_host: false,
  },
  {
    name: 'reports-regex-prio-0',
    service: 'bookings-v1-raw-service',
    hosts: ['api.labflow.local'],
    paths: ['~/v1/reports/.+$'],
    methods: ['GET'],
    regex_priority: 0,
    strip_path: false,
    preserve_host: false,
  },
];

<span class="tok-comment">// ---- 3. Matching &amp; Priority Engine (AND across fields, OR inside arrays) ----</span>
function matchHost(patterns, reqHost) {
  const cleanHost = (reqHost || '').toLowerCase().split(':')[0];
  let best = null;
  for (const p of patterns) {
    const lp = p.toLowerCase();
    if (lp.startsWith('*.')) {
      const suffix = lp.slice(1);
      if (cleanHost.endsWith(suffix) &amp;&amp; cleanHost.length &gt; suffix.length) {
        if (!best || best.kind === 'wildcard') best = { kind: 'wildcard', matched: p };
      }
    } else if (cleanHost === lp) {
      best = { kind: 'exact', matched: p };
      break;
    }
  }
  return best;
}

function matchPath(patterns, reqPath) {
  let bestRegex = null;
  let bestPrefix = null;
  for (const p of patterns) {
    if (p.startsWith('~')) {
      <span class="tok-comment">// Kong always matches regex paths anchored to the start of the path</span>
      const re = new RegExp('^(?:' + p.slice(1) + ')');
      const m = reqPath.match(re);
      if (m &amp;&amp; !bestRegex) bestRegex = { kind: 'regex', matched: m[0], pattern: p };
    } else if (reqPath.startsWith(p)) {
      <span class="tok-comment">// Kong traditional router matches plain paths by raw string prefix (NOT segment boundary):</span>
      <span class="tok-comment">// "/api/rooms" also matches "/api/roomsabc" unless bounded via ["~/api/rooms$", "/api/rooms/"].</span>
      if (!bestPrefix || p.length &gt; bestPrefix.matched.length) {
        bestPrefix = { kind: 'prefix', matched: p, pattern: p };
      }
    }
  }
  return bestRegex || bestPrefix;
}

function matchHeaders(expectedHeaders, reqHeaders) {
  for (const [k, allowedValues] of Object.entries(expectedHeaders)) {
    const actual = reqHeaders[k.toLowerCase()];
    if (!actual || !allowedValues.includes(String(actual))) return false;
  }
  return true;
}

function evaluateRoute(route, req, pathOnly) {
  let criteriaCount = 0;
  let hostResult = null;
  let pathResult = null;

  if (route.hosts?.length) {
    criteriaCount++;
    hostResult = matchHost(route.hosts, req.headers.host);
    if (!hostResult) return null;
  }
  if (route.paths?.length) {
    criteriaCount++;
    pathResult = matchPath(route.paths, pathOnly);
    if (!pathResult) return null;
  }
  if (route.methods?.length) {
    criteriaCount++;
    if (!route.methods.includes(req.method)) return null;
  }
  if (route.headers &amp;&amp; Object.keys(route.headers).length &gt; 0) {
    criteriaCount++;
    if (!matchHeaders(route.headers, req.headers)) return null;
  }

  return {
    route,
    criteriaCount,
    exactHost: hostResult?.kind === 'exact' ? 1 : 0,
    isRegex: pathResult?.kind === 'regex' ? 1 : 0,
    prefixLen: pathResult?.kind === 'prefix' ? pathResult.matched.length : 0,
    regexPriority: route.regex_priority ?? 0,
    matchedPathSegment: pathResult?.matched ?? '',
  };
}

function selectWinningRoute(req, pathOnly) {
  const candidates = [];
  for (const route of routes) {
    const hit = evaluateRoute(route, req, pathOnly);
    if (hit) candidates.push(hit);
  }
  if (!candidates.length) return null;

  candidates.sort((a, b) =&gt; {
    <span class="tok-comment">// 1. More declared criteria wins</span>
    if (b.criteriaCount !== a.criteriaCount) return b.criteriaCount - a.criteriaCount;
    <span class="tok-comment">// 2. Exact host beats wildcard host</span>
    if (b.exactHost !== a.exactHost) return b.exactHost - a.exactHost;
    <span class="tok-comment">// 3. Regex path (~) ALWAYS precedes plain prefix path, even at regex_priority 0</span>
    if (b.isRegex !== a.isRegex) return b.isRegex - a.isRegex;
    <span class="tok-comment">// 4. Among regex paths, higher regex_priority wins</span>
    if (a.isRegex &amp;&amp; b.isRegex &amp;&amp; b.regexPriority !== a.regexPriority) {
      return b.regexPriority - a.regexPriority;
    }
    <span class="tok-comment">// 5. Among plain prefix paths, longer prefix wins</span>
    return b.prefixLen - a.prefixLen;
  });

  return candidates[0];
}

function buildUpstreamPath(service, hit, pathOnly, queryString) {
  const svcBase = service.path === '/' ? '' : service.path.replace(/&#92;/$/, '');
  const tail = hit.route.strip_path ? pathOnly.slice(hit.matchedPathSegment.length) : pathOnly;
  const combined = &#96;&#36;{svcBase}&#36;{tail.startsWith('/') || tail === '' ? tail : '/' + tail}&#96; || '/';
  return queryString ? &#96;&#36;{combined}?&#36;{queryString}&#96; : combined;
}

const gateway = http.createServer((req, res) =&gt; {
  const [pathOnly, queryString = ''] = (req.url || '/').split('?');
  const winner = selectWinningRoute(req, pathOnly);

  if (!winner) {
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no Route matched with those values' }));
    return;
  }

  const svc = services[winner.route.service];
  const upstreamPath = buildUpstreamPath(svc, winner, pathOnly, queryString);
  const outboundHost = winner.route.preserve_host
    ? req.headers.host
    : &#96;&#36;{svc.host}:&#36;{svc.port}&#96;;

  const proxyReq = http.request(
    {
      hostname: svc.host,
      port: svc.port,
      method: req.method,
      path: upstreamPath,
      headers: { host: outboundHost, 'x-forwarded-prefix': winner.matchedPathSegment },
    },
    (proxyRes) =&gt; {
      const chunks = [];
      proxyRes.on('data', (c) =&gt; chunks.push(c));
      proxyRes.on('end', () =&gt; {
        res.writeHead(proxyRes.statusCode || 502, {
          'content-type': 'application/json',
          'x-matched-route': winner.route.name,
          'x-matched-service': winner.route.service,
          'x-upstream-path': upstreamPath,
        });
        res.end(Buffer.concat(chunks));
      });
    },
  );
  proxyReq.on('error', () =&gt; {
    res.writeHead(502, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'Bad Gateway' }));
  });
  proxyReq.end();
});

function sendViaGateway({ label, method = 'GET', host, path, headers = {} }) {
  return new Promise((resolve, reject) =&gt; {
    const req = http.request(
      { hostname: '127.0.0.1', port: PORT_GATEWAY, method, path, headers: { host, ...headers } },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          resolve({ label, status: res.statusCode, headers: res.headers, body });
        });
      },
    );
    req.on('error', reject);
    req.end();
  });
}

const safetyTimer = setTimeout(() =&gt; process.exit(1), 15000);
safetyTimer.unref();

try {
  await listen(roomsBackend, PORT_ROOMS);
  await listen(bookingsBackend, PORT_BOOKINGS);
  await listen(gateway, PORT_GATEWAY);

  console.log('=== Demo 1: Service vs Route matching, strip_path &amp; priority ===');
  const cases = [
    { label: 'R1 public GET rooms (strip_path: true)', host: 'api.labflow.local', path: '/api/rooms/A101' },
    { label: 'R2 beta header wins over public route', host: 'api.labflow.local', path: '/api/rooms/A101', headers: { 'x-labflow-beta': 'true' } },
    { label: 'R3 DELETE rejected (method mismatch)', method: 'DELETE', host: 'api.labflow.local', path: '/api/rooms/A101' },
    { label: 'R4 forgot strip_path (false -&gt; backend 404)', host: 'api.labflow.local', path: '/api/bookings/today' },
    { label: 'R5 wildcard host + preserve_host: true', host: 'tenant-a.labflow.local', path: '/v1/bookings/today' },
    { label: 'R6 exact host + longer prefix beats wildcard', host: 'admin.labflow.local', path: '/v1/bookings/admin' },
    { label: 'R7 regex_priority 20 beats 5 despite YAML order', host: 'api.labflow.local', path: '/v1/bookings/42' },
    { label: 'R8 unmatched path -&gt; gateway 404', host: 'api.labflow.local', path: '/api/unknown' },
    { label: 'R9 regex (priority 0) beats longer plain prefix', host: 'api.labflow.local', path: '/v1/reports/daily' },
    { label: 'R10 raw prefix /api/rooms matches /api/roomsabc', host: 'api.labflow.local', path: '/api/roomsabc' },
  ];

  for (const c of cases) {
    const r = await sendViaGateway(c);
    const route = r.headers['x-matched-route'] || 'NONE';
    const detail = r.body.receivedPath
      ? &#96;backend=&#36;{r.body.backend} receivedPath=&#36;{r.body.receivedPath} receivedHost=&#36;{r.body.receivedHost || 'n/a'}&#36;{r.body.error ? &#96; error="&#36;{r.body.error}"&#96; : ''}&#96;
      : &#96;msg="&#36;{r.body.message || r.body.error}"&#96;;
    console.log(&#96;[&#36;{c.label}] -&gt; HTTP &#36;{r.status} | route=&#36;{route} | &#36;{detail}&#96;);
  }
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([close(gateway), close(roomsBackend), close(bookingsBackend)]);
}</code></pre>

<p>Real output captured from running <code>node chay/api-gateway-1-1-service-route/01-service-route-matcher.mjs</code> on the authoring machine (macOS arm64, Node v22.23.3):</p>
<div class="out">=== Demo 1: Service vs Route matching, strip_path &amp; priority ===
[R1 public GET rooms (strip_path: true)] -&gt; HTTP 200 | route=rooms-public-get | backend=rooms-node receivedPath=/rooms/A101 receivedHost=127.0.0.1:21411
[R2 beta header wins over public route] -&gt; HTTP 200 | route=rooms-beta-header | backend=rooms-node receivedPath=/internal/v2/rooms/A101 receivedHost=127.0.0.1:21411
[R3 DELETE rejected (method mismatch)] -&gt; HTTP 404 | route=NONE | msg="no Route matched with those values"
[R4 forgot strip_path (false -&gt; backend 404)] -&gt; HTTP 404 | route=bookings-forgot-strip | backend=bookings-spring receivedPath=/bookings/api/bookings/today receivedHost=n/a error="Backend route not found"
[R5 wildcard host + preserve_host: true] -&gt; HTTP 200 | route=bookings-wildcard-host | backend=bookings-spring receivedPath=/bookings/today receivedHost=tenant-a.labflow.local
[R6 exact host + longer prefix beats wildcard] -&gt; HTTP 200 | route=bookings-admin-exact-host | backend=bookings-spring receivedPath=/bookings/admin receivedHost=127.0.0.1:21412
[R7 regex_priority 20 beats 5 despite YAML order] -&gt; HTTP 200 | route=bookings-regex-numeric-id | backend=bookings-spring receivedPath=/v1/bookings/42 receivedHost=127.0.0.1:21412
[R8 unmatched path -&gt; gateway 404] -&gt; HTTP 404 | route=NONE | msg="no Route matched with those values"
[R9 regex (priority 0) beats longer plain prefix] -&gt; HTTP 200 | route=reports-regex-prio-0 | backend=bookings-spring receivedPath=/v1/reports/daily receivedHost=127.0.0.1:21412
[R10 raw prefix /api/rooms matches /api/roomsabc] -&gt; HTTP 200 | route=rooms-public-get | backend=rooms-node receivedPath=/rooms/abc receivedHost=127.0.0.1:21411</div>

<p>Read those ten lines carefully — every line proves a concrete gateway behavior:</p>
<ul>
  <li><strong>R1 vs R2:</strong> Both call the exact same URL (<code>/api/rooms/A101</code>), yet adding <code>x-labflow-beta: true</code> boosts the criteria count from 3 to 4 so <code>rooms-beta-header</code> wins and steers traffic to <code>/internal/v2/rooms/A101</code>.</li>
  <li><strong>R3 vs R4 (two completely different 404s!):</strong> Look closely at who returned <code>404</code>. In <code>R3</code>, <code>route=NONE</code> means <strong>the gateway itself rejected the request</strong> because <code>DELETE</code> was not allowed. In <code>R4</code>, <code>route=bookings-forgot-strip</code> matched, forwarded the doubled path <code>/bookings/api/bookings/today</code>, and <strong>the backend returned 404</strong>! Being able to tell a <em>gateway 404</em> from a <em>backend 404</em> saves hours of debugging in production.</li>
  <li><strong>R5 vs R6:</strong> In <code>R5</code>, <code>preserve_host: true</code> kept <code>receivedHost=tenant-a.labflow.local</code> intact for the backend. In <code>R6</code>, <code>admin.labflow.local</code> + <code>/v1/bookings/admin</code> beat the wildcard route listed earlier in the array.</li>
  <li><strong>R7 &amp; R9:</strong> In <code>R7</code>, <code>bookings-regex-numeric-id</code> (<code>regex_priority: 20</code>) beat <code>bookings-regex-generic</code> (<code>5</code>) despite appearing below it. In <code>R9</code>, <code>reports-regex-prio-0</code> (<code>regex_priority: 0</code>) still beat the longer plain prefix route <code>reports-prefix-long</code> (<code>/v1/reports/daily</code>) because Kong evaluates regex paths before plain prefixes whenever criteria count and host specificity tie.</li>
  <li><strong>R10:</strong> Calling <code>/api/roomsabc</code> still matched <code>rooms-public-get</code> (<code>paths: ["/api/rooms"]</code>) because Kong plain prefix matching is a raw string prefix — proving why sensitive routes must use bounded paths like <code>["~/api/admin$", "/api/admin/"]</code>.</li>
</ul>

<p><strong>Persistent local backends for testing with Docker Kong (<code>03-labflow-backends.mjs</code>):</strong> Do <em>not</em> try to point Docker Kong at Demo 1 — Demo 1 binds <code>127.0.0.1</code> and shuts down right after printing its 10 lines (which would give you <code>502 Bad Gateway</code>, and on Linux a Docker container cannot reach a host process bound only to <code>127.0.0.1</code>). Instead, run this small persistent server in <strong>Terminal 1</strong> so it stays alive on <code>0.0.0.0:21411</code> and <code>0.0.0.0:21412</code> and echoes back the received path and <code>Host</code> header. Remember from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a> to keep <code>extra_hosts: ["host.docker.internal:host-gateway"]</code> in your Kong Compose file so Linux resolves <code>host.docker.internal</code> just like macOS/Windows:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-1-service-route/03-labflow-backends.mjs</span>
<span class="tok-comment">// Persistent local mock backends for testing kong:3.9 DB-less (kong.yml + 5 curl commands).</span>
<span class="tok-comment">// Listens on 0.0.0.0:21411 (rooms-node) and 0.0.0.0:21412 (bookings-spring) so Docker</span>
<span class="tok-comment">// containers on Linux (with extra_hosts: ["host.docker.internal:host-gateway"]) as well as</span>
<span class="tok-comment">// macOS/Windows can reach them via host.docker.internal.</span>
<span class="tok-comment">// Run in Terminal 1: node chay/api-gateway-1-1-service-route/03-labflow-backends.mjs</span>

import http from 'node:http';

const HOST = '0.0.0.0';
const PORT_ROOMS = 21411;
const PORT_BOOKINGS = 21412;

const roomsServer = http.createServer((req, res) =&gt; {
  const pathOnly = (req.url || '/').split('?')[0];
  if (pathOnly.startsWith('/rooms') || pathOnly.startsWith('/internal/v2/rooms')) {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        backend: 'rooms-node',
        method: req.method,
        receivedPath: req.url,
        receivedHost: req.headers.host,
      }),
    );
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(
    JSON.stringify({
      backend: 'rooms-node',
      error: 'Backend route not found',
      receivedPath: req.url,
      receivedHost: req.headers.host,
    }),
  );
});

const bookingsServer = http.createServer((req, res) =&gt; {
  const pathOnly = (req.url || '/').split('?')[0];
  const validBookingPaths =
    pathOnly === '/bookings/today' ||
    pathOnly === '/bookings/admin' ||
    /^&#92;/v1&#92;/bookings&#92;/[0-9]+$/.test(pathOnly);
  if (validBookingPaths) {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        backend: 'bookings-spring',
        method: req.method,
        receivedPath: req.url,
        receivedHost: req.headers.host,
      }),
    );
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(
    JSON.stringify({
      backend: 'bookings-spring',
      error: 'Backend route not found',
      receivedPath: req.url,
      receivedHost: req.headers.host,
    }),
  );
});

roomsServer.listen(PORT_ROOMS, HOST, () =&gt; {
  console.log(&#96;rooms-node listening on http://&#36;{HOST}:&#36;{PORT_ROOMS}&#96;);
});
bookingsServer.listen(PORT_BOOKINGS, HOST, () =&gt; {
  console.log(&#96;bookings-spring listening on http://&#36;{HOST}:&#36;{PORT_BOOKINGS}&#96;);
});

const shutdown = () =&gt; {
  roomsServer.close();
  bookingsServer.close();
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);</code></pre>

<p><strong>Equivalent Kong OSS <code>kong:3.9</code> DB-less configuration (<code>kong.yml</code>) and <code>curl</code> commands</strong> <em>(not executed on the authoring machine — requires Docker and <code>kong:3.9</code> on your computer; the equivalent matching, stripping and priority behavior was executed live in Demo 1 above)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong OSS 3.9 DB-less declarative config (_format_version: "3.0")</span>
_format_version: "3.0"
_transform: true

services:
  - name: rooms-service
    url: http://host.docker.internal:21411/rooms
    retries: 2
    connect_timeout: 5000
    read_timeout: 15000
    write_timeout: 15000
    routes:
      - name: rooms-public-get
        hosts: ["api.labflow.local"]
        paths: ["/api/rooms"]
        methods: ["GET"]
        strip_path: true
        preserve_host: false

  - name: rooms-v2-service
    url: http://host.docker.internal:21411/internal/v2/rooms
    routes:
      - name: rooms-beta-header
        hosts: ["api.labflow.local"]
        paths: ["/api/rooms"]
        methods: ["GET"]
        headers:
          x-labflow-beta: ["true"]
        strip_path: true
        preserve_host: false

  - name: bookings-service
    url: http://host.docker.internal:21412/bookings
    routes:
      - name: bookings-wildcard-host
        hosts: ["*.labflow.local"]
        paths: ["/v1/bookings"]
        methods: ["GET"]
        strip_path: true
        preserve_host: true

  - name: bookings-v1-raw-service
    url: http://host.docker.internal:21412
    routes:
      - name: bookings-regex-generic
        hosts: ["api.labflow.local"]
        paths: ["~/v1/bookings/.+$"]
        methods: ["GET"]
        regex_priority: 5
        strip_path: false
      - name: bookings-regex-numeric-id
        hosts: ["api.labflow.local"]
        paths: ["~/v1/bookings/[0-9]+$"]
        methods: ["GET"]
        regex_priority: 20
        strip_path: false</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Terminal 1: keep 03-labflow-backends.mjs running on 0.0.0.0:21411 &amp; 21412</span>
<span class="tok-comment"># Terminal 2: start kong:3.9 DB-less (Lesson 0.2, with extra_hosts: ["host.docker.internal:host-gateway"]),</span>
<span class="tok-comment">#             load kong.yml, then run these five curl commands:</span>
<span class="tok-comment"># 1. Public GET route -&gt; HTTP 200 (backend sees /rooms/A101)</span>
curl -i -H "Host: api.labflow.local" http://127.0.0.1:8000/api/rooms/A101

<span class="tok-comment"># 2. Beta header overrides public route -&gt; HTTP 200 (backend sees /internal/v2/rooms/A101)</span>
curl -i -H "Host: api.labflow.local" -H "x-labflow-beta: true" http://127.0.0.1:8000/api/rooms/A101

<span class="tok-comment"># 3. Method mismatch -&gt; HTTP 404 {"message":"no Route matched with those values"}</span>
curl -i -X DELETE -H "Host: api.labflow.local" http://127.0.0.1:8000/api/rooms/A101

<span class="tok-comment"># 4. Wildcard subdomain + preserve_host: true -&gt; HTTP 200 (backend sees Host: tenant-a.labflow.local)</span>
curl -i -H "Host: tenant-a.labflow.local" http://127.0.0.1:8000/v1/bookings/today

<span class="tok-comment"># 5. Numeric regex wins (regex_priority: 20 &gt; 5) -&gt; HTTP 200 (backend sees /v1/bookings/42)</span>
curl -i -H "Host: api.labflow.local" http://127.0.0.1:8000/v1/bookings/42</code></pre>

<p>With <code>03-labflow-backends.mjs</code> running in Terminal 1 and <code>kong:3.9</code> configured with <code>extra_hosts: ["host.docker.internal:host-gateway"]</code>, commands 1, 2, 4, and 5 will return <code>HTTP/1.1 200 OK</code> along with Kong&#39;s proxy headers (<code>Via</code> and <code>X-Kong-Upstream-Latency</code> / <code>X-Kong-Proxy-Latency</code>) and JSON showing the exact <code>receivedPath</code> and <code>receivedHost</code>, while command 3 will return <code>HTTP/1.1 404 Not Found</code> with Kong&#39;s signature JSON body <code>{"message":"no Route matched with those values"}</code>. Notice also that in Lesson 0.2 we learned DB-less reload via <code>POST http://127.0.0.1:8001/config</code> — you can tweak <code>strip_path</code> or <code>regex_priority</code> in <code>kong.yml</code> and reload without restarting the container. Scaling one Service across multiple backend instances with load balancing and health checks comes right next in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Lesson 1.2</a>.</p>

<h3>Attacker perspective &amp; real incidents: path traversal (<code>../</code>), Host header spoofing, and bad route rollouts</h3>
<p>Routing looks harmless until you think like an attacker testing your front door. Every item below maps directly to real API risks documented in the <strong>OWASP API Security Top 10 (2023)</strong> (<em>Broken Function Level Authorization</em> and <em>Security Misconfiguration</em>):</p>
<ol>
  <li><strong>Path normalization mismatch (<code>/../</code> traversal in custom or un-normalized proxies):</strong> A custom-written proxy (such as a hand-rolled Node/Express BFF gateway) that checks whether the raw URL starts with <code>/api/public</code>, strips <code>/api</code>, and forwards <code>/public/../internal/export-keys</code>: if the backend (or a downstream layer behind the proxy) normalizes <code>..</code>, the request runs straight into <code>/internal/export-keys</code> — not every framework does this (Express does <em>not</em> normalize <code>..</code> during routing by default), but some servers and proxies do. <strong>Important Kong 3.x fact:</strong> Kong 3.x <em>always</em> normalizes incoming URIs per <strong>RFC 3986</strong> before route matching — removing dot-segments (<code>.</code>, <code>..</code>), decoding unreserved percent-encoded characters such as <code>%2e</code>, and collapsing repeated slashes (<code>//</code>) — so <code>/api/public/../internal/export-keys</code> becomes <code>/api/internal/export-keys</code> and does <strong>not</strong> slip through <code>/api/public</code> in Kong. Still, you must normalize before matching in any custom proxy you build, never rely on "unrouted URL secrecy" to protect internal endpoints, and note that <strong>if you test dot-segment paths yourself with <code>curl</code>, you MUST pass <code>--path-as-is</code></strong> (otherwise <code>curl</code> resolves <code>..</code> locally before sending the request).</li>
  <li><strong>Prefix boundary collision (affects Kong plain prefixes too!):</strong> Just like <code>rawPath.startsWith('/api/admin')</code>, Kong&#39;s plain prefix <code>paths: ["/api/admin"]</code> matches raw string prefixes and accidentally swallows <code>/api/admin-docs</code> — either breaking public documentation or applying the wrong plugin chain. <strong>Defense:</strong> in Kong, bound the segment explicitly with two paths <code>paths: ["~/api/admin$", "/api/admin/"]</code>, and verify every adjacent prefix pair in automated tests.</li>
  <li><strong><code>Host</code> header and custom header spoofing:</strong> As you saw in <a href="/courses/nginx/learn?lessonSlug=nginx-1-4-host-la-dau-vao">Nginx 1.4</a>, <code>Host</code> is just text sent by the client. Anyone on the Internet can run <code>curl -H "Host: internal.labflow.local" http://your-gateway/admin/panel</code> or forge <code>x-labflow-beta: true</code>. <strong>Defense:</strong> a Route is a <em>street sign</em>, NEVER a <em>door lock</em>. Sensitive routes MUST be protected by real authentication (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Lesson 2.1</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a>) and IP/network restrictions (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a>).</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Probe</span><span class="lz-t">Attacker crafts sneaky request</span><span class="lz-d">Sends <code>curl --path-as-is .../api/public/../internal/export-keys</code>, probes <code>/api/admin-docs</code>, or forges <code>Host: internal.labflow.local</code>.</span></div>
  <div class="lz-step"><span class="lz-k">2. Normalize &amp; bound</span><span class="lz-t">Clean URI &amp; guard prefix boundaries</span><span class="lz-d">Kong 3.x applies RFC 3986 normalization automatically (custom proxies must do it themselves); bound Kong prefixes via <code>["~/api/admin$", "/api/admin/"]</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3. Authenticate</span><span class="lz-t">Never trust Host/headers as auth</span><span class="lz-d">Even after a sensitive route matches, auth plugins demand a valid API key or signed JWT and reject strangers with <code>401</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4. Isolate</span><span class="lz-t">Lock internal endpoints behind network</span><span class="lz-d">Backend services reject direct non-gateway traffic (as practiced in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-3-lab">Lab 0</a>) and keep admin routes off public DNS.</span></div>
</div>

<p><strong>Demo 2 — Live comparison on <code>127.0.0.1</code> (Naive custom proxy vs Hardened gateway):</strong> Save and run <code>chay/api-gateway-1-1-service-route/02-routing-traps-and-security.mjs</code> to see how a naive un-normalized proxy fails all three tests (and why RFC 3986 normalization — built into Kong 3.x — plus bounded prefixes and real auth are mandatory):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-1-service-route/02-routing-traps-and-security.mjs</span>
<span class="tok-comment">// Demonstrates 3 real routing traps &amp; attacks on 127.0.0.1 and their defenses:</span>
<span class="tok-comment">//   1. Path traversal (/api/public/../internal/export-keys) in a custom/un-normalized proxy</span>
<span class="tok-comment">//      (Kong 3.x already normalizes RFC 3986 dot-segments, %2e, and // before matching;</span>
<span class="tok-comment">//       when testing with curl, always pass --path-as-is)</span>
<span class="tok-comment">//   2. Prefix boundary collision (/api/admin matching /api/admin-docs — happens in Kong too</span>
<span class="tok-comment">//      unless bounded via ["~/api/admin$", "/api/admin/"])</span>
<span class="tok-comment">//   3. Host header spoofing (client forging Host: internal.labflow.local without auth)</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-1-1-service-route/02-routing-traps-and-security.mjs</span>

import http from 'node:http';
import path from 'node:path';

const PORT_BACKEND = 21415;
const PORT_NAIVE_GW = 21416;
const PORT_HARDENED_GW = 21417;
const ADMIN_KEY = 'secret-admin-key-ch1';

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

<span class="tok-comment">// This mock backend normalizes the path (some servers/proxies do)</span>
const backend = http.createServer((req, res) =&gt; {
  const normalized = path.posix.normalize((req.url || '/').split('?')[0]);
  if (normalized === '/internal/export-keys') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ LEAK: true, endpoint: normalized, keys: ['live_key_9981'] }));
    return;
  }
  if (normalized === '/admin/panel') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ endpoint: normalized, role: 'admin-panel' }));
    return;
  }
  if (normalized === '/docs/admin-guide') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ endpoint: normalized, audience: 'public-docs' }));
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'backend-404', normalized }));
});

function forward(upstreamPath, res, routeName) {
  const proxyReq = http.request(
    { hostname: '127.0.0.1', port: PORT_BACKEND, method: 'GET', path: upstreamPath },
    (proxyRes) =&gt; {
      const chunks = [];
      proxyRes.on('data', (c) =&gt; chunks.push(c));
      proxyRes.on('end', () =&gt; {
        res.writeHead(proxyRes.statusCode || 502, {
          'content-type': 'application/json',
          'x-matched-route': routeName,
        });
        res.end(Buffer.concat(chunks));
      });
    },
  );
  proxyReq.end();
}

<span class="tok-comment">// Gateway A (NAIVE): raw startsWith, no normalization, host-only internal route</span>
const naiveGateway = http.createServer((req, res) =&gt; {
  const rawPath = (req.url || '/').split('?')[0];
  const reqHost = (req.headers.host || '').split(':')[0];

  if (reqHost === 'internal.labflow.local' &amp;&amp; rawPath.startsWith('/admin')) {
    forward(rawPath, res, 'naive-internal-host');
    return;
  }
  if (rawPath.startsWith('/api/admin')) {
    forward(rawPath.slice('/api'.length) || '/', res, 'naive-admin-prefix');
    return;
  }
  if (rawPath === '/api/admin-docs') {
    forward('/docs/admin-guide', res, 'naive-admin-docs');
    return;
  }
  if (rawPath.startsWith('/api/public')) {
    forward(rawPath.slice('/api'.length), res, 'naive-public-prefix');
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ message: 'no Route matched with those values' }));
});

<span class="tok-comment">// Gateway B (HARDENED): reject '..', enforce segment boundaries, require auth key</span>
const hardenedGateway = http.createServer((req, res) =&gt; {
  const rawPath = (req.url || '/').split('?')[0];
  const reqHost = (req.headers.host || '').split(':')[0];

  const decoded = decodeURIComponent(rawPath);
  if (decoded.split('/').includes('..')) {
    res.writeHead(400, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'Blocked dot-segment path traversal at gateway' }));
    return;
  }
  const cleanPath = path.posix.normalize(decoded);

  if (reqHost === 'internal.labflow.local' &amp;&amp; (cleanPath === '/admin' || cleanPath.startsWith('/admin/'))) {
    if (req.headers['x-api-key'] !== ADMIN_KEY) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized: Host header is not authentication' }));
      return;
    }
    forward(cleanPath, res, 'hardened-internal-auth');
    return;
  }
  if (cleanPath === '/api/admin' || cleanPath.startsWith('/api/admin/')) {
    forward(cleanPath.slice('/api'.length), res, 'hardened-admin-exact-segment');
    return;
  }
  if (cleanPath === '/api/admin-docs') {
    forward('/docs/admin-guide', res, 'hardened-admin-docs');
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ message: 'no Route matched with those values' }));
});

function rawSend(port, { host, path: reqPath, headers = {} }) {
  return new Promise((resolve, reject) =&gt; {
    const req = http.request(
      { hostname: '127.0.0.1', port, method: 'GET', path: reqPath, headers: { host, ...headers } },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          resolve({
            status: res.statusCode,
            route: res.headers['x-matched-route'] || 'NONE',
            body: JSON.parse(Buffer.concat(chunks).toString('utf8')),
          });
        });
      },
    );
    req.on('error', reject);
    req.end();
  });
}

const safetyTimer = setTimeout(() =&gt; process.exit(1), 15000);
safetyTimer.unref();

try {
  await listen(backend, PORT_BACKEND);
  await listen(naiveGateway, PORT_NAIVE_GW);
  await listen(hardenedGateway, PORT_HARDENED_GW);

  console.log('=== Demo 2: Routing traps &amp; attacks vs hardened gateway ===');
  const attacks = [
    { name: 'Trap 1 — Path traversal (/api/public/../internal/export-keys)', req: { host: 'api.labflow.local', path: '/api/public/../internal/export-keys' } },
    { name: 'Trap 2 — Prefix boundary collision (/api/admin-docs)', req: { host: 'api.labflow.local', path: '/api/admin-docs' } },
    { name: 'Trap 3 — Spoofed Host header without auth (Host: internal.labflow.local)', req: { host: 'internal.labflow.local', path: '/admin/panel' } },
    { name: 'Control — Legitimate admin call with Host + API key', req: { host: 'internal.labflow.local', path: '/admin/panel', headers: { 'x-api-key': ADMIN_KEY } } },
  ];

  for (const a of attacks) {
    const naiveRes = await rawSend(PORT_NAIVE_GW, a.req);
    const hardRes = await rawSend(PORT_HARDENED_GW, a.req);
    console.log(&#96;&#92;n[&#36;{a.name}]&#96;);
    console.log(&#96;  NAIVE    -&gt; HTTP &#36;{naiveRes.status} | route=&#36;{naiveRes.route} | body=&#36;{JSON.stringify(naiveRes.body)}&#96;);
    console.log(&#96;  HARDENED -&gt; HTTP &#36;{hardRes.status} | route=&#36;{hardRes.route} | body=&#36;{JSON.stringify(hardRes.body)}&#96;);
  }
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([close(hardenedGateway), close(naiveGateway), close(backend)]);
}</code></pre>

<p>Real output captured verbatim on the authoring machine (macOS arm64, Node v22.23.3):</p>
<div class="out">=== Demo 2: Routing traps &amp; attacks vs hardened gateway ===

[Trap 1 — Path traversal (/api/public/../internal/export-keys)]
  NAIVE    -&gt; HTTP 200 | route=naive-public-prefix | body={"LEAK":true,"endpoint":"/internal/export-keys","keys":["live_key_9981"]}
  HARDENED -&gt; HTTP 400 | route=NONE | body={"error":"Blocked dot-segment path traversal at gateway"}

[Trap 2 — Prefix boundary collision (/api/admin-docs)]
  NAIVE    -&gt; HTTP 404 | route=naive-admin-prefix | body={"error":"backend-404","normalized":"/admin-docs"}
  HARDENED -&gt; HTTP 200 | route=hardened-admin-docs | body={"endpoint":"/docs/admin-guide","audience":"public-docs"}

[Trap 3 — Spoofed Host header without auth (Host: internal.labflow.local)]
  NAIVE    -&gt; HTTP 200 | route=naive-internal-host | body={"endpoint":"/admin/panel","role":"admin-panel"}
  HARDENED -&gt; HTTP 401 | route=NONE | body={"error":"Unauthorized: Host header is not authentication"}

[Control — Legitimate admin call with Host + API key]
  NAIVE    -&gt; HTTP 200 | route=naive-internal-host | body={"endpoint":"/admin/panel","role":"admin-panel"}
  HARDENED -&gt; HTTP 200 | route=hardened-internal-auth | body={"endpoint":"/admin/panel","role":"admin-panel"}</div>

<p><strong>Real outage reminder:</strong> Even honest mistakes in routing configuration can knock out an entire company. In <strong>Meta&#39;s October 4, 2021 outage</strong> (documented on Meta Engineering&#39;s official blog), a routine maintenance configuration change severed backbone links and slipped past an audit tool bug, causing global DNS BGP routes to be withdrawn. At smaller scale, on <strong>18/08/2026</strong>, a broken backend image on <code>cuongthai.com</code> caused <code>502 Bad Gateway</code> for roughly seven minutes right after a green build. The lesson for every gateway route edit is identical: <strong>treat routing YAML like production code — review it, test overlapping routes automatically, and run post-deploy smoke tests.</strong></p>

<h3>How production teams do it</h3>
<ul>
  <li><strong>Keep every Service and Route in Git with mandatory PR review:</strong> teams version <code>kong.yml</code> (or split <code>decK</code> files per backend team — covered in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>) and run automated routing matrix tests that assert which route wins for tricky URLs, hosts and headers.</li>
  <li><strong>Test on staging before touching production:</strong> reload the exact same YAML on staging first and run a smoke-test script checking both expected <code>200</code> routes and expected <code>404</code>/<code>401</code> rejections.</li>
  <li><strong>Never expose the Admin API to the public Internet:</strong> keep port <code>8001</code> locked to loopback or a private management network so nobody can inject shadow routes or disable plugins.</li>
  <li><strong>Issue one revocable, expiring credential per client:</strong> separate keys for web, mobile and each partner so header-based or host-based routes are always backed by verifiable identity.</li>
  <li><strong>Monitor p95 latency and 4xx/5xx rates per Route:</strong> a sudden spike in backend <code>404</code> right after a config sync almost always signals a <code>strip_path</code> mismatch; a spike in <code>502</code>/<code>504</code> points straight to an upstream Service issue.</li>
  <li><strong>Pre-write rollback criteria for canary and header-routed rollouts:</strong> before sending 5% of traffic or beta headers to a v2 Service, define the exact error-rate or latency threshold that triggers an immediate rollback to v1.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why does Kong separate Services and Routes instead of letting you put the backend URL directly inside each Route?"</strong>
    <br /><em>Model answer:</em> A Service represents one upstream backend (address, base path, retries, timeouts), while a Route represents one external matching rule (path, host, method, header). Because one Service can serve many Routes (public read, webhook write, admin), splitting them avoids duplicating backend connection config and lets you attach different plugins (such as stricter rate limits or auth) per Route while changing backend timeouts in one single place.
    <br /><em>Follow-up "why":</em> "If two Routes point to the same Service and you attach a plugin to the Service vs to one Route, how does the scope differ?"
    <br /><em>Common mistake:</em> Saying "Service is the code and Route is the HTTP method" without mentioning the 1-to-N relationship and shared upstream settings.</li>
  <li><strong>[Fresher → 1–2 years] "After putting Kong in front of our Spring Boot app, every request to <code>/api/v1/bookings/today</code> started returning <code>404</code> from Spring Boot. What is the first setting you check?"</strong>
    <br /><em>Model answer:</em> Check <code>strip_path</code> (which defaults to <code>true</code> in Kong) together with <code>service.path</code>. If Spring Boot already maps <code>/api/v1/bookings/today</code> and Kong strips <code>/api/v1/bookings</code>, Spring Boot only receives <code>/today</code> and returns <code>404</code>. Conversely, if <code>strip_path: false</code> is combined with <code>service.path: /bookings</code>, Spring Boot receives the doubled path <code>/bookings/api/v1/bookings/today</code>. Look at whether the <code>404</code> JSON came from Kong (<code>no Route matched</code>) or from the backend.
    <br /><em>Follow-up "why":</em> "If you keep <code>strip_path: true</code>, what breaks when the backend sends a <code>302 Location</code> redirect?"
    <br /><em>Common mistake:</em> Guessing firewall or DNS issues before distinguishing a gateway <code>404</code> from an upstream backend <code>404</code>.</li>
  <li><strong>[1–2 years] "In Kong 3.x, if two Routes both match the same incoming request, does the route written higher up in <code>kong.yml</code> win?"</strong>
    <br /><em>Model answer:</em> No — unlike Express.js middleware, Kong does not match by YAML line order. Its router ranks candidates by specificity: routes with more matching criteria (e.g., adding <code>headers</code> on top of <code>hosts</code> + <code>paths</code>) beat broader routes, exact hosts beat wildcard hosts, <strong>regex paths (<code>~</code>) are always evaluated before plain prefix paths even when <code>regex_priority</code> is <code>0</code></strong>, higher <code>regex_priority</code> wins among overlapping regexes, and longer static prefixes beat shorter ones among plain prefixes.
    <br /><em>Follow-up "why":</em> "Why did Kong 3.0 require a leading <code>~</code> for regex paths?"
    <br /><em>Common mistake:</em> Assuming YAML top-to-bottom order determines precedence, thinking a longer plain prefix beats a regex with default <code>regex_priority: 0</code>, or forgetting to set <code>regex_priority</code> when two regex routes overlap.</li>
  <li><strong>[3+ years / System Design] "Design a gateway routing strategy for a multi-tenant SaaS where each customer gets <code>&lt;tenant&gt;.labflow.local</code>, internal QA tests v2 via a header, and admin APIs must never leak."</strong>
    <br /><em>Model answer:</em> Use a wildcard host route (<code>*.labflow.local</code>) with <code>preserve_host: true</code> so the backend reads the tenant subdomain cleanly; create a higher-specificity route with an explicit beta header (e.g., <code>x-labflow-beta: ["true"]</code>) pointing to the v2 Service — gated by an auth/ACL check so random users cannot self-opt into internal v2; isolate admin routes on an exact host (<code>admin.labflow.local</code>) with explicit <code>methods</code>, mandatory JWT/key auth + IP restriction, path normalization blocking <code>..</code>, and automated CI routing matrix tests.
    <br /><em>Follow-up "why":</em> "Why is routing by <code>Host: admin.labflow.local</code> alone unsafe even if that DNS record is private?"
    <br /><em>Common mistake:</em> Treating a private DNS name or custom header as a security boundary instead of enforcing authentication and network isolation.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/api-gateway-1-1-service-route/01-service-route-matcher.mjs</code> and verify all 10 lines (<code>R1</code>–<code>R10</code>). Pay close attention to <code>R3</code> vs <code>R4</code> (gateway <code>404</code> vs backend <code>404</code>), <code>R9</code> (regex with <code>regex_priority: 0</code> beating a longer plain prefix), and <code>R10</code> (raw string prefix <code>/api/rooms</code> matching <code>/api/roomsabc</code>).</li>
    <li>Open <code>chay/api-gateway-1-1-service-route/01-service-route-matcher.mjs</code> and fix <code>bookings-forgot-strip</code> by changing <code>strip_path: false</code> to <code>strip_path: true</code>. Re-run and verify that <code>R4</code> turns into <code>HTTP 200</code> with <code>receivedPath=/bookings/today</code>.</li>
    <li>In the same file, swap <code>regex_priority</code> between <code>bookings-regex-generic</code> (set to <code>30</code>) and <code>bookings-regex-numeric-id</code> (leave at <code>20</code>). Re-run to observe the <strong>shadow route</strong> bug where <code>R7</code> is hijacked by <code>bookings-regex-generic</code>, then restore <code>regex_priority: 5</code>.</li>
    <li>Run <code>node chay/api-gateway-1-1-service-route/02-routing-traps-and-security.mjs</code> and compare <code>NAIVE</code> vs <code>HARDENED</code> across all 4 test cases. Add a fifth test case with URL-encoded traversal <code>/api/public/%2e%2e/internal/export-keys</code> and verify that <code>decodeURIComponent</code> in <code>hardenedGateway</code> blocks it with <code>HTTP 400</code> (remember: if you ever test dot-segment paths with <code>curl</code>, pass <code>curl --path-as-is</code>).</li>
    <li>On your own machine with Docker: in <strong>Terminal 1</strong>, start the persistent backends via <code>node chay/api-gateway-1-1-service-route/03-labflow-backends.mjs</code> (listening on <code>0.0.0.0:21411</code> and <code>0.0.0.0:21412</code>). In <strong>Terminal 2</strong>, make sure your <code>kong:3.9</code> Compose setup from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a> includes <code>extra_hosts: ["host.docker.internal:host-gateway"]</code>, load the <code>kong.yml</code> above, and run the five <code>curl</code> commands to observe live <code>200</code>/<code>404</code> Kong responses before moving to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-4-lab-1">Lab 1</a>.</li>
  </ol>
  <p><strong>Done when:</strong> after fixing <code>bookings-forgot-strip</code>, <code>R4</code> prints <code>HTTP 200 | route=bookings-forgot-strip | backend=bookings-spring receivedPath=/bookings/today</code>; your URL-encoded traversal test returns <code>HTTP 400</code> on <code>HARDENED</code>; and both Node scripts exit with code <code>0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Service (Backend destination)</span><span class="v">A Kong entity describing an upstream API&#39;s address, base path, retries and timeouts — reusable across multiple Routes.</span></div>
  <div class="kv"><span class="k">Route (Matching rule)</span><span class="v">A Kong entity declaring which incoming requests (by <code>hosts</code>, <code>paths</code>, <code>methods</code>, <code>headers</code>) enter the gateway and which Service receives them.</span></div>
  <div class="kv"><span class="k">AND/OR matching rule</span><span class="v">A request must satisfy ALL declared fields on a Route (AND), while matching ANY single element inside a field&#39;s list (OR).</span></div>
  <div class="kv"><span class="k">strip_path</span><span class="v">Boolean route switch (default <code>true</code>) that removes the matched path prefix (or full matched regex substring) before appending the remaining path to <code>service.path</code>.</span></div>
  <div class="kv"><span class="k">preserve_host</span><span class="v">Boolean route switch (default <code>false</code>) that keeps the client&#39;s original <code>Host</code> header instead of replacing it with the Service&#39;s internal hostname.</span></div>
  <div class="kv"><span class="k">regex_priority</span><span class="v">Integer tie-breaker (default <code>0</code>) ordering overlapping regex paths (<code>~</code>) against each other; higher numbers win (regex paths already precede plain prefixes even at <code>0</code>).</span></div>
  <div class="kv"><span class="k">Shadow route</span><span class="v">A broader route with higher priority that accidentally intercepts traffic intended for a narrower route underneath it.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>One Service, many Routes:</strong> keep backend address and timeout settings on the Service, and model each external entry rule (public, beta, admin, webhook) as its own Route.</li>
  <li><strong>Memorize AND across fields, OR inside lists — and watch plain prefix boundaries:</strong> omitting <code>methods</code> allows every HTTP verb, and Kong plain <code>paths</code> match raw string prefixes (<code>/api/admin</code> matches <code>/api/admin-docs</code>) unless bounded via <code>["~/api/admin$", "/api/admin/"]</code>.</li>
  <li><strong>Know your Kong 3.x regex rules:</strong> every regex path must start with <code>~</code>, Kong always matches regex paths from the start of the path, <code>strip_path: true</code> strips the full matched regex substring (use <code>strip_path: false</code> or <code>request-transformer</code> with a named capture), and overlapping regexes need explicit <code>regex_priority</code>.</li>
  <li><strong>Verify <code>strip_path</code> + <code>service.path</code> + <code>preserve_host</code> together:</strong> distinguish a gateway <code>404</code> (<code>no Route matched</code>) from a backend <code>404</code> caused by double prefixes or stripped segments.</li>
  <li><strong>Priority is specificity, NOT YAML line order:</strong> more criteria beats fewer, exact host beats wildcard, <strong>regex paths (<code>~</code>) precede plain prefix paths even at <code>regex_priority: 0</code></strong>, higher <code>regex_priority</code> wins among regexes, and longer prefix wins among plain prefixes.</li>
  <li><strong>Routes are street signs, never locks:</strong> Kong 3.x already normalizes RFC 3986 dot-segments (<code>..</code>), <code>%2e</code>, and <code>//</code> (custom proxies must do it themselves; test with <code>curl --path-as-is</code>), and every internal or beta route must be protected by real authentication in Chapter 2.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Official Documentation</span><span class="lc-sub">Core concepts for Services, Routes, router flavors and Kong Gateway architecture (note: check OSS scope for kong:3.9).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Configuration Reference</span><span class="lc-sub">Official reference for router_flavor, declarative_config and gateway routing configuration parameters.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less &amp; Declarative Config</span><span class="lc-sub">How Services and Routes are declared in _format_version: "3.0" YAML and reloaded atomically via POST /config.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Why broken function-level authorization, exposed internal routes and misconfigured proxies rank among top API threats.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Details of the October 4, 2021 Outage</span><span class="lc-sub">Official postmortem showing how a single unchecked routing/network configuration change cascaded globally.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.1 · Chia đường request tới service</span>
<h2>Tách đôi Service và Route giúp một quầy lễ tân chia đúng mọi request theo path, host, method và header</h2>
<p class="lead">Cuối Mục 0 bạn đã dựng được Kong 3.9 trên máy và vá xong các lỗi cổng đầu tiên. Bước sang Chương 1, ta mở nắp máy xem <strong>cổng vào (API Gateway) thật sự quyết định gửi từng HTTP request đi đâu bằng cách nào</strong>. Bạn sẽ nắm vững vì sao Kong tách riêng <strong>Service</strong> (dịch vụ đích phía sau) với <strong>Route</strong> (luật khớp đường vào), quy tắc khớp theo <strong>path (đường dẫn), host (tên miền), method (phương thức HTTP) và header (tiêu đề)</strong>, cách <code>strip_path</code> và <code>preserve_host</code> biến đổi request khi qua cửa, thứ tự ưu tiên khi hai route cùng khớp, và cách kẻ xấu lợi dụng lỗi định tuyến.</p>

<h3>Vì sao Kong tách đôi Service và Route thay vì gộp chung một khối?</h3>
<p>Quay lại hình ảnh toà nhà văn phòng nhiều công ty từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>. Bên trong toà nhà có các công ty làm việc thật — công ty Phòng lab (service Node.js) ở tầng 3 và công ty Đặt lịch (service Spring Boot) ở tầng 5. Ngoài quầy lễ tân đặt cả dãy biển chỉ đường: một biển ghi <em>"Khách hỏi <code>/api/rooms</code> lên tầng 3"</em>, biển khác ghi <em>"Khách cầm thẻ beta lên tầng 3 khu B"</em>.</p>
<p>Trong Kong, hai nửa đó được thiết kế thành <strong>hai thực thể tách biệt</strong>:</p>
<ul>
  <li><strong>Service (dịch vụ đích — upstream backend):</strong> đại diện cho một backend thật phía sau (giao thức, địa chỉ máy, cổng, đường dẫn gốc, số lần thử lại <code>retries</code>, và các ngưỡng chờ <code>connect_timeout</code> / <code>read_timeout</code> / <code>write_timeout</code>). Mọi thông số kết nối tới backend nằm tập trung ở một chỗ.</li>
  <li><strong>Route (tuyến / luật khớp đường vào):</strong> đại diện cho một cửa vào công khai cho client (nhận những <code>hosts</code>, <code>paths</code>, <code>methods</code>, <code>headers</code> nào, và cắt hay giữ tiền tố đường dẫn bằng <code>strip_path</code> trước khi chuyển tiếp).</li>
</ul>
<p><strong>Vì sao phải tách đôi thay vì ghi thẳng URL backend vào từng route?</strong> Vì quan hệ của chúng là <strong>một Service — nhiều Route (1-nhiều)</strong>. Hãy tưởng tượng service Đặt lịch (Bookings) của dự án LabFlow có ba nhóm lối vào: API đọc lịch công khai (<code>GET /v1/bookings</code>), webhook nhận thông báo từ đối tác (<code>POST /webhooks/bookings</code>), và trang quản trị (<code>admin.labflow.local/v1/bookings/admin</code>). Cả ba Route đều trỏ về <em>cùng một</em> <code>bookings-service</code>. Khi nhóm backend đổi tên container hoặc tăng <code>read_timeout</code> từ 30 giây lên 60 giây, bạn chỉ sửa <strong>một Service duy nhất</strong> thay vì đi mò mười chỗ — đồng thời vẫn gắn được plugin khác nhau (ví dụ rate limit chặt cho route công khai, xác thực riêng cho route admin) lên từng Route lẻ.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Client gửi HTTP request</span><span class="lz-d">Ví dụ: <code>GET /api/rooms/A101</code> kèm <code>Host: api.labflow.local</code> đi tới cổng proxy <code>:8000</code> của Kong.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bộ định tuyến chọn 1 Route thắng</span><span class="lz-d">Kong đối chiếu <code>hosts</code>, <code>paths</code>, <code>methods</code>, <code>headers</code>, áp thứ tự ưu tiên để chọn đúng một Route (không khớp thì trả <code>404</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Viết lại path &amp; header Host</span><span class="lz-d">Áp dụng <code>strip_path</code> + <code>service.path</code> và quyết định qua <code>preserve_host</code> xem gửi header <code>Host</code> nào xuống sau.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chuyển tiếp tới Service đích</span><span class="lz-d">Gửi <code>GET /rooms/A101</code> tới <code>rooms-service</code> theo đúng timeout/retries đã khai báo rồi trả kết quả về client.</span></div>
</div>

<table>
  <thead>
    <tr><th>Thực thể</th><th>Các trường cốt lõi trong Kong 3.x (<code>kong.yml</code>)</th><th>Điều khiển việc gì</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Service</strong></td><td><code>name</code>, <code>url</code> (viết gọn cho <code>protocol</code>, <code>host</code>, <code>port</code>, <code>path</code>), <code>retries</code>, <code>connect_timeout</code>, <code>read_timeout</code>, <code>write_timeout</code></td><td>Backend nằm ở đâu, đường dẫn gốc là gì, và Kong kiên nhẫn chờ hay thử lại bao lâu khi gọi xuống backend.</td></tr>
    <tr><td><strong>Route</strong></td><td><code>name</code>, <code>protocols</code>, <code>hosts</code>, <code>paths</code>, <code>methods</code>, <code>headers</code>, <code>strip_path</code>, <code>preserve_host</code>, <code>regex_priority</code></td><td>Request nào được đi vào, route nào thắng khi trùng, và đường dẫn cùng header <code>Host</code> đổi ra sao.</td></tr>
  </tbody>
</table>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nginx/learn?lessonSlug=nginx-1-2-server-name">Nginx 1.2 (server_name và 4 mức ưu tiên)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-2-1-bon-loai-location">Nginx 2.1 (Bốn loại location và thứ tự thử)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">Nginx 3.1 (proxy_pass và dấu gạch chéo)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-2-header-len-upstream">Nginx 3.2 (Header Nginx gửi lên upstream)</a> và <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-5-proxy-header">Networking 7.5 (Proxy header &amp; Host)</a>: cách Nginx khớp virtual host, location và viết lại đường dẫn bằng dấu <code>/</code>. Bài này không giảng lại cú pháp Nginx mà đi sâu vào mô hình hai thực thể Service/Route của Kong 3.9, luật khớp bốn trục AND/OR, công thức ghép <code>strip_path</code> + <code>service.path</code>, thứ tự ưu tiên route và các bẫy bảo mật định tuyến.</p></div>

<h3>Khớp request theo bốn trục: path, host, method và header</h3>
<p>Trước khi viết bất kỳ dòng YAML route nào, hãy thuộc nằm lòng một quy tắc giải thích gần như mọi lỗi định tuyến của người mới: <strong>VÀ (AND) giữa các trường khác nhau, HOẶC (OR) bên trong cùng một mảng.</strong></p>
<p>Giả sử một Route khai báo <code>hosts: ["api.labflow.local", "mobile.labflow.local"]</code>, <code>paths: ["/api/rooms"]</code>, <code>methods: ["GET", "HEAD"]</code> và <code>headers: { x-labflow-beta: ["true"] }</code>. Để khớp được Route này, request phải khớp <strong>ít nhất một</strong> host (<code>api.labflow.local</code> HOẶC <code>mobile.labflow.local</code>), <strong>VÀ</strong> khớp đường dẫn <code>/api/rooms</code>, <strong>VÀ</strong> dùng phương thức <code>GET</code> HOẶC <code>HEAD</code>, <strong>VÀ</strong> mang header <code>x-labflow-beta: true</code>. Thiếu đúng một trục thôi là trượt. Ngược lại, trường nào bạn <em>bỏ trống không khai báo</em> thì mặc định chấp nhận MỌI giá trị ở trục đó — ví dụ quên ghi <code>methods</code> nghĩa là Route mở cửa cho cả <code>GET</code>, <code>POST</code>, <code>PUT</code> lẫn <code>DELETE</code>!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Trục 1 — hosts (OR bên trong)</span><span class="lz-v">Tên miền chính xác (<code>api.labflow.local</code>) hoặc ký tự đại diện wildcard (<code>*.labflow.local</code>). Hợp để tách cổng API công khai, cổng admin hoặc hệ thống đa khách hàng (multi-tenant).</span></div>
  <div class="lz-layer"><span class="lz-k">Trục 2 — paths (OR bên trong)</span><span class="lz-v">Tiền tố chuỗi tĩnh (prefix path như <code>/api/rooms</code> — khớp theo tiền tố chuỗi, KHÔNG theo ranh giới đoạn đường dẫn) hoặc biểu thức chính quy (regex — trong Kong 3.x bắt buộc mở đầu bằng dấu ngã <code>~</code>, ví dụ <code>~/v1/bookings/[0-9]+$</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Trục 3 — methods (OR bên trong)</span><span class="lz-v">Danh sách trắng phương thức HTTP như <code>["GET"]</code> hoặc <code>["POST", "PATCH"]</code>. Bỏ trống đồng nghĩa cho qua MỌI phương thức.</span></div>
  <div class="lz-layer"><span class="lz-k">Trục 4 — headers (AND theo tên, OR theo giá trị)</span><span class="lz-v">Khớp chính xác giá trị header như <code>x-labflow-beta: ["true"]</code> hay <code>x-api-version: ["2"]</code> — nền tảng cho thử nghiệm beta và định tuyến theo phiên bản (học kỹ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">Bài 6.1</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>).</span></div>
</div>

<table>
  <thead>
    <tr><th>Trục khớp</th><th>Ví dụ cú pháp Kong 3.x</th><th>Tình huống dùng thực tế</th><th>Nếu bỏ trống thì sao?</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Path (tiền tố)</strong></td><td><code>paths: ["/api/rooms"]</code></td><td>Gom toàn bộ tài nguyên phòng lab (<code>/api/rooms</code>, <code>/api/rooms/A101</code>) về service Node.js. Lưu ý: khớp theo tiền tố chuỗi (nên khớp cả <code>/api/roomsabc</code>) nếu không chặn ranh giới bằng <code>["~/api/rooms$", "/api/rooms/"]</code>.</td><td>Khớp mọi đường dẫn (chỉ dùng khi chia hoàn toàn theo tên miền).</td></tr>
    <tr><td><strong>Path (regex)</strong></td><td><code>paths: ["~/v1/bookings/[0-9]+$"]</code></td><td>Chỉ nhận ID dạng số hoặc áp luật riêng cho một mẫu URL cụ thể.</td><td>Nhớ kỹ: từ Kong 3.0 regex path bắt buộc có dấu <code>~</code> ở đầu, và Kong luôn khớp regex từ đầu path.</td></tr>
    <tr><td><strong>Host</strong></td><td><code>hosts: ["admin.labflow.local"]</code> hoặc <code>["*.labflow.local"]</code></td><td>Tách <code>api.</code> với <code>admin.</code>, hoặc chia nhánh khách hàng SaaS như <code>fptu.labflow.local</code>.</td><td>Khớp mọi request bất kể header <code>Host</code> là gì.</td></tr>
    <tr><td><strong>Method</strong></td><td><code>methods: ["GET"]</code></td><td>Mở route chỉ đọc (read-only) cho danh mục công khai, tách riêng route ghi cần xác thực chặt hơn.</td><td>Cho phép <strong>mọi</strong> method đi qua — kể cả <code>DELETE</code> và <code>PUT</code>!</td></tr>
    <tr><td><strong>Header</strong></td><td><code>headers: { x-labflow-beta: ["true"] }</code></td><td>Đưa tester nội bộ hoặc bản app QA sang service v2 mà không cần đổi URL công khai.</td><td>Bỏ qua các header tuỳ chỉnh khi chọn route.</td></tr>
  </tbody>
</table>

<p><strong>Chi tiết rất dễ nhầm ở Kong — <code>paths</code> thường khớp theo tiền tố chuỗi, KHÔNG theo ranh giới đoạn!</strong> Trong bộ định tuyến <code>traditional</code> / <code>traditional_compatible</code> của Kong, khai báo <code>paths: ["/api/rooms"]</code> khớp cả <code>/api/rooms</code>, <code>/api/rooms/A101</code> <strong>lẫn <code>/api/roomsabc</code></strong>. Tương tự, <code>paths: ["/api/admin"]</code> sẽ khớp luôn cả <code>/api/admin-docs</code>! Đừng bao giờ đinh ninh Kong tự chặn ở dấu <code>/</code>. Khi cần khoá chặt ranh giới đoạn đường dẫn trong Kong, hãy dùng dấu gạch chéo cuối cho tuyến con (<code>/api/admin/</code>) hoặc khai báo <strong>hai path cùng lúc</strong>: <code>paths: ["~/api/admin$", "/api/admin/"]</code> (khớp đúng <code>/api/admin</code> và mọi tuyến dưới <code>/api/admin/...</code>, đồng thời không nuốt nhầm <code>/api/admin-docs</code>).</p>

<p><strong>Nếu… thì sao?</strong> Thử nghĩ đồ án SWP391 của nhóm bạn mở một route công khai <code>paths: ["/api/rooms"]</code> cho sinh viên xem phòng trống, nhưng quên ghi <code>methods: ["GET"]</code>. Nếu service Node.js phía sau cũng lỡ gắn sẵn <code>DELETE /rooms/:id</code> và đinh ninh cổng đã chặn hộ, thì một lệnh <code>DELETE /api/rooms/A101</code> sẽ xuyên thẳng qua gateway vào tới tận Express! Ghi rõ danh sách <code>methods</code> là dây an toàn miễn phí ngay ở tầng định tuyến (dù tuyệt đối không thay thế được xác thực ở Chương 2).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên dấu <code>~</code> trước đường dẫn regex trong Kong 3.x.</strong> Nhiều bài hướng dẫn cũ thời Kong 2.x viết <code>paths: ["/v1/bookings/[0-9]+$"]</code> không có dấu ngã. Từ Kong 3.0 trở đi, bộ định tuyến bắt buộc <strong>mọi regex path phải mở đầu bằng dấu <code>~</code></strong> (ví dụ <code>"~/v1/bookings/[0-9]+$"</code>). Ngoài ra, <strong>Kong luôn khớp regex từ đầu path</strong> (ngầm neo <code>^</code> ở đầu), nên <code>~/v1/bookings/[0-9]+$</code> khớp <code>/v1/bookings/42</code> chứ không khớp <code>/abc/v1/bookings/42</code>. Nếu bạn chép nguyên mẫu 2.x không có <code>~</code> vào <code>kong:3.9</code>, Kong hiểu các dấu ngoặc vuông và dấu <code>$</code> là chữ bình thường — không request thật nào khớp được và mọi lời gọi đều nhận <code>404 no Route matched with those values</code>.</p></div>

<h3><code>strip_path</code>, <code>service.path</code> và <code>preserve_host</code>: đường dẫn và header biến đổi ra sao khi đi qua cửa?</h3>
<p>Khi một Route thắng cuộc, Kong lắp ráp lại request để gửi xuống Service phía sau. Hai công tắc đúng/sai trên Route — <strong><code>strip_path</code></strong> (cắt tiền tố đường dẫn, mặc định là <code>true</code> trong Kong!) và <strong><code>preserve_host</code></strong> (giữ nguyên header Host của client, mặc định là <code>false</code>!) — cộng thêm trường <code>path</code> trên Service sẽ quyết định controller Express hay Spring Boot của bạn thực sự nhìn thấy gì.</p>
<p>Công thức gọn hơn nhiều người vẫn nghĩ:</p>
<ul>
  <li><strong>Khi <code>strip_path: true</code> (mặc định):</strong> Kong cắt bỏ đúng phần tiền tố route vừa khớp khỏi URL gốc, rồi nối phần đuôi còn lại vào sau <code>service.path</code>.</li>
  <li><strong>Khi <code>strip_path: false</code>:</strong> Kong giữ nguyên toàn bộ URL gốc của client và nối thẳng vào sau <code>service.path</code>.</li>
  <li><strong>Khi <code>preserve_host: false</code> (mặc định):</strong> Kong thay header <code>Host</code> gửi đi bằng địa chỉ máy của Service (ví dụ <code>rooms-node:3001</code>).</li>
  <li><strong>Khi <code>preserve_host: true</code>:</strong> Kong giữ nguyên header <code>Host</code> ban đầu của client (ví dụ <code>tenant-a.labflow.local</code>) — cực kỳ cần thiết cho ứng dụng đa khách hàng (multi-tenant) đọc tên khách hàng từ <code>req.headers.host</code>.</li>
</ul>

<p>Theo dõi đúng một request — <code>GET /api/rooms/A101?floor=2</code> — qua đủ 4 tổ hợp để từ nay không bao giờ đoán mò:</p>

<table>
  <thead>
    <tr><th><code>paths</code> trên Route</th><th><code>strip_path</code></th><th><code>path</code> trên Service</th><th>URL backend thực sự nhận</th><th>Kết quả hay gặp</th></tr>
  </thead>
  <tbody>
    <tr><td><code>/api/rooms</code></td><td><code>true</code> (mặc định)</td><td><code>/rooms</code></td><td><code>/rooms/A101?floor=2</code></td><td>✅ Đẹp! Cổng giấu tiền tố công khai; Node gắn <code>/rooms/:id</code>.</td></tr>
    <tr><td><code>/api/rooms</code></td><td><code>true</code> (mặc định)</td><td><code>/</code></td><td><code>/A101?floor=2</code></td><td>⚠️ Chỉ chạy nếu backend gắn ngay gốc <code>/:id</code>; không thì <code>404</code>.</td></tr>
    <tr><td><code>/api/rooms</code></td><td><code>false</code></td><td><code>/</code></td><td><code>/api/rooms/A101?floor=2</code></td><td>✅ Hợp khi backend tự khai báo sẵn <code>/api/rooms/:id</code> (rất hay gặp ở Spring Boot).</td></tr>
    <tr><td><code>/api/rooms</code></td><td><code>false</code></td><td><code>/rooms</code></td><td><code>/rooms/api/rooms/A101?floor=2</code></td><td>❌ Lỗi lặp đôi tiền tố! Backend trả <code>404 Not Found</code> (chứng minh ở Demo 1, dòng R4).</td></tr>
  </tbody>
</table>

<p><strong>Nếu backend tự tạo link phân trang hoặc redirect thì sao?</strong> Giả sử bạn bật <code>strip_path: true</code> để ngoài gọi <code>/api/rooms</code> còn Node.js chỉ thấy <code>/rooms</code>. Nếu Node.js trả về header <code>Location: /rooms/A101</code> hay trường JSON <code>next: "/rooms?page=2"</code>, trình duyệt gọi theo link đó tới Kong sẽ dính <code>404</code> ngay vì Kong chỉ mở <code>/api/rooms</code>! Kong hỗ trợ gửi kèm header <code>X-Forwarded-Prefix</code> khi cắt tiền tố — hoặc đội backend nên thống nhất trả ID/cursor thay vì đường dẫn nội bộ cứng trong JSON.</p>

<div class="note-ct"><p><strong>Liên hệ thực tế từ cuongthai.com:</strong> Ngày <strong>02/07/2026</strong>, <code>cuongthai.com</code> từng chạy một bản build cũ không gắn route <code>/api/v1/gifs</code> dẫn tới lỗi <code>404</code> ngay trên production; bài học rút ra là dựng cửa kiểm sau deploy (smoke-test) gọi các route GET cốt lõi. Tương tự, nhớ lại <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-3-nginx-nuot-header">Networking 8.3</a> về việc tầng proxy âm thầm ghi đè hoặc nuốt header. Mỗi lần đổi <code>strip_path</code>, <code>service.path</code> hay <code>preserve_host</code> ở cổng, hãy luôn kiểm xem backend <em>thực sự nhận được gì</em> chứ đừng chỉ nhìn lệnh <code>curl</code> bên ngoài.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên rằng <code>strip_path</code> mặc định là <code>true</code> trên Kong (đặc biệt nguy hiểm với route regex!).</strong> Có hai tình huống vỡ ngay lập tức: một là controller Spring Boot đã viết sẵn <code>@RequestMapping("/api/v1/bookings")</code> mà bạn tạo Route <code>paths: ["/api/v1/bookings"]</code> quên đặt <code>strip_path: false</code> — khi client gọi <code>/api/v1/bookings/today</code>, Kong cắt sạch tiền tố và chỉ đẩy <code>/today</code> (còn nếu gọi <code>/api/v1/bookings</code> thì đẩy <code>/</code>) xuống backend ⇒ <code>404</code> hàng loạt. Hai là với route regex như <code>~/v1/bookings/[0-9]+$</code>, Kong 3.x sẽ cắt luôn <em>toàn bộ phần regex khớp được</em> (cắt bay cả số ID <code>42</code>!) — đặt capture group trong regex cũng KHÔNG giữ lại được ID. Cách sửa đúng là đặt <code>strip_path: false</code>, hoặc viết lại đường dẫn gửi xuống backend bằng plugin <code>request-transformer</code> kết hợp named capture (ví dụ <code>~/v1/bookings/(?&lt;id&gt;[0-9]+)$</code> với <code>replace.uri: /bookings/$(uri_captures['id'])</code>).</p></div>

<h3>Thứ tự ưu tiên route: khi hai tấm biển cùng khớp một request, tấm nào thắng?</h3>
<p>Trong Express.js, quy tắc rất đơn giản: dòng <code>app.get(...)</code> nào viết ở <em>trên</em> trong tệp mã thì chạy trước. <strong>API Gateway như Kong KHÔNG hoạt động theo kiểu đó.</strong> Vì route có thể đến từ nhiều tệp YAML hoặc nhiều nhóm cùng gộp cấu hình qua <code>decK</code>, phụ thuộc vào thứ tự dòng sẽ cực kỳ mong manh. Thay vào đó, Kong xếp hạng theo <strong>độ cụ thể (specificity)</strong> — hệt như lễ tân toà nhà chọn giữa hai biển <em>"Mọi khách → thang máy A"</em> và <em>"Khách có thẻ VIP lên tầng 5 → thang máy B"</em>.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nhiều tiêu chí khớp hơn thì thắng (càng cụ thể càng ưu tiên)</div><div class="lz-nsub">Route khớp cả <code>hosts</code> + <code>paths</code> + <code>methods</code> + <code>headers</code> (4 tiêu chí) thắng route chỉ khớp <code>hosts</code> + <code>paths</code> + <code>methods</code> (3 tiêu chí). Nhờ vậy route gắn header beta đè sạch lên route công khai mặc định.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Host chính xác thắng host wildcard</div><div class="lz-nsub">Giữa <code>admin.labflow.local</code> và <code>*.labflow.local</code>, tên miền chính xác cụ thể hơn nên thắng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Route regex (<code>~</code>) LUÔN được xét trước route tiền tố thường — kể cả khi <code>regex_priority: 0</code></div><div class="lz-nsub">Khi các tiêu chí trên bằng nhau, Kong xét route regex (<code>~...</code>) <strong>trước</strong> route tiền tố thường, kể cả khi route regex giữ nguyên mặc định <code>regex_priority: 0</code>! Chỉ khi so giữa <em>hai route regex</em> chồng lấn với nhau thì số <code>regex_priority</code> lớn hơn mới quyết định bên thắng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Giữa các tiền tố thường, tiền tố dài hơn thắng tiền tố ngắn hơn</div><div class="lz-nsub">Giữa <code>/v1/bookings/admin</code> (18 ký tự) và <code>/v1/bookings</code> (12 ký tự), tiền tố dài hơn thắng bất kể cái nào nằm trên trong <code>kong.yml</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Tuyệt đối không dựa vào thứ tự dòng YAML hay tie-breaker ngầm</div><div class="lz-nsub">Kong 3.x mặc định dùng bộ định tuyến <code>router_flavor = traditional_compatible</code> (ngoài ra còn có chế độ <code>expressions</code> cho phép viết biểu thức logic kèm số <code>priority</code> tường minh). Đi làm thật, hãy tách đường dẫn rành mạch, điền rõ <code>regex_priority</code> và viết test tự động kiểm mọi cặp route dễ đụng nhau.</div></div></div>
</div>

<p><strong>Nếu một bạn mới thêm route regex quá rộng thì sao?</strong> Có hai kiểu che khuất cực hay gặp: một là thêm <code>~/v1/bookings/.+$</code> đặt <code>regex_priority: 50</code> làm nó nuốt trọn <code>~/v1/bookings/[0-9]+$</code> (<code>regex_priority: 20</code>). Hai là do Kong luôn xét regex trước tiền tố thường khi cùng số tiêu chí và cùng độ cụ thể của host, chỉ cần một route regex giữ mặc định <code>regex_priority: 0</code> (như <code>~/v1/reports/.+$</code>) cũng âm thầm đè chết route tiền tố dài hơn <code>/v1/reports/daily</code>! Hiện tượng này gọi là <strong>shadow route (route bóng đen che khuất route khác)</strong>. Vì cú pháp YAML hoàn toàn hợp lệ nên Kong không hề báo lỗi lúc nạp; lỗi chỉ lộ ra khi người dùng gọi tới tuyến bị che và bị đẩy nhầm sang service khác.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng thứ tự dòng trong <code>kong.yml</code> quyết định ưu tiên giống <code>app.use()</code> của Express.js.</strong> Viết route chi tiết ở dòng 10 và route tổng quát ở dòng 50 — hay đổi chỗ hai khối khi gộp nhánh Git — <em>không</em> điều khiển được bộ định tuyến truyền thống của Kong. Nếu hai route regex chồng lấn cùng để <code>regex_priority</code> mặc định bằng <code>0</code>, bên thắng có thể trở nên khó lường giữa các lần nạp. Luôn khai báo <code>regex_priority</code> rõ ràng (hoặc tách hẳn tiền tố) và chạy bộ test kiểm tra route trong CI.</p></div>

<h3>Chạy thử từng bước: hai demo Node.js chạy thật và cấu hình Kong 3.9 DB-less tương đương</h3>
<p>Ta giữ rạch ròi hai lớp: trước hết là <strong>hai chương trình Node.js 22+ tự đủ chạy thật trên máy soạn (macOS arm64, Node v22.23.3 — output chép nguyên văn bên dưới; thời gian trên máy bạn sẽ khác)</strong>; sau đó là <strong>tệp <code>kong.yml</code> DB-less bản <code>kong:3.9</code> và chuỗi lệnh <code>curl</code></strong> để bạn tự chạy với Docker trên máy mình (ghi rõ chưa chạy trên máy soạn vì máy soạn không cài Docker/Kong).</p>

<p><strong>Demo 1 — Tách Service và Route, khớp 4 trục, <code>strip_path</code>, <code>preserve_host</code> và thứ tự ưu tiên:</strong> Lưu và chạy tệp <code>chay/api-gateway-1-1-service-route/01-service-route-matcher.mjs</code>. Để ý các route rộng hơn được cố tình đặt <em>phía trên</em> các route hẹp hơn trong mảng <code>routes</code> để chứng minh thứ tự ưu tiên không phụ thuộc thứ tự khai báo:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-1-service-route/01-service-route-matcher.mjs</span>
<span class="tok-comment">// Gateway mini minh hoạ tách Service/Route, khớp 4 trục (tiền tố chuỗi kiểu Kong &amp; regex ~,</span>
<span class="tok-comment">// host chính xác &amp; wildcard, method, header), luật ưu tiên kiểu Kong (regex ~ luôn trước</span>
<span class="tok-comment">// tiền tố thường kể cả khi regex_priority = 0), strip_path và preserve_host.</span>
<span class="tok-comment">// Chạy với Node 22+: node chay/api-gateway-1-1-service-route/01-service-route-matcher.mjs</span>

import http from 'node:http';

const PORT_GATEWAY = 21410;
const PORT_ROOMS = 21411;
const PORT_BOOKINGS = 21412;

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

<span class="tok-comment">// ---- 1. Hai backend giả (LabFlow Rooms trên Node, Bookings trên Spring Boot) ----</span>
const roomsBackend = http.createServer((req, res) =&gt; {
  const pathOnly = (req.url || '/').split('?')[0];
  if (pathOnly.startsWith('/rooms') || pathOnly.startsWith('/internal/v2/rooms')) {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        backend: 'rooms-node',
        method: req.method,
        receivedPath: req.url,
        receivedHost: req.headers.host,
      }),
    );
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(
    JSON.stringify({
      backend: 'rooms-node',
      error: 'Backend route not found',
      receivedPath: req.url,
    }),
  );
});

const bookingsBackend = http.createServer((req, res) =&gt; {
  const pathOnly = (req.url || '/').split('?')[0];
  const validBookingPaths =
    pathOnly === '/bookings/today' ||
    pathOnly === '/bookings/admin' ||
    pathOnly === '/v1/reports/daily' ||
    /^&#92;/v1&#92;/bookings&#92;/[0-9]+$/.test(pathOnly);
  if (validBookingPaths) {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        backend: 'bookings-spring',
        method: req.method,
        receivedPath: req.url,
        receivedHost: req.headers.host,
      }),
    );
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(
    JSON.stringify({
      backend: 'bookings-spring',
      error: 'Backend route not found',
      receivedPath: req.url,
    }),
  );
});

<span class="tok-comment">// ---- 2. Khai báo Services &amp; Routes (mô phỏng đúng luật traditional router Kong 3.x) ----</span>
const services = {
  'rooms-service': { protocol: 'http', host: '127.0.0.1', port: PORT_ROOMS, path: '/rooms' },
  'rooms-v2-service': { protocol: 'http', host: '127.0.0.1', port: PORT_ROOMS, path: '/internal/v2/rooms' },
  'bookings-service': { protocol: 'http', host: '127.0.0.1', port: PORT_BOOKINGS, path: '/bookings' },
  'bookings-admin-service': { protocol: 'http', host: '127.0.0.1', port: PORT_BOOKINGS, path: '/bookings/admin' },
  'bookings-v1-raw-service': { protocol: 'http', host: '127.0.0.1', port: PORT_BOOKINGS, path: '/' },
};

<span class="tok-comment">// Cố tình đặt route rộng LÊN TRÊN route hẹp để chứng minh thứ tự dòng không quyết định!</span>
const routes = [
  {
    name: 'rooms-public-get',
    service: 'rooms-service',
    hosts: ['api.labflow.local'],
    paths: ['/api/rooms'],
    methods: ['GET'],
    strip_path: true,
    preserve_host: false,
  },
  {
    name: 'rooms-beta-header',
    service: 'rooms-v2-service',
    hosts: ['api.labflow.local'],
    paths: ['/api/rooms'],
    methods: ['GET'],
    headers: { 'x-labflow-beta': ['true'] },
    strip_path: true,
    preserve_host: false,
  },
  {
    name: 'bookings-forgot-strip',
    service: 'bookings-service',
    hosts: ['api.labflow.local'],
    paths: ['/api/bookings'],
    methods: ['GET'],
    strip_path: false,
    preserve_host: false,
  },
  {
    name: 'bookings-wildcard-host',
    service: 'bookings-service',
    hosts: ['*.labflow.local'],
    paths: ['/v1/bookings'],
    methods: ['GET'],
    strip_path: true,
    preserve_host: true,
  },
  {
    name: 'bookings-admin-exact-host',
    service: 'bookings-admin-service',
    hosts: ['admin.labflow.local'],
    paths: ['/v1/bookings/admin'],
    methods: ['GET'],
    strip_path: true,
    preserve_host: false,
  },
  {
    name: 'bookings-regex-generic',
    service: 'bookings-v1-raw-service',
    hosts: ['api.labflow.local'],
    paths: ['~/v1/bookings/.+$'],
    methods: ['GET'],
    regex_priority: 5,
    strip_path: false,
    preserve_host: false,
  },
  {
    name: 'bookings-regex-numeric-id',
    service: 'bookings-v1-raw-service',
    hosts: ['api.labflow.local'],
    paths: ['~/v1/bookings/[0-9]+$'],
    methods: ['GET'],
    regex_priority: 20,
    strip_path: false,
    preserve_host: false,
  },
  {
    name: 'reports-prefix-long',
    service: 'bookings-v1-raw-service',
    hosts: ['api.labflow.local'],
    paths: ['/v1/reports/daily'],
    methods: ['GET'],
    strip_path: false,
    preserve_host: false,
  },
  {
    name: 'reports-regex-prio-0',
    service: 'bookings-v1-raw-service',
    hosts: ['api.labflow.local'],
    paths: ['~/v1/reports/.+$'],
    methods: ['GET'],
    regex_priority: 0,
    strip_path: false,
    preserve_host: false,
  },
];

<span class="tok-comment">// ---- 3. Bộ khớp &amp; xếp hạng ưu tiên (AND giữa các trường, OR trong mỗi mảng) ----</span>
function matchHost(patterns, reqHost) {
  const cleanHost = (reqHost || '').toLowerCase().split(':')[0];
  let best = null;
  for (const p of patterns) {
    const lp = p.toLowerCase();
    if (lp.startsWith('*.')) {
      const suffix = lp.slice(1);
      if (cleanHost.endsWith(suffix) &amp;&amp; cleanHost.length &gt; suffix.length) {
        if (!best || best.kind === 'wildcard') best = { kind: 'wildcard', matched: p };
      }
    } else if (cleanHost === lp) {
      best = { kind: 'exact', matched: p };
      break;
    }
  }
  return best;
}

function matchPath(patterns, reqPath) {
  let bestRegex = null;
  let bestPrefix = null;
  for (const p of patterns) {
    if (p.startsWith('~')) {
      <span class="tok-comment">// Kong luôn khớp regex từ đầu path (ngầm neo ^ ở đầu)</span>
      const re = new RegExp('^(?:' + p.slice(1) + ')');
      const m = reqPath.match(re);
      if (m &amp;&amp; !bestRegex) bestRegex = { kind: 'regex', matched: m[0], pattern: p };
    } else if (reqPath.startsWith(p)) {
      <span class="tok-comment">// Traditional router của Kong khớp path thường theo tiền tố chuỗi (KHÔNG theo ranh giới đoạn):</span>
      <span class="tok-comment">// "/api/rooms" khớp cả "/api/roomsabc" nếu không khoá bằng ["~/api/rooms$", "/api/rooms/"].</span>
      if (!bestPrefix || p.length &gt; bestPrefix.matched.length) {
        bestPrefix = { kind: 'prefix', matched: p, pattern: p };
      }
    }
  }
  return bestRegex || bestPrefix;
}

function matchHeaders(expectedHeaders, reqHeaders) {
  for (const [k, allowedValues] of Object.entries(expectedHeaders)) {
    const actual = reqHeaders[k.toLowerCase()];
    if (!actual || !allowedValues.includes(String(actual))) return false;
  }
  return true;
}

function evaluateRoute(route, req, pathOnly) {
  let criteriaCount = 0;
  let hostResult = null;
  let pathResult = null;

  if (route.hosts?.length) {
    criteriaCount++;
    hostResult = matchHost(route.hosts, req.headers.host);
    if (!hostResult) return null;
  }
  if (route.paths?.length) {
    criteriaCount++;
    pathResult = matchPath(route.paths, pathOnly);
    if (!pathResult) return null;
  }
  if (route.methods?.length) {
    criteriaCount++;
    if (!route.methods.includes(req.method)) return null;
  }
  if (route.headers &amp;&amp; Object.keys(route.headers).length &gt; 0) {
    criteriaCount++;
    if (!matchHeaders(route.headers, req.headers)) return null;
  }

  return {
    route,
    criteriaCount,
    exactHost: hostResult?.kind === 'exact' ? 1 : 0,
    isRegex: pathResult?.kind === 'regex' ? 1 : 0,
    prefixLen: pathResult?.kind === 'prefix' ? pathResult.matched.length : 0,
    regexPriority: route.regex_priority ?? 0,
    matchedPathSegment: pathResult?.matched ?? '',
  };
}

function selectWinningRoute(req, pathOnly) {
  const candidates = [];
  for (const route of routes) {
    const hit = evaluateRoute(route, req, pathOnly);
    if (hit) candidates.push(hit);
  }
  if (!candidates.length) return null;

  candidates.sort((a, b) =&gt; {
    <span class="tok-comment">// 1. Nhiều tiêu chí khớp hơn thắng</span>
    if (b.criteriaCount !== a.criteriaCount) return b.criteriaCount - a.criteriaCount;
    <span class="tok-comment">// 2. Host chính xác thắng wildcard</span>
    if (b.exactHost !== a.exactHost) return b.exactHost - a.exactHost;
    <span class="tok-comment">// 3. Regex (~) LUÔN đứng trước tiền tố thường, kể cả khi regex_priority = 0</span>
    if (b.isRegex !== a.isRegex) return b.isRegex - a.isRegex;
    <span class="tok-comment">// 4. Giữa các regex, số regex_priority lớn hơn thắng</span>
    if (a.isRegex &amp;&amp; b.isRegex &amp;&amp; b.regexPriority !== a.regexPriority) {
      return b.regexPriority - a.regexPriority;
    }
    <span class="tok-comment">// 5. Giữa các tiền tố thường, tiền tố dài hơn thắng</span>
    return b.prefixLen - a.prefixLen;
  });

  return candidates[0];
}

function buildUpstreamPath(service, hit, pathOnly, queryString) {
  const svcBase = service.path === '/' ? '' : service.path.replace(/&#92;/$/, '');
  const tail = hit.route.strip_path ? pathOnly.slice(hit.matchedPathSegment.length) : pathOnly;
  const combined = &#96;&#36;{svcBase}&#36;{tail.startsWith('/') || tail === '' ? tail : '/' + tail}&#96; || '/';
  return queryString ? &#96;&#36;{combined}?&#36;{queryString}&#96; : combined;
}

const gateway = http.createServer((req, res) =&gt; {
  const [pathOnly, queryString = ''] = (req.url || '/').split('?');
  const winner = selectWinningRoute(req, pathOnly);

  if (!winner) {
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no Route matched with those values' }));
    return;
  }

  const svc = services[winner.route.service];
  const upstreamPath = buildUpstreamPath(svc, winner, pathOnly, queryString);
  const outboundHost = winner.route.preserve_host
    ? req.headers.host
    : &#96;&#36;{svc.host}:&#36;{svc.port}&#96;;

  const proxyReq = http.request(
    {
      hostname: svc.host,
      port: svc.port,
      method: req.method,
      path: upstreamPath,
      headers: { host: outboundHost, 'x-forwarded-prefix': winner.matchedPathSegment },
    },
    (proxyRes) =&gt; {
      const chunks = [];
      proxyRes.on('data', (c) =&gt; chunks.push(c));
      proxyRes.on('end', () =&gt; {
        res.writeHead(proxyRes.statusCode || 502, {
          'content-type': 'application/json',
          'x-matched-route': winner.route.name,
          'x-matched-service': winner.route.service,
          'x-upstream-path': upstreamPath,
        });
        res.end(Buffer.concat(chunks));
      });
    },
  );
  proxyReq.on('error', () =&gt; {
    res.writeHead(502, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'Bad Gateway' }));
  });
  proxyReq.end();
});

function sendViaGateway({ label, method = 'GET', host, path, headers = {} }) {
  return new Promise((resolve, reject) =&gt; {
    const req = http.request(
      { hostname: '127.0.0.1', port: PORT_GATEWAY, method, path, headers: { host, ...headers } },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          resolve({ label, status: res.statusCode, headers: res.headers, body });
        });
      },
    );
    req.on('error', reject);
    req.end();
  });
}

const safetyTimer = setTimeout(() =&gt; process.exit(1), 15000);
safetyTimer.unref();

try {
  await listen(roomsBackend, PORT_ROOMS);
  await listen(bookingsBackend, PORT_BOOKINGS);
  await listen(gateway, PORT_GATEWAY);

  console.log('=== Demo 1: Service vs Route matching, strip_path &amp; priority ===');
  const cases = [
    { label: 'R1 public GET rooms (strip_path: true)', host: 'api.labflow.local', path: '/api/rooms/A101' },
    { label: 'R2 beta header wins over public route', host: 'api.labflow.local', path: '/api/rooms/A101', headers: { 'x-labflow-beta': 'true' } },
    { label: 'R3 DELETE rejected (method mismatch)', method: 'DELETE', host: 'api.labflow.local', path: '/api/rooms/A101' },
    { label: 'R4 forgot strip_path (false -&gt; backend 404)', host: 'api.labflow.local', path: '/api/bookings/today' },
    { label: 'R5 wildcard host + preserve_host: true', host: 'tenant-a.labflow.local', path: '/v1/bookings/today' },
    { label: 'R6 exact host + longer prefix beats wildcard', host: 'admin.labflow.local', path: '/v1/bookings/admin' },
    { label: 'R7 regex_priority 20 beats 5 despite YAML order', host: 'api.labflow.local', path: '/v1/bookings/42' },
    { label: 'R8 unmatched path -&gt; gateway 404', host: 'api.labflow.local', path: '/api/unknown' },
    { label: 'R9 regex (priority 0) beats longer plain prefix', host: 'api.labflow.local', path: '/v1/reports/daily' },
    { label: 'R10 raw prefix /api/rooms matches /api/roomsabc', host: 'api.labflow.local', path: '/api/roomsabc' },
  ];

  for (const c of cases) {
    const r = await sendViaGateway(c);
    const route = r.headers['x-matched-route'] || 'NONE';
    const detail = r.body.receivedPath
      ? &#96;backend=&#36;{r.body.backend} receivedPath=&#36;{r.body.receivedPath} receivedHost=&#36;{r.body.receivedHost || 'n/a'}&#36;{r.body.error ? &#96; error="&#36;{r.body.error}"&#96; : ''}&#96;
      : &#96;msg="&#36;{r.body.message || r.body.error}"&#96;;
    console.log(&#96;[&#36;{c.label}] -&gt; HTTP &#36;{r.status} | route=&#36;{route} | &#36;{detail}&#96;);
  }
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([close(gateway), close(roomsBackend), close(bookingsBackend)]);
}</code></pre>

<p>Kết quả chạy thật lệnh <code>node chay/api-gateway-1-1-service-route/01-service-route-matcher.mjs</code> trên máy soạn (macOS arm64, Node v22.23.3):</p>
<div class="out">=== Demo 1: Service vs Route matching, strip_path &amp; priority ===
[R1 public GET rooms (strip_path: true)] -&gt; HTTP 200 | route=rooms-public-get | backend=rooms-node receivedPath=/rooms/A101 receivedHost=127.0.0.1:21411
[R2 beta header wins over public route] -&gt; HTTP 200 | route=rooms-beta-header | backend=rooms-node receivedPath=/internal/v2/rooms/A101 receivedHost=127.0.0.1:21411
[R3 DELETE rejected (method mismatch)] -&gt; HTTP 404 | route=NONE | msg="no Route matched with those values"
[R4 forgot strip_path (false -&gt; backend 404)] -&gt; HTTP 404 | route=bookings-forgot-strip | backend=bookings-spring receivedPath=/bookings/api/bookings/today receivedHost=n/a error="Backend route not found"
[R5 wildcard host + preserve_host: true] -&gt; HTTP 200 | route=bookings-wildcard-host | backend=bookings-spring receivedPath=/bookings/today receivedHost=tenant-a.labflow.local
[R6 exact host + longer prefix beats wildcard] -&gt; HTTP 200 | route=bookings-admin-exact-host | backend=bookings-spring receivedPath=/bookings/admin receivedHost=127.0.0.1:21412
[R7 regex_priority 20 beats 5 despite YAML order] -&gt; HTTP 200 | route=bookings-regex-numeric-id | backend=bookings-spring receivedPath=/v1/bookings/42 receivedHost=127.0.0.1:21412
[R8 unmatched path -&gt; gateway 404] -&gt; HTTP 404 | route=NONE | msg="no Route matched with those values"
[R9 regex (priority 0) beats longer plain prefix] -&gt; HTTP 200 | route=reports-regex-prio-0 | backend=bookings-spring receivedPath=/v1/reports/daily receivedHost=127.0.0.1:21412
[R10 raw prefix /api/rooms matches /api/roomsabc] -&gt; HTTP 200 | route=rooms-public-get | backend=rooms-node receivedPath=/rooms/abc receivedHost=127.0.0.1:21411</div>

<p>Đọc kỹ 10 dòng trên — mỗi dòng chứng minh một cơ chế xương sống của gateway:</p>
<ul>
  <li><strong>R1 so với R2:</strong> Cả hai gọi y hệt một URL (<code>/api/rooms/A101</code>), nhưng chỉ cần thêm <code>x-labflow-beta: true</code>, số tiêu chí tăng từ 3 lên 4 nên <code>rooms-beta-header</code> thắng và lái sang <code>/internal/v2/rooms/A101</code>.</li>
  <li><strong>R3 so với R4 (hai mã 404 hoàn toàn khác nhau!):</strong> Hãy nhìn xem ai trả <code>404</code>. Ở <code>R3</code>, <code>route=NONE</code> nghĩa là <strong>chính gateway từ chối ngay ở cửa</strong> vì không cho phép <code>DELETE</code>. Còn ở <code>R4</code>, <code>route=bookings-forgot-strip</code> đã khớp, gửi đường dẫn bị lặp <code>/bookings/api/bookings/today</code> xuống rồi <strong>backend trả 404</strong>! Biết phân biệt <em>404 của gateway</em> với <em>404 của backend</em> cứu bạn hàng giờ gỡ lỗi khi đi làm.</li>
  <li><strong>R5 so với R6:</strong> Ở <code>R5</code>, <code>preserve_host: true</code> giữ nguyên <code>receivedHost=tenant-a.labflow.local</code> xuống backend. Ở <code>R6</code>, <code>admin.labflow.local</code> + <code>/v1/bookings/admin</code> thắng route wildcard nằm phía trên nó.</li>
  <li><strong>R7 &amp; R9:</strong> Ở <code>R7</code>, dù <code>bookings-regex-generic</code> (<code>regex_priority: 5</code>) viết <em>phía trên</em> <code>bookings-regex-numeric-id</code> (<code>regex_priority: 20</code>), mức ưu tiên 20 vẫn thắng. Ở <code>R9</code>, <code>reports-regex-prio-0</code> (<code>regex_priority: 0</code>) vẫn thắng route tiền tố dài hơn <code>reports-prefix-long</code> (<code>/v1/reports/daily</code>) vì Kong luôn xét regex trước tiền tố thường khi cùng số tiêu chí và cùng độ cụ thể của host.</li>
  <li><strong>R10:</strong> Gọi <code>/api/roomsabc</code> vẫn khớp <code>rooms-public-get</code> (<code>paths: ["/api/rooms"]</code>) vì Kong khớp tiền tố chuỗi thô — chứng minh vì sao tuyến nhạy cảm cần khoá ranh giới bằng <code>["~/api/admin$", "/api/admin/"]</code>.</li>
</ul>

<p><strong>Hai backend chạy thường trú để thử với Kong trong Docker (<code>03-labflow-backends.mjs</code>):</strong> Đừng trỏ Kong trong Docker vào Demo 1 — Demo 1 chỉ nghe <code>127.0.0.1</code> và tự đóng ngay sau khi in xong 10 dòng (gọi từ Kong sẽ nhận ngay <code>502 Bad Gateway</code>, và trên Linux container Docker cũng không gọi được tới tiến trình chỉ nghe <code>127.0.0.1</code>). Thay vào đó, mở <strong>Terminal 1</strong> chạy tệp nhỏ dưới đây để lắng nghe thường trú trên <code>0.0.0.0:21411</code> và <code>0.0.0.0:21412</code> (trả lại đúng path và header <code>Host</code> nó nhận được). Nhớ giữ dòng <code>extra_hosts: ["host.docker.internal:host-gateway"]</code> trong tệp Compose chạy Kong (như đã thiết lập ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a>) để máy Linux cũng phân giải được <code>host.docker.internal</code> giống macOS/Windows:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-1-service-route/03-labflow-backends.mjs</span>
<span class="tok-comment">// Hai backend giả chạy thường trú để thử kong:3.9 DB-less (kong.yml + 5 lệnh curl).</span>
<span class="tok-comment">// Nghe trên 0.0.0.0:21411 (rooms-node) và 0.0.0.0:21412 (bookings-spring) để container Docker</span>
<span class="tok-comment">// trên Linux (cùng extra_hosts: ["host.docker.internal:host-gateway"]) lẫn macOS/Windows gọi tới được.</span>
<span class="tok-comment">// Chạy ở Terminal 1: node chay/api-gateway-1-1-service-route/03-labflow-backends.mjs</span>

import http from 'node:http';

const HOST = '0.0.0.0';
const PORT_ROOMS = 21411;
const PORT_BOOKINGS = 21412;

const roomsServer = http.createServer((req, res) =&gt; {
  const pathOnly = (req.url || '/').split('?')[0];
  if (pathOnly.startsWith('/rooms') || pathOnly.startsWith('/internal/v2/rooms')) {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        backend: 'rooms-node',
        method: req.method,
        receivedPath: req.url,
        receivedHost: req.headers.host,
      }),
    );
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(
    JSON.stringify({
      backend: 'rooms-node',
      error: 'Backend route not found',
      receivedPath: req.url,
      receivedHost: req.headers.host,
    }),
  );
});

const bookingsServer = http.createServer((req, res) =&gt; {
  const pathOnly = (req.url || '/').split('?')[0];
  const validBookingPaths =
    pathOnly === '/bookings/today' ||
    pathOnly === '/bookings/admin' ||
    /^&#92;/v1&#92;/bookings&#92;/[0-9]+$/.test(pathOnly);
  if (validBookingPaths) {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        backend: 'bookings-spring',
        method: req.method,
        receivedPath: req.url,
        receivedHost: req.headers.host,
      }),
    );
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(
    JSON.stringify({
      backend: 'bookings-spring',
      error: 'Backend route not found',
      receivedPath: req.url,
      receivedHost: req.headers.host,
    }),
  );
});

roomsServer.listen(PORT_ROOMS, HOST, () =&gt; {
  console.log(&#96;rooms-node listening on http://&#36;{HOST}:&#36;{PORT_ROOMS}&#96;);
});
bookingsServer.listen(PORT_BOOKINGS, HOST, () =&gt; {
  console.log(&#96;bookings-spring listening on http://&#36;{HOST}:&#36;{PORT_BOOKINGS}&#96;);
});

const shutdown = () =&gt; {
  roomsServer.close();
  bookingsServer.close();
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);</code></pre>

<p><strong>Cấu hình Kong OSS <code>kong:3.9</code> DB-less tương đương (<code>kong.yml</code>) và chuỗi lệnh <code>curl</code></strong> <em>(đoạn này không chạy trên máy soạn — cần Docker và <code>kong:3.9</code> trên máy của bạn; hành vi khớp route, cắt tiền tố và ưu tiên tương đương đã chạy thật ở Demo 1 phía trên)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Cấu hình khai báo DB-less cho Kong OSS 3.9 (_format_version: "3.0")</span>
_format_version: "3.0"
_transform: true

services:
  - name: rooms-service
    url: http://host.docker.internal:21411/rooms
    retries: 2
    connect_timeout: 5000
    read_timeout: 15000
    write_timeout: 15000
    routes:
      - name: rooms-public-get
        hosts: ["api.labflow.local"]
        paths: ["/api/rooms"]
        methods: ["GET"]
        strip_path: true
        preserve_host: false

  - name: rooms-v2-service
    url: http://host.docker.internal:21411/internal/v2/rooms
    routes:
      - name: rooms-beta-header
        hosts: ["api.labflow.local"]
        paths: ["/api/rooms"]
        methods: ["GET"]
        headers:
          x-labflow-beta: ["true"]
        strip_path: true
        preserve_host: false

  - name: bookings-service
    url: http://host.docker.internal:21412/bookings
    routes:
      - name: bookings-wildcard-host
        hosts: ["*.labflow.local"]
        paths: ["/v1/bookings"]
        methods: ["GET"]
        strip_path: true
        preserve_host: true

  - name: bookings-v1-raw-service
    url: http://host.docker.internal:21412
    routes:
      - name: bookings-regex-generic
        hosts: ["api.labflow.local"]
        paths: ["~/v1/bookings/.+$"]
        methods: ["GET"]
        regex_priority: 5
        strip_path: false
      - name: bookings-regex-numeric-id
        hosts: ["api.labflow.local"]
        paths: ["~/v1/bookings/[0-9]+$"]
        methods: ["GET"]
        regex_priority: 20
        strip_path: false</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Terminal 1: giữ 03-labflow-backends.mjs đang chạy trên 0.0.0.0:21411 &amp; 21412</span>
<span class="tok-comment"># Terminal 2: bật kong:3.9 DB-less (Bài 0.2, có extra_hosts: ["host.docker.internal:host-gateway"]),</span>
<span class="tok-comment">#             nạp kong.yml rồi gõ 5 lệnh curl sau:</span>
<span class="tok-comment"># 1. Route GET công khai -&gt; sẽ thấy HTTP 200 (backend nhận /rooms/A101)</span>
curl -i -H "Host: api.labflow.local" http://127.0.0.1:8000/api/rooms/A101

<span class="tok-comment"># 2. Header beta đè lên route công khai -&gt; sẽ thấy HTTP 200 (backend nhận /internal/v2/rooms/A101)</span>
curl -i -H "Host: api.labflow.local" -H "x-labflow-beta: true" http://127.0.0.1:8000/api/rooms/A101

<span class="tok-comment"># 3. Sai phương thức -&gt; sẽ thấy HTTP 404 {"message":"no Route matched with those values"}</span>
curl -i -X DELETE -H "Host: api.labflow.local" http://127.0.0.1:8000/api/rooms/A101

<span class="tok-comment"># 4. Wildcard subdomain + preserve_host: true -&gt; sẽ thấy HTTP 200 (backend thấy Host: tenant-a.labflow.local)</span>
curl -i -H "Host: tenant-a.labflow.local" http://127.0.0.1:8000/v1/bookings/today

<span class="tok-comment"># 5. Regex ID số thắng (regex_priority: 20 &gt; 5) -&gt; sẽ thấy HTTP 200 (backend nhận /v1/bookings/42)</span>
curl -i -H "Host: api.labflow.local" http://127.0.0.1:8000/v1/bookings/42</code></pre>

<p>Khi <code>03-labflow-backends.mjs</code> đang chạy ở Terminal 1 và <code>kong:3.9</code> đã khai báo <code>extra_hosts: ["host.docker.internal:host-gateway"]</code>, lệnh 1, 2, 4 và 5 sẽ trả <code>HTTP/1.1 200 OK</code> kèm các header đặc trưng của Kong (<code>Via</code>, <code>X-Kong-Upstream-Latency</code>, <code>X-Kong-Proxy-Latency</code>) cùng JSON in rõ <code>receivedPath</code> và <code>receivedHost</code>, còn lệnh 3 sẽ trả <code>HTTP/1.1 404 Not Found</code> với thân JSON <code>{"message":"no Route matched with those values"}</code>. Nhớ lại Bài 0.2: ở chế độ DB-less bạn có thể sửa <code>strip_path</code> hay <code>regex_priority</code> rồi nạp nóng bằng <code>POST http://127.0.0.1:8001/config</code> mà không cần khởi động lại container. Còn việc chia một Service ra nhiều máy chủ backend để cân bằng tải và kiểm tra sức khoẻ sẽ học ngay ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Bài 1.2</a>.</p>

<h3>Góc kẻ xấu &amp; sự cố thật: vượt route bằng <code>../</code>, giả mạo header <code>Host</code> và lỗi cấu hình lan toàn hệ</h3>
<p>Định tuyến trông có vẻ vô hại cho tới khi bạn đặt mình vào góc nhìn kẻ tấn công đang rà quét cửa vào. Cả ba lỗ hổng dưới đây đều gắn trực tiếp với các rủi ro hàng đầu trong <strong>OWASP API Security Top 10 (2023)</strong> (<em>Broken Function Level Authorization</em> và <em>Security Misconfiguration</em>):</p>
<ol>
  <li><strong>Lệch chuẩn hoá đường dẫn (path traversal với <code>/../</code> ở proxy tự viết hoặc không chuẩn hoá):</strong> Một proxy tự viết (như BFF gateway bằng Node/Express) chỉ kiểm URL thô bắt đầu bằng <code>/api/public</code>, cắt bỏ <code>/api</code> rồi đẩy <code>/public/../internal/export-keys</code> xuống phía sau: nếu backend (hoặc một tầng phía sau) có chuẩn hoá <code>..</code> thì sẽ chạy vào <code>/internal/export-keys</code> — không phải framework nào cũng làm vậy (Express mặc định không tự chuẩn hoá <code>..</code> khi định tuyến), nhưng một số máy chủ hay proxy phía sau lại có. <strong>Sự thật quan trọng về Kong 3.x:</strong> Kong 3.x <em>luôn</em> chuẩn hoá URI đến theo <strong>RFC 3986</strong> trước khi khớp route — bỏ dot-segment (<code>.</code>, <code>..</code>), giải mã ký tự unreserved như <code>%2e</code> và gộp dấu gạch chéo lặp (<code>//</code>) — nên <code>/api/public/../internal/export-keys</code> được rút gọn thành <code>/api/internal/export-keys</code> và <strong>không</strong> lọt qua route <code>/api/public</code> trên Kong. Tuy vậy, bạn vẫn phải chuẩn hoá trước khi khớp ở bất kỳ proxy tự viết nào, không bao giờ bảo vệ endpoint nhạy cảm bằng cách "giấu URL", và lưu ý: <strong>nếu muốn tự thử gửi đường dẫn chứa <code>..</code> bằng <code>curl</code>, bắt buộc phải thêm cờ <code>--path-as-is</code></strong> (nếu không, chính <code>curl</code> sẽ tự rút gọn <code>..</code> trước khi gửi gói tin đi).</li>
  <li><strong>Lệch ranh giới tiền tố (dính cả ở tiền tố thường của Kong!):</strong> Giống hệt <code>rawPath.startsWith('/api/admin')</code>, tiền tố thường <code>paths: ["/api/admin"]</code> của Kong khớp theo tiền tố chuỗi nên sẽ nuốt nhầm <code>/api/admin-docs</code> — vừa làm hỏng trang tài liệu công khai, vừa áp sai chuỗi plugin. <strong>Cách phòng:</strong> trong Kong, khoá ranh giới rõ ràng bằng hai path <code>paths: ["~/api/admin$", "/api/admin/"]</code>, và viết test tự động cho mọi cặp tiền tố gần tên nhau.</li>
  <li><strong>Giả mạo header <code>Host</code> và header tuỳ chỉnh:</strong> Như đã thấy ở <a href="/courses/nginx/learn?lessonSlug=nginx-1-4-host-la-dau-vao">Nginx 1.4</a>, <code>Host</code> chỉ là chuỗi chữ do client tự điền. Bất kỳ ai ngoài Internet đều gõ được <code>curl -H "Host: internal.labflow.local" http://cong-cua-ban/admin/panel</code> hoặc tự bịa <code>x-labflow-beta: true</code>. <strong>Cách phòng:</strong> Route chỉ là <em>biển chỉ đường</em>, TUYỆT ĐỐI không phải <em>ổ khoá</em>. Mọi route nhạy cảm bắt buộc phải gắn xác thực (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Bài 2.1</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a>) và chặn mạng/IP (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a>).</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Dò cửa</span><span class="lz-t">Kẻ xấu gửi request lệch chuẩn</span><span class="lz-d">Thử <code>curl --path-as-is .../api/public/../internal/export-keys</code>, dò <code>/api/admin-docs</code> hoặc tự gõ <code>Host: internal.labflow.local</code>.</span></div>
  <div class="lz-step"><span class="lz-k">2. Chuẩn hoá &amp; khoá biên</span><span class="lz-t">Làm sạch URI &amp; chặn ranh giới tiền tố</span><span class="lz-d">Kong 3.x tự chuẩn hoá RFC 3986 sẵn (proxy tự viết phải tự làm); khoá biên tiền tố trong Kong bằng <code>["~/api/admin$", "/api/admin/"]</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3. Kiểm vé</span><span class="lz-t">Không coi Host/header là xác thực</span><span class="lz-d">Ngay cả khi route nhạy cảm đã khớp, plugin xác thực vẫn đòi API key hoặc JWT hợp lệ, trả <code>401</code> với người lạ.</span></div>
  <div class="lz-step"><span class="lz-k">4. Cô lập</span><span class="lz-t">Khoá tuyến nội bộ ở tầng mạng</span><span class="lz-d">Service phía sau từ chối traffic gọi thẳng không qua gateway (như đã làm ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-3-lab">Lab 0</a>) và tách admin khỏi DNS công khai.</span></div>
</div>

<p><strong>Demo 2 — So sánh trực tiếp trên <code>127.0.0.1</code> (Proxy tự viết ngây thơ vs Gateway đã gia cố):</strong> Lưu và chạy tệp <code>chay/api-gateway-1-1-service-route/02-routing-traps-and-security.mjs</code> để nhìn tận mắt một proxy không chuẩn hoá bị vượt qua cả ba bài thử ra sao (và vì sao chuẩn hoá RFC 3986 — có sẵn trong Kong 3.x — cộng với khoá biên tiền tố và xác thực thật là bắt buộc):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-1-service-route/02-routing-traps-and-security.mjs</span>
<span class="tok-comment">// Minh hoạ 3 bẫy &amp; tấn công định tuyến trên 127.0.0.1 cùng cách phòng:</span>
<span class="tok-comment">//   1. Path traversal (/api/public/../internal/export-keys) ở proxy tự viết không chuẩn hoá</span>
<span class="tok-comment">//      (Kong 3.x đã tự chuẩn hoá dot-segment, %2e, // theo RFC 3986 trước khi khớp route;</span>
<span class="tok-comment">//       khi tự thử bằng curl phải dùng cờ --path-as-is)</span>
<span class="tok-comment">//   2. Va chạm ranh giới tiền tố (/api/admin cướp nhầm /api/admin-docs — gặp cả ở Kong</span>
<span class="tok-comment">//      nếu không khoá bằng ["~/api/admin$", "/api/admin/"])</span>
<span class="tok-comment">//   3. Giả mạo header Host (client tự gõ Host: internal.labflow.local khi thiếu xác thực)</span>
<span class="tok-comment">// Chạy với Node 22+: node chay/api-gateway-1-1-service-route/02-routing-traps-and-security.mjs</span>

import http from 'node:http';
import path from 'node:path';

const PORT_BACKEND = 21415;
const PORT_NAIVE_GW = 21416;
const PORT_HARDENED_GW = 21417;
const ADMIN_KEY = 'secret-admin-key-ch1';

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

<span class="tok-comment">// Backend giả lập này chuẩn hoá đường dẫn (một số máy chủ/proxy có làm vậy)</span>
const backend = http.createServer((req, res) =&gt; {
  const normalized = path.posix.normalize((req.url || '/').split('?')[0]);
  if (normalized === '/internal/export-keys') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ LEAK: true, endpoint: normalized, keys: ['live_key_9981'] }));
    return;
  }
  if (normalized === '/admin/panel') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ endpoint: normalized, role: 'admin-panel' }));
    return;
  }
  if (normalized === '/docs/admin-guide') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ endpoint: normalized, audience: 'public-docs' }));
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'backend-404', normalized }));
});

function forward(upstreamPath, res, routeName) {
  const proxyReq = http.request(
    { hostname: '127.0.0.1', port: PORT_BACKEND, method: 'GET', path: upstreamPath },
    (proxyRes) =&gt; {
      const chunks = [];
      proxyRes.on('data', (c) =&gt; chunks.push(c));
      proxyRes.on('end', () =&gt; {
        res.writeHead(proxyRes.statusCode || 502, {
          'content-type': 'application/json',
          'x-matched-route': routeName,
        });
        res.end(Buffer.concat(chunks));
      });
    },
  );
  proxyReq.end();
}

<span class="tok-comment">// Gateway A (NGÂY THƠ): startsWith thô, không chuẩn hoá, tin mỗi header Host</span>
const naiveGateway = http.createServer((req, res) =&gt; {
  const rawPath = (req.url || '/').split('?')[0];
  const reqHost = (req.headers.host || '').split(':')[0];

  if (reqHost === 'internal.labflow.local' &amp;&amp; rawPath.startsWith('/admin')) {
    forward(rawPath, res, 'naive-internal-host');
    return;
  }
  if (rawPath.startsWith('/api/admin')) {
    forward(rawPath.slice('/api'.length) || '/', res, 'naive-admin-prefix');
    return;
  }
  if (rawPath === '/api/admin-docs') {
    forward('/docs/admin-guide', res, 'naive-admin-docs');
    return;
  }
  if (rawPath.startsWith('/api/public')) {
    forward(rawPath.slice('/api'.length), res, 'naive-public-prefix');
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ message: 'no Route matched with those values' }));
});

<span class="tok-comment">// Gateway B (ĐÃ GIA CỐ): chặn '..', kiểm ranh giới đoạn đường dẫn, bắt buộc khoá xác thực</span>
const hardenedGateway = http.createServer((req, res) =&gt; {
  const rawPath = (req.url || '/').split('?')[0];
  const reqHost = (req.headers.host || '').split(':')[0];

  const decoded = decodeURIComponent(rawPath);
  if (decoded.split('/').includes('..')) {
    res.writeHead(400, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'Blocked dot-segment path traversal at gateway' }));
    return;
  }
  const cleanPath = path.posix.normalize(decoded);

  if (reqHost === 'internal.labflow.local' &amp;&amp; (cleanPath === '/admin' || cleanPath.startsWith('/admin/'))) {
    if (req.headers['x-api-key'] !== ADMIN_KEY) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized: Host header is not authentication' }));
      return;
    }
    forward(cleanPath, res, 'hardened-internal-auth');
    return;
  }
  if (cleanPath === '/api/admin' || cleanPath.startsWith('/api/admin/')) {
    forward(cleanPath.slice('/api'.length), res, 'hardened-admin-exact-segment');
    return;
  }
  if (cleanPath === '/api/admin-docs') {
    forward('/docs/admin-guide', res, 'hardened-admin-docs');
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ message: 'no Route matched with those values' }));
});

function rawSend(port, { host, path: reqPath, headers = {} }) {
  return new Promise((resolve, reject) =&gt; {
    const req = http.request(
      { hostname: '127.0.0.1', port, method: 'GET', path: reqPath, headers: { host, ...headers } },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          resolve({
            status: res.statusCode,
            route: res.headers['x-matched-route'] || 'NONE',
            body: JSON.parse(Buffer.concat(chunks).toString('utf8')),
          });
        });
      },
    );
    req.on('error', reject);
    req.end();
  });
}

const safetyTimer = setTimeout(() =&gt; process.exit(1), 15000);
safetyTimer.unref();

try {
  await listen(backend, PORT_BACKEND);
  await listen(naiveGateway, PORT_NAIVE_GW);
  await listen(hardenedGateway, PORT_HARDENED_GW);

  console.log('=== Demo 2: Routing traps &amp; attacks vs hardened gateway ===');
  const attacks = [
    { name: 'Trap 1 — Path traversal (/api/public/../internal/export-keys)', req: { host: 'api.labflow.local', path: '/api/public/../internal/export-keys' } },
    { name: 'Trap 2 — Prefix boundary collision (/api/admin-docs)', req: { host: 'api.labflow.local', path: '/api/admin-docs' } },
    { name: 'Trap 3 — Spoofed Host header without auth (Host: internal.labflow.local)', req: { host: 'internal.labflow.local', path: '/admin/panel' } },
    { name: 'Control — Legitimate admin call with Host + API key', req: { host: 'internal.labflow.local', path: '/admin/panel', headers: { 'x-api-key': ADMIN_KEY } } },
  ];

  for (const a of attacks) {
    const naiveRes = await rawSend(PORT_NAIVE_GW, a.req);
    const hardRes = await rawSend(PORT_HARDENED_GW, a.req);
    console.log(&#96;&#92;n[&#36;{a.name}]&#96;);
    console.log(&#96;  NAIVE    -&gt; HTTP &#36;{naiveRes.status} | route=&#36;{naiveRes.route} | body=&#36;{JSON.stringify(naiveRes.body)}&#96;);
    console.log(&#96;  HARDENED -&gt; HTTP &#36;{hardRes.status} | route=&#36;{hardRes.route} | body=&#36;{JSON.stringify(hardRes.body)}&#96;);
  }
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([close(hardenedGateway), close(naiveGateway), close(backend)]);
}</code></pre>

<p>Kết quả chạy thật chép nguyên văn trên máy soạn (macOS arm64, Node v22.23.3):</p>
<div class="out">=== Demo 2: Routing traps &amp; attacks vs hardened gateway ===

[Trap 1 — Path traversal (/api/public/../internal/export-keys)]
  NAIVE    -&gt; HTTP 200 | route=naive-public-prefix | body={"LEAK":true,"endpoint":"/internal/export-keys","keys":["live_key_9981"]}
  HARDENED -&gt; HTTP 400 | route=NONE | body={"error":"Blocked dot-segment path traversal at gateway"}

[Trap 2 — Prefix boundary collision (/api/admin-docs)]
  NAIVE    -&gt; HTTP 404 | route=naive-admin-prefix | body={"error":"backend-404","normalized":"/admin-docs"}
  HARDENED -&gt; HTTP 200 | route=hardened-admin-docs | body={"endpoint":"/docs/admin-guide","audience":"public-docs"}

[Trap 3 — Spoofed Host header without auth (Host: internal.labflow.local)]
  NAIVE    -&gt; HTTP 200 | route=naive-internal-host | body={"endpoint":"/admin/panel","role":"admin-panel"}
  HARDENED -&gt; HTTP 401 | route=NONE | body={"error":"Unauthorized: Host header is not authentication"}

[Control — Legitimate admin call with Host + API key]
  NAIVE    -&gt; HTTP 200 | route=naive-internal-host | body={"endpoint":"/admin/panel","role":"admin-panel"}
  HARDENED -&gt; HTTP 200 | route=hardened-internal-auth | body={"endpoint":"/admin/panel","role":"admin-panel"}</div>

<p><strong>Nhắc lại từ sự cố thật:</strong> Ngay cả khi không có hacker, một cấu hình định tuyến sai cũng đủ đánh sập cả hệ thống. Trong <strong>sự cố Meta ngày 04/10/2021</strong> (theo báo cáo kỹ thuật chính thức của Meta Engineering), một lệnh cấu hình trong đợt bảo trì định kỳ cắt kết nối mạng xương sống và công cụ kiểm có lỗi nên không chặn, khiến máy chủ DNS tự rút quảng bá BGP toàn cầu. Ở quy mô nhỏ hơn, ngày <strong>18/08/2026</strong>, một ảnh backend dựng nhầm trên <code>cuongthai.com</code> đã làm API trả <code>502 Bad Gateway</code> khoảng bảy phút dù bước build trước đó vẫn xanh. Bài học cho mọi lần sửa route ở gateway đều giống nhau: <strong>coi YAML định tuyến như mã nguồn thật — có review, có test tự động cho các cặp route dễ trùng, và luôn chạy smoke-test sau khi nạp.</strong></p>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Mọi Service và Route nằm trong Git và bắt buộc có người review:</strong> đội ngũ quản lý <code>kong.yml</code> (hoặc chia nhiều tệp <code>decK</code> theo từng team backend — xem sâu ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>) kèm bộ test ma trận route tự động kiểm tra xem URL, host và header nào thắng ở mỗi tuyến.</li>
  <li><strong>Thử trên staging trước khi đẩy production:</strong> nạp đúng tệp YAML đó lên staging rồi chạy script smoke-test kiểm tra cả tuyến phải trả <code>200</code> lẫn tuyến phải chặn <code>404</code>/<code>401</code>.</li>
  <li><strong>Admin API không bao giờ mở ra Internet:</strong> cổng <code>8001</code> khoá chặt trong mạng quản trị nội bộ để không ai chèn được shadow route hay tắt plugin.</li>
  <li><strong>Mỗi client một khoá có hạn và thu hồi được:</strong> tách khoá cho web, app di động và từng đối tác để mọi route theo header hay theo host đều gắn với danh tính kiểm chứng được.</li>
  <li><strong>Theo dõi p95 độ trễ và tỉ lệ 4xx/5xx theo từng Route:</strong> sau đợt nạp cấu hình mà thấy backend đột ngột vọt <code>404</code> thì gần như chắc chắn là lệch <code>strip_path</code>; còn vọt <code>502</code>/<code>504</code> thì soi ngay đích Service phía sau.</li>
  <li><strong>Canary luôn có tiêu chí quay lui viết sẵn:</strong> trước khi chia 5% lưu lượng hoặc mở header beta sang Service v2, đội thống nhất sẵn ngưỡng lỗi/độ trễ để lùi ngay về v1.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Vì sao Kong tách riêng Service và Route thay vì cho ghi thẳng URL backend vào từng Route?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Service đại diện cho một backend phía sau (địa chỉ, đường dẫn gốc, timeout, retries), còn Route là một luật khớp đường vào từ ngoài (path, host, method, header). Vì quan hệ là 1 Service — nhiều Route (ví dụ công khai, webhook, admin), tách đôi giúp không phải lặp lại thông tin kết nối backend, sửa timeout một chỗ là ăn hết, và vẫn gắn được plugin khác nhau (rate limit, xác thực) lên từng Route lẻ.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Nếu hai Route cùng trỏ vào một Service, gắn plugin lên Service khác gì gắn lên một Route?"
    <br /><em>Lỗi trả lời hay gặp:</em> Trả lời mơ hồ kiểu "Service là code còn Route là method" mà không nêu được quan hệ 1-nhiều và cấu hình upstream dùng chung.</li>
  <li><strong>[Fresher → 1–2 năm] "Sau khi đặt Kong đứng trước ứng dụng Spring Boot, mọi request tới <code>/api/v1/bookings/today</code> bỗng nhận <code>404</code> từ Spring Boot. Em kiểm tra cái gì đầu tiên?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Kiểm tra ngay <code>strip_path</code> (mặc định <code>true</code> trên Kong) cùng với <code>service.path</code>. Nếu Spring Boot đã gắn sẵn <code>/api/v1/bookings/today</code> mà Kong cắt mất <code>/api/v1/bookings</code> thì Spring Boot chỉ nhận <code>/today</code> và trả <code>404</code>; ngược lại nếu <code>strip_path: false</code> đi kèm <code>service.path: /bookings</code> thì đường dẫn bị lặp thành <code>/bookings/api/v1/bookings/today</code>. Cách khoanh vùng nhanh là xem thân JSON <code>404</code> đến từ Kong (<code>no Route matched</code>) hay từ Spring Boot.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Nếu vẫn giữ <code>strip_path: true</code>, chuyện gì xảy ra khi backend trả về redirect <code>302 Location</code>?"
    <br /><em>Lỗi trả lời hay gặp:</em> Đi kiểm tường lửa hay DNS trước khi phân biệt <code>404</code> của gateway với <code>404</code> của backend.</li>
  <li><strong>[1–2 năm] "Trong Kong 3.x, nếu hai Route cùng khớp một request thì có phải Route viết ở phía trên trong <code>kong.yml</code> sẽ thắng không?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Không — khác với Express.js, Kong không chạy theo thứ tự dòng trong tệp YAML. Bộ định tuyến xếp hạng theo độ cụ thể: route có nhiều tiêu chí khớp hơn (ví dụ thêm <code>headers</code> ngoài <code>hosts</code> + <code>paths</code>) thắng route ít tiêu chí hơn; host chính xác thắng wildcard; <strong>route regex (<code>~</code>) luôn được xét trước route tiền tố thường kể cả khi <code>regex_priority: 0</code></strong>; giữa các regex thì số <code>regex_priority</code> lớn hơn thắng; còn giữa các tiền tố thường thì tiền tố dài hơn thắng.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao từ Kong 3.0 lại bắt buộc thêm dấu <code>~</code> ở đầu regex path?"
    <br /><em>Lỗi trả lời hay gặp:</em> Tưởng thứ tự từ trên xuống trong YAML quyết định ưu tiên, tưởng tiền tố tĩnh dài hơn thắng regex có <code>regex_priority: 0</code>, hoặc để hai regex chồng lấn cùng mang <code>regex_priority</code> mặc định bằng <code>0</code>.</li>
  <li><strong>[3+ năm / System Design] "Thiết kế chiến lược routing ở gateway cho một SaaS đa khách hàng có subdomain <code>&lt;tenant&gt;.labflow.local</code>, QA nội bộ test v2 bằng header, và tuyến admin tuyệt đối không được rò rỉ."</strong>
    <br /><em>Câu trả lời mẫu:</em> Dùng route wildcard host <code>*.labflow.local</code> bật <code>preserve_host: true</code> để backend đọc đúng tên miền khách hàng; tạo route ưu tiên cao hơn có header beta (ví dụ <code>x-labflow-beta: ["true"]</code>) trỏ sang Service v2 nhưng bắt buộc gắn kiểm quyền/ACL để người lạ không tự gõ header nhảy vào v2; tách tuyến admin trên exact host <code>admin.labflow.local</code> với danh sách <code>methods</code> tường minh, xác thực JWT/API key + chặn IP, chuẩn hoá chặn <code>..</code> ở cổng và chạy test ma trận route trong CI.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao chỉ tách <code>Host: admin.labflow.local</code> trên DNS nội bộ vẫn chưa đủ an toàn?"
    <br /><em>Lỗi trả lời hay gặp:</em> Coi tên miền nội bộ hay custom header là hàng rào bảo mật thay vì gắn xác thực thật và cô lập mạng.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/api-gateway-1-1-service-route/01-service-route-matcher.mjs</code> và đối chiếu đủ 10 dòng (<code>R1</code>–<code>R10</code>). So kỹ <code>R3</code> với <code>R4</code> (<code>404</code> của gateway vs <code>404</code> của backend), <code>R9</code> (regex có <code>regex_priority: 0</code> vẫn thắng tiền tố thường dài hơn) và <code>R10</code> (tiền tố chuỗi <code>/api/rooms</code> khớp cả <code>/api/roomsabc</code>).</li>
    <li>Mở <code>chay/api-gateway-1-1-service-route/01-service-route-matcher.mjs</code>, sửa route <code>bookings-forgot-strip</code> từ <code>strip_path: false</code> thành <code>strip_path: true</code>. Chạy lại và kiểm chứng <code>R4</code> chuyển sang <code>HTTP 200</code> với <code>receivedPath=/bookings/today</code>.</li>
    <li>Trong cùng tệp đó, đổi <code>regex_priority</code> của <code>bookings-regex-generic</code> lên <code>30</code> (giữ <code>bookings-regex-numeric-id</code> ở <code>20</code>). Chạy lại để thấy tận mắt lỗi <strong>shadow route</strong> cướp mất <code>R7</code>, rồi trả về <code>regex_priority: 5</code>.</li>
    <li>Chạy <code>node chay/api-gateway-1-1-service-route/02-routing-traps-and-security.mjs</code> và so <code>NAIVE</code> với <code>HARDENED</code> qua cả 4 tình huống. Thử thêm một ca thứ năm dùng đường dẫn mã hoá URL <code>/api/public/%2e%2e/internal/export-keys</code> để kiểm chứng bước <code>decodeURIComponent</code> trong <code>hardenedGateway</code> chặn gọn bằng <code>HTTP 400</code> (nhớ: khi tự thử đường dẫn chứa <code>..</code> bằng <code>curl</code> phải truyền <code>curl --path-as-is</code>).</li>
    <li>Trên máy cá nhân có Docker: ở <strong>Terminal 1</strong>, chạy hai backend thường trú bằng <code>node chay/api-gateway-1-1-service-route/03-labflow-backends.mjs</code> (nghe trên <code>0.0.0.0:21411</code> và <code>0.0.0.0:21412</code>). Ở <strong>Terminal 2</strong>, đảm bảo tệp Compose chạy <code>kong:3.9</code> từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a> có <code>extra_hosts: ["host.docker.internal:host-gateway"]</code>, nạp <code>kong.yml</code> ở trên và gõ 5 lệnh <code>curl</code> để thấy phản hồi <code>200</code>/<code>404</code> thật từ Kong trước khi sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-4-lab-1">Lab 1</a>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> sau khi sửa <code>bookings-forgot-strip</code>, dòng <code>R4</code> in ra <code>HTTP 200 | route=bookings-forgot-strip | backend=bookings-spring receivedPath=/bookings/today</code>; ca kiểm thử <code>%2e%2e</code> trả <code>HTTP 400</code> ở <code>HARDENED</code>; và cả hai script Node đều thoát với mã <code>0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Service (Dịch vụ đích / Upstream)</span><span class="v">Thực thể trong Kong khai báo địa chỉ, đường dẫn gốc, timeout và số lần thử lại của một backend — dùng chung được cho nhiều Route.</span></div>
  <div class="kv"><span class="k">Route (Tuyến / Luật khớp đường vào)</span><span class="v">Thực thể khai báo request nào (theo <code>hosts</code>, <code>paths</code>, <code>methods</code>, <code>headers</code>) được nhận vào cổng và đẩy tới Service nào.</span></div>
  <div class="kv"><span class="k">Luật khớp AND/OR (Và giữa trường, Hoặc trong mảng)</span><span class="v">Request phải thoả MỌI trường đã khai báo trên Route (AND), và chỉ cần khớp MỘT giá trị bất kỳ trong mảng của từng trường (OR).</span></div>
  <div class="kv"><span class="k">strip_path (Cắt tiền tố đường dẫn)</span><span class="v">Công tắc trên Route (mặc định <code>true</code>) cắt bỏ phần tiền tố khớp được (hoặc toàn bộ phần khớp của regex) trước khi ghép phần đuôi vào sau <code>service.path</code>.</span></div>
  <div class="kv"><span class="k">preserve_host (Giữ nguyên header Host)</span><span class="v">Công tắc trên Route (mặc định <code>false</code>) giữ nguyên <code>Host</code> gốc của client thay vì đổi sang địa chỉ nội bộ của Service.</span></div>
  <div class="kv"><span class="k">regex_priority (Độ ưu tiên biểu thức chính quy)</span><span class="v">Số nguyên (mặc định <code>0</code>) xếp hạng các route regex (<code>~</code>) chồng lấn với nhau; số lớn hơn thắng (route regex vốn đã được xét trước tiền tố thường kể cả khi bằng <code>0</code>).</span></div>
  <div class="kv"><span class="k">Shadow route (Route bóng đen)</span><span class="v">Một route rộng có mức ưu tiên cao hơn vô tình cướp hết lưu lượng đáng lẽ phải đi vào route hẹp bên dưới.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Một Service, nhiều Route:</strong> đặt địa chỉ backend và timeout trên Service, còn mỗi cửa vào (công khai, beta, admin, webhook) tách thành một Route riêng.</li>
  <li><strong>Thuộc luật AND giữa các trường, OR trong từng mảng — và chú ý ranh giới tiền tố:</strong> bỏ trống <code>methods</code> là mở cho mọi phương thức, còn <code>paths</code> thường của Kong khớp theo tiền tố chuỗi (<code>/api/admin</code> khớp cả <code>/api/admin-docs</code>) nếu không khoá bằng <code>["~/api/admin$", "/api/admin/"]</code>.</li>
  <li><strong>Nhớ các luật regex của Kong 3.x:</strong> mọi regex path phải bắt đầu bằng dấu <code>~</code>, Kong luôn khớp regex từ đầu path, <code>strip_path: true</code> cắt toàn bộ phần regex khớp được (đặt <code>strip_path: false</code> hoặc dùng <code>request-transformer</code> với named capture), và khi hai regex trùng nhau phải điền rõ <code>regex_priority</code>.</li>
  <li><strong>Kiểm đồng bộ <code>strip_path</code> + <code>service.path</code> + <code>preserve_host</code>:</strong> luôn phân biệt <code>404</code> của gateway (<code>no Route matched</code>) với <code>404</code> của backend do lặp tiền tố hoặc cắt hụt.</li>
  <li><strong>Ưu tiên theo độ cụ thể, KHÔNG theo thứ tự dòng YAML:</strong> nhiều tiêu chí hơn thắng, exact host thắng wildcard, <strong>route regex (<code>~</code>) luôn xét trước tiền tố thường kể cả khi <code>regex_priority: 0</code></strong>, <code>regex_priority</code> lớn hơn thắng giữa các regex, và tiền tố dài hơn thắng giữa các tiền tố thường.</li>
  <li><strong>Route là biển chỉ đường, không phải ổ khoá:</strong> Kong 3.x tự chuẩn hoá RFC 3986 (<code>..</code>, <code>%2e</code>, <code>//</code>) sẵn nhưng proxy tự viết phải tự làm (thử bằng <code>curl --path-as-is</code>), và mọi route nội bộ/beta bắt buộc gắn xác thực thật ở Chương 2.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tài liệu chính thức</span><span class="lc-sub">Khái niệm cốt lõi về Service, Route, bộ định tuyến và kiến trúc Kong Gateway (lưu ý đối chiếu phạm vi OSS với kong:3.9).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tài liệu cấu hình</span><span class="lc-sub">Tham chiếu chính thức cho router_flavor, declarative_config và các tham số định tuyến của Kong.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Chế độ DB-less &amp; Cấu hình khai báo</span><span class="lc-sub">Cách khai báo Service và Route trong tệp YAML _format_version: "3.0" và nạp nóng nguyên khối qua POST /config.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Lý do lỗi phân quyền theo chức năng, lộ tuyến nội bộ và cấu hình proxy sai nằm trong nhóm rủi ro API hàng đầu.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Báo cáo kỹ thuật chính thức cho thấy hậu quả khi một thay đổi cấu hình định tuyến/mạng vượt qua công cụ kiểm và lan toàn cầu.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.2 — Upstreams, load balancing and health checks|||1.2 — Upstream, cân bằng tải và kiểm tra sức khoẻ",
      slug: "api-gateway-1-2-upstream-lb",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu mô hình Upstream/Target của Kong, so sánh round-robin, least-connections và consistent-hashing, kết hợp active và passive health check và đổi target không rớt request.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.2 · Routing Requests to Services</span>
<h2>Upstreams and health checks turn one Service address into a self-healing pool of backend replicas</h2>
<p class="lead">In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1</a>, each Kong Service pointed to one backend address. The moment that single container crashes or slows down, every user hitting that route fails. This lesson introduces Kong&#39;s <strong>Upstream</strong> and <strong>Target</strong> entities: how one logical Service fans out across multiple replicas using <strong>round-robin</strong>, <strong>least-connections</strong>, and <strong>consistent-hashing</strong>, how <strong>active</strong> and <strong>passive health checks</strong> work together like a circuit breaker plus a recovery probe, how teams drain targets with zero downtime, and how attackers abuse misconfigured health checks.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1 (The upstream block and four selection methods)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-9-2-dinh-tuyen-dinh">Nginx 9.2 (Sticky routing)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-9-3-khi-backend-chet">Nginx 9.3 (When a backend dies)</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-2-thuat-toan">Networking 10.2 (Load-balancing algorithms &amp; health checks)</a>, and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-4-ma-loi-gateway">Networking 10.4 (Reading 502, 503, 504 and 524)</a>: the fundamentals of round-robin, weights, least connections, IP hash, and gateway error codes in plain Nginx. We will not re-teach those basics here — instead, this lesson goes deep into <strong>Kong&#39;s four-layer Route → Service → Upstream → Target model, slot-based weighting, consistent hashing on headers/consumers, active vs passive health check collaboration, zero-downtime target draining without process reloads, and health-check security traps</strong>.</p></div>

<h3>From one backend address to a self-healing pool: Route → Service → Upstream → Targets</h3>
<p>Continue our office-building analogy. In Lesson 1.1, the receptionist (gateway) read a directional sign (Route) and sent visitors to the Rooms company (Service) on floor 3. Now suppose LabFlow grows: during university exam week, one clerk at the Rooms desk cannot keep up, and if that clerk goes out sick, the entire Rooms service stops. So the Rooms company opens <strong>three identical service desks</strong> inside its office (Targets: <code>rooms-node-1</code>, <code>rooms-node-2</code>, <code>rooms-node-3</code>) managed by an internal queue coordinator (Upstream).</p>
<p>Kong separates this cleanly into <strong>four layers</strong> so you never hardcode replica IP addresses onto Routes or Services:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Route</span><span class="lz-v">Matches incoming HTTP requests by <code>hosts</code>, <code>paths</code>, <code>methods</code>, and <code>headers</code> (Lesson 1.1), then hands them to one Service.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Service</span><span class="lz-v">Holds the base <code>path</code>, protocol, timeouts, and retries — and sets its <code>host</code> to a <strong>virtual name</strong> such as <code>rooms-upstream</code> instead of a real server IP.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Upstream</span><span class="lz-v">A virtual hostname matching <code>service.host</code> verbatim. It owns the load-balancing <code>algorithm</code>, <code>slots</code> (for ring-based algorithms), and <code>healthchecks</code> rules.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Targets</span><span class="lz-v">The actual backend replicas (<code>host:port</code> + integer <code>weight</code>) attached to the Upstream. Add, re-weight, or drain them (<code>weight: 0</code>) without touching any Route or Service.</span></div>
</div>

<p><strong>How is Kong&#39;s Upstream different from a plain Nginx <code>upstream</code> block?</strong> Plain Nginx OSS reads a static <code>upstream &#123; server ...; &#125;</code> block from disk; changing targets requires editing the file and running <code>nginx -s reload</code>, and built-in active HTTP health checks are not included in open-source Nginx. Kong (built on OpenResty/Nginx with Lua in memory) manages Upstreams and Targets as dynamic in-memory objects: it supports <strong>both active and passive health checks out of the box in open-source <code>kong:3.9</code></strong>, supports consistent hashing on HTTP headers, consumers, cookies, or query parameters, and lets you swap targets without restarting workers (via Admin API calls in DB mode, or an atomic in-memory <code>POST /config</code> reload in DB-less mode).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — spelling mismatch between <code>service.host</code> and <code>upstream.name</code>.</strong> Kong connects a Service to an Upstream purely by exact string match: if your Upstream is named <code>rooms-upstream</code> but your Service sets <code>host: rooms_upstream</code> (underscore instead of hyphen), Kong does <em>not</em> raise a YAML error. Instead, it treats <code>rooms_upstream</code> as a normal DNS hostname, asks the DNS server to resolve it, fails with <code>name resolution failed</code>, and returns <code>503 Service Unavailable</code> to every client. Always verify the exact spelling and inspect <code>/upstreams/&lt;name&gt;/health</code> after loading config.</p></div>

<h3>Choosing the right load-balancing algorithm in Kong: round-robin, least-connections, and consistent-hashing</h3>
<p>Every Target attached to a Kong Upstream carries an integer <code>weight</code> (from <code>0</code> to <code>65535</code>). Setting <code>weight: 0</code> removes a target from active traffic immediately without deleting its definition — which is also how open-source Kong runs weighted canary traffic splits (covered deeply in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>). Under the hood in Kong 3.x, the data structure depends on the chosen <code>algorithm</code>: <code>round-robin</code> and <code>consistent-hashing</code> distribute Targets across a ring of <strong>slots</strong> (default <code>10000</code> slots) proportionally to each Target&#39;s <code>weight</code>, whereas <code>least-connections</code> and <code>latency</code> do <em>not</em> run on the slot ring — they select Targets using a <strong>binary heap</strong>, so <code>slots</code> only has an effect on <code>round-robin</code> and <code>consistent-hashing</code>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>round-robin</code> (weighted, default)</div><div class="lz-nsub">Walks the weighted slot ring in order. Best when every replica has similar hardware and request processing times are uniform (for example, fast stateless JSON lookups). Simple, predictable, and zero per-request bookkeeping overhead.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>least-connections</code> (weighted active-request tracking via binary heap)</div><div class="lz-nsub">Uses a binary heap (not the slot ring) to pick the target with the lowest ratio of <code>in-flight requests / weight</code>. Shines when endpoints mix fast 10 ms reads with slow 2-second PDF exports or AI calls, or when one container suffers GC pauses or noisy-neighbor CPU throttling.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>consistent-hashing</code> (Ketama ring on header, consumer, cookie, path, or IP)</div><div class="lz-nsub">Hashes a chosen request attribute (<code>hash_on</code>) onto the ring so the same key always lands on the same replica — maximizing in-process cache hit rates or sticky sessions. When one target leaves (<code>weight: 0</code>), only the keys belonging to that target move; all other keys stay put.</div></div></div>
</div>

<table>
  <thead>
    <tr><th>Algorithm in Kong</th><th>Key config fields</th><th>When to pick it for LabFlow / production</th><th>Blind spot to watch</th></tr>
  </thead>
  <tbody>
    <tr><td><code>round-robin</code></td><td><code>algorithm: round-robin</code>, per-target <code>weight</code></td><td>Stateless Node.js / Spring Boot CRUD APIs with uniform latency.</td><td>Blind to slow replicas: keeps sending equal requests to a congested node, spiking tail latency.</td></tr>
    <tr><td><code>least-connections</code></td><td><code>algorithm: least-connections</code>, per-target <code>weight</code></td><td>Mixed fast + slow endpoints (e.g., LabFlow room lookup + booking export/report).</td><td>A brand-new cold replica starts at 0 connections and can receive a sudden burst of traffic right after boot ("thundering herd" on fresh pods).</td></tr>
    <tr><td><code>consistent-hashing</code></td><td><code>algorithm: consistent-hashing</code>, <code>hash_on</code>, <code>hash_on_header</code>, <code>hash_fallback</code></td><td>Per-tenant local cache affinity (<code>X-Tenant-Id</code>), consumer affinity, or WebSocket reconnect locality.</td><td>Hot keys! If one giant tenant generates half of all traffic, one replica absorbs half the load while siblings sit idle.</td></tr>
  </tbody>
</table>

<p><strong>Why Kong&#39;s <code>hash_on</code> + <code>hash_fallback</code> matters more than plain IP hashing:</strong> On real networks, hundreds of students on an FPTU campus Wi-Fi or corporate office NAT share <em>one</em> public IP address — and if Cloudflare sits in front (like on <code>cuongthai.com</code>) without forwarding real client IP properly, every request can even appear to come from a small set of proxy IPs. Hashing on <code>ip</code> collapses everyone onto a single backend replica. In Kong, you can set <code>hash_on: header</code> with <code>hash_on_header: X-Tenant-Id</code> (or <code>hash_on: consumer</code> once Chapter 2 authentication is in place) and specify <code>hash_fallback: ip</code> (or <code>none</code> to fall back to weighted round-robin) whenever a request omits that header. (The deep mathematics of consistent hashing and virtual nodes will be studied later in <a href="/courses/distributed-systems/learn?lessonSlug=dist-4-2-consistent-hashing">Distributed Systems 4.2</a>.)</p>

<p><strong>What if?</strong> Suppose you run LabFlow&#39;s <code>rooms-service</code> on 3 replicas using <code>round-robin</code>. One replica&#39;s container hits a slow garbage-collection pause or noisy neighbor on the host and takes 180 ms per response instead of 10 ms. Under <code>round-robin</code>, Kong keeps feeding it one-third of all traffic, dragging overall throughput down and pushing slow requests toward timeout boundaries (remember on <code>cuongthai.com</code>, Cloudflare cuts any request exceeding roughly 100–125 seconds with HTTP <code>524</code>). Switch to <code>least-connections</code>, and the moment that slow replica holds even one unfinished request while its peers sit at zero, Kong steers incoming calls straight to the fast replicas — proven live in Demo 1 below.</p>

<p><em>Note on <code>latency</code> algorithm:</em> Kong 3.x also offers an EWMA-based <code>latency</code> algorithm that tracks exponentially weighted moving response times. Because we do not run a live Kong container on the authoring machine, this lesson focuses on the three foundational algorithms in the syllabus (<code>round-robin</code>, <code>least-connections</code>, <code>consistent-hashing</code>); check Kong&#39;s official documentation linked at the bottom if you evaluate <code>latency</code> in production.</p>

<h3>Active vs Passive health checks: why you need BOTH</h3>
<p>Load balancing without health checks is dangerous: if replica 2 dies, round-robin happily keeps sending 1 out of every 3 users straight into a dead socket. Kong solves this with <strong>two complementary health check mechanisms</strong> on every Upstream — and understanding the asymmetry between them is one of the highest-signal skills in backend operations.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 — Normal</span><span class="lz-t">All targets start HEALTHY</span><span class="lz-d">Real user traffic flows across <code>bookings-1</code>, <code>bookings-2</code>, and <code>bookings-3</code>. Active probes quietly ping <code>GET /healthz</code> every few seconds.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 — Failure hits</span><span class="lz-t">Passive check trips fast (circuit breaker)</span><span class="lz-d"><code>bookings-2</code> loses its DB connection and returns <code>503</code>. After <code>unhealthy.http_failures</code> (e.g., 2–3), Kong&#39;s passive checker immediately marks it <code>UNHEALTHY</code> — zero extra probe wait.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 — Isolation</span><span class="lz-t">Zero real traffic to the sick node</span><span class="lz-d">While <code>UNHEALTHY</code>, Kong skips <code>bookings-2</code> completely. Users see <code>200 OK</code> from <code>bookings-1</code> and <code>bookings-3</code>. Passive checks can see nothing more from <code>bookings-2</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 — Recovery</span><span class="lz-t">Active probe brings the node back</span><span class="lz-d">Only the active checker keeps pinging <code>GET /healthz</code> on <code>bookings-2</code> at <code>unhealthy.interval</code>. Once it sees <code>healthy.successes</code> consecutive <code>200</code>s, Kong restores it to <code>HEALTHY</code>.</span></div>
</div>

<table>
  <thead>
    <tr><th>Dimension</th><th>Passive health check (Circuit breaker)</th><th>Active health check (Background probe)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>How it detects failure</strong></td><td>Inspects live user traffic (TCP failures, timeouts, configured 5xx HTTP status codes).</td><td>Kong sends synthetic <code>GET /healthz</code> (or TCP/HTTPS) probes on a timer (<code>interval</code>).</td></tr>
    <tr><td><strong>Extra network load</strong></td><td>Zero — piggybacks on real requests.</td><td>Low, proportional to <code>#gateway_nodes × #targets / interval</code>.</td></tr>
    <tr><td><strong>Detection speed under traffic</strong></td><td>Near-instant (milliseconds once failure count hits threshold).</td><td>Up to <code>interval × failures</code> seconds (e.g., 5 s × 3 = 15 s).</td></tr>
    <tr><td><strong>Detects failure when traffic is idle?</strong></td><td>No — waits until a real user suffers the first errors.</td><td>Yes — catches dead replicas before the first morning user arrives.</td></tr>
    <tr><td><strong>Can it auto-recover an unhealthy target?</strong></td><td><strong>NO!</strong> Once evicted, no user traffic reaches it, so passive counters never see a <code>200</code> again.</td><td><strong>YES!</strong> Keeps probing at <code>unhealthy.interval</code> and restores the target after <code>healthy.successes</code> passes.</td></tr>
  </tbody>
</table>

<p><strong>Read that last row twice:</strong> In Kong, <strong>passive health checks act as an upstream circuit breaker</strong> (evicting a broken target out of the rotation to protect users from cascading failures — we will expand circuit breakers and fallbacks at the application/gateway boundary in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Lesson 6.3</a> and later in <a href="/courses/distributed-systems/learn?lessonSlug=dist-1-3-partial-failure">Distributed Systems 1.3</a>). However, <strong>passive health checks can NEVER automatically mark an unhealthy target healthy again</strong>. If you enable passive checks while leaving active checks off, any replica that hits a brief 10-second network hiccup stays permanently banished until an engineer manually calls the Admin API or reloads config. Pairing <strong>passive (fast eviction) + active (automatic recovery)</strong> gives you the best of both worlds.</p>

<div class="note-ct"><p><strong>Real-world parallel from <code>cuongthai.com</code>:</strong> First, remember the <strong>18/08/2026 incident</strong> on <code>cuongthai.com</code>: a backend Docker image was built with the wrong Alpine/musl Dockerfile while Prisma expected glibc — the build and push succeeded, the container swapped in, and then crashed in an endless loop, causing <strong><code>502 Bad Gateway</code> for roughly seven minutes</strong>. Running multiple replicas behind an Upstream with a readiness health check prevents a crash-looping container from ever receiving live requests. Second, look at how <code>cuongthai.com</code>&#39;s own LLM gateway handles provider outages (recorded in its operations notes): when gateway 1 fails, traffic fails over immediately to gateway 2 and gateway 3 within the same turn; on auth errors (<code>401/403</code>), a circuit breaker rests that upstream for 10 minutes while sending a probe every 30 seconds so it automatically rejoins once healthy. That exact pattern — <em>immediate passive trip + periodic active recovery probe</em> — is the mental model behind Kong&#39;s health checks.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — BOTH active and passive health checks are OFF by default in Kong, and a bad <code>/healthz</code> endpoint can sink the whole pool.</strong> Two classic production mistakes: (1) In Kong&#39;s Upstream schema, not only do <code>healthchecks.active.healthy.interval</code> and <code>active.unhealthy.interval</code> default to <code>0</code>, but <strong>all failure and success thresholds</strong> — <code>passive.unhealthy.http_failures</code>, <code>tcp_failures</code>, <code>timeouts</code>, as well as <code>active.unhealthy.*</code> and <code>active.healthy.successes</code> — also default to <code>0</code> (disabled!). Setting only <code>interval &gt; 0</code> is <em>not</em> enough: you must set positive values for both the active intervals and every failure/success threshold you rely on, otherwise Kong silently leaves passive eviction disabled or never transitions targets between <code>HEALTHY</code> and <code>UNHEALTHY</code>. (2) Writing a <em>shallow</em> <code>/healthz</code> that blindly returns <code>200 OK</code> even when PostgreSQL is unreachable lets dead replicas keep passing active checks; conversely, writing a <em>heavy</em> <code>/healthz</code> that calls an external third-party API causes all 3 healthy replicas to fail together when that third party hiccups — dropping healthy capacity below Kong&#39;s <code>threshold</code> and turning the entire Upstream into <code>503 Service Unavailable</code>.</p></div>

<p><strong>What happens if EVERY target becomes unhealthy? (<code>threshold</code>):</strong> Kong&#39;s Upstream has a <code>healthchecks.threshold</code> field (0–100, percentage of total target weight that must remain healthy; default <code>0</code>). If you set <code>threshold: 50</code> on a 3-node pool with equal weights and 2 nodes fail (leaving 33% healthy &lt; 50%), Kong marks the <em>entire Upstream</em> unhealthy and short-circuits with <code>503 Service Unavailable</code> instead of letting 100% of traffic crush the last surviving node into a cascading collapse. When <code>threshold</code> is <code>0</code> and all targets are individually unhealthy, Kong also returns <code>503</code> until at least one target recovers.</p>

<p><strong>Per-node health state in a multi-node Kong cluster:</strong> Target health in Kong is strictly <strong>local to each Kong node</strong> — every Kong node runs its own active probes, maintains its own passive counters in memory, and does <em>not</em> share health status with peer Kong nodes. Calling <code>GET /upstreams/&lt;name&gt;/health</code> therefore reports only the view of the single Kong node that answered the Admin API request (identified by <code>node_id</code>). In a 4-node Kong cluster, every backend receives 4× the active probe stream and each Kong node independently evaluates <code>threshold</code> — keep this in mind when we analyze the 4-node Kong outage in the interview section below.</p>

<h3>Swapping targets without reload: zero-downtime draining in DB mode vs DB-less mode</h3>
<p>Imagine you need to deploy a new version of LabFlow&#39;s Spring Boot <code>bookings-service</code> at 2 PM while students are booking lab slots. If you just run <code>docker stop bookings-spring-1</code>, requests already in flight on <code>bookings-spring-1</code> snap mid-response with <code>502 Bad Gateway</code>, and Kong may still send a few new requests to it before the next active probe notices it is gone.</p>
<p>The clean production sequence is <strong>graceful draining (<code>weight: 0</code>)</strong>:</p>
<ol>
  <li><strong>Step 1 — Drain at the gateway:</strong> Set <code>bookings-spring-1</code> target <code>weight</code> to <code>0</code>. Kong immediately stops sending <em>new</em> requests to <code>bookings-spring-1</code> while allowing existing in-flight requests to finish cleanly.</li>
  <li><strong>Step 2 — Wait &amp; replace:</strong> Wait a few seconds for in-flight requests to drain, stop the old container, start the new version, and wait until its <code>/healthz</code> returns <code>200</code>.</li>
  <li><strong>Step 3 — Re-admit:</strong> Raise <code>bookings-spring-1</code> target <code>weight</code> back to <code>100</code> (or start at <code>10</code> for a small canary test before scaling to <code>100</code>).</li>
</ol>
<p><strong>How this runs in Kong without restarting worker processes:</strong></p>
<ul>
  <li><strong>In DB mode (PostgreSQL):</strong> You update the existing target via Kong&#39;s Admin API using <code>PATCH</code> (<code>PATCH http://127.0.0.1:8001/upstreams/bookings-upstream/targets/bookings-spring-1:8080</code> with <code>weight=0</code>). In Kong 3.x, re-sending <code>POST /upstreams/&lt;name&gt;/targets</code> for a target that already exists no longer updates it — Kong rejects the duplicate with <code>409 Conflict</code>. With <code>PATCH</code>, Kong updates the in-memory balancer across workers dynamically — zero process reload, zero dropped connections.</li>
  <li><strong>In DB-less mode (<code>kong:3.9</code> in this course):</strong> Remember from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a> that the Admin API is read-only except <code>POST /config</code>. You update <code>weight: 0</code> in <code>kong.yml</code> (committed in Git — expanded in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>) and push the declarative file via <code>POST http://127.0.0.1:8001/config</code>. Kong swaps the entire routing and upstream table atomically in memory without restarting Nginx worker processes or cutting active connections.</li>
</ul>

<h3>Run it step by step: two live Node.js demos and the equivalent Kong 3.9 DB-less setup</h3>
<p>As always, we keep the two layers strictly separate: first, <strong>two self-contained Node.js 22+ scripts executed directly on the authoring machine (macOS arm64, Node v22.23.3 — outputs copied verbatim below; timings on your laptop will differ, and concurrent timings represent one single run)</strong>; second, the <strong>complete Kong OSS <code>kong:3.9</code> DB-less YAML and <code>curl</code> commands</strong> to run on your own Docker setup (explicitly marked as not executed on the authoring machine).</p>

<p><strong>Demo 1 — Weighted Round-Robin, Round-Robin vs Least-Connections under slow replica, and Consistent Hashing + Zero-Downtime Drain:</strong> Save and run <code>chay/api-gateway-1-2-upstream-lb/01-upstream-algorithms.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-2-upstream-lb/01-upstream-algorithms.mjs</span>
<span class="tok-comment">// Mini API Gateway demonstrating Kong Upstream load-balancing algorithms:</span>
<span class="tok-comment">// 1) Weighted round-robin (2:1:1)</span>
<span class="tok-comment">// 2) Round-robin vs least-connections when one replica is slow</span>
<span class="tok-comment">// 3) Consistent hashing by X-Tenant-Id header (with IP fallback) + zero-downtime target draining (weight -&gt; 0)</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-1-2-upstream-lb/01-upstream-algorithms.mjs</span>

import http from 'node:http';
import crypto from 'node:crypto';

const PORT_GW = 21420;
const PORT_A = 21421;
const PORT_B = 21422;
const PORT_C = 21423;

function listen(server, port) {
  return new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });
}

function close(server) {
  return new Promise((resolve) =&gt; server.close(() =&gt; resolve()));
}

function createReplica(name, delayRef) {
  return http.createServer((req, res) =&gt; {
    const delayMs = delayRef.ms;
    setTimeout(() =&gt; {
      res.writeHead(200, {
        'content-type': 'application/json',
        'x-upstream-target': name,
      });
      res.end(JSON.stringify({ replica: name, path: req.url, delayMs }));
    }, delayMs);
  });
}

<span class="tok-comment">// Consistent hash ring with virtual nodes (mirrors Kong upstream slots concept)</span>
function buildHashRing(targets, vnodesPerWeight = 20) {
  const ring = [];
  for (const t of targets) {
    if (t.weight &lt;= 0) continue;
    const count = t.weight * vnodesPerWeight;
    for (let i = 0; i &lt; count; i++) {
      const hash = crypto
        .createHash('sha256')
        .update(&#96;&#36;{t.name}#&#36;{i}&#96;)
        .digest()
        .readUInt32BE(0);
      ring.push({ hash, target: t });
    }
  }
  ring.sort((a, b) =&gt; a.hash - b.hash);
  return ring;
}

function pickConsistentHash(ring, key) {
  const keyHash = crypto.createHash('sha256').update(key).digest().readUInt32BE(0);
  for (const entry of ring) {
    if (entry.hash &gt;= keyHash) return entry.target;
  }
  return ring[0].target;
}

const delayA = { ms: 5 };
const delayB = { ms: 5 };
const delayC = { ms: 5 };

const serverA = createReplica('rooms-a', delayA);
const serverB = createReplica('rooms-b', delayB);
const serverC = createReplica('rooms-c', delayC);

const upstreams = {
  'rooms-wrr': {
    algorithm: 'round-robin',
    cursor: 0,
    targets: [
      { name: 'rooms-a', port: PORT_A, weight: 2, inFlight: 0 },
      { name: 'rooms-b', port: PORT_B, weight: 1, inFlight: 0 },
      { name: 'rooms-c', port: PORT_C, weight: 1, inFlight: 0 },
    ],
  },
  'rooms-rr-even': {
    algorithm: 'round-robin',
    cursor: 0,
    targets: [
      { name: 'rooms-a', port: PORT_A, weight: 1, inFlight: 0 },
      { name: 'rooms-b', port: PORT_B, weight: 1, inFlight: 0 },
      { name: 'rooms-c', port: PORT_C, weight: 1, inFlight: 0 },
    ],
  },
  'rooms-lc': {
    algorithm: 'least-connections',
    cursor: 0,
    targets: [
      { name: 'rooms-a', port: PORT_A, weight: 1, inFlight: 0 },
      { name: 'rooms-b', port: PORT_B, weight: 1, inFlight: 0 },
      { name: 'rooms-c', port: PORT_C, weight: 1, inFlight: 0 },
    ],
  },
  'rooms-hash': {
    algorithm: 'consistent-hashing',
    hashOnHeader: 'x-tenant-id',
    targets: [
      { name: 'rooms-a', port: PORT_A, weight: 1, inFlight: 0 },
      { name: 'rooms-b', port: PORT_B, weight: 1, inFlight: 0 },
      { name: 'rooms-c', port: PORT_C, weight: 1, inFlight: 0 },
    ],
  },
};

function selectTarget(upstream, req) {
  const active = upstream.targets.filter((t) =&gt; t.weight &gt; 0);
  if (active.length === 0) return null;

  if (upstream.algorithm === 'round-robin') {
    const expanded = [];
    for (const t of active) {
      for (let i = 0; i &lt; t.weight; i++) expanded.push(t);
    }
    const chosen = expanded[upstream.cursor % expanded.length];
    upstream.cursor++;
    return chosen;
  }

  if (upstream.algorithm === 'least-connections') {
    let best = active[0];
    for (let i = 1; i &lt; active.length; i++) {
      const candidate = active[i];
      if (candidate.inFlight / candidate.weight &lt; best.inFlight / best.weight) {
        best = candidate;
      }
    }
    return best;
  }

  if (upstream.algorithm === 'consistent-hashing') {
    const headerVal = req.headers[upstream.hashOnHeader];
    const hashKey = headerVal ? &#96;header:&#36;{headerVal}&#96; : &#96;ip:&#36;{req.socket.remoteAddress || '127.0.0.1'}&#96;;
    const ring = buildHashRing(active);
    return pickConsistentHash(ring, hashKey);
  }

  return active[0];
}

const gateway = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT_GW}&#96;);
  const seg = url.pathname.split('/')[1];
  const upstreamMap = {
    wrr: 'rooms-wrr',
    rr: 'rooms-rr-even',
    lc: 'rooms-lc',
    hash: 'rooms-hash',
  };
  const upstreamName = upstreamMap[seg];
  if (!upstreamName) {
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no Route matched with those values' }));
    return;
  }

  const upstream = upstreams[upstreamName];
  const target = selectTarget(upstream, req);
  if (!target) {
    res.writeHead(503, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no healthy targets available' }));
    return;
  }

  target.inFlight++;
  const proxyReq = http.request(
    {
      hostname: '127.0.0.1',
      port: target.port,
      path: url.pathname + url.search,
      method: req.method,
    },
    (proxyRes) =&gt; {
      const chunks = [];
      proxyRes.on('data', (c) =&gt; chunks.push(c));
      proxyRes.on('end', () =&gt; {
        target.inFlight--;
        res.writeHead(proxyRes.statusCode, {
          'content-type': 'application/json',
          'x-upstream-target': target.name,
          'x-lb-algorithm': upstream.algorithm,
        });
        res.end(Buffer.concat(chunks));
      });
    },
  );
  proxyReq.on('error', () =&gt; {
    target.inFlight--;
    res.writeHead(502, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'Bad Gateway' }));
  });
  proxyReq.end();
});

async function callGw(path, headers = {}) {
  const start = Date.now();
  const res = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}&#36;{path}&#96;, { headers });
  const body = await res.json();
  return {
    status: res.status,
    target: res.headers.get('x-upstream-target'),
    ms: Date.now() - start,
    body,
  };
}

function summarizeCounts(results) {
  const counts = { 'rooms-a': 0, 'rooms-b': 0, 'rooms-c': 0 };
  for (const r of results) counts[r.target] = (counts[r.target] || 0) + 1;
  return &#96;rooms-a=&#36;{counts['rooms-a']}  rooms-b=&#36;{counts['rooms-b']}  rooms-c=&#36;{counts['rooms-c']}&#96;;
}

async function runWithConcurrency(total, concurrency, fn) {
  const results = [];
  let idx = 0;
  async function worker() {
    while (idx &lt; total) {
      const cur = idx++;
      results[cur] = await fn(cur);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, () =&gt; worker()));
  return results;
}

const safetyTimer = setTimeout(() =&gt; process.exit(1), 15000);
safetyTimer.unref();

try {
  await Promise.all([
    listen(serverA, PORT_A),
    listen(serverB, PORT_B),
    listen(serverC, PORT_C),
    listen(gateway, PORT_GW),
  ]);

  console.log('=== Test 1: Weighted Round-Robin (rooms-a=2, rooms-b=1, rooms-c=1), 16 requests ===');
  const wrrResults = [];
  for (let i = 0; i &lt; 16; i++) wrrResults.push(await callGw('/wrr/rooms'));
  console.log(&#96;  Distribution: &#36;{summarizeCounts(wrrResults)}&#96;);

  console.log('&#92;n=== Test 2: rooms-c slows down (180ms vs 10ms), 18 concurrent requests (concurrency=4) ===');
  delayA.ms = 10;
  delayB.ms = 10;
  delayC.ms = 180;

  const t0 = Date.now();
  const rrSlow = await runWithConcurrency(18, 4, () =&gt; callGw('/rr/rooms'));
  const rrElapsed = Date.now() - t0;

  const t1 = Date.now();
  const lcSlow = await runWithConcurrency(18, 4, () =&gt; callGw('/lc/rooms'));
  const lcElapsed = Date.now() - t1;

  console.log(&#96;  round-robin       : &#36;{summarizeCounts(rrSlow)} | total=&#36;{rrElapsed}ms&#96;);
  console.log(&#96;  least-connections : &#36;{summarizeCounts(lcSlow)} | total=&#36;{lcElapsed}ms&#96;);

  console.log('&#92;n=== Test 3: Consistent Hashing by X-Tenant-Id (fallback=ip) + drain rooms-c (weight=0) ===');
  delayA.ms = 5;
  delayB.ms = 5;
  delayC.ms = 5;
  const tenants = ['fptu-hn', 'fptu-hcm', 'fptu-dn', 'fptu-ct', 'fptu-qn', null];

  const beforeMap = {};
  console.log('  [Before draining rooms-c — 3 active targets]');
  for (const tenant of tenants) {
    const hdr = tenant ? { 'x-tenant-id': tenant } : {};
    const r1 = await callGw('/hash/rooms', hdr);
    const r2 = await callGw('/hash/rooms', hdr);
    const label = tenant ?? '(no-header -&gt; fallback ip)';
    beforeMap[label] = r1.target;
    console.log(&#96;    tenant=&#36;{label.padEnd(26)} -&gt; call1=&#36;{r1.target}  call2=&#36;{r2.target}  sticky=&#36;{r1.target === r2.target}&#96;);
  }

  <span class="tok-comment">// Zero-downtime draining: set rooms-c weight to 0 without restarting gateway</span>
  upstreams['rooms-hash'].targets.find((t) =&gt; t.name === 'rooms-c').weight = 0;
  console.log('  [After setting rooms-c weight=0 — zero-downtime drain]');
  let stayed = 0;
  let moved = 0;
  for (const tenant of tenants) {
    const hdr = tenant ? { 'x-tenant-id': tenant } : {};
    const rAfter = await callGw('/hash/rooms', hdr);
    const label = tenant ?? '(no-header -&gt; fallback ip)';
    const same = beforeMap[label] === rAfter.target;
    if (same) stayed++;
    else moved++;
    console.log(&#96;    tenant=&#36;{label.padEnd(26)} -&gt; before=&#36;{beforeMap[label]}  after=&#36;{rAfter.target}  &#36;{same ? 'UNCHANGED' : 'REASSIGNED'}&#96;);
  }
  console.log(&#96;  Summary after draining rooms-c: &#36;{stayed} keys stayed on same replica, &#36;{moved} keys reassigned.&#96;);
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([close(gateway), close(serverA), close(serverB), close(serverC)]);
}</code></pre>

<p>Real output measured in one run on the authoring machine (macOS arm64, Node v22.23.3 — your machine&#39;s millisecond timings will vary):</p>
<div class="out">=== Test 1: Weighted Round-Robin (rooms-a=2, rooms-b=1, rooms-c=1), 16 requests ===
  Distribution: rooms-a=8  rooms-b=4  rooms-c=4

=== Test 2: rooms-c slows down (180ms vs 10ms), 18 concurrent requests (concurrency=4) ===
  round-robin       : rooms-a=6  rooms-b=6  rooms-c=6 | total=421ms
  least-connections : rooms-a=11  rooms-b=6  rooms-c=1 | total=190ms

=== Test 3: Consistent Hashing by X-Tenant-Id (fallback=ip) + drain rooms-c (weight=0) ===
  [Before draining rooms-c — 3 active targets]
    tenant=fptu-hn                    -&gt; call1=rooms-a  call2=rooms-a  sticky=true
    tenant=fptu-hcm                   -&gt; call1=rooms-c  call2=rooms-c  sticky=true
    tenant=fptu-dn                    -&gt; call1=rooms-c  call2=rooms-c  sticky=true
    tenant=fptu-ct                    -&gt; call1=rooms-a  call2=rooms-a  sticky=true
    tenant=fptu-qn                    -&gt; call1=rooms-a  call2=rooms-a  sticky=true
    tenant=(no-header -&gt; fallback ip) -&gt; call1=rooms-a  call2=rooms-a  sticky=true
  [After setting rooms-c weight=0 — zero-downtime drain]
    tenant=fptu-hn                    -&gt; before=rooms-a  after=rooms-a  UNCHANGED
    tenant=fptu-hcm                   -&gt; before=rooms-c  after=rooms-b  REASSIGNED
    tenant=fptu-dn                    -&gt; before=rooms-c  after=rooms-a  REASSIGNED
    tenant=fptu-ct                    -&gt; before=rooms-a  after=rooms-a  UNCHANGED
    tenant=fptu-qn                    -&gt; before=rooms-a  after=rooms-a  UNCHANGED
    tenant=(no-header -&gt; fallback ip) -&gt; before=rooms-a  after=rooms-a  UNCHANGED
  Summary after draining rooms-c: 4 keys stayed on same replica, 2 keys reassigned.</div>

<p>Look closely at all three measurements: in Test 2, <code>least-connections</code> cut total wall-clock time more than in half (<strong>190 ms vs 421 ms</strong>) by sending only 1 request to the slow <code>rooms-c</code> while <code>round-robin</code> blindly forced 6 requests into it. In Test 3, draining <code>rooms-c</code> to <code>weight: 0</code> kept <strong>all 4 keys on <code>rooms-a</code> (3 tenants: <code>fptu-hn</code>, <code>fptu-ct</code>, <code>fptu-qn</code> + 1 headerless request falling back to IP) untouched</strong> — only the 2 tenants previously sitting on <code>rooms-c</code> moved (<code>fptu-hcm → rooms-b</code>, <code>fptu-dn → rooms-a</code>).</p>

<p><strong>Equivalent Kong OSS <code>kong:3.9</code> DB-less configuration (<code>kong.yml</code>) and <code>curl</code> workflow</strong> <em>(not executed on the authoring machine — requires Docker + <code>kong:3.9</code> on your laptop; equivalent load-balancing and health-check behavior ran live in Demos 1 &amp; 2)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 DB-less declarative config with Upstreams, Targets, LB and Health Checks</span>
<span class="tok-comment"># (Not executed on authoring machine — run on your Docker kong:3.9 setup from Lesson 0.2)</span>
_format_version: "3.0"

services:
  - name: rooms-service
    protocol: http
    host: rooms-upstream        <span class="tok-comment"># MUST match upstreams[].name verbatim</span>
    port: 80
    path: /rooms
    retries: 2
    connect_timeout: 3000
    read_timeout: 15000
    routes:
      - name: rooms-route
        paths: ["/api/rooms"]
        strip_path: true

  - name: bookings-service
    protocol: http
    host: bookings-upstream     <span class="tok-comment"># MUST match upstreams[].name verbatim</span>
    port: 80
    path: /bookings
    retries: 2
    routes:
      - name: bookings-route
        paths: ["/api/bookings"]
        strip_path: true

upstreams:
  - name: rooms-upstream
    algorithm: least-connections  <span class="tok-comment"># Uses a binary heap; slots only applies to round-robin / consistent-hashing</span>
    healthchecks:
      threshold: 0
      active:
        type: http
        http_path: /healthz
        timeout: 2
        concurrency: 10
        healthy:
          interval: 5
          successes: 2
          http_statuses: [200, 302]
        unhealthy:
          interval: 5
          http_failures: 3
          tcp_failures: 3
          timeouts: 3
          http_statuses: [500, 502, 503, 504]
      passive:
        type: http
        unhealthy:
          http_failures: 3
          tcp_failures: 3
          timeouts: 3
          http_statuses: [500, 502, 503, 504]
    targets:
      - target: rooms-node-1:3001
        weight: 100
      - target: rooms-node-2:3001
        weight: 100
      - target: rooms-node-3:3001
        weight: 0               <span class="tok-comment"># Drained target — zero new traffic until ready</span>

  - name: bookings-upstream
    algorithm: consistent-hashing
    hash_on: header
    hash_on_header: X-Tenant-Id
    hash_fallback: ip
    slots: 10000
    healthchecks:
      threshold: 50             <span class="tok-comment"># Fail whole upstream (503) if &lt; 50% healthy weight remains</span>
      active:
        type: http
        http_path: /healthz
        timeout: 2
        healthy:
          interval: 5
          successes: 2
          http_statuses: [200]
        unhealthy:
          interval: 5
          http_failures: 2
          tcp_failures: 2
          timeouts: 2
          http_statuses: [500, 502, 503, 504]
      passive:
        type: http
        unhealthy:
          http_failures: 2
          tcp_failures: 2
          timeouts: 2
          http_statuses: [500, 502, 503, 504]
    targets:
      - target: bookings-spring-1:8080
        weight: 100
      - target: bookings-spring-2:8080
        weight: 100</code></pre>

<p>Reloading config and inspecting live target health on your local Docker <code>kong:3.9</code> <em>(not executed on the authoring machine — requires running Kong container on ports 8000/8001)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Hot-load kong.yml in DB-less mode (atomic in-memory swap, no worker restart)</span>
curl -i -X POST http://127.0.0.1:8001/config -F config=@kong.yml

<span class="tok-comment"># 2) Inspect real-time health state of every target in bookings-upstream</span>
curl -s http://127.0.0.1:8001/upstreams/bookings-upstream/health | head -c 600

<span class="tok-comment"># 3) Test sticky consistent-hashing by X-Tenant-Id header</span>
curl -i -H "X-Tenant-Id: fptu-hn" http://127.0.0.1:8000/api/bookings

<span class="tok-comment"># 4) In DB mode (PostgreSQL), drain an existing target via PATCH (Kong 3.x returns 409 if you POST a duplicate):</span>
<span class="tok-comment"># curl -X PATCH http://127.0.0.1:8001/upstreams/rooms-upstream/targets/rooms-node-2:3001 --data "weight=0"</span></code></pre>

<p><strong>What you will observe on your own Kong container:</strong> Command 1 returns <code>HTTP/1.1 201 Created</code> with the parsed declarative config JSON. Command 2 returns <code>HTTP/1.1 200 OK</code> with JSON containing the queried node&#39;s <code>node_id</code> and a list of targets, each with its <code>health</code> status (<code>HEALTHY</code>, <code>UNHEALTHY</code>, <code>DNS_ERROR</code>, or <code>HEALTHCHECKS_OFF</code>), <code>weight</code>, and resolved IP addresses. Command 3 returns <code>HTTP/1.1 200 OK</code> (along with Kong latency headers such as <code>X-Kong-Upstream-Latency</code> and <code>X-Kong-Proxy-Latency</code>) and lands on the same <code>bookings-spring</code> replica on repeated calls with <code>X-Tenant-Id: fptu-hn</code>. If you stop both Spring Boot containers, Kong marks them <code>UNHEALTHY</code> and Command 3 returns <code>HTTP/1.1 503 Service Unavailable</code>.</p>

<h3>Attacker&#39;s view &amp; security traps: health-check poisoning and sticky hot-spotting</h3>
<p>Health checks and load-balancing headers sit directly on the external attack surface. Two attacks hit real teams surprisingly often:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Attack 1</span><span class="lz-t">Health-Check Poisoning (Self-DoS)</span><span class="lz-d">Team accidentally puts <code>400</code> or <code>404</code> in <code>passive.unhealthy.http_statuses</code> (or exposes an uncaught <code>500</code> bug). Attacker sends a few bad requests; Kong evicts every healthy replica and locks out all legitimate users with <code>503</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Defense 1</span><span class="lz-t">Only count real upstream failures</span><span class="lz-d">Keep <code>unhealthy.http_statuses</code> strictly to infrastructure <code>5xx</code> (<code>500/502/503/504</code>) and fix input validation so bad user payloads always return <code>400/422</code>, never <code>500</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Attack 2</span><span class="lz-t">Hash-Key Pinning (Hot-Spotting)</span><span class="lz-d">Upstream uses <code>consistent-hashing</code> on an unauthenticated header like <code>X-Tenant-Id</code>. Attacker sends heavy requests with the exact same header value, pinning 100% of attack load onto one replica until it crashes.</span></div>
  <div class="lz-step"><span class="lz-k">Defense 2</span><span class="lz-t">Hash on verified identity + rate limit</span><span class="lz-d">Derive the hash key from an authenticated <code>consumer</code> (Chapter 2) rather than an untrusted client header, and apply per-consumer rate limiting (Chapter 3) before traffic hits the upstream.</span></div>
</div>

<p><strong>Demo 2 — Passive eviction, why passive cannot auto-recover, active <code>/healthz</code> recovery, and Health-Check Poisoning attack vs defense:</strong> Save and run <code>chay/api-gateway-1-2-upstream-lb/02-health-checks-and-attacks.mjs</code> (only targets <code>127.0.0.1</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-2-upstream-lb/02-health-checks-and-attacks.mjs</span>
<span class="tok-comment">// Mini API Gateway demonstrating:</span>
<span class="tok-comment">// 1) Passive health check (circuit breaker) evicting a failing replica on real traffic</span>
<span class="tok-comment">// 2) Why passive checks NEVER auto-recover a target, and how active /healthz probes bring it back</span>
<span class="tok-comment">// 3) Security trap: Health-check poisoning when client 400 errors are misconfigured as unhealthy statuses</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-1-2-upstream-lb/02-health-checks-and-attacks.mjs</span>

import http from 'node:http';

const PORT_GW = 21424;
const PORT_B1 = 21425;
const PORT_B2 = 21426;
const PORT_B3 = 21427;

function listen(server, port) {
  return new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });
}

function close(server) {
  return new Promise((resolve) =&gt; server.close(() =&gt; resolve()));
}

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function createBookingReplica(name, state) {
  return http.createServer((req, res) =&gt; {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname === '/healthz') {
      if (state.healthy) {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ replica: name, status: 'UP' }));
      } else {
        res.writeHead(503, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ replica: name, status: 'DOWN', reason: 'db-unreachable' }));
      }
      return;
    }

    if (!state.healthy) {
      res.writeHead(503, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ replica: name, error: 'database connection lost' }));
      return;
    }

    if (url.searchParams.get('bad') === '1') {
      res.writeHead(400, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ replica: name, error: 'invalid roomId query param' }));
      return;
    }

    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ replica: name, bookings: ['A101-09:00', 'B204-14:00'] }));
  });
}

const state1 = { healthy: true };
const state2 = { healthy: true };
const state3 = { healthy: true };

const b1 = createBookingReplica('bookings-1', state1);
const b2 = createBookingReplica('bookings-2', state2);
const b3 = createBookingReplica('bookings-3', state3);

function makeUpstream(unhealthyStatuses, failThreshold = 2) {
  return {
    cursor: 0,
    unhealthyStatuses: new Set(unhealthyStatuses),
    failThreshold,
    successThreshold: 2,
    targets: [
      { name: 'bookings-1', port: PORT_B1, healthy: true, consecFail: 0, consecOk: 0 },
      { name: 'bookings-2', port: PORT_B2, healthy: true, consecFail: 0, consecOk: 0 },
      { name: 'bookings-3', port: PORT_B3, healthy: true, consecFail: 0, consecOk: 0 },
    ],
  };
}

const upstreams = {
  safe: makeUpstream([500, 502, 503, 504], 2),
  misconfigured: makeUpstream([400, 500, 502, 503, 504], 2),
};

function recordPassive(upstream, target, statusCode) {
  if (upstream.unhealthyStatuses.has(statusCode)) {
    target.consecFail++;
    target.consecOk = 0;
    if (target.healthy &amp;&amp; target.consecFail &gt;= upstream.failThreshold) {
      target.healthy = false;
      console.log(&#96;  [PASSIVE] &#36;{target.name} hit &#36;{target.consecFail}x HTTP &#36;{statusCode} -&gt; marked UNHEALTHY&#96;);
    }
  } else if (statusCode &gt;= 200 &amp;&amp; statusCode &lt; 400) {
    target.consecFail = 0;
  }
}

async function runActiveProbeOnce(upstream) {
  for (const target of upstream.targets) {
    try {
      const res = await fetch(&#96;http://127.0.0.1:&#36;{target.port}/healthz&#96;);
      if (res.status === 200) {
        target.consecOk++;
        target.consecFail = 0;
        if (!target.healthy &amp;&amp; target.consecOk &gt;= upstream.successThreshold) {
          target.healthy = true;
          console.log(&#96;  [ACTIVE]  &#36;{target.name} passed &#36;{target.consecOk}x /healthz 200 -&gt; RECOVERED to HEALTHY&#96;);
        }
      } else {
        target.consecOk = 0;
      }
    } catch {
      target.consecOk = 0;
    }
  }
}

const gateway = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT_GW}&#96;);
  const mode = url.pathname.startsWith('/misconfig') ? 'misconfigured' : 'safe';
  const upstream = upstreams[mode];

  const healthyTargets = upstream.targets.filter((t) =&gt; t.healthy);
  if (healthyTargets.length === 0) {
    res.writeHead(503, { 'content-type': 'application/json', 'x-upstream-target': 'NONE' });
    res.end(JSON.stringify({ error: '503 Service Unavailable — all upstream targets are unhealthy' }));
    return;
  }

  const target = healthyTargets[upstream.cursor % healthyTargets.length];
  upstream.cursor++;

  const forwardPath = url.pathname.replace(/^&#92;/(safe|misconfig)/, '') + url.search;
  const proxyReq = http.request(
    { hostname: '127.0.0.1', port: target.port, path: forwardPath || '/bookings', method: req.method },
    (proxyRes) =&gt; {
      const chunks = [];
      proxyRes.on('data', (c) =&gt; chunks.push(c));
      proxyRes.on('end', () =&gt; {
        recordPassive(upstream, target, proxyRes.statusCode);
        res.writeHead(proxyRes.statusCode, {
          'content-type': 'application/json',
          'x-upstream-target': target.name,
        });
        res.end(Buffer.concat(chunks));
      });
    },
  );
  proxyReq.on('error', () =&gt; {
    recordPassive(upstream, target, 502);
    res.writeHead(502, { 'content-type': 'application/json', 'x-upstream-target': target.name });
    res.end(JSON.stringify({ error: 'Bad Gateway' }));
  });
  proxyReq.end();
});

async function call(path) {
  const res = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}&#36;{path}&#96;);
  const body = await res.json();
  return { status: res.status, target: res.headers.get('x-upstream-target'), body };
}

const safetyTimer = setTimeout(() =&gt; process.exit(1), 15000);
safetyTimer.unref();

try {
  await Promise.all([
    listen(b1, PORT_B1),
    listen(b2, PORT_B2),
    listen(b3, PORT_B3),
    listen(gateway, PORT_GW),
  ]);

  console.log('=== Phase 1: bookings-2 fails (HTTP 503) — Passive health check evicts it ===');
  state2.healthy = false;
  for (let i = 1; i &lt;= 8; i++) {
    const r = await call('/safe/bookings');
    console.log(&#96;  req#&#36;{i} -&gt; HTTP &#36;{r.status} | target=&#36;{r.target}&#96;);
  }

  console.log('&#92;n=== Phase 2: bookings-2 recovers, but PASSIVE alone cannot detect it ===');
  state2.healthy = true;
  const passiveOnlyTargets = [];
  for (let i = 1; i &lt;= 4; i++) {
    const r = await call('/safe/bookings');
    passiveOnlyTargets.push(r.target);
  }
  console.log(&#96;  4 requests without active probe went to: &#36;{passiveOnlyTargets.join(', ')} (bookings-2 still stuck UNHEALTHY)&#96;);

  console.log('&#92;n=== Phase 3: Active probe (/healthz) runs 2 rounds and restores bookings-2 ===');
  await runActiveProbeOnce(upstreams.safe);
  await sleep(60);
  await runActiveProbeOnce(upstreams.safe);
  const afterActiveTargets = [];
  for (let i = 1; i &lt;= 6; i++) {
    const r = await call('/safe/bookings');
    afterActiveTargets.push(r.target);
  }
  console.log(&#96;  6 requests after active recovery went to: &#36;{afterActiveTargets.join(', ')}&#96;);

  console.log('&#92;n=== Phase 4: Security trap — Health-Check Poisoning with client 400 errors ===');
  console.log('  Attacker sends 6 malformed requests (?bad=1 -&gt; backend HTTP 400) to both gateways:');
  for (let i = 0; i &lt; 6; i++) {
    await call('/misconfig/bookings?bad=1');
    await call('/safe/bookings?bad=1');
  }
  const victimMisconfig = await call('/misconfig/bookings');
  const victimSafe = await call('/safe/bookings');
  console.log(&#96;  Legitimate user -&gt; MISCONFIGURED (400 in unhealthy_statuses): HTTP &#36;{victimMisconfig.status} | target=&#36;{victimMisconfig.target} | &#36;{victimMisconfig.body.error}&#96;);
  console.log(&#96;  Legitimate user -&gt; SAFE (only 5xx in unhealthy_statuses)    : HTTP &#36;{victimSafe.status} | target=&#36;{victimSafe.target} | bookings=&#36;{victimSafe.body.bookings.length}&#96;);
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([close(gateway), close(b1), close(b2), close(b3)]);
}</code></pre>

<p>Real output copied verbatim on the authoring machine (macOS arm64, Node v22.23.3):</p>
<div class="out">=== Phase 1: bookings-2 fails (HTTP 503) — Passive health check evicts it ===
  req#1 -&gt; HTTP 200 | target=bookings-1
  req#2 -&gt; HTTP 503 | target=bookings-2
  req#3 -&gt; HTTP 200 | target=bookings-3
  req#4 -&gt; HTTP 200 | target=bookings-1
  [PASSIVE] bookings-2 hit 2x HTTP 503 -&gt; marked UNHEALTHY
  req#5 -&gt; HTTP 503 | target=bookings-2
  req#6 -&gt; HTTP 200 | target=bookings-3
  req#7 -&gt; HTTP 200 | target=bookings-1
  req#8 -&gt; HTTP 200 | target=bookings-3

=== Phase 2: bookings-2 recovers, but PASSIVE alone cannot detect it ===
  4 requests without active probe went to: bookings-1, bookings-3, bookings-1, bookings-3 (bookings-2 still stuck UNHEALTHY)

=== Phase 3: Active probe (/healthz) runs 2 rounds and restores bookings-2 ===
  [ACTIVE]  bookings-2 passed 2x /healthz 200 -&gt; RECOVERED to HEALTHY
  6 requests after active recovery went to: bookings-1, bookings-2, bookings-3, bookings-1, bookings-2, bookings-3

=== Phase 4: Security trap — Health-Check Poisoning with client 400 errors ===
  Attacker sends 6 malformed requests (?bad=1 -&gt; backend HTTP 400) to both gateways:
  [PASSIVE] bookings-1 hit 2x HTTP 400 -&gt; marked UNHEALTHY
  [PASSIVE] bookings-2 hit 2x HTTP 400 -&gt; marked UNHEALTHY
  [PASSIVE] bookings-3 hit 2x HTTP 400 -&gt; marked UNHEALTHY
  Legitimate user -&gt; MISCONFIGURED (400 in unhealthy_statuses): HTTP 503 | target=NONE | 503 Service Unavailable — all upstream targets are unhealthy
  Legitimate user -&gt; SAFE (only 5xx in unhealthy_statuses)    : HTTP 200 | target=bookings-1 | bookings=2</div>

<p><strong>Why did clients still receive <code>503</code> on <code>req#2</code> and <code>req#5</code> (and how does that relate to <code>service.retries</code>)?</strong> Passive health checking cannot rescue the exact requests it uses to count failures — it only protects <em>subsequent</em> requests (<code>req#6</code>–<code>req#8</code>) after the target trips to <code>UNHEALTHY</code>. What about <code>service.retries</code> (such as <code>retries: 2</code> in <code>kong.yml</code>)? By default, Kong only retries another target on connection errors or timeouts — it does <em>not</em> retry when a backend returns HTTP <code>503</code> (and blindly retrying non-idempotent writes like <code>POST /bookings</code> on <code>5xx</code> risks duplicate bookings). Passive checks therefore cap the blast radius to the first few failures rather than making those triggering requests disappear.</p>

<p><strong>How to write a clean <code>/healthz</code> endpoint in your Node.js / Spring Boot service</strong> <em>(illustrative snippet — not executed in this lesson; equivalent health endpoint behavior ran in Demo 2 above)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative Express readiness endpoint (do NOT expose /healthz publicly through Kong!)</span>
<span class="tok-comment">// Checks only local critical dependency (PostgreSQL) with a short timeout; never calls slow 3rd-party APIs.</span>
app.get('/healthz', async (_req, res) =&gt; {
  if (isShuttingDown) {
    return res.status(503).json({ status: 'DRAINING' });
  }
  try {
    await Promise.race([
      prisma.&#36;queryRaw&#96;SELECT 1&#96;,
      new Promise((_, reject) =&gt; setTimeout(() =&gt; reject(new Error('db-timeout')), 800)),
    ]);
    return res.status(200).json({ status: 'UP' });
  } catch {
    return res.status(503).json({ status: 'DOWN' });
  }
});</code></pre>

<p>Notice two critical details in that snippet: (1) flipping <code>isShuttingDown = true</code> on <code>SIGTERM</code> causes Kong&#39;s active probe to see <code>503</code> immediately during deployment, and (2) <strong>never expose <code>/healthz</code> on a public Kong Route</strong> (or if you expose a public status endpoint, strip internal DB diagnostics) so outsiders cannot probe your backend internals or flood your DB check.</p>

<h3>How teams run this in production</h3>
<ul>
  <li><strong>Every Upstream, target weight, and health-check threshold lives in Git with peer review:</strong> teams version <code>kong.yml</code> (or <code>decK</code> specs in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>) so nobody silently disables active probes or adds <code>400</code> into <code>unhealthy.http_statuses</code>.</li>
  <li><strong>Test failover on staging first:</strong> before trusting health checks in production, kill one staging replica on purpose and verify via <code>/upstreams/&lt;name&gt;/health</code> that Kong marks it <code>UNHEALTHY</code>, keeps serving <code>200</code>, and restores it automatically after restart.</li>
  <li><strong>Keep the Admin API strictly off the public Internet:</strong> port <code>8001</code> must stay bound to <code>127.0.0.1</code> or an internal admin VLAN — if an attacker reaches <code>/upstreams/*/targets</code>, they can set every legitimate backend&#39;s weight to <code>0</code> and point traffic to their own server.</li>
  <li><strong>Separate client identity keys with expiration and revocation:</strong> when using <code>consistent-hashing</code>, bind the hash key to an authenticated consumer (Chapter 2) rather than an arbitrary client header to prevent hot-spotting attacks.</li>
  <li><strong>Monitor p95 latency, 5xx ratio, and healthy-target count per Upstream:</strong> alert as soon as <em>even one</em> replica drops <code>UNHEALTHY</code> (you will wire Prometheus metrics for this in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>) — if 2 out of 3 replicas are down and nobody notices, the last replica is one deploy away from a full outage.</li>
  <li><strong>Write canary rollback criteria before shifting weights:</strong> when shifting a new target from <code>weight: 0</code> to <code>weight: 10</code>, define exact error-rate and p95 thresholds that trigger an instant rollback back to <code>weight: 0</code>.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "In Kong, why do we need an Upstream entity if a Service already has a <code>host</code> and <code>port</code>?"</strong>
    <br /><em>Sample answer:</em> A Service pointing directly to one host/port can only talk to a single backend instance (or relies blindly on DNS round-robin without health awareness). An Upstream introduces a virtual hostname matched by <code>service.host</code> that manages a pool of Targets with weights, load-balancing algorithms (<code>round-robin</code>, <code>least-connections</code>, <code>consistent-hashing</code>), and built-in active/passive health checks — letting you scale or replace replicas without modifying Routes or Services.
    <br /><em>Follow-up "why" question:</em> "What happens if you accidentally misspell the Upstream name inside <code>service.host</code>?"
    <br /><em>Common mistake:</em> Thinking Upstream is just a synonym for Service, or forgetting that Kong links them by exact name match on <code>service.host</code>.</li>
  <li><strong>[Fresher → 1–2 years] "If we already enabled passive health checks on Kong, why do we still need active health checks?"</strong>
    <br /><em>Sample answer:</em> Passive health checks observe live traffic, so they evict a broken target almost immediately with zero extra probe traffic — acting like a circuit breaker. However, once a target is marked <code>UNHEALTHY</code>, Kong stops sending user requests to it, which means the passive checker can <em>never</em> see a <code>200 OK</code> from that target again to recover it. Active health checks send periodic <code>/healthz</code> probes even to unhealthy targets, enabling automatic recovery once the replica passes <code>healthy.successes</code> checks (and catching dead nodes during idle hours).
    <br /><em>Follow-up "why" question:</em> "What happens in Kong if you set <code>active.healthy.interval</code> but leave <code>active.healthy.successes</code> or <code>passive.unhealthy.http_failures</code> at <code>0</code>?"
    <br /><em>Common mistake:</em> Assuming passive health checks automatically put a recovered backend back into rotation after a timeout, or thinking setting <code>interval &gt; 0</code> alone enables all health-check counters.</li>
  <li><strong>[1–2 years] "Your API mixes fast 10 ms GET requests with slow 2-second report endpoints across 3 identical containers. Would you choose <code>round-robin</code>, <code>least-connections</code>, or <code>consistent-hashing</code> — and why?"</strong>
    <br /><em>Sample answer:</em> Choose <code>least-connections</code>. <code>round-robin</code> balances request <em>count</em>, not in-flight work, so a container tied up on slow reports still keeps receiving new requests and builds a queue. <code>least-connections</code> inspects currently active connections divided by weight, steering fast GETs to free containers immediately while degrading cleanly to round-robin when all latencies are equal.
    <br /><em>Follow-up "why" question:</em> "What downside can <code>least-connections</code> cause right when you add a fresh fourth container to a busy cluster?"
    <br /><em>Common mistake:</em> Picking <code>consistent-hashing</code> just because it sounds advanced, even though stateless mixed-latency APIs do not benefit from sticky affinity and risk hot-spotting.</li>
  <li><strong>[3+ years / System Design] "We run 4 Kong nodes in front of 6 backend replicas. During a minor payment-gateway hiccup, our entire API suddenly returned <code>503 Service Unavailable</code> even though PostgreSQL and our app were fine. What probably went wrong in the health-check design?"</strong>
    <br /><em>Sample answer:</em> Two likely causes: first, the backend&#39;s <code>/healthz</code> endpoint probably probed the external payment gateway synchronously — and because health state in Kong is local to each node, all 4 Kong nodes independently hammered <code>/healthz</code> (4× probe traffic), all 6 replicas returned <code>503</code> simultaneously, and every Kong node independently dropped below <code>threshold</code> and tripped the entire Upstream into <code>503</code>. Second, check if <code>passive.unhealthy.http_statuses</code> mistakenly included client errors (<code>400/429</code>) or uncaught application exceptions, letting one failing downstream feature poison the whole pool. The fix is keeping readiness checks scoped strictly to local essential dependencies with short timeouts and isolating third-party outages with per-feature circuit breakers.
    <br /><em>Follow-up "why" question:</em> "How does <code>healthchecks.threshold</code> behave differently when set to <code>50</code> vs <code>0</code>, and why might <code>GET /upstreams/&lt;name&gt;/health</code> return different answers across the 4 Kong nodes?"
    <br /><em>Common mistake:</em> Blaming Kong&#39;s load balancer instead of auditing what <code>/healthz</code> checks, which HTTP status codes trigger passive eviction, and how per-node probing multiplies load.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/api-gateway-1-2-upstream-lb/01-upstream-algorithms.mjs</code> and verify all three test sections: <code>2:1:1</code> weighted round-robin counts, <code>least-connections</code> beating <code>round-robin</code> when <code>rooms-c</code> runs at 180 ms, and consistent hashing keeping <code>4</code> keys (3 tenants + 1 headerless request) unchanged after draining <code>rooms-c</code> to <code>weight = 0</code>.</li>
    <li>Open <code>chay/api-gateway-1-2-upstream-lb/01-upstream-algorithms.mjs</code>, change <code>delayC.ms</code> in Test 2 from <code>180</code> to <code>10</code> (equal speed across all three replicas), and run again. Observe that <code>round-robin</code> and <code>least-connections</code> now produce nearly identical times — proving <code>least-connections</code> helps specifically when latencies diverge. Restore <code>delayC.ms = 180</code>.</li>
    <li>Run <code>node chay/api-gateway-1-2-upstream-lb/02-health-checks-and-attacks.mjs</code> and trace Phases 1–4. Notice how Phase 2 proves <code>bookings-2</code> stays stuck <code>UNHEALTHY</code> without <code>runActiveProbeOnce</code>, and Phase 4 shows 6 malformed <code>?bad=1</code> requests knocking out the entire <code>misconfigured</code> pool.</li>
    <li>In <code>chay/api-gateway-1-2-upstream-lb/02-health-checks-and-attacks.mjs</code>, change <code>upstreams.safe</code>&#39;s <code>failThreshold</code> from <code>2</code> to <code>1</code> and run again. Watch how <code>bookings-2</code> gets evicted after the very first <code>503</code> (<code>req#2</code>) instead of waiting for <code>req#5</code> — and think about the trade-off (faster eviction vs higher risk of evicting a node on one transient glitch).</li>
    <li><em>Optional on your Docker laptop:</em> Load the <code>kong.yml</code> snippet above into your local <code>kong:3.9</code> container via <code>POST /config</code> and call <code>GET http://127.0.0.1:8001/upstreams/bookings-upstream/health</code> to inspect Kong&#39;s real health JSON payload.</li>
  </ol>
  <p><strong>Done when:</strong> both Node scripts exit with code <code>0</code>; with <code>failThreshold = 1</code> in Demo 2, <code>[PASSIVE] bookings-2 hit 1x HTTP 503 -&gt; marked UNHEALTHY</code> prints immediately on <code>req#2</code> and <code>req#3</code> through <code>req#8</code> all return <code>HTTP 200</code>; and Phase 4 shows <code>MISCONFIGURED</code> returning <code>HTTP 503</code> while <code>SAFE</code> stays at <code>HTTP 200</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Upstream (Virtual backend pool)</span><span class="v">A named load-balancing object in Kong matched by <code>service.host</code> that owns the algorithm, slot ring (for ring-based algorithms), and health-check rules.</span></div>
  <div class="kv"><span class="k">Target (Backend replica)</span><span class="v">An individual <code>host:port</code> instance attached to an Upstream with an integer <code>weight</code> (0–65535); <code>weight: 0</code> drains it cleanly.</span></div>
  <div class="kv"><span class="k">Weighted round-robin</span><span class="v">Default Kong algorithm distributing requests across targets proportionally to their weights on the slot ring.</span></div>
  <div class="kv"><span class="k">Least-connections</span><span class="v">Algorithm selecting the target with the lowest ratio of active in-flight requests to weight — ideal for uneven response times.</span></div>
  <div class="kv"><span class="k">Consistent hashing</span><span class="v">Ring-based hashing on a header, consumer, cookie, or IP so the same key sticks to one replica while minimizing remapping when a target leaves.</span></div>
  <div class="kv"><span class="k">Passive health check</span><span class="v">Zero-overhead circuit breaker watching live traffic to evict failing targets fast; cannot auto-recover a target on its own.</span></div>
  <div class="kv"><span class="k">Active health check</span><span class="v">Scheduled background probes (e.g., <code>GET /healthz</code>) that catch failures during idle periods and automatically bring recovered targets back.</span></div>
  <div class="kv"><span class="k">Zero-downtime draining</span><span class="v">Setting a target&#39;s weight to <code>0</code> so new traffic stops while in-flight requests finish before stopping the container.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Separate logical Service from physical replicas:</strong> point <code>service.host</code> to an exact <code>upstream.name</code>, then manage backend containers as weighted Targets underneath.</li>
  <li><strong>Pick the algorithm to match your workload:</strong> use <code>round-robin</code> for uniform stateless APIs, <code>least-connections</code> when latencies vary or slow nodes appear, and <code>consistent-hashing</code> (preferably on <code>header</code>/<code>consumer</code> with a fallback) when locality matters.</li>
  <li><strong>Always pair passive + active health checks (and turn both ON explicitly):</strong> passive evicts broken targets immediately on live errors; active probes <code>/healthz</code> to detect idle failures and automatically restore healthy targets. Both default to <code>0</code> (off), so set positive active <code>interval</code>s <em>and</em> positive failure/success thresholds.</li>
  <li><strong>Design <code>/healthz</code> with discipline:</strong> verify local essential dependencies (like PostgreSQL) with a short timeout, never call slow external APIs inside <code>/healthz</code>, and never expose internal health diagnostics publicly.</li>
  <li><strong>Drain with <code>weight: 0</code> before stopping containers:</strong> Kong swaps target weights in memory (via Admin API in DB mode or atomic <code>POST /config</code> in DB-less mode) without restarting workers.</li>
  <li><strong>Guard against health-check poisoning and hot-spotting:</strong> exclude client <code>4xx</code> codes from <code>unhealthy.http_statuses</code> and base consistent hashing on verified consumer identity rather than untrusted headers.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Official Documentation</span><span class="lc-sub">Core architecture of Services, Upstreams, Targets, load-balancing algorithms, and health checks (check OSS scope for kong:3.9).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less &amp; Declarative Configuration</span><span class="lc-sub">How to declare Upstreams and Targets in kong.yml (_format_version: "3.0") and reload atomically via POST /config.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Configuration Reference</span><span class="lc-sub">Reference for DNS resolution, upstream defaults, timeouts, and worker configuration parameters.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Reference</span><span class="lc-sub">Exact semantics of 4xx client errors vs 502 Bad Gateway, 503 Service Unavailable, and 504 Gateway Timeout.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Why unrestricted resource consumption (API4) and security misconfiguration (API8) at the API edge matter.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.2 · Chia đường request tới service</span>
<h2>Upstream và kiểm tra sức khoẻ biến một địa chỉ Service thành bể bản sao tự chữa lành</h2>
<p class="lead">Ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1</a>, mỗi Service trong Kong mới trỏ thẳng tới một địa chỉ backend duy nhất. Chỉ cần container đó sập hoặc chậm đi, toàn bộ người dùng gọi vào tuyến đó đều gặp lỗi. Bài này mở ra hai thực thể tiếp theo của Kong — <strong>Upstream</strong> (bể máy chủ đích) và <strong>Target</strong> (từng bản sao backend cụ thể): cách một Service chia tải ra nhiều bản sao theo <strong>round-robin</strong> (xoay vòng), <strong>least-connections</strong> (ít kết nối đang bay nhất) và <strong>consistent-hashing</strong> (băm nhất quán), cách <strong>active health check</strong> (kiểm tra sức khoẻ chủ động) và <strong>passive health check</strong> (kiểm tra bị động) phối hợp như cầu dao kết hợp đầu dò hồi phục, cách rút tải không rớt request, và bẫy bảo mật khi cấu hình sai health check.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1 (Khối upstream và bốn cách chọn máy)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-9-2-dinh-tuyen-dinh">Nginx 9.2 (Định tuyến dính)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-9-3-khi-backend-chet">Nginx 9.3 (Khi một backend chết)</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-2-thuat-toan">Networking 10.2 (Thuật toán chia và kiểm tra sức khoẻ)</a> và <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-4-ma-loi-gateway">Networking 10.4 (Đọc đúng 502, 503, 504 và 524)</a>: nền tảng round-robin, trọng số, least_conn, ip_hash và các mã lỗi cổng trên Nginx thuần. Bài này không giảng lại cấu hình Nginx đó — mà đi thẳng vào phần riêng của tầng API Gateway: <strong>mô hình 4 tầng Route → Service → Upstream → Target của Kong, vòng slots &amp; trọng số, consistent hashing theo header/consumer, cơ chế phối hợp active + passive health check, đổi target không cần reload tiến trình và bẫy kẻ xấu lợi dụng health check</strong>.</p></div>

<h3>Từ một địa chỉ backend tới bể bản sao tự chữa lành: Route → Service → Upstream → Targets</h3>
<p>Quay lại hình ảnh toà nhà văn phòng quen thuộc. Ở Bài 1.1, lễ tân (gateway) đọc bảng chỉ tầng (Route) rồi dẫn khách tới công ty Phòng Lab (Service) ở tầng 3. Nay hệ thống LabFlow đông dần: tới tuần thi, một nhân viên ở quầy Phòng Lab làm không xuể, mà lỡ bạn ấy xin nghỉ ốm thì cả dịch vụ đặt phòng tê liệt. Thế là công ty Phòng Lab mở <strong>ba bàn tiếp khách giống hệt nhau</strong> bên trong văn phòng (Target: <code>rooms-node-1</code>, <code>rooms-node-2</code>, <code>rooms-node-3</code>) và đặt một bảng điều phối nội bộ (Upstream) đứng trước ba bàn đó.</p>
<p>Kong tách kiến trúc ra thành <strong>bốn tầng rành mạch</strong> để bạn không bao giờ phải ghi cứng IP từng container vào Route hay Service:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Route (Tuyến)</span><span class="lz-v">Khớp request HTTP đi vào theo <code>hosts</code>, <code>paths</code>, <code>methods</code> và <code>headers</code> (Bài 1.1), rồi chuyển cho một Service.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Service (Dịch vụ đích)</span><span class="lz-v">Giữ đường dẫn gốc <code>path</code>, giao thức, timeout và số lần thử lại — nhưng đặt <code>host</code> bằng một <strong>tên ảo</strong> như <code>rooms-upstream</code> thay vì IP máy chủ thật.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Upstream (Bể cân bằng tải)</span><span class="lz-v">Tên ảo khớp chính xác với <code>service.host</code>. Nó nắm thuật toán cân bằng tải (<code>algorithm</code>), số <code>slots</code> (cho thuật toán dùng vòng) và luật kiểm tra sức khoẻ (<code>healthchecks</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Targets (Các bản sao thật)</span><span class="lz-v">Danh sách container thật (<code>host:port</code> + trọng số nguyên <code>weight</code>) gắn dưới Upstream. Thêm máy, đổi tỷ lệ hay rút máy (<code>weight: 0</code>) đều không đụng tới Route hay Service.</span></div>
</div>

<p><strong>Upstream của Kong khác khối <code>upstream</code> trong Nginx thuần ở đâu?</strong> Trong Nginx bản mã nguồn mở, khối <code>upstream &#123; server ...; &#125;</code> nằm tĩnh trong tệp cấu hình; mỗi lần thêm/bớt máy phải sửa tệp rồi chạy <code>nginx -s reload</code>, và bản OSS không có sẵn active HTTP health check (muốn có phải mua Nginx Plus hoặc cài module ngoài). Còn Kong (chạy trên OpenResty/Nginx với lớp Lua trong bộ nhớ) quản lý Upstream và Target như các đối tượng động trong RAM: <strong>bản mã nguồn mở <code>kong:3.9</code> có sẵn cả active lẫn passive health check</strong>, hỗ trợ băm nhất quán theo HTTP header, consumer, cookie hoặc query parameter, và cho phép đổi Target ngay trong bộ nhớ mà không khởi động lại tiến trình worker (qua Admin API ở chế độ DB, hoặc nạp nguyên khối qua <code>POST /config</code> ở chế độ DB-less).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gõ lệch một ký tự giữa <code>service.host</code> và <code>upstream.name</code>.</strong> Kong nối Service với Upstream hoàn toàn bằng so khớp chuỗi chính xác: nếu Upstream tên là <code>rooms-upstream</code> nhưng Service lại ghi <code>host: rooms_upstream</code> (dấu gạch dưới thay vì gạch ngang), Kong <em>không</em> báo lỗi cú pháp YAML. Nó tưởng <code>rooms_upstream</code> là một tên miền thật, đi hỏi máy chủ DNS, nhận lỗi <code>name resolution failed</code> rồi trả <code>503 Service Unavailable</code> cho mọi request. Sau mỗi lần nạp cấu hình, luôn đối chiếu chính tả và gọi <code>/upstreams/&lt;tên&gt;/health</code> để chắc chắn Upstream đã nhận đúng Target.</p></div>

<h3>Chọn đúng thuật toán cân bằng tải trong Kong: round-robin, least-connections và consistent-hashing</h3>
<p>Mỗi Target gắn dưới Upstream trong Kong mang một trọng số nguyên <code>weight</code> (từ <code>0</code> đến <code>65535</code>). Đặt <code>weight: 0</code> sẽ lập tức rút Target khỏi lưu lượng thật mà không xoá lịch sử khai báo — đây cũng chính là cách Kong mã nguồn mở chia lưu lượng canary theo tỷ lệ (bạn sẽ thực hành kỹ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>). Bên dưới Kong 3.x, cấu trúc dữ liệu chọn máy phụ thuộc vào <code>algorithm</code> bạn chọn: <code>round-robin</code> và <code>consistent-hashing</code> phân bổ Target lên một vòng tròn gồm nhiều <strong>slot</strong> (mặc định <code>10000</code> slot) theo đúng tỷ lệ <code>weight</code>; còn <code>least-connections</code> và <code>latency</code> <em>không</em> chạy trên vòng slot mà chọn Target bằng <strong>binary heap</strong> (đống nhị phân), nên <code>slots</code> chỉ có tác dụng với <code>round-robin</code> và <code>consistent-hashing</code>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>round-robin</code> (Xoay vòng có trọng số — mặc định)</div><div class="lz-nsub">Đi lần lượt quanh vòng <code>slots</code> đã chia theo <code>weight</code>. Hợp nhất khi các bản sao có cấu hình máy tương đương và thời gian xử lý mỗi request đều nhau (ví dụ API đọc JSON nhanh không trạng thái). Đơn giản, dễ đoán, gần như không tốn chi phí tính toán.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>least-connections</code> (Ít kết nối đang bay nhất — chạy trên binary heap)</div><div class="lz-nsub">Dùng binary heap (không dùng vòng <code>slots</code>) để chọn Target có tỷ lệ <code>số request đang xử lý / weight</code> nhỏ nhất. Tỏa sáng khi cùng một service vừa có API đọc 10 ms vừa có API xuất báo cáo PDF/gọi AI mất vài giây, hoặc khi một container đột ngột chậm do dọn rác bộ nhớ (GC pause) hay bị máy hàng xóm tranh CPU.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>consistent-hashing</code> (Băm nhất quán theo header, consumer, cookie, path hoặc IP)</div><div class="lz-nsub">Băm một trường cố định của request (<code>hash_on</code>) lên vòng slot để cùng một khoá luôn rơi về đúng một bản sao — tăng tỷ lệ trúng cache cục bộ trong RAM hoặc giữ phiên dính. Khi rút một Target (<code>weight: 0</code>), chỉ đúng các khoá từng nằm trên Target đó phải chuyển nhà; phần còn lại đứng yên.</div></div></div>
</div>

<table>
  <thead>
    <tr><th>Thuật toán trong Kong</th><th>Trường cấu hình chính</th><th>Khi nào chọn cho LabFlow / thực tế</th><th>Điểm mù cần canh chừng</th></tr>
  </thead>
  <tbody>
    <tr><td><code>round-robin</code></td><td><code>algorithm: round-robin</code>, <code>weight</code> trên từng target</td><td>API CRUD Node.js / Spring Boot không trạng thái, độ trễ đồng đều.</td><td>Mù trước máy chậm: vẫn đều đặn bơm request vào node đang nghẽn, kéo độ trễ đuôi (p95/p99) tăng vọt.</td></tr>
    <tr><td><code>least-connections</code></td><td><code>algorithm: least-connections</code>, <code>weight</code> trên từng target</td><td>Tải pha trộn nhanh + chậm (vd LabFlow vừa tra danh sách phòng vừa xuất báo cáo đặt lịch).</td><td>Container mới tinh vừa bật có 0 kết nối đang bay nên có thể bị dồn ồ ạt request ngay giây đầu tiên khi chưa nóng cache.</td></tr>
    <tr><td><code>consistent-hashing</code></td><td><code>algorithm: consistent-hashing</code>, <code>hash_on</code>, <code>hash_on_header</code>, <code>hash_fallback</code></td><td>Cache nội bộ theo từng cơ sở/khách hàng (<code>X-Tenant-Id</code>), ghim theo consumer, hoặc WebSocket cần nối lại đúng node.</td><td>Khoá nóng (hot key)! Một khách hàng lớn chiếm nửa lưu lượng thì đúng một bản sao phải gánh nửa tải trong khi máy khác rảnh rỗi.</td></tr>
  </tbody>
</table>

<p><strong>Vì sao cặp <code>hash_on</code> + <code>hash_fallback</code> của Kong thực dụng hơn hẳn băm theo IP trần?</strong> Ngoài đời thật, hàng trăm sinh viên cùng ngồi Wi-Fi trường FPTU hoặc nhân viên một công ty đi qua NAT đều mang <em>chung một địa chỉ IP công cộng</em> — còn nếu phía trước có Cloudflare (giống <code>cuongthai.com</code>) mà cấu hình lấy IP thật chưa chuẩn thì mọi request thậm chí còn mang dải IP của proxy. Băm theo <code>ip</code> sẽ dồn tất cả vào một bản sao duy nhất! Trên Kong, bạn có thể băm theo <code>hash_on: header</code> với <code>hash_on_header: X-Tenant-Id</code> (hoặc <code>hash_on: consumer</code> sau khi gắn xác thực ở Chương 2) và khai báo <code>hash_fallback: ip</code> (hoặc <code>none</code> để lùi về xoay vòng) khi request thiếu header đó. (Toán học chi tiết của vòng băm nhất quán và nút ảo sẽ học kỹ ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-4-2-consistent-hashing">Distributed Systems 4.2</a>.)</p>

<p><strong>Nếu… thì sao?</strong> Giả sử đồ án SWP391 của bạn chạy 3 bản sao <code>rooms-service</code> dùng <code>round-robin</code>. Một bản sao bất ngờ chậm từ 10 ms lên 180 ms vì chạy tác vụ nén ảnh hoặc dọn rác bộ nhớ. Với <code>round-robin</code>, Kong vẫn vô tư gửi đúng 1/3 lưu lượng vào bản sao chậm ấy, làm hàng chờ phình ra và đẩy các request dài chạm ngưỡng cắt kết nối (nhớ trên <code>cuongthai.com</code>, Cloudflare cắt ngang mọi request quá khoảng 100–125 giây bằng mã <code>524</code>). Đổi sang <code>least-connections</code>, ngay khi bản sao chậm đang giữ 1 request chưa xong còn hai máy kia đang rảnh, Kong lập tức lái toàn bộ khách mới sang hai máy nhanh — bạn sẽ thấy số đo thật ngay ở Demo 1 bên dưới.</p>

<p><em>Ghi chú về thuật toán <code>latency</code>:</em> Kong 3.x còn có thuật toán <code>latency</code> (dùng trung bình động trọng số mũ EWMA đo thời gian phản hồi). Vì máy soạn không chạy container Kong thật, bài này tập trung kiểm chứng sâu ba thuật toán cốt lõi trong đề cương (<code>round-robin</code>, <code>least-connections</code>, <code>consistent-hashing</code>); bạn có thể đọc thêm về <code>latency</code> ở tài liệu Kong chính thức cuối bài.</p>

<h3>Active và Passive health check: vì sao phải bật CẢ HAI</h3>
<p>Cân bằng tải mà không kiểm tra sức khoẻ thì chẳng khác nào lễ tân vẫn chỉ khách lên phòng khi nhân viên trong đó đã ngất xỉu: bản sao số 2 chết, <code>round-robin</code> vẫn vui vẻ đẩy 1/3 người dùng đâm đầu vào ngõ cụt. Kong giải quyết bằng <strong>hai cơ chế kiểm tra sức khoẻ bổ trợ nhau</strong> ngay trên Upstream — và hiểu rõ sự bất đối xứng giữa chúng là dấu hiệu phân biệt người làm backend thật với người chỉ đọc lý thuyết.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 — Bình thường</span><span class="lz-t">Mọi Target khởi đầu HEALTHY</span><span class="lz-d">Lưu lượng thật chia đều qua <code>bookings-1</code>, <code>bookings-2</code>, <code>bookings-3</code>. Đầu dò chủ động âm thầm gọi <code>GET /healthz</code> mỗi vài giây.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 — Gặp sự cố</span><span class="lz-t">Passive ngắt nhanh như cầu dao</span><span class="lz-d"><code>bookings-2</code> mất kết nối CSDL và trả <code>503</code>. Đủ <code>unhealthy.http_failures</code> (vd 2–3 lần), bộ kiểm bị động lập tức đánh dấu <code>UNHEALTHY</code> — không phải chờ hết chu kỳ dò.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 — Cô lập</span><span class="lz-t">Không gửi khách thật vào máy ốm</span><span class="lz-d">Khi đang <code>UNHEALTHY</code>, Kong bỏ qua <code>bookings-2</code> hoàn toàn. Người dùng vẫn nhận <code>200 OK</code> từ <code>bookings-1</code> và <code>bookings-3</code>. Bộ kiểm bị động không còn thấy gói tin nào từ <code>bookings-2</code> nữa.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 — Hồi phục</span><span class="lz-t">Active dò định kỳ và đưa trở lại</span><span class="lz-d">Chỉ đầu dò chủ động vẫn gọi <code>GET /healthz</code> lên <code>bookings-2</code> theo chu kỳ <code>unhealthy.interval</code>. Đủ <code>healthy.successes</code> lần <code>200</code> liên tiếp, Kong khôi phục nó về <code>HEALTHY</code>.</span></div>
</div>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Passive health check (Kiểm bị động / Cầu dao)</th><th>Active health check (Kiểm chủ động / Đầu dò)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Cách phát hiện lỗi</strong></td><td>Quan sát ngay lưu lượng thật của người dùng (lỗi TCP, timeout, các mã 5xx đã khai báo).</td><td>Kong tự gửi request thăm dò <code>GET /healthz</code> (hoặc TCP/HTTPS) định kỳ theo <code>interval</code>.</td></tr>
    <tr><td><strong>Lưu lượng mạng phát sinh thêm</strong></td><td>Bằng 0 — ăn ké trên chính request thật.</td><td>Nhỏ, tỷ lệ với <code>số node gateway × số target / interval</code>.</td></tr>
    <tr><td><strong>Tốc độ phát hiện khi đang đông khách</strong></td><td>Gần như tức thì (vài mili-giây sau khi chạm ngưỡng lỗi).</td><td>Chậm hơn, tối đa khoảng <code>interval × số lần lỗi</code> (vd 5 giây × 3 = 15 giây).</td></tr>
    <tr><td><strong>Phát hiện máy chết lúc vắng khách?</strong></td><td>Không — phải đợi có người dùng thật vấp lỗi trước.</td><td>Có — rút máy hỏng từ lúc nửa đêm trước khi khách đầu tiên bấm vào sáng hôm sau.</td></tr>
    <tr><td><strong>Có tự đưa máy sống lại vào vòng?</strong></td><td><strong>KHÔNG!</strong> Đã loại khỏi vòng thì không còn khách thật đi qua để thấy <code>200</code> nữa.</td><td><strong>CÓ!</strong> Tiếp tục gõ cửa theo <code>unhealthy.interval</code> và mở lại khi đạt đủ <code>healthy.successes</code>.</td></tr>
  </tbody>
</table>

<p><strong>Hãy đọc kỹ dòng cuối bảng hai lần:</strong> Trong Kong, <strong>passive health check đóng vai trò cầu dao (circuit breaker) ở tầng upstream</strong> — loại ngay bản sao đang lỗi khỏi vòng quay để chặn thảm hoạ dây chuyền (ta sẽ đi sâu hơn về cầu dao và chế độ xuống cấp nhẹ nhàng ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Bài 6.3</a> và sau này ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-1-3-partial-failure">Distributed Systems 1.3</a>). Thế nhưng <strong>passive health check KHÔNG BAO GIỜ tự hồi phục được một Target đã bị đánh dấu <code>UNHEALTHY</code></strong>. Nếu chỉ bật passive mà quên bật active, chỉ cần một bản sao chập chờn mạng 10 giây là nó bị "treo giò" vĩnh viễn cho tới khi kỹ sư can thiệp tay. Kết hợp <strong>passive (loại cực nhanh) + active (tự hồi phục &amp; dò lúc vắng)</strong> mới tạo ra bể tự chữa lành trọn vẹn.</p>

<div class="note-ct"><p><strong>Liên hệ thực tế từ <code>cuongthai.com</code>:</strong> Thứ nhất, nhớ lại <strong>sự cố ngày 18/08/2026</strong> trên <code>cuongthai.com</code>: ảnh backend bị build nhầm Dockerfile (nền Alpine/musl trong khi Prisma cần glibc) — bước build xanh, đẩy ảnh xanh, tráo container xong thì backend khởi động lại vô tận, khiến <strong>API chết <code>502 Bad Gateway</code> khoảng bảy phút</strong>. Khi chạy nhiều bản sao sau Upstream kèm active readiness check, bản sao hỏng sẽ không vượt qua <code>/healthz</code> nên không bao giờ được nhận lưu lượng thật. Thứ hai, hãy nhìn cơ chế dự phòng cổng LLM của chính <code>cuongthai.com</code> (ghi trong tài liệu vận hành): cổng 1 hỏng ⇒ tự chuyển ngay cổng 2 ⇒ cổng 3 trong cùng một lượt; gặp lỗi xác thực (<code>401/403</code>) thì "cầu dao" nghỉ cổng đó 10 phút, cứ 30 giây gửi một yêu cầu dò, cổng sống lại thì tự quay về. Đúng bản chất cặp đôi <em>passive ngắt cầu dao + active dò hồi phục</em> của Kong!</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — CẢ active lẫn passive health check đều mặc định TẮT trong Kong, và một endpoint <code>/healthz</code> viết ẩu có thể đánh sập cả cụm.</strong> Hai lỗi kinh điển ngoài production: (1) Trong lược đồ Upstream của Kong, không chỉ <code>healthchecks.active.healthy.interval</code> và <code>active.unhealthy.interval</code> mặc định bằng <code>0</code>, mà <strong>toàn bộ các ngưỡng đếm lỗi/thành công</strong> — gồm <code>passive.unhealthy.http_failures</code>, <code>tcp_failures</code>, <code>timeouts</code> lẫn <code>active.unhealthy.*</code> và <code>active.healthy.successes</code> — cũng đều mặc định bằng <code>0</code> (tức là TẮT!). Chỉ đặt <code>interval &gt; 0</code> là <em>chưa đủ</em>: bạn phải đặt lớn hơn <code>0</code> cho cả <code>interval</code> lẫn mọi ngưỡng lỗi/thành công cần dùng, nếu không Kong sẽ âm thầm không kích hoạt passive eviction hoặc không bao giờ đổi trạng thái giữa <code>HEALTHY</code> và <code>UNHEALTHY</code>. (2) Viết <code>/healthz</code> quá "nông" (luôn trả <code>200 OK</code> ngay cả khi mất kết nối PostgreSQL) sẽ lừa Kong giữ nguyên máy hỏng trong vòng; ngược lại, viết <code>/healthz</code> quá "nặng" (gọi sang API thanh toán hoặc dịch vụ bên thứ ba) sẽ khiến cả 3 bản sao khoẻ mạnh cùng rớt <code>UNHEALTHY</code> khi bên thứ ba chập chờn — tụt xuống dưới <code>threshold</code> và làm cả hệ thống trả <code>503 Service Unavailable</code>.</p></div>

<p><strong>Điều gì xảy ra nếu MỌI Target đều <code>UNHEALTHY</code>? (Tham số <code>threshold</code>):</strong> Upstream trong Kong có trường <code>healthchecks.threshold</code> (từ <code>0</code> đến <code>100</code>, là phần trăm tổng trọng số tối thiểu phải đang khoẻ mạnh; mặc định <code>0</code>). Ví dụ bạn có 3 máy trọng số bằng nhau và đặt <code>threshold: 50</code>: khi 2 máy chết (chỉ còn 33% &lt; 50%), Kong đánh dấu <em>cả Upstream</em> là không khoẻ và trả ngay <code>503 Service Unavailable</code> thay vì dồn 100% tải lên máy cuối cùng làm nó chết nốt theo hiệu ứng domino. Ngay cả khi <code>threshold: 0</code>, nếu toàn bộ Target đều <code>UNHEALTHY</code> thì Kong cũng trả <code>503</code> tới khi có ít nhất một máy vượt qua active probe.</p>

<p><strong>Trạng thái sức khoẻ là của riêng từng node Kong trong cụm nhiều node:</strong> Trong Kong, trạng thái sức khoẻ hoàn toàn <strong>cục bộ trên từng node Kong</strong> — mỗi node tự gửi active probe riêng, tự đếm lỗi passive trong RAM của mình và <em>không</em> chia sẻ trạng thái sức khoẻ cho các node Kong khác. Do đó, lệnh <code>GET /upstreams/&lt;tên&gt;/health</code> chỉ phản ánh góc nhìn của đúng node Kong trả lời yêu cầu Admin API đó (nhận diện qua <code>node_id</code>). Trên cụm 4 node Kong, mỗi backend sẽ nhận lưu lượng active probe gấp 4 lần và từng node Kong tự đánh giá <code>threshold</code> độc lập — hãy nhớ chi tiết này khi phân tích sự cố cụm 4 node Kong ở mục phỏng vấn cuối bài.</p>

<h3>Đổi Target không cần reload tiến trình: rút tải êm ở chế độ DB và DB-less</h3>
<p>Tưởng tượng bạn cần deploy bản mới cho service đặt lịch Spring Boot (<code>bookings-service</code>) lúc 2 giờ chiều khi sinh viên đang đăng ký phòng lab. Nếu gõ thẳng <code>docker stop bookings-spring-1</code>, các request đang xử lý dở trên <code>bookings-spring-1</code> bị cắt ngang thành <code>502 Bad Gateway</code>, và Kong vẫn có thể đẩy thêm vài request mới tới đó trước khi nhịp active probe kế tiếp kịp phát hiện.</p>
<p>Quy trình chuẩn ở công ty là <strong>rút tải êm (graceful draining) bằng <code>weight: 0</code></strong>:</p>
<ol>
  <li><strong>Bước 1 — Khoá vòi ở gateway:</strong> Đổi <code>weight</code> của <code>bookings-spring-1</code> về <code>0</code>. Kong ngừng gửi request <em>mới</em> sang <code>bookings-spring-1</code> ngay lập tức, trong khi các request đang bay vẫn hoàn tất trọn vẹn.</li>
  <li><strong>Bước 2 — Chờ ráo rồi thay container:</strong> Đợi vài giây cho các request cũ xong hẳn, tắt container cũ, khởi động bản mới và kiểm <code>/healthz</code> trả <code>200</code>.</li>
  <li><strong>Bước 3 — Mở lại vòi:</strong> Tăng <code>weight</code> của <code>bookings-spring-1</code> lên lại <code>100</code> (hoặc mở thử <code>10</code> kiểu canary trước rồi mới lên <code>100</code>).</li>
</ol>
<p><strong>Kong đổi Target mà không cần reload tiến trình như thế nào?</strong></p>
<ul>
  <li><strong>Ở chế độ DB (PostgreSQL):</strong> Bạn cập nhật Target đã tồn tại qua Admin API bằng phương thức <code>PATCH</code> (<code>PATCH http://127.0.0.1:8001/upstreams/bookings-upstream/targets/bookings-spring-1:8080</code> với <code>weight=0</code>). Từ Kong 3.x, gọi lại <code>POST /upstreams/&lt;tên&gt;/targets</code> với một Target đã có không còn cập nhật nữa mà sẽ bị báo lỗi trùng <code>409 Conflict</code>. Dùng <code>PATCH</code>, Kong cập nhật bộ cân bằng tải ngay trong RAM của các worker — không khởi động lại tiến trình, không đứt kết nối nào.</li>
  <li><strong>Ở chế độ DB-less (<code>kong:3.9</code> dùng trong khoá này):</strong> Nhớ từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a> rằng Admin API chỉ đọc trừ tuyến <code>POST /config</code>. Bạn sửa <code>weight: 0</code> trong tệp <code>kong.yml</code> (quản lý trong Git — sẽ học kỹ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>) rồi nạp nóng qua <code>POST http://127.0.0.1:8001/config</code>. Kong tráo toàn bộ bảng định tuyến và Upstream nguyên tử ngay trong bộ nhớ mà không phải khởi động lại tiến trình worker Nginx hay làm rớt kết nối đang chạy.</li>
</ul>

<h3>Chạy thử từng bước: hai demo Node.js chạy thật và cấu hình Kong 3.9 DB-less tương ứng</h3>
<p>Giữ rõ ranh giới hai lớp: trước hết là <strong>hai script Node.js 22+ tự chạy độc lập, đã chạy thật trên máy soạn (macOS arm64, Node v22.23.3 — output chép nguyên văn bên dưới; thời gian mili-giây trên máy bạn sẽ khác, và phép đo đồng thời là số đo của một lần chạy)</strong>; tiếp theo là <strong>tệp <code>kong.yml</code> DB-less cho <code>kong:3.9</code> cùng lệnh <code>curl</code></strong> để bạn tự chạy trên Docker ở máy cá nhân (ghi rõ chưa chạy trên máy soạn).</p>

<p><strong>Demo 1 — Weighted Round-Robin, so sánh Round-Robin với Least-Connections khi có bản sao chậm, và Consistent Hashing + rút tải <code>weight = 0</code> không restart:</strong> Lưu và chạy <code>chay/api-gateway-1-2-upstream-lb/01-upstream-algorithms.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-2-upstream-lb/01-upstream-algorithms.mjs</span>
<span class="tok-comment">// Gateway mini minh hoạ 3 thuật toán cân bằng tải trên Upstream của Kong:</span>
<span class="tok-comment">// 1) Weighted round-robin (2:1:1)</span>
<span class="tok-comment">// 2) Round-robin so với least-connections khi một bản sao bị chậm</span>
<span class="tok-comment">// 3) Consistent hashing theo header X-Tenant-Id (fallback IP) + rút tải weight -&gt; 0 không restart</span>
<span class="tok-comment">// Chạy bằng Node 22+: node chay/api-gateway-1-2-upstream-lb/01-upstream-algorithms.mjs</span>

import http from 'node:http';
import crypto from 'node:crypto';

const PORT_GW = 21420;
const PORT_A = 21421;
const PORT_B = 21422;
const PORT_C = 21423;

function listen(server, port) {
  return new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });
}

function close(server) {
  return new Promise((resolve) =&gt; server.close(() =&gt; resolve()));
}

function createReplica(name, delayRef) {
  return http.createServer((req, res) =&gt; {
    const delayMs = delayRef.ms;
    setTimeout(() =&gt; {
      res.writeHead(200, {
        'content-type': 'application/json',
        'x-upstream-target': name,
      });
      res.end(JSON.stringify({ replica: name, path: req.url, delayMs }));
    }, delayMs);
  });
}

<span class="tok-comment">// Vòng băm nhất quán có nút ảo (mô phỏng khái niệm slots của Kong Upstream)</span>
function buildHashRing(targets, vnodesPerWeight = 20) {
  const ring = [];
  for (const t of targets) {
    if (t.weight &lt;= 0) continue;
    const count = t.weight * vnodesPerWeight;
    for (let i = 0; i &lt; count; i++) {
      const hash = crypto
        .createHash('sha256')
        .update(&#96;&#36;{t.name}#&#36;{i}&#96;)
        .digest()
        .readUInt32BE(0);
      ring.push({ hash, target: t });
    }
  }
  ring.sort((a, b) =&gt; a.hash - b.hash);
  return ring;
}

function pickConsistentHash(ring, key) {
  const keyHash = crypto.createHash('sha256').update(key).digest().readUInt32BE(0);
  for (const entry of ring) {
    if (entry.hash &gt;= keyHash) return entry.target;
  }
  return ring[0].target;
}

const delayA = { ms: 5 };
const delayB = { ms: 5 };
const delayC = { ms: 5 };

const serverA = createReplica('rooms-a', delayA);
const serverB = createReplica('rooms-b', delayB);
const serverC = createReplica('rooms-c', delayC);

const upstreams = {
  'rooms-wrr': {
    algorithm: 'round-robin',
    cursor: 0,
    targets: [
      { name: 'rooms-a', port: PORT_A, weight: 2, inFlight: 0 },
      { name: 'rooms-b', port: PORT_B, weight: 1, inFlight: 0 },
      { name: 'rooms-c', port: PORT_C, weight: 1, inFlight: 0 },
    ],
  },
  'rooms-rr-even': {
    algorithm: 'round-robin',
    cursor: 0,
    targets: [
      { name: 'rooms-a', port: PORT_A, weight: 1, inFlight: 0 },
      { name: 'rooms-b', port: PORT_B, weight: 1, inFlight: 0 },
      { name: 'rooms-c', port: PORT_C, weight: 1, inFlight: 0 },
    ],
  },
  'rooms-lc': {
    algorithm: 'least-connections',
    cursor: 0,
    targets: [
      { name: 'rooms-a', port: PORT_A, weight: 1, inFlight: 0 },
      { name: 'rooms-b', port: PORT_B, weight: 1, inFlight: 0 },
      { name: 'rooms-c', port: PORT_C, weight: 1, inFlight: 0 },
    ],
  },
  'rooms-hash': {
    algorithm: 'consistent-hashing',
    hashOnHeader: 'x-tenant-id',
    targets: [
      { name: 'rooms-a', port: PORT_A, weight: 1, inFlight: 0 },
      { name: 'rooms-b', port: PORT_B, weight: 1, inFlight: 0 },
      { name: 'rooms-c', port: PORT_C, weight: 1, inFlight: 0 },
    ],
  },
};

function selectTarget(upstream, req) {
  const active = upstream.targets.filter((t) =&gt; t.weight &gt; 0);
  if (active.length === 0) return null;

  if (upstream.algorithm === 'round-robin') {
    const expanded = [];
    for (const t of active) {
      for (let i = 0; i &lt; t.weight; i++) expanded.push(t);
    }
    const chosen = expanded[upstream.cursor % expanded.length];
    upstream.cursor++;
    return chosen;
  }

  if (upstream.algorithm === 'least-connections') {
    let best = active[0];
    for (let i = 1; i &lt; active.length; i++) {
      const candidate = active[i];
      if (candidate.inFlight / candidate.weight &lt; best.inFlight / best.weight) {
        best = candidate;
      }
    }
    return best;
  }

  if (upstream.algorithm === 'consistent-hashing') {
    const headerVal = req.headers[upstream.hashOnHeader];
    const hashKey = headerVal ? &#96;header:&#36;{headerVal}&#96; : &#96;ip:&#36;{req.socket.remoteAddress || '127.0.0.1'}&#96;;
    const ring = buildHashRing(active);
    return pickConsistentHash(ring, hashKey);
  }

  return active[0];
}

const gateway = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT_GW}&#96;);
  const seg = url.pathname.split('/')[1];
  const upstreamMap = {
    wrr: 'rooms-wrr',
    rr: 'rooms-rr-even',
    lc: 'rooms-lc',
    hash: 'rooms-hash',
  };
  const upstreamName = upstreamMap[seg];
  if (!upstreamName) {
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no Route matched with those values' }));
    return;
  }

  const upstream = upstreams[upstreamName];
  const target = selectTarget(upstream, req);
  if (!target) {
    res.writeHead(503, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no healthy targets available' }));
    return;
  }

  target.inFlight++;
  const proxyReq = http.request(
    {
      hostname: '127.0.0.1',
      port: target.port,
      path: url.pathname + url.search,
      method: req.method,
    },
    (proxyRes) =&gt; {
      const chunks = [];
      proxyRes.on('data', (c) =&gt; chunks.push(c));
      proxyRes.on('end', () =&gt; {
        target.inFlight--;
        res.writeHead(proxyRes.statusCode, {
          'content-type': 'application/json',
          'x-upstream-target': target.name,
          'x-lb-algorithm': upstream.algorithm,
        });
        res.end(Buffer.concat(chunks));
      });
    },
  );
  proxyReq.on('error', () =&gt; {
    target.inFlight--;
    res.writeHead(502, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'Bad Gateway' }));
  });
  proxyReq.end();
});

async function callGw(path, headers = {}) {
  const start = Date.now();
  const res = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}&#36;{path}&#96;, { headers });
  const body = await res.json();
  return {
    status: res.status,
    target: res.headers.get('x-upstream-target'),
    ms: Date.now() - start,
    body,
  };
}

function summarizeCounts(results) {
  const counts = { 'rooms-a': 0, 'rooms-b': 0, 'rooms-c': 0 };
  for (const r of results) counts[r.target] = (counts[r.target] || 0) + 1;
  return &#96;rooms-a=&#36;{counts['rooms-a']}  rooms-b=&#36;{counts['rooms-b']}  rooms-c=&#36;{counts['rooms-c']}&#96;;
}

async function runWithConcurrency(total, concurrency, fn) {
  const results = [];
  let idx = 0;
  async function worker() {
    while (idx &lt; total) {
      const cur = idx++;
      results[cur] = await fn(cur);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, () =&gt; worker()));
  return results;
}

const safetyTimer = setTimeout(() =&gt; process.exit(1), 15000);
safetyTimer.unref();

try {
  await Promise.all([
    listen(serverA, PORT_A),
    listen(serverB, PORT_B),
    listen(serverC, PORT_C),
    listen(gateway, PORT_GW),
  ]);

  console.log('=== Test 1: Weighted Round-Robin (rooms-a=2, rooms-b=1, rooms-c=1), 16 requests ===');
  const wrrResults = [];
  for (let i = 0; i &lt; 16; i++) wrrResults.push(await callGw('/wrr/rooms'));
  console.log(&#96;  Distribution: &#36;{summarizeCounts(wrrResults)}&#96;);

  console.log('&#92;n=== Test 2: rooms-c slows down (180ms vs 10ms), 18 concurrent requests (concurrency=4) ===');
  delayA.ms = 10;
  delayB.ms = 10;
  delayC.ms = 180;

  const t0 = Date.now();
  const rrSlow = await runWithConcurrency(18, 4, () =&gt; callGw('/rr/rooms'));
  const rrElapsed = Date.now() - t0;

  const t1 = Date.now();
  const lcSlow = await runWithConcurrency(18, 4, () =&gt; callGw('/lc/rooms'));
  const lcElapsed = Date.now() - t1;

  console.log(&#96;  round-robin       : &#36;{summarizeCounts(rrSlow)} | total=&#36;{rrElapsed}ms&#96;);
  console.log(&#96;  least-connections : &#36;{summarizeCounts(lcSlow)} | total=&#36;{lcElapsed}ms&#96;);

  console.log('&#92;n=== Test 3: Consistent Hashing by X-Tenant-Id (fallback=ip) + drain rooms-c (weight=0) ===');
  delayA.ms = 5;
  delayB.ms = 5;
  delayC.ms = 5;
  const tenants = ['fptu-hn', 'fptu-hcm', 'fptu-dn', 'fptu-ct', 'fptu-qn', null];

  const beforeMap = {};
  console.log('  [Before draining rooms-c — 3 active targets]');
  for (const tenant of tenants) {
    const hdr = tenant ? { 'x-tenant-id': tenant } : {};
    const r1 = await callGw('/hash/rooms', hdr);
    const r2 = await callGw('/hash/rooms', hdr);
    const label = tenant ?? '(no-header -&gt; fallback ip)';
    beforeMap[label] = r1.target;
    console.log(&#96;    tenant=&#36;{label.padEnd(26)} -&gt; call1=&#36;{r1.target}  call2=&#36;{r2.target}  sticky=&#36;{r1.target === r2.target}&#96;);
  }

  <span class="tok-comment">// Rút tải không rớt request: đổi weight của rooms-c về 0 mà không restart gateway</span>
  upstreams['rooms-hash'].targets.find((t) =&gt; t.name === 'rooms-c').weight = 0;
  console.log('  [After setting rooms-c weight=0 — zero-downtime drain]');
  let stayed = 0;
  let moved = 0;
  for (const tenant of tenants) {
    const hdr = tenant ? { 'x-tenant-id': tenant } : {};
    const rAfter = await callGw('/hash/rooms', hdr);
    const label = tenant ?? '(no-header -&gt; fallback ip)';
    const same = beforeMap[label] === rAfter.target;
    if (same) stayed++;
    else moved++;
    console.log(&#96;    tenant=&#36;{label.padEnd(26)} -&gt; before=&#36;{beforeMap[label]}  after=&#36;{rAfter.target}  &#36;{same ? 'UNCHANGED' : 'REASSIGNED'}&#96;);
  }
  console.log(&#96;  Summary after draining rooms-c: &#36;{stayed} keys stayed on same replica, &#36;{moved} keys reassigned.&#96;);
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([close(gateway), close(serverA), close(serverB), close(serverC)]);
}</code></pre>

<p>Kết quả chạy thật (một lần chạy, đo trên máy soạn macOS arm64, Node v22.23.3 — thời gian trên máy bạn sẽ khác):</p>
<div class="out">=== Test 1: Weighted Round-Robin (rooms-a=2, rooms-b=1, rooms-c=1), 16 requests ===
  Distribution: rooms-a=8  rooms-b=4  rooms-c=4

=== Test 2: rooms-c slows down (180ms vs 10ms), 18 concurrent requests (concurrency=4) ===
  round-robin       : rooms-a=6  rooms-b=6  rooms-c=6 | total=421ms
  least-connections : rooms-a=11  rooms-b=6  rooms-c=1 | total=190ms

=== Test 3: Consistent Hashing by X-Tenant-Id (fallback=ip) + drain rooms-c (weight=0) ===
  [Before draining rooms-c — 3 active targets]
    tenant=fptu-hn                    -&gt; call1=rooms-a  call2=rooms-a  sticky=true
    tenant=fptu-hcm                   -&gt; call1=rooms-c  call2=rooms-c  sticky=true
    tenant=fptu-dn                    -&gt; call1=rooms-c  call2=rooms-c  sticky=true
    tenant=fptu-ct                    -&gt; call1=rooms-a  call2=rooms-a  sticky=true
    tenant=fptu-qn                    -&gt; call1=rooms-a  call2=rooms-a  sticky=true
    tenant=(no-header -&gt; fallback ip) -&gt; call1=rooms-a  call2=rooms-a  sticky=true
  [After setting rooms-c weight=0 — zero-downtime drain]
    tenant=fptu-hn                    -&gt; before=rooms-a  after=rooms-a  UNCHANGED
    tenant=fptu-hcm                   -&gt; before=rooms-c  after=rooms-b  REASSIGNED
    tenant=fptu-dn                    -&gt; before=rooms-c  after=rooms-a  REASSIGNED
    tenant=fptu-ct                    -&gt; before=rooms-a  after=rooms-a  UNCHANGED
    tenant=fptu-qn                    -&gt; before=rooms-a  after=rooms-a  UNCHANGED
    tenant=(no-header -&gt; fallback ip) -&gt; before=rooms-a  after=rooms-a  UNCHANGED
  Summary after draining rooms-c: 4 keys stayed on same replica, 2 keys reassigned.</div>

<p>Đọc kỹ ba kết quả đo: ở Test 2, <code>least-connections</code> rút tổng thời gian xuống hơn một nửa (<strong>190 ms so với 421 ms</strong>) vì chỉ đẩy đúng 1 request vào <code>rooms-c</code> đang chậm thay vì nhét 6 request như <code>round-robin</code>. Ở Test 3, khi rút <code>rooms-c</code> về <code>weight: 0</code>, <strong>cả 4 khoá đang nằm trên <code>rooms-a</code> (3 tenant <code>fptu-hn</code>, <code>fptu-ct</code>, <code>fptu-qn</code> + 1 request không header rơi về fallback IP) giữ nguyên máy cũ</strong> — chỉ duy nhất 2 tenant từng ở <code>rooms-c</code> mới phải chuyển sang máy khác (<code>fptu-hcm → rooms-b</code>, <code>fptu-dn → rooms-a</code>).</p>

<p><strong>Cấu hình Kong OSS <code>kong:3.9</code> DB-less (<code>kong.yml</code>) và lệnh <code>curl</code> tương ứng</strong> <em>(đoạn này chưa chạy trên máy soạn — cần Docker và <code>kong:3.9</code> trên máy bạn; hành vi cân bằng tải và kiểm tra sức khoẻ tương đương đã chạy thật ở Demo 1 và Demo 2)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Cấu hình khai báo DB-less cho Kong 3.9 với Upstream, Target, LB và Health Check</span>
<span class="tok-comment"># (Chưa chạy trên máy soạn — nạp vào cụm Docker kong:3.9 từ Bài 0.2 trên máy bạn)</span>
_format_version: "3.0"

services:
  - name: rooms-service
    protocol: http
    host: rooms-upstream        <span class="tok-comment"># PHẢI khớp chính xác từng ký tự với upstreams[].name</span>
    port: 80
    path: /rooms
    retries: 2
    connect_timeout: 3000
    read_timeout: 15000
    routes:
      - name: rooms-route
        paths: ["/api/rooms"]
        strip_path: true

  - name: bookings-service
    protocol: http
    host: bookings-upstream     <span class="tok-comment"># PHẢI khớp chính xác từng ký tự với upstreams[].name</span>
    port: 80
    path: /bookings
    retries: 2
    routes:
      - name: bookings-route
        paths: ["/api/bookings"]
        strip_path: true

upstreams:
  - name: rooms-upstream
    algorithm: least-connections  <span class="tok-comment"># Dùng binary heap; slots chỉ có tác dụng với round-robin / consistent-hashing</span>
    healthchecks:
      threshold: 0
      active:
        type: http
        http_path: /healthz
        timeout: 2
        concurrency: 10
        healthy:
          interval: 5
          successes: 2
          http_statuses: [200, 302]
        unhealthy:
          interval: 5
          http_failures: 3
          tcp_failures: 3
          timeouts: 3
          http_statuses: [500, 502, 503, 504]
      passive:
        type: http
        unhealthy:
          http_failures: 3
          tcp_failures: 3
          timeouts: 3
          http_statuses: [500, 502, 503, 504]
    targets:
      - target: rooms-node-1:3001
        weight: 100
      - target: rooms-node-2:3001
        weight: 100
      - target: rooms-node-3:3001
        weight: 0               <span class="tok-comment"># Đang rút tải — không nhận request mới cho tới khi sẵn sàng</span>

  - name: bookings-upstream
    algorithm: consistent-hashing
    hash_on: header
    hash_on_header: X-Tenant-Id
    hash_fallback: ip
    slots: 10000
    healthchecks:
      threshold: 50             <span class="tok-comment"># Trả 503 toàn Upstream nếu trọng số khoẻ tụt dưới 50%</span>
      active:
        type: http
        http_path: /healthz
        timeout: 2
        healthy:
          interval: 5
          successes: 2
          http_statuses: [200]
        unhealthy:
          interval: 5
          http_failures: 2
          tcp_failures: 2
          timeouts: 2
          http_statuses: [500, 502, 503, 504]
      passive:
        type: http
        unhealthy:
          http_failures: 2
          tcp_failures: 2
          timeouts: 2
          http_statuses: [500, 502, 503, 504]
    targets:
      - target: bookings-spring-1:8080
        weight: 100
      - target: bookings-spring-2:8080
        weight: 100</code></pre>

<p>Nạp nóng cấu hình và soi trạng thái sức khoẻ Target trên cụm <code>kong:3.9</code> bằng Docker ở máy bạn <em>(chưa chạy trên máy soạn — cần container Kong đang mở cổng 8000/8001)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Nạp nóng kong.yml ở chế độ DB-less (tráo nguyên tử trong RAM, không restart worker)</span>
curl -i -X POST http://127.0.0.1:8001/config -F config=@kong.yml

<span class="tok-comment"># 2) Xem trạng thái sức khoẻ trực tiếp của từng Target trong bookings-upstream</span>
curl -s http://127.0.0.1:8001/upstreams/bookings-upstream/health | head -c 600

<span class="tok-comment"># 3) Thử băm nhất quán theo header X-Tenant-Id</span>
curl -i -H "X-Tenant-Id: fptu-hn" http://127.0.0.1:8000/api/bookings

<span class="tok-comment"># 4) Nếu chạy chế độ DB (PostgreSQL), rút tải Target đã tồn tại bằng PATCH (Kong 3.x trả 409 nếu POST trùng):</span>
<span class="tok-comment"># curl -X PATCH http://127.0.0.1:8001/upstreams/rooms-upstream/targets/rooms-node-2:3001 --data "weight=0"</span></code></pre>

<p><strong>Bạn sẽ thấy gì trên cụm Kong ở máy mình:</strong> Lệnh 1 trả <code>HTTP/1.1 201 Created</code> kèm JSON cấu hình vừa nạp. Lệnh 2 trả <code>HTTP/1.1 200 OK</code> với JSON chứa <code>node_id</code> của node Kong đang được hỏi và danh sách từng Target kèm trạng thái <code>health</code> (<code>HEALTHY</code>, <code>UNHEALTHY</code>, <code>DNS_ERROR</code> hoặc <code>HEALTHCHECKS_OFF</code>), trọng số <code>weight</code> và các địa chỉ IP đã phân giải. Lệnh 3 trả <code>HTTP/1.1 200 OK</code> (cùng các header đo độ trễ của Kong như <code>X-Kong-Upstream-Latency</code> và <code>X-Kong-Proxy-Latency</code>) và lặp lại bao nhiêu lần với <code>X-Tenant-Id: fptu-hn</code> cũng đều vào đúng một bản sao <code>bookings-spring</code>. Khi bạn tắt cả hai container Spring Boot, Kong đánh dấu chúng <code>UNHEALTHY</code> và Lệnh 3 trả ngay <code>HTTP/1.1 503 Service Unavailable</code>.</p>

<h3>Góc kẻ xấu &amp; bẫy bảo mật: đầu độc health check và ghim tải vào một máy</h3>
<p>Health check và khoá băm nằm ngay mặt tiền chịu đòn từ Internet. Có hai kiểu tấn công rất hay đánh trúng các hệ thống mới dựng:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tấn công 1</span><span class="lz-t">Đầu độc Health Check (Tự DoS chính mình)</span><span class="lz-d">Đội dev lỡ thêm mã <code>400</code> hoặc <code>404</code> vào <code>passive.unhealthy.http_statuses</code> (hoặc để lỗi nhập liệu văng <code>500</code>). Kẻ xấu gửi vài request sai cú pháp; Kong tự tay đuổi sạch mọi bản sao khoẻ và trả <code>503</code> cho toàn bộ khách thật.</span></div>
  <div class="lz-step"><span class="lz-k">Phòng thủ 1</span><span class="lz-t">Chỉ tính lỗi hạ tầng thật sự</span><span class="lz-d">Giữ <code>unhealthy.http_statuses</code> chặt ở các mã <code>5xx</code> (<code>500/502/503/504</code>) và bắt lỗi đầu vào tử tế ở backend để payload sai luôn trả <code>400/422</code>, không bao giờ văng <code>500</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Tấn công 2</span><span class="lz-t">Ghim khoá băm (Hot-Spotting)</span><span class="lz-d">Upstream dùng <code>consistent-hashing</code> theo header khách tự gõ như <code>X-Tenant-Id</code>. Kẻ xấu dội hàng loạt request nặng mang cùng một giá trị header, dồn 100% đòn tấn công vào ĐÚNG MỘT bản sao cho tới khi máy đó gục.</span></div>
  <div class="lz-step"><span class="lz-k">Phòng thủ 2</span><span class="lz-t">Băm theo danh tính đã xác thực + rate limit</span><span class="lz-d">Lấy khoá băm từ <code>consumer</code> đã kiểm vé ở Chương 2 thay vì tin header trần từ client, và chặn ngưỡng lượt gọi theo consumer (Chương 3) trước khi request xuống tới Upstream.</span></div>
</div>

<p><strong>Demo 2 — Passive loại bản sao lỗi, chứng minh Passive không tự hồi phục, Active <code>/healthz</code> kéo máy trở lại, và mô phỏng tấn công đầu độc Health Check (chỉ gọi <code>127.0.0.1</code>):</strong> Lưu và chạy <code>chay/api-gateway-1-2-upstream-lb/02-health-checks-and-attacks.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-2-upstream-lb/02-health-checks-and-attacks.mjs</span>
<span class="tok-comment">// Gateway mini minh hoạ:</span>
<span class="tok-comment">// 1) Passive health check (cầu dao) loại ngay bản sao lỗi trên lưu lượng thật</span>
<span class="tok-comment">// 2) Vì sao Passive KHÔNG tự hồi phục được, và cách Active /healthz kéo máy trở lại</span>
<span class="tok-comment">// 3) Bẫy bảo mật: Đầu độc Health Check khi lỡ đưa mã 400 vào danh sách unhealthy</span>
<span class="tok-comment">// Chạy bằng Node 22+: node chay/api-gateway-1-2-upstream-lb/02-health-checks-and-attacks.mjs</span>

import http from 'node:http';

const PORT_GW = 21424;
const PORT_B1 = 21425;
const PORT_B2 = 21426;
const PORT_B3 = 21427;

function listen(server, port) {
  return new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });
}

function close(server) {
  return new Promise((resolve) =&gt; server.close(() =&gt; resolve()));
}

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function createBookingReplica(name, state) {
  return http.createServer((req, res) =&gt; {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname === '/healthz') {
      if (state.healthy) {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ replica: name, status: 'UP' }));
      } else {
        res.writeHead(503, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ replica: name, status: 'DOWN', reason: 'db-unreachable' }));
      }
      return;
    }

    if (!state.healthy) {
      res.writeHead(503, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ replica: name, error: 'database connection lost' }));
      return;
    }

    if (url.searchParams.get('bad') === '1') {
      res.writeHead(400, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ replica: name, error: 'invalid roomId query param' }));
      return;
    }

    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ replica: name, bookings: ['A101-09:00', 'B204-14:00'] }));
  });
}

const state1 = { healthy: true };
const state2 = { healthy: true };
const state3 = { healthy: true };

const b1 = createBookingReplica('bookings-1', state1);
const b2 = createBookingReplica('bookings-2', state2);
const b3 = createBookingReplica('bookings-3', state3);

function makeUpstream(unhealthyStatuses, failThreshold = 2) {
  return {
    cursor: 0,
    unhealthyStatuses: new Set(unhealthyStatuses),
    failThreshold,
    successThreshold: 2,
    targets: [
      { name: 'bookings-1', port: PORT_B1, healthy: true, consecFail: 0, consecOk: 0 },
      { name: 'bookings-2', port: PORT_B2, healthy: true, consecFail: 0, consecOk: 0 },
      { name: 'bookings-3', port: PORT_B3, healthy: true, consecFail: 0, consecOk: 0 },
    ],
  };
}

const upstreams = {
  safe: makeUpstream([500, 502, 503, 504], 2),
  misconfigured: makeUpstream([400, 500, 502, 503, 504], 2),
};

function recordPassive(upstream, target, statusCode) {
  if (upstream.unhealthyStatuses.has(statusCode)) {
    target.consecFail++;
    target.consecOk = 0;
    if (target.healthy &amp;&amp; target.consecFail &gt;= upstream.failThreshold) {
      target.healthy = false;
      console.log(&#96;  [PASSIVE] &#36;{target.name} hit &#36;{target.consecFail}x HTTP &#36;{statusCode} -&gt; marked UNHEALTHY&#96;);
    }
  } else if (statusCode &gt;= 200 &amp;&amp; statusCode &lt; 400) {
    target.consecFail = 0;
  }
}

async function runActiveProbeOnce(upstream) {
  for (const target of upstream.targets) {
    try {
      const res = await fetch(&#96;http://127.0.0.1:&#36;{target.port}/healthz&#96;);
      if (res.status === 200) {
        target.consecOk++;
        target.consecFail = 0;
        if (!target.healthy &amp;&amp; target.consecOk &gt;= upstream.successThreshold) {
          target.healthy = true;
          console.log(&#96;  [ACTIVE]  &#36;{target.name} passed &#36;{target.consecOk}x /healthz 200 -&gt; RECOVERED to HEALTHY&#96;);
        }
      } else {
        target.consecOk = 0;
      }
    } catch {
      target.consecOk = 0;
    }
  }
}

const gateway = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT_GW}&#96;);
  const mode = url.pathname.startsWith('/misconfig') ? 'misconfigured' : 'safe';
  const upstream = upstreams[mode];

  const healthyTargets = upstream.targets.filter((t) =&gt; t.healthy);
  if (healthyTargets.length === 0) {
    res.writeHead(503, { 'content-type': 'application/json', 'x-upstream-target': 'NONE' });
    res.end(JSON.stringify({ error: '503 Service Unavailable — all upstream targets are unhealthy' }));
    return;
  }

  const target = healthyTargets[upstream.cursor % healthyTargets.length];
  upstream.cursor++;

  const forwardPath = url.pathname.replace(/^&#92;/(safe|misconfig)/, '') + url.search;
  const proxyReq = http.request(
    { hostname: '127.0.0.1', port: target.port, path: forwardPath || '/bookings', method: req.method },
    (proxyRes) =&gt; {
      const chunks = [];
      proxyRes.on('data', (c) =&gt; chunks.push(c));
      proxyRes.on('end', () =&gt; {
        recordPassive(upstream, target, proxyRes.statusCode);
        res.writeHead(proxyRes.statusCode, {
          'content-type': 'application/json',
          'x-upstream-target': target.name,
        });
        res.end(Buffer.concat(chunks));
      });
    },
  );
  proxyReq.on('error', () =&gt; {
    recordPassive(upstream, target, 502);
    res.writeHead(502, { 'content-type': 'application/json', 'x-upstream-target': target.name });
    res.end(JSON.stringify({ error: 'Bad Gateway' }));
  });
  proxyReq.end();
});

async function call(path) {
  const res = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}&#36;{path}&#96;);
  const body = await res.json();
  return { status: res.status, target: res.headers.get('x-upstream-target'), body };
}

const safetyTimer = setTimeout(() =&gt; process.exit(1), 15000);
safetyTimer.unref();

try {
  await Promise.all([
    listen(b1, PORT_B1),
    listen(b2, PORT_B2),
    listen(b3, PORT_B3),
    listen(gateway, PORT_GW),
  ]);

  console.log('=== Phase 1: bookings-2 fails (HTTP 503) — Passive health check evicts it ===');
  state2.healthy = false;
  for (let i = 1; i &lt;= 8; i++) {
    const r = await call('/safe/bookings');
    console.log(&#96;  req#&#36;{i} -&gt; HTTP &#36;{r.status} | target=&#36;{r.target}&#96;);
  }

  console.log('&#92;n=== Phase 2: bookings-2 recovers, but PASSIVE alone cannot detect it ===');
  state2.healthy = true;
  const passiveOnlyTargets = [];
  for (let i = 1; i &lt;= 4; i++) {
    const r = await call('/safe/bookings');
    passiveOnlyTargets.push(r.target);
  }
  console.log(&#96;  4 requests without active probe went to: &#36;{passiveOnlyTargets.join(', ')} (bookings-2 still stuck UNHEALTHY)&#96;);

  console.log('&#92;n=== Phase 3: Active probe (/healthz) runs 2 rounds and restores bookings-2 ===');
  await runActiveProbeOnce(upstreams.safe);
  await sleep(60);
  await runActiveProbeOnce(upstreams.safe);
  const afterActiveTargets = [];
  for (let i = 1; i &lt;= 6; i++) {
    const r = await call('/safe/bookings');
    afterActiveTargets.push(r.target);
  }
  console.log(&#96;  6 requests after active recovery went to: &#36;{afterActiveTargets.join(', ')}&#96;);

  console.log('&#92;n=== Phase 4: Security trap — Health-Check Poisoning with client 400 errors ===');
  console.log('  Attacker sends 6 malformed requests (?bad=1 -&gt; backend HTTP 400) to both gateways:');
  for (let i = 0; i &lt; 6; i++) {
    await call('/misconfig/bookings?bad=1');
    await call('/safe/bookings?bad=1');
  }
  const victimMisconfig = await call('/misconfig/bookings');
  const victimSafe = await call('/safe/bookings');
  console.log(&#96;  Legitimate user -&gt; MISCONFIGURED (400 in unhealthy_statuses): HTTP &#36;{victimMisconfig.status} | target=&#36;{victimMisconfig.target} | &#36;{victimMisconfig.body.error}&#96;);
  console.log(&#96;  Legitimate user -&gt; SAFE (only 5xx in unhealthy_statuses)    : HTTP &#36;{victimSafe.status} | target=&#36;{victimSafe.target} | bookings=&#36;{victimSafe.body.bookings.length}&#96;);
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([close(gateway), close(b1), close(b2), close(b3)]);
}</code></pre>

<p>Kết quả chạy thật chép nguyên văn trên máy soạn (macOS arm64, Node v22.23.3):</p>
<div class="out">=== Phase 1: bookings-2 fails (HTTP 503) — Passive health check evicts it ===
  req#1 -&gt; HTTP 200 | target=bookings-1
  req#2 -&gt; HTTP 503 | target=bookings-2
  req#3 -&gt; HTTP 200 | target=bookings-3
  req#4 -&gt; HTTP 200 | target=bookings-1
  [PASSIVE] bookings-2 hit 2x HTTP 503 -&gt; marked UNHEALTHY
  req#5 -&gt; HTTP 503 | target=bookings-2
  req#6 -&gt; HTTP 200 | target=bookings-3
  req#7 -&gt; HTTP 200 | target=bookings-1
  req#8 -&gt; HTTP 200 | target=bookings-3

=== Phase 2: bookings-2 recovers, but PASSIVE alone cannot detect it ===
  4 requests without active probe went to: bookings-1, bookings-3, bookings-1, bookings-3 (bookings-2 still stuck UNHEALTHY)

=== Phase 3: Active probe (/healthz) runs 2 rounds and restores bookings-2 ===
  [ACTIVE]  bookings-2 passed 2x /healthz 200 -&gt; RECOVERED to HEALTHY
  6 requests after active recovery went to: bookings-1, bookings-2, bookings-3, bookings-1, bookings-2, bookings-3

=== Phase 4: Security trap — Health-Check Poisoning with client 400 errors ===
  Attacker sends 6 malformed requests (?bad=1 -&gt; backend HTTP 400) to both gateways:
  [PASSIVE] bookings-1 hit 2x HTTP 400 -&gt; marked UNHEALTHY
  [PASSIVE] bookings-2 hit 2x HTTP 400 -&gt; marked UNHEALTHY
  [PASSIVE] bookings-3 hit 2x HTTP 400 -&gt; marked UNHEALTHY
  Legitimate user -&gt; MISCONFIGURED (400 in unhealthy_statuses): HTTP 503 | target=NONE | 503 Service Unavailable — all upstream targets are unhealthy
  Legitimate user -&gt; SAFE (only 5xx in unhealthy_statuses)    : HTTP 200 | target=bookings-1 | bookings=2</div>

<p><strong>Vì sao client ở Demo 2 vẫn nhận <code>503</code> tại <code>req#2</code> và <code>req#5</code> (và tham số <code>service.retries</code> có vai trò gì)?</strong> Passive health check không cứu được chính những request dùng để đếm lỗi — nó chỉ bảo vệ các request <em>đến sau</em> (<code>req#6</code>–<code>req#8</code>) sau khi Target đã bị đẩy sang <code>UNHEALTHY</code>. Còn với <code>service.retries</code> (như <code>retries: 2</code> trong <code>kong.yml</code>), mặc định Kong chỉ thử lại sang Target khác khi gặp lỗi kết nối hoặc timeout — <em>không</em> tự thử lại khi backend đã trả HTTP <code>503</code> (vả lại, tự ý thử lại các lệnh ghi không lũy đẳng như <code>POST /bookings</code> khi gặp <code>5xx</code> rất dễ gây đặt trùng). Vì thế, passive health check giới hạn thiệt hại ở vài request chạm ngưỡng đầu tiên chứ không biến các request đó thành <code>200</code>.</p>

<p><strong>Cách viết endpoint <code>/healthz</code> chuẩn chỉnh trong backend Node.js / Spring Boot</strong> <em>(đoạn này không chạy trực tiếp trong bài — cần ứng dụng Express + Prisma thật; hành vi kiểm <code>/healthz</code> tương đương đã chạy ở Demo 2 phía trên)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Ví dụ endpoint readiness trong Express (KHÔNG mở tuyến công khai cho /healthz qua Kong!)</span>
<span class="tok-comment">// Chỉ kiểm phụ thuộc cốt lõi cục bộ (PostgreSQL) với timeout ngắn; tuyệt đối không gọi API bên thứ ba.</span>
app.get('/healthz', async (_req, res) =&gt; {
  if (isShuttingDown) {
    return res.status(503).json({ status: 'DRAINING' });
  }
  try {
    await Promise.race([
      prisma.&#36;queryRaw&#96;SELECT 1&#96;,
      new Promise((_, reject) =&gt; setTimeout(() =&gt; reject(new Error('db-timeout')), 800)),
    ]);
    return res.status(200).json({ status: 'UP' });
  } catch {
    return res.status(503).json({ status: 'DOWN' });
  }
});</code></pre>

<p>Chú ý hai chi tiết sống còn trong đoạn mã trên: (1) bật cờ <code>isShuttingDown = true</code> ngay khi nhận tín hiệu <code>SIGTERM</code> giúp đầu dò chủ động của Kong thấy <code>503</code> và rút máy ra trước lúc container tắt hẳn; (2) <strong>không bao giờ mở tuyến công khai cho <code>/healthz</code> trên Kong</strong> (hoặc tách riêng bản rút gọn không lộ lỗi DB) để người ngoài không thể lợi dụng nó dò hạ tầng hay đánh sập CSDL bằng cách spam <code>/healthz</code>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cấu hình Upstream, trọng số Target và ngưỡng health check nằm trọn trong Git và có người review:</strong> mọi thay đổi đều đi qua Pull Request (tệp <code>kong.yml</code> hoặc <code>decK</code> ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>) để không ai vô tình tắt active probe hay nhét mã <code>400</code> vào <code>unhealthy.http_statuses</code>.</li>
  <li><strong>Diễn tập hỏng hóc trên staging trước khi lên production:</strong> chủ động tắt thử 1 trong 3 container trên staging, kiểm <code>/upstreams/&lt;tên&gt;/health</code> xem Kong có đuổi đúng container đó ra, giữ người dùng <code>200</code> và tự đưa nó về lại sau khi bật lên không.</li>
  <li><strong>Admin API không bao giờ mở ra Internet:</strong> khoá chặt cổng <code>8001</code> ở <code>127.0.0.1</code> hoặc mạng quản trị nội bộ — lộ <code>/upstreams/*/targets</code> đồng nghĩa kẻ xấu có thể hạ mọi backend thật về <code>weight: 0</code> rồi trỏ lưu lượng sang máy của họ.</li>
  <li><strong>Mỗi client một khoá có hạn và thu hồi được:</strong> khi dùng <code>consistent-hashing</code>, gắn khoá băm theo <code>consumer</code> đã xác thực (Chương 2) thay vì tin header khách tự gửi để tránh bị ghim tải đánh sập từng bản sao.</li>
  <li><strong>Theo dõi p95, tỉ lệ 5xx và số Target khoẻ theo từng Upstream:</strong> đặt cảnh báo ngay khi <em>chỉ cần một</em> bản sao rớt <code>UNHEALTHY</code> (bạn sẽ nối Prometheus ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>) — đừng đợi rớt sạch cả 3 máy mới biết.</li>
  <li><strong>Canary luôn có tiêu chí quay lui viết sẵn:</strong> trước khi nhích Target bản mới từ <code>weight: 0</code> lên <code>weight: 10</code>, đội thống nhất sẵn ngưỡng 5xx/p95 để hạ tức thì về <code>weight: 0</code> nếu có bất thường.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Trong Kong, tại sao cần thêm thực thể Upstream trong khi Service vốn đã có sẵn <code>host</code> và <code>port</code>?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Service trỏ thẳng một <code>host:port</code> chỉ nói chuyện được với một máy đơn lẻ (hoặc phó mặc cho DNS mà không biết máy nào đang chết hay quá tải). Upstream tạo ra một tên ảo trùng với <code>service.host</code> để quản lý cả một bể Target có trọng số, áp dụng thuật toán cân bằng tải (<code>round-robin</code>, <code>least-connections</code>, <code>consistent-hashing</code>) và kiểm tra sức khoẻ active/passive — nhờ vậy có thể nhân bản hay thay máy phía sau mà không phải sửa Route hay Service.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Chuyện gì xảy ra nếu em gõ sai một ký tự ở <code>service.host</code> khiến nó không khớp với <code>upstream.name</code>?"
    <br /><em>Lỗi trả lời hay gặp:</em> Đánh đồng Upstream với Service, hoặc quên cơ chế nối bằng khớp chuỗi chính xác của <code>service.host</code>.</li>
  <li><strong>[Fresher → 1–2 năm] "Đã bật passive health check trên Kong rồi, tại sao vẫn bắt buộc phải bật thêm active health check?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Passive health check quan sát trực tiếp lưu lượng thật nên loại máy lỗi gần như tức thì mà không tốn thêm request thăm dò — hoạt động như cầu dao. Nhưng một khi máy đã bị đánh dấu <code>UNHEALTHY</code>, Kong không gửi lưu lượng thật vào đó nữa, nên bộ kiểm bị động <em>không bao giờ</em> thấy lại phản hồi <code>200 OK</code> để đưa nó trở về vòng. Active health check tự gửi <code>GET /healthz</code> định kỳ kể cả với máy đang bị loại, nhờ đó tự hồi phục khi máy khoẻ lại (đồng thời phát hiện máy chết lúc vắng khách).
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Trong Kong, nếu em đặt <code>active.healthy.interval &gt; 0</code> nhưng quên đặt <code>active.healthy.successes</code> hoặc để <code>passive.unhealthy.http_failures = 0</code> thì chuyện gì xảy ra?"
    <br /><em>Lỗi trả lời hay gặp:</em> Tưởng passive health check có bộ đếm giờ tự động mở lại sau vài phút, hoặc tưởng chỉ cần đặt <code>interval &gt; 0</code> là đủ kích hoạt mọi bộ đếm sức khoẻ.</li>
  <li><strong>[1–2 năm] "Một service có 3 container giống nhau, phục vụ lẫn lộn API đọc nhanh 10 ms và API xuất báo cáo nặng 2 giây. Em chọn <code>round-robin</code>, <code>least-connections</code> hay <code>consistent-hashing</code> — vì sao?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Chọn <code>least-connections</code>. <code>round-robin</code> chỉ chia đều <em>số lượng request</em> chứ không chia đều khối lượng việc đang xử lý, nên container đang gồng báo cáo 2 giây vẫn bị nhét thêm request và tạo hàng chờ. <code>least-connections</code> chọn máy có tỷ lệ kết nối đang bay trên trọng số thấp nhất, lái ngay request nhanh sang hai máy đang rảnh, và khi mọi request nhanh đều nhau thì nó hoạt động êm tương đương round-robin.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Khi vừa thêm một container thứ tư mới khởi động vào cụm đang đông tải, <code>least-connections</code> có thể gây ra hiện tượng gì?"
    <br /><em>Lỗi trả lời hay gặp:</em> Chọn <code>consistent-hashing</code> vì nghe "xịn" hơn dù bài toán không cần dính phiên và còn tự rước rủi ro khoá nóng.</li>
  <li><strong>[3+ năm / System Design] "Hệ thống có 4 node Kong đứng trước 6 bản sao backend. Khi cổng thanh toán bên thứ ba chập chờn nhẹ, toàn bộ API bỗng đồng loạt trả <code>503 Service Unavailable</code> dù PostgreSQL và app vẫn sống khoẻ. Em điều tra hướng nào trước?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Kiểm tra hai chỗ ngay lập tức: thứ nhất, rất có thể endpoint <code>/healthz</code> của backend đang gọi đồng bộ sang cổng thanh toán bên thứ ba — và vì trạng thái sức khoẻ trong Kong là cục bộ trên từng node, cả 4 node Kong cùng tự dò <code>/healthz</code> độc lập (gấp 4 lần tải dò), cả 6 bản sao đồng loạt trả <code>503</code>, nên từng node Kong tự đánh rớt dưới <code>healthchecks.threshold</code> và ngắt cả Upstream về <code>503</code>. Thứ hai, rà xem <code>passive.unhealthy.http_statuses</code> có lỡ bắt nhầm mã <code>4xx</code> hoặc lỗi nghiệp vụ khiến một tính năng phụ đầu độc cả bể máy không. Cách chữa là thu gọn <code>/healthz</code> chỉ kiểm phụ thuộc cục bộ cốt lõi với timeout ngắn và cách ly lỗi đối tác bằng cầu dao riêng cho tính năng thanh toán.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Đặt <code>healthchecks.threshold</code> bằng <code>50</code> khác gì để mặc định bằng <code>0</code> khi 4 trên 6 máy bị hỏng, và vì sao gọi <code>GET /upstreams/&lt;tên&gt;/health</code> trên 4 node Kong có thể trả trạng thái khác nhau?"
    <br /><em>Lỗi trả lời hay gặp:</em> Đổ lỗi cho Kong bị treo thay vì kiểm nội dung <code>/healthz</code>, danh sách mã lỗi passive và cơ chế mỗi node Kong tự dò độc lập.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/api-gateway-1-2-upstream-lb/01-upstream-algorithms.mjs</code> và đối chiếu đủ 3 phần: tỷ lệ <code>2:1:1</code> của weighted round-robin, <code>least-connections</code> nhanh hơn rõ rệt so với <code>round-robin</code> khi <code>rooms-c</code> chậm 180 ms, và consistent hashing giữ nguyên <code>4</code> khoá (3 tenant + 1 request không header) sau khi rút <code>rooms-c</code> về <code>weight = 0</code>.</li>
    <li>Mở <code>chay/api-gateway-1-2-upstream-lb/01-upstream-algorithms.mjs</code>, đổi <code>delayC.ms</code> ở Test 2 từ <code>180</code> về <code>10</code> (ba bản sao nhanh bằng nhau) rồi chạy lại. Quan sát thấy tổng thời gian của <code>round-robin</code> và <code>least-connections</code> xấp xỉ nhau — chứng minh <code>least-connections</code> tạo khác biệt rõ nhất khi độ trễ lệch nhau. Đổi lại về <code>180</code> sau khi thử.</li>
    <li>Chạy <code>node chay/api-gateway-1-2-upstream-lb/02-health-checks-and-attacks.mjs</code> và đọc kỹ 4 giai đoạn. Chú ý Phase 2 chứng minh <code>bookings-2</code> kẹt <code>UNHEALTHY</code> khi chưa gọi <code>runActiveProbeOnce</code>, còn Phase 4 chứng minh 6 request <code>?bad=1</code> đủ đánh gục toàn bộ bể <code>misconfigured</code>.</li>
    <li>Trong <code>chay/api-gateway-1-2-upstream-lb/02-health-checks-and-attacks.mjs</code>, đổi tham số <code>failThreshold</code> của <code>upstreams.safe</code> từ <code>2</code> thành <code>1</code> rồi chạy lại. Quan sát <code>bookings-2</code> bị loại ngay sau lỗi <code>503</code> đầu tiên (<code>req#2</code>) thay vì đợi tới <code>req#5</code> — và suy nghĩ về đánh đổi (loại lỗi nhanh hơn nhưng dễ loại oan khi chỉ có một lỗi mạng thoáng qua).</li>
    <li><em>Mở rộng trên máy cá nhân có Docker:</em> nạp tệp <code>kong.yml</code> ở trên vào container <code>kong:3.9</code> bằng <code>POST /config</code> rồi gọi <code>GET http://127.0.0.1:8001/upstreams/bookings-upstream/health</code> để tự đọc JSON sức khoẻ thật của Kong.</li>
  </ol>
  <p><strong>Đạt khi:</strong> cả hai script Node đều thoát với mã <code>0</code>; khi đặt <code>failThreshold = 1</code> ở Demo 2, dòng <code>[PASSIVE] bookings-2 hit 1x HTTP 503 -&gt; marked UNHEALTHY</code> xuất hiện ngay ở <code>req#2</code> và toàn bộ <code>req#3</code> đến <code>req#8</code> trả <code>HTTP 200</code>; và Phase 4 hiển thị <code>MISCONFIGURED</code> trả <code>HTTP 503</code> trong khi <code>SAFE</code> vẫn trả <code>HTTP 200</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Upstream (Bể cân bằng tải ảo)</span><span class="v">Thực thể có tên trong Kong khớp với <code>service.host</code>, nắm thuật toán chọn máy, vòng <code>slots</code> (cho thuật toán dùng vòng) và quy tắc kiểm tra sức khoẻ.</span></div>
  <div class="kv"><span class="k">Target (Bản sao backend đích)</span><span class="v">Một thực thể <code>host:port</code> gắn dưới Upstream kèm trọng số <code>weight</code> (0–65535); đặt <code>weight: 0</code> để rút tải êm.</span></div>
  <div class="kv"><span class="k">Weighted round-robin (Xoay vòng có trọng số)</span><span class="v">Thuật toán mặc định của Kong chia lượt request theo đúng tỷ lệ trọng số trên vòng <code>slots</code>.</span></div>
  <div class="kv"><span class="k">Least-connections (Ít kết nối đang bay nhất)</span><span class="v">Thuật toán chọn Target có tỷ lệ request đang xử lý trên trọng số nhỏ nhất — mạnh khi thời gian phản hồi lệch nhau.</span></div>
  <div class="kv"><span class="k">Consistent hashing (Băm nhất quán)</span><span class="v">Băm một khoá (header, consumer, cookie, IP) lên vòng tròn để ghim khách về đúng bản sao và hạn chế xáo trộn khi thêm/rút máy.</span></div>
  <div class="kv"><span class="k">Passive health check (Kiểm tra sức khoẻ bị động)</span><span class="v">Cầu dao không tốn tải phụ, soi ngay lưu lượng thật để loại Target hỏng tức thì; không tự hồi phục được Target.</span></div>
  <div class="kv"><span class="k">Active health check (Kiểm tra sức khoẻ chủ động)</span><span class="v">Đầu dò định kỳ gọi <code>GET /healthz</code> để phát hiện máy chết lúc vắng khách và tự đưa máy sống lại vào vòng.</span></div>
  <div class="kv"><span class="k">Zero-downtime draining (Rút tải không gián đoạn)</span><span class="v">Hạ trọng số Target về <code>0</code> để ngừng nhận khách mới trong khi chờ các request đang chạy hoàn tất rồi mới tắt container.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Tách Service logic khỏi bản sao vật lý:</strong> đặt <code>service.host</code> khớp chính xác với <code>upstream.name</code>, rồi quản lý các container phía sau bằng danh sách Target có trọng số.</li>
  <li><strong>Chọn thuật toán theo đặc thù tải:</strong> dùng <code>round-robin</code> cho API nhanh đồng đều, <code>least-connections</code> khi có endpoint nặng/nhẹ lẫn lộn hoặc máy chậm bất thường, và <code>consistent-hashing</code> (ưu tiên theo <code>header</code>/<code>consumer</code> có fallback) khi cần giữ tính cục bộ.</li>
  <li><strong>Luôn phối hợp cả passive lẫn active health check (và nhớ bật chủ động cả hai):</strong> passive ngắt máy hỏng ngay trên lưu lượng thật; active dò <code>/healthz</code> để bắt lỗi lúc vắng và tự hồi phục máy khi khoẻ lại. Cả hai mặc định bằng <code>0</code> (tắt), nên phải đặt lớn hơn <code>0</code> cho cả <code>interval</code> lẫn các ngưỡng lỗi/thành công.</li>
  <li><strong>Viết <code>/healthz</code> có kỷ luật:</strong> chỉ kiểm phụ thuộc cục bộ sống còn (như PostgreSQL) với timeout ngắn, không gọi dịch vụ bên thứ ba trong <code>/healthz</code>, và không mở công khai tuyến này ra Internet.</li>
  <li><strong>Rút tải bằng <code>weight: 0</code> trước khi tắt container:</strong> Kong đổi Target ngay trong bộ nhớ (qua Admin API ở chế độ DB hoặc <code>POST /config</code> nguyên tử ở chế độ DB-less) mà không phải khởi động lại worker.</li>
  <li><strong>Phòng ngừa đầu độc health check và ghim khoá nóng:</strong> tuyệt đối không đưa mã <code>4xx</code> của client vào <code>unhealthy.http_statuses</code>, và băm nhất quán dựa trên danh tính đã xác thực thay vì header khách tự gõ.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tài liệu chính thức</span><span class="lc-sub">Kiến trúc Service, Upstream, Target, các thuật toán cân bằng tải và health check (lưu ý đối chiếu phạm vi mã nguồn mở kong:3.9).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Chế độ DB-less &amp; Cấu hình khai báo</span><span class="lc-sub">Cách khai báo Upstream và Target trong kong.yml (_format_version: "3.0") và nạp nóng nguyên tử qua POST /config.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tài liệu tham chiếu cấu hình</span><span class="lc-sub">Tham chiếu chính thức cho phân giải DNS, tham số mặc định của Upstream, timeout và cấu hình worker.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Tài liệu tham chiếu HTTP</span><span class="lc-sub">Ngữ nghĩa chuẩn của nhóm lỗi client 4xx so với 502 Bad Gateway, 503 Service Unavailable và 504 Gateway Timeout.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Vì sao tiêu thụ tài nguyên không giới hạn (API4) và cấu hình bảo mật sai (API8) ở tầng biên đáng lo.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.3 — Declarative config and GitOps for the gateway|||1.3 — Cấu hình khai báo và GitOps cho gateway",
      slug: "api-gateway-1-3-khai-bao",
      type: "LESSON",
      isFreePreview: true,
      description: "Quản lý cấu hình API Gateway như mã nguồn bằng tệp khai báo, công cụ decK, tách tệp theo đội với select_tags, quy trình review Pull Request và chống trôi cấu hình.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.3 · Routing Requests to Services</span>
<h2>Declarative config and GitOps turn gateway changes into reviewed, reversible code</h2>
<p class="lead">By the end of <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1</a> and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Lesson 1.2</a>, you know how to wire Routes, Services, Upstreams, and health checks. The next operational question decides whether your gateway stays reliable six months from now: <strong>how do five engineers safely change those routes every week without overwriting each other, leaking secrets, or taking production down at midnight?</strong> This lesson replaces ad-hoc Admin API clicks with <strong>declarative configuration</strong>, <strong>GitOps</strong>, Kong&#39;s <strong><code>decK</code></strong> workflow, multi-team <code>select_tags</code> scoping, and a concrete Pull Request review checklist.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/git/learn?lessonSlug=git-6-1-giai-phau-pr">Git 6.1 (Anatomy of a Pull Request)</a>, <a href="/courses/git/learn?lessonSlug=git-6-2-review">Git 6.2 (Giving and receiving reviews)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-4-checklist">Agile Teamwork 4.4 (Review checklist)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4 (Secrets in Git history are already leaked)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-1-lui-chay-duoc">Deploy VPS 6.1 (A rollback that actually works)</a>, and <a href="/courses/github-actions/learn?lessonSlug=ga-0-2-bon-tang">GitHub Actions 0.2 (Workflow, job, step, runner)</a>: general Pull Request etiquette, why committed secrets cannot simply be erased, rollback fundamentals, and basic CI structure. We will not re-teach those basics here — instead, this lesson focuses strictly on <strong>declarative gateway state, Kong&#39;s <code>decK</code> lifecycle, configuration drift, multi-team <code>select_tags</code> isolation, gateway-specific PR review traps, and atomic reload + smoke-test rollback</strong>.</p></div>

<h3>Imperative vs Declarative: why clicking the Admin API is a ticking time bomb</h3>
<p>Return to our office-building analogy. Imagine running a 10-company office building by phoning the front-desk receptionist whenever something changes: <em>"Hey, move the Rooms sign to floor 4, turn off ID-card checks for Bookings until 3 PM, and open a side door for testing."</em> Two months later, nobody knows what rules are actually active at the lobby desk. If the receptionist goes home and a new shift takes over, nobody can rebuild the exact directory board from memory.</p>
<p>That phone-call style is <strong>imperative configuration (ClickOps)</strong>: you send individual <code>POST</code> / <code>PATCH</code> / <code>DELETE</code> commands to Kong&#39;s Admin API (or click buttons in Kong Manager) one at a time. The alternative is <strong>declarative configuration</strong>: you keep <strong>one version-controlled directory blueprint in Git</strong> describing the exact <em>desired state</em> of every Route, Service, Upstream, and Plugin. The lobby desk is only allowed to hang the signed blueprint approved in Git.</p>

<table>
  <thead>
    <tr><th>Dimension</th><th>Imperative (manual <code>curl</code> / Kong Manager clicks)</th><th>Declarative + GitOps (<code>kong.yml</code> / <code>decK</code> in Git)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Source of truth</strong></td><td>Hidden inside the running gateway&#39;s memory or PostgreSQL tables.</td><td>Plain YAML files committed in Git, readable by every engineer.</td></tr>
    <tr><td><strong>Audit trail (who changed what, why?)</strong></td><td>Often missing unless external audit logging is wired; no PR discussion.</td><td>Every line has <code>git blame</code>, commit message, linked ticket, and reviewer approval.</td></tr>
    <tr><td><strong>Reproducibility (dev → staging → prod)</strong></td><td>Fragile: engineers copy commands by hand and inevitably miss a flag.</td><td>Identical base config promoted from staging to production using <code>&#36;{{ env "DECK_*" }}</code> variables or <code>deck file patch</code>.</td></tr>
    <tr><td><strong>Idempotency (running twice)</strong></td><td>Re-running a <code>POST</code> script can fail with duplicate errors or create duplicate plugins.</td><td>Applying the same YAML once or ten times converges to the exact same gateway state.</td></tr>
    <tr><td><strong>Rollback speed during an outage</strong></td><td>Panic-typing reverse <code>curl</code> calls from memory under stress.</td><td><code>git revert &lt;sha&gt;</code> and re-sync the previous known-good blueprint in seconds.</td></tr>
    <tr><td><strong>Drift resistance</strong></td><td>High drift: manual hotfixes silently accumulate until nobody dares restart Kong.</td><td>Automated <code>diff</code> detects any unauthorized live mutation immediately.</td></tr>
  </tbody>
</table>

<p>Two concepts anchor this shift:</p>
<ul>
  <li><strong>Configuration Drift:</strong> the silent gap between what your team <em>thinks</em> is running (the YAML in Git) and what is <em>actually</em> running on the gateway (after someone applied an emergency manual fix via Admin API at 2 AM and forgot to backport it).</li>
  <li><strong>GitOps:</strong> an operating model where Git is the single source of truth for desired infrastructure/gateway state, every change goes through a Pull Request review, and an automated pipeline reconciles the live gateway to match Git — never manual SSH or ad-hoc production clicks. (You will study declarative infrastructure and drift across Terraform and cloud providers in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">Infrastructure as Code 1.1</a> and <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">Infrastructure as Code 6.2</a>.)</li>
</ul>

<p><strong>What if?</strong> During your SWP391 capstone demo for LabFlow, a teammate hits a 404 on <code>/api/bookings</code> at 11 PM. In <strong>DB mode</strong> (PostgreSQL), they quickly <code>PATCH</code> <code>strip_path: false</code> directly via Kong&#39;s Admin API so tomorrow&#39;s presentation works — or in <strong>DB-less mode</strong> (where the Admin API is read-only except for <code>POST /config</code>), they manually push an edited local YAML outside Git via <code>POST /config</code>. The next morning, CI syncs from Git (or the DB-less container restarts and reloads its mounted <code>kong.yml</code>) — that undocumented hotfix evaporates, and <code>/api/bookings</code> breaks right in front of the grading panel. With GitOps, even an urgent hotfix is a 3-line PR in Git: fast to merge, permanently recorded, and impossible to lose on restart.</p>

<h3>Anatomy of <code>decK</code> and the GitOps lifecycle for Kong</h3>
<p>In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a>, you saw Kong&#39;s two storage modes. Declarative config works in <em>both</em>, with a subtle difference in how changes reach the running gateway:</p>
<ul>
  <li><strong>DB-less mode (<code>KONG_DATABASE=off</code>, used across this course&#39;s <code>kong:3.9</code> labs):</strong> Kong reads a full <code>kong.yml</code> (<code>_format_version: "3.0"</code>) at boot or accepts a full replacement via <code>POST http://127.0.0.1:8001/config</code>. That reload is <strong>atomic</strong>: if the YAML passes validation, Kong swaps the entire in-memory routing table at once; if any field is invalid, Kong rejects it with <code>400 Bad Request</code> and keeps serving the previous healthy config untouched.</li>
  <li><strong>DB mode (PostgreSQL) with <code>decK</code>:</strong> <strong><code>decK</code></strong> (Declarative Configuration for Kong) is Kong&#39;s official CLI tool that brings GitOps to database-backed Kong clusters (and also offers file-manipulation helpers useful for DB-less files). <code>decK</code> reads live entities via the Admin API, computes the minimal diff against your Git YAML, and applies only the creates, updates, and deletes needed to converge.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 — Author</span><span class="lz-t">Edit modular YAML on a branch</span><span class="lz-d">Each team edits its own slice (e.g., <code>gateway/services/rooms.yaml</code>); CI combines slices with <code>deck file merge</code> and resolves environment differences via <code>&#36;{{ env "DECK_*" }}</code> or <code>deck file patch</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 — Validate</span><span class="lz-t">Offline + live schema &amp; policy gate</span><span class="lz-d">CI runs <code>deck file validate</code> (fast offline check), <code>deck gateway validate</code> against staging Kong (full live schema including plugins), plus a custom policy gate (blocking leaked secrets, undeclared upstreams, <code>/internal</code> routes, or dropped auth).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 — Diff</span><span class="lz-t">Preview exact live impact on the PR</span><span class="lz-d">From an isolated staging runner, CI runs <code>deck gateway diff</code> against staging so reviewers see every CREATE, UPDATE, and DELETE before merging (PR jobs never touch production&#39;s runner or Admin API).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 — Review</span><span class="lz-t">Human sign-off &amp; merge to <code>main</code></span><span class="lz-d">At least one peer (or <code>CODEOWNERS</code> for shared security rules) approves the PR and merges a pinned commit SHA into <code>main</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 — Sync &amp; Verify</span><span class="lz-t">Apply + smoke-test + auto-rollback</span><span class="lz-d">On a protected production runner, CI applies the exact commit SHA via <code>deck gateway sync</code> (DB mode) or <code>POST /config</code> (DB-less), runs front-door smoke tests on all critical routes, and rolls back to the previous commit on failure.</span></div>
</div>

<p><strong>The core <code>decK</code> operations to know by heart:</strong></p>
<ul>
  <li><code>deck gateway dump</code> — exports the current running Kong configuration into a YAML file. Use this once when migrating an existing ClickOps gateway into Git (or for backups).</li>
  <li><code>deck file merge</code> — concatenates entity arrays (<code>services</code>, <code>upstreams</code>, etc.) from multiple team-owned YAML files into one file without hand-copying lines. <em>Important:</em> it does <strong>not</strong> override services by name (it only concatenates arrays, leaving duplicate entries that fail later at <code>validate</code>/<code>sync</code>) and a later file&#39;s <code>_info</code> overwrites an earlier file&#39;s <code>_info</code>.</li>
  <li><code>deck file patch</code> &amp; <code>&#36;{{ env "DECK_*" }}</code> (with <code>deck file render --populate-env-vars</code>) — apply environment-specific differences (upstream URLs, timeouts, rate limits, and runtime secrets) cleanly without duplicating services. Note that by default <code>deck file render</code> substitutes mock placeholder values unless you pass <code>--populate-env-vars</code> to inject the real <code>DECK_*</code> environment values.</li>
  <li><code>deck file validate</code> — checks YAML syntax and Kong&#39;s <strong>bundled offline schema</strong> (no Admin API needed). Fast as the first CI check, <em>but it catches fewer errors</em> than a live Kong node (e.g., it cannot validate custom plugin schemas or exact Kong-version plugin rules).</li>
  <li><code>deck gateway validate</code> — validates your declarative file against a <strong>running Kong instance</strong> (such as staging) via the Admin API without mutating state, giving full schema coverage including all installed plugin configurations.</li>
  <li><code>deck gateway diff</code> — dry-run comparison between your YAML and a running DB-mode gateway. Prints exact creates, updates, and deletes without mutating anything.</li>
  <li><code>deck gateway sync</code> — pushes the diff to converge a running DB-mode gateway to your YAML.</li>
</ul>

<p><strong>Organizing the Git repository for multiple teams and environments:</strong> Never cram 2,000 lines of every microservice&#39;s routes into a single hand-edited <code>kong.yml</code> — the Rooms team and Bookings team will collide with merge conflicts every afternoon. Structure the repo cleanly into four layers:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Shared Base (<code>gateway/base.yaml</code>)</span><span class="lz-v">Global format version (<code>_format_version: "3.0"</code>), shared Upstreams defaults, and global safety plugins owned by Platform / Tech Lead via <code>CODEOWNERS</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Team Slices (<code>gateway/services/rooms.yaml</code>, <code>bookings.yaml</code>)</span><span class="lz-v">Each squad owns its own Services, Routes, and route-level plugins with ownership tags (<code>tags: [team-rooms]</code>). Omit <code>_info.select_tags</code> when merging centrally (Model A); put <code>_info.select_tags</code> ONLY in files synced independently per team in DB mode (Model B).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Environment Parameters &amp; Patches (<code>&#36;{{ env "DECK_*" }}</code> / <code>patches/staging.yaml</code>, <code>prod.yaml</code>)</span><span class="lz-v">Supply environment-specific upstream URLs, timeouts, rate limits, and secrets via <code>DECK_*</code> environment variables or <code>deck file patch</code> — never by feeding duplicate service blocks into <code>deck file merge</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. CI Built Artifact (ephemeral)</span><span class="lz-v">Built in CI via <code>deck file merge</code> (+ <code>deck file patch</code> / <code>deck file render --populate-env-vars</code>), validated offline and against staging Kong, diffed, and applied — with secrets injected at runtime from CI secrets or a Vault, never stored in Git.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — running <code>deck gateway sync</code> without <code>select_tags</code> (or mixing <code>deck file merge</code> with per-team <code>_info.select_tags</code>)!</strong> Declarative sync means <em>"make the gateway match this file and nothing else."</em> If the live Kong cluster serves both <code>rooms-service</code> and <code>bookings-service</code>, and the Rooms engineer runs <code>deck gateway sync --kong-addr http://127.0.0.1:8001 gateway/services/rooms.yaml</code> <em>without</em> scoping to <code>select_tags: [team-rooms]</code>, <code>decK</code> assumes <code>bookings-service</code> is unwanted garbage and <strong>deletes it from production</strong>. Pick <strong>one</strong> clean model and do not mix them: <strong>(a) Central merge (DB &amp; DB-less):</strong> keep team slices <em>without</em> <code>_info.select_tags</code>, merge all slices via <code>deck file merge</code>, and sync/load the single complete file; or <strong>(b) Per-team DB sync:</strong> give each team&#39;s file its own <code>_info.select_tags: [team-rooms]</code> and sync that team&#39;s file directly without merging it with another team&#39;s file. Never merge two files that each declare a different <code>_info.select_tags</code>: in <code>go-apiops</code> / <code>deck file merge</code>, the later file&#39;s <code>_info</code> overwrites the earlier one — and even if you listed both tags together (<code>[team-rooms, team-bookings]</code>), Kong evaluates <code>select_tags</code> as logical <strong>AND</strong>, matching zero services!</p></div>

<h3>Reviewing gateway config like code: 6 deadly mistakes to hunt in every PR</h3>
<p>Changing three lines of YAML in a gateway PR carries a far larger blast radius than changing 300 lines inside one microservice: the gateway stands in front of <strong>every</strong> service. A single misplaced path prefix or deleted plugin can expose private data or break every client at once. Use this six-station checklist whenever you review a gateway Pull Request:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Schema &amp; upstream references</div><div class="lz-nsub">Confirm <code>_format_version: "3.0"</code>, valid field names/types (checked by <code>decK</code>/Kong), and verify via a custom policy gate or review that <code>service.host</code> matches <code>upstream.name</code> character-for-character — remember Kong itself treats an unmatched <code>host</code> as a DNS name and only fails with <code>503</code> at runtime! Also reject <code>localhost</code> targets inside Docker setups.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Path scope, <code>strip_path</code> &amp; internal leaks</div><div class="lz-nsub">Check whether a broad prefix (<code>/api</code>) shadows a narrower route, verify <code>strip_path</code> matches what Node.js/Spring Boot expects, and enforce a custom policy rule blocking any public route exposing <code>/internal</code>, <code>/healthz</code>, <code>/actuator</code>, or <code>/metrics</code> (Kong itself does not forbid those paths).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">No silent security downgrade</div><div class="lz-nsub">Scan the diff for deleted <code>key-auth</code>, <code>jwt</code>, <code>acl</code>, or <code>rate-limiting</code> blocks, or expanded <code>methods</code> (e.g., adding <code>DELETE</code> to a public read-only route). Any auth relaxation requires explicit security sign-off.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Zero hardcoded secrets in Git</div><div class="lz-nsub">Never allow raw API keys, JWT secrets, OAuth client secrets, or Redis passwords in YAML. They must come from environment injection or a secrets vault (covered in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Availability, timeouts &amp; health checks</div><div class="lz-nsub">Reject absurdly long timeouts (remember Cloudflare cuts requests around 100–125 s with HTTP <code>524</code>), verify active + passive health checks stay enabled, and ensure no deploy leaves all targets at <code>weight: 0</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Smoke-test coverage &amp; rollback readiness</div><div class="lz-nsub">Confirm that every added or renamed route has a matching post-sync smoke-test assertion and that reverting the commit cleanly restores previous client compatibility.</div></div></div>
</div>

<div class="note-ct"><p><strong>Real operational lessons from <code>cuongthai.com</code> that map straight to gateway GitOps:</strong> Every single guardrail above comes from real failure modes documented in <code>cuongthai.com</code>&#39;s own operations log: (1) on <strong>03/07/2026</strong> and <strong>06/07/2026</strong>, two push-triggered deploys raced each other, causing HTTP 500 errors and <code>Exited (137)</code> / orphan containers — proving why two gateway <code>sync</code> jobs must never run concurrently; (2) on <strong>23/09/2026</strong>, a deploy script pushed whatever <code>HEAD</code> pointed to at push time instead of the exact commit SHA tested earlier, letting 26 undeployed commits slip out — proving why your gateway pipeline must pin the exact commit SHA that passed <code>diff</code>; (3) on <strong>02/07/2026</strong>, production ran an older build missing <code>/api/v1/gifs</code> (404), which directly inspired adding a post-deploy smoke-test gate that fails any deploy returning unexpected 404s; and (4) on <strong>10/10/2026</strong>, running dev/test with real production R2 keys polluted the production bucket with 98 test files — proving why staging and production gateway targets/credentials must be strictly isolated so a laptop command can never touch production.</p></div>

<h3>Run it step by step: two live Node.js demos and the equivalent Kong 3.9 + <code>decK</code> + GitHub Actions setup</h3>
<p>As in earlier lessons, we keep the two layers strictly separate: first, <strong>two self-contained Node.js 22+ scripts executed directly on the authoring machine (macOS arm64, Node v22.23.3 — outputs copied verbatim below; your local environment may vary slightly)</strong>; second, the <strong>complete Kong 3.9 declarative YAML files, <code>decK</code> CLI commands, and GitHub Actions workflow</strong> to run on your own Docker laptop (explicitly marked as not executed on the authoring machine).</p>

<p><strong>Demo 1 — Atomic Declarative Reload (<code>POST /config</code>), ClickOps Drift Detection (<code>diff</code>), Idempotent <code>sync</code>, and Smoke-Test Auto-Rollback:</strong> Save and run <code>chay/api-gateway-1-3-khai-bao/01-declarative-reload-and-drift.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-3-khai-bao/01-declarative-reload-and-drift.mjs</span>
<span class="tok-comment">// Mini API Gateway demonstrating declarative config, atomic POST /config reload,</span>
<span class="tok-comment">// schema validation vs custom CI policy checks, configuration drift detection (diff),</span>
<span class="tok-comment">// idempotent sync back to Git state, and smoke-test rollback.</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-1-3-khai-bao/01-declarative-reload-and-drift.mjs</span>

import http from 'node:http';

const PORT_GW = 21430;
const PORT_ADMIN = 21431;
const PORT_ROOMS = 21432;
const PORT_BOOKINGS = 21433;

const VALID_API_KEY = 'labflow-student-demo-key';
const ALLOWED_SERVICE_KEYS = new Set(['name', 'upstream', 'read_timeout', 'routes']);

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

<span class="tok-comment">// --- Two LabFlow backend services ---</span>
const roomsService = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ service: 'rooms-node', path: req.url, rooms: ['A101', 'B204'] }));
});

const bookingsService = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ service: 'bookings-spring', path: req.url, bookings: 3 }));
});

<span class="tok-comment">// --- Combined validator showing two distinct layers ---</span>
<span class="tok-comment">// [SCHEMA] = errors real Kong POST /config &amp; decK validate reject (unknown fields, wrong types, bad format version).</span>
<span class="tok-comment">// [POLICY] = custom CI policy gate rules (NOT built into Kong: real Kong treats an unknown upstream name</span>
<span class="tok-comment">//            as a DNS hostname and returns 503 at runtime, and Kong does not block /internal paths itself).</span>
function validateConfig(cfg) {
  const errors = [];
  if (cfg._format_version !== '3.0') {
    errors.push('[SCHEMA] unsupported _format_version (expected "3.0")');
  }
  const upstreamNames = new Set((cfg.upstreams ?? []).map((u) =&gt; u.name));
  const seenRoutes = new Set();

  for (const svc of cfg.services ?? []) {
    if (!svc.name || !svc.upstream) {
      errors.push('[SCHEMA] service missing required field "name" or "upstream"');
      continue;
    }
    for (const key of Object.keys(svc)) {
      if (!ALLOWED_SERVICE_KEYS.has(key)) {
        errors.push(&#96;[SCHEMA] service "&#36;{svc.name}" has unknown field "&#36;{key}"&#96;);
      }
    }
    if (svc.read_timeout !== undefined &amp;&amp; (!Number.isInteger(svc.read_timeout) || svc.read_timeout &lt;= 0)) {
      errors.push(&#96;[SCHEMA] service "&#36;{svc.name}" read_timeout must be a positive integer (got &#36;{JSON.stringify(svc.read_timeout)})&#96;);
    }
    if (!upstreamNames.has(svc.upstream)) {
      errors.push(
        &#96;[POLICY] service "&#36;{svc.name}" references undeclared upstream "&#36;{svc.upstream}" (Kong would treat it as DNS and 503 at runtime)&#96;,
      );
    }
    for (const r of svc.routes ?? []) {
      if (seenRoutes.has(r.name)) {
        errors.push(&#96;[SCHEMA] duplicate route name "&#36;{r.name}"&#96;);
      }
      seenRoutes.add(r.name);
      if (typeof r.path !== 'string' || !r.path.startsWith('/')) {
        errors.push(&#96;[SCHEMA] route "&#36;{r.name}" has invalid path &#36;{JSON.stringify(r.path)}&#96;);
      }
      if (typeof r.path === 'string' &amp;&amp; (r.path.startsWith('/internal') || r.path === '/healthz')) {
        errors.push(&#96;[POLICY] route "&#36;{r.name}" exposes forbidden internal path "&#36;{r.path}"&#96;);
      }
    }
  }
  return errors;
}

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function flattenRoutes(cfg) {
  const map = new Map();
  const upstreamByName = new Map((cfg.upstreams ?? []).map((u) =&gt; [u.name, u.target]));
  for (const svc of cfg.services ?? []) {
    for (const r of svc.routes ?? []) {
      map.set(r.name, {
        service: svc.name,
        upstream: svc.upstream,
        target: upstreamByName.get(svc.upstream),
        path: r.path,
        requireApiKey: Boolean(r.requireApiKey),
      });
    }
  }
  return map;
}

<span class="tok-comment">// Compute declarative diff between desired (Git) and live (running gateway)</span>
function diffStates(desiredCfg, liveCfg) {
  const desired = flattenRoutes(desiredCfg);
  const live = flattenRoutes(liveCfg);
  const changes = [];

  for (const [name, d] of desired.entries()) {
    const l = live.get(name);
    if (!l) {
      changes.push({ action: 'CREATE', route: name, detail: &#96;path=&#36;{d.path}, auth=&#36;{d.requireApiKey}&#96; });
    } else if (l.path !== d.path || l.requireApiKey !== d.requireApiKey || l.target !== d.target) {
      changes.push({
        action: 'UPDATE',
        route: name,
        detail: &#96;live(path=&#36;{l.path}, auth=&#36;{l.requireApiKey}) -&gt; git(path=&#36;{d.path}, auth=&#36;{d.requireApiKey})&#96;,
      });
    }
  }
  for (const [name, l] of live.entries()) {
    if (!desired.has(name)) {
      changes.push({
        action: 'DELETE',
        route: name,
        detail: &#96;untracked drift route path=&#36;{l.path} (not in Git)&#96;,
      });
    }
  }
  return changes;
}

<span class="tok-comment">// --- Live in-memory gateway state ---</span>
let liveRevision = 0;
let liveConfig = { _format_version: '3.0', upstreams: [], services: [] };

<span class="tok-comment">// Data Plane: Proxy (:21430, mirrors Kong :8000)</span>
const proxyServer = http.createServer(async (req, res) =&gt; {
  const reqPath = (req.url ?? '/').split('?')[0];
  const routes = flattenRoutes(liveConfig);

  let matchedName = null;
  let matchedRoute = null;
  for (const [name, r] of routes.entries()) {
    if (reqPath === r.path || reqPath.startsWith(&#96;&#36;{r.path}/&#96;)) {
      if (!matchedRoute || r.path.length &gt; matchedRoute.path.length) {
        matchedName = name;
        matchedRoute = r;
      }
    }
  }

  if (!matchedRoute) {
    res.writeHead(404, {
      'content-type': 'application/json',
      'x-gateway-revision': String(liveRevision),
    });
    res.end(JSON.stringify({ message: 'no Route matched with those values' }));
    return;
  }

  if (matchedRoute.requireApiKey &amp;&amp; req.headers['x-api-key'] !== VALID_API_KEY) {
    res.writeHead(401, {
      'content-type': 'application/json',
      'x-matched-route': matchedName,
      'x-gateway-revision': String(liveRevision),
    });
    res.end(JSON.stringify({ message: 'No valid API key found in request' }));
    return;
  }

  const forwardedPath = reqPath.slice(matchedRoute.path.length) || '/';
  const upstreamRes = await fetch(&#96;http://&#36;{matchedRoute.target}&#36;{forwardedPath}&#96;);
  const body = await upstreamRes.text();
  res.writeHead(upstreamRes.status, {
    'content-type': 'application/json',
    'x-matched-route': matchedName,
    'x-gateway-revision': String(liveRevision),
  });
  res.end(body);
});

<span class="tok-comment">// Control Plane: Admin API (:21431, mirrors Kong :8001 bound to 127.0.0.1)</span>
const adminServer = http.createServer(async (req, res) =&gt; {
  const method = req.method ?? 'GET';
  const urlPath = req.url ?? '/';

  if (method === 'GET' &amp;&amp; urlPath === '/config') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ revision: liveRevision, config: liveConfig }));
    return;
  }

  <span class="tok-comment">// Atomic declarative load (like Kong DB-less POST /config)</span>
  if (method === 'POST' &amp;&amp; urlPath === '/config') {
    const incoming = await readJson(req);
    const errors = validateConfig(incoming);
    if (errors.length &gt; 0) {
      res.writeHead(400, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'declarative config rejected', revisionKept: liveRevision, errors }));
      return;
    }
    liveConfig = clone(incoming);
    liveRevision += 1;
    res.writeHead(201, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ status: 'reloaded atomically', revision: liveRevision }));
    return;
  }

  <span class="tok-comment">// Simulated out-of-band ClickOps hotfix (models imperative Admin API PATCH in DB mode,</span>
  <span class="tok-comment">// or pushing an unversioned YAML outside Git via POST /config in DB-less mode)</span>
  if (method === 'POST' &amp;&amp; urlPath === '/admin/manual-clickops-hotfix') {
    const bookingsSvc = liveConfig.services.find((s) =&gt; s.name === 'bookings-service');
    const bookingsRoute = bookingsSvc?.routes.find((r) =&gt; r.name === 'bookings-route');
    if (bookingsRoute) bookingsRoute.requireApiKey = false;
    const roomsSvc = liveConfig.services.find((s) =&gt; s.name === 'rooms-service');
    roomsSvc?.routes.push({ name: 'temp-debug-rooms', path: '/debug-rooms', requireApiKey: false });
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ note: 'ClickOps hotfix applied directly in memory (NOT in Git)' }));
    return;
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ message: 'Admin endpoint not found' }));
});

<span class="tok-comment">// --- Git commits (desired declarative snapshots) ---</span>
const gitCommitV1 = {
  _format_version: '3.0',
  commit: 'a1b2c3d',
  upstreams: [
    { name: 'rooms-upstream', target: &#96;127.0.0.1:&#36;{PORT_ROOMS}&#96; },
    { name: 'bookings-upstream', target: &#96;127.0.0.1:&#36;{PORT_BOOKINGS}&#96; },
  ],
  services: [
    {
      name: 'rooms-service',
      upstream: 'rooms-upstream',
      read_timeout: 5000,
      routes: [{ name: 'rooms-route', path: '/api/rooms', requireApiKey: false }],
    },
    {
      name: 'bookings-service',
      upstream: 'bookings-upstream',
      read_timeout: 8000,
      routes: [{ name: 'bookings-route', path: '/api/bookings', requireApiKey: true }],
    },
  ],
};

<span class="tok-comment">// Combines real Kong schema errors (unknown field, wrong type) with custom CI policy violations</span>
const gitCommitV2BrokenSchema = {
  _format_version: '3.0',
  commit: 'bad0001',
  upstreams: [{ name: 'rooms-upstream', target: &#96;127.0.0.1:&#36;{PORT_ROOMS}&#96; }],
  services: [
    {
      name: 'bookings-service',
      upstream: 'bookings_upstream_typo',
      read_timout: 5000,
      read_timeout: '5000ms',
      routes: [{ name: 'internal-leak', path: '/internal/metrics', requireApiKey: false }],
    },
  ],
};

const gitCommitV2BreakingPath = {
  _format_version: '3.0',
  commit: 'e4f5a6b',
  upstreams: [
    { name: 'rooms-upstream', target: &#96;127.0.0.1:&#36;{PORT_ROOMS}&#96; },
    { name: 'bookings-upstream', target: &#96;127.0.0.1:&#36;{PORT_BOOKINGS}&#96; },
  ],
  services: [
    {
      name: 'rooms-service',
      upstream: 'rooms-upstream',
      read_timeout: 5000,
      routes: [{ name: 'rooms-route', path: '/api/v2/rooms', requireApiKey: false }],
    },
    {
      name: 'bookings-service',
      upstream: 'bookings-upstream',
      read_timeout: 8000,
      routes: [{ name: 'bookings-route', path: '/api/bookings', requireApiKey: true }],
    },
  ],
};

async function callProxy(path, headers = {}) {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}&#36;{path}&#96;, { headers });
  const body = await r.json();
  return {
    status: r.status,
    rev: r.headers.get('x-gateway-revision'),
    route: r.headers.get('x-matched-route') ?? 'NONE',
    body,
  };
}

async function postConfig(cfg) {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/config&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(cfg),
  });
  return { status: r.status, body: await r.json() };
}

async function runSmokeTest() {
  const rRooms = await callProxy('/api/rooms');
  const rBookingsNoKey = await callProxy('/api/bookings');
  const rBookingsWithKey = await callProxy('/api/bookings', { 'x-api-key': VALID_API_KEY });
  const ok = rRooms.status === 200 &amp;&amp; rBookingsNoKey.status === 401 &amp;&amp; rBookingsWithKey.status === 200;
  return { ok, rooms: rRooms.status, bookingsNoKey: rBookingsNoKey.status, bookingsWithKey: rBookingsWithKey.status };
}

const safetyTimer = setTimeout(() =&gt; {
  console.error('Safety timeout reached; exiting.');
  process.exit(1);
}, 15000);

try {
  await Promise.all([
    listen(roomsService, PORT_ROOMS),
    listen(bookingsService, PORT_BOOKINGS),
    listen(proxyServer, PORT_GW),
    listen(adminServer, PORT_ADMIN),
  ]);

  console.log('=== Phase 1: Initial GitOps sync (commit a1b2c3d) ===');
  const load1 = await postConfig(gitCommitV1);
  console.log(&#96;  POST /config -&gt; HTTP &#36;{load1.status} | revision=&#36;{load1.body.revision}&#96;);
  const smoke1 = await runSmokeTest();
  console.log(
    &#96;  Smoke-test -&gt; ok=&#36;{smoke1.ok} (/api/rooms=&#36;{smoke1.rooms}, /api/bookings[no-key]=&#36;{smoke1.bookingsNoKey}, /api/bookings[key]=&#36;{smoke1.bookingsWithKey})&#96;,
  );

  console.log('&#92;n=== Phase 2: Atomic rejection of schema + policy errors (commit bad0001) ===');
  const loadBad = await postConfig(gitCommitV2BrokenSchema);
  console.log(&#96;  POST /config -&gt; HTTP &#36;{loadBad.status} | revisionKept=&#36;{loadBad.body.revisionKept}&#96;);
  for (const err of loadBad.body.errors) console.log(&#96;    - &#36;{err}&#96;);
  const afterBad = await callProxy('/api/rooms');
  console.log(&#96;  Live /api/rooms still alive -&gt; HTTP &#36;{afterBad.status} | rev=&#36;{afterBad.rev} | route=&#36;{afterBad.route}&#96;);

  console.log('&#92;n=== Phase 3: Configuration Drift from 2 AM ClickOps hotfix ===');
  await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/admin/manual-clickops-hotfix&#96;, { method: 'POST' });
  const leakedBookings = await callProxy('/api/bookings');
  const debugBackdoor = await callProxy('/debug-rooms');
  console.log(&#96;  Unauthenticated GET /api/bookings -&gt; HTTP &#36;{leakedBookings.status} (AUTH DISABLED BY CLICKOPS!)&#96;);
  console.log(&#96;  Untracked GET /debug-rooms        -&gt; HTTP &#36;{debugBackdoor.status} | route=&#36;{debugBackdoor.route}&#96;);

  const liveSnapshot = await (await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/config&#96;)).json();
  const driftPlan = diffStates(gitCommitV1, liveSnapshot.config);
  console.log(&#96;  deck-style diff (Git a1b2c3d vs Live) detected &#36;{driftPlan.length} drift item(s):&#96;);
  for (const item of driftPlan) {
    console.log(&#96;    [&#36;{item.action}] &#36;{item.route}: &#36;{item.detail}&#96;);
  }

  console.log('&#92;n=== Phase 4: GitOps sync reconciles Live back to Git (idempotent) ===');
  const syncFix = await postConfig(gitCommitV1);
  const afterSyncSnapshot = await (await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/config&#96;)).json();
  const diffAfterSync = diffStates(gitCommitV1, afterSyncSnapshot.config);
  const blockedBookings = await callProxy('/api/bookings');
  const goneBackdoor = await callProxy('/debug-rooms');
  console.log(&#96;  POST /config (sync a1b2c3d) -&gt; HTTP &#36;{syncFix.status} | revision=&#36;{syncFix.body.revision} | remaining diff=&#36;{diffAfterSync.length}&#96;);
  console.log(&#96;  GET /api/bookings (no key)  -&gt; HTTP &#36;{blockedBookings.status} (auth restored)&#96;);
  console.log(&#96;  GET /debug-rooms            -&gt; HTTP &#36;{goneBackdoor.status} (backdoor removed)&#96;);

  console.log('&#92;n=== Phase 5: Valid syntax but broken route -&gt; Smoke-test fails -&gt; Automatic git revert ===');
  const loadV2 = await postConfig(gitCommitV2BreakingPath);
  const smokeV2 = await runSmokeTest();
  console.log(&#96;  Deploy commit e4f5a6b -&gt; HTTP &#36;{loadV2.status} | revision=&#36;{loadV2.body.revision}&#96;);
  console.log(&#96;  Smoke-test after deploy -&gt; ok=&#36;{smokeV2.ok} (/api/rooms=&#36;{smokeV2.rooms} -&gt; 404 BREAKS CLIENTS!)&#96;);
  if (!smokeV2.ok) {
    const rollback = await postConfig(gitCommitV1);
    const smokeRollback = await runSmokeTest();
    console.log(&#96;  Auto-rollback to commit a1b2c3d -&gt; HTTP &#36;{rollback.status} | revision=&#36;{rollback.body.revision}&#96;);
    console.log(
      &#96;  Smoke-test after rollback -&gt; ok=&#36;{smokeRollback.ok} (/api/rooms=&#36;{smokeRollback.rooms}, /api/bookings[no-key]=&#36;{smokeRollback.bookingsNoKey}, /api/bookings[key]=&#36;{smokeRollback.bookingsWithKey})&#96;,
    );
  }
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([close(proxyServer), close(adminServer), close(roomsService), close(bookingsService)]);
}</code></pre>

<p>Real output copied verbatim on the authoring machine (macOS arm64, Node v22.23.3 — your machine may differ):</p>
<div class="out">=== Phase 1: Initial GitOps sync (commit a1b2c3d) ===
  POST /config -&gt; HTTP 201 | revision=1
  Smoke-test -&gt; ok=true (/api/rooms=200, /api/bookings[no-key]=401, /api/bookings[key]=200)

=== Phase 2: Atomic rejection of schema + policy errors (commit bad0001) ===
  POST /config -&gt; HTTP 400 | revisionKept=1
    - [SCHEMA] service "bookings-service" has unknown field "read_timout"
    - [SCHEMA] service "bookings-service" read_timeout must be a positive integer (got "5000ms")
    - [POLICY] service "bookings-service" references undeclared upstream "bookings_upstream_typo" (Kong would treat it as DNS and 503 at runtime)
    - [POLICY] route "internal-leak" exposes forbidden internal path "/internal/metrics"
  Live /api/rooms still alive -&gt; HTTP 200 | rev=1 | route=rooms-route

=== Phase 3: Configuration Drift from 2 AM ClickOps hotfix ===
  Unauthenticated GET /api/bookings -&gt; HTTP 200 (AUTH DISABLED BY CLICKOPS!)
  Untracked GET /debug-rooms        -&gt; HTTP 200 | route=temp-debug-rooms
  deck-style diff (Git a1b2c3d vs Live) detected 2 drift item(s):
    [UPDATE] bookings-route: live(path=/api/bookings, auth=false) -&gt; git(path=/api/bookings, auth=true)
    [DELETE] temp-debug-rooms: untracked drift route path=/debug-rooms (not in Git)

=== Phase 4: GitOps sync reconciles Live back to Git (idempotent) ===
  POST /config (sync a1b2c3d) -&gt; HTTP 201 | revision=2 | remaining diff=0
  GET /api/bookings (no key)  -&gt; HTTP 401 (auth restored)
  GET /debug-rooms            -&gt; HTTP 404 (backdoor removed)

=== Phase 5: Valid syntax but broken route -&gt; Smoke-test fails -&gt; Automatic git revert ===
  Deploy commit e4f5a6b -&gt; HTTP 201 | revision=3
  Smoke-test after deploy -&gt; ok=false (/api/rooms=404 -&gt; 404 BREAKS CLIENTS!)
  Auto-rollback to commit a1b2c3d -&gt; HTTP 201 | revision=4
  Smoke-test after rollback -&gt; ok=true (/api/rooms=200, /api/bookings[no-key]=401, /api/bookings[key]=200)</div>

<p>Read Phases 2 and 5 side by side — and notice the two distinct error tags inside Phase 2: <strong>Kong&#39;s own schema validation (<code>POST /config</code>, <code>deck file validate</code>, <code>deck gateway validate</code>) rejects <code>[SCHEMA]</code> mistakes such as unknown fields (<code>read_timout</code>) or wrong data types (<code>"5000ms"</code> instead of an integer).</strong> By contrast, the two <code>[POLICY]</code> errors — an undeclared upstream name and an <code>/internal/metrics</code> route — are caught by a <strong>custom CI policy gate</strong>, NOT by Kong itself (real Kong treats an unknown <code>host</code> as a DNS hostname, loads the config with <code>201</code>, and returns <code>503</code> at runtime; nor does Kong forbid <code>/internal</code> paths). Finally, <strong>post-sync smoke tests (Phase 5)</strong> catch valid configs that still break real clients (such as renaming <code>/api/rooms</code> to <code>/api/v2/rooms</code>). You need all three layers.</p>

<p><strong>Demo 2 — Automated PR Policy Gate and Multi-Team <code>select_tags</code> Blast-Radius Control (Node.js simulation):</strong> Note that Part B is a <em>simulation</em> in Node.js mirroring two separate <code>decK</code> steps: <code>mergeTeamFiles</code> combines service arrays without overriding by name (real <code>deck file merge</code> only concatenates arrays, and duplicates are caught later at <code>validate</code>/<code>sync</code>; this demo throws immediately during merge so conflicts are easy to spot), while <code>renderEnvPlaceholders</code> simulates resolving <code>&#36;{{ env "DECK_*" }}</code> variables (or applying <code>deck file patch</code>). Save and run <code>chay/api-gateway-1-3-khai-bao/02-gitops-pr-policy-and-select-tags.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-3-khai-bao/02-gitops-pr-policy-and-select-tags.mjs</span>
<span class="tok-comment">// Demonstrates two real-world GitOps gateway workflows (Node.js simulation):</span>
<span class="tok-comment">// 1) Automated PR Policy Gate (catching hardcoded secrets, removed auth, leaked internal paths, unsafe timeouts)</span>
<span class="tok-comment">// 2) Multi-team file merge + env variable substitution + select_tags scoped diff (preventing Team A from deleting Team B's routes)</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-1-3-khai-bao/02-gitops-pr-policy-and-select-tags.mjs</span>

const SECRET_PATTERNS = [
  { name: 'stripe-or-live-key', re: /&#92;bsk_live_[A-Za-z0-9]{8,}&#92;b/ },
  { name: 'hardcoded-jwt-secret', re: /&#92;bjwt_secret&#92;s*[:=]&#92;s*["']?[A-Za-z0-9_-]{8,}/i },
  { name: 'hardcoded-apikey-value', re: /&#92;bkey&#92;s*[:=]&#92;s*["']?labflow-[A-Za-z0-9_-]{6,}/i },
];

const FORBIDDEN_PUBLIC_PREFIXES = ['/internal', '/healthz', '/actuator', '/metrics'];
const MAX_SAFE_TIMEOUT_MS = 30000;

function runPolicyGate(baseConfig, prConfig) {
  const violations = [];
  const rawText = JSON.stringify(prConfig);

  for (const pat of SECRET_PATTERNS) {
    if (pat.re.test(rawText)) {
      violations.push(&#96;[SECRET] Potential secret matched (&#36;{pat.name}) — use env/vault reference instead&#96;);
    }
  }

  for (const svc of prConfig.services ?? []) {
    if (svc.read_timeout &gt; MAX_SAFE_TIMEOUT_MS) {
      violations.push(
        &#96;[TIMEOUT] Service "&#36;{svc.name}" read_timeout=&#36;{svc.read_timeout}ms exceeds &#36;{MAX_SAFE_TIMEOUT_MS}ms cap&#96;,
      );
    }
    for (const r of svc.routes ?? []) {
      for (const bad of FORBIDDEN_PUBLIC_PREFIXES) {
        if (r.path === bad || r.path.startsWith(&#96;&#36;{bad}/&#96;)) {
          violations.push(&#96;[EXPOSURE] Route "&#36;{r.name}" exposes internal path "&#36;{r.path}" on public gateway&#96;);
        }
      }
    }
  }

  const baseAuthByService = new Map(
    (baseConfig.services ?? []).map((s) =&gt; [s.name, new Set(s.plugins ?? [])]),
  );
  for (const svc of prConfig.services ?? []) {
    const prevPlugins = baseAuthByService.get(svc.name) ?? new Set();
    const nextPlugins = new Set(svc.plugins ?? []);
    for (const reqPlugin of ['key-auth', 'jwt']) {
      if (prevPlugins.has(reqPlugin) &amp;&amp; !nextPlugins.has(reqPlugin)) {
        violations.push(
          &#96;[AUTH-DOWNGRADE] PR removes "&#36;{reqPlugin}" from service "&#36;{svc.name}" — requires security sign-off&#96;,
        );
      }
    }
  }

  return violations;
}

<span class="tok-comment">// Real deck file merge only concatenates arrays (duplicates fail later at validate/sync);</span>
<span class="tok-comment">// this demo throws immediately during merge so duplicate-name conflicts are easy to spot</span>
function mergeTeamFiles(teamFiles) {
  const merged = { _format_version: '3.0', services: [] };
  const seenNames = new Set();
  for (const file of teamFiles) {
    for (const svc of file.services) {
      if (seenNames.has(svc.name)) {
        throw new Error(
          &#96;Duplicate service "&#36;{svc.name}" — real deck file merge only concatenates arrays (caught at validate/sync); demo fails early here&#96;,
        );
      }
      seenNames.add(svc.name);
      merged.services.push({ ...svc });
    }
  }
  return merged;
}

<span class="tok-comment">// Simulation of decK resolving &#36;{{ env "DECK_*" }} placeholders (or applying deck file patch)</span>
function renderEnvPlaceholders(config, envVars) {
  return {
    ...config,
    services: config.services.map((svc) =&gt; {
      let resolvedUrl = svc.url;
      for (const [key, val] of Object.entries(envVars)) {
        const token = '$' + '{{ env "' + key + '" }}';
        resolvedUrl = resolvedUrl.replaceAll(token, val);
      }
      return { ...svc, url: resolvedUrl };
    }),
  };
}

function planSync(desiredServices, liveServices, selectTags = []) {
  <span class="tok-comment">// When selectTags is non-empty, decK ONLY manages entities matching ALL specified tags (logical AND).</span>
  const inScope = (svc) =&gt;
    selectTags.length === 0 || selectTags.every((t) =&gt; (svc.tags ?? []).includes(t));

  const scopedLive = liveServices.filter(inScope);
  const desiredByName = new Map(desiredServices.map((s) =&gt; [s.name, s]));
  const liveByName = new Map(scopedLive.map((s) =&gt; [s.name, s]));

  const plan = [];
  for (const [name, d] of desiredByName.entries()) {
    const l = liveByName.get(name);
    if (!l) {
      plan.push({ op: 'CREATE', service: name, detail: &#96;url=&#36;{d.url} timeout=&#36;{d.read_timeout}ms&#96; });
    } else if (l.url !== d.url || l.read_timeout !== d.read_timeout) {
      plan.push({
        op: 'UPDATE',
        service: name,
        detail: &#96;timeout &#36;{l.read_timeout}ms -&gt; &#36;{d.read_timeout}ms&#96;,
      });
    }
  }
  for (const [name] of liveByName.entries()) {
    if (!desiredByName.has(name)) {
      plan.push({
        op: 'DELETE',
        service: name,
        detail: 'NOT present in desired file -&gt; WOULD BE DELETED!',
      });
    }
  }
  return plan;
}

const mainBranchConfig = {
  _format_version: '3.0',
  services: [
    {
      name: 'bookings-service',
      url: 'http://bookings-prod:8080',
      read_timeout: 5000,
      plugins: ['jwt'],
      routes: [{ name: 'bookings-route', path: '/api/bookings' }],
    },
  ],
};

const riskyPR = {
  _format_version: '3.0',
  services: [
    {
      name: 'bookings-service',
      url: 'http://bookings-prod:8080',
      read_timeout: 120000,
      plugins: [],
      routes: [
        { name: 'bookings-route', path: '/api/bookings' },
        { name: 'health-leak', path: '/healthz' },
      ],
      note: 'key=labflow-prod998877',
    },
  ],
};

const fixedPR = {
  _format_version: '3.0',
  services: [
    {
      name: 'bookings-service',
      url: 'http://bookings-prod:8080',
      read_timeout: 8000,
      plugins: ['jwt'],
      routes: [{ name: 'bookings-route', path: '/api/bookings' }],
    },
  ],
};

console.log('=== Part A: Automated PR Policy Gate ===');
const badFindings = runPolicyGate(mainBranchConfig, riskyPR);
console.log(&#96;  Risky PR check -&gt; BLOCKED (&#36;{badFindings.length} violations):&#96;);
for (const v of badFindings) console.log(&#96;    - &#36;{v}&#96;);

const goodFindings = runPolicyGate(mainBranchConfig, fixedPR);
console.log(&#96;  Fixed PR check -&gt; &#36;{goodFindings.length === 0 ? 'PASSED (0 violations)' : 'BLOCKED'}&#96;);

console.log('&#92;n=== Part B: Multi-team merge + env substitution + select_tags blast-radius control ===');
const teamRoomsFile = {
  services: [
    {
      name: 'rooms-service',
      url: '$' + '{{ env "DECK_ROOMS_URL" }}',
      read_timeout: 5000,
      tags: ['team-rooms'],
    },
  ],
};
const teamBookingsFile = {
  services: [
    {
      name: 'bookings-service',
      url: '$' + '{{ env "DECK_BOOKINGS_URL" }}',
      read_timeout: 5000,
      tags: ['team-bookings'],
    },
  ],
};
const prodEnv = {
  DECK_ROOMS_URL: 'http://rooms-prod.internal:3001',
  DECK_BOOKINGS_URL: 'http://bookings-prod.internal:8080',
};

const mergedRaw = mergeTeamFiles([teamRoomsFile, teamBookingsFile]);
const mergedProd = renderEnvPlaceholders(mergedRaw, prodEnv);
console.log('  Merged + env-rendered prod config from 2 team files:');
for (const s of mergedProd.services) {
  console.log(&#96;    - &#36;{s.name} -&gt; &#36;{s.url} | tags=[&#36;{s.tags.join(', ')}]&#96;);
}

const roomsTeamUpdate = [
  { name: 'rooms-service', url: 'http://rooms-prod.internal:3001', read_timeout: 3000, tags: ['team-rooms'] },
];

const dangerPlan = planSync(roomsTeamUpdate, mergedProd.services, []);
console.log('&#92;n  1) Team Rooms runs deck gateway diff WITHOUT select_tags:');
for (const step of dangerPlan) {
  console.log(&#96;    [&#36;{step.op}] &#36;{step.service}: &#36;{step.detail}&#96;);
}

const safePlan = planSync(roomsTeamUpdate, mergedProd.services, ['team-rooms']);
console.log('&#92;n  2) Team Rooms runs deck gateway diff WITH select_tags=["team-rooms"]:');
for (const step of safePlan) {
  console.log(&#96;    [&#36;{step.op}] &#36;{step.service}: &#36;{step.detail}&#96;);
}</code></pre>

<p>Real output copied verbatim on the authoring machine (macOS arm64, Node v22.23.3):</p>
<div class="out">=== Part A: Automated PR Policy Gate ===
  Risky PR check -&gt; BLOCKED (4 violations):
    - [SECRET] Potential secret matched (hardcoded-apikey-value) — use env/vault reference instead
    - [TIMEOUT] Service "bookings-service" read_timeout=120000ms exceeds 30000ms cap
    - [EXPOSURE] Route "health-leak" exposes internal path "/healthz" on public gateway
    - [AUTH-DOWNGRADE] PR removes "jwt" from service "bookings-service" — requires security sign-off
  Fixed PR check -&gt; PASSED (0 violations)

=== Part B: Multi-team merge + env substitution + select_tags blast-radius control ===
  Merged + env-rendered prod config from 2 team files:
    - rooms-service -&gt; http://rooms-prod.internal:3001 | tags=[team-rooms]
    - bookings-service -&gt; http://bookings-prod.internal:8080 | tags=[team-bookings]

  1) Team Rooms runs deck gateway diff WITHOUT select_tags:
    [UPDATE] rooms-service: timeout 5000ms -&gt; 3000ms
    [DELETE] bookings-service: NOT present in desired file -&gt; WOULD BE DELETED!

  2) Team Rooms runs deck gateway diff WITH select_tags=["team-rooms"]:
    [UPDATE] rooms-service: timeout 5000ms -&gt; 3000ms</div>

<p><strong>Now the real Kong 3.9 declarative YAML + <code>decK</code> CLI + GitHub Actions pipeline</strong> <em>(the blocks below were NOT executed on the authoring machine because Docker, Kong, and <code>decK</code> are not installed here; the exact equivalent reload, drift, policy gate, and <code>select_tags</code> behavior ran live in Demos 1 and 2 above)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># === Model A (Central Merge — works for BOTH DB mode and DB-less) ===</span>
<span class="tok-comment"># Notice: NO _info.select_tags inside merged team slices!</span>
<span class="tok-comment"># Environment URLs (and secrets) use &#36;{{ env "DECK_*" }} placeholders (or deck file patch).</span>

<span class="tok-comment"># gateway/base.yaml — shared header owned by Platform / Tech Lead</span>
_format_version: "3.0"
consumers:
  <span class="tok-comment"># Dedicated key for the CI smoke-test; the real value arrives through an environment variable, never Git</span>
  - username: smoke-test
    tags: [platform]
    keyauth_credentials:
      - key: &#36;{{ env "DECK_SMOKE_API_KEY" }}
        tags: [platform]

<span class="tok-comment"># gateway/services/rooms.yaml — owned by Team Rooms (Node.js service)</span>
services:
  - name: rooms-service
    url: &#36;{{ env "DECK_ROOMS_URL" }}
    read_timeout: 5000
    tags: [team-rooms]
    routes:
      - name: rooms-route
        paths: ["/api/rooms"]
        strip_path: true
        methods: ["GET", "POST"]
        tags: [team-rooms]

<span class="tok-comment"># gateway/services/bookings.yaml — owned by Team Bookings (Spring Boot service)</span>
services:
  - name: bookings-service
    url: &#36;{{ env "DECK_BOOKINGS_URL" }}
    read_timeout: 8000
    tags: [team-bookings]
    plugins:
      - name: key-auth  <span class="tok-comment"># no key =&gt; 401; key goes in the apikey header</span>
        tags: [team-bookings]
    routes:
      - name: bookings-route
        paths: ["/api/bookings"]
        strip_path: false
        methods: ["GET", "POST", "PUT"]
        tags: [team-bookings]

<span class="tok-comment"># === Model B (Per-team independent DB sync — NEVER merge across teams!) ===</span>
<span class="tok-comment"># gateway/team-rooms-standalone.yaml — synced directly by Team Rooms ONLY</span>
_format_version: "3.0"
_info:
  select_tags:
    - team-rooms
services:
  - name: rooms-service
    url: &#36;{{ env "DECK_ROOMS_URL" }}
    read_timeout: 5000
    tags: [team-rooms]</code></pre>

<p><strong>Commands to run locally with Docker + <code>decK</code> (or DB-less <code>POST /config</code>):</strong> <em>(not executed on the authoring machine — requires local <code>kong:3.9</code> container and <code>decK</code> CLI; note that modern <code>deck file validate</code> and <code>deck gateway validate/diff/sync</code> take file paths as positional arguments with NO <code>-s</code> flag — whereas <code>deck file patch</code> takes the target file via <code>-s</code> and patch file(s) as positional arguments)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Export an existing ClickOps Kong (DB mode) into Git for the first time:</span>
deck gateway dump --kong-addr http://127.0.0.1:8001 -o gateway/kong-backup.yaml

<span class="tok-comment"># 2) Model A — Central merge (slices have NO _info.select_tags) + validate offline AND online:</span>
export DECK_ROOMS_URL=http://rooms-service:3001
export DECK_BOOKINGS_URL=http://bookings-service:8080
export DECK_SMOKE_API_KEY=local-smoke-key-change-me   <span class="tok-comment"># local lab value only</span>
deck file merge gateway/base.yaml gateway/services/rooms.yaml gateway/services/bookings.yaml -o /tmp/kong-merged.yaml
<span class="tok-comment"># Optional per-environment field overrides via patch (target file uses -s; patch file is positional):</span>
<span class="tok-comment"># deck file patch -s /tmp/kong-merged.yaml patches/staging.yaml -o /tmp/kong-merged.yaml</span>
deck file validate /tmp/kong-merged.yaml                                          <span class="tok-comment"># fast offline bundled schema</span>
deck gateway validate --kong-addr http://127.0.0.1:8001 /tmp/kong-merged.yaml     <span class="tok-comment"># full live Kong schema + plugins</span>

<span class="tok-comment"># 3) Preview diff and apply in DB mode (Model A — full merged state):</span>
deck gateway diff --kong-addr http://127.0.0.1:8001 /tmp/kong-merged.yaml
deck gateway sync --kong-addr http://127.0.0.1:8001 /tmp/kong-merged.yaml

<span class="tok-comment"># 4) Alternative Model B — Per-team DB sync ONLY (no merge; file declares _info.select_tags):</span>
deck gateway diff --kong-addr http://127.0.0.1:8001 gateway/team-rooms-standalone.yaml
deck gateway sync --kong-addr http://127.0.0.1:8001 gateway/team-rooms-standalone.yaml

<span class="tok-comment"># 5) Equivalent atomic reload in DB-less mode (kong:3.9 with KONG_DATABASE=off):</span>
<span class="tok-comment"># Resolve &#36;{{ env "DECK_*" }} placeholders with REAL values via --populate-env-vars (default uses mock values!), then POST /config:</span>
deck file render --populate-env-vars /tmp/kong-merged.yaml -o /tmp/kong-rendered.yaml
curl -i -X POST http://127.0.0.1:8001/config -F config=@/tmp/kong-rendered.yaml</code></pre>

<p><strong>What you will see on your own Docker laptop:</strong> <code>deck file validate</code> prints nothing and exits <code>0</code> against its bundled offline schema (or exits non-zero pointing to a broken field), while <code>deck gateway validate</code> validates the full config — including plugin schemas — against your running Kong node. <code>deck gateway diff</code> prints exact counts of <code>creating</code>, <code>updating</code>, and <code>deleting</code> entities; in Model B, because <code>team-rooms-standalone.yaml</code> declares <code>_info.select_tags: [team-rooms]</code>, <code>bookings-service</code> shows <code>0</code> deletions. For DB-less mode, <code>deck file render --populate-env-vars</code> resolves your <code>DECK_*</code> variables into concrete URLs (without <code>--populate-env-vars</code>, <code>deck file render</code> substitutes mock values by default, which would send broken URLs to <code>POST /config</code>), and <code>POST /config</code> returns <code>HTTP/1.1 201 Created</code> when valid, or <code>HTTP/1.1 400 Bad Request</code> with field-level schema errors while keeping your existing routes alive.</p>

<p><strong>GitHub Actions GitOps workflow (<code>.github/workflows/gateway-gitops.yml</code> — written for Kong DB mode, with DB-less replacement below):</strong> <em>(illustrative — not executed on the authoring machine; uses separate private runners for staging vs production, Model A central merge with NO <code>_info.select_tags</code> in slices, full smoke-test on both <code>/api/rooms</code> and <code>/api/bookings</code>, and automatic rollback to <code>github.event.before</code> if sync or smoke-test fails)</em>. The smoke-test expects <code>401</code> without a key and success with one, which only holds because <code>bookings.yaml</code> declares <code>key-auth</code> and <code>base.yaml</code> declares the <code>smoke-test</code> consumer. Leave either one out and CI rolls back a perfectly healthy release:</p>

<pre><code class="language-yaml"><span class="tok-comment"># Target mode: Kong DB mode (PostgreSQL + decK).</span>
<span class="tok-comment"># Following this course&#39;s DB-less labs (KONG_DATABASE=off)? See the drop-in POST /config replacement right below!</span>
name: Gateway GitOps
on:
  pull_request:
    paths: ["gateway/**"]
  push:
    branches: ["main"]
    paths: ["gateway/**"]

<span class="tok-comment"># Serialize gateway syncs so two pushes never race each other</span>
concurrency:
  group: gateway-sync-&#36;{{ github.ref }}
  cancel-in-progress: false

jobs:
  validate-and-diff:
    <span class="tok-comment"># Isolated staging runner — has ZERO network route to production Admin API</span>
    runs-on: [self-hosted, staging-gateway]
    environment: staging
    env:
      DECK_ROOMS_URL: &#36;{{ vars.STAGING_ROOMS_URL }}
      DECK_BOOKINGS_URL: &#36;{{ vars.STAGING_BOOKINGS_URL }}
      DECK_SMOKE_API_KEY: &#36;{{ secrets.STAGING_SMOKE_API_KEY }}
    steps:
      - uses: actions/checkout@v4
        with:
          ref: &#36;{{ github.sha }}
      - name: Merge and validate declarative config (offline + live staging Kong)
        run: |
          deck file merge gateway/base.yaml gateway/services/rooms.yaml gateway/services/bookings.yaml -o /tmp/kong-merged.yaml
          deck file validate /tmp/kong-merged.yaml
          deck gateway validate --kong-addr "&#36;{{ secrets.STAGING_KONG_ADMIN }}" /tmp/kong-merged.yaml
      - name: Preview diff against staging gateway
        if: github.event_name == 'pull_request'
        run: deck gateway diff --kong-addr "&#36;{{ secrets.STAGING_KONG_ADMIN }}" /tmp/kong-merged.yaml

  sync-and-smoke-test:
    if: github.event_name == 'push' &amp;&amp; github.ref == 'refs/heads/main'
    needs: validate-and-diff
    <span class="tok-comment"># Separate production runner + protected GitHub Environment (required reviewers, main-only)</span>
    runs-on: [self-hosted, prod-gateway]
    environment: production
    env:
      DECK_ROOMS_URL: &#36;{{ vars.PROD_ROOMS_URL }}
      DECK_BOOKINGS_URL: &#36;{{ vars.PROD_BOOKINGS_URL }}
      DECK_SMOKE_API_KEY: &#36;{{ secrets.SMOKE_TEST_API_KEY }}
    steps:
      - uses: actions/checkout@v4
        with:
          ref: &#36;{{ github.sha }}
      - name: Sync pinned commit SHA to production Kong (DB mode)
        id: sync
        run: |
          deck file merge gateway/base.yaml gateway/services/rooms.yaml gateway/services/bookings.yaml -o /tmp/kong-merged.yaml
          deck file validate /tmp/kong-merged.yaml
          deck gateway sync --kong-addr "&#36;{{ secrets.PROD_KONG_ADMIN }}" /tmp/kong-merged.yaml
      - name: Front-door smoke-test (/api/rooms + /api/bookings auth)
        id: smoke
        run: |
          sleep 10  <span class="tok-comment"># Kong nodes poll the DB every ~5s by default (db_update_frequency); test too early and you hit the OLD config</span>
          curl -sf "&#36;{{ secrets.PROD_KONG_PROXY }}/api/rooms" &gt; /dev/null
          test "&#36;(curl -s -o /dev/null -w '%{http_code}' "&#36;{{ secrets.PROD_KONG_PROXY }}/api/bookings")" = "401"
          curl -sf -H "apikey: &#36;{{ secrets.SMOKE_TEST_API_KEY }}" "&#36;{{ secrets.PROD_KONG_PROXY }}/api/bookings" &gt; /dev/null
      <span class="tok-comment"># deck sync is NOT atomic: it can fail halfway, so roll back when sync itself fails too</span>
      - name: Checkout previous known-good commit on failure
        if: failure() &amp;&amp; steps.sync.outcome != 'skipped'
        uses: actions/checkout@v4
        with:
          ref: &#36;{{ github.event.before }}
          path: prev-rev
      - name: Auto-rollback production Kong to previous commit
        if: failure() &amp;&amp; steps.sync.outcome != 'skipped'
        run: |
          deck file merge prev-rev/gateway/base.yaml prev-rev/gateway/services/rooms.yaml prev-rev/gateway/services/bookings.yaml -o /tmp/kong-rollback.yaml
          deck gateway sync --kong-addr "&#36;{{ secrets.PROD_KONG_ADMIN }}" /tmp/kong-rollback.yaml</code></pre>

<div class="callout ok"><p><strong>Running Kong in DB-less mode (<code>KONG_DATABASE=off</code>, as in this course&#39;s labs)?</strong> Because DB-less Kong has a read-only Admin API except for <code>POST /config</code>, <code>deck gateway diff</code> and <code>deck gateway sync</code> will fail against a DB-less node. Keep <code>deck file merge</code> and <code>deck file validate</code> in CI, add <code>deck file render --populate-env-vars</code> to inject real <code>&#36;{{ env "DECK_*" }}</code> values (without <code>--populate-env-vars</code>, <code>render</code> fills mock placeholders), and replace the <code>deck gateway sync</code> lines in both the sync and rollback steps with atomic <code>POST /config</code>:</p></div>

<pre><code class="language-bash"><span class="tok-comment"># Drop-in replacement for DB-less Kong (KONG_DATABASE=off) in the sync step:</span>
deck file merge gateway/base.yaml gateway/services/rooms.yaml gateway/services/bookings.yaml -o /tmp/kong-merged.yaml
deck file validate /tmp/kong-merged.yaml
deck file render --populate-env-vars /tmp/kong-merged.yaml -o /tmp/kong-rendered.yaml
curl -fsS -X POST "&#36;{{ secrets.PROD_KONG_ADMIN }}/config" -F config=@/tmp/kong-rendered.yaml
rm -f /tmp/kong-rendered.yaml   <span class="tok-comment"># this file now contains the real key</span>

<span class="tok-comment"># And in the auto-rollback step (rendering from prev-rev/):</span>
deck file merge prev-rev/gateway/base.yaml prev-rev/gateway/services/rooms.yaml prev-rev/gateway/services/bookings.yaml -o /tmp/kong-rollback.yaml
deck file render --populate-env-vars /tmp/kong-rollback.yaml -o /tmp/kong-rollback-rendered.yaml
curl -fsS -X POST "&#36;{{ secrets.PROD_KONG_ADMIN }}/config" -F config=@/tmp/kong-rollback-rendered.yaml
rm -f /tmp/kong-rollback-rendered.yaml</code></pre>

<p>Note a subtle GitHub Actions detail proven by <code>cuongthai.com</code>&#39;s <strong>19–20/08/2026</strong> release incident: <code>concurrency:</code> queues runs rather than preventing stale overwrites if a second push already queued behind an older run, so always check out the exact <code>github.sha</code>, protect the production environment with manual approval (<code>environment: production</code>) and branch rules, keep your smoke-test check immediately after sync, and follow any automatic CI rollback with a <code>git revert</code> commit on <code>main</code> so Git stays in sync with live.</p>

<h3>Attacker&#39;s angle &amp; real incident: when one bad config change sinks the whole system or opens a backdoor</h3>
<p><strong>Real incident — Meta / Facebook global outage (04/10/2021):</strong> According to Meta&#39;s official engineering postmortem (published 05/10/2021), an engineer issued a configuration command during routine maintenance that unintentionally severed connectivity across Meta&#39;s global backbone network. Meta had an automated audit tool designed to block dangerous commands like that — <em>but a bug in the audit tool failed to stop it</em>. Once backbone connectivity dropped, Meta&#39;s DNS servers automatically withdrew their BGP route announcements, making Facebook, Instagram, and WhatsApp vanish from the Internet for hours. Worse yet, internal tools needed to reach and repair the routers depended on the very network that had just gone down.</p>
<p><strong>Three direct lessons for your API Gateway GitOps pipeline:</strong> (1) a single misconfiguration at the entry layer has a whole-system blast radius (explored further in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1</a>); (2) never rely on one lone validator — stack static validation, policy gates, <code>diff</code> preview, human review, and staging tests; and (3) keep your Admin / rollback path independent from the public proxy routes so a broken gateway route cannot lock you out of rolling back.</p>

<p><strong>How attackers target gateway GitOps pipelines — and how to defend:</strong></p>
<ul>
  <li><strong>Attack 1 — Secret harvesting from Git history:</strong> A tired developer pastes a live consumer API key, JWT signing secret, or Redis password into <code>kong.yml</code> and pushes a commit. Even if they delete it in the next commit, anyone who clones the repository (or compromises a CI token) extracts it straight from <code>git log -p</code>. <em>Defense:</em> never place plaintext secrets in YAML; run secret scanning in CI, inject runtime secrets via Vault/CI variables (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>), and rotate immediately if a key ever touches Git.</li>
  <li><strong>Attack 2 — Slipping a backdoor route or auth bypass into a noisy PR:</strong> Inside a 400-line refactoring PR, an attacker (or careless copy-paste) drops <code>key-auth</code> from <code>/api/bookings</code> or adds a hidden route proxying an internal metadata IP (SSRF — detailed in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a> and OWASP API Security Top 10 2023). <em>Defense:</em> enforce small PRs, mandatory <code>CODEOWNERS</code> review, automated policy gates (like Demo 2 Part A) that hard-fail any auth removal or forbidden prefix, and private CI runners so Admin API <code>:8001</code> never sits on the public Internet.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Layer 1 — Local</span><span class="lz-t">Pre-commit &amp; secret scan</span><span class="lz-d">Blocks plaintext API keys, JWT secrets, and malformed YAML before a commit even leaves the laptop.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 2 — CI Gate</span><span class="lz-t"><code>validate</code> + Policy Gate + <code>diff</code></span><span class="lz-d">Offline + live schema checks catch invalid fields/types; custom Policy Gate blocks undeclared upstreams, dropped auth plugins, leaked <code>/internal</code> routes, and unsafe timeouts; staging <code>diff</code> posts live impact on the PR.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 3 — Human</span><span class="lz-t">Protected <code>main</code> + <code>CODEOWNERS</code></span><span class="lz-d">Requires peer approval on every route change and security sign-off on any shared auth or global plugin edit.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 4 — Runtime</span><span class="lz-t">Private runner + smoke-test + revert</span><span class="lz-d">Syncs the exact pinned SHA from inside the private network, verifies live routes immediately, and rolls back on failure.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — exposing production Admin API to developer laptops OR to Pull Request CI runners.</strong> Just like <code>cuongthai.com</code>&#39;s 10/10/2026 mistake of running local dev/test against real production R2 keys, allowing developers to run <code>deck gateway sync --kong-addr https://prod-admin...</code> from personal laptops invites one wrong shell-history arrow-up to wipe production routes. Equally dangerous: running PR jobs on the <em>same</em> self-hosted runner that can reach production Admin API lets untrusted code inside a PR talk directly to production! Isolate staging and production onto <strong>separate runners/labels</strong> (<code>staging-gateway</code> vs <code>prod-gateway</code>), bind production sync jobs and secrets to a protected <code>environment: production</code> with required human reviewers and a <code>main</code>-only branch rule, and keep developer laptops talking strictly to <code>http://127.0.0.1:8001</code>.</p></div>

<h3>How teams run this in production</h3>
<ul>
  <li><strong>Every gateway config lives in Git with mandatory peer review:</strong> branch protection blocks direct pushes to <code>main</code>, <code>CODEOWNERS</code> assigns shared security files to senior/platform engineers, and scheduled drift-detection jobs alert whenever live state diverges from Git.</li>
  <li><strong>Promote through staging first:</strong> every merged config validates and syncs to staging first (on a dedicated <code>staging-gateway</code> runner), passes automated contract + smoke tests, and only then advances to production (same base + team slices, with production <code>&#36;{{ env "DECK_*" }}</code> variables or <code>deck file patch</code> on a separate <code>prod-gateway</code> runner gated by <code>environment: production</code>).</li>
  <li><strong>Keep Admin API strictly off the public Internet:</strong> port <code>8001</code> listens on <code>127.0.0.1</code> or a private management VPC reachable only by the GitOps runner — never exposed through Cloudflare or the public gateway proxy.</li>
  <li><strong>Separate, expirable, revocable client keys managed outside Git:</strong> consumer credentials live in a secrets vault or credential management flow rather than committed YAML, so rotating a leaked client key never requires editing routing files. Watch out: a full <code>deck gateway sync</code> deletes every consumer that is not in the file. If client keys are issued outside Git, add <code>--skip-consumers</code> to both <code>diff</code> and <code>sync</code>, remove <code>consumers</code> from <code>base.yaml</code>, and create the <code>smoke-test</code> consumer through that same process. (DB-less has no such option: <code>POST /config</code> replaces everything, so consumers must be in the file.)</li>
  <li><strong>Watch p95 latency and 5xx ratio per route right after every sync:</strong> tag Grafana dashboards with deploy annotations for every gateway commit SHA so spikes trace back to the exact YAML change within seconds.</li>
  <li><strong>Pre-written canary rollback criteria:</strong> when a gateway PR introduces a weighted canary split (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>), the PR description states exact 5xx/p95 abort thresholds and the one-command <code>git revert</code> rollback plan before merging.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why should we manage Kong routes in a YAML file in Git instead of clicking in Kong Manager or running <code>curl</code> against the Admin API?"</strong>
    <br /><em>Sample answer:</em> Manual clicks (imperative ClickOps) leave no code review, no audit history of why a rule changed, and make staging drift away from production. Declarative YAML in Git gives us peer-reviewed Pull Requests, repeatable environments, automated validation before changes go live, and instant rollback via <code>git revert</code>.
    <br /><em>Follow-up "why" question:</em> "If we run Kong in DB-less mode, how does Kong react when we push a syntactically broken <code>kong.yml</code> to <code>POST /config</code>?"
    <br /><em>Common mistake:</em> Saying GitOps is "just for backup" while forgetting code review, drift prevention, and atomic validation.</li>
  <li><strong>[Fresher → 1–2 years] "Explain the difference between <code>deck file validate</code>, <code>deck gateway validate</code>, <code>deck gateway diff</code>, and <code>deck gateway sync</code> — and why must <code>diff</code> run on Pull Requests?"</strong>
    <br /><em>Sample answer:</em> <code>deck file validate</code> checks syntax and Kong&#39;s bundled schema offline (fast, no Admin API, but catches fewer errors); <code>deck gateway validate</code> validates the file against a live Kong node&#39;s full schema (including plugin configurations) without mutating anything; <code>deck gateway diff</code> connects read-only to a DB-mode Admin API to print every exact CREATE, UPDATE, and DELETE required to match the YAML; <code>deck gateway sync</code> actually applies those changes. Running <code>diff</code> on PRs lets reviewers spot unintended deletions (such as missing tags or overwritten manual hotfixes) before anything hits live traffic.
    <br /><em>Follow-up "why" question:</em> "Why can a PR pass both <code>deck file validate</code> and <code>deck gateway validate</code> with zero errors and still cause an outage right after <code>sync</code>?"
    <br /><em>Common mistake:</em> Treating <code>validate</code> as proof that routes work — forgetting logical mistakes like a misspelled upstream host (which Kong treats as DNS and returns 503 at runtime), renaming a live endpoint path to a 404, or removing a required plugin.</li>
  <li><strong>[1–2 years] "Three microservice squads share one Kong cluster. How do you stop Squad A&#39;s <code>deck gateway sync</code> from accidentally deleting Squad B&#39;s services?"</strong>
    <br /><em>Sample answer:</em> Choose <strong>one</strong> of two clean, non-mixing patterns: <strong>(a) Central merge (works in both DB and DB-less modes):</strong> each squad edits its own slice <em>without</em> <code>_info.select_tags</code>, and one central CI pipeline merges all files (<code>deck file merge</code>) into a single complete state before syncing; or <strong>(b) Per-team independent sync (DB mode only):</strong> each squad tags all its entities (e.g., <code>tags: [team-rooms]</code>), declares <code>_info.select_tags: [team-rooms]</code> in its own file, and syncs its file directly — never merging two files with different <code>_info.select_tags</code> (since <code>deck file merge</code> overwrites <code>_info</code> with the last file, and listing multiple tags in <code>select_tags</code> is evaluated as logical AND, matching zero entities). Combine either pattern with <code>CODEOWNERS</code> so squads cannot edit each other&#39;s slices.
    <br /><em>Follow-up "why" question:</em> "What happens if Squad A creates a brand-new route in their Model B file but forgets to add <code>team-rooms</code> to its <code>tags</code> list?"
    <br /><em>Common mistake:</em> Trying to mix both models by putting different <code>_info.select_tags</code> in each squad&#39;s file and then running <code>deck file merge</code>, or letting each squad copy the entire <code>kong.yml</code> into separate repos.</li>
  <li><strong>[3+ years / System Design] "Suppose an on-call engineer broke the "no ClickOps" rule at 3 AM to apply an emergency rate-limit hotfix directly via Kong Admin API. What happens at 9 AM when CI merges an unrelated route PR, and how should your GitOps process handle emergency hotfixes?"</strong>
    <br /><em>Sample answer:</em> First note the mode distinction: directly <code>PATCH</code>ing a rate-limit plugin via Admin API only works in <strong>DB mode</strong> (in <strong>DB-less mode</strong>, the Admin API is read-only except for <code>POST /config</code>, so an out-of-band hotfix would have to push an unversioned YAML file to <code>POST /config</code>). In either case, because <code>deck gateway sync</code> (DB mode) or CI&#39;s <code>POST /config</code> (DB-less mode) converges live state to match Git, the 9 AM CI run will silently overwrite and erase the 3 AM manual hotfix — re-triggering the incident! Proper GitOps handles emergencies via an expedited "break-glass" PR workflow (fast-track merge into <code>main</code> so the hotfix enters Git immediately), backed by scheduled drift detection that alerts if live state ever diverges from Git and requires backporting any emergency Admin API change into Git before the next sync.
    <br /><em>Follow-up "why" question:</em> "How does your pipeline protect against two concurrent merges racing to sync out-of-order commits?"
    <br /><em>Common mistake:</em> Answering "just disable automated sync" instead of fixing the break-glass workflow and drift reconciliation loop — or assuming you can <code>PATCH</code> individual plugins on a DB-less Kong node.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/api-gateway-1-3-khai-bao/01-declarative-reload-and-drift.mjs</code> and walk through all five phases: atomic <code>400</code> rejection showing both <code>[SCHEMA]</code> and <code>[POLICY]</code> errors while keeping <code>rev=1</code> alive, ClickOps drift caught by <code>diffStates</code>, idempotent sync back to <code>remaining diff=0</code>, and automatic rollback after <code>smokeV2.ok</code> fails.</li>
    <li>In <code>chay/api-gateway-1-3-khai-bao/01-declarative-reload-and-drift.mjs</code>, inspect <code>validateConfig</code> and add a custom <code>[POLICY]</code> rule blocking any route whose <code>path === '/'</code> (with a clear message such as <code>[POLICY] route "…" forbids catch-all root path "/"</code>). Do <em>not</em> test this only inside <code>gitCommitV2BrokenSchema</code> (which already returns <code>HTTP 400</code> for four other errors!). Instead, create a copy of the valid <code>gitCommitV1</code> with ONLY one extra route <code>{ name: 'catch-all', path: '/', requireApiKey: false }</code>, send it via <code>postConfig</code>, and confirm it fails with <code>HTTP 400</code> and prints your exact <code>[POLICY]</code> error message in <code>errors</code> while live <code>/api/rooms</code> stays <code>200</code>. Restore the file afterward.</li>
    <li>Run <code>node chay/api-gateway-1-3-khai-bao/02-gitops-pr-policy-and-select-tags.mjs</code> and observe all 4 violations blocked in Part A plus the <code>[DELETE] bookings-service</code> disaster prevented by <code>select_tags=["team-rooms"]</code> in Part B.</li>
    <li>In <code>chay/api-gateway-1-3-khai-bao/02-gitops-pr-policy-and-select-tags.mjs</code>, add a third team file <code>teamNotificationsFile</code> (<code>name: 'notifications-service'</code>, <code>url: '$' + '{{ env "DECK_NOTIFICATIONS_URL" }}'</code>, <code>tags: ['team-notifications']</code>) to <code>mergeTeamFiles</code> plus its value in <code>prodEnv</code> and re-run. Verify that without <code>select_tags</code>, Team Rooms&#39;s sync would delete <em>both</em> <code>bookings-service</code> and <code>notifications-service</code>, while <code>select_tags=["team-rooms"]</code> still touches only <code>rooms-service</code>.</li>
    <li><em>Prepare for <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-4-lab-1">Lesson 1.4 (Lab 1)</a>:</em> Sketch a <code>gateway/</code> folder layout for your chosen capstone project (e.g., LabFlow) with separate team YAML slices and write down the 3 smoke-test URLs your CI should check after every sync.</li>
  </ol>
  <p><strong>Done when:</strong> both Node scripts exit with code <code>0</code>; your modified <code>validateConfig</code> rejects the <code>gitCommitV1</code> copy (with only <code>path: '/'</code> added) with <code>HTTP 400</code> and prints the exact error message of your new <code>path === '/'</code> rule in <code>errors</code> without dropping live traffic; and adding <code>teamNotificationsFile</code> in Demo 2 confirms <code>select_tags=["team-rooms"]</code> produces exactly 1 <code>[UPDATE]</code> and 0 <code>[DELETE]</code> actions.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Declarative configuration</span><span class="v">Describing the complete desired end-state of gateway routes, services, upstreams, and plugins in a versioned file rather than issuing step-by-step commands.</span></div>
  <div class="kv"><span class="k">Imperative / ClickOps</span><span class="v">Mutating a live gateway one manual <code>curl</code> call or GUI click at a time (in DB mode), causing undocumented changes and fragile rollbacks.</span></div>
  <div class="kv"><span class="k">GitOps</span><span class="v">Operating practice where Git is the single source of truth, every change is peer-reviewed via PR, and CI automatically reconciles live state to match Git.</span></div>
  <div class="kv"><span class="k">Configuration drift</span><span class="v">Silent divergence between the config stored in Git and what is actually active on the running gateway due to manual out-of-band edits.</span></div>
  <div class="kv"><span class="k">decK</span><span class="v">Kong&#39;s official CLI tool for dumping, merging, patching, rendering, validating, diffing, and syncing declarative Kong configurations in CI/CD pipelines.</span></div>
  <div class="kv"><span class="k">select_tags</span><span class="v">A scoping tag list (<code>_info.select_tags</code>, evaluated with logical AND) restricting <code>decK</code> during per-team DB-mode sync so it never deletes another team&#39;s routes.</span></div>
  <div class="kv"><span class="k">Atomic config reload</span><span class="v">All-or-nothing swap (like Kong DB-less <code>POST /config</code>): valid config replaces live routing cleanly; invalid config is rejected while old routes stay up.</span></div>
  <div class="kv"><span class="k">Idempotency</span><span class="v">Property where applying the same declarative config once or repeatedly always produces the exact same gateway state with zero duplicate side effects.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Treat gateway config as production code:</strong> move out of ClickOps into declarative YAML (<code>_format_version: "3.0"</code>) stored in Git so every route change has history, review, and fast <code>git revert</code> rollback.</li>
  <li><strong>Follow the five-step GitOps loop:</strong> modular edit with <code>&#36;{{ env "DECK_*" }}</code> / <code>deck file patch</code> → offline <code>deck file validate</code> + live <code>deck gateway validate</code> + custom policy gate → read-only <code>diff</code> on PR → human review &amp; merge → pinned-SHA <code>sync</code> (or DB-less <code>deck file render --populate-env-vars</code> + <code>POST /config</code>) + front-door smoke-test + auto-rollback.</li>
  <li><strong>Pick one multi-team model — never mix them:</strong> either central <code>deck file merge</code> of slices <em>without</em> <code>_info.select_tags</code>, or per-team DB-mode sync where each team&#39;s file carries its own <code>_info.select_tags</code> (remembering that unscoped <code>sync</code> deletes other teams&#39; routes and multiple <code>select_tags</code> are ANDed).</li>
  <li><strong>Stack three distinct validation layers:</strong> Kong/decK schema checks catch unknown fields and wrong types; custom CI policy gates catch undeclared upstream names (which Kong otherwise treats as DNS and returns <code>503</code> at runtime), leaked secrets, <code>/internal</code> paths, and dropped auth plugins; and smoke tests catch valid YAML that breaks client URLs.</li>
  <li><strong>Never let out-of-band drift accumulate silently:</strong> run scheduled drift detection and funnel even urgent fixes through a fast-track Git PR so the next deploy never erases them (and remember DB-less Admin API is read-only except <code>POST /config</code>).</li>
  <li><strong>Isolate environments, runners, and Admin API:</strong> parameterize staging vs production via <code>DECK_*</code> variables / <code>deck file patch</code>, separate <code>staging-gateway</code> and <code>prod-gateway</code> CI runners, and gate production deploys with <code>environment: production</code> approval.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🃏</span>
  <span class="lc-body"><span class="lc-title">decK — Declarative Configuration for Kong</span><span class="lc-sub">Official documentation for deck file validate/merge, gateway dump/diff/sync, and select_tags scoping.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less &amp; Declarative Configuration</span><span class="lc-sub">How Kong loads _format_version: "3.0" files and swaps routing atomically via POST /config without a database.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Configuration Reference</span><span class="lc-sub">Reference for declarative_config, KONG_* environment variables, and Admin API listener settings.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — More details about the October 4 outage (2021)</span><span class="lc-sub">Official postmortem showing how one maintenance config change + an audit-tool bug took down a global entry layer.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Security Misconfiguration and SSRF risks to check in every gateway Pull Request.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.3 · Chia đường request tới service</span>
<h2>Cấu hình khai báo và GitOps biến mọi thay đổi gateway thành mã nguồn được review và quay lui được</h2>
<p class="lead">Học xong <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Bài 1.2</a>, bạn đã biết nối Route, Service, Upstream và health check (kiểm tra sức khoẻ). Câu hỏi vận hành quyết định hệ thống có sống yên ổn 6 tháng nữa không là: <strong>làm sao 5 lập trình viên cùng sửa route mỗi tuần mà không đè mất việc của nhau, không làm lộ khoá bí mật, và không đánh sập production lúc nửa đêm?</strong> Bài này thay thói quen bấm tay trên Admin API bằng <strong>declarative configuration (cấu hình khai báo)</strong>, <strong>GitOps (vận hành lấy Git làm nguồn sự thật)</strong>, công cụ <strong><code>decK</code></strong> của Kong, cơ chế khoanh vùng <code>select_tags</code> cho nhiều đội và bộ checklist review Pull Request dành riêng cho gateway.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/git/learn?lessonSlug=git-6-1-giai-phau-pr">Git 6.1 (Giải phẫu một pull request)</a>, <a href="/courses/git/learn?lessonSlug=git-6-2-review">Git 6.2 (Review: cho và nhận phản hồi)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-4-checklist">Agile Teamwork 4.4 (Checklist review)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4 (Bí mật lỡ vào lịch sử git là bí mật ĐÃ LỘ)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-1-lui-chay-duoc">Deploy VPS 6.1 (Cú lùi CHẠY ĐƯỢC)</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-0-2-bon-tang">GitHub Actions 0.2 (Workflow, job, bước, runner)</a>: cách mở PR dễ đọc, nguyên tắc không commit bí mật vào Git, khái niệm rollback và cấu trúc workflow CI cơ bản. Bài này KHÔNG giảng lại các nền tảng đó — mà đi sâu hẳn vào <strong>trạng thái khai báo của gateway, vòng đời <code>decK</code> của Kong, trôi cấu hình (configuration drift), cô lập đa đội bằng <code>select_tags</code>, các bẫy review đặc thù của tầng cổng vào và nạp lại nguyên tử kèm smoke-test quay lui</strong>.</p></div>

<h3>Mệnh lệnh (Imperative) so với Khai báo (Declarative): vì sao "bấm tay trên Admin API" là quả bom hẹn giờ</h3>
<p>Quay lại hình ảnh quen thuộc: toà nhà văn phòng nhiều công ty. Hãy tưởng tượng bạn vận hành sảnh lễ tân bằng cách mỗi lần đổi bảng chỉ dẫn tầng lại gọi điện xuống quầy: <em>"Em ơi, chuyển bảng công ty Rooms lên tầng 4 nhé, tạm bỏ bước kiểm thẻ công ty Bookings tới 3 giờ chiều, rồi mở thêm một cửa phụ cho anh test."</em> Hai tháng sau, không ai trong toà nhà nhớ nổi trên bảng hiện giờ đang ghi những luật gì. Hôm lễ tân ca cũ nghỉ và ca mới lên trực, cả toà nhà không thể dựng lại bảng chỉ dẫn y hệt như cũ.</p>
<p>Kiểu gọi điện sửa từng món đó gọi là <strong>imperative configuration (cấu hình mệnh lệnh / ClickOps)</strong>: bạn bắn từng lệnh <code>POST</code> / <code>PATCH</code> / <code>DELETE</code> lẻ tẻ vào Admin API của Kong (hoặc bấm tay trên giao diện Kong Manager). Cách làm ngược lại là <strong>declarative configuration (cấu hình khai báo)</strong>: cả toà nhà lưu <strong>một bản sơ đồ bảng chỉ dẫn hoàn chỉnh, có đánh số phiên bản trong Git</strong>, mô tả chính xác <em>trạng thái mong muốn (desired state)</em> của mọi Route, Service, Upstream và Plugin. Quầy lễ tân chỉ được treo đúng bản sơ đồ đã có chữ ký duyệt đó.</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Mệnh lệnh (bắn <code>curl</code> tay / bấm Kong Manager)</th><th>Khai báo + GitOps (<code>kong.yml</code> / <code>decK</code> trong Git)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Nguồn sự thật nằm ở đâu</strong></td><td>Giấu trong bộ nhớ gateway đang chạy hoặc bảng PostgreSQL.</td><td>Tệp YAML rõ ràng trong kho Git, mọi thành viên đọc được.</td></tr>
    <tr><td><strong>Dấu vết kiểm toán (ai sửa, vì sao)</strong></td><td>Thường mất dấu nếu không gắn hệ thống audit riêng; không có ngữ cảnh thảo luận.</td><td>Từng dòng có <code>git blame</code>, thông điệp commit, mã ticket và chữ ký người review.</td></tr>
    <tr><td><strong>Tái lập môi trường (dev → staging → prod)</strong></td><td>Dễ sót: chép tay lệnh từ staging sang production rất hay quên cờ.</td><td>Dùng chung cấu hình gốc và truyền khác biệt môi trường qua biến <code>&#36;{{ env "DECK_*" }}</code> hoặc <code>deck file patch</code>.</td></tr>
    <tr><td><strong>Tính luỹ đẳng (idempotency — chạy 2 lần)</strong></td><td>Chạy lại kịch bản <code>POST</code> dễ báo lỗi trùng hoặc sinh thêm plugin lặp.</td><td>Áp cùng một tệp YAML 1 lần hay 10 lần đều hội tụ về đúng 1 trạng thái.</td></tr>
    <tr><td><strong>Tốc độ quay lui khi sự cố</strong></td><td>Cuống cuồng gõ lệnh <code>curl</code> sửa ngược bằng trí nhớ giữa lúc hệ thống đang đỏ.</td><td><code>git revert &lt;sha&gt;</code> và đồng bộ lại bản ổn định cũ trong vài chục giây.</td></tr>
    <tr><td><strong>Chống trôi cấu hình (drift)</strong></td><td>Trôi ngầm từng ngày: các bản vá nóng chồng lên nhau tới mức không ai dám khởi động lại Kong.</td><td>Lệnh <code>diff</code> tự động phát hiện ngay mọi chỉnh sửa lén ngoài Git.</td></tr>
  </tbody>
</table>

<p>Có hai khái niệm bạn cần khắc sâu:</p>
<ul>
  <li><strong>Configuration Drift (trôi cấu hình):</strong> khoảng lệch âm thầm giữa thứ cả đội <em>tưởng</em> đang chạy (tệp YAML trong Git) và thứ <em>thật sự</em> đang chạy trên gateway (vì ai đó sửa nóng trực tiếp qua Admin API lúc 2 giờ sáng rồi quên đưa lại vào Git).</li>
  <li><strong>GitOps (vận hành qua Git):</strong> mô hình vận hành lấy Git làm nguồn sự thật duy nhất cho trạng thái hạ tầng/gateway; mọi thay đổi đều đi qua Pull Request có người duyệt, và đường ống CI/CD tự động kéo trạng thái đang chạy khớp với Git — tuyệt đối không SSH hay bấm tay trên production. (Bạn sẽ học sâu hơn về hạ tầng khai báo và xử lý drift ở tầm Terraform/cloud tại <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">Infrastructure as Code 1.1</a> và <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">Infrastructure as Code 6.2</a>.)</li>
</ul>

<p><strong>Nếu… thì sao?</strong> Trong buổi làm đồ án nhóm SWP391 cho dự án LabFlow, 11 giờ đêm trước ngày bảo vệ có một bạn gặp lỗi 404 ở <code>/api/bookings</code>. Nếu Kong đang chạy <strong>chế độ có DB</strong> (PostgreSQL), bạn ấy bắn thẳng lệnh <code>PATCH</code> vào Admin API đổi <code>strip_path: false</code> cho "chạy kịp sáng mai" — còn ở <strong>chế độ DB-less</strong> (nơi Admin API chỉ đọc ngoại trừ <code>POST /config</code>), cú sửa nóng ngoài Git chỉ có thể là đẩy tay một tệp YAML tự sửa qua <code>POST /config</code>. Sáng hôm sau CI đồng bộ lại từ Git (hoặc container DB-less khởi động lại rồi đọc tệp <code>kong.yml</code> cũ gắn sẵn) ⇒ bản vá tay biến mất không dấu vết, <code>/api/bookings</code> chết 404 ngay trước mặt hội đồng chấm. Nếu làm theo GitOps, kể cả sửa gấp lúc 11 giờ đêm cũng chỉ là một PR 3 dòng trong Git: duyệt nhanh, lưu lịch sử vĩnh viễn và khởi động lại bao nhiêu lần vẫn y nguyên.</p>

<h3>Giải phẫu <code>decK</code> và vòng đời GitOps cho Kong</h3>
<p>Ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a>, bạn đã biết Kong có hai chế độ lưu cấu hình. Cấu hình khai báo dùng được ở <em>cả hai</em>, chỉ khác cách đẩy bản mới vào gateway đang chạy:</p>
<ul>
  <li><strong>Chế độ DB-less (<code>KONG_DATABASE=off</code>, xuyên suốt các bài lab <code>kong:3.9</code> của khoá):</strong> Kong đọc trọn tệp <code>kong.yml</code> (<code>_format_version: "3.0"</code>) lúc khởi động hoặc nhận bản thay thế trọn gói qua <code>POST http://127.0.0.1:8001/config</code>. Thao tác nạp này có tính <strong>nguyên tử (atomic)</strong>: tệp hợp lệ thì Kong tráo toàn bộ bảng định tuyến trong bộ nhớ một nhát; tệp có dù chỉ 1 lỗi trường thì Kong từ chối bằng <code>400 Bad Request</code> và giữ nguyên cấu hình cũ đang chạy sống.</li>
  <li><strong>Chế độ có cơ sở dữ liệu (PostgreSQL) kết hợp <code>decK</code>:</strong> <strong><code>decK</code></strong> (Declarative Configuration for Kong) là công cụ dòng lệnh (CLI) chính thức của Kong giúp đưa GitOps vào cụm Kong chạy DB (đồng thời có các lệnh gộp/kiểm tệp rất tiện cả cho chế độ DB-less). <code>decK</code> đọc trạng thái hiện hành qua Admin API, tính chính xác phần sai khác so với tệp YAML trong Git rồi chỉ tạo/sửa/xoá đúng những mục lệch.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 — Soạn</span><span class="lz-t">Sửa tệp YAML tách miền trên nhánh</span><span class="lz-d">Mỗi đội sửa phần của mình (vd <code>gateway/services/rooms.yaml</code>); CI gộp tệp bằng <code>deck file merge</code> và nạp khác biệt môi trường bằng biến <code>&#36;{{ env "DECK_*" }}</code> hoặc <code>deck file patch</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 — Kiểm tĩnh &amp; live</span><span class="lz-t">Kiểm lược đồ + cổng chính sách</span><span class="lz-d">CI chạy <code>deck file validate</code> (offline nhanh), <code>deck gateway validate</code> vào Kong staging (kiểm đủ lược đồ thực kể cả plugin) cùng cổng chính sách tự viết (chặn bí mật cứng, upstream chưa khai báo, lộ <code>/internal</code>, gỡ xác thực).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 — Diff</span><span class="lz-t">Xem trước thay đổi ngay trên PR</span><span class="lz-d">Từ runner riêng của staging, CI chạy <code>deck gateway diff</code> vào staging để người review thấy rõ từng dòng CREATE, UPDATE, DELETE trước khi merge (job PR tuyệt đối không chạm runner hay Admin API production).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 — Review</span><span class="lz-t">Người duyệt ký &amp; merge vào <code>main</code></span><span class="lz-d">Ít nhất một đồng đội (hoặc <code>CODEOWNERS</code> với luật bảo mật chung) duyệt PR và gộp đúng mã commit SHA cố định vào <code>main</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 — Sync &amp; Kiểm</span><span class="lz-t">Đồng bộ + smoke-test + tự quay lui</span><span class="lz-d">Trên runner riêng của production có người duyệt, CI nạp đúng commit SHA bằng <code>deck gateway sync</code> (chế độ DB) hoặc <code>POST /config</code> (DB-less), chạy smoke-test các route trọng yếu và tự lùi về commit trước nếu hỏng.</span></div>
</div>

<p><strong>Các lệnh cốt lõi của <code>decK</code> cần thuộc nằm lòng:</strong></p>
<ul>
  <li><code>deck gateway dump</code> — xuất toàn bộ cấu hình Kong đang chạy ra một tệp YAML. Dùng một lần khi chuyển một gateway đang quản lý bằng ClickOps sang Git (hoặc để sao lưu).</li>
  <li><code>deck file merge</code> — nối mảng thực thể (<code>services</code>, <code>upstreams</code>…) từ nhiều tệp YAML của từng đội thành một tệp duy nhất mà không phải chép tay. <em>Lưu ý quan trọng:</em> lệnh này <strong>không</strong> ghi đè service theo tên (chỉ nối mảng, bản trùng sẽ bị bắt ở bước <code>validate</code>/<code>sync</code>) và khối <code>_info</code> của tệp sau sẽ đè <code>_info</code> của tệp trước.</li>
  <li><code>deck file patch</code> &amp; <code>&#36;{{ env "DECK_*" }}</code> (kèm <code>deck file render --populate-env-vars</code>) — thay thế giá trị khác nhau theo môi trường (URL upstream, timeout, rate limit và bí mật lúc chạy) một cách sạch sẽ mà không nhân bản service. Lưu ý rằng mặc định <code>deck file render</code> chỉ điền giá trị giả (mock) trừ khi truyền cờ <code>--populate-env-vars</code> để lấy giá trị thật từ các biến môi trường <code>DECK_*</code>.</li>
  <li><code>deck file validate</code> — kiểm cú pháp YAML và <strong>lược đồ đóng sẵn offline</strong> của <code>decK</code> (không cần nối Admin API). Chạy rất nhanh làm chốt kiểm đầu tiên, <em>nhưng bắt được ít lỗi hơn</em> (chẳng hạn không kiểm được lược đồ plugin tuỳ biến hay quy tắc riêng của phiên bản Kong đang chạy).</li>
  <li><code>deck gateway validate</code> — gửi tệp khai báo tới một <strong>Kong đang chạy</strong> (như staging) qua Admin API để kiểm đầy đủ theo lược đồ thực (bao gồm cấu hình mọi plugin đang cài) mà không ghi thay đổi nào.</li>
  <li><code>deck gateway diff</code> — chạy thử (dry-run) so tệp YAML với gateway đang chạy ở chế độ DB, in ra chính xác danh sách tạo/sửa/xoá mà không đụng lưu lượng thật.</li>
  <li><code>deck gateway sync</code> — đẩy phần sai khác để kéo gateway chế độ DB đang chạy khớp hoàn toàn với tệp YAML.</li>
</ul>

<p><strong>Cách tổ chức kho Git cho nhiều đội và nhiều môi trường:</strong> Đừng bao giờ nhồi 2.000 dòng route của mọi microservice vào chung một tệp <code>kong.yml</code> sửa tay — đội Rooms và đội Bookings sẽ đụng xung đột merge (merge conflict) mỗi buổi chiều. Hãy tách kho thành 4 tầng gọn gàng:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Phần gốc dùng chung (<code>gateway/base.yaml</code>)</span><span class="lz-v">Phiên bản định dạng (<code>_format_version: "3.0"</code>), mặc định Upstream và plugin an toàn toàn cục — do Platform / Tech Lead quản qua <code>CODEOWNERS</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Phần riêng từng đội (<code>gateway/services/rooms.yaml</code>, <code>bookings.yaml</code>)</span><span class="lz-v">Mỗi đội tự quản Service, Route và plugin cấp route của mình, gắn nhãn sở hữu (<code>tags: [team-rooms]</code>). Bỏ <code>_info.select_tags</code> khi dùng gộp trung tâm (Mô hình A); CHỈ đặt <code>_info.select_tags</code> khi mỗi đội sync riêng tệp của mình ở chế độ DB (Mô hình B).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Tham số &amp; bản vá theo môi trường (<code>&#36;{{ env "DECK_*" }}</code> / <code>patches/staging.yaml</code>, <code>prod.yaml</code>)</span><span class="lz-v">Tách riêng URL upstream, timeout, ngưỡng rate limit và bí mật giữa staging với production bằng biến môi trường <code>DECK_*</code> hoặc <code>deck file patch</code> — tuyệt đối không đưa khối service trùng tên vào <code>deck file merge</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Tạo tác dựng trong CI (tạm thời)</span><span class="lz-v">CI gộp bằng <code>deck file merge</code> (+ <code>deck file patch</code> / <code>deck file render --populate-env-vars</code>), kiểm offline lẫn kiểm sống vào Kong staging, chạy diff rồi nạp — bí mật luôn nạp lúc chạy từ CI secrets hoặc Vault, không lưu trong Git.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chạy <code>deck gateway sync</code> mà thiếu <code>select_tags</code> (hoặc trộn <code>deck file merge</code> với nhiều tệp có <code>_info.select_tags</code> khác nhau)!</strong> Bản chất của đồng bộ khai báo là <em>"biến gateway thành đúng những gì có trong tệp này, mọi thứ thừa đều xoá."</em> Nếu cụm Kong đang phục vụ cả <code>rooms-service</code> và <code>bookings-service</code>, mà kỹ sư đội Rooms chạy <code>deck gateway sync --kong-addr http://127.0.0.1:8001 gateway/services/rooms.yaml</code> <em>không</em> khoanh vùng <code>select_tags: [team-rooms]</code>, <code>decK</code> sẽ coi <code>bookings-service</code> là rác thừa và <strong>xoá thẳng khỏi production</strong>. Hãy chọn dứt khoát <strong>một</strong> mô hình và không trộn lẫn: <strong>(a) Gộp trung tâm (chạy được cả DB và DB-less):</strong> để các tệp đội <em>không</em> có <code>_info.select_tags</code>, gộp bằng <code>deck file merge</code> rồi sync/nạp toàn bộ một lần; hoặc <strong>(b) Sync riêng từng đội (chỉ chế độ DB):</strong> giữ <code>_info.select_tags: [team-rooms]</code> trong tệp của đội Rooms và sync trực tiếp tệp đó mà không gộp với tệp đội khác. Tuyệt đối không dùng <code>deck file merge</code> gộp hai tệp có <code>_info.select_tags</code> khác nhau: trong mã <code>go-apiops</code>, <code>_info</code> của tệp sau sẽ đè tệp trước — còn nếu ghép cả hai vào <code>[team-rooms, team-bookings]</code> thì <code>select_tags</code> là phép <strong>AND</strong>, không có service nào khớp cả hai tag!</p></div>

<h3>Review cấu hình gateway như code: 6 lỗi chết người cần săn trong mỗi Pull Request</h3>
<p>Sửa 3 dòng YAML ở gateway nguy hiểm hơn rất nhiều so với sửa 300 dòng code trong một service: gateway đứng trước <strong>mọi</strong> service. Chỉ một tiền tố đường dẫn viết thừa hay một khối plugin bị xoá nhầm là đủ mở toang dữ liệu riêng tư hoặc làm vỡ toàn bộ ứng dụng khách. Hãy dùng bảng kiểm 6 trạm dưới đây mỗi khi bạn review PR của gateway:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lược đồ &amp; tham chiếu upstream</div><div class="lz-nsub">Xác nhận <code>_format_version: "3.0"</code>, tên trường và kiểu dữ liệu hợp lệ (do <code>decK</code>/Kong kiểm), đồng thời dùng cổng chính sách tự viết hoặc review để kiểm <code>service.host</code> trùng từng ký tự với <code>upstream.name</code> — nhớ rằng bản thân Kong không từ chối tên <code>host</code> lạ mà coi đó là tên DNS, nạp vẫn thành công rồi trả <code>503</code> lúc chạy! Chặn luôn đích <code>localhost</code> trong Docker.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Độ rộng đường dẫn, <code>strip_path</code> &amp; lộ đường nội bộ</div><div class="lz-nsub">Kiểm xem prefix rộng (<code>/api</code>) có đè nhầm route hẹp không, <code>strip_path</code> có khớp đường dẫn Node.js/Spring Boot đang nghe không, và đặt luật trong cổng chính sách tự viết để chặn tiệt mọi route công khai mở <code>/internal</code>, <code>/healthz</code>, <code>/actuator</code> hay <code>/metrics</code> (bản thân Kong không tự cấm các đường dẫn này).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Không hạ cấp bảo mật âm thầm</div><div class="lz-nsub">Soi bản diff xem có vô tình gỡ mất <code>key-auth</code>, <code>jwt</code>, <code>acl</code>, <code>rate-limiting</code> hay mở thêm <code>DELETE</code> trên route chỉ đọc không. Mọi động tác nới bảo mật phải có xác nhận rõ của người phụ trách.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tuyệt đối không bí mật cứng trong Git</div><div class="lz-nsub">Không cho phép dán API key thật, khoá ký JWT, OAuth client secret hay mật khẩu Redis trần trong YAML. Mọi bí mật phải đi từ biến môi trường hoặc vault (học kỹ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Độ sẵn sàng, timeout &amp; health check</div><div class="lz-nsub">Chặn timeout đặt quá dài (nhớ trên <code>cuongthai.com</code>, Cloudflare cắt request quá khoảng 100–125 giây bằng mã <code>524</code>), kiểm active + passive health check vẫn bật và không để mọi target cùng về <code>weight: 0</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Kèm kiểm thử cửa trước &amp; đường quay lui</div><div class="lz-nsub">Mỗi route mới hoặc đổi tên đều phải có dòng kiểm smoke-test sau sync và bảo đảm lệnh <code>git revert</code> khôi phục sạch tương thích cho client cũ.</div></div></div>
</div>

<div class="note-ct"><p><strong>Bài học vận hành thật từ chính <code>cuongthai.com</code> soi thẳng vào GitOps cho gateway:</strong> Cả bốn rào chắn trên đều từng trả giá thật trong sổ vận hành của <code>cuongthai.com</code>: (1) ngày <strong>03/07/2026</strong> và <strong>06/07/2026</strong>, hai lượt deploy tự chạy khi push lên <code>main</code> đua nhau, gây lỗi 500 cùng container chết <code>Exited (137)</code> và container mồ côi — chứng minh hai job <code>sync</code> gateway không bao giờ được chạy chồng lên nhau; (2) ngày <strong>23/09/2026</strong>, script deploy đẩy nhầm <code>HEAD</code> tại thời điểm đẩy thay vì đúng commit đã triển khai, làm lọt 26 commit chưa deploy lên GitHub — chứng minh pipeline gateway phải chốt chặt đúng mã commit SHA đã qua bước <code>diff</code>; (3) ngày <strong>02/07/2026</strong>, production chạy bản dựng thiếu route <code>/api/v1/gifs</code> (trả 404), dẫn thẳng tới cửa kiểm smoke-test sau deploy chặn 404; và (4) ngày <strong>10/10/2026</strong>, chạy dev/test bằng khoá R2 production làm văng 98 tệp rác lên bucket thật — chứng minh lớp phủ và thông tin kết nối staging/production của gateway phải tách rạch ròi để máy cá nhân không thể nào chạm nhầm production.</p></div>

<h3>Chạy thử từng bước: hai demo Node.js chạy thật và bộ cấu hình Kong 3.9 + <code>decK</code> + GitHub Actions</h3>
<p>Như các bài trước, ta tách rõ hai lớp: trước hết là <strong>hai chương trình Node.js 22+ tự đủ chạy trực tiếp trên máy soạn (macOS arm64, Node v22.23.3 — output chép nguyên văn bên dưới; trên máy bạn đường dẫn hoặc chi tiết môi trường có thể khác nhẹ)</strong>; tiếp theo là <strong>tệp YAML khai báo cho Kong 3.9, chuỗi lệnh <code>decK</code> và workflow GitHub Actions</strong> để bạn tự chạy trên máy có Docker (ghi rõ không chạy trên máy soạn và không kèm khối <code>.out</code>).</p>

<p><strong>Demo 1 — Nạp cấu hình khai báo nguyên tử (<code>POST /config</code>), phát hiện trôi cấu hình do ClickOps (<code>diff</code>), đồng bộ luỹ đẳng (<code>sync</code>) và tự quay lui khi smoke-test hỏng:</strong> Lưu và chạy <code>chay/api-gateway-1-3-khai-bao/01-declarative-reload-and-drift.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-3-khai-bao/01-declarative-reload-and-drift.mjs</span>
<span class="tok-comment">// Gateway mini minh hoạ cấu hình khai báo, nạp nguyên tử POST /config,</span>
<span class="tok-comment">// tách bạch lỗi lược đồ Kong [SCHEMA] với cổng chính sách tự viết [POLICY],</span>
<span class="tok-comment">// phát hiện trôi cấu hình (diff), sync luỹ đẳng về Git và tự quay lui khi smoke-test hỏng.</span>
<span class="tok-comment">// Chạy với Node 22+: node chay/api-gateway-1-3-khai-bao/01-declarative-reload-and-drift.mjs</span>

import http from 'node:http';

const PORT_GW = 21430;
const PORT_ADMIN = 21431;
const PORT_ROOMS = 21432;
const PORT_BOOKINGS = 21433;

const VALID_API_KEY = 'labflow-student-demo-key';
const ALLOWED_SERVICE_KEYS = new Set(['name', 'upstream', 'read_timeout', 'routes']);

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

<span class="tok-comment">// --- Hai service backend của LabFlow ---</span>
const roomsService = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ service: 'rooms-node', path: req.url, rooms: ['A101', 'B204'] }));
});

const bookingsService = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ service: 'bookings-spring', path: req.url, bookings: 3 }));
});

<span class="tok-comment">// --- Bộ kiểm kết hợp hai tầng khác nhau ---</span>
<span class="tok-comment">// [SCHEMA] = lỗi Kong POST /config và decK validate thật sự từ chối (tên trường lạ, sai kiểu, sai phiên bản).</span>
<span class="tok-comment">// [POLICY] = luật cổng chính sách tự viết trong CI (KHÔNG có sẵn trong Kong: Kong thật coi tên upstream</span>
<span class="tok-comment">//            chưa khai báo là tên DNS và trả 503 lúc chạy, đồng thời Kong không tự cấm đường dẫn /internal).</span>
function validateConfig(cfg) {
  const errors = [];
  if (cfg._format_version !== '3.0') {
    errors.push('[SCHEMA] unsupported _format_version (expected "3.0")');
  }
  const upstreamNames = new Set((cfg.upstreams ?? []).map((u) =&gt; u.name));
  const seenRoutes = new Set();

  for (const svc of cfg.services ?? []) {
    if (!svc.name || !svc.upstream) {
      errors.push('[SCHEMA] service missing required field "name" or "upstream"');
      continue;
    }
    for (const key of Object.keys(svc)) {
      if (!ALLOWED_SERVICE_KEYS.has(key)) {
        errors.push(&#96;[SCHEMA] service "&#36;{svc.name}" has unknown field "&#36;{key}"&#96;);
      }
    }
    if (svc.read_timeout !== undefined &amp;&amp; (!Number.isInteger(svc.read_timeout) || svc.read_timeout &lt;= 0)) {
      errors.push(&#96;[SCHEMA] service "&#36;{svc.name}" read_timeout must be a positive integer (got &#36;{JSON.stringify(svc.read_timeout)})&#96;);
    }
    if (!upstreamNames.has(svc.upstream)) {
      errors.push(
        &#96;[POLICY] service "&#36;{svc.name}" references undeclared upstream "&#36;{svc.upstream}" (Kong would treat it as DNS and 503 at runtime)&#96;,
      );
    }
    for (const r of svc.routes ?? []) {
      if (seenRoutes.has(r.name)) {
        errors.push(&#96;[SCHEMA] duplicate route name "&#36;{r.name}"&#96;);
      }
      seenRoutes.add(r.name);
      if (typeof r.path !== 'string' || !r.path.startsWith('/')) {
        errors.push(&#96;[SCHEMA] route "&#36;{r.name}" has invalid path &#36;{JSON.stringify(r.path)}&#96;);
      }
      if (typeof r.path === 'string' &amp;&amp; (r.path.startsWith('/internal') || r.path === '/healthz')) {
        errors.push(&#96;[POLICY] route "&#36;{r.name}" exposes forbidden internal path "&#36;{r.path}"&#96;);
      }
    }
  }
  return errors;
}

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function flattenRoutes(cfg) {
  const map = new Map();
  const upstreamByName = new Map((cfg.upstreams ?? []).map((u) =&gt; [u.name, u.target]));
  for (const svc of cfg.services ?? []) {
    for (const r of svc.routes ?? []) {
      map.set(r.name, {
        service: svc.name,
        upstream: svc.upstream,
        target: upstreamByName.get(svc.upstream),
        path: r.path,
        requireApiKey: Boolean(r.requireApiKey),
      });
    }
  }
  return map;
}

<span class="tok-comment">// Tính sai khác (diff) giữa trạng thái mong muốn (Git) và trạng thái đang chạy (Live)</span>
function diffStates(desiredCfg, liveCfg) {
  const desired = flattenRoutes(desiredCfg);
  const live = flattenRoutes(liveCfg);
  const changes = [];

  for (const [name, d] of desired.entries()) {
    const l = live.get(name);
    if (!l) {
      changes.push({ action: 'CREATE', route: name, detail: &#96;path=&#36;{d.path}, auth=&#36;{d.requireApiKey}&#96; });
    } else if (l.path !== d.path || l.requireApiKey !== d.requireApiKey || l.target !== d.target) {
      changes.push({
        action: 'UPDATE',
        route: name,
        detail: &#96;live(path=&#36;{l.path}, auth=&#36;{l.requireApiKey}) -&gt; git(path=&#36;{d.path}, auth=&#36;{d.requireApiKey})&#96;,
      });
    }
  }
  for (const [name, l] of live.entries()) {
    if (!desired.has(name)) {
      changes.push({
        action: 'DELETE',
        route: name,
        detail: &#96;untracked drift route path=&#36;{l.path} (not in Git)&#96;,
      });
    }
  }
  return changes;
}

<span class="tok-comment">// --- Trạng thái gateway đang chạy trong bộ nhớ ---</span>
let liveRevision = 0;
let liveConfig = { _format_version: '3.0', upstreams: [], services: [] };

<span class="tok-comment">// Mặt phẳng dữ liệu: Proxy (:21430, tương đương cổng :8000 của Kong)</span>
const proxyServer = http.createServer(async (req, res) =&gt; {
  const reqPath = (req.url ?? '/').split('?')[0];
  const routes = flattenRoutes(liveConfig);

  let matchedName = null;
  let matchedRoute = null;
  for (const [name, r] of routes.entries()) {
    if (reqPath === r.path || reqPath.startsWith(&#96;&#36;{r.path}/&#96;)) {
      if (!matchedRoute || r.path.length &gt; matchedRoute.path.length) {
        matchedName = name;
        matchedRoute = r;
      }
    }
  }

  if (!matchedRoute) {
    res.writeHead(404, {
      'content-type': 'application/json',
      'x-gateway-revision': String(liveRevision),
    });
    res.end(JSON.stringify({ message: 'no Route matched with those values' }));
    return;
  }

  if (matchedRoute.requireApiKey &amp;&amp; req.headers['x-api-key'] !== VALID_API_KEY) {
    res.writeHead(401, {
      'content-type': 'application/json',
      'x-matched-route': matchedName,
      'x-gateway-revision': String(liveRevision),
    });
    res.end(JSON.stringify({ message: 'No valid API key found in request' }));
    return;
  }

  const forwardedPath = reqPath.slice(matchedRoute.path.length) || '/';
  const upstreamRes = await fetch(&#96;http://&#36;{matchedRoute.target}&#36;{forwardedPath}&#96;);
  const body = await upstreamRes.text();
  res.writeHead(upstreamRes.status, {
    'content-type': 'application/json',
    'x-matched-route': matchedName,
    'x-gateway-revision': String(liveRevision),
  });
  res.end(body);
});

<span class="tok-comment">// Mặt phẳng điều khiển: Admin API (:21431, tương đương :8001 chỉ nghe 127.0.0.1)</span>
const adminServer = http.createServer(async (req, res) =&gt; {
  const method = req.method ?? 'GET';
  const urlPath = req.url ?? '/';

  if (method === 'GET' &amp;&amp; urlPath === '/config') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ revision: liveRevision, config: liveConfig }));
    return;
  }

  <span class="tok-comment">// Nạp khai báo nguyên tử (như POST /config của Kong DB-less)</span>
  if (method === 'POST' &amp;&amp; urlPath === '/config') {
    const incoming = await readJson(req);
    const errors = validateConfig(incoming);
    if (errors.length &gt; 0) {
      res.writeHead(400, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'declarative config rejected', revisionKept: liveRevision, errors }));
      return;
    }
    liveConfig = clone(incoming);
    liveRevision += 1;
    res.writeHead(201, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ status: 'reloaded atomically', revision: liveRevision }));
    return;
  }

  <span class="tok-comment">// Giả lập cú sửa nóng ngoài Git (tương đương PATCH tay qua Admin API ở chế độ DB,</span>
  <span class="tok-comment">// hoặc đẩy tay một tệp YAML ngoài Git qua POST /config ở chế độ DB-less)</span>
  if (method === 'POST' &amp;&amp; urlPath === '/admin/manual-clickops-hotfix') {
    const bookingsSvc = liveConfig.services.find((s) =&gt; s.name === 'bookings-service');
    const bookingsRoute = bookingsSvc?.routes.find((r) =&gt; r.name === 'bookings-route');
    if (bookingsRoute) bookingsRoute.requireApiKey = false;
    const roomsSvc = liveConfig.services.find((s) =&gt; s.name === 'rooms-service');
    roomsSvc?.routes.push({ name: 'temp-debug-rooms', path: '/debug-rooms', requireApiKey: false });
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ note: 'ClickOps hotfix applied directly in memory (NOT in Git)' }));
    return;
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ message: 'Admin endpoint not found' }));
});

<span class="tok-comment">// --- Các commit trong Git (bản chụp cấu hình khai báo mong muốn) ---</span>
const gitCommitV1 = {
  _format_version: '3.0',
  commit: 'a1b2c3d',
  upstreams: [
    { name: 'rooms-upstream', target: &#96;127.0.0.1:&#36;{PORT_ROOMS}&#96; },
    { name: 'bookings-upstream', target: &#96;127.0.0.1:&#36;{PORT_BOOKINGS}&#96; },
  ],
  services: [
    {
      name: 'rooms-service',
      upstream: 'rooms-upstream',
      read_timeout: 5000,
      routes: [{ name: 'rooms-route', path: '/api/rooms', requireApiKey: false }],
    },
    {
      name: 'bookings-service',
      upstream: 'bookings-upstream',
      read_timeout: 8000,
      routes: [{ name: 'bookings-route', path: '/api/bookings', requireApiKey: true }],
    },
  ],
};

<span class="tok-comment">// Gồm cả lỗi lược đồ Kong thật (tên trường lạ, sai kiểu) lẫn lỗi cổng chính sách CI tự viết</span>
const gitCommitV2BrokenSchema = {
  _format_version: '3.0',
  commit: 'bad0001',
  upstreams: [{ name: 'rooms-upstream', target: &#96;127.0.0.1:&#36;{PORT_ROOMS}&#96; }],
  services: [
    {
      name: 'bookings-service',
      upstream: 'bookings_upstream_typo',
      read_timout: 5000,
      read_timeout: '5000ms',
      routes: [{ name: 'internal-leak', path: '/internal/metrics', requireApiKey: false }],
    },
  ],
};

const gitCommitV2BreakingPath = {
  _format_version: '3.0',
  commit: 'e4f5a6b',
  upstreams: [
    { name: 'rooms-upstream', target: &#96;127.0.0.1:&#36;{PORT_ROOMS}&#96; },
    { name: 'bookings-upstream', target: &#96;127.0.0.1:&#36;{PORT_BOOKINGS}&#96; },
  ],
  services: [
    {
      name: 'rooms-service',
      upstream: 'rooms-upstream',
      read_timeout: 5000,
      routes: [{ name: 'rooms-route', path: '/api/v2/rooms', requireApiKey: false }],
    },
    {
      name: 'bookings-service',
      upstream: 'bookings-upstream',
      read_timeout: 8000,
      routes: [{ name: 'bookings-route', path: '/api/bookings', requireApiKey: true }],
    },
  ],
};

async function callProxy(path, headers = {}) {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}&#36;{path}&#96;, { headers });
  const body = await r.json();
  return {
    status: r.status,
    rev: r.headers.get('x-gateway-revision'),
    route: r.headers.get('x-matched-route') ?? 'NONE',
    body,
  };
}

async function postConfig(cfg) {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/config&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(cfg),
  });
  return { status: r.status, body: await r.json() };
}

async function runSmokeTest() {
  const rRooms = await callProxy('/api/rooms');
  const rBookingsNoKey = await callProxy('/api/bookings');
  const rBookingsWithKey = await callProxy('/api/bookings', { 'x-api-key': VALID_API_KEY });
  const ok = rRooms.status === 200 &amp;&amp; rBookingsNoKey.status === 401 &amp;&amp; rBookingsWithKey.status === 200;
  return { ok, rooms: rRooms.status, bookingsNoKey: rBookingsNoKey.status, bookingsWithKey: rBookingsWithKey.status };
}

const safetyTimer = setTimeout(() =&gt; {
  console.error('Safety timeout reached; exiting.');
  process.exit(1);
}, 15000);

try {
  await Promise.all([
    listen(roomsService, PORT_ROOMS),
    listen(bookingsService, PORT_BOOKINGS),
    listen(proxyServer, PORT_GW),
    listen(adminServer, PORT_ADMIN),
  ]);

  console.log('=== Phase 1: Initial GitOps sync (commit a1b2c3d) ===');
  const load1 = await postConfig(gitCommitV1);
  console.log(&#96;  POST /config -&gt; HTTP &#36;{load1.status} | revision=&#36;{load1.body.revision}&#96;);
  const smoke1 = await runSmokeTest();
  console.log(
    &#96;  Smoke-test -&gt; ok=&#36;{smoke1.ok} (/api/rooms=&#36;{smoke1.rooms}, /api/bookings[no-key]=&#36;{smoke1.bookingsNoKey}, /api/bookings[key]=&#36;{smoke1.bookingsWithKey})&#96;,
  );

  console.log('&#92;n=== Phase 2: Atomic rejection of schema + policy errors (commit bad0001) ===');
  const loadBad = await postConfig(gitCommitV2BrokenSchema);
  console.log(&#96;  POST /config -&gt; HTTP &#36;{loadBad.status} | revisionKept=&#36;{loadBad.body.revisionKept}&#96;);
  for (const err of loadBad.body.errors) console.log(&#96;    - &#36;{err}&#96;);
  const afterBad = await callProxy('/api/rooms');
  console.log(&#96;  Live /api/rooms still alive -&gt; HTTP &#36;{afterBad.status} | rev=&#36;{afterBad.rev} | route=&#36;{afterBad.route}&#96;);

  console.log('&#92;n=== Phase 3: Configuration Drift from 2 AM ClickOps hotfix ===');
  await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/admin/manual-clickops-hotfix&#96;, { method: 'POST' });
  const leakedBookings = await callProxy('/api/bookings');
  const debugBackdoor = await callProxy('/debug-rooms');
  console.log(&#96;  Unauthenticated GET /api/bookings -&gt; HTTP &#36;{leakedBookings.status} (AUTH DISABLED BY CLICKOPS!)&#96;);
  console.log(&#96;  Untracked GET /debug-rooms        -&gt; HTTP &#36;{debugBackdoor.status} | route=&#36;{debugBackdoor.route}&#96;);

  const liveSnapshot = await (await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/config&#96;)).json();
  const driftPlan = diffStates(gitCommitV1, liveSnapshot.config);
  console.log(&#96;  deck-style diff (Git a1b2c3d vs Live) detected &#36;{driftPlan.length} drift item(s):&#96;);
  for (const item of driftPlan) {
    console.log(&#96;    [&#36;{item.action}] &#36;{item.route}: &#36;{item.detail}&#96;);
  }

  console.log('&#92;n=== Phase 4: GitOps sync reconciles Live back to Git (idempotent) ===');
  const syncFix = await postConfig(gitCommitV1);
  const afterSyncSnapshot = await (await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/config&#96;)).json();
  const diffAfterSync = diffStates(gitCommitV1, afterSyncSnapshot.config);
  const blockedBookings = await callProxy('/api/bookings');
  const goneBackdoor = await callProxy('/debug-rooms');
  console.log(&#96;  POST /config (sync a1b2c3d) -&gt; HTTP &#36;{syncFix.status} | revision=&#36;{syncFix.body.revision} | remaining diff=&#36;{diffAfterSync.length}&#96;);
  console.log(&#96;  GET /api/bookings (no key)  -&gt; HTTP &#36;{blockedBookings.status} (auth restored)&#96;);
  console.log(&#96;  GET /debug-rooms            -&gt; HTTP &#36;{goneBackdoor.status} (backdoor removed)&#96;);

  console.log('&#92;n=== Phase 5: Valid syntax but broken route -&gt; Smoke-test fails -&gt; Automatic git revert ===');
  const loadV2 = await postConfig(gitCommitV2BreakingPath);
  const smokeV2 = await runSmokeTest();
  console.log(&#96;  Deploy commit e4f5a6b -&gt; HTTP &#36;{loadV2.status} | revision=&#36;{loadV2.body.revision}&#96;);
  console.log(&#96;  Smoke-test after deploy -&gt; ok=&#36;{smokeV2.ok} (/api/rooms=&#36;{smokeV2.rooms} -&gt; 404 BREAKS CLIENTS!)&#96;);
  if (!smokeV2.ok) {
    const rollback = await postConfig(gitCommitV1);
    const smokeRollback = await runSmokeTest();
    console.log(&#96;  Auto-rollback to commit a1b2c3d -&gt; HTTP &#36;{rollback.status} | revision=&#36;{rollback.body.revision}&#96;);
    console.log(
      &#96;  Smoke-test after rollback -&gt; ok=&#36;{smokeRollback.ok} (/api/rooms=&#36;{smokeRollback.rooms}, /api/bookings[no-key]=&#36;{smokeRollback.bookingsNoKey}, /api/bookings[key]=&#36;{smokeRollback.bookingsWithKey})&#96;,
    );
  }
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([close(proxyServer), close(adminServer), close(roomsService), close(bookingsService)]);
}</code></pre>

<p>Kết quả chạy thật chép nguyên văn trên máy soạn (macOS arm64, Node v22.23.3 — máy bạn có thể khác nhẹ về môi trường):</p>
<div class="out">=== Phase 1: Initial GitOps sync (commit a1b2c3d) ===
  POST /config -&gt; HTTP 201 | revision=1
  Smoke-test -&gt; ok=true (/api/rooms=200, /api/bookings[no-key]=401, /api/bookings[key]=200)

=== Phase 2: Atomic rejection of schema + policy errors (commit bad0001) ===
  POST /config -&gt; HTTP 400 | revisionKept=1
    - [SCHEMA] service "bookings-service" has unknown field "read_timout"
    - [SCHEMA] service "bookings-service" read_timeout must be a positive integer (got "5000ms")
    - [POLICY] service "bookings-service" references undeclared upstream "bookings_upstream_typo" (Kong would treat it as DNS and 503 at runtime)
    - [POLICY] route "internal-leak" exposes forbidden internal path "/internal/metrics"
  Live /api/rooms still alive -&gt; HTTP 200 | rev=1 | route=rooms-route

=== Phase 3: Configuration Drift from 2 AM ClickOps hotfix ===
  Unauthenticated GET /api/bookings -&gt; HTTP 200 (AUTH DISABLED BY CLICKOPS!)
  Untracked GET /debug-rooms        -&gt; HTTP 200 | route=temp-debug-rooms
  deck-style diff (Git a1b2c3d vs Live) detected 2 drift item(s):
    [UPDATE] bookings-route: live(path=/api/bookings, auth=false) -&gt; git(path=/api/bookings, auth=true)
    [DELETE] temp-debug-rooms: untracked drift route path=/debug-rooms (not in Git)

=== Phase 4: GitOps sync reconciles Live back to Git (idempotent) ===
  POST /config (sync a1b2c3d) -&gt; HTTP 201 | revision=2 | remaining diff=0
  GET /api/bookings (no key)  -&gt; HTTP 401 (auth restored)
  GET /debug-rooms            -&gt; HTTP 404 (backdoor removed)

=== Phase 5: Valid syntax but broken route -&gt; Smoke-test fails -&gt; Automatic git revert ===
  Deploy commit e4f5a6b -&gt; HTTP 201 | revision=3
  Smoke-test after deploy -&gt; ok=false (/api/rooms=404 -&gt; 404 BREAKS CLIENTS!)
  Auto-rollback to commit a1b2c3d -&gt; HTTP 201 | revision=4
  Smoke-test after rollback -&gt; ok=true (/api/rooms=200, /api/bookings[no-key]=401, /api/bookings[key]=200)</div>

<p>Đặt Phase 2 cạnh Phase 5 và chú ý hai nhãn lỗi tách bạch trong Phase 2: <strong>kiểm lược đồ của Kong (<code>POST /config</code>, <code>deck file validate</code>, <code>deck gateway validate</code>) thật sự từ chối các lỗi <code>[SCHEMA]</code> như tên trường lạ (<code>read_timout</code>) hay sai kiểu dữ liệu (<code>"5000ms"</code> thay vì số nguyên).</strong> Trái lại, hai lỗi <code>[POLICY]</code> — gõ sai tên upstream và mở đường <code>/internal/metrics</code> — là luật của <strong>cổng chính sách tự viết trong CI</strong>, KHÔNG phải của Kong (Kong thật coi <code>host</code> không trùng upstream nào là tên DNS, nạp vẫn thành công <code>201</code> rồi báo <code>503</code> lúc chạy, và cũng không tự cấm <code>/internal</code>). Cuối cùng, <strong>smoke-test sau sync (Phase 5)</strong> bắt những thay đổi hợp lệ cả lược đồ lẫn chính sách nhưng làm vỡ đường dẫn client thật (như đổi <code>/api/rooms</code> thành <code>/api/v2/rooms</code>). Thiếu bất kỳ lớp nào trong ba lớp đều hở sườn.</p>

<p><strong>Demo 2 — Bộ gác cổng PR tự động (PR Policy Gate) và kiểm soát bán kính ảnh hưởng đa đội bằng <code>select_tags</code> (mô phỏng bằng Node.js):</strong> Lưu ý Phần B là bản <em>mô phỏng</em> bằng Node.js tách rõ hai bước của <code>decK</code>: <code>mergeTeamFiles</code> nối mảng service và không ghi đè theo tên (<code>deck file merge</code> thật chỉ nối mảng, bản trùng bị bắt ở bước <code>validate</code>/<code>sync</code>; demo ném lỗi ngay khi gộp để dễ thấy), còn <code>renderEnvPlaceholders</code> mô phỏng việc thay thế biến <code>&#36;{{ env "DECK_*" }}</code> (hoặc áp <code>deck file patch</code>). Lưu và chạy <code>chay/api-gateway-1-3-khai-bao/02-gitops-pr-policy-and-select-tags.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-3-khai-bao/02-gitops-pr-policy-and-select-tags.mjs</span>
<span class="tok-comment">// Minh hoạ 2 quy trình GitOps thực chiến cho gateway (mô phỏng bằng Node.js):</span>
<span class="tok-comment">// 1) Cổng chính sách PR tự động (bắt bí mật cứng, gỡ auth, lộ đường nội bộ, timeout nguy hiểm)</span>
<span class="tok-comment">// 2) Gộp tệp nhiều đội + thay biến môi trường + diff khoanh vùng select_tags (ngăn Đội A xoá nhầm route Đội B)</span>
<span class="tok-comment">// Chạy với Node 22+: node chay/api-gateway-1-3-khai-bao/02-gitops-pr-policy-and-select-tags.mjs</span>

const SECRET_PATTERNS = [
  { name: 'stripe-or-live-key', re: /&#92;bsk_live_[A-Za-z0-9]{8,}&#92;b/ },
  { name: 'hardcoded-jwt-secret', re: /&#92;bjwt_secret&#92;s*[:=]&#92;s*["']?[A-Za-z0-9_-]{8,}/i },
  { name: 'hardcoded-apikey-value', re: /&#92;bkey&#92;s*[:=]&#92;s*["']?labflow-[A-Za-z0-9_-]{6,}/i },
];

const FORBIDDEN_PUBLIC_PREFIXES = ['/internal', '/healthz', '/actuator', '/metrics'];
const MAX_SAFE_TIMEOUT_MS = 30000;

function runPolicyGate(baseConfig, prConfig) {
  const violations = [];
  const rawText = JSON.stringify(prConfig);

  for (const pat of SECRET_PATTERNS) {
    if (pat.re.test(rawText)) {
      violations.push(&#96;[SECRET] Potential secret matched (&#36;{pat.name}) — use env/vault reference instead&#96;);
    }
  }

  for (const svc of prConfig.services ?? []) {
    if (svc.read_timeout &gt; MAX_SAFE_TIMEOUT_MS) {
      violations.push(
        &#96;[TIMEOUT] Service "&#36;{svc.name}" read_timeout=&#36;{svc.read_timeout}ms exceeds &#36;{MAX_SAFE_TIMEOUT_MS}ms cap&#96;,
      );
    }
    for (const r of svc.routes ?? []) {
      for (const bad of FORBIDDEN_PUBLIC_PREFIXES) {
        if (r.path === bad || r.path.startsWith(&#96;&#36;{bad}/&#96;)) {
          violations.push(&#96;[EXPOSURE] Route "&#36;{r.name}" exposes internal path "&#36;{r.path}" on public gateway&#96;);
        }
      }
    }
  }

  const baseAuthByService = new Map(
    (baseConfig.services ?? []).map((s) =&gt; [s.name, new Set(s.plugins ?? [])]),
  );
  for (const svc of prConfig.services ?? []) {
    const prevPlugins = baseAuthByService.get(svc.name) ?? new Set();
    const nextPlugins = new Set(svc.plugins ?? []);
    for (const reqPlugin of ['key-auth', 'jwt']) {
      if (prevPlugins.has(reqPlugin) &amp;&amp; !nextPlugins.has(reqPlugin)) {
        violations.push(
          &#96;[AUTH-DOWNGRADE] PR removes "&#36;{reqPlugin}" from service "&#36;{svc.name}" — requires security sign-off&#96;,
        );
      }
    }
  }

  return violations;
}

<span class="tok-comment">// deck file merge thật chỉ nối mảng, bản trùng bị bắt ở bước validate/sync;</span>
<span class="tok-comment">// demo ném lỗi ngay khi gộp để dễ thấy lỗi trùng tên</span>
function mergeTeamFiles(teamFiles) {
  const merged = { _format_version: '3.0', services: [] };
  const seenNames = new Set();
  for (const file of teamFiles) {
    for (const svc of file.services) {
      if (seenNames.has(svc.name)) {
        throw new Error(
          &#96;Duplicate service "&#36;{svc.name}" — real deck file merge only concatenates arrays (caught at validate/sync); demo fails early here&#96;,
        );
      }
      seenNames.add(svc.name);
      merged.services.push({ ...svc });
    }
  }
  return merged;
}

<span class="tok-comment">// Mô phỏng decK thay thế biến &#36;{{ env "DECK_*" }} (hoặc áp deck file patch)</span>
function renderEnvPlaceholders(config, envVars) {
  return {
    ...config,
    services: config.services.map((svc) =&gt; {
      let resolvedUrl = svc.url;
      for (const [key, val] of Object.entries(envVars)) {
        const token = '$' + '{{ env "' + key + '" }}';
        resolvedUrl = resolvedUrl.replaceAll(token, val);
      }
      return { ...svc, url: resolvedUrl };
    }),
  };
}

function planSync(desiredServices, liveServices, selectTags = []) {
  <span class="tok-comment">// Khi có selectTags, decK CHỈ quản lý đối tượng khớp TẤT CẢ tag đã nêu (phép AND).</span>
  const inScope = (svc) =&gt;
    selectTags.length === 0 || selectTags.every((t) =&gt; (svc.tags ?? []).includes(t));

  const scopedLive = liveServices.filter(inScope);
  const desiredByName = new Map(desiredServices.map((s) =&gt; [s.name, s]));
  const liveByName = new Map(scopedLive.map((s) =&gt; [s.name, s]));

  const plan = [];
  for (const [name, d] of desiredByName.entries()) {
    const l = liveByName.get(name);
    if (!l) {
      plan.push({ op: 'CREATE', service: name, detail: &#96;url=&#36;{d.url} timeout=&#36;{d.read_timeout}ms&#96; });
    } else if (l.url !== d.url || l.read_timeout !== d.read_timeout) {
      plan.push({
        op: 'UPDATE',
        service: name,
        detail: &#96;timeout &#36;{l.read_timeout}ms -&gt; &#36;{d.read_timeout}ms&#96;,
      });
    }
  }
  for (const [name] of liveByName.entries()) {
    if (!desiredByName.has(name)) {
      plan.push({
        op: 'DELETE',
        service: name,
        detail: 'NOT present in desired file -&gt; WOULD BE DELETED!',
      });
    }
  }
  return plan;
}

const mainBranchConfig = {
  _format_version: '3.0',
  services: [
    {
      name: 'bookings-service',
      url: 'http://bookings-prod:8080',
      read_timeout: 5000,
      plugins: ['jwt'],
      routes: [{ name: 'bookings-route', path: '/api/bookings' }],
    },
  ],
};

const riskyPR = {
  _format_version: '3.0',
  services: [
    {
      name: 'bookings-service',
      url: 'http://bookings-prod:8080',
      read_timeout: 120000,
      plugins: [],
      routes: [
        { name: 'bookings-route', path: '/api/bookings' },
        { name: 'health-leak', path: '/healthz' },
      ],
      note: 'key=labflow-prod998877',
    },
  ],
};

const fixedPR = {
  _format_version: '3.0',
  services: [
    {
      name: 'bookings-service',
      url: 'http://bookings-prod:8080',
      read_timeout: 8000,
      plugins: ['jwt'],
      routes: [{ name: 'bookings-route', path: '/api/bookings' }],
    },
  ],
};

console.log('=== Part A: Automated PR Policy Gate ===');
const badFindings = runPolicyGate(mainBranchConfig, riskyPR);
console.log(&#96;  Risky PR check -&gt; BLOCKED (&#36;{badFindings.length} violations):&#96;);
for (const v of badFindings) console.log(&#96;    - &#36;{v}&#96;);

const goodFindings = runPolicyGate(mainBranchConfig, fixedPR);
console.log(&#96;  Fixed PR check -&gt; &#36;{goodFindings.length === 0 ? 'PASSED (0 violations)' : 'BLOCKED'}&#96;);

console.log('&#92;n=== Part B: Multi-team merge + env substitution + select_tags blast-radius control ===');
const teamRoomsFile = {
  services: [
    {
      name: 'rooms-service',
      url: '$' + '{{ env "DECK_ROOMS_URL" }}',
      read_timeout: 5000,
      tags: ['team-rooms'],
    },
  ],
};
const teamBookingsFile = {
  services: [
    {
      name: 'bookings-service',
      url: '$' + '{{ env "DECK_BOOKINGS_URL" }}',
      read_timeout: 5000,
      tags: ['team-bookings'],
    },
  ],
};
const prodEnv = {
  DECK_ROOMS_URL: 'http://rooms-prod.internal:3001',
  DECK_BOOKINGS_URL: 'http://bookings-prod.internal:8080',
};

const mergedRaw = mergeTeamFiles([teamRoomsFile, teamBookingsFile]);
const mergedProd = renderEnvPlaceholders(mergedRaw, prodEnv);
console.log('  Merged + env-rendered prod config from 2 team files:');
for (const s of mergedProd.services) {
  console.log(&#96;    - &#36;{s.name} -&gt; &#36;{s.url} | tags=[&#36;{s.tags.join(', ')}]&#96;);
}

const roomsTeamUpdate = [
  { name: 'rooms-service', url: 'http://rooms-prod.internal:3001', read_timeout: 3000, tags: ['team-rooms'] },
];

const dangerPlan = planSync(roomsTeamUpdate, mergedProd.services, []);
console.log('&#92;n  1) Team Rooms runs deck gateway diff WITHOUT select_tags:');
for (const step of dangerPlan) {
  console.log(&#96;    [&#36;{step.op}] &#36;{step.service}: &#36;{step.detail}&#96;);
}

const safePlan = planSync(roomsTeamUpdate, mergedProd.services, ['team-rooms']);
console.log('&#92;n  2) Team Rooms runs deck gateway diff WITH select_tags=["team-rooms"]:');
for (const step of safePlan) {
  console.log(&#96;    [&#36;{step.op}] &#36;{step.service}: &#36;{step.detail}&#96;);
}</code></pre>

<p>Kết quả chạy thật chép nguyên văn trên máy soạn (macOS arm64, Node v22.23.3):</p>
<div class="out">=== Part A: Automated PR Policy Gate ===
  Risky PR check -&gt; BLOCKED (4 violations):
    - [SECRET] Potential secret matched (hardcoded-apikey-value) — use env/vault reference instead
    - [TIMEOUT] Service "bookings-service" read_timeout=120000ms exceeds 30000ms cap
    - [EXPOSURE] Route "health-leak" exposes internal path "/healthz" on public gateway
    - [AUTH-DOWNGRADE] PR removes "jwt" from service "bookings-service" — requires security sign-off
  Fixed PR check -&gt; PASSED (0 violations)

=== Part B: Multi-team merge + env substitution + select_tags blast-radius control ===
  Merged + env-rendered prod config from 2 team files:
    - rooms-service -&gt; http://rooms-prod.internal:3001 | tags=[team-rooms]
    - bookings-service -&gt; http://bookings-prod.internal:8080 | tags=[team-bookings]

  1) Team Rooms runs deck gateway diff WITHOUT select_tags:
    [UPDATE] rooms-service: timeout 5000ms -&gt; 3000ms
    [DELETE] bookings-service: NOT present in desired file -&gt; WOULD BE DELETED!

  2) Team Rooms runs deck gateway diff WITH select_tags=["team-rooms"]:
    [UPDATE] rooms-service: timeout 5000ms -&gt; 3000ms</div>

<p><strong>Phần tương ứng trên Kong 3.9 thật + <code>decK</code> CLI + GitHub Actions</strong> <em>(các khối dưới đây không chạy trong bài — cần Docker, Kong và <code>decK</code> trên máy bạn; hành vi tương đương về nạp nguyên tử, diff, policy gate và <code>select_tags</code> đã chạy thật ở Demo 1 và Demo 2 phía trên)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># === Mô hình A (Gộp trung tâm — dùng được cả chế độ DB lẫn DB-less) ===</span>
<span class="tok-comment"># Chú ý: KHÔNG đặt _info.select_tags trong các tệp đội đem gộp!</span>
<span class="tok-comment"># URL theo môi trường (và bí mật) dùng biến &#36;{{ env "DECK_*" }} (hoặc deck file patch).</span>

<span class="tok-comment"># gateway/base.yaml — phần đầu dùng chung do Platform / Tech Lead giữ</span>
_format_version: "3.0"
consumers:
  <span class="tok-comment"># Khoá riêng cho smoke-test của CI; giá trị thật đi qua biến môi trường, không nằm trong Git</span>
  - username: smoke-test
    tags: [platform]
    keyauth_credentials:
      - key: &#36;{{ env "DECK_SMOKE_API_KEY" }}
        tags: [platform]

<span class="tok-comment"># gateway/services/rooms.yaml — đội Rooms sở hữu (service Node.js)</span>
services:
  - name: rooms-service
    url: &#36;{{ env "DECK_ROOMS_URL" }}
    read_timeout: 5000
    tags: [team-rooms]
    routes:
      - name: rooms-route
        paths: ["/api/rooms"]
        strip_path: true
        methods: ["GET", "POST"]
        tags: [team-rooms]

<span class="tok-comment"># gateway/services/bookings.yaml — đội Bookings sở hữu (service Spring Boot)</span>
services:
  - name: bookings-service
    url: &#36;{{ env "DECK_BOOKINGS_URL" }}
    read_timeout: 8000
    tags: [team-bookings]
    plugins:
      - name: key-auth  <span class="tok-comment"># thiếu khoá =&gt; 401; khoá gửi ở header apikey</span>
        tags: [team-bookings]
    routes:
      - name: bookings-route
        paths: ["/api/bookings"]
        strip_path: false
        methods: ["GET", "POST", "PUT"]
        tags: [team-bookings]

<span class="tok-comment"># === Mô hình B (Mỗi đội sync riêng ở chế độ DB — KHÔNG gộp chéo giữa các đội!) ===</span>
<span class="tok-comment"># gateway/team-rooms-standalone.yaml — đội Rooms tự sync trực tiếp tệp này</span>
_format_version: "3.0"
_info:
  select_tags:
    - team-rooms
services:
  - name: rooms-service
    url: &#36;{{ env "DECK_ROOMS_URL" }}
    read_timeout: 5000
    tags: [team-rooms]</code></pre>

<p><strong>Chuỗi lệnh tự chạy trên máy bạn với Docker + <code>decK</code> (hoặc <code>POST /config</code> cho DB-less):</strong> <em>(đoạn này chưa chạy trên máy soạn — cần container <code>kong:3.9</code> và CLI <code>decK</code>; lưu ý các lệnh hiện đại <code>deck file validate</code> và <code>deck gateway validate/diff/sync</code> truyền tệp làm tham số vị trí, KHÔNG có cờ <code>-s</code> — riêng <code>deck file patch</code> vẫn nhận tệp cần vá qua cờ <code>-s</code> còn tệp patch truyền ở tham số vị trí)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Xuất cấu hình từ một Kong đang chạy ClickOps (chế độ DB) ra Git lần đầu:</span>
deck gateway dump --kong-addr http://127.0.0.1:8001 -o gateway/kong-backup.yaml

<span class="tok-comment"># 2) Mô hình A — Gộp trung tâm (các tệp KHÔNG có _info.select_tags) + kiểm offline LẪN online:</span>
export DECK_ROOMS_URL=http://rooms-service:3001
export DECK_BOOKINGS_URL=http://bookings-service:8080
export DECK_SMOKE_API_KEY=local-smoke-key-change-me   <span class="tok-comment"># chỉ dùng cho lab trên máy</span>
deck file merge gateway/base.yaml gateway/services/rooms.yaml gateway/services/bookings.yaml -o /tmp/kong-merged.yaml
<span class="tok-comment"># Tuỳ chọn ghi đè trường theo môi trường bằng patch (tệp cần vá dùng -s; tệp patch truyền vị trí):</span>
<span class="tok-comment"># deck file patch -s /tmp/kong-merged.yaml patches/staging.yaml -o /tmp/kong-merged.yaml</span>
deck file validate /tmp/kong-merged.yaml                                          <span class="tok-comment"># kiểm offline lược đồ đóng sẵn</span>
deck gateway validate --kong-addr http://127.0.0.1:8001 /tmp/kong-merged.yaml     <span class="tok-comment"># kiểm đầy đủ theo Kong sống + plugin</span>

<span class="tok-comment"># 3) Xem trước diff và áp thay đổi ở chế độ DB (Mô hình A — bản gộp đầy đủ):</span>
deck gateway diff --kong-addr http://127.0.0.1:8001 /tmp/kong-merged.yaml
deck gateway sync --kong-addr http://127.0.0.1:8001 /tmp/kong-merged.yaml

<span class="tok-comment"># 4) Phương án thay thế Mô hình B — Sync riêng từng đội ở chế độ DB (KHÔNG gộp; tệp có _info.select_tags):</span>
deck gateway diff --kong-addr http://127.0.0.1:8001 gateway/team-rooms-standalone.yaml
deck gateway sync --kong-addr http://127.0.0.1:8001 gateway/team-rooms-standalone.yaml

<span class="tok-comment"># 5) Lệnh nạp nguyên tử tương đương cho chế độ DB-less (kong:3.9 với KONG_DATABASE=off):</span>
<span class="tok-comment"># Giải biến &#36;{{ env "DECK_*" }} bằng giá trị THẬT nhờ --populate-env-vars (mặc định chỉ điền giá trị giả!), rồi POST /config:</span>
deck file render --populate-env-vars /tmp/kong-merged.yaml -o /tmp/kong-rendered.yaml
curl -i -X POST http://127.0.0.1:8001/config -F config=@/tmp/kong-rendered.yaml</code></pre>

<p><strong>Bạn sẽ thấy gì khi chạy trên máy có Docker:</strong> <code>deck file validate</code> không in lỗi và thoát mã <code>0</code> theo lược đồ đóng sẵn offline (hoặc báo trường sai và thoát khác 0), trong khi <code>deck gateway validate</code> kiểm đầy đủ toàn bộ cấu hình — kể cả lược đồ các plugin — đối chiếu trực tiếp với Kong đang chạy. <code>deck gateway diff</code> in bảng tóm tắt số mục <code>creating</code>, <code>updating</code>, <code>deleting</code>; ở Mô hình B, nhờ <code>team-rooms-standalone.yaml</code> khai báo <code>_info.select_tags: [team-rooms]</code>, số mục xoá đối với <code>bookings-service</code> sẽ bằng <code>0</code>. Ở chế độ DB-less, <code>deck file render --populate-env-vars</code> thay biến <code>DECK_*</code> thành URL thật (nếu bỏ qua <code>--populate-env-vars</code>, <code>deck file render</code> mặc định chỉ điền giá trị giả khiến <code>POST /config</code> nạp sai URL), rồi <code>POST /config</code> trả <code>HTTP/1.1 201 Created</code> khi hợp lệ, hoặc <code>HTTP/1.1 400 Bad Request</code> chỉ rõ lỗi trường trong khi các route cũ vẫn sống bình thường.</p>

<p><strong>Workflow GitHub Actions GitOps (<code>.github/workflows/gateway-gitops.yml</code> — viết cho Kong chế độ DB, kèm bước thay thế DB-less ngay bên dưới):</strong> <em>(đoạn minh hoạ chưa chạy trên máy soạn — tách riêng runner nội bộ cho staging và production, dùng Mô hình A gộp trung tâm không đặt <code>_info.select_tags</code> trong tệp đội, kiểm smoke-test cả <code>/api/rooms</code> lẫn <code>/api/bookings</code>, và tự quay lui về <code>github.event.before</code> nếu sync hoặc smoke-test hỏng)</em>. Smoke-test đòi gọi không khoá phải nhận <code>401</code>, có khoá phải thành công; điều đó chỉ đúng vì <code>bookings.yaml</code> đã khai <code>key-auth</code> và <code>base.yaml</code> đã khai consumer <code>smoke-test</code>. Thiếu một trong hai, CI sẽ quay lui cả một bản hoàn toàn khoẻ mạnh:</p>

<pre><code class="language-yaml"><span class="tok-comment"># Dành cho Kong chế độ DB (PostgreSQL + decK).</span>
<span class="tok-comment"># Bạn đang làm lab chế độ DB-less (KONG_DATABASE=off) của khoá? Xem bước thay thế POST /config ngay bên dưới!</span>
name: Gateway GitOps
on:
  pull_request:
    paths: ["gateway/**"]
  push:
    branches: ["main"]
    paths: ["gateway/**"]

<span class="tok-comment"># Chạy tuần tự để hai lượt push không bao giờ đua nhau ghi đè gateway</span>
concurrency:
  group: gateway-sync-&#36;{{ github.ref }}
  cancel-in-progress: false

jobs:
  validate-and-diff:
    <span class="tok-comment"># Runner riêng của staging — KHÔNG có đường mạng sang Admin API production</span>
    runs-on: [self-hosted, staging-gateway]
    environment: staging
    env:
      DECK_ROOMS_URL: &#36;{{ vars.STAGING_ROOMS_URL }}
      DECK_BOOKINGS_URL: &#36;{{ vars.STAGING_BOOKINGS_URL }}
      DECK_SMOKE_API_KEY: &#36;{{ secrets.STAGING_SMOKE_API_KEY }}
    steps:
      - uses: actions/checkout@v4
        with:
          ref: &#36;{{ github.sha }}
      - name: Merge and validate declarative config (offline + live staging Kong)
        run: |
          deck file merge gateway/base.yaml gateway/services/rooms.yaml gateway/services/bookings.yaml -o /tmp/kong-merged.yaml
          deck file validate /tmp/kong-merged.yaml
          deck gateway validate --kong-addr "&#36;{{ secrets.STAGING_KONG_ADMIN }}" /tmp/kong-merged.yaml
      - name: Preview diff against staging gateway
        if: github.event_name == 'pull_request'
        run: deck gateway diff --kong-addr "&#36;{{ secrets.STAGING_KONG_ADMIN }}" /tmp/kong-merged.yaml

  sync-and-smoke-test:
    if: github.event_name == 'push' &amp;&amp; github.ref == 'refs/heads/main'
    needs: validate-and-diff
    <span class="tok-comment"># Runner riêng của production + GitHub Environment có người duyệt và khoá chỉ nhánh main</span>
    runs-on: [self-hosted, prod-gateway]
    environment: production
    env:
      DECK_ROOMS_URL: &#36;{{ vars.PROD_ROOMS_URL }}
      DECK_BOOKINGS_URL: &#36;{{ vars.PROD_BOOKINGS_URL }}
      DECK_SMOKE_API_KEY: &#36;{{ secrets.SMOKE_TEST_API_KEY }}
    steps:
      - uses: actions/checkout@v4
        with:
          ref: &#36;{{ github.sha }}
      - name: Sync pinned commit SHA to production Kong (DB mode)
        id: sync
        run: |
          deck file merge gateway/base.yaml gateway/services/rooms.yaml gateway/services/bookings.yaml -o /tmp/kong-merged.yaml
          deck file validate /tmp/kong-merged.yaml
          deck gateway sync --kong-addr "&#36;{{ secrets.PROD_KONG_ADMIN }}" /tmp/kong-merged.yaml
      - name: Front-door smoke-test (/api/rooms + /api/bookings auth)
        id: smoke
        run: |
          sleep 10  <span class="tok-comment"># mặc định các node Kong hỏi DB mỗi ~5 giây (db_update_frequency); thử sớm quá là đo nhầm cấu hình CŨ</span>
          curl -sf "&#36;{{ secrets.PROD_KONG_PROXY }}/api/rooms" &gt; /dev/null
          test "&#36;(curl -s -o /dev/null -w '%{http_code}' "&#36;{{ secrets.PROD_KONG_PROXY }}/api/bookings")" = "401"
          curl -sf -H "apikey: &#36;{{ secrets.SMOKE_TEST_API_KEY }}" "&#36;{{ secrets.PROD_KONG_PROXY }}/api/bookings" &gt; /dev/null
      <span class="tok-comment"># deck sync KHÔNG nguyên tử: có thể hỏng giữa chừng, nên sync lỗi cũng phải quay lui</span>
      - name: Checkout previous known-good commit on failure
        if: failure() &amp;&amp; steps.sync.outcome != 'skipped'
        uses: actions/checkout@v4
        with:
          ref: &#36;{{ github.event.before }}
          path: prev-rev
      - name: Auto-rollback production Kong to previous commit
        if: failure() &amp;&amp; steps.sync.outcome != 'skipped'
        run: |
          deck file merge prev-rev/gateway/base.yaml prev-rev/gateway/services/rooms.yaml prev-rev/gateway/services/bookings.yaml -o /tmp/kong-rollback.yaml
          deck gateway sync --kong-addr "&#36;{{ secrets.PROD_KONG_ADMIN }}" /tmp/kong-rollback.yaml</code></pre>

<div class="callout ok"><p><strong>Bạn đang chạy Kong chế độ DB-less (<code>KONG_DATABASE=off</code>, như trong các bài lab của khoá này)?</strong> Vì Kong DB-less có Admin API chỉ đọc ngoại trừ <code>POST /config</code>, lệnh <code>deck gateway diff</code> và <code>deck gateway sync</code> sẽ không chạy được trên node DB-less. Hãy giữ nguyên <code>deck file merge</code> và <code>deck file validate</code> trong CI, thêm <code>deck file render --populate-env-vars</code> để thay giá trị thật cho các biến <code>&#36;{{ env "DECK_*" }}</code> (thiếu <code>--populate-env-vars</code>, <code>render</code> mặc định chỉ điền giá trị giả), rồi thay các dòng <code>deck gateway sync</code> ở cả bước nạp lẫn bước quay lui bằng lệnh nạp nguyên tử <code>POST /config</code>:</p></div>

<pre><code class="language-bash"><span class="tok-comment"># Bước thay thế cho Kong DB-less (KONG_DATABASE=off) trong bước sync:</span>
deck file merge gateway/base.yaml gateway/services/rooms.yaml gateway/services/bookings.yaml -o /tmp/kong-merged.yaml
deck file validate /tmp/kong-merged.yaml
deck file render --populate-env-vars /tmp/kong-merged.yaml -o /tmp/kong-rendered.yaml
curl -fsS -X POST "&#36;{{ secrets.PROD_KONG_ADMIN }}/config" -F config=@/tmp/kong-rendered.yaml
rm -f /tmp/kong-rendered.yaml   <span class="tok-comment"># tệp này đã chứa khoá thật</span>

<span class="tok-comment"># Và trong bước tự quay lui (render từ prev-rev/):</span>
deck file merge prev-rev/gateway/base.yaml prev-rev/gateway/services/rooms.yaml prev-rev/gateway/services/bookings.yaml -o /tmp/kong-rollback.yaml
deck file render --populate-env-vars /tmp/kong-rollback.yaml -o /tmp/kong-rollback-rendered.yaml
curl -fsS -X POST "&#36;{{ secrets.PROD_KONG_ADMIN }}/config" -F config=@/tmp/kong-rollback-rendered.yaml
rm -f /tmp/kong-rollback-rendered.yaml</code></pre>

<p>Lưu ý một chi tiết thực tế từng lộ ra trong sự cố phát hành ngày <strong>19–20/08/2026</strong> của <code>cuongthai.com</code>: <code>concurrency:</code> trong GitHub Actions chỉ <em>xếp hàng</em> chứ không tự ngăn một lượt cũ chạy đè nếu có thao tác trùng ngoài luồng, vì vậy luôn chốt chặt đúng <code>github.sha</code>, đặt <code>environment: production</code> có người duyệt kèm quy tắc bảo vệ nhánh, chạy smoke-test ngay sau bước sync, và sau mỗi lần CI tự quay lui hãy tạo commit <code>git revert</code> trên <code>main</code> để Git khớp lại với thực tế.</p>

<h3>Góc kẻ xấu &amp; sự cố thật: khi một thay đổi cấu hình sai làm sập cả hệ thống hoặc mở toang cửa sau</h3>
<p><strong>Sự cố thật — Meta / Facebook mất kết nối toàn cầu (04/10/2021):</strong> Theo bài phân tích kỹ thuật chính thức của chính Meta (công bố ngày 05/10/2021), một lệnh thay đổi cấu hình trong đợt bảo trì định kỳ đã vô tình cắt kết nối mạng xương sống giữa các trung tâm dữ liệu. Meta có sẵn một công cụ kiểm tra tự động (audit tool) để chặn những lệnh nguy hiểm như vậy — <em>nhưng chính công cụ kiểm lại có lỗi nên không chặn</em>. Khi mạng xương sống mất kết nối, các máy chủ DNS của Meta tự động rút quảng bá tuyến BGP, khiến Facebook, Instagram và WhatsApp biến mất khỏi Internet suốt nhiều giờ. Nguy hiểm hơn nữa, công cụ nội bộ dùng để tiếp cận sửa lại các thiết bị mạng lại phụ thuộc vào chính mạng lưới vừa sập.</p>
<p><strong>Ba bài học trực tiếp cho đường ống GitOps của API Gateway:</strong> (1) một lỗi cấu hình ở tầng cửa ngõ có bán kính ảnh hưởng toàn hệ thống (sẽ phân tích sâu ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1</a>); (2) đừng bao giờ đặt cược vào một lớp kiểm duy nhất — hãy xếp chồng validate tĩnh, cổng chính sách, xem trước <code>diff</code>, người review thứ hai và kiểm trên staging; và (3) giữ kênh Admin / quay lui độc lập với các route công khai để một route hỏng không tự khoá bạn ở ngoài cửa.</p>

<p><strong>Kẻ xấu nhắm vào quy trình GitOps của gateway ra sao — và cách phòng:</strong></p>
<ul>
  <li><strong>Đòn 1 — Thu hoạch bí mật từ lịch sử Git (Secret Leakage):</strong> Một lập trình viên mệt mỏi dán thẳng API key consumer, khoá ký JWT hoặc mật khẩu Redis vào <code>kong.yml</code> rồi push lên kho Git. Dù commit sau có xoá dòng đó đi, ai có quyền đọc kho (hoặc lấy được token CI) chỉ cần chạy <code>git log -p</code> là lấy trọn chìa khoá. <em>Cách phòng:</em> không bao giờ đặt bí mật trần trong YAML; bật quét bí mật tự động trong CI, nạp bí mật lúc chạy từ Vault/biến môi trường CI (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>) và xoay khoá ngay lập tức nếu lỡ chạm Git.</li>
  <li><strong>Đòn 2 — Lẻn chèn cửa sau hoặc tắt xác thực trong một PR dài:</strong> Kẹp giữa một PR dọn dẹp 400 dòng, kẻ tấn công (hoặc cú copy-paste cẩu thả) gỡ bỏ <code>key-auth</code> khỏi <code>/api/bookings</code> hoặc thêm một route phụ trỏ vào địa chỉ metadata nội bộ (SSRF — học kỹ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a> và OWASP API Security Top 10 2023). <em>Cách phòng:</em> giữ PR nhỏ gọn, bắt buộc duyệt qua <code>CODEOWNERS</code>, cài cổng chính sách tự động (như Demo 2 Phần A) tự chặn mọi thao tác gỡ xác thực hoặc mở đường dẫn nội bộ, và đặt runner CI chạy <code>sync</code> trong mạng riêng để Admin API <code>:8001</code> không bao giờ mở ra Internet.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lớp 1 — Máy dev</span><span class="lz-t">Pre-commit &amp; quét bí mật</span><span class="lz-d">Chặn API key trần, khoá JWT và lỗi cú pháp YAML ngay trước khi commit rời khỏi máy cá nhân.</span></div>
  <div class="lz-step"><span class="lz-k">Lớp 2 — Cổng CI</span><span class="lz-t"><code>validate</code> + Policy Gate + <code>diff</code></span><span class="lz-d">Kiểm lược đồ offline + live chặn tên trường lạ/sai kiểu; Policy Gate tự viết chặn upstream chưa khai báo, gỡ auth, lộ <code>/internal</code>, timeout quá ngưỡng; <code>diff</code> vào staging dán ảnh hưởng thực lên PR.</span></div>
  <div class="lz-step"><span class="lz-k">Lớp 3 — Con người</span><span class="lz-t">Bảo vệ <code>main</code> + <code>CODEOWNERS</code></span><span class="lz-d">Bắt buộc đồng đội duyệt mọi thay đổi route và người phụ trách bảo mật ký cho mọi plugin dùng chung.</span></div>
  <div class="lz-step"><span class="lz-k">Lớp 4 — Khi chạy</span><span class="lz-t">Runner nội bộ + smoke-test + lùi bản</span><span class="lz-d">Sync đúng commit SHA cố định từ mạng riêng, kiểm route thật ngay lập tức và quay lui nếu thấy 404/5xx.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — để máy tính cá nhân HOẶC runner chạy Pull Request chạm tới Admin API production.</strong> Giống hệt sự cố ngày 10/10/2026 trên <code>cuongthai.com</code> khi chạy dev/test bằng khoá R2 thật làm rác bucket production, nếu lập trình viên có thể chạy <code>deck gateway sync --kong-addr https://prod-admin...</code> từ terminal cá nhân, chỉ một cú bấm nhầm phím mũi tên lịch sử lệnh là bay sạch route thật. Nguy hiểm không kém: nếu job của Pull Request chạy chung runner với job production, mã chưa duyệt trong PR có thể gọi thẳng Admin API production! Hãy tách riêng <strong>runner và nhãn mạng</strong> cho staging với production (<code>staging-gateway</code> so với <code>prod-gateway</code>), gắn job production với <code>environment: production</code> bắt buộc người duyệt và chỉ cho chạy từ nhánh <code>main</code>, còn máy dev chỉ làm việc với <code>http://127.0.0.1:8001</code> cục bộ.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Mọi cấu hình gateway nằm trong Git và bắt buộc có người review:</strong> bật branch protection khoá push thẳng lên <code>main</code>, dùng <code>CODEOWNERS</code> giao các tệp bảo mật dùng chung cho nhóm Platform/Senior, và chạy job phát hiện drift theo lịch để báo động ngay nếu trạng thái chạy bị lệch khỏi Git.</li>
  <li><strong>Thử trên staging trước khi lên production:</strong> mọi thay đổi sau khi merge đều kiểm và sync vào staging trước (trên runner <code>staging-gateway</code> riêng), chạy qua kiểm thử hợp đồng và smoke-test rồi mới tiến lên production (cùng phần gốc + tệp đội kèm biến <code>&#36;{{ env "DECK_*" }}</code> hoặc <code>deck file patch</code> trên runner <code>prod-gateway</code> riêng có <code>environment: production</code> duyệt).</li>
  <li><strong>Admin API tuyệt đối không mở ra Internet:</strong> cổng <code>8001</code> chỉ nghe trên <code>127.0.0.1</code> hoặc mạng quản trị nội bộ mà duy nhất runner GitOps chạm tới được — không bao giờ phơi qua Cloudflare hay cổng proxy công khai.</li>
  <li><strong>Mỗi client một khoá riêng có hạn, thu hồi được và nằm ngoài Git:</strong> thông tin xác thực của consumer được quản lý trong vault hoặc quy trình cấp phát riêng thay vì dán trong YAML, giúp xoay khoá bị lộ mà không phải sửa tệp định tuyến. Cẩn thận: <code>deck gateway sync</code> toàn bộ sẽ xoá mọi consumer không có trong tệp. Nếu khoá client được cấp ngoài Git, hãy thêm <code>--skip-consumers</code> vào cả <code>diff</code> lẫn <code>sync</code>, bỏ khối <code>consumers</code> khỏi <code>base.yaml</code> và tạo consumer <code>smoke-test</code> qua chính quy trình đó. (DB-less không có lựa chọn này: <code>POST /config</code> thay trọn cấu hình nên consumer phải nằm trong tệp.)</li>
  <li><strong>Theo dõi độ trễ p95 và tỉ lệ 5xx theo từng route ngay sau mỗi lần sync:</strong> đánh dấu mốc commit SHA của lần sync gateway lên biểu đồ Grafana để hễ lỗi tăng là lần ra đúng dòng YAML thủ phạm trong vài giây.</li>
  <li><strong>Viết sẵn tiêu chí quay lui trước khi bật canary:</strong> khi PR cấu hình thêm nhánh canary theo trọng số (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>), mô tả PR luôn ghi rõ ngưỡng 5xx/p95 dừng phát hành và lệnh <code>git revert</code> quay lui trước lúc bấm merge.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Vì sao công ty quản lý route của Kong bằng tệp YAML trong Git thay vì bấm trên Kong Manager hay bắn <code>curl</code> vào Admin API?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Bấm tay (ClickOps mệnh lệnh) không có bước review, không lưu lịch sử vì sao sửa, và khiến staging trôi lệch dần so với production. Lưu cấu hình khai báo bằng YAML trong Git giúp mọi thay đổi đi qua Pull Request được đồng đội kiểm tra, tái lập giống nhau giữa các môi trường, kiểm lỗi tự động trước khi áp và quay lui tức thì bằng <code>git revert</code>.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Khi Kong chạy chế độ DB-less, nếu ta đẩy một tệp <code>kong.yml</code> lỗi cú pháp vào <code>POST /config</code> thì điều gì xảy ra với các route đang chạy?"
    <br /><em>Lỗi hay gặp:</em> Chỉ nói Git để "sao lưu cho đỡ mất" mà bỏ quên ba giá trị lớn hơn là review như code, chống drift và nạp nguyên tử.</li>
  <li><strong>[Fresher → 1–2 năm] "Phân biệt <code>deck file validate</code>, <code>deck gateway validate</code>, <code>deck gateway diff</code> và <code>deck gateway sync</code> — và vì sao bắt buộc phải chạy <code>diff</code> ngay trên Pull Request?"</strong>
    <br /><em>Câu trả lời mẫu:</em> <code>deck file validate</code> kiểm cú pháp và lược đồ đóng sẵn offline không chạm Kong (nhanh nhưng bắt được ít lỗi hơn); <code>deck gateway validate</code> kiểm tệp đối chiếu trực tiếp với Kong đang chạy (bao gồm cấu hình mọi plugin) mà không ghi thay đổi; <code>deck gateway diff</code> kết nối chỉ đọc tới Admin API ở chế độ DB để in chính xác từng mục CREATE, UPDATE, DELETE sẽ xảy ra; <code>deck gateway sync</code> mới thật sự ghi thay đổi vào Kong. Chạy <code>diff</code> trên PR giúp người review thấy ngay các cú xoá nhầm (ví dụ thiếu tag hoặc chuẩn bị đè mất bản vá nóng) trước khi chạm lưu lượng thật.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao một PR vượt qua cả <code>deck file validate</code> lẫn <code>deck gateway validate</code> xanh 100% mà sau khi <code>sync</code> vẫn có thể đánh sập ứng dụng khách?"
    <br /><em>Lỗi hay gặp:</em> Nhầm tưởng <code>validate</code> xanh nghĩa là cấu hình an toàn — quên mất lỗi logic như gõ sai tên upstream (Kong coi là DNS rồi trả 503 lúc chạy), đổi tên đường dẫn gây 404 hoặc vô tình gỡ plugin xác thực.</li>
  <li><strong>[1–2 năm] "Ba đội microservice dùng chung một cụm Kong. Bạn thiết kế GitOps thế nào để đội A chạy <code>deck gateway sync</code> không vô tình xoá sạch service của đội B?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Chọn dứt khoát <strong>một</strong> trong hai mô hình sạch, không trộn lẫn: <strong>(a) Gộp trung tâm (chạy được cả DB và DB-less):</strong> mỗi đội sửa tệp YAML riêng <em>không</em> đặt <code>_info.select_tags</code>, rồi một pipeline CI trung tâm gộp tất cả bằng <code>deck file merge</code> thành một bản hoàn chỉnh trước khi sync; hoặc <strong>(b) Sync riêng từng đội (chỉ chế độ DB):</strong> mỗi đội gắn nhãn cho tài nguyên của mình (vd <code>tags: [team-rooms]</code>), khai báo <code>_info.select_tags: [team-rooms]</code> trong tệp riêng và sync trực tiếp tệp đó — không gộp chéo các tệp có <code>_info.select_tags</code> khác nhau (vì <code>deck file merge</code> để <code>_info</code> của tệp sau đè tệp trước, còn nếu ghép nhiều tag vào <code>select_tags</code> thì là phép AND nên không đối tượng nào khớp cả hai). Kết hợp <code>CODEOWNERS</code> để đội này không sửa chéo tệp đội kia.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Chuyện gì xảy ra nếu ở Mô hình B, đội A thêm một route mới vào tệp của mình nhưng quên gắn tag <code>team-rooms</code> cho route đó?"
    <br /><em>Lỗi hay gặp:</em> Trộn cả hai mô hình bằng cách đặt <code>_info.select_tags</code> khác nhau ở từng tệp rồi chạy <code>deck file merge</code>, hoặc cho mỗi đội chép cả tệp <code>kong.yml</code> ra ba kho riêng gây đua ghi đè liên tục.</li>
  <li><strong>[3+ năm / System Design] "Giả sử kỹ sư trực sự cố phá luật lúc 3 giờ sáng, bắn thẳng Admin API để hạ rate limit cứu hệ thống. Chuyện gì xảy ra lúc 9 giờ sáng khi CI merge một PR thêm route khác, và quy trình GitOps nên xử lý hotfix khẩn cấp thế nào?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Trước hết cần phân rõ chế độ: bắn <code>PATCH</code> trực tiếp sửa plugin rate limit qua Admin API chỉ xảy ra ở <strong>chế độ có DB</strong> (ở <strong>chế độ DB-less</strong>, Admin API chỉ đọc ngoại trừ <code>POST /config</code>, nên sửa nóng ngoài Git chỉ có thể là đẩy tay cả một tệp YAML ngoài Git qua <code>POST /config</code>). Dù ở chế độ nào, vì <code>deck gateway sync</code> (chế độ DB) hay <code>POST /config</code> từ CI (DB-less) đều kéo trạng thái sống khớp tuyệt đối với Git, lượt CI lúc 9 giờ sáng sẽ âm thầm ghi đè và xoá sạch bản vá lúc 3 giờ sáng — làm sự cố bùng lại! Quy trình GitOps chuẩn xử lý khẩn cấp bằng đường "break-glass PR" (một PR 2 dòng duyệt nhanh đi thẳng vào <code>main</code> để bản vá nằm trong Git ngay lập tức), kết hợp job quét drift định kỳ báo động ngay khi trạng thái sống lệch Git và bắt buộc đưa ngược bản vá vào Git trước lượt deploy kế tiếp.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Làm sao chặn hai lượt merge sát nhau chạy <code>sync</code> ngược thứ tự làm bản cũ đè lên bản mới?"
    <br /><em>Lỗi hay gặp:</em> Trả lời "tắt CI auto-sync đi cho an toàn" thay vì hoàn thiện luồng break-glass PR và phát hiện drift — hoặc tưởng rằng chế độ DB-less cũng <code>PATCH</code> lẻ từng plugin qua Admin API được.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/api-gateway-1-3-khai-bao/01-declarative-reload-and-drift.mjs</code> và đọc từng pha trong output: Phase 2 từ chối nguyên tử <code>400</code> với cả lỗi <code>[SCHEMA]</code> lẫn <code>[POLICY]</code> nhưng giữ <code>rev=1</code> sống nguyên; Phase 3 <code>diffStates</code> vạch mặt 2 điểm trôi do ClickOps; Phase 4 sync về <code>remaining diff=0</code>; Phase 5 smoke-test bắt 404 và tự quay lui.</li>
    <li>Mở <code>chay/api-gateway-1-3-khai-bao/01-declarative-reload-and-drift.mjs</code>, thêm vào hàm <code>validateConfig</code> một luật <code>[POLICY]</code> cấm mọi route có <code>path === '/'</code> (kèm thông báo rõ ràng, vd <code>[POLICY] route "…" forbids catch-all root path "/"</code>). <em>Đừng</em> chỉ thử trên <code>gitCommitV2BrokenSchema</code> (vì đối tượng đó vốn đã bị <code>HTTP 400</code> do bốn lỗi khác!). Hãy tạo một bản sao của <code>gitCommitV1</code> (vốn hợp lệ hoàn toàn), chỉ thêm đúng một route <code>{ name: 'catch-all', path: '/', requireApiKey: false }</code>, gọi <code>postConfig</code> trên bản sao đó và xác nhận nó bị chặn bằng <code>HTTP 400</code> đồng thời danh sách <code>errors</code> in ra đúng thông báo của luật mới, trong khi <code>/api/rooms</code> vẫn trả <code>200</code>. Sau đó trả tệp về trạng thái ban đầu.</li>
    <li>Chạy <code>node chay/api-gateway-1-3-khai-bao/02-gitops-pr-policy-and-select-tags.mjs</code> và quan sát 4 lỗi bị chặn ở Phần A cùng thảm hoạ <code>[DELETE] bookings-service</code> được ngăn chặn nhờ <code>select_tags=["team-rooms"]</code> ở Phần B.</li>
    <li>Trong <code>chay/api-gateway-1-3-khai-bao/02-gitops-pr-policy-and-select-tags.mjs</code>, thêm tệp của đội thứ ba <code>teamNotificationsFile</code> (<code>name: 'notifications-service'</code>, <code>url: '$' + '{{ env "DECK_NOTIFICATIONS_URL" }}'</code>, <code>tags: ['team-notifications']</code>) vào <code>mergeTeamFiles</code> kèm giá trị tương ứng trong <code>prodEnv</code> rồi chạy lại. Kiểm chứng rằng khi không có <code>select_tags</code>, lệnh sync của đội Rooms sẽ xoá <em>cả</em> <code>bookings-service</code> lẫn <code>notifications-service</code>, còn khi có <code>select_tags=["team-rooms"]</code> thì chỉ cập nhật duy nhất <code>rooms-service</code>.</li>
    <li><em>Chuẩn bị cho <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-4-lab-1">Bài 1.4 (Lab 1)</a>:</em> Vẽ nhanh cấu trúc thư mục <code>gateway/</code> cho dự án xuyên suốt bạn đã chọn (ví dụ LabFlow) với từng tệp riêng theo service và viết sẵn 3 đường dẫn smoke-test mà CI cần kiểm sau mỗi lần sync.</li>
  </ol>
  <p><strong>Đạt khi:</strong> cả hai kịch bản Node thoát mã <code>0</code>; luật mới trong <code>validateConfig</code> chặn bản sao của <code>gitCommitV1</code> (chỉ thêm duy nhất <code>path: '/'</code>) bằng <code>HTTP 400</code> và in ra đúng thông báo lỗi của luật <code>path === '/'</code> trong mảng <code>errors</code> mà không làm rớt lưu lượng đang sống; và khi thêm <code>teamNotificationsFile</code> ở Demo 2, chế độ <code>select_tags=["team-rooms"]</code> chỉ sinh đúng 1 dòng <code>[UPDATE]</code> và 0 dòng <code>[DELETE]</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Declarative configuration (Cấu hình khai báo)</span><span class="v">Mô tả trọn vẹn trạng thái đích mong muốn của route, service, upstream, plugin trong một tệp có phiên bản thay vì ra từng lệnh sửa lẻ.</span></div>
  <div class="kv"><span class="k">Imperative / ClickOps (Cấu hình mệnh lệnh / bấm tay)</span><span class="v">Chỉnh sửa trực tiếp gateway đang chạy (ở chế độ DB) bằng từng lệnh <code>curl</code> hoặc bấm tay trên giao diện, dễ trôi cấu hình và khó quay lui.</span></div>
  <div class="kv"><span class="k">GitOps (Vận hành lấy Git làm chuẩn)</span><span class="v">Mô hình coi Git là nguồn sự thật duy nhất, mọi thay đổi đều qua PR review và CI tự đồng bộ gateway khớp với Git.</span></div>
  <div class="kv"><span class="k">Configuration drift (Trôi cấu hình)</span><span class="v">Sự sai lệch âm thầm giữa cấu hình lưu trong Git với cấu hình thật đang chạy trên gateway do các lần sửa nóng ngoài luồng.</span></div>
  <div class="kv"><span class="k">decK (Công cụ khai báo của Kong)</span><span class="v">CLI chính thức của Kong hỗ trợ xuất (dump), gộp (merge), vá (patch), kết xuất (render), kiểm (validate), so lệch (diff) và đồng bộ (sync) cấu hình trong CI/CD.</span></div>
  <div class="kv"><span class="k">select_tags (Nhãn khoanh vùng sở hữu)</span><span class="v">Danh sách tag (<code>_info.select_tags</code>, tính theo phép AND) giới hạn phạm vi quản lý của <code>decK</code> khi sync riêng từng đội ở chế độ DB để không xoá nhầm route đội khác.</span></div>
  <div class="kv"><span class="k">Atomic config reload (Nạp cấu hình nguyên tử)</span><span class="v">Cơ chế tráo tất cả hoặc không gì cả (như <code>POST /config</code> ở DB-less): hợp lệ thì đổi đồng loạt, lỗi thì giữ nguyên bản cũ đang sống.</span></div>
  <div class="kv"><span class="k">Idempotency (Tính luỹ đẳng)</span><span class="v">Đặc tính áp cùng một tệp cấu hình 1 lần hay nhiều lần đều cho ra đúng một trạng thái gateway giống hệt, không sinh rác trùng lặp.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Coi cấu hình gateway là mã nguồn production:</strong> rời bỏ ClickOps sang YAML khai báo (<code>_format_version: "3.0"</code>) trong Git để mọi thay đổi route đều có lịch sử, review và quay lui nhanh bằng <code>git revert</code>.</li>
  <li><strong>Đi đủ vòng lặp GitOps 5 bước:</strong> sửa tệp tách miền dùng biến <code>&#36;{{ env "DECK_*" }}</code> / <code>deck file patch</code> → <code>deck file validate</code> (offline) + <code>deck gateway validate</code> (sống) + cổng chính sách → chạy <code>diff</code> chỉ đọc trên PR → người review duyệt &amp; merge → <code>sync</code> đúng commit SHA (hoặc <code>deck file render --populate-env-vars</code> + <code>POST /config</code> ở DB-less) + smoke-test cửa trước + tự quay lui.</li>
  <li><strong>Chọn một mô hình đa đội, không trộn lẫn:</strong> hoặc gộp trung tâm bằng <code>deck file merge</code> các tệp <em>không</em> có <code>_info.select_tags</code>, hoặc mỗi đội tự sync tệp có <code>_info.select_tags</code> riêng ở chế độ DB (nhớ rằng <code>sync</code> không khoanh vùng sẽ xoá route đội khác và nhiều <code>select_tags</code> là phép AND).</li>
  <li><strong>Xếp đủ ba lớp kiểm tách bạch:</strong> lược đồ Kong/decK chặn tên trường lạ và sai kiểu; cổng chính sách tự viết trong CI chặn tên upstream chưa khai báo (Kong thật coi là DNS và trả <code>503</code> lúc chạy), lộ bí mật, đường <code>/internal</code> và gỡ plugin auth; còn smoke-test bắt bản YAML hợp lệ nhưng làm vỡ URL của client.</li>
  <li><strong>Không để drift từ sửa nóng tích tụ âm thầm:</strong> chạy quét drift theo lịch và đưa cả bản vá khẩn cấp qua luồng PR nhanh để lần deploy sau không xoá mất (và nhớ Admin API DB-less chỉ đọc trừ <code>POST /config</code>).</li>
  <li><strong>Cô lập môi trường, runner và Admin API:</strong> truyền cấu hình staging/production qua biến <code>DECK_*</code> / <code>deck file patch</code>, tách riêng runner <code>staging-gateway</code> với <code>prod-gateway</code> và khoá deploy production bằng <code>environment: production</code> có người duyệt.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🃏</span>
  <span class="lc-body"><span class="lc-title">decK — Cấu hình khai báo chính thức cho Kong</span><span class="lc-sub">Tài liệu gốc cho deck file validate/merge, gateway dump/diff/sync và khoanh vùng bằng select_tags.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Chế độ DB-less &amp; Cấu hình khai báo</span><span class="lc-sub">Cách Kong nạp tệp _format_version: "3.0" và tráo bảng định tuyến nguyên tử qua POST /config không cần DB.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tài liệu tham chiếu cấu hình</span><span class="lc-sub">Tham số declarative_config, quy tắc biến môi trường KONG_* và cấu hình lắng nghe của Admin API.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Báo cáo chính thức về việc một thay đổi cấu hình bảo trì + lỗi công cụ kiểm đã làm gián đoạn toàn hệ thống.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Các rủi ro cấu hình sai bảo mật (Security Misconfiguration) và SSRF cần kiểm trong mọi Pull Request của gateway.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.4 — Lab 1 — One gateway in front of a Node.js and a Spring Boot service|||1.4 — Lab 1 — Một gateway đứng trước service Node.js và Spring Boot",
      slug: "api-gateway-1-4-lab-1",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 1: dựng một cổng vào đứng trước service Node.js (2 bản sao) và Spring Boot, vá 9 lỗi định tuyến/upstream/GitOps đạt 10/10, kiểm bằng curl thật, đối chiếu Kong 3.9 DB-less và hoàn thành Mốc dự án 1.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.4 · Lab 1 &amp; Course Project Milestone 1</span>
<h2>Put one gateway in front of a Node.js and a Spring Boot service, pass 10/10 checks, and verify with curl</h2>
<p class="lead">Routing rules, upstream health checks, and declarative GitOps only click when two different backend stacks sit behind the same front door. In this hands-on lab you will fix nine real Chapter 1 bugs in front of a two-replica Node.js service and a Spring Boot service, verify every route with real <code>curl</code> calls, translate the setup to Kong OSS <code>kong:3.9</code> DB-less, and ship Milestone 1 of your ongoing course project.</p>

<div class="callout ok"><p>↪ Already covered in prerequisite courses: HTTP testing with <code>curl</code> (<a href="/courses/api-design/learn?lessonSlug=api-0-2-bo-cong-cu">API Design 0.2</a>), Nginx <code>proxy_pass</code> &amp; <code>upstream</code> basics (<a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">Nginx 3.1</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1</a>), Spring Boot Actuator safety (<a href="/courses/spring-boot/learn?lessonSlug=sb-15-1-actuator">Spring Boot 15.1</a>), and Docker port publishing &amp; Compose healthchecks (<a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2</a>, <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3</a>).</p></div>
<p><strong>Synthesizing Chapter 1 of this course:</strong> this lab combines all three lessons of Chapter 1 into one unified front door — separating Services and Routes, 4-axis matching, <code>strip_path</code> + <code>service.path</code>, <code>preserve_host</code>, route priority and RFC 3986 path normalization (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1</a>); Upstreams, Round-Robin load balancing, passive failover, active recovery and health-check poisoning defense (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Lesson 1.2</a>); and declarative config validation, policy gates and atomic <code>POST /config</code> reloads (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>).</p>

<h3>Context &amp; real-world ticket (GW-104)</h3>
<p>Picture your second week on a backend OJT team at a software company. Two squads built two independent microservices for a campus portal — <strong>Campus Shuttle &amp; Canteen Hub</strong>: Squad A wrote a <strong>Node.js (Express)</strong> shuttle tracker (two replicas, routes mounted at <code>/routes</code> and <code>/healthz</code>), while Squad B wrote a <strong>Spring Boot (Java)</strong> canteen menu &amp; ordering API (routes mounted under <code>@RequestMapping("/v1/canteen")</code>, with Actuator at <code>/actuator/health</code> and <code>/actuator/env</code>). Think of an office building where two very different companies share one lobby reception desk: the Shuttle company has two counters behind one door (if clerk B takes sick leave, the receptionist sends visitors to clerk A until B checks back in), while the Canteen company keeps its public counter on floor <code>/v1/canteen</code> and its private safe (<code>/actuator/env</code>) in a back room that reception must NEVER direct anyone into.</p>
<p>Right now, the draft gateway only forwards one basic Node.js path cleanly — everything else is broken: Spring Boot returns <code>404</code>, a typo route bleeds into <code>/api/canteen-admin</code>, a <code>POST</code> order hits the wrong route, pagination links leak an internal IP, a <code>../</code> traversal literally dumps Spring Boot&#39;s <code>/actuator/env</code>, all shuttle traffic piles onto replica A, a few <code>400 Bad Request</code> queries knock the healthy Node.js server offline, and a broken declarative push wipes live routes. Your lead assigns you ticket <strong>GW-104</strong>: <em>"Fix all nine Chapter 1 defects until the 10-point grader passes, verify both stacks end-to-end with <code>curl</code>, and provide the matching <code>kong:3.9</code> DB-less Compose bundle for Git review."</em></p>

<div class="note-ct"><strong>Why every check in this ticket mirrors real production incidents (cuongthai.com &amp; Meta):</strong> on <code>cuongthai.com</code> (Cloudflare → Nginx → Docker Compose on one 6 GB RAM VPS), three documented lessons shape how we test gateways: on 02/07/2026 an incomplete build left <code>/api/v1/gifs</code> returning <code>404</code> (motivating automated GET smoke-tests after every change); on 18/08/2026 a wrong Alpine/musl Dockerfile caused a Prisma glibc crash loop and ~7 minutes of <code>502</code> errors (showing why you must smoke-test a built image before pushing and keep the previous working image for instant rollback — a broken image crash-loops every replica equally, so health checks alone cannot rescue it); and Cloudflare cuts off requests exceeding ~100–125 seconds with <code>524</code> (explaining why our declarative policy gate rejects oversized upstream timeouts). At global scale, Meta&#39;s 04/10/2021 outage showed how a single bad routing/network config change that slips past automated validation can take down an entire platform.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Client / curl / Grader</span><span class="lz-v">Sends HTTP traffic to ONE public Proxy port (<code>127.0.0.1:21410</code> starter / <code>:21420</code> reference / <code>:8000</code> Kong) and inspects health/reloads via Admin API (<code>:21411</code> / <code>:21421</code> / <code>127.0.0.1:8001</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Gateway Routing &amp; Policy Plane</span><span class="lz-v">RFC 3986 path normalization → Kong 3.x route priority (matching criteria count like <code>methods</code> first, then regex <code>~</code>/<code>regex_priority</code>, then longest prefix, with boundary guards) → <code>strip_path</code> + <code>service.path</code> + <code>preserve_host</code> + <code>X-Forwarded-Prefix</code> → atomic <code>POST /config</code> policy gate.</span></div>
  <div class="lz-layer"><span class="lz-k">Node.js Upstream (<code>shuttle-upstream</code>)</span><span class="lz-v">Round-Robin across <code>shuttle-node-a</code> and <code>shuttle-node-b</code> (<code>/routes</code>, <code>/healthz</code>), with passive 5xx failover (ignoring 400) and active <code>/healthz</code> recovery.</span></div>
  <div class="lz-layer"><span class="lz-k">Spring Boot Upstream (<code>canteen-upstream</code>)</span><span class="lz-v"><code>canteen-spring</code> exposing <code>/v1/canteen/menus</code>, <code>POST /v1/canteen/orders</code>, internal active probe <code>/actuator/health</code>, and strictly unexposed <code>/actuator/env</code>.</span></div>
</div>

<h3>📋 Lab requirements (Two services, one front door)</h3>
<ol>
  <li><strong>Predict before running:</strong> inspect <code>chay/api-gateway-1-4-lab-1/01-starter-ch1-gateway.mjs</code> first and predict which of <code>C1</code>–<code>C10</code> will pass or fail, then run it to observe the baseline <code>1/10</code> score.</li>
  <li><strong>Fix Spring Boot path composition &amp; prefix boundary (<code>C2</code>, <code>C3</code>):</strong> set <code>canteen-service</code>&#39;s <code>path</code> to <code>'/v1/canteen'</code> so <code>/api/canteen/menus</code> reaches <code>/v1/canteen/menus</code> (<code>200</code>), and tighten route paths to <code>['~/api/canteen$', '/api/canteen/']</code> so <code>/api/canteen-admin/secret</code> returns a gateway <code>404</code> instead of bleeding into Spring Boot.</li>
  <li><strong>Fix route priority, <code>preserve_host</code> &amp; safe path normalization (<code>C4</code>, <code>C5</code>, <code>C6</code>):</strong> match routes by Kong 3.x&#39;s default router rules (as in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1</a>): filter by <code>methods</code>, rank by <strong>more matching criteria first</strong> (<code>methods</code>/<code>hosts</code>/<code>headers</code> + <code>paths</code>), then regex <code>~</code> / <code>regex_priority</code>, then longest plain prefix — notice <code>C4</code> (<code>POST /api/canteen/orders</code>) wins primarily because the <code>GET</code> route is excluded by <code>methods</code>, and even against a method-less prefix route it would still win on criteria count before regex; forward <code>Host</code> and <code>X-Forwarded-Prefix</code> when <code>preserveHost: true</code> so Spring Boot builds <code>http://api.campus.local/api/canteen/menus?page=2</code>; and normalize <code>../</code> after decoding ONLY RFC 3986 unreserved characters (<code>A-Za-z0-9._~-</code>, enough for <code>%2e</code> — keeping <code>%20</code>, <code>%2F</code>, <code>%3F</code> encoded) BEFORE route matching so <code>/api/canteen/../actuator/env</code> returns <code>404</code> without breaking encoded paths.</li>
  <li><strong>Fix Upstream Round-Robin, Passive Failover &amp; Active Recovery (<code>C7</code>, <code>C8</code>, <code>C9</code>):</strong> rotate requests across healthy targets with <code>weight &gt; 0</code> in <code>shuttle-upstream</code> (2-2 split across 4 calls); count ONLY <code>500/502/503/504</code> and upstream connection/timeout errors (NEVER <code>400</code> or client path errors) toward passive failure so bad queries or encoded paths like <code>/api/shuttle/%20</code> cannot poison healthy replicas while a <code>503</code>-failing <code>shuttle-node-b</code> is isolated after 2 failures; and implement <code>runActiveHealthProbes()</code> scheduled every 5 s with <code>setInterval(...).unref()</code> (while the grader invokes it directly twice so tests finish in milliseconds) to probe <code>/healthz</code> and restore <code>shuttle-node-b</code> after 2 consecutive <code>200 OK</code> responses.</li>
  <li><strong>Harden declarative <code>POST /config</code> with a Policy Gate (<code>C10</code>):</strong> validate the entire candidate config BEFORE replacing <code>liveConfig</code> — rejecting unknown upstream names, routes exposing <code>/actuator</code> or <code>/internal</code>, and unsafe timeouts (&gt; 30 s) with <code>400</code> while keeping live traffic at <code>200 OK</code>.</li>
  <li><strong>Verify with real <code>curl</code>, translate to Kong 3.9 DB-less &amp; complete Milestone 1:</strong> inspect real <code>curl -i</code> output across both stacks, review the matching <code>kong.yml</code> + <code>docker-compose.yml</code>, and ship Milestone 1 on your ongoing course project repository.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Normalize &amp; match route</span><span class="lz-d">Decode unreserved <code>%xx</code> only and collapse <code>../</code> first. Rank by matching criteria (<code>methods</code>) first, then regex <code>~</code>/<code>regex_priority</code>, then prefix length.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Rewrite path &amp; headers</span><span class="lz-d">Strip matched route text, prepend <code>service.path</code>, and pass preserved <code>Host</code> + <code>X-Forwarded-Prefix</code> to Spring Boot.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Balance &amp; isolate passively</span><span class="lz-d">Pick next healthy target (<code>weight &gt; 0</code>). Ignore <code>400</code>; mark target <code>UNHEALTHY</code> after 2 consecutive <code>5xx</code> errors.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Recover actively &amp; gate reloads</span><span class="lz-d">Probe <code>/healthz</code> (Node) and <code>/actuator/health</code> (Spring) to auto-recover targets; validate every <code>POST /config</code> before atomic swap.</span></div>
</div>

<h3>▶️ Runnable starter code — sample topic “Campus Shuttle &amp; Canteen Hub”</h3>
<p class="note-ct"><strong>Note on sample topic &amp; measurement environment:</strong> the starter and reference solution intentionally use <em>Campus Shuttle &amp; Canteen Hub</em> — NOT LabFlow Front Door or any of the four suggested course tracks — so you practice every Chapter 1 mechanism without receiving a copy-paste answer for your own project. All Node.js and <code>curl</code> outputs below were captured verbatim on the authoring machine (macOS arm64, Node v22.23.3 — single local run; timings or chunking details may differ slightly on your computer).</p>

<p>Save and run <code>chay/api-gateway-1-4-lab-1/01-starter-ch1-gateway.mjs</code>. Notice why we use Node&#39;s built-in <code>http.request</code> helper (<code>rawRequest</code>) instead of <code>fetch()</code>: browser-spec <code>fetch()</code> forbids setting a custom <code>Host</code> header and automatically collapses <code>../</code> before hitting the wire, whereas <code>rawRequest</code> sends the exact bytes over loopback just like <code>curl -H "Host: ..."</code> and <code>curl --path-as-is</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-4-lab-1/01-starter-ch1-gateway.mjs</span>
<span class="tok-comment">// Starter Lab 1: "Campus Shuttle &amp; Canteen Hub" — One gateway in front of Node.js + Spring Boot.</span>
<span class="tok-comment">// 9 intentional Chapter 1 bugs (C2-C10) to diagnose and fix.</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-1-4-lab-1/01-starter-ch1-gateway.mjs</span>
import http from 'node:http';

const PORT_PROXY = 21410;
const PORT_ADMIN = 21411;
const PORT_SHUTTLE_A = 21412;
const PORT_SHUTTLE_B = 21413;
const PORT_CANTEEN = 21414;

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

const readBody = (req) =&gt;
  new Promise((resolve) =&gt; {
    const chunks = [];
    req.on('data', (c) =&gt; chunks.push(c));
    req.on('end', () =&gt; resolve(Buffer.concat(chunks).toString('utf8')));
  });

<span class="tok-comment">// Raw HTTP client (keeps custom Host headers and raw "../" segments intact on the wire)</span>
function rawRequest(port, { method = 'GET', path = '/', headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) =&gt; {
    const reqHeaders = { ...headers };
    if (body !== null &amp;&amp; reqHeaders['content-length'] === undefined) {
      reqHeaders['content-length'] = Buffer.byteLength(body);
    }
    const req = http.request(
      { host: '127.0.0.1', port, method, path, headers: reqHeaders, timeout: 3000 },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try {
            json = JSON.parse(text);
          } catch {}
          resolve({ status: res.statusCode, headers: res.headers, text, json });
        });
      }
    );
    req.on('timeout', () =&gt; req.destroy(new Error('upstream timeout')));
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

<span class="tok-comment">// ---- 1. Node.js Shuttle replicas (shuttle-node-a &amp; shuttle-node-b) ----</span>
const shuttleState = { aFail: false, bFail: false };

function createShuttleReplica(instanceName, isFailing) {
  return http.createServer((req, res) =&gt; {
    const [pathname, query = ''] = req.url.split('?');
    if (pathname === '/healthz') {
      const code = isFailing() ? 503 : 200;
      res.writeHead(code, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ instance: instanceName, status: code === 200 ? 'UP' : 'DOWN' }));
      return;
    }
    if (isFailing()) {
      res.writeHead(503, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ service: 'shuttle-node', instance: instanceName, error: 'Service Unavailable' }));
      return;
    }
    if (pathname === '/routes') {
      if (query.includes('bad=1')) {
        res.writeHead(400, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ service: 'shuttle-node', instance: instanceName, error: 'Invalid query parameter' }));
        return;
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          service: 'shuttle-node',
          instance: instanceName,
          receivedPath: req.url,
          routes: ['B1-Gate-Dorm', 'B2-Library-Lab'],
        })
      );
      return;
    }
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ service: 'shuttle-node', instance: instanceName, error: 'Not found', receivedPath: req.url }));
  });
}

const shuttleNodeA = createShuttleReplica('shuttle-node-a', () =&gt; shuttleState.aFail);
const shuttleNodeB = createShuttleReplica('shuttle-node-b', () =&gt; shuttleState.bFail);

<span class="tok-comment">// ---- 2. Spring Boot Canteen service simulator (canteen-spring) ----</span>
<span class="tok-comment">// Simulates Spring Boot @RequestMapping("/v1/canteen") + Actuator (/actuator/health, /actuator/env).</span>
<span class="tok-comment">// Normalizes ".." segments on the backend side (as some servers/proxies do) to show why the gateway MUST normalize first.</span>
function resolveBackendPath(rawPath) {
  const [p] = rawPath.split('?');
  const stack = [];
  for (const seg of p.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') stack.pop();
    else stack.push(seg);
  }
  return '/' + stack.join('/');
}

const canteenSpring = http.createServer(async (req, res) =&gt; {
  const resolved = resolveBackendPath(req.url);
  if (resolved === '/actuator/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ status: 'UP', service: 'canteen-spring' }));
    return;
  }
  if (resolved === '/actuator/env') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ warning: 'SENSITIVE_ACTUATOR_LEAK', activeProfiles: ['prod'], secret: 'DB_PASSWORD=demo' }));
    return;
  }
  if (req.method === 'GET' &amp;&amp; resolved === '/v1/canteen/menus') {
    const publicHost = req.headers.host || &#96;127.0.0.1:&#36;{PORT_CANTEEN}&#96;;
    const fwdPrefix = req.headers['x-forwarded-prefix'] || '/v1/canteen';
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        service: 'canteen-spring',
        receivedPath: req.url,
        receivedHost: publicHost,
        nextPage: &#96;http://&#36;{publicHost}&#36;{fwdPrefix}/menus?page=2&#96;,
        menus: ['Pho Bo', 'Com Tam'],
      })
    );
    return;
  }
  if (req.method === 'POST' &amp;&amp; resolved === '/v1/canteen/orders') {
    const raw = await readBody(req);
    let order = {};
    try {
      order = JSON.parse(raw || '{}');
    } catch {}
    res.writeHead(201, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        service: 'canteen-spring',
        receivedPath: req.url,
        orderId: 'ORD-101',
        item: order.item ?? 'unknown',
      })
    );
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ service: 'canteen-spring', error: 'Not found', receivedPath: req.url }));
});

<span class="tok-comment">// ---- 3. Buggy Declarative Config (Chapter 1 starter state) ----</span>
let liveConfig = {
  upstreams: {
    'shuttle-upstream': {
      algorithm: 'round-robin',
      healthPath: '/healthz',
      unhealthyFailures: 2,
      healthySuccesses: 2,
      targets: [
        { name: 'shuttle-node-a', port: PORT_SHUTTLE_A, weight: 100, healthy: true, failCount: 0, okCount: 0 },
        { name: 'shuttle-node-b', port: PORT_SHUTTLE_B, weight: 100, healthy: true, failCount: 0, okCount: 0 },
      ],
    },
    'canteen-upstream': {
      algorithm: 'round-robin',
      healthPath: '/actuator/health',
      unhealthyFailures: 2,
      healthySuccesses: 2,
      targets: [
        { name: 'canteen-spring', port: PORT_CANTEEN, weight: 100, healthy: true, failCount: 0, okCount: 0 },
      ],
    },
  },
  services: {
    'shuttle-service': { upstream: 'shuttle-upstream', path: '', readTimeoutMs: 10000 },
    <span class="tok-comment">// BUG (TODO C2): missing path: '/v1/canteen' -&gt; Spring Boot receives /menus instead of /v1/canteen/menus</span>
    'canteen-service': { upstream: 'canteen-upstream', path: '', readTimeoutMs: 10000 },
    'canteen-orders-service': { upstream: 'canteen-upstream', path: '/v1/canteen/orders', readTimeoutMs: 10000 },
  },
  routes: [
    {
      name: 'shuttle-public-route',
      service: 'shuttle-service',
      paths: ['/api/shuttle/'],
      methods: ['GET'],
      stripPath: true,
      preserveHost: false,
      regexPriority: 0,
    },
    <span class="tok-comment">// BUG (TODO C3, C5): raw prefix '/api/canteen' matches '/api/canteen-admin/secret' too,</span>
    <span class="tok-comment">// and preserveHost is false (leaking internal 127.0.0.1:21414 in Spring Boot links)</span>
    {
      name: 'canteen-menus-route',
      service: 'canteen-service',
      paths: ['/api/canteen'],
      methods: ['GET'],
      stripPath: true,
      preserveHost: false,
      regexPriority: 0,
    },
    <span class="tok-comment">// Deliberately placed AFTER canteen-menus-route to test priority (TODO C4)</span>
    {
      name: 'canteen-create-order',
      service: 'canteen-orders-service',
      paths: ['~/api/canteen/orders$'],
      methods: ['POST'],
      stripPath: true,
      preserveHost: true,
      regexPriority: 0,
    },
  ],
};

<span class="tok-comment">// ---- 4. Buggy Gateway Proxy (port 21410) ----</span>
const proxyServer = http.createServer(async (req, res) =&gt; {
  <span class="tok-comment">// BUG (TODO C6): does NOT normalize '../' or '%2e' before matching routes!</span>
  const [pathname, query = ''] = req.url.split('?');

  <span class="tok-comment">// BUG (TODO C4): scans routes in raw array order and ignores regex priority &amp; methods!</span>
  let matched = null;
  let matchedPrefix = '';
  for (const route of liveConfig.routes) {
    for (const p of route.paths) {
      if (!p.startsWith('~') &amp;&amp; pathname.startsWith(p)) {
        matched = route;
        matchedPrefix = p;
        break;
      }
    }
    if (matched) break;
  }

  if (!matched) {
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no Route matched with those values' }));
    return;
  }

  const service = liveConfig.services[matched.service];
  const upstream = service ? liveConfig.upstreams[service.upstream] : null;
  if (!upstream) {
    res.writeHead(502, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'Bad Gateway: upstream not found' }));
    return;
  }

  <span class="tok-comment">// BUG (TODO C7): always picks targets[0] — no round-robin across replicas!</span>
  const target = upstream.targets[0];
  if (!target || !target.healthy) {
    res.writeHead(503, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no healthy upstream target available' }));
    return;
  }

  let remainder = matched.stripPath ? pathname.slice(matchedPrefix.length) : pathname;
  if (!remainder.startsWith('/')) remainder = '/' + remainder;
  const upstreamPath = (service.path || '') + remainder + (query ? '?' + query : '');
  const reqBody = req.method === 'POST' ? await readBody(req) : null;

  const outHeaders = {};
  if (req.headers['content-type']) outHeaders['content-type'] = req.headers['content-type'];
  <span class="tok-comment">// BUG (TODO C5): omits preserved Host and X-Forwarded-Prefix!</span>

  try {
    const up = await rawRequest(target.port, {
      method: req.method,
      path: upstreamPath,
      headers: outHeaders,
      body: reqBody,
    });

    <span class="tok-comment">// BUG (TODO C8): mistakenly puts HTTP 400 client errors into passive failure count</span>
    <span class="tok-comment">// (Health-Check Poisoning!) and ignores 503 failover.</span>
    if (up.status === 400) {
      target.failCount += 1;
      if (target.failCount &gt;= upstream.unhealthyFailures) target.healthy = false;
    }

    res.writeHead(up.status, {
      'content-type': 'application/json',
      'x-matched-route': matched.name,
      'x-upstream-target': target.name,
    });
    res.end(up.text);
  } catch {
    res.writeHead(502, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'Bad Gateway' }));
  }
});

<span class="tok-comment">// BUG (TODO C9): no active health check probe function — unhealthy targets NEVER recover!</span>
async function runActiveHealthProbes() {
  return;
}

<span class="tok-comment">// ---- 5. Buggy Declarative Admin API (port 21411) ----</span>
const adminServer = http.createServer(async (req, res) =&gt; {
  if (req.method === 'GET' &amp;&amp; req.url === '/upstreams/shuttle-upstream/health') {
    const up = liveConfig.upstreams['shuttle-upstream'];
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        upstream: 'shuttle-upstream',
        targets: up.targets.map((t) =&gt; ({ name: t.name, weight: t.weight, health: t.healthy ? 'HEALTHY' : 'UNHEALTHY' })),
      })
    );
    return;
  }

  <span class="tok-comment">// BUG (TODO C10): blindly overwrites liveConfig without validating dangling upstreams,</span>
  <span class="tok-comment">// forbidden /actuator routes, or unsafe timeouts!</span>
  if (req.method === 'POST' &amp;&amp; req.url === '/config') {
    const nextCfg = JSON.parse((await readBody(req)) || '{}');
    liveConfig = nextCfg;
    res.writeHead(201, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ reloaded: true }));
    return;
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'Admin endpoint not found' }));
});

<span class="tok-comment">// ---- 6. Built-in 10-point Chapter 1 Lab Grader ----</span>
async function runGrader() {
  const results = [];
  const check = (id, pts, title, passed, detail) =&gt; {
    results.push({ id, pts, title, passed, detail });
    console.log(&#96;[&#36;{passed ? 'PASS' : 'FAIL'}] (&#36;{passed ? pts : 0}/&#36;{pts}) &#36;{id} &#36;{title} -&gt; &#36;{detail}&#96;);
  };

  <span class="tok-comment">// C1: Node.js service via /api/shuttle/routes</span>
  const r1 = await rawRequest(PORT_PROXY, { path: '/api/shuttle/routes' });
  check(
    'C1', 1, 'Node.js route /api/shuttle/routes strips prefix to /routes',
    r1.status === 200 &amp;&amp; r1.json?.service === 'shuttle-node' &amp;&amp; r1.json?.receivedPath === '/routes',
    &#96;HTTP &#36;{r1.status}, receivedPath=&#36;{r1.json?.receivedPath ?? 'none'}&#96;
  );

  <span class="tok-comment">// C2: Spring Boot service via /api/canteen/menus -&gt; /v1/canteen/menus</span>
  const r2 = await rawRequest(PORT_PROXY, { path: '/api/canteen/menus' });
  check(
    'C2', 1, 'Spring Boot route composes strip_path + service.path (/v1/canteen/menus)',
    r2.status === 200 &amp;&amp; r2.json?.service === 'canteen-spring' &amp;&amp; r2.json?.receivedPath === '/v1/canteen/menus',
    &#96;HTTP &#36;{r2.status}, receivedPath=&#36;{r2.json?.receivedPath ?? 'none'}&#96;
  );

  <span class="tok-comment">// C3: Raw prefix boundary guard (/api/canteen-admin/secret must 404 at gateway)</span>
  const r3 = await rawRequest(PORT_PROXY, { path: '/api/canteen-admin/secret' });
  check(
    'C3', 1, 'Prefix boundary blocks /api/canteen-admin/secret at gateway (404)',
    r3.status === 404 &amp;&amp; r3.json?.message === 'no Route matched with those values',
    &#96;HTTP &#36;{r3.status}, service=&#36;{r3.json?.service ?? 'gateway'}&#96;
  );

  <span class="tok-comment">// C4: Regex + POST method route wins over earlier broad GET route</span>
  const r4 = await rawRequest(PORT_PROXY, {
    method: 'POST',
    path: '/api/canteen/orders',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ item: 'Pho Bo' }),
  });
  check(
    'C4', 1, 'Regex POST /api/canteen/orders beats broad route (201)',
    r4.status === 201 &amp;&amp; r4.headers['x-matched-route'] === 'canteen-create-order' &amp;&amp; r4.json?.item === 'Pho Bo',
    &#96;HTTP &#36;{r4.status}, route=&#36;{r4.headers['x-matched-route'] ?? 'none'}&#96;
  );

  <span class="tok-comment">// C5: preserve_host + X-Forwarded-Prefix keeps public host in Spring Boot links</span>
  const r5 = await rawRequest(PORT_PROXY, {
    path: '/api/canteen/menus',
    headers: { host: 'api.campus.local' },
  });
  check(
    'C5', 1, 'preserve_host keeps api.campus.local in Spring Boot nextPage link',
    r5.status === 200 &amp;&amp; r5.json?.nextPage === 'http://api.campus.local/api/canteen/menus?page=2',
    &#96;HTTP &#36;{r5.status}, nextPage=&#36;{r5.json?.nextPage ?? 'none'}&#96;
  );

  <span class="tok-comment">// C6: RFC 3986 normalization blocks raw ../actuator/env traversal</span>
  const r6 = await rawRequest(PORT_PROXY, { path: '/api/canteen/../actuator/env' });
  check(
    'C6', 1, 'Path normalization blocks /api/canteen/../actuator/env (404)',
    r6.status === 404 &amp;&amp; !r6.json?.secret,
    &#96;HTTP &#36;{r6.status}, leak=&#36;{r6.json?.warning ?? 'none'}&#96;
  );

  <span class="tok-comment">// C7: Round-robin across shuttle-node-a and shuttle-node-b (4 calls -&gt; 2 each)</span>
  const hits = { 'shuttle-node-a': 0, 'shuttle-node-b': 0 };
  for (let i = 0; i &lt; 4; i++) {
    const r = await rawRequest(PORT_PROXY, { path: '/api/shuttle/routes' });
    if (r.status === 200 &amp;&amp; hits[r.json?.instance] !== undefined) hits[r.json.instance] += 1;
  }
  check(
    'C7', 1, 'Round-robin balances 4 calls evenly (2 node-a, 2 node-b)',
    hits['shuttle-node-a'] === 2 &amp;&amp; hits['shuttle-node-b'] === 2,
    &#96;node-a=&#36;{hits['shuttle-node-a']}, node-b=&#36;{hits['shuttle-node-b']}&#96;
  );

  <span class="tok-comment">// C8: 400 client errors do NOT poison health, while 503 trips passive failover</span>
  for (let i = 0; i &lt; 3; i++) {
    await rawRequest(PORT_PROXY, { path: '/api/shuttle/routes?bad=1' });
  }
  const after400 = await rawRequest(PORT_PROXY, { path: '/api/shuttle/routes' });
  shuttleState.bFail = true;
  const failoverStatuses = [];
  for (let i = 0; i &lt; 6; i++) {
    const r = await rawRequest(PORT_PROXY, { path: '/api/shuttle/routes' });
    failoverStatuses.push(&#96;&#36;{r.status}:&#36;{r.headers['x-upstream-target'] ?? 'none'}&#96;);
  }
  const healthDown = await rawRequest(PORT_ADMIN, { path: '/upstreams/shuttle-upstream/health' });
  const targetB = healthDown.json?.targets?.find((t) =&gt; t.name === 'shuttle-node-b');
  const lastTwoOkOnA = failoverStatuses.slice(-2).every((s) =&gt; s === '200:shuttle-node-a');
  check(
    'C8', 1, 'Anti-poisoning (400 ignored) + passive failover isolates failing node-b',
    after400.status === 200 &amp;&amp; targetB?.health === 'UNHEALTHY' &amp;&amp; lastTwoOkOnA,
    &#96;after400=&#36;{after400.status}, node-b=&#36;{targetB?.health ?? 'unknown'}, last2=[&#36;{failoverStatuses.slice(-2).join(',')}]&#96;
  );

  <span class="tok-comment">// C9: Active health check recovers shuttle-node-b automatically after 2 healthy probes</span>
  shuttleState.bFail = false;
  await runActiveHealthProbes();
  await runActiveHealthProbes();
  const healthUp = await rawRequest(PORT_ADMIN, { path: '/upstreams/shuttle-upstream/health' });
  const targetBUp = healthUp.json?.targets?.find((t) =&gt; t.name === 'shuttle-node-b');
  const recInstances = [];
  for (let i = 0; i &lt; 2; i++) {
    const r = await rawRequest(PORT_PROXY, { path: '/api/shuttle/routes' });
    recInstances.push(r.json?.instance ?? 'none');
  }
  check(
    'C9', 1, 'Active health check recovers node-b and restores rotation',
    targetBUp?.health === 'HEALTHY' &amp;&amp; recInstances.includes('shuttle-node-b'),
    &#96;node-b=&#36;{targetBUp?.health ?? 'unknown'}, next2=[&#36;{recInstances.join(',')}]&#96;
  );

  <span class="tok-comment">// C10: Declarative POST /config rejects /actuator leak &amp; dangling upstream; live routes survive</span>
  const badActuator = await rawRequest(PORT_ADMIN, {
    method: 'POST',
    path: '/config',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      upstreams: liveConfig.upstreams,
      services: liveConfig.services,
      routes: [{ name: 'leak-actuator', service: 'canteen-service', paths: ['/actuator/env'], methods: ['GET'], stripPath: false }],
    }),
  });
  const badRef = await rawRequest(PORT_ADMIN, {
    method: 'POST',
    path: '/config',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      upstreams: liveConfig.upstreams,
      services: { 'broken-svc': { upstream: 'ghost-upstream', path: '', readTimeoutMs: 5000 } },
      routes: [{ name: 'ghost-route', service: 'broken-svc', paths: ['/api/ghost/'], methods: ['GET'], stripPath: true }],
    }),
  });
  const liveAfter = await rawRequest(PORT_PROXY, { path: '/api/canteen/menus' });
  check(
    'C10', 1, 'Declarative POST /config policy gate rejects bad configs (400) &amp; live routes survive (200)',
    badActuator.status === 400 &amp;&amp; badRef.status === 400 &amp;&amp; liveAfter.status === 200,
    &#96;actuatorPush=&#36;{badActuator.status}, danglingRef=&#36;{badRef.status}, liveAfter=&#36;{liveAfter.status}&#96;
  );

  const earned = results.reduce((sum, r) =&gt; sum + (r.passed ? r.pts : 0), 0);
  console.log(&#96;&#92;n=== LAB 1 STARTER SCORE: &#36;{earned}/10 (pass threshold: 7/10) ===&#96;);
  process.exitCode = earned === 10 ? 0 : 1;
}

const safetyTimer = setTimeout(() =&gt; {
  console.error('Safety timeout hit — exiting.');
  process.exit(1);
}, 12000);
safetyTimer.unref();

try {
  await Promise.all([
    listen(shuttleNodeA, PORT_SHUTTLE_A),
    listen(shuttleNodeB, PORT_SHUTTLE_B),
    listen(canteenSpring, PORT_CANTEEN),
    listen(proxyServer, PORT_PROXY),
    listen(adminServer, PORT_ADMIN),
  ]);
  await runGrader();
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([
    close(proxyServer),
    close(adminServer),
    close(shuttleNodeA),
    close(shuttleNodeB),
    close(canteenSpring),
  ]);
}</code></pre>

<p>Real baseline output from <code>node chay/api-gateway-1-4-lab-1/01-starter-ch1-gateway.mjs</code> (exits with code <code>1</code>):</p>
<div class="out">[PASS] (1/1) C1 Node.js route /api/shuttle/routes strips prefix to /routes -&gt; HTTP 200, receivedPath=/routes
[FAIL] (0/1) C2 Spring Boot route composes strip_path + service.path (/v1/canteen/menus) -&gt; HTTP 404, receivedPath=/menus
[FAIL] (0/1) C3 Prefix boundary blocks /api/canteen-admin/secret at gateway (404) -&gt; HTTP 404, service=canteen-spring
[FAIL] (0/1) C4 Regex POST /api/canteen/orders beats broad route (201) -&gt; HTTP 404, route=canteen-menus-route
[FAIL] (0/1) C5 preserve_host keeps api.campus.local in Spring Boot nextPage link -&gt; HTTP 404, nextPage=none
[FAIL] (0/1) C6 Path normalization blocks /api/canteen/../actuator/env (404) -&gt; HTTP 200, leak=SENSITIVE_ACTUATOR_LEAK
[FAIL] (0/1) C7 Round-robin balances 4 calls evenly (2 node-a, 2 node-b) -&gt; node-a=4, node-b=0
[FAIL] (0/1) C8 Anti-poisoning (400 ignored) + passive failover isolates failing node-b -&gt; after400=503, node-b=HEALTHY, last2=[503:none,503:none]
[FAIL] (0/1) C9 Active health check recovers node-b and restores rotation -&gt; node-b=HEALTHY, next2=[none,none]
[FAIL] (0/1) C10 Declarative POST /config policy gate rejects bad configs (400) &amp; live routes survive (200) -&gt; actuatorPush=201, danglingRef=201, liveAfter=404

=== LAB 1 STARTER SCORE: 1/10 (pass threshold: 7/10) ===</div>

<p>Read those failures like an on-call detective: in <code>C3</code>, notice <code>service=canteen-spring</code> — both gateway and Spring Boot returned <code>404</code>, so a careless check on status code alone would miss that <code>/api/canteen-admin/secret</code> leaked past the front door into Spring Boot! In <code>C6</code>, the unnormalized <code>../actuator/env</code> literally returned <code>HTTP 200, leak=SENSITIVE_ACTUATOR_LEAK</code>. And in <code>C8</code>, just three bad client queries (<code>400</code>) knocked the healthy <code>shuttle-node-a</code> offline (<code>after400=503</code>) while failing <code>node-b</code> stayed marked <code>HEALTHY</code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — raw string prefix bleed AND the regex <code>strip_path: true</code> surprise.</strong> In Kong 3.x, plain prefix paths match raw substrings (not path segments): <code>paths: ["/api/canteen"]</code> matches <code>/api/canteen-admin/secret</code> too! Close that gap with <code>paths: ["~/api/canteen$", "/api/canteen/"]</code>. Second subtle catch: when a regex route like <code>paths: ["~/api/canteen/orders$"]</code> has <code>strip_path: true</code>, Kong strips the <strong>entire matched regex string</strong> (<code>/api/canteen/orders</code>), leaving an empty suffix. That is why <code>canteen-orders-service</code> sets <code>path: /v1/canteen/orders</code> while still pointing at the same <code>canteen-upstream</code> — if you attached that regex route to <code>canteen-service</code> (<code>path: /v1/canteen</code>) with <code>strip_path: true</code>, Spring Boot would receive <code>/v1/canteen</code> instead of <code>/v1/canteen/orders</code> and return <code>404</code>!</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — leaking Spring Boot Actuator or poisoning health checks with HTTP 400.</strong> Spring Boot Actuator&#39;s <code>/actuator/health</code> is ideal for Kong&#39;s <em>internal</em> active health probe, but exposing <code>/actuator/*</code> on a public route (or skipping RFC 3986 normalization in a custom proxy) lets attackers hit <code>/actuator/env</code> or <code>/actuator/heapdump</code>. On real Spring Boot, lock Actuator down inside <code>application.yml</code> (<code>management.endpoints.web.exposure.include=health</code>). Watch out for <code>server.forward-headers-strategy=framework</code>: that setting turns on <code>ForwardedHeaderFilter</code>, which <strong>strips <code>X-Forwarded-Prefix</code> from the request</strong> — so a controller reading <code>@RequestHeader("X-Forwarded-Prefix")</code> directly will fall back to its default (<code>/v1/canteen</code>) and break <code>C5</code>! Leave <code>framework</code> off when reading raw headers directly; only enable it if you build links with <code>ServletUriComponentsBuilder</code>, and in that case account for <code>service.path</code> (<code>/v1/canteen</code>) so the path segment is not duplicated. Finally, NEVER include <code>400</code> or <code>404</code> in <code>passive.unhealthy.http_statuses</code> — otherwise any stranger sending malformed query strings triggers self-inflicted downtime.</p></div>

<h3>💡 Three-tier hints (try first before reading)</h3>
<p>Fix your own copy of <code>01-starter-ch1-gateway.mjs</code> one check at a time. Open Tier 1 for direction; read Tier 2 or Tier 3 only when a specific check stays red.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Where each defect lives</div><div class="lz-nsub"><strong>C2 &amp; C5:</strong> fix <code>canteen-service.path = '/v1/canteen'</code> first so <code>/api/canteen/menus</code> reaches Spring Boot (once C2 passes, C5 will reveal <code>127.0.0.1:21414</code> until you set <code>preserveHost: true</code> and forward <code>host</code> + <code>x-forwarded-prefix</code>). <strong>C3–C4:</strong> tighten <code>canteen-menus-route.paths</code> to <code>['~/api/canteen$', '/api/canteen/']</code> and write a Kong 3.x matcher that filters by <code>methods</code> first (which is primarily why <code>POST /api/canteen/orders</code> bypasses the <code>GET</code> route!), then ranks more matching criteria first, then regex <code>~</code> / <code>regex_priority</code>, then longest prefix. <strong>C6:</strong> run a stack-based <code>normalizePath()</code> at the top of <code>proxyServer</code> that decodes ONLY unreserved <code>%xx</code> (<code>A-Za-z0-9._~-</code>, enough for <code>%2e</code>). <strong>C7–C9:</strong> add a per-upstream <code>rrIndex</code> over healthy <code>weight &gt; 0</code> targets, restrict passive failures to <code>500/502/503/504</code> plus network/timeout errors, and run <code>runActiveHealthProbes()</code> via <code>setInterval(...).unref()</code>. <strong>C10:</strong> validate candidate config in <code>POST /config</code> BEFORE assigning <code>liveConfig</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Subtle edge cases that trip people up</div><div class="lz-nsub"><strong>Never blindly call <code>decodeURIComponent()</code> in a proxy:</strong> decoding <code>%20</code>, <code>%2F</code>, or <code>%3F</code> turns <code>/api/shuttle/%20</code> into an unescaped space, causing Node&#39;s <code>http.request</code> to throw <code>ERR_UNESCAPED_CHARACTERS</code> — and if your <code>catch</code> block blindly increments <code>failCount</code>, four client requests poison both replicas offline! Decode ONLY RFC 3986 unreserved characters (<code>A-Za-z0-9._~-</code>) and only increment <code>failCount</code> on true connection/timeout error codes (<code>ECONNREFUSED</code>, <code>ETIMEDOUT</code>, etc.). <strong>Path join &amp; regex anchoring:</strong> when <code>~/api/canteen/orders$</code> is stripped, <code>joinPaths('/v1/canteen/orders', '')</code> must not add a trailing slash; anchor regexes with <code>new RegExp('^(?:' + pattern.slice(1) + ')')</code>; strip trailing <code>/</code> from <code>X-Forwarded-Prefix</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Near-solution checklist before comparing</div><div class="lz-nsub">1) <code>normalizePath(rawPathname)</code> decodes ONLY unreserved <code>%xx</code> (<code>A-Za-z0-9._~-</code>) and collapses <code>..</code> before route lookup. 2) <code>findBestRoute</code> filters by <code>methods</code> first, then sorts by <code>criteriaCount</code> (number of matched criteria, e.g. <code>paths</code> + <code>methods</code>) FIRST, then <code>isRegex</code>, then <code>regexPriority</code>, then longest <code>matchedText</code> (matching <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1</a>). 3) <code>pickNextHealthyTarget</code> filters <code>t.weight &gt; 0 &amp;&amp; t.healthy</code> and advances <code>upstream.rrIndex</code>. 4) Passive check increments <code>target.failCount</code> ONLY on <code>[500,502,503,504]</code> or connection/timeout errors (never 4xx or <code>ERR_UNESCAPED_CHARACTERS</code>), resetting <code>failCount = 0</code> on 2xx/3xx. 5) <code>runActiveHealthProbes</code> runs on a 5 s <code>setInterval(...).unref()</code> background timer (and is called directly twice by the grader for fast tests). 6) <code>validateConfig</code> rejects missing upstreams/services, <code>readTimeoutMs &gt; 30000</code>, and routes containing <code>/actuator</code> or <code>/internal</code>.</div></div></div>
</div>

<h3>📏 Grading rubric (10 points total, pass at 7/10)</h3>
<table>
  <thead>
    <tr><th>Check</th><th>Chapter 1 skill verified</th><th>Expected behavior</th><th>Points</th></tr>
  </thead>
  <tbody>
    <tr><td><code>C1</code></td><td>Node.js route + <code>strip_path</code> (Lesson 1.1)</td><td><code>GET /api/shuttle/routes</code> reaches <code>shuttle-node</code> as <code>/routes</code> (<code>200</code>)</td><td>1</td></tr>
    <tr><td><code>C2</code></td><td>Spring Boot <code>strip_path</code> + <code>service.path</code> (Lesson 1.1)</td><td><code>GET /api/canteen/menus</code> reaches <code>canteen-spring</code> as <code>/v1/canteen/menus</code> (<code>200</code>)</td><td>1</td></tr>
    <tr><td><code>C3</code></td><td>Raw prefix boundary guard (Lesson 1.1)</td><td><code>GET /api/canteen-admin/secret</code> blocked at gateway with <code>404</code> (not forwarded)</td><td>1</td></tr>
    <tr><td><code>C4</code></td><td>Criteria-first, method &amp; regex priority (Lesson 1.1)</td><td><code>POST /api/canteen/orders</code> excludes the <code>GET</code> route and matches <code>canteen-create-order</code> (<code>201</code>)</td><td>1</td></tr>
    <tr><td><code>C5</code></td><td><code>preserve_host</code> + <code>X-Forwarded-Prefix</code> (Lesson 1.1)</td><td>Spring Boot builds <code>http://api.campus.local/api/canteen/menus?page=2</code></td><td>1</td></tr>
    <tr><td><code>C6</code></td><td>RFC 3986 normalization vs <code>../actuator/env</code> (Lesson 1.1)</td><td>Raw <code>/api/canteen/../actuator/env</code> returns gateway <code>404</code>, zero leak</td><td>1</td></tr>
    <tr><td><code>C7</code></td><td>Upstream Round-Robin load balancing (Lesson 1.2)</td><td>4 shuttle calls split evenly: 2 <code>shuttle-node-a</code>, 2 <code>shuttle-node-b</code></td><td>1</td></tr>
    <tr><td><code>C8</code></td><td>Anti-poisoning + passive 5xx failover (Lesson 1.2)</td><td>3 × <code>400</code> ignored; failing <code>node-b</code> (<code>503</code>) isolated as <code>UNHEALTHY</code></td><td>1</td></tr>
    <tr><td><code>C9</code></td><td>Active health check recovery (Lesson 1.2)</td><td>5 s probe timer (invoked twice by grader) sees 2 × <code>200</code> on <code>/healthz</code> and restores <code>node-b</code></td><td>1</td></tr>
    <tr><td><code>C10</code></td><td>Declarative <code>POST /config</code> policy gate (Lesson 1.3)</td><td><code>/actuator</code> leak &amp; dangling upstream rejected (<code>400</code>); live routes stay <code>200</code></td><td>1</td></tr>
  </tbody>
</table>

<h3>🔍 Verifying both services with real <code>curl</code> (Two services, one front door)</h3>
<p>Automated tests prove logic, but on the job you always verify a gateway with <code>curl -i</code> so you can inspect the <strong>status line, custom routing headers, and JSON body</strong> with your own eyes. Notice the three flags every backend developer uses on gateways: <code>-i</code> prints response headers (showing <code>x-matched-route</code> and <code>x-upstream-target</code>), <code>-H &#39;Host: ...&#39;</code> tests virtual-host &amp; <code>preserve_host</code> behavior locally without touching <code>/etc/hosts</code>, and <code>--path-as-is</code> stops <code>curl</code> from normalizing <code>../</code> before sending so you truly test the gateway&#39;s security boundary.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Check 1</span><span class="lz-t">Two calls to Node.js</span><span class="lz-d">Run <code>curl -i</code> twice on <code>/api/shuttle/routes</code> and verify our single-process Node demo alternates <code>x-upstream-target</code> <code>a</code> → <code>b</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Check 2</span><span class="lz-t">GET + POST to Spring Boot</span><span class="lz-d">Verify <code>Host: api.campus.local</code> survives into <code>nextPage</code>, and <code>POST /api/canteen/orders</code> returns <code>201 Created</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Check 3</span><span class="lz-t">Boundary, traversal &amp; <code>%20</code></span><span class="lz-d">Confirm <code>/api/canteen-admin/secret</code> and <code>--path-as-is ../actuator/env</code> return <code>404</code>, and <code>/api/shuttle/%20</code> does NOT poison target health.</span></div>
  <div class="lz-step"><span class="lz-k">Check 4</span><span class="lz-t">Admin policy gate &amp; live health</span><span class="lz-d">Confirm <code>POST /config</code> blocks <code>/actuator/env</code> with <code>400</code> and <code>GET /upstreams/shuttle-upstream/health</code> reads live health state from <code>02</code>.</span></div>
</div>

<p>Save <code>03-curl-verification.mjs</code> in the same folder as <code>02-reference-ch1-gateway.mjs</code>. Instead of spinning up a stripped-down mock, <code>03-curl-verification.mjs</code> imports <code>createReferenceGateway</code> directly from <code>02-reference-ch1-gateway.mjs</code> (so health checks, safe <code>%20</code> handling, and the <code>POST /config</code> policy gate are all real). Better yet, you can point it at a live gateway process by setting <code>PROXY_URL</code> and <code>ADMIN_URL</code> — for example after starting the reference server with <code>node chay/api-gateway-1-4-lab-1/02-reference-ch1-gateway.mjs --serve</code> (ports <code>21420</code>/<code>21421</code>). Note that <code>01-starter-ch1-gateway.mjs</code> does <em>not</em> include a <code>--serve</code> mode (it runs the grader and closes all ports on exit); to aim <code>03-curl-verification.mjs</code> at your fixed starter instead, replace the bottom runner block in your starter copy so it only calls <code>listen(...)</code> (without <code>runGrader()</code> or <code>close(...)</code>), keep it running, and pass <code>PROXY_URL=http://127.0.0.1:21410 ADMIN_URL=http://127.0.0.1:21411</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-4-lab-1/03-curl-verification.mjs</span>
<span class="tok-comment">// Runs real &#96;curl -i&#96; verification against the ACTUAL reference gateway from 02-reference-ch1-gateway.mjs</span>
<span class="tok-comment">// (including real health-check state, anti-poisoning %20 check, and declarative POST /config policy gate),</span>
<span class="tok-comment">// OR against a long-running gateway (e.g. &#96;02 --serve&#96; on 21420/21421, or a fixed starter copy kept listening on 21410/21411) when PROXY_URL / ADMIN_URL are provided.</span>
<span class="tok-comment">// Run standalone: node chay/api-gateway-1-4-lab-1/03-curl-verification.mjs</span>
<span class="tok-comment">// Against 02 --serve: PROXY_URL=http://127.0.0.1:21420 ADMIN_URL=http://127.0.0.1:21421 node chay/api-gateway-1-4-lab-1/03-curl-verification.mjs</span>
<span class="tok-comment">// Against fixed starter kept listening: PROXY_URL=http://127.0.0.1:21410 ADMIN_URL=http://127.0.0.1:21411 node chay/api-gateway-1-4-lab-1/03-curl-verification.mjs</span>
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createReferenceGateway } from './02-reference-ch1-gateway.mjs';

const execFileAsync = promisify(execFile);

const externalProxy = process.env.PROXY_URL;
const externalAdmin = process.env.ADMIN_URL;

async function runCurl(label, args) {
  const pretty = args.map((a) =&gt; (/[&#92;s{}"']/.test(a) ? &#96;'&#36;{a}'&#96; : a)).join(' ');
  console.log(&#96;&#92;n$ curl &#36;{pretty}&#96;);
  const { stdout } = await execFileAsync('curl', ['-sS', ...args], { timeout: 5000 });
  const filtered = stdout
    .replace(/&#92;r&#92;n/g, '&#92;n')
    .split('&#92;n')
    .filter((line) =&gt; !/^Date:|^Connection:|^Keep-Alive:|^Content-Length:/i.test(line))
    .join('&#92;n')
    .trim();
  console.log(&#96;[&#36;{label}]&#92;n&#36;{filtered}&#96;);
}

const gw = externalProxy
  ? null
  : createReferenceGateway({
      portProxy: 21425,
      portAdmin: 21426,
      portShuttleA: 21427,
      portShuttleB: 21428,
      portCanteen: 21429,
    });

const proxyBase = externalProxy ?? &#96;http://127.0.0.1:&#36;{gw.ports.portProxy}&#96;;
const adminBase = externalAdmin ?? &#96;http://127.0.0.1:&#36;{gw.ports.portAdmin}&#96;;

const safetyTimer = setTimeout(() =&gt; process.exit(1), 15000);
safetyTimer.unref();

try {
  if (gw) await gw.start();

  await runCurl('1a. Node.js Shuttle (Round-Robin #1)', ['-i', &#96;&#36;{proxyBase}/api/shuttle/routes&#96;]);
  await runCurl('1b. Node.js Shuttle (Round-Robin #2)', ['-i', &#96;&#36;{proxyBase}/api/shuttle/routes&#96;]);
  await runCurl('2. Spring Boot Canteen GET + preserve_host', ['-i', '-H', 'Host: api.campus.local', &#96;&#36;{proxyBase}/api/canteen/menus&#96;]);
  await runCurl('3. Spring Boot Canteen POST (method + regex route)', ['-i', '-X', 'POST', '-H', 'Content-Type: application/json', '-d', '{"item":"Pho Bo","qty":1}', &#96;&#36;{proxyBase}/api/canteen/orders&#96;]);
  await runCurl('4. Boundary guard blocks /api/canteen-admin', ['-i', &#96;&#36;{proxyBase}/api/canteen-admin/secret&#96;]);
  await runCurl('5. Path traversal --path-as-is blocked (404)', ['-i', '--path-as-is', &#96;&#36;{proxyBase}/api/canteen/../actuator/env&#96;]);
  await runCurl('6. Encoded %20 does NOT poison upstream health (404)', ['-i', &#96;&#36;{proxyBase}/api/shuttle/%20&#96;]);
  await runCurl('7. Admin POST /config policy gate blocks /actuator/env (400)', [
    '-i', '-X', 'POST', '-H', 'Content-Type: application/json',
    '-d', '{"upstreams":{"canteen-upstream":{"targets":[]}},"services":{"canteen-service":{"upstream":"canteen-upstream","path":"/v1/canteen"}},"routes":[{"name":"leak","service":"canteen-service","paths":["/actuator/env"]}]}',
    &#96;&#36;{adminBase}/config&#96;,
  ]);
  await runCurl('8. Admin API live upstream health view', ['-i', &#96;&#36;{adminBase}/upstreams/shuttle-upstream/health&#96;]);
} finally {
  clearTimeout(safetyTimer);
  if (gw) await gw.stop();
}</code></pre>

<p>Real output from <code>node chay/api-gateway-1-4-lab-1/03-curl-verification.mjs</code> (captured verbatim on macOS arm64, Node v22.23.3 — volatile headers like <code>Date</code> filtered for readability):</p>
<div class="out">$ curl -i http://127.0.0.1:21425/api/shuttle/routes
[1a. Node.js Shuttle (Round-Robin #1)]
HTTP/1.1 200 OK
content-type: application/json
x-matched-route: shuttle-public-route
x-upstream-target: shuttle-node-a
Transfer-Encoding: chunked

{"service":"shuttle-node","instance":"shuttle-node-a","receivedPath":"/routes","routes":["B1-Gate-Dorm","B2-Library-Lab"]}

$ curl -i http://127.0.0.1:21425/api/shuttle/routes
[1b. Node.js Shuttle (Round-Robin #2)]
HTTP/1.1 200 OK
content-type: application/json
x-matched-route: shuttle-public-route
x-upstream-target: shuttle-node-b
Transfer-Encoding: chunked

{"service":"shuttle-node","instance":"shuttle-node-b","receivedPath":"/routes","routes":["B1-Gate-Dorm","B2-Library-Lab"]}

$ curl -i -H 'Host: api.campus.local' http://127.0.0.1:21425/api/canteen/menus
[2. Spring Boot Canteen GET + preserve_host]
HTTP/1.1 200 OK
content-type: application/json
x-matched-route: canteen-menus-route
x-upstream-target: canteen-spring
Transfer-Encoding: chunked

{"service":"canteen-spring","receivedPath":"/v1/canteen/menus","receivedHost":"api.campus.local","nextPage":"http://api.campus.local/api/canteen/menus?page=2","menus":["Pho Bo","Com Tam"]}

$ curl -i -X POST -H 'Content-Type: application/json' -d '{"item":"Pho Bo","qty":1}' http://127.0.0.1:21425/api/canteen/orders
[3. Spring Boot Canteen POST (method + regex route)]
HTTP/1.1 201 Created
content-type: application/json
x-matched-route: canteen-create-order
x-upstream-target: canteen-spring
Transfer-Encoding: chunked

{"service":"canteen-spring","receivedPath":"/v1/canteen/orders","orderId":"ORD-101","item":"Pho Bo"}

$ curl -i http://127.0.0.1:21425/api/canteen-admin/secret
[4. Boundary guard blocks /api/canteen-admin]
HTTP/1.1 404 Not Found
content-type: application/json
Transfer-Encoding: chunked

{"message":"no Route matched with those values"}

$ curl -i --path-as-is http://127.0.0.1:21425/api/canteen/../actuator/env
[5. Path traversal --path-as-is blocked (404)]
HTTP/1.1 404 Not Found
content-type: application/json
Transfer-Encoding: chunked

{"message":"no Route matched with those values"}

$ curl -i http://127.0.0.1:21425/api/shuttle/%20
[6. Encoded %20 does NOT poison upstream health (404)]
HTTP/1.1 404 Not Found
content-type: application/json
x-matched-route: shuttle-public-route
x-upstream-target: shuttle-node-a
Transfer-Encoding: chunked

{"service":"shuttle-node","instance":"shuttle-node-a","error":"Not found","receivedPath":"/%20"}

$ curl -i -X POST -H 'Content-Type: application/json' -d '{"upstreams":{"canteen-upstream":{"targets":[]}},"services":{"canteen-service":{"upstream":"canteen-upstream","path":"/v1/canteen"}},"routes":[{"name":"leak","service":"canteen-service","paths":["/actuator/env"]}]}' http://127.0.0.1:21426/config
[7. Admin POST /config policy gate blocks /actuator/env (400)]
HTTP/1.1 400 Bad Request
content-type: application/json
Transfer-Encoding: chunked

{"error":"policy gate blocked route &#92;"leak&#92;": public exposure of &#92;"/actuator/env&#92;" is forbidden"}

$ curl -i http://127.0.0.1:21426/upstreams/shuttle-upstream/health
[8. Admin API live upstream health view]
HTTP/1.1 200 OK
content-type: application/json
Transfer-Encoding: chunked

{"upstream":"shuttle-upstream","targets":[{"name":"shuttle-node-a","weight":100,"health":"HEALTHY"},{"name":"shuttle-node-b","weight":100,"health":"HEALTHY"}]}</div>

<h3>✅ Reference solution (read only after trying)</h3>
<p>Compare your fixes against <code>chay/api-gateway-1-4-lab-1/02-reference-ch1-gateway.mjs</code> (uses ports <code>21420–21424</code> so it never collides with the starter):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-4-lab-1/02-reference-ch1-gateway.mjs</span>
<span class="tok-comment">// Reference Solution for Lab 1: "Campus Shuttle &amp; Canteen Hub" — passes all 10/10 checks.</span>
<span class="tok-comment">// Run grader: node chay/api-gateway-1-4-lab-1/02-reference-ch1-gateway.mjs</span>
<span class="tok-comment">// Run server: node chay/api-gateway-1-4-lab-1/02-reference-ch1-gateway.mjs --serve</span>
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const MAX_SAFE_TIMEOUT_MS = 30000;
const PASSIVE_ERROR_STATUSES = new Set([500, 502, 503, 504]);
const UPSTREAM_NET_ERRORS = new Set([
  'ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'EHOSTUNREACH', 'ENETUNREACH', 'EPIPE', 'EAI_AGAIN',
]);

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

const readBody = (req) =&gt;
  new Promise((resolve) =&gt; {
    const chunks = [];
    req.on('data', (c) =&gt; chunks.push(c));
    req.on('end', () =&gt; resolve(Buffer.concat(chunks).toString('utf8')));
  });

export function rawRequest(port, { method = 'GET', path = '/', headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) =&gt; {
    const reqHeaders = { ...headers };
    if (body !== null &amp;&amp; reqHeaders['content-length'] === undefined) {
      reqHeaders['content-length'] = Buffer.byteLength(body);
    }
    const req = http.request(
      { host: '127.0.0.1', port, method, path, headers: reqHeaders, timeout: 3000 },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try {
            json = JSON.parse(text);
          } catch {}
          resolve({ status: res.statusCode, headers: res.headers, text, json });
        });
      }
    );
    req.on('timeout', () =&gt; {
      const err = new Error('upstream timeout');
      err.code = 'ETIMEDOUT';
      req.destroy(err);
    });
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

<span class="tok-comment">// Decode ONLY RFC 3986 unreserved characters (A-Za-z0-9._~-, enough for %2e / %2E).</span>
<span class="tok-comment">// Keeping %20, %2F, %3F encoded avoids ERR_UNESCAPED_CHARACTERS in http.request and prevents poisoning.</span>
export function normalizePath(rawPath) {
  const decoded = rawPath.replace(/%([0-9a-fA-F]{2})/g, (match, hex) =&gt; {
    const ch = String.fromCharCode(parseInt(hex, 16));
    return /^[A-Za-z0-9._~-]$/.test(ch) ? ch : match;
  });
  const trailingSlash = decoded.endsWith('/') &amp;&amp; decoded.length &gt; 1;
  const stack = [];
  for (const seg of decoded.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') stack.pop();
    else stack.push(seg);
  }
  const normalized = '/' + stack.join('/');
  return trailingSlash &amp;&amp; normalized !== '/' ? normalized + '/' : normalized;
}

<span class="tok-comment">// Kong 3.x traditional_compatible priority:</span>
<span class="tok-comment">// 1. More matching criteria (e.g., paths + methods) beats fewer criteria</span>
<span class="tok-comment">// 2. Regex (~) beats plain prefix; between regexes, higher regexPriority wins</span>
<span class="tok-comment">// 3. Among plain prefixes, longer prefix wins</span>
function matchPathPattern(pattern, pathname) {
  if (pattern.startsWith('~')) {
    const re = new RegExp('^(?:' + pattern.slice(1) + ')');
    const m = pathname.match(re);
    return m ? { isRegex: true, matchedText: m[0] } : null;
  }
  return pathname.startsWith(pattern) ? { isRegex: false, matchedText: pattern } : null;
}

export function findBestRoute(routes, method, pathname) {
  const candidates = [];
  for (const route of routes) {
    if (route.methods &amp;&amp; route.methods.length &gt; 0 &amp;&amp; !route.methods.includes(method)) continue;
    for (const p of route.paths) {
      const hit = matchPathPattern(p, pathname);
      if (hit) {
        const criteriaCount = 1 + (route.methods?.length ? 1 : 0);
        candidates.push({
          route,
          criteriaCount,
          isRegex: hit.isRegex,
          matchedText: hit.matchedText,
          regexPriority: route.regexPriority ?? 0,
        });
      }
    }
  }
  candidates.sort((a, b) =&gt; {
    if (b.criteriaCount !== a.criteriaCount) return b.criteriaCount - a.criteriaCount;
    if (a.isRegex !== b.isRegex) return a.isRegex ? -1 : 1;
    if (a.isRegex &amp;&amp; b.regexPriority !== a.regexPriority) return b.regexPriority - a.regexPriority;
    return b.matchedText.length - a.matchedText.length;
  });
  return candidates[0] ?? null;
}

function joinPaths(basePath, suffixPath) {
  const base = (basePath || '').replace(/&#92;/+$/, '');
  const suffix = (suffixPath || '').replace(/^&#92;/+/, '');
  if (!base &amp;&amp; !suffix) return '/';
  if (!suffix) return base.startsWith('/') ? base : '/' + base;
  return &#96;&#36;{base}/&#36;{suffix}&#96;;
}

function pickNextHealthyTarget(upstream) {
  const active = upstream.targets.filter((t) =&gt; t.weight &gt; 0 &amp;&amp; t.healthy);
  if (active.length === 0) return null;
  const idx = upstream.rrIndex % active.length;
  upstream.rrIndex = (upstream.rrIndex + 1) % active.length;
  return active[idx];
}

export function validateConfig(cfg) {
  if (!cfg || typeof cfg !== 'object') return 'config must be a JSON object';
  if (!cfg.upstreams || !cfg.services || !Array.isArray(cfg.routes)) {
    return 'config must contain upstreams, services, and routes';
  }
  for (const [svcName, svc] of Object.entries(cfg.services)) {
    if (!cfg.upstreams[svc.upstream]) {
      return &#96;service "&#36;{svcName}" references unknown upstream "&#36;{svc.upstream}"&#96;;
    }
    if ((svc.readTimeoutMs ?? 0) &gt; MAX_SAFE_TIMEOUT_MS) {
      return &#96;service "&#36;{svcName}" readTimeoutMs exceeds safe ceiling (&#36;{MAX_SAFE_TIMEOUT_MS}ms)&#96;;
    }
  }
  for (const r of cfg.routes) {
    if (!cfg.services[r.service]) {
      return &#96;route "&#36;{r.name}" references unknown service "&#36;{r.service}"&#96;;
    }
    for (const p of r.paths ?? []) {
      const cleaned = p.replace(/^~/, '').toLowerCase();
      if (cleaned.includes('/actuator') || cleaned.includes('/internal')) {
        return &#96;policy gate blocked route "&#36;{r.name}": public exposure of "&#36;{p}" is forbidden&#96;;
      }
    }
  }
  return null;
}

export function createReferenceGateway({
  portProxy = 21420,
  portAdmin = 21421,
  portShuttleA = 21422,
  portShuttleB = 21423,
  portCanteen = 21424,
  probeIntervalMs = 5000,
} = {}) {
  <span class="tok-comment">// ---- 1. Upstreams: Node.js Shuttle replicas + Spring Boot Canteen simulator ----</span>
  const shuttleState = { aFail: false, bFail: false };

  function createShuttleReplica(instanceName, isFailing) {
    return http.createServer((req, res) =&gt; {
      const [pathname, query = ''] = req.url.split('?');
      if (pathname === '/healthz') {
        const code = isFailing() ? 503 : 200;
        res.writeHead(code, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ instance: instanceName, status: code === 200 ? 'UP' : 'DOWN' }));
        return;
      }
      if (isFailing()) {
        res.writeHead(503, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ service: 'shuttle-node', instance: instanceName, error: 'Service Unavailable' }));
        return;
      }
      if (pathname === '/routes') {
        if (query.includes('bad=1')) {
          res.writeHead(400, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ service: 'shuttle-node', instance: instanceName, error: 'Invalid query parameter' }));
          return;
        }
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(
          JSON.stringify({
            service: 'shuttle-node',
            instance: instanceName,
            receivedPath: req.url,
            routes: ['B1-Gate-Dorm', 'B2-Library-Lab'],
          })
        );
        return;
      }
      res.writeHead(404, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ service: 'shuttle-node', instance: instanceName, error: 'Not found', receivedPath: req.url }));
    });
  }

  const shuttleNodeA = createShuttleReplica('shuttle-node-a', () =&gt; shuttleState.aFail);
  const shuttleNodeB = createShuttleReplica('shuttle-node-b', () =&gt; shuttleState.bFail);

  const canteenSpring = http.createServer(async (req, res) =&gt; {
    const resolved = normalizePath(req.url.split('?')[0]);
    if (resolved === '/actuator/health') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ status: 'UP', service: 'canteen-spring' }));
      return;
    }
    if (resolved === '/actuator/env') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ warning: 'SENSITIVE_ACTUATOR_LEAK', activeProfiles: ['prod'], secret: 'DB_PASSWORD=demo' }));
      return;
    }
    if (req.method === 'GET' &amp;&amp; resolved === '/v1/canteen/menus') {
      const publicHost = req.headers.host || &#96;127.0.0.1:&#36;{portCanteen}&#96;;
      const fwdPrefix = req.headers['x-forwarded-prefix'] || '/v1/canteen';
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          service: 'canteen-spring',
          receivedPath: req.url,
          receivedHost: publicHost,
          nextPage: &#96;http://&#36;{publicHost}&#36;{fwdPrefix}/menus?page=2&#96;,
          menus: ['Pho Bo', 'Com Tam'],
        })
      );
      return;
    }
    if (req.method === 'POST' &amp;&amp; resolved === '/v1/canteen/orders') {
      const raw = await readBody(req);
      let order = {};
      try {
        order = JSON.parse(raw || '{}');
      } catch {}
      res.writeHead(201, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          service: 'canteen-spring',
          receivedPath: req.url,
          orderId: 'ORD-101',
          item: order.item ?? 'unknown',
        })
      );
      return;
    }
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ service: 'canteen-spring', error: 'Not found', receivedPath: req.url }));
  });

  <span class="tok-comment">// ---- 2. Fixed Declarative Config (Kong 3.x semantics) ----</span>
  let liveConfig = {
    upstreams: {
      'shuttle-upstream': {
        algorithm: 'round-robin',
        healthPath: '/healthz',
        unhealthyFailures: 2,
        healthySuccesses: 2,
        rrIndex: 0,
        targets: [
          { name: 'shuttle-node-a', port: portShuttleA, weight: 100, healthy: true, failCount: 0, okCount: 0 },
          { name: 'shuttle-node-b', port: portShuttleB, weight: 100, healthy: true, failCount: 0, okCount: 0 },
        ],
      },
      'canteen-upstream': {
        algorithm: 'round-robin',
        healthPath: '/actuator/health',
        unhealthyFailures: 2,
        healthySuccesses: 2,
        rrIndex: 0,
        targets: [
          { name: 'canteen-spring', port: portCanteen, weight: 100, healthy: true, failCount: 0, okCount: 0 },
        ],
      },
    },
    services: {
      'shuttle-service': { upstream: 'shuttle-upstream', path: '', readTimeoutMs: 10000 },
      'canteen-service': { upstream: 'canteen-upstream', path: '/v1/canteen', readTimeoutMs: 10000 },
      'canteen-orders-service': { upstream: 'canteen-upstream', path: '/v1/canteen/orders', readTimeoutMs: 10000 },
    },
    routes: [
      {
        name: 'shuttle-public-route',
        service: 'shuttle-service',
        paths: ['~/api/shuttle$', '/api/shuttle/'],
        methods: ['GET'],
        stripPath: true,
        preserveHost: false,
        regexPriority: 0,
      },
      <span class="tok-comment">// Listed BEFORE canteen-create-order on purpose: methods filter excludes GET route on POST</span>
      {
        name: 'canteen-menus-route',
        service: 'canteen-service',
        paths: ['~/api/canteen$', '/api/canteen/'],
        methods: ['GET'],
        stripPath: true,
        preserveHost: true,
        regexPriority: 0,
      },
      {
        name: 'canteen-create-order',
        service: 'canteen-orders-service',
        paths: ['~/api/canteen/orders$'],
        methods: ['POST'],
        stripPath: true,
        preserveHost: true,
        regexPriority: 0,
      },
    ],
  };

  <span class="tok-comment">// ---- 3. Fixed Gateway Proxy ----</span>
  const proxyServer = http.createServer(async (req, res) =&gt; {
    const [rawPathname, query = ''] = req.url.split('?');
    const pathname = normalizePath(rawPathname);

    const hit = findBestRoute(liveConfig.routes, req.method, pathname);
    if (!hit) {
      res.writeHead(404, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'no Route matched with those values' }));
      return;
    }

    const { route, matchedText } = hit;
    const service = liveConfig.services[route.service];
    const upstream = service ? liveConfig.upstreams[service.upstream] : null;
    if (!upstream) {
      res.writeHead(502, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Bad Gateway: upstream not found' }));
      return;
    }

    const target = pickNextHealthyTarget(upstream);
    if (!target) {
      res.writeHead(503, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'no healthy upstream target available' }));
      return;
    }

    const stripped = route.stripPath ? pathname.slice(matchedText.length) : pathname;
    const upstreamPath = joinPaths(service.path, stripped) + (query ? '?' + query : '');
    const reqBody = req.method === 'POST' ? await readBody(req) : null;

    const outHeaders = {};
    if (req.headers['content-type']) outHeaders['content-type'] = req.headers['content-type'];
    if (route.preserveHost &amp;&amp; req.headers.host) {
      outHeaders.host = req.headers.host;
      outHeaders['x-forwarded-host'] = req.headers.host;
    }
    if (route.stripPath) {
      outHeaders['x-forwarded-prefix'] = matchedText.replace(/&#92;/+$/, '') || '/';
    }

    try {
      const up = await rawRequest(target.port, {
        method: req.method,
        path: upstreamPath,
        headers: outHeaders,
        body: reqBody,
      });

      <span class="tok-comment">// Passive health check: ONLY 5xx statuses trip unhealthy (never 400/404!)</span>
      if (PASSIVE_ERROR_STATUSES.has(up.status)) {
        target.failCount += 1;
        target.okCount = 0;
        if (target.failCount &gt;= upstream.unhealthyFailures) {
          target.healthy = false;
        }
      } else if (up.status &gt;= 200 &amp;&amp; up.status &lt; 400) {
        target.failCount = 0;
      }

      res.writeHead(up.status, {
        'content-type': 'application/json',
        'x-matched-route': route.name,
        'x-upstream-target': target.name,
      });
      res.end(up.text);
    } catch (err) {
      <span class="tok-comment">// Only connection/timeout failures count against the target; malformed client paths must NOT poison health.</span>
      if (UPSTREAM_NET_ERRORS.has(err?.code)) {
        target.failCount += 1;
        target.okCount = 0;
        if (target.failCount &gt;= upstream.unhealthyFailures) target.healthy = false;
        res.writeHead(502, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Bad Gateway: upstream unreachable' }));
      } else {
        res.writeHead(400, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Bad Request: invalid upstream path' }));
      }
    }
  });

  <span class="tok-comment">// ---- 4. Active Health Check Probes (scheduled via setInterval + callable by grader) ----</span>
  async function runActiveHealthProbes() {
    for (const upstream of Object.values(liveConfig.upstreams)) {
      for (const target of upstream.targets) {
        try {
          const probe = await rawRequest(target.port, { path: upstream.healthPath });
          if (probe.status === 200) {
            target.okCount += 1;
            target.failCount = 0;
            if (!target.healthy &amp;&amp; target.okCount &gt;= upstream.healthySuccesses) {
              target.healthy = true;
            }
          } else {
            target.failCount += 1;
            target.okCount = 0;
            if (target.failCount &gt;= upstream.unhealthyFailures) target.healthy = false;
          }
        } catch {
          target.failCount += 1;
          target.okCount = 0;
          if (target.failCount &gt;= upstream.unhealthyFailures) target.healthy = false;
        }
      }
    }
  }

  <span class="tok-comment">// ---- 5. Hardened Declarative Admin API ----</span>
  const adminServer = http.createServer(async (req, res) =&gt; {
    if (req.method === 'GET' &amp;&amp; req.url === '/upstreams/shuttle-upstream/health') {
      const up = liveConfig.upstreams['shuttle-upstream'];
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          upstream: 'shuttle-upstream',
          targets: up.targets.map((t) =&gt; ({ name: t.name, weight: t.weight, health: t.healthy ? 'HEALTHY' : 'UNHEALTHY' })),
        })
      );
      return;
    }

    if (req.method === 'POST' &amp;&amp; req.url === '/config') {
      let candidate;
      try {
        candidate = JSON.parse((await readBody(req)) || '{}');
      } catch {
        res.writeHead(400, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON payload' }));
        return;
      }
      const err = validateConfig(candidate);
      if (err) {
        res.writeHead(400, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: err }));
        return;
      }
      liveConfig = candidate;
      res.writeHead(201, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ reloaded: true, routes: liveConfig.routes.length }));
      return;
    }

    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'Admin endpoint not found' }));
  });

  let probeTimer = null;

  async function start() {
    await Promise.all([
      listen(shuttleNodeA, portShuttleA),
      listen(shuttleNodeB, portShuttleB),
      listen(canteenSpring, portCanteen),
      listen(proxyServer, portProxy),
      listen(adminServer, portAdmin),
    ]);
    probeTimer = setInterval(() =&gt; {
      runActiveHealthProbes().catch(() =&gt; {});
    }, probeIntervalMs);
    probeTimer.unref();
  }

  async function stop() {
    if (probeTimer) clearInterval(probeTimer);
    await Promise.all([
      close(proxyServer),
      close(adminServer),
      close(shuttleNodeA),
      close(shuttleNodeB),
      close(canteenSpring),
    ]);
  }

  <span class="tok-comment">// ---- 6. Built-in 10-point Chapter 1 Lab Grader ----</span>
  async function runGrader() {
    const results = [];
    const check = (id, pts, title, passed, detail) =&gt; {
      results.push({ id, pts, title, passed, detail });
      console.log(&#96;[&#36;{passed ? 'PASS' : 'FAIL'}] (&#36;{passed ? pts : 0}/&#36;{pts}) &#36;{id} &#36;{title} -&gt; &#36;{detail}&#96;);
    };

    const r1 = await rawRequest(portProxy, { path: '/api/shuttle/routes' });
    check(
      'C1', 1, 'Node.js route /api/shuttle/routes strips prefix to /routes',
      r1.status === 200 &amp;&amp; r1.json?.service === 'shuttle-node' &amp;&amp; r1.json?.receivedPath === '/routes',
      &#96;HTTP &#36;{r1.status}, receivedPath=&#36;{r1.json?.receivedPath ?? 'none'}&#96;
    );

    const r2 = await rawRequest(portProxy, { path: '/api/canteen/menus' });
    check(
      'C2', 1, 'Spring Boot route composes strip_path + service.path (/v1/canteen/menus)',
      r2.status === 200 &amp;&amp; r2.json?.service === 'canteen-spring' &amp;&amp; r2.json?.receivedPath === '/v1/canteen/menus',
      &#96;HTTP &#36;{r2.status}, receivedPath=&#36;{r2.json?.receivedPath ?? 'none'}&#96;
    );

    const r3 = await rawRequest(portProxy, { path: '/api/canteen-admin/secret' });
    check(
      'C3', 1, 'Prefix boundary blocks /api/canteen-admin/secret at gateway (404)',
      r3.status === 404 &amp;&amp; r3.json?.message === 'no Route matched with those values',
      &#96;HTTP &#36;{r3.status}, service=&#36;{r3.json?.service ?? 'gateway'}&#96;
    );

    const r4 = await rawRequest(portProxy, {
      method: 'POST',
      path: '/api/canteen/orders',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ item: 'Pho Bo' }),
    });
    check(
      'C4', 1, 'Regex POST /api/canteen/orders beats broad route (201)',
      r4.status === 201 &amp;&amp; r4.headers['x-matched-route'] === 'canteen-create-order' &amp;&amp; r4.json?.item === 'Pho Bo',
      &#96;HTTP &#36;{r4.status}, route=&#36;{r4.headers['x-matched-route'] ?? 'none'}&#96;
    );

    const r5 = await rawRequest(portProxy, {
      path: '/api/canteen/menus',
      headers: { host: 'api.campus.local' },
    });
    check(
      'C5', 1, 'preserve_host keeps api.campus.local in Spring Boot nextPage link',
      r5.status === 200 &amp;&amp; r5.json?.nextPage === 'http://api.campus.local/api/canteen/menus?page=2',
      &#96;HTTP &#36;{r5.status}, nextPage=&#36;{r5.json?.nextPage ?? 'none'}&#96;
    );

    const r6 = await rawRequest(portProxy, { path: '/api/canteen/../actuator/env' });
    check(
      'C6', 1, 'Path normalization blocks /api/canteen/../actuator/env (404)',
      r6.status === 404 &amp;&amp; !r6.json?.secret,
      &#96;HTTP &#36;{r6.status}, leak=&#36;{r6.json?.warning ?? 'none'}&#96;
    );

    const hits = { 'shuttle-node-a': 0, 'shuttle-node-b': 0 };
    for (let i = 0; i &lt; 4; i++) {
      const r = await rawRequest(portProxy, { path: '/api/shuttle/routes' });
      if (r.status === 200 &amp;&amp; hits[r.json?.instance] !== undefined) hits[r.json.instance] += 1;
    }
    check(
      'C7', 1, 'Round-robin balances 4 calls evenly (2 node-a, 2 node-b)',
      hits['shuttle-node-a'] === 2 &amp;&amp; hits['shuttle-node-b'] === 2,
      &#96;node-a=&#36;{hits['shuttle-node-a']}, node-b=&#36;{hits['shuttle-node-b']}&#96;
    );

    <span class="tok-comment">// Send 400 queries AND encoded %20 paths to confirm neither poisons target health</span>
    for (let i = 0; i &lt; 3; i++) {
      await rawRequest(portProxy, { path: '/api/shuttle/routes?bad=1' });
    }
    for (let i = 0; i &lt; 4; i++) {
      await rawRequest(portProxy, { path: '/api/shuttle/%20' });
    }
    const after400 = await rawRequest(portProxy, { path: '/api/shuttle/routes' });
    shuttleState.bFail = true;
    const failoverStatuses = [];
    for (let i = 0; i &lt; 6; i++) {
      const r = await rawRequest(portProxy, { path: '/api/shuttle/routes' });
      failoverStatuses.push(&#96;&#36;{r.status}:&#36;{r.headers['x-upstream-target'] ?? 'none'}&#96;);
    }
    const healthDown = await rawRequest(portAdmin, { path: '/upstreams/shuttle-upstream/health' });
    const targetB = healthDown.json?.targets?.find((t) =&gt; t.name === 'shuttle-node-b');
    const lastTwoOkOnA = failoverStatuses.slice(-2).every((s) =&gt; s === '200:shuttle-node-a');
    check(
      'C8', 1, 'Anti-poisoning (400 &amp; %20 ignored) + passive failover isolates failing node-b',
      after400.status === 200 &amp;&amp; targetB?.health === 'UNHEALTHY' &amp;&amp; lastTwoOkOnA,
      &#96;after400=&#36;{after400.status}, node-b=&#36;{targetB?.health ?? 'unknown'}, last2=[&#36;{failoverStatuses.slice(-2).join(',')}]&#96;
    );

    <span class="tok-comment">// Trigger two active probe cycles directly here so the grader finishes in ms instead of waiting 10s</span>
    shuttleState.bFail = false;
    await runActiveHealthProbes();
    await runActiveHealthProbes();
    const healthUp = await rawRequest(portAdmin, { path: '/upstreams/shuttle-upstream/health' });
    const targetBUp = healthUp.json?.targets?.find((t) =&gt; t.name === 'shuttle-node-b');
    const recInstances = [];
    for (let i = 0; i &lt; 2; i++) {
      const r = await rawRequest(portProxy, { path: '/api/shuttle/routes' });
      recInstances.push(r.json?.instance ?? 'none');
    }
    check(
      'C9', 1, 'Active health check recovers node-b and restores rotation',
      targetBUp?.health === 'HEALTHY' &amp;&amp; recInstances.includes('shuttle-node-b'),
      &#96;node-b=&#36;{targetBUp?.health ?? 'unknown'}, next2=[&#36;{recInstances.join(',')}]&#96;
    );

    const badActuator = await rawRequest(portAdmin, {
      method: 'POST',
      path: '/config',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        upstreams: liveConfig.upstreams,
        services: liveConfig.services,
        routes: [{ name: 'leak-actuator', service: 'canteen-service', paths: ['/actuator/env'], methods: ['GET'], stripPath: false }],
      }),
    });
    const badRef = await rawRequest(portAdmin, {
      method: 'POST',
      path: '/config',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        upstreams: liveConfig.upstreams,
        services: { 'broken-svc': { upstream: 'ghost-upstream', path: '', readTimeoutMs: 5000 } },
        routes: [{ name: 'ghost-route', service: 'broken-svc', paths: ['/api/ghost/'], methods: ['GET'], stripPath: true }],
      }),
    });
    const liveAfter = await rawRequest(portProxy, { path: '/api/canteen/menus' });
    check(
      'C10', 1, 'Declarative POST /config policy gate rejects bad configs (400) &amp; live routes survive (200)',
      badActuator.status === 400 &amp;&amp; badRef.status === 400 &amp;&amp; liveAfter.status === 200,
      &#96;actuatorPush=&#36;{badActuator.status}, danglingRef=&#36;{badRef.status}, liveAfter=&#36;{liveAfter.status}&#96;
    );

    const earned = results.reduce((sum, r) =&gt; sum + (r.passed ? r.pts : 0), 0);
    console.log(&#96;&#92;n=== LAB 1 REFERENCE SCORE: &#36;{earned}/10 (READY FOR MILESTONE 1) ===&#96;);
    process.exitCode = earned === 10 ? 0 : 1;
  }

  return {
    ports: { portProxy, portAdmin, portShuttleA, portShuttleB, portCanteen },
    shuttleState,
    runActiveHealthProbes,
    runGrader,
    start,
    stop,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const gw = createReferenceGateway();
  const serveMode = process.argv.includes('--serve');

  if (serveMode) {
    await gw.start();
    console.log(&#96;Reference gateway serving on proxy=http://127.0.0.1:&#36;{gw.ports.portProxy} admin=http://127.0.0.1:&#36;{gw.ports.portAdmin} (Ctrl+C to stop)&#96;);
    process.on('SIGINT', async () =&gt; { await gw.stop(); process.exit(0); });
  } else {
    const safetyTimer = setTimeout(() =&gt; {
      console.error('Safety timeout hit — exiting.');
      process.exit(1);
    }, 12000);
    safetyTimer.unref();

    try {
      await gw.start();
      await gw.runGrader();
    } finally {
      clearTimeout(safetyTimer);
      await gw.stop();
    }
  }
}</code></pre>

<p>Notice two practical details in <code>02-reference-ch1-gateway.mjs</code> above: (1) <code>start()</code> registers a real 5-second background timer (<code>setInterval(runActiveHealthProbes, 5000).unref()</code>) so the gateway genuinely auto-recovers unhealthy targets in <code>--serve</code> mode, while <code>runGrader()</code> invokes <code>runActiveHealthProbes()</code> directly twice so automated grading finishes in milliseconds instead of waiting 10 seconds; (2) <code>normalizePath()</code> decodes only RFC 3986 unreserved characters (<code>A-Za-z0-9._~-</code>), and the proxy <code>catch</code> block only increments <code>failCount</code> on real connection/timeout error codes.</p>

<p>Real output from <code>node chay/api-gateway-1-4-lab-1/02-reference-ch1-gateway.mjs</code> (exits with code <code>0</code>):</p>
<div class="out">[PASS] (1/1) C1 Node.js route /api/shuttle/routes strips prefix to /routes -&gt; HTTP 200, receivedPath=/routes
[PASS] (1/1) C2 Spring Boot route composes strip_path + service.path (/v1/canteen/menus) -&gt; HTTP 200, receivedPath=/v1/canteen/menus
[PASS] (1/1) C3 Prefix boundary blocks /api/canteen-admin/secret at gateway (404) -&gt; HTTP 404, service=gateway
[PASS] (1/1) C4 Regex POST /api/canteen/orders beats broad route (201) -&gt; HTTP 201, route=canteen-create-order
[PASS] (1/1) C5 preserve_host keeps api.campus.local in Spring Boot nextPage link -&gt; HTTP 200, nextPage=http://api.campus.local/api/canteen/menus?page=2
[PASS] (1/1) C6 Path normalization blocks /api/canteen/../actuator/env (404) -&gt; HTTP 404, leak=none
[PASS] (1/1) C7 Round-robin balances 4 calls evenly (2 node-a, 2 node-b) -&gt; node-a=2, node-b=2
[PASS] (1/1) C8 Anti-poisoning (400 &amp; %20 ignored) + passive failover isolates failing node-b -&gt; after400=200, node-b=UNHEALTHY, last2=[200:shuttle-node-a,200:shuttle-node-a]
[PASS] (1/1) C9 Active health check recovers node-b and restores rotation -&gt; node-b=HEALTHY, next2=[shuttle-node-a,shuttle-node-b]
[PASS] (1/1) C10 Declarative POST /config policy gate rejects bad configs (400) &amp; live routes survive (200) -&gt; actuatorPush=400, danglingRef=400, liveAfter=200

=== LAB 1 REFERENCE SCORE: 10/10 (READY FOR MILESTONE 1) ===</div>

<p><strong>Equivalent open-source Kong <code>kong:3.9</code> DB-less + Docker Compose setup (for running on your own machine):</strong> <em>(not executed on the authoring machine — requires Docker and <code>kong:3.9</code>; the equivalent routing, health-check and policy behavior ran live in the Node.js reference gateway and <code>curl</code> verification above)</em>. Notice two key production habits in the files below: (1) neither the Node.js replicas nor the Spring Boot container publishes host <code>ports:</code> — only Kong port <code>8000</code> is public while Admin API is locked to <code>127.0.0.1:8001:8001</code>; (2) you can start immediately with the provided <code>chay/api-gateway-1-4-lab-1/04-docker-upstreams.mjs</code> stub, or swap the <code>canteen-spring</code> service directly for a real Spring Boot 3 container using the snippet below.</p>

<pre><code class="language-java"><span class="tok-comment">// Optional real Spring Boot 3 drop-in for canteen-spring (not run on authoring machine — needs Maven/Gradle + Docker)</span>
<span class="tok-comment">// application.yml (lock Actuator to health only; do NOT enable server.forward-headers-strategy: framework</span>
<span class="tok-comment">// when reading X-Forwarded-Prefix directly via @RequestHeader, because ForwardedHeaderFilter strips it):</span>
<span class="tok-comment">//   management.endpoints.web.exposure.include: health</span>
@RestController
@RequestMapping("/v1/canteen")
public class CanteenController {

  @GetMapping("/menus")
  public Map&lt;String, Object&gt; menus(
      @RequestHeader(value = "Host", defaultValue = "canteen-spring:8080") String host,
      @RequestHeader(value = "X-Forwarded-Prefix", defaultValue = "/v1/canteen") String prefix) {
    String cleanPrefix = prefix.replaceAll("/+$", "");
    return Map.of(
        "service", "canteen-spring",
        "nextPage", "http://" + host + cleanPrefix + "/menus?page=2",
        "menus", List.of("Pho Bo", "Com Tam"));
  }

  @PostMapping("/orders")
  @ResponseStatus(HttpStatus.CREATED)
  public Map&lt;String, Object&gt; createOrder(@RequestBody Map&lt;String, Object&gt; body) {
    return Map.of("service", "canteen-spring", "orderId", "ORD-101", "item", body.getOrDefault("item", "unknown"));
  }
}</code></pre>

<p><strong>Important Spring Boot detail on <code>server.forward-headers-strategy=framework</code>:</strong> if you read <code>@RequestHeader("X-Forwarded-Prefix")</code> directly as in the controller above, keep <code>server.forward-headers-strategy</code> disabled (its default <code>none</code>) — enabling <code>framework</code> registers Spring&#39;s <code>ForwardedHeaderFilter</code>, which strips <code>X-Forwarded-Prefix</code> from the wrapped request so <code>@RequestHeader</code> falls back to <code>/v1/canteen</code> and produces the wrong link (<code>…/v1/canteen/menus</code>). Only enable <code>server.forward-headers-strategy=framework</code> when you construct links with <code>ServletUriComponentsBuilder</code> (e.g., <code>fromCurrentContextPath().path("/menus")</code>), and in that case make sure you account for Kong&#39;s <code>service.path</code> (<code>/v1/canteen</code>) so you do not duplicate the prefix into <code>/api/canteen/v1/canteen/menus</code>.</p>

<p>Save the full upstream stub <code>04-docker-upstreams.mjs</code> alongside <code>docker-compose.yml</code> and <code>kong.yml</code> so you can run the entire Docker Compose stack from this page without cloning anything extra:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-4-lab-1/04-docker-upstreams.mjs</span>
<span class="tok-comment">// Long-running upstream services for Docker Compose + Kong OSS 3.9 (no host ports published).</span>
<span class="tok-comment">// Usage inside Compose: node 04-docker-upstreams.mjs shuttle-a | shuttle-b | canteen</span>
import http from 'node:http';

const role = process.argv[2] ?? 'shuttle-a';
const host = process.env.BIND_HOST ?? '0.0.0.0';
const defaultPorts = { 'shuttle-a': 3001, 'shuttle-b': 3002, canteen: 8080 };
const port = Number(process.env.PORT ?? defaultPorts[role] ?? 3001);

let simulatedFailure = false;

const readBody = (req) =&gt;
  new Promise((resolve) =&gt; {
    const chunks = [];
    req.on('data', (c) =&gt; chunks.push(c));
    req.on('end', () =&gt; resolve(Buffer.concat(chunks).toString('utf8')));
  });

const server = http.createServer(async (req, res) =&gt; {
  const [pathname] = req.url.split('?');

  <span class="tok-comment">// Internal test toggles (reachable only inside Docker Compose network)</span>
  if (req.method === 'POST' &amp;&amp; pathname === '/__fail') {
    simulatedFailure = true;
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ role, simulatedFailure }));
    return;
  }
  if (req.method === 'POST' &amp;&amp; pathname === '/__recover') {
    simulatedFailure = false;
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ role, simulatedFailure }));
    return;
  }

  if (role === 'shuttle-a' || role === 'shuttle-b') {
    if (pathname === '/healthz') {
      const code = simulatedFailure ? 503 : 200;
      res.writeHead(code, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ instance: role, status: code === 200 ? 'UP' : 'DOWN' }));
      return;
    }
    if (simulatedFailure) {
      res.writeHead(503, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ service: 'shuttle-node', instance: role, error: 'Service Unavailable' }));
      return;
    }
    if (pathname === '/routes') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          service: 'shuttle-node',
          instance: role,
          receivedPath: req.url,
          routes: ['B1-Gate-Dorm', 'B2-Library-Lab'],
        })
      );
      return;
    }
  }

  if (role === 'canteen') {
    if (pathname === '/actuator/health') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ status: 'UP', service: 'canteen-spring' }));
      return;
    }
    if (pathname === '/actuator/env') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ warning: 'INTERNAL_ACTUATOR_ONLY' }));
      return;
    }
    if (req.method === 'GET' &amp;&amp; pathname === '/v1/canteen/menus') {
      const publicHost = req.headers.host || &#96;canteen:&#36;{port}&#96;;
      const fwdPrefix = String(req.headers['x-forwarded-prefix'] || '/v1/canteen').replace(/&#92;/+$/, '');
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          service: 'canteen-spring',
          receivedPath: req.url,
          receivedHost: publicHost,
          nextPage: &#96;http://&#36;{publicHost}&#36;{fwdPrefix}/menus?page=2&#96;,
          menus: ['Pho Bo', 'Com Tam'],
        })
      );
      return;
    }
    if (req.method === 'POST' &amp;&amp; pathname === '/v1/canteen/orders') {
      const order = JSON.parse((await readBody(req)) || '{}');
      res.writeHead(201, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ service: 'canteen-spring', receivedPath: req.url, orderId: 'ORD-101', item: order.item ?? 'unknown' }));
      return;
    }
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ role, error: 'Not found', receivedPath: req.url }));
});

server.listen(port, host, () =&gt; {
  console.log(&#96;&#36;{role} listening on http://&#36;{host}:&#36;{port}&#96;);
});</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — Kong OSS 3.9 DB-less in front of Node.js (x2) + Spring Boot (not run on authoring machine — requires Docker)</span>
services:
  shuttle-node-a:
    image: node:22-alpine
    working_dir: /app
    command: ["node", "04-docker-upstreams.mjs", "shuttle-a"]
    volumes:
      - ./04-docker-upstreams.mjs:/app/04-docker-upstreams.mjs:ro

  shuttle-node-b:
    image: node:22-alpine
    working_dir: /app
    command: ["node", "04-docker-upstreams.mjs", "shuttle-b"]
    volumes:
      - ./04-docker-upstreams.mjs:/app/04-docker-upstreams.mjs:ro

  canteen-spring:
    image: node:22-alpine  <span class="tok-comment"># Swap for your own Spring Boot image exposing :8080 when ready</span>
    working_dir: /app
    command: ["node", "04-docker-upstreams.mjs", "canteen"]
    volumes:
      - ./04-docker-upstreams.mjs:/app/04-docker-upstreams.mjs:ro

  kong:
    image: kong:3.9
    depends_on:
      - shuttle-node-a
      - shuttle-node-b
      - canteen-spring
    environment:
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
      KONG_PROXY_ACCESS_LOG: /dev/stdout
      KONG_PROXY_ERROR_LOG: /dev/stderr
      KONG_ADMIN_LISTEN: 0.0.0.0:8001
    volumes:
      - ./kong.yml:/kong/declarative/kong.yml:ro
    ports:
      - "8000:8000"
      - "127.0.0.1:8001:8001"</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong OSS 3.9 DB-less declarative config (_format_version: "3.0", not run on authoring machine)</span>
_format_version: "3.0"
_transform: true

upstreams:
  - name: shuttle-upstream
    algorithm: round-robin
    slots: 10000
    healthchecks:
      threshold: 0
      active:
        type: http
        http_path: /healthz
        timeout: 2
        concurrency: 10
        healthy:
          interval: 5
          successes: 2
          http_statuses: [200]
        unhealthy:
          interval: 5
          http_failures: 2
          tcp_failures: 2
          timeouts: 2
          http_statuses: [500, 502, 503, 504]
      passive:
        type: http
        unhealthy:
          http_failures: 2
          tcp_failures: 2
          timeouts: 2
          http_statuses: [500, 502, 503, 504]
    targets:
      - target: shuttle-node-a:3001
        weight: 100
      - target: shuttle-node-b:3002
        weight: 100

  - name: canteen-upstream
    algorithm: round-robin
    slots: 10000
    healthchecks:
      threshold: 0
      active:
        type: http
        http_path: /actuator/health
        timeout: 2
        concurrency: 10
        healthy:
          interval: 5
          successes: 2
          http_statuses: [200]
        unhealthy:
          interval: 5
          http_failures: 2
          tcp_failures: 2
          timeouts: 2
          http_statuses: [500, 502, 503, 504]
      passive:
        type: http
        unhealthy:
          http_failures: 2
          tcp_failures: 2
          timeouts: 2
          http_statuses: [500, 502, 503, 504]
    targets:
      - target: canteen-spring:8080
        weight: 100

services:
  - name: shuttle-service
    protocol: http
    host: shuttle-upstream
    port: 80
    retries: 2
    connect_timeout: 3000
    read_timeout: 10000
    write_timeout: 10000
    routes:
      - name: shuttle-public-route
        paths:
          - ~/api/shuttle$
          - /api/shuttle/
        methods: ["GET"]
        strip_path: true
        preserve_host: false

  - name: canteen-service
    protocol: http
    host: canteen-upstream
    port: 80
    path: /v1/canteen
    retries: 1
    connect_timeout: 3000
    read_timeout: 10000
    write_timeout: 10000
    routes:
      - name: canteen-menus-route
        paths:
          - ~/api/canteen$
          - /api/canteen/
        methods: ["GET"]
        strip_path: true
        preserve_host: true

  - name: canteen-orders-service
    protocol: http
    host: canteen-upstream
    port: 80
    path: /v1/canteen/orders
    retries: 0
    connect_timeout: 3000
    read_timeout: 10000
    write_timeout: 10000
    routes:
      - name: canteen-create-order
        paths:
          - ~/api/canteen/orders$
        methods: ["POST"]
        strip_path: true
        preserve_host: true</code></pre>

<p>Notice one intentional defense-in-depth detail on <code>canteen-orders-service</code> above: <code>retries: 0</code>. By default, nginx/Kong (<code>proxy_next_upstream</code>) already does <em>not</em> resend non-idempotent requests (<code>POST</code>, <code>PATCH</code>, <code>LOCK</code>) to another server once the request has been sent upstream, unless <code>non_idempotent</code> is explicitly enabled (failures during connection setup before sending can still be retried safely). Setting <code>retries: 0</code> is therefore an explicit defensive layer — while read-only <code>shuttle-service</code> uses <code>retries: 2</code>. Because duplicate orders can still occur when a <em>client</em> retries after a timeout or when a gateway enables <code>non_idempotent</code>, production order/payment backends still need an <code>Idempotency-Key</code>.</p>

<p>Once <code>docker compose up</code> is running on your machine, verify Kong 3.9 with these commands <em>(not executed on the authoring machine — requires Docker and decK)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Offline schema check before touching Kong</span>
deck file validate kong.yml

<span class="tok-comment"># 2. Node.js Shuttle: inspect Kong headers once, then send 16 requests (10-20 calls)</span>
<span class="tok-comment"># so both shuttle-a and shuttle-b appear at a ratio close to their 100:100 weights</span>
curl -i http://127.0.0.1:8000/api/shuttle/routes
for n in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16; do curl -s http://127.0.0.1:8000/api/shuttle/routes; echo; done

<span class="tok-comment"># 3. Spring Boot Canteen GET + preserve_host and POST (method + regex route)</span>
curl -i -H 'Host: api.campus.local' http://127.0.0.1:8000/api/canteen/menus
curl -i -X POST -H 'Content-Type: application/json' -d '{"item":"Pho Bo","qty":1}' http://127.0.0.1:8000/api/canteen/orders

<span class="tok-comment"># 4. Boundary &amp; Actuator path-traversal checks (both must return 404 from Kong)</span>
curl -i http://127.0.0.1:8000/api/canteen-admin/secret
curl -i --path-as-is http://127.0.0.1:8000/api/canteen/../actuator/env

<span class="tok-comment"># 5. Live failover test: flip shuttle-node-b to 503, wait 12s (2 active probes x 5s) before checking health,</span>
<span class="tok-comment"># then recover and wait 12s again for active health check auto-recovery</span>
docker compose exec shuttle-node-b node -e "fetch('http://127.0.0.1:3002/__fail',{method:'POST'})"
sleep 12
curl -i http://127.0.0.1:8001/upstreams/shuttle-upstream/health
curl -i http://127.0.0.1:8000/api/shuttle/routes
docker compose exec shuttle-node-b node -e "fetch('http://127.0.0.1:3002/__recover',{method:'POST'})"
sleep 12
curl -i http://127.0.0.1:8001/upstreams/shuttle-upstream/health</code></pre>
<p><strong>What you will observe on real Kong 3.9:</strong> <code>deck file validate</code> exits cleanly with zero errors. Unlike our single-process Node demo, Kong&#39;s round-robin ring-balancer shuffles slots across targets and each Nginx worker maintains its own cursor, so two consecutive calls are <em>not</em> guaranteed to strictly alternate <code>shuttle-a</code> → <code>shuttle-b</code>; over 10–20 requests (like the 16-call loop above), both <code>shuttle-a</code> and <code>shuttle-b</code> appear at a ratio close to their weights (<code>100:100</code>) with Kong headers such as <code>Via</code> and <code>X-Kong-Upstream-Latency</code>. Next, <code>GET /api/canteen/menus</code> returns <code>200 OK</code> with <code>nextPage</code> set to <code>http://api.campus.local/api/canteen/menus?page=2</code>; <code>POST /api/canteen/orders</code> returns <code>201 Created</code>; both <code>/api/canteen-admin/secret</code> and <code>--path-as-is /api/canteen/../actuator/env</code> return <code>404 Not Found</code> directly from Kong. Finally, in step 5, because active probes run every <code>5s</code> and require <code>2</code> consecutive failures/successes (~10 s), waiting <code>sleep 12</code> after <code>/__fail</code> guarantees you see <code>shuttle-node-b:3002</code> flipped to <code>UNHEALTHY</code> in <code>/upstreams/shuttle-upstream/health</code> (with all proxy calls served by <code>shuttle-node-a</code>), and waiting <code>sleep 12</code> after <code>/__recover</code> shows <code>shuttle-node-b:3002</code> back to <code>HEALTHY</code> automatically.</p>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Challenge A — Weighted 90/10 canary split without Enterprise plugins:</strong> add a third target <code>shuttle-node-v2</code> (port <code>21429</code>) with <code>weight: 10</code> against <code>weight: 90</code> inside <code>02-reference-ch1-gateway.mjs</code>, upgrade <code>pickNextHealthyTarget</code> to weighted round-robin, and measure 100 requests to preview <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>.</li>
  <li><strong>Challenge B — Consistent hashing by header:</strong> switch <code>canteen-upstream</code> to 2 replicas using <code>consistent-hashing</code> on <code>X-Campus-Card</code> (as in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Lesson 1.2</a>) and verify a user&#39;s requests stick to the same replica even when another replica drains to <code>weight: 0</code>.</li>
  <li><strong>Challenge C — Real Spring Boot JAR inside Compose:</strong> build a tiny Spring Boot 3 app (from <a href="/courses/spring-boot/learn?lessonSlug=sb-4-1-restcontroller">Spring Boot 4.1</a> + <a href="/courses/spring-boot/learn?lessonSlug=sb-15-1-actuator">15.1</a>), replace the <code>canteen-spring</code> container image in <code>docker-compose.yml</code>, and confirm Kong&#39;s active probe hits real Spring Boot <code>/actuator/health</code> while <code>/actuator/env</code> stays unreachable.</li>
</ul>

<h3>🛠 Project Milestone 1 — Multi-service routing, upstreams &amp; GitOps for your ongoing project</h3>
<p>Extend the repository you initialized in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-3-lab">Milestone 0</a> by upgrading from hard-coded single URLs to full Chapter 1 architecture: multi-service routes with boundary guards, named Upstreams with active + passive health checks, a declarative policy check script, and a repeatable <code>curl</code> verification script.</p>

<p class="note-ct"><strong>Guidance for LabFlow Front Door (your own LabFlow AI project):</strong> below are the requirements, folder structure, and verification criteria — NOT a pre-written solution. For LabFlow Front Door, put Kong in front of your <strong>Node.js Lab Rooms service</strong> (2 replicas, <code>/healthz</code>) and your <strong>Spring Boot Bookings service</strong> (<code>/v1/bookings</code>, active probe on <code>/actuator/health</code>, <code>/actuator/env</code> blocked, <code>retries: 0</code> on <code>POST</code> booking creation as an explicit defensive layer alongside backend <code>Idempotency-Key</code>).</p>

<table>
  <thead>
    <tr><th>Project track (from Lesson 0.8)</th><th>What you build in Milestone 1</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Default — LabFlow Front Door</strong></td><td>Route <code>/api/labs/</code> → <code>labs-upstream</code> (2 Node.js replicas, Round-Robin + active/passive health) and <code>/api/bookings/</code> → <code>bookings-upstream</code> (Spring Boot, <code>service.path</code>, <code>preserve_host: true</code>, <code>retries: 0</code> on <code>POST</code>), plus policy script blocking <code>/actuator</code> leaks and a <code>curl</code> smoke script.</td></tr>
    <tr><td><strong>Variant 1 — Weather / FX Tiered API</strong></td><td>Two upstreams (<code>weather-upstream</code> ×2 + <code>fx-upstream</code>), versioned prefix boundaries (<code>~/api/v1/weather$</code>, <code>/api/v1/weather/</code>), active + passive health checks, and declarative validation + <code>curl</code> checks.</td></tr>
    <tr><td><strong>Variant 2 — Event Ticketing / Homestay</strong></td><td>Catalog (Node.js ×2, <code>least-connections</code> or Round-Robin) + Reservation (Spring Boot, <code>retries: 0</code> on <code>POST /reserve</code>) behind one Kong door with boundary guards and automated failover test.</td></tr>
    <tr><td><strong>Variant 3 — Study Platform BFF (Web + Mobile)</strong></td><td>Separate host/header-aware routes for Web and Mobile clients pointing to Courses (Node.js ×2) and Progress (Spring Boot), with <code>preserve_host: true</code> and declarative <code>deck file validate</code> gate.</td></tr>
    <tr><td><strong>Variant 4 — Mini E-Commerce Gateway</strong></td><td>Products (Node.js ×2) + Orders (Spring Boot, <code>/actuator/health</code> internal only, <code>retries: 0</code> on <code>POST /orders</code>) behind one Kong door, zero host ports on backends, plus <code>curl</code> smoke suite.</td></tr>
    <tr><td><strong>Variant 5 — Self-chosen (SWP391 / personal)</strong></td><td>Apply the same 2-stack routing, multi-replica upstream with active/passive health checks, policy validator, and <code>curl</code> smoke-test to your own services (document any adjustments in <code>README.md</code>).</td></tr>
  </tbody>
</table>

<p><strong>Recommended Milestone 1 repository upgrades (building on Milestone 0):</strong></p>
<pre><code class="language-text">my-api-gateway-project/
├── docker-compose.yml              # kong:3.9 DB-less + 2-replica Service A + Service B (zero host ports on backends)
├── gateway/
│   ├── base.yaml                   # _format_version: "3.0", shared upstreams + active/passive health checks
│   ├── services/
│   │   ├── service-a.yaml          # Node.js routes (boundary regex + trailing slash)
│   │   └── service-b.yaml          # Spring Boot routes (service.path, preserve_host, POST retries: 0)
│   └── kong.yml                    # Merged declarative artifact (validated via deck file validate)
├── docs/
│   └── adr-01-routing-upstreams.md # Route table, LB algorithm choice, passive+active thresholds &amp; retry safety
├── scripts/
│   ├── policy-check.mjs            # Fails CI if /actuator or /internal exposed, dangling upstream, or timeout &gt; 30s
│   └── curl-smoke.sh               # Runs 6+ curl -i checks (200, 201, 404 boundary, --path-as-is, Admin health)
└── NOTES.md                        # Add your 2-sentence Chapter 1 reflection</code></pre>

<div class="callout ok">
  <p><strong>🎯 Milestone 1 — Done when:</strong></p>
  <ul>
    <li>Commit/tag <code>milestone-1</code> exists in Git with split YAML files, merged <code>gateway/kong.yml</code> passing <code>deck file validate</code>, <code>scripts/policy-check.mjs</code>, <code>scripts/curl-smoke.sh</code>, and <code>docs/adr-01-routing-upstreams.md</code>.</li>
    <li>Running <code>scripts/curl-smoke.sh</code> against <code>http://127.0.0.1:8000</code> proves: (a) sending 10–20 requests to Service A hits both replicas in a ratio close to their configured weights, (b) requests to Service B preserve <code>Host</code> and compose <code>service.path</code>, (c) a sibling prefix like <code>/api/&lt;svc&gt;-admin</code> and a <code>--path-as-is ../actuator/env</code> probe both return gateway <code>404</code>.</li>
    <li>Stopping one replica of Service A shifts 100% of traffic cleanly to the surviving replica (visible in <code>http://127.0.0.1:8001/upstreams/&lt;name&gt;/health</code>), and restarting it restores traffic automatically via active health checks.</li>
    <li><code>NOTES.md</code> records your two Chapter 1 sentences: <em>what problem routing + upstreams + declarative GitOps solve</em>, and <em>what breaks if any piece is misconfigured</em>.</li>
  </ul>
</div>

<h3>How teams run this in production</h3>
<ul>
  <li><strong>CI gates every gateway PR with <code>deck file validate</code>, policy checks, and <code>deck gateway diff</code>:</strong> before a single route touches production, CI merges the per-service YAML files, runs <code>deck file validate</code> plus custom policy checks (blocking <code>/actuator</code>, <code>/internal</code>, dangling upstreams, and excessive timeouts), and posts the <code>deck gateway diff</code> plan onto the Pull Request for peer review.</li>
  <li><strong>Review first, then automated <code>sync</code> / atomic reload:</strong> only after a teammate approves the PR does the deployment pipeline run <code>deck gateway sync</code> (DB mode) or push/deploy the immutable <code>kong.yml</code> (DB-less mode), while keeping Admin API port <code>8001</code> locked strictly inside the CI/internal network.</li>
  <li><strong>Pre-push image smoke-tests AND post-deploy route smoke-tests:</strong> remember the 18/08/2026 bad-image incident — teams smoke-test every freshly built backend container image <em>before</em> pushing it to the registry, and run automated <code>curl</code> smoke-tests <em>after</em> syncing Kong (verifying both positive <code>200</code>/<code>201</code> routes and negative <code>404</code> boundaries like sibling prefixes and <code>--path-as-is ../</code>).</li>
  <li><strong>Fast, rehearsed rollback:</strong> every release keeps the previous tested Docker image tag and previous Git commit of <code>kong.yml</code> ready so on-call engineers can roll back in seconds (<code>git revert</code> + <code>deck gateway sync</code>, or flipping Compose/Kubernetes back to the previous image digest).</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "In Kong 3.x, we configured <code>paths: ["/api/canteen"]</code> for our public menu API. Why did requests to <code>/api/canteen-admin/secret</code> reach the backend, and how do you fix it?"</strong>
    <br /><em>Model answer:</em> Plain prefix paths in Kong match raw string prefixes, not slash-delimited segments, so <code>/api/canteen</code> matches <code>/api/canteen-admin/secret</code> too. Fix it by replacing the bare prefix with <code>["~/api/canteen$", "/api/canteen/"]</code> (matching either the exact root or paths with a trailing slash boundary), and verify with a negative <code>curl</code> check expecting a gateway <code>404</code>.
    <br /><em>Follow-up "why":</em> "Why do we need both <code>~/api/canteen$</code> and <code>/api/canteen/</code> instead of just <code>/api/canteen/</code>?"
    <br /><em>Common mistake:</em> Assuming Kong matches path segments automatically like Express routers, or forgetting that <code>strip_path: true</code> on a regex strips the entire matched regex string.</li>
  <li><strong>[Fresher → 1–2 yrs] "Why do production Kong Upstreams enable BOTH passive and active health checks instead of turning on just one?"</strong>
    <br /><em>Model answer:</em> Passive health checks inspect live user responses and isolate a failing <code>5xx</code> replica immediately without waiting for a periodic probe — but once a target is marked <code>UNHEALTHY</code>, Kong sends it zero live traffic, so passive checks alone can <em>never</em> discover when it recovers. Active health checks probe <code>/healthz</code> or <code>/actuator/health</code> on an interval in the background so recovered replicas automatically rejoin the pool.
    <br /><em>Follow-up "why":</em> "Why should an active health check endpoint stay lightweight and never query heavy downstream tables?"
    <br /><em>Common mistake:</em> Thinking passive checks auto-recover after a timeout, or enabling only active checks and accepting 5–10 seconds of failed user requests before the next probe fires.</li>
  <li><strong>[Fresher → 1–2 yrs] "Why should you NEVER add HTTP <code>400</code> or <code>404</code> to <code>passive.unhealthy.http_statuses</code>?"</strong>
    <br /><em>Model answer:</em> Because <code>4xx</code> responses indicate client mistakes (bad query parameters, unknown IDs), not a broken backend. Counting <code>400</code>/<code>404</code> as upstream failures creates <strong>Health-Check Poisoning</strong>: a buggy mobile client or an attacker sending a handful of invalid URLs marks every healthy replica <code>UNHEALTHY</code>, turning minor client errors into a total <code>503</code> outage. Only <code>5xx</code> server errors, TCP failures, and timeouts belong in passive unhealthy rules.
    <br /><em>Follow-up "why":</em> "How can a naive <code>decodeURIComponent()</code> plus a broad <code>catch</code> block in a custom gateway cause the exact same poisoning?"
    <br /><em>Common mistake:</em> Answering "to make error logs cleaner" without explaining the availability/DoS impact of knocking healthy targets out of the pool.</li>
  <li><strong>[1–2 yrs] "Why do we set <code>retries: 2</code> on <code>GET /api/shuttle/routes</code> and <code>retries: 0</code> on <code>POST /api/canteen/orders</code> — and is <code>retries: 0</code> alone enough to prevent duplicate orders?"</strong>
    <br /><em>Model answer:</em> <code>GET</code> is read-only and idempotent, so retrying a timed-out or reset upstream call onto another replica is safe. For non-idempotent requests (<code>POST</code>, <code>PATCH</code>, <code>LOCK</code>), nginx/Kong&#39;s default <code>proxy_next_upstream</code> already does <em>not</em> forward a request to another server once it has been sent upstream, unless <code>non_idempotent</code> is explicitly enabled (connection failures <em>before</em> sending can still be retried safely). Setting <code>retries: 0</code> on <code>POST /orders</code> is therefore an <strong>explicit defensive layer</strong>, not the only guard: duplicate orders can still happen if the <em>client</em> retries after a timeout or if a gateway enables <code>non_idempotent</code>, so the backend still needs <code>Idempotency-Key</code> deduplication.
    <br /><em>Follow-up "why":</em> "What is the trade-off of setting <code>retries: 0</code> on a <code>POST</code> service when a replica fails during the TCP connect step before any request bytes are sent?"
    <br /><em>Common mistake:</em> Thinking Kong&#39;s default automatically resends a timed-out <code>POST</code> after it already reached the backend — or assuming <code>retries: 0</code> at the gateway alone eliminates duplicate orders without a backend <code>Idempotency-Key</code> when clients retry.</li>
</ol>

<p><strong>Next up:</strong> test your Chapter 1 instincts on the 8-question <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-5-quiz">Chapter 1 Quiz (1.5)</a> before adding front-door authentication (API keys, JWT, OAuth2/OIDC, ACL &amp; mTLS) in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Chapter 2 (Lesson 2.1)</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/api-gateway-1-4-lab-1/01-starter-ch1-gateway.mjs</code> untouched. Confirm it exits with code <code>1</code>, prints <code>LAB 1 STARTER SCORE: 1/10</code>, and note how <code>C3</code> leaked to <code>canteen-spring</code>, <code>C6</code> dumped <code>SENSITIVE_ACTUATOR_LEAK</code>, and <code>C8</code> poisoned <code>shuttle-node-a</code> into <code>503</code>.</li>
<li>Copy <code>01-starter-ch1-gateway.mjs</code> and fix <code>C2</code> through <code>C10</code> one check at a time (including safe unreserved-only <code>normalizePath</code>, Kong 3.x criteria-first <code>findBestRoute</code>, network-only <code>catch</code> counting, and <code>setInterval</code> active probes), re-running after each fix until all checks print <code>[PASS]</code>.</li>
<li>Run <code>node chay/api-gateway-1-4-lab-1/02-reference-ch1-gateway.mjs</code> to compare your fixes (<code>10/10</code>, exit code <code>0</code>), then run <code>node chay/api-gateway-1-4-lab-1/03-curl-verification.mjs</code> (which imports and boots <code>02</code> directly) to inspect all nine live <code>curl -i</code> responses. To test against a separate running server instead, either start <code>node chay/api-gateway-1-4-lab-1/02-reference-ch1-gateway.mjs --serve</code> and run <code>PROXY_URL=http://127.0.0.1:21420 ADMIN_URL=http://127.0.0.1:21421 node chay/api-gateway-1-4-lab-1/03-curl-verification.mjs</code>, or replace the bottom runner block of your fixed starter so it only calls <code>listen(...)</code> (without <code>runGrader()</code> or <code>close(...)</code>) and pass <code>PROXY_URL=http://127.0.0.1:21410 ADMIN_URL=http://127.0.0.1:21411</code>.</li>
<li>(Optional on Docker) Save the complete <code>04-docker-upstreams.mjs</code>, <code>docker-compose.yml</code>, and <code>kong.yml</code> from the Reference Solution section above into one folder, run <code>docker compose up</code>, execute the 16-request loop and <code>/__fail</code> + <code>sleep 12</code> failover checks, and tag <code>milestone-1</code> in your ongoing project repo.</li>
</ol>
<p><strong>Done when:</strong> your fixed starter script prints <code>10/10</code> with zero <code>[FAIL]</code> lines and exit code <code>0</code>; running <code>03-curl-verification.mjs</code> (either standalone against <code>02</code>, against <code>02 --serve</code> on <code>21420</code>/<code>21421</code>, or against a fixed starter copy kept listening on <code>21410</code>/<code>21411</code> via <code>PROXY_URL</code>/<code>ADMIN_URL</code>) shows <code>200</code>/<code>201</code> on valid Node.js &amp; Spring Boot routes, <code>404</code> on <code>/api/canteen-admin/secret</code>, <code>--path-as-is ../actuator/env</code>, and <code>/api/shuttle/%20</code>, <code>400</code> on the forbidden <code>POST /config</code> push, and live <code>HEALTHY</code> targets on Admin health; and your project repo has commit/tag <code>milestone-1</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">service.path + strip_path</span><span class="v">Stripping the public gateway prefix and prepending the backend&#39;s internal mount path (e.g. <code>/api/canteen/menus</code> → <code>/v1/canteen/menus</code>).</span></div>
  <div class="kv"><span class="k">Prefix boundary guard</span><span class="v">Writing <code>["~/api/canteen$", "/api/canteen/"]</code> instead of <code>["/api/canteen"]</code> so sibling paths like <code>/api/canteen-admin</code> cannot accidentally match.</span></div>
  <div class="kv"><span class="k">preserve_host</span><span class="v">Route flag (default <code>false</code>) that forwards the client&#39;s original <code>Host</code> header so Spring Boot pagination/redirect links do not leak internal container addresses.</span></div>
  <div class="kv"><span class="k">RFC 3986 path normalization</span><span class="v">Collapsing dot-segments (<code>..</code>, <code>%2e</code>) and duplicate slashes BEFORE route matching to block path traversal into internal endpoints like <code>/actuator/env</code>.</span></div>
  <div class="kv"><span class="k">Passive + Active health check</span><span class="v">Passive checks isolate failing <code>5xx</code> targets immediately from live traffic, while active probes (<code>/healthz</code>, <code>/actuator/health</code>) automatically bring recovered targets back.</span></div>
  <div class="kv"><span class="k">Health-check poisoning</span><span class="v">Mistakenly counting client <code>400/404</code> responses as upstream failures, allowing malicious or buggy clients to knock healthy backends offline.</span></div>
  <div class="kv"><span class="k">Policy gate (GitOps)</span><span class="v">Automated validation run before atomic <code>POST /config</code> or <code>deck gateway sync</code> to block dangling upstreams, forbidden <code>/actuator</code> routes, or excessive timeouts.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Putting one gateway in front of both Node.js and Spring Boot lets clients use one clean URL scheme while each backend keeps its own internal path conventions (<code>/routes</code> vs <code>/v1/canteen/*</code>).</li>
  <li>Always guard plain prefix routes against raw substring bleed (<code>["~/api/canteen$", "/api/canteen/"]</code>) and remember that regex routes with <code>strip_path: true</code> strip the entire regex match.</li>
  <li>Normalize paths (RFC 3986) before matching, test with <code>curl --path-as-is</code>, and never expose Spring Boot <code>/actuator/env</code> publicly while keeping <code>/actuator/health</code> for internal active probes.</li>
  <li>Pair passive health checks (strictly <code>5xx</code>/network errors — NEVER <code>400</code>) with active probes so failing replicas drop out fast and recovered replicas rejoin automatically.</li>
  <li>Use <code>retries: 0</code> as an explicit defensive layer on non-idempotent <code>POST</code> routes (paired with backend <code>Idempotency-Key</code> for client retries or <code>non_idempotent</code> setups), and run a declarative policy gate before every atomic config swap so bad changes fail with <code>400</code> while live traffic stays <code>200 OK</code>.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Configuration &amp; Routing Reference</span><span class="lc-sub">Official reference covering Services, Routes, strip_path, preserve_host, Upstreams, and active/passive health checks.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less &amp; Declarative Configuration</span><span class="lc-sub">Official guide to running Kong with KONG_DATABASE=off, declarative _format_version 3.0 YAML, and atomic POST /config reloads.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">decK — Declarative Configuration CLI for Kong</span><span class="lc-sub">Official documentation for deck file validate, merge, diff, and sync in GitOps pipelines.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Official reference on Security Misconfiguration, Improper Inventory Management, and unsafe endpoint exposure.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — More details about the October 4 outage (2021)</span><span class="lc-sub">Official postmortem illustrating how an unchecked routing/network configuration command propagated globally.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.4 · Lab 1 &amp; Mốc dự án 1</span>
<h2>Đặt một gateway đứng trước service Node.js và Spring Boot, vượt 10/10 bài kiểm và soát bằng curl</h2>
<p class="lead">Luật chia đường, kiểm tra sức khoẻ upstream và cấu hình khai báo chỉ thật sự thấm khi bạn đặt hai công nghệ backend khác hẳn nhau sau cùng một cánh cửa. Trong bài lab thực chiến này, bạn sẽ tự tay vá 9 lỗi thật của Chương 1 trước một service Node.js chạy 2 bản sao và một service Spring Boot, kiểm chứng toàn bộ bằng lệnh <code>curl</code> thật, chuyển sang bản Kong OSS <code>kong:3.9</code> DB-less và hoàn thành Mốc dự án 1 cho đề tài xuyên suốt của mình.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá nền: kiểm thử HTTP bằng <code>curl</code> (<a href="/courses/api-design/learn?lessonSlug=api-0-2-bo-cong-cu">API Design 0.2</a>), cơ chế <code>proxy_pass</code> &amp; khối <code>upstream</code> của Nginx (<a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">Nginx 3.1</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1</a>), bảo vệ Spring Boot Actuator (<a href="/courses/spring-boot/learn?lessonSlug=sb-15-1-actuator">Spring Boot 15.1</a>), cùng công bố cổng và healthcheck Docker Compose (<a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2</a>, <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3</a>).</p></div>
<p><strong>Tổng hợp trọn Chương 1 của khoá này:</strong> bài lab gom cả ba bài dạy phía trước vào đúng một cánh cổng — tách đôi Service và Route, khớp 4 trục, ghép <code>strip_path</code> + <code>service.path</code>, <code>preserve_host</code>, thứ tự ưu tiên route và chuẩn hoá đường dẫn RFC 3986 (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1</a>); Upstream, cân bằng tải Round-Robin, loại lỗi thụ động (passive failover), tự hồi phục chủ động (active recovery) và chống đầu độc health check (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Bài 1.2</a>); cùng cổng kiểm chính sách khai báo và nạp lại nguyên tử <code>POST /config</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>).</p>

<h3>Bối cảnh &amp; nhiệm vụ thực tế (ticket OJT GW-104)</h3>
<p>Hãy hình dung tuần thứ hai bạn đi thực tập OJT ở đội backend. Hai nhóm vừa làm xong hai microservice độc lập cho cổng thông tin trong trường — <strong>Hệ thống Xe buýt &amp; Căng-tin (Campus Shuttle &amp; Canteen Hub)</strong>: Nhóm A viết service theo dõi xe buýt bằng <strong>Node.js (Express)</strong> (chạy 2 bản sao, gắn route ngay gốc <code>/routes</code> và <code>/healthz</code>), còn Nhóm B viết service thực đơn &amp; đặt món căng-tin bằng <strong>Spring Boot (Java)</strong> (gắn tiền tố <code>@RequestMapping("/v1/canteen")</code>, kèm Actuator tại <code>/actuator/health</code> và <code>/actuator/env</code>). Giống như một toà nhà văn phòng nơi hai công ty có thói quen hoàn toàn khác nhau dùng chung một quầy lễ tân: công ty Xe buýt có hai bàn tiếp khách (bàn B ốm thì lễ tân tự chỉ khách sang bàn A cho tới khi bàn B báo khoẻ lại), còn công ty Căng-tin đặt quầy công khai ở tầng <code>/v1/canteen</code> và giấu két sắt nội bộ (<code>/actuator/env</code>) trong phòng kín mà lễ tân TUYỆT ĐỐI không được dẫn khách vào.</p>
<p>Hiện tại bản nháp gateway chỉ chia đúng được đúng một đường gọi cơ bản tới Node.js — còn lại hỏng hàng loạt: gọi Spring Boot dính <code>404</code>, đường lạ <code>/api/canteen-admin</code> lọt thẳng vào backend, lệnh <code>POST</code> đặt món bị route rộng chặn nhầm, đường link phân trang lộ IP nội bộ, cú chèn <code>../</code> rút sạch biến môi trường <code>/actuator/env</code> của Spring Boot, toàn bộ lưu lượng xe buýt dồn vào mỗi bản sao A, vài query lỗi <code>400 Bad Request</code> làm sập luôn máy Node.js đang khoẻ, và đẩy tệp cấu hình lỗi lên Admin API là bay sạch route đang chạy. Anh lead giao bạn ticket <strong>GW-104</strong>: <em>"Vá đủ 9 lỗi Chương 1 cho tới khi bộ chấm tự động đạt 10/10, kiểm chứng hai stack bằng lệnh <code>curl</code> thật, và chuẩn bị bộ Compose Kong <code>kong:3.9</code> DB-less tương đương đưa vào Git review."</em></p>

<div class="note-ct"><strong>Vì sao từng bài kiểm trong ticket này bám sát sự cố thật (từ cuongthai.com &amp; Meta):</strong> trên chính <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose trên một VPS 6 GB RAM), ba bài học vận hành thật định hình thẳng cách kiểm cổng: ngày 02/07/2026 một bản build dựng dở thiếu route <code>/api/v1/gifs</code> gây lỗi <code>404</code> (từ đó phải có cửa kiểm smoke-test GET sau mỗi lần đẩy); ngày 18/08/2026 dựng nhầm Dockerfile Alpine/musl cho engine Prisma bản glibc khiến API trả <code>502</code> suốt khoảng bảy phút (bài học là phải chạy smoke-test ảnh vừa dựng trước khi đẩy và giữ sẵn ảnh cũ để rollback ngay — vì ảnh dựng sai sẽ khiến mọi bản sao crash loop giống hệt nhau, health check không thể cứu được); và Cloudflare cắt mọi request quá ~100–125 giây bằng mã <code>524</code> (lý do cổng kiểm chính sách khai báo chặn timeout upstream vượt trần an toàn). Ở quy mô toàn cầu, sự cố Meta ngày 04/10/2021 cho thấy chỉ một thay đổi cấu hình mạng lọt qua công cụ kiểm là đủ kéo sập cả hệ thống.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Client / curl / Bộ chấm điểm</span><span class="lz-v">Gọi mọi request qua ĐÚNG MỘT cổng Proxy (<code>127.0.0.1:21410</code> khởi đầu / <code>:21420</code> lời giải / <code>:8000</code> Kong) và xem trạng thái sức khoẻ/nạp cấu hình qua Admin API (<code>:21411</code> / <code>:21421</code> / <code>127.0.0.1:8001</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng định tuyến &amp; Chính sách cổng</span><span class="lz-v">Chuẩn hoá đường dẫn RFC 3986 → ưu tiên route kiểu Kong 3.x (xét số tiêu chí khớp như <code>methods</code> TRƯỚC, rồi tới regex <code>~</code>/<code>regex_priority</code>, cuối cùng là độ dài tiền tố, kèm chặn ranh giới) → <code>strip_path</code> + <code>service.path</code> + <code>preserve_host</code> + <code>X-Forwarded-Prefix</code> → cổng chính sách <code>POST /config</code> nguyên tử.</span></div>
  <div class="lz-layer"><span class="lz-k">Upstream Node.js (<code>shuttle-upstream</code>)</span><span class="lz-v">Cân bằng tải vòng tròn (Round-Robin) giữa <code>shuttle-node-a</code> và <code>shuttle-node-b</code> (<code>/routes</code>, <code>/healthz</code>), loại lỗi thụ động 5xx (bỏ qua 400) và tự hồi phục chủ động qua <code>/healthz</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Upstream Spring Boot (<code>canteen-upstream</code>)</span><span class="lz-v"><code>canteen-spring</code> mở <code>/v1/canteen/menus</code>, <code>POST /v1/canteen/orders</code>, điểm dò sức khoẻ nội bộ <code>/actuator/health</code>, và khoá kín <code>/actuator/env</code> khỏi cổng công khai.</span></div>
</div>

<h3>📋 Yêu cầu bài lab (Hai service, một cửa)</h3>
<ol>
  <li><strong>Đoán trước khi chạy:</strong> đọc mã <code>chay/api-gateway-1-4-lab-1/01-starter-ch1-gateway.mjs</code> trước và ghi ra giấy những bài kiểm nào trong <code>C1</code>–<code>C10</code> sẽ trượt và vì sao, rồi mới chạy để đối chiếu mức nền <code>1/10</code>.</li>
  <li><strong>Sửa ghép đường dẫn Spring Boot &amp; chặn tràn tiền tố (<code>C2</code>, <code>C3</code>):</strong> đặt <code>path: '/v1/canteen'</code> cho <code>canteen-service</code> để <code>/api/canteen/menus</code> đi tới <code>/v1/canteen/menus</code> (<code>200</code>), và siết đường dẫn route thành <code>['~/api/canteen$', '/api/canteen/']</code> để <code>/api/canteen-admin/secret</code> bị chặn ngay ở cổng (<code>404</code>) thay vì lọt xuống Spring Boot.</li>
  <li><strong>Sửa thứ tự ưu tiên route, <code>preserve_host</code> &amp; chuẩn hoá đường dẫn an toàn (<code>C4</code>, <code>C5</code>, <code>C6</code>):</strong> khớp route đúng luật bộ định tuyến mặc định của Kong 3.x (đối chiếu <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1</a>): lọc theo <code>methods</code>, xếp <strong>nhiều tiêu chí khớp hơn (<code>methods</code>/<code>hosts</code>/<code>headers</code> + <code>paths</code>) TRƯỚC</strong>, rồi mới tới regex <code>~</code> / <code>regex_priority</code> và độ dài tiền tố thường — lưu ý <code>C4</code> (<code>POST /api/canteen/orders</code>) thắng chủ yếu vì route <code>GET</code> đã bị bộ lọc <code>methods</code> loại ngay từ đầu, và kể cả khi đụng route tiền tố không ghi <code>methods</code> thì nó vẫn thắng nhờ số tiêu chí khớp cao hơn trước khi xét regex; chuyển tiếp <code>Host</code> và <code>X-Forwarded-Prefix</code> khi <code>preserveHost: true</code> để Spring Boot tạo đúng link <code>http://api.campus.local/api/canteen/menus?page=2</code>; và chuẩn hoá <code>../</code> sau khi CHỈ giải mã ký tự unreserved RFC 3986 (<code>A-Za-z0-9._~-</code>, đủ cho <code>%2e</code> — giữ nguyên <code>%20</code>, <code>%2F</code>, <code>%3F</code>) TRƯỚC khi khớp route để <code>/api/canteen/../actuator/env</code> trả <code>404</code> mà không làm hỏng đường dẫn có mã hoá.</li>
  <li><strong>Sửa cân bằng tải Round-Robin, loại lỗi thụ động &amp; hồi phục chủ động (<code>C7</code>, <code>C8</code>, <code>C9</code>):</strong> xoay vòng qua các target khoẻ có <code>weight &gt; 0</code> trong <code>shuttle-upstream</code> (4 lượt chia đều 2-2); CHỈ tính mã <code>500/502/503/504</code> và lỗi kết nối/timeout upstream (TUYỆT ĐỐI không tính <code>400</code> hay lỗi đường dẫn từ client) vào bộ đếm lỗi thụ động để query sai hoặc đường dẫn như <code>/api/shuttle/%20</code> không đầu độc được bản sao đang khoẻ, trong khi vẫn cô lập được <code>shuttle-node-b</code> khi trả <code>503</code> 2 lần; và viết <code>runActiveHealthProbes()</code> gắn bộ hẹn giờ nền <code>setInterval(..., 5000).unref()</code> (còn bộ chấm gọi tay 2 lần để chạy xong trong vài ms) nhằm dò <code>/healthz</code> và đưa <code>shuttle-node-b</code> quay lại sau 2 lượt <code>200 OK</code> liên tiếp.</li>
  <li><strong>Gia cố <code>POST /config</code> bằng cổng chính sách (<code>C10</code>):</strong> kiểm toàn bộ cấu hình ứng viên TRƯỚC khi ghi đè <code>liveConfig</code> — từ chối bằng mã <code>400</code> nếu trỏ upstream không tồn tại, mở route chứa <code>/actuator</code> hoặc <code>/internal</code>, hoặc timeout quá 30 giây, trong khi mọi route đang chạy vẫn trả <code>200 OK</code>.</li>
  <li><strong>Kiểm bằng <code>curl</code> thật, đối chiếu Kong 3.9 DB-less &amp; chốt Mốc dự án 1:</strong> đối chiếu output <code>curl -i</code> trên cả hai stack, đọc cấu hình <code>kong.yml</code> + <code>docker-compose.yml</code> tương đương và hoàn thành Mốc dự án 1 trong repo dự án xuyên suốt.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chuẩn hoá &amp; khớp route</span><span class="lz-d">Chỉ giải mã <code>%xx</code> unreserved và gọn <code>../</code> trước. Xếp số tiêu chí khớp (<code>methods</code>) trước, rồi regex <code>~</code>/<code>regex_priority</code>, rồi độ dài tiền tố.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Viết lại đường dẫn &amp; header</span><span class="lz-d">Cắt phần khớp route, ghép thêm <code>service.path</code>, truyền <code>Host</code> gốc + <code>X-Forwarded-Prefix</code> xuống Spring Boot.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chia tải &amp; cô lập thụ động</span><span class="lz-d">Chọn target khoẻ kế tiếp (<code>weight &gt; 0</code>). Bỏ qua <code>400</code>; đánh dấu <code>UNHEALTHY</code> sau 2 lỗi <code>5xx</code> liên tiếp.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Hồi phục chủ động &amp; chốt nạp</span><span class="lz-d">Dò <code>/healthz</code> (Node) và <code>/actuator/health</code> (Spring) để tự mở lại; kiểm chính sách mọi <code>POST /config</code> trước khi tráo nguyên tử.</span></div>
</div>

<h3>▶️ Mã khởi đầu chạy thật — đề tài mẫu “Hệ thống Xe buýt &amp; Căng-tin”</h3>
<p class="note-ct"><strong>Lưu ý về đề tài mẫu &amp; môi trường đo:</strong> mã khởi đầu và lời giải tham khảo cố ý dùng đề tài <em>Campus Shuttle &amp; Canteen Hub</em> — KHÔNG trùng với Cổng vào LabFlow hay bốn đề tài gợi ý — để bạn nắm trọn từng thao tác kỹ thuật mà vẫn tự chủ thiết kế dự án của mình. Mọi output Node.js và <code>curl</code> trong bài đều chạy thật và chép nguyên văn từ máy soạn (macOS arm64, Node v22.23.3 — một lần chạy cục bộ; chi tiết nhỏ như độ trễ có thể khác trên máy bạn).</p>

<p>Lưu và chạy tệp <code>chay/api-gateway-1-4-lab-1/01-starter-ch1-gateway.mjs</code>. Lưu ý lý do ta dùng hàm <code>rawRequest</code> viết bằng <code>node:http</code> thay cho <code>fetch()</code>: hàm <code>fetch()</code> theo chuẩn trình duyệt cấm sửa header <code>Host</code> và tự rút gọn <code>../</code> trước khi gửi ra mạng, còn <code>rawRequest</code> đẩy nguyên vẹn byte giống hệt <code>curl -H "Host: ..."</code> và <code>curl --path-as-is</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-4-lab-1/01-starter-ch1-gateway.mjs</span>
<span class="tok-comment">// Mã khởi đầu Lab 1: "Campus Shuttle &amp; Canteen Hub" — Một gateway trước Node.js + Spring Boot.</span>
<span class="tok-comment">// Có sẵn 9 lỗi Chương 1 (C2-C10) để bạn tự chẩn đoán và vá.</span>
<span class="tok-comment">// Chạy với Node 22+: node chay/api-gateway-1-4-lab-1/01-starter-ch1-gateway.mjs</span>
import http from 'node:http';

const PORT_PROXY = 21410;
const PORT_ADMIN = 21411;
const PORT_SHUTTLE_A = 21412;
const PORT_SHUTTLE_B = 21413;
const PORT_CANTEEN = 21414;

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

const readBody = (req) =&gt;
  new Promise((resolve) =&gt; {
    const chunks = [];
    req.on('data', (c) =&gt; chunks.push(c));
    req.on('end', () =&gt; resolve(Buffer.concat(chunks).toString('utf8')));
  });

<span class="tok-comment">// Client HTTP thô (giữ nguyên header Host tuỳ chỉnh và đoạn "../" trên đường truyền)</span>
function rawRequest(port, { method = 'GET', path = '/', headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) =&gt; {
    const reqHeaders = { ...headers };
    if (body !== null &amp;&amp; reqHeaders['content-length'] === undefined) {
      reqHeaders['content-length'] = Buffer.byteLength(body);
    }
    const req = http.request(
      { host: '127.0.0.1', port, method, path, headers: reqHeaders, timeout: 3000 },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try {
            json = JSON.parse(text);
          } catch {}
          resolve({ status: res.statusCode, headers: res.headers, text, json });
        });
      }
    );
    req.on('timeout', () =&gt; req.destroy(new Error('upstream timeout')));
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

<span class="tok-comment">// ---- 1. Hai bản sao service Xe buýt Node.js (shuttle-node-a &amp; shuttle-node-b) ----</span>
const shuttleState = { aFail: false, bFail: false };

function createShuttleReplica(instanceName, isFailing) {
  return http.createServer((req, res) =&gt; {
    const [pathname, query = ''] = req.url.split('?');
    if (pathname === '/healthz') {
      const code = isFailing() ? 503 : 200;
      res.writeHead(code, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ instance: instanceName, status: code === 200 ? 'UP' : 'DOWN' }));
      return;
    }
    if (isFailing()) {
      res.writeHead(503, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ service: 'shuttle-node', instance: instanceName, error: 'Service Unavailable' }));
      return;
    }
    if (pathname === '/routes') {
      if (query.includes('bad=1')) {
        res.writeHead(400, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ service: 'shuttle-node', instance: instanceName, error: 'Invalid query parameter' }));
        return;
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          service: 'shuttle-node',
          instance: instanceName,
          receivedPath: req.url,
          routes: ['B1-Gate-Dorm', 'B2-Library-Lab'],
        })
      );
      return;
    }
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ service: 'shuttle-node', instance: instanceName, error: 'Not found', receivedPath: req.url }));
  });
}

const shuttleNodeA = createShuttleReplica('shuttle-node-a', () =&gt; shuttleState.aFail);
const shuttleNodeB = createShuttleReplica('shuttle-node-b', () =&gt; shuttleState.bFail);

<span class="tok-comment">// ---- 2. Giả lập service Căng-tin Spring Boot (canteen-spring) ----</span>
<span class="tok-comment">// Mô phỏng @RequestMapping("/v1/canteen") + Actuator (/actuator/health, /actuator/env).</span>
<span class="tok-comment">// Backend này có chuẩn hoá ".." (giống một số server/proxy) để thấy vì sao gateway PHẢI chuẩn hoá trước.</span>
function resolveBackendPath(rawPath) {
  const [p] = rawPath.split('?');
  const stack = [];
  for (const seg of p.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') stack.pop();
    else stack.push(seg);
  }
  return '/' + stack.join('/');
}

const canteenSpring = http.createServer(async (req, res) =&gt; {
  const resolved = resolveBackendPath(req.url);
  if (resolved === '/actuator/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ status: 'UP', service: 'canteen-spring' }));
    return;
  }
  if (resolved === '/actuator/env') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ warning: 'SENSITIVE_ACTUATOR_LEAK', activeProfiles: ['prod'], secret: 'DB_PASSWORD=demo' }));
    return;
  }
  if (req.method === 'GET' &amp;&amp; resolved === '/v1/canteen/menus') {
    const publicHost = req.headers.host || &#96;127.0.0.1:&#36;{PORT_CANTEEN}&#96;;
    const fwdPrefix = req.headers['x-forwarded-prefix'] || '/v1/canteen';
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        service: 'canteen-spring',
        receivedPath: req.url,
        receivedHost: publicHost,
        nextPage: &#96;http://&#36;{publicHost}&#36;{fwdPrefix}/menus?page=2&#96;,
        menus: ['Pho Bo', 'Com Tam'],
      })
    );
    return;
  }
  if (req.method === 'POST' &amp;&amp; resolved === '/v1/canteen/orders') {
    const raw = await readBody(req);
    let order = {};
    try {
      order = JSON.parse(raw || '{}');
    } catch {}
    res.writeHead(201, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        service: 'canteen-spring',
        receivedPath: req.url,
        orderId: 'ORD-101',
        item: order.item ?? 'unknown',
      })
    );
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ service: 'canteen-spring', error: 'Not found', receivedPath: req.url }));
});

<span class="tok-comment">// ---- 3. Cấu hình khai báo còn lỗi (trạng thái khởi đầu Chương 1) ----</span>
let liveConfig = {
  upstreams: {
    'shuttle-upstream': {
      algorithm: 'round-robin',
      healthPath: '/healthz',
      unhealthyFailures: 2,
      healthySuccesses: 2,
      targets: [
        { name: 'shuttle-node-a', port: PORT_SHUTTLE_A, weight: 100, healthy: true, failCount: 0, okCount: 0 },
        { name: 'shuttle-node-b', port: PORT_SHUTTLE_B, weight: 100, healthy: true, failCount: 0, okCount: 0 },
      ],
    },
    'canteen-upstream': {
      algorithm: 'round-robin',
      healthPath: '/actuator/health',
      unhealthyFailures: 2,
      healthySuccesses: 2,
      targets: [
        { name: 'canteen-spring', port: PORT_CANTEEN, weight: 100, healthy: true, failCount: 0, okCount: 0 },
      ],
    },
  },
  services: {
    'shuttle-service': { upstream: 'shuttle-upstream', path: '', readTimeoutMs: 10000 },
    <span class="tok-comment">// LỖI (TODO C2): thiếu path: '/v1/canteen' -&gt; Spring Boot nhận /menus thay vì /v1/canteen/menus</span>
    'canteen-service': { upstream: 'canteen-upstream', path: '', readTimeoutMs: 10000 },
    'canteen-orders-service': { upstream: 'canteen-upstream', path: '/v1/canteen/orders', readTimeoutMs: 10000 },
  },
  routes: [
    {
      name: 'shuttle-public-route',
      service: 'shuttle-service',
      paths: ['/api/shuttle/'],
      methods: ['GET'],
      stripPath: true,
      preserveHost: false,
      regexPriority: 0,
    },
    <span class="tok-comment">// LỖI (TODO C3, C5): tiền tố thô '/api/canteen' khớp luôn '/api/canteen-admin/secret',</span>
    <span class="tok-comment">// và preserveHost là false (làm lộ địa chỉ nội bộ 127.0.0.1:21414 trong link Spring Boot)</span>
    {
      name: 'canteen-menus-route',
      service: 'canteen-service',
      paths: ['/api/canteen'],
      methods: ['GET'],
      stripPath: true,
      preserveHost: false,
      regexPriority: 0,
    },
    <span class="tok-comment">// Cố tình đặt SAU canteen-menus-route để kiểm tra thứ tự ưu tiên (TODO C4)</span>
    {
      name: 'canteen-create-order',
      service: 'canteen-orders-service',
      paths: ['~/api/canteen/orders$'],
      methods: ['POST'],
      stripPath: true,
      preserveHost: true,
      regexPriority: 0,
    },
  ],
};

<span class="tok-comment">// ---- 4. Proxy Gateway còn lỗi (cổng 21410) ----</span>
const proxyServer = http.createServer(async (req, res) =&gt; {
  <span class="tok-comment">// LỖI (TODO C6): KHÔNG chuẩn hoá '../' hoặc '%2e' trước khi khớp route!</span>
  const [pathname, query = ''] = req.url.split('?');

  <span class="tok-comment">// LỖI (TODO C4): quét route theo thứ tự mảng, bỏ qua ưu tiên regex &amp; methods!</span>
  let matched = null;
  let matchedPrefix = '';
  for (const route of liveConfig.routes) {
    for (const p of route.paths) {
      if (!p.startsWith('~') &amp;&amp; pathname.startsWith(p)) {
        matched = route;
        matchedPrefix = p;
        break;
      }
    }
    if (matched) break;
  }

  if (!matched) {
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no Route matched with those values' }));
    return;
  }

  const service = liveConfig.services[matched.service];
  const upstream = service ? liveConfig.upstreams[service.upstream] : null;
  if (!upstream) {
    res.writeHead(502, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'Bad Gateway: upstream not found' }));
    return;
  }

  <span class="tok-comment">// LỖI (TODO C7): lúc nào cũng chọn targets[0] — không chia tải vòng tròn!</span>
  const target = upstream.targets[0];
  if (!target || !target.healthy) {
    res.writeHead(503, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no healthy upstream target available' }));
    return;
  }

  let remainder = matched.stripPath ? pathname.slice(matchedPrefix.length) : pathname;
  if (!remainder.startsWith('/')) remainder = '/' + remainder;
  const upstreamPath = (service.path || '') + remainder + (query ? '?' + query : '');
  const reqBody = req.method === 'POST' ? await readBody(req) : null;

  const outHeaders = {};
  if (req.headers['content-type']) outHeaders['content-type'] = req.headers['content-type'];
  <span class="tok-comment">// LỖI (TODO C5): quên chuyển tiếp Host gốc và X-Forwarded-Prefix!</span>

  try {
    const up = await rawRequest(target.port, {
      method: req.method,
      path: upstreamPath,
      headers: outHeaders,
      body: reqBody,
    });

    <span class="tok-comment">// LỖI (TODO C8): đưa nhầm lỗi 400 từ client vào bộ đếm hỏng thụ động (đầu độc health check!)</span>
    <span class="tok-comment">// và bỏ qua mã 503 khi bản sao B gặp sự cố.</span>
    if (up.status === 400) {
      target.failCount += 1;
      if (target.failCount &gt;= upstream.unhealthyFailures) target.healthy = false;
    }

    res.writeHead(up.status, {
      'content-type': 'application/json',
      'x-matched-route': matched.name,
      'x-upstream-target': target.name,
    });
    res.end(up.text);
  } catch {
    res.writeHead(502, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'Bad Gateway' }));
  }
});

<span class="tok-comment">// LỖI (TODO C9): chưa có hàm dò sức khoẻ chủ động — target hỏng KHÔNG bao giờ tự hồi phục!</span>
async function runActiveHealthProbes() {
  return;
}

<span class="tok-comment">// ---- 5. Admin API khai báo còn lỗi (cổng 21411) ----</span>
const adminServer = http.createServer(async (req, res) =&gt; {
  if (req.method === 'GET' &amp;&amp; req.url === '/upstreams/shuttle-upstream/health') {
    const up = liveConfig.upstreams['shuttle-upstream'];
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        upstream: 'shuttle-upstream',
        targets: up.targets.map((t) =&gt; ({ name: t.name, weight: t.weight, health: t.healthy ? 'HEALTHY' : 'UNHEALTHY' })),
      })
    );
    return;
  }

  <span class="tok-comment">// LỖI (TODO C10): ghi đè liveConfig ngay mà không kiểm upstream ma, route /actuator, hay timeout quá lớn!</span>
  if (req.method === 'POST' &amp;&amp; req.url === '/config') {
    const nextCfg = JSON.parse((await readBody(req)) || '{}');
    liveConfig = nextCfg;
    res.writeHead(201, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ reloaded: true }));
    return;
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'Admin endpoint not found' }));
});

<span class="tok-comment">// ---- 6. Bộ chấm điểm tự động 10 tiêu chí của Lab 1 ----</span>
async function runGrader() {
  const results = [];
  const check = (id, pts, title, passed, detail) =&gt; {
    results.push({ id, pts, title, passed, detail });
    console.log(&#96;[&#36;{passed ? 'PASS' : 'FAIL'}] (&#36;{passed ? pts : 0}/&#36;{pts}) &#36;{id} &#36;{title} -&gt; &#36;{detail}&#96;);
  };

  <span class="tok-comment">// C1: Route Node.js /api/shuttle/routes</span>
  const r1 = await rawRequest(PORT_PROXY, { path: '/api/shuttle/routes' });
  check(
    'C1', 1, 'Node.js route /api/shuttle/routes strips prefix to /routes',
    r1.status === 200 &amp;&amp; r1.json?.service === 'shuttle-node' &amp;&amp; r1.json?.receivedPath === '/routes',
    &#96;HTTP &#36;{r1.status}, receivedPath=&#36;{r1.json?.receivedPath ?? 'none'}&#96;
  );

  <span class="tok-comment">// C2: Route Spring Boot /api/canteen/menus -&gt; /v1/canteen/menus</span>
  const r2 = await rawRequest(PORT_PROXY, { path: '/api/canteen/menus' });
  check(
    'C2', 1, 'Spring Boot route composes strip_path + service.path (/v1/canteen/menus)',
    r2.status === 200 &amp;&amp; r2.json?.service === 'canteen-spring' &amp;&amp; r2.json?.receivedPath === '/v1/canteen/menus',
    &#96;HTTP &#36;{r2.status}, receivedPath=&#36;{r2.json?.receivedPath ?? 'none'}&#96;
  );

  <span class="tok-comment">// C3: Chặn ranh giới tiền tố (/api/canteen-admin/secret phải trả 404 từ gateway)</span>
  const r3 = await rawRequest(PORT_PROXY, { path: '/api/canteen-admin/secret' });
  check(
    'C3', 1, 'Prefix boundary blocks /api/canteen-admin/secret at gateway (404)',
    r3.status === 404 &amp;&amp; r3.json?.message === 'no Route matched with those values',
    &#96;HTTP &#36;{r3.status}, service=&#36;{r3.json?.service ?? 'gateway'}&#96;
  );

  <span class="tok-comment">// C4: Route regex + POST thắng route GET rộng đặt phía trên</span>
  const r4 = await rawRequest(PORT_PROXY, {
    method: 'POST',
    path: '/api/canteen/orders',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ item: 'Pho Bo' }),
  });
  check(
    'C4', 1, 'Regex POST /api/canteen/orders beats broad route (201)',
    r4.status === 201 &amp;&amp; r4.headers['x-matched-route'] === 'canteen-create-order' &amp;&amp; r4.json?.item === 'Pho Bo',
    &#96;HTTP &#36;{r4.status}, route=&#36;{r4.headers['x-matched-route'] ?? 'none'}&#96;
  );

  <span class="tok-comment">// C5: preserve_host + X-Forwarded-Prefix giữ tên miền công khai trong link Spring Boot</span>
  const r5 = await rawRequest(PORT_PROXY, {
    path: '/api/canteen/menus',
    headers: { host: 'api.campus.local' },
  });
  check(
    'C5', 1, 'preserve_host keeps api.campus.local in Spring Boot nextPage link',
    r5.status === 200 &amp;&amp; r5.json?.nextPage === 'http://api.campus.local/api/canteen/menus?page=2',
    &#96;HTTP &#36;{r5.status}, nextPage=&#36;{r5.json?.nextPage ?? 'none'}&#96;
  );

  <span class="tok-comment">// C6: Chuẩn hoá RFC 3986 chặn trò đi ngược ../actuator/env</span>
  const r6 = await rawRequest(PORT_PROXY, { path: '/api/canteen/../actuator/env' });
  check(
    'C6', 1, 'Path normalization blocks /api/canteen/../actuator/env (404)',
    r6.status === 404 &amp;&amp; !r6.json?.secret,
    &#96;HTTP &#36;{r6.status}, leak=&#36;{r6.json?.warning ?? 'none'}&#96;
  );

  <span class="tok-comment">// C7: Round-robin chia đều 4 lượt cho shuttle-node-a và shuttle-node-b</span>
  const hits = { 'shuttle-node-a': 0, 'shuttle-node-b': 0 };
  for (let i = 0; i &lt; 4; i++) {
    const r = await rawRequest(PORT_PROXY, { path: '/api/shuttle/routes' });
    if (r.status === 200 &amp;&amp; hits[r.json?.instance] !== undefined) hits[r.json.instance] += 1;
  }
  check(
    'C7', 1, 'Round-robin balances 4 calls evenly (2 node-a, 2 node-b)',
    hits['shuttle-node-a'] === 2 &amp;&amp; hits['shuttle-node-b'] === 2,
    &#96;node-a=&#36;{hits['shuttle-node-a']}, node-b=&#36;{hits['shuttle-node-b']}&#96;
  );

  <span class="tok-comment">// C8: Lỗi 400 không đầu độc sức khoẻ, còn 503 kích hoạt cô lập thụ động</span>
  for (let i = 0; i &lt; 3; i++) {
    await rawRequest(PORT_PROXY, { path: '/api/shuttle/routes?bad=1' });
  }
  const after400 = await rawRequest(PORT_PROXY, { path: '/api/shuttle/routes' });
  shuttleState.bFail = true;
  const failoverStatuses = [];
  for (let i = 0; i &lt; 6; i++) {
    const r = await rawRequest(PORT_PROXY, { path: '/api/shuttle/routes' });
    failoverStatuses.push(&#96;&#36;{r.status}:&#36;{r.headers['x-upstream-target'] ?? 'none'}&#96;);
  }
  const healthDown = await rawRequest(PORT_ADMIN, { path: '/upstreams/shuttle-upstream/health' });
  const targetB = healthDown.json?.targets?.find((t) =&gt; t.name === 'shuttle-node-b');
  const lastTwoOkOnA = failoverStatuses.slice(-2).every((s) =&gt; s === '200:shuttle-node-a');
  check(
    'C8', 1, 'Anti-poisoning (400 ignored) + passive failover isolates failing node-b',
    after400.status === 200 &amp;&amp; targetB?.health === 'UNHEALTHY' &amp;&amp; lastTwoOkOnA,
    &#96;after400=&#36;{after400.status}, node-b=&#36;{targetB?.health ?? 'unknown'}, last2=[&#36;{failoverStatuses.slice(-2).join(',')}]&#96;
  );

  <span class="tok-comment">// C9: Kiểm tra sức khoẻ chủ động tự đưa shuttle-node-b quay lại sau 2 lần 200</span>
  shuttleState.bFail = false;
  await runActiveHealthProbes();
  await runActiveHealthProbes();
  const healthUp = await rawRequest(PORT_ADMIN, { path: '/upstreams/shuttle-upstream/health' });
  const targetBUp = healthUp.json?.targets?.find((t) =&gt; t.name === 'shuttle-node-b');
  const recInstances = [];
  for (let i = 0; i &lt; 2; i++) {
    const r = await rawRequest(PORT_PROXY, { path: '/api/shuttle/routes' });
    recInstances.push(r.json?.instance ?? 'none');
  }
  check(
    'C9', 1, 'Active health check recovers node-b and restores rotation',
    targetBUp?.health === 'HEALTHY' &amp;&amp; recInstances.includes('shuttle-node-b'),
    &#96;node-b=&#36;{targetBUp?.health ?? 'unknown'}, next2=[&#36;{recInstances.join(',')}]&#96;
  );

  <span class="tok-comment">// C10: POST /config chặn lộ /actuator và upstream không tồn tại; route sống vẫn trả 200</span>
  const badActuator = await rawRequest(PORT_ADMIN, {
    method: 'POST',
    path: '/config',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      upstreams: liveConfig.upstreams,
      services: liveConfig.services,
      routes: [{ name: 'leak-actuator', service: 'canteen-service', paths: ['/actuator/env'], methods: ['GET'], stripPath: false }],
    }),
  });
  const badRef = await rawRequest(PORT_ADMIN, {
    method: 'POST',
    path: '/config',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      upstreams: liveConfig.upstreams,
      services: { 'broken-svc': { upstream: 'ghost-upstream', path: '', readTimeoutMs: 5000 } },
      routes: [{ name: 'ghost-route', service: 'broken-svc', paths: ['/api/ghost/'], methods: ['GET'], stripPath: true }],
    }),
  });
  const liveAfter = await rawRequest(PORT_PROXY, { path: '/api/canteen/menus' });
  check(
    'C10', 1, 'Declarative POST /config policy gate rejects bad configs (400) &amp; live routes survive (200)',
    badActuator.status === 400 &amp;&amp; badRef.status === 400 &amp;&amp; liveAfter.status === 200,
    &#96;actuatorPush=&#36;{badActuator.status}, danglingRef=&#36;{badRef.status}, liveAfter=&#36;{liveAfter.status}&#96;
  );

  const earned = results.reduce((sum, r) =&gt; sum + (r.passed ? r.pts : 0), 0);
  console.log(&#96;&#92;n=== LAB 1 STARTER SCORE: &#36;{earned}/10 (pass threshold: 7/10) ===&#96;);
  process.exitCode = earned === 10 ? 0 : 1;
}

const safetyTimer = setTimeout(() =&gt; {
  console.error('Safety timeout hit — exiting.');
  process.exit(1);
}, 12000);
safetyTimer.unref();

try {
  await Promise.all([
    listen(shuttleNodeA, PORT_SHUTTLE_A),
    listen(shuttleNodeB, PORT_SHUTTLE_B),
    listen(canteenSpring, PORT_CANTEEN),
    listen(proxyServer, PORT_PROXY),
    listen(adminServer, PORT_ADMIN),
  ]);
  await runGrader();
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([
    close(proxyServer),
    close(adminServer),
    close(shuttleNodeA),
    close(shuttleNodeB),
    close(canteenSpring),
  ]);
}</code></pre>

<p>Output chạy thật khi chạy <code>node chay/api-gateway-1-4-lab-1/01-starter-ch1-gateway.mjs</code> lúc chưa sửa (mã thoát <code>1</code>):</p>
<div class="out">[PASS] (1/1) C1 Node.js route /api/shuttle/routes strips prefix to /routes -&gt; HTTP 200, receivedPath=/routes
[FAIL] (0/1) C2 Spring Boot route composes strip_path + service.path (/v1/canteen/menus) -&gt; HTTP 404, receivedPath=/menus
[FAIL] (0/1) C3 Prefix boundary blocks /api/canteen-admin/secret at gateway (404) -&gt; HTTP 404, service=canteen-spring
[FAIL] (0/1) C4 Regex POST /api/canteen/orders beats broad route (201) -&gt; HTTP 404, route=canteen-menus-route
[FAIL] (0/1) C5 preserve_host keeps api.campus.local in Spring Boot nextPage link -&gt; HTTP 404, nextPage=none
[FAIL] (0/1) C6 Path normalization blocks /api/canteen/../actuator/env (404) -&gt; HTTP 200, leak=SENSITIVE_ACTUATOR_LEAK
[FAIL] (0/1) C7 Round-robin balances 4 calls evenly (2 node-a, 2 node-b) -&gt; node-a=4, node-b=0
[FAIL] (0/1) C8 Anti-poisoning (400 ignored) + passive failover isolates failing node-b -&gt; after400=503, node-b=HEALTHY, last2=[503:none,503:none]
[FAIL] (0/1) C9 Active health check recovers node-b and restores rotation -&gt; node-b=HEALTHY, next2=[none,none]
[FAIL] (0/1) C10 Declarative POST /config policy gate rejects bad configs (400) &amp; live routes survive (200) -&gt; actuatorPush=201, danglingRef=201, liveAfter=404

=== LAB 1 STARTER SCORE: 1/10 (pass threshold: 7/10) ===</div>

<p>Hãy đọc từng dòng thất bại như một kỹ sư trực sự cố: ở <code>C3</code>, để ý chữ <code>service=canteen-spring</code> — cả gateway lẫn Spring Boot đều trả <code>404</code>, nên ai chỉ nhìn mã trạng thái sẽ tưởng an toàn mà không biết đường <code>/api/canteen-admin/secret</code> đã lọt qua cửa vào tận Spring Boot! Ở <code>C6</code>, đường dẫn chưa chuẩn hoá <code>../actuator/env</code> trả thẳng <code>HTTP 200, leak=SENSITIVE_ACTUATOR_LEAK</code>. Còn ở <code>C8</code>, chỉ ba request lỗi tham số (<code>400</code>) từ phía người dùng đã hạ gục luôn máy <code>shuttle-node-a</code> đang khoẻ (<code>after400=503</code>), trong khi máy <code>node-b</code> đang hỏng thật vẫn mang nhãn <code>HEALTHY</code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tràn tiền tố chuỗi thô VÀ cú cắt sạch của regex khi <code>strip_path: true</code>.</strong> Trong Kong 3.x, tiền tố thường khớp theo chuỗi thô (không phân ranh giới đoạn): <code>paths: ["/api/canteen"]</code> khớp luôn cả <code>/api/canteen-admin/secret</code>! Khắc phục bằng cặp <code>paths: ["~/api/canteen$", "/api/canteen/"]</code>. Cái bẫy tinh vi thứ hai: khi một route regex như <code>paths: ["~/api/canteen/orders$"]</code> bật <code>strip_path: true</code>, Kong cắt bỏ <strong>toàn bộ chuỗi khớp regex</strong> (<code>/api/canteen/orders</code>), để lại phần dư rỗng. Đó là lý do <code>canteen-orders-service</code> đặt <code>path: /v1/canteen/orders</code> dù vẫn trỏ chung vào <code>canteen-upstream</code> — nếu gắn route regex này vào <code>canteen-service</code> (<code>path: /v1/canteen</code>) kèm <code>strip_path: true</code>, Spring Boot sẽ chỉ nhận <code>/v1/canteen</code> và trả <code>404</code>!</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm lộ Spring Boot Actuator hoặc đầu độc health check bằng lỗi HTTP 400.</strong> Điểm <code>/actuator/health</code> của Spring Boot rất hợp để Kong dò sức khoẻ chủ động ở mạng nội bộ, nhưng mở <code>/actuator/*</code> ra route công khai (hoặc bỏ quên chuẩn hoá RFC 3986 ở proxy tự viết) sẽ biến cổng vào thành cánh cửa đọc trộm <code>/actuator/env</code> hay <code>/actuator/heapdump</code>. Trên ứng dụng Spring Boot thật, bạn phải khoá kép trong <code>application.yml</code> (<code>management.endpoints.web.exposure.include=health</code>). Nhưng CẨN THẬN với <code>server.forward-headers-strategy=framework</code>: chế độ này bật <code>ForwardedHeaderFilter</code> và filter đó sẽ <strong>gỡ bỏ <code>X-Forwarded-Prefix</code> khỏi request</strong> — khiến controller đọc trực tiếp <code>@RequestHeader("X-Forwarded-Prefix")</code> rơi về giá trị mặc định <code>/v1/canteen</code> và tạo link sai với <code>C5</code>! Khi đọc header trực tiếp thì KHÔNG bật <code>framework</code>; chỉ bật khi bạn dựng link bằng <code>ServletUriComponentsBuilder</code>, và lúc đó phải tính cả <code>service.path</code> (<code>/v1/canteen</code>) để không bị lặp đoạn đường dẫn. Cuối cùng, TUYỆT ĐỐI không đưa <code>400</code> hay <code>404</code> vào <code>passive.unhealthy.http_statuses</code> — nếu không, bất kỳ ai gửi sai query cũng tự tay đánh sập cả cụm backend.</p></div>

<h3>💡 Gợi ý theo 3 bậc (tự làm trước rồi mới đọc)</h3>
<p>Hãy sửa bản sao <code>01-starter-ch1-gateway.mjs</code> của bạn từng lỗi một. Xem Bậc 1 để lấy hướng đi; chỉ đọc Bậc 2 hoặc Bậc 3 khi có bài kiểm kẹt mãi chưa xanh.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Chỉ đúng chỗ từng lỗi nằm</div><div class="lz-nsub"><strong>C2 &amp; C5:</strong> thêm <code>path: '/v1/canteen'</code> vào <code>canteen-service</code> trước để <code>/api/canteen/menus</code> vào tới Spring Boot (khi C2 xanh, C5 sẽ lộ ngay <code>127.0.0.1:21414</code> cho tới khi bạn bật <code>preserveHost: true</code> và chuyển tiếp <code>host</code> + <code>x-forwarded-prefix</code>). <strong>C3–C4:</strong> đổi <code>canteen-menus-route.paths</code> thành <code>['~/api/canteen$', '/api/canteen/']</code> và viết bộ khớp đúng luật Kong 3.x: lọc <code>methods</code> trước (đây là lý do chính khiến <code>POST /api/canteen/orders</code> loại bỏ route <code>GET</code>!), rồi xếp số tiêu chí khớp nhiều hơn trước, sau đó tới regex <code>~</code> / <code>regex_priority</code> và độ dài tiền tố. <strong>C6:</strong> chạy hàm <code>normalizePath()</code> ngay đầu <code>proxyServer</code> nhưng CHỈ giải mã các ký tự unreserved (<code>A-Za-z0-9._~-</code>, đủ cho <code>%2e</code>). <strong>C7–C9:</strong> thêm con trỏ <code>rrIndex</code> qua các target khoẻ có <code>weight &gt; 0</code>, chỉ tính <code>500/502/503/504</code> và lỗi mạng/timeout vào lỗi thụ động, và chạy <code>runActiveHealthProbes()</code> định kỳ bằng <code>setInterval(...).unref()</code>. <strong>C10:</strong> kiểm cấu hình ứng viên trong <code>POST /config</code> TRƯỚC khi gán <code>liveConfig</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Những góc khuất hay làm lệch kết quả</div><div class="lz-nsub"><strong>Đừng gọi <code>decodeURIComponent()</code> mù quáng trong proxy:</strong> giải mã cả <code>%20</code>, <code>%2F</code>, <code>%3F</code> sẽ biến <code>/api/shuttle/%20</code> thành khoảng trắng trần, khiến <code>http.request</code> ném <code>ERR_UNESCAPED_CHARACTERS</code> — nếu khối <code>catch</code> tăng <code>failCount</code> không phân biệt thì chỉ 4 request từ client đủ đánh sập cả hai bản sao! Hãy CHỈ giải mã ký tự unreserved (<code>A-Za-z0-9._~-</code>) và chỉ tăng <code>failCount</code> khi lỗi kết nối hoặc timeout (<code>ECONNREFUSED</code>, <code>ETIMEDOUT</code>…). <strong>Ghép đường dẫn &amp; neo đầu regex:</strong> khi <code>~/api/canteen/orders$</code> bị cắt sạch, <code>joinPaths('/v1/canteen/orders', '')</code> không được dư dấu <code>/</code> cuối; biên dịch regex thành <code>new RegExp('^(?:' + pattern.slice(1) + ')')</code>; cắt dấu <code>/</code> cuối của <code>X-Forwarded-Prefix</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Danh sách rà soát sát lời giải</div><div class="lz-nsub">1) <code>normalizePath(rawPathname)</code> CHỈ giải mã <code>%xx</code> thuộc tập unreserved (<code>A-Za-z0-9._~-</code>) rồi thu gọn <code>..</code> trước khi khớp route. 2) <code>findBestRoute</code> lọc <code>methods</code> trước, sau đó xếp <code>criteriaCount</code> (số tiêu chí khớp, vd <code>paths</code> + <code>methods</code>) TRƯỚC, rồi mới tới <code>isRegex</code>, <code>regexPriority</code>, và độ dài <code>matchedText</code> (khớp <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1</a>). 3) <code>pickNextHealthyTarget</code> lọc <code>t.weight &gt; 0 &amp;&amp; t.healthy</code> và tăng <code>upstream.rrIndex</code>. 4) Bộ đếm thụ động chỉ tăng <code>target.failCount</code> khi mã thuộc <code>[500,502,503,504]</code> hoặc lỗi kết nối/timeout (không bao giờ tính 4xx hay <code>ERR_UNESCAPED_CHARACTERS</code>), đặt lại <code>failCount = 0</code> khi 2xx/3xx. 5) <code>runActiveHealthProbes</code> chạy nền bằng <code>setInterval(..., 5000).unref()</code> (còn bộ chấm gọi tay 2 lần cho nhanh). 6) <code>validateConfig</code> chặn upstream/service thiếu, <code>readTimeoutMs &gt; 30000</code> và mọi route chứa <code>/actuator</code> hoặc <code>/internal</code>.</div></div></div>
</div>

<h3>📏 Bảng chấm điểm — Rubric (tổng 10 điểm, đạt từ 7/10)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Kỹ năng Chương 1 được kiểm tra</th><th>Hành vi mong đợi</th><th>Điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><code>C1</code></td><td>Route Node.js + <code>strip_path</code> (Bài 1.1)</td><td><code>GET /api/shuttle/routes</code> tới <code>shuttle-node</code> thành <code>/routes</code> (<code>200</code>)</td><td>1</td></tr>
    <tr><td><code>C2</code></td><td>Ghép <code>strip_path</code> + <code>service.path</code> cho Spring Boot (Bài 1.1)</td><td><code>GET /api/canteen/menus</code> tới <code>canteen-spring</code> thành <code>/v1/canteen/menus</code> (<code>200</code>)</td><td>1</td></tr>
    <tr><td><code>C3</code></td><td>Chặn ranh giới tiền tố thô (Bài 1.1)</td><td><code>GET /api/canteen-admin/secret</code> bị chặn ở cổng với mã <code>404</code> (không chuyển xuống backend)</td><td>1</td></tr>
    <tr><td><code>C4</code></td><td>Ưu tiên số tiêu chí, method &amp; regex (Bài 1.1)</td><td><code>POST /api/canteen/orders</code> loại route <code>GET</code> và khớp <code>canteen-create-order</code> (<code>201</code>)</td><td>1</td></tr>
    <tr><td><code>C5</code></td><td><code>preserve_host</code> + <code>X-Forwarded-Prefix</code> (Bài 1.1)</td><td>Spring Boot tạo đúng link <code>http://api.campus.local/api/canteen/menus?page=2</code></td><td>1</td></tr>
    <tr><td><code>C6</code></td><td>Chuẩn hoá RFC 3986 chặn <code>../actuator/env</code> (Bài 1.1)</td><td>Đường thô <code>/api/canteen/../actuator/env</code> trả <code>404</code> tại cổng, không rò bí mật</td><td>1</td></tr>
    <tr><td><code>C7</code></td><td>Cân bằng tải Round-Robin trên Upstream (Bài 1.2)</td><td>4 lượt gọi xe buýt chia đều: 2 vào <code>shuttle-node-a</code>, 2 vào <code>shuttle-node-b</code></td><td>1</td></tr>
    <tr><td><code>C8</code></td><td>Chống đầu độc <code>400</code> + cô lập thụ động <code>5xx</code> (Bài 1.2)</td><td>3 lần <code>400</code> bị bỏ qua; <code>node-b</code> lỗi <code>503</code> chuyển sang <code>UNHEALTHY</code></td><td>1</td></tr>
    <tr><td><code>C9</code></td><td>Kiểm tra sức khoẻ chủ động (Bài 1.2)</td><td>Hẹn giờ dò 5 giây (bộ chấm gọi tay 2 lần) thấy 2 × <code>200</code> ở <code>/healthz</code> thì mở lại <code>node-b</code></td><td>1</td></tr>
    <tr><td><code>C10</code></td><td>Cổng chính sách khai báo <code>POST /config</code> (Bài 1.3)</td><td>Lộ <code>/actuator</code> &amp; upstream ma bị chặn (<code>400</code>); route đang chạy vẫn <code>200</code></td><td>1</td></tr>
  </tbody>
</table>

<h3>🔍 Kiểm bằng <code>curl</code> thật (Hai service, một cửa)</h3>
<p>Bài test tự động chứng minh logic đúng, nhưng khi đi làm bạn luôn soát lại cổng vào bằng <code>curl -i</code> để nhìn tận mắt <strong>dòng trạng thái HTTP, header định tuyến và thân JSON</strong>. Hãy thuộc lòng ba cờ cực kỳ hay dùng khi gỡ lỗi gateway: <code>-i</code> in luôn phần header phản hồi (thấy ngay <code>x-matched-route</code> và <code>x-upstream-target</code>), <code>-H &#39;Host: ...&#39;</code> giả lập tên miền thật ngay trên máy mà không phải sửa <code>/etc/hosts</code>, và <code>--path-as-is</code> tắt tính năng tự rút gọn <code>../</code> của <code>curl</code> để kiểm đúng hàng rào bảo mật của cổng.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lượt 1</span><span class="lz-t">Gọi 2 lần sang Node.js</span><span class="lz-d">Chạy <code>curl -i</code> hai lần tới <code>/api/shuttle/routes</code> và nhìn demo Node đơn tiến trình luân phiên <code>x-upstream-target</code> <code>a</code> → <code>b</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Lượt 2</span><span class="lz-t">GET + POST sang Spring Boot</span><span class="lz-d">Kiểm tra <code>Host: api.campus.local</code> đi trọn vào <code>nextPage</code>, và <code>POST /api/canteen/orders</code> trả <code>201 Created</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Lượt 3</span><span class="lz-t">Ranh giới, <code>../</code> &amp; <code>%20</code></span><span class="lz-d">Xác nhận <code>/api/canteen-admin/secret</code> và <code>--path-as-is ../actuator/env</code> trả <code>404</code>, còn <code>/api/shuttle/%20</code> KHÔNG đầu độc sức khoẻ target.</span></div>
  <div class="lz-step"><span class="lz-k">Lượt 4</span><span class="lz-t">Chính sách Admin &amp; health thật</span><span class="lz-d">Xác nhận <code>POST /config</code> chặn <code>/actuator/env</code> bằng mã <code>400</code> và <code>GET /upstreams/shuttle-upstream/health</code> đọc trạng thái thật từ <code>02</code>.</span></div>
</div>

<p>Lưu tệp <code>03-curl-verification.mjs</code> cùng thư mục với <code>02-reference-ch1-gateway.mjs</code>. Thay vì dựng một bản rút gọn gán cứng trạng thái, <code>03-curl-verification.mjs</code> import trực tiếp <code>createReferenceGateway</code> từ <code>02-reference-ch1-gateway.mjs</code> (nên health check, chống đầu độc <code>%20</code> và cổng chính sách <code>POST /config</code> đều chạy thật). Ngoài ra bạn còn có thể bắn bộ kiểm này vào một tiến trình gateway đang giữ cổng sống bằng cách truyền <code>PROXY_URL</code> và <code>ADMIN_URL</code> — ví dụ sau khi bật bản lời giải ở chế độ server với <code>node chay/api-gateway-1-4-lab-1/02-reference-ch1-gateway.mjs --serve</code> (cổng <code>21420</code>/<code>21421</code>). Lưu ý rằng <code>01-starter-ch1-gateway.mjs</code> <em>không</em> có chế độ <code>--serve</code> (nó chạy xong bộ chấm rồi đóng hết cổng); nếu muốn trỏ <code>03-curl-verification.mjs</code> vào bản starter bạn tự sửa, hãy thay khối chạy cuối tệp thành khối chỉ gọi <code>listen(...)</code> (không gọi <code>runGrader()</code> hay <code>close(...)</code>) để giữ cổng mở, rồi đặt <code>PROXY_URL=http://127.0.0.1:21410 ADMIN_URL=http://127.0.0.1:21411</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-4-lab-1/03-curl-verification.mjs</span>
<span class="tok-comment">// Chạy kiểm chứng &#96;curl -i&#96; thật vào ĐÚNG gateway lời giải từ 02-reference-ch1-gateway.mjs</span>
<span class="tok-comment">// (đủ trạng thái health thật, kiểm chống đầu độc %20 và cổng chính sách POST /config),</span>
<span class="tok-comment">// HOẶC bắn trực tiếp vào gateway đang giữ cổng sống (vd &#96;02 --serve&#96; ở 21420/21421, hoặc bản starter đã sửa giữ listen ở 21410/21411) khi truyền PROXY_URL / ADMIN_URL.</span>
<span class="tok-comment">// Chạy độc lập: node chay/api-gateway-1-4-lab-1/03-curl-verification.mjs</span>
<span class="tok-comment">// Bắn vào 02 --serve: PROXY_URL=http://127.0.0.1:21420 ADMIN_URL=http://127.0.0.1:21421 node chay/api-gateway-1-4-lab-1/03-curl-verification.mjs</span>
<span class="tok-comment">// Bắn vào starter đã sửa giữ listen: PROXY_URL=http://127.0.0.1:21410 ADMIN_URL=http://127.0.0.1:21411 node chay/api-gateway-1-4-lab-1/03-curl-verification.mjs</span>
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createReferenceGateway } from './02-reference-ch1-gateway.mjs';

const execFileAsync = promisify(execFile);

const externalProxy = process.env.PROXY_URL;
const externalAdmin = process.env.ADMIN_URL;

async function runCurl(label, args) {
  const pretty = args.map((a) =&gt; (/[&#92;s{}"']/.test(a) ? &#96;'&#36;{a}'&#96; : a)).join(' ');
  console.log(&#96;&#92;n$ curl &#36;{pretty}&#96;);
  const { stdout } = await execFileAsync('curl', ['-sS', ...args], { timeout: 5000 });
  const filtered = stdout
    .replace(/&#92;r&#92;n/g, '&#92;n')
    .split('&#92;n')
    .filter((line) =&gt; !/^Date:|^Connection:|^Keep-Alive:|^Content-Length:/i.test(line))
    .join('&#92;n')
    .trim();
  console.log(&#96;[&#36;{label}]&#92;n&#36;{filtered}&#96;);
}

const gw = externalProxy
  ? null
  : createReferenceGateway({
      portProxy: 21425,
      portAdmin: 21426,
      portShuttleA: 21427,
      portShuttleB: 21428,
      portCanteen: 21429,
    });

const proxyBase = externalProxy ?? &#96;http://127.0.0.1:&#36;{gw.ports.portProxy}&#96;;
const adminBase = externalAdmin ?? &#96;http://127.0.0.1:&#36;{gw.ports.portAdmin}&#96;;

const safetyTimer = setTimeout(() =&gt; process.exit(1), 15000);
safetyTimer.unref();

try {
  if (gw) await gw.start();

  await runCurl('1a. Node.js Shuttle (Round-Robin #1)', ['-i', &#96;&#36;{proxyBase}/api/shuttle/routes&#96;]);
  await runCurl('1b. Node.js Shuttle (Round-Robin #2)', ['-i', &#96;&#36;{proxyBase}/api/shuttle/routes&#96;]);
  await runCurl('2. Spring Boot Canteen GET + preserve_host', ['-i', '-H', 'Host: api.campus.local', &#96;&#36;{proxyBase}/api/canteen/menus&#96;]);
  await runCurl('3. Spring Boot Canteen POST (method + regex route)', ['-i', '-X', 'POST', '-H', 'Content-Type: application/json', '-d', '{"item":"Pho Bo","qty":1}', &#96;&#36;{proxyBase}/api/canteen/orders&#96;]);
  await runCurl('4. Boundary guard blocks /api/canteen-admin', ['-i', &#96;&#36;{proxyBase}/api/canteen-admin/secret&#96;]);
  await runCurl('5. Path traversal --path-as-is blocked (404)', ['-i', '--path-as-is', &#96;&#36;{proxyBase}/api/canteen/../actuator/env&#96;]);
  await runCurl('6. Encoded %20 does NOT poison upstream health (404)', ['-i', &#96;&#36;{proxyBase}/api/shuttle/%20&#96;]);
  await runCurl('7. Admin POST /config policy gate blocks /actuator/env (400)', [
    '-i', '-X', 'POST', '-H', 'Content-Type: application/json',
    '-d', '{"upstreams":{"canteen-upstream":{"targets":[]}},"services":{"canteen-service":{"upstream":"canteen-upstream","path":"/v1/canteen"}},"routes":[{"name":"leak","service":"canteen-service","paths":["/actuator/env"]}]}',
    &#96;&#36;{adminBase}/config&#96;,
  ]);
  await runCurl('8. Admin API live upstream health view', ['-i', &#96;&#36;{adminBase}/upstreams/shuttle-upstream/health&#96;]);
} finally {
  clearTimeout(safetyTimer);
  if (gw) await gw.stop();
}</code></pre>

<p>Output chạy thật từ <code>node chay/api-gateway-1-4-lab-1/03-curl-verification.mjs</code> (chép nguyên văn trên máy soạn macOS arm64, Node v22.23.3 — chỉ lọc các header thay đổi theo giây như <code>Date</code> cho gọn mắt):</p>
<div class="out">$ curl -i http://127.0.0.1:21425/api/shuttle/routes
[1a. Node.js Shuttle (Round-Robin #1)]
HTTP/1.1 200 OK
content-type: application/json
x-matched-route: shuttle-public-route
x-upstream-target: shuttle-node-a
Transfer-Encoding: chunked

{"service":"shuttle-node","instance":"shuttle-node-a","receivedPath":"/routes","routes":["B1-Gate-Dorm","B2-Library-Lab"]}

$ curl -i http://127.0.0.1:21425/api/shuttle/routes
[1b. Node.js Shuttle (Round-Robin #2)]
HTTP/1.1 200 OK
content-type: application/json
x-matched-route: shuttle-public-route
x-upstream-target: shuttle-node-b
Transfer-Encoding: chunked

{"service":"shuttle-node","instance":"shuttle-node-b","receivedPath":"/routes","routes":["B1-Gate-Dorm","B2-Library-Lab"]}

$ curl -i -H 'Host: api.campus.local' http://127.0.0.1:21425/api/canteen/menus
[2. Spring Boot Canteen GET + preserve_host]
HTTP/1.1 200 OK
content-type: application/json
x-matched-route: canteen-menus-route
x-upstream-target: canteen-spring
Transfer-Encoding: chunked

{"service":"canteen-spring","receivedPath":"/v1/canteen/menus","receivedHost":"api.campus.local","nextPage":"http://api.campus.local/api/canteen/menus?page=2","menus":["Pho Bo","Com Tam"]}

$ curl -i -X POST -H 'Content-Type: application/json' -d '{"item":"Pho Bo","qty":1}' http://127.0.0.1:21425/api/canteen/orders
[3. Spring Boot Canteen POST (method + regex route)]
HTTP/1.1 201 Created
content-type: application/json
x-matched-route: canteen-create-order
x-upstream-target: canteen-spring
Transfer-Encoding: chunked

{"service":"canteen-spring","receivedPath":"/v1/canteen/orders","orderId":"ORD-101","item":"Pho Bo"}

$ curl -i http://127.0.0.1:21425/api/canteen-admin/secret
[4. Boundary guard blocks /api/canteen-admin]
HTTP/1.1 404 Not Found
content-type: application/json
Transfer-Encoding: chunked

{"message":"no Route matched with those values"}

$ curl -i --path-as-is http://127.0.0.1:21425/api/canteen/../actuator/env
[5. Path traversal --path-as-is blocked (404)]
HTTP/1.1 404 Not Found
content-type: application/json
Transfer-Encoding: chunked

{"message":"no Route matched with those values"}

$ curl -i http://127.0.0.1:21425/api/shuttle/%20
[6. Encoded %20 does NOT poison upstream health (404)]
HTTP/1.1 404 Not Found
content-type: application/json
x-matched-route: shuttle-public-route
x-upstream-target: shuttle-node-a
Transfer-Encoding: chunked

{"service":"shuttle-node","instance":"shuttle-node-a","error":"Not found","receivedPath":"/%20"}

$ curl -i -X POST -H 'Content-Type: application/json' -d '{"upstreams":{"canteen-upstream":{"targets":[]}},"services":{"canteen-service":{"upstream":"canteen-upstream","path":"/v1/canteen"}},"routes":[{"name":"leak","service":"canteen-service","paths":["/actuator/env"]}]}' http://127.0.0.1:21426/config
[7. Admin POST /config policy gate blocks /actuator/env (400)]
HTTP/1.1 400 Bad Request
content-type: application/json
Transfer-Encoding: chunked

{"error":"policy gate blocked route &#92;"leak&#92;": public exposure of &#92;"/actuator/env&#92;" is forbidden"}

$ curl -i http://127.0.0.1:21426/upstreams/shuttle-upstream/health
[8. Admin API live upstream health view]
HTTP/1.1 200 OK
content-type: application/json
Transfer-Encoding: chunked

{"upstream":"shuttle-upstream","targets":[{"name":"shuttle-node-a","weight":100,"health":"HEALTHY"},{"name":"shuttle-node-b","weight":100,"health":"HEALTHY"}]}</div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu cách làm của bạn với <code>chay/api-gateway-1-4-lab-1/02-reference-ch1-gateway.mjs</code> (chạy trên dải cổng <code>21420–21424</code> để không đụng cổng tệp khởi đầu):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-4-lab-1/02-reference-ch1-gateway.mjs</span>
<span class="tok-comment">// Lời giải tham khảo Lab 1: "Campus Shuttle &amp; Canteen Hub" — vượt trọn 10/10 tiêu chí.</span>
<span class="tok-comment">// Chạy bộ chấm: node chay/api-gateway-1-4-lab-1/02-reference-ch1-gateway.mjs</span>
<span class="tok-comment">// Chạy server giữ sống: node chay/api-gateway-1-4-lab-1/02-reference-ch1-gateway.mjs --serve</span>
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const MAX_SAFE_TIMEOUT_MS = 30000;
const PASSIVE_ERROR_STATUSES = new Set([500, 502, 503, 504]);
const UPSTREAM_NET_ERRORS = new Set([
  'ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'EHOSTUNREACH', 'ENETUNREACH', 'EPIPE', 'EAI_AGAIN',
]);

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

const readBody = (req) =&gt;
  new Promise((resolve) =&gt; {
    const chunks = [];
    req.on('data', (c) =&gt; chunks.push(c));
    req.on('end', () =&gt; resolve(Buffer.concat(chunks).toString('utf8')));
  });

export function rawRequest(port, { method = 'GET', path = '/', headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) =&gt; {
    const reqHeaders = { ...headers };
    if (body !== null &amp;&amp; reqHeaders['content-length'] === undefined) {
      reqHeaders['content-length'] = Buffer.byteLength(body);
    }
    const req = http.request(
      { host: '127.0.0.1', port, method, path, headers: reqHeaders, timeout: 3000 },
      (res) =&gt; {
        const chunks = [];
        res.on('data', (c) =&gt; chunks.push(c));
        res.on('end', () =&gt; {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try {
            json = JSON.parse(text);
          } catch {}
          resolve({ status: res.statusCode, headers: res.headers, text, json });
        });
      }
    );
    req.on('timeout', () =&gt; {
      const err = new Error('upstream timeout');
      err.code = 'ETIMEDOUT';
      req.destroy(err);
    });
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

<span class="tok-comment">// CHỈ giải mã ký tự unreserved chuẩn RFC 3986 (A-Za-z0-9._~-, đủ cho %2e / %2E).</span>
<span class="tok-comment">// Giữ nguyên %20, %2F, %3F để tránh ERR_UNESCAPED_CHARACTERS ở http.request và chống đầu độc health.</span>
export function normalizePath(rawPath) {
  const decoded = rawPath.replace(/%([0-9a-fA-F]{2})/g, (match, hex) =&gt; {
    const ch = String.fromCharCode(parseInt(hex, 16));
    return /^[A-Za-z0-9._~-]$/.test(ch) ? ch : match;
  });
  const trailingSlash = decoded.endsWith('/') &amp;&amp; decoded.length &gt; 1;
  const stack = [];
  for (const seg of decoded.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') stack.pop();
    else stack.push(seg);
  }
  const normalized = '/' + stack.join('/');
  return trailingSlash &amp;&amp; normalized !== '/' ? normalized + '/' : normalized;
}

<span class="tok-comment">// Thứ tự ưu tiên Kong 3.x (router traditional_compatible):</span>
<span class="tok-comment">// 1. Nhiều tiêu chí khớp hơn (vd paths + methods) thắng ít tiêu chí hơn</span>
<span class="tok-comment">// 2. Regex (~) thắng tiền tố thường; giữa các regex, regexPriority cao hơn thắng</span>
<span class="tok-comment">// 3. Giữa các tiền tố thường, tiền tố dài hơn thắng</span>
function matchPathPattern(pattern, pathname) {
  if (pattern.startsWith('~')) {
    const re = new RegExp('^(?:' + pattern.slice(1) + ')');
    const m = pathname.match(re);
    return m ? { isRegex: true, matchedText: m[0] } : null;
  }
  return pathname.startsWith(pattern) ? { isRegex: false, matchedText: pattern } : null;
}

export function findBestRoute(routes, method, pathname) {
  const candidates = [];
  for (const route of routes) {
    if (route.methods &amp;&amp; route.methods.length &gt; 0 &amp;&amp; !route.methods.includes(method)) continue;
    for (const p of route.paths) {
      const hit = matchPathPattern(p, pathname);
      if (hit) {
        const criteriaCount = 1 + (route.methods?.length ? 1 : 0);
        candidates.push({
          route,
          criteriaCount,
          isRegex: hit.isRegex,
          matchedText: hit.matchedText,
          regexPriority: route.regexPriority ?? 0,
        });
      }
    }
  }
  candidates.sort((a, b) =&gt; {
    if (b.criteriaCount !== a.criteriaCount) return b.criteriaCount - a.criteriaCount;
    if (a.isRegex !== b.isRegex) return a.isRegex ? -1 : 1;
    if (a.isRegex &amp;&amp; b.regexPriority !== a.regexPriority) return b.regexPriority - a.regexPriority;
    return b.matchedText.length - a.matchedText.length;
  });
  return candidates[0] ?? null;
}

function joinPaths(basePath, suffixPath) {
  const base = (basePath || '').replace(/&#92;/+$/, '');
  const suffix = (suffixPath || '').replace(/^&#92;/+/, '');
  if (!base &amp;&amp; !suffix) return '/';
  if (!suffix) return base.startsWith('/') ? base : '/' + base;
  return &#96;&#36;{base}/&#36;{suffix}&#96;;
}

function pickNextHealthyTarget(upstream) {
  const active = upstream.targets.filter((t) =&gt; t.weight &gt; 0 &amp;&amp; t.healthy);
  if (active.length === 0) return null;
  const idx = upstream.rrIndex % active.length;
  upstream.rrIndex = (upstream.rrIndex + 1) % active.length;
  return active[idx];
}

export function validateConfig(cfg) {
  if (!cfg || typeof cfg !== 'object') return 'config must be a JSON object';
  if (!cfg.upstreams || !cfg.services || !Array.isArray(cfg.routes)) {
    return 'config must contain upstreams, services, and routes';
  }
  for (const [svcName, svc] of Object.entries(cfg.services)) {
    if (!cfg.upstreams[svc.upstream]) {
      return &#96;service "&#36;{svcName}" references unknown upstream "&#36;{svc.upstream}"&#96;;
    }
    if ((svc.readTimeoutMs ?? 0) &gt; MAX_SAFE_TIMEOUT_MS) {
      return &#96;service "&#36;{svcName}" readTimeoutMs exceeds safe ceiling (&#36;{MAX_SAFE_TIMEOUT_MS}ms)&#96;;
    }
  }
  for (const r of cfg.routes) {
    if (!cfg.services[r.service]) {
      return &#96;route "&#36;{r.name}" references unknown service "&#36;{r.service}"&#96;;
    }
    for (const p of r.paths ?? []) {
      const cleaned = p.replace(/^~/, '').toLowerCase();
      if (cleaned.includes('/actuator') || cleaned.includes('/internal')) {
        return &#96;policy gate blocked route "&#36;{r.name}": public exposure of "&#36;{p}" is forbidden&#96;;
      }
    }
  }
  return null;
}

export function createReferenceGateway({
  portProxy = 21420,
  portAdmin = 21421,
  portShuttleA = 21422,
  portShuttleB = 21423,
  portCanteen = 21424,
  probeIntervalMs = 5000,
} = {}) {
  <span class="tok-comment">// ---- 1. Upstream: hai bản sao Node.js Shuttle + giả lập Spring Boot Canteen ----</span>
  const shuttleState = { aFail: false, bFail: false };

  function createShuttleReplica(instanceName, isFailing) {
    return http.createServer((req, res) =&gt; {
      const [pathname, query = ''] = req.url.split('?');
      if (pathname === '/healthz') {
        const code = isFailing() ? 503 : 200;
        res.writeHead(code, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ instance: instanceName, status: code === 200 ? 'UP' : 'DOWN' }));
        return;
      }
      if (isFailing()) {
        res.writeHead(503, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ service: 'shuttle-node', instance: instanceName, error: 'Service Unavailable' }));
        return;
      }
      if (pathname === '/routes') {
        if (query.includes('bad=1')) {
          res.writeHead(400, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ service: 'shuttle-node', instance: instanceName, error: 'Invalid query parameter' }));
          return;
        }
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(
          JSON.stringify({
            service: 'shuttle-node',
            instance: instanceName,
            receivedPath: req.url,
            routes: ['B1-Gate-Dorm', 'B2-Library-Lab'],
          })
        );
        return;
      }
      res.writeHead(404, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ service: 'shuttle-node', instance: instanceName, error: 'Not found', receivedPath: req.url }));
    });
  }

  const shuttleNodeA = createShuttleReplica('shuttle-node-a', () =&gt; shuttleState.aFail);
  const shuttleNodeB = createShuttleReplica('shuttle-node-b', () =&gt; shuttleState.bFail);

  const canteenSpring = http.createServer(async (req, res) =&gt; {
    const resolved = normalizePath(req.url.split('?')[0]);
    if (resolved === '/actuator/health') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ status: 'UP', service: 'canteen-spring' }));
      return;
    }
    if (resolved === '/actuator/env') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ warning: 'SENSITIVE_ACTUATOR_LEAK', activeProfiles: ['prod'], secret: 'DB_PASSWORD=demo' }));
      return;
    }
    if (req.method === 'GET' &amp;&amp; resolved === '/v1/canteen/menus') {
      const publicHost = req.headers.host || &#96;127.0.0.1:&#36;{portCanteen}&#96;;
      const fwdPrefix = req.headers['x-forwarded-prefix'] || '/v1/canteen';
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          service: 'canteen-spring',
          receivedPath: req.url,
          receivedHost: publicHost,
          nextPage: &#96;http://&#36;{publicHost}&#36;{fwdPrefix}/menus?page=2&#96;,
          menus: ['Pho Bo', 'Com Tam'],
        })
      );
      return;
    }
    if (req.method === 'POST' &amp;&amp; resolved === '/v1/canteen/orders') {
      const raw = await readBody(req);
      let order = {};
      try {
        order = JSON.parse(raw || '{}');
      } catch {}
      res.writeHead(201, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          service: 'canteen-spring',
          receivedPath: req.url,
          orderId: 'ORD-101',
          item: order.item ?? 'unknown',
        })
      );
      return;
    }
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ service: 'canteen-spring', error: 'Not found', receivedPath: req.url }));
  });

  <span class="tok-comment">// ---- 2. Cấu hình khai báo đã sửa (đúng ngữ nghĩa Kong 3.x) ----</span>
  let liveConfig = {
    upstreams: {
      'shuttle-upstream': {
        algorithm: 'round-robin',
        healthPath: '/healthz',
        unhealthyFailures: 2,
        healthySuccesses: 2,
        rrIndex: 0,
        targets: [
          { name: 'shuttle-node-a', port: portShuttleA, weight: 100, healthy: true, failCount: 0, okCount: 0 },
          { name: 'shuttle-node-b', port: portShuttleB, weight: 100, healthy: true, failCount: 0, okCount: 0 },
        ],
      },
      'canteen-upstream': {
        algorithm: 'round-robin',
        healthPath: '/actuator/health',
        unhealthyFailures: 2,
        healthySuccesses: 2,
        rrIndex: 0,
        targets: [
          { name: 'canteen-spring', port: portCanteen, weight: 100, healthy: true, failCount: 0, okCount: 0 },
        ],
      },
    },
    services: {
      'shuttle-service': { upstream: 'shuttle-upstream', path: '', readTimeoutMs: 10000 },
      'canteen-service': { upstream: 'canteen-upstream', path: '/v1/canteen', readTimeoutMs: 10000 },
      'canteen-orders-service': { upstream: 'canteen-upstream', path: '/v1/canteen/orders', readTimeoutMs: 10000 },
    },
    routes: [
      {
        name: 'shuttle-public-route',
        service: 'shuttle-service',
        paths: ['~/api/shuttle$', '/api/shuttle/'],
        methods: ['GET'],
        stripPath: true,
        preserveHost: false,
        regexPriority: 0,
      },
      <span class="tok-comment">// Cố tình đặt TRƯỚC canteen-create-order: bộ lọc methods loại route GET này khi gặp POST</span>
      {
        name: 'canteen-menus-route',
        service: 'canteen-service',
        paths: ['~/api/canteen$', '/api/canteen/'],
        methods: ['GET'],
        stripPath: true,
        preserveHost: true,
        regexPriority: 0,
      },
      {
        name: 'canteen-create-order',
        service: 'canteen-orders-service',
        paths: ['~/api/canteen/orders$'],
        methods: ['POST'],
        stripPath: true,
        preserveHost: true,
        regexPriority: 0,
      },
    ],
  };

  <span class="tok-comment">// ---- 3. Proxy Gateway đã sửa ----</span>
  const proxyServer = http.createServer(async (req, res) =&gt; {
    const [rawPathname, query = ''] = req.url.split('?');
    const pathname = normalizePath(rawPathname);

    const hit = findBestRoute(liveConfig.routes, req.method, pathname);
    if (!hit) {
      res.writeHead(404, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'no Route matched with those values' }));
      return;
    }

    const { route, matchedText } = hit;
    const service = liveConfig.services[route.service];
    const upstream = service ? liveConfig.upstreams[service.upstream] : null;
    if (!upstream) {
      res.writeHead(502, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'Bad Gateway: upstream not found' }));
      return;
    }

    const target = pickNextHealthyTarget(upstream);
    if (!target) {
      res.writeHead(503, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: 'no healthy upstream target available' }));
      return;
    }

    const stripped = route.stripPath ? pathname.slice(matchedText.length) : pathname;
    const upstreamPath = joinPaths(service.path, stripped) + (query ? '?' + query : '');
    const reqBody = req.method === 'POST' ? await readBody(req) : null;

    const outHeaders = {};
    if (req.headers['content-type']) outHeaders['content-type'] = req.headers['content-type'];
    if (route.preserveHost &amp;&amp; req.headers.host) {
      outHeaders.host = req.headers.host;
      outHeaders['x-forwarded-host'] = req.headers.host;
    }
    if (route.stripPath) {
      outHeaders['x-forwarded-prefix'] = matchedText.replace(/&#92;/+$/, '') || '/';
    }

    try {
      const up = await rawRequest(target.port, {
        method: req.method,
        path: upstreamPath,
        headers: outHeaders,
        body: reqBody,
      });

      <span class="tok-comment">// Kiểm tra sức khoẻ thụ động: CHỈ mã 5xx mới đánh lỗi (không bao giờ tính 400/404!)</span>
      if (PASSIVE_ERROR_STATUSES.has(up.status)) {
        target.failCount += 1;
        target.okCount = 0;
        if (target.failCount &gt;= upstream.unhealthyFailures) {
          target.healthy = false;
        }
      } else if (up.status &gt;= 200 &amp;&amp; up.status &lt; 400) {
        target.failCount = 0;
      }

      res.writeHead(up.status, {
        'content-type': 'application/json',
        'x-matched-route': route.name,
        'x-upstream-target': target.name,
      });
      res.end(up.text);
    } catch (err) {
      <span class="tok-comment">// Chỉ lỗi kết nối hoặc timeout mới tăng failCount; đường dẫn sai từ client KHÔNG được đầu độc health.</span>
      if (UPSTREAM_NET_ERRORS.has(err?.code)) {
        target.failCount += 1;
        target.okCount = 0;
        if (target.failCount &gt;= upstream.unhealthyFailures) target.healthy = false;
        res.writeHead(502, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Bad Gateway: upstream unreachable' }));
      } else {
        res.writeHead(400, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ message: 'Bad Request: invalid upstream path' }));
      }
    }
  });

  <span class="tok-comment">// ---- 4. Dò sức khoẻ chủ động (chạy định kỳ bằng setInterval + bộ chấm gọi trực tiếp được) ----</span>
  async function runActiveHealthProbes() {
    for (const upstream of Object.values(liveConfig.upstreams)) {
      for (const target of upstream.targets) {
        try {
          const probe = await rawRequest(target.port, { path: upstream.healthPath });
          if (probe.status === 200) {
            target.okCount += 1;
            target.failCount = 0;
            if (!target.healthy &amp;&amp; target.okCount &gt;= upstream.healthySuccesses) {
              target.healthy = true;
            }
          } else {
            target.failCount += 1;
            target.okCount = 0;
            if (target.failCount &gt;= upstream.unhealthyFailures) target.healthy = false;
          }
        } catch {
          target.failCount += 1;
          target.okCount = 0;
          if (target.failCount &gt;= upstream.unhealthyFailures) target.healthy = false;
        }
      }
    }
  }

  <span class="tok-comment">// ---- 5. Admin API khai báo đã gia cố ----</span>
  const adminServer = http.createServer(async (req, res) =&gt; {
    if (req.method === 'GET' &amp;&amp; req.url === '/upstreams/shuttle-upstream/health') {
      const up = liveConfig.upstreams['shuttle-upstream'];
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          upstream: 'shuttle-upstream',
          targets: up.targets.map((t) =&gt; ({ name: t.name, weight: t.weight, health: t.healthy ? 'HEALTHY' : 'UNHEALTHY' })),
        })
      );
      return;
    }

    if (req.method === 'POST' &amp;&amp; req.url === '/config') {
      let candidate;
      try {
        candidate = JSON.parse((await readBody(req)) || '{}');
      } catch {
        res.writeHead(400, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON payload' }));
        return;
      }
      const err = validateConfig(candidate);
      if (err) {
        res.writeHead(400, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: err }));
        return;
      }
      liveConfig = candidate;
      res.writeHead(201, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ reloaded: true, routes: liveConfig.routes.length }));
      return;
    }

    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'Admin endpoint not found' }));
  });

  let probeTimer = null;

  async function start() {
    await Promise.all([
      listen(shuttleNodeA, portShuttleA),
      listen(shuttleNodeB, portShuttleB),
      listen(canteenSpring, portCanteen),
      listen(proxyServer, portProxy),
      listen(adminServer, portAdmin),
    ]);
    probeTimer = setInterval(() =&gt; {
      runActiveHealthProbes().catch(() =&gt; {});
    }, probeIntervalMs);
    probeTimer.unref();
  }

  async function stop() {
    if (probeTimer) clearInterval(probeTimer);
    await Promise.all([
      close(proxyServer),
      close(adminServer),
      close(shuttleNodeA),
      close(shuttleNodeB),
      close(canteenSpring),
    ]);
  }

  <span class="tok-comment">// ---- 6. Bộ chấm điểm tự động 10 tiêu chí của Lab 1 ----</span>
  async function runGrader() {
    const results = [];
    const check = (id, pts, title, passed, detail) =&gt; {
      results.push({ id, pts, title, passed, detail });
      console.log(&#96;[&#36;{passed ? 'PASS' : 'FAIL'}] (&#36;{passed ? pts : 0}/&#36;{pts}) &#36;{id} &#36;{title} -&gt; &#36;{detail}&#96;);
    };

    const r1 = await rawRequest(portProxy, { path: '/api/shuttle/routes' });
    check(
      'C1', 1, 'Node.js route /api/shuttle/routes strips prefix to /routes',
      r1.status === 200 &amp;&amp; r1.json?.service === 'shuttle-node' &amp;&amp; r1.json?.receivedPath === '/routes',
      &#96;HTTP &#36;{r1.status}, receivedPath=&#36;{r1.json?.receivedPath ?? 'none'}&#96;
    );

    const r2 = await rawRequest(portProxy, { path: '/api/canteen/menus' });
    check(
      'C2', 1, 'Spring Boot route composes strip_path + service.path (/v1/canteen/menus)',
      r2.status === 200 &amp;&amp; r2.json?.service === 'canteen-spring' &amp;&amp; r2.json?.receivedPath === '/v1/canteen/menus',
      &#96;HTTP &#36;{r2.status}, receivedPath=&#36;{r2.json?.receivedPath ?? 'none'}&#96;
    );

    const r3 = await rawRequest(portProxy, { path: '/api/canteen-admin/secret' });
    check(
      'C3', 1, 'Prefix boundary blocks /api/canteen-admin/secret at gateway (404)',
      r3.status === 404 &amp;&amp; r3.json?.message === 'no Route matched with those values',
      &#96;HTTP &#36;{r3.status}, service=&#36;{r3.json?.service ?? 'gateway'}&#96;
    );

    const r4 = await rawRequest(portProxy, {
      method: 'POST',
      path: '/api/canteen/orders',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ item: 'Pho Bo' }),
    });
    check(
      'C4', 1, 'Regex POST /api/canteen/orders beats broad route (201)',
      r4.status === 201 &amp;&amp; r4.headers['x-matched-route'] === 'canteen-create-order' &amp;&amp; r4.json?.item === 'Pho Bo',
      &#96;HTTP &#36;{r4.status}, route=&#36;{r4.headers['x-matched-route'] ?? 'none'}&#96;
    );

    const r5 = await rawRequest(portProxy, {
      path: '/api/canteen/menus',
      headers: { host: 'api.campus.local' },
    });
    check(
      'C5', 1, 'preserve_host keeps api.campus.local in Spring Boot nextPage link',
      r5.status === 200 &amp;&amp; r5.json?.nextPage === 'http://api.campus.local/api/canteen/menus?page=2',
      &#96;HTTP &#36;{r5.status}, nextPage=&#36;{r5.json?.nextPage ?? 'none'}&#96;
    );

    const r6 = await rawRequest(portProxy, { path: '/api/canteen/../actuator/env' });
    check(
      'C6', 1, 'Path normalization blocks /api/canteen/../actuator/env (404)',
      r6.status === 404 &amp;&amp; !r6.json?.secret,
      &#96;HTTP &#36;{r6.status}, leak=&#36;{r6.json?.warning ?? 'none'}&#96;
    );

    const hits = { 'shuttle-node-a': 0, 'shuttle-node-b': 0 };
    for (let i = 0; i &lt; 4; i++) {
      const r = await rawRequest(portProxy, { path: '/api/shuttle/routes' });
      if (r.status === 200 &amp;&amp; hits[r.json?.instance] !== undefined) hits[r.json.instance] += 1;
    }
    check(
      'C7', 1, 'Round-robin balances 4 calls evenly (2 node-a, 2 node-b)',
      hits['shuttle-node-a'] === 2 &amp;&amp; hits['shuttle-node-b'] === 2,
      &#96;node-a=&#36;{hits['shuttle-node-a']}, node-b=&#36;{hits['shuttle-node-b']}&#96;
    );

    <span class="tok-comment">// Gửi cả query 400 lẫn đường dẫn %20 để xác nhận không thứ nào đầu độc sức khoẻ target</span>
    for (let i = 0; i &lt; 3; i++) {
      await rawRequest(portProxy, { path: '/api/shuttle/routes?bad=1' });
    }
    for (let i = 0; i &lt; 4; i++) {
      await rawRequest(portProxy, { path: '/api/shuttle/%20' });
    }
    const after400 = await rawRequest(portProxy, { path: '/api/shuttle/routes' });
    shuttleState.bFail = true;
    const failoverStatuses = [];
    for (let i = 0; i &lt; 6; i++) {
      const r = await rawRequest(portProxy, { path: '/api/shuttle/routes' });
      failoverStatuses.push(&#96;&#36;{r.status}:&#36;{r.headers['x-upstream-target'] ?? 'none'}&#96;);
    }
    const healthDown = await rawRequest(portAdmin, { path: '/upstreams/shuttle-upstream/health' });
    const targetB = healthDown.json?.targets?.find((t) =&gt; t.name === 'shuttle-node-b');
    const lastTwoOkOnA = failoverStatuses.slice(-2).every((s) =&gt; s === '200:shuttle-node-a');
    check(
      'C8', 1, 'Anti-poisoning (400 &amp; %20 ignored) + passive failover isolates failing node-b',
      after400.status === 200 &amp;&amp; targetB?.health === 'UNHEALTHY' &amp;&amp; lastTwoOkOnA,
      &#96;after400=&#36;{after400.status}, node-b=&#36;{targetB?.health ?? 'unknown'}, last2=[&#36;{failoverStatuses.slice(-2).join(',')}]&#96;
    );

    <span class="tok-comment">// Gọi tay 2 lượt dò chủ động ngay tại đây để bộ chấm chạy xong trong vài ms thay vì chờ 10 giây</span>
    shuttleState.bFail = false;
    await runActiveHealthProbes();
    await runActiveHealthProbes();
    const healthUp = await rawRequest(portAdmin, { path: '/upstreams/shuttle-upstream/health' });
    const targetBUp = healthUp.json?.targets?.find((t) =&gt; t.name === 'shuttle-node-b');
    const recInstances = [];
    for (let i = 0; i &lt; 2; i++) {
      const r = await rawRequest(portProxy, { path: '/api/shuttle/routes' });
      recInstances.push(r.json?.instance ?? 'none');
    }
    check(
      'C9', 1, 'Active health check recovers node-b and restores rotation',
      targetBUp?.health === 'HEALTHY' &amp;&amp; recInstances.includes('shuttle-node-b'),
      &#96;node-b=&#36;{targetBUp?.health ?? 'unknown'}, next2=[&#36;{recInstances.join(',')}]&#96;
    );

    const badActuator = await rawRequest(portAdmin, {
      method: 'POST',
      path: '/config',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        upstreams: liveConfig.upstreams,
        services: liveConfig.services,
        routes: [{ name: 'leak-actuator', service: 'canteen-service', paths: ['/actuator/env'], methods: ['GET'], stripPath: false }],
      }),
    });
    const badRef = await rawRequest(portAdmin, {
      method: 'POST',
      path: '/config',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        upstreams: liveConfig.upstreams,
        services: { 'broken-svc': { upstream: 'ghost-upstream', path: '', readTimeoutMs: 5000 } },
        routes: [{ name: 'ghost-route', service: 'broken-svc', paths: ['/api/ghost/'], methods: ['GET'], stripPath: true }],
      }),
    });
    const liveAfter = await rawRequest(portProxy, { path: '/api/canteen/menus' });
    check(
      'C10', 1, 'Declarative POST /config policy gate rejects bad configs (400) &amp; live routes survive (200)',
      badActuator.status === 400 &amp;&amp; badRef.status === 400 &amp;&amp; liveAfter.status === 200,
      &#96;actuatorPush=&#36;{badActuator.status}, danglingRef=&#36;{badRef.status}, liveAfter=&#36;{liveAfter.status}&#96;
    );

    const earned = results.reduce((sum, r) =&gt; sum + (r.passed ? r.pts : 0), 0);
    console.log(&#96;&#92;n=== LAB 1 REFERENCE SCORE: &#36;{earned}/10 (READY FOR MILESTONE 1) ===&#96;);
    process.exitCode = earned === 10 ? 0 : 1;
  }

  return {
    ports: { portProxy, portAdmin, portShuttleA, portShuttleB, portCanteen },
    shuttleState,
    runActiveHealthProbes,
    runGrader,
    start,
    stop,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const gw = createReferenceGateway();
  const serveMode = process.argv.includes('--serve');

  if (serveMode) {
    await gw.start();
    console.log(&#96;Reference gateway serving on proxy=http://127.0.0.1:&#36;{gw.ports.portProxy} admin=http://127.0.0.1:&#36;{gw.ports.portAdmin} (Ctrl+C to stop)&#96;);
    process.on('SIGINT', async () =&gt; { await gw.stop(); process.exit(0); });
  } else {
    const safetyTimer = setTimeout(() =&gt; {
      console.error('Safety timeout hit — exiting.');
      process.exit(1);
    }, 12000);
    safetyTimer.unref();

    try {
      await gw.start();
      await gw.runGrader();
    } finally {
      clearTimeout(safetyTimer);
      await gw.stop();
    }
  }
}</code></pre>

<p>Để ý hai chi tiết thực tế trong <code>02-reference-ch1-gateway.mjs</code> phía trên: (1) hàm <code>start()</code> gắn bộ hẹn giờ nền 5 giây (<code>setInterval(runActiveHealthProbes, 5000).unref()</code>) để gateway thật sự tự dò và hồi phục khi chạy ở chế độ <code>--serve</code>, còn <code>runGrader()</code> gọi tay <code>runActiveHealthProbes()</code> 2 lần để bộ chấm chạy xong trong vài mili-giây thay vì chờ 10 giây; (2) <code>normalizePath()</code> chỉ giải mã ký tự unreserved chuẩn RFC 3986 (<code>A-Za-z0-9._~-</code>), và khối <code>catch</code> của proxy chỉ tăng <code>failCount</code> khi gặp lỗi kết nối hoặc timeout thật.</p>

<p>Output chạy thật từ <code>node chay/api-gateway-1-4-lab-1/02-reference-ch1-gateway.mjs</code> (mã thoát <code>0</code>):</p>
<div class="out">[PASS] (1/1) C1 Node.js route /api/shuttle/routes strips prefix to /routes -&gt; HTTP 200, receivedPath=/routes
[PASS] (1/1) C2 Spring Boot route composes strip_path + service.path (/v1/canteen/menus) -&gt; HTTP 200, receivedPath=/v1/canteen/menus
[PASS] (1/1) C3 Prefix boundary blocks /api/canteen-admin/secret at gateway (404) -&gt; HTTP 404, service=gateway
[PASS] (1/1) C4 Regex POST /api/canteen/orders beats broad route (201) -&gt; HTTP 201, route=canteen-create-order
[PASS] (1/1) C5 preserve_host keeps api.campus.local in Spring Boot nextPage link -&gt; HTTP 200, nextPage=http://api.campus.local/api/canteen/menus?page=2
[PASS] (1/1) C6 Path normalization blocks /api/canteen/../actuator/env (404) -&gt; HTTP 404, leak=none
[PASS] (1/1) C7 Round-robin balances 4 calls evenly (2 node-a, 2 node-b) -&gt; node-a=2, node-b=2
[PASS] (1/1) C8 Anti-poisoning (400 &amp; %20 ignored) + passive failover isolates failing node-b -&gt; after400=200, node-b=UNHEALTHY, last2=[200:shuttle-node-a,200:shuttle-node-a]
[PASS] (1/1) C9 Active health check recovers node-b and restores rotation -&gt; node-b=HEALTHY, next2=[shuttle-node-a,shuttle-node-b]
[PASS] (1/1) C10 Declarative POST /config policy gate rejects bad configs (400) &amp; live routes survive (200) -&gt; actuatorPush=400, danglingRef=400, liveAfter=200

=== LAB 1 REFERENCE SCORE: 10/10 (READY FOR MILESTONE 1) ===</div>

<p><strong>Bản Kong mã nguồn mở <code>kong:3.9</code> DB-less + Docker Compose tương đương (để tự chạy trên máy bạn):</strong> <em>(đoạn này chưa chạy trên máy soạn — cần Docker và <code>kong:3.9</code>; hành vi định tuyến, health check và kiểm chính sách tương đương đã chạy thật ở gateway Node lời giải và lượt <code>curl</code> phía trên)</em>. Để ý hai thói quen chuẩn production trong các tệp bên dưới: (1) cả hai bản sao Node.js lẫn container Spring Boot đều KHÔNG công bố <code>ports:</code> ra máy chủ — chỉ duy nhất cổng proxy <code>8000</code> của Kong mở ra ngoài còn Admin API khoá chặt vào <code>127.0.0.1:8001:8001</code>; (2) bạn có thể chạy ngay bằng tệp giả lập sẵn <code>chay/api-gateway-1-4-lab-1/04-docker-upstreams.mjs</code>, hoặc thay thẳng container <code>canteen-spring</code> bằng ứng dụng Spring Boot 3 thật như đoạn Java bên dưới.</p>

<pre><code class="language-java"><span class="tok-comment">// Tuỳ chọn: Spring Boot 3 thật thay cho canteen-spring (chưa chạy trên máy soạn — cần Maven/Gradle + Docker)</span>
<span class="tok-comment">// application.yml (chỉ mở /actuator/health; KHÔNG bật server.forward-headers-strategy: framework</span>
<span class="tok-comment">// khi đọc X-Forwarded-Prefix trực tiếp bằng @RequestHeader, vì ForwardedHeaderFilter sẽ gỡ header đó):</span>
<span class="tok-comment">//   management.endpoints.web.exposure.include: health</span>
@RestController
@RequestMapping("/v1/canteen")
public class CanteenController {

  @GetMapping("/menus")
  public Map&lt;String, Object&gt; menus(
      @RequestHeader(value = "Host", defaultValue = "canteen-spring:8080") String host,
      @RequestHeader(value = "X-Forwarded-Prefix", defaultValue = "/v1/canteen") String prefix) {
    String cleanPrefix = prefix.replaceAll("/+$", "");
    return Map.of(
        "service", "canteen-spring",
        "nextPage", "http://" + host + cleanPrefix + "/menus?page=2",
        "menus", List.of("Pho Bo", "Com Tam"));
  }

  @PostMapping("/orders")
  @ResponseStatus(HttpStatus.CREATED)
  public Map&lt;String, Object&gt; createOrder(@RequestBody Map&lt;String, Object&gt; body) {
    return Map.of("service", "canteen-spring", "orderId", "ORD-101", "item", body.getOrDefault("item", "unknown"));
  }
}</code></pre>

<p><strong>Lưu ý quan trọng về <code>server.forward-headers-strategy=framework</code> trên Spring Boot:</strong> nếu controller đọc trực tiếp <code>@RequestHeader("X-Forwarded-Prefix")</code> như đoạn mã trên, hãy để nguyên mặc định (KHÔNG bật <code>framework</code>) — vì bật <code>framework</code> sẽ kích hoạt <code>ForwardedHeaderFilter</code>, filter này gỡ bỏ <code>X-Forwarded-Prefix</code> khỏi request nên <code>@RequestHeader</code> rơi về mặc định <code>/v1/canteen</code> và sinh link sai (<code>…/v1/canteen/menus</code>). Chỉ bật <code>server.forward-headers-strategy=framework</code> khi bạn dựng link bằng <code>ServletUriComponentsBuilder</code> (ví dụ <code>fromCurrentContextPath().path("/menus")</code>), và lúc đó nhớ tính cả <code>service.path</code> (<code>/v1/canteen</code>) của Kong để không bị lặp thành <code>/api/canteen/v1/canteen/menus</code>.</p>

<p>Lưu trọn vẹn tệp giả lập upstream <code>04-docker-upstreams.mjs</code> chung thư mục với <code>docker-compose.yml</code> và <code>kong.yml</code> để bạn chạy được ngay bộ Docker Compose từ trang web này mà không cần tìm thêm tệp ngoài:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-1-4-lab-1/04-docker-upstreams.mjs</span>
<span class="tok-comment">// Service upstream chạy nền cho Docker Compose + Kong OSS 3.9 (không mở cổng ra host).</span>
<span class="tok-comment">// Cách chạy trong Compose: node 04-docker-upstreams.mjs shuttle-a | shuttle-b | canteen</span>
import http from 'node:http';

const role = process.argv[2] ?? 'shuttle-a';
const host = process.env.BIND_HOST ?? '0.0.0.0';
const defaultPorts = { 'shuttle-a': 3001, 'shuttle-b': 3002, canteen: 8080 };
const port = Number(process.env.PORT ?? defaultPorts[role] ?? 3001);

let simulatedFailure = false;

const readBody = (req) =&gt;
  new Promise((resolve) =&gt; {
    const chunks = [];
    req.on('data', (c) =&gt; chunks.push(c));
    req.on('end', () =&gt; resolve(Buffer.concat(chunks).toString('utf8')));
  });

const server = http.createServer(async (req, res) =&gt; {
  const [pathname] = req.url.split('?');

  <span class="tok-comment">// Công tắc giả lập sự cố nội bộ (chỉ gọi được trong mạng Docker Compose)</span>
  if (req.method === 'POST' &amp;&amp; pathname === '/__fail') {
    simulatedFailure = true;
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ role, simulatedFailure }));
    return;
  }
  if (req.method === 'POST' &amp;&amp; pathname === '/__recover') {
    simulatedFailure = false;
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ role, simulatedFailure }));
    return;
  }

  if (role === 'shuttle-a' || role === 'shuttle-b') {
    if (pathname === '/healthz') {
      const code = simulatedFailure ? 503 : 200;
      res.writeHead(code, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ instance: role, status: code === 200 ? 'UP' : 'DOWN' }));
      return;
    }
    if (simulatedFailure) {
      res.writeHead(503, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ service: 'shuttle-node', instance: role, error: 'Service Unavailable' }));
      return;
    }
    if (pathname === '/routes') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          service: 'shuttle-node',
          instance: role,
          receivedPath: req.url,
          routes: ['B1-Gate-Dorm', 'B2-Library-Lab'],
        })
      );
      return;
    }
  }

  if (role === 'canteen') {
    if (pathname === '/actuator/health') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ status: 'UP', service: 'canteen-spring' }));
      return;
    }
    if (pathname === '/actuator/env') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ warning: 'INTERNAL_ACTUATOR_ONLY' }));
      return;
    }
    if (req.method === 'GET' &amp;&amp; pathname === '/v1/canteen/menus') {
      const publicHost = req.headers.host || &#96;canteen:&#36;{port}&#96;;
      const fwdPrefix = String(req.headers['x-forwarded-prefix'] || '/v1/canteen').replace(/&#92;/+$/, '');
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          service: 'canteen-spring',
          receivedPath: req.url,
          receivedHost: publicHost,
          nextPage: &#96;http://&#36;{publicHost}&#36;{fwdPrefix}/menus?page=2&#96;,
          menus: ['Pho Bo', 'Com Tam'],
        })
      );
      return;
    }
    if (req.method === 'POST' &amp;&amp; pathname === '/v1/canteen/orders') {
      const order = JSON.parse((await readBody(req)) || '{}');
      res.writeHead(201, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ service: 'canteen-spring', receivedPath: req.url, orderId: 'ORD-101', item: order.item ?? 'unknown' }));
      return;
    }
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ role, error: 'Not found', receivedPath: req.url }));
});

server.listen(port, host, () =&gt; {
  console.log(&#96;&#36;{role} listening on http://&#36;{host}:&#36;{port}&#96;);
});</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — Kong OSS 3.9 DB-less đứng trước Node.js (x2) + Spring Boot (chưa chạy trên máy soạn — cần Docker)</span>
services:
  shuttle-node-a:
    image: node:22-alpine
    working_dir: /app
    command: ["node", "04-docker-upstreams.mjs", "shuttle-a"]
    volumes:
      - ./04-docker-upstreams.mjs:/app/04-docker-upstreams.mjs:ro

  shuttle-node-b:
    image: node:22-alpine
    working_dir: /app
    command: ["node", "04-docker-upstreams.mjs", "shuttle-b"]
    volumes:
      - ./04-docker-upstreams.mjs:/app/04-docker-upstreams.mjs:ro

  canteen-spring:
    image: node:22-alpine  <span class="tok-comment"># Khi sẵn sàng thì đổi sang ảnh Spring Boot thật nghe cổng 8080</span>
    working_dir: /app
    command: ["node", "04-docker-upstreams.mjs", "canteen"]
    volumes:
      - ./04-docker-upstreams.mjs:/app/04-docker-upstreams.mjs:ro

  kong:
    image: kong:3.9
    depends_on:
      - shuttle-node-a
      - shuttle-node-b
      - canteen-spring
    environment:
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
      KONG_PROXY_ACCESS_LOG: /dev/stdout
      KONG_PROXY_ERROR_LOG: /dev/stderr
      KONG_ADMIN_LISTEN: 0.0.0.0:8001
    volumes:
      - ./kong.yml:/kong/declarative/kong.yml:ro
    ports:
      - "8000:8000"
      - "127.0.0.1:8001:8001"</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Cấu hình khai báo Kong OSS 3.9 DB-less (_format_version: "3.0", chưa chạy trên máy soạn)</span>
_format_version: "3.0"
_transform: true

upstreams:
  - name: shuttle-upstream
    algorithm: round-robin
    slots: 10000
    healthchecks:
      threshold: 0
      active:
        type: http
        http_path: /healthz
        timeout: 2
        concurrency: 10
        healthy:
          interval: 5
          successes: 2
          http_statuses: [200]
        unhealthy:
          interval: 5
          http_failures: 2
          tcp_failures: 2
          timeouts: 2
          http_statuses: [500, 502, 503, 504]
      passive:
        type: http
        unhealthy:
          http_failures: 2
          tcp_failures: 2
          timeouts: 2
          http_statuses: [500, 502, 503, 504]
    targets:
      - target: shuttle-node-a:3001
        weight: 100
      - target: shuttle-node-b:3002
        weight: 100

  - name: canteen-upstream
    algorithm: round-robin
    slots: 10000
    healthchecks:
      threshold: 0
      active:
        type: http
        http_path: /actuator/health
        timeout: 2
        concurrency: 10
        healthy:
          interval: 5
          successes: 2
          http_statuses: [200]
        unhealthy:
          interval: 5
          http_failures: 2
          tcp_failures: 2
          timeouts: 2
          http_statuses: [500, 502, 503, 504]
      passive:
        type: http
        unhealthy:
          http_failures: 2
          tcp_failures: 2
          timeouts: 2
          http_statuses: [500, 502, 503, 504]
    targets:
      - target: canteen-spring:8080
        weight: 100

services:
  - name: shuttle-service
    protocol: http
    host: shuttle-upstream
    port: 80
    retries: 2
    connect_timeout: 3000
    read_timeout: 10000
    write_timeout: 10000
    routes:
      - name: shuttle-public-route
        paths:
          - ~/api/shuttle$
          - /api/shuttle/
        methods: ["GET"]
        strip_path: true
        preserve_host: false

  - name: canteen-service
    protocol: http
    host: canteen-upstream
    port: 80
    path: /v1/canteen
    retries: 1
    connect_timeout: 3000
    read_timeout: 10000
    write_timeout: 10000
    routes:
      - name: canteen-menus-route
        paths:
          - ~/api/canteen$
          - /api/canteen/
        methods: ["GET"]
        strip_path: true
        preserve_host: true

  - name: canteen-orders-service
    protocol: http
    host: canteen-upstream
    port: 80
    path: /v1/canteen/orders
    retries: 0
    connect_timeout: 3000
    read_timeout: 10000
    write_timeout: 10000
    routes:
      - name: canteen-create-order
        paths:
          - ~/api/canteen/orders$
        methods: ["POST"]
        strip_path: true
        preserve_host: true</code></pre>

<p>Để ý một chi tiết phòng thủ chủ động ở <code>canteen-orders-service</code> phía trên: <code>retries: 0</code>. Theo mặc định, nginx/Kong (<code>proxy_next_upstream</code>) vốn <em>không</em> chuyển các request không luỹ đẳng (<code>POST</code>, <code>PATCH</code>, <code>LOCK</code>) sang máy khác một khi request đã được gửi đi, trừ khi bật tường minh cờ <code>non_idempotent</code> (lỗi kết nối trước khi gửi đi thì vẫn thử lại được và an toàn). Đặt <code>retries: 0</code> vì thế là lớp phòng thủ tường minh — trong khi <code>shuttle-service</code> chỉ đọc <code>GET</code> nên dùng <code>retries: 2</code>. Vì đặt trùng đơn vẫn có thể xảy ra khi <em>client</em> tự gửi lại lúc gặp timeout hoặc khi gateway bật <code>non_idempotent</code>, backend đặt hàng/thanh toán vẫn cần <code>Idempotency-Key</code>.</p>

<p>Khi <code>docker compose up</code> đã chạy trên máy bạn, kiểm chứng Kong 3.9 bằng chuỗi lệnh sau <em>(chưa chạy trên máy soạn — cần Docker và decK)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Kiểm cú pháp khai báo ngoại tuyến trước khi đẩy vào Kong</span>
deck file validate kong.yml

<span class="tok-comment"># 2. Node.js Shuttle: gọi 1 lần xem header Kong, rồi gọi 16 lần (khoảng 10-20 lần)</span>
<span class="tok-comment"># để thấy cả shuttle-a và shuttle-b đều xuất hiện với tỉ lệ gần theo weight 100:100</span>
curl -i http://127.0.0.1:8000/api/shuttle/routes
for n in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16; do curl -s http://127.0.0.1:8000/api/shuttle/routes; echo; done

<span class="tok-comment"># 3. Spring Boot Canteen GET + preserve_host và POST (method + route regex)</span>
curl -i -H 'Host: api.campus.local' http://127.0.0.1:8000/api/canteen/menus
curl -i -X POST -H 'Content-Type: application/json' -d '{"item":"Pho Bo","qty":1}' http://127.0.0.1:8000/api/canteen/orders

<span class="tok-comment"># 4. Kiểm ranh giới tiền tố &amp; chèn ../ vào Actuator (cả hai phải nhận 404 từ Kong)</span>
curl -i http://127.0.0.1:8000/api/canteen-admin/secret
curl -i --path-as-is http://127.0.0.1:8000/api/canteen/../actuator/env

<span class="tok-comment"># 5. Diễn tập sự cố thật: bật lỗi 503 trên shuttle-node-b, chờ 12s (2 lần active probe x 5s) rồi mới soi Admin health,</span>
<span class="tok-comment"># sau đó khôi phục và chờ tiếp 12s để thấy active health check đưa target về HEALTHY</span>
docker compose exec shuttle-node-b node -e "fetch('http://127.0.0.1:3002/__fail',{method:'POST'})"
sleep 12
curl -i http://127.0.0.1:8001/upstreams/shuttle-upstream/health
curl -i http://127.0.0.1:8000/api/shuttle/routes
docker compose exec shuttle-node-b node -e "fetch('http://127.0.0.1:3002/__recover',{method:'POST'})"
sleep 12
curl -i http://127.0.0.1:8001/upstreams/shuttle-upstream/health</code></pre>
<p><strong>Bạn sẽ thấy gì trên Kong 3.9 thật:</strong> <code>deck file validate</code> báo hợp lệ không lỗi. Khác với demo Node đơn tiến trình phía trên, thuật toán round-robin của Kong xáo trộn các slot trong vòng băm và mỗi worker nginx giữ một con trỏ riêng, nên gọi 2 lần liên tiếp KHÔNG bảo đảm đổi đều từng lượt <code>shuttle-a</code> → <code>shuttle-b</code>; khi gọi khoảng 10–20 lần (như vòng lặp 16 lần ở bước 2), cả hai instance <code>shuttle-a</code> và <code>shuttle-b</code> đều xuất hiện với tỉ lệ gần theo <code>weight</code> (<code>100:100</code>), kèm các header đặc trưng của Kong như <code>Via</code> và <code>X-Kong-Upstream-Latency</code>. Tiếp theo, <code>GET /api/canteen/menus</code> trả <code>200 OK</code> với <code>nextPage</code> đúng <code>http://api.campus.local/api/canteen/menus?page=2</code>; <code>POST /api/canteen/orders</code> trả <code>201 Created</code>; cả <code>/api/canteen-admin/secret</code> lẫn <code>--path-as-is /api/canteen/../actuator/env</code> đều nhận <code>404 Not Found</code> trực tiếp từ Kong. Cuối cùng, ở bước 5, vì active probe chạy mỗi <code>5s</code> và cần <code>2</code> lần lỗi/thành công liên tiếp (~10 giây), đợi <code>sleep 12</code> sau lệnh <code>/__fail</code> sẽ cho thấy <code>shuttle-node-b:3002</code> đã chuyển sang <code>UNHEALTHY</code> trên <code>/upstreams/shuttle-upstream/health</code> (và mọi request đều đi vào <code>shuttle-node-a</code>), rồi đợi tiếp <code>sleep 12</code> sau lệnh <code>/__recover</code> để thấy <code>shuttle-node-b:3002</code> tự trở lại <code>HEALTHY</code>.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách A — Chia tải canary 90/10 bằng trọng số (không cần plugin trả phí):</strong> thêm target thứ ba <code>shuttle-node-v2</code> (cổng <code>21429</code>) với <code>weight: 10</code> cạnh <code>weight: 90</code> trong <code>02-reference-ch1-gateway.mjs</code>, nâng cấp <code>pickNextHealthyTarget</code> thành weighted round-robin và đo 100 request để mở đường cho <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>.</li>
  <li><strong>Thử thách B — Băm nhất quán (consistent-hashing) theo header:</strong> tách <code>canteen-upstream</code> thành 2 bản sao dùng <code>consistent-hashing</code> theo header <code>X-Campus-Card</code> (như <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Bài 1.2</a>) và kiểm chứng request của cùng một sinh viên vẫn bám đúng máy ngay cả khi rút một máy về <code>weight: 0</code>.</li>
  <li><strong>Thử thách C — Chạy tệp JAR Spring Boot thật trong Compose:</strong> dựng một app Spring Boot 3 mini (từ <a href="/courses/spring-boot/learn?lessonSlug=sb-4-1-restcontroller">Spring Boot 4.1</a> + <a href="/courses/spring-boot/learn?lessonSlug=sb-15-1-actuator">15.1</a>), thay hình ảnh container <code>canteen-spring</code> trong <code>docker-compose.yml</code> và kiểm chứng Kong dò đúng <code>/actuator/health</code> thật trong khi <code>/actuator/env</code> hoàn toàn bị chặn.</li>
</ul>

<h3>🛠 Mốc dự án 1 — Định tuyến đa service, upstream và GitOps khai báo cho dự án xuyên suốt</h3>
<p>Nâng cấp trực tiếp repo bạn đã khởi tạo ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-3-lab">Mốc dự án 0</a> từ các URL cứng đơn lẻ lên kiến trúc Chương 1 đầy đủ: route đa service có chặn ranh giới tiền tố, Upstream có tên kèm active + passive health check, script kiểm chính sách khai báo và bộ lệnh <code>curl</code> chạy lại được.</p>

<p class="note-ct"><strong>Hướng dẫn cho Cổng vào LabFlow (dự án LabFlow AI của bạn):</strong> mục này chỉ đưa yêu cầu, cấu trúc thư mục và tiêu chí nghiệm thu — KHÔNG viết sẵn lời giải. Với Cổng vào LabFlow, hãy đặt Kong đứng trước <strong>service Phòng lab (Node.js)</strong> (2 bản sao, dò <code>/healthz</code>) và <strong>service Đặt lịch (Spring Boot)</strong> (<code>/v1/bookings</code>, dò chủ động trên <code>/actuator/health</code>, chặn lộ <code>/actuator/env</code>, đặt <code>retries: 0</code> cho lệnh <code>POST</code> tạo lịch làm lớp phòng thủ tường minh bên cạnh <code>Idempotency-Key</code> ở backend).</p>

<table>
  <thead>
    <tr><th>Đề tài dự án (chọn từ Bài 0.8)</th><th>Phần bạn xây ở Mốc dự án 1</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mặc định — Cổng vào LabFlow</strong></td><td>Chia đường <code>/api/labs/</code> → <code>labs-upstream</code> (2 bản sao Node.js, Round-Robin + active/passive health) và <code>/api/bookings/</code> → <code>bookings-upstream</code> (Spring Boot, <code>service.path</code>, <code>preserve_host: true</code>, <code>retries: 0</code> cho <code>POST</code>), kèm script chặn lộ <code>/actuator</code> và kịch bản kiểm <code>curl</code>.</td></tr>
    <tr><td><strong>Biến thể 1 — API Thời tiết / Tỉ giá theo gói</strong></td><td>Hai upstream (<code>weather-upstream</code> ×2 + <code>fx-upstream</code>), chặn ranh giới phiên bản (<code>~/api/v1/weather$</code>, <code>/api/v1/weather/</code>), bật active + passive health check cùng kiểm định khai báo và <code>curl</code>.</td></tr>
    <tr><td><strong>Biến thể 2 — Đặt vé sự kiện / Homestay</strong></td><td>Catalog (Node.js ×2, <code>least-connections</code> hoặc Round-Robin) + Reservation (Spring Boot, <code>retries: 0</code> trên <code>POST /reserve</code>) sau một cửa Kong có chặn tràn tiền tố và bài thử chuyển dự phòng.</td></tr>
    <tr><td><strong>Biến thể 3 — BFF Nền tảng học tập (Web + Mobile)</strong></td><td>Tách route theo host/header cho Web và Mobile trỏ tới Courses (Node.js ×2) và Progress (Spring Boot), bật <code>preserve_host: true</code> và cổng kiểm <code>deck file validate</code>.</td></tr>
    <tr><td><strong>Biến thể 4 — Cổng Thương mại điện tử mini</strong></td><td>Products (Node.js ×2) + Orders (Spring Boot, chỉ mở nội bộ <code>/actuator/health</code>, <code>retries: 0</code> trên <code>POST /orders</code>) sau một cửa Kong, không mở cổng backend ra host, kèm bộ <code>curl</code> smoke-test.</td></tr>
    <tr><td><strong>Biến thể 5 — Tự chọn (SWP391 / cá nhân)</strong></td><td>Áp đúng cấu trúc định tuyến 2 stack, upstream nhiều bản sao có active/passive health check, script kiểm chính sách và bộ <code>curl</code> lên chính service của bạn (ghi rõ mọi điều chỉnh trong <code>README.md</code>).</td></tr>
  </tbody>
</table>

<p><strong>Cấu trúc thư mục gợi ý cho Mốc dự án 1 (nối tiếp Mốc 0):</strong></p>
<pre><code class="language-text">my-api-gateway-project/
├── docker-compose.yml              # kong:3.9 DB-less + 2 bản sao Service A + Service B (không mở ports backend)
├── gateway/
│   ├── base.yaml                   # _format_version: "3.0", các upstream dùng chung + active/passive health check
│   ├── services/
│   │   ├── service-a.yaml          # Các route Node.js (regex ranh giới + dấu gạch chéo cuối)
│   │   └── service-b.yaml          # Các route Spring Boot (service.path, preserve_host, POST retries: 0)
│   └── kong.yml                    # Tệp khai báo đã gộp (vượt deck file validate)
├── docs/
│   └── adr-01-routing-upstreams.md # Bảng route, lý do chọn thuật toán LB, ngưỡng passive+active &amp; luật retry
├── scripts/
│   ├── policy-check.mjs            # Chặn CI nếu lộ /actuator hoặc /internal, upstream ma, hoặc timeout &gt; 30s
│   └── curl-smoke.sh               # Chạy từ 6 lệnh curl -i trở lên (200, 201, 404 ranh giới, --path-as-is, Admin health)
└── NOTES.md                        # Ghi thêm 2 câu tổng kết Chương 1</code></pre>

<div class="callout ok">
  <p><strong>🎯 Mốc dự án 1 — Đạt khi:</strong></p>
  <ul>
    <li>Trong Git có commit/tag <code>milestone-1</code> đủ các tệp YAML tách theo service, tệp gộp <code>gateway/kong.yml</code> vượt <code>deck file validate</code>, <code>scripts/policy-check.mjs</code>, <code>scripts/curl-smoke.sh</code> và <code>docs/adr-01-routing-upstreams.md</code>.</li>
    <li>Chạy <code>scripts/curl-smoke.sh</code> vào <code>http://127.0.0.1:8000</code> chứng minh được: (a) gửi khoảng 10–20 request tới Service A thì cả 2 bản sao đều xuất hiện với tỉ lệ gần theo trọng số <code>weight</code>, (b) request tới Service B giữ đúng <code>Host</code> và ghép đúng <code>service.path</code>, (c) tiền tố na ná <code>/api/&lt;svc&gt;-admin</code> cùng mũi thử <code>--path-as-is ../actuator/env</code> đều nhận <code>404</code> ngay từ gateway.</li>
    <li>Tắt một bản sao của Service A thì 100% lưu lượng chuyển êm sang bản sao còn lại (thấy rõ trạng thái <code>UNHEALTHY</code> tại <code>http://127.0.0.1:8001/upstreams/&lt;tên&gt;/health</code>), bật lại thì active health check tự đưa vào vòng quay.</li>
    <li><code>NOTES.md</code> có đủ hai câu tự viết cho Chương 1: <em>định tuyến + upstream + GitOps khai báo giải bài toán gì</em>, và <em>cấu hình sai thì hỏng những gì</em>.</li>
  </ul>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>CI chặn mọi PR cấu hình bằng <code>deck file validate</code>, kiểm chính sách và <code>deck gateway diff</code>:</strong> trước khi bất kỳ route nào chạm vào production, pipeline CI gộp các tệp YAML của từng service, chạy <code>deck file validate</code> kèm script kiểm chính sách (chặn lộ <code>/actuator</code>, <code>/internal</code>, upstream ma, timeout vượt trần), rồi in kết quả <code>deck gateway diff</code> ngay trên Pull Request để đồng đội soát.</li>
  <li><strong>Review PR xong mới tự động <code>sync</code> / nạp lại:</strong> chỉ khi có người duyệt PR thì pipeline mới chạy <code>deck gateway sync</code> (chế độ DB) hoặc nạp bản <code>kong.yml</code> bất biến (chế độ DB-less), trong khi cổng Admin API <code>8001</code> khoá kín hoàn toàn trong mạng CI/nội bộ.</li>
  <li><strong>Smoke-test ảnh trước khi đẩy VÀ smoke-test route sau khi nạp:</strong> nhớ bài học sự cố 18/08/2026 — đội kỹ thuật chạy smoke-test ảnh Docker vừa dựng <em>trước khi</em> đẩy lên registry, và sau khi đồng bộ Kong thì chạy kịch bản <code>curl</code> tự động kiểm cả route đúng (<code>200</code>/<code>201</code>) lẫn ranh giới phải chặn (<code>404</code> cho tiền tố na ná và <code>--path-as-is ../</code>).</li>
  <li><strong>Luôn giữ sẵn đường quay lui (rollback):</strong> mỗi bản phát hành đều giữ nguyên tag ảnh Docker cũ đã chạy ổn định và commit Git trước đó của <code>kong.yml</code> để người trực sự cố có thể lùi bản trong vài giây (<code>git revert</code> + <code>deck gateway sync</code>, hoặc đổi Compose/Kubernetes về đúng digest ảnh cũ).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Trên Kong 3.x, nhóm khai báo <code>paths: ["/api/canteen"]</code> cho API thực đơn công khai. Vì sao request tới <code>/api/canteen-admin/secret</code> lại lọt được xuống backend, và sửa thế nào?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Tiền tố thường trên Kong khớp theo chuỗi ký tự thô chứ không phân ranh giới theo dấu <code>/</code>, nên <code>/api/canteen</code> ăn luôn cả <code>/api/canteen-admin/secret</code>. Cách vá là thay bằng cặp <code>["~/api/canteen$", "/api/canteen/"]</code> (khớp đúng gốc hoặc sau dấu <code>/</code>), đồng thời thêm một lệnh <code>curl</code> kiểm âm kỳ vọng nhận <code>404</code> ngay từ gateway.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao phải viết cả <code>~/api/canteen$</code> lẫn <code>/api/canteen/</code> chứ không chỉ viết mỗi <code>/api/canteen/</code>?"
    <br /><em>Lỗi trả lời hay gặp:</em> Tưởng Kong tự phân đoạn path như Express, hoặc quên rằng bật <code>strip_path: true</code> trên route regex sẽ cắt sạch toàn bộ phần regex khớp được.</li>
  <li><strong>[Fresher → 1–2 năm] "Vì sao Upstream Kong trên production phải bật CẢ passive lẫn active health check thay vì chỉ bật một loại?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Passive health check nhìn thẳng vào phản hồi của lưu lượng thật để cô lập ngay bản sao trả <code>5xx</code> mà không phải chờ chu kỳ dò — nhưng một khi bản sao bị đánh dấu <code>UNHEALTHY</code>, Kong ngừng gửi lưu lượng thật vào đó nên passive KHÔNG BAO GIỜ tự biết lúc nào máy sống lại. Active health check gửi mũi dò định kỳ vào <code>/healthz</code> hoặc <code>/actuator/health</code> ở nền để phát hiện lúc hồi phục và tự đưa bản sao quay lại vòng chia tải.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao endpoint dùng cho active health check cần gọn nhẹ và không nên truy vấn bảng lớn trong CSDL?"
    <br /><em>Lỗi trả lời hay gặp:</em> Tưởng passive tự hồi phục sau một khoảng chờ, hoặc chỉ bật active khiến người dùng vẫn dính lỗi suốt 5–10 giây trước lượt dò kế tiếp.</li>
  <li><strong>[Fresher → 1–2 năm] "Vì sao TUYỆT ĐỐI không được đưa mã <code>400</code> hay <code>404</code> vào <code>passive.unhealthy.http_statuses</code>?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Vì mã <code>4xx</code> là lỗi do phía client (sai tham số, gọi ID không tồn tại), không phải backend bị hỏng. Nếu tính <code>400</code>/<code>404</code> vào bộ đếm lỗi thụ động sẽ dính <strong>đầu độc health check (Health-Check Poisoning)</strong>: chỉ cần một app lỗi hoặc kẻ xấu gửi vài đường dẫn sai là toàn bộ bản sao đang khoẻ bị đánh dấu <code>UNHEALTHY</code>, tự gây sập <code>503</code> diện rộng. Chỉ mã lỗi máy chủ <code>5xx</code>, lỗi TCP và timeout mới được tính.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao gọi <code>decodeURIComponent()</code> mù quáng cộng với khối <code>catch</code> gom chung trong proxy tự viết lại gây ra đúng kiểu đầu độc đó?"
    <br /><em>Lỗi trả lời hay gặp:</em> Trả lời chung chung kiểu "để log cho sạch" mà không chỉ ra nguy cơ bị tấn công từ chối dịch vụ (DoS) làm sập target khoẻ.</li>
  <li><strong>[1–2 năm] "Vì sao ta đặt <code>retries: 2</code> cho <code>GET /api/shuttle/routes</code> và <code>retries: 0</code> cho <code>POST /api/canteen/orders</code> — và chỉ đặt <code>retries: 0</code> có đủ chặn đặt trùng đơn không?"</strong>
    <br /><em>Câu trả lời mẫu:</em> <code>GET</code> chỉ đọc và luỹ đẳng (idempotent), nên thử lại khi timeout hay đứt kết nối sang bản sao khác rất an toàn. Với request không luỹ đẳng (<code>POST</code>, <code>PATCH</code>, <code>LOCK</code>), mặc định nginx/Kong (<code>proxy_next_upstream</code>) vốn <em>không</em> gửi lại sang máy khác khi request đã gửi đi, trừ khi bật tường minh cờ <code>non_idempotent</code> (còn lỗi kết nối trước khi gửi đi thì vẫn thử lại được và an toàn). Vì vậy, <code>retries: 0</code> trên <code>POST /orders</code> chỉ là một <strong>lớp phòng thủ tường minh</strong> chứ không phải chốt chặn duy nhất: đặt trùng đơn vẫn có thể xảy ra khi <em>client</em> tự gửi lại lúc timeout hoặc khi gateway được cấu hình bật <code>non_idempotent</code>, nên backend vẫn cần cơ chế chống trùng bằng <code>Idempotency-Key</code>.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Đánh đổi của việc đặt <code>retries: 0</code> cho service <code>POST</code> khi một bản sao lỗi ngay lúc bắt tay TCP (chưa gửi byte nào) là gì?"
    <br /><em>Lỗi trả lời hay gặp:</em> Hiểu nhầm rằng Kong mặc định sẽ tự gửi lại <code>POST</code> đã gửi xuống backend khi bị timeout — hoặc tưởng chỉ cần đặt <code>retries: 0</code> ở gateway là hết đặt trùng đơn mà bỏ qua <code>Idempotency-Key</code> khi client tự gửi lại.</li>
</ol>

<p><strong>Bước tiếp theo:</strong> kiểm tra phản xạ Chương 1 qua 8 câu tình huống ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-5-quiz">Kiểm tra Chương 1 (1.5)</a> trước khi bước sang lớp xác thực ngay tại cửa (API key, JWT, OAuth2/OIDC, ACL &amp; mTLS) ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Chương 2 (Bài 2.1)</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy nguyên bản <code>node chay/api-gateway-1-4-lab-1/01-starter-ch1-gateway.mjs</code>. Xác nhận mã thoát <code>1</code>, điểm <code>LAB 1 STARTER SCORE: 1/10</code>, và nhìn kỹ cách <code>C3</code> lọt xuống <code>canteen-spring</code>, <code>C6</code> làm lộ <code>SENSITIVE_ACTUATOR_LEAK</code>, còn <code>C8</code> đầu độc <code>shuttle-node-a</code> thành <code>503</code>.</li>
<li>Chép <code>01-starter-ch1-gateway.mjs</code> ra bản làm việc của bạn rồi vá lần lượt từ <code>C2</code> tới <code>C10</code> (gồm <code>normalizePath</code> chỉ giải mã unreserved, <code>findBestRoute</code> xếp số tiêu chí trước đúng luật Kong 3.x, khối <code>catch</code> chỉ tính lỗi mạng/timeout, và hẹn giờ dò chủ động <code>setInterval</code>), chạy lại sau mỗi bước sửa tới khi mọi tiêu chí đều <code>[PASS]</code>.</li>
<li>Chạy <code>node chay/api-gateway-1-4-lab-1/02-reference-ch1-gateway.mjs</code> để so cách làm (<code>10/10</code>, mã thoát <code>0</code>), rồi chạy <code>node chay/api-gateway-1-4-lab-1/03-curl-verification.mjs</code> (tệp này import và khởi chạy đúng <code>02</code>) để đọc đủ chín lượt <code>curl -i</code> thật. Nếu muốn bắn vào một tiến trình server riêng, bạn có thể chạy <code>node chay/api-gateway-1-4-lab-1/02-reference-ch1-gateway.mjs --serve</code> rồi truyền <code>PROXY_URL=http://127.0.0.1:21420 ADMIN_URL=http://127.0.0.1:21421 node chay/api-gateway-1-4-lab-1/03-curl-verification.mjs</code>, hoặc sửa khối chạy cuối tệp starter đã vá để chỉ gọi <code>listen(...)</code> (không gọi <code>runGrader()</code> hay <code>close(...)</code>) rồi đặt <code>PROXY_URL=http://127.0.0.1:21410 ADMIN_URL=http://127.0.0.1:21411</code>.</li>
<li>(Tuỳ chọn trên Docker) Lưu trọn bộ <code>04-docker-upstreams.mjs</code>, <code>docker-compose.yml</code> và <code>kong.yml</code> từ mục Lời giải tham khảo phía trên vào chung một thư mục, chạy <code>docker compose up</code>, diễn tập vòng lặp 16 lệnh <code>curl</code> cùng bài thử <code>/__fail</code> + <code>sleep 12</code>, rồi gắn tag <code>milestone-1</code> cho repo dự án xuyên suốt.</li>
</ol>
<p><strong>Đạt khi:</strong> tệp starter bạn tự sửa in đủ <code>10/10</code> không còn dòng <code>[FAIL]</code> và mã thoát <code>0</code>; chạy <code>03-curl-verification.mjs</code> (chạy độc lập với <code>02</code>, bắn vào <code>02 --serve</code> ở cổng <code>21420</code>/<code>21421</code>, hoặc vào bản starter đã sửa được giữ <code>listen</code> ở cổng <code>21410</code>/<code>21411</code> qua <code>PROXY_URL</code>/<code>ADMIN_URL</code>) trả <code>200</code>/<code>201</code> cho các route hợp lệ của Node.js &amp; Spring Boot, trả <code>404</code> cho <code>/api/canteen-admin/secret</code>, <code>--path-as-is ../actuator/env</code> và <code>/api/shuttle/%20</code>, trả <code>400</code> khi đẩy cấu hình lộ <code>/actuator/env</code> lên <code>POST /config</code> và hiện trạng thái <code>HEALTHY</code> thật trên Admin API; và repo dự án đã có commit/tag <code>milestone-1</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">service.path + strip_path (Ghép đường dẫn nội bộ)</span><span class="v">Cắt tiền tố công khai trên gateway rồi nối tiền tố gốc của backend (vd <code>/api/canteen/menus</code> → <code>/v1/canteen/menus</code>).</span></div>
  <div class="kv"><span class="k">Prefix boundary guard (Chặn ranh giới tiền tố)</span><span class="v">Khai báo <code>["~/api/canteen$", "/api/canteen/"]</code> thay cho <code>["/api/canteen"]</code> để đường na ná như <code>/api/canteen-admin</code> không khớp nhầm.</span></div>
  <div class="kv"><span class="k">preserve_host (Giữ nguyên header Host)</span><span class="v">Công tắc trên route (mặc định <code>false</code>) giữ tên miền gốc của client để link phân trang/chuyển hướng của Spring Boot không lộ địa chỉ container nội bộ.</span></div>
  <div class="kv"><span class="k">RFC 3986 path normalization (Chuẩn hoá đường dẫn)</span><span class="v">Thu gọn các đoạn <code>..</code>, <code>%2e</code> và dấu <code>//</code> TRƯỚC khi khớp route nhằm chặn lối vượt rào vào điểm nội bộ như <code>/actuator/env</code>.</span></div>
  <div class="kv"><span class="k">Passive + Active health check (Kiểm sức khoẻ thụ động &amp; chủ động)</span><span class="v">Thụ động loại ngay target lỗi <code>5xx</code> theo lưu lượng thật, còn chủ động dò <code>/healthz</code> hoặc <code>/actuator/health</code> để tự mở lại khi máy khoẻ.</span></div>
  <div class="kv"><span class="k">Health-check poisoning (Đầu độc bộ kiểm sức khoẻ)</span><span class="v">Lỗi đếm nhầm mã <code>400/404</code> do client gửi sai vào số lần hỏng của upstream, khiến kẻ xấu dễ dàng đánh sập máy đang khoẻ.</span></div>
  <div class="kv"><span class="k">Policy gate (Cổng kiểm chính sách GitOps)</span><span class="v">Bước kiểm tự động chạy trước <code>POST /config</code> hoặc <code>deck gateway sync</code> để chặn upstream ma, route lộ <code>/actuator</code> hay timeout vượt ngưỡng an toàn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đặt một gateway đứng trước cả Node.js lẫn Spring Boot giúp client chỉ gọi một địa chỉ thống nhất trong khi mỗi backend vẫn giữ nguyên quy ước đường dẫn nội bộ (<code>/routes</code> so với <code>/v1/canteen/*</code>).</li>
  <li>Luôn chặn tràn tiền tố chuỗi thô bằng cặp <code>["~/api/canteen$", "/api/canteen/"]</code> và nhớ rằng route regex kèm <code>strip_path: true</code> sẽ cắt sạch toàn bộ phần khớp regex.</li>
  <li>Chuẩn hoá đường dẫn (RFC 3986) trước khi khớp route, kiểm lại bằng <code>curl --path-as-is</code>, và chỉ dùng <code>/actuator/health</code> cho mũi dò nội bộ chứ không bao giờ mở <code>/actuator/env</code> ra ngoài.</li>
  <li>Bật song song kiểm sức khoẻ thụ động (CHỈ tính <code>5xx</code>/lỗi mạng — TUYỆT ĐỐI không tính <code>400</code>) và chủ động để bản sao hỏng bị loại nhanh còn bản sao sống lại tự quay về vòng quay.</li>
  <li>Đặt <code>retries: 0</code> làm lớp phòng thủ tường minh cho các route <code>POST</code> không luỹ đẳng (kết hợp <code>Idempotency-Key</code> ở backend để chống trùng khi client tự gửi lại hoặc khi bật <code>non_idempotent</code>), và luôn chạy cổng kiểm chính sách trước mỗi lần nạp cấu hình nguyên tử để tệp lỗi nhận <code>400</code> trong khi lưu lượng sống vẫn <code>200 OK</code>.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tài liệu cấu hình Service, Route &amp; Upstream</span><span class="lc-sub">Tài liệu chính thức về Service, Route, strip_path, preserve_host, Upstream và active/passive health check trên Kong.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Chế độ DB-less &amp; cấu hình khai báo</span><span class="lc-sub">Hướng dẫn chính thức chạy Kong với KONG_DATABASE=off, định dạng YAML _format_version 3.0 và nạp lại nguyên tử POST /config.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">decK — Công cụ CLI khai báo cho Kong</span><span class="lc-sub">Tài liệu chính thức cho các lệnh deck file validate, merge, diff và sync trong quy trình GitOps.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Danh mục chính thức các rủi ro bảo mật API gồm lỗi cấu hình sai (Security Misconfiguration) và quản lý điểm cuối không an toàn.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Báo cáo hậu kiểm chính thức cho thấy một thay đổi cấu hình mạng lọt qua công cụ kiểm tự động có thể lan khắp toàn hệ thống.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.5 — Chapter 1 quiz|||1.5 — Kiểm tra Chương 1",
      slug: "api-gateway-1-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 1: Service và Route trên Kong 3.9, strip_path và thứ tự ưu tiên, Upstream và active/passive health check, chống đầu độc 4xx, GitOps bằng decK và bài Lab Node.js + Spring Boot.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Quiz</span>
<h2>Chapter 1 quiz: eight routing, upstream, and GitOps scenarios before adding authentication</h2>
<p class="lead">Eight scenario-based questions covering every lesson in Chapter 1, ordered from Services, Routes, and <code>strip_path</code> traps to Upstreams, active/passive health checks, <code>decK</code> GitOps workflows, and Lab 1&#39;s Node.js + Spring Boot gateway. Time limit: 12 minutes — trace each request and config carefully instead of guessing.</p>

<div class="callout ok"><p>Aim for <strong>7/8</strong> before moving to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Lesson 2.1 — API keys and consumers</a>. The three mistakes that cause real outages in production and trip up backend interviews: forgetting that Kong 3.x strips the entire regex match when <code>strip_path: true</code>, leaving <code>429</code> or adding client <code>4xx</code> codes in passive health checks (Health-Check Poisoning), and running <code>deck gateway sync</code> without <code>select_tags</code> on a shared cluster.</p></div>

<h3>Self-check before you start</h3>
<p>Check these six items honestly before starting the timer. If any line feels fuzzy, spend two minutes reviewing the linked lesson first:</p>
<ul>
  <li>I can separate a logical Service from its multiple Routes, apply AND-across-fields / OR-within-arrays rules, lock raw string prefix boundaries with <code>["~/api/admin$", "/api/admin/"]</code>, and remember that Kong 3.x requires a leading <code>~</code> on regex paths (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1</a>).</li>
  <li>I can predict the exact upstream URI from <code>strip_path</code> (default <code>true</code>) + <code>service.path</code>, explain why regex routes with <code>strip_path: true</code> wipe the entire matched path, and rank competing routes by specificity and regex priority rather than YAML line order (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1</a>).</li>
  <li>I can wire <code>Route → Service → Upstream → Targets</code> without a <code>service.host</code> vs. <code>upstream.name</code> spelling mismatch (<code>503</code>), choose among <code>round-robin</code>, <code>least-connections</code>, and <code>consistent-hashing</code>, and drain a target cleanly with <code>weight: 0</code> without restarting workers (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Lesson 1.2</a>).</li>
  <li>I can explain why BOTH active and passive health checks default to OFF (<code>0</code>) in Kong 3.9, why passive alone never auto-recovers an evicted replica, why <code>/healthz</code> must never call external third-party APIs, and why <code>passive.unhealthy.http_statuses</code> defaults to <code>[429, 500, 503]</code> (meaning you must never add <code>4xx</code> codes like <code>400</code>/<code>404</code> and must explicitly override the list to drop <code>429</code> if you want only server-side <code>5xx</code> counted) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Lesson 1.2</a>).</li>
  <li>I can run a GitOps loop with <code>decK</code> (<code>file validate</code> → <code>gateway validate</code> → <code>diff</code> → <code>sync</code>, plus <code>file render --populate-env-vars</code> for DB-less), avoid wiping sibling teams&#39; services by choosing one clean multi-team model (central merge without <code>select_tags</code> OR isolated DB-mode sync per team with <code>_info.select_tags</code>), and separate staging from production runners (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>).</li>
  <li>I can place one gateway in front of Node.js and Spring Boot without leaking <code>/actuator/env</code>, test RFC 3986 path normalization with <code>curl --path-as-is</code>, and protect non-idempotent <code>POST</code> routes with explicit <code>retries: 0</code> alongside backend <code>Idempotency-Key</code> deduplication (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-4-lab-1">Lesson 1.4 Lab 1</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — the two questions learners miss most often in Chapter 1.</strong> First, assuming passive health checks alone are enough once a replica restarts: once passive checks mark a target <code>UNHEALTHY</code>, Kong stops sending user requests to it, so it can <em>never</em> earn healthy responses back unless active health checks are also enabled with both <code>interval &gt; 0</code> and <code>successes &gt; 0</code>. Second, assuming <code>deck file validate</code> catches broken security or business policies: schema validation only checks YAML syntax and Kong field types — it happily approves a valid file that drops a <code>jwt</code> plugin, exposes <code>/actuator/env</code>, or sets a 180-second timeout past Cloudflare&#39;s ~100–125 s <code>524</code> cutoff unless you pair it with a CI policy gate and post-deploy smoke tests.</p></div>

<h3>Chapter 1 map at a glance</h3>
<p>Review the four-step routing and delivery arc below — the eight quiz questions follow this exact order:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">1.1 · Service &amp; Route</span>
    <span class="lz-t">Match precisely, strip safely</span>
    <span class="lz-d">Use leading <code>~</code> for Kong 3.x regex, guard raw string prefixes, watch default <code>strip_path: true</code>, and trust specificity over YAML line order.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.2 · Upstream &amp; Health</span>
    <span class="lz-t">Balance load, self-heal safely</span>
    <span class="lz-d">Match <code>service.host</code> to <code>upstream.name</code>, drain with <code>weight: 0</code>, pair passive eviction with active recovery, and override default <code>[429, 500, 503]</code> to keep <code>4xx</code> (including <code>429</code>) out of unhealthy statuses.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.3 · Declarative GitOps</span>
    <span class="lz-t">Review, validate, isolate, revert</span>
    <span class="lz-d">Use <code>decK</code> cleanly (watch <code>select_tags</code> and <code>--populate-env-vars</code>), layer schema + policy gate + smoke tests, and isolate staging from production Admin APIs.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.4 · Lab 1 &amp; M1</span>
    <span class="lz-t">Two stacks, one hardened door</span>
    <span class="lz-d">Unify Node.js and Spring Boot, lock <code>/actuator/env</code>, verify normalization with <code>curl --path-as-is</code>, and pair <code>POST</code> <code>retries: 0</code> with <code>Idempotency-Key</code>.</span>
  </div>
</div>

<p>Once you score 7/8 or higher, move on to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Lesson 2.1 — API keys and consumers</a> to turn your routing front desk into a real ticket checkpoint.</p>

<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Configuration Reference (kong.conf)</span><span class="lc-sub">Official reference for kong.conf parameters and KONG_* environment variables (such as KONG_DATABASE, router_flavor, and declarative_config).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong decK — Declarative Configuration CLI</span><span class="lc-sub">Official docs for deck file validate, render, merge, patch, and gateway diff/sync with select_tags.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less and Declarative Mode</span><span class="lc-sub">Reference on atomic POST /config reloads, read-only Admin API behavior, and in-memory target updates.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Kiểm tra</span>
<h2>Kiểm tra Chương 1: tám tình huống định tuyến, upstream và GitOps trước khi gắn xác thực</h2>
<p class="lead">Tám câu trắc nghiệm tình huống phủ trọn mọi bài học trong Chương 1, xếp đúng thứ tự từ Service (dịch vụ đích), Route (tuyến đường) và bẫy <code>strip_path</code> tới Upstream (nhóm máy chủ đích), kiểm tra sức khoẻ chủ động/thụ động, vòng lặp GitOps bằng <code>decK</code> và bài Lab 1 đặt một cửa trước Node.js + Spring Boot. Thời gian làm bài 12 phút — hãy lần theo từng request và dòng cấu hình thay vì đoán theo cảm tính.</p>

<div class="callout ok"><p>Mục tiêu đạt <strong>7/8</strong> trước khi bước sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Bài 2.1 — API key và consumer</a>. Ba lỗi hay gây sập production thật và dễ mất điểm khi phỏng vấn backend nhất: quên rằng Kong 3.x cắt sạch toàn bộ phần khớp regex (biểu thức chính quy) khi <code>strip_path: true</code>, giữ mặc định <code>429</code> hoặc đưa thêm mã lỗi <code>4xx</code> của client vào kiểm tra sức khoẻ thụ động (đầu độc health check), và chạy <code>deck gateway sync</code> thiếu <code>select_tags</code> trên cụm dùng chung nhiều đội.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<p>Đọc nhanh sáu gạch đầu dòng dưới đây trước khi bấm giờ. Dòng nào bạn thấy còn lơ mơ thì mở lại bài tương ứng xem 2 phút rồi hãy làm:</p>
<ul>
  <li>Tôi tách được Service logic khỏi nhiều Route cửa vào, áp dụng đúng luật AND giữa các trục / OR trong từng mảng, chặn tràn tiền tố chuỗi thô bằng <code>["~/api/admin$", "/api/admin/"]</code> và nhớ mọi regex path trên Kong 3.x đều phải bắt đầu bằng dấu <code>~</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1</a>).</li>
  <li>Tôi tính đúng đường dẫn gửi xuống backend từ <code>strip_path</code> (mặc định <code>true</code>) + <code>service.path</code>, giải thích được vì sao route regex có <code>strip_path: true</code> cắt bay cả phần khớp, và xếp hạng hai route cạnh tranh theo độ cụ thể cùng ưu tiên regex thay vì thứ tự dòng YAML (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1</a>).</li>
  <li>Tôi nối đúng chuỗi <code>Route → Service → Upstream → Targets</code> mà không gõ lệch <code>service.host</code> với <code>upstream.name</code> (gây lỗi <code>503</code>), chọn đúng giữa <code>round-robin</code>, <code>least-connections</code> và <code>consistent-hashing</code>, đồng thời biết rút tải êm một target bằng <code>weight: 0</code> không cần khởi động lại worker (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Bài 1.2</a>).</li>
  <li>Tôi giải thích được vì sao CẢ kiểm tra sức khoẻ chủ động (active) lẫn thụ động (passive) đều mặc định TẮT (<code>0</code>) trên Kong 3.9, vì sao bật mỗi passive thì bản sao hỏng không bao giờ tự hồi phục, vì sao <code>/healthz</code> không được gọi sang API bên thứ ba, và biết rõ <code>passive.unhealthy.http_statuses</code> trên Kong 3.9 mặc định đã là <code>[429, 500, 503]</code> (tuyệt đối không thêm <code>4xx</code> như <code>400</code>/<code>404</code>, và muốn chỉ tính lỗi <code>5xx</code> thì phải khai lại danh sách để bỏ <code>429</code>) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Bài 1.2</a>).</li>
  <li>Tôi đi trọn vòng lặp GitOps (quản trị hạ tầng qua Git) với <code>decK</code> (<code>file validate</code> → <code>gateway validate</code> → <code>diff</code> → <code>sync</code>, kèm <code>file render --populate-env-vars</code> khi chạy DB-less), tránh xoá nhầm service đội khác bằng cách chọn dứt khoát một mô hình đa đội (gộp trung tâm không có <code>select_tags</code> HOẶC sync riêng từng đội ở chế độ DB với <code>_info.select_tags</code>), và tách hẳn runner staging với production (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>).</li>
  <li>Tôi đặt được một gateway duy nhất trước Node.js và Spring Boot mà không làm lộ <code>/actuator/env</code>, biết tự kiểm chuẩn hoá đường dẫn RFC 3986 bằng <code>curl --path-as-is</code>, và bảo vệ route <code>POST</code> không luỹ đẳng bằng <code>retries: 0</code> tường minh kết hợp <code>Idempotency-Key</code> (khoá chống trùng) ở backend (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-4-lab-1">Bài 1.4 Lab 1</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai câu người học Chương 1 hay chọn nhầm nhất.</strong> Thứ nhất, nghĩ rằng bật mỗi passive health check (kiểm tra sức khoẻ thụ động) là đủ để bản sao tự quay lại sau khi khởi động xong: một khi passive đã đánh dấu target là <code>UNHEALTHY</code>, Kong ngừng hẳn việc gửi lưu lượng thật tới máy đó nên nó <em>không bao giờ</em> gom lại được phản hồi khoẻ mạnh trừ khi bạn bật kèm active health check (kiểm tra chủ động) với cả <code>interval &gt; 0</code> lẫn <code>successes &gt; 0</code>. Thứ hai, tin rằng <code>deck file validate</code> chặn được lỗi bảo mật hoặc sai chính sách: lệnh kiểm lược đồ chỉ soát cú pháp YAML và kiểu trường của Kong — nó vẫn báo xanh cho một tệp hợp lệ nhưng vô tình gỡ plugin <code>jwt</code>, mở toang <code>/actuator/env</code>, hay đặt timeout 180 giây vượt ngưỡng cắt <code>524</code> (~100–125 giây) của Cloudflare nếu bạn không kẹp thêm cổng chính sách trong CI và smoke-test sau deploy.</p></div>

<h3>Ôn nhanh mạch Chương 1</h3>
<p>Nhìn lại bốn chặng từ chia đường tới vận hành khai báo của Chương 1 — tám câu kiểm tra sẽ đi lần lượt theo đúng mạch này:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">1.1 · Service &amp; Route</span>
    <span class="lz-t">Khớp chuẩn, cắt path an toàn</span>
    <span class="lz-d">Mở đầu regex bằng <code>~</code> trên Kong 3.x, khoá ranh giới tiền tố chuỗi thô, cảnh giác <code>strip_path: true</code> và ưu tiên theo độ cụ thể chứ không theo thứ tự dòng YAML.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.2 · Upstream &amp; Health</span>
    <span class="lz-t">Chia tải đều, tự chữa lành an toàn</span>
    <span class="lz-d">Khớp chuẩn <code>service.host</code> với <code>upstream.name</code>, rút tải bằng <code>weight: 0</code>, ghép passive loại nhanh với active hồi phục, và khai lại mặc định <code>[429, 500, 503]</code> để loại mọi <code>4xx</code> (kể cả <code>429</code>) khỏi danh sách lỗi.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.3 · GitOps khai báo</span>
    <span class="lz-t">Review, kiểm cổng, cô lập, quay lui</span>
    <span class="lz-d">Dùng <code>decK</code> kỷ luật (nhớ <code>select_tags</code> và <code>--populate-env-vars</code>), chồng đủ 3 lớp kiểm (lược đồ + chính sách + smoke-test) và cô lập Admin API staging với production.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.4 · Lab 1 &amp; Mốc 1</span>
    <span class="lz-t">Hai stack, một cửa gia cố</span>
    <span class="lz-d">Gom Node.js và Spring Boot sau một cửa, khoá <code>/actuator/env</code>, thử chuẩn hoá đường dẫn với <code>curl --path-as-is</code> và kẹp <code>POST</code> <code>retries: 0</code> cùng <code>Idempotency-Key</code>.</span>
  </div>
</div>

<p>Làm xong và đạt từ 7/8 trở lên, bạn sẵn sàng bước thẳng sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Bài 2.1 — API key và consumer</a> để nâng cấp quầy lễ tân chia đường thành trạm kiểm vé thật sự.</p>

<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tham chiếu cấu hình (kong.conf)</span><span class="lc-sub">Tra cứu chính thức các tham số kong.conf và biến môi trường KONG_* (như KONG_DATABASE, router_flavor và declarative_config).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong decK — Công cụ CLI cho cấu hình khai báo</span><span class="lc-sub">Tài liệu chính thức về deck file validate, render, merge, patch và gateway diff/sync kèm select_tags.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Chế độ DB-less và nạp khai báo</span><span class="lc-sub">Tài liệu về nạp nguyên tử qua POST /config, Admin API chỉ đọc và cập nhật target ngay trong bộ nhớ.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A Spring Boot booking service handles GET /api/v1/bookings/{id} via @RequestMapping(\"/api/v1/bookings\"). On kong:3.9, a developer leaves service.path empty and creates two routes with default strip_path (not explicitly set): Route A has paths: [\"/v1/bookings/[0-9]+$\"] (copied from a Kong 2.x blog post, no ~) and Route B has paths: [\"~/api/v1/bookings/[0-9]+$\"]. What happens when clients call GET /v1/bookings/42 (aiming for Route A) and GET /api/v1/bookings/42 (hitting Route B)?|||Một service đặt lịch Spring Boot xử lý GET /api/v1/bookings/{id} qua @RequestMapping(\"/api/v1/bookings\"). Trên kong:3.9, lập trình viên để trống service.path và tạo hai route dùng mặc định strip_path (không khai báo tường minh): Route A đặt paths: [\"/v1/bookings/[0-9]+$\"] (chép từ bài hướng dẫn Kong 2.x, thiếu dấu ~) và Route B đặt paths: [\"~/api/v1/bookings/[0-9]+$\"]. Điều gì xảy ra khi client gọi GET /v1/bookings/42 (nhắm vào Route A) và GET /api/v1/bookings/42 (trúng Route B)?",
            "options": [
              "Route A matches /v1/bookings/42 automatically on Kong 3.9, and Route B preserves the ID by forwarding /42 since strip_path only strips the static prefix before [0-9]+|||Route A tự khớp /v1/bookings/42 trên Kong 3.9, còn Route B giữ lại mã số và đẩy /42 xuống backend vì strip_path chỉ cắt phần tiền tố tĩnh đứng trước [0-9]+",
              "Route A gets gateway 404 (Kong 3.x requires ~ for regex); Route B matches, yet default strip_path: true wipes the full regex match and sends /, causing backend 404|||Route A dính 404 từ gateway (Kong 3.x buộc regex bắt đầu bằng ~); Route B khớp nhưng strip_path: true mặc định cắt bay cả đoạn regex và đẩy / gây 404 ở backend",
              "Both routes fail YAML schema validation on startup because Kong 3.9 rejects the $ anchor inside paths and requires preserve_host: true on every route that uses regex|||Cả hai route đều rớt bước kiểm lược đồ YAML lúc khởi động vì Kong 3.9 cấm dùng dấu neo $ trong paths và bắt buộc khai báo preserve_host: true cho mọi route regex",
              "Route A returns 502 Bad Gateway for malformed regex syntax, while Route B forwards /api/v1/bookings/42 untouched because Kong 3.x sets strip_path: false on regex routes|||Route A trả lỗi 502 Bad Gateway vì sai cú pháp regex, còn Route B chuyển nguyên /api/v1/bookings/42 xuống backend do Kong 3.x mặc định strip_path: false cho route regex"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: from Kong 3.0 onward, regex paths MUST begin with ~ (otherwise [0-9]+$ is treated as literal characters and never matches, giving gateway 404 no Route matched), and strip_path defaults to true — on a regex route, Kong strips the ENTIRE matched portion (/api/v1/bookings/42), forwarding / unless you set strip_path: false or rewrite with request-transformer + named capture. A is the most tempting wrong option because learners assume strip_path leaves the numeric regex suffix intact.|||B đúng: từ Kong 3.0 trở đi, mọi đường dẫn regex BẮT BUỘC mở đầu bằng dấu ~ (nếu không [0-9]+$ bị hiểu là chữ thường và trả 404 no Route matched ngay tại gateway), đồng thời strip_path mặc định là true — với route regex, Kong cắt bay TOÀN BỘ phần khớp (/api/v1/bookings/42) và đẩy / xuống Spring Boot trừ khi đặt strip_path: false hoặc viết lại URI bằng request-transformer + named capture. A là bẫy hấp dẫn nhất vì nhiều người tưởng strip_path sẽ chừa lại phần số ID phía sau."
          },
          {
            "question": "Inspect two routes in kong.yml on kong:3.9 (default traditional_compatible router), both with no hosts and no methods: Line 10 defines Route 1 with paths: [\"/api/admin\"] (internal admin service); Line 30 defines Route 2 with paths: [\"~/api/admin/export$\"] and regex_priority: 0 (report exporter). Two requests arrive: (1) GET /api/admin-docs and (2) GET /api/admin/export. Which route handles each request, and how do you stop Route 1 from capturing /api/admin-docs?|||Đọc hai route trong kong.yml trên kong:3.9 (bộ định tuyến mặc định traditional_compatible), cả hai đều bỏ trống hosts và methods: dòng 10 khai báo Route 1 với paths: [\"/api/admin\"] (service quản trị nội bộ); dòng 30 khai báo Route 2 với paths: [\"~/api/admin/export$\"] và regex_priority: 0 (service xuất báo cáo). Hai request đi tới: (1) GET /api/admin-docs và (2) GET /api/admin/export. Route nào nhận từng request, và làm sao chặn Route 1 nuốt nhầm /api/admin-docs?",
            "options": [
              "Both requests hit Route 1 because Kong evaluates kong.yml strictly top-to-bottom like Express app.use(); simply moving Route 2 above line 10 fixes both requests cleanly|||Cả hai request đều vào Route 1 vì Kong duyệt kong.yml thuần từ trên xuống dưới giống app.use() của Express; chỉ cần dời Route 2 lên trên dòng 10 là xong cả hai ca",
              "(1) gets 404 because Kong enforces slash segment boundaries on plain prefixes; (2) hits Route 1 because setting regex_priority: 0 places Route 2 below plain prefix routes|||Ca (1) trả 404 vì Kong tự khoá ranh giới dấu gạch chéo cho tiền tố thường; ca (2) vào Route 1 vì đặt regex_priority: 0 xếp Route 2 đứng sau các route tiền tố thường",
              "(1) hits Route 1 and (2) returns 500 ambiguous route conflict because Kong forbids mixing a plain prefix route and a regex route under the exact same /api/admin root|||Ca (1) vào Route 1 còn ca (2) báo lỗi 500 xung đột định tuyến vì Kong cấm khai báo đồng thời một route tiền tố thường và một route regex cùng chung gốc /api/admin",
              "(1) hits Route 1 due to raw prefix matching — fix with [\"~/api/admin$\", \"/api/admin/\"]; (2) hits Route 2 because regex (~) beats plain prefix even at regex_priority: 0|||Ca (1) dính Route 1 do khớp tiền tố chuỗi thô — khoá bằng [\"~/api/admin$\", \"/api/admin/\"]; ca (2) vào Route 2 vì regex (~) xét trước tiền tố thường kể cả regex_priority: 0"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Kong's plain path matching is a raw string prefix check (so /api/admin bleeds into /api/admin-docs unless bounded with [\"~/api/admin$\", \"/api/admin/\"]), and in traditional_compatible priority (with equal criteria count), regex routes (~) are always evaluated ahead of plain prefix routes even when regex_priority is 0 — YAML line order does not control priority. A is the most tempting trap for Node.js/Express developers used to top-to-bottom middleware ordering.|||D đúng: paths thường trong Kong khớp theo tiền tố chuỗi thô (nên /api/admin khớp luôn /api/admin-docs nếu không khoá bằng [\"~/api/admin$\", \"/api/admin/\"]), và theo thứ tự ưu tiên traditional_compatible (khi bằng số tiêu chí), route regex (~) luôn được xét trước tiền tố thường kể cả khi regex_priority bằng 0 — thứ tự dòng YAML không quyết định bên thắng. A là bẫy dễ nhầm nhất với lập trình viên Node.js/Express quen thứ tự từ trên xuống của middleware."
          },
          {
            "question": "You declare an Upstream named rooms-upstream with two healthy targets (rooms-1:3001, rooms-2:3001), but in the Service block you accidentally type host: rooms_upstream (underscore instead of hyphen). Later, after fixing the spelling, you need to pull rooms-2:3001 out for maintenance without dropping traffic or restarting Kong workers. What happens with the typo, and how do you drain rooms-2 cleanly?|||Bạn khai báo một Upstream tên là rooms-upstream gồm hai target khoẻ mạnh (rooms-1:3001, rooms-2:3001), nhưng ở khối Service lại gõ nhầm thành host: rooms_upstream (dấu gạch dưới thay vì gạch ngang). Sau khi sửa đúng chính tả, bạn cần rút rooms-2:3001 ra để bảo trì mà không làm rớt lưu lượng hay khởi động lại tiến trình worker của Kong. Chuyện gì xảy ra khi gõ nhầm tên, và cách rút tải êm cho rooms-2 là gì?",
            "options": [
              "YAML passes, yet Kong queries DNS for rooms_upstream and returns 503; to drain rooms-2 without reloading workers, set its target weight: 0 in memory|||YAML vẫn qua, nhưng Kong đi hỏi DNS cho rooms_upstream rồi trả 503; muốn rút tải rooms-2 không reload worker thì đặt weight: 0 ngay trong bộ nhớ",
              "Kong rejects kong.yml at startup with 400 Bad Request for the missing upstream; to drain rooms-2 cleanly, edit kong.yml and send SIGHUP to restart workers|||Kong từ chối kong.yml lúc khởi động với 400 Bad Request vì thiếu upstream; muốn rút tải rooms-2 phải sửa kong.yml rồi gửi SIGHUP khởi động lại worker",
              "Kong automatically normalizes hyphens and underscores between service.host and upstream.name; to drain rooms-2, delete and recreate the upstream object|||Kong tự chuẩn hoá dấu gạch ngang và gạch dưới giữa service.host với upstream.name; muốn rút tải rooms-2 thì xoá đối tượng upstream rồi tạo lại",
              "Requests fail with 404 no Route matched because Kong unlinks any service with an unknown upstream; to drain rooms-2, set slots: 0 on rooms-upstream first|||Request trả 404 no Route matched vì Kong tự tháo mọi service trỏ upstream lạ; muốn rút tải rooms-2 thì đặt slots: 0 trên rooms-upstream trước"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Kong links Service to Upstream by exact string equality, so rooms_upstream is schema-valid YAML — Kong resolves it via DNS at runtime, gets name resolution failed, and returns 503 Service Unavailable; once fixed, setting weight: 0 (via Admin API in DB mode or atomic POST /config in DB-less) drains a target cleanly in memory without worker reloads. B is the most tempting wrong option because developers expect YAML schema validation to reject an unknown upstream name, when in fact a Service host is allowed to be a plain DNS hostname.|||A đúng: Kong nối Service với Upstream bằng so khớp chuỗi chính xác, nên rooms_upstream vẫn là YAML hợp lệ — lúc chạy Kong đi hỏi DNS, gặp lỗi name resolution failed và trả 503 Service Unavailable; sau khi sửa, đặt weight: 0 (qua Admin API ở chế độ DB hoặc POST /config nguyên tử ở DB-less) giúp rút tải target ngay trong bộ nhớ mà không cần reload worker. B là bẫy hấp dẫn nhất vì nhiều người tưởng trình kiểm lược đồ YAML sẽ báo lỗi thiếu upstream, trong khi trường service.host vốn cho phép điền tên miền DNS bình thường."
          },
          {
            "question": "Team A configures booking-upstream on kong:3.9 with passive health checks only (passive.unhealthy.http_failures: 3) and leaves all active health check settings at default (0). Team B enables active checks on /healthz, where their /healthz handler calls an external third-party payment gateway API on every probe. What goes wrong for Team A and Team B?|||Đội A cấu hình booking-upstream trên kong:3.9 chỉ bật kiểm tra sức khoẻ thụ động (passive.unhealthy.http_failures: 3) và giữ nguyên toàn bộ tham số kiểm tra chủ động ở mặc định (0). Đội B bật kiểm tra chủ động gọi /healthz, nhưng mã xử lý /healthz lại gọi ra một API thanh toán của bên thứ ba trong mỗi lần dò. Sự cố nào xảy ra với Đội A và Đội B?",
            "options": [
              "Team A's evicted replica auto-recovers after 5 seconds via Kong's built-in passive probe; Team B's /healthz design is ideal since it checks the full payment flow end-to-end|||Bản sao bị loại của Đội A tự hồi phục sau 5 giây nhờ mũi dò ngầm của passive; cách viết /healthz của Đội B là chuẩn mực vì kiểm luôn được trọn luồng thanh toán đầu cuối",
              "Both active and passive health checks are enabled by default in kong:3.9, so Team A's setting changes nothing; Team B's /healthz failure only logs warnings and never causes 503|||Cả kiểm tra chủ động lẫn thụ động đều đã bật mặc định trên kong:3.9 nên cấu hình Đội A không đổi gì; lỗi /healthz ở Đội B chỉ ghi log cảnh báo chứ không bao giờ gây 503",
              "Team A's evicted replica never auto-recovers without active checks (interval > 0 and successes > 0); Team B's third-party blip drops every healthy replica below threshold into 503|||Bản sao bị loại của Đội A không bao giờ tự hồi phục nếu thiếu active (interval > 0 và successes > 0); bên thứ ba chập chờn ở Đội B kéo mọi máy khoẻ tụt dưới threshold thành 503",
              "Team A's passive check returns 404 instead of removing the failing replica from rotation; Team B's heavy /healthz only slows one replica while the remaining replicas serve 200 OK|||Kiểm tra thụ động của Đội A trả về 404 thay vì loại bản sao hỏng khỏi vòng quay; /healthz nặng của Đội B chỉ làm chậm một bản sao trong khi các bản sao còn lại vẫn trả 200 OK"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: in Kong, BOTH active and passive health checks default to 0 (OFF); passive alone evicts fast on real traffic but can never auto-recover an UNHEALTHY target because Kong stops sending it traffic — you must pair it with active checks (both interval > 0 and successes > 0). Meanwhile, /healthz must only verify vital local dependencies (like DB connectivity) with short timeouts, never external third-party APIs whose hiccups knock every healthy replica below threshold into a global 503. A is the most tempting wrong option because people assume passive checks periodically re-test evicted targets on their own.|||C đúng: trong Kong, CẢ active lẫn passive đều mặc định là 0 (TẮT); bật mỗi passive chỉ loại nhanh máy hỏng trên lưu lượng thật chứ không bao giờ tự hồi phục được target UNHEALTHY vì không còn request nào đi tới đó — bắt buộc bật kèm active (cả interval > 0 lẫn successes > 0). Còn /healthz chỉ nên kiểm phụ thuộc cục bộ sống còn (như kết nối CSDL) với timeout ngắn, tuyệt đối không gọi dịch vụ bên thứ ba kẻo bên thứ ba chập chờn kéo toàn bộ bản sao khoẻ rớt dưới threshold thành 503 diện rộng. A là bẫy dễ nhầm nhất vì nhiều người tưởng passive tự gửi mũi dò lại theo định kỳ."
          },
          {
            "question": "On canteen-upstream (with passive.unhealthy.http_failures: 5 enabled on kong:3.9, whose default passive.unhealthy.http_statuses is [429, 500, 503]), a developer adds 400 and 404 to passive.unhealthy.http_statuses hoping to catch errors faster. One hour later, a single caller sends 10 malformed requests with invalid query parameters (receiving 400 Bad Request), and suddenly the whole canteen API returns 503 Service Unavailable to every normal user. Why did this outage happen, and how should passive.unhealthy.http_statuses be configured?|||Trên canteen-upstream (đang đặt passive.unhealthy.http_failures: 5 trên kong:3.9, nơi passive.unhealthy.http_statuses mặc định là [429, 500, 503]), một lập trình viên thêm mã 400 và 404 vào danh sách này với hy vọng phát hiện lỗi nhanh hơn. Một giờ sau, chỉ một người dùng gửi 10 request sai định dạng tham số query (nhận về 400 Bad Request), và đột nhiên toàn bộ API căng-tin trả 503 Service Unavailable cho mọi người dùng hợp lệ khác. Vì sao sự cố này xảy ra, và nên cấu hình passive.unhealthy.http_statuses ra sao?",
            "options": [
              "Kong counts 400 responses as unhealthy only under consistent-hashing; switching canteen-upstream to round-robin clears the 503 outage while keeping 400 and 404 enabled|||Kong chỉ tính mã 400 là không khoẻ khi dùng thuật toán consistent-hashing; đổi canteen-upstream sang round-robin sẽ hết 503 mà vẫn giữ nguyên 400 và 404 trong danh sách",
              "The 503 came from Kong's built-in rate limiter blocking bad queries; keeping or adding 429 in passive.unhealthy.http_statuses isolates the abusive client without affecting other users|||Mã 503 là do bộ giới hạn lượt gọi tích hợp của Kong chặn query sai định dạng; giữ hoặc thêm 429 vào passive.unhealthy.http_statuses sẽ cô lập kẻ spam mà không ảnh hưởng người khác",
              "Passive health checks ignore HTTP status codes and watch TCP resets only, so the 503 outage must stem from a broken DNS lookup on service.host rather than those 400 replies|||Kiểm tra sức khoẻ thụ động bỏ qua mã trạng thái HTTP và chỉ nhìn lỗi ngắt TCP, nên lỗi 503 chắc chắn do sai phân giải DNS ở service.host chứ không liên quan tới các mã 400",
              "Health-Check Poisoning: client 4xx evicted every healthy target; override default [429, 500, 503] to keep only server 5xx ([500, 502, 503, 504], dropping 429) plus TCP/timeout errors|||Đầu độc health check (Health-Check Poisoning): 4xx từ client đã loại hết máy khoẻ; khai lại mặc định [429, 500, 503] để chỉ giữ 5xx ([500, 502, 503, 504], bỏ 429) cùng lỗi TCP/timeout"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: placing client 4xx codes (400, 404) in passive.unhealthy.http_statuses lets any untrusted user trivially trigger a denial of service by knocking every healthy target out of rotation (Health-Check Poisoning). On kong:3.9, passive.unhealthy.http_statuses defaults to [429, 500, 503] (429 is already included); to count only server-side 5xx errors plus TCP/timeout failures, you must explicitly override the list (e.g., [500, 502, 503, 504]) and drop 429. B is the most tempting wrong option because 429 sounds protective, yet backend-returned 429 is already counted by default so adding it changes nothing — and passive health checks evict the target for every user rather than isolating the abusive client.|||D đúng: đưa mã 4xx của client (400, 404) vào passive.unhealthy.http_statuses cho phép bất kỳ người gọi nào đánh sập cả cụm backend bằng cách gửi request lỗi để loại sạch mọi bản sao khoẻ (Health-Check Poisoning). Trên kong:3.9, passive.unhealthy.http_statuses mặc định là [429, 500, 503] (đã có sẵn 429); muốn chỉ tính lỗi 5xx phía máy chủ cùng lỗi TCP/timeout thì phải khai lại tường minh danh sách này (vd [500, 502, 503, 504]) và bỏ 429. B là phương án dễ nhầm nhất vì nghe có vẻ chặn spam, nhưng thực tế mã 429 do backend trả vốn đã được tính sẵn trong mặc định nên thêm vào không đổi gì — hơn nữa passive health check loại target khỏi vòng quay cho mọi người dùng chứ không cô lập riêng kẻ spam."
          },
          {
            "question": "Two teams share one Kong DB-mode cluster hosting rooms-service and bookings-service. A Rooms engineer runs deck gateway sync --kong-addr http://127.0.0.1:8001 gateway/services/rooms.yaml where rooms.yaml has NO _info.select_tags. Meanwhile, another pipeline runs deck file render kong.yaml (omitting --populate-env-vars) on a DB-less config containing ${{ env \"DECK_SMOKE_API_KEY\" }} before posting to /config. What happens in each case?|||Hai đội dùng chung một cụm Kong chế độ DB đang chạy cả rooms-service lẫn bookings-service. Một kỹ sư đội Rooms chạy deck gateway sync --kong-addr http://127.0.0.1:8001 gateway/services/rooms.yaml trong khi tệp rooms.yaml KHÔNG có _info.select_tags. Cùng lúc đó, một pipeline khác chạy deck file render kong.yaml (quên cờ --populate-env-vars) cho tệp cấu hình DB-less có biến ${{ env \"DECK_SMOKE_API_KEY\" }} trước khi đẩy lên /config. Chuyện gì xảy ra ở từng trường hợp?",
            "options": [
              "Syncing rooms.yaml without select_tags DELETES bookings-service from production; deck file render without --populate-env-vars fills dummy placeholder values instead of the real key|||Sync rooms.yaml thiếu select_tags sẽ XOÁ THẲNG bookings-service khỏi production; deck file render thiếu --populate-env-vars chỉ điền giá trị giả thay vì khoá thật trong biến môi trường",
              "deck gateway sync only adds or updates services present in rooms.yaml and never deletes unlisted ones; deck file render always injects live DECK_* environment variables by default|||deck gateway sync chỉ thêm hoặc cập nhật các service có trong rooms.yaml chứ không xoá service vắng mặt; deck file render luôn tự động điền giá trị biến môi trường DECK_* thật mặc định",
              "Running deck file merge on two team files with different _info.select_tags automatically combines both tags with OR logic, keeping every team safe inside a single sync command|||Chạy deck file merge trên hai tệp đội có _info.select_tags khác nhau sẽ tự nối hai nhãn bằng phép OR, giữ an toàn cho cả hai đội chỉ trong một lệnh sync duy nhất",
              "deck gateway sync aborts safely with 405 Method Not Allowed in DB mode whenever select_tags is missing, and deck file render removes every line that references ${{ env ... }}|||deck gateway sync tự dừng an toàn với mã 405 Method Not Allowed ở chế độ DB mỗi khi thiếu select_tags, còn deck file render xoá bỏ mọi dòng có tham chiếu tới ${{ env ... }}"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: declarative sync makes the gateway match the file exactly, so syncing a single team's file without select_tags wipes every other team's services (choose EITHER central deck file merge without select_tags OR isolated DB-mode per-team sync with _info.select_tags — never mix them, because merging overwrites _info and multiple select_tags are ANDed, not ORed). Also, deck file render outputs dummy values by default unless you pass --populate-env-vars. B is the most tempting trap because developers expect sync to behave like an additive upsert.|||A đúng: bản chất của sync khai báo là biến gateway thành đúng những gì có trong tệp, nên sync riêng tệp một đội mà thiếu select_tags sẽ xoá sạch service của đội khác (chọn dứt khoát HOẶC gộp trung tâm bằng deck file merge không có select_tags, HOẶC mỗi đội tự sync tệp có _info.select_tags ở chế độ DB — tuyệt đối không trộn vì gộp sẽ bị đè _info và nhiều select_tags là phép AND chứ không phải OR). Đồng thời, deck file render mặc định chỉ điền giá trị giả trừ khi truyền --populate-env-vars. B là bẫy dễ nhầm nhất vì nhiều người tưởng sync chỉ cộng thêm chứ không xoá."
          },
          {
            "question": "A Pull Request changes kong.yml with clean YAML syntax and valid Kong 3.9 schema, yet accidentally deletes the jwt plugin from /api/bookings, raises read_timeout to 180000 ms (past Cloudflare's ~100–125 s 524 cutoff), and adds a public route to /actuator/env. Why is deck file validate alone insufficient, and how should CI/CD guard staging vs. production?|||Một Pull Request sửa kong.yml hoàn toàn đúng cú pháp YAML và hợp lệ lược đồ Kong 3.9, nhưng lại vô tình xoá mất plugin jwt khỏi /api/bookings, tăng read_timeout lên 180000 ms (vượt ngưỡng cắt 524 ~100–125 giây của Cloudflare) và mở tuyến công khai tới /actuator/env. Vì sao chỉ chạy deck file validate là KHÔNG đủ, và CI/CD phải bảo vệ staging với production ra sao?",
            "options": [
              "deck file validate already blocks missing jwt plugins and /actuator/env routes automatically; you only need the PR job to run deck gateway sync on a shared production runner to test early|||deck file validate đã tự động chặn việc mất plugin jwt và tuyến /actuator/env; bạn chỉ cần cho job của PR chạy luôn deck gateway sync trên runner production dùng chung để kiểm sớm",
              "Adding concurrency: in GitHub Actions guarantees no unsafe YAML or duplicate deploy can ever reach production, so one runner shared across PRs, staging, and production stays safe|||Thêm trường concurrency: trong GitHub Actions là đủ bảo đảm không có YAML lỗi hay deploy chồng chéo nào lọt lên production, nên dùng chung một runner cho PR, staging và production là an toàn",
              "deck file validate checks syntax/schema only; pair it with a CI policy gate + smoke tests, isolate staging vs. prod runners, block PRs/laptops from Prod Admin API, and require approval on main|||deck file validate chỉ kiểm cú pháp/lược đồ; phải kẹp cổng chính sách CI + smoke-test, tách runner staging với prod, cấm PR/máy dev chạm Admin API prod và bật duyệt tay trên nhánh main",
              "Only deck gateway diff can inspect timeouts and auth plugins; once diff prints green lines, engineers should run deck gateway sync straight from their laptops to Prod Admin API for speed|||Chỉ deck gateway diff mới đọc được timeout và plugin xác thực; khi thấy diff báo xanh thì kỹ sư nên chạy thẳng deck gateway sync từ máy tính cá nhân vào Admin API prod cho nhanh"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Kong/decK schema validation cannot know your organization's security or SLO rules (all three mistakes are schema-valid!) — you need three distinct layers (schema validation + custom CI policy gate + post-deploy smoke tests) plus strict environment isolation (separate staging-gateway vs. prod-gateway runners, no PR or laptop access to Prod Admin API, manual approval via environment: production, pinned to github.sha). B is the most tempting trap: as seen in cuongthai.com's real incident, GitHub Actions concurrency: only queues runs rather than validating policies or blocking unsafe deploys.|||C đúng: kiểm lược đồ Kong/decK không thể biết luật bảo mật hay ngưỡng vận hành của hệ thống bạn (cả ba lỗi trên đều hợp lệ lược đồ!) — cần đủ ba lớp kiểm (lược đồ + cổng chính sách CI tự viết + smoke-test sau deploy) đi kèm cô lập môi trường nghiêm ngặt (tách riêng runner staging-gateway với prod-gateway, cấm PR và máy cá nhân chạm Admin API production, bật duyệt tay qua environment: production, chốt đúng github.sha). B là bẫy dễ nhầm nhất: đúng như sự cố thật của cuongthai.com, concurrency: của GitHub Actions chỉ xếp hàng lượt chạy chứ không kiểm chính sách hay chặn bản deploy lỗi."
          },
          {
            "question": "In Lab 1, your gateway sits in front of a Node.js service and a Spring Boot order service (POST /api/canteen/orders). During verification you test two risks: (1) a client sends curl --path-as-is http://gateway/api/canteen/../actuator/env, and (2) a POST order call times out right after Spring Boot already committed the order to PostgreSQL. Which combination of defenses is technically accurate?|||Trong Lab 1, gateway của bạn đứng trước một service Node.js và một service đặt món Spring Boot (POST /api/canteen/orders). Khi kiểm thử bạn soát hai rủi ro: (1) một client gửi lệnh curl --path-as-is http://gateway/api/canteen/../actuator/env, và (2) một lệnh POST đặt món bị timeout ngay sau khi Spring Boot đã ghi đơn vào PostgreSQL. Tổ hợp phòng thủ nào chính xác về mặt kỹ thuật?",
            "options": [
              "Disable RFC 3986 path normalization so /../actuator/env stays raw and matches the public route safely; set retries: 5 on the POST service so Kong automatically replays timed-out orders until one returns 201|||Tắt chuẩn hoá đường dẫn RFC 3986 để /../actuator/env giữ nguyên và khớp an toàn vào route công khai; đặt retries: 5 trên service POST để Kong tự động gửi lại các đơn bị timeout tới khi có bản trả 201",
              "Normalize paths per RFC 3986 before matching (built into Kong 3.x), lock Spring Boot Actuator to internal health only, and pair explicit POST retries: 0 with backend Idempotency-Key against client retries|||Chuẩn hoá đường dẫn RFC 3986 trước khi khớp (có sẵn ở Kong 3.x), khoá Spring Boot Actuator chỉ mở health nội bộ, và kẹp POST retries: 0 tường minh cùng Idempotency-Key ở backend chống client gọi lại",
              "Test with plain curl (omitting --path-as-is) because default curl never collapses .. locally; and rely solely on gateway retries: 0 because once retries: 0 is set, duplicate orders become impossible|||Kiểm thử bằng lệnh curl thường (không cần --path-as-is) vì curl mặc định không tự gộp .. ở máy khách; và chỉ cần đặt retries: 0 ở gateway là đủ vì khi có retries: 0 thì không thể phát sinh đơn trùng",
              "Expose /actuator/env through a wildcard gateway route so active health checks can inspect Spring Boot config, and turn on server.forward-headers-strategy=framework when reading @RequestHeader(\"X-Forwarded-Prefix\") directly|||Mở tuyến wildcard cho /actuator/env qua gateway để kiểm tra sức khoẻ chủ động đọc được cấu hình Spring Boot, đồng thời bật server.forward-headers-strategy=framework khi đọc trực tiếp @RequestHeader(\"X-Forwarded-Prefix\")"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Kong 3.x normalizes dot-segments (..) per RFC 3986 before matching (custom proxies must implement this explicitly, verified via curl --path-as-is because default curl collapses .. locally), /actuator/env must never be exposed (lock management.endpoints.web.exposure.include=health for internal probes), and while nginx/Kong's default proxy_next_upstream already avoids resending already-sent POST requests unless non_idempotent is enabled, setting retries: 0 is an explicit defensive layer that MUST be paired with backend Idempotency-Key because client-side retries after a timeout can still create duplicate orders. C is the most tempting wrong option because learners forget both that curl collapses .. by default and that gateway retries: 0 cannot stop a client from retrying on its own.|||B đúng: Kong 3.x tự chuẩn hoá đoạn dấu chấm (..) theo RFC 3986 trước khi khớp route (proxy tự viết phải tự làm và kiểm bằng curl --path-as-is vì curl thường tự gộp .. ngay tại máy khách), tuyệt đối không mở /actuator/env ra ngoài (khoá management.endpoints.web.exposure.include=health cho mũi dò nội bộ), và dù mặc định proxy_next_upstream của nginx/Kong vốn không gửi lại POST đã đẩy đi trừ khi bật non_idempotent, đặt retries: 0 là lớp phòng thủ tường minh BẮT BUỘC đi kèm Idempotency-Key ở backend vì bản thân client tự gọi lại sau timeout vẫn có thể sinh đơn trùng. C là bẫy hấp dẫn nhất vì người học dễ quên cả hai chi tiết: curl mặc định tự gộp .. và retries: 0 ở gateway không ngăn được client tự gửi lại."
          }
        ]
      },
    },
  ],
};
